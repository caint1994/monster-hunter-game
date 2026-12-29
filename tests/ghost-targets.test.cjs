'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),test=require('node:test');
const files=['art','radio','rescue','echoes','clock','puzzles','checkpoint'];
const src=files.map(file=>fs.readFileSync(__dirname+'/../chart/ghost/'+file+'.js','utf8'));
const {sets,modes,inputs,createBoard,playTo,initial,checkpoint,restore,compact,recordWin,encode,used}=
 Function(src.join('\n')+'\nreturn {sets,modes,inputs,createBoard,playTo,initial,checkpoint,restore,compact,recordWin,encode,used}')();

// Verify targets independently of the hint solver by trying every legal
// move in order of increasing path length. Ignore only animation metadata.
function fewest(id,c,g){
 const key=s=>id===1?s.p*4+s.b:String(s);
 const queue=[[c.start,0]],seen=new Set([key(c.start)]);
 for(const [s,n] of queue){
  for(const input of inputs[id]){
   const next=g.next(c,s,input);
   if(next==null||seen.has(key(next)))continue;
   if(g.win(c,next))return n+1;
   seen.add(key(next));queue.push([next,n+1])
  }
 }
 return Infinity
}

for(const mode of modes){
 const bounds=mode==='expert'?[[7,11],[7,12],[7,12],[6,11],[8,10],[5,7],[6,11]]:
  [[4,7],[4,7],[4,7],[4,7],[4,6],[3,4],[4,7]];
 test(mode+' Aurora Spine and Frostlock Pass boards vary by seed and have reachable minimum targets',()=>{
  for(const [id,g] of sets[mode].entries()){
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
     assert.ok(!g.win(c,s));assert.ok(inputs[id].includes(k));
     if(seed<8){
      const button=g.render(c,s)[0].match(new RegExp('<button [^>]*data-k="'+k+'"[^>]*>'));
      assert.ok(button&&!button[0].includes('disabled'))
     }
     s=g.next(c,s,k);assert.ok(s!=null)
    }
    assert.ok(g.win(c,s));assert.deepEqual(g.solve(c,s),[]);
    assert.deepEqual(playTo(id,c,path,g),s);
    assert.equal(playTo(id,c,[...path,path[0]],g),null);
    assert.equal(playTo(id,c,['?'],g),null)
   }
   // Six pulses in Standard Twin Voices yield fewer distinct layouts.
   assert.ok(layouts.size>=48);assert.ok(targets.size>1)
  }
 })
}

test('Ghost Transmission checkpoints restore both attempts and derive flags from completed legal runs',()=>{
 const seed=0xffffffff;
 for(let id=0;id<7;id++){
  const {boards}=restore(id,seed,null);
  for(const mode of modes){
   const d=boards[mode],g=sets[mode][id];
   d.moves=g.solve(d.c,d.s);d.s=playTo(id,d.c,d.moves,g);
   d.guided=mode==='standard';recordWin(d);
   assert.equal(d.perfect,mode==='expert');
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
   const forged={...boards[m].prior,won:true,perfect:true,guided:false};
   const tampered=JSON.parse(raw);
   for(const invalid of [{moves:forged.moves+'0'},{moves:'!'},{moves:'z'},{moves:'0'.repeat(865)},
     {moves:[]},{extra:-1},{extra:NaN},{guided:0},{anchor:-1},{anchor:1},{anchor:999}]){
    tampered[m]={run:{...forged,...invalid},prior:{...forged,...invalid}};
    const {boards:recovered}=restore(id,seed,JSON.stringify(tampered));
    assert.equal(recovered[m].won,false);assert.equal(recovered[m].perfect,false);
    assert.equal(used(recovered[m]),0);
    const other=m==='standard'?'expert':'standard';
    assert.deepEqual(recovered[other],saved.boards[other])
   }
   for(const bad of ['{',raw.padEnd(4097),JSON.stringify({...tampered,id:(id+1)%7}),JSON.stringify({...tampered,seed:0})]){
    const blank=restore(id,seed,bad).boards[m];
    assert.equal(blank.won,false);assert.equal(blank.perfect,false);assert.equal(used(blank),0)
   }
  }
 }
});

test('Zero mirror masks and midnight clock values survive saves, as does mirror index 29',()=>{
 for(const [id,seed,mode] of [[5,21,'standard'],[6,13,'standard'],[5,0,'expert']]){
  const {boards}=restore(id,seed,null),d=boards[mode],g=sets[mode][id];
  for(const k of g.solve(d.c,d.s)){
   d.moves.push(k);d.s=g.next(d.c,d.s,k);
   if(mode==='expert'?k==='e29':d.s===0)break
  }
  if(mode==='expert')assert.ok(d.moves.includes('e29'));
  else assert.equal(d.s,0);
  const saved=restore(id,seed,checkpoint(id,seed,mode,boards)).boards[mode];
  assert.deepEqual(saved.s,d.s);assert.deepEqual(saved.moves,d.moves)
 }
});

test('Long Ghost Transmission runs preserve score, recent Undo steps and both prior wins within 4 KiB',()=>{
 const seed=84;
 for(let id=0;id<7;id++){
  const {boards}=restore(id,seed,null),undo={};
  for(const m of modes){
   const d=boards[m],g=sets[m][id];
   for(let i=0;i<1750;i++){
    let t;
    for(let j=0;j<inputs[id].length;j++){
     const k=inputs[id][(j+i*3)%inputs[id].length];
     t=g.next(d.c,d.s,k);
     if(t!=null&&!g.win(d.c,t)){d.moves.push(k);break}
    }
    assert.ok(t!=null&&!g.win(d.c,t));undo[m]=d.s;d.s=t;
    compact(id,d,g);assert.equal(used(d),i+1)
   }
   assert.ok(d.moves.length>=d.anchor+32);
   d.guided=m==='expert';
   const clear={...d,moves:[...d.moves,...g.solve(d.c,d.s)]};
   compact(id,clear,g);d.prior=encode(clear)
  }
  const raw=checkpoint(id,seed,'standard',boards);
  assert.ok(raw.length<=4096);
  const saved=restore(id,seed,raw);
  for(const m of modes){
   const d=saved.boards[m];
   assert.equal(used(d),1750);assert.deepEqual(d.s,boards[m].s);assert.equal(d.guided,m==='expert');
   assert.deepEqual(playTo(id,d.c,d.moves.slice(0,-1),sets[m][id]),undo[m]);
   assert.equal(d.won,true);assert.equal(d.perfect,false)
  }
 }
});
