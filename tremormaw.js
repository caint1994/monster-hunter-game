// Tremormaw • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Tremormaw',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Tremor Claw","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Seismic Wave","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Seismic Fury","kind":"sweep","duration":3,"mode":"split","contact":1.09},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"arc","contact":1.24},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Earth Siphon","kind":"protect","duration":3.35,"mode":"siphon","contact":1.27},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Seismic Collapse","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Continental Rupture","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Coil Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","slither","clamp","tail","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","rise","landing","ready","calm","breathe","open","extend","half","closed"],[[357,442],[442,423],[442,323],[442,169],[442,130],[442,401],[442,351],[434,442],[415,442],[381,442],[380,442],[442,188],[361,442],[442,321],[424,442],[418,442],[425,442],[442,332],[442,442],[407,442],[437,442],[442,398],[442,402],[442,387],[442,389]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#ffb85c':guard?'#ffd3a0':'#ff9b45',hi=water?'#fffed7':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'244,152,68':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'255,252,165':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#ffe9a7':'#eda652',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.46||t>1.94?'open':t<.60||t>1.80?'braced':t<.74||t>1.68?'coil':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#975535','#edb16c',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffce8e');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function bolt(x,y,X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<24;j++){let u=(t*1.85+j/24)%1;pebble(lerp(x,X,u),lerp(y,Y,u)+Math.sin(u*12+j)*15,2+rand(j)*4,j+t*9)}g.restore()}
function rock(x,y,k,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(k,k*a);g.globalAlpha=a;path('M-34 0 L-18 -62 23 -124 33 -46 22 0Z','#af643a','#ffc173',2.3);path('M-34 0 L-18 -62 23 -124 1 -42 -6 0Z','#ed9955');path('M-6 0 L1 -42 23 -124 16 -36 22 0Z','#79422d');g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#d6ae80');g.restore()}
function rakeMarks(x,y,t,h,reverse=false){let u=(t-h+.075)/.39;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(1,reverse?-1:1);g.globalAlpha=Math.sin(Math.PI*u);for(let j=-1;j<2;j++){g.save();g.translate(j*28,j*-9);g.rotate(-.12+.24*u);path('M-89 -100 Q-5 -3 79 96 Q-45 6 -89 -100Z','#ffd288','#fff6ce',3);g.restore()}g.restore()}
function shards(x,t,h){let p=R(t,h-.43,h),f=P(t,h-.45,h-.31,h,h+.14);if(f<=0)return;g.save();g.globalAlpha=f;g.translate(x-136*(1-p),lerp(201,427,p));g.rotate(-.46);path('M-23 -25 L0 -150 L20 -30Z','#ffa74166');path('M0 25 L-23 -28 L-6 -69 L15 -55 L22 -16Z','#9d5941','#ffe1ae',2.5);path('M0 25 L-6 -69 L15 -55 L22 -16Z','#f29b59');path('M0 25 L-23 -28 L-6 -69 L-10 -21Z','#ffd390');g.restore()}


let pose=idle(t),x=300,y=378,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=t<.28?'idle-mid':t<.62?'calm':t<.86?'idle-mid':t<1.24?'open':'idle-mid'}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?(m==='fire'?'impact':t<a+.12?'open':'ranged'):t<hit+.39?'open':'idle-up';
 fx.push(()=>{let xx=lerp(456,773,u),yy=lerp(341,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){g.restore();g.save();for(let j=0;j<7;j++){let h=a+j*.09;rock(446+j*52,520,.36+.085*j,P(t,h,h+.09,h+.17,h+.4))}g.globalAlpha=f;ring(xx,494,61,17,'#ffa856',4);glow(xx,471,66,'#ffaf56a1');dust(xx,t,a+.18)}
 else if(p){glow(xx,yy,64,'#ffb633ee');ellipse(xx,yy,14,14,'#fff5bb');bolt(452,344,xx,yy,t,f)}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)bolt(451,343,xx,yy,t,f)}
 g.restore()}burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }
 else if(spec.kind==='protect'){
 hit=1.27;
 pose=t<.27?'idle-mid':t<.65?'launch':t<1.6?'impact':t<1.9?'open':t<2.75?'calm':'idle-up';
 fx.push(()=>{for(let j=0;j<8;j++){let h=.62+j*.086;rock(401+j*55,514,.4+.103*j,P(t,h,h+.13,h+.27,h+.56))}burst(774,431,t,hit,.95);for(let j=0;j<10;j++){let v=R(t,1.43+j*.062,2.1+j*.062);if(v>0&&v<1){let X=lerp(775,309,v),Y=398-113*Math.sin(v*Math.PI)+j*4;glow(X,Y,24,'#a0ff84');ellipse(X,Y,5,5,'#eeffb3')}}risingParticles(t,x,y,P(t,1.93,2.17,2.57,2.94),true);})
 }
 else if(spec.kind==='howl'){
 hit=1.85;let lift=R(t,.5,.93),slam=R(t,.97,1.23);x+=55*(lift-R(t,2.2,2.7));y-=36*(lift-slam);
 pose=t<.26?'idle-mid':t<.44?'wind-up':t<.62?'coil':t<.97?'air':t<1.18?'dive':t<1.58?'impact':t<1.84?'low':t<2.22?'ranged':t<2.64?'open':'idle-up';
 
 fx.push(()=>{dust(411,t,1.15);burst(434,499,t,1.19,.64);for(let i=0;i<12;i++){let h=1.21+i*.057,X=423+46*i,Y=509+Math.sin(i*4)*13,A=P(t,h,h+.08,2.38,2.96);if(A){g.save();g.globalAlpha=A;line(X,Y,X+46,509+Math.sin((i+1)*4)*13,'#431812',17);line(X,Y,X+46,509+Math.sin((i+1)*4)*13,'#ffc56c',6);glow(X,Y,52,'#f3832c88');g.restore();rock(X,Y,.3+i*.105,P(t,h,h+.15,h+.31,h+.62))}}for(let j=0;j<4;j++){let h=hit+(j-1.5)*.112,xx=677+76*j;shards(xx,t,h);burst(xx,425,t,h,.61);sparkBurst(xx,426,t,h,'water',.54)}fracture(820,385,t,hit,1.14);
 dust(825,t,2.1)})
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=['dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',fury=m==='split',a=fast?.29:heavy?.56:.47;hit=m==='dash'?.66:fast?.78:heavy?1.38:arc?1.24:1.09;
 let u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.96)),z=(t-a)/(hit-a);
 x+=302*(u-v)-22*P(t,.08,a*.88,a,a+.12);y-=Math.sin(u*Math.PI)*(heavy?(m==='crash'?36:26):m==='slash'?19:7)+Math.sin(v*Math.PI)*9;
 let contact=heavy?'impact':arc?'strike':m==='slash'?'rake':'bite-closed';
 pose=t<.12?'idle-mid':t<a?'wind-up':t<hit?(heavy?(u<.57?'air':'dive'):z<.35?'open':t<hit-.073?'extend':contact==='bite-closed'?'half':contact):t<hit+.21?contact:v<.25?(heavy?'low':contact==='bite-closed'?'half':'extend'):v<.8?'open':fury&&t<2.58?'calm':'idle-mid';
 ghost=P(t,a,a+.08,hit-.13,hit-.03)*(m==='dash'?.48:.12);
 fx.push(()=>{dust(243,t,a);dust(571,t,hit-.05);if(fury||m==='breaker')fangs(t,763,394,hit-.21,.62);if(fury){fracture(765,380,t,hit,1.05);burst(779,378,t,hit+.08,.91)}if(m==='slash'||arc)rakeMarks(760,381,t,hit,arc);if(m==='breaker')fracture(764,399,t,hit);if(arc||heavy){for(let j=0;j<5;j++)rock(649+j*51,525,(m==='crash'?1:.61)*(.62+rand(j)*.56),P(t,hit+j*.028,hit+.24,hit+.31,hit+.61))}
 if(fury){g.save();g.globalAlpha=P(t,1.99,2.18,2.56,2.74);for(let j=0;j<3;j++){let yy=405-24*j-46*R(t,1.99,2.74);line(483,yy,500,yy-16,'#ffac52',5);line(500,yy-16,517,yy,'#ffac52',5)}g.restore()}
 burst(765,heavy?462:395,t,hit,fast?.53:.85);sparkBurst(762,heavy?450:385,t,hit,'water',fast?.46:.74)})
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
  x=300+240*R(t,.08,.84);y=378-24*P(t,.39,.88,1.1,1.65);
  pose=t<.34?idle(t):t<.52?'calm':t<.79?'raise':t<1.93?'victory': 'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;
  
  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose=t<1.19?'open':t<1.45?'defeat-sag':'impact';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }
 if(!pose)throw Error(spec.name);
const k=({'idle-up':20,'idle-mid':20,calm:19,open:21,extend:22,half:23,'bite-closed':24,'wind-up':19,launch:21,rush:22,ranged:22,heat:19,air:14,dive:2,impact:17,strike:16,flinch:8,recoil:21,'victory-settle':9,victory:10,'defeat-sag':6,'defeat-rest':11,rake:5,shield:7,braced:6,low:13,coil:1,raise:0})[pose];
return {k,x,rightInset:k>=19?141:undefined,y:y+(0),width:k>=19?[436,443,477,475,483,481][k-19]*.658:[280,296,440,0,0,338,334,285,300,288,285,459,274,381,338,0,306,352,310][k],hit,ghost,fx,under};
});
