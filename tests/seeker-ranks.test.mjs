import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const source=readFileSync(new URL("../script.js",import.meta.url),"utf8");
function section(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+1);assert.ok(i>=0&&j>i);return source.slice(i,j);}
const clone=x=>JSON.parse(JSON.stringify(x));
function harness(initial={}){
  let failure=null,discoveryCount=initial.discoveries||0;
  const c=vm.createContext({
    missionState:clone(initial.state||{lifetimeWins:0}),collection:clone(initial.collection||[]),
    donatedMonsters:clone(initial.donated||[]),expansion:clone(initial.expansion||{claims:{}}),
    hunterCoins:initial.coins??100,missionsWritable:true,collectionWritable:true,expansionWritable:true,economyWritable:true,
    uniqueDiscoveryCount:()=>discoveryCount,bossMedals:new Set(),championshipWins:0,towerBest:()=>0,
    ordinaryFamilies:[{id:"fire"},{id:"water"}],gearNames:{fang:"Fang",armour:"Armour"},
    rewardHash:s=>[...s].reduce((n,c)=>n+c.charCodeAt(0),0),
    itemCatalog:Object.fromEntries([["xp_lesser",25],["xp_charged",100],["xp_refined",300],["xp_genesis",5000]].map(([id,xp])=>[id,{name:id,xp}])),
    updateMonsterForm:m=>{m.name=m.familyId;},rememberBestiaryProgress:()=>{}
  });
  c.barcodeClaimed=code=>c.collection.some(m=>m.barcode===code)||c.donatedMonsters.some(m=>m.barcode===code)||Object.hasOwn(c.expansion.claims,code);
  c.saveMissions=next=>{if(failure==="journal"&&next.seekerPendingRank&&!c.missionState.seekerPendingRank||failure==="final"&&!next.seekerPendingRank&&c.missionState.seekerPendingRank)return false;c.missionState=clone(next);return true;};
  c.saveCollection=()=>failure!=="collection";
  c.saveExpansion=next=>{if(failure==="gear")return false;c.expansion=clone(next);return true;};
  c.saveCoins=(value,rankClaim)=>{if(failure==="coins"||c.missionState.seekerPendingRank&&!rankClaim)return false;c.hunterCoins=value;return true;};
  vm.runInContext(section("function seekerXPForRank(","const hunterAppearanceOptions")+section("function battleSeekerXP(","function renderBattleNextSteps("),c);
  return {c,fail:value=>failure=value,discoveries:value=>discoveryCount=value,snapshot:()=>clone({state:c.missionState,collection:c.collection,donated:c.donatedMonsters,expansion:c.expansion,coins:c.hunterCoins})};
}
test("numerical rank thresholds remain exact through rank 10000 and settle at 500 EXP",()=>{
  const {c}=harness();
  for(let rank=1;rank<=10000;rank++){
    const xp=c.seekerXPForRank(rank);
    assert.equal(c.hunterRank(xp).rank,rank);
    if(rank>1)assert.equal(c.hunterRank(xp-1).rank,rank-1);
    assert.equal(c.seekerXPForRank(rank+1)-xp,Math.min(500,100+25*(rank-1)));
  }
});
test("existing titles survive one-time migration; collection dismissal cannot reduce permanent EXP",()=>{
  const h=harness({state:{lifetimeWins:4000},discoveries:20});
  assert.ok(h.c.initializeSeekerProgress());
  assert.equal(h.c.hunterRank(h.c.hunterPoints()).title,"Mythical Seeker");
  const xp=h.c.hunterPoints();
  h.discoveries(0);h.c.missionState.lifetimeWins=0;
  assert.ok(h.c.initializeSeekerProgress());assert.equal(h.c.hunterPoints(),xp);
  assert.ok(h.c.awardSeekerXP(25));assert.equal(h.c.hunterPoints(),xp+25);
  assert.equal(h.c.awardSeekerXP(-1),false);
});
test("rank reward schedule includes all recurring and milestone packages",()=>{
  const {c}=harness();
  assert.equal(c.seekerRankReward(1),null);
  assert.equal(c.seekerRankReward(2).coins,50);
  assert.equal(c.seekerRankReward(5).coins,150);
  assert.equal(c.seekerRankReward(10).coins,400);
  assert.equal(c.seekerRankReward(25).monster,"Rare");
  assert.equal(c.seekerRankReward(50).monster,"Epic");
  assert.equal(c.seekerRankReward(75).gear,4);
  assert.equal(c.seekerRankReward(100).monster,"Legendary");
  assert.ok(c.seekerRankReward(100).essences.includes("xp_genesis"));
  assert.equal(c.seekerRankReward(125).gear,4);
  assert.equal(c.seekerRankReward(150).monster,"Legendary");
});
test("38 interrupted rank packages recover without duplicate coins, monsters, gear or essence",()=>{
  const {c:rules}=harness();
  let cases=0;
  for(const rank of [2,5,10,25,50,75,100,125,150]){
    for(const failure of ["journal","collection","gear","coins","final"]){
      const expected=rules.seekerRankReward(rank);
      if(failure==="gear"&&expected.gear===null)continue;
      const h=harness({state:{seekerXP:rules.seekerXPForRank(rank),seekerClaimedRank:rank-1}});
      h.fail(failure);assert.equal(h.c.claimSeekerRank(rank),false);
      const recovered=harness(h.snapshot());
      assert.equal(recovered.c.claimSeekerRank(rank),true,rank+"/"+failure);
      assert.equal(recovered.c.claimSeekerRank(rank),false);
      const state=recovered.snapshot();
      assert.equal(state.coins,100+expected.coins);
      assert.equal(state.donated.length,expected.essences.length);
      assert.equal(state.collection.length,Number(Boolean(expected.monster)));
      assert.equal(Object.keys(state.expansion.claims).length,Number(expected.gear!==null));
      assert.equal(state.state.seekerClaimedRank,rank);
      assert.equal(state.state.seekerPendingRank,undefined);
      cases++;
    }
  }
  assert.equal(cases,38);
});
test("locked, skipped, malformed and previously claimed ranks are refused",()=>{
  const {c}=harness({state:{seekerXP:100,seekerClaimedRank:1}});
  assert.equal(c.validSeekerProgress({seekerXP:100,seekerClaimedRank:3}),false);
  assert.equal(c.validSeekerProgress({seekerXP:-1,seekerClaimedRank:1}),false);
  assert.equal(c.validSeekerProgress({seekerXP:100,seekerClaimedRank:1,seekerPendingRank:{rank:3,coinsBefore:100}}),false);
  for(const n of [1,3,2.5,"2",NaN])assert.equal(c.claimSeekerRank(n),false);
  assert.equal(c.claimSeekerRank(2),true);
  assert.equal(c.claimSeekerRank(2),false);
});
test("victory EXP distinguishes battle modes and excludes practice",()=>{
  const {c}=harness();
  for(const [battle,expected] of [[{},10],[{wildEncounter:true},15],[{secretCode:"x"},15],[{rivalSquad:[]},25],[{towerFloor:1},35],[{regionIndex:0},50],[{championship:true},75],[{developerPractice:true,championship:true},0]])assert.equal(c.battleSeekerXP(battle),expected);
  assert.match(source,/if \(won && !currentBattle\.developerPractice\) \{\s*const seekerAward=battleSeekerXP\(currentBattle\)/);
});
test("scan EXP follows the accepted random reward gate, with reduced EXP for matching duplicates",()=>{
  const scan=section("async function processDailyScan(","function makeScanner(");
  const discover=section("function discoverMonster(","let scannerBusy");
  const denied=scan.indexOf('if (result.status!=="accepted")');
  assert.ok(denied>=0);
  for (const args of ["true,result.radiantToken","false,null"]) {
    assert.ok(denied<scan.indexOf(`discoverMonster(rewardCode,result.day,barcode,${args},result.rosterVersion)`));
  }
  const duplicate=section("function duplicateRecipient(","function discoverMonster(");
  assert.match(duplicate,/physicalBarcode!==monster\.barcode/);
  assert.match(discover,/const duplicate=duplicateRecipient\(monster,physicalBarcode\)/);
  assert.match(discover,/if\(!saveDuplicateTraining\(duplicate,monster,receipt\)\)[\s\S]*?return;[\s\S]*?const credited=settleDuplicateMission\(\)/);
  assert.match(duplicate,/if\(!addXP\(duplicate,duplicateScanXP\(duplicate.level\),receipt\)\)[\s\S]*?return missionEvent\("scans",5,code\)/);
  assert.equal([...source.matchAll(/missionEvent\("scans",25\)/g)].length,4);
});

test("random scan claims credit 5 Seeker EXP for matching duplicates and 25 for new discoveries, once per receipt",async()=>{
  const physical="5901234123457",previouslyClaimed="5901234123459",fresh="5901234123458";
  const {c}=harness({state:{seekerXP:0,seekerClaimedRank:1},collection:[{barcode:physical,level:25,name:"fire",rarity:"Common",familyId:"fire",xp:0}]});
  const seen=new Map(),known=new Set([physical,previouslyClaimed]),notices=[],rejections=[];
  let day=new Date().toISOString().slice(0,10);let id=0,saveFails=false;const storage=new Map();
  const outcome=status=>({status,day,replayed:false});
  const rewardCode=n=>{const body="029977"+String(n).padStart(6,"0");return body+(10-[...body].reduce((sum,d,i)=>sum+Number(d)*(i%2?3:1),0)%10)%10;};
  const register=async(barcode,request,locallyClaimed)=>{
    assert.equal(locallyClaimed,false);
    if(seen.has(barcode)){const prior=seen.get(barcode);return prior.request===request?{...prior.result,replayed:true}:outcome("already_scanned_today");}
    const result={...outcome("accepted"),rewardCode:rewardCode(++id),rosterVersion:3};
    seen.set(barcode,{request,result});return result;
  };
  const noop=()=>{};
  Object.assign(c,{
    firstHuntBarcode:"0200000000035",firstHuntCamera:false,inventoryWritable:true,scannerRevealActive:false,
    secureWild:null,secureWildPending:()=>false,
    registerAccountScan:register,showScanRejection:(_barcode,status)=>rejections.push(status),
    developerScannerSandbox:()=>false,
    Date:class extends Date{constructor(){super(day+"T12:00:00Z");}},navigator:{locks:null},testMode:true,
    gameStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},
    rewardForBarcode:()=>({kind:"monster"}),crypto:{randomUUID:()=>"01234567-0123-4123-8123-"+String(++id).padStart(12,"0")},
    barcodeClaimed:code=>known.has(code)||c.collection.some(m=>m.barcode===code||(m.scannerReceipts||[]).includes(code)),
    showScannerResult:noop,startSharedScan:()=>({}),playGameSound:noop,gameVibrate:noop,barcodeNumber:{},
    clearScannerFeedback:noop,researchPoints:()=>0,discoveryHash:()=>0,monsterPanel:{replaceChildren:noop},
    createArtwork:()=>({}),scanBornDexAction:noop,recordDiscovery:noop,countSharedDiscovery:noop,openScannerReveal:noop,discoveryReveal:noop,
    addXP:(m,n,receipt)=>{if(saveFails)return false;m.xp=(m.xp||0)+n;receipt.applied=n;return true;},
    showDiscovery:(m)=>{c.collection.push(m);return c.awardSeekerXP(25);},
    showInventoryRewardBlocked:noop,showClaimedBarcode:noop,
    document:{getElementById:()=>null,createElement:()=>({textContent:""})},statusText:{},scannerFeedback:noop,
    refreshScannerEnergy:noop,refreshScannerPanelBatch:noop,showFirstHuntDiscovery:noop
  });
  c.showSeekerScanXP=amount=>notices.push(amount);
  c.missionDate=()=>day;
  Object.assign(c.missionState,{day,scans:0,wins:0,evolutions:0});
  vm.runInContext(section("function refreshMissionDay(","function seekerXPForRank("),c);
  vm.runInContext(section("function savedRosterVersion(","if (testMode)"),c);
  vm.runInContext(section("function duplicateScanXP(","let scannerBusy")+section("function normalizeBarcode","  const energyDisplay")+section('const dailyScanKey',"  function showScanRejection")+section("async function processDailyScan(","function makeScanner("),c);
  saveFails=true;await c.processDailyScan(physical);
  assert.equal(c.hunterPoints(),0);assert.equal(c.collection[0].scannerReceipts,undefined);
  assert.equal(c.missionsWritable,false);
  assert.equal(c.missionState.pendingDuplicateScan.product,physical);
  const issued=id;
  // Reopening with writable storage must settle the original draw before the next scan.
  saveFails=false;c.missionsWritable=true;
  assert.equal(c.settleDuplicateMission(),true);
  assert.equal(c.settleDuplicateMission(),true);
  assert.equal(id,issued);
  assert.equal(c.missionState.pendingDuplicateScan,undefined);
  assert.equal(c.missionState.scans,1);
  assert.equal(c.hunterPoints(),5);assert.equal(c.collection[0].xp,73);assert.equal(c.collection[0].scannerReceipts.length,1);
  assert.deepEqual(notices,[5]);
  await c.processDailyScan(physical);assert.equal(c.hunterPoints(),5);assert.equal(rejections.at(-1),"already_scanned_today");
  await c.processDailyScan(fresh);assert.equal(c.hunterPoints(),30);
  await c.processDailyScan(previouslyClaimed);assert.equal(c.hunterPoints(),55,"Historically claimed physical codes are eligible again");
  c.registerAccountScan=async()=>outcome("insufficient_energy");
  await c.processDailyScan("5901234123451");assert.equal(c.hunterPoints(),55);assert.equal(rejections.at(-1),"insufficient_energy");
  c.registerAccountScan=async()=>{throw Error("offline");};await c.processDailyScan("5901234123450");assert.equal(c.hunterPoints(),55);
  seen.clear();day=new Date(Date.parse(day+"T00:00:00Z")+86400000).toISOString().slice(0,10);c.registerAccountScan=register;
  await c.processDailyScan(physical);assert.equal(c.hunterPoints(),60);
});

