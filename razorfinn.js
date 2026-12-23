// Razorfinn: 19 visually audited bipedal shark battle poses, two blade-fin arms and one forked tail.
// Original neutral portrait retained. All water effects are cosmetic only.
window.ScanbornStills?.register('Razorfinn',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Fin Jab","kind":"melee","duration":2.4,"mode":"impact","contact":1.09},
 {"name":"Brine Shot","kind":"ranged","duration":2.6,"mode":"brine","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Reef Pursuit","kind":"sweep","duration":3,"mode":"pursuit","contact":1.24,"aliases":["Razor Arc"]},
 {"name":"Reef Flash","kind":"melee","duration":2.1,"mode":"dash","contact":0.66,"aliases":["Flash Strike"]},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Coral Rush","kind":"melee","duration":2.4,"mode":"coral","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Wake Cutter","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[442,396],[442,408],[442,368],[442,351],[442,372],[435,437],[442,442],[442,414],[442,428],[442,425],[410,441],[442,440],[442,413],[393,411],[442,409],[442,340],[442,340],[442,388],[442,423]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const aqua=['#edfcff','#b9f5ff','#55dcff','#28aee5','#197fb9','#124777'];
 const idle=t=>t%1.7<1.37?0:5;
 let k=idle(t),x=300,y=378-1.8*Math.sin(t*TAU/1.7),hit=99,fx=[],under=[];
 const {mode:m}=spec;
 function drop(X,Y,r,a=1,angle=0,c=aqua[1]){
  if(a<=0||r<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  path('M0 -1 Q.8 -.05 .66 .43 Q.41 .91 0 .91 Q-.43 .91 -.65 .43 Q-.8 -.04 0 -1Z',c,aqua[0],.07);g.restore();
 }
 function splash(X,Y,time,at,size=1){
  const u=(time-at)/.65;if(u<0||u>=1)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,92+28*u,'#42d2f7a0');ring(0,0,20+103*u,13+69*u,'#c1f8ff',3.3);
  for(let j=0;j<18;j++){const th=j*TAU/18+rand(j),r=12+(70+65*rand(j+4))*u;drop(Math.cos(th)*r,Math.sin(th)*r*.72,4+9*rand(j+17)*(1-u),.90,th+Math.PI/2,aqua[j%4]);}
  g.restore();
 }
 function current(X,Y,time,a,rad=70){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.6,'#53dafa70');
  for(let j=0;j<3;j++){g.save();g.rotate(time*.75+j*TAU/3);g.scale(rad/70,rad/70);path('M-72 -10 Q-45 -51 0 -20 Q36 3 73 -28 Q53 19 3 7 Q-41 -25 -72 -10Z','#249adf6b','#b2f4ffbc',2.1);g.restore();}
  for(let j=0;j<10;j++){const th=time*2+j*TAU/10;drop(Math.cos(th)*rad,Math.sin(th)*rad*.56,4+j%4,.86,th,aqua[j%3]);}g.restore();
 }
 function bubble(X,Y,time,a,rad=38){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.7,'#13d2fc92');
  ellipse(0,0,rad*.8,rad*.62,'#239cd9b5');ring(0,0,rad,rad*.77,'#a5f3ff',3);
  for(let j=0;j<5;j++){const th=time*2.1+j*TAU/5;ellipse(Math.cos(th)*rad*.65,Math.sin(th)*rad*.44,4+j%3,3+j%3,aqua[j%3]);}
  ellipse(-rad*.22,-rad*.2,rad*.23,rad*.10,'#e6fdffdb');g.restore();
 }
 function wake(X,Y,time,a,rad=112){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;g.scale(rad/112,rad/112);
  const d='M-116 10 Q-50 -94 95 -24 Q109 -16 128 19 Q42 -21 -15 8 Q-81 37 -116 10Z';
  glow(12,-5,112,'#1badefa3');path(d,'#22b6ec8d','#d7faff',3.3);
  path('M-97 2 Q-41 -56 91 -16 Q35 -40 -20 -13 Q-67 13 -97 2Z','#baf6ffba');
  for(let j=0;j<12;j++){const th=j*.46+time;drop(-101+j*19,-17+30*Math.sin(th),3+j%5,.9,th,aqua[j%4]);}
  g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,125,'#2b94c66f');
  path('M22 -115 Q125 -82 134 -15 Q139 77 29 132 Q71 52 50 -12 Q16 -63 22 -115Z','#1d83c77a','#c5faff',3.6);
  for(let j=0;j<8;j++){const th=time*1.6+j*TAU/8;drop(75+Math.cos(th)*42,Math.sin(th)*91,5+j%3,1,th,aqua[j%4]);}g.restore();
 }
 function renew(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;glow(0,0,106,'#64d6f875');
  for(let j=0;j<16;j++){const u=(time*.65+rand(j+50))%1,th=j*TAU/16+time*.65;drop(Math.cos(th)*(52+43*rand(j+4)),91-u*185,3+8*Math.sin(Math.PI*u),Math.sin(Math.PI*u),th,aqua[j%4]);}g.restore();
 }
 function speedLines(X,Y,t,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  for(let j=0;j<9;j++){const th=rand(j+30),yy=lerp(-70,70,th),xx=-52-75*rand(j+23);line(xx,yy,xx-35-100*rand(j+3),yy,'#9bf4ff',1.4+j%3);}
  g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;const heavy=m==='slam'||m==='crash'||m==='coral',quick=m==='quick'||m==='dash'||m==='pursuit',start=quick?.17:.35,u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+=(heavy?322:298)*(u-v);y-=(heavy?22:12)*Math.sin(Math.PI*u)+8*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:quick?3:2):t<hit+.16?(heavy?17:4):t<hit+.37?18:v<.74?3:18;
  if(m==='coral'&&t>=.15&&t<start)k=16;
  fx.push(()=>{
   const q=P(t,hit-.13,hit+.05,hit+.18,hit+.48);
   if(q>0){g.save();g.translate(764,385);g.rotate(-.75+R(t,hit-.12,hit+.4)*1.45);g.globalAlpha=q;path('M-99 -43 Q-18 -108 99 44 Q-3 -13 -99 -43Z','#21b8e7','#dbfbff',2.8);g.restore();}
   if(m==='pursuit'||m==='dash')speedLines(x,351,t,P(t,start,start+.13,hit+.02,hit+.20));
   if(m==='coral')current(767,385,t,P(t,hit-.16,hit,hit+.18,hit+.54),85);
   splash(766,386,t,hit,heavy?1.35:.86);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.12,start+.14,hit+.02,hit+.24);
  k=t<.13?0:t<start?12:t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>current(x-26,329,t,P(t,.12,.32,start,hit),59));
  fx.push(()=>{
   const X=lerp(425,767,u),Y=lerp(325,385,u);
   if(m==='resonance'||m==='wave'){
    for(let j=0;j<3;j++)current(X-j*43,Y+j*10,t+j*.18,a,38+j*12);
   }else bubble(X,Y,t,a,m==='rush'?26:42);
   splash(767,385,t,hit,m==='resonance'?1.22:.84);
  });
 }else if(spec.kind==='signature'){
  // Wake Cutter: surge forward on a fast aquatic slash and cut a crescent wake, then recover.
  hit=spec.contact;const u=R(t,.83,hit),v=R(t,hit+.20,3.28);
  x+=310*(u-v);y-=18*Math.sin(Math.PI*u)+12*Math.sin(Math.PI*v);
  k=t<.23?0:t<.67?5:t<.86?12:t<hit-.30?3:t<hit+.18?17:t<2.51?4:t<3.13?3:18;
  under.push(()=>current(x-26,350,t,P(t,.25,.65,1.82,2.30),87));
  fx.push(()=>{
   wake(lerp(435,767,u),lerp(338,385,u),t,P(t,.76,1.24,hit+.12,hit+.5),112);
   speedLines(x,356,t,P(t,1.0,1.31,hit+.2,2.7));
   current(768,385,t,P(t,hit-.22,hit,hit+.24,hit+.74),102);
   splash(766,385,t,hit,1.48);
  });
 }else if(spec.kind==='guard'){
  k=t<.25||t>2.13?0:6;x-=10*P(t,.95,1.12,1.26,1.48);
  fx.push(()=>{shield(x+24,349,t,P(t,.22,.55,1.78,2.07));splash(453,382,t,1.12,.48);});
 }else if(spec.kind==='hit'){
  const u=P(t,.88,.98,1.12,1.48);x-=41*u;y-=10*u;
  if(t>=.88&&t<1.18)k=7;else if(t>=1.18&&t<1.48)k=8;
 }else if(spec.kind==='heal'){
  k=t>=.22&&t<.65?5:t<1.55&&t>=.65?12:t>=1.55&&t<1.9?9:idle(t);
  fx.push(()=>renew(x,349,t,P(t,.14,.48,1.56,1.98),.82));
 }else if(spec.kind==='win'){
  y-=12*P(t,.39,.79,1.02,1.59);k=t<.27?0:t<.75?9:t<1.55?10:9;
  fx.push(()=>renew(x,339,t,P(t,.42,.73,1.66,2.48),.84));
 }else if(spec.kind==='lose'){
  if(t>=.68&&t<.98){k=7;x-=20*P(t,.68,.8,.91,1.04);}
  else if(t>=.98&&t<1.48)k=8;
  else if(t>=1.48){k=11;y=378+12*R(t,1.48,2.4);}
 }
 // Draw a single full sprite in each frame: no duplicate blade fins or legs.
 return {k,x,y,width:[340,325,328,335,340,305,309,331,314,323,287,298,321,275,335,318,330,340,316][k],rightInset:[170,163,164,168,170,153,155,166,157,162,144,149,161,138,168,159,165,170,158][k],hit,ghost:0,fx,under};
});
