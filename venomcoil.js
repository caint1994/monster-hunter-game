// Venomcoil: 18 illustrated articulated snake poses plus its original neutral artwork.
// Venom, rattle and spiral effects are visual; battle rules stay unchanged.
window.ScanbornStills?.register('Venomcoil',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Coil Strike","kind":"melee","duration":2.4,"mode":"bite","contact":1.09},
 {"name":"Venom Spray","kind":"ranged","duration":2.6,"mode":"spray","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Toxic Disruption","kind":"ranged","duration":2.35,"mode":"disrupt","contact":0.86},
 {"name":"Toxic Sting","kind":"ranged","duration":3.35,"mode":"toxic","contact":1.43},
 {"name":"Venom Deluge","kind":"ranged","duration":3,"mode":"deluge","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Viper Spiral","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","slither","snap","sweep","brace","shield","recoil","proud","cheer","rest","charge","release","spring","dive","thrust","landing","ready"],[[442,400],[365,353],[423,400],[442,233],[442,319],[442,312],[442,329],[442,420],[442,366],[442,429],[374,442],[442,243],[413,422],[442,350],[382,442],[442,326],[442,289],[433,323],[434,427]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const hues=['#fff7bf','#eafa38','#ff79bf','#dc247c','#831456'];
 const idle=t=>t%1.7<1.15?0:18;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 function venom(X,Y,a,size=1){
  if(a<=0)return;
  g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;glow(0,0,45,'#eafa3890');
  path('M-45 0 Q-6 -30 20 -17 Q39 0 20 18 Q-4 31 -45 0Z','#9dbf21','#f9ff9b',2.5);
  path('M-24 0 Q-2 -15 15 -13 Q-3 -7 -24 0Z','#fffbd2',null);
  for(let j=0;j<5;j++)ellipse(-38-j*12,Math.sin(j*2)*11,6-j*.7,4-j*.4,hues[j%5]);
  g.restore();
 }
 function splash(X,Y,time,h,size=1){
  const u=(time-h)/.60;if(u<0||u>1)return;
  g.save();g.globalAlpha=1-u;g.translate(X,Y);g.scale(size,size);
  glow(0,0,86,'#bfff3591');
  for(let j=0;j<27;j++){
   const a=j*TAU/27+rand(j)*.45,r=15+u*(86+rand(j+19)*45);
   const xx=Math.cos(a)*r,yy=Math.sin(a)*r*.65;
   ellipse(xx,yy,(4+rand(j+8)*6)*(1-.35*u),(2+rand(j+5)*6)*(1-.25*u),hues[j%5]);
  }
  for(let j=0;j<3;j++)ring(0,0,18+u*(88+j*20),12+u*(56+j*14),hues[j],2.6);
  g.restore();
 }
 function spiral(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  for(let j=0;j<4;j++){
   const p=time*1.7+j*TAU/4,r=68+j*10;
   ring(0,(j-1.5)*29,r,r*.34,hues[j%5],3.5);
   ellipse(Math.cos(p)*r,(j-1.5)*29+Math.sin(p)*r*.34,7,5,hues[(j+1)%5]);
  }
  for(let j=0;j<13;j++){
   const q=time*3+j*TAU/13,z=(rand(j)*1.2+time*.42)%1;
   ellipse(Math.cos(q)*(75+35*z),Math.sin(q)*30+49-z*110,4,3,hues[j%5]);
  }
  g.restore();
 }
 function bite(X,Y,time,h,size=1){
  const a=P(time,h-.10,h+.02,h+.16,h+.37);if(a<=0)return;
  const gap=9+38*(1-R(time,h-.12,h+.12));
  g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  for(const side of [-1,1]){
   g.save();g.translate(side*24,0);
   path('M-10 '+(-gap-30)+' Q17 '+(-gap-17)+' 4 '+(-gap)+' Q-1 '+(-gap-19)+' -10 '+(-gap-30)+'Z','#fff0c6','#e384bb',2);
   path('M-8 '+(gap+26)+' Q14 '+(gap+16)+' 2 '+gap+' Q-1 '+(gap+16)+' -8 '+(gap+26)+'Z','#fff0c6','#e384bb',2);
   g.restore();
  }
  g.restore();
 }
 function sweep(X,Y,time,h,size=1){
  const u=(time-h+.07)/.42;if(u<0||u>1)return;
  g.save();g.translate(X,Y);g.rotate(-.68+u*1.36);g.scale(size,size);g.globalAlpha=Math.sin(u*Math.PI);
  path('M-120 -62 Q-26 -103 100 55 Q-3 -19 -120 -62Z','#e83e99','#ffe59f',2.5);
  path('M-110 -49 Q-20 -76 89 48 Q-10 -12 -110 -49Z','#e9f43a',null);
  g.restore();
 }
 function shield(X,Y,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  path('M0 -108 Q84 -84 91 -30 L78 35 Q57 83 0 110 Q-57 83 -78 35 L-91 -30 Q-84 -84 0 -108Z','#a41a6233','#ffd1ef',4.2);
  for(let j=0;j<3;j++)ring(0,(j-1)*42,76-j*5,25,hues[j%5],3);
  path('M0 -66 L43 0 0 66 -43 0Z','#b5dc2435','#e8f944',3);
  g.restore();
 }
 function recover(X,Y,time,a){
  if(a<=0)return;g.save();
  for(let j=0;j<16;j++){let u=(time*.7+rand(j))%1;g.globalAlpha=a*Math.sin(u*Math.PI);ellipse(X+(rand(j+30)-.5)*180,Y+46-u*145,3+rand(j+5)*3,4,hues[j%5]);}
  g.restore();
 }
 if(spec.kind==='ranged'){
  const m=spec.mode,a=m==='disrupt'?.30:.52;hit=spec.contact;
  const u=R(t,a,hit),f=P(t,a-.12,a+.11,hit,hit+.23);
  k=t<.16?0:t<a?12:t<hit+.20?13:t<hit+.38?6:18;
  if(m==='disrupt')x+=66*P(t,a,a+.19,hit,hit+.40);
  // The charge and spray shift with the neck; the coiled base stays anchored.
  under.push(()=>spiral(x,395,t,P(t,.14,a,a+.04,hit),.64));
  fx.push(()=>{
   const n=m==='deluge'?8:m==='spray'?5:m==='ripple'?3:m==='toxic'?2:1;
   for(let j=0;j<n;j++){
    const xx=lerp(x+106,774,u)-j*(m==='deluge'?20:12);
    const yy=lerp(330,384,u)+Math.sin(j*2.3+t*5)*(m==='deluge'?49:22);
    venom(xx,yy,f,m==='deluge'?.96:m==='toxic'?1.33:.83);
   }
   splash(770,385,t,hit,m==='deluge'?1.42:m==='toxic'?1.1:.75);
   if(m==='deluge'||m==='disrupt'||m==='toxic')spiral(770,385,t,P(t,hit,hit+.13,hit+.62,hit+.86),m==='deluge'?1.25:.75);
  });
 }else if(spec.kind==='signature'){
  // Viper Spiral: tighten the coil, spring forward and engulf the rival
  // in overlapping toxic rings, then coil back into the ready pose.
  // The cinematic contact remains exactly aligned with game impact.
  hit=spec.contact;const u=R(t,.92,hit),v=R(t,hit+.24,3.08);
  k=t<.24?0:t<.70?12:t<.92?1:t<hit-.55?14:t<hit-.18?2:t<hit+.25?16:t<hit+.47?15:v<.50?3:v<.94?17:18;
  x+=304*(u-v);y-=48*Math.sin(Math.PI*u)+14*Math.sin(Math.PI*v);
  ghost=P(t,.92,1.20,hit-.07,hit+.17)*.65;
  under.push(()=>spiral(x,390,t,P(t,.20,.52,1.30,1.85),1.1));
  fx.push(()=>{
   const a=P(t,.25,.48,1.27,1.58);
   if(a>0){g.save();g.globalAlpha=a;glow(x+58,326,78,'#ee82ca8c');g.restore();}
   const q=P(t,1.15,1.55,hit+.18,hit+.77);
   if(q>0){
    const xx=lerp(x+95,770,R(t,1.14,hit));spiral(xx,374,t,q,1.30);
    // Stylized snake-shaped energy trail, separate from the actual sprite.
    g.save();g.translate(xx,374);g.globalAlpha=q;g.rotate(-.15);
    path('M-132 44 C-74 89 61 99 103 35 C143 -31 26 -63 -41 -43 C-100 -24 -47 38 34 10 C73 -5 65 -42 22 -48 Q54 -69 85 -70 Q58 -98 18 -84 Q-17 -76 -13 -55 C-88 -56 -122 -10 -94 34 C-63 78 26 76 76 45 C102 28 102 9 83 -3 C110 44 51 69 -8 77 Q-83 74 -132 44Z','#e52b8b64','#eafb49',3);
    g.restore();
   }
   bite(766,375,t,hit,1.16);splash(770,380,t,hit,1.55);spiral(770,388,t,P(t,hit,hit+.21,hit+.72,hit+1.03),1.28);
  });
 }else if(spec.kind==='melee'||spec.kind==='sweep'){
  const m=spec.mode,fast=['quick','tap','dash'].includes(m),heavy=['slam','crash'].includes(m),arc=['arc','dash','split'].includes(m),a=fast?.23:heavy?.50:.39;
  hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.17,hit+(fast?.62:.98)),z=(t-a)/(hit-a);
  x+=304*(u-v)-25*P(t,.09,a-.035,a,a+.12);
  y-=Math.sin(u*Math.PI)*(heavy?45:arc?12:19)+Math.sin(v*Math.PI)*7;
  const contact=heavy?15:arc?5:m==='bite'?16:4;
  k=t<.11?0:t<a?1:t<hit?(heavy?(z<.23?14:z<.79?2:15):z<.36?18:3):t<hit+.21?contact:v<.31?18:v<.68?3:v<.96?17:idle(t);
  ghost=P(t,a,a+.08,hit-.08,hit)*(m==='dash'?.92:.24);
  fx.push(()=>{
   if(arc)sweep(768,368,t,hit);
   if(m==='bite'||m==='breaker')bite(765,371,t,hit,m==='breaker'?1.15:.9);
   if(heavy){const q=(t-hit)/.58;if(q>0&&q<1){g.save();g.globalAlpha=1-q;for(let j=0;j<3;j++)ring(768,448,18+q*(95+j*20),6+q*(38+j*8),hues[j],2.8);g.restore();}}
   splash(768,heavy?444:379,t,hit,fast?.56:heavy?1.24:.79);
   if(m==='split')sweep(764,379,t,hit+.14,.74);
  });
 }else if(spec.kind==='guard'){
  k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;x-=12*P(t,1.1,1.18,1.24,1.51);
  fx.push(()=>{shield(x+99,382,P(t,.37,.62,1.72,2.02)*.86);splash(450,403,t,1.12,.44);});
 }else if(spec.kind==='hit'){
  const h=.88,u=P(t,h,h+.11,h+.20,h+.56);x-=39*u;y-=6*u;
  if(t>=h&&t<h+.32)k=8;else if(t>=h+.32&&t<h+.55)k=6;
 }else if(spec.kind==='heal'){
  k=t>=.42&&t<1.75?9:idle(t);fx.push(()=>recover(x,390,t,P(t,.30,.62,1.55,1.98)));
 }else if(spec.kind==='win'){
  y-=8*P(t,.45,.88,1.09,1.65);k=t<.34?idle(t):t<.79?18:t<1.65?10:9;
  fx.push(()=>recover(x,390,t,P(t,.38,.70,1.70,2.5)));
 }else if(spec.kind==='lose'){
  const h=.68;if(t>=h&&t<.98){k=8;x-=24*P(t,h,h+.12,.91,1.04)}
  else if(t>=.98&&t<1.59)k=t<1.28?6:17;
  else if(t>=1.59){k=11;y=378+8*R(t,1.59,2.45)}
 }
 return {k,x,y,width:[324,255,296,402,333,344,337,316,332,321,306,332,289,334,290,354,404,303,304][k],rightInset:[162,119,151,176,132,138,166,157,163,160,153,164,142,144,143,147,139,153,148][k],hit,ghost,fx,under};
});
