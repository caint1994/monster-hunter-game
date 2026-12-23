// Mourveil: 19 visually audited spectral battle poses, two arms and two legs.
// Original neutral portrait retained. All siphon effects are cosmetic only.
window.ScanbornStills?.register('Mourveil',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Ash Lash","kind":"melee","duration":2.4,"mode":"impact","contact":1.09,"aliases":["Soot Swipe"]},
 {"name":"Ash Veil","kind":"ranged","duration":2.6,"mode":"veil","contact":1.29,"aliases":["Smoke Puff"]},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"razor","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Veil Disruption","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Ash Lock","kind":"ranged","duration":2.4,"mode":"lock","contact":1.43},
 {"name":"Veil Rupture","kind":"ranged","duration":3,"mode":"rupture","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Veil of Silence","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[433,442],[396,442],[389,442],[442,299],[442,397],[374,442],[366,442],[411,442],[395,442],[442,434],[425,442],[393,442],[427,442],[437,442],[306,442],[432,404],[259,442],[442,307],[416,442]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const violet=['#f8edff','#e3c5ff','#bd93fd','#9861db','#69418f','#38234f'];
 const idle=t=>t%1.7<1.36?0:5;
 let k=idle(t),x=300,y=378-4*Math.sin(t*TAU/1.7),hit=99,fx=[],under=[];
 const {mode:m}=spec;
 function motes(X,Y,r,a=1,angle=0,col=violet[1]){
  if(a<=0||r<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
  path('M0 -1 Q.15 -.15 .76 0 Q.15 .14 0 1 Q-.15 .14 -.76 0 Q-.15 -.15 0 -1Z',col,violet[0],.07);g.restore();
 }
 function ribbon(X,Y,time,a,size=1,angle=0){
  if(a<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(size,size);g.globalAlpha=a;
  const q=24*Math.sin(time*4.2);const d='M-95 -20 Q-47 '+(-81+q)+' 12 -15 Q51 '+(32-q)+' 102 -49';
  path(d,null,'#7551b56b',31);path(d,null,'#bb94f2a0',17);path(d,null,'#efddff',2.4);
  for(let j=0;j<8;j++)motes(-86+j*25,13*Math.sin(j*.8+time*4)-3,2.7+(j%3),.83,time+j,violet[j%3]);
  g.restore();
 }
 function burst(X,Y,time,at,size=1){
  const u=(time-at)/.66;if(u<0||u>=1)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,92+28*u,'#bb85f5ac');ring(0,0,15+105*u,10+80*u,'#e6ccff',3);
  for(let j=0;j<16;j++){const a=j*TAU/16+rand(j),r=16+(66+62*rand(j+4))*u;motes(Math.cos(a)*r,Math.sin(a)*r*.83,3+10*rand(j+16)*(1-u),.9,a,violet[j%5]);}
  g.restore();
 }
 function orb(X,Y,time,a,rad=46){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.8,'#9758e5ad');
  ellipse(0,0,rad*.68,rad*.57,'#3b235ce4');
  for(let j=0;j<3;j++){g.save();g.rotate(time*1.9+j*TAU/3);ring(0,0,rad,rad*.36,violet[j+1],2.5);g.restore();}
  motes(0,0,rad*.47,.92,time*.8,violet[0]);g.restore();
 }
 function veil(X,Y,time,a,rad=78){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.7,'#9461ca6f');
  for(let j=0;j<3;j++){ribbon(0,Math.sin(time*3+j)*rad*.28,time+j,.86,rad/100,-.42+j*.75);}
  for(let j=0;j<12;j++){const th=time*2+j*TAU/12;motes(Math.cos(th)*rad,Math.sin(th)*rad*.68,4+4*(j%3),.86,th,violet[j%4]);}
  g.restore();
 }
 function seal(X,Y,time,a,rad=94){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.5,'#6c419eba');ellipse(0,0,rad*.7,rad*.55,'#32204d72');
  for(let j=0;j<3;j++){g.save();g.rotate(-.65+j*.62+time*.25);ring(0,0,rad,rad*.46,'#b98debbe',4);ring(0,0,rad*.90,rad*.38,'#694495',6);g.restore();}
  for(let j=0;j<6;j++){const th=time*1.4+j*TAU/6;motes(Math.cos(th)*rad,Math.sin(th)*rad*.70,9,.9,th,violet[j%4]);}g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,132,'#9462d374');
  path('M25 -116 Q114 -83 132 -13 Q144 80 30 135 Q74 52 49 -12 Q18 -64 25 -116Z','#7f55b667','#e6c8ff',3);
  ribbon(82,-9,time,.92,.62,1.45);
  for(let j=0;j<8;j++){const th=time*1.5+j*TAU/8;motes(76+Math.cos(th)*42,Math.sin(th)*101,6+j%3,1,th,violet[j%4]);}
  g.restore();
 }
 function renew(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,112,'#ce99fa77');
  for(let j=0;j<16;j++){const u=(time*.65+rand(j+50))%1,th=j*TAU/16+time*.65;motes(Math.cos(th)*(52+43*rand(j+4)),91-u*190,3+8*Math.sin(Math.PI*u),Math.sin(Math.PI*u),th,violet[j%4]);}g.restore();
 }
 function stream(time,a,from=765,to=300){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<12;j++){const u=(time*.9+j/12)%1,xx=lerp(from,to,u),yy=383-49*Math.sin(Math.PI*u)+12*Math.sin(time*6+j);motes(xx,yy,4+7*Math.sin(Math.PI*u),.9,time+j,violet[j%4]);}g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;const heavy=m==='slam'||m==='crash',quick=m==='quick'||m==='dash',start=quick?.17:.35,u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+=(heavy?322:298)*(u-v);y-=(heavy?22:12)*Math.sin(Math.PI*u)+8*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:m==='quick'?3:2):t<hit+.16?(heavy?17:4):t<hit+.37?18:v<.74?3:18;
  fx.push(()=>{
   const q=P(t,hit-.13,hit+.05,hit+.18,hit+.48);
   if(q>0){g.save();g.translate(764,385);g.rotate(-.75+R(t,hit-.12,hit+.4)*1.45);g.globalAlpha=q;path('M-99 -43 Q-18 -108 99 44 Q-3 -13 -99 -43Z','#be9cee','#f4e5ff',2.5);g.restore();}
   ribbon(x+56,351,t,P(t,start,start+.13,hit+.03,hit+.21),.63,-.35);
   burst(766,386,t,hit,heavy?1.33:.86);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.12,start+.14,hit+.02,hit+.24);
  k=t<.13?0:t<start?(m==='lock'?16:12):t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>veil(x-26,329,t,P(t,.12,.32,start,hit),61));
  fx.push(()=>{
   if(m==='veil'||m==='rupture'){
    const X=lerp(425,767,u),Y=lerp(325,385,u);
    for(let j=0;j<3;j++)ribbon(X-j*43,Y+j*12,t+j*.18,a,.55+j*.18,j*.42-.3);
    if(m==='rupture')seal(767,385,t,P(t,hit-.22,hit,hit+.17,hit+.64),110);
   }else if(m==='lock'||m==='rush'){
    orb(lerp(425,767,u),lerp(325,385,u),t,a,28);
    seal(767,385,t,P(t,hit-.27,hit,hit+.33,hit+.70));stream(t,P(t,hit+.10,hit+.32,hit+.76,spec.duration-.03));
   }else orb(lerp(425,767,u),lerp(330,385,u),t,a,43);
   burst(767,385,t,hit,m==='rupture'?1.22:.84);
  });
 }else if(spec.kind==='signature'){
  // Veil of Silence: billowing spectral ribbons enclose the target and siphon particles back.
  hit=spec.contact;const lift=P(t,.55,1.4,2.45,3.3);
  y-=10*lift;k=t<.23?0:t<.86?5:t<1.43?12:t<hit+.24?14:t<2.82?13:18;
  under.push(()=>veil(x-25,331,t,P(t,.25,.68,1.85,2.30),98));
  fx.push(()=>{
   for(let j=0;j<5;j++){const start=.84+j*.09,u=R(t,start,hit+j*.025),a=P(t,start,start+.15,hit+j*.035,hit+.45+j*.04);
    ribbon(lerp(426+j*13,767,u),lerp(245+j*42,385,u),t+j*.12,a,.72+j*.08,-.65+j*.31);}
   seal(767,385,t,P(t,hit-.3,hit,hit+.32,hit+.76),117);burst(767,385,t,hit,1.46);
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
 // Draw just one complete figure: no afterimages to suggest extra limbs.
 return {k,x,y,width:[304,277,273,323,340,262,257,288,277,316,298,275,300,307,214,302,181,340,292][k],rightInset:[152,139,137,162,170,131,129,144,139,158,149,138,150,154,107,151,91,170,146][k],hit,ghost:0,fx,under};
});
