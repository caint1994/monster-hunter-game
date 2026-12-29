-- Five new Scanborn. Preserve battle sessions, earlier scanner receipts,
-- guest reservations and the 15-type rules already in use.
begin;
set local search_path = '';
set local lock_timeout = '5s';

insert into private.wild_species_stats (rules_version,species,base_stats) values
  ('138.10.1','Sicklecap',array[92,118,86,87,90,124]),
  ('138.10.1','Phantarc',array[98,106,88,118,90,114]),
  ('138.10.1','Spartant',array[101,95,112,64,81,72]),
  ('138.10.1','Ginkata',array[96,95,93,99,105,108]),
  ('138.10.1','Wickid',array[99,102,92,121,104,117]);

insert into private.wild_species_identity
  (rules_version,species,family,family_index,form_index,elements,role,passives) values
  ('138.10.1','Sicklecap','sicklecap',25,0,array['frost','toxic'],'attacker',array['fleet','fang','cold']),
  ('138.10.1','Phantarc','phantarc',26,0,array['undead','electric'],'attacker',array['fleet','pulse','charge']),
  ('138.10.1','Spartant','spartant',27,0,array['insect','warrior'],'tank',array['shell','fang','steady']),
  ('138.10.1','Ginkata','ginkata',28,0,array['warrior','leaf'],'support',array['fleet','veil','clear']),
  ('138.10.1','Wickid','wickid',29,0,array['insect','shadow'],'disruptor',array['fleet','pulse','clear']);

-- Old account retries and deferred guest imports must draw from the catalogue
-- selected by the server when each receipt was issued. No updates to existing rows.
alter table private.radiant_guest_receipts
  drop constraint radiant_guest_receipts_roster_version_check,
  add constraint radiant_guest_receipts_roster_version_check check (roster_version in (1,2,3,4)),
  alter column roster_version set default 4;
alter table private.scanner_random_receipts
  drop constraint scanner_random_receipts_roster_version_check,
  add constraint scanner_random_receipts_roster_version_check check (roster_version in (1,2,3,4)),
  alter column roster_version set default 4;

