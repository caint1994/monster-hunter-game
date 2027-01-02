"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");
const source = name => fs.readFileSync(path.join(__dirname,"..",name),"utf8");

// Reuse the same fake browser, storage and clocks as the battle smoke tests.
// Add just enough dialog support to run the production launcher as well as the game.
const smoke = source("tests/battle-smoke.test.cjs");
const begin = smoke.indexOf("function createGame(");
const end = smoke.indexOf("async function startGame(",begin);
assert.ok(begin>=0 && end>begin);
const script = `
  document.documentElement=document.createElement("html");
  document.getElementById("lostChartDialog").showModal=function(){this.open=true};
  document.getElementById("lostChartDialog").close=function(){this.open=false};
  ${source("chart/launcher.js")}
  ${source("script.js")}
`;
const createGame = vm.runInNewContext(smoke.slice(begin,end)+"\ncreateGame", {
  vm,script,assert,URLSearchParams,queueMicrotask
});
const starter = {barcode:"FIRST-HUNT",name:"Tideclaw",familyId:"water",level:1,rarity:"Common",xp:50,attack:18,defence:17};
function world(monsters=[starter],options={}){
  const app = createGame(JSON.stringify(monsters),"",options.random||(()=>0.6),null,JSON.stringify({potion:2,battery:1}),null,null,null,null,
    {realLadder:true,...options});
  const bridge = app.el("lostChartViewport").children.at(-1).scanbornChart;
  bridge.ready();
  bridge.write(JSON.stringify({stage:1,lead:"Tideclaw"}));
  return {...app,bridge,read:key=>JSON.parse(app.storage.get(key)??"null")};
}
async function fight(app,guard=false) {
  for(let turn=0;turn<150 && app.el("battleResult").style.display!=="block";turn++){
    const move = guard?"defendButton":app.el("elementalButton").disabled?"attackButton":"elementalButton";
    await app.el(move).click();
  }
  assert.equal(app.el("battleResult").style.display,"block",app.el("battleLog").textContent);
}
const metrics = app => Object.fromEntries(app.el("battleResultOverview").children.filter(row=>row.className==="battle-result-metric").map(row =>
  row.children.map(cell=>cell.textContent)));
const collection = app => app.read("monsterCollection");
function open(app,id="riven"){
  const outcomes=[];
  assert.equal(app.bridge.battle(id,won=>outcomes.push(won)),true,id);
  assert.equal(app.bridge.paused,true);
  assert.equal(app.el("battleSection").style.display,"block");
  assert.equal(app.el("battleArena").style.display,"block");
  assert.equal(app.el("battleControls").style.display,"grid");
  assert.equal(app.el("battleResult").style.display,"none");
  assert.deepEqual(outcomes,[]);
  return outcomes;
}
async function returnToWorld(app){
  const action = app.el("battleNextStepsActions").children.find(b=>/story|continue/i.test(b.textContent));
  assert.ok(action,"An explicit way back to the world is required");
  await action.click();
  assert.equal(app.bridge.paused,false);
  assert.equal(app.el("lostChartDialog").open,true);
  assert.equal(app.el("lostChartViewport").children.length,1,"Resume the same frame");
}

test("Scanning a monster or an item at Lyra's lab keeps the original starter and Riven checkpoint",async()=>{
  for(const [code,count] of [["9900000000011",2],["9900000000097",1]]){
    const app=world([],{firstHuntRoll:async()=>({familyId:"water",name:"Tideclaw",radiant:false,
      starterId:"54563eef-855e-4f4e-bc77-a187fa078f9d"})});
    assert.equal(app.bridge.visit("starter"),true);
    await app.el("scanFirstHunt").click();
    await app.el("monsterPanel").children.find(b=>b.textContent==="Return to story").click();
    const [partner]=collection(app);
    assert.equal(app.bridge.visit("scanner"),true);
    await app.el("startButton").click();
    await app.scanners.at(-1).callback(code);
    await app.el("storyReturn").click();
    assert.equal(app.bridge.paused,false);
    assert.equal(collection(app).length,count);
    assert.deepEqual(collection(app)[0],partner);
    if(count===2)assert.equal(collection(app)[1].name,"Infernodrake");
    else assert.equal(app.read("monsterInventory").battery,2);
    assert.deepEqual(app.read("monsterHunterDailyScans").codes,[code]);
    assert.equal(app.bridge.visit("starter"),false);
    assert.equal(app.read("scanbornLostChartV1").stage,1);
    const outcomes=open(app);
    await fight(app);
    assert.deepEqual(outcomes,[true]);
    await returnToWorld(app);
  }
});

test("Lyra to Riven uses the Standard Arena controls, rewards, collection and guarded story return",async()=>{
  const app=world([]);
  assert.equal(app.bridge.visit("starter"),true);
  await app.el("scanFirstHunt").click();
  await app.el("monsterPanel").children.find(b=>b.textContent==="Return to story").click();
  assert.equal(app.bridge.paused,false);
  assert.equal(collection(app)[0].xp,50);
  const standard=world(collection(app));
  assert.equal(standard.bridge.visit("battles"),true);
  await standard.el("arenaModeButton").click();
  const card=standard.el("battleMonsterSelect").children[0];
  await card.children.find(b=>b.textContent==="SELECT SCANBORN").click();
  await standard.el("startBattleButton").click();
  const outcomes=open(app);
  for(const id of ["playerHealthText","enemyHealthText","playerSignalText","enemySignalText",
    "attackButton","surgeButton","elementalButton","breakerButton","defendButton","specialHelp"]){
    assert.equal(app.el(id).textContent,standard.el(id).textContent,id);
    assert.equal(app.el(id).disabled,standard.el(id).disabled,id);
  }
  assert.match(app.el("battleLog").textContent,/Tideclaw.*Emberfang/);
  assert.equal(app.bridge.battle("riven",()=>assert.fail("duplicate battle")),false);
  await app.el("storyReturn").click();
  assert.equal(app.bridge.paused,true,"A live turn cannot be skipped");
  await app.el("attackButton").click();
  assert.equal(collection(app)[0].xp,50,"No partial rewards");
  await fight(app);
  await fight(standard);
  assert.deepEqual(outcomes,[true],"Settle before the return button");
  assert.deepEqual(metrics(app),metrics(standard));
  assert.deepEqual(metrics(app),{"Squad EXP":"+34","Honour Coins":"+20 HC","Seeker EXP":"+10","Levels gained":"0"});
  assert.equal(app.read("monsterHunterMissions").seekerXP,35);
  assert.equal(app.read("monsterHunterEconomy"),20);
  assert.equal(collection(app)[0].xp,84);
  assert.equal(collection(app)[0].masteryWins,1);
  assert.equal(collection(app).length,1);
  assert.equal(app.read("monsterDiscoveryExpansion")?.standardCleared||0,0);
  assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
  await returnToWorld(app);
  assert.deepEqual(outcomes,[true]);
  assert.equal(collection(app)[0].xp,84);
  // A fresh win, unlike the return tap, earns a second reward and carries the remainder.
  app.bridge.write(JSON.stringify({stage:2,lead:"Tideclaw"}));
  const again=open(app);
  await fight(app);
  assert.deepEqual(again,[true]);
  assert.equal(collection(app)[0].level,2);
  assert.equal(collection(app)[0].xp,18);
  assert.ok(app.el("battleRewardXP").children.some(row=>row.textContent.includes("18 / 110 EXP towards Level 3")));
  assert.equal(metrics(app)["Levels gained"],"1");
  assert.equal(app.read("monsterHunterMissions").seekerXP,45);
  assert.equal(app.read("monsterHunterEconomy"),40);
  await returnToWorld(app);
});

test("story wins level up the saved monster, keep surplus EXP and leave old ladder progress alone",async()=>{
  const app=world([{...starter,xp:95}],{expansion:{standardCleared:66,rivalCleared:34}});
  const outcomes=open(app);
  await fight(app);
  assert.deepEqual(outcomes,[true]);
  const [saved]=collection(app);
  assert.equal(saved.level,2);
  assert.equal(saved.xp,95+Number(metrics(app)["Squad EXP"])-100);
  assert.equal(metrics(app)["Levels gained"],"1");
  assert.match(app.el("battleResultMessage").textContent,/LEVEL UP/);
  assert.equal(app.read("monsterDiscoveryExpansion").standardCleared,66);
  assert.equal(app.read("monsterDiscoveryExpansion").rivalCleared,34);
  const reload=world(collection(app));
  open(reload);
  assert.match(reload.el("playerBattleMonster").children.find(b=>b.id==="p").textContent,/Tideclaw.*Level 2/);
  assert.equal(collection(reload)[0].xp,saved.xp);
});

test("story defeat keeps zero HP and blocks a retry until the player chooses to heal",async()=>{
  const app=world();
  const outcomes=open(app);
  await fight(app,true);
  assert.deepEqual(outcomes,[false]);
  assert.equal(app.el("battleResultTitle").textContent,"BATTLE LOST");
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.read("monsterHunterEconomy")||0,0);
  assert.equal(app.read("monsterHunterMissions")?.lifetimeWins||0,0);
  await returnToWorld(app);
  assert.equal(app.bridge.party().roster[0].hp,0);
  assert.equal(app.bridge.battle("riven",()=>assert.fail("all down")),false);
  assert.equal(app.bridge.party("potion",starter.barcode),null);
  const healed=app.bridge.party("centre").roster[0];
  assert.equal(healed.hp,healed.max);
  const retry=open(app);
  await fight(app);
  assert.deepEqual(retry,[true]);
  assert.equal(collection(app)[0].xp,84);
});

const receiptKey="scanbornStoryBattleV1",chartSlot="scanbornLostChartV1",partySlot="scanbornStoryPartyV1";
const guard=app=>app.doc.body.children.find(node=>node.id==="guestSaveGuard");
const reloadStory=savedStorage=>createGame(null,"",()=>0.6,null,null,null,null,null,null,{realLadder:true,savedStorage});
async function fightUntilPaused(app){
  for(let turn=0;turn<25&&!guard(app);turn++){
    await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  }
  assert.ok(guard(app),"recovery dialog visible");
  assert.notEqual(app.el("battleResult").style.display,"block");
  return guard(app).children.at(-1);
}
function startTyrant(){
  const app=world([{...starter,level:28,masteryWins:8}],{coins:250});
  const chart={stage:4,area:"heart",fire:{arrived:true,bridge:true}};
  app.bridge.write(JSON.stringify(chart));
  assert.equal(app.bridge.battle("duel:tyrant",won=>{
    assert.equal(won,true);
    chart.fire.won=true;
    app.bridge.write(JSON.stringify(chart));
  }),true);
  return app;
}
function checkTyrant(storage){
  const read=key=>JSON.parse(storage.getItem(key));
  assert.equal(storage.getItem(receiptKey),null);
  assert.equal(read(chartSlot).fire.won,true);
  assert.deepEqual(read(partySlot).hp,[[starter.barcode,122]]);
  const [monster]=read("monsterCollection");
  assert.equal(monster.xp,85);
  assert.equal(monster.masteryWins,9);
  assert.equal(read("monsterHunterEconomy"),270);
  assert.equal(read("monsterHunterMissions").lifetimeWins,1);
  assert.equal(read("monsterHunterMissions").seekerXP,15);
  assert.deepEqual(read("monsterInventory"),{potion:2,battery:1});
}

test("Story save • a blocked save never reports uncommitted EXP and retry completes one level-up",async()=>{
  const app=world([{...starter,xp:99}]);
  open(app);
  app.localStorage.failWrites=true;
  const retry=await fightUntilPaused(app);
  assert.equal(metrics(app)["Squad EXP"],undefined);
  assert.equal(collection(app)[0].xp,99);
  assert.equal(collection(app)[0].level,1);
  assert.equal(app.storage.has(receiptKey),false);
  retry.onclick();
  assert.equal(collection(app)[0].level,1);
  app.localStorage.failWrites=false;
  retry.onclick();
  const fresh=reloadStory(app.storage);
  const [saved]=JSON.parse(fresh.storage.get("monsterCollection"));
  assert.equal(saved.level,2);
  assert.equal(saved.masteryWins,1);
  assert.equal(fresh.storage.get("monsterHunterEconomy"),"20");
  assert.equal(fresh.storage.has(receiptKey),false);
});

test("Story save • every interrupted guardian write recovers once across two restarts",async()=>{
  const app=startTyrant(),snapshots=new Map();
  const write=app.localStorage.setItem.bind(app.localStorage);
  app.localStorage.setItem=(key,value)=>{
    write(key,value);
    if(app.storage.has(receiptKey))snapshots.set(key,new Map(app.storage));
  };
  await fight(app);
  checkTyrant(app.localStorage);
  const changes=JSON.parse(snapshots.get(receiptKey).get(receiptKey)).changes;
  assert.deepEqual([...snapshots.keys()],[receiptKey,...changes.filter(([,a,b])=>a!==b).map(([key])=>key)]);
  for(const key of ["monsterCollection",partySlot,chartSlot,"monsterHunterMissions","monsterHunterEconomy"])
    assert.ok(snapshots.has(key),key);
  for(const [step,saved] of snapshots){
    const fresh=reloadStory(saved);
    checkTyrant(fresh.localStorage);
    for(const [key,,after] of changes)assert.equal(fresh.storage.get(key)??null,after,step+" / "+key);
    checkTyrant(reloadStory(fresh.storage).localStorage);
  }
});

test("Story save • a transient quota error on each key or cleanup settles before presentation",async()=>{
  for(const rejected of [receiptKey,"monsterCollection","monsterBestiary","monsterDiscoveryExpansion",
                          partySlot,chartSlot,"monsterHunterMissions","monsterHunterEconomy","cleanup"]){
    const app=startTyrant(),method=rejected==="cleanup"?"removeItem":"setItem";
    const write=app.localStorage[method].bind(app.localStorage);
    let rejectedOnce=false;
    app.localStorage[method]=(key,value)=>{
      if(!rejectedOnce&&key===(rejected==="cleanup"?receiptKey:rejected)){
        rejectedOnce=true;throw Error("QuotaExceededError");
      }
      write(key,value);
    };
    await fight(app);
    assert.ok(rejectedOnce,rejected);
    assert.equal(guard(app),undefined);
    checkTyrant(app.localStorage);
    checkTyrant(reloadStory(app.storage).localStorage);
  }
});

test("Story save • blocked checkpoints cannot leak partial rewards to cloud, guests or other accounts",async()=>{
  const {snapshot}=await import("../cloud-save.mjs");
  const {accountStorage}=await import("../account-storage.mjs");
  const {autosave}=await import("../cloud-autosave.mjs");
  const app=startTyrant();
  const write=app.localStorage.setItem.bind(app.localStorage);
  app.localStorage.setItem=(k,v)=>{if(k===chartSlot)throw Error("Disk full");write(k,v)};
  await fightUntilPaused(app);
  assert.ok(app.storage.has(receiptKey));
  assert.throws(()=>snapshot(app.localStorage,{importingGuest:true}),/recovery pending/);
  const pending=new Map(app.storage);
  checkTyrant(reloadStory(pending).localStorage);
  const userId="10000000-1000-1000-1000-100000000001";
  const account=accountStorage(app.localStorage,userId);
  const other=accountStorage(app.localStorage,"10000000-1000-1000-1000-100000000002");
  other.setItem("monsterHunterEconomy",500);
  for(const [key,value] of pending)account.setItem(key,value);
  account.setItem("cloudBaseRevision",0);
  let remote=null,writes=0;
  const sync=autosave({storage:account,userId,online:()=>true,transport:{
    read:async()=>remote,write:async(id,payload)=>{assert.equal(id,userId);remote={payload,revision:++writes};return writes}
  }});
  await sync.flush();
  assert.equal(writes,0);
  const code=source("script.js");
  const recover=vm.runInNewContext(code.slice(code.indexOf("const storyReceiptKey="),code.indexOf("// An upgrade touches two save keys"))+
    code.slice(code.indexOf("function readableCollection("),code.indexOf("\n",code.indexOf("function readableCollection(")))+"\nresumeStoryBattleSave");
  assert.equal(recover(account),true);
  checkTyrant(account);
  assert.equal(recover(account),true);
  await sync.flush();
  await sync.flush();
  assert.equal(writes,1);
  assert.equal(remote.payload.data.monsterHunterEconomy,"270");
  assert.equal(JSON.parse(remote.payload.data.monsterDiscoveryExpansion).storySaveV1.chart.fire.won,true);
  assert.equal(JSON.stringify(remote).includes(receiptKey),false);
  assert.equal(other.getItem("monsterHunterEconomy"),"500");
  assert.equal(other.getItem(chartSlot),null);
  for(const [key,value] of pending)assert.equal(app.storage.get(key),value,key);
});

test("Story save • a newer slot, damaged receipt or failed callback cannot authorise a payout",async()=>{
  const app=startTyrant(),write=app.localStorage.setItem.bind(app.localStorage);
  app.localStorage.setItem=(k,v)=>{if(k==="monsterCollection")throw Error("Disk full");write(k,v)};
  await fightUntilPaused(app);
  const raw=app.storage.get(receiptKey);
  for(const fail of ["newer","invalid","duplicate","unrelated","broken","missing"]){
    const saved=new Map(app.storage),record=JSON.parse(raw);
    if(fail==="newer")saved.set(chartSlot,'{"stage":3}');
    if(fail==="invalid")record.changes.find(([k])=>k==="monsterHunterEconomy")[2]="-10";
    if(fail==="duplicate")record.changes.push(record.changes[0]);
    if(fail==="unrelated")record.changes.push(["cloudBase",null,"{}"]);
    if(fail==="missing")record.changes=record.changes.filter(([key])=>key!==chartSlot);
    saved.set(receiptKey,fail==="broken"?"{":JSON.stringify(record));
    const fresh=reloadStory(saved);
    assert.ok(guard(fresh),fail);
    assert.deepEqual(new Map(fresh.storage),saved,fail);
  }
  const stale=startTyrant();
  stale.storage.set(chartSlot,'{"stage":3}');
  const before=new Map(stale.storage);
  await fightUntilPaused(stale);
  assert.deepEqual(new Map(stale.storage),before);
  const closed=world();
  assert.equal(closed.bridge.battle("riven",()=>{throw Error("closed world")}),true);
  const prior=new Map(closed.storage);
  await fightUntilPaused(closed);
  assert.deepEqual(new Map(closed.storage),prior);
});

test("Story save • a pending rank claim blocks paid combat before items are spent and allows training",async()=>{
  const app=world([{...starter,level:5}],{coins:250,missions:{
    day:"2026-01-01",seekerXP:100,seekerClaimedRank:1,seekerPendingRank:{rank:2,coinsBefore:250,version:2},
    scans:0,wins:0,evolutions:0,lifetimeWins:0,claimed:[],achievements:[]
  }});
  const before=new Map(app.storage);
  assert.equal(app.bridge.battle("riven",()=>assert.fail()),false);
  assert.match(app.messages.at(-1),/Resume.*rank reward/);
  assert.deepEqual(new Map(app.storage),before);
  app.bridge.write(JSON.stringify(coastSave));
  open(app,"train:1");
  await fight(app);
  assert.equal(app.storage.get("monsterHunterEconomy"),"250");
  assert.equal(app.read("monsterHunterMissions").seekerPendingRank.rank,2);
  assert.ok(collection(app)[0].xp>50);
});

test("story host rejects unknown challenges and empty rosters without touching the player's save",()=>{
  for(const [roster,id] of [[[],"riven"],[[starter],"wild:Unknown"],[[starter],"route:-1"],
    [[starter],"route:15"],[[starter],"toString"],[[starter],{name:"Emberfang",level:100}]]){
    const app=world(roster);
    app.bridge.write(JSON.stringify({stage:4,lead:"Tideclaw",roads:{active:Number(String(id).split(":")[1])}}));
    const snapshot=Array.from(app.storage);
    assert.equal(app.bridge.battle(id,()=>assert.fail("invalid challenge")),false);
    assert.equal(app.bridge.paused,false);
    assert.deepEqual(Array.from(app.storage),snapshot);
  }
});

test("a route trainer rewards the real squad without advancing the rival ladder",async()=>{
  const bench={...starter,barcode:"5901234123457",level:11,xp:0};
  const app=world([{...starter,level:12,xp:0},bench,{...bench,barcode:"9900000000097",reserved:true}]);
  app.bridge.write(JSON.stringify({stage:4,lead:"Tideclaw",roads:{active:2}}));
  assert.equal(app.bridge.battle("route:1",()=>assert.fail("wrong road")),false);
  const outcomes=open(app,"route:2");
  assert.match(app.el("battleLog").textContent,/Blazetail/);
  await fight(app);
  assert.deepEqual(outcomes,[true]);
  const [lead,teammate,reserve]=collection(app);
  assert.ok(lead.level>12||lead.xp>0);
  assert.ok(teammate.level>bench.level||teammate.xp>0);
  assert.equal(reserve.xp,0);
  assert.equal(reserve.level,bench.level);
  assert.ok(app.read("monsterHunterEconomy")>20);
  assert.ok(app.read("monsterHunterMissions").seekerXP>10);
  assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
  assert.equal(app.read("monsterDiscoveryExpansion")?.standardCleared||0,0);
  await returnToWorld(app);
});

test("early trainer EXP adjusts each member’s victory total once, including unused teammates",async()=>{
  const lead={...starter,level:12,xp:0};
  const app=world([lead,{...lead,barcode:"5901234123457",rarity:"Rare"},
    {...lead,barcode:"9900000000097",rarity:"Legendary"}]);
  app.bridge.write(JSON.stringify({stage:4,lead:"Tideclaw",roads:{active:2}}));
  const outcomes=open(app,"route:2");
  await fight(app);
  assert.deepEqual(outcomes,[true]);
  const [common,rare,legendary]=collection(app);
  assert.equal(common.level,12);
  assert.ok(common.xp>0);
  assert.equal(rare.xp,Math.ceil(common.xp*(21000+85*50)/21000));
  assert.equal(legendary.xp,Math.ceil(common.xp*(21000+85*100)/21000));
  assert.equal(metrics(app)["Squad EXP"],"+"+(common.xp+rare.xp+legendary.xp));
});

