"use strict";
const test=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
const source=name=>fs.readFileSync(path.join(__dirname,"..",name),"utf8");

// Same DOM, storage, input events and battle timers used in Story Mode tests.
// The test-only bridge gives access to the private collection and real battle loop.
const smoke=source("tests/battle-smoke.test.cjs");
const start=smoke.indexOf("function createGame("),end=smoke.indexOf("async function startGame(",start);
assert.ok(start>=0&&end>start);
const script=source("script.js").replace("recoveryReady=true;", `
  window.trial={collection,ordinaryFamilies,canStartLegendaryTrial,startLegendaryTrial,
    battle:()=>currentBattle,section:()=>currentSection};
  recoveryReady=true;`);
const createGame=vm.runInNewContext(smoke.slice(start,end)+"\ncreateGame",{vm,script,assert,URLSearchParams,queueMicrotask});
const starter={barcode:"FIRST-HUNT",familyId:"water",name:"Tideclaw",level:100,rarity:"Epic",
  attack:20,defence:20,xp:0,masteryWins:150,statTraining:{hp:10,attack:10,specialAttack:10}};
function game(roster=[starter],random=()=>.55){
  const app=createGame(JSON.stringify(roster),"",random,null,JSON.stringify({potion:10}),null,null,null,null,{realLadder:true});
  const api=app.browserWindow.trial;
  const outcomes=[];
  return {...app,...api,outcomes,open:(m=api.collection[0])=>api.startLegendaryTrial(m,(won,proof)=>{
    assert.equal(api.section(),"collectionSection");
    outcomes.push({won,proof});
  })};
}
// Returning to Collection remembers its scroll position. No progression is written.
const progression=app=>[...app.storage.entries()].filter(([key])=>key!=="scanbornCollectionViewV1");
const action=(app,text)=>app.el("battleNextStepsActions").children.find(b=>b.textContent===text);
async function battle(app,guard=false,heavy=false,counter=false){
  for(let i=0;i<100&&app.el("battleResult").style.display!=="block";i++){
    const key=guard?"defendButton":counter?(app.el("elementalButton").disabled?"defendButton":"elementalButton"):
      !app.el("breakerButton").disabled?"breakerButton":
      heavy?"surgeButton":!app.el("elementalButton").disabled?"elementalButton":"attackButton";
    await app.el(key).click();
  }
  assert.equal(app.el("battleResult").style.display,"block",app.el("battleLog").textContent);
}
function checkVictory(result,name){
  assert.ok(result.won);
  const p=result.proof;
  assert.equal(p.species,name);
  assert.equal(p.enemyHP,0);
  assert.ok(p.playerHP>0&&p.playerHP<=p.playerMaxHP);
  assert.ok(p.turns>=3);
  assert.equal(p.moves.length,p.turns);
  assert.equal(p.damage.length,p.turns);
  assert.ok(p.moves.every(m=>["attack","special","role","surge","defend","field","tactics","skip"].includes(m)));
  assert.ok(["attack","special","role","surge"].includes(p.moves.at(-1)));
  assert.equal(p.damage.reduce((sum,n)=>sum+n,0),p.enemyMaxHP);
  let remaining=p.enemyMaxHP;
  for(const damage of p.damage){
    assert.ok(remaining>0);
    remaining-=damage;
    assert.ok(remaining>=0&&remaining<=p.enemyMaxHP);
  }
  assert.ok(p.damage.at(-1)>0);
  assert.ok(p.damage.every(d=>Number.isInteger(d)&&d<=Math.ceil(p.enemyMaxHP*.4)+Math.ceil(p.enemyMaxHP*.08)));
}

