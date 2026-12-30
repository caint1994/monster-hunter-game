-- Rehearsal only. Version approval is deliberately absent on every install.
-- UK-01 is draft copy only. A different release requires a new version.
begin;
alter table scanborn_payments.settings add column purchase_terms_version text;
alter table scanborn_payments.orders add column accepted_terms jsonb;

create function scanborn_payments.purchase_terms() returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'version','UK-01',
    'earlySupply','I want Scanborn to supply these tokens as soon as payment is verified, within the 14-day cancellation period.',
    'cancelRight','I understand that once supply starts at my request I lose my 14-day right to change my mind.',
    'text',$terms$Scanborn UK purchase terms · UK-01 · Review only
This is an isolated rehearsal. Seller details, delivery commitments and cancellation form await approval. No real charge.

You can play and earn Seeker Tokens (ST) for free. Buying is for verified UK adults aged 18 or over. Check the account and total before paying. Use only a card you have permission to use. Keep payment links private and sign out on shared devices.

This is one pack for the signed-in account, with no subscription, delivery fee or automatic top-up. The quoted total is in pounds sterling including any applicable tax. You need a supported web browser, internet access and your account. You cannot trade, transfer or cash out ST. Refund rights still apply.

Your pack contains the stated number of ST. ST can buy upgrades and scanner energy. A refill costs 1 ST per missing charge up to 50. A charge also returns free every 20 minutes below the cap. Scans can give random monsters or items. Paying for energy guarantees no particular reward or rarity.

Adults start without personal limits. You can set optional rolling limits in Purchases. Pending orders reserve the full price. Refunds do not restore allowances. Changing limits does not cancel links already issued.

You can go back before payment. Stripe would take your card payment at the final payment step. Delivery to the game wallet follows payment verification. A pending payment may need review. Check Game receipts and request a payment check if needed. Do not pay again for a missing delivery.

Normally you can change your mind until the end of the 14th day after the contract date. You may have longer if required information is missing. For qualifying digital content, early supply with your express request and acknowledgement ends this right when supply starts. We confirm both choices in your order copy. You can leave without purchasing.

To cancel, send a clear statement before the deadline. No reason or special form is required. A valid cancellation is reimbursed without undue delay, no later than 14 days after you tell us, to the original payment method unless you expressly agree otherwise. We charge no refund fee.

Your statutory rights remain. Faulty or misdescribed content may qualify for repair or replacement without charge, within a reasonable time and without significant inconvenience. Where these remedies are unavailable or fail, a price reduction up to a full refund may apply. Spending uses available purchased ST first, oldest pack first, then earned ST. A reversal or dispute can affect only unspent ST from that pack. A shortfall goes to review. Ask for a human review if an adjustment seems wrong.

To ask for a refund, open a delivered or part-refunded game receipt, choose Request a refund and confirm a reason. This sends a private request for review. You can also contact us directly.

Support, cancellations and complaints · scanbornmonsters@gmail.com
For example, “I want to cancel the token order I placed on [date]. My game reference is [reference, if known].” Never send a card number, ID, password, login code or private link.$terms$)
  from scanborn_payments.settings where singleton and purchase_terms_version='UK-01'
$$;

