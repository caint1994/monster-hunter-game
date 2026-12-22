// Solmystra • 18 new still poses plus the exact neutral game portrait.
// Gold/violet solar effects use the shared renderer; no gameplay or save changes.
window.ScanbornStills?.register('Solmystra',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Solar Sweep","kind":"sweep","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Sunbeam Nova","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Solar Echo","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Solar Flare","kind":"protect","duration":3.35,"mode":"solar","contact":1.43},
 {"name":"Solar Renewal","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Solar Thread","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Solar Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[365,442],[295,442],[300,442],[383,442],[376,442],[356,442],[303,442],[287,442],[357,442],[341,442],[359,442],[292,442],[277,442],[355,442],[321,442],[442,381],[442,382],[340,442],[345,442]],function frame(spec,t,g,draw){
const {C,E,R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
const hues=['#ff962e','#f8b735','#ffe075','#fff2bd','#ffffff','#c780ef','#8955dc'];
const idle=t=>t%1.7<1.10?0:t%1.7<1.37?17:2;
let k=idle(t),x=300,y=378-4*Math.sin(t*TAU/1.7),hit=99,ghost=0,fx=[],under=[];
function solarMotes(x,y,t,a,size=1){
 if(a<=0)return;
 g.save();g.globalCompositeOperation='screen';glow(x,y,95*size,'#ffd26977');
 for(let j=0;j<26;j++){
  const u=(t*.83+rand(j+29))%1, ang=j*TAU/26+t*.7,r=(18+u*116)*size;
  const X=x+Math.cos(ang)*r,Y=y+Math.sin(ang)*r*.73;
  const s=(3+rand(j+19)*8)*size;g.globalAlpha=a*Math.sin(u*Math.PI);
  g.save();g.translate(X,Y);g.rotate(ang);
  path('M0 '+(-s)+' L'+(s*.65)+' 0 L0 '+s+' L'+(-s*.65)+' 0Z',hues[j%7],'#fff',1.2);g.restore();
 }
 g.restore();
}
function rays(x,y,X,Y,t,a,size=1){
 if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;
 const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy)||1;g.translate(x,y);g.rotate(Math.atan2(dy,dx));
 for(let j=0;j<7;j++){
  const w=(j-3)*5*size;path('M0 0 Q'+len*.54+' '+w+' '+len+' '+(w*.52)+' Q'+len*.5+' '+(w+3*size)+' 0 0Z',hues[j],null);
  line(0,0,len,w*.52,hues[j],2.5*size);
 }
 line(0,0,len,0,'#ffffff',2.8*size);glow(len,0,35*size,'#fff4b5bb');g.restore();
}
function burst(x,y,t,h,size=1){
 const u=(t-h)/.58;if(u<0||u>1)return;
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=(1-u);
 glow(x,y,110*size,'#ffd66f99');
 for(let j=0;j<7;j++){ring(x,y,(17+u*(105+j*7))*size,(10+u*(70+j*4))*size,hues[j],(3-2*u)*size)}
 g.restore();solarMotes(x,y,t,1-u,size);
}
function sweep(x,y,t,h,size=1){
 const u=(t-h+.10)/.48;if(u<0||u>1)return;g.save();g.translate(x,y);g.rotate(-.38+.55*u);
 g.globalAlpha=Math.sin(Math.PI*u);for(let j=0;j<7;j++){let a=(j-3)*10;path('M-100 '+(a-90)+' Q50 '+(a-20)+' 85 '+(a+70)+' Q10 '+(a-25)+' -100 '+(a-90)+'Z',hues[j],'#fff',1.5*size)}
 g.restore();
}
function healing(t,x,y,a){
 if(a<=0)return;g.save();for(let j=0;j<24;j++){let u=(t*.64+rand(j))%1;g.globalAlpha=a*Math.sin(Math.PI*u);let X=x+(rand(j+33)-.5)*210,Y=y+120-u*230;ellipse(X,Y,3+rand(j+1)*4,3+rand(j+1)*4,j%2?'#6effc7':'#fff5b5');}g.restore();
}
if(spec.kind==='ranged'){
 const m=spec.mode,a=m==='pulse'?.39:.67;hit=spec.contact;
 const u=R(t,a,hit),f=P(t,a-.06,a+.11,hit,hit+.22);
 k=t<.2?0:t<a?12:t<hit+.17?13:t<hit+.39?6:18;
 fx.push(()=>{let X=lerp(425,773,u),Y=lerp(331,370,u);rays(432,335,X,Y,t,f,m==='resonance'?1.5:1);solarMotes(X,Y,t,f,m==='resonance'?1.15:.70);burst(768,374,t,hit,m==='resonance'?1.2:.8);});
 if(m==='resonance')fx.push(()=>healing(t,x,y,P(t,1.65,1.91,2.49,2.92)));
 if(m==='ripple')fx.push(()=>{g.save();g.globalAlpha=f;for(let j=0;j<4;j++){let z=(t+j*.2)%1;ring(lerp(425,773,u)-j*18,370,18+33*z,28+46*z,hues[j],3)}g.restore()});
}
else if(spec.kind==='protect'){
 hit=spec.contact;k=t<.3?0:t<.85?12:t<1.65?13:t<2.94?9:0;
 under.push(()=>solarMotes(x,345,t,P(t,.21,.68,1.06,1.48),1.03));
 fx.push(()=>{rays(430,300,lerp(455,773,R(t,.91,hit)),367,t,P(t,.86,1.17,1.43,1.68),1.4);burst(765,380,t,hit,1.12);healing(t,x,y,P(t,2.05,2.2,2.78,3.24))});
}
else if(spec.kind==='howl'){
 hit=spec.contact;k=t<.23?0:t<.92?12:t<1.18?14:t<2.16?13:t<2.52?6:t<3.53?9:0;
 under.push(()=>solarMotes(x,315,t,P(t,.24,.68,1.35,1.89),1.25));
 fx.push(()=>{
  const u=R(t,1.12,hit),a=P(t,1.05,1.38,2.05,2.53),X=lerp(430,774,u);
  if(a>0){
   g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;
   for(let j=0;j<7;j++){
    const h=Math.sin(t*7+j*.89),q=Math.cos(t*5+j*.8);
    path('M428 '+(321+j*9)+' Q'+(493+q*75)+' '+(335+h*125)+' '+X+' '+(367+h*30),null,hues[j],j===3?4:2.6);
   }
   g.restore()
  }
  // A spiral of gold ribbons tightens around the opposing monster at contact.
  const wrap=P(t,1.48,1.80,2.22,2.68);
  if(wrap>0){
   g.save();g.globalAlpha=wrap;g.translate(770,367);
   for(let j=0;j<7;j++){g.rotate(.27);ring(0,0,76+j*3,32+j*7,hues[j],2.5)}
   g.restore();
  }
  burst(770,374,t,hit,1.23);
  const v=R(t,2.17,2.91),fade=P(t,2.15,2.32,2.72,3.05);
  for(let j=0;j<6;j++)solarMotes(lerp(770,400,v),350+Math.sin(t*6+j*.9)*34,t+j*.12,fade*.54,.38);
  solarMotes(x,331,t,P(t,2.60,2.83,3.20,3.55),.9)
 });
}
else if(spec.kind==='melee'||spec.kind==='sweep'){
 const m=spec.mode,fast=['dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',a=fast?.27:heavy?.5:.43;
 hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.97)),z=(t-a)/(hit-a);
 x+=314*(u-v)-22*P(t,.1,a-.02,a,a+.17);y-=Math.sin(u*Math.PI)*(heavy?70:arc?30:25)+Math.sin(v*Math.PI)*18;
 const contact=heavy?15:arc||m==='dash'||m==='slash'?5:m==='breaker'||m==='split'?16:4;
 k=t<.12?0:t<a?1:t<hit?(heavy?(z<.19?14:z<.8?2:15):z<.31?18:2):t<hit+.23?contact:v<.3?18:v<.72?3:v<.97?17:idle(t);
 ghost=P(t,a,a+.09,hit-.12,hit)*(m==='dash'?1:.28);
 fx.push(()=>{if(arc||m==='dash'||m==='slash')sweep(765,371,t,hit,1);burst(768,heavy?445:370,t,hit,fast?.57:.86);if(heavy)solarMotes(725,440,t,P(t,hit-.08,hit+.12,hit+.31,hit+.79),1.05)});
}
else if(spec.kind==='guard'){
 k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;
 x-=12*P(t,1.12,1.18,1.22,1.54);
 fx.push(()=>{const a=P(t,.39,.6,1.75,2.01);if(a>0){g.save();g.translate(x+116,387);g.globalAlpha=a;path('M-90 -80 Q0 -112 50 -76 L50 32 Q28 81 0 105 Q-52 79 -90 32Z','#ffd96e35','#fff3c8',4);for(let j=0;j<7;j++)ring(0,0,50+j*5,66+j*4,hues[j],1.6);g.restore()}burst(457,398,t,1.12,.55)});
}
else if(spec.kind==='hit'){
 const h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;
 if(t>=h&&t<h+.35)k=8;else if(t>=h+.35&&t<h+.55)k=6;
}
else if(spec.kind==='heal'){
 k=t>=.42&&t<1.75?9:idle(t);fx.push(()=>healing(t,x,y,P(t,.30,.62,1.55,1.98)));
}
else if(spec.kind==='win'){
 y-=6*P(t,.39,.88,1.1,1.65);k=t<.34?idle(t):t<.79?18:t<1.93?10:9;
 fx.push(()=>solarMotes(x,345,t,P(t,.38,.70,1.7,2.5),1));
}
else if(spec.kind==='lose'){
 const h=.68;
 if(t>=h&&t<.98){k=8;x-=24*P(t,h,h+.12,.91,1.04)}
 else if(t>=.98&&t<1.63)k=t<1.29?6:17;
 else if(t>=1.63){k=11;y=378+22*R(t,1.63,2.45)}
}
return {k,x,y,width:[265,222,216,284,286,270,230,218,264,261,277,221,212,271,253,354,356,256,261][k],rightInset:[117,121,100,158,118,117,112,99,123,109,125,124,106,119,116,215,210,120,127][k],hit,ghost,fx,under};
});
