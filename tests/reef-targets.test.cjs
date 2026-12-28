'use strict';
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
const {test}=require('node:test');
const source=['maps','reef'].map(n=>fs.readFileSync(__dirname+'/../chart/reef/'+n+'.js','utf8')).join('\n');
const {boardFor,cleared,act,spin,slides,crossings,moveTarget,movesUsed,guidance}=vm.runInNewContext(
 source+'\n({boardFor,cleared,act,spin,slides,crossings,moveTarget,movesUsed,guidance})');
const sample=(id,n)=>boardFor(id,Math.imul(n,2654435761)>>>0);

// A connected board with n tiles needs at least n-1 links. These boards
// have exactly that many pairs of ports, so every port must be matched.
// Try all rotations consistent with the fixed edges above and to the left.
function winningPipes(id,c){
 const v=c.initial.v.slice(),solutions=[];
 const ports=v.reduce((sum,x)=>sum+x.toString(2).split('1').length-1,0);
 assert.equal(ports,2*(v.filter(Boolean).length-1));
 function visit(i){
  if(i===v.length){
   if(cleared(id,c,{v}))solutions.push(v.slice());
   return;
  }
  const top=i>=4&&!!(v[i-4]&4),left=i%4!==0&&!!(v[i-1]&2),first=v[i];
  do{
   if(!!(v[i]&1)===top&&!!(v[i]&8)===left)visit(i+1);
   if(!c.order.includes(i))break;
   v[i]=spin(v[i]);
  }while(v[i]!==first);
 }
 visit(0);
 assert.equal(solutions.length,1);
 return solutions[0];
}
for(const id of [0,4])test('Pipe puzzle '+id+' has a unique solution and counts minimum clockwise turns',()=>{
 const solved=new Map();
 for(let i=0;i<512;i++){
  const c=sample(id,i),key=c.answer.join(',');
  if(!solved.has(key))solved.set(key,winningPipes(id,c));
  const answer=solved.get(key);
  let turns=0;
  for(const j of c.order){
   const x=c.initial.v[j],y=spin(x),z=spin(y);
   const distance=[x,y,z,spin(z)].indexOf(answer[j]);
   assert.ok(distance>=0);
   turns+=distance;
  }
  assert.equal(moveTarget(id,c),turns);
 }
 assert.equal(solved.size,3*8);
});

// Discover the exact distance to each state without consulting the hint solver.
function* distances(start,next){
 const seen=new Set([JSON.stringify(start)]),queue=[[start,0]];
 for(const [s,n] of queue){
  yield [s,n];
  for(const t of next(s)){
   if(t==null)continue;
   const key=JSON.stringify(t);
   if(!seen.has(key)){seen.add(key);queue.push([t,n+1])}
  }
 }
}
test('Each tap counts once on every lantern board',()=>{
 const toggles=Array.from({length:9},(_,i)=>act(1,{}, {mask:0},'cell'+i).mask);
 let count=0;
 for(const [mask,n] of distances(511,m=>toggles.map(t=>t^m))){
  if(n>0)assert.equal(moveTarget(1,{initial:{mask}}),n);
  count++;
 }
 assert.equal(count,512);
});
test('Every strip order counts swaps and flips, with selection free',()=>{
 function* rearrange(bands){
  for(let i=0;i<4;i++)for(let j=i;j<4;j++){
   const a=bands.slice();
   if(i===j)a[i]*=-1;
   else [a[i],a[j]]=[a[j],a[i]];
   yield a;
  }
 }
 const c=sample(3,0);
 let count=0;
 for(const [bands,n] of distances([1,2,3,4],rearrange)){
  const initial={bands,sel:-1};
  assert.equal(cleared(3,c,initial),n===0);
  if(n>0)assert.equal(moveTarget(3,{...c,initial}),n);
  count++;
 }
 assert.equal(count,24*16);
});
for(const id of [2,5])test('Course '+id+' counts slides, steps and tide switches on every orientation',()=>{
 const seen=new Set(),expected=(id===2?slides:crossings).length*8;
 for(let i=0;i<4096&&seen.size<expected;i++){
  const c=sample(id,i),key=c.map.join('');
  if(seen.has(key))continue;
  seen.add(key);
  const next=s=>['up','left','down','right','tide'].map(k=>act(id,c,s,k));
  let shortest;
  for(const [s,n] of distances(c.initial,next)){
   if(cleared(id,c,s)){shortest=n;break}
  }
  assert.ok(shortest>0,key);
  assert.equal(moveTarget(id,c),shortest,key);
 }
 assert.equal(seen.size,expected);
});
test('The vault can always be opened in one dig',()=>{
 for(let i=0;i<64;i++){
  const c=sample(6,i),pointed=act(6,c,c.initial,'cell'+c.target);
  assert.equal(cleared(6,c,pointed),false);
  assert.ok(cleared(6,c,act(6,c,pointed,'dig')));
  assert.equal(moveTarget(6,c),1);
 }
});

test('Every target is reachable under the actual move counter',()=>{
 for(let id=0;id<7;id++)for(let i=0;i<32;i++){
  const c=sample(id,i),d={s:c.initial,history:[],moves:[],tries:0,won:false};
  const target=moveTarget(id,c);
  function play(k){
   const next=act(id,c,d.s,k);
   assert.ok(next);
   d.history.push(d.s);
   d.moves.push(k);
   d.s=next;
   d.won=cleared(id,c,d.s);
  }
  // Looking at a strip and putting it down should not spoil the target.
  if(id===3){play('cell0');play('cell0')}
  assert.equal(movesUsed(id,d),0);
  while(!d.won){
   assert.ok(d.moves.length<40);
   play(guidance(id,c,d.s).k);
  }
  assert.equal(movesUsed(id,d),target);
  if(id===6){
   d.tries=2;
   assert.equal(movesUsed(id,d),3);
  }
 }
});
