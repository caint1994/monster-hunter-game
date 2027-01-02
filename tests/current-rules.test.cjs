"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const source=fs.readFileSync(path.join(__dirname,"..","script.js"),"utf8");
// Execute actual production functions, not copies. Isolate pure rules from DOM.
function fn(name,next){
 const start=source.indexOf("function "+name+"(");
 assert.ok(start>=0,name);
 const end=source.indexOf(next,start);
 assert.ok(end>start,next);
 if(name==="normalizeBarcode"){let depth=0,open=source.indexOf("{",start);for(let i=open;i<source.length;i++){if(source[i]==="{")depth++;else if(source[i]==="}"&&--depth===0)return source.slice(start,i+1);}}
 return source.slice(start,end);
}
const rosterRules=source.slice(source.indexOf("const families = ["),source.indexOf("  if (testMode) {",source.indexOf("const families = [")));
const ctx=vm.createContext({statCrystalKeys:["hp","attack","defence","specialAttack","specialDefence","speed"],ordinaryFamilies:Array.from({length:16},(_,i)=>({id:"ordinary"+i})),mythicalFamilies:Array.from({length:4},(_,i)=>({id:"myth"+i})),gearNames:Object.fromEntries(["fang","armour","core","amulet","amplifier","orb","relic","charm"].map(x=>[x,x])),rarityXP:{Common:100,Uncommon:125,Rare:150,Epic:175,Legendary:200,Mythical:250},rewardLedger:new Set(),expansion:{claims:{}},collection:[],donatedMonsters:[]});
vm.runInContext([
 rosterRules,fn("rewardHash","function discoveryHash"),fn("discoveryHash","function barcodeClaimed"),
 fn("barcodeClaimed","// Discovery expansion"),fn("expansionReward","function uniqueDiscoveryCount"),
 fn("uniqueDiscoveryCount","function showExpansionReward"),fn("rareDiscoveryReward","function rewardForBarcode"),fn("rewardForBarcode","function restoreWildEncounter"),
 fn("normalizeBarcode","function makeScanner"),fn("getStageName","function getXPRequired"),
 fn("getXPRequired","\n  // V112: species base stats in HP")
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
test("all 9 non-mythical reward categories are deterministic from a fixed reward receipt and near intended odds",()=>{
 const expected={monster:40,equipment:15,item:15,encounter:10,material:7,fragment:7,key:1,egg:3,secret:2},counts={};
 for(let i=0;i<100000;i++){const code=barcode(i),r=ctx.rewardForBarcode(code);assert.equal(ctx.normalizeBarcode(code),code);assert.equal(JSON.stringify(r),JSON.stringify(ctx.rewardForBarcode(code)));counts[r.kind]=(counts[r.kind]||0)+1;if(r.kind==="equipment")assert.ok(r.tier>=0&&r.tier<=4);}
 assert.deepEqual(Object.keys(counts).sort(),Object.keys(expected).sort());
 for(const [kind,pct] of Object.entries(expected))assert.ok(Math.abs(counts[kind]/1000-pct)<0.8,kind+" "+counts[kind]);
});
test("claimed barcode union excludes synthetic rewards and duplicates",()=>{
 const a=barcode(1),b=barcode(2),c=barcode(3);ctx.rewardLedger.add(a);ctx.expansion.claims[b]={kind:"egg"};ctx.collection.push({barcode:a},{barcode:c},{barcode:"EGG-"+b});
 assert.equal(ctx.uniqueDiscoveryCount(),3);for(const code of [a,b,c])assert.equal(ctx.barcodeClaimed(code),true);assert.equal(ctx.barcodeClaimed(barcode(4)),false);
});
test("repeat reward identities count as one physical barcode and duplicate receipts stay claimed",()=>{
 const a=barcode(101),b=barcode(102),physical=barcode(100);
 const saved={...ctx.expansion};const initial=ctx.uniqueDiscoveryCount();
 ctx.expansion.scanOrigins={[a]:physical,[b]:physical};ctx.collection.push({barcode:a,scannerReceipts:[b]});
 assert.equal(ctx.uniqueDiscoveryCount(),initial+1);assert.equal(ctx.barcodeClaimed(b),true);assert.equal(ctx.uniqueDiscoveryCount(b),initial+1);
 ctx.collection.pop();delete ctx.expansion.scanOrigins;
});
test("standalone species and rarity XP",()=>{
 for(const level of [1,9,10,24,25,100])assert.equal(ctx.getStageName(level),"STANDALONE");
 for(const [rarity,base] of Object.entries(ctx.rarityXP)){assert.equal(ctx.getXPRequired({rarity,level:1}),base);assert.equal(ctx.getXPRequired({rarity,level:50}),base+490);}
});

vm.runInContext(fn("geneticTrait","function expansionReward"),ctx);
const gearRules=source.slice(source.indexOf("const gearBonuses="),source.indexOf("let expansion=",source.indexOf("const gearBonuses=")));
vm.runInContext(gearRules,ctx);
test("equipment bonuses match equipped type and tier only",()=>{
 const expected={fang:[4,6,9,12,15],armour:[4,6,9,11,13],core:[5,8,10,12,15],amulet:[2,4,6,8,10],amplifier:[4,6,9,12,20],orb:[3,5,7,10,18],relic:[5,8,12,16,20],charm:[5,8,12,16,20],lens:[3,5,7,10,12],scope:[2,4,6,8,15]};
 const m={barcode:barcode(900)};
 ctx.expansion.equipped={[m.barcode]:"gear"};
 for(const [kind,values] of Object.entries(expected))for(let tier=0;tier<5;tier++){
  ctx.expansion.claims.gear={kind:"equipment",gear:kind,tier};
  for(const other of Object.keys(expected))assert.equal(ctx.gearFor(m,other),other===kind?values[tier]/100:0);
  ctx.expansion.claims.gear.used=true;
  assert.equal(ctx.gearFor(m,kind),0,"A stale equipment link cannot activate a recycled piece");
 }
 delete ctx.expansion.equipped[m.barcode];assert.equal(ctx.gearFor(m,"fang"),0);
});
test("tactical equipment previews reflect draft moves, role and opening Signal without changing ownership",()=>{
 const m={barcode:"preview",level:50,role:"support"},expansion={claims:{item:{kind:"equipment",gear:"amulet",tier:4}},equipped:{}};
 const c=vm.createContext({expansion,getRole:m=>m.role,monsterStats:()=>({hp:100}),geneBonus:()=>0,moveTitle:(_m,key)=>key});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("const startingMoves=",start);
 assert.ok(start>=0&&end>start);
 vm.runInContext([gearRules,fn("gearFor","const gearEffects"),fn("gearTacticalNote","function gearLocked"),source.slice(start,end)].join("\n"),c);
 const note=(kind,keys=["physical","energy","slam","breaker"])=>{expansion.claims.item.gear=kind;return c.gearTacticalNote(m,"item",keys)};
 assert.match(note("amulet"),/25%.*40 Signal/);
 m.role="attacker";assert.match(note("amulet"),/no combat effect/);
 assert.match(note("core"),/Maximum HP: 110/);
 assert.match(note("amplifier"),/20 → 40.*energy/);
 assert.match(note("charm",["physical","slam","breaker","cleave"]),/No selected energy moves/);
 assert.match(note("lens",["physical"]),/100% base accuracy/);
 assert.match(note("scope"),/15 percentage points/);
 assert.match(note("relic"),/20% earned EXP/);
 m.role="disruptor";assert.match(note("orb"),/53 enemy Signal/);
 assert.deepEqual(expansion.equipped,{});
 assert.match(c.roleActionLabel(m),/35/);
 expansion.equipped[m.barcode]="item";assert.match(c.roleActionLabel(m),/53/);
 m.role="support";assert.match(c.roleActionLabel(m),/15%/);
 expansion.claims.item.gear="amulet";assert.match(c.roleActionLabel(m),/25%/);
});
test("actual role ability previews use live HP, living allies and available enemy Signal",()=>{
 const m={barcode:"preview-live",role:"support"},expansion={claims:{item:{kind:"equipment",gear:"amulet",tier:4}},equipped:{[m.barcode]:"item"}};
 const c=vm.createContext({expansion,getRole:m=>m.role});
 vm.runInContext([gearRules,fn("gearFor","const gearEffects"),fn("roleActionLabel","function gearLocked")].join("\n"),c);
 const b={player:m,playerHP:60,playerMaxHP:100,activeSquadIndex:1,enemySignal:12,squad:[{hp:99,maxHP:100},{hp:100,maxHP:100},{hp:0,maxHP:100}]};
 const before=JSON.stringify(b);
 assert.equal(c.roleActionPreview(b).label,"TEAM HEAL +26 HP • 40 SIGNAL");
 assert.equal(c.roleActionPreview(b).available,true);
 assert.equal(JSON.stringify(b),before);
 b.playerHP=100;b.squad[0].hp=100;
 assert.equal(c.roleActionPreview(b).available,false);
 assert.match(c.roleActionPreview(b).label,/FULL HP/);
 m.role="disruptor";expansion.claims.item.gear="orb";
 for(const [signal,drain] of [[0,0],[12,12],[47,47],[53,53],[100,53]]){
  b.enemySignal=signal;
  assert.equal(c.roleActionPreview(b).label,"SIGNAL JAM −"+drain+" • 40 SIGNAL");
  assert.equal(c.roleActionPreview(b).available,true);
  assert.equal(b.enemySignal,signal);
 }
 m.role="tank";assert.equal(c.roleActionPreview(b).label,"FORTIFY • 40 SIGNAL");
 m.role="attacker";assert.equal(c.roleActionPreview(b).label,"POWER STRIKE • 40 SIGNAL");
});
test("tactical equipment uses correct accuracy and critical-hit thresholds at every tier",()=>{
 const m={barcode:"tactical-test"},other={barcode:"unequipped"},expansion={claims:{item:{kind:"equipment",gear:"lens",tier:0}},equipped:{[m.barcode]:"item"}};
 let blind=false;
 const c=vm.createContext({expansion,combatCondition:monster=>blind&&monster===m?{kind:"blindness"}:null});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("function useCoreMove(",start);
 assert.ok(start>=0&&end>start);
 vm.runInContext([gearRules,fn("gearFor","const gearEffects"),source.slice(start,end),"this.moves=coreMoves;"].join("\n"),c);
 for(const [kind,values] of [["lens",[3,5,7,10,12]],["scope",[2,4,6,8,15]]]){
  expansion.claims.item.gear=kind;
  for(let tier=0;tier<5;tier++){
   expansion.claims.item.tier=tier;
   for(const [key,move] of Object.entries(c.moves)){
    for(const isBlind of [false,true]){
     blind=isBlind;
     assert.equal(c.moveAccuracy(key,m),Math.min(100,move.accuracy+(kind==="lens"?values[tier]:0)-(blind?20:0)));
     assert.equal(c.moveAccuracy(key,other),move.accuracy);
     assert.equal(c.moveCrit(key,m),Math.min(100,move.crit+(kind==="scope"?values[tier]:0)));
     assert.equal(c.moveCrit(key,other),move.crit);
    }
   }
  }
 }
 blind=false;expansion.claims.item={kind:"equipment",gear:"lens",tier:4};
 assert.equal(c.rollCoreHit("slam",100,()=>.91,m).damage,100);
 assert.equal(c.rollCoreHit("slam",100,()=>.92,m).damage,0);
 expansion.claims.item={kind:"equipment",gear:"scope",tier:4};
 assert.equal(c.rollCoreHit("physical",100,()=>.199,m).damage,150);
 assert.equal(c.rollCoreHit("physical",100,()=>.20,m).damage,100);
});
test("tactical squad equipment respects role, living allies, Signal caps and action cost",()=>{
 const m={barcode:"role-gear"},expansion={claims:{item:{kind:"equipment",gear:"amulet",tier:0}},equipped:{[m.barcode]:"item"}};
 const p=source.indexOf('const roleMoveButton=document.getElementById("roleMoveButton");'),q=source.indexOf("const collectionRoleFilter=",p);
 assert.ok(p>=0&&q>p);
 let click,role,damage,ended;
 const c=vm.createContext({expansion,document:{getElementById:()=>({addEventListener:(e,fn)=>click=fn})},battleFinished:false,getRole:()=>role,jamSpecial:()=>"",storeActiveSquadState:()=>{},playerConditionAllowsAction:()=>true,powerStrikeDamage:()=>29,getMoveDamage:()=>17,applyPlayerAttack:d=>damage=d,playerIsDefending:false,gainSignal:()=>{},battleEffect:()=>{},endPlayerTurn:()=>ended++,updateBattleHealth:()=>{},renderSquadRoster:()=>{},battleLog:{}});
 vm.runInContext([gearRules,fn("gearFor","const gearEffects"),source.slice(p,q)].join("\n"),c);
 for(const [kind,expectedRole,values] of [["amulet","support",[2,4,6,8,10]],["orb","disruptor",[3,5,7,10,18]]]){
  expansion.claims.item.gear=kind;role=expectedRole;
  for(let tier=0;tier<5;tier++){
   expansion.claims.item.tier=tier;
   for(const signal of [0,39,40,100])for(const enemySignal of [10,100]){
    ended=damage=0;
    const squad=[{hp:50,maxHP:100},{hp:95,maxHP:100},{hp:0,maxHP:100}];
    const b=c.currentBattle={player:m,enemy:{},playerHP:50,enemyHP:100,playerSignal:signal,enemySignal,squad,activeSquadIndex:0};
    click();
    if(signal<40){assert.equal(b.playerSignal,signal);assert.equal(damage+ended,0);assert.deepEqual(squad.map(x=>x.hp),[50,95,0]);continue;}
    assert.equal(b.playerSignal,signal-40);
    if(kind==="amulet"){assert.deepEqual(squad.map(x=>x.hp),[50+Math.ceil(100*(.15+values[tier]/100)),100,0]);assert.equal(b.playerHP,squad[0].hp);assert.equal(ended,1);assert.equal(b.enemySignal,enemySignal);}
    else{assert.equal(b.enemySignal,Math.max(0,enemySignal-35-values[tier]));assert.equal(damage,17);assert.deepEqual(squad.map(x=>x.hp),[50,95,0]);}
   }
  }
 }
 role="support";expansion.claims.item={kind:"equipment",gear:"orb",tier:4};ended=0;
 const squad=[{hp:50,maxHP:100},{hp:100,maxHP:100},{hp:0,maxHP:100}];
 c.currentBattle={player:m,enemy:{},playerHP:50,enemyHP:100,playerSignal:40,enemySignal:100,squad,activeSquadIndex:0};click();
 assert.equal(squad[0].hp,65);assert.equal(c.currentBattle.enemySignal,100);
});
test("Experience Relic boosts earned XP at all five tiers and preserves level caps and failed saves",()=>{
 const expansion={claims:{item:{kind:"equipment",gear:"relic",tier:0}},equipped:{}};
 let saved=true,finishes=0;
 const c=vm.createContext({expansion,rarityXP:{Common:100},geneticTrait:()=>null,
  updateMonsterForm:()=>{},saveCollection:()=>saved,finishMonsterXP:()=>finishes++});
 vm.runInContext([gearRules,fn("getXPRequired","\n  // V112: species base stats in HP"),
  fn("geneBonus","function gearFor"),fn("gearFor","const gearEffects"),
  fn("applyMonsterXP","function finishMonsterXP"),fn("addXP","function monsterBusy")].join("\n"),c);
 const make=()=>({barcode:"test-relic",level:50,rarity:"Common",xp:0,attack:100,defence:100});
 const expected=[107,110,114,118,122]; // ceil(101 EXP * each equipment multiplier)
 for(let tier=0;tier<5;tier++){
  expansion.claims.item.tier=tier;
  const m=make();
  expansion.equipped[m.barcode]="item";
  assert.equal(c.addXP(m,101),true);
  assert.equal(m.xp,expected[tier]);
 }
 const m=make();
 delete expansion.equipped[m.barcode];assert.equal(c.addXP(m,101),true);assert.equal(m.xp,101);
 expansion.equipped[m.barcode]="item";
 expansion.claims.item.gear="fang";assert.equal(c.addXP(m,101),true);assert.equal(m.xp,202);
 expansion.claims.item.gear="relic";
 saved=false;const before={...m};assert.equal(c.addXP(m,101),false);assert.deepEqual(m,before);
 saved=true;const max={...make(),level:99,xp:1079};assert.equal(c.addXP(max,101),true);assert.equal(max.level,100);assert.equal(max.xp,0);
 assert.equal(c.addXP(max,101),true);assert.equal(max.xp,0);
 assert.equal(finishes,8);
});
test("genetic traits are stable, bounded and absent on mythical or temporary opponents",()=>{
 const names=new Set();
 for(let i=0;i<1000;i++){
  const m={barcode:barcode(i)},t=ctx.geneticTrait(m);
  names.add(t);assert.ok(["Fierce","Resilient","Gifted","Adaptable","Energetic","Mutated"].includes(t));
  assert.equal(t,ctx.geneticTrait(m));
  assert.equal(ctx.geneBonus(m,"Ferocious"),["Fierce","Mutated"].includes(t)?.05:t==="Adaptable"?.03:0);
  assert.equal(ctx.geneBonus(m,"Resilient"),["Resilient","Mutated"].includes(t)?.05:t==="Adaptable"?.03:0);
  assert.equal(ctx.geneBonus(m,"Focused"),t==="Energetic"?.10:0);
  assert.equal(ctx.geneBonus(m,"invalid"),0);
 }
 assert.equal(names.size,6);
 assert.equal(ctx.geneticTrait({barcode:"MYTHICAL-mythfire"}),null);
 assert.equal(ctx.geneticTrait({barcode:"BATTLE OPPONENT"}),null);
 assert.ok(ctx.geneticTrait({barcode:"EGG-"+barcode(1)}));
});
function gearFixture(crystal=3,tier=0){
 const inventoryKey="monsterInventory",expansionKey="monsterDiscoveryExpansion";
 const inventory={crystal,potion:11},expansion={claims:{g:{kind:"equipment",gear:"fang",tier}},equipped:{partner:"g"}};
 const disk=new Map([[inventoryKey,JSON.stringify(inventory)],[expansionKey,JSON.stringify(expansion)]]);
 const history=[];
 const storage=map=>({
   getItem:key=>map.get(key)??null,
   setItem(key,value){map.set(key,value);history.push(new Map(map));},
   removeItem(key){map.delete(key);history.push(new Map(map));}
 });
 const c=vm.createContext({inventory,expansion,inventoryKey,expansionKey,inventoryWritable:true,expansionWritable:true,
   gearNames:{fang:"Power Fang"},gearRarities:["Common","Uncommon","Rare","Epic","Legendary"],gearLocked:()=>false,
   gameStorage:storage(disk),testMode:false,scanProgressCurrent:()=>true,confirm:()=>true,alert:()=>{},console:{error(){}},
   rewardCelebration:()=>{},renderInventory:()=>{},pauseGuestSave:()=>{c.paused=true;},accountAutosave:{stop(){c.stopped=true;}}});
 vm.runInContext([gearRules,source.slice(source.indexOf("const gearUpgradeCosts="),source.indexOf("let featherAccount =")),
   fn("saveExpansion","// Guardian essence"),fn("upgradeGear","function geneBonus"),"this.receipt=gearReceiptKey;"].join("\n"),c);
 const recover=map=>c.resumeGearSave(storage(map));
 return {c,disk,history,recover};
}
test("crafting charges crystals once, refuses insufficient funds and refunds failed expansion saves",()=>{
 const {c,disk}=gearFixture();
 c.upgradeGear("g");assert.equal(c.inventory.crystal,0);assert.equal(c.expansion.claims.g.tier,1);
 c.upgradeGear("g");assert.equal(c.expansion.claims.g.tier,1);
 c.inventory.crystal=6;disk.set(c.inventoryKey,JSON.stringify(c.inventory));c.saveExpansion=()=>false;c.upgradeGear("g");
 assert.equal(c.inventory.crystal,6);assert.equal(c.expansion.claims.g.tier,1);
 assert.equal(disk.get(c.inventoryKey),JSON.stringify(c.inventory));assert.equal(disk.has(c.receipt),false);
 c.expansion.claims.g.tier=4;c.upgradeGear("g");assert.equal(c.inventory.crystal,6);
});
test("reopening at each upgrade write boundary either keeps the tier or restores the exact original inventory once",()=>{
 for(const [tier,cost] of [3,6,12,24].entries()){
   const {c,history,recover}=gearFixture(27,tier);
   const shown=c.expansion.claims.g;
   c.upgradeGear("g",shown);c.upgradeGear("g",shown);
   assert.equal(history.length,4);
   for(const [i,snapshot] of history.slice().entries()){
     assert.equal(recover(snapshot),true);assert.equal(recover(snapshot),true);
     assert.equal(snapshot.has(c.receipt),false);
     const item=JSON.parse(snapshot.get(c.expansionKey));
     assert.equal(item.equipped.partner,"g");assert.equal(item.claims.g.tier,i<2?tier:tier+1);
     assert.deepEqual(JSON.parse(snapshot.get(c.inventoryKey)),{crystal:i<2?27:27-cost,potion:11});
   }
 }
});
test("storage failure cannot upload a partial debit, and a blocked refund resumes on reload",()=>{
 for(const failure of ["receipt","charge","tier","refund"]){
   const {c,disk,recover}=gearFixture();
   const save=c.gameStorage.setItem;
   c.gameStorage.setItem=(key,value)=>{
     if(failure==="receipt"&&key===c.receipt || failure==="charge"&&key===c.inventoryKey ||
        failure==="tier"&&key===c.expansionKey || failure==="refund"&&(key===c.expansionKey||
          key===c.inventoryKey&&JSON.parse(value).crystal===3))throw Error("Storage full");
     save(key,value);
   };
   c.upgradeGear("g");
   if(failure==="refund"){
     assert.ok(c.stopped&&c.paused&&!c.inventoryWritable&&!c.expansionWritable);
     assert.equal(JSON.parse(disk.get(c.inventoryKey)).crystal,0);
     assert.equal(c.resumeGearSave(c.gameStorage),false);assert.ok(disk.has(c.receipt));
   }
   assert.ok(recover(disk));assert.equal(disk.has(c.receipt),false);
   assert.equal(JSON.parse(disk.get(c.inventoryKey)).crystal,3);assert.equal(JSON.parse(disk.get(c.expansionKey)).claims.g.tier,0);
 }
});
test("upgrading rechecks stale confirmations and recovery never rewrites changed inventory or replacement gear",()=>{
 const {c,history,recover}=gearFixture();
 c.confirm=()=>{c.scanProgressCurrent=()=>false;return true;};
 c.upgradeGear("g");assert.equal(history.length,0);
 c.scanProgressCurrent=()=>true;c.confirm=()=>true;c.upgradeGear("g");
 for(const [key,value] of [[c.inventoryKey,{crystal:0,potion:13}],[c.expansionKey,{claims:{g:{kind:"equipment",gear:"core",tier:0}}}]]){
   const disk=new Map(history[1]);disk.set(key,JSON.stringify(value));
   const expected=new Map(disk);expected.delete(c.receipt);
   assert.ok(recover(disk));assert.deepEqual(disk,expected);
 }
});
test("unreadable upgrade notes leave inventory and equipment intact without blocking future launches",()=>{
 const {c,disk,recover}=gearFixture();
 const original=new Map(disk);
 disk.set(c.receipt,"{broken");
 assert.ok(recover(disk));assert.ok(recover(disk));
 original.set(c.receipt+"Invalid","{broken");
 assert.deepEqual(disk,original);
});

function handler(name,ctx){
 const start=source.lastIndexOf(name+".onclick=()=>{");
 assert.ok(start>=0);
 const end=source.indexOf("\n      };",start);
 assert.ok(end>start);
 return vm.runInContext("("+source.slice(start+name.length+9,end+8).trim()+")",ctx);
}
function hatchContext(){
 const c=vm.createContext({collection:[],evolutionQueue:[],code:"9900000000000",id:"EGG-9900000000000",r:{baseline:1},count:49,f:{id:"mythfire"},ordinaryFamilies:[{id:"fire"}],uniqueDiscoveryCount:()=>25,updateMonsterForm:()=>{},gameStorage:{setItem(){}},alert:()=>{},rememberBestiaryProgress:()=>{},renderCollection:()=>{},renderExpansionInventory:()=>{},showNextEvolution:()=>{}});
 c.barcodeClaimed = code => c.collection.some(monster => monster.barcode === code);
 c.saveCollection = next => {
  try { c.gameStorage.setItem("monsterCollection", JSON.stringify(next)); return true; }
  catch { return false; }
 };
 vm.runInContext(rosterRules+fn("rewardHash","function barcodeClaimed")+fn("mysteryEggMonster","function guardianName"),c);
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
 const c=hatchContext(),status={};
 Object.assign(c,{window:{},testMode:false,scanProgressCurrent:()=>true,collectionWritable:true,
   expansionWritable:true,expansion:{claims:{[c.code]:c.r}},renderHatchery(){},updateRewardCentre(){}});
 vm.runInContext(fn("incubationDate","function repeatDay")+fn("hatchEgg","function hatchNode"),c);
 const hatch=()=>c.hatchEgg({kind:"mystery",id:c.id,egg:c.r,code:c.code,valid:true},status);
 hatch();assert.equal(c.collection.length,0);
 c.uniqueDiscoveryCount=()=>26;c.gameStorage.setItem=()=>{throw Error("quota");};
 hatch();assert.equal(c.collection.length,0);assert.equal(c.evolutionQueue.length,0);
 assert.match(status.textContent,/Could not save hatch/);
 c.gameStorage.setItem=()=>{};hatch();hatch();
 assert.equal(c.collection.length,1);assert.equal(c.collection[0].barcode,c.id);
 assert.ok(["Rare","Epic","Legendary"].includes(c.collection[0].rarity));assert.equal(c.evolutionQueue.length,1);
});

test("mastery credits only participants, promotes at threshold and rolls back failed saves",()=>{
 const c=vm.createContext({collection:[{barcode:"a",name:"A",masteryWins:4},{barcode:"b",name:"B"},{barcode:"c",name:"C",masteryWins:8}],currentBattle:{masteryParticipants:new Set(["a","b"])},gameStorage:{setItem(){}}});
 c.saveCollection = () => {
  try { c.gameStorage.setItem("monsterCollection", JSON.stringify(c.collection)); return true; }
  catch { return false; }
 };
 const start=source.indexOf("const masteryRanks="),end=source.indexOf("function upgradeOldMonster",start);
 vm.runInContext(source.slice(start,end),c);
 assert.match(c.awardMastery(),/Bronze/);
 assert.equal(c.collection[0].masteryWins,5);assert.equal(c.collection[1].masteryWins,1);assert.equal(c.collection[2].masteryWins,8);
 c.gameStorage.setItem=()=>{throw Error("quota");};assert.match(c.awardMastery(),/could not be saved/);
 assert.equal(c.collection[0].masteryWins,5);assert.equal(c.collection[1].masteryWins,1);
});
test("scan streak requires three discoveries per day, increments once and resets after gap",()=>{
 let day="2026-12-01";
 const c=vm.createContext({missionState:{scans:0},missionDate:()=>day,refreshMissionDay:()=>{},saveMissions:next=>{c.missionState=next;}});
 vm.runInContext(fn("seasonProgress","function hunterRank"),c);
 c.missionEvent("scans");c.missionEvent("scans");assert.equal(c.missionState.scanStreak,undefined);
 c.missionEvent("scans");c.missionEvent("scans");assert.equal(c.missionState.scanStreak,1);
 day="2026-12-02";c.missionState.scans=0;for(let i=0;i<3;i++)c.missionEvent("scans");assert.equal(c.missionState.scanStreak,2);
 day="2026-12-04";c.missionState.scans=0;for(let i=0;i<3;i++)c.missionEvent("scans");assert.equal(c.missionState.scanStreak,1);assert.equal(c.missionState.bestScanStreak,2);
});
test("expedition reward requires sufficient discoveries, refunds failed saves and cannot be claimed twice",()=>{
 let count=14,celebrations=0;
 const active={barcode:"a",baseline:10,route:0};
 const assigned={barcode:"a",name:"Tideclaw",nickname:"Scout"};
 const disk=new Map([["monsterDiscoveryExpansion",JSON.stringify({expedition:active,claims:{}})]]);
 const gameStorage={getItem:key=>disk.get(key)??null,setItem:(key,value)=>disk.set(key,value),removeItem:key=>disk.delete(key)};
 const c=vm.createContext({active,assigned,index:0,guardianExpeditionFamilies:["guardian"],mythicalFamilies:[{id:"guardian"}],guardianName:()=>"Guardian",expansion:{expedition:active,claims:{}},inventory:{potion:0},inventoryWritable:true,expansionWritable:true,inventoryKey:"monsterInventory",gameStorage,uniqueDiscoveryCount:()=>count,alert:()=>{},root:{},renderExpeditions:()=>{},rewardCelebration:()=>{celebrations++;},itemCatalog:{potion:{name:"Potion",emoji:"P"}}});
 Object.assign(c,{testMode:false,restoringFullSave:false,secureWildPending:()=>false,scanProgressCurrent:()=>true,
   accountAutosave:null,pauseGuestSave:message=>assert.fail(message)});
 vm.runInContext(source.slice(source.indexOf("const gearReceiptKey="),source.indexOf("let guestPaused")),c);
 const routesStart=source.indexOf("const expeditionRoutes="),routesEnd=source.indexOf("function expeditionRequired",routesStart);
 assert.ok(routesStart>=0&&routesEnd>routesStart);
 vm.runInContext(source.slice(routesStart,routesEnd)+fn("expeditionRequired","function renderExpeditions"),c);
 vm.runInContext(fn("guardianEssenceCount","// V73: research"),c);
 c.route=vm.runInContext("expeditionRoutes[active.route]",c);
 c.required=c.expeditionRequired(c.route,active);
 assert.equal(c.required,5);assert.equal(c.expeditionRequired(c.route,{specialised:true}),4);
 assert.equal(c.expeditionProgressSummary().remaining,1);assert.equal(c.expeditionProgressSummary().claimable,false);
 const start=source.indexOf("claim.onclick=()=>{",source.indexOf("function renderExpeditions")),end=source.indexOf("};card.append(claim);",start);
 assert.ok(start>=0&&end>start);
 const claim=vm.runInContext("("+source.slice(start+"claim.onclick=".length,end+1)+")",c);
 c.saveExpansion=()=>false;claim();assert.equal(c.inventory.potion,0);
 count=15;assert.equal(c.expeditionProgressSummary().claimable,true);claim();assert.equal(c.inventory.potion,0);assert.equal(celebrations,0);
 assert.match(vm.runInContext("expeditionNotice",c),/progress was retained/);
 assert.equal(gameStorage.getItem("monsterInventory"),null);
 assert.equal(gameStorage.getItem("scanbornExpeditionClaimV1"),null);
 c.saveExpansion=next=>{gameStorage.setItem("monsterDiscoveryExpansion",JSON.stringify(next));c.expansion=next;return true;};
 c.inventory.potion=9998;assert.equal(c.expeditionProgressSummary().claimable,false);claim();assert.equal(c.inventory.potion,9998);
 c.inventory.potion=0;claim();claim();
 assert.equal(c.inventory.potion,2);assert.equal(c.expeditionActive(),null);assert.equal(celebrations,1);
 assert.equal(JSON.parse(gameStorage.getItem("monsterInventory")).potion,2);
 assert.equal(gameStorage.getItem("scanbornExpeditionClaimV1"),null);
 assert.equal(c.expansion.expeditionHistory.rewards.potion,2);
 assert.equal(Object.keys(c.expansion.claims).length,5);
 assert.match(vm.runInContext("expeditionNotice",c),/Scout returned/);
});

test("sound is silent when disabled or suspended and releases audio nodes after playback",()=>{
 let started=0,stopped=0,disconnected=0;const nodes=[],outputs=[],soundMaster={};
 const param={setValueAtTime(){},exponentialRampToValueAtTime(){}};
 const audioContext={state:"running",currentTime:0,destination:{},createOscillator(){const n={frequency:param,connect(){},start(){started++;},stop(){stopped++;},disconnect(){disconnected++;}};nodes.push(n);return n;},createGain(){return {gain:param,connect(destination){outputs.push(destination);},disconnect(){disconnected++;}};}};
 const c=vm.createContext({soundEnabled:false,soundVolume:100,soundMaster,audioContext,soundPatterns:{scan:[[880,.07,0],[1175,.08,.08]]}});
 const start=source.indexOf("function playGameSound("),end=source.indexOf("\n  renderSoundSetting();",start);
 vm.runInContext(source.slice(start,end),c);
 c.playGameSound("scan");assert.equal(started,0);
 c.soundEnabled=true;audioContext.state="suspended";c.playGameSound("scan");assert.equal(started,0);
 audioContext.state="running";c.soundVolume=0;c.playGameSound("scan");assert.equal(started,0);
 c.soundVolume=50;c.playGameSound("scan");assert.equal(started,2);assert.equal(stopped,2);assert.deepEqual(outputs,[soundMaster,soundMaster]);
 nodes.forEach(n=>n.onended());assert.equal(disconnected,4);
});
test("sound toggle accurately exposes enabled state",()=>{
 const attrs={};const c=vm.createContext({soundEnabled:false,soundVolume:35,soundSlider:{},soundValue:{},soundButton:{setAttribute(k,v){attrs[k]=v;}}});
 vm.runInContext(fn("renderSoundSetting","function unlockAudio"),c);
 c.renderSoundSetting();assert.match(c.soundButton.textContent,/OFF/);assert.equal(attrs["aria-pressed"],"false");assert.equal(c.soundSlider.value,"35");assert.equal(c.soundValue.textContent,"35%");
 c.soundEnabled=true;c.renderSoundSetting();assert.match(c.soundButton.textContent,/ON/);assert.equal(attrs["aria-pressed"],"true");
});
test("sound effects volume updates only the independent master and local preference",()=>{
 const writes=[],targets=[],c=vm.createContext({soundVolume:100,soundVolumeKey:"scanbornSoundVolume",gameStorage:{setItem(k,v){writes.push([k,v]);}},audioContext:{currentTime:1},soundMaster:{gain:{cancelScheduledValues(){},setTargetAtTime(v){targets.push(v);}}},renderSoundSetting(){}});
 const start=source.indexOf("function setSoundVolume("),end=source.indexOf("// One effects-only output",start);
 vm.runInContext(source.slice(start,end),c);
 c.setSoundVolume(25);c.setSoundVolume(0);c.setSoundVolume(200);
 assert.deepEqual(targets,[.25,0,1]);
 assert.deepEqual(writes,[["scanbornSoundVolume","25"],["scanbornSoundVolume","0"],["scanbornSoundVolume","100"]]);
});

test("evolution celebrations queue and dismiss exactly once",()=>{
 function node(){return {children:[],isConnected:true,style:{setProperty(){}},classList:{add(){}},append(...x){this.children.push(...x);},setAttribute(){},addEventListener(k,v){this[k]=v;},remove(){this.isConnected=false;},showModal(){},focus(){}};}
 const body=node(),sounds=[];
 const c=vm.createContext({document:{body,createElement:node},evolutionShowing:false,evolutionQueue:[{before:{name:"Baby"},after:{name:"Teen"}},{after:{name:"Myth",rarity:"Mythical"},kind:"mythical"}],playGameSound:k=>sounds.push(k),getBattleType:()=>"fire",createArtwork:node});
 vm.runInContext(fn("showNextEvolution","function addXP"),c);
 c.showNextEvolution();c.showNextEvolution();assert.equal(body.children.length,1);
 const first=body.children[0];first.children.at(-1).onclick();assert.equal(body.children.length,2);
 first.children.at(-1).onclick();assert.equal(body.children.length,2);
 body.children[1].children.at(-1).onclick();assert.equal(c.evolutionShowing,false);assert.equal(c.evolutionQueue.length,0);
 assert.deepEqual(sounds,["evolution","mythical"]);
});

function restoreFixture(){
 const keys=["monsterCollection","bestiary","inventory","ledger","region","medals","championship","coins","missions","expansion"];
 const m={barcode:"5901234123457",familyId:"fire",rarity:"Common",level:10,xp:20,attack:30,defence:20};
 const data=Object.fromEntries(keys.map(k=>[k,null]));
 data.monsterCollection=JSON.stringify([m]);data.coins="250";data.medals="[0,1]";data.region="2";
 data.expansion=JSON.stringify({claims:{g:{kind:"equipment",gear:"fang",tier:2}},equipped:{[m.barcode]:"g"},eggs:{},skins:{}});
 const storage=new Map([["coins","12"],["monsterCollection","[]"]]),alerts=[];let reloads=0,writes=0;
 const c=vm.createContext({testMode:false,accountAutosave:null,restoreInput:{files:[]},fullSaveKeys:keys,bestiaryKey:"bestiary",inventoryKey:"inventory",rewardLedgerKey:"ledger",regionProgressKey:"region",bossMedalsKey:"medals",championshipKey:"championship",economyKey:"coins",missionKey:"missions",expansionKey:"expansion",families:[{id:"fire"}],rarityXP:{Common:100},itemIDs:["potion"],knownForms:new Set(),regions:[0,1,2,3],gearNames:{fang:"Power Fang"},expeditionRoutes:[{}],confirm:()=>true,alert:x=>alerts.push(x),location:{reload(){reloads++;}},gameStorage:{getItem:k=>storage.get(k)??null,setItem(k,v){writes++;storage.set(k,v);},removeItem:k=>storage.delete(k)}});
 vm.runInContext(source.slice(source.indexOf("const coreMoves="),source.indexOf("function useCoreMove(")),c);
 vm.runInContext(fn("seekerXPForRank","const hunterAppearanceOptions"),c);
 c.window={};
 vm.runInContext(fs.readFileSync(path.join(__dirname,"..","seeker-honours.js"),"utf8"),c);
 vm.runInContext(fn("normalizeBarcode","const energyDisplay")+fn("incubationDate","function earnedEggCredit"),c);
 const start=source.indexOf('restoreInput.addEventListener("change", async () => {'),end=source.indexOf("\n});",start);
 assert.ok(start>=0&&end>start);
 const restore=vm.runInContext("("+source.slice(start+'restoreInput.addEventListener("change", '.length,end+2)+")",c);
 return {c,data,storage,alerts,m,run:async(version=45)=>{c.restoreInput.files=[{text:async()=>JSON.stringify({format:"monster-hunter",version,data})}];await restore();},reloads:()=>reloads,writes:()=>writes};
}
test("full backup restores supported versions and progression",async()=>{
 for(const version of [38,45]){const f=restoreFixture();await f.run(version);assert.equal(f.reloads(),1);assert.equal(f.storage.get("coins"),"250");assert.equal(f.storage.get("medals"),"[0,1]");assert.equal(f.storage.get("expansion"),f.data.expansion);}
});
test("guardian essence receipts round-trip through the existing full backup format",async()=>{
 const f=restoreFixture();
 f.c.families.push({id:"mythwater"});
 const ex=JSON.parse(f.data.expansion);
 ex.claims.legacyEssence={kind:"essence",family:"mythwater"};
 for(let i=1;i<=5;i++)ex.claims["GUARDIAN-ESSENCE-EXP-0-1-"+i]={kind:"essence",family:"mythwater"};
 for(let i=1;i<=10;i++)ex.claims["GUARDIAN-ESSENCE-BOSS-5901234123457-"+i]={kind:"essence",family:"mythwater"};
 ex.expeditionHistory={total:1,specialised:0,routes:{0:1},monsters:{[f.m.barcode]:1},rewards:{potion:2}};
 f.data.expansion=JSON.stringify(ex);
 await f.run();assert.equal(f.reloads(),1);
 assert.deepEqual(JSON.parse(f.storage.get("expansion")),ex);
 assert.equal(JSON.parse(f.storage.get("expansion")).equipped[f.m.barcode],"g");
});

test("full backup restores a dismissed hunter setup", async () => {
 const fixture = restoreFixture();
 const progress = JSON.parse(fixture.data.expansion);
 progress.profile = {welcomeDismissed: true};
 fixture.data.expansion = JSON.stringify(progress);
 await fixture.run();
 assert.equal(fixture.reloads(), 1);
 assert.equal(fixture.storage.get("expansion"), fixture.data.expansion);
});
test("full backup keeps reserves, donated barcode records and XP Capsules", async () => {
 const fixture = restoreFixture();
 const reserved = {...fixture.m, reserved: true};
 const donated = {...fixture.m, barcode:"5012340000133", donated:true, reserved:false, capsuleXP:28};
 fixture.data.monsterCollection = JSON.stringify([reserved, donated]);
 await fixture.run();
 assert.equal(fixture.reloads(), 1);
 assert.deepEqual(JSON.parse(fixture.storage.get("monsterCollection")), [reserved, donated]);
});
test("Seeker rank and pending claim state round-trip in existing full backups",async()=>{
 const f=restoreFixture();
 const mission={day:"2026-12-14",scans:2,wins:1,evolutions:0,lifetimeWins:1,claimed:[],achievements:[],seekerXP:100,seekerClaimedRank:1,seekerPendingRank:{rank:2,coinsBefore:250}};
 f.data.missions=JSON.stringify(mission);
 await f.run();assert.equal(f.reloads(),1);
 assert.deepEqual(JSON.parse(f.storage.get("missions")),mission);
 for(const corrupt of [{...mission,seekerXP:-1},{...mission,seekerClaimedRank:3},{...mission,seekerPendingRank:{rank:4,coinsBefore:250}}]){
  const bad=restoreFixture();bad.data.missions=JSON.stringify(corrupt);
  await bad.run();assert.equal(bad.writes(),0);assert.equal(bad.reloads(),0);assert.match(bad.alerts.at(-1),/Invalid Seeker rank progress/);
 }
});
test("invalid backups are rejected before storage writes",async()=>{
 for(const corrupt of [
 f=>{f.data.monsterCollection=JSON.stringify([f.m,f.m]);},
 f=>{f.data.medals="[0,0]";},
 f=>{f.data.coins="-1";},
 f=>{f.data.expansion=JSON.stringify({claims:{},equipped:{[f.m.barcode]:"missing"},eggs:{},skins:{}});},
 f=>{f.data.expansion=JSON.stringify({claims:{},equipped:{},eggs:{},skins:{},expedition:{route:0,baseline:1,barcode:"missing"}});},
 f=>{f.data.inventory="invalid JSON";}
 ]){const f=restoreFixture();corrupt(f);await f.run();assert.equal(f.writes(),0);assert.equal(f.reloads(),0);assert.match(f.alerts.at(-1),/Restore failed/);}
});
test("interrupted full restore rolls back previous progress",async()=>{
 const f=restoreFixture(),original=f.c.gameStorage.setItem;let failed=false;
 f.c.gameStorage.setItem=(k,v)=>{if(k==="coins"&&!failed){failed=true;throw Error("quota");}original(k,v);};
 await f.run();assert.equal(f.reloads(),0);assert.equal(f.storage.get("coins"),"12");assert.equal(f.storage.get("monsterCollection"),"[]");assert.match(f.alerts.at(-1),/previous save recovered/);
});

test("hunter rank migration retains earned titles and permanent numerical progression",()=>{
 const c=vm.createContext({uniqueDiscoveryCount:()=>50,collection:Array(10),missionState:{lifetimeWins:20},bossMedals:new Set([0,1]),championshipWins:1,towerBest:()=>4,missionsWritable:true});
 c.saveMissions=next=>{c.missionState=next;return true;};
 vm.runInContext(fn("seekerXPForRank","const hunterAppearanceOptions"),c);
 assert.equal(c.hunterPoints(),1800,"The previous Tracker title is preserved at Rank 10");
 assert.equal(c.hunterRank(c.hunterPoints()).title,"Tracker");
 assert.ok(c.initializeSeekerProgress());
 assert.equal(c.missionState.seekerClaimedRank,1);
 c.collection.length=0;c.missionState.lifetimeWins=0;
 assert.equal(c.hunterPoints(),1800,"Rank cannot decrease after migration");
 for(const [rank,title] of [[1,"Rookie Seeker"],[5,"Scout"],[10,"Tracker"],[25,"Veteran Seeker"],[50,"Elite Seeker"],[75,"Master Seeker"],[90,"Grandmaster"],[100,"Mythical Seeker"],[1000,"Mythical Seeker"]]){
  const xp=c.seekerXPForRank(rank),info=c.hunterRank(xp);
  assert.equal(info.rank,rank);assert.equal(info.title,title);
  assert.equal(info.next-xp,Math.min(500,100+25*(rank-1)));
 }
});
test("season progress resets on month change without changing prior records",()=>{
 const c=vm.createContext({});
 vm.runInContext(fn("seasonProgress","function missionEvent"),c);
 const state={season:{month:"2026-12",scans:50,wins:25,evolutions:5}};
 assert.equal(c.seasonProgress(state,"2026-12").scans,50);
 assert.equal(c.seasonProgress(state,"2027-01").scans,0);
 assert.equal(state.season.scans,50);
});

test("personalities are deterministic across evolution and cover all eight types",()=>{
 const c=vm.createContext({});
 vm.runInContext(fn("rewardHash","function discoveryHash")+fn("discoveryHash","function barcodeClaimed")+fn("monsterPersonality","function createTypeIdentity"),c);
 const names=new Set();
 for(let i=0;i<1000;i++){const code=barcode(i),p=c.monsterPersonality({barcode:code,level:1});names.add(p.name);assert.equal(c.monsterPersonality({barcode:code,level:100}).name,p.name);}
 assert.equal(names.size,8);
 assert.equal(c.monsterPersonality({barcode:"BATTLE OPPONENT"}),null);
 assert.ok(c.monsterPersonality({barcode:"MYTHICAL-mythfire"}));
 assert.ok(c.monsterPersonality({barcode:"EGG-"+barcode(1)}));
});

test("stat crystals appear deterministically at about 0.4 percent of scans",()=>{const counts={};for(let i=0;i<100000;i++){const r=ctx.rewardForBarcode(barcode(i));for(const id of Object.keys(r.items||{}))if(id.startsWith("stat_"))counts[id]=(counts[id]||0)+1;}assert.equal(Object.keys(counts).length,6);assert.ok(Math.abs(Object.values(counts).reduce((a,b)=>a+b,0)-400)<100);});

test("V132 rare discovery tiers match intended frequencies",()=>{
 const counts={secret:0,key:0,"Rare training cache":0,"Treasure cache":0};
 for(let i=0;i<200000;i++){const code=barcode(i),r=ctx.rareDiscoveryReward(code);if(!r)continue;assert.equal(JSON.stringify(r),JSON.stringify(ctx.rareDiscoveryReward(code)));counts[({"Anomaly encounter":"secret","Ancient signal":"key"})[r.rareEvent]||r.rareEvent||r.kind]++;}
 for(const [k,n] of Object.entries({secret:80,key:440,"Rare training cache":200,"Treasure cache":1000}))assert.ok(Math.abs(counts[k]-n)<5*Math.sqrt(n),k+" "+counts[k]);
 console.log("V132 RARE DISCOVERY COUNTS "+JSON.stringify(counts));
});

test("premium shop is unavailable while monetisation is disabled",()=>{
 assert.doesNotMatch(source,/function renderCosmeticShopPreview\s*\(/);
 assert.doesNotMatch(source,/cosmeticShopSection|COSMETIC SHOP/);
 const c=vm.createContext({});
 vm.runInContext(fn("premiumEntitlements","function renderHunterProfile"),c);
 for(const id of ["hunter-cap","fire-aurora","urban-outfit"])assert.equal(c.ownsPremiumCosmetic(id),false);
});

test("premium entitlement checks fail closed even with forged save data",()=>{
 const c=vm.createContext({expansion:{profile:{premiumEntitlements:["hunter-cap","fire-aurora"]}},localStorage:{getItem:()=>JSON.stringify(["hunter-cap"])}});
 vm.runInContext(fn("premiumEntitlements","function renderHunterProfile"),c);
 for(const id of ["hunter-cap","fire-aurora","unknown",null,{},undefined])assert.equal(c.ownsPremiumCosmetic(id),false);
 assert.equal(c.premiumEntitlements().length,0);assert.equal(Object.isFrozen(c.premiumEntitlements()),true);
});

test("premium selection requires ownership, correct slot and matching monster element",()=>{
 const c=vm.createContext({ownsPremiumCosmetic:id=>["hunter-cap","urban-outfit","fire-aurora","water-solar"].includes(id)});
 vm.runInContext(fn("premiumCosmeticSlot","function renderHunterProfile"),c);
 const original=Object.freeze({attack:99,"hunter-cap":"hunter-cap"});
 assert.equal(c.selectPremiumCosmetic(original,"hair","silver-hair"),null);
 assert.equal(c.selectPremiumCosmetic(original,"outfit","hunter-cap"),null);
 assert.equal(c.selectPremiumCosmetic(original,"monsterSkin","water-solar","fire"),null);
 const equipped=c.selectPremiumCosmetic(original,"monsterSkin","fire-aurora","fire");
 assert.equal(equipped.monsterSkin,"fire-aurora");assert.equal(equipped.attack,undefined);
 assert.equal(equipped["hunter-cap"],"hunter-cap");assert.equal(original.monsterSkin,undefined);
 assert.equal(c.selectPremiumCosmetic(equipped,"monsterSkin",null,"fire").monsterSkin,undefined);
 assert.equal(c.selectPremiumCosmetic({outfit:"celestial-outfit"},"hair",null).outfit,undefined);
 assert.equal(c.selectPremiumCosmetic({},"attack",null),null);
});

test("premium appearance persistence revalidates ownership and handles corrupt storage",()=>{
 let raw=null,fail=false;
 const collection=[{barcode:"123",element:"Fire",attack:25},{barcode:"456",element:"Water",attack:30}];
 const c=vm.createContext({collection,hunterSelection:{},monsterSelections:new Map(),ownsPremiumCosmetic:id=>["hunter-cap","fire-aurora"].includes(id),gameStorage:{getItem:()=>raw,setItem(k,v){if(fail)throw Error("quota");raw=v;}}});
 vm.runInContext('const premiumSelectionKey="monsterHunterPremiumSelections";'+fn("loadPremiumSelections","function premiumEntitlements")+fn("premiumCosmeticSlot","function renderHunterProfile"),c);
 const selections=new Map([["123",{monsterSkin:"fire-aurora"}],["456",{monsterSkin:"fire-aurora"}],["missing",{monsterSkin:"fire-aurora"}]]);
 assert.equal(c.persistPremiumSelections({"hunter-cap":"hunter-cap",outfit:"celestial-outfit",attack:999},selections),true);
 c.loadPremiumSelections();assert.equal(c.hunterSelection["hunter-cap"],"hunter-cap");assert.equal(c.hunterSelection.outfit,undefined);assert.equal(c.hunterSelection.attack,undefined);
 assert.equal(c.monsterSelections.size,1);assert.equal(c.monsterSelections.get("123").monsterSkin,"fire-aurora");assert.equal(collection[0].attack,25);
 fail=true;const previous=raw;assert.equal(c.persistPremiumSelections({},new Map()),false);assert.equal(raw,previous);
 raw="{broken";c.loadPremiumSelections();assert.equal(Object.keys(c.hunterSelection).length,0);assert.equal(c.monsterSelections.size,0);
});

test("normal barcode rewards never grant premium or legacy skins",()=>{
 for(let i=0;i<50000;i++){const r=ctx.rewardForBarcode(barcode(i));assert.notEqual(r.kind,"skin");assert.notEqual(r.kind,"premium");}
});

test("arena milestone rewards are gated, saved once and retryable after failed saves",()=>{
 let fail=false;
 const c=vm.createContext({expansion:{claims:{},standardCleared:400},collection:[],donatedMonsters:[],ordinaryFamilies:[{id:"fire"}],itemCatalog:{xp_charged:{xp:100},xp_refined:{xp:300},xp_superior:{xp:750}},expansionWritable:true,collectionWritable:true,rewardHash:()=>0,updateMonsterForm:()=>{},rememberBestiaryProgress:()=>{},saveCollection:()=>!fail});
 c.standardCleared=()=>c.expansion.standardCleared;
 c.barcodeClaimed=code=>!!c.expansion.claims[code]||[...c.collection,...c.donatedMonsters].some(m=>m.barcode===code);
 c.saveExpansion=next=>{if(fail)return false;c.expansion=next;return true;};
 const start=source.indexOf("const arenaMilestones="),end=source.indexOf("function renderArenaMilestones",start);
 assert.ok(start>=0&&end>start);vm.runInContext(source.slice(start,end),c);
 c.expansion.standardCleared=9;assert.equal(c.claimArenaMilestone(10),false);
 c.expansion.standardCleared=400;fail=true;assert.equal(c.claimArenaMilestone(10),false);assert.equal(c.arenaMilestoneClaimed(10),false);
 fail=false;
 for(const n of [10,25,50,75,100,150,200,300,400]){assert.equal(c.claimArenaMilestone(n),true);assert.equal(c.arenaMilestoneClaimed(n),true);assert.equal(c.claimArenaMilestone(n),false);}
 assert.equal(c.donatedMonsters.length,3);assert.equal(c.collection.length,4);assert.equal(Object.keys(c.expansion.claims).length,2);
 assert.equal(c.arenaMilestoneClaimed(250),true);assert.equal(c.arenaMilestoneClaimed(350),true);
});

test("all 72 species specialties have stable unlocks, bounded tradeoffs and compatible saved slots",()=>{
 const roster=Object.keys(JSON.parse(source.match(/const speciesProfiles=Object\.freeze\((\{.*\})\);/)[1]));
 const c=vm.createContext({expansion:{moves:{}},combatCondition:()=>null,gearFor:()=>0,speciesMove:()=>"Basic"});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("function useCoreMove(",start);
 vm.runInContext(source.slice(start,end)+"\nthis.base=coreMoves;this.specialties=speciesMoveSpecializations;this.studio=studioMoveVariants;",c);
 assert.equal(roster.length,72);
 assert.deepEqual(Object.keys(c.specialties).sort(),roster.sort());
 assert.equal(new Set(Object.values(c.specialties).map(x=>x.name)).size,72);
 for(const name of roster){
  const m={name,level:100,barcode:name},key=c.specialties[name].key,base=c.base[key],move=c.moveDefinition(m,key);
  for(const field of ["level","energy","pierce","priority","effect"])assert.equal(move[field],base[field],name+" "+field);
  assert.ok(move.power>0&&move.accuracy>0&&move.accuracy<=100&&move.crit>=0&&move.crit<=100);
  assert.ok(move.power<base.power||move.crit<base.crit);
  assert.ok(move.accuracy>base.accuracy||move.gain>base.gain||move.cost<base.cost||move.power>base.power);
  assert.equal(c.moveTitle(m,key),move.name);
  assert.equal(c.moveAccuracy(key,m),move.accuracy);
  assert.equal(c.moveCrit(key,m),move.crit);
  const keys=["physical","slam","energy",key];
  assert.equal(c.validMoves(m,keys),true);
  assert.equal(c.validMoves({...m,level:base.level-1},keys),false);
  c.expansion.moves[name]=keys;
  assert.deepEqual(Array.from(c.equippedMoves(m)),keys);
  assert.deepEqual(Array.from(c.equippedMoves({...m,level:1})),["physical","slam","energy","breaker"]);
  const variants=[...c.speciesSpecialties(m),...c.studio[name]];
  for(const other of Object.keys(c.base))if(!variants.some(specialty=>specialty.key===other))assert.equal(c.moveDefinition(m,other),c.base[other]);
 }
});
test("species specialties use actual Signal cost, power, gain and stable animation names during combat",()=>{
 let applied,turns=0,missed="";
 const c=vm.createContext({
  currentBattle:null,battleFinished:false,combatCondition:()=>null,gearFor:()=>0,
  speciesMove:()=>"Basic",standardMoveDamage:()=>100,getMoveDamage:(_a,_b,p)=>100*p,
  elementMultiplier:()=>1,resolveOffensiveTurn:fn=>{turns++;fn();},
  applyPlayerAttack:(...args)=>{applied=args},endPlayerTurn:message=>{missed=message},
  Math:Object.assign(Object.create(Math),{random:()=>.5})
 });
 const start=source.indexOf("const coreMoves="),end=source.indexOf("const plans=",start);
 vm.runInContext(source.slice(start,end)+"\nthis.base=coreMoves;this.specialties=speciesMoveSpecializations;",c);
 for(const [name,specialty] of Object.entries(c.specialties)){
  const key=specialty.key,player={name,level:100},enemy={},move=c.moveDefinition(player,key);
  c.currentBattle={player,enemy,playerHP:100,enemyHP:100,playerSignal:100};
  applied=null;const before=turns;c.useCoreMove(key);
  assert.equal(turns,before+1);
  assert.ok(applied,name+" hit");
  assert.equal(applied[0],Math.round(100*move.power),name+" power");
  assert.equal(applied[1],"uses "+move.name);
  assert.equal(applied[4],move.gain||0);
  assert.equal(applied[5],!!move.pierce);
  assert.equal(applied[6],!!move.effect);
  assert.equal(applied[12],c.base[key].name);
  assert.equal(c.currentBattle.playerSignal,100-(move.cost||0));
  if(move.cost){c.currentBattle.playerSignal=move.cost-1;applied=null;c.useCoreMove(key);assert.equal(applied,null);assert.equal(turns,before+1);}
 }
 assert.equal(missed,"");
});

test("all 72 second tactical specialties preserve saved slots and trade power for effects",()=>{
 const roster=Object.keys(JSON.parse(source.match(/const speciesProfiles=Object\.freeze\((\{.*\})\);/)[1]));
 const c=vm.createContext({expansion:{moves:{}},combatCondition:()=>null,gearFor:()=>0,speciesMove:()=>"Basic"});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("function useCoreMove(",start);
 vm.runInContext(source.slice(start,end)+"\nthis.base=coreMoves;this.first=speciesMoveSpecializations;this.second=speciesTacticalMoves;",c);
 assert.equal(roster.length,72);
 assert.deepEqual(Object.keys(c.second).sort(),roster.slice().sort());
 assert.equal(new Set([...Object.values(c.first),...Object.values(c.second)].map(move=>move.name)).size,144);
 for(const name of roster){
  const m={name,level:100,barcode:name},key=c.second[name].key,base=c.base[key],move=c.moveDefinition(m,key);
  assert.equal(c.speciesSpecialties(m).length,2);
  assert.notEqual(c.first[name].key,key);
  for(const field of ["level","energy","pierce","priority","effect","cost","gain","accuracy","crit"])assert.equal(move[field],base[field],name+" "+field);
  assert.ok(move.power>0&&move.power<base.power);
  assert.ok(["speed","attack","defence","mend","drain"].includes(move.tactical));
  assert.ok(c.tacticalMoveDescription(move.tactical).length>10);
  assert.equal(c.moveTitle(m,key),move.name);
  const keys=["physical","energy",c.first[name].key,key];
  assert.equal(c.validMoves(m,keys),true);
  assert.equal(c.validMoves({...m,level:base.level-1},keys),false);
  c.expansion.moves[name]=keys;
  assert.deepEqual(Array.from(c.equippedMoves(m)),keys);
 }
 assert.equal(c.speciesSpecialties({name:"Unknown"}).length,0);
 assert.equal(c.moveDefinition({name:"Unknown"},"cleave"),c.base.cleave);
});
test("tactical effects are dispatched only by successful hits, with stable animation names",()=>{
 let applied,turns=0,missed="",roll=.5;
 const c=vm.createContext({currentBattle:null,battleFinished:false,combatCondition:()=>null,gearFor:()=>0,
  speciesMove:()=>"Basic",standardMoveDamage:()=>100,getMoveDamage:(_a,_b,p)=>100*p,
  elementMultiplier:()=>1,resolveOffensiveTurn:fn=>{turns++;fn();},
  applyPlayerAttack:(...args)=>{applied=args},endPlayerTurn:message=>{missed=message},
  Math:Object.assign(Object.create(Math),{random:()=>roll})});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("const plans=",start);
 vm.runInContext(source.slice(start,end)+"\nthis.base=coreMoves;this.second=speciesTacticalMoves;",c);
 for(const [name,specialty] of Object.entries(c.second)){
  const key=specialty.key,player={name,level:100},enemy={},move=c.moveDefinition(player,key);
  c.currentBattle={player,enemy,playerHP:100,enemyHP:100,playerSignal:100};
  applied=null;roll=.5;const before=turns;c.useCoreMove(key);
  assert.equal(turns,before+1);
  assert.ok(applied,name+" landed hit");
  assert.equal(applied[0],Math.round(100*move.power));
  assert.equal(applied[12],c.base[key].name);
  assert.equal(applied[13],move.tactical);
  assert.equal(c.currentBattle.playerSignal,100-move.cost);
  c.currentBattle.playerSignal=move.cost-1;applied=null;c.useCoreMove(key);
  assert.equal(applied,null);assert.equal(turns,before+1);
  if(move.accuracy<100){c.currentBattle.playerSignal=100;roll=.999;missed="";c.useCoreMove(key);
   assert.equal(applied,null);assert.match(missed,/missed/);assert.equal(c.currentBattle.playerSignal,100-move.cost);}
 }
});
test("tactical boosts, healing and drain are capped, cannot revive, and cannot leak across battles",()=>{
 let healing=0;
 const c=vm.createContext({currentBattle:null,battleEffect:(_side,n)=>healing+=n});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("const startingMoves=",start);
 vm.runInContext(fn("shiftStage","function battleSpeed")+"\n"+source.slice(start,end),c);
 const player={name:"Lead"},enemy={name:"Rival"},ally={name:"Ally"},fainted={name:"Fainted"};
 const create=()=>({player,enemy,playerHP:50,playerMaxHP:100,enemyHP:50,enemySignal:15,activeSquadIndex:0,
  squad:[{monster:player,hp:100,maxHP:100},{monster:ally,hp:20,maxHP:100},{monster:fainted,hp:0,maxHP:100}]});
 const b=create();c.currentBattle=b;
 assert.equal(c.applyTacticalMoveEffect(b,"speed",0),"");assert.equal(b.stages,undefined);
 assert.match(c.applyTacticalMoveEffect(b,"speed",10),/speed rose/);assert.equal(b.stages.get(player).speed,1);
 b.stages.delete(player);assert.match(c.applyTacticalMoveEffect(b,"speed",10),/already used/);assert.equal(b.stages.has(player),false);
 for(const effect of ["attack","defence"]){const next=create();c.currentBattle=next;
  next.stages=new Map([[player,{[effect]:3}]]);
  assert.match(c.applyTacticalMoveEffect(next,effect,10),/limit/);
  next.stages.get(player)[effect]=2;
  assert.match(c.applyTacticalMoveEffect(next,effect,10),/rose/);assert.equal(next.stages.get(player)[effect],3);
  assert.match(c.applyTacticalMoveEffect(next,effect,10),/already used/);}
 c.currentBattle=b;assert.match(c.applyTacticalMoveEffect(b,"mend",10),/Ally restored 8 HP/);
 assert.equal(b.squad[1].hp,28);assert.equal(b.squad[2].hp,0);assert.equal(b.playerHP,50);
 b.squad[1].hp=100;b.playerHP=97;assert.match(c.applyTacticalMoveEffect(b,"mend",10),/Lead restored 3 HP/);
 assert.equal(b.playerHP,100);assert.equal(healing,3);
 assert.match(c.applyTacticalMoveEffect(b,"mend",10),/full HP/);
 assert.match(c.applyTacticalMoveEffect(b,"drain",10),/12 Signal/);assert.equal(b.enemySignal,3);
 assert.match(c.applyTacticalMoveEffect(b,"drain",10),/3 Signal/);assert.equal(b.enemySignal,0);
 b.enemyHP=0;b.enemySignal=30;assert.equal(c.applyTacticalMoveEffect(b,"drain",10),"");assert.equal(b.enemySignal,30);
 const fresh=create();c.currentBattle=fresh;assert.match(c.applyTacticalMoveEffect(fresh,"speed",10),/rose/);assert.equal(fresh.stages.get(player).speed,1);
});

test("advanced enemies choose only legal specialties, preserve beginner battles and avoid wasting Signal",()=>{
 const roster=Object.keys(JSON.parse(source.match(/const speciesProfiles=Object\.freeze\((\{.*\})\);/)[1]));
 const c=vm.createContext({combatCondition:m=>m.condition||null,gearFor:()=>0,battleSpeed:m=>m.speed||100,getMoveDamage:(_a,_b,p)=>40*p});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("function useCoreMove(",start);
 vm.runInContext(fn("enemyProjectedDamage","function enemyAttack")+"\n"+source.slice(start,end),c);
 const make=name=>({developerPractice:true,turn:3,enemy:{name,level:100,speed:70},player:{name:"Player",level:100,speed:100},enemyHP:200,enemyMaxHP:300,playerHP:200,playerMaxHP:300,enemySignal:100,playerSignal:40,activeRivalIndex:0});
 const selected=new Set(),effects=new Set();
 for(const name of roster)for(const signal of [0,15,25,40,55,100])for(const guarded of [false,true])for(const energy of [12,45,70]){
  const b=make(name);b.enemySignal=signal;const before=JSON.stringify(b);
  const choice=c.selectEnemySpecialty(b,guarded,false,40,energy,4);
  assert.equal(JSON.stringify(b),before);
  if(!choice)continue;
  selected.add(name);if(choice.move.tactical)effects.add(choice.move.tactical);
  assert.ok(choice.move.level<=b.enemy.level&&(choice.move.cost||0)<=signal);
  assert.ok(!guarded||choice.move.pierce);
  assert.ok(c.speciesSpecialties(b.enemy).some(m=>m.key===choice.key));
 }
 assert.ok(selected.size>=45);
 assert.equal(effects.size,5);
 // Campaign AI is a bounded comeback mechanic; the developer arena remains unrestricted.
 let campaignChoice=null,campaignBattle=null;
 for(const name of roster){
  const b={...make(name),developerPractice:false,rivalSquad:[],turn:5,enemyHP:150,playerHP:240};
  const choice=c.selectEnemySpecialty(b,false,false,40,12,4);
  if(choice){campaignChoice=choice;campaignBattle=b;break;}
 }
 assert.ok(campaignChoice,"At least one legal campaign comeback specialty");
 for(const overrides of [{turn:4},{turn:6},{enemySpecialtyAttempts:1},{enemyHP:240},{enemyHP:260}]){
  assert.equal(c.selectEnemySpecialty({...campaignBattle,...overrides},false,false,40,12,4),null);
 }
 assert.ok(c.selectEnemySpecialty({...campaignBattle,developerPractice:true,enemySpecialtyAttempts:1},false,false,40,12,4));

 for(const changes of [{developerPractice:false},{tutorial:true},{turn:1},{lastEnemySpecialtyTurn:2},{overload:{firewall:true}},{enemySignal:0,enemy:{name:"Emberfang",level:1}},{playerHP:1},{rivalSquad:[{boss:true}]},{enemy:{name:"Emberfang",level:100,condition:{kind:"signal jam"}}}]){
  assert.equal(c.selectEnemySpecialty({...make("Emberfang"),...changes},false,false,40,45,4),null);
 }
});
test("enemy tactical effects target the correct side, never revive and respect hit and boost limits",()=>{
 const healed=[];
 const c=vm.createContext({currentBattle:null,battleEffect:(side,n)=>healed.push([side,n])});
 const start=source.indexOf("const coreMoves="),end=source.indexOf("const startingMoves=",start);
 vm.runInContext(fn("shiftStage","function battleSpeed")+"\n"+source.slice(start,end),c);
 const enemy={name:"Enemy"},player={name:"Player"},ally={monster:{name:"Ally"},hp:20,maxHP:100},fainted={monster:{name:"Fainted"},hp:0,maxHP:100};
 const b={enemy,player,enemyHP:80,enemyMaxHP:100,playerHP:50,playerMaxHP:100,enemySignal:60,playerSignal:20,activeRivalIndex:0,rivalSquad:[{monster:enemy,hp:100,maxHP:100},ally,fainted]};
 c.currentBattle=b;
 assert.match(c.applyTacticalMoveEffect(b,"mend",10,"enemy"),/Ally restored 8 HP/);
 assert.equal(ally.hp,28);assert.equal(fainted.hp,0);assert.equal(b.playerHP,50);
 ally.hp=100;b.enemyHP=97;assert.match(c.applyTacticalMoveEffect(b,"mend",10,"enemy"),/Enemy restored 3 HP/);
 assert.equal(b.enemyHP,100);assert.deepEqual(healed,[["enemy",3]]);
 assert.equal(c.applyTacticalMoveEffect(b,"attack",0,"enemy"),"");
 assert.match(c.applyTacticalMoveEffect(b,"attack",10,"enemy"),/rose/);
 assert.equal(b.stages.get(enemy).attack,1);
 assert.match(c.applyTacticalMoveEffect(b,"attack",10,"enemy"),/already used/);
 assert.equal(b.stages.has(player),false);
 assert.match(c.applyTacticalMoveEffect(b,"drain",10,"enemy"),/12 Signal/);
 assert.equal(b.playerSignal,8);assert.equal(b.enemySignal,60);
 assert.match(c.applyTacticalMoveEffect(b,"drain",10,"enemy"),/8 Signal/);assert.equal(b.playerSignal,0);
 b.playerHP=0;b.playerSignal=20;assert.equal(c.applyTacticalMoveEffect(b,"drain",10,"enemy"),"");assert.equal(b.playerSignal,20);
});

test("three saved move presets are independent, ownership-checked and atomic",()=>{
 const m={barcode:"5901234123457",level:100},other={barcode:"5012340000133",level:100},low={barcode:"low",level:1};
 const a=["physical","slam","energy","breaker"],b=["physical","dash","rush","crash"],d=["physical","wave","spark","burst"];
 const initial={moves:{[m.barcode]:a},equipped:{[m.barcode]:"gear1",[other.barcode]:"gear2"},claims:{},eggs:{},skins:{}};
 let busy=false,fail=false;
 const c=vm.createContext({expansion:initial,collection:[m,other,low],expansionWritable:true,monsterBusy:()=>busy,saveExpansion:next=>{if(fail)return false;c.expansion=next;return true;}});
 vm.runInContext(source.slice(source.indexOf("const coreMoves="),source.indexOf("function useCoreMove("))+"\n"+fn("readMovePresets","function battleKitPanel"),c);
 const plain=x=>JSON.parse(JSON.stringify(x));
 assert.deepEqual(plain(c.readMovePresets(m)),[null,null,null]);
 assert.equal(c.changeMovePreset(m,0,"save",b),true);
 assert.equal(c.changeMovePreset(m,1,"save",d),true);
 assert.equal(c.changeMovePreset(m,2,"save",a),true);
 assert.deepEqual(plain(c.equippedMoves(m)),a);
 assert.equal(c.changeMovePreset(m,0,"apply"),true);
 assert.deepEqual(plain(c.equippedMoves(m)),b);
 assert.deepEqual(plain(c.expansion.equipped),initial.equipped);
 assert.equal(c.changeMovePreset(other,0,"save",d),true);
 assert.deepEqual(plain(c.readMovePresets(other)),[d,null,null]);
 const copy=c.readMovePresets(m);copy[1][0]="invalid";
 assert.deepEqual(plain(c.readMovePresets(m)[1]),d);
 assert.equal(c.changeMovePreset(m,0,"delete"),true);
 assert.equal(c.changeMovePreset(m,0,"apply"),false);
 assert.deepEqual(plain(c.equippedMoves(m)),b);
 assert.equal(c.changeMovePreset(m,3,"save",a),false);
 assert.equal(c.changeMovePreset(low,0,"save",b),false);
 assert.equal(c.changeMovePreset({...m},1,"apply"),false);
 assert.equal(c.changeMovePreset(m,1,"save",["physical","physical","energy","breaker"]),false);
 assert.equal(c.changeMovePreset(m,1,"save",new Array(4)),false);
 assert.equal(c.validMovePresets(m,new Array(3)),false);
 const before=JSON.stringify(c.expansion);
 busy=true;assert.equal(c.changeMovePreset(m,1,"apply"),false);
 busy=false;fail=true;
 for(const action of ["save","apply","delete"])assert.equal(c.changeMovePreset(m,1,action,a),false);
 assert.equal(JSON.stringify(c.expansion),before);
 fail=false;c.expansionWritable=false;
 assert.equal(c.changeMovePreset(m,1,"apply"),false);
 c.expansionWritable=true;
 assert.equal(c.changeMovePreset(m,1,"delete"),true);
 assert.equal(c.changeMovePreset(m,2,"delete"),true);
 assert.equal(Object.hasOwn(c.expansion.movePresets,m.barcode),false);
 assert.deepEqual(plain(c.expansion.equipped),initial.equipped);
 assert.equal(Object.hasOwn(initial,"movePresets"),false);
});
test("full backups round-trip valid move presets and reject invalid ownership or move slots",async()=>{
 const keys=["physical","slam","energy","breaker"],f=restoreFixture();
 const progress=JSON.parse(f.data.expansion);progress.movePresets={[f.m.barcode]:[keys,null,keys]};
 f.data.expansion=JSON.stringify(progress);await f.run();
 assert.equal(f.reloads(),1);assert.equal(f.storage.get("expansion"),f.data.expansion);
 for(const corrupt of [
  x=>({[x.m.barcode]:[keys,null]}),
  x=>({[x.m.barcode]:[["physical","physical","slam","energy"],null,null]}),
  x=>({[x.m.barcode]:[["physical","dash","rush","crash"],null,null]}),
  x=>({unowned:[keys,null,null]}),
  x=>({[x.m.barcode]:[null,null,"bad"]}),
  ()=>[]
 ]){
  const x=restoreFixture(),p=JSON.parse(x.data.expansion);p.movePresets=corrupt(x);x.data.expansion=JSON.stringify(p);
  await x.run();assert.equal(x.writes(),0);assert.equal(x.reloads(),0);assert.match(x.alerts.at(-1),/Invalid move presets/);
 }
});
test("donated monsters lose their saved presets without affecting other monsters",()=>{
 const c=vm.createContext({expansion:{moves:{a:[]},movePresets:{a:[null,null,null],b:[null,null,null]},equipped:{a:"gear"},skins:{}}});
 vm.runInContext(fn("clearDonatedAssignments","function saveExpansion"),c);
 assert.equal(c.clearDonatedAssignments([{barcode:"a"}]),true);
 assert.equal(Object.hasOwn(c.expansion.movePresets,"a"),false);
 assert.equal(Object.hasOwn(c.expansion.movePresets,"b"),true);
 assert.equal(Object.hasOwn(c.expansion.equipped,"a"),false);
});

test("recommended move sets cover the roster, all unlock levels and equipment without changing saved kits",()=>{
 const engine=require("../balance/engine.cjs")(undefined,{fullRoster:true});
 const kinds=["fang","armour","core","amulet","amplifier","orb","relic","charm","lens","scope"];
 const expansion={claims:Object.fromEntries(kinds.map(kind=>[kind,{kind:"equipment",gear:kind,tier:4}])),
  equipped:{},moves:{"example":["physical","slam","energy","breaker"]},movePresets:{}};
 const before=JSON.stringify(expansion);
 const c=vm.createContext({expansion,getRole:m=>engine.profile(m).role,monsterStats:m=>m.stats,
  geneBonus:()=>0,offlineBalancedPower:()=>75,speciesMove:(_m,energy)=>energy?"Energy":"Physical"});
 vm.runInContext(source.slice(source.indexOf("const gearBonuses="),source.indexOf("let expansion=",source.indexOf("const gearBonuses=")))+
  source.slice(source.indexOf("const coreMoves="),source.indexOf("function useCoreMove("))+
  fn("recommendMoveLoadout","function battleKitPanel"),c);
 let specialized=0,styleChanges=0,gearChanges=0;
 for(let i=0;i<engine.roster.length;i++)for(const level of [1,5,10,15,20,30,40,60,80,100]){
  const m=engine.build(i,level,0),base=c.recommendMoveLoadout(m,"","role");
  for(const style of ["role","offence","signal"])for(const code of ["",...kinds]){
   const r=c.recommendMoveLoadout(m,code,style);
   assert.equal(c.validMoves(m,r.keys),true,m.name+" level "+level);
   const moves=r.keys.map(key=>c.moveDefinition(m,key));
   assert.ok(moves.some(x=>!x.cost&&x.gain>0));
   assert.ok(moves.some(x=>x.energy));
   assert.ok(moves.some(x=>x.pierce));
   assert.equal(r.opening,code==="amplifier"?40:20);
   if(!code&&style==="role")assert.equal(JSON.stringify(r),JSON.stringify(base));
   if(level===100&&style==="role"&&!code&&r.specialties.length)specialized++;
   if(level===100&&style!=="role"&&!code&&JSON.stringify(r.keys)!==JSON.stringify(base.keys))styleChanges++;
   if(level===100&&style==="role"&&code&&JSON.stringify(r.keys)!==JSON.stringify(base.keys))gearChanges++;
  }
 }
 assert.ok(specialized>=40);
 assert.ok(styleChanges>40);
 assert.ok(gearChanges>20);
 assert.equal(JSON.stringify(expansion),before);
 const m=engine.build(0,100,0);
 assert.equal(JSON.stringify(c.recommendMoveLoadout(m,"__proto__","unknown")),JSON.stringify(c.recommendMoveLoadout(m,"","role")));
 c.geneBonus=()=>.1;assert.equal(c.recommendMoveLoadout(m,"amplifier","signal").opening,50);
});

test("loadout comparison uses the same recommendations and calculates neutral metrics without mutating saves",()=>{
 const engine=require("../balance/engine.cjs")(undefined,{fullRoster:true});
 const kinds=["fang","armour","core","amulet","amplifier","orb","relic","charm","lens","scope"];
 const expansion={claims:Object.fromEntries(kinds.map(gear=>[gear,{kind:"equipment",gear,tier:4}])),moves:{},equipped:{}};
 const before=JSON.stringify(expansion);
 const c=vm.createContext({expansion,getRole:m=>engine.profile(m).role,monsterStats:m=>m.stats,
  geneBonus:()=>0,offlineBalancedPower:()=>75,speciesMove:(_m,energy)=>energy?"Energy":"Physical",
  moveElement:(m,energy)=>engine.profile(m).types[energy?1:0]||engine.profile(m).types[0],
  battleTypeNames:Object.fromEntries(engine.roster.flatMap(m=>m.types.map(t=>[t,t]))),
  moveConditions:{fire:"burn"},gearText:code=>code||"None"});
 vm.runInContext(source.slice(source.indexOf("const gearBonuses="),source.indexOf("let expansion=",source.indexOf("const gearBonuses=")))+
  source.slice(source.indexOf("const coreMoves="),source.indexOf("function useCoreMove("))+
  fn("recommendMoveLoadout","function battleKitPanel"),c);
 for(let i=0;i<engine.roster.length;i++)for(const level of [1,5,10,15,20,30,40,60,80,100]){
  const m=engine.build(i,level,0);
  for(const code of ["",...kinds]){
   const r=c.recommendMoveLoadout(m,code,"role"),v=c.summarizeMoveLoadout(m,r.keys,code);
   assert.equal(c.validMoves(m,r.keys),true);assert.equal(v.names.length,4);
   assert.equal(v.opening,r.opening);assert.equal(Math.round(v.generator),r.generator);
   assert.ok(v.bestDamage>=v.openingDamage&&v.openingDamage>=v.freeDamage&&v.free>=1&&v.ready>=v.free);
   assert.ok(v.accuracy>=0&&v.accuracy<=100&&v.critical>=0&&v.critical<=100);
   assert.ok(v.coverage.includes("Neutral piercing")&&v.coverage.some(t=>t.endsWith(" energy")));
   const rows=c.loadoutComparisonRows(m,r.keys,r.keys,code,code);
   assert.equal(rows.length,16);assert.ok(rows.every(row=>row[1]===row[2]));
  }
 }
 const m=engine.build(0,100,0),keys=["slam","crash","energy","breaker"],paid=["cleave","crash","energy","breaker"];
 const base=c.summarizeMoveLoadout(m,keys,""),lens=c.summarizeMoveLoadout(m,keys,"lens"),scope=c.summarizeMoveLoadout(m,keys,"scope"),amp=c.summarizeMoveLoadout(m,keys,"amplifier"),empty=c.summarizeMoveLoadout(m,paid,"");
 assert.ok(lens.accuracy>base.accuracy&&lens.bestDamage>=base.bestDamage);
 assert.ok(scope.critical>base.critical&&scope.bestDamage>=base.bestDamage);
 assert.equal(amp.opening,40);assert.ok(amp.ready>base.ready);
 assert.equal(empty.free,0);assert.equal(empty.freeDamage,null);assert.equal(empty.generator,0);
 assert.equal(c.summarizeMoveLoadout(m,["physical","physical","energy","breaker"],""),null);
 assert.equal(c.loadoutComparisonRows(m,keys,[],"","").length,0);
 assert.equal(JSON.stringify(expansion),before);
});

test("Phase 10C loadout editor previews, saves, restores and dispatches offline moves",()=>{
 class El{
  constructor(tag){this.tag=tag;this.children=[];this.attrs={};this.style={};this.classList={add(){}};this.value="";this.textContent="";this.disabled=false;this.open=false;}
  append(el){this.children.push(el);}
  replaceChildren(){this.children=[];}
  setAttribute(k,v){this.attrs[k]=v;}
  addEventListener(event,handler){this["on"+event]=handler;}
  click(){if(!this.disabled)this.onclick?.();}
 }
 const all=(node,p)=>[...(p(node)?[node]:[]),...node.children.flatMap(el=>all(el,p))];
 const find=(node,p)=>{const items=all(node,p);assert.equal(items.length,1);return items[0];};
 const plain=x=>JSON.parse(JSON.stringify(x));
 const engine=require("../balance/engine.cjs")(),m={...engine.build(0,100,0),barcode:"5901234123457",familyId:"fire"};
 const other={...engine.build(1,100,0),barcode:"5012340000133"};
 const base=["physical","slam","energy","breaker"],preset=["spark","wave","dash","breach"];
 const held={[m.barcode]:"fang",[other.barcode]:"scope"};
 const initial={claims:{fang:{kind:"equipment",gear:"fang",tier:2},lens:{kind:"equipment",gear:"lens",tier:4},scope:{kind:"equipment",gear:"scope",tier:2}},equipped:held,moves:{[m.barcode]:base},eggs:{},skins:{}};
 let stored=JSON.stringify(initial),writes=0,busy=false,fail=false;
 const types=Object.fromEntries(engine.roster.flatMap(x=>x.types.map(t=>[t,t])));
 const buttons=Array.from({length:4},()=>new El("button")),used=[];
 const c=vm.createContext({document:{createElement:t=>new El(t)},expansion:plain(initial),expansionWritable:true,expansionKey:"expansion",collection:[m,other],monsterBusy:()=>busy,
  gameStorage:{setItem(_key,value){if(fail)throw Error("save rejected");stored=value;writes++;}},
  console:{error(){}},confirm:()=>true,gearNames:{fang:"Power Fang",lens:"Precision Lens",scope:"Critical Module"},
  gearRarities:["Common","Uncommon","Rare","Epic","Legendary"],gearText:code=>code||"None",gearTacticalNote:()=>"",
  getRole:m=>engine.profile(m).role,monsterStats:m=>m.stats,geneBonus:()=>0,offlineBalancedPower:()=>75,speciesMove:(_m,energy)=>energy?"Energy":"Physical",
  moveElement:(m,energy)=>engine.profile(m).types[energy?1:0]||engine.profile(m).types[0],battleTypeNames:types,battleTypeSymbols:types,
  moveConditions:{fire:"burn"},conditionRules:{burn:[.2]},combatCondition:()=>null,
  elementMultiplier:(a,d,energy)=>{assert.equal(a,m);assert.equal(d,other);return energy?.5:2;},
  gearFor:(mon,kind)=>{const item=c.expansion.claims[c.expansion.equipped[mon.barcode]];return item?.gear===kind?c.gearBonus(kind,item.tier)/100:0;},
  attackButton:buttons[0],surgeButton:buttons[1],elementalButton:buttons[2],breakerButton:buttons[3],currentBattle:null,active:true,useCoreMove:key=>used.push(key)});
 vm.runInContext(source.slice(source.indexOf("const gearBonuses="),source.indexOf("let expansion=",source.indexOf("const gearBonuses=")))+
  source.slice(source.indexOf("const coreMoves="),source.indexOf("function useCoreMove("))+
  fn("saveExpansion","// V73:")+fn("gearLocked","function expansionReward"),c);
 let panel=c.battleKitPanel(m);
 const button=label=>find(panel,el=>el.tag==="button"&&el.textContent===label);
 const select=label=>find(panel,el=>el.tag==="select"&&el.attrs["aria-label"]===label);
 const comparison=()=>find(panel,el=>el.tag==="details"&&el.children.some(x=>x.tag==="summary"&&x.textContent==="Compare equipped & proposed loadout"));
 const row=label=>find(comparison(),el=>el.tag==="tr"&&el.children[0]?.textContent===label);
 const slots=()=>all(panel,el=>el.tag==="label").map(el=>el.children[0]);
 const selected=()=>slots().map(el=>el.value),active=()=>plain(c.equippedMoves(m)),gear=()=>plain(c.expansion.equipped);
 assert.deepEqual(selected(),base);assert.equal(button("Preview preset").disabled,true);
 for(const [i,key] of preset.entries()){const slot=slots()[i];slot.value=key;slot.onchange();}
 assert.deepEqual(selected(),preset);
 button("Save selected moves").click();
 assert.deepEqual(plain(c.readMovePresets(m)),[preset,null,null]);assert.deepEqual(active(),base);assert.deepEqual(gear(),held);assert.equal(writes,1);
 select("Held item").value="lens";select("Held item").onchange();
 select("Recommendation strategy").value="offence";select("Recommendation strategy").onchange();
 button("Preview recommended moves").click();
 assert.deepEqual(selected(),plain(c.recommendMoveLoadout(m,"lens","offence").keys));assert.equal(comparison().open,true);
 assert.deepEqual(row("Held item").children.slice(1).map(x=>x.textContent),["fang","lens"]);
 button("Preview preset").click();assert.deepEqual(selected(),preset);assert.deepEqual(active(),base);assert.deepEqual(gear(),held);assert.equal(writes,1);
 button("Use preset").click();assert.deepEqual(active(),preset);assert.deepEqual(gear(),held);assert.equal(writes,2);
 button("Save changes").click();assert.deepEqual(gear(),{...held,[m.barcode]:"lens"});assert.equal(writes,3);
 c.expansion=JSON.parse(stored);panel=c.battleKitPanel(m);
 assert.deepEqual(selected(),preset);assert.equal(select("Held item").value,"lens");assert.deepEqual(plain(c.readMovePresets(m)),[preset,null,null]);
 assert.equal(row("Moves").children[1].textContent,row("Moves").children[2].textContent);
 const dispatch=source.indexOf("[attackButton,surgeButton,elementalButton,breakerButton].forEach((button,slot)=>{");
 const dispatchEnd=source.indexOf("defendButton.addEventListener",dispatch);
 const render=source.indexOf("const player=currentBattle.player;\n  const ready=currentBattle.playerSignal;");
 const renderEnd=source.indexOf("  defendButton.disabled = !active;",render);
 assert.ok(dispatch>=0&&dispatchEnd>dispatch&&render>=0&&renderEnd>render);
 vm.runInContext(source.slice(dispatch,dispatchEnd),c);
 c.currentBattle={player:m,enemy:other,playerSignal:100};vm.runInContext("{"+source.slice(render,renderEnd)+"}",c);
 for(const [i,key] of preset.entries()){
  assert.ok(buttons[i].textContent.includes(c.moveTitle(m,key).toUpperCase()));assert.ok(buttons[i].textContent.includes(c.moveSignal(c.moveDefinition(m,key))));
  assert.match(buttons[i].textContent,c.moveDefinition(m,key).pierce?/Guard pierce/:c.moveDefinition(m,key).energy?/Resisted ×0.5/:/Advantage ×2/);
  assert.equal(buttons[i].disabled,false);buttons[i].click();
 }
 assert.deepEqual(used,preset);
 c.currentBattle.playerSignal=0;vm.runInContext("{"+source.slice(render,renderEnd)+"}",c);
 for(const [i,key] of preset.entries())assert.equal(buttons[i].disabled,!!c.moveDefinition(m,key).cost);
 const saved=stored;fail=true;button("Delete preset").click();assert.equal(stored,saved);assert.equal(writes,3);assert.deepEqual(plain(c.readMovePresets(m)),[preset,null,null]);
 fail=false;busy=true;panel=c.battleKitPanel(m);assert.equal(button("Save changes").disabled,true);assert.equal(button("Use preset").disabled,true);
 busy=false;panel=c.battleKitPanel(m);button("Delete preset").click();assert.deepEqual(plain(c.readMovePresets(m)),[null,null,null]);assert.deepEqual(active(),preset);assert.equal(gear()[m.barcode],"lens");assert.equal(writes,4);
});

test("easy Standard auto battle requires a clear level and stat lead and stops before risky play",()=>{
 const c=vm.createContext({monsterStats:m=>m.stats,equippedMoves:()=>["physical","energy","breaker"],
  moveDefinition:(_m,key)=>({physical:{power:1,gain:20},energy:{power:1,cost:35,energy:true},breaker:{power:1.55,cost:55,pierce:true}})[key],
  standardMoveDamage:(_a,_d,energy)=>energy?45:20,getMoveDamage:()=>36,moveAccuracy:()=>100});
 vm.runInContext(fn("easyBattleEligible"," function renderEasyBattleControls"),c);
 const stats=n=>Object.fromEntries(["hp","attack","defence","specialAttack","specialDefence","speed"].map(k=>[k,n]));
 const b={standardNumber:12,player:{level:20,stats:stats(120)},enemy:{level:15,stats:stats(100)},playerHP:100,playerMaxHP:100,enemyHP:100,playerSignal:20,turn:1};
 assert.equal(c.easyBattleEligible(b),true);assert.equal(c.easyBattleSafe(b),true);
 assert.equal(c.easyBattleEligible({...b,standardNumber:0,replayStage:40}),true);
 assert.equal(c.easyBattleEligible({...b,standardNumber:0,replayStage:40,rivalLadder:true}),false);
 assert.equal(c.easyBattleEligible({...b,standardNumber:0,replayStage:40,wildEncounter:true}),false);
 for(const changes of [{standardNumber:0},{standardNumber:401},{tutorial:true},{developerPractice:true},{rivalSquad:[]},{rivalLadder:true},{championship:true},{towerFloor:1},{regionIndex:0},{secretCode:"boss"}]){
  assert.equal(c.easyBattleEligible({...b,...changes}),false);
 }
 for(const level of [16,17,18,19,20,21])assert.equal(c.easyBattleEligible({...b,enemy:{...b.enemy,level}}),false);
 assert.equal(c.easyBattleEligible({...b,player:{...b.player,stats:stats(114)}}),false);
 assert.equal(c.easyBattleEligible({...b,player:{...b.player,stats:stats(115)}}),true);
 assert.equal(c.easyBattleEligible({...b,enemy:{...b.enemy,stats:stats(140)}}),false);
 for(const changes of [{playerHP:35},{playerHP:0},{enemyHP:0},{autoPlayer:{}},{autoEnabled:true,autoStartTurn:1,turn:41}]){
  assert.equal(c.easyBattleSafe({...b,...changes}),false);
 }
 assert.equal(c.easyBattleChoice(b),"physical");
 assert.equal(c.easyBattleChoice({...b,playerSignal:35}),"energy");
 assert.equal(c.easyBattleChoice({...b,playerSignal:55,enemyGuard:true}),"breaker");
 c.equippedMoves=()=>["energy","breaker"];
 assert.equal(c.easyBattleChoice(b),null);
});

test("team strategy reads equipped offensive coverage, dual-type resistance and Signal gaps without mutating kits",()=>{
 const types=["fire","water","leaf","earth"],beats={fire:["leaf"],water:["fire","earth"],leaf:["water","earth"],earth:[]};
 const c=vm.createContext({standardTypes:types,battleElements:m=>m.types,equippedMoves:m=>m.keys,
  moveDefinition:(_m,key)=>({physical:{power:1,gain:20},energy:{power:1,cost:35,energy:true},breaker:{power:1.55,cost:55,pierce:true},dash:{power:1,cost:20}})[key],
  moveElement:(m,energy)=>energy&&m.types[1]||m.types[0],typeFactor:(attack,targets)=>{const score=targets.reduce((n,t)=>n+Number(beats[attack].includes(t))-Number(beats[t].includes(attack)),0);return score>0?2:score<0?.5:1;}});
 vm.runInContext(fn("squadMoveCoverage","function renderBattleAssessment"),c);
 const a={name:"Flame",types:["fire","water"],keys:["physical","dash"]},b={name:"Leaf",nickname:"Fern",types:["leaf"],keys:["energy","breaker"]};
 const team=[a,b],before=JSON.stringify(team),plain=x=>JSON.parse(JSON.stringify(x));
 const coverage=plain(c.squadMoveCoverage(team)),row=type=>coverage.rows.find(r=>r.type===type);
 assert.deepEqual(row("leaf").counters,["Flame"]);
 assert.deepEqual(row("fire").counters,[]);
 assert.deepEqual(row("earth").counters,["Fern"]);
 assert.deepEqual(row("water").resists,["Fern"]);
 assert.deepEqual(row("water").weak,["Flame"]);
 assert.deepEqual(coverage.noFree,["Fern"]);
 assert.equal(coverage.hasPierce,true);
 assert.equal(JSON.stringify(team),before);
 a.keys=["energy","dash"];
 const updated=plain(c.squadMoveCoverage(team));
 assert.deepEqual(updated.rows.find(r=>r.type==="fire").counters,["Flame"]);
 assert.deepEqual(updated.noFree,["Flame","Fern"]);
 assert.equal(c.squadMoveCoverage([a]).hasPierce,false);
 assert.equal(c.squadMoveCoverage([]).rows.every(r=>!r.counters.length&&!r.resists.length&&!r.weak.length),true);
});

test("tactical switch preview reports actual affordable moves and entry hazards without changing battle state",()=>{
 const c=vm.createContext({hazardRules:{shards:["Shard Field","HP"],mine:["Signal Mine","Signal"],mist:["Toxic Mist","Poison"],gravity:["Gravity Trap","Speed"]},
  equippedMoves:m=>m.keys,moveDefinition:(_m,key)=>({physical:{power:1,gain:20},energy:{power:1,cost:35,energy:true},breaker:{power:1.55,cost:55,pierce:true}})[key],
  moveTitle:(_m,key)=>key,battleElements:m=>m.types,elementMultiplier:(m,n,energy,b)=>{
    const t=m.types[energy&&m.types[1]?1:0],v=n.types[0];
    const score=t==="water"&&v==="fire"?2:t==="fire"&&v==="water"?.5:1;
    return score*(b.weather==="rain"&&t==="water"?1.25:1);
  }});
 vm.runInContext(fn("tacticalSwitchPreview","function renderSwitchChoices"),c);
 const m={name:"Tide",types:["water"],keys:["physical","energy","breaker"]},member={monster:m,hp:40,maxHP:100,signal:55};
 const b={enemy:{name:"Flame",types:["fire"]},hazards:{player:"mine"},weather:"rain"};
 const before=JSON.stringify({b,member});
 const plain=x=>JSON.parse(JSON.stringify(x));
 const mine=plain(c.tacticalSwitchPreview(b,member));
 assert.equal(mine.hp,40);assert.equal(mine.signal,30);
 assert.equal(mine.hazard,"Signal Mine");
 assert.deepEqual(mine.ready.map(m=>m.name),["physical"]);
 assert.equal(mine.counters[0].factor,2.5);assert.equal(mine.resistant,true);
 assert.equal(JSON.stringify({b,member}),before);
 const shards=plain(c.tacticalSwitchPreview({...b,hazards:{player:"shards"}},{...member,hp:5}));
 assert.equal(shards.hp,1);assert.equal(shards.signal,55);
 assert.deepEqual(shards.ready.map(m=>m.name),["physical","energy","breaker"]);
 assert.equal(shards.ready[2].factor,1);assert.equal(shards.counters.length,2);
 assert.equal(c.tacticalSwitchPreview({...b,hazards:{player:"mist"}},member).hazard,"Toxic Mist");
 assert.equal(c.tacticalSwitchPreview({...b,hazards:{player:"gravity"}},member).hazard,"Gravity Trap");
 const clear=c.tacticalSwitchPreview({...b,hazards:{}},member);
 assert.equal(clear.hp,member.hp);assert.equal(clear.signal,member.signal);assert.equal(clear.hazard,"");
});

test("team combinations identify distinct partners and actual equipped abilities without changing the squad",()=>{
 const c=vm.createContext({getBattleType:m=>m.type,getRole:m=>m.role,
  roleFormation:ms=>ms.length===3&&new Set(ms.map(m=>m.role)).size===1?"mastery":"",
  gearFor:(m,key)=>key==="amplifier"?(m.amplifier||0):0,geneBonus:(m,key)=>key==="Focused"?(m.focused||0):0,
  equippedMoves:m=>m.keys,moveDefinition:(_m,key)=>({physical:{power:1,gain:20},mend:{power:1,cost:20,tactical:"mend"},drain:{power:1,cost:35,tactical:"drain"},speed:{power:1,cost:30,tactical:"speed"}})[key],
  moveTitle:(_m,key)=>key,roleActionLabel:m=>m.role+" • 40 SIGNAL"});
 vm.runInContext(fn("squadTacticalCombinations","function renderSquadTactics"),c);
 const tank={name:"Tank",role:"tank",type:"water",keys:["physical"]},
  healer={name:"Healer",nickname:"Fern",role:"support",type:"leaf",keys:["physical","mend"],amplifier:.15,focused:.05},
  attacker={name:"Striker",role:"attacker",type:"fire",keys:["physical","drain","speed"]};
 const team=[tank,healer,attacker],before=JSON.stringify(team);
 const plain=x=>JSON.parse(JSON.stringify(x));
 const result=plain(c.squadTacticalCombinations(team));
 assert.deepEqual(result.members.map(m=>m.opening),[20,40,20]);
 assert.equal(result.members[1].roleReady,true);
 assert.deepEqual(result.members[2].ready,["physical"]);
 assert.deepEqual(result.members[2].tactical.map(m=>m.effect),["drain","speed"]);
 assert.deepEqual(result.combinations.find(x=>x.title==="Defensive core").partners,["Tank (slot 1)","Fern (slot 2)"]);
 assert.ok(result.combinations.some(x=>x.title==="Sustained offence"));
 assert.ok(result.combinations.some(x=>x.title==="Recovery and control"));
 assert.ok(result.combinations.every(x=>x.partners[0]!==x.partners[1]));
 assert.equal(JSON.stringify(team),before);
 assert.deepEqual(plain(c.squadTacticalCombinations([{...attacker,keys:["mend","drain"]}]).combinations),[]);
 const unity=[tank,{...tank,name:"Second"},{...tank,name:"Third",amplifier:.15,focused:.05}];
 assert.deepEqual(plain(c.squadTacticalCombinations(unity)).members.map(m=>m.opening),[40,40,60]);
 const two=unity.slice(0,2);
 assert.deepEqual(plain(c.squadTacticalCombinations(two)).members.map(m=>m.opening),[20,20]);
 assert.deepEqual(plain(c.squadTacticalCombinations([])),{members:[],combinations:[]});
});

test("advanced finishing moves account for guard, shield, affordable Signal and the damage cap",()=>{
 const c=vm.createContext({ELEMENTAL_COST:35,BREAKER_COST:55});
 vm.runInContext(fn("enemyProjectedDamage","function enemyAttack("),c);
 const b={playerHP:24,playerMaxHP:100,enemySignal:55};
 // Normal capped hit is 34, guarded is 17, and piercing guarded is 28.
 assert.equal(c.enemyFinishingMove(b,100,100,100,true,false),"breaker");
 assert.equal(c.enemyFinishingMove({...b,enemySignal:54},100,100,100,true,false),null);
 assert.equal(c.enemyFinishingMove(b,100,100,100,true,true),null);
 assert.equal(c.enemyFinishingMove({...b,playerHP:18},100,100,100,true,true),"breaker");
 assert.equal(c.enemyFinishingMove({...b,playerHP:17},100,100,100,true,false),"physical");
 assert.equal(c.enemyFinishingMove(b,100,100,100,false,false),"physical");
 assert.equal(c.enemyFinishingMove(b,10,100,0,false,false),"energy");
 assert.equal(c.enemyFinishingMove({...b,enemySignal:34},10,100,0,false,false),null);
 assert.equal(c.enemyFinishingMove({...b,playerHP:35},100,100,100,false,false),null);
 assert.equal(c.enemyFinishingMove({...b,playerHP:0},100,100,100,false,false),null);
});
test("advanced enemies commit an affordable finishing breaker rather than spending the turn on field setup",()=>{
 const calls=[],passiveFX=[];
 const enemy={name:"Rival",familyId:"fire"},player={name:"Lead",level:20};
 const b={enemy,player,enemyHP:90,enemyMaxHP:100,playerHP:24,playerMaxHP:100,enemySignal:55,playerSignal:0,turn:5,
  rivalSquad:[{boss:false}],activeRivalIndex:0};
 const c=vm.createContext({currentBattle:b,battleFinished:false,playerIsDefending:true,shieldCapsuleActive:false,ELEMENTAL_COST:35,BREAKER_COST:55,
  coreMoves:{breaker:{power:1.55}},conditionTurn:()=>({note:"",skip:false}),standardMoveDamage:()=>100,
  getMoveDamage:()=>100,combatCondition:()=>null,rivalFieldAction:()=>{calls.push("field");return "Field setup";},
  rivalSwitchCandidate:()=>{calls.push("switch");return 0;},getRole:()=>"attacker",battleLog:{textContent:""},
  updateBattleSignals:()=>{},updateBattleHealth:()=>{},moveConditions:{},selectEnemySpecialty:()=>{calls.push("specialty");return null;},
  rollCoreHit:(_key,damage)=>({damage,critical:false}),surviveHit:(_b,_side,damage)=>({damage,note:""}),
  chargeOverload:()=>{},battleEffect:()=>{},knockoutBonus:()=>"",storeActiveSquadState:()=>{},
  damagePassiveVisuals:(_b,a,d,typed,elemental)=>passiveFX.push([a,d,typed,elemental]),
  finishBattle:()=>{calls.push("finished");c.battleFinished=true;},Math,window:{}});
 vm.runInContext(fn("enemyProjectedDamage","function renderBattleItems("),c);
 c.enemyAttack();
 assert.deepEqual(calls,["finished"]);assert.equal(b.enemySignal,0);assert.equal(b.playerHP,0);
 assert.match(c.battleLog.textContent,/RIFT BREAKER/);
 assert.deepEqual(passiveFX,[[enemy,player,false,false]]);
 // If the same charged attack cannot finish, retain existing setup opportunities.
 Object.assign(b,{playerHP:35,enemySignal:55});c.battleFinished=false;c.playerIsDefending=true;calls.length=0;
 c.enemyAttack();assert.deepEqual(calls,["field"]);assert.equal(b.enemySignal,55);assert.equal(b.playerHP,35);
});

test("advanced team healing previews only recoverable HP and never counts fainted members",()=>{
 const c=vm.createContext({Math});
 vm.runInContext(fn("enemyTeamHealPreview","function enemyAttack("),c);
 const b={enemyHP:99,enemyMaxHP:100,activeRivalIndex:0,rivalSquad:[{hp:10,maxHP:100},{hp:0,maxHP:200},{hp:49,maxHP:50}]};
 const before=JSON.stringify(b);
 assert.equal(c.enemyTeamHealPreview(b),2);
 assert.equal(JSON.stringify(b),before);
 assert.equal(c.enemyTeamHealPreview({...b,enemyHP:20}),16);
 assert.equal(c.enemyTeamHealPreview({enemyHP:20,enemyMaxHP:101}),16);
 assert.equal(c.enemyTeamHealPreview({enemyHP:0,enemyMaxHP:100}),0);
 assert.equal(c.enemyTeamHealPreview({enemyHP:100,enemyMaxHP:100}),0);
});
test("advanced tank uses one emergency Guard while ordinary Fortify remains available",()=>{
 const c=vm.createContext({ELEMENTAL_COST:35,BREAKER_COST:55,Math:Object.assign(Object.create(Math),{random:()=>.9}),battleFinished:false,
  playerIsDefending:false,shieldCapsuleActive:false,conditionTurn:()=>({note:"",skip:false}),
  standardMoveDamage:()=>10,combatCondition:()=>null,getRole:()=>"tank",
  battleLog:{textContent:""},battleEffect:()=>{},updateBattleSignals:()=>{},
  gainSignal:(side,n)=>{c.currentBattle[side+"Signal"]=Math.min(100,c.currentBattle[side+"Signal"]+n);},
  rivalFieldAction:()=>"",rivalSwitchCandidate:()=>-1});
 vm.runInContext(fn("enemyProjectedDamage","function renderBattleItems("),c);
 const base={enemy:{name:"Tank",familyId:"water"},player:{name:"Lead",level:20},enemyHP:40,enemyMaxHP:100,
  playerHP:100,playerMaxHP:100,enemySignal:50,playerSignal:35,turn:5};
 c.currentBattle={...base,towerFloor:1};c.enemyAttack();
 assert.equal(c.currentBattle.enemyGuard,true);
 assert.equal(c.currentBattle.enemySignal,80);
 assert.equal(c.currentBattle.lastEnemyRoleTurn,5);
 assert.equal(c.currentBattle.enemyConserveUsed,true);
 assert.match(c.battleLog.textContent,/conserve resources/);
 Object.assign(c.currentBattle,{enemyGuard:false,enemySignal:50,turn:8});
 c.enemyAttack();
 assert.equal(c.currentBattle.enemySignal,25);
 assert.match(c.battleLog.textContent,/Fortify/);
 for(const change of [{enemyHP:60},{enemySignal:70}]){
  c.currentBattle={...base,towerFloor:1,...change};c.enemyAttack();
  assert.equal(c.currentBattle.enemySignal, c.currentBattle.enemyGuard?(change.enemySignal??50)-25:-1);
  assert.equal(c.currentBattle.enemyConserveUsed,undefined);
  assert.match(c.battleLog.textContent,/Fortify/);
 }
 c.currentBattle={...base,standardNumber:12};c.enemyAttack();
 assert.equal(c.currentBattle.enemyGuard,true);
 assert.equal(c.currentBattle.enemySignal,25);
 assert.equal(c.currentBattle.enemyConserveUsed,undefined);
 assert.match(c.battleLog.textContent,/Fortify/);
});

test("advanced healer skips negligible recovery and heals living allies when useful",()=>{
 const passiveFX=[];
 const c=vm.createContext({ELEMENTAL_COST:35,BREAKER_COST:55,Math:Object.assign(Object.create(Math),{random:()=>.9}),battleFinished:false,
  playerIsDefending:false,shieldCapsuleActive:false,conditionTurn:()=>({note:"",skip:false}),
  standardMoveDamage:()=>10,combatCondition:()=>null,getRole:()=>"support",speciesMove:()=>"Physical",
  battleLog:{textContent:""},battleEffect:()=>{},updateBattleSignals:()=>{},updateBattleHealth:()=>{},
  gainSignal:(side,n)=>{c.currentBattle[side+"Signal"]=Math.min(100,c.currentBattle[side+"Signal"]+n);},
  rivalFieldAction:()=>"",rivalSwitchCandidate:()=>-1,selectEnemySpecialty:()=>null,moveConditions:{},
  rollCoreHit:(_key,damage)=>({damage,critical:false}),surviveHit:(_b,_side,damage)=>({damage,note:""}),chargeOverload:()=>{},
  damagePassiveVisuals:(_b,a,d,typed,elemental)=>passiveFX.push([a,d,typed,elemental]),
  saveActiveRivalState:()=>{const b=c.currentBattle;b.rivalSquad[b.activeRivalIndex].hp=b.enemyHP;}});
 vm.runInContext(fn("enemyProjectedDamage","function renderBattleItems("),c);
 const setup=hp=>({enemy:{name:"Support",familyId:"nature"},player:{name:"Lead",level:20},
  enemyHP:hp,enemyMaxHP:100,playerHP:100,playerMaxHP:100,enemySignal:40,playerSignal:35,turn:5,
  rivalSquad:[{hp:10,maxHP:100},{hp:0,maxHP:200},{hp:49,maxHP:50}],activeRivalIndex:0});
 c.currentBattle=setup(99);c.enemyAttack();
 assert.doesNotMatch(c.battleLog.textContent,/Team Heal/);
 assert.equal(c.currentBattle.enemySignal,65);
 assert.equal(c.currentBattle.enemyHP,99);
 c.currentBattle=setup(20);c.enemyAttack();
 assert.match(c.battleLog.textContent,/Team Heal/);
 assert.equal(c.currentBattle.enemyHP,35);
 assert.equal(c.currentBattle.enemySignal,0);
 assert.equal(c.currentBattle.rivalSquad[1].hp,0);
 assert.equal(c.currentBattle.rivalSquad[2].hp,50);
 assert.equal(passiveFX.length,1); // Healing must not trigger an offensive passive.
});

test("rival switches account for entry hazards, live active HP and reserve survival",()=>{
 const active={monster:{name:"Active",role:"attacker"},hp:60,maxHP:100,signal:20};
 const reserve={monster:{name:"Counter",role:"attacker",secondaryCounter:true},hp:100,maxHP:100,signal:35};
 const player={name:"Player",role:"tank"};
 const battle={player,playerHP:100,playerMaxHP:100,playerSignal:20,enemyHP:60,enemyMaxHP:100,enemySignal:20,
  rivalSquad:[active,reserve],activeRivalIndex:0,turn:5};
 const c=vm.createContext({currentBattle:battle,ELEMENTAL_COST:35,getRole:m=>m.role,
  elementMultiplier:(a,d,energy)=>a.secondaryCounter&&energy?2:1});
 vm.runInContext(fn("rivalSwitchEntry","function elementMultiplier("),c);
 const before=JSON.stringify(battle);
 assert.equal(c.rivalSwitchCandidate(),1);
 assert.equal(JSON.stringify(battle),before);
 c.currentBattle={...battle,hazards:{enemy:"mine"}};
 assert.equal(c.rivalSwitchCandidate(),-1);
 assert.equal(c.rivalSwitchEntry(c.currentBattle,reserve).signal,10);
 assert.equal(c.rivalSwitchEntry(c.currentBattle,{...reserve,signal:10}).signal,0);
 const wounded={...reserve,hp:20};
 c.currentBattle={...battle,rivalSquad:[active,wounded],hazards:{enemy:"shards"}};
 assert.equal(c.rivalSwitchEntry(c.currentBattle,wounded).hp,8);
 assert.equal(c.rivalSwitchEntry(c.currentBattle,{...reserve,hp:5}).hp,1);
 assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...c.currentBattle,enemyHP:20};
 assert.equal(c.rivalSwitchCandidate(),-1,"Even a wounded active fighter cannot voluntarily switch to a reserve at or below 30% HP");
 c.currentBattle={...battle,rivalSquad:[{...active,hp:0},reserve]};
 assert.equal(c.rivalSwitchCandidate(),1,"Live active HP is authoritative");
 c.currentBattle={...battle,turn:4};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,turn:9,lastRivalSwitch:5};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,turn:10,lastRivalSwitch:5};assert.equal(c.rivalSwitchCandidate(),1);
 c.currentBattle={...battle,turn:30,voluntaryRivalSwitches:3};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,rivalSquad:[active,{...reserve,hp:30}]};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,rivalSquad:[active,{...reserve,hp:31}]};assert.equal(c.rivalSwitchCandidate(),1);
 c.currentBattle={...battle,rivalSquad:[active,{...reserve,hp:42}],hazards:{enemy:"shards"}};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,rivalSquad:[active,{...reserve,hp:43}],hazards:{enemy:"shards"}};assert.equal(c.rivalSwitchCandidate(),1);
 // A marginal improvement can justify a new swap, but not an immediate reversal.
 c.elementMultiplier=(a,d,energy)=>a.secondaryCounter&&energy?1.3:1;
 c.currentBattle={...battle,rivalSquad:[{...active,hp:60},{...reserve,hp:60}]};
 assert.equal(c.rivalSwitchCandidate(),1);
 c.currentBattle={...c.currentBattle,previousRivalIndex:1};assert.equal(c.rivalSwitchCandidate(),-1);
 c.elementMultiplier=(a,d,energy)=>a.secondaryCounter&&energy?2:1;
 assert.equal(c.rivalSwitchCandidate(),1,"A compelling reversal remains possible");
 c.currentBattle={...battle,rivalSquad:[active,{...reserve,boss:true}]};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,rivalSquad:[{...active,boss:true},reserve]};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,rivalSquad:[active,{...reserve,hp:0}]};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,enemyHP:0};assert.equal(c.rivalSwitchCandidate(),-1);
 c.currentBattle={...battle,rivalSquad:null};assert.equal(c.rivalSwitchCandidate(),-1);
});

