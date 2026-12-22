// Ferravex: 18 articulated battle illustrations plus the original still portrait.
// Metal shards and magnetic clamp effects are visual; battle rules remain unchanged.
window.ScanbornStills?.register('Ferravex',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Rivet Pinch","kind":"melee","duration":2.4,"mode":"pinch","contact":1.09},
 {"name":"Metal Spark","kind":"ranged","duration":2.6,"mode":"spark","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Alloy Cutter","kind":"sweep","duration":3,"mode":"slash","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Steel Fury","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Magnetic Break","kind":"ranged","duration":3.35,"mode":"magnetic","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Magnetic Clamp","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[442,228],[442,203],[425,244],[442,232],[442,270],[442,212],[442,170],[442,220],[442,255],[442,261],[423,263],[442,168],[442,225],[442,335],[423,229],[442,174],[442,209],[442,226],[442,254]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#e6f4ff','#98bbd5','#ffbf54','#ff435e','#8adfff'];
 const idle=t=>t%1.7<1.15?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function sparks(X,Y,t,h,size=1){
  const u=(t-h)/.48;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.globalCompositeOperation='screen';
  glow(X,Y,95*size,'#ffe5b477');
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
  path('M-120 -87 Q20 -105 95 82 Q15 -18 -120 -87Z','#c3e0f2','#fff',2);
  path('M-108 -70 Q14 -69 74 64 Q2 -15 -108 -70Z','#e94165','#ffbf54',1);
  g.restore();
 }
 function field(X,Y,t,a,size=1){
  if(a<=0)return;g.save();g.globalAlpha=a;g.translate(X,Y);g.scale(size,size);
  for(let j=0;j<5;j++){
   const v=t*1.9+j*TAU/5;g.save();g.rotate(v);ring(0,0,85+j*3,29+j*3,hues[j],2);
   ellipse(85+j*3,0,4,4,hues[j]);g.restore();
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
    glow(X,Y,43,'#b8edff99');
    const n=m==='ripple'?3:m==='resonance'?7:5;
    for(let j=0;j<n;j++){
     const v=t*6+j*TAU/n,xx=X-28-j*12,yy=Y+Math.sin(v)*27;
     path('M'+xx+' '+(yy-8)+' l19 8 -21 6 -8 -5Z',hues[j%5],'#effaff',1.3);
     line(xx-28,yy,xx,yy,hues[j%5],2);
    }
    if(m==='magnetic')field(X,Y,t,f,.69);
    g.restore();
   }
   sparks(770,387,t,hit,m==='resonance'?1.2:.7);
  });
 }
 else if(spec.kind==='signature'){
  hit=spec.contact;k=t<.24?0:t<.95?12:t<1.36?14:t<2.12?13:t<2.55?6:t<3.46?9:0;
  under.push(()=>field(x,405,t,P(t,.25,.74,1.49,1.92),1.05));
  fx.push(()=>{
   const u=R(t,1.08,1.77),a=P(t,.99,1.25,2.08,2.47),X=lerp(444,770,u);
   if(a>0){
    g.save();g.globalAlpha=a;
    // Opposing magnetic jaws close around the rival at the impact frame.
    const gap=lerp(125,48,R(t,1.42,hit));
    for(const sign of [-1,1]){
     const cx=X+sign*gap;
     g.save();g.translate(cx,380);g.scale(sign,1);
     path('M-26 -66 L19 -66 43 -41 43 41 19 66 -26 66 -26 37 6 37 14 27 14 -27 6 -37 -26 -37Z',sign<0?'#e63a59':'#61bce7','#e8f5ff',3);
     path('M-26 -66 L19 -66 43 -41 15 -41 5 -48 -26 -48Z','#e4eaff',null);g.restore();
    }
    for(let j=0;j<5;j++){
     const yy=380+(j-2)*20;
     path('M'+(X-gap)+' '+yy+' Q'+X+' '+(yy+Math.sin(t*14+j)*94)+' '+(X+gap)+' '+yy,null,hues[j],2.5);
    }
    g.restore();
   }
   sparks(770,380,t,hit,1.35);
   const v=R(t,2.12,2.94),fade=P(t,2.06,2.26,2.73,3.15);
   if(fade>0){
    g.save();g.globalAlpha=fade;
    for(let j=0;j<7;j++){
     const xx=lerp(770,410,v)-j*12,yy=380+Math.sin(t*9+j*.8)*28;
     line(xx+18,yy,xx,yy,hues[j%5],3);ellipse(xx,yy,5,4,hues[j%5]);
    }
    g.restore();
   }
   recover(x,390,t,P(t,2.66,2.88,3.26,3.57));
  });
 }
 else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash'].includes(m),slash=['slash','arc','dash'].includes(m),a=fast?.25:heavy?.52:.42;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=314*(u-v)-25*P(t,.10,a-.03,a,a+.13);
  y-=Math.sin(u*Math.PI)*(heavy?61:slash?24:16)+Math.sin(v*Math.PI)*10;
  const contact=heavy?15:slash?5:m==='breaker'||m==='split'?16:4;
  k=t<.13?0:t<a?1:t<hit?(heavy?(z<.22?14:z<.82?2:15):z<.35?18:3):t<hit+.21?contact:v<.32?18:v<.70?3:v<.98?17:idle(t);
  ghost=P(t,a,a+.08,hit-.1,hit)*(m==='dash'?1:.23);
  fx.push(()=>{
   if(slash||m==='split')blade(764,379,t,hit);
   sparks(768,heavy?447:384,t,hit,fast?.58:heavy?1.13:.85);
   if(m==='split')field(x,397,t,P(t,hit,hit+.18,hit+.45,hit+.75),.75);
  });
 }
 else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=12*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{
   const a=P(t,.37,.62,1.72,2.02);
   if(a>0){
    g.save();g.globalAlpha=a;g.translate(x+120,384);
    path('M-44 -92 L36 -65 49 2 27 67 -44 93 -64 42 -64 -38Z','#7a9db444','#e9f6ff',4);
    path('M-44 -67 L18 -47 27 0 11 45 -44 67Z','#df485b34','#ffc94b',2.5);g.restore();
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
 return {k,x,y,width:[325,309,298,333,326,337,346,351,323,331,296,316,332,314,296,350,351,322,323][k],rightInset:[148,124,116,132,136,139,148,145,125,148,114,113,135,136,117,142,150,138,134][k],hit,ghost,fx,under};
});