test("rank Essence receipts never unlock BornDex species, but earned and donated monsters do",()=>{
  const h=harness({state:{seekerXP:100,seekerClaimedRank:1}}),c=h.c;
  Object.assign(c,{bestiarySeen:new Set(),knownForms:new Set(["fire","water"]),canonicalForm:n=>n,getFamily:m=>({forms:[{name:m.familyId}]})});
  vm.runInContext(section("function visibleBestiaryForms(","function rememberBestiaryProgress("),c);
  assert.equal(c.claimSeekerRank(2),true);
  assert.equal(c.donatedMonsters.length,1);
  assert.equal(c.visibleBestiaryForms().size,0);
  c.donatedMonsters[0].capsuleXP=0;
  assert.equal(c.visibleBestiaryForms().size,0,"Consumed receipts remain excluded");
  c.collection.push({barcode:"SEEKER-RANK-25-MONSTER",familyId:"fire",name:"fire"});
  assert.deepEqual([...c.visibleBestiaryForms()],["fire"]);
  const earned=c.collection.pop();c.donatedMonsters.push({...earned,donated:true,capsuleXP:100});
  c.donatedMonsters.push({barcode:"5901234123457",familyId:"water",name:"water",donated:true,capsuleXP:0});
  assert.deepEqual([...c.visibleBestiaryForms()].sort(),["fire","water"]);
});

