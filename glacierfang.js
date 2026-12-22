// Glacierfang • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Glacierfang',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Glacier Bite","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Ice Lance","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Glacial Rake","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Ice Bastion","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Frozen Fang","kind":"protect","duration":3.35,"mode":"siphon","contact":1.24},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Whiteout Hunt","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Mantle Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","clamp","snap","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","rise","landing","ready","blink","hurt","pain","cover"],[[442,422],[442,314],[442,237],[442,349],[442,287],[442,286],[442,323],[442,304],[442,370],[390,442],[422,442],[442,200],[442,382],[442,376],[398,442],[399,442],[442,322],[442,327],[442,442],[442,383],[442,319],[442,316],[442,293]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#56d8ff':guard?'#ffd3a0':'#ff9b45',hi=water?'#efffff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'57,198,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'200,252,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#8beaff':'#eefcff',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.56||t>1.82?'braced':t<.79||t>1.66?'cover':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#328fe4','#bcfaff',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffffff');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function bolt(x,y,X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<24;j++){let u=(t*1.85+j/24)%1;pebble(lerp(x,X,u),lerp(y,Y,u)+Math.sin(u*12+j)*15,2+rand(j)*4,j+t*9)}g.restore()}
function rock(x,y,k,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(k,k*a);g.globalAlpha=a;path('M-34 0 L-18 -62 23 -124 33 -46 22 0Z','#26b9f5','#cbfaff',2.3);path('M-34 0 L-18 -62 23 -124 1 -42 -6 0Z','#a9f6ff');path('M-6 0 L1 -42 23 -124 16 -36 22 0Z','#265cc7');g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#cfeeff');g.restore()}
function rakeMarks(x,y,t,h,reverse=false){let u=(t-h+.075)/.39;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(1,reverse?-1:1);g.globalAlpha=Math.sin(Math.PI*u);for(let j=-1;j<2;j++){g.save();g.translate(j*28,j*-9);g.rotate(-.12+.24*u);path('M-89 -100 Q-5 -3 79 96 Q-45 6 -89 -100Z','#ffd288','#fff6ce',3);g.restore()}g.restore()}

let pose=idle(t),x=300,y=378,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=t<.38||t>1.32?'idle-mid':t<.78||t>.92?'idle-up':'blink'}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?'ranged':t<hit+.39?'braced':'idle-up';
 fx.push(()=>{let xx=lerp(426,773,u),yy=lerp(333,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){g.save();g.translate(xx,yy);g.rotate(.12);glow(0,0,74,'#74eaffaa');path('M-95 0 L-31 -19 L70 0 L-31 19Z','#36bfff','#ccfeff',2);path('M-95 0 L-31 -19 L70 0Z','#efffff');path('M-31 19 L-5 0 L70 0Z','#2770df');g.restore();bolt(433,341,xx,yy,t,f)}
 else if(p){glow(xx,yy,64,'#5adfffee');ellipse(xx,yy,14,14,'#e7fbff');bolt(452,344,xx,yy,t,f)}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)bolt(451,343,xx,yy,t,f)}
 g.restore()}burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }

 else if(spec.kind==='protect'){
 hit=1.24;let u=R(t,.49,hit),v=R(t,1.63,2.44);x+=281*(u-v);y-=32*Math.sin(u*Math.PI)+17*Math.sin(v*Math.PI);
 pose=t<.25?'idle-mid':t<.49?'wind-up':t<.68?'launch':t<.97?'rush':t<hit?'rake':t<1.71?'bite-closed':t<1.96?'braced':t<2.34?'launch':'idle-mid';
 
 fx.push(()=>{fangs(t,766,414,hit-.22,.63);sparkBurst(763,412,t,hit,'water',.75);for(let i=0;i<6;i++){let a=P(t,1.32+i*.057,1.65+i*.062,2.66+i*.035,3.13);rock(695+i*47,522,1.16+.48*Math.sin(i*.63),a)}burst(834,410,t,2.87,.8)});
 }
 else if(spec.kind==='howl'){

 hit=1.85;let u=R(t,.93,hit),v=R(t,2.16,3.1),blizzard=P(t,.35,1.11,2.07,3.36);
 x+=286*(u-v)-29*P(t,.23,.84,1,1.27);y-=59*Math.sin(u*Math.PI)+26*Math.sin(v*Math.PI);
 pose=t<.23?'idle-mid':t<.48?'heat':t<.95?'wind-up':t<1.14?'launch':t<1.56?'rush':t<hit?'rake':t<2.13?'bite-closed':t<2.35?'strike':t<2.85?'rush':t<3.1?'launch':t<3.38?'braced':'idle-mid';
 ghost=.63*P(t,1.01,1.26,1.52,1.77);
 
 under.push(()=>{g.save();g.globalAlpha=blizzard*.74;glow(534,393,540,'#b6eaff');for(let j=0;j<115;j++){let X=(t*950+rand(j)*1080)%1080,Y=180+rand(j+118)*355;line(X,Y,X-14-j%53,Y+4,'#d1f4ff',1+j%3)}g.restore()});
 fx.push(()=>{fangs(t,763,410,hit-.22,.67);burst(759,416,t,hit,1.3);sparkBurst(770,410,t,hit,'water',1);rakeMarks(789,394,t,2.19,true);g.save();g.globalAlpha=blizzard*.6;for(let j=0;j<65;j++){let X=(t*640+rand(j)*1080)%1080,Y=186+((t*90+rand(j+68)*327)%327);ellipse(X,Y,1+j%4,1+j%4,'white')}g.globalAlpha=P(t,2.57,2.84,3.38,3.62);for(let j=0;j<5;j++)rock(696+j*57,523,.55+.17*(j%2),P(t,2.57,2.84,3.38,3.62));g.restore()});
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=['dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',fury=m==='split',a=fast?.29:heavy?.56:.47;hit=m==='dash'?.66:fast?.78:heavy?1.38:arc?1.24:1.09;
 let u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.96)),z=(t-a)/(hit-a),nip=m==='slash';
 x+=281*(u-v)-21*P(t,.08,a-.04,a,a+.16);y-=Math.sin(u*Math.PI)*(heavy?18:fast?14:20)+Math.sin(v*Math.PI)*17;
 let contact=heavy?'impact':arc?'strike':nip?'bite-closed':fury?'braced':fast?'strike':'impact';
 pose=t<.13?'idle-mid':t<a?'wind-up':t<hit?(heavy?(u<.53?'air':'dive'):z<.32?'launch':z<.71?'rush':nip?'rake':arc?'strike':'braced'):t<hit+.23?contact:v<.23?'braced':v<.68?'rush':v<.99?'launch':fury&&t<2.58?'shield':'idle-mid';
 ghost=P(t,a,a+.08,hit-.13,hit-.03)*(m==='dash'?.63:.12);
 fx.push(()=>{dust(240,t,a);dust(595,t,hit);if(nip)fangs(t,757,407,hit-.22,.53);if(fury||m==='breaker')fracture(760,407,t,hit);if(arc)rakeMarks(756,375,t,hit,true);if(fury){for(let i=0;i<5;i++)rock(169+i*66,521,.8+.23*(i%2),P(t,1.96+i*.03,2.24,2.55,2.79));g.save();g.globalAlpha=P(t,2.04,2.29,2.59,2.92);ring(x,394,174,145,'#86eeff',4);g.restore()}if(heavy)for(let j=0;j<6;j++)rock(649+j*51,525,(m==='crash'?1.45:.78)*(.62+rand(j)*.56),P(t,hit+j*.028,hit+.24,hit+.31,hit+.61));
 burst(765,heavy?448:398,t,hit,fast?.51:.88);sparkBurst(762,heavy?450:400,t,hit,'water',fast?.43:.71)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#95efff44',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})
  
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
  pose=t<.34?idle(t):t<.52?'heat':t<.79?'ranged':t<1.93?'victory':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose=t<1.29?'hurt':'cover';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#a1eaff');}g.restore()});
 }
 
const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,blink:19,hurt:20,pain:21,cover:22,shield:7,braced:6})[pose];
return {k,x,y:y+(0),width:[323,349,449,374,404,403,347,360,330,292,307,430,316,340,331,338,400,363,358,326,342,357,364][k],hit,ghost,fx,under};
});
