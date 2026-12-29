'use strict';
const towerInputs=[
 ['left','right','spark'],
 ['fill','ab','bc','cd','drain'],
 ['fan1','fan2','fan3','fan4','fan5']
];
const towerView=(w,h,art,desc)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+desc+'">'+art+'</svg>';
const towerNumber=(x,y,n,ink,size=20)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="'+size+'" font-weight="900" fill="'+ink+'">'+n+'</text>';
const towerSun='<circle r="8" fill="#fff6bb"/>'+range(8).map(i=>'<path d="M0-10V-15" transform="rotate('+i*45+')" stroke="#fff6bb" stroke-width="3"/>').join('');

// Every switch is reversible. Start at every possible finished position
// so a hint never wastes a turn bringing the storm carriage back to zero.
function towerRoutes(expert,goals,keys,step,inverse=keys){
 const queue=goals.slice(),paths=new Map(queue.map(s=>[s,[]])),starts=[];
 for(const s of queue){
  const plan=paths.get(s);
  if(plan.length>=(expert?5:3)&&plan.length<=(expert?16:10))starts.push(s);
  keys.forEach((k,i)=>{
   const v=step(s,k);
   if(paths.has(v))return;
   paths.set(v,[inverse[i],...plan]);queue.push(v)
  })
 }
 return {starts,paths}
}
function towerMoves({starts,paths}){
 return {make:r=>({start:starts[r(starts.length)]}),solve:(c,s)=>paths.get(s).slice()}
}
function towerStorm(expert){
 const keys=towerInputs[0],n=expert?8:6,width=expert?3:2,mask=(1<<n)-1;
 // The low bits represent lit bulbs. The rest indicate the first contact.
 const contacts=range(n).map(i=>range(width).reduce((m,d)=>m|1<<((i+d)%n),0));
 const win=(c,s)=>(s&mask)===mask;
 function step(s,k){
  const i=s>>n;
  if(k==='spark')return s^contacts[i];
  if(k!=='left'&&k!=='right')return null;
  return (s&mask)|((i+(k==='left'?n-1:1))%n)<<n
 }
 const routes=towerRoutes(expert,range(n).map(i=>mask|(i<<n)),keys,step,['right','left','spark']);
 function render(c,s){
  const cx=160,cy=88,head=s>>n;
  const rim=range(n).map(i=>[Math.round(cx+122*Math.sin(i*2*Math.PI/n)),Math.round(cy-62*Math.cos(i*2*Math.PI/n))]);
  const lamps=range(n).filter(i=>s&(1<<i)),tips=range(width).map(i=>(head+i)%n);
  const arc=tips.map(i=>{
   const [x,y]=rim[i],a=x-cx,b=y-cy;
   return '<path d="M160 88l'+(a*.54+6)+' '+(b*.45-5)+' -12 10L'+x+' '+y+'"/>'
  }).join('');
  const art='<ellipse cx="160" cy="88" rx="122" ry="62" fill="none" stroke="#506a84" stroke-width="10"/>'+
   '<ellipse cx="160" cy="88" rx="122" ry="62" fill="none" stroke="#9ac3e0" stroke-width="2" stroke-dasharray="9 6"/>'+
   '<g stroke="#6effec" stroke-width="5" fill="none" stroke-linejoin="round">'+arc+'</g>'+
   '<g transform="translate(160 88)"><circle r="30" fill="#31556f" stroke="#93fff2" stroke-width="3"/>'+
   '<path d="M0-21L-14 3H-3L-9 23L15-5H4L12-21Z" fill="#fff19c" stroke="#ffbd53" stroke-width="2"/></g>'+
   rim.map(([x,y],i)=>{
    const on=lamps.includes(i),active=tips.includes(i);
    return '<g transform="translate('+x+' '+y+')">'+
     (active?'<rect x="-23" y="-23" width="46" height="46" rx="9" stroke="#8fffee" stroke-width="4" fill="#13607c"/>':'')+
     '<circle r="18" fill="'+(on?'#ffd058':'#112344')+'" stroke="'+(on?'#fff4b5':'#829aba')+'" stroke-width="3"/>'+
     (on?'<circle r="13" fill="#ffe998"/>':'')+towerNumber(0,7,i+1,on?'#46284a':'#a8bbd8')+'</g>'
   }).join('');
  const desc='Lit lamps '+(lamps.map(i=>i+1).join(', ')||'none')+'. Connected lamps '+tips.map(i=>i+1).join(', ')+'.';
  const controls=slot('left','↶ Turn','dt-key','Turn anticlockwise')+slot('spark','Spark','dt-key dt-gold','Flip lamps '+tips.map(i=>i+1).join(', '))+slot('right','Turn ↷','dt-key','Turn clockwise');
  return ['<div class="dt-tray">'+towerView(320,176,art,desc)+'<div class="dt-keys">'+controls+'</div></div>',
   lamps.length+' / '+n+' lit · Spark flips '+tips.map(i=>i+1).join(' + ')]
 }
 return {...towerMoves(routes),win,next:(c,s,k)=>step(s,k),render,
  task:'Light every lamp. Turn to move the contacts. Spark flips the '+(expert?'three':'two')+' lamps in mint frames.',
  tip:'Spark, turn once, then spark again. The shared lamps flip twice and stay as they were. Only the two ends change.'}
}

