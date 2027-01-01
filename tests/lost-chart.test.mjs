import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import avatar from '../seeker-avatar.js';
import './harbour-logic.test.cjs';
import './reef-targets.test.cjs';
import './reef-progress.test.cjs';
import './ember-route.test.cjs';
import './ember-lens.test.cjs';
import './ember-targets.test.cjs';
import './ember-progress.test.cjs';
import './forest-targets.test.cjs';
import './forest-progress.test.cjs';
import './voltage-targets.test.cjs';
import './voltage-progress.test.cjs';
import './ghost-targets.test.cjs';
import './ghost-progress.test.cjs';
import './flight-puzzles.test.cjs';
import './forge-puzzles.test.cjs';
import './lotus-puzzles.test.cjs';
import './beacon-puzzles.test.cjs';
import './starlight-puzzles.test.cjs';
import './pearl-puzzles.test.cjs';
import './chime-puzzles.test.cjs';
import './petal-puzzles.test.cjs';
import './dawn-puzzles.test.cjs';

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
  return {get,slot,game,start,frame,window};
}

test('exploration scores every district, interior and route without restarting the same track',()=>{
  const {game,frame,slot,window}=fixture();
  const calls=[];
  window.ScanbornMusic={scene:(track,interrupt)=>calls.push([track,interrupt])};
  game.start();
  const chartHost=frame().scanbornChart;
  const ctx=vm.createContext({chartHost,chartBeta:false,now:0,progress:{roads:{active:-1},moon:{}},
    flameMap:()=>false,onMountain:()=>false,inWood:()=>false,moon:{init(){}},pause(){},resize(){}});
  const evaluate=code=>vm.runInContext(code,ctx);
  evaluate(source('chart/genesis.js'));
  evaluate(source('chart/roads.js'));
  evaluate("chart=()=>({});place('city',22,18,'down')");
  assert.deepEqual(calls,[]);
  chartHost.ready();
  assert.deepEqual(calls,[['town',true]]);
  function check(area,track,road=-1){
    const before=calls.length;
    ctx.progress.roads.active=road;
    ctx.area=area;
    evaluate("place(area,1,1,'up');place(area,2,2,'left')");
    assert.equal(calls.length,before+Number(calls[before-1][0]!==track),area);
    assert.deepEqual(calls.at(-1),[track,true],area+' '+road);
  }
  const districts=evaluate('districts');
  const regions='town coast deep forge grove sky sky sky forge grove deep sky deep forge grove vault'.split(' ');
  for(const [i,district] of districts.entries()){
    for(const area of district.areas){
      const special={grid:'forge',ruins:'deep',sanctum:'deep'};
      check(area,special[area]||regions[i]);
    }
  }
  const roads='coast coast forge grove sky sky sky forge grove coast coast deep forge grove vault'.split(' ');
  assert.equal(roads.length,evaluate('crossings.length'));
  for(const [i,track] of roads.entries())check('trail',track,i);
  assert.equal(slot.writes,0);
});

test('only the foreground story can unlock or change music, including restored journeys and battle returns',()=>{
  let finish,unlocks=0;
  const {window,slot,game,frame}=fixture(false,{visit:()=>true,battle:(id,done)=>{finish=done;return true}});
  const tracks=[];
  window.ScanbornMusic={scene:key=>tracks.push(key),unlock:()=>unlocks++};
  slot.value=JSON.stringify({stage:4,area:'reef',roads:{active:2}});
  game.start();
  const host=frame().scanbornChart;
  const events={};
  run('host',{window:{frameElement:frame(),addEventListener:(type,fn)=>{events[type]=fn}},
    document:{head:{append(){}},createElement:()=>({})}});
  host.musicLocation('reef',-1);
  host.musicLocation('trail',2);
  assert.deepEqual(tracks,[]);
  host.ready();
  assert.deepEqual(tracks,['forge']);
  events.pointerdown({isTrusted:false});
  events.keydown({isTrusted:true});
  assert.equal(unlocks,1);
  assert.ok(host.visit('scanner'));
  events.touchend({isTrusted:true});
  assert.equal(unlocks,1);
  assert.deepEqual(tracks,['forge']);
  game.start();
  assert.deepEqual(tracks,['forge','forge']);
  assert.ok(host.battle('riven',()=>host.musicLocation('wood',-1)));
  finish(true);
  assert.deepEqual(tracks,['forge','forge']);
  game.start();
  assert.deepEqual(tracks,['forge','forge','grove']);
  game.close();
  assert.equal(tracks.at(-1),'home');
  game.start();
  const current=frame().scanbornChart;
  current.musicLocation('skyvault',-1);
  current.ready();
  host.musicLocation('city',-1);
  assert.equal(tracks.at(-1),'vault');
  game.suspend();
  game.close();
  assert.equal(tracks.at(-1),'vault','closing a parked frame leaves foreground music alone');
  assert.equal(slot.writes,0);
});

function renderer(chartHost){
  const context=chartHost?{chartHost}:{};
  run('genesis',context);
  return context.drawActor;
}

function spriteFrame(draw,kind='hero',dir='down',step=0,t=0){
  const pixels=[];
  draw({fillRect(x,y,w,h){
    assert.ok(this.fillStyle,'every sprite ink needs a colour');
    pixels.push([x,y,w,h,this.fillStyle]);
  }},kind,0,0,dir,step,t);
  return pixels;
}

test('saving golden blonde hair updates every cached walk pose on return to the same world',()=>{
  let profile=avatar.updateProfile({name:'Seeker'},{hairColor:1});
  const {game,frame,slot}=fixture(false,{appearance:()=>avatar.fromProfile(profile),visit:key=>key==='seeker'});
  game.start();
  const host=frame().scanbornChart;
  const draw=renderer(host);
  run('seeker-menu',{
    chartHost:host,drawActor:draw,document:{getElementById:()=>({addEventListener(){}})},
    onRoad:()=>false,districtIndex:()=>0,districts:[{name:'Genesis City'}],areaNames:{},scene:'city',previewMode:false,
    reduced:false,lastTime:0,release(){},resumeLyraStarter(){},resumeArenaScene(){},towns:{refreshAfterBattle(){}},
    resize(){},draw(){},modal:null,screenEl:{focus(){}}
  });
  host.ready();
  const poses=[];
  for(const dir of ['down','left','up','right'])for(const step of [0,1,2]){
    for(const t of [0,3092])poses.push(['hero',dir,step,t]); // eyes open and shut
  }
  const dark=poses.map(args=>spriteFrame(draw,...args));
  const riven=spriteFrame(draw,'riven');
  assert.ok(host.visit('seeker'));
  profile=avatar.updateProfile(profile,{hairColor:2});
  game.start();
  assert.equal(frame().scanbornChart,host);
  const legacy=renderer({appearance:()=>avatar.fromProfile({appearance:{hair:'#d6a64c',style:'spiky'}})});
  for(const [i,args] of poses.entries()){
    const blonde=spriteFrame(draw,...args);
    assert.notDeepEqual(blonde,dark[i],args.join(' '));
    assert.deepEqual(blonde,spriteFrame(legacy,...args),'legacy and current profiles match after a fresh launch');
    const gold=blonde.some(([,y,,,ink])=>y<=-20&&ink==='#ffce49');
    assert.ok(gold,'golden highlights on the crown in '+args.join(' '));
  }
  assert.deepEqual(spriteFrame(draw,'riven'),riven);
  assert.equal(slot.writes,0);
  game.close();
  game.start();
  assert.equal(host.appearance(),null,'retired frames cannot read the new Seeker');
});

test('each haircut, colour, outfit piece and accessory has a distinct sprite',()=>{
  let look=avatar.normalize();
  const draw=renderer({appearance:()=>look});
  function sprite(choices){
    look=avatar.normalize(choices);
    draw.refreshHero();
    return JSON.stringify(['down','left','up'].map(dir=>spriteFrame(draw,'hero',dir)));
  }
  const six=[0,1,2,3,4,5];
  const cuts=[0,1].flatMap(sex=>six.map(hair=>sprite({sex,hair})));
  assert.equal(new Set(cuts).size,12,'hairstyles');
  const fields={hairColor:six,skinColor:six,eyeColor:six,jacket:six,trousers:six,boots:six,
    headgear:['none','headband','goggles','cap','headset'],neck:['none','scarf'],
    wrist:['none','scanner'],waist:['none','pouch'],gloves:['none','fingerless']};
  for(const [field,values] of Object.entries(fields)){
    assert.equal(new Set(values.map(value=>sprite({[field]:value}))).size,values.length,field);
  }
});

test('turning around keeps the scanner and pouch on the correct sides',()=>{
  const look=avatar.normalize({wrist:'scanner',waist:'pouch'});
  const first=renderer({appearance:()=>look}),second=renderer({appearance:()=>look});
  for(const step of [0,1,2]){
    const left=spriteFrame(first,'hero','left',step);
    const right=spriteFrame(second,'hero','right',step);
    assert.deepEqual(spriteFrame(first,'hero','right',step),right);
    assert.deepEqual(spriteFrame(second,'hero','left',step),left);
  }
});

test('the default sprite works without a host and invalid choices fall back safely',()=>{
  const fallback=spriteFrame(renderer());
  assert.ok(fallback.length>3);
  assert.deepEqual(spriteFrame(renderer({})),fallback);
  assert.deepEqual(spriteFrame(renderer({appearance:()=>null})),fallback);
  const profile={avatarV4:{version:1,choices:{hairColor:999,hair:-1,headgear:'bad'}}};
  const sprite=p=>spriteFrame(renderer({appearance:()=>avatar.fromProfile(p)}));
  assert.deepEqual(sprite(profile),sprite({}));
});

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

