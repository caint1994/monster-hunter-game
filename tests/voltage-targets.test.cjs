'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),test=require('node:test');
const files=['art','rail','signal','station','wave','puzzles','checkpoint'];
const src=files.map(file=>fs.readFileSync(__dirname+'/../chart/voltage/'+file+'.js','utf8'));
const {sets,modes,inputs,createBoard,playTo,initial,checkpoint,restore,compact,recordWin,encode,used}=
 Function(src.join('\n')+'\nreturn {sets,modes,inputs,createBoard,playTo,initial,checkpoint,restore,compact,recordWin,encode,used}')();

// Independently trace tracks backwards from the depot. Every possible exit
// determines the required shape and its cost in clockwise quarter turns.
function railCost(c){
 const n=Math.sqrt(c.start.length);
 let best=Infinity;
 function walk(i,from,visited,cost){
  if(i===c.source){
   if(from===1&&(c.star<0||visited.has(c.star)))best=Math.min(cost,best);
   return
  }
  if(visited.has(i)||!c.start[i]||cost>=best)return;
  const x=i%n,neighbours=[i-n,x===n-1?-1:i+1,i+n,x===0?-1:i-1];
  visited.add(i);
  for(let side=0;side<4;side++){
   if(side===from)continue;
   const needed=(1<<from)|(1<<side);
   let mask=c.start[i];
   for(let turns=0;turns<4;turns++){
    if(mask===needed){walk(neighbours[side],(side+2)%4,visited,cost+turns);break}
    mask=mask*2%15
   }
  }
  visited.delete(i)
 }
 walk(c.depot-1,1,new Set([c.depot]),0);
 return best
}

function fewest(id,c,g){
 if(id===0)return railCost(c);
 const q=[[c.start,0]],seen=new Set([String(c.start)]);
 for(const [s,n] of q){
  for(const key of inputs[id]){
   const t=g.next(c,s,key);
   if(!t||seen.has(String(t)))continue;
   if(g.win(c,t))return n+1;
   seen.add(String(t));q.push([t,n+1])
  }
 }
 return Infinity
}

for(const mode of modes){
 const set=sets[mode],expert=mode==='expert';
 const bounds=expert?[[8,12],[8,10],[8,12],[7,10],[6,7],[7,10],[7,10]]:
  [[5,7],[5,7],[5,8],[4,6],[3,4],[4,7],[5,12]];
 test(mode+' Copper Heights and Stormspire boards vary by seed with reachable minimum move targets',()=>{
  for(const [id,g] of set.entries()){
   const layouts=new Set(),targets=new Set(),[low,high]=bounds[id];
   for(let seed=0;seed<128;seed++){
    const {c,target}=createBoard(id,seed,g),path=g.solve(c,c.start);
    layouts.add(JSON.stringify(c));targets.add(target);
    assert.ok(target>=low&&target<=high);assert.equal(target,path.length);
    if(seed<8){
     assert.deepEqual(createBoard(id,seed,g),{c,target});
     assert.equal(fewest(id,c,g),target)
    }
    let s=c.start;
    for(const k of path){
     assert.ok(!g.win(c,s));
     const button=g.render(c,s)[0].match(new RegExp('<button [^>]*data-k="'+k+'"[^>]*>'));
     assert.ok(button&&!button[0].includes('disabled'));
     s=g.next(c,s,k);assert.ok(s)
    }
    assert.ok(g.win(c,s));assert.deepEqual(g.solve(c,s),[]);
    assert.deepEqual(playTo(id,c,path,g),s);
    assert.equal(playTo(id,c,[...path,path[0]],g),null);
    assert.equal(playTo(id,c,['?'],g),null)
   }
   assert.ok(layouts.size>=64);assert.ok(targets.size>1)
  }
 })
}

test('Copper checkpoints preserve paired board progress and flags only from legal unassisted target runs',()=>{
 const seed=0xffffffff;
 for(let id=0;id<7;id++){
  const {boards}=restore(id,seed,null);
  for(const mode of modes){
   const d=boards[mode],g=sets[mode][id];
   d.moves=g.solve(d.c,d.s);d.s=playTo(id,d.c,d.moves,g);
   d.guided=mode==='standard';recordWin(d);
   assert.ok(d.won);assert.equal(d.perfect,mode==='expert');
   const retry=initial(id,seed,mode);
   retry.prior=encode(d);retry.moves=d.moves.slice(0,-1);retry.s=playTo(id,d.c,retry.moves,g);
   boards[mode]=retry
  }
  const raw=checkpoint(id,seed,'expert',boards),saved=restore(id,seed,raw);
  assert.equal(saved.mode,'expert');
  for(const m of modes){
   const d=saved.boards[m];
   assert.deepEqual(d.s,boards[m].s);assert.deepEqual(d.moves,boards[m].moves);
   assert.equal(d.won,true);assert.equal(d.perfect,m==='expert');
   const forged={won:true,perfect:true,extra:0,anchor:0,guided:false};
   const tampered=JSON.parse(raw);
   tampered[m]={prior:forged,run:{...forged,moves:boards[m].prior.moves+'0'}};
   for(const bad of ['{',raw.padEnd(4097),JSON.stringify({...tampered,id:(id+1)%7}),
     JSON.stringify({...tampered,seed:0}),JSON.stringify(tampered)]){
    const blank=restore(id,seed,bad).boards[m];
    assert.equal(blank.won,false);assert.equal(blank.perfect,false);assert.equal(used(blank),0)
   }
  }
 }
});

test('long Copper runs retain scores and recent undo history on both difficulties within 4 KiB',()=>{
 const seed=84;
 for(let id=0;id<7;id++){
  const {boards}=restore(id,seed,null),undo={};
  for(const m of modes){
   const d=boards[m],g=sets[m][id];
   for(let i=0;i<1750;i++){
    const keys=inputs[id];
    let t;
    for(let j=0;j<keys.length;j++){
     const k=keys[(j+i*3)%keys.length];
     t=g.next(d.c,d.s,k);
     if(t&&!g.win(d.c,t)){d.moves.push(k);break}
    }
    assert.ok(t&&!g.win(d.c,t));undo[m]=d.s;d.s=t;
    compact(id,d,g);assert.equal(used(d),i+1)
   }
   assert.ok(d.moves.length>=d.anchor+32);
   d.guided=m==='expert'
  }
  const raw=checkpoint(id,seed,'standard',boards);
  assert.ok(raw.length<=4096);
  const saved=restore(id,seed,raw);
  for(const m of modes){
   const d=saved.boards[m];
   assert.equal(used(d),1750);assert.deepEqual(d.s,boards[m].s);assert.equal(d.guided,m==='expert');
   assert.deepEqual(playTo(id,d.c,d.moves.slice(0,-1),sets[m][id]),undo[m]);
   const path=sets[m][id].solve(d.c,d.s);
   if(path){d.moves.push(...path);recordWin(d);assert.equal(d.perfect,false)}
  }
 }
});
