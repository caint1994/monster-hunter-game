"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const path = require("node:path");

// Reuse the production story bridge, browser, saved checkpoints and manual
// battle clock without registering the rest of the story regression suite.
const arena = fs.readFileSync(path.join(__dirname,"story-arena.test.cjs"),"utf8");
const {world,guardianTeam,moonSave,stormSlot,railSlot,quietSlot,vaultSlot} = vm.runInNewContext(
  arena+"\n({world,guardianTeam,moonSave,stormSlot,railSlot,quietSlot,vaultSlot})",
  {__dirname,URLSearchParams,queueMicrotask,require:id=>id==="node:test"?()=>{}:require(id)}
);
const checkpoints = {
  "duel:sovereign": JSON.stringify({...moonSave(),area:"shrine",advice:true}),
  "duel:raptor": stormSlot("summit"),
  "duel:archon": railSlot(),
  deep: quietSlot(),
  finale: vaultSlot()
};
function fixture(id,{size=1,preview=false,rush=false,level=90}={}){
  const app=world(guardianTeam(size,level),{manualBattleClock:true,betaScope:false});
  const view={state:null,plays:[],outcomes:[]};
  app.browserWindow.ScanbornTideclawGuest={
    sync(state){view.state=state},
    play(kind){view.plays.push(kind)}
  };
  if(!preview)app.bridge.write(checkpoints[id]);
  const before=Array.from(app.storage);
  assert.equal(app.bridge[rush?"rush":preview?"practice":"battle"](id,won=>view.outcomes.push(won)),true,id);
  const battle=app.browserWindow.__betaScopeTest.state().currentBattle;
  return {app,view,battle,before};
}
function advance(app){
  for(let i=0;i<10&&app.nextBattleDelay();i++)app.advanceBattle();
  assert.equal(app.nextBattleDelay(),undefined);
}

for(const id of Object.keys(checkpoints)){
  test(id+" allows one guest turn for all squad sizes without adding a member",()=>{
    for(const size of [1,2,3])for(const move of ["strike","guard"]){
      const {app,view,battle:b}=fixture(id,{size});
      const original=app.storage.get("monsterCollection");
      const team=Array.from(b.squad,m=>m.monster.barcode);
      const ally=b.player,initialSignal=b.playerSignal,initialHP=b.enemyHP;
      assert.equal(ally.name,"Tideclaw","an owned Tideclaw can still call the guide");
      const {choose}=view.state;
      assert.equal(view.state.id,id);
      assert.equal(view.state.ready,true);
      assert.equal(choose("invalid"),false);
      assert.equal(choose(move),true);
      assert.equal(choose("guard"),false,"a duplicate click cannot queue another move");
      assert.equal(b.turn,1);
      assert.equal(app.nextBattleDelay(),1800,"wait for the guest before the enemy acts");
      assert.deepEqual(view.plays,[move]);
      assert.equal(b.playerSignal,initialSignal+(move==="strike"?15:45));
      if(move==="strike"){
        assert.ok(b.enemyHP<initialHP&&b.enemyHP>=initialHP-Math.ceil(b.enemyMaxHP*.12));
        assert.match(app.el("battleLog").textContent,/Relay Rush/);
      }else{
        assert.equal(b.enemyHP,initialHP);
        assert.match(app.el("battleLog").textContent,/Beacon Guard/);
      }
      advance(app);
      assert.equal(b.turn,2);
      assert.equal(view.state.used,true);
      assert.equal(view.state.ready,false);
      assert.equal(view.state.choose("strike"),false);
      assert.equal(b.player,ally);
      assert.equal(b.squad.length,size);
      assert.deepEqual(Array.from(b.squad,m=>m.monster.barcode),team);
      assert.equal(app.storage.get("monsterCollection"),original);
      assert.equal(b.xpLedger.size,0);
      app.browserWindow.showSection("homeSection");
      assert.equal(view.state,null);
      assert.deepEqual(view.outcomes,[false]);
      assert.equal(choose("strike"),false);
    }
  });
}