test('only the current account’s full journey travels with its cloud save',async()=>{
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
    const context={gameStorage,PUBLIC_BETA_CONTENT_LIMITS,storySettlement:null,radiantStones:null,window:{ScanbornLostChart:options=>options},
      lostChart:null,reducedMotionRequested:()=>false};
    vm.runInNewContext(game.slice(begin,end),context);
    return context.lostChart;
  }
  const guestJourney=JSON.stringify({stage:2}),journey=JSON.stringify({stage:4});
  open(guest,false).write(guestJourney);
  open(first,false).write(journey);
  open(first,true).write('beta');
  assert.equal(open(second,false).read(),null);
  assert.equal(open(guest,false).read(),guestJourney);
  assert.equal(open(first,true).read(),'beta');
  assert.equal(open(first,false).read(),journey);
  const saved=snapshot(first);
  assert.equal(saved.data.monsterCollection,before.data.monsterCollection);
  assert.deepEqual(JSON.parse(saved.data.monsterDiscoveryExpansion).storySaveV1,{chart:{stage:4},party:null});
  assert.equal(snapshot(second).data.monsterDiscoveryExpansion,null);
  assert.equal(first.getItem('monsterDiscoveryExpansion'),null);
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
  let section,initialTab,first=true;
  const ctx={lostChart:null,PUBLIC_BETA_CONTENT_LIMITS:false,gameStorage:{},reducedMotionRequested:()=>false,
    currentSection:'',returnTrail:[],firstHuntAvailable:()=>first,inventoryCategory:'supplies',
    renderAdventure:view=>{ctx.activity=view},
    document:{getElementById:()=>({})},
    tokenMarket:{},window:{ScanbornLostChart:o=>o,showSection:(k,tab)=>{section=k;initialTab=tab;ctx.currentSection=k},openMonsterReserve:view=>{section='reserve';initialTab=view}}};
  vm.runInNewContext(sourceText.slice(start,end),ctx);
  const visit=ctx.lostChart.visit;
  for(const [key,page] of Object.entries({dex:'bestiary',monsters:'collection',bag:'inventory',scanner:'firstHunt',
    battles:'battle',seeker:'profile',missions:'missions',lab:'research',training:'training',market:'marketplace',
    clubs:'hunterClubs',hunt:'communityHunt',adventure:'adventure',options:'settings',
    help:'help',dashboard:'home',more:'more'})){
    assert.ok(visit(key));
    assert.equal(section,page+'Section');
  }
  assert.ok(visit('tokens'));
  assert.equal(section,'marketplaceSection');assert.equal(initialTab,'tokens');
  assert.ok(visit('market'));
  assert.equal(section,'marketplaceSection');assert.equal(initialTab,undefined);
  ctx.tokenMarket=null;
  assert.equal(visit('tokens'),false);
  assert.equal(visit('starter'),true);assert.equal(section,'firstHuntSection');
  first=false;assert.equal(visit('starter'),false);
  visit('scanner');assert.equal(section,'scannerSection');
  for(const [key,view] of Object.entries({reserve:'stored',habitats:'habitats',breeding:'hatchery'})){
    assert.ok(visit(key));assert.equal(section,'reserve');assert.equal(initialTab,view);
  }
  assert.ok(visit('monsters'));assert.equal(section,'collectionSection');assert.equal(initialTab,'active');
  assert.ok(visit('mythicals'));assert.equal(section,'inventorySection');assert.equal(ctx.inventoryCategory,'essence');
  assert.ok(visit('rewards'));assert.equal(section,'homeSection');
  for(const [activity,view] of Object.entries({trials:'story',expeditions:'expeditions',regions:'regions'})){
    assert.ok(visit(activity));assert.equal(section,'adventureSection');assert.equal(ctx.activity,view);
  }
  assert.equal(visit('constructor'),false);
  assert.equal(visit('not-a-destination'),false);
  assert.equal(section,'adventureSection');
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
    'training','market','tokens','breeding','clubs','hunt','adventure','options','help','dashboard','more',
    'mythicals','trials','rewards','expeditions','regions','habitats'];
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
    onlineNativeActive:false,scannerRevealActive:false,scannerStarting:false,scannerBusy:false,firstHuntPending:false,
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
  for(const key of ['onlineNativeActive','scannerRevealActive','scannerStarting','scannerBusy','firstHuntPending',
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

test('First Hunt retries one server draw and grants exactly one verified starter',async()=>{
  const src=source('script.js');
  const nodes=new Map();
  const id='fedcba98-7654-4321-8000-000000000001',starterId='54563eef-855e-4f4e-bc77-a187fa078f9d',requests=[];
  function get(id){if(!nodes.has(id))nodes.set(id,{style:{},replaceChildren(){},hidden:false});return nodes.get(id)}
  const ctx=vm.createContext({testMode:false,collectionWritable:true,expansionWritable:true,
    missionState:{lifetimeWins:0},collection:[],donatedMonsters:[],expansion:{firstHuntFamily:'fire'},
    crypto:{randomUUID:()=>id},scanProgressCurrent:()=>true,guestSave:false,firstHuntPending:false,withRequestTimeout:r=>r,
    scanUUID:s=>s===id||s===starterId||s===starterId.toUpperCase(),requestAccountStarter:async request=>{
      requests.push(request);
      if(requests.length===1)throw Error('connection lost');
      return {starterId,familyId:'water',name:'Riptalon',radiant:true};
    },
    ordinaryFamilies:[{id:'fire',forms:[{name:'Emberfang'}]},{id:'water',forms:[{name:'Tideclaw'},{name:'Riptalon'}]}],
    barcodeNumber:get('barcodeNumber'),monsterPanel:get('monsterPanel'),statusText:get('statusText'),
    document:{getElementById:get},window:{showSection(){}},writable:false,calls:0,grant:true,
    saveExpansion(next){if(!ctx.writable)return false;ctx.expansion=next;return true},
    updateMonsterForm(monster){
      // Exercise the explicit species selection, not just the family selection.
      if(!ctx.ordinaryFamilies.find(f=>f.id===monster.familyId)?.forms.some(f=>f.name===monster.name))monster.name='Riptalon';
    },
    showDiscovery(monster,shared,firstHunt){
      ctx.calls++;assert.equal(firstHunt,true);assert.equal(shared,null);
      if(!ctx.grant)return false;
      ctx.collection.push(monster);return true;
    }
  });
  vm.runInContext(src.slice(src.indexOf('const firstHuntBarcode ='),src.indexOf('function firstBattleMonster()')),ctx);
  vm.runInContext(src.slice(src.indexOf('function firstHuntMonster('),src.indexOf('function showDiscovery(monster,')),ctx);
  await vm.runInContext('showFirstHuntDiscovery()',ctx);
  assert.equal(ctx.calls,0);assert.equal(ctx.collection.length,0);
  assert.match(get('firstHuntStatus').textContent,/Could not save/);
  assert.equal(requests.length,0);
  ctx.writable=true;ctx.grant=false;
  await vm.runInContext('showFirstHuntDiscovery()',ctx);
  assert.match(get('firstHuntStatus').textContent,/retry the same draw/);
  assert.equal(ctx.calls,0);
  for(const draw of [{name:'Krakenor',familyId:'mythwater',radiant:false},
     {name:'Riptalon',familyId:'fire',radiant:false},{name:'Riptalon',familyId:'water',radiant:'true'}]){
    assert.equal(ctx.firstHuntMonster({...draw,starterId}),null);
  }
  const partner={name:'Riptalon',familyId:'water',radiant:false};
  for(const malformed of [undefined,'',false,42,'FIRST-HUNT',starterId.toUpperCase()]){
    assert.equal(ctx.firstHuntMonster({...partner,starterId:malformed}),null);
  }
  assert.equal(ctx.firstHuntMonster({...partner,starterId:null}).barcode,'FIRST-HUNT');
  assert.ok(ctx.isFirstHuntPartner({barcode:'FIRST-HUNT'}));
  assert.ok(!ctx.isFirstHuntPartner({barcode:'FIRST-HUNT-invented'}));
  ctx.guestSave=true;
  assert.equal(ctx.firstHuntMonster({...partner,starterId,radiant:true}),null);
  ctx.guestSave=false;
  await vm.runInContext('showFirstHuntDiscovery()',ctx);
  assert.equal(ctx.collection.length,0);assert.equal(get('firstHuntSignal').hidden,false);
  ctx.grant=true;
  await vm.runInContext('showFirstHuntDiscovery()',ctx);
  assert.deepEqual(requests,[id,id,id]);
  assert.equal(ctx.expansion.firstHuntFamily,'water');
  assert.equal(get('barcodeNumber').textContent,'0200000000035');
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.collection)),[{barcode:'FIRST-HUNT-'+starterId,familyId:'water',name:'Riptalon',rarity:'Common',level:1,xp:0,attack:18,defence:17,radiant:true}]);
  assert.ok(ctx.isFirstHuntPartner(ctx.collection[0]));
  assert.equal(get('firstHuntSignal').hidden,true);
  await vm.runInContext('showFirstHuntDiscovery()',ctx);
  assert.equal(ctx.collection.length,1);assert.equal(ctx.calls,2);
  ctx.collection=[{barcode:'FIRST-HUNT',name:'Emberfang',level:23}];
  await vm.runInContext('showFirstHuntDiscovery()',ctx);
  assert.equal(ctx.collection[0].name,'Emberfang');assert.equal(ctx.collection[0].level,23);
  assert.equal(ctx.calls,2);
  ctx.collection=[];ctx.donatedMonsters=[{barcode:'FIRST-HUNT'}];
  assert.equal(vm.runInContext('firstHuntAvailable()',ctx),false);
  ctx.donatedMonsters=[];ctx.missionState.lifetimeWins=2;
  assert.equal(vm.runInContext('firstHuntAvailable()',ctx),false);
});

function tutorialFixture(){
  const src=source('chart/world.js');
  const state={info:{firstHunt:true,starterClaimed:false},visits:[],toasts:[],writes:0,allowed:true,battles:0};
  const ctx=vm.createContext({
    scene:'lab',progress:{stage:0,lead:null},previewMode:false,follower:null,player:{x:7,y:5},resetFollowers(){},
    chartHost:{details:()=>state.info,visit:key=>{state.visits.push(key);return state.allowed}},
    remember:()=>state.writes++,modal:null,now:100,stageFade:0,draw(){},
    openPanel:(type,info)=>ctx.modal={type,...info},closePanel:()=>ctx.modal=null,
    talk:(who,lines,action)=>ctx.modal={type:'dialogue',who,lines,action},
    sayLive:message=>state.live=message,toast:t=>state.toasts.push(t),beginTrainingBattle:()=>state.battles++
  });
  vm.runInContext(src.slice(src.indexOf('let waitingForLyraStarter='),src.indexOf('function scanPanel(')),ctx);
  vm.runInContext(src.slice(src.indexOf('function practiceWithRiven()'),src.indexOf('function startBattle(wild)')),ctx);
  return {ctx,state,run:code=>vm.runInContext(code,ctx)};
}
test('Lyra advances only after the host confirms the actual saved starter; cancellation and previews do not grant it',()=>{
  const {ctx,state,run}=tutorialFixture();
  run('acceptStarter()');assert.deepEqual(state.visits,['starter']);assert.equal(ctx.progress.stage,0);
  run('resumeLyraStarter()');assert.equal(ctx.progress.stage,0);assert.equal(state.writes,0);
  state.allowed=false;run('acceptStarter()');run('resumeLyraStarter()');
  assert.equal(ctx.progress.stage,0);assert.equal(state.writes,0);
  state.allowed=true;run('acceptStarter()');
  state.info={starterClaimed:true,starterName:'Pangavolt',starterRadiant:true,firstHunt:false};
  run('resumeLyraStarter()');
  assert.equal(ctx.progress.stage,1);assert.equal(ctx.progress.lead,'Tideclaw','Lyra’s story guide stays separate');
  assert.equal(ctx.modal.type,'found');assert.equal(ctx.modal.owned,true);assert.equal(state.writes,1);
  assert.equal(ctx.modal.name,'Pangavolt');assert.equal(ctx.modal.radiant,true);
  assert.match(state.live,/Radiant Pangavolt/);
  run('resumeLyraStarter();acceptStarter()');assert.equal(state.writes,1);
  const legacy=tutorialFixture();
  legacy.state.info={starterClaimed:true,starterName:'',firstHunt:false};
  legacy.run('previewMode=true;acceptStarter()');assert.equal(legacy.ctx.progress.stage,0);
  legacy.run('previewMode=false;acceptStarter()');assert.equal(legacy.ctx.progress.stage,1);
  assert.equal(legacy.ctx.modal.owned,false);assert.deepEqual(legacy.state.visits,[]);
});

test('Lyra offers a regular scan only after the saved partner and keeps the Riven route on cancellation or failure',()=>{
  const {ctx,state,run}=tutorialFixture();
  run('scanAfterStarter()');
  assert.deepEqual(state.visits,[]);
  state.info={starterClaimed:true,starterName:'Orcaldera',starterRadiant:true,firstHunt:false};
  run('acceptStarter()');
  const card=ctx.modal;
  assert.match(state.live,/scan another barcode.*continue to Riven/);
  run('previewMode=true;scanAfterStarter();previewMode=false;chartHost.paused=true;scanAfterStarter()');
  assert.deepEqual(state.visits,[]);
  state.allowed=false;
  run('chartHost.paused=false;scanAfterStarter()');
  assert.equal(card.scanUnavailable,true);
  assert.match(state.live,/continue to Riven/);
  state.allowed=true;
  run('scanAfterStarter();resumeLyraStarter()');
  assert.equal(ctx.modal,card);
  assert.equal(card.scanUnavailable,false);
  assert.equal(card.name,'Orcaldera');
  assert.deepEqual(state.visits,['scanner','scanner']);
  assert.equal(ctx.progress.stage,1);
  assert.equal(state.writes,1);
  assert.equal(state.battles,0);
  run('closePanel();scanAfterStarter()');
  assert.equal(state.visits.length,2);
});

test('First Hunt shows the saved partner and uses the roster art for both forms, including later releases',()=>{
  let leader;
  const {game,frame,window}=fixture(false,{party:()=>({order:['FIRST-HUNT'],roster:[leader]})});
  vm.runInNewContext(source('artwork-portraits.js'),{window});
  vm.runInNewContext(source('artwork-loading.js'),{window});
  game.start();
  const chartHost=frame().scanbornChart;
  const controls=source('chart/controls.js');
  const art=window.ScanbornArtwork;
  for(const [name,radiant] of [['Tideclaw',false],['Emberfang',true],['Spirlock',false],['Pangavolt',true]]){
    const {state,ctx,run}=tutorialFixture();
    state.info={starterClaimed:true,starterName:name,starterRadiant:radiant,firstHunt:false};
    run('acceptStarter()');
    leader={code:'FIRST-HUNT',name,radiant};
    const words=[],pictures=[],actions=[];
    Object.assign(ctx,{chartHost,species:[],fireSpecies:[],leafKinds:[],sparks:[],frostKinds:[],metalKinds:[],toxicKinds:[],
      document:{getElementById:()=>({addEventListener(){}})},Image:class {naturalWidth=420;naturalHeight=420},
      H:600,cream:'',aqua:'',gold:'',reduced:true,centered:()=>({x:0,y:0,w:300,h:476,cx:150,b:476}),
      disk(){},box(){},button:(x,y,w,h,label,fn)=>actions.push({x,y,w,h,label,fn}),text:word=>words.push(word),drawImageFit:pic=>pictures.push(pic)});
    run(source('chart/outposts.js'));
    run(controls.slice(controls.indexOf('function celebrate('),controls.indexOf('function battlePanel(')));
    run('celebrate(true)');
    assert.deepEqual(actions.map(a=>a.label),['Scan another barcode','Continue to Riven']);
    assert.ok(actions.every(a=>a.h>=44 && a.x>=0 && a.x+a.w<=300 && a.y+a.h<=476));
    assert.ok(actions[0].y+actions[0].h<actions[1].y);
    ctx.go=destination=>state.destination=destination;
    actions[1].fn();
    assert.equal(state.destination,'arena');
    assert.equal(ctx.progress.stage,1);
    actions.length=0;
    Object.assign(ctx,{W:568,H:320,centered:()=>({x:10,y:9,w:548,h:302,cx:284,b:311})});
    run('celebrate(true)');
    assert.equal(actions.length,2);
    assert.equal(pictures.pop(),pictures[0],'landscape keeps the same portrait');
    assert.ok(actions.every(a=>a.x>=230 && a.x+a.w<=558 && a.h>=44 && a.y+a.h<=311));
    assert.ok(actions[0].y+actions[0].h<actions[1].y);
    assert.ok(words.includes((radiant?'Radiant ':'')+name));
    assert.equal(pictures[0].src,'../'+art.portrait(name,false,false,radiant).src);
    assert.equal(run('towns.lead()'),name);
    if(radiant||name==='Spirlock'){
      ctx.canvas={save(){},restore(){},translate(){},fillRect(){},drawImage:pic=>pictures.push(pic)};
      run('towns.creature(canvas, {kind:towns.lead(),partner:true,x:1,y:1}, 0)');
      assert.equal(pictures[1],pictures[0],'follower uses the matching form');
    }
  }
});

test('an old stage-one story can finish First Hunt before Riven; a loss remains retryable and a win saves stage two once',()=>{
  const {ctx,state,run}=tutorialFixture();
  run('scene="arena";progress.stage=1;progress.lead="Tideclaw";practiceWithRiven()');
  assert.deepEqual(state.visits,['starter']);assert.equal(state.battles,0);
  state.info={firstHunt:false,starterClaimed:true,starterName:'Tideclaw',starterRadiant:false};
  run('practiceWithRiven()');assert.equal(state.battles,1);
  run('endTrainingBattle(false)');assert.equal(ctx.progress.stage,1);assert.equal(ctx.modal,null);
  run('practiceWithRiven();endTrainingBattle(true)');
  assert.equal(ctx.progress.stage,2);assert.equal(state.writes,1);assert.equal(ctx.modal.action,'Find the next relay');
  run('endTrainingBattle(true)');assert.equal(state.writes,1);
});

