-- Seeker Tokens are account-bound. Saves, restores and developer gifts never
-- issue or move ST. This migration does not grant credits or enable checkout.
begin;

-- Append one receipt per successful operation. Versions order entries even if
-- timestamps coincide. Retain consumed provider references after an account
-- deletion, removing the owner link so they cannot fund a second account.
create table private.seeker_token_ledger (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  version bigint not null check (version between 1 and 9007199254740991),
  kind text not null,
  amount integer not null,
  balance integer not null check (balance >= 0),
  created_at timestamptz not null default clock_timestamp(),
  credit_ref text unique check (octet_length(credit_ref) between 1 and 256),
  request_id uuid,
  unique (user_id, version),
  unique (user_id, request_id),
  check (
    (kind = 'credit' and amount in (100,550,1200,2600,7000)
     and credit_ref is not null and request_id is null)
    or (kind in ('energy','stone') and amount < 0
        and credit_ref is null and request_id is not null)
  )
);
alter table private.seeker_token_ledger enable row level security;
revoke all on private.seeker_token_ledger from public, anon, authenticated, service_role;

-- Owner-only fulfilment boundary for a future verified payment integration.
-- No public wrapper, no grant to an API role, and no arbitrary currency amount.
create function private.scanborn_credit_seeker_pack(
  p_user uuid, p_pack text, p_reference text
) returns text language plpgsql security invoker set search_path = '' as $$
declare
  units integer := case p_pack when 'st_100' then 100 when 'st_550' then 550
    when 'st_1200' then 1200 when 'st_2600' then 2600 when 'st_7000' then 7000 end;
  last_version bigint;
  last_balance integer;
begin
  if units is null or p_reference is null or octet_length(p_reference) not between 1 and 256
     or p_reference <> btrim(p_reference) or p_reference ~ '[[:cntrl:]]' then
    raise exception 'Invalid token pack or reference' using errcode = '22023';
  end if;
  if not exists (select 1 from auth.users where id = p_user
     and email_confirmed_at is not null and not coalesce(is_anonymous,false)
     and deleted_at is null and (banned_until is null or banned_until <= now())) then
    raise exception 'Active verified account required' using errcode = '42501';
  end if;

  -- All writers take the same account lock, including first-time credits where
  -- there is no ledger row to lock yet. The reference is unique across accounts.
  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:' || p_user::text, 0));
  select version, balance into last_version, last_balance from private.seeker_token_ledger
    where user_id = p_user order by version desc limit 1;
  insert into private.seeker_token_ledger(user_id,version,kind,amount,balance,credit_ref)
    values (p_user,coalesce(last_version,0)+1,'credit',units,coalesce(last_balance,0)+units,p_reference)
    on conflict (credit_ref) do nothing;
  if found then return 'credited'; end if;
  if exists (select 1 from private.seeker_token_ledger
      where credit_ref = p_reference and user_id = p_user and amount = units) then
    return 'replayed';
  end if;
  raise exception 'Token pack reference mismatch' using errcode = '22023';
end
$$;
revoke all on function private.scanborn_credit_seeker_pack(uuid,text,text)
  from public, anon, authenticated, service_role;

create function private.scanborn_seeker_wallet(p_expected_user uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare hunter uuid := scanborn_gifting.require_user();
begin
  if hunter is distinct from p_expected_user then
    raise exception 'Account changed' using errcode = '42501';
  end if;
  return (
    select jsonb_build_object(
      'balance', coalesce((array_agg(balance order by version desc))[1],0),
      'version', coalesce(max(version),0),
      'history', coalesce(jsonb_agg(jsonb_build_object(
        'kind',kind,'amount',amount,'at',created_at) order by version desc),'[]'::jsonb))
    from (select balance,version,kind,amount,created_at from private.seeker_token_ledger
      where user_id = hunter order by version desc limit 10) recent
  );
end
$$;

create function private.scanborn_spend_tokens(
  p_expected_user uuid, p_item text, p_request_id uuid, p_expected_version bigint
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  hunter uuid := scanborn_gifting.require_user();
  price integer := case p_item when 'energy' then 50 when 'stone' then 1000 end;
  previous text;
  wallet jsonb;
  available integer;
  state jsonb;
begin
  if hunter is distinct from p_expected_user then
    raise exception 'Account changed' using errcode = '42501';
  end if;
  if price is null or p_request_id is null or p_expected_version is null
     or p_expected_version not between 0 and 9007199254740991 then
    raise exception 'Invalid token redemption' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:' || hunter::text, 0));
  wallet := private.scanborn_seeker_wallet(hunter);
  select kind into previous from private.seeker_token_ledger
    where user_id = hunter and request_id = p_request_id;
  if found then
    if previous <> p_item then
      raise exception 'Redemption request mismatch' using errcode = '22023';
    end if;
    return wallet || '{"status":"replayed"}'::jsonb;
  end if;
  if (wallet->>'version')::bigint <> p_expected_version then
    return wallet || '{"status":"changed"}'::jsonb;
  end if;
  available := (wallet->>'balance')::integer;
  if available < price then
    return wallet || '{"status":"insufficient"}'::jsonb;
  end if;

  -- Fulfilment and the debit commit atomically. A failed write rolls both back.
  if p_item = 'energy' then
    -- The existing helper regenerates free charges and locks the scanner row.
    state := private.scanner_energy_state();
    if (state->>'developer')::boolean or (state->>'energy')::integer >= 50 then
      return wallet || '{"status":"full"}'::jsonb;
    end if;
    if (state->>'capacity')::integer is distinct from 50
       or (state->>'developer')::boolean is distinct from false then
      raise exception 'Scanner state unavailable' using errcode = '40001';
    end if;
    update private.scanner_energy set energy = 50, updated_at = statement_timestamp()
      where user_id = hunter and energy = (state->>'energy')::integer and energy between 0 and 49;
    if not found then raise exception 'Scanner state changed' using errcode = '40001'; end if;
  else
    -- This distinct purchase unit leaves the one-time Krakenor receipt intact.
    insert into private.radiant_stones(purchase_unit,user_id)
      values ('seeker:' || hunter::text || ':' || p_request_id::text,hunter);
  end if;
  insert into private.seeker_token_ledger(user_id,version,kind,amount,balance,request_id)
    values (hunter,p_expected_version+1,p_item,-price,available-price,p_request_id);
  return private.scanborn_seeker_wallet(hunter) || '{"status":"spent"}'::jsonb;
end
$$;

create function public.scanborn_seeker_wallet(p_expected_user uuid)
returns jsonb language sql stable security invoker set search_path = '' as $$
  select private.scanborn_seeker_wallet(p_expected_user)
$$;
create function public.scanborn_spend_tokens(
  p_expected_user uuid, p_item text, p_request_id uuid, p_expected_version bigint
) returns jsonb language sql security invoker set search_path = '' as $$
  select private.scanborn_spend_tokens(p_expected_user,p_item,p_request_id,p_expected_version)
$$;
revoke all on function private.scanborn_seeker_wallet(uuid),
  private.scanborn_spend_tokens(uuid,text,uuid,bigint),
  public.scanborn_seeker_wallet(uuid), public.scanborn_spend_tokens(uuid,text,uuid,bigint)
  from public, anon, authenticated, service_role;
grant execute on function private.scanborn_seeker_wallet(uuid),
  private.scanborn_spend_tokens(uuid,text,uuid,bigint),
  public.scanborn_seeker_wallet(uuid), public.scanborn_spend_tokens(uuid,text,uuid,bigint)
  to authenticated;
commit;
