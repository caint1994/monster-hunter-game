-- A Radiant is an individual Scanborn, not a skin, species or rarity tier.
-- Keep all authority outside the ten editable save fields. No backfill or
-- rewrites of existing player saves, species or in-progress battles.
begin;

create table private.radiant_entitlements (
  user_id uuid not null references auth.users(id) on delete cascade,
  barcode text not null,
  family_id text not null,
  species text not null,
  rarity text not null,
  origin text not null check (origin in ('scan','guest','stone')),
  primary key (user_id, barcode)
);

-- Guest retries use an opaque per-request UUID. No physical barcode, device
-- identifier or account data is required. A winning token can be bound once.
create table private.radiant_guest_receipts (
  request_id uuid primary key,
  issued_at timestamptz not null default statement_timestamp(),
  reward_code text,
  alternates text[],
  token uuid,
  redeemed boolean not null default false,
  check ((reward_code is null) = (token is null))
);
create index radiant_guest_expiry on private.radiant_guest_receipts(issued_at) where token is null;
create unique index radiant_guest_token on private.radiant_guest_receipts(token) where token is not null;
alter table private.radiant_guest_receipts enable row level security;
alter table private.radiant_entitlements enable row level security;
revoke all on private.radiant_guest_receipts, private.radiant_entitlements
  from public, anon, authenticated, service_role;
alter table private.scanner_random_receipts add column radiant boolean not null default false;

create function private.radiant_species(p_family text, p_name text)
returns boolean language sql stable set search_path = '' as $$
  select exists (
    select 1 from private.wild_species_identity
    where rules_version = '138.10.1' and family = p_family
      and species = case when p_name = 'Luminala' then 'Luminox' else p_name end
  )
$$;

-- The first 32 UUIDv4 bits are uniform. Drop the short tail so each of the
-- 250 outcomes has exactly the same number of draws, including the winner.
create function private.roll_radiant()
returns boolean language plpgsql volatile set search_path = '' as $$
declare draw bigint;
begin
  loop
    draw := ('x'||substr(gen_random_uuid()::text,1,8))::bit(32)::bigint;
    exit when draw < 4294967250;
  end loop;
  return draw % 250 = 0;
end
$$;

-- Roll the form once per accepted scan. If it won, sample a collectible
-- monster seed. This avoids diluting 1/250 by the ordinary monster rate,
-- and a Radiant never simultaneously spawns a wild challenger or loot.
create function private.scanborn_reward_code(p_radiant boolean)
returns text language plpgsql volatile set search_path = '' as $$
declare body text; checksum integer; candidate text;
begin
  for attempt in 1..100 loop
    body := '029977'||lpad(((('x'||substr(gen_random_uuid()::text,1,8))::bit(32)::bigint)%1000000)::text,6,'0');
    checksum := 0;
    for digit in 1..12 loop
      checksum := checksum+substr(body,digit,1)::integer*case when digit%2=0 then 3 else 1 end;
    end loop;
    candidate := body||((10-checksum%10)%10)::text;
    if not p_radiant or (
        private.scanborn_discovery_hash(candidate)%100 between 10 and 49
        and private.scanborn_discovery_hash(candidate||'|rare-event-v132')%10000 >= 86
    ) then
      return candidate;
    end if;
  end loop;
  raise exception 'Unable to allocate a monster reward';
end
$$;

-- Match the browser's ordinaryFamilies order, discoveryHash, species FNV,
-- and rarity bands. A client cannot move a winning code to a different
-- monster. Mythical guardians are never rolled by the scanner.
create function private.grant_scan_radiant(p_user uuid, p_code text, p_origin text)
returns private.radiant_entitlements language plpgsql set search_path = '' as $$
declare
  families constant text[] := array['fire','water','electric','nature','shadow','ice','stone','wind',
    'light','metal','venom','cosmic','magma','smoke','reef','tide'];
  f text := families[1+(private.scanborn_discovery_hash(p_code||'family')%16)::integer];
  idx integer := (private.scanborn_wild_fnv(p_code||':'||f)%3)::integer;
  roll integer := (private.scanborn_discovery_hash(p_code||'rarity')%100)::integer;
  grant_row private.radiant_entitlements;
