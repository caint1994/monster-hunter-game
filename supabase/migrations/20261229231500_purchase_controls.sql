-- Phase 3D. No approvals, prices, limits or privileged role memberships
-- are provisioned here. Even switching accept_orders on alone cannot sell.
begin;

alter table scanborn_payments.settings
  add column reviewed_until timestamptz check (isfinite(reviewed_until)),
  add column daily_pence integer check (daily_pence>0),
  add column monthly_pence integer check (monthly_pence>0),
  add column hourly_orders integer check (hourly_orders>0);

-- A trusted operator must establish purchase eligibility separately.
-- Do not import birthdays, profile fields, Arena permissions or tester lists.
create table scanborn_payments.purchase_grants (
  user_id uuid primary key references auth.users(id) on delete cascade,
  adult_verified_until timestamptz not null check (isfinite(adult_verified_until)),
  revoked_at timestamptz,
  daily_pence integer check (daily_pence>0),
  monthly_pence integer check (monthly_pence>0),
  revision bigint not null default 0
);
alter table scanborn_payments.purchase_grants enable row level security;
revoke all on scanborn_payments.purchase_grants from public,anon,authenticated,service_role;

alter table scanborn_payments.orders
  add column session_expires_at timestamptz,
  add column expired_at timestamptz,
  add check (session_id is not null or (session_expires_at is null and expired_at is null));
create index stripe_spending_by_buyer on scanborn_payments.orders(user_id,credited_at)
  where credited_at is not null;
create index stripe_reserved_by_buyer on scanborn_payments.orders(user_id,created_at)
  where credited_at is null and expired_at is null;

-- Called inside both reservation and binding, after locking the order.
-- Incrementing the grant revision serialises all checkouts for this buyer.
-- A stale repeatable-read transaction must fail rather than use old totals.
create function scanborn_payments.check_spending(o scanborn_payments.orders, deadline timestamptz)
returns void language plpgsql security invoker set search_path='' as $$
declare
  policy scanborn_payments.settings;
  approval scanborn_payments.purchase_grants;
  checked_at timestamptz;
  day_total bigint;
  month_total bigint;
  held bigint;
  attempts bigint;
begin
  select * into policy from scanborn_payments.settings where singleton and accept_orders for share;
  if not found or policy.reviewed_until is null or policy.daily_pence is null
     or policy.monthly_pence is null or policy.hourly_orders is null then
    raise exception 'Purchase policy unavailable' using errcode='42501';
  end if;
  update scanborn_payments.purchase_grants set revision=revision+1
    where user_id=o.user_id and revoked_at is null returning * into approval;
  if not found then raise exception 'Purchase not approved' using errcode='42501'; end if;

  checked_at := clock_timestamp();
  if least(policy.reviewed_until,approval.adult_verified_until)<=checked_at
     or deadline>least(policy.reviewed_until,approval.adult_verified_until)
     or deadline<=checked_at or deadline>checked_at+interval '1 hour'
     or o.expired_at is not null
     or (o.session_id is not null and o.session_expires_at is null)
     or (o.session_id is null and o.created_at<=checked_at-interval '10 minutes') then
    raise exception 'Purchase window closed' using errcode='42501';
  end if;

  -- Count gross deliveries from their server settlement time. Refunds and
  -- chargebacks never reopen the rolling allowance. Reserve the entire price
  -- while Stripe can still complete a session, even after a local timeout.
  -- One snapshot covers both sides of a concurrent pending-to-paid transition.
  select coalesce(sum(pence) filter (where credited_at>checked_at-interval '24 hours'),0),
         coalesce(sum(pence) filter (where credited_at>checked_at-interval '720 hours'),0),
         coalesce(sum(pence) filter (where credited_at is null and expired_at is null
           and (session_id is not null or created_at>checked_at-interval '10 minutes')),0),
         count(*) filter (where created_at>checked_at-interval '1 hour')
    into day_total,month_total,held,attempts from scanborn_payments.orders
    where user_id=o.user_id and (credited_at>checked_at-interval '720 hours'
      or (credited_at is null and expired_at is null) or created_at>checked_at-interval '1 hour');
  -- The candidate is in the transaction already. A refusal rolls back the
  -- insert, and a retry of the same order contributes exactly once.
  if day_total+held>least(policy.daily_pence,approval.daily_pence)
     or month_total+held>least(policy.monthly_pence,approval.monthly_pence)
     or attempts>policy.hourly_orders then
    raise exception 'Purchase limit reached' using errcode='42501';
  end if;
