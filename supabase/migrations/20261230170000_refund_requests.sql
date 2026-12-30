-- Support intake only. The request does not issue a refund, decide a claim,
-- change a payment or reserve tokens. The game reference identifies the case.
begin;

create table scanborn_payments.refund_requests (
  order_id uuid primary key references scanborn_payments.orders(order_id),
  reason text collate "C" not null check (reason in ('cancel','duplicate','unauthorised','faulty','other')),
  requested_at timestamptz not null default clock_timestamp(),
  reviewing_at timestamptz check (reviewing_at >= requested_at),
  closed_at timestamptz check (closed_at is null or (reviewing_at is not null and closed_at >= reviewing_at))
);
alter table scanborn_payments.refund_requests enable row level security;
revoke all on scanborn_payments.refund_requests from public,anon,authenticated,service_role;
create index pending_refund_requests on scanborn_payments.refund_requests(requested_at,order_id)
  where closed_at is null;

-- Caller must have checked receipt ownership. The API has no access to this
-- helper, the case reason, an operator's timestamps or a list of other cases.
create function scanborn_payments.refund_status(p_order uuid)
returns jsonb language sql stable security invoker set search_path='' as $$
  select jsonb_build_object(
    'status',case when closed_at is not null then 'closed'
                  when reviewing_at is not null then 'reviewing'
                  else 'requested' end,
    'requestedAt',requested_at
  ) from scanborn_payments.refund_requests where order_id=p_order
$$;

-- A private operator can take a queued request or close one already under
-- review. Stale or repeated transitions leave both timestamps untouched.
create function scanborn_payments.advance_refund_request(p_order uuid,p_status text)
returns boolean language plpgsql security invoker set search_path='' as $$
begin
  if p_status='reviewing' then
    update scanborn_payments.refund_requests set reviewing_at=clock_timestamp()
      where order_id=p_order and reviewing_at is null;
  elsif p_status='closed' then
    update scanborn_payments.refund_requests set closed_at=clock_timestamp()
      where order_id=p_order and reviewing_at is not null and closed_at is null;
  else
    return false;
  end if;
  return found;
end
$$;
revoke all on function scanborn_payments.refund_status(uuid),
  scanborn_payments.advance_refund_request(uuid,text) from public,anon,authenticated,service_role;

-- Support remains available when issuance is paused or age approval expires.
-- A credible claim can also be raised by private email, including a corrected
-- reason, a disputed payment or a customer who no longer has account access.
create function private.scanborn_request_refund(p_expected_user uuid,p_order uuid,p_reason text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  buyer uuid := scanborn_gifting.require_user();
  o scanborn_payments.orders;
  previous jsonb;
begin
  if buyer is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  if p_reason is null or p_reason collate "C" not in ('cancel','duplicate','unauthorised','faulty','other') then
    return null;
  end if;

  -- Same lock order as payment reconciliation. A foreign order, missing
  -- order or sandbox identifier discloses no case or payment information.
  perform scanborn_payments.lock_buyer(buyer);
  select * into o from scanborn_payments.orders
    where user_id=buyer and order_id=p_order and session_id is not null and credited_at is not null
    for update;
  if not found then return null; end if;
  previous := scanborn_payments.refund_status(p_order);
  if previous is not null then return previous; end if;

  if o.review_st>0 or exists (
    select 1 from jsonb_to_recordset(o.facts) as d(kind text,status text)
    where d.kind='dispute' and d.status in
      ('needs_response','under_review','appeal_needs_response','appeal_under_review','lost')
  ) or o.pence <= (
    select coalesce(sum(r.amount),0) from jsonb_to_recordset(o.facts) as r(kind text,status text,amount integer)
    where r.kind='refund' and r.status='succeeded'
  ) then return null; end if;

  insert into scanborn_payments.refund_requests(order_id,reason) values(p_order,p_reason);
  return scanborn_payments.refund_status(p_order);
end
$$;

create function public.scanborn_request_refund(p_expected_user uuid,p_order uuid,p_reason text)
returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_request_refund(p_expected_user,p_order,p_reason)
$$;
revoke all on function private.scanborn_request_refund(uuid,uuid,text),
  public.scanborn_request_refund(uuid,uuid,text) from public,anon,authenticated,service_role;
grant execute on function private.scanborn_request_refund(uuid,uuid,text),
  public.scanborn_request_refund(uuid,uuid,text) to authenticated;
commit;
