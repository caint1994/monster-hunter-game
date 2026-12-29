'use strict';
const metres=n=>n+(n===1?' metre':' metres');
const straitInputs=[
 ['port','ease','starboard'],
 ['left','up','down','right'],
 range(16).map(i=>'buoy'+i)
];

// The chain and wake both keep a history. A wrong turn can be unwound
// one step at a time, so a shortest hint may start by going backwards.
function straitSearch(keys,next,win){
 return (c,start)=>{
  const seen=new Set([start]),queue=[[start,[]]];
  for(const [s,path] of queue){
   if(win(c,s))return path;
   for(const k of keys){
    const v=next(c,s,k);
    if(v===null||seen.has(v))continue;
    seen.add(v);queue.push([v,[...path,k]])
   }
  }
  return null
 }
}
const straitSea='<circle cx="262" cy="42" r="39" fill="#ffd17b27"/><circle cx="262" cy="42" r="24" fill="#ffdf88"/>'+
 '<path d="M0 107L32 95L60 105L106 78L142 104L199 94L221 100L267 81L320 92V150H0Z" fill="#285172"/>'+
 '<path d="M0 119Q34 111 65 119T130 119T195 119T260 119T325 119V160H0Z" fill="#126282" stroke="#6cd6dd" stroke-width="2"/>'+
 '<path d="M5 142h24m12-15h45m19 17h21m40-16h41m-18 18h32m65-9h27" stroke="#75ded6" stroke-width="3" stroke-linecap="round"/>'+
 '<path d="M239 124h40m-31 7h34m-45 7h32m-19 6h15" stroke="#ffdf88" stroke-width="3"/>';
