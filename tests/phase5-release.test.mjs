import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

// Exercise the same collection, missions and local save paths as the game.
// Keep the storage, timeouts and DOM inside the battle smoke fixture.
const read=file=>readFileSync(new URL(file,import.meta.url),"utf8");
const smoke=read("battle-smoke.test.cjs");
const script=read("../script.js").replace("recoveryReady=true;",
  "window.releaseTest={releaseClaim,releasePlan,commitScanbornRelease,monsterReserveControls,roster:()=>collection};recoveryReady=true;");
const start=smoke.indexOf("function createGame("),end=smoke.indexOf("async function startGame(",start);
assert.ok(start>0&&end>start);
const createGame=vm.runInNewContext(smoke.slice(start,end)+"\ncreateGame",{script,assert,vm,URLSearchParams,queueMicrotask});
const keeper={barcode:"5012340000133",name:"Blazetail",familyId:"fire",rarity:"Common",level:1};
const spare={...keeper,barcode:"5901234123457",name:"Emberfang",level:100,masteryWins:150,
  statTraining:{attack:10,hp:10,speed:10}};
function game(roster,options={}){
  const app=createGame(JSON.stringify(roster),"",null,null,null,null,null,null,null,{coins:10,...options});
  app.browserWindow.showSection("collectionSection");
  return Object.assign(app,app.browserWindow.releaseTest,{
    saved:()=>JSON.parse(app.storage.get("monsterCollection")),
    coins:()=>JSON.parse(app.storage.get("monsterHunterEconomy"))
  });
}

test("all five one-off Mythicals remain owned, even on direct and legacy release paths",()=>{
  for(const familyId of ["mythwater","mythfire","mythearth","mythelectric","mythaureign"]){
    for(const rarity of ["Mythical","Common"]){
      const app=game([{...spare,barcode:"MYTHICAL-"+familyId,familyId,rarity},keeper]);
      const guardian=app.roster()[0];
      assert.ok(!app.monsterReserveControls(guardian).children.some(node=>node.textContent==="Release Scanborn"));
      for(const bulk of [false,true])assert.equal(app.commitScanbornRelease([guardian],bulk).ok,false);
      assert.equal(app.coins(),10);
      assert.ok(app.saved().every(m=>!m.donated));
    }
  }
});

test("both release modes keep the last owned and active Scanborn even with Sanctuary or expedition companions",()=>{
  for(const [roster,options] of [
    [[spare]],[[{...spare,reserved:true}]],[[spare,{...keeper,reserved:true}]],
    [[spare,keeper],{expansion:{claims:{},equipped:{},skins:{},eggs:{},expedition:{barcode:keeper.barcode,route:0,baseline:0}}}]
  ]){
    const app=game(roster,options);
    for(const bulk of [false,true]){
      const result=app.commitScanbornRelease([app.roster()[0]],bulk);
      assert.equal(result.ok,false);
      assert.match(result.message,/Keep at least one/);
    }
    assert.equal(app.coins(),10);
    assert.ok(app.saved().every(m=>!m.donated));
  }
});

test("claim and keep collects the six earned rewards once and leaves a later release safe",async()=>{
  const app=game([spare,{...keeper,level:50}]);
  const member=app.roster()[0],panel=app.monsterReserveControls(member);
  const claim=panel.children.find(node=>node.textContent==="Claim 575 HC and keep Scanborn");
  await claim.click();
  assert.equal(app.coins(),585);
  assert.ok(app.saved().every(m=>!m.donated));
  await claim.click();
  assert.equal(app.commitScanbornRelease([member]).ok,true);
  assert.equal(app.commitScanbornRelease([member]).ok,false);
  assert.equal(app.coins(),585);
  assert.equal(app.saved().filter(m=>m.donated).length,1);
  assert.equal(app.releasePlan([member]).quests,undefined);
  const earned=JSON.parse(app.storage.get("monsterHunterMissions")).achievements;
  assert.equal(earned.length,6);
  assert.ok(earned.every(id=>id.startsWith("monsterQuest:"+spare.barcode+":")));
});

test("bulk claim and keep pays only selected unpaid quests and clears selection",async()=>{
  const second={...keeper,level:10};
  const app=game([spare,second,{...keeper,level:50,barcode:"9900000000011"}]);
  await app.el("collectionReleaseMode").click();
  for(const m of [spare,second])await app.el("bulkReleaseList").children.find(row=>row.dataset.releaseCode===m.barcode).click();
  assert.equal(app.releaseClaim.textContent,"Claim 600 HC and keep selected");
  await app.releaseClaim.click();
  assert.equal(app.coins(),610);
  assert.ok(app.el("bulkReleaseConfirm").disabled);
  assert.equal(app.releaseClaim.hidden,true);
  assert.ok(app.saved().every(m=>!m.donated));
  await app.releaseClaim.click();
  assert.equal(app.coins(),610);
});

test("a blocked mission write or rejected HC write preserves ownership and quests across reload",()=>{
  for(const key of ["monsterHunterMissions","monsterHunterEconomy"]){
    for(const bulk of [false,true]){
      const app=game([spare,keeper]);
      const save=app.localStorage.setItem;
      app.localStorage.setItem=function(k,value){
        if(k===key)throw Error("storage unavailable");
        return save.call(this,k,value);
      };
      assert.equal(app.commitScanbornRelease([app.roster()[0]],bulk).ok,false);
      assert.equal(app.coins(),10);
      assert.ok(app.saved().every(m=>!m.donated));
      const retry=game(app.saved(),{savedStorage:app.storage,coins:app.coins()});
      assert.equal(retry.releasePlan([retry.roster()[0]],bulk).coins,575);
      assert.equal(retry.commitScanbornRelease([retry.roster()[0]],bulk).ok,true);
      assert.equal(retry.coins(),585);
    }
  }
});

test("pending rank settlement protects the collection and does not absorb unpaid quests",()=>{
  const pending={rank:2,coinsBefore:10,version:2};
  const missions={day:"2020-01-01",scans:0,wins:0,evolutions:0,lifetimeWins:0,claimed:[],achievements:[],
    seekerXP:100,seekerClaimedRank:1,seekerPendingRank:pending};
  const app=game([spare,keeper],{missions});
  for(const bulk of [false,true]){
    const result=app.commitScanbornRelease([app.roster()[0]],bulk);
    assert.equal(result.ok,false);
    assert.match(result.message,/575 HC.*pending Seeker rank/);
  }
  assert.deepEqual(JSON.parse(app.storage.get("monsterHunterMissions")).seekerPendingRank,pending);
  assert.equal(app.coins(),10);
  assert.ok(app.saved().every(m=>!m.donated));
});

test("an outdated tab cannot overwrite newer HC or release from a stale selection",()=>{
  const app=game([spare,keeper]);
  app.storage.set("monsterHunterEconomy","120");
  assert.equal(app.commitScanbornRelease([app.roster()[0]]).ok,false);
  assert.equal(app.coins(),120);
  assert.ok(app.saved().every(m=>!m.donated));
});
