'use strict';
const [hollowGames,expertHollow]=(()=>{
 const names=['Dew','Fern','Sun','Moon'];
 const arr=(n,f)=>Array.from({length:n},(_,i)=>f(i));
 const shuffle=(rng,x)=>{
  const a=x.slice();
  for(let j=a.length-1;j>0;j--){const i=rng(j+1);[a[i],a[j]]=[a[j],a[i]]}
  return a
 };
 const glyphs=[
  '<path d="M12 2C10 6 5 10 5 15a7 7 0 0 0 14 0c0-5-5-9-7-13Z" fill="#57caff"/><path d="M8 16q0 3 3 3M8 13l2-3" stroke="#dafeff" stroke-width="2" stroke-linecap="round" fill="none"/>',
  '<path d="M11 20Q1 20 4 7q6 2 7 8Q7 5 20 2q1 8-6 11 3-2 7-1-1 8-10 8" fill="#66eda4"/><path d="M10 22q2-7 6-14m-5 10-4-5m5 4 5-2" stroke="#106646" stroke-width="1.7" fill="none"/>',
  '<path d="m12 0 2 5 6-2-1 6 5 3-5 2 1 6-6-1-2 5-3-5-6 1 2-6-5-2 5-3-2-6 6 2z" fill="#ffa030"/><circle cx="12" cy="12" r="5.5" fill="#ffe970"/><circle cx="10" cy="10" r="2" fill="#fffabe"/>',
  '<path d="M19 17A10 10 0 0 1 10 2a10 10 0 1 0 9 15Z" fill="#ffa8d5"/><path d="M19 17A10 10 0 0 1 10 2a9 9 0 0 0 9 15" fill="#ffecec"/><circle cx="17" cy="8" r="3" fill="#ffd7ed"/>'
 ];
 const svg=(w,h,body)=>'<svg viewBox="0 0 '+w+' '+h+'" aria-hidden="true" focusable="false">'+body+'</svg>';
 const mark=id=>svg(24,24,glyphs[id]);
 const button=(key,label,body,cls='')=>'<button type="button" class="'+cls+'" data-k="'+key+'" aria-label="'+label+'">'+body+'</button>';
 const totals=(flow,s)=>s.reduce((out,b,i)=>{out[b]+=flow[i];return out},[0,0,0]);
 // Each gate cycles through the three beds. Group the 243 possible
 // assignments by total, as several routings can give the same flow.
 const layouts=arr(243,n=>arr(5,i=>Math.floor(n/3**i)%3));
 function routes(flow,goal){
  return layouts.filter(a=>totals(flow,a).join()===goal.join())
 }
 function sluicePath(c,s){
  let best=null;
  for(const end of c.options){
   const path=[];
   for(let i=0;i<s.length;i++){
    const count=(end[i]+3-s[i])%3;
    for(let j=0;j<count;j++)path.push('g'+i)
   }
   if(!best||path.length<best.length)best=path
  }
  return best
 }
 function renderBeds(c,s){
   const fill=totals(c.flow,s);
   const beds=fill.map((n,i)=>{
    const target=c.goal[i],ok=target===n,over=n>target;
    const levels=arr(5,j=>'<i class="'+(n>j?'hw-wet ':'')+(j===target-1?'hw-line':'')+'"></i>').join('');
    return '<div class="hw-bed '+(ok?'hw-full':over?'hw-spill':'')+'" role="img" aria-label="'+names[i]+', '+n+' of '+target+(over?', too much water':'')+'"><span>'+mark(i)+names[i]+'</span><div class="hw-tank">'+levels+'</div><b>'+n+' / '+target+'</b></div>'
   }).join('');
   return [beds,fill.filter((n,i)=>c.goal[i]===n).length+' / 3 beds watered']
 }
 const wood=svg(30,23,'<path d="M15 1v20M4 9h22" stroke="#76442a" stroke-width="6"/><circle cx="15" cy="10" r="8" fill="#603e31" stroke="#e9a049" stroke-width="3"/><path d="m8 5 14 10m-14 0L22 5" stroke="#f1ad55" stroke-width="2.5"/><circle cx="15" cy="10" r="3" fill="#fff5a4"/>');

 const sluice={
  make(rng){
   const flow=shuffle(rng,[1,1,2,2,3]);
   const goal=shuffle(rng,[[1,3,5],[1,4,4],[2,2,5],[2,3,4]][rng(4)]);
   const options=routes(flow,goal),c={flow,goal,options};
   const starts=layouts.filter(a=>{
    const steps=sluicePath(c,a).length;
    const fill=totals(flow,a);
    return steps>=4&&steps<=7&&fill.every((n,i)=>n>0&&n!==goal[i])
   });
   return {...c,start:starts[rng(starts.length)].slice()}
  },
  next(c,s,k){
   if(typeof k!=='string'||!/^g[0-4]$/.test(k)||sluice.win(c,s))return null;
   return s.map((n,i)=>i===+k[1]?(n+1)%3:n)
  },
  win(c,s){return totals(c.flow,s).join()===c.goal.join()},
  solve:sluicePath,
  render(c,s){
   const [beds,status]=renderBeds(c,s);
   const gates=s.map((id,i)=>{
    const label='Gate '+(i+1)+', '+c.flow[i]+(c.flow[i]===1?' drop to ':' drops to ')+names[id]+'. Switch to '+names[(id+1)%3];
    return button('g'+i,label,'<span>'+c.flow[i]+mark(0)+'</span>'+wood+'<b>'+mark(id)+'</b>','hw-gate')
   }).join('');
   return ['<div class="hw-stage hw-sluice"><div class="hw-beds">'+beds+'</div><div class="hw-gates">'+gates+'</div></div>',status]
  }
 };
 // Wheel i advances gates i and i+1 together. Once a final routing is
 // chosen the left gate determines wheel 0, then gate 1 determines wheel 1,
 // and so on. Three extra turns have no effect, so the least residues give
 // the minimum. The last gate rules out unreachable routings.
 function pairedPath(c,s){
  let best=null;
  for(const end of c.options){
   let prior=0;
   const path=[];
   for(let i=0;i<4;i++){
    prior=(end[i]-s[i]-prior+6)%3;
    for(let j=0;j<prior;j++)path.push('g'+i)
   }
   if((s[4]+prior)%3===end[4]&&(!best||path.length<best.length))best=path
  }
  return best
 }
 const expertSluice={
  make(rng){
   const flow=shuffle(rng,[1,1,2,2,3]);
   const goals=shuffle(rng,[[1,3,5],[1,4,4],[2,2,5],[2,3,4]]).map(g=>shuffle(rng,g));
   // Some symmetric flows have no six-move opening. The last layout
   // always has six or seven valid starts under any bed permutation.
   for(const [f,goal] of [...goals.map(g=>[flow,g]),[[1,1,2,2,3],shuffle(rng,[1,3,5])]]){
    const c={flow:f,goal,options:routes(f,goal)};
    const starts=layouts.filter(s=>totals(f,s).every((n,i)=>n>0&&n!==goal[i])&&pairedPath(c,s)?.length>=6);
    if(starts.length)return {...c,start:starts[rng(starts.length)].slice()}
   }
   throw new Error('No valid paired sluice layout')
  },
  next(c,s,k){
   if(typeof k!=='string'||!/^g[0-3]$/.test(k)||sluice.win(c,s))return null;
   const i=+k[1];
   return s.map((v,j)=>j===i||j===i+1?(v+1)%3:v)
  },
  win:sluice.win,solve:pairedPath,
  render(c,s){
   const [beds,status]=renderBeds(c,s);
   const gates=s.map((id,i)=>{
    const label='Gate '+(i+1)+', '+c.flow[i]+(c.flow[i]===1?' drop to ':' drops to ')+names[id];
    return '<div class="hw-outlet" role="img" aria-label="'+label+'"><span>'+c.flow[i]+mark(0)+'</span><b>'+mark(id)+'</b></div>'
   }).join('');
   const wheels=arr(4,i=>{
    const change=j=>names[s[j]]+' to '+names[(s[j]+1)%3];
    const label='Turn gates '+(i+1)+' and '+(i+2)+'. '+change(i)+', '+change(i+1);
    return button('g'+i,label,wood,'hw-wheel')
   }).join('');
   const links=svg(250,20,arr(4,i=>'<path d="M'+(i*50+30)+' 0l20 15L'+(i*50+70)+' 0m-20 15v5" fill="none" stroke="#f4bd75" stroke-width="3.5" stroke-linejoin="round"/>').join(''));
   return ['<div class="hw-stage hw-pairs"><div class="hw-beds">'+beds+'</div><div class="hw-outlets">'+gates+'</div>'+links+'<div class="hw-wheels">'+wheels+'</div></div>',status]
  }
 };
 // The chime order can be followed without sound. Each clue is a relative
 // move from the last correct strike, with no edge wrapping.
 function makeChimes(rng,minimum){
   const order=shuffle(rng,[0,1,2,3]),length=minimum+rng(3);
   const notes=[rng(4)];
   for(let i=1;i<length;i++){
    const last=notes.at(-1);
    const opts=[0,1,2,3].filter(x=>x!==last&&x!==notes.at(-2)&&Math.abs(last-x)<=2);
    notes.push(opts[rng(opts.length)])
   }
   return {order,notes,start:{step:0,miss:-1}}
 }
 const chimes={
  make:rng=>makeChimes(rng,5),
  next(c,s,k){
   if(typeof k!=='string'||!/^h[0-3]$/.test(k)||chimes.win(c,s))return null;
   const i=+k[1];
   if(i!==c.notes[s.step])return i===s.miss?null:{step:s.step,miss:i};
   return {step:s.step+1,miss:-1}
  },
  win(c,s){return s.step===c.notes.length},
  solve(c,s){return c.notes.slice(s.step).map(i=>'h'+i)},
  render(c,s){
   const steps=c.notes.map((n,j)=>{
    const flip=!!c.moon?.[j],d=(n-c.notes[j-1])*(flip?-1:1),count=Math.abs(d);
    const label=j?(flip?'moonlit, reverse ':'')+count+(d>0?' right':' left'):names[c.order[n]];
    const clue=j?svg(24,24,'<g stroke="currentColor" fill="none" stroke-linecap="round" stroke-linejoin="round" stroke-width="3" transform="translate(12 12) scale('+(d>0?1:-1)+' 1)">'+arr(count,i=>'<path d="M-3 -6 3 0-3 6" transform="translate('+(i*8-(count-1)*4)+' 0)"/>').join('')+'</g>'):mark(c.order[n]);
    return '<span class="'+(flip?'hw-moon ':'')+(j===s.step?'hw-now':j<s.step?'hw-heard':'')+'" role="img" aria-label="Step '+(j+1)+', '+label+(j===s.step?', next':'')+'">'+(flip?mark(3):'')+clue+'</span>'
   }).join('');
   const last=c.notes[s.step-1];
   const bells=c.order.map((id,i)=>{
    const selected=i===last;
    const head=svg(52,138,`
     <path d="M26 0V96" stroke="#a66744" stroke-width="4"/>
     <path d="M26 0V96" stroke="#ffe698" stroke-width="1.5"/>
     <circle cx="26" cy="17" r="5" fill="#fbb659" stroke="#704434" stroke-width="2"/>
     <path fill="currentColor" stroke="#082e30" stroke-width="2" d="M8 57v-18a18 18 0 0 1 36 0v18l5 7v6H3v-6Z"/>
     <path d="M25 22Q10 26 10 40v16h5V40q0-12 10-18ZM4 65h42v2H4Z" fill="#fff9ce" opacity=".7"/>
     <path d="M28 22q10 5 10 18v16h5V40q0-14-15-18ZM3 63h46l-6-7H9Z" fill="#143c49" opacity=".36"/>
     <circle cx="26" cy="43" r="13" fill="#103e40" stroke="#fff2bc" stroke-width="2"/>
     <g transform="translate(16 33) scale(.8333)">${glyphs[id]}</g>
     <path d="M8 57h36M4 64h44M19 72q7 15 14 0" stroke="#663848" stroke-width="2" fill="#ffd169"/>
     <g transform="translate(26 91) rotate(${-12+6*i})"><path d="M-8 0H8v36L0 31l-8 5Z" fill="currentColor" stroke="#093337" stroke-width="2"/><path d="M-6 5H6M-6 24H6" stroke="#104344" stroke-width="2" opacity=".5"/><circle cy="14" r="2.8" fill="#f6fff6"/></g>`);
    return button('h'+i,'Ring '+names[id]+', position '+(i+1)+(selected?', last correct chime':''),head+'<b>'+names[id]+'</b>','hw-bell hw-hue'+id+(selected?' hw-last':'')+(s.miss===i?' hw-miss':''))
   }).join('');
   const status=s.miss>=0?(s.step?'Count from the gold chime.':'Match the first symbol.'):(s.step+' / '+c.notes.length+' chimes rung');
   if(c.moon){
    const cue=!s.step?'Match the first symbol':c.moon[s.step]?'Moon · Reverse the arrow':'Follow the arrow';
    return ['<div class="hw-stage hw-echo hw-night"><div class="hw-notes">'+steps+'</div><div class="hw-bells">'+bells+'</div></div>',s.step===c.notes.length?status:cue+' · '+(s.step+1)+' / '+c.notes.length]
   }
   return ['<div class="hw-stage hw-echo"><div class="hw-notes">'+steps+'</div><div class="hw-bells">'+bells+'</div></div>',status]
  }
 };
 const expertChimes={
  ...chimes,
  make(rng){
   const c=makeChimes(rng,8);
   // Two moonlit passages with at least one ordinary step between them.
   // Generate the legal physical route first and reverse only the markings.
   const a=2+rng(2),b=a+1+rng(2),d=b+2+rng(c.notes.length-b-2);
   const e=Math.min(c.notes.length-1,d+rng(2));
   return {...c,moon:c.notes.map((_,i)=>(i>=a&&i<=b)||(i>=d&&i<=e))}
  }
 };
 return [[sluice,chimes],[expertSluice,expertChimes]]
})();
