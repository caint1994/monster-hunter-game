'use strict';
const beaconBlue=typeof window!=='undefined'&&window.frameElement?.beaconSession?.beam==='blue';
const portInputs=[
 ['ease','coast','pull','drop','brake'],[...range(6).map(i=>'w'+i),'lock'],
 ['prev','next','gap'],['sun','wave','leaf','star','peel','mirror']
];
const portSVG=(w,h,body,alt)=>'<svg viewBox="0 0 '+w+' '+h+'" '+(alt?'role="img" aria-label="'+alt+'"':'aria-hidden="true"')+'>'+body+'</svg>';
const portLabel=(x,y,size,text,fill='#fff6cf')=>'<text text-anchor="middle" x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="850" fill="'+fill+'">'+text+'</text>';
const portGlow=beaconBlue?'#72dfff':'#ffd47d';
const portKeys=buttons=>'<div class="dp-keys">'+buttons+'</div>';
const portSolve=(c,s)=>c.routes.get(s).slice();

function portBell(expert){
 const keys=portInputs[0],speedLimit=expert?5:4;
 // Depth in metres occupies the tens. The units digit is the current speed.
 function move(c,s,k){
  if(s===-1)return null;
  if(s===0)return k==='brake'?-1:null;
  const d=Math.floor(s/10),v=s%10,i=keys.indexOf(k);
  if(i===3)return d<c.depth&&!c.snags.includes(d+1)?10*(d+1)+1:null;
  const speed=v+i-1,to=d-speed;
  if(i<0||i>2||speed<1||speed>speedLimit||to<0||c.snags.includes(to))return null;
  return to===0?0:10*to+speed
 }
 function make(r){
  for(let t=0;t<=64;t++){
   const depth=t===64?16:(expert?22:12)+r(6);
   const snags=t===64?[5,10]:range(depth-3).map(i=>i+2).filter(()=>r(6)===0).slice(0,expert?5:3);
   if(!snags.length||snags.some((v,i)=>v===snags[i-1]+1))continue;
   const c={depth,snags,start:10*depth+(t===64?1:1+r(3))};
   // A faster climb can skip a snag but also strand the winch above it.
   // Keep a course only if every possible landing has a way home.
   try{
    const {paths}=lotusPaths({origin:c.start,goal:-1,keys,step:(s,k)=>move(c,s,k),min:0,max:100});
    const count=paths.get(c.start).length;
    if(count<=(expert?16:10)&&count>=(expert?5:3))return {...c,routes:paths}
   }catch(e){if(e.message!=='Incomplete lotus puzzle')throw e}
  }
  throw Error('No bell course')
 }
 function render(c,s){
  const depth=Math.max(0,Math.floor(s/10)),y=38+64*depth/c.depth;
  const water='<rect width="320" height="150" rx="13" fill="#083957"/>'+
   '<path d="M0 20H320V95Q165 44 0 101Z" fill="#0e5c74"/><path d="M23 21L78 148 99 148 61 21M72 21L133 136 90 21" fill="#83ffec" opacity=".13"/>'+
   '<path d="M0 21Q10 12 20 21T60 21T100 21T140 21T180 21T220 21T260 21T300 21T340 21" fill="none" stroke="#8bfdeb" stroke-width="4"/>'+
   range(11).map(i=>'<circle cx="'+(14+((i*31)%140))+'" cy="'+(31+i*10)+'" r="'+(2+i%4)+'" fill="none" stroke="#7ddada" opacity=".6"/>').join('')+
   '<path d="M8 150Q28 132 12 87Q33 107 28 138Q32 102 46 110L39 150ZM142 150Q145 118 161 130L176 150" fill="#138481"/>';
  const bell='<path d="M92 0V'+y+'" stroke="#d99348" stroke-width="6"/><path d="M92 0V'+y+'" stroke="#fff3bc" stroke-width="2" stroke-dasharray="5 3"/>'+
   '<g transform="translate(92 '+y+')"><path d="M-10-8V-15H10V-8" stroke="#ffd163" stroke-width="6" fill="none"/>'+
   '<path d="M-41 31L-35 19Q-35-14 0-14T35 19L41 31Z" fill="#c57539" stroke="#2d233b" stroke-width="4"/>'+
   '<path d="M-28 24Q-29-15 7-10L-5 26" fill="#ffc263"/><path d="M-42 30H42M-27-2H27" stroke="#ffdd79" stroke-width="8"/>'+
   '<circle cy="12" r="16" fill="#503347"/><circle cy="12" r="12" fill="'+portGlow+'"/><path d="M-8 12L1 3M-5 17L7 5" stroke="white" stroke-width="3" opacity=".7"/>'+
   '<path d="M-37 30H38" stroke="#90413b" stroke-dasharray="4 10" stroke-width="4"/></g>';
  const meter='<rect x="170" y="9" width="142" height="132" rx="10" fill="#092139" stroke="#599fb4" stroke-width="2"/>'+
   portLabel(241,42,28,depth+' m')+portLabel(241,69,19,depth?'Speed '+s%10:'At surface','#88fae4')+
   '<path d="M181 80H300" stroke="#6992b3"/>'+portLabel(241,104,17,'Avoid depths','#ffa4a1')+portLabel(241,128,16,c.snags.join('  '),'#ffcec4');
  const buttons=depth?keys.slice(0,4).map((k,i)=>{
   const target=move(c,s,k),name=['Ease','Coast','Pull','Drop'][i];
   return slot(k,name+'<b>'+(target===null?'—':Math.floor(target/10)+' m')+'</b>','',name+(target===null?' unavailable':' to '+Math.floor(target/10)+' metres'),target===null)
  }).join(''):slot('brake','Brake','','Secure the bell',s===-1);
  return ['<div class="dp-bell">'+portSVG(320,150,water+bell+meter,depth+' metres. Speed '+Math.max(0,s%10)+'. Avoid depths '+c.snags.join(', '))+portKeys(buttons)+'</div>',s===-1?'Bell secured':!depth?'Set the brake':'Next depth shown on each lever']
 }
 return {make,render,next:move,solve:portSolve,win:(c,s)=>s===-1,
  task:'Rise to 0 m and brake. Ease slows by 1, Pull speeds up by 1. Drop sinks 1 m and resets speed.',
  tip:'Keep a safe landing in reach. Slow down before the surface or drop one metre to reset your speed to 1.'}
}

