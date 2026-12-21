import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import {snapshot, SAVE_KEYS} from '../cloud-save.mjs';
import {accountStorage, replaceAccountSave, seedAccount, readCloudBase} from '../account-storage.mjs';
const source=await readFile(new URL('../script.js',import.meta.url),'utf8');
const extraction=(a,b)=>{const start=source.indexOf(a),end=source.indexOf(b,start);assert.ok(start>=0&&end>start);return source.slice(start,end);};
const keyNames=['bestiaryKey','inventoryKey','rewardLedgerKey','regionProgressKey','bossMedalsKey','championshipKey','economyKey','missionKey','expansionKey'];
const keys=Object.fromEntries(keyNames.map((k,i)=>[k,SAVE_KEYS[i+1]]));
const user='12345678-1234-1234-1234-123456789012',other='22345678-1234-1234-1234-123456789012';
const monster={barcode:'TEST-ONLY',familyId:'pyro',rarity:'Common',level:12,xp:50,attack:20,defence:18};
const storage=()=>{const map=new Map();let fault=null;return {map,failNext:key=>fault=key,getItem:k=>map.get(k)??null,setItem(k,v){if(fault===k){fault=null;throw Error('Injected quota/write failure');}map.set(k,String(v));},removeItem:k=>map.delete(k)}};
const fill=(s,xp=50)=>{s.setItem('monsterCollection',JSON.stringify([{...monster,xp}]));s.setItem('monsterHunterEconomy','90');s.setItem('monsterInventory','{}');return s;};
const save=xp=>snapshot(fill(storage(),xp));
function checkpointFixture(){
 const s=fill(storage()),notices=[];
 const context=vm.createContext({...keys,testMode:false,gameStorage:s,saveNotice:x=>notices.push(x),readableCollection:raw=>{const data=JSON.parse(raw);if(!Array.isArray(data))throw Error('invalid collection');return data;}});
 for(const key of ['collectionWritable','bestiaryWritable','inventoryWritable','regionWritable','bossMedalsWritable','championshipWritable','economyWritable','missionsWritable','expansionWritable'])context[key]=true;
 vm.runInContext(extraction('const fullSaveKeys=','function accountCheckpoint(')+'\n;globalThis.api={checkpointSave,checkedRecovery};',context);
 return {s,notices,api:context.api};
}
test('corrupt active progress does not overwrite either valid local checkpoint',()=>{
 const {s,api}=checkpointFixture();assert.equal(api.checkpointSave(),true);
 s.setItem('monsterHunterEconomy','150');assert.equal(api.checkpointSave(),true);
 const latest=s.getItem('monsterHunterRecovery'),prior=s.getItem('monsterHunterRecoveryPrevious');
 s.setItem('monsterCollection','{truncated');assert.equal(api.checkpointSave(),false);
 assert.equal(s.getItem('monsterHunterRecovery'),latest);assert.equal(s.getItem('monsterHunterRecoveryPrevious'),prior);
});
test('corrupt newest checkpoint does not displace valid previous generation',()=>{
 const {s,api}=checkpointFixture();api.checkpointSave();s.setItem('monsterHunterEconomy','150');api.checkpointSave();
 const prior=s.getItem('monsterHunterRecoveryPrevious');s.setItem('monsterHunterRecovery','{corrupt');s.setItem('monsterHunterEconomy','200');
 assert.equal(api.checkpointSave(),true);assert.equal(s.getItem('monsterHunterRecoveryPrevious'),prior);
 assert.equal(api.checkedRecovery(s.getItem('monsterHunterRecovery')).data.monsterHunterEconomy,'200');
});
test('interrupted checkpoint rotation retains both generations',()=>{
 const {s,api}=checkpointFixture();api.checkpointSave();s.setItem('monsterHunterEconomy','150');api.checkpointSave();
 const latest=s.getItem('monsterHunterRecovery'),prior=s.getItem('monsterHunterRecoveryPrevious');
 s.setItem('monsterHunterEconomy','200');s.failNext('monsterHunterRecovery');
 assert.equal(api.checkpointSave(),false);assert.equal(s.getItem('monsterHunterRecovery'),latest);assert.equal(s.getItem('monsterHunterRecoveryPrevious'),prior);
 assert.equal(api.checkpointSave(),true);
});
test('interrupted account restore rolls back all progress keys and baseline without affecting guest or another account',()=>{
 const device=fill(storage(),9),a=seedAccount(device,user,save(50),5),b=seedAccount(device,other,save(100),9);
 const before=snapshot(a),base=readCloudBase(a),guest=snapshot(device),second=snapshot(b);
 for(const key of ['monsterHunterEconomy','cloudBase']){
  device.failNext('mh-account:'+user+':'+key);
  assert.throws(()=>replaceAccountSave(a,save(75),6,true),/Injected/);
  assert.deepEqual(snapshot(a),before);assert.deepEqual(readCloudBase(a),base);
  assert.deepEqual(snapshot(device),guest);assert.deepEqual(snapshot(b),second);
 }
});
function restoreFixture(){
 const s=fill(storage()),alerts=[],callbacks={};let confirmations=0,reloads=0,allowed=true;
 const input={files:[],addEventListener:(event,fn)=>callbacks[event]=fn};
 const context=vm.createContext({...keys,fullSaveKeys:SAVE_KEYS,gameStorage:s,testMode:false,accountAutosave:null,
 document:{getElementById:id=>id==='restoreCollectionInput'?input:{addEventListener(){}}},
 families:[{id:'pyro'}],itemCatalog:{},extractionTiers:[],rarityXP:{Common:1}, itemIDs:[],knownForms:new Set(),canonicalForm:x=>x,regions:[0,1,2,3,4],validSeekerProgress:()=>true,standardTypes:[],researchIDs:[],ordinaryFamilies:[],expeditionRoutes:[],gearNames:{},
 confirm:()=>{confirmations++;return allowed;},alert:x=>alerts.push(x),location:{reload(){reloads++;}}});
 vm.runInContext(extraction('const restoreInput = document.getElementById(','document.getElementById("activeMonstersButton")'),context);
 return {s,alerts,get confirmations(){return confirmations},get reloads(){return reloads},cancel(){allowed=false},async import(data){input.files=[{text:async()=>typeof data==='string'?data:JSON.stringify(data)}];await callbacks.change();}};
}
test('valid current-format backup with scan streak reaches confirmation and restores',async()=>{
 const f=restoreFixture();const payload=save(75);
 payload.data.monsterHunterMissions=JSON.stringify({day:'2026-12-19',scans:1,wins:0,evolutions:0,lifetimeWins:0,claimed:[],achievements:[],scanStreak:3,bestScanStreak:5,streakDay:'2026-12-19'});
 await f.import(payload);
 assert.equal(f.confirmations,1,f.alerts.join('; '));assert.equal(f.reloads,1);assert.deepEqual(snapshot(f.s),payload);
});
test('malformed import and cancellation leave progress unchanged',async()=>{
 const f=restoreFixture(),before=snapshot(f.s);await f.import('{truncated');assert.equal(f.confirmations,0);
 const payload=save(75);f.cancel();await f.import(payload);
 assert.equal(f.confirmations,1);assert.equal(f.reloads,0);assert.deepEqual(snapshot(f.s),before);
});
test('full manual import storage failure retains previous data and does not reload',async()=>{
 const f=restoreFixture(),before=snapshot(f.s);f.s.failNext('monsterHunterEconomy');await f.import(save(75));
 assert.equal(f.confirmations,1);assert.equal(f.reloads,0);assert.deepEqual(snapshot(f.s),before);
 assert.match(f.alerts.join('; '),/previous save recovered/);
});
test('invalid streak date, impossible calendar date and negative streak cannot overwrite any progress',async()=>{
 for(const [day,count] of [['not-a-date',3],['2026-02-30',3],['2026-12-19',-1]]){
  const f=restoreFixture(),before=snapshot(f.s),payload=save(75);
  payload.data.monsterHunterMissions=JSON.stringify({day:'2026-12-19',scans:1,wins:0,evolutions:0,lifetimeWins:0,claimed:[],achievements:[],scanStreak:count,bestScanStreak:5,streakDay:day});
  await f.import(payload);assert.equal(f.confirmations,0);assert.equal(f.reloads,0);assert.deepEqual(snapshot(f.s),before);
  assert.match(f.alerts.join('; '),/Invalid streak data/);
 }
});
test('existing version-38 backup still imports as version-45 data without altering unrelated storage',async()=>{
 const f=restoreFixture();f.s.setItem('unrelated','keep');const payload=save(75);payload.version=38;
 await f.import(payload);assert.equal(f.confirmations,1);assert.equal(f.reloads,1);
 assert.deepEqual(snapshot(f.s),{...payload,version:45});assert.equal(f.s.getItem('unrelated'),'keep');
});
