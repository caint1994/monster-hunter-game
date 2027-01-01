import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const script=readFileSync(new URL("../script.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const from=script.indexOf("function discoveryMilestoneSummary(");
const to=script.indexOf("function renderHomeRewardCentre(",from);
assert.ok(from>=0&&to>from,"production helper found");
const context=vm.createContext({});
vm.runInContext(script.slice(from,to),context);
const calculate=context.discoveryMilestoneSummary;
test("new users see next discovery threshold without new rewards",()=>{
  const x=calculate(0,[]);
  assert.equal(x.ready,0);assert.equal(x.next.target,25);assert.equal(x.next.coins,50);assert.equal(x.next.remaining,25);
});
test("unclaimed completed discoveries remain visible alongside next goal",()=>{
  const x=calculate(125,["discover25"]);
  assert.equal(x.ready,1);assert.equal(x.next.target,250);assert.equal(x.next.remaining,125);
});
test("claimed rewards never appear again",()=>{
  const x=calculate(500,["discover25","discover100","discover250","discover500"]);
  assert.equal(x.ready,0);assert.equal(x.next.target,1000);assert.equal(x.next.remaining,500);
});
test("completed discovery ladder has no next reward",()=>{
  const x=calculate(1001,["discover25","discover100","discover250","discover500","discover1000"]);
  assert.equal(x.ready,0);assert.equal(x.next,null);
});
test("summary only reads existing achievement data",()=>{
  const claimed=["discover25"],before=JSON.stringify(claimed);
  calculate(300,claimed);
  assert.equal(JSON.stringify(claimed),before);
  assert.match(html,/id="homeDiscoveryMilestone"/);
});

test("discovery achievement grants only existing reward with special celebration",()=>{
  const start=script.indexOf("function claimHomeMissions("),end=script.indexOf("function renderMarketplace(",start);
  assert.ok(start>0&&end>start);
  const body=script.slice(start,end);
  assert.match(body,/rewardCelebration\("DISCOVERY MILESTONE!", "\+"\+reward\+" Honour Coins"/);
  assert.match(body,/if\(!earnCoins\(reward\)\)/);
  assert.match(body,/if\(!saveMissions\(/);
  assert.match(body,/row\.dataset\.missionId=key/);
  assert.match(body,/row\.dataset\.discoveryAchievement=key/);
});
