import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {accountStorage, seedAccount, readCloudBase, replaceAccountSave} from '../account-storage.mjs';
import {autosave, openAccountSave, preservesEncounterHistory} from '../cloud-autosave.mjs';
import {cloudTransport, snapshot, sameSnapshot, validateSnapshot, SAVE_KEYS} from '../cloud-save.mjs';
import * as story from '../story-save.mjs';

const source = readFileSync(new URL('../script.js',import.meta.url),'utf8');
const userId = '00000000-0000-4000-8000-000000000001';
const MiB = 1024*1024;
const N = 365*50;
const journal = 'monsterHunterDailyScans';
function part(from,to) {
  const i=source.indexOf(from), j=source.indexOf(to,i+1);
  assert.ok(i>=0 && j>i, 'Missing game boundary '+from+' … '+to);
  return source.slice(i,j);
}

// Model a fixed localStorage quota in UTF-16. All account reads, writes and
// rollbacks go through the production wrapper, including after a cold restart.
function device(limit=5*MiB) {
  const slots=new Map();
  const size=(k,v)=>2*(k.length+v.length);
  let used=0;
  return {
    get used(){return used;},
    fail:null,
    getItem:k=>slots.get(k)??null,
    setItem(k,v){
      v=String(v);
      const next=used+size(k,v)-(slots.has(k)?size(k,slots.get(k)):0);
      if(next>limit || this.fail?.(k))throw new DOMException('Device full','QuotaExceededError');
      slots.set(k,v);
      used=next;
    },
    removeItem(k){
      if(slots.has(k))used-=size(k,slots.get(k));
      slots.delete(k);
    }
  };
}

function ean(body){
  const total=[...body].reduce((n,d,i)=>n+Number(d)*(i%2?3:1),0);
  return body+(10-total%10)%10;
}
const rosterRules=part('  const families = [','  if (testMode) {')
  +part('  function getFamily(','  function speciesIndex(')
  +part('  function updateMonsterForm(','  const masteryRanks=')
  +part('  const gearNames=','  const gearRarities=');

