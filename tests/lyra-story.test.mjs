import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source=name=>readFileSync(new URL('../chart/'+name,import.meta.url),'utf8');

// Read the game's own manifest so a missing file in either edition fails the test.
function edition(world3D){
 const paths=[];
 const chartHost={beta:false,world3D,battle(){},practice(){},read(){return null},write(){},details:()=>({starterClaimed:false})};
 const screen={getContext:()=>({}),addEventListener(){},setAttribute(){},classList:{toggle(){}}};
 const sandbox=vm.createContext({
  window:{frameElement:{scanbornChart:chartHost},addEventListener(){},removeEventListener(){}},
  document:{addEventListener(){},getElementById:()=>screen,createElement:()=>screen,head:{append(o){if(o.src)paths.push(o.src.split('?')[0])}}},
  matchMedia:()=>({matches:true}),performance:{now:()=>0},draw(){},
  Image:class{},cafeCast:[],City3:{active:()=>world3D}
 });
 const run=code=>vm.runInContext(code,sandbox);
 run(source('host.js'));
 assert.ok(paths.includes('guide-story.js'));
 assert.ok(paths.includes(world3D?'3d/world.js':'world.js'));
 const omit=/^(?:3d\/)?(?:three|world-3d.*|compat|harbour|guardian-poses|wind-and-roots|atlas|coast|seeker-menu|outposts|controls)\.js$/;
 for(const path of paths){
  if(omit.test(path))continue;
  if(path.endsWith('world.js'))run('buildTown=()=>({})');
  new vm.Script(source(path),{filename:path}).runInContext(sandbox)
 }
 run(`let pet='your Radiant Tideclaw';
 const towns={partnerLabel:battle=>battle?'Pangavolt':pet};
 go=()=>closePanel();progress=fresh();`);
 return {run,screen}
}

for(const view of ['Classic','3D'])test(view+' · all sixteen moments use their real story triggers, the right partner and one shared guide portrait',()=>{
 const {run,screen}=edition(view==='3D');
 const triggers=[
  "scene='lab';interact({kind:'lyra'})",
  "scene='cove';progress.rang=true;brine.meet({kind:'fisher'});advance()",
  "scene='shrine';reefMeet({kind:'keeper'})",
  "scene='ember';fireMeet({kind:'cinder'})",
  "scene='wood';woodMeet({kind:'terra'})",
  "scene='spire';stormMeet({kind:'juno'})",
  "scene='pass';snowMeet({kind:'eira'})",
  "scene='reach';windMeet({kind:'sora'})",
  "scene='iron';ironMeet({kind:'railSora'})",
  "scene='fen';fenMeet({kind:'fenTerra'})",
  "scene='beacon';openPanel('trainingBattle',{dusk:true});endBeaconBattle(true)",
  "scene='orrery';progress.star.won=true;startEcho();hearLyra()",
  "scene='archive';progress.deep.seals=['west','east'];meetDeep({kind:'abyss'})",
  "scene='crucible';listenKiln()",
  "scene='sourcehall';progress.origin.won=true;firstKnock()",
  "scene='skyvault';progress.finale.won=true;afterKrakenor()"
 ];
 assert.equal(run('lyraStory.length'),16);
 const guests=[];
 for(const [i,trigger] of triggers.entries()){
  run('closePanel()');
  if(i===1)run("progress.stage=4;progress.lead='Tideclaw'");
  run(trigger);
  const d=run('modal'),episode=run('lyraStory['+i+']');
  assert.equal(d?.type,'dialogue',trigger);
  assert.equal(episode.chapter,i+1);
  assert.ok(d.guidePage>=0,trigger);
  assert.ok(d.lines.every(x=>typeof x==='string'));
  if(!i){
   assert.equal(d.lines.length,3,'keep First Hunt on the third press');
   assert.match(d.lines[0],/Tide, a wild Tideclaw.*fishing net.*gold scarf/);
   assert.match(d.lines[1],/Tap\. Tap\..*your scanner/);
   assert.match(d.lines[2],/First Hunt.*own partner.*Radiant/);
  }
  assert.doesNotMatch(d.lines.join(' '),/(?:Lyra’s|my|her) Tideclaw|Lyra’s guide/i);
  if(i===2)assert.match(d.lines.join(' '),/If you like.*Call Tide.*Relay Rush.*Beacon Guard/);
  const lead=[3,13].includes(i+1)?'Pangavolt':'your Radiant Tideclaw';
  assert.equal(d.lines[d.guidePage],episode.text.replace('{partner}',lead),trigger);
  const before=run('JSON.stringify(progress)');
  while(d.i<d.guidePage)run('advance()');
  assert.match(screen.textContent,/^Tide\. /);
  assert.equal(run('JSON.stringify(progress)'),before);
  assert.equal(run('lyraPortrait().src'),'../assets/lyra/portrait.webp');
  if(episode.guest)guests.push(episode.guest);
 }
 assert.deepEqual(guests,['duel:sovereign','duel:raptor','duel:archon','deep','finale']);
 run("pet='Solotl';progress.kiln.call='below';afterKrakenor()");
 assert.match(run('modal.lines[modal.guidePage]'),/Solotl.*fourth knock/);
 assert.equal(run('modal.who'),'riven');
 run("progress.kiln.call='home';afterKrakenor()");
 assert.equal(run('modal.who'),'lyra');
});

