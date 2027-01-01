import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const source=await readFile(new URL('../script.js',import.meta.url),'utf8');
const extract=(a,b)=>{const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);return source.slice(start,end);};
const code=extract('function incubationDate(','  let cloudEggDay=')+extract('function uniqueDiscoveryCount(','  function showExpansionReward(')+extract('function savedRosterVersion(','function scanFamily(')+'\n'+
  extract('function normalizeBarcode','  const energyDisplay')+'\n'+extract('const dailyScanKey','  function showScanRejection')+'\n'+extract('async function processDailyScanLocked','  function makeScanner')+'\n;globalThis.api={processDailyScanLocked,readScanJournal,readScanReceipt,writeScanReceipt,registerGuestScan,storedScanClaimed,guestEggWindow,repeatDay};';
const barcode='4006381333931',other='0036000291452',id='01234567-0123-4123-8123-0123456789ab';
const receiptCode='029977123456'+((10-[...'029977123456'].reduce((sum,d,i)=>sum+Number(d)*(i%2?3:1),0)%10)%10);
function fixture({storage=new Map(),rpc=null,clock={day:'2026-12-19'},save=null,locking=true,current=true}={}){
 const notices=[],claims=[],random={count:0};
 const ctx={guestRoll:async()=>({radiant:false}),Date:class extends Date{constructor(value){super(value??clock.day+'T12:00:00Z');}},crypto:{randomUUID:()=>id,getRandomValues:arr=>{arr[0]=123456+random.count++;return arr;}},navigator:{locks:locking?{}:undefined},gameStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},
  expansion:{claims:{}},rewardLedger:[],collection:[],donatedMonsters:[],barcodeClaimed:()=>false,scannerRevealActive:false,secureWildPending:()=>false,secureWild:null,document:{getElementById:()=>null},statusText:{},firstHuntBarcode:'0200000000035',firstHuntCamera:false,developerScannerSandbox:()=>false,testMode:false,registerAccountScan:rpc,inventoryWritable:true,expansionWritable:true,collectionWritable:true,scanProgressCurrent:()=>current,
  showScanRejection:(...a)=>notices.push(a),refreshScannerEnergy:()=>{},refreshScannerPanelBatch:()=>{},scannerFeedback:()=>{},saveExpansion:next=>{ctx.expansion=next;return true;},rewardForBarcode:()=>({kind:'monster'}),showInventoryRewardBlocked:()=>{},
  discoverMonster:(reward)=>{claims.push(reward);if(save)return save(reward,storage);storage.set('monsterCollection',JSON.stringify([{barcode:reward}]));return true;}};
 runInNewContext(code,ctx);return {ctx,api:ctx.api,storage,notices,claims,random,clock};
}
test('legacy daily records remain duplicate-protected',async()=>{
 const f=fixture({storage:new Map([['monsterHunterDailyScans',JSON.stringify({day:'2026-12-19',codes:[barcode]})]])});
 assert.equal(f.api.registerGuestScan(barcode).status,'already_scanned_today');assert.equal(f.random.count,0);
});
test('guest accepted receipt survives refresh with exactly the original reward',async()=>{
 const f=fixture();const first=f.api.registerGuestScan(barcode);assert.equal(first.status,'accepted');assert.equal(first.rewardCode,receiptCode);
 const after=fixture({storage:f.storage});await after.api.processDailyScanLocked(barcode);
 assert.deepEqual(after.claims,[first.rewardCode]);assert.equal(after.random.count,0);
 const again=fixture({storage:f.storage});await again.api.processDailyScanLocked(barcode);
 assert.equal(again.claims.length,0);assert.equal(again.notices[0][1],'already_scanned_today');
});
test('account request persisted before RPC; lost response retries same request without second charge',async()=>{
 let charges=0,attempts=0;const ids=[];
 const rpc=async(code,request)=>{ids.push(request);if(++attempts===1){charges++;throw Error('response lost after acceptance');}return {status:'accepted',day:'2026-12-19',replayed:true,rewardCode:receiptCode};};
 const first=fixture({rpc});await first.api.processDailyScanLocked(barcode);
 assert.equal(first.api.readScanReceipt(barcode).requestId,id);assert.equal(first.claims.length,0);
 const after=fixture({rpc,storage:first.storage});await after.api.processDailyScanLocked(barcode);
 assert.deepEqual(ids,[id,id]);assert.equal(charges,1);assert.deepEqual(after.claims,[receiptCode]);
 const again=fixture({rpc,storage:first.storage});await again.api.processDailyScanLocked(barcode);
 assert.equal(attempts,2);assert.equal(again.claims.length,0);
});
test('uncertain settlement fails closed rather than duplicating inventory',async()=>{
 const f=fixture();const prior=f.api.registerGuestScan(barcode);
 f.api.writeScanReceipt(barcode,{phase:'settling',rewardCode:prior.rewardCode});
 const after=fixture({storage:f.storage});await after.api.processDailyScanLocked(barcode);
 assert.equal(after.claims.length,0);assert.match(after.ctx.statusText.textContent,/save review/);
});
test('stale tab, missing lock, other account and rollover cannot silently replay receipts',async()=>{
 const f=fixture();f.api.registerGuestScan(barcode);
 const stale=fixture({storage:f.storage,current:false});await stale.api.processDailyScanLocked(barcode);assert.equal(stale.claims.length,0);
 const noLock=fixture({storage:f.storage,locking:false});await noLock.api.processDailyScanLocked(barcode);assert.equal(noLock.claims.length,0);
 const isolated=fixture();assert.equal(isolated.api.readScanReceipt(barcode),undefined);
 const tomorrow=fixture({storage:f.storage,clock:{day:'2026-12-20'}});assert.equal(tomorrow.api.readScanReceipt(barcode),undefined);assert.equal(tomorrow.api.readScanJournal().codes.length,0);
});
test('an account receipt cannot be replayed through the guest path',async()=>{
 const f=fixture();f.api.writeScanReceipt(barcode,{phase:'request',requestId:id});
 await f.api.processDailyScanLocked(barcode);assert.equal(f.claims.length,0);assert.match(f.ctx.statusText.textContent,/original account/);
});
test('storage failure before request prevents energy charge',async()=>{
 let calls=0;const f=fixture({rpc:async()=>{calls++;throw Error('unexpected request');}});
 f.ctx.gameStorage.setItem=()=>{throw Error('storage full');};
 await f.api.processDailyScanLocked(barcode);
 assert.equal(calls,0);assert.equal(f.claims.length,0);
});
test('failed reward writes remain retryable only when settlement was explicitly rejected',async()=>{
 const f=fixture({save:()=>false});await f.api.processDailyScanLocked(barcode);
 const receipt=f.api.readScanReceipt(barcode);assert.equal(receipt.phase,'accepted');
 const next=fixture({storage:f.storage});await next.api.processDailyScanLocked(barcode);
 assert.deepEqual(next.claims,[receipt.rewardCode]);assert.equal(next.random.count,0);
});
test('a crash during inventory settlement never grants an additional reward',async()=>{
 const f=fixture({save:(_reward,storage)=>{storage.set('monsterInventory','{"potion":3}');throw Error('interrupted before ledger');}});
 f.ctx.rewardForBarcode=()=>({kind:'item',items:{potion:3}});
 f.ctx.inventoryRewardPlan=()=>({ok:true});
 await assert.rejects(f.api.processDailyScanLocked(barcode),/interrupted/);
 assert.equal(f.api.readScanReceipt(barcode).phase,'settling');
 const next=fixture({storage:f.storage});await next.api.processDailyScanLocked(barcode);
 assert.equal(next.claims.length,0);assert.equal(f.storage.get('monsterInventory'),'{"potion":3}');
});

