
// ── krakenor-pose.js ──
'use strict';
// Original krakenor.js, Git blob 5c52a8e76935250a65fd9bc317e4f9aec22b2a18.
// registerLavabastion installs the shared roster pose renderer first.
function registerKrakenor(){
// Krakenor: original alert portrait and nine anatomy-checked animation poses.
// Cosmetic effects only; no rule, health, inventory or save changes.
window.ScanbornStills?.register('Krakenor',[
 {"name":"Idle","kind":"idle","duration":1.85},
 {"name":"Abyssal Grapple","kind":"melee","duration":2.4,"mode":"impact","contact":1.09},
 {"name":"Ocean Crush","kind":"ranged","duration":2.6,"mode":"brine","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"shear","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"breaker","contact":1.09},
 {"name":"Trench Disruption","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86,"aliases":["Pulse Rush"],"tactical":"drain"},
 {"name":"Ocean Aegis","kind":"heal","mode":"aegis","duration":2.4,"self":true,"guard":true},
 {"name":"Abyssal Resonance","kind":"ranged","duration":3,"mode":"resonance","contact":1.54,"aliases":["Resonance Burst"]},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Abyssal Undertow","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","run","lunge","focus","shield","recoil","proud","rest","charge"],[[442,437],[300,232],[373,333],[393,325],[360,321],[288,247],[352,317],[366,357],[327,244],[350,339]],window.ScanbornRosterStills.make({"theme":"ink","signature":"undertow","stride":268,"flight":1},[313,283,340,340,340,272,332,318,309,320],[157,142,170,170,170,136,166,159,155,160]));

}
;

// ── solmystra-pose.js ──
'use strict';
// Scanborn solmystra.js blob 73b612be0e419526fb0139fe3bd97b03edcf46b2
// Pose sheet assets/stills/solmystra.webp blob 902b4513493e5899ad916deb7de797cae670c237
function registerSolmystra(){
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

}
;

// ── lavabastion-pose.js ──
'use strict';
// Original roster-still-frames.js, blob 0fed3c0e8e811261f8eca5a74f0408fb06f2511c.
// Original lavabastion.js, blob 1e5b392a91870f98d286f1e9b3b68c0f3d3a5cb0.
// Local registration occurs after the shared renderer is mounted.
function registerLavabastion(){
// Compact still-pose player for the final 14 Scanborn species.
// Pure presentation: every sample stamps one intact full-body sprite. Effects never
// alter gameplay or duplicate body parts. The shared battle renderer owns the clock.
(() => {
'use strict';
const palette={
 fire:['#fff4b8','#ffcd4d','#ff6a25','#c9281a','#541c22'],
 lava:['#fff1aa','#ffb337','#ff5a23','#b92c27','#30202a'],
 stone:['#fff1cd','#e7bf79','#ad7e45','#76563b','#423744'],
 crystal:['#fff0ff','#e3a4ff','#b45af6','#7041ae','#332443'],
 reef:['#e4ffff','#72e9ff','#2e9fdd','#6f9ab2','#193b63'],
 foam:['#efffff','#a0fff0','#2dcbeb','#338cca','#144675'],
 pearl:['#fffdf2','#f9b9f0','#b4e9ff','#8d8ee3','#486caa'],
 gold:['#fffce0','#ffe589','#f9b93b','#d4f3ff','#5784b7'],
 ink:['#f1ffdf','#77f6cb','#24bda9','#dc41a0','#285469'],
 root:['#ffefb2','#c8f47e','#72b53b','#98603b','#493724'],
 thunder:['#fffdd6','#fff05f','#f9b72c','#5cddff','#2d63c3']
};
function make(cfg,widths,insets){
 return function frame(spec,t,g,d){
  const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=d;
  const c=palette[cfg.theme],pale=c[0],light=c[1],mid=c[2],deep=c[3],dark=c[4];
  const {mode:m,kind}=spec,flight=cfg.flight||0;
  const idle=t=>t%1.85<1.55?0:4;
  let k=idle(t),x=300,y=378-(flight?4.5:1.2)*Math.sin(t*TAU/1.85),hit=99,fx=[],under=[];
  const aura=(X,Y,r,a)=>{if(a>0){g.save();g.globalAlpha*=a;glow(X,Y,r,mid+'aa');g.restore();}};
  function particle(X,Y,r,angle,a,theme=cfg.theme){
   if(r<=0||a<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(r,r);g.globalAlpha*=a;
   if(theme==='fire'||theme==='lava'){
    path('M0 -1 Q.8 -.01 .65 .5 Q.37 1 -.13 .8 Q-.9 .64 -.64 .04 Q-.3 -.3 0 -1Z',mid,deep,.10);
    path('M0 -.54 Q.48 .20 .18 .56 Q-.35 .68 -.33 .24Z',light);
   }else if(theme==='stone'||theme==='crystal'){
    path('M-.85 -.15 L-.42 -.89 L.43 -.85 L.96 -.15 L.54 .76 L-.63 .81Z',mid,dark,.12);
    path('M-.42 -.89 L.43 -.85 L.32 -.05 L-.48 .20 L-.85 -.15Z',light);
    path('M.32 -.05 L.96 -.15 L.54 .76 L-.63 .81 L-.48 .20Z',deep);
   }else if(theme==='root'){
    path('M-1 0 Q-.4 -1.25 .98 -.13 Q.4 1.03 -1 0Z',mid,deep,.09);
    path('M-.86 0 Q.05 -.18 .75 -.13',null,pale,.085);
   }else if(theme==='thunder'){
    path('M.1 -1 L-.8 .19 L-.12 .19 L-.27 1 L.90 -.32 L.17 -.32Z',light,pale,.10);
   }else if(theme==='pearl'||theme==='gold'){
    path('M0 -1 L.32 -.32 L1 0 L.32 .32 L0 1 L-.32 .32 L-1 0 L-.32 -.32Z',light,pale,.09);
   }else{
    ellipse(0,0,.88,.82,mid+'59');ring(0,0,.91,.88,pale,.11);
    ellipse(-.31,-.35,.24,.14,pale);
   }g.restore();
  }
  function impact(X,Y,when,power=1){
   const u=(t-when)/.65;if(u<0||u>=1)return;
   g.save();g.translate(X,Y);g.scale(power,power);g.globalAlpha*=1-u;
   glow(0,0,86+55*u,mid+'a0');ring(0,0,17+105*u,12+73*u,light,3.2);
   for(let j=0;j<13;j++){let a=j*TAU/13+rand(j),r=15+(65+61*rand(j+12))*u;
    particle(r*Math.cos(a),r*Math.sin(a)*.75,4+9*rand(j+23)*(1-u*.7),a,1);}
   g.restore();
  }
  function blade(X,Y,a,twist=.2,size=1){
   if(a<=0)return;g.save();g.translate(X,Y);g.rotate(twist);g.scale(size,size);g.globalAlpha*=a;
   path('M-95 -36 Q-12 -97 97 30 Q10 -24 -95 -36Z',mid+'d9',pale,3);
   path('M-69 -32 Q-4 -67 65 11 Q-3 -36 -69 -32Z',light+'c9');
   g.restore();
  }
  function charge(X,Y,a,r=67){
   if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha*=a;
   glow(0,0,r*1.65,mid+'88');ring(0,0,r,r*.75,light,2.3);
   for(let j=0;j<9;j++){let th=j*TAU/9+t*2.3;particle(Math.cos(th)*r,Math.sin(th)*r*.7,5+j%4,th,a);}
   g.restore();
  }
  function bolt(X,Y,a,rad=34,style=cfg.theme){
   if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha*=a;
   glow(0,0,rad*2,mid+'a5');ellipse(0,0,rad*.82,rad*.65,mid+'bf');ring(0,0,rad,rad*.8,pale,2.5);
   if(style==='thunder'){for(let j=0;j<3;j++){let u=j*TAU/3+t;path('M-30 0 L-14 -15 L2 5 L18 -14 L33 0',null,light,3);particle(Math.cos(u)*rad,Math.sin(u)*rad,9,u,1);}}
   else {for(let j=0;j<6;j++){let th=j*TAU/6+t*2;particle(rad*.7*Math.cos(th),rad*.4*Math.sin(th),5+j%3,th,1);}}
   g.restore();
  }
  function spike(X,Y,h,a,j=0){
   if(a<=0||h<1)return;g.save();g.translate(X,Y);g.globalAlpha*=a;
   if(cfg.theme==='root'){
    g.scale(h/100,h/100);path('M-18 0 Q-25 -48 -7 -94 Q5 -105 10 -83 L5 -57 L30 -74 Q45 -78 35 -61 L14 -42 L24 -8 L21 0Z',deep,dark,3);
    path('M-12 -7 Q-17 -55 1 -87 Q-8 -41 6 -5Z',light);
    particle(0,-70,16,.3,1,'root');
   } else if(cfg.theme==='lava'||cfg.theme==='fire'){
    path('M-29 0 L-14 '+(-h*.58)+' L-6 '+(-h*.86)+' L10 '+(-h)+' L22 '+(-h*.46)+' L32 0Z',dark,deep,2.4);
    path('M-3 0 L-2 '+(-h*.45)+' L11 '+(-h*.6)+' L6 '+(-h*.88)+' L15 '+(-h*.7)+' L3 '+(-h*.25)+' L9 0Z',light,mid,1.5);
   }else{
    path('M-26 0 L-19 '+(-h*.72)+' L-6 '+(-h)+' L19 '+(-h*.83)+' L26 0Z',mid,dark,2.5);
    path('M-19 '+(-h*.72)+' L-6 '+(-h)+' L1 0 L-26 0Z',light);
    path('M19 '+(-h*.83)+' L26 0 L1 0 L-6 '+(-h)+'Z',deep);
    if(cfg.theme==='reef'||cfg.theme==='foam')ring(0,-h*.5,13,23,pale,2);
   }g.restore();
  }
  function wall(X,Y,a,big=false){
   if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha*=a;
   glow(0,-22,140,mid+'60');
   path('M-5 -127 Q112 -111 145 -14 Q144 54 67 110 Q98 35 91 -18 Q72 -86 -5 -127Z',mid+'45',pale,3.3);
   if(['lava','stone','crystal','root'].includes(cfg.theme)){
    for(let j=0;j<5;j++){let o=j-2;spike(74+o*28,107+Math.abs(o)*4,(big?101:69)-Math.abs(o)*7,.91,j);}
   }else for(let j=0;j<10;j++){let th=j*TAU/10+t*1.4;particle(72+35*Math.cos(th),-5+106*Math.sin(th),7+j%4,th,.85);}
   g.restore();
  }
  function renew(X,Y,a,big=false){
   if(a<=0)return;g.save();g.globalAlpha*=a;
   glow(X,Y,115,light+'70');ring(X,Y+112,90,19,pale,2.2);
   for(let j=0;j<17;j++){let u=(t*.66+rand(j+40))%1,th=j*TAU/17+t*.55;particle(X+Math.cos(th)*(48+j%4*16),Y+101-u*185,4+7*Math.sin(Math.PI*u),th,Math.sin(Math.PI*u),'gold');}
   if(big)ring(X,Y+55,121,87,light,3);
   g.restore();
  }
  function trail(X,Y,a){
   if(a<=0)return;g.save();g.globalAlpha*=a;for(let j=0;j<8;j++){let yy=Y-68+rand(j)*134,xx=X-70-90*rand(j+20);line(xx,yy,xx-35-90*rand(j+49),yy,light,1.6+j%3);}g.restore();
  }
  function wave(X,Y,a,size=1){
   if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha*=a;
   path('M-100 17 Q-65 -68 -8 -25 Q39 -8 86 -55 Q73 5 36 29 Q-4 43 -56 26 Q-88 16 -100 17Z',mid+'a8',pale,3);
   for(let j=0;j<10;j++)particle(-92+j*19,17+25*Math.sin(t*3+j),5+j%3,t+j,1);
   g.restore();
  }
  function lightning(X,Y,a){
   if(a<=0)return;g.save();g.globalAlpha*=a;
   let d='M425 345';for(let j=1;j<=6;j++)d+=' L'+lerp(425,X,j/6)+' '+(lerp(345,Y,j/6)+(j===6?0:(rand(j+Math.floor(t*12))-.5)*64));
   path(d,null,mid+'aa',12);path(d,null,pale,3);g.restore();
  }
  function sig(){
   const a=P(t,.72,1.14,hit+.16,hit+.69),u=R(t,.68,hit);
   switch(cfg.signature){
    case 'roar':
      for(let j=0;j<4;j++){let X=lerp(410,767,Math.max(0,u-j*.075));wave(X,394-j*11,a,.74+j*.09);}
      impact(765,399,hit,1.45);break;
    case 'wall':
      wall(x+10,380,P(t,.47,.85,hit+.48,hit+1.0),true);
      for(let j=0;j<4;j++){let z=R(t,.79+j*.12,hit-.12+j*.045),a=z*(1-R(t,hit+.25,hit+.84));spike(475+j*96,506,120*z,a,j);}
      impact(765,400,hit,1.30);break;
    case 'fault':
      for(let j=0;j<7;j++){let z=R(t,.63+j*.13,hit-.38+j*.06),a=z*(1-R(t,hit+.35,hit+.92));spike(425+j*57,510,(50+j*14)*z,a,j);}
      impact(765,407,hit,1.55);break;
    case 'barrage':
      for(let j=0;j<7;j++){let v=R(t,.72+j*.07,hit-.1+j*.02),ang=j*TAU/7+t*2,X=lerp(390+65*Math.cos(ang),767,v),Y=lerp(340+70*Math.sin(ang),399,v);particle(X,Y,14+j%3*5,ang,a,'crystal');}
      impact(765,400,hit,1.35);break;
    case 'wheel':
      g.save();g.translate(lerp(416,765,u),424);g.rotate(t*6.5);for(let j=0;j<7;j++){let th=j*TAU/7;particle(32*Math.cos(th),32*Math.sin(th),24,th,a,'stone');}g.restore();impact(765,409,hit,1.45);break;
    case 'monolith':
      wall(x+8,380,P(t,.4,.9,hit+.30,hit+.96),true);
      for(let j=0;j<5;j++){let z=R(t,.82+j*.10,hit-.22+j*.04);spike(490+j*64,510,(70+j*26)*z,z*(1-R(t,hit+.35,hit+.95)),j);}
      impact(765,399,hit,1.45);break;
    case 'saw':
      for(let j=0;j<4;j++)blade(lerp(445,767,u)-j*32,386+j*6,a,-.55+j*.33,.97);
      impact(765,394,hit,1.45);trail(x,380,a);break;
    case 'foam':
      wall(x+5,382,P(t,.38,.85,hit+.55,hit+1.1),true);
      for(let j=0;j<6;j++)bolt(lerp(430,765,Math.max(0,u-j*.062)),385+(j-2.5)*20,a,19+j%2*8);
      impact(765,390,hit,1.28);break;
    case 'moon':
      for(let j=0;j<3;j++){let X=lerp(413,770,Math.max(0,u-j*.12));g.save();g.globalAlpha*=a;ring(X,390,25+j*19,85,light,4);glow(X,390,72,mid+'79');g.restore();}
      impact(765,394,hit,1.24);renew(x,375,P(t,hit,hit+.3,hit+.75,3.5));break;
    case 'beacon':
      g.save();g.globalAlpha*=a;path('M420 345 Q570 315 765 375 L765 418 Q560 370 420 364Z',mid+'85',pale,2.8);g.restore();
      for(let j=0;j<8;j++)particle(lerp(430,770,Math.max(0,u-j*.07)),382+Math.sin(t*3+j)*42,8,t+j,a,'gold');
      impact(765,398,hit,1.4);break;
    case 'ash':
      for(let j=0;j<5;j++)wave(lerp(430,765,Math.max(0,u-j*.07)),390+j*9,a,1.04);
      for(let j=0;j<4;j++){let z=R(t,.85+j*.16,hit+.02),a=z*(1-R(t,hit+.28,hit+.98));spike(521+j*82,510,130*z,a,j);}
      impact(765,402,hit,1.65);renew(x,370,P(t,hit,hit+.42,hit+.87,3.6));break;
    case 'undertow':
      for(let j=0;j<5;j++){let th=t*4+j*TAU/5;wave(lerp(480,765,u)+48*Math.cos(th),397+28*Math.sin(th),a,.91);}
      impact(765,399,hit,1.6);break;
    case 'sanctuary':
      for(let j=0;j<6;j++){let z=R(t,.60+j*.095,hit-.28+j*.05);spike(442+j*65,509,(60+j*14)*z,z*(1-R(t,hit+.34,hit+1.0)),j);}
      renew(x,371,P(t,.45,.91,2.55,3.53),true);impact(765,401,hit,1.3);break;
    case 'storm':
      trail(x,373,a);lightning(766,395,a);for(let j=0;j<6;j++)particle(lerp(450,768,u)-j*24,374+j*10,11,j+t,a,'thunder');impact(765,394,hit,1.6);break;
   }
  }
  if(kind==='idle'){
   if(['foam','reef','pearl','gold','ink','crystal','lava','fire','root'].includes(cfg.theme)){
    fx.push(()=>{for(let j=0;j<4;j++){let u=(t*.72+j*.25)%1;particle(x+(j-1.5)*39,390-u*69,2.5+u*3,j*.7+t,Math.sin(Math.PI*u)*.46);}});
   }
  }else if(kind==='melee'||kind==='sweep'){
   hit=spec.contact;
   const heavy=/slam|crash|breaker|fortress|fault|solar|coral/.test(m),quick=/quick|dash|tap/.test(m),guarding=/bulwark|rampart|bastion|barrier|guard/.test(m),
      start=quick?.16:.31,u=R(t,start,hit),v=R(t,hit+.2,spec.duration-.18);
   x+=(guarding?220:(cfg.stride||290)+(heavy?15:0))*(u-v);y-=(flight?34:heavy?19:8)*Math.sin(Math.PI*u)+6*Math.sin(Math.PI*v);
   k=t<.12?0:t<start?1:t<hit-.20?2:t<hit+.17?3:t<hit+.41?1:v<.70?2:4;
   if(guarding&&t>=hit+.17&&t<hit+.62)k=5;
   fx.push(()=>{const a=P(t,hit-.10,hit+.06,hit+.17,hit+.52);
    if(guarding)wall(x+10,382,P(t,hit-.16,hit+.12,hit+.55,hit+.88),true);
    if(heavy&&['lava','stone','root','crystal','fire'].includes(cfg.theme))for(let j=0;j<3;j++)spike(730+j*34,505,(80+j%2*24)*a,a,j);
    else if(cfg.theme==='thunder')lightning(765,398,a);
    else blade(764,397,a,-.67+R(t,hit-.11,hit+.43)*1.3,heavy?1.17:.88);
    if(quick||flight)trail(x,370,P(t,start,start+.16,hit+.02,hit+.24));
    impact(765,399,hit,heavy?1.32:.85);
   });
  }else if(kind==='ranged'){
   hit=spec.contact;const start=m==='rush'?.22:.43,u=R(t,start,hit),a=P(t,start-.12,start+.15,hit+.05,hit+.27);
   k=t<.13?0:t<start?9:t<hit+.2?3:t<hit+.43?4:0;
   under.push(()=>charge(x-8,345,P(t,.13,.31,start,hit),60));
   fx.push(()=>{
    if(cfg.theme==='thunder')lightning(lerp(430,765,u),399,a);
    else if(['foam','reef','ink'].includes(cfg.theme)&&/wave|resonance/.test(m))wave(lerp(430,767,u),394,a,1.12);
    else if(['stone','crystal','root'].includes(cfg.theme)){
     for(let j=0;j<4;j++){let v=Math.max(0,u-j*.09);particle(lerp(435,765,v),lerp(350,399,v)+j*17,12+j%3*4,t*2+j,a);}
    }else bolt(lerp(435,767,u),lerp(353,398,u),a,m==='resonance'?49:31);
    impact(765,399,hit,m==='resonance'?1.35:.85);
    if(spec.tactical==='mend')renew(x,369,P(t,hit-.08,hit+.20,hit+.58,hit+.98));
    if(spec.tactical==='drain')bolt(lerp(765,445,R(t,hit,hit+.52)),380,P(t,hit,hit+.12,hit+.34,hit+.65),18);
    if(spec.tactical==='defence')wall(x+5,381,P(t,hit-.12,hit+.17,hit+.70,hit+1.1),true);
   });
  }else if(kind==='signature'){
   hit=spec.contact;const rush=['saw','storm','wheel','roar','fault'].includes(cfg.signature),u=R(t,.80,hit),v=R(t,hit+.24,spec.duration-.29);
   x+=(rush?(cfg.stride||290):27)*(u-v);y-=(rush&&flight?35:12)*Math.sin(Math.PI*u);
   k=t<.21?0:t<.61?4:t<.91?9:t<hit-.20?(rush?2:9):t<hit+.21?3:t<2.57?5:t<3.20?2:0;
   under.push(()=>charge(x,347,P(t,.25,.60,hit-.12,hit+.33),84));fx.push(sig);
  }else if(kind==='guard'){
   k=t<.22||t>2.15?0:5;x-=9*P(t,.95,1.1,1.26,1.49);fx.push(()=>{wall(x+4,381,P(t,.22,.52,1.80,2.12));impact(x+128,405,1.14,.44);});
  }else if(kind==='hit'){
   const a=P(t,.88,.97,1.10,1.49);x-=37*a;y-=8*a;k=t>=.88&&t<1.19?6:t>=1.19&&t<1.49?1:idle(t);
  }else if(kind==='heal'){
   k=t<.23?0:t<.66?4:t<1.56?9:t<1.88?7:idle(t);fx.push(()=>{renew(x,371,P(t,.14,.49,1.61,2.03),!!spec.self);if(spec.guard)wall(x+4,382,P(t,.30,.57,1.61,2.06),true)});
  }else if(kind==='win'){
   k=t<.27?0:t<.70?4:t<1.55?7:7;y-=(flight?18:8)*P(t,.32,.74,1.28,1.88);
   fx.push(()=>renew(x,367,P(t,.44,.74,1.67,2.51)));
  }else if(kind==='lose'){
   if(t>=.68&&t<.99){k=6;x-=17*P(t,.68,.79,.91,1.04);}else if(t>=.99&&t<1.48)k=1;else if(t>=1.48){k=8;y=378+(flight?18:7)*R(t,1.48,2.4);}
  }
  return {k,x,y,width:widths[k],rightInset:insets[k],hit,ghost:0,fx,under};
 };
}
window.ScanbornRosterStills=Object.freeze({make});
})();

// Lavabastion: original alert portrait and nine anatomy-checked animation poses.
// Cosmetic effects only; no rule, health, inventory or save changes.
window.ScanbornStills?.register('Lavabastion',[
 {"name":"Idle","kind":"idle","duration":1.85},
 {"name":"Lava Maul","kind":"melee","duration":2.4,"mode":"impact","contact":1.09,"aliases":["Cinder Paw"]},
 {"name":"Magma Burst","kind":"ranged","duration":2.6,"mode":"brine","contact":1.29,"aliases":["Coal Shot"]},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Lava Rampart","kind":"sweep","duration":3,"mode":"bulwark","contact":1.24,"aliases":["Razor Arc"],"tactical":"defence"},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Molten Hammer","kind":"melee","duration":2.8,"mode":"breaker","contact":1.09,"aliases":["Guard Split"]},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Volcanic Guard","kind":"melee","mode":"guard","duration":2.6,"contact":1.34},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Caldera Wall","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","run","lunge","focus","shield","recoil","proud","rest","charge"],[[442,326],[354,280],[370,312],[417,303],[350,307],[373,300],[393,319],[361,320],[367,262],[389,314]],window.ScanbornRosterStills.make({"theme":"lava","signature":"wall","stride":252,"flight":0},[340,340,340,340,340,340,340,340,340,340],[170,170,170,170,170,170,170,170,170,170]));

}
;

// ── abyssalord-pose.js ──
'use strict';
// Scanborn abyssalord.js blob 8df1fe679ae541148db43edc8ddf535eb0730ebf
// Pose sheet assets/stills/abyssalord.webp blob 3595f3f55510c0fe1d428a4da09b3fbd63c913d5
function registerAbyssalord(){
// Abyssalord • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Abyssalord',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Abyssal Crush","kind":"melee","duration":2.4,"mode":"slash","contact":1.15},
 {"name":"Ocean Maelstrom","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.91},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.26},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.15},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.91},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Trench Armour","kind":"multi","duration":3,"mode":"rake","contact":1.39},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.76},
 {"name":"Trench Rend","kind":"melee","duration":2.5,"mode":"split","contact":1.15},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":1.02},
 {"name":"Healing Wave","kind":"ranged","duration":3.35,"mode":"inferno"},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.58},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.26},
 {"name":"Trench Eclipse","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Foreleg Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","lure","landing","ready"],[[442,379],[442,317],[442,205],[442,308],[442,300],[442,294],[442,324],[442,344],[442,410],[442,389],[437,442],[442,210],[442,366],[442,328],[442,395],[442,423],[442,288],[442,369],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function embers(x,y,t,power=1,hue='water'){let a=C(power);if(!a)return;g.save();g.globalAlpha=a;let isWater=hue==='water',isHeal=hue==='heal';let co=isWater?'#67d9ff':isHeal?'#74f4a7':'#ff8b3b',cc=isWater?'#d5f8ff':isHeal?'#e0ffb0':'#ffedb1';glow(x,y,65*a,isHeal?'#45fa7544':isWater?'#51bcff44':'#ff651d44');
 for(let i=0;i<32;i++){let f=(t*1.2+rand(i+5))%1,ang=TAU*rand(i+40)+t*2.2,rr=68*(1-f)+8;let sx=x+Math.cos(ang)*rr,sy=y+Math.sin(ang)*rr*.70;g.globalAlpha=a*Math.sin(Math.PI*f);line(sx,sy,sx+Math.cos(ang)*10,sy+Math.sin(ang)*10,i%3?co:cc,1.9);ellipse(sx,sy,2,2,cc)}g.restore();}
function streaks(x,y,t,a,color='#3fe1ff'){if(!a)return;g.save();g.globalAlpha=a;for(let i=0;i<22;i++){let px=x-60-rand(i+4)*270,py=y-100+rand(i+53)*190,l=35+rand(i+80)*150;let d=g.createLinearGradient(px-l,py,px,py);d.addColorStop(0,'transparent');d.addColorStop(1,i%4===0?'#fff4c4':color);line(px-l,py,px,py,d,1+rand(i+11)*3)}g.restore()}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#70dcff':guard?'#ffd3a0':'#ff9b45',hi=water?'#defaff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'70,195,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'190,240,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#007afa88');d.addColorStop(.55,'#22dafa');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#76efff',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function fireball(x,y,t,a,size=1,kind='water',dir=1){
 if(a<=0)return;g.save();g.translate(x,y);g.scale(dir*size,size);g.globalAlpha=C(a);g.globalCompositeOperation='screen';let water=kind==='water';let color=water?'#36aee7':'#ff651f',hot=water?'#b5eeff':'#ffd56f',white=water?'#ecfdff':'#fff9db';glow(0,0,75,color+'66');
 let d=g.createLinearGradient(-130,0,32,0);d.addColorStop(0,'transparent');d.addColorStop(.4,color+'75');d.addColorStop(.77,hot);d.addColorStop(1,white);
 path('M-130 1 Q-77 -26 -43 -15 Q-61 -38 -13 -22 Q28 -39 43 0 Q28 35 -13 23 Q-55 42 -41 13 Q-82 31 -130 1Z',d);
 let r=g.createRadialGradient(14,-5,0,7,0,29);r.addColorStop(0,white);r.addColorStop(.48,hot);r.addColorStop(1,color);ellipse(6,0,33,24,r);
 for(let i=0;i<14;i++){let f=(t*4+rand(i))%1;let tx=-15-f*(55+rand(i+13)*65),ty=(rand(i+22)-.5)*52*f;g.globalAlpha=a*(1-f);line(tx,ty,tx-10-rand(i)*12,ty+2,i%3?hot:white,2.4)}g.restore();}
function energyRings(x,y,t,a,size=1,mode='ripple'){if(a<=0)return;g.save();g.globalCompositeOperation='screen';g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.9+i*.25)%1,rx=(18+45*f)*size,ry=(35+78*f)*size;g.globalAlpha=a*(1-f*.5);ring(x-i*16*size,y,rx,ry,i%2?'#abffff':'#28c4f5',Math.max(1,4*(1-f)));}glow(x,y,82*size,'#2ccaff44');g.restore()}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function surf(x,y,t,h,k=1){
 let u=(t-h)/.82;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=1-u;
 ring(0,0,44+188*u,8+32*u,'#96ffff',4);ring(0,2,20+145*u,5+26*u,'#34c7ff',5);
 for(let i=0;i<48;i++){let a=rand(i+10)*2-1,l=(120+rand(i)*500)*u-560*u*u;if(l>0){let z=(33+u*190)*a;ellipse(z,-l,2+rand(i)*4,3+rand(i)*7,i%3?'#5adaff':'#d3ffff')}}
 g.restore()
}
function whirl(x,y,t,f,size=1){
 if(f<=0)return;g.save();g.translate(x,y);g.scale(size,size);g.globalAlpha=f;
 for(let j=0;j<6;j++){g.save();g.translate(0,60-j*24);g.scale(1,.29);g.rotate(t*8+j*.65);let r=53+10*j;g.beginPath();g.arc(0,0,r,0,4.2);g.strokeStyle=j%2?'#98fffa':'#42bcff';g.lineWidth=7;g.stroke();ellipse(r,0,3,10,'#fff');g.restore()}g.restore()
}