test("Legendary Trial requires the actual trained Epic partner and a free battle screen",async()=>{
  const app=game();
  const [m]=app.collection;
  assert.equal(app.open({...m}),false);
  for(const change of [{reserved:true},{level:99},{rarity:"Rare"},{rarity:"Legendary"},{masteryWins:149},
      {statTraining:{hp:10,attack:10,specialAttack:9}},{name:"Krakenor",familyId:"mythwater"}]){
    const before={...m};
    Object.assign(m,change);
    assert.equal(app.open(),false);
    Object.assign(m,before);
    delete m.reserved;
  }
  assert.equal(app.open(),true);
  assert.equal(app.open(),false);
  await app.el("attackButton").click();
  app.browserWindow.showSection("collectionSection");
  assert.deepEqual(app.outcomes,[]);
  assert.equal(app.battle(),null);
  assert.equal(app.el("battleArena").dataset.legendaryTrial,undefined);
  assert.ok(app.canStartLegendaryTrial(m));
});
test("the turn history records accepted actions and net damage, ignoring rejected inputs",async()=>{
  const app=game();
  assert.ok(app.open());
  const b=app.battle();
  async function choose(id,dataset){
    const menu=app.el(id);
    const clicked=menu.listeners.click[0]({target:{closest:()=>({dataset})},currentTarget:menu});
    while(app.nextBattleDelay()!=null)app.advanceBattle();
    await clicked;
    while(app.nextBattleDelay()!=null)app.advanceBattle();
  }
  await app.el("specialButton").click(); // Water cannot heal at full HP.
  await choose("turnTactics",{plan:"invalid"});
  assert.equal(b.turn,1);
  await app.el("defendButton").click();
  await app.el("roleMoveButton").click();
  await app.el("specialButton").click();
  await choose("turnTactics",{plan:"focus"});
  app.el("weatherChoice").value="rain";
  await choose("fieldMenu",{field:"weather"});
  b.overload.charge=100;
  await choose("overloadPanel",{overload:"surge"});
  const damage=b.enemyMaxHP-b.enemyHP;
  await battle(app);
  await action(app,"Ascend to Legendary").click();
  const [result]=app.outcomes;
  checkVictory(result,b.player.name);
  assert.deepEqual(Array.from(result.proof.moves.slice(0,7)),
    ["defend","role","special","tactics","field","surge","attack"]);
  assert.equal(result.proof.damage.slice(0,6).reduce((sum,n)=>sum+n),damage);
});
test("losing is free, retries restore both combatants and the result button returns only once",async()=>{
  const app=game();
  assert.ok(app.open());
  const before=progression(app);
  const player=app.battle().player;
  assert.match(app.el("battleLog").textContent,/Legendary Trial/);
  assert.equal(app.el("battleItemsButton").disabled,true);
  assert.equal(app.el("squadSwitchButton").disabled,true);
  assert.equal(app.el("easyBattleControls").hidden,true);
  await battle(app,true);
  assert.match(app.el("battleResultMessage").textContent,/retry/);
  assert.equal(app.el("battleAgainButton").hidden,true);
  const stale=action(app,"Return to Ascension");
  await action(app,"Retry for free").click();
  await stale.click();
  assert.deepEqual(app.outcomes,[]);
  const next=app.battle();
  assert.equal(next.player,player);
  assert.equal(next.playerHP,next.playerMaxHP);
  assert.equal(next.enemyHP,next.enemyMaxHP);
  assert.equal(next.turn,1);
  await battle(app,true);
  const leave=action(app,"Return to Ascension");
  await leave.click();
  await leave.click();
  assert.deepEqual(app.outcomes,[{won:false,proof:null}]);
  assert.deepEqual(progression(app),before);
});
test("all 63 eligible species can clear the mirror solo, both ordinary and Radiant",async()=>{
  const species=game().ordinaryFamilies.flatMap(f=>f.forms.map(form=>({familyId:f.id,name:form.name})));
  assert.equal(species.length,63);
  const roster=species.flatMap((form,i)=>[false,true].map((radiant,j)=>({
    ...starter,...form,barcode:String(5012340000000+i*2+j),radiant
  })));
  const app=game(roster);
  assert.equal(app.collection.length,species.length*2);
  const before=progression(app);
  for(const m of app.collection){
    assert.ok(app.open(m),m.name);
    const b=app.battle();
    assert.equal(b.squad.length,1);
    assert.equal(b.player,m);
    assert.notEqual(b.enemy.barcode,m.barcode);
    assert.equal(b.enemy.name,m.name);
    assert.equal(b.enemy.level,100);
    assert.equal(b.enemy.rarity,"Legendary");
    assert.equal(b.enemy.radiant,m.radiant);
    await battle(app);
    // The Warrior mirror resists Shadow jabs. Guard for Signal and counter
    // with Warrior energy. Other mirrors retain the heavy physical retry.
    if(action(app,"Retry for free")){
      await action(app,"Retry for free").click();
      await battle(app,false,true,m.name==="Knockturn");
    }
    const ascend=action(app,"Ascend to Legendary");
    assert.ok(ascend,m.name+" · "+app.el("battleLog").textContent);
    await ascend.click();
    await ascend.click();
    checkVictory(app.outcomes.at(-1),m.name);
    assert.equal(m.rarity,"Epic","Only the confirmed save can promote a monster");
    assert.equal(m.masteryWins,150);
    assert.equal(app.el("battleRewardSummary").hidden,true);
  }
  assert.equal(app.outcomes.length,roster.length);
  assert.deepEqual(progression(app),before);
});
