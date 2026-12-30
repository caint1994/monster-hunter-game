-- No API-role access, credentials, approvals or switch enabling sales.
begin;

-- Only the issuer may look up the current buyer's Checkout Session.
-- A status check still works after a pause. Foreign and missing references
-- both return an empty order, never a different account's payment details.
create function scanborn_payments.checkout_view(buyer uuid,login_id uuid,ref uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  available boolean;
  item jsonb;
begin
  perform scanborn_payments.lock_buyer(buyer);
  if not exists (select 1 from auth.sessions where id=login_id and user_id=buyer
      and (not_after is null or not_after>clock_timestamp())) then
    raise exception 'Sign in again' using errcode='42501';
  end if;
  select exists (select 1 from scanborn_payments.settings s
    join scanborn_payments.purchase_grants g on g.user_id=buyer
    where s.singleton and s.accept_orders and g.revoked_at is null
      and s.reviewed_until>clock_timestamp()+interval '45 minutes'
      and g.adult_verified_until>clock_timestamp()+interval '45 minutes') into available;
  if ref is not null then
    select jsonb_build_object('pack',pack,'pence',pence,'sessionId',session_id,
      'expires',floor(extract(epoch from created_at))::bigint+2700,
      'state',case
        when credited_at is not null or refunded_before_credit_at is not null then 'paid'
        when risk_hold then 'review'
        when expired_at is not null then 'expired'
        when session_id is not null then 'bound'
        when created_at<=clock_timestamp()-interval '10 minutes' then 'closed'
        else 'unbound' end)
    into item from scanborn_payments.orders where user_id=buyer and order_id=ref;
  end if;
  return jsonb_build_object('enabled',available,'order',item);
end
$$;

-- Operator only. The client must commit the stop BEFORE asking Stripe to
-- expire links. A verifier stays available to settle in-flight payments.
create function scanborn_payments.pause_checkout()
returns void language sql security definer set search_path='' as $$
  update scanborn_payments.settings set accept_orders=false where singleton
$$;

create function scanborn_payments.paused_sessions(cursor_id uuid)
returns table(order_id uuid,session_id text,pack text,pence integer)
language plpgsql security definer set search_path='' as $$
begin
  if not exists(select 1 from scanborn_payments.settings where singleton and not accept_orders) then
    raise exception 'Pause checkout first' using errcode='42501';
  end if;
  return query select o.order_id,o.session_id,o.pack,o.pence from scanborn_payments.orders o
    where o.session_id is not null and o.expired_at is null and o.credited_at is null
      and o.observed_payment is null and (cursor_id is null or o.order_id>cursor_id)
    order by o.order_id limit 26;
end
$$;
revoke all on all functions in schema scanborn_payments from public,anon,authenticated,service_role;
commit;
