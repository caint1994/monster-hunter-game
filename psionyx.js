// Psionyx: 18 illustrated action poses plus the original neutral portrait.
// Psychic shards and gravity visuals are cosmetic; battle rules unchanged.
window.ScanbornStills?.register('Psionyx',[
 {"name":"Idle","kind":"idle","duration":1.7},
 {"name":"Orb Bump","kind":"melee","duration":2.4,"mode":"orb","contact":1.09},
 {"name":"Star Flicker","kind":"ranged","duration":2.6,"mode":"star","contact":1.29},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"ripple","contact":1.29},
 {"name":"Razor Arc","kind":"sweep","duration":3,"mode":"razor","contact":1.24},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Guard Split","kind":"melee","duration":2.8,"mode":"split","contact":1.09},
 {"name":"Mindflash","kind":"ranged","duration":2.35,"mode":"mindflash","contact":0.86},
 {"name":"Starfall Shift","kind":"heal","duration":2.4,"mode":"starfall"},
 {"name":"Mindshift","kind":"ranged","duration":3,"mode":"mindshift","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Gravity Ripple","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[440,442],[442,363],[442,375],[442,300],[442,340],[442,316],[442,375],[376,439],[442,283],[406,442],[442,408],[442,233],[410,442],[442,389],[377,442],[442,299],[442,363],[442,295],[442,332]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const purple=['#f8ddff','#db91ff','#a75aff','#7736c7','#e197ff','#a8a5ff'];
 const idle=t=>t%1.9<1.55?0:12;
 let k=idle(t),x=300,y=378,hit=99,ghost=0,fx=[],under=[];
 const {mode:m}=spec;
 function gem(X,Y,a=1,size=1,angle=0){
  if(a<=0)return;g.save();g.translate(X,Y);g.rotate(angle);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,38,'#b35dff6a');path('M-38 0 L7 -18 38 -5 8 18 Z','#713ca8','#e9b9ff',1.6);
  path('M-38 0 L7 -18 8 18 Z','#b36ee8',null);path('M7 -18 L8 18 38 -5 Z','#40235f',null);
  path('M-38 0 L12 -3 38 -5 L8 18 Z','#d08bfa95',null);g.restore();
 }
 function burst(X,Y,time,at,size=1){
  const u=(time-at)/.62;if(u<0||u>=1)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=1-u;
  glow(0,0,66+38*u,'#d188ff9b');
  for(let j=0;j<18;j++){
   const th=j*TAU/18+rand(j),r=17+(80+rand(j+5)*64)*u;
   const xx=Math.cos(th)*r,yy=Math.sin(th)*r*.8;
   g.save();g.translate(xx,yy);g.rotate(th);const sz=(5+rand(j+30)*9)*(1-.45*u);
   path('M'+(-sz)+' 0 L0 '+(-sz*.32)+' L'+sz+' 0 L0 '+sz*.32+'Z',purple[j%6],null);g.restore();
  }
  for(let j=0;j<3;j++)ring(0,0,14+u*(74+j*26),12+u*(52+j*18),purple[j],2.5);
  g.restore();
 }
 function orbit(X,Y,time,a,size=1){
  if(a<=0)return;g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,82,'#b05eff6b');
  for(let j=0;j<3;j++){g.save();g.rotate(time*1.1+j*TAU/3);ring(0,0,88,36,purple[j+1],2.7);g.restore();}
  for(let i=0;i<5;i++){
   const th=i*TAU/5+time*2.75;
   ellipse(Math.cos(th)*86,Math.sin(th)*52,5,4,purple[i]);
  }g.restore();
 }
 function implosion(X,Y,time,at,size=1){
  const a=P(time,at-.67,at-.42,at+.14,at+.68);if(a<=0)return;
  const u=R(time,at-.62,at),rad=lerp(132,33,u);
  g.save();g.translate(X,Y);g.scale(size,size);g.globalAlpha=a;
  glow(0,0,rad+42,'#ae75ffb9');ellipse(0,0,rad*.5,rad*.5,'#281345c9');
  for(let j=0;j<4;j++){g.save();g.rotate(j*Math.PI/4+time*.6);ring(0,0,rad*(1+j*.17),rad*.46,purple[j],3.1);g.restore();}
  for(let j=0;j<5;j++){const th=time*3+j*TAU/5;gem(Math.cos(th)*rad,Math.sin(th)*rad*.7,1,.57,time+j);}
  g.restore();
 }
 function beam(X,Y,xx,yy,a,wide=1){
  if(a<=0)return;g.save();g.globalAlpha=a;g.lineCap='round';
  line(X,Y,xx,yy,'#ac69ff70',25*wide);line(X,Y,xx,yy,'#e29affc0',11*wide);line(X,Y,xx,yy,'#fff0ff',3*wide);g.restore();
 }
 function shield(X,Y,time,a){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;
  path('M60 -106 L133 -70 143 14 92 92 34 110 -19 61 -35 -21 -7 -80 Z','#a565f43d','#f1c4ff',3);
  for(let j=0;j<5;j++){const th=time*2.1+j*TAU/5;gem(54+Math.cos(th)*79,Math.sin(th)*95,.9,.38,th);}
  ring(55,0,92,119,'#dcc1ff99',2);g.restore();
 }
 function restore(X,Y,time,a){
  if(a<=0)return;g.save();g.globalAlpha=a;glow(X,Y,100,'#c89fff7a');
  for(let j=0;j<14;j++){
   const u=(time*.66+rand(j))%1,th=j*TAU/14+time;
   const px=X+Math.cos(th)*(43+42*rand(j+4)),py=Y+68-u*174;
   g.globalAlpha=a*Math.sin(Math.PI*u);ring(px,py,4,4,'#f4ddff',2);
  }g.restore();
 }
 if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;
  const heavy=m==='slam'||m==='crash',quick=m==='quick'||m==='dash',start=quick?.17:.36;
  const u=R(t,start,hit),v=R(t,hit+.18,spec.duration-.18);
  x+= (heavy?333:302)*(u-v);y-=(heavy?90:34)*Math.sin(Math.PI*u)+20*Math.sin(Math.PI*v);
  k=t<.14?0:t<start?(m==='dash'?15:1):t<hit-.23?(heavy?14:2):t<hit+.14?(heavy?17:m==='razor'?4:m==='orb'?13:4):t<hit+.36?18:v<.74?3:18;
  ghost=P(t,start,start+.14,hit,hit+.16)*(m==='dash'?.7:.4);
  fx.push(()=>{
   const a=P(t,start,start+.13,hit+.04,hit+.24);
   if(m==='orb'){gem(lerp(x+85,768,u),lerp(314,388,u),a,1.1,t*3);}
   else if(m==='razor'||m==='breaker'||m==='split'){
    const q=P(t,hit-.12,hit+.06,hit+.18,hit+.48);if(q>0){g.save();g.translate(766,384);g.rotate(-.6+R(t,hit-.12,hit+.4)*1.35);g.globalAlpha=q;
     path('M-92 -50 Q-24 -110 97 46 Q-5 -16 -92 -50Z','#dda2ff','#fff1ff',2.3);g.restore();}
   }else orbit(x+60,366,t,a,.58);
   burst(766,384,t,hit,heavy?1.4:.86);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;const start=m==='mindflash'?.25:.48,u=R(t,start,hit),a=P(t,start-.12,start+.13,hit+.02,hit+.25);
  k=t<.12?0:t<start?(m==='mindflash'?5:12):t<hit+.18?13:t<hit+.38?16:18;
  under.push(()=>orbit(x,343,t,P(t,.12,.35,start,hit),.62));
  fx.push(()=>{
   if(m==='mindflash')beam(405,325,lerp(405,768,u),383,a,1.2);
   else if(m==='mindshift')implosion(770,384,t,hit,1.06);
   else{
    const n=m==='star'?5:m==='ripple'?3:1;
    for(let j=0;j<n;j++)gem(lerp(425,772,u)-j*18,lerp(316,384,u)+Math.sin(j*2.1+t*8)*24,a,.6,t*4+j*.35);
   }
   burst(769,384,t,hit,m==='mindshift'?1.3:.86);
  });
 }else if(spec.kind==='signature'){
  // Gravity Ripple: crystal charge, concentrated forward attack, a rotating gravity well.
  hit=spec.contact;const u=R(t,.86,hit),v=R(t,hit+.25,3.28);
  x+=172*(u-v);y-=68*Math.sin(Math.PI*u)+12*Math.sin(Math.PI*v);
  k=t<.24?0:t<.82?12:t<1.27?16:t<hit-.19?2:t<hit+.23?13:t<hit+.53?17:v<.75?3:18;
  ghost=P(t,.9,1.16,hit,hit+.26)*.54;
  under.push(()=>orbit(x,337,t,P(t,.2,.51,1.28,1.76),1.04));
  fx.push(()=>{const a=P(t,.55,.8,1.65,hit+.25);
   for(let j=0;j<5;j++){const q=R(t,.94+j*.055,hit);gem(lerp(x+35,767,q),lerp(305+Math.sin(j*2)*54,384,q),a,.69,t*2+j);}
   implosion(767,384,t,hit,1.45);burst(767,384,t,hit,1.55);
   });
 }else if(spec.kind==='guard'){
  k=t<.27||t>2.13?0:6;x-=11*P(t,.95,1.12,1.26,1.48);
  fx.push(()=>{shield(x+20,348,t,P(t,.25,.55,1.73,2.06));burst(454,381,t,1.12,.55);});
 }else if(spec.kind==='hit'){
  const h=.88,u=P(t,h,h+.10,h+.22,h+.58);x-=39*u;y-=16*u;
  if(t>=h&&t<h+.30)k=7;else if(t>=h+.30&&t<h+.55)k=8;
 }else if(spec.kind==='heal'){
  k=t>=.30&&t<1.65?9:idle(t);fx.push(()=>restore(x,355,t,P(t,.18,.48,1.56,1.96)));
 }else if(spec.kind==='win'){
  y-=40*P(t,.37,.79,1.02,1.58);k=t<.28?0:t<.76?9:t<1.52?10:9;
  fx.push(()=>restore(x,333,t,P(t,.4,.68,1.68,2.45)));
 }else if(spec.kind==='lose'){
  const h=.68;if(t>=h&&t<.98){k=7;x-=20*P(t,h,h+.12,.91,1.04);}
  else if(t>=.98&&t<1.48)k=8;
  else if(t>=1.48){k=11;y=378+8*R(t,1.48,2.4);}
 }
 return {k,x,y,width:[308,314,313,354,329,333,318,263,328,306,323,373,293,327,282,329,335,342,339][k],rightInset:[154,150,156,174,164,149,155,120,149,153,154,178,130,154,133,164,154,171,160][k],hit,ghost,fx,under};
});
