'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const code=fs.readFileSync(path.join(__dirname,'../chart/3d/world-3d.js'),'utf8');
const from=code.indexOf('function makePixelBudget('),end=code.indexOf('const pixelBudget=',from);
assert.ok(from>0&&end>from);
const make=vm.runInNewContext(code.slice(from,end)+';makePixelBudget');
test('both phone orientations and desktop retain a bounded back buffer',()=>{
 const b=make();
 assert.equal(b.ratio(390,844,3),1.5);
 assert.equal(b.ratio(844,390,3),1.5);
 assert.equal(b.ratio(390,844,1),1);
 for(const [w,h,limit] of [[430,932,840000],[932,430,840000],[1024,768,1550000],[3840,2160,1550000]]){
  const scale=b.ratio(w,h,3);
  assert.ok(w*h*scale*scale<=limit+1&&scale>0)
 }
});
test('isolated stalls, pause, and background time do not degrade quality',()=>{
 const b=make();
 for(let cycle=0;cycle<50;cycle++){
  for(let j=0;j<24;j++)assert.equal(b.sample(cycle*3000+j*50,true),false);
  b.sample(cycle*3000+1200,cycle%2===0)
 }
 assert.equal(b.ratio(390,844,3),1.5)
});
test('resolution scales down in two steps, holds at 30 fps, recovers gradually',()=>{
 const b=make();let now=0;
 const sample=(ms,n)=>Array.from({length:n},()=>b.sample(now+=ms,true)).filter(Boolean).length;
 assert.equal(sample(40,30),0);
 assert.equal(sample(40,22),1);
 assert.equal(b.ratio(390,844,3),1.5*.84);
 assert.equal(sample(46,240),1);
 assert.equal(b.ratio(390,844,3),1.5*.7);
 assert.equal(sample(33,320),0);
 assert.equal(sample(16,200),0);
 assert.equal(sample(16,160),1);
 assert.equal(sample(16,400),1);
 assert.equal(b.ratio(390,844,3),1.5)
});
test('sustained very slow rendering scales down and recovers without counting paused time',()=>{
 for(const gap of [180,181,200,240]){
  const b=make();let now=0;
  const sample=(ms,n)=>Array.from({length:n},()=>b.sample(now+=ms,true)).filter(Boolean).length;
  for(let i=0;i<4;i++){
   assert.equal(sample(gap,6),0);
   b.sample(now+=2000,false)
  }
  assert.equal(sample(gap,7),1);
  assert.equal(b.ratio(390,844,3),1.5*.84);
  assert.equal(sample(gap,7),1);
  assert.equal(b.ratio(390,844,3),1.5*.7);
  assert.equal(sample(33,200),0);
  assert.equal(sample(16,650),2);
  assert.equal(b.ratio(390,844,3),1.5)
 }
});
test('field labels wait for release, reject drags and leave joystick input immediate',()=>{
 const start=code.indexOf('function joystick(x,y)'),end=code.indexOf('function key(e)',start);
 assert.ok(start>0&&end>start);
 const actions=[],label={x:110,y:210,w:70,h:40,fn:()=>actions.push('label')};
 const field=vm.createContext({
  W:390,H:844,wardrobe:false,modal:null,scene:'city',chartHost:{paused:false},document:{hidden:false},
  supports:()=>true,cinematic:()=>false,buttons:[label],orbit:null,stick:null,step:null,padDir:'',
  aim:0,tilt:.5,min:Math.min,hypot:Math.hypot,outdoors:()=>true,clamp:(v,a,b)=>Math.min(b,Math.max(a,v)),
  point:e=>({x:e.clientX,y:e.clientY}),padInfo:()=>({x:60,y:770,r:48}),desktop:()=>false,
  guidedDeck:null,draw(){},select(){actions.push('ground')},moveFrame(){actions.push('stick')},clearRoute(){}
 });
 vm.runInContext(code.slice(start,end),field);
 const down=()=>field.click(130,230,1);
 const up=(x=130,type='pointerup')=>field.up({type,pointerId:1,clientX:x,clientY:230});
 down();assert.deepEqual(actions,[]);
 field.motion({x:220,y:248},1);assert.notEqual(field.aim,0);
 field.motion({x:130,y:230},1);up();
 down();up(220);
 down();up(130,'pointercancel');
 down();up(130,'lostpointercapture');
 down();field.modal={type:'fieldMenu'};up();field.modal=null;
 down();field.scene='reef';up();
 assert.deepEqual(actions,[]);
 down();field.buttons=[];up(133);up();
 field.click(240,230,1);up(240);
 assert.deepEqual(actions,['label','ground']);
 field.click(88,770,2);
 assert.deepEqual(actions,['label','ground','stick']);
 field.up({pointerId:2,type:'pointerup'});
 assert.equal(field.padDir,'');
 assert.equal(field.stick,null)
});

test('companion and wardrobe respect both motion settings and leave other media queries alone',()=>{
 const start=code.indexOf('function openFieldPreview('),end=code.indexOf('function companions()',start);
 assert.ok(start>0&&end>start);
 for(const device of [true,false])for(const game of [true,false]){
  const matchMedia=q=>({matches:q==='screen'||device});
  const window={matchMedia};
  const preview=vm.runInNewContext(code.slice(start,end)+';openFieldPreview',{window,chartHost:{reduceMotion:game}});
  assert.equal(preview(()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches),device||game);
  assert.equal(preview(()=>window.matchMedia('screen').matches),true);
  assert.equal(window.matchMedia,matchMedia);
  assert.throws(()=>preview(()=>{throw Error('preview unavailable')}),/preview unavailable/);
  assert.equal(window.matchMedia,matchMedia);
 }
});