for(const view of ['Classic','3D'])test(view+' · Tide recognises your hand and closes the same story with or without guest calls',()=>{
 const {run}=edition(view==='3D');
 run("scene='sourcehall';progress.origin.won=true;progress.origin.knocks=3;openPanel('threeKnocks',{last:-4000});hearAnswer()");
 assert.match(run('modal.lines.join(" ")'),/red scarf.*net.*tapped your scanner.*recognised your hand/);
 run("scene='skyvault';progress.finale.won=true;progress.kiln.call='below';delete progress.tide");
 const result=()=>{
  const before=run('JSON.stringify(progress)');
  run('afterKrakenor()');
  const d=run('modal');
  assert.equal(d.action,'Open the bell');
  assert.equal(run('modal.fn===lastKnock.reward'),true);
  assert.match(d.lines[d.guidePage],/Tide.*your Radiant Tideclaw.*fourth knock/);
  assert.equal(run('JSON.stringify(progress)'),before);
  return d.lines
 };
 const old=result();
 run('progress.tide={calls:[]}');
 const quiet=result();
 assert.deepEqual(quiet,old);
 run("progress.tide.calls=['duel:sovereign','duel:raptor','duel:archon','deep','finale']");
 const helped=result();
 const page=run('modal.guidePage');
 assert.notEqual(quiet[page],helped[page]);
 assert.match(helped[page],/battle/);
 assert.deepEqual(quiet.filter((_,i)=>i!==page),helped.filter((_,i)=>i!==page));
});

test('Only the guide has an articulated gold scarf in the 3D rig',()=>{
 const ctx=vm.createContext({window:{}});
 vm.runInContext(source('3d/three.js'),ctx);
 const code=source('3d/world-3d-coast.js');
 vm.runInContext(code.slice(code.indexOf('// wings.js'),code.indexOf('// signal.js')),ctx);
 const guide=ctx.window.makeLyraGuide3();
 for(const radiant of [true,false]){
  const owned=ctx.window.makeWings3('Tideclaw',radiant);
  assert.equal(owned.getObjectByName('Lyra scarf'),undefined)
 }
 const scarf=guide.getObjectByName('Lyra scarf');
 assert.ok(scarf?.children[0].geometry.attributes.position.count>0);
 const angle=scarf.rotation.x;
 guide.userData.animate(3,1,1,0);
 assert.notEqual(scarf.rotation.x,angle);
 assert.ok(scarf.children[0].geometry.attributes.position.array.every(Number.isFinite));
});

