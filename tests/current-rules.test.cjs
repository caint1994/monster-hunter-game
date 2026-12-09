"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","script.js"),"utf8");
// Execute actual production functions, not copies. Isolate pure rules from DOM.
function fn(name,next){
 const start=source.indexOf("function "+name+"(");
 assert.ok(start>=0,name);
 const end=source.indexOf(next,start);
 assert.ok(end>start,next);
 return source.slice(start,end);
}
const ctx=vm.createContext({ordinaryFamilies:Array.from({length:16},(_,i)=>({id:"ordinary"+i})),mythicalFamilies:Array.from({length:4},(_,i)=>({id:"myth"+i})),gearNames:Object.fromEntries(["fang","armour","core","amulet","amplifier","orb","relic","charm"].map(x=>[x,x])),rarityXP:{Common:100,Uncommon:125,Rare:150,Epic:175,Legendary:200,Mythical:250},rewardLedger:new Set(),expansion:{claims:{}},collection:[]});
vm.runInContext([
 fn("rewardHash","function discoveryHash"),fn("discoveryHash","function barcodeClaimed"),
 fn("barcodeClaimed","// Discovery expansion"),fn("expansionReward","function uniqueDiscoveryCount"),
 fn("uniqueDiscoveryCount","function showExpansionReward"),fn("rewardForBarcode","function claimEncounterBarcode"),
 fn("normalizeBarcode","function makeScanner"),fn("getStage","function getStageName"),
 fn("getXPRequired","function updateMonsterForm")
].join("\n"),ctx);
function barcode(i){const p="99"+String(i).padStart(10,"0");return p+(10-[...p].reduce((a,d,j)=>a+Number(d)*(j%2?3:1),0)%10)%10;}
test("production script parses",()=>assert.doesNotThrow(()=>new vm.Script(source)));
test("barcode formats and checksum",()=>{
 assert.equal(ctx.normalizeBarcode("5901234123457"),"5901234123457");
 assert.equal(ctx.normalizeBarcode("5901234123458"),null);
 assert.equal(ctx.normalizeBarcode("036000291452"),"0036000291452");
 assert.equal(ctx.normalizeBarcode("96385074"),"0000096385074");
 assert.equal(ctx.normalizeBarcode("abc"),null);
});
test("all 11 reward categories are deterministic and near intended odds",()=>{
 const expected={monster:40,equipment:15,item:15,encounter:10,material:5,fragment:5,key:1,essence:2,egg:3,secret:2,skin:2},counts={};
 for(let i=0;i<100000;i++){const code=barcode(i),r=ctx.rewardForBarcode(code);assert.equal(ctx.normalizeBarcode(code),code);assert.equal(JSON.stringify(r),JSON.stringify(ctx.rewardForBarcode(code)));counts[r.kind]=(counts[r.kind]||0)+1;if(r.kind==="equipment")assert.ok(r.tier>=0&&r.tier<=4);}
 assert.deepEqual(Object.keys(counts).sort(),Object.keys(expected).sort());
 for(const [kind,pct] of Object.entries(expected))assert.ok(Math.abs(counts[kind]/1000-pct)<0.8,kind+" "+counts[kind]);
});
test("claimed barcode union excludes synthetic rewards and duplicates",()=>{
 const a=barcode(1),b=barcode(2),c=barcode(3);ctx.rewardLedger.add(a);ctx.expansion.claims[b]={kind:"egg"};ctx.collection.push({barcode:a},{barcode:c},{barcode:"EGG-"+b});
 assert.equal(ctx.uniqueDiscoveryCount(),3);for(const code of [a,b,c])assert.equal(ctx.barcodeClaimed(code),true);assert.equal(ctx.barcodeClaimed(barcode(4)),false);
});
test("evolution boundaries and rarity XP",()=>{
 for(const [level,stage] of [[1,0],[9,0],[10,1],[24,1],[25,2],[100,2]])assert.equal(ctx.getStage(level),stage);
 for(const [rarity,base] of Object.entries(ctx.rarityXP)){assert.equal(ctx.getXPRequired({rarity,level:1}),base);assert.equal(ctx.getXPRequired({rarity,level:50}),base+490);}
});

