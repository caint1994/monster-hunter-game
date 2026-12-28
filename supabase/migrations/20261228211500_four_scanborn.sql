-- Four single-stage families following Knockturn. Apply before serving the
-- updated client. Existing saves, battle sessions and receipts stay intact.
begin;
set local search_path = '';
set local lock_timeout = '5s';

insert into private.wild_species_stats (rules_version,species,base_stats) values
  ('138.10.1','Rimebell',array[96,81,100,88,104,71]),
  ('138.10.1','Frillure',array[96,98,89,102,89,101]),
  ('138.10.1','Wreckhelm',array[102,94,101,95,100,80]),
  ('138.10.1','Hypnook',array[93,100,88,122,98,117]);

insert into private.wild_species_identity
  (rules_version,species,family,family_index,form_index,elements,role,passives) values
  ('138.10.1','Rimebell','rimebell',21,0,array['frost','psychic'],'tank',array['shell','veil','cold']),
  ('138.10.1','Frillure','frillure',22,0,array['leaf','toxic'],'disruptor',array['veil','fang','surge']),
  ('138.10.1','Wreckhelm','wreckhelm',23,0,array['undead','metal'],'support',array['shell','pulse','sturdy']),
  ('138.10.1','Hypnook','hypnook',24,0,array['shadow','psychic'],'attacker',array['fleet','pulse','clear']);

-- Old account retries and deferred guest imports must draw from the catalogue
-- selected by the server when each receipt was issued. No updates to existing rows.
alter table private.radiant_guest_receipts
  drop constraint radiant_guest_receipts_roster_version_check,
  add constraint radiant_guest_receipts_roster_version_check check (roster_version in (1,2,3)),
  alter column roster_version set default 3;
alter table private.scanner_random_receipts
  drop constraint scanner_random_receipts_roster_version_check,
  add constraint scanner_random_receipts_roster_version_check check (roster_version in (1,2,3)),
  alter column roster_version set default 3;

