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
  assert.match(source,/xpResults\.push\(\{monster,before,applied,base:amount,boosted,levelBefore:before\.level,levelAfter:monster\.level\}\)/);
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
  assert.match(source,/recordSquadBattleXP\(currentBattle,recipient,Boolean\(activeRival\?\.boss\)\)/);
});