let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'&&!['inferno','resonance'].includes(spec.mode)){
  let mode=spec.mode,heavy=mode==='inferno'||mode==='resonance',prep=heavy?.9:.70,release=prep+.12,arrive=heavy?prep+.84:prep+.57,finish=arrive+.38;
  if(mode==='pulse'){prep=.46;release=.57;arrive=1.02;finish=1.33}
  if(t>=.28&&t<prep)pose=t<prep*.72?'wind-up':'heat';
  if(t>=prep&&t<finish)pose='ranged';if(t>=finish&&t<finish+.19)pose='return-flap';
  let a=P(t,.24,.48,prep,release+.10);x-=18*a;y+=0;
  let move=R(t,release,arrive),active=t>=release&&t<=arrive;
  fx.push(()=>embers(x+147,y-47,t,a,'water'));
  if(mode==='fire'){
    fx.push(()=>{let m=R(t,release,arrive);let xx=lerp(x+153,tx-46,m),yy=lerp(380,403,m);
     if(t>release&&t<arrive)fireball(xx,yy,t,1,.92,'water');
     let q=P(t,release,arrive,arrive+.25,arrive+.84);whirl(xx,yy,t,q,1.59);surf(tx-59,518,t,hit,1.15);
     g.save();g.globalAlpha=q;for(let k=0;k<16;k++){let angle=t*8+k*.94;let rx=55+k*7;let px=xx+rx*Math.cos(angle),py=yy+36*Math.sin(angle)+75-10*k;ring(px,py,3+k%5,3+k%5,'#a1faff',2)}g.restore()})
  }
  else if(mode==='ripple'){if(active)fx.push(()=>energyRings(lerp(x+167,tx-58,move),379,t,1,.85,'ripple'))}
  else if(active)fx.push(()=>fireball(lerp(x+157,tx-63,move),lerp(y-3,ty-12,move),t,1,mode==='pulse'?.78:1.0));
  hit=arrive;fx.push(()=>sparkBurst(tx-48,ty-20,t,hit,'water',heavy?1.35:.9));if(heavy)fx.push(()=>sparkBurst(tx-48,ty-20,t,hit+.15,'water',1.03));
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=mode==='slam'||mode==='crash',fast=mode==='quick'||mode==='dash'||mode==='tap';
  let a=fast?.58:heavy?.96:.80,contact=fast?.91:heavy?1.26:1.15,ret=contact+.22,done=ret+.52;
  if(mode==='dash'){a=.49;contact=.76;ret=.91;done=1.44}
  let f=R(t,a,contact)*(1-R(t,ret,done)),p=P(t,.26,.52,a,a+.08);
  let amount=mode==='slash'?319:mode==='quick'||mode==='tap'?308:heavy?290:283;x=300-22*p+amount*f;
  y=378-(heavy?(mode==='crash'?110:86):47)*Math.sin(Math.PI*R(t,a,contact))*(1-R(t,ret,done));
  if(t>=.28&&t<a)pose='wind-up';if(t>=a&&t<contact)pose=mode==='quick'||mode==='tap'?'rush':(heavy?'lunge-down':'rush');if(t>=contact&&t<ret)pose=mode==='quick'?'bite-closed':heavy?'braced':mode==='dash'?'rake':'rake';if(t>=ret&&t<done)pose='return-flap';
  ghost=P(t,a,a+.09,contact,contact+.16)*.7;if(pose==='rush'&&mode!=='slash'&&mode!=='split')y-=41;hit=contact;
  if(mode==='slash'){if(t>=a&&t<contact)pose='launch';if(t>=contact&&t<ret+.05)pose='bite-closed';fx.push(()=>{sparkBurst(tx-28,ty-26,t,hit,'water',.43);surf(tx-90,498,t,hit,.52)})}
  if(mode==='dash')fx.push(()=>{g.save();g.globalAlpha=P(t,.34,.50,.77,1.13);glow(x-61,y,155,'#2cbff1aa');streaks(x,y,t,ghost,'#98ffff');g.restore()});
  if(mode==='quick'||mode==='tap'){if(t>=contact-.12&&t<ret)pose='rake'}
  if(mode==='split'){
   if(t>=a-.08&&t<ret)pose='rake';fx.push(()=>{fracture(tx-64,ty,t,hit,1.08);for(let j=-1;j<=1;j++){g.save();g.translate(tx-64+j*24,ty);const m=(t-hit+.06)/.49;if(m>=0&&m<1){g.globalAlpha=Math.sin(m*Math.PI);glow(0,0,88,'#942afa99');path('M-72 -99 Q-30 -18 67 90 Q-58 -23 -72 -99','#ebcbff','#b651ff',3)}g.restore()}})
  }
  if(heavy){
   const crash=mode==='crash',lift=crash?.55:.64,peak=crash?1.02:.88;
   if(t>=lift&&t<peak)pose=crash?'air':'rear';
   if(t>=peak&&t<contact)pose=crash?'dive':'strike';
   if(t>=contact&&t<ret+.10)pose='impact';
   y=378-(crash?78:52)*R(t,lift,peak)*(1-R(t,peak+.03,contact));
   x=300+283*R(t,lift,contact)*(1-R(t,ret+.03,done));ghost=0;
   if(crash)fx.push(()=>surf(tx-75,510,t,contact,1.02));
  }
  if(mode==='tap'){fx.push(()=>sparkBurst(tx-65,ty-15,t,hit,'water',.65));}
  else if(mode==='breaker'){fx.push(()=>slash(tx-50,ty-16,t,hit,'normal',mode==='breaker'?1.20:1));fx.push(()=>fracture(tx-40,ty-10,t,hit,mode==='breaker'?1.12:.85));}
  else if(heavy){fx.push(()=>sparkBurst(tx-35,515,t,hit,'water',mode==='crash'?1.5:1.2));fx.push(()=>sparkBurst(tx-45,ty-12,t,hit,'water',1.0));}
  else if(mode==='dash')fx.push(()=>slash(tx-55,ty-16,t,hit,'normal',1.1));
  fx.push(()=>sparkBurst(tx-(mode==='slash'?15:50),ty-15,t,hit,'water',mode==='slash'?.42:fast?.65:1));if(heavy)fx.push(()=>{let u=C((t-hit)/.48);if(t>=hit&&u<1){g.save();g.globalAlpha=1-u;ring(tx-35,515,12+180*u,4+45*u,'#78dff5',4*(1-u)+1);g.restore()}});
 }
 else if(spec.kind==='multi'){
   hit=1.39;let m=P(t,.98,hit,1.63,2.30);x+=278*m;
   pose=t<.26?'idle-mid':t<.51?'braced':t<1.26?'shield':t<1.77?'impact':t<2.18?'braced':'idle-mid';

   fx.push(()=>{let q=P(t,.36,.79,1.5,2.03);g.save();g.globalAlpha=q;g.translate(x,390);glow(0,0,183,'#552b9d70');for(let i=0;i<8;i++){let a=i*TAU/8;g.save();g.scale(1,.79);g.rotate(a);g.beginPath();g.arc(0,0,187,-.34,.34);g.strokeStyle='#f4c579';g.lineWidth=5;g.stroke();ellipse(187,0,4,4,'#ecffff');g.restore()}ring(0,0,181,142,'#58e4fd',2);g.restore();sparkBurst(tx-65,ty,t,hit,'water',.97);surf(tx-88,519,t,hit,.78)})
 }
 else if(spec.mode==='resonance'){
   hit=1.58;
   pose=t<.26?'idle-mid':t<.78?'lure':t<1.86?'ranged':t<2.18?'braced':'idle-mid';
   fx.push(()=>{let m=R(t,.78,hit),a=P(t,.3,.7,1.57,1.89),xx=lerp(477,tx-47,m),yy=lerp(347,385,m);glow(xx,yy,95*a,'#bf60ff99');energyRings(xx,yy,t,a,1.2,'resonance');sparkBurst(tx-41,ty,t,hit,'water',1.25);sparkBurst(tx-67,ty,t,hit+.19,'water',.98)})
 }
 else if(spec.kind==='howl'){
   hit=1.85;
   pose=t<.3?'idle-mid':t<.62?'charge':t<1.65?'lure':t<2.34?'victory':t<3.04?'lure':'idle-mid';
   fx.push(()=>{let q=P(t,.52,.99,2.56,3.17),u=R(t,.89,1.58);let xx=lerp(472,797,u),yy=lerp(352,276,u)-65*Math.sin(u*Math.PI);
    g.save();g.globalAlpha=q;if(pose==='lure')glow(474,351,93,'#d752ffb0');glow(xx,yy,168,'#9a53ffab');
    let radius=28+55*u;let grad=g.createRadialGradient(xx,yy,0,xx,yy,radius);grad.addColorStop(0,'#fffaff');grad.addColorStop(.77,'#86e6ff');grad.addColorStop(1,'#9664ff');ellipse(xx,yy,radius,radius,grad);
    g.save();g.beginPath();g.arc(xx,yy,radius,0,TAU);g.clip();ellipse(xx-2*radius*(1-R(t,1.19,1.85)),yy,radius*.95,radius*.95,'#100927');g.restore();ring(xx,yy,radius,radius,'#e4baff',2.8);
    for(let j=0;j<6;j++){let a=P(t,1.46+.065*j,1.91+j*.05,2.29+j*.03,2.76+j*.025);if(a<=0)continue;g.save();g.translate(630+j*66,518);g.scale(j<3?1:-1,a*(.78+.18*Math.sin(j*3)));g.rotate(.1*Math.sin(4*t+j));path('M-19 0 Q-46 -88 27 -188 Q-5 -80 20 0Z','#221543','#bc6dfc',3);path('M-13 0 Q-26 -65 8 -135 Q-12 -68 3 0Z','#634092');g.restore()}g.restore();
    surf(800,518,t,hit,.86);sparkBurst(810,399,t,hit,'water',.76);
    for(let j=0;j<14;j++){let v=(t-2.15-.034*j)/.66;if(v<0||v>1)continue;let px=lerp(804,475,v),py=lerp(390,350,v)-Math.sin(v*Math.PI)*(42+64*rand(j));glow(px,py,23,'#d074ffcb');ellipse(px,py,4,4,'#f6e4ff')}
   })
 }
 else if(spec.mode==='inferno'){
   pose=t<.28?'idle-mid':t<.66?'heat':t<1.95?'victory-settle':t<2.26?'braced':t<2.57?'flinch':'idle-mid';


   fx.push(()=>{let a=P(t,.3,.64,1.65,2.0);g.save();g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.87+i*.25)%1;ring(300,520-272*f,160-f*50,26,'#7ff5fe',3)}g.restore();risingParticles(t,x,y,a,true);void 0;if(t>=1.95&&t<2.26)fireball(lerp(707,388,R(t,1.95,2.26)),355,t,1,.9,'fire',-1);sparkBurst(385,350,t,2.26,'fire',.8);void 0});
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;

  fx.push(()=>sparkBurst(430,397,t,1.12,'fire',.74));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378;
  pose=t<.34?idle(t):t<.66?'idle-up':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:5,lure:16,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?3:0),width:[355,388,413,417,417,409,382,364,331,352,314,395,359,399,289,320,405,364,362][k],hit,ghost,fx,under};
});

}