vm.runInContext(fn("geneticTrait","function expansionReward"),ctx);
test("equipment bonuses match equipped type and tier only",()=>{
 ctx.gearBonuses=[5,8,12,16,20];
 const m={barcode:barcode(900)};
 ctx.expansion.equipped={[m.barcode]:"gear"};
 for(let tier=0;tier<5;tier++){
  ctx.expansion.claims.gear={kind:"equipment",gear:"fang",tier};
  assert.equal(ctx.gearFor(m,"fang"),ctx.gearBonuses[tier]/100);
  assert.equal(ctx.gearFor(m,"armour"),0);
 }
 delete ctx.expansion.equipped[m.barcode];assert.equal(ctx.gearFor(m,"fang"),0);
});
test("genetic traits are stable, bounded and absent on mythical or temporary opponents",()=>{
 const names=new Set();
 for(let i=0;i<1000;i++){
  const m={barcode:barcode(i)},t=ctx.geneticTrait(m);
  names.add(t.name);assert.ok([.05,.10].includes(t.bonus));
  assert.equal(JSON.stringify(t),JSON.stringify(ctx.geneticTrait(m)));
  assert.equal(ctx.geneBonus(m,t.name),t.bonus);
  assert.equal(ctx.geneBonus(m,"invalid"),0);
 }
 assert.equal(names.size,5);
 assert.equal(ctx.geneticTrait({barcode:"MYTHICAL-mythfire"}),null);
 assert.equal(ctx.geneticTrait({barcode:"BATTLE OPPONENT"}),null);
 assert.ok(ctx.geneticTrait({barcode:"EGG-"+barcode(1)}));
});
test("crafting charges crystals once, refuses insufficient funds and refunds failed expansion saves",()=>{
 const c=vm.createContext({expansion:{claims:{g:{kind:"equipment",gear:"fang",tier:0}}},inventory:{crystal:3},inventoryWritable:true,expansionWritable:true,gearUpgradeCosts:[3,6,12,24],gearNames:{fang:"Power Fang"},gearRarities:["Common","Uncommon","Rare","Epic","Legendary"],gearBonuses:[5,8,12,16,20],inventoryKey:"inventory",gameStorage:{setItem(){}},confirm:()=>true,alert:()=>{},rewardCelebration:()=>{},renderInventory:()=>{}});
 c.saveExpansion=next=>{c.expansion=next;return true;};
 vm.runInContext(fn("upgradeGear","function geneticTrait"),c);
 c.upgradeGear("g");assert.equal(c.inventory.crystal,0);assert.equal(c.expansion.claims.g.tier,1);
 c.upgradeGear("g");assert.equal(c.expansion.claims.g.tier,1);
 c.inventory.crystal=6;c.saveExpansion=()=>false;c.upgradeGear("g");
 assert.equal(c.inventory.crystal,6);assert.equal(c.expansion.claims.g.tier,1);
 c.expansion.claims.g.tier=4;c.upgradeGear("g");assert.equal(c.inventory.crystal,6);
});

function handler(name,ctx){
 const start=source.indexOf(name+".onclick=()=>{");
 assert.ok(start>=0);
 const end=source.indexOf("\n      };",start);
 assert.ok(end>start);
 return vm.runInContext("("+source.slice(start+name.length+9,end+8).trim()+")",ctx);
}
function hatchContext(){
 const c=vm.createContext({collection:[],evolutionQueue:[],code:"9900000000000",id:"EGG-9900000000000",r:{baseline:1},count:49,f:{id:"mythfire"},ordinaryFamilies:[{id:"fire"}],uniqueDiscoveryCount:()=>25,updateMonsterForm:()=>{},gameStorage:{setItem(){}},alert:()=>{},rememberBestiaryProgress:()=>{},renderCollection:()=>{},renderExpansionInventory:()=>{},showNextEvolution:()=>{}});
 vm.runInContext(fn("rewardHash","function discoveryHash"),c);
 return c;
}
test("mythical awakening requires 50 essence and cannot duplicate or celebrate failed saves",()=>{
 const c=hatchContext();c.code="MYTHICAL-mythfire";
 const unlock=handler("unlock",c);
 unlock();assert.equal(c.collection.length,0);
 c.count=50;c.gameStorage.setItem=()=>{throw Error("quota");};
 unlock();assert.equal(c.collection.length,0);assert.equal(c.evolutionQueue.length,0);
 c.gameStorage.setItem=()=>{};unlock();unlock();
 assert.equal(c.collection.length,1);assert.equal(c.collection[0].rarity,"Mythical");assert.equal(c.evolutionQueue.length,1);
});
test("egg requires 25 additional discoveries and hatches once after successful save",()=>{
 const c=hatchContext(),hatch=handler("hatch",c);
 hatch();assert.equal(c.collection.length,0);
 c.uniqueDiscoveryCount=()=>26;c.gameStorage.setItem=()=>{throw Error("quota");};
 hatch();assert.equal(c.collection.length,0);assert.equal(c.evolutionQueue.length,0);
 c.gameStorage.setItem=()=>{};hatch();hatch();
 assert.equal(c.collection.length,1);assert.equal(c.collection[0].barcode,c.id);
 assert.ok(["Rare","Epic","Legendary"].includes(c.collection[0].rarity));assert.equal(c.evolutionQueue.length,1);
});