// One synthetic account, not 18,250 serialisations. Use the game's actual
// reward pools, roster, release names, equipment and issued Mystery Egg rolls.
function year(){
  let state=51000;
  const rng=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state;};
  const rules=vm.runInNewContext(rosterRules
    +part('  const statCrystalKeys=','  // Comparison only.')
    +part('  function rewardHash(','  function barcodeClaimed(')
    +part('  function mysteryEggMonster(','  function guardianName(')
    +part('  function expansionReward(','  function uniqueDiscoveryCount(')
    +part('  function rareDiscoveryReward(','  function restoreWildEncounter(')
    +part('  function rolledScanMonster(','  function duplicateRecipient(')
    +'function recruit(barcode,radiant,rosterVersion=6,radiantToken=null){'
    +'const monster=rolledScanMonster(barcode,rosterVersion,radiant,radiantToken);'
    +'monster.xp=50; return savedMonster(monster);}'
    +'({recruit,rewardForBarcode,mysteryEggMonster,savedMonster})',
    {uniqueDiscoveryCount:()=>0});
  const monsters=[],ledger=[],inventory={};
  const ex={claims:{},equipped:{},eggs:{},skins:{},scanOrigins:{},resolvedWildEncounters:[]};
  let ready=0,pending=0;
  for(let n=1;n<=N;n++){
    let code;
    do code=ean('029977'+String(rng()%1000000).padStart(6,'0'));
    while(Object.hasOwn(ex.scanOrigins,code));
    ex.scanOrigins[code]=ean('5901234'+String(n).padStart(5,'0'));
    const r=rules.rewardForBarcode(code);
    if(r.kind==='monster')monsters.push(rules.recruit(code,rng()%100===0));
    else if(r.kind==='encounter')ex.resolvedWildEncounters.push(code);
    else if(r.items){
      ledger.push(code);
      for(const [key,amount] of Object.entries(r.items))inventory[key]=(inventory[key]??0)+amount;
    } else {
      ex.claims[code]=r;
      if(r.kind==='egg'){
        r.baseline=n;
        // Retain a ready, unhatched receipt as well as older hatched eggs.
        if(n+25<=N && ready++>0)monsters.push(rules.savedMonster(rules.mysteryEggMonster(code,r)));
        else pending++;
      }
    }
  }
  assert.ok(monsters.length>7000 && ready>400 && pending>0 && ledger.length>3000);
  const lead=monsters[0].barcode;
  monsters[0].nickname='🦊 Ångström';
  ex.pendingWildBarcode=ex.resolvedWildEncounters.pop();
  ex.profile={name:'Étoile',favourite:lead};
  const data={
    monsterCollection:monsters, monsterRewardBarcodes:ledger, monsterInventory:inventory,
    monsterDiscoveryExpansion:ex,monsterHunterEconomy:98765,
    monsterHunterMissions:{day:'2027-12-31',scans:50,wins:4,evolutions:0,lifetimeWins:500,claimed:['dailyScan'],
      achievements:['streak3','streak7','streak14','streak30'],streakDay:'2027-12-31',bestScanStreak:365,scanStreak:365},
    [story.chartKey]:{stage:3,visited:['pier']},
    [story.partyKey]:{order:[lead],hp:[[lead,7]]}
  };
  return snapshot({getItem:k=>Object.hasOwn(data,k)?JSON.stringify(data[k]):null});
}
const payload=year();
const wire=JSON.stringify(payload);
const pending=JSON.stringify({day:'2027-12-31',codes:[],receipts:{
  [ean('590123499999')]:{phase:'accepted',requestId:'00000000-0000-4000-8000-000000000002',rewardCode:ean('029977999999'),rosterVersion:6}
}});
function assertCopy(storage,expected){
  assert.ok(sameSnapshot(snapshot(storage),expected),'Every save key must round-trip without changes');
  assert.ok(storage.getItem(journal)===pending,'An unresolved device receipt was lost');
}

// Run the real local checkpoint and rotation code with no browser or timers.
function checkpoints(gameStorage){
  const context={gameStorage,ScanbornStorySave:story,saveNotice:()=>{},testMode:false,guestPaused:false,storySettlement:null,
    fullSaveKeys:SAVE_KEYS,expansionKey:'monsterDiscoveryExpansion'};
  for(const key of ['collection','bestiary','inventory','region','bossMedals','championship','economy','missions','expansion'])
    context[key+'Writable']=true;
  return vm.runInNewContext(part('  function readableCollection(raw)','\n  try {')
    +part('function recoveryData(){','function accountCheckpoint(){')
    +'({checkpointSave,checkedRecovery})',context);
}

test('one year at 50 scans/day fits alongside cloud base, pending scan and both recovery generations',t=>{
  const disk=device();
  assert.ok(Buffer.byteLength(wire)>2*MiB && Buffer.byteLength(wire)<5*MiB);
  const storage=seedAccount(disk,userId,payload,7);
  storage.setItem(journal,pending);
  const {checkpointSave,checkedRecovery}=checkpoints(storage);
  assert.ok(checkpointSave(),'Initial checkpoint');
  storage.setItem('monsterHunterEconomy','98780');
  const latest=snapshot(storage);
  assert.ok(checkpointSave(),'Checkpoint rotation');
  const cold=accountStorage(disk,userId);
  assertCopy(cold,latest);
  assert.ok(sameSnapshot(checkedRecovery(cold.getItem('monsterHunterRecovery')),latest));
  assert.ok(sameSnapshot(checkedRecovery(cold.getItem('monsterHunterRecoveryPrevious')),payload));
  assert.ok(sameSnapshot(readCloudBase(cold).payload,payload));
  assert.equal(readCloudBase(cold).revision,7);
  assert.ok(disk.used<=5*MiB);
  t.diagnostic('Version 45 cloud bytes '+Buffer.byteLength(wire)+' · device bytes '+disk.used);
  const original=JSON.stringify(Object.fromEntries(SAVE_KEYS.map(k=>[k,cold.getItem(k)])));
  cold.setItem('monsterFullSavePrevious',original);
  cold.setItem('monsterCollectionPrevious',latest.data.monsterCollection);
  const reopened=accountStorage(disk,userId);
  assert.ok(reopened.getItem('monsterFullSavePrevious')===original);
  assert.ok(reopened.getItem('monsterCollectionPrevious')===latest.data.monsterCollection);
  assertCopy(reopened,latest);
  assert.ok(disk.used<=5*MiB);
  t.diagnostic('Device bytes including both restore safety copies '+disk.used);
});

