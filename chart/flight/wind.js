'use strict';
const windInputs=[
 range(6).map(i=>'w'+i),
 ['north','east','south','west'],
 [...range(5).map(i=>'u'+i),...range(5).map(i=>'d'+i)]
];

function flightArrow(direction){
 return '<svg viewBox="0 0 28 28" width="26" height="26" aria-hidden="true">'+
  '<path transform="rotate('+direction*90+' 14 14)" d="M14 24V4M5 13l9-9 9 9" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>'
}

function flightVanes(expert){
 const n=expert?6:4,link=expert?-1:1;
 // Only vane i and its predecessor can change vane i. Fix them in order.
 // Four additional presses have no effect on either end of a link.
 function solve(c,s){
  let last=0;
  return s.flatMap((v,i)=>{
   last=(8-v-link*last)%4;
   return Array(last).fill('w'+i)
  })
 }
 function make(r){
  for(let t=0;t<48;t++){
   const start=range(n).map(()=>r(4)),cost=solve(null,start).length;
   if(expert?cost>=7&&cost<=12:cost>=4&&cost<=8)return {start}
  }
  return {start:expert?[2,0,1,3,1,3]:[3,1,1,1]}
 }
 function next(c,s,key){
  const i=windInputs[0].indexOf(key);
  if(i<0||i>=n)return null;
  return s.map((v,j)=>(4+v+(j===i?1:j===i+1?link:0))%4)
 }
 function render(c,s){
  const vanes=s.map((v,i)=>{
   const accent=v?'#ffbd4d':'#66ffcc';
   const art='<svg viewBox="0 0 100 95" aria-hidden="true">'+
    '<circle cx="50" cy="46" r="39" fill="#071f3b" stroke="'+accent+'" stroke-width="2.5"/>'+
    '<circle cx="50" cy="46" r="34" stroke="#688ba6" stroke-width="5" fill="#154563" stroke-dasharray="1 5.675"/>'+
    '<path d="M89 46l-6-6h10l6 6-6 6h-10z" fill="#ebfffb"/>'+
    '<g transform="rotate('+v*90+' 50 46)">'+
    range(4).map(j=>'<g transform="rotate('+j*90+' 50 46)"><path fill="#51b1c7" d="m50 46-8-19 12-9 5 6z"/><path fill="#90ebed" d="m50 46-8-19 12-9z"/></g>').join('')+
    '<path fill="'+accent+'" stroke="#0c2940" stroke-width="2" d="M19 35l19 6h24v-9l22 14-22 14v-9H38l-19 6 6-11z"/>'+
    '<circle cx="50" cy="46" r="7" fill="#fff9d7" stroke="#784c30" stroke-width="2"/></g>'+
    '<circle cx="50" cy="46" r="3" fill="#c36e37"/></svg>';
   const label='Vane '+(i+1)+', facing '+['east','south','west','north'][v]+'. Turn clockwise'+
    (i+1===n?' only':', turn '+(i+2)+(expert?' anticlockwise':' clockwise'));
   return slot('w'+i,art+'<span>'+(i+1)+' ↻'+(i+1===n?'':' · '+(i+2)+(expert?' ↺':' ↻'))+'</span>',
    'fw-vane'+(v?'':' fw-set'),label)
  });
  return ['<div class="fw-mill" style="--cols:'+n/2+'">'+vanes.join('')+'</div>',
   s.filter(v=>!v).length+' / '+n+' facing east']
 }
 return {make,next,solve,render,win:(c,s)=>s.every(v=>!v),
  task:'Point every arrow east →. Tap a vane to turn it clockwise. The next number turns '+(expert?'the other way.':'with it.'),
  tip:'Start at 1. Keep tapping it until its arrow points right, then leave it alone and work in number order.'}
}

