'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const {join}=require('node:path');

// Run the game's 3D map, progression and collision scripts in their real load order.
// Painting is suppressed. Object positions, blockers and route selection are real.
function chartFixture(){
 const read=name=>fs.readFileSync(join(__dirname,'../chart',name),'utf8');
 const draw=new Proxy({getImageData:(x,y,w,h)=>draw.createImageData(w,h),createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(4*w*h)}),measureText:()=>({width:36}),createLinearGradient:()=>draw,createRadialGradient:()=>draw},
  {get:(target,key)=>target[key]||(()=>{})});
 const element=()=>({getContext:()=>draw,getBoundingClientRect:()=>({width:390,height:844}),
  addEventListener(){},setAttribute(){},style:{},classList:{add(){},remove(){}}});
 const context=vm.createContext({
  document:{getElementById:element,createElement:element,addEventListener(){},body:element()},
  matchMedia:()=>({matches:false}),innerWidth:390,innerHeight:844,devicePixelRatio:1,
  Image:class{},chartBeta:false,chartHost:{read:()=>null,write(){throw Error('Unexpected save')},world3D:true,
   onResume(){},plan:()=>({trainer:'Rival',names:['Riptalon']})},
  City3:{direction:k=>k},addEventListener(){},console
 });
 context.window=context;
 const run=(code,filename='fixture')=>vm.runInContext(code,context,{filename});
 run('const Math=globalThis.Math;');
 const host=read('host.js');
 const variants=new Set(JSON.parse(host.match(/const variants=new Set\((\[[^\]]+\])/)[1].replaceAll("'",'"')));
 const files=JSON.parse(host.match(/for\(const file of (\[[^\]]+\])/)[1].replaceAll("'",'"'));
 for(const name of files){
  if(name==='controls')break;
  const path=(variants.has(name)?'3d/':'')+name+'.js';
  run(read(path),path);
 }
 return run;
}