function portWeights(expert){
 const loads=expert?[2,4,6,9,11,13]:[2,3,4,6,7],n=loads.length;
 const keys=portInputs[1].slice(0,n),states=range(3**n);
 const pos=(s,i)=>Math.floor((s<0?-1-s:s)/3**i)%3;
 const shift=(s,i,d)=>s+3**i*((pos(s,i)+d)%3-pos(s,i));
 function pans(s){
  const sides=[4,0,0];
  loads.forEach((v,i)=>sides[pos(s,i)]+=v);
  return sides
 }
 const level=s=>{const [a,,b]=pans(s);return a===b};
 function next(c,s,k){
  if(s<0)return null;
  if(k==='lock')return level(s)?-1-s:null;
  const i=keys.indexOf(k);
  return i<0?null:shift(s,i,1)
 }
 // Work back from every balanced arrangement, reversing the three-way shuttle.
 const routes=new Map(),starts=[];
 function make(r){
  if(!starts.length){
   const queue=states.filter(level);
   queue.forEach(s=>routes.set(s,['lock']));
   for(const s of queue){
    const path=routes.get(s);
    if(path.length>=(expert?5:3)&&path.length<=(expert?16:10))starts.push(s);
    keys.forEach((key,i)=>{
     const v=shift(s,i,2);
     if(!routes.has(v)){routes.set(v,[key,...path]);queue.push(v)}
    })
   }
  }
  return {start:starts[r(starts.length)]}
 }
 function render(c,s){
  const [left,,right]=pans(s),tilt=Math.sign(left-right)*12;
  const scale='<path d="M160 18L135 100H185L160 18Z" fill="#df7051" stroke="#ffc482" stroke-width="3"/>'+
    '<path d="M148 60H172L178 79H142Z" fill="#fff3dc"/><path d="M131 104H189" stroke="#b1dbdd" stroke-width="7"/>'+
    '<path d="M65 '+(25+tilt)+'L255 '+(25-tilt)+'" stroke="#fabe57" stroke-width="8" stroke-linecap="round"/>'+
    '<circle cx="160" cy="25" r="12" fill="#85473e" stroke="#ffdb83" stroke-width="4"/><circle cx="160" cy="25" r="5" fill="'+portGlow+'"/>'+
    [left,right].map((value,i)=>'<g transform="translate('+(i?255:65)+' '+(25+(i?-tilt:tilt))+')">'+
     '<path d="M-50 58L0 0 50 58" fill="none" stroke="#ffda7d" stroke-width="3"/>'+
     '<path d="M-58 53H58L45 68H-45Z" fill="#d08347" stroke="#ffdb83" stroke-width="3"/>'+
     '<rect x="-30" y="12" width="60" height="39" rx="9" fill="#194460" stroke="#8ee8e4" stroke-width="2"/>'+
     portLabel(0,41,29,value)+'<circle r="5" fill="#fff3bf"/></g>').join('');
  const buttons=keys.map((k,i)=>{
   const p=pos(s,i),names=['Left','Tray','Right'];
   return slot(k,'<b>'+loads[i]+'</b>'+names[p],'dp-side'+p,loads[i]+' on '+names[p]+'. Move to '+names[(p+1)%3],s<0)
  }).join('');
  return ['<div class="dp-pans">'+portSVG(320,114,scale,'Left pan '+left+', right pan '+right)+portKeys(buttons)+slot('lock',s<0?'Locked':'Lock balance','','Lock balance',s<0||left!==right)+'</div>',
   s<0?'Balance locked':left===right?'Level · lock the balance':'Left pan includes a fixed 4']
 }
 return {make,next,render,solve:(c,s)=>s<0?[]:routes.get(s).slice(),win:(c,s)=>s<0,
  task:'Balance the lighthouse, then lock it. Tap a weight to cycle Left → Tray → Right → Left.',
  tip:'Look at the gap between the totals. Moving a weight straight from right to left changes the gap by twice its value.'}
}

