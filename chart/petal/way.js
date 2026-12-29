'use strict';
const wayInputs=[
 ['wind','unwind','pin0','pin1','pin2'],
 ['left','top','base','right','back'],
 ['sun','both','moon','back']
];
const waySvg=(w,h,art,label)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'">'+art+'</svg>';
const wayText=(x,y,size,v,ink='#fff6cf')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-weight="900" font-size="'+size+'" fill="'+ink+'">'+v+'</text>';
const wayLily=[-60,-30,0,30,60].map(a=>'<path transform="rotate('+a+' 0 6)" d="M0 7Q-11-2 0-15Q11-2 0 7Z" fill="#ff8cb5" stroke="#ffe7d4" stroke-width="1.3"/>').join('')+'<ellipse cy="5" rx="7" ry="4" fill="#ffe17b"/>';

function wayKoi(expert){
 const keys=wayInputs[0],n=expert?7:5;
 // The units, tens and hundreds hold the wheel readings. Higher
 // bits store which wheels the keepers have pinned to the frame.
 const digit=(s,i)=>Math.floor(s/10**i)%10,hold=(s,i)=>Math.floor(s/1000)&1<<i;
 const win=(c,s)=>s%1000===0;
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  if(i>=2)return (Math.floor(s/1000)^(1<<(i-2)))*1000+s%1000;
  let v=s;
  for(let j=0;j<3;j++)if(!hold(s,j)){
   const d=digit(s,j);
   v+=((d+(i?n-1:1))%n-d)*10**j
  }
  return v===s?null:v
 }
 // A zero on every wheel is enough, regardless of which pins are set.
 // Search backwards from the eight open positions using inverse moves.
 const queue=range(8).map(i=>1000*i),paths=new Map(queue.map(v=>[v,[]])),starts=[];
 for(const s of queue){
  const path=paths.get(s);
  if(path.length>=(expert?5:3)&&path.length<=(expert?16:10)&&s<7000)starts.push(s);
  keys.forEach((k,i)=>{
   const v=next(null,s,k);
   if(v===null||paths.has(v))return;
   paths.set(v,[keys[i<2?1-i:i],...path]);queue.push(v)
  })
 }
 function render(c,s){
  const gates=range(3).map(i=>{
   const d=digit(s,i),pin=hold(s,i),y=d?31:5;
   const koi=i===1?'#71e0de':'#ff8368';
   const art='<path d="M6 0V98M94 0V98" stroke="#9675ab" stroke-width="8"/>'+
    '<path d="M6 0V98M94 0V98" stroke="#ffce90" stroke-width="2" stroke-dasharray="9 5"/>'+
    (d?'':'<path d="M18 35H82V106H18Z" fill="#60e1e378"/><path d="M26 40V85M50 38V106M73 44V78" stroke="#aaf8ff" stroke-width="4"/>')+
    '<g transform="translate(50 '+y+')"><rect x="-39" width="78" height="52" fill="#a64f50" stroke="#ffc181" stroke-width="3" rx="5"/>'+
    '<path d="M-38 17H38M-38 34H38" stroke="#6d3251" stroke-width="4"/>'+
    '<circle cy="26" r="25" fill="'+(pin?'#5c385a':'#141e43')+'" stroke="'+(d?'#ffd572':'#7bffcf')+'" stroke-width="4"/>'+
    range(n).map(j=>'<circle transform="rotate('+(360*(j-d)/n)+' 0 26)" cy="6" r="3" fill="'+(j?'#9186ae':'#95ffe0')+'"/>').join('')+
    wayText(0,35,26,d,d?'#fff3c3':'#8fffd4')+'</g>'+
    '<g transform="translate(51 '+(d?114:87)+') rotate('+(i===1?-13:12)+')"><ellipse cy="8" rx="34" ry="10" fill="#130f363d"/>'+
    '<path d="M-13 0L-37-12L-32 0L-37 12ZM-7-8L-14-20L8-8V8L-14 20L-7 8" fill="'+koi+'"/>'+
    '<path d="M-24 0Q-4-18 19-10Q34 0 19 10Q-4 18-24 0Z" fill="#fff3cc" stroke="#382c50" stroke-width="2"/>'+
    '<ellipse cx="10" cy="-2" rx="7" ry="9" fill="'+koi+'"/><circle cx="-9" cy="2" r="6" fill="'+koi+'"/>'+
    '<circle cx="20" cy="-4" r="2.6" fill="#181632"/><circle cx="20" cy="4" r="2.6" fill="#181632"/></g>';
   const desc='Gate '+(i+1)+', '+d+(d?' closed':' open')+(pin?', pinned':', free');
   return '<div>'+waySvg(100,140,art,desc)+slot(keys[i+2],pin?'Unpin':'Pin','mw-key'+(pin?' fixed':''),(pin?'Unpin ':'Pin ')+desc)+'</div>'
  }).join('');
  const turn=keys.slice(0,2).map((k,i)=>slot(k,i?'Unwind −1':'Wind +1','mw-key','',next(c,s,k)===null)).join('');
  return ['<div class="mw-panel mw-lock">'+gates+'<div class="mw-keys">'+turn+'</div></div>',
   'Wheels 0–'+(n-1)+' · '+range(3).filter(i=>!digit(s,i)).length+' / 3 open']
 }
 return {make:r=>({start:starts[r(starts.length)]}),win,next,render,solve:(c,s)=>paths.get(s).slice(),
  task:'Turn all free wheels together. Pin a wheel to hold it. Open all three gates at 0.',
  tip:'Wheels wrap around. Pin the wheels at zero and release any pinned ones still showing a number.'}
}

