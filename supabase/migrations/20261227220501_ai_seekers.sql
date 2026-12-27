-- Permanent CPU opponents are roster entries, never users or cloud saves.
-- The integer is a stable identity for match history. Keep this ordering.
create function seeker_arena.ai_profile(i integer)
returns jsonb language plpgsql immutable set search_path='' as $$
declare
  names constant text[] := array[
    'Kairo','Elara','Nyx','Atlas','Orion','Mira','Rowan','Sora','Tobin','Lumi',
    'Niko','Vale','Zuri','Finn','Iris','Juno','Arlo','Maeve','Rhea','Hugo',
    'Nova','Tala','Asa','Lena','Theo','Petra','Cleo','Rio','Esme','Galen',
    'Kaia','Zane','Yuna','Dax','Opal','Enzo','Kira','Sol','Ayla','Ezra',
    'Aria','Jett','Tess','Kian','Ines','Bram','Mika','Wren','Remy','Eden',
    'Taro','Nia','Flint','Leona','Ren','Faye','Cyrus','Asha','Jasper','Sage',
    'Rina','Milo','Vera','Cato','Ada','Luca','Yara','Oren','Selene','Ash',
    'Amara','Reed','Emi','Ellis','Pia','Ravi','Noor','Lark','Ari','Skye',
    'Indigo','Neri','Pax','Tamsin','Omar','Dara','Ivo','Alba','Bryn','Max',
    'Sana','Leo','Freya','Dante','Maya','Koa','Lila','Eira','Silas','Zia'
  ];
  species constant text[] := array[
    'Emberfang','Prismwing','Mourveil','Steelarchon','Stormvex','Blazetail',
    'Infernodrake','Tideclaw','Riptalon','Abyssalord','Voltrix','Thundermaw',
    'Mossback','Briarhorn','Elderbloom','Terravex','Cragclaw','Tremormaw',
    'Frosthorn','Glacierfang','Frosttitan','Gravolith','Bouldrake','Monolithorn',
    'Zephyris','Gustrel','Tempestalon','Luminala','Solmystra','Ferravex',
    'Gearmantis','Virofang','Venomcoil','Scorpionyx','Psionyx','Nebuloom',
    'Astralume','Cindercub','Lavabastion','Volcanox','Cindergeist','Smokewraith',
    'Razorfinn','Coralith','Reefrazor','Aquavelle','Pearlora','Tidalume',
    'Lavathan','Krakenor','Oaklord','Thundoraptor'
  ];
  k integer;
  lead_index integer;
  rotation integer;
  choices jsonb;
begin
  if i is null or i not between 1 and 100 then
    raise exception 'Invalid AI Seeker.' using errcode='22023';
  end if;
  k:=i-1;
  lead_index:=k%52;
  -- Each of the 52 species leads once before we reuse a lead with a
  -- different style and different reserves. Only leads can be Mythical.
  rotation:=case when k<52 then 13 else 19 end;
  choices:=jsonb_build_object(
    'sex',k%2,'hair',(k/2)%6,'hairColor',(k/12+k)%6,'skinColor',(k/6)%6,
    'eyeColor',(k/5+k)%6,'jacket',(k/3+k)%6,'trousers',(k/7)%6,'boots',(k/4+k)%6,
    'headgear',(array['none','headband','goggles','cap','headset'])[1+(k/4+k)%5],
    'neck',case when k%3=0 then 'scarf' else 'none' end,
    'waist',case when k%4<2 then 'pouch' else 'none' end,
    'gloves',case when k%7<3 then 'fingerless' else 'none' end);
  return jsonb_build_object(
    'id',i,'name',names[i],
    'style',(array['Striker','Guardian','Disruptor','Tactician','All-rounder'])[1+k%5],
    'look',seeker_arena.command_look(jsonb_build_object('avatarV4',jsonb_build_object('version',1,'choices',choices))),
    'favourites',jsonb_build_array(species[1+lead_index],species[1+(lead_index+rotation)%48],
                                    species[1+(lead_index+rotation+16)%48]));
end $$;

create function seeker_arena.ai_squad(i integer,n integer)
returns jsonb language plpgsql stable set search_path='' as $$
declare
  profile jsonb:=seeker_arena.ai_profile(i);
  team jsonb:='[]';
  loadout jsonb;
  species_name text;
  fam text;
  code text;
  monster jsonb;
begin
  if n is null or n not between 1 and 3 then
    raise exception 'Invalid AI squad size.' using errcode='22023';
  end if;
  loadout:=case profile->>'style'
    when 'Striker' then '["physical","dash","energy","breaker"]'::jsonb
    when 'Guardian' then '["physical","spark","energy","breach"]'::jsonb
    when 'Disruptor' then '["physical","rush","energy","breach"]'::jsonb
    when 'Tactician' then '["physical","wave","energy","breaker"]'::jsonb
    else '["physical","slam","energy","breaker"]'::jsonb end;
  for pos in 0..n-1 loop
    species_name:=profile->'favourites'->>pos;
    select family into strict fam from private.wild_species_identity
      where rules_version='138.10.1'
        and species=case when species_name='Luminala' then 'Luminox' else species_name end;
    code:='AI-SEEKER-'||i||'-'||pos;
    monster:=jsonb_build_object('name',species_name,'familyId',fam,'barcode',code,'level',50,
      'rarity',case when fam like 'myth%' then 'Mythical' else 'Rare' end);
    team:=team||jsonb_build_array(seeker_arena.squad_snapshot(monster,
      jsonb_build_object('moves',jsonb_build_object(code,loadout)),'casual'));
  end loop;
  return seeker_arena.pvp_formation(team);
end $$;

