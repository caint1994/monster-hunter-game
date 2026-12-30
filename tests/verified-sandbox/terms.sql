-- Install in the disposable loopback cluster only, after migrations and
-- before creating the buyer. Never amend a previous order or UK-01 wording.
begin;
do $$
begin
  if not exists(select from pg_constraint where conrelid='scanborn_payments.orders'::regclass
       and conname='sandbox_session_only' and strpos(pg_get_constraintdef(oid),'^cs_test_')>0)
     or exists(select from auth.users) or exists(select from scanborn_payments.orders)
     or not exists(select from scanborn_payments.settings where singleton
       and not accept_orders and purchase_terms_version is null)
  then raise exception 'Expected a fresh test wallet'; end if;
end $$;

create or replace function scanborn_payments.purchase_terms() returns jsonb
language sql stable security definer set search_path='' as $$
  select jsonb_build_object(
    'version','UK-02',
    'earlySupply','I want Scanborn to supply these tokens as soon as payment is verified, within the 14-day cancellation period.',
    'cancelRight','I understand that once supply starts at my request I lose my 14-day right to change my mind.',
    'text',$terms$Scanborn UK purchase terms · UK-02 · Review only
This is an isolated rehearsal. No real contract, payment, email or token delivery to the game. No real charge.

Who sells the tokens
An individual trading as Scanborn. [Legal name and geographical business address to be confirmed before release.]
For help, cancellations or complaints use [complaints address if different] or scanbornmonsters@gmail.com. Do not send test messages or personal details during this rehearsal.

Your order
You can play and earn Seeker Tokens (ST) for free. Only verified UK adults aged 18 or over may buy. You need your Scanborn account, email access, internet and a supported browser with JavaScript and storage. The game and these terms are in English.
You get the exact pack shown for this account only. The total in pounds sterling includes any applicable tax. This is a single card payment with no subscription, automatic top-up or delivery fee. You cannot trade, transfer or cash out ST. Refund rights still apply.
ST can buy upgrades and scanner energy. Each missing charge costs 1 ST to refill, up to 50 charges. Below the cap you regain a charge free every 20 minutes. Scans can give random monsters or items. Buying energy guarantees no particular reward, rarity or Radiant form.
Verified adults start without personal limits. You can set optional rolling limits in Purchases. Pending orders reserve the full price. Refunds do not restore allowances. Changing limits does not cancel existing payment links.

Paying and receiving your pack
Check the account, quantity and total. You can go back to correct a mistake or leave without buying. Use only an authorised card. Keep payment links private and sign out on shared devices. You commit to pay at the final Stripe payment button. Your bank may ask you to confirm.
In this draft Scanborn accepts your order when it verifies the payment and issues your order confirmation. Save your copy. It includes both early supply choices. A confirmation can arrive before the tokens if delivery needs review.
Delivery to your wallet is usually immediate after verification. If delivery is delayed, a person will review the order within 24 hours of payment. Check Game receipts and contact us if needed, even if you have no receipt or cannot sign in. Do not pay twice.

Changing your mind
Normally you can cancel until the end of the 14th day after the contract date. You may have longer if required information is missing. For qualifying digital content, early supply with your express request and acknowledgement ends this right when supply starts. Your rights if something goes wrong remain.
To cancel, tell us clearly before the deadline by email or post, or choose cancellation on an eligible receipt and confirm. No explanation or special form is required. We acknowledge an online notice immediately. Save the acknowledgement. Any refund decision follows separately.
For a valid cancellation we reimburse you without undue delay, no later than 14 days after you tell us, by the original payment method unless you expressly agree otherwise. There is no refund fee.

Optional cancellation form · use only if you wish to cancel
To [legal name] trading as Scanborn, [business address], scanbornmonsters@gmail.com
I/We give notice that I/we cancel my/our order for [pack or description].
Ordered on [date]. Received on [date, if applicable].
Name(s) and address of buyer(s) [complete here]
Signature(s) [only if sent on paper]. Date [complete here]
Delete whichever words do not apply.

Problems and refunds
For a duplicate, unexpected or missing payment, contact us privately. For an unauthorised payment also contact your card provider promptly. You may request a refund on an eligible receipt or contact us directly. Tell us the approximate time, amount and game reference if available. A request alone does not change your balance.
Paid content should be of satisfactory quality, fit for purpose and as described. Where applicable, you can ask for a free repair or replacement within a reasonable time and without significant inconvenience. If this is impossible or fails to meet those requirements, you may be due a price reduction up to a full refund. We refund any reduction promptly and within 14 days counting the day we agree entitlement as day one.
Spending uses available purchased ST first, oldest pack first, then earned ST. A reversal or dispute can affect only unspent ST from that pack. A shortfall goes to review. Ask us for a human review if you disagree. Your statutory rights remain.
Never send a card number, ID, password, login code or private link.$terms$)
  from scanborn_payments.settings where singleton and purchase_terms_version='UK-02'
$$;

-- Reuse the private route checks, including recipient verification, with
-- the complete locally approved terms and a test-only Checkout Session.
create or replace function scanborn_payments.bind_receipt_route() returns trigger
language plpgsql security definer set search_path='' as $$
begin
  if new.expired_at is not null then
    delete from scanborn_payments.receipt_routes where order_id=new.order_id;
  elsif old.session_id is null and new.session_id ~ '^cs_test_' and new.confirmed_at is not null
      and new.accepted_terms=scanborn_payments.purchase_terms() then
    insert into scanborn_payments.receipt_routes(order_id,user_id,recipient_tag)
      select new.order_id,u.id,scanborn_payments.receipt_tag(new.order_id,u.email,u.email_confirmed_at)
      from auth.users u where u.id=new.user_id and u.deleted_at is null
        and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
        and scanborn_payments.receipt_tag(new.order_id,u.email,u.email_confirmed_at) is not null;
  end if;
  return new;
end
$$;

-- The owner gets the original notice type and timestamp even on resubmission.
-- Keep other categories private. The buyer cannot choose the decision.
alter function scanborn_payments.refund_status(uuid) rename to original_refund_status;
create function scanborn_payments.refund_status(p_order uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  select scanborn_payments.original_refund_status(p_order) ||
    jsonb_build_object('kind',case when reason='cancel' then 'cancel' else 'refund' end)
    from scanborn_payments.refund_requests where order_id=p_order
$$;
revoke all on function scanborn_payments.refund_status(uuid) from public,anon,authenticated,service_role;

update scanborn_payments.settings set purchase_terms_version='UK-02' where singleton;
commit;
