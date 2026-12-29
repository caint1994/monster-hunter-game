const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const src=require("node:fs").readFileSync(require("node:path").join(__dirname,"../script.js"),"utf8");
function part(start,end){
  const i=src.indexOf(start),j=src.indexOf(end,i);
  assert.ok(i>=0&&j>i,start);
  return src.slice(i,j);
}
// Run production turn resolution with fixed base damage and synchronous timers.
const combat=[
  part("function monsterPersonality(","function createTypeIdentity("),
  part("const surgeBook=","function renderOverload("),
  part("const families = [","if (testMode)"),
  "globalThis.roster=families.flatMap(f=>f.forms.map(m=>m.name));",
  part("function gainSignal(","\n}"),"}",
  part("function battleActionWait(","function queueForcedSwitch("),
  part("function endPlayerTurn(","function renderBattleItems("),
  part("function applyPlayerAttack(","const roleMoveButton="),
  part("function stageFactor(","function effectLabel("),
  part("function enemyHasInitiative(","const plans=")
].join("\n");
function fixture(roll=.5,fast=false,enemySignal=0,playerSignal=60){
  const b={player:{name:"A",speed:2},enemy:{name:"B",speed:fast?3:1},
    turn:1,overload:{charge:0,used:null},playerSignal,enemySignal,playerHP:100,enemyHP:100,playerMaxHP:100,enemyMaxHP:100};
  const noop=()=>{};
  const ctx={gearFor:()=>0,currentBattle:b,battleLog:{},battleFinished:false,pacedBattle:null,
    playerIsDefending:false,shieldCapsuleActive:false,battleActionDelay:0,
    MAX_SIGNAL:100,ELEMENTAL_COST:35,BREAKER_COST:55,moveConditions:{},
    Math:Object.assign(Object.create(Math),{random:()=>roll}),
    standardMoveDamage:(_a,_d,s)=>s?15:10,getMoveDamage:()=>20,
    speciesMove:(_m,s)=>s?"Energy":"Strike",elementMultiplier:()=>1,
    getRole:()=>"tank",monsterStats:m=>m,conditionTurn:()=>({note:""}),
    inflictMoveCondition:()=>"",combatCondition:noop,setTimeout:fn=>fn(),
    lockBattleTurn:noop,unlockBattleTurn:noop,battleEffect:noop,moveVisual:noop,
    updateBattleSignals:noop,updateBattleHealth:noop};
  vm.runInNewContext(combat,ctx);
  return ctx;
}
function turn(move,roll,fast,enemySignal,playerSignal){
  const ctx=fixture(roll,fast,enemySignal,playerSignal),b=ctx.currentBattle;
  ctx.useCoreMove(move);
  assert.equal(b.turn,2);
  return {...b,log:ctx.battleLog.textContent};
}
for(const fast of [false,true]){
  for(const [key,roll,hp,signal] of [
    ["physical",.99,90,80],["physical",0,85,80],["slam",.5,85,70],
    ["slam",.8,100,60],["energy",.95,100,25],["energy",.5,85,25],
    ["breaker",.9,100,5],["breaker",.5,80,5]
  ])test(key+" roll "+roll+" enemy first "+fast,()=>{
    const b=turn(key,roll,fast);
    assert.equal(b.enemyHP,hp);
    assert.equal(b.playerSignal,signal);
    assert.equal(b.playerHP,roll===0?83:89);
    assert.equal(b.log.includes("acts first"),key==="slam"||fast);
    assert.equal(b.log.includes("missed"),hp===100);
    assert.equal(b.log.includes("Critical hit"),roll===0);
  });
}
test("missed enemy energy move spends Signal without applying damage",()=>{
  const b=turn("physical",.98,false,35);
  assert.equal(b.playerHP,100);
  assert.equal(b.enemySignal,0);
  assert.match(b.log,/B missed/);
});
for(const [key,hp,signal,priority] of [
  ["spark",93,100,0],["wave",92,90,0],["cleave",88,65,0],["dash",89,60,1],
  ["breach",80,55,0],["rush",87,40,1],["burst",78,25,0],["crash",76,15,-1]
]){
  test(key+" respects Signal, damage and priority in both turn orders",()=>{
    for(const fast of [true,false]){
      const b=turn(key,.5,fast,0,80);
      assert.equal(b.playerSignal,signal);
      assert.equal(b.enemyHP,hp);
      assert.equal(b.log.includes("acts first"),priority<0||(priority===0&&fast));
    }
  });
}
test("Overload caps on hits, carries across switches and can be reused after recharging",()=>{
  assert.equal(turn("physical",.5).overload.charge,18);
  assert.equal(turn("slam",.9).overload.charge,8);
  const c=fixture(),b=c.currentBattle;
  c.chargeOverload(b,120);
  c.spendOverload(b,"heal");
  assert.equal(b.overload.charge,100);
  b.playerHP=80;
  c.spendOverload(b,"heal");
  assert.equal(b.playerHP,100);
  assert.equal(b.overload.used,"heal");
  assert.equal(b.overload.charge,0);
  c.chargeOverload(b,99);
  b.player={name:"B"};
  c.spendOverload(b,"firewall");
  assert.equal(b.overload.used,"heal");
  assert.equal(b.overload.charge,99);
  c.chargeOverload(b,1);
  c.spendOverload(b,"firewall");
  assert.equal(b.overload.used,"firewall");
  assert.equal(b.overload.activations,2);
  assert.equal(b.overload.firewall,true);
  assert.equal(b.overload.charge,0);
  assert.equal(b.turn,1);
});
test("all 72 species have distinct Surges that consume one turn",()=>{
  const names=new Set();
  for(const name of fixture().roster){
    const c=fixture(),b=c.currentBattle;
    b.player.name=name;
    const move=c.surgeFor(b.player);
    names.add(move.name);
    assert.ok(move.power>0,name);
    b.playerHP=60;
    b.enemySignal=25;
    b.enemyGuard=move.effect==="pierce";
    const hits=[];
    c.getMoveDamage=(attacker,defender,power,energy)=>{
      hits.push([attacker,defender,power,energy]);
      return 20;
    };
    c.chargeOverload(b,100);
    c.spendOverload(b,"surge");
    c.spendOverload(b,"surge");
    assert.equal(b.turn,2,name);
    assert.deepEqual(hits,[[b.player,b.enemy,move.power,move.energy]],name);
    assert.ok(c.battleLog.textContent.includes(move.name),name);
    assert.equal(b.enemyHP,move.effect==="pierce"?84:80,name);
    assert.equal(b.overload.activations,1,name);
    assert.equal(b.overload.charge,move.effect==="guard"?5:2,name);
    c.chargeOverload(b,100);
    assert.equal(b.overload.charge,move.effect==="guard"?10:7,name);
    switch(move.effect){
      case "attack":case "speed":case "defence":
        assert.equal(b.stages.get(b.player)[move.effect],1,name);break;
      case "break":case "slow":
        assert.equal(b.stages.get(b.enemy)[move.effect==="break"?"defence":"speed"],-1,name);break;
      case "siphon":assert.equal(b.playerSignal,85,name);break;
      case "guard":assert.equal(b.playerHP,54,name);break;
      case "drain":assert.equal(b.playerHP,56,name);break;
      case "rally":assert.equal(b.playerHP,59,name);break;
      case "heal":assert.equal(b.playerHP,69,name);break;
      case "pierce":assert.equal(b.enemyGuard,false,name);break;
      default:assert.fail("Unhandled effect for "+name);
    }
  }
  assert.equal(names.size,72);
  assert.ok(!names.has("Signal Burst"));
});
test("Reboot preserves positive stages and Disrupt expires after three turns",()=>{
  const c=fixture(),b=c.currentBattle;
  b.stages=new Map([[b.player,{attack:1,speed:-2}]]);
  b.conditions=new Map([[b.player,"burn"]]);
  c.chargeOverload(b,100);
  c.spendOverload(b,"reboot");
  assert.deepEqual(b.stages.get(b.player),{attack:1,speed:0});
  assert.equal(b.conditions.size,0);
  const d=fixture(),a=d.currentBattle;
  d.monsterPassive=()=>({id:"hunt"});
  d.chargeOverload(a,100);
  d.spendOverload(a,"disrupt");
  for(;a.turn<=3;a.turn++)assert.ok(!d.activePassive(a.enemy,a));
  assert.equal(d.activePassive(a.enemy,a).id,"hunt");
});
test("misses preserve Amplify and Firewall until the next hit",()=>{
  for(const key of ["amplify","firewall"]){
    const c=fixture(.99,false,35),b=c.currentBattle;
    c.chargeOverload(b,100);
    c.spendOverload(b,key);
    c.useCoreMove("slam");
    assert.ok(b.overload[key]);
    b.enemySignal=0;
    c.useCoreMove("physical");
    assert.ok(!b.overload[key]);
    assert.equal(b.enemyHP,key==="amplify"?85:90);
    assert.equal(b.playerHP,key==="firewall"?100:89);
  }
});
test("rivals clear Firewall without spending Signal and take lethal hits before switching",()=>{
  for(const firewall of [true,false]){
    const c=fixture(.5,false,60),b=c.currentBattle;
    b.rivalSquad=[{boss:false}];
    b.activeRivalIndex=0;
    b.turn=2;
    b.overload.firewall=firewall;
    b.playerHP=firewall?100:13;
    c.storeActiveSquadState=()=>{};c.finishBattle=()=>{};
    c.enemyAttack();
    assert.equal(b.playerHP,firewall?100:0);
    assert.equal(b.enemySignal,firewall?85:25);
  }
});

