import test from "node:test";
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {createServer} from "node:net";
import {mkdtemp,readFile,rm} from "node:fs/promises";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {randomUUID} from "node:crypto";
import {pathToFileURL} from "node:url";

// Disposable PostgreSQL only: synthetic accounts, no live project credentials.
const require=createRequire(new URL("./gifting/package.json",import.meta.url));
const {default:EmbeddedPostgres}=await import(pathToFileURL(require.resolve("embedded-postgres")));
const {Client}=require("pg");
const ids={player:"10000000-0000-4000-8000-000000000010",dev:"10000000-0000-4000-8000-000000000011",unverified:"10000000-0000-4000-8000-000000000012"};
function ean(n){
  const body="5901234"+String(n).padStart(5,"0");
  const sum=[...body].reduce((a,x,i)=>a+Number(x)*(i%2?3:1),0);
  return body+(10-sum%10)%10;
}
const code={owned:ean(1),claimed:ean(2),equipment:ean(3),resolved:ean(4),dismissed:ean(5),fresh:ean(6),other:ean(7),extra:ean(8),local:ean(9),maxed:ean(10),extra2:ean(11)};
const initialSchema=`
create schema private;
grant usage on schema private to authenticated;
create table public.player_saves(user_id uuid primary key references auth.users(id),payload jsonb not null);
create table private.daily_barcode_scans(user_id uuid not null references auth.users(id),barcode text not null,scan_day date not null,request_id uuid not null,primary key(user_id,barcode));
create table private.scanner_energy(user_id uuid primary key references auth.users(id),energy integer not null default 50 check(energy between 0 and 50),updated_at timestamptz not null default now());
-- The production helper serializes normal-account energy operations with FOR UPDATE.
create function private.scanner_energy_state() returns jsonb language plpgsql security definer set search_path='' as $fn$
declare
 hunter uuid:=auth.uid();current_energy integer;last_update timestamptz;ticks integer;
 now_at timestamptz:=statement_timestamp();is_dev boolean;
begin
 if hunter is null or not exists(select 1 from auth.users where id=hunter and email_confirmed_at is not null) then
  raise exception 'Verified account required' using errcode='42501';
 end if;
 is_dev:=hunter='10000000-0000-4000-8000-000000000011'::uuid;
 if is_dev then return jsonb_build_object('energy',50,'capacity',50,'developer',true,'next_at',null);end if;
 insert into private.scanner_energy(user_id) values(hunter) on conflict do nothing;
 select energy,updated_at into current_energy,last_update from private.scanner_energy where user_id=hunter for update;
 if current_energy<50 then
  ticks:=greatest(0,floor(extract(epoch from (now_at-last_update))/1200)::integer);
  if ticks>0 then
   current_energy:=least(50,current_energy+ticks);
   last_update:=case when current_energy=50 then now_at else last_update+(ticks*interval '20 minutes') end;
   update private.scanner_energy set energy=current_energy,updated_at=last_update where user_id=hunter;
  end if;
 else
  last_update:=now_at;
  update private.scanner_energy set updated_at=last_update where user_id=hunter;
 end if;
 return jsonb_build_object('energy',current_energy,'capacity',50,'developer',false,'next_at',case when current_energy>=50 then null else to_jsonb(last_update+interval '20 minutes') end);
end;$fn$;
revoke all on all tables in schema private from public,anon,authenticated;
revoke all on public.player_saves from public,anon,authenticated;
`;
test("scanner energy is charged only for newly accepted eligible scans in PostgreSQL",{timeout:120000},async t=>{
  const temp=await mkdtemp(join(tmpdir(),"scanborn-scanner-db-"));
  const listener=createServer();
  await new Promise((resolve,reject)=>{listener.once("error",reject);listener.listen(0,"127.0.0.1",resolve);});
  const port=listener.address().port;await new Promise(resolve=>listener.close(resolve));
  const password=randomUUID(),logs=[];
  const pg=new EmbeddedPostgres({databaseDir:join(temp,"data"),port,user:"postgres",password,persistent:false,postgresFlags:["-h","127.0.0.1","-c","unix_socket_directories="],onLog:v=>logs.push(String(v)),onError:v=>logs.push(String(v))});
  const config={host:"127.0.0.1",port,user:"postgres",password,database:"postgres"};
  let owner;
  async function rpc(barcode,{user=ids.player,request=randomUUID(),local=false,legacy=false,random=false,role="authenticated"}={}){
    const c=new Client(config);await c.connect();
    try{
      await c.query("begin");
      await c.query("select set_config('request.jwt.claim.sub',$1,true)",[user??""]);
      assert.ok(["authenticated","anon"].includes(role));await c.query("set local role "+role);
      const r=legacy?await c.query("select public.register_daily_barcode_scan($1,$2) as result",[barcode,request]):await c.query("select public.register_daily_barcode_scan_"+(random?"v3":"v2")+"($1,$2,$3) as result",[barcode,request,local]);
      await c.query("commit");return r.rows[0].result;
    }catch(e){await c.query("rollback");throw e;}finally{await c.end();}
  }
  const energy=async()=>(await owner.query("select energy from private.scanner_energy where user_id=$1",[ids.player])).rows[0].energy;
  const setEnergy=n=>owner.query("update private.scanner_energy set energy=$1,updated_at=now() where user_id=$2",[n,ids.player]);
  const scans=async barcode=>Number((await owner.query("select count(*) from private.daily_barcode_scans where user_id=$1 and barcode=$2",[ids.player,barcode])).rows[0].count);
  try{
    await pg.initialise();await pg.start();owner=new Client(config);await owner.connect();
    await owner.query(await readFile(new URL("./gifting/auth-fixture.sql",import.meta.url),"utf8"));
    await owner.query(initialSchema);
    await owner.query(await readFile(new URL("../supabase/patches/scanner_reward_eligibility.sql",import.meta.url),"utf8"));
    await owner.query("create function public.register_daily_barcode_scan(p_barcode text,p_request_id uuid) returns boolean language sql security invoker set search_path='' as $$select private.register_daily_barcode_scan(p_barcode,p_request_id)$$;revoke all on function public.register_daily_barcode_scan(text,uuid) from public,anon;grant execute on function public.register_daily_barcode_scan(text,uuid) to authenticated;");
    await owner.query(await readFile(new URL("../supabase/patches/scanner_randomisation.sql",import.meta.url),"utf8"));
    for(const [name,id] of Object.entries(ids))await owner.query("insert into auth.users(id,email,email_confirmed_at) values($1,$2,$3)",[id,name+"@example.invalid",name==="unverified"?null:new Date()]);
    const day=(await owner.query("select ((now() at time zone 'UTC')::date)::text as day")).rows[0].day;
    const payload={data:{monsterCollection:JSON.stringify([{barcode:code.owned,level:25},{barcode:code.dismissed,donated:true},{barcode:code.maxed,level:100},{barcode:"DAILY-ESSENCE-"+day+"-"+code.maxed,donated:true}]),monsterRewardBarcodes:JSON.stringify([code.claimed]),monsterDiscoveryExpansion:JSON.stringify({claims:{[code.equipment]:{kind:"equipment"}},resolvedWildEncounters:[code.resolved]})}};
    await owner.query("insert into public.player_saves(user_id,payload) values($1,$2)",[ids.player,payload]);
    await owner.query("insert into private.scanner_energy(user_id,energy) values($1,3)",[ids.player]);
    await t.test("already claimed rewards, dismissed monsters, and local claims are free and unrecorded",async()=>{
      for(const barcode of [code.claimed,code.equipment,code.resolved,code.dismissed]){
        assert.equal((await rpc(barcode)).status,"already_claimed");assert.equal(await energy(),3);assert.equal(await scans(barcode),0);
      }
      assert.equal((await rpc(code.local,{local:true})).status,"already_claimed");assert.equal(await energy(),3);assert.equal(await scans(code.local),0);
      assert.equal((await rpc(code.maxed)).status,"already_scanned_today");assert.equal(await energy(),3);
    });
    await t.test("new scan charges once, same-day duplicate and original request retry are free",async()=>{
      const request=randomUUID();let receipt=await rpc(code.fresh,{request});
      assert.equal(receipt.status,"accepted");assert.equal(receipt.replayed,false);assert.equal(await energy(),2);
      assert.equal((await rpc(code.fresh)).status,"already_scanned_today");assert.equal(await energy(),2);
      receipt=await rpc(code.fresh,{request});assert.equal(receipt.status,"accepted");assert.equal(receipt.replayed,true);assert.equal(await energy(),2);assert.equal(await scans(code.fresh),1);
    });
    await t.test("owned Scanborn can train again on the following UTC day",async()=>{
      assert.equal((await rpc(code.owned)).status,"accepted");assert.equal(await energy(),1);
      assert.equal((await rpc(code.owned)).status,"already_scanned_today");assert.equal(await energy(),1);
      await owner.query("update private.daily_barcode_scans set scan_day=scan_day-1 where user_id=$1 and barcode=$2",[ids.player,code.owned]);
      assert.equal((await rpc(code.owned)).status,"accepted");assert.equal(await energy(),0);
      assert.equal((await rpc(code.other)).status,"insufficient_energy");assert.equal(await scans(code.other),0);assert.equal(await energy(),0);
      assert.equal((await rpc(code.claimed)).status,"already_claimed");assert.equal(await energy(),0);
    });
    await t.test("concurrent requests cannot spend more than the available charge",async()=>{
      await setEnergy(1);
      const r=await Promise.all([rpc(code.other),rpc(code.extra)]);
      assert.deepEqual(r.map(x=>x.status).sort(),["accepted","insufficient_energy"]);assert.equal(await energy(),0);
      await setEnergy(2);
      const same=await Promise.all([rpc(code.extra2),rpc(code.extra2)]);
      assert.deepEqual(same.map(x=>x.status).sort(),["accepted","already_scanned_today"]);assert.equal(await energy(),1);
    });
    await t.test("legacy Boolean clients and developer accounts retain their contract",async()=>{
      assert.equal(await rpc(code.claimed,{legacy:true}),false);assert.equal(await energy(),1);
      assert.equal(await rpc(code.fresh,{legacy:true}),false);assert.equal(await energy(),1);
      assert.equal((await rpc(code.fresh,{user:ids.dev})).status,"accepted");
      assert.equal((await rpc(code.fresh,{user:ids.dev})).status,"already_scanned_today");
      assert.equal((await owner.query("select count(*) as count from private.scanner_energy where user_id=$1",[ids.dev])).rows[0].count,"0");
    });
    await t.test("unverified, anonymous, and checksum-invalid requests are rejected",async()=>{
      await assert.rejects(rpc(code.local,{user:ids.unverified}),e=>e.code==="42501");
      await assert.rejects(rpc(code.local,{user:null,role:"anon"}),e=>e.code==="42501");
      const bad=code.local.slice(0,12)+((Number(code.local.at(-1))+1)%10);
      await assert.rejects(rpc(bad),e=>e.code==="22023");
      assert.equal(await energy(),1);
    });
    await t.test("v3 permits previously claimed physical barcodes, creates server receipts and charges only once",async()=>{
      await setEnergy(5);
      const request=randomUUID();
      const first=await rpc(code.claimed,{random:true,request});
      assert.equal(first.status,"accepted");assert.match(first.rewardCode,/^029977\d{7}$/);assert.equal(await energy(),4);
      const retry=await rpc(code.claimed,{random:true,request});
      assert.equal(retry.replayed,true);assert.equal(retry.rewardCode,first.rewardCode);assert.equal(await energy(),4);
      const same=await rpc(code.claimed,{random:true});assert.equal(same.status,"already_scanned_today");assert.equal(await energy(),4);
      // Move both simulated records back a day, not the player's real data.
      await owner.query("update private.daily_barcode_scans set scan_day=scan_day-1 where user_id=$1 and barcode=$2",[ids.player,code.claimed]);
      await owner.query("update private.scanner_random_receipts set scan_day=scan_day-1 where user_id=$1 and barcode=$2",[ids.player,code.claimed]);
      const tomorrow=await rpc(code.claimed,{random:true});
      assert.equal(tomorrow.status,"accepted");assert.notEqual(tomorrow.rewardCode,first.rewardCode);assert.equal(await energy(),3);
      assert.equal((await rpc(code.dismissed,{random:true})).status,"accepted");assert.equal(await energy(),2);
      assert.equal((await rpc(code.equipment,{random:true})).status,"accepted");assert.equal(await energy(),1);
      const race=await Promise.all([rpc(code.resolved,{random:true}),rpc(code.local,{random:true})]);
      assert.deepEqual(race.map(x=>x.status).sort(),["accepted","insufficient_energy"]);assert.equal(await energy(),0);
      const unavailable=await rpc(code.maxed,{random:true});
      assert.equal(unavailable.status,"insufficient_energy");assert.equal(unavailable.rewardCode,undefined);
      assert.equal((await rpc("0200000000035",{random:true})).status,"already_claimed");assert.equal(await energy(),0);
    });
    await t.test("secure wild trigger uses the random receipt identity and pending fights roll back new scans",async()=>{
      await owner.query("create table private.wild_encounters(user_id uuid,barcode text,scan_request_id uuid,status text default 'pending');create function private.scanborn_wild_rollout_allowed(uuid) returns boolean language sql as 'select true';create function private.scanborn_wild_eligible(jsonb,text) returns boolean language sql as 'select true';create trigger scanborn_capture_wild_scan after insert or update of scan_day,request_id on private.daily_barcode_scans for each row execute function private.scanborn_capture_wild_scan()");
      await setEnergy(3);
      const physical=ean(30),request=randomUUID();
      const accepted=await rpc(physical,{random:true,request});
      const encounter=(await owner.query("select barcode,scan_request_id from private.wild_encounters where user_id=$1",[ids.player])).rows[0];
      assert.equal(encounter.barcode,accepted.rewardCode);assert.equal(encounter.scan_request_id,request);assert.notEqual(encounter.barcode,physical);
      assert.equal(await energy(),2);
      await assert.rejects(rpc(ean(31),{random:true}),/Resolve pending wild encounter/);
      assert.equal(await energy(),2);assert.equal(await scans(ean(31)),0);
      assert.equal((await owner.query("select count(*)::int as n from private.scanner_random_receipts where user_id=$1 and barcode=$2",[ids.player,ean(31)])).rows[0].n,0);
    });
  }finally{
    if(owner)await owner.end().catch(()=>{});
    await pg.stop().catch(()=>{});await rm(temp,{recursive:true,force:true});
  }
});
