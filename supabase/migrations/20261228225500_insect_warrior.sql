-- Keep issued scans, saves, registered club teams and battle snapshots intact.
-- Future wild, Arena and club snapshots obtain both elements from the catalogue.
begin;
set local lock_timeout = '5s';
set local search_path = '';

do $catalogue$
declare
  changed integer;
begin
  update private.wild_species_identity s
     set elements = array[r.base,r.extra]
    from (values
      ('Gearmantis','metal','insect'),
      ('Prismwing','light','insect'),
      ('Knockturn','shadow','warrior')
    ) r(species,base,extra)
   where s.rules_version='138.10.1' and s.species=r.species
     and s.elements=array[r.base];
  get diagnostics changed = row_count;
  if changed<>3 then raise exception 'Expected three single-type Scanborn'; end if;
end
$catalogue$;

-- One chart for wild combat, squad matches, AI and club combat. Count the
-- signed advantages first so two weaknesses never stack past double damage.
create or replace function private.scanborn_type_factor(p_attack text,p_targets text[])
returns numeric language plpgsql immutable set search_path='' as $factor$
declare
  chart constant jsonb:='{
    "fire":["leaf","frost"], "water":["fire","earth"], "earth":["electric","toxic"],
    "electric":["water","wind"], "frost":["wind","insect"], "leaf":["water","earth"],
    "shadow":["psychic","metal"], "light":["shadow","undead"], "wind":["toxic","undead"],
    "toxic":["light","insect"], "metal":["frost","light"], "psychic":["electric","warrior"],
    "undead":["fire","warrior"], "insect":["leaf","psychic"], "warrior":["metal","shadow"]
  }';
  target text;
  score integer:=0;
begin
  if p_attack is null or not (chart ? p_attack) or p_targets is null
     or cardinality(p_targets) not between 1 and 2 or array_ndims(p_targets)<>1 then
    raise exception 'Invalid elemental matchup' using errcode='22023';
  end if;
  if cardinality(p_targets)=2 and p_targets[array_lower(p_targets,1)]=p_targets[array_upper(p_targets,1)] then
    raise exception 'Duplicate target element' using errcode='22023';
  end if;
  foreach target in array p_targets loop
    if target is null or not (chart ? target) then
      raise exception 'Invalid target element' using errcode='22023';
    end if;
    score:=score+(chart->p_attack ? target)::integer-(chart->target ? p_attack)::integer;
  end loop;
  return case when score>0 then 2 when score<0 then .5 else 1 end;
end
$factor$;

-- Preserve the original low-level taper, mature scaling and Reefrazor ramp.
-- Solo, wild and squad battles share the standard move multiplier. These
-- offsets leave saved stats intact. Luminox is Luminala.
create or replace function private.scanborn_balanced_core_power(
  p_family text,p_index integer,p_species text,p_level integer,p_special boolean
) returns double precision language plpgsql immutable set search_path='' as $power$
declare
  opening constant jsonb:='{
    "Rimebell":-6,"Frillure":-7,"Wreckhelm":-5,"Hypnook":0,"Knockturn":3,
    "Gearmantis":30,"Ferravex":27,"Coralith":21,"Pearlora":-21,"Krakenor":-21,
    "Nebuloom":-18,"Thundoraptor":15,"Razorfinn":12}';
  mature constant jsonb:='{
    "Rimebell":15,"Frillure":6,"Wreckhelm":6,"Hypnook":-9,"Terravex":-18,
    "Cindercub":18,"Briarhorn":12,"Tremormaw":-9,"Gearmantis":-9,"Ferravex":-9}';
  balance constant jsonb:='{
    "Riptalon":-8,"Thundermaw":15,"Tremormaw":-17,"Monolithorn":-32,
    "Luminox":18,"Prismwing":15,"Ferravex":-16,"Gearmantis":-21,"Scorpionyx":9,
    "Razorfinn":-4,"Coralith":-3,"Tideclaw":-5,"Cragclaw":3,"Virofang":6,
    "Astralume":12,"Cindergeist":8,"Mourveil":8,"Rimebell":24,"Frosttitan":14,
    "Solmystra":13,"Wreckhelm":10,"Knockturn":-12,"Hypnook":-14,
    "Abyssalord":-19,"Reefrazor":-20,"Psionyx":10,"Nebuloom":4}';
  early constant jsonb:='{
    "Luminox":12,"Aquavelle":-11,"Oaklord":-9,"Briarhorn":-6,
    "Voltrix":9,"Frosthorn":6,"Astralume":-12}';
  lv integer:=greatest(1,least(100,coalesce(p_level,1)));
  taper double precision:=greatest(0,(10-lv)/9.0::double precision);
  base double precision;
  late double precision;
begin
  base:=(private.scanborn_core_move(p_family,p_index,p_special)->>'basePower')::double precision;
  late:=case when p_species='Reefrazor' then -3*least(1,greatest(0,(lv-50)/25.0::double precision)) else 0 end;
  return base+coalesce((opening->>p_species)::integer,0)*taper
    +coalesce((mature->>p_species)::integer,0)*greatest(0,(lv-25)/75.0::double precision)
    +(coalesce((balance->>p_species)::integer,0)+coalesce((early->>p_species)::integer,0)*taper+late);