end
$$;

create or replace function scanborn_payments.reserve(buyer uuid,ref uuid,item text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare o scanborn_payments.orders;
begin
  perform scanborn_payments.require_open();
  perform scanborn_payments.lock_buyer(buyer);
  insert into scanborn_payments.orders(order_id,user_id,pack)
    values(ref,buyer,item) on conflict (order_id) do nothing;
  select * into o from scanborn_payments.orders where order_id=ref for update;
  if not found or o.user_id is distinct from buyer or o.pack is distinct from item
     or o.credited_at is not null then
    raise exception 'Order conflict' using errcode='22023';
  end if;
  perform scanborn_payments.check_spending(o,o.session_expires_at);
  return jsonb_build_object('orderId',o.order_id,'pack',o.pack,'pence',o.pence,'sessionId',o.session_id);
end
$$;

-- Remove the older overload so no issuer can skip the provider deadline.
drop function scanborn_payments.bind_session(uuid,uuid,text,text,integer);
create function scanborn_payments.bind_session(buyer uuid,ref uuid,item text,sid text,total integer,expires bigint)
returns void language plpgsql security definer set search_path='' as $$
declare
  o scanborn_payments.orders;
  deadline timestamptz := to_timestamp(expires);
begin
  perform scanborn_payments.require_open();
  perform scanborn_payments.lock_buyer(buyer);
  select * into o from scanborn_payments.orders
    where user_id=buyer and order_id=ref and pack=item and pence=total and credited_at is null for update;
  if not found or sid is null or deadline is null
     or (o.session_id is not null and (o.session_id<>sid or o.session_expires_at is distinct from deadline)) then
    raise exception 'Invalid session binding' using errcode='22023';
  end if;
  perform scanborn_payments.check_spending(o,deadline);
  update scanborn_payments.orders set session_id=sid,session_expires_at=deadline where order_id=ref;
end
$$;

-- Only the verifier may report a fresh expired + unpaid Stripe observation.
-- An open session, cancel URL or local deadline alone cannot release funds.
create function scanborn_payments.mark_expired(ref uuid,item text,sid text,total integer,observed bigint)
returns text language plpgsql security definer set search_path='' as $$
declare o scanborn_payments.orders;
begin
  select * into o from scanborn_payments.orders where order_id=ref and pack=item
    and session_id=sid and pence=total for update;
  if not found or observed is null then
    raise exception 'Mismatched expiry' using errcode='22023';
  end if;
  if o.credited_at is not null then return 'replayed'; end if;
  if o.expired_at is not null then return 'expired'; end if;
  if o.payment_revision<>observed then return 'refresh'; end if;
  update scanborn_payments.orders set expired_at=clock_timestamp(),payment_revision=payment_revision+1
    where order_id=ref;
  return 'expired';
end
$$;

create or replace function scanborn_payments.recovery_page(cursor_id uuid,page_size integer,audit boolean)
returns table (order_id uuid, session_id text)
language sql stable security definer set search_path='' as $$
  select o.order_id,o.session_id from scanborn_payments.orders o
  where o.user_id is not null and o.session_id is not null
    and ((o.credited_at is null and o.expired_at is null) or (audit and o.credited_at is not null))
    and (cursor_id is null or o.order_id>cursor_id)
  order by o.order_id limit case when page_size between 1 and 100 then page_size+1 else 0 end
$$;

create or replace function scanborn_payments.requested_page(cursor_id uuid,page_size integer)
returns table(order_id uuid,session_id text)
language sql stable security definer set search_path='' as $$
  select o.order_id,o.session_id from scanborn_payments.orders o
  where o.requested_at is not null and o.credited_at is null and o.expired_at is null
    and o.user_id is not null and o.session_id is not null
    and (cursor_id is null or o.order_id>cursor_id)
  order by o.order_id limit case when page_size between 1 and 100 then page_size+1 else 0 end
$$;
-- Preserve the authenticated wrappers and grants. Expired orders are visible
-- to their owner, but cannot enter the payment-check queue.
create or replace function private.scanborn_purchase_history(
  p_expected_user uuid, p_before uuid default null, p_order uuid default null
) returns jsonb language plpgsql stable security definer set search_path='' as $$
declare
  buyer uuid := scanborn_gifting.require_user();
  boundary timestamptz;
  empty_page constant jsonb := '{"orders":[],"next":null}';
begin
  if buyer is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  -- A cursor and a direct receipt lookup are separate operations. Resolve
  -- both inside this account so foreign IDs behave like missing ones.
  if p_before is not null then
    if p_order is not null then return empty_page; end if;
    select created_at into boundary from scanborn_payments.orders
      where user_id=buyer and order_id=p_before and session_id is not null;
    if not found then return empty_page; end if;
  end if;

  return (
    with page as materialized (
      select order_id,pack,pence,created_at,credited_at,expired_at,requested_at,removed_st,review_st,facts
      from scanborn_payments.orders
      where user_id=buyer and session_id is not null
        and (p_order is null or order_id=p_order)
        and (p_before is null or (created_at,order_id)<(boundary,p_before))
      order by created_at desc,order_id desc limit 11
    ), receipts as (
      select o.created_at,o.order_id,jsonb_build_object(
        'orderId',o.order_id,'pack',o.pack,'pence',o.pence,
        'createdAt',o.created_at,'creditedAt',o.credited_at,
        'status',case
          when o.credited_at is null and o.expired_at is not null then 'expired'
          when o.credited_at is null then 'pending'
          when o.review_st>0 then 'review'
          when f.lost then 'lost'
          when f.held then 'held'
          when f.refunded>=o.pence then 'refunded'
          when f.refunded>0 then 'partial'
          else 'delivered' end,
        'removed',o.removed_st,'review',o.review_st,'refundedPence',f.refunded,
        'requested',o.requested_at is not null and o.credited_at is null and o.expired_at is null
      ) as receipt
      from (select * from page order by created_at desc,order_id desc limit 10) o
      cross join lateral (
        select coalesce(sum(amount) filter (where kind='refund' and status='succeeded'),0) as refunded,
          bool_or(kind='dispute' and status='lost') as lost,
          bool_or(kind='dispute' and status in
            ('needs_response','under_review','appeal_needs_response','appeal_under_review')) as held
        from jsonb_to_recordset(o.facts) as evidence(kind text,status text,amount integer)
      ) f
    )
    select jsonb_build_object(
      'orders',coalesce(jsonb_agg(receipt order by created_at desc,order_id desc),'[]'::jsonb),
      'next',case when (select count(*) from page)>10
                  then (array_agg(order_id order by created_at desc,order_id desc))[10] end
    ) from receipts
  );
end
$$;

-- One timestamp per order. Lock in the same account/order sequence as
-- settlement so concurrent taps and a racing webhook cannot requeue a credit.
create or replace function private.scanborn_request_payment_check(p_expected_user uuid,p_order uuid)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  buyer uuid := scanborn_gifting.require_user();
  queued timestamptz;
begin
  if buyer is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  perform scanborn_payments.lock_buyer(buyer);
  select requested_at into queued from scanborn_payments.orders
    where user_id=buyer and order_id=p_order and session_id is not null and credited_at is null and expired_at is null
    for update;
  if not found then return false; end if;
  if queued is null then
    update scanborn_payments.orders set requested_at=clock_timestamp()
      where user_id=buyer and order_id=p_order;
  end if;
  return true;
end
$$;

revoke all on all functions in schema scanborn_payments from public,anon,authenticated,service_role;
commit;