test("the pier checks the saved road, first rival and power before a story battle",()=>{
  const app=world(),pier={active:0,beaten:[1]};
  const reject=(stage,roads,...ids)=>{
    app.bridge.write(JSON.stringify({stage,roads}));
    const snapshot=Array.from(app.storage);
    for(const id of ids){
      assert.equal(app.bridge.battle(id,()=>assert.fail("locked challenge")),false,id);
      assert.equal(app.bridge.paused,false);
    }
    assert.deepEqual(Array.from(app.storage),snapshot);
  };
  const both=["pier:angler","pier:voltrix"];
  reject(3,pier,...both);
  reject(4,{...pier,active:1},...both);
  reject(4,{active:0,beaten:[0]},...both);
  reject(4,{active:0,beaten:["1"]},...both);
  reject(4,pier,"route:0:1","pier:unknown","pier:voltrix:1");
  reject(4,{...pier,pier:{power:1}},"route:0:1");
  for(const roads of [{...pier,pier:{power:true}},{active:0,won:[0]}]){
    reject(4,roads,"pier:voltrix");
    for(const id of ["route:0:1","pier:angler"]){
      const rematch=world();
      rematch.bridge.write(JSON.stringify({stage:4,roads}));
      open(rematch,id);
    }
  }
});

test("a solo Tideclaw can resolve the pier escape, earn EXP and keep damage without a capture",async()=>{
  const app=world();
  app.bridge.write(JSON.stringify({stage:4,roads:{active:0,beaten:[1]}}));
  const outcomes=open(app,"pier:voltrix");
  assert.match(app.el("battleLog").textContent,/Tideclaw.*Voltrix/);
  await fight(app);
  assert.deepEqual(outcomes,[true]);
  await returnToWorld(app);
  assert.equal(collection(app).length,1);
  const [lead]=collection(app);
  assert.ok(lead.xp>starter.xp||lead.level>starter.level);
  const [saved]=app.bridge.party().roster;
  assert.ok(saved.hp>0&&saved.hp<saved.max);
});

const coastSave={stage:4,area:"coast",lead:"Tideclaw",roads:{won:[0],active:-1},field:{cleared:[0]}};
test("Stormvex can only be fought on the coast and stays gone after the saved rescue",()=>{
  const app=world();
  for(const changes of [{stage:3},{area:"city"},{area:"cove"},{roads:{active:0}},{field:{cleared:[0,1]}}]){
    app.bridge.write(JSON.stringify({...coastSave,...changes}));
    const before=Array.from(app.storage);
    assert.equal(app.bridge.battle("escape:1",()=>assert.fail("locked rescue")),false);
    assert.equal(app.bridge.paused,false);
    assert.deepEqual(Array.from(app.storage),before);
  }
});

test("a full-health solo Tideclaw can beat Stormvex using Fin Snap, keeping damage and EXP without a capture",async()=>{
  for(const level of [4,5,6,7,8,9,10]){
    const app=world([{...starter,level}]);
    app.bridge.write(JSON.stringify(coastSave));
    const outcome=open(app,"escape:1");
    assert.match(app.el("battleLog").textContent,/Tideclaw.*Stormvex/);
    assert.match(app.el("attackButton").textContent,/FIN SNAP/);
    for(let turn=0;turn<50&&!outcome.length;turn++)await app.el("attackButton").click();
    assert.deepEqual(outcome,[true],"Level "+level);
    await returnToWorld(app);
    assert.equal(collection(app).length,1);
    const [lead]=collection(app);
    assert.equal(lead.barcode,starter.barcode);
    assert.ok(lead.level>level||lead.xp>starter.xp);
    const [saved]=app.bridge.party().roster;
    assert.ok(saved.hp>0&&saved.hp<saved.max);
  }
});

test("Angler Nori is an optional three-foe battle with rematches and no ladder progress",async()=>{
  const app=world([{...starter,level:3}]);
  const slot=JSON.stringify({stage:4,roads:{active:0,beaten:[1]}});
  app.bridge.write(slot);
  const plan=app.bridge.plan("pier:angler");
  assert.equal(plan.trainer,"Angler Nori");
  assert.deepEqual([...plan.names],["Tideclaw","Emberfang","Mossback"]);
  const outcomes=open(app,plan.id);
  await fight(app);
  assert.deepEqual(outcomes,[true]);
  await returnToWorld(app);
  assert.equal(app.bridge.read(),slot);
  assert.equal(collection(app).length,1);
  assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
  assert.ok(app.bridge.party("centre"));
  open(app,plan.id);
});

test("same battle controls for a wild sighting, a chapter duel and the final guardian",async()=>{
  for(const [id,opponent] of [["wild:Gustrel","Gustrel"],["duel:nella","Voltrix"],["finale","Krakenor"]]){
    const app=world([{...starter,level:100,xp:0}]);
    app.bridge.write(id==="finale"?vaultSlot():JSON.stringify({stage:4,lead:"Tideclaw"}));
    const outcomes=open(app,id);
    assert.match(app.el("enemyBattleMonster").children.find(c=>c.id==="p").textContent,new RegExp(opponent));
    assert.equal(app.el("specialButton").hidden,false);
    await fight(app);
    assert.equal(outcomes.length,1);
    assert.equal(collection(app).length,1);
    assert.equal(collection(app)[0].level,100);
    assert.equal(collection(app)[0].xp,0);
    await returnToWorld(app);
  }
});

test("a legacy First Hunt keeps its actual species and gains EXP instead of receiving a replacement",async()=>{
  const app=world([{...starter,familyId:"fire",name:"Emberfang",level:18,xp:0}]);
  const outcomes=open(app);
  assert.match(app.el("playerBattleMonster").children.find(c=>c.id==="p").textContent,/Emberfang.*Level 18/);
  await fight(app);
  assert.deepEqual(outcomes,[true]);
  assert.equal(collection(app).length,1);
  assert.equal(collection(app)[0].name,"Emberfang");
  assert.ok(collection(app)[0].xp>0);
});

test("a stale world cannot launch a reward-bearing match",()=>{
  const app=world();
  app.localStorage.setItem("scanbornLostChartV1",JSON.stringify({stage:2,lead:"Tideclaw"}));
  assert.equal(app.bridge.battle("riven",()=>assert.fail("stale battle")),false);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.read("scanbornLostChartV1").stage,2);
});

test("the last hit settles once while the battle stays mounted until final motion finishes",async()=>{
  const app=world([starter],{manualBattleClock:true});
  const outcomes=open(app);
  for(let tick=0;tick<100&&!outcomes.length;tick++){
    if(app.nextBattleDelay())app.advanceBattle();
    else await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  }
  assert.deepEqual(outcomes,[true]);
  assert.equal(app.el("battleResult").style.display,"none");
  assert.equal(app.el("battleArena").dataset.finalPresentation,"true");
  assert.equal(collection(app)[0].xp,84);
  await app.el("attackButton").click();
  for(let tick=0;tick<20&&app.nextBattleDelay();tick++)app.advanceBattle();
  assert.equal(app.el("battleResult").style.display,"block");
  assert.equal(collection(app)[0].xp,84);
  await returnToWorld(app);
  assert.deepEqual(outcomes,[true]);
});

test("leaving during the final Scanborn poses cancels the queued Seeker entrance",async()=>{
  const app=world([starter],{manualBattleClock:true});
  app.browserWindow.matchMedia=()=>({matches:false});
  const outcomes=open(app);
  for(let tick=0;tick<100&&app.nextBattleDelay()!==3600;tick++){
    if(app.nextBattleDelay())app.advanceBattle();
    else await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
  }
  assert.deepEqual(outcomes,[true]);
  assert.equal(app.doc.body.classList.contains("end-focus"),true);
  app.browserWindow.showSection("homeSection");
  assert.equal(app.doc.body.classList.contains("end-focus"),false);
  assert.equal(app.el("battleArena").dataset.finalPresentation,undefined);
  app.advanceBattle();
  assert.equal(app.el("battleResult").style.display,"none");
  assert.deepEqual(outcomes,[true]);
});

test("abandoning a queued story turn restores the selected team and invalidates the old damage",async()=>{
  const app=world([starter,{...starter,name:"Emberfang",familyId:"fire",barcode:"5901234123457"}],
    {manualBattleClock:true});
  app.bridge.visit("battles");
  await app.el("arenaModeButton").click();
  for(let i=0;i<2;i++){
    const card=app.el("battleMonsterSelect").children[i];
    await card.children.find(c=>c.textContent==="SELECT SCANBORN").click();
  }
  const selected=app.el("squadSummary").textContent;
  await app.el("storyReturn").click();
  const outcomes=open(app);
  await app.el("attackButton").click();
  assert.ok(app.nextBattleDelay());
  app.browserWindow.showSection("homeSection");
  assert.deepEqual(outcomes,[false]);
  assert.notEqual(app.el("battleArena")["aria-busy"],"true");
  await app.el("storyReturn").click();
  app.bridge.visit("battles");
  await app.el("arenaModeButton").click();
  assert.equal(app.el("squadSummary").textContent,selected);
  await app.el("storyReturn").click();
  const retry=open(app);
  const hp=app.el("playerHealthText").textContent;
  for(let i=0;i<10&&app.nextBattleDelay();i++)app.advanceBattle();
  assert.equal(app.el("playerHealthText").textContent,hp);
  assert.equal(collection(app)[0].xp,50);
  assert.deepEqual(retry,[]);
});

test("preview battles use a stand-in, disable items and leave saves untouched even on a win",async()=>{
  for(const [id,roster=[]] of [["riven"],["riven",[starter]],["pier:voltrix"],["pier:angler"],["cut:blazetail"],["cut:miner"],
                           ["copper:ferravex"],["copper:pax"],["aurora:fen"],["aurora:mask"]]){
    const app=world(roster);
    const before=Array.from(app.storage),outcomes=[];
    assert.equal(app.read("monsterInventory").potion,2);
    assert.equal(app.bridge.practice(id,won=>outcomes.push(won)),true);
    assert.match(app.el("playerBattleMonster").children.find(c=>c.id==="p").textContent,/Tideclaw.*Level 50/);
    assert.equal(app.el("battleItemsButton").disabled,true);
    await app.el("battleItemsButton").click();
    assert.equal(app.el("battleItemsPanel").hidden,true);
    await fight(app);
    assert.deepEqual(outcomes,[true]);
    assert.match(app.el("battleResultMessage").textContent,/no rewards/i);
    assert.equal(app.el("battleRewardSummary").hidden,true);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
});

test("one saved starter carries its levels through both opening routes and the Reef duels",async()=>{
  let seed=18041;
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
  const app=world([starter],{random});
  const encounters=["riven","escape:0","route:0","pier:voltrix","route:0:1","wild:Gustrel","escape:1","train:1","route:1","route:1:1","steps:coralith","route:1:2","train:2","train:2","train:2","duel:rivenReef","duel:nella","duel:sovereign"];
  for(const id of encounters){
    const active=id.startsWith("route:")?Number(id[6]):id==="pier:voltrix"?0:id==="steps:coralith"?1:-1;
    app.bridge.write(JSON.stringify({stage:id==="riven"?1:4,lead:"Tideclaw",area:id==="escape:0"?"city":id==="train:2"?"reef":"coast",roads:{active,won:active===0?[]:[0],beaten:[1,2],pier:{power:id!=="pier:voltrix"},steps:{clear:id!=="steps:coralith"}}}));
    const [before]=collection(app);
    let won=false;
    for(let attempt=0;attempt<3&&!won;attempt++){
      assert.ok(app.bridge.party("centre"),"heal at the town stop before each challenge");
      const outcome=open(app,id);
      assert.equal(app.el("playerBattleMonster").children.find(c=>c.id==="p").textContent,
        "Tideclaw • Level "+before.level);
      if(id==="duel:nella")await fightWithBreaker(app,outcome);
      else await fight(app);
      [won]=outcome;
      await returnToWorld(app);
      if(!won)assert.deepEqual(collection(app)[0],before);
    }
    assert.equal(won,true,id);
    const [saved]=collection(app);
    assert.equal(saved.barcode,starter.barcode);
    assert.ok(saved.level>before.level||saved.xp>before.xp,id);
  }
  assert.ok(collection(app)[0].level>=5);
});

test("Series and Gauntlet use the Arena without spending inventory or applying progress",async()=>{
  for(const mode of ["series","run"]){
    const app=world();
    assert.equal(app.bridge.visit("battles"),true);
    const before=Array.from(app.storage);
    const dialog=app.el("drills");
    dialog.showModal=()=>{dialog.open=true;};
    dialog.close=()=>{dialog.open=false;};
    await app.el("openDrills").click();
    assert.equal(dialog.open,true);
    const picker=app.el("drillPick");
    picker.value=picker.children.find(o=>o.textContent==="Tideclaw").value;
    app.el("drillFormat").value=mode;
    await app.el("drillStart").click();
    assert.equal(dialog.open,false);
    let rounds=0;
    for(;rounds<3;){
      rounds++;
      assert.equal(app.el("battleArena").style.display,"block");
      assert.equal(app.el("battleControls").style.display,"grid");
      assert.match(app.el("attackButton").textContent,/FIN SNAP/);
      assert.equal(app.el("battleItemsButton").disabled,true);
      await fight(app);
      assert.match(app.el("battleResultContext").textContent,new RegExp("Arena practice · "+(mode==="series"?"Series":"Gauntlet")+" · Round "+rounds));
      assert.deepEqual(metrics(app),{"Squad EXP":"+0","Honour Coins":"+0 HC","Seeker EXP":"+0","Levels gained":"0"});
      assert.deepEqual(Array.from(app.storage),before);
      const next=app.el("battleNextStepsActions").children.find(b=>b.textContent==="Next round");
      if(!next)break;
      assert.ok(rounds<3);
      await next.click();
    }
    if(mode==="series")assert.ok(rounds>=2);
    await app.el("battleNextStepsActions").children.find(b=>b.textContent==="Return to Battle Centre").click();
    assert.equal(app.el("battleArena").style.display,"none");
    await app.el("storyReturn").click();
    assert.equal(app.bridge.paused,false);
  }
});

test("the world receives the earned Riven result and saves the relay quest before Continue",async()=>{
  const app=world();
  const element=()=>({getContext:()=>({})});
  const context=vm.createContext({chartHost:app.bridge,chartBeta:false,
    document:{createElement:element,getElementById:element},window:{},draw(){},
    matchMedia:()=>({matches:true}),performance:{now:()=>42000}});
  const run=s=>vm.runInContext(s,context);
  for(const name of ["genesis","reef-and-hollow","storm-and-ice","wind-and-iron","glassfen","roads","hollow","spire",
    "last-ferry","sky-below","dusk-and-starfall","quiet-minute","first-bell","undersea-and-emberdeep","spring-letters","wellspring","awakening","world","rivals","duels"]){
    if(name==="world")run("buildTown=()=>({})");
    run(source("chart/"+name+".js"));
  }
  app.bridge.onResume(()=>run("resumeArenaScene()"));
  run("progress=readProgress();scene='arena';practiceWithRiven()");
  assert.equal(app.bridge.paused,true);
  assert.equal(app.read("scanbornLostChartV1").stage,1);
  await fight(app);
  assert.equal(app.bridge.paused,true);
  assert.equal(app.read("scanbornLostChartV1").stage,2);
  assert.equal(collection(app)[0].xp,84);
  await returnToWorld(app);
  assert.equal(run("modal.who"),"riven");
  assert.equal(run("modal.type"),"dialogue");
  assert.equal(run("readProgress().stage"),2);
  assert.equal(collection(app)[0].xp,84);
});

test("the saved travelling order picks the opening fighter, rejects invalid edits and carries damage between wins",async()=>{
  const fire={...starter,barcode:"5901234123457",name:"Emberfang",familyId:"fire"};
  const app=world([starter,fire,{...starter,barcode:"9900000000097",reserved:true}]);
  const order=[fire.barcode,starter.barcode];
  assert.equal(app.bridge.party("order",[]),null);
  assert.equal(app.bridge.party("order",[starter.barcode,starter.barcode]),null);
  assert.equal(app.bridge.party("order",["9900000000097"]),null);
  assert.deepEqual([...app.bridge.party("order",order).order],order);
  open(app);
  assert.equal(app.bridge.party("centre"),null,"no healing inside a live match");
  assert.match(app.el("battleLog").textContent,/Emberfang.*Emberfang/);
  await fight(app);
  await returnToWorld(app);
  const after=app.bridge.party();
  const saved=after.roster.find(m=>m.code===fire.barcode);
  assert.ok(saved.hp<saved.max);
  assert.deepEqual(app.read("scanbornStoryPartyV1").order,order);
  const first=after.roster.find(m=>m.hp>0&&m.code===(saved.hp?fire.barcode:starter.barcode));
  assert.ok(first);
  open(app);
  assert.match(app.el("playerHealthText").textContent,new RegExp("\\b"+first.hp+"\\b"));
});

test("field potions debit one real item, stay capped, and never revive or heal non-members",()=>{
  const party=hp=>({order:[starter.barcode],hp:[[starter.barcode,hp]]});
  const app=world([starter],{storyParty:party(1)});
  const before=app.bridge.party().roster[0];
  assert.equal(app.bridge.party("potion","unknown"),null);
  const treated=app.bridge.party("potion",starter.barcode).roster[0];
  assert.equal(treated.hp,1+Math.ceil(before.max*.3));
  assert.equal(app.read("monsterInventory").potion,1);
  app.bridge.party("centre");
  assert.equal(app.bridge.party("potion",starter.barcode),null);
  assert.equal(app.read("monsterInventory").potion,1);
  const fainted=world([starter],{storyParty:party(0)});
  assert.equal(fainted.bridge.party("potion",starter.barcode),null);
  assert.equal(fainted.read("monsterInventory").potion,2);
  assert.deepEqual(fainted.read("scanbornStoryPartyV1"),party(0));
});

test("an older guest cannot heal over a changed team or spend an item after another tab writes HP",()=>{
  const party=hp=>({order:[starter.barcode],hp:[[starter.barcode,hp]]});
  const app=world([starter],{storyParty:party(2)});
  app.localStorage.setItem("scanbornStoryPartyV1",JSON.stringify(party(1)));
  assert.equal(app.bridge.party("potion",starter.barcode),null);
  assert.equal(app.read("monsterInventory").potion,2);
  assert.deepEqual(app.read("scanbornStoryPartyV1"),party(1));
});

test("all district escapes can launch, keep the collection intact and reject duplicate or wrong-area encounters",async()=>{
  const areas=["city","coast","reef","ember","wood","spire","pass","reach","iron","fen","dusk","starfall","undersea","emberdeep","wellspring","awakening"];
  for(const [i,area] of areas.entries()){
    const app=world([{...starter,level:50}]);
    const save={stage:i?4:2,area,roads:{active:-1},field:{cleared:[]}};
    if(i===3)save.fire={arrived:true,fall:{warned:true,brake:true}};
    if(i===4)save.wood={arrived:true,hollow:{water:true}};
    if(i===5)save.storm={arrived:true,array:{isolated:true}};
    app.bridge.write(JSON.stringify(save));
    const id="escape:"+i;
    assert.equal(app.bridge.battle("escape:"+((i+1)%16),()=>assert.fail("wrong district")),false);
    const outcome=open(app,id);
    await fight(app);
    assert.equal(outcome.length,1);
    assert.equal(collection(app).length,1);
    await returnToWorld(app);
    save.field.cleared.push(i);
    app.bridge.write(JSON.stringify(save));
    assert.equal(app.bridge.battle(id,()=>assert.fail("already defeated")),false);
  }
});

function moonSave(){
  return {
    stage:4,area:"reef",visited:true,lead:"Tideclaw",low:true,
    wins:["rivenReef","nella"],roads:{won:[0,1],active:-1},field:{cleared:[0,1,2]},
    moon:{
      accepted:["fisher","crystals","nets","champion","ruins"],claimed:[],
      nets:[0,1,2],shards:[0,1,2,3,4],seals:[0,1,2],rescued:true,
      unlocked:true,chest:true,rivals:["aya","ivo","lux","sol"]
    }
  };
}

test("Moonwake quest payouts require saved objectives and survive a stale quest list, reload and repeat taps",()=>{
  const app=world(),save=moonSave();
  const claim=id=>app.bridge.reefReward(id);
  assert.equal(claim("nets"),false);
  assert.equal(claim("constructor"),false);
  const lacking={...save,moon:{...save.moon,nets:[0],shards:[0,1,2,3],rescued:false,rivals:["lux"],seals:[0]}};
  app.bridge.write(JSON.stringify(lacking));
  for(const id of save.moon.accepted)assert.equal(claim(id),false,id);
  app.bridge.write(JSON.stringify(save));
  for(const id of save.moon.accepted){
    assert.equal(claim(id),true,id);
    assert.equal(claim(id),"received",id+" already awarded even before advancing the world checkpoint");
  }
  assert.equal(app.read("monsterHunterEconomy"),120);
  const inv=app.read("monsterInventory");
  assert.equal(inv.potion,5);
  assert.equal(inv.xp_charged,2);
  assert.equal(inv.xp_refined,1);
  assert.equal(inv.crystal,2);
  assert.equal(inv.shield,1);
  const progress=app.read("monsterDiscoveryExpansion");
  assert.deepEqual(progress.claims["MOONWAKE-CHAMPION"],{kind:"equipment",gear:"armour",tier:2});
  assert.deepEqual(progress.moonRewards,save.moon.accepted);
  assert.equal(app.read("monsterRewardBarcodes"),null,"no fake scan rewards");
  const next=world([starter],{expansion:progress});
  next.bridge.write(JSON.stringify(save));
  const before=Array.from(next.storage);
  for(const id of save.moon.accepted)assert.equal(next.bridge.reefReward(id),"received");
  assert.deepEqual(Array.from(next.storage),before);
});

test("Moonwake cancels stale, full and failed quest transactions and allows a safe retry",()=>{
  const app=world(),save=moonSave();
  app.bridge.write(JSON.stringify(save));
  const before=Array.from(app.storage),original=app.localStorage.setItem;
  app.localStorage.setItem=function(key,value){
    if(key==="monsterDiscoveryExpansion")throw new Error("Failed receipt");
    original.call(this,key,value);
  };
  for(const id of save.moon.accepted)assert.equal(app.bridge.reefReward(id),false);
  assert.deepEqual(Array.from(app.storage),before);
  app.localStorage.setItem=original;
  assert.equal(app.bridge.reefReward("nets"),true);
  assert.equal(app.read("monsterInventory").potion,5);
  app.localStorage.setItem("scanbornLostChartV1",JSON.stringify({...save,area:"cove"}));
  assert.equal(app.bridge.reefReward("fisher"),false);

  const full=createGame(JSON.stringify([starter]),"",null,null,JSON.stringify({potion:9998}));
  const bridge=full.el("lostChartViewport").children.at(-1).scanbornChart;
  bridge.ready();
  bridge.write(JSON.stringify(save));
  assert.equal(bridge.reefReward("nets"),false);
  assert.equal(JSON.parse(full.storage.get("monsterInventory")).potion,9998);
  assert.equal(bridge.reefReward("crystals"),true);
  assert.deepEqual(JSON.parse(full.storage.get("monsterDiscoveryExpansion")).moonRewards,["crystals"]);
});

test("Moonwake locals and wardens use distinct three-member squads and leave the rival ladder alone",async()=>{
  const lineups=new Set();
  for(const id of ["aya","ivo","lux","sol"]){
    const app=world([{...starter,level:12}]);
    app.bridge.write(JSON.stringify(moonSave()));
    const plan=app.bridge.plan("moon:"+id);
    assert.equal(new Set(plan.names).size,3);
    lineups.add(plan.names.join(" "));
    const outcomes=open(app,plan.id);
    assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
    assert.equal(app.el("moonBattleTide").hidden,true);
    assert.equal(app.bridge.reefReward("fisher"),false,"the frame is parked");
    await fight(app);
    assert.deepEqual(outcomes,[true]);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
    assert.equal(collection(app).length,1);
  }
  assert.equal(lineups.size,4);
});

test("Abyssalord telegraphs each tide before the player acts, rewards a timely Guard and resets after the shrine",async()=>{
  async function challenge(guardWaves){
    const app=world([{...starter,level:10}]);
    app.bridge.write(JSON.stringify({...moonSave(),area:"shrine",advice:true}));
    const outcome=open(app,"duel:sovereign");
    const arena=app.el("battleArena").dataset,strip=app.el("moonBattleTide");
    const phases=new Set(),damage={};
    for(let turn=0;turn<70&&!outcome.length;turn++){
      assert.equal(strip.hidden,false);
      const phase=arena.moonPhase;
      phases.add(phase);
      const wave=arena.moonWave==="ready";
      assert.equal(strip.textContent.includes("Guard now"),wave);
      if(wave)assert.match(strip.textContent,phase==="2"?/Undertow/:/Abyssal Tide/);
      const hp=()=>parseInt(app.el("playerHealthText").textContent,10),before=hp();
      const move=guardWaves&&wave?"defendButton":app.el("elementalButton").disabled?"attackButton":"elementalButton";
      await app.el(move).click();
      if(wave&&!outcome.length){
        const log=app.el("battleLog").textContent;
        assert.match(log,phase==="2"?/calls Undertow/:/calls Abyssal Tide/);
        assert.equal(log.includes("Timed Guard"),guardWaves);
        damage[phase]=before-hp();
      }
    }
    assert.deepEqual([...phases],["1","2","3"]);
    assert.deepEqual(outcome,[true]);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    assert.equal(collection(app).length,1);
    await returnToWorld(app);
    const [member]=app.bridge.party().roster;
    assert.ok(member.hp>0&&member.hp<member.max);
    app.bridge.write(quietSlot());
    open(app,"deep");
    assert.equal(arena.moonPhase,undefined);
    assert.equal(arena.moonWave,undefined);
    assert.equal(strip.hidden,true,"the later Abyssalord encounter has its own rules");
    return damage;
  }
  const direct=await challenge(false),guarded=await challenge(true);
  assert.ok(direct[3]>direct[2]);
  for(const phase of [2,3])assert.ok(guarded[phase]>0&&guarded[phase]<direct[phase]/2);
});

test("Cinder Cut rivals and Blazetail use the story squad, award EXP and leave the collection and ladders intact",async()=>{
  const teams=new Set();
  for(const [key,name,wins] of [["miner","Miner Tova",1],["stoker","Stoker Bram",2],["blazetail","Blazetail",2],["scout","Scout Lyne",2]]){
    const app=world([{...starter,level:12}]);
    const cut={trace:wins===2?2:0,clear:key==="scout"};
    const slot=JSON.stringify({stage:4,roads:{active:2,won:[0,1],beaten:[0,0,wins],cut}});
    app.bridge.write(slot);
    const id="cut:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.maxLevel,22);
    if(key==="blazetail")assert.deepEqual([...plan.names],["Blazetail"]);
    else{
      assert.equal(plan.trainer,name);
      assert.equal(new Set(plan.names).size,3);
      teams.add(plan.names.join(" "));
    }
    const outcome=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(name));
    await fight(app);
    assert.deepEqual(outcome,[true],name);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
    for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
  }
  assert.equal(teams.size,3);
});