const routeSetup=`
 function enterDistrict(i,visit=true){
  progress=fresh();
  progress.area=districts[i].areas[0];
  progress.stage=i?4:0;
  progress.sailed=i>0;progress.visited=i>=2;
  progress.roads.won=Array.from({length:i},(_,n)=>n);
  progress.field.cleared=progress.roads.won.slice();
  for(const [j,name] of ['fire','wood','storm','ice','wind','iron','fen','dusk','star','deep','kiln','origin','finale'].entries()){
   progress[name].arrived=i>=j+3
  }
  if(i>1){
   progress.sightings=[...species];progress.shell=progress.rang=progress.forged=true
  }
  modal=null;
  const d=districts[i];if(visit)place(d.areas[0],d.x,d.y,'down')
 }
 function enterRoad(i){
  enterDistrict(i,false);
  progress.stage=4;
  progress.roads.active=i;
  progress.field.cleared.push(i);
  place('trail',5,roadY(i,5),'right')
 }
 function checkTrail(){
  const q=objective(), state=JSON.stringify(progress), v=questRoute(q);
  if(!v||v.blocked||v.distance!==v.path.length||v.near||v.active)throw Error('No route to '+q.target);
  if(questRoute(q).path!==v.path)throw Error('Duplicate path search');
  let prev=player;
  for(const tile of v.path){
   if(!walkable(tile.x,tile.y)||distance(prev,tile)!==1)throw Error('Invalid step '+JSON.stringify(tile));
   prev=tile
  }
  if(state!==JSON.stringify(progress))throw Error('Drawing the route changed the save');
  followQuest(q);
  const started=questRoute(q);
  if(!started?.active||JSON.stringify(v.path)!==JSON.stringify(route))throw Error('Walk mismatch at '+q.target);
  followQuest(q);
  if(route.length||arrive||questRoute(q)?.active)throw Error('The second press should stop walking');
  return v.target.kind
 }
`;
const run=chartFixture();
run(routeSetup);
const goals=['lab','escapee','rivenReef','cinder','terra','juno','eira','sora','railSora','fenTerra','portMarina','starIona','deepRiven','kilnCinder','springRiven','skyRiven'];
const roadGoals=[...Array(5).fill('roadRival'),'ghostRiven','flightBoard','runGlider','marshLamp','straitStop0','shoalStop0','trenchStop0','riftStop0','petalStop0','dawnStop0'];
test('all 16 chapter openings use the same legal route for the trail and the quest command',()=>{
 assert.equal(run('districts.length'),goals.length);
 goals.forEach((goal,i)=>assert.equal(run('enterDistrict('+i+');checkTrail()'),goal,'chapter '+(i+1)));
});
test('all 15 route openings respect the active road and rival barriers',()=>{
 assert.equal(run('crossings.length'),roadGoals.length);
 roadGoals.forEach((goal,i)=>assert.equal(run('enterRoad('+i+');checkTrail()'),goal,'route '+(i+1)));
});
test('walking to Genesis Lab enters the actual room, then the next marker finds Lyra',()=>{
 run(`enterDistrict(0);followQuest();for(let j=0;j<25&&scene==='city';j++)moveFrame(150)`);
 assert.equal(run('scene'),'lab');
 assert.equal(run('questRoute().target.kind'),'lyra');
 assert.equal(run('progress.stage'),0);
 run("progress.stage=1");
 assert.equal(run('questRoute().target.type'),'exit');
 run("followQuest();for(let j=0;j<5&&scene!=='city';j++)moveFrame(150)");
 assert.equal(run('scene'),'city');
 assert.equal(run('questRoute().target.kind'),'arena');
 assert.equal(run('questRoute().active'),true);
 assert.equal(run('followQuest();route.length'),0);
});
test('numeric relay zero is a real marker, switches after lighting and cannot advance during a modal',()=>{
 run("enterDistrict(0);progress.stage=2;place('city',22,7,'up')");
 assert.equal(run('questRoute().target.i'),0);
 assert.equal(run('questRoute().near'),true);
 assert.equal(run('questRoute().distance'),0);
 run('progress.lit.push(0)');
 assert.notEqual(run('questRoute().target.i'),0);
 run("openPanel('map')");
 assert.equal(run('questRoute()'),null);
 assert.equal(run('followQuest();route.length'),0);
 run('closePanel()');
});
test('steering takes over and a new blocker invalidates the next edge',()=>{
 run("enterDistrict(0);followQuest();pressed=['right'];moveFrame(150);release();moveFrame(150)");
 assert.equal(run('questRoute().active'),false);
 assert.equal(run("player.x"),23);
 run("const obstacle=keyFor(questRoute().path[0]);world.blocked.add(obstacle);now+=500");
 assert.equal(run("questRoute().path.some(o=>keyFor(o)===obstacle)"),false);
 run("world.blocked.delete(obstacle);questMemo=null");
});
test('a cut-off player gets no misleading straight line and can recover without moving',()=>{
 run(`enterDistrict(0);const baseWorld=world;
  world={...world,blocked:new Set(world.blocked)};
  for(const [x,y] of Object.values(dirs))world.blocked.add(keyFor(loc(player.x+x,player.y+y)))`);
 assert.equal(run('questRoute().distance'),null);
 assert.equal(run('questRoute().blocked&&questRoute().path.length===0'),true);
 run('world.blocked.clear();now+=800');
 assert.equal(run('questRoute().blocked'),false);
 run('world=baseWorld');
});
test('open bridges point through the sign to the real transfer tile',()=>{
 run("enterDistrict(0);progress.stage=4;progress.field.cleared=[0];place('city',68,18,'right')");
 assert.equal(run('questRoute().target.kind'),'sunwalk');
 assert.equal(run('questRoute().marker.x'),run("shorePath('sunwalk').edge"));
 assert.equal(run('questRoute().path.at(-1).x'),run("shorePath('sunwalk').edge"));
 run("followQuest();for(let j=0;j<15&&scene==='city';j++)moveFrame(150)");
 assert.equal(run('scene'),'trail');
 assert.equal(run('questRoute().active&&questRoute().target.kind'),'roadRival');
 assert.equal(run('followQuest();route.length'),0);
 run("enterDistrict(14);progress.origin.bridge=true;place('wellspring',34,15,'up')");
 assert.equal(run("questRoute({target:'sourceGate'}).marker.y"),9);
 run("enterDistrict(15);progress.finale.open=true;place('awakening',36,15,'up')");
 assert.equal(run("questRoute({target:'skyDoor'}).marker.y"),4);
 run("place('skyvault',4,16,'left')");
 assert.equal(run("questRoute({target:'vaultExit'}).marker.x"),2);
});

