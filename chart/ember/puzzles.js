'use strict';
function randomSource(seed) {
 let a=seed>>>0;
 return n=>{
  a=(a+0x6d2b79f5)>>>0;
  let v=Math.imul(a^(a>>>15),1|a);
  v^=v+Math.imul(v^(v>>>7),61|v);
  return Math.floor((((v^(v>>>14))>>>0)/4294967296)*n)
 }
}
function shuffled(rng,items){
 const a=items.slice();
 for(let i=a.length-1;i>0;i--){let j=rng(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function arrayGame(keys,transition,win){
 function next(c,s,k){
  if(!keys.includes(k))return null;
  const v=transition(c,s,keys.indexOf(k));
  return v.join()===s.join()?null:v
 }
 function solve(c,s){
  const q=[[s,[]]],seen=new Set([s.join()]);
  for(const [v,path] of q){
   if(win(c,v))return path;
   for(const k of keys){
    const w=next(c,v,k);
    if(!w||seen.has(w.join()))continue;
    seen.add(w.join());q.push([w,[...path,k]])
   }
  }
  return null
 }
 return {next,win,solve}
}
const switchGame=(()=>{
 const engine=arrayGame(['q0','q1','q2','q3'],(_,s,i)=>{
  const a=[0,1,3,4][i],r=s.slice();
  [r[a],r[a+1],r[a+4],r[a+3]]=[s[a+3],s[a],s[a+1],s[a+4]];
  return r
 },(c,s)=>s.every((n,i)=>n===c.colours[Math.floor(i/3)]));
 // Work backwards by quarter turns so the starting lights are always repairable.
 function make(rng){
  const colours=shuffled(rng,[0,1,2]),target=3+rng(2);
  for(let attempt=0;attempt<80;attempt++){
   let start=colours.flatMap(x=>[x,x,x]),prev=-1;
   for(let j=0;j<target;j++){
    let n=rng(4);if(n===prev)n=(n+1+rng(3))%4;
    for(let t=0;t<3;t++)start=engine.next({},start,'q'+n);
    prev=n
   }
   const c={start,colours};
   if(engine.solve(c,start).length===target)return c
  }
  return {start:[0,0,2,2,0,1,2,1,1],colours:[2,0,1]}
 }
 return {...engine,make}
})();
const dialGame=(()=>{
 const engine=arrayGame(['p0','p1','p2'],(c,s,i)=>s.map((t,j)=>(t+(c.pairs[i].includes(j)?1:0))%4),
  (_,s)=>s.every(t=>t===0));
 const pairs=[[0,1],[1,2],[0,2]],all=[];
 for(let n=1;n<64;n++){
  const start=[n%4,n>>2&3,n>>4],p=engine.solve({pairs},start);
  if(p&&p.length>=3&&p.length<=5)all.push(start)
 }
 return {...engine,make:rng=>({pairs,start:all[rng(all.length)].slice()})}
})();
const cartGame=(()=>{
 const weight=(c,i)=>c.carts[i].reduce((n,g)=>n+c.mass[g],0);
 function make(rng){
  const mass=shuffled(rng,[1,2,3]),groups=new Map();
  for(let a=0;a<3;a++)for(let b=a;b<3;b++)for(let d=b;d<=3;d++){
   const v=d===3?[a,b]:[a,b,d],w=weight({mass,carts:[v]},0);
   if(!groups.has(w))groups.set(w,[]);
   groups.get(w).push(v)
  }
  const carts=shuffled(rng,[...groups.keys()]).slice(0,4).map(w=>{
   const o=groups.get(w);return shuffled(rng,o[rng(o.length)])
  });
  if(carts.every((_,i)=>!i||weight({mass,carts},i)>weight({mass,carts},i-1)))carts.reverse();
  return {mass,carts,start:{locked:[],miss:-1}}
 }
 function solve(c,s){
  return [0,1,2,3].filter(i=>!s.locked.includes(i)).sort((a,b)=>weight(c,a)-weight(c,b)).map(i=>'w'+i)
 }
 function next(c,s,k){
  if(!/^w[0-3]$/.test(k)||s.locked.includes(+k[1]))return null;
  const i=+k[1];
  if(solve(c,s)[0]!==k)return s.miss===i?null:{locked:s.locked,miss:i};
  return {locked:[...s.locked,i],miss:-1}
 }
 return {make,next,solve,weight,win:(c,s)=>s.locked.length===4}
})();
const tankGame=(()=>{
 const engine=arrayGame(['f0','f1','e0','e1','t0','t1'],({size:[A,B]},[a,b],i)=>{
  const ab=Math.min(a,B-b),ba=Math.min(b,A-a);
  return [[A,b],[a,B],[0,b],[a,0],[a-ab,b+ab],[a+ba,b-ba]][i]
 },(_,s)=>s[0]===4);
 const choices=[];
 for(let A=5;A<=10;A++)for(let B=2;B<A;B++){
  const c={size:[A,B],start:[0,0]},path=engine.solve(c,c.start);
  if(path&&path.length>=4&&path.length<=9)choices.push(c)
 }
 return {...engine,make:rng=>choices[rng(choices.length)]}
})();
const games=[switchGame,trailGame,dialGame,railGame,cartGame,lensGame,tankGame];
function createBoard(id,seed){
 const g=games[id],c=g.make(randomSource(seed)),target=g.solve(c,c.start)?.length;
 if(!target)throw Error('No solution for '+id);
 return {c,target}
}
function playTo(id,c,keys){
 const game=games[id];
 let s=c.start;
 for(const k of keys){
  if(game.win(c,s)||typeof k!=='string')return null;
  s=game.next(c,s,k);if(!s)return null
 }
 return s
}
