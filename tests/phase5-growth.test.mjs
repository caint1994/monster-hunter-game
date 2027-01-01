import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";

// Run the production save, menus and level logic with the in-memory smoke fixture.
const read=file=>readFileSync(new URL(file,import.meta.url),"utf8");
const smoke=read("battle-smoke.test.cjs");
const script=read("../script.js").replace("recoveryReady=true;",`
  window.growthTest={getXPRequired,estimateEssenceUse,availableEssenceChoices,openSmartEssencePlan,
    openMonsterXPFromProfile,researchPoints,trainingCrystalXP,saveExpansion,expansion:()=>expansion,
    roster:()=>collection,capsules:()=>donatedMonsters};
  recoveryReady=true;`);
const start=smoke.indexOf("function createGame("),end=smoke.indexOf("async function startGame(",start);
assert.ok(start>0&&end>start);
const createGame=vm.runInNewContext(smoke.slice(start,end)+"\ncreateGame",{script,assert,vm,URLSearchParams,queueMicrotask});
const starter={barcode:"5901234123457",name:"Emberfang",familyId:"fire",level:1,xp:0,
  geneticTrait:"Fierce",rarity:"Common",attack:15,defence:15};
const relic={claims:{gear:{kind:"equipment",gear:"relic",tier:4}},equipped:{[starter.barcode]:"gear"},eggs:{},skins:{}};
const receipt={...starter,barcode:"SEEKER-RANK-10-ESSENCE-2",donated:true,extractedEssence:"xp_refined",capsuleXP:300};
function game(roster=[starter],items={},expansion){
  const app=createGame(JSON.stringify(roster),"",null,null,JSON.stringify(items),null,null,null,null,{expansion});
  return Object.assign(app,app.browserWindow.growthTest,{
    saved:()=>JSON.parse(app.storage.get("monsterCollection")),
    items:()=>JSON.parse(app.storage.get("monsterInventory")),
    details:()=>JSON.parse(app.storage.get("monsterDiscoveryExpansion"))
  });
}
function find(node,match){
  if(match.test(node.textContent))return node;
  for(const child of node.children){
    const hit=find(child,match);if(hit)return hit;
  }
}
test("a Common starter costs 58,410 EXP even with every early promotion",()=>{
  const {getXPRequired:cost,estimateEssenceUse:estimate}=game();
  const total=rarity=>Array.from({length:99},(_,i)=>cost({level:i+1,...rarity(i+1)})).reduce((a,b)=>a+b);
  assert.equal(total(level=>({rarity:level<20?"Common":level<40?"Uncommon":level<70?"Rare":"Epic",originalRarity:"Common"})),58410);
  assert.equal(total(()=>({rarity:"Legendary"})),68310);
  assert.equal(total(()=>({rarity:"Mythical",originalRarity:"Common"})),73260);
  assert.equal(cost({level:12,rarity:"Epic",originalRarity:"invalid"}),285);
  const rare={rarity:"Epic",originalRarity:"Rare",level:70,xp:800};
  assert.equal(cost(rare),840);
  assert.equal(estimate(rare,890).level,72);
});
test("legacy over-threshold EXP rolls forward once and invalid promotion restores are rejected",async()=>{
  const member={...starter,level:40,xp:510,rarity:"Rare",originalRarity:"Common",ascendedAt:"2026-12-30T12:00:00Z"};
  const first=game([member]).saved();
  assert.equal(first[0].rarity,"Rare");
  assert.equal(first[0].level,41);
  assert.equal(first[0].xp,20);
  const loaded=game(first);
  assert.deepEqual(loaded.saved(),first);
  await loaded.restore([{...member,originalRarity:"Legendary"}]);
  assert.deepEqual(loaded.saved(),first);
  await loaded.restore([member]);
  assert.equal(loaded.saved()[0].xp,20);
});
test("inventory and extracted Essence previews and grants use the same equipment bonus",async()=>{
  for(const source of ["capsule","inventory"]){
    const app=game([starter,receipt],{xp_refined:1},relic);
    const m=app.roster()[0];
    const choices=app.availableEssenceChoices(m);
    assert.ok(choices.length===2&&choices.every(x=>x.xp===360));
    app.openMonsterXPFromProfile(m,"xp_refined",source);
    const box=app.el("trainingTarget");
    assert.ok(find(box,/\+360 (XP|EXP)/));
    assert.equal(app.items().xp_refined,1);
    assert.equal(app.capsules()[0].capsuleXP,300);
    await find(box,/^Use selected (crystals|items)$/).click();
    assert.equal(app.saved()[0].level,4);
    assert.equal(app.saved()[0].xp,30);
    assert.equal(app.saved()[1].capsuleXP,source==="capsule"?0:300);
    assert.equal(app.items().xp_refined,source==="capsule"?1:0);
  }
});
test("a level cap leaves only unspent base EXP, across single, extracted and combined use",async()=>{
  for(const source of ["inventory","capsule","plan"]){
    const recipient={...starter,level:99,xp:960};
    const app=game(source==="capsule"?[recipient,receipt]:[recipient],{xp_refined:1},relic);
    const m=app.roster()[0];
    if(source==="plan")app.openSmartEssencePlan(m);
    else app.openMonsterXPFromProfile(m,"xp_refined",source);
    const use=find(app.el("trainingTarget"),/^Use (selected|1 EXP)/);
    await use.click();
    await use.click();
    assert.equal(app.saved()[0].level,100);
    assert.equal(app.saved().length,2);
    assert.equal(app.saved()[1].capsuleXP,200);
    assert.equal(app.items().xp_refined,source==="capsule"?1:0);
    assert.equal(game(app.saved()).capsules()[0].capsuleXP,200);
  }
});
test("failed collection save returns the item and never creates a remaining balance",async()=>{
  const app=game([{...starter,level:99,xp:1078}],{xp_refined:1});
  app.openMonsterXPFromProfile(app.roster()[0],"xp_refined","inventory");
  const set=app.localStorage.setItem;
  app.localStorage.setItem=(key,value)=>{if(key==="monsterCollection")throw Error("full");return set(key,value);};
  await find(app.el("trainingTarget"),/^Use selected items$/).click();
  assert.equal(app.saved()[0].level,99);
  assert.equal(app.items().xp_refined,1);
  assert.equal(app.saved().length,1);
  assert.equal(app.capsules().length,0);
});
test("research unlocks on completion, retains past milestones and grants training bonuses without visiting the Lab",async()=>{
  const app=game([starter],{training:1},{...relic,research:["0:0","0:1","0:2","1:0","2:0"],claims:{},equipped:{}});
  assert.equal(app.researchPoints(),500);
  assert.equal(app.trainingCrystalXP(starter),60);
  assert.ok(app.saveExpansion({...app.expansion(),...relic}));
  await Promise.resolve();
  assert.equal(app.researchPoints(),600);
  assert.equal(app.trainingCrystalXP(starter),65);
  assert.equal(app.availableEssenceChoices(starter)[0].xp,78);
  assert.ok(app.details().research.includes("3:2"));
  assert.ok(app.saveExpansion({...app.expansion(),claims:{},equipped:{}}));
  await Promise.resolve();
  assert.equal(app.details().research.length,6);
  assert.equal(app.availableEssenceChoices(starter)[0].xp,65);
});