function fieldFixture(){
 const run=chartFixture();
 run(routeSetup);
 run(`chartHost.write=data=>chartHost.saved=data;
  City3.active=()=>true;City3.tick=()=>{};
  window.draw=window.requestAnimationFrame=()=>{};
  window.cinematic=window.inRivalBattle=()=>false;
  document.querySelector=()=>null;
  now=lastTime=1000;
  function travelFrames(fps){
   let n=0;
   while(!modal&&(step||route.length||arrive)&&n<500){frame(now+1000/fps);n++}
   return n
  }`);
 const controls=fs.readFileSync(join(__dirname,'../chart/3d/controls.js'),'utf8');
 run(controls.slice(controls.indexOf('function frame(ms)'),controls.indexOf('function point(ev)')));
 return run
}

test('walk and sprint arrive within one frame of their real tile times at 10–60 Hz',()=>{
 const run=fieldFixture();
 run('window.FieldCues={sprint:false,tick(){},transition(){},interact(){}}');
 for(const district of [12,14]){
  for(const sprint of [false,true])for(const fps of [60,30,20,15,10]){
   run('enterDistrict('+district+');FieldCues.sprint='+sprint);
   const tiles=run('questRoute().distance');
   const frames=run('followQuest();travelFrames('+fps+')');
   assert.equal(run('modal?.type'),'dialogue');
   assert.equal(run('walkable(player.x,player.y)'),true);
   const expected=tiles*(sprint?92:142);
   const delta=1000*frames/fps-expected;
   assert.ok(delta>=-.001&&delta<=1000/fps+.001,'district '+district+' at '+fps+' Hz drifted '+delta+' ms')
  }
 }
});

test('held steering respects tile collisions even across a long frame',()=>{
 const run=fieldFixture();
 run("enterDistrict(0);world.blocked.add('25,18');pressed=['right']");
 assert.equal(run('player.x'),22);
 assert.equal(run('walkable(25,18)'),false);
 run('frame(now+284)');
 assert.equal(run('player.x'),24);
 assert.equal(run('step'),null);
 run("padDir='right';pressed=[];frame(now+750)");
 assert.equal(run('player.x'),24);
 run('release();enterDistrict(12);followQuest()');
 const tiles=run('route.length');
 run('frame(now+750)');
 assert.equal(run('route.length+(step?1:0)'),tiles-2)
});

test('background frames, pauses and long interruptions cannot replay travel on resume',()=>{
 const run=fieldFixture();
 run('enterDistrict(12);followQuest();frame(now+20)');
 for(const paused of ['document.hidden','chartHost.paused']){
  const progress=run('step.f');
  run(paused+'=true;frame(now+700)');
  assert.equal(run('step.f'),progress);
  run(paused+'=false;frame(now+700)');
  assert.ok(Math.abs(run('step.f')-progress-16/142)<1e-6)
 }
 const progress=run('step.f');
 run('frame(now+5000)');
 assert.ok(Math.abs(run('step.f')-progress-16/142)<1e-6);
});

test('the seamless Moonwake crossing saves arrival and queues one shot after walking unless motion is reduced',()=>{
 for(const mode of ['first','return','reduced']){
  const run=fieldFixture();
  run(`const shots=[];
   window.Cinema7={scenes:[{id:'reef'}],arrival:id=>shots.push([id,player.x,player.y])};
   window.FieldMotion={play(){}};reduced=${mode==='reduced'}`);
  run(fs.readFileSync(join(__dirname,'../chart/3d/field-cues.js'),'utf8'));
  run(`enterRoad(1);progress.shell=true;progress.roads.won=[0,1];progress.roads.beaten=[2,3];
   progress.roads.steps.clear=true;progress.visited=${mode==='return'};place('trail',91,30,'right');
   function travel(){travelFrames(10);FieldCues.tick()}
   followQuest();travel()`);
  assert.equal(run('scene'),'reef');
  assert.ok(run('progress.visited&&JSON.parse(chartHost.saved).visited'));
  assert.equal(run('JSON.stringify(shots)'),mode==='first'?'[["reef",9,43]]':'[]');
  run("go('reefWalk');travel()");
  assert.equal(run('scene'),'trail');
  run("go('eastRoad');travel()");
  assert.equal(run('scene'),'reef');
  assert.equal(run('shots.length'),mode==='first'?1:0)
 }
});
