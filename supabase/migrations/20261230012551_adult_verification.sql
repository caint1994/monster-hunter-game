-- Review only. No login, provider, approval, policy date or payment switch is provisioned.
begin;
alter table scanborn_payments.settings add column age_reviewed_until timestamptz
  check (isfinite(age_reviewed_until));

-- One short-lived record per account. No identity attributes, tokens, links or raw results.
create table scanborn_payments.age_checks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state text not null check (state in ('creating','pending','declined','cancelled','expired','error')),
  attempt uuid unique,
  login_id uuid,
  provider_session uuid unique,
  deadline timestamptz,
  window_start timestamptz not null,
  starts smallint not null check (starts between 1 and 3),
  changed_at timestamptz not null,
  check ((state in ('creating','pending'))=(attempt is not null)),
  check ((attempt is null)=(login_id is null) and (attempt is null)=(deadline is null)),
  check ((state='pending')=(provider_session is not null))
);
alter table scanborn_payments.age_checks enable row level security;
revoke all on scanborn_payments.age_checks from public,anon,authenticated,service_role;

-- Only the dedicated age service may call this routine. The provider result
-- is a trusted server input. Receipt, checkout and browser roles get no access.
create function scanborn_payments.age_step(buyer uuid, login uuid, operation text,
  ref uuid, provider_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  current_check scanborn_payments.age_checks;
  approval scanborn_payments.purchase_grants;
  policy_end timestamptz;
  ts timestamptz;
  valid_until timestamptz;
  outcome text;
begin
  if operation is null or operation not in ('status','start','cancel','bind','approved','declined','cancelled','error','pending')
      or buyer is null or login is null then
    raise exception 'Invalid check' using errcode='22023';
  end if;
  -- Serialise even the first request. Never hold a transaction across HTTP.
  perform pg_advisory_xact_lock(hashtextextended('scanborn-age-'||buyer::text,0));
  perform scanborn_payments.lock_buyer(buyer);
  perform 1 from auth.sessions where id=login and user_id=buyer
    and (not_after is null or not_after>clock_timestamp()) for share;
  if not found then raise exception 'Sign in again' using errcode='42501'; end if;

  select age_reviewed_until into policy_end from scanborn_payments.settings where singleton for share;
  select * into approval from scanborn_payments.purchase_grants where user_id=buyer for update;
  select * into current_check from scanborn_payments.age_checks where user_id=buyer for update;
  ts:=clock_timestamp();
  if approval.revoked_at is not null then
    delete from scanborn_payments.age_checks where user_id=buyer;
    return jsonb_build_object('status','revoked');
  end if;
  if current_check.deadline<=ts then
    update scanborn_payments.age_checks set state='expired',attempt=null,provider_session=null,
      login_id=null,deadline=null,changed_at=ts where user_id=buyer returning * into current_check;
  end if;
  if operation='cancel' and current_check.attempt is not null then
    -- A later provider reply no longer has a matching reference.
    update scanborn_payments.age_checks set state='cancelled',attempt=null,provider_session=null,
      login_id=null,deadline=null,changed_at=ts where user_id=buyer;
    return jsonb_build_object('status','cancelled');
  end if;
  if approval.adult_verified_until>ts then
    return jsonb_build_object('status','verified','until',approval.adult_verified_until);
  end if;
  if policy_end is null or policy_end<=ts+interval '1 hour' then
    return jsonb_build_object('status','disabled');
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
    insert into scanborn_payments.age_checks as a
      (user_id,state,attempt,login_id,deadline,window_start,starts,changed_at)
      values(buyer,'creating',gen_random_uuid(),login,ts+interval '15 minutes',ts,1,ts)
    on conflict(user_id) do update set
      state='creating',attempt=excluded.attempt,login_id=login,deadline=excluded.deadline,
      window_start=case when a.window_start<=ts-interval '24 hours' then ts else a.window_start end,
      starts=case when a.window_start<=ts-interval '24 hours' then 1 else a.starts+1 end,changed_at=ts
    returning * into current_check;
    return jsonb_build_object('status','creating','ref',current_check.attempt);
  end if;

  -- Recheck the exact attempt after every network round trip, including
  -- inconclusive results. Cancellation, revocation, logout and expiry win.
  if ref is null or current_check.attempt is distinct from ref or current_check.login_id is distinct from login then
    return jsonb_build_object('status',case when current_check.state in ('cancelled','expired','declined')
      then current_check.state else 'error' end);
  end if;
  if operation='bind' and current_check.state='creating' and provider_id is not null then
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
    -- Renewal changes only validity. Never clear a revocation or a personal limit.
    valid_until:=least(policy_end,ts+interval '90 days');
    insert into scanborn_payments.purchase_grants as g(user_id,adult_verified_until)
      values(buyer,valid_until) on conflict(user_id) do update
      set adult_verified_until=excluded.adult_verified_until,revision=g.revision+1
      where g.revoked_at is null and g.adult_verified_until<=ts;
    if not found then return jsonb_build_object('status','revoked'); end if;
    delete from scanborn_payments.age_checks where user_id=buyer;
    return jsonb_build_object('status','verified','until',valid_until);
  end if;
  if operation not in ('cancelled','declined','error') then
    raise exception 'Invalid check' using errcode='42501';
  end if;
  update scanborn_payments.age_checks set state=operation,attempt=null,provider_session=null,
    login_id=null,deadline=null,changed_at=ts where user_id=buyer;
  return jsonb_build_object('status',operation);
end
$$;

-- Owner-only operations. Revocation also invalidates unfinished checks.
create function scanborn_payments.revoke_adult(buyer uuid)
returns void language plpgsql security definer set search_path='' as $$
begin
  perform pg_advisory_xact_lock(hashtextextended('scanborn-age-'||buyer::text,0));
  insert into scanborn_payments.purchase_grants as g(user_id,adult_verified_until,revoked_at)
    values(buyer,clock_timestamp(),clock_timestamp())
  on conflict(user_id) do update set revoked_at=clock_timestamp(),revision=g.revision+1;
  delete from scanborn_payments.age_checks where user_id=buyer;
end
$$;

create function scanborn_payments.prune_age_checks()
returns void language plpgsql security definer set search_path='' as $$
begin
  update scanborn_payments.age_checks set state='expired',attempt=null,provider_session=null,
    login_id=null,deadline=null where deadline<=clock_timestamp();
  delete from scanborn_payments.age_checks where changed_at<=clock_timestamp()-interval '24 hours';
end
$$;
revoke all on all functions in schema scanborn_payments from public,anon,authenticated,service_role;
commit;