test("a lone Tideclaw can cross the final Cinder Cut gate after Blazetail",async()=>{
  for(const level of [14,15,16]){
    const app=world([{...starter,level}]);
    const roads={active:2,won:[0,1],beaten:[0,0,2],cut:{trace:2,clear:true}};
    app.bridge.write(JSON.stringify({stage:4,roads}));
    assert.deepEqual([...app.bridge.plan("route:2:2").names],["Voltrix","Razorfinn","Zephyris"]);
    const outcome=open(app,"route:2:2");
    await fight(app);
    assert.deepEqual(outcome,[true],"Level "+level);
    await returnToWorld(app);
  }
});

test("Fernway rivals and the escaped Briarhorn give story EXP without capture or ladder progress",async()=>{
  const teams=new Set();
  for(const [key,name,wins,cap] of [["lyle","Forager Lyle",1,34],["hazel","Ranger Hazel",2,35],
    ["syl","Keeper Syl",3,36],["briarhorn","Briarhorn",3,36],["arlo","Watcher Arlo",3,37]]){
    const app=world([{...starter,level:23}]);
    const fern={trace:wins===3?2:0,clear:key==="arlo"};
    const slot=JSON.stringify({stage:4,roads:{active:3,won:[0,1,2],beaten:[0,0,0,wins],fern}});
    app.bridge.write(slot);
    const id="fern:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.maxLevel,cap);
    if(key==="briarhorn")assert.deepEqual([...plan.names],["Briarhorn"]);
    else{
      assert.equal(plan.trainer,name);
      assert.equal(new Set(plan.names).size,3);
      teams.add(plan.names.join(" "));
    }
    const outcome=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(name));
    await fight(app);
    assert.deepEqual(outcome,[true],name);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
    for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
  }
  assert.equal(teams.size,4);
});

test("a lone Tideclaw can defeat both Fernway rivals with Voltrix",async()=>{
  for(const level of [18,23])for(const slot of [1,3]){
    const app=world([{...starter,level}]);
    const roads={active:3,won:[0,1,2],beaten:[0,0,0,slot],fern:{trace:2,clear:slot===3}};
    app.bridge.write(JSON.stringify({stage:4,roads}));
    const id="route:3:"+slot;
    assert.ok(app.bridge.plan(id).names.includes("Voltrix"));
    const outcome=open(app,id);
    await fight(app);
    assert.deepEqual(outcome,[true],id+" at level "+level);
    await returnToWorld(app);
  }
});

test("Emberfall and Lava Caves rivals validate location and score three-opponent battles without capture",async()=>{
  const teams=new Set();
  for(const [key,name] of [["nix","Courier Nix"],["orin","Prospector Orin"],["mae","Glassblower Mae"],
                           ["holt","Driller Holt"],["iris","Ranger Iris"]]){
    const app=world([{...starter,level:22}]);
    const caves=key==="holt"||key==="iris",id="fall:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.trainer,name);
    assert.equal(plan.maxLevel,caves?34:30);
    assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    const save={stage:4,area:caves?"mine":"ember",fire:{arrived:true,gloves:caves},roads:{active:-1,won:[0,1,2]}};
    const invalid=[{area:caves?"ember":"mine"},{fire:{arrived:false}},{roads:{active:2}}];
    if(caves)invalid.push({fire:{arrived:true,gloves:false}});
    for(const patch of invalid){
      app.bridge.write(JSON.stringify({...save,...patch}));
      assert.equal(app.bridge.battle(id,()=>assert.fail("Invalid encounter")),false);
      assert.equal(app.bridge.paused,false);
    }
    app.bridge.write(JSON.stringify(save));
    assert.equal(app.bridge.battle("fall:other",()=>assert.fail("Unknown rival")),false);
    const outcomes=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(name));
    assert.equal(app.el("battleArena").dataset.craterState,undefined);
    await fight(app);
    assert.deepEqual(outcomes,[true],name);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),JSON.stringify(save));
    assert.deepEqual(collection(app).map(m=>m.name),["Tideclaw"]);
    assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
  }
  assert.equal(teams.size,5);
});

