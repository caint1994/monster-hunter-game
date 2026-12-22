// Luminala • pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Luminala',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Glow Tap","kind":"melee","duration":2.4,"mode":"tap","contact":0.78},
 {"name":"Light Flicker","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Radiant Dash","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Solar Flare","kind":"protect","duration":3.35,"mode":"solar","contact":1.43},
 {"name":"Lightstream","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Dawn Dust","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Antler Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[312,442],[440,442],[442,377],[355,442],[442,308],[442,310],[422,442],[442,396],[391,442],[317,442],[353,442],[442,218],[442,356],[350,442],[438,442],[442,413],[442,409],[442,417],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<1.63?'idle-mid':'idle-up'}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#ffd75e':guard?'#ffd3a0':'#ff9b45',hi=water?'#efffff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'255,219,91':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'255,247,190':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#fff3b5',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#ffe38c':'#eefcff',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#fbd36255');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function starShower(x,y,t,a,k=1){if(a<=0)return;g.save();g.globalCompositeOperation='screen';for(let j=0;j<32;j++){let u=(t*.8+rand(j+12))%1,ang=TAU*rand(j*4+2),r=(15+u*110)*k,xx=x+Math.cos(ang)*r,yy=y+Math.sin(ang)*r*.91-37*u;g.globalAlpha=a*Math.sin(Math.PI*u);let z=(2+rand(j+4)*8)*k;g.save();g.translate(xx,yy);g.rotate(t*.6+j);path('M0 '+(-z)+' Q1 0 '+z+' 0 Q0 1 0 '+z+' Q-1 0 '+(-z)+' 0 Q0 -1 0 '+(-z)+'Z',j%3?'#fff1a3':'#ffffff');g.restore()}g.restore()}
function starRay(x,y,X,Y,t,a,k=1){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;let dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1;g.translate(x,y);g.rotate(Math.atan2(dy,dx));let z=20*k;path('M0 '+(-z*.41)+' Q'+(len*.55)+' '+(-z)+' '+len+' 0 Q'+(len*.65)+' '+z+' 0 '+(z*.41)+'Z','#ffcc5477','#ffe6a5',2);line(0,0,len,0,'#fffbe4',3.8*k);glow(len,0,44*k,'#ffeaae');g.restore()}
function gust(x,y,t,a,k){
 if(a<=0)return;g.save();g.translate(x,y);g.rotate(-.19);g.scale(k,k);g.globalAlpha=a;
 for(let i=0;i<8;i++){let u=(i/8+t*1.31)%1,r=59+111*u,ang=t*12+i*1.6;g.globalAlpha=a*Math.sin(Math.PI*u);g.beginPath();g.ellipse(0,119-244*u,r,25+16*u,0,ang,ang+4.9);g.lineWidth=2+7*u;g.strokeStyle=i%3?'#ffe6a1':'#fff5c2';g.stroke()}
 for(let i=0;i<22;i++){let f=(rand(i)+t*.87)%1,ang=t*8+i*2;g.save();g.translate((86+94*f)*Math.cos(ang),125-f*250+26*Math.sin(ang));g.rotate(ang*.5);g.globalAlpha=a*Math.sin(f*Math.PI);path('M-14 0 Q0 -8 14 0 Q-2 6 -14 0',i%2?'#fff5b0':'#92ffe1');g.restore()}g.restore()
}
function boost(x,t,h){g.save();g.globalAlpha=P(t,h,h+.15,h+.48,h+.74);for(let i=0;i<3;i++){let yy=445-i*27-72*R(t,h,h+.76);line(x-180,yy,x-160,yy-17,'#fff1ad',5);line(x-160,yy-17,x-140,yy,'#fff1ad',5)}g.restore()}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.68||t>1.73?'braced':'shield'}
function pebble(x,y,r,a){g.save();g.translate(x,y);g.rotate(a);g.scale(r,r);path('M-1 -.45 L-.05 -1 .9 -.5 .81 .4 -.2 .84 -1 .36Z','#e9af34','#ffe575',.13);path('M-1 -.45 L-.05 -1 .9 -.5 .2 -.16Z','#ffffff');g.restore()}
function burst(x,y,t,h,k=1){let u=(t-h)/.65;if(u<0||u>1)return;g.save();g.globalAlpha=1-u*u;for(let j=0;j<21;j++){let a=j*TAU/21,r=k*(22+u*(90+rand(j)*109));pebble(x+Math.cos(a)*r,y+Math.sin(a)*r*.61-78*Math.sin(u*3)+48*u, k*(3+rand(j)*8),a+u*6)}g.restore()}
function dust(x,t,h){let u=(t-h)/.47;if(u<0||u>1)return;g.save();g.globalAlpha=.67*(1-u);for(let i=0;i<14;i++)ellipse(x+(rand(i+2)-.5)*(40+170*u),515-64*rand(i+31)*u,6+15*u,4+10*u,'#cfeeff');g.restore()}
function rakeMarks(x,y,t,h,reverse=false){let u=(t-h+.075)/.39;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(1,reverse?-1:1);g.globalAlpha=Math.sin(Math.PI*u);for(let j=-1;j<2;j++){g.save();g.translate(j*28,j*-9);g.rotate(-.12+.24*u);path('M-89 -100 Q-5 -3 79 96 Q-45 6 -89 -100Z','#ffd288','#fff6ce',3);g.restore()}g.restore()}

