-- Founders admission uses the existing server catalogue and combat snapshots.
-- Directly stored attack values, equipment bonuses and client stats never set
-- combat values. A legacy cloud save does not prove how all XP/items were earned.
create function seeker_arena.founders_identity(u uuid,m jsonb,s jsonb)
returns void language plpgsql stable set search_path='' as $$
declare
  code text:=m->>'barcode';
  base_rarity text:=coalesce(m->>'originalRarity',m->>'rarity');
  fam text:=s->>'familyId';
  species_name text:=s->>'species';
  roll integer;
begin
  -- Temporary opponents, developer-mode collections and disposable practice
  -- partners cannot be brought into a rated match via an imported collection.
  if code ~ '^(DEV-|TEST-|AI-SEEKER-|BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS|ARENA-PRACTICE)'
     or (fam like 'myth%') is distinct from (m->>'rarity'='Mythical')
     or (fam like 'myth%' and code<>'MYTHICAL-'||fam and code not like 'GIFT-%')
     or (code like 'MYTHICAL-%' and (fam not like 'myth%' or code<>'MYTHICAL-'||fam))
     or (code like 'BREED-%' and code!~'^BREED-[0-9]+-[0-9]+$')
     or (code='FIRST-HUNT' and base_rarity<>'Common') then
    raise exception 'That Scanborn is not eligible for ranked play.' using errcode='22023';
  end if;

  -- Only hatched partners inherit a parent's gene. All other genetic
  -- traits must agree with the deterministic roll for this identity.
  if m ? 'geneticTrait' and code not like 'BREED-%' then
    roll:=(private.scanborn_discovery_hash(code||'|genetics')%100)::integer;
    if m->>'geneticTrait' is distinct from (case when roll<2 then 'Mutated'
        else (array['Fierce','Resilient','Gifted','Adaptable','Energetic'])[(roll-2)/20+1] end) then
      raise exception 'Invalid inherited trait.' using errcode='22023';
    end if;
  end if;

  -- Account-only features require the corresponding immutable receipt. These
  -- lookups run only for the relevant monsters, never when generating AI teams.
  if m ?| array['originalRarity','ascendedAt'] then
    if not exists (
      select from private.ascension_history h where h.user_id=u and h.barcode=code
        and h.family=fam and h.species=species_name and h.original_rarity=m->>'originalRarity'
        and h.to_rarity=m->>'rarity' and h.price=(
          select max(a.price) from private.ascension_history a where a.user_id=u and a.barcode=code)
    ) then raise exception 'Unverified Ascension.' using errcode='22023'; end if;
  end if;
  if m->'radiant'='true'::jsonb then
    if not exists (
      select from private.radiant_entitlements r where r.user_id=u and r.barcode=code
        and private.radiant_identity_matches(r,m)
    ) then raise exception 'Unverified Radiant form.' using errcode='22023'; end if;
  end if;
  if code like 'GIFT-%' then
    if not exists (
      select from scanborn_gifting.gifts g cross join lateral jsonb_array_elements(g.rewards) v
      where g.recipient_id=u and g.claimed_at is not null and v->>'type'='monster'
        and v->>'barcode'=code and v->>'familyId'=fam and v->>'rarity'=base_rarity
        and (v->>'level')::int<=(s->>'level')::int
        and (not (v ? 'species') or case when v->>'species'='Luminala' then 'Luminox' else v->>'species' end=species_name)
    ) then raise exception 'Unverified gift.' using errcode='22023'; end if;
  end if;

  -- Current scanner reward IDs encode the immutable family, form and original
  -- rarity. Guest imports can lack an account receipt but must match the roll.
  -- Keep historic physical barcodes and earlier First Hunt partners playable.
  if code ~ '^029977[0-9]{7}$' then
    roll:=(private.scanborn_discovery_hash(code||'rarity')%100)::integer;
    if private.scanborn_discovery_hash(code)%100 not between 10 and 49
       or private.scanborn_discovery_hash(code||'|rare-event-v132')%10000<86
       or not exists (
         select from private.wild_species_identity f where f.rules_version='138.10.1'
           and f.species=species_name and f.family=fam
           and f.family_index=private.scanborn_discovery_hash(code||'family')%16
           and f.form_index=private.scanborn_wild_fnv(code||':'||fam)%3
       ) or base_rarity<>(case when roll<50 then 'Common' when roll<80 then 'Uncommon'
                             when roll<94 then 'Rare' when roll<99 then 'Epic' else 'Legendary' end) then
      raise exception 'Scan identity mismatch.' using errcode='22023';
    end if;
  end if;
end $$;

