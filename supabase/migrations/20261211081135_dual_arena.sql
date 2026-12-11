-- Dual Arena: retain every existing Balanced rating and duel; add Unlimited.
-- No collection, currency, purchase, or XP records are changed by this migration.
begin;
create schema if not exists seeker_arena;
revoke all on schema seeker_arena from public, anon;
grant usage on schema seeker_arena to authenticated;

-- Bootstrap the previously dashboard-managed Arena for fresh installations too.
create table if not exists seeker_arena.players (
  uid uuid primary key references auth.users(id) on delete cascade,
  alias text not null default 'Seeker',
  rating integer not null default 1000,
  played integer not null default 0,
  duel uuid
);
create table if not exists seeker_arena.duels (
  id uuid primary key default gen_random_uuid(),
  code text unique default upper(left(replace(gen_random_uuid()::text,'-',''),12)),
  ranked boolean not null,
  phase text not null default 'waiting',
  a uuid not null, b uuid, fa text not null, fb text,
  ha integer not null default 100, hb integer not null default 100,
  ma text, mb text, turn integer not null default 1,
  deadline timestamptz, winner uuid, note text not null default ''
);
alter table seeker_arena.players
  add column if not exists unlimited_rating integer not null default 1000,
  add column if not exists unlimited_played integer not null default 0;
alter table seeker_arena.duels
  add column if not exists mode text not null default 'balanced' check (mode in ('balanced','unlimited')),
  add column if not exists sa jsonb,
  add column if not exists sb jsonb,
  add column if not exists max_hp_a integer not null default 100 check (max_hp_a>0),
  add column if not exists max_hp_b integer not null default 100 check (max_hp_b>0),
  add column if not exists rating_settled boolean not null default false,
  add column if not exists first_actor uuid;
-- Historical results already paid their Elo. They must never settle again.
update seeker_arena.duels set rating_settled=true
  where phase in ('done','closed') and not rating_settled;
create index if not exists arena_waiting on seeker_arena.duels(deadline) where phase='waiting' and ranked;
create index if not exists arena_waiting_mode on seeker_arena.duels(mode,deadline) where phase='waiting' and ranked;
create index if not exists arena_leaders on seeker_arena.players(rating desc) where played>0;
create index if not exists arena_unlimited_leaders on seeker_arena.players(unlimited_rating desc) where unlimited_played>0;
alter table seeker_arena.players enable row level security;
alter table seeker_arena.duels enable row level security;
revoke all on seeker_arena.players,seeker_arena.duels from public,anon,authenticated;

create or replace function seeker_arena.element(f text)
returns integer language sql immutable set search_path='' as $function$
 select case when f in ('fire','light','magma','smoke','mythfire') then 0
  when f in ('nature','stone','shadow','venom','mythearth') then 1
  when f in ('electric','wind','metal','cosmic','mythelectric') then 2
  when f in ('water','ice','reef','tide','mythwater') then 3 end;
$function$;

-- Existing Balanced combat is deliberately unchanged.
create or replace function seeker_arena.damage(move text, opposing text, family text, enemy text)
returns integer language sql immutable set search_path='' as $function$
 select case move when 'Guard' then 5 when 'Quick Strike' then
  case opposing when 'Guard' then 6 when 'Elemental Strike' then 28 else 18 end
 else (case opposing when 'Guard' then 31 when 'Quick Strike' then 12 else 23 end) +
  case when (seeker_arena.element(family)+1)%4=seeker_arena.element(enemy) then 6 else 0 end end;
$function$;


-- Unlimited Arena server combat helpers, tested against the game source.
-- Source-of-truth parity: script.js speciesBaseStats, monsterStats, getMaxHP,
-- getMoveDamage, geneticTrait, gearFor, prestigeAchievements (V137.8.46).
-- Combat snapshots are rebuilt from the caller's cloud save, not RPC combat stats.
-- Cloud saves remain client-originated progression: these bounds prevent illegal
-- stat injection, but are not proof that legal levels/items were earned.

create or replace function seeker_arena.discovery_hash(code text)
returns bigint language plpgsql immutable set search_path = '' as $function$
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

