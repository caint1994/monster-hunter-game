import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const chapters=['genesis','reef-and-hollow','storm-and-ice','wind-and-iron','glassfen','roads','pier',
  'dusk-and-starfall','undersea-and-emberdeep','wellspring','awakening','world','rivals','duels'];
const scripts=chapters.map(name=>[name,new vm.Script(source('chart/'+name+'.js'),{filename:name+'.js'})]);

// Check the parent allowlist against the real route previews and story data.
// This catches an added species or a changed seeded team on either side.
const parent=source('script.js');
const plan=vm.runInNewContext(
  parent.match(/const rivalTrainerNames\s*=\s*\[[^\]]*\];/)[0]+
  parent.slice(parent.indexOf('function storyOpponentPlan('),parent.indexOf('function startStoryBattle('))+
  '\nstoryOpponentPlan',{PUBLIC_BETA_CONTENT_LIMITS:false});

function world(){
  const requests=[],writes=[];
  const request=practice=>(id,finish)=>{
    requests.push({id,finish,practice});
    chartHost.paused=true;
    return true;
  };
  const chartHost={plan,details:()=>({starterClaimed:true}),read:()=>null,write:s=>writes.push(JSON.parse(s)),
    battle:request(false),practice:request(true),paused:false};
  const element=()=>({getContext:()=>({})});
  const ctx=vm.createContext({chartHost,chartBeta:false,document:{createElement:element,getElementById:element},
    window:{},matchMedia:()=>({matches:true}),performance:{now:()=>42000},draw(){}});
  const run=code=>vm.runInContext(code,ctx);
  for(const [name,script] of scripts){
    // Stop canvas painting and pathfinding, keeping quest and checkpoint code.
    if(name==='world')run('buildTown=()=>({})');
    script.runInContext(ctx);
  }
  run('go=()=>closePanel();progress=previewCheckpoint();progress.dusk=newDusk();progress.star=newStar();progress.deep=newDeep();now=200');
  function settle(id,{won=true,practice=false,checkpoint=won&&!practice}={}){
    assert.equal(requests.length,1,id);
    const battle=requests.shift();
    assert.equal(battle.id,id);
    assert.equal(battle.practice,practice);
    const before=writes.length;
    battle.finish(won);
    battle.finish(!won);
    assert.equal(writes.length,before+Number(checkpoint),id+' checkpoint count');
    chartHost.paused=false;
    run('resumeArenaScene()');
    return writes.at(-1);
  }
  return {run,chartHost,settle,requests,writes};
}

test('all 90 rival battles use the advertised squads and open each road only on the final win',()=>{
  const {run,settle}=world();
  run("scene='trail';progress.roads=newRoads()");
  let fights=0;
  for(let i=0;i<15;i++){
    const count=run('rivalCount('+i+')');
    assert.equal(count,2+Math.round(i*8/14));
    if(i)assert.ok(run('roadWidth('+i+')>roadWidth('+(i-1)+')'));
    run('progress.roads.active='+i);
    const names=new Set();
    for(let n=0;n<count;n++){
      if(i===0&&n===1){
        run("meetRoad(pier.people().find(o=>o.kind==='pierVolt'));pier.engage()");
        assert.equal(settle('pier:voltrix').roads.pier.power,true);
      }
      const id='route:'+i+(n?':'+n:'');
      const trainer=run('routeTrainer('+i+','+n+')');
      assert.equal(plan(id).trainer,trainer.name);
      assert.deepEqual([...plan(id).names],[...trainer.team]);
      names.add(trainer.name);
      run('meetRoad(roadRivals()['+n+']);challengeRoad('+i+')');
      assert.equal(run('modal.type'),'roadBattle');
      const save=settle(id);
      assert.equal(save.roads.won.length,i+Number(n===count-1));
      assert.equal(save.roads.beaten[i],n+1);
      assert.equal(run('modal.type'),'routeClear');
      assert.equal(run('restoreRoads(progress).won.length'),save.roads.won.length);
      if(n<count-1)assert.equal(run('restoreRoads(progress).beaten['+i+']'),n+1);
      fights++;
    }
    assert.equal(names.size,count);
    assert.equal(plan('route:'+i+':'+count),null);
  }
  assert.equal(fights,90);
});

