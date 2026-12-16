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
  part("function moveVisual(","function battleEffect("),
  part("function endPlayerTurn(","function renderBattleItems("),
  part("function applyPlayerAttack(","const roleMoveButton="),
  part("function stageFactor(","function effectLabel("),
  part("function enemyHasInitiative(","const plans=")
].join("\n");
function fixture(roll=.5,fast=false,enemySignal=0,playerSignal=60){
  const b={player:{name:"A",speed:2},enemy:{name:"B",speed:fast?3:1},
    turn:1,overload:{charge:0,used:null},playerSignal,enemySignal,playerHP:100,enemyHP:100,playerMaxHP:100,enemyMaxHP:100};
  const noop=()=>{};
  // Exercise the production animation bridge without depending on real DOM or artwork.
  // Only the renderer is doubled; combat, status effects and move selection remain real.
  const visuals=[];
  const playerBattleMonster={dataset:{element:"Pyro"}},enemyBattleMonster={dataset:{element:"Aqua"}};
  const ctx={visuals,playerBattleMonster,enemyBattleMonster,
    window:{scanbornMoves:{play:(target,origin,title,element)=>{visuals.push({target,origin,title,element});return true;}}},gearFor:()=>0,currentBattle:b,battleLog:{},battleFinished:false,pacedBattle:null,
    playerIsDefending:false,shieldCapsuleActive:false,battleActionDelay:0,
    MAX_SIGNAL:100,ELEMENTAL_COST:35,BREAKER_COST:55,moveConditions:{},
    Math:Object.assign(Object.create(Math),{random:()=>roll}),
    standardMoveDamage:(_a,_d,s)=>s?15:10,getMoveDamage:()=>20,
    speciesMove:(_m,s)=>s?"Energy":"Strike",elementMultiplier:()=>1,
    getRole:()=>"tank",monsterStats:m=>m,conditionTurn:()=>({note:""}),
    inflictMoveCondition:()=>"",combatCondition:noop,setTimeout:fn=>fn(),
    lockBattleTurn:noop,unlockBattleTurn:noop,battleEffect:noop,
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
test("Overload charges on hits, caps and cannot be reused after switching",()=>{
  assert.equal(turn("physical",.5).overload.charge,18);
  assert.equal(turn("slam",.9).overload.charge,8);
  const c=fixture(),b=c.currentBattle;
  c.chargeOverload(b,120);
  c.spendOverload(b,"heal");
  assert.equal(b.overload.charge,100);
  b.playerHP=80;
  c.spendOverload(b,"heal");
  assert.equal(b.playerHP,100);
  b.player={name:"B"};
  c.chargeOverload(b,100);
  c.spendOverload(b,"firewall");
  assert.equal(b.overload.used,"heal");
  assert.equal(b.overload.charge,0);
  assert.equal(b.turn,1);
});
test("Overload feedback reaches the correct creature once and never consumes an extra turn",()=>{
  for(const [key,title,target] of [
    ["amplify","amplify","playerBattleMonster"],["firewall","firewall","playerBattleMonster"],
    ["heal","Reconstruct","playerBattleMonster"],["reboot","reboot","playerBattleMonster"],
    ["disrupt","disrupt","enemyBattleMonster"]
  ]){
    const c=fixture(),b=c.currentBattle;
    b.playerHP=75;b.stages=new Map([[b.player,{speed:-1}]]);
    c.monsterPassive=()=>({id:"hunt"});
    c.chargeOverload(b,100);c.spendOverload(b,key);
    c.spendOverload(b,key);c.chargeOverload(b,100);
    assert.equal(b.turn,1,key);assert.equal(b.overload.used,key);
    assert.equal(b.overload.charge,0,key);assert.equal(c.visuals.length,1,key);
    assert.deepEqual(c.visuals[0],{target:c[target],origin:c.playerBattleMonster,title,element:"Pyro"});
    assert.match(c.battleLog.textContent,/Choose your action/);
  }
});
test("optional animations and fast combat never prevent Overload effects or pending attacks",()=>{
  for(const mode of ["normal","no renderer","fast"]){
    const c=fixture(),b=c.currentBattle;
    if(mode==="no renderer")delete c.window.scanbornMoves;
    if(mode==="fast")b.easySpeed=2;
    c.chargeOverload(b,100);c.spendOverload(b,"amplify");
    assert.equal(b.overload.amplify,true);
    assert.equal(c.visuals.length,mode==="normal"?1:0);
    assert.equal(b.turn,1);
    c.useCoreMove("physical");
    assert.equal(b.enemyHP,85);assert.equal(b.turn,2);
    assert.ok(!b.overload.amplify);
  }
});
test("all 52 species have distinct Surges that consume one turn",()=>{
  const names=new Set();
  for(const name of fixture().roster){
    const c=fixture(),b=c.currentBattle;
    b.player.name=name;
    names.add(c.surgeFor(b.player).name);
    c.chargeOverload(b,100);
    c.spendOverload(b,"surge");
    c.spendOverload(b,"surge");
    assert.equal(b.turn,2,name);
    assert.equal(b.enemyHP,80,name);
  }
  assert.equal(names.size,52);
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
const drill={};
vm.runInNewContext(part("const drillMoves=","function setupDrills("),drill);
test("Balanced counter cycle holds even against affinity",()=>{
  const matrix=[[18,6,28],[18,5,5],[12,21,23]];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
    assert.equal(drill.drillDamage(i,j,"fire","water"),matrix[i][j]);
    assert.equal(drill.drillDamage(i,j,"fire","nature"),matrix[i][j]+(i===2?4:0));
  }
  for(let i=0;i<3;i++)assert.equal(drill.drillChoice([i,i],()=>0),(i+1)%3);
});
test("series and gauntlet handle recovery, duplicates, round limits and draws",()=>{
  for(const run of [true,false]){
    const m={familyId:"fire",name:"A"};
    const s={player:m,foes:[m,m,m],round:0,wins:0,losses:0,run,hp:100};
    drill.nextDrillRound(s);
    s.hp=44;s.enemy=5;s.reply=1;
    drill.drillTurn(s,2);
    drill.drillTurn(s,2);
    assert.equal(s.wins,1);
    drill.nextDrillRound(s);
    assert.equal(s.hp,run?74:100);
    s.hp=100;
    for(let i=0;i<12;i++){s.reply=1;drill.drillTurn(s,1);}
    assert.equal(s.finished,run);
    if(!run){
      drill.nextDrillRound(s);
      s.hp=s.enemy=10;s.reply=0;
      drill.drillTurn(s,0);
      assert.ok(s.finished);
      assert.match(s.note,/Victory/);
    }
  }
});
