'use strict';
const lensGame=(()=>{
 const inside=(x,y)=>x>=0&&x<5&&y>=0&&y<5;
 const index=([x,y])=>5*y+x;
 const flip=m=>m==='/'?'\\':'/';
 const inward=n=>n<0?1:n>4?-1:0;
 function beam(c,s){
  let [x,y]=c.entry,dx=inward(x),dy=inward(y);
  const ray=[[x,y]];
  // A mirror is reversible. A beam arriving from outside can cross its own
  // path but cannot enter a closed loop (each directed step has one source).
  while(true){
   x+=dx;y+=dy;
   ray.push([x,y]);
   if(!inside(x,y))return ray;
   const i=c.mirrors.indexOf(y*5+x);
   if(i!==-1){
    const sign=s[i]==='/'?-1:1;
    [dx,dy]=[dy*sign,dx*sign]
   }
  }
 }
 function next(c,s,k){
  const i=c.mirrors.findIndex(m=>'c'+m===k);
  if(i===-1)return null;
  const out=s.slice();out[i]=flip(s[i]);
  return out
 }
 function win(c,s){
  const path=beam(c,s),end=path.at(-1);
  if(end[0]!==c.exit[0]||end[1]!==c.exit[1])return false;
  // Outside coordinates can alias a board index, e.g. (-1, 2) and (4, 1).
  const lit=path.slice(1,-1).map(index);
  return c.gems.every(i=>lit.includes(i))
 }
 // At most 128 configurations. Keep only designs with a single answer, so
 // the shortest solution from any position is exactly the differing mirrors.
 function answer(c){
  let found=null;
  for(let mask=0;mask<1<<c.mirrors.length;mask++){
   const s=c.mirrors.map((_,i)=>mask>>i&1?'/':'\\');
   if(win(c,s)){
    if(found)return null;
    found=s
   }
  }
  return found
 }
 const answers=new WeakMap();
 function solve(c,s){
  if(!answers.has(c))answers.set(c,answer(c));
  const goal=answers.get(c);
  if(!goal)return null;
  // Guide from the light source so each adjustment extends the correct path.
  return beam(c,goal).slice(1,-1).map(index).filter(cell=>{
   const i=c.mirrors.indexOf(cell);
   return i>=0&&goal[i]!==s[i]
  }).map(cell=>'c'+cell)
 }
 function make(rng){
  const turns=5+rng(3),crystals=2+rng(2),wrong=3+rng(3);
  const off=rng(5),entry=[[-1,off],[off,-1],[5,off],[off,5]][rng(4)];
  const path=[],bends=[];
  function pick(a){return a[rng(a.length)]}
  function shuffle(a){
   for(let i=a.length-1;i>0;i--){
    const j=rng(i+1);
    [a[i],a[j]]=[a[j],a[i]]
   }
   return a
  }
  function finish(exit){
   if(bends.length!==turns||path.length<12||bends.at(-1)===path.length-1)return;
   const spans=[];
   for(let i=1;i<turns;i++){
    const span=path.slice(bends[i-1]+1,bends[i]);
    if(span.length)spans.push(span)
   }
   if(spans.length<3)return;
   // Put crystals between bends, never in the trivially lit first stretch.
   const gems=[pick(spans[0]),pick(spans.at(-1))];
   if(crystals===3)gems.push(pick(pick(spans.slice(1,-1))));
   const mirrors=bends.map(pos=>path[pos]).sort((a,b)=>a-b);
   const c={mirrors,gems:gems.sort((a,b)=>a-b),entry,exit};
   const goal=answer(c);
   if(!goal)return;
   answers.set(c,goal);
   const change=shuffle(mirrors.slice()).slice(0,wrong);
   c.start=goal.map((m,i)=>change.includes(mirrors[i])?flip(m):m);
   return c
  }
  // Trace a clear solution before placing the mirrors. No repeated cells,
  // no mirror on either endpoint and no clumps of three consecutive turns.
  function trace(x,y,dx,dy,seen){
   if(!inside(x,y))return finish([x,y]);
   const i=y*5+x,bit=1<<i;
   if(seen&bit)return;
   const pos=path.length;
   path.push(i);
   const turn=pos>0&&bends.length<turns&&(bends.length<2||pos-bends.at(-2)>2);
   let result;
   for(const way of turn?shuffle([0,1,-1]):[0]){
    const u=way?way*dy:dx,v=way?way*dx:dy;
    if(way)bends.push(pos);
    result=trace(x+u,y+v,u,v,seen|bit);
    if(way)bends.pop();
    if(result)break
   }
   path.pop();
   return result
  }
  const [x,y]=entry,dx=inward(x),dy=inward(y);
  return trace(x+dx,y+dy,dx,dy,0)
 }
 return {make,next,win,solve,beam}
})();
