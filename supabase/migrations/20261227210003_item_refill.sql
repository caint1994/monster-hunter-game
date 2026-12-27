-- Refills cost one ST per missing charge. Regenerate and lock energy in
-- the same transaction as the debit. No changes to balances, sales or saves.
begin;

create function private.spend_capped_tokens(
  p_expected_user uuid, p_item text, p_request_id uuid, p_expected_version bigint, p_max_price integer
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
  if price is null or p_max_price is null or p_max_price not between 1 and 50
     or p_request_id is null or p_expected_version is null
     or p_expected_version not between 0 and 9007199254740991 then
    raise exception 'Invalid token redemption' using errcode = '22023';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('seeker-tokens:' || hunter::text, 0));
  if exists(select from private.ascension_shards where user_id=hunter and request_id=p_request_id) then
    raise exception 'Redemption request mismatch' using errcode = '22023';
  end if;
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
    price := 50 - (state->>'energy')::integer;
    if price is null or price not between 1 and 50 then
      raise exception 'Scanner state unavailable' using errcode = '40001';
    end if;
    -- The player authorises a ceiling. A concurrent scan must never raise it.
    if price > p_max_price then
      return wallet || '{"status":"changed"}'::jsonb;
    end if;
  end if;
  if available < price then
    return wallet || '{"status":"insufficient"}'::jsonb;
  end if;
  if p_item = 'energy' then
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

revoke all on function private.spend_capped_tokens(uuid,text,uuid,bigint,integer)
  from public,anon,authenticated,service_role;

-- Existing clients confirmed a flat 50 ST. Give them the same discount.
create or replace function private.scanborn_spend_tokens(
  p_expected_user uuid, p_item text, p_request_id uuid, p_expected_version bigint
) returns jsonb language sql security definer set search_path='' as $$
  select private.spend_capped_tokens(p_expected_user,p_item,p_request_id,p_expected_version,50)
$$;

-- A separate quoted endpoint makes an outdated server fail closed. Never
-- fall back to a flat charge when the player has confirmed a smaller price.
create function private.scanborn_refill_scanner(
  p_expected_user uuid, p_request_id uuid, p_expected_version bigint, p_max_price integer
) returns jsonb language plpgsql security definer set search_path='' as $$
declare result jsonb;
begin
  result := private.spend_capped_tokens(p_expected_user,'energy',p_request_id,p_expected_version,p_max_price);
  return private.ascension_snapshot(p_expected_user)||jsonb_build_object('status',result->>'status');
end
$$;
create function public.scanborn_refill_scanner(
  p_expected_user uuid, p_request_id uuid, p_expected_version bigint, p_max_price integer
) returns jsonb language sql security invoker set search_path='' as $$
  select private.scanborn_refill_scanner(p_expected_user,p_request_id,p_expected_version,p_max_price)
$$;
revoke all on function private.scanborn_refill_scanner(uuid,uuid,bigint,integer),
  public.scanborn_refill_scanner(uuid,uuid,bigint,integer) from public,anon,authenticated,service_role;
grant execute on function private.scanborn_refill_scanner(uuid,uuid,bigint,integer),
  public.scanborn_refill_scanner(uuid,uuid,bigint,integer) to authenticated;
commit;