// The Genesis seal and its living reef. Use a low-resolution drawing for the
// fixed architecture. The current, passing fish and lamp are separate layers.
function drawVaultBadge(g){
 const pearl=(r,col)=>{g.beginPath();g.arc(16,17,r,0,Math.PI*2);g.fillStyle=col;g.fill()};
 pearl(15,'#080d2f');pearl(14,'#f4b169');pearl(12,'#136b8b');pearl(10,'#0b234e');
 for(let j=-1;j<=1;j++){
  const h=j?9:16;g.fillStyle=j?'#65ebdc':'#fff2ae';g.fillRect(14+j*5,17-h/2,4,h);
  g.fillStyle='#ffffff';g.fillRect(14+j*5,17-h/2,3,2)
 }
}
function drawPearlTrench(ctx,x0,y0,width,height,time,inside=false,rain=false,dark=false){
 const {sin,cos,round,floor,min,max,sqrt,abs,PI}=Math,tau=2*PI;
 const bg=document.createElement('canvas'),w=bg.width=max(122,min(348,round(width*.56))),h=bg.height=max(72,min(312,round(height*.56))),g=bg.getContext('2d');
 const cx=floor(w/2),top=round(h*.23),ground=round(h*.595),edge=round(h*.39),S=min(w,h),rad=max(9,round(S*.152));
 let seed=937;
 const rnd=k=>floor(k*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
 const ink='#070d2a',indigo='#151945',dusk='#35265c',sea='#095177',jade='#1599a2',coral='#f36c81',copper='#ad604e',brass='#ed9b5e',sky='#60e7e6',amber='#ffcd80',pearl='#fff1cf',foam='#99ffde';
 function rect(x,y,a,b,col){g.fillStyle=col;g.fillRect(round(x),round(y),max(1,round(a)),max(1,round(b)))}
 function line(u,v,x,y,col,d=1){
  const n=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=n;j++)rect(u+(x-u)*j/n,v+(y-v)*j/n,d,d,col)
 }
 function blob(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.01))**2));rect(x-d,y+j,2*d+1,1,col)
  }
 }
 function ring(x,y,a,b,col,th=1,start=0,end=tau){
  const n=round(max(a,b)*(end-start)*1.5);
  for(let k=0;k<=n;k++){
   const angle=start+(end-start)*k/n;
   rect(x+a*cos(angle),y+b*sin(angle),th,th,col)
  }
 }
 function glow(x,y,a,col){
  const grad=g.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,col);grad.addColorStop(1,'transparent');rect(x-a,y-a,a*2,a*2,grad)
 }
 function rib(x,y,a,b,col){
  rect(x-1,y-1,a+2,b+2,ink);rect(x,y,a,b,col);rect(x,y,a,1,brass)
 }
 function pillar(x,y,bottom,a){
  rect(x-a,y,2*a+1,bottom-y,ink);rect(x-a+2,y,2*a-3,bottom-y,'#313059');
  rect(x-a+2,y,1,bottom-y,'#995557');rect(x+a-3,y,1,bottom-y,'#196483');
  rect(x-1,y+1,3,bottom-y-2,'#121931');rect(x,y+4,1,bottom-y-10,jade);
  for(const j of [y,y+5,bottom-5])rib(x-a-1,j,2*a+3,3,copper);
  const v=round(y+(bottom-y)*.4);
  blob(x,v,a-1,a,ink);blob(x,v,a-2,a-1,brass);blob(x,v,a-3,a-2,sea);blob(x,v,1,2,foam)
 }
 function branch(x,y,theta,len,depth,col){
  const X=round(x+sin(theta)*len),Y=round(y-cos(theta)*len);
  line(x,y,X,Y,col,depth>1?2:1);
  if(depth){
   branch(X,Y,theta-.29-rnd(23)/40,len*.72,depth-1,col);
   branch(X,Y,theta+.24+rnd(24)/49,len*.67,depth-1,col)
  }else{
   rect(X,Y,2,2,col===coral?'#ffcd86':foam);if(!rnd(3))glow(X,Y,5,col+'b0')
  }
 }
 // Weather changes the surface light even this far beneath the waves.
 const bands=rain?['#286187','#264670','#293a67','#1b3668','#13214c','#101834']:
  inside?['#0a7180','#0d617e','#114977','#163765','#162351','#111536']:
   ['#4dccd4','#349fbb','#167fa3','#105383','#1b3765','#141d4b'];
 for(let j=0;j<ground;j++)rect(0,j,w,1,bands[floor(j*bands.length/ground)]);
 for(let j=0;j<19;j++){
  const u=rnd(w),s=rnd(12)+2;
  for(let i=0;i<edge;i++)rect(u-i*.4,i,s+i*.11,1,rain?'#7796de0c':'#72fee90e')
 }
 for(let k=0;k<122;k++){
  const x=rnd(w),y=rnd(ground);rect(x,y,1,1,k%5===0?'#cae6bb':'#90ffe66c')
 }
 // The old city, including its glass roof and three aerials.
 for(let x=0;x<w;x+=7){
  const y=edge+3-rnd(10);rect(x,y,7+rnd(6),ground-y,'#172149');rect(x,y,6,1,'#176584');
  for(let k=0;k<3;k++)if(rnd(3))rect(x+1+k*2,y+3,1,2,'#2b93a1')
 }
 for(const side of [-1,1]){
  for(let i=0;i<3;i++){
   const x=cx+side*round(w*(.17+i*.107)),y=edge-rnd(8)-3;
   blob(x,y,8,7,'#1e6586');ring(x,y,8,7,'#55d7cd',1,PI,tau);
   rect(x,y-13,1,8,ink);rect(x-1,y-13,3,2,amber);rect(x-10,y,21,ground-y,indigo);rect(x-10,y,21,1,'#3a87a1');
   for(let k=-1;k<=1;k++)rect(x+k*5-1,y+3,2,5,k===0?'#ffb980':jade)
  }
 }
 for(let x=0;x<w;x++){
  const y=ground-13+round(4*sin(x*.053)+3*cos(x/11))-rnd(4);
  rect(x,y,1,ground-y,ink);rect(x,y,1,2,'#2c4166')
 }
 if(inside){
  // Nested ribs frame the view out into the submerged city.
  for(const side of [-1,1]){
   const u=cx+side*round(w*.432);
   pillar(u,-2,ground,7);
   const rivet=cx+side*round(w*.351);pillar(rivet,edge-4,ground,5);
   for(let i=0;i<5;i++){
    const x=cx+side*round(w*.315+i*3),v=round(h*.22-i*1.6);
    rect(x,0,1,v,ink);rect(x-1,v,3,2,brass);blob(x,v+3,1,2,foam);
    glow(x,v+4,6,'#35ffda95')
   }
  }
  for(const [a,b] of [[.42,.54],[.36,.48]]){
   const x=w*a,y=h*b;
   ring(cx,edge,x,y,ink,5,PI,tau);ring(cx,edge,x,y,brass,2,PI,tau);ring(cx,edge,x-3,y-3,sea,1,PI,tau)
  }
  const y=top;
  for(const s of [-1,1])for(let n=0;n<3;n++){
   const x=cx+s*(rad+n*4),v=y-rad*.65+n*4;
   line(cx+s*rad*.54,v,x,v,copper,2);line(x,v,x+s*24,v-38,ink,3);line(x,v,x+s*24,v-38,brass)
  }
  const rings=[[1.15,ink],[1.07,brass],[1.03,copper],[.99,ink],[.91,jade],[.87,indigo],[.77,sea],[.73,'#0d2b54']];
  for(const [k,col] of rings){const a=round(rad*k);blob(cx,y,a,a,col)}
  for(let i=0;i<24;i++){
   const a=i*PI/12;
   line(cx+cos(a)*rad*.92,y+sin(a)*rad*.92,cx+cos(a)*rad*1.05,y+sin(a)*rad*1.05,i%3?copper:amber,i%3?1:2)
  }
  for(let j=0;j<6;j++){
   const a=j*PI/3;
   blob(cx+rad*cos(a),y+rad*sin(a),2,2,ink);blob(cx+rad*cos(a),y+rad*sin(a),1,1,foam)
  }
  glow(cx,y,rad*.87,'#4affa694');
  for(let j=-1;j<=1;j++){
   const ht=round(rad*(j?.60:1.09)),sw=max(2,round(rad*.15));
   rect(cx+j*rad*.31-sw/2,y-ht/2,sw,ht,j?sky:pearl);
   rect(cx+j*rad*.31-sw/2,y-ht/2,sw,2,foam)
  }
 }else{
  // Crooked remains of the Pearl Trench station.
  for(let s of [-1,1]){
   const x=cx+s*floor(w*.40);
   pillar(x,top+5,ground,6);
   rib(x-9,top,19,5,'#485784');
   pillar(x-s*25,edge-4,ground,5);
   line(x,top+9,x-s*20,edge-2,ink,3);
   line(x,top+9,x-s*20,edge-2,brass)
  }
  blob(cx,edge+5,19,7,indigo);blob(cx,edge+1,16,6,ink);
  glow(cx,edge-6,24,'#d37ee372');blob(cx,edge-6,7,7,'#b47cc0');
  blob(cx,edge-7,6,5,'#fdabca');blob(cx-1,edge-9,4,3,pearl)
 }
 for(const s of [-1,1]){
  for(let j=0;j<6;j++){
   const x=cx+s*(w*.47-j*6);
   branch(x,ground-3,(rnd(17)-8)/19,max(4,min(14,round(h*.049)+rnd(3))),2,j%2?coral:'#319dba')
  }
 }
 const bands2=inside?['#214368','#1a3159','#142249','#0f1736']:['#1e5771','#174762','#1e3457','#142044'];
 for(let j=ground;j<h;j++)rect(0,j,w,1,bands2[floor((j-ground)*4/(h-ground))]);
 rect(0,ground,w,2,ink);rect(0,ground+2,w,1,inside?brass:sky);
 for(let j=-12;j<=12;j++)line(cx+12*j,ground+3,cx+58*j,h,'#101934');
 for(let i=2;i<14;i++)rect(0,ground+i*i,w,1,'#0d2140');
 const yy=round(h*.772);
 for(const f of [.75,.71,.58,.56,.38,.28]){
  const a=round(w*.5*f),b=round(h*.145*f);
  ring(cx,yy,a,b,f===.71||f===.56?'#5eb5b7':'#25607d')
 }
 for(let i=0;i<3;i++){
  const k=2*PI*i/3;
  line(cx,yy,cx+w*.16*sin(k),yy+h*.052*cos(k),'#58b5ac')
 }
 if(inside){
  const z=height*.595+min(width*.19,height*.30,133)*.84;
  for(let side of [-1,1]){
   const u=round(cx+side*w*.249),y=round(z*h/height),a=round(w*.20),b=max(2,round(min(h*.055,w*.032)));
   blob(u,y,a,b,'#081532');ring(u,y,a,b,side===1?'#b38ad8':'#3ec6d5')
  }
 }
 if(dark){
  rect(0,0,w,h,'#060827aa');blob(cx,top,round(rad*.65),round(rad*.65),'#060727');
  ring(cx,top,rad*.7,rad*.7,'#865bdb');glow(cx,top,rad*.63,'#fc66ff87')
 }
 function paint(ms){
  const t=ms/1000;
  ctx.save();ctx.translate(x0,y0);ctx.scale(width/w,height/h);ctx.imageSmoothingEnabled=false;
  ctx.drawImage(bg,0,0);
  function spot(u,v,a,b,col){ctx.fillStyle=col;ctx.fillRect(round(u),round(v),a,b)}
  // Shoals on two different currents pass behind the meridian.
  for(const dir of [-1,1])for(let j=0;j<5;j++){
   const xx=(t*11+65+j*8+(dir===1?0:w*.42))%(w+32)-16;
   const x=dir===1?xx:w-xx,y=h*(dir===1?.13:.29)+sin(j*2+t*1.8)*4;
   if(inside&&(Math.hypot(x-cx,y-top)<rad*1.36||abs(x-cx)>w*.39))continue;
   spot(x,y,4,2,ink);spot(x+(dir===1?-1:4),y,1,3,indigo);spot(x+1,y+1,2,1,sky)
  }
  for(let j=0;j<36;j++){
   const y=h-((j*43+t*(7+j%4))%(h*.88))+h*.015;
   const x=(j*61)%w+sin(j+t*1.4)*2;
   if(y>ground||inside&&Math.hypot(x-cx,y-top)<rad*1.15)continue;
   ctx.globalAlpha=.35+.3*Math.sin(j+t)+.2;
   spot(x,y,1,1,foam);
   if(j%3===0){ctx.beginPath();ctx.arc(x,y,j%2?1.5:2.5,0,tau);ctx.strokeStyle='#7bf6ed';ctx.lineWidth=.55;ctx.stroke()}
  }
  ctx.globalAlpha=1;
  if(inside)for(let j=0;j<3;j++){
   const a=j*tau/3+t*.59,b=rad*(dark?.70:.82);
   spot(cx+b*cos(a)-1,top+b*sin(a)-1,2,2,dark?'#ffacf4':pearl)
  }
  if(rain)for(let k=0;k<30;k++){
   const x=(k*61+t*43)%w,y=ground+((k*43+t*36)%(h-ground));
   spot(x,y,3,1,'#6efcfc9b')
  }
  ctx.restore()
 }
 paint(time);return paint
}
;

