-- Random scanner receipts (v3). The v1/v2 clients and existing saves remain
-- compatible during rollout. Existing energy balances and daily history are not reset.
create table if not exists private.scanner_random_receipts (
  user_id uuid not null references auth.users(id) on delete cascade,
  barcode text not null check (barcode ~ '^[0-9]{13}$'),
  scan_day date not null,
  request_id uuid not null,
  reward_code text not null check (reward_code ~ '^029977[0-9]{7}$'),
  primary key (user_id,barcode,scan_day),
  unique (user_id,reward_code),
  unique (user_id,request_id)
);
alter table private.scanner_random_receipts enable row level security;
revoke all on private.scanner_random_receipts from public,anon,authenticated;

-- Reward code claims include prior collection, supply, expansion and encounter
-- grants, including a duplicate's receipt saved atomically with its XP.
create or replace function private.random_scan_claimed(data jsonb, code text)
returns boolean language plpgsql stable set search_path='' as $$
declare
  c jsonb:=coalesce(nullif((data->>'monsterCollection')::jsonb,'null'::jsonb),'[]'::jsonb);
  e jsonb:=coalesce(nullif((data->>'monsterDiscoveryExpansion')::jsonb,'null'::jsonb),'{}'::jsonb);
  l jsonb:=coalesce(nullif((data->>'monsterRewardBarcodes')::jsonb,'null'::jsonb),'[]'::jsonb);
begin
  if jsonb_typeof(c)<>'array' or jsonb_typeof(e)<>'object' or jsonb_typeof(l)<>'array' then
    raise exception 'Invalid scan reward history' using errcode='22023';
  end if;
  return l ? code or coalesce(e->'claims','{}'::jsonb) ? code
    or coalesce(e->'resolvedWildEncounters','[]'::jsonb) ? code
    or coalesce(e->>'pendingWildBarcode','')=code
    or exists(select 1 from jsonb_array_elements(c) m where m->>'barcode'=code
      or coalesce(m->'scannerReceipts','[]'::jsonb) ? code);
end; $$;
revoke all on function private.random_scan_claimed(jsonb,text) from public,anon,authenticated;

create or replace function private.register_daily_barcode_scan_v3(code text, request uuid, local_claimed boolean)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  hunter uuid:=auth.uid();
  today date:=(statement_timestamp() at time zone 'UTC')::date;
  checksum integer:=0; digit integer; state jsonb; prior_request uuid;
  save_data jsonb; ex jsonb; receipt private.scanner_random_receipts%rowtype;
  body text; candidate text;