test('old roads stay cleared and losses or rematches cannot skip a rival',()=>{
  const {run,settle}=world();
  run("scene='trail';progress.roads=restoreRoads({stage:4,roads:{won:[0,1],active:2}})");
  assert.equal(run('roadWins(1)'),3);
  run('meetRoad(roadRivals()[0]);challengeRoad(2)');
  settle('route:2',{won:false});
  assert.equal(run('roadWins(2)'),0);
  run('meetRoad(roadRivals()[0]);challengeRoad(2)');
  settle('route:2');
  run('meetRoad(roadRivals()[0]);challengeRoad(2)');
  settle('route:2',{checkpoint:false});
  assert.equal(run('roadWins(2)'),1);
});

test('winning removes each wild fighter and retains its field note',()=>{
  const {run,settle}=world();
  run('progress.sightings=[];progress.field=fieldRecords()');
  const seen=new Set();
  for(const area of ['coast','ember','wood','spire','pass','reach','iron','fen']){
    const herd=run("scene='"+area+"';wanderers()");
    for(const {kind} of herd){
      const id='wild:'+kind;
      assert.equal(plan(id).names[0],kind);
      run("openPanel('wild',{kind:'"+kind+"'});startBattle(modal.kind)");
      settle(id,{checkpoint:!seen.has(kind)});
      seen.add(kind);
      assert.equal(run('wanderers().some(o=>o.kind===modal.kind)'),false);
      assert.equal(run('modal.type'),'bond');
      assert.deepEqual([...run('progress.sightings')],[...seen]);
    }
  }
  assert.equal(seen.size,16);
});

test('all chapter 3–10 duels preserve their original quest flags',()=>{
  const {run,settle}=world();
  const flags={rivenReef:'wins',nella:'wins',sovereign:'crest',tyrant:'fire.won',ranger:'wood.spar',
    oak:'wood.victory',sparSky:'storm.race',raptor:'storm.won',snowSpar:'ice.spar',titan:'ice.won',
    windSpar:'wind.spar',tempest:'wind.won',ironSpar:'iron.spar',archon:'iron.won',
    fenSpar:'fen.spar',scorpionyx:'fen.won'};
  run("scene='reef';progress.wins=[]");
  const rivals=run('rivals');
  for(const [key,{opponent}] of Object.entries(rivals)){
    const id='duel:'+key,flag=flags[key];
    assert.equal(plan(id).names[0],opponent);
    if(flag!=='wins')run('progress.'+flag+'=false');
    run("closePanel();lineup('"+key+"')");
    const save=settle(id);
    if(flag==='wins')assert.ok(save.wins.includes(key));
    else assert.equal(flag.split('.').reduce((o,k)=>o[k],save),true,key);
  }
});

test('Riven and the last six guardians checkpoint before return and keep their dialogue or cutscene',async()=>{
  const {run,settle}=world();
  run("scene='arena';progress.stage=1;practiceWithRiven()");
  assert.equal(plan('riven').names[0],'Emberfang');
  assert.equal(settle('riven').stage,2);
  assert.equal(run('modal.who'),'riven');
  run('progress.stage=4;progress.kiln.rung=true;progress.origin.bridge=true;progress.finale.open=true');
  for(const [id,scene,species,next] of [
    ['dusk','beacon','Riptalon','dialogue'],['star','orrery','Prismwing','echo'],
    ['deep','archive','Abyssalord','resonance'],['kiln','crucible','Lavabastion','dialogue'],
    ['origin','sourcehall','Solmystra','dialogue'],['finale','skyvault','Krakenor','dialogue']
  ]){
    assert.equal(plan(id).names[0],species);
    await run("now=200;scene='"+scene+"';openPanel('trainingBattle',{"+id+":true});beginTrainingBattle()");
    assert.equal(settle(id)[id].won,true);
    assert.equal(run('modal.type'),next);
    if(next!=='dialogue')assert.equal(run('modal.started'),42000);
  }
});