// ── prismwing-pose.js ──
'use strict';
// Original Scanborn prismwing.js blob fadb89d5937a49fc8735ccfda6d6c4c5eed3efb0
// Pose sheet assets/stills/prismwing.webp blob f6ec0a91d137a8e6394ad31d2619010cfd7839fd
function registerPrismwing(){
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

}

// Starfall Observatory. Fixed pixel scenery is cached once per stage layout.
// Only the moving brass orbits, drifting stars and reflected lights redraw.
function drawOrreryBadge(g){
 const ring=(r,col)=>{g.fillStyle=col;g.beginPath();g.arc(16,17,r,0,Math.PI*2);g.fill()};
 ring(15,'#0c1234');ring(13,'#ffc266');ring(12,'#463377');ring(10,'#152653');
 for(let i=0;i<4;i++){
  g.save();g.translate(16,17);g.rotate(i*Math.PI/2);
  g.fillStyle=i%2?'#6ff7e8':'#fff1b8';g.beginPath();g.moveTo(-3,0);g.lineTo(0,-11);g.lineTo(3,0);g.fill();
  g.restore()
 }
 ring(4,'#fff5cb');ring(2,'#ff674a')
}
function drawMirrorShoals(target,x0,y0,width,height,time,inside=false,wet=false){
 const {PI,min,max,round,floor,abs,cos,sin}=Math,tau=PI*2;
 const buffer=document.createElement('canvas');
 const w=buffer.width=max(138,min(340,round(width*.54))),h=buffer.height=max(94,min(312,round(height*.54)));
 const c=buffer.getContext('2d'),horizon=round(h*.36),floorY=round(h*.58),cx=round(w/2);
 const ink='#101730',brass='#bd6a43',gold='#ffd076',cream='#ffefbf',foam='#78ebec',violet='#715082';
 let seed=1233;
 const random=n=>floor(n*((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296));
 const r=(x,y,a,b,col)=>{c.fillStyle=col;c.fillRect(round(x),round(y),round(a),round(b))};
 function line(x,y,X,Y,col,n=1){
  const count=max(1,abs(X-x),abs(Y-y));
  for(let j=0;j<=count;j++)r(x+(X-x)*j/count,y+(Y-y)*j/count,n,n,col)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const dx=round(a*Math.sqrt(1-(j/(b+.2))**2));
   r(x-dx,y+j,dx*2+1,1,col)
  }
 }
 function ring(x,y,a,b,col){
  for(let i=0;i<6*a;i++){
   const angle=i*tau/(6*a);
   r(x+a*cos(angle),y+b*sin(angle),1,1,col)
  }
 }
 function beam(x,y,len,col){
  const grad=c.createRadialGradient(x,y,1,x,y,len);
  grad.addColorStop(0,col);grad.addColorStop(1,'transparent');
  r(x-len,y-len,2*len,2*len,grad)
 }
 const bands=wet?['#142046','#273262','#3f4a79','#455982','#6a7098','#8d89ac','#baa0b3']:
  inside?['#0b1033','#161b4c','#282367','#43377b','#724883','#a86694','#ffad9f']:
   ['#3c529e','#526dbe','#789dd4','#94cde0','#efd3cd','#ffcc9d','#ffe8b8'];
 for(let j=0;j<horizon;j++)r(0,j,w,1,bands[floor(j*bands.length/horizon)]);
 for(let i=0;i<w*.55;i++){
  const x=random(w),y=random(horizon);
  if(i%11===0){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream)}
  else r(x,y,1,1,i%2?'#bbdfff':'#f4cfe8')
 }
 for(let i=0;i<18;i++){
  const x=random(w),y=horizon*.73+random(horizon*.25);
  r(x-8,y,9+random(18),1,'#ffbaad77');r(x-3,y-1,6+random(12),1,'#ffcbbc70')
 }
 const mx=inside?cx:round(w*.70),my=round(horizon*.47),a=max(5,round(min(w,h)*.054));
 beam(mx,my,a*3.5,'#fff7b8bb');
 oval(mx,my,a,a,'#ff9861');oval(mx,my-1,a,a-1,'#fff1ad');oval(mx,my-1,a-2,a-2,'#fff9ce');
 for(let i=0;i<w;i++){
  const y=horizon-3+floor(4*sin(i/19)+2*sin(i/3))-random(2);
  r(i,y,1,horizon+4-y,inside?'#372f60':'#65819a');r(i,y,1,1,inside?'#845884':'#7fd9be')
 }
 const water=inside?['#86517e','#42366c','#262657','#1a2348']:['#4e9db1','#298693','#146477','#165472'];
 for(let i=horizon;i<floorY;i++)r(0,i,w,1,water[floor((i-horizon)*4/(floorY-horizon))]);
 for(let i=0;i<w*1.3;i++){
  const x=random(w),y=horizon+random(floorY-horizon);
  r(x,y,1+random(8),1,abs(x-mx)<random(16)?'#ffe0a5bb':inside?'#ad83c544':'#64e2ec66')
 }
 for(let side of [-1,1]){
  const u=cx+side*round(w*.34),v=horizon+round(h*.035),size=round(min(w*.145,h*.13));
  for(let j=0;j<8;j++)oval(u,v-j,size+5-2*j,3,j===7?'#92e6b8':j===6?'#4ab9a4':j%2?'#1c375d':'#2a4a66');
  for(let j=-1;j<=1;j++){
   const x=u+j*9,y=v-7-(j===0?6:0),roof=inside?'#98446e':'#da694b';
   r(x-4,y-6,9,8,ink);r(x-3,y-6,7,7,inside?'#6c4167':'#d4946a');
   r(x-2,y-4,2,3,cream);r(x+1,y-4,2,3,gold);
   for(let k=0;k<7;k++)r(x-5+k*.75,y-7-k,11-k*1.5,1,k%3?roof:brass);
   if(j===0){r(x,y-19,1,8,ink);r(x+1,y-19,5,3,foam)}
  }
  ring(u,v+2,size+6,2,inside?'#cb88b6':foam)
 }
 if(inside){
  for(let j=0;j<2;j++){
   const a=w*(.52-.08*j);
   for(let side of [-1,1]){
    for(let y=0;y<floorY;y++){
     const x=cx+side*round(a*Math.sqrt(1-((y-floorY)/(h*.72))**2));
     r(x-2,y,5,1,ink);r(x-1,y,2,1,j?brass:'#62435e');r(x-1,y,1,1,gold)
    }
   }
  }
  r(0,floorY-11,w,2,ink);r(0,floorY-11,w,1,gold);
  for(let i=0;i<w;i+=10){
   r(i,floorY-12,3,12,ink);r(i+1,floorY-9,1,8,brass);r(i,floorY-13,3,2,gold)
  }
  for(let side of [-1,1]){
   const x=cx+side*round(w*.463);
   r(x-6,0,13,floorY,ink);r(x-4,0,9,floorY,'#47355b');r(x-3,0,2,floorY,brass);
   for(let j of [0,6,floorY-19,floorY-7]){r(x-8,j,17,5,ink);r(x-7,j+1,15,3,brass);r(x-7,j+1,15,1,gold)}
  }
 }else{
  for(let i=0;i<w;i+=16){
   r(i,floorY-8,5,8,ink);r(i+1,floorY-8,3,8,brass);r(i-1,floorY-9,7,2,gold);
   for(let j=0;j<16;j++)r(i+j,floorY-6+Math.sin(j*PI/16)*3,1,1,cream)
  }
 }
 const stone=inside?['#352f59','#252447','#211f42','#161c35']:['#ab7866','#915d58','#744d56','#59384b'];
 for(let j=floorY;j<h;j++)r(0,j,w,1,stone[floor((j-floorY)*4/(h-floorY))]);
 r(0,floorY,w,2,ink);r(0,floorY,w,1,brass);r(0,floorY+2,w,1,gold);
 for(let j=-10;j<=10;j++)line(cx+j*12,floorY+3,cx+j*55,h,inside?'#151934':'#613e52');
 for(let j=1;j<10;j++)r(0,floorY+3+j*j,w,1,inside?'#161833':'#654356');
 const yy=round(h*.81);
 for(const f of [.79,.77,.65,.62,.29,.26])ring(cx,yy,round(w*f*.5),round(h*f*.168),inside?(f===.77||f===.62?brass:'#7e5680'):'#d69c65');
 for(let j=0;j<8;j++){
  const t=j*PI/4;
  line(cx,yy,cx+cos(t)*w*.14,yy+sin(t)*h*.046,inside?'#955f76':'#f6ba7c')
 }
 if(inside){
  const py=height*.595+min(width*.19,height*.3,133)*.84;
  for(const side of [-1,1]){
   const x=round(cx+side*w*.249),y=round(py*h/height),rx=round(w*.205),ry=max(3,round(min(h*.055,w*.032)));
   oval(x,y,rx,ry,'#131637');ring(x,y,rx,ry,side===1?'#f5bd8b':'#65d4d3')
  }
 }
 const orbit=max(a+4,min(my-2,round(w*.14)));
 function paint(ms){
  const t=ms/1000;
  target.save();target.translate(x0,y0);target.scale(width/w,height/h);
  target.imageSmoothingEnabled=false;target.drawImage(buffer,0,0);
  const dot=(x,y,rad,col)=>{target.beginPath();target.arc(x,y,rad,0,tau);target.fillStyle=col;target.fill()};
  if(inside){
   for(let j=0;j<3;j++){
    const theta=t*(.27+j*.09)+j*2.1;
    target.save();target.translate(mx,my);target.rotate(j*PI/3+.21);
    const dx=orbit*(1+j*.21),dy=orbit*.46;
    target.lineWidth=.7;target.strokeStyle='#ffce76c7';target.beginPath();target.ellipse(0,0,dx,dy,0,0,tau);target.stroke();
    const x=cos(theta)*dx,y=sin(theta)*dy;
    dot(x,y,2.7,ink);dot(x,y,2,[foam,gold,'#f078b0'][j]);dot(x-.7,y-.7,.7,cream);
    target.restore()
   }
  }
  for(let j=0;j<23;j++){
   const x=(j*73.4+t*2)%w,y=(j*43.9)%(horizon-4);
   const z=Math.max(0,sin(t*1.2+j*.49));target.globalAlpha=z;
   target.fillStyle=cream;target.fillRect(floor(x)-1,round(y),3,1);target.fillRect(floor(x),round(y)-1,1,3);
   target.fillStyle=foam;target.fillRect(floor(x)+Math.sin(t),round(horizon+(j*7)%(floorY-horizon-4)),4,1)
  }
  if(wet){
   target.globalAlpha=.43;target.strokeStyle='#aedfff';target.lineWidth=.7;target.beginPath();
   for(let i=0;i<66;i++){
    const x=(i*31)%w,y=(i*73+t*115)%h;
    target.moveTo(x,y);target.lineTo(x-3,y+7)
   }
   target.stroke()
  }
  target.restore()
 }
 paint(time);return paint
}
;

