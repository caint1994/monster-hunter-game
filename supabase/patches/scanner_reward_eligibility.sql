-- Scanborn scanner reward eligibility and transaction-safe result codes.
-- Additive v2 endpoint; the legacy boolean endpoint continues to work.
-- No player saves, energy balances or existing scan records are reset.
create or replace function private.scan_reward_eligibility(save_data jsonb, code text, scan_date date)
returns text
language plpgsql stable
set search_path = ''
as $$
declare
  monsters jsonb := coalesce(nullif((save_data->>'monsterCollection')::jsonb,'null'::jsonb),'[]'::jsonb);
  ledger jsonb := coalesce(nullif((save_data->>'monsterRewardBarcodes')::jsonb,'null'::jsonb),'[]'::jsonb);
  expansion jsonb := coalesce(nullif((save_data->>'monsterDiscoveryExpansion')::jsonb,'null'::jsonb),'{}'::jsonb);
  owned jsonb;
begin
  -- Invalid snapshots fail closed rather than risking a charge against a bad save.
  if jsonb_typeof(monsters) <> 'array' or jsonb_typeof(ledger) <> 'array'
     or jsonb_typeof(expansion) <> 'object' then
    raise exception 'Invalid scan reward history' using errcode='22023';
  end if;
  select m into owned from jsonb_array_elements(monsters) m
    where m->>'barcode'=code and coalesce(m->>'donated','false')<>'true' limit 1;
  if owned is not null then
    if owned->>'level'='100' and exists (
      select 1 from jsonb_array_elements(monsters) m
      where m->>'barcode'='DAILY-ESSENCE-'||to_char(scan_date,'YYYY-MM-DD')||'-'||code
    ) then return 'already_scanned_today'; end if;
    return 'eligible';
  end if;
  if ledger ? code
      or coalesce(expansion->'claims','{}'::jsonb) ? code
      or coalesce(expansion->'resolvedWildEncounters','[]'::jsonb) ? code
      or expansion->>'pendingWildBarcode'=code
      or exists(select 1 from jsonb_array_elements(monsters) m where m->>'barcode'=code)
  then return 'already_claimed'; end if;
  return 'eligible';
end;
$$;
revoke all on function private.scan_reward_eligibility(jsonb,text,date) from public,anon,authenticated;

create or replace function private.register_daily_barcode_scan_v2(code text, request uuid, local_claimed boolean)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  hunter uuid := auth.uid();
  today date := (statement_timestamp() at time zone 'UTC')::date;
  checksum integer := 0;
  digit integer;
  state jsonb;
  prior_request uuid;
  save_data jsonb;
  eligibility text;
begin
  if hunter is null or not exists(select 1 from auth.users where id=hunter and email_confirmed_at is not null) then
    raise exception 'Verified account required' using errcode='42501';
  end if;
  if request is null or code is null or code !~ '^[0-9]{13}$' then
    raise exception 'Invalid barcode or scan request' using errcode='22023';
  end if;
  for digit in 1..13 loop
    checksum := checksum + substr(code,digit,1)::integer * case when digit % 2=0 then 3 else 1 end;
  end loop;
  if checksum % 10 <> 0 then raise exception 'Invalid barcode checksum' using errcode='22023'; end if;

  -- The existing energy helper locks the player's energy row (ordinary accounts).
  -- The daily ledger primary key also prevents duplicate developer scans.
  state := private.scanner_energy_state();
  select s.request_id into prior_request from private.daily_barcode_scans s
    where s.user_id=hunter and s.barcode=code and s.scan_day=today;
  if prior_request is not null and (prior_request<>request or coalesce(local_claimed,false)) then
    return jsonb_build_object('status','already_scanned_today','day',today,'replayed',false);
  end if;
  -- A client may voluntarily reject its own locally claimed barcode; it cannot
  -- use this flag to bypass the server's saved-reward history or obtain a reward.
  if coalesce(local_claimed,false) then
    return jsonb_build_object('status','already_claimed','day',today,'replayed',false);
  end if;
  select p.payload->'data' into save_data from public.player_saves p where p.user_id=hunter;
  eligibility := private.scan_reward_eligibility(coalesce(save_data,'{}'::jsonb),code,today);
  if eligibility <> 'eligible' then
    return jsonb_build_object('status',case when prior_request is not null then 'already_scanned_today' else eligibility end,'day',today,'replayed',false);
  end if;
  -- A response lost in transit can be recovered by retrying the original request
  -- ID within the same UTC day, without another energy charge or scan record.
  if prior_request=request then
    return jsonb_build_object('status','accepted','day',today,'replayed',true);
  end if;
  if not (state->>'developer')::boolean and (state->>'energy')::integer<1 then
    return jsonb_build_object('status','insufficient_energy','day',today,'replayed',false);
  end if;
  insert into private.daily_barcode_scans as scans(user_id,barcode,scan_day,request_id)
    values(hunter,code,today,request)
    on conflict(user_id,barcode) do update set scan_day=excluded.scan_day, request_id=excluded.request_id
    where scans.scan_day<excluded.scan_day;
  if not found then
    return jsonb_build_object('status','already_scanned_today','day',today,'replayed',false);
  end if;
  if not (state->>'developer')::boolean then
    update private.scanner_energy set energy=energy-1,
      updated_at=case when energy=50 then statement_timestamp() else updated_at end
      where user_id=hunter;
  end if;
  return jsonb_build_object('status','accepted','day',today,'replayed',false);
end;
$$;

revoke all on function private.register_daily_barcode_scan_v2(text,uuid,boolean) from public,anon,authenticated;
grant execute on function private.register_daily_barcode_scan_v2(text,uuid,boolean) to authenticated;

create or replace function public.register_daily_barcode_scan_v2(p_barcode text,p_request_id uuid,p_local_claimed boolean default false)
returns jsonb
language sql security invoker set search_path = ''
as $$
  select private.register_daily_barcode_scan_v2(p_barcode,p_request_id,p_local_claimed);
$$;
revoke all on function public.register_daily_barcode_scan_v2(text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.register_daily_barcode_scan_v2(text,uuid,boolean) to authenticated;

-- Legacy clients still receive a boolean; do not re-award a legacy request.
create or replace function private.register_daily_barcode_scan(code text,request uuid)
returns boolean
language plpgsql security definer set search_path = ''
as $$
declare result jsonb;
begin
  result := private.register_daily_barcode_scan_v2(code,request,false);
  return result->>'status'='accepted' and not (result->>'replayed')::boolean;
end;
$$;
revoke all on function private.register_daily_barcode_scan(text,uuid) from public,anon,authenticated;
grant execute on function private.register_daily_barcode_scan(text,uuid) to authenticated;