for(const view of ['Classic','3D'])test(view+' · resting Tide stays in Genesis Lab and leaves the player’s own partner in place',()=>{
 const {run}=edition(view==='3D');
 run(`scene='lab';world={W:15,H:13,blocked:new Set()};
   player={x:7,y:10,dir:'up'};
   towns.positions=towns.counters=()=>[];
   visibleHerd=()=>[];
   window.TideCompanion={open:place=>window.visit=place};
   progress.tide={resting:true,scarf:'violet'};resetFollowers()`);
 assert.equal(run('guideTile'),null);
 assert.equal(run('beings().filter(o=>o.kind==="labGuide").length'),1);
 assert.equal(run('findObj("person","labGuide")'),undefined,'First Hunt remains with Lyra');
 run('progress.stage=4;resetFollowers()');
 assert.ok(run('guideTile'),'resting is only available after the finale');
 const lead=run('keyFor(follower)');
 run('progress.finale.done=true;resetFollowers()');
 assert.equal(run('guideTile'),null);
 assert.equal(run('keyFor(follower)'),lead);
 assert.equal(run('objectFor("lab").kind'),'lyra');
 assert.equal(run('findObj("exit").action'),'Leave');
 assert.equal(run('findObj("person","labGuide").name'),'Tide');
 assert.equal(run('beings().filter(o=>o.kind==="labGuide").length'),1);
 assert.equal(run('walkable(9,6)'),false);
 assert.ok(run('pathTo(player,[loc(9,7)])?.length'));
 run("player={x:9,y:7,dir:'up'};useAction()");
 assert.equal(run('window.visit'),'lab');
 run("player={x:9,y:6,dir:'up'};resetFollowers()");
 assert.ok(run('walkable(player.x,player.y)'),'rest stop avoids an occupied tile');
 assert.equal(run('findObj("person","labGuide").x'),5);
 run("player.x=5;progress.bookmark={scene:'lab',x:9,y:6};resetFollowers()");
 assert.ok(run('walkable(5,6)&&walkable(9,6)'),'current and bookmarked positions remain walkable');
 run('progress.tide.resting=false;resetFollowers()');
 assert.ok(run('guideTile&&!same(guideTile,player)&&!same(guideTile,follower)'));
 assert.equal(run('beings().some(o=>o.kind==="labGuide")'),false);
 assert.equal(run('playerPartner()'),'your Radiant Tideclaw');
});

test('Scarf changes update cached poses and animated collar and knot without recolouring an owned Tideclaw',()=>{
 const ctx=vm.createContext({window:{},progress:{finale:{done:false},tide:{scarf:'coral'}}});
 vm.runInContext(source('3d/three.js'),ctx);
 vm.runInContext(source('3d/genesis.js'),ctx);
 const code=source('3d/world-3d-coast.js');
 vm.runInContext(code.slice(code.indexOf('// wings.js'),code.indexOf('// signal.js')),ctx);
 const guide=ctx.window.makeLyraGuide3(),owned=ctx.window.makeWings3('Tideclaw');
 const knot=guide.getObjectByName('Lyra scarf');
 function shades(bone){
  const mesh=bone.children.find(o=>o.isMesh),ink=new ctx.THREE.Color();
  const colors=mesh.geometry.attributes.color;
  return new Set(Array.from({length:colors.count},(_,i)=>ink.fromBufferAttribute(colors,i).getHexString()))
 }
 function painted(name){
  const inks=new Set();
  ctx.drawActor({fillRect(){inks.add(this.fillStyle)}},name,0,0);
  return inks
 }
 const original=shades(owned.children[0].children[0]);
 assert.ok(shades(knot).has('ffb61d'));
 assert.ok(painted('labGuide').has('#ffbf36'));
 ctx.progress.finale.done=true;
 for(const [dye,pixel,rig=pixel] of [['coral','ff705e'],['lagoon','27dafa'],['violet','ad89ff'],['gold','ffbf36','ffb61d']]){
  ctx.progress.tide.scarf=dye;
  guide.userData.animate(2,1,0);
  assert.ok(painted('labGuide').has('#'+pixel));
  assert.ok(!painted('tideclaw').has('#'+pixel));
  assert.ok(shades(knot).has(rig));
  assert.ok(shades(knot.parent).has(rig));
  assert.deepEqual(shades(owned.children[0].children[0]),original)
 }
});
