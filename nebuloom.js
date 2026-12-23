// Nebuloom: 19 audited quadruped battle poses, including the corrected neutral pose.
// Cosmetic animation only; Dream Current heals the source and leaves battle rules intact.
window.ScanbornStills?.register('Nebuloom',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Nebula Swipe","kind":"melee","duration":2.4,"mode":"swipe","contact":1.09},
 {"name":"Nebula Ray","kind":"ranged","duration":2.6,"mode":"ray","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Nebula Echo","kind":"ranged","duration":2.6,"mode":"echo","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"razor","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Starfall Shift","kind":"heal","duration":2.4,"mode":"starfall"},
 {"name":"Nebular Shield","kind":"ranged","duration":3,"mode":"nebular","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Dream Current","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[419,387],[421,346],[425,363],[437,365],[442,332],[418,395],[437,340],[428,410],[442,361],[441,423],[442,408],[442,312],[442,429],[442,346],[385,441],[430,353],[438,349],[413,349],[442,349]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const colors=['#e4bdff','#ba7bff','#7865fa','#f99ee7','#ffe6a9','#a9d8ff'];
 const idle=t=>t%1.7<1.4?0:5;
 let k=idle(t),x=300,y=378-2*Math.sin(t*TAU/1.7),hit=99,ghost=0,fx=[],under=[];
 const {mode:m}=spec;
 function star(X,Y,r,a=1,angle=0,col=colors[4]){
  if(a<=0||r<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  path('M0 -1 Q.15 -.16 1 0 Q.15 .16 0 1 Q-.15 .16 -1 0 Q-.15 -.16 0 -1 Z',col,null);
  g.restore();
 }
 function moon(X,Y,r,a=1,angle=0){
  if(a<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  glow(0,0,2,'#ffdfbe78');
  path('M.48 -.91 C-1.08 -.88 -1.22 .97 .35 1 C-.41 .53 -.38 -.41 .48 -.91 Z','#fce6aa','#fff6da',.05);
  g.restore();
 }
 function galaxy(X,Y,time,a,rad=75){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  glow(0,0,rad*1.7,'#9466fb99');g.save();g.rotate(-.28+time*.18);g.scale(1,.69);
  // Two winding galactic arms, with gold stars rather than Psionyx's floating crystals.
  for(let arm=0;arm<2;arm++)for(let j=0;j<34;j++){
   const u=j/33,th=arm*Math.PI+time*1.9+u*TAU*.8,r=rad*(.11+.89*u);
   const xx=Math.cos(th)*r,yy=Math.sin(th)*r;
   g.globalAlpha=a*(1-u*.63);ellipse(xx,yy,rad*(.08+.065*(1-u)),rad*(.04+.05*(1-u)),colors[(j+arm*2)%4]);
  }
  g.globalAlpha=a;glow(0,0,rad*.48,'#ffcbecdd');ellipse(0,0,rad*.09,rad*.07,'#fff1d8');
  for(let j=0;j<6;j++){const th=time*1.6+j*TAU/6;star(Math.cos(th)*rad*.9,Math.sin(th)*rad*.9,4+j%2*2,.85,time+j);}
  g.restore();g.restore();
 }
 function impact(X,Y,time,at,size=1){
  const u=(time-at)/.62;if(u<0||u>=1)return;
  g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,76+25*u,'#ba8dffad');ring(0,0,12+113*u,10+82*u,'#e7c5ff',3);
  for(let j=0;j<15;j++){const a=j*TAU/15+rand(j),r=12+(75+55*rand(j+4))*u;
   star(Math.cos(a)*r,Math.sin(a)*r*.84,2+7*rand(j+18)*(1-u),.9,a,colors[j%6]);
  }g.restore();
 }
 function ray(X,Y,xx,yy,a){
  if(a<=0)return;g.save();g.globalAlpha=a;g.lineCap='round';
  line(X,Y,xx,yy,'#775aff75',27);line(X,Y,xx,yy,'#d49bffd5',12);line(X,Y,xx,yy,'#fff2d9',3);
  star(xx,yy,16,a,.25);g.restore();
 }
 function wave(X,Y,time,a,rad=76){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  for(let j=0;j<3;j++){const u=(time*1.6+j/3)%1;ring(0,0,15+rad*u,10+rad*.58*u,colors[j],3*(1-u)+.6);}
  for(let j=0;j<5;j++){const th=time*2+j*TAU/5;star(Math.cos(th)*rad,Math.sin(th)*rad*.56,4+j%2*3,.9,time+j);}
  g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.globalAlpha=a;g.translate(X,Y);
  glow(0,0,133,'#8468ff4d');
  path('M-14 -116 Q86 -134 127 -62 Q160 29 82 104 Q42 142 -14 153 Q59 62 47 -33 Q37 -90 -14 -116Z','#8559ee45','#ffe4ad',3);
  for(let j=0;j<6;j++){const th=time*1.45+j*TAU/6;star(74+Math.cos(th)*48,Math.sin(th)*117,5+j%3,1,th);}
  g.restore();
 }
 function healing(X,Y,time,a,large=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(large,large);g.globalAlpha=a;
  galaxy(-45,-22,time,a*.65,75);wave(0,52,time,a*.8,101);
  for(let j=0;j<19;j++){const u=(time*.58+rand(j+50))%1,th=j*TAU/19+time*.7;
   const xx=Math.cos(th)*(51+52*rand(j+3)),yy=88-u*192;
   const z=Math.sin(Math.PI*u);if(j%6===0)moon(xx,yy,9+5*z,z,th*.25);else star(xx,yy,3+5*z,z,th,colors[j%6]);
  }g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;const heavy=m==='slam'||m==='crash',quick=m==='quick'||m==='dash';
  const start=quick?.17:.35,u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+=(heavy?315:298)*(u-v);y-=(heavy?84:30)*Math.sin(Math.PI*u)+18*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:m==='quick'?3:2):t<hit+.16?(heavy?17:4):t<hit+.37?18:v<.74?3:18;
  // Keep one unambiguous four-legged silhouette during fast movement.
  fx.push(()=>{
   const a=P(t,start,start+.13,hit+.03,hit+.21);
   if(m==='swipe'||m==='razor'||m==='split'||m==='breaker'){
    const q=P(t,hit-.15,hit+.05,hit+.19,hit+.49);
    moon(764,385,88,q,-.9+R(t,hit-.13,hit+.39)*1.2);
   }else wave(x+64,350,t,a,.65*85);
   impact(766,386,t,hit,heavy?1.35:.84);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.12,start+.14,hit+.02,hit+.24);
  k=t<.13?0:t<start?(m==='echo'?16:12):t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>galaxy(x-44,337,t,P(t,.12,.34,start,hit),53));
  fx.push(()=>{
   if(m==='ray')ray(417,329,lerp(417,767,u),lerp(329,385,u),a);
   else if(m==='echo'){
    for(let j=0;j<3;j++)wave(lerp(425,767,u)-j*42,lerp(321,385,u),t+j*.16,a,42+j*12);
   }else if(m==='nebular'){
    galaxy(lerp(427,767,u),lerp(329,385,u),t,a,56);
    shield(x+44,350,t,P(t,hit-.16,hit+.15,hit+.80,spec.duration-.04));
   }else{
    galaxy(lerp(425,767,u),lerp(330,385,u),t,a,38);
    star(lerp(425,767,u),lerp(330,385,u),20,a,t*4,colors[4]);
   }impact(767,385,t,hit,m==='nebular'?1.17:.9);
  });
 }else if(spec.kind==='signature'){
  // Dream Current is self-healing. Its visuals never show a harmful strike.
  hit=spec.contact;const lift=P(t,.55,1.4,2.45,3.3);
  y-=10*lift;k=t<.23?0:t<.86?5:t<1.43?12:t<2.17?14:t<2.82?9:18;
  under.push(()=>galaxy(x-42,327,t,P(t,.25,.68,2.7,3.45),93));
  fx.push(()=>{healing(x,341,t,P(t,.52,1.35,2.8,3.66),1.2);
   for(let j=0;j<3;j++){const q=P(t,hit-.35+j*.14,hit+j*.13,hit+.64+j*.13,hit+1.18+j*.13),r=74+j*20;
    moon(x+Math.cos(t*2+j*TAU/3)*r,331+Math.sin(t*2+j*TAU/3)*r*.58,18,q,t*.7+j);
   }
  });
 }else if(spec.kind==='guard'){
  k=t<.25||t>2.13?0:6;x-=10*P(t,.95,1.12,1.26,1.48);
  fx.push(()=>{shield(x+24,349,t,P(t,.22,.55,1.78,2.07));impact(453,382,t,1.12,.48);});
 }else if(spec.kind==='hit'){
  const u=P(t,.88,.98,1.12,1.48);x-=41*u;y-=15*u;
  if(t>=.88&&t<1.18)k=7;else if(t>=1.18&&t<1.48)k=8;
 }else if(spec.kind==='heal'){
  k=t>=.22&&t<.65?5:t<1.55&&t>=.65?12:t>=1.55&&t<1.9?9:idle(t);
  fx.push(()=>healing(x,349,t,P(t,.14,.48,1.56,1.98),.80));
 }else if(spec.kind==='win'){
  y-=35*P(t,.39,.79,1.02,1.59);k=t<.27?0:t<.75?9:t<1.55?10:9;
  fx.push(()=>healing(x,339,t,P(t,.42,.73,1.66,2.48),.84));
 }else if(spec.kind==='lose'){
  if(t>=.68&&t<.98){k=7;x-=20*P(t,.68,.8,.91,1.04);}
  else if(t>=.98&&t<1.48)k=8;
  else if(t>=1.48){k=11;y=378+8*R(t,1.48,2.4);}
 }
 return {k,x,y,width:[320,309,312,321,338,307,321,315,335,324,327,365,334,334,283,316,322,304,327][k],rightInset:[160,155,156,161,169,154,161,158,168,162,164,183,167,167,142,158,161,152,164][k],hit,ghost,fx,under};
});
