-- Knockturn is one fixed species, family 20. Keep all existing IDs, including
-- the four Mythicals (16–19), and use the standard Radiant entitlement and stats.
-- Apply before the client update. Do not rewrite saves or in-progress fights.
begin;
set local search_path = '';
set local lock_timeout = '5s';

insert into private.wild_species_stats (rules_version,species,base_stats) values
  ('138.10.1','Knockturn',array[98,120,95,77,86,111]);

insert into private.wild_species_identity
  (rules_version,species,family,family_index,form_index,elements,role,passives) values
  ('138.10.1','Knockturn','knockturn',20,0,array['shadow'],'attacker',array['fleet','fang','clear']);

-- Keep pending guest imports and account retries bound to the draw rules
-- in use when the server issued the original receipt. Missing values on
-- pre-migration rows remain 1, while inserts use 2. Never trust client input.
alter table private.radiant_guest_receipts
  add column roster_version smallint not null default 1 check (roster_version in (1,2));
alter table private.scanner_random_receipts
  add column roster_version smallint not null default 1 check (roster_version in (1,2));
alter table private.radiant_guest_receipts alter column roster_version set default 2;
alter table private.scanner_random_receipts alter column roster_version set default 2;

-- Draw from 49 equally weighted slots, never from Mythicals. The 16
-- three-member families receive three slots each and continue using their
-- existing FNV form selection. Knockturn receives the last slot.
create function private.scanborn_ordinary_pick(p_code text,p_version integer)
returns private.wild_species_identity
language sql stable strict set search_path='' as $pick$
  with draw as (
    select (private.scanborn_discovery_hash(p_code||'family') %
           case p_version when 1 then 16 when 2 then 49 end)::integer as slot
  )
  select s.*
  from draw d join private.wild_species_identity s
    on d.slot is not null and s.rules_version='138.10.1'
    and s.family_index=case when d.slot<48 then d.slot%16 else 20 end
    and s.form_index=case when d.slot<48
             then private.scanborn_wild_fnv(p_code||':'||s.family)%3 else 0 end
$pick$;
revoke all on function private.scanborn_ordinary_pick(text,integer)
  from public,anon,authenticated,service_role;

create function private.grant_scan_radiant(p_user uuid,p_code text,p_origin text,p_version integer)
returns private.radiant_entitlements language plpgsql set search_path='' as $grant$
declare
  roll integer := (private.scanborn_discovery_hash(p_code||'rarity')%100)::integer;
  grant_row private.radiant_entitlements;
begin
  insert into private.radiant_entitlements(user_id,barcode,family_id,species,rarity,origin)
    select p_user,p_code,s.family,s.species,
      case when roll<50 then 'Common' when roll<80 then 'Uncommon' when roll<94 then 'Rare'
           when roll<99 then 'Epic' else 'Legendary' end,p_origin
    from private.scanborn_ordinary_pick(p_code,p_version) s
    where s.species is not null
    returning * into strict grant_row;
  return grant_row;
end
$grant$;
revoke all on function private.grant_scan_radiant(uuid,text,text,integer)
  from public,anon,authenticated,service_role;

create or replace function private.grant_scan_radiant(p_user uuid,p_code text,p_origin text)
returns private.radiant_entitlements language sql set search_path='' as $grant$
  select private.grant_scan_radiant(p_user,p_code,p_origin,2)
$grant$;

-- Extend the deployed, immutable move maps in place. Use exact, unique
-- anchors (also for the existing PvP/wild branches) so unrelated balance,
-- equipment, inventory, ranking and access-control fixes survive. An
-- unexpected function version aborts the entire transaction.
do $extend$
declare
  change record;
  original text;
  updated text;
