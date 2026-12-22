// Virofang: 18 illustrated action poses plus the original neutral portrait.
// Toxic darts and fang effects are visual; battle rules remain unchanged.
window.ScanbornStills?.register('Virofang',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Nibble Sting","kind":"melee","duration":2.4,"mode":"bite","contact":1.09},
 {"name":"Toxin Drop","kind":"ranged","duration":2.6,"mode":"dart","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Toxin Blitz","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Venom Pursuit","kind":"ranged","duration":2.35,"mode":"pursuit","contact":0.86},
 {"name":"Toxic Sting","kind":"ranged","duration":3.35,"mode":"toxic","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Venom Dart","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,401],[442,403],[442,385],[442,322],[442,380],[442,338],[442,389],[391,336],[442,377],[442,432],[442,351],[442,221],[442,365],[442,360],[442,372],[440,442],[442,331],[442,327],[442,377]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#edffad','#c8ff36','#9ee222','#cb69e1','#832397'];
 const idle=t=>t%1.7<1.17?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function burst(X,Y,time,h,size=1){
  const u=(time-h)/.58;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.globalCompositeOperation='screen';
  glow(X,Y,78*size,'#b1f52599');
  for(let j=0;j<24;j++){
   const a=j*TAU/24+rand(j)*.5,r=(16+u*(96+rand(j+13)*51))*size;
   const xx=X+Math.cos(a)*r,yy=Y+Math.sin(a)*r*.76;
   ellipse(xx,yy,(3+rand(j+7)*5)*size*(1-.4*u),(3+rand(j+4)*5)*size,hues[j%5]);
   if(j%3===0)line(xx,yy,xx+Math.cos(a)*12*size,yy+Math.sin(a)*12*size,hues[j%5],2.5*size);
  }
  for(let j=0;j<3;j++)ring(X,Y,(12+u*(86+j*13))*size,(8+u*(62+j*8))*size,hues[j],2.2*size);
  g.restore();
 }
 function dart(X,Y,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,39,'#c6ff3988');
  path('M-43 -6 Q-9 -24 35 0 Q-9 24 -43 6 L-23 0Z','#932fb0','#e1ffac',2);
  path('M-20 -5 Q2 -13 29 0 Q2 11 -20 5Z','#c2ff35','#edffd9',1.5);
  for(let i=0;i<5;i++)ellipse(-40-i*11,Math.sin(i*2)*10,5-i*.65,3.3-i*.3,hues[i%5]);
  g.restore();
 }
 function rakes(X,Y,time,h,size=1){
  const u=(time-h+.08)/.42;if(u<0||u>1)return;
  g.save();g.translate(X,Y);g.rotate(-.45+u*.6);g.scale(size,size);g.globalAlpha=Math.sin(u*Math.PI);
  for(let j=0;j<3;j++){g.translate(0,j?15:0);path('M-98 -67 Q-28 -86 80 65 Q17 -16 -98 -67Z',hues[j+1],'#f6ffd3',1.8);}
  g.restore();
 }
 function mist(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<18;j++){
   const u=(time*.62+rand(j))%1,theta=t*2+j*TAU/18,r=(35+u*65)*size;
   const xx=X+Math.cos(theta)*r,yy=Y+Math.sin(theta)*r*.44-u*45;
   ellipse(xx,yy,(5+rand(j+7)*6)*size,(3+rand(j+4)*4)*size,hues[j%5]);
  }
  for(let j=0;j<3;j++)ring(X,Y+(j-1)*13,(48+j*25)*size,(28+j*12)*size,hues[j+1],2);
  g.restore();
 }
 function guard(X,Y,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  path('M0 -104 Q76 -82 86 -32 L76 25 Q61 70 0 101 Q-61 70 -76 25 L-86 -32 Q-76 -82 0 -104Z','#8add2939','#d7ff8a',4.5);
  path('M0 -82 Q61 -68 66 -25 L60 21 Q47 56 0 81 Q-47 56 -60 21 L-66 -25 Q-61 -68 0 -82Z','#803aa63d','#c178e5',3);
  path('M-38 -64 L-12 -17 0 -41 12 -17 38 -64 25 6 0 55 -25 6Z',null,'#d1ff8e',3);
  g.restore();
 }
 function recover(X,Y,time,a){
  if(a<=0)return;g.save();
  for(let j=0;j<15;j++){
   const u=(time*.8+rand(j))%1;g.globalAlpha=a*Math.sin(u*Math.PI);
   ellipse(X+(rand(j+30)-.5)*180,Y+45-u*140,3+rand(j+5)*3,4,hues[j%5]);
  }
  g.restore();
 }
 if(spec.kind==='ranged'){
  const m=spec.mode,a=m==='pursuit'?.29:.54;hit=spec.contact;
  const u=R(t,a,hit),f=P(t,a-.11,a+.11,hit,hit+.20);
  k=t<.18?0:t<a?12:t<hit+.19?13:t<hit+.38?6:18;
  if(m==='pursuit'){x+=75*P(t,a,a+.21,hit,hit+.43);y-=18*P(t,a,a+.17,hit-.08,hit+.2);}
  under.push(()=>mist(x,395,t,P(t,.13,a,a+.04,hit),.65));
  fx.push(()=>{
   const X=lerp(435,774,u),Y=lerp(372,387,u);
   const n=m==='resonance'?5:m==='ripple'?3:1;
   for(let j=0;j<n;j++)dart(X-29*j,Y+Math.sin(j*2+t*5)*13,f,m==='toxic'?1.4:1);
   burst(770,387,t,hit,m==='resonance'?1.25:m==='toxic'?1.15:.78);
   if(m==='toxic')mist(770,408,t,P(t,hit,hit+.15,hit+.52,hit+.82),.85);
  });
 }else if(spec.kind==='signature'){
  // Venom Dart: coil, leap, then fire a volley of toxic darts in midair.
  // Projectile timing follows the existing cinematic contact; no rule edits.
  hit=spec.contact;const u=R(t,.96,hit),v=R(t,hit+.25,3.15);
  k=t<.22?0:t<.66?12:t<.96?1:t<hit-.44?14:t<hit+.25?13:t<hit+.55?15:v<.62?17:v<.96?3:18;
  x+=104*(u-v);y-=62*Math.sin(Math.PI*u)+25*Math.sin(Math.PI*v);
  ghost=P(t,.96,1.30,hit-.1,hit+.2)*.45;
  under.push(()=>mist(x,392,t,P(t,.28,.68,1.5,1.98),1.2));
  fx.push(()=>{
   const a=P(t,.25,.65,1.27,1.74);if(a>0){g.save();g.globalAlpha=a;glow(x+90,y-10,80,'#caff327c');g.restore();}
   for(let j=0;j<4;j++){const start=1.29+j*.075,z=R(t,start,hit),f=P(t,start-.03,start+.09,hit,hit+.19);dart(lerp(x+100,771,z),lerp(y-8,380+(j-1.5)*20,z),f,1.13-j*.11);}
   burst(770,385,t,hit,1.6);mist(770,407,t,P(t,hit,hit+.18,hit+.71,hit+1.02),1.35);
  });
 }else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash'].includes(m),slash=['slash','arc','dash','split'].includes(m),a=fast?.20:heavy?.48:.38;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=314*(u-v)-26*P(t,.10,a-.03,a,a+.13);
  y-=Math.sin(u*Math.PI)*(heavy?66:slash?19:26)+Math.sin(v*Math.PI)*13;
  const contact=heavy?15:slash?5:m==='bite'?16:4;
  k=t<.11?0:t<a?1:t<hit?(heavy?(z<.22?14:z<.82?2:15):z<.34?18:3):t<hit+.21?contact:v<.32?18:v<.69?3:v<.97?17:idle(t);
  ghost=P(t,a,a+.075,hit-.07,hit)*(m==='dash'?1:.24);
  fx.push(()=>{
   if(slash||m==='split')rakes(764,379,t,hit);
   if(m==='bite'){
    const q=P(t,hit-.10,hit+.04,hit+.18,hit+.40);
    if(q>0){g.save();g.translate(765,384);g.globalAlpha=q;
     for(let j=0;j<2;j++){g.translate(j*42-21,0);path('M-9 -54 Q19 -43 8 -9 Q-1 -32 -9 -54Z','#b755d2','#f1c7ff',2);path('M-8 54 Q19 43 8 9 Q-1 32 -8 54Z','#d2ff72','#f4ffd1',2);}g.restore();}
   }
   if(heavy){const q=(t-hit)/.55;if(q>0&&q<1){g.save();g.globalAlpha=1-q;for(let j=0;j<3;j++)ring(770,444,20+q*(100+j*18),7+q*(38+j*8),hues[j],2.5);g.restore();}}
   burst(768,heavy?444:384,t,hit,fast?.58:heavy?1.22:.82);
   if(m==='split')rakes(764,379,t,hit+.13,.75);
  });
 }else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=12*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{guard(x+120,382,P(t,.37,.62,1.72,2.02)*.86);burst(450,403,t,1.12,.48);});
 }else if(spec.kind==='hit'){
  const h=.88,u=P(t,h,h+.11,h+.20,h+.56);x-=44*u;y-=11*u;
  if(t>=h&&t<h+.32)k=8;else if(t>=h+.32&&t<h+.55)k=6;
 }else if(spec.kind==='heal'){
  k=t>=.42&&t<1.75?9:idle(t);fx.push(()=>recover(x,390,t,P(t,.30,.62,1.55,1.98)));
 }else if(spec.kind==='win'){
  y-=43*P(t,.40,.88,1.09,1.65);k=t<.34?idle(t):t<.79?18:t<1.65?10:9;
  fx.push(()=>recover(x,390,t,P(t,.38,.70,1.70,2.5)));
 }else if(spec.kind==='lose'){
  const h=.68;if(t>=h&&t<.98){k=8;x-=24*P(t,h,h+.12,.91,1.04)}
  else if(t>=.98&&t<1.59)k=t<1.28?6:17;
  else if(t>=1.59){k=11;y=378+12*R(t,1.59,2.45)}
 }
 return {k,x,y,width:[331,323,323,365,355,387,327,285,356,333,347,369,347,360,326,337,348,343,356][k],rightInset:[183,197,178,197,185,207,174,130,199,175,158,192,180,182,167,172,185,204,206][k],hit,ghost,fx,under};
});
