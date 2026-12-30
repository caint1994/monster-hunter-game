-- Review only. No credentials, provider selection, approvals or activation.
-- Existing approvals and attempts have unknown provenance. Leave their policy
-- IDs null so they cannot be used. Preserve limits, revocations and receipts.
begin;
alter table scanborn_payments.settings
  add column age_policy_id uuid not null default gen_random_uuid();
alter table scanborn_payments.purchase_grants
  add column age_policy_id uuid,
  add column age_provider text check (age_provider in ('yoti','kws')),
  add check ((age_provider is null)=(age_policy_id is null));
alter table scanborn_payments.age_checks add column age_policy_id uuid;
alter table scanborn_payments.orders add column age_policy_id uuid;

-- A switch back to a former provider or review date must not revive evidence.
-- Rotate the identifier on each real change, even across a pause and restart.
-- Explicit rotation also supports method changes within the same provider.
create function scanborn_payments.rotate_age_policy()
returns trigger language plpgsql security invoker set search_path='' as $$
begin
  if tg_op='INSERT' or new.kws_id_only is distinct from old.kws_id_only
    or new.age_reviewed_until is distinct from old.age_reviewed_until
    or new.age_policy_id is distinct from old.age_policy_id then
    new.age_policy_id:=gen_random_uuid();
  end if;
  return new;
end
$$;
create trigger rotate_age_policy before insert or update on scanborn_payments.settings
  for each row execute function scanborn_payments.rotate_age_policy();

-- Require the same reviewed provider and policy at every decision. The review
-- must cover the maximum session window. Null or legacy evidence fails closed.
create function scanborn_payments.current_age_grant(
  policy scanborn_payments.settings, approval scanborn_payments.purchase_grants, at_time timestamptz)
returns boolean language sql stable security invoker set search_path='' as $$
  select coalesce(policy.singleton and approval.revoked_at is null
    and approval.age_policy_id=policy.age_policy_id
    and approval.age_provider=case when policy.kws_id_only then 'kws' else 'yoti' end
    and policy.age_reviewed_until>at_time+interval '1 hour'
    and approval.adult_verified_until>at_time,false)
$$;

create or replace function scanborn_payments.record_kws(ref uuid, mail_tag text, txn text, happened timestamptz)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  accepted_policy uuid;
  pending scanborn_payments.age_checks;
  ts timestamptz;
begin
  select age_policy_id into accepted_policy from scanborn_payments.settings where singleton and kws_id_only
    and age_reviewed_until>clock_timestamp()+interval '1 hour' for share;
  if not found then return false; end if;
  select * into pending from scanborn_payments.age_checks
    where attempt=ref and kws_binding=mail_tag and age_policy_id=accepted_policy for update;
  ts:=clock_timestamp();
  if not found or pending.deadline<=ts or happened is null or
      happened<pending.deadline-interval '15 minutes 30 seconds' or happened>ts+interval '30 seconds'
    then return false; end if;
  -- Email delivery may race the HTTP 202. An unbound attempt can never
  -- consume this receipt. Cancellation, refusal and expiry erase its binding.
  insert into scanborn_payments.kws_receipts values
    (txn,sha256(uuid_send(ref)),ts+interval '16 minutes') on conflict do nothing;
  return found;
end
$$;