create function seeker_arena.founders_validate(u uuid,ids jsonb,team jsonb,stock jsonb)
returns void language plpgsql stable set search_path='' as $$
declare
  saved jsonb;
  collection jsonb;
  inventory jsonb;
  ex jsonb;
  code text;
  m jsonb;
  s jsonb;
  points jsonb;
  gear_id text;
  gear jsonb;
  i integer;
begin
  select payload->'data' into saved from public.player_saves where user_id=u;
  collection:=(saved->>'monsterCollection')::jsonb;
  inventory:=coalesce((saved->>'monsterInventory')::jsonb,'{}');
  ex:=coalesce((saved->>'monsterDiscoveryExpansion')::jsonb,'{}');
  if jsonb_typeof(collection) is distinct from 'array' or jsonb_typeof(inventory)<>'object'
     or jsonb_typeof(ex)<>'object' or jsonb_typeof(coalesce(ex->'equipped','{}'))<>'object'
     or jsonb_typeof(coalesce(ex->'claims','{}'))<>'object' or jsonb_typeof(coalesce(ex->'moves','{}'))<>'object'
     or jsonb_typeof(ids) is distinct from 'array' then
    raise exception 'Reload your cloud collection before joining ranked play.' using errcode='22023';
  end if;
  -- Rebuild both from a single consistent snapshot. This also checks every
  -- selected ID, expedition, reservation, donation and distinct slot.
  if team is distinct from seeker_arena.pvp_formation(seeker_arena.squad_build(u,ids,'competitive'))
     or stock is distinct from seeker_arena.pvp_item_stock(u,'competitive')
     or exists (
       select from jsonb_each(inventory) where key in ('potion','battery','shield')
         and value is distinct from stock->key
     ) then
    raise exception 'Ranked squad or battle items changed. Reload and try again.' using errcode='22023';
  end if;
  for i in 0..jsonb_array_length(ids)-1 loop
    code:=ids->>i;
    s:=team->i;
    select value into m from jsonb_array_elements(collection) where value->>'barcode'=code;
    points:=coalesce(m->'statTraining','{}');
    if (select count(*) from jsonb_array_elements(collection) where value->>'barcode'=code)<>1
       or m->'barcode' is distinct from ids->i or length(btrim(code))=0
       or m->'level' is distinct from s->'level' or m->'rarity' is distinct from s->'rarity'
       or jsonb_typeof(coalesce(m->'radiant','false'))<>'boolean'
       or m ? 'geneticTrait' and m->'geneticTrait' is distinct from s->'trait'
       or m ? 'masteryWins' and m->'masteryWins' is distinct from to_jsonb(
          seeker_arena.safe_natural(m->'masteryWins',9007199254740991,null))
       or jsonb_typeof(points)<>'object' then
      raise exception 'Invalid ranked monster. Check your cloud collection.' using errcode='22023';
    end if;
    if exists (
      select from jsonb_each(points) where key not in ('hp','attack','defence','specialAttack','specialDefence','speed')
        or value is distinct from to_jsonb(seeker_arena.safe_natural(value,10,null))
    ) or (select sum(value::numeric) from jsonb_each(points))>30 then
      raise exception 'Invalid stat training for ranked play.' using errcode='22023';
    end if;
    if ex->'moves' ? code and (ex->'moves'->code) is distinct from s->'moves' then
      raise exception 'Select four legal moves for ranked play.' using errcode='22023';
    end if;
    gear_id:=ex->'equipped'->>code;
    if gear_id is not null then
      gear:=ex->'claims'->gear_id;
      if length(btrim(gear_id))=0 or jsonb_typeof(ex->'equipped'->code)<>'string'
         or (select count(*) from jsonb_each_text(ex->'equipped') where value=gear_id)<>1
         or gear->>'kind' is distinct from 'equipment' or coalesce(gear->'used','false')<>'false'::jsonb
         or s->>'gear' is null or gear->'gear' is distinct from s->'gear'
         or gear->'tier' is distinct from s->'gearTier' then
        raise exception 'Check for missing, reused or duplicate equipment.' using errcode='22023';
      end if;
    end if;
    perform seeker_arena.founders_identity(u,m,s);
  end loop;
end $$;

-- Match one roster member to each human slot. Use the same level, training
-- budget and gear tier, but allocate the points and choose gear for the AI's
-- own role. Never copy a player barcode, moves, genes or battle statistics.
create function seeker_arena.founders_squad(i integer,team jsonb,skill integer)
returns jsonb language plpgsql stable set search_path='' as $$
declare
  roster jsonb:=seeker_arena.ai_squad(i,jsonb_array_length(team));
  squad jsonb:='[]';
  candidate jsonb;
  human jsonb;
  monster jsonb;
  role_name text;
  code text;
  lvl integer;
  moves jsonb;
  gear text;
  ex jsonb;
  keys text[];
  points integer;
  training jsonb;
