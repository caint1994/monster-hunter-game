'use strict';
const tileArt=(()=>{
 const art={
  dew:'<path fill="#127399" d="M9 1h2v3h2v3h2v3h2v6h-2v2h-2v1H7v-1H5v-2H3v-6h2V7h2V4h2z"/><path fill="#5de4ff" d="M9 2h2v3h2v3h2v3h1v4h-2v2H6v-2H4v-4h1V8h2V5h2z"/><path fill="#fff" d="M7 8h2v3H7v3H6v-4h1z"/>',
  fern:'<path fill="#4ab76d" d="M5 17V8h2V6h3V4h3V2h5v8h-2v3h-2v2h-4v2z"/><path fill="#c6fa65" d="M5 14V8h2V6h3V4h3V2h5L7 14z"/><path stroke="#e6ffbc" stroke-width="1.6" d="M2 19 15 5M6 15h6m-2-5V6"/>',
  sun:'<path fill="#ffb83a" d="M9 0h2v3H9zM0 9h3v2H0zM17 9h3v2h-3zM9 17h2v3H9zM3 3h2v2H3zM15 3h2v2h-2zM3 15h2v2H3zM15 15h2v2h-2zM6 5h8v2h2v6h-2v2H6v-2H4V7h2z"/><path fill="#ffed77" d="M7 5h6v2h2v5h-2v1H7v-1H5V7h2z"/><path fill="#fff" d="M7 7h3v2H7z"/>',
  bloom:'<path fill="#fd8da0" d="M7 1h6v5h5v6h-5v5H7v-5H2V6h5z"/><path fill="#ffe4e8" d="M4 3h4v4H4zm8 0h4v4h-4zM4 11h4v4H4zm8 0h4v4h-4z"/><path fill="#ffc64a" d="M7 6h6v6H7z"/>',
  stone:'<path fill="#334d55" d="M1 17v-7h2V6h4V4h6v3h4v4h2v6z"/><path fill="#62817d" d="M2 13v-3h2V7h4V5h4v3h3v3H9v2z"/><path fill="#689957" d="M3 9V6h3V4h4V3h3v2h3v3h-5v2H8V8H6v2H3z"/><path fill="#aec970" d="M5 6h3V4h4v2H9v1H5z"/>',
  hoof:'<path fill="#ffeab2" d="M2 10h1V7h2V5h2V3h2v11H8v2H4v-1H2zm16 0h-1V7h-2V5h-2V3h-2v11h1v2h4v-1h2z"/>',
  amber:'<path fill="#81352d" d="M7 6h6v1h2v2h2v6h-2v2h-2v2H7v-2H5v-2H3V9h2V7h2z"/><path fill="#eb7222" d="M7 7h6v1h2v2h1v4h-2v2h-2v1H8v-1H6v-2H4v-4h1V8h2z"/><path fill="#ffd152" d="M6 8h7v2h1v2h-2v2H7v-1H5v-3h1z"/><path fill="#fff4ae" d="M7 9h3v2H7z"/><path fill="#3a9745" d="M10 4h2V2h5v3h-2v1h-3v2H9V6H6V4H4V2h4v1h2z"/><path fill="#c1f26a" d="M12 3h4v1h-4zM5 2h3v1H5z"/>',
  bud:'<path fill="#73d453" d="M9 12H5v-2H3V5h5v2h2v3h1V6h2V4h5v5h-2v2h-3v1h-2v6H9z"/><path fill="#dbff99" d="M3 5h5v2H3zm10-1h5v2h-5z"/>'
 };
 return id=>'<svg aria-hidden="true" class="tile-art" shape-rendering="crispEdges" viewBox="0 0 20 20">'+art[id]+'</svg>'
})();
function makeTagGame(expert){
 const patterns=expert?splitPatterns:tagPatterns;
 // A red clue means the marked cells cannot possibly fit this line.
 // All feedback comes from the clue alone, without revealing the answer.
 const runs=bits=>bits.split(/0+/).filter(Boolean).map(group=>group.length);
 const bitRow=mask=>mask.toString(2).padStart(5,'0');
 const fits=new Map();
 if(expert)for(let mask=1;mask<32;mask++){
  const key=runs(bitRow(mask)).join(' ');
  if(!fits.has(key))fits.set(key,[]);
  fits.get(key).push(mask)
 }
 const line=(n,col)=>range(5).map(i=>col?n+5*i:n*5+i);
 function make(rng){
  const mask=parseInt(patterns[rng(patterns.length)],36).toString(2).padStart(25,'0');
  const goal=range(25).filter(i=>mask[i]==='1');
  const clues=[false,true].map(col=>range(5).map(n=>expert?runs(line(n,col).map(i=>mask[i]).join('')):line(n,col).filter(i=>goal.includes(i)).length));
  return {clues,goal,start:[]}
 }
 function win(c,s){return s.length===c.goal.length&&c.goal.every(n=>s.includes(n))}
 function next(c,s,k){
  if(!/^t([0-9]|1[0-9]|2[0-4])$/.test(k))return null;
  const n=+k.slice(1);return s.includes(n)?s.filter(i=>i!==n):[...s,n]
 }
 function solve(c,s){
  const clear=s.filter(i=>!c.goal.includes(i));
  const weight=n=>expert?n.reduce((size,v)=>size+v+1,-1):n;
  const priority=i=>Math.max(weight(c.clues[0][Math.floor(i/5)]),weight(c.clues[1][i%5]));
  const add=c.goal.filter(i=>!s.includes(i)).sort((a,b)=>priority(b)-priority(a));
  return [...clear,...add].map(n=>'t'+n)
 }
 function render(c,s){
  let lines=0;
  function clue(n,col){
   const count=c.clues[+col][n],hits=line(n,col).map((v,i)=>s.includes(v)?i:-1).filter(v=>v>=0);
   if(expert){
    const key=count.join(' '),bits=hits.reduce((a,i)=>a|(16>>i),0);
    const ok=runs(bitRow(bits)).join(' ')===key;
    if(ok)lines++;
    const impossible=!fits.get(key).some(mask=>(bits&mask)===bits);
    const state=ok?'fit':impossible?'over':'';
    const label=(col?'Column '+'ABCDE'[n]:'Row '+(n+1))+' needs '+count.join(', gap, ')+(ok?', done':impossible?', check marks':'');
    return '<span role="img" class="tag-count '+(col?'across-top ':'along-side ')+state+'" aria-label="'+label+'">'+count.map(n=>'<b>'+n+'</b>').join(' ')+'</span>'
   }
   const span=hits.length?hits.at(-1)-hits[0]+1:0;
   const ok=hits.length===count&&count===span;
   if(ok)lines++;
   const state=ok?'fit':span>count?'over':'';
   return '<span role="img" class="tag-count '+state+'" aria-label="'+(col?'Column '+'ABCDE'[n]:'Row '+(n+1))+' needs '+count+(count===1?' mark':' joined marks')+(ok?', done':state?', too far apart':'')+'">'+count+'</span>'
  }
  const top='<div class="tag-stamp">'+tileArt('hoof')+'</div>'+range(5).map(x=>clue(x,true)).join('');
  const rows=range(5).map(r=>clue(r,false)+range(5).map(x=>{
   const i=r*5+x,on=s.includes(i);
   return slot('t'+i,on?tileArt('hoof'):'<i></i>','tag-cell'+(on?' stamped':''),spot(i)+(on?' marked, erase':' empty, mark'))
  }).join('')).join('');
  return ['<div class="tag-grid'+(expert?' split-print':'')+'">'+top+rows+'</div>',lines+' / 10 lines match']
 }
 return {make,next,win,solve,render}
}
const tagGame=makeTagGame(false),expertTag=makeTagGame(true);
function makeBridgeGame(expert){
 const names=['Dew','Fern','Sun','Bloom'];
 function make(rng){
  const patterns=expert?seedPatterns:rootPatterns;
  const [start,a,b,c,d,...rocks]=Array.from(patterns[rng(patterns.length)],x=>parseInt(x,36));
  const board={start:[start],goals:[a,b,c,d],rocks};
  if(expert)board.seeds=rocks.splice(0,2);
  return board
 }
 const gathered=(c,s)=>!expert||c.seeds.every(n=>s.includes(n));
 function win(c,s){return s.at(-1)===c.goals[3]&&gathered(c,s)}
 function choices(c,s){
  if(win(c,s))return [];
  const last=s.at(-1),goal=c.goals.find(i=>!s.includes(i));
  return [last-5,last+1,last+5,last-1].filter(i=>i>=0&&i<25&&Math.abs(i%5-last%5)<=1&&
   !s.includes(i)&&!c.rocks.includes(i)&&(!c.goals.includes(i)||i===goal)&&(i!==c.goals[3]||gathered(c,s)))
 }
 function next(c,s,k){
  const n=+k.slice(1);return k==='v'+n&&choices(c,s).includes(n)?[...s,n]:null
 }
 function solve(c,s){
  const q=[s];
  for(const p of q){
   if(win(c,p))return p.slice(s.length).map(n=>'v'+n);
   for(const n of choices(c,p))q.push([...p,n])
  }
  return null
 }
 function render(c,s){
  const options=choices(c,s),goal=c.goals.findIndex(n=>!s.includes(n));
  const needsSeeds=goal===3&&!gathered(c,s);
  const points=s.map(i=>((i%5)*20+10)+','+(Math.floor(i/5)*20+10)).join(' ');
  const branch='<svg viewBox="0 0 100 100" class="growing" aria-hidden="true"><polyline points="'+points+'" stroke="#133d33" stroke-width="7"/><polyline points="'+points+'" stroke="#adde57" stroke-width="4"/></svg>';
  const tiles=range(25).map(i=>{
   const j=c.goals.indexOf(i),tip=i===s.at(-1),rock=c.rocks.includes(i),open=options.includes(i);
   const seed=expert&&c.seeds.includes(i)&&!s.includes(i);
   const label=seed?'Amber seed':j>=0?names[j]:rock?'Rock':tip?'Vine tip':s.includes(i)?'Vine':'Grass';
   const img=seed?'amber':j>=0?names[j].toLowerCase():rock?'stone':tip?'bud':'';
   const target=needsSeeds?seed:j===goal&&goal>=0;
   const cls='root-cell'+(open?' open':'')+(s.includes(i)?' grown':'')+(tip?' tip':'')+(target?' goal':'')+(seed?' amber':'');
   return slot('v'+i,img?tileArt(img):open?'<i></i>':'',cls,spot(i)+' '+label,!open)
  }).join('');
  const collected=expert?c.seeds.filter(x=>s.includes(x)).length:0;
  const guide=needsSeeds?(collected?'One seed left before Bloom':'Find both seeds before Bloom'):
   'Next · '+names[goal]+(expert?' · '+collected+'/2 seeds':'  ('+(goal+1)+' of 4)');
  const note=goal===-1?'The bridge has grown!':!options.length?'Dead end. Use Undo.':guide;
  return ['<div class="root-grid">'+branch+tiles+'</div>',note]
 }
 return {make,next,win,solve,render}
}
const bridgeGame=makeBridgeGame(false),expertBridge=makeBridgeGame(true);
