-- Standalone Scanborn species: preserve validated ordinary names regardless of level.
-- Mythical families only ever return Lavathan, Krakenor, Oaklord, Thundoraptor.
-- No save/collection tables modified; combat stats retain existing balance.
CREATE OR REPLACE FUNCTION seeker_arena.snapshot(monster jsonb, expansion jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare
  bases constant jsonb := '{"fire":[[44,62,44,55,39,52],[64,90,64,79,56,75],[85,120,85,105,75,100]],"water":[[60,49,55,47,55,31],[86,71,79,68,79,45],[115,95,105,90,105,60]],"electric":[[39,60,36,49,39,73],[56,86,53,71,56,105],[75,115,70,95,75,140]],"nature":[[57,44,52,49,60,34],[83,64,75,71,86,49],[110,85,100,95,115,65]],"shadow":[[49,65,49,36,39,55],[71,94,71,53,56,79],[95,125,95,70,75,105]],"ice":[[55,52,57,44,55,34],[79,75,83,64,79,49],[105,100,110,85,105,65]],"stone":[[65,55,75,29,47,26],[94,79,109,41,68,38],[125,105,145,55,90,50]],"wind":[[39,52,36,52,42,75],[56,75,53,75,60,109],[75,100,70,100,80,145]],"light":[[42,34,39,65,60,57],[60,49,56,94,86,83],[80,65,75,125,115,110]],"metal":[[47,62,70,34,42,42],[68,90,101,49,60,60],[90,120,135,65,80,80]],"venom":[[44,52,42,62,42,55],[64,75,60,90,60,79],[85,100,80,120,80,105]],"cosmic":[[44,34,42,70,62,44],[64,49,60,101,90,64],[85,65,80,135,120,85]],"magma":[[60,62,62,42,42,29],[86,90,90,60,60,41],[115,120,120,80,80,55]],"smoke":[[39,36,34,65,49,73],[56,53,49,94,71,105],[75,70,65,125,95,140]],"reef":[[49,65,60,34,44,47],[71,94,86,49,64,68],[95,125,115,65,85,90]],"tide":[[52,36,44,57,62,44],[75,53,64,83,90,64],[100,70,85,110,120,85]],"mythfire":[[62,75,68,44,47,23],[90,109,98,64,68,34],[120,145,130,85,90,45]],"mythwater":[[55,42,47,78,65,34],[79,60,68,113,94,49],[105,80,90,150,125,65]],"mythearth":[[78,44,75,39,70,13],[113,64,109,56,101,19],[150,85,145,75,135,25]],"mythelectric":[[42,68,34,57,34,86],[60,98,49,83,49,124],[80,130,65,110,65,165]]}'::jsonb;
  names constant jsonb := '{"fire":["Emberfang","Blazetail","Infernodrake"],"water":["Tideclaw","Riptalon","Abyssalord"],"electric":["Voltbit","Sparkstrike","Thundermaw"],"nature":["Mossback","Thornhorn","Elderbloom"],"shadow":["Burrowbit","Cragclaw","Tremormaw"],"ice":["Frosthorn","Glacierfang","Frosttitan"],"stone":["Pebblit","Cragroller","Monolithorn"],"wind":["Zephylet","Gustrel","Tempestalon"],"light":["Glimoth","Prismwing","Sunweaver"],"metal":["Rivetick","Gearmantis","Steelarchon"],"venom":["Nibblisk","Venomcoil","Scorpionyx"],"cosmic":["Orblet","Nebuloom","Astralume"],"magma":["Cindercub","Lavabastion","Volcanox"],"smoke":["Sootling","Ashveil","Smokewraith"],"reef":["Finbit","Coralblade","Reefrazor"],"tide":["Bubblefin","Pearlfin","Tidalume"],"mythfire":["Lavathan","Lavathan","Lavathan"],"mythwater":["Krakenor","Krakenor","Krakenor"],"mythearth":["Oaklord","Oaklord","Oaklord"],"mythelectric":["Thundoraptor","Thundoraptor","Thundoraptor"]}'::jsonb;
  powers constant jsonb := '{"fire":[85,75],"water":[80,75],"electric":[85,70],"nature":[65,80],"shadow":[90,60],"ice":[70,65],"stone":[85,55],"wind":[75,80],"light":[55,90],"metal":[95,55],"venom":[75,90],"cosmic":[55,95],"magma":[90,65],"smoke":[55,90],"reef":[90,60],"tide":[60,90],"mythfire":[95,70],"mythwater":[65,95],"mythearth":[65,80],"mythelectric":[90,70]}'::jsonb;
  keys constant text[] := array['hp','attack','defence','specialAttack','specialDefence','speed'];
  family text := monster->>'familyId';
  code text := coalesce(monster->>'barcode','');
  level integer := 1;
  stage integer;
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
  if family is null or not (bases ? family) then
    raise exception 'Unknown Scanborn family.' using errcode='22023';
  end if;
  -- Legitimate identifiers are short. Refuse oversized values before hashing.
  if char_length(code) > 256 then
    raise exception 'Invalid Scanborn identity.' using errcode='22023';
  end if;
  if jsonb_typeof(monster->'level')='number' then
    level := least(100,greatest(1,floor((monster->>'level')::numeric)))::integer;
  end if;
  stage := case when level >= 25 then 2 when level >= 10 then 1 else 0 end;
  rarity_multiplier := case rarity when 'Uncommon' then 1.03 when 'Rare' then 1.06
    when 'Epic' then 1.09 when 'Legendary' then 1.12 when 'Mythical' then 1.15 else 1 end;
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
    base := (bases->family->stage->>(i-1))::integer;
    potential := case when code ~ '^([0-9]{13}|BREED-|GIFT-)' and rarity<>'Mythical'
      then (seeker_arena.discovery_hash(code||'|potential|'||keys[i])%9)::integer else 0 end;
    points := (training->>keys[i])::integer;
    -- Preserve JS double arithmetic and flooring, including boundary values.
    stat := greatest(1,floor((base*(0.25::double precision+level::double precision/50)
      +case when keys[i]='hp' then 20+level else 5 end)*rarity_multiplier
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
  return jsonb_build_object('family',family,'name',case when family not like 'myth%' and (names->family) ? (monster->>'name') then monster->>'name' else names->family->>stage end,'level',level,
    'rarity',case when rarity in ('Common','Uncommon','Rare','Epic','Legendary','Mythical') then rarity else 'Common' end,
    'maxHp',max_hp,'stats',stats,'role',role,'trait',trait,'gear',gear,
    'prestige',prestige,'training',training,
    'movePower',jsonb_build_object('physical',(powers->family->>0)::integer-(array[10,5,0])[stage+1],
      'elemental',(powers->family->>1)::integer-(array[10,5,0])[stage+1]));
end;
$function$