function wayGarden(expert){
 const size=expert?7:5,depth=expert?3:2,keys=wayInputs[1];
 const width=i=>Math.max(2,size-2*i);
 // An axis shrinks independently of folds along the other axis. Each
 // edge reflects two lines across its crease, then one on a strip of 3.
 function fold(x,n,far){
  const f=n===3?1:2,t=far?n-1-x:x,v=t>=f?t-f:f-1-t;
  return far?n-f-1-v:v
 }
 function axis(x,order){
  for(let i=0;i<order.length;i++)x=fold(x,width(i),order[i]==='1');
  return x
 }
 function axes(s){return [s.replace(/[^01]/g,''),s.replace(/[^23]/g,'').replace(/2/g,'0').replace(/3/g,'1')]}
 const plans=range(1<<depth).map(i=>i.toString(2).padStart(depth,'0'));
 function make(r){
  const a=plans[r(plans.length)],b=plans[r(plans.length)];
  // Work backwards from a four-petal flower. Keep all solutions so
  // even an unexpected fold can get the shortest route to a flower.
  const petals=range(4).map(i=>[a,b].map((plan,j)=>{
   const pool=range(size).filter(x=>axis(x,plan)===(i>>j&1));
   return pool[r(pool.length)]
  }));
  const solutions=[];
  for(const h of plans)for(const v of plans){
   const squares=new Set(petals.map(([x,y])=>axis(x,h)+2*axis(y,v)));
   if(squares.size===4)solutions.push([h,v])
  }
  return {start:'.',petals,solutions}
 }
 function fit(c,s){
  const [x,y]=axes(s);
  return c.solutions.find(([a,b])=>a.startsWith(x)&&b.startsWith(y))
 }
 const win=(c,s)=>s.length===2*depth+1&&!!fit(c,s);
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  if(k==='back')return s.length>1?s.slice(0,-1):null;
  if(axes(s)[i===0||i===3?0:1].length===depth)return null;
  return s+'0231'[i]
 }
 function solve(c,s){
  const moves=[];
  while(!fit(c,s)){s=s.slice(0,-1);moves.push('back')}
  const [h,v]=fit(c,s),[x,y]=axes(s);
  return moves.concat(Array.from(h.slice(x.length),d=>d==='0'?'left':'right'),Array.from(v.slice(y.length),d=>d==='0'?'top':'base'))
 }
 function render(c,s){
  const [x,y]=axes(s),w=width(x.length),h=width(y.length);
  const petals=c.petals.map(([a,b])=>axis(a,x)+w*axis(b,y));
  const grid=range(w*h).map(i=>{
   const n=petals.filter(v=>v===i).length;
   return '<g transform="translate('+(17+i%w*34)+' '+(17+Math.floor(i/w)*34)+')">'+
    '<rect x="-16" y="-16" width="32" height="32" rx="2" fill="'+(n>1?'#c54c75':w===2&&h===2?'#fee19c':'#fff1da')+'"/>'+
    (n>1?wayText(0,7,21,n):n?'<path d="M0-14Q22-1 0 14Q-22-1 0-14Z" fill="#fa7ca1" stroke="#ac486f" stroke-width="2"/><path d="M0 13V-7L7 2Z" fill="#ffced0"/>':'<circle r="1.8" fill="#d3b0a2"/>')+'</g>'
  }).join('');
  const edges=n=>n===2?[]:n===3?[1,2]:[2,n-2];
  const creases=edges(w).map(v=>'<path d="M'+34*v+' 0v'+h*34+'"/>').join('')+
   edges(h).map(v=>'<path d="M0 '+34*v+'h'+w*34+'"/>').join('');
  const marks=win(c,s)?'<g transform="translate(34 35) scale(1.95)">'+wayLily+'</g>':'<g fill="none" stroke="#79518c" stroke-width="3" stroke-dasharray="6 4">'+creases+'</g>';
  const sheet=waySvg(w*34,h*34,grid+marks,'Paper '+w+' by '+h+'. Petals '+petals.map(i=>spot(i,w)).join(', '));
  const buttons=keys.map((k,i)=>{
   const lines=(i===0||i===3?w:h)===3?1:2,label=['Left','Top','Base','Right','Back'][i];
   return slot(k,label,'mw-key',i===4?'Unfold last edge':'Fold '+lines+' from '+label,next(c,s,k)===null)
  }).join('');
  return ['<div class="mw-panel mw-garden"><div>'+sheet+'</div><div class="mw-keys">'+buttons+'</div></div>',
   new Set(petals).size<4?'Petals overlap · Use Back':win(c,s)?'Lily folded':'Paper '+w+' × '+h+' · Fold at dashes']
 }
 return {make,next,win,render,solve,
  task:'Fold to 2 × 2 with one petal per square. Fold two lines at a time, or one when three remain.',
  tip:'Imagine flipping the first two lines over the next two like a page. Back undoes a fold if petals overlap.'}
}

