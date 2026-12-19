import assert from 'node:assert/strict';
import {performance} from 'node:perf_hooks';
import {setTimeout as delay} from 'node:timers/promises';
import {autosave,sameSnapshotContent} from '../cloud-autosave.mjs';
import {snapshot,cloudTransport} from '../cloud-save.mjs';
import {saveCloudBase} from '../account-storage.mjs';
const clone=x=>structuredClone(x);
const quantile=(a,q)=>a.slice().sort((x,y)=>x-y)[Math.ceil(a.length*q)-1];
function player(i,monsters,metrics){
 const id='synthetic-'+i, token='test-'+i;
 const state=new Map([['monsterCollection',JSON.stringify(Array.from({length:monsters},(_,j)=>({barcode:'fixture-'+j,familyId:'fire',name:'Emberfang',level:50,xp:20,attack:100,defence:70,rarity:'Common',masteryWins:2})))],['monsterHunterEconomy','100'],['monsterInventory','{"potion":15}'],['monsterDiscoveryExpansion','{"claims":{},"profile":{"name":"Synthetic"}}']]);
 const storage={getItem:k=>state.get(k)??null,setItem:(k,v)=>state.set(k,String(v)),removeItem:k=>state.delete(k)};
 let row={payload:snapshot(storage),revision:1,schema_version:45};saveCloudBase(storage,row.payload,1);
 let connected=true, busy=0,maxBusy=0;const receipts=new Map();
 async function op(kind,f){metrics[kind]=(metrics[kind]||0)+1; if(kind==='read'||kind==='write'){maxBusy=Math.max(maxBusy,++busy);}try{await delay(12);return f();}finally{if(kind==='read'||kind==='write')busy--;}}
 const client={auth:{getSession:async()=>({data:{session:{access_token:token}}}),getUser:t=>op('auth',()=>({data:{user:{id,email_confirmed_at:'test'}}}))}};
 const t=cloudTransport(client,t=>{assert.equal(t,token);return {from:()=>({select:()=>({eq:(key,v)=>{assert.equal(v,id);return {maybeSingle:()=>op('read',()=>({data:clone(row)}))}}})}),rpc:(name,args)=>{
  if(name==='write_player_save'){const p=op('write',()=>{if(args.p_expected_revision!==row.revision)return {error:{code:'40001'}};row={payload:clone(args.p_payload),schema_version:45,revision:row.revision+1};return {data:row.revision};});p.abortSignal=()=>p;return p;}
  if(name==='register_daily_barcode_scan_v3')return op('scan',()=>{let prior=receipts.get(args.p_request_id);if(prior)return {data:{...prior,replayed:true}};let found={status:'accepted',day:'2026-12-19',replayed:false,rewardCode:'0299770000001'};receipts.set(args.p_request_id,found);return {data:found};});
  throw Error('Unexpected RPC');
 }}});
 const a=autosave({storage,transport:t,userId:id,online:()=>connected,status:()=>{}});
 return {async run(){
  const start=performance.now();
  // Bursty local progress: multiple flushes during an in-flight read, then a newer write.
  storage.setItem('monsterHunterEconomy','101');const first=a.flush();const more=a.flush();
  await delay(18);storage.setItem('monsterHunterEconomy','102');const last=a.flush();
  await Promise.all([first,more,last]);assert.equal(row.payload.data.monsterHunterEconomy,'102');
  connected=false;storage.setItem('monsterHunterEconomy','103');await a.flush();assert.equal(row.payload.data.monsterHunterEconomy,'102');
  connected=true;await a.flush();assert.equal(row.payload.data.monsterHunterEconomy,'103');
  const ready=await a.prepareForScan();assert.equal(ready.status,'ready');assert.equal(ready.remote.revision,row.revision);
  const scan=await t.registerRandomScanResult(id,'5901234123457','fixture-request');
  const retry=await t.registerRandomScanResult(id,'5901234123457','fixture-request');
  assert.equal(scan.rewardCode,retry.rewardCode);assert.equal(retry.replayed,true);
  assert.equal(maxBusy,1);assert.equal(receipts.size,1);a.stop();
  return performance.now()-start;
 },bytes:Buffer.byteLength(JSON.stringify(row.payload))};
}
for(const n of [10,25,50,100]){
 const m={},players=Array.from({length:n},(_,i)=>player(i,i%4===0?300:80,m));
 const start=performance.now();const times=await Promise.all(players.map(p=>p.run()));
 console.log(JSON.stringify({players:n,medianMs:Math.round(quantile(times,.5)),p95Ms:Math.round(quantile(times,.95)),wallMs:Math.round(performance.now()-start),requests:m,saveSizeRange:[Math.min(...players.map(p=>p.bytes)),Math.max(...players.map(p=>p.bytes))],checks:'all progress persisted, offline no overwrite, scanner preflight ready, replay same mock receipt, serial saves'}));
}
