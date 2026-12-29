'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),test=require('node:test');
const scripts=['layouts','art','altars','hollow','paths','puzzles'].map(f=>fs.readFileSync(__dirname+'/../chart/forest/'+f+'.js','utf8'));
const {games,expertGames,createBoard,playTo,tagPatterns,rootPatterns,splitPatterns,seedPatterns}=Function(scripts.join('\n')+
 '\nreturn {games,expertGames,createBoard,playTo,tagPatterns,rootPatterns,splitPatterns,seedPatterns}')();

// Enumerate the tap subsets independently. A repeated tap cancels out, so
// the smallest subset yielding each pattern is also its shortest solution.
function checkFlowers(g,size){
 const crosses=[];
 for(let i=0;i<size*size;i++){
  let mask=1<<i;
  if(i%size)mask|=1<<(i-1);
  if(i%size<size-1)mask|=1<<(i+1);
  if(i>=size)mask|=1<<(i-size);
  if(i<size*(size-1))mask|=1<<(i+size);
  crosses.push(mask)
 }
 const min=new Map();
 for(let v=0;v<2**crosses.length;v++){
  let state=0,n=0;
  for(let i=0;i<crosses.length;i++)if(v>>i&1){n++;state^=crosses[i]}
  min.set(state,Math.min(min.get(state)??Infinity,n))
 }
 assert.equal(min.size,size===4?4096:512);
 for(const [state,count] of min)assert.equal(g.solve({},[state]).length,count)
}