test('an interrupted story victory fits beside both checkpoints and recovers exactly once on a large account',()=>{
  const disk=device(),storage=seedAccount(disk,userId,payload,7);
  storage.setItem(journal,pending);
  const {checkpointSave}=checkpoints(storage);
  assert.ok(checkpointSave());
  storage.setItem('monsterHunterEconomy','98780');
  assert.ok(checkpointSave());
  const receipt='scanbornStoryBattleV1';
  const {applyStoryReceipt,resumeStoryBattleSave}=vm.runInNewContext(
    part('  function readableCollection(raw)','\n  try {')+
    part('  const storyReceiptKey=','  // An upgrade touches two save keys')+
    '({applyStoryReceipt,resumeStoryBattleSave})');
  const changes=[story.chartKey,story.partyKey,'monsterCollection','monsterDiscoveryExpansion',
    'monsterHunterMissions','monsterHunterEconomy'].map(key=>{
    const before=storage.getItem(key);
    const value=JSON.parse(before);
    if(key==='monsterCollection')value[0].xp+=10;
    if(key==='monsterHunterMissions')Object.assign(value,{wins:5,lifetimeWins:501,seekerXP:10});
    if(key===story.chartKey)value.stage=4;
    if(key===story.partyKey)value.hp[0][1]=3;
    return [key,before,JSON.stringify(key==='monsterHunterEconomy'?98800:value)];
  });
  const raw=JSON.stringify({version:1,training:false,changes});
  assert.ok(raw.length*2>5*MiB);
  disk.fail=key=>key.endsWith(':monsterHunterEconomy');
  assert.throws(()=>applyStoryReceipt(storage,raw,true),{name:'QuotaExceededError'});
  const cold=accountStorage(disk,userId);
  assert.ok(cold.getItem(receipt)===raw);
  assert.throws(()=>snapshot(cold),/recovery pending/);
  disk.fail=null;
  assert.ok(resumeStoryBattleSave(cold));
  assert.ok(resumeStoryBattleSave(accountStorage(disk,userId)));
  assert.equal(cold.getItem(receipt),null);
  for(const [key,,after] of changes)assert.ok(cold.getItem(key)===after,key);
  assert.equal(cold.getItem(journal),pending);
  assert.ok(cold.getItem('monsterHunterRecoveryPrevious'));
  assert.ok(cold.getItem('monsterHunterRecovery'));
  assert.equal(snapshot(cold).data.monsterHunterEconomy,'98800');
});