begin
  if skill is null or skill not between 1 and 5 then raise exception 'Invalid AI difficulty.' using errcode='22023'; end if;
  for pos in 0..jsonb_array_length(roster)-1 loop
    human:=team->pos;
    candidate:=roster->pos;
    role_name:=candidate->>'role';
    code:=candidate->>'barcode';
    lvl:=(human->>'level')::int;
    keys:=case role_name when 'attacker' then array['attack','speed','specialAttack']
        when 'tank' then array['hp','defence','specialDefence']
        when 'support' then array['specialAttack','hp','speed']
        else array['speed','attack','specialDefence'] end;
    select coalesce(sum(value::int),0) into points from jsonb_each(human->'statTraining');
    training:=jsonb_build_object(keys[1],least(10,points),keys[2],least(10,greatest(0,points-10)),
                                 keys[3],greatest(0,points-20));
    monster:=jsonb_build_object('name',candidate->>'name','familyId',candidate->>'familyId','barcode',code,
      'level',lvl,'statTraining',training,'rarity',case when candidate->>'rarity'='Mythical' then 'Mythical'
        when human->>'rarity'='Mythical' then 'Legendary' else human->>'rarity' end);
    -- Keep a legal four-move selection before and after each unlock.
    moves:=candidate->'moves';
    if lvl>=80 and skill>=4 and role_name in ('attacker','tank') then
      moves:=jsonb_set(moves,'{3}','"crash"');
    elsif lvl>=60 and skill>=3 and role_name in ('support','disruptor') then
      moves:=jsonb_set(moves,'{3}','"burst"');
    end if;
    if not private.scanborn_valid_move_loadout(candidate->>'species',lvl,moves) then
      moves:='["physical","slam","energy","breaker"]';
    end if;
    ex:=jsonb_build_object('moves',jsonb_build_object(code,moves));
    if human->>'gearTier' is not null then
      gear:=case role_name when 'attacker' then 'fang' when 'tank' then 'armour'
        when 'support' then 'amulet' else 'amplifier' end;
      ex:=ex||jsonb_build_object('equipped',jsonb_build_object(code,code),
        'claims',jsonb_build_object(code,jsonb_build_object('kind','equipment','gear',gear,'tier',human->'gearTier')));
    end if;
    squad:=squad||jsonb_build_array(seeker_arena.squad_snapshot(monster,ex,'competitive'));
  end loop;
  return seeker_arena.pvp_formation(squad);
end $$;

-- The existing policy scores attacks, scanner commands, fields, tactics
-- and switches. Use the same public opponent view for ranked item decisions.
-- Space consumables out so a deep inventory cannot stall every turn.
create function seeker_arena.founders_choice(d seeker_arena.squad_rooms,i integer,skill integer)
returns text language plpgsql immutable set search_path='' as $$
declare
  normal text:=seeker_arena.ai_choice(d,i,skill);
  foe jsonb:=seeker_arena.squad_public(d.ta);
  self jsonb:=d.tb->d.ib;
  hp numeric:=(self->>'hp')::numeric/(self->>'maxHp')::numeric;
  target numeric:=(foe->d.ia->>'hp')::numeric/(foe->d.ia->>'maxHp')::numeric;
  item text;
begin
  if normal is null or normal like 'Overload:%' or normal in ('Surge','Signature')
     or normal like 'Switch:%' or d.turn%3<>1 or target<=.16 then return normal; end if;
  select a->>'id' into item from jsonb_array_elements(
    seeker_arena.pvp_actions(d.tb,d.ib,foe,d.ia,d.items_b,d.ob,'competitive',d.turn,d.field,'b')
  ) a where a->>'group'='items' and (a->>'available')::boolean and (
    (a->>'id'='Item:potion' and hp<.30+skill*.04)
    or (a->>'id'='Item:battery' and (self->>'signal')::int<15 and skill>=2)
    or (a->>'id'='Item:shield' and skill>=3 and not coalesce((self->>'guard')::boolean,false)
        and ((d.oa->>'charge')::int>=85 or (foe->d.ia->>'signal')::int>=70))
  ) order by case a->>'id' when 'Item:potion' then 0 when 'Item:shield' then 1 else 2 end limit 1;
  return coalesce(item,normal);
end $$;

revoke all on function seeker_arena.founders_identity(uuid,jsonb,jsonb),
  seeker_arena.founders_validate(uuid,jsonb,jsonb,jsonb),
  seeker_arena.founders_squad(integer,jsonb,integer),
  seeker_arena.founders_choice(seeker_arena.squad_rooms,integer,integer)
  from public,anon,authenticated,service_role;
