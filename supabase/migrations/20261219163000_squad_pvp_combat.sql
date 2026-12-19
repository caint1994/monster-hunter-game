-- Extend the isolated squad PvP protocol with the trusted Scanborn 138.10.1
-- combat catalogue. This draft migration does NOT modify cloud saves.
alter table seeker_arena.squad_rooms add column items_a jsonb not null default '{}',
  add column items_b jsonb not null default '{}',
  add column oa jsonb not null default '{"charge":0,"used":false}',
  add column ob jsonb not null default '{"charge":0,"used":false}',
  add column events jsonb not null default '[]',
  add column field jsonb not null default '{"hazards":{}}',
  add column event_seq integer not null default 0,
  add column rated boolean not null default false;

-- Beta launch safeguard: full-build Competitive is playable without trusted
-- Elo or rewards. Only a reviewed server-side migration/admin may enable
-- ranking after authoritative progression and inventory are available.
create table seeker_arena.squad_ranked_rollout (
  singleton boolean primary key default true check(singleton),
  enabled boolean not null default false
);
insert into seeker_arena.squad_ranked_rollout(singleton,enabled) values(true,false);
alter table seeker_arena.squad_ranked_rollout enable row level security;
revoke all on seeker_arena.squad_ranked_rollout from public,anon,authenticated;

create function seeker_arena.pvp_gear(m jsonb, kind text)
returns double precision language sql immutable set search_path='' as $$
 select case when m->>'gear'=kind then private.scanborn_gear_bonus(kind,(m->>'gearTier')::integer)/100.0 else 0 end
$$;

create or replace function seeker_arena.squad_snapshot(monster jsonb, expansion jsonb, mode text)
returns jsonb language plpgsql stable set search_path='' as $$
declare
  aliases constant jsonb := '{"Voltbit":"Voltrix","Sparkstrike":"Stormvex","Thornhorn":"Briarhorn","Burrowbit":"Terravex","Pebblit":"Gravolith","Cragroller":"Bouldrake","Zephylet":"Zephyris","Glimoth":"Luminala","Luminox":"Luminala","Sunweaver":"Solmystra","Rivetick":"Ferravex","Nibblisk":"Virofang","Orblet":"Psionyx","Sootling":"Cindergeist","Ashveil":"Mourveil","Finbit":"Razorfinn","Coralblade":"Coralith","Bubblefin":"Aquavelle","Pearlfin":"Pearlora"}';
  s jsonb; n text; lvl integer;
begin
  if mode not in ('casual','competitive') then raise exception 'Invalid combat format.';end if;
  lvl:=case when mode='casual' then 50 else greatest(1,least(100,seeker_arena.safe_natural(monster->'level',100,1))) end;
  n:=coalesce(aliases->>(monster->>'name'),monster->>'name');
  monster:=monster||jsonb_build_object('name',n,'level',lvl,'rarity',coalesce(monster->>'rarity','Common'));
  if mode='casual' then expansion:=expansion-'equipped'-'claims';end if;
  s:=private.scanborn_wild_combat_snapshot(monster,expansion,'138.10.1',false);
  return s||jsonb_build_object('name',n,'maxHp',s->'maxHP','hp',s->'maxHP',
    'signal',private.scanborn_opening_signal(false,false,s->>'trait',case when s->>'gear'='amplifier' then (s->>'gearTier')::integer end),
    'stages','{}'::jsonb,'guard',false,'shield',false,'signatureUsed',false,'survivalUsed',false,'tacticalUsed',false);
end $$;

