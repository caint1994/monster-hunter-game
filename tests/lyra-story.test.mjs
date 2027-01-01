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
  if(!i)assert.equal(d.lines.length,3,'keep First Hunt on the third press');
  const lead=[3,13].includes(i+1)?'Pangavolt':'your Radiant Tideclaw';
  assert.equal(d.lines[d.guidePage],episode.text.replace('{partner}',lead),trigger);
  const before=run('JSON.stringify(progress)');
  while(d.i<d.guidePage)run('advance()');
  assert.match(screen.textContent,/Lyra’s Tideclaw/);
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
