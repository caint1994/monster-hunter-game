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
