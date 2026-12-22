// Gustrel • pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Gustrel',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Gust Talon","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Cyclone Burst","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Gale Ambush","kind":"melee","duration":2.35,"mode":"ambush","contact":0.78},
 {"name":"Cyclone Feint","kind":"protect","duration":3.35,"mode":"siphon","contact":1.48},
 {"name":"Gale Ascendant","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Gale Talons","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Wing Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,267],[442,275],[442,185],[412,442],[442,409],[442,387],[442,436],[442,412],[442,422],[436,442],[442,419],[442,149],[442,376],[442,429],[442,430],[442,438],[442,431],[442,385],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#76ffcc':guard?'#ffd3a0':'#ff9b45',hi=water?'#efffff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'50,240,183':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'200,252,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#54ffd4':'#eefcff',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#27ebbb44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function gust(x,y,t,a,k){
 if(a<=0)return;g.save();g.translate(x,y);g.rotate(-.19);g.scale(k,k);g.globalAlpha=a;
 for(let i=0;i<8;i++){let u=(i/8+t*1.31)%1,r=59+111*u,ang=t*12+i*1.6;g.globalAlpha=a*Math.sin(Math.PI*u);g.beginPath();g.ellipse(0,119-244*u,r,25+16*u,0,ang,ang+4.9);g.lineWidth=2+7*u;g.strokeStyle=i%3?'#66feda':'#fbffd1';g.stroke()}
 for(let i=0;i<22;i++){let f=(rand(i)+t*.87)%1,ang=t*8+i*2;g.save();g.translate((86+94*f)*Math.cos(ang),125-f*250+26*Math.sin(ang));g.rotate(ang*.5);g.globalAlpha=a*Math.sin(f*Math.PI);path('M-14 0 Q0 -8 14 0 Q-2 6 -14 0',i%2?'#fff5b0':'#92ffe1');g.restore()}g.restore()
}
function boost(x,t,h){g.save();g.globalAlpha=P(t,h,h+.15,h+.48,h+.74);for(let i=0;i<3;i++){let yy=445-i*27-72*R(t,h,h+.76);line(x-180,yy,x-160,yy-17,'#82ffdd',5);line(x-160,yy-17,x-140,yy,'#82ffdd',5)}g.restore()}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.68||t>1.73?'braced':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#10b89a','#aaffda',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffffff');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function bolt(x,y,X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<24;j++){let u=(t*1.85+j/24)%1;pebble(lerp(x,X,u),lerp(y,Y,u)+Math.sin(u*12+j)*15,2+rand(j)*4,j+t*9)}g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#cfeeff');g.restore()}
function rakeMarks(x,y,t,h,reverse=false){let u=(t-h+.075)/.39;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(1,reverse?-1:1);g.globalAlpha=Math.sin(Math.PI*u);for(let j=-1;j<2;j++){g.save();g.translate(j*28,j*-9);g.rotate(-.12+.24*u);path('M-89 -100 Q-5 -3 79 96 Q-45 6 -89 -100Z','#ffd288','#fff6ce',3);g.restore()}g.restore()}