-- Retain the session, age, account and expiry checks in the existing view.
alter function scanborn_payments.checkout_view(uuid,uuid,uuid) rename to checkout_context;
create function scanborn_payments.checkout_view(buyer uuid,login_id uuid,ref uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  state jsonb := scanborn_payments.checkout_context(buyer,login_id,ref);
  terms jsonb := scanborn_payments.purchase_terms();
begin
  if terms is null then return state || '{"enabled":false}'::jsonb; end if;
  if ref is null or (state->>'enabled')::boolean is not true then return state; end if;
  -- Do not promise a resume against changed wording or a legacy session.
  if exists(select 1 from scanborn_payments.orders where order_id=ref and user_id=buyer
            and session_id is not null and accepted_terms is distinct from terms) then
    return state || '{"enabled":false}'::jsonb;
  end if;
  return state || jsonb_build_object('terms',terms);
end
$$;

-- Preserve the first acceptance and timestamp on concurrent or resumed links.
-- No client text is stored. Exact match rejects extra fields and string booleans.
create or replace function scanborn_payments.bind_session(buyer uuid,ref uuid,item text,sid text,total integer,expires bigint,confirmation jsonb)
returns void language plpgsql security definer set search_path='' as $$
declare
  o scanborn_payments.orders;
  deadline timestamptz := to_timestamp(expires);
  terms jsonb;
begin
  perform scanborn_payments.require_open();
  perform scanborn_payments.lock_buyer(buyer);
  terms := scanborn_payments.purchase_terms();
  select * into o from scanborn_payments.orders
    where user_id=buyer and order_id=ref and pack=item and pence=total and credited_at is null for update;
  if not found or sid is null or deadline is null
     or (o.session_id is not null and (o.session_id<>sid or o.session_expires_at is distinct from deadline
         or o.accepted_terms is distinct from terms)) then
    raise exception 'Invalid session binding' using errcode='22023';
  end if;
  if terms is null or confirmation is distinct from jsonb_build_object(
      'confirmed',true,'orderId',ref,'pack',o.pack,'units',substr(o.pack,4)::integer,
      'currency','gbp','pence',o.pence,'termsVersion',terms->>'version','earlySupply',true,'cancelRight',true) then
    raise exception 'Order confirmation required' using errcode='22023';
  end if;
  perform scanborn_payments.check_spending(o,deadline);
  update scanborn_payments.orders set session_id=sid,session_expires_at=deadline,
    confirmed_at=coalesce(o.confirmed_at,clock_timestamp()),accepted_terms=terms where order_id=ref;
end
$$;

-- Only a verified capture can produce a copy. Store the exact original wording,
-- separately from the mutable delivery, support, dispute and refund status.
create table scanborn_payments.confirmations (
  order_id uuid primary key references scanborn_payments.orders(order_id),
  issued_at timestamptz not null,
  document text not null check (length(document) between 1 and 16000)
);
alter table scanborn_payments.confirmations enable row level security;
revoke all on table scanborn_payments.confirmations from public,anon,authenticated,service_role;

create function scanborn_payments.issue_confirmation() returns trigger
language plpgsql security definer set search_path='' as $$
declare
  issued timestamptz := clock_timestamp();
  stamp constant text := 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"';
  terms jsonb := new.accepted_terms;
begin
  -- Never manufacture proof of consent for a payment from an older checkout.
  if terms is null or new.confirmed_at is null then return new; end if;
  insert into scanborn_payments.confirmations(order_id,issued_at,document)
    values(new.order_id, issued, concat_ws(chr(10),
      'SCANBORN · ORDER CONFIRMATION · TEST ONLY',
      'Reference '||new.order_id,
      'Payment verified '||to_char(issued at time zone 'UTC',stamp),
      substr(new.pack,4)||' ST · GBP £'||(new.pence/100)||'.'||lpad((new.pence%100)::text,2,'0')||' · One-time card payment',
      'Check Game receipts for current delivery, refund or dispute status.',
      '', 'Choices agreed '||to_char(new.confirmed_at at time zone 'UTC',stamp),
      'Yes — '||(terms->>'earlySupply'), 'Yes — '||(terms->>'cancelRight'),
      '', terms->>'text'));
  return new;
end
$$;
create trigger issue_payment_confirmation after update of observed_payment on scanborn_payments.orders
  for each row when (old.observed_payment is null and new.observed_payment is not null)
  execute function scanborn_payments.issue_confirmation();

revoke all on function scanborn_payments.issue_confirmation(),scanborn_payments.purchase_terms(),
  scanborn_payments.checkout_context(uuid,uuid,uuid),scanborn_payments.checkout_view(uuid,uuid,uuid)
  from public,anon,authenticated,service_role;

-- Reuse the owner-filtered, keyset-paginated receipts. Fetch the document and
-- minimal case status only when the same buyer opens an individual receipt.
alter function private.scanborn_purchase_history(uuid,uuid,uuid) rename to scanborn_receipt_page;
revoke all on function private.scanborn_receipt_page(uuid,uuid,uuid) from public,anon,authenticated,service_role;
create function private.scanborn_purchase_history(
  p_expected_user uuid, p_before uuid default null, p_order uuid default null
) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  page jsonb := private.scanborn_receipt_page(p_expected_user,p_before,p_order);
  extra jsonb;
begin
  if p_order is null or page#>>'{orders,0,orderId}' is distinct from p_order::text then return page; end if;
  extra := jsonb_strip_nulls(jsonb_build_object(
    'confirmation',(select document from scanborn_payments.confirmations where order_id=p_order),
    'refundRequest',scanborn_payments.refund_status(p_order)));
  return jsonb_set(page,'{orders,0}',(page#>'{orders,0}')||extra);
end
$$;
create or replace function public.scanborn_purchase_history(
  p_expected_user uuid, p_before uuid default null, p_order uuid default null
) returns jsonb language sql stable security invoker set search_path='' as $$
  select private.scanborn_purchase_history(p_expected_user,p_before,p_order)
$$;
revoke all on function private.scanborn_purchase_history(uuid,uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function private.scanborn_purchase_history(uuid,uuid,uuid) to authenticated;
commit;
