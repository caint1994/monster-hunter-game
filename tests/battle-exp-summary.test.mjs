import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../script.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const start=source.indexOf("function battleEXPReason(");
const end=source.indexOf("function battleCoinReward(",start);
assert.ok(start>=0&&end>start,"production explanation helper exists");
const context=vm.createContext({});
vm.runInContext(source.slice(start,end),context);
test("battle modes receive correct EXP explanations",()=>{
  const samples=[
    [{towerFloor:5},"Tower challenge bonus"],
    [{championship:true},"Championship bonus"],
    [{regionIndex:0},"Regional challenge bonus"],
    [{regionIndex:null,rivalSquad:[{}]},"Rival trainer team bonus"],
    [{regionIndex:null,secretCode:"abc"},"Secret encounter bonus"],
    [{regionIndex:null},"Standard battle EXP"]
  ];
  for(const [mode,label] of samples)assert.equal(context.battleEXPReason(mode),label);
});
test("victory breakdown uses actual awarded EXP and base EXP values",()=>{
  assert.match(source,/xpResults\.push\(\{monster,before,applied,base:amount,boosted,booster:boosted-trained,levelBefore:before\.level,levelAfter:monster\.level\}\)/);
  assert.match(source,/entry\.boosted-entry\.base-\(entry\.booster\|\|0\)/);
  assert.match(source,/entry\.booster\+" EXP Booster"/);
  assert.match(source,/Total EXP awarded: \+"/);
  assert.match(source,/entry\.base\+" battle EXP"/);
  assert.match(source,/entry\.amount<entry\.boosted\?" · capped at Level 100"/);
  assert.match(source,/rewardXP\?\.saved!==false/);
});
test("unavailable saved EXP does not display an earned bonus breakdown",()=>{
  assert.match(source,/rewardXP\?\.saved===false\?\["EXP: Save unsuccessful/);
  assert.match(source,/entries:xpSaved\?xpResults\.map/);
});
test("battle EXP breakdown remains accessible and does not imply rewards outside victory",()=>{
  assert.match(html,/id="battleRewardXP" aria-label="EXP earned by each selected squad member"/);
  assert.match(source,/summary\.hidden=!won/);
});


test("victory explanation states that selected teammates earn shared, level-adjusted EXP",()=>{
  assert.match(source,/Each knockout grants full EXP to the active Scanborn and "\+Math\.round\(squadBattleShareRate\(currentBattle\)\*100\)\+"% of their own level-adjusted EXP to every other selected teammate/);
  assert.match(source,/recordSquadBattleXP\(currentBattle,recipient,Boolean\(activeRival\?\.boss\|\|currentBattle\.arenaEncounter\?\.boss\)\)/);
});

test("result overview reports only saved rewards and labels no-award cases",()=>{
  const elements=new Map();
  const node=()=>({children:[],textContent:"",append(...children){this.children.push(...children);},replaceChildren(){this.children=[];}});
  const c=vm.createContext({regions:[{name:"Ember Crater"}],document:{
    getElementById(id){if(!elements.has(id))elements.set(id,node());return elements.get(id);},
    createElement:node
  }});
  const ladderLimit=source.match(/const campaignLadderLimit=[^;]+;/)?.[0];
  assert.ok(ladderLimit,"production ladder limit available");
  vm.runInContext("const PUBLIC_BETA_CONTENT_LIMITS=false;"+ladderLimit+source.slice(source.indexOf("function battleResultContext("),source.indexOf("function renderBattleNextSteps(")),c);
  const metrics=()=>Object.fromEntries(elements.get("battleResultOverview").children.map(item=>item.children.map(child=>child.textContent)));
  const battle={standardNumber:10,rewardXP:{saved:true,entries:[{amount:50,levelBefore:5,levelAfter:6},{amount:20,levelBefore:3,levelAfter:3}]}};
  c.renderBattleResultOverview(battle,true,20,true,10);
  assert.equal(elements.get("battleResultContext").textContent,"Standard Arena · Battle 10/400");
  assert.deepEqual(metrics(),{"Squad EXP":"+70","Honour Coins":"+20 HC","Seeker EXP":"+10","Levels gained":"1"});
  c.renderBattleResultOverview({...battle,rewardXP:{saved:false,entries:[]}},true,20,false,null);
  assert.deepEqual(metrics(),{"Squad EXP":"Not saved","Honour Coins":"Not saved","Seeker EXP":"Not saved","Levels gained":"—"});
  c.renderBattleResultOverview(battle,false,20,false,null);
  assert.equal(elements.get("battleResultOverview").children[0].textContent,"No victory rewards awarded");
  c.renderBattleResultOverview({...battle,developerPractice:true},true,20,false,null);
  assert.match(elements.get("battleResultOverview").children[0].textContent,/Practice only/);
  assert.equal(c.battleResultContext({rivalLadder:true,replayStage:32}),"Rival Trainer · Replay 32/400");
  assert.equal(c.battleResultContext({regionIndex:0}),"Ember Crater");
});

test("beta result context uses the capped ladder but retains saved victory numbers",()=>{
  const ladderLimit=source.match(/const campaignLadderLimit=[^;]+;/)?.[0];
  assert.ok(ladderLimit);
  const c=vm.createContext({regions:[]});
  vm.runInContext("const PUBLIC_BETA_CONTENT_LIMITS=true;"+ladderLimit+source.slice(source.indexOf("function battleResultContext("),source.indexOf("function renderBattleNextSteps(")),c);
  const b={standardNumber:50};assert.equal(c.battleResultContext(b),"Standard Arena · Battle 50/50");assert.equal(b.standardNumber,50);
  assert.equal(c.battleResultContext({rivalLadder:true,replayStage:40}),"Rival Trainer · Replay 40/50");
});
