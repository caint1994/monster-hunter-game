-- Five new Scanborn. Preserve battle sessions, earlier scanner receipts,
-- guest reservations and the 15-type rules already in use.
begin;
set local search_path = '';
set local lock_timeout = '5s';

insert into private.wild_species_stats (rules_version,species,base_stats) values
  ('138.10.1','Tundrum',array[104,95,110,71,84,65]),
  ('138.10.1','Maplance',array[89,119,82,86,86,124]),
  ('138.10.1','Galemur',array[98,116,90,99,95,123]),
  ('138.10.1','Solotl',array[108,84,90,108,115,82]),
  ('138.10.1','Brontide',array[91,96,86,128,95,127]);

insert into private.wild_species_identity
  (rules_version,species,family,family_index,form_index,elements,role,passives) values
  ('138.10.1','Tundrum','tundrum',30,0,array['frost','warrior'],'tank',array['shell','fang','cold']),
  ('138.10.1','Maplance','maplance',31,0,array['insect','leaf'],'attacker',array['fleet','fang','hunt']),
  ('138.10.1','Galemur','galemur',32,0,array['wind','warrior'],'disruptor',array['fleet','fang','clear']),
  ('138.10.1','Solotl','solotl',33,0,array['fire','light'],'support',array['pulse','veil','phoenix']),
  ('138.10.1','Brontide','brontide',34,0,array['water','electric'],'attacker',array['fleet','tide','surge']);

-- Old account retries and deferred guest imports must draw from the catalogue
-- selected by the server when each receipt was issued. No updates to existing rows.
alter table private.radiant_guest_receipts
  drop constraint radiant_guest_receipts_roster_version_check,
  add constraint radiant_guest_receipts_roster_version_check check (roster_version in (1,2,3,4,5)),
  alter column roster_version set default 5;
alter table private.scanner_random_receipts
  drop constraint scanner_random_receipts_roster_version_check,
  add constraint scanner_random_receipts_roster_version_check check (roster_version in (1,2,3,4,5)),
  alter column roster_version set default 5;

-- Family indexes 16–19 are Mythicals. Slots 0–47 select the original
-- families. Slots 48–62 select single species. Only v5 adds slots 58–62.
create or replace function private.scanborn_ordinary_pick(p_code text,p_version integer)
returns private.wild_species_identity
language sql stable strict set search_path='' as $pick$
  with draw as (
    select (private.scanborn_discovery_hash(p_code||'family') %
           case p_version when 1 then 16 when 2 then 49 when 3 then 53 when 4 then 58 when 5 then 63 end)::integer as slot
  )
  select s.*
  from draw d join private.wild_species_identity s
    on d.slot is not null and s.rules_version='138.10.1'
    and s.family_index=case when d.slot<48 then d.slot%16 else 20+(d.slot-48) end
    and s.form_index=case when d.slot<48
             then private.scanborn_wild_fnv(p_code||':'||s.family)%3 else 0 end
$pick$;

create or replace function private.grant_scan_radiant(p_user uuid,p_code text,p_origin text)
returns private.radiant_entitlements language sql set search_path='' as $grant$
  select private.grant_scan_radiant(p_user,p_code,p_origin,5)
$grant$;

-- Patch only the named expressions in the current deployed functions, including
-- the pre-migration combat helpers. A missing or ambiguous anchor fails the
-- transaction. CREATE OR REPLACE preserves the existing grants.
do $extend$
declare
  change record;
  original text;
  updated text;
