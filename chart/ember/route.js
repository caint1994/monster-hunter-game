'use strict';

// Every template uses row-major cells. Selection and reflection come from
// the player's seed. No solutions, turn counts or flags are stored here.
const trailGame=(()=>{
 // Hex digits are the crate, the flame, then rocks on a 4×4 grid.
 const cuts=[
  '03178bcf','0b123aef','170236cd','170236cf',
  '02135cf','02135ef','071235c','0f123ae','0f1235e','19238cf','16238cf','14035ef',
  '06458c','0b347a','0623ac','031259','1a23cd','175bcf','1d06ef','1703ac',
  '0739a','0a379','026ac','029bf','0216a','0715c','198ac','165cd','5a01c',
  '1a5c','1a59','1759'
 ];
 const adjacent=(i,j)=>Math.abs(i%4-j%4)+Math.abs((i>>2)-(j>>2))===1;
 function make(rng){
  // Eight symmetries, with both possible directions of play.
  const draw=rng(cuts.length*16),g=draw%16;
  const [a,b,...rocks]=Array.from(cuts[draw>>4],digit=>{
   const i=parseInt(digit,16),x=g&1?3-i%4:i%4,y=g&2?3-(i>>2):i>>2;
   return g&4?4*x+y:4*y+x
  });
  return {start:[g&8?b:a],end:g&8?a:b,rocks:rocks.sort((x,y)=>x-y)}
 }
 function win(c,s){return s.length===16-c.rocks.length&&s[s.length-1]===c.end}
 function next(c,s,k){
  if(typeof k!=='string'||!/^c([0-9]|1[0-5])$/.test(k))return null;
  const i=Number(k.slice(1));
  if(!adjacent(i,s[s.length-1])||c.rocks.includes(i)||s.includes(i))return null;
  if(i===c.end&&s.length!==15-c.rocks.length)return null;
  return s.concat(i)
 }
 function solve(c,s){
  // Every full path has the same length. A wrong turn can leave
  // unvisited islands, in which case undo is required.
  if(win(c,s))return [];
  const p=s[s.length-1];
  for(const i of [p-4,p+1,p+4,p-1]){
   const k='c'+i,n=next(c,s,k);
   if(!n)continue;
   const tail=solve(c,n);
   if(tail)return [k,...tail]
  }
  return null
 }
 return {make,win,next,solve}
})();

const railGame=(()=>{
 // h and v span two cells, H and V three. The number is the
 // leftmost or topmost cell. The first car always carries the pass.
 const yards=[
  'h10 v13 H21 h8 v1', 'h10 v2 v8 v12 h23', 'h11 v14 h8 H22 h5 v16',
  'h10 H7 h22 H2 h20 v12', 'h11 v9 v19 v8 h2', 'h10 v15 h2 H21 v7',
  'h11 h3 H21 V10 v13', 'h11 H2 v19 v8 v16 h22', 'h10 h3 H6 v13 H21',
  'h11 V5 h3 v8 h21 H16', 'h11 H6 v13 v5 h21 h23', 'h10 H21 v3 v13 v9 H0',
  'h10 H17 v8 v7 h1', 'h11 v8 H2 h18 V0', 'h10 H6 v9 h21 v12',
  'h10 v14 v7 v13 H15', 'h10 v15 v13 H21 h8', 'h11 h3 v18 v8 v15 v9',
  'h11 v8 h3 V5 v9', 'h11 H1 v8 V0 v9 h18', 'h10 h23 v8 H1 v0 H15',
  'h10 H2 h17 h21 v7', 'h10 h2 H22 h7 v12', 'h10 v15 h3 v8 v1 H21',
  'h10 H1 v7 v14 h21', 'h10 v9 H21 H2 v13', 'h10 H5 v14 H2 h23 v12',
  'h10 v7 h17 v9 H2', 'h10 h2 v12 H22 v8', 'h10 H2 v12 H5 v13 h23',
  'h10 v12 H22 v14 v13', 'h10 H1 v7 h16 v15 v13'
 ];
 function make(rng){
  const draw=rng(yards.length*2),cars=[],start=[];
  for(const token of yards[draw>>1].split(' ')){
   const code=token[0],v=code.toLowerCase()==='v',len=code===code.toUpperCase()?3:2;
   const i=Number(token.slice(1)),lastRow=Math.floor(i/5)+(v?len-1:0);
   cars.push({v,len});
   start.push(draw%2?5*(4-lastRow)+i%5:i)
  }
  return {cars,start}
 }
 function win(c,s){return s[0]===13}
 function next(c,s,k){
  if(typeof k!=='string'||!(/^[ab][0-5]$/.test(k))||win(c,s))return null;
  const i=Number(k[1]);
  if(!c.cars[i])return null;
  const {v,len}=c.cars[i],d=v?5:1,t=v?Math.floor(s[i]/5):s[i]%5,back=k[0]==='a';
  if(back?t===0:t+len===5)return null;
  // Only the leading end enters a new cell on a one-square move.
  const cell=s[i]+d*(back?-1:len);
  for(let j=0;j<s.length;j++){
   const car=c.cars[j],span=cell-s[j],stride=car.v?5:1;
   if(span>=0&&span<stride*car.len&&span%stride===0)return null
  }
  const n=s.slice();n[i]+=back?-d:d;
  return n
 }
 function solve(c,s){
  if(win(c,s))return [];
  // Every edge costs one square, so the first win is a minimum.
  const q=[[s,[]]],seen=new Set([s.join()]);
  for(const [p,path] of q){
   for(let i=0;i<p.length;i++)for(const k of ['a'+i,'b'+i]){
    const n=next(c,p,k);
    if(!n)continue;
    if(win(c,n))return [...path,k];
    const key=n.join();
    if(!seen.has(key)){seen.add(key);q.push([n,[...path,k]])}
   }
  }
  return null
 }
 return {make,win,next,solve}
})();
