import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {autosave} from '../cloud-autosave.mjs';
import {snapshot} from '../cloud-save.mjs';
import {saveCloudBase} from '../account-storage.mjs';
function fixture(){
 const map=new Map([['monsterCollection','[]'],['monsterHunterEconomy','10'],['monsterDiscoveryExpansion','{"claims":{}}']]);
 const storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,String(v)),removeItem:k=>map.delete(k)};
 let row={payload:snapshot(storage),revision:1,schema_version:45},reads=0,writes=0,clock=0,online=true,fail=false;
 saveCloudBase(storage,row.payload,1);
 const transport={read:async()=>{reads++;if(fail)throw Error('simulated network failure');return structuredClone(row)},write:async(_uid,payload,revision)=>{assert.equal(revision,row.revision);writes++;row={payload:structuredClone(payload),revision:revision+1,schema_version:45};return row.revision}};
 const a=autosave({storage,transport,userId:'synthetic',online:()=>online,now:()=>clock});
 return {a,storage,at:n=>clock=n,fail:v=>fail=v,online:v=>online=v,counts:()=>({reads,writes}),row:()=>row,remote:v=>{row={payload:{...row.payload,data:{...row.payload.data,monsterHunterEconomy:String(v)}},revision:row.revision+1,schema_version:45}}};
}
test('clean background reads fall from every 30 seconds to every 90; dirty and explicit saves remain immediate',async()=>{
 const f=fixture();await f.a.flush();
 for(const n of [30000,60000]){f.at(n);await f.a.backgroundFlush();}
 assert.deepEqual(f.counts(),{reads:1,writes:0});
 f.at(90000);await f.a.backgroundFlush();assert.deepEqual(f.counts(),{reads:2,writes:0});
 f.at(91000);f.storage.setItem('monsterHunterEconomy','11');await f.a.backgroundFlush();assert.equal(f.row().payload.data.monsterHunterEconomy,'11');
 f.at(92000);await f.a.flush();assert.deepEqual(f.counts(),{reads:4,writes:1});
 const ready=await f.a.prepareForScan();assert.equal(ready.status,'ready');assert.equal(ready.remote.revision,f.row().revision);
 f.a.stop();
});
test('retry background failures with bounded backoff; explicit save bypasses backoff and preserves offline progress',async()=>{
 const f=fixture();f.fail(true);await f.a.backgroundFlush();assert.equal(f.counts().reads,1);
 f.at(1000);await f.a.backgroundFlush();assert.equal(f.counts().reads,1);
 f.at(15000);await f.a.backgroundFlush();assert.equal(f.counts().reads,2);
 f.at(30000);await f.a.backgroundFlush();assert.equal(f.counts().reads,2);
 f.fail(false);f.online(false);f.storage.setItem('monsterHunterEconomy','12');await f.a.flush();assert.equal(f.row().payload.data.monsterHunterEconomy,'10');
 f.online(true);await f.a.flush();assert.equal(f.row().payload.data.monsterHunterEconomy,'12');
 f.at(31000);await f.a.backgroundFlush();assert.deepEqual(f.counts(),{reads:3,writes:1});f.a.stop();
});
test('clean periodic sync notices remote revision and does not overwrite cloud progress',async()=>{
 const f=fixture();await f.a.flush();f.remote(15);f.at(90000);await f.a.backgroundFlush();
 assert.equal(f.row().payload.data.monsterHunterEconomy,'15');assert.equal(f.counts().writes,0);f.a.stop();
});
test('arena waits 5 seconds before matchmaking reads, keeps active at 3, backs off errors to 12',()=>{
 const h=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 const start=h.indexOf('function arenaPollDelay('),end=h.indexOf('const teamIds=',start);
 assert.ok(start>0&&end>start);
 const c={arenaPollFailures:0,arenaNextPoll:0,currentArenaMatch:{phase:'waiting'},Date:{now:()=>10000}};
 runInNewContext(h.slice(start,end)+';globalThis.delay=arenaPollDelay;globalThis.settle=settleArenaPoll;',c);
 assert.equal(c.delay('active',0),3000);assert.equal(c.delay('waiting',0),5000);
 assert.deepEqual([1,2,3,9].map(f=>c.delay('active',f)),[3000,6000,12000,12000]);
 c.settle(1000,false);assert.equal(c.arenaNextPoll,6000);c.settle(1000,true);assert.equal(c.arenaNextPoll,13000);
 c.currentArenaMatch.phase='active';c.settle(20000,false);assert.equal(c.arenaNextPoll,23000);assert.equal(c.arenaPollFailures,0);
 assert.match(h,/setInterval\(pollArenaStatus,500,true\)/);
 assert.match(h,/if\(scheduled&&Date\.now\(\)<arenaNextPoll\)return/);
});
