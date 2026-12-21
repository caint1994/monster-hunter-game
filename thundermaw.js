// Thundermaw • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Thundermaw',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Thunder Fang","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Lightning Roar","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.86},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.3},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.86},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Thunder Rake","kind":"multi","duration":3,"mode":"rake","contact":1.63},
 {"name":"Thunder Pounce","kind":"melee","duration":2.1,"mode":"dash","contact":0.87},
 {"name":"Guard Split","kind":"melee","duration":2.5,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.93},
 {"name":"Lightning Surge","kind":"ranged","duration":3.35,"mode":"inferno","contact":1.49},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.52},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.3},
 {"name":"Crown of Lightning","kind":"howl","duration":3.8,"mode":"signature","contact":1.68},
 {"name":"Cross Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","swipe","landing","ready"],[[406,442],[442,347],[442,247],[442,347],[442,345],[442,316],[442,321],[407,442],[442,420],[424,442],[442,412],[442,249],[442,349],[442,394],[442,394],[442,427],[442,373],[442,353],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#ffe13b':guard?'#ffd3a0':'#ff9b45',hi=water?'#fffed7':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'255,203,31':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'255,252,165':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#ff921888');d.addColorStop(.55,'#ffc221');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#fff2af',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#fff597':'#ffb822',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function bolt(x,y,X,Y,t,a=1,w=3,seed=0){
 if(a<=0)return;g.save();g.globalAlpha=C(a);g.lineJoin='round';let d=Math.hypot(X-x,Y-y),n=Math.max(4,Math.floor(d/22));g.beginPath();g.moveTo(x,y);for(let j=1;j<n;j++){let u=j/n,z=(rand(seed+Math.floor(t*22)*37+j*17)-.5)*Math.min(62,d*.43);g.lineTo(lerp(x,X,u)-(Y-y)*z/d,lerp(y,Y,u)+(X-x)*z/d)}g.lineTo(X,Y);for(let [v,c] of [[4,'#ffce223c'],[1.9,'#ffce22'],[.75,'#fffde3']]){g.strokeStyle=c;g.lineWidth=w*v;g.stroke()}g.restore()
}
function burst(x,y,t,h,k=1){let u=(t-h)/.52;if(u<0||u>1)return;for(let j=0;j<9;j++){let a=j*TAU/9,r=k*(53+u*107);bolt(x+Math.cos(a)*r*.38,y+Math.sin(a)*r*.38,x+Math.cos(a)*r,y+Math.sin(a)*r,t,1-u,2,17*j)}}
function charge(x,y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;glow(x,y,72,'#ffce2294');for(let j=0;j<4;j++){let w=t*5+j*TAU/4;bolt(x,y,x+Math.cos(w)*52,y+Math.sin(w)*52,t,a,1.4,j*53)}g.restore()}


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
  else if(mode==='fire'){for(let j=0;j<3;j++){let q=C(m*1.42-j*.2);energyRings(lerp(x+145,tx-48,q),lerp(346,380,q),t,f*(1-j*.19),.52+q*.51)}bolt(x+144,345,xx,yy,t,f,3.4)}
  else if(f>0){bolt(x+138,345,xx,yy,t,f,pulse?1.8:2.8);g.save();g.globalAlpha=f;glow(xx,yy,pulse?44:76,'#ffce22ed');ellipse(xx,yy,pulse?9:17,pulse?9:17,'#fffdd9');g.restore();charge(xx,yy,t,f*.76)}
  sparkBurst(tx-58,ty-28,t,hit,'water',big?1.26:.75);if(!res)burst(tx-57,ty-25,t,hit,big?1.23:.65)})
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=['slam','crash'].includes(mode),fast=['dash','quick','tap'].includes(mode),a=fast?.48:heavy?.67:.68;hit=mode==='dash'?.87:fast?.86:heavy?1.3:1.09;
  let u=R(t,a,hit),r=R(t,hit+.16,hit+(fast?.58:.78)),h=Math.sin(Math.PI*u),m=u-r;
  x=300+(mode==='slash'?346:319)*m-26*P(t,.23,.4,a,a+.14);
  y=378-h*(mode==='crash'?157:heavy?107:mode==='dash'?106:mode==='slash'?96:55)-Math.sin(r*Math.PI)*57;
  pose=t<.22?'idle-mid':t<a?'wind-up':t<hit?(heavy?(u<.48?'air':'dive'):mode==='slash'?(u<.48?'rush':'launch'):mode==='dash'?(u<.52?'rush':'dive'):'leap'):t<hit+.19?(mode==='slash'?'bite-closed':heavy?'impact':mode==='dash'?'impact':'rake'):r<.82?'leap':r<1?'impact':'idle-mid';
  if(mode==='slash'){fx.push(()=>fangs(t,tx+9,ty-2,hit-.35,.68));}if(pose==='leap')pose='rush';
  if(pose==='strike')y-=25;if(mode==='slash'&&t>=hit&&t<hit+.19)y-=9;
  ghost=P(t,a,a+.07,hit-.04,hit+.02)*(mode==='dash'?1:.4);
  fx.push(()=>{if(mode==='dash')for(let j=-1;j<=1;j++)bolt(182,370+30*j,x-66,y+j*18,t,ghost,2,12*j);
   if(mode==='split'||mode==='breaker'){fracture(tx-55,ty,t,hit,mode==='breaker'?1.22:.9);bolt(tx-111,277,tx-11,462,t,P(t,hit-.04,hit,hit+.13,hit+.36),4)}
   if(heavy){burst(tx-98,491,t,hit,1.05);let v=(t-hit)/.55;if(v>=0&&v<1){g.save();g.globalAlpha=1-v;ring(tx-90,516,30+v*202,5+v*44,'#ffce22',4);g.restore()}}
   sparkBurst(tx-(mode==='slash'?12:58),heavy?443:393,t,hit,'water',mode==='tap'?.45:mode==='slash'?.52:.84);
   if(!heavy)burst(tx-(mode==='slash'?16:52),399,t,hit,mode==='tap'?.37:mode==='slash'?.59:.85)})
 }
 else if(spec.kind==='multi'){
  const h1=.87;hit=1.63;let m=P(t,.46,h1,1.01,1.34),n=P(t,1.27,hit,1.79,2.37);
  x+=310*m+329*n;y-=Math.sin(m*Math.PI)*65+Math.sin(n*Math.PI)*85+42*(m+n);
  pose=t<.24?'idle-mid':t<.46?'impact':t<.76?'rush':t<1.04?'strike':t<1.34?'air':t<1.6?'dive':t<1.82?'rake':t<2.23?'rush':t<2.43?'impact':'idle-mid';
  
  fx.push(()=>{for(let h of [h1,hit]){slash(tx-64,380,t,h,h===h1?'normal':'reverse',1.24);sparkBurst(tx-65,395,t,h,'water',.73);burst(tx-76,399,t,h,.7)}bolt(373,401,x-50,y,t,.63*Math.max(m,n),2.1)});
 }
 else if(spec.kind==='howl'){
  hit=1.68;let a=P(t,.28,.78,1.11,1.45),f=P(t,.82,1.28,1.83,2.15);
  
  pose=t<.24?'idle-up':t<.86?'heat':t<1.32?'victory':t<2.12?'ranged':t<3.18?'victory-settle':'idle-up';
  fx.push(()=>{charge(323,299,t,a);charge(414,400,t,a);let cy=268-30*f;
  g.save();g.globalAlpha=f;g.translate(805,cy);g.scale(f,f);glow(0,0,135,'#ffbd2b88');let gold=g.createLinearGradient(0,-55,0,24);gold.addColorStop(0,'#fffde1');gold.addColorStop(.55,'#ffcb15');gold.addColorStop(1,'#da7400');path('M-94 -38 L-47 -6 0 -61 47 -6 94 -38 73 24 -73 24Z',gold,'#fff8bd',4);line(-69,16,69,16,'#fff6ac',3);path('M0 -24 L10 -7 0 9 -10 -7Z','#fffbe7');g.restore();
  for(let j=-1;j<=1;j++){let h=hit+.065*j;bolt(805+j*66,cy+24,805+j*47,264+R(t,h-.25,h)*190,t,P(t,h-.25,h-.09,h+.12,h+.36),4.7,33*j)}
  burst(800,414,t,hit,1.31);sparkBurst(800,411,t,hit,'water',1.12);let v=P(t,2.17,2.35,2.87,3.13);g.save();g.globalAlpha=v;for(let j=0;j<3;j++){let yy=436-j*32-50*R(t,2.17,3.13);line(460,yy,480,yy-18,'#ffe355',5);line(480,yy-18,500,yy,'#ffe355',5)}g.restore()})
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
  x=300;y=378-103*P(t,.39,.88,1.1,1.65);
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
return {k,x,y:y+(k===18?3:0),width:Math.min([302,337,393,346,346,381,342,290,321,308,354,372,343,342,310,292,343,349,336][k],(k===14||k===15?259:k===16?245:325)*dims[k][0]/dims[k][1]),hit,ghost,fx,under};
});
