const test = require('node:test');
const assert = require('node:assert/strict');
const {readFileSync} = require('node:fs');
const {join} = require('node:path');
const vm = require('node:vm');
const read = file => readFileSync(join(__dirname, '..', file), 'utf8');
const source = read('script.js');
function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end,a);
  assert.ok(a >= 0 && b > a);
  return source.slice(a,b);
}

function fixture(points, progress = 0) {
  const monster = {level:99, statTraining:{speed:points}, statPractice:{speed:progress, hp:1}};
  const c = vm.createContext({
    window:{}, collection:[monster], collectionWritable:true, statCrystalKeys:['speed'],
    trainingStatNames:{speed:'Speed'}, monsterBusy:m=>m.busy,
    progressionMonster(){}, renderCollection(){}, writes:0,
    saveCollection(rows){c.writes++;return !c.fail && rows[0] !== monster;}
  });
  vm.runInContext(read('training-centre.js') +
    section('function trainingAllocation(', 'function monsterStats(') +
    section('function statPracticeRequired(', 'function applyStatUpgrade('),c);
  const centre = c.window.ScanbornTraining;
  function run(score,ms=10000,replay=false) {
    const points = monster.statTraining.speed;
    const tier = centre.tierFor(points);
    const result = centre.evaluate(monster,'speed',tier,[0,1,2,3,4].map(i=>i<score),ms);
    return c.completeStatPractice(monster,'speed',points,tier,replay,result,ms);
  }
  return {c,monster,centre,run};
}

// Render the real records panel and capture the challenge opened by each button.
// The timed rounds are covered by training-drills-browser.cjs.
function renderReplays({c,monster,centre}) {
  const buttons=[];
  function element(tag) {
    const node={
      dataset:{}, append(){}, after(){}, replaceChildren(){}, addEventListener(){},
      setAttribute(name,value){this[name]=value;}
    };
    if(tag==='button')buttons.push(node);
    return node;
  }
  monster.barcode='fixture';
  Object.assign(c,{
    document:{createElement:element,getElementById:element},currentSection:'trainingSection',
    trainingMonsterCode:monster.barcode,activeMonsters:()=>[monster],standardTypes:[],
    createArtwork:element,createProgressBar:element,xpProgressSummary:()=>'',masteryRanks:[],
    masteryRank:()=>({name:''}),availableEssenceChoices:()=>[],planNextLevelEssence(){},recommendEssence(){},
    monsterStats:()=>({}),individualPotential:()=>0,inventory:{},inventoryWritable:true,
    itemCatalog:Object.fromEntries(Object.keys(c.trainingAllocation(monster)).map(k=>['stat_'+k,{name:k}]))
  });
  c.window.ScanbornTrainingDrills={};
  c.window.ScanbornTraining={...centre,open(challenge){c.challenge=challenge;}};
  vm.runInContext(section('function startStatChallenge(', 'function monsterQuestTasks('),c);
  c.renderTrainingCentre();
  return buttons.filter(b=>b['aria-label']?.startsWith('Replay Gate Rush'));
}

for(const points of [3,6,9])test('point 30 unlocks record-only Speed +'+points+'% without farming credits',()=>{
  const f=fixture(points-1);
  const {c,monster,centre,run}=f;
  const tier=centre.tierFor(points);
  Object.assign(monster.statTraining,{hp:10,attack:10,defence:10-points});
  monster.statPractice.speed=c.statPracticeRequired(points-1)-2;
  assert.equal(run(5).canRetry,false);
  assert.equal(Object.values(monster.statTraining).reduce((a,b)=>a+b,0),30);
  assert.equal(monster.statTraining.speed,points);
  assert.equal(monster.statPractice.speed,1);
  assert.equal(monster.trainingBests.speed[tier],undefined);
  assert.equal(run(5),null);
  const buttons=renderReplays(f);
  assert.equal(buttons.length,tier+1,'All unlocked tiers, including the new one');
  const training={...monster.statTraining},practice={...monster.statPractice};
  buttons[tier].onclick();
  assert.equal(c.challenge.tier,tier);
  assert.equal(c.challenge.replay,true);
  const perfect=centre.evaluate(monster,'speed',tier,[true,true,true,true,true],7500);
  assert.equal(c.challenge.settle(perfect,7500).canRetry,true);
  assert.equal(monster.trainingBests.speed[tier].ms,7500);
  assert.equal(monster.trainingBests.speed[tier-1].ms,10000);
  assert.deepEqual({...monster.statTraining},training);
  assert.deepEqual({...monster.statPractice},practice);
  assert.equal(c.writes,2);
});

