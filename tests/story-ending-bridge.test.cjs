'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');

// Reuse the arena integration harness. It runs script.js with the real
// launcher, real battle engine and a complete in-memory storage snapshot.
const fixture=fs.readFileSync(path.join(__dirname,'story-arena.test.cjs'),'utf8');
const {world,starter,fight,returnToWorld,collection,metrics}=vm.runInNewContext(
  fixture.slice(0,fixture.indexOf('\ntest("'))+'\n({world,starter,fight,returnToWorld,collection,metrics})',
  {require,__dirname,URLSearchParams,queueMicrotask});
const boss='duel:tyrant';
const save={stage:4,area:'heart',fire:{arrived:true,bridge:true}};
function prepare(app=world([{...starter,level:28}])){
  app.bridge.write(JSON.stringify(save));
  const frame=app.el('lostChartViewport').children.at(-1);
  const scenes=[],returns=[];
  frame.contentWindow={playEnding7(id,done,options){
    scenes.push({id,done,options,stops:0});
    return ()=>{scenes.at(-1).stops++;done()};
  }};
  app.bridge.onResume(()=>returns.push(app.bridge.paused));
  async function resume(){
    app.browserWindow.matchMedia=()=>({matches:false});
    await app.el('battleNextStepsActions').children.find(b=>/story|continue/i.test(b.textContent)).click();
  }
  return {app,frame,scenes,returns,resume};
}

test('real guardian win writes its checkpoint, HP, XP and coins once before the optional ending',async()=>{
  const {app,scenes,resume,returns}=prepare();
  const results=[];
  assert.ok(app.bridge.battle(boss,won=>{
    results.push(won);
    if(won)app.bridge.write(JSON.stringify({...save,defeated:true}));
  }));
  await fight(app);
  assert.deepEqual(results,[true]);
  assert.equal(app.read('scanbornLostChartV1').defeated,true);
  assert.ok(app.read('scanbornStoryPartyV1').hp.length);
  assert.ok(Number(metrics(app)['Squad EXP'])>0);
  assert.ok(app.read('monsterHunterEconomy')>0);
  assert.equal(scenes.length,0);
  const settled=Array.from(app.storage);
  await resume();
  assert.equal(app.bridge.paused,true);
  assert.equal(scenes.length,1);
  assert.deepEqual(returns,[]);
  const {options,id,done}=scenes[0];
  assert.equal(id,boss);
  assert.deepEqual({...options.lead},{name:'Tideclaw',radiant:false});
  assert.equal(app.bridge.party('centre'),null);
  assert.equal(app.bridge.rush(boss,()=>assert.fail()),false);
  done();done(false);
  assert.equal(scenes[0].stops,1);
  assert.equal(app.bridge.paused,false);
  assert.deepEqual(returns,[false]);
  assert.deepEqual(results,[true]);
  assert.deepEqual(Array.from(app.storage),settled);
});

test('story and Rush endings show the partner that won after a voluntary or forced switch',async()=>{
  const backup={...starter,level:90,barcode:'5901234123457',name:'Emberfang',familyId:'fire',radiant:true};
  for(const mode of ['battle','rush'])for(const manual of [false,true]){
    const storyParty={order:[starter.barcode,backup.barcode],hp:manual?[]:[[starter.barcode,1]]};
    const {app,scenes,resume}=prepare(world([starter,backup],{storyParty}));
    const before=Array.from(app.storage),results=[],log=[];
    assert.ok(app.bridge[mode](boss,won=>results.push(won)));
    assert.match(app.el('battleLog').textContent,/Tideclaw enters/);
    if(manual){
      await app.el('squadSwitchButton').click();
      await app.el('squadSwitchPanel').children.find(n=>n.textContent.startsWith('SWITCH TO ')).click();
    }
    // Switching costs one turn. Guard on the guardian's telegraphed strikes.
    for(let turn=manual?1:0;turn<20&&app.el('battleResult').style.display!=='block';turn++){
      const attack=app.el('elementalButton').disabled?'attackButton':'elementalButton';
      await app.el([1,5,7].includes(turn)?'defendButton':attack).click();
      log.push(app.el('battleLog').textContent);
    }
    if(!manual)assert.match(log.join(' '),/Tideclaw was defeated! Emberfang steps in/);
    assert.deepEqual(results,mode==='rush'?[]:[true]);
    await resume();
    assert.equal(scenes.length,1);
    assert.deepEqual({...scenes[0].options.lead},{name:'Emberfang',radiant:true});
    assert.ok(Object.isFrozen(scenes[0].options.lead));
    scenes[0].done();scenes[0].done();
    assert.deepEqual(results,[true]);
    if(mode==='rush')assert.deepEqual(Array.from(app.storage),before);
  }
});

test('a real loss and ordinary chapter practice never play a guardian victory scene',async()=>{
  for(const mode of ['battle','practice']){
    const {app,scenes,returns,resume}=prepare();
    const results=[];
    assert.ok(app.bridge[mode](boss,won=>results.push(won)));
    await fight(app,mode==='battle');
    await resume();
    assert.deepEqual(results,[mode==='practice']);
    assert.deepEqual(returns,[false]);
    assert.equal(scenes.length,0);
    assert.equal(collection(app)[0].xp,starter.xp);
  }
});

