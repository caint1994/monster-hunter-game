'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const game=Function(readFileSync(join(__dirname,'../chart/ember/lens.js'),'utf8')+'\nreturn lensGame')();
const {make,beam,next,win,solve}=game;
function random(seed){
 return n=>{
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  return Math.floor(seed/4294967296*n)
 }
}
function oracle(c,s){
 // Independent integer compass model, clockwise from east.
 const [u,v]=c.entry;
 let x=u,y=v,d=x===-1?0:y===-1?1:x===5?2:3;
 const path=[[x,y]],lit=new Set(),touched=[];
 do{
  x+=[1,0,-1,0][d];y+=[0,1,0,-1][d];
  path.push([x,y]);
  if(x<0||x>4||y<0||y>4)break;
  assert.ok(path.length<=51,'beam must escape');
  const cell=5*y+x;
  lit.add(cell);
  const i=c.mirrors.indexOf(cell);
  if(i!==-1){
   touched.push(cell);
   d=(s[i]==='/'?[3,2,1,0]:[1,0,3,2])[d]
  }
 }while(true);
 const won=x===c.exit[0]&&y===c.exit[1]&&c.gems.every(j=>lit.has(j));
 return {path,lit,touched,won}
}
function check(c,n,g,m){
 assert.ok(c);
 assert.equal(c.mirrors.length,n);
 assert.equal(c.gems.length,g);
 const features=[...c.mirrors,...c.gems];
 assert.ok(features.every(i=>Number.isInteger(i)&&i>=0&&i<25));
 assert.equal(features.length,new Set(features).size);
 assert.equal(c.start.length,n);
 assert.ok(c.start.every(s=>s==='/'||s==='\\'));
 const isCell=i=>Number.isInteger(i)&&i>=0&&i<5;
 for(const [x,y] of [c.entry,c.exit])assert.ok(
  ((x===-1||x===5)&&isCell(y))||((y===-1||y===5)&&isCell(x)));
 assert.notDeepEqual(c.entry,c.exit);
 assert.equal(win(c,c.start),false);
 const actions=solve(c,c.start);
 assert.equal(actions.length,m);
 assert.equal(new Set(actions).size,m);
 const end=actions.reduce((s,k)=>next(c,s,k),c.start);
 assert.equal(win(c,end),true);
 const {path,lit,touched,won}=oracle(c,end);
 assert.equal(won,true);
 assert.equal(lit.size,path.length-2);
 assert.ok(lit.size>=12);
 assert.equal(touched.length,n);
 assert.deepEqual(beam(c,end),path);
 assert.deepEqual(solve(c,end),[]);
}
test('Every entry, mirror count, crystal count and target is solvable even with extreme random choices',()=>{
 for(let n=5;n<=7;n++)for(let g=2;g<=3;g++)for(let m=3;m<=5;m++)
  for(let side=0;side<4;side++)for(let off=0;off<5;off++)for(const extreme of [0,1]){
   const draws=[n-5,g-2,m-3,off,side];
   const c=make(count=>draws.length?draws.shift():extreme*(count-1));
   assert.deepEqual(c.entry,[[-1,off],[off,-1],[5,off],[off,5]][side]);
   check(c,n,g,m)
  }
});
test('All mirror arrangements on 100 layouts agree with the compass model and shortest possible hints',()=>{
 const rng=random(42);
 for(let t=0;t<100;t++){
  const c=JSON.parse(JSON.stringify(make(rng)));
  const variants=[];
  for(let m=0;m<1<<c.mirrors.length;m++){
   const s=c.mirrors.map((_,i)=>m>>i&1?'/':'\\');
   const got=oracle(c,s);
   assert.deepEqual(beam(c,s),got.path);
   assert.equal(win(c,s),got.won);
   variants.push({s,...got})
  }
  const answers=variants.filter(v=>v.won);
  assert.equal(answers.length,1);
  const goal=answers[0].s;
  for(const {s,touched} of variants){
   const plan=solve(c,s);
   assert.equal(plan.length,s.filter((v,i)=>goal[i]!==v).length);
   if(plan.length)assert.ok(touched.includes(+plan[0].slice(1)));
   assert.deepEqual(plan.reduce((a,k)=>next(c,a,k),s),goal)
  }
 }
});
test('Randomised starts have broad coverage, replay exactly and cannot be changed in place',()=>{
 const seen=new Set(),starts=new Set();
 for(let i=0;i<2048;i++){
  const c=make(random(Math.imul(i+1,0x9e3779b1)));
  const snap=JSON.stringify(c);
  seen.add(snap);starts.add(JSON.stringify(beam(c,c.start)));
  const plan=solve(c,c.start);
  assert.ok(plan.length>=3&&plan.length<=5);
  const changed=next(c,c.start,plan[0]);
  assert.notDeepEqual(c.start,changed);
  assert.deepEqual(next(c,changed,plan[0]),c.start);
  for(const k of ['x','c-1','c25',null,'c'+c.gems[0]])assert.equal(next(c,c.start,k),null);
  assert.equal(JSON.stringify(c),snap);
  assert.deepEqual(c,make(random(Math.imul(i+1,0x9e3779b1))))
 }
 assert.ok(seen.size>=2000);
 assert.ok(starts.size>250);
});
test('A ray reaching the correct exit with a crystal still dark fails even at index aliases',()=>{
 const c={entry:[-1,2],exit:[5,2],mirrors:[],gems:[9,15]};
 assert.equal(win(c,[]),false)
});