test('level cap allows new records but busy monsters and locked storage block replays',()=>{
  const f=fixture(2);
  const {c,monster,run}=f;
  monster.level=9;
  assert.equal(run(5).canRetry,false);
  const replays=renderReplays(f);
  assert.equal(replays.length,2);
  assert.equal(replays[1].disabled,false);
  monster.level=12;
  assert.equal(renderReplays(f).length,1,'Training is now available for the new tier');
  monster.level=9;
  for(const [busy,writable] of [[true,true],[false,false]]){
    monster.busy=busy;
    c.collectionWritable=writable;
    const locked=renderReplays(f);
    assert.equal(locked.length,2);
    assert.ok(locked.every(button=>button.disabled));
    replays[1].onclick();
    assert.equal(c.challenge,undefined,'A stale replay cannot start');
    assert.equal(run(5,5000,true),null);
  }
  assert.equal(c.writes,1);
});

test('five-round pass scores, medals and credit thresholds across all stat bonuses',()=>{
  for (let points=0;points<10;points++) {
    const tier=Math.floor(points/3);
    const {c,centre,monster}=fixture(points);
    assert.equal(centre.tierFor(points),tier);
    assert.equal(c.statPracticeRequired(points),[3,5,8,12][tier]);
    for (let score=0;score<=5;score++) {
      const result=centre.evaluate(monster,'speed',tier,[0,1,2,3,4].map(i=>i<score),8000);
      const pass=score >= (tier<2 ? 3 : 4);
      assert.equal(result.credits,score===5 ? 3 : pass ? 2 : 0);
      assert.equal(result.passed,pass);
      assert.equal(Boolean(result.award),pass);
    }
    assert.equal(centre.recordLabel(monster,'speed',tier),'No personal best yet');
  }
});

test('surplus stays with the stat, only one point per win and no progress lost on a miss',()=>{
  const {monster,run}=fixture(5,13);
  run(3);
  assert.equal(monster.statTraining.speed,6);
  assert.equal(monster.statPractice.speed,10);
  assert.equal(monster.statPractice.hp,1);
  run(3);
  assert.equal(monster.statPractice.speed,10);
  assert.equal(monster.statTraining.speed,6);
  run(4);
  assert.equal(monster.statPractice.speed,4);
  assert.equal(monster.statTraining.speed,7);
});

test('perfect Master records keep the best time, even after the stat caps',()=>{
  const {monster,run,centre}=fixture(9,9);
  assert.equal(run(5).canRetry,false);
  assert.equal(monster.statTraining.speed,10);
  assert.equal(run(5),null);
  run(5,7500,true);
  run(5,8500,true);
  run(4,5000,true);
  assert.equal(monster.trainingBests.speed[3].ms,7500);
  assert.match(centre.recordLabel(monster,'speed',3),/Gold.*5\/5.*7.50/);
  assert.equal(monster.statPractice.speed,0);
  assert.equal(monster.statTraining.speed,10);
});

test('a failed save, busy monster or exceeded allowance cannot partly apply a set',()=>{
  const {c,monster,run}=fixture(0,1);
  const original=JSON.stringify(monster);
  c.fail=true;
  assert.equal(run(5),null);
  assert.equal(c.writes,1);
  assert.equal(JSON.stringify(monster),original);
  c.fail=false;
  monster.busy=true;
  assert.equal(run(5),null);
  monster.busy=false;
  monster.level=2;
  assert.equal(run(5),null);
  monster.level=100;
  Object.assign(monster.statTraining,{hp:10,attack:10,defence:10});
  assert.equal(run(5),null);
  assert.equal(c.writes,1);
});
