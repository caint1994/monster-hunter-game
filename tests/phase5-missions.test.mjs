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