function portCall(expert){
 const n=expert?13:11,limit=expert?6:4,keys=portInputs[2];
 const beats=s=>range(4).map(i=>(s%n+i*(1+Math.floor(s/n)))%n);
 const listen=(c,s)=>beats(s).map(i=>c.track[i]).join('');
 const win=(c,s)=>listen(c,s)==='KRRR';
 function next(c,s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  return i===2?(s+n)%(n*limit):s-s%n+(s%n+(i?1:n-1))%n
 }
 function make(r){
  for(let t=0;t<48;t++){
   const track=range(n).map(()=>t===47?'X':'KRX'[r(3)]);
   beats(r(n*limit)).forEach((v,i)=>track[v]=i?'R':'K');
   const c={track:track.join(''),routes:new Map()},q=range(n*limit).filter(v=>win(c,v));
   for(const v of q)c.routes.set(v,[]);
   for(const v of q){
    const parents=[next(c,v,'next'),next(c,v,'prev'),(v+n*(limit-1))%(n*limit)];
    parents.forEach((u,i)=>{
     if(!c.routes.has(u)){c.routes.set(u,[keys[i],...c.routes.get(v)]);q.push(u)}
    })
   }
   const starts=q.filter(v=>c.routes.get(v).length>=(expert?5:3));
   if(starts.length)return {...c,start:starts[r(starts.length)]}
  }
  throw Error('No cabin call')
 }
 const names={K:'knock',R:'ring',X:'static'};
 function render(c,s){
  const order=beats(s);
  const badge=(v,x,y,r)=>'<g transform="translate('+x+' '+y+') scale('+r/12+')">'+
   ({K:'<rect x="-9" y="-9" width="18" height="18" rx="3" fill="#ffbf68"/><path d="M-6-2H6" stroke="#fff2ac" stroke-width="3"/>',
    R:'<circle r="8" fill="none" stroke="#79ffdc" stroke-width="5"/>',
    X:'<path d="M-6-6L6 6M6-6L-6 6" stroke="#fa9896" stroke-width="4"/>'})[v]+'</g>';
  const disc='<circle cx="160" cy="90" r="88" fill="#113552" stroke="#f7c376" stroke-width="3"/>'+
   '<circle cx="160" cy="90" r="49" fill="#0a1b35" stroke="#9abdce" stroke-width="2"/>'+
   Array.from(c.track,(v,i)=>{
    const a=i*2*Math.PI/n,x=160+69*Math.sin(a),y=90-69*Math.cos(a),j=order.indexOf(i);
    return '<circle cx="'+x+'" cy="'+y+'" r="15" fill="'+(j<0?'#092137':'#315681')+'" stroke="'+(j<0?'#305875':'#fff2ad')+'" stroke-width="'+(j<0?1:3)+'"/>'+
     badge(v,x,y,11)
   }).join('')+order.map((i,j)=>{
    const a=i*2*Math.PI/n,x=160+46*Math.sin(a),y=90-46*Math.cos(a);
    return '<circle cx="'+x+'" cy="'+y+'" r="9" fill="#ffdf91"/>'+portLabel(x,y+5,14,j+1,'#092038')
   }).join('')+
   portLabel(160,86,15,'GAP','#a0d0ea')+portLabel(160,113,27,1+Math.floor(s/n))+
   portLabel(32,27,17,'Goal')+portLabel(288,27,17,'Call')+
   range(4).map(i=>badge('KRRR'[i],32,52+31*i,14)+badge(c.track[order[i]],288,52+31*i,14)).join('');
  const label='Current call '+order.map(i=>names[c.track[i]]).join(', ')+'. Wheel clockwise from the top '+Array.from(c.track,v=>names[v]).join(', ')+'. Start '+(s%n+1)+', gap '+(1+Math.floor(s/n));
  const buttons=slot('prev','← Start','','Start one beat earlier')+slot('next','Start →','','Start one beat later')+slot('gap','Gap +','','Increase gap by one. Wraps after '+limit);
  return ['<div class="dp-call"><div role="img" aria-label="'+label+'">'+portSVG(320,180,disc)+'</div>'+portKeys(buttons)+'</div>','■ Knock · ○ Ring · × Static']
 }
 return {make,next,render,solve:portSolve,win,
  task:'Knock once, then ring three times. Move beat 1 or change the gap between beats clockwise.',
  tip:'Start at a gold square. Count the same number of steps clockwise to each ring. A gap of 1 reads neighbouring beats.'}
}