// ── riptalon-pose.js ──
'use strict';
// Original Scanborn Riptalon rig, registered after the shared renderer starts.
// Owner's riptalon.js Git blob 9157ac280d95aa19fecf81fd0364713db2e08f50
// assets/stills/riptalon.webp Git blob 776a645b943fe0313816036350af998dee61aef2
function registerRiptalon(){
// Riptalon • approved pose sequence and move effects in 1080 × 680 preview coordinates.
window.ScanbornStills?.register('Riptalon',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Riptide Bite","kind":"melee","duration":2.4,"mode":"slash","contact":1.15},
 {"name":"Tidal Surge","kind":"ranged","duration":2.6,"mode":"fire","contact":1.27},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.91},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.26},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.15},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.91},
 {"name":"Spiral Current","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.27},
 {"name":"Razor Arc","kind":"multi","duration":3,"mode":"rake","contact":1.14},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.76},
 {"name":"Guard Split","kind":"melee","duration":2.5,"mode":"split","contact":1.15},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"pulse","contact":1.02},
 {"name":"Healing Wave","kind":"ranged","duration":3.35,"mode":"inferno"},
 {"name":"Current Barrier","kind":"ranged","duration":3,"mode":"resonance","contact":1.69},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.26},
 {"name":"Cyclone Dive","kind":"howl","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Fin Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","coil","leap","snap","clamp","rake","brace","shield","recoil","proud","cheer","rest","charge","release","jump","dive","strike","landing","ready"],[[442,410],[442,209],[442,239],[442,322],[442,322],[442,351],[442,363],[442,357],[442,432],[442,425],[442,419],[442,162],[439,442],[442,322],[426,442],[442,377],[442,347],[442,407],[442,442]],function frame(spec,t,g,draw){
const {C,E,lerp,R,P,rand,TAU,path,ellipse,ring,glow,line,fangs}=draw;
const dims=draw.dims;
function idle(t){return t%2.0<.55||t%2.0>1.42?'idle-mid':'idle-up'}
function embers(x,y,t,power=1,hue='water'){let a=C(power);if(!a)return;g.save();g.globalAlpha=a;let isWater=hue==='water',isHeal=hue==='heal';let co=isWater?'#67d9ff':isHeal?'#74f4a7':'#ff8b3b',cc=isWater?'#d5f8ff':isHeal?'#e0ffb0':'#ffedb1';glow(x,y,65*a,isHeal?'#45fa7544':isWater?'#51bcff44':'#ff651d44');
 for(let i=0;i<32;i++){let f=(t*1.2+rand(i+5))%1,ang=TAU*rand(i+40)+t*2.2,rr=68*(1-f)+8;let sx=x+Math.cos(ang)*rr,sy=y+Math.sin(ang)*rr*.70;g.globalAlpha=a*Math.sin(Math.PI*f);line(sx,sy,sx+Math.cos(ang)*10,sy+Math.sin(ang)*10,i%3?co:cc,1.9);ellipse(sx,sy,2,2,cc)}g.restore();}
function streaks(x,y,t,a,color='#3fe1ff'){if(!a)return;g.save();g.globalAlpha=a;for(let i=0;i<22;i++){let px=x-60-rand(i+4)*270,py=y-100+rand(i+53)*190,l=35+rand(i+80)*150;let d=g.createLinearGradient(px-l,py,px,py);d.addColorStop(0,'transparent');d.addColorStop(1,i%4===0?'#fff4c4':color);line(px-l,py,px,py,d,1+rand(i+11)*3)}g.restore()}
function sparkBurst(x,y,t,hit,kind='water',size=1){
 let u=(t-hit)/.60;if(u<0||u>1)return;let a=1-u;const water=kind==='water',guard=kind==='guard',col=water?'#70dcff':guard?'#ffd3a0':'#ff9b45',hi=water?'#defaff':'#fff5d2';
 g.save();g.globalCompositeOperation='screen';glow(x,y,150*size,`rgba(${water?'70,195,255':'255,109,42'},${a*.60})`);glow(x,y,65*size,`rgba(${water?'190,240,255':'255,225,155'},${a*.55})`);g.globalAlpha=a;ring(x,y,(20+150*u)*size,(12+92*u)*size,col,Math.max(1,5*a));g.globalAlpha=a*.65;ring(x,y,(10+110*u)*size,(7+60*u)*size,hi,2);
 for(let i=0;i<36;i++){let ang=TAU*rand(i+83),r=(14+u*(50+rand(i+12)*160))*size;let sx=x+Math.cos(ang)*r,sy=y+Math.sin(ang)*r*.72;g.globalAlpha=a*(.35+.65*rand(i+34));let length=(5+rand(i+5)*24)*a*size;line(sx,sy,sx+Math.cos(ang)*length,sy+Math.sin(ang)*length,i%4?col:hi,2.2*size)}
 g.restore();}
function slash(x,y,t,hit,kind='normal',size=1){
 const u=(t-hit)/.34;if(u<-.22||u>1)return;const f=C(u+.22),a=Math.sin(Math.PI*C((u+.22)/1.22));g.save();g.translate(x,y);g.scale(size,size);g.rotate(-.24+f*.6);g.globalAlpha=a;g.globalCompositeOperation='screen';
 const s=kind==='reverse'?-1:1;g.scale(s,1);
 let d=g.createLinearGradient(-95,-110,95,110);d.addColorStop(0,'transparent');d.addColorStop(.35,'#007afa88');d.addColorStop(.55,'#22dafa');d.addColorStop(.72,'#fff8d8');d.addColorStop(1,'transparent');
 path('M-100 -80 Q35 -136 93 -64 Q31 -68 -100 100 Q-41 -3 -100 -80Z',d,'#76efff',1.8);g.globalAlpha=a*.65;path('M-76 -65 Q45 -105 77 -52 Q30 -48 -76 69 Q-16 -13 -76 -65Z','#ffdcac3c');g.restore();}
function fracture(x,y,t,hit,size=1){let u=(t-hit)/.55;if(u<-.15||u>1)return;let a=u<0?C((u+.15)/.15):(1-u);g.save();g.globalAlpha=a;g.translate(x,y);g.scale(size,size);ring(0,0,83+30*C(u),102+35*C(u),'#a1eaff',3);for(let i=0;i<8;i++){let ang=TAU*i/8+.1;let px=Math.cos(ang)*(52+30*C(u)),py=Math.sin(ang)*(65+45*C(u));path(`M${px} ${py} l${12*Math.cos(ang+.7)} ${18*Math.sin(ang+.7)} l${19*Math.cos(ang-.6)} ${24*Math.sin(ang-.6)}`,null,'#fff3d3',2.5)}g.restore();}
function fireball(x,y,t,a,size=1,kind='water',dir=1){
 if(a<=0)return;g.save();g.translate(x,y);g.scale(dir*size,size);g.globalAlpha=C(a);g.globalCompositeOperation='screen';let water=kind==='water';let color=water?'#36aee7':'#ff651f',hot=water?'#b5eeff':'#ffd56f',white=water?'#ecfdff':'#fff9db';glow(0,0,75,color+'66');
 let d=g.createLinearGradient(-130,0,32,0);d.addColorStop(0,'transparent');d.addColorStop(.4,color+'75');d.addColorStop(.77,hot);d.addColorStop(1,white);
 path('M-130 1 Q-77 -26 -43 -15 Q-61 -38 -13 -22 Q28 -39 43 0 Q28 35 -13 23 Q-55 42 -41 13 Q-82 31 -130 1Z',d);
 let r=g.createRadialGradient(14,-5,0,7,0,29);r.addColorStop(0,white);r.addColorStop(.48,hot);r.addColorStop(1,color);ellipse(6,0,33,24,r);
 for(let i=0;i<14;i++){let f=(t*4+rand(i))%1;let tx=-15-f*(55+rand(i+13)*65),ty=(rand(i+22)-.5)*52*f;g.globalAlpha=a*(1-f);line(tx,ty,tx-10-rand(i)*12,ty+2,i%3?hot:white,2.4)}g.restore();}
function risingParticles(t,x,y,a,heal=false){g.save();for(let i=0;i<34;i++){let f=(t*.65+rand(i))%1,xx=x+(rand(i+40)-.5)*190,yy=y+75-f*215;g.globalAlpha=a*Math.sin(Math.PI*f);let col=heal?(i%3?'#60efd1':'#e1ffb2'):(i%3?'#ffbd58':'#ffecc3');ellipse(xx,yy,2.4+rand(i+1)*3,2.4+rand(i+1)*3,col);if(i%5===0){line(xx-5,yy,xx+5,yy,col,1.7);line(xx,yy-5,xx,yy+5,col,1.7)}}g.restore();}
function guardFrames(t){return t<.35||t>2.04?'idle-mid':t<.59||t>1.81?'braced':'shield'}
function surf(x,y,t,h,k=1){
 let u=(t-h)/.82;if(u<0||u>1)return;g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=1-u;
 ring(0,0,44+188*u,8+32*u,'#96ffff',4);ring(0,2,20+145*u,5+26*u,'#34c7ff',5);
 for(let i=0;i<48;i++){let a=rand(i+10)*2-1,l=(120+rand(i)*500)*u-560*u*u;if(l>0){let z=(33+u*190)*a;ellipse(z,-l,2+rand(i)*4,3+rand(i)*7,i%3?'#5adaff':'#d3ffff')}}
 g.restore()
}
function whirl(x,y,t,f,size=1){
 if(f<=0)return;g.save();g.translate(x,y);g.scale(size,size);g.globalAlpha=f;
 for(let j=0;j<6;j++){g.save();g.translate(0,60-j*24);g.scale(1,.29);g.rotate(t*8+j*.65);let r=53+10*j;g.beginPath();g.arc(0,0,r,0,4.2);g.strokeStyle=j%2?'#98fffa':'#42bcff';g.lineWidth=7;g.stroke();ellipse(r,0,3,10,'#fff');g.restore()}g.restore()
}
function spiral(x0,x1,y,t,a){
 if(a<=0)return;g.save();g.globalAlpha=a;for(let d=0;d<2;d++){for(let i=1;i<=86;i++){let u=i/86,v=(i-1)/86;let xx=q=>lerp(x0,x1,q),yy=q=>y+Math.sin(15*q-17*t+d*Math.PI)*(12+34*q);line(xx(v),yy(v),xx(u),yy(u),d?'#a6ffed':'#3bbcfa',3+6*u);if(i%8===0)ellipse(xx(u),yy(u),3,3,'white')}}g.restore()
}


let pose=idle(t),x=300,y=378,tx=817,ty=395,under=[],fx=[],ghost=0,hit=99;
 if(spec.kind==='idle'){pose=idle(t)}
 else if(spec.kind==='ranged'&&!['inferno','resonance'].includes(spec.mode)){
  let mode=spec.mode,heavy=mode==='inferno'||mode==='resonance',prep=heavy?.9:.70,release=prep+.12,arrive=heavy?prep+.84:prep+.57,finish=arrive+.38;
  if(mode==='pulse'){prep=.46;release=.57;arrive=1.02;finish=1.33}
  if(t>=.28&&t<prep)pose=t<prep*.72?'wind-up':'heat';
  if(t>=prep&&t<finish)pose='ranged';if(t>=finish&&t<finish+.19)pose='return-flap';
  let a=P(t,.24,.48,prep,release+.10);x-=18*a;y+=0;
  let move=R(t,release,arrive),active=t>=release&&t<=arrive;
  fx.push(()=>embers(x+143,y-68,t,a,'water'));
  if(mode==='fire'){let z=P(t,release-.06,release+.12,arrive+.03,arrive+.41),front=lerp(x+168,tx-46,move);
   fx.push(()=>{if(!z)return;g.save();g.globalAlpha=z;for(let j=0;j<12;j++){let xx=x+162,yy=374;for(let i=1;i<=35;i++){let u=i/35,px=lerp(x+162,front,u),py=374+Math.sin(t*19+j*1.03+u*6)*(6+u*44)+u*11;line(xx,yy,px,py,['#168ceeb0','#64defcc0','#a7ffffb8','#edffffaa'][j%4],3+u*4);xx=px;yy=py}}g.restore();surf(tx-60,512,t,arrive,.86)})}
  else if(mode==='ripple'){fx.push(()=>spiral(x+165,lerp(x+166,tx-45,move),379,t,P(t,release-.05,release+.12,arrive+.02,arrive+.29)))}
  else if(active)fx.push(()=>fireball(lerp(x+157,tx-63,move),lerp(y-3,ty-12,move),t,1,mode==='pulse'?.78:1.0));
  hit=arrive;fx.push(()=>sparkBurst(tx-48,ty-20,t,hit,'water',heavy?1.35:.9));if(heavy)fx.push(()=>sparkBurst(tx-48,ty-20,t,hit+.15,'water',1.03));
 }
 else if(spec.kind==='melee'){
  let mode=spec.mode,heavy=mode==='slam'||mode==='crash',fast=mode==='quick'||mode==='dash'||mode==='tap';
  let a=fast?.58:heavy?.96:.80,contact=fast?.91:heavy?1.26:1.15,ret=contact+.22,done=ret+.52;
  if(mode==='dash'){a=.49;contact=.76;ret=.91;done=1.44}
  let f=R(t,a,contact)*(1-R(t,ret,done)),p=P(t,.26,.52,a,a+.08);
  let amount=mode==='slash'?295:mode==='quick'||mode==='tap'?308:heavy?290:283;x=300-22*p+amount*f;
  y=378-(heavy?(mode==='crash'?110:86):47)*Math.sin(Math.PI*R(t,a,contact))*(1-R(t,ret,done));
  if(t>=.28&&t<a)pose='wind-up';if(t>=a&&t<contact)pose=mode==='quick'||mode==='tap'?'rush':(heavy?'lunge-down':'rush');if(t>=contact&&t<ret)pose=mode==='quick'?'bite-closed':heavy?'braced':mode==='dash'?'rake':'rake';if(t>=ret&&t<done)pose='return-flap';
  ghost=P(t,a,a+.09,contact,contact+.16)*.7;if(pose==='rush')y-=41;hit=contact;
  if(mode==='slash'){if(t>=a&&t<contact)pose='launch';if(t>=contact&&t<ret+.05)pose='bite-closed';fx.push(()=>{sparkBurst(tx-18,ty-28,t,hit,'water',.43);surf(tx-90,498,t,hit,.52)})}
  if(mode==='dash')fx.push(()=>{g.save();g.globalAlpha=P(t,.34,.50,.77,1.13);glow(x-61,y,155,'#2cbff1aa');streaks(x,y,t,ghost,'#98ffff');g.restore()});
  if(mode==='quick'||mode==='tap'){if(t>=contact-.12&&t<ret)pose='rake'}
  if(mode==='split'){
   if(t>=a&&t<ret)pose='strike';fx.push(()=>{fracture(tx-69,ty,t,hit,1.02);slash(tx-66,ty,t,hit,'reverse',.85)})
  }
  if(heavy){
   const crash=mode==='crash',lift=crash?.55:.64,peak=crash?1.02:.88;
   if(t>=lift&&t<peak)pose=crash?'air':'rear';
   if(t>=peak&&t<contact)pose=crash?'dive':'strike';
   if(t>=contact&&t<ret+.10)pose='impact';
   y=378-(crash?81:54)*R(t,lift,peak)*(1-R(t,peak+.03,contact));
   x=300+283*R(t,lift,contact)*(1-R(t,ret+.03,done));ghost=0;
   if(crash)fx.push(()=>surf(tx-75,510,t,contact,1.02));
  }
  if(mode==='tap'){fx.push(()=>sparkBurst(tx-65,ty-15,t,hit,'water',.65));}
  else if(mode==='breaker'){fx.push(()=>slash(tx-50,ty-16,t,hit,'normal',mode==='breaker'?1.20:1));fx.push(()=>fracture(tx-40,ty-10,t,hit,mode==='breaker'?1.12:.85));}
  else if(heavy){fx.push(()=>sparkBurst(tx-35,515,t,hit,'water',mode==='crash'?1.5:1.2));fx.push(()=>sparkBurst(tx-45,ty-12,t,hit,'water',1.0));}
  else if(mode==='dash')fx.push(()=>slash(tx-55,ty-16,t,hit,'normal',1.1));
  fx.push(()=>sparkBurst(tx-(mode==='slash'?15:50),ty-15,t,hit,'water',mode==='slash'?.42:fast?.65:1));if(heavy)fx.push(()=>{let u=C((t-hit)/.48);if(t>=hit&&u<1){g.save();g.globalAlpha=1-u;ring(tx-35,515,12+180*u,4+45*u,'#78dff5',4*(1-u)+1);g.restore()}});
 }
 else if(spec.kind==='multi'){
   hit=1.14;let m=P(t,.5,hit,1.49,2.1);x+=292*m;y-=57*Math.sin(m*Math.PI)+19*m;
   pose=t<.27?'idle-mid':t<.5?'charge':t<.95?'rush':t<1.31?'rake':t<1.58?'strike':t<2.01?'rush':t<2.23?'braced':'idle-mid';

   fx.push(()=>{slash(tx-60,ty-15,t,hit,'normal',1.22);slash(tx-52,ty-13,t,hit+.18,'reverse',1.09);sparkBurst(tx-48,ty-20,t,hit,'water',.71)});
 }
 else if(spec.mode==='resonance'){
   hit=1.69;
   pose=t<.26?'idle-mid':t<.53?'braced':t<1.21?'shield':t<1.95?'ranged':t<2.25?'braced':'idle-mid';
   fx.push(()=>{let a=P(t,.38,.81,1.72,2.13),m=R(t,1.21,hit);g.save();g.globalAlpha=a;g.translate(300+470*m,384);g.scale(1-.64*m,1);glow(0,0,191,'#27bdf23b');for(let i=0;i<5;i++){let v=t*4+i*1.25;g.beginPath();g.ellipse(0,0,193,153,.07,v,v+1.04);g.strokeStyle=i%2?'#acfff3':'#48beff';g.lineWidth=5;g.stroke();ring(0,0,189,153,'#51daff4b',2);ring(0,80*Math.sin(v),192*Math.sqrt(1-.3*Math.sin(v)**2),23,'#97edff9d',2)}g.restore();sparkBurst(tx-45,ty,t,hit,'water',1);surf(tx-50,510,t,hit,.9)})
 }
 else if(spec.kind==='howl'){
   hit=1.85;let lift=R(t,.54,1.18),fall=R(t,1.24,hit),back=R(t,2.25,2.95);
   pose=t<.26?'idle-mid':t<.54?'charge':t<1.20?'air':t<1.40?'rush':t<hit?'dive':t<2.25?'impact':t<2.86?'rush':t<3.1?'braced':'idle-mid';
   x=300+84*lift+237*fall-321*back;y=378-106*lift+106*fall-63*Math.sin(Math.PI*back);

   fx.push(()=>{whirl(305,440,t,P(t,.35,.61,.91,1.28),1.16);
   let a=P(t,1.12,1.36,1.84,2.16);g.save();g.globalAlpha=a;
   for(let j=0;j<10;j++){let u=((t*1.7+j*.1)%1)*C((t-1.12)/.63);g.save();g.translate(348+u*402,187+u*u*248);g.rotate(-.92);g.beginPath();g.ellipse(0,0,55+u*39,11+u*12,0,t*12+j,t*12+j+4.4);g.strokeStyle=j%2?'#a9ffef':'#60d9ff';g.lineWidth=2+u*3;g.stroke();g.restore()}g.restore();
   surf(tx-62,516,t,hit,1.22);sparkBurst(tx-46,ty,t,hit,'water',1.21);whirl(tx-61,413,t,P(t,hit,2.02,2.24,2.65),1.12)})
 }
 else if(spec.mode==='inferno'){
   pose=t<.28?'idle-mid':t<.66?'heat':t<1.95?'victory-settle':t<2.26?'braced':t<2.57?'flinch':'idle-mid';


   fx.push(()=>{let a=P(t,.3,.64,1.65,2.0);g.save();g.globalAlpha=a;for(let i=0;i<4;i++){let f=(t*.87+i*.25)%1;ring(300,520-272*f,160-f*50,26,'#7ff5fe',3)}g.restore();risingParticles(t,x,y,a,true);void 0;if(t>=1.95&&t<2.26)fireball(lerp(707,388,R(t,1.95,2.26)),355,t,1,.9,'fire',-1);sparkBurst(385,350,t,2.26,'fire',.8);void 0});
 }
 else if(spec.kind==='guard'){
  pose=guardFrames(t);
  let a=P(t,1.12,1.18,1.22,1.54);x-=12*a;

  fx.push(()=>sparkBurst(437,355,t,1.12,'fire',.74));

 }
 else if(spec.kind==='hit'){
  let h=.88,recoil=P(t,h,h+.12,h+.20,h+.62);x-=43*recoil;y-=12*recoil;if(t>=h&&t<h+.35)pose='flinch';else if(t>=h+.35&&t<h+.55)pose='recoil';

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.82));
 }
 else if(spec.kind==='heal'){
  pose=t>=.42&&t<1.75?'victory-settle':idle(t);let a=P(t,.30,.62,1.55,1.98);fx.push(()=>risingParticles(t,x,y,a,true));
 }
 else if(spec.kind==='win'){
  x=300;y=378;
  pose=t<.34?idle(t):t<.66?'idle-up':t<1.65?'victory':t<1.90?'victory-settle':'victory-settle';fx.push(()=>risingParticles(t,x,y,P(t,.38,.70,1.7,2.5),false));
 }
 else if(spec.kind==='lose'){
  let h=.68;

  fx.push(()=>sparkBurst(355,354,t,h,'fire',.85));
  if(t>=h&&t<.98){pose='flinch';x-=24*P(t,h,h+.12,.91,1.04)}else if(t>=.98&&t<1.63){pose='defeat-sag';y=378;}
  else if(t>=1.63){pose='defeat-rest';y=378;}
  if(t>=1.58&&t<2.05)fx.push(()=>{let u=C((t-1.58)/.47);g.save();g.globalAlpha=(1-u)*.52;for(let i=0;i<14;i++){ellipse(300+(rand(i+1)-.5)*(60+170*u),515-18*u,5+16*u,2+6*u,'#b9b0a4');}g.restore()});
 }

