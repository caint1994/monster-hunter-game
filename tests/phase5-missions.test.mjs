import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import vm from "node:vm";

const source=readFileSync(new URL("../script.js",import.meta.url),"utf8");
function rules(from,to){
  const a=source.indexOf(from),b=source.indexOf(to,a);
  assert.ok(a>=0&&b>a);
  return source.slice(a,b);
}
const day="2026-12-31",month="2026-12",week="2026-12-28";
function sample(){
  const c=vm.createContext({
    missionDate:()=>day,missionsWritable:true,economyWritable:true,scanProgressCurrent:()=>true,
    missionState:{day,scans:5,wins:3,weekly:{week,scans:25,wins:12},season:{month,scans:60,wins:25},
      lifetimeWins:0,claimed:[],achievements:["old"],unrelated:123},
    collection:[],uniqueDiscoveryCount:()=>1,bossMedals:new Set(),championshipWins:0,
    coins:0,saves:0
  });
  c.saveMissions=next=>{c.missionState=structuredClone(next);c.saves++;return true;};
  c.earnCoins=n=>{c.coins+=n;return true;};
  vm.runInContext(rules("function seasonProgress(","function missionEvent(")+
    rules("function missionRewardPlan(","function renderMissions("),c);
  return c;
}
test("both scan thresholds remain claimable independently, with original IDs and payouts",()=>{
  const c=sample();
  const ids=["dailyEvolve","dailyScan","week-"+week+"-scan","week-"+week+"-evolve",
    "season-"+month+"-scan","season-"+month+"-evolve"],payouts=[60,40,100,100,250,200];
  for(const [i,id] of ids.entries()){
    const snapshot=c.missionClaimSnapshot();
    assert.equal(c.claimHomeMissions(snapshot,id).reward,payouts[i]);
    assert.equal(c.claimHomeMissions(snapshot,id).ok,false);
    assert.equal(c.claimHomeMissions(c.missionClaimSnapshot(),id).ok,false);
  }
  assert.equal(c.coins,750);
  assert.deepEqual(c.missionState.claimed,ids.slice(0,2));
  assert.deepEqual(c.missionState.achievements,["old",...ids.slice(2)]);
  assert.equal(c.missionState.unrelated,123);
  assert.equal(c.missionClaimSnapshot().ids.includes("discover25"),false);
});
test("Claim All previews and commits the earned seasonal badge exactly once alongside all three monthly goals",()=>{
  const c=sample(),preview=c.missionClaimSnapshot();
  assert.equal(preview.bonus,500);
  assert.equal(preview.total,150+320+1250);
  assert.equal(preview.ids.length,9);
  assert.equal(c.claimHomeMissions(preview).ok,true);
  assert.equal(c.coins,preview.total);
  assert.equal(c.saves,1);
  assert.equal(c.missionState.achievements.filter(id=>id==="season-"+month+"-badge").length,1);
  assert.equal(c.claimHomeMissions(preview).ok,false);
  assert.equal(c.claimHomeMissions(c.missionClaimSnapshot()).ok,false);
  assert.equal(c.coins,preview.total);
});
test("single monthly claims leave the badge ready, partial months never gain it early",()=>{
  const c=sample(),season="season-"+month+"-";
  c.missionState.season.scans=59;
  assert.equal(c.missionClaimSnapshot().bonus,0);
  c.claimHomeMissions(c.missionClaimSnapshot());
  assert.equal(c.coins,150+320+250+300);
  c.missionState.season.scans=60;
  const preview=c.missionClaimSnapshot();
  assert.equal(preview.total,700);
  assert.equal(c.claimHomeMissions(preview,season+"evolve").reward,200);
  const badge=c.missionClaimSnapshot();
  assert.deepEqual([...badge.ids],[season+"badge"]);
  assert.equal(badge.bonus,0);
  assert.equal(c.claimHomeMissions(badge).reward,500);
  assert.equal(c.coins,150+320+1250);
});
test("new day, stale tab, changed goals, interrupted rank or mismatched preview cannot spend a stale selection",()=>{
  for(const mutate of [
    c=>{c.missionDate=()=>"2027-01-01";},
    c=>{c.missionDate=()=>"2027-01-01";c.missionState.day=c.missionDate();},
    c=>{c.scanProgressCurrent=()=>false;},
    c=>{c.missionState.claimed=["dailyScan"];},
    c=>{c.missionState.seekerPendingRank={rank:20};},
    c=>{c.missionsWritable=false;},
    c=>{c.economyWritable=false;},
    (c,p)=>{p.total+=500;},
    (c,p)=>{p.ids[0]=p.ids[1];}
  ]){
    const c=sample(),preview=c.missionClaimSnapshot();
    mutate(c,preview);
    assert.equal(c.claimHomeMissions(preview).ok,false);
    assert.equal(c.saves,0);
    assert.equal(c.coins,0);
  }
});
test("failed coin writes restore all claim IDs and the badge, including on retry from the other screen",()=>{
  const c=sample(),preview=c.missionClaimSnapshot(),before=structuredClone(c.missionState);
  const pay=c.earnCoins;
  c.earnCoins=()=>false;
  assert.equal(c.claimHomeMissions(preview).ok,false);
  assert.deepEqual(c.missionState,before);
  c.earnCoins=pay;
  assert.equal(c.claimHomeMissions(c.missionClaimSnapshot()).ok,true);
  assert.equal(c.claimHomeMissions(preview).ok,false);
  assert.equal(c.coins,preview.total);
});

