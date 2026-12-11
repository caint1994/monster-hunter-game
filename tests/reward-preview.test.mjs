import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../script.js",import.meta.url),"utf8");
const html=readFileSync(new URL("../index.html",import.meta.url),"utf8");
const begin=source.indexOf("function nextLadderMilestone(");
const end=source.indexOf("function renderNextBattleBriefing(",begin);
assert.ok(begin>=0&&end>begin,"production milestone helper available");
const context=vm.createContext({
  rivalMilestones:[{number:10,label:"Refined Essence"},{number:25,label:"Superior Essence"},{number:400,label:"Rival Champion"}],
  arenaMilestones:[[10,"Charged Essence"],[25,"Refined Essence"],[400,"Champion Scanborn"]]
});
vm.runInContext(source.slice(begin,end),context);
test("reward preview is visible in battle briefing",()=>assert.match(html,/id="nextBattleMilestone" aria-live="polite"/));
test("first standard milestone is ten victories away",()=>{
  const m=context.nextLadderMilestone("standard",0);
  assert.equal(m.number,10);assert.equal(m.remaining,10);assert.equal(m.label,"Charged Essence");
});
test("milestone progress counts remaining wins without extra rewards",()=>{
  const m=context.nextLadderMilestone("rival",24);
  assert.equal(m.number,25);assert.equal(m.remaining,1);
});
test("completed ladders show no future guaranteed milestones",()=>{
  assert.equal(context.nextLadderMilestone("standard",400),null);
  assert.equal(context.nextLadderMilestone("rival",400),null);
});
test("preview never modifies existing milestone tables",()=>{
  const before=JSON.stringify(context.rivalMilestones);
  context.nextLadderMilestone("rival",100);
  assert.equal(JSON.stringify(context.rivalMilestones),before);
});