const k=({ 'idle-up':0,'idle-mid':18,'idle-down':6,'wind-up':1,charge:1,launch:3,'lunge-down':2,rush:2,'bite-closed':4,'return-flap':6,ranged:13,heat:12,air:14,dive:15,impact:17,rear:14,strike:16,flinch:8,recoil:6,'victory-settle':9,victory:10,'defeat-sag':1,'defeat-rest':11,rake:5,shield:7,braced:6})[pose];
return {k,x,y:y+(k===18?4:0),width:[340,384,410,386,386,376,360,360,334,337,345,388,326,386,254,313,352,341,328][k],hit,ghost,fx,under};
});

}

// Two views of the same harbour. Beacon Strait sees the tower from the water.
// The guardian's platform looks back at the quays through the lantern room.
function drawBeaconBadge(g){
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 for(let y=0;y<27;y++){
  const t=Math.round(Math.min(11,3+Math.min(y,26-y)*1.1));
  rect(16-t,3+y,t*2+1,1,'#f7ba58');
  if(y>0&&y<26)rect(17-t,3+y,t*2-1,1,'#463061')
 }
 for(const s of [-1,1])for(let k=0;k<5;k++)rect(15+s*(6+k),13-k,2,4+2*k,'#ffbf6c');
 rect(12,17,9,10,'#f2d3a3');rect(12,20,9,4,'#d4425c');
 rect(12,10,9,7,'#282043');rect(14,11,5,5,'#ffe26f');rect(15,12,3,3,'#ffffe2');
 rect(10,9,13,2,'#ed624b');rect(13,7,7,2,'#ff8f55');rect(16,4,1,3,'#fff3ad');
 rect(8,26,17,2,'#236b8b');rect(13,28,7,1,'#7af2d2')
}
function drawBeaconStrait(target,x0,y0,width,height,time,inside=false,rain=false){
 const {round,floor,min,max,abs,sqrt}=Math;
 const buffer=document.createElement('canvas');
 const w=buffer.width=max(128,min(round(width*.5),320)),h=buffer.height=max(94,min(round(height*.5),290));
 const g=buffer.getContext('2d'),x=floor(w/2),sea=round(h*(inside?.338:.345)),pier=round(h*(inside?.55:.60));
 let seed=10739;
 const rnd=n=>floor(((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*n);
 const ink='#101533',navy='#142857',deep='#322044',purple='#463461',orchid='#84659d',
  brass='#c97a46',gold='#ffcf68',cream='#fff3ae',white='#fffbe1',red='#e44a53',coral='#ff8969',
  aqua='#188e9d',foam='#91ecdf',blue='#376a9a',mist='#c2a5d1';
 function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
 function line(x,y,a,b,c,d=1){
  const count=max(abs(x-a),abs(y-b),1);
  for(let i=0;i<=count;i++)rect(x+(a-x)*i/count,y+(b-y)*i/count,d,d,c)
 }
 function oval(x,y,a,b,c){
  for(let i=-b;i<=b;i++){
   const m=round(a*sqrt(1-i*i/((b+.25)**2)));
   rect(x-m,y+i,m*2+1,1,c)
  }
 }
 function bloom(x,y,r,c){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,c);grad.addColorStop(1,'transparent');
  g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2)
 }
 // Irregular bands of stars and clouds over Duskport's steep roofs.
 const sky=rain?['#171b47','#292857','#38365d','#44517b','#5d6f92','#7e8bac','#bd9bb9']:
  ['#101533','#22204a','#32295c','#493471','#695087','#a65d89','#ff917c'];
 for(let y=0;y<=sea;y++)rect(0,y,w,1,sky[min(6,floor(y/sea*7))]);
 for(let i=0;i<w*.4;i++){
  const p=rnd(w),q=rnd(sea*.75);
  if(i%12===0){rect(p-1,q,3,1,cream);rect(p,q-1,1,3,cream)}else rect(p,q,1,1,i%3?mist:white)
 }
 const moon=round(w*(inside?.78:.24)),size=max(4,round(min(w,h)*.046)),high=round(sea*.41);
 bloom(moon,high,size*3.3,'#ffe399a6');oval(moon,high,size,size,'#ffe994');
 oval(moon,high-1,size-1,size-1,'#fff8d4');
 for(let i=0;i<16;i++){
  const p=rnd(w),q=rnd(sea*.4)+sea*.31;
  rect(p-12,q,rnd(31)+7,1,'#ad80ad');rect(p-2,q-1,rnd(14)+9,1,'#956b9d')
 }
 for(let i=0;i<w;i+=7){
  const yh=sea-3-rnd(6),y=yh-2-rnd(3);
  rect(i,yh,7,sea-yh,purple);
  line(i,yh,i+3,y,'#614472');line(i+3,y,i+6,yh,'#614472');
  for(let k=1;k<=4;k+=3)if(rnd(3))rect(i+k,yh+2,1,2,rnd(3)?gold:coral)
 }
 rect(0,sea,w,pier-sea,'#294374');
 for(let i=0;i<w*2;i++){
  const p=rnd(w),q=sea+rnd(pier-sea);
  rect(p,q,rnd(8)+1,1,['#2d5885',blue,'#4589ac','#253560'][rnd(4)])
 }
 for(let i=sea;i<pier;i+=2)rect(moon+rnd(10)-10,i,5+rnd(10),1,i%3?'#dfa281':cream);
 function boat(p,q,size){
  rect(p-size,q,size*2,2,ink);rect(p-size+2,q+2,size*2-4,1,navy);
  rect(p,q-size-3,1,size+4,ink);
  for(let i=1;i<size;i++){
   rect(p-i*.7,q-size-2+i,i*.7,1,'#b3a2c4');
   rect(p+2,q-size+i,i*.5,1,'#e59291')
  }
  rect(p+1,q-size-3,3,1,red);rect(p-4,q+3,10,1,aqua)
 }
 boat(w*.18,sea+5,6);boat(w*.82,sea+9,8);
 if(!inside){
  // Black rock breakwater and the red-striped lighthouse across the strait.
  const base=sea+round(h*.08),t=max(24,round(sea*.84)),lens=base-t+7;
  oval(x,base+2,round(w*.18),6,ink);oval(x-6,base,round(w*.1),5,purple);
  for(let j=0;j<t-8;j++){
   const b=4+floor(j*5/t);
   rect(x-b-1,lens+4+j,b*2+3,1,ink);
   const stripe=floor(j/(t*.17))%2===0;
   rect(x-b,lens+4+j,b*2+1,1,stripe?red:'#f6d09b');
   rect(x+1,lens+4+j,b,1,stripe?'#952d50':'#b7818f')
  }
  for(let i=6;i<t-8;i+=9)rect(x-2,lens+4+i,2,3,ink);
  rect(x-7,lens+3,15,2,deep);rect(x-5,lens-4,11,7,ink);
  rect(x-3,lens-3,7,5,cream);rect(x-1,lens-2,3,3,white);
  for(let i=0;i<5;i++)rect(x-6+i,lens-4-i,13-2*i,1,i<2?'#982a47':red);
  rect(x,lens-12,1,4,deep);rect(x,lens-12,4,2,coral);
  for(let j=0;j<x;j+=2)rect(x-j-2,lens-1-j*.12,2,3+j*.25,'#ffe58b66');
  bloom(x,lens,20,'#ffc963d0');
  for(let k=0;k<10;k++)rect(x+rnd(24)-16,base+6+rnd(max(2,pier-base-7)),rnd(6)+1,1,gold)
 }
 // Sextant-brass rail over a broad perspective deck.
 rect(0,pier-9,w,1,ink);rect(0,pier-8,w,1,'#397294');rect(0,pier-4,w,1,ink);
 for(let i=6;i<w;i+=15){rect(i,pier-11,3,12,ink);rect(i,pier-9,1,9,brass);rect(i,pier-11,3,1,gold)}
 rect(0,pier,w,h-pier,'#202f52');
 for(let y=pier,j=0;y<h;y+=j+5,j++){
  rect(0,y,w,1,'#121f41');rect(0,y+1,w,1,'#314469');
  const s=17+j*4;
  for(let i=x-(j%2?s*.5:0)-s*14;i<w;i+=s){
   line(i,y+2,i+1,y+j+4,'#152341');rect(i+3,y+2,s*.32,1,'#334e6b')
  }
 }
 rect(0,pier-2,w,2,'#162341');rect(0,pier-2,w,1,'#99755f');
 if(inside){
  // Copper ribs enclose the glass. The Fresnel lens hangs between two
  // counterweights and casts a narrow beam through the side windows.
  const r=min(17,round(min(w,h)*.09)),q=max(16,round(sea*.535));
  for(const dir of [-1,1]){
   const post=x+dir*round(w*.36);
   rect(post-4,0,9,pier,ink);rect(post-1,0,3,pier,purple);rect(post-2,0,1,pier,brass);
   for(const ty of [6,pier-12]){
    rect(post-5,ty,11,6,ink);rect(post-4,ty+1,9,1,brass);rect(post-4,ty+2,9,1,gold)
   }
   for(let i=0;i<w*.17;i++){
    rect(post-dir*i-1,round(w*.16-i)*.8-4,3,6,ink);
    rect(post-dir*i,round(w*.16-i)*.8,1,1,brass)
   }
   const chain=x+dir*(r+7);
   for(let j=0;j<q+6;j+=3)rect(chain,j,1,2,gold);
   rect(chain-2,q+3,5,7,ink);rect(chain-1,q+4,3,5,brass);rect(chain,q+4,1,4,gold);
  }
  for(let j=0;j<w;j++)rect(j,q-1-abs(x-j)*.085,1,3+abs(x-j)*.165,'#ffcc6c4a');
  rect(x-2,0,5,q,ink);rect(x,0,1,q,gold);
  oval(x,q,r+4,r+4,ink);oval(x,q,r+3,r+3,brass);oval(x,q,r+2,r+2,gold);
  oval(x,q,r+1,r+1,'#78415a');oval(x,q,r,r,'#152345');oval(x,q,r-2,r-2,aqua);
  for(let j=2;j<r-1;j+=3)rect(x-r+3,q-r+j+1,2*r-5,1,'#5ce6cd');
  bloom(x,q,r+12,'#ffe787db');
  for(let j=-r+2;j<=r-2;j++){
   const span=round((r-2-abs(j))*.57);
   rect(x-span,q+j,span*2+1,1,cream);
   if(span>1)rect(x-span+2,q+j,span*2-3,1,white)
  }
  rect(0,0,w,4,ink);rect(0,4,w,1,brass);
  for(const p of [5,w-9]){
   rect(p-2,0,7,pier,ink);rect(p,0,2,pier,brass);rect(p+2,0,1,pier,'#955456')
  }
 }
 const rim=round(h*.924);
 rect(0,rim,w,2,'#101b34');rect(0,rim+2,w,1,brass);
 for(let i=x%14;i<w;i+=14)rect(i,rim+5,2,1,gold);
 for(let j=-5;j<=5;j++){
  const s=6-abs(j);
  rect(x-s,rim+j,s*2+1,1,ink);
  if(s>2)rect(x-s+2,rim+j,s*2-3,1,s>4?cream:gold)
 }
 if(rain)for(let i=0;i<96;i++){
  const p=rnd(w),q=rnd(h);line(p,q,p-1,q+3,'#9fc6ff70')
 }
 target.save();target.imageSmoothingEnabled=false;
 target.drawImage(buffer,x0,y0,width,height);
 if(inside){
  const y=y0+height*.595+min(width*.19,height*.30,133)*.84;
  for(const x of [x0+width*.251,x0+width*.749]){
   target.beginPath();target.ellipse(x,y,width*.205,min(height*.055,width*.032),0,0,2*Math.PI);
   target.fillStyle='#091b30ce';target.fill();target.strokeStyle='#af9568';target.lineWidth=1.5;target.stroke()
  }
 }
 target.restore()
}
;