test("advanced enemy status utility respects immunity, active conditions, health and tactical relevance",()=>{
 const c=vm.createContext({ELEMENTAL_COST:35,
  conditionRules:{burn:[.25,3,.05],poison:[.25,3,.08],bleeding:[.30,3,.06],paralysis:[.20,2,.50],
   rooted:[.30,2,0],blindness:[.25,2,.20],confusion:[.25,2,.25],sleep:[.15,1,0],freeze:[.10,1,1],
   "armour break":[.25,3,.20],disruption:[.25,3,.20],"life drain":[.30,0,.25]},
  combatCondition:m=>m.condition,activePassive:m=>m.passive,battleSpeed:m=>m.speed});
 vm.runInContext(fn("enemyConditionValue","function enemyAttack("),c);
 const b={player:{speed:100},enemy:{speed:70},playerHP:100,playerMaxHP:100,enemyHP:50,enemyMaxHP:100,playerSignal:40};
 const value=(kind,damage=20,state=b)=>c.enemyConditionValue(state,kind,damage);
 const before=JSON.stringify(b);
 assert.equal(value("burn"),2.5);
 assert.equal(value("poison"),4);
 assert.ok(Math.abs(value("bleeding")-1.8)<1e-9);
 assert.equal(value("freeze"),2);
 assert.equal(value("sleep"),3);
 assert.equal(value("freeze",20,{...b,player:{...b.player,passive:{id:"cold"}}}),0);
 for(const kind of ["sleep","confusion"])assert.equal(value(kind,20,{...b,player:{...b.player,passive:{id:"clear"}}}),0);
 assert.equal(value("burn",20,{...b,player:{...b.player,condition:{kind:"poison"}}}),0);
 assert.equal(value("life drain",20,{...b,player:{...b.player,condition:{kind:"poison"}}}),1.5);
 assert.equal(value("life drain",20,{...b,enemyHP:100}),0);
 assert.equal(value("life drain",20,{...b,enemyHP:99}),.3);
 assert.equal(value("paralysis"),3);
 assert.equal(value("paralysis",20,{...b,enemy:{speed:120}}),0);
 assert.equal(value("paralysis",20,{...b,enemy:{speed:40}}),0);
 assert.equal(value("rooted"),0);
 assert.equal(value("rooted",20,{...b,squad:[{monster:b.player,hp:100},{monster:{},hp:0}]}),0);
 assert.equal(value("rooted",20,{...b,squad:[{monster:b.player,hp:100},{monster:{},hp:50}]}),2.4);
 assert.ok(value("disruption")>value("disruption",20,{...b,playerSignal:0}));
 assert.equal(value("armour break"),4);
 assert.equal(value("poison",99),0);
 assert.equal(value("poison",98),.25);
 assert.equal(value("burn",100),0);
 assert.equal(value("burn",0),0);
 assert.equal(value("unknown"),0);
 assert.equal(JSON.stringify(b),before);
});