test('the actual practice controller unmounts after the outcome removes the item button',()=>{
  const nodes=new Map();
  const get=id=>nodes.get(id)||null;
  for(const id of ['battleArena','pvpBattleHeader','pvpArtStatus','battleUtility','battleItemsPanel','squadSwitchPanel',
    'battleTurnStatus','pvpActionStatus','pvpExitBattle','battleLog','weatherChoice','hazardChoice','battleItemsButton']){
    nodes.set(id,{style:{removeProperty(){}},dataset:{},addEventListener(){},querySelectorAll:()=>[],
      setAttribute(){},getBoundingClientRect:()=>({height:50}),replaceChildren(){}});
  }
  const window={},document={getElementById:get};let unmounted=0;
  const src=source('chart/duels.js');
  vm.runInNewContext(src.slice(0,src.indexOf('// ── training-match.js')), {window,document});
  const native={mount:()=>true,frame(){},controls(){},result:()=>{nodes.delete('battleItemsButton')},unmount:()=>unmounted++};
  const view=window.ScanbornOnlineBattleView.create(native,()=>{});
  assert.equal(view.present({phase:'done',channel:'practice',seat:'a',active:0,enemyActive:0,
    team:[{familyId:'water',name:'Tideclaw'}],enemyTeam:[{familyId:'fire',name:'Emberfang'}],
    eventSeq:0,result:'Victory'}),true);
  assert.equal(get('battleItemsButton'),null);
  assert.doesNotThrow(()=>view.stop());assert.equal(unmounted,1);assert.equal(view.isActive(),false);
  view.stop();assert.equal(unmounted,1);
});

test('real First Hunt reward path saves once and returns through the story guard, without repeating XP on acknowledgement',()=>{
  const src=source('script.js');
  function fixture(away){
    const make=()=>({children:[],style:{},append(...nodes){this.children.push(...nodes)},replaceChildren(){this.children=[]}});
    const panel=make(),status=make(),grants={monster:0,seeker:0,discoveries:0,returns:0,reveals:0};
    const ctx=vm.createContext({
      collection:[],firstHuntAvailable:()=>ctx.collection.length===0,
      lostChart:{away:()=>away,start:()=>grants.returns++},pendingClubCode:null,
      monsterPanel:panel,statusText:status,document:{createElement:make,getElementById:()=>status},
      createArtwork:make,createTypeIdentity:make,openGameStart(){},startFirstBattle(){},
      writable:false,addXP(_m,xp){if(!ctx.writable)return false;grants.monster+=xp;return true},
      awardSeekerXP(xp){grants.seeker+=xp;return true},recordDiscovery(){grants.discoveries++},
      openScannerReveal(){grants.reveals++},discoveryReveal(){},window:{},
      scannerRevealActive:true,revealDestination:'firstHuntSection',revealAnchor:null,
      revealHome:{insertBefore(){}},scannerRevealDialog:{open:true,close(){this.open=false}},
    });
    vm.runInContext(src.slice(src.indexOf('function showDiscovery(monster,'),src.indexOf('// Phase 10F.4:')),ctx);
    vm.runInContext(src.slice(src.indexOf('function finishScannerReveal()'),src.indexOf('scannerRevealNext?.addEventListener("click",finishScannerReveal)')),ctx);
    return {ctx,panel,grants,run:code=>vm.runInContext(code,ctx)};
  }
  const f=fixture(true);
  const claim='showDiscovery({name:"Tideclaw",barcode:"FIRST-HUNT",rarity:"Common"},null,true)';
  assert.equal(f.run(claim),false);
  assert.equal(f.ctx.collection.length,0);assert.equal(f.grants.monster,0);assert.equal(f.grants.seeker,0);
  f.ctx.writable=true;assert.equal(f.run(claim),true);
  assert.equal(f.ctx.collection.length,1);assert.equal(f.grants.monster,50);assert.equal(f.grants.seeker,25);
  assert.equal(f.grants.discoveries,1);assert.equal(f.grants.reveals,1);
  assert.equal(f.panel.children.at(-1).textContent,'Return to story');
  assert.equal(f.panel.children.some(el=>el.textContent==='Start your first battle'),false);
  f.run('finishScannerReveal();finishScannerReveal()');assert.equal(f.grants.returns,1);
  assert.equal(f.grants.monster,50);assert.equal(f.grants.seeker,25);
  assert.equal(f.run(claim),false);
  assert.equal(f.ctx.collection.length,1);assert.equal(f.grants.discoveries,1);
  const legacy=fixture(false);legacy.ctx.writable=true;
  assert.equal(legacy.run(claim),true);
  assert.equal(legacy.panel.children.some(el=>el.textContent==='Start your first battle'),true);
  legacy.run('finishScannerReveal()');assert.equal(legacy.grants.returns,0);
});

test('world drawing stops immediately when a dialogue parks the frame, then resumes normally',()=>{
  const src=source('chart/controls.js');
  let draws=0;
  const ctx=vm.createContext({chartHost:{paused:true},buttons:['last visible controls'],modal:null,
    inRivalBattle:()=>false,drawWorld:()=>{draws++},controls(){},stageFade:0});
  vm.runInContext(src.slice(src.indexOf('function draw(){'),src.indexOf('function frame(ms)')),ctx);
  vm.runInContext('draw()',ctx);
  assert.equal(draws,0);assert.deepEqual(ctx.buttons,['last visible controls']);
  ctx.chartHost.paused=false;
  vm.runInContext('draw()',ctx);
  assert.equal(draws,1);assert.equal(ctx.buttons.length,0);
});

test('Riven victory is checkpointed before Continue and acknowledged only once',()=>{
  const {ctx,state,run}=tutorialFixture();
  run('scene="arena";progress.stage=1;progress.lead="Tideclaw";modal={type:"trainingBattle"}');
  assert.equal(run('checkpointRivenVictory()'),true);
  assert.equal(ctx.progress.stage,2);assert.equal(ctx.modal.rivenFirstWin,true);assert.equal(state.writes,1);
  assert.equal(run('checkpointRivenVictory()'),false);
  run('endTrainingBattle(true)');
  assert.equal(state.writes,1);assert.match(ctx.modal.lines[0],/You did it/);
  run('endTrainingBattle(true)');assert.equal(state.writes,1);
});

test('a presented terminal result can exit despite stale HUD state and a missing visual node; active turns cannot',()=>{
  const src=source('chart/duels.js');
  const root={dataset:{state:'acting'},hidden:false},map={inert:true};
  const ctx=vm.createContext({
    game:{},ready:true,presented:true,current:{phase:'done',team:[{hp:63}]},
    modal:{type:'trainingBattle'},sceneOpen:()=>!!ctx.game&&ctx.modal?.type==='trainingBattle',
    surface:{root},round:0,finale:false,origin:false,kiln:false,deep:false,star:false,dusk:false,
    detailsClose:()=>{throw Error('missing visual node')},view:{stop:()=>{ctx.stopped++}},
    document:{getElementById:()=>map},console:{warn:()=>{ctx.warnings++}},stopped:0,warnings:0,
    endTrainingBattle:won=>{ctx.won=won;ctx.modal=null},begin:()=>{ctx.retried++},retried:0,
    window:{confirm:()=>{throw Error('terminal outcome must not prompt')}}
  });
  const settled=src.split('\n').find(line=>line.includes('const settledOutcome='));
  vm.runInContext(settled+';'+src.slice(src.indexOf(' function leave(id){'),src.indexOf(' async function begin(){')),ctx);
  vm.runInContext('presented=false;leave("routeContinue")',ctx);
  assert.equal(root.hidden,false);assert.equal(map.inert,true);assert.equal(ctx.stopped,0);
  vm.runInContext('presented=true;leave("routeRetry")',ctx);
  assert.equal(root.hidden,false);
  vm.runInContext('leave("routeContinue");leave("routeContinue")',ctx);
  assert.equal(ctx.won,true);assert.equal(ctx.stopped,1);assert.equal(ctx.warnings,1);
  assert.equal(root.hidden,true);assert.equal(map.inert,false);
  assert.equal(ctx.game,null);assert.equal(ctx.retried,0);
});

test('the result exit rejects a fabricated DOM victory and does not retry a win',()=>{
  const src=source('chart/duels.js');
  const ctx=vm.createContext({game:{},modal:{type:'trainingBattle'},ready:true,presented:false,
    current:{phase:'active',team:[{hp:63}]},sceneOpen:()=>true,surface:{root:{dataset:{state:'won'}}}});
  vm.runInContext(src.split('\n').find(line=>line.includes('const settledOutcome='))+';'+src.slice(src.indexOf(' function leave(id){'),src.indexOf(' async function begin(){')),ctx);
  assert.doesNotThrow(()=>vm.runInContext('leave("routeContinue");leave("routeRetry");leave("pvpExitBattle")',ctx));
  assert.ok(ctx.game);
});

test('the practice view forwards Continue during a settled presentation without unlocking ordinary exit',()=>{
  const nodes=new Map(),events={},calls=[];
  for(const id of ['battleArena','pvpBattleHeader','battleUtility','battleItemsPanel','squadSwitchPanel',
    'battleTurnStatus','pvpActionStatus','pvpExitBattle','battleLog','weatherChoice','hazardChoice']){
    nodes.set(id,{style:{removeProperty(){}},dataset:{},addEventListener:(type,fn)=>{events[type]=fn},
      contains:()=>true,querySelectorAll:()=>[],setAttribute(){},getBoundingClientRect:()=>({height:50}),replaceChildren(){}});
  }
  const window={},document={getElementById:id=>nodes.get(id)||null};
  const src=source('chart/duels.js');
  vm.runInNewContext(src.slice(0,src.indexOf('// ── training-match.js')),{window,document});
  const native={mount:()=>true,frame(){},controls(){},result:()=>new Promise(()=>{}),unmount(){},leave:id=>calls.push(id)};
  const view=window.ScanbornOnlineBattleView.create(native,()=>{});
  view.present({phase:'done',channel:'practice',seat:'a',active:0,enemyActive:0,
    team:[{familyId:'water',hp:63}],enemyTeam:[{familyId:'fire',hp:0}],eventSeq:0,result:'Victory'});
  for(const id of ['pvpExitBattle','routeContinue']){
    events.click({target:{closest:()=>({id})},preventDefault(){},stopImmediatePropagation(){}});
  }
  assert.deepEqual(calls,['routeContinue']);
});

test('Riven result presentation saves the victory before revealing the Continue button',async()=>{
  const src=source('chart/duels.js'),calls=[];
  const panel={set innerHTML(value){assert.match(value,/routeContinue/);calls.push('button')},set hidden(value){calls.push('shown')}};
  const ctx=vm.createContext({round:1,wait:async()=>{},sceneOpen:()=>true,finale:false,origin:false,kiln:false,
    deep:false,star:false,dusk:false,presented:false,checkpointRivenVictory:()=>calls.push('saved'),
    get:id=>id==='routeFinish'?panel:{},message(){},stage(){}});
  vm.runInContext(src.slice(src.indexOf(' async function result(m){'),src.indexOf(' function unmount(){')),ctx);
  await vm.runInContext('result({phase:"done",team:[{hp:63}],result:"Victory"})',ctx);
  assert.deepEqual(calls,['saved','button','shown']);assert.equal(ctx.presented,true);
});

test('the two ruin wardens require the exposed reef, while local challengers accept either tide',()=>{
  function tryBattle(id,overrides={}){
    let launched=false;
    const {game,frame}=fixture(false,{battle:()=>{launched=true;return true}});
    game.start();
    const bridge=frame().scanbornChart;
    bridge.ready();
    bridge.write(JSON.stringify({stage:4,area:'reef',visited:true,low:false,roads:{active:-1,won:[0,1]},...overrides}));
    assert.equal(bridge.battle('moon:'+id,()=>{}),launched);
    return launched
  }
  for(const id of ['aya','ivo','lux','sol']){
    assert.equal(tryBattle(id),id==='aya'||id==='ivo');
    assert.equal(tryBattle(id,{low:true}),true);
    for(const elsewhere of [{area:'shrine'},{visited:false},{roads:{active:2}}]){
      assert.equal(tryBattle(id,{low:true,...elsewhere}),false);
    }
  }
  assert.equal(tryBattle('unknown',{low:true}),false);
});

test('Cinder Cut rechecks the saved crossing and investigation after a reload, including legacy rematches',()=>{
  const ids=['cut:miner','cut:stoker','cut:blazetail','cut:scout','route:2:2','cut:unknown'];
  function available(roads,beta=false){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:id=>{launched.push(id);return true}});
    game.start();
    const save=JSON.stringify({stage:4,roads});
    frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const bridge=frame().scanbornChart;
      bridge.ready();
      assert.equal(bridge.battle(id,()=>{}),launched.includes(id),id);
      assert.equal(slot.value,save);
    }
    return launched;
  }
  const base={active:2,won:[0,1],beaten:[0,0,2]};
  const traced={...base,cut:{trace:2,clear:false}};
  const trainers=ids.slice(0,2),after=[...trainers,'cut:scout','route:2:2'];
  assert.deepEqual(available({...traced,active:1}),[]);
  assert.deepEqual(available({...traced,won:[0]}),[]);
  for(const count of [0,3,'2',null])assert.deepEqual(available({...traced,beaten:[0,0,count]}),[]);
  assert.deepEqual(available({...base,beaten:[0,0,1]}),['cut:miner']);
  assert.deepEqual(available(base),trainers);
  assert.deepEqual(available({...base,cut:{trace:1}}),trainers);
  assert.deepEqual(available({...base,cut:{trace:1,clear:true}}),trainers);
  assert.deepEqual(available(traced),[...trainers,'cut:blazetail']);
  assert.deepEqual(available({...base,cut:{trace:2,clear:true}}),after);
  assert.deepEqual(available({active:2,won:[0,1,2]}),after);
  assert.deepEqual(available(traced,true),[]);
});