test('restore the entire large save over a simulated cloud connection and preserve pending encounter history',async()=>{
  let row=null, writes=0;
  const fake={auth:{getSession:async()=>({data:{session:{access_token:'test-double'}}}),
    getUser:async()=>({data:{user:{id:userId,email_confirmed_at:'yes'}}})}};
  const transport=cloudTransport(fake,()=>({
    rpc(name,args){
      assert.equal(name,'write_player_save');
      assert.equal(args.p_expected_revision,row?.revision??0);
      assert.equal(args.p_schema_version,45);
      assert.equal(Buffer.byteLength(JSON.stringify(args.p_payload)),Buffer.byteLength(wire));
      row={schema_version:45,revision:++writes,payload:JSON.parse(JSON.stringify(args.p_payload))};
      return {data:row.revision};
    },
    from(name){
      assert.equal(name,'player_saves');
      return {select(){return this;},eq(k,v){assert.equal(k,'user_id');assert.equal(v,userId);return this;},
        maybeSingle:async()=>({data:row})};
    }
  }));
  await transport.write(userId,payload,0);
  const disk=device(), storage=accountStorage(disk,userId);
  await openAccountSave({storage,transport,userId,initialize:(save,revision)=>seedAccount(disk,userId,save,revision)});
  assert.ok(sameSnapshot(snapshot(storage),payload));
  assert.equal(storage.getItem(journal),null,'Never transfer a device-only scan journal');
  const sync=autosave({storage,transport,userId,online:()=>true});
  const checked=await sync.prepareForScan();
  assert.equal(checked.status,'ready');
  assert.equal(writes,1,'Read-back must never replay an unchanged save');
  const ex=JSON.parse(payload.data.monsterDiscoveryExpansion);
  assert.equal(Object.keys(ex.scanOrigins).length,N);
  const active=ex.pendingWildBarcode;
  delete ex.pendingWildBarcode;
  const modified=()=>validateSnapshot({...payload,data:{...payload.data,monsterDiscoveryExpansion:JSON.stringify(ex)}});
  assert.equal(preservesEncounterHistory(modified(),payload),false);
  ex.resolvedWildEncounters.push(active);
  assert.equal(preservesEncounterHistory(modified(),payload),true);
  sync.stop();
});

test('a failed account replacement leaves progress, cloud revision and device receipt intact, then retries safely',()=>{
  const disk=device(), storage=seedAccount(disk,userId,payload,1);
  storage.setItem(journal,pending);
  const next={...payload,data:{...payload.data,monsterHunterEconomy:'98800',monsterInventory:'{"crystal":1}'}};
  disk.fail=key=>key.endsWith(':monsterHunterEconomy');
  assert.throws(()=>replaceAccountSave(storage,next,2),{name:'QuotaExceededError'});
  const cold=accountStorage(disk,userId);
  assertCopy(cold,payload);
  assert.equal(readCloudBase(cold).revision,1);
  assert.ok(sameSnapshot(readCloudBase(cold).payload,payload));
  disk.fail=null;
  replaceAccountSave(cold,next,2);
  assertCopy(cold,next);
  assert.equal(readCloudBase(cold).revision,2);
});

import {deviceStorage,checkScanSpace,cloudBytes,cloudLimit} from '../device-save.mjs';
import {prepareMigration} from '../cloud-migration.mjs';

test('old and packed guest slots coexist, export and migrate without exposing the encoding',async()=>{
  const disk=device(),guest=deviceStorage(disk);
  const k='monsterCollection',large=payload.data[k];
  disk.setItem(k,large);
  assert.equal(guest.getItem(k),large);
  assert.equal(disk.getItem(k),large,'no migration on read');
  guest.setItem(k,large);
  assert.ok(disk.getItem(k).length<large.length);
  for(const key of SAVE_KEYS)if(key!==k&&payload.data[key]!==null)guest.setItem(key,payload.data[key]);
  const guestCopy=snapshot(deviceStorage(disk));
  const account=accountStorage(disk,userId);
  assert.equal(account.getItem(k),null);
  let remote=null;
  const plan=await prepareMigration({
    read:async()=>remote,
    write:async(user,body,rev)=>{
      assert.equal(user,userId);assert.equal(rev,0);
      assert.equal(body.data[k],large);
      remote={payload:body,revision:1};
      return 1;
    }
  },guest,userId);
  assert.equal(plan.status,'ready');
  await plan.confirm(true);
  assert.equal(guestCopy.data[k],large);
  assert.equal(guest.getItem(k),large);
});

