const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const path=require('node:path');
const load=file=>fs.readFileSync(path.join(__dirname,'..','chart','3d',file+'.js'),'utf8');
const T=require('../chart/3d/three.js'),W={THREE:T};
for(const file of ['world-3d-coast','field-motion','encounter-director']){
 new Function('window','THREE',load(file))(W,T)
}
const director=()=>W.makeEncounterDirector({T,people3:W.GenPeople,pals:W.GenPartners});
const plans=W.GuardianEndings,look=W.GenPeople.defaults(),d=director();
const sink={render(scene,cam){scene.updateMatrixWorld();this.s=scene;this.c=cam}};
const begin=(spec,partner='Tideclaw',radiant=false)=>d.begin({...spec,kind:'guardian',ending:true,partner,radiant},look);
const pose=role=>sink.s.getObjectByName(role).matrixWorld.toArray();
test('Independent resolutions and deterministic poses for the fourteen encounters',()=>{
 assert.deepEqual(plans.map(s=>s.id),W.GuardianStories.map(s=>s.id));
 for(const key of ['caption','title'])assert.equal(new Set(plans.map(p=>p[key])).size,14);
 const paths=new Set();
 for(const p of plans){
  const span=begin(p);assert.equal(span,p.seconds);
  d.render(sink,0,1280,720);const night=sink.s.background.getHex();
  d.render(sink,span*.61,1280,720);const rival=pose('Challenger'),hero=pose('Seeker'),partner=pose('Partner');
  paths.add(JSON.stringify(rival));
  const cue=d.render(sink,span,1280,720);
  assert.notEqual(sink.s.background.getHex(),night);
  assert.notDeepEqual(pose('Challenger'),rival);
  assert.ok(cue.title.includes(p.foe));assert.equal(cue.caption,p.caption);assert.equal(cue.progress,1);
  assert.ok(sink.s.getObjectByName(p.title).children.length>5);
  d.render(sink,span*.61,1280,720);assert.deepEqual(pose('Challenger'),rival);
  assert.deepEqual(pose('Seeker'),hero);assert.deepEqual(pose('Partner'),partner);
  d.dispose();d.dispose();assert.equal(sink.s.children.length,0)
 }
 assert.equal(paths.size,14)
});
test('Framing on both phone orientations, desktop and compact portrait',()=>{
 const clip=new T.Matrix4(),mvp=new T.Matrix4(),point=new T.Vector3();
 let count=0;
 for(const scene of plans)for(const [name,rad] of [['Tideclaw',false],['Aureign',true]]){
  const duration=begin(scene,name,rad);
  for(const [w,h] of [[390,844],[320,488],[844,337],[1280,720]]){
   for(let j=0;j<=20;j+=5){
    d.render(sink,duration*j/20,w,h);count++;
    const {s,c}=sink;
    clip.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse);
    for(const role of ['Seeker','Challenger','Partner']){
     const a=s.getObjectByName(role);let bound=0;
     a.traverseVisible(o=>{
      assert.ok(o.matrixWorld.elements.every(Number.isFinite));
      if(!o.isMesh||o.isInstancedMesh)return;
      mvp.multiplyMatrices(clip,o.matrixWorld);const g=o.geometry;
      if(!g.boundingBox)g.computeBoundingBox();
      const {min:lo,max:hi}=g.boundingBox;
      for(let n=0;n<8;n++){
       const v=point.set(n&1?lo.x:hi.x,n&2?lo.y:hi.y,n&4?lo.z:hi.z).applyMatrix4(mvp);
       if(role==='Challenger'&&a.position.y<-.08&&v.y<0&&['duel:sovereign','dusk','finale'].includes(scene.id))continue;
       bound=Math.max(bound,Math.abs(v.x),Math.abs(v.y))
      }
     });
     assert.ok(bound>0&&bound<.995,[scene.id,w,h,j,role,bound].join(' '))
    }
   }
  }
  d.dispose()
 }
 assert.equal(count,560)
});
test('Reduced, skipped, missing scenes and replay exit release exactly once',()=>{
 let calls=[],spec,done;
 const cues=[];
 W.Sfx7={play(...args){cues.push(args)},stopVoice(){cues.push('release')}};
 const City3={encounterIntro(s,cb){spec=s;done=cb;return s.replay?()=>{}:false}};
 new Function('window','City3',load('entrance-player'))(W,City3);
 const record=next=>calls.push(next);
 W.playEnding7('missing',record);W.playEnding7('dusk',record);assert.deepEqual(calls,[true,true]);
 W.playEnding7('deep',record,{replay:true,loop:true,lead:{name:'Orcaldera',radiant:true}});
 assert.equal(spec.partner,'Orcaldera');assert.equal(spec.radiant,true);
 assert.deepEqual(cues.at(-1),['ending','deep']);assert.equal(spec.id,'deep');assert.equal(spec.kind,'guardian');
 assert.ok(spec.loop&&spec.replay&&spec.ending);assert.equal(spec.foe,'Abyssalord');done(false);done();
 W.playEnding7('finale',record,{replay:true})();done();assert.deepEqual(calls,[true,true,false,false]);assert.equal(cues.at(-1),'release')
});
test('Every selectable partner can perform and release the closing celebration, in both forms',()=>{
 let count=0;
 for(const [i,name] of W.GenPartners.catalogue.entries())for(const rad of [false,true]){
  const span=begin(plans[i%14],name,rad);
  assert.equal(span,4);d.render(sink,2.38,390,844);
  const lead=sink.s.getObjectByName('Partner');
  assert.equal(lead.children[0].name,(rad?'Radiant ':'')+name);
  lead.traverseVisible(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  d.dispose();assert.equal(sink.s.children.length,0);count++;
 }
 assert.equal(count,144)
});