test('Fernway rivals and the escaped Briarhorn reopen only at their saved checkpoints',()=>{
  const ids=['fern:lyle','fern:hazel','fern:syl','fern:briarhorn','fern:arlo','route:3:3','fern:unknown'];
  function available(roads,beta=false){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:id=>{launched.push(id);return true}});
    game.start();
    const save=JSON.stringify({stage:4,roads});
    frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const bridge=frame().scanbornChart;
      bridge.ready();
      assert.equal(bridge.battle(id,()=>{}),launched.includes(id),id);
      assert.equal(slot.value,save);
    }
    return launched;
  }
  const base={active:3,won:[0,1,2],beaten:[0,0,0,3]};
  const traced={...base,fern:{trace:2,clear:false}};
  const trainers=ids.slice(0,3),after=[...trainers,'fern:arlo','route:3:3'];
  assert.deepEqual(available({...traced,active:2}),[]);
  for(const i of base.won)assert.deepEqual(available({...traced,won:base.won.filter(v=>v!==i)}),[]);
  for(const wins of [0,2.5,4,'3',null])assert.deepEqual(available({...traced,beaten:[0,0,0,wins]}),[]);
  for(const wins of [1,2])assert.deepEqual(available({...traced,beaten:[0,0,0,wins]}),trainers.slice(0,wins));
  assert.deepEqual(available(base),trainers);
  assert.deepEqual(available({...base,fern:{trace:1,clear:true}}),trainers);
  assert.deepEqual(available(traced),[...trainers,'fern:briarhorn']);
  assert.deepEqual(available({...base,fern:{trace:2,clear:true}}),after);
  assert.deepEqual(available({active:3,won:[0,1,2,3]}),after);
  assert.deepEqual(available(traced,true),[]);
  assert.deepEqual(available({active:3,won:[0,1,2,3]},true),[]);
});

test('crater challengers check the durable save, floor, forge gloves and release scope',()=>{
  function canFight(id,area,overrides={},beta=false){
    let launched=false;
    const {game,frame}=fixture(beta,{battle:()=>{launched=true;return true}});
    game.start();
    const bridge=frame().scanbornChart;
    bridge.ready();
    bridge.write(JSON.stringify({stage:4,area,fire:{arrived:true,gloves:true},roads:{active:-1,won:[0,1,2]},...overrides}));
    assert.equal(bridge.battle('fall:'+id,()=>{}),launched);
    return launched
  }
  for(const id of ['nix','orin','mae','holt','iris']){
    const mine=['holt','iris'].includes(id),area=mine?'mine':'ember';
    assert.equal(canFight(id,area),true);
    assert.equal(canFight(id,area,{fire:{arrived:true}}),!mine);
    assert.equal(canFight(id,area,{roads:{active:2}}),false);
    assert.equal(canFight(id,area,{},true),false);
    assert.equal(canFight(id,area,{fire:{}}),false);
    assert.equal(canFight(id,mine?'ember':'mine'),false);
    assert.equal(canFight(id,'heart'),false);
  }
  assert.equal(canFight('unknown','ember'),false);
});

test('the saved rail brake unlocks Cragclaw and a cooled crossing preserves legacy Infernodrake rematches',()=>{
  function allowed(id,area,fire,cleared=[]){
    const {game,frame}=fixture(false,{battle:()=>true});
    game.start();
    const bridge=frame().scanbornChart;
    bridge.ready();
    bridge.write(JSON.stringify({stage:4,area,fire:{arrived:true,...fire},roads:{active:-1,won:[0,1,2]},field:{cleared}}));
    return bridge.battle(id,()=>{});
  }
  const fall={warned:true,brake:true};
  assert.equal(allowed('escape:3','ember',{fall:{warned:true}}),false);
  assert.equal(allowed('escape:3','ember',{fall}),true);
  assert.equal(allowed('escape:3','ember',{fall},[0,1,2,3]),false);
  assert.equal(allowed('duel:tyrant','mine',{bridge:true}),false);
  assert.equal(allowed('duel:tyrant','heart',{}),false);
  assert.equal(allowed('duel:tyrant','heart',{bridge:true,won:true,crown:true}),true);
});

test('Verdant Hollow battles check the saved layer, sluice, bridge and departure state',()=>{
  function allowed(id,area,wood,active=-1,cleared=[],beta=false){
    const {game,frame}=fixture(beta,{battle:()=>true});
    game.start();
    const bridge=frame().scanbornChart;
    bridge.ready();
    bridge.write(JSON.stringify({stage:4,area,wood,roads:{active,won:[0,1,2,3]},field:{cleared}}));
    return bridge.battle(id,()=>{});
  }
  const first={arrived:true},legacy={...first,open:true,read:true},water={...first,hollow:{water:true}};
  for(const [id,area] of [['hollow:tess','wood'],['hollow:lev','wood'],['hollow:uma','wood'],
                       ['hollow:elio','canopy'],['hollow:nora','canopy'],['hollow:aldan','root'],['duel:oak','root']]){
    for(const layer of ['wood','canopy','root'])assert.equal(allowed(id,layer,legacy),layer===area,id);
    assert.equal(allowed(id,area,first),area!=='root',id);
    assert.equal(allowed(id,area,legacy,3),false);
    assert.equal(allowed(id,area,{open:true}),false);
    assert.equal(allowed(id,area,legacy,-1,[],true),false);
  }
  assert.equal(allowed('hollow:unknown','wood',first),false);
  assert.equal(allowed('escape:4','wood',first),false);
  assert.equal(allowed('escape:4','wood',legacy),false);
  assert.equal(allowed('escape:4','wood',water),true);
  assert.equal(allowed('escape:4','wood',water,-1,[4]),false);
  assert.equal(allowed('escape:4','canopy',water),false);
  assert.equal(allowed('escape:4','wood',water,-1,[],true),false);
});

test('Copper Heights enforces all rival and Ferravex checkpoints, including legacy crossings',()=>{
  const trainers=['copper:pax','copper:kite','copper:brix','copper:pip'];
  const after=[...trainers,'copper:sola','route:4:3'];
  const ids=[...after,'copper:ferravex','copper:unknown','copper:pax:1'];
  function available(roads,beta=false){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:id=>{launched.push(id);return true}});
    game.start();
    const save=JSON.stringify({stage:4,roads});
    frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const bridge=frame().scanbornChart;
      bridge.ready();
      assert.equal(bridge.battle(id,()=>{}),launched.includes(id),id);
      assert.equal(slot.value,save);
    }
    return launched;
  }
  const base={active:4,won:[0,1,2,3],beaten:[0,0,0,0,3]};
  const traced={...base,copper:{trace:2,clear:false}};
  assert.deepEqual(available({...traced,active:3}),[]);
  for(const i of base.won)assert.deepEqual(available({...traced,won:base.won.filter(v=>v!==i)}),[]);
  for(const wins of [0,2.5,4,'3',null])assert.deepEqual(available({...traced,beaten:[0,0,0,0,wins]}),[]);
  for(const wins of [1,2])assert.deepEqual(available({...traced,beaten:[0,0,0,0,wins]}),trainers.slice(0,wins+1));
  assert.deepEqual(available(base),trainers);
  assert.deepEqual(available({...base,copper:{trace:1,clear:true}}),trainers);
  assert.deepEqual(available(traced),[...trainers,'copper:ferravex']);
  assert.deepEqual(available({...base,copper:{trace:2,clear:true}}),after);
  assert.deepEqual(available({active:4,won:[0,1,2,3,4]}),after);
  assert.deepEqual(available(traced,true),[]);
  assert.deepEqual(available({active:4,won:[0,1,2,3,4]},true),[]);
});

test('Stormspire fights require the correct district, arrival, isolation or legacy rods, and a powered summit',()=>{
  function allowed(id,area,storm,active=-1,cleared=[],beta=false){
    const {game,frame}=fixture(beta,{battle:()=>true});
    game.start();
    const bridge=frame().scanbornChart;
    bridge.ready();
    bridge.write(JSON.stringify({stage:4,area,storm,roads:{active,won:[0,1,2,3,4]},field:{cleared}}));
    return bridge.battle(id,()=>{});
  }
  const first={arrived:true},rods={...first,rods:['west','east']},legacy={...rods,power:true,won:true,lens:true};
  for(const [id,area] of [['spire:nia','spire'],['spire:otto','spire'],['spire:lux','spire'],
      ['spire:din','grid'],['spire:tesla','grid'],['spire:ren','summit'],['spire:asha','summit'],['duel:raptor','summit']]){
    for(const layer of ['spire','grid','summit'])assert.equal(allowed(id,layer,legacy),layer===area,id);
    assert.equal(allowed(id,area,first),area==='spire',id);
    assert.equal(allowed(id,area,rods),area!=='summit',id);
    assert.equal(allowed(id,area,legacy,4),false);
    assert.equal(allowed(id,area,{...legacy,arrived:false}),false);
    assert.equal(allowed(id,area,legacy,-1,[],true),false);
  }
  const isolated={...first,array:{isolated:true}};
  assert.equal(allowed('spire:unknown','spire',legacy),false);
  assert.equal(allowed('escape:5','spire',first),false);
  assert.equal(allowed('escape:5','spire',{...first,rods:['west']}),false);
  assert.equal(allowed('escape:5','spire',isolated),true);
  assert.equal(allowed('escape:5','spire',legacy),true);
  assert.equal(allowed('escape:5','spire',isolated,-1,[5]),false);
  assert.equal(allowed('escape:5','grid',isolated),false);
  assert.equal(allowed('escape:5','spire',isolated,-1,[],true),false);
});

test('Aurora Spine checks both the saved investigation and the current hiking segment before a battle',()=>{
  const side=['fen','mari','kit','orin','vale'].map(key=>'aurora:'+key);
  const route=['route:5','route:5:1','route:5:2','route:5:3','route:5:4'];
  const ids=[...side,...route,'aurora:mask','aurora:unknown','aurora:mask:1','route:5:0','route:5:5'];
  function available(roads,beta=false){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:id=>{launched.push(id);return true}});
    game.start();
    const save=JSON.stringify({stage:4,roads});
    frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const bridge=frame().scanbornChart;
      bridge.ready();
      assert.equal(bridge.battle(id,()=>{}),launched.includes(id),id);
      assert.equal(slot.value,save);
    }
    return launched;
  }
  const base={active:5,won:[0,1,2,3,4]};
  const at=(wins,step)=>({...base,beaten:[0,0,0,0,0,wins],aurora:{step}});
  for(const [wins,step] of [1,4,5,6,9].entries()){
    const previous=[...side.slice(0,wins+1),...route.slice(0,wins)];
    assert.deepEqual(available(at(wins,step-1)),previous);
    assert.deepEqual(available(at(wins,step)),[...previous,route[wins]]);
    // Partially completed older saves retain every earned rematch.
    assert.deepEqual(available({...base,beaten:at(wins,0).beaten}),previous);
  }
  const mask=at(4,7),rematches=[...side,...route.slice(0,4)];
  assert.deepEqual(available(mask),[...rematches,'aurora:mask']);
  assert.deepEqual(available(at(4,8)),rematches);
  assert.deepEqual(available(at(4,'7')),rematches);
  assert.deepEqual(available(at(4,10)),rematches);
  assert.equal(available(at(3,7)).includes('aurora:mask'),false);
  assert.deepEqual(available({...mask,active:4}),[]);
  for(const n of base.won)assert.deepEqual(available({...mask,won:base.won.filter(j=>j!==n)}),[]);
  for(const wins of [-1,3.5,5,'4'])assert.deepEqual(available(at(wins,7)),[]);
  assert.deepEqual(available(mask,true),[]);
  const legacy={active:5,won:[0,1,2,3,4,5]};
  assert.deepEqual(available(legacy),[...side,...route]);
  assert.deepEqual(available({...legacy,aurora:{step:7}}),[...side,...route,'aurora:mask']);
  assert.deepEqual(available({...legacy,aurora:{step:9}}),[...side,...route]);
});

test('Frostlock respects the active area, previous chapter scope and route boundaries',()=>{
 function canFight(id,area,active,beta){
  let launched=false;
  const {game,frame}=fixture(beta,{battle:()=>{launched=true;return true}});
  game.start();
  const host=frame().scanbornChart;
  host.ready();
  host.write(JSON.stringify({stage:4,area,ice:{arrived:true,met:true,bridge:true,bells:['westBell','midBell','eastBell']},roads:{active}}));
  assert.equal(host.battle(id,()=>{}),launched);
  return launched
 }
 for(const [id,area] of [['frost:liv','pass'],['frost:jem','glacier'],['frost:inga','icefall'],['duel:titan','icevault']]){
  assert.equal(canFight(id,area,-1,false),true);
  assert.equal(canFight(id,area,5,false),false);
  assert.equal(canFight(id,area,-1,true),false);
  assert.equal(canFight(id,'summit',-1,false),false)
 }
});

test('Cloudwalk checks flight clues for new crossings while preserving old rematches and reachable side rivals',()=>{
  const side=['tavi','zee','orris','veda','bryn'].map(key=>'cloud:'+key);
  const main=['route:6','route:6:1','route:6:2','route:6:3','route:6:4'];
  const ids=[...side,...main,'cloud:unknown','cloud:bryn:1','route:6:0','route:6:5','route:6:2:1'];
  function available(roads,beta=false){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:id=>{launched.push(id);return true}});
    game.start();
    const save=JSON.stringify({stage:4,roads});
    frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const bridge=frame().scanbornChart;
      bridge.ready();
      assert.equal(bridge.battle(id,()=>{}),launched.includes(id),id);
      assert.equal(slot.value,save);
    }
    return launched;
  }
  const base={active:6,won:[0,1,2,3,4,5]};
  const at=(wins,step)=>({...base,beaten:[0,0,0,0,0,0,wins],cloud:{step}});
  for(const [wins,step] of [1,3,4,6,8].entries()){
    const previous=[...side.slice(0,wins+1),...main.slice(0,wins)];
    assert.deepEqual(available(at(wins,step-1)),previous);
    assert.deepEqual(available(at(wins,step)),[...previous,main[wins]]);
    assert.deepEqual(available({...base,beaten:at(wins,0).beaten}),previous);
    for(const invalid of [String(step),8.5,9])assert.deepEqual(available(at(wins,invalid)),previous);
  }
  const last=at(4,8);
  assert.deepEqual(available({...last,active:5}),[]);
  for(const n of base.won)assert.deepEqual(available({...last,won:base.won.filter(j=>j!==n)}),[]);
  for(const wins of [-1,3.5,5,'4'])assert.deepEqual(available(at(wins,8)),[]);
  assert.deepEqual(available(last,true),[]);
  const legacy={active:6,won:[0,1,2,3,4,5,6]};
  assert.deepEqual(available(legacy),[...side,...main]);
  assert.deepEqual(available({...legacy,cloud:{step:0}}),[...side,...main]);
});