// ── emberfang-pose.js ──
'use strict';
// Scanborn's original Emberfang poses, clip timeline and effects.
// emberfang.js (git b2c68051c17117abd681d09940589350ad974615)
// assets/emberfang/poses.webp (git 37a577a05648c0318c17e64650959b1cabf396d8)
// Register once in the shared player. The 25 original 560 × 427 cells are intact.
function registerEmberfang(){
const names=['bite-closed','bite-open','charge','defeat-rest','defeat-sag','flinch','guard-0','guard-1','guard-2','guard-3','guard-4','idle-down','idle-mid','idle-up','launch','lunge-down','lunge-spread','ranged','recoil','return-flap','rush','settle','victory-settle','victory','wind-up'];
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>{x=clamp(x);return x*x*(3-2*x)};
const norm=s=>String(s||'').toLowerCase().trim();
const attacks={
 'ember bite':'bite','fang strike':'bite','quick jab':'jab','fire spark':'projectile',
 'surge slam':'slam','rift breaker':'breaker','signal tap':'tap','energy ripple':'ripple',
 'ember pursuit':'pursuit','cinderstep strike':'dash','guard split':'split','pulse rush':'pulse',
 'inferno burst':'inferno','resonance burst':'resonance','titan crash':'crash','cinderheart rush':'signature'
};
const clip=(frames,duration,drift=0)=>({frames,duration,drift});
const clips={
 bite:clip([[0,'wind-up'],[85,'charge'],[155,'launch'],[220,'lunge-spread'],[280,'bite-open'],[340,'bite-closed'],[470,'recoil'],[620,'return-flap'],[850,'settle']],1020,1),
 jab:clip([[0,'wind-up'],[120,'launch'],[265,'bite-open'],[340,'bite-closed'],[445,'return-flap']],720,.80),
 projectile:clip([[0,'wind-up'],[100,'charge'],[220,'ranged'],[520,'return-flap']],820,0),
 slam:clip([[0,'charge'],[110,'lunge-spread'],[235,'lunge-down'],[340,'lunge-down'],[510,'return-flap']],1000,.85),
 breaker:clip([[0,'wind-up'],[155,'rush'],[340,'lunge-down'],[515,'return-flap']],940,.86),
 tap:clip([[0,'wind-up'],[130,'launch'],[340,'lunge-down'],[470,'return-flap']],720,.65),
 ripple:clip([[0,'wind-up'],[100,'charge'],[200,'ranged'],[590,'return-flap']],940,0),
 pursuit:clip([[0,'charge'],[100,'rush'],[340,'lunge-down'],[455,'return-flap'],[540,'rush'],[680,'lunge-down'],[810,'return-flap']],1100,.9),
 dash:clip([[0,'wind-up'],[100,'rush'],[340,'lunge-down'],[445,'return-flap']],750,1),
 split:clip([[0,'charge'],[170,'rush'],[340,'lunge-down'],[550,'return-flap']],930,.88),
 pulse:clip([[0,'charge'],[150,'ranged'],[480,'return-flap']],720,0),
 inferno:clip([[0,'wind-up'],[100,'charge'],[220,'ranged'],[800,'return-flap']],1100,0),
 resonance:clip([[0,'charge'],[220,'ranged'],[760,'return-flap']],1050,0),
 crash:clip([[0,'wind-up'],[100,'lunge-spread'],[270,'lunge-down'],[340,'lunge-down'],[620,'return-flap']],1200,1),
 signature:clip([[0,'charge'],[180,'rush'],[340,'lunge-down'],[550,'return-flap'],[700,'rush'],[870,'bite-open'],[1000,'bite-closed'],[1190,'recoil'],[1330,'return-flap']],1540,1),
 cinematic:clip([[0,'wind-up'],[330,'charge'],[620,'rush'],[970,'lunge-down'],[1150,'return-flap'],[1450,'rush'],[1850,'bite-open'],[2100,'bite-closed'],[2340,'recoil'],[2550,'return-flap']],2800,1),
 guard:clip([[0,'guard-0'],[90,'guard-1'],[180,'guard-2'],[260,'guard-3'],[340,'guard-4'],[900,'guard-3'],[1040,'guard-2'],[1160,'guard-1'],[1280,'guard-0']],1450),
 block:clip([[0,'guard-3'],[60,'guard-4'],[500,'guard-3'],[620,'guard-2'],[730,'guard-1'],[850,'guard-0']],1000),
 heal:clip([[0,'idle-mid'],[150,'victory-settle'],[880,'return-flap']],1100),
 hit:clip([[0,'flinch'],[210,'recoil'],[390,'return-flap']],550),
 victory:clip([[0,'idle-up'],[250,'victory'],[1350,'idle-down'],[1550,'victory-settle']],2400),
 defeat:clip([[0,'flinch'],[310,'defeat-sag'],[1020,'defeat-rest']],2100)
};
function poseAt(c,t){let result=c.frames[0][1];for(const [at,p] of c.frames){if(at>t)break;result=p;}return result;}
function effect(g,title,t,dx,dy,draw){
 const key=attacks[norm(title)];if(!key)return false;
 const C='#ff914b',hot='#ffe4a2',bright='#fff8d7',side=dx<0?1:-1;
 const ring=(x,y,rx,ry,col,width)=>{g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,Math.PI*2);g.strokeStyle=col;g.lineWidth=width;g.stroke();};
 const glow=(x,y,r,col)=>{const a=g.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,'transparent');g.fillStyle=a;g.fillRect(x-r,y-r,2*r,2*r);};
 const line=(x,y,X,Y,col,width)=>{g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.strokeStyle=col;g.lineWidth=width;g.stroke();};
 const burst=(at,size=1)=>{const u=(t-at)/.56;if(u<0||u>=1)return;g.save();g.globalAlpha=1-u;glow(0,-5,65*size,'#ff7a3d88');ring(0,-5,(12+68*u)*size,(8+47*u)*size,C,2.5);for(let i=0;i<22;i++){const a=i*2.39996,r=(12+u*(38+i%5*9))*size,x=r*Math.cos(a),y=r*Math.sin(a)*.75;line(x,y,x+9*Math.cos(a),y+9*Math.sin(a),i%3?C:bright,2);}g.restore();};
 const slash=(at,reverse=1)=>{let u=(t-at)/.29;if(u<-.25||u>1)return;g.save();g.globalAlpha=Math.sin(Math.PI*clamp((u+.25)/1.25));g.scale(side*reverse,1);g.rotate(-.35+u*.6);let d=g.createLinearGradient(-56,-56,57,57);d.addColorStop(0,'transparent');d.addColorStop(.45,C);d.addColorStop(.65,bright);d.addColorStop(1,'transparent');g.fillStyle=d;g.beginPath();g.moveTo(-62,-43);g.quadraticCurveTo(15,-95,66,-35);g.quadraticCurveTo(0,-42,-62,62);g.quadraticCurveTo(-24,-4,-62,-43);g.fill();g.restore();};
 const bite=()=>{const f=Math.min(31,Math.floor(t<.44?t/.44*7:7+(t-.44)/.56*24));draw.fangs(f/20,0,0,0,.412);return true;};
 g.save();g.globalCompositeOperation='screen';
 try{
  if(key==='bite'||key==='jab'||key==='signature'){if(!bite())return false;burst(.44,key==='signature'?1.1:.78);return true;}
  if(['projectile','pulse','ripple','resonance','inferno'].includes(key)){
   const f=ease(t/.44),x=dx*(1-f),y=dy*(1-f)-7;
   if(t<.44){
    if(key==='ripple'||key==='resonance'){for(let i=0;i<4;i++){const z=(t*4+i/4)%1;ring(x-side*i*9,y,12+z*24,18+z*29,i%2?C:hot,3*(1-z)+1);}}
    else if(key==='inferno'){const grad=g.createLinearGradient(dx,dy,x+side*40,y);grad.addColorStop(0,hot);grad.addColorStop(.55,C);grad.addColorStop(1,'transparent');for(let i=0;i<3;i++){g.strokeStyle=grad;g.lineWidth=22-i*6;g.beginPath();g.moveTo(dx,dy);g.quadraticCurveTo((dx+x)/2,y+Math.sin(t*65+i)*12,x+side*28,y);g.stroke();}}
    else{glow(x,y,36,'#ff6a2366');g.fillStyle=hot;g.beginPath();g.ellipse(x,y,19,13,0,0,Math.PI*2);g.fill();for(let i=0;i<12;i++)line(x-side*i*5,y+Math.sin(i*2+t*30)*8,x-side*(i*5+8),y+Math.sin(i*2+t*30)*8,C,1.8);}
   }
   burst(.44,key==='inferno'||key==='resonance'?1.3:1);return true;
  }
  if(['pursuit','dash','breaker','split'].includes(key)){slash(.44);if(key==='pursuit'){slash(.8,-1);burst(.79,.8);}if(key==='breaker'||key==='split'){let u=(t-.44)/.4;if(u>=0&&u<1){g.globalAlpha=1-u;ring(0,0,49+u*18,63+u*13,hot,2.5);for(let i=0;i<8;i++){let a=i*Math.PI/4;line(42*Math.cos(a),52*Math.sin(a),68*Math.cos(a+.16),76*Math.sin(a+.16),bright,2);}}}burst(.44);return true;}
  burst(.44,key==='crash'?1.4:key==='slam'?1.15:.75);return true;
 }finally{g.restore();}
}

