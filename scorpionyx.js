// Scorpionyx: 18 illustrated action poses plus the original neutral portrait.
// Crystal pincers, venom and stinger effects are visual only; battle rules unchanged.
window.ScanbornStills?.register('Scorpionyx',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Scorpion Pincer","kind":"melee","duration":2.4,"mode":"pincer","contact":1.09},
 {"name":"Poison Nova","kind":"ranged","duration":2.6,"mode":"nova","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Barbed Rend","kind":"sweep","duration":3,"mode":"barb","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Barbed Disruption","kind":"melee","duration":2.8,"mode":"disrupt","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Toxic Sting","kind":"ranged","duration":3.35,"mode":"toxic","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Blackthorn Sting","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","scuttle","clamp","sweep","brace","shield","recoil","proud","cheer","rest","charge","release","spring","dive","thrust","landing","ready"],[[442,409],[409,380],[436,336],[442,328],[428,409],[442,322],[426,344],[402,353],[441,394],[442,401],[441,391],[442,284],[408,442],[442,352],[440,347],[442,340],[442,266],[442,251],[442,351]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#fffbc0','#c8fa35','#81ba30','#ffb347','#a75c27','#ae91db'];
 const idle=t=>t%1.7<1.15?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function shower(X,Y,time,h,size=1){
  const u=(time-h)/.58;if(u<0||u>1)return;
  g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;g.globalCompositeOperation='screen';glow(0,0,72,'#c4fa3588');
  for(let j=0;j<22;j++){
   const a=j*TAU/22+rand(j)*.45,r=13+u*(90+rand(j+13)*48),xx=Math.cos(a)*r,yy=Math.sin(a)*r*.73;
   g.save();g.translate(xx,yy);g.rotate(a);const s=(4+rand(j+4)*9)*(1-.42*u);
   path('M'+(-s)+' 0 L'+(s*.3)+' '+(-s*.7)+' L'+s+' 0 L'+(s*.3)+' '+s*.7+'Z',hues[j%6],null);g.restore();
  }
  for(let j=0;j<3;j++)ring(0,0,15+u*(85+j*18),9+u*(58+j*11),hues[j],2.4);g.restore();
 }
 function stinger(X,Y,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;glow(0,0,45,'#a6ee2d91');
  path('M-48 -6 Q-8 -28 20 -15 L43 0 Q20 17 -7 22 Z','#83b31e','#eaff9e',2.4);
  path('M-25 -5 Q-4 -17 20 -9 L31 0 Q-5 6 -25 -5Z','#deff63',null);
  for(let j=0;j<5;j++)ellipse(-39-j*10,Math.sin(j*2)*9,6-j*.6,3.6-j*.3,hues[j%6]);g.restore();
 }
 function clamp(X,Y,time,h,size=1){
  const q=P(time,h-.11,h+.03,h+.20,h+.42);if(q<=0)return;
  const gap=8+38*(1-R(time,h-.14,h+.12));
  g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=q;
  for(const a of [-1,1]){
   g.save();g.scale(1,a);g.translate(0,-gap);
   path('M-84 -52 Q-28 -97 51 -46 L77 -18 37 -27 26 -10 9 -22 -8 -4 -22 -20 -34 0 Q-68 -4 -84 -52Z','#dc8a32b9','#ffeaa1',3.4);
   path('M-72 -46 L-35 -66 14 -55 49 -37 -8 -27 -37 -13Z','#ffc65a94','#fff3c3',1.5);g.restore();
  }g.restore();
 }
 function slash(X,Y,time,h,size=1){
  const u=(time-h+.07)/.44;if(u<0||u>1)return;
  g.save();g.translate(X,Y);g.rotate(-.7+u*1.4);g.scale(size,size);g.globalAlpha=Math.sin(Math.PI*u);
  for(let j=0;j<2;j++){
   g.translate(0,j*20);
   path('M-115 -77 Q-15 -112 101 59 Q-10 -5 -115 -77Z','#fac463','#ffedb7',2.2);
   path('M-102 -63 Q-15 -85 82 45 Q-13 -2 -102 -63Z','#92d32a',null);
  }g.restore();
 }
 function crystal(X,Y,r,a=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(r/80,r/80);g.globalAlpha=a;
  path('M0 -105 L76 -56 90 28 54 77 0 104 -52 77 -90 28 -76 -56Z','#9b692f46','#ffe1a2',4.4);
  path('M0 -80 L60 -43 65 21 40 55 0 78 -40 55 -65 21 -60 -43Z','#9ade2e30','#dcfc72',3);
  path('M0 -103 L0 101 M-76 -55 L55 76 M76 -55 L-55 76 M-90 28 L90 28',null,'#fbc768',2.8);g.restore();
 }
 function cloud(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<18;j++){const z=(time*.55+rand(j))%1,th=time*1.7+j*TAU/18,r=(35+z*70)*size;ellipse(X+Math.cos(th)*r,Y+Math.sin(th)*r*.4-z*42,(3+rand(j+10)*5)*size,(3+rand(j+5)*4)*size,hues[j%6]);}
  for(let j=0;j<3;j++)ring(X,Y+(j-1)*16,(45+j*25)*size,(15+j*14)*size,hues[j],2.2);g.restore();
 }
 function spikes(X,Y,time,h,size=1){
  const u=(time-h)/.72;if(u<0||u>1)return;
  const a=Math.sin(u*Math.PI);g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  for(let j=0;j<7;j++){
   const angle=(j-3)*.19,xx=(j-3)*34,yy=Math.abs(j-3)*5;g.save();g.translate(xx,yy);g.rotate(angle);
   const height=(55+rand(j+3)*65)*a;
   path('M-13 6 L-19 '+(-height*.43)+' L-1 '+(-height)+' L19 '+(-height*.18)+' L10 8Z','#654b5c','#d7fc61',2);
   path('M-1 '+(-height)+' L19 '+(-height*.18)+' 10 8 L1 1Z','#baf12b8c',null);g.restore();
  }g.restore();
 }
 function heal(X,Y,time,a){
  if(a<=0)return;g.save();
  for(let j=0;j<15;j++){const u=(time*.7+rand(j))%1;g.globalAlpha=a*Math.sin(u*Math.PI);ellipse(X+(rand(j+30)-.5)*185,Y+45-u*145,3+rand(j+5)*3,4,hues[j%6]);}g.restore();
 }
 if(spec.kind==='ranged'){
  const m=spec.mode,a=m==='pulse'?.31:.53;hit=spec.contact;const u=R(t,a,hit),f=P(t,a-.11,a+.13,hit,hit+.24);
  k=t<.16?0:t<a?12:t<hit+.21?13:t<hit+.40?6:18;
  under.push(()=>cloud(x,390,t,P(t,.16,a,a+.04,hit),.66));
  fx.push(()=>{
   const n=m==='nova'?7:m==='ripple'?3:m==='resonance'?5:m==='toxic'?2:1;
   for(let j=0;j<n;j++){const xx=lerp(x+97,774,u)-j*17,yy=lerp(316,384,u)+Math.sin(j*2.1+t*6)*(m==='nova'?45:19);stinger(xx,yy,f,m==='toxic'?1.3:.85);}
   shower(770,386,t,hit,m==='nova'?1.34:m==='resonance'?1.22:.78);
   if(m==='nova'||m==='toxic')cloud(770,404,t,P(t,hit,hit+.14,hit+.54,hit+.87),1.1);
  });
 }else if(spec.kind==='signature'){
  // Blackthorn Sting: contract the tail, spring, strike with one stinger.
  // Toxic crystal thorns burst at contact; all effects are visual only.
  hit=spec.contact;const u=R(t,.98,hit),v=R(t,hit+.24,3.12);
  x+=304*(u-v);y-=58*Math.sin(Math.PI*u)+13*Math.sin(Math.PI*v);
  k=t<.22?0:t<.71?12:t<.98?1:t<hit-.40?14:t<hit-.12?2:t<hit+.24?15:t<hit+.48?16:v<.57?3:v<.96?17:18;
  ghost=P(t,.98,1.24,hit-.07,hit+.17)*.58;
  under.push(()=>cloud(x,390,t,P(t,.23,.61,1.30,1.80),1.13));
  fx.push(()=>{
   const a=P(t,.28,.59,1.25,1.62);
   if(a>0){g.save();g.globalAlpha=a;glow(x+48,300,84,'#aafd338f');g.restore();}
   const z=R(t,1.35,hit),q=P(t,1.30,1.45,hit,hit+.13);
   if(q>0){const xx=lerp(x+79,770,z),yy=lerp(310,382,z);g.save();g.globalAlpha=q;g.translate(xx,yy);g.rotate(.37);path('M-110 -47 Q-18 -71 61 -17 L97 9 40 40 Q27 13 51 0 Q-28 -20 -110 -47Z','#7ab12b8c','#e7ff9e',3);g.restore();stinger(xx,yy,q,1.37);}
   clamp(765,382,t,hit,.85);shower(770,385,t,hit,1.6);spikes(770,444,t,hit,1.16);cloud(770,401,t,P(t,hit,hit+.14,hit+.74,hit+1.03),1.27);
  });
 }else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash'].includes(m),arc=['barb','arc','dash','disrupt'].includes(m),a=fast?.22:heavy?.50:.40;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=304*(u-v)-25*P(t,.09,a-.035,a,a+.12);y-=Math.sin(u*Math.PI)*(heavy?52:arc?16:13)+Math.sin(v*Math.PI)*9;
  const contact=heavy?15:arc?5:m==='pincer'?16:4;
  k=t<.11?0:t<a?1:t<hit?(heavy?(z<.22?14:z<.79?2:15):z<.35?18:3):t<hit+.21?contact:v<.31?18:v<.69?3:v<.97?17:idle(t);
  ghost=P(t,a,a+.08,hit-.08,hit)*(m==='dash'?.95:.24);
  fx.push(()=>{
   if(arc)slash(766,379,t,hit);
   if(m==='pincer'||m==='breaker')clamp(765,382,t,hit,m==='breaker'?1.13:.94);
   if(heavy){const q=(t-hit)/.57;if(q>0&&q<1){g.save();g.globalAlpha=1-q;for(let j=0;j<3;j++)ring(768,445,19+q*(100+j*17),7+q*(37+j*9),hues[j],2.7);g.restore();}}
   shower(768,heavy?445:385,t,hit,fast?.56:heavy?1.2:.8);if(m==='disrupt')spikes(770,440,t,hit,.68);
  });
 }else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=13*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{crystal(x+115,382,71,P(t,.37,.62,1.72,2.02)*.86);shower(450,403,t,1.12,.46);});
 }else if(spec.kind==='hit'){
  const h=.88,u=P(t,h,h+.11,h+.20,h+.56);x-=42*u;y-=8*u;if(t>=h&&t<h+.32)k=8;else if(t>=h+.32&&t<h+.55)k=6;
 }else if(spec.kind==='heal'){
  k=t>=.42&&t<1.75?9:idle(t);fx.push(()=>heal(x,390,t,P(t,.30,.62,1.55,1.98)));
 }else if(spec.kind==='win'){
  y-=25*P(t,.40,.88,1.09,1.65);k=t<.34?idle(t):t<.79?18:t<1.65?10:9;fx.push(()=>heal(x,390,t,P(t,.38,.70,1.70,2.5)));
 }else if(spec.kind==='lose'){
  const h=.68;if(t>=h&&t<.98){k=8;x-=23*P(t,h,h+.12,.91,1.04)}
  else if(t>=.98&&t<1.59)k=t<1.28?6:17;
  else if(t>=1.59){k=11;y=378+10*R(t,1.59,2.45)}
 }
 return {k,x,y,width:[335,282,301,344,295,365,294,277,304,314,304,342,302,310,304,375,389,321,331][k],rightInset:[142,117,116,150,133,159,130,121,129,135,148,150,121,144,130,150,150,144,142][k],hit,ghost,fx,under};
});
