'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=['puzzles.js','checkpoint.js'].map(name=>
 fs.readFileSync(path.resolve(__dirname,'../chart/harbour',name),'utf8')
).join('\n');
const {
 makeHarbour,spin,powered,turnPair,ringPlan,dockStep,dockPlan,pathTo,neighbour,
 rightBox,solved,suggestion,puzzleSave,puzzleRestore
}=vm.runInNewContext(source+'\n({makeHarbour,spin,powered,turnPair,ringPlan,dockStep,dockPlan,pathTo,neighbour,rightBox,solved,suggestion,puzzleSave,puzzleRestore})');

// Step through widely spaced 32-bit seeds, including zero. Deduplicate by
// board so the expensive exhaustive checks only run once per configuration.
const runs=Array.from({length:384},(_,i)=>makeHarbour(Math.imul(i,0x9e3779b1)>>>0));
function variants(page,key=s=>JSON.stringify(s)){
 const distinct=new Map();
 for(const run of runs){
  const puzzle=run[page];
  distinct.set(key(puzzle.init()),puzzle)
 }
 return [...distinct.values()]
}

test('harbour seeds reproduce every board, clue and hint without sharing mutable state',()=>{
 for(const seed of [0,1,65535,0xffffffff]){
  const a=makeHarbour(seed),b=makeHarbour(seed);
  assert.equal(a.length,7);
  for(const [i,p] of a.entries()){
   const initial=p.init();
   assert.equal(p.say,b[i].say);
   assert.deepEqual(p.hints,b[i].hints);
   assert.deepEqual(initial,b[i].init());
   assert.equal(solved(i,initial),false);
   for(const field of Object.values(initial))if(Array.isArray(field))field.length=0;
   assert.deepEqual(p.init(),b[i].init())
  }
 }
 for(const [i,min] of [40,12,24,24,18,18,200].entries())assert.ok(variants(i).length>=min,'variety in '+i)
});

test('all eight relay layouts have one solution and every scramble starts with a single live lamp',()=>{
 const boards=variants(0,s=>s.wired.join(','));
 assert.equal(boards.length,8);
 for(const p of boards){
  const s=p.init(),movable=[];
  for(let i=0;i<9;i++)if(i!==4&&!s.terminals.includes(i))movable.push(i);
  let solutions=0;
  function visit(depth){
   if(depth===movable.length){
    if(solved(0,s)){solutions++;assert.deepEqual(s.w,s.wired)}
    return
   }
   const i=movable[depth],before=s.w[i];
   do{visit(depth+1);s.w[i]=spin(s.w[i])}while(s.w[i]!==before)
  }
  visit(0);
  assert.equal(solutions,1)
 }
 for(const p of variants(0)){
  const s=p.init(),live=powered(s.w);
  assert.equal(s.terminals.filter(j=>live.has(j)).length,1);
  const turns=followHints(0,s);
  assert.ok(turns>=4&&turns<=6)
 }
});

test('every four-note call needs a real reversal and allows visual playback',()=>{
 for(const p of variants(1)){
  const s=p.init();
  assert.equal(new Set(s.call).size,3);
  assert.ok(s.call.every((x,i)=>x!==s.call[i-1]));
  assert.equal(suggestion(1,s)[1],'play');
  s.heard=true;s.seq=s.call.slice();
  assert.equal(solved(1,s),false);
  assert.equal(suggestion(1,s)[1],'undo');
  assert.equal(suggestion(1,s,0)[1],'reset');
  s.seq.reverse();
  assert.equal(solved(1,s),true)
 }
});

test('the visible labels give just one correct hiding place and every wrong guess makes two labels true',()=>{
 const answers=new Set();
 for(const p of variants(2)){
  const s=p.init(),labels=s.labels.map(line=>/^Voltrix is (not )?in ([ABC])\.$/.exec(line));
  assert.equal(s.labels.length,3);
  assert.ok(labels.every(Boolean));
  const counts=Array.from('ABC',box=>labels.filter(([,not,name])=>not?box!==name:box===name).length);
  assert.equal(counts.filter(n=>n===1).length,1);
  for(s.box=0;s.box<3;s.box++){
   assert.equal(counts[s.box],rightBox(s)?1:2);
   if(solved(2,s))answers.add(s.box)
  }
 }
 assert.equal(answers.size,3)
});

