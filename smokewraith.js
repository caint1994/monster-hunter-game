// Smokewraith: 19 visually audited spectral battle poses, two legs and two tethered claw gauntlets.
// Original neutral portrait retained. All attacks and shadow chains are cosmetic only.
window.ScanbornStills?.register('Smokewraith',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Wraith Rend","kind":"melee","duration":2.4,"mode":"impact","contact":1.09,"aliases":["Soot Swipe"]},
 {"name":"Smolder Storm","kind":"ranged","duration":2.6,"mode":"storm","contact":1.29,"aliases":["Smoke Puff"]},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Ash Siphon","kind":"melee","duration":2,"mode":"siphon","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"razor","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Ash Disruption","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Ash Lock","kind":"ranged","duration":2.4,"mode":"lock","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Phantom Requiem","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[436,442],[427,437],[425,442],[419,418],[442,402],[298,442],[413,442],[442,355],[394,442],[425,442],[425,442],[442,377],[404,442],[442,415],[410,442],[436,442],[400,420],[442,387],[413,442]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const pal=['#ffe3f4','#efa5ec','#d35ad5','#a644cc','#65337b','#321b49'];
 const idle=t=>t%1.7<1.40?0:5;
 let k=idle(t),x=300,y=378-2*Math.sin(t*TAU/1.7),hit=99,fx=[],under=[];
 const {mode:m}=spec;
 function spark(X,Y,r,a=1,angle=0,col=pal[1]){
  if(a<=0||r<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  path('M0 -1 Q.14 -.15 .62 0 Q.14 .14 0 1 Q-.14 .14 -.62 0 Q-.14 -.15 0 -1Z',col,pal[0],.07);g.restore();
 }
 function burst(X,Y,time,at,size=1){
  const u=(time-at)/.60;if(u<0||u>=1)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,94+28*u,'#de59d8a0');ring(0,0,17+105*u,12+80*u,'#edb3f5',3);
  for(let j=0;j<16;j++){const a=j*TAU/16+rand(j),r=16+(66+62*rand(j+4))*u;spark(Math.cos(a)*r,Math.sin(a)*r*.83,3+9*rand(j+16)*(1-u),.9,a,pal[j%5]);}
  g.restore();
 }
 function wisp(X,Y,time,a,rad=78){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.5,'#a33bc972');
  for(let j=0;j<7;j++){const th=time*2+j*TAU/7,rr=rad*(.47+.27*Math.sin(time*3+j));g.save();g.translate(Math.cos(th)*rr,Math.sin(th)*rr*.73);g.rotate(th);
   path('M-36 10 Q-30 -27 4 -18 Q34 -15 42 -36 Q42 -5 19 4 Q-4 18 5 31 Q-31 37 -36 10Z','#412451a4','#a647c6b0',1.4);g.restore();}
  for(let j=0;j<12;j++){const th=time*2+j*TAU/12;spark(Math.cos(th)*rad,Math.sin(th)*rad*.65,3+3*(j%3),.86,th,pal[j%4]);}g.restore();
 }
 function orb(X,Y,time,a,rad=45){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.75,'#d45fd6a6');
  ellipse(0,0,rad*.68,rad*.57,'#331b4be4');
  for(let j=0;j<3;j++){g.save();g.rotate(time*1.9+j*TAU/3);ring(0,0,rad,rad*.36,pal[j+1],2.5);g.restore();}
  spark(0,0,rad*.39,.94,time*.8,pal[0]);g.restore();
 }
 function seal(X,Y,time,a,rad=94){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.5,'#6d389eb4');ellipse(0,0,rad*.7,rad*.55,'#2e17467f');
  for(let j=0;j<3;j++){g.save();g.rotate(-.64+j*.63+time*.23);ring(0,0,rad,rad*.46,'#df7de6b8',4);ring(0,0,rad*.88,rad*.38,'#6e368b',6);g.restore();}
  for(let j=0;j<8;j++){const th=time*1.4+j*TAU/8;spark(Math.cos(th)*rad,Math.sin(th)*rad*.70,8,.9,th,pal[j%4]);}g.restore();
 }
 function chains(X,Y,time,a,r=96){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,r*1.7,'#9b46dd8a');
  for(let j=0;j<2;j++){g.save();g.rotate(-.65+j*1.3+time*.16);
   for(let i=0;i<13;i++){const th=i*TAU/13+time*.65;g.save();g.translate(Math.cos(th)*r,Math.sin(th)*r*.48);g.rotate(th+Math.PI/2);ring(0,0,16,7,i%2?'#a267c7':'#e1a3ee',3.4);g.restore();}g.restore();}
  g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,124,'#9848c670');
  path('M27 -105 Q104 -85 130 -13 Q141 76 29 137 Q73 50 50 -11 Q16 -63 27 -105Z','#49245e85','#e59ce6',3.5);
  for(let j=0;j<8;j++){const th=time*1.6+j*TAU/8;spark(75+Math.cos(th)*44,Math.sin(th)*92,5+j%3,1,th,pal[j%4]);}g.restore();
 }
 function renew(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;glow(0,0,106,'#dc8be078');
  for(let j=0;j<16;j++){const u=(time*.65+rand(j+50))%1,th=j*TAU/16+time*.65;spark(Math.cos(th)*(52+43*rand(j+4)),91-u*190,3+8*Math.sin(Math.PI*u),Math.sin(Math.PI*u),th,pal[j%4]);}g.restore();
 }
 function stream(time,a,from=765,to=300){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<12;j++){const u=(time*.9+j/12)%1,xx=lerp(from,to,u),yy=383-49*Math.sin(Math.PI*u)+12*Math.sin(time*6+j);spark(xx,yy,4+7*Math.sin(Math.PI*u),.9,time+j,pal[j%4]);}g.restore();
 }
 function clawArc(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.rotate(-.65+time*1.2);g.globalAlpha=a;
  for(let j=0;j<3;j++){g.save();g.translate(-11+j*17,-31+j*25);path('M-92 -23 Q-20 -77 90 31 Q7 -15 -92 -23Z',pal[2],pal[0],1.9);g.restore();}g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;const heavy=m==='slam'||m==='crash',quick=m==='quick'||m==='dash',start=quick?.17:.35,u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+=(heavy?322:298)*(u-v);y-=(heavy?22:12)*Math.sin(Math.PI*u)+8*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:m==='quick'?3:2):t<hit+.16?(heavy?17:4):t<hit+.37?18:v<.74?3:18;
  fx.push(()=>{
   clawArc(765,385,R(t,hit-.12,hit+.4),P(t,hit-.13,hit+.05,hit+.18,hit+.48));
   burst(766,386,t,hit,heavy?1.30:.86);
   if(m==='siphon')stream(t,P(t,hit+.10,hit+.3,hit+.62,spec.duration-.03));
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.12,start+.14,hit+.02,hit+.24);
  k=t<.13?0:t<start?(m==='lock'?16:12):t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>wisp(x-26,329,t,P(t,.12,.32,start,hit),58));
  fx.push(()=>{
   if(m==='storm'||m==='resonance'){
    const X=lerp(425,767,u),Y=lerp(325,385,u);
    for(let j=0;j<3;j++)wisp(X-j*44,Y+j*12,t+j*.18,a,.52*75+j*8);
    if(m==='resonance')seal(767,385,t,P(t,hit-.22,hit,hit+.17,hit+.64),103);
   }else if(m==='lock'||m==='rush'){
    orb(lerp(425,767,u),lerp(325,385,u),t,a,28);
    seal(767,385,t,P(t,hit-.27,hit,hit+.33,hit+.70));stream(t,P(t,hit+.10,hit+.32,hit+.76,spec.duration-.03));
   }else orb(lerp(425,767,u),lerp(330,385,u),t,a,43);
   burst(767,385,t,hit,m==='resonance'?1.22:.84);
  });
 }else if(spec.kind==='signature'){
  // Phantom Requiem: gathering shadow, spectral chain rings and slowing impact, only cosmetic.
  hit=spec.contact;const lift=P(t,.55,1.4,2.45,3.3);
  y-=10*lift;k=t<.23?0:t<.86?5:t<1.43?12:t<hit+.24?14:t<2.82?13:18;
  under.push(()=>wisp(x-25,331,t,P(t,.25,.68,1.85,2.30),98));
  fx.push(()=>{
   const u=R(t,1.05,hit),a=P(t,.73,1.12,hit+.1,hit+.49),X=lerp(432,767,u),Y=lerp(296,385,u)-47*Math.sin(Math.PI*u);
   orb(X,Y,t,a,55+18*u);wisp(X-42,Y-8,t,a*.8,48);
   chains(767,385,t,P(t,hit-.30,hit,hit+.47,hit+.88),113);seal(767,385,t,P(t,hit-.1,hit+.12,hit+.48,hit+.86),93);
   burst(767,385,t,hit,1.46);
  });
 }else if(spec.kind==='guard'){
  k=t<.25||t>2.13?0:6;x-=10*P(t,.95,1.12,1.26,1.48);
  fx.push(()=>{shield(x+24,349,t,P(t,.22,.55,1.78,2.07));burst(453,382,t,1.12,.48);});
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
 // Single solid sprite in each frame: no duplicate heads, gauntlets, tethers or legs.
 return {k,x,y,width:[306,299,298,293,340,209,289,329,276,298,298,327,272,330,288,306,280,340,290][k],rightInset:[153,150,149,147,170,105,145,165,138,149,149,164,136,165,144,153,140,170,145][k],hit,ghost:0,fx,under};
});