// Practice now launches the arena. Capture its boundary while exercising the
// live picker, partner creation, result callback and next-round controls.
function drillFixture(){
  const options=[],rounds=[];
  const controls={
    drillPick:{add:option=>options.push(option)},drillFormat:{},
    drills:{showModal(){this.open=true;},close(){this.open=false;}},
    openDrills:{},drillStart:{}
  };
  const ctx={
    document:{getElementById:id=>controls[id]},
    Option:class{constructor(text,value){this.text=text;this.value=value;}},
    currentSection:"battleSection",currentBattle:{playerHP:44,playerMaxHP:100},
    pendingWildEncounter:false,secureWildPending:()=>false,onlineNativeActive:false,expansion:{},
    launchArenaEncounter:(plan,team,finish,preview)=>rounds.push({plan,team,finish,preview}),
    Math:Object.assign(Object.create(Math),{random:()=>0})
  };
  vm.runInNewContext([
    part("const families = [","if (testMode)"),
    part("function getFamily(","function speciesIndex("),
    part("function updateMonsterForm(","const masteryRanks="),
    part("function practicePartner(","function startStoryBattle("),
    part("function setupDrills(","function selectBattleMode(")
  ].join("\n"),ctx);
  function start(option,format="series"){
    controls.openDrills.onclick();
    controls.drillPick.value=option.value;
    controls.drillFormat.value=format;
    controls.drillStart.onclick();
    return rounds.at(-1);
  }
  return {options,rounds,start,ctx};
}

