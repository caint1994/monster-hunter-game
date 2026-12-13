const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const src=require("node:fs").readFileSync(require("node:path").join(__dirname,"../script.js"),"utf8");
function part(a,b){
  const i=src.indexOf(a),j=src.indexOf(b,i);
  assert.ok(i>=0&&j>i);
  return src.slice(i,j);
}
const rules=[
  part("function monsterPersonality(","function createTypeIdentity("),
  part("const moveConditions=","const MAX_SIGNAL"),
  part("function getMoveDamage(","function powerStrikeDamage("),
  part("function enemyHasInitiative(","function resolveOffensiveTurn("),
  part("const coreMoves=","function useCoreMove("),
  part("const hazardRules=","function activeWeather("),
  part("function triggerHazard(","function rivalFieldAction("),
  part("function activateSquadMember(","function renderSwitchChoices(")
].join("\n");
function game(){
  const player=Object.freeze({name:"A",familyId:"fire",level:80});
  const enemy=Object.freeze({name:"B",familyId:"ice",level:80});
  const b={player,enemy,playerHP:100,enemyHP:100,playerMaxHP:100,enemyMaxHP:100,turn:1,
    activeSquadIndex:0,squad:[{monster:player},{monster:enemy,hp:90,maxHP:100,signal:20}]};
  const stats={speed:60,attack:60,defence:60,specialAttack:60,specialDefence:60};
  const ctx={currentBattle:b,monsterStats:()=>stats,getRole:()=>"support",gearFor:()=>0,geneBonus:()=>0,
    elementMultiplier:()=>1,updateBattleHealth(){},Math:Object.assign(Object.create(Math),{random:()=>0}),
    squadSwitchPanel:{},battleItemsPanel:{},syncActiveSquadUi(){},storeActiveSquadState(){}};
  vm.runInNewContext(rules,ctx);
  return {b,player,enemy,...ctx};
}
test("stages cap at three, apply to both attack categories and reset on switching",()=>{
  const g=game(),{player,enemy,b}=g;
  for(let i=0;i<5;i++)g.shiftStage(player,"attack",1);
  assert.equal(g.shiftStage(player,"attack",1),0);
  for(const energy of [false,true])assert.equal(g.getMoveDamage(player,enemy,1,energy),60);
  for(let i=0;i<5;i++)g.shiftStage(enemy,"defence",-1);
  assert.equal(g.getMoveDamage(player,enemy),120);
  g.inflictMoveCondition("player",10);
  g.activateSquadMember(1);
  assert.equal(b.stages.has(player),false);
  assert.equal(b.stages.get(enemy).defence,-3);
  assert.equal(g.combatCondition(enemy).kind,"burn");
  assert.equal(b.playerSignal,20);
});
test("priority overrides speed, including paralysis and stage changes",()=>{
  const g=game(),{player,enemy,b}=g;
  g.shiftStage(enemy,"speed",1);
  assert.equal(g.battleSpeed(enemy),80);
  assert.equal(g.enemyHasInitiative(player,enemy,"jab"),false);
  assert.equal(g.enemyHasInitiative(player,enemy,"energy"),true);
  b.conditions=new Map([[enemy,{kind:"paralysis",remaining:2}]]);
  assert.equal(g.battleSpeed(enemy),40);
  assert.equal(g.enemyHasInitiative(player,enemy,"energy"),false);
  assert.equal(g.enemyHasInitiative(player,enemy,"slam"),true);
});
for(const [kind,turns] of Object.entries({blindness:2,bleeding:3,rooted:2,confusion:2,sleep:1,freeze:1,burn:3,poison:3,"signal jam":2})){
  test(kind+" expires once per action and cannot be stacked",()=>{
    const g=game(),{enemy,b}=g;
    b.conditions=new Map([[enemy,{kind,remaining:turns,lastTurn:-1}]]);
    assert.equal(g.jamSpecial(enemy),"");
    for(let i=0;i<turns;i++){
      const result=g.conditionTurn("enemy",true);
      assert.equal(result.skip,["freeze","confusion","sleep"].includes(kind));
      const hp=b.enemyHP;
      g.conditionTurn("enemy",true);
      assert.equal(b.enemyHP,hp);
      if(kind==="blindness")assert.equal(g.moveAccuracy("physical",enemy),80);
      if(kind==="burn")assert.equal(g.getMoveDamage(enemy,g.player),24);
      b.turn++;
    }
    assert.equal(g.combatCondition(enemy),undefined);
    if(kind==="bleeding")assert.equal(b.enemyHP,82);
    assert.ok(g.jamSpecial(enemy));
  });
}
test("switching applies a mine to the incoming Signal, leaving the outgoing creature intact",()=>{
  const {b,activateSquadMember}=game();
  b.hazards={player:"mine"};
  b.playerSignal=80;
  assert.equal(activateSquadMember(0),false);
  assert.equal(b.hazards.player,"mine");
  assert.equal(activateSquadMember(1),true);
  assert.equal(b.playerSignal,0);
  assert.equal(b.hazards.player,undefined);
  assert.match(b.playerEntry,/loses 20 Signal/);
});
