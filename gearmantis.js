// Gearmantis: 18 articulated battle illustrations plus the original neutral portrait.
// Twin scythes and rotating gear effects are visual; battle rules remain unchanged.
window.ScanbornStills?.register('Gearmantis',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Gear Slash","kind":"sweep","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Gear Pulse","kind":"ranged","duration":2.6,"mode":"gear","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Gear Bulwark","kind":"sweep","duration":3,"mode":"bulwark","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Ratchet Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Magnetic Break","kind":"ranged","duration":3.35,"mode":"magnetic","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Flywheel Slash","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,439],[429,289],[442,332],[442,298],[442,347],[442,263],[436,361],[428,397],[424,425],[442,419],[442,405],[442,211],[423,389],[442,354],[438,367],[442,286],[442,265],[424,358],[442,404]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#fff8d7','#edd28b','#ffbf54','#6dbe88','#a4ffcb'];
 const idle=t=>t%1.7<1.15?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function sparks(X,Y,t,h,size=1){
  const u=(t-h)/.48;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.globalCompositeOperation='screen';
  glow(X,Y,95*size,'#fff0ac77');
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
  path('M-120 -87 Q20 -105 95 82 Q15 -18 -120 -87Z','#e9f2bd','#fff',2);
  path('M-108 -70 Q14 -69 74 64 Q2 -15 -108 -70Z','#6bc488','#ffcf55',1);
  g.restore();
 }
 function cog(X,Y,r,angle,a=1){
  if(a<=0||r<=0)return;
  g.save();g.translate(X,Y);g.rotate(angle);g.globalAlpha=a;
  let d='';
  for(let j=0;j<48;j++){
   const theta=TAU*j/48,rr=(j%4===1||j%4===2)?r:r*.83;
   d+=(j===0?'M':' L')+(Math.cos(theta)*rr)+' '+(Math.sin(theta)*rr);
  }
  path(d+'Z','#cf9c3a','#fff2b6',3);
  ellipse(0,0,r*.67,r*.67,'#352a26');
  ring(0,0,r*.63,r*.63,'#ffc85b',2.5);
  for(let j=0;j<6;j++){
   const a=j*TAU/6;
   line(0,0,r*.59*Math.cos(a),r*.59*Math.sin(a),'#f9d179',r*.16);
  }
  ellipse(0,0,r*.2,r*.2,'#fff1ae');g.restore();
 }
 function field(X,Y,t,a,size=1){
  if(a<=0)return;g.save();g.globalAlpha=a;
  for(let j=0;j<3;j++){
   let r=(40+j*17)*size,theta=t*2.5+j*TAU/3;
   ring(X,Y,r,r*.54,hues[j],2.4);
   cog(X+Math.cos(theta)*r,Y+Math.sin(theta)*r*.54,(12+j*3)*size,-theta,a);
  }
  g.restore();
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
    glow(X,Y,43,'#d6ffaf99');
    const n=m==='ripple'?3:m==='resonance'?7:5;
    for(let j=0;j<n;j++){
     const v=t*6+j*TAU/n,xx=X-28-j*12,yy=Y+Math.sin(v)*27;
     path('M'+xx+' '+(yy-8)+' l19 8 -21 6 -8 -5Z',hues[j%5],'#fff7dc',1.3);
     line(xx-28,yy,xx,yy,hues[j%5],2);
    }
    if(m==='magnetic'||m==='gear')cog(X,Y,31,t*13,f);
    if(m==='magnetic')field(X,Y,t,f,.69);
    g.restore();
   }
   sparks(770,387,t,hit,m==='resonance'?1.2:.7);
  });
 }
 else if(spec.kind==='signature'){
  // Wind up both scythes, dash in, and release a crossed flywheel slash.
  hit=spec.contact;const u=R(t,1.10,hit),v=R(t,hit+.24,3.03);
  x+=320*(u-v);y-=62*Math.sin(Math.PI*u)+18*Math.sin(Math.PI*v);
  k=t<.24?0:t<.90?12:t<1.10?13:t<hit-.3?14:t<hit+.20?5:t<hit+.47?15:v<.65?3:v<.96?17:9;
  ghost=P(t,1.12,1.35,hit-.05,hit+.18)*.7;
  under.push(()=>field(300,366,t,P(t,.24,.67,1.30,1.76),1.25));
  fx.push(()=>{
   const a=P(t,.44,.8,1.29,1.75);
   cog(x-50,330,46,t*10,a);cog(x+49,354,36,-t*12,a);
   const z=R(t,1.25,hit),b=P(t,1.25,1.42,hit,hit+.24),X=lerp(448,770,z),Y=370;
   if(b>0){
    g.save();g.globalAlpha=b;
    cog(X,Y-52,42,t*19,b);cog(X+25,Y+47,37,-t*21,b);
    g.restore();
   }
   blade(770,369,t,hit,1.28);
   g.save();g.translate(770,369);g.scale(1,-1);blade(0,0,t,hit+.09,1.32);g.restore();
   sparks(770,380,t,hit,1.5);
  });
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash'].includes(m),slash=['slash','arc','dash','bulwark','split'].includes(m),a=fast?.25:heavy?.52:.42;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=314*(u-v)-25*P(t,.10,a-.03,a,a+.13);
  y-=Math.sin(u*Math.PI)*(heavy?61:slash?24:16)+Math.sin(v*Math.PI)*10;
  const contact=heavy?15:slash?5:m==='breaker'||m==='split'?16:4;
  k=t<.13?0:t<a?1:t<hit?(heavy?(z<.22?14:z<.82?2:15):z<.35?18:3):t<hit+.21?contact:v<.32?18:v<.70?3:v<.98?17:idle(t);
  ghost=P(t,a,a+.08,hit-.1,hit)*(m==='dash'?1:.23);
  fx.push(()=>{
   if(slash||m==='split')blade(764,379,t,hit);
   sparks(768,heavy?447:384,t,hit,fast?.58:heavy?1.13:.85);
   if(m==='split')blade(764,379,t,hit+.14,.72);
   if(m==='bulwark')field(x,397,t,P(t,hit,hit+.18,hit+.45,hit+.75),.81);
  });
 }
 else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=12*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{
   const a=P(t,.37,.62,1.72,2.02);
   if(a>0){
    g.save();g.globalAlpha=a;g.translate(x+120,384);
    path('M-44 -92 L36 -65 49 2 27 67 -44 93 -64 42 -64 -38Z','#799a6244','#fff2bf',4);
    path('M-44 -67 L18 -47 27 0 11 45 -44 67Z','#8cc64834','#ffc94b',2.5);g.restore();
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
 return {k,x,y,width:[305,300,316,346,330,352,305,300,297,330,330,353,296,382,307,375,408,297,318][k],rightInset:[154,161,150,183,155,179,158,150,151,167,169,155,148,184,139,162,172,143,164][k],hit,ghost,fx,under};
});