test('mixed characters, repeated runs, stale reads, damaged copies and raw small values',()=>{
  const disk=device(),key='monsterHunterMissions';
  const one=deviceStorage(disk),two=deviceStorage(disk);
  for(const unit of ['A','0000123400099998900A001B9999','䀀櫷耀￿','💫⚓龍','\u0000\u0001\u8000\uffff','\ud800\udfff\udc00\ud801','\\\"','~SB1~test']){
    const text='{"text":"'+unit.repeat(65536)+'"}';
    one.setItem(key,text);
    assert.equal(two.getItem(key),text);
    assert.ok(disk.getItem(key).length<text.length);
    const encoded=disk.getItem(key);
    for(const bad of [encoded.slice(0,-1),encoded+'x','~SB1~90000000/3/bad','~SB1~65536/42/\u8005\u0001',
      encoded.slice(0,-2)+'aa']){
      disk.setItem(key,bad);
      assert.throws(()=>one.getItem(key),/Damaged device save/);
      assert.equal(disk.getItem(key),bad);
    }
    disk.setItem(key,encoded);
    assert.equal(one.getItem(key),text);
    two.setItem(key,'{}');
    assert.equal(one.getItem(key),'{}');
    assert.equal(disk.getItem(key),'{}');
    one.removeItem(key);
    assert.equal(two.getItem(key),null);
  }
  const opaque='~SB1~'+'.'.repeat(75000);
  one.setItem('unrelated',opaque);
  assert.equal(disk.getItem('unrelated'),opaque);
  assert.equal(two.getItem('unrelated'),opaque);
});

test('a small device margin is checked without touching save keys and a near-limit cloud is flagged',()=>{
  const enough=device(),small=device(9000);
  assert.equal(checkScanSpace(enough,cloudBytes(payload)),null);
  assert.equal(checkScanSpace(small),'device');
  assert.equal(checkScanSpace(enough,cloudLimit-16384),'cloud');
  assert.equal(checkScanSpace(enough,cloudLimit-16385),null);
  assert.equal(enough.used,0);assert.equal(small.used,0);
  assert.equal(cloudBytes(payload),Buffer.byteLength(wire)+24);
  assert.equal(cloudLimit,5242880);
});

test('retained guest progress, migration archive and both signed-in checkpoints coexist on one device',t=>{
  const disk=device(),guest=deviceStorage(disk);
  for(const k of SAVE_KEYS)if(payload.data[k]!==null)guest.setItem(k,payload.data[k]);
  const old=checkpoints(guest);
  assert.ok(old.checkpointSave());
  guest.setItem('monsterHunterEconomy','98780');
  assert.ok(old.checkpointSave());
  const imported=snapshot(guest);
  guest.setItem('scanborn-guest-recovery-v1',JSON.stringify(imported));
  const account=seedAccount(disk,userId,imported,1);
  const current=checkpoints(account);
  assert.ok(current.checkpointSave());
  account.setItem('monsterHunterEconomy','98790');
  assert.ok(current.checkpointSave());
  const cold=deviceStorage(disk),signedIn=accountStorage(disk,userId);
  assert.ok(sameSnapshot(JSON.parse(cold.getItem('scanborn-guest-recovery-v1')),imported));
  assert.ok(sameSnapshot(old.checkedRecovery(cold.getItem('monsterHunterRecoveryPrevious')),payload));
  assert.ok(sameSnapshot(snapshot(cold),imported));
  assert.ok(sameSnapshot(current.checkedRecovery(signedIn.getItem('monsterHunterRecoveryPrevious')),imported));
  assert.equal(signedIn.getItem('monsterHunterEconomy'),'98790');
  assert.ok(disk.used<=5*MiB);
  t.diagnostic('Device bytes after signed-in and guest checkpoint rotations '+disk.used);
});