test('each ferry ramp admits a short route and offers an undo or reset from a trapped position',()=>{
 for(const p of variants(3)){
  let s=p.init();
  for(const i of [s.pos,s.box,s.goal])assert.ok(!s.gaps.includes(i)&&i>=0&&i<25);
  assert.equal(pathTo(s,s.box),null);
  for(const i of s.gaps)assert.equal(pathTo(s,i),null);
  assert.equal(neighbour(4,1,s.gaps),-1);
  const plan=dockPlan(s);
  assert.ok(plan.length>=6&&plan.length<=14);
  let pushes=0;
  for(const step of plan){
   const next=dockStep(s,step);
   if(next.box!==s.box)pushes++;
   assert.ok(!s.gaps.includes(next.box)&&!s.gaps.includes(next.pos));
   s=next
  }
  assert.equal(pushes,4);
  assert.ok(solved(3,s))
 }
 const stuck={box:0,pos:1,goal:4,gaps:[]};
 assert.equal(dockPlan(stuck),null);
 assert.equal(suggestion(3,stuck,1)[1],'undo');
 assert.equal(suggestion(3,stuck,0)[1],'reset')
});

test('chime combinations need four to six turns and every reachable configuration can recover',()=>{
 for(const p of variants(4)){
  const turns=ringPlan(p.init().angles).length;
  assert.ok(turns>=4&&turns<=6)
 }
 const queue=[[0,0,0]],seen=new Set();
 for(const angles of queue){
  const key=angles.join('');
  if(seen.has(key))continue;
  seen.add(key);
  const plan=ringPlan(angles);
  assert.ok(solved(4,{angles:plan.reduce(turnPair,angles)}));
  for(const k of [0,1,2])queue.push(turnPair(angles,k))
 }
 assert.equal(seen.size,108)
});

test('each keeper’s note uniquely identifies the correct five seals from all 243 possible entries',()=>{
 const marks=['Sun','Wave','Star'];
 for(const p of variants(5)){
  const match=/^“A (\w+) opens the call\. The only (\w+) comes just (before|after) the first (\w+)\. Finish by repeating seal (\d), then seal (\d)\.”$/.exec(p.say);
  assert.ok(match,p.say);
  const [,first,once,side,other,a,b]=match;
  const s=p.init();
  let solutions=0;
  for(let i=0;i<243;i++){
   s.seq=Array.from(i.toString(3).padStart(5,'0'),Number);
   const row=s.seq.map(k=>marks[k]);
   const fits=row[0]===first&&row.filter(mark=>mark===once).length===1&&row.includes(other)&&
    row.indexOf(once)===row.indexOf(other)+(side==='before'?-1:1)&&row[3]===row[a-1]&&row[4]===row[b-1];
   if(fits)solutions++;
   assert.equal(solved(5,s),fits,p.say)
  }
  assert.equal(solutions,1,p.say)
 }
});

// Drive the same individual actions as Show me this move and Finish with help.
// A sequence or guess is not complete until the player actually submits it.
const snapshot=value=>JSON.parse(JSON.stringify(value));
function followHints(page,s,trace){
 for(let turns=1;turns<=36;turns++){
  trace?.push(snapshot(s));
  const [line,action]=suggestion(page,s);
  assert.ok(line&&!line.includes('undefined'));
  if(action==='play'){s.heard=true;continue}
  if(action==='check'){assert.ok(solved(page,s));return turns}
  if(page===0){
   assert.ok(action!==4&&!s.terminals.includes(action));s.w[action]=spin(s.w[action])
  }else if(page===1||page===5){s.seq.push(action);continue}
  else if(page===2){s.box=action;continue}
  else if(page===3){assert.match(action,/^step/);s=dockStep(s,Number(action.slice(4)));assert.ok(s)}
  else if(page===4)s.angles=turnPair(s.angles,action);
  else if(s.sel===-1)s.sel=action;
  else{
   const i=s.sel;s.sel=-1;
   [s.pieces[i],s.pieces[action]]=[s.pieces[action],s.pieces[i]]
  }
  if(solved(page,s)){trace?.push(snapshot(s));return turns}
 }
 assert.fail('No assisted finish for puzzle '+page)
}
test('hints can finish every puzzle within the assisted move budget, including the shuffled boat',()=>{
 for(let page=0;page<7;page++){
  for(const p of variants(page)){
   const s=p.init();
   if(page===6){
    assert.equal([...s.pieces].sort().join(''),'012345678');
    assert.ok(s.pieces.every((v,i)=>i!==v))
   }
   const steps=followHints(page,s);
   if(page===6)assert.ok(steps===12||steps===14)
  }
 }
});