// Run the real scanner, guest receipt journal, duplicate award and mission
// settlement. Only the camera, network, DOM, storage and local day are simulated.
const smoke=readFileSync(new URL("battle-smoke.test.cjs",import.meta.url),"utf8");
const fixtureSource=smoke.slice(smoke.indexOf("function createGame("),smoke.indexOf("async function startGame("));
const physical="5901234123457", missionKey="monsterHunterMissions";
function scanGame({level=9,savedStorage,localDay=day}={}){
  const script=source.replace("function missionDate() {","function missionDate() {return "+JSON.stringify(localDay)+";")
    .replace("recoveryReady=true;","window.scanUniques=uniqueDiscoveryCount;window.setScanRPC=rpc=>registerAccountScan=rpc;recoveryReady=true;");
  const createGame=vm.runInNewContext(fixtureSource+"\ncreateGame",{script,assert,vm,URLSearchParams,queueMicrotask});
  const owned={barcode:physical,familyId:"fire",rarity:"Common",level,xp:0,attack:26,defence:18,geneticTrait:"Fierce"};
  const missions={day,scans:2,wins:1,evolutions:0,claimed:["dailyEvolve"],lifetimeWins:1,achievements:["old"],
    weekly:{week,scans:19,wins:6},season:{month,scans:49,wins:11},
    streakDay:"2026-12-30",scanStreak:6,bestScanStreak:6,seekerXP:95,seekerClaimedRank:1};
  const app=createGame(savedStorage?null:JSON.stringify([owned]),"",null,null,null,null,null,null,null,
    savedStorage?{savedStorage}:{missions,coins:45});
  return Object.assign(app,{
    state:()=>JSON.parse(app.storage.get(missionKey)),
    roster:()=>JSON.parse(app.storage.get("monsterCollection")),
    async scan(){
      app.browserWindow.showSection("scannerSection");
      await app.el("startButton").click();
      await app.scanners.at(-1).callback(physical);
    }
  });
}
function checkScanCredit(app){
  const m=app.state();
  assert.equal(m.scans,3);
  assert.equal(m.weekly.scans,20);
  assert.equal(m.season.scans,50);
  assert.equal(m.streakDay,day);
  assert.equal(m.scanStreak,7);
  assert.equal(m.bestScanStreak,7);
  assert.equal(m.seekerXP,100);
  assert.equal(m.pendingDuplicateScan,undefined);
  assert.deepEqual(m.claimed,["dailyEvolve"]);
  assert.deepEqual(m.achievements,["old"]);
  assert.equal(app.browserWindow.scanUniques(),1);
  assert.equal(app.storage.get("monsterHunterEconomy"),"45");
}

