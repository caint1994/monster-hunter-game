'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),test=require('node:test');
const path=require('node:path'),dir=path.join(__dirname,'../chart/forge');
const files=['../ghost/art','run','rail','pack','../ghost/puzzles','../ghost/checkpoint'];
const src=files.map(file=>fs.readFileSync(path.join(dir,file+'.js'),'utf8'));
const {sets,modes,inputs,createBoard,playTo,initial,checkpoint,restore,compact,used}=
 Function(src.join('\n')+'\nreturn {sets,modes,inputs,createBoard,playTo,initial,checkpoint,restore,compact,used}')();

// Check the hints and minimums against a breadth-first search of the moves
// available on the board. None of the puzzle solvers are used by this search.
function minimum(id,c,g,start=c.start){
 const pending=[[start,0]],seen=new Set([String(start)]);
 for(const [s,n] of pending)for(const key of inputs[id]){
  const v=g.next(c,s,key);
  if(v==null||seen.has(String(v)))continue;
  if(g.win(c,v))return n+1;
  seen.add(String(v));pending.push([v,n+1])
 }
 return Infinity
}
for(const mode of modes)test('Foundry Run & Ironveil · '+mode+' seeds vary, replay and have achievable optimal targets',()=>{
 assert.equal(sets[mode].length,7);
 for(const [i,g] of sets[mode].entries()){
  const layouts=new Set();
  assert.ok(inputs[i].length<=30);
  for(let seed=0;seed<128;seed++){
   const {c,target}=createBoard(i,seed,g);
   assert.ok(target>=(mode==='standard'?3:5)&&target<=(mode==='standard'?10:16),'target '+i+' = '+target);
   layouts.add(JSON.stringify(c));
   if(seed<6){
    assert.deepEqual(createBoard(i,seed,g),{c,target});
    assert.equal(minimum(i,c,g),target,'minimum for '+i+' seed '+seed)
   }
   const plan=g.solve(c,c.start);
   let s=c.start;
   for(const k of plan){
    assert.ok(!g.win(c,s)&&inputs[i].includes(k));
    if(seed<6){
     const html=g.render(c,s)[0],button=html.match(new RegExp('<button [^>]*data-k="'+k+'"[^>]*>'));
     assert.ok(button&&!button[0].includes('disabled'),'playable '+i+' '+k)
    }
    s=g.next(c,s,k);assert.notEqual(s,null)
   }
   assert.ok(g.win(c,s));assert.deepEqual(g.solve(c,s),[]);
   assert.deepEqual(playTo(i,c,plan,g),s);
   assert.equal(playTo(i,c,['?'],g),null);
   assert.equal(playTo(i,c,[...plan,plan[0]],g),null)
  }
  assert.ok(layouts.size>=36,'variations '+i+' = '+layouts.size)
 }
});

test('Foundry Run & Ironveil · after a different first move hints still take the shortest legal route',()=>{
 for(const mode of modes)for(const [id,g] of sets[mode].entries()){
  let checked=0;
  for(let seed=0;seed<24&&checked<4;seed++){
   const {c}=createBoard(id,seed,g),first=g.solve(c,c.start)[0];
   const key=inputs[id].find(k=>k!==first&&g.next(c,c.start,k)!=null);
   if(!key)continue;
   const s=g.next(c,c.start,key),plan=g.solve(c,s);
   assert.equal(plan.length,minimum(id,c,g,s));
   assert.ok(g.win(c,playTo(id,c,[key,...plan],g)));
   checked++
  }
  assert.ok(checked>0,'no alternative opening for '+mode+' '+id)
 }
});

test('Foundry Run & Ironveil · long attempts retain actual moves and reject malformed checkpoints',()=>{
 const seed=0xffffffff,id=2,boards={};
 for(const mode of modes){
  const g=sets[mode][id],d=boards[mode]=initial(id,seed,mode);
  for(let i=0;i<1750;i++){
   d.moves.push('j0');d.s=g.next(d.c,d.s,'j0');
   compact(id,d,g)
  }
 }
 const raw=checkpoint(id,seed,'expert',boards),saved=restore(id,seed,raw);
 assert.ok(raw.length<=4096);assert.equal(saved.mode,'expert');
 for(const mode of modes){
  assert.deepEqual(saved.boards[mode].s,boards[mode].s);
  assert.equal(used(saved.boards[mode]),1750)
 }
 const data=JSON.parse(raw);data.standard.run.moves='t';
 for(const value of [JSON.stringify(data),'{','a'.repeat(4097)])assert.equal(used(restore(id,seed,value).boards.standard),0);
 assert.equal(used(restore(id,0,raw).boards.expert),0)
});