-- Pick from exactly the actions offered to seat B. Never inspect seat A's
-- queued command, loadout, private stats or inventory. A free Overload is
-- applied by the caller with pvp_boost before requesting a turn action.
create function seeker_arena.ai_choice(d seeker_arena.squad_rooms,i integer,skill integer)
returns text language plpgsql immutable set search_path='' as $$
declare
  style text:=seeker_arena.ai_profile(i)->>'style';
  foes jsonb:=seeker_arena.squad_public(d.ta);
  e jsonb:=foes->d.ia;
  m jsonb:=d.tb->d.ib;
  hp numeric:=(m->>'hp')::numeric/(m->>'maxHp')::numeric;
  target_hp numeric:=(e->>'hp')::numeric/(e->>'maxHp')::numeric;
  signal integer:=(m->>'signal')::integer;
  charged boolean:=coalesce((d.oa->>'charge')::integer=100 and not (d.oa->>'used')::boolean,false);
  opening boolean:=d.turn%6=1 and hp>.66 and target_hp>.55;
  targets text[]:=array(select jsonb_array_elements_text(e->'elements'));
  action jsonb;
  move jsonb;
  reserve jsonb;
  affinity numeric;
  score numeric;
  best numeric;
  k text;
  choice text;
begin
  if skill is null or skill not between 1 and 5 then
    raise exception 'Invalid AI difficulty.' using errcode='22023';
  end if;
  for action in
    select value from jsonb_array_elements(
      seeker_arena.pvp_actions(d.tb,d.ib,foes,d.ia,'{}',d.ob,'casual',d.turn,d.field,'b'))
    where (value->>'available')::boolean
  loop
    k:=action->>'id';
    if k like 'Switch:%' then
      reserve:=d.tb->(split_part(k,':',2)::integer);
      affinity:=private.scanborn_type_factor(reserve#>>'{elements,0}',targets);
      -- Voluntary swaps cost a turn. Ignore them at low difficulty and
      -- avoid cycling even if the other Seeker keeps changing leads.
      if not coalesce((action->>'replacement')::boolean,false) and
         (skill<3 or d.turn%3<>1 or target_hp<.25 or affinity<=1
          or private.scanborn_type_factor(m#>>'{elements,0}',targets)>=1) then continue; end if;
      score:=35*affinity+25*(reserve->>'hp')::numeric/(reserve->>'maxHp')::numeric;
      if d.field#>>'{hazards,b}' is not null then score:=score-30; end if;
    elsif k like 'Overload:%' or k='Surge' then
      score:=case
        when k='Overload:reboot' and skill>=3 then 145
        when k='Overload:heal' and hp<=.6 then 140
        when k='Overload:firewall' and (charged or style='Guardian') then 130
        when k='Overload:amplify' and style='Striker' and signal>=35 then 125
        when k='Overload:disrupt' and style='Disruptor' then 120
        when k='Surge' then 110
        else 0 end;
    elsif k='Signature' then
      score:=case
        when m->>'familyId' in ('water','nature','mythwater','mythearth','tide')
          then case when hp<=.67 then 91 else 0 end
        when m->>'familyId'='cosmic' then case when hp<.85 and signal<35 then 65 else 0 end
        when m->>'familyId' in ('light','shadow') and hp>.85 then 22
        when m->>'familyId' in ('smoke','venom','mythelectric') and (e->>'signal')::integer>=35 then 82
        when m->>'familyId' in ('fire','reef','mythfire','ice') then 72
        else 55 end;
    elsif k='Role' then
      score:=case m->>'role'
        when 'support' then case when hp<.55 then 64 else 20 end
        when 'disruptor' then case when (e->>'signal')::integer>=35 then 80 else 37 end
        when 'attacker' then 58 else 5 end;
    elsif k='Guard' then
      score:=case when charged and skill>=3 and d.turn%2=1 then 80
                  when signal<15 then 57 when style='Guardian' and opening then 66 else 12 end;
    elsif k='Field:clear' then
      score:=case when d.field#>>'{hazards,b}' is not null and hp>.6 then 60 else 0 end;
    elsif k like 'Field:%' or k like 'Plan:%' then
      if not opening then continue; end if;
      score:=case when style='Tactician' and k like 'Field:weather:%' then 78
                  when style='Disruptor' and k like 'Field:trap:%' then 78
                  when style='Tactician' and k='Plan:focus' then 64
                  when style='Guardian' and k='Plan:brace' then 70
                  when style='Disruptor' and k='Plan:slow' then 62 else 14 end;
    else
      -- Expected attack value uses the same elemental/weather and accuracy
      -- previews as the player, with the energy bonus from the core rules.
      move:=seeker_arena.pvp_move(m,k);
      score:=35*(move->>'power')::numeric*(action->>'accuracy')::numeric/100
        *(1+(action->>'crit')::numeric/200)
        *case when (action->>'energy')::boolean then 1.625 else 1 end
        *case when skill>=2 then (action->>'factor')::numeric else 1 end;
      if signal<35 then score:=score+(action->>'gain')::integer*.45; end if;
      if style='Striker' then score:=score+8; end if;
      if skill>=3 and target_hp<=.12 and (move->>'priority')::integer>0 then
        score:=score+95;
      end if;
    end if;
    -- A room/turn seed makes retries reproducible. Beginners vary widely,
    -- while experienced opponents usually pick the best-scoring legal action.
    score:=score+(private.scanborn_discovery_hash(concat_ws('|',i,d.id,d.turn,k))%100)
                  *(array[.90,.58,.32,.14,.03])[skill];
    if best is null or score>best then best:=score;choice:=k;end if;
  end loop;
  return choice;
end $$;

revoke all on function seeker_arena.ai_profile(integer),
  seeker_arena.ai_squad(integer,integer),
  seeker_arena.ai_choice(seeker_arena.squad_rooms,integer,integer) from public,anon,authenticated,service_role;