function straitCrane(expert){
 const keys=straitInputs[0],n=expert?11:8;
 // The leading dot marks the unloaded crane. L and R record each pull.
 function span(c,s){
  let a=0,b=n,h=0;
  for(let i=1;i<s.length;i++)h+=c.links[s[i]==='L'?a++:--b];
  return {a,b,h}
 }
 function next(c,s,k){
  if(k==='ease')return s.length>1?s.slice(0,-1):null;
  if(k!=='port'&&k!=='starboard')return null;
  const {a,b,h}=span(c,s),left=k==='port';
  return a<b&&h+c.links[left?a:b-1]<=c.goal?s+(left?'L':'R'):null
 }
 const win=(c,s)=>span(c,s).h===c.goal;
 const solve=straitSearch(keys,next,win);
 function make(r){
  const links=range(n).map(()=>1+r(expert?6:4)),start='.';
  // Enumerate possible splits, retaining the cheapest pull count for
  // each total. Never require a full chain or accept a trivial lift.
  const costs=new Map();
  for(let size=1;size<n;size++)for(let left=0;left<=size;left++){
   const h=span({links},start+'L'.repeat(left)+'R'.repeat(size-left)).h;
   if(!costs.has(h))costs.set(h,size)
  }
  const choices=Array.from(costs).filter(([,cost])=>cost>=(expert?6:4));
  return {start,links,goal:choices[r(choices.length)][0]}
 }
 function render(c,s){
  const {a,b,h}=span(c,s),y=93-67*h/c.goal;
  const chain=c.links.map((v,i)=>{
   const used=i<a||i>=b;
   return '<span class="'+(used?'spent':i===a||i===b-1?'end':'')+'">'+(used?'·':v)+'</span>'
  }).join('');
  const art='<svg class="bs-scene" viewBox="0 0 320 154" aria-hidden="true">'+straitSea+
   '<path d="M29 154V12H188M39 92L138 16" fill="none" stroke="#1a2541" stroke-width="22"/>'+
   '<path d="M29 154V12H188M39 92L138 16" fill="none" stroke="#ef9142" stroke-width="15"/>'+
   '<path d="M29 154V12H188" fill="none" stroke="#ffdc82" stroke-width="12" stroke-dasharray="11 11"/>'+
   '<path d="M190 10V'+(y+5)+'" stroke="#f6cf91" stroke-width="4"/>'+
   '<circle cx="190" cy="12" r="10" fill="#16374c" stroke="#ffdb93" stroke-width="4"/>'+
   '<path d="M71 50H226" stroke="#ffe783" stroke-width="3" stroke-dasharray="6 4"/>'+
   '<g transform="translate(190 '+y+')"><path d="M-13 0H13L8 10Q38 49 0 49Q-38 49-8 10Z" fill="#ec4f4f" stroke="#4b2031" stroke-width="3"/>'+
   '<path d="M-10 10H10" stroke="#ffdc84" stroke-width="5" stroke-linecap="round"/>'+
   '<rect x="-12" y="22" width="24" height="16" fill="#fff2cb" rx="2"/><path d="M-12 22L0 31L12 22" fill="none" stroke="#bd4539" stroke-width="2"/></g>'+
   '<path d="M96 62V150" stroke="#f5dcad" stroke-width="5"/><path d="M96 62V150" stroke="#dc5954" stroke-dasharray="10 10" stroke-width="5"/>'+
   '<rect x="61" y="34" width="70" height="32" rx="8" fill="#0f273f" stroke="#ffdf86" stroke-width="2"/>'+
   '<text x="96" y="57" text-anchor="middle" font-size="21" fill="#ffe797" font-weight="900">'+c.goal+' m</text></svg>';
  const moves=keys.map((k,i)=>slot(k,['L +'+c.links[a],'Ease','R +'+c.links[b-1]][i],'bs-key',
   ['Pull left '+metres(c.links[a]),'Release last link','Pull right '+metres(c.links[b-1])][i],next(c,s,k)===null)).join('');
  return ['<div class="bs-panel">'+art+'<div class="bs-chain" role="img" aria-label="Remaining links from left to right, '+c.links.slice(a,b).join(', ')+' ">'+chain+'</div><div class="bs-controls">'+moves+'</div></div>',
   'Lifted '+h+' / '+c.goal+' m · '+(c.goal-h)+' m to go']
 }
 return {make,next,solve,win,render,
  task:'Pull links from either end to lift the mailbag exactly to the gold line. Ease releases the last link.',
  tip:'Count in from the left. Can you make the missing metres with links from the right? Ease one link and try another split.'}
}
function straitMast(expert){
 const keys=straitInputs[1],high=expert?6:4,up=expert?2:1,goal=high+'0'+high;
 function step(s,k){
  const [l,m,r]=s;
  if(k==='left')return l===m?null:m+l+r;
  if(k==='right')return r===m?null:l+r+m;
  if(k!=='up'&&k!=='down')return null;
  const height=Number(m)+(k==='up'?up:-1);
  return height<0||height>high?null:l+height+r
 }
 const {starts,paths}=lotusPaths({origin:goal,goal,keys,step,min:expert?6:3,max:expert?16:10});
 function render(c,s){
  const flags=Array.from(s,(h,i)=>{
   const x=30+105*i,level=v=>22+(high-v)*96/high,ok=h===goal[i];
   return '<g transform="translate('+x+' 0)"><path d="M0 144V12" stroke="#26213b" stroke-width="10"/><path d="M0 144V12" stroke="#ffe1af" stroke-width="5"/>'+
    '<circle cy="10" r="6" fill="#ffbd50" stroke="#7a4d37" stroke-width="2"/>'+
    range(high+1).map(v=>'<path d="M-9 '+level(v)+'H0" stroke="#ffdfb1" stroke-width="3"/>').join('')+
    '<rect x="3" y="'+(level(goal[i])-15)+'" width="58" height="33" rx="5" fill="#ffe58d2e" stroke="#ffea92" stroke-dasharray="6 4" stroke-width="3"/>'+
    '<g transform="translate(3 '+(level(h)-13)+')"><path d="M0 0H55L44 14L55 28H0Z" fill="'+(ok?'#36e3c3':'#f95552')+'" stroke="#fff4db" stroke-width="2"/>'+
    '<path d="M6 1H12V27H6Z" fill="#fff2d4"/><text x="28" y="22" text-anchor="middle" font-size="22" font-weight="900" fill="'+(ok?'#10314c':'#fff')+'" stroke="#491f38" stroke-width="2" paint-order="stroke">'+h+'</text></g></g>'
  }).join('');
  const controls=keys.map((k,i)=>slot(k,['Swap<br>↔','Up<br>+'+up,'Down<br>−1','Swap<br>↔'][i],'bs-key',
   ['Swap left and middle heights','Raise middle '+up,'Lower middle one','Swap right and middle heights'][i],step(s,k)===null)).join('');
  const art='<svg class="bs-scene" viewBox="0 0 320 154" role="img" aria-label="Flag heights '+s.split('').join(', ')+'. Target '+goal.split('').join(', ')+'">'+straitSea+
   '<path d="M0 148H320" stroke="#8f5042" stroke-width="14"/><path d="M0 142H320" stroke="#fba667" stroke-width="4"/>'+flags+'</svg>';
  return ['<div class="bs-panel">'+art+'<div class="bs-controls">'+controls+'</div></div>',
   'Two peaks, one valley · '+goal.split('').join(' / ')]
 }
 return {make:r=>({start:starts[r(starts.length)]}),next:(c,s,k)=>step(s,k),
  solve:(c,s)=>paths.get(s).slice(),win:(c,s)=>s===goal,render,
  task:'Only the middle flag moves up or down. Swap heights to fly both sides high and the middle low.',
  tip:expert?'At 5, drop to 4 before hoisting to 6. Swap a high flag out to each side before lowering the middle.':'Raise the middle to 4 and swap it to one side. Repeat for the other side, then lower the middle.'}
}
function straitBuoys(expert){
 const n=expert?16:12,keys=straitInputs[2].slice(0,n),ids='abcdefghijklmnop'.slice(0,n);
 const near=range(n).map(i=>range(n).filter(j=>Math.abs(i%4-j%4)+Math.abs((i>>2)-(j>>2))===1));
 const win=(c,s)=>s.length===c.count;
 function next(c,s,key){
  const dest=keys.indexOf(key),at=ids.indexOf(s.slice(-1));
  if(dest<0||!(c.labels[dest]%2)||!near[at].includes(dest))return null;
  const mark=ids[dest];
  if(s[s.length-2]===mark)return s.slice(0,-1);
  return s.includes(mark)?null:s+mark
 }
 const solve=straitSearch(keys,next,win);
 function make(r){
  // Grow a complete wake before placing hazards. Shuffle the odd
  // numbers independently so their order never gives away the course.
  const count=(expert?11:7)+r(3),dock=r(n);
  function grow(path,at){
   if(path.length===count)return near[dock].filter(i=>path.includes(ids[i])).length>1?path:null;
   const options=near[at].filter(j=>!path.includes(ids[j]));
   while(options.length){
    const j=options.splice(r(options.length),1)[0],route=grow(path+ids[j],j);
    if(route)return route
   }
  }
  const route=grow(ids[dock],dock);
  const odds=range(count).map(i=>2*i+1),evens=range(n-count).map(i=>2*i+2);
  const labels=Array.from(ids,id=>{
   const bag=route.includes(id)?odds:evens;
   return bag.splice(r(bag.length),1)[0]
  });
  return {start:ids[dock],labels,count}
 }
 function render(c,s){
  const cells=c.labels.map((v,i)=>{
   const idx=s.indexOf(ids[i]),boat=idx===s.length-1,odd=v%2,can=next(c,s,keys[i])!==null;
   const prev=idx>=0&&idx===s.length-2;
   const name=boat?'Boat':prev?'Sail back':idx>=0?'Visited':odd?'Safe buoy':'Shoal';
   const colour=idx>=0?'#7bf9dc':odd?'#ffda71':'#f07b7b';
   const marker=boat?'<path d="M6 27H50L43 39H15Z" fill="#f6554d" stroke="#fff9dd" stroke-width="2"/><path d="M12 34H46" stroke="#ffdb8c" stroke-width="4"/>'+
    '<path d="M28 27V3L9 23H25M31 7L46 24H31Z" fill="#fff4d9" stroke="#fff4d9" stroke-width="2"/>':
    '<path d="M13 37L18 12H38L43 37Z" fill="#102442" stroke="'+colour+'" stroke-width="2"/>'+
    '<rect x="9" y="34" width="38" height="6" rx="3" fill="'+colour+'"/><circle cx="28" cy="7" r="4" fill="'+colour+'"/>'+
    '<text x="28" y="30" text-anchor="middle" font-size="19" font-weight="900" fill="'+colour+'">'+(prev?'↶':idx>=0?'✓':v)+'</text>';
   return slot(keys[i],'<svg viewBox="0 0 56 46" aria-hidden="true"><ellipse cx="28" cy="39" rx="23" ry="5" fill="#0a2a47" stroke="#73b5cd"/>'+marker+'</svg>',
    'bs-buoy'+(odd?'':' reef')+(boat?' here':''),spot(i,4)+', '+name+' '+v,!can)
  }).join('');
  const points=Array.from(s,id=>{const i=ids.indexOf(id);return (i%4+.5)+','+((i>>2)+.5)}).join(' ');
  const wake='<svg class="bs-wake" viewBox="0 0 4 '+(n/4)+'" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="#7bf9dc" stroke-width=".085" points="'+points+'"/></svg>';
  return ['<div class="bs-panel bs-course"><div>'+wake+cells+'</div></div>',
   s.length+' / '+c.count+' odd buoys · '+(s.length>1?'↶ sails back':'No diagonals')]
 }
 return {make,solve,win,next,render,
  task:'Sail to every odd buoy once, in any order. Tap a neighbour to sail or ↶ to retrace your wake.',
  tip:'Even numbers hide shoals. Save a buoy with only one way in for your last stop.'}
}
const straitGames=[straitCrane(false),straitMast(false),straitBuoys(false)];
const expertStraitGames=[straitCrane(true),straitMast(true),straitBuoys(true)];
