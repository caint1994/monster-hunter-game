import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const chapters=['guide-story','tide-companion','genesis','reef-and-hollow','storm-and-ice','wind-and-iron','glassfen','roads','pier','steps','cut','fernway','copper','aurora','cloudwalk','foundry-run','lantern-marsh','beacon-strait','mirror-shoals','pearl-trench','cinderfall-rift','moonpetal-way','dawn-ascent','fen-heart','iron-rail','moonwake','moon-scenes','emberfall','hollow','spire','frostlock','skyreach',
  'last-ferry','sky-below','dusk-and-starfall','quiet-minute','first-bell','undersea-and-emberdeep','spring-letters','wellspring','last-knock','awakening','world','rivals','duels'];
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
  // The canvas harness has no iframe. Leave the puzzle pending until the
  // test explicitly finishes it, just like returning to the chart in play.

  let pending;
  const puzzles=section=>{
   const completed=new Set();
   return {
    done:index=>completed.has(index),
    practice(index){
      run("openPanel('harbour',{practice:"+index+"})")
    },
    open(index,onSolved){
      assert.equal(pending,undefined);
      run("openPanel('harbour')");
      pending={section,index,onSolved,completed};
    }
   }
  };
  const harbourPuzzles=puzzles('harbour'),reefPuzzles=puzzles('reef'),emberPuzzles=puzzles('ember'),forestPuzzles=puzzles('forest'),voltagePuzzles=puzzles('voltage'),ghostPuzzles=puzzles('ghost'),flightPuzzles=puzzles('wings'),forgePuzzles=puzzles('forge'),lotusPuzzles=puzzles('lotus'),beaconPuzzles=puzzles('beacon'),starlightPuzzles=puzzles('starlight'),pearlPuzzles=puzzles('pearl'),chimePuzzles=puzzles('chime'),petalPuzzles=puzzles('petal'),dawnPuzzles=puzzles('dawn');
  function back(){
    assert.equal(run('modal?.type'),'harbour');
    pending=undefined;
    run('closePanel()');
  }
  function solve(index,section='harbour'){
    assert.equal(requests.length,0,'Battle started before solving puzzle '+index);
    assert.equal(pending?.index,index);
    assert.equal(pending.section,section);
    const {onSolved,completed}=pending;
    completed.add(index);
    back();
    onSolved();
    if(['ember','forest','voltage','ghost','wings','forge','lotus','beacon','starlight','pearl','chime','petal','dawn'].includes(section))run('remember(true)');
  }
  const request=practice=>(id,finish)=>{
    requests.push({id,finish,practice});
    chartHost.paused=true;
    return true;
  };
  const chartHost={plan,details:()=>({starterClaimed:true}),read:()=>null,write:s=>writes.push(JSON.parse(s)),
    battle:request(false),practice:request(true),paused:false};
  const element=()=>({getContext:()=>({})});
  const ctx=vm.createContext({chartHost,harbourPuzzles,reefPuzzles,emberPuzzles,forestPuzzles,voltagePuzzles,ghostPuzzles,flightPuzzles,forgePuzzles,lotusPuzzles,beaconPuzzles,starlightPuzzles,pearlPuzzles,chimePuzzles,petalPuzzles,dawnPuzzles,chartBeta:false,document:{createElement:element,getElementById:element},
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
  return {run,chartHost,settle,requests,writes,solve,back};
}

test('chapters 2–8 address the current travelling partner and keep wild Tide in the signal story',()=>{
  const {run,requests,writes}=world();
  run(`let companion='Radiant Pangavolt';
    const towns={partnerLabel:()=>companion};
    progress=fresh();progress.stage=4;progress.lead='Tideclaw';
    progress.rang=progress.shell=true;progress.storm.reply='lyra'`);
  for(const [area,who,action] of [
    ['cove','fisher','Sail to Moonwake Reef'],['reef','rivenReef','Start battle'],
    ['ember','cinder','I’m ready'],['wood','terra','Follow the tracks'],
    ['spire','juno','Study a Thunder signal'],['pass','eira','Find the basin lift'],
    ['reach','sora','Find the letter']
  ]){
    const d=run(`closePanel();scene='${area}';interact({kind:'${who}',type:'person'});modal`);
    assert.equal(d.who,who);
    assert.equal(d.action,action);
    assert.match(d.lines.join(' '),/Radiant Pangavolt/,area);
    if(who==='eira')assert.match(d.lines[0],/Tide.s call/);
    else assert.doesNotMatch(d.lines.join(' '),/Tideclaw/,area)
  }
  run(`closePanel();companion='Emberfang';scene='trail';progress.roads.active=4;
    copper.meet(copper.people().find(o=>o.kind==='copperStation'))`);
  assert.match(run('modal.lines[0]'),/Guard.*Emberfang/);
  assert.doesNotMatch(run('modal.lines[0]'),/Fin Snap|Tideclaw/);
  assert.equal(run('progress.lead'),'Tideclaw');
  assert.equal(requests.length+writes.length,0);
});

test('all 90 rival battles use the advertised squads and open each road only on the final win',()=>{
  const {run,settle,solve}=world();
  run("scene='trail';world={post:{x:12,y:24}};progress.roads=newRoads()");
  let fights=0;
  for(let i=0;i<15;i++){
    const count=run('rivalCount('+i+')');
    assert.equal(count,2+Math.round(i*8/14));
    // Keep each road width explicit so expansion work cannot resize neighbouring routes.
    assert.equal(run('roadWidth('+i+')'),[63,96,97,98,99,120,128,144,160,176,192,216,240,256,304][i]);
    run('progress.roads.active='+i);
    const names=new Set();
    for(let n=0;n<count;n++){
      if(i===0&&n===1){
        run("meetRoad(pier.people().find(o=>o.kind==='pierVolt'))");
        solve(2);
        run('pier.engage()');
        assert.equal(settle('pier:voltrix').roads.pier.power,true);
      }
      if(i===1&&n===2){
        run("meetRoad(steps.people().find(o=>o.kind==='stepsBeast'))");
        solve(2,'reef');
        run('steps.engage()');
        assert.equal(settle('steps:coralith').roads.steps.clear,true);
      }
      if(i===2&&n===2){
        run("meetRoad(objectFor('cutMina'));meetRoad(objectFor('cutTag'))");
        solve(1,'ember');
        run("meetRoad(objectFor('cutBeast'));cut.engage()");
        assert.equal(settle('cut:blazetail').roads.cut.clear,true);
      }
      if(i===3&&n===3){
        run("meetRoad(objectFor('fernGuide'));meetRoad(objectFor('fernTag'))");
        solve(3,'forest');
        run("meetRoad(objectFor('fernBeast'));fern.engage()");
        assert.equal(settle('fern:briarhorn').roads.fern.clear,true);
      }
      if(i===4&&n===3){
        run("meetRoad(objectFor('copperEngineer'));meetRoad(objectFor('copperTag'))");
        solve(3,'voltage');
        run("meetRoad(objectFor('copperBeast'));copper.engage()");
        assert.equal(settle('copper:ferravex').roads.copper.clear,true);
      }
      if(i===5)run('progress.roads.aurora.step='+[1,4,5,6,9][n]);
      if(i===8)run('progress.roads.marsh.step='+[1,2,4,5,6,7,8][n]+(n===6?";progress.roads.marsh.glow='blue'":''));
      if(i===10)run('progress.roads.shoals.step='+(n+1));
      if(i===11)run('progress.roads.trench.step='+(n+1));
      if(i===12)run('progress.roads.rift.step='+(n+1));
      if(i===13)run('progress.roads.petal.step='+(n+1));
      if(i===14)run('progress.roads.dawn.step='+(n+1));
      if(i===9)run('progress.roads.strait.step='+[1,2,4,5,6,7,9][n]+(n===6?";progress.roads.strait.beam='blue'":''));
      if(i===7)run('progress.roads.foundry.step='+[1,2,4,5,7,8][n]);
      if(i===6)run('progress.roads.cloud.step='+[1,3,4,6,8][n]);
      const id='route:'+i+(n?':'+n:'');
      const trainer=run('routeTrainer('+i+','+n+')');
      assert.equal(plan(id).trainer,trainer.name);
      assert.deepEqual([...plan(id).names],[...trainer.team]);
      names.add(trainer.name);
      run('meetRoad(roadRivals()['+n+'])');
      if(i===0&&n===1)solve(3);
      run('challengeRoad('+i+')');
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
  run('progress.stage=4;progress.star.projected=true;progress.deep.seals=["west","east"];progress.kiln.rung=true;progress.kiln.echoes=["west","east"];progress.origin.bridge=true;progress.finale.open=true');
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
  run("previewMode=true;scene='trail';progress.roads.active=9;progress.roads.strait={...newStrait(),step:1};openPanel('rivalIntro',{i:9});challengeRoad(9)");
  settle('route:9',{practice:true});
  assert.equal(run('modal.type'),'routeClear');
  assert.equal(writes.length,0);
  delete chartHost.practice;
  run("scene='coast';startBattle('Gustrel')");
  assert.equal(run('modal.type'),'battle');
  assert.equal(requests.length,0);
});

test('the blackout persists on loss, clears once on victory and stays independent of Nori',()=>{
  const {run,requests,settle,solve}=world();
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
  run("openPanel('pierAlert');pier.engage()");
  assert.equal(requests.length,0,'Cannot skip the crate puzzle');
  run("meetRoad(pier.people().find(o=>o.kind==='pierVolt'))");
  solve(2);
  run('pier.engage()');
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
  run("openPanel('rivalIntro',{i:0,n:1});challengeRoad(0)");
  assert.equal(requests.length,0,'Cannot skip the dock puzzle');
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

test('Coral Steps side battles use distinct squads and never count as crossing victories',()=>{
  const {run,settle,solve}=world();
  for(const [id,trainer,team] of [
    ['steps:diver','Diver Oona',['Gustrel','Tideclaw','Mossback']],
    ['steps:surfer','Surfer Finnan',['Blazetail','Razorfinn','Voltrix']]
  ]){
    assert.equal(plan(id).trainer,trainer);
    assert.deepEqual([...plan(id).names],team);
    assert.equal(plan(id).maxLevel,21);
  }
  assert.equal(plan('steps:unknown'),null);
  run("scene='trail';progress.roads=restoreRoads({stage:4,roads:{won:[0],active:1,beaten:[2,1]}})");
  const fight=kind=>run("meetRoad(steps.people().find(o=>o.kind==='"+kind+"'));steps.engage()");
  fight('stepsDiver');
  settle('steps:diver',{won:false});
  assert.equal(run('progress.roads.steps.diver'),false);
  fight('stepsDiver');
  assert.equal(settle('steps:diver').roads.steps.diver,true);
  fight('stepsDiver');
  settle('steps:diver',{checkpoint:false});
  assert.equal(run('modal.again'),true);
  assert.equal(run('roadGoal().target'),'roadRival1');
  run('meetRoad(roadRivals()[1]);challengeRoad(1)');
  settle('route:1:1');
  assert.equal(run('roadGoal().target'),'stepsBeast');
  fight('stepsBeast');
  solve(2,'reef');
  run('steps.engage()');
  settle('steps:coralith');
  fight('stepsSurfer');
  const after=settle('steps:surfer').roads;
  assert.equal(run('modal.type'),'stepsWin');
  assert.equal(after.steps.diver,true);
  assert.equal(after.steps.surfer,true);
  assert.equal(after.beaten[1],2);
  assert.deepEqual(after.won,[0]);
  assert.equal(run('roadGoal().target'),'roadRival2');
});

test('Coralith locks the final rival until victory, persists on loss and stays gone after reload',()=>{
  const {run,requests,settle,solve}=world();
  run("scene='trail';progress.roads=restoreRoads({stage:4,roads:{won:[0],active:1,beaten:[2,2]}})");
  assert.equal(run('nextGate()'),66);
  assert.equal(run('roadGoal().target'),'stepsBeast');
  run("openPanel('stepsDuel',{key:'surfer'});steps.engage()");
  run("openPanel('rivalIntro',{i:1,n:2});challengeRoad(1)");
  assert.equal(requests.length,0);
  const fight=()=>run("meetRoad(steps.people().find(o=>o.kind==='stepsBeast'));steps.engage()");
  assert.deepEqual([...plan('steps:coralith').names],['Coralith']);
  assert.equal(plan('steps:coralith').maxLevel,21);
  fight();
  solve(2,'reef');
  assert.equal(run('modal.type'),'stepsAlert');
  run('steps.engage()');
  settle('steps:coralith',{won:false});
  assert.equal(run('progress.roads.steps.clear'),false);
  assert.equal(run('nextGate()'),66);
  fight();
  const save=settle('steps:coralith').roads;
  assert.equal(save.steps.clear,true);
  assert.equal(save.beaten[1],2);
  assert.deepEqual(save.won,[0]);
  assert.equal(run('modal.type'),'stepsClear');
  run('progress.roads=restoreRoads(progress)');
  assert.equal(run("steps.people().some(o=>o.kind==='stepsBeast')"),false);
  assert.equal(run('nextGate()'),82);
  assert.equal(run('roadGoal().target'),'roadRival2');
  run("openPanel('stepsAlert');steps.engage()");
  assert.equal(requests.length,0);
});

test('legacy crossings, discovery gates and one-use field kits survive Coral Steps reloads',()=>{
  const {run,chartHost,writes}=world();
  run("scene='trail';progress.roads=restoreRoads({stage:4,roads:{won:[0,1],active:1}})");
  assert.equal(run('nextGate()'),Infinity);
  assert.equal(run('progress.roads.steps.clear'),true);
  assert.equal(run("steps.people().some(o=>o.kind==='stepsBeast')"),false);
  run("const chest=steps.objects().find(o=>o.kind==='stepsChest0');meetRoad(chest);meetRoad(chest)");
  assert.equal(writes.length,1);
  assert.deepEqual(writes[0].roads.steps.found,[0]);
  chartHost.party=action=>action?null:{order:['A'],roster:[{code:'A',hp:0,max:70}]};
  run('steps.useKit()');
  assert.equal(run('progress.roads.steps.used'),0);
  chartHost.party=()=>({order:['A'],roster:[{code:'A',hp:70,max:70}]});
  run('steps.useKit()');
  assert.equal(run('progress.roads.steps.used'),0);
  let treatments=0;
  chartHost.party=action=>action==='centre'?++treatments:{order:['A'],roster:[{code:'A',hp:0,max:70}]};
  run('const towns={refreshAfterBattle(){}};steps.useKit();steps.useKit()');
  assert.equal(treatments,1);
  assert.equal(writes.at(-1).roads.steps.used,1);
  const restore=run('restoreRoads');
  for(const [wins,clear,count] of [[0,true,1],[1,true,3],[2,false,4],[2,true,5],[3,false,6]]){
    const steps={found:[0,1,2,3,4,5,0,-1,6],used:9,clear,diver:true,surfer:true,bells:[0,1,1,2]};
    const roads={won:wins===3?[0,1]:[0],active:1,beaten:[2,wins],steps};
    const saved=restore({stage:4,roads}).steps;
    assert.deepEqual([...saved.found],Array.from({length:count},(_,i)=>i));
    assert.equal(saved.used,count);
    assert.equal(saved.clear,count>=5);
    assert.equal(saved.diver,wins>=1);
    assert.equal(saved.surfer,count>=5);
    assert.deepEqual([...saved.bells],wins>=2?[0,1]:[]);
  }
});

test('Moonwake keeps legacy keys and crest across rising tides, and preserves subsequent chapters',()=>{
  const {chartHost,run}=world();
  const base={stage:4,area:'reef',sailed:true,forged:true,rang:true,shell:true,visited:true,
    sightings:['Gustrel','Coralith','Razorfinn'],field:{cleared:[0,1,2]},roads:{active:-1,won:[0,1,2]},
    wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,fire:{arrived:true}};
  function load(data){
    chartHost.read=()=>JSON.stringify(data);
    return run('progress=readProgress()');
  }
  assert.equal(load(base).moon.unlocked,true);
  assert.deepEqual([...load(base).reef.won],[2,3,4,5]);
  const oldShrine=load({...base,area:'shrine',advice:false,crest:false,message:false});
  assert.equal(oldShrine.reef.won.includes(5),true);
  assert.deepEqual([...oldShrine.reef.perfect],[]);
  const restored=load({...base,reef:{targets:false,won:[3,3,42],perfect:[1,2,2,100],boards:{1:'saved',2:'stale',6:'x'.repeat(4097)}}});
  assert.deepEqual(JSON.parse(JSON.stringify(restored.reef)),{won:[2,3,4,5],perfect:[2],boards:{1:'saved'},targets:false});
  const toggled=load({...base,low:false,moon:{unlocked:true,rescued:true,found:['moonCaveChest'],used:2}});
  assert.equal(toggled.message,true);
  assert.equal(toggled.fire.arrived,true);
  assert.equal(toggled.low,false);
  assert.equal(toggled.moon.rescued,true);
  assert.equal(toggled.moon.used,1);
  assert.equal(run("scene='reef';nextReef().target"),'upLift');
  const partial=load({...base,wins:['rivenReef'],moon:{unlocked:true,shards:[2],rivals:['aya','lux'],chest:true}});
  assert.equal(partial.low,false);
  assert.equal(partial.crest,false);
  assert.equal(partial.moon.chest,false);
  assert.equal(partial.moon.shards.length,0);
  assert.deepEqual([...partial.moon.rivals],['aya']);
});

test('Moonwake investigation and two keys are required to open the sluice on a new journey',()=>{
  const {run,solve}=world();
  run("place=id=>{scene=id};scene='reef';progress.advice=false;progress.field=fieldRecords();progress.moon=moonRecords();progress.wins=[];progress.low=false;progress.crest=false;progress.message=false");
  assert.equal(run('nextReef().target'),'rivenReef');
  assert.equal(run("progress.wins.push('rivenReef');nextReef().target"),'nella');
  assert.equal(run("progress.wins.push('nella');nextReef().target"),'moonMara');
  assert.equal(run("reefMeet({kind:'altar'});modal.type"),'dialogue');
  assert.equal(run("moon.meet(moon.walkers[1]);nextReef().target"),'moonLab');
  assert.equal(run("moon.inside({kind:'moonDoctor'});nextReef().target"),'moonLab');
  solve(3,'reef');
  assert.equal(run('nextReef().target'),'escapee');
  assert.equal(run("openSluice();moon.changeTide(true);progress.low"),false);
  assert.equal(run("progress.field.cleared.push(2);nextReef().target"),'altar');
  assert.equal(run("reefMeet({kind:'altar'});modal.type"),'harbour');
  assert.equal(run("moon.changeTide(true);progress.low"),false);
  solve(4,'reef');
  assert.equal(run("progress.low&&progress.moon.unlocked"),true);
  assert.equal(run("reefMeet({kind:'vault'});scene"),'reef');
  solve(5,'reef');
  assert.equal(run('scene'),'shrine');
  assert.equal(run("reefMeet({kind:'reefExit'});reefMeet({kind:'vault'});scene"),'shrine');
});

test('Moonwake four extra rivals settle once and the wardens guard their tablets',()=>{
  const {run,settle,solve}=world();
  run("scene='reef';progress.field=fieldRecords();progress.moon=moonRecords(null,true);progress.low=true");
  assert.equal(run("moon.meet(moon.items().find(o=>o.kind==='moonSeal0'));progress.moon.seals.length"),0);
  for(const [i,id] of ['aya','ivo','lux','sol'].entries()){
    const start=()=>run('closePanel();moon.meet(moon.rivals['+i+']);moon.fight(moon.rivals['+i+'])');
    start();settle('moon:'+id,{won:false,checkpoint:false});
    assert.equal(run('moon.victories()'),i+2);
    start();settle('moon:'+id);
    assert.equal(run('moon.victories()'),i+3);
  }
  assert.equal(run("moon.entry('champion').ready"),true);
  for(const n of [1,0,2])run("moon.meet(moon.items().find(o=>o.kind==='moonSeal"+n+"'))");
  assert.equal(run("moon.entry('ruins').ready"),false);
  assert.equal(run("moon.meet(moon.items().find(o=>o.kind==='moonVault'));moon.entry('ruins').ready"),false);
  solve(6,'reef');
  assert.equal(run("moon.entry('ruins').ready"),true);
  assert.equal(run("moon.items().some(o=>o.kind==='moonVault')"),false);
});

test('Cinder Cut investigations, rematches and escape victories respect the three crossing gates',()=>{
 const {run,settle,requests,solve}=world();
 run("scene='trail';world={post:{x:12,y:24}};progress.roads=restoreRoads({stage:4,roads:{active:2,won:[0,1],beaten:[2,3,1]}})");
 const meet=kind=>run("meetRoad(objectFor('"+kind+"'))");
 const fight=kind=>{meet(kind);run("cut.engage()")};
 const check=(gate,goal)=>assert.deepEqual([...run('[nextGate(),roadGoal().target]')],[gate,goal]);
 check(51,'roadRival1');
 fight('cutScout');fight('cutStoker');assert.equal(requests.length,0);
 fight('cutMiner');settle('cut:miner',{won:false});
 fight('cutMiner');settle('cut:miner');
 fight('cutMiner');settle('cut:miner',{checkpoint:false});
 check(51,'roadRival1');
 meet('roadRival1');run('challengeRoad(2)');settle('route:2:1');
 check(68,'cutMina');
 run("openPanel('rivalIntro',{i:2,n:2});challengeRoad(2);openPanel('cutCard',{page:'alert'});cut.engage()");
 assert.equal(requests.length,0);
 assert.equal(run("!!objectFor('cutBeast')"),false);
 meet('cutTag');check(68,'cutMina');
 meet('cutMina');run('progress.roads=restoreRoads(progress)');check(68,'cutTag');
 meet('cutTag');
 assert.equal(run("progress.roads.cut.trace===1&&!objectFor('cutBeast')"),true);
 solve(1,'ember');run('progress.roads=restoreRoads(progress)');check(68,'cutBeast');
 meet('cutTag');assert.equal(run('modal.page'),'tag');
 fight('cutStoker');settle('cut:stoker');check(68,'cutBeast');
 fight('cutBeast');settle('cut:blazetail',{won:false});check(68,'cutBeast');
 fight('cutBeast');const save=settle('cut:blazetail');
 assert.equal(save.roads.cut.clear,true);assert.deepEqual(save.roads.won,[0,1]);
 assert.equal(run('modal.type'),'cutClear');
 run('progress.roads=restoreRoads(progress)');check(83,'roadRival2');
 assert.equal(run("!!objectFor('cutBeast')||!!objectFor('cutTag')"),false);
 fight('cutScout');settle('cut:scout');check(83,'roadRival2');
 meet('roadRival2');run('challengeRoad(2)');settle('route:2:2');
 check(Infinity,'eastRoad');
 assert.equal(run('progress.roads.cut.miner&&progress.roads.cut.stoker&&progress.roads.cut.scout'),true)
});

test('Cut mineral kits and rail pass survive reload, reject repeats and respect accessible stops',()=>{
 const {run,writes,chartHost,solve}=world();
 run("scene='trail';world={post:{x:12,y:24}};progress.roads=restoreRoads({stage:4,roads:{active:2,won:[0,1,2],back:true}})");
 assert.equal(run('roadGoal().target'),'westRoad');
 assert.equal(run('progress.roads.cut.clear'),true);
 run("let ore=objectFor('cutOre0');meetRoad(ore);meetRoad(ore);meetRoad(objectFor('cutVault'))");
 assert.equal(writes.length,1);assert.equal(run('cut.kits()'),1);
 assert.equal(run('progress.roads.cut.vault'),false);
 chartHost.party=action=>action?false:{order:['A'],roster:[{code:'A',hp:2,max:50}]};
 run('cut.heal()');assert.equal(run('cut.kits()'),1);
 let healed=0;
 chartHost.party=action=>action==='centre'?++healed:{order:['A'],roster:[{code:'A',hp:2,max:50}]};
 run('const towns={refreshAfterBattle(){}};cut.heal();cut.heal()');
 assert.equal(healed,1);
 run("meetRoad(objectFor('cutWest'))");
 assert.equal(run('progress.roads.cut.levers.length'),0);
 solve(0,'ember');
 run("meetRoad(objectFor('cutWest'));meetRoad(objectFor('cutVault'))");
 assert.equal(run('progress.roads.cut.vault'),false);
 run("meetRoad(objectFor('cutEast'))");
 solve(2,'ember');
 assert.deepEqual([...run('progress.roads.cut.levers')],[0,1]);
 run("meetRoad(objectFor('cutVault'))");
 assert.equal(run('progress.roads.cut.vault'),false);
 solve(3,'ember');
 run("meetRoad(objectFor('cutVault'));progress.roads=restoreRoads(progress)");
 assert.equal(run('progress.roads.cut.vault'),true);
 assert.equal(run('cut.kits()'),0);
 assert.equal(writes.length,5);
 const restore=run('restoreRoads');
 for(const [wins,clear,count] of [[0,true,1],[1,true,4],[2,false,5],[2,true,6],[3,false,7]]){
  const cut={found:[-1,0,1,2,3,4,5,6,6,7],used:100,trace:2,clear,miner:true,stoker:true,scout:true,levers:[1,0,1,5],vault:true};
  const roads={won:wins===3?[0,1,2]:[0,1],active:2,beaten:[2,3,wins],cut};
  const p=restore({stage:4,roads}).cut;
  assert.equal(p.found.length,count);assert.equal(p.used,count);
  assert.equal(p.vault,wins>=2);assert.equal(p.miner,wins>=1);assert.equal(p.stoker,wins>=2);
  assert.equal(p.scout,count>=6);assert.equal(p.clear,count>=6)
 }
});

test('crater rematches, losses and duplicate results cannot add rival records or advance the crown',()=>{
  const {run,settle,requests}=world();
  run("scene='ember';progress.fire={...newExpedition(),arrived:true,gloves:true};fall.init()");
  const won=[];
  for(const id of ['nix','orin','mae','holt','iris']){
    if(id==='holt')run("scene='mine'");
    const start="fall.meet(fall.people().find(a=>a.id==='"+id+"'));fall.challenge()";
    run(start);
    assert.equal(requests[0].id,'fall:'+id);
    settle('fall:'+id,{won:false});
    assert.equal(run('progress.fire.fall.rivals.length'),won.length);
    run(start);
    const save=settle('fall:'+id);
    won.push(id);
    assert.deepEqual(save.fire.fall.rivals,won);
    assert.equal(save.fire.won||save.fire.crown,false);
    run(start);
    settle('fall:'+id,{checkpoint:false});
    assert.equal(run('progress.fire.fall.rivals.length'),won.length);
  }
});

test('the cart puzzle holds back Cragclaw until all brakes are set and cannot win the battle',()=>{
  const {run,solve}=world();
  run("scene='ember';progress.fire={...newExpedition(),arrived:true,gloves:true};progress.field=fieldRecords();fall.init()");
  assert.equal(run('objective().target'),'fallRook');
  run("fall.meet(objectFor('fallRook'));fall.meet(objectFor('fallBrake'))");
  assert.equal(run('progress.fire.fall.brake'),false);
  solve(4,'ember');
  assert.equal(run('modal.page'),'stop');
  assert.equal(run('progress.fire.fall.brake'),true);
  assert.equal(run('objective().target'),'escapee');
  assert.equal(run('fall.loose()'),true);
  run('progress.field.cleared.push(3)');
  assert.equal(run('fall.emergency()'),false);
  assert.equal(run('fall.items().some(o=>o.kind==="fallBrake")'),false);
});

test('fireglass caches stay unique and healing spends a kit only when the party is restored',()=>{
  const {run,chartHost,solve}=world();
  run("scene='ember';progress.fire=newExpedition();progress.field=fieldRecords();fall.init()");
  run("fall.meet(objectFor('fallLumi'))");
  assert.equal(run('modal.type'),'dialogue');
  run("for(const o of fall.items().filter(a=>a.n<3)){fall.meet(o);fall.meet(o)}fall.meet(objectFor('fallLumi'))");
  assert.equal(run('progress.fire.fall.lens'),false);
  solve(5,'ember');
  assert.equal(run('modal.page'),'lens');
  assert.equal(run('progress.fire.fall.lens'),true);
  assert.equal(run('progress.fire.fall.found.length'),3);
  const team={order:['A'],roster:[{code:'A',hp:50,max:50}]};
  let heals=0,online=false;
  chartHost.party=op=>op==='centre'?(online&&++heals):team;
  run('towns={refreshAfterBattle(){}};fall.heal()');
  team.roster[0].hp=1;
  run('fall.heal()');
  assert.equal(run('progress.fire.fall.used'),0);
  online=true;
  run('fall.heal()');
  assert.equal(heals,1);
  assert.equal(run('progress.fire.fall.used'),1);
  const invalid=run('fallRecord({found:[9,6,-1,3,2,2,77],used:40,lens:true,rivals:["iris","nix","nix","invented"],brake:true})');
  assert.deepEqual(JSON.parse(JSON.stringify(invalid)),{found:[2,3],used:2,lens:false,rivals:['nix'],brake:false,warned:false});
});

test('Fernway gates require the four main duels and rescuing Briarhorn, never optional wins',()=>{
 const {run,settle,requests,solve,back}=world();
 run("scene='trail';world={post:{x:11,y:23}};progress.roads=restoreRoads({stage:4,roads:{active:3,won:[0,1,2]}})");
 const meet=kind=>run("meetRoad(objectFor('"+kind+"'))");
 const fight=kind=>{meet(kind);run('fern.engage()')};
 const check=(gate,goal)=>assert.deepEqual([...run('progress.roads=restoreRoads(progress);[nextGate(),roadGoal().target]')],[gate,goal]);
 const main=(n)=>{
  meet(n?'roadRival'+n:'roadRival');run('challengeRoad(3)');settle('route:3'+(n?':'+n:''))
 };
 check(18,'roadRival');
 meet('fernAltar0');assert.notEqual(run('modal?.type'),'harbour');
 fight('fernLyle');assert.equal(requests.length,0);
 main(0);check(40,'roadRival1');
 fight('fernLyle');settle('fern:lyle',{won:false});
 fight('fernLyle');settle('fern:lyle');
 fight('fernLyle');settle('fern:lyle',{checkpoint:false});
 check(40,'roadRival1');
 main(1);fight('fernHazel');settle('fern:hazel');check(62,'roadRival2');
 main(2);check(73,'fernGuide');
 run("openPanel('rivalIntro',{i:3,n:3});challengeRoad(3);openPanel('fernCard',{page:'alert'});fern.engage()");
 fight('fernArlo');assert.equal(requests.length,0);
 assert.equal(run("!!objectFor('fernBeast')"),false);
 meet('fernTag');check(73,'fernGuide');
 meet('fernGuide');check(73,'fernTag');
 meet('fernTag');back();check(73,'fernTag');
 assert.equal(run("!!objectFor('fernBeast')"),false);
 meet('fernTag');solve(3,'forest');check(73,'fernBeast');
 meet('fernTag');assert.equal(run('modal.page'),'tag');
 fight('fernSyl');settle('fern:syl');check(73,'fernBeast');
 fight('fernBeast');settle('fern:briarhorn',{won:false});check(73,'fernBeast');
 fight('fernBeast');const save=settle('fern:briarhorn');
 assert.equal(save.roads.fern.clear,true);assert.deepEqual(save.roads.won,[0,1,2]);
 assert.equal(run('modal.type'),'fernClear');
 check(84,'roadRival3');
 assert.equal(run("!!objectFor('fernBeast')||!!objectFor('fernTag')"),false);
 fight('fernArlo');settle('fern:arlo');check(84,'roadRival3');
 main(3);check(Infinity,'eastRoad');
 assert.deepEqual([...run('progress.roads.fern.rivals')],['lyle','hazel','syl','arlo'])
});

test('Fernway restores completed roads, rejects inaccessible finds and spends each field kit once',()=>{
 const {run,writes,chartHost,solve,back}=world();
 run("scene='trail';world={post:{x:11,y:23}};progress.roads=restoreRoads({stage:4,roads:{active:3,won:[0,1,2,3],back:true}})");
 assert.equal(run("roadGoal().target"),'westRoad');
 assert.equal(run('progress.roads.fern.clear'),true);
 run("let seed=objectFor('fernSeed0');meetRoad(seed);meetRoad(seed)");
 assert.equal(writes.length,1);assert.equal(run('fern.kits()'),1);
 chartHost.party=action=>action?false:{order:['A'],roster:[{code:'A',hp:2,max:50}]};
 run('fern.heal()');assert.equal(run('fern.kits()'),1);
 let healed=0;
 chartHost.party=action=>action==='centre'?++healed:{order:['A'],roster:[{code:'A',hp:2,max:50}]};
 run('const towns={refreshAfterBattle(){}};fern.heal();fern.heal()');
 assert.equal(healed,1);
 const altar=n=>run("meetRoad(objectFor('fernAltar"+n+"'))");
 altar(1);back();
 assert.equal(run('progress.roads.fern.lit.length'),0);
 for(const n of [1,0,2]){
  altar(n);solve(n,'forest');
  assert.ok(writes.at(-1).roads.fern.lit.includes(n));
  altar(n);assert.equal(run('modal.type'),'fernAltar');
 }
 assert.deepEqual([...run('progress.roads=restoreRoads(progress);progress.roads.fern.lit')],[0,1,2]);
 assert.equal(run('fern.kits()'),0);
 assert.equal(writes.length,5);
 const restore=run('restoreRoads');
 for(const [wins,clear,count] of [[0,true,1],[1,true,3],[2,true,5],[3,false,7],[3,true,9],[4,false,10]]){
  const fern={found:[-1,0,1,2,3,4,5,5,6,7,8,9,10],used:50,trace:2,clear,rivals:['lyle','syl','hazel','syl','arlo','bad'],lit:[1,0,1,2,5]};
  const roads={won:wins===4?[0,1,2,3]:[0,1,2],active:3,beaten:[2,3,3,wins],fern};
  const p=restore({stage:4,roads}).fern;
  assert.equal(p.found.length,count);assert.equal(p.used,count);
  assert.equal(p.trace,wins>=3?2:0);assert.equal(p.clear,count>=9);
  assert.equal(p.rivals.length,count>=9?4:wins);assert.equal(p.lit.length,Math.min(3,wins));
  if(wins===3){fern.trace=1;assert.equal(restore({stage:4,roads}).fern.clear,false)}
 }
});

function forest(){
 const w=world();
 w.run(`scene='wood';progress.wood={...newWood(),arrived:true,met:true,rubbing:true};
  progress.field=fieldRecords({field:{cleared:[0,1,2,3]}});
  progress.roads=restoreRoads({stage:4,roads:{won:[0,1,2,3]}});hollow.init()`);
 return w
}

test('forest saves recover older story clears and keep each difficulty’s Perfect flags independent',()=>{
 const {run,chartHost}=world();
 const base=JSON.parse(run('JSON.stringify(previewCheckpoint())'));
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6];
 const roads={active:-1,won:[0,1,2,3],fern:{lit:[0,1,2]}};
 const old=load({...base,area:'root',roads,wood:{...base.wood,hollow:{chimes:true}},field:{cleared:[4]}});
 assert.equal(old.area,'root');assert.ok(old.wood.sigil);
 assert.deepEqual(old.forest,{won:all,boards:{},targets:true,standard:{won:all,perfect:[]},expert:{won:[],perfect:[]}});
 assert.deepEqual(load(old).forest,old.forest);
 const partial=load({...base,area:'wood',roads:{...roads,fern:{lit:[0,2]}},
  field:{seed:111,cleared:[0,1,2,3]},wood:{...base.wood,runes:['dew','sun'],hollow:{trace:2,water:true}},
  forest:{won:all,targets:false,boards:{0:'finished',1:'pending',5:'x'.repeat(4097),6:{}},
   standard:{won:[0,2,4,5],perfect:[0,0,1,3,5,9]},expert:{won:[2,3,6],perfect:[0,2,2,3,6]}}});
 assert.equal(partial.wood.open,false);
 assert.deepEqual(partial.forest,{won:[0,2,3,4],boards:{1:'pending'},targets:false,
  standard:{won:[0,2,4],perfect:[0]},expert:{won:[2,3],perfect:[2,3]}});
 assert.deepEqual(load(partial).forest,partial.forest);
 const firstGate=load({...base,area:'trail',wood:{},roads:{active:3,won:[0,1,2],beaten:[2,3,3,1],
  fern:{lit:[0,1,2],trace:2,clear:true}},forest:{won:all,expert:{won:all,perfect:all}}});
 assert.deepEqual(firstGate.forest.won,[0]);assert.deepEqual(firstGate.forest.expert.perfect,[0]);
 assert.equal(firstGate.roads.fern.clear,false);
 const start=load({stage:0,field:{cleared:[4]},forest:{won:all,expert:{won:all,perfect:all}}});
 assert.deepEqual(start.forest,{won:[],boards:{},targets:true,standard:{won:[],perfect:[]},expert:{won:[],perfect:[]}})
});

test('Verdant Hollow requires the nursery sluice and Blazetail before growing a new bridge',()=>{
 const {run,writes,solve,back}=forest();
 const meet=k=>run("interact(objectFor('"+k+"'))");
 const next=()=>run('objective().target');
 run("progress.wood.runes=['dew','fern','sun']");
 meet('seal');
 assert.equal(run('modal.type'),'dialogue');
 assert.equal(next(),'nursery');
 meet('gardenGate');meet('seedBag');
 assert.equal(writes.length,0);
 meet('nursery');assert.equal(next(),'seedBag');
 meet('seedBag');assert.equal(next(),'gardenGate');
 meet('gardenGate');back();
 assert.equal(run('hollow.water()'),false);
 assert.equal(next(),'gardenGate');
 meet('gardenGate');solve(4,'forest');
 assert.equal(run('modal.page'),'flood');
 assert.equal(writes.at(-1).wood.hollow.water,true);
 assert.equal(next(),'escapee');
 meet('seal');assert.equal(run('progress.wood.open'),false);
 run('progress.field.cleared.push(4)');
 assert.equal(next(),'seal');
 assert.equal(run("!!(objectFor('seedBag')||objectFor('gardenGate'))"),false);
 run("chart=()=>({});progress.wood.runes.pop()");
 meet('seal');assert.equal(run('modal.type'),'dialogue');
 meet('sun');meet('seal');back();
 assert.equal(run('progress.wood.open'),false);assert.equal(next(),'seal');
 meet('seal');solve(6,'forest');
 assert.equal(run('modal.type'),'sprout');assert.equal(next(),'grove');
 assert.equal(writes.at(-1).wood.open,true);
 assert.equal(writes.at(-1).wood.victory,false);
 const count=writes.length;
 run('closePanel()');meet('seal');
 assert.equal(run('modal'),null);assert.equal(writes.length,count);
 const legacy=run("restoreWood({sightings:['Mossback'],wood:{arrived:true,met:true,rubbing:true,runes:['dew','fern','sun'],open:true,victory:true,sigil:true}},true,[])");
 assert.ok(legacy.open&&legacy.sigil);
 assert.equal(legacy.hollow.found.length,0)
});

test('Verdant Hollow side duels grant one checkpoint per first victory and no story flags',()=>{
 const {run,settle}=forest();
 for(const [area,ids] of [['wood',['tess','lev','uma']],['canopy',['elio','nora']],['root',['aldan']]]){
  run("scene='"+area+"';progress.wood.open=scene==='root'");
  for(const id of ids){
   const fight=()=>run("hollow.meet(objectFor('hollow_"+id+"'));hollow.challenge()");
   fight();settle('hollow:'+id,{won:false});
   fight();settle('hollow:'+id);
   fight();settle('hollow:'+id,{checkpoint:false});
  }
 }
 assert.deepEqual([...run('progress.wood.hollow.rivals')],['tess','lev','uma','elio','nora','aldan']);
 assert.equal(run('hollow.safe()||progress.wood.victory||progress.wood.sigil'),false)
});

test('Forest chimes, amber, travel posts and healing survive a reload without duplicate rewards',()=>{
 const {run,chartHost,solve,back,writes}=forest();
 const bells=()=>run("scene='canopy';hollow.meet(objectFor('windChimes'))");
 bells();back();assert.equal(run('progress.wood.hollow.chimes'),false);
 bells();solve(5,'forest');
 assert.equal(run('progress.wood.hollow.chimes'),true);
 bells();assert.equal(run('modal.page'),'chimes');assert.equal(writes.length,1);
 assert.equal(run('progress.wood.open||hollow.water()'),false);
 run(`for(const a of ['wood','canopy','root']){
   scene=a;progress.wood.open=a==='root';
   for(const o of hollow.items().filter(o=>o.kind.startsWith('post')||o.kind.startsWith('amber'))){
    hollow.meet(o);hollow.meet(o)
   }
  }`);
 assert.equal(run('progress.wood.hollow.found.length'),12);
 assert.equal(run('progress.wood.hollow.posts.length'),3);
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 let n=0;
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};hollow.heal()');
 team.roster[0].hp=1;run('hollow.heal()');
 assert.equal(run('progress.wood.hollow.used'),0);
 chartHost.party=op=>op==='centre'?++n:team;
 run('hollow.heal()');
 assert.equal(n,1);
 assert.equal(run('hollowRecord(progress.wood.hollow,true).used'),1);
 const invalid=run("hollowRecord({posts:['root','canopy','canopy'],trace:0,water:true,rivals:['aldan','uma','invalid'],found:[-1,1,1,3,7,10,11,42],used:90})");
 assert.deepEqual(JSON.parse(JSON.stringify(invalid)),{trace:0,water:false,chimes:false,posts:['canopy'],rivals:['uma'],found:[1,3,7],used:3})
});

function heights(beaten=0){
 const w=world();
 w.run(`scene='trail';world={post:{x:11,y:25}};
  progress.roads=restoreRoads({stage:4,roads:{active:4,won:[0,1,2,3],beaten:[2,3,3,4,${beaten}]}})`);
 return w
}

test('Copper Heights blocks the last rival until Ferravex is safe, leaving every side match optional',()=>{
 const {run,settle,requests,solve,back}=heights();
 const meet=k=>run("meetRoad(objectFor('"+k+"'))");
 const duel=k=>{meet('copper'+k);run('copper.engage()')};
 const gate=(x,q)=>assert.deepEqual([...run('progress.roads=restoreRoads(progress);[nextGate(),roadGoal().target]')],[x,q]);
 const main=n=>{
  meet(n?'roadRival'+n:'roadRival');run('challengeRoad(4)');settle('route:4'+(n?':'+n:''))
 };
 gate(18,'roadRival');meet('copperRelay0');assert.notEqual(run('modal?.type'),'harbour');
 duel('Pax');assert.equal(requests.length,0);
 main(0);gate(40,'roadRival1');
 duel('Pax');settle('copper:pax',{won:false});
 duel('Pax');settle('copper:pax');
 duel('Pax');settle('copper:pax',{checkpoint:false});
 duel('Kite');settle('copper:kite');
 main(1);gate(63,'roadRival2');duel('Brix');settle('copper:brix');
 main(2);gate(75,'copperEngineer');
 duel('Sola');assert.equal(requests.length,0);
 run("openPanel('rivalIntro',{i:4,n:3});challengeRoad(4);openPanel('copperCard',{page:'alert'});copper.engage()");
 assert.equal(requests.length,0);
 assert.equal(run("!!objectFor('copperBeast')"),false);
 meet('copperTag');gate(75,'copperEngineer');
 meet('copperEngineer');gate(75,'copperTag');
 meet('copperTag');back();gate(75,'copperTag');
 assert.equal(run("!!objectFor('copperBeast')"),false);
 meet('copperTag');solve(3,'voltage');gate(75,'copperBeast');
 assert.equal(run('modal.page'),'tag');
 duel('Pip');settle('copper:pip');gate(75,'copperBeast');
 duel('Beast');settle('copper:ferravex',{won:false});gate(75,'copperBeast');
 duel('Beast');const save=settle('copper:ferravex');
 assert.equal(save.roads.copper.clear,true);assert.deepEqual(save.roads.won,[0,1,2,3]);
 assert.equal(run('modal.type'),'copperClear');
 assert.equal(run("!!(objectFor('copperTag')||objectFor('copperBeast'))"),false);
 gate(85,'roadRival3');duel('Sola');settle('copper:sola');
 main(3);gate(Infinity,'eastRoad');
 assert.deepEqual([...run('progress.roads.copper.rivals')],['pax','kite','brix','pip','sola'])
});

test('Copper Heights powers three independent signals and spends tickets only on successful healing',()=>{
 const {run,chartHost,writes,solve,back}=heights(3);
 run("const o=objectFor('copperTicket0');meetRoad(o);meetRoad(o)");
 assert.equal(writes.length,1);assert.equal(run('copper.kits()'),1);
 const monster={code:'A',hp:9,max:9};
 let available=true,heals=0;
 chartHost.party=op=>op==='centre'?(available&&++heals):{order:['A'],roster:[monster]};
 run('const towns={refreshAfterBattle(){}};copper.heal()');
 monster.hp=1;available=false;run('copper.heal()');
 assert.equal(run('copper.kits()'),1);
 available=true;run('copper.heal();copper.heal()');
 assert.equal(heals,1);assert.equal(run('copper.kits()'),0);
 const relay=n=>run("meetRoad(objectFor('copperRelay"+n+"'))");
 relay(2);back();
 assert.equal(run('progress.roads.copper.lit.length'),0);
 for(const n of [2,0,1]){
  relay(n);solve(n,'voltage');
  assert.ok(writes.at(-1).roads.copper.lit.includes(n));
  assert.equal(run("progress.roads.copper.lit.includes("+n+")"),true);
  relay(n);assert.equal(run("modal.type"),'copperRelay')
 }
 assert.equal(writes.length,5);
 assert.deepEqual([...run('restoreRoads(progress).copper.lit')],[0,1,2]);
 assert.equal(run('copper.fault()'),true);
 assert.equal(run('restoreRoads(progress).copper.used'),1)
});

test('Copper Heights restores old passes and filters inaccessible or duplicate ticket and rival records',()=>{
 const {run}=heights(),restore=run('restoreRoads');
 for(const [wins,clear,count,rivals] of [[0,false,2,0],[1,false,4,2],[2,false,7,3],[3,false,9,4],[3,true,11,5],[4,false,12,5]]){
  const copper={found:[-1,0,0,1,2,3,4,5,6,7,8,9,10,11,12],used:20,trace:2,clear,
   rivals:['pax','pax','kite','brix','pip','sola','bad'],lit:[1,0,0,2,4]};
  const roads={active:4,won:wins===4?[0,1,2,3,4]:[0,1,2,3],beaten:[2,3,3,4,wins],copper};
  const c=restore({stage:4,roads}).copper;
  assert.equal(c.found.length,count);assert.equal(c.used,count);
  assert.equal(c.rivals.length,rivals);assert.equal(c.lit.length,Math.min(wins,3));
  assert.equal(c.clear,clear||wins===4);assert.equal(c.trace,wins>=3?2:0);
  if(wins===3){copper.trace=1;assert.equal(restore({stage:4,roads}).copper.clear,false)}
 }
 run('progress.roads=restoreRoads({stage:4,roads:{active:4,won:[0,1,2,3,4],back:true}})');
 assert.deepEqual([...run('[roadGoal().target,roadWins(4),copper.fault()]')],['westRoad',4,false])
});

function mountain(){
 const w=world();
 w.run(`scene='spire';progress.storm={...newStorm(),arrived:true,brief:true,rods:['west']};
  progress.sightings.push('Voltrix');progress.field=fieldRecords({field:{cleared:[0,1,2,3,4]}});
  progress.roads=restoreRoads({stage:4,roads:{won:[0,1,2,3,4]}});spire.init()`);
 return w
}

test('Stormspire isolates both coils in either order and preserves old power and radio choices',()=>{
 for(const [first,last] of [['southCut','northCut'],['northCut','southCut']]){
  const {run,writes,solve,back}=mountain();
  const meet=k=>run("interact(objectFor('"+k+"'))");
  const next=()=>run('objective().target');
  assert.equal(next(),'lineChief');
  meet('coilBox');meet(first);meet('eastRod');
  assert.equal(run('progress.storm.rods.length'),1);
  assert.equal(writes.length,0);
  meet('lineChief');assert.equal(next(),'coilBox');
  meet('coilBox');meet(first);
  run('progress.storm.array=arrayRecord(progress.storm.array)');
  assert.equal(next(),last);
  assert.equal(run('spire.isolated()'),false);
  meet(last);back();assert.equal(next(),last);assert.equal(run('spire.isolated()'),false);
  meet(last);solve(4,'voltage');assert.equal(writes.at(-1).storm.array.isolated,true);
  assert.equal(next(),'escapee');
  meet('eastRod');assert.equal(run('progress.storm.rods.length'),1);
  run('progress.field.cleared.push(5)');meet('eastRod');
  assert.equal(next(),'station');
  assert.equal(run("!!(objectFor('northCut')||objectFor('southCut')||objectFor('coilBox'))"),false);
  const old=run("restoreStorm({sightings:['Voltrix'],storm:{arrived:true,brief:true,rods:['west','east'],cells:['west','east'],power:true,won:true,lens:true,reply:'terra'}},true,[])");
  assert.ok(old.power&&old.lens&&old.tuned&&old.reply==='terra');assert.equal(old.array.found.length,0)
 }
});

test('Stormspire switchboard and radio only advance after solving, with the reply still up to the player',()=>{
 const {run,writes,solve,back}=mountain();
 run(`scene='grid';chart=id=>({id});progress.storm.rods.push('east');
  progress.storm.cells=['west'];startGrid()`);
 assert.notEqual(run('modal?.type'),'harbour');
 run("progress.storm.cells.push('east');startGrid()");
 back();assert.equal(run('progress.storm.power'),false);
 run('startGrid()');solve(5,'voltage');
 assert.equal(run('modal.type'),'reboot');assert.ok(writes.at(-1).storm.power);
 run("closePanel();scene='summit';tuneStormRadio()");
 assert.notEqual(run('modal?.type'),'harbour');
 run("progress.storm.won=progress.storm.lens=true;tuneStormRadio()");
 back();run("radioReply('lyra')");assert.equal(run('progress.storm.reply'),'');
 run("stormMeet(objectFor('raptor'))");solve(6,'voltage');
 assert.equal(run('modal.type'),'radio');
 assert.equal(writes.at(-1).storm.tuned,true);assert.equal(writes.at(-1).storm.reply,'');
 run("closePanel();progress.storm=restoreStorm(progress,true,[]);stormMeet(objectFor('raptor'))");
 assert.equal(run('modal.type'),'radio');
 run("radioReply('terra')");assert.equal(writes.at(-1).storm.reply,'terra');
 assert.equal(run("restoreStorm({sightings:['Voltrix'],storm:{arrived:true,tuned:true,reply:'lyra'}},true,[]).tuned"),false)
});

test('Copper Heights and Stormspire restore old journeys without free flags or unlocks from invalid puzzle records',()=>{
 const {run,chartHost}=world();
 const base=JSON.parse(run('JSON.stringify(previewCheckpoint())'));
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6],roads={active:-1,won:[0,1,2,3,4],copper:{lit:[2,0,1]}};
 const old=load({...base,area:'summit',roads,field:{cleared:[0,1,2,3,4,5]}});
 assert.equal(old.area,'summit');assert.equal(old.storm.reply,'lyra');assert.equal(old.storm.tuned,true);
 assert.deepEqual(old.voltage,{won:all,boards:{},targets:true,standard:{won:all,perfect:[]},expert:{won:[],perfect:[]}});
 assert.deepEqual(load(old).voltage,old.voltage);
 const partial=load({...base,area:'spire',roads:{...roads,copper:{lit:[2]}},field:{cleared:[0,1,2,3,4]},
  storm:{arrived:true,brief:true,rods:['west'],array:{trace:2,breakers:[0,1]}},
  voltage:{won:all,targets:false,boards:{2:'finished',5:'pending',1:'x'.repeat(4097),6:{}},
   standard:{won:[2,4],perfect:[2,2,3,5]},expert:{won:[3,4,5,6],perfect:[2,3,4,4,5,6]}}});
 assert.deepEqual(partial.voltage,{won:[2,3,4],boards:{5:'pending'},targets:false,
  standard:{won:[2,4],perfect:[2]},expert:{won:[3,4],perfect:[3,4]}});
 assert.deepEqual(load(partial).voltage,partial.voltage);
 const start=load({stage:0,field:{cleared:[5]},voltage:{won:all,expert:{won:all,perfect:all}}});
 assert.deepEqual(start.voltage,{won:[],boards:{},targets:true,standard:{won:[],perfect:[]},expert:{won:[],perfect:[]}})
});

test('Seven Stormspire rivals support defeat, victory and rematch without clearing story objectives',()=>{
 const {run,settle}=mountain();
 for(const [area,ids] of [['spire',['nia','otto','lux']],['grid',['din','tesla']],['summit',['ren','asha']]]){
  run("scene='"+area+"'");
  for(const id of ids){
   const fight=()=>run("interact(objectFor('spire_"+id+"'));spire.challenge()");
   fight();settle('spire:'+id,{won:false});
   fight();settle('spire:'+id);
   fight();settle('spire:'+id,{checkpoint:false})
  }
 }
 assert.deepEqual([...run('progress.storm.array.rivals')],['nia','otto','lux','din','tesla','ren','asha']);
 assert.equal(run('spire.safe()||progress.storm.won||progress.storm.lens'),false)
});

test('Stormspire aerials, sky pads and healing kits are unique and only available on unlocked floors',()=>{
 const {run,chartHost}=mountain();
 run(`for(const [area,taps] of [['spire',[0,1,1]],['grid',[0,0,2]],['summit',[0,0,1,2,2]]]){
   scene=area;
   for(const o of spire.items().filter(o=>o.kind==='skyPad'||o.kind.startsWith('shard'))){
    spire.meet(o);spire.meet(o)
   }
   spire.meet(objectFor('aerial'));
   for(const n of taps)spire.tap(n);
   spire.tap(0)
  }`);
 const s=run('arrayRecord(progress.storm.array,true,true)');
 assert.deepEqual([...s.lit],['spire','grid','summit']);
 assert.deepEqual([...s.posts],[...s.lit]);assert.equal(s.found.length,15);
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};spire.heal()');
 team.roster[0].hp=1;run('spire.heal()');
 assert.equal(run('progress.storm.array.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('spire.heal()');
 assert.equal(run('arrayRecord(progress.storm.array,true,true).used'),1);
 const invalid=run("arrayRecord({posts:['grid','summit','spire','spire'],lit:['spire','grid'],trace:1,breakers:[1,0],isolated:true,rivals:['nia','nia','ren','din'],found:[-1,1,1,3,7,11,42],used:90})");
 assert.deepEqual(JSON.parse(JSON.stringify(invalid)),{trace:1,breakers:[],isolated:false,lit:['spire'],posts:['spire'],rivals:['nia'],found:[1,3],used:2})
});

function spine(wins=0,step=0){
 const w=world();
 w.run(`scene='trail';world={post:{x:10,y:26}};
  progress.roads=restoreRoads({stage:4,roads:{active:5,won:[0,1,2,3,4],beaten:[2,3,3,4,4,${wins}],aurora:{step:${step}}}});
  aurora.setNames()`);
 return w
}

test('Aurora Spine alternates the investigation and the five gates, preserving a failed masked duel',()=>{
 const {run,requests,settle,writes,solve,back}=spine();
 const meet=k=>run("meetRoad(objectFor('"+k+"'))");
 const target=k=>assert.equal(run('roadGoal().target'),k);
 const select=(...steps)=>steps.forEach(n=>run('aurora.choose('+n+')'));
 const main=n=>{
  const key=n?'roadRival'+n:'roadRival';target(key);
  meet(key);run('challengeRoad(5)');settle('route:5'+(n?':'+n:''));
  assert.equal(run('roadWins(5)'),n+1)
 };
 target('ghostRiven');meet('roadRival');run('challengeRoad(5)');
 assert.equal(requests.length,0);
 meet('ghostRiven');main(0);target('ghostStation');
 const challenge=(site,index,page)=>{
  meet(site);back();target(site);
  const before=writes.length;
  meet(site);solve(index,'ghost');
  assert.equal(writes.length,before+1);
  assert.equal(run('modal.page'),page);
  meet(site);assert.equal(run('modal.page'),page);
  assert.equal(writes.length,before+1)
 };
 challenge('ghostStation',0,'radio');
 target('ghostPrints');meet('ghostPrints');select(0,1);target('ghostPrints');select(2);target('ghostTali');
 challenge('ghostTali',1,'tali');
 main(1);target('ghostWes');
 meet('ghostWes');assert.equal(run('modal.page'),'wes');main(2);target('ghostWreck');
 challenge('ghostWreck',2,'box');main(3);
 target('ghostDoor');assert.equal(run('aurora.open()'),false);
 challenge('ghostDoor',3,'open');assert.equal(writes.at(-1).roads.aurora.step,7);
 run('progress.roads=restoreRoads(progress)');target('ghostMask');
 assert.equal(run('!!objectFor("ghostTape")'),false);
 meet('ghostMask');run('aurora.engage()');settle('aurora:mask',{won:false});target('ghostMask');
 meet('ghostMask');run('aurora.engage()');settle('aurora:mask');target('ghostTape');
 assert.equal(run('!!objectFor("ghostMask")'),false);
 meet('roadRival4');run("challengeRoad(5);openPanel('roadBattle',{i:5,n:4});endRouteBattle(5,true)");
 assert.equal(requests.length,0);target('ghostTape');
 meet('ghostTape');run('aurora.decode()');
 assert.equal(writes.at(-1).roads.aurora.step,9);
 main(4);target('eastRoad');
 assert.equal(run('progress.roads.aurora.rivals.length'),0)
});

test('Aurora optional rivals, fifteen stars, healing, and old passes persist without duplicate progress',()=>{
 const {run,settle,chartHost}=spine();
 const old=run("progress.roads=restoreRoads({stage:4,roads:{active:5,back:true,won:[0,1,2,3,4,5]}})");
 assert.equal(old.aurora.step,0);assert.equal(run('roadGoal().target'),'westRoad');
 assert.equal(run('nextGate()'),Infinity);
 for(const [id,key] of [['Fen','fen'],['Mari','mari'],['Kit','kit'],['Orin','orin'],['Vale','vale']]){
  const start=()=>run("meetRoad(objectFor('ghost"+id+"'));aurora.engage()");
  start();settle('aurora:'+key,{won:false});
  start();settle('aurora:'+key);
  start();settle('aurora:'+key,{checkpoint:false})
 }
 run("for(const o of aurora.objects().filter(o=>o.kind.startsWith('iceStar'))){aurora.meet(o);aurora.meet(o)}");
 assert.equal(run('progress.roads.aurora.found.length'),15);
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};aurora.heal()');
 team.roster[0].hp=1;run('aurora.heal()');
 assert.equal(run('progress.roads.aurora.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('aurora.heal();aurora.meet(objectFor("ghostRiven"))');
 const saved=run('restoreRoads(progress)');
 assert.equal(saved.aurora.used,1);assert.equal(saved.aurora.rivals.length,5);
 assert.equal(saved.aurora.step,1);assert.ok(saved.won.includes(5));
 assert.equal(run('roadGoal().target'),'ghostStation');
 assert.equal(run('nextGate()'),Infinity)
});

test('Aurora restores only reachable clues, rivals and one-time rewards on partial passes',()=>{
 for(const [n,max,cap] of [[0,1,2],[1,4,5],[2,5,8],[3,6,11],[4,9,14]]){
  const {run}=spine(n,max);
  assert.equal(run('progress.roads.aurora.step'),max);
  const p=run("Object.assign(progress.roads.aurora,{step:10,rivals:['fen','fen','mari','kit','orin','vale','mask'],found:[-2,0,0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15],used:500});restoreRoads(progress)");
  assert.equal(p.aurora.step,0);assert.equal(p.aurora.rivals.length,n+1);
  assert.equal(p.aurora.found.length,cap);assert.equal(p.aurora.used,cap);
  assert.equal(p.beaten[5]||0,n)
 }
});

test('Frostlock keeps a pre-expansion bridge and accepts only reachable finds, wins and recordings',()=>{
 const {run}=world();
 const restored=(overrides,echo)=>JSON.parse(run(`JSON.stringify(restoreIce({
   sightings:['Frosthorn'],ice:{arrived:true,met:true,...${JSON.stringify(overrides)},echo:${JSON.stringify(echo)}}},'lyra',[]))`));
 const completed={bells:['westBell','midBell','eastBell'],mirrors:['west','east'],bridge:true,won:true,prism:true,decoded:true};
 const legacy=restored(completed);
 assert.ok(legacy.decoded&&legacy.bridge&&legacy.prism);
 assert.equal(run(`scene='pass';progress.ice=${JSON.stringify(legacy)};frostlock.pending()`),false);
 const bad={step:5,found:[0,0,-1,3,8,9,20,'2'],rivals:['liv','liv','jem','bad','sion'],used:80};
 assert.deepEqual(restored({},bad).echo,{step:0,found:[0,3],rivals:['liv'],used:2});
 assert.deepEqual(restored({met:false},{...bad,step:3}).echo,{step:0,found:[0,3],rivals:['liv'],used:2});
 assert.deepEqual(restored(completed,{...bad,step:4}).echo,{step:4,found:[0,3,8,9],rivals:['liv','jem','sion'],used:4});
});

test('Icefall transmissions require all three puzzles and a separate send at the tuned beacon',()=>{
 const {run,solve,back,writes}=world();
 run("scene='icefall';progress.ice.echo={step:1,found:[],used:0,rivals:[]}");
 const meet=id=>run("frostlock.meet(objectFor('"+id+"'))");
 const target=id=>assert.equal(run('frostlock.goal().target'),id);
 target('echoPost');meet('echoBeacon');target('echoPost');
 for(const [i,[site,page]] of [['echoPost','pair'],['echoFalls','voices'],['echoBeacon','send']].entries()){
  target(site);meet(site);back();target(site);
  const before=writes.length;
  meet(site);solve(4+i,'ghost');assert.equal(run('modal.page'),page);
  assert.equal(writes.length,before+1);
  assert.equal(writes.at(-1).ice.echo.step,Math.min(3,2+i));
  run('closePanel()');meet(site);assert.equal(run('modal.page'),page);
  assert.equal(writes.length,before+1)
 }
 target('echoBeacon');run('frostlock.send();frostlock.send()');target('snowLift');
 assert.equal(writes.at(-1).ice.echo.step,4);
 meet('echoBeacon');assert.equal(run('modal.page'),'sent')
});

test('Ghost Transmission chapter previews neither save nor wait on story frames',()=>{
 const {run,writes}=spine(1,1);
 run("previewMode=true;aurora.meet(objectFor('ghostStation'))");
 assert.equal(run('modal.page'),'radio');
 run("scene='icefall';progress.ice.echo={step:3,found:[],used:0,rivals:[]};frostlock.meet(objectFor('echoBeacon'));frostlock.send()");
 assert.equal(run('modal.page'),'sent');
 assert.equal(writes.length,0)
});

test('Ghost Transmission restores only reached milestones, including the gap between tuning and sending',()=>{
 const {run,chartHost}=world();
 const base=JSON.parse(run('JSON.stringify(previewCheckpoint())'));
 const all=[0,1,2,3,4,5,6];
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 // A crossing that predates the investigation keeps its road and bridge.
 const before=load(base);
 assert.ok(before.roads.won.includes(5)&&before.ice.bridge&&before.ice.decoded);
 assert.deepEqual(before.ghost.won,[]);
 const roads={active:-1,won:[0,1,2,3,4,5],aurora:{step:9}};
 const ice={arrived:true,met:true,echo:{step:3}};
 const atTower={...base,area:'icefall',roads,ice};
 const old=load({...atTower,ice:{...ice,echo:{step:4}}});
 assert.deepEqual(old.ghost,{won:all,boards:{},targets:true,standard:{won:all,perfect:[]},expert:{won:[],perfect:[]}});
 const scores={won:all,perfect:all};
 const ghost={won:all,expert:scores,standard:scores,targets:false,boards:{2:'finished',6:'pending'}};
 const tuned=load({...atTower,ghost});
 assert.equal(tuned.area,'icefall');assert.equal(tuned.ice.echo.step,3);
 assert.deepEqual(tuned.ghost,{won:all,boards:{},targets:false,standard:scores,expert:scores});
 assert.deepEqual(load(tuned).ghost,tuned.ghost);
 for(const broken of [{won:all},{standard:scores},{won:'6',expert:scores}]){
  const pending=load({...atTower,ghost:{...broken,boards:ghost.boards}});
  assert.deepEqual(pending.ghost.won,all.slice(0,6));
  assert.deepEqual(pending.ghost.boards,{6:'pending'})
 }
 const earlier=load({...atTower,ice:{...ice,echo:{step:2}},ghost});
 assert.deepEqual(earlier.ghost.won,[0,1,2,3,4]);
 assert.deepEqual(earlier.ghost.expert.perfect,[0,1,2,3,4]);
 for(const [step,n] of [[1,0],[2,1],[3,1],[4,2],[5,2],[6,3],[7,4]]){
  const part=load({...atTower,roads:{...roads,aurora:{step}},ice:{arrived:true},ghost});
  assert.deepEqual(part.ghost.won,all.slice(0,n));
  assert.deepEqual(part.ghost.standard.perfect,all.slice(0,n))
 }
 const invalid=load({stage:0,roads,ice,ghost});
 assert.deepEqual(invalid.ghost.won,[]);assert.deepEqual(invalid.ghost.expert.perfect,[])
});

test('Frostlock rivals only mark their three caches on a win and preserve rematches',()=>{
 const {run,settle,writes}=world();
 run("progress.ice.echo={step:4,rivals:[],found:[],used:0};progress.field={wild:[]}");
 for(const [i,key] of ['liv','bo','jem','nellie','sion','inga'].entries()){
  const area=['pass','pass','glacier','icefall','icefall','icefall'][i];
  const meet=()=>run(`scene='${area}';frostlock.meet(frostlock.people().find(a=>a.key==='${key}'));frostlock.engage()`);
  meet();settle('frost:'+key,{won:false});
  assert.equal(run('progress.ice.echo.rivals.length'),i);
  meet();settle('frost:'+key);
  assert.equal(writes.at(-1).ice.echo.rivals.length,i+1);
  meet();settle('frost:'+key,{checkpoint:false});
  assert.equal(run('progress.ice.echo.found.length'),0)
 }
 assert.equal(run('progress.ice.echo.rivals.length'),6)
});

function floatingIslands(wins=0,step=0){
 const w=world();
 w.run(`scene='trail';world={post:{x:9,y:28}};
  progress.roads=restoreRoads({stage:4,roads:{active:6,won:[0,1,2,3,4,5],beaten:[2,3,3,4,4,5,${wins}],cloud:{step:${step}}}});
  cloudwalk.setNames()`);
 return w
}

test('Cloudwalk alternates five checkpoints with eight clues and supports retries and perfect flights',()=>{
 const {run,requests,settle,writes,back,solve}=floatingIslands();
 const meet=k=>run("meetRoad(objectFor('"+k+"'))");
 const target=k=>assert.equal(run('roadGoal().target'),k);
 const select=(...taps)=>taps.forEach(i=>run('cloudwalk.choose('+i+')'));
 const main=n=>{
  const key=n?'roadRival'+n:'roadRival';target(key);
  meet(key);run('challengeRoad(6)');settle('route:6'+(n?':'+n:''));
  assert.equal(run('roadWins(6)'),n+1)
 };
 target('flightBoard');meet('roadRival');run('challengeRoad(6)');
 run("openPanel('roadBattle',{i:6,n:0});endRouteBattle(6,true)");
 assert.equal(requests.length,0);assert.equal(run('roadWins(6)'),0);
 meet('flightBoard');run('now+=4001;cloudwalk.tick(modal);cloudwalk.follow()');
 const investigate=(site,id,page)=>{
  target(site);meet(site);back();target(site);
  const before=writes.length;
  meet(site);solve(id,'wings');assert.equal(run('modal.page'),page);
  meet(site);assert.equal(run('modal.page'),page);
  assert.equal(writes.length,before+1)
 };
 main(0);investigate('flightMill',0,'wind');
 target('flightLoop');meet('flightLoop');run('cloudwalk.launch()');select(2,2,2,2,2);
 assert.equal(run('modal.pass'),false);target('flightLoop');
 run('cloudwalk.launch()');select(1,2,0,0,1);
 assert.equal(run('modal.score'),5);main(1);
 investigate('flightLens',2,'lens');
 main(2);investigate('flightDive',1,'launch');
 target('flightDive');assert.equal(writes.at(-1).roads.cloud.step,4);
 run('cloudwalk.launch()');select(2,2,2,2,2,2);target('flightDive');
 meet('flightDive');run('cloudwalk.launch()');select(0,1,2,1,2,0);
 assert.deepEqual(writes.at(-1).roads.cloud.best,[5,6]);
 meet('flightDive');run('cloudwalk.launch()');select(2,2,2,2,2,2);
 assert.deepEqual(writes.at(-1).roads.cloud.best,[5,6]);
 investigate('flightEcho',3,'signal');
 main(3);target('flightPort');meet('flightPort');select(0);target('flightPort');select(1);
 target('flightCase');meet('flightCase');run('cloudwalk.listen()');
 assert.equal(writes.at(-1).roads.cloud.step,8);
 main(4);target('eastRoad');assert.equal(run('progress.roads.cloud.rivals.length'),0);
 assert.deepEqual([...run('restoreRoads(progress).cloud.best')],[5,6])
});

test('Cloudwalk keeps older crossings, all five optional wins and exactly eighteen one-time rewards',()=>{
 const {run,settle,chartHost}=floatingIslands();
 run("progress.roads=restoreRoads({stage:4,roads:{active:6,back:true,won:[0,1,2,3,4,5,6]}})");
 assert.equal(run('roadGoal().target'),'westRoad');assert.equal(run('nextGate()'),Infinity);
 for(const key of ['Tavi','Zee','Orris','Veda','Bryn']){
  const start=()=>run("meetRoad(objectFor('cloud"+key+"'));cloudwalk.engage()");
  const id='cloud:'+key.toLowerCase();
  start();settle(id,{won:false});
  assert.equal(run("progress.roads.cloud.rivals.includes('"+key.toLowerCase()+"')"),false);
  start();settle(id);
  start();settle(id,{checkpoint:false})
 }
 run("for(const o of cloudwalk.objects().filter(o=>o.kind.startsWith('skyKit'))){cloudwalk.meet(o);cloudwalk.meet(o)}");
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};cloudwalk.heal()');
 team.roster[0].hp=1;run('cloudwalk.heal()');assert.equal(run('progress.roads.cloud.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run("cloudwalk.heal();meetRoad(objectFor('flightBoard'));now+=4001;cloudwalk.tick(modal);cloudwalk.follow()");
 const saved=run('restoreRoads(progress)');
 assert.equal(saved.cloud.used,1);assert.equal(saved.cloud.rivals.length,5);
 assert.deepEqual([...saved.cloud.found],Array.from({length:18},(_,i)=>i));
 assert.equal(saved.cloud.step,1);assert.ok(saved.won.includes(6));
 assert.equal(run('roadGoal().target'),'flightMill');assert.equal(run('nextGate()'),Infinity)
});

test('Cloudwalk discards unreachable progress and invalid scores at every checkpoint',()=>{
 for(const [n,max,cap] of [[0,1,3],[1,3,7],[2,4,11],[3,6,15],[4,8,18]]){
  const {run}=floatingIslands(n,max);
  assert.equal(run('progress.roads.cloud.step'),max);
  const p=run("Object.assign(progress.roads.cloud,{step:9,rivals:['tavi','tavi','zee','orris','veda','bryn','x'],found:[-1,0,...Array.from({length:19},(_,i)=>i)],used:23,best:[12,-1]});restoreRoads(progress)");
  assert.equal(p.cloud.step,0);assert.equal(p.cloud.rivals.length,n+1);
  assert.equal(p.cloud.found.length,cap);assert.equal(p.cloud.used,cap);
  assert.deepEqual([...p.cloud.best],[0,0]);assert.equal(p.beaten[6]||0,n)
 }
});

function skyIslands(){
 const w=world();
 w.run(`scene='reach';progress.area=scene;progress.wind=newWind();progress.wind.arrived=true;
  progress.field={wild:['Gustrel'],cleared:[7]};progress.sightings=['Gustrel'];
  const station=k=>skyreach.meet(skyreach.items().find(o=>o.kind===k));
  const enterSky=id=>{scene=progress.area=id;closePanel()};
  const mills=()=>{progress.wind.flock=true;progress.sightings.push('Zephyris');progress.wind.mills=['westMill','eastMill']}`);
 return w
}

test('Skyreach follows the missing mail through four clues, course gates and the Flight 07 beacon',()=>{
 const {run,writes,back,solve}=skyIslands();
 const goal=k=>assert.equal(run('windGoal().target'),k);
 const meet=k=>run("station('"+k+"')");
 const input=(...keys)=>keys.forEach(i=>run('skyreach.choose('+i+')'));
 const stage=n=>assert.equal(run('restoreWind(progress,true,[]).flight.step'),n);
 goal('sora');meet('wingPost');input(1);stage(0);
 run('progress.wind.met=true');goal('wingPost');meet('wingPost');back();stage(0);
 meet('wingPost');solve(4,'wings');stage(1);goal('Zephyris');
 meet('wingPost');assert.equal(run('modal.page'),'letter');
 run("mills();enterSky('aerie')");goal('wingVanes');meet('wingVanes');input(0,1);stage(1);
 input(2);stage(2);goal('runWest');meet('wingTower');input(2,0,1);stage(2);
 run('progress.wind.best=[4,5,0]');goal('wingTower');meet('wingTower');back();stage(2);
 assert.equal(run('skyreach.canEnter()'),false);
 meet('wingTower');solve(5,'wings');stage(3);goal('runHigh');
 meet('wingTower');assert.equal(run('modal.page'),'radio');
 run('progress.wind.best[2]=7');goal('eyeGate');assert.equal(run('skyreach.canEnter()'),true);
 run("enterSky('eye');skyreach.tempest()");goal('wingBeacon');assert.equal(run('modal'),null);
 meet('wingBeacon');input(0);back();stage(3);goal('wingBeacon');
 const before=writes.length;
 meet('wingBeacon');input(0);solve(6,'wings');stage(4);goal('tempest');
 meet('wingBeacon');assert.equal(run('modal.page'),'answer');
 assert.equal(writes.length,before+1);
 assert.equal(writes.at(-1).wind.flight.step,4);
 run('skyreach.tempest()');assert.equal(run('modal.page'),'guardian');
 assert.equal(run('progress.wind.won||progress.wind.read'),false)
});

test('The Missing Flight skips story boards during chapter previews without saving a clear',()=>{
 const {run,writes}=floatingIslands(1,1);
 run("previewMode=true;cloudwalk.meet(objectFor('flightMill'))");
 assert.equal(run('modal.page'),'wind');
 run("scene='reach';progress.wind=newWind();progress.wind.met=true;skyreach.meet(objectFor('wingPost'))");
 assert.equal(run('modal.page'),'letter');
 assert.equal(writes.length,0)
});

test('The Missing Flight restores verified checkpoints, including a charted but unflown Crosswind course',()=>{
 const {run,chartHost}=world();
 const base=JSON.parse(run('JSON.stringify(previewCheckpoint())'));
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const at=(step,n=0)=>({...base,area:'reach',roads:{...base.roads,cloud:{step}},
  wind:{...base.wind,flight:{step:n},pin:true}});
 // Old saves get their cleared locations back without any new flags.
 assert.deepEqual(load(base).wings.won,[]);
 for(const [step,ids] of [[1,[]],[2,[0]],[3,[0]],[4,[0,2]],[5,[0,1,2]],[6,[0,1,2,3]]]){
  assert.deepEqual(load(at(step)).wings.won,ids)
 }
 const old=load(at(8,4));
 assert.deepEqual(old.wings,{won:all,boards:{},targets:true,standard:{won:all,perfect:[]},expert:{won:[],perfect:[]}});
 assert.equal(old.wind.pin,true);
 const wings={won:all,expert:scores,standard:scores,targets:false,boards:{1:'plan',3:'tune'}};
 for(const [step,count] of [[0,4],[1,5],[2,5],[3,6],[4,7]]){
  const data=load({...at(8,step),wings});
  assert.deepEqual(data.wings.expert.perfect,all.slice(0,count));
  assert.deepEqual(data.wings.standard.perfect,all.slice(0,count))
 }
 // The lens unlocks the next rival. The navigation board is beyond that gate.
 const atGate={...at(4),area:'pass',wind:{},wings,roads:{active:6,won:[0,1,2,3,4,5],beaten:[2,3,3,4,4,5,2],cloud:{step:4}}};
 assert.deepEqual(load(atGate).wings.won,[0,2]);
 atGate.roads.beaten[6]=3;
 const charted=load(atGate);
 assert.equal(charted.roads.cloud.step,4);
 assert.deepEqual(charted.wings.expert.perfect,[0,1,2]);
 assert.deepEqual(charted.wings.boards,{3:'tune'});
 assert.deepEqual(load(charted).wings,charted.wings);
 for(const broken of [{won:all},{standard:scores},{won:'1',expert:scores}]){
  const pending=load({...at(4),wings:{...broken,boards:wings.boards}});
  assert.deepEqual(pending.wings.won,[0,2]);assert.deepEqual(pending.wings.boards,wings.boards)
 }
 const mastery=load({...at(8,4),wind:{...base.wind,flight:{step:4},pin:false},wings});
 assert.equal(mastery.wind.pin,false);
 assert.deepEqual(mastery.wings.expert.perfect,all);
 assert.deepEqual(load({...at(3),wings}).wings.won,[0]);
 assert.deepEqual(load({stage:0,wings}).wings.won,[])
});

test('Skyreach preserves old passes, caps imported finds and keeps the log behind the Sky Plume',()=>{
 const {run}=skyIslands();
 run(`progress.wind.met=true;mills();progress.wind.best=[6,7,9];delete progress.wind.flight;
  progress.wind=restoreWind(progress,true,[]);enterSky('eye');skyreach.tempest()`);
 assert.equal(run('modal.page'),'guardian');assert.equal(run('restoreWind(progress,true,[]).flight.legacy'),true);
 run('skyreach.log();skyreach.finish()');assert.equal(run('progress.wind.read'),false);
 run("progress.wind.won=true;progress.wind.plume=true;skyreach.log()");
 assert.equal(run('modal.page'),'log');run("modal.page='reply';skyreach.finish()");
 assert.equal(run('restoreWind(progress,true,[]).read'),true);
 const flight=run(`progress.wind.best=[4,0,9];progress.wind.flight={step:4,legacy:true,found:[-1,0,0,9,15,19,20],used:12,rivals:['nia','nia','ora','vale','other']};
  restoreWind(progress,true,[]).flight`);
 assert.equal(flight.step,0);assert.equal(flight.legacy,false);
 assert.deepEqual([...flight.rivals],['nia','ora']);assert.deepEqual([...flight.found],[0,9]);assert.equal(flight.used,2)
});

test('All eight Skyreach rivals support retries, and the twenty kits only charge for successful heals',()=>{
 const {run,settle,chartHost}=skyIslands();
 run('progress.wind.met=true;mills();progress.wind.best=[6,7,9]');
 for(const [area,keys] of Object.entries({reach:['nia','sol','reed'],aerie:['ora','finn','bea'],eye:['lark','vale']})){
  run("enterSky('"+area+"')");
  for(const key of keys){
   const fight=()=>run("skyreach.meet(skyreach.people().find(o=>o.key==='"+key+"'));skyreach.engage()");
   const id='sky:'+key;
   fight();settle(id,{won:false});
   assert.equal(run("progress.wind.flight.rivals.includes('"+key+"')"),false);
   fight();settle(id);fight();settle(id,{checkpoint:false})
  }
  run('for(const o of skyreach.items().filter(o=>o.n!==undefined)){skyreach.meet(o);skyreach.meet(o)}');
  assert.equal(run('skyreach.items().some(o=>o.n!==undefined)'),false)
 }
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};skyreach.heal()');
 team.roster[0].hp=1;run('skyreach.heal()');assert.equal(run('progress.wind.flight.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('skyreach.heal(true);skyreach.heal()');
 const saved=run('restoreWind(progress,true,[]).flight');
 assert.equal(saved.used,1);assert.equal(saved.rivals.length,8);
 assert.deepEqual([...saved.found],Array.from({length:20},(_,i)=>i))
});

function railway(wins=0,step=0){
 const w=world();
 w.run(`scene='trail';world={post:{x:8,y:29}};
  progress.roads=restoreRoads({stage:4,roads:{active:7,won:[0,1,2,3,4,5,6],beaten:[2,3,3,4,4,5,5,${wins}],foundry:{step:${step}}}});
  foundryRun.setNames()`);
 return w
}

test('Foundry Run follows the glider to the stranded carriage through six original checkpoints',()=>{
 const {run,settle,requests,writes,solve,back}=railway();
 const meet=k=>run("meetRoad(objectFor('"+k+"'))");
 const goal=k=>assert.equal(run('roadGoal().target'),k);
 const choose=(...taps)=>taps.forEach(i=>run('foundryRun.choose('+i+')'));
 const check=n=>{
  const k='roadRival'+(n||''),id='route:7'+(n?':'+n:'');
  goal(k);meet(k);run('challengeRoad(7)');settle(id,{won:false});goal(k);
  meet(k);run('challengeRoad(7)');settle(id);
  assert.equal(run('roadWins(7)'),n+1);
  assert.equal(run('restoreRoads(progress).foundry.step'),[1,2,4,5,7,8][n])
 };
 goal('runGlider');meet('roadRival');run('challengeRoad(7)');
 run("openPanel('roadBattle',{i:7,n:0});endRouteBattle(7,true)");
 assert.equal(requests.length,0);assert.equal(run('roadWins(7)'),0);
 meet('runGlider');choose(0,2,0,4);goal('runGlider');choose(1);goal('roadRival');
 meet('runGlider');choose(1);assert.equal(run('modal.page'),'entry');
 const puzzle=(site,id,n)=>{
  const before=writes.length;
  goal(site);meet(site);choose(2);back();goal(site);
  assert.equal(run('progress.roads.foundry.step'),n);
  meet(site);solve(id,'forge');
  assert.equal(writes.at(-1).roads.foundry.step,n+1);
  assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),n);
  meet(site);assert.equal(run('modal.page'),'entry');
  assert.equal(writes.length,before+1)
 };
 check(0);puzzle('runTicket',0,1);check(1);
 puzzle('runBoiler',1,2);
 goal('runMail');meet('runMail');choose(0,2);goal('runMail');choose(1);check(2);
 puzzle('runSwitch',2,4);check(3);
 goal('runRadio');meet('runRadio');choose(1,0,0,1,2,0,0);goal('runRadio');choose(1);
 goal('runCrane');meet('runCrane');choose(1,2,2,1,1);assert.ok(run('modal.loaded'));
 choose(0,0,0,1);goal('runCrane');choose(0,1);check(4);
 goal('runTrain');meet('runTrain');choose(1,0);goal('runTrain');choose(2);
 assert.equal(writes.at(-1).roads.foundry.step,8);check(5);goal('eastRoad');
 assert.deepEqual(writes.at(-1).roads.foundry.rivals,[]);
 assert.equal(run('restoreRoads(progress).won.includes(7)'),true)
});

test('Foundry Run protects previous wins, rejects out-of-bounds saves and never opens an unreached siding',()=>{
 for(const [n,max,cap] of [[0,1,3],[1,2,6],[2,4,10],[3,5,14],[4,7,17],[5,8,20]]){
  const {run,settle}=railway(n,max);
  assert.equal(run('progress.roads.foundry.step'),max);
  const p=run(`Object.assign(progress.roads.foundry,{step:${max+1},rivals:['ada','ada','hugo','mei','kit','otto','tess','fake'],found:[0,-1,...Array.from({length:21},(_,i)=>i)],used:51});restoreRoads(progress)`);
  assert.equal(p.foundry.step,0);assert.equal(p.foundry.rivals.length,n+1);
  assert.equal(p.foundry.found.length,cap);assert.equal(p.foundry.used,cap);
  assert.equal(p.beaten[7]||0,n);
  run('delete progress.roads.foundry;progress.roads=restoreRoads(progress)');
  assert.equal(run('roadGoal().target'),'runGlider');
  if(n>0){
   run("meetRoad(objectFor('roadRival'));challengeRoad(7)");settle('route:7',{checkpoint:false});
   assert.equal(run('roadWins(7)'),n)
  }
  run('foundryRun.meet(foundryRun.objects().find(o=>o.n==='+cap+'))');
  assert.equal(run('progress.roads.foundry.found.length'),0)
 }
});

test('Older Foundry Run crossings keep both exits, optional duels, twenty one-time tokens and safe healing',()=>{
 const {run,settle,chartHost}=railway();
 run('progress.roads=restoreRoads({stage:4,roads:{active:7,won:[0,1,2,3,4,5,6,7],back:true}})');
 assert.equal(run('roadGoal().target'),'westRoad');assert.equal(run('nextGate()'),Infinity);
 for(const key of ['ada','hugo','mei','kit','otto','tess']){
  const start=()=>run("meetRoad(objectFor('run_"+key+"'));foundryRun.engage()");
  start();settle('foundry:'+key,{won:false});
  assert.equal(run("progress.roads.foundry.rivals.includes('"+key+"')"),false);
  start();settle('foundry:'+key);start();settle('foundry:'+key,{checkpoint:false})
 }
 run("for(const o of foundryRun.objects().filter(o=>o.kind.startsWith('runKit'))){foundryRun.meet(o);foundryRun.meet(o)}");
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};foundryRun.heal()');
 team.roster[0].hp=1;run('foundryRun.heal()');assert.equal(run('progress.roads.foundry.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run("foundryRun.heal();progress.roads.back=false");
 assert.equal(run('roadGoal().target'),'eastRoad');
 run("meetRoad(objectFor('runGlider'));foundryRun.choose(0);foundryRun.choose(1);foundryRun.choose(2)");
 const saved=run('restoreRoads(progress).foundry');
 assert.equal(saved.used,1);assert.equal(saved.rivals.length,6);
 assert.deepEqual([...saved.found],Array.from({length:20},(_,i)=>i));
 assert.equal(saved.step,1);assert.equal(run('roadGoal().target'),'runTicket');
 assert.equal(run('nextGate()'),Infinity)
});

function ironLines(){
 const w=world();
 w.run(`scene='iron';progress.area=scene;progress.iron=newIron();progress.iron.arrived=true;
  progress.field={wild:[],cleared:[]};progress.sightings=[];
  const station=k=>ironRail.meet(ironRail.items().find(o=>o.kind===k));
  const district=id=>{scene=progress.area=id;closePanel()};
  const wheels=()=>{progress.iron.wheels=['westWheel','eastWheel'];progress.sightings.push(...metalKinds)};
  const completed=n=>{progress.iron.best=railLines.map((p,i)=>i<n?p.par:0)};
  const savedIron=()=>restoreIron(progress,true,[])`);
 return w
}

test('Ironveil tracks Flight 07 through both sidings and locks the rescue cradle before the boss',()=>{
 const {run,settle,solve,back,writes}=ironLines();
 const goal=k=>assert.equal(run('ironGoal().target'),k);
 const meet=k=>run("station('"+k+"')");
 const step=n=>assert.equal(run('savedIron().rescue.step'),n);
 const puzzle=(site,n)=>{
  const before=writes.length;
  goal(site);meet(site);back();step(n);goal(site);
  if(n===3){
   run('ironRail.guardian()');assert.equal(run('modal'),null)
  }
  meet(site);solve(3+n,'forge');step(n+1);
  assert.equal(writes.at(-1).iron.rescue.step,n+1);
  assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),n);
  meet(site);assert.equal(run('modal.page'),'entry');
  assert.equal(writes.length,before+1)
 };
 goal('railSora');meet('ironClock');step(0);assert.equal(run('modal'),null);
 run('progress.iron.met=true');puzzle('ironClock',0);goal('Ferravex');
 run("wheels();district('tunnels')");goal('railWest');meet('ironRelay');step(1);
 assert.equal(run('modal.type'),'dialogue');
 run('completed(1)');puzzle('ironRelay',1);goal('railEast');meet('ironWinch');step(2);
 assert.equal(run('modal.type'),'dialogue');
 run('completed(2)');puzzle('ironWinch',2);goal('railMid');
 run('completed(3)');goal('forgeGate');
 run("district('foundry');ironRail.guardian()");goal('ironCradle');assert.equal(run('modal'),null);
 puzzle('ironCradle',3);goal('steelBoss');
 run('ironRail.guardian()');assert.equal(run('modal.page'),'guardian');
 run("lineup('archon')");settle('duel:archon',{won:false});assert.equal(run('savedIron().won'),false);
 run("ironRail.guardian();lineup('archon')");settle('duel:archon');goal('steelBoss');
 run('ironRail.family();ironRail.finish()');assert.equal(run('savedIron().home'),false);
 run('takeBrassKey();unlockCoach();reunion();advance();advance();advance()');
 assert.equal(run('modal.page'),'family');run('ironRail.finish()');
 assert.equal(run('savedIron().home'),true);assert.equal(run('modal.type'),'forgeEnd')
});

test('Foundry and Ironveil previews can follow the clues without saving any puzzle results',()=>{
 const {run,writes}=railway(1,1);
 run("previewMode=true;meetRoad(objectFor('runTicket'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.roads.foundry.step'),2);
 run("scene='iron';progress.iron=newIron();progress.iron.met=true;ironRail.meet(objectFor('ironClock'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.iron.rescue.step'),1);
 assert.equal(writes.length,0)
});

test('Foundry and Ironveil rebuild puzzle clears from the route and rescue, preserving rail records independently',()=>{
 const {run,chartHost}=world();
 const base=JSON.parse(run('JSON.stringify(previewCheckpoint())'));
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const at=(step,rescue=0)=>({...base,roads:{...base.roads,foundry:{step}},
  iron:{...base.iron,rescue:{step:rescue}}});
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const forge={won:all,expert:scores,standard:scores,targets:false,boards:{1:'pressure',5:'winch'}};
 assert.deepEqual(load(base).forge.won,[]);
 const old=load(at(8,4));
 assert.deepEqual(old.forge,{won:all,boards:{},targets:true,standard:{won:all,perfect:[]},expert:{won:[],perfect:[]}});
 assert.equal(old.iron.home,true);assert.deepEqual(old.iron.best,base.iron.best);
 for(const [step,count] of [[1,0],[2,1],[3,2],[4,2],[5,3],[8,3]]){
  const saved=load({...at(step),forge});
  assert.deepEqual(saved.forge.won,all.slice(0,count));
  assert.deepEqual(saved.forge.expert.perfect,all.slice(0,count));
  assert.deepEqual(saved.forge.boards,step<3?forge.boards:{5:'winch'})
 }
 for(const n of [1,2,3,4]){
  const saved=load({...at(8,n),forge});
  assert.deepEqual(saved.forge.standard.perfect,all.slice(0,n+3));
  assert.deepEqual(saved.forge.expert.perfect,all.slice(0,n+3));
  assert.equal(saved.iron.pin,false);
  assert.deepEqual(load(saved).forge,saved.forge)
 }
 // Unverified solver credits cannot create story progress across a rival or a closed rail line.
 const invalid=load({...base,forge,roads:{won:[0,1,2,3,4,5,6],foundry:{step:2}},
  iron:{...base.iron,best:[0,0,0],rescue:{step:4}}});
 assert.deepEqual(invalid.forge.won,[]);
 assert.equal(invalid.iron.rescue.step,0);assert.equal(invalid.iron.won,false);
 assert.deepEqual(load({stage:0,forge}).forge.won,[])
});

test('Ironveil restores only accessible tags and rivals, and keeps legacy passes and reunions intact',()=>{
 const {run,solve}=ironLines();
 run("progress.iron.met=true;wheels();completed(3);delete progress.iron.rescue;progress.iron=savedIron();district('foundry')");
 assert.equal(run('savedIron().rescue.legacy'),true);
 run('ironRail.guardian()');assert.equal(run('modal.page'),'guardian');
 run('Object.assign(progress.iron,{won:true,key:true,home:true});delete progress.iron.rescue;progress.iron=savedIron()');
 assert.equal(run('ironGoal().target'),'toTunnel');
 run("district('iron');station('ironClock')");solve(3,'forge');
 assert.equal(run('savedIron().home'),true);assert.equal(run('savedIron().rescue.step'),1);
 const s=run(`completed(0);progress.iron.rescue={step:4,legacy:true,found:[0,0,8,14,15,19,-2],rivals:['jin','jin','uma','wren','extra'],used:5};savedIron()`);
 assert.equal(s.home,false);assert.equal(s.rescue.legacy,false);assert.equal(s.rescue.step,0);
 assert.deepEqual([...s.rescue.found],[0,8,14]);assert.equal(s.rescue.used,3);
 assert.deepEqual([...s.rescue.rivals],['wren','jin']);
 run("progress.iron.wheels=[]");assert.deepEqual([...run('savedIron().rescue.found')],[0])
});

test('All eight railway rivals support retries, and the twenty kits only charge for successful heals',()=>{
 const {run,settle,chartHost}=ironLines();
 run('progress.iron.met=true;wheels();completed(3)');
 for(const [area,keys] of Object.entries({iron:['wren','ivo','pia'],tunnels:['orin','jin','rosa'],foundry:['zed','uma']})){
  run("district('"+area+"')");
  for(const key of keys){
   const fight=()=>run("ironRail.meet(ironRail.people().find(o=>o.key==='"+key+"'));ironRail.engage()");
   const id='rail:'+key;
   fight();settle(id,{won:false});
   assert.equal(run("progress.iron.rescue.rivals.includes('"+key+"')"),false);
   fight();settle(id);fight();settle(id,{checkpoint:false})
  }
  run('for(const o of ironRail.items().filter(o=>o.n!==undefined)){ironRail.meet(o);ironRail.meet(o)}');
  assert.equal(run('ironRail.items().some(o=>o.n!==undefined)'),false)
 }
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};ironRail.heal()');
 team.roster[0].hp=1;run('ironRail.heal()');assert.equal(run('progress.iron.rescue.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('ironRail.heal(true);ironRail.heal()');
 const saved=run('savedIron().rescue');
 assert.equal(saved.used,1);assert.equal(saved.rivals.length,8);
 assert.deepEqual([...saved.found],Array.from({length:20},(_,i)=>i))
});

function marshWalk(wins=0,step=0){
 const w=world();
 w.run(`scene='trail';world={post:{x:7,y:34}};
  progress.roads=restoreRoads({stage:4,roads:{active:8,won:[0,1,2,3,4,5,6,7],
   beaten:[2,3,3,4,4,5,5,6,${wins}],marsh:{step:${step},glow:'blue'}}});
  lanternMarsh.setNames()`);
 return w
}

test('Lantern Marsh requires all eight clues and a beacon choice before the last crossing',()=>{
 const {run,settle,requests,writes,solve,back}=marshWalk();
 const goal=k=>assert.equal(run('roadGoal().target'),k);
 const meet=k=>run("meetRoad(objectFor('"+k+"'))");
 const choose=(...keys)=>keys.forEach(i=>run('lanternMarsh.choose('+i+')'));
 const check=n=>{
  const k='roadRival'+(n||''),id='route:8'+(n?':'+n:'');
  goal(k);meet(k);run('challengeRoad(8)');settle(id,{won:false});goal(k);
  meet(k);run('challengeRoad(8)');settle(id);
  assert.equal(run('roadWins(8)'),n+1);
  assert.equal(run('restoreRoads(progress).marsh.step'),[1,2,4,5,6,7,8][n])
 };
 goal('marshLamp');meet('roadRival');run('challengeRoad(8)');
 run("openPanel('roadBattle',{i:8,n:0});endRouteBattle(8,true)");
 assert.equal(requests.length,0);assert.equal(run('roadWins(8)'),0);
 meet('marshLamp');choose(1,2,3,1);goal('marshLamp');choose(0);check(0);
 goal('marshReed');meet('marshReed');choose(2);goal('marshReed');choose(1);check(1);
 function puzzle(site,i){
  const before=writes.length;
  goal(site);meet(site);back();goal(site);
  assert.equal(run('restoreRoads(progress).marsh.step'),i+2);
  meet('roadRival'+(i===2?3:2));run('challengeRoad(8)');
  assert.equal(requests.length,0);
  meet(site);solve(i,'lotus');
  assert.equal(writes.at(-1).roads.marsh.step,i+3);
  assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),i+2);
  meet(site);assert.equal(run('modal.page'),'entry');
  assert.equal(writes.length,before+1)
 }
 puzzle('marshLilies',0);puzzle('marshSluice',1);check(2);
 puzzle('marshNursery',2);check(3);
 meet('marshMirror');choose(2,1);goal('marshMirror');choose(2,1);check(4);
 meet('marshChimes');choose(0,0,0,0,1,2);goal('marshChimes');choose(0,1,1,0);check(5);
 meet('marshBeacon');choose(0,1,2);goal('marshBeacon');choose(0,1);
 assert.equal(run('progress.roads.marsh.glow'),null);goal('marshBeacon');choose(0,1);
 assert.equal(writes.at(-1).roads.marsh.glow,'gold');check(6);goal('eastRoad');
 meet('marshBeacon');choose(1);assert.equal(run('restoreRoads(progress).marsh.glow'),'gold');
 assert.equal(run('restoreRoads(progress).won.includes(8)'),true)
});

test('Lantern Marsh checks reachable banks, duplicates, damaged saves, rematches and both endings',()=>{
 for(const [n,limit] of [1,2,4,5,6,7,8].entries()){
  const {run,settle}=marshWalk(n,limit);
  assert.equal(run('progress.roads.marsh.step'),limit);
  assert.equal(run('progress.roads.marsh.glow'),n===6?'blue':null);
  const p=run(`Object.assign(progress.roads.marsh,{step:${limit+1},glow:'gold',rivals:[...marshStops.crews,'lumi','x'],
   found:[0,-1,...Array.from({length:24},(_,i)=>i)],used:40});restoreRoads(progress)`);
  const cap=3*(n+1);
  assert.equal(p.marsh.step,0);assert.equal(p.marsh.glow,null);assert.equal(p.marsh.rivals.length,n+1);
  assert.equal(p.marsh.found.length,cap);assert.equal(p.marsh.used,cap);
  run('delete progress.roads.marsh;progress.roads=restoreRoads(progress)');
  assert.equal(run('roadGoal().target'),'marshLamp');
  if(n){
   run("meetRoad(objectFor('roadRival'));challengeRoad(8)");settle('route:8',{checkpoint:false});
   assert.equal(run('roadWins(8)'),n)
  }
  run('lanternMarsh.meet(lanternMarsh.objects().find(o=>o.n==='+cap+'))');
  assert.equal(run('progress.roads.marsh.found.length'),0)
 }
 const {run}=marshWalk(6,8);
 run("progress.roads.marsh.glow='invalid';progress.roads=restoreRoads(progress)");
 assert.equal(run('roadGoal().target'),'marshBeacon');
 run("meetRoad(objectFor('marshBeacon'));lanternMarsh.choose(0);lanternMarsh.choose(1);lanternMarsh.choose(1)");
 assert.equal(run('restoreRoads(progress).marsh.glow'),'blue');
 for(const [color,hint] of [['blue',/blue signal/],['gold',/amber lantern/]]){
  run("scene='fen';progress.fen=newFen();progress.roads.marsh.glow='"+color+"';fenMeet({kind:'fenTerra'})");
  assert.match(run('modal.lines[0]'),hint)
 }
});

test('Older Lantern Marsh crossings keep both exits, optional duels, 21 unique moon drops and safe healing',()=>{
 const {run,settle,chartHost}=marshWalk();
 run('progress.roads=restoreRoads({stage:4,roads:{active:8,won:[0,1,2,3,4,5,6,7,8],back:true}})');
 assert.equal(run('roadGoal().target'),'westRoad');assert.equal(run('nextGate()'),Infinity);
 for(const key of ['lumi','nell','finn','bea','luz','taro','maia']){
  const start=()=>run("meetRoad(objectFor('marsh_"+key+"'));lanternMarsh.engage()");
  start();settle('marsh:'+key,{won:false});
  assert.equal(run("progress.roads.marsh.rivals.includes('"+key+"')"),false);
  start();settle('marsh:'+key);start();settle('marsh:'+key,{checkpoint:false})
 }
 run("for(const o of lanternMarsh.objects().filter(o=>o.kind.startsWith('marshKit'))){lanternMarsh.meet(o);lanternMarsh.meet(o)}");
 const team={order:['A'],roster:[{code:'A',hp:5,max:5}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};lanternMarsh.heal()');
 team.roster[0].hp=1;run('lanternMarsh.heal()');assert.equal(run('progress.roads.marsh.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run("lanternMarsh.heal();progress.roads.back=false");
 assert.equal(run('roadGoal().target'),'eastRoad');
 run("meetRoad(objectFor('marshLamp'));lanternMarsh.choose(0);lanternMarsh.choose(1);lanternMarsh.choose(2)");
 const saved=run('restoreRoads(progress).marsh');
 assert.equal(saved.used,1);assert.equal(saved.rivals.length,7);
 assert.deepEqual([...saved.found],Array.from({length:21},(_,i)=>i));
 assert.equal(saved.step,1);assert.equal(run('roadGoal().target'),'marshReed');
 assert.equal(run('nextGate()'),Infinity)
});

function glassChapter(glow='blue'){
 const w=world();
 w.run(`scene='fen';progress.fen={...newFen(),arrived:true,met:true};
  progress.roads.marsh={glow:'${glow}'};progress.sightings=['Virofang','Venomcoil'];
  const heart=progress.fen.heart;
  const atFen=kind=>fenHeart.meet(objectFor(kind));
  const playFen=(kind,input)=>{atFen(kind);input.forEach(i=>fenHeart.choose(i))}`);
 return w
}
test('The Heart Beneath preserves both beacon stories and planting choices through all four puzzle boards',()=>{
 for(const blue of [true,false]){
  const {run,settle,requests,solve,back,writes}=glassChapter(blue?'blue':'gold');
  const target=key=>assert.equal(run('fenGoal().target'),key);
  function play(kind,seq,step){
   target(kind);
   run("playFen('"+kind+"',["+seq+"])");
   assert.equal(run('heart.step'),step,kind);
   assert.equal(run('restoreFen(progress,true,[]).heart.step'),step,'resume '+kind)
  }
  function puzzle(kind,index,n){
   const meet=()=>run("atFen('"+kind+"')");
   const before=writes.length;
   target(kind);meet();back();target(kind);
   assert.equal(run('heart.step'),n);
   meet();solve(index,'lotus');
   assert.equal(writes.at(-1).fen.heart.step,n+1);
   assert.equal(run('restoreFen(progress,true,[]).heart.step'),n+1);
   assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),n);
   assert.equal(run('modal.glow'),blue?'blue':'gold');
   meet();assert.equal(run('modal.page'),'entry');
   assert.equal(writes.length,before+1)
  }
  function blocked(kind){
   run("atFen('"+kind+"')");assert.equal(run('modal.type'),'dialogue')
  }
  blocked('fenBud');
  run("playFen('fenWindow',["+(blue?'0,1,0':'1,0,1')+"])");
  assert.equal(run('heart.step'),0);assert.equal(run('modal.wrong'),true);
  play('fenWindow',blue?[1,0,1]:[0,1,0],1);
  target('westCap');blocked('fenBud');
  run("progress.fen.bells.push('westCap');progress.roads.marsh.glow=null");
  puzzle('fenBud',3,1);
  target('eastCap');
  run("progress.fen.bells.push('eastCap');fenMeet(objectFor('skiff'))");
  assert.equal(run('modal.type'),'dialogue');
  play('fenReeds',[0,0,2,1],3);
  target('skiff');
  run("scene='ruins'");
  play('fenFlood',[1,0,0,2,1],4);
  target('dewPool');blocked('fenMural');run('progress.fen.best[0]=2');
  puzzle('fenMural',4,4);
  target('twinPool');blocked('fenCurrent');run('progress.fen.best[1]=3');
  puzzle('fenCurrent',5,5);
  target('moonPool');run("progress.fen.best[2]=6");
  target('glassGate');run("scene='sanctum';fenHeart.guardian()");
  assert.equal(requests.length,0);assert.equal(run('fenHeart.ready()'),false);
  puzzle('fenPrism',6,6);assert.equal(run('fenHeart.ready()'),false);
  play('fenHeart',[1,1,1,1,0,1,1,0],8);
  assert.equal(run('restoreFen(progress,true,[]).heart.glow'),blue?'blue':'gold');
  target('scorpion');
  run("fenMeet(objectFor('scorpion'))");assert.equal(run('modal.page'),'guardian');
  run("lineup('scorpionyx')");settle('duel:scorpionyx',{won:false});assert.equal(run('progress.fen.won'),false);
  run("fenHeart.guardian();lineup('scorpionyx')");settle('duel:scorpionyx');
  const garden=blue?'wood':'fen';
  run("while(modal?.type==='dialogue')advance();gardenChoice();pickGarden('"+garden+"');plantSeed()");
  assert.equal(run('restoreFen(progress,true,[]).plant'),garden);
  run("gardenChoice();pickGarden('"+(blue?'fen':'wood')+"');plantSeed()");
  assert.equal(run('progress.fen.plant'),garden)
 }
});

test('Lantern Marsh and Glassfen previews can follow puzzle clues without writing a checkpoint',()=>{
 const {run,writes}=marshWalk(2,2);
 run("previewMode=true;meetRoad(objectFor('marshLilies'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.roads.marsh.step'),3);
 run(`scene='fen';progress.fen=newFen();progress.fen.met=true;progress.fen.bells=['westCap'];
  progress.fen.heart.step=1;fenHeart.meet(objectFor('fenBud'))`);
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.fen.heart.step'),2);
 assert.equal(writes.length,0)
});

test('Lantern Marsh and Glassfen rebuild puzzle clears only from reachable clues in older saves',()=>{
 const {run,chartHost}=world();
 const base=JSON.parse(run('JSON.stringify(previewCheckpoint())'));
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const at=(step,n=0)=>({...base,roads:{...base.roads,marsh:{step,glow:'blue'}},
  fen:{...base.fen,heart:{step:n,glow:'blue'}}});
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const lotus={won:all,expert:scores,standard:scores,targets:false,boards:{1:'sluice',5:'current'}};
 const legacy=load(base);
 assert.equal(legacy.fen.heart.legacy,true);assert.deepEqual(legacy.lotus.won,[]);
 const old=load(at(8,8));
 assert.deepEqual(old.lotus,{won:all,boards:{},targets:true,standard:{won:all,perfect:[]},expert:{won:[],perfect:[]}});
 assert.equal(old.fen.heart.glow,'blue');assert.equal(old.fen.plant,'wood');assert.deepEqual(old.fen.best,base.fen.best);
 for(const [step,count] of [[2,0],[3,1],[4,2],[5,3],[8,3]]){
  const saved=load({...at(step),lotus});
  assert.deepEqual(saved.lotus.won,all.slice(0,count));
  assert.deepEqual(saved.lotus.expert.perfect,all.slice(0,count));
  assert.deepEqual(saved.lotus.boards,step<4?lotus.boards:{5:'current'})
 }
 for(const [n,count] of [[1,3],[2,4],[4,4],[5,5],[6,6],[7,7],[8,7]]){
  const saved=load({...at(8,n),lotus});
  assert.deepEqual(saved.lotus.standard.perfect,all.slice(0,count));
  assert.deepEqual(saved.lotus.expert.perfect,all.slice(0,count));
  assert.equal(saved.fen.pin,false);
  assert.deepEqual(load(saved).lotus,saved.lotus)
 }
 const invalid=load({...base,lotus,roads:{won:[0,1,2,3,4,5,6,7],marsh:{step:3}},
  fen:{...base.fen,best:[0,0,0],heart:{step:5}}});
 assert.deepEqual(invalid.lotus.won,[]);assert.equal(invalid.fen.heart.step,0);assert.equal(invalid.fen.won,false);
 assert.deepEqual(load({stage:0,lotus}).lotus.won,[])
});

test('All twelve Glassfen squads settle once, allow retries and reveal 24 one-time petal kits',()=>{
 const {run,settle,chartHost}=glassChapter();
 run("progress.fen.bells=['westCap','eastCap'];progress.fen.best=[2,3,6]");
 for(const [area,keys] of [['fen',['paz','lio','yara','renn','kiri']],['ruins',['teo','marn','jess','orin']],['sanctum',['vael','nell','iris']]]){
  run("scene='"+area+"'");
  for(const key of keys){
   const battle=()=>run("atFen('heart_"+key+"');fenHeart.engage()");
   const id='fen:'+key;
   battle();settle(id,{won:false});assert.equal(run("heart.rivals.includes('"+key+"')"),false);
   battle();assert.equal(run('modal.rival.name'),plan(id).trainer);
   const save=settle(id);assert.ok(save.fen.heart.rivals.includes(key));
   battle();settle(id,{checkpoint:false});
   const pair=run("fenHeart.items().filter(o=>o.guide?.key==='"+key+"').map(o=>o.kind)");
   assert.equal(pair.length,2);
   for(const kind of pair)run("{const o=objectFor('"+kind+"');fenHeart.meet(o);fenHeart.meet(o)}")
  }
 }
 assert.equal(run('heart.rivals.length'),12);
 assert.deepEqual([...run('heart.found')],Array.from({length:24},(_,i)=>i));
 const team={order:['a'],roster:[{code:'a',hp:6,max:6}]};
 chartHost.party=op=>op?false:team;
 run("const towns={refreshAfterBattle(){}};fenHeart.heal()");
 team.roster[0].hp=1;run('fenHeart.heal()');assert.equal(run('heart.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('fenHeart.heal()');
 const restored=run('restoreFen(progress,true,[]).heart');
 assert.equal(restored.used,1);assert.equal(restored.rivals.length,12);assert.equal(restored.found.length,24)
});

test('Legacy Glassfen keeps its springs, planting, compass and direct guardian rematch without requiring new clues',()=>{
 const {run,solve}=glassChapter();
 run(`Object.assign(progress.fen,{bells:['westCap','eastCap'],best:[2,3,6],won:true,seed:true,plant:'wood',compass:true,returned:true});
  delete progress.fen.heart;progress.fen=restoreFen(progress,true,[]);scene='sanctum';fenMeet(objectFor('scorpion'))`);
 assert.equal(run('modal.page'),'guardian');assert.equal(run('progress.fen.heart.legacy'),true);
 run("scene='fen';playFen('fenWindow',[1,0,1]);progress.fen=restoreFen(progress,true,[])");
 assert.equal(run('progress.fen.heart.step'),1);
 run("atFen('fenBud')");solve(3,'lotus');
 assert.equal(run('progress.fen.heart.step'),2);assert.equal(run('fenHeart.ready()'),true);
 assert.equal(run('progress.fen.plant'),'wood');assert.equal(run('progress.fen.returned&&perfectPools()'),true);
 assert.equal(run("objectFor('strait').name"),'Beacon Strait');
 run("progress.fen.bells=[];Object.assign(progress.fen.heart,{step:8,found:[-1,0,0,9,10,19,24],used:7,rivals:['paz','paz','marn','iris','bad']})");
 const p=run('restoreFen(progress,true,[]).heart');
 assert.equal(p.step,0);assert.equal(p.legacy,false);assert.deepEqual([...p.found],[0,9]);assert.equal(p.used,2);
 assert.deepEqual([...p.rivals],['paz'])
});

function straitWalk(wins=0,step=0,beam='blue'){
 const app=world();
 const roads={won:Array.from({length:wins===7?10:9},(_,i)=>i),active:9,beaten:{9:wins},strait:{step,beam}};
 app.run("scene='trail';world={post:{x:8,y:36}};progress.roads=restoreRoads({stage:4,roads:"+JSON.stringify(roads)+"});beaconStrait.setNames()");
 return app
}

test('The Missing Minute gates the seven crossings, preserves both signals and follows the glass seed',()=>{
 for(const colour of ['gold','blue']){
  const {run,requests,settle,solve:finish,back,writes}=straitWalk();
  const west=colour==='gold';
  run("progress.fen.plant='"+(west?'fen':'wood')+"'");
  const goal=id=>assert.equal(run('roadGoal().target'),id);
  function solve(n,...buttons){
   goal('straitStop'+n);
   run("meetRoad(objectFor('straitStop"+n+"'))");
   for(const b of buttons)run('beaconStrait.choose('+b+')');
   assert.equal(run('modal.page'),'entry','puzzle '+n);
   assert.equal(run('restoreRoads(progress).strait.step'),n+1);
  }
  function board(n,index,gate){
   const kind='straitStop'+n,meet=()=>run("meetRoad(objectFor('"+kind+"'))");
   const before=writes.length;
   goal(kind);meet();back();goal(kind);
   assert.equal(run('restoreRoads(progress).strait.step'),n);
   run("meetRoad(objectFor('roadRival"+gate+"'));challengeRoad(9)");
   assert.equal(requests.length,0);
   meet();finish(index,'beacon');
   assert.equal(writes.at(-1).roads.strait.step,n+1);
   assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),n);
   meet();assert.equal(run('modal.page'),'entry');
   assert.equal(writes.length,before+1)
  }
  function gate(n){
   const id='roadRival'+(n||''),battle='route:9'+(n?':'+n:'');
   const engage=()=>run("meetRoad(objectFor('"+id+"'));challengeRoad(9)");
   goal(id);engage();settle(battle,{won:false});goal(id);
   engage();settle(battle);assert.equal(run('roadWins(9)'),n+1)
  }
  run("meetRoad(objectFor('roadRival'));challengeRoad(9);openPanel('roadBattle',{i:9,n:0});endRouteBattle(9,true)");
  assert.equal(requests.length,0);assert.equal(run('roadWins(9)'),0);
  solve(0,2,0,1);gate(0);
  solve(1,0,0,0,0,1,2,0,1,1,1);gate(1);
  solve(2,1,0,0,2,1);board(3,0,2);gate(2);
  board(4,1,3);gate(3);solve(5,2,2,0,1);gate(4);
  solve(6,1,west?0:2,1);gate(5);
  board(7,2,6);
  run("meetRoad(objectFor('straitStop8'));beaconStrait.choose(0);beaconStrait.choose(1)");
  assert.equal(run('progress.roads.strait.beam'),null);goal('straitStop8');
  solve(8,1,0,1,2,0,1,west?0:1);gate(6);goal('eastRoad');
  run("meetRoad(objectFor('straitStop8'));beaconStrait.choose(0)");
  assert.equal(run('restoreRoads(progress).strait.beam'),colour);
  run("scene='dusk';meetDusk({kind:'portMarina'})");
  assert.match(run("modal.lines[0]"),west?/amber light/:/blue beam/);
  assert.equal(run('progress.dusk.clock'),false);
  assert.equal(run('progress.dusk.lit'),false);
 }
});

test('Beacon Strait accepts only reachable supplies and retains old checkpoint wins and both exits',()=>{
 for(const [n,limit] of [1,2,4,5,6,7,9,9].entries()){
  const {run}=straitWalk(n,limit);
  assert.equal(run('progress.roads.strait.step'),limit);
  const s=run(`Object.assign(progress.roads.strait,{found:[-1,0,...Array.from({length:25},(_,i)=>i)],used:44,
   rivals:['otto',...straitStops.crews,'ada','x'],step:${limit+1}});restoreRoads(progress).strait`);
  assert.equal(s.step,0);assert.equal(s.beam,null);assert.equal(s.rivals.length,n+1);
  assert.equal(s.found.length,(n+1)*3);assert.equal(s.used,s.found.length);
  run("delete progress.roads.strait;progress.roads=restoreRoads(progress)");
  assert.equal(run('roadWins(9)'),n);
  assert.equal(run('roadGoal().target'),n===7?'eastRoad':'straitStop0');
  if(n<7){
   run('beaconStrait.meet(beaconStrait.objects().find(o=>o.kind==="straitToken'+3*(n+1)+'"))');
   assert.equal(run('progress.roads.strait.found.length'),0);
  }else{
   run('progress.roads.back=true');assert.equal(run('roadGoal().target'),'westRoad')
  }
 }
 assert.equal(straitWalk(6,9,'other').run('roadGoal().target'),'straitStop8');
});

test('Optional crews mark three tokens each, losses and rematches preserve ownership, kits require a successful heal',()=>{
 const {run,settle,chartHost}=straitWalk(7);
 for(const key of run('straitStops.crews')){
  const battle=()=>run("meetRoad(objectFor('strait_"+key+"'));beaconStrait.engage()");
  battle();settle('strait:'+key,{won:false});
  assert.equal(run("progress.roads.strait.rivals.includes('"+key+"')"),false);
  battle();settle('strait:'+key);battle();settle('strait:'+key,{checkpoint:false})
 }
 run("for(const o of beaconStrait.objects().filter(o=>o.kind.startsWith('straitToken'))){beaconStrait.meet(o);beaconStrait.meet(o)}");
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};beaconStrait.heal()');
 team.roster[0].hp=1;run('beaconStrait.heal()');assert.equal(run('progress.roads.strait.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('beaconStrait.heal()');
 const p=run('restoreRoads(progress).strait');
 assert.equal(p.used,1);assert.equal(p.rivals.length,8);
 assert.deepEqual([...p.found],Array.from({length:24},(_,i)=>i));
 assert.equal(run('roadGoal().target'),'eastRoad')
});

// Run the production chapter logic and its actual card actions, omitting only
// tile rendering, the drawing surface and the path walked to each destination.
function portJourney(beam='gold',plant='wood'){
 const app=world(),{run}=app;
 run(`chart=()=>({});resize=()=>{};
  const cream='',aqua='',gold='',ink='',border='';
  const centered=(w,h)=>({x:0,y:0,w,h,cx:w/2,b:h});
  const text=()=>{},closeButton=()=>{},drawPortCard=()=>{},box=()=>{},drawImageFit=()=>{};
  Object.assign(g,{save(){},beginPath(){},roundRect(){},clip(){},restore(){}});
  const button=(x,y,w,h,label,fn)=>buttons.push({label,fn});
  const tapPort=label=>{
   buttons=[];lastFerry.card(modal);
   const action=buttons.find(b=>b.label===label);
   if(!action)throw Error('Missing '+label+' on '+modal.page);
   action.fn()
  };
  progress.roads.won.push(9);progress.roads.strait={step:9,beam:'${beam}'};
  progress.fen.plant='${plant}';arrivePort(true)`);
 const visit=kind=>run("closePanel();interact(objectFor('"+kind+"'))");
 const tap=label=>run("tapPort('"+label+"')");
 const target=kind=>assert.equal(run('objective().target'),kind);
 return {...app,visit,tap,target}
}

test('Duskport links all six clues to both Strait signals, both gardens, Riptalon and the Starfall crossing',()=>{
 for(const beam of ['blue','gold'])for(const plant of ['wood','fen']){
  const {run,visit,tap,target,settle,requests,writes,solve,back}=portJourney(beam,plant);
  const blue=beam==='blue',fen=plant==='fen',channel=fen?'east':'west';
  const choose=seq=>run('['+seq+'].forEach(i=>lastFerry.choose(i))');
  function puzzle(kind,wrong,correct,n){
   target(kind);visit(kind);
   const count=writes.length;
   choose(wrong);
   assert.equal(run('modal.wrong'),true,kind);
   assert.equal(writes.length,count);target(kind);
   choose(correct);
   assert.equal(run('modal.page'),'entry',kind);
   assert.equal(run('modal.n'),n);
   assert.equal(writes.length,count+1);
   const snapshot=writes.at(-1);
   assert.deepEqual(JSON.parse(run('JSON.stringify(restoreDusk(progress,true))')),snapshot.dusk,kind+' reload');
   choose(correct);
   assert.equal(writes.length,count+1,'only one checkpoint per clue');
  }
  function board(kind,index,n){
   const before=writes.length;
   target(kind);visit(kind);back();target(kind);
   assert.equal(run('roadOpen(10)'),false);
   visit(kind);solve(index,'beacon');
   assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),n);
   assert.deepEqual(JSON.parse(run('JSON.stringify(restoreDusk(progress,true))')),writes.at(-1).dusk,kind+' reload');
   if(n!==5){visit(kind);assert.equal(run('modal.page'),'entry')}
   assert.equal(writes.length,before+1,'only one checkpoint per board')
  }
  function sail(track){
   assert.equal(run('modal.track'),track);
   run("sailInput('hint');sailInput(modal.hint);sailInput('undo')");
   assert.equal(run('modal.steps'),0);
   for(let i=0;i<20&&run('modal.type')==='buoys';i++)run("sailInput('hint');sailInput(modal.hint)");
   assert.ok(run('progress.dusk.best['+Number(track===2)+']')>0);
  }
  target('portMarina');visit('clock');visit('portBell');assert.equal(run('modal.type'),'dialogue');
  assert.equal(run('progress.dusk.clock'),false);
  visit('portMarina');assert.match(run('modal.lines[0]'),blue?/blue beam/:/amber light/);
  target('clock');visit('clock');
  assert.equal(run('progress.dusk.west'),fen);assert.equal(run('progress.dusk.east'),!fen);
  for(const locked of ['portFlags',channel,'tower','ferryPier']){
   visit(locked);assert.equal(run('modal.type'),'dialogue',locked);
  }
  board('portBell',3,0);
  puzzle('portFlags',blue?[1,0,2]:[2,0,1],blue?[2,0,1]:[1,0,2],1);
  target(channel);visit(channel);sail(Number(fen));
  assert.equal(run('modal.type'),'mooring');target('tower');visit('tower');
  assert.equal(run('scene'),'clockworks');
  visit('portUp');assert.equal(run('scene'),'clockworks');
  visit('portPrism');assert.equal(run('modal.type'),'dialogue');
  board('portWeight',4,2);
  puzzle('portPrism',[1],blue?[0,1]:[2,1],3);
  target('portUp');visit('portUp');assert.equal(run('scene'),'beacon');
  target('duel');visit('duel');tap('Face Riptalon');settle('dusk',{won:false});
  assert.equal(run('progress.dusk.won'),false);assert.equal(run('modal'),null);
  visit('duel');tap('Face Riptalon');settle('dusk');
  assert.equal(run('progress.dusk.won'),true);assert.equal(run('progress.dusk.lit'),false);
  visit('duel');assert.equal(requests.length,0);sail(2);
  assert.equal(run('modal.type'),'homecoming');run('dockFerry()');
  target('ferryPier');visit('ferryPier');assert.equal(run('scene'),'nightferry');
  visit('portTicket');assert.equal(run('modal.type'),'dialogue');
  board('portLantern',5,4);
  assert.equal(run('roadOpen(10)'),false);
  board('portTicket',6,5);tap('Turn it over');
  assert.equal(run('modal.type'),'duskEnd');assert.equal(run('roadOpen(10)'),true);
  visit('gangway');target('bottle');visit('bottle');target('portIona');visit('portIona');
  assert.equal(run('progress.dusk.pin'),true);
  visit('tower');visit('portUp');
  const saved=run('JSON.stringify(progress.dusk)');
  for(const won of [false,true]){
   visit('duel');tap('Rematch');settle('dusk',{won,checkpoint:false});
   assert.equal(run('JSON.stringify(progress.dusk)'),saved);
  }
  visit('stairs');target('portDown');visit('portDown');visit('ferryPier');tap('Sail Route 11');
  assert.equal(run('progress.roads.active'),10);
  run('leaveRoad(false)');assert.equal(run('scene'),'dusk');assert.equal(run('progress.dusk.done'),true);
 }
});

test('Beacon Strait and Duskport previews open the next story entry without recording board results',()=>{
 const {run,writes}=straitWalk(2,3);
 run("previewMode=true;meetRoad(objectFor('straitStop3'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.roads.strait.step'),4);
 run(`scene='dusk';Object.assign(progress.dusk,{arrived:true,met:true,clock:true});
  lastFerry.meet(objectFor('portBell'))`);
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.dusk.rescue'),1);
 assert.equal(writes.length,0)
});

test('Beacon Strait and Duskport only restore flags behind verified crossings, clockworks and ferry milestones',()=>{
 const {run,chartHost}=portJourney();
 const base=JSON.parse(run('JSON.stringify(progress)'));
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const beacon={won:all,expert:scores,standard:scores,targets:false,boards:{1:'flags',5:'lamp'}};
 for(const [step,count] of [[3,0],[4,1],[5,2],[7,2],[8,3],[9,3]]){
  const saved=load({...base,beacon,roads:{...base.roads,strait:{step,beam:'gold'}}});
  assert.deepEqual(saved.beacon.won,all.slice(0,count));
  assert.deepEqual(saved.beacon.standard.perfect,all.slice(0,count));
  assert.deepEqual(saved.beacon.boards,step<5?beacon.boards:{5:'lamp'})
 }
 const dusk={arrived:true,met:true,clock:true};
 for(const [extra,count] of [[{},3],[{rescue:1},4],[{rescue:2},4],[{west:true},4],[{gears:1},5],
  [{gears:2,won:true,lit:true},5],[{lantern:true},6],[{done:true},7]]){
  Object.assign(dusk,extra);
  const saved=load({...base,dusk,beacon});
  assert.deepEqual(saved.beacon.standard.perfect,all.slice(0,count));
  assert.deepEqual(saved.beacon.expert.perfect,all.slice(0,count));
  assert.deepEqual(saved.beacon.boards,count<6?{5:'lamp'}:{});
  assert.equal(saved.dusk.pin,false);assert.deepEqual(load(saved).beacon,saved.beacon)
 }
 const invalid=load({...base,dusk,beacon,roads:{won:base.roads.won.slice(0,9),strait:{step:4}}});
 assert.deepEqual(invalid.beacon.won,[]);assert.equal(invalid.dusk.done,false);
 assert.deepEqual(load({stage:0,beacon}).beacon.won,[])
});

test('Duskport migrates old bookmarks, unlocked lighthouse duels and ferry records without replaying the rescue',()=>{
 const {run,chartHost,visit,tap,settle,writes}=portJourney();
 const base=JSON.parse(run('JSON.stringify(progress)'));
 const old={arrived:true,met:true,clock:true,west:true,east:true,best:[8,0]};
 function load(area,extra,changes={}){
  const data={...base,area,dusk:{...old,...extra},...changes};
  chartHost.read=()=>JSON.stringify(data);
  run('progress=readProgress();scene=progress.area');
  return run('progress')
 }
 const bookmark={scene:'dusk',x:28,y:37,road:-1,dir:'up'};
 const town=load('dusk',{},{bookmark});
 assert.equal(town.area,'dusk');assert.equal(town.bookmark.x,68);
 assert.equal(load('dusk',{gears:0},{bookmark:{...bookmark,x:68}}).bookmark.x,68);
 const inside=load('beacon');
 assert.equal(inside.area,'beacon');assert.equal(inside.dusk.gears,2);
 assert.deepEqual([...inside.beacon.won],[0,1,2,3,4]);
 visit('duel');tap('Face Riptalon');
 assert.equal(writes.at(-1).dusk.gears,2,'host receives the migrated checkpoint');
 settle('dusk');
 load('beacon',{won:true});visit('duel');assert.equal(run('modal.track'),2);
 const complete=load('dusk',{won:true,lit:true,done:true,best:[8,12],bottle:true,pin:true});
 assert.equal(complete.dusk.rescue,2);assert.equal(complete.dusk.lantern,true);
 assert.deepEqual([...complete.beacon.standard.won],[0,1,2,3,4,5,6]);
 assert.deepEqual([...complete.beacon.standard.perfect],[]);assert.deepEqual([...complete.beacon.expert.won],[]);
 assert.deepEqual([...complete.dusk.best],[8,12]);assert.equal(complete.dusk.pin,true);
 assert.equal(run('roadOpen(10)'),true);
 visit('ferryPier');tap('Explore deck');assert.equal(run('scene'),'nightferry');
 visit('portTicket');assert.equal(run('modal.type'),'duskEnd');
 assert.notEqual(load('beacon',{gears:1}).area,'beacon');
 assert.notEqual(load('nightferry',{won:true}).area,'nightferry');
 const blocked=load('dusk',{won:true,lit:true,done:true},{roads:{...base.roads,won:base.roads.won.slice(0,9)}});
 assert.equal(blocked.dusk.arrived,false);assert.notEqual(blocked.area,'dusk');
});

test('Duskport ignores malformed milestones, duplicate finds and rewards from locked decks',()=>{
 const {run}=portJourney();
 const extras={rivals:['bea','bea','orin','reva','lark','other'],found:[0,0,-1,11,12,16,18,'5',1.5,20],used:70,
   rescue:99,gears:3,won:true,lantern:true,lit:true,done:true,best:[1.5,-4],pin:true};
 const restore=flags=>run('restoreDusk({dusk:'+JSON.stringify({arrived:true,...extras,...flags})+',fen:progress.fen},true)');
 const town=restore({met:true,clock:true,west:false});
 assert.equal(town.rescue,0);assert.equal(town.gears,0);
 for(const flag of ['won','lit','lantern','done','pin'])assert.equal(town[flag],false);
 assert.deepEqual([...town.best],[0,0]);assert.deepEqual([...town.found],[0,11]);
 assert.deepEqual([...town.rivals],['bea','orin']);assert.equal(town.used,2);
 const tower=restore({met:true,clock:true,west:true,east:true,won:false,used:-2});
 assert.deepEqual([...tower.found],[0,11,12]);assert.deepEqual([...tower.rivals],['bea','orin','reva']);
 assert.equal(tower.gears,0);assert.equal(tower.used,0);assert.equal(tower.lit,false);
 const ferry=restore({met:true,clock:true,west:true,east:true,used:'2'});
 assert.deepEqual([...ferry.found],[0,11,12,16,18]);assert.deepEqual([...ferry.rivals],['bea','orin','reva','lark']);
 assert.equal(ferry.used,0);
 const fresh=restore({arrived:1});assert.equal(fresh.arrived,false);
 assert.deepEqual([...fresh.rivals],[]);assert.deepEqual([...fresh.found],[]);
});

test('Duskport saves ten first wins and twenty unique glass floats, with one kit per successful heal',()=>{
 const {run,settle,visit,tap,chartHost,writes}=portJourney();
 run('Object.assign(progress.dusk,{met:true,clock:true,west:true,east:true,rescue:2,gears:2,won:true,lit:true})');
 for(const [area,keys] of [['dusk',['bea','cato','dell','mae','nico','orin']],['clockworks',['reva','gus']],['nightferry',['lark','ves']]]){
  run("scene=progress.area='"+area+"'");
  for(const key of keys){
   const id='port:'+key,trainer=plan(id).trainer;
   const start=()=>{visit('port_'+key);assert.equal(run('modal.rival.name'),trainer);run('lastFerry.engage()')};
   start();settle(id,{won:false});assert.equal(run("progress.dusk.rivals.includes('"+key+"')"),false);
   start();assert.ok(settle(id).dusk.rivals.includes(key));
   start();settle(id,{checkpoint:false});
   const pair=run("lastFerry.items().filter(o=>o.guide?.key==='"+key+"').map(o=>o.kind)");
   assert.equal(pair.length,2);
   for(const kind of pair){
    const before=writes.length;
    run("{const o=objectFor('"+kind+"');interact(o);interact(o)}");
    assert.equal(run("objectFor('"+kind+"')"),undefined);
    assert.equal(writes.length,before+1);
   }
  }
 }
 tap('Hold them to the light');assert.equal(run('modal.page'),'photo');
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 let restores=0;
 chartHost.party=op=>op?false:team;
 run("const towns={positions(){return []},refreshAfterBattle(){}};lastFerry.heal()");
 team.roster[0].hp=0;run("lastFerry.heal()");assert.equal(run('progress.dusk.used'),0);
 chartHost.party=op=>{
  if(!op)return team;
  assert.equal(op,'centre');team.roster[0].hp=8;restores++;return team
 };
 run("lastFerry.heal();lastFerry.heal()");assert.equal(restores,1);
 const saved=run('restoreDusk(progress,true)');
 assert.equal(saved.rivals.length,10);assert.equal(saved.used,1);
 assert.deepEqual([...saved.found],Array.from({length:20},(_,i)=>i));
 team.roster[0].hp=1;
 run("previewMode=true;lastFerry.heal();previewMode=false;scene='dusk'");
 visit('portSoup');run("lastFerry.heal(true)");assert.equal(restores,1);
 run("player={...objectFor('portSoup'),dir:'up'};lastFerry.heal(true)");
 assert.equal(restores,2);assert.equal(run('progress.dusk.used'),1);
 team.roster[0].hp=1;run('progress.dusk.used=20;lastFerry.heal()');
 assert.equal(restores,2);assert.equal(run('progress.dusk.used'),20);
});

function shoalWalk(wins=0,step=0,beam='blue'){
 const app=world();
 const roads={won:Array.from({length:wins===8?11:10},(_,i)=>i),active:10,beaten:{10:wins},strait:{step:9,beam},shoals:{step}};
 app.run("scene='trail';world={post:{x:6,y:36}};progress.dusk.done=true;progress.roads=restoreRoads({stage:4,roads:"+JSON.stringify(roads)+"});mirrorShoals.setNames()");
 return app
}

test('The Second Passenger follows both ferry lights, gates the post and remembers the fold at Starfall',()=>{
 for(const [beam,letter] of [['gold','sky'],['blue','sea']]){
  const {run,requests,settle,solve,back,writes}=shoalWalk(0,0,beam);
  const goal=id=>assert.equal(run('roadGoal().target'),id);
  run("meetRoad(objectFor('roadRival'));challengeRoad(10);openPanel('roadBattle',{i:10,n:0});endRouteBattle(10,true)");
  assert.equal(requests.length,0);assert.equal(run('roadWins(10)'),0);
  const attempts=[[0,1,2],0,[0,1,2],[1,2,1],1,[1,beam==='blue'?2:0,1,0,1],2,[1,0,0,1]];
  for(const [n,keys] of attempts.entries()){
   const site='shoalStop'+n,meet=()=>run("meetRoad(objectFor('"+site+"'))");
   const before=writes.length;
   goal(site);meet();
   if(Array.isArray(keys)){
    for(const k of keys)run('mirrorShoals.choose('+k+')')
   }else{
    back();goal(site);assert.equal(run('progress.roads.shoals.step'),n);
    run("meetRoad(objectFor('roadRival"+n+"'));challengeRoad(10)");
    assert.equal(requests.length,0);
    meet();solve(keys,'starlight');
    assert.equal(writes.at(-1).roads.shoals.step,n+1);
    meet();assert.equal(run('modal.n'),n)
   }
   assert.equal(writes.length,before+1);
   assert.equal(run('modal.page'),'entry','puzzle '+n);
   assert.equal(run('restoreRoads(progress).shoals.step'),n+1);
   const id='roadRival'+(n||''),battle='route:10'+(n?':'+n:'');
   const engage=()=>run("meetRoad(objectFor('"+id+"'));challengeRoad(10)");
   goal(id);engage();settle(battle,{won:false});goal(id);
   engage();settle(battle);assert.equal(run('roadWins(10)'),n+1);
   engage();settle(battle,{checkpoint:false});assert.equal(run('roadWins(10)'),n+1)
  }
  goal('shoalStop8');
  run("starDeparture(true)");assert.notEqual(run("modal?.type"),'starSail');
  run("meetRoad(objectFor('shoalStop8'));mirrorShoals.choose(0);mirrorShoals.choose(1)");
  assert.equal(run('restoreRoads(progress).shoals.letter'),null);
  run("mirrorShoals.choose("+(letter==='sky'?0:1)+");mirrorShoals.choose(0);progress.roads=restoreRoads(progress)");
  goal('eastRoad');
  run("meetRoad(objectFor('shoalStop8'));mirrorShoals.choose(1);mirrorShoals.choose(0)");
  assert.equal(run('progress.roads.shoals.letter'),letter);
  run("starDeparture(true)");assert.equal(run('modal.type'),'starSail');
  run("scene='starfall';meetStar({kind:'starIona'})");
  assert.match(run("modal.lines[0]"),letter==='sky'?/paper bird/:/paper boat/);
  assert.equal(run('progress.star.done'),false)
 }
});

test('Mirror Shoals restores only reachable shards and crews while retaining all pre-expansion passes',()=>{
 for(let n=0;n<=8;n++){
  const {run}=shoalWalk(n,n);
  assert.equal(run('progress.roads.shoals.step'),n);
  const s=run(`Object.assign(progress.roads.shoals,{found:[-1,0,...Array.from({length:29},(_,i)=>i)],used:99,
   rivals:['fin',...shoalCrews,'nia','x'],step:${n+2},letter:'sky'});restoreRoads(progress).shoals`);
  assert.equal(s.step,0);assert.equal(s.letter,null);assert.equal(s.rivals.length,n+1);
  assert.equal(s.found.length,(n+1)*3);assert.equal(s.used,s.found.length);
  run("delete progress.roads.shoals;progress.roads=restoreRoads(progress)");
  assert.equal(run('roadWins(10)'),n);
  assert.equal(run('roadGoal().target'),n===8?'eastRoad':'shoalStop0');
  if(n<8){
   run("mirrorShoals.meet(objectFor('shoalStar"+3*(n+1)+"'))");
   assert.equal(run('progress.roads.shoals.found.length'),0)
  }else{
   run('progress.roads.back=true');assert.equal(run('roadGoal().target'),'westRoad');
   run("progress.star.arrived=true;meetRoad(objectFor('shoalStop0'));mirrorShoals.choose(2)");
   assert.equal(run('roadGoal().target'),'westRoad')
  }
 }
 assert.equal(shoalWalk(8,9).run('roadGoal().target'),'shoalStop8')
});

test('Nine island rivals, rematches, unique shards and healing persist independently of the letter',()=>{
 const {run,settle,chartHost}=shoalWalk(8,8);
 for(const key of run('shoalCrews')){
  const battle=()=>run("meetRoad(objectFor('shoal_"+key+"'));mirrorShoals.engage()");
  battle();settle('shoals:'+key,{won:false});
  assert.equal(run("progress.roads.shoals.rivals.includes('"+key+"')"),false);
  battle();settle('shoals:'+key);battle();settle('shoals:'+key,{checkpoint:false})
 }
 run("for(const o of mirrorShoals.objects().filter(o=>o.kind.startsWith('shoalStar'))){mirrorShoals.meet(o);mirrorShoals.meet(o)}");
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};mirrorShoals.heal()');
 team.roster[0].hp=1;run('mirrorShoals.heal()');assert.equal(run('progress.roads.shoals.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('mirrorShoals.heal()');
 const p=run('restoreRoads(progress).shoals');
 assert.equal(p.used,1);assert.equal(p.rivals.length,9);
 assert.deepEqual([...p.found],Array.from({length:27},(_,i)=>i));
 assert.equal(run('roadGoal().target'),'shoalStop8')
});

function islandStory(letter='sky'){
 const app=world(),{run}=app;
 run(`chart=()=>({});resize=()=>{};starChart=()=>({});
  progress.roads.won.push(9,10);
  progress.roads.shoals=Object.assign(newShoals(),{step:9,letter:'${letter}'});
  Object.assign(progress.dusk,{arrived:true,done:true});
  progress.star.arrived=true;enterRegion('starfall',67,46,'up')`);
 const visit=id=>run("closePanel();interact(objectFor('"+id+"'))");
 const target=id=>assert.equal(run('objective().target'),id);
 const press=(...keys)=>run('['+keys+'].forEach(i=>skyBelow.choose(i))');
 const dial=k=>{
  visit(k);assert.equal(run('modal.type'),'starDial');
  run("traceLine('hint');starGraphs[modal.k].path.slice(1).forEach(traceLine)");
  assert.equal(run('modal.type'),'starLit');
 };
 return {...app,visit,target,press,dial}
}

test('The Sky Below keeps the postmark, individual dial patterns, two gallery locks and both replies',()=>{
 for(const [letter,reply] of [['sky','map'],['sea','warn']]){
  const {run,visit,target,press,dial,settle,writes,requests,solve,back}=islandStory(letter);
  function board(site,index){
   const before=writes.length;
   const saved=run('JSON.stringify(progress.star)');
   visit(site);back();assert.equal(run('JSON.stringify(progress.star)'),saved);
   visit(site);solve(index,'starlight');
   assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),index-2);
   assert.equal(run('modal.letter'),letter);
   assert.deepEqual(JSON.parse(run('JSON.stringify(progress.star)')),writes.at(-1).star);
   visit(site);assert.equal(run('modal.page'),'entry');
   assert.equal(writes.length,before+1)
  }
  target('starIona');visit('skyKite');assert.equal(run('modal'),null);
  assert.equal(run('progress.star.keys.length'),0);
  visit('starIona');assert.match(run('modal.lines[0]'),letter==='sky'?/paper bird/:/paper boat/);
  target('postBench');
  for(const [site,key,index] of [['tideLens','moon',4],['postBench','star'],['skyKite','sun',3]]){
   visit(key);run("startDial('"+key+"')");assert.notEqual(run('modal?.type'),'starDial');
   if(key==='star'){
    const moves=letter==='sky'?[0,2,1]:[1,2,0],before=writes.length;
    visit(site);press(2);assert.equal(run('modal.wrong'),true);
    assert.equal(writes.length,before);press(...moves);press(...moves);
    assert.equal(run('modal.page'),'entry');assert.equal(writes.length,before+1)
   }else board(site,index);
   run('progress.star=restoreStar(progress,true)');
   dial(key);dial(key);
   assert.equal(run('progress.star.tuned.length'),run('progress.star.keys.length'))
  }
  target('dome');visit('dome');target('skyPlate');
  visit('skyStairs');assert.equal(run('scene'),'starGallery');
  visit('skyProjector');assert.equal(run('modal'),null);assert.equal(run('progress.star.projected'),false);
  board('skyPlate',5);target('skyProjector');assert.equal(run('restoreStar(progress,true).plate'),true);
  visit('skyStairs');assert.equal(run('scene'),'starGallery');
  board('skyProjector',6);target('skyStairs');assert.equal(run('restoreStar(progress,true).projected'),true);
  visit('skyStairs');target('lens');assert.equal(run('scene'),'orrery');
  const challenge=()=>{visit('lens');assert.equal(run('modal.page'),'guardian');run('skyBelow.battle()')};
  challenge();settle('star',{won:false});assert.equal(run('progress.star.won'),false);
  challenge();const win=settle('star');assert.equal(win.star.won,true);assert.equal(run('modal.type'),'echo');
  run('progress.star=restoreStar(progress,true)');visit('lens');assert.equal(run('modal.type'),'echo');
  run("hearLyra();while(modal.type==='dialogue')advance();sendEcho('other')");
  assert.equal(run('modal.type'),'starChoice');assert.equal(run('progress.star.done'),false);
  run("sendEcho('"+reply+"');while(modal.type==='dialogue')advance()");
  assert.equal(run('modal.type'),'starEnd');assert.equal(run('restoreStar(progress,true).reply'),reply);
  challenge();settle('star',{checkpoint:false});assert.equal(run('progress.star.reply'),reply);
  assert.equal(requests.length,0);target('exitDome');visit('exitDome');target('skyExit');visit('skyExit');
  target('brass');visit('brass');target('starRiven');visit('starRiven');target('starIona');
  visit('starIona');assert.equal(run('modal.type'),'starEnd');assert.equal(run('roadOpen(11)'),true);
  run("takeRoad(11);leaveRoad(false)");assert.equal(run('scene'),'starfall');
  assert.equal(run('progress.star.medal'),true)
 }
});

test('Mirror Shoals and Starfall preview clues never write scores or open the Observatory early',()=>{
 const {run,writes}=shoalWalk(1,1);
 run("previewMode=true;meetRoad(objectFor('shoalStop1'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.roads.shoals.step'),2);
 run("scene='starfall';progress.star.met=true;skyBelow.meet(objectFor('skyKite'))");
 assert.equal(run('modal.page'),'entry');assert.deepEqual([...run('progress.star.keys')],['sun']);
 run("closePanel();scene='starGallery';skyBelow.meet(objectFor('skyPlate'))");
 assert.equal(run('modal'),null);assert.equal(run('progress.star.plate'),false);
 assert.equal(writes.length,0)
});

test('Mirror Shoals and Starfall recover old clues and preserve separate instrument unlocks and dial tunings',()=>{
 const {run,chartHost}=islandStory();
 const base=JSON.parse(run('JSON.stringify(progress)'));
 Object.assign(base.dusk,{met:true,clock:true,west:true,east:true,won:true,lit:true});
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const starlight={won:all,expert:scores,standard:scores,targets:false,boards:{1:'dial',5:'plate'}};
 for(const [step,count] of [[1,0],[2,1],[4,1],[5,2],[6,2],[7,3],[9,3]]){
  const saved=load({...base,starlight,roads:{...base.roads,shoals:{step,letter:'sky'}}});
  assert.deepEqual(saved.starlight.won,all.slice(0,count));
  assert.deepEqual(saved.starlight.standard.perfect,all.slice(0,count));
  assert.deepEqual(saved.starlight.boards,step<5?starlight.boards:{5:'plate'})
 }
 const tuned=['star','sun','moon'],old={arrived:true,met:true,tuned,won:true,reply:'map'};
 const prior=load({...base,star:old});
 assert.deepEqual(prior.starlight.standard,{won:all,perfect:[]});
 assert.deepEqual(prior.starlight.expert,{won:[],perfect:[]});
 assert.equal(prior.star.reply,'map');assert.equal(prior.star.projected,true);
 const star={...base.star,met:true};
 for(const [extra,ids] of [[{keys:['star']},[]],[{keys:['moon']},[4]],[{keys:['sun']},[3]],
  [{keys:tuned,tuned:['moon'],plate:true,projected:true},[3,4]],[{keys:tuned,tuned,plate:true},[3,4,5]],
  [{keys:tuned,tuned,plate:true,projected:true},[3,4,5,6]]]){
  const saved=load({...base,starlight,star:{...star,...extra}});
  assert.deepEqual(saved.starlight.expert.perfect,[0,1,2,...ids]);
  assert.deepEqual(saved.starlight.boards,ids.includes(5)?{}:{5:'plate'});
  assert.deepEqual(saved.star.tuned,extra.tuned||[]);
  assert.equal(saved.star.medal,false);assert.deepEqual(load(saved).starlight,saved.starlight)
 }
 const invalid=load({...base,star:old,starlight,roads:{won:base.roads.won.slice(0,10),shoals:{step:2}}});
 assert.deepEqual(invalid.starlight.won,[]);assert.equal(invalid.star.arrived,false);
 assert.deepEqual(load({stage:0,starlight}).starlight.won,[])
});

test('Starfall retains old dial, guardian and message saves and rejects inaccessible gallery items',()=>{
 const {run}=islandStory();
 for(const n of [0,1,2,3]){
  const old=run(`restoreStar({star:{arrived:true,met:true,tuned:skyDials.slice(0,${n}),found:true,medal:true}},true)`);
  assert.equal(old.tuned.length,n);assert.equal(old.keys.length,n);assert.equal(old.projected,n===3);
  assert.equal(old.medal,true);assert.equal(old.won,false)
 }
 const saved=run("restoreStar({star:{arrived:true,met:true,tuned:skyDials,won:true,reply:'warn'}},true)");
 assert.equal(saved.done,true);assert.equal(saved.reply,'warn');assert.equal(saved.projected,true);
 const bad=run(`restoreStar({star:{...newStar(),arrived:true,met:true,keys:['moon','moon','sun','rain'],tuned:skyDials,
  plate:true,projected:true,won:true,reply:'map',rivals:['tavi','tavi','esme','bad'],stones:[-1,0,0,15,16,23,26],used:44}},true)`);
 assert.deepEqual([...bad.keys],['sun','moon']);assert.equal(bad.tuned.length,2);
 assert.deepEqual([...bad.rivals],['tavi']);assert.deepEqual([...bad.stones],[0,15]);assert.equal(bad.used,2);
 for(const field of ['plate','projected','won','done'])assert.equal(bad[field],false);
 assert.equal(run("restoreStar(progress,false).arrived"),false)
});

test('Twelve Starfall rivals and 24 meteor fragments settle once and only successful healing consumes a kit',()=>{
 const {run,visit,chartHost,settle}=islandStory();
 for(const area of ['starfall','starGallery']){
  if(area==='starGallery')run("Object.assign(progress.star,{met:true,keys:[...skyDials],tuned:[...skyDials]});interact(objectFor('dome'))");
  for(const a of run('skyBelow.people().filter(a=>a.key)')){
   const id='isles:'+a.key;
   for(const name of plan(id).names)assert.ok(run('Object.hasOwn(images,'+JSON.stringify(name)+')'),id+' preview artwork for '+name);
   assert.equal(plan(id).trainer,a.name);
   const fight=()=>{visit(a.kind);run('skyBelow.engage()')};
   fight();settle(id,{won:false});fight();settle(id);fight();settle(id,{checkpoint:false});
  }
  run('for(const o of skyBelow.items().filter(o=>o.guide)){skyBelow.meet(o);skyBelow.meet(o)}')
 }
 const team={order:['t'],roster:[{code:'t',hp:20,max:20}]};
 chartHost.party=op=>op?false:team;
 run("const towns={refreshAfterBattle(){}};skyBelow.heal()");
 team.roster[0].hp=4;run("skyBelow.heal()");assert.equal(run("progress.star.used"),0);
 chartHost.party=op=>op==='centre'?true:team;
 run("skyBelow.heal()");const saved=run('restoreStar(progress,true)');
 assert.equal(saved.rivals.length,12);assert.equal(saved.used,1);
 assert.deepEqual([...saved.stones],Array.from({length:24},(_,i)=>i));assert.equal(saved.won,false)
});

function trenchWalk(wins=0,step=0,reply='map'){
 const app=world();
 const roads={won:Array.from({length:wins===8?12:11},(_,i)=>i),active:11,beaten:{11:wins},trench:{step}};
 app.run(`scene='trail';world={post:{x:6,y:39}};Object.assign(progress.star,{arrived:true,done:true,reply:'${reply}'});
  progress.roads=restoreRoads({stage:4,roads:${JSON.stringify(roads)}});pearlTrench.setNames()`);
 return app
}

test('The Fourth Knock follows both Starfall answers and requires one relay per checkpoint and the final call',()=>{
 for(const reply of ['map','warn']){
  const {run,requests,settle,writes,back,solve}=trenchWalk(0,0,reply);
  const target=id=>assert.equal(run('roadGoal().target'),id);
  run("meetRoad(objectFor('roadRival'));challengeRoad(11);openPanel('roadBattle',{i:11,n:0});endRouteBattle(11,true)");
  assert.equal(requests.length,0);assert.equal(run('roadWins(11)'),0);
  const attempts=[[1,reply==='map'?0:2,1],[2,0,2,1],[1,reply==='map'?2:0],0,
   1,[0,1,2,0],[1,0,1,2],2,[0,0,0,0,0,0,0,1]];
  for(const [n,keys] of attempts.entries()){
   target('trenchStop'+n);
   if(n===8){run('leaveRoad(true)');assert.notEqual(run('modal?.type'),'dive')}
   const meet=()=>run("meetRoad(objectFor('trenchStop"+n+"'))");
   const before=writes.length;
   meet();
   if(Array.isArray(keys)){
    for(const i of keys)run('pearlTrench.choose('+i+')')
   }else{
    back();target('trenchStop'+n);
    run("meetRoad(objectFor('roadRival"+n+"'));challengeRoad(11)");
    assert.equal(requests.length,0);assert.equal(run('progress.roads.trench.step'),n);
    meet();solve(keys,'pearl');
    assert.equal(run('modal.page'),'entry');assert.equal(writes.at(-1).roads.trench.step,n+1);
    meet()
   }
   assert.equal(writes.length,before+1);
   assert.equal(run('modal.bell'),reply==='map');
   assert.equal(run('modal.page'),'entry','signal '+n);
   assert.equal(run('restoreRoads(progress).trench.step'),n+1);
   if(n===8)break;
   const id='roadRival'+(n||''),battle='route:11'+(n?':'+n:'');
   const engage=()=>run("meetRoad(objectFor('"+id+"'));challengeRoad(11)");
   target(id);engage();settle(battle,{won:false});target(id);
   engage();settle(battle);assert.equal(run('roadWins(11)'),n+1);
   engage();settle(battle,{checkpoint:false});assert.equal(run('roadWins(11)'),n+1)
  }
  target('eastRoad');run('progress.roads=restoreRoads(progress);leaveRoad(true)');
  assert.equal(run('modal.type'),'dive');assert.equal(run('progress.star.reply'),reply)
 }
});

test('Pearl Trench validates old passes, unlocked docks, unique finds and rival marks at every gate',()=>{
 for(let n=0;n<=8;n++){
  const {run}=trenchWalk(n,n);
  const p=run(`Object.assign(progress.roads.trench,{step:${n+2},rivals:['a',...trenchCrews,'ada'],
   found:[-1,0,...Array.from({length:30},(_,i)=>i)],used:90,docks:[-1,0,0,1,2,3,4,5,6,7,8,9]});restoreRoads(progress).trench`);
  assert.equal(p.rivals.length,n===8?10:n+1);assert.equal(p.step,0);
  assert.equal(p.docks.length,n+1);assert.equal(p.used,n===8?28:(n+1)*3);
  assert.equal(p.found.length,p.used);
  run('delete progress.roads.trench;progress.roads=restoreRoads(progress)');
  assert.equal(run('roadWins(11)'),n);assert.equal(run('progress.roads.trench.step'),0);
  if(n<8){
   run("meetRoad(objectFor('trenchPearl"+3*(n+1)+"'));meetRoad(objectFor('trenchDock"+(n+1)+"'))");
   assert.equal(run('progress.roads.trench.found.length+progress.roads.trench.docks.length'),0)
  }else{
   assert.equal(run('roadGoal().target'),'eastRoad');
   run("meetRoad(objectFor('trenchStop0'));pearlTrench.choose(0);pearlTrench.choose(1);progress.roads=restoreRoads(progress);leaveRoad(true)");
   assert.equal(run('modal.type'),'dive')
  }
 }
});

test('Ten optional divers can lose or rematch without spending a kit, adding a checkpoint or duplicating pearls',()=>{
 const {run,settle,chartHost}=trenchWalk(8,8);
 for(const key of run('trenchCrews')){
  const battle=()=>run("meetRoad(objectFor('trench_"+key+"'));pearlTrench.engage()");
  battle();settle('trench:'+key,{won:false});
  assert.equal(run("progress.roads.trench.rivals.includes('"+key+"')"),false);
  battle();settle('trench:'+key);battle();settle('trench:'+key,{checkpoint:false})
 }
 run("for(const o of pearlTrench.objects().filter(o=>o.kind.startsWith('trenchPearl'))){pearlTrench.meet(o);pearlTrench.meet(o)}");
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};pearlTrench.heal()');
 team.roster[0].hp=1;run('pearlTrench.heal()');assert.equal(run('progress.roads.trench.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('pearlTrench.heal()');
 const p=run('restoreRoads(progress).trench');
 assert.equal(p.used,1);assert.equal(p.rivals.length,10);
 assert.deepEqual([...p.found],Array.from({length:28},(_,i)=>i));
 assert.equal(run('roadGoal().target'),'trenchStop8')
});

function quietStory(reply='map'){
 const app=islandStory();
 app.run(`progress.roads.won.push(11);progress.field=fieldRecords();progress.field.cleared.push(11,12);
  Object.assign(progress.star,{done:true,reply:'${reply}'});
  progress.deep.arrived=true;enterRegion('undersea',67,44,'up');
  deepChart=()=>({});`);
 const play=(...keys)=>app.run('['+keys+'].forEach(i=>quietMinute.choose(i))');
 const restore=()=>app.run('progress.deep=restoreDeep(progress,true,progress.star.reply)');
 const pipe=side=>{
  app.visit(side+'Pump');
  assert.equal(app.run('modal.type'),'pump');
  app.run(`for(const i of pumpRoutes[modal.side].path){
   for(let j=0;j<4&&modal.tiles[i]!==pumpRoutes[modal.side].target[i];j++)pumpInput(i)
  }`);
  assert.equal(app.run('pipeFlow(modal).lit'),true);
  return restore().pumps.length
 };
 return {...app,play,restore,pipe}
}

test('The Quiet Minute links each Starfall reply to its pump, rescue, archive recordings and guardian',()=>{
 for(const reply of ['map','warn']){
  const {run,visit,target,play,pipe,restore,settle,requests,back,solve,writes}=quietStory(reply);
  function board(site,index){
   const before=writes.length,saved=run('JSON.stringify(progress.deep)');
   visit(site);back();assert.equal(run('JSON.stringify(progress.deep)'),saved);
   visit(site);solve(index,'pearl');
   assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),index-1);
   assert.deepEqual(JSON.parse(run('JSON.stringify(progress.deep)')),writes.at(-1).deep);
   visit(site);assert.equal(run('modal.page'),'entry');assert.equal(writes.length,before+1)
  }
  const m=reply==='map',first=m?'west':'east',other=m?'east':'west';
  const contact=m?'deepMarina':'deepRiven',job=m?'launchSlip':'gridCabin';
  target(contact);visit('signalLab');assert.equal(run('scene'),'undersea');
  visit(contact);target(job);visit(first+'Pump');assert.equal(run('modal.type'),'dialogue');
  visit(m?'gridCabin':'launchSlip');play(0,1,2);assert.equal(restore().reserve,true);target(job);
  visit(job);play(...(m?[2,0,1,2]:[0,1,2]));
  assert.equal(restore().primed,true);target(first+'Pump');
  visit('oldKey');assert.equal(pipe(first),1);target('timeBell');
  visit('timeBell');run('finishJump()');target('memoryLyra');
  visit(m?'aidDesk':'lastFerry');assert.equal(run('modal.type'),'dialogue');visit('memoryLyra');
  target(m?'aidDesk':'lastFerry');visit(m?'oldBeacon':'oldArena');
  assert.equal(restore().record,false);
  board(m?'aidDesk':'lastFerry',m?3:4);target(m?'lastFerry':'aidDesk');
  visit(m?'oldBeacon':'oldArena');assert.equal(restore().record,false);
  board(m?'lastFerry':'aidDesk',m?4:3);
  assert.equal(restore().aid&&restore().ferry,true);
  visit(m?'oldArena':'oldBeacon');assert.equal(restore().record,false);
  target(m?'oldBeacon':'oldArena');visit(m?'oldBeacon':'oldArena');play(1,0,0,0,1);
  assert.equal(restore().record,true);target('oldHome');visit('oldHome');
  assert.equal(restore().letter,true);visit('goBack');run('finishJump()');
  target(other+'Pump');assert.equal(pipe(other),2);target('signalLab');
  visit('signalLab');target('tapeWest');
  visit('abyss');run('quietMinute.battle()');assert.equal(requests.length,0);
  board(m?'tapeWest':'tapeEast',m?5:6);assert.deepEqual([...restore().seals],[m?'west':'east']);
  visit('abyss');run('quietMinute.battle()');assert.equal(requests.length,0);
  target(m?'tapeEast':'tapeWest');board(m?'tapeEast':'tapeWest',m?6:5);
  assert.deepEqual([...restore().seals],['west','east']);target('abyss');
  visit('abyss');run('while(modal?.type==="dialogue")advance()');
  settle('deep',{won:false});assert.equal(restore().won,false);
  visit('abyss');run('while(modal?.type==="dialogue")advance()');
  settle('deep');assert.equal(run('modal.type'),'resonance');
  assert.equal(restore().won,true);assert.equal(restore().done,false);
  run("hearPulse();while(modal?.type==='dialogue')advance()");
  assert.equal(run('modal.type'),'deepEnd');assert.equal(restore().done,true);
  assert.equal(run('roadOpen(12)'),true);assert.equal(run('progress.star.reply'),reply)
 }
});

test('Pearl Trench and Undersea previews follow clues without writing scores or unlocking the reels early',()=>{
 const {run,writes}=trenchWalk(3,3);
 run("previewMode=true;meetRoad(objectFor('trenchStop3'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.roads.trench.step'),4);
 run("scene='oldtown';Object.assign(progress.deep,{met:true,pumps:['west'],lyra:true});quietMinute.meet(objectFor('aidDesk'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.deep.aid'),true);
 run("closePanel();scene='archive';quietMinute.meet(objectFor('tapeEast'))");
 assert.equal(run('modal'),null);assert.deepEqual([...run('progress.deep.seals')],[]);
 assert.equal(writes.length,0)
});

test('Pearl Trench and Undersea restore each board from story evidence, including legacy passes and rescues',()=>{
 const {run,chartHost}=quietStory();
 const base=JSON.parse(run('JSON.stringify(progress)')),tuned=['star','sun','moon'];
 Object.assign(base.dusk,{met:true,clock:true,west:true,east:true,won:true,lit:true});
 Object.assign(base.star,{met:true,keys:tuned,tuned,plate:true,projected:true,won:true});
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const pearl={won:all,expert:scores,standard:scores,targets:false,boards:{1:'vents',5:'west'}};
 for(const [step,count] of [[0,0],[3,0],[4,1],[5,2],[7,2],[8,3],[9,3]]){
  const saved=load({...base,pearl,roads:{...base.roads,trench:{step}}});
  assert.deepEqual(saved.pearl.won,all.slice(0,count));
  assert.deepEqual(saved.pearl.standard.perfect,all.slice(0,count));
  assert.deepEqual(saved.pearl.boards,step<5?pearl.boards:{5:'west'})
 }
 const pumps=['west','east'],old={arrived:true,met:true,pumps,lyra:true,record:true,won:true,done:true};
 const prior=load({...base,deep:old,roads:{...base.roads,trench:undefined}});
 assert.equal(prior.roads.trench.legacy,true);
 assert.deepEqual(prior.pearl.standard,{won:[3,4,5,6],perfect:[]});
 assert.deepEqual(prior.pearl.expert,{won:[],perfect:[]});
 assert.equal(prior.deep.done,true);assert.deepEqual(load(prior).pearl,prior.pearl);
 const deep={...base.deep,met:true,primed:true,pumps:['west'],lyra:true};
 const rescue={aid:true,ferry:true,record:true};
 for(const [extra,ids] of [[{aid:true},[3]],[{ferry:true},[4]],[{...rescue,seals:pumps},[3,4]],
  [{...rescue,pumps,seals:['east']},[3,4,6]],[{...rescue,pumps,seals:['west']},[3,4,5]],
  [{...rescue,pumps,seals:pumps},[3,4,5,6]]]){
  const saved=load({...base,pearl,roads:{...base.roads,trench:{step:9}},deep:{...deep,...extra}});
  assert.deepEqual(saved.pearl.expert.perfect,[0,1,2,...ids]);
  assert.deepEqual(saved.pearl.boards,ids.includes(5)?{}:{5:'west'});
  assert.equal(saved.deep.won,false);assert.deepEqual(load(saved).pearl,saved.pearl)
 }
 const invalid=load({...base,pearl,deep:old,roads:{won:base.roads.won.slice(0,10),trench:{step:9}}});
 assert.deepEqual(invalid.pearl.won,[]);assert.equal(invalid.deep.arrived,false);
 assert.deepEqual(load({stage:0,pearl}).pearl.won,[])
});

test('Old Undersea passes and rescues migrate once, while reordered and inaccessible progress is discarded',()=>{
 const {run}=quietStory();
 const read=(v,ready=true)=>run('restoreDeep({deep:'+JSON.stringify(v)+'},'+ready+',"map")');
 const old={arrived:true,met:true,pumps:['west','east'],lyra:true,record:true,won:true,done:true,found:true,letter:true};
 const complete=read(old);assert.equal(complete.done,true);assert.equal(complete.letter,true);
 assert.equal(complete.primed&&complete.aid&&complete.ferry,true);
 assert.deepEqual([...complete.seals],['west','east']);
 assert.deepEqual(JSON.parse(JSON.stringify(read(complete))),JSON.parse(JSON.stringify(complete)));
 const earlier=read({...old,won:false});assert.deepEqual([...earlier.seals],[]);assert.equal(earlier.done,false);
 const edited=read({...old,quietVersion:1,primed:false,rivals:['faye','faye','ben','other','cam'],
  drops:[0,0,10,13,20,28,-1],seals:['east','west'],used:30});
 assert.deepEqual([...edited.rivals],['faye']);assert.deepEqual([...edited.drops],[0,10]);
 assert.equal(edited.used,2);assert.equal(edited.done||edited.letter||edited.record,false);
 assert.equal(read(old,false).arrived,false);
 const partial=read({...old,pumps:['west'],rivals:['faye','may','lark'],drops:[21,19],used:-2});
 assert.deepEqual([...partial.rivals],['faye','may']);assert.deepEqual([...partial.drops],[19]);
 assert.equal(partial.won,false);assert.equal(partial.used,0)
});

test('All 14 Undersea rivals, rematches and 28 glass drops keep independent one-time records',()=>{
 const {run,visit,settle,restore,chartHost}=quietStory();
 run(`Object.assign(progress.deep,{met:true,primed:true,pumps:['west','east'],lyra:true,aid:true,ferry:true,record:true})`);
 for(const area of ['undersea','oldtown','archive']){
  run("enterRegion('"+area+"',...deepStops['"+area+"'],'up')");
  for(const a of run('quietMinute.people()')){
   const id='quiet:'+a.key;
   assert.equal(plan(id).trainer,a.name);
   const challenge=()=>{visit(a.kind);run('quietMinute.engage()')};
   challenge();settle(id,{won:false});assert.equal(restore().rivals.includes(a.key),false);
   challenge();settle(id);challenge();settle(id,{checkpoint:false})
  }
  run('for(const o of quietMinute.items().filter(o=>o.guide)){quietMinute.meet(o);quietMinute.meet(o)}')
 }
 const team={order:['t'],roster:[{code:'t',hp:4,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};quietMinute.heal()');assert.equal(restore().used,0);
 chartHost.party=op=>op?true:team;run('quietMinute.heal()');
 const s=restore();
 assert.equal(s.used,1);assert.equal(s.rivals.length,14);
 assert.deepEqual([...s.drops],Array.from({length:28},(_,i)=>i));assert.equal(s.won,false)
});

function riftWalk(wins=0,step=0,reply='map'){
 const app=world();
 const roads={won:Array.from({length:wins===9?13:12},(_,i)=>i),active:12,beaten:{12:wins},rift:{step}};
 app.run(`scene='trail';world={post:{x:226,y:39}};progress.star.reply='${reply}';
  Object.assign(progress.deep,{arrived:true,won:true,done:true});
  progress.roads=restoreRoads({stage:4,roads:${JSON.stringify(roads)}});cinderfallRift.setNames()`);
 return app
}

test('Someone Came Back follows both rescue signals, nine checkpoints and the passenger roll',()=>{
 for(const reply of ['map','warn']){
  const {run,requests,settle,writes,back,solve}=riftWalk(0,0,reply);
  const target=id=>assert.equal(run('roadGoal().target'),id);
  run("meetRoad(objectFor('roadRival'));challengeRoad(12);openPanel('roadBattle',{i:12,n:0});endRouteBattle(12,true)");
  assert.equal(requests.length,0);assert.equal(run('roadWins(12)'),0);
  // Include incorrect attempts, including a wrong final mark.
  const attempts=[[1,0,0,0,1],0,[2,0,1,2],1,[0,1,2],[1,0,2,2,1,0,2,1],[0,1,2,0],2,
   reply==='map'?[2,0,0,1,2]:[2,1,0,0,2],[2,0,2,2,0,1]];
  for(const [n,keys] of attempts.entries()){
   target('riftStop'+n);
   if(n===9){run('leaveRoad(true)');assert.notEqual(run('modal?.type'),'riftLift')}
   const meet=()=>run("meetRoad(objectFor('riftStop"+n+"'))");
   const before=writes.length;
   meet();
   if(Array.isArray(keys)){
    for(const i of keys)run('cinderfallRift.choose('+i+')')
   }else{
    back();target('riftStop'+n);
    run("meetRoad(objectFor('roadRival"+n+"'));challengeRoad(12)");
    assert.equal(requests.length,0);assert.equal(run('progress.roads.rift.step'),n);
    meet();solve(keys,'chime');
    assert.equal(run('modal.page'),'entry');assert.equal(writes.at(-1).roads.rift.step,n+1);
    meet()
   }
   assert.equal(writes.length,before+1);
   assert.equal(run('modal.bell'),reply==='map');
   assert.equal(run('modal.page'),'entry','station '+n);
   assert.equal(run('restoreRoads(progress).rift.step'),n+1);
   if(n===9)break;
   const id='roadRival'+(n||''),battle='route:12'+(n?':'+n:'');
   const engage=()=>run("meetRoad(objectFor('"+id+"'));challengeRoad(12)");
   target(id);engage();settle(battle,{won:false});target(id);
   engage();settle(battle);assert.equal(run('roadWins(12)'),n+1);
   engage();settle(battle,{checkpoint:false});assert.equal(run('roadWins(12)'),n+1)
  }
  target('eastRoad');run('progress.roads=restoreRoads(progress);leaveRoad(true)');
  assert.equal(run('modal.type'),'riftLift');assert.equal(run('progress.star.reply'),reply)
 }
});

test('Rift restores earned passes without inventing crew wins, stamps, stations or kit uses',()=>{
 for(let n=0;n<=9;n++){
  const {run}=riftWalk(n,n);
  const p=run(`Object.assign(progress.roads.rift,{step:${n+2},rivals:['x',...riftCrews,'inez'],
   found:[-1,0,...Array.from({length:35},(_,i)=>i)],used:90,halts:[-1,0,0,1,2,3,4,5,6,7,8,9,10]});restoreRoads(progress).rift`);
  assert.equal(p.step,0);assert.equal(p.rivals.length,n===9?11:n+1);
  assert.equal(p.found.length,3*(n+1));assert.equal(p.used,p.found.length);assert.equal(p.halts.length,n+1);
  run('delete progress.roads.rift;progress.roads=restoreRoads(progress)');
  assert.equal(run('roadWins(12)'),n);assert.equal(run('progress.roads.rift.step'),0);
  if(n<9){
   run("meetRoad(objectFor('riftStamp"+3*(n+1)+"'));meetRoad(objectFor('riftHalt"+(n+1)+"'))");
   assert.equal(run('progress.roads.rift.found.length+progress.roads.rift.halts.length'),0);
   assert.equal(run('roadGoal().target'),'riftStop0')
  }else{
   run("meetRoad(objectFor('riftStop0'));[0,0,0,1].forEach(cinderfallRift.choose);progress.roads=restoreRoads(progress);leaveRoad(true)");
   assert.equal(run('modal.type'),'riftLift');
   assert.equal(run('progress.roads.rift.step'),1)
  }
 }
});

test('Eleven optional crew members and 30 ember stamps have independent one-time records',()=>{
 const {run,settle,chartHost}=riftWalk(9,9);
 for(const key of run('riftCrews')){
  const battle=()=>run("meetRoad(objectFor('rift_"+key+"'));cinderfallRift.engage()");
  battle();settle('rift:'+key,{won:false});
  assert.equal(run("progress.roads.rift.rivals.includes('"+key+"')"),false);
  battle();settle('rift:'+key);battle();settle('rift:'+key,{checkpoint:false})
 }
 run("for(const o of cinderfallRift.objects().filter(o=>o.kind.startsWith('riftStamp'))){cinderfallRift.meet(o);cinderfallRift.meet(o)}");
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};cinderfallRift.heal()');
 team.roster[0].hp=1;run('cinderfallRift.heal()');assert.equal(run('progress.roads.rift.used'),0);
 chartHost.party=op=>op==='centre'?true:team;
 run('cinderfallRift.heal()');
 const p=run('restoreRoads(progress).rift');
 assert.equal(p.used,1);assert.equal(p.rivals.length,11);
 assert.deepEqual([...p.found],Array.from({length:30},(_,i)=>i));
 assert.equal(run('roadGoal().target'),'riftStop9')
});

function bellStory(reply='map'){
 const app=quietStory(reply);
 app.run(`progress.roads.won.push(12);progress.deep.done=true;progress.field.cleared.push(13);
  progress.kiln=newKiln();progress.kiln.arrived=true;kilnChart=()=>({});enterRegion('emberdeep',80,45,'up')`);
 const play=(...keys)=>app.run('['+keys+'].forEach(i=>firstBell.choose(i))');
 const restore=()=>app.run('progress.kiln=restoreKiln(progress,true)');
 return {...app,play,restore}
}

test('The First Bell follows the lighthouse choice, saves repairs, allows a retry and commits one answer',()=>{
 for(const reply of ['map','warn']){
  const {run,visit,play,target,restore,requests,settle,back,solve,writes}=bellStory(reply);
  function board(site,index){
   const before=writes.length,saved=run('JSON.stringify(progress.kiln)');
   visit(site);back();assert.equal(run('JSON.stringify(progress.kiln)'),saved);
   visit(site);solve(index,'chime');
   assert.equal(run('modal.page'),'entry');assert.equal(run('modal.bell'),reply==='map');
   assert.deepEqual(JSON.parse(run('JSON.stringify(progress.kiln)')),writes.at(-1).kiln);
   visit(site);assert.equal(run('modal.page'),'entry');assert.equal(writes.length,before+1)
  }
  target('kilnCinder');visit('glassBench');assert.equal(run('modal.type'),'dialogue');
  visit('kilnCinder');
  visit('westTank');assert.notEqual(run('modal.type'),'tower');
  visit('kilnDoor');assert.equal(run('scene'),'emberdeep');
  for(const side of reply==='map'?['west','east']:['east','west']){
   const west=side==='west',shop=west?'glassBench':'cableBench',tune=west?'tuningFork':'testHammer';
   target(shop);board(shop,west?3:4);
   assert.ok(restore().supply.includes(side));
   target(side+'Tank');visit(tune);assert.equal(run('modal.type'),'dialogue');visit(side+'Tank');
   run('for(let j=0;j<24&&!modal.solved;j++){const [a,b]=nextTowerPour(modal);towerTap(a);towerTap(b)}');
   assert.ok(restore().cooled.includes(side));
   target(tune);visit(tune);play(west?1:2);assert.equal(run('modal.wrong'),true);
   play(...(west?[2,2,2,1]:[0,0,1,2]));
   assert.ok(restore().tuning.includes(side));assert.equal(restore().rung,false)
  }
  target('firstBell');visit('firstBell');run("while(modal?.type==='dialogue')advance();wakeKiln()");
  assert.equal(restore().rung,true);
  target('kilnDoor');visit('kilnDoor');target('hullPrint');
  run('firstBell.battle()');assert.equal(requests.length,0);
  const westFirst=reply==='map';
  board(westFirst?'hullPrint':'echoForge',westFirst?5:6);
  assert.deepEqual([...restore().echoes],[westFirst?'west':'east']);
  run('firstBell.battle()');assert.equal(requests.length,0);
  target(westFirst?'echoForge':'hullPrint');board(westFirst?'echoForge':'hullPrint',westFirst?6:5);
  assert.deepEqual([...restore().echoes],['west','east']);target('bastion');
  run('firstBell.battle()');settle('kiln',{won:false});assert.equal(restore().won,false);
  run('firstBell.battle()');settle('kiln');assert.equal(restore().won,true);
  run("while(modal?.type==='dialogue')advance();sendKiln('invalid')");
  assert.equal(restore().done,false);
  const call=reply==='map'?'home':'below';
  run("sendKiln('"+call+"');openPanel('kilnCall');sendKiln('"+(call==='home'?'below':'home')+"')");
  assert.equal(restore().call,call);assert.equal(restore().done,true);
  assert.equal(run('roadOpen(13)'),true)
 }
});

test('Cinderfall Rift and Emberdeep previews follow signals without writing scores or entering the Crucible early',()=>{
 const {run,writes}=riftWalk(1,1);
 run("previewMode=true;meetRoad(objectFor('riftStop1'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.roads.rift.step'),2);
 run("scene='emberdeep';Object.assign(progress.kiln,{arrived:true,met:true});firstBell.meet(objectFor('cableBench'))");
 assert.equal(run('modal.page'),'entry');assert.deepEqual([...run('progress.kiln.supply')],['east']);
 run("closePanel();scene='crucible';firstBell.meet(objectFor('hullPrint'))");
 assert.equal(run('modal'),null);assert.deepEqual([...run('progress.kiln.echoes')],[]);
 assert.equal(writes.length,0)
});

test('Cinderfall Rift and Emberdeep restore only earned boards on old passes, repairs and Crucible saves',()=>{
 const {run,chartHost}=bellStory();
 const base=JSON.parse(run('JSON.stringify(progress)')),tuned=['star','sun','moon'],both=['west','east'];
 Object.assign(base.dusk,{met:true,clock:true,west:true,east:true,won:true,lit:true});
 Object.assign(base.star,{met:true,keys:tuned,tuned,plate:true,projected:true,won:true});
 Object.assign(base.deep,{met:true,primed:true,pumps:both,lyra:true,aid:true,ferry:true,record:true,seals:both,won:true});
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const chime={won:all,expert:scores,standard:scores,targets:false,boards:{1:'switch',5:'print'}};
 for(const [step,count] of [[0,0],[1,0],[2,1],[3,1],[4,2],[7,2],[8,3],[10,3]]){
  const saved=load({...base,chime,roads:{...base.roads,rift:{step}}});
  assert.deepEqual(saved.chime.won,all.slice(0,count));
  assert.deepEqual(saved.chime.standard.perfect,all.slice(0,count));
  assert.deepEqual(saved.chime.boards,step<4?chime.boards:{5:'print'})
 }
 const old={arrived:true,met:true,cooled:both,rung:true,won:true,done:true,call:'below'};
 const prior=load({...base,kiln:old,roads:{...base.roads,rift:undefined}});
 assert.equal(prior.roads.rift.legacy,true);
 assert.deepEqual(prior.chime.standard,{won:[3,4,5,6],perfect:[]});
 assert.deepEqual(prior.chime.expert,{won:[],perfect:[]});
 assert.equal(prior.kiln.call,'below');assert.deepEqual(load(prior).chime,prior.chime);
 const kiln={...base.kiln,met:true},rung={supply:both,cooled:both,tuning:both,rung:true};
 for(const [extra,ids] of [[{supply:['west']},[3]],[{supply:['east']},[4]],[{supply:both,echoes:both},[3,4]],
  [{...rung,echoes:['east']},[3,4,6]],[{...rung,echoes:['west']},[3,4,5]],[{...rung,echoes:both},[3,4,5,6]]]){
  const saved=load({...base,chime,roads:{...base.roads,rift:{step:10}},kiln:{...kiln,...extra}});
  assert.deepEqual(saved.chime.expert.perfect,[0,1,2,...ids]);
  assert.deepEqual(saved.chime.boards,ids.includes(5)?{}:{5:'print'});
  assert.equal(saved.kiln.won,false);assert.deepEqual(load(saved).chime,saved.chime)
 }
 const invalid=load({...base,chime,kiln:old,roads:{won:base.roads.won.slice(0,11),rift:{step:10}}});
 assert.deepEqual(invalid.chime.won,[]);assert.equal(invalid.kiln.arrived,false);
 assert.deepEqual(load({stage:0,chime}).chime.won,[])
});

test('The First Bell upgrades only earned milestones and filters invalid save records',()=>{
 const {run,restore}=bellStory();
 run("progress.kiln={arrived:true,met:true,cooled:['west'],found:true,token:true}");
 let s=restore();
 assert.deepEqual([...s.supply],['west']);assert.equal(s.tuning.length,0);assert.equal(s.token,true);
 run("progress.kiln={arrived:true,met:true,cooled:['west','east'],rung:true}");
 s=restore();assert.equal(s.tuning.length,2);assert.equal(s.rung,true);assert.equal(s.echoes.length,0);
 run("delete progress.kiln.bellVersion;Object.assign(progress.kiln,{won:true,done:true,call:'below'})");
 s=restore();assert.equal(s.echoes.length,2);assert.equal(s.done,true);assert.equal(restore().call,'below');
 assert.equal(s.rivals.length+s.chips.length,0);
 run("Object.assign(progress.kiln,{supply:[],chips:[0,0,-1,31,32,'1'],rivals:['fake','lux'],used:100})");
 s=restore();assert.equal(s.rung||s.won||s.done,false);assert.equal(s.rivals.length,0);
 assert.deepEqual([...s.chips],[0]);assert.equal(s.used,1)
});

test('The First Bell keeps 16 distinct rivals and 32 chips through losses, rematches and kit use',()=>{
 const {run,visit,restore,settle,chartHost}=bellStory();
 run(`Object.assign(progress.kiln,{met:true,supply:['west','east'],cooled:['west','east'],tuning:['west','east'],rung:true})`);
 for(const area of ['emberdeep','crucible']){
  if(area==='crucible')visit('kilnDoor');
  for(const a of run('firstBell.people()')){
   const id='bell:'+a.key;
   assert.equal(plan(id).trainer,a.name);
   const challenge=()=>{visit(a.kind);run('firstBell.engage()')};
   challenge();settle(id,{won:false});assert.equal(restore().rivals.includes(a.key),false);
   challenge();settle(id);challenge();settle(id,{checkpoint:false})
  }
  run('for(const o of firstBell.items().filter(o=>o.guide)){firstBell.meet(o);firstBell.meet(o)}')
 }
 const team={order:['t'],roster:[{code:'t',hp:4,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};firstBell.heal()');assert.equal(restore().used,0);
 chartHost.party=op=>op?true:team;run('firstBell.heal()');
 const s=restore();
 assert.equal(s.used,1);assert.equal(s.rivals.length,16);
 assert.deepEqual([...s.chips],Array.from({length:32},(_,i)=>i));assert.equal(s.won,false)
});

function petalWalk(wins=0,step=0,call='home'){
 const app=world();
 const roads={won:Array.from({length:wins===9?14:13},(_,i)=>i),active:13,beaten:{13:wins},petal:{step}};
 app.run(`scene='trail';world={post:{x:238,y:40}};
  Object.assign(progress.kiln,{arrived:true,won:true,done:true,call:'${call}'});
  progress.roads=restoreRoads({stage:4,roads:${JSON.stringify(roads)}});moonpetalWay.setNames()`);
 return app
}

test('The Waiting Shore follows either First Bell answer and requires nine wins and a ferry launch',()=>{
 for(const call of ['home','below']){
  const {run,requests,settle,writes,back,solve}=petalWalk(0,0,call),home=call==='home';
  const target=id=>assert.equal(run('roadGoal().target'),id);
  // Include wrong attempts at the tracks, belfry and final ferry signal.
  const a=home?0:2,b=2-a;
  const attempts=[[1,a,a,a,b],[b,a,1,1,1],0,1,[1,b,1],[2,0,1],
   [0,1,0,1,2],[0,2],2,[a,1,b,b,a,1,b,a]];
  for(const [n,keys] of attempts.entries()){
   target('petalStop'+n);
   if(n<9){
    run(`meetRoad(roadRivals()[${n}]);challengeRoad(13);openPanel('roadBattle',{i:13,n:${n}});endRouteBattle(13,true)`);
    assert.equal(requests.length,0);assert.equal(run('roadWins(13)'),n)
   }else{
    run("leaveRoad(true)");assert.notEqual(run('modal?.type'),'moonWay');
    run("openPanel('moonWay');arriveAtSpring()");assert.equal(run('progress.origin.arrived'),false)
   }
   const meet=()=>run("meetRoad(objectFor('petalStop"+n+"'))");
   const before=writes.length;
   meet();
   if(Array.isArray(keys)){
    run('['+keys+'].forEach(moonpetalWay.choose)')
   }else{
    back();target('petalStop'+n);
    assert.equal(run('progress.roads.petal.step'),n);
    meet();solve(keys,'petal');
    assert.equal(run('modal.page'),'entry');assert.equal(writes.at(-1).roads.petal.step,n+1);
    meet()
   }
   assert.equal(writes.length,before+1);
   assert.equal(run('modal.home'),home);
   assert.equal(run('modal.page'),'entry','stop '+n);
   assert.equal(run('restoreRoads(progress).petal.step'),n+1);
   if(n===9)break;
   const id='roadRival'+(n||''),battle='route:13'+(n?':'+n:'');
   const engage=()=>run("meetRoad(objectFor('"+id+"'));challengeRoad(13)");
   target(id);engage();settle(battle,{won:false});target(id);
   assert.equal(run('modal.page'),'regroup');assert.equal(run('modal.zone'),n);
   engage();settle(battle);engage();settle(battle,{checkpoint:false});
   assert.equal(run('roadWins(13)'),n+1)
  }
  target('eastRoad');run('progress.roads=restoreRoads(progress);leaveRoad(true)');
  assert.equal(run('modal.type'),'moonWay');assert.equal(run('progress.kiln.call'),call)
 }
});

test('Moonpetal keeps legacy crossings and rejects out-of-reach pearls, pavilions and rivals',()=>{
 for(let n=0;n<=9;n++){
  const {run}=petalWalk(n,n);
  const p=run(`Object.assign(progress.roads.petal,{step:${n+2},rivals:['x',...petalCrew,'nellie'],
   found:[-1,0,...Array.from({length:35},(_,i)=>i)],used:90,halts:[-1,0,0,1,2,3,4,5,6,7,8,9,10]});restoreRoads(progress).petal`);
  assert.equal(p.step,0);assert.equal(p.rivals.length,n+1+Number(n>=4)+Number(n===9));
  assert.equal(p.found.length,3*(n+1)+Number(n>=2)+Number(n>=6));
  assert.equal(p.used,p.found.length);assert.equal(p.halts.length,n+1);
  run('delete progress.roads.petal;progress.roads=restoreRoads(progress)');
  assert.equal(run('roadWins(13)'),n);assert.equal(run('progress.roads.petal.step'),0);
  if(n<9){
   run("meetRoad(objectFor('petalPearl"+3*(n+1)+"'));meetRoad(objectFor('petalHalt"+(n+1)+"'))");
   assert.equal(run('progress.roads.petal.found.length+progress.roads.petal.halts.length'),0);
   assert.equal(run('roadGoal().target'),'petalStop0')
  }else{
   run("meetRoad(objectFor('petalStop0'));[0,0,0,2].forEach(moonpetalWay.choose);progress.roads=restoreRoads(progress);leaveRoad(true)");
   assert.equal(run('modal.type'),'moonWay');assert.equal(run('progress.roads.petal.step'),1)
  }
 }
});

test('Dew Pearl choices preserve earlier kits, count all finds and resume unclaimed milestones',()=>{
 const {run,chartHost}=petalWalk(9,9);
 run('Object.assign(progress.roads.petal,{found:Array.from({length:15},(_,i)=>i),used:14});delete progress.roads.petal.choices;progress.roads=restoreRoads(progress)');
 assert.deepEqual([...run('progress.roads.petal.choices')],['kit']);
 assert.equal(run('progress.roads.petal.used'),14);
 run("meetRoad(objectFor('petalPearl15'));moonpetalWay.key('2')");
 assert.equal(run('modal.problem'),true);
 assert.deepEqual([...run('restoreRoads(progress).petal.choices')],['kit','pending']);
 const receipts=[];
 chartHost.pearlReward=(count,choice)=>{receipts.push([count,choice]);return choice};
 run("progress.roads=restoreRoads(progress);openPanel('petalCard',{page:'find',count:16,n:12});moonpetalWay.key('2');moonpetalWay.key('3')");
 assert.deepEqual(receipts,[[16,'crystal']]);
 run("for(let n=16;n<32;n++){meetRoad(objectFor('petalPearl'+n));if(modal.count)moonpetalWay.key(n===23?'3':'1')}");
 const restored=run('progress.roads.petal.used=99;restoreRoads(progress).petal');
 assert.equal(restored.found.length,32);
 assert.equal(restored.used,30);
 assert.deepEqual([...restored.choices],['kit','crystal','xp_refined','kit']);
 assert.deepEqual(receipts,[[16,'crystal'],[24,'xp_refined'],[32,'kit']]);
});

test('All 12 shore challengers and 32 Dew Pearls settle once and do not replace the ferry',()=>{
 const {run,settle,chartHost}=petalWalk(9,9);
 for(const rival of run('moonpetalWay.people()')){
  const id='petal:'+rival.key;
  assert.equal(plan(id).trainer,rival.name);
  const battle=()=>run("meetRoad(objectFor('"+rival.kind+"'));moonpetalWay.engage()");
  battle();settle(id,{won:false});
  assert.equal(run('modal.page'),'regroup');assert.equal(run('modal.zone'),rival.zone);
  assert.equal(run("progress.roads.petal.rivals.includes('"+rival.key+"')"),false);
  battle();settle(id);battle();settle(id,{checkpoint:false})
 }
 run("for(const o of moonpetalWay.objects().filter(o=>o.kind.startsWith('petalPearl'))){moonpetalWay.meet(o);moonpetalWay.meet(o)}");
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};moonpetalWay.heal()');
 team.roster[0].hp=1;run('moonpetalWay.heal()');assert.equal(run('progress.roads.petal.used'),0);
 chartHost.party=op=>op?op==='centre':team;
 run('moonpetalWay.heal()');
 const p=run('restoreRoads(progress).petal');
 assert.equal(p.used,1);assert.equal(p.rivals.length,12);
 assert.deepEqual([...p.found],Array.from({length:32},(_,i)=>i));assert.equal(run('roadGoal().target'),'petalStop9')
});

function springWalk(call='home'){
 const ctx=bellStory();
 ctx.run(`scene=progress.area='wellspring';progress.roads.won.push(13);progress.field.cleared.push(14);
  Object.assign(progress.kiln,{done:true,call:'${call}'});
  progress.origin={...newOrigin(),arrived:true};meetOrigin(objectFor(sentHome()?'springLyra':'springRiven'))`);
 return ctx
}
test('The Unsent Letter follows the call, restores each page, gates the shrines and supports replay',()=>{
 for(const call of ['home','below']){
  const {run,solve,writes,back,settle}=springWalk(call),home=call==='home';
  const visit=n=>run("interact(objectFor('letterStop"+n+"'))");
  visit(4);assert.equal(run('modal.type'),'dialogue');
  run("openReflection('west');springLetters.choose(-1)");assert.equal(run('modal.type'),'dialogue');
  visit(0);run('springLetters.choose(1)');assert.equal(run('modal.miss'),true);
  let count=0;
  for(const n of home?[0,1,2,3,4]:[0,2,1,3,4]){
   assert.equal(run('originGoal().target'),'letterStop'+n);
   const before=writes.length,saved=run('JSON.stringify(progress.origin)');
   visit(n);
   if(n===0){
    run('['+(home?[0,1,2]:[2,1,0])+'].forEach(springLetters.choose)')
   }else{
    back();assert.equal(run('JSON.stringify(progress.origin)'),saved);
    run("meetOrigin(objectFor('northMirror'))");assert.equal(run('modal.type'),'dialogue');
    visit(n);solve(n+2,'petal')
   }
   assert.equal(run('modal.page'),'entry');assert.equal(run('modal.n'),n);
   assert.equal(run('modal.home'),home);assert.equal(writes.at(-1).origin.letters,++count);
   assert.ok(writes.at(-1).origin.landings.includes(n+1));
   run('progress.origin=restoreOrigin(progress,true,progress.kiln.call)');
   assert.equal(run('progress.origin.letters'),count);
   visit(n);assert.equal(run('modal.replay'),true);assert.equal(writes.length,before+1)
  }
  assert.equal(run('progress.origin.landings.length'),6);
  assert.equal(run('originGoal().target'),home?'westMirror':'eastMirror');
  for(const bank of home?['west','east','north']:['east','west','north']){
   run("meetOrigin(objectFor(originGoal().target))");assert.equal(run('modal.type'),'mirrorWalk');
   assert.equal(run('modal.bank'),bank);
   run('for(let i=0;i<32&&!modal.solved;i++)reflectMove(gardenHint(modal.cfg,modal.pos))');
   assert.equal(run('modal.solved'),true)
  }
  run("images.Solmystra={};originChart=()=>({});nextReflection();bridgeArrived();meetOrigin(objectFor('sourceGate'))");
  const fight=()=>run("meetOrigin(objectFor('keeperLight'));while(modal?.type==='dialogue')advance()");
  fight();settle('origin',{won:false});assert.equal(run('progress.origin.won'),false);
  fight();settle('origin');assert.equal(run('progress.origin.won'),true);
  run("while(modal?.type==='dialogue')advance();tapSpring();tapSpring();hearAnswer()");
  assert.equal(run('progress.origin.answer'),false);
  run("tapSpring();hearAnswer();while(modal?.type==='dialogue')advance();takeSkyKey();while(modal?.type==='dialogue')advance()");
  assert.equal(run('modal.type'),'originEnd');assert.equal(run('progress.origin.done'),true);
  assert.equal(run('roadOpen(14)'),true);assert.equal(run('progress.kiln.call'),call)
 }
});

test('Moonpetal and Wellspring previews follow the bell without recording scores or unlocking later letters',()=>{
 const {run,writes}=petalWalk(2,2,'below');
 run("previewMode=true;meetRoad(objectFor('petalStop2'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.roads.petal.step'),3);
 run("scene='wellspring';Object.assign(progress.origin,{arrived:true,met:true,letters:1});springLetters.meet(objectFor('letterStop1'))");
 assert.equal(run('modal.type'),'dialogue');assert.equal(run('progress.origin.letters'),1);
 run("springLetters.meet(objectFor('letterStop2'))");
 assert.equal(run('modal.page'),'entry');assert.equal(run('progress.origin.letters'),2);
 assert.deepEqual([...run('progress.origin.landings')],[0,3]);assert.equal(writes.length,0)
});

test('Moonpetal and Wellspring recover both letter orders, old shrines and independent score and road records',()=>{
 const {run,chartHost}=bellStory();
 const base=JSON.parse(run('JSON.stringify(progress)')),tuned=['star','sun','moon'],both=['west','east'];
 Object.assign(base.dusk,{met:true,clock:true,west:true,east:true,won:true,lit:true});
 Object.assign(base.star,{met:true,keys:tuned,tuned,plate:true,projected:true,won:true});
 Object.assign(base.deep,{met:true,primed:true,pumps:both,lyra:true,aid:true,ferry:true,record:true,seals:both,won:true});
 Object.assign(base.kiln,{met:true,supply:both,cooled:both,tuning:both,rung:true,echoes:both,won:true,done:true,call:'home'});
 base.roads.won.push(13);
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const petal={won:all,expert:scores,standard:scores,targets:false,boards:{1:'lily',3:'glass'}};
 for(const [step,count] of [[0,0],[2,0],[3,1],[4,2],[8,2],[9,3],[10,3]]){
  const saved=load({...base,petal,roads:{...base.roads,petal:{step}}});
  assert.equal(saved.roads.petal.step,step);assert.deepEqual(saved.petal.won,all.slice(0,count));
  assert.deepEqual(saved.petal.standard.perfect,all.slice(0,count));
  assert.deepEqual(saved.petal.boards,step<4?petal.boards:{3:'glass'})
 }
 for(const call of ['home','below']){
  const kiln={...base.kiln,call},home=call==='home';
  const old={arrived:true,met:true,lit:[home?'west':'east']};
  const prior=load({...base,kiln,origin:old,roads:{...base.roads,petal:undefined}});
  assert.equal(prior.roads.petal.legacy,true);
  assert.deepEqual(prior.petal.standard,{won:[3,4,5,6],perfect:[]});
  assert.deepEqual(prior.petal.expert,{won:[],perfect:[]});
  assert.equal(prior.origin.letters,5);assert.deepEqual(load(prior).petal,prior.petal);
  for(let letters=0;letters<=5;letters++){
   const origin={...old,letterVersion:1,letters};
   const saved=load({...base,petal,kiln,origin,roads:{...base.roads,petal:{step:10}}});
   const ids=letters===2&&!home?[0,1,2,4]:all.slice(0,Math.max(3,letters+2));
   assert.deepEqual(saved.petal.expert.perfect,ids);
   assert.deepEqual(saved.petal.boards,ids.includes(3)?{}:{3:'glass'});
   assert.deepEqual(saved.origin.lit,letters===5?old.lit:[]);
   assert.equal(saved.origin.won,false);assert.deepEqual(load(saved).petal,saved.petal)
  }
 }
 const invalid=load({...base,petal,roads:{won:base.roads.won.slice(0,12),petal:{step:10}}});
 assert.deepEqual(invalid.petal.won,[]);assert.equal(invalid.origin.arrived,false);
 assert.deepEqual(load({stage:0,petal}).petal.won,[])
});

test('Wellspring keeps old shrine, victory and sky key checkpoints and rejects impossible new combinations',()=>{
 const {run}=springWalk();
 const read=patch=>run(`restoreOrigin({origin:{arrived:true,met:true,lit:['west','east','north'],bridge:true,won:true,
  knocks:3,answer:true,done:true,...${JSON.stringify(patch)}}},true,'home')`);
 for(const patch of [{},{letterVersion:1,letters:5}]){
  const complete=read(patch);assert.equal(complete.done,true);assert.equal(complete.letters,5)
 }
 assert.equal(read({lit:['west']}).lit.length,1);
 assert.equal(read({lit:[]}).letters,0);
 for(const letters of [-1,2,4,6,'5',null]){
  const s=read({letterVersion:1,letters});
  assert.equal(s.lit.length,0);assert.equal(s.bridge||s.won||s.answer||s.done,false)
 }
 const s=read({rivals:['teo','teo','fake'],stamps:[31,0,31,-1,32],used:9,landings:[-1,3,3,6]});
 assert.deepEqual([...s.rivals],['teo']);assert.deepEqual([...s.stamps],[0,31]);
 assert.equal(s.used,2);assert.deepEqual([...s.landings],[0,3]);
 assert.equal(run("restoreOrigin(progress,false,'home').arrived"),false);
 assert.equal(read({lit:['east','west','north']}).bridge,false)
});

test('Wellspring rivals, losses, retries, rematches and one-time stamp kits cannot change the letter',()=>{
 const {run,settle,chartHost}=springWalk(),squads=new Set();
 for(const rival of run('springLetters.people()')){
  const id='spring:'+rival.key,team=plan(id);
  assert.equal(team.trainer,rival.name);assert.equal(new Set(team.names).size,3);squads.add(team.names.join());
  const battle=()=>run("interact(objectFor('"+rival.kind+"'));springLetters.engage()");
  battle();settle(id,{won:false});
  assert.equal(run('modal.page'),'regroup');assert.equal(run('modal.zone'),rival.zone);
  battle();settle(id);battle();settle(id,{checkpoint:false})
 }
 assert.equal(squads.size,16);
 run("for(const o of springLetters.items().filter(o=>o.guide)){springLetters.meet(o);springLetters.meet(o)}");
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};springLetters.heal()');
 team.roster[0].hp=1;run('springLetters.heal()');assert.equal(run('progress.origin.used'),0);
 chartHost.party=op=>op?op==='centre':team;run('springLetters.heal()');
 const s=run("restoreOrigin(progress,true,'home')");
 assert.equal(s.used,1);assert.equal(s.rivals.length,16);assert.equal(s.letters,0);
 assert.deepEqual([...s.stamps],Array.from({length:32},(_,i)=>i));
 assert.equal(run('originGoal().target'),'letterStop0');
 run("previewMode=true;springLetters.heal();interact(objectFor('spring_suki'));springLetters.engage()");
 settle('spring:suki',{practice:true});assert.equal(run('progress.origin.used'),1)
});

function dawnWalk(wins=0,call='home'){
 const app=world();
 const roads={won:Array.from({length:wins===10?15:14},(_,i)=>i),active:14,beaten:{14:wins}};
 app.run(`scene='trail';world={post:{x:292,y:73}};
  Object.assign(progress.kiln,{arrived:true,won:true,done:true,call:'${call}'});
  Object.assign(progress.origin,{arrived:true,won:true,done:true});
  progress.roads=restoreRoads({stage:4,roads:${JSON.stringify(roads)}});dawnAscent.setNames()`);
 return app
}

test('Dawn Ascent needs ten restored memories and ten wins on either signal path, with Riven optional',()=>{
 for(const call of ['home','below']){
  const {run,requests,settle,solve,back,writes}=dawnWalk(0,call),home=call==='home';
  const target=id=>assert.equal(run('roadGoal().target'),id);
  const a=home?0:2,b=2-a;
  const attempts=[[1,a,a,a,b],0,home?[1,2,2,1]:[1,2,2,2,1],[2,1,2,0,1],1,
   [a,b,a,1,b,1],[1,2,2,2,1],[0,1,a,1,b],2,[2,0,1,2]];
  for(const [n,keys] of attempts.entries()){
   target('dawnStop'+n);
   run(`meetRoad(roadRivals()[${n}]);challengeRoad(14);openPanel('roadBattle',{i:14,n:${n}});endRouteBattle(14,true)`);
   run("meetRoad(objectFor('dawn_riven'));dawnAscent.engage();leaveRoad(true)");
   assert.equal(requests.length,0);assert.equal(run('roadWins(14)'),n);
   assert.notEqual(run('modal?.type'),'ascentFilm');
   const meet=()=>run("meetRoad(objectFor('dawnStop"+n+"'))");
   const before=writes.length;
   meet();
   if(Array.isArray(keys))run('['+keys+'].forEach(dawnAscent.choose)');
   else{
    back();target('dawnStop'+n);assert.equal(run('progress.roads.dawn.step'),n);
    meet();solve(keys,'dawn');assert.equal(writes.at(-1).roads.dawn.step,n+1);
    assert.equal(run('modal.page'),'entry');
    meet();assert.equal(run('modal.replay'),true)
   }
   assert.equal(writes.length,before+1);
   assert.equal(run('modal.home'),home);
   assert.equal(run('modal.page'),'entry','stop '+n);
   assert.equal(run('restoreRoads(progress).dawn.step'),n+1);
   const id='roadRival'+(n||''),battle='route:14'+(n?':'+n:'');
   const engage=()=>run("meetRoad(objectFor('"+id+"'));challengeRoad(14)");
   target(id);engage();settle(battle,{won:false});target(id);
   assert.equal(run('modal.page'),'regroup');assert.equal(run('modal.zone'),n);
   engage();settle(battle);engage();settle(battle,{checkpoint:false});
   assert.equal(run('roadWins(14)'),n+1)
  }
  target('eastRoad');run('progress.roads=restoreRoads(progress);leaveRoad(true)');
  assert.equal(run('modal.type'),'ascentFilm');assert.equal(run('progress.roads.dawn.riven'),false)
 }
});

test('Dawn legacy saves, locked islands and duplicate rewards respect existing checkpoints',()=>{
 for(let n=0;n<=10;n++){
  const {run}=dawnWalk(n);
  assert.equal(run('progress.roads.dawn.step'),n);
  assert.equal(run('roadGoal().target'),n===10?'eastRoad':'dawnStop'+n);
  const p=run(`Object.assign(progress.roads.dawn,{step:${n+2},riven:true,found:[...Array(32).keys(),0,33,-1],
   rivals:[...dawnCrew,'lux','riven'],used:100,halts:[...Array(13).keys(),2]});restoreRoads(progress).dawn`);
  assert.equal(p.riven,n===10);assert.equal(p.step,n);
  assert.equal(p.rivals.length,[0,2,3,5,7,9].filter(x=>x<=n).length);
  assert.equal(p.halts.length,Math.min(n+1,10));assert.equal(p.used,p.found.length);
  assert.equal(p.found.length,Math.min(n+1,10)*3+Number(n>=3)+Number(n>=7))
 }
});

test('Six sky crews and Riven settle once each, independently of 32 Wind Feathers and field kits',()=>{
 const {run,settle,chartHost}=dawnWalk(10);
 for(const rival of run('dawnAscent.people()')){
  const id='dawn:'+rival.key;
  assert.equal(plan(id).trainer,rival.name);
  const battle=()=>run("meetRoad(objectFor('"+rival.kind+"'));dawnAscent.engage()");
  battle();settle(id,{won:false});
  assert.equal(run('modal.page'),'regroup');assert.equal(run('modal.zone'),rival.zone);
  battle();settle(id);battle();settle(id,{checkpoint:false})
 }
 run("for(const o of dawnAscent.objects().filter(o=>o.kind.startsWith('dawnFeather'))){dawnAscent.meet(o);dawnAscent.meet(o)}");
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 run('const towns={refreshAfterBattle(){}};dawnAscent.heal()');
 team.roster[0].hp=1;run('dawnAscent.heal()');assert.equal(run('progress.roads.dawn.used'),0);
 chartHost.party=op=>op?op==='centre':team;
 run('dawnAscent.heal()');
 const p=run('restoreRoads(progress).dawn');
 assert.equal(p.used,1);assert.equal(p.rivals.length,6);assert.equal(p.riven,true);
 assert.deepEqual([...p.found],Array.from({length:32},(_,i)=>i));assert.equal(run('roadGoal().target'),'eastRoad')
});

// Start from the production Dawn Ascent checkpoint. Keep the real story and
// card actions, omitting canvas artwork and the walk to each interaction.
function citadelWalk(call='home'){
 const game=world(),{run,writes,chartHost}=game;
 run(`chart=()=>({});resize=()=>{};previewFinale();previewMode=finalePreview=false;
  progress.kiln.call='${call}';progress.origin.lit=shrineOrder(progress.kiln.call);
  progress.roads.won.push(14);progress.finale.arrived=true;enterRegion('awakening',36,52,'up');
  const towns={positions:()=>[],blockDeparture:()=>false,beforeBattle:()=>true,refreshAfterBattle(){}};
  const cream='',aqua='',gold='',ink='',border='',openAtlas=()=>{},closeButton=()=>{};
  const centered=()=>({x:0,y:0,w:390,h:190,cx:195,b:190}),copy=[];
  const text=t=>copy.push(t),button=(x,y,w,h,label,fn,style)=>buttons.push({label,fn,style});
  const renderCard=()=>{buttons=[];copy.length=0;
   if(modal.type==='map')lastKnock.map(modal);else lastKnock.card(modal);
   return copy.join(' ')};
  const selectCard=label=>{
   renderCard();const a=buttons.find(b=>b.label===label&&b.style!=='off');
   if(!a)throw Error('Missing '+label+' on '+(modal.page||modal.type));
   a.fn()
  };`);
 chartHost.read=()=>JSON.stringify(writes.at(-1));
 const visit=kind=>run("closePanel();interact(objectFor('"+kind+"'))");
 const select=label=>run('selectCard('+JSON.stringify(label)+')');
 const target=id=>assert.equal(run('finaleGoal().target'),id);
 const reload=()=>run('progress=readProgress();progress.finale');
 return {...game,visit,target,select,reload}
}

test('The Fourth Knock follows both signals through five clues, three anchors and both homecomings',()=>{
 for(const call of ['home','below']){
  const {run,visit,target,select,reload,settle,writes,requests,chartHost,solve,back}=citadelWalk(call);
  const home=call==='home',guide=home?'skyLyra':'skyRiven';
  const anchors=home?['reef','crater','hollow']:['hollow','crater','reef'];
  const bell=['Ring','Ring','Ring',home?'Home':'Below'];
  target(guide);visit(home?'skyRiven':'skyLyra');target(guide);
  visit('knockSite0');assert.equal(run('modal.type'),'dialogue');
  visit(guide);visit('knockSite2');assert.equal(run('modal.type'),'dialogue');
  for(let n=0;n<5;n++){
   const id='knockSite'+n;
   target(id);visit(n<3?'skyDoor':'skyKeeper');
   assert.equal(run('modal.type'),'dialogue');assert.equal(requests.length,0);
   visit(id);const before=writes.length;
   run('[-1,3,1.5,"1"].forEach(lastKnock.tap)');
   if(n===0){
    select('Home');assert.equal(run('modal.miss'),true);target(id);
    assert.equal(writes.length,before);
    bell.forEach(select)
   }else{
    back();target(id);
    assert.equal(run('progress.finale.echoes'),n);assert.equal(writes.length,before);
    visit(id);solve(n+2,'dawn')
   }
   assert.equal(run('modal.page'),'memory');
   assert.equal(writes.length,before+1);assert.equal(reload().echoes,n+1);
   visit(id);assert.equal(run('modal.replay'),true);
   select('Play again');
   if(n===0)bell.forEach(select);
   else{assert.equal(run('modal.practice'),n+2);back()}
   assert.equal(writes.length,before+1,'replay cannot duplicate an echo');
   if(n<3){
    const anchor=anchors[n]+'Anchor';
    target(anchor);visit(anchor);
    run("for(let j=0;j<9&&!modal.solved;j++){lockMove('hint');lockMove(modal.hint)}");
    assert.deepEqual([...reload().seals],['reef','crater','hollow'].filter(a=>anchors.slice(0,n+1).includes(a)));
    if(n===2){
     target('skyDoor');visit('skyDoor');assert.equal(run('modal.type'),'openingFilm');
     run('enterSkyVault()');assert.equal(reload().open,true);assert.equal(run('scene'),'skyvault')
    }
   }
  }
  const battle=()=>{target('skyKeeper');visit('skyKeeper');run('modal.fn()')};
  battle();settle('finale',{won:false});assert.equal(run('modal.page'),'regroup');
  assert.equal(reload().won,false);run('lastKnock.reward()');assert.equal(run('modal.page'),'regroup');
  battle();settle('finale');assert.equal(reload().won,true);
  assert.match(run("modal.lines.join(' ')"),/Room for one more/);
  run("modal.fn()");assert.equal(run('modal.page'),'stone');
  for(const [status,line] of [['issued',/1 Radiant Stone/],['spent',/already used/],['guest',/guest/i],
    ['retry',/retry/i],['unsaved',/Unable to save/]]){
   chartHost.stoneStatus=()=>status;assert.match(run('renderCard()'),line)
  }
  const ending=home?'sky':'sea';
  select('Choose a way home');run("chooseHomeward('"+ending+"');finalWindow();knockBack();finishCredits()");
  const s=reload();assert.equal(s.done,true);assert.equal(s.choice,ending);
  assert.equal(run('modal.type'),'finaleEnd');
  const before=writes.length;
  run('beginReturn();finalWindow();knockBack();finishCredits()');
  assert.equal(writes.length,before,'the credits cannot reissue the first clear')
 }
});

test('All 12 Citadel and Vault squads can be retried and 24 keepsakes give one kit each',()=>{
 const {run,visit,select,settle,chartHost,writes,reload}=citadelWalk(),species=new Set();
 for(const inner of [false,true]){
  if(inner)run("Object.assign(progress.finale,{met:true,open:true,seals:[...anchorIds],echoes:3});enterRegion('skyvault',13,19,'up')");
  const rivals=run('lastKnock.people()'),finds=run("lastKnock.items().filter(o=>o.guide)");
  assert.equal(rivals.length,inner?4:8);assert.equal(finds.length,2*rivals.length);
  for(const rival of rivals){
   const id='vault:'+rival.n,team=plan(id);
   assert.equal(team.trainer,rival.name);assert.equal(team.names.length,3);
   team.names.forEach(name=>species.add(name));
   const battle=()=>{visit(rival.kind);run('lastKnock.engage()')};
   battle();settle(id,{won:false});assert.equal(run('modal.page'),'regroup');
   assert.equal(run('progress.finale.rivals.includes('+rival.n+')'),false);
   battle();settle(id);battle();settle(id,{checkpoint:false});
   assert.equal(run('modal.page'),'win')
  }
  for(const o of finds){
   const before=writes.length;
   visit(o.kind);run('lastKnock.meet(modal.o)');
   assert.equal(writes.length,before+1);assert.equal(run("objectFor('"+o.kind+"')"),undefined)
  }
 }
 assert.equal(species.size,36);
 select('Read the last name');assert.equal(run('modal.page'),'secret');assert.match(run('renderCard()'),/Krakenor/);
 const s=reload();assert.deepEqual([...s.rivals],Array.from({length:12},(_,i)=>i));
 assert.deepEqual([...s.tokens],Array.from({length:24},(_,i)=>i));assert.equal(s.won,false);
 const team={order:['a'],roster:[{code:'a',hp:8,max:8}]};
 chartHost.party=op=>op?false:team;
 const heal=()=>{run("openPanel('map',{tab:4})");select('Heal · Kit ×24')};
 heal();team.roster[0].hp=1;heal();assert.equal(run('progress.finale.used'),0);
 chartHost.party=op=>op?op==='centre':team;
 run("openPanel('map',{tab:4})");select('Rest in vault');assert.equal(run('progress.finale.used'),0);
 heal();assert.equal(reload().used,1);assert.equal(run('progress.finale.echoes'),3)
});

test('Dawn clears follow the tower memories and vault clues, without granting mastery on old saves',()=>{
 const {run,chartHost}=citadelWalk();
 const base=JSON.parse(run('JSON.stringify(progress)'));
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(run('JSON.stringify(readProgress())'))
 }
 const all=[0,1,2,3,4,5,6],scores={won:all,perfect:all};
 const dawn={won:all,expert:scores,standard:scores,targets:false,boards:{1:'falls',6:'chain'}};
 for(let step=0;step<=10;step++){
  const roads={...base.roads,won:base.roads.won.slice(0,14),beaten:{14:Math.max(0,step-1)},dawn:{step}};
  const restored=load({...base,dawn,roads}),count=[2,5,9].filter(at=>step>=at).length;
  assert.equal(restored.roads.dawn.step,step);
  assert.deepEqual(restored.dawn.won,all.slice(0,count));
  assert.deepEqual(restored.dawn.expert.perfect,all.slice(0,count));
  assert.deepEqual(restored.dawn.boards,step<5?dawn.boards:{6:'chain'})
 }
 const old={arrived:true,met:true,seals:['reef','crater','hollow'],open:true,choice:'sky',won:true,done:true};
 const prior=load({...base,dawn:undefined,finale:old});
 assert.equal(prior.finale.done,true);assert.equal(prior.finale.choice,'sky');
 assert.deepEqual(prior.dawn.standard,{won:all,perfect:[]});
 assert.deepEqual(prior.dawn.expert,{won:[],perfect:[]});
 assert.deepEqual(load(prior).dawn,prior.dawn);
 for(let echoes=0;echoes<=5;echoes++){
  const finale={...old,knockVersion:1,echoes};
  const restored=load({...base,dawn,finale});
  const ids=all.slice(0,Math.max(3,echoes+2));
  assert.deepEqual(restored.dawn.standard.perfect,ids);
  assert.deepEqual(restored.dawn.boards,echoes<5?{6:'chain'}:{});
  assert.equal(restored.finale.done,echoes===5);
  assert.deepEqual(load(restored).dawn,restored.dawn)
 }
 assert.deepEqual(load({stage:0,dawn}).dawn.won,[])
});

test('Dawn previews advance the current tower or signal without writing a quest clear',()=>{
 const road=dawnWalk(1,'below');
 road.run("previewMode=true;meetRoad(objectFor('dawnStop1'))");
 assert.equal(road.run('modal.page'),'entry');assert.equal(road.run('progress.roads.dawn.step'),2);
 assert.equal(road.writes.length,0);
 const {run,visit,writes}=citadelWalk();
 const before=writes.length;
 run("previewMode=true;Object.assign(progress.finale,{met:true,seals:['reef'],echoes:1})");
 visit('knockSite2');assert.equal(run('modal.type'),'dialogue');
 visit('knockSite1');assert.equal(run('modal.page'),'memory');
 assert.equal(run('progress.finale.echoes'),2);assert.equal(writes.length,before)
});

test('Old and untrusted Sky Vault checkpoints cannot invent a clear or import locked finds',()=>{
 const {run}=citadelWalk();
 const restored=(changes={},ready=true)=>run(`restoreFinale({finale:{
  arrived:true,met:true,seals:['reef','crater','hollow'],open:true,won:true,choice:'sea',done:true,
  ...${JSON.stringify(changes)}}},${ready})`);
 const old=restored();assert.equal(old.echoes,5);assert.equal(old.done,true);assert.equal(old.choice,'sea');
 const unfinished=restored({won:false});assert.equal(unfinished.echoes,3);assert.equal(unfinished.open,true);
 assert.equal(unfinished.choice,'');assert.equal(unfinished.done,false);
 assert.equal(restored({},false).arrived,false);
 for(const changes of [{echoes:5},{knockVersion:null,echoes:null},{knockVersion:0,echoes:5},
   {met:false},{open:false},{seals:['reef','reef','crater']},{won:'true'},
   ...[-1,0,2,3,4,4.5,6,'5',null,undefined].map(echoes=>({knockVersion:1,echoes}))]){
  const s=restored(changes);assert.equal(s.won||s.done,false,JSON.stringify(changes));assert.equal(s.choice,'')
 }
 const bad={tokens:[-1,0,2,2,'4',16,23,24],rivals:[0,3,3,'6',8,11,12],used:400};
 const locked=restored({...bad,open:false});
 assert.deepEqual([...locked.tokens],[0,2]);assert.deepEqual([...locked.rivals],[0,3]);assert.equal(locked.used,2);
 const unlocked=restored({...bad,used:-2});
 assert.deepEqual([...unlocked.tokens],[0,2,16,23]);assert.deepEqual([...unlocked.rivals],[0,3,8,11]);assert.equal(unlocked.used,0)
});

test('Vault previews and stale encounters cannot change a saved journey',()=>{
 const {run,visit,settle,requests,writes,chartHost}=citadelWalk();
 const before=writes.length;
 visit('vaultRival0');run('lastKnock.engage();closePanel()');
 settle('vault:0',{checkpoint:false});assert.equal(run('progress.finale.rivals.length'),0);
 run("previewMode=true;Object.assign(progress.finale,{met:true,seals:[...anchorIds],open:true,echoes:5});enterRegion('skyvault',13,19,'up')");
 visit('vaultRival11');run('lastKnock.engage()');settle('vault:11',{practice:true});
 visit('keepsake23');visit('skyKeeper');run('modal.fn()');settle('finale',{practice:true});
 chartHost.stoneStatus=()=>{throw Error('preview read a real reward')};
 run('modal.fn()');assert.match(run('renderCard()'),/Practice only/);
 assert.equal(writes.length,before);assert.equal(requests.length,0)
});

test('both cave valves are required before the tank. Cooling opens the crossing once without defeating Infernodrake',()=>{
 const {run,solve,writes}=world();
 run("scene='mine'; progress.fire={...newExpedition(),arrived:true,gloves:true,briefed:true};progress.field=fieldRecords({field:{cleared:[3]}});fall.init();chart=()=>({});world={}");
 run("fireMeet({kind:'westVent'});fireMeet({kind:'cooler'})");
 assert.equal(run('modal.type'),'dialogue');
 run("fireMeet({kind:'eastVent'});fireMeet({kind:'cooler'})");
 assert.equal(run('progress.fire.bridge'),false);
 solve(6,'ember');
 assert.equal(run('modal.type'),'bridge');
 assert.equal(writes.at(-1).fire.bridge,true);
 assert.equal(writes.at(-1).fire.won,false);
 assert.equal(writes.at(-1).fire.crown,false);
 const count=writes.length;
 run("closePanel();fireMeet({kind:'cooler'})");
 assert.equal(writes.length,count);
 assert.equal(run('modal'),null)
});

test('Ember Line restores earlier milestones, requires both signals for the pass and isolates quest and practice saves',()=>{
 const {run,chartHost}=world();
 const base={stage:4,area:'heart',sailed:true,forged:true,rang:true,shell:true,visited:true,
  sightings:['Gustrel','Coralith','Razorfinn','Emberfang'],field:{seed:1122,cleared:[0,1,2,3]},
  roads:{active:-1,won:[0,1,2],cut:{levers:[0,1],vault:true}},
  wins:['rivenReef','nella'],low:true,advice:true,crest:true,message:true,
  fire:{arrived:true,briefed:true,gloves:true,vents:['westVent','eastVent'],bridge:true,won:true,crown:true,fall:{found:[1,2,3],lens:true}}};
 function load(data){
  chartHost.read=()=>JSON.stringify(data);
  return JSON.parse(JSON.stringify(run('progress=readProgress()')))
 }
 const old=load(base);
 assert.deepEqual(old.ember,{won:[0,1,2,3,4,5,6],perfect:[],boards:{},targets:true});
 assert.equal(old.area,'heart');assert.equal(old.fire.crown,true);
 const partial=load({...base,area:'trail',roads:{active:2,won:[0,1],beaten:[2,3,2],cut:{trace:2,levers:[1],vault:true}},
  field:{seed:111,cleared:[0,1,2]},fire:{},reef:{perfect:[2],boards:{1:'reef'}},
  ember:{won:[0,3,4,6],perfect:[-1,2,2,3,4,6,99],boards:{0:'pending',1:'old',3:'x'.repeat(4097),4:{}},targets:false}});
 assert.deepEqual(partial.ember,{won:[1,2],perfect:[2],boards:{0:'pending'},targets:false});
 assert.equal(partial.roads.cut.vault,false);
 assert.equal(partial.fire.fall.brake,false);
 assert.equal(partial.reef.boards[1],'reef');assert.deepEqual(partial.reef.perfect,[2]);
 assert.equal(partial.field.seed,111);
 const legacy=load({...base,roads:{active:-1,won:[0,1,2]},fire:{arrived:true,fall:{warned:true,brake:true}},field:{cleared:[0,1,2]}});
 assert.deepEqual(legacy.ember.won,[1,4]);
 assert.deepEqual(load({stage:0}).ember,{won:[],perfect:[],boards:{},targets:true})
});

test('Ironveil through Sky Vault name the current lead and keep wild Tide as the guide',()=>{
 const {run}=world();
 run("let leadLabel='Radiant Emberfang';const towns={partnerLabel:battle=>battle?'Mossback':leadLabel}");
 function dialogue(trigger,action,partner=run('leadLabel')){
  run(trigger);
  assert.equal(run('modal?.type'),'dialogue',trigger);
  assert.equal(run('modal.action'),action);
  const lines=run('modal.lines.join(" ")');
  assert.ok(lines.includes(partner),lines);
  return lines
 }
 dialogue("scene='foundry';reunion()",'Give Sora her wings');
 dialogue("scene='fen';progress.fen=newFen();fenMeet({kind:'fenTerra'})",'Follow the trail');
 dialogue("scene='beacon';openPanel('trainingBattle',{dusk:true});endBeaconBattle(true)",'Guide the ferry');
 dialogue("scene='orrery';progress.star.won=true;startEcho();hearLyra()",'Answer Lyra');
 dialogue("scene='archive';progress.deep.seals=['west','east'];meetDeep({kind:'abyss'})",'Face Abyssalord','Mossback');
 run(`scene='emberdeep';Object.assign(progress.kiln,{met:true,supply:['east','west'],cooled:['east','west'],tuning:['east','west']});
      meetKiln({kind:'firstBell'})`);
 assert.match(run('modal.lines.join(" ")'),/Give Tide a little room/);
 dialogue('modal.fn();wakeKiln()','Enter the Crucible');
 run("scene='sourcehall';progress.origin.won=true;leadLabel='your Radiant Tideclaw'");
 assert.match(dialogue('firstKnock()','Touch the water'),/Tide remembers/);
 for(const call of ['home','below']){
  run(`scene='skyvault';progress.finale.won=true;progress.kiln.call='${call}';progress.origin.flower=${call==='home'}`);
  assert.match(dialogue('afterKrakenor()','Open the bell'),/Tide.*fourth knock/);
  assert.equal(run('modal.who'),call==='home'?'lyra':'riven')
 }
});

test('Tide remembers only assisted story wins, before the chapter checkpoint, once per guardian',()=>{
 const {run,requests,writes,chartHost}=world();
 run('progress=fresh();progress.stage=1;progress.lead="Tideclaw"');
 function battle(id,{won=true,guest=true,practice=false,stale=false}={}){
  run(`previewMode=${practice};openPanel('trainingBattle');storyEncounter('${id}',won=>{if(won)remember()})`);
  const req=requests.shift();
  assert.equal(req.practice,practice);
  if(stale)run('closePanel()');
  req.finish(won,guest);req.finish(true,true);
  chartHost.paused=false;
  run('resumeArenaScene()');
  return Array.from(run('progress.tide.calls'))
 }
 assert.deepEqual(battle('duel:sovereign',{practice:true}),[]);
 assert.deepEqual(battle('duel:raptor',{won:false}),[]);
 assert.deepEqual(battle('duel:archon',{stale:true}),[]);
 assert.deepEqual(battle('deep',{guest:false}),[]);
 assert.deepEqual(battle('riven'),[]);
 const five=['duel:sovereign','duel:raptor','duel:archon','deep','finale'];
 for(const [n,id] of five.entries()){
  assert.deepEqual(battle(id),five.slice(0,n+1));
  assert.deepEqual(writes.at(-1).tide.calls,five.slice(0,n+1));
  assert.deepEqual(battle(id),five.slice(0,n+1))
 }
 assert.equal(writes.at(-1).lead,'Tideclaw');
});

test('Tide settings restore old completed journeys without replaying the finale or granting rewards',()=>{
 const {run,chartHost,writes}=citadelWalk();
 run(`Object.assign(progress.finale,{met:true,seals:[...anchorIds],echoes:5,open:true,won:true,choice:'sky',done:true,found:false});
      delete progress.tide;progress.field=fieldRecords();progress.field.seed=104;remember()`);
 const old=writes.at(-1);
 const load=state=>{
  chartHost.read=()=>JSON.stringify(state);
  return JSON.parse(run("JSON.stringify(readProgress())"))
 };
 const fresh=load(old);
 assert.ok(fresh.finale.done);
 assert.deepEqual(fresh.tide,{resting:false,scarf:'gold',calls:[]});
 const count=writes.length;
 const travel={...old,tide:{calls:['riven','finale','finale',null],resting:true,scarf:'coral'}};
 const denied=load(travel);
 assert.deepEqual(denied.tide,{resting:true,scarf:'gold',calls:['finale']});
 assert.deepEqual({...denied,tide:fresh.tide},fresh);
 assert.equal(load({...travel,finale:{...old.finale,found:true}}).tide.scarf,'coral');
 assert.equal(load({...travel,finale:{...old.finale,done:false}}).tide.resting,false);
 for(const [scarf,target] of [['lagoon',5],['violet',15]]){
  for(const n of [target-1,target]){
   const saved=load({...old,roads:{...old.roads,notes:Array.from({length:n},(_,i)=>i)},tide:{scarf}});
   assert.equal(saved.tide.scarf,n===target?scarf:'gold');
  }
 }
 assert.deepEqual(load({...old,tide:{scarf:'__proto__',resting:'yes',calls:'deep'}}).tide,fresh.tide);
 assert.equal(writes.length,count);
});