function wayMirror(expert){
 const n=expert?9:7,gaps=expert?3:2,keys=wayInputs[2];
 // Each path records which planks were used. Back always removes the
 // last move, even after a jump that stranded one pier at the centre.
 function position(s){
  let sun=0,moon=0;
  for(const key of s){
   if(key==='s')sun++;
   if(key==='m')moon++;
   if(key==='b'){sun+=2;moon+=2}
  }
  return [sun,moon]
 }
 function advance(c,a,b,i){
  const x=a+[1,2,0][i],y=b+[0,2,1][i];
  return x<=n&&y<=n&&!c.sun.includes(x)&&!c.moon.includes(y)?[x,y]:null
 }
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  if(k==='back')return s.length>1?s.slice(0,-1):null;
  return advance(c,...position(s),i)?s+'sbm'[i]:null
 }
 const win=(c,s)=>position(s).every(v=>v===n);
 function make(r){
  // Separate every gap by a safe board. Approach the next pair one
  // step at a time and a simultaneous jump can always clear both.
  function holes(){
   const choices=range(n-gaps).map(i=>i+1),out=[];
   for(let i=0;i<gaps;i++)out.push(choices.splice(r(choices.length),1)[0]);
   return out.sort((a,b)=>a-b).map((x,i)=>x+i)
  }
  const c={start:'.',sun:holes(),moon:holes(),paths:new Map([[11*n,[]]])};
  for(let a=n;a>=0;a--)for(let b=n;b>=0;b--){
   let best;
   for(let i=0;i<3;i++){
    const dest=advance(c,a,b,i);
    if(!dest)continue;
    const path=c.paths.get(dest[0]*10+dest[1]);
    if(path&&(!best||path.length+1<best.length))best=[keys[i],...path]
   }
   if(best)c.paths.set(a*10+b,best)
  }
  return c
 }
 function solve(c,s){
  let best;
  // Sometimes rewinding a legal jump is quicker than finishing
  // forward. Compare the shortest completion at every prefix.
  for(let i=s.length;i>=1;i--){
   const [a,b]=position(s.slice(0,i)),path=c.paths.get(a*10+b);
   if(path&&(!best||path.length+s.length-i<best.length))best=Array(s.length-i).fill('back').concat(path)
  }
  return best
 }
 const sun='<circle r="16" fill="#62375e" stroke="#ffc775" stroke-width="2"/><circle r="7" fill="#ffdf71"/>'+
  range(8).map(i=>'<path d="M0-10V-14" stroke="#ffdf71" stroke-width="3" transform="rotate('+45*i+')"/>').join('');
 const moon='<circle r="16" fill="#392f6c" stroke="#93e9f7" stroke-width="2"/><path d="M5-12A13 13 0 1 0 12 5Q-4 6 5-12Z" fill="#c4ffff"/>';
 function render(c,s){
  const [a,b]=position(s),half=(n-1)/2;
  const tracks=[c.sun,c.moon].map((holes,j)=>{
   const here=j?b:a,ink=j?'#a5f0ff':'#ffda83';
   const pos=i=>{
    const x=160-140*Math.min(i,n-i)/half,y=i<=half?23:84;
    return j?[320-x,168-y]:[x,y]
   };
   const rail='<polyline points="'+range(n+1).map(i=>pos(i).join(',')).join(' ')+'" stroke="#735376" stroke-width="11" fill="none"/>';
   const arrow='<path transform="translate('+(j?300:20)+' '+(j?115:54)+') rotate('+(j?180:0)+')" d="M0-10V9M-7 2L0 9L7 2" fill="none" stroke="'+ink+'" stroke-width="4"/>';
   return rail+arrow+range(n).map(i=>{
    const [x,y]=pos(i),broken=holes.includes(i);
    const plank='<rect x="-15" y="-15" width="30" height="30" rx="6" fill="'+(broken?'#321e47':i<here?'#245765':'#75435b')+'" stroke="'+(broken?'#db759b':ink)+'" stroke-width="2"/>';
    return '<g transform="translate('+x+' '+y+')">'+plank+(broken?
     '<path d="M-7-7L7 7M-7 7L7-7" stroke="#ff9eae" stroke-width="4"/>':here===i?(j?moon:sun):wayText(0,6,17,i,ink))+'</g>'
   }).join('')
  }).join('');
  const centre='<g transform="translate(160 84)"><circle r="17" fill="#713566" stroke="#ffacf0" stroke-width="2"/>'+
   (a===n&&b!==n?sun:b===n&&a!==n?moon:wayLily)+'</g>';
  const labels=['Sun +1','Both +2','Moon +1','Back'];
  const moves=keys.map((k,i)=>slot(k,labels[i],'mw-key','',next(c,s,k)===null)).join('');
  const desc='Sun at '+a+', gaps '+c.sun.join(', ')+'. Moon at '+b+', gaps '+c.moon.join(', ')+'. Centre '+n+'.';
  return ['<div class="mw-panel mw-pier">'+waySvg(320,168,tracks+centre,desc)+'<div class="mw-keys">'+moves+'</div></div>',
   'Sun '+a+' · Centre '+n+' · Moon '+b]
 }
 return {make,next,solve,win,render,
  task:'Meet at the centre lily. Move one pier a step or jump both two steps. Never land on ×.',
  tip:'Line up just before a gap on each side. Jump both across together. Use Back if a pier gets stuck.'}
}
const wayGames=[wayKoi(false),wayGarden(false),wayMirror(false)];
const expertWayGames=[wayKoi(true),wayGarden(true),wayMirror(true)];