test("a matching repeat counts towards the streak and missions once, including max-level capsules",async()=>{
  for(const level of [9,100]){
    const app=scanGame({level});
    await app.scan();
    checkScanCredit(app);
    assert.match(app.el("scannerSeekerXP").textContent,/^\+5 Seeker EXP/);
    const roster=app.roster();
    assert.equal(roster[0].xp,level===100?0:41);
    if(level===100){
      assert.equal(roster.length,2);
      assert.equal(roster[1].capsuleXP,25);
      assert.equal(roster[1].extractedEssence,"xp_lesser");
    }else{
      assert.equal(roster.length,1);
      assert.equal(roster[0].scannerReceipts.length,1);
    }
    const reopened=scanGame({savedStorage:app.storage});
    await reopened.scan();
    checkScanCredit(reopened);
    assert.deepEqual(reopened.roster(),roster);
  }
});

test("interrupted preparation or collection writes earn nothing until the accepted reward is retried",async()=>{
  for(const level of [9,100])for(const failureAt of [missionKey,"monsterCollection"]){
    const app=scanGame({level}),save=app.localStorage.setItem.bind(app.localStorage);
    const previous=app.state(),roster=app.roster();
    app.localStorage.setItem=(key,value)=>{
      if(key===failureAt)throw Error("Storage full");
      save(key,value);
    };
    await app.scan();
    const {pendingDuplicateScan,...unpaid}=app.state();
    assert.deepEqual(unpaid,previous);
    assert.equal(Boolean(pendingDuplicateScan),failureAt==="monsterCollection");
    assert.deepEqual(app.roster(),roster);
    assert.equal(JSON.parse(app.storage.get("monsterHunterDailyScans")).receipts[physical].phase,"accepted");
    const retry=scanGame({savedStorage:app.storage});
    if(pendingDuplicateScan)checkScanCredit(retry);
    retry.navigator.locks={request:async(_key,settle)=>settle()};
    await retry.scan();
    checkScanCredit(retry);
  }
});

test("a failed mission commit after training recovers only the credit, exactly once across reloads",async()=>{
  for(const level of [9,100]){
    const app=scanGame({level}),save=app.localStorage.setItem.bind(app.localStorage);
    let prepared;
    app.localStorage.setItem=(key,value)=>{
      if(key===missionKey&&JSON.parse(value).scans===3)throw Error("Storage full");
      save(key,value);
      if(key===missionKey&&JSON.parse(value).pendingDuplicateScan)prepared=new Map(app.storage);
    };
    await app.scan();
    assert.equal(app.state().scans,2);
    assert.equal(app.state().seekerXP,95);
    assert.ok(app.state().pendingDuplicateScan);
    const stalled=scanGame({savedStorage:prepared});
    checkScanCredit(stalled);
    assert.deepEqual(stalled.roster(),app.roster());
    stalled.navigator.locks={request:async(_key,settle)=>settle()};
    await stalled.scan();
    checkScanCredit(stalled);
    assert.deepEqual(stalled.roster(),app.roster());
    const roster=app.roster();
    const restored=scanGame({savedStorage:app.storage});
    checkScanCredit(restored);
    await restored.scan();
    const reopened=scanGame({savedStorage:restored.storage});
    checkScanCredit(reopened);
    assert.deepEqual(reopened.roster(),roster);
    const tomorrow=scanGame({savedStorage:app.storage,localDay:"2027-01-01"});
    assert.equal(tomorrow.state().streakDay,day);
    assert.equal(tomorrow.state().season.month,month);
    assert.equal(tomorrow.state().seekerXP,100);
    assert.deepEqual(tomorrow.roster(),roster);
  }
});

test("an interrupted duplicate survives UTC reset and a restore without the device journal",async()=>{
  for(const level of [9,100]){
    const app=scanGame({level}),save=app.localStorage.setItem.bind(app.localStorage);
    let reserved;
    app.localStorage.setItem=(key,value)=>{
      save(key,value);
      if(key===missionKey&&JSON.parse(value).pendingDuplicateScan)reserved=new Map(app.storage);
    };
    await app.scan();
    checkScanCredit(app);
    for(const local of [true,false]){
      const data=new Map(reserved);
      const key="monsterHunterDailyScans";
      if(local)data.set(key,JSON.stringify({...JSON.parse(data.get(key)),day:"2000-01-01"}));
      else data.delete(key);
      const recovered=scanGame({savedStorage:data,localDay:"2027-01-01"});
      assert.equal(recovered.state().streakDay,day);
      assert.equal(recovered.state().scanStreak,7);
      assert.equal(recovered.state().seekerXP,100);
      assert.equal(recovered.state().weekly.scans,20);
      assert.equal(recovered.state().season.scans,50);
      assert.equal(recovered.state().pendingDuplicateScan,undefined);
      assert.deepEqual(recovered.roster(),app.roster());
      assert.equal(data.get(key),recovered.storage.get(key),"no daily registration during recovery");
      const again=scanGame({savedStorage:recovered.storage,localDay:"2027-01-01"});
      assert.equal(again.state().seekerXP,100);
      assert.deepEqual(again.roster(),app.roster());
    }
  }
});

