'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../chart/ember/route.js'),'utf8');
const {trailGame,railGame}=Function(src+'\nreturn {trailGame,railGame}')();

function instances(game){
 let total;
 const first=game.make(n=>{total=n;return 0});
 assert.ok(Number.isInteger(total));
 return Array.from({length:total},(_,i)=>game.make(n=>{assert.equal(n,total);return i}))
}
function deepFreeze(o){
 for(const item of Object.values(o))if(typeof item==='object')deepFreeze(item);
 return Object.freeze(o)
}

test('Blazetail has a unique complete trail for every seed, with two forks and no early finish',()=>{
 const all=instances(trailGame);
 assert.equal(all.length,512);
 assert.equal(new Set(all.map(c=>JSON.stringify(c))).size,512);
 const counts=new Set();
 let checked=0;
 for(const c of all){
  deepFreeze(c);
  const playable=Array.from({length:16},(_,i)=>i).filter(x=>!c.rocks.includes(x));
  assert.equal(c.start.length,1);
  assert.ok(playable.includes(c.start[0])&&playable.includes(c.end)&&c.start[0]!==c.end);
  const path=trailGame.solve(c,c.start);
  counts.add(path.length);
  assert.ok(path.length>=9&&path.length<=13);
  for(const k of ['c16','c-1','x4',null,'c01','c0c','c 1'])assert.equal(trailGame.next(c,c.start,k),null);
  function check(s,forks=0){
   checked++;
   deepFreeze(s);
   const x=s.at(-1);
   const final=x===c.end&&s.length===playable.length;
   assert.equal(trailGame.win(c,s),final);
   const legal=playable.filter(i=>!s.includes(i)&&(i!==c.end||s.length===playable.length-1)&&
    (Math.abs(i-x)===4||(Math.abs(i-x)===1&&Math.floor(i/4)===Math.floor(x/4))));
   for(let i=0;i<16;i++)assert.deepEqual(trailGame.next(c,s,'c'+i),legal.includes(i)?s.concat(i):null);
   const wins=final?[[]]:[];
   if(final)assert.equal(forks,2);
   for(const i of legal){
    const suffix=check(s.concat(i),forks+Number(legal.length>1));
    for(const p of suffix)wins.push(['c'+i,...p])
   }
   assert.deepEqual(trailGame.solve(c,s),wins[0]||null);
   return wins
  }
  assert.deepEqual(check(c.start),[path])
 }
 assert.equal(counts.size,5);
 console.log(new Set(all.map(c=>JSON.stringify(c))).size,'different trail boards and',checked,'legal prefixes tested')
});

// Independent reference. Place every occupied square, including the
// candidate move, rejecting collisions and crossings of yard edges.
function fits(c,s){
 const cells=new Set();
 for(let i=0;i<s.length;i++){
  const {len,v}=c.cars[i],p=s[i];
  if(p<0||p>24)return false;
  if((v&&p%5!==c.start[i]%5)||(!v&&Math.floor(p/5)!==Math.floor(c.start[i]/5)))return false;
  for(let j=0;j<len;j++){
   const slot=p+(v?5:1)*j;
   if(slot>24||(!v&&Math.floor(slot/5)!==Math.floor(p/5))||cells.has(slot))return false;
   cells.add(slot)
  }
 }
 return true
}
test('Every rail vault, every legal move and the exact distance to the exit from every reachable position',()=>{
 const all=instances(railGame),layouts=new Set(),lengths=new Set();
 let states=0;
 for(const c of all){
  deepFreeze(c);
  assert.equal(c.cars[0].v,false);
  assert.equal(c.cars[0].len,2);
  assert.equal(Math.floor(c.start[0]/5),2);
  assert.ok(fits(c,c.start));
  layouts.add(c.cars.map(({v,len},i)=>[v,len,c.start[i]].join(':')).sort().join(';'));
  for(const k of ['a6','b8','c0','b-1',null,'a01','b0b'])assert.equal(railGame.next(c,c.start,k),null);
  const entry={s:c.start,prev:[]};
  const byState=new Map([[c.start.join(),entry]]),queue=[entry],goals=[];
  for(const node of queue){
   const s=deepFreeze(node.s);
   const end=s[0]===13;
   assert.equal(railGame.win(c,s),end);
   if(end){goals.push(node);node.cost=0}
   for(let i=0;i<c.cars.length;i++)for(const dir of [-1,1]){
    const n=s.slice();n[i]+=dir*(c.cars[i].v?5:1);
    const key=(dir<0?'a':'b')+i;
    const expected=!end&&fits(c,n)?n:null;
    assert.deepEqual(railGame.next(c,s,key),expected);
    if(!expected)continue;
    if(!byState.has(n.join())){
     const target={s:n,prev:[]};
     queue.push(target);byState.set(n.join(),target)
    }
    byState.get(n.join()).prev.push(node)
   }
  }
  for(const node of goals){
   for(const earlier of node.prev)if(earlier.cost===undefined){
    earlier.cost=node.cost+1;goals.push(earlier)
   }
  }
  assert.ok(entry.cost>=5&&entry.cost<=10);
  lengths.add(entry.cost);
  for(const {s,cost} of queue){
   const solution=railGame.solve(c,s);
   assert.ok(solution&&solution.length===cost);
   const t=solution.reduce((p,k)=>railGame.next(c,p,k),s);
   assert.ok(t&&t[0]===13);
   states++
  }
 }
 assert.equal(layouts.size,64);
 assert.equal(lengths.size,6);
 console.log(layouts.size,'distinct rail yards and',states,'reachable positions tested')
});

test('A trapped carriage gives no false hint',()=>{
 const c={start:[10,2],cars:[{len:2,v:false},{len:3,v:true}]};
 assert.equal(railGame.solve(c,c.start),null)
});
