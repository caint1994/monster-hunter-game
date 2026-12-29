// Headless adapter. Compile only the reviewed combat sections of script.js.
// No DOM, game startup, rewards, account or save APIs enter the simulation.
const fs=require("node:fs");
const vm=require("node:vm");
const source=fs.readFileSync(require.resolve("../script.js"),"utf8");
function part(from,to){
  const i=source.indexOf(from),j=source.indexOf(to,i+1);
  if(i<0||j<0)throw Error("Missing game boundary: "+from+" ... "+to);
  return source.slice(i,j);
}
function handler(prefix,name){
  return "const "+name+"=()=>{"+part(prefix,"\n});").slice(prefix.length)+"};";
}
function opponentRules(){
  // Historical opponents drew one family and used the barcode for the species.
  // Preserve the single random draw and let updateMonsterForm choose that name.
  const live=part("function generateBattleOpponent(","function saveActiveRivalState(");
  const draw=live.replace(/Math\.random\(\)\s*\*\s*67\b/,"Math.random()*(fullRoster?(priorChart?53:67):ordinaryFamilies.length)");
  const result=draw.replace(/name:\s*(family\.forms\[slot.*?\.name),/,"name: fullRoster ? $1 : undefined,");
  if(draw===live||result===draw)throw Error("Check historical opponent selection against generateBattleOpponent");
  return result;
}
// The Phase 9H ladder and matchup CSVs predate the two new types. Keep that
// exact comparison, and permit paired trials on the 57 species that existed with the same build,
// passives and random streams on either side of the chart change.
function typeRules(){
  const live=part("const familyBattleTypes","function setupTypeGuide");
  const names=live.replace("const battleTypeNames =", "const liveTypeNames =")
    .replace("const battleTypeBeats =", "const liveTypeBeats =")
    .replace("const secondaryTypes=", "const liveSecondaryTypes=");
  return names.replace("const standardTypes=", `
    const withoutNewTypes=table=>Object.fromEntries(Object.entries(table)
      .filter(([type])=>type!=="warrior" && type!=="insect"));
    const battleTypeNames=priorChart?withoutNewTypes(liveTypeNames):liveTypeNames;
    const battleTypeBeats=priorChart?{
      ...withoutNewTypes(liveTypeBeats),
      frost:["wind","leaf"], toxic:["light","psychic"],
      psychic:["electric","metal"], undead:["fire","shadow"]
    }:liveTypeBeats;
    const standardTypes=`).replace("function battleElements(m){", `
    const secondaryTypes=priorChart?Object.fromEntries(Object.entries(liveSecondaryTypes)
      .filter(([name])=>!["Gearmantis","Prismwing","Knockturn"].includes(name))):liveSecondaryTypes;
    function battleElements(m){`);
}
const rules=[
  part("const families = [","if (testMode)"),
  // Keep the Phase 9 baseline matrix, campaign opponent pools and random
  // streams fixed at the 52 species that generated the historical CSVs.
  // These lists exist only inside this isolated simulation instance.
  `if(fullRoster && priorChart){
    // The original 13-type chart has no matchup for Insect or Warrior.
    // Version 3 was the last roster before those types were introduced.
    families.splice(25);
    ordinaryFamilies.splice(21);
    secondSignalFamilies.splice(5);
  }else if(!fullRoster){
    for(const list of [families,ordinaryFamilies]){
      for(let i=list.length-1;i>=0;i--)if(secondSignalFamilies.includes(list[i])||list[i].id==="mythaureign")list.splice(i,1);
    }
  }`,
  part("const regions = Object.freeze([","let towerSelected=false;"),
  // Full-release balance coverage is independent of the public beta switch.
  "const PUBLIC_BETA_CONTENT_LIMITS=false;",
  part("const campaignLadderLimit=","const campaignRegionLimit="),
  part("const storyTrials=[","const campaignChapterLimit="),
  part("function rivalStage(","function rivalVictoryCoins("),
  part("function standardStage(","function standardStatus("),
  part("function updateMonsterForm(","const masteryRanks="),
  opponentRules(),
  `function encounter(selectedSquad,{mode,number,replay=false}){
    const selectedBattleMonster=selectedSquad[0],tutorial=mode==="tutorial",wildEncounter=null,arenaEncounter=null;
    // Explicit simulation mode only; production authorization is not part of this adapter.
    const developerPractice=mode==="developer-practice";
    const selectedRegion=mode==="region"?number-1:null,championshipSelected=mode==="championship";
    const towerSelected=mode==="tower",rivalModeSelected=mode==="rival";
    const selectedStoryTrial=mode==="story"?number-1:null;
    if(mode==="story"&&(!Number.isInteger(number)||number<1||number>storyTrials.length))throw Error("Invalid story trial");
    const towerBest=()=>number-1;
    if(replay&&(!["standard","rival"].includes(mode)||![4,40,100,200,300,400].includes(number)))throw Error("Invalid repeat training stage");
    const rivalCleared=()=>replay?400:number-1,standardCleared=rivalCleared;
    const selectedReplayStage=()=>number;
  `,
  part("const practiceSquad=developerPractice?makeDeveloperPracticeSquad(selectedSquad):null;",'entryPassive(currentBattle,"player");'),
  "return currentBattle;}",
  typeRules(),
  part("const familyRoles","function createRoleBadge"),
  part("function roleFormation(","function individualityPanel("),
  part("const elementalMoves =","let scanner =")
    .replace("const typeBalancePower=", "const typeBalancePower=priorChart?{}:"),
  part("function getFamily(","function getStageName("),
  part("const speciesBaseStats=","function updateMonsterForm("),
  part("function rewardHash(","\n  }")+"}",
  part("function discoveryHash(","function barcodeClaimed("),
  part("function geneticTrait(","function geneticTraitLabel("),
  part("const gearBonuses=","let expansion="),
  part("function geneBonus(","function gearFor("),
  part("function elementMultiplier(","function storeActiveSquadState("),
  part("function endPlayerTurn(","function renderBattleItems("),
  part("function saveActiveRivalState(","function renderRivalRoster("),
  part("function activateRivalMember(","function elementMultiplier("),
  part("function storeActiveSquadState(","function renderSquadRoster("),
  part("function activateSquadMember(","function renderSwitchChoices("),
  "function formationTeam(selectedSquad){",
  part("const formation=roleFormation(selectedSquad);\n  const bonusTypes","const lead = squad[0];"),
  "return squad;}",
  part("function performBattleGuard(",'defendButton.addEventListener("click", performBattleGuard);')+"\nconst guardAction=performBattleGuard;",
  handler('if(roleMoveButton) roleMoveButton.addEventListener("click",()=>{',"roleAction"),
  // Stop at KO before the XP ledger or any victory hooks run.
  part("function applyPlayerAttack(","const recipient=currentBattle.player;"),
  part("if (currentBattle.rivalSquad) {\n      saveActiveRivalState();","const xpResults=[];")
    .replace("if (nextBoss && currentBattle.squad)",'if (mode!=="noCheckpoint" && nextBoss && currentBattle.squad)')+"return finishBattle(true);}",
  part("endPlayerTurn(actionMessage, skipCounterattack);","const roleMoveButton="),
  part("function enemyHasInitiative(","const plans="),
  part("const surgeBook=","function renderOverload(")
].join("\n");

function simulate(mode,{fullRoster=false,priorChart=!fullRoster}={}){
  // INSERT_GAME_RULES
  const roster=families.flatMap(f=>f.forms.map(({name})=>({name,familyId:f.id,type:battleTypeNames[getBattleType(f.id)],types:battleElements({name,familyId:f.id}).map(t=>battleTypeNames[t])})));
  if(roster.length!==(fullRoster?(priorChart?57:72):52)||new Set(roster.map(m=>m.name)).size!==roster.length)throw Error("Check roster");
  const noop=()=>{},gearFor=(monster,kind)=>monster.simGear?.kind===kind?gearBonus(kind,monster.simGear.tier)/100:0,prestigeAchievements=()=>[];
  const updateBattleHealth=noop,updateBattleSignals=noop,renderArenaMonster=noop,renderSquadRoster=noop,syncActiveSquadUi=noop;
  const battleMatchup={},bossVisual=noop,enemyBattleMonster={classList:{add:noop}},squadSwitchPanel={},battleItemsPanel={};
  const battleActionWait=()=>0,holdBattleAfterAction=noop,queueForcedSwitch=(_battle,_side,replace)=>replace(),lockBattleTurn=noop,unlockBattleTurn=noop,pacedBattle=null;
  const battleLog={},setTimeout=fn=>fn();
  let currentBattle,battleFinished,playerIsDefending,shieldCapsuleActive,seed;
  const Math=Object.create(globalThis.Math);
  Math.random=()=>{
    seed=(seed+0x6D2B79F5)|0;
    let t=Math.imul(seed^(seed>>>15),1|seed);
    t^=t+Math.imul(t^(t>>>7),61|t);
    return ((t^(t>>>14))>>>0)/4294967296;
  };
  function finishBattle(){battleFinished=true;}
  function battleEffect(side,amount,kind){
    if(kind==="heal")currentBattle[side+"Heal"]+=amount;
  }
  // Cache only immutable per-build inputs, never damage, stages or other turn state.
  const stats=monsterStats,passive=monsterPassive;
  monsterStats=m=>m.stats||stats(m);
  monsterPassive=m=>m.passive||passive(m);
  // Single-variable experiments. The default remains the Phase 9B game.
  if(mode==="neutral")typeFactor=()=>1;
  if(mode==="equal"){
    const base=roster.map(m=>getSpeciesBaseStats({...m,level:50}));
    const mean=Object.fromEntries(Object.keys(base[0]).map(k=>
      [k,Math.round(base.reduce((n,m)=>n+m[k],0)/base.length)]));
    getSpeciesBaseStats=()=>mean;
  }
  if(mode==="noPassive")monsterPassive=m=>m===currentBattle?.player?null:m.passive;
  if(mode==="speed"){
    const speed=battleSpeed;
    battleSpeed=m=>m===currentBattle.player?Math.round(speed(m)*1.2):speed(m);
  }
  function build(index,level,trial,rarity="Common",gear=null,{radiant=false,barcode="BATTLE OPPONENT "+trial}={}){
    const m={...roster[index],level,rarity,barcode,...(radiant?{radiant:true}:{})};
    if(gear!==null){
      if(!Object.hasOwn(gearBonuses,gear.kind)||!Number.isInteger(gear.tier)||gear.tier<0||gear.tier>4)throw Error("Invalid simulation gear");
      m.simGear=Object.freeze({...gear});
    }
    m.stats=stats(m,0);
    m.passive=passive(m);
    m.max=getMaxHP(m);
    return Object.freeze(m);
  }
  function fight(player,enemy,initialSeed,experiment=null){
    seed=initialSeed;
    playerIsDefending=shieldCapsuleActive=battleFinished=false;
    const b=currentBattle={player,enemy,turn:1,playerHP:player.max,enemyHP:enemy.max,
      playerMaxHP:player.max,enemyMaxHP:enemy.max,playerSignal:20+Math.round(100*gearFor(player,"amplifier")),enemySignal:20,
      playerHeal:0,enemyHeal:0,overload:{charge:0,used:null}};
    if(experiment?.advanced)b.secretCode="SIMULATION";
    let specialtySelections=0,lastSpecialtySelection=-3;
    if(mode==="charged")b.playerSignal=b.enemySignal=35;
    if(experiment?.startingSignal!=null)b.playerSignal=b.enemySignal=experiment.startingSignal;
    entryPassive(b,"player");entryPassive(b,"enemy");
    let conditions=0,first,abilities=0;
    b.conditions=new Map();
    b.conditions.set=function(target,c){conditions++;return Map.prototype.set.call(this,target,c);};
    for(let turn=1;turn<=60;turn++){
      if(b.turn!==turn)throw Error("Turn stalled at "+turn);
      const surge=mode!=="noSurge"&&overloadAvailable(b,"surge");
      let key=b.enemyGuard&&b.playerSignal>=55?"breaker":
        b.playerSignal>=35&&standardMoveDamage(player,enemy,true)>=standardMoveDamage(player,enemy)?"energy":
        b.playerSignal>=55?"breaker":"physical";
      if(experiment&&!surge&&turn-lastSpecialtySelection>=3){
        const move=moveDefinition(player,experiment.key);
        if(b.playerSignal>=(move.cost||0)&&(!b.enemyGuard||move.pierce)){
          key=experiment.key;lastSpecialtySelection=turn;specialtySelections++;
        }
      }
      if(turn===1)first=enemyHasInitiative(player,enemy,key)?"enemy":"player";
      if(surge){
        if(playerConditionAllowsAction(!surgeFor(player).energy))spendOverload(b,"surge");
      }else useCoreMove(key);
      if(b.lastEnemyRoleTurn===turn)abilities++;
      if(!(b.playerHP>=0&&b.playerHP<=player.max&&b.enemyHP>=0&&b.enemyHP<=enemy.max&&
           b.playerSignal>=0&&b.playerSignal<=100&&b.enemySignal>=0&&b.enemySignal<=100))
        throw Error("Invalid combat state");
      if(battleFinished||turn===60){
        if(battleFinished!==(!b.playerHP||!b.enemyHP))throw Error("Invalid KO");
        return {turn,first,winner:!b.enemyHP?"player":!b.playerHP?"enemy":"draw",
          playerDamage:enemy.max-b.enemyHP+b.enemyHeal,enemyDamage:player.max-b.playerHP+b.playerHeal,
          playerHeal:b.playerHeal,enemyHeal:b.enemyHeal,conditions,abilities,surge:b.overload.activations||0,
          ...(experiment?{specialtySelections}: {})};
      }
    }
  }
  // Paired comparisons change only the tested player move. Restore even on failure.
  function specialtyFight(player,enemy,initialSeed,key,variant=true,advanced=true,startingSignal=null){
    if(startingSignal!==null&&(!Number.isInteger(startingSignal)||startingSignal<0||startingSignal>100))throw Error("Invalid starting Signal");
    const specialties=speciesSpecialties(player);
    if(!specialties.some(m=>m.key===key)||player.level<coreMoves[key].level)throw Error("Unavailable specialty");
    const resolve=moveDefinition;
    if(!variant)moveDefinition=(monster,slot)=>monster===player&&slot===key?coreMoves[key]:resolve(monster,slot);
    try{return fight(player,enemy,initialSeed,{key,advanced,startingSignal});}
    finally{moveDefinition=resolve;}
  }
  const specialties=m=>speciesSpecialties(m).map(s=>({key:s.key,...moveDefinition(m,s.key),original:{...coreMoves[s.key]}}));
  const profile=m=>({types:battleElements(m).map(t=>battleTypeNames[t]),role:getRole(m),
    stats:getSpeciesBaseStats(m),surge:surgeFor(m).name});
  // INSERT_SQUAD_POLICY
  function campaignSetup(team,stage,initialSeed){
    seed=initialSeed;
    const b=encounter(team.map(m=>({...m,attack:m.stats.attack,defence:m.stats.defence})),stage);
    for(const m of b.rivalSquad?.map(r=>r.monster)||[b.enemy]){
      m.stats=stats(m,0);m.passive=passive(m);
    }
    b.playerHeal=b.enemyHeal=0;
    return b;
  }
  const moveProfile=m=>({
    physical:speciesMove(m),energy:speciesMove(m,true),powers:[speciesMovePower(m),speciesMovePower(m,true)],
    surge:surgeFor(m),passives:passiveOptions(m).map(p=>p.id)
  });
  return {roster,build,fight,specialtyFight,specialties,profile,moveProfile,squadFight,campaignSetup,regions,standardStage,rivalStage,legacySpeciesNames};
}
module.exports=(mode,options)=>vm.compileFunction('"use strict"; return ('+simulate.toString().replace("// INSERT_GAME_RULES",()=>rules).replace("// INSERT_SQUAD_POLICY",()=>require("./squad-policy.cjs").toString())+")(mode,options);",["mode","options"],{filename:"scanborn-combat.js"})(mode,options);
