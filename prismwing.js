// Prismwing • approved pose artwork, preview-relative positions, shared live battle timing.
window.ScanbornStills?.register('Prismwing',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Prism Wing","kind":"melee","duration":2.4,"mode":"slash","contact":1.09},
 {"name":"Rainbow Ray","kind":"ranged","duration":2.6,"mode":"fire","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"arc","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Prism Disruption","kind":"ranged","duration":2.35,"mode":"pulse","contact":0.86},
 {"name":"Solar Flare","kind":"protect","duration":3.35,"mode":"solar","contact":1.43},
 {"name":"Prismatic Flare","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Mirage Cascade","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Wing Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","stride","punch","slash","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","kick","landing","ready"],[[437,442],[438,345],[442,287],[406,399],[442,351],[442,295],[442,376],[442,304],[442,433],[422,425],[442,442],[438,345],[427,442],[437,442],[442,287],[442,295],[442,295],[442,432],[442,442]],function frame(spec,t,g,draw){
const {C,E,R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
const hues=['#ff569c','#ff974e','#ffe85b','#5cffb2','#50ddff','#7389ff','#d866ff'];
const idle=t=>t%1.7<1.16||t%1.7>1.42?0:18;
let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
function prism(x,y,t,a,size=1){
 if(a<=0)return;
 g.save();g.globalCompositeOperation='screen';glow(x,y,95*size,'#eacaff88');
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
 line(0,0,len,0,'#ffffff',2.8*size);glow(len,0,35*size,'#e8e9ffbb');g.restore();
}
function burst(x,y,t,h,size=1){
 const u=(t-h)/.58;if(u<0||u>1)return;
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=(1-u);
 glow(x,y,110*size,'#f0ccffaa');
 for(let j=0;j<7;j++){ring(x,y,(17+u*(105+j*7))*size,(10+u*(70+j*4))*size,hues[j],(3-2*u)*size)}
 g.restore();prism(x,y,t,1-u,size);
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
 fx.push(()=>{let X=lerp(425,773,u),Y=lerp(331,370,u);rays(432,335,X,Y,t,f,m==='resonance'?1.5:1);prism(X,Y,t,f,m==='resonance'?1.15:.70);burst(768,374,t,hit,m==='resonance'?1.2:.8);});
 if(m==='ripple')fx.push(()=>{g.save();g.globalAlpha=f;for(let j=0;j<4;j++){let z=(t+j*.2)%1;ring(lerp(425,773,u)-j*18,370,18+33*z,28+46*z,hues[j],3)}g.restore()});
}
else if(spec.kind==='protect'){
 hit=spec.contact;k=t<.3?0:t<.85?12:t<1.65?13:t<2.94?9:0;
 under.push(()=>prism(x,345,t,P(t,.21,.68,1.06,1.48),1.03));
 fx.push(()=>{rays(430,300,lerp(455,773,R(t,.91,hit)),367,t,P(t,.86,1.17,1.43,1.68),1.4);burst(765,380,t,hit,1.12);healing(t,x,y,P(t,2.05,2.2,2.78,3.24))});
}
else if(spec.kind==='howl'){
 hit=spec.contact;k=t<.23?0:t<.92?12:t<1.18?14:t<2.06?13:t<2.46?17:t<3.53?9:0;
 under.push(()=>prism(x,343,t,P(t,.24,.68,1.35,1.89),1.4));
 fx.push(()=>{const u=R(t,1.18,hit),a=P(t,1.1,1.43,hit,2.22);
 rays(427,270,lerp(444,788,u),367,t,a,1.65);
 for(let j=0;j<7;j++){const f=P(t,1.41+j*.07,1.72+j*.07,2.1+j*.07,2.36+j*.07);prism(774+Math.cos(j*TAU/7)*62,367+Math.sin(j*TAU/7)*68,t,f,.72)}
 burst(770,374,t,hit,1.35);prism(x,371,t,P(t,2.3,2.55,3.25,3.55),1.2);});
}
else if(spec.kind==='melee'||spec.kind==='sweep'){
 const m=spec.mode,fast=['dash','tap','quick'].includes(m),heavy=['slam','crash'].includes(m),arc=m==='arc',a=fast?.27:heavy?.5:.43;
 hit=spec.contact;const u=R(t,a,hit),v=R(t,hit+.21,hit+(fast?.66:.97)),z=(t-a)/(hit-a);
 x+=314*(u-v)-22*P(t,.1,a-.02,a,a+.17);y-=Math.sin(u*Math.PI)*(heavy?70:arc?46:25)+Math.sin(v*Math.PI)*18;
 const contact=heavy?15:arc||m==='dash'||m==='slash'?5:m==='breaker'||m==='split'?16:4;
 k=t<.12?0:t<a?1:t<hit?(heavy?(z<.19?14:z<.8?2:15):z<.31?18:2):t<hit+.23?contact:v<.3?18:v<.72?3:v<.97?17:idle(t);
 ghost=P(t,a,a+.09,hit-.12,hit)*(m==='dash'?1:.28);
 fx.push(()=>{if(arc||m==='dash'||m==='slash')sweep(765,371,t,hit,1);burst(768,heavy?445:370,t,hit,fast?.57:.86);if(heavy)prism(725,440,t,P(t,hit-.08,hit+.12,hit+.31,hit+.79),1.05)});
}
else if(spec.kind==='guard'){
 k=t<.35||t>2.04?0:t<.68||t>1.73?6:7;
 x-=12*P(t,1.12,1.18,1.22,1.54);
 fx.push(()=>{const a=P(t,.39,.6,1.75,2.01);if(a>0){g.save();g.translate(x+116,387);g.globalAlpha=a;path('M-90 -80 Q0 -112 50 -76 L50 32 Q28 81 0 105 Q-52 79 -90 32Z','#badcff38','#efdcff',4);for(let j=0;j<7;j++)ring(0,0,50+j*5,66+j*4,hues[j],1.6);g.restore()}burst(457,398,t,1.12,.55)});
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
 fx.push(()=>prism(x,345,t,P(t,.38,.70,1.7,2.5),1));
}
else if(spec.kind==='lose'){
 const h=.68;
 if(t>=h&&t<.98){k=8;x-=24*P(t,h,h+.12,.91,1.04)}
 else if(t>=.98&&t<1.63)k=t<1.29?6:17;
 else if(t>=1.63)k=11;
}
return {k,x,y,width:[276,320,383,282,334,389,338,359,299,299,305,320,279,276,383,389,389,279,311][k],hit,ghost,fx,under};
});