test("all 72 practice choices launch their own permanent level-50 species",()=>{
  const {options,start}=drillFixture();
  assert.deepEqual(options.map(o=>o.text),Array.from(fixture().roster));
  assert.equal(new Set(options.map(o=>o.text)).size,72);
  for(const option of options){
    const {plan,team,preview}=start(option);
    assert.equal(preview,true);
    assert.equal(team.length,1);
    assert.equal(team[0].barcode,"ARENA-PRACTICE");
    assert.equal(team[0].name,option.text);
    assert.equal(team[0].level,50);
    assert.ok(team[0].abilityUnlocked);
    assert.notEqual(plan.names[0],option.text);
  }
});

test("series resets HP and gauntlet restores 35%, caps HP and ends on a loss",()=>{
  for(const [format,results] of [["series",[true,false,true]],["series",[false,false]],
    ["run",[true,true,true]],["run",[true,false]]]){
    const {options,start,rounds,ctx}=drillFixture();
    const {plan:{drill}}=start(options.at(-1),format);
    for(const [index,won] of results.entries()){
      assert.equal(rounds.length,index+1);
      const {plan,finish}=rounds[index];
      assert.equal(plan.drill.round,index+1);
      assert.equal(drill.hp,format==="run"?[null,79,100][index]:null);
      ctx.currentBattle.playerHP=index?90:44;
      finish(won);
      assert.equal(drill.done,index===results.length-1);
      drill.next();
    }
    assert.equal(rounds.length,results.length);
    assert.equal(new Set(rounds.map(r=>r.plan.names[0])).size,results.length);
    assert.equal(drill.wins,results.filter(Boolean).length);
    assert.equal(drill.losses,results.length-drill.wins);
  }
});

test("Sovereign Gale heals each living squad member once, respecting HP caps",()=>{
  const c=fixture(),b=c.currentBattle;
  b.player.name="Aureign";
  b.activeSquadIndex=1;
  b.playerHP=81;
  b.squad=[{hp:0,maxHP:100},{hp:81,maxHP:100,monster:b.player},
    {hp:97,maxHP:100},{hp:25,maxHP:111}];
  c.storeActiveSquadState=()=>{b.squad[b.activeSquadIndex].hp=b.playerHP;};
  c.renderSquadRoster=()=>{};
  c.applySurgeEffect(b,c.surgeFor(b.player).effect,20);
  assert.equal(b.playerHP,91);
  assert.deepEqual(b.squad.map(m=>m.hp),[0,91,100,37]);
});
