import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

const source=readFileSync(new URL("../script.js",import.meta.url),"utf8");
const start=source.indexOf("function estimateEssenceUse(");
const end=source.indexOf("function openMonsterXPFromProfile(",start);
assert.ok(start>0&&end>start,"recommendation functions exist in production script");
const inventory={xp_lesser:2,xp_charged:1,xp_refined:1};
const itemCatalog={
  xp_lesser:{xp:25,name:"LESSER ESSENCE"},
  xp_charged:{xp:100,name:"CHARGED ESSENCE"},
  xp_refined:{xp:300,name:"REFINED ESSENCE"}
};
const context=vm.createContext({
  rarityXP:{Common:100,Legendary:200},
  getXPRequired:m=>(m.rarity==="Legendary"?200:100)+(m.level-1)*10,
  inventory,itemCatalog,itemIDs:Object.keys(itemCatalog),
  extractedTierCount:()=>0,legacyCapsules:()=>[],gearFor:()=>0,geneBonus:()=>0
});
vm.runInContext(source.slice(start,end),context);
const options=context.availableEssenceChoices;

test("profile recommendation previews without touching items or save data",()=>{
  const monster={barcode:"123",level:1,xp:80,rarity:"Common"};
  const before=JSON.stringify([monster,inventory]);
  const item=context.recommendEssence(monster,options(monster));
  assert.equal(item.id,"xp_lesser");
  assert.equal(item.level,2);
  assert.equal(item.applied,25);
  assert.equal(item.wasted,0);
  assert.equal(JSON.stringify([monster,inventory]),before);
});
test("recommendation prefers a levelling item over one that cannot reach next level",()=>{
  const monster={level:1,xp:0,rarity:"Legendary"};
  const choice=context.recommendEssence(monster,options(monster));
  assert.equal(choice.id,"xp_refined");
  assert.equal(choice.level,2);
});
test("near level 100, recommend the item with the least wasted experience",()=>{
  const monster={level:99,xp:1070,rarity:"Common"};
  // Only 10 XP remains until level 100; the smallest item wastes the least.
  const item=context.recommendEssence(monster,options(monster));
  assert.equal(item.id,"xp_lesser");
  assert.equal(item.level,100);
  assert.ok(item.wasted>=0);
});
test("legacy and extracted capsules retain their respective safe inventory routes",()=>{
  context.extractedTierCount=id=>id==="xp_charged"?1:0;
  context.legacyCapsules=()=>[{capsuleXP:60},{capsuleXP:60}];
  const choices=options({level:2,xp:0,rarity:"Common"});
  assert.ok(choices.some(item=>item.id==="xp_charged"&&item.source==="capsule"&&item.xp===100));
  assert.ok(choices.some(item=>item.id==="legacy_capsule"&&item.source==="legacy"&&item.count===2));
});
test("max-level monsters do not receive essence recommendations",()=>{
  assert.equal(context.recommendEssence({level:100,xp:0,rarity:"Common"},options({level:100,xp:0,rarity:"Common"})),null);
});
test("profile quick action previews before opening the existing inventory picker",()=>{
  assert.match(source,/function expUpgrade\(monster\)/);
  assert.match(source,/const recommended=recommendEssence\(monster,current\)/);
  assert.match(source,/item\.onclick=\(\)=>openMonsterXPFromProfile\(monster,choice\.id,choice\.source,choice\.baseXP\)/);
  assert.match(source,/if\(id==="legacy_capsule"\|\|source==="capsule"/);
});
