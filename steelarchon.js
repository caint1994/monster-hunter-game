// Steelarchon: 18 articulated action illustrations plus the original neutral portrait.
// Shield gauntlets and cyan core effects are visual; battle rules remain unchanged.
window.ScanbornStills?.register('Steelarchon',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Steel Cleave","kind":"melee","duration":2.4,"mode":"pinch","contact":1.09},
 {"name":"Iron Barrage","kind":"ranged","duration":2.6,"mode":"barrage","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Steel Rampart","kind":"melee","duration":2.8,"mode":"rampart","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Magnetic Break","kind":"ranged","duration":3.35,"mode":"magnetic","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Ironfall","kind":"melee","duration":3.1,"mode":"ironfall","contact":1.38},
 {"name":"Iron Dominion","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,387],[442,403],[433,382],[442,368],[442,338],[410,408],[415,396],[430,416],[442,399],[442,410],[442,382],[442,366],[409,421],[393,442],[378,442],[442,335],[442,329],[442,316],[442,398]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#eafaff','#a6e8ff','#52d6ff','#ffc857','#f5f7ff'];
 const idle=t=>t%1.7<1.15?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function sparks(X,Y,t,h,size=1){
  const u=(t-h)/.48;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.globalCompositeOperation='screen';
  glow(X,Y,95*size,'#72ddff99');
  for(let j=0;j<19;j++){
   const a=j*TAU/19+rand(j)*.5,r=(18+u*(105+rand(j+13)*45))*size;
   const px=X+Math.cos(a)*r,py=Y+Math.sin(a)*r*.74;
   line(px,py,px+Math.cos(a)*(9+14*(1-u))*size,py+Math.sin(a)*15*size,hues[j%5],2.5*size);
  }
  for(let j=0;j<3;j++)ring(X,Y,(13+u*(90+j*14))*size,(9+u*(67+j*9))*size,hues[j],2.3*size);
  g.restore();
 }
 function blade(X,Y,t,h,size=1){
  const u=(t-h+.08)/.40;if(u<0||u>1)return;
  g.save();g.translate(X,Y);g.rotate(-.6+u*1.2);g.scale(size,size);g.globalAlpha=Math.sin(u*Math.PI);
  path('M-120 -87 Q20 -105 95 82 Q15 -18 -120 -87Z','#c5f2ff','#fff',2);
  path('M-108 -70 Q14 -69 74 64 Q2 -15 -108 -70Z','#3199ed','#ffd264',1);
  g.restore();
 }
 function plate(X,Y,r,a=1){
  if(a<=0||r<=0)return;
  g.save();g.translate(X,Y);g.scale(r/80,r/80);g.globalAlpha=a;
  path('M0 -104 Q77 -95 86 -35 L80 25 Q63 71 0 108 Q-63 71 -80 25 L-86 -35 Q-77 -95 0 -104Z','#34b9ef3a','#fff0ac',5);
  path('M0 -83 Q62 -77 67 -28 L63 18 Q47 55 0 85 Q-47 55 -63 18 L-67 -28 Q-62 -77 0 -83Z','#1598e64a','#66dcff',4);
  path('M0 -91 L0 97 M-75 -15 L75 -15 M-47 -71 L47 63 M47 -71 L-47 63',null,'#ffdb75',3);
  path('M-42 -35 L-20 -55 -6 -34 13 -52 38 -31 22 -9 47 12 17 45',null,'#c3faff',3);
  g.restore();
 }
 function field(X,Y,t,a,size=1){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<4;j++){
   let r=(42+j*20)*size,theta=t*2.1+j*TAU/4;
   ring(X,Y,r,r*.55,hues[j],2.6);
   ellipse(X+Math.cos(theta)*r,Y+Math.sin(theta)*r*.55,4*size,4*size,hues[j]);
  }
  g.restore();
 }
 function shock(X,Y,t,h,size=1){
  const u=(t-h)/.58;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.translate(X,Y);
  for(let j=0;j<4;j++){const r=(15+u*(65+j*20))*size;ring(0,0,r,r*.39,hues[j],3*size);}
  for(let j=0;j<12;j++){
   const th=j*TAU/12,rr=u*100*size,xx=Math.cos(th)*rr,yy=Math.sin(th)*rr*.44;
   path('M'+xx+' '+yy+' l'+(Math.cos(th)*22)+' -15 8 12 -12 8Z',hues[j%5],null);
  }g.restore();
 }
 function recover(X,Y,t,a){
  if(a<=0)return;g.save();
  for(let j=0;j<15;j++){
   const u=(t*.8+rand(j))%1;g.globalAlpha=a*Math.sin(u*Math.PI);
   ellipse(X+(rand(j+30)-.5)*180,Y+45-u*140,3+rand(j+5)*3,4,hues[j%5]);
  }
  g.restore();
 }
 if(spec.kind==='ranged'){
  const m=spec.mode,a=m==='pulse'?.31:.58;
  hit=spec.contact;const u=R(t,a,hit),f=P(t,a-.11,a+.13,hit,hit+.20);
  k=t<.18?0:t<a?12:t<hit+.18?13:t<hit+.38?6:18;
  fx.push(()=>{
   const X=lerp(433,770,u),Y=lerp(373,387,u);
   if(f>0){
    g.save();g.globalCompositeOperation='screen';g.globalAlpha=f;
    glow(X,Y,43,'#8ae4ff99');
    const n=m==='ripple'?3:m==='resonance'?7:5;
    for(let j=0;j<n;j++){
     const v=t*6+j*TAU/n,xx=X-28-j*12,yy=Y+Math.sin(v)*27;
     path('M'+xx+' '+(yy-8)+' l19 8 -21 6 -8 -5Z',hues[j%5],'#effdff',1.3);
     line(xx-28,yy,xx,yy,hues[j%5],2);
    }
    if(m==='magnetic')plate(X,Y,34,f*.8);
    if(m==='magnetic')field(X,Y,t,f,.69);
    g.restore();
   }
   sparks(770,387,t,hit,m==='resonance'?1.2:.7);
  });
 }
 else if(spec.kind==='signature'){
  // Iron Dominion: charge the core, drive both shielded fists into the rival,
  // and form a defensive energy wall during recovery. Visuals only.
  hit=spec.contact;const u=R(t,1.10,hit),v=R(t,hit+.24,3.03);
  x+=315*(u-v);y-=38*Math.sin(Math.PI*u)+9*Math.sin(Math.PI*v);
  k=t<.24?0:t<.92?12:t<1.10?13:t<hit-.30?14:t<hit+.27?15:t<hit+.47?4:v<.65?3:v<.96?17:7;
  ghost=P(t,1.12,1.35,hit-.05,hit+.18)*.3;
  under.push(()=>field(300,385,t,P(t,.24,.67,1.30,1.76),1.25));
  fx.push(()=>{
   const a=P(t,.44,.8,1.29,1.75);
   if(a>0){g.save();g.globalAlpha=a;glow(x+20,355,85,'#8de9ff99');g.restore();}
   if(a>0){g.save();g.globalAlpha=a;g.translate(x,380);for(let j=0;j<7;j++){const q=t*3+j*.8;line(-80,Math.sin(q)*40,80,Math.cos(q)*40,hues[j%5],2.5)}g.restore()}
   sparks(770,380,t,hit,1.5);shock(770,440,t,hit,1.25);
   const z=P(t,2.40,2.72,3.22,3.63);
   plate(x+102,382,80,z*.82);field(x,399,t,z,1.18);
  });
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash','ironfall'].includes(m),slash=['slash','arc','dash','rampart'].includes(m),a=fast?.25:heavy?.52:.42;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=314*(u-v)-25*P(t,.10,a-.03,a,a+.13);
  y-=Math.sin(u*Math.PI)*(heavy?52:slash?16:12)+Math.sin(v*Math.PI)*10;
  const contact=heavy?15:slash?5:m==='breaker'||m==='split'?16:4;
  k=t<.13?0:t<a?1:t<hit?(heavy?(z<.22?14:z<.82?2:15):z<.35?18:3):t<hit+.21?contact:v<.32?18:v<.70?3:v<.98?17:idle(t);
  ghost=P(t,a,a+.08,hit-.1,hit)*(m==='dash'?1:.23);
  fx.push(()=>{
   if(slash||m==='split')blade(764,379,t,hit);
   if(heavy)shock(768,442,t,hit,m==='ironfall'?1.35:1);
   sparks(768,heavy?447:384,t,hit,fast?.58:heavy?1.13:.85);
   if(m==='split')blade(764,379,t,hit+.14,.72);
   if(m==='rampart')plate(x+113,382,63,P(t,hit,hit+.18,hit+.45,hit+.75)*.8);
  });
 }
 else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=12*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{
   const a=P(t,.37,.62,1.72,2.02);
   if(a>0){
    g.save();g.globalAlpha=a;g.translate(x+120,384);
    plate(0,0,68,a);g.restore();
   }
   sparks(450,403,t,1.12,.53);
  });
 }
 else if(spec.kind==='hit'){
  const h=.88,u=P(t,h,h+.11,h+.20,h+.56);x-=44*u;y-=11*u;
  if(t>=h&&t<h+.32)k=8;else if(t>=h+.32&&t<h+.55)k=6;
 }
 else if(spec.kind==='heal'){
  k=t>=.42&&t<1.75?9:idle(t);fx.push(()=>recover(x,390,t,P(t,.30,.62,1.55,1.98)));
 }
 else if(spec.kind==='win'){
  y-=34*P(t,.40,.88,1.09,1.65);k=t<.34?idle(t):t<.79?18:t<1.65?10:9;
  fx.push(()=>recover(x,390,t,P(t,.38,.70,1.70,2.5)));
 }
 else if(spec.kind==='lose'){
  const h=.68;
  if(t>=h&&t<.98){k=8;x-=24*P(t,h,h+.12,.91,1.04)}
  else if(t>=.98&&t<1.59)k=t<1.28?6:17;
  else if(t>=1.59){k=11;y=378+12*R(t,1.59,2.45)}
 }
 return {k,x,y,width:[337,319,303,326,367,287,290,301,323,340,335,326,286,314,279,360,363,333,311][k],rightInset:[168,160,153,160,130,131,145,154,162,178,179,157,150,143,136,157,169,167,153][k],hit,ghost,fx,under};
});