create or replace function seeker_arena.safe_natural(value jsonb, maximum bigint, fallback bigint default 0)
returns bigint language plpgsql immutable set search_path = '' as $function$
declare n numeric;
begin
  if jsonb_typeof(value) is distinct from 'number' then return fallback; end if;
  n := value::text::numeric;
  if n < 0 or n <> floor(n) or n > 9007199254740991 then return fallback; end if;
  return least(n,maximum)::bigint;
end;
$function$;

create or replace function seeker_arena.snapshot(monster jsonb, expansion jsonb)
returns jsonb language plpgsql immutable set search_path = '' as $function$
declare
  bases constant jsonb := '{"fire":[[44,62,44,55,39,52],[64,90,64,79,56,75],[85,120,85,105,75,100]],"water":[[60,49,55,47,55,31],[86,71,79,68,79,45],[115,95,105,90,105,60]],"electric":[[39,60,36,49,39,73],[56,86,53,71,56,105],[75,115,70,95,75,140]],"nature":[[57,44,52,49,60,34],[83,64,75,71,86,49],[110,85,100,95,115,65]],"shadow":[[49,65,49,36,39,55],[71,94,71,53,56,79],[95,125,95,70,75,105]],"ice":[[55,52,57,44,55,34],[79,75,83,64,79,49],[105,100,110,85,105,65]],"stone":[[65,55,75,29,47,26],[94,79,109,41,68,38],[125,105,145,55,90,50]],"wind":[[39,52,36,52,42,75],[56,75,53,75,60,109],[75,100,70,100,80,145]],"light":[[42,34,39,65,60,57],[60,49,56,94,86,83],[80,65,75,125,115,110]],"metal":[[47,62,70,34,42,42],[68,90,101,49,60,60],[90,120,135,65,80,80]],"venom":[[44,52,42,62,42,55],[64,75,60,90,60,79],[85,100,80,120,80,105]],"cosmic":[[44,34,42,70,62,44],[64,49,60,101,90,64],[85,65,80,135,120,85]],"magma":[[60,62,62,42,42,29],[86,90,90,60,60,41],[115,120,120,80,80,55]],"smoke":[[39,36,34,65,49,73],[56,53,49,94,71,105],[75,70,65,125,95,140]],"reef":[[49,65,60,34,44,47],[71,94,86,49,64,68],[95,125,115,65,85,90]],"tide":[[52,36,44,57,62,44],[75,53,64,83,90,64],[100,70,85,110,120,85]],"mythfire":[[62,75,68,44,47,23],[90,109,98,64,68,34],[120,145,130,85,90,45]],"mythwater":[[55,42,47,78,65,34],[79,60,68,113,94,49],[105,80,90,150,125,65]],"mythearth":[[78,44,75,39,70,13],[113,64,109,56,101,19],[150,85,145,75,135,25]],"mythelectric":[[42,68,34,57,34,86],[60,98,49,83,49,124],[80,130,65,110,65,165]]}'::jsonb;
  names constant jsonb := '{"fire":["Emberfang","Blazetail","Infernodrake"],"water":["Tideclaw","Riptalon","Abyssalord"],"electric":["Voltbit","Sparkstrike","Thundermaw"],"nature":["Mossback","Thornhorn","Elderbloom"],"shadow":["Burrowbit","Cragclaw","Tremormaw"],"ice":["Frosthorn","Glacierfang","Frosttitan"],"stone":["Pebblit","Cragroller","Monolithorn"],"wind":["Zephylet","Gustrel","Tempestalon"],"light":["Glimoth","Prismwing","Sunweaver"],"metal":["Rivetick","Gearmantis","Steelarchon"],"venom":["Nibblisk","Venomcoil","Scorpionyx"],"cosmic":["Orblet","Nebuloom","Astralume"],"magma":["Cindercub","Lavabastion","Volcanox"],"smoke":["Sootling","Ashveil","Smokewraith"],"reef":["Finbit","Coralblade","Reefrazor"],"tide":["Bubblefin","Pearlfin","Tidalume"],"mythfire":["Lavabud","Lavarok","Lavathan"],"mythwater":["Kraklet","Krakthul","Krakenor"],"mythearth":["Oakling","Oakent","Oaklord"],"mythelectric":["Voltclaw","Sparkraptor","Thundoraptor"]}'::jsonb;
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
  return jsonb_build_object('family',family,'name',names->family->>stage,'level',level,
    'rarity',case when rarity in ('Common','Uncommon','Rare','Epic','Legendary','Mythical') then rarity else 'Common' end,
    'maxHp',max_hp,'stats',stats,'role',role,'trait',trait,'gear',gear,
    'prestige',prestige,'training',training,
    'movePower',jsonb_build_object('physical',(powers->family->>0)::integer-(array[10,5,0])[stage+1],
      'elemental',(powers->family->>1)::integer-(array[10,5,0])[stage+1]));
