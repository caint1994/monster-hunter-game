-- Catalogue-only fixture: sampled from the live rules version; no player data.
create schema if not exists private;
create table if not exists private.wild_species_identity(rules_version text,species text,family text,family_index integer,form_index integer,elements text[],role text,passives text[],primary key(rules_version,species));
create table if not exists private.wild_species_stats(rules_version text,species text,base_stats integer[],primary key(rules_version,species));
insert into private.wild_species_identity values('138.10.1','Emberfang','fire',0,0,array['fire'],'attacker',array['blaze','hunt','phoenix']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Emberfang',array[96,125,92,104,84,110]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Blazetail','fire',0,1,array['fire','shadow'],'attacker',array['hunt','fleet','blaze']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Blazetail',array[97,116,95,116,89,101]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Infernodrake','fire',0,2,array['fire','earth'],'attacker',array['blaze','shell','phoenix']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Infernodrake',array[96,112,95,99,83,91]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Tideclaw','water',1,0,array['water'],'tank',array['shell','tide','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Tideclaw',array[100,95,93,85,95,85]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Riptalon','water',1,1,array['water','wind'],'tank',array['fang','fleet','tide']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Riptalon',array[97,82,92,95,98,76]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Abyssalord','water',1,2,array['water','shadow'],'tank',array['tide','veil','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Abyssalord',array[106,88,100,83,97,66]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Voltrix','electric',2,0,array['electric'],'attacker',array['fleet','charge','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Voltrix',array[95,127,87,103,87,135]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Stormvex','electric',2,1,array['electric','wind'],'attacker',array['fang','fleet','charge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Stormvex',array[92,114,86,112,92,126]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Thundermaw','electric',2,2,array['electric','light'],'attacker',array['charge','hunt','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Thundermaw',array[93,112,88,96,85,116]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Mossback','nature',3,0,array['leaf'],'support',array['shell','fang','hunt']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Mossback',array[106,98,97,94,106,88]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Briarhorn','nature',3,1,array['leaf','earth'],'support',array['shell','hunt','sturdy']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Briarhorn',array[103,85,97,104,110,79]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Elderbloom','nature',3,2,array['leaf','light'],'support',array['veil','pulse','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Elderbloom',array[108,87,102,91,106,69]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Terravex','shadow',4,0,array['earth'],'attacker',array['fleet','veil','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Terravex',array[100,126,96,79,81,113]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Cragclaw','shadow',4,1,array['earth'],'attacker',array['fang','hunt','sturdy']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Cragclaw',array[98,114,97,91,86,104]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Tremormaw','shadow',4,2,array['earth'],'attacker',array['hunt','shell','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Tremormaw',array[108,121,105,81,87,94]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Frosthorn','ice',5,0,array['frost'],'disruptor',array['shell','cold','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Frosthorn',array[109,113,109,92,104,88]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Glacierfang','ice',5,1,array['frost','shadow'],'disruptor',array['fang','fleet','cold']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Glacierfang',array[107,101,108,103,107,79]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Frosttitan','ice',5,2,array['frost','earth'],'disruptor',array['fortress','cold','chill']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Frosttitan',array[115,106,115,92,105,69]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Gravolith','stone',6,0,array['earth'],'tank',array['shell','steady','sturdy']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Gravolith',array[107,101,118,63,86,78]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Bouldrake','stone',6,1,array['earth'],'tank',array['fang','shell','fortress']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Bouldrake',array[107,91,121,75,91,70]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Monolithorn','stone',6,2,array['earth','metal'],'tank',array['steady','hunt','sturdy']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Monolithorn',array[120,101,130,67,92,60]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Zephyris','wind',7,0,array['wind'],'tank',array['fleet','veil','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Zephyris',array[89,112,82,101,87,138]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Gustrel','wind',7,1,array['wind'],'tank',array['fleet','pulse','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Gustrel',array[87,100,82,110,91,129]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Tempestalon','wind',7,2,array['wind','electric'],'tank',array['pulse','hunt','charge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Tempestalon',array[91,101,86,97,87,119]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Luminox','light',8,0,array['light'],'support',array['veil','pulse','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Luminox',array[96,94,88,120,111,116]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Prismwing','light',8,1,array['light'],'support',array['fleet','veil','charge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Prismwing',array[98,86,92,133,117,107]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Solmystra','light',8,2,array['light','psychic'],'support',array['pulse','steady','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Solmystra',array[98,83,92,116,111,97]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Ferravex','metal',9,0,array['metal'],'disruptor',array['steady','shell','fortress']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Ferravex',array[97,123,121,77,86,97]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Gearmantis','metal',9,1,array['metal'],'disruptor',array['fang','fleet','sturdy']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Gearmantis',array[98,114,124,89,91,88]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Steelarchon','metal',9,2,array['metal','electric'],'disruptor',array['shell','veil','fortress']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Steelarchon',array[100,113,126,74,86,78]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Virofang','venom',10,0,array['toxic'],'disruptor',array['fleet','pulse','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Virofang',array[99,115,90,115,88,113]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Venomcoil','venom',10,1,array['toxic'],'disruptor',array['veil','fang','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Venomcoil',array[97,103,91,126,93,104]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Scorpionyx','venom',10,2,array['toxic','earth'],'disruptor',array['fang','shell','hunt']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Scorpionyx',array[104,107,97,114,90,94]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Psionyx','cosmic',11,0,array['psychic'],'support',array['pulse','veil','charge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Psionyx',array[98,92,89,124,114,101]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Nebuloom','cosmic',11,1,array['psychic'],'support',array['fleet','pulse','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Nebuloom',array[95,79,89,134,117,92]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Astralume','cosmic',11,2,array['psychic','light'],'support',array['veil','steady','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Astralume',array[98,79,92,119,113,82]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Cindercub','magma',12,0,array['fire'],'tank',array['blaze','fang','phoenix']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Cindercub',array[97,108,100,75,77,82]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Lavabastion','magma',12,1,array['fire'],'tank',array['shell','steady','fortress']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Lavabastion',array[96,97,102,87,82,73]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Volcanox','magma',12,2,array['fire','earth'],'tank',array['blaze','pulse','sturdy']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Volcanox',array[98,96,104,71,77,63]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Cindergeist','smoke',13,0,array['undead'],'disruptor',array['veil','fleet','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Cindergeist',array[98,102,86,123,101,135]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Mourveil','smoke',13,1,array['undead'],'disruptor',array['pulse','veil','phoenix']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Mourveil',array[95,89,86,133,104,126]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Smokewraith','smoke',13,2,array['undead','shadow'],'disruptor',array['hunt','fleet','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Smokewraith',array[100,91,90,119,103,116]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Razorfinn','reef',14,0,array['water'],'attacker',array['fleet','fang','tide']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Razorfinn',array[88,114,99,68,82,104]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Coralith','reef',14,1,array['water'],'attacker',array['shell','fang','fortress']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Coralith',array[90,106,103,83,90,95]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Reefrazor','reef',14,2,array['water','metal'],'attacker',array['hunt','fang','tide']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Reefrazor',array[94,107,107,68,86,85]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Aquavelle','tide',15,0,array['water'],'support',array['fleet','tide','clear']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Aquavelle',array[105,93,92,107,113,101]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Pearlora','tide',15,1,array['water'],'support',array['pulse','veil','tide']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Pearlora',array[101,79,91,116,116,92]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Tidalume','tide',15,2,array['water','light'],'support',array['tide','steady','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Tidalume',array[108,83,97,104,113,82]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Lavathan','mythfire',16,0,array['fire','undead'],'attacker',array['blaze','hunt','phoenix']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Lavathan',array[101,123,106,79,85,75]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Krakenor','mythwater',17,0,array['water','toxic'],'tank',array['tide','shell','sturdy']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Krakenor',array[90,71,83,131,111,79]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Oaklord','mythearth',18,0,array['earth','leaf'],'support',array['steady','veil','fortress']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Oaklord',array[120,74,119,68,112,44]) on conflict do nothing;
insert into private.wild_species_identity values('138.10.1','Thundoraptor','mythelectric',19,0,array['electric','wind'],'disruptor',array['charge','fleet','surge']) on conflict do nothing;
insert into private.wild_species_stats values('138.10.1','Thundoraptor',array[98,137,83,111,81,151]) on conflict do nothing;
CREATE OR REPLACE FUNCTION private.scanborn_discovery_hash(code text)
 RETURNS bigint
 LANGUAGE plpgsql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$
declare h bigint:=2166136261; i integer;
begin
 for i in 1..length(code) loop
 h:=((h # ascii(substr(code,i,1))::bigint)*16777619)%4294967296;
 end loop;
 h:=mod((h # (h >> 16))::numeric*2246822507,4294967296)::bigint;
 h:=mod((h # (h >> 13))::numeric*3266489909,4294967296)::bigint;
 return h # (h >> 16);
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_gear_bonus(kind text, tier integer)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$
 select coalesce((case kind when 'fang' then array[4,6,9,12,15] when 'armour' then array[4,6,9,11,13] when 'core' then array[5,8,10,12,15] when 'amulet' then array[2,4,6,8,10] when 'amplifier' then array[4,6,9,12,15] when 'orb' then array[3,5,7,10,12] when 'relic' then array[5,8,12,16,20] when 'charm' then array[5,8,12,16,20] when 'lens' then array[3,5,7,10,12] when 'scope' then array[2,4,6,8,10] end)[case when tier between 0 and 4 then tier+1 else null end],0);
$function$;
CREATE OR REPLACE FUNCTION private.scanborn_stage_factor(n integer)
 RETURNS double precision
 LANGUAGE sql
 IMMUTABLE STRICT
 SET search_path TO ''
AS $function$ select case when n>=0 then (3+n)/3.0::double precision else 3.0::double precision/(3-n) end $function$;
CREATE OR REPLACE FUNCTION private.scanborn_personality(code text)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case when coalesce(code,'')='' or code ~ '^(BATTLE OPPONENT|HIDDEN BOSS|WILD ENCOUNTER)' then null else ('[["Brave","attack","speed"],["Loyal","defence","specialAttack"],["Curious","specialAttack","defence"],["Fierce","attack","specialDefence"],["Calm","specialDefence","attack"],["Mischievous","speed","specialAttack"],["Wise","specialAttack","attack"],["Wild","speed","defence"]]'::jsonb)->((private.scanborn_discovery_hash(code||'personality')%8)::integer) end $function$;
CREATE OR REPLACE FUNCTION private.scanborn_solo_factor(code text, stat text, passive text, hp integer, max_hp integer, suppressed boolean)
 RETURNS double precision
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare nature jsonb:=private.scanborn_personality(code); factor double precision:=case when nature->>1=stat then 1.1 when nature->>2=stat then .9 else 1 end;
begin
if suppressed then return factor; end if;
return factor*(case when passive='fang' and stat='attack' then 1.1 when passive='shell' and stat='defence' then 1.12 when passive='pulse' and stat='specialAttack' then 1.1 when passive='veil' and stat='specialDefence' then 1.12 when passive='fleet' and stat='speed' then 1.12 when passive='charge' and stat='speed' and max_hp>0 and hp=max_hp then 1.2 when passive='steady' and stat='defence' and max_hp>0 and hp::bigint*2<max_hp then 1.25 when passive='tide' and stat='specialAttack' and max_hp>0 and hp::bigint*2<max_hp then 1.2 when passive='surge' and stat='specialAttack' then 1.15 else 1 end)::double precision;
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_solo_factor_rarity(code text, stat text, passive text, hp integer, max_hp integer, suppressed boolean, rarity text)
 RETURNS double precision
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select private.scanborn_solo_factor(code,stat,passive,hp,max_hp,suppressed)*case when private.scanborn_personality(code)->>2=stat then case rarity when 'Mythical' then 1.0::double precision/.9 when 'Legendary' then .95::double precision/.9 else 1 end else 1 end $function$;
CREATE OR REPLACE FUNCTION private.scanborn_passive_damage_factor(a text, d text, typed boolean, elemental boolean, hp integer, max_hp integer)
 RETURNS double precision
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select (case when elemental and a='blaze' and hp<max_hp*.3::double precision then 1.3::double precision else 1 end)*(case when not typed and d='fortress' then .85::double precision else 1 end) $function$;
CREATE OR REPLACE FUNCTION private.scanborn_passive_survival(p text, hp integer, max_hp integer, damage integer, used boolean)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case when p in ('phoenix','sturdy') and hp>1 and hp=max_hp and damage>=hp and not used then jsonb_build_object('damage',hp-1,'used',true,'triggered',true) else jsonb_build_object('damage',damage,'used',used,'triggered',false) end $function$;
CREATE OR REPLACE FUNCTION private.scanborn_passive_stage(p text, event text, stage integer, entered boolean)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case when p='hunt' and event='knockout' then jsonb_build_object('stage',least(3,stage+1),'entered',entered) when p='chill' and event='entry' and not entered then jsonb_build_object('stage',greatest(-3,stage-1),'entered',true) else jsonb_build_object('stage',stage,'entered',entered) end $function$;
CREATE OR REPLACE FUNCTION private.scanborn_core_move(p_family text, p_index integer, p_special boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare moves constant jsonb:='{"fire":["Ember Bite","Blazing Slash","Flame Claw","Fire Spark","Flame Burst","Inferno Blast"],"water":["Fin Snap","Riptide Bite","Abyssal Crush","Bubble Jet","Tidal Surge","Ocean Maelstrom"],"electric":["Static Nip","Spark Pounce","Thunder Fang","Volt Spark","Arc Flash","Lightning Roar"],"nature":["Moss Bash","Thorn Charge","Ancient Hammer","Seed Shot","Bramble Burst","Forest Fury"],"shadow":["Burrow Scratch","Crag Rend","Tremor Claw","Dust Spout","Fault Pulse","Seismic Wave"],"ice":["Frost Nip","Glacier Bite","Glacier Crush","Snow Puff","Ice Lance","Frozen Tempest"],"stone":["Pebble Tap","Boulder Roll","Monolith Smash","Grit Shot","Rock Volley","Mountain Quake"],"wind":["Wing Peck","Gust Talon","Tempest Dive","Breeze Dart","Cyclone Burst","Sky Vortex"],"light":["Glow Tap","Prism Wing","Solar Sweep","Light Flicker","Rainbow Ray","Sunbeam Nova"],"metal":["Rivet Pinch","Gear Slash","Steel Cleave","Metal Spark","Gear Pulse","Iron Barrage"],"venom":["Nibble Sting","Coil Strike","Scorpion Pincer","Toxin Drop","Venom Spray","Poison Nova"],"cosmic":["Orb Bump","Nebula Swipe","Astral Impact","Star Flicker","Nebula Ray","Cosmic Collapse"],"magma":["Cinder Paw","Lava Maul","Volcanic Slam","Coal Shot","Magma Burst","Eruption"],"smoke":["Soot Swipe","Ash Lash","Wraith Rend","Smoke Puff","Ash Veil","Smolder Storm"],"reef":["Fin Jab","Coral Cut","Reef Razor","Brine Shot","Coral Spray","Reef Tsunami"],"tide":["Bubble Tail","Pearl Sweep","Tidal Spin","Foam Bolt","Pearl Wave","Luminous Tide"],"mythfire":["Lava Fist","Molten Hammer","Titan Smash","Magma Spark","Lava Torrent","Solar Blaze"],"mythwater":["Tentacle Tap","Kraken Lash","Abyssal Grapple","Ink Jet","Deep Current","Ocean Crush"],"mythearth":["Twig Whip","Oak Slam","Root Colossus","Acorn Shot","Root Surge","Ancient Roots"],"mythelectric":["Raptor Nip","Spark Talon","Raptor Slash","Static Bolt","Storm Arc","Thunder Barrage"]}'; powers constant jsonb:='{"fire":[85,75],"water":[80,75],"electric":[85,70],"nature":[65,80],"shadow":[90,60],"ice":[70,65],"stone":[85,55],"wind":[75,80],"light":[55,90],"metal":[95,55],"venom":[75,90],"cosmic":[55,95],"magma":[90,65],"smoke":[55,90],"reef":[90,60],"tide":[60,90],"mythfire":[95,70],"mythwater":[65,95],"mythearth":[65,80],"mythelectric":[90,70]}'; idx integer;
begin
if p_family is null or not (moves ? p_family) or p_special is null or p_index is null or p_index not between 0 and 2 then raise exception 'Invalid move identity' using errcode='22023'; end if;
idx:=case when p_family like 'myth%' then 2 else p_index end+case when p_special then 3 else 0 end;
return jsonb_build_object('name',upper(moves->p_family->>idx),'basePower',(powers->p_family->>(case when p_special then 1 else 0 end))::integer);
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_balanced_core_power(p_family text, p_index integer, p_species text, p_level integer, p_special boolean)
 RETURNS double precision
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare opening constant jsonb:='{"Gearmantis":30,"Ferravex":27,"Coralith":21,"Pearlora":-21,"Krakenor":-21,"Nebuloom":-18,"Thundoraptor":15,"Razorfinn":12}'; mature constant jsonb:='{"Terravex":-18,"Cindercub":18,"Briarhorn":12,"Tremormaw":-9,"Gearmantis":-9,"Ferravex":-9}'; balance constant jsonb:='{"Riptalon":-8,"Thundermaw":15,"Tremormaw":-17,"Monolithorn":-23,"Luminox":18,"Prismwing":15,"Ferravex":-10,"Gearmantis":-9,"Scorpionyx":9,"Razorfinn":-4,"Coralith":-3,"Tideclaw":-5,"Cragclaw":3,"Virofang":6,"Astralume":8,"Cindergeist":8,"Mourveil":8}'; early constant jsonb:='{"Luminox":12,"Aquavelle":-11,"Oaklord":-9,"Briarhorn":-6,"Voltrix":9,"Frosthorn":6,"Astralume":-12}'; lv integer:=greatest(1,least(100,coalesce(p_level,1))); base double precision; late double precision;
begin
base:=(private.scanborn_core_move(p_family,p_index,p_special)->>'basePower')::double precision;
late:=case when p_species='Reefrazor' then -3*least(1,greatest(0,(lv-50)/25.0::double precision)) else 0 end;
return base+coalesce((opening->>p_species)::integer,0)*greatest(0,(10-lv)/9.0::double precision)+coalesce((mature->>p_species)::integer,0)*greatest(0,(lv-25)/75.0::double precision)+(coalesce((balance->>p_species)::integer,0)+coalesce((early->>p_species)::integer,0)*greatest(0,(10-lv)/9.0::double precision)+late);
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_standard_move_multiplier(p_family text, p_index integer, p_species text, p_level integer, p_special boolean)
 RETURNS double precision
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select (case when p_special then 1.3::double precision*1.25 else 1 end)*(1+(private.scanborn_balanced_core_power(p_family,p_index,p_species,p_level,p_special)-75)/300) $function$;
CREATE OR REPLACE FUNCTION private.scanborn_tactical_move(p_species text, p_key text)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$ declare core constant jsonb:='{"jab":{"name":"Quick Jab","accuracy":100,"crit":5,"gain":5,"power":0.6,"priority":1},"physical":{"level":1,"accuracy":100,"crit":5,"gain":20,"power":1},"slam":{"level":1,"name":"Surge Slam","accuracy":80,"crit":12,"gain":10,"power":1.5,"priority":-1},"energy":{"level":1,"accuracy":95,"crit":5,"cost":35,"power":1,"energy":true,"effect":true},"breaker":{"level":1,"name":"Rift Breaker","accuracy":90,"crit":5,"cost":55,"power":1.55,"pierce":true},"spark":{"level":5,"name":"Signal Tap","accuracy":100,"crit":5,"gain":30,"power":0.65},"wave":{"level":10,"name":"Energy Ripple","accuracy":95,"crit":5,"gain":10,"power":0.55,"energy":true},"cleave":{"level":15,"name":"Razor Arc","accuracy":95,"crit":30,"cost":15,"power":1.15},"dash":{"level":20,"name":"Flash Strike","accuracy":95,"crit":5,"cost":20,"power":1.1,"priority":1},"breach":{"level":30,"name":"Guard Split","accuracy":100,"crit":5,"cost":25,"power":1.05,"pierce":true},"rush":{"level":40,"name":"Pulse Rush","accuracy":90,"crit":5,"cost":40,"power":0.85,"energy":true,"priority":1},"burst":{"level":60,"name":"Resonance Burst","accuracy":85,"crit":10,"cost":55,"power":1.45,"energy":true,"effect":true},"crash":{"level":80,"name":"Titan Crash","accuracy":80,"crit":15,"cost":65,"power":2.4,"priority":-1}}'; specs constant jsonb:='{"Emberfang":{"key":"dash","name":"Cinderstep Strike","power":1,"cost":15},"Blazetail":{"key":"cleave","name":"Midnight Rake","power":1.2,"accuracy":100,"crit":20},"Infernodrake":{"key":"crash","name":"Obsidian Descent","power":2.15,"accuracy":90},"Cindercub":{"key":"spark","name":"Ember Pounce","power":0.55,"gain":35},"Lavabastion":{"key":"breach","name":"Molten Hammer","power":0.95,"cost":20},"Volcanox":{"key":"crash","name":"Caldera Collapse","power":2.15,"accuracy":90},"Tideclaw":{"key":"breach","name":"Tidal Pincer","power":0.95,"cost":20},"Riptalon":{"key":"wave","name":"Spiral Current","power":0.45,"gain":15},"Abyssalord":{"key":"breach","name":"Trench Rend","power":0.95,"cost":20},"Razorfinn":{"key":"dash","name":"Reef Flash","power":1,"cost":15},"Coralith":{"key":"cleave","name":"Coral Shear","power":1.2,"accuracy":100,"crit":20},"Reefrazor":{"key":"breach","name":"Armoured Undertow","power":0.95,"cost":20},"Aquavelle":{"key":"wave","name":"Dolphin Echo","power":0.45,"gain":15},"Pearlora":{"key":"burst","name":"Pearl Resonance","power":1.35,"cost":50},"Tidalume":{"key":"wave","name":"Luminous Current","power":0.45,"gain":15},"Voltrix":{"key":"dash","name":"Static Dash","power":1,"cost":15},"Stormvex":{"key":"rush","name":"Tempest Step","power":0.75,"cost":35},"Thundermaw":{"key":"cleave","name":"Thunder Rake","power":1.2,"accuracy":100,"crit":20},"Mossback":{"key":"breach","name":"Briar Ripper","power":0.95,"cost":20},"Briarhorn":{"key":"crash","name":"Rooted Stampede","power":2.15,"accuracy":90},"Elderbloom":{"key":"wave","name":"Sap Pulse","power":0.45,"gain":15},"Terravex":{"key":"dash","name":"Burrow Blitz","power":1,"cost":15},"Cragclaw":{"key":"cleave","name":"Fault Rend","power":1.2,"accuracy":100,"crit":20},"Tremormaw":{"key":"crash","name":"Seismic Collapse","power":2.15,"accuracy":90},"Gravolith":{"key":"breach","name":"Gravitic Break","power":0.95,"cost":20},"Bouldrake":{"key":"breach","name":"Bedrock Split","power":0.95,"cost":20},"Monolithorn":{"key":"crash","name":"Continental Crush","power":2.15,"accuracy":90},"Frosthorn":{"key":"breach","name":"Rime Break","power":0.95,"cost":20},"Glacierfang":{"key":"cleave","name":"Glacial Rake","power":1.2,"accuracy":100,"crit":20},"Frosttitan":{"key":"crash","name":"Permafrost Crush","power":2.15,"accuracy":90},"Zephyris":{"key":"dash","name":"Crosswind Flash","power":1,"cost":15},"Gustrel":{"key":"rush","name":"Gale Ambush","power":0.75,"cost":35},"Tempestalon":{"key":"rush","name":"Stormfront Rush","power":0.75,"cost":35},"Luminala":{"key":"rush","name":"Radiant Dash","power":0.75,"cost":35},"Prismwing":{"key":"burst","name":"Prismatic Flare","power":1.35,"cost":50},"Solmystra":{"key":"wave","name":"Solar Echo","power":0.45,"gain":15},"Ferravex":{"key":"cleave","name":"Alloy Cutter","power":1.2,"accuracy":100,"crit":20},"Gearmantis":{"key":"breach","name":"Ratchet Split","power":0.95,"cost":20},"Steelarchon":{"key":"crash","name":"Ironfall","power":2.15,"accuracy":90},"Virofang":{"key":"dash","name":"Toxin Blitz","power":1,"cost":15},"Venomcoil":{"key":"burst","name":"Venom Deluge","power":1.35,"cost":50},"Scorpionyx":{"key":"cleave","name":"Barbed Rend","power":1.2,"accuracy":100,"crit":20},"Psionyx":{"key":"rush","name":"Mindflash","power":0.75,"cost":35},"Nebuloom":{"key":"wave","name":"Nebula Echo","power":0.45,"gain":15},"Astralume":{"key":"wave","name":"Astral Harmonics","power":0.45,"gain":15},"Cindergeist":{"key":"rush","name":"Spectral Flicker","power":0.75,"cost":35},"Mourveil":{"key":"burst","name":"Veil Rupture","power":1.35,"cost":50},"Smokewraith":{"key":"spark","name":"Ash Siphon","power":0.55,"gain":35},"Lavathan":{"key":"crash","name":"Magma Cataclysm","power":2.15,"accuracy":90},"Krakenor":{"key":"burst","name":"Abyssal Resonance","power":1.35,"cost":50},"Oaklord":{"key":"wave","name":"Ancient Sap","power":0.45,"gain":15},"Thundoraptor":{"key":"dash","name":"Lightning Talon","power":1,"cost":15}}'; tactics constant jsonb:='{"Emberfang":{"key":"cleave","name":"Ember Pursuit","power":0.92,"tactical":"speed"},"Blazetail":{"key":"dash","name":"Shadow Pounce","power":0.88,"tactical":"speed"},"Infernodrake":{"key":"breach","name":"Obsidian Fang","power":0.84,"tactical":"attack"},"Cindercub":{"key":"cleave","name":"Cinder Fury","power":0.92,"tactical":"attack"},"Lavabastion":{"key":"cleave","name":"Lava Rampart","power":0.92,"tactical":"defence"},"Volcanox":{"key":"breach","name":"Caldera Bulwark","power":0.84,"tactical":"defence"},"Tideclaw":{"key":"cleave","name":"Tidal Bastion","power":0.92,"tactical":"defence"},"Riptalon":{"key":"burst","name":"Current Barrier","power":1.16,"tactical":"defence"},"Abyssalord":{"key":"cleave","name":"Trench Armour","power":0.92,"tactical":"defence"},"Razorfinn":{"key":"cleave","name":"Reef Pursuit","power":0.92,"tactical":"speed"},"Coralith":{"key":"breach","name":"Coral Bastion","power":0.55,"tactical":"defence"},"Reefrazor":{"key":"cleave","name":"Reef Rampart","power":0.92,"tactical":"defence"},"Aquavelle":{"key":"rush","name":"Aqua Renewal","power":0.55,"tactical":"mend"},"Pearlora":{"key":"rush","name":"Pearl Barrier","power":0.54,"tactical":"defence"},"Tidalume":{"key":"burst","name":"Luminous Renewal","power":1.16,"tactical":"mend"},"Voltrix":{"key":"cleave","name":"Arc Pursuit","power":0.92,"tactical":"speed"},"Stormvex":{"key":"dash","name":"Storm Chase","power":0.88,"tactical":"speed"},"Thundermaw":{"key":"dash","name":"Thunder Pounce","power":0.88,"tactical":"attack"},"Mossback":{"key":"cleave","name":"Moss Armour","power":0.72,"tactical":"defence"},"Briarhorn":{"key":"breach","name":"Root Rampart","power":0.84,"tactical":"defence"},"Elderbloom":{"key":"burst","name":"Verdant Renewal","power":1.16,"tactical":"mend"},"Terravex":{"key":"cleave","name":"Sand Pursuit","power":0.92,"tactical":"speed"},"Cragclaw":{"key":"breach","name":"Crag Fury","power":0.84,"tactical":"attack"},"Tremormaw":{"key":"cleave","name":"Seismic Fury","power":0.92,"tactical":"attack"},"Gravolith":{"key":"cleave","name":"Stone Bulwark","power":0.92,"tactical":"defence"},"Bouldrake":{"key":"cleave","name":"Boulder Bastion","power":0.92,"tactical":"defence"},"Monolithorn":{"key":"breach","name":"Monolith Barrier","power":0.84,"tactical":"defence"},"Frosthorn":{"key":"cleave","name":"Frost Armour","power":0.72,"tactical":"defence"},"Glacierfang":{"key":"breach","name":"Ice Bastion","power":0.84,"tactical":"defence"},"Frosttitan":{"key":"breach","name":"Glacial Rampart","power":0.84,"tactical":"defence"},"Zephyris":{"key":"cleave","name":"Slipstream Cut","power":1.05,"tactical":"speed"},"Gustrel":{"key":"burst","name":"Gale Ascendant","power":1.16,"tactical":"speed"},"Tempestalon":{"key":"dash","name":"Tempest Pursuit","power":0.88,"tactical":"speed"},"Luminala":{"key":"burst","name":"Lightstream","power":1.16,"tactical":"speed"},"Prismwing":{"key":"rush","name":"Prism Disruption","power":0.79,"tactical":"drain"},"Solmystra":{"key":"burst","name":"Solar Renewal","power":1.16,"tactical":"mend"},"Ferravex":{"key":"breach","name":"Steel Fury","power":0.84,"tactical":"attack"},"Gearmantis":{"key":"cleave","name":"Gear Bulwark","power":0.92,"tactical":"defence"},"Steelarchon":{"key":"breach","name":"Steel Rampart","power":0.84,"tactical":"defence"},"Virofang":{"key":"rush","name":"Venom Pursuit","power":0.68,"tactical":"speed"},"Venomcoil":{"key":"rush","name":"Toxic Disruption","power":0.68,"tactical":"drain"},"Scorpionyx":{"key":"breach","name":"Barbed Disruption","power":0.84,"tactical":"drain"},"Psionyx":{"key":"burst","name":"Mindshift","power":1.16,"tactical":"speed"},"Nebuloom":{"key":"burst","name":"Nebular Shield","power":1.16,"tactical":"defence"},"Astralume":{"key":"burst","name":"Astral Renewal","power":1.16,"tactical":"mend"},"Cindergeist":{"key":"burst","name":"Phantom Pursuit","power":1.16,"tactical":"speed"},"Mourveil":{"key":"rush","name":"Veil Disruption","power":0.68,"tactical":"drain"},"Smokewraith":{"key":"rush","name":"Ash Disruption","power":0.68,"tactical":"drain"},"Lavathan":{"key":"breach","name":"Molten Wrath","power":0.84,"tactical":"attack"},"Krakenor":{"key":"rush","name":"Trench Disruption","power":0.68,"tactical":"drain"},"Oaklord":{"key":"burst","name":"Ancient Renewal Strike","power":1.16,"tactical":"mend"},"Thundoraptor":{"key":"rush","name":"Storm Ascendant","power":0.68,"tactical":"speed"}}'; base jsonb; v jsonb; begin base:=core->p_key; if base is null then return null; end if; v:=specs->p_species; if v->>'key'=p_key then return base||(v-'key'); end if; v:=tactics->p_species; if v->>'key'=p_key then return base||(v-'key'); end if; return base; end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_valid_move_loadout(p_species text, p_level integer, p_keys jsonb)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$ begin if p_level is null or p_level not between 1 and 100 or jsonb_typeof(p_keys) is distinct from 'array' then return false; end if; if jsonb_array_length(p_keys)<>4 then return false; end if; return (select count(distinct k)=4 and coalesce(bool_and(jsonb_typeof(k)='string' and coalesce((private.scanborn_tactical_move(p_species,k#>>'{}')->>'level')::integer<=p_level,false)),false) from jsonb_array_elements(p_keys) k); end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_prestige_count(m jsonb)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare k text; raw jsonb; total integer:=0; lvl numeric:=1; wins numeric:=0; stars integer:=0;
begin
 if jsonb_typeof(m->'level')='number' then lvl:=greatest(1,least(100,(m->>'level')::numeric)); end if;
 if jsonb_typeof(m->'masteryWins')='number' then
 wins:=(m->>'masteryWins')::numeric;
 if wins<0 or wins>9007199254740991 or trunc(wins)<>wins then wins:=0; end if;
 end if;
 foreach k in array array['hp','attack','defence','specialAttack','specialDefence','speed'] loop
 raw:=m->'statTraining'->k;
 if jsonb_typeof(raw)='number' and (raw::text)::numeric>=0 and (raw::text)::numeric<=9007199254740991 and trunc((raw::text)::numeric)=(raw::text)::numeric then total:=total+least(10,30-total,(raw::text)::numeric)::integer; end if;
 end loop;
 stars:=(lvl>=100)::integer+(total=30)::integer+(coalesce(m->>'rarity','') in ('Legendary','Mythical'))::integer+(wins>=150)::integer+(wins*5+greatest(0,lvl-1)*2>=500)::integer;
 return stars+case when stars=5 then 1 else 0 end;
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_wild_stats(p_rules text, p_species text, p_level integer, p_rarity text, p_barcode text, p_training jsonb, p_prestige integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare b integer[]; keys text[]:=array['hp','attack','defence','specialAttack','specialDefence','speed']; lvl integer:=greatest(1,least(100,coalesce(p_level,1))); remaining integer:=30; pts integer; potential integer; raw jsonb; i integer; rarity double precision; prestige double precision; result jsonb:='{}'; val integer;
begin
 select base_stats into b from private.wild_species_stats where rules_version=p_rules and species=p_species;
 if not found then raise exception 'Unknown species or rules version' using errcode='22023'; end if;
 rarity:=case p_rarity when 'Uncommon' then 1.008 when 'Rare' then 1.016 when 'Epic' then 1.024 when 'Legendary' then 1.032 when 'Mythical' then 1.04 else 1 end;
 prestige:=1+greatest(0,least(6,coalesce(p_prestige,0)))/100.0::double precision;
 for i in 1..6 loop
 raw:=p_training->keys[i]; pts:=0;
 if jsonb_typeof(raw)='number' and (raw::text)::numeric>=0 and trunc((raw::text)::numeric)=(raw::text)::numeric and (raw::text)::numeric<=9007199254740991 then pts:=least(10,remaining,(raw::text)::numeric)::integer; end if;
 remaining:=remaining-pts;
 potential:=case when coalesce(p_barcode,'')='' or p_barcode ~ '^(BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS|MYTHICAL-)' or p_rarity='Mythical' then 0 else greatest((private.scanborn_discovery_hash(p_barcode||'|potential|'||keys[i])%9)::integer,3+pts/2) end;
 val:=greatest(1,floor((b[i]*(0.25::double precision+lvl/50.0::double precision)+case when i=1 then 6+lvl+least(14,lvl) else 5 end)*rarity*(1+(potential+pts)/100.0::double precision)*prestige)::integer);
 result:=result||jsonb_build_object(keys[i],val);
 end loop;
 return result;
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_wild_combat_snapshot(p_monster jsonb, p_expansion jsonb, p_rules text, p_enemy boolean)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE
 SET search_path TO ''
AS $function$
declare c private.wild_species_identity%rowtype; code text:=p_monster->>'barcode'; species text:=case when p_monster->>'name'='Luminala' then 'Luminox' else p_monster->>'name' end; lvl integer:=(p_monster->>'level')::integer; rarity text:=p_monster->>'rarity'; gear jsonb; kind text; tier integer; trait text; roll integer; passive text; stats jsonb; moves jsonb; mh integer; begin
select * into c from private.wild_species_identity where rules_version=p_rules and wild_species_identity.species=case when p_monster->>'name'='Luminala' then 'Luminox' else p_monster->>'name' end;
if not found or code is null or code='' or lvl is null or lvl not between 1 and 100 or rarity is null or rarity not in ('Common','Uncommon','Rare','Epic','Legendary','Mythical') or p_monster->>'familyId' is distinct from c.family then raise exception 'Invalid monster identity' using errcode='22023';end if;
if not p_enemy then
gear:=p_expansion->'claims'->(p_expansion->'equipped'->>code);
if gear->>'kind'='equipment' and gear->>'gear' in ('fang','armour','core','amulet','amplifier','orb','relic','charm','lens','scope') and (gear->>'tier')::integer between 0 and 4 then kind:=gear->>'gear';tier:=(gear->>'tier')::integer;end if;
if rarity<>'Mythical' and code !~ '^(MYTHICAL|BATTLE OPPONENT|WILD ENCOUNTER|HIDDEN BOSS)' then
trait:=p_monster->>'geneticTrait';if trait is null or trait not in ('Fierce','Resilient','Gifted','Adaptable','Energetic','Mutated') then roll:=(private.scanborn_discovery_hash(code||'|genetics')%100)::integer;trait:=case when roll<2 then 'Mutated' else (array['Fierce','Resilient','Gifted','Adaptable','Energetic'])[(roll-2)/20+1] end;end if;end if;
end if;
roll:=(private.scanborn_discovery_hash(code||'|passive|'||c.family||'|'||c.species)%100)::integer;passive:=c.passives[case when roll<45 then 1 when roll<90 then 2 else 3 end];
stats:=private.scanborn_wild_stats(p_rules,c.species,lvl,rarity,code,coalesce(p_monster->'statTraining','{}'),case when p_enemy then 0 else private.scanborn_prestige_count(p_monster) end);
moves:=p_expansion->'moves'->code;if not coalesce(private.scanborn_valid_move_loadout(c.species,lvl,moves),false) then moves:='["physical","slam","energy","breaker"]';end if;
mh:=ceil((stats->>'hp')::numeric*(case c.role when 'tank' then 1.15 when 'attacker' then .95 else 1 end)*(1+case when kind='core' then private.scanborn_gear_bonus(kind,tier)/100.0 else 0 end))::integer;
return jsonb_build_object('species',c.species,'familyId',c.family,'formIndex',c.form_index,'elements',c.elements,'role',c.role,'barcode',code,'level',lvl,'rarity',rarity,'stats',stats,'statTraining',coalesce(p_monster->'statTraining','{}'),'moves',moves,'gear',kind,'gearTier',tier,'trait',trait,'passive',passive,'maxHP',mh);
end;$function$;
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
end; $function$;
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
end; $function$;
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
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_inflict_condition(k text, damage integer, attacker_hp integer, attacker_max integer, target_hp integer, target_condition jsonb, target_passive text, roll double precision)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$
declare rules constant jsonb:='{"burn":[0.25,3],"poison":[0.25,3],"paralysis":[0.20,2],"rooted":[0.30,2],"blindness":[0.25,2],"confusion":[0.25,2],"sleep":[0.15,1],"bleeding":[0.30,3],"signal jam":[1,2],"freeze":[0.10,1],"armour break":[0.25,3],"disruption":[0.25,3],"life drain":[0.30,0]}'; outcome text:='none';
begin
if roll is null or roll<0 or roll>=1 or attacker_hp is null or attacker_max is null or attacker_hp<1 or attacker_hp>attacker_max or target_hp is null or target_hp<0 or damage is null or damage<0 then raise exception 'Invalid condition inputs' using errcode='22023'; end if;
if rules ? k and damage>0 and target_hp>0 and roll<(rules->k->>0)::double precision then
if k='life drain' then attacker_hp:=least(attacker_max,attacker_hp+floor(damage*.25)::integer); outcome:='heal';
elsif (target_passive='cold' and k='freeze') or (target_passive='clear' and k in ('sleep','confusion')) then outcome:='immune';
elsif target_condition is null or target_condition='null'::jsonb then target_condition:=jsonb_build_object('kind',k,'remaining',(rules->k->>1)::integer,'lastTurn',-1); outcome:='applied';
end if;
end if;
return jsonb_build_object('attackerHP',attacker_hp,'targetCondition',target_condition,'outcome',outcome);
end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_opening_signal(p_unified boolean, p_mastery boolean, p_trait text, p_amplifier_tier integer)
 RETURNS integer
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select 20+case when p_unified then 10 else 0 end+case when p_mastery then 10 else 0 end+case when p_trait='Energetic' then 10 else 0 end+case when p_amplifier_tier between 0 and 4 then private.scanborn_gear_bonus('amplifier',p_amplifier_tier) else 0 end $function$;
CREATE OR REPLACE FUNCTION private.scanborn_surge_move(p_species text)
 RETURNS jsonb
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select '{"Emberfang":{"name":"Cinderheart Rush","effect":"attack","power":2.1,"energy":false},"Blazetail":{"name":"Midnight Howl","effect":"speed","power":2.2,"energy":false},"Infernodrake":{"name":"Obsidian Eruption","effect":"pierce","power":2.4,"energy":false},"Tideclaw":{"name":"Tidal Vice","effect":"drain","power":1.9,"energy":true},"Riptalon":{"name":"Cyclone Dive","effect":"break","power":2.1,"energy":false},"Abyssalord":{"name":"Trench Eclipse","effect":"siphon","power":2.2,"energy":true},"Voltrix":{"name":"Static Spring","effect":"speed","power":1.9,"energy":false},"Stormvex":{"name":"Skyline Blitz","effect":"pierce","power":2.2,"energy":false},"Thundermaw":{"name":"Crown of Lightning","effect":"attack","power":2.3,"energy":false},"Mossback":{"name":"Briar Pounce","effect":"drain","power":2,"energy":true},"Briarhorn":{"name":"Faultline Charge","effect":"break","power":2.3,"energy":false},"Elderbloom":{"name":"Daybreak Canopy","effect":"heal","power":1.8,"energy":true},"Terravex":{"name":"Hollow Ambush","effect":"slow","power":2.2,"energy":true},"Cragclaw":{"name":"Ravine Rend","effect":"break","power":2.2,"energy":false},"Tremormaw":{"name":"Continental Rupture","effect":"pierce","power":2.5,"energy":false},"Frosthorn":{"name":"Hoarfrost Stampede","effect":"guard","power":2,"energy":false},"Glacierfang":{"name":"Whiteout Hunt","effect":"slow","power":2.3,"energy":true},"Frosttitan":{"name":"Polar Citadel","effect":"guard","power":2.2,"energy":false},"Gravolith":{"name":"Shale Barrage","effect":"defence","power":2,"energy":true},"Bouldrake":{"name":"Avalanche Wheel","effect":"speed","power":2.3,"energy":false},"Monolithorn":{"name":"Bedrock Bastion","effect":"guard","power":2.1,"energy":false},"Zephyris":{"name":"Slipstream Spiral","effect":"speed","power":2,"energy":false},"Gustrel":{"name":"Gale Talons","effect":"pierce","power":2.3,"energy":false},"Tempestalon":{"name":"Thunderhead Dive","effect":"siphon","power":2.1,"energy":true},"Luminala":{"name":"Dawn Dust","effect":"heal","power":1.7,"energy":true},"Prismwing":{"name":"Mirage Cascade","effect":"slow","power":1.9,"energy":true},"Solmystra":{"name":"Solar Thread","effect":"drain","power":2.1,"energy":true},"Ferravex":{"name":"Magnetic Clamp","effect":"siphon","power":1.9,"energy":true},"Gearmantis":{"name":"Flywheel Slash","effect":"pierce","power":2.35,"energy":false},"Steelarchon":{"name":"Iron Dominion","effect":"defence","power":2.35,"energy":true},"Virofang":{"name":"Venom Dart","effect":"slow","power":2,"energy":true},"Venomcoil":{"name":"Viper Spiral","effect":"drain","power":2.2,"energy":true},"Scorpionyx":{"name":"Blackthorn Sting","effect":"break","power":2.4,"energy":false},"Psionyx":{"name":"Gravity Ripple","effect":"slow","power":2.1,"energy":true},"Nebuloom":{"name":"Dream Current","effect":"heal","power":1.9,"energy":true},"Astralume":{"name":"Constellation Fall","effect":"siphon","power":2.3,"energy":true},"Cindercub":{"name":"Coalheart Roar","effect":"attack","power":2,"energy":false},"Lavabastion":{"name":"Caldera Wall","effect":"guard","power":2.15,"energy":false},"Volcanox":{"name":"Magma Fault","effect":"break","power":2.35,"energy":false},"Cindergeist":{"name":"Ghost Lantern","effect":"drain","power":1.8,"energy":true},"Mourveil":{"name":"Veil of Silence","effect":"siphon","power":2,"energy":true},"Smokewraith":{"name":"Phantom Requiem","effect":"slow","power":2.4,"energy":true},"Razorfinn":{"name":"Wake Cutter","effect":"speed","power":2.1,"energy":false},"Coralith":{"name":"Reef Lancer","effect":"pierce","power":2.25,"energy":false},"Reefrazor":{"name":"Sawtooth Surge","effect":"attack","power":2.2,"energy":false},"Aquavelle":{"name":"Foam Fortress","effect":"defence","power":1.9,"energy":true},"Pearlora":{"name":"Moonpool Pulse","effect":"heal","power":1.85,"energy":true},"Tidalume":{"name":"Beacon of the Deep","effect":"drain","power":2.25,"energy":true},"Lavathan":{"name":"Ashen Resurrection","effect":"drain","power":2.4,"energy":true},"Krakenor":{"name":"Abyssal Undertow","effect":"siphon","power":2.45,"energy":true},"Oaklord":{"name":"Ancient Sanctuary","effect":"heal","power":2.1,"energy":true},"Thundoraptor":{"name":"Stormfront Rush","effect":"speed","power":2.5,"energy":false}}'::jsonb->p_species $function$;
CREATE OR REPLACE FUNCTION private.scanborn_advanced_signal(p_action text, p_signal integer, p_enemy_signal integer, p_orb_tier integer)
 RETURNS jsonb
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO ''
AS $function$ declare c integer:=0; g integer:=0; drain integer:=0; s integer:=p_signal; e integer:=p_enemy_signal; ok boolean:=true; begin if s is null or e is null or s not between 0 and 100 or e not between 0 and 100 then ok:=false; else case p_action when 'guard' then g:=30; when 'battery' then g:=35; when 'fortify' then c:=40;g:=15; when 'power_strike' then c:=40; when 'team_heal' then c:=40; when 'signal_jam' then c:=40;drain:=35+private.scanborn_gear_bonus('orb',p_orb_tier); when 'enemy_basic' then g:=25; when 'steal' then drain:=least(25,e,100-s);g:=drain; else ok:=false; end case; if s<c then ok:=false; end if; end if; if not ok then return jsonb_build_object('allowed',false,'signal',s,'enemySignal',e,'spent',0,'gained',0,'drained',0); end if; g:=least(g,100-s+c); drain:=least(drain,e); return jsonb_build_object('allowed',true,'signal',s-c+g,'enemySignal',e-drain,'spent',c,'gained',g,'drained',drain); end; $function$;
CREATE OR REPLACE FUNCTION private.scanborn_signal_jam_allows(p_side text, p_action text, p_condition jsonb, p_turn integer)
 RETURNS boolean
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO ''
AS $function$ select case when p_side is null or p_side not in ('player','enemy') or p_action is null or p_action not in ('core','guard','role','signature','specialty','boss','switch','field','item','surge') then false when coalesce(p_condition->>'kind','')='signal jam' and (coalesce((p_condition->>'remaining')::integer,0)>0 or coalesce((p_condition->>'expiresOn')::integer,-1)=p_turn) then not (p_action='signature' or (p_side='enemy' and p_action in ('role','specialty','boss'))) else true end $function$;
