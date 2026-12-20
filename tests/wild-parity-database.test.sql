\set ON_ERROR_STOP on
begin;
do $$ begin
  assert not has_function_privilege('authenticated','public.scanborn_wild_gateway(uuid,text,uuid,text[],bigint,integer,text,text,integer)','EXECUTE'),'gateway must remain server only';
  assert not has_function_privilege('anon','private.scanborn_execute_wild_extension(uuid,uuid,integer,text,text)','EXECUTE'),'extension must remain server only';
  assert has_function_privilege('service_role','public.scanborn_wild_gateway(uuid,text,uuid,text[],bigint,integer,text,text,integer)','EXECUTE'),'service role can call gateway';
end;$$;
insert into private.wild_encounters values ('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222','pending','5901234123458');
insert into private.wild_battle_sessions values ('11111111-1111-4111-8111-111111111111','fixture',
'{"phase":"player_action","playerSpecies":"Smokewraith","enemySpecies":"Aquavelle",
"playerCombat":{"species":"Smokewraith","familyId":"smoke","level":55,"role":"disruptor","rarity":"Common","barcode":"fixture","elements":["undead","shadow"],"stats":{"attack":50,"defence":50,"specialAttack":50,"specialDefence":50},"moves":["physical","slam","energy","breaker"]},
"enemyCombat":{"species":"Aquavelle","familyId":"tide","level":55,"role":"support","rarity":"Common","barcode":"WILD ENCOUNTER","elements":["water"],"stats":{"attack":50,"defence":50,"specialAttack":50,"specialDefence":50}},
"playerHP":100,"playerMaxHP":100,"enemyHP":100,"enemyMaxHP":100,"playerSignal":100,"enemySignal":60,"playerGuard":false,"enemyGuard":false,"overload":{"charge":0},"playerStages":{},"enemyStages":{},"specialUsed":false}'::jsonb,1,'active',now());
set local role service_role;
do $$
declare e constant uuid:='11111111-1111-4111-8111-111111111111'; u constant uuid:='22222222-2222-4222-8222-222222222222'; r jsonb; s jsonb; begin
r:=private.scanborn_dispatch_wild_action(u,e,1,'field','heat',null);
assert r->>'allowed'='false','incompatible weather must be rejected';
r:=private.scanborn_dispatch_wild_action(u,e,1,'field','eclipse',null);
assert r->>'allowed'='true' and (r#>>'{state,playerSignal}')::int=80 and r#>>'{state,weather,key}'='eclipse' and (r#>>'{state,weather,until}')::int=5 and (r->>'turn')::int=2,'weather costs 20 and runs for five turns';
r:=private.scanborn_dispatch_wild_action(u,e,1,'field','clear',null);
assert r->>'allowed'='false','stale turn rejected';
r:=private.scanborn_dispatch_wild_action(u,e,2,'tactic','focus',null);
assert r->>'allowed'='true' and (r#>>'{state,playerSignal}')::int=65 and (r#>>'{state,playerStages,attack}')::int=1,'focus costs 15';
r:=private.scanborn_dispatch_wild_action(u,e,3,'tactic','jab',null);
assert r->>'allowed'='true' and (r#>>'{state,playerSignal}')::int=70 and (r#>>'{action,playerAction,damage}')::int>0,'Jab does damage and earns 5 Signal';
r:=private.scanborn_dispatch_wild_action(u,e,4,'field','clear',null);
assert r->>'allowed'='true' and (r#>>'{state,playerSignal}')::int=60 and r#>>'{state,weather,key}' is null,'clear costs 10 and removes weather';
r:=private.scanborn_dispatch_wild_action(u,e,5,'special',null,null);
assert r->>'allowed'='true' and r#>>'{state,specialUsed}'='true' and (r#>>'{state,enemySignal}')::int=20 and (r#>>'{action,damage}')::int>0,'Ash Lock drains 40 and hits';
r:=private.scanborn_dispatch_wild_action(u,e,6,'special',null,null);
assert r->>'allowed'='false','one special per monster';
r:=private.scanborn_dispatch_wild_action('33333333-3333-4333-8333-333333333333',e,6,'tactic','brace',null);
assert r->>'allowed'='false','cannot act on another encounter';
select state into s from private.wild_battle_sessions where encounter_id=e;
assert (s->>'playerSignal')::int=60,'rejected requests do not spend signal';
update private.wild_battle_sessions set state=jsonb_set(jsonb_set(s,'{specialUsed}','false'),'{playerCombat,level}','49') where encounter_id=e;
r:=private.scanborn_dispatch_wild_action(u,e,6,'special',null,null);
assert r->>'allowed'='false','special locked below level 50';
update private.wild_battle_sessions set state=jsonb_set(s,'{playerSignal}','5') where encounter_id=e;
r:=private.scanborn_dispatch_wild_action(u,e,6,'tactic','brace',null);
assert r->>'allowed'='false','not enough Signal';
r:=private.scanborn_dispatch_wild_action(u,e,6,'field','trap',null);
assert r->>'allowed'='false','single wild opponent cannot trigger a trap';
end;$$;
reset role;
rollback;