end;
$function$;

create or replace function seeker_arena.unlimited_damage(move text, opposing text, fighter jsonb, enemy jsonb)
returns integer language plpgsql immutable set search_path = '' as $function$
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

revoke all on function seeker_arena.discovery_hash(text) from public, anon, authenticated;
revoke all on function seeker_arena.safe_natural(jsonb,bigint,bigint) from public, anon, authenticated;
revoke all on function seeker_arena.snapshot(jsonb,jsonb) from public, anon, authenticated;
revoke all on function seeker_arena.unlimited_damage(text,text,jsonb,jsonb) from public, anon, authenticated;


create or replace function seeker_arena.play(action text, arg jsonb)
returns jsonb language plpgsql security definer set search_path='' as $function$
declare
  u uuid := auth.uid();
  p seeker_arena.players%rowtype;
  d seeker_arena.duels%rowtype;
  other seeker_arena.players%rowtype;
  requested_mode text;
  arena_mode text;
  family text;
  save_data jsonb;
  collection jsonb;
  expansion jsonb;
  selected jsonb;
  snap jsonb;
  who text;
  mine boolean;
  da integer; db integer; delta integer;
  my_rating integer; my_played integer; my_rank bigint;
  outcome numeric;
  finished boolean := false;
  board jsonb;
  a_first boolean;
  priority_a integer; priority_b integer;
