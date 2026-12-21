// Briarhorn • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Briarhorn',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Thorn Charge","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Bramble Burst","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.86},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.3},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.86},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.14},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.87},
 {"name":"Root Rampart","kind":"armour","duration":2.8,"mode":"split","contact":1.02},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.93},
 {"name":"Nature's Guard","kind":"protect","duration":3.35,"mode":"guard"},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.52},
 {"name":"Rooted Stampede","kind":"stampede","duration":3.1,"mode":"crash","contact":1.5},
 {"name":"Faultline Charge","kind":"howl","duration":3.8,"mode":"signature","contact":1.84},
 {"name":"Horn Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","charge-run","thrust","uppercut","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","swipe","landing","ready"],[[442,369],[442,251],[442,277],[442,263],[442,249],[442,401],[442,366],[442,316],[426,442],[409,442],[409,442],[442,234],[442,359],[442,341],[406,442],[442,336],[442,335],[442,337],[442,404]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#bdff76':guard?'#ffd3a0':'#ff9b45',hi=water?'#fffed7':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'145,232,62':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'255,252,165':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#37bc5088');d.addColorStop(.55,'#8adc46');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#e3ffad',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#deff94':'#7cd16c',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function leaf(x,y,a,k=1){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);path('M-18 0 Q-4 -17 18 0 Q1 17 -18 0Z','#88ce31','#deff8c',1.3);line(-16,0,12,0,'#426f1f',1.7);g.restore()}
function bolt(x,y,X,Y,t,a,w=2,j=0){if(a<=0)return;g.save();g.globalAlpha=a;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((X+x)/2,(Y+y)/2-45,X,Y);g.strokeStyle='#9de573';g.lineWidth=w;g.stroke();for(let k=0;k<4;k++){let v=(k/4+t*1.8)%1;leaf(lerp(x,X,v),lerp(y,Y,v)-90*v*(1-v),v*4+j,.54)}g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.68;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<14;j++){let a=j*TAU/14,r=k*(27+u*(110+rand(j)*108));leaf(x+Math.cos(a)*r,y+Math.sin(a)*r*.75-45*Math.sin(u*3),a+u*6,k*(.55+rand(j)*.5))}g.restore()}
function charge(x,y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;glow(x,y,58,'#a1ff6688');for(let j=0;j<5;j++){let w=t*4+j*TAU/5;leaf(x+Math.cos(w)*41,y+Math.sin(w)*24,w+1,.56)}g.restore()}
function hedge(x,y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;for(let j=0;j<13;j++){let w=-1.36+j*.225;leaf(x+163*Math.cos(w),y+142*Math.sin(w),w+1.3,.96)}g.restore()}
function roots(x,y,t,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(1,a);g.globalAlpha=a;for(let j=-1;j<=1;j++){g.save();g.translate(24*j,0);g.rotate(j*.15);path('M-20 0 Q24 -62 -5 -129 Q-24 -183 9 -235 Q-2 -169 16 -134 Q39 -69 15 0Z','#88512d','#e3aa5f',3);path('M-12 -9 Q21 -83 5 -118 Q-11 -151 5 -201',null,'#a0cf40',5);for(let i=0;i<4;i++)leaf(i%2?21:-10,-47*i-54,i%2?-.72:.65,.96);g.restore()}g.restore()}
function rock(x,y,k,a){if(a<=0)return;g.save();g.translate(x,y);g.scale(k,k*a);g.globalAlpha=a;path('M-34 0 L-18 -62 23 -124 33 -46 22 0Z','#af643a','#ffc173',2.3);path('M-34 0 L-18 -62 23 -124 1 -42 -6 0Z','#ed9955');path('M-6 0 L1 -42 23 -124 16 -36 22 0Z','#79422d');g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#d6ae80');g.restore()}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'){
  const mode=spec.mode,big=mode==='inferno',pulse=mode==='pulse',res=mode==='resonance',release=big?1.04:pulse?.55:.79;hit=big?1.49:pulse?.93:res?1.52:1.27;
  let m=R(t,release,hit),a=P(t,.22,.45,release,release+.13),f=P(t,release-.04,release+.09,hit,hit+.2);
  pose=t<.22?'idle-mid':t<release?'heat':t<hit+.23?'ranged':t<hit+.45?'braced':'idle-mid';
  x-=10*a;
  fx.push(()=>{charge(x+102,432,t,a);charge(x-85,319,t,a*.7);let xx=lerp(x+141,tx-63,m),yy=lerp(345,365,m);
  if(big){for(let j=-1;j<2;j++)bolt(x+140,345,xx,yy+j*27,t,f,3.1,21*j);bolt(tx-49,165,tx-49,400,t,P(t,hit-.03,hit+.015,hit+.12,hit+.36),6,13);fracture(tx-50,ty,t,hit,1.1)}
  else if(mode==='ripple'||res){energyRings(xx,yy,t,f,res?1.35:.79);if(res){bolt(x+133,345,xx,yy,t,f,2);burst(tx-55,ty,t,hit,1.18)}}
  else if(mode==='fire'&&f>0){g.save();g.globalAlpha=f;glow(xx,yy,75,'#b2ed4aba');g.translate(xx,yy);g.rotate(t*11);for(let j=0;j<9;j++){g.rotate(TAU/9);path('M-10 -16 L0 -46 11 -15Z','#b6dd46','#f3ffac',1.4)}ellipse(0,0,22,22,'#955627');ring(0,0,20,20,'#f7c677',3);g.restore()}
  else if(f>0){bolt(x+138,345,xx,yy,t,f,pulse?1.8:2.8);g.save();g.globalAlpha=f;glow(xx,yy,pulse?44:76,'#b4ec62ed');ellipse(xx,yy,pulse?9:17,pulse?9:17,'#fffdd9');g.restore();charge(xx,yy,t,f*.76)}
  sparkBurst(tx-58,ty-28,t,hit,'water',big?1.26:.75);if(!res)burst(tx-57,ty-25,t,hit,big?1.23:.65)})
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=['slam','crash'].includes(mode),fast=['dash','quick','tap'].includes(mode),a=fast?.48:heavy?.67:.68;hit=mode==='dash'?.87:fast?.86:heavy?1.3:1.09;
  let u=R(t,a,hit),r=R(t,hit+.16,hit+(fast?.58:.78)),h=Math.sin(Math.PI*u),m=u-r;
  x=300+(mode==='slash'?312:319)*m-26*P(t,.23,.4,a,a+.14);
  y=378-h*(mode==='crash'?157:heavy?107:mode==='dash'?106:mode==='slash'?23:55)-Math.sin(r*Math.PI)*57;
  pose=t<.22?'idle-mid':t<a?'wind-up':t<hit?(heavy?(u<.48?'air':'dive'):mode==='slash'?(u<.48?'rush':'launch'):mode==='dash'?(u<.52?'rush':'dive'):'leap'):t<hit+.19?(mode==='slash'?'bite-closed':heavy?'impact':mode==='dash'?'strike':'rake'):r<.82?'leap':r<1?'impact':'idle-mid';
  if(pose==='leap')pose='rush';
  if(pose==='strike')y-=25;if(mode==='slash'&&t>=hit&&t<hit+.19)y-=9;
  ghost=P(t,a,a+.07,hit-.04,hit+.02)*(mode==='dash'?1:.4);
  fx.push(()=>{if(mode==='dash')for(let j=-1;j<=1;j++)bolt(182,370+30*j,x-66,y+j*18,t,ghost,2,12*j);
   if(mode==='split')slash(tx-69,386,t,hit,'normal',1.29);if(mode==='split'||mode==='breaker'){fracture(tx-55,ty,t,hit,mode==='breaker'?1.22:.9);bolt(tx-111,277,tx-11,462,t,P(t,hit-.04,hit,hit+.13,hit+.36),4)}
   if(heavy){burst(tx-98,491,t,hit,1.05);let v=(t-hit)/.55;if(v>=0&&v<1){g.save();g.globalAlpha=1-v;ring(tx-90,516,30+v*202,5+v*44,'#b4ec62',4);g.restore()}}
   sparkBurst(tx-(mode==='slash'?12:58),heavy?443:393,t,hit,'water',mode==='tap'?.45:mode==='slash'?.52:.84);
   if(!heavy)burst(tx-(mode==='slash'?16:52),399,t,hit,mode==='tap'?.37:mode==='slash'?.59:.85)})
 }
 else if(spec.kind==='sweep'){
 hit=1.14;let u=P(t,.5,hit,1.33,2.13);x+=309*u;y-=26*Math.sin(u*Math.PI);pose=t<.25?'idle-up':t<.5?'wind-up':t<.87?'launch':t<1.14?'strike':t<1.52?'rake':t<2.12?'rush':'idle-up';fx.push(()=>{slash(760,358,t,hit,'reverse',1.38);burst(764,348,t,hit,.88)})
 }
 else if(spec.kind==='armour'){
 hit=1.02;let f=P(t,.52,hit,1.19,1.69);x+=314*f;y-=36*Math.sin(f*Math.PI);pose=t<.28?'idle-mid':t<.52?'wind-up':t<1?'launch':t<1.25?'bite-closed':t<1.69?'rush':t<2.65?'shield':'idle-up';fx.push(()=>{burst(tx-64,398,t,hit,.97);roots(x+155,520,t,P(t,1.57,1.87,2.43,2.76))})
 }
 else if(spec.kind==='protect'){
 let h=2.09;pose=t<.23?'idle-mid':t<1.13?'victory-settle':t<1.37?'braced':t<2.7?'shield':'idle-up';x-=10*P(t,h,2.16,2.23,2.48);
 fx.push(()=>{risingParticles(t,x,y,P(t,.26,.47,.97,1.42),true);void 0;hedge(x,382,t,P(t,1.11,1.48,2.36,2.77));sparkBurst(455,385,t,h,'fire',.73);burst(445,384,t,h,.6);void 0})
 }
 else if(spec.kind==='howl'||spec.kind==='stampede'){
 let sig=spec.kind==='howl',a=sig?.82:.57;hit=sig?1.84:1.5;let u=C((t-a)/(hit-a)),v=R(t,hit+.28,hit+1.13),cycle=(u*3)%1;
 x+=320*(u*u*.45+u*.55-v)-42*P(t,.21,a,a,a+.2);y-=30*Math.sin(Math.PI*cycle)+44*Math.sin(Math.PI*v);
 pose=t<.23?'idle-mid':t<a?(sig?'heat':'wind-up'):t<hit?(cycle<.24?'launch':cycle<.65?'rush':'dive'):t<hit+.24?'bite-closed':t<hit+.47?(sig?'rake':'impact'):v<.84?'rush':v<1?'braced':'idle-up';
 
 if(sig)under.push(()=>{for(let j=0;j<8;j++){let h=hit-.55+j*.079;rock(350+69*j,527,.43+j*.115,P(t,h,h+.13,h+.48,h+.89))}});fx.push(()=>{for(let i=0;i<4;i++){let e=i/3,xx=287+320*(.45*e*e+.55*e);dust(xx,t,a+e*(hit-a));if(!sig)roots(xx-92,520,t,P(t,a+e*.93,a+e*.93+.15,a+e*.93+.26,a+e*.93+.59)*.63)}
 if(sig){fracture(810,362,t,hit,1.17);let f=P(t,2.35,2.53,3.15,3.48);g.save();g.globalAlpha=f;for(let j=0;j<3;j++){let yy=285+j*23+40*R(t,2.35,3.48);line(949,yy,966,yy+13,'#ffa467',5);line(966,yy+13,983,yy,'#ffa467',5)}g.restore()}
 else {for(let j=0;j<4;j++)rock(717+j*44,522,.55+rand(j)*.6,P(t,hit,hit+.12,hit+.22,hit+.5))}
 burst(791,393,t,hit,1.1);sparkBurst(795,390,t,hit,'water',1.03)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;ring(x+133,397,20,91,'#bbff7244',3);g.restore();bolt(x+98,459,x+143,318,t,b,1.8);burst(457,398,t,1.12,.54)})
  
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
return {k,x,y:y+(k===18?15:0),width:Math.min([344,355,378,347,385,331,342,290,321,308,354,372,343,342,310,292,343,349,353][k],(k===14||k===15?280:k===16?245:325)*dims[k][0]/dims[k][1]),hit,ghost,fx,under};
});
