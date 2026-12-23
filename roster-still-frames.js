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
