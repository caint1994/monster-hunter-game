import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
import progression from "../balance/progression.cjs";

const source=readFileSync(new URL("../script.js",import.meta.url),"utf8");
function extract(name,next){
  const start=source.indexOf("function "+name+"("),end=source.indexOf(next,start);
  assert.ok(start>=0&&end>start,name+" source missing");
  return source.slice(start,end);
}
const context=vm.createContext({
  statCrystalKeys:["hp","attack","defence","specialAttack","specialDefence","speed"],
  gearNames:{fang:"fang",armour:"armour",core:"core",amulet:"amulet",amplifier:"amplifier",orb:"orb",relic:"relic",charm:"charm"},
  uniqueDiscoveryCount:()=>0,
  monsterStats:()=>({hp:75,attack:45,defence:35,specialAttack:35,specialDefence:30,speed:30})
});
const snippets=[
  source.slice(source.indexOf("const families = ["),source.indexOf("if (testMode)",source.indexOf("const families = ["))),
  extract("rewardHash","function discoveryHash"),
  extract("discoveryHash","function barcodeClaimed"),
  extract("rareDiscoveryReward","function rewardForBarcode"),
  extract("rewardForBarcode","function restoreWildEncounter"),
  extract("expansionReward","function uniqueDiscoveryCount"),
  extract("battleExperience","function battleCoinReward")
];
vm.runInContext(snippets.join("\n"),context);
const itemXP={xp_lesser:25,xp_charged:100,xp_refined:300,xp_superior:750,xp_primal:2000,xp_genesis:5000};
function validBarcode(n){
  const digits="590"+String(n).padStart(9,"0");
  const total=[...digits].reduce((sum,digit,i)=>sum+Number(digit)*(i%2?3:1),0);
  return digits+((10-total%10)%10);
}
test("accepted random reward code stays deterministic without rerolls",()=>{
  for(const n of [0,1,17,1222,98765]){
    const code=validBarcode(n);
    assert.equal(JSON.stringify(context.rewardForBarcode(code)),JSON.stringify(context.rewardForBarcode(code)));
  }
});
test("10000 distinct barcodes retain rare EXP item rate and meaningful rarity",()=>{
  let found=0,totalXP=0,genesis=0;
  const categories={};
  for(let n=0;n<10000;n++){
    const reward=context.rewardForBarcode(validBarcode(n));
    categories[reward.kind]=(categories[reward.kind]||0)+1;
    for(const [id,count] of Object.entries(reward.items||{})){
      if(!(id in itemXP))continue;
      found+=count;
      totalXP+=count*itemXP[id];
      if(id==="xp_genesis")genesis+=count;
    }
  }
  const dropRate=found/10000;
  assert.ok(dropRate>.025&&dropRate<.05,"EXP item rate should remain rare and observable: "+dropRate);
  assert.ok(totalXP/10000>2&&totalXP/10000<9,"EXP remains an occasional supplement, not a scan-level exploit");
  assert.ok(categories.monster>3000&&categories.encounter>700,"Scanning keeps its collecting and encounter identity");
  assert.ok(genesis<10,"Genesis Essence remains very rare");
});
test("battle EXP increases with stronger enemy and higher-difficulty encounters",()=>{
  const recipient={level:25};
  const enemy={level:25,rarity:"Common"};
  const standard={regionIndex:null};
  const rival={regionIndex:null,rivalSquad:[{}]};
  const boss={regionIndex:0,rivalSquad:[{}]};
  const normal=context.battleExperience(enemy,recipient,standard);
  assert.ok(normal>0);
  assert.ok(context.battleExperience({...enemy,level:40},recipient,standard)>normal);
  assert.ok(context.battleExperience({...enemy,rarity:"Legendary"},recipient,standard)>normal);
  assert.ok(context.battleExperience(enemy,recipient,rival)>normal);
  assert.ok(context.battleExperience(enemy,recipient,boss,true)>context.battleExperience(enemy,recipient,boss,false));
});
test("battle EXP never mutates player/enemy save objects",()=>{
  const enemy={level:25,rarity:"Epic"},player={level:25},battle={regionIndex:null};
  const before=JSON.stringify([enemy,player,battle]);
  assert.ok(context.battleExperience(enemy,player,battle)>0);
  assert.equal(JSON.stringify([enemy,player,battle]),before);
});