-- Starting bonuses apply symmetrically to both squads.
create function seeker_arena.pvp_formation(team jsonb)
returns jsonb language plpgsql immutable set search_path='' as $$
declare different_types integer; different_roles integer; n integer; m jsonb; result jsonb:='[]'; factor numeric; hp integer;
begin
 n:=jsonb_array_length(team);
 select count(distinct x#>>'{elements,0}'),count(distinct x->>'role') into different_types,different_roles from jsonb_array_elements(team) x;
 factor:=case when n=3 and different_types=3 and different_roles=3 then 1.07 when n=3 and (different_types=3 or different_roles=3) then 1.05 else 1 end;
 for m in select jsonb_array_elements(team) loop
  hp:=ceil((m->>'maxHp')::integer*factor);
  m:=m||jsonb_build_object('maxHP',hp,'maxHp',hp,'hp',hp,'signal',private.scanborn_opening_signal(n=3 and different_types=1,n=3 and different_roles=1,m->>'trait',case when m->>'gear'='amplifier' then (m->>'gearTier')::integer end));
  result:=result||jsonb_build_array(m);
 end loop;
 return result;
end $$;

-- These are battle-local copies of legitimately saved item stock. They are
-- consumed once per match, never written back to the cloud save in this draft.
create function seeker_arena.pvp_item_stock(u uuid, mode text)
returns jsonb language plpgsql stable set search_path='' as $$
declare inv jsonb; result jsonb:='{}'; k text;
begin
 if mode='casual' then return '{"potion":0,"battery":0,"shield":0}';end if;
 select (payload#>>'{data,monsterInventory}')::jsonb into inv from public.player_saves where user_id=u;
 foreach k in array array['potion','battery','shield'] loop
  result:=result||jsonb_build_object(k,seeker_arena.safe_natural(inv->k,9999,0));
 end loop;
 return result;
end $$;

create function seeker_arena.pvp_condition(m jsonb,t integer)
returns text language sql immutable set search_path='' as $$
 select case when coalesce((m#>>'{condition,remaining}')::integer,0)>0 or (m#>>'{condition,expiresOn}')::integer=t then m#>>'{condition,kind}' end
$$;
create function seeker_arena.pvp_stage(m jsonb, stat text, delta integer)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_set(m,array['stages',stat],to_jsonb(greatest(-3,least(3,coalesce((m#>>array['stages',stat])::integer,0)+delta))))
$$;
create function seeker_arena.pvp_heal(m jsonb, amount integer)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_set(m,'{hp}',to_jsonb(least((m->>'maxHp')::integer,(m->>'hp')::integer+greatest(0,amount))))
$$;
create function seeker_arena.pvp_signal(m jsonb, amount integer)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_set(m,'{signal}',to_jsonb(greatest(0,least(100,(m->>'signal')::integer+amount))))
$$;
create function seeker_arena.pvp_charge(m jsonb,amount integer)
returns jsonb language sql immutable set search_path='' as $$
 select case when coalesce((m->>'used')::boolean,false) then m else jsonb_set(m,'{charge}',to_jsonb(least(100,coalesce((m->>'charge')::integer,0)+amount))) end
$$;
create function seeker_arena.pvp_passive(m jsonb,t integer)
returns text language sql immutable set search_path='' as $$
 select case when coalesce((m->>'disruptedUntil')::integer,0)>t then null else m->>'passive' end
$$;
create function seeker_arena.pvp_speed(m jsonb,t integer)
returns integer language sql immutable set search_path='' as $$
 select greatest(1,floor((m#>>'{stats,speed}')::double precision*
 private.scanborn_solo_factor_rarity(m->>'barcode','speed',seeker_arena.pvp_passive(m,t),(m->>'hp')::integer,(m->>'maxHp')::integer,false,m->>'rarity')*
 private.scanborn_stage_factor(coalesce((m#>>'{stages,speed}')::integer,0))*
 case when seeker_arena.pvp_condition(m,t)='paralysis' then .5 else 1 end+.5)::integer)
$$;
create function seeker_arena.pvp_signature_name(f text)
returns text language sql immutable set search_path='' as $$
 select ('{"fire":"Inferno Burst","water":"Healing Wave","electric":"Lightning Surge","nature":"Nature’s Guard","shadow":"Soul Drain","ice":"Frozen Fang","stone":"Fortress Slam","wind":"Cyclone Feint","light":"Solar Flare","metal":"Magnetic Break","venom":"Toxic Sting","cosmic":"Starfall Shift","magma":"Volcanic Guard","smoke":"Ash Lock","reef":"Coral Rush","tide":"Pearl Renewal","mythfire":"Solar Cataclysm","mythwater":"Ocean Aegis","mythearth":"Ancient Renewal","mythelectric":"Storm Silence"}'::jsonb)->>f
$$;
-- Match-local field state shares the same eight weathers and four hazards as solo combat.
create function seeker_arena.pvp_weather(key text)
returns jsonb language sql immutable set search_path='' as $$
 select ('{"heat":{"name":"Intense Heat","up":["fire"],"down":["water"]},"rain":{"name":"Heavy Rain","up":["water"],"down":["fire"]},"snow":{"name":"Blizzard","up":["frost","wind"],"down":["leaf"]},"sand":{"name":"Sandstorm","up":["earth","metal"],"down":["wind"]},"storm":{"name":"Thunderstorm","up":["electric"],"down":["metal"]},"growth":{"name":"Overgrowth","up":["leaf","toxic"],"down":["earth"]},"eclipse":{"name":"Eclipse","up":["shadow","undead"],"down":["light"]},"dawn":{"name":"Radiant Dawn","up":["light","psychic"],"down":["shadow"]}}'::jsonb)->key
$$;
create function seeker_arena.pvp_weather_factor(field jsonb,t integer,typ text)
returns numeric language sql immutable set search_path='' as $$
 select case when coalesce((field#>>'{weather,until}')::integer,0)<t then 1
 when seeker_arena.pvp_weather(field#>>'{weather,key}')->'up' ? typ then 1.25
 when seeker_arena.pvp_weather(field#>>'{weather,key}')->'down' ? typ then .75 else 1 end
$$;
create function seeker_arena.pvp_hazard_name(key text)
returns text language sql immutable set search_path='' as $$
 select ('{"shards":"Shard Field","mist":"Toxic Mist","gravity":"Gravity Trap","mine":"Signal Mine"}'::jsonb)->>key
$$;
create function seeker_arena.pvp_hazard(m jsonb, key text,t integer)
returns jsonb language plpgsql immutable set search_path='' as $$
begin
 case key when 'shards' then m:=jsonb_set(m,'{hp}',to_jsonb(greatest(1,(m->>'hp')::integer-ceil((m->>'maxHp')::integer*.12)::integer)));
 when 'mine' then m:=seeker_arena.pvp_signal(m,-25);
 when 'gravity' then m:=seeker_arena.pvp_stage(m,'speed',-1);
 when 'mist' then if seeker_arena.pvp_condition(m,t) is null then m:=m||'{"condition":{"kind":"poison","remaining":3,"lastTurn":-1}}';end if;
 else null;end case;
 return m;
end $$;

create function seeker_arena.pvp_move(m jsonb,k text)
returns jsonb language plpgsql immutable set search_path='' as $$
declare v jsonb; surge jsonb;
begin
 if k like 'Field:weather:%' then return jsonb_build_object('name',seeker_arena.pvp_weather(split_part(k,':',3))->>'name','cost',20,'priority',2);end if;
 if k like 'Field:trap:%' then return jsonb_build_object('name',seeker_arena.pvp_hazard_name(split_part(k,':',3)),'cost',15,'priority',2);end if;
 if k='Field:clear' then return '{"name":"Clear field","cost":10,"priority":2}';end if;
 if k='Guard' then return '{"name":"Guard","priority":3,"gain":30}';end if;
 if k='Role' then return jsonb_build_object('name',case m->>'role' when 'attacker' then 'Power Strike' when 'tank' then 'Fortify' when 'support' then 'Team Heal' else 'Signal Jam' end,'cost',40,'priority',case when m->>'role' in ('tank','support') then 2 else 0 end);end if;
 if k='Signature' then return jsonb_build_object('name',seeker_arena.pvp_signature_name(m->>'familyId'),'priority',0);end if;
 if k='Surge' then return private.scanborn_surge_move(m->>'name');end if;
 if k like 'Overload:%' then return jsonb_build_object('name',case split_part(k,':',2) when 'amplify' then 'Amplify' when 'firewall' then 'Firewall' when 'heal' then 'Reconstruct' when 'reboot' then 'Reboot' else 'Disrupt' end,'priority',2);end if;
 if k like 'Switch:%' then return '{"name":"Switch","priority":4}';end if;
 if k like 'Item:%' then return jsonb_build_object('name',case split_part(k,':',2) when 'potion' then 'Healing Potion' when 'battery' then 'Signal Battery' else 'Shield Capsule' end,'priority',3);end if;
 if k like 'Plan:%' then return jsonb_build_object('name',case split_part(k,':',2) when 'focus' then 'Focus' when 'brace' then 'Brace' when 'haste' then 'Accelerate' when 'expose' then 'Expose' else 'Slow' end,'cost',15,'priority',2);end if;
 v:=private.scanborn_tactical_move(m->>'name',k);
 if v is not null and k in ('physical','energy') then v:=v||jsonb_build_object('name',private.scanborn_core_move(m->>'familyId',(m->>'formIndex')::integer,k='energy')->>'name');end if;
 return v;
end $$;

-- This is the sole list of admissible actions. Both clients receive their own
-- list; the database checks it again under the room lock before accepting a move.
create function seeker_arena.pvp_actions(team jsonb, idx integer, enemy jsonb, ei integer, items jsonb, meter jsonb, mode text, t integer, field jsonb default '{"hazards":{}}', seat text default 'a')
returns jsonb language plpgsql immutable set search_path='' as $$
declare m jsonb:=team->idx; e jsonb:=enemy->ei; k text; v jsonb; out jsonb:='[]'; allowed boolean; i integer; cost integer; other text:=case when seat='a' then 'b' else 'a' end; rule jsonb; target jsonb;
begin
 if m is null or e is null then return out;end if;
 if (m->>'hp')::integer<=0 then
   for i in 0..jsonb_array_length(team)-1 loop
    if (team->i->>'hp')::integer>0 then out:=out||jsonb_build_array(jsonb_build_object('id','Switch:'||i,'name','Send out '||(team->i->>'name'),'cost',0,'available',true,'group','switch','replacement',true));end if;
   end loop;
   return out;
 end if;
 if (e->>'hp')::integer<=0 then return out;end if;
 for k in select jsonb_array_elements_text(m->'moves'||'["jab","Guard","Role","Signature","Surge","Overload:amplify","Overload:firewall","Overload:heal","Overload:reboot","Overload:disrupt","Plan:focus","Plan:brace","Plan:haste","Plan:expose","Plan:slow"]'::jsonb) loop
  v:=seeker_arena.pvp_move(m,k);if v is null then continue;end if;
  cost:=coalesce((v->>'cost')::integer,0);
  allowed:=(m->>'signal')::integer>=cost;
  if k like 'Plan:%' then
    target:=case when k in ('Plan:expose','Plan:slow') then e else m end;
    allowed:=allowed and case when k in ('Plan:expose','Plan:slow') then coalesce((target#>>array['stages',case when k='Plan:expose' then 'defence' else 'speed' end])::integer,0)>-3
      else coalesce((target#>>array['stages',case k when 'Plan:focus' then 'attack' when 'Plan:brace' then 'defence' else 'speed' end])::integer,0)<3 end;
  end if;
  if k='Role' and m->>'role'='support' then allowed:=allowed and exists(select 1 from jsonb_array_elements(team) x where (x->>'hp')::integer>0 and (x->>'hp')::integer<(x->>'maxHp')::integer);end if;
  if k='Signature' then allowed:=allowed and (m->>'level')::integer>=50 and not (m->>'signatureUsed')::boolean and coalesce(seeker_arena.pvp_condition(m,t),'')<>'signal jam' and (m->>'familyId'<>'water' or (m->>'hp')::integer<(m->>'maxHp')::integer);end if;
  if k='Surge' or k like 'Overload:%' then allowed:=allowed and coalesce((meter->>'charge')::integer,0)=100 and not coalesce((meter->>'used')::boolean,false);end if;
  if k='Overload:heal' then allowed:=allowed and (m->>'hp')::integer<(m->>'maxHp')::integer;end if;
  if k='Overload:reboot' then allowed:=allowed and (seeker_arena.pvp_condition(m,t) is not null or exists(select 1 from jsonb_each_text(m->'stages') j where value::integer<0));end if;
  if k='Overload:disrupt' then allowed:=allowed and seeker_arena.pvp_passive(e,t) is not null;end if;
  out:=out||jsonb_build_array(jsonb_build_object('id',k,'name',v->>'name','cost',cost,'gain',coalesce((v->>'gain')::integer,0),'accuracy',case when v?'accuracy' then greatest(0,least(100,(v->>'accuracy')::integer+round(100*seeker_arena.pvp_gear(m,'lens'))-case when seeker_arena.pvp_condition(m,t)='blindness' then 20 else 0 end)) end,'crit',case when v?'crit' then least(100,(v->>'crit')::integer+round(100*seeker_arena.pvp_gear(m,'scope'))) end,'factor',case when v?'accuracy' and not coalesce((v->>'pierce')::boolean,false) then private.scanborn_type_factor(coalesce(case when (v->>'energy')::boolean then m#>>'{elements,1}' end,m#>>'{elements,0}'),array(select jsonb_array_elements_text(e->'elements')))*seeker_arena.pvp_weather_factor(field,t,coalesce(case when (v->>'energy')::boolean then m#>>'{elements,1}' end,m#>>'{elements,0}')) else 1 end,'pierce',coalesce((v->>'pierce')::boolean,false),'energy',coalesce((v->>'energy')::boolean,false),'available',allowed,'group',case when k='Surge' or k like 'Overload:%' then 'overload' when k like 'Plan:%' or k='jab' then 'tactics' else 'moves' end));
 end loop;
 for i in 0..jsonb_array_length(team)-1 loop
  if i<>idx and (team->i->>'hp')::integer>0 then out:=out||jsonb_build_array(jsonb_build_object('id','Switch:'||i,'name','Switch to '||(team->i->>'name'),'cost',0,'available',coalesce(seeker_arena.pvp_condition(m,t),'')<>'rooted','group','switch'));end if;
 end loop;
 foreach k in array array['heat','rain','snow','sand','storm','growth','eclipse','dawn'] loop
  rule:=seeker_arena.pvp_weather(k);
  if exists(select 1 from jsonb_array_elements_text(m->'elements') x where rule->'up' ? x) then
    allowed:=(m->>'signal')::integer>=20 and not (coalesce((field#>>'{weather,until}')::integer,0)>=t and field#>>'{weather,key}'=k);
    out:=out||jsonb_build_array(jsonb_build_object('id','Field:weather:'||k,'name',rule->>'name','cost',20,'available',allowed,'group','field'));
  end if;
 end loop;
 foreach k in array array['shards','mist','gravity','mine'] loop
  allowed:=(m->>'signal')::integer>=15 and field#>>array['hazards',other] is null and exists(select 1 from jsonb_array_elements(enemy) with ordinality x(v,i) where x.i<>ei+1 and (x.v->>'hp')::integer>0);
  out:=out||jsonb_build_array(jsonb_build_object('id','Field:trap:'||k,'name',seeker_arena.pvp_hazard_name(k),'cost',15,'available',allowed,'group','field'));
 end loop;
 out:=out||jsonb_build_array(jsonb_build_object('id','Field:clear','name','Clear field','cost',10,'available',(m->>'signal')::integer>=10 and (coalesce((field#>>'{weather,until}')::integer,0)>=t or field#>>array['hazards',seat] is not null),'group','field'));
 if mode='competitive' then
  foreach k in array array['potion','battery','shield'] loop
   v:=seeker_arena.pvp_move(m,'Item:'||k);
   allowed:=coalesce((items->>k)::integer,0)>0 and (k<>'potion' or (m->>'hp')::integer<(m->>'maxHp')::integer) and (k<>'battery' or (m->>'signal')::integer<100);
   out:=out||jsonb_build_array(jsonb_build_object('id','Item:'||k,'name',v->>'name','count',coalesce((items->>k)::integer,0),'cost',0,'available',allowed,'group','items'));
  end loop;
 end if;
 return out;
end $$;

create function seeker_arena.pvp_raw(m jsonb,e jsonb,v jsonb,t integer,standard boolean,elemental boolean,field jsonb default '{}')
returns integer language plpgsql immutable set search_path='' as $$
declare typed boolean:=coalesce((v->>'energy')::boolean,false); pierce boolean:=coalesce((v->>'pierce')::boolean,false);
 atk text:=case when typed then 'specialAttack' else 'attack' end; def text:=case when typed then 'specialDefence' else 'defence' end;
 power double precision:=(v->>'power')::double precision; affinity double precision:=1; targets text[]; typ text; raw integer; traits double precision; ap text; ep text;
begin
 if elemental and not pierce then
  typ:=coalesce(case when typed then m#>>'{elements,1}' end,m#>>'{elements,0}');
  select array_agg(value order by ordinality) into targets from jsonb_array_elements_text(e->'elements') with ordinality x;
  affinity:=private.scanborn_type_factor(typ,targets)*seeker_arena.pvp_weather_factor(field,t,typ);
 end if;
 ap:=seeker_arena.pvp_passive(m,t);ep:=seeker_arena.pvp_passive(e,t);
 traits:=private.scanborn_solo_factor_rarity(m->>'barcode',atk,ap,(m->>'hp')::integer,(m->>'maxHp')::integer,false,m->>'rarity')/
 private.scanborn_solo_factor_rarity(e->>'barcode',def,ep,(e->>'hp')::integer,(e->>'maxHp')::integer,false,e->>'rarity')*
 private.scanborn_passive_damage_factor(ap,ep,typed,elemental,(m->>'hp')::integer,(m->>'maxHp')::integer);
 raw:=private.scanborn_move_damage((m->>'level')::integer,case when standard and not pierce then private.scanborn_standard_move_multiplier(m->>'familyId',(m->>'formIndex')::integer,m->>'species',(m->>'level')::integer,typed) else power end,
 (m#>>array['stats',atk])::double precision,(e#>>array['stats',def])::double precision,typed,pierce,affinity,m->>'role',e->>'role',
 seeker_arena.pvp_gear(m,'fang'),seeker_arena.pvp_gear(e,'armour'),
 case when m->>'trait' in ('Fierce','Mutated') then .05 when m->>'trait'='Adaptable' then .03 else 0 end,
 case when e->>'trait' in ('Resilient','Mutated') then .05 when e->>'trait'='Adaptable' then .03 else 0 end,
 seeker_arena.pvp_gear(m,'charm'),coalesce((m#>>'{stages,attack}')::integer,0),coalesce((e#>>'{stages,defence}')::integer,0),
 seeker_arena.pvp_condition(m,t),seeker_arena.pvp_condition(e,t),traits);
 return case when standard and not pierce then greatest(1,floor(raw*power+.5)::integer) else raw end;
end $$;

create function seeker_arena.pvp_act(team jsonb,idx integer,enemy jsonb,ei integer,items jsonb,meter jsonb,enemy_meter jsonb,mode text,t integer,k text,field jsonb default '{"hazards":{}}',seat text default 'a')
returns jsonb language plpgsql volatile set search_path='' as $$
declare m jsonb:=team->idx; e jsonb:=enemy->ei; v jsonb:=seeker_arena.pvp_move(m,k); note text:=''; dmg integer:=0;
 c jsonb; hit boolean:=true; crit boolean:=false; pierce boolean:=false; physical boolean:=true; standard boolean:=false; elemental boolean:=false;
 cost integer; gain integer:=0; raw integer:=0; action_allowed boolean; performed boolean:=false; targeted boolean:=false; amplified boolean:=false; firewall_blocked boolean:=false; sig boolean:=false; surge boolean:=false; effect text; f text:=m->>'familyId';
 name text:=v->>'name'; plan text; other text:=case when seat='a' then 'b' else 'a' end; trap text; original_idx integer:=idx; target integer; i integer; cond text; survive jsonb; type_effect text;
begin
 -- A slower action can become invalid (Signal drained, rooted, or a status
 -- applied). It is not charged if the action never becomes executable.
 if (m->>'hp')::integer<=0 or (e->>'hp')::integer<=0 then note:='Knockout prevented the action.';
 else
  physical:=coalesce(not (v->>'energy')::boolean,true) and (k in ('physical','slam','breaker','jab','spark','cleave','dash','breach','crash','Surge','Signature') or k='Role' and m->>'role' in ('attacker','disruptor'));
  c:=private.scanborn_condition_turn(m->'condition',t,(m->>'hp')::integer,(m->>'maxHp')::integer,physical,random());
  m:=m||jsonb_build_object('hp',c->'hp','condition',c->'condition');
  team:=jsonb_set(team,array[idx::text],m);
  select exists(select 1 from jsonb_array_elements(seeker_arena.pvp_actions(team,idx,enemy,ei,items,meter,mode,t,field,seat)) x where x->>'id'=k and (x->>'available')::boolean) into action_allowed;
  if (c->>'skip')::boolean then note:=(m->>'name')||' could not act ('||coalesce(c#>>'{condition,kind}','condition')||').';
  elsif not action_allowed then note:=(m->>'name')||' could not use '||coalesce(name,k)||'.';
  else
   performed:=true;cost:=coalesce((v->>'cost')::integer,0);
   m:=seeker_arena.pvp_signal(m,-cost);
   note:=(m->>'name')||' used '||name||'.';
   if k like 'Switch:%' then
    team:=jsonb_set(team,array[idx::text],m||'{"stages":{},"guard":false,"shield":false}');
    idx:=split_part(k,':',2)::integer;
    m:=team->idx;note:=(m->>'name')||' switched in.';
    trap:=field#>>array['hazards',seat];
    if trap is not null then m:=seeker_arena.pvp_hazard(m,trap,t);field:=field#-array['hazards',seat];note:=note||' '||seeker_arena.pvp_hazard_name(trap)||' triggered.';end if;
    if seeker_arena.pvp_passive(m,t)='chill' and not coalesce((m->>'entered')::boolean,false) then e:=seeker_arena.pvp_stage(e,'speed',-1);m:=m||'{"entered":true}';end if;
   elsif k like 'Field:%' then
    if k like 'Field:weather:%' then field:=jsonb_set(field,'{weather}',jsonb_build_object('key',split_part(k,':',3),'until',t+4));
    elsif k like 'Field:trap:%' then field:=jsonb_set(field,array['hazards',other],to_jsonb(split_part(k,':',3)));
    else field:=(field-'weather')#-array['hazards',seat];end if;
   elsif k='Guard' then m:=seeker_arena.pvp_signal(m,30)||'{"guard":true}';
   elsif k like 'Item:%' then
    plan:=split_part(k,':',2);
    items:=jsonb_set(items,array[plan],to_jsonb((items->>plan)::integer-1));
    if plan='potion' then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.30)::integer);
    elsif plan='battery' then m:=seeker_arena.pvp_signal(m,35);
    else m:=m||'{"guard":true,"shield":true}';end if;
   elsif k like 'Plan:%' then
    plan:=split_part(k,':',2);
    if plan='focus' then m:=seeker_arena.pvp_stage(m,'attack',1);
    elsif plan='brace' then m:=seeker_arena.pvp_stage(m,'defence',1);
    elsif plan='haste' then m:=seeker_arena.pvp_stage(m,'speed',1);
    elsif plan='expose' then e:=seeker_arena.pvp_stage(e,'defence',-1);
    else e:=seeker_arena.pvp_stage(e,'speed',-1);end if;
   elsif k like 'Overload:%' then
    meter:=meter||'{"charge":0,"used":true}';plan:=split_part(k,':',2);
    if plan='amplify' then meter:=meter||'{"amplify":true}';
    elsif plan='firewall' then meter:=meter||'{"firewall":true}';
    elsif plan='heal' then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.4)::integer);
    elsif plan='reboot' then
     m:=m-'condition';for effect in select key from jsonb_each_text(m->'stages') where value::integer<0 loop m:=jsonb_set(m,array['stages',effect],'0');end loop;
    else e:=e||jsonb_build_object('disruptedUntil',t+3);end if;
   elsif k='Role' then
    if m->>'role'='tank' then m:=seeker_arena.pvp_signal(m,15)||'{"guard":true}';
    elsif m->>'role'='support' then
     for i in 0..jsonb_array_length(team)-1 loop
      if i=idx then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*(.15+seeker_arena.pvp_gear(m,'amulet')))::integer);
      elsif (team->i->>'hp')::integer>0 then team:=jsonb_set(team,array[i::text],seeker_arena.pvp_heal(team->i,ceil((team->i->>'maxHp')::integer*(.15+seeker_arena.pvp_gear(m,'amulet')))::integer));end if;
     end loop;
    else
     raw:=seeker_arena.pvp_raw(m,e,jsonb_build_object('power',case when m->>'role'='attacker' then 1 else .85 end),t,false,false);
     if m->>'role'='attacker' then raw:=ceil(raw*1.45);else
      e:=seeker_arena.pvp_signal(e,-35-round(100*seeker_arena.pvp_gear(m,'orb'))::integer);
      if seeker_arena.pvp_condition(e,t) is null then e:=e||'{"condition":{"kind":"signal jam","remaining":2,"lastTurn":-1}}';end if;
     end if;
    end if;
   elsif k='Signature' then
    sig:=true;m:=m||'{"signatureUsed":true}';
    raw:=seeker_arena.pvp_raw(m,e,'{"power":1}',t,false,false);
    case f
     when 'fire' then raw:=ceil(raw*1.7);
     when 'water' then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.35)::integer);raw:=0;
     when 'electric' then raw:=least(ceil((e->>'maxHp')::integer*.30),greatest(1,round((m#>>'{stats,attack}')::numeric*1.02)));
     when 'nature' then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.20)::integer)||'{"guard":true}';raw:=0;
     when 'shadow' then m:=seeker_arena.pvp_heal(m,ceil(least(raw,(e->>'hp')::integer)*.5)::integer);
     when 'ice' then raw:=greatest(1,ceil(raw*.9));e:=e||jsonb_build_object('skipTurn',t);
     when 'stone' then raw:=ceil(raw*1.15);m:=m||'{"guard":true}';
     when 'wind' then raw:=ceil(raw*1.1);m:=seeker_arena.pvp_signal(m,20);
     when 'light' then raw:=ceil(raw*1.12);m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.15)::integer);
     when 'metal' then raw:=seeker_arena.pvp_raw(m,e,'{"power":1.4,"pierce":true}',t,false,false);pierce:=true;
     when 'venom' then raw:=ceil(raw*1.05);e:=seeker_arena.pvp_signal(e,-30);
     when 'cosmic' then raw:=0;m:=seeker_arena.pvp_signal(seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.15)::integer),40);
     when 'magma' then m:=m||'{"guard":true}';
     when 'smoke' then e:=seeker_arena.pvp_signal(e,-40);
     when 'reef' then raw:=ceil(raw*1.65);
     when 'mythfire' then raw:=seeker_arena.pvp_raw(m,e,'{"power":1.75}',t,false,true,field);
     when 'mythwater' then raw:=0;m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.25)::integer)||'{"guard":true}';
     when 'mythelectric' then e:=seeker_arena.pvp_signal(e,-50);
     else
      raw:=0;
      for i in 0..jsonb_array_length(team)-1 loop
       if i=idx then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*case when f='mythearth' then .35 else .30 end)::integer);
       elsif (team->i->>'hp')::integer>0 then team:=jsonb_set(team,array[i::text],seeker_arena.pvp_heal(team->i,ceil((team->i->>'maxHp')::integer*case when f='mythearth' then .35 else .30 end)::integer));end if;
      end loop;
    end case;
   elsif k='Surge' then
    surge:=true;meter:=meter||'{"charge":0,"used":true}';effect:=v->>'effect';pierce:=effect='pierce';
    raw:=seeker_arena.pvp_raw(m,e,v,t,false,true,field);
   else
    standard:=true;elemental:=not coalesce((v->>'pierce')::boolean,false);pierce:=not elemental;
    hit:=random()*100<greatest(0,least(100,(v->>'accuracy')::integer+round(100*seeker_arena.pvp_gear(m,'lens'))-case when seeker_arena.pvp_condition(m,t)='blindness' then 20 else 0 end));
    if hit then
     crit:=random()*100<least(100,(v->>'crit')::integer+round(100*seeker_arena.pvp_gear(m,'scope')));
     raw:=seeker_arena.pvp_raw(m,e,v,t,true,elemental,field);
     if crit then raw:=floor(raw*1.5+.5);end if;
     gain:=coalesce((v->>'gain')::integer,0);
    else note:=(m->>'name')||' missed with '||name||'.';end if;
   end if;
   targeted:=standard or surge or raw>0;
   if raw>0 then
    if coalesce((meter->>'amplify')::boolean,false) then raw:=floor(raw*1.5+.5);meter:=meter-'amplify';amplified:=true;end if;
    if coalesce((enemy_meter->>'firewall')::boolean,false) then raw:=0;enemy_meter:=enemy_meter-'firewall';firewall_blocked:=true;
    elsif coalesce((e->>'guard')::boolean,false) then raw:=greatest(1,ceil(raw*case when (e->>'shield')::boolean then .25 when pierce then .8 else .5 end));e:=e||'{"guard":false,"shield":false}';meter:=meter;enemy_meter:=seeker_arena.pvp_charge(enemy_meter,12);end if;
    survive:=private.scanborn_passive_survival(seeker_arena.pvp_passive(e,t),(e->>'hp')::integer,(e->>'maxHp')::integer,raw,coalesce((e->>'survivalUsed')::boolean,false));
    dmg:=least((e->>'hp')::integer,(survive->>'damage')::integer);
    e:=e||jsonb_build_object('hp',(e->>'hp')::integer-dmg,'survivalUsed',survive->'used');
    if dmg>0 then
     meter:=seeker_arena.pvp_charge(meter,10+case when elemental and private.scanborn_type_factor(coalesce(case when (v->>'energy')::boolean then m#>>'{elements,1}' end,m#>>'{elements,0}'),array(select jsonb_array_elements_text(e->'elements')))>1 then 5 else 0 end+case when (e->>'hp')::integer=0 then 15 else 0 end);
     enemy_meter:=seeker_arena.pvp_charge(enemy_meter,8);
     if (e->>'hp')::integer=0 and seeker_arena.pvp_passive(m,t)='hunt' then m:=seeker_arena.pvp_stage(m,'attack',1);end if;
     if standard and coalesce((v->>'effect')::boolean,false) then
      type_effect:=('{"fire":"burn","magma":"burn","mythfire":"burn","venom":"poison","electric":"paralysis","mythelectric":"paralysis","ice":"freeze","stone":"armour break","metal":"armour break","reef":"armour break","shadow":"blindness","wind":"confusion","light":"disruption","cosmic":"sleep","smoke":"bleeding","water":"life drain","tide":"life drain","nature":"rooted","mythwater":"life drain","mythearth":"life drain"}'::jsonb)->>f;
      c:=private.scanborn_inflict_condition(type_effect,dmg,(m->>'hp')::integer,(m->>'maxHp')::integer,(e->>'hp')::integer,case when seeker_arena.pvp_condition(e,t) is not null then e->'condition' end,seeker_arena.pvp_passive(e,t),random());
      m:=m||jsonb_build_object('hp',c->'attackerHP');e:=e||jsonb_build_object('condition',c->'targetCondition');
     end if;
     effect:=case when surge then effect else v->>'tactical' end;
     if effect in ('attack','defence','speed') and (surge or not coalesce((m->>'tacticalUsed')::boolean,false)) then m:=seeker_arena.pvp_stage(m,effect,1);if not surge then m:=m||'{"tacticalUsed":true}';end if;
     elsif surge and effect='drain' then m:=seeker_arena.pvp_heal(m,ceil(dmg*.35)::integer);
     elsif surge and effect='heal' then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.2)::integer);
     elsif surge and effect='guard' then m:=m||'{"guard":true}';
     elsif surge and effect in ('break','slow') and (e->>'hp')::integer>0 then e:=seeker_arena.pvp_stage(e,case when effect='break' then 'defence' else 'speed' end,-1);
     elsif surge and effect='siphon' then i:=least(25,(e->>'signal')::integer,100-(m->>'signal')::integer);e:=seeker_arena.pvp_signal(e,-i);m:=seeker_arena.pvp_signal(m,i);
     elsif effect='drain' and (e->>'hp')::integer>0 then e:=seeker_arena.pvp_signal(e,-12);
     elsif effect='mend' then
      team:=jsonb_set(team,array[idx::text],m);
      select (ord-1)::integer into target from jsonb_array_elements(team) with ordinality x(s,ord)
      where (s->>'hp')::integer>0 and (s->>'hp')::integer<(s->>'maxHp')::integer order by (s->>'hp')::numeric/(s->>'maxHp')::numeric,ord limit 1;
      if target=idx then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.08)::integer);
      elsif target is not null then team:=jsonb_set(team,array[target::text],seeker_arena.pvp_heal(team->target,ceil((team->target->>'maxHp')::integer*.08)::integer));end if;
     end if;
    end if;
    note:=(m->>'name')||' used '||name||' for '||dmg||' damage.'||case when crit then ' Critical hit!' else '' end;
   end if;
   m:=seeker_arena.pvp_signal(m,gain);
  end if;
 end if;
 team:=jsonb_set(team,array[idx::text],m);enemy:=jsonb_set(enemy,array[ei::text],e);
 return jsonb_build_object('team',team,'enemy',enemy,'idx',idx,'items',items,'meter',meter,'enemyMeter',enemy_meter,'field',field,
   'event',jsonb_build_object('move',k,'name',name,'actor',m->>'name','target',e->>'name','damage',dmg,'note',note,'critical',crit,'hit',hit,'performed',performed,'targeted',targeted,'amplified',amplified,'firewallBlocked',firewall_blocked,'typed',coalesce((v->>'energy')::boolean,false),'switched',idx<>original_idx));
end $$;

create function seeker_arena.pvp_visible(m jsonb)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('name',m->'name','level',m->'level','hp',m->'hp','maxHp',m->'maxHp','elements',m->'elements','familyId',m->'familyId','rarity',m->'rarity','role',m->'role','signal',m->'signal','trait',m->'trait','passive',m->'passive','condition',m->'condition','stages',m->'stages','disruptedUntil',m->'disruptedUntil','guard',m->'guard','shield',m->'shield','personalityIndex',case when m->>'barcode' is not null then private.scanborn_discovery_hash((m->>'barcode')||'personality')%8 end)
$$;
create function seeker_arena.pvp_frame(d seeker_arena.squad_rooms)
returns jsonb language sql immutable set search_path='' as $$
 select jsonb_build_object('a',seeker_arena.pvp_visible(d.ta->d.ia),'b',seeker_arena.pvp_visible(d.tb->d.ib),'ia',d.ia,'ib',d.ib,'field',d.field,'oa',d.oa,'ob',d.ob,'turn',d.turn)
$$;

create function seeker_arena.pvp_resolve(d seeker_arena.squad_rooms)
returns seeker_arena.squad_rooms language plpgsql volatile set search_path='' as $$
declare a jsonb:=d.ta->d.ia; b jsonb:=d.tb->d.ib; pa integer; pb integer; av integer; bv integer; first_a boolean; i integer; side boolean; result jsonb; ev jsonb; start_seq integer:=d.event_seq;
begin
 pa:=coalesce((seeker_arena.pvp_move(a,d.ma)->>'priority')::integer,0);pb:=coalesce((seeker_arena.pvp_move(b,d.mb)->>'priority')::integer,0);
 av:=seeker_arena.pvp_speed(a,d.turn);bv:=seeker_arena.pvp_speed(b,d.turn);
 first_a:=case when pa<>pb then pa>pb when av<>bv then av>bv else mod(d.turn,2)=1 end;
 d.first_actor:=case when first_a then d.a else d.b end;
 for i in 1..2 loop
  side:=case when i=1 then first_a else not first_a end;
  if side then
   if (d.ta->d.ia->>'hp')::integer<=0 or (d.tb->d.ib->>'hp')::integer<=0 or (d.ta->d.ia->>'skipTurn')::integer=d.turn then continue;end if;
   result:=seeker_arena.pvp_act(d.ta,d.ia,d.tb,d.ib,d.items_a,d.oa,d.ob,d.mode,d.turn,d.ma,d.field,'a');
   d.ta:=result->'team';d.tb:=result->'enemy';d.ia:=(result->>'idx')::integer;d.items_a:=result->'items';d.oa:=result->'meter';d.ob:=result->'enemyMeter';
  else
   if (d.tb->d.ib->>'hp')::integer<=0 or (d.ta->d.ia->>'hp')::integer<=0 or (d.tb->d.ib->>'skipTurn')::integer=d.turn then continue;end if;
   result:=seeker_arena.pvp_act(d.tb,d.ib,d.ta,d.ia,d.items_b,d.ob,d.oa,d.mode,d.turn,d.mb,d.field,'b');
   d.tb:=result->'team';d.ta:=result->'enemy';d.ib:=(result->>'idx')::integer;d.items_b:=result->'items';d.ob:=result->'meter';d.oa:=result->'enemyMeter';
  end if;
  d.field:=result->'field';
  d.event_seq:=d.event_seq+1;
  d.events:=d.events||jsonb_build_array((result->'event')||jsonb_build_object('seq',d.event_seq,'side',case when side then 'a' else 'b' end,'frame',seeker_arena.pvp_frame(d)));
 end loop;
 select 'Turn '||d.turn||' · '||coalesce(string_agg(x.value->>'note',' ' order by ordinality),'Actions interrupted.') into d.note from jsonb_array_elements(d.events) with ordinality x where (x.value->>'seq')::integer>start_seq;
 return d;
end $$;

-- Keep battle-only and hidden opponent information out of public squad summaries.
create or replace function seeker_arena.squad_public(team jsonb)
returns jsonb language sql immutable set search_path='' as $$
  select coalesce(jsonb_agg(seeker_arena.pvp_visible(s) order by ordinality),'[]')
  from jsonb_array_elements(team) with ordinality x(s,ordinality)
$$;

create function seeker_arena.pvp_boost(d seeker_arena.squad_rooms, seat text,k text)
returns seeker_arena.squad_rooms language plpgsql volatile set search_path='' as $$
declare own boolean:=seat='a'; team jsonb; foe jsonb; idx integer; ei integer; m jsonb; e jsonb; meter jsonb; items jsonb; effect text; boost text:=split_part(k,':',2);
begin
 team:=case when own then d.ta else d.tb end;foe:=case when own then d.tb else d.ta end;
 idx:=case when own then d.ia else d.ib end;ei:=case when own then d.ib else d.ia end;
 meter:=case when own then d.oa else d.ob end;items:=case when own then d.items_a else d.items_b end;
 m:=team->idx;e:=foe->ei;
 if k not like 'Overload:%' or not exists(select 1 from jsonb_array_elements(seeker_arena.pvp_actions(team,idx,foe,ei,items,meter,d.mode,d.turn,d.field,seat)) x where x->>'id'=k and (x->>'available')::boolean) then raise exception 'Overload unavailable.';end if;
 meter:=meter||'{"charge":0,"used":true}';
 case boost when 'amplify' then meter:=meter||'{"amplify":true}';
 when 'firewall' then meter:=meter||'{"firewall":true}';
 when 'heal' then m:=seeker_arena.pvp_heal(m,ceil((m->>'maxHp')::integer*.4)::integer);
 when 'reboot' then m:=m-'condition';for effect in select key from jsonb_each_text(m->'stages') where value::integer<0 loop m:=jsonb_set(m,array['stages',effect],'0');end loop;
 when 'disrupt' then e:=e||jsonb_build_object('disruptedUntil',d.turn+3);
 else raise exception 'Unknown boost.';end case;
 team:=jsonb_set(team,array[idx::text],m);foe:=jsonb_set(foe,array[ei::text],e);
 if own then d.ta:=team;d.tb:=foe;d.oa:=meter;else d.tb:=team;d.ta:=foe;d.ob:=meter;end if;
 d.event_seq:=d.event_seq+1;d.note:=(m->>'name')||' activated '||(seeker_arena.pvp_move(m,k)->>'name')||'.';
 d.events:=d.events||jsonb_build_array(jsonb_build_object('seq',d.event_seq,'side',seat,'move',k,'name',seeker_arena.pvp_move(m,k)->>'name','note',d.note,'damage',0,'frame',seeker_arena.pvp_frame(d)));
 return d;
end $$;
create function seeker_arena.pvp_recent(events jsonb)
returns jsonb language sql immutable set search_path='' as $$
 select coalesce(jsonb_agg(value order by ordinality),'[]') from jsonb_array_elements(events) with ordinality where ordinality>greatest(0,jsonb_array_length(events)-16)
$$;

create or replace function seeker_arena.play_squad(action text, arg jsonb)
returns jsonb language plpgsql security definer set search_path='' as $$
#variable_conflict use_variable
declare
  u uuid:=auth.uid(); p seeker_arena.squad_players%rowtype; d seeker_arena.squad_rooms%rowtype;
  mode text; channel text; team jsonb; stock jsonb; saved jsonb; alias_name text; own boolean;
  sa jsonb; sb jsonb; a_move text; b_move text; da integer:=0; db integer:=0;
  ha integer; hb integer; next_a integer; next_b integer; switch_a boolean; switch_b boolean;
  first_a boolean; finish boolean:=false; da_rating integer; db_rating integer; delta integer;
  rank bigint; board jsonb; score_a numeric; score_b numeric; my_team jsonb; enemy_team jsonb;
  my_idx integer; enemy_idx integer; opponent_alias text; requested text; ranking_enabled boolean;
begin
  if u is null or not exists(select 1 from auth.users where id=u and email_confirmed_at is not null
      and not coalesce(is_anonymous,false) and deleted_at is null and (banned_until is null or banned_until<=now())) then
    raise exception 'A verified, active account is required.' using errcode='42501';
  end if;
  if action is null or action not in ('read','friend','join','online','move','boost','replace','exit','dismiss') then raise exception 'Unknown PvP action.'; end if;
  arg:=coalesce(arg,'{}');
  select coalesce((select enabled from seeker_arena.squad_ranked_rollout where singleton),false) into ranking_enabled;
  mode:=coalesce(arg->>'mode','casual');
  if mode not in ('casual','competitive') then raise exception 'Unknown PvP format.'; end if;
  -- Serialize admissions, and use row locking for turn, timeout and settlement.
  if action in ('friend','join','online') then perform pg_advisory_xact_lock(271912,1); end if;
  perform pg_advisory_xact_lock(hashtextextended(u::text,271913));
  insert into seeker_arena.squad_players(uid) values(u) on conflict do nothing;
  select * into p from seeker_arena.squad_players where uid=u;
  if p.room is not null then
    select * into d from seeker_arena.squad_rooms where id=p.room for update;
    if not found then update seeker_arena.squad_players set room=null where uid=u;
    elsif u is distinct from d.a and u is distinct from d.b then raise exception 'PvP membership mismatch.' using errcode='42501'; end if;
  end if;
  if d.id is not null then mode:=d.mode; end if;
  if d.phase='waiting' and d.deadline<=clock_timestamp() then
    update seeker_arena.squad_rooms set phase='closed',settled=true,note='Search or invitation expired.' where id=d.id returning * into d;
  elsif d.phase='active' and d.deadline<=clock_timestamp() then
    d.winner:=case when (d.ta->d.ia->>'hp')::integer=0 and (d.tb->d.ib->>'hp')::integer>0 then d.b
      when (d.tb->d.ib->>'hp')::integer=0 and (d.ta->d.ia->>'hp')::integer>0 then d.a
      when d.ma is not null then d.a when d.mb is not null then d.b end;
    d.note:='Turn timed out.'; finish:=true;
  end if;
  if action in ('friend','join','online') and d.id is null then
    team:=seeker_arena.pvp_formation(seeker_arena.squad_build(u,arg->'team',mode));
    stock:=seeker_arena.pvp_item_stock(u,mode);
    select payload->'data' into saved from public.player_saves where user_id=u;
    alias_name:=left(trim(coalesce((saved->>'monsterDiscoveryExpansion')::jsonb->'profile'->>'name','')),24);
    channel:=case when action='online' then 'online' else 'friend' end;
    if action='join' then
      select r.* into d from seeker_arena.squad_rooms r join seeker_arena.squad_players h on h.uid=r.a and h.room=r.id
      where r.code=upper(trim(arg->>'code')) and r.channel='friend' and r.mode=mode and r.phase='waiting'
        and r.a<>u and r.deadline>clock_timestamp() for update of r;
      if not found then raise exception 'Invitation unavailable. Check the code and format.'; end if;
    elsif action='online' then
      select r.* into d from seeker_arena.squad_rooms r join seeker_arena.squad_players h on h.uid=r.a and h.room=r.id
      where r.channel='online' and r.mode=mode and r.phase='waiting' and r.a<>u and r.deadline>clock_timestamp()
        and (mode='competitive' or jsonb_array_length(r.ta)=jsonb_array_length(team))
        and r.rated=(mode='competitive' and ranking_enabled)
        and (not r.rated or abs(h.rating-p.rating)<=250)
      order by r.deadline,r.id limit 1 for update of r;
    end if;
    if d.id is null then
      insert into seeker_arena.squad_rooms(mode,channel,a,ta,items_a,rated,deadline)
        values(mode,channel,u,team,stock,(mode='competitive' and channel='online' and ranking_enabled),clock_timestamp()+case when action='online' then interval '45 seconds' else interval '10 minutes' end)
        returning * into d;
    else
      update seeker_arena.squad_rooms set b=u,tb=team,items_b=stock,phase='active',deadline=clock_timestamp()+interval '90 seconds'
        where id=d.id returning * into d;
    end if;
    update seeker_arena.squad_players set room=d.id,alias=coalesce(nullif(alias_name,''),'Seeker '||upper(left(u::text,5))) where uid=u;
  elsif not finish and d.id::text=arg->>'id' then
    if action='dismiss' and d.phase in ('done','closed') then
      update seeker_arena.squad_players set room=null where uid=u and room=d.id; d.id:=null;
      mode:=coalesce(arg->>'mode','casual');
    elsif action='exit' and d.phase='waiting' then
      update seeker_arena.squad_rooms set phase='closed',settled=true,note='Search cancelled.' where id=d.id returning * into d;
    elsif action='exit' and d.phase='active' and coalesce(arg->>'phase','active')<>'waiting' then
      d.winner:=case when u=d.a then d.b else d.a end; d.note:='Battle conceded.'; finish:=true;
    elsif action='replace' and d.phase='active' and d.turn::text=arg->>'turn' then
      -- No opponent counterattack is earned by a forced replacement. A replay
      -- after the same fighter has entered is a harmless read.
      my_team:=case when u=d.a then d.ta else d.tb end;my_idx:=case when u=d.a then d.ia else d.ib end;
      if (my_team->my_idx->>'hp')::integer<=0 then
        requested:=arg->>'move';
        if requested is null or requested!~'^Switch:[0-2]$' then raise exception 'Choose a healthy replacement.';end if;
        next_a:=split_part(requested,':',2)::integer;
        if next_a>=jsonb_array_length(my_team) or (my_team->next_a->>'hp')::integer<=0 then raise exception 'Choose a healthy replacement.';end if;
        if u=d.a then
          d.ia:=next_a;d.ta:=jsonb_set(d.ta,array[next_a::text],seeker_arena.pvp_hazard(d.ta->next_a,d.field#>>'{hazards,a}',d.turn));d.field:=d.field#-'{hazards,a}';
        else
          d.ib:=next_a;d.tb:=jsonb_set(d.tb,array[next_a::text],seeker_arena.pvp_hazard(d.tb->next_a,d.field#>>'{hazards,b}',d.turn));d.field:=d.field#-'{hazards,b}';
        end if;
        d.note:=(my_team->next_a->>'name')||' enters.';d.event_seq:=d.event_seq+1;
        d.events:=seeker_arena.pvp_recent(d.events||jsonb_build_array(jsonb_build_object('seq',d.event_seq,'side',case when u=d.a then 'a' else 'b' end,'move','Replacement','name','Switch','note',d.note,'frame',seeker_arena.pvp_frame(d))));
        if (d.ta->d.ia->>'hp')::integer>0 and (d.tb->d.ib->>'hp')::integer>0 then d.deadline:=clock_timestamp()+interval '90 seconds';end if;
        update seeker_arena.squad_rooms set ta=d.ta,tb=d.tb,ia=d.ia,ib=d.ib,field=d.field,note=d.note,events=d.events,event_seq=d.event_seq,deadline=d.deadline where id=d.id;
      end if;
    elsif action='boost' and d.phase='active' and d.turn::text=arg->>'turn' and (case when u=d.a then d.ma is null else d.mb is null end) then
      -- A retry after a consumed boost is an idempotent read; it cannot spend again.
      if not coalesce(((case when u=d.a then d.oa else d.ob end)->>'used')::boolean,false) then
        d:=seeker_arena.pvp_boost(d,case when u=d.a then 'a' else 'b' end,arg->>'move');
        d.events:=seeker_arena.pvp_recent(d.events);
        update seeker_arena.squad_rooms set ta=d.ta,tb=d.tb,oa=d.oa,ob=d.ob,events=d.events,event_seq=d.event_seq,note=d.note where id=d.id;
      end if;
    elsif action='move' and d.phase='active' and d.turn::text=arg->>'turn' then
      requested:=arg->>'move';
      if (u=d.a and d.ma is null) or (u=d.b and d.mb is null) then
        if (d.ta->d.ia->>'hp')::integer<=0 or (d.tb->d.ib->>'hp')::integer<=0 or requested like 'Overload:%' or not exists(select 1 from jsonb_array_elements(
          case when u=d.a then seeker_arena.pvp_actions(d.ta,d.ia,d.tb,d.ib,d.items_a,d.oa,d.mode,d.turn,d.field,'a')
               else seeker_arena.pvp_actions(d.tb,d.ib,d.ta,d.ia,d.items_b,d.ob,d.mode,d.turn,d.field,'b') end
          ) x where x->>'id'=requested and (x->>'available')::boolean) then raise exception 'Action unavailable.'; end if;
        if u=d.a then d.ma:=requested; else d.mb:=requested; end if;
      end if;
      if d.ma is not null and d.mb is not null then
        d:=seeker_arena.pvp_resolve(d);
        ha:=(d.ta->d.ia->>'hp')::integer;hb:=(d.tb->d.ib->>'hp')::integer;
        next_a:=seeker_arena.squad_next(d.ta); next_b:=seeker_arena.squad_next(d.tb);
        if next_a is null or next_b is null then
          d.winner:=case when next_a is null and next_b is not null then d.b when next_b is null and next_a is not null then d.a end; finish:=true;
        elsif d.turn>=60 then
          score_a:=seeker_arena.squad_score(d.ta);score_b:=seeker_arena.squad_score(d.tb);
          d.winner:=case when score_a>score_b then d.a when score_b>score_a then d.b end; finish:=true;
        else
          if ha=0 or hb=0 then d.note:=d.note||' Choose a replacement before the next turn.';end if;
          d.turn:=d.turn+1;
        end if;
        d.ma:=null;d.mb:=null;d.deadline:=clock_timestamp()+interval '90 seconds';
      end if;
      d.events:=seeker_arena.pvp_recent(d.events);
      update seeker_arena.squad_rooms set ta=d.ta,tb=d.tb,ia=d.ia,ib=d.ib,ma=d.ma,mb=d.mb,turn=d.turn,note=d.note,
        deadline=d.deadline,first_actor=d.first_actor,items_a=d.items_a,items_b=d.items_b,oa=d.oa,ob=d.ob,events=d.events,field=d.field,event_seq=d.event_seq where id=d.id;
    end if;
  end if;
  if finish and not d.settled then
    update seeker_arena.squad_rooms set phase='done',winner=d.winner,note=d.note,settled=true where id=d.id returning * into d;
    if ranking_enabled and d.rated and d.mode='competitive' and d.channel='online' and (d.winner is not null or d.note<>'Turn timed out.') then
      perform uid from seeker_arena.squad_players where uid in (d.a,d.b) order by uid for update;
      select rating into da_rating from seeker_arena.squad_players where uid=d.a;
      select rating into db_rating from seeker_arena.squad_players where uid=d.b;
      delta:=round(32*((case when d.winner=d.a then 1 when d.winner=d.b then 0 else 0.5 end)-1/(1+power(10::numeric,(db_rating-da_rating)/400.0))));
      update seeker_arena.squad_players set played=played+1,rating=rating+case when uid=d.a then delta else -delta end where uid in (d.a,d.b);
    end if;
  end if;
  if d.phase='waiting' and d.channel='online' and d.a=u and action='read' then
    update seeker_arena.squad_rooms set deadline=clock_timestamp()+interval '45 seconds' where id=d.id returning * into d;
  end if;
  select * into p from seeker_arena.squad_players where uid=u;
  if mode='competitive' and ranking_enabled then
    if p.played>0 then select 1+count(*) into rank from seeker_arena.squad_players where played>0 and rating>p.rating;end if;
    select coalesce(jsonb_agg(to_jsonb(q) order by q.rating desc,q.name),'[]') into board
      from (select alias name,rating from seeker_arena.squad_players where played>0 order by rating desc,alias limit 20) q;
  end if;
  own:=u=d.a;
  my_team:=case when own then d.ta else d.tb end;enemy_team:=case when own then d.tb else d.ta end;
  my_idx:=case when own then d.ia else d.ib end;enemy_idx:=case when own then d.ib else d.ia end;
  sa:=my_team->my_idx;sb:=enemy_team->enemy_idx;
  select alias into opponent_alias from seeker_arena.squad_players where uid=case when own then d.b else d.a end;
  return jsonb_build_object('mode',mode,'rankingEnabled',ranking_enabled,'rating',case when ranking_enabled then p.rating end,'rank',rank,'leaders',coalesce(board,'[]'),'match',case when d.id is null then null else
    jsonb_build_object('id',d.id,'phase',d.phase,'mode',d.mode,'channel',d.channel,'ranked',ranking_enabled and d.rated and d.mode='competitive' and d.channel='online',
      'code',case when d.channel='friend' and d.phase='waiting' and own then d.code end,'turn',d.turn,'deadline',d.deadline,
      'name',sa->'name','enemyName',sb->'name','level',sa->'level','enemyLevel',sb->'level',
      'hp',sa->'hp','enemyHp',sb->'hp','maxHp',sa->'maxHp','enemyMaxHp',sb->'maxHp',
      'signal',sa->'signal','enemySignal',sb->'signal','condition',seeker_arena.pvp_condition(sa,d.turn),'enemyCondition',seeker_arena.pvp_condition(sb,d.turn),
      'overload',case when own then d.oa else d.ob end,'enemyOverload',case when own then d.ob else d.oa end,
      'seat',case when own then 'a' else 'b' end,'events',d.events,'eventSeq',d.event_seq,'field',d.field,
      'actions',case when d.phase='active' then seeker_arena.pvp_actions(my_team,my_idx,enemy_team,enemy_idx,case when own then d.items_a else d.items_b end,case when own then d.oa else d.ob end,d.mode,d.turn,d.field,case when own then 'a' else 'b' end) else '[]'::jsonb end,
      'team',seeker_arena.squad_public(my_team),'enemyTeam',seeker_arena.squad_public(enemy_team),
      'active',my_idx,'enemyActive',enemy_idx,'replacement',coalesce((sa->>'hp')::integer=0 and d.phase='active',false),'enemyReplacement',coalesce((sb->>'hp')::integer=0 and d.phase='active',false),'opponent',opponent_alias,'locked',case when own then d.ma is not null else d.mb is not null end,
      'note',d.note,'first',case when d.first_actor is not null then case when d.first_actor=u then 'you' else 'opponent' end end,
      'result',case when d.phase='done' then case when d.winner=u then 'Victory' when d.winner is null then 'Draw' else 'Defeat' end end) end);
end $$;

-- No direct client access to helper functions, including stock and combat rolls.
do $$
declare f record;
begin
  for f in select n.nspname,p.proname,pg_get_function_identity_arguments(p.oid) args
    from pg_proc p join pg_namespace n on n.oid=p.pronamespace
    where n.nspname='seeker_arena' and p.proname like 'pvp_%'
  loop
    execute format('revoke all on function %I.%I(%s) from public, anon, authenticated',f.nspname,f.proname,f.args);
  end loop;
end $$;

-- Publish the complete beta RPC only after all safeguards exist.
grant execute on function seeker_arena.play_squad(text,jsonb),public.seeker_squad_arena(text,jsonb) to authenticated;
