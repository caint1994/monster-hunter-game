"use strict";
// Phase 10F.6: actual post-ladder encounters and production EXP rules.
// Models successful wins, not win probabilities or elapsed playtime.
// No save, account, inventory or reward mutations outside local projections.
const fs=require("node:fs"),vm=require("node:vm");
const game=require("./engine.cjs")();
const source=fs.readFileSync(require.resolve("../script.js"),"utf8");
function part(a,b){const i=source.indexOf(a),j=source.indexOf(b,i+1);if(i<0||j<=i)throw Error("Missing progression rule: "+a);return source.slice(i,j);}
const rules=vm.createContext({monsterStats:m=>m.stats,updateMonsterForm:()=>{}});
vm.runInContext([
  part("const rarityXP =","// Original, once-per-battle"),
  part("function getXPRequired(","// V112: species base stats"),
  part("function applyMonsterXP(","function finishMonsterXP("),
  part("function battleExperience(","function battleEXPReason("),
  part("function rivalVictoryCoins(","function rivalStatus("),
  part("function battleCoinReward(","function renderBattleNextSteps("),
  part("function seekerXPForRank(","function legacySeekerXP("),
  part("function duplicateScanXP(","function discoverMonster(")
].join("\n"),rules);
const rarities=["Common","Uncommon","Rare","Epic","Legendary","Mythical"];
const stages=[4,40,100,200,300,400],goals=[25,50,75,100];
const ordinary=game.roster.map((m,i)=>i).filter(i=>!game.roster[i].familyId.startsWith("myth"));
const sum=xs=>xs.reduce((a,b)=>a+b,0);
const avg=xs=>sum(xs)/xs.length;
const rounded=x=>Math.round(x*10)/10;

function encounterPanel(mode,number){
  return ordinary.map((id,i)=>{
    const team=[id,ordinary[(i+13)%ordinary.length],ordinary[(i+29)%ordinary.length]]
      .map((id,j)=>game.build(id,100,100*i+j,"Common"));
    const b=game.campaignSetup(team,{mode,number,replay:true},(Math.imul(i+1,0x9e3779b1)+number)>>>0);
    if(b.replayStage!==number||b.standardNumber||b.rivalNumber)throw Error("Replay must not be a first clear");
    const enemies=b.rivalSquad||[{monster:b.enemy}];
    if(enemies.some(m=>m.monster.level!==number/4))throw Error("Replay opponent level mismatch");
    return {battle:b,enemies};
  });
}
// Compute real rounded ledger awards for each possible recipient level,
// across all ordinary lead species and the fixed replay opponent roster.
function rewardCurve(panel,shared){
  return Array.from({length:100},(_,level)=>{
    if(!level)return 0;
    return avg(panel.map(({battle,enemies})=>{
      const trainee={level},lead=shared?{level:100}:trainee;
      const b={...battle,squad:[{monster:lead},{monster:trainee}],xpLedger:new Map()};
      for(const enemy of enemies){b.enemy=enemy.monster;rules.recordSquadBattleXP(b,lead,!!enemy.boss);}
      return b.xpLedger.get(trainee)||0;
    }));
  });
}
// Fixed tier until max; allow a fractional mean award as an integer carried
// remainder rather than rounding every win. This is a mean-award projection.
function project(curve,rarity,start=1){
  const m={level:start,xp:0,rarity,attack:15,defence:15};
  let wins=0,carry=0;
  const checkpoints={};
  for(const target of goals){
    if(start>=target){checkpoints[target]=0;continue;}
    while(m.level<target){
      carry+=curve[m.level];const amount=Math.floor(carry);carry-=amount;
      if(amount)rules.applyMonsterXP(m,amount);
      if(++wins>100000)throw Error("Unbounded training projection");
    }
    checkpoints[target]=wins;
  }
  return checkpoints;
}
function runAudit(){
  if(ordinary.length!==48)throw Error("Expected all ordinary species");
  const tiers=[];
  for(const mode of ["standard","rival"])for(const stage of stages){
    const panel=encounterPanel(mode,stage),b=panel[0].battle;
    const shared=rewardCurve(panel,true),active=rewardCurve(panel,false);
    const coins=rules.battleCoinReward(b),seekerXP=rules.battleSeekerXP(b);
    tiers.push({mode,level:stage/4,stage,samples:panel.length,
      opponents:panel[0].enemies.length,coins,seekerXP,
      winsPerMatureRank:Math.ceil((rules.seekerXPForRank(18)-rules.seekerXPForRank(17))/seekerXP),
      sharedXP:Object.fromEntries([1,25,50,75,99].map(n=>[n,rounded(shared[n])])),
      activeXP:Object.fromEntries([1,25,50,75,99].map(n=>[n,rounded(active[n])])),
      projections:rarities.map(rarity=>({rarity,shared:project(shared,rarity),
        active:project(active,rarity),newLevel50To100:project(shared,rarity,50)[100]}))
    });
  }
  const mixed=[{mode:"standard",count:400,award:rules.battleSeekerXP({standardNumber:1,regionIndex:null})},{mode:"rival",count:400,award:rules.battleSeekerXP({rivalLadder:true,rivalNumber:1,rivalSquad:[{}],regionIndex:null})}];
  const ladderXP=sum(mixed.map(m=>m.count*m.award));
  const rank=rules.hunterRank(ladderXP);
  return {assumptions:"Successful wins at a fixed replay tier, average rounded awards over 48 ordinary lead species, no items, gear, genes, mastery or rank reward XP. A level-100 lead earns all KOs in shared projections; active projections assume the trainee earns all KOs, even if unlikely. Not actual playtime or win rates.",
    tiers,ladderBaseline:{xp:ladderXP,rank:rank.rank,xpToNext:rank.next-ladderXP},
    rank100XP:rules.seekerXPForRank(100),
    duplicateXP:[1,25,50,75,99,100].map(level=>({level,xp:rules.duplicateScanXP(level)}))};
}
if(require.main===module)console.log(JSON.stringify(runAudit(),null,2));
module.exports={runAudit};
