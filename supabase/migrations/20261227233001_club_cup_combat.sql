-- A cup runs on immutable squad copies. Only the club RPC calls these helpers.
-- Never enter an Arena queue, touch save data or settle an Arena result here.
begin;

-- Validate only saved individuals, using the same catalogue as live combat.
-- Ignore malformed/ambiguous individuals, including reserved or away members.
-- An ID from the owner-only list must still pass these checks on registration.
create function hunter_clubs.cup_collection(u uuid, format text, selected text[])
returns table (card jsonb, eligible boolean, elements text[], idx bigint)
language plpgsql stable set search_path='' as $$
declare
  data jsonb;
  collection jsonb;
  away text;
begin
  if u is null or u is distinct from auth.uid() then
    raise exception 'Club account required.' using errcode='42501';
  end if;
  if format is null or format not in ('open','underdog','elemental','allstar') then
    raise exception 'Unknown cup format.' using errcode='22023';
  end if;
  select payload->'data' into data from public.player_saves
    where user_id=u and schema_version=45 and payload @> '{"format":"monster-hunter","version":45}';
  if data is null or not coalesce(pg_input_is_valid(data->>'monsterCollection','jsonb'),false) then return; end if;
  collection:=(data->>'monsterCollection')::jsonb;
  if jsonb_typeof(collection) is distinct from 'array' then return; end if;
  if data->>'monsterDiscoveryExpansion' is not null then
    if not pg_input_is_valid(data->>'monsterDiscoveryExpansion','jsonb') then return; end if;
    away:=(data->>'monsterDiscoveryExpansion')::jsonb#>>'{expedition,barcode}';
  end if;
  return query
    with owned as (
      select m, ord, m->>'barcode' code, count(*) over (partition by m->>'barcode') copies
      from jsonb_array_elements(collection) with ordinality x(m,ord)
      where selected is null or m->>'barcode'=any(selected)
    )
    select case when s.species='Luminox' then m||'{"name":"Luminala"}' else m end,
      case format when 'underdog' then m->>'rarity' in ('Common','Uncommon')
                  when 'elemental' then s.elements && array['fire','water','leaf']
                  else true end,
      s.elements,case when selected is null then ord else array_position(selected,code) end
    from owned
    join private.wild_species_identity s on s.rules_version='138.10.1'
      and s.family=m->>'familyId' and s.species=case when m->>'name'='Luminala' then 'Luminox' else m->>'name' end
    left join lateral (
      select h.* from private.ascension_history h where h.user_id=u and h.barcode=code order by h.price desc limit 1
    ) promo on true
    where copies=1 and jsonb_typeof(m->'barcode')='string' and length(trim(code))>0 and length(code)<=256
      and code is distinct from away and code !~ '^(DEV-|TEST-|AI-SEEKER-|ARENA-PRACTICE|BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS)'
      and coalesce(m->>'reserved','false')='false' and coalesce(m->>'donated','false')='false'
      and jsonb_typeof(m->'level')='number' and m->>'level' ~ '^([1-9][0-9]?|100)$'
      and m->>'rarity' in ('Common','Uncommon','Rare','Epic','Legendary','Mythical')
      and (m->>'rarity'='Mythical')=(s.family like 'myth%')
      and ((promo.user_id is null and not (m ?| array['originalRarity','ascendedAt']))
        or (promo.family=s.family and promo.species=s.species and promo.to_rarity=m->>'rarity'
           and promo.original_rarity=m->>'originalRarity'))
      and (m->'radiant' is distinct from 'true'::jsonb or exists (
        select from private.radiant_entitlements r where r.user_id=u and r.barcode=code
          and r.family_id=s.family and r.rarity=m->>'rarity'
          and (case when r.species='Luminala' then 'Luminox' else r.species end)=s.species
      ));
end $$;

