// Move art for the original roster. These are two paint passes sampled by the
// existing animation clock. They have no sprite, timeline or gameplay state.
(() => {
'use strict';
const palettes = {
 fire:    ['#fffce3','#ffe05c','#ff8418','#be2336','#ff4630'],
 water:   ['#f4ffff','#91fcff','#16bced','#1356b6','#47e7c9'],
 earth:   ['#fff7d6','#ffc86a','#bc6a32','#4b2635','#ff9140'],
 electric:['#ffffeb','#fff477','#ffb416','#a9440d','#54d9ff'],
 leaf:    ['#ffffd8','#d0ff66','#58cd4e','#145758','#ffd873'],
 frost:   ['#ffffff','#c1fcff','#5dc8ff','#355ab2','#aceeff'],
 wind:    ['#f1ffff','#acfff0','#4dceb9','#276b9b','#d5ff95'],
 light:   ['#ffffff','#fff7b0','#ffc039','#c26d39','#ff9cce'],
 metal:   ['#ffffff','#b5f6ff','#779cce','#303760','#ffbc58'],
 toxic:   ['#fdffbf','#d0fc55','#5bc730','#27483e','#db72ff'],
 psychic: ['#fff4ff','#fdb5ff','#af60fa','#44258e','#62f4ff'],
 shadow:  ['#fff6ff','#d69bff','#8241dc','#1d143f','#ff4c89'],
 undead:  ['#efffff','#75ffee','#6169c7','#24153e','#d3aaff'],
 insect:  ['#f9ffe6','#dcff79','#42d997','#104855','#ffd768'],
 warrior: ['#fff9de','#ffdc83','#ff674e','#801f42','#ffad55']
};
const types=new Map();
for(const [primary,entries] of Object.entries({
 fire:'Emberfang Blazetail:shadow Infernodrake:earth Cindercub Lavabastion Volcanox:earth Lavathan:undead',
 water:'Tideclaw Riptalon:wind Abyssalord:shadow Razorfinn Coralith Reefrazor:metal Aquavelle Pearlora Tidalume:light Krakenor:toxic',
 electric:'Voltrix Stormvex:wind Thundermaw:light Thundoraptor:wind',
 leaf:'Mossback Briarhorn:earth Elderbloom:light',
 earth:'Terravex Cragclaw Tremormaw Gravolith Bouldrake Monolithorn:metal Oaklord:leaf',
 frost:'Frosthorn Glacierfang:shadow Frosttitan:earth',
 wind:'Zephyris Gustrel Tempestalon:electric',
 light:'Luminala Prismwing:insect Solmystra:psychic',
 metal:'Ferravex Gearmantis:insect Steelarchon:electric',
 toxic:'Virofang Venomcoil Scorpionyx:earth',
 psychic:'Psionyx Nebuloom Astralume:light',
 undead:'Cindergeist Mourveil Smokewraith:shadow'
}))for(const entry of entries.split(' ')){
 const [name,secondary]=entry.split(':');
 types.set(name,[primary,secondary]);
}
const {PI,sin,cos,sqrt}=Math, TAU=PI*2;
const mix=(a,b,k)=>a+(b-a)*k;
const targetX=817;
const spectrum=['#ff607d','#ffb837','#fff984','#78ffb4','#53dfff','#759bff','#d983ff'];
function local(g,x,y,rotation,scale,opacity,fn){
 if(!(opacity>.005&&scale>.001))return;
 g.save();
 try{
  g.translate(x,y);if(rotation)g.rotate(rotation);if(scale!==1)g.scale(scale,scale);
  g.globalAlpha*=Math.min(1,opacity);fn();
 }finally{g.restore()}
}
function gradient(g,x,y,X,Y,...stops){
 const fill=g.createLinearGradient(x,y,X,Y);
 stops.forEach((c,i)=>fill.addColorStop(i/(stops.length-1),c));
 return fill;
}
// Cel-shaded fragments, always in local coordinates. The spin and arc of a
// fragment are derived from its initial velocity, never randomized per frame.
function shard(s,x,y,r,angle,alpha,kind=s.element){
 const {g,colors:[white,light,mid,dark,accent],path,ellipse,ring,line}=s;
 local(g,x,y,angle,r,alpha,()=>{
  switch(kind){
   case 'leaf':
    path('M-1.6 .25 Q-.92 -1.17 1.42 -.28 Q.35 1.11 -1.6 .25Z',mid,light,.12);
    path('M-1.6 .25 Q-.53 -.09 1.2 -.25 Q.35 1.11 -1.6 .25',light);
    break;
   case 'earth':case 'metal':
    path('M-1 .4 L-.53 -.85 .57 -1.1 1.2 -.26 .66 .84 -.35 1Z',dark,light,.1);
    path('M-1 .4 L-.53 -.85 .57 -1.1 .16 -.04Z',light);
    path('M.16 -.04 L.57 -1.1 1.2 -.26 .66 .84Z',mid);
    break;
   case 'water':case 'toxic':
    ellipse(0,0,.92,.98,mid+'a8');ring(0,0,.91,.99,light,.16);
    ellipse(-.32,-.4,.34,.18,white);ellipse(.3,.41,.21,.09,accent);
    break;
   case 'electric':
    path('M-1.6 .1 L.03 -.62 -.14 -.06 1.59 -.16 -.4 .65 -.14 .13Z',light,white,.1);break;
   case 'frost':
    path('M-1.9 0 L-.48 -.59 1.64 0 -.36 .68Z',mid,white,.1);
    path('M-1.9 0 L-.48 -.59 1.64 0 -.4 .1Z',white);break;
   case 'fire':
    path('M-1.8 0 Q-.25 -.28 -.65 -.9 Q1.35 -.24 .91 .42 Q.36 1.22 -1.8 0Z',mid,accent,.1);
    path('M-.65 -.25 Q.99 -.21 .52 .5 Q.1 .7 -.65 -.25Z',light);break;
   case 'undead':case 'shadow':
    path('M-2 -.9 Q-1 .1 -.2 -.4 Q1.6 -.44 .75 .59 Q-.59 1.19 -2 -.9Z',dark,mid,.15);
    path('M-1.1 -.03 Q1.08 -.21 .49 .42 Q.15 .82 -1.1 -.03Z',light);break;
   case 'wind':
    path('M-2.2 .3 Q-.5 -.73 1.93 .09 Q-.7 -.17 -2.2 .3Z',white);break;
   default:
    path('M-1.45 0 Q-.1 -.08 0 -1.65 Q.1 -.08 1.45 0 Q.08 .12 0 1.65 Q-.12 .08 -1.45 0Z',light);
    line(-.44,0,.44,0,white,.27);
  }
 });
}
function flash(s,x,y,r,angle,a){
 const {g,path,colors:[p,l,m]}=s;
 local(g,x,y,angle,r,a,()=>{
  path('M-1 0 Q-.1 -.045 -.56 -.56 Q-.06 -.12 0 -1.2 Q.05 -.08 .72 -.61 Q.13 -.04 1.17 0 Q.09 .06 .48 .46 Q.05 .11 0 1 Q-.06 .1 -.79 .71 Q-.17 .05 -1 0Z',l);
  path('M-.93 0 Q-.04 -.035 0 -.93 Q.04 -.045 1 0 Q.04 .04 0 .85 Q-.05 .035 -.93 0Z',p);
 });
}
// Contact is local time 1 for every attack, including a slowed Signature Surge.
function impact(s,x,y,u,power){
 if(u<-.045||u>.81)return;
 const {g,C,rand,P,colors:[white,light,mid,dark,accent],ring,glow,path}=s;
 const q=C(u/.74),out=1-(1-q)**3;
 local(g,x,y,0,power,P(u,-.045,.018,.31,.77),()=>{
  glow(0,0,140-44*q,mid+'ab');
  flash(s,0,0,99*(1-C(q*2.7)),.3,1);
  if(q<.51){
   const r=15+97*out;
   local(g,0,0,-.24,1,(1-q/.51)**1.6,()=>{
    ring(0,0,r*1.11,r*.76,white,5.3-8*q);
    ring(0,0,r*.85,r*.58,accent,3.5);
   });
  }
  for(let j=0;j<18;j++){
   const a=j*2.4+rand(j+8)*.7,z=rand(j+51),dist=(62+96*z)*out;
   const X=dist*cos(a),Y=dist*sin(a)*.88+q*q*55;
   if(j%3===1){
    local(g,X,Y,a,1,1-q,()=>path('M0 -3 L'+(43*(1-q))+' 0 L0 3 -14 0Z',j%2?white:light));
   }else shard(s,X,Y,(5+z*9)*(1-q*.58),a+q*3,1-q*.65);
  }
 });
}
function focus(s,x,y,r,a){
 const {g,t,rand,glow,colors:[white,light,mid,dark,accent],path}=s;
 local(g,x,y,0,r,a,()=>{
  glow(0,0,108,mid+'9a');
  for(let j=0;j<10;j++){
   const q=(rand(j+7)+t*1.48)%1,angle=j*2.4+t*.65,dist=12+92*(1-q)**2;
   shard(s,cos(angle)*dist,sin(angle)*dist*.89,3+7*q,angle+PI,sin(PI*q));
  }
  local(g,0,0,t*2,1,.93,()=>{
   path('M-48 4 Q-33 -60 25 -31 Q-20 -47 -48 4Z',light);
   path('M48 -4 Q33 60 -25 31 Q20 47 48 -4Z',accent);
  });
  flash(s,0,0,31,t,1);
 });
}
// A sharpened crescent with a luminous cutting edge and a thinner wake.
function cut(s,x,y,angle,size,alpha,flip=1){
 const {g,path,colors:[white,light,mid,dark,accent]}=s;
 local(g,x,y,angle,size,alpha,()=>{
  g.scale(flip,1);
  path('M-162 47 Q-52 -114 157 -16 Q-48 -62 -162 47Z',gradient(g,-120,40,99,-40,dark+'44',mid,accent+'6a'));
  path('M-152 36 Q-52 -94 171 -10 Q-51 -68 -152 36Z',gradient(g,-152,0,159,0,mid,light,white));
  path('M-126 24 Q-51 -77 175 -9 Q-23 -64 -126 24Z',white);
  path('M-124 52 Q-20 -48 92 -12 Q-39 -37 -124 52Z',light+'db');
  path('M-109 3 Q-47 -81 117 -39 Q-29 -87 -109 3Z',accent);
  flash(s,89,-31,20,.18,.94);
 });
}
function jaw(s,x,y,u,size){
 const {g,path,colors:[p,l,m,d,a],P,R,glow}=s;
 local(g,x,y,-.18,size,P(u,.55,.83,1.05,1.34),()=>{
  const opening=84*(1-R(u,.79,1))+23*R(u,1.05,1.35);
  for(const sign of [-1,1]){
   local(g,0,-sign*opening,0,1,1,()=>{
    g.scale(1,sign);
    path('M-117 30 Q-86 -93 13 -74 Q92 -68 112 27 Q27 -46 -117 30Z',gradient(g,0,-82,0,30,d+'34',m,l),l,2);
    path('M-111 16 Q-51 -64 102 12 Q11 -24 -111 16Z',p);
    for(let k=-2;k<=2;k++){
     const px=k*38;
     local(g,px,k*k*7-33,-k*.18,Math.abs(k)===2?1.16:.69,1,()=>{
      path('M-17 -9 Q-3 -20 17 -9 Q14 39 -5 68 Q-3 36 -17 -9Z',gradient(g,-16,0,17,0,m,p,p,l),l,2);
      path('M-17 -8 L-4 5 -5 56Z',a+'ad');
     });
    }
   });
  }
  glow(0,0,110,m+'66');
 });
}
function fracture(s,u,origin=targetX){
 const {g,path,glow,rand,P,R,colors:[p,l,m,d,a]}=s;
 if(u<.73||u>1.76)return;
 local(g,origin,497,0,1,P(u,.73,.97,1.25,1.75),()=>{
  const reach=R(u,.76,1.14);
  glow(0,-12,100,m+'80');
  for(let j=0;j<8;j++){
   local(g,0,0,0,reach,1,()=>{
    g.scale(1,.33);g.rotate(j*TAU/8);
    path('M0 -5 L47 -10 56 -25 133 -18 62 -17 47 7Z',d,l,1.7);
    path('M0 0 L49 -5 59 -20 118 -18 59 -16 49 2Z',p);
   });
  }
  for(let j=-2;j<=2;j++){
   const h=(92+rand(j+51)*83)*P(u,.88+Math.abs(j)*.05,1.1+Math.abs(j)*.05,1.3,1.68);
   if(h<1)continue;
   local(g,j*48,0,j*.16,1,1,()=>{
    g.scale(1,h/130);
    path('M-32 1 L-14 -113 11 -137 25 -44 36 0Z',gradient(g,-26,0,27,0,d,m,d),l,2.5);
    path('M-14 -113 L11 -137 1 -82 -30 -2Z',l);
    path('M11 -137 L-5 -58 14 -72 -11 -9 0 -54 -12 -44Z',p);
   });
  }
 });
}
function melee(s){
 const {g,x,y,t,i,under,spec,colors:[p,l,m,d,a],P,R,rand,path,line,glow}=s;
 const title=spec.name,huge=i===14||i===4||/smash|slam|hammer|crush|crash|stampede|descent|roll/i.test(title);
 const bite=/fang|nip|bite|maul|snap/i.test(title),pincer=/clamp|pinch|grapple|pincer/i.test(title);
 const split=i===5||i===10,light=i===3||i===6;
 const multi=spec.kind==='multi'||/pursuit|fury|rake|gear slash|razor/i.test(title);
 const swipe=i===8||/talon|rake|claw|sweep|scratch|shear|slash|rend|whip|swipe|cleave|lash|razor|wing/i.test(title);
 if(under){
  const v=P(t,.25,.7,1.04,1.39);
  if(t<.72&&!light)focus(s,366,360,.8,P(t,.04,.29,.37,.71));
  if(!v)return;
  const lead=Math.min(x+25,703),length=Math.max(0,lead-255);
  local(g,lead,y,-.02,1,v,()=>{
   for(let j=0;j<9;j++){
    const dy=(j-4)*(huge?23:16),b=length*(.35+.66*rand(j+27));
    const w=(j%3?6:14)*(light?.56:1);
    path('M0 '+dy+' l-'+b+' '+(8*sin(j))+' L0 '+(dy+w)+'Z',gradient(g,-b,0,0,0,m+'00',j%2?l:p,m));
   }
  });
  return;
 }
 if(huge||split&&s.element==='earth')fracture(s,t);
 if(bite)jaw(s,799,362,t,i===12?1.14:.88);
 else if(pincer){
  const close=94*(1-R(t,.65,1));
  for(const k of [-1,1])cut(s,797+k*close,365,k*1.58,.87,P(t,.47,.82,1,1.34),k);
 }else if(huge){
  const z=R(t,.57,1.05);
  cut(s,780,254+167*z,1.21,1.09,P(t,.53,.78,1,1.27));
 }else if(swipe||split||multi){
  const z=R(t,.66,1.13);
  if(/rake|claw|scratch|swipe|talon|rend/i.test(title)){
   for(let k=-1;k<=1;k++)cut(s,743+100*z+k*9,349+k*35,.52,.87,P(t,.5+k*.05,.86+k*.05,1.04,1.32));
  }else{
   cut(s,692+123*z,358,.65-z*.84,1.06,P(t,.48,.85,1.02,1.32));
   if(split||multi)cut(s,742+73*z,383,1.2,.99,P(t,.78,1.02,1.13,1.45),-1);
  }
  if(multi){
   cut(s,804,371,-.78,.88,P(t,1.11,1.25,1.33,1.54),-1);
   impact(s,793,346,t-1.29,.62);
  }
 }else{
  const k=P(t,.57,.9,1,1.26);
  local(g,608+191*R(t,.61,1),357,-.18,light?.74:1,k,()=>{
   path('M-204 -15 Q-35 -35 14 0 Q-44 28 -220 30 L-50 2Z',gradient(g,-187,0,5,0,m+'00',l,p));
   for(let j=-1;j<=1;j++)line(-110,j*14,10,j*4,j?l:p,j?3:8);
   glow(-4,0,62,m+'9c');
  });
 }
 impact(s,804,huge?421:358,t-1,huge?1.1:light?.61:swipe?.82:.96);
}
// Render a moving core and a tail that narrows back towards the caster.
// A visible gap at the mouth keeps ranged attacks clear of the face.
function inferno(s,x,y,k){
 const {g,t,rand,glow,path,ellipse}=s;
 const power=s.i===2?.78:1;
 local(g,x,y,0,power,k,()=>{
  const L=Math.max(36,(x-390)/power);
  glow(-23,0,114,'#ff5a15ba');
  for(let j=0;j<6;j++){
   const sign=j%2?1:-1,q=(j>>1),a=sign*(27+q*15),r=sin(j*7+t*14)*27;
   const z=L*(.5+.52*rand(11+j))*(.95+.05*cos(t*24+j));
   const ribbon='M-6 0 Q-'+z*.17+' '+(a*2+r)+' -'+z*.41+' '+a+
    ' T-'+z+' '+(a*.7+r)+' Q-'+z*.62+' '+(-a*.43)+' -'+z*.38+' '+(a*.44)+
    ' T-6 0Z';
   path(ribbon,gradient(g,-z,0,0,0,'#ff3d1100','#f73313','#ffb015','#fffaa1'));
  }
  for(let j=0;j<3;j++){
   const w=1-j*.29,ln=L*(1-j*.09),f=cos(t*18)*22;
   g.save();g.scale(1,w);
   path('M42 0 Q-9 -83 -86 -58 Q-45 -48 -55 -35 Q-130 -71 -'+ln+' '+f+
    ' Q-'+ln*.67+' -5 -'+ln*.56+' 19 Q-133 46 -69 29 L-100 50 Q-16 69 42 0Z',
    gradient(g,-ln,0,17,0,['#ec141900','#ff620000','#ffad1c00'][j],['#f43113','#ff9317','#ffdb37'][j],['#ff7c11','#ffe22e','#ffffc2'][j]));
   g.restore();
  }
  ellipse(0,-1,23,12,'#ffffdf');
  for(let j=0;j<14;j++){
   const u=(rand(j+7)+t*2.1)%1,r=4+rand(j)*10;
   shard(s,-u*L,(j%2?1:-1)*(29+68*u)*rand(72+j)-u*u*43,r*(1-u*.58),-.2+sin(40*j+4*t)*.32,1-u,'fire');
  }
 });
}
function discharge(s,x,y,k){
 const {g,t,rand,glow,path,colors:[white,light,mid,dark,accent]}=s;
 function lightning(X,Y,B,D,j,w){
  const n=Math.min(16,Math.ceil(Math.hypot(X-B,Y-D)/37)+2);
  const seed=Math.floor(t*11)*157+j;
  let points='M'+X+' '+Y;
  for(let l=1;l<n;l++){
   const f=l/n,amp=Math.min(79,w*6)*sin(f*PI);
   points+=' L'+(mix(X,B,f)+amp*(rand(seed+l*3)-.5))+' '+(mix(Y,D,f)+amp*(rand(seed+l*7)-.5));
  }
  points+=' L'+B+' '+D;
  for(const [width,c] of [[w*3,accent+'51'],[w*1.47,mid],[w*.82,light],[w*.35,white]])path(points,null,c,width);
 }
 local(g,0,0,0,1,k,()=>{
  g.lineJoin='miter';g.miterLimit=2;
  glow(x,y,96,mid+'94');
  const length=x-412;
  for(let j=0;j<4;j++){
   const q=.39+.53*rand(j+10),xx=412+q*length;
   lightning(xx,y,xx+length*.17,y+(j%2?1:-1)*(58+91*rand(j+48)),j*21,4.5);
  }
  lightning(396,339,x,y,177,13.5);
  lightning(422,375,x,y+15,68,4.5);
  if(t>.92&&s.i===12)lightning(749,163,x,y,11,11);
  flash(s,x,y,42,t,1);
 });
}
function ray(s,x,y,k){
 const {g,t,name,colors:[p,l,m,d,a],path,glow,line,ring,P}=s;
 const rainbow=name==='Prismwing',cols=rainbow?spectrum:[m,a,l,p,l,a,m];
 local(g,0,0,0,1,k,()=>{
  const sx=413,sy=342;
  glow(sx,sy,65,l+'82');glow(x,y,102,m+'91');
  const r=Math.min(1,(x-sx)/140);
  for(let j=-3;j<=3;j++){
   const yt=y+j*10*r,ys=sy+j*3;
   line(sx,ys,x,yt,cols[j+3]+'55',18);
   line(sx,ys,x,yt,cols[j+3],10);
  }
  line(sx,sy,x,y,p,3);
  for(let j=0;j<4;j++){
   const u=(t*2.8+j*.25)%1;
   const xx=mix(sx,x,u),yy=mix(sy,y,u);
   local(g,xx,yy,.1,1,sin(u*PI),()=>{
    ring(0,0,12,26+u*32,p,2.2);ring(-5,0,12,30+u*32,cols[j*2],1.8);
    flash(s,9,j%2?-35:35,11+.8*j,.6,1);
   });
  }
  local(g,sx,sy,0,.67+.28*r,1,()=>{
   path('M-25 0 L1 -50 27 0 2 49Z',gradient(g,-30,-10,23,27,a,p,m),p,3);
   path('M-25 0 L1 -50 1 4 27 0 2 49 1 4Z',l,p,2);
  });
 });
}
function surgeWave(s,x,y,k){
 const {g,rand,t,colors:[p,l,m,d,a],path,ellipse,glow,ring}=s;
 local(g,x,y+38,.04,1,k,()=>{
  const len=Math.max(58,x-382),height=1+.16*sin(t*10);
  glow(-24,0,129,m+'a0');
  g.scale(1,height);
  path('M-'+len+' 58 Q-'+len*.58+' 68 -140 -40 C-109 -103 -26 -148 32 -77 C-60 -113 -64 10 41 45 Q-100 110 -'+len+' 58Z',
   gradient(g,0,-106,0,84,l,m,d),l,3);
  path('M-'+len+' 60 Q-'+len*.64+' 69 -118 -51 C-64 -127 22 -133 47 -48 Q21 -67 5 -63 Q11 -52 5 -47 Q-9 -82 -37 -58 L-33 -82 Q-74 -48 -62 -22 Q-79 -33 -76 -57 Q-118 28 -'+len+' 60Z',
   gradient(g,0,-100,0,42,p,l,m+'38'));
  for(let j=0;j<4;j++){
   const w=(t*1.45+j/4)%1,o=44*w;
   local(g,-o,24+o*.8,0,1,sin(PI*w),()=>{
    path('M-'+(len*.83)+' 33 Q-167 29 -76 -51 Q-106 11 36 0 Q-118 24 -108 -9 Q-147 35 -'+(len*.83)+' 33Z',j%2?a:p);
   });
  }
  for(let j=0;j<15;j++){
   const f=(rand(j)+t*1.35)%1;
   shard(s,-35+f*(rand(j+1)*199-109),-75-96*sin(PI*f)*rand(j+63)+47*f,2+rand(3*j)*8,0,sin(PI*f),'water');
  }
 });
}
function shardVolley(s,x,y,k){
 const {g,rand,R,P,colors:[p,l,m,d,a],path,t,name}=s;
 const ice=s.primary==='frost',sky=/tempest|barrage|storm|volley/i.test(s.spec.name);
 for(let j=0;j<(sky?7:4);j++){
  const f=(t-.29-.047*j)/.70;
  if(f<=0||f>=1.29)continue;
  const q=R(f,0,1),startX=sky?325+rand(40+j)*315:390,startY=sky?164+rand(j)*52:341;
  const X=mix(startX,785+rand(j+7)*67,q),Y=mix(startY,304+rand(j+67)*139,q)-sin(q*PI)*(sky?40:72)*rand(j+90);
  const r=sky?15+rand(46+j)*11:16;
  local(g,X,Y,sky?.65:.16,r,P(f,0,.27,1,1.23),()=>{
   path('M-9 0 L-1.1 -.67 1.4 0 -1 .62Z',gradient(g,-8,0,0,0,m+'00',l+'bf'));
   if(ice||s.primary==='metal'){
    path('M-3 0 L-1.53 -.8 2.2 0 -1 .81Z',m,p,.11);
    path('M-3 0 L-1.53 -.8 2.2 0 -1.5 .1Z',p);
    path('M-1.5 .1 L2.2 0 -1 .81Z',l);
   }else shard(s,0,0,1,t*5+j,1,'earth');
  });
  if(f>1)flash(s,X,Y,32,.3,(1.28-f)*3);
 }
}
function roots(s,t){
 const {g,rand,P,R,path,colors:[p,l,m,d,a],glow}=s;
 for(let j=0;j<6;j++){
  const q=t-j*.065,scale=R(q,.32,.77),x=430+j*76;
  local(g,x,485,(rand(j)-.5)*.51,1,P(q,.32,.51,.91,1.29),()=>{
   g.scale(.88,.08+scale*(.6+rand(j+31)*.68));
   glow(0,-39,90,m+'50');
   path('M-55 8 Q-5 -23 -25 -77 Q-48 -124 22 -183 Q-13 -119 6 -96 L45 -127 18 -76 Q25 -34 47 5Z',gradient(g,-37,-10,30,-10,d,m,d),l,2.6);
   path('M-40 2 Q-8 -42 -21 -84 Q-34 -121 20 -180 Q-20 -123 -8 -75 Q5 -40 -40 2Z',l);
   const leaves=s.element==='leaf'?s:{...s,colors:palettes.leaf};
   shard(leaves,-31,-93,16,.76,1,'leaf');shard(leaves,19,-66,18,-.67,1,'leaf');
  });
 }
}
function vortex(s,x,y,k){
 const {g,t,colors:[p,l,m,d,a],path,ellipse,ring,glow}=s;
 local(g,x,y,0,.64+.42*s.R(t,.3,1.09),k,()=>{
  glow(0,0,128,m+'b9');
  if(s.element!=='wind')ellipse(0,0,48,48,d+'cb');
  for(let j=0;j<5;j++){
   local(g,0,0,TAU*j/5+t*5.9,1,1,()=>{
    path('M-10 -12 Q-86 -73 -12 -128 Q-56 -77 -5 -41 Q18 -22 0 2Z',gradient(g,0,0,0,-124,m,l,p));
    path('M-10 -43 Q-85 -91 20 -130 Q-43 -99 -10 -43Z',p);
    shard(s,-44,-83,8,.2,1);
   });
  }
  ring(0,0,25,25,l,2);flash(s,0,0,34,t,1);
 });
}
function orb(s,x,y,k){
 const {g,t,colors:[p,l,m,d,a],path,glow,ring,ellipse,rand}=s;
 const gear=s.primary==='metal',venom=s.primary==='toxic',spirit=s.primary==='undead';
 local(g,x,y,0,s.i===11?.68:s.i===13?1.25:1,k,()=>{
  const length=Math.max(24,Math.min(x-389,216));
  path('M0 -34 Q-53 -12 -'+length+' 9 Q-89 17 0 33Z',gradient(g,-length,0,0,0,m+'00',m+'bb',l));
  glow(0,0,92,m+'9f');
  for(let j=0;j<11;j++){
   const f=(rand(j+9)+t*1.88)%1;
   shard(s,-length*f,sin(j*1.9+t*7)*45*f-(spirit?80:22)*f,5+rand(j)*12,t+j,1-f);
  }
  if(gear){
   local(g,0,0,t*11,1,1,()=>{
    for(let j=0;j<10;j++){
     g.rotate(TAU/10);path('M-9 -35 L-7 -53 7 -53 9 -35Z',m,p,2);
    }
    ring(0,0,35,35,d,17);ring(0,0,35,35,l,5);
    for(let j=0;j<6;j++){g.rotate(PI/3);path('M-6 0 L-4 -27 5 -27 6 0Z',m,p,1.8)}
   });
  }else if(spirit){
   path('M-90 -60 C-87 -19 -32 -57 15 -22 Q49 -4 22 26 Q-18 64 -53 12 Q-37 18 -30 8 Q-71 1 -90 -60Z',d,l,3);
   path('M-26 -8 L-6 -1 Q-14 21 -26 -8 M4 1 L21 -13 Q21 12 4 1Z',l);
  }else{
   const r=venom?32:26;
   ellipse(0,0,r,r,gradient(g,-r,-r,r,r,p,l,m,d));ring(0,0,r,r,p,2.4);
   ellipse(-7,-12,9,5,p);
   if(venom){
    for(let j=0;j<4;j++)shard(s,cos(t*9+j*1.6)*44,sin(t*9+j*1.6)*44,j*2+7,0,1,'toxic');
   }else{
    local(g,0,0,t*4,1,1,()=>{ring(0,0,59,15,l,3);ring(0,0,16,52,a,2)});
   }
  }
 });
}
function crest(s,x,y,k){
 const {g,t,colors:[p,l,m,d,a],ring,glow,path,rand}=s;
 local(g,x,y,-.09,1,k,()=>{
  for(let j=0;j<3;j++){
   const u=(t*1.65+j/3)%1;
   local(g,-104*u,0,.05,.58+.62*u,sin(PI*u),()=>{
    ring(0,0,24,69,m,11);ring(4,0,24,69,p,3);
    path('M-12 -61 Q47 0 -12 61 Q21 0 -12 -61Z',l);
   });
  }
  glow(0,0,69,m+'9a');flash(s,1,0,41,t,1);
 });
}
function venom(s,x,y,k){
 const {g,t,spec,colors:[p,l,m,d,a],path,glow,ring,rand,R,P}=s;
 const sting=/sting/i.test(spec.name),nova=/nova/i.test(spec.name);
 if(sting){
  local(g,x,y,.035,1,k,()=>{
   glow(-35,0,76,m+'b5');
   path('M-214 0 L-74 -24 -86 -37 40 0 -86 37 -74 24Z',gradient(g,-210,0,32,0,m+'00',m,l),l,2);
   path('M-129 0 L-61 -8 -70 -18 40 0 -63 7Z',p);
   for(let j=0;j<6;j++){
    const z=(t*2.1+j/6)%1;
    shard(s,-29-122*z,(j%2?1:-1)*(13+38*z),10-j,0,sin(PI*z));
   }
  });
 }else if(nova){
  orb(s,x,y,k);
  local(g,x,y,t*3.2,1,P(t,.58,.95,1.24,1.56),()=>{
   const r=36+88*R(t,.9,1.41);
   ring(0,0,r,r,m+'bb',14);ring(0,0,r,r,l,2);
   for(let j=0;j<10;j++){
    g.rotate(TAU/10);
    shard(s,r,0,10+rand(j)*12,0,1);
    shard(s,r+23,-11,4+rand(j)*4,0,1);
   }
  });
 }else{
  for(let j=0;j<11;j++){
   const z=t-j*.026,q=R(z,.29,1);
   const X=mix(396,806+rand(j)*47,q),Y=mix(353,301+rand(j+2)*132,q);
   local(g,X,Y-(15+rand(j+40)*91)*sin(q*PI),.66*(2*q-1),.39+rand(j+89)*.61,P(z,.26,.47,.99,1.25),()=>{
    path('M-117 3 Q-41 1 -15 -16 Q18 -31 19 -2 Q23 28 -18 15 Q-53 2 -117 3Z',gradient(g,-108,0,24,0,a+'00',m,l));
    shard(s,0,0,18,0,1);
   });
  }
 }
}
function magneticBreak(s,x,y,k){
 const {g,t,colors:[p,l,m,d,a],glow,path,ring,R}=s;
 local(g,x,y,0,1,k,()=>{
  glow(0,0,108,m+'b3');
  // Opposing poles pull together, then spring apart on impact.
  const gap=80*(1-R(t,.58,1))+102*R(t,1.01,1.43);
  for(const side of [-1,1]){
   local(g,0,side*gap,side*.15,1,1,()=>{
    g.scale(1,side);
    path('M-76 0 L-61 23 0 40 61 23 76 0Z',gradient(g,-70,0,76,0,d,m,l,p,m,d),p,2.4);
    path('M-50 5 L0 21 50 5Z',side===1?'#8cffff':'#ff886c');
   });
  }
  for(let j=0;j<3;j++)ring(0,0,29+34*j,gap+14+10*j,j===1?p:l,2.8);
 });
}
function ranged(s){
 const {g,x,y,t,i,name,spec,element,primary,P,R,colors:[p,l,m,d,a],path,line,glow,ring}=s;
 const title=spec.name, big=i===13||i===12;
 const q=R(t,.31,1),X=mix(404,817,q);
 // Emberfang's separate strip holds the open jaw lower than the atlas rigs.
 const Y=name==='Emberfang'?mix(378,361,q):mix(345,361,q)-18*sin(q*PI);
 if(s.under){
  focus(s,390,341,big?1.22:.85,P(t,.025,.27,.46,.68));
  if(i===13){
   local(g,330,359,0,.58+.45*R(t,.02,.53),P(t,.06,.24,.6,.84),()=>{
    ring(0,0,132,132,m+'88',12);ring(0,0,145,145,l,2.5);
    for(let j=0;j<9;j++){const f=j*TAU/9+t;shard(s,139*cos(f),139*sin(f),14,f,1)}
   });
  }
  return;
 }
 const k=P(t,.23,.45,.99,big?1.48:1.33);
 if(i===7)crest(s,X,Y,k);
 else if(/venom spray|toxic sting|poison nova/i.test(title))venom(s,X,Y,k);
 else if(/magnetic break/i.test(title))magneticBreak(s,X,Y,k);
 else if(/siphon/i.test(title)){
  fracture(s,t);
  for(let j=0;j<8;j++){
   const v=R(t,.86+j*.048,1.37+j*.047);
   shard(s,mix(801,333,v),381-(68+j*9)*sin(PI*v),9,PI-v,sin(PI*v),'leaf');
  }
 }else if(/roots|forest|bramble/i.test(title))roots(s,t);
 else if(/frozen tempest|lance|rock volley|iron barrage|dust spout|grit shot/i.test(title))shardVolley(s,X,Y,k);
 else if(/lightning|thunder|arc flash|volt spark|storm silence/i.test(title))discharge(s,X,Y,k);
 else if(/inferno|solar blaze|flame burst|magma burst|fire spark/i.test(title))inferno(s,X,Y,k);
 else if(/tsunami|tidal surge|pearl wave|luminous tide|ocean crush/i.test(title))surgeWave(s,X,Y,k);
 else if(/nova|ray|flare|beam/i.test(title)&&primary!=='toxic')ray(s,X,Y,k);
 else if(/quake|fault|seismic|eruption/i.test(title)){
  for(let j=0;j<3;j++)fracture(s,t+.38-.19*j,461+175*j);
 }else if(/cyclone|vortex|collapse|maelstrom|smolder storm|ash veil|ash lock/i.test(title))vortex(s,X,Y,k);
 else if(i===11){
  // Three successive pulses share one contact event and one damage calculation.
  for(let j=2;j>=0;j--){
   const u=R(t,.23+j*.13,1+j*.07);
   if(u<=0)continue;
   local(g,404+u*413,Y+32*(j-1)*sin(u*PI),(1-j)*.22,.64,P(t,.22+j*.11,.53+j*.1,.94+j*.07,1.21+j*.06),()=>{
    path('M-135 -6 L-8 -23 Q33 -8 24 0 Q29 17 -8 23 L-136 7 -60 0Z',gradient(g,-130,0,20,0,m+'00',m,l));
    path('M-102 0 L0 -8 22 0 0 8Z',p);
    shard(s,3,0,15,0,1);
   });
  }
 }else if(i===13){
  if(element==='electric')discharge(s,X,Y,k);
  else if(element==='fire')inferno(s,X,Y,k);
  else if(element==='water')surgeWave(s,X,Y,k);
  else if(element==='frost')shardVolley(s,X,Y,k);
  else if(element==='leaf')roots(s,t);
  else if(element==='light')ray(s,X,Y,k);
  else vortex(s,X,Y,k);
  crest(s,X,Y,k*.78);
 }else if(primary==='frost'||primary==='earth'&&i===2)shardVolley(s,X,Y,k);
 else orb(s,X,Y,k);
 impact(s,808,360,t-1,big?1.16:i===7?.76:.96);
}
function support(s){
 const {g,x,t,i,under,spec,colors:[p,l,m,d,a],P,R,glow,path,ring,rand,line}=s;
 const shield=i===16||spec.kind==='protect'||/guard|aegis/i.test(spec.name);
 const q=R(t,.06,.6),opacity=P(t,.02,.43,1.28,1.94);
 if(under){
  local(g,x,486,0,.37+q*.63,opacity,()=>{
   glow(0,-20,148,m+'93');
   for(let j=0;j<3;j++){
    const f=(t*.83+j/3)%1;
    ring(0,-42*f,105+42*f,26+16*f,j===0?p:l,4*(1-f)+.8);
   }
  });
  return;
 }
 if(shield){
  local(g,x+94,360,-.09,.33+q*.69,opacity,()=>{
   path('M-64 -138 Q30 -124 75 -93 Q76 55 -16 138 Q-72 122 -102 48 Q-28 94 5 -13 Q4 -77 -64 -138Z',
    gradient(g,-65,0,85,0,m+'18',m+'88',l+'d9'),l,3.4);
   path('M-62 -138 Q-4 -92 -1 -38 Q12 64 -89 59 Q-30 80 -10 44 Q71 10 -14 -101Z',p+'77');
   path('M-47 -122 Q21 -107 60 -84 Q58 53 -16 121',null,p,4);
   for(let j=0;j<5;j++){
    const f=(j/5+t*.54)%1;
    flash(s,72-57*(f-.31)**2,-89+185*f,9+11*sin(f*PI),.12,sin(f*PI));
   }
  });
 }else{
  for(let j=0;j<13;j++){
   const z=(rand(j)+t*.85)%1,theta=TAU*j/13+t*2.8;
   const px=x+sin(theta)*(122-z*16),py=488-z*263+18*cos(theta);
   if(j%4===0)local(g,px,py,0,.5+z,opacity*sin(PI*z),()=>{
    path('M-14 -4 H-4 V-14 H4 V-4 H14 V4 H4 V14 H-4 V4 H-14Z',p,l,1.8);
   });
   else shard(s,px,py,10+6*z,theta,opacity*sin(PI*z));
  }
  local(g,x,414,0,1,opacity,()=>{
   for(let j=0;j<2;j++){
    const rise=(t*.7+j*.5)%1;
    local(g,0,57-222*rise,-.16,1,sin(PI*rise),()=>{
     path('M-130 -13 Q-12 47 126 -14 Q3 66 -130 -13Z',gradient(g,-125,0,115,0,m+'26',p,l+'22'));
    });
   }
  });
 }
}
// Compound moves show the secondary action back on the user during recovery.
// Nothing here awards a status, healing or additional hit.
function recovery(s){
 const {t,g,x,spec,rand,P,R,colors:[p,l,m,d,a]}=s;
 if(t<.96||t>1.92)return;
 const shield=spec.tactical==='defence'||/armour|rampart|bastion|barrier|bulwark|shield|volcanic guard/i.test(spec.name);
 const mend=spec.tactical==='mend'||/renewal/i.test(spec.name);
 if(shield||mend){
  const z=R(t,.96,1.92);
  local(g,x,370,0,.8,P(z,0,.18,.64,.98),()=>{
   g.translate(-x,-370);
   support({...s,t:2*z,i:shield?16:18});
  });
 }else if(spec.tactical==='drain'||/siphon|disruption/i.test(spec.name)){
  for(let j=0;j<6;j++){
   const u=R(t,1+j*.041,1.58+j*.05);
   shard(s,mix(802,x+14,u),360-(48+68*rand(j))*sin(PI*u),7+7*u,PI-.68*cos(PI*u),sin(PI*u));
  }
 }
}
function signature(s){
 const {g,t,name,under,P,R,colors:[p,l,m,d,a]}=s;
 if(under)focus(s,351,362,1.08,P(t,.02,.3,.43,.68));
 if(name==='Emberfang'){
  // Both cinematic callbacks stay on the original rig's clock.
  if(under)return;
  inferno(s,400+400*R(t,.12,.95),361,P(t,.07,.36,.8,1.17));
  jaw(s,802,354,t,1.18);
  for(const k of [-1,1])cut(s,809,370,k*.69,1.17,P(t,.85,.99,1.1,1.43),k);
 }else if(window.ScanbornNatureSurges?.(s)!==true)window.ScanbornArcaneSurges?.(s);
 if(!under)impact(s,817,361,t-1,.91);
}
function paint(s){
 const {g,i,spec}=s;
 g.save();
 try{
  g.lineJoin='round';g.lineCap='round';
  if(i===15)signature(s);
  else if(i===16||i===18||!Number.isFinite(spec.contact))support(s);
  else if(spec.kind==='ranged'||(i===12&&/siphon|cyclone|solar flare/i.test(spec.name)))ranged(s);
  else melee(s);
  if(!s.under&&i<15&&Number.isFinite(spec.contact)&&!/^earth siphon$/i.test(spec.name))recovery(s);
 }finally{g.restore()}
}
const energySlots=new Set([2,7,11,13]);
// Both forms share a 340 ms contact clock. Keep the authored beams and
// mouth shots intact and draw these accents on their existing canvas.
function energyAccent(rig,i,ms,g,draw){
 if(!energySlots.has(i)||ms<100||ms>=580)return;
 const type=rig.name==='Knockturn'?'warrior':types.get(rig.name)?.[1];
 if(type!=='warrior'&&type!=='insect')return;
 const {R,P,path,ring}=draw;
 const [white,light,mid,dark,accent]=palettes[type];
 const color=rig.radiant?accent:light;
 const hit=R(ms,340,580);
 if(type==='insect'){
  // Three pairs of beating winglets converge, then peel away on contact.
  for(let j=0;j<3;j++){
   const q=R(ms,100+j*38,340),angle=j*TAU/3+q*2;
   const radius=sin(PI*q)*74+hit*113;
   const x=mix(406,targetX,q)+cos(angle)*radius;
   const y=361+sin(angle)*radius;
   const flap=.58+.35*cos(ms*.073+j);
   local(g,x,y,angle*.23+hit*angle,.85+hit*.22,P(ms,100+j*38,204+j*25,406,580),()=>{
    for(const side of [-1,1]){
     g.save();g.scale(1,side*flap);
     path('M2 0 Q-15 -34 -40 -25 Q-34 -6 2 0Z',mid,color,3);
     path('M-36 -23 L2 0 -24 -12Z',white);
     g.restore();
    }
    path('M-14 0 L1 -6 11 0 1 6Z',color,dark,1.8);
   });
  }
 }else{
  // The pressure front closes like a pair of boxing gloves at impact.
  const q=R(ms,178,340);
  local(g,mix(435,745,q),351,0,.65+.35*q,P(ms,178,245,375,570),()=>{
   for(const side of [-1,1]){
    g.save();g.scale(1,side);g.translate(0,52*(1-q)+hit*78);
    path('M-84 -67 L20 -40 48 -5 -15 -31 -1 -18Z',mid,color,3);
    path('M-56 -54 L14 -37 31 -22Z',white);
    g.restore();
   }
   ring(10,0,16+hit*65,40+hit*100,color,6*(1-hit));
  });
 }
}
function state(g,draw,name,i,spec,x,y,t){
 const [primary,secondary]=types.get(name);
 const energy=secondary&&energySlots.has(i);
 // Keep the named attack's distinctive element, tint its edges with the partner type.
 const element=energy&&i!==2?secondary:primary;
 let colors=palettes[element];
 if(secondary)colors=[...colors.slice(0,4),palettes[element===primary?secondary:primary][1]];
 return {...draw,g,name,i,spec,x,y,t,colors,primary,element,under:false};
}
function frame(rig,i,seconds,g,draw,pose){
 if(rig.radiant||!types.has(rig.name)||i===0||i===17||i>=19)return pose;
 if(i===15&&(!window.ScanbornNatureSurges||!window.ScanbornArcaneSurges))return pose;
 const spec=rig.moves[i],h=spec.contact;
 const end=i===12&&!Number.isFinite(h)?Math.min(spec.duration,1.98):spec.duration;
 const t=Number.isFinite(h)?seconds<h?seconds/h:1+(seconds-h)/(end-h):2*seconds/end;
 const s=state(g,draw,rig.name,i,spec,pose.x,pose.y,t);
 function pass(under,original){
  return ()=>{
   s.under=under;
   try{paint(s)}
   catch(e){
    // Cosmetic drawing must never take the approved pose player offline.
    for(const draw of original)draw();
    if(!warned){warned=true;console.warn('Move effect fallback',s.name,s.spec.name,e)}
   }
  };
 }
 // The original object may also be used by the Radiant adapter. Never mutate it.
 return {...pose,under:[pass(true,pose.under)],fx:[pass(false,pose.fx)]};
}
let warned=false;
const emberNames=['','Ember Bite','Fire Spark','Quick Jab','Surge Slam','Rift Breaker','Signal Tap','Energy Ripple','Ember Pursuit','Cinderstep Strike','Guard Split','Pulse Rush','Inferno Burst','Resonance Burst','Titan Crash','Cinderheart Rush'];
// Emberfang has an independent CSS strip and a separate 780 ms effects canvas.
// Use the same world units as the other fighters, with the target at local 0,0.
function overlay(g,draw,actor,title,self,side){
 if(actor!=='Emberfang')return;
 const label=String(title).trim().toLowerCase(),j=emberNames.findIndex(n=>n.toLowerCase()===label);
 const i=self?(/guard|block|brace|shield|fortify|firewall/.test(label)?16:/heal|renewal|reboot|reconstruct|focus|amplify|accelerate|battery/.test(label)?18:0):
   label==='fang strike'?1:label==='razor arc'?8:label==='flash strike'?9:j;
 if(i<1)return;
 const spec={name:emberNames[i]||title,kind:[2,7,11,12,13].includes(i)?'ranged':'melee',contact:self?undefined:1};
 return (progress,dx,dy)=>{
  const t=progress<.44?progress/.44:1+(progress-.44)/.56;
  const h=self?.43*side:-dx/517,tilt=self?0:-dy/517;
  if(!h)return false;
  g.save();
  try{
   g.transform(h,tilt,0,.43,dx-h*300,dy-tilt*300-.43*365);
   const x=300+(spec.kind==='melee'&&!self?272*draw.P(t,.35,1,1.34,1.95):0);
   const s=state(g,draw,actor,i,spec,x,365,t);
   s.under=true;paint(s);s.under=false;paint(s);
   return true;
  }catch(e){
   if(!warned){warned=true;console.warn('Move effect fallback',actor,title,e)}
   return false;
  }finally{g.restore()}
 };
}
window.ScanbornNormalFX=Object.freeze({frame,overlay,energyAccent});
})();
