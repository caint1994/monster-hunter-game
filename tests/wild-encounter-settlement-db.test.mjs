import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {createServer} from "node:net";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
import {pathToFileURL} from "node:url";

// Run the production settlement and recovery patches in disposable PostgreSQL.
// The existing reward candidate functions are represented by minimal fixtures
// so this test isolates the receipt, save locking and settlement transaction.
const require=createRequire(new URL("./gifting/package.json",import.meta.url));
const {default:EmbeddedPostgres}=await import(pathToFileURL(require.resolve("embedded-postgres")));
const {Client}=require("pg");
const schema=`
create schema private;
grant usage on schema private to service_role,authenticated,anon;
create table public.player_saves(user_id uuid primary key,payload jsonb not null,revision bigint not null,updated_at timestamptz default now());
create table private.wild_encounters(
 id uuid primary key,user_id uuid not null,barcode text not null,scan_request_id uuid not null,status text not null,resolved_at timestamptz,
 constraint wild_encounters_status_check check (status in ('pending','won','lost')),
 constraint wild_encounters_check check ((status='pending' and resolved_at is null) or (status in ('won','lost') and resolved_at is not null))
);
create table private.wild_battle_sessions(encounter_id uuid primary key,state jsonb not null,rules_version text not null,status text not null,updated_at timestamptz default now());
create table private.scanner_random_receipts(user_id uuid not null,request_id uuid not null,reward_code text not null,barcode text not null,primary key(user_id,request_id),unique(user_id,reward_code));
alter table private.scanner_random_receipts enable row level security;
grant select,update on public.player_saves,private.wild_encounters,private.wild_battle_sessions to service_role;
create function private.scanborn_form_stats(text,text,integer,text,text,jsonb,integer,boolean)
 returns jsonb language sql as $$select '{}'::jsonb$$;
revoke all on function private.scanborn_form_stats(text,text,integer,text,text,jsonb,integer,boolean) from public,anon,authenticated;
create function private.scanborn_wild_inventory_candidate(p jsonb,stock jsonb,spent jsonb) returns jsonb language sql as $$select jsonb_build_object('allowed',true,'payload',p,'spent',spent)$$;
create function private.scanborn_wild_squad_xp_candidate(p jsonb,s jsonb,v text) returns jsonb language sql as $$
 select jsonb_build_object('allowed',true,'payload',jsonb_set(p,'{data,monsterCollection}',to_jsonb('[{"barcode":"owned","xp":16}]'::text)),'awards',jsonb_build_array(jsonb_build_object('barcode','owned','xp',12)))$$;
create function private.scanborn_wild_seeker_candidate(p jsonb,s jsonb,d date) returns jsonb language sql as $$select jsonb_build_object('allowed',true,'payload',p,'xp',15)$$;
`;
test("wild battle permissions, settlement and pre-battle escape", {timeout:120000},async t=>{
 const temp=await mkdtemp(join(tmpdir(),"scanborn-wild-save-db-"));
 const listener=createServer();await new Promise((resolve,reject)=>{listener.once("error",reject);listener.listen(0,"127.0.0.1",resolve);});
 const port=listener.address().port;await new Promise(resolve=>listener.close(resolve));
 const password=randomUUID(),logs=[];
 const pg=new EmbeddedPostgres({databaseDir:join(temp,"data"),port,user:"postgres",password,persistent:false,postgresFlags:["-h","127.0.0.1","-c","unix_socket_directories="],onLog:v=>logs.push(String(v)),onError:v=>logs.push(String(v))});
 const config={host:"127.0.0.1",port,user:"postgres",password,database:"postgres"};
 let owner;
 const code="0299770000147",old="0299770000246",barcode="5901234123464";
 const core={claims:{},equipped:{},eggs:{},skins:{}};
 async function seed({outcome="won",revision=7,origin="matching",expansion={...core,scanOrigins:{[old]:"5901234123457"},resolvedWildEncounters:[old]}}={}){
  const user=randomUUID(),encounter=randomUUID(),request=randomUUID();
  const payload={data:{monsterCollection:'[{"barcode":"owned","xp":4}]',monsterHunterEconomy:"100",monsterHunterMissions:"{}",monsterDiscoveryExpansion:expansion===null?null:JSON.stringify(expansion)}};
  const state=outcome==="active"?{phase:"player_action",playerHP:35,enemyHP:10,saveRevision:7}:
   {phase:"completed",outcome,settlementPending:true,enemyHP:outcome==="won"?0:10,playerHP:outcome==="won"?35:0,saveRevision:7,battleItemStock:{},masteryParticipants:["owned"],playerCombat:{barcode:"owned"}};
  await owner.query("insert into public.player_saves(user_id,payload,revision) values($1,$2,$3)",[user,payload,revision]);
  await owner.query("insert into private.wild_encounters(id,user_id,barcode,scan_request_id,status) values($1,$2,$3,$4,'pending')",[encounter,user,code,request]);
  if(outcome!==null)await owner.query("insert into private.wild_battle_sessions(encounter_id,state,rules_version,status) values($1,$2,'fixture',$3)",[encounter,state,outcome]);
  if(origin!=="legacy")await owner.query("insert into private.scanner_random_receipts values($1,$2,$3,$4)",[origin==="wrongUser"?randomUUID():user,origin==="wrongRequest"?randomUUID():request,origin==="wrongReward"?old:code,barcode]);
  return {user,encounter,payload,revision};
 }
 async function call(sql,{user,encounter},role="service_role"){
  assert.ok(["anon","authenticated","service_role"].includes(role));
  const c=new Client(config);await c.connect();
  try{await c.query("begin");await c.query("set local role "+role);
   const r=await c.query(sql,[user,encounter]);
   await c.query("commit");return r.rows[0].result;
  }catch(e){await c.query("rollback");throw e;}finally{await c.end();}
 }
 const settle=(fixture,role)=>call("select private.scanborn_settle_wild_battle($1,$2) as result",fixture,role);
 const flee=(fixture,role)=>call("select public.scanborn_flee_wild($1,$2) as result",fixture,role);
 const encounterState=async({encounter})=>(await owner.query(`select e.status,e.resolved_at is not null as resolved,to_jsonb(b) as battle
  from private.wild_encounters e left join private.wild_battle_sessions b on b.encounter_id=e.id where e.id=$1`,[encounter])).rows[0];
 const saved=async({user})=>(await owner.query("select payload,revision::int from public.player_saves where user_id=$1",[user])).rows[0];
 const ex=row=>JSON.parse(row.payload.data.monsterDiscoveryExpansion);
 try{
  await pg.initialise();await pg.start();owner=new Client(config);await owner.connect();
  await owner.query(await readFile(new URL("./gifting/auth-fixture.sql",import.meta.url),"utf8"));
  await owner.query(schema);
  await owner.query(await readFile(new URL("../supabase/patches/wild_encounter_save_origin.sql",import.meta.url),"utf8"));
  const stats="private.scanborn_form_stats(text,text,integer,text,text,jsonb,integer,boolean)";
  const canExecute=async(role,signature)=>(await owner.query("select has_function_privilege($1::name,$2::text,'EXECUTE') as ok",[role,signature])).rows[0].ok;
  assert.equal(await canExecute("service_role",stats),false);
  await owner.query(await readFile(new URL("../supabase/patches/wild_encounter_recovery.sql",import.meta.url),"utf8"));
  await t.test("only the battle service can calculate stats and release an encounter",async()=>{
   for(const role of ["service_role","anon","authenticated"]){
    for(const signature of [stats,"public.scanborn_flee_wild(uuid,uuid)"]){
     assert.equal(await canExecute(role,signature),role==="service_role",role+" "+signature);
    }
   }
   assert.equal((await owner.query("select prosecdef from pg_proc where oid='public.scanborn_flee_wild(uuid,uuid)'::regprocedure")).rows[0].prosecdef,false);
  });
  await t.test("concurrent escapes resolve the scanned reward once and leave all other progress intact",async()=>{
   const expansion={...core,claims:{gear:{kind:"equipment",gear:"fang"}},pendingWildBarcode:code,scanOrigins:{[old]:"5901234123457"},resolvedWildEncounters:[old]};
   const fixture=await seed({outcome:null,expansion}),unrelated=await seed({outcome:null});
   const results=await Promise.all([flee(fixture),flee(fixture)]);
   for(const result of results){
    assert.equal(result.allowed,true);assert.equal(result.fled,true);assert.equal(result.revision,8);
   }
   const row=await saved(fixture);
   assert.equal(row.revision,8);
   assert.deepEqual({...row.payload.data,monsterDiscoveryExpansion:null},{...fixture.payload.data,monsterDiscoveryExpansion:null});
   assert.deepEqual(ex(row),{...expansion,pendingWildBarcode:null,scanOrigins:{...expansion.scanOrigins,[code]:barcode},resolvedWildEncounters:[old,code]});
   assert.deepEqual(await encounterState(fixture),{status:"fled",resolved:true,battle:null});
   assert.deepEqual(await saved(unrelated),{payload:unrelated.payload,revision:7});
   assert.deepEqual(await encounterState(unrelated),{status:"pending",resolved:false,battle:null});
  });
  await t.test("a server-only encounter can be released before any pending barcode reaches the save",async()=>{
   const fixture=await seed({outcome:null,expansion:null});
   assert.equal((await flee(fixture)).fled,true);
   assert.deepEqual(ex(await saved(fixture)),{...core,pendingWildBarcode:null,resolvedWildEncounters:[code],scanOrigins:{[code]:barcode}});
  });
  await t.test("another account and untrusted callers cannot release a pending encounter",async()=>{
   const fixture=await seed({outcome:null}),other=await seed({outcome:null});
   assert.equal((await flee({...fixture,user:other.user})).allowed,false);
   for(const role of ["anon","authenticated"])await assert.rejects(flee(fixture,role),{code:"42501"});
   for(const f of [fixture,other]){
    assert.deepEqual(await saved(f),{payload:f.payload,revision:7});
    assert.deepEqual(await encounterState(f),{status:"pending",resolved:false,battle:null});
   }
  });
  await t.test("an active or completed battle cannot be abandoned from squad setup",async()=>{
   for(const outcome of ["active","won","lost"]){
    const fixture=await seed({outcome}),before=await encounterState(fixture);
    assert.equal((await flee(fixture)).allowed,false);
    assert.deepEqual(await encounterState(fixture),before);
    assert.deepEqual(await saved(fixture),{payload:fixture.payload,revision:7});
   }
  });
  await t.test("concurrent victory retries award once, preserve existing origins and save the matching origin",async()=>{
   const fixture=await seed(),unrelated=await seed();
   const results=await Promise.all([settle(fixture),settle(fixture)]);
   assert.ok(results.every(r=>r.allowed));assert.equal(results.filter(r=>r.alreadySettled).length,1);
   assert.deepEqual(results[0].receipt,results[1].receipt);
   const row=await saved(fixture);
   assert.equal(row.revision,8);assert.equal(row.payload.data.monsterHunterEconomy,"120");
   assert.deepEqual(JSON.parse(row.payload.data.monsterCollection),[{barcode:"owned",xp:16,masteryWins:1}]);
   assert.deepEqual(ex(row).scanOrigins,{[old]:"5901234123457",[code]:barcode});
   assert.deepEqual(ex(row).resolvedWildEncounters,[old,code]);
   assert.equal(ex(row).pendingWildBarcode,null);assert.deepEqual((await saved(unrelated)).payload,unrelated.payload);
  });
  await t.test("loss and first-ever expansion initialize valid maps and preserve receipt",async()=>{
   const fixture=await seed({outcome:"lost",expansion:null});assert.equal((await settle(fixture)).allowed,true);
   const row=await saved(fixture);assert.equal(row.revision,8);assert.equal(row.payload.data.monsterHunterEconomy,"100");
   assert.deepEqual(ex(row),{...core,scanOrigins:{[code]:barcode},pendingWildBarcode:null,resolvedWildEncounters:[code]});
  });
  await t.test("legacy or unrelated receipt never supplies an origin",async()=>{
   for(const origin of ["legacy","wrongUser","wrongRequest","wrongReward"]){
    const fixture=await seed({origin});assert.equal((await settle(fixture)).allowed,true);
    assert.deepEqual(ex(await saved(fixture)).scanOrigins,{[old]:"5901234123457"});
   }
  });
  await t.test("stale revision, malformed map, and untrusted roles cannot write rewards",async()=>{
   for(const [fixture,reason] of [[await seed({revision:8}),"save_conflict"],[await seed({expansion:{...core,scanOrigins:[]}}),"invalid_scan_origins"]]){
    assert.equal((await settle(fixture)).reason,reason);
    assert.deepEqual(await saved(fixture),{payload:fixture.payload,revision:fixture.revision});
   }
   const fixture=await seed();
   for(const role of ["anon","authenticated"])await assert.rejects(settle(fixture,role),{code:"42501"});
   assert.deepEqual(await saved(fixture),{payload:fixture.payload,revision:fixture.revision});
  });
 }catch(e){console.error(logs.slice(-15).join("\n"));throw e;}
 finally{await owner?.end();await pg.stop().catch(()=>{});await rm(temp,{recursive:true,force:true});}
});