test("Riven, trainers, wild battles and the other nine guardians offer no guest action",()=>{
  for(const id of ["riven","duel:rivenReef","wild:Gustrel","train:5","duel:tyrant","duel:oak","duel:titan",
                   "duel:tempest","duel:scorpionyx","dusk","star","kiln","origin"]){
    const {view}=fixture(id,{preview:true});
    assert.equal(view.state,null,id);
  }
});
test("chapter previews permit the same guest actions without changing saves",()=>{
  for(const id of Object.keys(checkpoints)){
    const {app,view,before}=fixture(id,{preview:true});
    assert.equal(view.state.choose("strike"),true);
    app.browserWindow.showSection("homeSection");
    advance(app);
    assert.equal(view.state,null);
    assert.deepEqual(Array.from(app.storage),before);
    assert.deepEqual(view.outcomes,[false]);
  }
});
test("Guardian Rush can call Lyra’s Tideclaw without consuming anything from the real team",()=>{
  for(const id of Object.keys(checkpoints)){
    const {app,view,battle,before}=fixture(id,{size:3,rush:true});
    assert.equal(battle.arenaEncounter.rush,true);
    assert.equal(battle.arenaEncounter.preview,true);
    assert.equal(battle.arenaEncounter.party,undefined);
    assert.equal(battle.squad.length,3);
    assert.ok(view.state.choose("guard"),id);
    advance(app);
    assert.equal(view.state.used,true);
    assert.equal(view.state.choose("strike"),false);
    app.browserWindow.showSection("homeSection");
    advance(app);
    assert.equal(view.state,null);
    assert.deepEqual(Array.from(app.storage),before,id);
    assert.deepEqual(view.outcomes,[],"hold the practice result until story resumes");
  }
});
test("sleep skips the turn without spending the call, and stale commands cannot cross turns",()=>{
  const {app,view,battle:b}=fixture("deep");
  const old=view.state;
  b.conditions=new Map([[b.player,{kind:"sleep",remaining:1,lastTurn:-1}]]);
  assert.equal(old.choose("strike"),false);
  assert.equal(view.state.ready,false);
  assert.deepEqual(view.plays,[]);
  advance(app);
  assert.equal(old.choose("strike"),false);
  assert.equal(view.state.ready,true);
  b.playerSignal=91;
  assert.equal(view.state.choose("guard"),true);
  assert.equal(b.playerSignal,100);
});
test("Relay Rush respects Krakenor's HP floor and never breaks a chain",()=>{
  const {view,battle:b}=fixture("finale");
  const floor=Math.ceil(b.enemyMaxHP*.50);
  b.enemyHP=floor+1;
  assert.equal(view.state.choose("strike"),true);
  assert.equal(b.enemyHP,floor);
  assert.equal(b.vault.chains,2);
});
test("Beacon Guard answers the fourth knock like a regular Guard",async()=>{
  const {app,view,battle:b}=fixture("finale",{level:100});
  for(let i=0;i<3;i++){
    await app.el("defendButton").click();
    advance(app);
  }
  assert.equal(b.vault.state,"undertow");
  const health=b.playerHP;
  assert.equal(view.state.choose("guard"),true);
  advance(app);
  assert.equal(b.playerHP,health);
  assert.equal(b.vault.chains,1);
});
test("a finishing guest hit credits the owned partner and settles the checkpoint exactly once",()=>{
  const {app,view,battle:b}=fixture("duel:sovereign",{level:10});
  b.enemyHP=1;
  const choose=view.state.choose;
  assert.equal(choose("strike"),true);
  advance(app);
  assert.equal(choose("strike"),false);
  assert.deepEqual(view.outcomes,[true]);
  assert.equal(view.state,null);
  const owned=app.read("monsterCollection");
  assert.equal(owned.length,1);
  assert.equal(owned[0].barcode,b.player.barcode);
  assert.ok(owned[0].xp>50||owned[0].level>10);
  assert.equal(b.xpLedger.size,1);
  assert.ok(b.xpLedger.has(b.player));
});
