// Astralume: 19 visually audited four-paddle celestial battle poses.
// Original neutral portrait is retained. Constellation Fall siphon effects are cosmetic only.
window.ScanbornStills?.register('Astralume',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Astral Impact","kind":"melee","duration":2.4,"mode":"impact","contact":1.09},
 {"name":"Cosmic Collapse","kind":"ranged","duration":2.6,"mode":"collapse","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Astral Harmonics","kind":"ranged","duration":2.6,"mode":"harmonics","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"razor","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Starfall Shift","kind":"heal","duration":2.4,"mode":"starfall"},
 {"name":"Astral Renewal","kind":"ranged","duration":3,"mode":"renewal","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Constellation Fall","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[415,442],[442,369],[425,442],[442,409],[442,413],[411,442],[442,334],[407,442],[442,335],[441,442],[378,442],[442,307],[442,393],[442,321],[326,442],[442,273],[442,282],[442,429],[442,338]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const gold=['#fff8dc','#ffe29a','#ffb94e','#eeaaff','#c6a7ff','#fef3ff'];
 const idle=t=>t%1.7<1.4?0:5;
 let k=idle(t),x=300,y=378-2*Math.sin(t*TAU/1.7),hit=99,fx=[],under=[];
 const {mode:m}=spec;
 function star(X,Y,r,a=1,angle=0,col=gold[1]){
  if(a<=0||r<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  path('M0 -1 Q.17 -.17 1 0 Q.17 .17 0 1 Q-.17 .17 -1 0 Q-.17 -.17 0 -1Z',col,gold[0],.05);
  g.restore();
 }
 function burst(X,Y,time,at,size=1){
  const u=(time-at)/.67;if(u<0||u>=1)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,95+23*u,'#ffe099ae');ring(0,0,15+105*u,10+85*u,'#fff2bd',3);
  for(let j=0;j<15;j++){const a=j*TAU/15+rand(j),r=16+(68+56*rand(j+4))*u;star(Math.cos(a)*r,Math.sin(a)*r*.83,3+9*rand(j+16)*(1-u),.88,a,gold[j%6]);}
  g.restore();
 }
 function crownOrbit(X,Y,time,a,rad=82){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad+32,'#f2adff65');
  g.save();g.rotate(-.2+time*.22);ring(0,0,rad,rad*.43,'#ffedb7bd',2.4);g.restore();
  const pts=[];for(let j=0;j<5;j++){const th=j*TAU/5+time*.92;pts.push([Math.cos(th)*rad,Math.sin(th)*rad*.64]);}
  for(let j=0;j<5;j++){const a=pts[j],b=pts[(j+2)%5];line(a[0],a[1],b[0],b[1],'#ffdb9a68',1.45);}
  for(let j=0;j<5;j++)star(pts[j][0],pts[j][1],j%2?7:10,.9,time+j,gold[j%6]);
  g.restore();
 }
 function collapse(X,Y,time,a,rad=80){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.8,'#a481ff9a');
  ellipse(0,0,rad*.65,rad*.42,'#392769c9');
  g.save();g.rotate(time*.8);for(let j=0;j<3;j++){g.rotate(TAU/3);ring(0,0,rad,rad*.43,gold[j+1],2.6);}g.restore();
  for(let j=0;j<8;j++){const th=time*3+j*TAU/8,rr=rad*(.64+.30*Math.sin(time*4+j));star(Math.cos(th)*rr,Math.sin(th)*rr,5+j%3*2,.8,time+j);}
  star(0,0,rad*.31,a,time*.6,gold[0]);g.restore();
 }
 function harmonics(X,Y,time,a,rad=70){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  for(let j=0;j<3;j++){const u=(time*1.65+j/3)%1;ring(0,0,16+rad*u,11+rad*.76*u,gold[j+1],3*(1-u)+.7);}
  star(0,0,15,.9,time*.68,gold[0]);g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.globalAlpha=a;g.translate(X,Y);glow(0,0,132,'#fddba76b');
  path('M25 -117 L104 -80 Q153 -25 131 50 Q109 115 25 149 Q62 48 36 -18 Q14 -85 25 -117Z','#d6a6fb3e','#ffe39a',3);
  for(let j=0;j<5;j++){const th=time*1.6+j*TAU/5;star(76+Math.cos(th)*50,Math.sin(th)*108,6+j%3,1,th);}
  g.restore();
 }
 function heal(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,112,'#ffdbbb88');crownOrbit(0,-28,time,a*.85,81);
  for(let j=0;j<17;j++){const u=(time*.65+rand(j+50))%1,th=j*TAU/17+time*.65;star(Math.cos(th)*(54+42*rand(j+4)),88-u*184,3+6*Math.sin(Math.PI*u),Math.sin(Math.PI*u),th,gold[j%6]);}
  g.restore();
 }
 function stream(time,a,from=765,to=300){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<9;j++){const u=(time*.91+j/9)%1;const xx=lerp(from,to,u),yy=383-59*Math.sin(Math.PI*u)+12*Math.sin(time*6+j);star(xx,yy,4+7*Math.sin(Math.PI*u),.9,time+j,gold[j%6]);}
  g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;const heavy=m==='slam'||m==='crash',quick=m==='quick'||m==='dash',start=quick?.17:.35,u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+=(heavy?322:298)*(u-v);y-=(heavy?28:19)*Math.sin(Math.PI*u)+11*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:m==='quick'?3:2):t<hit+.16?(heavy?17:4):t<hit+.37?18:v<.74?3:18;
  fx.push(()=>{
   const a=P(t,start,start+.13,hit+.03,hit+.21);
   if(m==='impact'||m==='razor'||m==='split'||m==='breaker'){
    const q=P(t,hit-.13,hit+.06,hit+.18,hit+.51);
    if(q>0){g.save();g.translate(764,385);g.rotate(-.67+R(t,hit-.12,hit+.4)*1.35);g.globalAlpha=q;path('M-96 -45 Q-20 -103 95 43 Q-4 -15 -96 -45Z','#ffd9a4','#fff7dd',2.6);g.restore();}
   }else crownOrbit(x+63,350,t,a,.65*82);
   burst(766,386,t,hit,heavy?1.36:.87);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.12,start+.14,hit+.02,hit+.24);
  k=t<.13?0:t<start?(m==='collapse'?16:12):t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>crownOrbit(x-26,329,t,P(t,.12,.33,start,hit),59));
  fx.push(()=>{
   if(m==='harmonics'){
    for(let j=0;j<3;j++)harmonics(lerp(425,767,u)-j*43,lerp(325,385,u),t+j*.14,a,40+j*12);
   }else if(m==='collapse')collapse(767,385,t,P(t,start,hit-.27,hit+.13,hit+.57),70+30*u);
   else if(m==='renewal'){
    star(lerp(425,767,u),lerp(328,385,u),22,a,t*2.7,gold[0]);
    stream(t,P(t,hit+.10,hit+.37,hit+.92,spec.duration-.03));
    heal(x,350,t,P(t,hit+.20,hit+.55,hit+1.0,spec.duration-.02),.66);
   }else{
    star(lerp(425,767,u),lerp(330,385,u),25,a,t*3.5,gold[1]);harmonics(lerp(425,767,u),lerp(330,385,u),t,a,45);
   }burst(767,385,t,hit,m==='collapse'?1.25:.84);
  });
 }else if(spec.kind==='signature'){
  // Constellation Fall: a celestial cascade followed by a cosmetic siphon returning to Astralume.
  hit=spec.contact;const lift=P(t,.55,1.4,2.45,3.3);
  y-=10*lift;k=t<.23?0:t<.86?5:t<1.43?12:t<hit+.24?14:t<2.82?13:18;
  under.push(()=>crownOrbit(x-30,331,t,P(t,.25,.68,1.85,2.30),96));
  fx.push(()=>{
   for(let j=0;j<6;j++){const start=.93+j*.08,u=R(t,start,hit+j*.065),a=P(t,start,start+.15,hit+j*.07,hit+.65+j*.07);
    const xx=lerp(495+j*35,767,u),yy=lerp(108+rand(j)*72,385,u);if(a>0){g.save();g.globalAlpha=a;line(xx-23*(1-u),yy-68*(1-u),xx,yy,'#ffdc938e',7);g.restore();}star(xx,yy,11+j%3*5,a,t+j,gold[j%6]);}
   collapse(767,385,t,P(t,hit-.43,hit,hit+.28,hit+.76),102);burst(767,385,t,hit,1.45);
   stream(t,P(t,hit+.25,hit+.53,2.95,3.6));heal(x,349,t,P(t,hit+.5,hit+.79,3.08,3.7),.88);
  });
 }else if(spec.kind==='guard'){
  k=t<.25||t>2.13?0:6;x-=10*P(t,.95,1.12,1.26,1.48);
  fx.push(()=>{shield(x+24,349,t,P(t,.22,.55,1.78,2.07));burst(453,382,t,1.12,.48);});
 }else if(spec.kind==='hit'){
  const u=P(t,.88,.98,1.12,1.48);x-=41*u;y-=10*u;
  if(t>=.88&&t<1.18)k=7;else if(t>=1.18&&t<1.48)k=8;
 }else if(spec.kind==='heal'){
  k=t>=.22&&t<.65?5:t<1.55&&t>=.65?12:t>=1.55&&t<1.9?9:idle(t);
  fx.push(()=>heal(x,349,t,P(t,.14,.48,1.56,1.98),.82));
 }else if(spec.kind==='win'){
  y-=15*P(t,.39,.79,1.02,1.59);k=t<.27?0:t<.75?9:t<1.55?10:9;
  fx.push(()=>heal(x,339,t,P(t,.42,.73,1.66,2.48),.84));
 }else if(spec.kind==='lose'){
  if(t>=.68&&t<.98){k=7;x-=20*P(t,.68,.8,.91,1.04);}
  else if(t>=.98&&t<1.48)k=8;
  else if(t>=1.48){k=11;y=378+8*R(t,1.48,2.4);}
 }
 // One solid silhouette per frame: no duplicate paddles from afterimages.
 return {k,x,y,width:[291,324,298,335,331,288,334,286,340,309,265,340,340,340,229,340,330,318,339][k],rightInset:[146,162,149,168,166,144,167,143,170,155,133,170,170,170,115,170,165,159,170][k],hit,ghost:0,fx,under};
});