test('Skyreach arena bridge requires local rivals, real course scores and a lit beacon or older pass',()=>{
 const ids=['sky:nia','sky:sol','sky:reed','duel:windSpar','sky:ora','sky:finn','sky:bea','sky:lark','sky:vale','duel:tempest','sky:unknown'];
 function available(area,changes={},beta=false,active=-1){
  const launched=[];
  const {game,frame}=fixture(beta,{battle:id=>{launched.push(id);return true}});
  const wind={arrived:true,mills:['westMill','eastMill'],best:[4,5,7],flight:{step:4},...changes};
  game.start();frame().scanbornChart.write(JSON.stringify({stage:4,area,wind,roads:{active}}));
  for(const id of ids){
   game.close();game.start();
   const host=frame().scanbornChart;host.ready();
   assert.equal(host.battle(id,()=>{}),launched.includes(id),id)
  }
  return launched
 }
 assert.deepEqual(available('reach'),ids.slice(0,4));
 assert.deepEqual(available('aerie'),ids.slice(4,7));
 assert.deepEqual(available('aerie',{mills:['westMill']}),[]);
 assert.deepEqual(available('eye',{flight:{step:3}}),ids.slice(7,9));
 for(const flight of [undefined,{legacy:true,step:0},{step:4}])assert.deepEqual(available('eye',{flight}),ids.slice(7,10));
 for(const best of [[4,5,6],[4,5,10],[4,5,'7'],[4,4,9]])assert.deepEqual(available('eye',{best}),[]);
 assert.deepEqual(available('eye',{},true),[]);
 assert.deepEqual(available('reach',{},false,6),[]);
 assert.deepEqual(available('pass'),[])
});

test('Foundry Run checks every reachable rivalry and gates only the next crossing duel on Flight 07',()=>{
  const side=['ada','hugo','mei','kit','otto','tess'].map(key=>'foundry:'+key);
  const main=['route:7','route:7:1','route:7:2','route:7:3','route:7:4','route:7:5'];
  const ids=[...side,...main,'foundry:','foundry:Ada','foundry:otto:1','foundry:other','route:7:0','route:7:6','route:7:1:2'];
  const base={active:7,won:[0,1,2,3,4,5,6]};
  const at=(wins,step)=>({...base,beaten:[0,0,0,0,0,0,0,wins],foundry:{step}});
  function available(roads,{beta=false,preview=false}={}){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,preview);
      launched.push(id);return true
    }});
    const save=JSON.stringify({stage:4,roads});
    game.start();frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const host=frame().scanbornChart;host.ready();
      const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save)
    }
    return launched
  }
  for(const [wins,step] of [1,2,4,5,7,8].entries()){
    const open=[...side.slice(0,wins+1),...main.slice(0,wins)];
    assert.deepEqual(available(at(wins,step)),[...open,main[wins]]);
    assert.deepEqual(available({...base,beaten:at(wins,step).beaten}),open);
    for(const invalid of [step-1,String(step),step-.5,9])assert.deepEqual(available(at(wins,invalid)),open);
  }
  const last=at(5,8);
  for(const i of base.won)assert.deepEqual(available({...last,won:base.won.filter(j=>j!==i)}),[]);
  for(const wins of [-1,1.5,'5',6])assert.deepEqual(available(at(wins,8)),[]);
  assert.deepEqual(available({...last,active:6}),[]);
  assert.deepEqual(available(last,{beta:true}),[]);
  assert.deepEqual(available(last,{beta:true,preview:true}),[]);
  assert.deepEqual(available(null,{preview:true}),[...side,...main]);
  const legacy={active:7,won:[...base.won,7]};
  assert.deepEqual(available(legacy),[...side,...main]);
  assert.deepEqual(available({...legacy,foundry:{step:0}}),[...side,...main]);
});

test('Ironveil checks the saved platform, both wheels, all three lines and the rescue before a live Steelarchon fight',()=>{
 const ids=['rail:wren','rail:ivo','rail:pia','duel:ironSpar','rail:orin','rail:jin','rail:rosa','rail:zed','rail:uma',
  'duel:archon','rail:unknown','rail:uma:1'];
 function available(area,changes={},options={}){
  const launched=[];
  const {game,frame}=fixture(!!options.beta,{battle:id=>{launched.push(id);return true}});
  const iron={arrived:true,wheels:['westWheel','eastWheel'],best:[2,3,5],rescue:{step:4},...changes};
  game.start();frame().scanbornChart.write(JSON.stringify({stage:4,area,iron,roads:{active:options.active??-1}}));
  for(const id of ids){
   game.close();game.start();
   const host=frame().scanbornChart;host.ready();
   const ok=options.preview?host.practice(id,()=>{}):host.battle(id,()=>{});
   assert.equal(ok,launched.includes(id),id)
  }
  return launched
 }
 assert.deepEqual(available('iron',{wheels:[],best:[0,0,0]}),ids.slice(0,4));
 assert.deepEqual(available('tunnels',{best:[0,0,0]}),ids.slice(4,7));
 assert.deepEqual(available('tunnels',{wheels:['westWheel','westWheel']}),[]);
 for(const best of [[1,3,5],[2,2,5],[2,3,4],[2,3,'5'],[2,3,5.5]])assert.deepEqual(available('foundry',{best}),[]);
 for(const rescue of [{step:3},{step:'4'},{step:5}])assert.deepEqual(available('foundry',{rescue}),ids.slice(7,9));
 for(const rescue of [{step:4},{step:0,legacy:true},undefined])assert.deepEqual(available('foundry',{rescue}),ids.slice(7,10));
 assert.deepEqual(available('foundry',{best:[4,6,13],won:true,rescue:{step:0}}),ids.slice(7,10));
 assert.deepEqual(available('foundry',{arrived:false}),[]);
 assert.deepEqual(available('foundry',{},{active:7}),[]);
 assert.deepEqual(available('reach'),[]);
 assert.deepEqual(available('iron',{},{beta:true}),[]);
 assert.deepEqual(available('iron',{},{beta:true,preview:true}),[]);
 assert.deepEqual(available('iron',{},{preview:true}),ids.slice(0,10))
});

test('Lantern Marsh allows side rivals on arrival and requires the local clue only for the next checkpoint',()=>{
  const side=['lumi','nell','finn','bea','luz','taro','maia'].map(key=>'marsh:'+key);
  const main=side.map((_,i)=>i?'route:8:'+i:'route:8');
  const ids=[...side,...main,'marsh:','marsh:Lumi','marsh:maia:1','marsh:other','route:8:0','route:8:7','route:8:1:2'];
  const base={active:8,won:[0,1,2,3,4,5,6,7]};
  const at=(wins,step,glow=step===8?'gold':null)=>({...base,beaten:[0,0,0,0,0,0,0,0,wins],marsh:{step,glow}});
  function available(roads,{beta=false,preview=false}={}){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,preview);
      launched.push(id);return true
    }});
    const save=JSON.stringify({stage:4,roads});
    game.start();frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const host=frame().scanbornChart;host.ready();
      const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save)
    }
    return launched
  }
  for(const [wins,step] of [1,2,4,5,6,7,8].entries()){
    const open=[...side.slice(0,wins+1),...main.slice(0,wins)];
    assert.deepEqual(available(at(wins,step)),[...open,main[wins]]);
    assert.deepEqual(available({...base,beaten:at(wins,step).beaten}),open);
    for(const invalid of [step-1,String(step),step-.5,step+1])assert.deepEqual(available(at(wins,invalid)),open);
  }
  const last=at(6,8);
  assert.deepEqual(available(at(6,8,'blue')),[...side,...main]);
  for(const glow of [null,'red',1])assert.deepEqual(available(at(6,8,glow)),[...side,...main.slice(0,6)]);
  for(const i of base.won)assert.deepEqual(available({...last,won:base.won.filter(j=>j!==i)}),[]);
  for(const wins of [-1,1.5,'6',7])assert.deepEqual(available(at(wins,8)),[]);
  assert.deepEqual(available({...last,active:7}),[]);
  assert.deepEqual(available(last,{beta:true}),[]);
  assert.deepEqual(available(last,{beta:true,preview:true}),[]);
  assert.deepEqual(available(null,{preview:true}),[...side,...main]);
  const legacy={active:8,won:[...base.won,8]};
  assert.deepEqual(available(legacy),[...side,...main]);
  assert.deepEqual(available({...legacy,marsh:{step:0}}),[...side,...main]);
});

test('Glassfen keeps rivals on their own island and reopens Scorpionyx after all three springs, including legacy saves',()=>{
  const ids=['fen:paz','fen:lio','fen:yara','fen:renn','fen:kiri','duel:fenSpar',
    'fen:teo','fen:marn','fen:jess','fen:orin','fen:vael','fen:nell','fen:iris','duel:scorpionyx',
    'fen:','fen:Paz','fen:unknown','fen:iris:2','fen:scorpionyx'];
  function available(area,changes={},options={}){
    const launched=[];
    const {game,frame,slot}=fixture(!!options.beta,{battle:id=>{launched.push(id);return true}});
    const fen={arrived:true,bells:['westCap','eastCap'],best:[2,3,6],...changes};
    const save=JSON.stringify({stage:4,area,fen,roads:{active:options.active??-1}});
    game.start();frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const host=frame().scanbornChart;host.ready();
      const ok=options.preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(ok,launched.includes(id),id);
      assert.equal(slot.value,save)
    }
    return launched
  }
  assert.deepEqual(available('fen',{bells:[],best:[]}),ids.slice(0,6));
  assert.deepEqual(available('ruins',{best:[]}),ids.slice(6,10));
  assert.deepEqual(available('sanctum'),ids.slice(10,14));
  assert.deepEqual(available('sanctum',{best:[4,8,10],won:true,seed:true,plant:'wood'}),ids.slice(10,14));
  for(const bells of [[],['eastCap','eastCap'],['westCap'],'westCap eastCap']){
    for(const area of ['ruins','sanctum'])assert.deepEqual(available(area,{bells}),[])
  }
  for(const best of [null,[],[1,3,6],[2,2,6],[2,3,5],[2,3,'6'],[2,3,6.5]])assert.deepEqual(available('sanctum',{best}),[]);
  for(const area of ['fen','ruins','sanctum']){
    assert.deepEqual(available(area,{arrived:false}),[]);
    assert.deepEqual(available(area,{},{active:8}),[]);
    assert.deepEqual(available(area,{},{beta:true}),[]);
    assert.deepEqual(available(area,{},{beta:true,preview:true}),[])
  }
  assert.deepEqual(available('iron'),[]);
  assert.deepEqual(available('fen',{},{preview:true}),ids.slice(0,14))
});

test('Beacon Strait keeps each checkpoint behind its signal clues and the eighth side rival across the final gate',()=>{
  const side=['ada','keel','faye','will','pia','hugo','sera','otto'].map(key=>'strait:'+key);
  const main=Array.from({length:7},(_,i)=>i?'route:9:'+i:'route:9');
  const ids=[...side,...main,'strait:','strait:Ada','strait:otto:1','strait:other','route:9:0','route:9:7','route:9:1:2'];
  const base={active:9,won:[0,1,2,3,4,5,6,7,8]};
  const at=(wins,step,beam=step===9?'gold':null)=>({...base,beaten:[0,0,0,0,0,0,0,0,0,wins],strait:{step,beam}});
  function available(roads,{beta=false,preview=false}={}){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,preview);
      launched.push(id);return true
    }});
    const save=JSON.stringify({stage:4,roads});
    game.start();frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const host=frame().scanbornChart;host.ready();
      const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save)
    }
    return launched
  }
  for(const [wins,step] of [1,2,4,5,6,7,9].entries()){
    const open=[...side.slice(0,wins+1),...main.slice(0,wins)];
    assert.deepEqual(available(at(wins,step)),[...open,main[wins]]);
    assert.deepEqual(available({...base,beaten:at(wins,step).beaten}),open);
    for(const invalid of [step-1,String(step),step-.5,step+1])assert.deepEqual(available(at(wins,invalid)),open);
  }
  const last=at(6,9);
  assert.deepEqual(available(at(6,9,'blue')),[...side.slice(0,7),...main]);
  for(const beam of [null,'red',1])assert.deepEqual(available(at(6,9,beam)),[...side.slice(0,7),...main.slice(0,6)]);
  for(const i of base.won)assert.deepEqual(available({...last,won:base.won.filter(j=>j!==i)}),[]);
  for(const wins of [-1,1.5,'6',7])assert.deepEqual(available(at(wins,9)),[]);
  assert.deepEqual(available({...last,active:8}),[]);
  assert.deepEqual(available(last,{beta:true}),[]);
  assert.deepEqual(available(last,{beta:true,preview:true}),[]);
  assert.deepEqual(available(null,{preview:true}),[...side,...main]);
  const legacy={active:9,won:[...base.won,9]};
  assert.deepEqual(available(legacy),[...side,...main]);
  assert.deepEqual(available({...legacy,strait:{step:0}}),[...side,...main]);
});