test('coin-only device progress is adopted only after exact cloud confirmation; other state stays fail-closed',()=>{
 const storage=new Map([['monsterHunterEconomy','20'],['monsterCollection','[]'],['monsterInventory','{}']]);
 const ctx={baseStorage:{getItem:k=>storage.get(k)??null},economyWritable:true,missionState:{},economyKey:'monsterHunterEconomy',hunterCoins:20,document:{querySelectorAll:()=>[]}};
 const rules=extract('const recoveryProgressKeys','  let recoveryReady=');
 runInNewContext(rules+';globalThis.api={scanProgressCurrent,scanCoinChange,reconcileScanCoins}',ctx);
 storage.set('monsterHunterEconomy','37');
 assert.equal(ctx.api.scanProgressCurrent(),false);
 const change=ctx.api.scanCoinChange();
 assert.equal(change.balance,37);
 assert.equal(ctx.api.reconcileScanCoins(change,{payload:{data:{monsterHunterEconomy:'36'}}}),false);
 assert.equal(ctx.hunterCoins,20);
 assert.equal(ctx.api.reconcileScanCoins(change,{payload:{data:{monsterHunterEconomy:'37'}}}),true);
 assert.equal(ctx.hunterCoins,37);assert.equal(ctx.api.scanProgressCurrent(),true);
 storage.set('monsterHunterEconomy','38');storage.set('monsterInventory','{"potion":1}');
 assert.equal(ctx.api.scanCoinChange(),null);
 storage.set('monsterInventory','{}');ctx.missionState.seekerPendingRank={rank:2};
 assert.equal(ctx.api.scanCoinChange(),null);
});

