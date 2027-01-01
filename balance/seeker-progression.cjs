"use strict";
// Phase 10F.4 — read-only economy model. Uses production reward and rank
// functions, deterministic barcode samples, and explicitly stated activity
// counts. It models successful claims/victories, not elapsed playtime.
// Does not grant rewards, access accounts or modify any save.
const fs=require("node:fs"),vm=require("node:vm");
const source=fs.readFileSync(require.resolve("../script.js"),"utf8");
function section(from,to){const i=source.indexOf(from),j=source.indexOf(to,i+1);if(i<0||j<=i)throw Error("Missing production economy boundary: "+from);return source.slice(i,j);}
function amount(text,pattern){const match=text.match(pattern);if(!match)throw Error("Missing production reward: "+pattern);return Number(match[1]);}
const rules=vm.createContext({uniqueDiscoveryCount:()=>0,updateMonsterForm:()=>{}});
vm.runInContext([
  section("const families = [","if (testMode)"),
  section("const statCrystalKeys=","const itemIDs ="),
  section("const gearNames=","const gearRarities="),
  section("function rewardHash(","function barcodeClaimed("),
  section("function expansionReward(","function uniqueDiscoveryCount("),
  section("function rareDiscoveryReward(","function restoreWildEncounter("),
  section("function seekerXPForRank(","function legacySeekerXP("),
  section("function seekerRankReward(","function seekerRewardLabel("),
  section("function rivalVictoryCoins(","function rivalStatus("),
  section("function battleCoinReward(","function renderBattleNextSteps("),
  section("const rarityXP =","// Original, once-per-battle"),
  section("function getXPRequired(","// V112: species base stats"),
  section("function duplicateScanXP(","function discoverMonster("),
  section("function applyMonsterXP(","function finishMonsterXP("),
  "const xpItems=Object.fromEntries(Object.entries(itemCatalog).filter(([id,item])=>item.xp).map(([id,item])=>[id,item.xp]));"
].join("\n"),rules);
const scanAward=amount(source,/missionEvent\("scans",(\d+)\)/);
if([...source.matchAll(/missionEvent\("scans",(\d+)\)/g)].some(m=>Number(m[1])!==scanAward))throw Error("Discovery XP differs by claim path");
const repeatAward=amount(section("function settleDuplicateMission(","function discoverMonster("),/missionEvent\("scans",(\d+),code\)/);
const captureXP=amount(section("function showDiscovery(","function discoverMonster("),/addXP\(monster,(\d+)\)/);
const duplicateXP=level=>rules.duplicateScanXP(level);
const repeatMonsterXP=duplicateXP(1);
const maxRepeatMonsterXP=Math.max(...Array.from({length:100},(_,i)=>duplicateXP(i+1)));
const captureCoins=amount(section("function showDiscovery(","function discoverMonster("),/earnCoins\((\d+)\)/);
const lootCoins=amount(section("function saveInventoryReward(","function useInventoryItem("),/earnCoins\((\d+)\)/);
const xpItems=vm.runInContext("xpItems",rules);
const round=(value,places=2)=>Number(value.toFixed(places));
const sum=values=>values.reduce((a,b)=>a+b,0);
const barcode=n=>{const digits="590"+String(n).padStart(9,"0");return digits+(10-[...digits].reduce((a,d,i)=>a+Number(d)*(i%2?3:1),0)%10)%10;};
function scanPanel(count=10000){
  let drops=0,essenceXP=0,coins=0,captured=0,genesis=0;
  const categories={},rarities={},gear={};
  for(let n=0;n<count;n++){
    const code=barcode(n),reward=rules.rewardForBarcode(code);
    categories[reward.kind]=(categories[reward.kind]||0)+1;
    if(reward.kind==="monster"){
      captured++;coins+=captureCoins;
      const rarity=rules.discoveryHash(code+"rarity")%100;
      const name=rarity<50?"Common":rarity<80?"Uncommon":rarity<94?"Rare":rarity<99?"Epic":"Legendary";
      rarities[name]=(rarities[name]||0)+1;
    }
    if(reward.kind==="item"||reward.kind==="material"||reward.kind==="mystery")coins+=lootCoins;
    if(reward.kind==="equipment")gear[reward.tier]=(gear[reward.tier]||0)+1;
    for(const [id,n] of Object.entries(reward.items||{})){
      if(!(id in xpItems))continue;
      drops+=n;essenceXP+=n*xpItems[id];if(id==="xp_genesis")genesis+=n;
    }
  }
  return {count,categories,rarities,gear,captured,essenceDrops:drops,genesis,essenceXP,
    grossCaptureXP:captured*captureXP,coins,
    averageEssenceXP:round(essenceXP/count),averageCaptureXP:round(captured*captureXP/count),
    averageCoins:round(coins/count),captureRate:round(captured/count,4),essenceDropRate:round(drops/count,4)};
}
function rankPackage(rank){
  let coins=0,essenceXP=0,gear=0;
  const monsters={};
  for(let n=2;n<=rank;n++){
    const reward=rules.seekerRankReward(n);
    coins+=reward.coins;essenceXP+=sum(reward.essences.map(id=>xpItems[id]));
    if(reward.monster)monsters[reward.monster]=(monsters[reward.monster]||0)+1;
    if(reward.gear!==null)gear++;
  }
  return {coins,essenceXP,monsters,gear};
}
const battleModes={
  standard:{standardNumber:1,regionIndex:null},
  wild:{wildEncounter:true,regionIndex:null},
  rival:{rivalNumber:1,rivalLadder:true,rivalSquad:[{}],regionIndex:null},
  tower:{towerFloor:25,regionIndex:null},
  region:{regionIndex:0,rivalSquad:[{}]},
  championship:{championship:true,regionIndex:null,rivalSquad:[{}]}
};
function runAudit(){
  const scan=scanPanel();
  const activityXP={newScan:scanAward,repeatScan:repeatAward,...Object.fromEntries(Object.entries(battleModes).map(([key,battle])=>[key,rules.battleSeekerXP(battle)]))};
  const checkpoints=[2,5,10,17,25,50,75,100,125,150,200].map(rank=>{
    const xp=rules.seekerXPForRank(rank);
    return {rank,xp,nextCost:rules.seekerXPForRank(rank+1)-xp,activitiesToReach:Object.fromEntries(Object.entries(activityXP).map(([kind,value])=>[kind,Math.ceil(xp/value)])),rewards:rankPackage(rank)};
  });
  const scenarios=[
    ["100 new scans",{newScan:100}],
    ["100 repeat scans",{repeatScan:100}],
    ["400 Standard wins",{standard:400}],
    ["400 Rival wins",{rival:400}],
    ["Both complete ladders",{standard:400,rival:400}],
    ["Mixed discovery and combat",{newScan:200,repeatScan:200,standard:400,rival:400}],
    ["50 high-level repeat monster scans",{repeatScan:50}]
  ].map(([name,counts])=>{
    const xp=sum(Object.entries(counts).map(([kind,n])=>n*activityXP[kind]));
    const rank=rules.hunterRank(xp);
    // The repeat scenario assumes no collection/loot reroll. The separate
    // monster-duplicate bound is before level caps and training bonuses.
    let coins=(counts.newScan||0)*scan.coins/scan.count;
    for(const [kind,n] of Object.entries(counts)){
      if(!(kind in battleModes))continue;
      for(let i=1;i<=n;i++)coins+=rules.battleCoinReward({...battleModes[kind],...(kind==="rival"?{rivalNumber:i}:{})});
    }
    return {name,counts,xp,rank:rank.rank,xpIntoRank:xp-rank.minimum,xpToNext:rank.next-xp,
      directCoins:Math.round(coins),newScanEssenceXP:Math.round((counts.newScan||0)*scan.essenceXP/scan.count),
      grossCaptureXP:Math.round((counts.newScan||0)*scan.grossCaptureXP/scan.count),
      maximumRepeatMonsterXP:(counts.repeatScan||0)*maxRepeatMonsterXP,
      rankRewards:rankPackage(rank.rank)};
  });
  const plateau=rules.seekerXPForRank(18)-rules.seekerXPForRank(17);
  return {assumptions:"Starts Rank 1 with zero EXP; all new scan discoveries claimed; all listed battles won; no mission, gift, gear, legacy migration, battle monster XP or arena milestone bonuses. Scan sample is synthetic, not observed player telemetry. Repeat monster EXP is an upper bound, not transferable.",scan,activityXP,plateau,
    repeatMonsterXP,maxRepeatMonsterXP,duplicateTraining:[1,10,25,50,75,99,100].map(level=>({level,oldXP:level<100?10:0,newXP:duplicateXP(level)})),
    duplicateOnlyProjection:["Common","Legendary","Mythical"].map(rarity=>{
      const monster={rarity,level:1,xp:0,attack:15,defence:15};
      let scans=0,previousFlat=0;
      while(monster.level<100){rules.applyMonsterXP(monster,duplicateXP(monster.level));scans++;}
      previousFlat=Math.ceil(sum(Array.from({length:99},(_,i)=>rules.getXPRequired({rarity,level:i+1})))/10);
      return {rarity,oldDailyScansTo100:previousFlat,newDailyScansTo100:scans};
    }),captureXP,xpToLevel100:Object.fromEntries(["Common","Legendary","Mythical"].map(rarity=>[rarity,sum(Array.from({length:99},(_,i)=>rules.getXPRequired({rarity,level:i+1})))])),
    checkpoints,scenarios};
}
if(require.main===module)console.log(JSON.stringify(runAudit(),null,2));
module.exports={runAudit};