-- v1 selected the 16 original ordinary families. v2 added slot 48 for
-- Knockturn. v3 gives each of the new families one more slot and continues to
-- exclude the four Mythicals (family indexes 16 to 19).
create or replace function private.scanborn_ordinary_pick(p_code text,p_version integer)
returns private.wild_species_identity
language sql stable strict set search_path='' as $pick$
  with draw as (
    select (private.scanborn_discovery_hash(p_code||'family') %
           case p_version when 1 then 16 when 2 then 49 when 3 then 53 end)::integer as slot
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
  select private.grant_scan_radiant(p_user,p_code,p_origin,3)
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
      -- Core attacks, personal moves, tactical moves and level scaling.
      (1,'private.scanborn_core_move(text,integer,boolean)',
       $old$moves constant jsonb:='{$old$,
       $new$moves constant jsonb:='{"rimebell":["Ice Claw",null,null,"Echo Chime",null,null],"frillure":["Leaf Slash",null,null,"Poison Pollen",null,null],"wreckhelm":["Anchor Strike",null,null,"Phantom Pulse",null,null],"hypnook":["Skip Strike",null,null,"Mind Burst",null,null],$new$),
      (2,'private.scanborn_core_move(text,integer,boolean)',
       $old$powers constant jsonb:='{$old$,
       $new$powers constant jsonb:='{"rimebell":[70,80],"frillure":[75,80],"wreckhelm":[75,80],"hypnook":[85,95],$new$),
      (3,'private.scanborn_core_move(text,integer,boolean)',
       $old$(p_family='knockturn' and p_index<>0)$old$,
       $new$(p_family in ('knockturn','rimebell','frillure','wreckhelm','hypnook') and p_index<>0)$new$),
      (4,'private.scanborn_tactical_move(text,text)',
       $old$specs constant jsonb:='{$old$,
       $new$specs constant jsonb:='{"Rimebell":{"key":"cleave","name":"Rime Rake","power":1.2,"accuracy":100,"crit":20},"Frillure":{"key":"burst","name":"Venom Bite","power":1.35,"cost":50},"Wreckhelm":{"key":"cleave","name":"Breakwater","power":1.2,"accuracy":100,"crit":20},"Hypnook":{"key":"cleave","name":"Mirror Pounce","power":1.2,"accuracy":100,"crit":20},$new$),
      (5,'private.scanborn_tactical_move(text,text)',
       $old$tactics constant jsonb:='{$old$,
       $new$tactics constant jsonb:='{"Rimebell":{"key":"breach","name":"Mind Prism","tactical":"defence","power":0.55},"Frillure":{"key":"breach","name":"Briar Snare","tactical":"drain","power":0.95},"Wreckhelm":{"key":"burst","name":"Lifeline","tactical":"mend","power":1.16},"Hypnook":{"key":"burst","name":"Backecho","tactical":"drain","power":1.23},$new$),
      (6,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$opening constant jsonb:='{$old$,
       $new$opening constant jsonb:='{"Rimebell":-6,"Frillure":-7,"Wreckhelm":-5,"Hypnook":0,$new$),
      (7,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$mature constant jsonb:='{$old$,
       $new$mature constant jsonb:='{"Rimebell":15,"Frillure":6,"Wreckhelm":6,"Hypnook":-9,$new$),
      (8,'private.scanborn_surge_move(text)',
       $old$select '{$old$,
       $new$select '{"Rimebell":{"name":"Winter Requiem","effect":"defence","power":2,"energy":true},"Frillure":{"name":"Closing Time","effect":"siphon","power":2,"energy":true},"Wreckhelm":{"name":"Safe Harbour","effect":"heal","power":1.8,"energy":true},"Hypnook":{"name":"Borrowed Second","effect":"slow","power":2.05,"energy":true},$new$),
      -- Level 50 specials use matching effects in wild and squad battles.
      (9,'seeker_arena.pvp_signature_name(text)',
       $old$select ('{$old$,
       $new$select ('{"rimebell":"Psychic Bastion","frillure":"Nectar Fang","wreckhelm":"Harbour Guard","hypnook":"Spiral Stare",$new$),
      (10,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$specials constant jsonb:='{$old$,
       $new$specials constant jsonb:='{"rimebell":"Psychic Bastion","frillure":"Nectar Fang","wreckhelm":"Harbour Guard","hypnook":"Spiral Stare",$new$),
      (11,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'nature' then$old$,
       $new$when 'nature','rimebell','wreckhelm' then$new$),
      (12,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'venom' then$old$,
       $new$when 'venom','frillure' then$new$),
      (13,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'ice' then$old$,
       $new$when 'ice','hypnook' then$new$),
      (14,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'nature' then$old$,
       $new$when 'nature','rimebell','wreckhelm' then$new$),
      (15,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'venom' then$old$,
       $new$when 'venom','frillure' then$new$),
      (16,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'ice' then$old$,
       $new$when 'ice','hypnook' then$new$),
      -- Energy attack conditions for both wild combatants and squad PvP.
      (17,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","rimebell":"freeze","frillure":"poison","wreckhelm":"armour break","hypnook":"sleep",$new$),
      (18,'private.scanborn_execute_wild_player_core(uuid,uuid,integer,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","rimebell":"freeze","frillure":"poison","wreckhelm":"armour break","hypnook":"sleep",$new$),
      (19,'private.scanborn_execute_wild_counterattack(uuid,uuid,integer)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","rimebell":"freeze","frillure":"poison","wreckhelm":"armour break","hypnook":"sleep",$new$),
      -- New wild encounters draw from the 53 ordinary species. Existing sessions resume unchanged.
      (20,'private.scanborn_start_wild_from_save(uuid,uuid,text[],bigint)',
       $old$f:=((h>>9)%49)::integer;
select * into identity from private.wild_species_identity where rules_version=rules
 and family_index=case when f<48 then f%16 else 20 end$old$,
       $new$f:=((h>>9)%53)::integer;
select * into identity from private.wild_species_identity where rules_version=rules
 and family_index=case when f<48 then f%16 else 20+(f-48) end$new$),
      -- Use the stored version for every accepted scan, including first response and replays.
      (21,'private.register_daily_barcode_scan_v3(text,uuid,boolean)',
       $old$values(hunter,code,today,request,candidate,won);$old$,
       $new$values(hunter,code,today,request,candidate,won) returning * into receipt;$new$),
      (22,'private.register_daily_barcode_scan_v3(text,uuid,boolean)',
       $old$'radiant',won,'rosterVersion',2);$old$,
       $new$'radiant',won,'rosterVersion',receipt.roster_version);$new$),
      (23,'seeker_arena.founders_identity(uuid,jsonb,jsonb)',
       $old$(values (1),(2)) versions(v)$old$,
       $new$(values (1),(2),(3)) versions(v)$new$),
      -- Retain the original four-affinity mapping in legacy Arena and Community Hunts.
      (24,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$bases constant jsonb := '{$old$,
       $new$bases constant jsonb := '{"Rimebell":[96,81,100,88,104,71],"Frillure":[96,98,89,102,89,101],"Wreckhelm":[102,94,101,95,100,80],"Hypnook":[93,100,88,122,98,117],$new$),
      (25,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$names constant jsonb := '{$old$,
       $new$names constant jsonb := '{"rimebell":["Rimebell"],"frillure":["Frillure"],"wreckhelm":["Wreckhelm"],"hypnook":["Hypnook"],$new$),
      (26,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$powers constant jsonb := '{$old$,
       $new$powers constant jsonb := '{"rimebell":[70,80],"frillure":[75,80],"wreckhelm":[75,80],"hypnook":[85,95],$new$),
      (27,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$offsets constant jsonb := '{$old$,
       $new$offsets constant jsonb := '{"Rimebell":0,"Frillure":0,"Wreckhelm":0,"Hypnook":0,$new$),
      (28,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$role := case$old$,
       $new$role := case
    when family='rimebell' then 'tank'
    when family='frillure' then 'disruptor'
    when family='wreckhelm' then 'support'
    when family='hypnook' then 'attacker'$new$),
      (29,'seeker_arena.element(text)',
       $old$when f='knockturn' then 1$old$,
       $new$when f='wreckhelm' then 0 when f='rimebell' then 3 when f in ('knockturn','frillure','hypnook') then 1$new$),
      (30,'community_hunts.barcode_type(text)',
       $old$roll := (community_hunts.discovery_hash(code || 'family') % 49)::integer;$old$,
       $new$roll := (community_hunts.discovery_hash(code || 'family') % 53)::integer;$new$),
      (31,'community_hunts.barcode_type(text)',
       $old$'water', 'water', 'earth'
  ])[1 + case when roll<48 then roll%16 else 16 end];$old$,
       $new$'water', 'water', 'earth',
    'water', 'earth', 'fire', 'earth'
  ])[1 + case when roll<48 then roll%16 else 16+(roll-48) end];$new$),
      (32,'hunter_clubs.hub(uuid,text,jsonb)',
       $old$'Thundoraptor','Knockturn') then$old$,
       $new$'Thundoraptor','Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook') then$new$)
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
  entries jsonb := '[{"id":"rimebell","name":"Rimebell","forms":["Rimebell","Rimebell","Rimebell"],"species":["Rimebell"],"mythical":false},{"id":"frillure","name":"Frillure","forms":["Frillure","Frillure","Frillure"],"species":["Frillure"],"mythical":false},{"id":"wreckhelm","name":"Wreckhelm","forms":["Wreckhelm","Wreckhelm","Wreckhelm"],"species":["Wreckhelm"],"mythical":false},{"id":"hypnook","name":"Hypnook","forms":["Hypnook","Hypnook","Hypnook"],"species":["Hypnook"],"mythical":false}]';
begin
  if jsonb_array_length(catalog->'families') is distinct from 21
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
  from generate_series(0,52) slots(slot)
  join private.wild_species_identity s on s.rules_version='138.10.1'
     and s.family_index=case when slot<48 then slot%16 else 20+(slot-48) end
     and s.form_index=case when slot<48 then slot/16 else 0 end
     and s.family not like 'myth%';
  if wild_count<>53 then raise exception 'Incomplete ordinary roster'; end if;

  for entry in
    select * from (values
      ('Rimebell','tank',64,95,'ICE CLAW','ECHO CHIME','Psychic Bastion','Winter Requiem','cleave','Rime Rake','breach','Mind Prism'),
      ('Frillure','disruptor',68,86,'LEAF SLASH','POISON POLLEN','Nectar Fang','Closing Time','burst','Venom Bite','breach','Briar Snare'),
      ('Wreckhelm','support',70,86,'ANCHOR STRIKE','PHANTOM PULSE','Harbour Guard','Safe Harbour','cleave','Breakwater','burst','Lifeline'),
      ('Hypnook','attacker',85,86,'SKIP STRIKE','MIND BURST','Spiral Stare','Borrowed Second','cleave','Mirror Pounce','burst','Backecho')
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
