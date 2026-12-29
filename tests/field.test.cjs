const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm");
const src=require("node:fs").readFileSync(require("node:path").join(__dirname,"../script.js"),"utf8");
function part(a,b){
  const start=src.indexOf(a),end=src.indexOf(b,start);
  assert.ok(start>=0&&end>start);
  return src.slice(start,end);
}
const rules=[
  part("const families = [","if (testMode)"),
  part("const familyBattleTypes","function setupTypeGuide"),
  part("const moveConditions=","function inflictMoveCondition("),
  part("function stageFactor(","function battleSpeed("),
  part("function elementMultiplier(","function powerStrikeDamage("),
  part("function filterVisibleCollection(","function renderCollection("),
  "Object.assign(globalThis,{weatherRules,secondaryTypes,roster:families.flatMap(f=>f.forms.map(m=>({name:m.name,familyId:f.id})))})"
].join("\n");
function game(){
  const player={name:"Blazetail",familyId:"fire",level:80},enemy={name:"Frosttitan",familyId:"ice",level:80};
  const b={player,enemy,playerHP:100,enemyHP:100,playerMaxHP:100,enemyMaxHP:100,turn:1,playerSignal:100,enemySignal:100,
    squad:[{monster:player,hp:100},{monster:{},hp:100}],rivalSquad:[{monster:enemy,hp:100},{monster:{},hp:100}]};
  const stats={attack:100,defence:100,specialAttack:100,specialDefence:100};
  const c={currentBattle:b,getRole:()=>"support",monsterStats:()=>stats,gearFor:()=>0,geneBonus:()=>0,soloDamageFactor:()=>1};
  vm.runInNewContext(rules,c);
  return {b,c,player,enemy};
}
test("all species pairs have bounded factors and 46 duals are searchable by both types",()=>{
  const {c}=game();
  assert.equal(c.roster.length,72);
  let count=0;
  for(const m of c.roster){
    const types=c.battleElements(m);
    if(types.length===2)count++;
    for(const type of types)assert.ok(c.filterVisibleCollection(c.roster,{type}).includes(m));
    for(const target of c.roster)for(const energy of [false,true])
      assert.ok([.5,1,2].includes(c.elementMultiplier(m,target,energy)));
  }
  assert.equal(count,46);
  assert.equal(count,Object.keys(c.secondaryTypes).length);
});
test("opposing strengths cancel and same-direction bonuses do not stack",()=>{
  const {c}=game();
  assert.equal(c.typeFactor("fire",["leaf","water"]),1);
  assert.equal(c.typeFactor("fire",["leaf","frost"]),2);
  assert.equal(c.typeFactor("fire",["water","undead"]),.5);
});
test("physical and energy use separate elements, actual damage includes weather except neutral moves",()=>{
  const {b,c,player,enemy}=game();
  const damage=(special,elemental=true)=>c.getMoveDamage(player,enemy,1,special,false,elemental);
  assert.equal(damage(false),60);
  assert.equal(damage(true),30);
  assert.ok(c.playField(b,"player","weather","heat"));
  assert.equal(b.playerSignal,80);
  assert.equal(damage(false),75);
  assert.equal(damage(true),30);
  assert.equal(damage(false,false),30);
  assert.equal(c.playField(b,"player","weather","heat"),"");
  assert.equal(c.playField(b,"player","weather","rain"),"");
  assert.equal(b.playerSignal,80);
  b.turn=5;assert.equal(damage(false),75);
  b.turn=6;assert.equal(damage(false),60);
});
test("all eight weather choices strengthen and weaken the declared types, and all 15 types have a choice",()=>{
  const {b,c}=game();
  const covered=new Set();
  for(const [key,[,up,down]] of Object.entries(c.weatherRules)){
    b.weather={key,until:4};
    up.forEach(t=>{covered.add(t);assert.equal(c.weatherFactor(t,b),1.25);});
    down.forEach(t=>assert.equal(c.weatherFactor(t,b),.75));
  }
  assert.equal(Object.keys(c.weatherRules).length,8);
  assert.equal(covered.size,15);
});
for(const key of ["shards","mist","gravity","mine"])test(key+" triggers once and only on the targeted side",()=>{
  const {b,c}=game();
  assert.ok(c.playField(b,"player","trap",key));
  assert.equal(c.playField(b,"player","trap","mist"),"");
  assert.equal(b.playerSignal,85);
  assert.equal(c.triggerHazard(b,"player"),"");
  b.enemy=b.rivalSquad[1].monster;
  assert.ok(c.triggerHazard(b,"enemy"));
  assert.equal(c.triggerHazard(b,"enemy"),"");
  assert.equal(b.enemySignal,key==="mine"?75:100);
  assert.equal(b.enemyHP,key==="shards"?88:100);
  if(key==="mist")assert.equal(c.combatCondition(b.enemy).kind,"poison");
  if(key==="gravity")assert.equal(b.stages.get(b.enemy).speed,-1);
});
test("no traps on a lone enemy, no lethal entry, no spending on unavailable actions",()=>{
  const {b,c}=game();
  b.rivalSquad[1].hp=0;
  assert.equal(c.playField(b,"player","trap","mist"),"");
  assert.equal(c.playField(b,"player","clear"),"");
  assert.equal(b.playerSignal,100);
  b.playerSignal=9;
  assert.equal(c.playField(b,"player","weather","heat"),"");
  b.enemyHP=4;b.hazards={enemy:"shards"};
  c.triggerHazard(b,"enemy");assert.equal(b.enemyHP,1);
});
test("rival lays a trap, clearing removes weather and friendly-side danger only",()=>{
  const {b,c}=game();
  b.turn=2;
  assert.ok(c.rivalFieldAction(b));
  assert.ok(b.hazards.player);
  assert.equal(c.rivalFieldAction(b),"");
  c.playField(b,"player","trap","mine");
  c.playField(b,"player","weather","heat");
  assert.ok(c.playField(b,"player","clear"));
  assert.ok(!b.hazards.player&&!c.activeWeather(b));
  assert.equal(b.hazards.enemy,"mine");
  assert.equal(b.playerSignal,55);
});

test("Standard and Radiant use the same permanent second element for attacks, weather and collection",()=>{
  const {c,b}=game();
  for(const [name,familyId,primary,secondary,boost,penalty] of [
    ["Prismwing","light","light","insect","growth","snow"],
    ["Gearmantis","metal","metal","insect","growth","snow"],
    ["Knockturn","knockturn","shadow","warrior","heat","eclipse"]
  ])for(const radiant of [false,true]){
    const m={name,familyId,radiant};
    assert.equal(c.moveElement(m,false),primary);
    assert.equal(c.moveElement(m,true),secondary);
    b.player=m;b.weather=null;b.playerSignal=20;
    assert.equal(c.canPlayField(b,"player","weather",boost),true);
    assert.equal(c.filterVisibleCollection([m],{type:secondary})[0],m);
    for(const [key,multiplier] of [[boost,1.25],[penalty,.75]]){
      b.weather={key,until:1};
      assert.equal(c.weatherFactor(secondary,b),multiplier);
    }
  }
});