begin
  if hunter is null or not exists(select 1 from auth.users where id=hunter and email_confirmed_at is not null) then
    raise exception 'Verified account required' using errcode='42501';
  end if;
  if request is null or code is null or code !~ '^[0-9]{13}$' then
    raise exception 'Invalid barcode or request' using errcode='22023';
  end if;
  for digit in 1..13 loop
    checksum:=checksum+substr(code,digit,1)::integer*case when digit%2=0 then 3 else 1 end;
  end loop;
  if checksum%10<>0 then raise exception 'Invalid barcode checksum' using errcode='22023'; end if;
  if code='0200000000035' or code like '029978%' or code like '029977%' then
    return jsonb_build_object('status','already_claimed','day',today,'replayed',false);
  end if;
  -- Existing energy helper locks the normal account row. The advisory lock
  -- also serializes developer scans and the secure wild capture trigger.
  state:=private.scanner_energy_state();
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(hunter::text,20261215));
  select p.payload->'data' into save_data from public.player_saves p where p.user_id=hunter;
  save_data:=coalesce(save_data,'{}'::jsonb);
  ex:=coalesce(nullif((save_data->>'monsterDiscoveryExpansion')::jsonb,'null'::jsonb),'{}'::jsonb);
  select s.request_id into prior_request from private.daily_barcode_scans s
    where s.user_id=hunter and s.barcode=code and s.scan_day=today;
  if prior_request is not null then
    select r.* into receipt from private.scanner_random_receipts r
      where r.user_id=hunter and r.barcode=code and r.scan_day=today;
    if prior_request=request and receipt.request_id=request
      and not coalesce(local_claimed,false)
      and not private.random_scan_claimed(save_data,receipt.reward_code) then
      return jsonb_build_object('status','accepted','day',today,'replayed',true,'rewardCode',receipt.reward_code);
    end if;
    return jsonb_build_object('status','already_scanned_today','day',today,'replayed',false);
  end if;
  if coalesce(local_claimed,false) or exists(select 1 from private.scanner_random_receipts r where r.user_id=hunter and r.request_id=request) then
    return jsonb_build_object('status','already_claimed','day',today,'replayed',false);
  end if;
  if not (state->>'developer')::boolean and (state->>'energy')::integer<1 then
    return jsonb_build_object('status','insufficient_energy','day',today,'replayed',false);
  end if;
  -- Cryptographically random server allocation. One reward code per acceptance,
  -- retry and client mapping; no player can choose a favourable seed.
  for attempt in 1..100 loop
    body:='029977'||lpad(((('x'||substr(replace(gen_random_uuid()::text,'-',''),1,8))::bit(32)::bigint)%1000000)::text,6,'0');
    checksum:=0;
    for digit in 1..12 loop
      checksum:=checksum+substr(body,digit,1)::integer*case when digit%2=0 then 3 else 1 end;
    end loop;
    candidate:=body||((10-checksum%10)%10)::text;
    if not private.random_scan_claimed(save_data,candidate)
      and not (coalesce(ex->'scanOrigins','{}'::jsonb) ? candidate)
      and not exists(select 1 from private.scanner_random_receipts r where r.user_id=hunter and r.reward_code=candidate) then
      exit;
    end if;
    candidate:=null;
  end loop;
  if candidate is null then raise exception 'Unable to allocate scan reward'; end if;
  insert into private.scanner_random_receipts(user_id,barcode,scan_day,request_id,reward_code)
    values(hunter,code,today,request,candidate);
  insert into private.daily_barcode_scans as scans(user_id,barcode,scan_day,request_id)
    values(hunter,code,today,request)
    on conflict(user_id,barcode) do update set scan_day=excluded.scan_day,request_id=excluded.request_id
      where scans.scan_day<excluded.scan_day;
  if not found then raise exception 'Scan reservation conflict'; end if;
  if not (state->>'developer')::boolean then
    update private.scanner_energy set energy=energy-1,
      updated_at=case when energy=50 then statement_timestamp() else updated_at end where user_id=hunter;
  end if;
  return jsonb_build_object('status','accepted','day',today,'replayed',false,'rewardCode',candidate);
end; $$;
revoke all on function private.register_daily_barcode_scan_v3(text,uuid,boolean) from public,anon,authenticated;
grant execute on function private.register_daily_barcode_scan_v3(text,uuid,boolean) to authenticated;
create or replace function public.register_daily_barcode_scan_v3(p_barcode text,p_request_id uuid,p_local_claimed boolean default false)
returns jsonb language sql security invoker set search_path='' as $$
  select private.register_daily_barcode_scan_v3(p_barcode,p_request_id,p_local_claimed);
$$;
revoke all on function public.register_daily_barcode_scan_v3(text,uuid,boolean) from public,anon,authenticated;
grant execute on function public.register_daily_barcode_scan_v3(text,uuid,boolean) to authenticated;

-- Existing secure wild encounter trigger uses v3 reward identity when present.
-- Legacy clients continue to use the physical barcode exactly as before.
CREATE OR REPLACE FUNCTION private.scanborn_capture_wild_scan()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare v_payload jsonb; reward_code text;
begin
 
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(new.user_id::text,20261215));
 if exists(select 1 from private.wild_encounters where user_id=new.user_id and status='pending') then raise exception 'Resolve pending wild encounter first' using errcode='P0001'; end if;
 if not private.scanborn_wild_rollout_allowed(new.user_id) then return new; end if;
 select r.reward_code into reward_code from private.scanner_random_receipts r
 where r.user_id=new.user_id and r.barcode=new.barcode and r.scan_day=new.scan_day and r.request_id=new.request_id;
 reward_code:=coalesce(reward_code,new.barcode);
 if exists(select 1 from private.wild_encounters where user_id=new.user_id and (barcode=reward_code or scan_request_id=new.request_id)) then return new; end if;
 select payload into v_payload from public.player_saves where user_id=new.user_id;
 if found and private.scanborn_wild_eligible(v_payload,reward_code) then
 insert into private.wild_encounters(user_id,barcode,scan_request_id) values(new.user_id,reward_code,new.request_id);
 end if;
 return new;
end; $function$;