begin
  for change in
    select * from (values
      -- The two named moves use slots 0 and 3. Other form indices are invalid.
      (1,'private.scanborn_core_move(text,integer,boolean)',
       $old$moves constant jsonb:='{$old$,
       $new$moves constant jsonb:='{"knockturn":["Shade Jab",null,null,"Shadow Pulse",null,null],$new$),
      (2,'private.scanborn_core_move(text,integer,boolean)',
       $old$powers constant jsonb:='{$old$,
       $new$powers constant jsonb:='{"knockturn":[85,65],$new$),
      (3,'private.scanborn_core_move(text,integer,boolean)',
       $old$or p_index not between 0 and 2 then$old$,
       $new$or p_index not between 0 and 2
  or (p_family='knockturn' and p_index<>0) then$new$),
      -- Personal move, tactical move and Signature Surge.
      (4,'private.scanborn_tactical_move(text,text)',
       $old$specs constant jsonb:='{$old$,
       $new$specs constant jsonb:='{"Knockturn":{"key":"cleave","name":"Inside Flurry","power":1.2,"accuracy":100,"crit":20},$new$),
      (5,'private.scanborn_tactical_move(text,text)',
       $old$tactics constant jsonb:='{$old$,
       $new$tactics constant jsonb:='{"Knockturn":{"key":"breach","name":"Rising Uppercut","power":0.72,"tactical":"attack"},$new$),
      (6,'private.scanborn_surge_move(text)',
       $old$select '{$old$,
       $new$select '{"Knockturn":{"name":"Midnight Counter","effect":"guard","power":2,"energy":false},$new$),
      -- Use the new display names with existing level-50 effect branches.
      (7,'seeker_arena.pvp_signature_name(text)',
       $old$select ('{$old$,
       $new$select ('{"knockturn":"Bell Ringer",$new$),
      (8,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$specials constant jsonb:='{$old$,
       $new$specials constant jsonb:='{"knockturn":"Bell Ringer",$new$),
      (9,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'wind' then multiplier:=1.1;ps:=least(100,ps+20);$old$,
       $new$when 'wind','knockturn' then multiplier:=1.1;ps:=least(100,ps+20);$new$),
      (10,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'wind' then raw:=ceil(raw*1.1);m:=seeker_arena.pvp_signal(m,20);$old$,
       $new$when 'wind','knockturn' then raw:=ceil(raw*1.1);m:=seeker_arena.pvp_signal(m,20);$new$),
      -- Secondary effects apply in both directions and in squad matches.
      (11,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$'{"fire":"burn",$old$,
       $new$'{"knockturn":"blindness","fire":"burn",$new$),
      (12,'private.scanborn_execute_wild_player_core(uuid,uuid,integer,text)',
       $old$'{"fire":"burn",$old$,
       $new$'{"knockturn":"blindness","fire":"burn",$new$),
      (13,'private.scanborn_execute_wild_counterattack(uuid,uuid,integer)',
       $old$'{"fire":"burn",$old$,
       $new$'{"knockturn":"blindness","fire":"burn",$new$),
      -- Seed both wild family and species with the encounter barcode. Already-started battles resume before this point.
      (14,'private.scanborn_start_wild_from_save(uuid,uuid,text[],bigint)',
       $old$f:=((h>>9)%16)::integer;
select * into identity from private.wild_species_identity where rules_version=rules and family_index=f and form_index=(private.scanborn_wild_fnv('WILD ENCOUNTER:'||(select family from private.wild_species_identity where rules_version=rules and family_index=f and form_index=0))%3)::integer;$old$,
       $new$f:=((h>>9)%49)::integer;
select * into identity from private.wild_species_identity where rules_version=rules
 and family_index=case when f<48 then f%16 else 20 end
 and form_index=case when f<48 then f/16 else 0 end;$new$),
      -- A retry returns the original roster version. Guests redeem the version stored with their specific token.
      (15,'private.register_daily_barcode_scan_v3(text,uuid,boolean)',
       $old$'radiant',receipt.radiant);$old$,
       $new$'radiant',receipt.radiant,'rosterVersion',receipt.roster_version);$new$),
      (16,'private.register_daily_barcode_scan_v3(text,uuid,boolean)',
       $old$'radiant',won);$old$,
       $new$'radiant',won,'rosterVersion',2);$new$),
      (17,'private.scanborn_guest_roll(uuid)',
       $old$'token',receipt.token);$old$,
       $new$'token',receipt.token,'rosterVersion',receipt.roster_version);$new$),
      (18,'private.scanborn_bind_radiants()',
       $old$  changed boolean := false;$old$,
       $new$  changed boolean := false;
  guest_version integer;$new$),
      (19,'private.scanborn_bind_radiants()',
       $old$or m->>'barcode'=any(alternates));$old$,
       $new$or m->>'barcode'=any(alternates))
        returning roster_version into guest_version;$new$),
      (20,'private.scanborn_bind_radiants()',
       $old$private.grant_scan_radiant(new.user_id,m->>'barcode','guest');$old$,
       $new$private.grant_scan_radiant(new.user_id,m->>'barcode','guest',guest_version);$new$),
      -- Account receipts select one version. Guest imports with no account receipt still require an exact deterministic match to a released catalogue, plus the existing rarity and entitlement checks.
      (21,'seeker_arena.founders_identity(uuid,jsonb,jsonb)',
       $old$select from private.wild_species_identity f where f.rules_version='138.10.1'
           and f.species=species_name and f.family=fam
           and f.family_index=private.scanborn_discovery_hash(code||'family')%16
           and f.form_index=private.scanborn_wild_fnv(code||':'||fam)%3$old$,
       $new$select from (values (1),(2)) versions(v)
         left join private.scanner_random_receipts r on r.user_id=u and r.reward_code=code
         cross join lateral private.scanborn_ordinary_pick(code,versions.v) f
         where (r.roster_version is null or r.roster_version=versions.v)
           and f.species=species_name and f.family=fam$new$),
      -- Also extend the pre-squad arena snapshot without changing existing offsets.
      (22,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$bases constant jsonb := '{$old$,
       $new$bases constant jsonb := '{"Knockturn":[98,120,95,77,86,111],$new$),
      (23,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$names constant jsonb := '{$old$,
       $new$names constant jsonb := '{"knockturn":["Knockturn"],$new$),
      (24,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$powers constant jsonb := '{$old$,
       $new$powers constant jsonb := '{"knockturn":[85,65],$new$),
      (25,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$offsets constant jsonb := '{$old$,
       $new$offsets constant jsonb := '{"Knockturn":0,$new$),
      (26,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$role := case$old$,
       $new$role := case
    when family='knockturn' then 'attacker'$new$),
      -- Only the old four-way mode and weekly hunts use the legacy Shadow affinity (1).
      (27,'seeker_arena.element(text)',
       $old$ select case when f in$old$,
       $new$ select case when f='knockturn' then 1 when f in$new$),
      (28,'community_hunts.barcode_type(text)',
       $old$'fire', 'electric', 'earth', 'electric', 'fire', 'fire', 'water', 'water'
  ])[1 + (community_hunts.discovery_hash(code || 'family') % 16)::integer];$old$,
       $new$'fire', 'electric', 'earth', 'electric', 'fire', 'fire', 'water', 'water', 'earth'
  ])[1 + case when roll<48 then roll%16 else 16 end];$new$),
      (29,'community_hunts.barcode_type(text)',
       $old$return (array[$old$,
       $new$roll := (community_hunts.discovery_hash(code || 'family') % 49)::integer;
  return (array[$new$),
      -- Allow Knockturn as a club favourite.
      (30,'hunter_clubs.hub(uuid,text,jsonb)',
       $old$'Lavathan','Krakenor','Oaklord','Thundoraptor') then$old$,
       $new$'Lavathan','Krakenor','Oaklord','Thundoraptor','Knockturn') then$new$),
      -- Opening solo power tapers from +3 at level 1 to zero at level 10.
      (31,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$opening constant jsonb:='{$old$,
       $new$opening constant jsonb:='{"Knockturn":3,$new$)
    ) as patches(seq,signature,needle,replacement) order by seq
  loop
    original:=pg_get_functiondef(change.signature::regprocedure);
    if original is null or array_length(string_to_array(original,change.needle),1) is distinct from 2 then
      raise exception 'Unexpected function definition for % (step %)',change.signature,change.seq;
    end if;
    updated:=replace(original,change.needle,change.replacement);
    execute updated;
  end loop;
end
$extend$;

-- Append to the returned gift catalogue, independent of JSON formatting or
-- field order. Legacy gifts index forms by level, so all three positions must
-- resolve to the same permanent species. Preserve previous data and grants.
do $gifts$
declare
  catalog jsonb := scanborn_gifting.catalog_data();
  entry jsonb := '{"id":"knockturn","name":"Knockturn","forms":["Knockturn","Knockturn","Knockturn"],"species":["Knockturn"],"mythical":false}';
begin
  if jsonb_array_length(catalog->'families') is distinct from 20
     or catalog->'families' @> '[{"id":"knockturn"}]'::jsonb then
    raise exception 'Unexpected gift catalogue';
  end if;
  catalog:=jsonb_set(catalog,'{families}',(catalog->'families') || jsonb_build_array(entry),false);
  execute pg_catalog.format(
    $fn$create or replace function scanborn_gifting.catalog_data()
        returns jsonb language sql immutable set search_path='' as %L$fn$,
    pg_catalog.format('select %L::jsonb',catalog::text));
end
$gifts$;

-- Validate synthetic combat snapshots before committing. No account data,
-- scans, battle sessions or entitlements are created by these checks.
do $verify$
declare
  m jsonb := '{"name":"Knockturn","familyId":"knockturn","barcode":"knockturn-smoke","rarity":"Common","level":50}';
  standard jsonb;
  radiant jsonb;
  key text;
  wild_count integer;
begin
  select count(distinct s.species) into wild_count
  from generate_series(0,48) slots(slot)
  join private.wild_species_identity s on s.rules_version='138.10.1'
     and s.family_index=case when slot<48 then slot%16 else 20 end
     and s.form_index=case when slot<48 then slot/16 else 0 end
     and s.family not like 'myth%';
  if wild_count<>49 then raise exception 'Incomplete ordinary roster'; end if;

  standard:=seeker_arena.squad_snapshot(m,'{}','casual');
  radiant:=seeker_arena.squad_snapshot(m||'{"radiant":true}'::jsonb,'{}','competitive');
  if not private.radiant_species('knockturn','Knockturn')
     or standard->'radiant' is distinct from 'false'::jsonb
     or radiant->'radiant' is distinct from 'true'::jsonb
     or standard->'elements' is distinct from '["shadow"]'::jsonb
     or standard->'elements' is distinct from radiant->'elements'
     or standard->'passive' is distinct from radiant->'passive'
     or standard->>'role' is distinct from 'attacker'
     or private.scanborn_balanced_core_power('knockturn',0,'Knockturn',1,false) is distinct from 88
     or private.scanborn_balanced_core_power('knockturn',0,'Knockturn',10,true) is distinct from 65
     or seeker_arena.pvp_move(standard,'physical')->>'name' is distinct from 'SHADE JAB'
     or seeker_arena.pvp_move(standard,'energy')->>'name' is distinct from 'SHADOW PULSE'
     or seeker_arena.pvp_move(standard,'Signature')->>'name' is distinct from 'Bell Ringer'
     or seeker_arena.pvp_move(radiant,'Surge')->>'name' is distinct from 'Midnight Counter'
     or seeker_arena.pvp_move(radiant,'cleave')->>'name' is distinct from 'Inside Flurry'
     or seeker_arena.pvp_move(radiant,'breach')->>'name' is distinct from 'Rising Uppercut'
  then raise exception 'Combat catalogue mismatch for Knockturn'; end if;
  foreach key in array array['hp','attack','defence','specialAttack','specialDefence','speed'] loop
    if ((radiant#>>array['stats',key])::int > (standard#>>array['stats',key])::int) is not true then
      raise exception 'Missing Radiant improvement for Knockturn (%)',key;
    end if;
  end loop;
end
$verify$;

commit;