test("Phase 10F progression benchmark covers the complete ladder and real encounter EXP",()=>{
  const audit=progression.runAudit();
  assert.equal(audit.species,48);
  assert.equal(Object.keys(audit.xpTo100).length,6);
  const costs=Object.values(audit.xpTo100);
  assert.ok(costs.every((n,i)=>Number.isSafeInteger(n)&&n>0&&(!i||n>costs[i-1])));
  assert.equal(audit.modeRewards.length,27);
  for(const row of audit.modeRewards){
    assert.equal(row.samples,48);
    assert.ok(row.knockouts>=48&&row.grossXPPerWin>=row.grossXPPerKO&&row.grossXPPerKO>0);
  }
  for(const projection of [...audit.projections,...audit.sharedProjections]){
    assert.deepEqual(projection.checkpoints.map(r=>r.stage),[1,25,50,100,200,300,400]);
    for(let i=0;i<projection.checkpoints.length;i++){
      const r=projection.checkpoints[i],previous=projection.checkpoints[i-1];
      assert.ok(r.meanLevel>=1&&r.meanLevel<=100&&r.meanLowestLevel<=r.meanLevel);
      assert.ok(!previous||r.meanLevel>=previous.meanLevel&&r.meanAppliedXP>=previous.meanAppliedXP);
      assert.ok(r.meanAppliedXP<=audit.xpTo100[projection.rarity]*projection.teamSize);
    }
  }
  const final=p=>p.checkpoints.at(-1);
  assert.deepEqual(audit.sharedProjections[0].checkpoints.map(r=>r.meanLevel),audit.projections[0].checkpoints.map(r=>r.meanLevel),"Solo progression is unchanged");
  for(const i of [1,2])assert.ok(final(audit.sharedProjections[i]).meanLowestLevel>=final(audit.projections[i]).meanLowestLevel,"Sharing must not slow squad training");
  assert.ok(final(audit.sharedProjections[3]).meanLowestLevel>1,"A max-level lead trains both low-level reserves");
  console.log("Phase 10F progression projection:",JSON.stringify(audit));
});


