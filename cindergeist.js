// Cindergeist: 19 visually audited single-skull, limbless battle poses.
// Original neutral portrait is retained. Ghost Lantern siphon effects are cosmetic only.
window.ScanbornStills?.register('Cindergeist',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Soot Swipe","kind":"melee","duration":2.4,"mode":"impact","contact":1.09},
 {"name":"Smoke Puff","kind":"ranged","duration":2.6,"mode":"smoke","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"razor","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Spectral Flicker","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Ash Lock","kind":"ranged","duration":2.4,"mode":"lock","contact":1.43},
 {"name":"Phantom Pursuit","kind":"ranged","duration":3,"mode":"pursuit","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Ghost Lantern","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[442,436],[361,344],[310,442],[442,246],[442,267],[398,442],[410,367],[378,401],[406,325],[424,433],[383,442],[408,315],[442,434],[427,382],[284,442],[442,320],[291,375],[442,267],[442,318]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const flame=['#fff5cb','#ffdc86','#ff9a3d','#e94938','#a44265','#5c294d'];
 const idle=t=>t%1.7<1.38?0:5;
 let k=idle(t),x=300,y=378-4*Math.sin(t*TAU/1.7),hit=99,fx=[],under=[];
 const {mode:m}=spec;
 function ember(X,Y,r,a=1,angle=0,col=flame[1]){
  if(a<=0||r<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  path('M0 -1 Q.05 -.3 .6 .1 Q.79 .72 0 .93 Q-.78 .69 -.48 .12 Q-.22 -.25 0 -1Z',col,flame[0],.075);
  g.restore();
 }
 function burst(X,Y,time,at,size=1){
  const u=(time-at)/.66;if(u<0||u>=1)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,92+35*u,'#ff793db2');ring(0,0,15+105*u,10+80*u,'#ffca70',3);
  for(let j=0;j<16;j++){const a=j*TAU/16+rand(j),r=16+(65+64*rand(j+4))*u;ember(Math.cos(a)*r,Math.sin(a)*r*.83,3+10*rand(j+16)*(1-u),.9,a,flame[j%5]);}
  g.restore();
 }
 function fireOrb(X,Y,time,a,rad=46){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.7,'#ff732eae');
  ellipse(0,0,rad*.68,rad*.57,'#401832e6');
  for(let j=0;j<8;j++){const th=j*TAU/8+time*2;ember(Math.cos(th)*rad*.63,Math.sin(th)*rad*.63,rad*.44,1,th+Math.PI/2,flame[j%4]);}
  ellipse(0,0,rad*.2,rad*.2,flame[0]);ring(0,0,rad,rad*.83,'#ffb55bde',2);g.restore();
 }
 function smoke(X,Y,time,a,rad=54){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.7,'#a73a6259');
  for(let j=0;j<9;j++){const th=time*2+j*TAU/9,rr=rad*(.55+.27*Math.sin(time*3+j));ellipse(Math.cos(th)*rr,Math.sin(th)*rr*.72,rad*.47,rad*.35,flame[5]+'9a');}
  for(let j=0;j<9;j++){const th=time*2.1+j*TAU/9;ember(Math.cos(th)*rad,Math.sin(th)*rad*.74,4+4*(j%3),.86,th,flame[j%4]);}
  g.restore();
 }
 function lock(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,124,'#7c345c8c');
  for(let j=0;j<3;j++){g.save();g.rotate(-.5+j*.55+time*.25);ring(0,0,91,43,'#ffab6499',4);ring(0,0,83,38,'#612d54',7);g.restore();}
  for(let j=0;j<6;j++){const th=time*1.4+j*TAU/6;ember(Math.cos(th)*86,Math.sin(th)*65,9,.9,th,flame[j%4]);}g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,132,'#8b365484');
  path('M31 -112 Q115 -84 132 -13 Q144 80 30 135 Q74 52 49 -12 Q18 -64 31 -112Z','#55213c69','#ffae68',3);
  for(let j=0;j<7;j++){const th=time*1.5+j*TAU/7;ember(76+Math.cos(th)*42,Math.sin(th)*101,6+j%3,1,th,flame[j%4]);}
  g.restore();
 }
 function renew(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,112,'#ff9a6577');
  for(let j=0;j<16;j++){const u=(time*.65+rand(j+50))%1,th=j*TAU/16+time*.65;ember(Math.cos(th)*(52+43*rand(j+4)),91-u*190,3+8*Math.sin(Math.PI*u),Math.sin(Math.PI*u),th,flame[j%4]);}
  g.restore();
 }
 function stream(time,a,from=765,to=300){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<10;j++){const u=(time*.9+j/10)%1;const xx=lerp(from,to,u),yy=383-51*Math.sin(Math.PI*u)+12*Math.sin(time*6+j);ember(xx,yy,4+7*Math.sin(Math.PI*u),.9,time+j,flame[j%4]);}
  g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;const heavy=m==='slam'||m==='crash',quick=m==='quick'||m==='dash',start=quick?.17:.35,u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+=(heavy?322:298)*(u-v);y-=(heavy?22:12)*Math.sin(Math.PI*u)+8*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:m==='quick'?3:2):t<hit+.16?(heavy?17:4):t<hit+.37?18:v<.74?3:18;
  fx.push(()=>{
   const q=P(t,hit-.13,hit+.05,hit+.18,hit+.48);
   if(q>0){g.save();g.translate(764,385);g.rotate(-.75+R(t,hit-.12,hit+.4)*1.45);g.globalAlpha=q;path('M-99 -43 Q-18 -108 99 44 Q-3 -13 -99 -43Z','#ff8b46','#ffe1a3',2.5);g.restore();}
   burst(766,386,t,hit,heavy?1.33:.86);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.12,start+.14,hit+.02,hit+.24);
  k=t<.13?0:t<start?(m==='lock'?16:12):t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>smoke(x-28,329,t,P(t,.12,.32,start,hit),61));
  fx.push(()=>{
   if(m==='smoke'||m==='pursuit'){
    for(let j=0;j<3;j++)smoke(lerp(425,767,u)-j*48,lerp(325,385,u)+j*11,t+j*.14,a,42+j*9);
   }else if(m==='lock'){
    fireOrb(lerp(425,767,u),lerp(325,385,u),t,a,22);
    lock(767,385,t,P(t,hit-.3,hit,hit+.38,hit+.76));stream(t,P(t,hit+.10,hit+.32,hit+.80,spec.duration-.03));
   }else{
    fireOrb(lerp(425,767,u),lerp(330,385,u),t,a,m==='rush'?29:42);
   }burst(767,385,t,hit,m==='pursuit'?1.22:.84);
  });
 }else if(spec.kind==='signature'){
  // Ghost Lantern: gathering embers, a spectral flame lantern, impact and cosmetic siphon.
  hit=spec.contact;const lift=P(t,.55,1.4,2.45,3.3);
  y-=10*lift;k=t<.23?0:t<.86?5:t<1.43?12:t<hit+.24?14:t<2.82?13:18;
  under.push(()=>smoke(x-30,331,t,P(t,.25,.68,1.85,2.30),96));
  fx.push(()=>{
   const u=R(t,1.17,hit),a=P(t,.72,1.15,hit+.1,hit+.49),X=lerp(432,767,u),Y=lerp(294,385,u)-58*Math.sin(Math.PI*u);
   fireOrb(X,Y,t,a,56+18*u);smoke(X-35,Y-15,t,a*.8,44);
   lock(767,385,t,P(t,hit-.20,hit,hit+.28,hit+.72));burst(767,385,t,hit,1.45);
   stream(t,P(t,hit+.25,hit+.53,2.95,3.6));renew(x,349,t,P(t,hit+.5,hit+.79,3.08,3.7),.88);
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
  y-=15*P(t,.39,.79,1.02,1.59);k=t<.27?0:t<.75?9:t<1.55?10:9;
  fx.push(()=>renew(x,339,t,P(t,.42,.73,1.66,2.48),.84));
 }else if(spec.kind==='lose'){
  if(t>=.68&&t<.98){k=7;x-=20*P(t,.68,.8,.91,1.04);}
  else if(t>=.98&&t<1.48)k=8;
  else if(t>=1.48){k=11;y=378+12*R(t,1.48,2.4);}
 }
 // One solid limbless skull and mantle, never a duplicate sprite silhouette.
 return {k,x,y,width:[315,253,218,340,340,279,287,265,284,297,269,286,311,299,199,321,204,340,329][k],rightInset:[158,127,109,170,170,140,144,133,142,149,135,143,156,150,100,161,102,170,165][k],hit,ghost:0,fx,under};
});