-- Family indexes 16–19 are Mythicals. Slots 0–47 select the original
-- families. Slots 48–57 select one species each, including 53–57 in v4.
create or replace function private.scanborn_ordinary_pick(p_code text,p_version integer)
returns private.wild_species_identity
language sql stable strict set search_path='' as $pick$
  with draw as (
    select (private.scanborn_discovery_hash(p_code||'family') %
           case p_version when 1 then 16 when 2 then 49 when 3 then 53 when 4 then 58 end)::integer as slot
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
  select private.grant_scan_radiant(p_user,p_code,p_origin,4)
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
      -- Move names, power and type. Sicklecap tapers by nine points at level 100.
      (1,'private.scanborn_core_move(text,integer,boolean)',
       $old$moves constant jsonb:='{$old$,
       $new$moves constant jsonb:='{"sicklecap":["Frost Carve",null,null,"Spore Burst",null,null],"phantarc":["Wraith Lash",null,null,"Heartbolt",null,null],"spartant":["Shield Bash",null,null,"Chitin Pulse",null,null],"ginkata":["Fan Slash",null,null,"Razor Leaves",null,null],"wickid":["Hook Slash",null,null,"Lantern Flash",null,null],$new$),
      (2,'private.scanborn_core_move(text,integer,boolean)',
       $old$powers constant jsonb:='{$old$,
       $new$powers constant jsonb:='{"sicklecap":[85,75],"phantarc":[85,95],"spartant":[80,65],"ginkata":[75,80],"wickid":[75,85],$new$),
      (3,'private.scanborn_core_move(text,integer,boolean)',
       $old$p_family in ('knockturn','rimebell','frillure','wreckhelm','hypnook'$old$,
       $new$p_family in ('knockturn','rimebell','frillure','wreckhelm','hypnook','sicklecap','phantarc','spartant','ginkata','wickid'$new$),
      (4,'private.scanborn_tactical_move(text,text)',
       $old$specs constant jsonb:='{$old$,
       $new$specs constant jsonb:='{"Sicklecap":{"key":"cleave","name":"Crosscut","power":1.2,"accuracy":100,"crit":20},"Phantarc":{"key":"cleave","name":"Shroud Scythe","power":1.2,"accuracy":100,"crit":20},"Spartant":{"key":"cleave","name":"Twin Shear","power":1.2,"accuracy":100,"crit":20},"Ginkata":{"key":"cleave","name":"Whirl Kick","power":1.2,"accuracy":100,"crit":20},"Wickid":{"key":"cleave","name":"Wing Rattle","power":1.2,"accuracy":100,"crit":20},$new$),
      (5,'private.scanborn_tactical_move(text,text)',
       $old$tactics constant jsonb:='{$old$,
       $new$tactics constant jsonb:='{"Sicklecap":{"key":"burst","name":"Venom Hook","tactical":"drain","power":1.23},"Phantarc":{"key":"burst","name":"Chain Lightning","tactical":"drain","power":1.23},"Spartant":{"key":"burst","name":"Breach Call","tactical":"drain","power":1.23},"Ginkata":{"key":"burst","name":"Fan Flurry","tactical":"mend","power":1.16},"Wickid":{"key":"burst","name":"Shadow Snare","tactical":"drain","power":1.23},$new$),
      (6,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$mature constant jsonb:='{$old$,
       $new$mature constant jsonb:='{"Sicklecap":-9,$new$),
      (7,'private.scanborn_surge_move(text)',
       $old$select '{$old$,
       $new$select '{"Sicklecap":{"name":"Whiteout Waltz","effect":"break","power":2.05,"energy":false},"Phantarc":{"name":"Deadstorm","effect":"slow","power":2.05,"energy":true},"Spartant":{"name":"Phalanx Rush","effect":"guard","power":2,"energy":false},"Ginkata":{"name":"Autumn Tempest","effect":"heal","power":1.8,"energy":true},"Wickid":{"name":"Lights Out","effect":"siphon","power":1.9,"energy":true},$new$),
      -- Specials. Ginkata uses PvP's existing 30% team heal (same as Tide).
      (8,'seeker_arena.pvp_signature_name(text)',
       $old$select ('{$old$,
       $new$select ('{"sicklecap":"Switchback","phantarc":"Grave Dive","spartant":"Shield Lock","ginkata":"Healing Winds","wickid":"False Beacon",$new$),
      (9,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$specials constant jsonb:='{$old$,
       $new$specials constant jsonb:='{"sicklecap":"Switchback","phantarc":"Grave Dive","spartant":"Shield Lock","ginkata":"Healing Winds","wickid":"False Beacon",$new$),
      (10,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'wind','knockturn' then$old$,
       $new$when 'wind','knockturn','sicklecap','phantarc' then$new$),
      (11,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'nature','rimebell','wreckhelm' then$old$,
       $new$when 'nature','rimebell','wreckhelm','spartant' then$new$),
      (12,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'venom','frillure' then$old$,
       $new$when 'venom','frillure','wickid' then$new$),
      (13,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'wind','knockturn' then$old$,
       $new$when 'wind','knockturn','sicklecap','phantarc' then$new$),
      (14,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'nature','rimebell','wreckhelm' then$old$,
       $new$when 'nature','rimebell','wreckhelm','spartant' then$new$),
      (15,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'venom','frillure' then$old$,
       $new$when 'venom','frillure','wickid' then$new$),
      (16,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'tide' then squad_heal:=.30;$old$,
       $new$when 'tide','ginkata' then squad_heal:=.30;$new$),
      -- Conditions apply to squads and both sides of a wild battle.
      (17,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","sicklecap":"poison","phantarc":"paralysis","spartant":"armour break","ginkata":"rooted","wickid":"blindness",$new$),
      (18,'private.scanborn_execute_wild_player_core(uuid,uuid,integer,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","sicklecap":"poison","phantarc":"paralysis","spartant":"armour break","ginkata":"rooted","wickid":"blindness",$new$),
      (19,'private.scanborn_execute_wild_counterattack(uuid,uuid,integer)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","sicklecap":"poison","phantarc":"paralysis","spartant":"armour break","ginkata":"rooted","wickid":"blindness",$new$),
      -- Preserve the catalogue in which each ranked competitor was awarded.
      (20,'private.scanborn_start_wild_from_save(uuid,uuid,text[],bigint)',
       $old$f:=((h>>9)%53)::integer;$old$,
       $new$f:=((h>>9)%58)::integer;$new$),
      (21,'seeker_arena.founders_identity(uuid,jsonb,jsonb)',
       $old$(values (1),(2),(3)) versions(v)$old$,
       $new$(values (1),(2),(3),(4)) versions(v)$new$),
      -- Legacy Arena, Community Hunts and club profile selections.
      (22,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$bases constant jsonb := '{$old$,
       $new$bases constant jsonb := '{"Sicklecap":[92,118,86,87,90,124],"Phantarc":[98,106,88,118,90,114],"Spartant":[101,95,112,64,81,72],"Ginkata":[96,95,93,99,105,108],"Wickid":[99,102,92,121,104,117],$new$),
      (23,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$names constant jsonb := '{$old$,
       $new$names constant jsonb := '{"sicklecap":["Sicklecap"],"phantarc":["Phantarc"],"spartant":["Spartant"],"ginkata":["Ginkata"],"wickid":["Wickid"],$new$),
      (24,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$powers constant jsonb := '{$old$,
       $new$powers constant jsonb := '{"sicklecap":[85,75],"phantarc":[85,95],"spartant":[80,65],"ginkata":[75,80],"wickid":[75,85],$new$),
      (25,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$offsets constant jsonb := '{$old$,
       $new$offsets constant jsonb := '{"Sicklecap":0,"Phantarc":0,"Spartant":0,"Ginkata":0,"Wickid":0,$new$),
      (26,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$role := case$old$,
       $new$role := case
    when family='sicklecap' then 'attacker'
    when family='phantarc' then 'attacker'
    when family='spartant' then 'tank'
    when family='ginkata' then 'support'
    when family='wickid' then 'disruptor'$new$),
      (27,'seeker_arena.element(text)',
       $old$when f='wreckhelm' then 0 when f='rimebell' then 3 when f in ('knockturn','frillure','hypnook') then 1$old$,
       $new$when f in ('wreckhelm','phantarc') then 0 when f in ('rimebell','sicklecap') then 3
  when f in ('knockturn','frillure','hypnook','spartant','ginkata','wickid') then 1$new$),
      (28,'community_hunts.barcode_type(text)',
       $old$roll := (community_hunts.discovery_hash(code || 'family') % 53)::integer;$old$,
       $new$roll := (community_hunts.discovery_hash(code || 'family') % 58)::integer;$new$),
      (29,'community_hunts.barcode_type(text)',
       $old$'water', 'earth', 'fire', 'earth'
  ])[1 + case when roll<48 then roll%16 else 16+(roll-48) end];$old$,
       $new$'water', 'earth', 'fire', 'earth',
    'water', 'fire', 'earth', 'earth', 'earth'
  ])[1 + case when roll<48 then roll%16 else 16+(roll-48) end];$new$),
      (30,'hunter_clubs.hub(uuid,text,jsonb)',
       $old$'Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook'$old$,
       $new$'Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook','Sicklecap','Phantarc','Spartant','Ginkata','Wickid'$new$)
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
  entries jsonb := '[{"id":"sicklecap","name":"Sicklecap","forms":["Sicklecap","Sicklecap","Sicklecap"],"species":["Sicklecap"],"mythical":false},{"id":"phantarc","name":"Phantarc","forms":["Phantarc","Phantarc","Phantarc"],"species":["Phantarc"],"mythical":false},{"id":"spartant","name":"Spartant","forms":["Spartant","Spartant","Spartant"],"species":["Spartant"],"mythical":false},{"id":"ginkata","name":"Ginkata","forms":["Ginkata","Ginkata","Ginkata"],"species":["Ginkata"],"mythical":false},{"id":"wickid","name":"Wickid","forms":["Wickid","Wickid","Wickid"],"species":["Wickid"],"mythical":false}]';
begin
  if jsonb_array_length(catalog->'families') is distinct from 25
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
  from generate_series(0,57) slots(slot)
  join private.wild_species_identity s on s.rules_version='138.10.1'
     and s.family_index=case when slot<48 then slot%16 else 20+(slot-48) end
     and s.form_index=case when slot<48 then slot/16 else 0 end
     and s.family not like 'myth%';
  if wild_count<>58 then raise exception 'Incomplete ordinary roster'; end if;

  for entry in
    select * from (values
      ('Sicklecap','attacker',85,66,'FROST CARVE','SPORE BURST','Switchback','Whiteout Waltz','cleave','Crosscut','burst','Venom Hook'),
      ('Phantarc','attacker',85,95,'WRAITH LASH','HEARTBOLT','Grave Dive','Deadstorm','cleave','Shroud Scythe','burst','Chain Lightning'),
      ('Spartant','tank',80,65,'SHIELD BASH','CHITIN PULSE','Shield Lock','Phalanx Rush','cleave','Twin Shear','burst','Breach Call'),
      ('Ginkata','support',75,80,'FAN SLASH','RAZOR LEAVES','Healing Winds','Autumn Tempest','cleave','Whirl Kick','burst','Fan Flurry'),
      ('Wickid','disruptor',75,85,'HOOK SLASH','LANTERN FLASH','False Beacon','Lights Out','cleave','Wing Rattle','burst','Shadow Snare')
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