end
$power$;

-- Share names, activation lists and damage modifiers across both battle engines.
create function private.scanborn_weather_rule(p_key text)
returns jsonb language sql immutable strict set search_path='' as $weather$
  select '{
    "heat":{"name":"Intense Heat","up":["fire","warrior"],"down":["water"]},
    "rain":{"name":"Heavy Rain","up":["water"],"down":["fire"]},
    "snow":{"name":"Blizzard","up":["frost","wind"],"down":["leaf","insect"]},
    "sand":{"name":"Sandstorm","up":["earth","metal"],"down":["wind"]},
    "storm":{"name":"Thunderstorm","up":["electric"],"down":["metal"]},
    "growth":{"name":"Overgrowth","up":["leaf","toxic","insect"],"down":["earth"]},
    "eclipse":{"name":"Eclipse","up":["shadow","undead"],"down":["light","warrior"]},
    "dawn":{"name":"Radiant Dawn","up":["light","psychic"],"down":["shadow"]}
  }'::jsonb->p_key
$weather$;
revoke all on function private.scanborn_weather_rule(text) from public,anon,authenticated;
grant execute on function private.scanborn_weather_rule(text) to service_role;

create or replace function seeker_arena.pvp_weather(key text)
returns jsonb language sql immutable set search_path='' as $weather$
  select private.scanborn_weather_rule(key)
$weather$;

create or replace function private.scanborn_weather_factor(p_type text,p_weather text,p_until integer,p_turn integer)
returns numeric language sql immutable set search_path='' as $weather$
  select case when p_until is null or p_turn is null or p_until<p_turn then 1
    when private.scanborn_weather_rule(p_weather)->'up' ? p_type then 1.25
    when private.scanborn_weather_rule(p_weather)->'down' ? p_type then .75
    else 1 end
$weather$;
revoke all on function private.scanborn_weather_factor(text,text,integer,integer) from public,anon,authenticated;
grant execute on function private.scanborn_weather_factor(text,text,integer,integer) to service_role;

-- Replace only the two local weather constants and their lookups in the
-- installed service RPC. Preserve the server's other moves and access checks.
do $field$
declare
  source text:=pg_get_functiondef('private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)'::regprocedure);
  edit record;
begin
  for edit in
    select * from (values
      ($old$weather_types constant jsonb:='{"heat":["fire"],"rain":["water"],"snow":["frost","wind"],"sand":["earth","metal"],"storm":["electric"],"growth":["leaf","toxic"],"eclipse":["shadow","undead"],"dawn":["light","psychic"]}';
  weather_names constant jsonb:='{"heat":"Intense Heat","rain":"Heavy Rain","snow":"Blizzard","sand":"Sandstorm","storm":"Thunderstorm","growth":"Overgrowth","eclipse":"Eclipse","dawn":"Radiant Dawn"}';$old$,
       $new$weather_rule constant jsonb:=private.scanborn_weather_rule(p_key);$new$),
      ('p_key is not null and weather_types ? p_key','weather_rule is not null'),
      ('(weather_types->p_key) ? e.t', $new$(weather_rule->'up') ? e.t$new$),
      ('title:=weather_names->>p_key;', $new$title:=weather_rule->>'name';$new$)
    ) as changes(old_text,new_text)
  loop
    if cardinality(string_to_array(source,edit.old_text)) is distinct from 2 then
      raise exception 'Unexpected wild field implementation';
    end if;
    source:=replace(source,edit.old_text,edit.new_text);
  end loop;
  execute source;
end
$field$;

-- The same verification runs on an upgrade and on the clean test database.
do $verify$
declare
  types constant text[]:=array['fire','water','earth','electric','frost','leaf','shadow',
                               'light','wind','toxic','metal','psychic','undead','insect','warrior'];
  attack text;
  target text;
  strengths integer;
  weaknesses integer;
  f numeric;
  entry record;
  monster jsonb;
begin
  foreach attack in array types loop
    strengths:=0;
    weaknesses:=0;
    foreach target in array types loop
      f:=private.scanborn_type_factor(attack,array[target]);
      if f*private.scanborn_type_factor(target,array[attack]) is distinct from 1 then
        raise exception 'Asymmetric matchup for % and %',attack,target;
      end if;
      if f=2 then strengths:=strengths+1; end if;
      if f=.5 then weaknesses:=weaknesses+1; end if;
    end loop;
    if strengths<>2 or weaknesses<>2 then raise exception 'Unbalanced matchup count for %',attack; end if;
  end loop;
  for entry in select species,family,elements from private.wild_species_identity
    where rules_version='138.10.1' and species in ('Gearmantis','Prismwing','Knockturn')
  loop
    monster:=jsonb_build_object('name',entry.species,'familyId',entry.family,'barcode','test-'||entry.species,
                                'rarity','Common','level',50);
    if private.scanborn_wild_combat_snapshot(monster,'{}','138.10.1',false)->'elements' is distinct from to_jsonb(entry.elements)
       or seeker_arena.squad_snapshot(monster||'{"radiant":true}','{}','casual')->'elements' is distinct from to_jsonb(entry.elements) then
      raise exception 'Wrong snapshot elements for %',entry.species;
    end if;
  end loop;
end
$verify$;
commit;
