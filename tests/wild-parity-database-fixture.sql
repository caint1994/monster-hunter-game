-- Disposable database test fixture; no production data or credentials.
create role anon;
create role authenticated;
create role service_role;
create schema private;
grant usage on schema private to service_role;
create table private.wild_encounters(id uuid primary key,user_id uuid not null,status text not null,barcode text not null);
create table private.wild_battle_sessions(encounter_id uuid primary key,rules_version text,state jsonb,turn_number integer,status text,updated_at timestamptz);
grant all on all tables in schema private to service_role;
CREATE OR REPLACE FUNCTION private.scanborn_stage_factor(n integer)
 RETURNS double precision
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$ select case when n>=0 then (3+n)/3.0::double precision else 3.0::double precision/(3-n) end $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_gear_bonus(kind text, tier integer)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select coalesce((case kind when 'fang' then array[4,6,9,12,15] when 'armour' then array[4,6,9,11,13] when 'core' then array[5,8,10,12,15] when 'amulet' then array[2,4,6,8,10] when 'amplifier' then array[4,6,9,12,15] when 'orb' then array[3,5,7,10,12] when 'relic' then array[5,8,12,16,20] when 'charm' then array[5,8,12,16,20] when 'lens' then array[3,5,7,10,12] when 'scope' then array[2,4,6,8,10] end)[case when tier between 0 and 4 then tier+1 else null end],0);
$function$
;
CREATE OR REPLACE FUNCTION private.scanborn_tactical_move(p_species text, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$ declare core constant jsonb:='{"jab":{"name":"Quick Jab","accuracy":100,"crit":5,"gain":5,"power":0.6,"priority":1},"physical":{"level":1,"accuracy":100,"crit":5,"gain":20,"power":1},"slam":{"level":1,"name":"Surge Slam","accuracy":80,"crit":12,"gain":10,"power":1.5,"priority":-1},"energy":{"level":1,"accuracy":95,"crit":5,"cost":35,"power":1,"energy":true,"effect":true},"breaker":{"level":1,"name":"Rift Breaker","accuracy":90,"crit":5,"cost":55,"power":1.55,"pierce":true},"spark":{"level":5,"name":"Signal Tap","accuracy":100,"crit":5,"gain":30,"power":0.65},"wave":{"level":10,"name":"Energy Ripple","accuracy":95,"crit":5,"gain":10,"power":0.55,"energy":true},"cleave":{"level":15,"name":"Razor Arc","accuracy":95,"crit":30,"cost":15,"power":1.15},"dash":{"level":20,"name":"Flash Strike","accuracy":95,"crit":5,"cost":20,"power":1.1,"priority":1},"breach":{"level":30,"name":"Guard Split","accuracy":100,"crit":5,"cost":25,"power":1.05,"pierce":true},"rush":{"level":40,"name":"Pulse Rush","accuracy":90,"crit":5,"cost":40,"power":0.85,"energy":true,"priority":1},"burst":{"level":60,"name":"Resonance Burst","accuracy":85,"crit":10,"cost":55,"power":1.45,"energy":true,"effect":true},"crash":{"level":80,"name":"Titan Crash","accuracy":80,"crit":15,"cost":65,"power":2.4,"priority":-1}}'; specs constant jsonb:='{"Emberfang":{"key":"dash","name":"Cinderstep Strike","power":1,"cost":15},"Blazetail":{"key":"cleave","name":"Midnight Rake","power":1.2,"accuracy":100,"crit":20},"Infernodrake":{"key":"crash","name":"Obsidian Descent","power":2.15,"accuracy":90},"Cindercub":{"key":"spark","name":"Ember Pounce","power":0.55,"gain":35},"Lavabastion":{"key":"breach","name":"Molten Hammer","power":0.95,"cost":20},"Volcanox":{"key":"crash","name":"Caldera Collapse","power":2.15,"accuracy":90},"Tideclaw":{"key":"breach","name":"Tidal Pincer","power":0.95,"cost":20},"Riptalon":{"key":"wave","name":"Spiral Current","power":0.45,"gain":15},"Abyssalord":{"key":"breach","name":"Trench Rend","power":0.95,"cost":20},"Razorfinn":{"key":"dash","name":"Reef Flash","power":1,"cost":15},"Coralith":{"key":"cleave","name":"Coral Shear","power":1.2,"accuracy":100,"crit":20},"Reefrazor":{"key":"breach","name":"Armoured Undertow","power":0.95,"cost":20},"Aquavelle":{"key":"wave","name":"Dolphin Echo","power":0.45,"gain":15},"Pearlora":{"key":"burst","name":"Pearl Resonance","power":1.35,"cost":50},"Tidalume":{"key":"wave","name":"Luminous Current","power":0.45,"gain":15},"Voltrix":{"key":"dash","name":"Static Dash","power":1,"cost":15},"Stormvex":{"key":"rush","name":"Tempest Step","power":0.75,"cost":35},"Thundermaw":{"key":"cleave","name":"Thunder Rake","power":1.2,"accuracy":100,"crit":20},"Mossback":{"key":"breach","name":"Briar Ripper","power":0.95,"cost":20},"Briarhorn":{"key":"crash","name":"Rooted Stampede","power":2.15,"accuracy":90},"Elderbloom":{"key":"wave","name":"Sap Pulse","power":0.45,"gain":15},"Terravex":{"key":"dash","name":"Burrow Blitz","power":1,"cost":15},"Cragclaw":{"key":"cleave","name":"Fault Rend","power":1.2,"accuracy":100,"crit":20},"Tremormaw":{"key":"crash","name":"Seismic Collapse","power":2.15,"accuracy":90},"Gravolith":{"key":"breach","name":"Gravitic Break","power":0.95,"cost":20},"Bouldrake":{"key":"breach","name":"Bedrock Split","power":0.95,"cost":20},"Monolithorn":{"key":"crash","name":"Continental Crush","power":2.15,"accuracy":90},"Frosthorn":{"key":"breach","name":"Rime Break","power":0.95,"cost":20},"Glacierfang":{"key":"cleave","name":"Glacial Rake","power":1.2,"accuracy":100,"crit":20},"Frosttitan":{"key":"crash","name":"Permafrost Crush","power":2.15,"accuracy":90},"Zephyris":{"key":"dash","name":"Crosswind Flash","power":1,"cost":15},"Gustrel":{"key":"rush","name":"Gale Ambush","power":0.75,"cost":35},"Tempestalon":{"key":"rush","name":"Stormfront Rush","power":0.75,"cost":35},"Luminala":{"key":"rush","name":"Radiant Dash","power":0.75,"cost":35},"Prismwing":{"key":"burst","name":"Prismatic Flare","power":1.35,"cost":50},"Solmystra":{"key":"wave","name":"Solar Echo","power":0.45,"gain":15},"Ferravex":{"key":"cleave","name":"Alloy Cutter","power":1.2,"accuracy":100,"crit":20},"Gearmantis":{"key":"breach","name":"Ratchet Split","power":0.95,"cost":20},"Steelarchon":{"key":"crash","name":"Ironfall","power":2.15,"accuracy":90},"Virofang":{"key":"dash","name":"Toxin Blitz","power":1,"cost":15},"Venomcoil":{"key":"burst","name":"Venom Deluge","power":1.35,"cost":50},"Scorpionyx":{"key":"cleave","name":"Barbed Rend","power":1.2,"accuracy":100,"crit":20},"Psionyx":{"key":"rush","name":"Mindflash","power":0.75,"cost":35},"Nebuloom":{"key":"wave","name":"Nebula Echo","power":0.45,"gain":15},"Astralume":{"key":"wave","name":"Astral Harmonics","power":0.45,"gain":15},"Cindergeist":{"key":"rush","name":"Spectral Flicker","power":0.75,"cost":35},"Mourveil":{"key":"burst","name":"Veil Rupture","power":1.35,"cost":50},"Smokewraith":{"key":"spark","name":"Ash Siphon","power":0.55,"gain":35},"Lavathan":{"key":"crash","name":"Magma Cataclysm","power":2.15,"accuracy":90},"Krakenor":{"key":"burst","name":"Abyssal Resonance","power":1.35,"cost":50},"Oaklord":{"key":"wave","name":"Ancient Sap","power":0.45,"gain":15},"Thundoraptor":{"key":"dash","name":"Lightning Talon","power":1,"cost":15}}'; tactics constant jsonb:='{"Emberfang":{"key":"cleave","name":"Ember Pursuit","power":0.92,"tactical":"speed"},"Blazetail":{"key":"dash","name":"Shadow Pounce","power":0.88,"tactical":"speed"},"Infernodrake":{"key":"breach","name":"Obsidian Fang","power":0.84,"tactical":"attack"},"Cindercub":{"key":"cleave","name":"Cinder Fury","power":0.92,"tactical":"attack"},"Lavabastion":{"key":"cleave","name":"Lava Rampart","power":0.92,"tactical":"defence"},"Volcanox":{"key":"breach","name":"Caldera Bulwark","power":0.84,"tactical":"defence"},"Tideclaw":{"key":"cleave","name":"Tidal Bastion","power":0.92,"tactical":"defence"},"Riptalon":{"key":"burst","name":"Current Barrier","power":1.16,"tactical":"defence"},"Abyssalord":{"key":"cleave","name":"Trench Armour","power":0.92,"tactical":"defence"},"Razorfinn":{"key":"cleave","name":"Reef Pursuit","power":0.92,"tactical":"speed"},"Coralith":{"key":"breach","name":"Coral Bastion","power":0.55,"tactical":"defence"},"Reefrazor":{"key":"cleave","name":"Reef Rampart","power":0.92,"tactical":"defence"},"Aquavelle":{"key":"rush","name":"Aqua Renewal","power":0.55,"tactical":"mend"},"Pearlora":{"key":"rush","name":"Pearl Barrier","power":0.54,"tactical":"defence"},"Tidalume":{"key":"burst","name":"Luminous Renewal","power":1.16,"tactical":"mend"},"Voltrix":{"key":"cleave","name":"Arc Pursuit","power":0.92,"tactical":"speed"},"Stormvex":{"key":"dash","name":"Storm Chase","power":0.88,"tactical":"speed"},"Thundermaw":{"key":"dash","name":"Thunder Pounce","power":0.88,"tactical":"attack"},"Mossback":{"key":"cleave","name":"Moss Armour","power":0.72,"tactical":"defence"},"Briarhorn":{"key":"breach","name":"Root Rampart","power":0.84,"tactical":"defence"},"Elderbloom":{"key":"burst","name":"Verdant Renewal","power":1.16,"tactical":"mend"},"Terravex":{"key":"cleave","name":"Sand Pursuit","power":0.92,"tactical":"speed"},"Cragclaw":{"key":"breach","name":"Crag Fury","power":0.84,"tactical":"attack"},"Tremormaw":{"key":"cleave","name":"Seismic Fury","power":0.92,"tactical":"attack"},"Gravolith":{"key":"cleave","name":"Stone Bulwark","power":0.92,"tactical":"defence"},"Bouldrake":{"key":"cleave","name":"Boulder Bastion","power":0.92,"tactical":"defence"},"Monolithorn":{"key":"breach","name":"Monolith Barrier","power":0.84,"tactical":"defence"},"Frosthorn":{"key":"cleave","name":"Frost Armour","power":0.72,"tactical":"defence"},"Glacierfang":{"key":"breach","name":"Ice Bastion","power":0.84,"tactical":"defence"},"Frosttitan":{"key":"breach","name":"Glacial Rampart","power":0.84,"tactical":"defence"},"Zephyris":{"key":"cleave","name":"Slipstream Cut","power":1.05,"tactical":"speed"},"Gustrel":{"key":"burst","name":"Gale Ascendant","power":1.16,"tactical":"speed"},"Tempestalon":{"key":"dash","name":"Tempest Pursuit","power":0.88,"tactical":"speed"},"Luminala":{"key":"burst","name":"Lightstream","power":1.16,"tactical":"speed"},"Prismwing":{"key":"rush","name":"Prism Disruption","power":0.79,"tactical":"drain"},"Solmystra":{"key":"burst","name":"Solar Renewal","power":1.16,"tactical":"mend"},"Ferravex":{"key":"breach","name":"Steel Fury","power":0.84,"tactical":"attack"},"Gearmantis":{"key":"cleave","name":"Gear Bulwark","power":0.92,"tactical":"defence"},"Steelarchon":{"key":"breach","name":"Steel Rampart","power":0.84,"tactical":"defence"},"Virofang":{"key":"rush","name":"Venom Pursuit","power":0.68,"tactical":"speed"},"Venomcoil":{"key":"rush","name":"Toxic Disruption","power":0.68,"tactical":"drain"},"Scorpionyx":{"key":"breach","name":"Barbed Disruption","power":0.84,"tactical":"drain"},"Psionyx":{"key":"burst","name":"Mindshift","power":1.16,"tactical":"speed"},"Nebuloom":{"key":"burst","name":"Nebular Shield","power":1.16,"tactical":"defence"},"Astralume":{"key":"burst","name":"Astral Renewal","power":1.16,"tactical":"mend"},"Cindergeist":{"key":"burst","name":"Phantom Pursuit","power":1.16,"tactical":"speed"},"Mourveil":{"key":"rush","name":"Veil Disruption","power":0.68,"tactical":"drain"},"Smokewraith":{"key":"rush","name":"Ash Disruption","power":0.68,"tactical":"drain"},"Lavathan":{"key":"breach","name":"Molten Wrath","power":0.84,"tactical":"attack"},"Krakenor":{"key":"rush","name":"Trench Disruption","power":0.68,"tactical":"drain"},"Oaklord":{"key":"burst","name":"Ancient Renewal Strike","power":1.16,"tactical":"mend"},"Thundoraptor":{"key":"rush","name":"Storm Ascendant","power":0.68,"tactical":"speed"}}'; base jsonb; v jsonb; begin base:=core->p_key; if base is null then return null; end if; v:=specs->p_species; if v->>'key'=p_key then return base||(v-'key'); end if; v:=tactics->p_species; if v->>'key'=p_key then return base||(v-'key'); end if; return base; end; $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_condition_turn(p_condition jsonb, p_turn integer, p_hp integer, p_max_hp integer, p_physical boolean, p_roll double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare k text; rem integer; last_turn integer; expires integer; loss integer:=0; skip boolean:=false; c jsonb:=p_condition;
begin
if p_turn is null or p_hp is null or p_max_hp is null or p_hp<1 or p_hp>p_max_hp or p_physical is null or p_roll is null or p_roll<0 or p_roll>=1 then raise exception 'Invalid condition inputs' using errcode='22023'; end if;
if c is null or c='null'::jsonb then return jsonb_build_object('hp',p_hp,'condition',null,'skip',false,'damage',0); end if;
k:=c->>'kind'; rem:=(c->>'remaining')::integer; last_turn:=(c->>'lastTurn')::integer; expires:=(c->>'expiresOn')::integer;
if k is null or rem is null or last_turn is null or k not in ('burn','poison','paralysis','rooted','blindness','confusion','sleep','bleeding','signal jam','freeze','armour break','disruption') then raise exception 'Invalid condition' using errcode='22023'; end if;
if rem<=0 and expires is distinct from p_turn then return jsonb_build_object('hp',p_hp,'condition',null,'skip',false,'damage',0); end if;
if last_turn=p_turn then return jsonb_build_object('hp',p_hp,'condition',c,'skip',false,'damage',0); end if;
if rem<=0 then return jsonb_build_object('hp',p_hp,'condition',null,'skip',false,'damage',0); end if;
if k='burn' or k='poison' or (p_physical and k='bleeding') then loss:=least(p_hp-1,ceil(p_max_hp*(case k when 'burn' then .05::double precision when 'poison' then .08::double precision else .06::double precision end))::integer);
elsif k='confusion' and p_roll<.25 then loss:=least(p_hp-1,ceil(p_max_hp*.06::double precision)::integer); skip:=true;
elsif k in ('freeze','sleep') then skip:=true;
end if;
c:=c||jsonb_build_object('remaining',rem-1,'lastTurn',p_turn);
if rem=1 then c:=c||jsonb_build_object('expiresOn',p_turn); end if;
return jsonb_build_object('hp',p_hp-loss,'condition',c,'skip',skip,'damage',loss);
end; $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_move_damage(p_level integer, p_power double precision, p_attack double precision, p_defence double precision, p_typed boolean, p_breaker boolean, p_affinity double precision, p_attacker_role text, p_defender_role text, p_fang double precision, p_armour double precision, p_ferocious double precision, p_resilient double precision, p_charm double precision, p_attack_stage integer, p_defence_stage integer, p_attacker_condition text, p_defender_condition text, p_traits double precision)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare offense double precision; resistance double precision; boost double precision; disruption double precision; armour_break double precision; damage double precision;
begin
if p_level is null or p_power is null or p_attack is null or p_defence is null or p_typed is null or p_breaker is null or p_affinity is null or p_traits is null or p_attack_stage is null or p_defence_stage is null or p_fang is null or p_armour is null or p_ferocious is null or p_resilient is null or p_charm is null or p_power<0 or p_attack<1 or p_defence<1 or p_affinity<=0 or p_traits<=0 or p_attack_stage not between -3 and 3 or p_defence_stage not between -3 and 3 then raise exception 'Invalid combat inputs' using errcode='22023'; end if;
offense:=p_attack*(case when p_attacker_role='attacker' then 1.12::double precision else 1 end)*(1+p_fang+p_ferocious);
resistance:=p_defence*(case when p_defender_role='tank' then 1.12::double precision else 1 end)*(1+p_armour+p_resilient);
boost:=private.scanborn_stage_factor(p_attack_stage)/private.scanborn_stage_factor(p_defence_stage);
disruption:=case when (p_typed and p_attacker_condition='disruption') or (not p_typed and p_attacker_condition='burn') then .8 else 1 end;
armour_break:=case when not p_typed and p_defender_condition='armour break' then .8 else 1 end;
damage:=(2+greatest(1,least(100,p_level))*.35::double precision)*p_power*offense*boost*disruption*p_traits/greatest(1,resistance*armour_break*(case when p_breaker then .65::double precision else 1 end));
return greatest(1,floor(damage*p_affinity*(1+case when p_typed then p_charm else 0 end)+.5)::integer);
end; $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_overload_charge(p_charge integer, p_used text, p_event text, p_damage integer, p_advantage boolean, p_knockout boolean, p_guarded boolean)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case when p_charge is null or p_charge not between 0 and 100 then null when p_used is not null or coalesce(p_damage,0)<=0 then p_charge when p_event='dealt' then least(100,p_charge+10+case when p_advantage then 5 else 0 end+case when p_knockout then 15 else 0 end) when p_event='received' then least(100,p_charge+8+case when p_guarded then 12 else 0 end) else p_charge end $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_overload_disrupted(p_target text, p_monster text, p_until integer, p_turn integer)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select coalesce(p_target=p_monster and p_until>p_turn,false) $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_passive_damage_factor(a text, d text, typed boolean, elemental boolean, hp integer, max_hp integer)
 RETURNS double precision
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select (case when elemental and a='blaze' and hp<max_hp*.3::double precision then 1.3::double precision else 1 end)*(case when not typed and d='fortress' then .85::double precision else 1 end) $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_passive_survival(p text, hp integer, max_hp integer, damage integer, used boolean)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case when p in ('phoenix','sturdy') and hp>1 and hp=max_hp and damage>=hp and not used then jsonb_build_object('damage',hp-1,'used',true,'triggered',true) else jsonb_build_object('damage',damage,'used',used,'triggered',false) end $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_type_factor(p_attack text, p_targets text[])
 RETURNS numeric
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare chart constant jsonb:='{"fire":["leaf","frost"],"water":["fire","earth"],"earth":["electric","toxic"],"electric":["water","wind"],"frost":["wind","leaf"],"leaf":["water","earth"],"shadow":["psychic","metal"],"light":["shadow","undead"],"wind":["toxic","undead"],"toxic":["light","psychic"],"metal":["frost","light"],"psychic":["electric","metal"],"undead":["fire","shadow"]}'; t text; score integer:=0;
begin
 if p_attack is null or not (chart ? p_attack) or p_targets is null or cardinality(p_targets) not between 1 and 2 then raise exception 'Invalid elemental matchup' using errcode='22023'; end if;
 if cardinality(p_targets)=2 and p_targets[1]=p_targets[2] then raise exception 'Duplicate target element' using errcode='22023'; end if;
 foreach t in array p_targets loop
 if t is null or not (chart ? t) then raise exception 'Invalid target element' using errcode='22023'; end if;
 score:=score+(chart->p_attack ? t)::integer-(chart->t ? p_attack)::integer;
 end loop;
 return case when score>0 then 2 when score<0 then 0.5 else 1 end;
end; $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_weather_factor(p_type text, p_weather text, p_until integer, p_turn integer)
 RETURNS numeric
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
select case when p_until is null or p_turn is null or p_until<p_turn then 1
when (p_weather,p_type) in (('heat','fire'),('rain','water'),('snow','frost'),('snow','wind'),('sand','earth'),('sand','metal'),('storm','electric'),('growth','leaf'),('growth','toxic'),('eclipse','shadow'),('eclipse','undead'),('dawn','light'),('dawn','psychic')) then 1.25
when (p_weather,p_type) in (('heat','water'),('rain','fire'),('snow','leaf'),('sand','wind'),('storm','metal'),('growth','earth'),('eclipse','light'),('dawn','shadow')) then .75 else 1 end;
$function$
;
CREATE OR REPLACE FUNCTION private.scanborn_wild_squad_heal(p_state jsonb, p_hp integer, p_maxhp integer, p_mode text, p_percent numeric)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare roster jsonb; active_idx integer; n integer; i integer; m jsonb; h integer; mh integer; healed integer:=0; total integer:=0; target integer; best numeric; ratio numeric; amount integer; key text; begin
if p_hp is null or p_maxhp is null or p_hp not between 1 and p_maxhp or p_mode is null or p_mode not in ('team','mend') or p_percent is null or p_percent not between 0 and 1 then raise exception 'Invalid healing state' using errcode='22023';end if;
if jsonb_typeof(p_state->'playerSquad')='array' and jsonb_typeof(p_state->'squad')='array' then raise exception 'Ambiguous squad state' using errcode='22023';end if;
key:=case when jsonb_typeof(p_state->'playerSquad')='array' then 'playerSquad' when jsonb_typeof(p_state->'squad')='array' then 'squad' else null end;
if key is null then amount:=least(p_maxhp-p_hp,ceil(p_maxhp*p_percent)::integer);return jsonb_build_object('state',p_state||jsonb_build_object('playerHP',p_hp+amount),'healed',amount,'totalHealed',amount);end if;
roster:=p_state->key;active_idx:=(p_state->>'activeSquadIndex')::integer;n:=jsonb_array_length(roster);
if n not between 1 and 3 or active_idx is null or active_idx not between 0 and n-1 then raise exception 'Invalid squad index' using errcode='22023';end if;
if (roster->active_idx->>'maxHP')::integer is distinct from p_maxhp then raise exception 'Active HP mismatch' using errcode='22023';end if;
roster:=jsonb_set(roster,array[active_idx::text,'hp'],to_jsonb(p_hp));
for i in 0..n-1 loop
m:=roster->i;h:=(m->>'hp')::integer;mh:=(m->>'maxHP')::integer;
if jsonb_typeof(m) is distinct from 'object' or h is null or mh is null or mh<1 or h not between 0 and mh then raise exception 'Invalid squad member' using errcode='22023';end if;
if h>0 and h<mh then
if p_mode='team' then amount:=least(mh-h,ceil(mh*p_percent)::integer);roster:=jsonb_set(roster,array[i::text,'hp'],to_jsonb(h+amount));total:=total+amount;if i=active_idx then healed:=amount;end if;
else ratio:=h::numeric/mh;if target is null or ratio<best or (ratio=best and i=active_idx) then best:=ratio;target:=i;end if;end if;
end if;
end loop;
if p_mode='mend' and target is not null then h:=(roster->target->>'hp')::integer;mh:=(roster->target->>'maxHP')::integer;amount:=least(mh-h,ceil(mh*p_percent)::integer);roster:=jsonb_set(roster,array[target::text,'hp'],to_jsonb(h+amount));total:=amount;if target=active_idx then healed:=amount;end if;end if;
return jsonb_build_object('state',p_state||jsonb_build_object(key,roster,'playerHP',p_hp+healed),'healed',healed,'totalHealed',total);
end;$function$
;
CREATE OR REPLACE FUNCTION private.scanborn_core_signal(p_species text, p_key text, p_signal integer, p_hit boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$ declare m jsonb:=private.scanborn_tactical_move(p_species,p_key); c integer; g integer; begin if p_signal is null or p_signal not between 0 and 100 or m is null or p_hit is null then return jsonb_build_object('allowed',false,'signal',p_signal,'spent',0,'gained',0); end if; c:=coalesce((m->>'cost')::integer,0); if p_signal<c then return jsonb_build_object('allowed',false,'signal',p_signal,'spent',0,'gained',0); end if; g:=case when p_hit then least(coalesce((m->>'gain')::integer,0),100-p_signal+c) else 0 end; return jsonb_build_object('allowed',true,'signal',p_signal-c+g,'spent',c,'gained',g); end; $function$
;
CREATE OR REPLACE FUNCTION private.scanborn_core_hit(p_species text, p_key text, p_damage integer, p_gear text, p_tier integer, p_blind boolean, p_accuracy_roll double precision, p_crit_roll double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare m jsonb:=private.scanborn_tactical_move(p_species,p_key); acc integer; crit integer; hit boolean; critical boolean; begin
if m is null or p_damage is null or p_damage<1 or p_damage>1000000 or p_blind is null or p_accuracy_roll is null or p_accuracy_roll<0 or p_accuracy_roll>=1 or p_crit_roll is null or p_crit_roll<0 or p_crit_roll>=1 then raise exception 'Invalid hit inputs' using errcode='22023'; end if;
acc:=least(100,(m->>'accuracy')::integer+case when p_gear='lens' then private.scanborn_gear_bonus('lens',p_tier) else 0 end-case when p_blind then 20 else 0 end);
crit:=least(100,(m->>'crit')::integer+case when p_gear='scope' then private.scanborn_gear_bonus('scope',p_tier) else 0 end);
hit:=p_accuracy_roll*100<acc;critical:=hit and p_crit_roll*100<crit;
return jsonb_build_object('damage',case when not hit then 0 when critical then round(p_damage::numeric*1.5)::integer else p_damage end,'hit',hit,'critical',critical,'accuracy',acc,'crit',crit);
end; $function$
;
-- Neutral personality and deterministic roll for isolated combat tests.
create function private.scanborn_solo_factor_rarity(text,text,text,integer,integer,boolean,text) returns double precision language sql immutable as $$select 1.0::double precision$$;
create function private.scanborn_wild_battle_roll(uuid,uuid,integer,text,text) returns double precision language sql immutable as $$select 0.5::double precision$$;
create function private.scanborn_standard_move_multiplier(text,integer,text,integer,boolean) returns double precision language sql immutable as $$select 1.0::double precision$$;
create function private.scanborn_wild_enemy_first(jsonb,integer,text) returns boolean language sql immutable as $$select false$$;
-- Counterattack test double: real turn consumption, no damage. Actual
-- counterattack/settlement are unchanged and tested separately.
create function private.scanborn_execute_wild_counterattack(p_user uuid,p_encounter uuid,p_expected_turn integer) returns jsonb language plpgsql as $$
declare s jsonb; begin
update private.wild_battle_sessions set state=jsonb_set(state,'{phase}','"player_action"'),turn_number=turn_number+1 where encounter_id=p_encounter and turn_number=p_expected_turn returning state into s;
return jsonb_build_object('allowed',s is not null,'state',s,'move','guard','damage',0,'turn',p_expected_turn+1);
end;$$;
CREATE OR REPLACE FUNCTION private.scanborn_wild_player_raw(p_state jsonb, p_turn integer, p_key text)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare a jsonb:=p_state->'playerCombat'; d jsonb:=p_state->'enemyCombat'; m jsonb:=private.scanborn_tactical_move(p_state->>'playerSpecies',p_key); typed boolean; pierce boolean; atk text; def text; typ text; targets text[]; affinity double precision:=1; traits double precision; ap text; dp text; ac text; dc text; hp integer:=(p_state->>'playerHP')::integer; mh integer:=(p_state->>'playerMaxHP')::integer; eh integer:=(p_state->>'enemyHP')::integer; em integer:=(p_state->>'enemyMaxHP')::integer; power double precision; raw integer; lvl integer:=(a->>'level')::integer; begin
if jsonb_typeof(a) is distinct from 'object' or jsonb_typeof(d) is distinct from 'object' or m is null or lvl is null then raise exception 'Missing player combat snapshot' using errcode='22023';end if;
typed:=coalesce((m->>'energy')::boolean,false);pierce:=coalesce((m->>'pierce')::boolean,false);
atk:=case when typed then 'specialAttack' else 'attack' end;def:=case when typed then 'specialDefence' else 'defence' end;
if pierce then power:=(m->>'power')::double precision;else
typ:=coalesce(case when typed then a->'elements'->>1 end,a->'elements'->>0);
select array_agg(x.value order by x.ordinality) into targets from jsonb_array_elements_text(d->'elements') with ordinality x;
affinity:=private.scanborn_type_factor(typ,targets)*private.scanborn_weather_factor(typ,p_state#>>'{weather,key}',(p_state#>>'{weather,until}')::integer,p_turn);
power:=private.scanborn_standard_move_multiplier(a->>'familyId',coalesce((a->>'formIndex')::integer,0),case when p_state->>'playerSpecies'='Luminala' then 'Luminox' else p_state->>'playerSpecies' end,lvl,typed);
end if;
ap:=a->>'passive';dp:=d->>'passive';if private.scanborn_overload_disrupted(p_state#>>'{overload,target}',p_state->>'enemyId',(p_state#>>'{overload,until}')::integer,p_turn) then dp:=null;end if;
traits:=private.scanborn_solo_factor_rarity(a->>'barcode',atk,ap,hp,mh,false,a->>'rarity')/private.scanborn_solo_factor_rarity(d->>'barcode',def,dp,eh,em,false,d->>'rarity')*private.scanborn_passive_damage_factor(ap,dp,typed,not pierce,hp,mh);
if coalesce((p_state#>>'{playerCondition,remaining}')::integer,0)>0 or (p_state#>>'{playerCondition,expiresOn}')::integer=p_turn then ac:=p_state#>>'{playerCondition,kind}';end if;
if coalesce((p_state#>>'{enemyCondition,remaining}')::integer,0)>0 or (p_state#>>'{enemyCondition,expiresOn}')::integer=p_turn then dc:=p_state#>>'{enemyCondition,kind}';end if;
raw:=private.scanborn_move_damage(lvl,power,(a->'stats'->>atk)::double precision,(d->'stats'->>def)::double precision,typed,pierce,affinity,a->>'role',d->>'role',case when a->>'gear'='fang' then private.scanborn_gear_bonus('fang',(a->>'gearTier')::integer)/100.0 else 0 end,case when d->>'gear'='armour' then private.scanborn_gear_bonus('armour',(d->>'gearTier')::integer)/100.0 else 0 end,case when a->>'trait' in ('Fierce','Mutated') then .05 when a->>'trait'='Adaptable' then .03 else 0 end,case when d->>'trait' in ('Resilient','Mutated') then .05 when d->>'trait'='Adaptable' then .03 else 0 end,case when a->>'gear'='charm' then private.scanborn_gear_bonus('charm',(a->>'gearTier')::integer)/100.0 else 0 end,coalesce((p_state#>>'{playerStages,attack}')::integer,0),coalesce((p_state#>>'{enemyStages,defence}')::integer,0),ac,dc,traits);
return case when pierce then raw else greatest(1,floor(raw*(m->>'power')::double precision+.5)::integer) end;
end;$function$
;
CREATE OR REPLACE FUNCTION private.scanborn_wild_complete_turn(p_user uuid, p_encounter uuid, p_expected_turn integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 SET search_path TO ''
AS $function$
declare b private.wild_battle_sessions%rowtype; s jsonb; outcome text; replacement jsonb; registry text; roster jsonb; hp integer; eh integer; begin
if current_user<>'service_role' then raise exception 'Trusted server only' using errcode='42501';end if;
select status into registry from private.wild_encounters where id=p_encounter and user_id=p_user for update;
if not found then return jsonb_build_object('allowed',false,'reason','encounter_unavailable');end if;
select * into b from private.wild_battle_sessions where encounter_id=p_encounter for update;
if not found then return jsonb_build_object('allowed',false,'reason','battle_unavailable');end if;
if b.status in ('won','lost') then return jsonb_build_object('allowed',true,'status',b.status,'turn',b.turn_number,'state',b.state,'alreadyCompleted',true);end if;
if registry<>'pending' or b.turn_number is distinct from p_expected_turn then return jsonb_build_object('allowed',false,'reason','battle_unavailable');end if;
s:=b.state;hp:=(s->>'playerHP')::integer;eh:=(s->>'enemyHP')::integer;
if s->>'phase'='enemy_defeated_pending' and eh=0 and hp>0 then outcome:='won';
elsif s->>'phase'='player_defeated_pending' and hp=0 and eh>0 then
if jsonb_typeof(s->'squad')='array' and jsonb_typeof(s->'playerSquad')='array' then raise exception 'Ambiguous squad state' using errcode='22023';end if;
roster:=case when jsonb_typeof(s->'playerSquad')='array' then s->'playerSquad' when jsonb_typeof(s->'squad')='array' then s->'squad' else null end;
if roster is not null then
if (s->>'activeSquadIndex')::integer is null or (s->>'activeSquadIndex')::integer not between 0 and jsonb_array_length(roster)-1 then raise exception 'Invalid active squad' using errcode='22023';end if;
if exists(select 1 from jsonb_array_elements(roster) with ordinality x(m,ord) where ord-1<>(s->>'activeSquadIndex')::integer and (m->>'hp')::integer>0) then
replacement:=private.scanborn_execute_wild_switch(p_user,p_encounter,p_expected_turn,null);
if replacement->>'allowed' is distinct from 'true' then raise exception 'Replacement failed' using errcode='22023';end if;
return jsonb_build_object('allowed',true,'status','active','turn',replacement->'turn','state',replacement->'state','replacement',replacement);
end if;
end if;
outcome:='lost';
elsif s->>'phase'='player_action' and hp>0 and eh>0 then return jsonb_build_object('allowed',true,'status','active','turn',b.turn_number,'state',s);
else return jsonb_build_object('allowed',false,'reason','invalid_completion_state');end if;
s:=s||jsonb_build_object('phase','completed','outcome',outcome,'settlementPending',true);
update private.wild_battle_sessions set status=outcome,state=s,updated_at=clock_timestamp() where encounter_id=p_encounter;
return jsonb_build_object('allowed',true,'status',outcome,'turn',b.turn_number,'state',s,'alreadyCompleted',false);
end;$function$
;
