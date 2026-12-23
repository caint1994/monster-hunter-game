// Coralith: 19 visually checked rigid battle poses; original portrait retained.
// Two coral gauntlets and two legs, with separate cosmetic coral growth and tube bubbles.
window.ScanbornStills?.register('Coralith',[
 {"name":"Idle","kind":"idle","duration":1.8},
 {"name":"Fin Jab","kind":"melee","duration":2.4,"mode":"impact","contact":1.09,"aliases":["Coral Cut"]},
 {"name":"Brine Shot","kind":"ranged","duration":2.6,"mode":"brine","contact":1.29,"aliases":["Coral Spray"]},
 {"name":"Quick Jab","kind":"melee","duration":1.95,"mode":"quick","contact":0.78},
 {"name":"Surge Slam","kind":"melee","duration":2.7,"mode":"slam","contact":1.38},
 {"name":"Rift Breaker","kind":"melee","duration":2.55,"mode":"breaker","contact":1.09},
 {"name":"Signal Tap","kind":"melee","duration":2,"mode":"tap","contact":0.78},
 {"name":"Energy Ripple","kind":"ranged","duration":2.6,"mode":"wave","contact":1.29},
 {"name":"Coral Shear","kind":"sweep","duration":3,"mode":"shear","contact":1.24,"aliases":["Razor Arc"]},
 {"name":"Flash Strike","kind":"melee","duration":2.1,"mode":"dash","contact":0.66},
 {"name":"Coral Bastion","kind":"melee","duration":2.8,"mode":"bastion","contact":1.09,"aliases":["Guard Split"]},
 {"name":"Pulse Rush","kind":"ranged","duration":2.35,"mode":"rush","contact":0.86},
 {"name":"Coral Rush","kind":"melee","duration":2.4,"mode":"coral","contact":1.43},
 {"name":"Resonance Burst","kind":"ranged","duration":3,"mode":"resonance","contact":1.54},
 {"name":"Titan Crash","kind":"melee","duration":3.1,"mode":"crash","contact":1.38},
 {"name":"Reef Lancer","kind":"signature","duration":3.8,"mode":"signature","contact":1.85},
 {"name":"Guard","kind":"guard","duration":2.8,"mode":"guard"},
 {"name":"Taking Damage","kind":"hit","duration":2.4},
 {"name":"Healing / Support","kind":"heal","duration":2.4},
 {"name":"Victory","kind":"win","duration":3},
 {"name":"Defeat","kind":"lose","duration":3.4}
],["alert","crouch","bound","run","lunge","focus","shield","recoil","tired","proud","cheer","rest","charge","release","rear","dodge","gravity","pounce","landing"],[[422,442],[439,427],[432,442],[398,442],[442,413],[394,442],[394,442],[435,442],[363,442],[376,442],[375,442],[387,442],[384,442],[423,442],[360,442],[442,415],[422,442],[419,442],[412,442]],function frame(spec,t,g,draw){
 const {R,P,lerp,rand,TAU,path,ellipse,ring,glow,line}=draw;
 const palette=['#e62d75','#ff689d','#ffaccd','#981748','#64e6d3','#d8fff6'];
 const idle=t=>t%1.8<1.43?0:5;
 let k=idle(t),x=300,y=378-1.3*Math.sin(t*TAU/1.8),hit=99,fx=[],under=[];
 const {mode:m}=spec;
 function bubble(X,Y,r,a=1){
  if(a<=0||r<=0)return;
  g.save();g.globalAlpha*=a;ellipse(X,Y,r,r,'#6ce4f42e');ring(X,Y,r,r,'#bdf9f7d2',1.7);
  ellipse(X-r*.29,Y-r*.3,r*.18,r*.11,'#ffffffd9');g.restore();
 }
 function coral(X,Y,h,a,rot=0,variant=0,wide=1){
  if(h<1||a<=0)return;
  g.save();g.translate(X,Y);g.rotate(rot);g.scale(h/100*wide,h/100);g.globalAlpha*=a;
  const d=variant%2?'M-15 0 Q-19 -17 -14 -28 L-42 -55 Q-50 -62 -45 -68 Q-39 -76 -29 -68 L-11 -49 L-12 -86 Q-12 -98 -2 -99 Q8 -100 10 -87 L10 -70 L26 -87 Q35 -93 42 -85 Q47 -77 39 -69 L14 -43 L14 -25 L34 -40 Q46 -48 52 -39 Q57 -30 47 -23 L19 -8 L20 0Z':'M-14 0 L-15 -30 L-35 -44 Q-44 -50 -40 -58 Q-37 -66 -27 -61 L-10 -48 L-9 -72 L-23 -85 Q-31 -93 -22 -99 Q-14 -104 -7 -93 L3 -83 L8 -95 Q15 -106 24 -99 Q31 -93 25 -84 L13 -66 L16 -48 L39 -64 Q50 -72 56 -61 Q60 -52 50 -46 L21 -28 L18 0Z';
  path(d,palette[0],palette[3],2.7);
  path('M-10 -4 L-9 -32 L-24 -49 L-9 -40 L1 -66 L3 -79 L10 -70 L3 -49 L7 -34 L24 -46 L9 -24 L9 -4Z',palette[1]);
  path('M-9 -33 L-5 -47 L1 -59 L1 -36 L-5 -20Z',palette[2]);
  g.restore();
 }
 function cluster(X,Y,h,t,a,n=5){
  for(let j=0;j<n;j++){let o=j-(n-1)/2;coral(X+o*h*.27,Y+Math.abs(o)*3,h*(1-.16*Math.abs(o)),a,o*.16,j,.87);}
 }
 function burst(X,Y,t,at,mag=1){
  const u=(t-at)/.66;if(u<0||u>=1)return;
  g.save();g.translate(X,Y);g.scale(mag,mag);g.globalAlpha=1-u;
  ring(0,0,16+105*u,12+73*u,'#92ffec',3.2);glow(0,0,66*(1+u),'#4edac68a');
  for(let j=0;j<12;j++){let r=(18+102*u)*(.55+.45*rand(j)),a=j*TAU/12+rand(j+19),xx=r*Math.cos(a),yy=r*Math.sin(a)*.77;
   coral(xx,yy,10+(j%3)*5,1,a+2*u,j,.77);bubble(xx+4,yy-12,4+j%4,.74);}
  g.restore();
 }
 function water(X,Y,t,a,rad=52){
  if(a<=0)return;g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,0,rad*1.6,'#5aebd96c');ring(0,0,rad,rad*.74,'#d7fff5',3);
  for(let j=0;j<9;j++){let th=j*TAU/9+t*2.5;bubble(Math.cos(th)*rad,Math.sin(th)*rad*.7,5+j%4,.8);}
  g.restore();
 }
 function vents(t,a){
  if(a<=0)return;
  const [h1,h2]=k===5?[[-91,386],[88,389]]:[[-106,389],[108,408]];
  for(let j=0;j<10;j++){const p=((t*.8+j*.173)%1+1)%1;const [X,Y]=j%2?h1:h2;
   bubble(x+X+(j%3-1)*12+Math.sin(t*1.5+j)*10*p,y-378+Y-p*52,3+p*3,Math.sin(Math.PI*p)*a);}
 }
 function barrier(X,Y,t,a,large=false){
  if(a<=0)return;
  g.save();g.translate(X,Y);g.globalAlpha=a;glow(0,-28,124,'#49d8ba53');
  path('M28 -126 Q130 -100 145 -17 Q145 61 66 110 Q94 46 91 -17 Q90 -79 28 -126Z','#33c7b13c','#baffec',4);
  for(let i=0;i<(large?6:4);i++){let o=i-2.3;coral(55+o*30,114+Math.abs(o)*2,large?94:65,.94,o*.19,i,.8);}
  for(let j=0;j<8;j++){let a=t*1.6+j*TAU/8;bubble(76+42*Math.cos(a),-14+94*Math.sin(a),4+j%3,.83);}
  g.restore();
 }
 function renew(X,Y,t,a){if(a<=0)return;g.save();g.globalAlpha=a;glow(X,Y,99,'#67e7cb66');for(let j=0;j<14;j++){let u=(t*.65+rand(j+51))%1,th=j*TAU/14+t*.65;bubble(X+Math.cos(th)*(55+j%4*15),Y+90-u*190,4+5*Math.sin(Math.PI*u),Math.sin(Math.PI*u));}g.restore();}
 if(spec.kind==='idle'){fx.push(()=>vents(t,.74));}
 else if(spec.kind==='melee'||spec.kind==='sweep'){
  hit=spec.contact;
  const heavy=m==='slam'||m==='crash'||m==='coral'||m==='breaker',quick=m==='quick'||m==='dash'||m==='tap',guarding=m==='bastion';
  const start=quick?.17:.32,u=R(t,start,hit),v=R(t,hit+.19,spec.duration-.18);
  x+=(guarding?150:heavy?303:285)*(u-v);y-=(heavy?19:10)*Math.sin(Math.PI*u)+7*Math.sin(Math.PI*v);
  k=t<.13?0:t<start?(m==='dash'?15:m==='coral'?16:1):t<hit-.24?(heavy?14:quick?3:2):t<hit+.17?(guarding?6:heavy?17:4):t<hit+.36?18:v<.75?3:18;
  if(guarding&&t>=hit+.17&&t<hit+.67)k=6;
  fx.push(()=>{
   const a=P(t,hit-.10,hit+.06,hit+.20,hit+.55),X=guarding?x+90:767,Y=guarding?388:401;
   if(m==='shear'){coral(X-17,Y+52,112*a,a,-.72,0);coral(X+22,Y+49,97*a,a,.68,1);}
   else if(guarding)barrier(x+4,385,t,P(t,hit-.22,hit+.05,hit+.53,hit+.90),true);
   else if(heavy)cluster(X,Y+109,105*a,t,a,m==='crash'?6:5);
   else coral(X+2,Y+34,62*a,a,-.76,1,.77);
   burst(765,401,t,hit,heavy?1.25:.85);
  });
 }else if(spec.kind==='ranged'){
  hit=spec.contact;
  const start=m==='rush'?.24:.43,u=R(t,start,hit),a=P(t,start-.13,start+.16,hit+.02,hit+.23);
  k=t<.13?0:t<start?12:t<hit+.18?13:t<hit+.42?5:18;
  under.push(()=>water(x-6,351,t,P(t,.15,.32,start,hit),56));
  fx.push(()=>{
   if(m==='wave'||m==='resonance'){
    for(let j=0;j<3;j++)water(lerp(430,768,u)-j*33,lerp(394,401,u)+j*10,t+j*.2,a,30+j*11);
   }else{
    for(let j=0;j<5;j++){let p=Math.max(0,u-j*.065),X=lerp(435,767,p),Y=lerp(385,401,p)+(j-2)*12;let r=13+6*p; bubble(X,Y,r,a);coral(X,Y+r*.45,r*1.25,a,-1.12+j*.04,j,.83);}
   }
   burst(765,401,t,hit,m==='resonance'?1.25:.86);
  });
 }else if(spec.kind==='signature'){
  // Reef Lancer: a sequential eruption of reef branches ending in a tall coral lance.
  hit=spec.contact;
  k=t<.20?0:t<.65?5:t<1.02?12:t<1.42?14:t<hit+.35?13:t<2.51?16:t<3.14?18:0;
  x+=25*P(t,.7,1.41,2.30,3.13);y-=7*P(t,.72,1.35,1.53,1.98);
  under.push(()=>water(x-4,350,t,P(t,.25,.7,1.52,2.1),87));
  fx.push(()=>{
   for(let j=0;j<6;j++){const st=.60+j*.145,en=hit-.57+j*.10,p=R(t,st,en),a=p*(1-R(t,hit+.34+j*.025,hit+.94+j*.045)),X=440+(j+1)*51;
    coral(X,501,(57+j*17)*p,a,-.16+j*.053,j,.87);
    for(let z=0;z<3;z++)bubble(X+(z-1)*15,486-(47+j*14)*p-z*9,5+z,a*.8);
   }
   const p=R(t,hit-.5,hit),a=p*(1-R(t,hit+.38,hit+1.09));coral(767,509,196*p,a,-.05,0,1);
   water(768,395,t,P(t,hit-.20,hit+.02,hit+.29,hit+.67),86);burst(765,401,t,hit,1.45);
  });
 }else if(spec.kind==='guard'){
  k=t<.25||t>2.13?0:6;x-=8*P(t,.95,1.12,1.26,1.48);
  fx.push(()=>{barrier(x+7,383,t,P(t,.22,.55,1.78,2.07),false);burst(x+145,402,t,1.12,.45);});
 }else if(spec.kind==='hit'){
  const u=P(t,.88,.98,1.12,1.48);x-=35*u;y-=7*u;
  if(t>=.88&&t<1.18)k=7;else if(t>=1.18&&t<1.48)k=8;
 }else if(spec.kind==='heal'){
  k=t>=.22&&t<.65?5:t>=.65&&t<1.55?12:t>=1.55&&t<1.90?9:idle(t);
  fx.push(()=>renew(x,371,t,P(t,.14,.48,1.56,1.98)));
 }else if(spec.kind==='win'){
  y-=8*P(t,.39,.79,1.02,1.59);k=t<.27?0:t<.75?9:t<1.55?10:9;
  fx.push(()=>renew(x,367,t,P(t,.42,.73,1.66,2.48)));
 }else if(spec.kind==='lose'){
  if(t>=.68&&t<.98){k=7;x-=19*P(t,.68,.8,.91,1.04);}
  else if(t>=.98&&t<1.48)k=8;
  else if(t>=1.48){k=11;y=378+7*R(t,1.48,2.4);}
 }
 return {k,x,y,width:[296,294,290,269,330,277,276,305,249,264,263,259,269,296,252,306,293,294,281][k],rightInset:[148,147,145,135,165,139,138,153,125,132,132,130,135,148,126,153,147,147,141][k],hit,ghost:0,fx,under};
});