test("every selected teammate earns half of its own level-adjusted EXP; the knockout recipient keeps full EXP",()=>{
  const lead={name:"Lead",level:50},reserve={name:"Reserve",level:1},fainted={name:"Fainted",level:10};
  const enemy={level:50,rarity:"Common"};
  const battle={enemy,regionIndex:null,squad:[{monster:lead,hp:100},{monster:reserve,hp:100},{monster:fainted,hp:0}],xpLedger:new Map()};
  const before=JSON.stringify([lead,reserve,fainted]);
  context.recordSquadBattleXP(battle,lead);
  assert.equal(battle.xpLedger.size,3);
  assert.equal(battle.xpLedger.get(lead),context.battleExperience(enemy,lead,battle));
  assert.equal(battle.xpLedger.get(reserve),Math.max(1,Math.round(context.battleExperience(enemy,reserve,battle)*.5)));
  assert.equal(battle.xpLedger.get(fainted),Math.max(1,Math.round(context.battleExperience(enemy,fainted,battle)*.5)));
  assert.ok(battle.xpLedger.get(reserve)>Math.round(context.battleExperience(enemy,lead,battle)*.5));
  assert.equal(JSON.stringify([lead,reserve,fainted]),before,"Ledger accrual must not mutate owned monsters before victory");
  const prior=new Map(battle.xpLedger);
  context.recordSquadBattleXP(battle,reserve,true);
  for(const monster of [lead,reserve,fainted]){
    const expected=Math.max(1,Math.round(context.battleExperience(enemy,monster,battle,true)*(monster===reserve?1:.5)));
    assert.equal(battle.xpLedger.get(monster),prior.get(monster)+expected);
  }
});
test("level-100 carries can train reserves; solo rewards, practice exclusion and duplicate protection remain intact",()=>{
  const maxed={level:100},low={level:1},other={level:10};
  const enemy={level:100,rarity:"Legendary"};
  const battle={enemy,regionIndex:null,squad:[{monster:maxed},{monster:low},{monster:other},{monster:low}],xpLedger:new Map()};
  context.recordSquadBattleXP(battle,maxed);
  assert.equal(battle.xpLedger.size,2);assert.equal(battle.xpLedger.has(maxed),false);
  assert.equal(battle.xpLedger.get(low),Math.round(context.battleExperience(enemy,low,battle)*.5));
  assert.equal(battle.xpLedger.get(other),Math.round(context.battleExperience(enemy,other,battle)*.5));
  const solo={enemy,regionIndex:null,squad:[{monster:low}],xpLedger:new Map()};
  context.recordSquadBattleXP(solo,low);
  assert.equal(solo.xpLedger.size,1);assert.equal(solo.xpLedger.get(low),context.battleExperience(enemy,low,solo));
  const practice={...battle,developerPractice:true,xpLedger:new Map()};
  context.recordSquadBattleXP(practice,maxed,true);assert.equal(practice.xpLedger.size,0);
});
test("advanced Standard replays improve shared training only; every other reward path is unchanged",()=>{
  const standard={regionIndex:null,standardNumber:0,rivalNumber:0,rivalLadder:false,rivalSquad:null};
  for(const replayStage of [4,40,100,200,300,400]){
    const battle={...standard,replayStage,enemy:{level:replayStage/4,rarity:"Common"}};
    const lead={level:100},reserve={level:25},active={level:25};
    const expected=replayStage>=200?.75:.5;
    assert.equal(context.squadBattleShareRate(battle),expected);
    const ledger={...battle,squad:[{monster:lead},{monster:reserve}],xpLedger:new Map()};
    context.recordSquadBattleXP(ledger,lead);
    assert.equal(ledger.xpLedger.size,1);
    assert.equal(ledger.xpLedger.get(reserve),Math.round(context.battleExperience(battle.enemy,reserve,battle)*expected));
    const solo={...battle,squad:[{monster:active}],xpLedger:new Map()};
    context.recordSquadBattleXP(solo,active);
    assert.equal(solo.xpLedger.get(active),context.battleExperience(battle.enemy,active,battle));
  }
  for(const excluded of [{replayStage:0},{replayStage:199},{replayStage:401},{standardNumber:200},{rivalNumber:200},{rivalLadder:true},{rivalSquad:[]},{tutorial:true},{developerPractice:true},{wildEncounter:true},{secretCode:"boss"},{championship:true},{towerFloor:1},{regionIndex:0}]){
    assert.equal(context.squadBattleShareRate({...standard,replayStage:400,...excluded}),.5);
  }
});
test("shared EXP is applied only on victory and rolls back the entire squad on save failure",()=>{
  const a={name:"A",level:1,xp:0,attack:15,defence:15},b={name:"B",level:1,xp:0,attack:15,defence:15},c={name:"C",level:1,xp:0,attack:15,defence:15};
  const battle={xpLedger:new Map([[a,100],[b,50],[c,50]])};
  let saves=0,finished=0,canSave=false;
  const ctx=vm.createContext({currentBattle:battle,rarityXP:{},gearFor:()=>0,geneBonus:()=>0,
    applyMonsterXP:(m,amount)=>{m.xp+=amount;return amount;},saveCollection:()=>{saves++;return canSave;},finishMonsterXP:()=>finished++});
  vm.runInContext(extract("getXPRequired","// V112: species base stats"),ctx);
  vm.runInContext(extract("earlyStoryBattleXP","function battleEXPReason"),ctx);
  ctx.tokenBoost=null;
  ctx.performance={now:()=>100};
  vm.runInContext(extract("shopBattleMultiplier","let secureWild ="),ctx);
  // Exercise the same victory ledger in isolation, before presentation or the story checkpoint.
  const start=source.indexOf("function finishVictory(xpResults){"),end=source.indexOf("const levelLabel=playerBattleMonster.querySelector",start);
  assert.ok(start>=0&&end>start);
  const commit=()=>vm.runInContext("("+source.slice(start,end)+"})([])",ctx);
  const before=JSON.stringify([a,b,c]);commit();assert.equal(JSON.stringify([a,b,c]),before);
  assert.equal(saves,1);assert.equal(finished,0);assert.equal(battle.rewardXP.saved,false);assert.equal(battle.rewardXP.entries.length,0);
  canSave=true;commit();assert.equal(saves,2);assert.equal(finished,3);assert.equal(battle.rewardXP.saved,true);
  assert.deepEqual([a.xp,b.xp,c.xp],[100,50,50]);assert.equal(battle.rewardXP.entries.length,3);
  assert.equal(battle.rewardXP.entries[1].progress,"50 / 100 EXP towards Level 2");
  // A separate, boosted win must also be atomic, including benched teammates.
  ctx.tokenBoost={until:3600100,wall:Date.now()+3600000};
  canSave=false;commit();
  assert.deepEqual([a.xp,b.xp,c.xp],[100,50,50]);
  assert.equal(battle.rewardXP.saved,false);assert.equal(battle.rewardXP.entries.length,0);
  assert.equal(finished,3);
  canSave=true;commit();
  assert.deepEqual([a.xp,b.xp,c.xp],[300,150,150]);
  assert.equal(finished,6);assert.equal(saves,4);
  assert.deepEqual(Array.from(battle.rewardXP.entries,e=>[e.base,e.booster,e.amount]),[[100,100,200],[50,50,100],[50,50,100]]);
  // A failed save must not carry the rarity bonus into the next attempt.
  ctx.rarityXP.Legendary=200;
  c.rarity="Legendary";
  battle.arenaEncounter={id:"duel:oak",district:4};
  canSave=false;commit();
  assert.deepEqual([a.xp,b.xp,c.xp],[300,150,150]);
  assert.equal(battle.rewardXP.saved,false);
  assert.equal(battle.xpLedger.get(c),50);
  canSave=true;commit();
  assert.deepEqual([a.xp,b.xp,c.xp],[500,250,336]);
  assert.deepEqual(Array.from(battle.rewardXP.entries,e=>[e.base,e.booster,e.amount]),[[100,100,200],[50,50,100],[93,93,186]]);
  // The ledger is created per encounter and the KO branch reaches its save
  // loop only after the final enemy is defeated; no defeat reward path exists.
  assert.match(source,/if \(currentBattle\.enemyHP <= 0\) \{\s*const recipient=currentBattle\.player;\s*recordSquadBattleXP/);
});


test("max-level daily essence is durable, repeat-safe and save-failure safe",()=>{
  const c=vm.createContext({collection:[],donatedMonsters:[],updateMonsterForm:()=>{},saveCollection:()=>false});
  vm.runInContext("function barcodeClaimed(code){return donatedMonsters.some(r=>r.barcode===code)}\n"+extract("claimMaxDuplicateEssence","function discoverMonster"),c);
  const m={barcode:validBarcode(1),level:100,familyId:"ordinary0"};
  assert.equal(c.claimMaxDuplicateEssence(m,"2026-12-15"),false);
  assert.equal(c.donatedMonsters.length,0);
  c.saveCollection=()=>true;
  assert.equal(c.claimMaxDuplicateEssence({...m,level:99},"2026-12-15"),false);
  assert.equal(c.claimMaxDuplicateEssence(m,"2026-12-15"),true);
  assert.equal(c.donatedMonsters[0].capsuleXP,25);
  c.donatedMonsters[0].capsuleXP=0;
  assert.equal(c.claimMaxDuplicateEssence(m,"2026-12-15"),false);
  assert.equal(c.claimMaxDuplicateEssence(m,"2026-12-16"),true);
  assert.equal(c.donatedMonsters.length,2);
});


test("easy battle eligibility and safety boundaries exclude advanced modes",()=>{
  const c=vm.createContext({monsterStats:m=>Object.fromEntries(["hp","attack","defence","specialAttack","specialDefence","speed"].map(k=>[k,m.stat]))});
  vm.runInContext(extract("easyBattleEligible","// Simple one-turn attack selection"),c);
  const player={level:25,stat:115},enemy={level:20,stat:100};
  const b={standardNumber:80,player,enemy,playerHP:36,playerMaxHP:100,enemyHP:100,turn:1};
  assert.equal(c.easyBattleSafe(b),true);
  assert.equal(c.easyBattleEligible({...b,player:{...player,level:24}}),false);
  assert.equal(c.easyBattleEligible({...b,player:{...player,stat:114}}),false);
  for(const flags of [{tutorial:true},{developerPractice:true},{wildEncounter:true},{rivalSquad:[]},{rivalLadder:true},{championship:true},{towerFloor:1},{regionIndex:0},{secretCode:"boss"},{standardNumber:401}])assert.equal(c.easyBattleEligible({...b,...flags}),false);
  for(const flags of [{playerHP:35},{enemyHP:0},{autoPlayer:{...player}},{autoEnabled:true,autoStartTurn:1,turn:41}])assert.equal(c.easyBattleSafe({...b,...flags}),false);
  assert.equal(c.easyBattleSafe({...b,autoEnabled:true,autoStartTurn:1,turn:40}),true);
});

test("auto scheduler uses bounded delays, cancels pending actions and rejects stale callbacks",()=>{
  let next=0,actions=0,guards=0;const timers=new Map();
  const c=vm.createContext({currentBattle:null,pacedBattle:null,battleFinished:false,currentSection:"battleSection",document:{hidden:false},battleArena:{style:{display:"block"}},easyBattleSafe:b=>b.safe,easyBattleChoice:b=>b.choice,renderEasyBattleControls:()=>{},useCoreMove:()=>actions++,performBattleGuard:()=>guards++,setTimeout:(fn,delay)=>{timers.set(++next,{fn,delay});return next;},clearTimeout:id=>timers.delete(id)});
  vm.runInContext(extract("stopEasyBattle","// Separate the two combat actions"),c);
  for(const [speed,delay] of [[1,350],[2,175],[4,100]]){
    const b={autoEnabled:true,safe:true,easySpeed:speed,choice:"attack"};c.currentBattle=b;
    c.scheduleEasyBattle(b);const id=b.autoTimer;assert.equal(timers.get(id).delay,delay);
    c.scheduleEasyBattle(b);assert.equal(b.autoTimer,id);assert.equal(timers.size,1);
    const callback=timers.get(id).fn;c.stopEasyBattle(b);assert.equal(timers.size,0);callback();assert.equal(actions,0);
  }
  const b={autoEnabled:true,safe:true,choice:"attack"};c.currentBattle=b;c.scheduleEasyBattle(b);
  let id=b.autoTimer;let fn=timers.get(id).fn;timers.delete(id);c.document.hidden=true;fn();assert.equal(actions,0);assert.equal(b.autoEnabled,false);
  c.document.hidden=false;b.autoEnabled=true;c.scheduleEasyBattle(b);id=b.autoTimer;fn=timers.get(id).fn;timers.delete(id);c.currentBattle={};fn();assert.equal(actions,0);
  c.currentBattle=b;c.scheduleEasyBattle(b);id=b.autoTimer;fn=timers.get(id).fn;timers.delete(id);fn();assert.equal(actions,1);
  b.choice=null;c.scheduleEasyBattle(b);id=b.autoTimer;fn=timers.get(id).fn;timers.delete(id);fn();assert.equal(guards,1);
});