test('Duskport checks local rivals, both braziers, lens repairs and the ferry rescue before battle',()=>{
  const crews=['bea','cato','dell','mae','nico','orin','reva','gus','lark','ves'].map(k=>'port:'+k);
  const ids=[...crews,'dusk','port:','port:Cato','port:ves:2','port:dusk','port:unknown'];
  function available(area,changes={},options={}){
    const launched=[];
    const {game,frame,slot}=fixture(!!options.beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,!!options.preview);launched.push(id);return true;
    }});
    const dusk={arrived:true,clock:true,west:true,east:true,gears:2,...changes};
    const save=JSON.stringify({stage:options.stage??4,area,dusk,roads:{active:options.active??-1}});
    game.start();frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const host=frame().scanbornChart;host.ready();
      const ok=options.preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(ok,launched.includes(id),id);
      assert.equal(slot.value,save);
    }
    return launched;
  }
  assert.deepEqual(available('dusk',{clock:false,west:false,east:false,gears:0}),crews.slice(0,6));
  assert.deepEqual(available('clockworks',{gears:0}),crews.slice(6,8));
  assert.deepEqual(available('beacon'),['dusk']);
  assert.deepEqual(available('beacon',{gears:undefined,won:true}),['dusk']);
  assert.deepEqual(available('nightferry',{won:true,lit:true}),crews.slice(8));
  for(const gears of [undefined,0,1,3,'2'])assert.deepEqual(available('beacon',{gears}),[]);
  for(const flags of [{won:true},{lit:true},{won:true,lit:1}])assert.deepEqual(available('nightferry',flags),[]);
  for(const area of ['clockworks','beacon','nightferry']){
    for(const extra of [{east:false},{west:false},{east:'true'}])assert.deepEqual(available(area,{won:true,lit:true,...extra}),[]);
  }
  for(const area of ['dusk','clockworks','beacon','nightferry']){
    const complete={won:true,lit:true};
    assert.deepEqual(available(area,{...complete,arrived:false}),[]);
    for(const bad of [{stage:3},{active:9},{beta:true},{beta:true,preview:true}])assert.deepEqual(available(area,complete,bad),[]);
  }
  assert.deepEqual(available('fen',{won:true,lit:true}),[]);
  assert.deepEqual(available('dusk',{},{preview:true}),[...crews,'dusk']);
});

test('Mirror Shoals checks the Duskport departure, island access and clues before each new checkpoint',()=>{
  const side=['nia','bram','liv','orin','suki','pax','vera','sol','fin'].map(key=>'shoals:'+key);
  const main=Array.from({length:8},(_,i)=>i?'route:10:'+i:'route:10');
  const ids=[...side,...main,'shoals:','shoals:Nia','shoals:fin:1','shoals:other','route:10:0','route:10:8','route:10:1:2'];
  const base={active:10,won:[0,1,2,3,4,5,6,7,8,9]};
  const at=(wins,step)=>({...base,beaten:[0,0,0,0,0,0,0,0,0,0,wins],shoals:{step}});
  function available(roads,{beta=false,preview=false,stage=4,dusk={done:true}}={}){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,preview);launched.push(id);return true
    }});
    const save=JSON.stringify({stage,dusk,roads});
    game.start();frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const host=frame().scanbornChart;host.ready();
      const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save)
    }
    return launched
  }
  for(let wins=0;wins<8;wins++){
    const step=wins+1,open=[...side.slice(0,wins+1),...main.slice(0,wins)];
    assert.deepEqual(available(at(wins,step)),[...open,main[wins]]);
    assert.deepEqual(available({...base,beaten:at(wins,step).beaten}),open);
    for(const invalid of [step-1,String(step),step-.5,step+1])assert.deepEqual(available(at(wins,invalid)),open);
  }
  const last=at(7,8);
  for(const i of base.won)assert.deepEqual(available({...last,won:base.won.filter(j=>j!==i)}),[]);
  for(const wins of [-1,1.5,'7',8])assert.deepEqual(available(at(wins,8)),[]);
  assert.deepEqual(available({...last,active:9}),[]);
  for(const opt of [{stage:3},{dusk:null},{dusk:{done:1}},{dusk:{done:false}},{beta:true},{beta:true,preview:true}])
    assert.deepEqual(available(last,opt),[]);
  assert.deepEqual(available(null,{preview:true}),[...side,...main]);
  const legacy={active:10,won:[...base.won,10]};
  assert.deepEqual(available(legacy),[...side,...main]);
  assert.deepEqual(available({...legacy,shoals:{step:0}}),[...side,...main]);
});

test('Starfall uses the active island, all three dials and the projected image for native encounters',()=>{
  const crews=['tavi','elle','koa','niah','obi','ami','rue','lynn','nox','iris','otto','esme'].map(key=>'isles:'+key);
  const ids=[...crews,'star','isles:','isles:Otto','isles:iris:1','isles:star','isles:unknown'];
  const won=Array.from({length:11},(_,i)=>i);
  function available(area,changes={},options={}){
    const launched=[];
    const {game,frame,slot}=fixture(!!options.beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,!!options.preview);launched.push(id);return true;
    }});
    const star={arrived:true,met:true,tuned:['moon','sun','star'],projected:true,...changes};
    const roads={active:-1,won,...options.roads};
    const save=JSON.stringify({stage:options.stage??4,area,star,roads});
    game.start();frame().scanbornChart.write(save);
    for(const id of ids){
      game.close();game.start();
      const host=frame().scanbornChart;host.ready();
      const ok=options.preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(ok,launched.includes(id),id);
      assert.equal(slot.value,save);
    }
    return launched;
  }
  assert.deepEqual(available('starfall',{met:false,tuned:[],projected:false}),crews.slice(0,8));
  assert.deepEqual(available('starGallery',{projected:false}),crews.slice(8));
  assert.deepEqual(available('orrery'),['star']);
  assert.deepEqual(available('orrery',{projected:undefined,won:true}),['star']);
  for(const projected of [false,undefined,1,'true'])assert.deepEqual(available('orrery',{projected}),[]);
  for(const area of ['starGallery','orrery']){
    for(const tuned of [null,[],['star','moon'],['star','star','sun'],'moon sun star'])assert.deepEqual(available(area,{tuned}),[]);
  }
  for(const area of ['starfall','starGallery','orrery']){
    assert.deepEqual(available(area,{arrived:1}),[]);
    for(const opts of [{stage:2},{roads:{active:10}},{roads:{won:null}},{beta:true},{beta:true,preview:true}])
      assert.deepEqual(available(area,{},opts),[]);
    for(const i of won)assert.deepEqual(available(area,{},{roads:{won:won.filter(j=>j!==i)}}),[]);
  }
  assert.deepEqual(available('dusk'),[]);
  assert.deepEqual(available('dusk',{},{preview:true}),[...crews,'star']);
});

test('Pearl Trench requires a finished Starfall crossing, the current clue and the right depth',()=>{
  const side=['ada','beck','mira','joss','ren','vera','sol','tama','orin','lu'].map(k=>'trench:'+k);
  const main=Array.from({length:8},(_,i)=>i?'route:11:'+i:'route:11');
  const invalid=['trench:','trench:Ada','trench:lu:1','trench:other','route:11:0','route:11:8','route:11:1:2'];
  const won=Array.from({length:11},(_,i)=>i);
  const at=(wins,step)=>({active:11,won,beaten:[...Array(11).fill(0),wins],trench:{step}});
  function available(roads,{beta=false,preview=false,stage=4,star={done:true}}={}){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,preview);launched.push(id);return true
    }});
    const save=JSON.stringify({stage,star,roads});
    slot.value=save;
    for(const id of [...side,...main,...invalid]){
      game.start();
      const host=frame().scanbornChart;host.ready();
      const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save);
      game.close()
    }
    return launched
  }
  for(let i=0;i<8;i++){
    const earned=[...side.slice(0,i+1),...main.slice(0,i)];
    assert.deepEqual(available(at(i,i+1)),[...earned,main[i]]);
    // Older slots can replay earned encounters right away, without a trench record.
    assert.deepEqual(available({...at(i),trench:undefined}),earned);
    for(const step of [i,i+2,String(i+1),i+.5])assert.deepEqual(available(at(i,step)),earned);
  }
  const last=at(7,8);
  for(const n of won)assert.deepEqual(available({...last,won:won.filter(k=>k!==n)}),[]);
  for(const wins of [-1,1.5,'7',8])assert.deepEqual(available(at(wins,8)),[]);
  for(const active of [-1,10,12])assert.deepEqual(available({...last,active}),[]);
  for(const opt of [{stage:3},{star:null},{star:{done:1}},{star:{done:false}},{beta:true},{beta:true,preview:true}])
    assert.deepEqual(available(last,opt),[]);
  const all=[...side,...main],legacy={active:11,won:[...won,11]};
  assert.deepEqual(available(null,{preview:true}),all);
  assert.deepEqual(available(legacy),all);
  assert.deepEqual(available({...legacy,trench:{step:0}}),all);
});

test('Quiet Minute checks the Starfall reply, matching pump, archive tapes and saved area before earned battles',()=>{
  const crews=['faye','brock','ada','luke','fern','basil','ness','rory','cam','may','elio','nia','lark','ben'].map(k=>'quiet:'+k);
  const won=Array.from({length:12},(_,i)=>i);
  const invalid=['quiet:','quiet:Faye','quiet:may:1','quiet:deep','quiet:other'];
  function available(area,changes={},options={}){
    const launched=[];
    const {game,frame,slot}=fixture(!!options.beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,!!options.preview);launched.push(id);return true
    }});
    const deep={quietVersion:1,arrived:true,met:true,primed:true,pumps:['west','east'],lyra:true,
      aid:true,ferry:true,record:true,seals:['east','west'],...changes};
    const roads={active:-1,won,...options.roads},star={done:true,reply:'map',...options.star};
    const save=JSON.stringify({stage:options.stage??4,area,star,roads,deep});
    slot.value=save;
    for(const id of [...crews,'deep',...invalid]){
      game.start();
      const host=frame().scanbornChart;host.ready();
      const result=options.preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save);
      game.close()
    }
    return launched
  }
  assert.deepEqual(available('undersea',{met:false,pumps:[],lyra:false,record:false,seals:[]}),crews.slice(0,6));
  for(const reply of ['map','warn']){
    const first=reply==='map'?'west':'east',second=reply==='map'?'east':'west';
    const options={star:{reply}};
    assert.deepEqual(available('oldtown',{pumps:[first],lyra:false,record:false,seals:[]},options),crews.slice(6,10));
    assert.deepEqual(available('oldtown',{pumps:[second]},options),[]);
    assert.deepEqual(available('archive',{pumps:[first,second]},options),[...crews.slice(10),'deep']);
    for(const pumps of [null,[],[first],[second],[first,first],'west east'])assert.deepEqual(available('archive',{pumps},options),[]);
  }
  for(const seals of [null,undefined,[],['west'],['east'],['east','east'],'west east']){
    assert.deepEqual(available('archive',{seals}),crews.slice(10));
    assert.deepEqual(available('archive',{seals,won:true}),crews.slice(10));
    assert.deepEqual(available('archive',{quietVersion:undefined,seals,won:true}),[...crews.slice(10),'deep']);
  }
  for(const area of ['undersea','oldtown','archive']){
    assert.deepEqual(available(area,{arrived:1}),[]);
    for(const opts of [{stage:3},{roads:{active:11}},{roads:{won:null}},{star:{done:false}},{beta:true},{beta:true,preview:true}])
      assert.deepEqual(available(area,{},opts),[]);
    for(const i of won)assert.deepEqual(available(area,{},{roads:{won:won.filter(j=>j!==i)}}),[]);
  }
  for(const key of ['met','primed','lyra','aid','ferry','record'])assert.deepEqual(available('archive',{[key]:false}),[]);
  const old={quietVersion:undefined,primed:undefined,aid:undefined,ferry:undefined,seals:undefined};
  assert.deepEqual(available('archive',old),crews.slice(10));
  assert.deepEqual(available('archive',{...old,won:true}),[...crews.slice(10),'deep']);
  assert.deepEqual(available('starfall'),[]);
  assert.deepEqual(available('starfall',{},{preview:true}),[...crews,'deep']);
});

test('Cinderfall Rift checks the Heartstone, every crossing and the next station before awarding battle access',()=>{
  const side=['inez','moss','wren','ruy','lina','bram','ida','nell','hal','roza','cal'].map(key=>'rift:'+key);
  const main=Array.from({length:9},(_,n)=>n?'route:12:'+n:'route:12');
  const invalid=['rift:','rift:Inez','rift:cal:1','rift:unknown','route:12:0','route:12:9','route:12:1:2'];
  const won=Array.from({length:12},(_,i)=>i);
  const checkpoint=(wins,step)=>({active:12,won,beaten:{12:wins},rift:{step}});
  function available(roads,{beta=false,preview=false,stage=4,deep={done:true}}={}){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,preview);launched.push(id);return true
    }});
    const save=JSON.stringify({stage,deep,roads});
    slot.value=save;
    for(const id of [...side,...main,...invalid]){
      game.start();
      const host=frame().scanbornChart;host.ready();
      const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save);
      game.close()
    }
    return launched
  }
  for(let i=0;i<9;i++){
    const accessible=[...side.slice(0,i+1),...main.slice(0,i)];
    assert.deepEqual(available(checkpoint(i,i+1)),[...accessible,main[i]]);
    assert.deepEqual(available({...checkpoint(i),rift:undefined}),accessible);
    for(const step of [i,i+2,String(i+1),i+.5])assert.deepEqual(available(checkpoint(i,step)),accessible);
  }
  const last=checkpoint(8,9);
  for(const n of won)assert.deepEqual(available({...last,won:won.filter(k=>k!==n)}),[]);
  for(const wins of [-1,2.5,'8',9])assert.deepEqual(available(checkpoint(wins,9)),[]);
  for(const active of [-1,11,13])assert.deepEqual(available({...last,active}),[]);
  for(const opt of [{stage:3},{deep:null},{deep:{done:1}},{deep:{done:false}},{beta:true},{beta:true,preview:true}])
    assert.deepEqual(available(last,opt),[]);
  const all=[...side,...main],legacy={active:12,won:[...won,12]};
  assert.deepEqual(available(null,{preview:true}),all);
  assert.deepEqual(available(legacy),all);
  assert.deepEqual(available({...legacy,back:true,rift:{step:0}}),all);
});

