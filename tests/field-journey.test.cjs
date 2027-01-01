'use strict';
const {test}=require('node:test');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(path.join(__dirname,'..','chart','3d',file+'.js'),'utf8');
function elem(){
 const children={},listeners={};
 return {hidden:true,style:{},querySelector(k){return children[k]??=elem()},setAttribute(){},classList:{remove(){},add(){}},
  addEventListener(k,fn){listeners[k]=fn},removeEventListener(k){delete listeners[k]},
  trigger(k,e){listeners[k]?.(e)},append(){},remove(){},focus(){},getContext:()=>({clearRect(){}})}
}
function game(props){
 const elements={};
 const context=vm.createContext({
  ...elem(),document:{...elem(),getElementById:id=>elements[id]??=elem(),createElement:elem},
  chartHost:{paused:false},City3:{active:()=>true},reduced:false,modal:null,scene:'city',now:1000,
  screenEl:elem(),pause(){},...props
 });
 context.window=context;
 return context
}
test('Field buttons control pace and existing encounters. Presentation never writes to the story.',()=>{
 const wild={type:'wild',kind:'Emberfang',x:4,y:3,home:{x:4,y:3}},interactions=[],shots=[];
 const progress=Object.freeze({stage:1,lit:[],roads:{won:[]},field:{stamps:[]}});
 const gameState=game({progress,step:null,route:[],arrive:null,routeTarget:null,holding:null,pressed:[],padDir:'',
  player:{x:4,y:4},wanderers:()=>[wild],distance:(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y),
  objective:()=>({title:'Visit Lyra'}),interact:o=>interactions.push(o),FieldMotion:{play(){}},
  Cinema7:{scenes:[{id:'coast'}],arrival:id=>shots.push(id)}});
 vm.runInContext(read('field-cues'),gameState);
 const cues=gameState.FieldCues,get=gameState.document.getElementById;
 cues.tick();assert.equal(get('wild7').hidden,false);
 get('wild7').trigger('click');
 assert.equal(get('wild7').hidden,true);assert.deepEqual(interactions,[wild]);
 get('sprint').trigger('click');assert.equal(cues.sprint,true);
 get('sprint').trigger('click');assert.equal(cues.sprint,false);
 gameState.scene='coast';cues.transition('trail','coast');
 gameState.modal={type:'dialogue'};cues.tick();assert.deepEqual(shots,[]);
 gameState.modal=null;cues.tick();assert.deepEqual(shots,['coast']);
 cues.transition('trail','coast');cues.tick();assert.deepEqual(shots,['coast']);
 assert.deepEqual(progress,{stage:1,lit:[],roads:{won:[]},field:{stamps:[]}})
});
test('All sixteen arrival scenes, ferry, and dialogue reuse the chart renderer and clean up on skip',()=>{
 const T=require('../chart/3d/three.js'),world={THREE:T};
 for(const f of ['world-3d-coast','field-motion'])new Function('window','THREE',read(f))(world,T);
 let current=null,nextFrame=null,starts=0,returns=0;
 const ctx=game({...world,W:390,H:844,fieldUI:{hide(){}},lastTime:0,release(){returns++},
  chartHost:{appearance:world.GenPeople.defaults},City3:{
   active:()=>true,activeLead:()=>({name:'Orcaldera',radiant:true}),
   cityStage(scene,camera){
    if(scene){
     scene.updateMatrixWorld();camera.updateMatrixWorld();
     assert.ok(camera.projectionMatrix.elements.every(Number.isFinite));current=scene
    }
    return 390/844
   }
  },
  requestAnimationFrame(fn){nextFrame=fn;return 1},cancelAnimationFrame(){nextFrame=null}});
 vm.runInContext(read('cinema'),ctx);
 const cinema=ctx.Cinema7;
 assert.equal(cinema.scenes.length,18);
 for(const d of cinema.scenes){
  if(d.id==='lyra')continue;
  current=null;
  assert.ok(cinema.play(d.id,()=>{starts++}));
  nextFrame(0);nextFrame(2610);
  assert.ok(current?.children.length>0,d.id);
  if(d.id==='ferry')assert.ok(current.getObjectByName('Radiant Orcaldera'));
  ctx.trigger('keydown',{key:'Escape',preventDefault(){},stopPropagation(){}});
  assert.equal(cinema.active,'');assert.equal(nextFrame,null);assert.equal(current.children.length,0)
 }
 assert.equal(returns,17);assert.equal(starts,17);
 for(const who of ['lyra','riven','merchant','nurse','quayTom','marina','skyLyra','springRiven']){
  assert.ok(cinema.talk(who,'Welcome!',463));const stage=current;
  if(/lyra/i.test(who))assert.ok(stage.getObjectByName('Lyra scarf'),'use the articulated guide in Lyra’s scene');
  assert.ok(cinema.talk(who,'Begin the voyage.',463));assert.equal(stage,current);
  cinema.endTalk();assert.equal(stage.children.length,0)
 }
 ctx.reduced=true;assert.equal(cinema.arrival('coast'),false)
});
