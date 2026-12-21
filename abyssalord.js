// Abyssalord • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Abyssalord',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Abyssal Crush","kind":"melee","duration":2.4,"mode":"slash","contact":1.15},
 {"name":"Ocean Maelstrom","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.91},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.26},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.15},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.91},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Trench Armour","kind":"multi","duration":3,"mode":"rake","contact":1.39},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.76},
 {"name":"Trench Rend","kind":"melee","duration":2.5,"mode":"split","contact":1.15},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":1.02},
 {"name":"Healing Wave","kind":"ranged","duration":3.35,"mode":"inferno"},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.58},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.26},
 {"name":"Trench Eclipse","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Foreleg Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","lure","landing","ready"],[[442,379],[442,317],[442,205],[442,308],[442,300],[442,294],[442,324],[442,344],[442,410],[442,389],[437,442],[442,210],[442,366],[442,328],[442,395],[442,423],[442,288],[442,369],[442,442]],function frame(spec,t,g,draw){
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
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#abffff':'#28c4f5',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function surf(x,y,t,h,k=1){
 let u=(t-h)/.82;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=1-u;
 ring(0,0,44+188*u,8+32*u,'#96ffff',4);ring(0,2,20+145*u,5+26*u,'#34c7ff',5);
 for(let i=0;i<48;i++){let a=rand(i+10)*2-1,l=(120+rand(i)*500)*u-560*u*u;if(l>0){let z=(33+u*190)*a;ellipse(z,-l,2+rand(i)*4,3+rand(i)*7,i%3?'#5adaff':'#d3ffff')}}
 g.restore()
}
function whirl(x,y,t,f,size=1){
 if(f<=0)return;g.save();g.translate(x,y);g.scale(size,size);g.globalAlpha=f;
 for(let j=0;j<6;j++){g.save();g.translate(0,60-j*24);g.scale(1,.29);g.rotate(t*8+j*.65);let r=53+10*j;g.beginPath();g.arc(0,0,r,0,4.2);g.strokeStyle=j%2?'#98fffa':'#42bcff';g.lineWidth=7;g.stroke();ellipse(r,0,3,10,'#fff');g.restore()}g.restore()
}

