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
  part("function gainSignal(","\n}"),"}",
  part("function endPlayerTurn(","function renderBattleItems("),
  part("function applyPlayerAttack(","const roleMoveButton="),
  part("function stageFactor(","function effectLabel("),
  part("function enemyHasInitiative(","const plans=")
].join("\n");
function turn(move,roll,fast=false,enemySignal=0,playerSignal=60){
  const b={player:{name:"A",speed:2},enemy:{name:"B",speed:fast?3:1},
    turn:1,playerSignal,enemySignal,playerHP:100,enemyHP:100,playerMaxHP:100,enemyMaxHP:100};
  const noop=()=>{};
  const ctx={gearFor:()=>0,currentBattle:b,battleLog:{},battleFinished:false,pacedBattle:null,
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