test('failed launch, loss and stale callbacks cannot strand or advance the player',()=>{
  const {run,chartHost,settle,requests,writes}=world();
  run("scene='arena';progress.stage=1;practiceWithRiven()");
  settle('riven',{won:false});
  assert.equal(run('modal'),null);
  assert.equal(run('progress.stage'),1);
  run('practiceWithRiven();closePanel()');
  requests.pop().finish(true);
  chartHost.paused=false;
  chartHost.battle=()=>false;
  run('practiceWithRiven()');
  assert.equal(run('modal'),null);
  assert.match(run('notice'),/squad/);
  assert.equal(writes.length,0);
});

test('chapter previews request practice only, even when the host lacks practice support',()=>{
  const {run,settle,requests,writes,chartHost}=world();
  run("previewMode=true;scene='trail';progress.roads.active=9;openPanel('rivalIntro',{i:9});challengeRoad(9)");
  settle('route:9',{practice:true});
  assert.equal(run('modal.type'),'routeClear');
  assert.equal(writes.length,0);
  delete chartHost.practice;
  run("scene='coast';startBattle('Gustrel')");
  assert.equal(run('modal.type'),'battle');
  assert.equal(requests.length,0);
});

test('the blackout persists on loss, clears once on victory and stays independent of Nori',()=>{
  const {run,requests,settle}=world();
  run("scene='trail';progress.roads=restoreRoads({stage:4,roads:{active:0,beaten:[1]}})");
  assert.equal(run('roadGoal().target'),'pierVolt');
  assert.equal(run('nextGate()'),34);
  run("openPanel('rivalIntro',{i:0,n:1});challengeRoad(0)");
  assert.equal(requests.length,0);
  const fight=kind=>run("meetRoad(pier.people().find(o=>o.kind==='"+kind+"'));pier.engage()");
  fight('pierAngler');
  settle('pier:angler',{won:false});
  assert.equal(run('progress.roads.pier.angler'),false);
  fight('pierAngler');
  assert.equal(settle('pier:angler').roads.pier.angler,true);
  assert.equal(run('roadWins(0)'),1);
  assert.equal(run('roadGoal().target'),'pierVolt');
  fight('pierVolt');
  settle('pier:voltrix',{won:false});
  assert.equal(run('progress.roads.pier.power'),false);
  assert.equal(run('nextGate()'),34);
  fight('pierVolt');
  const save=settle('pier:voltrix');
  assert.equal(save.roads.pier.power,true);
  assert.equal(run('modal.type'),'pierClear');
  run('progress.roads=restoreRoads(progress)');
  assert.equal(run('pier.people().some(o=>o.kind==="pierVolt")'),false);
  assert.equal(run('roadGoal().target'),'roadRival1');
  assert.equal(run('nextGate()'),49);
  run("openPanel('pierAlert');pier.engage()");
  assert.equal(requests.length,0);
  fight('pierAngler');
  assert.equal(settle('pier:angler').roads.won.length,0);
});

test('legacy crossings stay open, pier finds are unique, and a rejected heal costs no kit',()=>{
  const {run,chartHost,writes}=world();
  run("scene='trail';progress.roads=restoreRoads({stage:4,roads:{won:[0],active:0}})");
  assert.equal(run('nextGate()'),Infinity);
  assert.equal(run('progress.roads.pier.power'),true);
  run("const chest=pier.objects().find(o=>o.kind==='pierChest0');meetRoad(chest);meetRoad(chest)");
  assert.equal(writes.length,1);
  assert.deepEqual(writes[0].roads.pier.found,[0]);
  chartHost.party=action=>action?null:{order:['A'],roster:[{code:'A',hp:0,max:70}]};
  run('pier.useKit()');
  assert.equal(run('progress.roads.pier.used'),0);
  const sanitize=code=>JSON.parse(run('JSON.stringify(restoreRoads({stage:4,roads:'+code+'}).pier)'));
  assert.deepEqual(sanitize('{active:0,pier:{found:[0,0,3,-1,9],used:12,angler:true,power:true}}'),
    {found:[0],used:1,angler:false,power:false});
  assert.deepEqual(sanitize('{active:0,beaten:[1],pier:{found:[1,0,3,2],used:-1}}'),
    {found:[0,1],used:0,angler:false,power:false});
});
