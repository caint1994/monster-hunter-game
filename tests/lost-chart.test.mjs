import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const source=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const run=(path,context)=>vm.runInNewContext(source('chart/'+path+'.js'),context);

function fixture(beta=false,options={}){
  const nodes=new Map();
  function make(){
    const events={};
    return {
      style:{},addEventListener:(name,fn)=>{events[name]=fn},
      click(){events.click()},focus(){},remove(){this.removed=true},
      append(frame){this.frame=frame},showModal(){this.open=true},close(){this.open=false}
    };
  }
  function get(id){
    if(!nodes.has(id))nodes.set(id,make());
    return nodes.get(id);
  }
  const window={},document={getElementById:get,createElement:make,documentElement:{classList:{add(){},remove(){}}}};
  run('launcher',{window,document,clearTimeout(){},setTimeout(){}});
  const slot={value:null,allowed:true,writes:0};
  const game=window.ScanbornLostChart({beta,read:()=>slot.value,write:s=>{slot.value=s;slot.writes++},
    reducedMotion:()=>true,canPlay:()=>slot.allowed,...options});
  const start=()=>get('lostChartLaunch').click();
  const frame=()=>get('lostChartViewport').frame;
  return {get,slot,game,start,frame};
}

test('only open the adventure on demand and retire the old frame on exit',()=>{
  const {get,game,start,frame,slot}=fixture();
  game.show(true);
  slot.allowed=false;
  start();
  assert.equal(frame(),undefined);
  slot.allowed=true;
  start();
  const old=frame(),bridge=old.scanbornChart;
  assert.equal(bridge.reduceMotion,true);
  assert.equal(bridge.beta,false);
  assert.match(old.allow,/camera 'none'/);
  bridge.ready();
  assert.equal(old.style.visibility,'visible');
  bridge.write('{"stage":4}');
  get('lostChartExit').click();
  assert.equal(old.removed,true);
  assert.equal(get('lostChartDialog').open,false);
  assert.throws(()=>bridge.write('{}'));
  assert.match(get('lostChartProgress').textContent,/Chapter 2 of 16/);
  start();
  assert.equal(frame().scanbornChart.read(),'{"stage":4}');
  game.show(false);
  assert.equal(frame().removed,true);
});

test('an interrupted session never overwrites a newer checkpoint',()=>{
  const {slot,frame,get,start,game}=fixture(true);
  start();
  assert.equal(frame().scanbornChart.beta,true);
  assert.match(get('lostChartProgress').textContent,/3 chapters/);
  slot.value='{"stage":3}';
  assert.throws(()=>frame().scanbornChart.write('{"stage":1}'),/Session only/);
  assert.equal(get('lostChartSave').textContent,'Session only');
  game.close();
  start();
  assert.equal(frame().scanbornChart.read(),'{"stage":1}');
  assert.equal(slot.value,'{"stage":3}');
});

