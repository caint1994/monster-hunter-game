-- A starter has its own receipt. It never uses scanner energy, the daily
-- ledger, a retail scan reward, or a second roll on a save retry.
begin;
set local search_path = '';
set local lock_timeout = '5s';

create table private.first_hunt_draws (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete cascade,
  guest_request uuid unique,
  guest_token uuid unique,
  family_id text not null check (family_id not like 'myth%'),
  species text not null,
  radiant boolean not null,
  check (user_id is not null or guest_request is not null),
  check ((guest_token is not null) = (guest_request is not null and radiant))
);
alter table private.first_hunt_draws enable row level security;
revoke all on private.first_hunt_draws from public, anon, authenticated, service_role;

-- Donated partners remain in monsterCollection. An account can already
-- have a profile and a story save when it reaches Dr. Lyra.
create function private.first_hunt_empty(p_payload jsonb)
returns boolean language sql immutable set search_path='' as $$
  select coalesce((p_payload#>>'{data,monsterCollection}')::jsonb,'[]'::jsonb) = '[]'::jsonb
    and coalesce((p_payload#>>'{data,monsterHunterMissions}')::jsonb->>'lifetimeWins','0') = '0'
$$;

create function private.scanborn_first_hunt(p_request uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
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
    -- Same lock as first-time guest imports, including before a save exists.
    perform pg_advisory_xact_lock(hashtextextended('first-hunt:'||hunter::text,0));
    if exists (select from public.player_saves where user_id=hunter and not private.first_hunt_empty(payload))
       or exists (select from private.radiant_entitlements where user_id=hunter and barcode='FIRST-HUNT') then
      raise exception 'First Hunt already claimed' using errcode='23514';
    end if;
    select * into receipt from private.first_hunt_draws where user_id=hunter;
  end if;
  if receipt.id is null then
    -- One slot per species, even for families with three distinct members.
    select array_agg(s order by family_index,form_index) into pool
      from private.wild_species_identity s where rules_version='138.10.1' and family not like 'myth%';
    if pool is null then raise exception 'Starter catalogue unavailable'; end if;
    -- Reject the short tail of the uniform 32-bit range before reducing it.
    loop
      draw := ('x'||substr(gen_random_uuid()::text,1,8))::bit(32)::bigint;
      exit when draw < 4294967296 - 4294967296 % cardinality(pool);
    end loop;
    chosen := pool[1 + draw % cardinality(pool)];
    won := private.roll_radiant();
    insert into private.first_hunt_draws(user_id,guest_request,guest_token,family_id,species,radiant)
      values (hunter,case when hunter is null then p_request end,
              case when hunter is null and won then gen_random_uuid() end,chosen.family,chosen.species,won)
      returning * into receipt;
  end if;
  return jsonb_strip_nulls(jsonb_build_object('familyId',receipt.family_id,'name',receipt.species,
    'radiant',receipt.radiant,'token',case when hunter is null then receipt.guest_token end));
end
$$;

create function public.scanborn_first_hunt(p_request uuid)
returns jsonb language sql security invoker set search_path=''
  return private.scanborn_first_hunt(p_request);

-- Bind a winning draw only when the matching partner is actually saved.
-- The existing Radiant trigger subsequently checks every form and duplicate.
-- A failed import or revision conflict rolls back both redemption and grant.
create function private.scanborn_bind_first_hunt()
returns trigger language plpgsql security definer set search_path='' as $$
declare
  members jsonb;
  m jsonb;
  receipt private.first_hunt_draws;
begin
  if tg_op='UPDATE' and old.user_id=new.user_id
     and old.payload#>'{data,monsterCollection}' is not distinct from new.payload#>'{data,monsterCollection}' then
    return new;
  end if;
  if not coalesce(pg_input_is_valid(new.payload#>>'{data,monsterCollection}','jsonb'),false) then return new; end if;
  members := (new.payload#>>'{data,monsterCollection}')::jsonb;
  if jsonb_typeof(members) is distinct from 'array' then return new; end if;
  select value into m from jsonb_array_elements(members) where value->>'barcode'='FIRST-HUNT' limit 1;
  if m is null then return new; end if;

  perform pg_advisory_xact_lock(hashtextextended('first-hunt:'||new.user_id::text,0));
  select * into receipt from private.first_hunt_draws where user_id=new.user_id;
  if receipt.id is null and auth.uid()=new.user_id and m->'radiant'='true'::jsonb
     and pg_input_is_valid(m->>'radiantToken','uuid')
     and (tg_op='INSERT' or private.first_hunt_empty(old.payload)) then
    perform scanborn_gifting.require_user();
    update private.first_hunt_draws set user_id=new.user_id
      where guest_token=(m->>'radiantToken')::uuid and user_id is null
      returning * into receipt;
  end if;
  -- Leave previous First Hunts, guest Standard saves and stone conversions
  -- on the existing save path. Unregistered Radiants still fail validation.
  if receipt.id is null then return new; end if;
  if receipt.family_id is distinct from m->>'familyId'
     or receipt.species is distinct from (case when m->>'name'='Luminala' then 'Luminox' else m->>'name' end)
     or coalesce(m->>'originalRarity',m->>'rarity') is distinct from 'Common'
     or (select count(*) from jsonb_array_elements(members) where value->>'barcode'='FIRST-HUNT')<>1 then
    raise exception 'First Hunt identity mismatch' using errcode='23514';
  end if;
  if receipt.radiant then
    insert into private.radiant_entitlements(user_id,barcode,family_id,species,rarity,origin)
      values(new.user_id,'FIRST-HUNT',receipt.family_id,receipt.species,'Common',
             case when receipt.guest_request is null then 'scan' else 'guest' end)
      on conflict (user_id,barcode) do nothing;
  end if;
  return new;
end
$$;
revoke all on function private.first_hunt_empty(jsonb), private.scanborn_bind_first_hunt(),
  private.scanborn_first_hunt(uuid), public.scanborn_first_hunt(uuid)
  from public, anon, authenticated, service_role;
grant execute on function private.scanborn_first_hunt(uuid),public.scanborn_first_hunt(uuid) to anon,authenticated;
create trigger scanborn_bind_first_hunt before insert or update of user_id,payload on public.player_saves
  for each row execute function private.scanborn_bind_first_hunt();
commit;
