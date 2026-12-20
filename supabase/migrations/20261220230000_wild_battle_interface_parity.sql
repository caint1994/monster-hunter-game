CREATE OR REPLACE FUNCTION private.scanborn_wild_special_raw(p_state jsonb, p_turn integer, p_pierce boolean)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare a jsonb:=p_state->'playerCombat'; d jsonb:=p_state->'enemyCombat'; m jsonb:='{}'::jsonb; typed boolean; pierce boolean; atk text; def text; typ text; targets text[]; affinity double precision:=1; traits double precision; ap text; dp text; ac text; dc text; hp integer:=(p_state->>'playerHP')::integer; mh integer:=(p_state->>'playerMaxHP')::integer; eh integer:=(p_state->>'enemyHP')::integer; em integer:=(p_state->>'enemyMaxHP')::integer; power double precision; raw integer; lvl integer:=(a->>'level')::integer; begin
if jsonb_typeof(a) is distinct from 'object' or jsonb_typeof(d) is distinct from 'object' or p_pierce is null or lvl is null then raise exception 'Missing player combat snapshot' using errcode='22023';end if;
typed:=coalesce((m->>'energy')::boolean,false);pierce:=p_pierce;
atk:=case when typed then 'specialAttack' else 'attack' end;def:=case when typed then 'specialDefence' else 'defence' end;
power:=case when pierce then 1.4 else 1 end;
ap:=a->>'passive';dp:=d->>'passive';if private.scanborn_overload_disrupted(p_state#>>'{overload,target}',p_state->>'enemyId',(p_state#>>'{overload,until}')::integer,p_turn) then dp:=null;end if;
traits:=private.scanborn_solo_factor_rarity(a->>'barcode',atk,ap,hp,mh,false,a->>'rarity')/private.scanborn_solo_factor_rarity(d->>'barcode',def,dp,eh,em,false,d->>'rarity')*private.scanborn_passive_damage_factor(ap,dp,typed,false,hp,mh);
if coalesce((p_state#>>'{playerCondition,remaining}')::integer,0)>0 or (p_state#>>'{playerCondition,expiresOn}')::integer=p_turn then ac:=p_state#>>'{playerCondition,kind}';end if;
if coalesce((p_state#>>'{enemyCondition,remaining}')::integer,0)>0 or (p_state#>>'{enemyCondition,expiresOn}')::integer=p_turn then dc:=p_state#>>'{enemyCondition,kind}';end if;
raw:=private.scanborn_move_damage(lvl,power,(a->'stats'->>atk)::double precision,(d->'stats'->>def)::double precision,typed,pierce,affinity,a->>'role',d->>'role',case when a->>'gear'='fang' then private.scanborn_gear_bonus('fang',(a->>'gearTier')::integer)/100.0 else 0 end,case when d->>'gear'='armour' then private.scanborn_gear_bonus('armour',(d->>'gearTier')::integer)/100.0 else 0 end,case when a->>'trait' in ('Fierce','Mutated') then .05 when a->>'trait'='Adaptable' then .03 else 0 end,case when d->>'trait' in ('Resilient','Mutated') then .05 when d->>'trait'='Adaptable' then .03 else 0 end,case when a->>'gear'='charm' then private.scanborn_gear_bonus('charm',(a->>'gearTier')::integer)/100.0 else 0 end,coalesce((p_state#>>'{playerStages,attack}')::integer,0),coalesce((p_state#>>'{enemyStages,defence}')::integer,0),ac,dc,traits);
return raw;
end;$function$
;
revoke all on function private.scanborn_wild_special_raw(jsonb,integer,boolean) from public,anon,authenticated;
grant execute on function private.scanborn_wild_special_raw(jsonb,integer,boolean) to service_role;
-- Add server-authoritative actions without modifying player saves or existing
-- settlement, encounter ownership, squad switching, or reward rules.
create or replace function private.scanborn_execute_wild_extension(
  p_user uuid,p_encounter uuid,p_expected_turn integer,p_action text,p_key text
) returns jsonb language plpgsql set search_path='' as $$
declare
  b private.wild_battle_sessions%rowtype; s jsonb; a jsonb; m jsonb;
  cond jsonb; effect jsonb; r jsonb; counter jsonb; survived jsonb;
  ph integer; pm integer; eh integer; em integer; ps integer; es integer;
  damage integer:=0; heal integer:=0; raw integer:=0; cost integer:=0;
  family text; side text; stat text; delta integer; stage integer;
  stages jsonb; weather_active boolean; skipped boolean;
  guard boolean; enemy_guard boolean; used boolean; meter jsonb;
  title text; ratio numeric:=0; pierce boolean:=false; frozen boolean:=false;
  squad_heal numeric:=0; multiplier numeric:=1; dp text;
  weather_types constant jsonb:='{"heat":["fire"],"rain":["water"],"snow":["frost","wind"],"sand":["earth","metal"],"storm":["electric"],"growth":["leaf","toxic"],"eclipse":["shadow","undead"],"dawn":["light","psychic"]}';
  weather_names constant jsonb:='{"heat":"Intense Heat","rain":"Heavy Rain","snow":"Blizzard","sand":"Sandstorm","storm":"Thunderstorm","growth":"Overgrowth","eclipse":"Eclipse","dawn":"Radiant Dawn"}';
  specials constant jsonb:='{"fire":"Inferno Burst","water":"Healing Wave","electric":"Lightning Surge","nature":"Nature’s Guard","shadow":"Soul Drain","ice":"Frozen Fang","stone":"Fortress Slam","wind":"Cyclone Feint","light":"Solar Flare","metal":"Magnetic Break","venom":"Toxic Sting","cosmic":"Starfall Shift","magma":"Volcanic Guard","smoke":"Ash Lock","reef":"Coral Rush","tide":"Pearl Renewal","mythfire":"Solar Cataclysm","mythwater":"Ocean Aegis","mythearth":"Ancient Renewal","mythelectric":"Storm Silence"}';
begin
  if current_user<>'service_role' then raise exception 'Trusted server only' using errcode='42501'; end if;
  perform 1 from private.wild_encounters where id=p_encounter and user_id=p_user and status='pending' for update;
  if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable'); end if;
  select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
  if not found or b.status<>'active' or b.turn_number is distinct from p_expected_turn
       or b.state->>'phase' is distinct from 'player_action' then
    return jsonb_build_object('allowed',false,'reason','battle_unavailable');
  end if;
  s:=b.state; a:=s->'playerCombat'; family:=a->>'familyId';
  ph:=(s->>'playerHP')::integer; pm:=(s->>'playerMaxHP')::integer;
  eh:=(s->>'enemyHP')::integer; em:=(s->>'enemyMaxHP')::integer;
  ps:=(s->>'playerSignal')::integer; es:=(s->>'enemySignal')::integer;
  guard:=(s->>'playerGuard')::boolean; enemy_guard:=(s->>'enemyGuard')::boolean;
  used:=coalesce((s->>'enemySurvivalUsed')::boolean,false); meter:=s->'overload';
  cond:=s->'playerCondition';
  if p_action='field' then
    weather_active:=coalesce((s#>>'{weather,until}')::integer>=p_expected_turn,false);
    if p_key='clear' then
      if not weather_active and s#>>'{hazards,player}' is null then return jsonb_build_object('allowed',false,'reason','field_unavailable');end if;
      cost:=10;title:='Clear';
    elsif p_key is not null and weather_types ? p_key then
      if weather_active and s#>>'{weather,key}'=p_key or not exists(
        select 1 from jsonb_array_elements_text(a->'elements') e(t) where (weather_types->p_key) ? e.t
      ) then return jsonb_build_object('allowed',false,'reason','field_unavailable');end if;
      cost:=20;title:=weather_names->>p_key;
    else
      -- Wild monsters have no reserve; traps cannot be placed on them.
      return jsonb_build_object('allowed',false,'reason','field_unavailable');
    end if;
  elsif p_action='tactic' then
    case p_key
      when 'focus' then side:='player';stat:='attack';delta:=1;title:='Focus';
      when 'brace' then side:='player';stat:='defence';delta:=1;title:='Brace';
      when 'haste' then side:='player';stat:='speed';delta:=1;title:='Accelerate';
      when 'expose' then side:='enemy';stat:='defence';delta:=-1;title:='Expose';
      when 'slow' then side:='enemy';stat:='speed';delta:=-1;title:='Slow';
      else return jsonb_build_object('allowed',false,'reason','unsupported_action');
    end case;
    stages:=coalesce(nullif(s->(side||'Stages'),'null'::jsonb),'{}'::jsonb);
    stage:=coalesce((stages->>stat)::integer,0);
    if stage=3*delta then return jsonb_build_object('allowed',false,'reason','stage_limit');end if;
    cost:=15;
  elsif p_action='special' then
    if p_key is not null or coalesce((a->>'level')::integer,0)<50 or coalesce((s->>'specialUsed')::boolean,false)
      or (cond->>'kind'='signal jam' and (coalesce((cond->>'remaining')::integer,0)>0 or (cond->>'expiresOn')::integer=p_expected_turn))
      or not (specials ? family) then return jsonb_build_object('allowed',false,'reason','special_unavailable');end if;
    if family='water' and ph=pm then return jsonb_build_object('allowed',false,'reason','full_health');end if;
    title:=specials->>family;
  else return jsonb_build_object('allowed',false,'reason','unsupported_action');
  end if;
  if ps<cost then return jsonb_build_object('allowed',false,'reason','insufficient_signal');end if;

  effect:=private.scanborn_condition_turn(cond,p_expected_turn,ph,pm,false,
    private.scanborn_wild_battle_roll(p_user,p_encounter,p_expected_turn,'player','status'));
  ph:=(effect->>'hp')::integer;skipped:=(effect->>'skip')::boolean;
  s:=s||jsonb_build_object('playerHP',ph,'playerCondition',effect->'condition');
  if not skipped then
    ps:=ps-cost;
    if p_action='field' then
      if p_key='clear' then s:=(s-'weather')#-'{hazards,player}';
      else s:=s||jsonb_build_object('weather',jsonb_build_object('key',p_key,'until',p_expected_turn+4));end if;
    elsif p_action='tactic' then
      stages:=jsonb_set(stages,array[stat],to_jsonb(greatest(-3,least(3,stage+delta))));
      s:=s||jsonb_build_object(side||'Stages',stages);
    else
      s:=s||'{"specialUsed":true}'::jsonb;
      case family
        when 'water' then ratio:=.35;
        when 'nature' then ratio:=.20;guard:=true;
        when 'cosmic' then ratio:=.15;ps:=least(100,ps+40);
        when 'mythwater' then ratio:=.25;guard:=true;
        when 'tide' then squad_heal:=.30;
        when 'mythearth' then squad_heal:=.35;
        else
          raw:=private.scanborn_wild_special_raw(s,p_expected_turn,family='metal');
          case family
            when 'fire' then multiplier:=1.7;
            when 'mythfire' then multiplier:=1.75*private.scanborn_type_factor(a#>>'{elements,0}',array(select jsonb_array_elements_text(s#>'{enemyCombat,elements}')))*private.scanborn_weather_factor(a#>>'{elements,0}',s#>>'{weather,key}',(s#>>'{weather,until}')::integer,p_expected_turn);
            when 'electric' then raw:=least(ceil(em*.30)::integer,greatest(1,round((a#>>'{stats,attack}')::numeric*1.02)::integer));
            when 'shadow' then heal:=least(pm-ph,ceil(least(raw,eh)*.5)::integer);ph:=ph+heal;
            when 'ice' then multiplier:=.9;frozen:=true;
            when 'stone' then multiplier:=1.15;guard:=true;
            when 'wind' then multiplier:=1.1;ps:=least(100,ps+20);
            when 'light' then multiplier:=1.12;ratio:=.15;
            when 'metal' then pierce:=true;
            when 'venom' then multiplier:=1.05;es:=greatest(0,es-30);
            when 'smoke' then es:=greatest(0,es-40);
            when 'mythelectric' then es:=greatest(0,es-50);
            when 'magma' then guard:=true;
            when 'reef' then multiplier:=1.65;
            else null;
          end case;
      end case;
      if ratio>0 then heal:=least(pm-ph,ceil(pm*ratio)::integer);ph:=ph+heal;end if;
      if squad_heal>0 then
        r:=private.scanborn_wild_squad_heal(s,ph,pm,'team',squad_heal);s:=r->'state';ph:=(s->>'playerHP')::integer;heal:=(r->>'healed')::integer;
      end if;
      if raw>0 then
        raw:=greatest(1,ceil(raw*multiplier)::integer);
        if coalesce((meter->>'amplify')::boolean,false) then raw:=round(raw*1.5)::integer;meter:=meter||'{"amplify":false}'::jsonb;end if;
        if enemy_guard then raw:=greatest(1,ceil(raw*case when pierce then .8 else .5 end)::integer);enemy_guard:=false;end if;
        dp:=s#>>'{enemyCombat,passive}';
        if private.scanborn_overload_disrupted(meter->>'target',s->>'enemyId',(meter->>'until')::integer,p_expected_turn) then dp:=null;end if;
        survived:=private.scanborn_passive_survival(dp,eh,em,raw,used);
        damage:=least(eh,(survived->>'damage')::integer);eh:=eh-damage;used:=(survived->>'used')::boolean;
        meter:=meter||jsonb_build_object('charge',private.scanborn_overload_charge((meter->>'charge')::integer,meter->>'used','dealt',damage,false,eh=0,false));
      end if;
    end if;
  end if;
  s:=s||jsonb_build_object('playerHP',ph,'enemyHP',eh,'playerSignal',ps,'enemySignal',es,
    'playerGuard',guard,'enemyGuard',enemy_guard,'enemySurvivalUsed',used,'overload',meter,
    'phase',case when eh=0 then 'enemy_defeated_pending' when frozen then 'player_action' else 'enemy_response_pending' end);
  update private.wild_battle_sessions set state=s,turn_number=p_expected_turn+case when eh>0 and frozen then 1 else 0 end,updated_at=clock_timestamp() where encounter_id=p_encounter;
  if s->>'phase'='enemy_response_pending' then
    counter:=private.scanborn_execute_wild_counterattack(p_user,p_encounter,p_expected_turn);
    if counter->>'allowed' is distinct from 'true' then raise exception 'Counterattack failed' using errcode='22023';end if;
  end if;
  select * into b from private.wild_battle_sessions where encounter_id=p_encounter;
  return jsonb_build_object('allowed',true,'move',title,'damage',damage,'healed',heal,'skipped',skipped,
    'enemyAction',counter,'turn',b.turn_number,'state',b.state);
end; $$;
revoke all on function private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text) from public,anon,authenticated;
grant execute on function private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text) to service_role;
CREATE OR REPLACE FUNCTION private.scanborn_execute_wild_player_core(p_user uuid, p_encounter uuid, p_expected_turn integer, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b private.wild_battle_sessions%rowtype; s jsonb; a jsonb; m jsonb; meter jsonb; pc jsonb; ec jsonb; st jsonb; hit jsonb; sig jsonb; survival jsonb; eff jsonb; ph integer; pm integer; eh integer; em integer; ps integer; raw integer:=0; damage integer:=0; guard boolean; eg boolean; used boolean; crit boolean:=false; skipped boolean; dp text; k text; typ text; targets text[]; advantage boolean:=false; phase_next text; tactical jsonb; te text; stage integer; pstage jsonb; boosted boolean; es integer; heal_result jsonb;
begin
if current_user<>'service_role' then raise exception 'Trusted server only' using errcode='42501';end if;
perform 1 from private.wild_encounters where id=p_encounter and user_id=p_user and status='pending' for update;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable');end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
if not found or b.status<>'active' or b.turn_number is distinct from p_expected_turn or b.state->>'phase' is distinct from 'player_action' then return jsonb_build_object('allowed',false,'reason','battle_unavailable');end if;
s:=b.state;a:=s->'playerCombat';meter:=s->'overload';pc:=s->'playerCondition';ec:=s->'enemyCondition';ph:=(s->>'playerHP')::integer;pm:=(s->>'playerMaxHP')::integer;eh:=(s->>'enemyHP')::integer;em:=(s->>'enemyMaxHP')::integer;ps:=(s->>'playerSignal')::integer;es:=(s->>'enemySignal')::integer;guard:=(s->>'playerGuard')::boolean;eg:=(s->>'enemyGuard')::boolean;used:=coalesce((s->>'enemySurvivalUsed')::boolean,false);
if jsonb_typeof(a) is distinct from 'object' or jsonb_typeof(meter) is distinct from 'object' or ph is null or pm is null or ph not between 1 and pm or eh is null or em is null or eh not between 1 and em or ps is null or ps not between 0 and 100 or es is null or es not between 0 and 100 or guard is null or eg is null then raise exception 'Incomplete player state' using errcode='22023';end if;
if p_key is null or p_key not in ('guard','jab','physical','energy','breaker','slam','spark','wave','cleave','dash','breach','rush','burst','crash') then return jsonb_build_object('allowed',false,'reason','unsupported_action');end if;
if p_key<>'guard' then
m:=private.scanborn_tactical_move(s->>'playerSpecies',p_key);
if m is null or (p_key<>'jab' and (not coalesce((a->'moves') ? p_key,false) or coalesce((m->>'level')::integer,101)>(a->>'level')::integer)) or ps<coalesce((m->>'cost')::integer,0) then return jsonb_build_object('allowed',false,'reason','move_unavailable');end if;
end if;
st:=private.scanborn_condition_turn(pc,b.turn_number,ph,pm,p_key<>'guard' and not coalesce((m->>'energy')::boolean,false),private.scanborn_wild_battle_roll(p_user,p_encounter,b.turn_number,'player','status'));ph:=(st->>'hp')::integer;pc:=st->'condition';skipped:=(st->>'skip')::boolean;
s:=s||jsonb_build_object('playerHP',ph,'playerCondition',pc);
if not skipped then
if p_key='guard' then guard:=true;ps:=least(100,ps+30);
else
raw:=private.scanborn_wild_player_raw(s,b.turn_number,p_key);
hit:=private.scanborn_core_hit(s->>'playerSpecies',p_key,raw,a->>'gear',(a->>'gearTier')::integer,coalesce(pc->>'kind'='blindness' and ((pc->>'remaining')::integer>0 or (pc->>'expiresOn')::integer=b.turn_number),false),private.scanborn_wild_battle_roll(p_user,p_encounter,b.turn_number,'player','accuracy'),private.scanborn_wild_battle_roll(p_user,p_encounter,b.turn_number,'player','critical'));
raw:=(hit->>'damage')::integer;crit:=(hit->>'critical')::boolean;sig:=private.scanborn_core_signal(s->>'playerSpecies',p_key,ps,raw>0);ps:=(sig->>'signal')::integer;
if raw>0 then
if coalesce((meter->>'amplify')::boolean,false) then raw:=round(raw::numeric*1.5)::integer;meter:=meter||'{"amplify":false}'::jsonb;end if;
if eg then raw:=greatest(1,ceil(raw::numeric*case when coalesce((m->>'pierce')::boolean,false) then .8 else .5 end)::integer);eg:=false;end if;
dp:=s#>>'{enemyCombat,passive}';if private.scanborn_overload_disrupted(meter->>'target',s->>'enemyId',(meter->>'until')::integer,b.turn_number) then dp:=null;end if;
survival:=private.scanborn_passive_survival(dp,eh,em,raw,used);damage:=least(eh,(survival->>'damage')::integer);eh:=eh-damage;used:=(survival->>'used')::boolean;
if not coalesce((m->>'pierce')::boolean,false) then typ:=coalesce(case when coalesce((m->>'energy')::boolean,false) then a->'elements'->>1 end,a->'elements'->>0);select array_agg(x.value order by x.ordinality) into targets from jsonb_array_elements_text(s#>'{enemyCombat,elements}') with ordinality x;advantage:=private.scanborn_type_factor(typ,targets)*private.scanborn_weather_factor(typ,s#>>'{weather,key}',(s#>>'{weather,until}')::integer,b.turn_number)>1;end if;
meter:=meter||jsonb_build_object('charge',private.scanborn_overload_charge((meter->>'charge')::integer,meter->>'used','dealt',damage,advantage,eh=0,false));
te:=m->>'tactical';
if te is not null then
pstage:=coalesce(nullif(s->'playerStages','null'::jsonb),'{}'::jsonb); boosted:=coalesce((s->>'playerTacticalBoostUsed')::boolean,false); stage:=coalesce((pstage->>te)::integer,0);
tactical:=private.scanborn_tactical_effect(te,damage,ph,eh,es,stage,boosted,jsonb_build_array(jsonb_build_object('hp',ph,'maxHP',pm)));
es:=(tactical->>'signal')::integer;
if te in ('attack','defence','speed') and tactical->>'outcome'='boost' then
pstage:=jsonb_set(pstage,array[te],tactical->'stage');s:=s||jsonb_build_object('playerStages',pstage,'playerTacticalBoostUsed',tactical->'used');
elsif te='mend' then heal_result:=private.scanborn_wild_squad_heal(s,ph,pm,'mend',.08);s:=heal_result->'state';ph:=(s->>'playerHP')::integer;end if;
end if;
if coalesce((m->>'effect')::boolean,false) then
k:=('{"fire":"burn","magma":"burn","mythfire":"burn","venom":"poison","electric":"paralysis","mythelectric":"paralysis","ice":"freeze","stone":"armour break","metal":"armour break","reef":"armour break","shadow":"blindness","wind":"confusion","light":"disruption","cosmic":"sleep","smoke":"bleeding","water":"life drain","tide":"life drain","nature":"rooted","mythwater":"life drain","mythearth":"life drain"}'::jsonb)->>(a->>'familyId');
if not (coalesce((ec->>'remaining')::integer,0)>0 or coalesce((ec->>'expiresOn')::integer=b.turn_number,false)) then ec:=null;end if;
eff:=private.scanborn_inflict_condition(k,damage,ph,pm,eh,ec,dp,private.scanborn_wild_battle_roll(p_user,p_encounter,b.turn_number,'player','condition'));ph:=(eff->>'attackerHP')::integer;ec:=eff->'targetCondition';
end if;
end if;
end if;
end if;
phase_next:=case when eh=0 then 'enemy_defeated_pending' else 'enemy_response_pending' end;
s:=s||jsonb_build_object('playerHP',ph,'enemyHP',eh,'playerSignal',ps,'enemySignal',es,'playerGuard',guard,'enemyGuard',eg,'enemySurvivalUsed',used,'playerCondition',pc,'enemyCondition',ec,'overload',meter,'phase',phase_next);
update private.wild_battle_sessions set state=s,updated_at=clock_timestamp() where encounter_id=p_encounter;
return jsonb_build_object('allowed',true,'turn',b.turn_number,'move',p_key,'damage',damage,'critical',crit,'skipped',skipped,'state',s);
end;$function$
;
CREATE OR REPLACE FUNCTION private.scanborn_execute_wild_basic_turn(p_user uuid, p_encounter uuid, p_expected_turn integer, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b private.wild_battle_sessions%rowtype; s jsonb; m jsonb; a jsonb; pr jsonb; er jsonb; st jsonb; first_enemy boolean; final_turn integer; begin
if current_user<>'service_role' then raise exception 'Trusted server only' using errcode='42501';end if;
perform 1 from private.wild_encounters where id=p_encounter and user_id=p_user and status='pending' for update;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable');end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
if not found or b.status<>'active' or b.turn_number is distinct from p_expected_turn or b.state->>'phase' is distinct from 'player_action' then return jsonb_build_object('allowed',false,'reason','battle_unavailable');end if;
s:=b.state;a:=s->'playerCombat';
if p_key is null or p_key not in ('guard','jab','physical','energy','breaker','slam','spark','wave','cleave','dash','breach','rush','burst','crash') then return jsonb_build_object('allowed',false,'reason','unsupported_action');end if;
if p_key<>'guard' then
m:=private.scanborn_tactical_move(s->>'playerSpecies',p_key);
if m is null or (p_key<>'jab' and (not coalesce((a->'moves') ? p_key,false) or (a->>'level')::integer is null or coalesce((m->>'level')::integer,101)>(a->>'level')::integer)) or coalesce((s->>'playerSignal')::integer,-1)<coalesce((m->>'cost')::integer,0) then return jsonb_build_object('allowed',false,'reason','move_unavailable');end if;
end if;
first_enemy:=private.scanborn_wild_enemy_first(s,b.turn_number,p_key);
if not first_enemy then
pr:=private.scanborn_execute_wild_player_core(p_user,p_encounter,p_expected_turn,p_key);
if pr->>'allowed' is distinct from 'true' then return pr;end if;
if pr#>>'{state,phase}'='enemy_response_pending' then er:=private.scanborn_execute_wild_counterattack(p_user,p_encounter,p_expected_turn);if er->>'allowed' is distinct from 'true' then raise exception 'Counterattack failed' using errcode='22023';end if;end if;
else
update private.wild_battle_sessions set state=jsonb_set(s,'{phase}','"enemy_response_pending"'::jsonb) where encounter_id=p_encounter;
er:=private.scanborn_execute_wild_counterattack(p_user,p_encounter,p_expected_turn);
if er->>'allowed' is distinct from 'true' then raise exception 'Enemy initiative failed' using errcode='22023';end if;
s:=er->'state';
if s->>'phase'='player_action' then
update private.wild_battle_sessions set turn_number=p_expected_turn where encounter_id=p_encounter;
if (s->>'playerSignal')::integer<coalesce((m->>'cost')::integer,0) then
st:=private.scanborn_condition_turn(s->'playerCondition',p_expected_turn,(s->>'playerHP')::integer,(s->>'playerMaxHP')::integer,p_key<>'guard' and not coalesce((m->>'energy')::boolean,false),private.scanborn_wild_battle_roll(p_user,p_encounter,p_expected_turn,'player','status'));
s:=s||jsonb_build_object('playerHP',st->'hp','playerCondition',st->'condition');
pr:=jsonb_build_object('allowed',true,'move',p_key,'damage',0,'skipped',true,'reason','signal_drained','state',s);
else
pr:=private.scanborn_execute_wild_player_core(p_user,p_encounter,p_expected_turn,p_key);
if pr->>'allowed' is distinct from 'true' then raise exception 'Player response failed' using errcode='22023';end if;
s:=pr->'state';
end if;
if s->>'phase'='enemy_response_pending' then s:=jsonb_set(s,'{phase}','"player_action"'::jsonb);end if;
final_turn:=case when s->>'phase'='player_action' then p_expected_turn+1 else p_expected_turn end;
update private.wild_battle_sessions set state=s,turn_number=final_turn,updated_at=clock_timestamp() where encounter_id=p_encounter;
end if;
end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter;
return jsonb_build_object('allowed',true,'enemyFirst',first_enemy,'playerAction',pr,'enemyAction',er,'turn',b.turn_number,'state',b.state);
end;$function$
;
CREATE OR REPLACE FUNCTION private.scanborn_dispatch_wild_action(p_user uuid, p_encounter uuid, p_expected_turn integer, p_action text, p_key text DEFAULT NULL::text, p_target integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b private.wild_battle_sessions%rowtype; r jsonb; done jsonb; enemy jsonb; begin
if current_user<>'service_role' then raise exception 'Trusted server only' using errcode='42501';end if;
perform 1 from private.wild_encounters where id=p_encounter and user_id=p_user and status='pending' for update;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable');end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
if not found or b.status<>'active' or b.turn_number is distinct from p_expected_turn or b.state->>'phase' is distinct from 'player_action' then return jsonb_build_object('allowed',false,'reason','battle_unavailable');end if;
case p_action
when 'core' then r:=private.scanborn_execute_wild_basic_turn(p_user,p_encounter,p_expected_turn,p_key);
when 'field' then r:=private.scanborn_execute_wild_extension(p_user,p_encounter,p_expected_turn,p_action,p_key);
when 'tactic' then if p_key='jab' then r:=private.scanborn_execute_wild_basic_turn(p_user,p_encounter,p_expected_turn,'jab');else r:=private.scanborn_execute_wild_extension(p_user,p_encounter,p_expected_turn,p_action,p_key);end if;
when 'special' then r:=private.scanborn_execute_wild_extension(p_user,p_encounter,p_expected_turn,p_action,p_key);
when 'role' then r:=private.scanborn_execute_wild_role(p_user,p_encounter,p_expected_turn);
when 'item' then r:=private.scanborn_execute_wild_item(p_user,p_encounter,p_expected_turn,p_key);
when 'switch' then r:=private.scanborn_execute_wild_switch(p_user,p_encounter,p_expected_turn,p_target);
when 'support' then r:=private.scanborn_spend_wild_support(p_user,p_encounter,p_expected_turn,p_key);
when 'surge' then
r:=private.scanborn_execute_wild_surge(p_user,p_encounter,p_expected_turn);
if r->>'allowed'='true' and r#>>'{state,phase}'='enemy_response_pending' then enemy:=private.scanborn_execute_wild_counterattack(p_user,p_encounter,p_expected_turn);if enemy->>'allowed' is distinct from 'true' then raise exception 'Surge counterattack failed' using errcode='22023';end if;end if;
else return jsonb_build_object('allowed',false,'reason','unsupported_action');
end case;
if r->>'allowed' is distinct from 'true' then return r;end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter;
done:=private.scanborn_wild_complete_turn(p_user,p_encounter,b.turn_number);
if done->>'allowed' is distinct from 'true' then raise exception 'Battle completion failed' using errcode='22023';end if;
return done||jsonb_build_object('action',r,'surgeCounterattack',enemy);
end;$function$
;
CREATE OR REPLACE FUNCTION public.scanborn_wild_gateway(p_user uuid, p_operation text, p_encounter uuid DEFAULT NULL::uuid, p_squad text[] DEFAULT NULL::text[], p_revision bigint DEFAULT NULL::bigint, p_turn integer DEFAULT NULL::integer, p_action text DEFAULT NULL::text, p_key text DEFAULT NULL::text, p_target integer DEFAULT NULL::integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare e private.wild_encounters%rowtype; b private.wild_battle_sessions%rowtype; result jsonb; settlement jsonb; begin
if current_user<>'service_role' or p_user is null then raise exception 'Trusted server only' using errcode='42501';end if;
if not private.scanborn_wild_rollout_allowed(p_user) and not exists(select 1 from private.wild_encounters where user_id=p_user and (status='pending' or id=p_encounter)) then return jsonb_build_object('allowed',false,'reason','rollout_disabled');end if;
if p_operation is null or p_operation not in ('status','start','action','settle') then return jsonb_build_object('allowed',false,'reason','unsupported_operation');end if;
if p_operation='status' and p_encounter is null then
select * into e from private.wild_encounters where user_id=p_user and status='pending';
if not found then return jsonb_build_object('allowed',true,'encounter',null,'battle',null,'capabilities',jsonb_build_array('field','tactic','special'));end if;
else
select * into e from private.wild_encounters where id=p_encounter and user_id=p_user;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable');end if;
end if;
if p_operation='status' then
select * into b from private.wild_battle_sessions where encounter_id=e.id;
return jsonb_build_object('allowed',true,'encounter',jsonb_build_object('id',e.id,'barcode',e.barcode,'status',e.status),'battle',case when b.encounter_id is null then null else to_jsonb(b) end,'capabilities',jsonb_build_array('field','tactic','special'));
elsif p_operation='start' then
return private.scanborn_start_wild_from_save(p_user,e.id,p_squad,p_revision)||jsonb_build_object('capabilities',jsonb_build_array('field','tactic','special'));
elsif p_operation='settle' then
return private.scanborn_settle_wild_battle(p_user,e.id);
else
if p_turn is null or p_turn<1 or p_action is null or p_action not in ('core','role','item','switch','support','surge','field','tactic','special') then return jsonb_build_object('allowed',false,'reason','invalid_action');end if;
result:=private.scanborn_dispatch_wild_action(p_user,e.id,p_turn,p_action,p_key,p_target);
if result->>'allowed'='true' and result->>'status' in ('won','lost') then
settlement:=private.scanborn_settle_wild_battle(p_user,e.id);
result:=result||jsonb_build_object('settlement',settlement);
end if;
return result;
end if;
end;$function$
;

-- Preserve explicit trust boundary even on a fresh schema.
revoke all on function private.scanborn_execute_wild_player_core(uuid,uuid,integer,text),
 private.scanborn_execute_wild_basic_turn(uuid,uuid,integer,text),
 private.scanborn_dispatch_wild_action(uuid,uuid,integer,text,text,integer),
 public.scanborn_wild_gateway(uuid,text,uuid,text[],bigint,integer,text,text,integer)
 from public,anon,authenticated;
grant execute on function private.scanborn_execute_wild_player_core(uuid,uuid,integer,text),
 private.scanborn_execute_wild_basic_turn(uuid,uuid,integer,text),
 private.scanborn_dispatch_wild_action(uuid,uuid,integer,text,text,integer),
 public.scanborn_wild_gateway(uuid,text,uuid,text[],bigint,integer,text,text,integer)
 to service_role;