test("upgraded ordinary rewards scale at rank boundaries and legacy pending claims keep original package",()=>{
 const {c}=harness();
 for(const [rank,coins,id] of [[24,50,"xp_lesser"],[26,75,"xp_lesser"],[51,100,"xp_charged"],[101,125,"xp_charged"],[201,150,"xp_charged"]]){assert.equal(c.seekerRankReward(rank).coins,coins);assert.equal(c.seekerRankReward(rank).essences[0],id);}
 for(const rank of [25,50,75,100,150,200]){
  const old=c.seekerRankReward(rank,1);
  for(const paid of [false,true]){
   const h=harness({state:{seekerXP:c.seekerXPForRank(rank),seekerClaimedRank:rank-1,seekerPendingRank:{rank,coinsBefore:100}},coins:100+(paid?old.coins:0)});
   assert.ok(h.c.validSeekerProgress(h.c.missionState));
   assert.ok(h.c.claimSeekerRank(rank));assert.equal(h.c.hunterCoins,100+old.coins);assert.equal(h.c.donatedMonsters[0].extractedEssence,"xp_lesser");assert.equal(h.c.claimSeekerRank(rank),false);
  }
 }
});

test("batch claims are sequential, bounded, and resume after failure",()=>{
 const {c:rules}=harness();const h=harness({state:{seekerXP:rules.seekerXPForRank(50),seekerClaimedRank:1}});
 h.fail("coins");assert.equal(h.c.claimSeekerRankBatch().blocked,true);assert.equal(h.c.missionState.seekerClaimedRank,1);
 const recovered=harness(h.snapshot());assert.equal(recovered.c.claimSeekerRankBatch().claimed,20);assert.equal(recovered.c.missionState.seekerClaimedRank,21);
 assert.equal(recovered.c.claimSeekerRankBatch().claimed,20);assert.equal(recovered.c.claimSeekerRankBatch().claimed,9);assert.equal(recovered.c.claimSeekerRankBatch().claimed,0);
 assert.equal(recovered.c.hunterCoins,100+Array.from({length:49},(_,i)=>rules.seekerRankReward(i+2).coins).reduce((a,b)=>a+b,0));
});