test("voluntary enemy switches use matchup-sensitive chances and count only successful swaps; rooted and forced replacements are independent",()=>{
 const b={turn:5,activeRivalIndex:0,enemy:{name:"A"},rivalSquad:[{hp:50,maxHP:100},{hp:100,maxHP:100}]};
 let rooted=false,candidate=1,improvement=.8,success=true,calls=0,rolls=0;
 const c=vm.createContext({currentBattle:b,combatCondition:()=>rooted?{kind:"rooted"}:null,rivalSwitchCandidate:()=>({index:candidate,improvement}),
  activateRivalMember:index=>{calls++;if(!success)return false;b.activeRivalIndex=index;return true;}});
 vm.runInContext(fn("tryRivalVoluntarySwitch","function enemyAttack("),c);
 assert.equal(c.tryRivalVoluntarySwitch(()=>.35),false);assert.equal(calls,0);
 rooted=true;assert.equal(c.tryRivalVoluntarySwitch(()=>{rolls++;return 0;}),false);assert.equal(rolls,0);rooted=false;
 candidate=-1;assert.equal(c.tryRivalVoluntarySwitch(()=>{rolls++;return 0;}),false);assert.equal(rolls,0);candidate=1;
 success=false;assert.equal(c.tryRivalVoluntarySwitch(()=>0),false);assert.equal(b.voluntaryRivalSwitches,undefined);
 success=true;assert.equal(c.tryRivalVoluntarySwitch(()=>.349),true);assert.equal(b.voluntaryRivalSwitches,1);
 assert.equal(b.lastRivalSwitch,5);assert.equal(b.previousRivalIndex,0);assert.equal(b.activeRivalIndex,1);
 candidate=0;improvement=1.25;b.turn=10;
 assert.equal(c.tryRivalVoluntarySwitch(()=>.95),false);assert.equal(b.voluntaryRivalSwitches,1);
 assert.equal(c.tryRivalVoluntarySwitch(()=>.949),true);assert.equal(b.voluntaryRivalSwitches,2);
 assert.equal(b.previousRivalIndex,1);assert.equal(b.lastRivalSwitch,10);
 improvement=1.249;candidate=1;b.turn=15;
 assert.equal(c.tryRivalVoluntarySwitch(()=>.35),false);assert.equal(b.voluntaryRivalSwitches,2);
 // The real activation handler is also used for automatic knockout replacements.
 const forced={activeRivalIndex:0,enemy:{name:"Down"},enemyHP:0,turn:2,voluntaryRivalSwitches:3,lastRivalSwitch:1,previousRivalIndex:2,
  rivalSquad:[{hp:0,monster:{name:"Down"}},{hp:20,maxHP:100,signal:15,guard:false,monster:{name:"Next"}}]};
 const noop=()=>{};
 const f=vm.createContext({currentBattle:forced,saveActiveRivalState:noop,triggerHazard:()=>"",entryPassive:noop,renderArenaMonster:noop,enemyBattleMonster:{},updateBattleHealth:noop,updateBattleSignals:noop});
 vm.runInContext(fn("activateRivalMember","// Phase 10E.3"),f);
 assert.equal(f.activateRivalMember(1),true);assert.equal(forced.activeRivalIndex,1);assert.equal(forced.enemyHP,20);
 assert.equal(forced.voluntaryRivalSwitches,3);assert.equal(forced.lastRivalSwitch,1);assert.equal(forced.previousRivalIndex,2);
});