begin
  for change in
    select * from (values
      -- Core attacks, both specialty slots, level scaling and Signature Surges.
      (1,'private.scanborn_core_move(text,integer,boolean)',
       $old$moves constant jsonb:='{$old$,
       $new$moves constant jsonb:='{"tundrum":["Rime Knuckle",null,null,"War Drum",null,null],"maplance":["Needle Pass",null,null,"Maple Volley",null,null],"galemur":["Gale Heel",null,null,"Echo Palm",null,null],"solotl":["Cinder Tap",null,null,"Halo Flare",null,null],"brontide":["Wake Slice",null,null,"Volt Whistle",null,null],$new$),
      (2,'private.scanborn_core_move(text,integer,boolean)',
       $old$powers constant jsonb:='{$old$,
       $new$powers constant jsonb:='{"tundrum":[80,75],"maplance":[85,75],"galemur":[85,75],"solotl":[75,85],"brontide":[75,85],$new$),
      (3,'private.scanborn_core_move(text,integer,boolean)',
       $old$p_family in ('knockturn','rimebell','frillure','wreckhelm','hypnook','sicklecap','phantarc','spartant','ginkata','wickid'$old$,
       $new$p_family in ('knockturn','rimebell','frillure','wreckhelm','hypnook','sicklecap','phantarc','spartant','ginkata','wickid','tundrum','maplance','galemur','solotl','brontide'$new$),
      (4,'private.scanborn_tactical_move(text,text)',
       $old$specs constant jsonb:='{$old$,
       $new$specs constant jsonb:='{"Tundrum":{"key":"cleave","name":"One-Two Break","power":1.2,"accuracy":100,"crit":20},"Maplance":{"key":"cleave","name":"Crosswind Cut","power":1.2,"accuracy":100,"crit":20},"Galemur":{"key":"dash","name":"False Step","power":1,"cost":15},"Solotl":{"key":"wave","name":"Warm Current","power":0.45,"gain":15},"Brontide":{"key":"rush","name":"Crest Dash","power":0.75,"cost":35},$new$),
      (5,'private.scanborn_tactical_move(text,text)',
       $old$tactics constant jsonb:='{$old$,
       $new$tactics constant jsonb:='{"Tundrum":{"key":"burst","name":"Glacier Roll","tactical":"defence","power":1.16},"Maplance":{"key":"dash","name":"Slipstream","tactical":"attack","power":0.88},"Galemur":{"key":"breach","name":"Ringtail Sweep","tactical":"drain","power":0.95},"Solotl":{"key":"rush","name":"Beacon Rush","tactical":"mend","power":0.55},"Brontide":{"key":"burst","name":"Storm Siphon","tactical":"drain","power":1.23},$new$),
      (6,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$opening constant jsonb:='{$old$,
       $new$opening constant jsonb:='{"Solotl":-30,$new$),
      (7,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$mature constant jsonb:='{$old$,
       $new$mature constant jsonb:='{"Solotl":15,"Brontide":-9,$new$),
      (8,'private.scanborn_surge_move(text)',
       $old$select '{$old$,
       $new$select '{"Tundrum":{"name":"Avalanche Encore","effect":"guard","power":2,"energy":false},"Maplance":{"name":"Falling Crown","effect":"pierce","power":2.25,"energy":false},"Galemur":{"name":"Cyclone Heist","effect":"siphon","power":2.05,"energy":true},"Solotl":{"name":"Solar Sanctuary","effect":"heal","power":1.8,"energy":true},"Brontide":{"name":"Riptide Blitz","effect":"slow","power":2.1,"energy":true},$new$),
      -- Level 50 specials. The default PvP healing branch already restores 30% for Solotl.
      (9,'seeker_arena.pvp_signature_name(text)',
       $old$select ('{$old$,
       $new$select ('{"tundrum":"Icebound Heart","maplance":"Snap Turn","galemur":"Vanishing Act","solotl":"Kindled Chorus","brontide":"Breaker Roll",$new$),
      (10,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$specials constant jsonb:='{$old$,
       $new$specials constant jsonb:='{"tundrum":"Icebound Heart","maplance":"Snap Turn","galemur":"Vanishing Act","solotl":"Kindled Chorus","brontide":"Breaker Roll",$new$),
      (11,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'wind','knockturn','sicklecap','phantarc' then$old$,
       $new$when 'wind','knockturn','sicklecap','phantarc','maplance','brontide' then$new$),
      (12,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'nature','rimebell','wreckhelm','spartant' then$old$,
       $new$when 'nature','rimebell','wreckhelm','spartant','tundrum' then$new$),
      (13,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'venom','frillure','wickid' then$old$,
       $new$when 'venom','frillure','wickid','galemur' then$new$),
      (14,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'wind','knockturn','sicklecap','phantarc' then$old$,
       $new$when 'wind','knockturn','sicklecap','phantarc','maplance','brontide' then$new$),
      (15,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'nature','rimebell','wreckhelm','spartant' then$old$,
       $new$when 'nature','rimebell','wreckhelm','spartant','tundrum' then$new$),
      (16,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'venom','frillure','wickid' then$old$,
       $new$when 'venom','frillure','wickid','galemur' then$new$),
      (17,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'tide','ginkata' then squad_heal:=.30;$old$,
       $new$when 'tide','ginkata','solotl' then squad_heal:=.30;$new$),
      -- Status conditions in PvP and on both sides of a wild battle.
      (18,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","tundrum":"freeze","maplance":"rooted","galemur":"confusion","solotl":"burn","brontide":"paralysis",$new$),
      (19,'private.scanborn_execute_wild_player_core(uuid,uuid,integer,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","tundrum":"freeze","maplance":"rooted","galemur":"confusion","solotl":"burn","brontide":"paralysis",$new$),
      (20,'private.scanborn_execute_wild_counterattack(uuid,uuid,integer)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","tundrum":"freeze","maplance":"rooted","galemur":"confusion","solotl":"burn","brontide":"paralysis",$new$),
      -- Expand new wild encounters while preserving the versions of issued rewards.
      (21,'private.scanborn_start_wild_from_save(uuid,uuid,text[],bigint)',
       $old$f:=((h>>9)%58)::integer;$old$,
       $new$f:=((h>>9)%63)::integer;$new$),
      (22,'seeker_arena.founders_identity(uuid,jsonb,jsonb)',
       $old$(values (1),(2),(3),(4)) versions(v)$old$,
       $new$(values (1),(2),(3),(4),(5)) versions(v)$new$),
      -- Legacy Arena affinities, Community Hunts and club selections.
      (23,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$bases constant jsonb := '{$old$,
       $new$bases constant jsonb := '{"Tundrum":[104,95,110,71,84,65],"Maplance":[89,119,82,86,86,124],"Galemur":[98,116,90,99,95,123],"Solotl":[108,84,90,108,115,82],"Brontide":[91,96,86,128,95,127],$new$),
      (24,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$names constant jsonb := '{$old$,
       $new$names constant jsonb := '{"tundrum":["Tundrum"],"maplance":["Maplance"],"galemur":["Galemur"],"solotl":["Solotl"],"brontide":["Brontide"],$new$),
      (25,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$powers constant jsonb := '{$old$,
       $new$powers constant jsonb := '{"tundrum":[80,75],"maplance":[85,75],"galemur":[85,75],"solotl":[75,85],"brontide":[75,85],$new$),
      (26,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$offsets constant jsonb := '{$old$,
       $new$offsets constant jsonb := '{"Tundrum":0,"Maplance":0,"Galemur":0,"Solotl":0,"Brontide":0,$new$),
      (27,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$role := case$old$,
       $new$role := case
    when family='tundrum' then 'tank'
    when family='maplance' then 'attacker'
    when family='galemur' then 'disruptor'
    when family='solotl' then 'support'
    when family='brontide' then 'attacker'$new$),
      (28,'seeker_arena.element(text)',
       $old$when f in ('wreckhelm','phantarc') then 0 when f in ('rimebell','sicklecap') then 3
  when f in ('knockturn','frillure','hypnook','spartant','ginkata','wickid') then 1$old$,
       $new$when f in ('wreckhelm','phantarc','solotl') then 0 when f in ('rimebell','sicklecap','tundrum','brontide') then 3
  when f in ('knockturn','frillure','hypnook','spartant','ginkata','wickid','maplance') then 1 when f='galemur' then 2$new$),
      (29,'community_hunts.barcode_type(text)',
       $old$roll := (community_hunts.discovery_hash(code || 'family') % 58)::integer;$old$,
       $new$roll := (community_hunts.discovery_hash(code || 'family') % 63)::integer;$new$),
      (30,'community_hunts.barcode_type(text)',
       $old$'water', 'earth', 'fire', 'earth',
    'water', 'fire', 'earth', 'earth', 'earth'
  ])[1 + case when roll<48 then roll%16 else 16+(roll-48) end];$old$,
       $new$'water', 'earth', 'fire', 'earth',
    'water', 'fire', 'earth', 'earth', 'earth',
    'water', 'earth', 'electric', 'fire', 'water'
  ])[1 + case when roll<48 then roll%16 else 16+(roll-48) end];$new$),
      (31,'hunter_clubs.hub(uuid,text,jsonb)',
       $old$'Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook','Sicklecap','Phantarc','Spartant','Ginkata','Wickid'$old$,
       $new$'Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook','Sicklecap','Phantarc','Spartant','Ginkata','Wickid','Tundrum','Maplance','Galemur','Solotl','Brontide'$new$)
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

-- Include permanent species in gifting. Legacy level-based gift slots also
-- resolve to the same species at every level.
do $gifts$
declare
  catalog jsonb := scanborn_gifting.catalog_data();
  entries jsonb := '[{"id":"tundrum","name":"Tundrum","forms":["Tundrum","Tundrum","Tundrum"],"species":["Tundrum"],"mythical":false},{"id":"maplance","name":"Maplance","forms":["Maplance","Maplance","Maplance"],"species":["Maplance"],"mythical":false},{"id":"galemur","name":"Galemur","forms":["Galemur","Galemur","Galemur"],"species":["Galemur"],"mythical":false},{"id":"solotl","name":"Solotl","forms":["Solotl","Solotl","Solotl"],"species":["Solotl"],"mythical":false},{"id":"brontide","name":"Brontide","forms":["Brontide","Brontide","Brontide"],"species":["Brontide"],"mythical":false}]';
begin
  if jsonb_array_length(catalog->'families') is distinct from 30
     or exists(select from jsonb_array_elements(catalog->'families') f
               join jsonb_array_elements(entries) e on e->>'id'=f->>'id') then
    raise exception 'Unexpected gift catalogue';
  end if;
  catalog:=jsonb_set(catalog,'{families}',(catalog->'families') || entries,false);
  execute pg_catalog.format(
    $fn$create or replace function scanborn_gifting.catalog_data()
        returns jsonb language sql immutable set search_path='' as %L$fn$,
    pg_catalog.format('select %L::jsonb',catalog::text));
end
$gifts$;

-- Fail atomically if any form, specialty or stat adjustment is out of sync.
-- Only use synthetic snapshots. No saves, attempts or entitlements are changed.
do $verify$
declare
  entry record;
  m jsonb;
  standard jsonb;
  radiant jsonb;
  key text;
  wild_count integer;
begin
  select count(distinct s.species) into wild_count
  from generate_series(0,62) slots(slot)
  join private.wild_species_identity s on s.rules_version='138.10.1'
     and s.family_index=case when slot<48 then slot%16 else 20+(slot-48) end
     and s.form_index=case when slot<48 then slot/16 else 0 end
     and s.family not like 'myth%';
  if wild_count<>63 then raise exception 'Incomplete ordinary roster'; end if;

  for entry in
    select * from (values
      ('Tundrum','tank',80,75,'RIME KNUCKLE','WAR DRUM','Icebound Heart','Avalanche Encore','cleave','One-Two Break','burst','Glacier Roll'),
      ('Maplance','attacker',85,75,'NEEDLE PASS','MAPLE VOLLEY','Snap Turn','Falling Crown','cleave','Crosswind Cut','dash','Slipstream'),
      ('Galemur','disruptor',85,75,'GALE HEEL','ECHO PALM','Vanishing Act','Cyclone Heist','dash','False Step','breach','Ringtail Sweep'),
      ('Solotl','support',45,100,'CINDER TAP','HALO FLARE','Kindled Chorus','Solar Sanctuary','wave','Warm Current','rush','Beacon Rush'),
      ('Brontide','attacker',75,76,'WAKE SLICE','VOLT WHISTLE','Breaker Roll','Riptide Blitz','rush','Crest Dash','burst','Storm Siphon')
    ) as expected(species,role,early,late,physical,energy,special,surge,key1,move1,key2,move2)
  loop
    m:=jsonb_build_object('name',entry.species,'familyId',lower(entry.species),'barcode','preview-'||entry.species,'rarity','Common','level',100);
    standard:=seeker_arena.squad_snapshot(m,'{}','competitive');
    radiant:=seeker_arena.squad_snapshot(m||'{"radiant":true}'::jsonb,'{}','competitive');
    if private.radiant_species(lower(entry.species),entry.species) is not true
       or standard->'radiant' is distinct from 'false'::jsonb
       or radiant->'radiant' is distinct from 'true'::jsonb
       or standard->'elements' is distinct from radiant->'elements'
       or standard->'passive' is distinct from radiant->'passive'
       or standard->>'role' is distinct from entry.role
       or private.scanborn_balanced_core_power(lower(entry.species),0,entry.species,1,false) is distinct from entry.early
       or private.scanborn_balanced_core_power(lower(entry.species),0,entry.species,100,true) is distinct from entry.late
       or seeker_arena.pvp_move(standard,'physical')->>'name' is distinct from entry.physical
       or seeker_arena.pvp_move(standard,'energy')->>'name' is distinct from entry.energy
       or seeker_arena.pvp_move(standard,'Signature')->>'name' is distinct from entry.special
       or seeker_arena.pvp_move(radiant,'Surge')->>'name' is distinct from entry.surge
       or seeker_arena.pvp_move(radiant,entry.key1)->>'name' is distinct from entry.move1
       or seeker_arena.pvp_move(radiant,entry.key2)->>'name' is distinct from entry.move2
    then raise exception 'Combat catalogue mismatch for %',entry.species; end if;
    foreach key in array array['hp','attack','defence','specialAttack','specialDefence','speed'] loop
      if ((radiant#>>array['stats',key])::int > (standard#>>array['stats',key])::int) is not true then
        raise exception 'Missing Radiant improvement for % (%)',entry.species,key;
      end if;
    end loop;
  end loop;
end
$verify$;

commit;