test("Infernodrake warns before both Magma Surge phases and a timed Guard exposes its armour for one hit",async()=>{
  async function challenge(guard){
    const app=world([{...starter,level:14}]);
    app.bridge.write(JSON.stringify({stage:4,area:"heart",fire:{arrived:true,bridge:true}}));
    const outcomes=open(app,"duel:tyrant"),arena=app.el("battleArena").dataset;
    const strip=app.el("craterBattleHeat"),hp=()=>parseInt(app.el("playerHealthText").textContent,10);
    assert.match(strip.textContent,/Magma Surge next turn/);
    const attacks=[],damage=[],defended=[];
    for(let turn=0;turn<40&&!outcomes.length;turn++){
      assert.equal(strip.hidden,false);
      const state=arena.craterState,phase=arena.craterPhase,burst=state==="surge",before=hp();
      assert.ok(strip.textContent.startsWith("Phase "+phase+"/2"));
      assert.equal(strip.textContent.includes("Guard now"),burst);
      const move=guard&&burst?"defendButton":app.el("elementalButton").disabled?"attackButton":"elementalButton";
      await app.el(move).click();
      const log=app.el("battleLog").textContent;
      if(burst&&!outcomes.length){
        assert.match(log,/unleashes Magma Surge/);
        assert.equal(log.includes("Timed Guard"),guard);
        assert.equal(arena.craterState==="exposed",guard);
        if(guard)assert.match(strip.textContent,/Next hit \+50%/);
        attacks.push(phase);damage.push(before-hp());
      }
      if(state==="exposed"){
        assert.match(log,/Cooled armour cracks/);
        assert.notEqual(arena.craterState,"exposed");
        defended.push(turn);
      }
    }
    assert.deepEqual([...new Set(attacks)],["1","2"]);
    assert.equal(defended.length,guard?attacks.length:0);
    assert.deepEqual(outcomes,[true]);
    assert.equal(arena.craterState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.deepEqual(collection(app).map(m=>m.name),["Tideclaw"]);
    app.bridge.write(JSON.stringify({stage:4,area:"ember",field:{cleared:[0,1,2]},fire:{arrived:true,fall:{warned:true,brake:true}}}));
    open(app,"escape:3");
    assert.equal(arena.craterState,undefined);
    assert.equal(arena.craterPhase,undefined);
    assert.equal(strip.hidden,true);
    return damage;
  }
  const direct=await challenge(false),guarded=await challenge(true);
  assert.ok(direct[1]>direct[0]);
  for(const i of [0,1])assert.ok(guarded[i]>0&&guarded[i]<direct[i]/2);
});

test("Infernodrake defeat and retry start a fresh cycle without phantom rewards",async()=>{
  const app=world([{...starter,level:28}]);
  const save={stage:4,area:"heart",fire:{arrived:true,bridge:true}};
  app.bridge.write(JSON.stringify(save));
  const lost=open(app,"duel:tyrant");
  await fight(app,true);
  assert.deepEqual(lost,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.bridge.read(),JSON.stringify(save));
  assert.ok(app.bridge.party("centre"));
  const retry=open(app,"duel:tyrant");
  assert.equal(app.el("battleArena").dataset.craterPhase,"1");
  assert.equal(app.el("battleArena").dataset.craterState,"heating");
  await fight(app);
  assert.deepEqual(retry,[true]);
});

test("six Verdant Hollow rivals award Story EXP without granting captures or ladder progress",async()=>{
  const teams=new Set();
  for(const [index,[key,trainer,area]] of [
    ["tess","Nursery Hand Tess","wood"],["lev","Tracker Lev","wood"],["uma","Herbalist Uma","wood"],
    ["elio","Glider Elio","canopy"],["nora","Bellmaker Nora","canopy"],["aldan","Warden Aldan","root"]
  ].entries()){
    const app=world([{...starter,level:25}]);
    const saved=JSON.stringify({stage:4,area,wood:{arrived:true,open:area==="root"},roads:{active:-1,won:[0,1,2,3]}});
    app.bridge.write(saved);
    const id="hollow:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.maxLevel,40+index);
    assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    const outcomes=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fight(app);
    assert.deepEqual(outcomes,[true],trainer);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
    assert.equal(app.bridge.read(),saved);
    for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
  }
  assert.equal(teams.size,6);
});

const rootSave=JSON.stringify({stage:4,area:"root",wood:{arrived:true,open:true},roads:{active:-1,won:[0,1,2,3]}});

test("Oaklord signals Root Bind, restores HP to a guarding partner and accelerates at half HP",async()=>{
  for(const level of [18,19,20,21]){
    const app=world([{...starter,level}]);
    app.bridge.write(rootSave);
    const outcomes=open(app,"duel:oak"),arena=app.el("battleArena").dataset,strip=app.el("hollowBattlePulse");
    assert.match(strip.textContent,/Root Bind next turn/);
    const strikes=[],hp=()=>parseInt(app.el("playerHealthText").textContent,10);
    for(let turn=1;turn<45&&!outcomes.length;turn++){
      const bind=arena.rootState==="bind",phase=arena.rootPhase,before=hp();
      assert.equal(strip.hidden,false);
      assert.ok(strip.textContent.startsWith("Phase "+phase+"/2"));
      assert.equal(strip.textContent.includes("Guard to heal"),bind);
      await app.el(bind?"defendButton":app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
      if(bind){
        assert.match(app.el("battleLog").textContent,/Root Bind.*Timed Guard draws/);
        assert.ok(hp()>=before);
        strikes.push([turn,phase]);
      }
    }
    assert.deepEqual(strikes.slice(0,2),[[2,"1"],[6,"1"]]);
    const awakened=strikes.filter(([turn,phase])=>phase==="2");
    assert.ok(awakened.length>=2);
    assert.equal(awakened[1][0]-awakened[0][0],3);
    assert.deepEqual(outcomes,[true]);
    assert.equal(arena.rootState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
    app.bridge.write(JSON.stringify({stage:4,area:"wood",wood:{arrived:true,hollow:{water:true}},field:{cleared:[0,1,2,3]}}));
    open(app,"escape:4");
    assert.equal(arena.rootState,undefined);
    assert.equal(arena.rootPhase,undefined);
    assert.equal(strip.hidden,true);
  }
});

test("Oaklord drains unanswered binds and a landed piercing move cancels one strike on retry",async()=>{
  const app=world([{...starter,level:25}]);
  app.bridge.write(rootSave);
  const failure=open(app,"duel:oak");
  await app.el("attackButton").click();
  await app.el("elementalButton").click();
  assert.match(app.el("battleLog").textContent,/Root Bind.*Oaklord draws/);
  await fight(app);
  assert.deepEqual(failure,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.bridge.read(),rootSave);
  assert.ok(app.bridge.party("centre"));
  const retry=open(app,"duel:oak"),arena=app.el("battleArena").dataset;
  assert.equal(arena.rootState,"growing");
  assert.equal(arena.rootPhase,"1");
  let cut=0;
  for(let t=0;t<45&&!retry.length;t++){
    const bind=arena.rootState==="bind",before=app.el("playerHealthText").textContent;
    const move=bind?app.el("breakerButton").disabled?"defendButton":"breakerButton":"attackButton";
    await app.el(move).click();
    if(move==="breakerButton"&&!retry.length){
      cut++;
      assert.match(app.el("battleLog").textContent,/roots are severed/);
      assert.equal(before,app.el("playerHealthText").textContent);
      assert.equal(arena.rootState,"growing");
    }
  }
  assert.ok(cut>0);
  assert.deepEqual(retry,[true]);
});

test("Copper Heights opponents give story EXP without captures, road progress or ladder wins",async()=>{
  const teams=new Set();
  for(const [key,name,wins,cap] of [
    ["pax","Lineman Pax",1,44],["kite","Pilot Kite",1,45],["brix","Smith Brix",2,46],
    ["pip","Courier Pip",3,47],["ferravex","Ferravex",3,47],["sola","Conductor Sola",3,48]
  ]){
    const app=world([{...starter,level:24}]);
    const copper={trace:wins===3?2:0,clear:key==="sola"};
    const slot=JSON.stringify({stage:4,roads:{active:4,won:[0,1,2,3],beaten:[0,0,0,0,wins],copper}});
    app.bridge.write(slot);
    const id="copper:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.maxLevel,cap);
    if(key==="ferravex")assert.deepEqual([...plan.names],["Ferravex"]);
    else{
      assert.equal(plan.trainer,name);
      assert.equal(new Set(plan.names).size,3);
      teams.add(plan.names.join(" "));
    }
    const outcome=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(name));
    await fight(app);
    assert.deepEqual(outcome,[true],name);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
    for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
  }
  assert.equal(teams.size,5);
});

test("a lone Tideclaw can pass both Voltrix teams on Copper Heights",async()=>{
  for(const level of [23,24])for(const slot of [0,2]){
    const app=world([{...starter,level}]);
    const roads={active:4,won:[0,1,2,3],beaten:[0,0,0,0,slot]};
    app.bridge.write(JSON.stringify({stage:4,roads}));
    const id=slot?"route:4:2":"route:4";
    assert.ok(app.bridge.plan(id).names.includes("Voltrix"));
    const outcome=open(app,id);
    // Save Signal for Rift Breaker instead of using a resisted Aqua move.
    for(let t=0;t<25&&!outcome.length;t++){
      const move=app.el("breakerButton").disabled?"attackButton":"breakerButton";
      await app.el(move).click();
    }
    assert.deepEqual(outcome,[true],id+" at level "+level);
    await returnToWorld(app);
  }
});

function stormSlot(area){
  return JSON.stringify({stage:4,area,storm:{arrived:true,rods:["west","east"],power:true},
    roads:{active:-1,won:[0,1,2,3,4]},field:{cleared:[0,1,2,3,4]}});
}

test("Stormspire rivals field seven unique teams and leave the story slot, ladder and collection intact",async()=>{
  const teams=new Set();
  for(const [key,trainer,area,cap] of [
    ["nia","Gardener Nia","spire",46],["otto","Tram Guard Otto","spire",47],["lux","Beacon Keeper Lux","spire",48],
    ["din","Mechanic Din","grid",48],["tesla","Welder Tesla","grid",49],
    ["ren","Stargazer Ren","summit",49],["asha","Pilot Asha","summit",50]
  ]){
    const app=world([{...starter,level:25}]);
    app.bridge.write(stormSlot(area));
    const id="spire:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.maxLevel,cap);
    assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    const results=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fight(app);
    assert.deepEqual(results,[true],trainer);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
    assert.equal(app.bridge.read(),stormSlot(area));
    for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
  }
  assert.equal(teams.size,7);
});

test("Thundoraptor forecasts every dive, timed Guard grants Signal and a free hit, and the second phase accelerates",async()=>{
  for(const level of [23,24,25,26]){
    const app=world([{...starter,level}]);
    app.bridge.write(stormSlot("summit"));
    const outcomes=open(app,"duel:raptor"),arena=app.el("battleArena").dataset,strip=app.el("spireBattlePulse");
    const dives=[],value=id=>parseInt(app.el(id).textContent,10);
    let warned=false,openings=0;
    for(let turn=1;turn<=40&&!outcomes.length;turn++){
      const state=arena.spireState,phase=arena.spirePhase,hp=value("playerHealthText"),signal=value("playerSignalText");
      assert.equal(strip.hidden,false);
      assert.ok(strip.textContent.startsWith("Phase "+phase+"/2"));
      assert.equal(state==="dive",warned);
      warned=strip.textContent.includes("Sky Dive next turn");
      if(state==="dive"){
        dives.push([turn,phase]);
        assert.match(strip.textContent,/Guard to ground/);
        await app.el("defendButton").click();
        assert.match(app.el("battleLog").textContent,/Timed Guard grounds Sky Dive/);
        assert.equal(value("playerSignalText"),Math.min(100,signal+55));
        assert.equal(arena.spireState,"grounded");
        assert.match(strip.textContent,/Free strike \+50%/);
      }else{
        await app.el(app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
        if(state==="grounded"){
          openings++;
          assert.equal(hp,value("playerHealthText"));
          if(!outcomes.length)assert.match(app.el("battleLog").textContent,/Grounded! \+50% damage.*misses its strike/);
          assert.notEqual(arena.spireState,"grounded");
        }
      }
    }
    assert.deepEqual(dives.slice(0,2),[[2,"1"],[6,"1"]]);
    const late=dives.filter(([,phase])=>phase==="2");
    assert.ok(late.length>=1);
    assert.equal(dives.at(-1)[0]-dives.at(-2)[0],3);
    assert.equal(openings,dives.length);
    assert.deepEqual(outcomes,[true]);
    assert.equal(arena.spireState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.ok(app.bridge.party("centre"));
    app.bridge.write(stormSlot("spire"));
    const escape=open(app,"escape:5");
    assert.equal(arena.spirePhase,undefined);
    assert.equal(arena.spireState,undefined);
    assert.equal(strip.hidden,true);
    assert.match(app.el("battleLog").textContent,/Gearmantis/);
    await fight(app);
    assert.deepEqual(escape,[true]);
    await returnToWorld(app);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});

test("Ignoring Sky Dive gives no opening, losing leaves the checkpoint and retry resets the warning",async()=>{
  const app=world([{...starter,level:25}]);
  app.bridge.write(stormSlot("summit"));
  const outcome=open(app,"duel:raptor"),arena=app.el("battleArena").dataset;
  await app.el("attackButton").click();
  await app.el("elementalButton").click();
  assert.match(app.el("battleLog").textContent,/strikes with Sky Dive/);
  assert.equal(arena.spireState,"charging");
  await fight(app);
  assert.deepEqual(outcome,[false]);
  await returnToWorld(app);
  assert.equal(app.bridge.read(),stormSlot("summit"));
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.ok(app.bridge.party("centre"));
  open(app,"duel:raptor");
  assert.equal(arena.spirePhase,"1");
  assert.match(app.el("spireBattlePulse").textContent,/Sky Dive next turn/);
});

function spineSlot(wins,step){
  return JSON.stringify({stage:4,roads:{active:5,won:[0,1,2,3,4],beaten:[0,0,0,0,0,wins],aurora:{step}}});
}

async function fightWithBreaker(app,outcome){
  // A lone Tideclaw can use Rift Breaker against opponents that resist Aqua.
  for(let t=0;t<32&&!outcome.length;t++){
    await app.el(app.el("breakerButton").disabled?"attackButton":"breakerButton").click();
  }
}

test("Aurora Spine's five side teams and Masked Seeker give EXP without granting captures, ladder wins or road progress",async()=>{
  const teams=new Set();
  for(const [key,trainer,wins,step,cap] of [
    ["fen","Scout Fen",0,0,49],["mari","Medic Mari",1,2,50],["kit","Sledder Kito",2,4,51],
    ["orin","Climber Orin",3,5,52],["vale","Archivist Vale",4,6,53],["mask","Masked Seeker",4,7,54]
  ]){
    const app=world([{...starter,level:30}]),slot=spineSlot(wins,step);
    app.bridge.write(slot);
    const id="aurora:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.maxLevel,cap);
    assert.equal(new Set(plan.names).size,3);
    if(key==="mask")assert.deepEqual([...plan.names],["Prismwing","Gearmantis","Stormvex"]);
    teams.add(plan.names.join(" "));
    const outcome=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fightWithBreaker(app,outcome);
    assert.deepEqual(outcome,[true],trainer);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
    for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
  }
  assert.equal(teams.size,6);
});

test("a lone Tideclaw can pass all five Aurora Spine gates and retry a lost transmission battle",async()=>{
  for(const [wins,step] of [1,4,5,6,9].entries()){
    const app=world([{...starter,level:30}]);
    app.bridge.write(spineSlot(wins,step));
    const id=wins?"route:5:"+wins:"route:5",outcome=open(app,id);
    await fightWithBreaker(app,outcome);
    assert.deepEqual(outcome,[true],id);
  }
  const app=world([{...starter,level:29}]);
  app.bridge.write(spineSlot(4,7));
  const first=open(app,"aurora:mask");
  await fight(app,true);
  assert.deepEqual(first,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.bridge.read(),spineSlot(4,7));
  app.bridge.party("centre");
  const retry=open(app,"aurora:mask");
  await fightWithBreaker(app,retry);
  assert.deepEqual(retry,[true]);
  await returnToWorld(app);
  app.bridge.write(spineSlot(4,8));
  assert.equal(app.bridge.battle("aurora:mask",()=>assert.fail("already defeated")),false);
});

function frostRandom(seed){
  return ()=>{seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296}
}
const frostSlot = (area,overrides={})=>JSON.stringify({stage:4,area,ice:{arrived:true,met:true,bells:["westBell","eastBell","midBell"],bridge:true,...overrides},roads:{active:-1,won:[0,1,2,3,4,5]}});
test('Frostlock encounters check locations, chimes and the bridge',()=>{
 const app=world();
 for(const [id,area,bad] of [['frost:liv','pass',{}],['frost:bo','pass',{}],['frost:jem','glacier',{bells:['midBell','midBell','eastBell']}],['frost:nellie','icefall',{met:false}],['frost:sion','icefall',{met:false}],['frost:inga','icefall',{met:false}],['duel:titan','icevault',{bridge:false}]]){
   for(const slot of [frostSlot('spire'),frostSlot(area,{arrived:false}),...(Object.keys(bad).length?[frostSlot(area,bad)]:[])]){
    app.bridge.write(slot);assert.equal(app.bridge.battle(id,()=>{}),false);assert.equal(app.bridge.paused,false)
   }
   assert.ok(app.bridge.plan(id))
 }
 for(const id of ['frost:boss','frost:iona','frost:liv:1','frost:','frost:Sol'])assert.equal(app.bridge.plan(id),null)
});
test('all six Frostlock rivals grant solo Tideclaw EXP without captures or progress edits',async()=>{
 for(const [id,area] of [['frost:liv','pass'],['frost:bo','pass'],['frost:jem','glacier'],['frost:nellie','icefall'],['frost:sion','icefall'],['frost:inga','icefall']]){
   const app=world([{...starter,level:30}]);
   assert.equal(new Set(app.bridge.plan(id).names).size,3)
   app.bridge.write(frostSlot(area));
   const result=open(app,id);
   for(let i=0;i<35&&!result.length;i++)await app.el(app.el('breakerButton').disabled?'attackButton':'breakerButton').click();
   assert.deepEqual(result,[true]);
   assert.ok(Number(metrics(app)['Squad EXP'])>0);
   await returnToWorld(app);
   assert.equal(collection(app).length,1);
   assert.equal(app.bridge.read(),frostSlot(area));
 }
});
test('Frosttitan resets for retry and rematch, forecasts Whiteout and rewards timed Guard',async()=>{
 for(const level of [27,28,29,30,31])for(const seed of [0,1,2]){
   const app=world([{...starter,level}],{random:seed?frostRandom(seed):()=>.6});
   app.bridge.write(frostSlot('icevault'));
   const state=app.el('battleArena').dataset,pulse=app.el('frostBattlePulse');
   if(level===28&&!seed){
    const loss=open(app,'duel:titan');await fight(app);
    assert.deepEqual(loss,[false]);assert.equal(state.frostState,'settled');await returnToWorld(app);
    assert.equal(state.frostState,undefined);assert.equal(pulse.hidden,true);
    assert.ok(app.bridge.party('centre'));
   }
   for(let round=0;round<(seed?1:2);round++){
    const result=open(app,'duel:titan');
    let warned=false,guards=0,phase=1;
    assert.equal(state.frostPhase,'1');assert.match(pulse.textContent,/Whiteout next turn/);
    for(let i=1;i<=32&&!result.length;i++){
      assert.equal(state.frostState==='whiteout',warned);
      assert.ok(Number(state.frostPhase)>=phase);phase=Number(state.frostPhase);
      warned=pulse.textContent.includes('Whiteout next turn');
      if(state.frostState==='whiteout'){
       guards++;await app.el('defendButton').click();
       assert.match(app.el('battleLog').textContent,/Timed Guard catches an ice shard/);
       assert.equal(state.frostState,'thaw')
      }else await app.el(app.el('elementalButton').disabled?'attackButton':'elementalButton').click()
    }
    assert.ok(guards>=1);assert.equal(phase,2); assert.deepEqual(result,[true]);
    assert.equal(state.frostState,'settled');
    assert.ok(Number(metrics(app)['Squad EXP'])>0);await returnToWorld(app);assert.ok(app.bridge.party('centre'));
    assert.equal(app.bridge.read(),frostSlot('icevault'));assert.equal(collection(app).length,1)
   }
 }
});

test("a solo Tideclaw can beat all ten Cloudwalk trainers and gain EXP without captures or ladder changes", async()=>{
  const teams=new Set(), trainers=new Set();
  const side=[
    ["tavi","Courier Tavi"],["zee","Glider Zee"],["orris","Observer Orris"],
    ["veda","Engineer Veda"],["bryn","Captain Bryn"]
  ];
  for(const [wins,step] of [1,3,4,6,8].entries()){
    const [key,trainer]=side[wins];
    for(const id of ["cloud:"+key,wins?"route:6:"+wins:"route:6"]){
      const app=world([{...starter,level:35}]);
      const slot=JSON.stringify({stage:4,roads:{active:6,won:[0,1,2,3,4,5],beaten:[0,0,0,0,0,0,wins],cloud:{step}}});
      app.bridge.write(slot);
      const plan=app.bridge.plan(id);
      assert.equal(plan.maxLevel,id.startsWith("cloud:")?55+wins:26);
      if(id.startsWith("cloud:"))assert.equal(plan.trainer,trainer);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      trainers.add(plan.trainer);
      teams.add(plan.names.join(" "));
      const outcome=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,outcome);
      assert.deepEqual(outcome,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),slot);
      const saved=collection(app);
      assert.deepEqual(saved.map(m=>m.barcode),[starter.barcode]);
      assert.ok(saved[0].level>35||saved[0].xp>starter.xp,id);
      for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
    }
  }
  assert.equal(teams.size,10);
  assert.equal(trainers.size,10);
});

test("older Cloudwalk saves allow retries and rematches before investigating The Missing Flight",async()=>{
  const app=world([{...starter,level:35}]);
  const save=JSON.stringify({stage:4,roads:{active:6,won:[0,1,2,3,4,5,6]}});
  app.bridge.write(save);
  for(const id of ["cloud:","cloud:bryn:1","cloud:Bryn","route:6:5"])assert.equal(app.bridge.plan(id),null);
  const loss=open(app,"cloud:bryn");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.bridge.read(),save);
  for(const id of ["cloud:bryn","cloud:bryn","route:6:4"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

const skySlot=(area,overrides={})=>JSON.stringify({stage:4,area,wind:{arrived:true,met:true,mills:["westMill","eastMill"],best:[4,5,7],flight:{step:4},...overrides},roads:{active:-1,won:[0,1,2,3,4,5,6]}});
const skyRivals=[
  ["nia","Postie Nia","reach"],["sol","Kite Maker Sol","reach"],["reed","Pilot Reed","reach"],
  ["ora","Glider Ora","aerie"],["finn","Navigator Finn","aerie"],["bea","Engineer Bea","aerie"],
  ["lark","Scout Lark","eye"],["vale","Captain Vale","eye"]
];
test("Skyreach encounters check location, turbines and course records, with a clue gate only for Tempestalon",()=>{
  const app=world();
  for(const [id,area] of [...skyRivals.map(([key,,area])=>["sky:"+key,area]),["duel:windSpar","reach"],["duel:tempest","eye"]]){
    const bad=[skySlot("pass"),skySlot(area,{arrived:false})];
    if(area!=="reach")bad.push(skySlot(area,{mills:["westMill","westMill"]}));
    if(area==="eye")for(const best of [[4,5,6],[4,4,7],[3,5,7],[6,8,9]])bad.push(skySlot(area,{best}));
    if(id==="duel:tempest")bad.push(skySlot(area,{flight:{step:3}}));
    for(const slot of bad){
      app.bridge.write(slot);
      assert.equal(app.bridge.battle(id,()=>{}),false,id);
      assert.equal(app.bridge.paused,false);
    }
  }
  for(const id of ["sky:","sky:nia:1","sky:Nia","sky:tempest"])assert.equal(app.bridge.plan(id),null);
  for(const overrides of [{flight:undefined},{flight:{step:1,legacy:true}},{flight:{step:2},won:true}]){
    const saved=world();
    saved.bridge.write(skySlot("eye",overrides));
    open(saved,"duel:tempest");
  }
});
test("all eight Skyreach rivals have distinct teams and award solo Tideclaw EXP without captures or ladder edits",async()=>{
  const teams=new Set();
  for(const [key,trainer,area] of skyRivals){
    const app=world([{...starter,level:36}]);
    const slot=skySlot(area,{flight:{step:0}});
    const id="sky:"+key,plan=app.bridge.plan(id);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.names.length,3);
    assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    app.bridge.write(slot);
    const result=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    const saved=collection(app);
    assert.deepEqual(saved.map(m=>m.barcode),[starter.barcode]);
    assert.ok(saved[0].level>36||saved[0].xp>starter.xp,id);
    for(const ladder of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[ladder]||0,0);
  }
  assert.equal(teams.size,skyRivals.length);
});
test("Tempestalon retries start clear, twin dives need two Guards and the calm eye spends exactly the forecast bonus",async()=>{
  const app=world([{...starter,level:25}]),slot=skySlot("eye");
  app.bridge.write(slot);
  const state=app.el("battleArena").dataset,pulse=app.el("tempestBattlePulse"),log=app.el("battleLog");
  const loss=open(app,"duel:tempest");
  await fight(app);
  assert.deepEqual(loss,[false]);
  assert.equal(state.tempestState,"settled");
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(state.tempestPhase,undefined);
  assert.equal(state.tempestState,undefined);
  assert.equal(pulse.hidden,true);
  for(let round=0;round<2;round++){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,"duel:tempest");
    assert.equal(state.tempestPhase,"1");
    assert.equal(state.tempestState,"tailwind");
    assert.match(pulse.textContent,/Hit for a gust/);
    let gusts=0,twin=false;
    for(let i=0;i<30&&!result.length;i++){
      if(state.tempestState==="tailwind"){
        await app.el("attackButton").click();
        assert.match(log.textContent,/catch a gust/);
        gusts=1;
        if(!result.length)assert.equal(state.tempestState,"dive");
      }else if(state.tempestState==="dive"){
        const twice=pulse.textContent.includes("Guard twice");
        if(twice){twin=true;assert.equal(state.tempestPhase,"2")}
        assert.ok(pulse.textContent.includes("Gusts "+gusts));
        await app.el("defendButton").click();
        assert.match(log.textContent,/Timed Guard catches a gust/);
        gusts++;
        assert.equal(state.tempestState,twice?"dive":"eye");
      }else{
        assert.equal(state.tempestState,"eye");
        const hp=app.el("playerHealthText").textContent;
        const bonus=pulse.textContent.match(/Free hit (\+\d+ damage)/);
        assert.ok(bonus);
        await app.el("attackButton").click();
        assert.ok(log.textContent.includes("Released "+gusts+" gusts for "+bonus[1]));
        assert.equal(app.el("playerHealthText").textContent,hp);
      }
    }
    assert.ok(twin);
    assert.deepEqual(result,[true]);
    assert.equal(state.tempestState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(pulse.hidden,true);
    assert.equal(app.bridge.read(),slot);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});
test("unused Tempestalon gusts expire after one calm eye",async()=>{
  const app=world([{...starter,level:25}]);
  app.bridge.write(skySlot("eye"));
  open(app,"duel:tempest");
  await app.el("attackButton").click();
  await app.el("defendButton").click();
  assert.match(app.el("tempestBattlePulse").textContent,/Free hit \+/);
  await app.el("defendButton").click();
  await app.el("defendButton").click();
  assert.match(app.el("tempestBattlePulse").textContent,/Guard now · Gusts 0/);
});
test("a solo Tideclaw can follow Tempestalon's forecast across levels and initiative rolls",async()=>{
  for(const level of [18,50,63,77])for(const seed of [1,2]){
    const app=world([{...starter,level}],{random:frostRandom(seed)});
    app.bridge.write(skySlot("eye"));
    const result=open(app,"duel:tempest");
    for(let i=0;i<30&&!result.length;i++){
      const dive=app.el("battleArena").dataset.tempestState==="dive";
      await app.el(dive?"defendButton":app.el("elementalButton").disabled?"attackButton":"elementalButton").click();
    }
    assert.deepEqual(result,[true]);
  }
});
test("Phase Shield absorbs a Tempestalon dive without cancelling a timed Guard or skipping the forecast",async()=>{
  const app=world([{...starter,level:25}]);
  app.bridge.write(skySlot("eye"));
  open(app,"duel:tempest");
  const state=app.el("battleArena").dataset,pulse=app.el("tempestBattlePulse"),panel=app.el("overloadPanel");
  for(let i=0;i<15;i++){
    if(state.tempestState==="dive"&&app.el("overloadValue").textContent==="Ready")break;
    await app.el(state.tempestState==="dive"?"defendButton":"attackButton").click();
  }
  assert.equal(state.tempestState,"dive");
  const cue=pulse.textContent,hp=app.el("playerHealthText").textContent;
  await panel.listeners.click[0]({target:{closest:()=>({dataset:{overload:"firewall"}})},currentTarget:panel});
  assert.match(app.el("battleLog").textContent,/Phase Shield/);
  assert.equal(pulse.textContent,cue);
  await app.el("defendButton").click();
  assert.match(app.el("battleLog").textContent,/Timed Guard catches a gust! Phase Shield blocked/);
  assert.equal(app.el("playerHealthText").textContent,hp);
});

test("Foundry Run keeps its six seeded rivals and adds six independent crews with solo EXP",async()=>{
  const crews=[
    ["ada","Spotter Ada"],["hugo","Stoker Hugo"],["mei","Welder Mei"],
    ["kit","Courier Kita"],["otto","Driver Otto"],["tess","Inspector Tess"]
  ];
  const teams=new Set(),trainers=new Set();
  const app=world([{...starter,level:63}]);
  for(const [wins,step] of [1,2,4,5,7,8].entries()){
    const [key,name]=crews[wins];
    const save=JSON.stringify({stage:4,roads:{active:7,won:[0,1,2,3,4,5,6],beaten:[0,0,0,0,0,0,0,wins],foundry:{step}}});
    app.bridge.write(save);
    for(const id of ["foundry:"+key,wins?"route:7:"+wins:"route:7"]){
      const before=collection(app)[0],plan=app.bridge.plan(id);
      assert.equal(plan.maxLevel,id.startsWith("foundry:")?63+wins:27);
      if(id.startsWith("foundry:"))assert.equal(plan.trainer,name);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      teams.add(plan.names.join(" "));trainers.add(plan.trainer);
      assert.ok(app.bridge.party("centre"));
      const outcome=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,outcome);
      assert.deepEqual(outcome,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),save);
      const saved=collection(app);
      assert.deepEqual(saved.map(m=>m.barcode),[starter.barcode]);
      assert.ok(saved[0].level>before.level||saved[0].xp>before.xp,id);
    }
  }
  assert.equal(teams.size,12);assert.equal(trainers.size,12);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Foundry Run practice, loss and rematches preserve an older Ironveil crossing",async()=>{
  const app=world([{...starter,level:42}]);
  const save=JSON.stringify({stage:4,roads:{active:7,won:[0,1,2,3,4,5,6,7]}});
  app.bridge.write(save);
  for(const id of ["foundry:","foundry:Ada","foundry:otto:1","foundry:unknown","route:7:6"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage),practice=[];
  assert.equal(app.bridge.practice("foundry:ada",won=>practice.push(won)),true);
  await fightWithBreaker(app,practice);
  assert.deepEqual(practice,[true]);
  await returnToWorld(app);assert.deepEqual(Array.from(app.storage),before);
  const loss=open(app,"foundry:tess");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const id of ["foundry:tess","foundry:tess","route:7:5"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

const railSlot=(area="foundry",overrides={})=>JSON.stringify({
  stage:4,area,roads:{active:-1,won:[0,1,2,3,4,5,6,7]},
  iron:{arrived:true,met:true,wheels:["westWheel","eastWheel"],best:[2,3,5],rescue:{step:4},...overrides}
});
test("eight Ironveil and railway rivals use distinct three-member squads, award EXP and leave the carriage and collection intact",async()=>{
  const teams=new Set(),rivals=[
    ["wren","Timekeeper Wren","iron",68],["ivo","Driver Ivo","iron",68],["pia","Fitter Pia","iron",69],
    ["orin","Miner Orin","tunnels",69],["jin","Signalman Jin","tunnels",70],["rosa","Guard Rosa","tunnels",70],
    ["zed","Caster Zed","foundry",71],["uma","Foreman Uma","foundry",71]
  ];
  for(const [key,name,area,level] of rivals){
    const app=world([{...starter,level}]);
    const slot=railSlot(area,{rescue:{step:0}}),id="rail:"+key;
    app.bridge.write(slot);
    const plan=app.bridge.plan(id);
    assert.equal(plan.trainer,name);
    assert.equal(plan.maxLevel,level);
    assert.equal(plan.names.length,3);
    assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    const result=open(app,id);
    assert.equal(app.el("battleArena").dataset.archonState,undefined);
    assert.ok(app.el("battleLog").textContent.includes(name));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    const saved=collection(app);
    assert.deepEqual(saved.map(m=>m.barcode),[starter.barcode]);
    assert.ok(saved[0].level>level||saved[0].xp>starter.xp);
    for(const key of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[key]||0,0);
  }
  assert.equal(teams.size,8);
});

test("Steelarchon advertises each phase, rewards piercing and three timed Guards and resets after a loss or rematch",async()=>{
  const app=world([{...starter,level:68}]),slot=railSlot();
  const state=app.el("battleArena").dataset,pulse=app.el("archonBattlePulse"),log=app.el("battleLog");
  const hp=()=>parseInt(app.el("playerHealthText").textContent,10);
  app.bridge.write(slot);
  const loss=open(app,"duel:archon");
  for(let i=0;i<35&&!loss.length;i++)await app.el("attackButton").click();
  assert.deepEqual(loss,[false]);
  assert.equal(state.archonState,"settled");
  await returnToWorld(app);
  assert.equal(pulse.hidden,true);
  assert.equal(state.archonPhase,undefined);
  assert.equal(state.archonState,undefined);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(let round=0;round<2;round++){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,"duel:archon");
    assert.equal(app.bridge.plan("duel:archon").maxLevel,72);
    assert.equal(state.archonState,"brace");
    assert.equal(state.archonPhase,"1");
    let cables=0,pierced=false;
    const phases=new Set();
    for(let i=0;i<30&&!result.length;i++){
      phases.add(state.archonPhase);
      const cue=pulse.textContent,health=hp();
      if(state.archonState==="brace"){
        assert.match(cue,/Piercing hits/);
        const ready=!app.el("breakerButton").disabled;
        await app.el(ready?"breakerButton":"attackButton").click();
        if(ready){assert.match(log.textContent,/Pierced the brace/);pierced=true}
        if(!result.length)assert.equal(state.archonState,"dominion");
      }else if(state.archonState==="dominion"){
        assert.ok(cue.includes("Guard now · "+cables+"/3"));
        await app.el("defendButton").click();
        if(cables<3){
          cables++;
          assert.ok(log.textContent.includes("secured cable "+cables+"/3"));
          assert.ok(hp()>health);
        }else assert.doesNotMatch(log.textContent,/secured cable/);
        assert.equal(state.archonState,"lift");
      }else{
        assert.equal(state.archonState,"lift");
        const bonus=cue.match(/Free strike (\+\d+ damage)/);
        assert.ok(bonus);
        await app.el("attackButton").click();
        assert.ok(log.textContent.includes("Lift assist! "+bonus[1]));
        if(!result.length){
          assert.equal(hp(),health);
          assert.equal(state.archonState,state.archonPhase==="3"?"dominion":"brace");
        }
      }
    }
    assert.deepEqual([...phases],["1","2","3"]);
    assert.ok(pierced);assert.equal(cables,3);
    assert.deepEqual(result,[true]);
    assert.equal(state.archonState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});

test("a Phase Shield preserves Steelarchon’s telegraph and still secures the guarded cable",async()=>{
  const app=world([{...starter,level:68}]);
  app.bridge.write(railSlot("foundry",{rescue:undefined}));
  open(app,"duel:archon");
  const state=app.el("battleArena").dataset,pulse=app.el("archonBattlePulse"),panel=app.el("overloadPanel");
  for(let i=0;i<12;i++){
    if(state.archonState==="dominion"&&app.el("overloadValue").textContent==="Ready")break;
    await app.el(state.archonState==="dominion"?"defendButton":"attackButton").click();
  }
  const cue=pulse.textContent;
  assert.match(cue,/Guard now · 2\/3/);
  await panel.listeners.click[0]({target:{closest:()=>({dataset:{overload:"firewall"}})},currentTarget:panel});
  assert.equal(pulse.textContent,cue);
  await app.el("defendButton").click();
  assert.match(app.el("battleLog").textContent,/secured cable 3\/3.*Phase Shield blocked/);
  assert.equal(state.archonState,"lift");
});

test("a solo Tideclaw can lower the carriage using only the indicated Guards and a basic attack",async()=>{
  for(const level of [40,43,72,90])for(const seed of [1,2]){
    const app=world([{...starter,level}],{random:frostRandom(seed)});
    app.bridge.write(railSlot());
    const result=open(app,"duel:archon");
    for(let i=0;i<30&&!result.length;i++){
      await app.el(app.el("battleArena").dataset.archonState==="dominion"?"defendButton":"attackButton").click();
    }
    assert.deepEqual(result,[true]);
  }
});

test("Lantern Marsh keeps all seven checkpoints and grants solo EXP for seven optional rival squads without captures",async()=>{
  const trainers=["Lamplighter Lumi","Weaver Nell","Frogwatcher Finn","Keeper Bea","Glazier Luz","Bellringer Taro","Warden Maia"];
  const app=world([{...starter,level:72}]),squads=new Set(),names=new Set();
  for(const [wins,step] of [1,2,4,5,6,7,8].entries()){
    const key=trainers[wins].split(" ")[1].toLowerCase();
    const save=JSON.stringify({stage:4,roads:{active:8,won:[0,1,2,3,4,5,6,7],beaten:[0,0,0,0,0,0,0,0,wins],marsh:{step,glow:step===8?'blue':null}}});
    app.bridge.write(save);
    for(const id of ["marsh:"+key,wins?"route:8:"+wins:"route:8"]){
      const before=collection(app)[0],plan=app.bridge.plan(id),optional=id.startsWith("marsh:");
      assert.equal(plan.maxLevel,optional?72+wins:28);
      if(optional)assert.equal(plan.trainer,trainers[wins]);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      squads.add(plan.names.join(" "));names.add(plan.trainer);
      assert.ok(app.bridge.party("centre"));
      const result=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,result);
      assert.deepEqual(result,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),save);
      const after=collection(app);
      assert.deepEqual(after.map(m=>m.barcode),[starter.barcode]);
      assert.ok(after[0].level>before.level||after[0].xp>before.xp,id);
    }
  }
  assert.equal(squads.size,14);assert.equal(names.size,14);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Lantern Marsh preserves old crossings through practice, loss, retry and rematch",async()=>{
  const app=world([{...starter,level:50}]);
  const save=JSON.stringify({stage:4,roads:{active:8,won:[0,1,2,3,4,5,6,7,8]}});
  app.bridge.write(save);
  for(const id of ["marsh:","marsh:Lumi","marsh:taro:1","marsh:unknown","route:8:7"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage),practice=[];
  assert.equal(app.bridge.practice("marsh:lumi",won=>practice.push(won)),true);
  await fightWithBreaker(app,practice);
  assert.deepEqual(practice,[true]);
  await returnToWorld(app);assert.deepEqual(Array.from(app.storage),before);
  const loss=open(app,"marsh:maia");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const id of ["marsh:maia","marsh:maia","route:8:6"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

const fenSlot=(area="sanctum",extras={})=>JSON.stringify({
  stage:4,area,roads:{active:-1,won:[0,1,2,3,4,5,6,7,8],marsh:{step:8,glow:"gold"}},
  fen:{arrived:true,met:true,bells:["westCap","eastCap"],best:[2,3,6],...extras}
});

test("Glassfen's twelve three-member rivals pay EXP without changing the sanctuary, collection or ladder",async()=>{
  const trainers=["Boatwright Paz","Gardener Lio","Diver Yara","Reed Piper Renn","Keeper Kiri",
    "Surveyor Teo","Diver Marn","Lensmaker Jess","Archivist Orin","Sentry Vael","Miner Nell","Keeper Iris"];
  const teams=new Set();
  for(const [n,trainer] of trainers.entries()){
    const level=49,app=world([{...starter,level}]);
    const id="fen:"+trainer.split(" ").at(-1).toLowerCase(),plan=app.bridge.plan(id);
    const save=fenSlot(n<5?"fen":n<9?"ruins":"sanctum",{heart:{rivals:["paz"],found:[0],used:1}});
    app.bridge.write(save);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.maxLevel,78+Math.floor(n/2));
    assert.equal(plan.level,level);
    assert.equal(plan.names.length,3);
    assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    const result=open(app,id);
    assert.equal(app.el("battleArena").dataset.fenPhase,undefined);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);assert.equal(app.bridge.read(),save);
    const saved=collection(app);
    assert.deepEqual(saved.map(m=>m.barcode),[starter.barcode]);
    assert.ok(saved[0].level>level||saved[0].xp>starter.xp);
    for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
  }
  assert.equal(teams.size,12);
});

test("Scorpionyx echoes unguarded stings, allows piercing interrupts and spends each petal once",async()=>{
  const app=world([{...starter,level:50}]),save=fenSlot();
  const state=app.el("battleArena").dataset,pulse=app.el("fenBattlePulse"),log=app.el("battleLog");
  const hp=()=>parseInt(app.el("playerHealthText").textContent,10);
  app.bridge.write(save);
  const loss=open(app,"duel:scorpionyx");
  let echoed=false;
  for(let i=0;i<30&&!loss.length;i++){
    if(pulse.textContent.includes("Double sting")){
      await app.el("attackButton").click();
      assert.match(pulse.textContent,/Echo sting · Guard now/);echoed=true;
    }else{
      if(state.fenState==="bloom")assert.match(pulse.textContent,/Free strike/);
      await app.el("attackButton").click();
    }
  }
  assert.ok(echoed);assert.deepEqual(loss,[false]);
  assert.equal(state.fenState,"settled");
  await returnToWorld(app);
  assert.equal(pulse.hidden,true);assert.equal(state.fenPhase,undefined);
  assert.equal(state.fenState,undefined);assert.equal(collection(app)[0].xp,starter.xp);
  for(let round=0;round<2;round++){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,"duel:scorpionyx");
    assert.equal(app.bridge.plan("duel:scorpionyx").level,50);
    assert.equal(state.fenState,"claw");
    const phases=new Set();let petals=0,pierced=0;
    for(let i=0;i<30&&!result.length;i++){
      const hpBefore=hp();
      phases.add(state.fenPhase);
      if(state.fenState==="claw"){
        const ready=!app.el("breakerButton").disabled;
        assert.match(pulse.textContent,ready?/Pierce/:/Build Signal/);
        await app.el(ready?"breakerButton":"attackButton").click();
        if(ready){assert.equal(hp(),hpBefore);assert.match(log.textContent,/Pierced the glass claw/);pierced++}
        assert.equal(state.fenState,"sting");
      }else if(state.fenState==="sting"){
        assert.match(pulse.textContent,/Guard now/);
        await app.el("defendButton").click();
        assert.match(log.textContent,/freed a petal/);petals++;
        assert.equal(state.fenState,"bloom");
      }else{
        assert.equal(state.fenState,"bloom");assert.equal(petals,1);
        assert.match(pulse.textContent,/Strike to recover HP/);
        await app.el("attackButton").click();
        assert.equal(log.textContent.match(/Petal burst/g)?.length,1);
        assert.ok(hp()>hpBefore);petals--;
        if(!result.length)assert.equal(state.fenState,state.fenPhase==="3"?"sting":"claw");
      }
    }
    assert.deepEqual([...phases],["1","2","3"]);assert.ok(pierced>0);
    assert.deepEqual(result,[true]);assert.ok(Number(metrics(app)["Squad EXP"])>0);
    assert.equal(state.fenState,"settled");
    await returnToWorld(app);assert.equal(app.bridge.read(),save);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});

test("Scorpionyx keeps its cue through a Seeker command and a shielded Guard still frees exactly one petal",async()=>{
  const app=world([{...starter,level:50}]);
  app.bridge.write(fenSlot());open(app,"duel:scorpionyx");
  const state=app.el("battleArena").dataset,pulse=app.el("fenBattlePulse"),panel=app.el("overloadPanel");
  for(let i=0;i<14;i++){
    if(state.fenState==="sting"&&app.el("overloadValue").textContent==="Ready")break;
    await app.el(state.fenState==="sting"?"defendButton":"attackButton").click();
  }
  const cue=pulse.textContent;
  assert.match(cue,/Guard now/);
  await panel.listeners.click[0]({target:{closest:()=>({dataset:{overload:"firewall"}})},currentTarget:panel});
  assert.equal(pulse.textContent,cue);
  await app.el("defendButton").click();
  assert.match(app.el("battleLog").textContent,/freed a petal.*Phase Shield blocked/);
  assert.equal(state.fenState,"bloom");
  await app.el("defendButton").click();
  assert.doesNotMatch(app.el("battleLog").textContent,/freed a petal/);
  await app.el("attackButton").click();
  assert.doesNotMatch(app.el("battleLog").textContent,/Petal burst/);
});

test("Scorpionyx stays at level 50 for every lead and timed Guard can bridge a small level gap",async()=>{
  for(const level of [15,47,50,84,100])for(const seed of [1,2]){
    const app=world([{...starter,level}],{random:frostRandom(seed)});
    app.bridge.write(fenSlot());
    const result=open(app,"duel:scorpionyx");
    assert.match(app.el("enemyBattleMonster").children.find(c=>c.id==="p").textContent,/Scorpionyx.*Level 50$/);
    for(let i=0;i<32&&!result.length;i++){
      await app.el(app.el("battleArena").dataset.fenState==="sting"?"defendButton":"attackButton").click();
    }
    assert.deepEqual(result,[level!==15],"Level "+level+" seed "+seed);
    if(level===15)assert.equal(collection(app)[0].xp,starter.xp);
  }
});

test("a Glassfen preview never spends HP, writes the seed choice or pays arena rewards",async()=>{
  const app=world([{...starter,level:80}]),save=fenSlot("fen",{won:true,seed:true,plant:"wood"});
  app.bridge.write(save);
  const before=Array.from(app.storage);
  for(const id of ["fen:","fen:iris:extra","fen:scorpionyx","fen:Iris"])assert.equal(app.bridge.plan(id),null);
  for(const id of ["fen:iris","duel:scorpionyx"]){
    assert.equal(app.bridge.battle(id,()=>assert.fail("wrong area")),false);
    const result=[];
    assert.ok(app.bridge.practice(id,won=>result.push(won)));
    for(let turn=0;turn<35&&!result.length;turn++){
      const state=app.el("battleArena").dataset.fenState;
      const move=state==="sting"?"defendButton":app.el("breakerButton").disabled?"attackButton":"breakerButton";
      await app.el(move).click();
    }
    assert.deepEqual(result,[true]);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
});

test("Beacon Strait pays solo EXP for all fifteen squads without granting items, captures or ladder wins",async()=>{
  const trainers=["Purser Ada","Diver Keel","Rigger Faye","Lookout Will","Skipper Pia","Keeper Hugo","Pilot Sera","Ferryman Otto"];
  const app=world([{...starter,level:55}]),squads=new Set(),names=new Set();
  const inventory=app.read("monsterInventory");
  for(const [wins,step] of [1,2,4,5,6,7,9,9].entries()){
    const won=[0,1,2,3,4,5,6,7,8];
    if(wins===7)won.push(9);
    const save=JSON.stringify({stage:4,roads:{active:9,won,beaten:[0,0,0,0,0,0,0,0,0,wins],strait:{step,beam:step===9?"blue":null}}});
    app.bridge.write(save);
    const ids=["strait:"+trainers[wins].split(" ")[1].toLowerCase()];
    if(wins<7)ids.push(wins?"route:9:"+wins:"route:9");
    for(const id of ids){
      const before=collection(app)[0],plan=app.bridge.plan(id),optional=id.startsWith("strait:");
      assert.equal(plan.maxLevel,optional?84+wins:29);
      if(optional)assert.equal(plan.trainer,trainers[wins]);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      squads.add(plan.names.join(" "));names.add(plan.trainer);
      assert.ok(app.bridge.party("centre"));
      const result=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,result);
      assert.deepEqual(result,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),save);
      const after=collection(app);
      assert.deepEqual(after.map(m=>m.barcode),[starter.barcode]);
      assert.ok(after[0].level>before.level||after[0].xp>before.xp,id);
    }
  }
  assert.equal(squads.size,15);assert.equal(names.size,15);
  assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Beacon Strait keeps legacy crossings through practice, loss, retry and rematch",async()=>{
  const app=world([{...starter,level:56}]);
  const save=JSON.stringify({stage:4,roads:{active:9,won:[0,1,2,3,4,5,6,7,8,9]}});
  app.bridge.write(save);
  for(const id of ["strait:","strait:Ada","strait:otto:1","strait:unknown","route:9:7"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage),practice=[];
  assert.equal(app.bridge.practice("strait:ada",won=>practice.push(won)),true);
  await fightWithBreaker(app,practice);
  assert.deepEqual(practice,[true]);
  await returnToWorld(app);assert.deepEqual(Array.from(app.storage),before);
  const loss=open(app,"strait:otto");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const id of ["strait:otto","strait:otto","route:9:6"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

const portSlot=(area="beacon",extras={})=>JSON.stringify({
  stage:4,area,roads:{active:-1,won:[0,1,2,3,4,5,6,7,8,9]},
  dusk:{arrived:true,met:true,clock:true,west:true,east:true,gears:2,...extras}
});

test("Duskport's ten rival squads earn EXP without advancing the ferry, ladder or collection",async()=>{
  const trainers=["Shipwright Bea","Diver Cato","Sailor Dell","Baker Mae","Lookout Nico","Pilot Orin",
    "Keeper Reva","Fitter Gus","Purser Lark","Captain Ves"];
  const teams=new Set();
  for(const [i,trainer] of trainers.entries()){
    const level=55,app=world([{...starter,level}]);
    const id="port:"+trainer.split(" ")[1].toLowerCase(),plan=app.bridge.plan(id);
    const save=portSlot(i<6?"dusk":i<8?"clockworks":"nightferry",{won:i>=8,lit:i>=8});
    app.bridge.write(save);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.maxLevel,85+i);
    assert.equal(plan.level,level);
    assert.equal(plan.names.length,3);
    assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    const inventory=app.read("monsterInventory");
    const result=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.equal(app.el("battleArena").dataset.portPhase,undefined);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
    const saved=collection(app);
    assert.deepEqual(saved.map(m=>m.barcode),[starter.barcode]);
    assert.ok(saved[0].level>level||saved[0].xp>starter.xp);
    assert.deepEqual(app.read("monsterInventory"),inventory);
    for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
  }
  assert.equal(teams.size,10);
});

test("Duskport Riptalon repeats unblocked dives at high tide and rewards a timed Guard with one free counter",async()=>{
  const app=world([{...starter,level:56}]),save=portSlot(),state=app.el("battleArena").dataset;
  const pulse=app.el("portBattlePulse"),log=app.el("battleLog");
  const hp=()=>parseInt(app.el("playerHealthText").textContent,10);
  app.bridge.write(save);
  assert.equal(app.bridge.plan("dusk").level,56);
  const loss=open(app,"dusk");
  let repeated=false;
  for(let i=0;i<30&&!loss.length;i++){
    const highDive=state.portPhase==="2"&&state.portState==="dive";
    await app.el(!highDive&&state.portState==="dive"?"defendButton":"attackButton").click();
    if(highDive&&!loss.length){
      assert.match(log.textContent,/Cyclone Dive/);
      assert.equal(state.portState,"dive");
      repeated=true;
    }
  }
  assert.ok(repeated);assert.deepEqual(loss,[false]);
  assert.equal(state.portState,"settled");
  await returnToWorld(app);
  assert.equal(pulse.hidden,true);assert.equal(state.portPhase,undefined);assert.equal(state.portState,undefined);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(let round=0;round<2;round++){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,"dusk");
    assert.equal(state.portState,"swell");assert.equal(pulse.hidden,false);
    const phases=new Set();
    let openings=0;
    for(let i=0;i<30&&!result.length;i++){
      const before=hp(),step=state.portState;
      phases.add(state.portPhase);
      if(step==="dive"){
        assert.match(pulse.textContent,/Cyclone Dive · Guard now/);
        await app.el("defendButton").click();
        assert.equal(hp(),before);
        assert.match(log.textContent,/Timed Guard stops Cyclone Dive/);
        assert.equal(state.portState,"stagger");
        openings++;
      }else if(step==="stagger"){
        assert.match(pulse.textContent,/Strike for bonus damage/);
        assert.equal(openings,1);
        await app.el("attackButton").click();
        if(!result.length){
          assert.equal(hp(),before);
          assert.equal(log.textContent.match(/Stagger counter/g)?.length,1);
          assert.equal(state.portState,"swell");
        }
        openings--;
      }else{
        assert.equal(step,"swell");
        await app.el("attackButton").click();
        if(!result.length)assert.equal(state.portState,"dive");
        assert.doesNotMatch(log.textContent,/Stagger counter/);
      }
    }
    assert.deepEqual([...phases],["1","2"]);
    assert.deepEqual(result,[true]);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    assert.equal(state.portState,"settled");
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});

test("Duskport solo Tideclaw can guard Cyclone Dive and win with the first attack at different levels",async()=>{
  for(const level of [53,56,92,100])for(const seed of [1,2]){
    const app=world([{...starter,level}],{random:frostRandom(seed)});
    app.bridge.write(portSlot());
    const result=open(app,"dusk");
    for(let i=0;i<32&&!result.length;i++){
      await app.el(app.el("battleArena").dataset.portState==="dive"?"defendButton":"attackButton").click();
    }
    assert.deepEqual(result,[true],"Level "+level+" seed "+seed);
  }
});

test("Duskport keeps the dive cue through a Seeker command and expires unused stagger damage",async()=>{
  const app=world([{...starter,level:56}]);
  app.bridge.write(portSlot());open(app,"dusk");
  const state=app.el("battleArena").dataset,pulse=app.el("portBattlePulse"),panel=app.el("overloadPanel");
  for(let i=0;i<15;i++){
    if(state.portState==="dive"&&app.el("overloadValue").textContent==="Ready")break;
    await app.el(state.portState==="dive"?"defendButton":"attackButton").click();
  }
  const cue=pulse.textContent;
  assert.match(cue,/Cyclone Dive · Guard now/);
  await panel.listeners.click[0]({target:{closest:()=>({dataset:{overload:"firewall"}})},currentTarget:panel});
  assert.equal(pulse.textContent,cue);
  await app.el("defendButton").click();
  assert.equal(state.portState,"stagger");
  // The intercepted dive never hits the shield. The next swell does.
  await app.el("defendButton").click();
  assert.equal(state.portState,"swell");
  await app.el("attackButton").click();
  assert.match(app.el("battleLog").textContent,/Phase Shield blocked Riptalon/);
  assert.doesNotMatch(app.el("battleLog").textContent,/Stagger counter/);
  assert.equal(state.portState,"dive");
  await app.el("attackButton").click();
  assert.match(app.el("battleLog").textContent,/uses Cyclone Dive for/);
  assert.equal(state.portState,"dive");
});

test("Duskport practice leaves the player's party, money and checkpoint intact",async()=>{
  const app=world([{...starter,level:75}]);
  app.bridge.write(portSlot("dusk"));
  const before=Array.from(app.storage);
  for(const id of ["port:","port:Ves","port:gus:1","port:Riptalon","port:other"])assert.equal(app.bridge.plan(id),null);
  for(const id of ["port:ves","dusk"]){
    assert.equal(app.bridge.battle(id,()=>assert.fail("wrong area")),false);
    const result=[];
    assert.equal(app.bridge.practice(id,won=>result.push(won)),true);
    for(let i=0;i<32&&!result.length;i++){
      const move=app.el("battleArena").dataset.portState==="dive"?"defendButton":app.el("breakerButton").disabled?"attackButton":"breakerButton";
      await app.el(move).click();
    }
    assert.deepEqual(result,[true]);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
});

test("Mirror Shoals gives solo EXP across all seventeen squads and leaves the chart, ladders and collection intact",async()=>{
  const trainers=["Diver Nia","Bellman Bram","Pilot Liv","Caller Orin","Keeper Suki","Wickmaker Pax","Singer Vera","Mapper Sol","Courier Fin"];
  // Leave enough room below level 100 for every win to pay EXP.
  const app=world([{...starter,level:62}]),squads=new Set(),names=new Set();
  const inventory=app.read("monsterInventory");
  for(const [wins,trainer] of trainers.entries()){
    const won=[0,1,2,3,4,5,6,7,8,9];
    if(wins===8)won.push(10);
    const roads={active:10,won,beaten:[0,0,0,0,0,0,0,0,0,0,wins],shoals:{step:Math.min(wins+1,8)}};
    const save=JSON.stringify({stage:4,dusk:{done:true},roads});
    app.bridge.write(save);
    const ids=["shoals:"+trainer.split(" ")[1].toLowerCase()];
    if(wins<8)ids.push(wins?"route:10:"+wins:"route:10");
    for(const id of ids){
      const plan=app.bridge.plan(id),side=id.startsWith("shoals:"),before=collection(app)[0];
      if(side)assert.equal(plan.trainer,trainer);
      assert.equal(plan.maxLevel,side?92+wins:30);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      squads.add(plan.names.join(" "));names.add(plan.trainer);
      assert.ok(app.bridge.party("centre"));
      const result=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,result);
      assert.deepEqual(result,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),save);
      const after=collection(app);
      assert.deepEqual(after.map(m=>m.barcode),[starter.barcode]);
      assert.ok(after[0].level>before.level||after[0].xp>before.xp,id);
    }
  }
  assert.equal(squads.size,17);
  assert.equal(names.size,17);
  assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Mirror Shoals supports practice, loss, retry and rematches on old saves",async()=>{
  const app=world([{...starter,level:62}]);
  const save=JSON.stringify({stage:4,dusk:{done:true},roads:{active:10,won:[0,1,2,3,4,5,6,7,8,9,10]}});
  app.bridge.write(save);
  for(const id of ["shoals:","shoals:Nia","shoals:fin:1","shoals:unknown","route:10:8"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage),practice=[];
  assert.equal(app.bridge.practice("shoals:nia",won=>practice.push(won)),true);
  await fightWithBreaker(app,practice);
  assert.deepEqual(practice,[true]);
  await returnToWorld(app);
  assert.deepEqual(Array.from(app.storage),before);
  const loss=open(app,"shoals:fin");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const id of ["shoals:fin","shoals:fin","route:10:7"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

const isleSlot=(area="orrery",extras={})=>JSON.stringify({
  stage:4,area,roads:{active:-1,won:[0,1,2,3,4,5,6,7,8,9,10]},
  star:{arrived:true,met:true,tuned:["moon","star","sun"],projected:true,...extras}
});

test("Starfall Isles and the Observatory each keep their rival teams, shared EXP and return point",async()=>{
  const trainers=["Pilot Tavi","Sailor Elle","Climber Koa","Baker Niah","Glider Obi","Fisher Ami",
    "Painter Rue","Ranger Lynn","Curator Nox","Optician Iris","Keeper Otto","Scholar Esme"];
  const app=world([{...starter,level:62}]);
  const inventory=app.read("monsterInventory"),squads=new Set();
  for(const [i,trainer] of trainers.entries()){
    const id="isles:"+trainer.split(" ")[1].toLowerCase(),plan=app.bridge.plan(id);
    const save=isleSlot(i<8?"starfall":"starGallery",{projected:false});
    app.bridge.write(save);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.maxLevel,95+Math.floor(i/2));
    assert.equal(plan.names.length,3);
    assert.equal(new Set(plan.names).size,3);
    squads.add(plan.names.join(" "));
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    assert.equal(app.el("battleArena").dataset.prismState,undefined);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
  assert.equal(squads.size,12);
  assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const k of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[k]||0,0);
});

async function reflectPrism(app,result){
  const state=app.el("battleArena").dataset;
  for(let i=0;i<40&&!result.length;i++){
    await app.el(state.prismState==="ray"?"defendButton":"attackButton").click();
  }
}

test("Prismwing repeats missed rays and grants exactly two exposed turns per three reflected dials",async()=>{
  const app=world([{...starter,level:62}]),save=isleSlot(),state=app.el("battleArena").dataset;
  const pulse=app.el("prismBattlePulse"),log=app.el("battleLog");
  const hp=()=>parseInt(app.el("playerHealthText").textContent,10);
  app.bridge.write(save);
  assert.equal(app.bridge.plan("star").level,62);
  assert.equal(app.bridge.plan("star").boss,true);
  const loss=open(app,"star");
  await app.el("defendButton").click();
  assert.equal(state.prismState,"ray");
  await app.el("attackButton").click();
  assert.match(log.textContent,/uses Sun Ray/);
  assert.equal(state.prismLit,"0");
  assert.equal(state.prismState,"ray");
  for(let i=0;i<40&&!loss.length;i++)await app.el("attackButton").click();
  assert.deepEqual(loss,[false]);assert.equal(state.prismState,"settled");
  await returnToWorld(app);
  assert.equal(state.prismState,undefined);assert.equal(state.prismLit,undefined);assert.equal(pulse.hidden,true);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(let round=0;round<2;round++){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,"star");
    assert.equal(state.prismState,"orbit");assert.equal(state.prismLit,"0");assert.equal(pulse.hidden,false);
    for(const [i,ray] of ["Sun Ray","Moon Ray","Mirage Cascade"].entries()){
      if(state.prismState==="orbit")await app.el("attackButton").click();
      const before=hp();
      assert.equal(pulse.textContent,ray+" · Guard now");
      assert.equal(state.prismState,"ray");
      await app.el("defendButton").click();
      assert.equal(hp(),before);
      assert.ok(log.textContent.includes("Guard reflects "+ray));
      assert.equal(state.prismLit,String(i+1));
    }
    for(let left=2;left>0;left--){
      assert.equal(state.prismState,"open");
      assert.ok(pulse.textContent.includes(left+" left"));
      const before=hp();
      await app.el("attackButton").click();
      assert.equal(hp(),before);
      assert.equal(log.textContent.match(/Open wings!/g)?.length,1);
    }
    assert.equal(state.prismState,"orbit");
    assert.equal(state.prismLit,"0");
    await app.el("attackButton").click();
    assert.doesNotMatch(log.textContent,/Open wings!/);
    await reflectPrism(app,result);
    assert.deepEqual(result,[true]);assert.equal(state.prismState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});

test("Prismwing keeps the outcome off its cue strip until the final poses finish",async()=>{
  const app=world([{...starter,level:62}],{manualBattleClock:true});
  app.browserWindow.matchMedia=()=>({matches:false});
  app.bridge.write(isleSlot());
  const outcome=open(app,"star"),pulse=app.el("prismBattlePulse");
  for(let i=0;i<40&&!outcome.length;i++){
    const ray=app.el("battleArena").dataset.prismState==="ray";
    await app.el(ray?"defendButton":"attackButton").click();
    while(app.nextBattleDelay() && app.nextBattleDelay()!==3600)app.advanceBattle();
  }
  assert.deepEqual(outcome,[true]);
  assert.equal(app.nextBattleDelay(),3600);
  assert.equal(app.el("battleResult").style.display,"none");
  assert.doesNotMatch(pulse.textContent,/reveals the echo|Try again/);
  app.advanceBattle();
  assert.equal(app.el("battleResult").style.display,"block");
  assert.match(pulse.textContent,/reveals the echo/);
});

test("Solo Tideclaw can solve Prismwing around its recommended level using only Guard and the first attack",async()=>{
  for(const level of [59,62,65,92,100])for(const seed of [1,2]){
    const app=world([{...starter,level}],{random:frostRandom(seed)});
    app.bridge.write(isleSlot());
    const result=open(app,"star");
    await reflectPrism(app,result);
    assert.deepEqual(result,[true],"Level "+level+" seed "+seed);
  }
});

test("Starfall practice leaves real health, EXP and save untouched",async()=>{
  const app=world([{...starter,level:93}]);
  for(const id of ["isles:","isles:Tavi","isles:lynn:1","isles:star","isles:unknown"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage);
  for(const id of ["isles:tavi","isles:esme","star"]){
    const result=[];
    assert.equal(app.bridge.practice(id,won=>result.push(won)),true);
    if(id==="star")await reflectPrism(app,result);else await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
});

test("Pearl Trench adds ten optional rivals while retaining the eight checkpoint teams and solo EXP",async()=>{
  const trainers=["Diver Ada","Salvager Beck","Medic Mira","Pilot Joss","Engineer Ren","Biologist Vera","Surveyor Sol","Captain Tama","Keeper Orin","Listener Lu"];
  const checkpoints=["Ferravex Zephyris Razorfinn","Emberfang Voltrix Frosthorn","Prismwing Razorfinn Virofang","Solmystra Zephyris Voltrix",
    "Gustrel Voltrix Ferravex","Razorfinn Blazetail Briarhorn","Blazetail Ferravex Frosthorn","Briarhorn Frosthorn Razorfinn"];
  const app=world([{...starter,level:69}]),teams=new Set(),names=new Set();
  const inventory=app.read("monsterInventory");
  for(const [i,trainer] of trainers.entries()){
    const wins=Math.min(i,8),won=Array.from({length:wins===8?12:11},(_,n)=>n);
    const roads={active:11,won,beaten:[...Array(11).fill(0),wins],trench:{step:Math.min(wins+1,8)}};
    const save=JSON.stringify({stage:4,star:{done:true,reply:i%2?"warn":"map"},roads});
    app.bridge.write(save);
    const ids=["trench:"+trainer.split(" ")[1].toLowerCase()];
    if(i<8)ids.push(i?"route:11:"+i:"route:11");
    for(const id of ids){
      const plan=app.bridge.plan(id),before=collection(app)[0];
      if(id.startsWith("trench:")){
        assert.equal(plan.trainer,trainer);
        assert.equal(plan.maxLevel,96+Math.floor(i/2));
      }else{
        assert.equal(plan.names.join(" "),checkpoints[i]);
        assert.equal(plan.maxLevel,31);
      }
      assert.equal(plan.title,"Route 12 · "+plan.trainer);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      teams.add(plan.names.join(" "));names.add(plan.trainer);
      assert.ok(app.bridge.party("centre"));
      const result=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,result);
      assert.deepEqual(result,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),save);
      const after=collection(app);
      assert.deepEqual(after.map(m=>m.barcode),[starter.barcode]);
      assert.ok(after[0].level>before.level||after[0].xp>before.xp,id);
    }
  }
  assert.equal(teams.size,18);
  assert.equal(names.size,18);
  assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Pearl Trench practice, loss, retries and both far-end rematches preserve legacy crossings",async()=>{
  const app=world([{...starter,level:69}]);
  const save=JSON.stringify({stage:4,star:{done:true},roads:{active:11,won:[0,1,2,3,4,5,6,7,8,9,10,11]}});
  app.bridge.write(save);
  for(const id of ["trench:","trench:Ada","trench:lu:1","trench:unknown","route:11:8"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage);
  for(const id of ["trench:ada","trench:lu","route:11:7"]){
    const result=[];
    assert.equal(app.bridge.practice(id,win=>result.push(win)),true);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
  const loss=open(app,"trench:lu");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const id of ["trench:lu","trench:lu","trench:orin","route:11:7"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

function quietSlot(area="archive",extra={}){
  return JSON.stringify({
    stage:4,area,roads:{active:-1,won:[0,1,2,3,4,5,6,7,8,9,10,11]},
    star:{arrived:true,reply:"map",done:true},deep:{quietVersion:1,arrived:true,met:true,primed:true,pumps:["west","east"],
      lyra:true,aid:true,ferry:true,record:true,seals:["west","east"],...extra}
  });
}

test("Undersea, Old Genesis and Signal Archive rivals use fourteen distinct teams, award EXP and preserve the city",async()=>{
  const trainers=["Pilot Faye","Diver Brock","Rescuer Ada","Engineer Luke","Medic Fern","Collector Basil",
    "Baker Ness","Courier Rory","Cadet Cam","Sailor May","Archivist Elio","Scribe Nia","Listener Lark","Keeper Ben"];
  const app=world([{...starter,level:69}]),teams=new Set(),inventory=app.read("monsterInventory");
  for(const [n,trainer] of trainers.entries()){
    const save=quietSlot(n<6?"undersea":n<10?"oldtown":"archive",{seals:[]});
    app.bridge.write(save);
    const id="quiet:"+trainer.split(" ")[1].toLowerCase(),plan=app.bridge.plan(id);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.title,(n<6?"The Undersea":n<10?"Old Genesis":"Signal Archive")+" · "+trainer);
    assert.equal(plan.maxLevel,n<3?97:n<6?98:n<10?99:100);
    assert.equal(plan.names.length,3);assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    assert.equal(app.el("battleArena").dataset.quietState,undefined);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
  assert.equal(teams.size,14);assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

async function answerKnock(app,result){
  for(let i=0;i<45&&!result.length;i++){
    await app.el(app.el("battleArena").dataset.quietState==="fourth"?"defendButton":"attackButton").click();
  }
}

test("The fourth knock only opens the armour on a timed Guard and gives exactly two safe attacks",async()=>{
  const app=world([{...starter,level:69}]),save=quietSlot(),state=app.el("battleArena").dataset;
  const pulse=app.el("quietBattlePulse"),log=app.el("battleLog");
  const hp=()=>parseInt(app.el("playerHealthText").textContent,10);
  app.bridge.write(save);
  assert.equal(app.bridge.plan("deep").boss,true);
  assert.equal(app.bridge.plan("deep").level,69);
  const loss=open(app,"deep");
  assert.equal(state.moonPhase,undefined);
  for(let i=1;i<=3;i++){
    assert.equal(state.quietCount,String(i));
    assert.equal(state.quietState,"count");
    await app.el(i===3?"defendButton":"attackButton").click();
  }
  assert.equal(state.quietState,"fourth");
  assert.match(pulse.textContent,/Guard now/);
  await app.el("attackButton").click();
  assert.match(log.textContent,/Trench Eclipse/);
  assert.equal(state.quietCount,"1");
  for(let i=0;i<45&&!loss.length;i++)await app.el("attackButton").click();
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(state.quietState,undefined);assert.equal(state.quietCount,undefined);assert.equal(pulse.hidden,true);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const archived of [save,quietSlot("archive",{won:true,seals:undefined,quietVersion:undefined})]){
    app.bridge.write(archived);
    assert.ok(app.bridge.party("centre"));
    const result=open(app,"deep");
    assert.equal(pulse.hidden,false);
    for(let i=1;i<=3;i++){
      assert.equal(state.quietCount,String(i));
      await app.el("attackButton").click();
    }
    const health=hp();
    await app.el("defendButton").click();
    assert.match(log.textContent,/Timed Guard/);
    assert.equal(hp(),health);
    for(let left=2;left>0;left--){
      assert.equal(state.quietState,"open");
      assert.ok(pulse.textContent.includes(left+" left"));
      await app.el("attackButton").click();
      assert.equal(hp(),health);
      assert.equal(log.textContent.match(/Open armour!/g)?.length,1);
    }
    assert.equal(state.quietCount,"1");
    await app.el("attackButton").click();
    assert.doesNotMatch(log.textContent,/Open armour!/);
    await answerKnock(app,result);
    assert.deepEqual(result,[true]);
    assert.equal(state.quietState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),archived);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});

test("Abyssalord keeps the outcome hidden until the final animation finishes",async()=>{
  const app=world([{...starter,level:69}],{manualBattleClock:true});
  app.browserWindow.matchMedia=()=>({matches:false});
  app.bridge.write(quietSlot());
  const result=open(app,"deep"),pulse=app.el("quietBattlePulse");
  for(let i=0;i<45&&!result.length;i++){
    await app.el(app.el("battleArena").dataset.quietState==="fourth"?"defendButton":"attackButton").click();
    while(app.nextBattleDelay() && app.nextBattleDelay()!==3600)app.advanceBattle();
  }
  assert.deepEqual(result,[true]);
  assert.equal(app.nextBattleDelay(),3600);
  assert.equal(app.el("battleResult").style.display,"none");
  assert.doesNotMatch(pulse.textContent,/answers the signal|Try again/);
  app.advanceBattle();
  assert.equal(app.el("battleResult").style.display,"block");
  assert.match(pulse.textContent,/answers the signal/);
});

test("A single Tideclaw can defeat the archive guardian near its recommended level using only Guard and its first move",async()=>{
  for(const level of [65,67,69,75,90,100])for(const seed of [1,2]){
    const app=world([{...starter,level}],{random:frostRandom(seed)});
    app.bridge.write(quietSlot());
    const result=open(app,"deep");
    await answerKnock(app,result);
    assert.deepEqual(result,[true],"Level "+level+" seed "+seed);
  }
});

test("Undersea practice never changes real health, EXP, inventory or save",async()=>{
  const app=world([{...starter,level:93}]),before=Array.from(app.storage);
  for(const id of ["quiet:","quiet:Ada","quiet:ben:1","quiet:unknown"])assert.equal(app.bridge.plan(id),null);
  for(const id of ["quiet:faye","quiet:may","quiet:ben","deep"]){
    const result=[];
    assert.equal(app.bridge.practice(id,win=>result.push(win)),true);
    if(id==="deep")await answerKnock(app,result);else await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
});

test("Cinderfall Rift fields eleven distinct optional teams alongside the nine original checkpoint rivals",async()=>{
  const trainers=["Diver Inez","Glazier Moss","Courier Wren","Driver Ruy","Fitter Lina","Caster Bram","Inspector Ida",
    "Rescuer Nell","Keeper Hal","Porter Roza","Conductor Cal"];
  const checkpoints=["Emberfang Voltrix Frosthorn","Prismwing Razorfinn Virofang","Solmystra Zephyris Voltrix",
    "Gustrel Voltrix Ferravex","Razorfinn Blazetail Briarhorn","Blazetail Ferravex Frosthorn",
    "Briarhorn Frosthorn Razorfinn","Voltrix Razorfinn Zephyris","Frosthorn Ferravex Gustrel"];
  const app=world([{...starter,level:76}]),teams=new Set(),names=new Set(),optional=new Set();
  const inventory=app.read("monsterInventory");
  for(const [i,trainer] of trainers.entries()){
    const wins=Math.min(i,9),won=Array.from({length:wins===9?13:12},(_,n)=>n);
    const roads={active:12,won,beaten:[...Array(12).fill(0),wins],rift:{step:wins+1}};
    const save=JSON.stringify({stage:4,deep:{done:true},roads});
    app.bridge.write(save);
    const ids=["rift:"+trainer.split(" ")[1].toLowerCase()];
    if(i<9)ids.push(i?"route:12:"+i:"route:12");
    for(const id of ids){
      const plan=app.bridge.plan(id),before=collection(app)[0];
      if(id.startsWith("rift:")){
        assert.equal(plan.trainer,trainer);
        assert.equal(plan.maxLevel,i<3?98:i<7?99:100);
        for(const member of plan.names)optional.add(member);
      }else{
        assert.equal(plan.names.join(" "),checkpoints[i]);
        assert.equal(plan.maxLevel,32);
      }
      assert.equal(plan.title,"Route 13 · "+plan.trainer);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      teams.add([...plan.names].sort().join(" "));names.add(plan.trainer);
      assert.ok(app.bridge.party("centre"));
      const result=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,result);
      assert.deepEqual(result,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),save);
      const after=collection(app);
      assert.deepEqual(after.map(m=>m.barcode),[starter.barcode]);
      assert.ok(after[0].level>before.level||after[0].xp>before.xp,id);
    }
  }
  assert.equal(teams.size,20);
  assert.equal(names.size,20);
  assert.equal(optional.size,33);
  assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Cinderfall practice, defeat and repeat challenges preserve the old lift crossing",async()=>{
  const app=world([{...starter,level:76}]);
  const save=JSON.stringify({stage:4,deep:{done:true},roads:{active:12,won:[0,1,2,3,4,5,6,7,8,9,10,11,12]}});
  app.bridge.write(save);
  for(const id of ["rift:","rift:Inez","rift:cal:1","rift:unknown","route:12:9"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage);
  for(const id of ["rift:inez","rift:cal","route:12:8"]){
    const result=[];
    assert.equal(app.bridge.practice(id,win=>result.push(win)),true);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
  const loss=open(app,"rift:cal");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.bridge.read(),save);
  for(const id of ["rift:cal","rift:cal","rift:roza","route:12:8"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

function bellSlot(area="crucible",extra={}){
  return JSON.stringify({
    stage:4,area,deep:{done:true},roads:{active:-1,won:Array.from({length:13},(_,n)=>n)},
    kiln:{bellVersion:1,arrived:true,met:true,supply:["west","east"],cooled:["west","east"],
      tuning:["east","west"],rung:true,echoes:["west","east"],...extra}
  });
}

test("The First Bell gives sixteen optional trainers distinct teams and awards only story EXP",async()=>{
  const trainers=["Locksmith Esme","Porter Toby","Smith Rafe","Diver Gwen","Courier Milo","Weaver Vera","Pilot Jade","Potter Otto",
    "Welder Rae","Keeper Zed","Tuner Dell","Caster Otis","Scribe Ines","Chimer Fil","Warden Quin","Ringer Lux"];
  const app=world([{...starter,level:76}]),teams=new Set(),inventory=app.read("monsterInventory");
  for(const [i,trainer] of trainers.entries()){
    const save=bellSlot(i<10?"emberdeep":"crucible",{echoes:[]});
    app.bridge.write(save);
    const id="bell:"+trainer.split(" ")[1].toLowerCase(),plan=app.bridge.plan(id);
    assert.equal(plan.trainer,trainer);
    assert.equal(plan.title,(i<10?"Emberdeep":"Crucible")+" · "+trainer);
    assert.equal(plan.maxLevel,100);
    assert.equal(plan.names.length,3);assert.equal(new Set(plan.names).size,3);
    teams.add(plan.names.join(" "));
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    assert.equal(app.el("battleArena").dataset.bellState,undefined);
    assert.ok(app.el("battleLog").textContent.includes(trainer));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
  assert.equal(teams.size,16);assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

async function callHeavyRain(app){
  const menu=app.el("fieldMenu");
  app.el("weatherChoice").value="rain";
  await menu.listeners.click[0]({currentTarget:menu,target:{closest:()=>({dataset:{field:"weather"}})}});
  while(app.nextBattleDelay())app.advanceBattle();
}

async function ringFirstBell(app,result,rain=false){
  for(let i=0;i<45&&!result.length;i++){
    const wall=app.el("battleArena").dataset.bellState==="wall";
    if(wall&&rain)await callHeavyRain(app);
    else await app.el(wall?"defendButton":"attackButton").click();
  }
}

test("Lavabastion signals Caldera Wall on beat three and rewards Guard or Heavy Rain with one or two safe attacks",async()=>{
  const app=world([{...starter,level:76}]),save=bellSlot(),state=app.el("battleArena").dataset;
  const pulse=app.el("bellBattlePulse"),log=app.el("battleLog"),hp=()=>parseInt(app.el("playerHealthText").textContent,10);
  app.bridge.write(save);
  assert.equal(app.bridge.plan("kiln").boss,true);
  assert.equal(app.bridge.plan("kiln").level,76);
  const loss=open(app,"kiln");
  assert.equal(state.quietState,undefined);
  assert.equal(state.bellBeat,"1");
  await app.el("attackButton").click();
  assert.match(pulse.textContent,/Caldera Wall next/);
  await app.el("defendButton").click();
  assert.equal(state.bellState,"wall");
  assert.equal(state.bellBeat,"3");
  assert.match(pulse.textContent,/Guard/);
  await app.el("attackButton").click();
  assert.match(log.textContent,/raises Caldera Wall/);
  assert.equal(state.bellBeat,"1");
  for(let i=0;i<45&&!loss.length;i++)await app.el("attackButton").click();
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(state.bellState,undefined);assert.equal(state.bellBeat,undefined);assert.equal(pulse.hidden,true);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const rain of [false,true]){
    const slot=rain?bellSlot("crucible",{won:true,bellVersion:undefined,echoes:undefined,supply:undefined,tuning:undefined}):save;
    app.bridge.write(slot);
    assert.ok(app.bridge.party("centre"));
    const result=open(app,"kiln");
    assert.equal(pulse.hidden,false);
    for(let i=1;i<=2;i++){
      assert.equal(state.bellBeat,String(i));
      assert.equal(state.bellState,"heat");
      await app.el("attackButton").click();
    }
    assert.equal(state.bellState,"wall");assert.equal(state.bellRain,"ready");
    assert.match(pulse.textContent,/Heavy Rain or Guard/);
    const health=hp();
    if(rain)await callHeavyRain(app);else await app.el("defendButton").click();
    assert.match(log.textContent,rain?/Heavy Rain quenches/:/Timed Guard cracks/);
    assert.equal(hp(),health);
    for(let left=rain?2:1;left>0;left--){
      assert.equal(state.bellState,"open");
      assert.ok(pulse.textContent.includes(left+" left"));
      await app.el("attackButton").click();
      assert.equal(hp(),health);
      assert.equal(log.textContent.match(/Exposed core!/g)?.length,1);
    }
    assert.equal(state.bellBeat,"1");
    await app.el("attackButton").click();
    assert.doesNotMatch(log.textContent,/Exposed core!/);
    await ringFirstBell(app,result,rain);
    assert.deepEqual(result,[true]);
    assert.equal(state.bellState,"settled");
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
    assert.deepEqual(collection(app).map(m=>m.barcode),[starter.barcode]);
  }
});

test("Lavabastion keeps the result hidden during the final animation",async()=>{
  const app=world([{...starter,level:76}],{manualBattleClock:true});
  app.browserWindow.matchMedia=()=>({matches:false});
  app.bridge.write(bellSlot());
  const result=open(app,"kiln"),pulse=app.el("bellBattlePulse");
  for(let i=0;i<45&&!result.length;i++){
    await app.el(app.el("battleArena").dataset.bellState==="wall"?"defendButton":"attackButton").click();
    while(app.nextBattleDelay() && app.nextBattleDelay()!==3600)app.advanceBattle();
  }
  assert.deepEqual(result,[true]);
  assert.equal(app.nextBattleDelay(),3600);
  assert.equal(app.el("battleResult").style.display,"none");
  assert.doesNotMatch(pulse.textContent,/rings|Try again/);
  app.advanceBattle();
  assert.equal(app.el("battleResult").style.display,"block");
  assert.match(pulse.textContent,/The First Bell rings/);
});

test("A solo Tideclaw can defeat Lavabastion using just Guard and a basic attack near its recommended level",async()=>{
  for(const level of [72,74,76,80,90,100])for(const seed of [1,2]){
    const app=world([{...starter,level}],{random:frostRandom(seed)});
    app.bridge.write(bellSlot());
    const result=open(app,"kiln");
    await ringFirstBell(app,result);
    assert.deepEqual(result,[true],"Level "+level+" seed "+seed);
  }
});

test("Emberdeep practice protects real HP, EXP, inventory and story progress",async()=>{
  const app=world([{...starter,level:93}]),before=Array.from(app.storage);
  for(const id of ["bell:","bell:Esme","bell:lux:1","bell:unknown"])assert.equal(app.bridge.plan(id),null);
  for(const id of ["bell:esme","bell:zed","bell:lux","kiln"]){
    const result=[];
    assert.equal(app.bridge.practice(id,win=>result.push(win)),true);
    if(id==="kiln")await ringFirstBell(app,result,true);else await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
});

test("Calling Heavy Rain early also quenches the Wall and leaves two attacks",async()=>{
  const app=world([{...starter,level:76}]),pulse=app.el("bellBattlePulse");
  app.bridge.write(bellSlot());
  const result=open(app,"kiln"),state=app.el("battleArena").dataset;
  await app.el("attackButton").click();
  await callHeavyRain(app);
  assert.equal(state.bellBeat,"3");
  assert.match(pulse.textContent,/Heavy Rain · Strike now/);
  assert.equal(state.bellRain,undefined);
  await app.el("attackButton").click();
  assert.match(pulse.textContent,/2 left/);
  await ringFirstBell(app,result);
  assert.deepEqual(result,[true]);
});

test("Fire-weak solo partners get the Guard cue and can win without weather",async()=>{
  for(const [familyId,name] of [["nature","Mossback"],["ice","Frosthorn"]])for(const level of [74,76,100]){
    const app=world([{...starter,barcode:"5901234123457",level,familyId,name}]);
    app.bridge.write(bellSlot());
    const result=open(app,"kiln");
    await app.el("attackButton").click();
    await app.el("attackButton").click();
    assert.equal(app.el("battleArena").dataset.bellRain,undefined);
    assert.match(app.el("bellBattlePulse").textContent,/Guard now/);
    await ringFirstBell(app,result);
    assert.deepEqual(result,[true],name+" Lv "+level);
  }
});

test("Moonpetal pays one choice per saved milestone across retries, reloads and failed writes",()=>{
  const app=world(),claim=(count,item)=>app.bridge.pearlReward(count,item);
  const petal={found:Array.from({length:8},(_,i)=>i),choices:["pending"]};
  const save={stage:4,kiln:{done:true,call:"home"},roads:{active:13,won:Array.from({length:13},(_,i)=>i),beaten:{13:1},petal}};
  app.bridge.write(JSON.stringify(save));
  assert.equal(claim(8,"crystal"),false,"pearls beyond the current gate do not count");
  save.roads.beaten[13]=2;
  petal.found[7]=0;
  app.bridge.write(JSON.stringify(save));
  assert.equal(claim(8,"crystal"),false,"duplicate pearl");
  petal.found[7]=7;
  app.bridge.write(JSON.stringify(save));
  assert.equal(claim(7,"crystal"),false);
  assert.equal(claim(8,"xp_genesis"),false);
  assert.equal(claim(8,"crystal"),"crystal");
  assert.equal(claim(8,"xp_refined"),"crystal","the original receipt wins");
  assert.equal(app.read("monsterInventory").crystal,1);
  const restored=world([starter],{expansion:app.read("monsterDiscoveryExpansion")});
  restored.bridge.write(JSON.stringify(save));
  assert.equal(restored.bridge.pearlReward(8,"kit"),"crystal");
  assert.equal(restored.read("monsterInventory").crystal,undefined);
  save.roads.won.push(13);
  petal.choices=["crystal","pending","pending","kit"];
  petal.found=Array.from({length:32},(_,i)=>i);
  app.bridge.write(JSON.stringify(save));
  assert.equal(claim(32,"crystal"),false,"earlier kit stays earned");
  const before=Array.from(app.storage),original=app.localStorage.setItem;
  app.localStorage.setItem=function(key,value){
    if(key==="monsterDiscoveryExpansion")throw Error("Receipt unavailable");
    original.call(this,key,value);
  };
  assert.equal(claim(16,"xp_refined"),false);
  assert.deepEqual(Array.from(app.storage),before);
  app.localStorage.setItem=original;
  assert.equal(claim(16,"xp_refined"),"xp_refined");
  assert.equal(claim(24,"kit"),"kit");
  assert.equal(claim(24,"xp_refined"),"kit");
  assert.equal(app.read("monsterInventory").xp_refined,1);
  assert.deepEqual(app.read("monsterDiscoveryExpansion").petalRewards,{8:"crystal",16:"xp_refined",24:"kit"});
});

test("Moonpetal Way adds twelve three-species teams and preserves all nine seeded rival squads",async()=>{
  const trainers=["Botanist Nellie","Lamplighter Kit","Boater Amari","Florist Sylvie","Bellmaker Jiro",
    "Archivist Maeve","Keeper Jonas","Weaver Isla","Observer Dev","Pilot Orla","Scribe Hen","Ferryman Finn"];
  const checkpoints=["Prismwing Razorfinn Virofang","Solmystra Zephyris Voltrix","Gustrel Voltrix Ferravex",
    "Razorfinn Blazetail Briarhorn","Blazetail Ferravex Frosthorn","Briarhorn Frosthorn Razorfinn",
    "Voltrix Razorfinn Zephyris","Frosthorn Ferravex Gustrel","Zephyris Voltrix Frosthorn"];
  const app=world([{...starter,level:83}]),teams=new Set(),names=new Set(),optional=new Set();
  const inventory=app.read("monsterInventory");
  for(const [i,trainer] of trainers.entries()){
    const wins=i===10?4:Math.min(i,9);
    const roads={active:13,won:Array.from({length:wins===9?14:13},(_,n)=>n),beaten:{13:wins},petal:{step:wins+1}};
    const save=JSON.stringify({stage:4,kiln:{done:true,call:i%2?"below":"home"},roads});
    app.bridge.write(save);
    const ids=["petal:"+trainer.split(" ")[1].toLowerCase()];
    if(i<9)ids.push(i?"route:13:"+i:"route:13");
    for(const id of ids){
      const plan=app.bridge.plan(id),before=collection(app)[0];
      if(id.startsWith("petal:")){
        assert.equal(plan.trainer,trainer);
        assert.equal(plan.maxLevel,100);
        for(const member of plan.names)optional.add(member);
      }else{
        assert.equal(plan.names.join(" "),checkpoints[i]);
        assert.equal(plan.maxLevel,33);
      }
      assert.equal(plan.title,"Route 14 · "+plan.trainer);
      assert.equal(plan.names.length,3);
      assert.equal(new Set(plan.names).size,3);
      teams.add([...plan.names].sort().join(" "));names.add(plan.trainer);
      assert.ok(app.bridge.party("centre"));
      const result=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,result);
      assert.deepEqual(result,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),save);
      const after=collection(app);
      assert.deepEqual(after.map(m=>m.barcode),[starter.barcode]);
      assert.ok(after[0].level>before.level||after[0].xp>before.xp,id);
    }
  }
  assert.equal(teams.size,21);
  assert.equal(names.size,21);
  assert.equal(optional.size,36);
  assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Moonpetal practice, loss and rematches keep a legacy Wellspring crossing intact",async()=>{
  const app=world([{...starter,level:83}]);
  const save=JSON.stringify({stage:4,kiln:{done:true,call:"below"},roads:{active:13,won:Array.from({length:14},(_,n)=>n)}});
  app.bridge.write(save);
  for(const id of ["petal:","petal:Hen","petal:hen:4","petal:unknown","route:13:9"])assert.equal(app.bridge.plan(id),null);
  const before=Array.from(app.storage);
  for(const id of ["petal:nellie","petal:hen","petal:finn","route:13:8"]){
    const result=[];
    assert.equal(app.bridge.practice(id,win=>result.push(win)),true);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.deepEqual(Array.from(app.storage),before);
  }
  const loss=open(app,"petal:finn");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  assert.equal(app.bridge.read(),save);
  for(const id of ["petal:finn","petal:finn","petal:orla","route:13:8"]){
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

function solarSlot(changes={}){
  return JSON.stringify({stage:4,area:"sourcehall",kiln:{done:true,call:"home"},
    roads:{active:-1,won:Array.from({length:14},(_,i)=>i),petal:{step:10}},
    origin:{arrived:true,met:true,lit:["west","east","north"],bridge:true,letterVersion:1,letters:5,...changes}});
}
async function quickJab(app){
  const menu=app.el("turnTactics");
  await menu.listeners.click[0]({currentTarget:menu,target:{closest:()=>({dataset:{plan:"jab"}})}});
}
async function answerMirror(app,result){
  const state=app.el("battleArena").dataset;
  for(let i=0;i<40&&!result.length;i++){
    if(state.solarState==="echo")await quickJab(app);
    else await app.el(state.solarState==="wake"?"defendButton":"attackButton").click();
    while(app.nextBattleDelay()&&app.nextBattleDelay()!==3600)app.advanceBattle();
  }
}

test("Source Hall checks all five letters and the mirrored route order before granting the Solmystra fight",async()=>{
  const app=world([{...starter,level:83}]);
  for(const bad of [{letters:4},{lit:["east","west","north"]},{bridge:false},{met:false}]){
    app.bridge.write(solarSlot(bad));
    const before=Array.from(app.storage);
    assert.equal(app.bridge.battle("origin",()=>assert.fail("locked")),false);
    assert.deepEqual(Array.from(app.storage),before);
  }
  const saved=solarSlot({letterVersion:undefined,letters:undefined});
  app.bridge.write(saved);
  assert.equal(app.bridge.plan("origin").boss,true);
  assert.equal(app.bridge.plan("origin").level,83);
  const result=open(app,"origin"),state=app.el("battleArena").dataset;
  assert.equal(state.solarState,"dawn");
  await app.el("attackButton").click();
  await app.el("attackButton").click();
  assert.equal(state.solarState,"echo");
  await app.el("attackButton").click();
  assert.match(app.el("battleLog").textContent,/reflects Solar Echo/);
  assert.equal(state.solarState,"dawn");
  for(let n=0;n<40&&!result.length;n++)await app.el("attackButton").click();
  assert.deepEqual(result,[false]);
  assert.equal(collection(app)[0].xp,starter.xp);
  await returnToWorld(app);
  assert.equal(app.bridge.read(),saved);
  assert.equal(state.solarState,undefined);
  assert.equal(state.solarPhase,undefined);
  assert.equal(app.el("solarBattlePulse").hidden,true);
  app.bridge.party("centre");
  const retry=open(app,"origin");
  await answerMirror(app,retry);
  assert.deepEqual(retry,[true]);
  assert.ok(Number(metrics(app)["Squad EXP"])>0);
  await returnToWorld(app);
  assert.equal(app.bridge.read(),saved);
  assert.equal(collection(app).length,1);
});

test("A timed Quick Jab fills Overload, then Moonwake asks for Guard before the stronger opening",async()=>{
  const app=world([{...starter,level:83}]);
  app.bridge.write(solarSlot());
  const result=open(app,"origin"),state=app.el("battleArena").dataset,pulse=app.el("solarBattlePulse");
  const hp=()=>app.el("playerHealthText").textContent,log=app.el("battleLog");
  let first=0,second=0;
  for(let i=0;i<40&&!result.length;i++){
    const health=hp(),phase=state.solarPhase;
    if(state.solarState==="echo"){
      assert.match(pulse.textContent,/Tactics → Quick Jab/);
      await quickJab(app);
      while(app.nextBattleDelay())app.advanceBattle();
      assert.equal(hp(),health);
      assert.match(log.textContent,/Quick Jab breaks Solar Echo/);
      assert.equal(app.el("overloadValue").textContent,"Ready");
      assert.equal(state.solarState,phase==="1"?"open":"wake");
    }else if(state.solarState==="wake"){
      assert.equal(phase,"2");
      assert.match(pulse.textContent,/Moonwake · Guard now/);
      await app.el("defendButton").click();
      assert.equal(hp(),health);
      assert.match(log.textContent,/Timed Guard turns Moonwake/);
      assert.equal(state.solarState,"open");
    }else if(state.solarState==="open"){
      const bonus=Number(pulse.textContent.split("+").pop());
      if(phase==="1")first=bonus;else second=bonus;
      await app.el("attackButton").click();
      assert.equal(hp(),health);
      assert.equal(log.textContent.match(/Open mirror!/g)?.length,1);
    }else{
      await app.el("attackButton").click();
      assert.doesNotMatch(log.textContent,/Open mirror!/);
    }
  }
  assert.deepEqual(result,[true]);
  assert.ok(second>first&&first>0);
  assert.equal(state.solarState,"settled");
  assert.match(pulse.textContent,/Solmystra yields/);
});

test("Source Hall preview keeps real HP, inventory and XP untouched and waits for the last animation",async()=>{
  const app=world([{...starter,level:97}],{manualBattleClock:true});
  app.browserWindow.matchMedia=()=>({matches:false});
  const before=Array.from(app.storage),result=[];
  assert.equal(app.bridge.practice("origin",won=>result.push(won)),true);
  await answerMirror(app,result);
  assert.deepEqual(result,[true]);
  assert.equal(app.nextBattleDelay(),3600);
  assert.equal(app.el("battleResult").style.display,"none");
  assert.doesNotMatch(app.el("solarBattlePulse").textContent,/yields/);
  app.advanceBattle();
  assert.equal(app.el("battleResult").style.display,"block");
  await returnToWorld(app);
  assert.deepEqual(Array.from(app.storage),before);
});

test("A solo Tideclaw can clear both mirror phases near its recommended level, and a mixed team shares the EXP",async()=>{
  const fire={...starter,barcode:"5901234123457",name:"Emberfang",familyId:"fire"};
  const ice={...starter,barcode:"9900000000097",name:"Frosthorn",familyId:"ice"};
  for(const level of [79,81,83,85,90,100])for(const team of [[starter],[starter,fire,ice]]){
    const app=world(team.map(m=>({...m,level})),{random:frostRandom(level)});
    app.bridge.write(solarSlot());
    const result=open(app,"origin");
    await answerMirror(app,result);
    assert.deepEqual(result,[true],"Lv "+level+" team "+team.length);
    assert.equal(collection(app).length,team.length);
    for(const m of collection(app))assert.ok(m.level>level||m.xp>starter.xp||level===100,m.name);
    assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
  }
});

function dawnSlot(wins,step=Math.min(10,wins+1)){
  return {stage:4,origin:{done:true},roads:{active:14,won:Array.from({length:wins===10?15:14},(_,i)=>i),
    beaten:{14:wins},dawn:{step}}};
}

test("Dawn Ascent checks the Sky Key, station, side island and final bridge before an EXP battle",()=>{
  const app=world();
  const reject=(slot,...ids)=>{
    app.bridge.write(JSON.stringify(slot));
    const before=Array.from(app.storage);
    for(const id of ids){
      assert.equal(app.bridge.battle(id,()=>assert.fail("locked battle")),false,id);
      assert.equal(app.bridge.paused,false);
    }
    assert.deepEqual(Array.from(app.storage),before);
  };
  reject({...dawnSlot(0),origin:{done:false}},"dawn:lux","route:14");
  const missing=dawnSlot(3);
  missing.roads.won.splice(6,1);
  reject(missing,"route:14:3","dawn:raine");
  const away=dawnSlot(10);
  away.roads.active=-1;
  reject(away,"route:14:9","dawn:riven");
  reject(dawnSlot(2,2),"route:14:2","route:14:3","dawn:raine","dawn:riven");
  reject(dawnSlot(9),"dawn:riven");
  const unfinished=dawnSlot(9);
  unfinished.roads.beaten[14]=10;
  reject(unfinished,"dawn:riven");
  for(const id of ["dawn:","dawn:unknown","dawn:Riven","dawn:riven:1","route:14:0","route:14:10"]){
    assert.equal(app.bridge.plan(id),null);
    assert.equal(app.bridge.practice(id,()=>assert.fail("invalid practice")),false);
  }
});

test("Dawn Ascent's ten gate rivals and six side teams field 48 distinct species in the Story Arena",async()=>{
  const app=world([{...starter,level:88}]),names=new Set(),species=new Set();
  const side={0:"lux",2:"kip",3:"raine",5:"sol",7:"orin",9:"ness"};
  const inventory=app.read("monsterInventory");
  for(let n=0;n<10;n++){
    const slot=JSON.stringify(dawnSlot(n)),ids=[n?"route:14:"+n:"route:14"];
    if(side[n])ids.push("dawn:"+side[n]);
    app.bridge.write(slot);
    for(const id of ids){
      const plan=app.bridge.plan(id),before=collection(app)[0];
      names.add(plan.trainer);
      assert.equal(plan.names.length,3);
      assert.equal(plan.maxLevel,100);
      assert.equal(plan.title,"Route 15 · "+plan.trainer);
      for(const name of plan.names)species.add(name);
      assert.ok(app.bridge.party("centre"));
      const result=open(app,id);
      assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
      await fightWithBreaker(app,result);
      assert.deepEqual(result,[true],id);
      assert.ok(Number(metrics(app)["Squad EXP"])>0);
      await returnToWorld(app);
      assert.equal(app.bridge.read(),slot);
      const [after]=collection(app);
      assert.ok(after.level>before.level||after.xp>before.xp,id);
    }
  }
  assert.equal(names.size,16);
  assert.equal(species.size,48);
  assert.equal(collection(app).length,1);
  assert.deepEqual(app.read("monsterInventory"),inventory);
  for(const field of ["standardCleared","rivalCleared"])assert.equal(app.read("monsterDiscoveryExpansion")?.[field]||0,0);
});

test("Summit Riven brings both former partners, shares squad EXP and preserves the earlier duels",async()=>{
  const team=[starter,{...starter,barcode:"5901234123457",name:"Emberfang",familyId:"fire"},
    {...starter,barcode:"9900000000097",name:"Frosthorn",familyId:"ice"}].map(m=>({...m,level:90}));
  const app=world(team),slot=JSON.stringify(dawnSlot(10));
  app.bridge.write(slot);
  assert.deepEqual([...app.bridge.plan("riven").names],["Emberfang"]);
  assert.deepEqual([...app.bridge.plan("duel:rivenReef").names],["Riptalon"]);
  const plan=app.bridge.plan("dawn:riven");
  assert.equal(plan.trainer,"Riven");
  assert.deepEqual([...plan.names],["Emberfang","Riptalon","Tempestalon"]);
  const win=open(app,"dawn:riven");
  await fightWithBreaker(app,win);
  assert.deepEqual(win,[true]);
  await returnToWorld(app);
  assert.equal(app.bridge.read(),slot);
  assert.equal(collection(app).length,3);
  for(const m of collection(app))assert.ok(m.level>90||m.xp>starter.xp,m.name);
  assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
});

test("A legacy Dawn crossing can preview, lose to and retry Riven without losing progress",async()=>{
  const app=world([{...starter,level:90}]),legacy=dawnSlot(10);
  delete legacy.roads.dawn;
  const save=JSON.stringify(legacy);
  app.bridge.write(save);
  const before=Array.from(app.storage),practice=[];
  assert.equal(app.bridge.practice("dawn:riven",won=>practice.push(won)),true);
  await fightWithBreaker(app,practice);
  assert.deepEqual(practice,[true]);
  await returnToWorld(app);
  assert.deepEqual(Array.from(app.storage),before);
  const loss=open(app,"dawn:riven");
  await fight(app,true);
  assert.deepEqual(loss,[false]);
  await returnToWorld(app);
  assert.equal(collection(app)[0].xp,starter.xp);
  for(const id of ["dawn:riven","dawn:riven","route:14:9"]){
    assert.ok(app.bridge.party("centre"));
    const win=open(app,id);
    await fightWithBreaker(app,win);
    assert.deepEqual(win,[true],id);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),save);
  }
});

function vaultSlot(changes={}){
  return JSON.stringify({stage:4,area:"skyvault",roads:{active:-1,won:Array.from({length:15},(_,i)=>i)},
    origin:{done:true},finale:{knockVersion:1,echoes:5,arrived:true,met:true,open:true,seals:["reef","crater","hollow"],...changes}});
}
async function answerVault(app,result){
  const state=app.el("battleArena").dataset;
  for(let i=0;i<32&&!result.length;i++){
    await app.el(state.vaultState==="undertow"?"defendButton":"attackButton").click();
    while(app.nextBattleDelay()&&app.nextBattleDelay()!==3600)app.advanceBattle();
  }
}

test("Krakenor requires the Sky Vault, all three seals and the completed ascent",()=>{
  const app=world();
  const good=JSON.parse(vaultSlot());
  for(const bad of [{area:"awakening"},{origin:{done:false}},{roads:{...good.roads,active:14}},
    {roads:{active:-1,won:good.roads.won.slice(0,14)}},...[{met:false},{arrived:false},{open:false},
    {echoes:4},{seals:["reef","reef","hollow"]}].map(change=>JSON.parse(vaultSlot(change)))]){
    app.bridge.write(JSON.stringify({...good,...bad}));
    const before=Array.from(app.storage);
    assert.equal(app.bridge.battle("finale",()=>assert.fail("locked")),false);
    assert.deepEqual(Array.from(app.storage),before);
  }
  assert.equal(app.bridge.plan("finale").level,90);
  assert.equal(app.bridge.plan("finale").boss,true);
});

test("Krakenor's chains hold against repeated attacks and reset on a healed retry",async()=>{
  const app=world([{...starter,level:100}]);
  app.bridge.write(vaultSlot());
  const result=open(app,"finale"),state=app.el("battleArena").dataset;
  await fight(app);
  assert.deepEqual(result,[false]);
  assert.equal(state.vaultChains,"2");
  await returnToWorld(app);
  assert.equal(state.vaultState,undefined);
  assert.equal(state.vaultChains,undefined);
  assert.equal(app.el("vaultBattlePulse").hidden,true);
  assert.ok(app.bridge.party("centre"));
  const retry=open(app,"finale");
  await answerVault(app,retry);
  assert.deepEqual(retry,[true]);
  assert.equal(collection(app).length,1);
});

test("Guard on the fourth knock releases one chain per cycle and gives a free strike",async()=>{
  const app=world([{...starter,level:95}]);
  app.bridge.write(vaultSlot());
  const result=open(app,"finale"),state=app.el("battleArena").dataset;
  const prompt=app.el("vaultBattlePulse"),hp=()=>app.el("playerHealthText").textContent;
  const strike=()=>app.el("attackButton").click();
  for(const chains of [2,1]){
    assert.equal(state.vaultChains,String(chains));
    if(chains===2)assert.match(prompt.textContent,/Knock 1\/4/);
    const initial=hp();
    await strike();
    if(chains===1)assert.equal(hp(),initial);
    assert.match(prompt.textContent,/Knock 2\/4/);
    await strike();
    assert.match(prompt.textContent,/Guard NEXT turn/);
    await strike();
    assert.equal(state.vaultState,"undertow");
    assert.match(prompt.textContent,/Guard now/);
    const before=hp();
    await app.el("defendButton").click();
    assert.equal(hp(),before);
    assert.match(app.el("battleLog").textContent,/Timed Guard breaks/);
    assert.equal(app.el("overloadValue").textContent,"Ready");
    assert.equal(state.vaultChains,String(chains-1));
    assert.equal(state.vaultState,"open");
    assert.match(prompt.textContent,/Free hit/);
    assert.deepEqual(result,[]);
  }
  await answerVault(app,result);
  assert.deepEqual(result,[true]);
  assert.match(prompt.textContent,/answers the fourth knock/);
});

test("Krakenor repeats a missed fourth beat and keeps the cue through a free Phase Shield",async()=>{
  const app=world([{...starter,level:90}]);
  app.bridge.write(vaultSlot({knockVersion:undefined,echoes:undefined,won:true}));
  const result=open(app,"finale"),state=app.el("battleArena").dataset;
  const panel=app.el("overloadPanel"),pulse=app.el("vaultBattlePulse");
  const action=key=>app.el(key).click();
  for(let i=0;i<3;i++)await action("defendButton");
  assert.equal(state.vaultState,"undertow");
  await action("attackButton");
  assert.match(app.el("battleLog").textContent,/Abyssal Undertow/);
  assert.equal(state.vaultChains,"2");
  for(let i=0;i<3;i++)await action("attackButton");
  assert.equal(state.vaultState,"undertow");
  assert.equal(app.el("overloadValue").textContent,"Ready");
  const cue=pulse.textContent;
  await panel.listeners.click[0]({target:{closest:()=>({dataset:{overload:"firewall"}})},currentTarget:panel});
  assert.equal(pulse.textContent,cue);
  await action("defendButton");
  assert.equal(state.vaultChains,"1");
  assert.equal(app.el("overloadValue").textContent,"Ready");
  await action("attackButton");
  assert.match(app.el("battleLog").textContent,/Open tide!/);
  await action("attackButton");
  assert.match(app.el("battleLog").textContent,/Phase Shield blocked Krakenor/);
  assert.doesNotMatch(app.el("battleLog").textContent,/Open tide!/);
  await answerVault(app,result);
  assert.deepEqual(result,[true]);
});

test("Krakenor preview leaves all rewards and story HP untouched, including the final animation",async()=>{
  const app=world([{...starter,level:80}],{manualBattleClock:true});
  app.browserWindow.matchMedia=()=>({matches:false});
  const before=Array.from(app.storage),result=[];
  assert.equal(app.bridge.practice("finale",won=>result.push(won)),true);
  await answerVault(app,result);
  assert.deepEqual(result,[true]);
  assert.equal(app.nextBattleDelay(),3600);
  assert.equal(app.el("battleResult").style.display,"none");
  assert.doesNotMatch(app.el("vaultBattlePulse").textContent,/answers the fourth knock/);
  app.advanceBattle();
  assert.equal(app.el("battleResult").style.display,"block");
  await returnToWorld(app);
  assert.deepEqual(Array.from(app.storage),before);
});

test("A solo Tideclaw or a three-member team can free Krakenor with basic attacks and Guard",async()=>{
  const fire={...starter,barcode:"5901234123457",name:"Emberfang",familyId:"fire"};
  const ice={...starter,barcode:"9900000000097",name:"Frosthorn",familyId:"ice"};
  for(const level of [86,88,90,92,95,100])for(const team of [[starter],[starter,fire,ice]]){
    const app=world(team.map(m=>({...m,level})),{random:frostRandom(level)});
    app.bridge.write(vaultSlot());
    const result=open(app,"finale");
    await answerVault(app,result);
    assert.deepEqual(result,[true],"Lv "+level+" team "+team.length);
    assert.equal(collection(app).length,team.length);
    for(const m of collection(app))assert.ok(m.level>level||m.xp>starter.xp||level===100,m.name);
    assert.equal(app.read("monsterDiscoveryExpansion")?.rivalCleared||0,0);
  }
});

test("Citadel and Vault trainers award real EXP without changing the story or inventory",async()=>{
  const app=world([{...starter,level:90}]),teams=new Set();
  const inventory=app.read("monsterInventory");
  for(let n=0;n<12;n++){
    const id="vault:"+n,save=JSON.parse(vaultSlot());
    if(n<8){save.area="awakening";save.finale={arrived:true}}
    const slot=JSON.stringify(save);
    app.bridge.write(slot);
    const plan=app.bridge.plan(id);
    assert.equal(plan.names.length,3);
    assert.ok(app.bridge.party("centre"));
    const result=open(app,id);
    teams.add(plan.trainer);
    assert.ok(app.el("battleLog").textContent.includes(plan.trainer));
    await fightWithBreaker(app,result);
    assert.deepEqual(result,[true],id);
    assert.ok(Number(metrics(app)["Squad EXP"])>0);
    await returnToWorld(app);
    assert.equal(app.bridge.read(),slot);
  }
  assert.equal(teams.size,12);
  assert.equal(collection(app).length,1);
  assert.deepEqual(app.read("monsterInventory"),inventory);
});

test("wild training is local, repeatable and only rewards EXP, with timed and rare bonuses",async()=>{
  async function train({rare=false,boost=false}={}){
    const app=world([{...starter,level:5}],{random:()=>rare?.04:.55,shopTest:{now:100}});
    const checkpoint=JSON.stringify(coastSave);
    assert.equal(app.bridge.battle("train:0",()=>assert.fail()),false,"Riven first");
    app.bridge.write(checkpoint);
    for(const id of ["train:0","train:2","train:15","train:01","train:1:rare","train:-1","train:16"]){
      assert.equal(app.bridge.plan(id),null);
      assert.equal(app.bridge.battle(id,()=>assert.fail()),false);
    }
    const training=app.bridge.plan("train:1");
    assert.equal(training.rareChance,.1);
    assert.equal(training.level,3);
    assert.equal(training.rareLevel,4);
    if(boost)app.browserWindow.shopTest.applyShopWallet({serverTime:"2026-12-28T00:00:00Z",boostUntil:"2026-12-29T00:00:00Z"});
    let first;
    for(let round=0;round<2;round++){
      const result=open(app,"train:1");
      assert.match(app.el("battleLog").textContent,rare?/Rare wild training.*Lv. 4/:/Wild training.*Lv. 3/);
      if(boost)assert.match(app.el("stBattleBoost").textContent,/24:00:00/);
      await fight(app);
      assert.deepEqual(result,[true]);
      const totals=metrics(app);
      assert.equal(totals["Honour Coins"],"+0 HC");
      assert.equal(totals["Seeker EXP"],"+0");
      assert.ok(+totals["Squad EXP"]>0);
      if(!round)first=+totals["Squad EXP"];
      await returnToWorld(app);
      assert.equal(app.bridge.read(),checkpoint);
      assert.equal(collection(app).length,1);
      assert.equal(collection(app)[0].masteryWins||0,0);
      assert.ok(app.bridge.party("centre"));
    }
    return first;
  }
  const base=await train();
  assert.equal(await train({boost:true}),base*2);
  assert.ok(await train({rare:true})>base);
});

function guardianTeam(size,level=90){
  const fire={...starter,barcode:"5901234123457",name:"Emberfang",familyId:"fire"};
  const ice={...starter,barcode:"9900000000097",name:"Frosthorn",familyId:"ice"};
  return [starter,fire,ice].slice(0,size).map(m=>({...m,level}));
}

test("all 14 guardians preserve solo Tideclaw relief and use the tested HP and pressure for pairs and trios",()=>{
  const reef=JSON.stringify({...moonSave(),area:"shrine",advice:true});
  const crater=JSON.stringify({stage:4,area:"heart",fire:{arrived:true,bridge:true}});
  // Exercise the story launcher so each fight uses its actual species, level and squad size.
  for(const [id,slot,soloHP,soloPressure,teamHP,pairPressure] of [
    ["duel:sovereign",reef,67,.70,92,.685],
    ["duel:tyrant",crater,100,.70,115,.77],
    ["duel:oak",rootSave,121,.70,192,.82],
    ["duel:raptor",stormSlot("summit"),105,.46,195,.69],
    ["duel:titan",frostSlot("icevault"),259,.86,344,.76],
    ["duel:tempest",skySlot("eye"),266,.58,512,.72],
    ["duel:archon",railSlot(),321,.70,718,.76],
    ["duel:scorpionyx",fenSlot(),400,.70,875,.74],
    ["dusk",portSlot(),480,.70,1170,.63],
    ["star",isleSlot(),475,.70,1080,.66],
    ["deep",quietSlot(),675,.70,1476,.74],
    ["kiln",bellSlot(),732,.70,1474,.75],
    ["origin",solarSlot(),766,.70,1493,.76],
    ["finale",vaultSlot(),997,.70,2181,.70]
  ])for(const size of [1,2,3]){
    const app=world(guardianTeam(size),{betaScope:false});
    app.bridge.write(slot);
    open(app,id);
    const b=app.browserWindow.__betaScopeTest.state().currentBattle;
    const hp=size===1?soloHP:teamHP;
    assert.deepEqual([b.squad.length,b.enemyHP,b.enemyMaxHP,b.arenaEncounter.pressure],
      [size,hp,hp,size===1?soloPressure:size===2?pairPressure:1],id+" squad "+size);
  }
});

test("Scorpionyx rewards a timed Guard with a stronger pair burst and the same 7% healing",async()=>{
  for(const [size,burst] of [[1,40],[2,89],[3,81]]){
    const app=world(guardianTeam(size,50));
    app.bridge.write(fenSlot());
    open(app,"duel:scorpionyx");
    await app.el("attackButton").click();
    await app.el("defendButton").click();
    assert.match(app.el("battleLog").textContent,/freed a petal/);
    const hp=()=>app.el("playerHealthText").textContent.split("/").map(x=>parseInt(x,10));
    const [before,max]=hp();
    await app.el("attackButton").click();
    assert.ok(app.el("battleLog").textContent.includes("Petal burst! +"+burst+" damage."));
    assert.equal(hp()[0]-before,Math.ceil(max*.07));
  }
});

test("Krakenor gives a capped turn 13 recovery only to trios that broke the first chain on time",async()=>{
  // Guard through ordinary turns to keep the boss healthy, then use Breaker to test below the cap.
  for(const [size,miss,attack,expected] of [
    [1,8,false,300], [2,8,false,831], [3,4,false,831],
    [3,0,false,839], [3,8,false,839], [3,8,true,824]
  ]){
    const app=world(guardianTeam(size,100));
    app.bridge.write(vaultSlot());
    const result=open(app,"finale"),state=app.el("battleArena").dataset;
    for(let turn=1;turn<=(miss?12:8);turn++){
      if(turn%4===0)assert.equal(state.vaultState,"undertow");
      const move=attack&&[5,9].includes(turn)?"breakerButton":
        turn===miss||attack&&[1,6,7,10,11].includes(turn)?"attackButton":"defendButton";
      await app.el(move).click();
      assert.deepEqual(result,[]);
    }
    assert.equal(state.vaultChains,"0");
    assert.equal(state.vaultState,"open");
    assert.ok(app.el("vaultBattlePulse").textContent.endsWith("Free hit +"+expected));
  }
});

test("Real feature shortcuts pause the same world and preserve the starter, HP and checkpoint",async()=>{
  const app=world();
  const before=app.read("scanbornLostChartV1");
  const roster=collection(app);
  const hp=app.read("scanbornStoryPartyV1");
  const first=app.el("lostChartViewport").children.at(-1);
  for(const [key,section,activity] of [
    ["rewards","home"],["trials","adventure","story"],["expeditions","adventure","expeditions"],
    ["habitats","collection"],["regions","adventure","regions"],
    ["reserve","collection"],["monsters","collection"],["lab","research"],
    ["training","training"],["breeding","collection"],["mythicals","inventory"],
    ["battles","battle"],["challenges","battle"],["online","battle"],["endgame","battle"],["market","marketplace"],["seeker","profile"]
  ]){
    assert.equal(app.bridge.visit(key),true,key);
    assert.equal(app.el(section+"Section").style.display,"block",key);
    assert.equal(app.bridge.paused,true,key);
    if(activity)assert.equal(app.el("adventureSection").dataset.activity,activity);
    if(key==="rewards")assert.equal(app.el("homeRewardCentre").open,true);
    if(key==="habitats")assert.equal(app.el("habitatPanel").hidden,false);
    if(key==="breeding")assert.equal(app.el("breedingList").hidden,false);
    if(key==="reserve"||key==="monsters")assert.equal(app.el("reserveMonstersButton")["aria-pressed"],String(key==="reserve"));
    if(key==="battles"){
      await app.el("signalTrialsButton").click();
      assert.equal(app.el("adventureSection").dataset.activity,"story");
      assert.equal(app.el("lostChartLaunch").hidden,true);
    }
    await app.el("storyReturn").click();
    assert.equal(app.bridge.paused,false,key);
    assert.equal(app.el("lostChartViewport").children.at(-1),first,key);
    assert.deepEqual(collection(app),roster,key);
    assert.deepEqual(app.read("scanbornLostChartV1"),before,key);
    assert.deepEqual(app.read("scanbornStoryPartyV1"),hp,key);
  }
});

// Comic challenges use practice settlement and must never mint an item,
// heal the stored squad or accept a request through a rewarded entry point.
for(const key of ["amara","kit","mirelle","arun","rematch","voss"])test("Story comic duel returns once with the same save · "+key,async()=>{
  const app=world([{...starter,level:100}],{storyParty:{order:[starter.barcode],hp:[[starter.barcode,0]]}});
  const before=Array.from(app.storage),events=[];
  for(const method of ["battle","rush"])assert.equal(app.bridge[method]("comic:"+key,()=>assert.fail()),false);
  assert.equal(app.bridge.practice("comic:"+key,result=>events.push(result)),true);
  assert(app.bridge.paused);
  assert.equal(app.bridge.practice("comic:"+key,()=>assert.fail()),false);
  await fight(app);
  assert.deepEqual(events,[true]);
  await returnToWorld(app);
  assert.deepEqual(Array.from(app.storage),before);
  assert.deepEqual(events,[true]);
});
