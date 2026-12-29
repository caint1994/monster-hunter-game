-- #068–072. Four ordinary species plus a fifth Mythical. Existing receipt
-- versions, family indexes, battle sessions and save identities stay intact.
begin;
set local search_path = '';
set local lock_timeout = '5s';

insert into private.wild_species_stats (rules_version,species,base_stats) values
  ('138.10.1','Spirlock',array[98,74,95,88,111,50]),
  ('138.10.1','Skirmusk',array[100,120,96,104,93,118]),
  ('138.10.1','Orcaldera',array[105,115,82,82,80,70]),
  ('138.10.1','Pangavolt',array[100,82,110,85,94,55]),
  ('138.10.1','Aureign',array[103,92,94,118,112,121]);

insert into private.wild_species_identity
  (rules_version,species,family,family_index,form_index,elements,role,passives) values
  ('138.10.1','Spirlock','spirlock',35,0,array['metal','psychic'],'tank',array['steady','veil','clear']),
  ('138.10.1','Skirmusk','skirmusk',36,0,array['warrior','toxic'],'disruptor',array['fleet','fang','clear']),
  ('138.10.1','Orcaldera','orcaldera',37,0,array['fire','water'],'attacker',array['fang','shell','tide']),
  ('138.10.1','Pangavolt','pangavolt',38,0,array['earth','electric'],'tank',array['shell','pulse','charge']),
  ('138.10.1','Aureign','mythaureign',39,0,array['light','wind'],'support',array['fleet','veil','clear']);

-- Old account retries and deferred guest imports must draw from the catalogue
-- selected by the server when each receipt was issued. No updates to existing rows.
alter table private.radiant_guest_receipts
  drop constraint radiant_guest_receipts_roster_version_check,
  add constraint radiant_guest_receipts_roster_version_check check (roster_version in (1,2,3,4,5,6)),
  alter column roster_version set default 6;
alter table private.scanner_random_receipts
  drop constraint scanner_random_receipts_roster_version_check,
  add constraint scanner_random_receipts_roster_version_check check (roster_version in (1,2,3,4,5,6)),
  alter column roster_version set default 6;

