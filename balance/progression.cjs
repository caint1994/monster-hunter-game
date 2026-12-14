"use strict";
// Phase 10F.1: read-only, deterministic progression projection.
// Models successful Standard wins (not combat outcomes), no essence, gear,
// gene XP boosts, scan rewards or milestone claims. No account/save APIs.
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const game=require("./engine.cjs")();
const source=fs.readFileSync(path.join(__dirname,"../script.js"),"utf8");
function part(from,to){
  const i=source.indexOf(from),j=source.indexOf(to,i+1);
  if(i<0||j<0)throw Error("Missing XP rule: "+from);
  return source.slice(i,j);
}
const rules=vm.createContext({monsterStats:m=>m.stats,updateMonsterForm:()=>{}});
vm.runInContext([
  part("const rarityXP =","// Original, once-per-battle"),
  part("function getXPRequired(","// V112: species base stats"),
  part("function battleExperience(","function battleEXPReason("),
  part("function applyMonsterXP(","function finishMonsterXP(")
].join("\n"),rules);
const ordinary=game.roster.map((m,i)=>i).filter(i=>!game.roster[i].familyId.startsWith("myth"));
if(ordinary.length!==48)throw Error("Progression panel must include all 48 ordinary species");
const levels=[1,10,25,50,75,100],checkpoints=[1,25,50,100,200,300,400];
const sum=values=>values.reduce((a,b)=>a+b,0);
const round1=n=>Math.round(n*10)/10;
const requiredTo100=rarity=>sum(Array.from({length:99},(_,i)=>rules.getXPRequired({rarity,level:i+1})));

function modeRewards(){
  const out=[];
  for(const level of levels)for(const mode of ["standard","rival","tower","region","championship"]){
    if(level===1&&["region","championship","tower"].includes(mode))continue;
    // Use a non-milestone ladder encounter with the same advertised level.
    const number=mode==="standard"||mode==="rival"?Math.min(400,level*4-1):mode==="tower"?25:1;
    let xp=0,kos=0;
    for(const lead of ordinary){
      const ids=[lead,ordinary[(lead+13)%48],ordinary[(lead+29)%48]];
      const team=ids.map(i=>game.build(i,level,lead*3+i));
      const b=game.campaignSetup(team,{mode,number},(Math.imul(lead+1,0x9e3779b1)+9061)>>>0);
      for(const m of b.rivalSquad||[{monster:b.enemy}]){
        xp+=rules.battleExperience(m.monster,{level},b,!!m.boss);kos++;
      }
    }
    // These are gross XP opportunities before level caps, not guaranteed rewards.
    out.push({level,mode,number,samples:ordinary.length,knockouts:kos,
      grossXPPerWin:Math.round(xp/ordinary.length),grossXPPerKO:Math.round(xp/kos)});
  }
  return out;
}

function projectStandard(rarity,rotate,shared=false,carry=false){
  const rows={};
  for(const start of ordinary){
    const ids=[start,ordinary[(start+13)%48],ordinary[(start+29)%48]].slice(0,rotate||carry?3:1);
    const owned=ids.map((_,i)=>({rarity,level:carry&&i===0?100:1,xp:0,attack:15,defence:15}));
    let applied=0,afterCap=0;
    for(let number=1;number<=400;number++){
      const lead=rotate?(number-1)%3:0;
      const built=ids.map((i,j)=>game.build(i,owned[j].level,start*1000+number,rarity));
      const team=[built[lead],...built.filter((_,j)=>j!==lead)];
      const b=game.campaignSetup(team,{mode:"standard",number},(Math.imul(start+1,0x9e3779b1)+number*9061)>>>0);
      // Assume the selected lead scores every knockout. Keep the pre-sharing
      // baseline alongside the new live rule for like-for-like comparisons.
      const m=owned[lead];
      if(shared){
        const rewardBattle={...b,player:m,squad:owned.map(monster=>({monster})),xpLedger:new Map()};
        rules.recordSquadBattleXP(rewardBattle,m);
        for(const [monster,earned] of rewardBattle.xpLedger)applied+=rules.applyMonsterXP(monster,earned);
      }else{
        const earned=rules.battleExperience(b.enemy,m,b);
        if(m.level<100)applied+=rules.applyMonsterXP(m,earned);
        else afterCap+=earned;
      }
      if(checkpoints.includes(number)){
        const row=rows[number]??={levels:[],lowest:[],applied:[],afterCap:[]};
        row.levels.push(sum(owned.map(m=>m.level))/owned.length);
        row.lowest.push(Math.min(...owned.map(m=>m.level)));
        row.applied.push(applied);row.afterCap.push(afterCap);
      }
    }
  }
  return Object.entries(rows).map(([stage,r])=>({
    stage:Number(stage),enemyLevel:Math.ceil(Number(stage)/4),
    meanLevel:round1(sum(r.levels)/ordinary.length),
    meanLowestLevel:round1(sum(r.lowest)/ordinary.length),
    meanAppliedXP:Math.round(sum(r.applied)/ordinary.length),
    meanXPAfterCap:Math.round(sum(r.afterCap)/ordinary.length)
  }));
}

function runAudit(){
  const rarities=["Common","Uncommon","Rare","Epic","Legendary","Mythical"];
  return {
    assumptions:"400 successful Standard wins; equal lead rotation for squads; no items, milestone XP, gear, genetic XP boosts, or losses. Mode rewards are gross, before level caps.",
    species:ordinary.length,
    xpTo100:Object.fromEntries(rarities.map(r=>[r,requiredTo100(r)])),
    modeRewards:modeRewards(),
    projections:[
      {rarity:"Common",teamSize:1,checkpoints:projectStandard("Common",false)},
      {rarity:"Common",teamSize:3,checkpoints:projectStandard("Common",true)},
      {rarity:"Legendary",teamSize:3,checkpoints:projectStandard("Legendary",true)}
    ],
    sharedProjections:[
      {rarity:"Common",teamSize:1,checkpoints:projectStandard("Common",false,true)},
      {rarity:"Common",teamSize:3,checkpoints:projectStandard("Common",true,true)},
      {rarity:"Legendary",teamSize:3,checkpoints:projectStandard("Legendary",true,true)},
      {rarity:"Common",teamSize:3,maxLevelLead:true,checkpoints:projectStandard("Common",false,true,true)}
    ]
  };
}
if(require.main===module)console.log(JSON.stringify(runAudit(),null,2));
module.exports={runAudit};