test('no standalone launch, complete ordered scripts, no separate storage or artwork pack',()=>{
  const loaded=[],document={head:{append:s=>loaded.push(s)},body:{append(){}},
    createElement:()=>({style:{}}),getElementById:()=>({})};
  const window={addEventListener(){},removeEventListener(){}};
  run('host',{window,document});
  assert.equal(loaded.length,0);
  let ready=false;
  window.frameElement={scanbornChart:{beta:false,ready:()=>{ready=true}}};
  run('host',{window,document});
  assert.ok(loaded.length>1);
  for(const tag of loaded){
    assert.equal(tag.async,false);
    const path='chart/'+tag.src.split('?')[0];
    const code=source(path);
    new vm.Script(code,{filename:path});
    assert.doesNotMatch(code,/localStorage\.|rival-assets\//);
  }
  assert.match(loaded.at(-1).src,/^controls\.js/);
  loaded.at(-1).onload();
  assert.ok(ready);
});

for(const beta of [true,false])test('route and checkpoint boundary with beta '+beta,()=>{
  const context=vm.createContext({chartBeta:beta});
  vm.runInContext(source('chart/roads.js'),context);
  const check=expression=>vm.runInContext(expression,context);
  const count=beta?3:16;
  assert.equal(check('districts.length'),count);
  assert.equal(check('crossings.length'),count-1);
  assert.equal(check("chartAllowsArea('reef')"),true);
  assert.equal(check("chartAllowsArea('awakening')"),!beta);
  const roads=check('restoreRoads({stage:4,roads:{active:14,won:crossings.map((_,i)=>i),notes:[0,14]}})');
  assert.equal(roads.active,beta?-1:14);
  assert.equal(roads.notes.includes(14),!beta);
});

test('the same device keeps guest, account and beta journeys out of cloud saves',async()=>{
  const {accountStorage}=await import('../account-storage.mjs');
  const {snapshot}=await import('../cloud-save.mjs');
  const data=new Map();
  const guest={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
  const first=accountStorage(guest,'00000000-0000-4000-8000-000000000001');
  const second=accountStorage(guest,'00000000-0000-4000-8000-000000000002');
  first.setItem('monsterCollection','[{"level":28}]');
  const before=snapshot(first);
  const game=source('script.js');
  const begin=game.indexOf('if(!lostChart && window.ScanbornLostChart)');
  const end=game.indexOf('lostChart?.show(',begin);
  assert.ok(begin>0&&end>begin);
  function open(gameStorage,PUBLIC_BETA_CONTENT_LIMITS){
    const context={gameStorage,PUBLIC_BETA_CONTENT_LIMITS,window:{ScanbornLostChart:options=>options},
      lostChart:null,reducedMotionRequested:()=>false};
    vm.runInNewContext(game.slice(begin,end),context);
    return context.lostChart;
  }
  open(guest,false).write('guest');
  open(first,false).write('tester');
  open(first,true).write('beta');
  assert.equal(open(second,false).read(),null);
  assert.equal(open(guest,false).read(),'guest');
  assert.equal(open(first,true).read(),'beta');
  assert.equal(open(first,false).read(),'tester');
  assert.deepEqual(snapshot(first),before);
});

test('story first entry and host screens reuse the exact same frame without repeating a checkpoint',()=>{
  const {game,frame,slot,get}=fixture();
  game.start();
  const world=frame(),bridge=world.scanbornChart;
  assert.equal(bridge.storyFirst,true);
  assert.equal(bridge.paused,false);
  let resumes=0;
  bridge.onResume(()=>resumes++);
  bridge.ready();
  bridge.write('{"stage":2}');
  game.suspend();
  assert.equal(bridge.paused,true);
  assert.equal(get('lostChartDialog').open,false);
  assert.equal(get('storyReturn').hidden,false);
  game.show(false);
  slot.allowed=false;
  get('storyReturn').click();
  assert.equal(bridge.paused,true);
  slot.allowed=true;
  get('storyReturn').click();
  assert.equal(frame(),world);
  assert.equal(resumes,1);
  assert.equal(bridge.paused,false);
  assert.equal(slot.value,'{"stage":2}');
  assert.equal(get('storyReturn').hidden,true);
  game.suspend();
  game.close();
  assert.equal(world.removed,true);
  assert.throws(()=>bridge.read(),/Closed/);
});

test('all feature destinations are explicit and the narrative is never a source of collection rewards',()=>{
  const sourceText=source('script.js');
  const start=sourceText.indexOf('if(!lostChart && window.ScanbornLostChart)');
  const end=sourceText.indexOf('lostChart?.show(',start);
  let section,first=true;
  const ctx={lostChart:null,PUBLIC_BETA_CONTENT_LIMITS:false,gameStorage:{},reducedMotionRequested:()=>false,
    currentSection:'',firstHuntAvailable:()=>first,
    window:{ScanbornLostChart:o=>o,showSection:k=>{section=k},openMonsterReserve:()=>{section='reserve'}}};
  vm.runInNewContext(sourceText.slice(start,end),ctx);
  const visit=ctx.lostChart.visit;
  for(const [key,page] of Object.entries({dex:'bestiary',monsters:'collection',bag:'inventory',scanner:'firstHunt',
    battles:'battle',seeker:'profile',missions:'missions',lab:'research',training:'training',market:'marketplace',
    breeding:'breeding',clubs:'hunterClubs',hunt:'communityHunt',adventure:'adventure',options:'settings',
    help:'help',dashboard:'home',more:'more'})){
    assert.ok(visit(key));
    assert.equal(section,page+'Section');
  }
  first=false;
  visit('scanner');assert.equal(section,'scannerSection');
  visit('reserve');assert.equal(section,'reserve');
  assert.equal(visit('constructor'),false);
  assert.equal(visit('not-a-destination'),false);
  assert.equal(section,'reserve');
  assert.doesNotMatch(source('chart/seeker-menu.js'),/localStorage|sessionStorage|\.postMessage\(|fetch\(/);
});

test('every feature visit shows contextual return without writing or replacing the story frame',()=>{
  const destinations=[];
  const {game,frame,slot,get}=fixture(false,{visit:key=>{destinations.push(key);return true}});
  game.start();
  const world=frame(),bridge=world.scanbornChart;
  bridge.ready();
  bridge.write('{"stage":4}');
  let current='Chapter 14 · Emberdeep',reads=0,resumes=0;
  bridge.onLocation(()=>{reads++;return current});
  bridge.onResume(()=>resumes++);
  const keys=['scanner','monsters','dex','bag','battles','seeker','reserve','missions','lab',
    'training','market','breeding','clubs','hunt','adventure','options','help','dashboard','more'];
  for(const key of keys){
    assert.ok(bridge.visit(key));
    assert.equal(get('storyReturn').textContent,'‹  Return to story · '+current);
    assert.equal(bridge.paused,true);
    assert.equal(get('storyReturn').hidden,false);
    assert.equal(bridge.visit('bag'),false);
    assert.equal(slot.value,'{"stage":4}');
    assert.equal(slot.writes,1);
    get('storyReturn').click();
    assert.equal(frame(),world);
    assert.equal(get('storyReturn').hidden,true);
    assert.equal(bridge.paused,false);
  }
  assert.deepEqual(destinations,keys);
  assert.equal(reads,keys.length);
  assert.equal(resumes,keys.length);
  current='Route 13 · Cinderfall Rift';
  game.suspend();
  assert.match(get('storyReturn').textContent,/Route 13 · Cinderfall Rift/);
  get('storyReturn').click();
  current='Preview · Sky Vault';
  game.suspend();
  assert.match(get('storyReturn').textContent,/Preview · Sky Vault/);
  assert.equal(slot.value,'{"stage":4}');
  assert.equal(slot.writes,1);
});

test('context is optional, bounded, and cannot leak from a retired story frame',()=>{
  const {game,frame,get}=fixture(false,{visit:()=>false});
  game.start();
  const old=frame().scanbornChart;
  old.ready();
  for(const callback of [undefined,()=>null,()=>{throw Error('unavailable')},()=>({chapter:1}),
    ()=> 'Chapter 01 · '+ 'x'.repeat(81),()=> 'Chapter 01 · a\nb',()=> 'bogus']){
    old.onLocation(callback||(()=>undefined));
    game.suspend();
    assert.equal(get('storyReturn').textContent,'‹  Return to story');
    get('storyReturn').click();
  }
  old.onLocation(()=> 'Chapter 01 · Genesis City');
  assert.equal(old.visit('unsupported'),false);
  assert.equal(old.paused,false);
  assert.equal(get('storyReturn').hidden,true);
  game.close();
  assert.equal(get('storyReturn').textContent,'Open story');
  game.start();
  frame().scanbornChart.ready();
  old.onLocation(()=> 'Chapter 16 · Sky Vault');
  game.suspend();
  assert.equal(get('storyReturn').textContent,'‹  Return to story');
});

test('actual return guards block active battles, scanner work and save conflicts before resuming',()=>{
  const gameSource=source('script.js');
  const begin=gameSource.indexOf('if(!lostChart && window.ScanbornLostChart)');
  const end=gameSource.indexOf('lostChart?.show(',begin);
  const ctx={lostChart:null,PUBLIC_BETA_CONTENT_LIMITS:false,gameStorage:{},reducedMotionRequested:()=>false,
    onlineNativeActive:false,scannerRevealActive:false,scannerStarting:false,scannerBusy:false,
    currentSection:'homeSection',currentBattle:null,battleFinished:false,battleArena:{style:{display:'block'}},
    pendingWildEncounter:false,expansion:{pendingWildBarcode:false},secureWildPending:()=>ctx.secure,
    secure:false,cloudConflict:false,deviceConflict:false,nav:[],
    document:{getElementById:id=>({hidden:id==='useCloudSave'?!ctx.cloudConflict:!ctx.deviceConflict})},
    window:{ScanbornLostChart:o=>o,showSection:k=>{ctx.nav.push(k);ctx.currentSection=k}}};
  vm.runInNewContext(gameSource.slice(begin,end),ctx);
  const {game,frame,get}=fixture(false,{canPlay:ctx.lostChart.canPlay});
  game.start();
  const bridge=frame().scanbornChart;
  bridge.ready();bridge.onLocation(()=> 'Chapter 01 · Genesis City');
  game.suspend();
  for(const key of ['onlineNativeActive','scannerRevealActive','scannerStarting','scannerBusy',
    'cloudConflict','deviceConflict','pendingWildEncounter','secure']){
    ctx[key]=true;
    get('storyReturn').click();
    assert.equal(bridge.paused,true,key);
    assert.equal(get('storyReturn').textContent,'Finish the current action to return');
    ctx[key]=false;
  }
  ctx.expansion.pendingWildBarcode=true;
  get('storyReturn').click();assert.equal(bridge.paused,true);
  ctx.expansion.pendingWildBarcode=false;
  ctx.currentSection='battleSection';ctx.currentBattle={};
  get('storyReturn').click();assert.equal(bridge.paused,true);
  ctx.battleFinished=true;
  ctx.currentSection='scannerSection';
  get('storyReturn').click();
  assert.equal(ctx.nav.at(-1),'homeSection'); // existing camera teardown navigation
  assert.equal(bridge.paused,false);
  game.suspend();
  assert.match(get('storyReturn').textContent,/Chapter 01 · Genesis City/);
});

test('world reports actual current district, named route, and preview rather than quest progress',()=>{
  let report;
  const context=vm.createContext({
    chartBeta:false,document:{getElementById:()=>({addEventListener(){}})},
    chartHost:{onLocation:fn=>{report=fn},onResume(){}}
  });
  vm.runInContext(source('chart/roads.js'),context);
  const world=source('chart/world.js');
  const areaLine=world.split('\n').find(line=>line.startsWith('const areaNames='));
  assert.ok(areaLine);
  vm.runInContext(areaLine+';let scene="city",previewMode=false,progress={roads:{active:-1,back:false}};',context);
  vm.runInContext(source('chart/seeker-menu.js'),context);
  assert.equal(report(),'Chapter 01 · Genesis City');
  vm.runInContext('scene="crucible"',context);
  assert.equal(report(),'Chapter 14 · The Crucible');
  vm.runInContext('scene="emberdeep"',context);
  assert.equal(report(),'Chapter 14 · Emberdeep');
  vm.runInContext('scene="trail";progress.roads.active=12;progress.roads.back=true',context);
  assert.equal(report(),'Route 13 · Cinderfall Rift');
  vm.runInContext('scene="skyvault";previewMode=true',context);
  assert.equal(report(),'Preview · Sky Vault');
  vm.runInContext('scene="trail";previewMode=false;progress.roads.active=-1',context);
  assert.equal(report(),'');
});
