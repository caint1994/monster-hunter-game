import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const script=readFileSync(new URL("../script.js",import.meta.url),"utf8");
const start=script.indexOf("function planNextLevelEssence(");
const end=script.indexOf("function openSmartEssencePlan(",start);
assert.ok(start>=0&&end>start,"training planner present in production");
const ctx=vm.createContext({getXPRequired:m=>(m.rarity==="Legendary"?200:100)+(m.level-1)*10});
vm.runInContext(script.slice(start,end),ctx);
const plan=ctx.planNextLevelEssence;
test("uses the exact smallest EXP combination and respects quantity",()=>{
  const m={level:1,xp:0,rarity:"Common"};
  const result=plan(m,[{id:"xp_lesser",source:"inventory",xp:25,count:3},{id:"xp_charged",source:"inventory",xp:100,count:1}]);
  assert.equal(result.total,100);assert.equal(result.count,1);
  assert.equal(result.amounts.xp_charged,1);
});
test("uses multiple items when one is insufficient",()=>{
  const m={level:1,xp:35,rarity:"Common"};
  const result=plan(m,[{id:"xp_lesser",source:"inventory",xp:25,count:3}]);
  assert.equal(result.total,75);assert.equal(result.amounts.xp_lesser,3);
  assert.equal(result.wasted,10);
});
test("avoids waste rather than automatically consuming powerful items",()=>{
  const m={level:1,xp:40,rarity:"Common"};
  const result=plan(m,[{id:"xp_lesser",source:"inventory",xp:25,count:3},{id:"xp_refined",source:"inventory",xp:300,count:1}]);
  assert.equal(result.total,75);assert.equal(result.wasted,15);assert.equal(result.count,3);
});
test("never uses extracted or legacy crystals in combined transaction",()=>{
  const m={level:1,xp:75,rarity:"Common"};
  assert.equal(plan(m,[{id:"xp_lesser",source:"capsule",xp:25,count:1},{id:"legacy_capsule",source:"legacy",xp:100,count:1}]),null);
});
test("respects inventory counts, impossible plans, max level, and remains read-only",()=>{
  const m={level:99,xp:0,rarity:"Legendary"};
  const owned=[{id:"xp_lesser",source:"inventory",xp:25,count:2}];
  const before=JSON.stringify([m,owned]);
  assert.equal(plan(m,owned),null);
  assert.equal(plan({...m,level:100},owned),null);
  assert.equal(JSON.stringify([m,owned]),before);
});
test("confirmation uses established inventory-first and collection save rollback",()=>{
  assert.match(script,/function openSmartEssencePlan\(monster\)/);
  assert.match(script,/gameStorage\.setItem\(inventoryKey,JSON\.stringify\(nextInventory\)\)/);
  assert.match(script,/if\(!saveCollection\(nextCollection\)\)/);
  assert.match(script,/gameStorage\.setItem\(inventoryKey,JSON\.stringify\(inventory\)\)/);
  assert.match(script,/Use "\+plan\.count\+" EXP item/);
});

test("level-100 preview distinguishes unusable surplus EXP from carried EXP",()=>{
  const start=script.indexOf("function estimateEssenceUse("),end=script.indexOf("function recommendEssence(",start);
  const scope=vm.createContext({rarityXP:{Common:100},getXPRequired:m=>100+(m.level-1)*10});
  vm.runInContext(script.slice(start,end),scope);
  const nearCap={level:98,xp:1050,rarity:"Common"};
  const preview=scope.estimateEssenceUse(nearCap,1500);
  assert.equal(preview.level,100);
  assert.equal(preview.wasted,400);
  assert.match(script,/const retained=planRemainder\(monster,plan,estimate\.applied\)/);
  assert.match(script,/estimate\.level===100\?"Base EXP kept":"EXP carried forward",estimate\.level===100\?retained:plan\.wasted/);
});
