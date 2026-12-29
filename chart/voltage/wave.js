'use strict';
// A phase dial has ten discrete positions. Reverse-search the full phase
// space once so every target and every hint uses the shortest possible path.
const [waveGame,expertWave]=[false,true].map(linked=>{
 const rows=[0,1,2],keys=rows.flatMap(i=>['n'+i,'p'+i]);
 const change=(s,k,sign=1)=>{
   if(!keys.includes(k))return null;
   const i=+k[1],j=(i+1)%3,p=k[0]==='p',out=s.slice();
   out[i]=(s[i]+10+sign*(p?3:1))%10;
   if(linked&&p)out[j]=(s[j]+10+sign)%10;
   return out
 };
 const zero=[0,0,0],code=s=>s[0]*100+s[1]*10+s[2];
 const path=[[]],q=[zero],possible=[];
 for(let a=0;a<q.length;a++){
  const cur=q[a],rest=path[code(cur)];
  if(rest.length>=(linked?7:5)&&cur.every(n=>n!==0))possible.push(cur);
  for(const k of keys){
    const prev=change(cur,k,-1),at=code(prev);
    if(!path[at]){path[at]=[k,...rest];q.push(prev)}
  }
 }
 const make=rng=>{
  const delta=possible[rng(possible.length)],goal=rows.map(()=>rng(10));
  return {goal,start:goal.map((n,i)=>(n+delta[i])%10)}
 };
 const solve=(c,s)=>path[code(s.map((n,i)=>(n+10-c.goal[i])%10))].slice();
 const win=(c,s)=>s.every((v,i)=>v===c.goal[i]);
 const graph=(n,t,i)=>{
  const track=v=>range(101).map(j=>{
   const p=(j/10-v)*Math.PI/5;
   const wave=[Math.cos(p),.73*Math.cos(p)+.27*Math.cos(3*p),.62*Math.cos(p)+.38*Math.cos(2*p)][i];
   return (j?'L':'M')+(10+j*1.8).toFixed(1)+' '+(34-22*wave).toFixed(1)
  }).join('');
  return '<svg viewBox="0 0 200 68" preserveAspectRatio="none" fill="none" aria-hidden="true">'+
   '<path d="M4 12H196M4 34H196M4 56H196" stroke="#3a4f6c"/>'+
   range(11).map(j=>'<path d="M'+(10+j*18)+' 3v62" stroke="#354667" stroke-dasharray="3 4"/>').join('')+
   '<path d="'+track(t)+'" stroke="#ffd27a" stroke-width="3.5" stroke-dasharray="6 3"/>'+
   '<path d="'+track(n)+'" stroke="#56e3ff" stroke-width="3.5"/>'+
   '<circle cx="'+(10+18*t)+'" cy="12" r="7" stroke="#ffcd63" stroke-width="3"/>'+
   '<circle cx="'+(10+18*n)+'" cy="12" r="4.5" fill="#baffff"/></svg>'
 };
 function render(c,s){
  const synced=s.filter((n,i)=>n===c.goal[i]).length;
  const channel=i=>'ABC'[i];
  return ['<div class="scope">'+rows.map(i=>{
   const n=s[i],t=c.goal[i],name=channel(i),peer=channel((i+1)%3);
   return '<div class="scopeRow'+(n===t?' synced':'')+'">'+
    '<div class="scopeScreen"><div><b>'+name+'</b><span>Now '+n+'</span><strong>Goal '+t+'</strong></div>'+graph(n,t,i)+'</div>'+
    slot('n'+i,'+1','scopeKey',name+' plus 1')+
    slot('p'+i,'+3'+(linked?'<small>'+peer+' +1</small>':''),'scopeKey boost',name+' plus 3'+(linked?' and '+peer+' plus 1':''))+
    '</div>'
  }).join('')+'</div>',synced+' of 3 waves in sync · 9 wraps to 0']
 }
 return {make,next:(_,s,k)=>change(s,k),win,solve,render,
  task:linked?'Match each wave to gold. +3 also adds 1 to the next wave, wrapping from C to A.':'Match each blue wave to gold. Advance the signal by 1 or 3 ticks per tap.',
  tip:linked?'Plan the +3 taps first. Each one nudges a second wave, even if that wave is already in sync.':'Count forward from Now to Goal. Treat 0 as the tick after 9. Use +3 for every full group of three.'}
});