test('First Bell battle access follows Cinderfall Rift, the two towers, tuning and the echoes',()=>{
  const crews=['esme','toby','rafe','gwen','milo','vera','jade','otto','rae','zed',
    'dell','otis','ines','fil','quin','lux'].map(k=>'bell:'+k);
  const won=Array.from({length:13},(_,i)=>i);
  const invalid=['bell:','bell:Esme','bell:lux:1','bell:kiln','bell:other'];
  function available(area,changes={},options={}){
    const launched=[];
    const {game,frame,slot}=fixture(!!options.beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,!!options.preview);launched.push(id);return true
    }});
    const kiln={bellVersion:1,arrived:true,met:true,cooled:['west','east'],supply:['west','east'],
      tuning:['east','west'],rung:true,echoes:['west','east'],...changes};
    const roads={active:-1,won,...options.roads},deep={done:true,...options.deep};
    const save=JSON.stringify({stage:options.stage??4,area,deep,roads,kiln});
    slot.value=save;
    for(const id of [...crews,'kiln',...invalid]){
      game.start();
      const host=frame().scanbornChart;host.ready();
      const result=options.preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save);
      game.close()
    }
    return launched
  }
  const rivals=crews.slice(10),all=[...rivals,'kiln'];
  assert.deepEqual(available('emberdeep',{met:false,cooled:[],supply:[],tuning:[],rung:false,echoes:[]}),crews.slice(0,10));
  assert.deepEqual(available('crucible'),all);
  for(const area of ['emberdeep','crucible']){
    assert.deepEqual(available(area,{arrived:1}),[]);
    for(const opts of [{stage:3},{roads:{active:12}},{roads:{won:null}},{deep:{done:1}},{beta:true},{beta:true,preview:true}])
      assert.deepEqual(available(area,{},opts),[]);
    for(const i of won)assert.deepEqual(available(area,{},{roads:{won:won.filter(j=>j!==i)}}),[]);
  }
  for(const key of ['met','rung'])assert.deepEqual(available('crucible',{[key]:false}),[]);
  for(const parts of [null,undefined,[],['west'],['east'],['east','east'],'west east']){
    for(const key of ['supply','cooled','tuning'])assert.deepEqual(available('crucible',{[key]:parts}),[]);
    assert.deepEqual(available('crucible',{echoes:parts}),rivals);
    assert.deepEqual(available('crucible',{echoes:parts,won:true}),rivals);
  }
  const legacy={bellVersion:undefined,supply:undefined,tuning:undefined,echoes:undefined};
  assert.deepEqual(available('crucible',legacy),rivals);
  assert.deepEqual(available('crucible',{...legacy,won:true}),all);
  assert.deepEqual(available('undersea'),[]);
  assert.deepEqual(available('undersea',{},{preview:true}),[...crews,'kiln']);
});

test('Moonpetal Way requires a First Bell answer and gates both banks by the last cleared crossing',()=>{
  const side=['nellie','kit','amari','sylvie','jiro','maeve','jonas','isla','dev','orla','hen','finn'].map(k=>'petal:'+k);
  const main=Array.from({length:9},(_,n)=>n?'route:13:'+n:'route:13');
  const invalid=['petal:','petal:Nellie','petal:finn:1','petal:unknown','route:13:0','route:13:9','route:13:1:2'];
  const won=Array.from({length:13},(_,i)=>i);
  const checkpoint=(wins,step)=>({active:13,won,beaten:{13:wins},petal:{step}});
  function available(roads,{beta=false,preview=false,stage=4,kiln={done:true,call:'home'}}={}){
    const launched=[];
    const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
      assert.equal(practice,preview);launched.push(id);return true
    }});
    const save=JSON.stringify({stage,kiln,roads});
    slot.value=save;
    for(const id of [...side,...main,...invalid]){
      game.start();
      const host=frame().scanbornChart;host.ready();
      const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
      assert.equal(result,launched.includes(id),id);
      assert.equal(slot.value,save);
      game.close()
    }
    return launched
  }
  for(let i=0;i<9;i++){
    const accessible=[...side.slice(0,i+1),...(i>=4?['petal:hen']:[]),...main.slice(0,i)];
    for(const call of ['home','below'])
      assert.deepEqual(available(checkpoint(i,i+1),{kiln:{done:true,call}}),[...accessible,main[i]]);
    assert.deepEqual(available({...checkpoint(i),petal:undefined}),accessible);
    for(const step of [i,i+2,String(i+1),i+.5])assert.deepEqual(available(checkpoint(i,step)),accessible);
  }
  const last=checkpoint(8,9);
  for(const n of won)assert.deepEqual(available({...last,won:won.filter(k=>k!==n)}),[]);
  for(const wins of [-1,2.5,'8',9])assert.deepEqual(available(checkpoint(wins,9)),[]);
  for(const active of [-1,12,14])assert.deepEqual(available({...last,active}),[]);
  for(const opt of [{stage:3},{kiln:null},{kiln:{done:true,call:'fake'}},{kiln:{done:false,call:'home'}},
    {beta:true},{beta:true,preview:true}])assert.deepEqual(available(last,opt),[]);
  const all=[...side,...main],legacy={active:13,won:[...won,13]};
  assert.deepEqual(available(null,{preview:true}),all);
  assert.deepEqual(available(legacy),all);
  assert.deepEqual(available({...legacy,back:true,petal:{step:0}}),all);
});

test('Wellspring rivals require a valid chapter checkpoint and cannot run in Source Hall or earlier chapters',()=>{
 const ids='suki jem enid teo remi bea kip faye otso lark dara bo oona seth june ash'.split(' ').map(k=>'spring:'+k);
 const won=Array.from({length:14},(_,i)=>i);
 function available(changes={},beta=false,preview=false){
  const launched=[];
  const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
   assert.equal(practice,preview);launched.push(id);return true
  }});
  const save=JSON.stringify({stage:4,area:'wellspring',kiln:{done:true,call:'below'},roads:{active:-1,won},origin:{arrived:true},...changes});
  slot.value=save;
  for(const id of [...ids,'spring:','spring:suki:2','spring:Suki','spring:other']){
   game.start();const host=frame().scanbornChart;host.ready();
   const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
   assert.equal(result,launched.includes(id),id);assert.equal(slot.value,save);game.close()
  }
  return launched
 }
 assert.deepEqual(available(),ids);
 assert.deepEqual(available({stage:1},false,true),ids);
 assert.deepEqual(available({},true,true),[]);
 for(const patch of [{stage:3},{area:'sourcehall'},{origin:{arrived:false}},{roads:{active:13,won}},
  {kiln:{done:true,call:null}},{kiln:{done:false,call:'below'}},{roads:{active:-1,won:won.slice(0,-1)}}]){
  assert.deepEqual(available(patch),[])
 }
});

test('Dawn Ascent unlocks Riven only after the tenth checkpoint and keeps practice separate',()=>{
 const crew=['lux','kip','raine','sol','orin','ness','riven'].map(k=>'dawn:'+k);
 const main=Array.from({length:10},(_,n)=>n?'route:14:'+n:'route:14'),won=Array.from({length:14},(_,n)=>n);
 const invalid=['dawn:','dawn:Riven','dawn:riven:1','dawn:vale','route:14:0','route:14:10','route:14:1:2'];
 const checkpoint=(wins,step)=>({active:14,won,beaten:{14:wins},dawn:{step}});
 function available(roads,{beta=false,preview=false,stage=4,origin={done:true}}={}){
  const launched=[];
  const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
   assert.equal(practice,preview);launched.push(id);return true
  }});
  const save=JSON.stringify({stage,origin,roads});slot.value=save;
  for(const id of [...crew,...main,...invalid]){
   game.start();
   const host=frame().scanbornChart;host.ready();
   const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
   assert.equal(result,launched.includes(id),id);assert.equal(slot.value,save);game.close()
  }
  return launched
 }
 for(let i=0;i<10;i++){
  const accessible=[...crew.filter((_,j)=>[0,2,3,5,7,9,10][j]<=i),...main.slice(0,i)];
  assert.deepEqual(available(checkpoint(i,i+1)),[...accessible,main[i]]);
  for(const step of [undefined,i,i+2,String(i+1)])assert.deepEqual(available(checkpoint(i,step)),accessible)
 }
 const legacy={active:14,won:[...won,14]},all=[...crew,...main];
 assert.deepEqual(available(legacy),all);assert.deepEqual(available(null,{preview:true}),all);
 for(const n of won)assert.deepEqual(available({...legacy,won:legacy.won.filter(k=>k!==n)}),[]);
 for(const opt of [{stage:3},{origin:null},{origin:{done:false}},{beta:true},{beta:true,preview:true}])
  assert.deepEqual(available(legacy,opt),[]);
 for(const wins of [10,-1,1.5,'9'])assert.deepEqual(available(checkpoint(wins,10)),[]);
 assert.deepEqual(available({...legacy,active:13}),[])
});

test('The Citadel and Sky Vault only launch the rivals and boss available at the saved checkpoint',()=>{
 const ids=Array.from({length:12},(_,i)=>'vault:'+i),outside=ids.slice(0,8),inside=ids.slice(8);
 const won=Array.from({length:15},(_,n)=>n);
 const clear={arrived:true,met:true,seals:['reef','crater','hollow'],open:true};
 const finale={...clear,knockVersion:1,echoes:5};
 const save={stage:4,area:'skyvault',roads:{active:-1,won},origin:{done:true},finale};
 function available(changes={},beta=false,preview=false){
  const launched=[];
  const {game,frame,slot}=fixture(beta,{battle:(id,finish,practice)=>{
   assert.equal(practice,preview);launched.push(id);return true
  }});
  const raw=JSON.stringify({...save,...changes});slot.value=raw;
  for(const id of [...ids,'finale','vault:','vault:00','vault:12','vault:0:2','vault:-1','vault:constructor']){
   game.start();const host=frame().scanbornChart;host.ready();
   const result=preview?host.practice(id,()=>{}):host.battle(id,()=>{});
   assert.equal(result,launched.includes(id),id);assert.equal(slot.value,raw);game.close()
  }
  return launched
 }
 assert.deepEqual(available({area:'awakening',finale:{arrived:true}}),outside);
 assert.deepEqual(available({area:'awakening'}),outside);
 assert.deepEqual(available({finale:clear}),[...inside,'finale'],'pre-expansion open vault');
 for(const echoes of [3,4])assert.deepEqual(available({finale:{...finale,echoes}}),inside);
 assert.deepEqual(available(),[...inside,'finale']);
 for(const delta of [{met:false},{open:false},{seals:['reef','crater','reef']},{seals:null},
  {knockVersion:0},{knockVersion:null},{knockVersion:undefined},{knockVersion:null,echoes:null},
  ...[undefined,'5',-1,0,2,4.5,6].map(echoes=>({echoes}))]){
  assert.deepEqual(available({finale:{...finale,...delta}}),[],JSON.stringify(delta))
 }
 for(const area of ['awakening','skyvault']){
  for(const i of won)assert.deepEqual(available({area,roads:{active:-1,won:won.filter(n=>n!==i)}}),[]);
  for(const bad of [{roads:{active:14,won}},{origin:null},{origin:{done:false}},{stage:3},
   {finale:{...finale,arrived:false}},{finale:null}])assert.deepEqual(available({area,...bad}),[])
 }
 assert.deepEqual(available({area:'wellspring'}),[]);
 assert.deepEqual(available({stage:0,roads:null,finale:null},false,true),[...ids,'finale']);
 assert.deepEqual(available({},true),[]);assert.deepEqual(available({},true,true),[])
});

test('parked and stale vault frames cannot double-settle a victory or read another journey’s stone status',()=>{
 const pending=[],outcomes=[];
 const {slot,frame,game}=fixture(false,{battle:(id,finish)=>{pending.push(finish);return true},stoneStatus:()=>'spent'});
 const saved=JSON.stringify({stage:4,area:'skyvault',origin:{done:true},roads:{active:-1,won:Array.from({length:15},(_,n)=>n)},
  finale:{arrived:true,met:true,seals:['hollow','crater','reef'],open:true,knockVersion:1,echoes:5}});
 slot.value=saved;
 const start=()=>{game.start();const host=frame().scanbornChart;host.ready();return host};
 const fight=host=>host.battle('finale',won=>outcomes.push(won));
 const first=start();assert.equal(first.stoneStatus(),'spent');
 assert.equal(fight(first),true);assert.equal(fight(first),false);
 pending[0](false);pending[0](true);assert.deepEqual(outcomes,[false]);
 game.start();assert.equal(fight(first),true);
 game.close();const next=start();pending[1](true);
 assert.deepEqual(outcomes,[false]);assert.equal(first.stoneStatus(),'unsaved');
 slot.value='{"stage":1}';
 assert.equal(fight(next),false);
 assert.throws(()=>next.write(saved),/Session only/);
 assert.equal(next.stoneStatus(),'unsaved');assert.equal(fight(next),false);
 assert.equal(slot.writes,0);assert.equal(slot.value,'{"stage":1}')
});