create function hunter_clubs.cup_roster(u uuid, format text)
returns jsonb language sql stable set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'id',card->'barcode','name',card->'name','level',card->'level','rarity',card->'rarity',
    'radiant',card->'radiant' is not distinct from 'true'::jsonb,'elements',elements,'eligible',eligible
  ) order by idx),'[]')
  from hunter_clubs.cup_collection(u,format,null);
$$;

create function hunter_clubs.cup_team(u uuid, format text, ids jsonb)
returns jsonb language plpgsql stable set search_path='' as $$
declare
  selected text[];
  expansion jsonb;
  team jsonb;
  look jsonb;
begin
  if jsonb_typeof(ids) is distinct from 'array' then
    raise exception 'Choose one to three Scanborn.' using errcode='22023';
  end if;
  if jsonb_array_length(ids) not between 1 and 3 or exists (
    select from jsonb_array_elements(ids) x
      where jsonb_typeof(x)<>'string' or length(x#>>'{}') not between 1 and 256
  ) or (select count(distinct x) from jsonb_array_elements(ids) x)<>jsonb_array_length(ids) then
    raise exception 'Choose one to three distinct Scanborn.' using errcode='22023';
  end if;
  selected:=array(select jsonb_array_elements_text(ids));
  if u is null or u is distinct from auth.uid() then
    raise exception 'Club account required.' using errcode='42501';
  end if;
  select (payload#>>'{data,monsterDiscoveryExpansion}')::jsonb into expansion
    from public.player_saves where user_id=u;
  look:=seeker_arena.command_look(expansion->'profile');
  -- No inventory or equipment. Use Arena's saved-level snapshot except
  -- during All-Star, when its level-50 override applies to both sides.
  expansion:=jsonb_build_object('moves',coalesce(expansion->'moves','{}'));
  -- After the initial stat roll, Arena uses the barcode field solely to
  -- identify one of eight personalities. Replace real codes with a shared
  -- label for each personality before storing even the private copies.
  with personalities as materialized (
    select private.scanborn_discovery_hash('CUP-'||n||'personality')%8 as kind, 'CUP-'||min(n) as label
      from generate_series(0,63) n group by 1
  )
  select jsonb_agg((seeker_arena.squad_snapshot(card,expansion,
      case when format='allstar' then 'casual' else 'competitive' end)-'statTraining')
        ||jsonb_build_object('barcode',label) order by idx)
    into team from hunter_clubs.cup_collection(u,format,selected)
      join personalities on kind=private.scanborn_discovery_hash((card->>'barcode')||'personality')%8
    where eligible;
  if jsonb_array_length(team) is distinct from cardinality(selected) then
    raise exception 'A squad member is unavailable or ineligible.' using errcode='22023';
  end if;
  team:=seeker_arena.pvp_formation(team);
  if look is not null then team:=jsonb_set(team,'{0,cupLook}',look); end if;
  return team;
exception when invalid_text_representation then
  raise exception 'Reload your saved collection.' using errcode='22023';
end $$;

-- The club sees a lineup preview. Build IDs, stats and moves stay private.
create function hunter_clubs.cup_public(team jsonb)
returns jsonb language sql immutable strict set search_path='' as $$
  select coalesce(jsonb_agg(jsonb_build_object(
    'name',m->'name','level',m->'level','rarity',m->'rarity','elements',m->'elements',
    'radiant',coalesce(m->'radiant','false')
  ) order by ord),'[]') from jsonb_array_elements(team) with ordinality t(m,ord)
$$;

-- Reuse the canonical Arena resolvers in memory. The generated ID seeds AI
-- tie-breaks and marks the first actor. Neither seat contains an account ID.
create function hunter_clubs.cup_start(own_team jsonb, rival_team jsonb)
returns jsonb language plpgsql volatile strict set search_path='' as $$
declare
  game_id uuid:=gen_random_uuid();
begin
  return jsonb_build_object(
    'id',game_id,'a',game_id,'phase','active','mode','casual','turn',1,'result',null,
    'ta',own_team,'tb',rival_team,'ia',0,'ib',0,'look_b',rival_team#>'{0,cupLook}',
    'items_a','{}'::jsonb,'items_b','{}'::jsonb,
    'oa','{"charge":0,"used":false}'::jsonb,'ob','{"charge":0,"used":false}'::jsonb,
    'field','{"hazards":{}}'::jsonb,'events','[]'::jsonb,'eventSeq',0,
    'note','Choose your move.','ai_id',5,'search_skill',3);
end $$;

create function hunter_clubs.cup_margin(game jsonb)
returns numeric language sql immutable strict set search_path='' as $$
  select case when game->'conceded'='true'::jsonb then -1 else
    seeker_arena.squad_score(game->'ta')/jsonb_array_length(game->'ta') -
    seeker_arena.squad_score(game->'tb')/jsonb_array_length(game->'tb') end
$$;

create function hunter_clubs.cup_actions(d seeker_arena.squad_rooms)
returns jsonb language sql immutable set search_path='' as $$
  select case when d.phase='active' then
    seeker_arena.pvp_actions(d.ta,d.ia,d.tb,d.ib,'{}',d.oa,'casual',d.turn,d.field,'a')
  else '[]'::jsonb end
$$;

create function hunter_clubs.cup_turn(game jsonb, move text)
returns jsonb language plpgsql volatile set search_path='' as $$
declare
  d seeker_arena.squad_rooms:=jsonb_populate_record(null::seeker_arena.squad_rooms,game);
  next_idx integer;
  decision text;
  frame jsonb;
  margin numeric;
  outcome text;
  seq integer:=(game->>'eventSeq')::integer;
begin
  if d.phase is distinct from 'active' or move is null then
    raise exception 'No active cup battle.' using errcode='22023';
  end if;
  d.event_seq:=seq;
  if move='concede' then
    return game||'{"phase":"done","conceded":true,"result":"Defeat","note":"Battle conceded."}';
  end if;
  if not exists (select from jsonb_array_elements(hunter_clubs.cup_actions(d)) act
      where act->>'id'=move and act->'available'='true'::jsonb) then
    raise exception 'Move unavailable.' using errcode='22023';
  end if;
  if (d.ta->d.ia->>'hp')::integer<=0 then
    -- The Arena action list contains healthy replacements only. A forced
    -- switch consumes no turn and cannot grant the opponent an extra attack.
    next_idx:=split_part(move,':',2)::integer;
    d.ia:=next_idx;
    d.ta:=jsonb_set(d.ta,array[next_idx::text],
      seeker_arena.pvp_hazard(d.ta->next_idx,d.field#>>'{hazards,a}',d.turn));
    d.field:=d.field#-'{hazards,a}';
    d.note:=(d.ta->next_idx->>'name')||' enters.';
    d.event_seq:=d.event_seq+1;
    frame:=seeker_arena.pvp_frame(d);
    d.events:=d.events||jsonb_build_array(jsonb_build_object(
      'seq',d.event_seq,'side','a','move','Replacement','name','Switch','note',d.note,'frame',frame));
  elsif move like 'Overload:%' then
    d:=seeker_arena.pvp_boost(d,'a',move);
  else
    -- Apply the same All-rounder policy to every offline squad, before
    -- revealing the player's queued move to the turn resolver.
    decision:=seeker_arena.ai_choice(d,d.ai_id,d.search_skill);
    if decision like 'Overload:%' then
      d:=seeker_arena.pvp_boost(d,'b',decision);
      decision:=seeker_arena.ai_choice(d,d.ai_id,d.search_skill);
    end if;
    if decision is null or decision like 'Overload:%' then
      raise exception 'Opponent move unavailable.' using errcode='22023';
    end if;
    d.ma:=move;
    d.mb:=decision;
    d:=seeker_arena.pvp_resolve(d);
    d.ma:=null;
    d.mb:=null;
    if d.event_seq=seq then
      -- Even two interrupted actions must consume exactly one request.
      d.event_seq:=d.event_seq+1;
      frame:=seeker_arena.pvp_frame(d);
      d.events:=d.events||jsonb_build_array(jsonb_build_object(
        'seq',d.event_seq,'side','a','move','Skip','name','Interrupted','note',d.note,
        'performed',false,'frame',frame));
    end if;
    if seeker_arena.squad_next(d.ta) is null or seeker_arena.squad_next(d.tb) is null or d.turn>=60 then
      margin:=hunter_clubs.cup_margin(jsonb_build_object('ta',d.ta,'tb',d.tb));
      outcome:=case when margin>0 then 'Victory' when margin<0 then 'Defeat' else 'Draw' end;
      d.phase:='done';
    else
      d.turn:=d.turn+1;
      if (d.tb->d.ib->>'hp')::integer<=0 then d:=seeker_arena.ai_replace(d); end if;
      if (d.ta->d.ia->>'hp')::integer<=0 then d.note:=d.note||' Choose a replacement.'; end if;
    end if;
  end if;
  return game||jsonb_build_object(
    'phase',d.phase,'result',outcome,'turn',d.turn,'first_actor',d.first_actor,
    'ta',d.ta,'tb',d.tb,'ia',d.ia,'ib',d.ib,'oa',d.oa,'ob',d.ob,
    'note',d.note,'events',seeker_arena.pvp_recent(d.events),'eventSeq',d.event_seq,'field',d.field);
end $$;

-- Explicit projection, including only Arena's already-public event frames.
-- The club service adds the challenge ID, safe display name and bracket flag.
create function hunter_clubs.cup_view(game jsonb)
returns jsonb language plpgsql immutable strict set search_path='' as $$
declare
  d seeker_arena.squad_rooms:=jsonb_populate_record(null::seeker_arena.squad_rooms,game);
  a jsonb:=d.ta->d.ia;
  b jsonb:=d.tb->d.ib;
begin
  return jsonb_build_object(
    'clubCup',true,'mode','casual','channel','club','phase',d.phase,'turn',d.turn,'seat','a',
    'name',a->'name','enemyName',b->'name','level',a->'level','enemyLevel',b->'level',
    'hp',a->'hp','enemyHp',b->'hp','maxHp',a->'maxHp','enemyMaxHp',b->'maxHp',
    'signal',a->'signal','enemySignal',b->'signal','condition',seeker_arena.pvp_condition(a,d.turn),
    'enemyCondition',seeker_arena.pvp_condition(b,d.turn),'overload',d.oa,'enemyOverload',d.ob,
    'events',d.events,'eventSeq',game->'eventSeq','field',d.field,'actions',hunter_clubs.cup_actions(d),
    'team',seeker_arena.squad_public(d.ta),'enemyTeam',seeker_arena.squad_public(d.tb),
    'active',d.ia,'enemyActive',d.ib,'replacement',d.phase='active' and (a->>'hp')::integer<=0,
    'enemyReplacement',false,'opponentLook',d.look_b,'locked',false,'note',d.note,
    'first',case when d.first_actor=d.a then 'you' when (game->>'eventSeq')::integer>0 then 'opponent' end,
    'result',game->'result');
end $$;

revoke all on function hunter_clubs.cup_collection(uuid,text,text[]),
  hunter_clubs.cup_roster(uuid,text),hunter_clubs.cup_team(uuid,text,jsonb),
  hunter_clubs.cup_public(jsonb),hunter_clubs.cup_start(jsonb,jsonb),hunter_clubs.cup_margin(jsonb),
  hunter_clubs.cup_actions(seeker_arena.squad_rooms),hunter_clubs.cup_turn(jsonb,text),hunter_clubs.cup_view(jsonb)
  from public,anon,authenticated,service_role;
commit;