function portFrost(expert){
 const w=expert?6:5,h=4,n=w*h,tiles=range(n),all=(1<<n)-1;
 const keys=portInputs[3].slice(0,expert?4:3);
 const adjacent=tiles.map(i=>(i%w>0?1<<i-1:0)|(i%w<w-1?1<<i+1:0)|(i>=w?1<<i-w:0)|(i<n-w?1<<i+w:0));
 function thaw(c,s,i){
  let edge=s;
  while(edge){
   const j=31-Math.clz32(edge),fresh=adjacent[j]&c.ice[i]&~s;
   s|=fresh;edge=(edge^(1<<j))|fresh
  }
  return s
 }
 function next(c,s,k){
  if(s===-1)return k==='mirror'?-2:null;
  if(s===all)return k==='peel'?-1:null;
  const i=keys.indexOf(k);
  if(i<0||s<0)return null;
  const v=thaw(c,s,i);
  return v===s?null:v
 }
 function make(r){
  for(let t=0;t<32;t++){
   const colours=tiles.map(i=>t===31?(i%w+Math.floor(i/w))%keys.length:r(keys.length));
   const ice=keys.map((_,i)=>colours.reduce((mask,v,j)=>v===i?mask|1<<j:mask,0));
   const c={ice,colours};
   c.start=thaw(c,1,colours[0]);
   const {paths}=lotusPaths({origin:c.start,goal:-2,keys:portInputs[3],step:(s,k)=>next(c,s,k),min:0,max:30});
   const l=paths.get(c.start).length;
   if(l>=(expert?5:3)&&l<=(expert?16:10))return {...c,routes:paths}
  }
  throw Error('No ticket pattern')
 }
 const paint=['#be642e','#2765b1','#107863','#894997'];
 const marks=[
  '<circle r="6"/><path d="M0-10V-14M0 10V14M10 0H14M-10 0H-14M7 7L10 10M-7-7L-10-10M-7 7L-10 10M7-7L10-10"/>',
  '<path d="M-13-3Q-7-10 0-3T13-3M-13 5Q-7-2 0 5T13 5" fill="none"/>',
  '<path d="M-9 7Q-11-10 11-11Q12 8-9 7M-11 11L4-3"/>',
  '<path d="M0-12L4-4 13-4 6 2 8 11 0 6-8 11-6 2-13-4-4-4Z"/>'
 ];
 const mark=i=>'<g stroke="#fff8db" stroke-width="2.5" fill="#fff8db" stroke-linecap="round">'+marks[i]+'</g>';
 function render(c,s){
  const revealed=s===-2;
  const ticket='<rect width="300" height="176" rx="12" fill="#ffe5ad"/><rect x="8" y="8" width="284" height="160" rx="8" fill="none" stroke="#ac713d" stroke-width="3"/>'+
   '<g '+(revealed?'':'transform="translate(300 0) scale(-1 1)"')+'><path d="M18 18H282V49H18Z" fill="#b74048"/>'+
    portLabel(150,41,19,'THE LAST FERRY')+portLabel(150,98,37,'Dr. Lyra','#273956')+portLabel(150,143,23,'SEAT  01','#9f3643')+
    '<path d="M24 114H276" stroke="#b77742" stroke-width="2" stroke-dasharray="6 4"/><circle cx="39" cy="137" r="10" fill="#344961"/><circle cx="261" cy="137" r="10" fill="#344961"/></g>';
  const ice=tiles.map(i=>{
   const a=300/w,x=i%w*a,y=Math.floor(i/w)*44,v=c.colours[i];
   return s&1<<i?'':'<g transform="translate('+x+' '+y+')"><rect x="1" y="1" width="'+(a-2)+'" height="42" rx="6" fill="'+paint[v]+'"/>'+
    '<path d="M5 29V5H38L15 11Z" fill="#eaffff" opacity=".35"/><g transform="translate('+a/2+' 22)">'+mark(v)+'</g></g>'
  }).join('');
  const buttons=s===all?slot('peel','Peel ticket'):s<0?slot('mirror','Mirror ticket','','Read the reflection',revealed):
   keys.map((k,i)=>slot(k,portSVG(36,36,'<g transform="translate(18 18)">'+mark(i)+'</g>'),'dp-ice'+i,'Warm '+k,next(c,s,k)===null)).join('');
  const desc=tiles.map((_,i)=>s&1<<i?'clear':keys[c.colours[i]]).join(', ');
  return ['<div class="dp-ticket"><div role="img" aria-label="'+w+' columns. '+desc+'">'+portSVG(300,176,ticket+ice)+'</div>'+portKeys(buttons)+'</div>',
   revealed?'Dr. Lyra · Seat 01':s===-1?'Read the ink in the mirror':s===all?'The paper is dry':tiles.filter(i=>s&1<<i).length+' / '+n+' clear']
 }
 return {make,next,solve:portSolve,render,win:(c,s)=>s===-2,
  task:'Warm the glass from the clear corner. Each symbol melts matching ice touching a clear edge.',
  tip:'Look for chains of one symbol. Warming a single patch melts the whole connected chain, opening up more choices.'}
}

const portGames=[portBell(false),portWeights(false),portCall(false),portFrost(false)];
const expertPortGames=[portBell(true),portWeights(true),portCall(true),portFrost(true)];