-- Only slots 63–66 are new in v6. Family indexes 16–19 and 39 (Aureign)
-- are Mythical. Neither ordinary nor Radiant draws can select them.
create or replace function private.scanborn_ordinary_pick(p_code text,p_version integer)
returns private.wild_species_identity
language sql stable strict set search_path='' as $pick$
  with draw as (
    select (private.scanborn_discovery_hash(p_code||'family') %
           case p_version when 1 then 16 when 2 then 49 when 3 then 53 when 4 then 58 when 5 then 63 when 6 then 67 end)::integer as slot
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
  select private.grant_scan_radiant(p_user,p_code,p_origin,6)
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
       $new$moves constant jsonb:='{"spirlock":["Bolt Ram",null,null,"Mind Tumbler",null,null],"skirmusk":["Paw Clout",null,null,"Musk Spray",null,null],"orcaldera":["Furnace Fang",null,null,"Scalding Jet",null,null],"pangavolt":["Quarry Claw",null,null,"Arc Lash",null,null],"mythaureign":[null,null,"Crown Strike",null,null,"Sunstream"],$new$),
      (2,'private.scanborn_core_move(text,integer,boolean)',
       $old$powers constant jsonb:='{$old$,
       $new$powers constant jsonb:='{"spirlock":[75,80],"skirmusk":[85,75],"orcaldera":[85,75],"pangavolt":[80,80],"mythaureign":[75,85],$new$),
      (3,'private.scanborn_core_move(text,integer,boolean)',
       $old$p_family in ('knockturn','rimebell','frillure','wreckhelm','hypnook','sicklecap','phantarc','spartant','ginkata','wickid','tundrum','maplance','galemur','solotl','brontide'$old$,
       $new$p_family in ('knockturn','rimebell','frillure','wreckhelm','hypnook','sicklecap','phantarc','spartant','ginkata','wickid','tundrum','maplance','galemur','solotl','brontide','spirlock','skirmusk','orcaldera','pangavolt'$new$),
      (4,'private.scanborn_tactical_move(text,text)',
       $old$specs constant jsonb:='{$old$,
       $new$specs constant jsonb:='{"Spirlock":{"key":"breach","name":"Lockpick","power":0.95,"cost":20},"Skirmusk":{"key":"dash","name":"Switchpaw","power":1,"cost":15},"Orcaldera":{"key":"crash","name":"Trenchfall","power":2.15,"accuracy":90},"Pangavolt":{"key":"spark","name":"Dynamo Tap","power":0.55,"gain":35},"Aureign":{"key":"dash","name":"Dawn Dash","power":1,"cost":15},$new$),
      (5,'private.scanborn_tactical_move(text,text)',
       $old$tactics constant jsonb:='{$old$,
       $new$tactics constant jsonb:='{"Spirlock":{"key":"burst","name":"Recall Pulse","tactical":"defence","power":1.16},"Skirmusk":{"key":"rush","name":"Heel Hook","tactical":"drain","power":0.79},"Orcaldera":{"key":"breach","name":"Faultline Bite","tactical":"attack","power":0.84},"Pangavolt":{"key":"rush","name":"Relay Guard","tactical":"defence","power":0.54},"Aureign":{"key":"rush","name":"Sky Relay","tactical":"mend","power":0.55},$new$),
      (6,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$opening constant jsonb:='{$old$,
       $new$opening constant jsonb:='{"Spirlock":-9,$new$),
      (7,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$mature constant jsonb:='{$old$,
       $new$mature constant jsonb:='{"Pangavolt":12,$new$),
      (8,'private.scanborn_surge_move(text)',
       $old$select '{$old$,
       $new$select '{"Spirlock":{"name":"Memory Vault","effect":"siphon","power":2,"energy":true},"Skirmusk":{"name":"Last Warning","effect":"break","power":2.05,"energy":false},"Orcaldera":{"name":"Caldera Breach","effect":"break","power":2.1,"energy":false},"Pangavolt":{"name":"Closed Circuit","effect":"defence","power":2,"energy":true},"Aureign":{"name":"Sovereign Gale","effect":"rally","power":1.8,"energy":true},$new$),
      -- Level 50 specials in wild and squad battles.
      (9,'seeker_arena.pvp_signature_name(text)',
       $old$select ('{$old$,
       $new$select ('{"spirlock":"Vault Seal","skirmusk":"Parting Shot","orcaldera":"Pressure Roll","pangavolt":"Plate Reset","mythaureign":"First Light",$new$),
      (10,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$specials constant jsonb:='{$old$,
       $new$specials constant jsonb:='{"spirlock":"Vault Seal","skirmusk":"Parting Shot","orcaldera":"Pressure Roll","pangavolt":"Plate Reset","mythaureign":"First Light",$new$),
      (11,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'wind','knockturn','sicklecap','phantarc','maplance','brontide' then$old$,
       $new$when 'wind','knockturn','sicklecap','phantarc','maplance','brontide','mythaureign','orcaldera' then$new$),
      (12,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'nature','rimebell','wreckhelm','spartant','tundrum' then$old$,
       $new$when 'nature','rimebell','wreckhelm','spartant','tundrum','spirlock','pangavolt' then$new$),
      (13,'private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)',
       $old$when 'venom','frillure','wickid','galemur' then$old$,
       $new$when 'venom','frillure','wickid','galemur','skirmusk' then$new$),
      (14,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'wind','knockturn','sicklecap','phantarc','maplance','brontide' then$old$,
       $new$when 'wind','knockturn','sicklecap','phantarc','maplance','brontide','mythaureign','orcaldera' then$new$),
      (15,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'nature','rimebell','wreckhelm','spartant','tundrum' then$old$,
       $new$when 'nature','rimebell','wreckhelm','spartant','tundrum','spirlock','pangavolt' then$new$),
      (16,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$when 'venom','frillure','wickid','galemur' then$old$,
       $new$when 'venom','frillure','wickid','galemur','skirmusk' then$new$),
      -- Status conditions in PvP and on both sides of a wild battle.
      (17,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","spirlock":"confusion","skirmusk":"poison","orcaldera":"burn","pangavolt":"paralysis","mythaureign":"blindness",$new$),
      (18,'private.scanborn_execute_wild_player_core(uuid,uuid,integer,text)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","spirlock":"confusion","skirmusk":"poison","orcaldera":"burn","pangavolt":"paralysis","mythaureign":"blindness",$new$),
      (19,'private.scanborn_execute_wild_counterattack(uuid,uuid,integer)',
       $old$'{"knockturn":"blindness",$old$,
       $new$'{"knockturn":"blindness","spirlock":"confusion","skirmusk":"poison","orcaldera":"burn","pangavolt":"paralysis","mythaureign":"blindness",$new$),
      -- Expand new wild encounters while preserving the versions of issued rewards.
      (20,'private.scanborn_start_wild_from_save(uuid,uuid,text[],bigint)',
       $old$f:=((h>>9)%63)::integer;$old$,
       $new$f:=((h>>9)%67)::integer;$new$),
      (21,'seeker_arena.founders_identity(uuid,jsonb,jsonb)',
       $old$(values (1),(2),(3),(4),(5)) versions(v)$old$,
       $new$(values (1),(2),(3),(4),(5),(6)) versions(v)$new$),
      -- Legacy Arena affinities, Community Hunts and club selections.
      (22,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$bases constant jsonb := '{$old$,
       $new$bases constant jsonb := '{"Spirlock":[98,74,95,88,111,50],"Skirmusk":[100,120,96,104,93,118],"Orcaldera":[105,115,82,82,80,70],"Pangavolt":[100,82,110,85,94,55],"Aureign":[103,92,94,118,112,121],$new$),
      (23,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$names constant jsonb := '{$old$,
       $new$names constant jsonb := '{"spirlock":["Spirlock"],"skirmusk":["Skirmusk"],"orcaldera":["Orcaldera"],"pangavolt":["Pangavolt"],"mythaureign":["Aureign"],$new$),
      (24,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$powers constant jsonb := '{$old$,
       $new$powers constant jsonb := '{"spirlock":[75,80],"skirmusk":[85,75],"orcaldera":[85,75],"pangavolt":[80,80],"mythaureign":[75,85],$new$),
      (25,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$offsets constant jsonb := '{$old$,
       $new$offsets constant jsonb := '{"Spirlock":0,"Skirmusk":0,"Orcaldera":0,"Pangavolt":0,"Aureign":0,$new$),
      (26,'seeker_arena.snapshot(jsonb,jsonb)',
       $old$role := case$old$,
       $new$role := case
    when family='spirlock' then 'tank'
    when family='skirmusk' then 'disruptor'
    when family='orcaldera' then 'attacker'
    when family='pangavolt' then 'tank'
    when family='mythaureign' then 'support'$new$),
      (27,'seeker_arena.element(text)',
       $old$when f in ('wreckhelm','phantarc','solotl') then 0 when f in ('rimebell','sicklecap','tundrum','brontide') then 3
  when f in ('knockturn','frillure','hypnook','spartant','ginkata','wickid','maplance') then 1 when f='galemur' then 2$old$,
       $new$when f in ('wreckhelm','phantarc','solotl','orcaldera','mythaureign') then 0 when f in ('rimebell','sicklecap','tundrum','brontide') then 3
  when f in ('knockturn','frillure','hypnook','spartant','ginkata','wickid','maplance','skirmusk','pangavolt') then 1 when f in ('galemur','spirlock') then 2$new$),
      (28,'community_hunts.barcode_type(text)',
       $old$roll := (community_hunts.discovery_hash(code || 'family') % 63)::integer;$old$,
       $new$roll := (community_hunts.discovery_hash(code || 'family') % 67)::integer;$new$),
      (29,'community_hunts.barcode_type(text)',
       $old$'water', 'earth', 'fire', 'earth',
    'water', 'fire', 'earth', 'earth', 'earth',
    'water', 'earth', 'electric', 'fire', 'water'
  ])[1 + case when roll<48 then roll%16 else 16+(roll-48) end];$old$,
       $new$'water', 'earth', 'fire', 'earth',
    'water', 'fire', 'earth', 'earth', 'earth',
    'water', 'earth', 'electric', 'fire', 'water',
    'electric', 'earth', 'fire', 'earth'
  ])[1 + case when roll<48 then roll%16 else 16+(roll-48) end];$new$),
      (30,'hunter_clubs.hub(uuid,text,jsonb)',
       $old$'Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook','Sicklecap','Phantarc','Spartant','Ginkata','Wickid','Tundrum','Maplance','Galemur','Solotl','Brontide'$old$,
       $new$'Knockturn','Rimebell','Frillure','Wreckhelm','Hypnook','Sicklecap','Phantarc','Spartant','Ginkata','Wickid','Tundrum','Maplance','Galemur','Solotl','Brontide','Spirlock','Skirmusk','Orcaldera','Pangavolt','Aureign'$new$),
      -- Sovereign Gale heals each living member once, including the active fighter.
      (31,'seeker_arena.pvp_act(jsonb,integer,jsonb,integer,jsonb,jsonb,jsonb,text,integer,text,jsonb,text)',
       $old$elsif surge and effect='guard' then$old$,
       $new$elsif surge and effect='rally' then
      m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.10)::integer);
      for i in 0..jsonb_array_length(team)-1 loop
        if i<>idx and (team->i->>'hp')::integer>0 then
          team:=jsonb_set(team,array[i::text],seeker_arena.pvp_heal(team->i,ceil((team->i->>'maxHp')::integer*.10)::integer));
        end if;
      end loop;
     elsif surge and effect='guard' then$new$),
      (32,'private.scanborn_spend_wild_surge(uuid,uuid,integer,integer)',
       $old$effect:=private.scanborn_surge_effect(move->>'effect',damage,hp,maxhp,ehp,(s->>'playerSignal')::integer,(s->>'enemySignal')::integer,s->'playerStages',s->'enemyStages',(s->>'playerGuard')::boolean);$old$,
       $new$if move->>'effect'='rally' then
  s:=private.scanborn_wild_squad_heal(s,hp,maxhp,'team',.10)->'state';
  effect:=jsonb_build_object('hp',s->'playerHP','signal',s->'playerSignal','enemySignal',s->'enemySignal',
    'playerStages',s->'playerStages','enemyStages',s->'enemyStages','guard',s->'playerGuard');
else
  effect:=private.scanborn_surge_effect(move->>'effect',damage,hp,maxhp,ehp,(s->>'playerSignal')::integer,(s->>'enemySignal')::integer,s->'playerStages',s->'enemyStages',(s->>'playerGuard')::boolean);
end if;$new$),
      -- Mirror the 72-species basic attack adjustments. Tremormaw already has -17.
      (33,'private.scanborn_balanced_core_power(text,integer,text,integer,boolean)',
       $old$"Tremormaw":-17,$old$,
       $new$"Tremormaw":-22,"Infernodrake":-5,"Ginkata":10,$new$)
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

-- Add only the four ordinary species to gifting. Legacy level-based gift slots also
-- resolve to the same species at every level.
do $gifts$
declare
  catalog jsonb := scanborn_gifting.catalog_data();
  entries jsonb := '[{"id":"spirlock","name":"Spirlock","forms":["Spirlock","Spirlock","Spirlock"],"species":["Spirlock"],"mythical":false},{"id":"skirmusk","name":"Skirmusk","forms":["Skirmusk","Skirmusk","Skirmusk"],"species":["Skirmusk"],"mythical":false},{"id":"orcaldera","name":"Orcaldera","forms":["Orcaldera","Orcaldera","Orcaldera"],"species":["Orcaldera"],"mythical":false},{"id":"pangavolt","name":"Pangavolt","forms":["Pangavolt","Pangavolt","Pangavolt"],"species":["Pangavolt"],"mythical":false}]';
begin
  if jsonb_array_length(catalog->'families') is distinct from 35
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
  from generate_series(0,66) slots(slot)
  join private.wild_species_identity s on s.rules_version='138.10.1'
     and s.family_index=case when slot<48 then slot%16 else 20+(slot-48) end
     and s.form_index=case when slot<48 then slot/16 else 0 end
     and s.family not like 'myth%';
  if wild_count<>67 then raise exception 'Incomplete ordinary roster'; end if;

  for entry in
    select * from (values
      ('Spirlock','spirlock','tank',66,80,'BOLT RAM','MIND TUMBLER','Vault Seal','Memory Vault','breach','Lockpick','burst','Recall Pulse'),
      ('Skirmusk','skirmusk','disruptor',85,75,'PAW CLOUT','MUSK SPRAY','Parting Shot','Last Warning','dash','Switchpaw','rush','Heel Hook'),
      ('Orcaldera','orcaldera','attacker',85,75,'FURNACE FANG','SCALDING JET','Pressure Roll','Caldera Breach','crash','Trenchfall','breach','Faultline Bite'),
      ('Pangavolt','pangavolt','tank',80,92,'QUARRY CLAW','ARC LASH','Plate Reset','Closed Circuit','spark','Dynamo Tap','rush','Relay Guard'),
      ('Aureign','mythaureign','support',75,85,'CROWN STRIKE','SUNSTREAM','First Light','Sovereign Gale','dash','Dawn Dash','rush','Sky Relay')
    ) as expected(species,family,role,early,late,physical,energy,special,surge,key1,move1,key2,move2)
  loop
    m:=jsonb_build_object('name',entry.species,'familyId',entry.family,
      'barcode',case when entry.family='mythaureign' then 'MYTHICAL-mythaureign' else 'preview-'||entry.species end,
      'rarity',case when entry.family='mythaureign' then 'Mythical' else 'Common' end,'level',100);
    standard:=seeker_arena.squad_snapshot(m,'{}','competitive');
    radiant:=seeker_arena.squad_snapshot(m||'{"radiant":true}'::jsonb,'{}','competitive');
    if private.radiant_species(entry.family,entry.species) is not true
       or standard->'radiant' is distinct from 'false'::jsonb
       or radiant->'radiant' is distinct from 'true'::jsonb
       or standard->'elements' is distinct from radiant->'elements'
       or standard->'passive' is distinct from radiant->'passive'
       or standard->>'role' is distinct from entry.role
       or private.scanborn_balanced_core_power(entry.family,0,entry.species,1,false) is distinct from entry.early
       or private.scanborn_balanced_core_power(entry.family,0,entry.species,100,true) is distinct from entry.late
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