test('wild training follows every district and route, can repeat and never finishes a guardian or sighting',()=>{
 const nodes=[],calls=[],player={code:'a',name:'Tideclaw',hp:25,max:31,level:12};
 const element=()=>({
  style:{},isConnected:true,append(){},focus(){},setAttribute(){},addEventListener(){},
  showModal(){this.open=true},close(){this.open=false},querySelector:()=>({focus(){}}),
  replaceChildren(){nodes.length=0}
 });
 const root=element(),find=label=>nodes.find(n=>n.textContent===label);
 let prepare,settle;
 const ctx=vm.createContext({
  chartBeta:false,previewMode:false,scene:'city',modal:null,now:0,lastTime:0,
  progress:{stage:1,field:{wild:['Gustrel']},roads:{active:-1,back:false}},
  species:[],fireSpecies:[],leafKinds:[],sparks:[],frostKinds:[],metalKinds:[],toxicKinds:[],
  document:{getElementById:()=>root,createElement(){const n=element();nodes.push(n);return n}},
  chartHost:{
   onPrepare(fn){prepare=fn},party:()=>({order:['a'],roster:[player]}),
   plan:id=>({level:Number(id.split(':')[1])+1,rareChance:.1,rareLevel:4,pool:['Gustrel','Cindercub','Mossback','Voltrix']}),
   battle(id,finish){calls.push(id);settle=finish;return true}
  },
  openPanel(type){ctx.modal={type}},closePanel(){ctx.modal=null},toast(){},draw(){},screenEl:{focus(){}}
 });
 const world=source('chart/world.js');
 vm.runInContext(source('chart/roads.js'),ctx);
 vm.runInContext(world.slice(world.indexOf('function useHostArena()'),world.indexOf('function resumeArenaScene()')),ctx);
 vm.runInContext(source('chart/outposts.js'),ctx);
 const towns=vm.runInContext('towns',ctx),areas=vm.runInContext('districts.map(d=>d.areas[0])',ctx);
 towns.train();assert.equal(root.open,undefined,'Riven comes first');
 ctx.progress.stage=4;ctx.previewMode=true;towns.train();assert.equal(root.open,undefined,'no preview farming');
 ctx.previewMode=false;
 for(const [i,scene] of areas.entries()){
  ctx.scene=scene;ctx.progress.roads.active=-1;
  const saved=JSON.stringify(ctx.progress);
  ctx.modal={type:'trainingBattle'};prepare('train');
  assert.ok(find('Wild Scanborn  ·  Lv '+(i+1)));
  assert.ok(find('Rare  ·  10% chance'));assert.ok(find('Voltrix  ·  Lv 4'));
  find('Find a wild Scanborn').onclick();
  assert.equal(calls.at(-1),'train:'+i);
  settle(true);towns.refreshAfterBattle();
  find('Train again').onclick();assert.equal(calls.at(-1),'train:'+i);
  settle(true);towns.refreshAfterBattle();find('Leave').onclick();
  assert.equal(JSON.stringify(ctx.progress),saved);
  if(!i)continue;
  for(const back of [true,false]){
   ctx.scene='trail';ctx.progress.roads={active:i-1,back};
   towns.train();find('Find a wild Scanborn').onclick();
   assert.equal(calls.at(-1),'train:'+i);
   settle(true);towns.refreshAfterBattle();find('Leave').onclick()
  }
 }
 ctx.modal={type:'trainingBattle'};prepare('back');assert.equal(ctx.modal,null);
 prepare('team');assert.ok(find('My team'));
 towns.train();find('Find a wild Scanborn').onclick();player.hp=0;
 settle(false);towns.refreshAfterBattle();
 assert.ok(find('My team'));assert.ok(!find('Train again'),'heal or switch first')
});

test('the gold scarf belongs only to Lyra’s guide, in every direction and walking pose',()=>{
  const draw=renderer(),scarf=pixels=>pixels.some(p=>p[4]==='#ffbf36');
  for(const dir of ['left','right','up','down'])for(const step of [0,1,2]){
    assert.ok(scarf(spriteFrame(draw,'labGuide',dir,step)),dir+' '+step);
    assert.ok(!scarf(spriteFrame(draw,'tideclaw',dir,step)));
  }
});

test('story names follow every selected species and form, independently of First Hunt and battle order',()=>{
  const host=source('script.js'),world=source('chart/world.js');
  const names=vm.runInNewContext(host.slice(host.indexOf('const families = ['),host.indexOf('// Preserve issued draws.'))+
    'families.flatMap(f=>f.forms.map(m=>m.name))');
  const squad={order:['scan','starter'],roster:[{code:'starter',name:'Emberfang',hp:12}]};
  const ctx=vm.createContext({chartHost:{party:()=>squad},previewMode:false,progress:{stage:1},modal:null,
    document:{getElementById:()=>({addEventListener(){}})},
    species:[],fireSpecies:[],leafKinds:[],sparks:[],frostKinds:[],metalKinds:[],toxicKinds:[]});
  const evaluate=code=>vm.runInContext(code,ctx);
  evaluate(source('chart/outposts.js'));
  evaluate(world.slice(world.indexOf('function playerPartner('),world.indexOf('function talk(')));
  assert.ok(names.length>=72);
  for(const name of names)for(const radiant of [false,true]){
    squad.roster[1]={code:'scan',name,radiant,hp:10};
    const label=(name==='Tideclaw'?'your ':'')+(radiant?'Radiant ':'')+name;
    evaluate('towns.refreshAfterBattle()');
    assert.equal(evaluate('playerPartner()'),label);
    assert.equal(evaluate('playerPartner(true)'),label);
    squad.roster[1].hp=0;
    assert.equal(evaluate('playerPartner()'),label);
    assert.equal(evaluate('playerPartner(true)'),'Emberfang');
  }
  assert.equal(evaluate('previewMode=true;playerPartner()'),'your partner');
  squad.order=[];
  assert.equal(evaluate('previewMode=false;towns.refreshAfterBattle();playerPartner()'),'your partner');
  assert.equal(squad.roster.length,2);
});

test('the guide follows turns, waits on reversals and reforms the trail at a new doorway',()=>{
  const world=source('chart/world.js'),genesis=source('chart/genesis.js');
  const ctx=vm.createContext({previewMode:false,progress:{stage:0},scene:'city',player:{x:4,y:4,dir:'right'},
    world:{W:12,H:12,blocked:new Set(['2,4'])},beings:()=>[],localPeople:()=>[],visibleHerd:()=>[],
    outsideMap:()=>true,onRoad:()=>false,reefRooms:[],modal:null,hasMoved:false});
  const evaluate=code=>vm.runInContext(code,ctx);
  evaluate(world.slice(world.indexOf('const dirs='),world.indexOf('let canSave='))+
    'let follower,step=null,route=[],pressed=[],padDir="",arrive=null,routeTarget=null,walkCycle=0;'+
    world.slice(world.indexOf('function walkable('),world.indexOf('function nearObject('))+
    world.slice(world.indexOf('function facing('),world.indexOf('function pathTo('))+
    world.slice(world.indexOf('function moveFrame('),world.indexOf('function useAction('))+
    genesis.slice(genesis.indexOf('let guideTile='),genesis.indexOf('function loadSlot(')));
  assert.equal(evaluate('resetFollowers();guideTile'),null);
  evaluate('progress.stage=1;resetFollowers()');
  assert.equal(evaluate('keyFor(follower)'),'3,4');
  assert.ok(evaluate('walkable(guideTile.x,guideTile.y)'));
  const trail=()=>evaluate('[player,follower,guideTile].map(keyFor).join(" ")');
  for(const [x,y,expected] of [[5,4,'5,4 4,4 3,4'],[5,5,'5,5 5,4 4,4'],[5,4,'5,4 5,5 4,4'],[5,3,'5,3 5,4 5,5']]){
    evaluate('route=[loc('+x+','+y+')];moveFrame(0);moveFrame(150)');
    assert.equal(trail(),expected);
  }
  evaluate("player={x:7,y:9,dir:'up'};resetFollowers()");
  assert.equal(trail(),'7,9 7,10 7,11');
  assert.equal(evaluate('previewMode=true;resetFollowers();guideTile'),null);
});


test('the active 3D wardrobe only passes validated Seeker fields to the account',()=>{
  const writes=[];
  const {window,game,frame,slot}=fixture(false,{
    saveLook(name,choices){writes.push([name,choices]);return true}
  });
  window.ScanbornSeekerAvatar=avatar;
  const draft=avatar.updateProfile({name:'  Fern  ',favourite:'ignore',claims:{bonus:1}},{hair:4,jacket:3,neck:'scarf'});
  game.start();
  const host=frame().scanbornChart;
  assert.equal(host.saveLook(draft),false);
  host.ready();
  assert.ok(host.saveLook(draft));
  assert.ok(host.saveLook({avatarV4:draft.avatarV4}));
  assert.deepEqual(writes,[['Fern',draft.avatarV4.choices],[null,draft.avatarV4.choices]]);
  assert.equal(host.saveLook({...draft,name:'x'.repeat(25)}),false);
  assert.equal(host.saveLook({...draft,avatarV4:{...draft.avatarV4,version:2}}),false);
  for(const extra of [{hair:10},{neck:'unknown'},{coins:10}]){
    const choices={...draft.avatarV4.choices,...extra};
    assert.equal(host.saveLook({avatarV4:{...draft.avatarV4,choices}}),false);
  }
  slot.allowed=false;
  assert.equal(host.saveLook(draft),false);
  slot.allowed=true;
  game.suspend();
  assert.equal(host.saveLook(draft),false);
  game.start();
  slot.value='{"stage":1}';
  assert.equal(host.saveLook(draft),false,'another tab owns the latest checkpoint');
  game.close();
  game.start();
  frame().scanbornChart.ready();
  assert.equal(host.saveLook(draft),false,'closed scenes cannot edit later profiles');
  assert.equal(writes.length,2);
  assert.equal(slot.writes,0);
});

test('the companion call checks the current roster and the exact Standard or Radiant form',()=>{
  const calls=[],roster=[{name:'Luminox'},{name:'Emberfang',radiant:true}];
  const {window,game,frame}=fixture(false,{
    party(action){assert.equal(action,'view');return {order:[],roster}}
  });
  window.ScanbornCries={dex:m=>calls.push([m.name,m.radiant])};
  game.start();
  const host=frame().scanbornChart;
  host.cry('Emberfang',true);
  host.ready();
  host.cry('Luminala',false);
  host.cry('Luminala',true);
  host.cry('Emberfang',false);
  host.cry('Emberfang',true);
  host.cry('Tideclaw',false);
  roster.pop();
  host.cry('Emberfang',true);
  game.suspend();
  host.cry('Luminala',false);
  game.close();
  host.cry('Luminala',false);
  assert.deepEqual(calls,[['Luminala',false],['Emberfang',true]]);
});

test('a 3D load failure opens Classic without granting progress or changing the device choice',()=>{
  const {game,frame,slot}=fixture();
  slot.value=JSON.stringify({stage:2,lit:[0]});
  game.start();
  const first=frame().scanbornChart;
  assert.equal(first.world3D,true);
  first.failed();
  const second=frame().scanbornChart;
  assert.equal(second.world3D,false);
  assert.equal(slot.writes,0);
  assert.equal(second.read(),slot.value);
  assert.throws(()=>first.write('{}'));
  second.failed();
  assert.equal(frame().scanbornChart,second);
});

test('view changes preserve the same story, rest-stop receipts and stale-save guards',()=>{
  const {game,frame,slot}=fixture();
  game.start();
  const first=frame().scanbornChart;
  const data={stage:4,beachCafe:{brew:3,used:1},skyLodge:{flight:2},wickHouse:{signal:3},
    origin:{bridge:true,mail:{carried:3,delivered:1,used:1}},
    finale:{open:true,tokens:[2,18,23],lights:[2,18],used:4}};
  first.ready();first.write(JSON.stringify(data));
  assert.ok(first.switchView());
  const classic=frame().scanbornChart;
  assert.equal(classic.world3D,false);
  assert.equal(first.switchView(),false);
  classic.ready();
  classic.write(JSON.stringify({stage:4,origin:{bridge:true},finale:{open:true,tokens:[2,18,23],used:3}}));
  assert.deepEqual(JSON.parse(slot.value),data);
  assert.ok(classic.switchView());
  const again=frame().scanbornChart;
  again.ready();
  assert.equal(again.world3D,true);
  assert.equal(again.read(),slot.value);
  slot.value='{"stage":1}';
  assert.equal(again.switchView(),false);
  assert.equal(slot.value,'{"stage":1}');
});

test('the 3D world loads only production scripts, in dependency order, under the active host',()=>{
  let ready=false;
  const loaded=[],world={active:()=>true};
  const document={createElement:()=>({}),head:{append:n=>loaded.push(n)}};
  const window={City3:world,frameElement:{scanbornChart:{beta:false,world3D:true,ready(){ready=true}}},
    addEventListener(){},removeEventListener(){}};
  run('host',{window,document});
  const scripts=loaded.filter(f=>f.src);
  assert.match(scripts[0].src,/^3d\/three\.js/);
  assert.match(scripts.at(-1).src,/^3d\/controls\.js/);
  for(const tag of scripts){
    assert.equal(tag.async,false);
    const path='chart/'+tag.src.split('?')[0];
    assert.doesNotMatch(path,/developer|unlocked|free-mode/);
    const code=source(path);
    assert.doesNotMatch(code,/storyTest|openWorldEntry|installUnlockedWorld|developer-play\.html/);
    new vm.Script(code,{filename:path});
  }
  scripts.at(-1).onload();
  assert.ok(ready);
});

test('rest stops charge the Market price for one valid item and reject a full or locked bag',()=>{
  const game=source('script.js');
  const body=game.slice(game.indexOf('function cafeSupplies('),game.indexOf('function storyParty('));
  let paid=0;
  const ctx={economyWritable:true,inventoryWritable:true,missionState:{},inventory:{potion:1},hunterCoins:60,
    shopPrices:{potion:30},gameStorage:{setItem(){}},inventoryKey:'bag',
    trainingPurchase(cost,fn){if(!fn())return 'write failed';paid+=cost;return ''}};
  vm.runInNewContext(body,ctx);
  assert.equal(ctx.cafeSupplies('cafeBuy','__proto__'),null);
  assert.ok(ctx.cafeSupplies('cafeBuy','potion').ok);
  assert.equal(ctx.inventory.potion,2);
  ctx.missionState.seekerPendingRank=1;
  assert.equal(ctx.cafeSupplies('cafeBuy','potion'),null);
  ctx.missionState.seekerPendingRank=0;
  ctx.inventory.potion=9999;
  assert.equal(ctx.cafeSupplies('cafeBuy','potion'),null);
  assert.equal(paid,30);
});