function towerFalls(expert){
 const n=expert?4:3,limit=expert?5:4,goal=Number('2'.repeat(n));
 const keys=['fill',...towerInputs[1].slice(1,n),'drain'];
 const level=(s,i)=>Math.floor(s/10**i)%10;
 function step(s,k){
  const i=keys.indexOf(k);
  if(i<0)return null;
  if(!i)return level(s,0)<limit?s+1:null;
  if(i===n)return level(s,n-1)>=2?s-2*10**(n-1):null;
  return level(s,i-1)&&level(s,i)<limit?s+9*10**(i-1):null
 }
 // Water travels one way, so search the actual incoming edges of each pool.
 const routes=lotusPaths({origin:goal,goal,keys,step,min:expert?5:3,max:expert?16:10});
 function render(c,s){
  const gap=340/(n+1),levels=range(n).map(i=>level(s,i)),dy=110/limit;
  const water=levels.map((v,i)=>{
   const x=gap*(i+1),top=120-dy*v,edge=v===2?'#9ffbe2':'#648fb4';
   return '<g transform="translate('+x+' 0)">'+
    '<rect x="-25" y="6" width="50" height="118" rx="8" fill="#101f3f" stroke="'+edge+'" stroke-width="3"/>'+
    (v?'<rect x="-21" y="'+top+'" width="42" height="'+(120-top)+'" rx="4" fill="'+(v===2?'#2ec4ae':'#368ad7')+'"/>'+
     '<path d="M-21 '+(top+2)+'q7-4 14 0t14 0t14 0" stroke="#c8faff" stroke-width="4" fill="none"/>':'')+
    range(limit-1).map(j=>'<path d="M-23 '+(120-dy*(j+1))+'h8" stroke="#d7efff" stroke-width="2"/>').join('')+
    '<path d="M-30 '+(120-2*dy)+'h60" stroke="#ffe58b" stroke-width="4" stroke-dasharray="7 3"/>'+
    '<rect x="-19" y="130" rx="8" width="38" height="30" fill="'+(v===2?'#91fbe2':'#253254')+'"/>'+
    towerNumber(0,153,v,v===2?'#11263c':'#fff5cc',23)+'</g>'
  }).join('');
  const pipes=keys.map((k,i)=>{
   const x=gap*(i+.5),on=step(s,k)!==null;
   return '<g transform="translate('+x+' 70)"><path d="M-'+gap/2+' 0H'+gap/2+'" stroke="#6785a2" stroke-width="10"/>'+
    '<path d="M-6-7L4 0L-6 7" fill="none" stroke="'+(on?'#a9fff0':'#4e607b')+'" stroke-width="4"/></g>'
  }).join('');
  const buttons=keys.map((k,i)=>{
   const label=!i?'Fill first pool by 1':i===n?'Drain last pool by 2':'Move one from pool '+i+' to pool '+(i+1);
   return slot(k,!i?'+1':i===n?'−2':'→','dt-key'+(!i||i===n?' dt-gold':''),label,step(s,k)===null)
  }).join('');
  return ['<div class="dt-tray dt-pools">'+towerView(340,166,pipes+water,'Pool levels '+levels.join(', ')+'. Gold line at 2.')+
   '<div class="dt-keys">'+buttons+'</div></div>',levels.filter(v=>v===2).length+' / '+n+' at level 2 · Limit '+limit]
 }
 return {...towerMoves(routes),win:(c,s)=>s===goal,next:(c,s,k)=>step(s,k),render,
  task:'Bring every pool to 2. Arrows send one unit right. Add 1 at the start or drain 2 at the end.',
  tip:'Begin at the last pool. If it’s at 3, send in one more unit before draining two. Then work back up the falls.'}
}

