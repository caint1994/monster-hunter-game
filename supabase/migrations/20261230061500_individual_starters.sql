-- Issued draws and existing saves keep their original barcode forever. Only
-- a fresh v2 reservation exposes the server-generated receipt UUID for use
-- as the seed of the ordinary personality, gene, potential and passive rules.
begin;
set local search_path = '';
set local lock_timeout = '5s';
alter table private.first_hunt_draws add column individual boolean not null default false;

-- Both endpoints take the same locks, so the first request fixes the format
-- even when different client versions race. Never accept a caller's seed.
create function private.first_hunt_reserve(p_request uuid, p_v2 boolean)
returns jsonb language plpgsql set search_path='' as $$
declare
  hunter uuid := auth.uid();
  receipt private.first_hunt_draws;
  pool private.wild_species_identity[];
  chosen private.wild_species_identity;
  draw bigint;
  won boolean;
begin
  if p_request is null then raise exception 'First Hunt request required' using errcode='22023'; end if;
  if hunter is null then
    perform pg_advisory_xact_lock(hashtextextended('guest-first-hunt:'||p_request::text,0));
    select * into receipt from private.first_hunt_draws where guest_request=p_request;
  else
    hunter := scanborn_gifting.require_user();
    perform pg_advisory_xact_lock(hashtextextended('first-hunt:'||hunter::text,0));
    if exists (select from public.player_saves where user_id=hunter and not private.first_hunt_empty(payload))
       or exists (select from private.radiant_entitlements where user_id=hunter and barcode like 'FIRST-HUNT%') then
      raise exception 'First Hunt already claimed' using errcode='23514';
    end if;
    select * into receipt from private.first_hunt_draws where user_id=hunter;
  end if;
  if receipt.id is null then
    select array_agg(s order by family_index,form_index) into pool
      from private.wild_species_identity s where rules_version='138.10.1' and family not like 'myth%';
    if pool is null then raise exception 'Starter catalogue unavailable'; end if;
    loop
      draw := ('x'||substr(gen_random_uuid()::text,1,8))::bit(32)::bigint;
      exit when draw < 4294967296 - 4294967296 % cardinality(pool);
    end loop;
    chosen := pool[1 + draw % cardinality(pool)];
    won := private.roll_radiant();
    insert into private.first_hunt_draws(user_id,guest_request,guest_token,family_id,species,radiant,individual)
      values (hunter,case when hunter is null then p_request end,
              case when hunter is null and won then gen_random_uuid() end,chosen.family,chosen.species,won,p_v2)
      returning * into receipt;
  elsif receipt.individual and not p_v2 then
    raise exception 'Refresh Scanborn to finish First Hunt' using errcode='23514';
  end if;
  return jsonb_strip_nulls(jsonb_build_object('familyId',receipt.family_id,'name',receipt.species,
      'radiant',receipt.radiant,'token',case when hunter is null then receipt.guest_token end))
    || case when p_v2 then jsonb_build_object('starterId',case when receipt.individual then receipt.id end)
            else '{}'::jsonb end;
end
$$;

create or replace function private.scanborn_first_hunt(p_request uuid)
returns jsonb language sql security definer set search_path=''
  return private.first_hunt_reserve(p_request,false);
create function private.scanborn_first_hunt_v2(p_request uuid)
returns jsonb language sql security definer set search_path=''
  return private.first_hunt_reserve(p_request,true);
create function public.scanborn_first_hunt_v2(p_request uuid)
returns jsonb language sql security invoker set search_path=''
  return private.scanborn_first_hunt_v2(p_request);
revoke all on function private.first_hunt_reserve(uuid,boolean),
  private.scanborn_first_hunt_v2(uuid),public.scanborn_first_hunt_v2(uuid)
  from public,anon,authenticated,service_role;
grant execute on function private.scanborn_first_hunt_v2(uuid),public.scanborn_first_hunt_v2(uuid)
  to anon,authenticated;

-- Still runs after Ascension and before Radiant verification. A saved UUID
-- alone is never a guest claim. The original request must match too, and a
-- winning guest additionally needs the unspent token. A failed save rolls
-- back ownership and any entitlement along with it.
create or replace function private.scanborn_bind_first_hunt()
returns trigger language plpgsql security definer set search_path='' as $$
declare
  members jsonb;
  m jsonb;
  code text;
  request_id text;
  receipt private.first_hunt_draws;