begin
  insert into private.radiant_entitlements(user_id,barcode,family_id,species,rarity,origin)
    select p_user,p_code,f,s.species,
      case when roll<50 then 'Common' when roll<80 then 'Uncommon' when roll<94 then 'Rare'
           when roll<99 then 'Epic' else 'Legendary' end,p_origin
    from private.wild_species_identity s
    where s.rules_version='138.10.1' and s.family=f and s.form_index=idx
    returning * into strict grant_row;
  return grant_row;
end
$$;

create function private.scanborn_guest_roll(p_request uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  receipt private.radiant_guest_receipts;
  codes text[] := '{}';
  candidate text;
begin
  if p_request is null or auth.uid() is not null then
    raise exception 'Guest scan request required' using errcode='42501';
  end if;
  -- Concurrent retries wait on this key. Only the successful insert rolls.
  insert into private.radiant_guest_receipts(request_id) values(p_request)
    on conflict (request_id) do nothing;
  if found then
    if private.roll_radiant() then
      -- The browser cannot send existing guest reward codes. Supply two
      -- fallbacks for local collisions, all attached to ONE spendable token.
      while cardinality(codes)<3 loop
        candidate := private.scanborn_reward_code(true);
        if candidate <> all(codes) then codes := array_append(codes,candidate); end if;
      end loop;
      update private.radiant_guest_receipts
         set reward_code=codes[1], alternates=codes[2:3], token=gen_random_uuid()
       where request_id=p_request;
    end if;
    -- The guest journal lasts one UTC day. Allow ample time for retries
    -- and drain expired misses in bounded batches without blocking others.
    delete from private.radiant_guest_receipts where request_id in (
      select request_id from private.radiant_guest_receipts
      where token is null and issued_at < statement_timestamp()-interval '72 hours'
      order by issued_at limit 4 for update skip locked
    );
  end if;
  select * into strict receipt from private.radiant_guest_receipts where request_id=p_request;
  if receipt.token is null then
    return jsonb_build_object('radiant',false);
  end if;
  return jsonb_build_object('radiant',true,'rewardCode',receipt.reward_code,
    'alternates',receipt.alternates,'token',receipt.token);
end
$$;

create function public.scanborn_guest_roll(p_request uuid)
returns jsonb language sql security invoker set search_path = ''
  return private.scanborn_guest_roll(p_request);
revoke all on function private.radiant_species(text,text), private.roll_radiant(),
  private.scanborn_reward_code(boolean), private.grant_scan_radiant(uuid,text,text),
  private.scanborn_guest_roll(uuid), public.scanborn_guest_roll(uuid)
  from public, anon, authenticated, service_role;
grant execute on function private.scanborn_guest_roll(uuid), public.scanborn_guest_roll(uuid) to anon;

-- Preserve v3 account verification, energy locking, deduplication, and
-- settlement. The entitlement, receipt, daily entry and charge commit together.
CREATE OR REPLACE FUNCTION private.register_daily_barcode_scan_v3(code text, request uuid, local_claimed boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  hunter uuid:=auth.uid();
  today date:=(statement_timestamp() at time zone 'UTC')::date;
  checksum integer:=0; digit integer; state jsonb; prior_request uuid;
  save_data jsonb; ex jsonb; receipt private.scanner_random_receipts%rowtype;
  won boolean; candidate text;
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
      return jsonb_build_object('status','accepted','day',today,'replayed',true,'rewardCode',receipt.reward_code,'radiant',receipt.radiant);
    end if;
    return jsonb_build_object('status','already_scanned_today','day',today,'replayed',false);
  end if;
  if coalesce(local_claimed,false) or exists(select 1 from private.scanner_random_receipts r where r.user_id=hunter and r.request_id=request) then
    return jsonb_build_object('status','already_claimed','day',today,'replayed',false);
  end if;
  if not (state->>'developer')::boolean and (state->>'energy')::integer<1 then
    return jsonb_build_object('status','insufficient_energy','day',today,'replayed',false);
  end if;
  won:=private.roll_radiant();
  for attempt in 1..100 loop
    candidate:=private.scanborn_reward_code(won);
    if not exists(select 1 from private.radiant_entitlements e where e.user_id=hunter and e.barcode=candidate)
      and not private.random_scan_claimed(save_data,candidate)
      and not (coalesce(ex->'scanOrigins','{}'::jsonb) ? candidate)
      and not exists(select 1 from private.scanner_random_receipts r where r.user_id=hunter and r.reward_code=candidate) then
      exit;
    end if;
    candidate:=null;
  end loop;
  if candidate is null then raise exception 'Unable to allocate scan reward'; end if;
  insert into private.scanner_random_receipts(user_id,barcode,scan_day,request_id,reward_code,radiant)
    values(hunter,code,today,request,candidate,won);
  if won then perform private.grant_scan_radiant(hunter,candidate,'scan'); end if;
  insert into private.daily_barcode_scans as scans(user_id,barcode,scan_day,request_id)
    values(hunter,code,today,request)
    on conflict(user_id,barcode) do update set scan_day=excluded.scan_day,request_id=excluded.request_id
      where scans.scan_day<excluded.scan_day;
  if not found then raise exception 'Scan reservation conflict'; end if;
  if not (state->>'developer')::boolean then
    update private.scanner_energy set energy=energy-1,
      updated_at=case when energy=50 then statement_timestamp() else updated_at end where user_id=hunter;
  end if;
  return jsonb_build_object('status','accepted','day',today,'replayed',false,'rewardCode',candidate,'radiant',won);
end; $function$
;

-- A manual backup must match exactly the same registration as a cloud save.
-- Only the display alias for the existing Luminox identifier is interchangeable.
create function private.radiant_identity_matches(e private.radiant_entitlements, m jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(
    (e).user_id is not null and jsonb_typeof(m->'barcode')='string'
    and (e).barcode=m->>'barcode' and (e).family_id=m->>'familyId' and (e).rarity=m->>'rarity'
    and (case when (e).species='Luminala' then 'Luminox' else (e).species end)
        = (case when m->>'name'='Luminala' then 'Luminox' else m->>'name' end),
    false
  )
$$;

create function private.scanborn_check_radiant_backup(p_monsters jsonb)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare hunter uuid := auth.uid();
begin
  if hunter is null or jsonb_typeof(p_monsters) is distinct from 'array'
     or octet_length(p_monsters::text)>2097152 then return false; end if;
  return (
    select count(distinct m->>'barcode')=jsonb_array_length(p_monsters)
      and count(*) filter (where not private.radiant_identity_matches(e,m))=0
    from jsonb_array_elements(p_monsters) as entries(m)
    left join private.radiant_entitlements e on e.user_id=hunter and e.barcode=m->>'barcode'
  );
end
$$;
create function public.scanborn_check_radiant_backup(p_monsters jsonb)
returns boolean language sql stable security invoker set search_path = ''
  return private.scanborn_check_radiant_backup(p_monsters);
revoke all on function private.radiant_identity_matches(private.radiant_entitlements,jsonb),
  private.scanborn_check_radiant_backup(jsonb), public.scanborn_check_radiant_backup(jsonb)
  from public, anon, authenticated, service_role;
grant execute on function private.scanborn_check_radiant_backup(jsonb),
  public.scanborn_check_radiant_backup(jsonb) to authenticated;

-- Protect every save writer, including cloud restores and server battle
-- settlement. For a legacy client restoring an older snapshot, reinstate a
-- previously earned form on the same identity only, without changing progress.
create function private.scanborn_bind_radiants()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  collection jsonb;
  row_data record;
  m jsonb;
  e private.radiant_entitlements;
  changed boolean := false;
begin
  if tg_op='UPDATE' and new.user_id=old.user_id
     and new.payload#>'{data,monsterCollection}' is not distinct from old.payload#>'{data,monsterCollection}' then
    return new;
  end if;
  -- The existing schema guard remains responsible for malformed snapshots.
  if not pg_input_is_valid(new.payload#>>'{data,monsterCollection}','jsonb') then return new; end if;
  collection := (new.payload#>>'{data,monsterCollection}')::jsonb;
  if jsonb_typeof(collection) is distinct from 'array' then return new; end if;
  if not jsonb_path_exists(collection,'$[*].radiant')
     and not exists(select 1 from private.radiant_entitlements where user_id=new.user_id) then
    return new;
  end if;
  for row_data in
    select c.*, g as entitlement
    from (
      select value, ordinality, count(*) over (partition by value->>'barcode') as copies
      from jsonb_array_elements(collection) with ordinality
    ) c left join private.radiant_entitlements g
      on g.user_id=new.user_id and g.barcode=c.value->>'barcode'
    where c.value ? 'radiant' or g.user_id is not null
  loop
    m := row_data.value;
    e := row_data.entitlement;
    if m ? 'radiant' and jsonb_typeof(m->'radiant') is distinct from 'boolean' then
      raise exception 'Invalid Radiant flag' using errcode='23514';
    end if;
    if e.user_id is null and m->'radiant' is distinct from 'true'::jsonb then continue; end if;
    if row_data.copies <> 1 or jsonb_typeof(m->'barcode') is distinct from 'string' then
      raise exception 'Invalid Radiant identity' using errcode='23514';
    end if;
    -- Only first-time account imports may bind guest receipts. A failed
    -- save or revision conflict rolls back token consumption and the grant.
    if e.user_id is null and tg_op='INSERT' and auth.uid()=new.user_id
       and pg_input_is_valid(m->>'radiantToken','uuid') then
      update private.radiant_guest_receipts set redeemed=true
        where token=(m->>'radiantToken')::uuid and not redeemed
          and (reward_code=m->>'barcode' or m->>'barcode'=any(alternates));
      if found then
        e := private.grant_scan_radiant(new.user_id,m->>'barcode','guest');
      end if;
    end if;
    if not private.radiant_identity_matches(e,m) then
      raise exception 'Unverified Radiant monster' using errcode='23514';
    end if;
    if m->'radiant' is distinct from 'true'::jsonb then
      collection := jsonb_set(collection,array[(row_data.ordinality-1)::text,'radiant'],'true'::jsonb);
      changed := true;
    end if;
  end loop;
  if changed then
    new.payload := jsonb_set(new.payload,'{data,monsterCollection}',to_jsonb(collection::text));
  end if;
  return new;
end
$$;
revoke all on function private.scanborn_bind_radiants() from public, anon, authenticated, service_role;
create trigger scanborn_bind_radiants before insert or update of user_id,payload on public.player_saves
  for each row execute function private.scanborn_bind_radiants();

-- Browser parity: clamp the existing individual potential to at least 5,
-- then include training and prestige as before. Multiply by 1.03 exactly
-- once, *before* the one final floor. Mythical Radiants start at 5 too.
create function private.scanborn_form_stats(
  p_rules text, p_species text, p_level integer, p_rarity text, p_barcode text,
  p_training jsonb, p_prestige integer, p_radiant boolean
) returns jsonb language plpgsql stable set search_path = '' as $$
declare
  base_stats integer[];
  keys constant text[] := array['hp','attack','defence','specialAttack','specialDefence','speed'];
  lvl integer := greatest(1,least(100,coalesce(p_level,1)));
  remaining integer := 30;
  pts integer;
  raw jsonb;
  potential integer;
  rarity double precision := case p_rarity when 'Uncommon' then 1.008 when 'Rare' then 1.016
    when 'Epic' then 1.024 when 'Legendary' then 1.032 when 'Mythical' then 1.04 else 1 end;
  prestige double precision := 1+greatest(0,least(6,coalesce(p_prestige,0)))/100.0::double precision;
  form_multiplier double precision := case when p_radiant then 1.03 else 1 end;
  result jsonb := '{}';
  val integer;
begin
  select s.base_stats into base_stats from private.wild_species_stats s
    where s.rules_version=p_rules and s.species=p_species;
  if not found then raise exception 'Unknown species or rules version' using errcode='22023'; end if;
  for i in 1..6 loop
    raw := p_training->keys[i];
    pts := 0;
    if jsonb_typeof(raw)='number' and (raw::text)::numeric>=0
       and trunc((raw::text)::numeric)=(raw::text)::numeric and (raw::text)::numeric<=9007199254740991 then
      pts := least(10,remaining,(raw::text)::numeric)::integer;
    end if;
    remaining := remaining-pts;
    potential := case when coalesce(p_barcode,'')='' or p_rarity='Mythical'
        or p_barcode ~ '^(BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS|MYTHICAL-)' then 0
      else greatest((private.scanborn_discovery_hash(p_barcode||'|potential|'||keys[i])%9)::integer,3+pts/2) end;
    if p_radiant then potential := greatest(5,potential); end if;
    val := greatest(1,floor((base_stats[i]*(0.25::double precision+lvl/50.0::double precision)
      +case when i=1 then 6+lvl+least(14,lvl) else 5 end)*rarity
      *(1+(potential+pts)/100.0::double precision)*prestige*form_multiplier)::integer);
    result := result||jsonb_build_object(keys[i],val);
  end loop;
  return result;
end
$$;
revoke all on function private.scanborn_form_stats(text,text,integer,text,text,jsonb,integer,boolean)
  from public, anon, authenticated;

-- Retain the original seven-argument entrypoint for ordinary enemies and XP.
create or replace function private.scanborn_wild_stats(
  p_rules text, p_species text, p_level integer, p_rarity text, p_barcode text,
  p_training jsonb, p_prestige integer
) returns jsonb language sql stable set search_path='' as $$
  select private.scanborn_form_stats(p_rules,p_species,p_level,p_rarity,p_barcode,p_training,p_prestige,false);
$$;

-- Keep deployed move/gear rules and historical roster aliases intact. Fail
-- the full migration on drift rather than shipping split combat rules.
do $patch$
declare body text;
begin
  body := pg_get_functiondef('private.scanborn_wild_combat_snapshot(jsonb,jsonb,text,boolean)'::regprocedure);
  body := replace(body, 'stats:=private.scanborn_wild_stats(', 'stats:=private.scanborn_form_stats(');
  body := replace(body, 'private.scanborn_prestige_count(p_monster) end);',
    $new$private.scanborn_prestige_count(p_monster) end,not p_enemy and coalesce(p_monster->'radiant'='true'::jsonb,false));$new$);
  body := replace(body, $old$return jsonb_build_object('species',c.species,$old$,
    $new$return jsonb_build_object('radiant',not p_enemy and coalesce(p_monster->'radiant'='true'::jsonb,false),'species',c.species,$new$);
  if position('stats:=private.scanborn_form_stats(' in body)=0 or
     position('end,not p_enemy and coalesce(' in body)=0 or
     position($s$'radiant',not p_enemy$s$ in body)=0 then
    raise exception 'Unexpected wild/squad snapshot definition';
  end if;
  execute body;

  body := pg_get_functiondef('seeker_arena.snapshot(jsonb,jsonb)'::regprocedure);
  body := replace(body, '    -- Preserve JS double arithmetic',
    $new$    if monster->'radiant'='true'::jsonb then potential:=greatest(5,potential); end if;
    -- Preserve JS double arithmetic$new$);
  body := replace(body, '(1+prestige::double precision/100)))::integer;',
    $new$(1+prestige::double precision/100)
      *(case when monster->'radiant'='true'::jsonb then 1.03::double precision else 1 end)))::integer;$new$);
  body := replace(body, $old$return jsonb_build_object('family',family,$old$,
    $new$return jsonb_build_object('radiant',coalesce(monster->'radiant','false'::jsonb),'family',family,$new$);
  if position('potential:=greatest(5,potential)' in body)=0
     or position('then 1.03::double precision' in body)=0
     or position($s$'radiant',coalesce(monster$s$ in body)=0 then
    raise exception 'Unexpected Unlimited snapshot definition';
  end if;
  execute body;

  -- Only the boolean is public. Do not reveal codes, receipt tokens or the
  -- private entitlement registry to an opponent or battle history.
  body := pg_get_functiondef('seeker_arena.pvp_visible(jsonb)'::regprocedure);
  body := replace(body, $old$jsonb_build_object('name',m->'name',$old$,
    $new$jsonb_build_object('radiant',coalesce(m->'radiant','false'::jsonb),'name',m->'name',$new$);
  if position($s$'radiant',coalesce(m$s$ in body)=0 then
    raise exception 'Unexpected public squad format';
  end if;
  execute body;

  body := pg_get_functiondef('seeker_arena.play(text,jsonb)'::regprocedure);
  body := replace(body, $old$'enemyName',case when mine$old$,
    $new$'radiant',coalesce((case when mine then d.sa else d.sb end)->'radiant','false'::jsonb),
      'enemyRadiant',coalesce((case when mine then d.sb else d.sa end)->'radiant','false'::jsonb),
      'enemyName',case when mine$new$);
  if position($s$'enemyRadiant',$s$ in body)=0 then
    raise exception 'Unexpected public Unlimited format';
  end if;
  execute body;
end
$patch$;
commit;