function towerShutters(expert){
 const n=expert?5:4,goal='12345'.slice(0,n),keys=towerInputs[2].slice(0,n);
 // A folded strip reverses both the order and the face of its shutters.
 // Digits 1–5 are sunny, letters a–e are the dark sides of the same tiles.
 const face='12345abcde',number=v=>face.indexOf(v)%5+1;
 function step(s,k){
  const end=keys.indexOf(k);
  if(end<0)return null;
  let strip='';
  for(let i=end;i>=0;i--)strip+=face[(face.indexOf(s[i])+5)%10];
  return strip+s.slice(end+1)
 }
 const routes=towerRoutes(expert,[goal],keys,step);
 function render(c,s){
  const places=keys.map((k,i)=>{
   const v=s[i],lit=v<='5',ok=v===goal[i],sun=lit?towerSun:'<path d="M3-14A14 14 0 1 0 14 4Q-6 6 3-14Z" fill="#c1d7ff"/>';
   const rail='<path d="M3 6H49" stroke="#9e8683" stroke-width="5"/><circle cx="26" cy="6" r="5" fill="#ffde85"/>';
   const art=rail+'<path d="M3 12H49V93L26 109L3 93Z" fill="'+(lit?'#f7a241':'#233460')+'" stroke="'+(lit?'#fff3ad':'#809bce')+'" stroke-width="2"/>'+
    '<g transform="translate(26 37)">'+sun+'</g>'+towerNumber(26,88,number(v),lit?'#472035':'#e2ebff',31);
   const label='Turn first '+(i+1)+'. Shutter '+number(v)+(lit?' gold':' dark')+(ok?', in place':'');
   return slot(k,'<b>'+(i+1)+'</b>'+towerView(52,112,art,label)+'<span>↶</span>','dt-door'+(ok?' aligned':''),label)
  }).join('');
  const fit=Array.from(s).filter((v,i)=>v===goal[i]).length;
  return ['<div class="dt-tray dt-shutters">'+places+'</div>',fit+' / '+n+' in place · Aim for '+Array.from(goal).join(' ')]
 }
 return {...towerMoves(routes),win:(c,s)=>s===goal,next:(c,s,k)=>step(s,k),render,
  task:'Turn every shutter gold in number order. Tap one to flip it and all to its left, reversing their order.',
  tip:'Work from the largest number down. Bring it to the left edge, turn it dark there, then flip it into place.'}
}
const towerGames=[towerStorm(false),towerFalls(false),towerShutters(false)];
const expertTowerGames=[towerStorm(true),towerFalls(true),towerShutters(true)];