let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'&&!['inferno','resonance'].includes(spec.mode)){
  let mode=spec.mode,heavy=mode==='inferno'||mode==='resonance',prep=heavy?.9:.70,release=prep+.12,arrive=heavy?prep+.84:prep+.57,finish=arrive+.38;
  if(mode==='pulse'){prep=.46;release=.57;arrive=1.02;finish=1.33}
  if(t>=.28&&t<prep)pose=t<prep*.72?'wind-up':'heat';
  if(t>=prep&&t<finish)pose='ranged';if(t>=finish&&t<finish+.19)pose='return-flap';
  let a=P(t,.24,.48,prep,release+.10);x-=18*a;y+=0;
  let move=R(t,release,arrive),active=t>=release&&t<=arrive;
  fx.push(()=>embers(x+147,y-47,t,a,'water'));
  if(mode==='fire'){
    fx.push(()=>{let m=R(t,release,arrive);let xx=lerp(x+153,tx-46,m),yy=lerp(380,403,m);
     if(t>release&&t<arrive)fireball(xx,yy,t,1,.92,'water');
     let q=P(t,release,arrive,arrive+.25,arrive+.84);whirl(xx,yy,t,q,1.59);surf(tx-59,518,t,hit,1.15);
     g.save();g.globalAlpha=q;for(let k=0;k<16;k++){let angle=t*8+k*.94;let rx=55+k*7;let px=xx+rx*Math.cos(angle),py=yy+36*Math.sin(angle)+75-10*k;ring(px,py,3+k%5,3+k%5,'#a1faff',2)}g.restore()})
  }
  else if(mode==='ripple'){if(active)fx.push(()=>energyRings(lerp(x+167,tx-58,move),379,t,1,.85,'ripple'))}
  else if(active)fx.push(()=>fireball(lerp(x+157,tx-63,move),lerp(y-3,ty-12,move),t,1,mode==='pulse'?.78:1.0));
  hit=arrive;fx.push(()=>sparkBurst(tx-48,ty-20,t,hit,'water',heavy?1.35:.9));if(heavy)fx.push(()=>sparkBurst(tx-48,ty-20,t,hit+.15,'water',1.03));
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=mode==='slam'||mode==='crash',fast=mode==='quick'||mode==='dash'||mode==='tap';
  let a=fast?.58:heavy?.96:.80,contact=fast?.91:heavy?1.26:1.15,ret=contact+.22,done=ret+.52;
  if(mode==='dash'){a=.49;contact=.76;ret=.91;done=1.44}
  let f=R(t,a,contact)*(1-R(t,ret,done)),p=P(t,.26,.52,a,a+.08);
  let amount=mode==='slash'?319:mode==='quick'||mode==='tap'?308:heavy?290:283;x=300-22*p+amount*f;
  y=378-(heavy?(mode==='crash'?110:86):47)*Math.sin(Math.PI*R(t,a,contact))*(1-R(t,ret,done));
  if(t>=.28&&t<a)pose='wind-up';if(t>=a&&t<contact)pose=mode==='quick'||mode==='tap'?'rush':(heavy?'lunge-down':'rush');if(t>=contact&&t<ret)pose=mode==='quick'?'bite-closed':heavy?'braced':mode==='dash'?'rake':'rake';if(t>=ret&&t<done)pose='return-flap';
  ghost=P(t,a,a+.09,contact,contact+.16)*.7;if(pose==='rush'&&mode!=='slash'&&mode!=='split')y-=41;hit=contact;
  if(mode==='slash'){if(t>=a&&t<contact)pose='launch';if(t>=contact&&t<ret+.05)pose='bite-closed';fx.push(()=>{sparkBurst(tx-28,ty-26,t,hit,'water',.43);surf(tx-90,498,t,hit,.52)})}
  if(mode==='dash')fx.push(()=>{g.save();g.globalAlpha=P(t,.34,.50,.77,1.13);glow(x-61,y,155,'#2cbff1aa');streaks(x,y,t,ghost,'#98ffff');g.restore()});
  if(mode==='quick'||mode==='tap'){if(t>=contact-.12&&t<ret)pose='rake'}
  if(mode==='split'){
   if(t>=a-.08&&t<ret)pose='rake';fx.push(()=>{fracture(tx-64,ty,t,hit,1.08);for(let j=-1;j<=1;j++){g.save();g.translate(tx-64+j*24,ty);const m=(t-hit+.06)/.49;if(m>=0&&m<1){g.globalAlpha=Math.sin(m*Math.PI);glow(0,0,88,'#942afa99');path('M-72 -99 Q-30 -18 67 90 Q-58 -23 -72 -99','#ebcbff','#b651ff',3)}g.restore()}})
  }
  if(heavy){
   const crash=mode==='crash',lift=crash?.55:.64,peak=crash?1.02:.88;
   if(t>=lift&&t<peak)pose=crash?'air':'rear';
   if(t>=peak&&t<contact)pose=crash?'dive':'strike';
   if(t>=contact&&t<ret+.10)pose='impact';
   y=378-(crash?78:52)*R(t,lift,peak)*(1-R(t,peak+.03,contact));
   x=300+283*R(t,lift,contact)*(1-R(t,ret+.03,done));ghost=0;
   if(crash)fx.push(()=>surf(tx-75,510,t,contact,1.02));
  }
  if(mode==='tap'){fx.push(()=>sparkBurst(tx-65,ty-15,t,hit,'water',.65));}
  else if(mode==='breaker'){fx.push(()=>slash(tx-50,ty-16,t,hit,'normal',mode==='breaker'?1.20:1));fx.push(()=>fracture(tx-40,ty-10,t,hit,mode==='breaker'?1.12:.85));}
  else if(heavy){fx.push(()=>sparkBurst(tx-35,515,t,hit,'water',mode==='crash'?1.5:1.2));fx.push(()=>sparkBurst(tx-45,ty-12,t,hit,'water',1.0));}
  else if(mode==='dash')fx.push(()=>slash(tx-55,ty-16,t,hit,'normal',1.1));
  fx.push(()=>sparkBurst(tx-(mode==='slash'?15:50),ty-15,t,hit,'water',mode==='slash'?.42:fast?.65:1));if(heavy)fx.push(()=>{let u=C((t-hit)/.48);if(t>=hit&&u<1){g.save();g.globalAlpha=1-u;ring(tx-35,515,12+180*u,4+45*u,'#78dff5',4*(1-u)+1);g.restore()}});
 }
 else if(spec.kind==='multi'){
   hit=1.39;let m=P(t,.98,hit,1.63,2.30);x+=278*m;
   pose=t<.26?'idle-mid':t<.51?'braced':t<1.26?'shield':t<1.77?'impact':t<2.18?'braced':'idle-mid';
   
   fx.push(()=>{let q=P(t,.36,.79,1.5,2.03);g.save();g.globalAlpha=q;g.translate(x,390);glow(0,0,183,'#552b9d70');for(let i=0;i<8;i++){let a=i*TAU/8;g.save();g.scale(1,.79);g.rotate(a);g.beginPath();g.arc(0,0,187,-.34,.34);g.strokeStyle='#f4c579';g.lineWidth=5;g.stroke();ellipse(187,0,4,4,'#ecffff');g.restore()}ring(0,0,181,142,'#58e4fd',2);g.restore();sparkBurst(tx-65,ty,t,hit,'water',.97);surf(tx-88,519,t,hit,.78)})
 }
 else if(spec.mode==='resonance'){
   hit=1.58;
   pose=t<.26?'idle-mid':t<.78?'lure':t<1.86?'ranged':t<2.18?'braced':'idle-mid';
   fx.push(()=>{let m=R(t,.78,hit),a=P(t,.3,.7,1.57,1.89),xx=lerp(477,tx-47,m),yy=lerp(347,385,m);glow(xx,yy,95*a,'#bf60ff99');energyRings(xx,yy,t,a,1.2,'resonance');sparkBurst(tx-41,ty,t,hit,'water',1.25);sparkBurst(tx-67,ty,t,hit+.19,'water',.98)})
 }
 else if(spec.kind==='howl'){
   hit=1.85;
   pose=t<.3?'idle-mid':t<.62?'charge':t<1.65?'lure':t<2.34?'victory':t<3.04?'lure':'idle-mid';
   fx.push(()=>{let q=P(t,.52,.99,2.56,3.17),u=R(t,.89,1.58);let xx=lerp(472,797,u),yy=lerp(352,276,u)-65*Math.sin(u*Math.PI);
    g.save();g.globalAlpha=q;if(pose==='lure')glow(474,351,93,'#d752ffb0');glow(xx,yy,168,'#9a53ffab');
    let radius=28+55*u;let grad=g.createRadialGradient(xx,yy,0,xx,yy,radius);grad.addColorStop(0,'#fffaff');grad.addColorStop(.77,'#86e6ff');grad.addColorStop(1,'#9664ff');ellipse(xx,yy,radius,radius,grad);
    g.save();g.beginPath();g.arc(xx,yy,radius,0,TAU);g.clip();ellipse(xx-2*radius*(1-R(t,1.19,1.85)),yy,radius*.95,radius*.95,'#100927');g.restore();ring(xx,yy,radius,radius,'#e4baff',2.8);
    for(let j=0;j<6;j++){let a=P(t,1.46+.065*j,1.91+j*.05,2.29+j*.03,2.76+j*.025);if(a<=0)continue;g.save();g.translate(630+j*66,518);g.scale(j<3?1:-1,a*(.78+.18*Math.sin(j*3)));g.rotate(.1*Math.sin(4*t+j));path('M-19 0 Q-46 -88 27 -188 Q-5 -80 20 0Z','#221543','#bc6dfc',3);path('M-13 0 Q-26 -65 8 -135 Q-12 -68 3 0Z','#634092');g.restore()}g.restore();
    surf(800,518,t,hit,.86);sparkBurst(810,399,t,hit,'water',.76);
    for(let j=0;j<14;j++){let v=(t-2.15-.034*j)/.66;if(v<0||v>1)continue;let px=lerp(804,475,v),py=lerp(390,350,v)-Math.sin(v*Math.PI)*(42+64*rand(j));glow(px,py,23,'#d074ffcb');ellipse(px,py,4,4,'#f6e4ff')}
   })
 }
 else if(spec.mode==='inferno'){
   pose=t<.28?'idle-mid':t<.66?'heat':t<1.95?'victory-settle':t<2.26?'braced':t<2.57?'flinch':'idle-mid';
   
   
   fx.push(()=>{let a=P(t,.3,.64,1.65,2.0);g.save();g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.87+i*.25)%1;ring(300,520-272*f,160-f*50,26,'#7ff5fe',3)}g.restore();risingParticles(t,x,y,a,true);void 0;if(t>=1.95&&t<2.26)fireball(lerp(707,388,R(t,1.95,2.26)),355,t,1,.9,'fire',-1);sparkBurst(385,350,t,2.26,'fire',.8);void 0});
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  
  fx.push(()=>sparkBurst(430,397,t,1.12,'fire',.74));
  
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

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:5,lure:16,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?3:0),width:[355,388,413,417,417,409,382,364,331,352,314,395,359,399,289,320,405,364,362][k],hit,ghost,fx,under};
});
