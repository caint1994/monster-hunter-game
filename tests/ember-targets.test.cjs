'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),test=require('node:test');
const files=['route','lens','puzzles','art','boards'].map(f=>fs.readFileSync(__dirname+'/../chart/ember/'+f+'.js','utf8'));
const api=Function(files.join('\n')+'\nreturn {games,panels,createBoard,playTo}')();
test('random layouts have reachable targets using enabled buttons and every solution can be replayed',()=>{
 for(let i=0;i<7;i++){
  const g=api.games[i],states=new Set(),targets=new Set();
  for(let seed=0;seed<160;seed++){
   const {c,target}=api.createBoard(i,seed),path=g.solve(c,c.start);
   states.add(JSON.stringify(c));targets.add(target);
   assert.deepEqual(api.createBoard(i,seed).c,c);
   assert.equal(target,path.length);assert.ok(target>2&&target<=13);
   let s=c.start;
   for(let j=0;j<path.length;j++){
    assert.equal(g.win(c,s),false);
    const [html]=api.panels[i](c,s);
    assert.ok(html.includes('data-k="'+path[j]+'"'));
    assert.ok(!html.split('data-k="'+path[j]+'"')[1].split('>')[0].includes('disabled'));
    s=g.next(c,s,path[j]);
    assert.ok(s)
   }
   assert.ok(g.win(c,s));assert.deepEqual(api.playTo(i,c,path),s)
  }
  assert.ok(states.size>=10);
  if(i!==4)assert.ok(targets.size>=2);
 }
});
test('the cooling puzzle and dial targets equal independent shortest paths',()=>{
 for(const i of [2,6]){
  for(let seed=1;seed<=200;seed++){
   const {c,target}=api.createBoard(i,seed),q=[[c.start,0]],seen=new Set();
   for(const [s,steps] of q){
    if(i===2?s.every(v=>v===0):s[0]===4){assert.equal(steps,target);break}
    if(seen.has(s.join()))continue;
    seen.add(s.join());const [a,b]=s;
    if(i===2)for(let j=0;j<3;j++)q.push([s.map((x,n)=>(x+Number(n!==j))%4),steps+1]);
    else{
     const [A,B]=c.size;
     for(const next of [[A,b],[a,B],[0,b],[a,0],[Math.max(0,a+b-B),Math.min(a+b,B)],[Math.min(a+b,A),Math.max(0,a+b-A)]])q.push([next,steps+1])
    }
   }
  }
 }
});
