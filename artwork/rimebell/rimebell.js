// Scanborn – Rimebell. Re-entrant pose and VFX sampler shared by the player and review.
// Stage units have the two fighters at x=300 and 817. Mirror an entire slot for the other side.
(() => {
'use strict';
const anchors=[[{"bell":[591,1018],"claw":[16,625]},{"bell":[597,1016],"claw":[128,226]},{"bell":[833,1012],"claw":[15,481]},{"bell":[736,962],"claw":[114,955]},{"bell":[555,993],"claw":[34,251]},{"bell":[581,1002],"claw":[386,742]},{"bell":[791,960],"claw":[104,867]},{"bell":[368,799],"claw":[65,450]},{"bell":[538,1006],"claw":[18,438]},{"bell":[584,1017],"claw":[262,895]},{"bell":[569,1007],"claw":[30,652]},{"bell":[698,1006],"claw":[299,1012]},{"bell":[502,994],"claw":[292,119]},{"bell":[839,966],"claw":[18,741]},{"bell":[505,955],"claw":[37,371]}],[{"bell":[287,1085],"claw":[969,385]},{"bell":[270,1011],"claw":[1050,304]},{"bell":[260,1026],"claw":[74,519]},{"bell":[330,1076],"claw":[132,929]},{"bell":[309,1029],"claw":[115,303]},{"bell":[110,807],"claw":[1100,447]},{"bell":[557,1073],"claw":[1066,418]},{"bell":[121,635],"claw":[1115,522]},{"bell":[106,477],"claw":[1069,381]},{"bell":[150,763],"claw":[617,725]},{"bell":[390,1133],"claw":[1121,381]},{"bell":[513,1136],"claw":[1081,779]},{"bell":[125,723],"claw":[1069,238]},{"bell":[146,963],"claw":[1020,408]},{"bell":[289,1009],"claw":[508,711]}]];
const names=['Hover','Draw claw','Ice slash','Follow through','Rising claw','Cross strike','Wind the bell','Release chime','Channel','Block','Flinch','Fallen','Victory','Dive','Focus'];
const rows=[
 ['idle','Idle','idle',0,0,0,0,0,'A gentle hover between turns.',''],
 ['physical','Ice Claw','melee',1,20,100,5,1,'A single sweeping claw cuts three trails of ice.','S'],
 ['energy','Echo Chime','sonic',1,-35,95,5,1,'A ringing shockwave has a 10% chance to freeze.','E'],
 ['jab','Quick Jab','melee',0,5,100,5,.60,'A short, fast strike that takes priority.','J'],
 ['slam','Surge Slam','melee',1,10,80,12,1.5,'A heavy bell slam that acts late.','D'],
 ['breaker','Rift Breaker','melee',1,-55,90,5,1.55,'A two-part blow pierces the target’s defences.','BS'],
 ['spark','Signal Tap','melee',5,30,100,5,.65,'A light strike restores 30 Signal.','B'],
 ['wave','Energy Ripple','sonic',10,10,95,5,.55,'A soft pulse builds Signal for the next move.','R'],
 ['cleave','Rime Rake','melee',15,-15,100,20,1.20,'Three icy strikes with a 20% critical chance.','SBU'],
 ['dash','Flash Strike','melee',20,-20,95,5,1.10,'A rapid dash into a priority slash.','S'],
 ['breach','Mind Prism','melee',30,-25,100,5,.55,'Pierces, then raises both defences on the first hit.','U'],
 ['rush','Pulse Rush','sonic',40,-40,90,5,.85,'Twin chimes travel in quick succession with priority.','PP'],
 ['special','Psychic Bastion','barrier',50,0,0,0,0,'Restores up to 20% HP and guards the next hit.',''],
 ['burst','Resonance Burst','sonic',60,-55,85,10,1.45,'A wide sonic wave has a 10% chance to freeze.','W'],
 ['crash','Titan Crash','melee',80,-65,80,15,2.4,'A rising strike leads into a heavy, late slam.','UD'],
 ['surge','Winter Requiem','surge',0,0,0,0,2,'A psychic peal hits the foe and raises both defences.','Q'],
 ['guard','Guard','guard',0,30,0,0,0,'Braces behind a psychic pane and gains 30 Signal.',''],
 ['hit','Taking damage','hit',0,0,0,0,0,'The shell rocks back, then steadies.',''],
 ['heal','Healing','heal',0,0,0,0,0,'Recovery when an ally or item restores HP.',''],
 ['win','Victory','win',0,0,0,0,0,'Rimebell rises and sounds a final chime.',''],
 ['lose','Defeat','lose',0,0,0,0,0,'The bell falls silent as Rimebell settles.',''],
 ['role','Fortify','barrier',0,-40,0,0,0,'Guards the next hit and restores 15 Signal.','']
];
const tags=['Stance','Basic physical','Basic energy','Tactics','Level 1','Level 1','Level 5','Level 10','Level 15 specialty','Level 20','Level 30 specialty','Level 40','Level 50 • Once per battle','Level 60','Level 80','Signature Surge','Defence','Reaction','Support reaction','Result','Result','Tank role'];
const timings={5:[0,236],8:[0,197,414],11:[0,158],14:[0,376]};
const ends=[2100,1020,990,840,1120,1130,815,924,1320,950,1230,1055,999,1005,1285,3500,1414,760,1212,2400,2312,1270];
const moves=rows.map(([key,name,kind,level,signal,accuracy,crit,power,description,chain],i)=>{
 const self=[12,16,18,21].includes(i),guard=[12,16,21].includes(i),land=chain?(i===15?2050:340):0;
 const hits=chain?(timings[i]||[0]):[],contact=land?(i===15?1.85:1):0;
 const end=ends[i],duration=land?contact+(end-land)/(i===15?740:410):self?end/505:({0:2.1,17:2.4,19:3,20:3.4})[i];
 return {i,key,name,kind,level,signal,accuracy:accuracy||null,crit:crit||null,power:power||null,description,chain,hits,land,tag:tags[i],self,guard,contact,duration,end,
   aliases:({1:['Physical Attack'],2:['Elemental Strike','Energy Attack'],8:['Razor Arc'],10:['Guard Split']})[i]||[]}
});
const tau=Math.PI*2,white='#f8ffff',clamp=u=>Math.max(0,Math.min(1,u));
const ease=(t,a,b)=>{const f=clamp((t-a)/(b-a));return f*f*(3-2*f)};
const pulse=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const random=n=>((Math.sin(n*36.153+4.78)*43232.2)%1+1)%1;
const scale=.263, width=scale*1254;
const frost=['#bcfcff','#51cdff','#5461ed'],opal=['#cafff3','#30f6d1','#3281ed'],psion=['#f0d7ff','#ae89ff','#6850f4'],ruby=['#ffe3fd','#ff72c9','#ad50f8'];
function place(c,x,y,a,angle,size,fn) {
 if(a<.002||size<.002)return;
 c.save();c.translate(x,y);c.rotate(angle);c.scale(size,size);c.globalAlpha*=clamp(a);fn();c.restore();
}
function point(c,pts,color,stroke=0){
 c.beginPath();for(let j=0;j<pts.length;j+=2)c[j?'lineTo':'moveTo'](pts[j],pts[j+1]);
 c.closePath();
 if(stroke){c.strokeStyle=color;c.lineWidth=stroke;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function oval(c,x,y,w,h,col,st=0,rot=0){
 if(w<.01||h<.01)return;
 c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);
 if(st){c.strokeStyle=col;c.lineWidth=st;c.stroke()}else{c.fillStyle=col;c.fill()}
}
function halo(c,x,y,r,color,opacity='99'){
 if(r<=0)return;
 const t=c.createRadialGradient(x,y,0,x,y,r);t.addColorStop(0,color+opacity);t.addColorStop(1,color+'00');
 c.fillStyle=t;c.fillRect(x-r,y-r,2*r,2*r);
}
function star(c,x,y,a,rad,col,r=0){
 place(c,x,y,a,r,rad,()=>{
  point(c,[-1,0,-.19,-.19,0,-1.4,.19,-.19,1,0,.19,.19,0,1.4,-.19,.19],col);
  point(c,[-.75,0,-.11,-.11,0,-1.2,.11,-.11,.75,0,.11,.11,0,1.2,-.11,.11],white)
 })
}
function crystal(c,x,y,angle,h,opal,a=1){
 place(c,x,y,a,angle,h,()=>{
  point(c,[0,-1,-.31,-.26,0,.36,.31,-.26],opal[1]);
  point(c,[0,-1,-.31,-.26,-.08,-.14],opal[0]);
  point(c,[-.08,-.14,0,.36,.31,-.26],opal[2]);
  point(c,[0,-1,-.15,-.5,-.09,-.21],white);
 })
}
function splash(c,x,y,t,col,sz=1){
 if(t<0||t>320)return;
 const q=clamp(t/320),d=1-(1-q)**3;
 place(c,x,y,1-ease(q,.38,1),0,sz,()=>{
  halo(c,0,0,98*(1-q),col[1]);
  star(c,0,0,1-clamp(q*3.2),82*(1-clamp(q*2)),col[0],.32);
  for(let j=0;j<15;j++){
    const z=j*2.4+.6*random(j),r=10+(65+70*random(j+19))*d,dx=Math.cos(z)*r,dy=Math.sin(z)*r*.83+41*q*q;
    if(j%3===1)star(c,dx,dy,1-q,7,col[0],q);
    else crystal(c,dx,dy,z+1.57+q*1.5,(.6+random(j+9))*20*(1-q*.8),col)
  }
 })
}
// An arc consists of three bent, tapered incisions. Draw them as a moving fan.
function rake(c,x,y,t,col,angle,sz){
 const u=clamp((t+92)/225);if(!u||u>=1)return;
 place(c,x,y,pulse(u,0,.28,.6,1),angle,sz,()=>{
  const a=clamp(u*1.48),b=clamp((u-.36)/.64);
  for(let n=-1;n<=1;n++){
   const p=(d,o)=>[-128+241*d+n*12,-68+166*d-330*d*(1-d)+n*23+o];
   const path=(m,color)=>{
    let pts=[];
    for(let j=0;j<=12;j++){let f=j/12;pts.push(...p(b+(a-b)*f,-m*Math.sin(f*Math.PI)))}
    for(let j=12;j>=0;j--){let f=j/12;pts.push(...p(b+(a-b)*f,m*Math.sin(f*Math.PI)))}
    point(c,pts,color)
   };
   path(14,col[2]+'92');path(10,col[1]);path(5,white);
   const [dx,dy]=p(a,0);star(c,dx,dy,1-u,13,col[0],.3)
  }
 })
}
function lines(c,x,y,t,col,n=1){
 if(!t)return;
 place(c,x,y,t,0,1,()=>{
  for(let j=0;j<8;j++){
   let dy=(j-3.5)*29,b=(95+100*random(j+22))*n;
   const grad=c.createLinearGradient(-b,0,0,0);grad.addColorStop(0,col[1]+'00');grad.addColorStop(1,j%2?col[1]:white);
   point(c,[0,dy,-b,dy+7,1,dy+10],grad)
  }
 })
}
// The sound fronts are travelling ellipses, all centred on the actual swinging clapper.
function sound(c,x,y,t,i,col,alt){
 const big=i===15,strong=i===13||big,time=big?480:i===11?156:220,qty=big?6:strong?5:i===7?2:3;
 if(t< -time||t>220)return;
 const dist=Math.hypot(740-x,354-y),size=big?1.57:strong?1.14:i===7?.64:i===11?.73:.9;
 place(c,x,y,pulse(t,-time,-time+23,35,196),Math.atan2(354-y,740-x),1,()=>{
   const front=dist*(1+t/time),span=Math.min(222,Math.max(0,front));
   if(strong&&span>1){
    const p=c.createLinearGradient(front-span,0,front,0);p.addColorStop(0,alt[1]+'00');p.addColorStop(1,alt[0]+'83');
    point(c,[front-span,0,front,-52*size,front,52*size],p)
   }
   for(let n=qty-1;n>=0;n--){
     const dx=front-n*(big?61:47);
     if(dx<=0||dx>dist+30)continue;
     const p=dx/dist,r=(26+p*69)*size,pal=strong&&n%2?alt:col;
     place(c,dx,0,clamp(dx/29)*(1-ease(dx,dist,dist+30))*(1-n*.11),0,1,()=>{
       oval(c,0,0,r*.36,r,pal[2]+'87',11);
       oval(c,0,0,r*.36,r,pal[1],6.6);
       oval(c,0,0,r*.36,r,white,2.6);
       if(n%2===0)for(const s of [-1,1])star(c,0,r*s,.92,8,pal[0],0);
     })
   }
 })
}
function gather(c,x,y,t,a,col,n=1){
 place(c,x,y,a,0,n,()=>{
   halo(c,0,0,66,col[1]);oval(c,0,0,18,18,col[0]+'aa');
   star(c,0,0,.95,20,col[0],t/350);
   for(let j=0;j<8;j++){
    const u=(t/550+j/8)%1,z=j*2.4+t/500,r=83-66*u;
    star(c,r*Math.cos(z),r*Math.sin(z),Math.sin(u*Math.PI),6,col[0],z)
   }
 })
}
// Psychic screen. Three facets unfold around a central, eye-shaped ice lens.
function barrier(c,x,y,a,t,pal,variant=0,flash=0){
 if(a<.002)return;
 const [l,m,d]=pal;
 const panels=variant===1?[-1,1,0]:[0];
 const size=(variant===2?1.17:variant===1?1.09:.94)*(.45+.55*a);
 place(c,x,y,a,-.08,size,()=>{
  halo(c,12,0,147,m,'64');
  for(const j of panels){
   place(c,-43*Math.abs(j),j*84,j?.65:1,j*.55,j?.63:1,()=>{
    const p=[-12,-136,50,-80,54,58,-4,137,-60,64,-68,-61];
    const grad=c.createLinearGradient(-65,-80,53,40);
    grad.addColorStop(0,l+'42');grad.addColorStop(.49,m+'6f');grad.addColorStop(.51,d+'50');grad.addColorStop(.84,m+'a2');grad.addColorStop(1,l+'d9');
    point(c,p,grad);
    for(let j=0;j<6;j++){
     const k=j*2,n=(k+2)%12;
     point(c,[0,0,p[k],p[k+1],p[n],p[n+1]],j%2?l+'26':d+'28');
    }
    point(c,p,d+'ba',8);point(c,p,l,4);
    point(c,p.map(x=>x*.82),white+'be',1.6);
    const ph=(t/440%1);
    oval(c,-2,0,26*ph,73*ph,l+Math.floor(220*(1-ph)).toString(16).padStart(2,'0'),2);
    point(c,[-3,-47,17,0,-2,48,-22,0],d);point(c,[-3,-47,17,0,-2,48,-22,0],l,3);
    star(c,-2,1,.95,16,l,0);
    if(flash>0){
     point(c,p,white+Math.round(flash*110).toString(16).padStart(2,'0'));
     star(c,43,-14,flash,30,l);
    }
    star(c,49,-79,.96,11,l,.1);
   })
  }
 })
}
function corona(c,x,y,a,t,col,n=1){
 if(a<=0)return;
 place(c,x,y,a,0,n,()=>{
   const r=157+9*Math.sin(t/180);
   halo(c,0,0,202,col[1],'5a');
   for(let j=0;j<2;j++){
    oval(c,0,0,r-4*j,r-4*j,j?white+'80':col[1],j?1.5:4);
    oval(c,0,0,164,52,col[0],2,t/1600+j*1.7)
   }
   for(let j=0;j<8;j++){
     const b=t/1010+j*Math.PI/4,d=r+6;
     crystal(c,Math.cos(b)*d,Math.sin(b)*d,b+1.57,22,col)
   }
 })
}
function mend(c,x,y,a,t){
 if(a<=0)return;
 place(c,x,y,a,0,1,()=>{
   oval(c,0,119,111,23,'#72ffdb',3);
   for(let j=0;j<8;j++){
    const p=(t/840+j/8)%1,dy=122-p*243,dx=(j%2?1:-1)*(46+85*random(j+26));
    place(c,dx,dy,Math.sin(Math.PI*p),0,.75+.4*random(j),()=>{
     halo(c,0,0,25,'#2cedb0');
     point(c,[-3,-10,3,-10,3,-3,10,-3,10,3,3,3,3,10,-3,10,-3,3,-10,3,-10,-3,-3,-3], '#acffe3')
    })
   }
 })
}
function quake(c,x,y,ms,col){
 const p=clamp(ms/430);if(!p||p===1)return;
 place(c,x,y,1-ease(p,.34,1),0,1,()=>{
  oval(c,0,0,18+182*Math.sqrt(p),5+p*26,col[0],4*(1-p));
  for(let j=-3;j<=3;j++){
   const delay=Math.abs(j)*.065,v=clamp((p-delay)/.47),h=(39+random(j+10)*49)*(1-(1-v)**3);
   if(h>1)crystal(c,j*36,-h*.26,j*.24,h,col)
  }
 })
}
function sample(i,ms,radiant=false){
 const m=moves[i],hit=ms-m.land,last=m.hits.at(-1)||0,pass=[],over=[],col=radiant?opal:frost,alt=radiant?ruby:psion;
 let k=0,x=300,y=350+4*Math.sin(ms*tau/2100),ghost=0;
 const window=(...p)=>pulse(ms,...p),origin=(q,key='bell')=>{
   const [u,v]=anchors[+radiant][q][key];return [x+(627-u)*scale,y+(v-627)*scale]
 };
 if(ms<0||i===0){/* idle */}
 else if(m.kind==='melee'){
  const swift=i===9||i===3,slam=i===4||i===14;
  const start=swift?173:106,reach=i===3?245:i===6?252:i===10?284:274;
  let turn=0;
  for(let j=1;j<m.hits.length;j++)if(hit>=m.hits[j]-105)turn=j;
  const code=m.chain[turn],t=hit-m.hits[turn],end=hit-last;
  const wind=window(0,105,start,270),dash=window(start,329,365+last,694+last);
  const h=code==='U'?41:code==='D'?64:14;
  const bounce=window(79,235,249,365);
  const back=window(388+last,503+last,551+last,744+last);
  x+=reach*dash-17*wind-26*back;
  if(code==='B'&&!radiant)x+=61*pulse(t,-80,-17,34,102);
  y-=h*bounce+(slam?22:9)*back;
  if(turn&&t<0){x-=32*pulse(t,-107,-70,-49,1);if(code==='D')y-=60*pulse(t,-106,-69,-42,6)}
  const prep=code==='U'?3:code==='D'?6:code==='B'?9:1,contact=code==='U'?4:code==='D'?13:code==='B'?5:2;
  const follow=code==='U'?8:code==='D'?6:code==='B'?9:3;
  k=ms<50?0:t< -62?prep:t<59?contact:t<149?follow:end<265?6:0;
  if(code==='U')y+=17*pulse(t,-119,-77,-54,45);
  if(swift)ghost=.7*window(start,226,310,350);
  pass.push(c=>lines(c,x-42,y,dash*window(start,start+66,320+last,435+last),col,i===9?1.5:.78));
  for(let j=0;j<m.hits.length;j++){
   const z=hit-m.hits[j],key=m.chain[j];if(z< -120||z>450)continue;
   const px=714,py=key==='U'?300:key==='D'?408:key==='B'?384:320;
   const size=(i===3?.63:i===6?.56:i===14?1.07:i===8?.81:.96);
   if(key==='S'||key==='J'||key==='U'||(key==='B'&&!radiant)){
    over.push(c=>rake(c,px,py+18,z,col,key==='U'?-1.51:key==='B'?-1.13:.09,size))
   }else if(key==='B'&&radiant){
    over.push(c=>{if(z>0&&z<151)oval(c,px,py,16+z*.16,30+z*.33,opal[0],3)})
   }
   if(key==='D')pass.push(c=>quake(c,px,495,z,col));
   over.push(c=>splash(c,px,py,z,col,size))
  }
  if(i===10){
    const shield=window(490,710,931,1190);
    if(shield>0){k=ms<973?8:0;over.push(c=>barrier(c,x+148,y,shield,ms,alt))}
  }
 }else if(m.kind==='sonic'){
  const release=hit-(i===11?158:0);
  k=ms<34?0:ms<116?6:release<38?7:release<160?6:0;
  x+=14*window(80,134,178,235)-17*window(185,300,417+last,623+last);
  y-=17*window(17,155,326+last,610+last);
  const [u,v]=origin(k);
  over.push(c=>gather(c,u,v,ms,window(42,135,279+last,363+last),alt,i===13?1.15:.75));
  for(const offset of m.hits){
   const z=hit-offset;
   over.push(c=>{sound(c,u,v,z,i,i===7?col:alt,col);splash(c,742,354,z,alt,i===13?.96:i===11?.6:.74)})
  }
 }else if(i===15){
  // Signature Surge begins on the regular 2050 ms combat clock.
  const rise=window(90,645,1530,2180),channel=window(220,641,1435,1860);
  x-=9*rise;x+=35*window(1330,1550,1640,1780)-22*window(1690,1950,2220,2630);
  y-=24*rise;
  k=ms<98?0:ms<345?6:ms<1160?14:ms<1485?8:ms<2170?7:ms<2300?6:ms<3000?9:0;
  const [u,v]=origin(k);
  pass.push(c=>corona(c,x,y,channel,ms,alt,1));
  over.push(c=>{
   gather(c,u,v,ms,window(236,714,1560,1900),alt,1.07+.15*Math.sin(ms/54));
   if(ms>1220&&ms<1630){
    const age=clamp((ms-1220)/410);oval(c,u,v,87*(1-age),87*(1-age),col[0],3)
   }
   sound(c,u,v,hit,i,alt,col);
   splash(c,740,350,hit,alt,1.24);
   if(hit>22&&hit<436){
    const v=(hit-22)/414;
    place(c,742,354,1-ease(v,.14,1),0,1,()=>{
      oval(c,0,0,143*Math.sqrt(v),143*Math.sqrt(v),col[0],4*(1-v));
      for(let j=0;j<10;j++){
       const a=j*tau/10+.36,d=44+98*Math.sqrt(v);
       crystal(c,d*Math.cos(a),d*Math.sin(a),a+1.57,33*(1-v),col)
      }
    })
   }
   barrier(c,x+148,y,window(2290,2460,2820,3120),ms,alt,1)
  })
 }else if(i===16||i===21||i===12){
  const bastion=i===12,fortify=i===21,impact=bastion?549:fortify?601:520;
  const flash=window(impact-16,impact+19,impact+35,impact+181),a=window(36,201,bastion?750:856,bastion?977:1122);
  k=ms<43?0:ms<211||bastion&&ms<447?8:ms<(bastion?836:956)?9:0;
  x-=14*window(impact-22,impact+56,impact+84,impact+207);
  y-=10*window(10,140,422,600);
  if(bastion||fortify)pass.push(c=>corona(c,x,y,a,ms,fortify?col:alt,.96));
  over.push(c=>{
   if(bastion)mend(c,x,y,window(37,162,587,831),ms);
   barrier(c,x+153,y,a,ms,fortify?col:alt,bastion?2:fortify?1:0,flash);
   if(flash)for(let j=0;j<6;j++)star(c,x+173+35*Math.sin(j),y+(j-2)*38,flash,9,alt[0])
  })
 }else if(i===17){
  k=ms<188?10:ms<341?6:0;x-=43*window(0,58,122,357);y-=12*window(0,56,96,302)
 }else if(i===18){
  k=ms<54?0:ms<781?14:0;
  y-=16*window(0,350,720,1090);
  over.push(c=>mend(c,x,y,window(56,211,695,1027),ms))
 }else if(i===19){
  k=ms<116?0:ms<306?14:12;
  y-=24*window(211,467,522,858);
  const [u,v]=origin(k);
  over.push(c=>{
   for(let j=0;j<7;j++)star(c,x+(j%2?1:-1)*(102+random(j+9)*52),y-35-random(j)*117,window(284+j*58,420+j*58,604+j*58,823+j*58),10,col[0],ms/780);
   gather(c,u,v,ms,window(350,460,601,888),alt,.75)
  })
 }else if(i===20){
  k=ms<238?10:ms<383?6:11;x-=26*window(0,77,190,420);y+=18*ease(ms,146,576);if(ms>652)y=369
 }
 function draw(list){return g=>{g.save();for(const f of list)f(g);g.restore()}}
 return {i,k,x,y,radiant,ms,ghost,under:draw(pass),over:draw(over)}
}
function rig(radiant=false){
 const dim=radiant?296:442;
 return {name:'Rimebell',radiant,columns:5,names,moves,dims:names.map(()=>[dim,dim]),
  frame(m,t,g,d,i=m.i){
    const ms=m.contact?(t<m.contact?t/m.contact*m.land:m.land+(t-m.contact)*(i===15?740:410)):
      i===17?(t-.88)*500:i===20?(t-.68)*850:i===19?t*800:i===0?t*1000:t*505;
    const s=sample(i,ms,radiant);
    return {ownEffects:true,k:s.k,x:s.x,y:radiant?s.y:s.y+width/2-146,centerY:s.y,width,height:width,rightInset:width/2,hit:m.contact,ghost:s.ghost,under:[()=>s.under(g)],fx:[()=>s.over(g)]};
  }}
}
const base=rig();
window.ScanbornStills?.register(base.name,moves,names,base.dims,base.frame,()=>rig(true));
})();
