'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const T=require('../chart/3d/three.js');
const W={THREE:T};
const read=name=>readFileSync(join(__dirname,'..','chart','3d',name+'.js'),'utf8');
const models=read('world-3d-coast');
for(const code of [models,read('encounter-director')])new Function('window','THREE',code)(W,T);
const director=()=>W.makeEncounterDirector({T,people3:W.GenPeople,pals:W.GenPartners});
const capture={render(stage,camera){stage.updateMatrixWorld();this.scene=stage;this.camera=camera}};
const spec=Object.freeze({kind:'riven',id:'riven',title:'Riven · Emberfang',partner:'Pangavolt',radiant:true,foe:'Emberfang'});

test('The selected lead and Seeker appearance take precedence over the cosmetic companion',()=>{
 let applied;
 const look={name:'Rye',hair:2};
 const people3={...W.GenPeople,makeHero(opts){applied=opts;return W.GenPeople.makeHero(opts)}};
 const r=W.makeEncounterDirector({T,people3,pals:W.GenPartners});
 const duration=r.begin(spec,look,{name:'Tideclaw',radiant:false});
 assert.ok(duration>0&&duration<4);
 const frame=r.render(capture,duration*.5,1080,720);
 assert.equal(frame.title,spec.title);
 assert.equal(frame.progress,.5);
 const {scene}=capture;
 assert.equal(applied,look);
 const lead=scene.getObjectByName('Partner');
 assert.equal(lead.children[0].name,'Radiant Pangavolt');
 assert.equal(scene.getObjectByName('Challenger').children[0].name,'riven');
 assert.ok(scene.children.find(o=>o.geometry?.type==='CylinderGeometry'&&o.visible),'scanner beam');
 const pos=lead.position.clone();
 r.render(capture,duration,390,844);
 assert.ok(lead.position.distanceTo(pos)>.05);
 let released=0,sharedDisposals=0;
 const model=lead.children[0];
 model.traverse(o=>{
  o.geometry?.addEventListener('dispose',()=>released++);
  o.material?.addEventListener('dispose',()=>sharedDisposals++)
 });
 r.dispose();r.dispose();
 assert.equal(scene.children.length,0);
 assert.ok(released>0);
 assert.equal(sharedDisposals,0,'world model materials belong to the game');
 assert.equal(r.render(capture,0,800,600),null)
});

test('Missing or unreleased assets let the host continue without an intro',()=>{
 const e=director();
 for(const missing of [{partner:'unreleased'},{foe:'unreleased'},{partner:null}])
  assert.equal(e.begin({...spec,...missing}),0);
 assert.equal(e.render(capture,0,800,600),null);
 e.dispose()
});

test('Named rivals, numbered route opponents and a companion fallback use the field rigs',()=>{
 const e=director();
 for(const [id,model] of [['duel:nella','nella'],['duel:windSpar','riven'],['route:2:2','cutRival2'],['fen:iris','heart_iris'],['pier:angler','pierAngler'],['route:14:2','ascentGuard2']]){
  const seconds=e.begin({kind:'trainer',id,foe:'Tideclaw'},undefined,{name:'Tideclaw',radiant:false});
  const at=e.render(capture,seconds*.92,1280,720);
  assert.equal(capture.scene.getObjectByName('Challenger').children[0].name,model);
  assert.equal(capture.scene.getObjectByName('Partner').children[0].name,'Tideclaw');
  assert.match(at.caption,/Tideclaw/);
 }
 e.dispose()
});

test('Water entrance, leap and storm timing are deterministic and restartable',()=>{
 const e=director();
 for(const [id,kind,foe] of [['escape:12','wild','Riptalon'],['finale','guardian','Krakenor']]){
  const duration=e.begin({...spec,id,kind,foe});
  const frames=[0,.24,.46,.80,1].map(t=>{
   const frame=e.render(capture,t*duration,1280,720);
   assert.ok(Math.abs(frame.progress-t)<1e-9);
   const actor=capture.scene.getObjectByName('Challenger');
   const lightning=capture.scene.children.filter(x=>x.geometry?.type==='TubeGeometry'&&x.visible);
   return {y:actor.position.y,bolt:lightning.length,name:actor.children[0].name}
  });
  assert.equal(frames[0].name,foe);
  assert.ok(frames[0].y<-1);
  if(kind==='guardian'){
   assert.ok(frames[1].bolt>0&&frames[4].bolt===0);
   assert.ok(frames[4].y>frames[0].y+2)
  }else{
   assert.ok(frames[2].y>frames[4].y+.64);
   assert.ok(frames.every(f=>f.bolt===0))
  }
  e.dispose()
 }
});

test('All partners in both forms, all guardian encounters and wide and tall screens fit the shot',()=>{
 const catalogue=models.match(/const catalogue='([^']+)'/)[1].split(' ');
 const bosses='Abyssalord Infernodrake Oaklord Thundoraptor Frosttitan Tempestalon Steelarchon Scorpionyx Riptalon Prismwing Abyssalord Lavabastion Solmystra Krakenor'.split(' ');
 assert.ok(catalogue.length>=72);
 const e=director(),clip=new T.Matrix4(),mvp=new T.Matrix4(),v=new T.Vector3();
 const actorNames=['Partner','Challenger','Seeker'];
 let frames=0;
 for(const [i,partner] of catalogue.entries())for(const radiant of [false,true]){
  const kind=i<bosses.length?'guardian':i%3===0?'riven':i%3===1?'trainer':'wild';
  const foe=bosses[i]||catalogue[(i+28)%catalogue.length];
  const duration=e.begin({partner,radiant,foe,kind});
  assert.ok(duration>0);
  for(const portion of [0,.26,.46,.72,.88,1])for(const [w,h] of [[1280,720],[390,844],[844,390]]){
   e.render(capture,portion*duration,w,h);
   const {camera,scene}=capture;
   clip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   for(const key of actorNames){
    const actor=scene.getObjectByName(key);
    // A breaching monster intentionally begins below the stage surface.
    if(key==='Challenger'&&actor.position.y<-.08)continue;
    let extent=0;
    actor.traverseVisible(o=>{
     if(!o.isMesh)return;
     mvp.multiplyMatrices(clip,o.matrixWorld);
     const pos=o.geometry.attributes.position;
     for(let j=0;j<pos.count;j++){
      v.fromBufferAttribute(pos,j).applyMatrix4(mvp);
      extent=Math.max(extent,Math.abs(v.x),Math.abs(v.y))
     }
    });
    assert.ok(extent>0&&extent<.995,[key,partner,foe,radiant,portion,w,h,extent].join(' '))
   }
   frames++
  }
 }
 e.dispose();
 assert.equal(frames,catalogue.length*36)
});
