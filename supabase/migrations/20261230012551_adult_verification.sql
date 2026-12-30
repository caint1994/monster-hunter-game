-- Review only. No login, provider, approval, policy date or payment switch is provisioned.
begin;
alter table scanborn_payments.settings add column age_reviewed_until timestamptz
  check (isfinite(age_reviewed_until)),
  add column kws_id_only boolean not null default false;

-- One short-lived record per account. No identity attributes, tokens, links or raw results.
create table scanborn_payments.age_checks (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state text not null check (state in ('creating','pending','declined','cancelled','expired','error')),
  attempt uuid unique,
  login_id uuid,
  provider_session uuid unique,
  kws_binding text check (kws_binding is null or (attempt is not null and length(kws_binding)=64)),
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

-- Only a separate webhook role may record a signed result. Deduplicate for
-- the full attempt lifetime without storing event bodies or email addresses.
create table scanborn_payments.kws_receipts (
  transaction_tag text primary key check (transaction_tag ~ '^[0-9a-f]{64}$'),
  attempt_tag bytea unique not null,
  expires_at timestamptz not null
);
alter table scanborn_payments.kws_receipts enable row level security;
revoke all on scanborn_payments.kws_receipts from public,anon,authenticated,service_role;

create function scanborn_payments.record_kws(ref uuid, mail_tag text, txn text, happened timestamptz)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  pending scanborn_payments.age_checks;
  ts timestamptz;
begin
  perform 1 from scanborn_payments.settings where singleton and kws_id_only
    and age_reviewed_until>clock_timestamp()+interval '1 hour' for share;
  if not found then return false; end if;
  select * into pending from scanborn_payments.age_checks
    where attempt=ref and kws_binding=mail_tag for update;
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

-- Only the dedicated age service may call this routine. The provider result
-- is a trusted server input. Receipt, checkout and browser roles get no access.
create function scanborn_payments.age_step(buyer uuid, login uuid, operation text,
  ref uuid, provider_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  current_check scanborn_payments.age_checks;
  approval scanborn_payments.purchase_grants;
  policy_end timestamptz;
  login_end timestamptz;
  ts timestamptz;
  valid_until timestamptz;
  outcome text;
  kws boolean:=left(operation,4)='kws-';
  kws_selected boolean;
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

  select age_reviewed_until,kws_id_only into policy_end,kws_selected from scanborn_payments.settings where singleton for share;
  select * into approval from scanborn_payments.purchase_grants where user_id=buyer for update;
  select * into current_check from scanborn_payments.age_checks where user_id=buyer for update;
  ts:=clock_timestamp();
  if login_end<=ts then raise exception 'Sign in again' using errcode='42501'; end if;
  if approval.revoked_at is not null then
    delete from scanborn_payments.age_checks where user_id=buyer;
    return jsonb_build_object('status','revoked');
  end if;
  if current_check.deadline<=ts then
    update scanborn_payments.age_checks set state='expired',attempt=null,provider_session=null,kws_binding=null,
      login_id=null,deadline=null,changed_at=ts where user_id=buyer returning * into current_check;
  end if;
  if operation='cancel' and current_check.attempt is not null then
    -- A later provider reply no longer has a matching reference.
    update scanborn_payments.age_checks set state='cancelled',attempt=null,provider_session=null,kws_binding=null,
      login_id=null,deadline=null,changed_at=ts where user_id=buyer;
    return jsonb_build_object('status','cancelled');
  end if;
  if approval.adult_verified_until>ts then
    return jsonb_build_object('status','verified','until',approval.adult_verified_until);
  end if;
  if policy_end is null or policy_end<=ts+interval '1 hour' then
    return jsonb_build_object('status','disabled');
  end if;

  -- Selection is server-owned. Never route an attempt across providers.
  if kws_selected is distinct from kws or (current_check.attempt is not null and
      (current_check.kws_binding is not null)<>kws) then
    return jsonb_build_object('status','disabled');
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
      (user_id,state,attempt,login_id,deadline,window_start,starts,changed_at,kws_binding)
      values(buyer,'creating',nonce,login,ts+interval '15 minutes',ts,1,ts,
        case when kws then encode(sha256(convert_to(nonce::text||':'||address,'UTF8')),'hex') end)
    on conflict(user_id) do update set
      state='creating',attempt=excluded.attempt,kws_binding=excluded.kws_binding,login_id=login,deadline=excluded.deadline,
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
  update scanborn_payments.age_checks set state=operation,attempt=null,provider_session=null,kws_binding=null,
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
  update scanborn_payments.age_checks set state='expired',attempt=null,provider_session=null,kws_binding=null,
    login_id=null,deadline=null where deadline<=clock_timestamp();
  delete from scanborn_payments.kws_receipts where expires_at<=clock_timestamp();
  delete from scanborn_payments.age_checks where changed_at<=clock_timestamp()-interval '24 hours';
end
$$;
revoke all on all functions in schema scanborn_payments from public,anon,authenticated,service_role;
commit;