begin
  if tg_op='UPDATE' and old.user_id=new.user_id
     and old.payload#>'{data,monsterCollection}' is not distinct from new.payload#>'{data,monsterCollection}' then
    return new;
  end if;
  if not coalesce(pg_input_is_valid(new.payload#>>'{data,monsterCollection}','jsonb'),false) then return new; end if;
  members := (new.payload#>>'{data,monsterCollection}')::jsonb;
  if jsonb_typeof(members) is distinct from 'array' then return new; end if;
  for m in select value from jsonb_array_elements(members) where value->>'barcode' like 'FIRST-HUNT%' loop
    if code is not null then raise exception 'Duplicate First Hunt' using errcode='23514'; end if;
    code := m->>'barcode';
  end loop;
  if code is null then return new; end if;

  perform pg_advisory_xact_lock(hashtextextended('first-hunt:'||new.user_id::text,0));
  select * into receipt from private.first_hunt_draws where user_id=new.user_id;
  if receipt.id is null then
    if pg_input_is_valid(new.payload#>>'{data,monsterDiscoveryExpansion}','jsonb') then
      request_id := (new.payload#>>'{data,monsterDiscoveryExpansion}')::jsonb->>'firstHuntRequest';
    end if;
    if code='FIRST-HUNT' and pg_input_is_valid(request_id,'uuid') and exists (
      select from private.first_hunt_draws where guest_request=request_id::uuid and individual
    ) then raise exception 'First Hunt barcode changed' using errcode='23514'; end if;
    if auth.uid()=new.user_id and (tg_op='INSERT' or private.first_hunt_empty(old.payload)) then
      if code<>'FIRST-HUNT' and pg_input_is_valid(request_id,'uuid') then
        perform scanborn_gifting.require_user();
        update private.first_hunt_draws set user_id=new.user_id
          where guest_request=request_id::uuid and individual and user_id is null
            and code='FIRST-HUNT-'||id::text
            and guest_token::text is not distinct from m->>'radiantToken'
            and radiant=coalesce(m->'radiant'='true'::jsonb,false)
          returning * into receipt;
      elsif code='FIRST-HUNT' and m->'radiant'='true'::jsonb and pg_input_is_valid(m->>'radiantToken','uuid') then
        perform scanborn_gifting.require_user();
        update private.first_hunt_draws set user_id=new.user_id
          where guest_token=(m->>'radiantToken')::uuid and not individual and user_id is null
          returning * into receipt;
      end if;
    end if;
    if receipt.id is null then
      -- Historical starter saves predate server receipts. The existing
      -- Radiant verifier continues to protect old conversions and imports.
      if code='FIRST-HUNT' then return new; end if;
      raise exception 'Unverified First Hunt' using errcode='23514';
    end if;
  end if;
  if code is distinct from (case when receipt.individual then 'FIRST-HUNT-'||receipt.id::text else 'FIRST-HUNT' end)
     or receipt.family_id is distinct from m->>'familyId'
     or receipt.species is distinct from (case when m->>'name'='Luminala' then 'Luminox' else m->>'name' end)
     or coalesce(m->>'originalRarity',m->>'rarity') is distinct from 'Common'
     or (receipt.individual and m ?| array['geneticTrait','onlineIdentity']) then
    raise exception 'First Hunt identity mismatch' using errcode='23514';
  end if;
  if receipt.radiant then
    insert into private.radiant_entitlements(user_id,barcode,family_id,species,rarity,origin)
      values(new.user_id,code,receipt.family_id,receipt.species,'Common',
             case when receipt.guest_request is null then 'scan' else 'guest' end)
      on conflict (user_id,barcode) do nothing;
  end if;
  return new;
end
$$;

-- Ranked combat also verifies the numbered barcode on admission. Preserve
-- the existing treatment of unnumbered saves and unrelated combat rules.
do $upgrade$
declare
  body text := pg_get_functiondef('seeker_arena.founders_identity(uuid,jsonb,jsonb)'::regprocedure);
  marker text := $old$or (code='FIRST-HUNT' and base_rarity<>'Common')$old$;
begin
  if strpos(body,marker)=0 then raise exception 'Unexpected ranked First Hunt validation'; end if;
  execute replace(body,marker,marker||$new$
     or (code like 'FIRST-HUNT-%' and (base_rarity is distinct from 'Common'
       or m ?| array['geneticTrait','onlineIdentity'] or not exists (
         select from private.first_hunt_draws d where d.user_id=u and d.individual
           and code='FIRST-HUNT-'||d.id::text and fam=d.family_id and species_name=d.species
       )))$new$);
end
$upgrade$;
commit;