test('packed checkpoint rotation keeps both generations when the final write fails',()=>{
  const disk=device(),storage=deviceStorage(disk);
  const latest='monsterHunterRecovery',prior='monsterHunterRecoveryPrevious';
  const {checkpointSave,checkedRecovery}=checkpoints(storage);
  // Deliberately large enough to exercise the packed recovery slot.
  storage.setItem('monsterCollection',JSON.stringify([{barcode:'0299770000000',familyId:'m1',history:'12345678'.repeat(9000)}]));
  storage.setItem('monsterHunterEconomy','10');
  assert.ok(checkpointSave());
  const first=disk.getItem(latest);
  assert.ok(first.startsWith('~SB1~'));
  storage.setItem('monsterHunterEconomy','20');
  assert.ok(checkpointSave());
  const second=disk.getItem(latest);
  assert.notEqual(second,first);
  assert.equal(disk.getItem(prior),first);
  storage.setItem('monsterHunterEconomy','30');
  disk.fail=key=>key===latest;
  assert.equal(checkpointSave(),false);
  assert.equal(disk.getItem(prior),first);
  assert.equal(disk.getItem(latest),second);
  assert.equal(storage.getItem('monsterHunterEconomy'),'30');
  disk.fail=null;
  assert.ok(checkpointSave());
  assert.equal(disk.getItem(prior),second);
  const cold=deviceStorage(disk);
  assert.equal(checkedRecovery(cold.getItem(latest)).data.monsterHunterEconomy,'30');
  assert.equal(checkedRecovery(cold.getItem(prior)).data.monsterHunterEconomy,'20');
});

test('an unreadable conflict archive cannot break sign-in or sync status and is never downloaded',()=>{
  const disk=device(),selectedStorage=accountStorage(disk,userId),downloadBackup={};
  const key='cloudConflictBackup',rawKey='mh-account:'+userId+':'+key;
  const check=vm.runInNewContext(part('      function conflictBackup(){','      accountAutosave = autosave({')+
    'conflictBackup',{downloadBackup,selectedStorage});
  assert.equal(downloadBackup.hidden,true);
  const backup=JSON.stringify({data:{monsterCollection:'12345678'.repeat(9000)}});
  selectedStorage.setItem(key,backup);
  assert.equal(check(),backup);
  assert.equal(downloadBackup.hidden,false);
  const intact=disk.getItem(rawKey);
  assert.ok(intact.startsWith('~SB1~'));
  const damaged=intact.slice(0,-1);
  disk.setItem(rawKey,damaged);
  assert.equal(check(),null);
  assert.equal(downloadBackup.disabled,true);
  assert.match(downloadBackup.textContent,/unreadable/);
  assert.equal(disk.getItem(rawKey),damaged);
  disk.setItem(rawKey,intact);
  assert.equal(check(),backup);
  assert.equal(downloadBackup.disabled,false);
});

// Exercise the game's file-change handler, including its validation, safety copy
// and reverse-order rollback. A small, valid incoming save replaces the roster,
// inventory and coin balance so a partial import would be immediately visible.
async function importSmallSave(gameStorage){
  let importFile,confirmed=0,reloaded=0;
  const alerts=[];
  const incoming=snapshot({getItem:k=>({
    monsterCollection:'[]',monsterInventory:'{}',monsterHunterEconomy:'123'
  })[k]??null});
  const restoreInput={
    files:[{text:async()=>JSON.stringify(incoming)}],
    addEventListener(type,fn){assert.equal(type,'change');importFile=fn;}
  };
  const [,bestiaryKey,inventoryKey,rewardLedgerKey,regionProgressKey,bossMedalsKey,
    championshipKey,economyKey,missionKey,expansionKey]=SAVE_KEYS;
  const context={
    gameStorage,restoreInput,fullSaveKeys:SAVE_KEYS,ScanbornStorySave:story,
    testMode:false,accountAutosave:{},collection:[],donatedMonsters:[],restoringFullSave:false,
    bestiaryKey,inventoryKey,rewardLedgerKey,regionProgressKey,bossMedalsKey,
    championshipKey,economyKey,missionKey,expansionKey,
    confirm:()=>{confirmed++;return true;},alert:message=>alerts.push(message),location:{reload:()=>{reloaded++;}}
  };
  vm.runInNewContext(part('  function normalizeBarcode(','  const energyDisplay')+
    part('  function incubationDate(','  function incubationPoints(')+
    part('restoreInput.addEventListener("change",','document.getElementById("activeMonstersButton").onclick'),context);
  await importFile();
  assert.equal(confirmed,1);
  assert.equal(alerts.length,1);
  assert.equal(reloaded,0,'Failed restores must not proceed as successful');
  assert.equal(context.restoringFullSave,false);
  assert.match(alerts[0],/previous save recovered/i);
}