function flightCourse(expert){
 const width=expert?6:5,height=expert?5:4,tiles=width*height;
 const start=tiles-width,goal=width-1;
 const dirs=windInputs[1];
 function step(i,dir){
  const x=i%width,y=Math.floor(i/width);
  return [y>0?i-width:-1,x<width-1?i+1:-1,y<height-1?i+width:-1,x>0?i-1:-1][dir]
 }
 // A gust crosses exactly one extra square and always lands in clear sky.
 function next(c,s,key){
  const dir=dirs.indexOf(key);
  if(dir<0)return null;
  const j=step(s,dir);
  if(j<0||c.sky[j]==='#')return null;
  const end=c.sky[j]==='.'?j:step(j,c.sky[j]);
  return end===s?null:end
 }
 // Work backwards from the landing pad, rejecting any course with a trap.
 function routes(sky){
  const back=range(tiles).map(()=>[]),paths=Array(tiles).fill(null),queue=[goal];
  sky.forEach((kind,i)=>{
   if(kind!=='.'||i===goal)return;
   for(const key of dirs){
    const j=next({sky},i,key);
    if(j!==null)back[j].push([i,key])
   }
  });
  paths[goal]=[];
  for(const j of queue)for(const [i,key] of back[j]){
   if(paths[i])continue;
   paths[i]=[key,...paths[j]];queue.push(i)
  }
  return paths
 }
 function make(r){
  for(let t=0;t<80;t++){
   const sky=range(tiles).map(i=>i===start||i===goal||r(5)?'.':'#');
   const gusts=expert?7:4;
   let count=0;
   for(let j=0;j<tiles*2&&count<gusts;j++){
    const i=r(tiles),dir=r(4);
    if(i===start||i===goal||sky[i]!=='.'||sky[step(i,dir)]!=='.')continue;
    if(range(4).some(d=>sky[step(i,d)]===(d+2)%4))continue;
    sky[i]=dir;count++
   }
   if(count<gusts)continue;
   const paths=routes(sky),cost=paths[start]?.length;
   if(!cost||cost<(expert?6:4)||cost>(expert?12:8))continue;
   if(sky.some((v,i)=>v==='.'&&!paths[i]))continue;
   // Even a shortest flight must use wind at least once.
   if(cost>=width+height-2){
    const still=routes(sky.map(v=>v==='.'?'.':'#'));
    if(still[start]&&still[start].length<=cost)continue
   }
   return {start,sky,paths}
  }
  const sky=range(tiles).map(()=>'.');
  sky[1]=1;sky[width+1]='#';sky[tiles-2]=1;
  return {start,sky,paths:routes(sky)}
 }
 function render(c,s){
  const arrow='<path d="M8 13L20 4l12 9M8 26l12-9 12 9" fill="none" stroke="#8dffec" stroke-linejoin="round" stroke-linecap="round" stroke-width="5"/>';
  const glider='<path fill="#ffa02e" stroke="#592e25" stroke-width="2" d="M2 26 20 9l18 17-18-3z"/><path fill="#fff1b8" d="M20 10 13 24l7-2 7 2z"/><path fill="#ffe664" stroke="#5a381e" stroke-width="1.7" d="M20 12l4 18 5 5-9-2-9 2 5-5z"/>';
  const cloud='<path fill="#7c87b2" stroke="#202546" stroke-width="2" d="M9 27a7 7 0 1 1 1-14 10 10 0 0 1 20 2 6 6 0 0 1 0 12z"/><path fill="#ffe987" d="M19 18h8l-6 8h5l-12 11 3-8h-5z"/>';
  const ring='<ellipse cx="20" cy="20" rx="13" ry="15" stroke="#d07622" stroke-width="7" fill="#064765"/><ellipse cx="20" cy="19" rx="13" ry="15" stroke="#ffdf74" stroke-width="4" fill="none"/><path fill="#fff2a4" d="M20 10l2 7 7 2-7 2-2 7-2-7-7-2 7-2z"/>';
  const cells=c.sky.map((v,i)=>{
   const body=i===s?glider:i===goal?ring:v==='#'?cloud:v==='.'?'<circle cx="20" cy="20" r="2" fill="#b8e2f1"/>':'<g transform="rotate('+v*90+' 20 20)">'+arrow+'</g>';
   const label=i===s?'Glider':i===goal?'Gold ring':v==='#'?'Storm':v==='.'?'Clear':'Gust '+dirs[v];
   return '<svg viewBox="0 0 40 40" role="img" aria-label="'+label+' at '+('ABCDEF'[i%width])+(1+Math.floor(i/width))+'">'+body+'</svg>'
  }).join('');
  const pad=[3,0,2,1].map(d=>slot(dirs[d],flightArrow(d),'fw-helm','Fly '+dirs[d],next(c,s,dirs[d])===null)).join('');
  return ['<div class="fw-course"><div class="fw-sky" style="--cols:'+width+'">'+cells+'</div><div class="fw-pad">'+pad+'</div></div>',
   'Glider '+('ABCDEF'[s%width])+(1+Math.floor(s/width))+' · Ring '+('ABCDEF'[goal])+'1']
 }
 return {make,next,solve:(c,s)=>c.paths[s],render,win:(c,s)=>s===goal,
  task:'Fly to the gold ring. A gust pushes you one extra square in its direction. Avoid storm clouds.',
  tip:'Trace a route backwards from the ring. A gust can carry you around a corner in one move.'}
}

