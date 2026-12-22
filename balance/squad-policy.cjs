// Compiled inside the headless engine to use the same action handlers as solo play.
module.exports=function squadFight(left,right,style,initialSeed,campaign=false){
  if(!["beginner","aggressive","defensive","tactical","disruptor","adaptive","competitive"].includes(style))
    throw Error("Unknown policy "+style);
  const stage=typeof campaign==="object"&&campaign;
  for(const team of stage?[left]:[left,right]){
    if(!(team.length===3||stage&&team.length===1)||new Set(team.map(m=>m.name)).size!==team.length||team.filter(m=>m.familyId.startsWith("myth")).length>1)
      throw Error("Illegal squad");
  }
  seed=initialSeed;
  playerIsDefending=shieldCapsuleActive=battleFinished=false;
  let b;
  if(stage)b=campaignSetup(left,stage,initialSeed);
  else{
    const squad=formationTeam(left.map(m=>({...m})));
    const rivalSquad=formationTeam(right.map(m=>({...m})));
    for(const m of rivalSquad){
      m.guard=false;
      if(campaign){m.signal=20;m.hp=m.maxHP=Math.ceil(m.monster.max*.82);}
    }
    b=currentBattle={squad,rivalSquad,turn:1,activeSquadIndex:0,activeRivalIndex:0,
      player:squad[0].monster,enemy:rivalSquad[0].monster,playerHP:squad[0].hp,enemyHP:rivalSquad[0].hp,
      playerMaxHP:squad[0].maxHP,enemyMaxHP:rivalSquad[0].maxHP,
      playerSignal:squad[0].signal,enemySignal:rivalSquad[0].signal,enemyGuard:false,
      playerHeal:0,enemyHeal:0,overload:{charge:0,used:null},rivalName:"Opponent"};
  }
  const {squad,rivalSquad}=b;
  const boss=rivalSquad?.find(m=>m.boss);
  let bossReached=false;
  entryPassive(b,"player");entryPassive(b,"enemy");
  const counts={switches:0,rivalSwitches:0,guards:0,roles:0,traps:0,adaptations:0,surges:0};
  let lastSwitch=-5,lastGuard=-5,lastTrap=-5,guardHistory=0,hitHistory=0;
  const tactical=["tactical","adaptive","competitive"].includes(style);
  function choose(){
    const p=b.player,d=b.enemy,s=b.playerSignal,role=getRole(p);
    if((mode!=="singleSurge"||!b.overload.activations)&&overloadAvailable(b,"surge")&&style!=="beginner")return "surge";
    if(style==="beginner"){
      const moves=["physical","slam","guard"];
      if(s>=35)moves.push("energy");
      return moves[Math.floor(Math.random()*moves.length)];
    }
    const normal=standardMoveDamage(p,d),energy=standardMoveDamage(p,d,true);
    const factor=b.enemyGuard?.5:1;
    if(b.enemyHP<=Math.round(normal*.6*factor)&&style==="competitive")return "jab";
    if(b.enemyHP<=normal*factor)return "physical";
    if(s>=35&&b.enemyHP<=energy*factor)return "energy";
    if(style==="adaptive"){
      if(guardHistory>=2&&s>=55){counts.adaptations++;return "breaker";}
      if(hitHistory>=2&&b.enemySignal>=35&&b.enemySignal<55&&b.turn-lastGuard>=3){
        counts.adaptations++;return "guard";
      }
    }
    if(tactical&&b.turn-lastSwitch>=4&&!b.hazards?.player&&combatCondition(p)?.kind!=="rooted"){
      const score=m=>elementMultiplier(m,d,false,b)-elementMultiplier(d,m,false,b);
      let best=score(p)+1,index=-1;
      squad.forEach((member,i)=>{
        if(i===b.activeSquadIndex||member.hp<member.maxHP*.4)return;
        const value=score(member.monster);
        if(value>best){best=value;index=i;}
      });
      if(index>=0)return index;
    }
    if(["competitive","defensive"].includes(style)&&role==="support"&&s>=40&&
      squad.reduce((v,m)=>v+(m.hp>0?m.maxHP-m.hp:0),0)>b.playerMaxHP*.5&&b.playerHP>b.playerMaxHP*.35)return "role";
    if(style==="defensive"&&s<35&&b.turn-lastGuard>=3&&b.enemySignal<55)return "guard";
    if(style==="disruptor"&&b.turn-lastTrap>=5&&canPlayField(b,"player","trap","mist"))return "trap";
    if(["disruptor","competitive"].includes(style)&&role==="disruptor"&&s>=40&&b.enemySignal>=35)return "role";
    if(b.enemyGuard&&s>=55)return "breaker";
    const choices=[["physical",normal],["slam",normal*1.5*.8]];
    if(s>=35)choices.push(["energy",energy*.95]);
    if(s>=55)choices.push(["breaker",getMoveDamage(p,d,1.55,false,true)*.9]);
    if(role==="attacker"&&s>=40)choices.push(["role",powerStrikeDamage(p,d)]);
    if(style==="aggressive")return choices.sort((a,b)=>b[1]-a[1])[0][0];
    if(style==="competitive"){
      const danger=battleSpeed(d)>battleSpeed(p)&&b.playerHP<=standardMoveDamage(d,p,true)*1.1;
      if(danger&&b.enemyHP<=normal*.72*factor)return "jab";
      if(s>=55&&getMoveDamage(p,d,1.55,false,true)*.9>Math.max(normal,energy*.95))return "breaker";
      if(role==="attacker"&&s>=40&&powerStrikeDamage(p,d)>energy)return "role";
    }
    if(s>=35&&(energy>=normal||style==="disruptor"))return "energy";
    return s>=55?"breaker":"physical";
  }
  for(let turn=1;turn<=100;turn++){
    if(b.turn!==turn)throw Error("Turn stalled "+turn);
    if(boss&&b.enemy===boss.monster)bossReached=true;
    const action=choose(),before=b.enemy,old=b.player,prior=b.playerHP;
    if(typeof action==="number"){
      if(!activateSquadMember(action))throw Error("Invalid switch");
      counts.switches++;lastSwitch=turn;endPlayerTurn("Switch");
    }else if(action==="surge"){
      if(playerConditionAllowsAction(!surgeFor(b.player).energy))spendOverload(b,"surge");
    }else if(action==="role"){counts.roles++;roleAction();}
    else if(action==="guard"){lastGuard=turn;counts.guards++;guardAction();}
    else if(action==="trap"){
      if(playerConditionAllowsAction()){counts.traps++;lastTrap=turn;endPlayerTurn(playField(b,"player","trap","mist"));}
    }else useCoreMove(action);
    storeActiveSquadState();saveActiveRivalState();
    if(b.lastRivalSwitch===turn)counts.rivalSwitches++;
    if((b.voluntaryRivalSwitches||0)>3||(b.lastRivalSwitch&&b.lastRivalSwitch<5)||counts.rivalSwitches!==(b.voluntaryRivalSwitches||0))throw Error("Invalid voluntary rival switching budget");
    guardHistory=before===b.enemy&&b.enemyGuard?guardHistory+1:0;
    hitHistory=old===b.player&&b.playerHP<prior?hitHistory+1:0;
    for(const team of [squad,rivalSquad||[]])for(const m of team){
      if(!(m.hp>=0&&m.hp<=m.maxHP&&m.signal>=0&&m.signal<=100))throw Error("Invalid member state");
    }
    if(battleFinished||turn===100){
      const allies=livingSquadMembers().length,rivals=rivalSquad?livingRivals().length:Number(b.enemyHP>0);
      if(battleFinished!==(!allies||!rivals))throw Error("Premature finish");
      counts.surges=b.overload.activations||0;
      if(stage)Object.assign(counts,{bossReached,awakened:!!boss?.hasAwakened});
      return {winner:!rivals?"player":!allies?"enemy":"draw",turn,allies,rivals,...counts};
    }
  }
};