test('Guardian Rush accepts only real bosses and full-health copies, including fainted members, without unlocking story',async()=>{
  for(const lose of [false,true]){
    const {app,scenes,returns,resume}=prepare();
    const results=[];
    app.localStorage.setItem('scanbornStoryPartyV1',JSON.stringify({order:[starter.barcode],hp:[[starter.barcode,0]]}));
    assert.equal(app.bridge.party().roster[0].hp,0);
    assert.equal(app.bridge.battle(boss,()=>assert.fail()),false);
    assert.equal(app.bridge.battle('finale',()=>assert.fail()),false);
    returns.length=0; // The refused real fight restored the mounted world.
    app.bridge.onResume(reason=>returns.push(reason));
    const before=Array.from(app.storage);
    for(const invalid of ['riven','dawn:riven','train:4','duel:nella','duel:fake','__proto__',null]){
      assert.equal(app.bridge.rush(invalid,()=>assert.fail()),false,invalid);
    }
    assert.ok(app.bridge.rush(boss,won=>results.push(won)));
    assert.equal(app.bridge.rush(boss,()=>assert.fail()),false);
    assert.match(app.el('playerBattleMonster').children.find(c=>c.id==='p').textContent,/Tideclaw.*Level 28/);
    assert.equal(app.el('battleItemsButton').disabled,true);
    await app.el('battleItemsButton').click();
    assert.equal(app.el('battleItemsPanel').hidden,true);
    await fight(app,lose);
    assert.deepEqual(results,[]);
    assert.deepEqual(Array.from(app.storage),before);
    assert.equal(app.el('battleRewardSummary').hidden,true);
    assert.equal(metrics(app)['Squad EXP'],'+0');
    await resume();
    assert.equal(scenes.length,lose?0:1);
    if(!lose){
      assert.deepEqual(results,[]);
      scenes[0].done();scenes[0].done();
    }
    assert.deepEqual(results,[!lose]);
    assert.deepEqual(returns,['rush']);
    assert.deepEqual(Array.from(app.storage),before);
    assert.equal(app.bridge.party().roster[0].hp,0);
    assert.equal(app.bridge.battle(boss,()=>assert.fail()),false);
  }
});

test('Rush refuses an unavailable party or stale save, and revalidates after its introduction',()=>{
  assert.equal(world([]).bridge.rush(boss,()=>assert.fail()),false);
  const {app,frame}=prepare();
  let done;
  const results=[];
  frame.contentWindow.City3={encounterIntro(spec,fn){assert.equal(spec.foe,'Infernodrake');done=fn;return true}};
  app.browserWindow.matchMedia=()=>({matches:false});
  assert.ok(app.bridge.rush(boss,won=>results.push(won)));
  app.localStorage.setItem('scanbornLostChartV1','{"stage":1}');
  done();done();
  assert.equal(app.bridge.paused,false);
  assert.deepEqual(results,[false]);
  assert.equal(app.bridge.rush(boss,()=>assert.fail()),false);
  assert.equal(app.read('scanbornLostChartV1').stage,1);
});

test('a real battle after Guardian Rush still consumes HP and awards XP normally',async()=>{
  const {app}=prepare();
  const before=Array.from(app.storage);
  const results=[];
  assert.ok(app.bridge.rush(boss,won=>results.push(won)));
  await fight(app);
  await returnToWorld(app);
  assert.deepEqual(results,[true]);
  assert.deepEqual(Array.from(app.storage),before);
  assert.ok(app.bridge.battle(boss,won=>results.push(won)));
  await fight(app);
  await returnToWorld(app);
  assert.deepEqual(results,[true,true]);
  assert.ok(Number(metrics(app)['Squad EXP'])>0);
  assert.ok(app.read('monsterHunterEconomy')>0);
  assert.ok(app.read('scanbornStoryPartyV1').hp.length);
});

test('all fourteen Rush rounds use the authored guardian in the real arena and leave the entire save unchanged',async()=>{
  const app=world([{...starter,level:100,xp:0}]);
  const before=Array.from(app.storage);
  const ids=['duel:sovereign','duel:tyrant','duel:oak','duel:raptor','duel:titan','duel:tempest','duel:archon',
    'duel:scorpionyx','dusk','star','deep','kiln','origin','finale'];
  for(const id of ids){
    const plan=app.bridge.plan(id),results=[];
    assert.equal(plan.boss,true,id);
    assert.ok(app.bridge.rush(id,won=>results.push(won)),id);
    assert.ok(app.el('battleLog').textContent.includes(plan.names[0]),id);
    await fight(app);
    assert.deepEqual(results,[]);
    await returnToWorld(app);
    assert.equal(results.length,1,id);
    assert.equal(typeof results[0],'boolean');
    assert.deepEqual(Array.from(app.storage),before,id);
  }
});

test('the real Seeker menu lets an exhausted team return to Rush while preserving the normal healing prompt',async()=>{
  const {app}=prepare();
  const events=[];
  const slot={order:[starter.barcode],hp:[[starter.barcode,0]]};
  app.localStorage.setItem('scanbornStoryPartyV1',JSON.stringify(slot));
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../chart/seeker-menu.js'),'utf8'),{
    chartHost:app.bridge,document:{getElementById:()=>({addEventListener(){}})},
    modal:null,reduced:false,lastTime:0,release(){},resumeLyraStarter(){},screenEl:{focus(){}},
    drawActor:{refreshHero(){}},matchMedia:()=>({matches:true}),resize(){},draw(){},
    resumeArenaScene(){events.push('resume')},
    towns:{refreshAfterBattle(){if(!app.bridge.party().roster[0].hp)events.push('heal')}}
  });
  assert.ok(app.bridge.rush(boss,won=>events.push(won)));
  await fight(app);
  await returnToWorld(app);
  assert.deepEqual(events,['resume',true]);
  assert.equal(app.bridge.battle(boss,()=>assert.fail()),false);
  assert.deepEqual(events,['resume',true,'resume','heal']);
});