// Lenses wrap around the drum. The gold stripe must cross the silver
// midpoint on every strip. The wide centre lens also drags its neighbours.
function flightLenses(expert){
 const n=expert?5:4,size=expert?7:5;
 const wrap=v=>(v%size+size)%size;
 function shift(v){return v>size/2?v-size:v}
 function solve(c,s){
  const moves=[];
  const trim=(i,v)=>{
   const amount=shift(wrap(v));
   for(let j=0;j<Math.abs(amount);j++)moves.push((amount>0?'u':'d')+i);
  };
  // Only centre presses affect the centre. Its net correction determines
  // the necessary correction at both adjacent lenses, modulo the drum.
  if(expert)trim(2,s[2]);
  for(let i=0;i<n;i++)if(!expert||i!==2)
   trim(i,s[i]-(expert&&(i===1||i===3)?s[2]:0));
  return moves
 }
 function make(r){
  for(let t=0;t<64;t++){
   const start=range(n).map(()=>r(size)),cost=solve(null,start).length;
   if(expert?start[2]&&cost>=7&&cost<=12:cost>=4)return {start}
  }
  return {start:expert?[2,3,1,3,2]:[2,4,3,1]}
 }
 function next(c,s,key){
  if(!windInputs[2].includes(key))return null;
  const i=+key[1],dir=key[0]==='u'?-1:1;
  if(i>=n)return null;
  return s.map((v,j)=>i===j||expert&&i===2&&Math.abs(i-j)===1?wrap(v+dir):v)
 }
 function render(c,s){
  const photo='<path fill="#aff3e3" d="M-8 45q15-32 38-23 25-26 52 6l22 5-4 6 38 3-90 4zM252 86q18-14 26-10 16-16 33-4l10 9-62 7z"/>'+
   '<circle cx="245" cy="24" r="16" fill="#ffe2a1"/>'+
   '<g stroke="#102940" stroke-width="2.8" stroke-linejoin="round">'+
   '<path fill="#963c36" d="m234 73 45-44 19 4-17 43 17 39-20 2z"/>'+
   '<path fill="#c56c3e" d="M90 89v28l28 19h76l20-14 10-37z"/>'+
   '<path fill="#163652" d="M88 118h125l-19 18H117z"/>'+
   '<path fill="#ffeeb7" d="M7 73Q32 12 141 12q97 0 136 61-47 39-136 39Q42 112 7 73Z"/>'+
   '<path fill="#de6347" d="M7 73Q45 29 144 29q89 0 133 44-55-18-134-18T7 73Z"/>'+
   '<path fill="#1788a5" d="M7 73q119 36 270 0-45 39-136 39T7 73Z"/>'+
   '<path fill="none" d="M79 23q-39 38 0 80M217 26q36 34 1 75M133 12q-18 46 0 99M178 15q18 44 0 96"/>'+
   '<path fill="#ffe573" d="M0 70h300v10H0z"/>'+
   '<path fill="#123254" d="m148 54 25 10v16l-25 15-25-15V64z"/></g>'+
   '<text x="148" y="82" text-anchor="middle" fill="#fff1b8" font-size="22" font-weight="900">07</text>'+
   range(5).map(i=>'<circle cx="'+(124+16*i)+'" cy="126" r="3" fill="#ffde81"/>').join('');
  const strips=s.map((v,i)=>{
   const name='Lens '+(i+1),level=shift(v);
   const note=level?Math.abs(level)+' steps '+(level>0?'below':'above')+' centre':'aligned';
   const linked=expert&&i===2;
   const control=up=>slot((up?'u':'d')+i,(flightArrow(up?0:2)),'fw-adjust'+(linked?' fw-linked':''),
    name+', '+note+'. Shift '+(up?'up':'down')+(linked?' with both neighbours':''));
   const y=150*v/size;
   return '<div class="fw-column'+(v?'':' fw-sharp')+'">'+control(true)+
    '<div class="fw-glass"><svg viewBox="'+300*i/n+' 0 '+300/n+' 150" preserveAspectRatio="none" aria-hidden="true">'+
    '<g transform="translate(0 '+y+')">'+photo+'</g>'+(v?'<g transform="translate(0 '+(y-150)+')">'+photo+'</g>':'')+
    '</svg></div>'+control(false)+'</div>'
  });
  return ['<div class="fw-observatory">'+strips.join('')+'</div>',
   s.filter(v=>!v).length+' / '+n+' lenses in focus']
 }
 return {make,next,solve,render,win:(c,s)=>s.every(v=>!v),
  task:'Centre the gold stripe in each lens. The view wraps.'+(expert?' Gold buttons also move both neighbours.':' Use the silver marks as guides.'),
  tip:expert?'Adjust the middle lens first. Once its stripe is centred, use the blue buttons to focus the rest.':'If a stripe is below the centre, tap the upper arrow to lift it. Each tap moves it one step.'}
}
const windGames=[flightVanes(false),flightCourse(false),flightLenses(false)];
const expertWindGames=[flightVanes(true),flightCourse(true),flightLenses(true)];
