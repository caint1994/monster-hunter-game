-- Pre-migration wild combat functions for disposable test databases.
CREATE OR REPLACE FUNCTION private.scanborn_overload_available(p_charge integer, p_used text, p_hp integer, p_maxhp integer, p_enemy_hp integer, p_key text, p_reboot boolean, p_enemy_passive boolean)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select coalesce(p_charge=100 and p_used is null and p_hp>0 and p_hp<=p_maxhp and p_enemy_hp>0 and case p_key when 'heal' then p_hp<p_maxhp when 'reboot' then p_reboot when 'disrupt' then p_enemy_passive when 'amplify' then true when 'firewall' then true when 'surge' then true else false end,false) $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_overload_charge(p_charge integer, p_used text, p_event text, p_damage integer, p_advantage boolean, p_knockout boolean, p_guarded boolean)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case when p_charge is null or p_charge not between 0 and 100 then null when p_used is not null or coalesce(p_damage,0)<=0 then p_charge when p_event='dealt' then least(100,p_charge+10+case when p_advantage then 5 else 0 end+case when p_knockout then 15 else 0 end) when p_event='received' then least(100,p_charge+8+case when p_guarded then 12 else 0 end) else p_charge end $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_overload_support(p_key text, p_charge integer, p_used text, p_hp integer, p_maxhp integer, p_enemy_hp integer, p_condition jsonb, p_stages jsonb, p_enemy_passive boolean, p_enemy_id text, p_turn integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare stages jsonb:=coalesce(p_stages,'{}'::jsonb); cond jsonb:=p_condition; h integer:=p_hp; healed integer:=0; reboot boolean; tgt text; expiry integer; begin
if jsonb_typeof(stages)<>'object' or p_turn is null or p_turn<0 or p_turn>2147483644 then raise exception 'Invalid support state' using errcode='22023'; end if;
select exists(select 1 from jsonb_each_text(stages) x where x.value::integer<0) or (cond is not null and cond<>'null'::jsonb) into reboot;
if p_key is null or p_key not in ('heal','reboot','disrupt','amplify','firewall') or not private.scanborn_overload_available(p_charge,p_used,p_hp,p_maxhp,p_enemy_hp,p_key,reboot,p_enemy_passive) or (p_key='disrupt' and coalesce(p_enemy_id,'')='') then return jsonb_build_object('allowed',false); end if;
if p_key='heal' then healed:=least(p_maxhp-h,ceil(p_maxhp::numeric*.4)::integer); h:=h+healed;
elsif p_key='reboot' then cond:=null; select coalesce(jsonb_object_agg(x.key,greatest(0,x.value::integer)),'{}'::jsonb) into stages from jsonb_each_text(stages) x;
elsif p_key='disrupt' then tgt:=p_enemy_id;expiry:=p_turn+3;end if;
return jsonb_build_object('allowed',true,'charge',0,'used',p_key,'hp',h,'healed',healed,'condition',cond,'stages',stages,'amplify',p_key='amplify','firewall',p_key='firewall','disruptTarget',tgt,'disruptUntil',expiry,'consumesTurn',false);
end; $function$

;
CREATE OR REPLACE FUNCTION private.scanborn_spend_wild_support(p_user uuid, p_encounter uuid, p_expected_turn integer, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b private.wild_battle_sessions%rowtype; s jsonb; meter jsonb; effect jsonb; begin
if current_user <> 'service_role' then raise exception 'Trusted server only' using errcode='42501'; end if;
perform 1 from private.wild_encounters where id=p_encounter and user_id=p_user and status='pending' for update;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable'); end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
if not found or b.status<>'active' then return jsonb_build_object('allowed',false,'reason','battle_unavailable'); end if;
if p_expected_turn is distinct from b.turn_number then return jsonb_build_object('allowed',false,'reason','stale_turn'); end if;
s:=b.state; meter:=s->'overload';
if jsonb_typeof(meter) is distinct from 'object' then return jsonb_build_object('allowed',false,'reason','state_unavailable'); end if;
effect:=private.scanborn_overload_support(p_key,(meter->>'charge')::integer,meter->>'used',(s->>'playerHP')::integer,(s->>'playerMaxHP')::integer,(s->>'enemyHP')::integer,s->'playerCondition',s->'playerStages',(s->>'enemyHasPassive')::boolean,s->>'enemyId',b.turn_number);
if effect->>'allowed'<>'true' then return jsonb_build_object('allowed',false,'reason','unavailable'); end if;
s:=s||jsonb_build_object('playerHP',effect->'hp','playerCondition',effect->'condition','playerStages',effect->'stages','overload',meter||jsonb_build_object('charge',0,'used',p_key,'amplify',effect->'amplify','firewall',effect->'firewall','target',effect->'disruptTarget','until',effect->'disruptUntil'));
update private.wild_battle_sessions set state=s,updated_at=clock_timestamp() where encounter_id=p_encounter;
return jsonb_build_object('allowed',true,'turn',b.turn_number,'state',s);
end; $function$

;
CREATE OR REPLACE FUNCTION private.scanborn_spend_wild_surge(p_user uuid, p_encounter uuid, p_expected_turn integer, p_raw_damage integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b private.wild_battle_sessions%rowtype; s jsonb; meter jsonb; move jsonb; effect jsonb; survival jsonb; hp integer; maxhp integer; ehp integer; emax integer; damage integer; guard boolean; begin
if current_user <> 'service_role' then raise exception 'Trusted server only' using errcode='42501'; end if;
perform 1 from private.wild_encounters where id=p_encounter and user_id=p_user and status='pending' for update;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable'); end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
if not found or b.status<>'active' then return jsonb_build_object('allowed',false,'reason','battle_unavailable'); end if;
if p_expected_turn is distinct from b.turn_number then return jsonb_build_object('allowed',false,'reason','stale_turn'); end if;
s:=b.state; meter:=s->'overload';
if s->>'phase' is distinct from 'player_action' or jsonb_typeof(meter) is distinct from 'object' or p_raw_damage is null or p_raw_damage not between 1 and 1000000 then return jsonb_build_object('allowed',false,'reason','invalid_state'); end if;
hp:=(s->>'playerHP')::integer; maxhp:=(s->>'playerMaxHP')::integer; ehp:=(s->>'enemyHP')::integer; emax:=(s->>'enemyMaxHP')::integer; guard:=(s->>'enemyGuard')::boolean;
if not private.scanborn_overload_available((meter->>'charge')::integer,meter->>'used',hp,maxhp,ehp,'surge',false,false) or emax is null or ehp>emax or guard is null or jsonb_typeof(s->'enemySurvivalUsed') is distinct from 'boolean' or jsonb_typeof(s->'playerGuard') is distinct from 'boolean' then return jsonb_build_object('allowed',false,'reason','unavailable'); end if;
move:=private.scanborn_surge_move(s->>'playerSpecies'); if move is null then return jsonb_build_object('allowed',false,'reason','unknown_species'); end if;
damage:=p_raw_damage; if guard then damage:=greatest(1,ceil(damage::numeric*case when move->>'effect'='pierce' then .8 else .5 end)::integer); end if;
survival:=private.scanborn_passive_survival(s->>'enemyPassive',ehp,emax,damage,(s->>'enemySurvivalUsed')::boolean);
damage:=least(ehp,(survival->>'damage')::integer); ehp:=ehp-damage;
effect:=private.scanborn_surge_effect(move->>'effect',damage,hp,maxhp,ehp,(s->>'playerSignal')::integer,(s->>'enemySignal')::integer,s->'playerStages',s->'enemyStages',(s->>'playerGuard')::boolean);
s:=s||jsonb_build_object('playerHP',effect->'hp','enemyHP',ehp,'enemyGuard',false,'enemySurvivalUsed',survival->'used','playerSignal',effect->'signal','enemySignal',effect->'enemySignal','playerStages',effect->'playerStages','enemyStages',effect->'enemyStages','playerGuard',effect->'guard','overload',meter||jsonb_build_object('charge',0,'used','surge'),'phase',case when ehp=0 then 'enemy_defeated_pending' else 'enemy_response_pending' end);
update private.wild_battle_sessions set state=s,updated_at=clock_timestamp() where encounter_id=p_encounter;
return jsonb_build_object('allowed',true,'turn',b.turn_number,'damage',damage,'move',move,'state',s);
end; $function$

;