// Convert the shared 340 ms impact clock to the owner's clip times. The
// player's signature, guard, reactions and final poses have separate clocks.
const titles=['Idle','Ember Bite','Fire Spark','Quick Jab','Surge Slam','Rift Breaker',
 'Signal Tap','Energy Ripple','Ember Pursuit','Cinderstep Strike','Guard Split',
 'Pulse Rush','Inferno Burst','Resonance Burst','Titan Crash','Cinderheart Rush',
 'Guard','Taking Damage','Healing / Support','Victory','Defeat'];
const modes=['idle',...titles.slice(1,15).map(t=>attacks[norm(t)]),'cinematic',
 'guard','hit','heal','victory','defeat'];
const aliases={1:['Fang Strike'],8:['Razor Arc'],9:['Flash Strike']};
const clocks={16:[0,505],17:[.88,500],18:[0,505],19:[0,800],20:[.68,850]};
const moves=titles.map((name,i)=>{
 const mode=modes[i],ms=clips[mode]?.duration||1000;
 const contact=i===15?2.05:.34,rate=i===15?740:410;
 const duration=!i?2:clocks[i]?clocks[i][0]+ms/clocks[i][1]:contact+(ms-contact*1000)/rate;
 return {i,name,mode,duration,contact,rate,aliases:aliases[i]||[]}
});
window.ScanbornStills.register('Emberfang',moves,names,names.map(()=>[560,427]),(move,t,g,draw)=>{
 const {i,mode:key,contact,rate}=move;
 const dt=!i?t*1000:clocks[i]?(t-clocks[i][0])*clocks[i][1]:
  t<=contact?t*1000:contact*1000+(t-contact)*rate;
 const c=clips[key],fx=[];
 let pose=i?poseAt(c,dt):['idle-up','idle-mid','idle-down','idle-mid'][Math.floor(dt/125)%4];
 let x=300,y=i?402:402+4*Math.sin(dt/210);
 if(c?.drift){
  const at=key==='cinematic'?970:340,back=key==='cinematic'?1150:at+145;
  let f=ease((dt-125)/(at-125))*(1-ease((dt-back)/350));
  if(key==='pursuit')f=Math.max(f,ease((dt-525)/155)*(1-ease((dt-780)/245)));
  if(key==='cinematic')f=Math.max(f,ease((dt-1450)/650)*(1-ease((dt-2330)/350)));
  x+=517*.62*c.drift*f;
  if(key==='slam'||key==='crash')y-=30*Math.sin(Math.PI*ease(dt/at))*(1-ease((dt-at)/200))
 }
 if(key==='hit')x-=35*(1-ease(dt/490));
 if(key==='victory')y-=37*ease(dt/370)*(1-ease((dt-1200)/400));
 if(key==='defeat')y+=39*ease((dt-310)/710);
 const add=(title,elapsed)=>{
  if(elapsed<0||elapsed>1100)return;
  const progress=elapsed<=340?.44*elapsed/340:.44+.56*(elapsed-340)/760;
  fx.push(()=>{
   g.save();g.translate(817,362);g.scale(1.85,1.85);
   effect(g,title,progress,-517/1.85,0,draw);g.restore();
  });
 };
 if(i===15){add('Ember Pursuit',dt-620);add(move.name,dt-1750)}
 else if(i&&i<15)add(move.name,dt);
 return {k:names.indexOf(pose),x,y,width:440,ghost:0,fx,under:[]};
});
}
;
