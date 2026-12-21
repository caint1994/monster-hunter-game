// Terravex • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Terravex',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Burrow Scratch","kind":"melee","duration":2.4,"mode":"slash","contact":1.04},
 {"name":"Dust Spout","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.77},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.32},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.04},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.77},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Sand Pursuit","kind":"sweep","duration":3,"mode":"arc","contact":1.2},
 {"name":"Burrow Blitz","kind":"melee","duration":2.1,"mode":"dash","contact":1.01},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.04},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Earth Siphon","kind":"protect","duration":3.35,"mode":"siphon","contact":1.27},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.32},
 {"name":"Hollow Ambush","kind":"howl","duration":3.8,"mode":"signature","contact":1.75},
 {"name":"Wing Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","kick","scratch","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","rise","landing","ready"],[[254,442],[442,332],[442,244],[442,366],[440,442],[442,431],[442,393],[442,345],[348,442],[273,442],[311,442],[442,132],[442,428],[442,346],[357,442],[431,442],[389,442],[442,374],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#ffb85c':guard?'#ffd3a0':'#ff9b45',hi=water?'#fffed7':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'244,152,68':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'255,252,165':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#dc761c88');d.addColorStop(.55,'#ffc779');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#ffefc9',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#ffe9a7':'#eda652',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#975535','#edb16c',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffce8e');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function bolt(x,y,X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<24;j++){let u=(t*1.85+j/24)%1;pebble(lerp(x,X,u),lerp(y,Y,u)+Math.sin(u*12+j)*15,2+rand(j)*4,j+t*9)}g.restore()}
function rock(x,y,k,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(k,k*a);g.globalAlpha=a;path('M-34 0 L-18 -62 23 -124 33 -46 22 0Z','#af643a','#ffc173',2.3);path('M-34 0 L-18 -62 23 -124 1 -42 -6 0Z','#ed9955');path('M-6 0 L1 -42 23 -124 16 -36 22 0Z','#79422d');g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#d6ae80');g.restore()}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?'ranged':t<hit+.39?'braced':'idle-up';
 fx.push(()=>{let xx=lerp(456,773,u),yy=lerp(341,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){for(let j=0;j<32;j++){let b=t*13+j*2.4,r=14+2*j;ellipse(xx+Math.cos(b)*r,yy+64-j*4+8*Math.sin(b),r*.54,10,'#edb16c6a');pebble(xx+Math.cos(b)*r,yy+64-j*4,3+rand(j)*6,b)}}
 else if(p){glow(xx,yy,64,'#ffb633ee');ellipse(xx,yy,14,14,'#fff5bb');bolt(452,344,xx,yy,t,f)}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)bolt(451,343,xx,yy,t,f)}
 g.restore()}burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }
 else if(spec.kind==='protect'){
 hit=1.27;
 pose=t<.27?'idle-mid':t<.65?'launch':t<1.6?'impact':t<2.75?'victory-settle':'idle-up';
 fx.push(()=>{for(let j=0;j<8;j++){let h=.62+j*.086;rock(401+j*55,514,.4+.103*j,P(t,h,h+.13,h+.27,h+.56))}burst(774,431,t,hit,.95);for(let j=0;j<10;j++){let v=R(t,1.43+j*.062,2.1+j*.062);if(v>0&&v<1){let X=lerp(775,309,v),Y=398-113*Math.sin(v*Math.PI)+j*4;glow(X,Y,24,'#a0ff84');ellipse(X,Y,5,5,'#eeffb3')}}risingParticles(t,x,y,P(t,1.93,2.17,2.57,2.94),true);void 0})
 }
 else if(spec.kind==='howl'||spec.mode==='dash'){
 let sig=spec.kind==='howl',a=sig?.45:.25,b=sig?.88:.51;hit=sig?1.75:1.01;let u=R(t,b,hit-.21),v=R(t,hit+.27,hit+(sig?1.08:.8));x+=335*(u-v);y+=326*(R(t,a,b)-R(t,hit-.28,hit))-(sig?55:23)*P(t,hit-.1,hit+.06,hit+.15,hit+.34)-Math.sin(v*Math.PI)*44;
 pose=t<a*.5?'idle-up':t<a?'wind-up':t<hit-.28?'dive':t<hit+.25?(sig?'strike':'bite-closed'):v<.1?'impact':v<.94?'rush':'idle-mid';
 under.push(()=>{let f=P(t,a-.05,a+.12,hit+.16,hit+.48);if(f>0){ellipse(x,516,f*120,15*f,'#070909');ring(x,516,f*120,15*f,'#bc8442',2)}});
 fx.push(()=>{dust(300,t,a+.09);dust(642,t,hit-.25);for(let j=0;j<9;j++){let h=b+j*(hit-b-.14)/9;rock(332+41*j,526,.29+.09*Math.sin(j),P(t,h-.13,h,h+.06,h+.28))}
 if(sig){let f=P(t,hit-.15,hit,hit+.2,hit+.58);g.save();g.globalAlpha=f;ring(814,386,123,119,'#ffcc86',3);for(let j=0;j<14;j++){let w=TAU*j/14;g.save();g.translate(814,386);g.rotate(w);g.translate(0,143);rock(0,0,.47,f);g.restore()}g.restore();for(let j=0;j<3;j++){g.save();g.globalAlpha=P(t,2.22,2.48,3.07,3.42);let yy=300+25*j+38*R(t,2.23,3.43);line(948,yy,965,yy+15,'#ffd08c',5);line(965,yy+15,982,yy,'#ffd08c',5);g.restore()}}
 burst(759,399,t,hit,1.04);sparkBurst(760,392,t,hit,'water',.8);slash(760,373,t,hit,'reverse',.94)})
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=m==='quick'||m==='tap',heavy=m==='slam'||m==='crash',sand=m==='arc',a=fast?.29:heavy?.55:.4;hit=fast?.77:heavy?1.32:sand?1.2:1.04;
 let u=R(t,a,hit),v=R(t,hit+.2,hit+(fast?.63:.93)),z=(t-a)/(hit-a),step=Math.floor(z*6)%2;
 x+=335*(u-v)-14*P(t,.15,.28,a,a+.1);y-=Math.sin(u*Math.PI)*(heavy?115:m==='slash'?66:32)+Math.sin(v*Math.PI)*44;
 pose=t<.15?'idle-up':t<a?'wind-up':t<hit?(heavy?(u<.57?'air':'dive'):u>.88?(m==='slash'?'rake':'bite-closed'):step?'rush':'launch'):t<hit+.22?(heavy?'impact':m==='slash'?'rake':m==='split'?'strike':'bite-closed'):v<.84?(v<.38?'air':'rush'):v<1?'wind-up':'idle-mid';
 if(pose==='rake')y-=52;if(pose==='rush'&&t<hit)y-=20;ghost=P(t,a,a+.11,hit-.15,hit-.02)*(sand?.85:.27);
 fx.push(()=>{for(let j=0;j<3;j++)dust(264+112*j,t,a+(hit-a)*j/3);if(m==='slash'||sand||m==='split')slash(765,404,t,hit,'normal',1.13);if(m==='breaker'||m==='split')fracture(764,399,t,hit);if(heavy){for(let j=0;j<5;j++)rock(642+j*53,527,(m==='crash'?1:.56)*(.63+rand(j)*.63),P(t,hit,hit+.14,hit+.23,hit+.59))}
 if(sand){for(let j=0;j<3;j++){g.save();g.globalAlpha=P(t,2,2.23,2.57,2.87);let yy=429-24*j-46*R(t,2,2.87);line(444,yy,461,yy-16,'#ffdb7c',5);line(461,yy-16,478,yy,'#ffdb7c',5);g.restore()}}
 burst(765,heavy?470:396,t,hit,fast?.53:.85);sparkBurst(762,heavy?453:389,t,hit,'water',fast?.5:.74)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#ffce8744',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})
  
  fx.push(()=>sparkBurst(448,397,t,1.12,'fire',.74));
  
 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82)); 
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378-24*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'impact':t<1.12?'air':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?2:0),width:Math.min([191,267,347,275,307,304,300,258,259,201,239,345,262,325,213,260,274,292,326][k],(k===14?232:k===15?244:326)*dims[k][0]/dims[k][1]),hit,ghost,fx,under};
});
