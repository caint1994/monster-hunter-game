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
  ordinaryFamilies:Array.from({length:16},(_,i)=>({id:"ordinary"+i})),
  mythicalFamilies:Array.from({length:4},(_,i)=>({id:"myth"+i})),
  statCrystalKeys:["hp","attack","defence","specialAttack","specialDefence","speed"],
  gearNames:{fang:"fang",armour:"armour",core:"core",amulet:"amulet",amplifier:"amplifier",orb:"orb",relic:"relic",charm:"charm"},
  uniqueDiscoveryCount:()=>0,
  monsterStats:()=>({hp:75,attack:45,defence:35,specialAttack:35,specialDefence:30,speed:30})
});
const snippets=[
  extract("rewardHash","function discoveryHash"),
  extract("discoveryHash","function barcodeClaimed"),
  extract("rareDiscoveryReward","function rewardForBarcode"),
  extract("rewardForBarcode","function claimEncounterBarcode"),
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
test("scan economy stays deterministic without rerolls",()=>{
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
  for(const projection of audit.projections){
    assert.deepEqual(projection.checkpoints.map(r=>r.stage),[1,25,50,100,200,300,400]);
    for(let i=0;i<projection.checkpoints.length;i++){
      const r=projection.checkpoints[i],previous=projection.checkpoints[i-1];
      assert.ok(r.meanLevel>=1&&r.meanLevel<=100&&r.meanLowestLevel<=r.meanLevel);
      assert.ok(!previous||r.meanLevel>=previous.meanLevel&&r.meanAppliedXP>=previous.meanAppliedXP);
      assert.ok(r.meanAppliedXP<=audit.xpTo100[projection.rarity]*projection.teamSize);
    }
  }
  console.log("Phase 10F progression projection:",JSON.stringify(audit));
});