// Read the before/after pairs from the clues and count the inversions.
// One neighbouring swap can repair at most one inversion.
function checkLeaves(html,expert){
 const leaves=Array.from(html.matchAll(/aria-label="Position \d, (\w+)"/g),m=>m[1]);
 assert.equal(new Set(leaves).size,expert?6:5);
 assert.equal(html.includes(' after '),expert);
 const pairs=new Map(Array.from(html.matchAll(/aria-label="(\w+) (before|after) (\w+)/g),([,a,op,b])=>op==='before'?[a,b]:[b,a]));
 assert.equal(pairs.size,leaves.length-1);
 const order=[leaves.find(name=>!Array.from(pairs.values()).includes(name))];
 for(let i=1;i<leaves.length;i++)order.push(pairs.get(order.at(-1)));
 assert.deepEqual([...order].sort(),[...leaves].sort());
 let n=0;
 for(let i=0;i<leaves.length;i++)for(let j=i+1;j<leaves.length;j++)if(order.indexOf(leaves[i])>order.indexOf(leaves[j]))n++;
 return n
}

// Enumerate quarter turns from the opposite corner. Require mutual ends on
// every edge and a connected tree, independent of the game's candidate list.
function checkBranches(start){
 const side=Math.sqrt(start.length),grid=[];
 let min=Infinity,count=0;
 function visit(i,cost){
  if(i<0){
   const connected=new Set([0]);
   for(const j of connected){
    if(grid[j]&1)connected.add(j-side);
    if(grid[j]&2)connected.add(j+1);
    if(grid[j]&4)connected.add(j+side);
    if(grid[j]&8)connected.add(j-1)
   }
   if(connected.size===start.length){min=Math.min(min,cost);count++}
   return
  }
  const right=i%side<side-1&&!!(grid[i+1]&8),down=!!(grid[i+side]&1);
  let v=start[i];
  for(let t=0;t<4;t++){
   if(!!(v&2)===right&&!!(v&4)===down&&(i>=side||!(v&1))&&(i%side||!(v&8))){
    grid[i]=v;visit(i-1,cost+t)
   }
   v=v===15?15:v*2%15;
   if(v===start[i])break
  }
 }
 visit(start.length-1,0);
 return {min,count}
}

function wheelDistance(c,start,paired){
 const seen=new Set(),q=[[start,0]];
 for(const [s,n] of q){
  const key=s.join('');
  if(seen.has(key))continue;
  seen.add(key);
  const beds=[0,0,0];
  c.flow.forEach((v,i)=>beds[s[i]]+=v);
  if(beds.every((v,i)=>v===c.goal[i]))return n;
  for(let i=0;i<(paired?4:5);i++){
   const next=s.slice();
   next[i]=(next[i]+1)%3;
   if(paired)next[i+1]=(next[i+1]+1)%3;
   q.push([next,n+1])
  }
 }
}

function checkChimes(g,c,html,path,expert){
 const steps=[...html.matchAll(/aria-label="Step (\d+), ((?:moonlit, reverse )?[^",]+)/g)];
 const bells=Array.from(html.matchAll(/aria-label="Ring (\w+), position/g),m=>m[1]);
 assert.equal(new Set(bells).size,4);
 assert.equal(steps.length,path.length);
 let pos=bells.indexOf(steps[0][2]),blocks=0,inMoon=false,s=c.start;
 for(let j=0;j<steps.length;j++){
  if(j){
   const [,moon,n,dir]=steps[j][2].match(/^(moonlit, reverse )?([12]) (left|right)$/);
   if(moon&&!inMoon)blocks++;
   inMoon=!!moon;
   pos+=Number(n)*(dir==='right'?1:-1)*(moon?-1:1)
  }
  assert.ok(pos>=0&&pos<=3);
  assert.equal(path[j],'h'+pos);
  const wrong='h'+(pos+1)%4,miss=g.next(c,s,wrong);
  assert.equal(miss.step,j);
  assert.equal(g.next(c,miss,wrong),null);
  assert.deepEqual(g.solve(c,miss),path.slice(j));
  s=g.next(c,miss,path[j]);
  assert.equal(s.step,j+1);assert.equal(s.miss,-1)
 }
 assert.equal(blocks,expert?2:0);assert.ok(g.win(c,s))
}

for(const [mode,set] of [['Standard',games],['Expert',expertGames]]){
 const expert=mode==='Expert';
 const bounds=expert?[[6,7],[7,11],[8,12],[10,14],[6,8],[8,10],[11,16]]:[[3,5],[4,7],[4,8],[9,13],[4,7],[5,7],[8,13]];
 test(mode+' forest puzzles vary by seed and have reachable Perfect Move targets',()=>{
  checkFlowers(set[0],expert?4:3);
  for(const [id,g] of set.entries()){
   const states=new Set(),targets=new Set(),roots=new Set(),[lo,hi]=bounds[id];
   let alternate=false;
   for(let seed=0;seed<128;seed++){
    const {c,target}=createBoard(id,seed,g),path=g.solve(c,c.start);
    states.add(JSON.stringify(c));targets.add(target);
    assert.deepEqual(createBoard(id,seed,g),{c,target});
    assert.equal(path.length,target);assert.ok(target>=lo&&target<=hi);
    const html=g.render(c,c.start)[0];
    if(id===1)assert.equal(checkLeaves(html,expert),target);
    if(id===2){
     const {min,count}=checkBranches(c.start);
     assert.equal(min,target);alternate||=count>1;roots.add(c.root)
    }
    if(id===4){
     assert.equal(wheelDistance(c,c.start,expert),target);
     const n=seed%(expert?4:5),first=g.next(c,c.start,'g'+n);
     assert.deepEqual(first,c.start.map((v,j)=>j===n||expert&&j===n+1?(v+1)%3:v));
     assert.equal(g.solve(c,first).length,wheelDistance(c,first,expert))
    }
    if(id===5)checkChimes(g,c,html,path,expert);
    let s=c.start;
    for(const [j,k] of path.entries()){
     assert.equal(g.win(c,s),false);
     const button=g.render(c,s)[0].match(new RegExp('<button [^>]*data-k="'+k+'"[^>]*>'));
     assert.ok(button&&!button[0].includes('disabled'));
     assert.equal(g.solve(c,s).length,target-j);
     s=g.next(c,s,k);assert.ok(s!=null)
    }
    assert.ok(g.win(c,s));assert.deepEqual(g.solve(c,s),[]);
    assert.deepEqual(playTo(id,c,path,g),s);
    assert.equal(playTo(id,c,path.concat(path[0]),g),null);
    assert.equal(playTo(id,c,['x0'],g),null)
   }
   assert.ok(states.size>=64);assert.ok(targets.size>1);
   if(id===2){assert.ok(alternate);assert.equal(roots.size,expert?4:1)}
  }
 });

 test(mode+' Briarhorn prints each have one answer and allow misplaced marks to be erased',()=>{
  // Generate every five-cell strip a player could draw from the clues.
  const strips=Array.from({length:32},(_,i)=>i.toString(2).padStart(5,'0'));
  const fits=clue=>strips.filter(s=>(s.match(/1+/g)||[]).map(a=>a.length).join()===String(clue));
  const g=set[3],seen=new Set(),patterns=expert?splitPatterns:tagPatterns;
  for(let i=0;i<patterns.length;i++){
   const c=g.make(()=>i),[rows,cols]=c.clues;
   if(expert)assert.ok(rows.some(a=>a.length===2)&&cols.some(a=>a.length===2));
   seen.add(JSON.stringify(c.clues));
   const matches=rows.map(fits),choices=cols.map(fits),answers=[];
   function check(x,stacks){
    if(x===5){answers.push(stacks.join(''));return}
    for(const column of choices[x]){
     const updated=stacks.map((s,i)=>s+column[i]);
     if(updated.every((s,i)=>matches[i].some(p=>p.startsWith(s))))check(x+1,updated)
    }
   }
   check(0,Array(5).fill(''));
   assert.equal(answers.length,1);
   const cells=Array.from(answers[0],(bit,j)=>bit==='1'?j:-1).filter(j=>j>=0);
   assert.ok(g.win(c,cells));assert.equal(g.solve(c,c.start).length,cells.length);
   const wrong=answers[0].indexOf('0'),s=g.next(c,c.start,'t'+wrong),fix=g.solve(c,s);
   assert.equal(fix.length,cells.length+1);
   assert.deepEqual(g.next(c,s,fix[0]),c.start);
   assert.equal(g.render(c,playTo(3,c,fix.slice(1),g))[1],'10 / 10 lines match')
  }
  assert.equal(seen.size,160)
 });

 test(mode+' Rootheart bridges have shortest legal paths and require every objective',()=>{
  const g=set[6],seen=new Set(),patterns=expert?seedPatterns:rootPatterns;
  for(let i=0;i<patterns.length;i++){
   const c=g.make(()=>i),path=g.solve(c,c.start),cells=playTo(6,c,path,g);
   const {start,goals,seeds=[],rocks}=c;
   assert.equal(seeds.length,expert?2:0);
   assert.equal(new Set([...start,...goals,...seeds,...rocks]).size,5+seeds.length+rocks.length);
   assert.ok(g.win(c,cells));assert.ok(seeds.every(x=>cells.includes(x)));
   assert.deepEqual(cells.filter(x=>goals.includes(x)),goals);
   assert.equal(cells.length,new Set(cells).size);assert.ok(!cells.some(x=>rocks.includes(x)));
   for(let j=1;j<cells.length;j++){
    const a=cells[j-1],b=cells[j];
    assert.equal(Math.abs(a%5-b%5)+Math.abs(Math.floor(a/5)-Math.floor(b/5)),1)
   }
   seen.add(JSON.stringify(c));
   let shortest=Infinity,without=Infinity;
   function walk(at,next,count,trace){
    if(next===4){
     without=Math.min(without,trace.length-1);
     if(count===seeds.length)shortest=Math.min(shortest,trace.length-1);
     else assert.equal(g.next(c,trace.slice(0,-1),'v'+at),null);
     return
    }
    if(trace.length>shortest)return;
    const x=at%5,y=Math.floor(at/5);
    for(const [a,b] of [[x+1,y],[x-1,y],[x,y-1],[x,y+1]]){
     if(a<0||b<0||a>=5||b>=5)continue;
     const target=a+5*b;
     if(rocks.includes(target)||trace.includes(target))continue;
     if(goals.includes(target)&&target!==goals[next])continue;
     walk(target,next+Number(target===goals[next]),count+Number(seeds.includes(target)),trace.concat(target))
    }
   }
   walk(start[0],0,0,start);
   assert.equal(shortest,path.length);
   if(expert)assert.ok(shortest>without)
  }
  assert.equal(seen.size,128)
 })
}