begin
  if u is null or not exists (
    select from auth.users where id=u and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null
      and (banned_until is null or banned_until<=now())
  ) then raise exception 'A verified, active account is required.' using errcode='42501'; end if;
  if action is null or action not in ('read','friend','ranked','join','move','exit','dismiss') then
    raise exception 'Unknown arena action.' using errcode='22023'; end if;
  arg:=coalesce(arg,'{}'::jsonb);
  if jsonb_typeof(arg)<>'object' then raise exception 'Invalid arena request.' using errcode='22023'; end if;
  requested_mode:=coalesce(arg->>'mode','balanced');
  if requested_mode not in ('balanced','unlimited') then
    raise exception 'Unknown arena mode.' using errcode='22023'; end if;
  arena_mode:=requested_mode;

  -- Serialize queue admission only. Per-user locks protect one shared duel
  -- pointer across modes; the duel row serializes the two participants' moves.
  if action in ('friend','ranked','join') then perform pg_advisory_xact_lock(271910,1); end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,271911));
  select * into p from seeker_arena.players where uid=u;
  if not found then
    insert into seeker_arena.players(uid) values(u) returning * into p;
  end if;
  if p.duel is not null then
    select * into d from seeker_arena.duels where id=p.duel for update;
    if found and u is distinct from d.a and u is distinct from d.b then
      raise exception 'Arena membership mismatch.' using errcode='42501';
    end if;
  end if;
  -- Any existing match pins its own mode, including a result awaiting dismissal.
  if d.id is not null then arena_mode:=d.mode; end if;
  if d.phase='waiting' and d.deadline<=clock_timestamp() then
    update seeker_arena.duels set phase='closed',note='Challenge expired.',rating_settled=true
      where id=d.id returning * into d;
  elsif d.phase='active' and d.deadline<=clock_timestamp() then
    d.winner:=case when d.ma is not null then d.a when d.mb is not null then d.b end;
    d.note:='Turn timed out.';
    finished:=true;
  end if;

  if action in ('friend','ranked','join') and d.id is null then
    select payload->'data' into save_data from public.player_saves where user_id=u;
    begin
      collection:=(save_data->>'monsterCollection')::jsonb;
      expansion:=coalesce((save_data->>'monsterDiscoveryExpansion')::jsonb,'{}'::jsonb);
    exception when invalid_text_representation then
      raise exception 'Reload and save your collection to the cloud first.' using errcode='22023';
    end;
    if collection is null or jsonb_typeof(collection)<>'array' then
      raise exception 'Save your selected Scanborn to the cloud first.' using errcode='22023'; end if;
    select m into selected from jsonb_array_elements(collection) m
      where m->>'barcode'=arg->>'barcode' and coalesce(m->>'reserved','false')='false'
        and coalesce(m->>'donated','false')='false' limit 1;
    family:=selected->>'familyId';
    if seeker_arena.element(family) is null then
      raise exception 'Save your selected Scanborn to the cloud first.' using errcode='22023'; end if;
    -- Never take combat stats, equipment, level or rarity from the RPC arguments.
    snap:=seeker_arena.snapshot(selected,expansion);
    if arena_mode='balanced' then snap:=jsonb_set(snap,'{maxHp}','100'::jsonb); end if;
    who:=left(trim(coalesce(expansion->'profile'->>'name','')),24);

    if action='join' then
      select q.* into d from seeker_arena.duels q join seeker_arena.players h on h.uid=q.a and h.duel=q.id
        where q.code=upper(trim(arg->>'code')) and not q.ranked and q.mode=arena_mode
          and q.phase='waiting' and q.a<>u and q.deadline>clock_timestamp()
        for update of q;
      if not found then raise exception 'Challenge code unavailable for this Arena mode.' using errcode='22023'; end if;
    elsif action='ranked' then
      select q.* into d from seeker_arena.duels q join seeker_arena.players h on h.uid=q.a and h.duel=q.id
        where q.ranked and q.phase='waiting' and q.mode=arena_mode and q.a<>u
          and q.deadline>clock_timestamp()
          and abs((case when arena_mode='unlimited' then h.unlimited_rating else h.rating end)
                -(case when arena_mode='unlimited' then p.unlimited_rating else p.rating end))<=250
        order by abs((case when arena_mode='unlimited' then h.unlimited_rating else h.rating end)
                    -(case when arena_mode='unlimited' then p.unlimited_rating else p.rating end)),q.deadline,q.id
        limit 1 for update of q;
    end if;
    if d.id is null then
      insert into seeker_arena.duels(ranked,a,fa,mode,sa,ha,max_hp_a,deadline)
        values(action='ranked',u,family,arena_mode,snap,(snap->>'maxHp')::integer,(snap->>'maxHp')::integer,
          clock_timestamp()+case when action='ranked' then interval '30 seconds' else interval '10 minutes' end)
        returning * into d;
    else
      update seeker_arena.duels set b=u,fb=family,sb=snap,hb=(snap->>'maxHp')::integer,
        max_hp_b=(snap->>'maxHp')::integer,phase='active',deadline=clock_timestamp()+interval '90 seconds'
        where id=d.id returning * into d;
    end if;
    -- Player rows are not locked before an existing duel, preventing a move /
    -- settlement / admission lock cycle. No caller can enter two modes at once.
    update seeker_arena.players set duel=d.id,
      alias=coalesce(nullif(who,''),'Seeker '||upper(left(u::text,5))) where uid=u;
  elsif not finished and d.id::text=arg->>'id' then
    if action='dismiss' and d.phase in ('done','closed') then
      update seeker_arena.players set duel=null where uid=u and duel=d.id;
      d.id:=null;
      arena_mode:=requested_mode;
    elsif action='exit' and d.phase='waiting' then
      update seeker_arena.duels set phase='closed',note='Search cancelled.',rating_settled=true
        where id=d.id returning * into d;
    elsif action='exit' and d.phase='active' and coalesce(arg->>'phase','active')<>'waiting' then
      d.winner:=case when d.a=u then d.b else d.a end;
      d.note:='Battle conceded.';
      finished:=true;
    elsif action='move' and d.phase='active' and d.turn::text=arg->>'turn' then
      if arg->>'move' is null or arg->>'move' not in ('Quick Strike','Guard','Elemental Strike') then
        raise exception 'Unknown move.' using errcode='22023'; end if;
      if u=d.a then d.ma:=coalesce(d.ma,arg->>'move'); else d.mb:=coalesce(d.mb,arg->>'move'); end if;
      if d.ma is not null and d.mb is not null then
        if d.mode='balanced' then
          da:=seeker_arena.damage(d.ma,d.mb,d.fa,d.fb);
          db:=seeker_arena.damage(d.mb,d.ma,d.fb,d.fa);
          d.ha:=greatest(0,d.ha-db); d.hb:=greatest(0,d.hb-da);
          d.note:=format('Turn %s · %s dealt %s. %s dealt %s.',d.turn,d.ma,da,d.mb,db);
        else
          da:=seeker_arena.unlimited_damage(d.ma,d.mb,d.sa,d.sb);
          db:=seeker_arena.unlimited_damage(d.mb,d.ma,d.sb,d.sa);
          priority_a:=case when d.ma='Quick Strike' then 1 else 0 end;
          priority_b:=case when d.mb='Quick Strike' then 1 else 0 end;
          a_first:=case when priority_a<>priority_b then priority_a>priority_b
            when (d.sa->'stats'->>'speed')::integer<>(d.sb->'stats'->>'speed')::integer then
              (d.sa->'stats'->>'speed')::integer>(d.sb->'stats'->>'speed')::integer
            else mod(d.turn,2)=1 end;
          if a_first then
            d.first_actor:=d.a;
            d.hb:=greatest(0,d.hb-da);
            if d.hb>0 then d.ha:=greatest(0,d.ha-db); else db:=0; end if;
          else
            d.first_actor:=d.b;
            d.ha:=greatest(0,d.ha-db);
            if d.ha>0 then d.hb:=greatest(0,d.hb-da); else da:=0; end if;
          end if;
          select alias into who from seeker_arena.players where uid=d.first_actor;
          d.note:=format('Turn %s · %s moved first. %s: %s dealt %s. %s: %s dealt %s.%s',
            d.turn,who,d.sa->>'name',d.ma,da,d.sb->>'name',d.mb,db,
            case when (a_first and d.hb=0) or (not a_first and d.ha=0)
              then ' A knockout stopped the reply.' else '' end);
        end if;
        if least(d.ha,d.hb)=0 or d.turn>=12 then
          -- Fractions, not raw HP, decide a turn-limit result in Unlimited.
          d.winner:=case when d.ha::bigint*d.max_hp_b>d.hb::bigint*d.max_hp_a then d.a
            when d.hb::bigint*d.max_hp_a>d.ha::bigint*d.max_hp_b then d.b end;
          finished:=true;
        else d.turn:=d.turn+1; end if;
        d.ma:=null; d.mb:=null;
        d.deadline:=clock_timestamp()+interval '90 seconds';
      end if;
      update seeker_arena.duels set ma=d.ma,mb=d.mb,ha=d.ha,hb=d.hb,turn=d.turn,
        note=d.note,deadline=d.deadline,first_actor=d.first_actor where id=d.id;
    end if;
  end if;

  if finished and not d.rating_settled then
    -- This duel remains locked until both Elo records and its settlement flag
    -- commit together. Repeated moves, polls and concessions cannot pay twice.
    update seeker_arena.duels set phase='done',winner=d.winner,note=d.note,rating_settled=true
      where id=d.id and not rating_settled returning * into d;
    if d.ranked and (d.winner is not null or d.note<>'Turn timed out.') then
      perform uid from seeker_arena.players where uid in (d.a,d.b) order by uid for update;
      select case when d.mode='unlimited' then unlimited_rating else rating end into da
        from seeker_arena.players where uid=d.a;
      select case when d.mode='unlimited' then unlimited_rating else rating end into db
        from seeker_arena.players where uid=d.b;
      outcome:=case when d.winner=d.a then 1 when d.winner=d.b then 0 else 0.5 end;
      delta:=round(32*(outcome-1/(1+power(10::numeric,(db-da)/400.0))));
      if d.mode='unlimited' then
        update seeker_arena.players set unlimited_played=unlimited_played+1,
          unlimited_rating=unlimited_rating+case when uid=d.a then delta else -delta end where uid in (d.a,d.b);
      else
        update seeker_arena.players set played=played+1,
          rating=rating+case when uid=d.a then delta else -delta end where uid in (d.a,d.b);
      end if;
    end if;
  end if;
  if d.phase='waiting' and d.ranked and d.a=u and action='read' then
    update seeker_arena.duels set deadline=clock_timestamp()+interval '30 seconds'
      where id=d.id returning * into d;
  end if;

  select * into p from seeker_arena.players where uid=u;
  if arena_mode='unlimited' then
    my_rating:=p.unlimited_rating; my_played:=p.unlimited_played;
    if my_played>0 then select 1+count(*) into my_rank from seeker_arena.players
      where unlimited_played>0 and unlimited_rating>my_rating; end if;
    select coalesce(jsonb_agg(to_jsonb(s) order by s.rating desc,s.name),'[]'::jsonb) into board from
      (select alias as name,unlimited_rating as rating from seeker_arena.players
        where unlimited_played>0 order by unlimited_rating desc,alias limit 20) s;
  else
    my_rating:=p.rating; my_played:=p.played;
    if my_played>0 then select 1+count(*) into my_rank from seeker_arena.players
      where played>0 and rating>my_rating; end if;
    select coalesce(jsonb_agg(to_jsonb(s) order by s.rating desc,s.name),'[]'::jsonb) into board from
      (select alias as name,rating from seeker_arena.players where played>0 order by rating desc,alias limit 20) s;
  end if;
  mine:=d.a=u;
  select * into other from seeker_arena.players where uid=case when mine then d.b else d.a end;
  return jsonb_build_object('mode',arena_mode,'rating',my_rating,'played',my_played,'rank',my_rank,'leaders',board,
    'match',case when d.id is not null then jsonb_build_object(
      'id',d.id,'phase',d.phase,'mode',d.mode,'ranked',d.ranked,
      'code',case when not d.ranked and d.phase='waiting' then d.code end,
      'turn',d.turn,'deadline',d.deadline,
      'family',case when mine then d.fa else d.fb end,
      'enemy',case when mine then d.fb else d.fa end,
      'name',case when mine then coalesce(d.sa->>'name',d.fa) else coalesce(d.sb->>'name',d.fb) end,
      'enemyName',case when mine then coalesce(d.sb->>'name',d.fb) else coalesce(d.sa->>'name',d.fa) end,
      'level',case when mine then d.sa->'level' else d.sb->'level' end,
      'enemyLevel',case when mine then d.sb->'level' else d.sa->'level' end,
      'hp',case when mine then d.ha else d.hb end,
      'enemyHp',case when mine then d.hb else d.ha end,
      'maxHp',case when mine then d.max_hp_a else d.max_hp_b end,
      'enemyMaxHp',case when mine then d.max_hp_b else d.max_hp_a end,
      'opponent',other.alias,
      'first',case when d.first_actor is not null then case when d.first_actor=u then 'you' else 'opponent' end end,
      'locked',case when mine then d.ma is not null else d.mb is not null end,
      'note',d.note,
      'result',case when d.phase='done' then case when d.winner=u then 'Victory'
        when d.winner is null then 'Draw' else 'Defeat' end end
    ) end);
end;
$function$;

-- Retain the old helper signature for callers while routing cancellation
-- through the same authentication, locks and expected-phase check as play.
create or replace function seeker_arena.cancel_search(match_id text)
returns jsonb language sql security invoker set search_path='' as $function$
  select seeker_arena.play('exit',jsonb_build_object('id',match_id,'phase','waiting'));
$function$;
create or replace function public.seeker_arena(p_action text,p_arg jsonb default '{}'::jsonb)
returns jsonb language sql security invoker set search_path='' as $function$
  select seeker_arena.play(p_action,p_arg);
$function$;
revoke all on all functions in schema seeker_arena from public,anon,authenticated;
grant execute on function seeker_arena.play(text,jsonb),seeker_arena.cancel_search(text) to authenticated;
revoke all on function public.seeker_arena(text,jsonb) from public,anon,authenticated;
grant execute on function public.seeker_arena(text,jsonb) to authenticated;
notify pgrst,'reload schema';
commit;
