-- Apply the approved Scanborn display-name roster to Unlimited Arena snapshots.
-- No updates to saved player records, inventory or ratings.
-- Phase 9D. New Unlimited snapshots only. No writes to saved monsters or ratings.
CREATE OR REPLACE FUNCTION seeker_arena.snapshot(monster jsonb, expansion jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
  bases constant jsonb := '{"Emberfang":[96,125,92,104,84,110],"Blazetail":[97,116,95,116,89,101],"Infernodrake":[96,112,95,99,83,91],"Tideclaw":[100,95,93,85,95,85],"Riptalon":[97,82,92,95,98,76],"Abyssalord":[106,88,100,83,97,66],"Voltrix":[95,127,87,103,87,135],"Stormvex":[92,114,86,112,92,126],"Thundermaw":[93,112,88,96,85,116],"Mossback":[106,98,97,94,106,88],"Briarhorn":[103,85,97,104,110,79],"Elderbloom":[108,87,102,91,106,69],"Terravex":[100,126,96,79,81,113],"Cragclaw":[98,114,97,91,86,104],"Tremormaw":[108,121,105,81,87,94],"Frosthorn":[109,113,109,92,104,88],"Glacierfang":[107,101,108,103,107,79],"Frosttitan":[115,106,115,92,105,69],"Gravolith":[107,101,118,63,86,78],"Bouldrake":[107,91,121,75,91,70],"Monolithorn":[120,101,130,67,92,60],"Zephyris":[89,112,82,101,87,138],"Gustrel":[87,100,82,110,91,129],"Tempestalon":[91,101,86,97,87,119],"Luminox":[96,94,88,120,111,116],"Prismwing":[98,86,92,133,117,107],"Solmystra":[98,83,92,116,111,97],"Ferravex":[97,123,121,77,86,97],"Gearmantis":[98,114,124,89,91,88],"Steelarchon":[100,113,126,74,86,78],"Virofang":[99,115,90,115,88,113],"Venomcoil":[97,103,91,126,93,104],"Scorpionyx":[104,107,97,114,90,94],"Psionyx":[98,92,89,124,114,101],"Nebuloom":[95,79,89,134,117,92],"Astralume":[98,79,92,119,113,82],"Cindercub":[97,108,100,75,77,82],"Lavabastion":[96,97,102,87,82,73],"Volcanox":[98,96,104,71,77,63],"Cindergeist":[98,102,86,123,101,135],"Mourveil":[95,89,86,133,104,126],"Smokewraith":[100,91,90,119,103,116],"Razorfinn":[88,114,99,68,82,104],"Coralith":[90,106,103,83,90,95],"Reefrazor":[94,107,107,68,86,85],"Aquavelle":[105,93,92,107,113,101],"Pearlora":[101,79,91,116,116,92],"Tidalume":[108,83,97,104,113,82],"Lavathan":[101,123,106,79,85,75],"Krakenor":[90,71,83,131,111,79],"Oaklord":[120,74,119,68,112,44],"Thundoraptor":[98,137,83,111,81,151]}'::jsonb;
  names constant jsonb := '{"fire":["Emberfang","Blazetail","Infernodrake"],"water":["Tideclaw","Riptalon","Abyssalord"],"electric":["Voltrix","Stormvex","Thundermaw"],"nature":["Mossback","Briarhorn","Elderbloom"],"shadow":["Terravex","Cragclaw","Tremormaw"],"ice":["Frosthorn","Glacierfang","Frosttitan"],"stone":["Gravolith","Bouldrake","Monolithorn"],"wind":["Zephyris","Gustrel","Tempestalon"],"light":["Luminox","Prismwing","Solmystra"],"metal":["Ferravex","Gearmantis","Steelarchon"],"venom":["Virofang","Venomcoil","Scorpionyx"],"cosmic":["Psionyx","Nebuloom","Astralume"],"magma":["Cindercub","Lavabastion","Volcanox"],"smoke":["Cindergeist","Mourveil","Smokewraith"],"reef":["Razorfinn","Coralith","Reefrazor"],"tide":["Aquavelle","Pearlora","Tidalume"],"mythfire":["Lavathan","Lavathan","Lavathan"],"mythwater":["Krakenor","Krakenor","Krakenor"],"mythearth":["Oaklord","Oaklord","Oaklord"],"mythelectric":["Thundoraptor","Thundoraptor","Thundoraptor"]}'::jsonb;
  powers constant jsonb := '{"fire":[85,75],"water":[80,75],"electric":[85,70],"nature":[65,80],"shadow":[90,60],"ice":[70,65],"stone":[85,55],"wind":[75,80],"light":[55,90],"metal":[95,55],"venom":[75,90],"cosmic":[55,95],"magma":[90,65],"smoke":[55,90],"reef":[90,60],"tide":[60,90],"mythfire":[95,70],"mythwater":[65,95],"mythearth":[65,80],"mythelectric":[90,70]}'::jsonb;
  keys constant text[] := array['hp','attack','defence','specialAttack','specialDefence','speed'];
  family text := monster->>'familyId';
  code text := coalesce(monster->>'barcode','');
  level integer := 1;
  -- Unlimited alone uses these power offsets, 3 points per 1% base damage.
  offsets constant jsonb := '{"Emberfang":-17,"Blazetail":-28,"Infernodrake":11,"Tideclaw":-18,"Riptalon":0,"Abyssalord":-28,"Voltrix":-12,"Stormvex":-2,"Thundermaw":24,"Mossback":22,"Briarhorn":35,"Elderbloom":34,"Terravex":-5,"Cragclaw":0,"Tremormaw":-31,"Frosthorn":-26,"Glacierfang":-13,"Frosttitan":-34,"Gravolith":-36,"Bouldrake":-41,"Monolithorn":-78,"Zephyris":-21,"Gustrel":-9,"Tempestalon":-7,"Luminox":23,"Prismwing":4,"Solmystra":40,"Ferravex":-13,"Gearmantis":-21,"Steelarchon":0,"Virofang":-2,"Venomcoil":3,"Scorpionyx":-9,"Psionyx":12,"Nebuloom":27,"Astralume":40,"Cindercub":-14,"Lavabastion":-15,"Volcanox":8,"Cindergeist":13,"Mourveil":27,"Smokewraith":27,"Razorfinn":48,"Coralith":26,"Reefrazor":39,"Aquavelle":12,"Pearlora":36,"Tidalume":22,"Lavathan":-21,"Krakenor":-5,"Oaklord":39,"Thundoraptor":-14}'::jsonb;
  species text;
  rarity text := coalesce(monster->>'rarity','Common');
  rarity_multiplier double precision;
  prestige integer := 0;
  remaining integer := 30;
  training jsonb := '{}'::jsonb;
  stats jsonb := '{}'::jsonb;
  points integer;
  potential integer;
  base integer;
  stat integer;
  wins bigint;
  role text;
  trait text;
  roll integer;
  equipment jsonb;
  equipped_code text;
  gear jsonb := null;
  gear_bonus double precision := 0;
  tier integer;
  max_hp integer;
  i integer;
begin
  if family is null or not (names ? family) then
    raise exception 'Unknown Scanborn family.' using errcode='22023';
  end if;
  -- Legitimate identifiers are short. Refuse oversized values before hashing.
  if char_length(code) > 256 then
    raise exception 'Invalid Scanborn identity.' using errcode='22023';
  end if;
  if jsonb_typeof(monster->'level')='number' then
    level := least(100,greatest(1,floor((monster->>'level')::numeric)))::integer;
  end if;
  species := case when (names->family) ? (monster->>'name') then monster->>'name' else names->family->>0 end;
  rarity_multiplier := case rarity when 'Uncommon' then 1.008 when 'Rare' then 1.016
    when 'Epic' then 1.024 when 'Legendary' then 1.032 when 'Mythical' then 1.04 else 1 end;
  for i in 1..6 loop
    points := least(remaining,seeker_arena.safe_natural(monster->'statTraining'->keys[i],10)::integer);
    remaining := remaining-points;
    training := training || jsonb_build_object(keys[i],points);
  end loop;
  wins := seeker_arena.safe_natural(monster->'masteryWins',9007199254740991);
  prestige := (case when level=100 then 1 else 0 end)
    + (case when remaining=0 then 1 else 0 end)
    + (case when rarity in ('Legendary','Mythical') then 1 else 0 end)
    + (case when wins>=150 then 1 else 0 end)
    + (case when wins*5+(level-1)*2>=500 then 1 else 0 end);
  if prestige=5 then prestige:=6; end if;
  for i in 1..6 loop
    base := (bases->species->>(i-1))::integer;
    points := (training->>keys[i])::integer;
    potential := case when code<>'' and code !~ '^(BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS|MYTHICAL-)' and rarity<>'Mythical'
      then greatest(3+points/2,(seeker_arena.discovery_hash(code||'|potential|'||keys[i])%9)::integer) else 0 end;
    -- Preserve JS double arithmetic and flooring, including boundary values.
    stat := greatest(1,floor((base*(0.25::double precision+level::double precision/50)
      +case when keys[i]='hp' then 6+level+least(14,level) else 5 end)*rarity_multiplier
      *(1+(potential+points)::double precision/100)*(1+prestige::double precision/100)))::integer;
    stats := stats || jsonb_build_object(keys[i],stat);
  end loop;
  role := case
    when family in ('fire','electric','shadow','reef','mythfire') then 'attacker'
    when family in ('water','stone','wind','magma','mythwater') then 'tank'
    when family in ('nature','light','cosmic','tide','mythearth') then 'support'
    else 'disruptor' end;
  if code<>'' and rarity<>'Mythical' and code !~ '^(MYTHICAL|BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS)' then
    trait := monster->>'geneticTrait';
    if trait is null or trait not in ('Fierce','Resilient','Gifted','Adaptable','Energetic','Mutated') then
      roll := (seeker_arena.discovery_hash(code||'|genetics')%100)::integer;
      trait := case when roll<2 then 'Mutated'
        else (array['Fierce','Resilient','Gifted','Adaptable','Energetic'])[(roll-2)/20+1] end;
    end if;
  end if;
  if jsonb_typeof(expansion->'equipped')='object' and jsonb_typeof(expansion->'claims')='object'
    and jsonb_typeof(expansion->'equipped'->code)='string' then
    equipped_code := expansion->'equipped'->>code;
    equipment := expansion->'claims'->equipped_code;
    tier := seeker_arena.safe_natural(equipment->'tier',5,-1)::integer;
    if equipment->>'kind'='equipment' and equipment->>'gear' in
      ('fang','armour','core','amulet','amplifier','orb','relic','charm') and tier between 0 and 4 then
      gear_bonus := (array[0.05::double precision,0.08,0.12,0.16,0.20])[tier+1];
      gear := jsonb_build_object('kind',equipment->>'gear','tier',tier,'bonus',gear_bonus);
    end if;
  end if;
  max_hp := ceil((stats->>'hp')::integer
    *case role when 'tank' then 1.15::double precision when 'attacker' then 0.95::double precision else 1 end
    *(1+case when gear->>'kind'='core' then gear_bonus else 0 end))::integer;
  return jsonb_build_object('family',family,'name',species,'level',level,
    'rarity',case when rarity in ('Common','Uncommon','Rare','Epic','Legendary','Mythical') then rarity else 'Common' end,
    'maxHp',max_hp,'stats',stats,'role',role,'trait',trait,'gear',gear,
    'prestige',prestige,'training',training,
    'movePower',jsonb_build_object('physical',(powers->family->>0)::integer+(offsets->>species)::integer,
      'elemental',(powers->family->>1)::integer+(offsets->>species)::integer));
end;
$function$;
