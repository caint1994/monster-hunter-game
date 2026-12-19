CREATE OR REPLACE FUNCTION seeker_arena.discovery_hash(code text)
 RETURNS bigint
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
  h bigint := 2166136261;
  c integer;
  i integer;
begin
  -- JS for..of visits Unicode code points, then charCodeAt(0) uses the first
  -- UTF-16 code unit. Match that behavior for imported/gift identities as well.
  for i in 1..char_length(coalesce(code,'')) loop
    c := ascii(substr(code,i,1));
    if c > 65535 then c := 55296 + (c - 65536) / 1024; end if;
    h := ((h # c::bigint) * 16777619) % 4294967296;
  end loop;
  h := mod((h # (h >> 16))::numeric * 2246822507, 4294967296)::bigint;
  h := mod((h # (h >> 13))::numeric * 3266489909, 4294967296)::bigint;
  return h # (h >> 16);
end;
$function$;
CREATE OR REPLACE FUNCTION seeker_arena.element(f text)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select case when f in ('fire','light','magma','smoke','mythfire') then 0
  when f in ('nature','stone','shadow','venom','mythearth') then 1
  when f in ('electric','wind','metal','cosmic','mythelectric') then 2
  when f in ('water','ice','reef','tide','mythwater') then 3 end;
$function$;
CREATE OR REPLACE FUNCTION seeker_arena.safe_natural(value jsonb, maximum bigint, fallback bigint DEFAULT 0)
 RETURNS bigint
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare n numeric;
begin
  if jsonb_typeof(value) is distinct from 'number' then return fallback; end if;
  n := value::text::numeric;
  if n < 0 or n <> floor(n) or n > 9007199254740991 then return fallback; end if;
  return least(n,maximum)::bigint;
end;
$function$;
CREATE OR REPLACE FUNCTION seeker_arena.snapshot(monster jsonb, expansion jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
  bases constant jsonb := '{"Emberfang":[96,125,92,104,84,110],"Blazetail":[97,116,95,116,89,101],"Infernodrake":[96,112,95,99,83,91],"Tideclaw":[100,95,93,85,95,85],"Riptalon":[97,82,92,95,98,76],"Abyssalord":[106,88,100,83,97,66],"Voltbit":[95,127,87,103,87,135],"Sparkstrike":[92,114,86,112,92,126],"Thundermaw":[93,112,88,96,85,116],"Mossback":[106,98,97,94,106,88],"Thornhorn":[103,85,97,104,110,79],"Elderbloom":[108,87,102,91,106,69],"Burrowbit":[100,126,96,79,81,113],"Cragclaw":[98,114,97,91,86,104],"Tremormaw":[108,121,105,81,87,94],"Frosthorn":[109,113,109,92,104,88],"Glacierfang":[107,101,108,103,107,79],"Frosttitan":[115,106,115,92,105,69],"Pebblit":[107,101,118,63,86,78],"Cragroller":[107,91,121,75,91,70],"Monolithorn":[120,101,130,67,92,60],"Zephylet":[89,112,82,101,87,138],"Gustrel":[87,100,82,110,91,129],"Tempestalon":[91,101,86,97,87,119],"Glimoth":[96,94,88,120,111,116],"Prismwing":[98,86,92,133,117,107],"Sunweaver":[98,83,92,116,111,97],"Rivetick":[97,123,121,77,86,97],"Gearmantis":[98,114,124,89,91,88],"Steelarchon":[100,113,126,74,86,78],"Nibblisk":[99,115,90,115,88,113],"Venomcoil":[97,103,91,126,93,104],"Scorpionyx":[104,107,97,114,90,94],"Orblet":[98,92,89,124,114,101],"Nebuloom":[95,79,89,134,117,92],"Astralume":[98,79,92,119,113,82],"Cindercub":[97,108,100,75,77,82],"Lavabastion":[96,97,102,87,82,73],"Volcanox":[98,96,104,71,77,63],"Sootling":[98,102,86,123,101,135],"Ashveil":[95,89,86,133,104,126],"Smokewraith":[100,91,90,119,103,116],"Finbit":[88,114,99,68,82,104],"Coralblade":[90,106,103,83,90,95],"Reefrazor":[94,107,107,68,86,85],"Bubblefin":[105,93,92,107,113,101],"Pearlfin":[101,79,91,116,116,92],"Tidalume":[108,83,97,104,113,82],"Lavathan":[101,123,106,79,85,75],"Krakenor":[90,71,83,131,111,79],"Oaklord":[120,74,119,68,112,44],"Thundoraptor":[98,137,83,111,81,151]}'::jsonb;
  names constant jsonb := '{"fire":["Emberfang","Blazetail","Infernodrake"],"water":["Tideclaw","Riptalon","Abyssalord"],"electric":["Voltbit","Sparkstrike","Thundermaw"],"nature":["Mossback","Thornhorn","Elderbloom"],"shadow":["Burrowbit","Cragclaw","Tremormaw"],"ice":["Frosthorn","Glacierfang","Frosttitan"],"stone":["Pebblit","Cragroller","Monolithorn"],"wind":["Zephylet","Gustrel","Tempestalon"],"light":["Glimoth","Prismwing","Sunweaver"],"metal":["Rivetick","Gearmantis","Steelarchon"],"venom":["Nibblisk","Venomcoil","Scorpionyx"],"cosmic":["Orblet","Nebuloom","Astralume"],"magma":["Cindercub","Lavabastion","Volcanox"],"smoke":["Sootling","Ashveil","Smokewraith"],"reef":["Finbit","Coralblade","Reefrazor"],"tide":["Bubblefin","Pearlfin","Tidalume"],"mythfire":["Lavathan","Lavathan","Lavathan"],"mythwater":["Krakenor","Krakenor","Krakenor"],"mythearth":["Oaklord","Oaklord","Oaklord"],"mythelectric":["Thundoraptor","Thundoraptor","Thundoraptor"]}'::jsonb;
  powers constant jsonb := '{"fire":[85,75],"water":[80,75],"electric":[85,70],"nature":[65,80],"shadow":[90,60],"ice":[70,65],"stone":[85,55],"wind":[75,80],"light":[55,90],"metal":[95,55],"venom":[75,90],"cosmic":[55,95],"magma":[90,65],"smoke":[55,90],"reef":[90,60],"tide":[60,90],"mythfire":[95,70],"mythwater":[65,95],"mythearth":[65,80],"mythelectric":[90,70]}'::jsonb;
  keys constant text[] := array['hp','attack','defence','specialAttack','specialDefence','speed'];
  family text := monster->>'familyId';
  code text := coalesce(monster->>'barcode','');
  level integer := 1;
  -- Unlimited alone uses these power offsets, 3 points per 1% base damage.
  offsets constant jsonb := '{"Emberfang":-17,"Blazetail":-28,"Infernodrake":11,"Tideclaw":-18,"Riptalon":0,"Abyssalord":-28,"Voltbit":-12,"Sparkstrike":-2,"Thundermaw":24,"Mossback":22,"Thornhorn":35,"Elderbloom":34,"Burrowbit":-5,"Cragclaw":0,"Tremormaw":-31,"Frosthorn":-26,"Glacierfang":-13,"Frosttitan":-34,"Pebblit":-36,"Cragroller":-41,"Monolithorn":-78,"Zephylet":-21,"Gustrel":-9,"Tempestalon":-7,"Glimoth":23,"Prismwing":4,"Sunweaver":40,"Rivetick":-13,"Gearmantis":-21,"Steelarchon":0,"Nibblisk":-2,"Venomcoil":3,"Scorpionyx":-9,"Orblet":12,"Nebuloom":27,"Astralume":40,"Cindercub":-14,"Lavabastion":-15,"Volcanox":8,"Sootling":13,"Ashveil":27,"Smokewraith":27,"Finbit":48,"Coralblade":26,"Reefrazor":39,"Bubblefin":12,"Pearlfin":36,"Tidalume":22,"Lavathan":-21,"Krakenor":-5,"Oaklord":39,"Thundoraptor":-14}'::jsonb;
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
      ('fang','armour','core','amulet','amplifier','orb','relic','charm','lens','scope') and tier between 0 and 4 then
      gear_bonus := (CASE equipment->>'gear' WHEN 'fang' THEN array[4,6,9,12,15] WHEN 'armour' THEN array[4,6,9,11,13] WHEN 'core' THEN array[5,8,10,12,15] WHEN 'amulet' THEN array[2,4,6,8,10] WHEN 'amplifier' THEN array[4,6,9,12,15] WHEN 'orb' THEN array[3,5,7,10,12] WHEN 'relic' THEN array[5,8,12,16,20] WHEN 'charm' THEN array[5,8,12,16,20] WHEN 'lens' THEN array[3,5,7,10,12] WHEN 'scope' THEN array[2,4,6,8,10] END)[tier+1]::double precision/100;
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
CREATE OR REPLACE FUNCTION seeker_arena.unlimited_damage(move text, opposing text, fighter jsonb, enemy jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
  typed boolean := move='Elemental Strike';
  attack double precision;
  defence double precision;
  affinity double precision := 1;
  tactics double precision;
  power double precision;
  gear_bonus double precision;
  gene double precision;
  damage double precision;
begin
  if move is null or move not in ('Quick Strike','Guard','Elemental Strike')
    or opposing is null or opposing not in ('Quick Strike','Guard','Elemental Strike') then
    raise exception 'Unknown move' using errcode='22023';
  end if;
  tactics := (case move when 'Guard' then 5 when 'Quick Strike' then
    case opposing when 'Guard' then 6 when 'Elemental Strike' then 28 else 18 end
    else case opposing when 'Guard' then 31 when 'Quick Strike' then 12 else 23 end end)::double precision/18;
  power := 1+((fighter->'movePower'->>case when typed then 'elemental' else 'physical' end)::double precision-75)/300;
  gear_bonus := case when fighter->'gear'->>'kind'='fang' then (fighter->'gear'->>'bonus')::double precision else 0 end;
  gene := case when fighter->>'trait' in ('Fierce','Mutated') then 0.05::double precision
    when fighter->>'trait'='Adaptable' then 0.03::double precision else 0 end;
  attack := (fighter->'stats'->>case when typed then 'specialAttack' else 'attack' end)::double precision
    *(case when fighter->>'role'='attacker' then 1.12::double precision else 1 end)*(1+gear_bonus+gene);
  gear_bonus := case when enemy->'gear'->>'kind'='armour' then (enemy->'gear'->>'bonus')::double precision else 0 end;
  gene := case when enemy->>'trait' in ('Resilient','Mutated') then 0.05::double precision
    when enemy->>'trait'='Adaptable' then 0.03::double precision else 0 end;
  defence := (enemy->'stats'->>case when typed then 'specialDefence' else 'defence' end)::double precision
    *(case when enemy->>'role'='tank' then 1.12::double precision else 1 end)*(1+gear_bonus+gene);
  if typed then
    if (seeker_arena.element(fighter->>'family')+1)%4=seeker_arena.element(enemy->>'family') then affinity:=2;
    elsif (seeker_arena.element(enemy->>'family')+1)%4=seeker_arena.element(fighter->>'family') then affinity:=0.5; end if;
  end if;
  gear_bonus := case when typed and fighter->'gear'->>'kind'='charm' then (fighter->'gear'->>'bonus')::double precision else 0 end;
  damage := (2+(fighter->>'level')::double precision*0.35)*power*tactics*attack/greatest(1,defence)*affinity*(1+gear_bonus);
  -- Math.round for positive values; PostgreSQL round(float) uses ties-to-even.
  return greatest(1,floor(damage+0.5))::integer;
end;
$function$;