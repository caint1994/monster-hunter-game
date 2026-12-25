import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const chapters=['genesis','reef-and-hollow','storm-and-ice','wind-and-iron','glassfen','roads',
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
  const chartHost={details:()=>({starterClaimed:true}),read:()=>null,write:s=>writes.push(JSON.parse(s)),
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

test('all route challenges use their advertised squad and open the correct path once',()=>{
  const {run,settle}=world();
  run("scene='trail';progress.roads.won=[]");
  const trainers=run('routeTrainers');
  assert.equal(trainers.length,15);
  trainers.forEach(({name,team},i)=>{
    const id='route:'+i;
    assert.equal(plan(id).trainer,name);
    assert.deepEqual([...plan(id).names],[...team]);
    run("progress.roads.active="+i+";openPanel('rivalIntro',{i:"+i+"});challengeRoad("+i+")");
    assert.equal(run("modal.type"),'roadBattle');
    const save=settle(id);
    assert.equal(save.roads.won.length,i+1);
    assert.equal(save.roads.won.at(-1),i);
    assert.equal(run('modal.type'),'routeClear');
  });
});

test('every wild battle records a field note, including rematches across regions',()=>{
  const {run,settle}=world();
  run('progress.sightings=[]');
  const seen=new Set();
  for(const area of ['coast','ember','wood','spire','pass','reach','iron','fen']){
    const herd=run("scene='"+area+"';wanderers()");
    for(const {kind} of herd){
      const id='wild:'+kind;
      assert.equal(plan(id).names[0],kind);
      run("openPanel('wild',{kind:'"+kind+"'});startBattle(modal.kind)");
      settle(id,{checkpoint:!seen.has(kind)});
      seen.add(kind);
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