create or replace function scanborn_payments.age_step(buyer uuid, login uuid, operation text,
  ref uuid, provider_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  current_check scanborn_payments.age_checks;
  approval scanborn_payments.purchase_grants;
  policy scanborn_payments.settings;
  login_end timestamptz;
  ts timestamptz;
  valid_until timestamptz;
  outcome text;
  kws boolean:=left(operation,4)='kws-';
  address text;
  nonce uuid;
begin
  if kws then
    operation:=substr(operation,5);
    if operation not in ('status','start','cancel','bind','error') then
      raise exception 'Invalid check' using errcode='22023';
    end if;
  end if;
  if operation is null or operation not in ('status','start','cancel','bind','approved','declined','cancelled','error','pending')
      or buyer is null or login is null then
    raise exception 'Invalid check' using errcode='22023';
  end if;
  -- Serialise even the first request. Never hold a transaction across HTTP.
  perform pg_advisory_xact_lock(hashtextextended('scanborn-age-'||buyer::text,0));
  perform scanborn_payments.lock_buyer(buyer);
  select not_after into login_end from auth.sessions where id=login and user_id=buyer for share;
  if not found then raise exception 'Sign in again' using errcode='42501'; end if;

  select * into policy from scanborn_payments.settings where singleton for share;
  select * into approval from scanborn_payments.purchase_grants where user_id=buyer for update;
  select * into current_check from scanborn_payments.age_checks where user_id=buyer for update;
  ts:=clock_timestamp();
  if login_end<=ts then raise exception 'Sign in again' using errcode='42501'; end if;
  if approval.revoked_at is not null then
    delete from scanborn_payments.age_checks where user_id=buyer;
    return jsonb_build_object('status','revoked');
  end if;
  if current_check.deadline<=ts or (current_check.attempt is not null and
      current_check.age_policy_id is distinct from policy.age_policy_id) then
    update scanborn_payments.age_checks set state='expired',attempt=null,provider_session=null,kws_binding=null,
      login_id=null,deadline=null,changed_at=ts where user_id=buyer returning * into current_check;
  end if;
  if policy.age_reviewed_until is null or policy.age_reviewed_until<=ts+interval '1 hour'
      or policy.kws_id_only is distinct from kws or (current_check.attempt is not null and
      (current_check.kws_binding is not null)<>kws) then
    return jsonb_build_object('status','disabled');
  end if;
  if operation='cancel' and current_check.attempt is not null then
    -- A later provider reply no longer has a matching reference.
    update scanborn_payments.age_checks set state='cancelled',attempt=null,provider_session=null,kws_binding=null,
      login_id=null,deadline=null,changed_at=ts where user_id=buyer;
    return jsonb_build_object('status','cancelled');
  end if;
  if scanborn_payments.current_age_grant(policy,approval,ts) then
    return jsonb_build_object('status','verified','until',approval.adult_verified_until);
  end if;
  if kws then
    select email into address from auth.users where id=buyer;
    if nullif(address,'') is null or (current_check.attempt is not null and
        current_check.kws_binding<>encode(sha256(convert_to(current_check.attempt::text||':'||address,'UTF8')),'hex')) then
      -- Do not let a change back to the previous email revive this evidence.
      update scanborn_payments.age_checks set state='error',attempt=null,provider_session=null,
        kws_binding=null,login_id=null,deadline=null,changed_at=ts
        where user_id=buyer and attempt is not null;
      return jsonb_build_object('status','error');
    end if;
    -- A notification alone cannot issue a grant. Claim on the original
    -- authenticated login, after the dispatch has been acknowledged.
    if operation='status' and current_check.login_id=login and current_check.state='pending'
        and exists (select 1 from scanborn_payments.kws_receipts
          where attempt_tag=sha256(uuid_send(current_check.attempt)) and expires_at>ts) then
      operation:='approved';
      ref:=current_check.attempt;
      provider_id:=current_check.provider_session;
    end if;
  end if;
  if operation in ('status','start','cancel') then
    if current_check.attempt is not null then
      -- Only the initiating login can resume or retrieve provider evidence.
      if current_check.login_id<>login or current_check.state='creating' then
        return jsonb_build_object('status','waiting');
      end if;
      return jsonb_build_object('status','pending','ref',current_check.attempt,
        'session',current_check.provider_session);
    end if;
    if current_check.state='declined' and current_check.changed_at>ts-interval '24 hours' then
      return jsonb_build_object('status','declined');
    end if;
    if current_check.window_start>ts-interval '24 hours' and current_check.starts>=3 then
      return jsonb_build_object('status','limited');
    end if;
    if operation<>'start' then
      outcome:=case when current_check.state='declined' then 'unverified'
        when current_check.state is not null then current_check.state
        when approval.user_id is not null then 'expired' else 'unverified' end;
      return jsonb_build_object('status',outcome);
    end if;
    nonce:=gen_random_uuid();
    insert into scanborn_payments.age_checks as a
      (user_id,state,attempt,login_id,deadline,window_start,starts,changed_at,age_policy_id,kws_binding)
      values(buyer,'creating',nonce,login,ts+interval '15 minutes',ts,1,ts,policy.age_policy_id,
        case when kws then encode(sha256(convert_to(nonce::text||':'||address,'UTF8')),'hex') end)
    on conflict(user_id) do update set
      state='creating',age_policy_id=excluded.age_policy_id,attempt=excluded.attempt,
      kws_binding=excluded.kws_binding,login_id=login,deadline=excluded.deadline,
      window_start=case when a.window_start<=ts-interval '24 hours' then ts else a.window_start end,
      starts=case when a.window_start<=ts-interval '24 hours' then 1 else a.starts+1 end,changed_at=ts
    returning * into current_check;
    -- address is null for Yoti. Only the server dispatch sees it for KWS.
    return jsonb_strip_nulls(jsonb_build_object('status','creating','ref',current_check.attempt,'email',address));
  end if;

  -- Recheck the exact attempt after every network round trip, including
  -- inconclusive results. Cancellation, revocation, logout and expiry win.
  if ref is null or current_check.attempt is distinct from ref or current_check.login_id is distinct from login then
    return jsonb_build_object('status',case when current_check.state in ('cancelled','expired','declined')
      then current_check.state else 'error' end);
  end if;
  if operation='bind' and current_check.state='creating' and provider_id is not null and (not kws or provider_id=ref) then
    update scanborn_payments.age_checks set provider_session=provider_id,state='pending',
      changed_at=ts where user_id=buyer;
    return jsonb_build_object('status','pending','session',provider_id);
  end if;
  if current_check.provider_session is distinct from provider_id or
     (current_check.state<>'pending' and operation<>'error') then
    raise exception 'Invalid check' using errcode='42501';
  end if;
  if operation='pending' then return jsonb_build_object('status','pending'); end if;
  if operation='approved' then
    -- A new decision replaces only the evidence. Keep limits and revocations.
    valid_until:=least(policy.age_reviewed_until,ts+interval '90 days');
    insert into scanborn_payments.purchase_grants as g(user_id,adult_verified_until,age_policy_id,age_provider)
      values(buyer,valid_until,policy.age_policy_id,case when kws then 'kws' else 'yoti' end)
    on conflict(user_id) do update set adult_verified_until=excluded.adult_verified_until,
      age_policy_id=excluded.age_policy_id,age_provider=excluded.age_provider,revision=g.revision+1
      where g.revoked_at is null and not scanborn_payments.current_age_grant(policy,g,ts);
    if not found then return jsonb_build_object('status','revoked'); end if;
    delete from scanborn_payments.age_checks where user_id=buyer;
    return jsonb_build_object('status','verified','until',valid_until);
  end if;
  if operation not in ('cancelled','declined','error') then
    raise exception 'Invalid check' using errcode='42501';
  end if;
  update scanborn_payments.age_checks set state=operation,attempt=null,provider_session=null,kws_binding=null,
    login_id=null,deadline=null,changed_at=ts where user_id=buyer;
  return jsonb_build_object('status',operation);
end
$$;

create or replace function private.scanborn_purchase_limits(p_expected_user uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  policy scanborn_payments.settings;
  buyer uuid := scanborn_gifting.require_user();
  result jsonb;
begin
  if buyer is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  perform scanborn_payments.lock_buyer(buyer);
  select * into policy from scanborn_payments.settings where singleton for share;
  select jsonb_build_object('dailyPence',daily_pence,'monthlyPence',monthly_pence,
    'hourlyOrders',hourly_orders,'version',limits_version) into result
    from scanborn_payments.purchase_grants g
    where user_id=buyer and scanborn_payments.current_age_grant(policy,g,clock_timestamp()) for share;
  if not found then raise exception 'Purchase not approved' using errcode='42501'; end if;
  return result;
end
$$;

create or replace function private.scanborn_set_purchase_limits(p_expected_user uuid,p_version bigint,
  p_daily_pence integer,p_monthly_pence integer,p_hourly_orders integer)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  policy scanborn_payments.settings;
  buyer uuid := scanborn_gifting.require_user();
  approval scanborn_payments.purchase_grants;
begin
  if buyer is distinct from p_expected_user then
    raise exception 'Account changed' using errcode='42501';
  end if;
  perform scanborn_payments.lock_buyer(buyer);
  select * into policy from scanborn_payments.settings where singleton for share;
  select * into approval from scanborn_payments.purchase_grants where user_id=buyer for update;
  if not found or not scanborn_payments.current_age_grant(policy,approval,clock_timestamp()) then
    raise exception 'Purchase not approved' using errcode='42501';
  end if;
  if p_version is distinct from approval.limits_version then
    raise exception 'Reload personal limits' using errcode='40001';
  end if;
  if p_daily_pence<=0 or p_monthly_pence<=0 or p_hourly_orders<=0 then
    raise exception 'Invalid personal limit' using errcode='22023';
  end if;
  update scanborn_payments.purchase_grants set daily_pence=p_daily_pence,monthly_pence=p_monthly_pence,
    hourly_orders=p_hourly_orders,limits_version=limits_version+1 where user_id=buyer;
  return private.scanborn_purchase_limits(buyer);
end
$$;

create or replace function scanborn_payments.checkout_context(buyer uuid,login_id uuid,ref uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  available boolean;
  policy scanborn_payments.settings;
  order_policy uuid;
  item jsonb;
begin
  perform scanborn_payments.lock_buyer(buyer);
  if not exists (select 1 from auth.sessions where id=login_id and user_id=buyer
      and (not_after is null or not_after>clock_timestamp())) then
    raise exception 'Sign in again' using errcode='42501';
  end if;
  select * into policy from scanborn_payments.settings where singleton for share;
  select exists (select 1 from scanborn_payments.purchase_grants g
    where g.user_id=buyer and policy.accept_orders
      and policy.reviewed_until>clock_timestamp()+interval '45 minutes'
      and scanborn_payments.current_age_grant(policy,g,clock_timestamp())
      and g.adult_verified_until>clock_timestamp()+interval '45 minutes' for share) into available;
  if ref is not null then
    select jsonb_build_object('pack',pack,'pence',pence,'sessionId',session_id,
      'expires',floor(extract(epoch from created_at))::bigint+2700,
      'state',case
        when credited_at is not null or refunded_before_credit_at is not null then 'paid'
        when risk_hold then 'review'
        when expired_at is not null then 'expired'
        when session_id is not null then 'bound'
        when created_at<=clock_timestamp()-interval '10 minutes' then 'closed'
        else 'unbound' end),age_policy_id
    into item,order_policy from scanborn_payments.orders where user_id=buyer and order_id=ref;
    -- Keep order inspection and cancellation available during a policy change.
    if found and order_policy is distinct from policy.age_policy_id then available:=false; end if;
  end if;
  return jsonb_build_object('enabled',available,'order',item);
end
$$;

create or replace function scanborn_payments.check_spending(o scanborn_payments.orders, deadline timestamptz)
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
  if not found or policy.reviewed_until is null then
    raise exception 'Purchase policy unavailable' using errcode='42501';
  end if;
  update scanborn_payments.purchase_grants set revision=revision+1
    where user_id=o.user_id and revoked_at is null returning * into approval;
  if not found then raise exception 'Purchase not approved' using errcode='42501'; end if;

  checked_at := clock_timestamp();
  if o.age_policy_id is distinct from policy.age_policy_id
     or not scanborn_payments.current_age_grant(policy,approval,checked_at)
     or least(policy.reviewed_until,approval.adult_verified_until)<=checked_at
     or deadline>least(policy.reviewed_until,approval.adult_verified_until)
     or deadline<=checked_at or deadline>checked_at+interval '1 hour'
     or o.expired_at is not null or o.observed_payment is not null
     or (o.session_id is not null and o.session_expires_at is null)
     or (o.session_id is null and o.created_at<=checked_at-interval '10 minutes') then
    raise exception 'Purchase window closed' using errcode='42501';
  end if;

  if approval.daily_pence is null and approval.monthly_pence is null and approval.hourly_orders is null then
    return;
  end if;

  -- Count gross deliveries from their server settlement time. Refunds and
  -- chargebacks never reopen the rolling allowance. Reserve the entire price
  -- while Stripe can still complete a session, even after a local timeout.
  -- One snapshot covers both sides of a concurrent pending-to-paid transition.
  select coalesce(sum(pence) filter (where coalesce(credited_at,refunded_before_credit_at)>checked_at-interval '24 hours'),0),
         coalesce(sum(pence) filter (where coalesce(credited_at,refunded_before_credit_at)>checked_at-interval '720 hours'),0),
         coalesce(sum(pence) filter (where credited_at is null and expired_at is null and refunded_before_credit_at is null
           and (session_id is not null or created_at>checked_at-interval '10 minutes')),0),
         count(*) filter (where created_at>checked_at-interval '1 hour')
    into day_total,month_total,held,attempts from scanborn_payments.orders
    where user_id=o.user_id and (coalesce(credited_at,refunded_before_credit_at)>checked_at-interval '720 hours'
      or (credited_at is null and expired_at is null) or created_at>checked_at-interval '1 hour');
  -- The candidate is in the transaction already. A refusal rolls back the
  -- insert, and a retry of the same order contributes exactly once.
  if (approval.daily_pence is not null and day_total+held>approval.daily_pence)
     or (approval.monthly_pence is not null and month_total+held>approval.monthly_pence)
     or (approval.hourly_orders is not null and attempts>approval.hourly_orders) then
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
  -- require_open holds a shared lock on the selected policy until commit.
  insert into scanborn_payments.orders(order_id,user_id,pack,age_policy_id)
    select ref,buyer,item,age_policy_id from scanborn_payments.settings where singleton
    on conflict (order_id) do nothing;
  select * into o from scanborn_payments.orders where order_id=ref for update;
  if not found or o.user_id is distinct from buyer or o.pack is distinct from item
     or o.credited_at is not null then
    raise exception 'Order conflict' using errcode='22023';
  end if;
  perform scanborn_payments.check_spending(o,o.session_expires_at);
  return jsonb_build_object('orderId',o.order_id,'pack',o.pack,'pence',o.pence,'sessionId',o.session_id);
end
$$;

revoke all on function scanborn_payments.rotate_age_policy(),
  scanborn_payments.current_age_grant(scanborn_payments.settings,scanborn_payments.purchase_grants,timestamptz)
  from public,anon,authenticated,service_role;
commit;