test('random product IDs fit with both saves and a full device refuses an unsafe restore',async t=>{
  // All identifiers are synthetic. Real products may share fewer digits than
  // sequential IDs, reducing compression even with identical game rewards.
  const expansion=JSON.parse(payload.data.monsterDiscoveryExpansion);
  const codes=new Set();
  let state=271828;
  for(const key of Object.keys(expansion.scanOrigins)){
    let product;
    do{
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      product=ean(String(Math.floor(state/4294967296*1e12)).padStart(12,'0'));
    }while(codes.has(product));
    codes.add(product);
    expansion.scanOrigins[key]=product;
  }
  assert.equal(codes.size,N);
  const random=validateSnapshot({...payload,data:{...payload.data,monsterDiscoveryExpansion:JSON.stringify(expansion)}});
  const current=JSON.stringify(random);
  const previous=JSON.stringify({...random,data:{...random.data,monsterHunterEconomy:'98755'}});
  const disk=device(),guest=deviceStorage(disk),account=seedAccount(disk,userId,random,7);
  for(const [key,value] of Object.entries(story.unpackStory(random.data)))if(value!==null)guest.setItem(key,value);
  for(const store of [guest,account]){
    store.setItem(journal,pending);
    store.setItem('monsterHunterRecovery',previous);
    store.setItem('monsterHunterRecoveryPrevious',store.getItem('monsterHunterRecovery'));
    store.setItem('monsterHunterRecovery',current);
  }
  guest.setItem('scanborn-guest-recovery-v1',current);
  assert.ok(disk.used<5*MiB);
  t.diagnostic('Device bytes with random product IDs, guest, account, archive and checkpoints '+disk.used);
  // Force the failure regardless of future improvements to compression.
  disk.setItem('otherDeviceData','.'.repeat(Math.floor((5*MiB-disk.used)/2)-512));
  const used=disk.used;
  assert.equal(checkScanSpace(account),'device');
  await importSmallSave(account);
  assert.equal(disk.used,used);
  assert.equal(account.getItem('monsterFullSavePrevious'),null);
  const fresh=deviceStorage(disk),signedIn=accountStorage(disk,userId);
  assert.equal(fresh.getItem('scanborn-guest-recovery-v1'),current);
  assert.equal(readCloudBase(signedIn).revision,7);
  for(const store of [fresh,signedIn]){
    assertCopy(store,random);
    assert.equal(store.getItem('monsterHunterRecovery'),current);
    assert.equal(store.getItem('monsterHunterRecoveryPrevious'),previous);
  }
});

test('a failed full import rolls back the changed roster and inventory while preserving the pending receipt',async()=>{
  const disk=device(),account=seedAccount(disk,userId,payload,7);
  account.setItem(journal,pending);
  let interrupted=false;
  disk.fail=key=>{
    if(!key.endsWith(':monsterHunterEconomy'))return false;
    interrupted=account.getItem('monsterCollection')==='[]'&&account.getItem('monsterInventory')==='{}';
    return true;
  };
  await importSmallSave(account);
  assert.equal(interrupted,true,'Import must actually have changed the earlier keys');
  const cold=accountStorage(disk,userId);
  assertCopy(cold,payload);
  assert.equal(readCloudBase(cold).revision,7);
  const safety=JSON.parse(cold.getItem('monsterFullSavePrevious'));
  assert.equal(safety.monsterCollection,payload.data.monsterCollection);
  assert.equal(safety.monsterInventory,payload.data.monsterInventory);
});