test("Training purchases, recycling and key exchange refuse stale requests and roll back failed writes",()=>{
  const keys=["hp","attack","defence","specialAttack","specialDefence","speed"];
  const trained={level:95,statTraining:{hp:10,attack:10,defence:10}};
  const inventory={stat_hp:1,crystal:0},claims={
    a:{kind:"equipment",gear:"fang",tier:1},b:{kind:"equipment",gear:"fang",tier:0},c:{kind:"equipment",gear:"fang",tier:0},
    d:{kind:"equipment",gear:"fang",tier:2},e:{kind:"equipment",gear:"fang",tier:0,locked:true},f:{kind:"equipment",gear:"fang",tier:1},
    k1:{kind:"key",element:1},k2:{kind:"key",element:1}
  };
  let stale=false,busy=false,blocked="inv";
  const c=vm.createContext({
    statCrystalKeys:keys,collection:[trained],collectionWritable:true,inventoryWritable:true,economyWritable:true,expansionWritable:true,
    missionState:{},tokenMarket:null,shopPrices:{potion:30},
    inventory,inventoryKey:"inv",testMode:false,scanProgressCurrent:()=>!stale,monsterBusy:()=>busy,
    expansion:{claims,equipped:{held:"f"}},gearNames:{fang:"Power Fang"},gearLocked:()=>false,hunterCoins:2000,
    gameStorage:{setItem(key){if(key===blocked)throw Error("simulated write failure");}},
    saveExpansion:next=>{if(blocked==="expansion")return false;c.expansion=next;return true;},
    saveCollection:()=>blocked!=="collection",saveCoins:value=>{c.hunterCoins=value;return true;}
  });
  vm.runInContext(fn("isMasterTrained","function monsterStats")+
    source.slice(source.indexOf("const trainingOffers="),source.indexOf("function itemSheet("))+
    fn("recyclableGear","function openRecycler")+fn("exchangeSpareKey","function upgradeGear"),c);
  const before=c.trainingAllocation(trained),draft={...before,hp:5,speed:5},selected=c.recyclableGear();
  assert.deepEqual(Array.from(selected,r=>r[0]),["a","b","c"]);
  assert.equal(c.recycleGear([selected[0],selected[0],selected[1]]),false);
  assert.equal(c.recycleGear(selected),false);assert.equal(c.expansion.claims,claims);assert.equal(inventory.crystal,0);
  assert.match(c.buyMarketStock("prism",1,"hp"),/refunded/);assert.equal(c.hunterCoins,2000);assert.equal(inventory.stat_hp,1);
  for(const qty of [0,-1,1.5,Infinity,9999])assert.match(c.buyMarketStock("prism",qty,"hp"),/quantity/);
  assert.match(c.buyMarketStock("prism",1,"invalid"),/valid item/);
  assert.equal(c.hunterCoins,2000);
  blocked="collection";
  assert.match(c.spendRecalibrationChip(trained,before,draft),/refunded/);assert.equal(trained.statTraining.hp,10);assert.equal(c.hunterCoins,2000);
  blocked="";busy=true;assert.equal(c.chipPlan(trained,before,draft),null);busy=false;
  for(const bad of [{hp:4,speed:6},{hp:9,speed:2},{hp:5.5,speed:4.5},{hp:9,attack:11}]){
    assert.equal(c.chipPlan(trained,before,{...before,...bad}),null);
  }
  stale=true;
  assert.ok(c.buyMarketStock("prism",1,"hp"));assert.ok(c.spendRecalibrationChip(trained,before,draft));
  assert.equal(c.recycleGear(selected),false);assert.equal(c.exchangeSpareKey(1,"k2"),false);assert.equal(c.hunterCoins,2000);
  stale=false;
  assert.equal(c.spendRecalibrationChip(trained,before,draft),"");assert.ok(c.spendRecalibrationChip(trained,before,draft));
  assert.equal(c.hunterCoins,1250);assert.equal(c.exchangeSpareKey(0,"k2"),false);
  assert.ok(c.exchangeSpareKey(1,"k2"));assert.equal(c.exchangeSpareKey(1,"k1"),false);
  assert.equal(c.exchangeSpareKey(1,"k2"),false);assert.equal(Object.values(c.expansion.claims).filter(r=>r.kind==="fragment"&&r.element===1).length,4);
  inventory.crystal=9999;assert.equal(c.recycleGear(selected),false);inventory.crystal=0;
  assert.ok(c.recycleGear(selected));assert.equal(c.recycleGear(selected),false);
  assert.equal(inventory.crystal,1);assert.equal(c.recyclableGear().length,0);
});