test('a reload preserves progress, pending answers, eight undo steps and wins for all seven boards',()=>{
 for(const seed of [0,47,0xffffffff]){
  const boards=makeHarbour(seed);
  for(const [page,config] of boards.entries()){
   const trace=[];
   followHints(page,config.init(),trace);
   const needsSubmit=[1,2,5].includes(page);
   for(const [i,s] of trace.entries()){
    const last=i===trace.length-1;
    if(last)assert.ok(solved(page,s));
    const item={s,prev:trace.slice(0,i),won:last&&!needsSubmit,tips:2,assisted:false};
    const loaded=puzzleRestore(page,config,puzzleSave(page,item));
    assert.deepEqual(snapshot(loaded.s),s);
    assert.deepEqual(snapshot(loaded.prev),item.prev.slice(-8));
    assert.equal(loaded.moves,Math.min(i,8));
    assert.equal(loaded.won,item.won);
    assert.equal(loaded.tips,2);
    if(!last)continue;
    if(needsSubmit)assert.equal(suggestion(page,loaded.s)[1],'check');
    const complete=puzzleRestore(page,config,puzzleSave(page,{...item,won:true,assisted:true}));
    assert.ok(complete.won&&complete.assisted&&complete.wins===1);
    assert.deepEqual(snapshot(complete.s),s)
   }
  }
 }
});

test('invalid checkpoints cannot corrupt an undo stack or turn an unsolved board into a win',()=>{
 const boards=makeHarbour(91);
 const relay=boards[0].init(),pier=boards[3].init();
 const invalid=[
  [relay.w.slice(1),relay.w.map((v,i)=>i===4?spin(v):v),relay.w.map((v,i)=>i===relay.terminals[0]?spin(v):v),Array(9).fill(0)],
  [[],[0,0],[2],[1,3],[1,1,2,1,2,1]],
  [[-2],[3],[1,2]],
  [[pier.pos,pier.pos],[pier.pos,pier.gaps[0]],[-1,pier.box],[pier.pos,25]],
  [[1,0,0],[6,0,0],[0,2]],
  [[-1],[3],[0,0,1,1,2,2]],
  [[-1,0,1,2,3,4,5,6,7,7],[9,0,1,2,3,4,5,6,7,8],[-1,0,1,2,3,4,5,6,7,9]]
 ];
 for(const [page,config] of boards.entries()){
  const fresh=puzzleRestore(page,config);
  const raw=JSON.parse(puzzleSave(page,fresh));
  const forged=puzzleRestore(page,config,JSON.stringify({...raw,won:true,tips:99,helped:'yes'}));
  assert.deepEqual(forged,fresh);
  for(const text of ['{','null','false','{}','{"history":[]}','{"history":"x"}'])
   assert.deepEqual(puzzleRestore(page,config,text),fresh);
  for(const row of [null,{},['1'],[1.25],...invalid[page]]){
   for(const history of [[row],[row,...raw.history]]){
    const text=JSON.stringify({history,won:true,tips:2,helped:true});
    assert.deepEqual(puzzleRestore(page,config,text),fresh,'page '+page+' '+text)
   }
  }
  assert.deepEqual(puzzleRestore(page,config,JSON.stringify({history:Array(10).fill(raw.history[0])})),fresh)
  if([0,3,4,6].includes(page)){
   // An instant win in undo history would let a player restore a board
   // with no valid next hint or move and no completion dialog.
   const trace=[];
   followHints(page,config.init(),trace);
   const completed=trace.at(-1);
   for(const partial of [{s:completed},{prev:[completed]}]){
    const text=puzzleSave(page,{...fresh,...partial});
    assert.deepEqual(puzzleRestore(page,config,text),fresh)
   }
  }
 }
});
