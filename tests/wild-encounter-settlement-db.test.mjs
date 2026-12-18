import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {createServer} from "node:net";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
import {pathToFileURL} from "node:url";

// Disposable PostgreSQL; run the actual production settlement replacement.
// The existing reward candidate functions are represented by minimal fixtures
// so this test isolates the receipt, save locking and settlement transaction.
const require=createRequire(new URL("./gifting/package.json",import.meta.url));
const {default:EmbeddedPostgres}=await import(pathToFileURL(require.resolve("embedded-postgres")));
const {Client}=require("pg");
const schema=`
create schema private;
grant usage on schema private to service_role,authenticated,anon;
create table public.player_saves(user_id uuid primary key,payload jsonb not null,revision bigint not null,updated_at timestamptz default now());
create table private.wild_encounters(id uuid primary key,user_id uuid not null,barcode text not null,scan_request_id uuid not null,status text not null,resolved_at timestamptz);
create table private.wild_battle_sessions(encounter_id uuid primary key,state jsonb not null,rules_version text not null,status text not null,updated_at timestamptz default now());
create table private.scanner_random_receipts(user_id uuid not null,request_id uuid not null,reward_code text not null,barcode text not null,primary key(user_id,request_id),unique(user_id,reward_code));
alter table private.scanner_random_receipts enable row level security;
grant select,update on public.player_saves,private.wild_encounters,private.wild_battle_sessions to service_role;
create function private.scanborn_wild_inventory_candidate(p jsonb,stock jsonb,spent jsonb) returns jsonb language sql as $$select jsonb_build_object('allowed',true,'payload',p,'spent',spent)$$;
create function private.scanborn_wild_squad_xp_candidate(p jsonb,s jsonb,v text) returns jsonb language sql as $$
 select jsonb_build_object('allowed',true,'payload',jsonb_set(p,'{data,monsterCollection}',to_jsonb('[{"barcode":"owned","xp":16}]'::text)),'awards',jsonb_build_array(jsonb_build_object('barcode','owned','xp',12)))$$;
create function private.scanborn_wild_seeker_candidate(p jsonb,s jsonb,d date) returns jsonb language sql as $$select jsonb_build_object('allowed',true,'payload',p,'xp',15)$$;
`;
test("settlement atomically records only the authoritative wild scan origin", {timeout:120000},async t=>{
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
  const state={phase:"completed",outcome,settlementPending:true,enemyHP:outcome==="won"?0:10,playerHP:outcome==="won"?35:0,saveRevision:7,battleItemStock:{},masteryParticipants:["owned"],playerCombat:{barcode:"owned"}};
  await owner.query("insert into public.player_saves(user_id,payload,revision) values($1,$2,$3)",[user,payload,revision]);
  await owner.query("insert into private.wild_encounters(id,user_id,barcode,scan_request_id,status) values($1,$2,$3,$4,'pending')",[encounter,user,code,request]);
  await owner.query("insert into private.wild_battle_sessions(encounter_id,state,rules_version,status) values($1,$2,'fixture',$3)",[encounter,state,outcome]);
  if(origin!=="legacy")await owner.query("insert into private.scanner_random_receipts values($1,$2,$3,$4)",[origin==="wrongUser"?randomUUID():user,origin==="wrongRequest"?randomUUID():request,origin==="wrongReward"?old:code,barcode]);
  return {user,encounter,payload,revision};
 }
 async function settle({user,encounter},role="service_role"){
  assert.ok(["anon","authenticated","service_role"].includes(role));
  const c=new Client(config);await c.connect();
  try{await c.query("begin");await c.query("set local role "+role);
   const r=await c.query("select private.scanborn_settle_wild_battle($1,$2) as result",[user,encounter]);
   await c.query("commit");return r.rows[0].result;
  }catch(e){await c.query("rollback");throw e;}finally{await c.end();}
 }
 const saved=async({user})=>(await owner.query("select payload,revision::int from public.player_saves where user_id=$1",[user])).rows[0];
 const ex=row=>JSON.parse(row.payload.data.monsterDiscoveryExpansion);
 try{
  await pg.initialise();await pg.start();owner=new Client(config);await owner.connect();
  await owner.query(await readFile(new URL("./gifting/auth-fixture.sql",import.meta.url),"utf8"));
  await owner.query(schema);
  await owner.query(await readFile(new URL("../supabase/patches/wild_encounter_save_origin.sql",import.meta.url),"utf8"));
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
