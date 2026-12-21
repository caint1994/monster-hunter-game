// Tideclaw • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Tideclaw',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Fin Snap","kind":"melee","duration":2.4,"mode":"slash","contact":1.15},
 {"name":"Bubble Jet","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.91},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.26},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.15},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.91},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Tidal Bastion","kind":"multi","duration":3,"mode":"rake","contact":1.35},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.76},
 {"name":"Tidal Pincer","kind":"melee","duration":2.5,"mode":"split","contact":1.15},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":1.02},
 {"name":"Healing Wave","kind":"ranged","duration":3.35,"mode":"inferno"},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.74},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.26},
 {"name":"Tidal Vice","kind":"howl","duration":3.8,"mode":"signature","contact":1.71},
 {"name":"Crossed Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","cheer","rest","charge","release","jump","landing","spread","clap","ready"],[[442,438],[442,275],[442,328],[442,300],[442,300],[442,308],[442,397],[442,417],[442,439],[411,442],[416,442],[442,161],[376,442],[442,359],[342,442],[442,340],[442,409],[442,431],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function embers(x,y,t,power=1,hue='water'){let a=C(power);if(!a)return;g.save();g.globalAlpha=a;let isWater=hue==='water',isHeal=hue==='heal';let co=isWater?'#67d9ff':isHeal?'#74f4a7':'#ff8b3b',cc=isWater?'#d5f8ff':isHeal?'#e0ffb0':'#ffedb1';glow(x,y,65*a,isHeal?'#45fa7544':isWater?'#51bcff44':'#ff651d44');
 for(let i=0;i<32;i++){let f=(t*1.2+rand(i+5))%1,ang=TAU*rand(i+40)+t*2.2,rr=68*(1-f)+8;let sx=x+Math.cos(ang)*rr,sy=y+Math.sin(ang)*rr*.70;g.globalAlpha=a*Math.sin(Math.PI*f);line(sx,sy,sx+Math.cos(ang)*10,sy+Math.sin(ang)*10,i%3?co:cc,1.9);ellipse(sx,sy,2,2,cc)}g.restore();}
function streaks(x,y,t,a,color='#3fe1ff'){if(!a)return;g.save();g.globalAlpha=a;for(let i=0;i<22;i++){let px=x-60-rand(i+4)*270,py=y-100+rand(i+53)*190,l=35+rand(i+80)*150;let d=g.createLinearGradient(px-l,py,px,py);d.addColorStop(0,'transparent');d.addColorStop(1,i%4===0?'#fff4c4':color);line(px-l,py,px,py,d,1+rand(i+11)*3)}g.restore()}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#70dcff':guard?'#ffd3a0':'#ff9b45',hi=water?'#defaff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'70,195,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'190,240,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#007afa88');d.addColorStop(.55,'#22dafa');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#76efff',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function fireball(x,y,t,a,size=1,kind='water',dir=1){
 if(a<=0)return;g.save();g.translate(x,y);g.scale(dir*size,size);g.globalAlpha=C(a);g.globalCompositeOperation='screen';let water=kind==='water';let color=water?'#36aee7':'#ff651f',hot=water?'#b5eeff':'#ffd56f',white=water?'#ecfdff':'#fff9db';glow(0,0,75,color+'66');
 let d=g.createLinearGradient(-130,0,32,0);d.addColorStop(0,'transparent');d.addColorStop(.4,color+'75');d.addColorStop(.77,hot);d.addColorStop(1,white);
 path('M-130 1 Q-77 -26 -43 -15 Q-61 -38 -13 -22 Q28 -39 43 0 Q28 35 -13 23 Q-55 42 -41 13 Q-82 31 -130 1Z',d);
 let r=g.createRadialGradient(14,-5,0,7,0,29);r.addColorStop(0,white);r.addColorStop(.48,hot);r.addColorStop(1,color);ellipse(6,0,33,24,r);
 for(let i=0;i<14;i++){let f=(t*4+rand(i))%1;let tx=-15-f*(55+rand(i+13)*65),ty=(rand(i+22)-.5)*52*f;g.globalAlpha=a*(1-f);line(tx,ty,tx-10-rand(i)*12,ty+2,i%3?hot:white,2.4)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#abffff':'#28c4f5',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#ff6a2333');g.restore()}
function flameJet(x1,y1,x2,y2,t,a,size=1){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;const len=x2-x1,dy=y2-y1;
 for(let j=0;j<4;j++){let w=(40-j*9)*size,d=g.createLinearGradient(x1,y1,x2,y2);d.addColorStop(0,j===3?'#ffffe3':'#ffdd6f');d.addColorStop(.42,j===3?'#fff3b8':'#ff6825');d.addColorStop(1,'transparent');
 let phase=Math.sin(t*29+j*1.5),k=Math.cos(t*19+j*.7);
 path(`M${x1} ${y1-6} Q${x1+len*.35} ${y1-w*(.7+.15*phase)} ${x1+len*.63} ${y1+dy*.6-w*(.5+.12*k)} Q${x1+len*.91} ${y2-w*.65} ${x2+15} ${y2} Q${x1+len*.66} ${y1+dy*.62+w*.8} ${x1+len*.36} ${y1+w*.62}Z`,d);}
 for(let i=0;i<30;i++){let f=(t*2.3+rand(i))%1;let sx=x1+f*len,sy=y1+f*dy+(rand(i+36)-.5)*70*f*size;g.globalAlpha=a*(1-f*.7);line(sx,sy,sx-9-rand(i+3)*20,sy+3,'#ffe8a0',2.3)}g.restore();}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function surf(x,y,t,h,k=1){
 let u=(t-h)/.82;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=1-u;
 ring(0,0,44+188*u,8+32*u,'#96ffff',4);ring(0,2,20+145*u,5+26*u,'#34c7ff',5);
 for(let i=0;i<48;i++){let a=rand(i+10)*2-1,l=(120+rand(i)*500)*u-560*u*u;if(l>0){let z=(33+u*190)*a;ellipse(z,-l,2+rand(i)*4,3+rand(i)*7,i%3?'#5adaff':'#d3ffff')}}
 g.restore()
}
function vice(x,y,t,h,scale=1,vertical=false){
 let u=t-h;if(u<-.7||u>.55)return;
 let a=P(u,-.70,-.41,.14,.53),gap=170-158*R(u,-.29,0);
 g.save();g.translate(x,y);g.scale(scale,scale);if(vertical)g.rotate(Math.PI/2);g.globalAlpha=a;
 for(let d of [-1,1]){g.save();g.scale(d,1);g.translate(gap,0);let grad=g.createLinearGradient(0,-130,80,130);grad.addColorStop(0,'#ccffff');grad.addColorStop(.4,'#36dcf5');grad.addColorStop(1,'#1267c2');
 path('M0 -130 Q160 0 0 130 L27 58 5 30 48 0 5 -30 27 -58Z',grad,'#d8ffff',3);
 path('M34 -82 Q104 0 30 91 Q123 0 34 -82','#e5ffff');for(let j=0;j<10;j++){let f=(t*1.55+rand(j))%1;ring(38+rand(j+3)*74,145-f*290,2+j*.52,2+j*.52,'#96eaff',1.8)}g.restore()}
 g.restore()
}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'&&spec.mode!=='inferno'){
  let mode=spec.mode,heavy=mode==='inferno'||mode==='resonance',prep=heavy?.9:.70,release=prep+.12,arrive=heavy?prep+.84:prep+.57,finish=arrive+.38;
  if(mode==='pulse'){prep=.46;release=.57;arrive=1.02;finish=1.33}
  if(t>=.28&&t<prep)pose=t<prep*.72?'wind-up':'heat';
  if(t>=prep&&t<finish)pose='ranged';if(t>=finish&&t<finish+.19)pose='return-flap';
  let a=P(t,.24,.48,prep,release+.10);x-=18*a;y+=0;
  let move=R(t,release,arrive),active=t>=release&&t<=arrive;
  fx.push(()=>embers(x+51,y-49,t,a,'water'));
  if(mode==='fire'){for(let i=0;i<6;i++){let u=(t-release+.045*i)/.6;if(u>0&&u<1)fx.push(()=>{let xx=lerp(x+151,tx-64,u),yy=336+32*u+16*Math.sin(i*3+u*4);ring(xx,yy,9+i*2,9+i*2,'#aefaff',2);ellipse(xx-4,yy-6,3,3,'#fff')})}if(active)fx.push(()=>fireball(lerp(x+162,tx-64,move),329+36*move,t,1,.8,'water'))}else if(mode==='inferno'){let z=P(t,release,release+.14,arrive+.10,arrive+.40);fx.push(()=>flameJet(x+157,y+2,tx-65,ty-10,t,z,1.4));}
  else if(mode==='resonance'||mode==='ripple'){if(active)fx.push(()=>energyRings(lerp(x+157,tx-60,move),y-36,t,1,mode==='resonance'?1.4:.85,mode));}
  else if(active)fx.push(()=>fireball(lerp(x+157,tx-63,move),lerp(y-36,ty-12,move),t,1,mode==='pulse'?.78:1.0));
  hit=arrive;fx.push(()=>sparkBurst(tx-48,ty-20,t,hit,'water',heavy?1.35:.9));if(heavy)fx.push(()=>sparkBurst(tx-48,ty-20,t,hit+.15,'water',1.03));
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=mode==='slam'||mode==='crash',fast=mode==='quick'||mode==='dash'||mode==='tap';
  let a=fast?.58:heavy?.96:.80,contact=fast?.91:heavy?1.26:1.15,ret=contact+.22,done=ret+.52;
  if(mode==='dash'){a=.49;contact=.76;ret=.91;done=1.44}
  let f=R(t,a,contact)*(1-R(t,ret,done)),p=P(t,.26,.52,a,a+.08);
  let amount=mode==='slash'?340:mode==='quick'||mode==='tap'?308:heavy?290:283;x=300-22*p+amount*f;
  y=378-(heavy?(mode==='crash'?110:86):47)*Math.sin(Math.PI*R(t,a,contact))*(1-R(t,ret,done));
  if(t>=.28&&t<a)pose='wind-up';if(t>=a&&t<contact)pose=mode==='quick'||mode==='tap'?'rush':(heavy?'lunge-down':'rush');if(t>=contact&&t<ret)pose=mode==='quick'?'bite-closed':heavy?'braced':mode==='dash'?'rake':'rake';if(t>=ret&&t<done)pose='return-flap';
  ghost=P(t,a,a+.09,contact,contact+.16)*.7;hit=contact;
  if(mode==='slash'){if(t>=a&&t<contact)pose='launch';if(t>=contact&&t<ret+.05)pose='bite-closed';fx.push(()=>{sparkBurst(tx-67,ty-31,t,hit,'water',.58);surf(tx-90,498,t,hit,.52)})}
  if(mode==='dash')fx.push(()=>{g.save();g.globalAlpha=P(t,.34,.50,.77,1.13);glow(x-61,y,155,'#2cbff1aa');streaks(x,y,t,ghost,'#98ffff');g.restore()});
  if(mode==='quick'||mode==='tap'){if(t>=contact-.12&&t<ret)pose='rake'}
  if(mode==='split'){
   if(t>=a-.18&&t<contact)pose='spread';if(t>=contact&&t<ret+.12)pose='clap';fx.push(()=>vice(tx-72,ty-15,t,hit,.65,true))
  }
  if(heavy){
   const crash=mode==='crash',lift=crash?.55:.64,peak=crash?1.02:.88;
   if(t>=lift&&t<peak)pose=crash?'air':'rear';
   if(t>=peak&&t<contact)pose=crash?'dive':'rush';
   if(t>=contact&&t<ret+.10)pose='impact';
   y=378-(crash?101:59)*R(t,lift,peak)*(1-R(t,peak+.03,contact));
   x=300+283*R(t,lift,contact)*(1-R(t,ret+.03,done));ghost=0;
   if(crash)fx.push(()=>surf(tx-75,510,t,contact,1.02));
  }
  if(mode==='tap'){fx.push(()=>sparkBurst(tx-65,ty-15,t,hit,'water',.65));}
  else if(mode==='breaker'){fx.push(()=>slash(tx-50,ty-16,t,hit,'normal',mode==='breaker'?1.20:1));fx.push(()=>fracture(tx-40,ty-10,t,hit,mode==='breaker'?1.12:.85));}
  else if(heavy){fx.push(()=>sparkBurst(tx-35,515,t,hit,'water',mode==='crash'?1.5:1.2));fx.push(()=>sparkBurst(tx-45,ty-12,t,hit,'water',1.0));}
  else if(mode==='dash')fx.push(()=>slash(tx-55,ty-16,t,hit,'normal',1.1));
  fx.push(()=>sparkBurst(tx-50,ty-15,t,hit,'water',fast?.65:1));if(heavy)fx.push(()=>{let u=C((t-hit)/.48);if(t>=hit&&u<1){g.save();g.globalAlpha=1-u;ring(tx-35,515,12+180*u,4+45*u,'#78dff5',4*(1-u)+1);g.restore()}});
 }
 else if(spec.kind==='multi'){
  pose=t<.25?'idle-mid':t<.47?'braced':t<1.07?'shield':t<1.35?'rush':t<1.71?'ranged':t<2.13?'braced':'idle-mid';
  hit=1.35;x+=252*P(t,1.07,hit,1.69,2.2);
  fx.push(()=>{g.save();g.globalAlpha=P(t,.31,.56,1.42,1.9);glow(x+71,367,160,'#2cdafa58');for(let i=0;i<3;i++)ring(x+82+i*10,366,52+i*8,113+i*10,'#7beaff',3-i*.6);g.restore();sparkBurst(tx-97,ty,t,hit,'water',.88);surf(x,520,t,hit,.56)});
 }
 else if(spec.kind==='howl'){
  hit=1.71;pose=t<.29?'idle-mid':t<.72?'heat':t<hit?'spread':t<2.22?'clap':t<2.85?'heat':'idle-mid';
  
  fx.push(()=>{embers(x+68,329,t,P(t,.20,.55,1.1,1.5),'water');vice(tx-26,ty-27,t,hit,1.1);surf(tx-16,520,t,hit,1.04);sparkBurst(tx-26,ty-27,t,hit,'water',.89);
   for(let i=0;i<9;i++){let u=(t-hit-.22-i*.049)/.8;if(u>0&&u<1){let xx=lerp(tx-38,x+65,u),yy=lerp(371,322,u)-Math.sin(Math.PI*u)*(80+35*rand(i));glow(xx,yy,22,'#28d9ffc9');ellipse(xx,yy,5,5,'#bfffff')}}
  });
 }
 else if(spec.mode==='inferno'){
   pose=t<.28?'idle-mid':t<.66?'heat':t<1.95?'victory-settle':t<2.26?'braced':t<2.57?'flinch':'idle-mid';
   
   
   fx.push(()=>{let a=P(t,.3,.64,1.65,2.0);g.save();g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.87+i*.25)%1;ring(300,520-272*f,160-f*50,26,'#7ff5fe',3)}g.restore();risingParticles(t,x,y,a,true);void 0;if(t>=1.95&&t<2.26)fireball(lerp(707,388,R(t,1.95,2.26)),355,t,1,.9,'fire',-1);sparkBurst(385,350,t,2.26,'fire',.8);void 0});
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  
  fx.push(()=>sparkBurst(390,350,t,1.12,'guard',.70));
  
 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82)); 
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
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:2,impact:15,rear:14,spread:16,clap:17,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?5:0),width:[316,370,380,395,395,390,334,314,315,298,292,358,264,368,220,340,331,321,330][k],hit,ghost,fx,under};
});