test("ambiguous or mismatched reservations cannot pay out or overwrite a claim",async()=>{
  const app=scanGame(),save=app.localStorage.setItem.bind(app.localStorage);
  let reserved;
  app.localStorage.setItem=(key,value)=>{
    save(key,value);
    if(key===missionKey&&JSON.parse(value).pendingDuplicateScan)reserved=new Map(app.storage);
  };
  await app.scan();
  for(const fault of ["product","target","code","rosterVersion","ledger"]){
    const data=new Map(reserved),m=JSON.parse(data.get(missionKey));
    if(fault==="ledger")data.set("monsterRewardBarcodes",JSON.stringify([m.pendingDuplicateScan.code]));
    else m.pendingDuplicateScan[fault]="invalid";
    data.set(missionKey,JSON.stringify(m));
    const recovered=scanGame({savedStorage:data});
    assert.deepEqual(recovered.state(),m);
    assert.deepEqual(recovered.roster(),JSON.parse(data.get("monsterCollection")));
    assert.equal(recovered.storage.get("monsterHunterDailyScans"),data.get("monsterHunterDailyScans"));
  }
});

test("an interrupted account scan reuses one request and trains the original recipient once on restore",async()=>{
  for(const level of [9,100]){
    const setup=scanGame({level}),data=new Map(setup.storage),original=setup.roster();
    const earlier="0299770008938",current="0299770005203";
    original[0].barcode=earlier;
    data.set("monsterCollection",JSON.stringify(original));
    const expansion=JSON.parse(data.get("monsterDiscoveryExpansion")||'{"eggs":{},"claims":{},"skins":{},"equipped":{}}');
    expansion.scanOrigins={[earlier]:physical};
    data.set("monsterDiscoveryExpansion",JSON.stringify(expansion));
    const requests=[];
    const rpc=async(barcode,id)=>{
      assert.equal(barcode,physical);
      requests.push(id);
      if(requests.length===1)throw Error("Lost response");
      return {status:"accepted",replayed:true,rewardCode:current,rosterVersion:6,day:new Date().toISOString().slice(0,10)};
    };
    const start=savedStorage=>{
      const app=scanGame({savedStorage});
      app.browserWindow.setScanRPC(rpc);
      app.navigator.locks={request:async(_key,fn)=>fn()};
      return app;
    };
    const first=start(data);
    await first.scan();
    assert.equal(first.state().scans,2);
    const second=start(first.storage),write=second.localStorage.setItem.bind(second.localStorage);
    let reserved;
    second.localStorage.setItem=(key,value)=>{
      write(key,value);
      if(key===missionKey&&JSON.parse(value).pendingDuplicateScan)reserved=new Map(second.storage);
    };
    await second.scan();
    assert.equal(requests.length,2);
    assert.equal(requests[0],requests[1]);
    assert.equal(second.state().scans,3,second.el("status").textContent);
    checkScanCredit(second);
    assert.equal(second.roster()[0].barcode,earlier);
    assert.equal(second.roster()[0].xp,level===100?0:41);
    if(level===100)assert.equal(second.roster()[1].barcode,current);
    else assert.deepEqual(second.roster()[0].scannerReceipts,[current]);
    const restored=start(reserved);
    checkScanCredit(restored);
    assert.deepEqual(restored.roster(),second.roster());
    await restored.scan();
    checkScanCredit(restored);
    assert.equal(requests.length,2);
    assert.deepEqual(restored.roster(),second.roster());
  }
});