let pose=idle(t),x=300,y=378,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){y-=0;pose=t<1.17||t>1.42?'idle-mid':'idle-up'}
 else if(spec.kind==='ranged'){
 let m=spec.mode,res=m==='resonance',p=m==='pulse',a=p?.39:.67;hit=res?1.54:p?.86:1.29;let u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.18);
 pose=t<.2?'idle-mid':t<a?'heat':t<hit+.17?'ranged':t<hit+.39?'braced':'idle-up';
 fx.push(()=>{let xx=lerp(426,773,u),yy=lerp(333,370,u);if(f>0){g.save();g.globalAlpha=f;
 if(m==='fire'){starRay(450,337,xx,yy,t,f,.52);starShower(xx,yy,t,f,.68)}
 else if(p){starRay(lerp(395,xx,u*.5),yy,xx+32,yy,t,f,.65);starShower(xx,yy,t,1,.53);glow(xx,yy,65,'#fff19bcc')}
 else{energyRings(xx,yy,t,f,res?1.31:.84);if(res)starRay(452,344,xx,yy,t,f,1.16)}
 g.restore()}if(res)boost(x,t,1.97);burst(762,384,t,hit,res?1.22:.83);sparkBurst(763,376,t,hit,'water',res?1.1:.65)})
 }


 else if(spec.kind==='protect'){
 hit=1.43;pose=t<.3?'idle-mid':t<.85?'heat':t<1.65?'ranged':t<2.94?'victory-settle':'idle-mid';
 
 
 under.push(()=>starShower(x,345,t,P(t,.21,.68,1.06,1.48),1.03));
 fx.push(()=>{let a=P(t,.86,1.17,1.43,1.68);starRay(430,300,lerp(455,773,R(t,.91,hit)),367,t,a,1.4);starShower(767,373,t,P(t,1.37,1.56,1.92,2.28),1.1);sparkBurst(765,380,t,hit,'water',1.12);risingParticles(t,x,y,P(t,2.05,2.2,2.78,3.24),true);})
 }
 else if(spec.kind==='howl'){
 hit=1.85;pose=t<.23?'idle-mid':t<.92?'heat':t<1.18?'rear':t<2.06?'ranged':t<2.46?'impact':t<3.53?'victory-settle':'idle-mid';
 
 
 under.push(()=>{starShower(x,343,t,P(t,.24,.68,1.35,1.89),1.35);glow(x,353,132,'rgba(255,217,97,'+(.4*P(t,.4,.8,1.1,1.45))+')')});
 fx.push(()=>{let u=R(t,1.18,hit),a=P(t,1.1,1.43,1.85,2.19);starRay(427,270,lerp(444,788,u),367,t,a,1.62);starShower(lerp(427,773,u),lerp(270,367,u),t,a,1.13);sparkBurst(770,374,t,hit,'water',1.30);starShower(773,372,t,P(t,1.7,1.91,2.23,2.51),1.45);starShower(x,371,t,P(t,2.3,2.55,3.25,3.55),1.35);risingParticles(t,x,y,P(t,2.22,2.49,3.26,3.64),true);})
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
 let m=spec.mode,fast=['ambush','dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',a=fast?.27:heavy?.5:.43;
 hit=m==='dash'?.66:fast?.78:heavy?1.38:arc?1.24:1.09;
 let u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.97)),z=(t-a)/(hit-a);
 x+=314*(u-v)-22*P(t,.1,a-.02,a,a+.17);y-=Math.sin(u*Math.PI)*(heavy?(m==='crash'?77:53):m==='ambush'?86:m==='dash'?29:20)+Math.sin(v*Math.PI)*18;
 let contact=m==='ambush'?'strike':heavy?'dive':arc||m==='dash'?'rake':m==='split'||m==='breaker'?'strike':m==='tap'?'strike':'bite-closed';
 pose=t<.12?'idle-mid':t<a?'wind-up':t<hit?(heavy?(z<.19?'air':z<.8?'rush':'dive'):z<.31?'launch':'rush'):t<hit+.23?contact:v<.3?'launch':v<.72?'rush':v<.97?'impact':arc&&t<2.68?'victory':'idle-mid';
 ghost=P(t,a,a+.09,hit-.12,hit)*(m==='dash'?1:.38);
 
 fx.push(()=>{if(m==='ambush')gust(745,380,t,P(t,.6,.77,.97,1.48),.7);if(m==='dash'||arc)rakeMarks(769,371,t,hit,arc);if(m==='tap'){starShower(761,374,t,P(t,hit-.1,hit+.07,hit+.21,hit+.4),.50);}if(m==='breaker'||m==='split')fracture(759,376,t,hit);if(heavy){gust(726,420,t,P(t,hit-.08,hit+.12,hit+.31,hit+.79),m==='crash'?1:.7);dust(725,t,hit)}sparkBurst(768,heavy?445:370,t,hit,'water',fast?.57:.86)})
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;
  fx.push(()=>{let b=P(t,.39,.6,1.75,2.01);if(!b)return;g.save();g.globalAlpha=b;g.translate(x+116,387);path('M-84 -81 Q0 -113 48 -77 L50 32 Q28 81 0 105 Q-52 79 -84 32Z','#ffdb4930','#fff1a2',3.5);g.restore();starShower(x+130,390,t,b,.75);burst(457,398,t,1.12,.54)})
  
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
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#fff3b5');}g.restore()});
 }
 
const k=({ 'idle-up':9,'idle-mid':0,'idle-down':6,'wind-up':1,charge:1,launch:18,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':3,ranged:13,heat:12,air:14,dive:15,impact:17,rear:3,strike:16,lure:12,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,blink:9,hurt:12,pain:8,cover:17,shield:7,braced:6})[pose];
return {k,x,y:y-(k===14?15:0),width:[260,291,360,291,385,374,302,393,299,252,308,401,333,285,303,334,358,318,359][k],hit,ghost,fx,under};
});
