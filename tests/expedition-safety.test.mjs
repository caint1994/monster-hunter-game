import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import vm from "node:vm";
import {snapshot} from "../cloud-save.mjs";
import {prepareMigration} from "../cloud-migration.mjs";
import {accountStorage} from "../account-storage.mjs";

// Exercise the actual expedition buttons, inventory, receipt and startup path.
const source=name=>readFileSync(new URL(name,import.meta.url),"utf8");
const smoke=source("battle-smoke.test.cjs");
const fixture=smoke.slice(smoke.indexOf("function createGame("),smoke.indexOf("async function startGame("));
const script=source("../script.js").replace("recoveryReady=true;",
  "window.expeditionTest={renderExpeditions,resumeUpgradeSave};recoveryReady=true;");
const createGame=vm.runInNewContext(fixture+"\ncreateGame",{script,assert,vm,URLSearchParams,queueMicrotask});
const loot="monsterInventory",ex="monsterDiscoveryExpansion",note="scanbornExpeditionClaimV1";
const claim="CLAIM EXPEDITION REWARD";
const member={barcode:"5901234123457",familyId:"fire",level:20,xp:0,attack:26,defence:18,rarity:"Common"};
const initial='{ "crystal":17, "potion":4 }';
function seed(items=initial){
  const store=new Map([[ex,JSON.stringify({equipped:{},eggs:{},skins:{},claims:{kept:{kind:"equipment",gear:"fang",tier:2}},
    eggCredits:{"EGG-0299770000512":{points:2,last:"2026-12-31"}},
    expedition:{route:0,barcode:member.barcode,baseline:10,specialised:true},
    expeditionHistory:{total:2,specialised:1,routes:{0:1,2:1},rewards:{potion:2,training:2}}})],
    ["monsterCollection",JSON.stringify([member])],
    ["monsterRewardBarcodes",JSON.stringify(Array.from({length:13},(_,i)=>String(9000000000000+i)))]]);
  if(items!==null)store.set(loot,items);
  return store;
}
function open(savedStorage=seed()){
  const app=createGame(null,"",null,null,null,null,null,null,null,{savedStorage});
  app.browserWindow.expeditionTest?.renderExpeditions();
  const all=node=>[node,...(node.children||[]).flatMap(all)];
  return Object.assign(app,{
    find:label=>all(app.el("expeditionPanel")).find(el=>el.textContent===label),
    saved:()=>JSON.parse(app.storage.get(ex))
  });
}
function verify(app,potions=6){
  const history=app.saved().expeditionHistory;
  assert.equal(app.storage.has(note),false);
  assert.equal(app.saved().expedition,null);
  assert.equal(JSON.parse(app.storage.get(loot)).potion,potions);
  assert.equal(history.total,3);
  assert.equal(history.specialised,2);
  assert.deepEqual(history.routes,{0:2,2:1});
  assert.deepEqual(history.rewards,{potion:4,training:2});
  assert.equal(history.monsters[member.barcode],1);
  assert.equal(app.saved().claims.kept.tier,2);
  assert.equal(app.saved().eggCredits["EGG-0299770000512"].points,2);
  assert.equal(Object.values(app.saved().claims).filter(item=>item.family==="mythwater").length,5);
}
function interrupt(app,key,permanent=false){
  const write=app.localStorage.setItem;
  let failed=false;
  app.localStorage.setItem=(slot,value)=>{
    if((!failed&&slot===key)||(failed&&permanent)){failed=true;throw Error("Device full");}
    write(slot,value);
  };
}
test("a crash at each expedition write boundary recovers the exact inventory, progress and claim once",()=>{
  for(const items of [initial,null]){
    const app=open(seed(items)),writes=[],write=app.localStorage.setItem;
    app.localStorage.setItem=(key,value)=>{
      write(key,value);
      if([note,loot,ex].includes(key))writes.push([key,new Map(app.storage)]);
    };
    const button=app.find(claim);
    assert.equal(button.disabled,false);
    button.onclick();button.onclick();
    assert.deepEqual(writes.map(([k])=>k),[note,loot,ex]);
    verify(app,items?6:2);
    for(const [key,saved] of writes){
      const reopened=open(saved);
      assert.equal(reopened.storage.has(note),false);
      if(key!==ex){
        assert.equal(reopened.storage.get(loot)??null,items);
        assert.equal(reopened.saved().expeditionHistory.total,2);
        reopened.find(claim).onclick();
      }else assert.equal(reopened.find(claim),undefined);
      verify(reopened,items?6:2);
      verify(open(reopened.storage),items?6:2);
    }
  }
});
test("quota errors before a receipt, payment, route save or rollback never consume a reward",()=>{
  for(const [key,persistent] of [[note,false],[loot,false],[ex,false],[ex,true]]){
    const app=open();
    interrupt(app,key,persistent);
    app.find(claim).onclick();
    assert.equal(app.saved().expeditionHistory.total,2);
    assert.equal(app.storage.has(note),persistent);
    const again=open(app.storage);
    assert.equal(again.storage.get(loot),initial);
    assert.equal(again.find(claim).disabled,false);
    again.find(claim).onclick();
    verify(again);
  }
});
test("both account transfer buttons load the guarded migration and snapshot versions",()=>{
  const html=source("../account.html");
  const versions=[...html.matchAll(/cloud-save\.mjs\?v=([\w-]+)/g)].map(match=>match[1]);
  assert.ok(versions.length);
  assert.equal(new Set(versions).size,1);
  const migrations=[...html.matchAll(/cloud-migration\.mjs\?v=([\w-]+)/g)].map(match=>match[1]);
  assert.deepEqual(migrations,[versions[0],versions[0]]);
  assert.ok(source("../cloud-migration.mjs").includes("cloud-save.mjs?v="+versions[0]));
});
test("only the same account can recover a pending receipt, and cloud transfer cannot take a partial grant",async()=>{
  const app=open();interrupt(app,ex,true);app.find(claim).onclick();
  const resume=app.browserWindow.expeditionTest.resumeUpgradeSave;
  assert.throws(()=>snapshot(app.localStorage,{importingGuest:true}),{code:"EXPEDITION_PENDING"});
  await assert.rejects(prepareMigration({read:async()=>null},app.localStorage,"guest-test"),{code:"EXPEDITION_PENDING"});
  const alice=accountStorage(app.localStorage,"11111111-1111-4111-8111-111111111111");
  const bob=accountStorage(app.localStorage,"22222222-2222-4222-8222-222222222222");
  app.localStorage.setItem=(k,v)=>app.storage.set(k,v);
  for(const k of [loot,ex,note])alice.setItem(k,app.storage.get(k));
  bob.setItem(loot,initial);
  assert.equal(resume(bob),true);
  assert.equal(resume(alice),true);
  assert.equal(snapshot(alice).data.monsterInventory,initial);
  assert.equal(bob.getItem(loot),initial);
  assert.equal(app.storage.has(note),true);
  assert.equal(JSON.parse(app.storage.get(loot)).potion,6);
});
test("a full inventory or stale tab cannot claim or recall a newer expedition",()=>{
  const full=open(seed('{"potion":9998}'));
  assert.equal(full.find(claim).disabled,true);
  full.find(claim).onclick();
  assert.equal(full.storage.has(note),false);
  assert.equal(full.saved().expeditionHistory.total,2);
  for(const label of [claim,"RECALL WITHOUT REWARD"]){
    const app=open();
    const newer=JSON.stringify({...app.saved(),profile:{name:"Another tab",favourite:""}});
    app.storage.set(ex,newer);
    app.find(label).onclick();
    assert.equal(app.storage.get(ex),newer);
    assert.equal(app.storage.get(loot),initial);
    assert.equal(app.storage.has(note),false);
  }
});
test("a receipt cannot overwrite a different inventory or active route during recovery",()=>{
  for(const key of [ex,loot]){
    const app=open();interrupt(app,ex,true);app.find(claim).onclick();
    const newer=key===loot?'{"potion":17}':JSON.stringify({...app.saved(),expedition:{...app.saved().expedition,baseline:99}});
    app.storage.set(key,newer);
    const reopened=open(app.storage);
    assert.equal(reopened.storage.get(key),newer);
    assert.equal(reopened.storage.has(note),true);
    assert.equal(reopened.browserWindow.expeditionTest,undefined);
  }
});
