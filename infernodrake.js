// Infernodrake • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Infernodrake',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Flame Claw","kind":"melee","duration":2.4,"mode":"slash","contact":1.15},
 {"name":"Inferno Blast","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.91},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.26},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.15},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.91},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Razor Arc","kind":"multi","duration":3,"mode":"rake","contact":1.55},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.76},
 {"name":"Obsidian Fang","kind":"melee","duration":2.5,"mode":"split","contact":1.15},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":1.02},
 {"name":"Inferno Burst","kind":"ranged","duration":3.35,"mode":"inferno","contact":1.74},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.74},
 {"name":"Obsidian Descent","kind":"melee","duration":3.1,"mode":"crash","contact":1.26},
 {"name":"Obsidian Eruption","kind":"howl","duration":3.8,"mode":"signature","contact":1.78},
 {"name":"Obsidian Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","roar","rest","inhale","breath","hover","dive","slam","rear","ready"],[[442,400],[442,301],[442,346],[442,353],[442,346],[442,359],[442,361],[442,343],[442,371],[442,404],[442,385],[442,181],[442,420],[442,323],[442,407],[442,400],[442,311],[442,442],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function embers(x,y,t,power=1,hue='fire'){let a=C(power);if(!a)return;g.save();g.globalAlpha=a;let isWater=hue==='water',isHeal=hue==='heal';let co=isWater?'#67d9ff':isHeal?'#74f4a7':'#ff8b3b',cc=isWater?'#d5f8ff':isHeal?'#e0ffb0':'#ffedb1';glow(x,y,65*a,isHeal?'#45fa7544':isWater?'#51bcff44':'#ff651d44');
 for(let i=0;i<32;i++){let f=(t*1.2+rand(i+5))%1,ang=TAU*rand(i+40)+t*2.2,rr=68*(1-f)+8;let sx=x+Math.cos(ang)*rr,sy=y+Math.sin(ang)*rr*.70;g.globalAlpha=a*Math.sin(Math.PI*f);line(sx,sy,sx+Math.cos(ang)*10,sy+Math.sin(ang)*10,i%3?co:cc,1.9);ellipse(sx,sy,2,2,cc)}g.restore();}
function streaks(x,y,t,a,color='#ff8d44'){if(!a)return;g.save();g.globalAlpha=a;for(let i=0;i<22;i++){let px=x-60-rand(i+4)*270,py=y-100+rand(i+53)*190,l=35+rand(i+80)*150;let d=g.createLinearGradient(px-l,py,px,py);d.addColorStop(0,'transparent');d.addColorStop(1,i%4===0?'#fff4c4':color);line(px-l,py,px,py,d,1+rand(i+11)*3)}g.restore()}
function sparkBurst(x,y,t,hit,kind='fire',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#70dcff':guard?'#ffd3a0':'#ff9b45',hi=water?'#defaff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'70,195,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'190,240,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#ff4e1b88');d.addColorStop(.55,'#ffb04d');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#ffbc6b',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#ffd1a1',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function fireball(x,y,t,a,size=1,kind='fire',dir=1){
 if(a<=0)return;g.save();g.translate(x,y);g.scale(dir*size,size);g.globalAlpha=C(a);g.globalCompositeOperation='screen';let water=kind==='water';let color=water?'#36aee7':'#ff651f',hot=water?'#b5eeff':'#ffd56f',white=water?'#ecfdff':'#fff9db';glow(0,0,75,color+'66');
 let d=g.createLinearGradient(-130,0,32,0);d.addColorStop(0,'transparent');d.addColorStop(.4,color+'75');d.addColorStop(.77,hot);d.addColorStop(1,white);
 path('M-130 1 Q-77 -26 -43 -15 Q-61 -38 -13 -22 Q28 -39 43 0 Q28 35 -13 23 Q-55 42 -41 13 Q-82 31 -130 1Z',d);
 let r=g.createRadialGradient(14,-5,0,7,0,29);r.addColorStop(0,white);r.addColorStop(.48,hot);r.addColorStop(1,color);ellipse(6,0,33,24,r);
 for(let i=0;i<14;i++){let f=(t*4+rand(i))%1;let tx=-15-f*(55+rand(i+13)*65),ty=(rand(i+22)-.5)*52*f;g.globalAlpha=a*(1-f);line(tx,ty,tx-10-rand(i)*12,ty+2,i%3?hot:white,2.4)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#ffbe70':'#ff7834',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#ff6a2333');g.restore()}
function flameJet(x1,y1,x2,y2,t,a,size=1){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const len=x2-x1,dy=y2-y1;
 for(let j=0;j<4;j++){let w=(40-j*9)*size,d=g.createLinearGradient(x1,y1,x2,y2);d.addColorStop(0,j===3?'#ffffe3':'#ffdd6f');d.addColorStop(.42,j===3?'#fff3b8':'#ff6825');d.addColorStop(1,'transparent');
 let phase=Math.sin(t*29+j*1.5),k=Math.cos(t*19+j*.7);
 path(`M${x1} ${y1-6} Q${x1+len*.35} ${y1-w*(.7+.15*phase)} ${x1+len*.63} ${y1+dy*.6-w*(.5+.12*k)} Q${x1+len*.91} ${y2-w*.65} ${x2+15} ${y2} Q${x1+len*.66} ${y1+dy*.62+w*.8} ${x1+len*.36} ${y1+w*.62}Z`,d);}
 for(let i=0;i<30;i++){let f=(t*2.3+rand(i))%1;let sx=x1+f*len,sy=y1+f*dy+(rand(i+36)-.5)*70*f*size;g.globalAlpha=a*(1-f*.7);line(sx,sy,sx-9-rand(i+3)*20,sy+3,'#ffe8a0',2.3)}g.restore();}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function eruption(t,hit,x,size){
 g.save();g.translate(x,514);g.scale(size,size);
 for(let j=-3;j<=3;j++){
 let u=t-hit-.043*Math.abs(j);if(u<0||u>1.1)continue;let a=P(u,0,.13,.52,1.03);
 g.save();g.translate(j*48,3*Math.abs(j));g.rotate(j*.094);let h=(225-32*Math.abs(j)+rand(j+10)*54)*a;
 glow(0,-h*.28,102*a,'#ff7216c0');
 path('M-32 0 L-17 '+(-.72*h)+' L6 '+(-h)+' L28 '+(-h*.4)+' L36 0Z','#241e2b','#ff8229',3);
 path('M-24 -1 L6 '+(-h)+' L12 '+(-.30*h)+'Z','#594156');
 path('M1 0 L-7 '+(-.32*h)+' L12 '+(-.55*h)+' L6 '+(-h*.8),'','#ffbb43',3);
 g.restore()
 }
 let v=t-hit;if(v>=0&&v<.95){g.globalAlpha=1-v;for(let i=0;i<54;i++){let px=(rand(i+1)-.5)*(130+430*v),py=-v*(320+rand(i+97)*610)+730*v*v;if(py<0){let k=4+rand(36+i)*8;g.save();g.translate(px,py);g.rotate(9*v+i);path('M-5 0 L0 -'+k+' L5 3 Z',i%3?'#392739':'#fc6f29','#ffb552',1);g.restore()}}}g.restore()
}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'){
  let mode=spec.mode,heavy=mode==='inferno'||mode==='resonance',prep=heavy?.9:.70,release=prep+.12,arrive=heavy?prep+.84:prep+.57,finish=arrive+.38;
  if(mode==='pulse'){prep=.46;release=.57;arrive=1.02;finish=1.33}
  if(t>=.28&&t<prep)pose=t<prep*.72?'wind-up':'heat';
  if(t>=prep&&t<finish)pose='ranged';if(t>=finish&&t<finish+.19)pose='return-flap';
  let a=P(t,.24,.48,prep,release+.10);x-=18*a;y+=0;
  let move=R(t,release,arrive),active=t>=release&&t<=arrive;
  fx.push(()=>embers(x+136,y-12,t,a,'fire'));
  if(mode==='inferno'){let z=P(t,release,release+.14,arrive+.10,arrive+.40);fx.push(()=>flameJet(x+168,y+2,tx-65,ty-10,t,z,1.4));}
  else if(mode==='resonance'||mode==='ripple'){if(active)fx.push(()=>energyRings(lerp(x+168,tx-60,move),y+2,t,1,mode==='resonance'?1.4:.85,mode));}
  else if(active)fx.push(()=>fireball(lerp(x+168,tx-63,move),lerp(y+2,ty-12,move),t,1,mode==='pulse'?.78:1.0));
  hit=arrive;fx.push(()=>sparkBurst(tx-48,ty-20,t,hit,'fire',heavy?1.35:.9));if(heavy)fx.push(()=>sparkBurst(tx-48,ty-20,t,hit+.15,'fire',1.03));
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=mode==='slam'||mode==='crash',fast=mode==='quick'||mode==='dash'||mode==='tap';
  let a=fast?.58:heavy?.96:.80,contact=fast?.91:heavy?1.26:1.15,ret=contact+.22,done=ret+.52;
  if(mode==='dash'){a=.49;contact=.76;ret=.91;done=1.44}
  let f=R(t,a,contact)*(1-R(t,ret,done)),p=P(t,.26,.52,a,a+.08);
  let amount=mode==='quick'||mode==='tap'?308:heavy?290:283;x=300-22*p+amount*f;
  y=378-(heavy?(mode==='crash'?110:86):47)*Math.sin(Math.PI*R(t,a,contact))*(1-R(t,ret,done));
  if(t>=.28&&t<a)pose='wind-up';if(t>=a&&t<contact)pose=mode==='quick'||mode==='tap'?'rush':(heavy?'lunge-down':'rush');if(t>=contact&&t<ret)pose=mode==='quick'?'bite-closed':heavy?'braced':mode==='dash'?'rake':'rake';if(t>=ret&&t<done)pose='return-flap';
  ghost=P(t,a,a+.09,contact,contact+.16)*.7;hit=contact;
  if(mode==='slash'&&t>=a+.11&&t<contact)pose='rake';if(mode==='slash')fx.push(()=>slash(tx-72,ty-18,t,hit,'normal',1.3));
  if(mode==='dash')fx.push(()=>{g.save();g.globalAlpha=P(t,.34,.50,.77,1.13);glow(x-61,y,155,'#ff902eaa');streaks(x,y,t,ghost,'#ffda78');g.restore()});
  if(mode==='quick'||mode==='tap'){if(t>=contact-.12&&t<ret)pose='rake'}
  if(mode==='split'){
   if(t>=a&&t<contact)pose='launch';
   if(t>=contact&&t<ret+.12)pose='bite-closed';
   fx.push(()=>fangs(t,tx-78,ty-1,hit-.35,.78))
  }
  if(heavy){
   const crash=mode==='crash',lift=crash?.55:.64,peak=crash?.92:.88;
   if(t>=lift&&t<peak)pose=crash?'air':'rear';
   if(t>=peak&&t<contact)pose=crash?'dive':'rush';
   if(t>=contact&&t<ret+.10)pose='impact';
   y=378-(crash?126:64)*R(t,lift,peak)*(1-R(t,peak+.03,contact));
   x=300+283*R(t,lift,contact)*(1-R(t,ret+.03,done));ghost=0;
   if(crash)fx.push(()=>eruption(t,contact,tx-75,.63));
  }
  if(mode==='tap'){fx.push(()=>sparkBurst(tx-65,ty-15,t,hit,'fire',.65));}
  else if(mode==='breaker'){fx.push(()=>slash(tx-50,ty-16,t,hit,'normal',mode==='breaker'?1.20:1));fx.push(()=>fracture(tx-40,ty-10,t,hit,mode==='breaker'?1.12:.85));}
  else if(heavy){fx.push(()=>sparkBurst(tx-35,515,t,hit,'fire',mode==='crash'?1.5:1.2));fx.push(()=>sparkBurst(tx-45,ty-12,t,hit,'fire',1.0));}
  else if(mode==='dash')fx.push(()=>slash(tx-55,ty-16,t,hit,'normal',1.1));
  fx.push(()=>sparkBurst(tx-50,ty-15,t,hit,'fire',fast?.65:1));if(heavy)fx.push(()=>{let u=C((t-hit)/.48);if(t>=hit&&u<1){g.save();g.globalAlpha=1-u;ring(tx-35,515,12+180*u,4+45*u,'#ffb870',4*(1-u)+1);g.restore()}});
 }
 else if(spec.kind==='multi'){
  const sig=spec.mode==='signature',start=sig?.80:.52,h1=sig?1.18:.90,h2=sig?1.93:1.55,end=sig?2.67:2.20;
  let f1=R(t,start,h1)*(1-R(t,h1+.15,h1+.42)),f2=R(t,h1+.42,h2)*(1-R(t,h2+.18,end));
  x=300+255*Math.max(f1,f2)+(sig?65*P(t,h2-.10,h2,h2+.19,h2+.45):46*P(t,h2-.10,h2,h2+.19,h2+.45));y=378-42*Math.sin(Math.PI*Math.max(f1,f2))-10*P(t,.26,.50,start,start+.15);
  if(t>=.26&&t<start)pose='charge';if(t>=start&&t<h1+.20)pose='rush';if(t>=h1+.20&&t<h1+.42)pose='return-flap';if(t>=h1+.42&&t<h2)pose='rush';if(t>=h2&&t<h2+.26)pose=sig?'bite-closed':'lunge-down';if(t>=h2+.26&&t<end)pose='return-flap';
  if(t>=h1-.09&&t<h1+.2||t>=h2-.1&&t<h2+.26)pose='rake';
  fx.push(()=>{for(let h of [h1,h2]){let u=(t-h+.04)/.4;if(u>=0&&u<1){g.save();g.globalAlpha=Math.sin(u*Math.PI);glow(tx-64,ty-20,148,'#ff9827aa');for(let i=-1;i<=1;i++){g.save();g.translate(tx-60+i*24,ty-10);g.scale(h===h1?1:-1,1);path('M-96 -110 Q-18 -6 79 82 Q-38 7 -96 -110','#ffefb6','#fa8225',3);g.restore()}g.restore()}}});
  ghost=.78*Math.max(f1,f2);
  fx.push(()=>embers(x+90,y-15,t,P(t,.24,.50,start,start+.12),'fire'));
  fx.push(()=>slash(tx-48,ty-15,t,h1,'normal',sig?1.35:1));fx.push(()=>sparkBurst(tx-44,ty-15,t,h1,'fire',.85));
  if(sig){fx.push(()=>fangs(t,tx-20,ty-17,h2-.36,1.08));fx.push(()=>sparkBurst(tx-24,ty-12,t,h2,'fire',1.4));}
  else{fx.push(()=>slash(tx-40,ty-14,t,h2,'reverse',1.15));fx.push(()=>sparkBurst(tx-42,ty-15,t,h2,'fire',1));}
  const r1=P(t,h1,h1+.09,h1+.13,h1+.35),r2=P(t,h2,h2+.09,h2+.16,h2+.40);tx+=25*r1+37*r2;ty-=10*Math.max(r1,r2);
  hit=h2; 
 }
 else if(spec.kind==='howl'){
  pose=t<.30?'idle-mid':t<.62?'charge':t<1.32?'rear':t<2.31?'impact':t<2.61?'braced':t<3.18?'victory-settle':'idle-mid';
  
  hit=1.78;
  fx.push(()=>{let a=P(t,.34,.85,1.30,1.45);embers(335,337,t,a);risingParticles(t,300,410,a);sparkBurst(398,512,t,1.32,'fire',.72);
   for(let i=0;i<6;i++){const h=1.33+.077*i,u=(t-h)/.62;if(u>0&&u<1){g.save();g.globalAlpha=1-u;let xx=395+i*65;line(xx,516,xx+28,498,'#fc6823',6);line(xx+28,498,xx+65,516,'#ffdb70',3);glow(xx,509,53,'#ff641aab');g.restore()}}
   eruption(t,hit,tx-42,1);sparkBurst(tx-49,ty+5,t,hit,'fire',1.09);
  })
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  
  fx.push(()=>sparkBurst(390,350,t,1.12,'guard',.70));
  
 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';
  
  fx.push(()=>sparkBurst(355,354,t,h,'water',.82)); 
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378;
  pose=t<.34?idle(t):t<.66?'idle-up':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;
  
  fx.push(()=>sparkBurst(355,354,t,h,'water',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:16,rear:17,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?9:0),width:[338,372,365,385,385,368,362,348,354,345,390,385,340,390,340,323,373,338,346][k],hit,ghost,fx,under};
});
