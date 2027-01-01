'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const vm=require('node:vm');
const T=require('../chart/3d/three.js');
const source=id=>readFileSync(join(__dirname,'../chart/3d',id+'.js'),'utf8');
const W={};
vm.runInNewContext(source('guidance'),{window:W});
const path=Array.from({length:16},(_,i)=>({x:i+1,y:0}));
const data={target:{type:'person',x:17,y:0},path,distance:path.length};

test('Trail buffers follow passable tiles, reuse their geometry and clear expired arrows',()=>{
 const stage=new T.Group(),guide=W.makeQuestTrail(T,stage);
 guide.sync(data,0,0,0);
 assert.equal(stage.children.length,2);
 const buffers=stage.children.map(m=>m.geometry.attributes.position);
 for(const b of buffers){
  assert.ok(b.getX(0)>b.getX(1),'right-facing tip');
  assert.ok(b.getY(0)>0);
  assert.ok(b.getX(11*12)>8);
 }
 const next={target:{x:0,y:-3},path:[{x:0,y:-1},{x:0,y:-2}]};
 guide.sync(next,0,0,1);
 stage.children.forEach((m,i)=>{
  const b=m.geometry.attributes.position;
  assert.equal(b,buffers[i]);
  assert.ok(b.getZ(0)<b.getZ(1),'north-facing tip');
  assert.ok(b.array.slice(72).every(v=>v===0));
 });
 for(const empty of [null,{...data,near:true},{...data,blocked:true}]){
  guide.sync(empty,0,0,.2);
  assert.ok(stage.children.every(m=>!m.visible))
 }
});
test('The edge indicator points towards the first usable tile, rotates with the view and yields to arrival',()=>{
 const guide=W.makeQuestTrail(T,new T.Group());
 const cam=new T.PerspectiveCamera(53,.5,.1,100);
 cam.position.set(0,1.72,0);cam.updateMatrixWorld();
 for(const [w,h] of [[375,812],[812,375],[1280,720]]){
  const show=(d,yaw=0)=>guide.direction(d,cam,0,0,yaw,w,h,w>900);
  const behind={...data,target:{type:'person',x:-7,y:12}};
  const a=show(behind);
  assert.equal(a.turn,Math.PI/2);
  assert.ok(a.offscreen&&a.edgeX>w/2&&a.edgeX<=w-22);
  assert.equal(a.distance,'16 m');assert.equal(a.action,'Go');
  const b=show({...behind,active:true},Math.PI/2);
  assert.ok(Math.abs(b.turn)<1e-5&&b.edgeY<h/2&&b.edgeY>=22);
  assert.equal(b.action,'Stop');
  const here=show({...behind,near:true,path:[]});
  assert.equal(here.distance,'Here');assert.equal(here.action,'Talk');assert.equal(here.offscreen,false);
  assert.equal(show({...behind,blocked:true}).offscreen,false);
  assert.equal(show({...data,target:{x:0,y:-5}}).offscreen,false);
  assert.equal(show(null),null)
 }
});

function entrance(fail=false){
 let scheduled=null,disposed=0,done=0,removed=0;
 const listeners={};
 const target=()=>({addEventListener:(type,fn)=>listeners[type]=fn,removeEventListener:type=>delete listeners[type]});
 const elements={},root={remove(){removed++},querySelector:k=>elements[k]??={...target(),style:{},focus(){}}};
 const window=target();
 const document={...target(),hidden:false,createElement:()=>root,getElementById:()=>({append(){}})};
 vm.runInNewContext(source('entrance-player'),{
  window,document,
  requestAnimationFrame(fn){scheduled=fn;return 1},cancelAnimationFrame(){scheduled=null},console:{warn(){}}
 });
 const cancel=window.playChartEntrance({
  spec:{kind:'guardian'},done(){done++},canvas:target(),resize:()=>({width:390,height:840}),clear(){},
  director:{begin:()=>1,dispose(){disposed++},render(r,t){if(fail)throw Error('Renderer unavailable');return {title:'Krakenor',caption:'Incoming',progress:t}}}
 });
 return {cancel,listeners,tick:ms=>scheduled?.(ms),elements,
  setHidden(value){document.hidden=value;listeners.visibilitychange()},
  get scheduled(){return scheduled!==null},
  check(expected=1){
  assert.equal(done,expected);assert.equal(disposed,1);assert.equal(removed,1);assert.equal(scheduled,null);
  for(const type of ['keydown','webglcontextlost','visibilitychange','pagehide','pageshow'])assert.equal(listeners[type],undefined)
 }}
}
test('a hidden entrance stops drawing and resumes at the same point after tab switches and page restores',()=>{
 const h=entrance();
 h.tick(10);h.tick(310);
 assert.equal(h.elements.i.style.transform,'scaleX(0.3)');
 h.setHidden(true);
 assert.equal(h.scheduled,false);
 h.tick(90000);h.setHidden(false);h.tick(90050);
 assert.equal(h.elements.i.style.transform,'scaleX(0.3)');
 h.tick(90150);
 assert.equal(h.elements.i.style.transform,'scaleX(0.4)');
 h.listeners.pagehide();h.setHidden(true);h.setHidden(false);
 assert.equal(h.scheduled,false);
 h.listeners.pageshow();h.tick(120100);
 assert.equal(h.elements.i.style.transform,'scaleX(0.4)');
 h.tick(120700);h.check();
});
test('Finish, keyboard, button and context loss each hand off only once and release the temporary scene',()=>{
 for(const mode of ['finish','keyboard','click','webglcontextlost','renderer','cancel']){
  const h=entrance(mode==='renderer'),skip=h.listeners.click;
  h.tick(10);
  if(mode!=='renderer')assert.equal(h.elements.strong.textContent,'Krakenor');
  if(mode==='finish')h.tick(1010);
  if(mode==='keyboard')h.listeners.keydown({key:'Escape',stopPropagation(){},preventDefault(){}});
  if(mode==='click'||mode==='webglcontextlost')h.listeners[mode]();
  if(mode==='cancel')h.cancel();
  h.check(mode==='cancel'?0:1);skip();h.tick(2000);h.cancel();h.check(mode==='cancel'?0:1)
 }
});