let pose=idle(t),x=300,y=378,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){y-=14*P(t,.15,.75,.9,1.56);pose=t<.23||t>1.46?'idle-mid':t<.54||t>1.13?'idle-up':'air'}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?'ranged':t<hit+.39?'braced':'idle-up';
 fx.push(()=>{let xx=lerp(426,773,u),yy=lerp(333,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){gust(xx,yy,t,1,.62);energyRings(xx,yy,t,1,.58)}
 else if(p){glow(xx,yy,64,'#5adfffee');ellipse(xx,yy,14,14,'#e7fbff');bolt(452,344,xx,yy,t,f)}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)bolt(451,343,xx,yy,t,f)}
 g.restore()}if(res)boost(x,t,1.97);burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }


 else if(spec.kind==='protect'){
 hit=1.48;let fake=P(t,.33,.72,.75,1.06),dash=P(t,1.03,1.48,1.68,2.49);x+=145*fake+308*dash;y-=42*fake+19*dash;
 pose=t<.2?'idle-mid':t<.36?'wind-up':t<.79?'rush':t<1.05?'braced':t<1.38?'rush':t<1.85?'strike':t<2.31?'launch':t<2.57?'impact':t<2.96?'heat':'idle-mid';
 ghost=.75*P(t,.39,.5,1.29,1.5);
 fx.push(()=>{gust(458,390,t,P(t,.4,.7,1,1.47),.68);gust(790,394,t,P(t,1.27,1.48,1.74,2.13),.81);sparkBurst(770,370,t,hit,'water',.85);})
 }
 else if(spec.kind==='howl'){
 hit=1.85;let lift=P(t,.36,.95,1.13,1.88),u=P(t,.87,1.85,2.14,3.04);
 x+=310*u-33*P(t,.2,.57,.66,1.07);y-=lift*99+Math.sin(u*Math.PI)*19;
 pose=t<.2?'idle-mid':t<.46?'wind-up':t<.62?'air':t<1.34?'air':t<1.81?'dive':t<1.99?'strike':t<2.14?'rake':t<2.48?'launch':t<2.87?'rush':t<3.15?'impact':t<3.57?'victory':'idle-mid';
 
 ghost=.84*P(t,.65,.88,1.58,1.86);
 under.push(()=>{gust(x,385-lift*70,t,P(t,.24,.67,1.42,1.88),.97);for(let i=0;i<4;i++){let h=.97+i*.19;gust(318+128*i,308+i*29,t,P(t,h,h+.18,h+.29,h+.65),.47)}});
 fx.push(()=>{gust(800,381,t,P(t,1.53,1.9,2.28,2.91),1.2);rakeMarks(761,365,t,hit);sparkBurst(773,368,t,hit,'water',1.04);fracture(768,390,t,hit);})
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=['ambush','dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',a=fast?.27:heavy?.5:.43;
 hit=m==='dash'?.66:fast?.78:heavy?1.38:arc?1.24:1.09;
 let u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.97)),z=(t-a)/(hit-a);
 x+=314*(u-v)-22*P(t,.1,a-.02,a,a+.17);y-=Math.sin(u*Math.PI)*(heavy?(m==='crash'?77:53):m==='ambush'?86:m==='dash'?29:20)+Math.sin(v*Math.PI)*18;
 let contact=m==='ambush'?'strike':heavy?'impact':arc||m==='dash'?'rake':m==='split'||m==='breaker'?'strike':m==='slash'?'rake':'bite-closed';
 pose=t<.12?'idle-mid':t<a?'wind-up':t<hit?(heavy?(z<.19?'air':z<.8?'rush':'dive'):z<.31?'launch':'rush'):t<hit+.23?contact:v<.3?'launch':v<.72?'rush':v<.97?'impact':arc&&t<2.68?'victory':'idle-mid';
 ghost=P(t,a,a+.09,hit-.12,hit)*(m==='dash'?1:.38);
 
 fx.push(()=>{if(m==='ambush')gust(745,380,t,P(t,.6,.77,.97,1.48),.7);if(m==='dash'||arc)rakeMarks(769,371,t,hit,arc);if(m==='slash')rakeMarks(760,374,t,hit);if(m==='breaker'||m==='split')fracture(759,376,t,hit);if(heavy){gust(726,420,t,P(t,hit-.08,hit+.12,hit+.31,hit+.79),m==='crash'?1:.7);dust(725,t,hit)}sparkBurst(768,heavy?445:370,t,hit,'water',fast?.57:.86)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#84ffda44',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})
  
  fx.push(()=>sparkBurst(448,397,t,1.12,'fire',.74));
  
 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose=t<h+.18?'pain':'hurt';else if(t>=h+.35&&t<h+.55)pose='recoil';
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82)); 
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  y=378-6*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'idle-up':t<.79?'idle-mid':t<1.93?'victory':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose=t<1.29?'hurt':'cover';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#a1eaff');}g.restore()});
 }
 
const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,blink:9,hurt:12,pain:8,cover:17,shield:7,braced:6})[pose];
return {k,x,y:y-(k===2?66:0),width:[380,325,403,261,285,307,264,265,275,268,268,427,282,278,313,285,274,269,275][k],hit,ghost,fx,under};
});