test("restore accepts a real scan streak date and rejects invalid calendar dates before writing",async()=>{
 for(const streakDay of ["2024-02-29","2025-02-29","2026-04-31","2026-00-12","2026-7-1",null]){
  const f=restoreFixture();
  f.data.missions=JSON.stringify({day:"2026-12-28",scans:3,wins:0,evolutions:0,lifetimeWins:0,
    claimed:[],achievements:[],scanStreak:1,bestScanStreak:1,streakDay});
  await f.run();
  if(streakDay==="2024-02-29"){
   assert.equal(f.reloads(),1);
   assert.equal(f.storage.get("missions"),f.data.missions);
  }else{
   assert.equal(f.writes(),0);
   assert.equal(f.reloads(),0);
   assert.match(f.alerts.at(-1),/Restore failed/);
  }
 }
});

test("under sustained quota pressure, manual restore frees incoming slots before replacing the old roster",async()=>{
 const f=restoreFixture(),store=f.c.gameStorage;
 const old=JSON.stringify([{...f.m,nickname:"Guest"}]);
 f.storage.set("monsterCollection",old);
 f.data.inventory=JSON.stringify({potion:2});
 const before=new Map(f.storage);
 const set=store.setItem;
 let limit=Infinity,blocked="";
 const used=()=>[...f.storage.values()].reduce((n,v)=>n+v.length,0);
 store.setItem=(key,value)=>{
   if(used()-(f.storage.get(key)?.length??0)+value.length>limit){
     blocked=key;throw Error("quota");
   }
   set(key,value);
   if(key==="monsterFullSavePrevious")limit=used()+3;
 };
 await f.run();
 assert.equal(blocked,"expansion");
 assert.equal(f.reloads(),0);
 assert.match(f.alerts.at(-1),/previous save recovered/);
 f.storage.delete("monsterFullSavePrevious");
 assert.deepEqual(f.storage,before);
});

// Keep the approval catalogue, animation aliases and isolated practice engine in the existing rules gate.
require("./move-studio-rules.test.cjs");
require("./move-studio-practice.test.cjs");