test('a guest Radiant survives a dropped response, avoids collisions and uses one receipt',async()=>{
 const first=fixture({locking:false});
 first.ctx.guestRoll=async request=>{assert.equal(request,id);throw Error('connection lost');};
 await first.api.processDailyScanLocked(barcode);
 assert.equal(first.api.readScanReceipt(barcode).guestRequest,id);
 assert.equal(first.api.readScanJournal().codes.length,0);
 const second=fixture({storage:first.storage,locking:false});
 second.storage.set('monsterRewardBarcodes',JSON.stringify([receiptCode]));
 const alternate='0299770000623'.slice(0,-1)+((10-[...'029977000062'].reduce((n,d,i)=>n+Number(d)*(i%2?3:1),0)%10)%10);
 let rolls=0;
 second.ctx.guestRoll=async request=>{
   assert.equal(request,id);rolls++;
   return {radiant:true,token:id,rewardCode:receiptCode,alternates:[alternate]};
 };
 second.ctx.discoverMonster=(code,day,origin,radiant,token)=>{
   assert.deepEqual([code,origin,radiant,token],[alternate,barcode,true,id]);return false;
 };
 await second.api.processDailyScanLocked(barcode);
 assert.equal(rolls,1);
 assert.equal(second.api.readScanReceipt(barcode).radiantToken,id);
 const recovered=fixture({storage:first.storage});
 recovered.ctx.guestRoll=async()=>{throw Error('unexpected reroll');};
 let count=0;
 recovered.ctx.discoverMonster=(code,day,origin,radiant,token)=>{
   assert.deepEqual([code,origin,radiant,token],[alternate,barcode,true,id]);count++;return true;
 };
 await recovered.api.processDailyScanLocked(barcode);
 assert.equal(count,1);
});

test('verified Radiant receipt bypasses ordinary loot and cannot change form on retry',async()=>{
 let radiant=true;
 const rpc=async()=>({status:'accepted',day:'2026-12-19',replayed:false,rewardCode:receiptCode,radiant});
 const app=fixture({rpc});
 app.ctx.rewardForBarcode=()=>{throw Error('wrong reward path');};
 app.ctx.discoverMonster=(code,day,origin,form)=>{assert.equal(form,true);return false;};
 await app.api.processDailyScanLocked(barcode);
 assert.equal(app.api.readScanReceipt(barcode).radiant,true);
 radiant=false;
 await assert.rejects(app.api.processDailyScanLocked(barcode),/receipt changed/);
 assert.equal(app.api.readScanReceipt(barcode).radiant,true);
});

test('guest acceptance survives an interrupted third origin write without replaying its loot',async()=>{
 const f=fixture(),third="5901234123457",fourth="1234567890128";
 f.ctx.rewardLedger=[barcode,other,third];
 await f.api.processDailyScanLocked(barcode);
 await f.api.processDailyScanLocked(other);
 const saved=f.ctx.expansion.eggDay;
 assert.deepEqual([...saved.repeats],[barcode,other]);
 f.ctx.saveExpansion=()=>false;
 await f.api.processDailyScanLocked(third);
 assert.equal(f.claims.length,2);
 const after=fixture({storage:f.storage});
 after.ctx.expansion=f.ctx.expansion;
 const recovered=after.api.guestEggWindow(saved);
 assert.equal(after.api.repeatDay(recovered),true);
 assert.equal(after.api.repeatDay(fixture({storage:f.storage}).api.guestEggWindow(saved)),false);
 assert.equal(after.claims.length,0);
 // A later accepted NEW product must still cancel the bonus if storage failed again.
 await f.api.processDailyScanLocked(fourth);
 assert.equal(after.api.guestEggWindow(saved).newProduct,true);
 assert.equal(after.api.repeatDay(after.api.guestEggWindow(saved)),false);
 assert.equal(after.claims.length,0);
});
