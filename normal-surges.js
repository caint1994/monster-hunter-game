// Signature effects for normal Pyro, Aqua, Thunder and Leaf Scanborn.
// Authored in the still player's space. No timers, transforms on the creature,
// or new textures. Its contact frame is always t = 1.
(() => {
'use strict';
const {sin,cos,PI}=Math, TAU=2*PI;
const motifs=new Set([
 'Blazetail','Infernodrake','Cindercub','Lavabastion','Volcanox','Lavathan',
 'Tideclaw','Riptalon','Abyssalord','Razorfinn','Coralith','Reefrazor',
 'Aquavelle','Pearlora','Tidalume','Krakenor',
 'Voltrix','Stormvex','Thundermaw','Thundoraptor',
 'Mossback','Briarhorn','Elderbloom'
]);
window.ScanbornNatureSurges=function(s){
 const {name,g,t,x,y,under,rand,C,R,P,path,line,ellipse,ring,glow}=s;
 if(!motifs.has(name))return false;
 if(t<=0||t>=1.64)return true;
 const hit=R(t,.92,1.06), fly=R(t,.55,1), decay=1-R(t,1.08,1.55);
 const frost='#ebffff',sea='#15d9f6',foam='#95fff6',navy='#124cb2';
 const gold='#ffd34b',sun='#fffccf',orange='#ff6a20',red='#d82337',lime='#c1fa65';
 function local(X,Y,r,a,fn,sx=1,sy=sx){
  if(a<=.002||Math.abs(sx*sy)<.0001)return;
  g.save();g.globalAlpha*=C(a);g.translate(X,Y);if(r)g.rotate(r);if(sx!==1||sy!==1)g.scale(sx,sy);
  try{fn()}finally{g.restore()}
 }
 function gradient(a,b,c,d,...stops){
  const z=g.createLinearGradient(a,b,c,d);
  stops.forEach((v,i)=>z.addColorStop(i/(stops.length-1),v));return z;
 }
 function glint(X,Y,r,col=sun){
  local(X,Y,t*.8,1,()=>path('M0 -1 Q.04 -.08 .7 0 Q.04 .08 0 1 Q-.04 .08 -.7 0 Q-.04 -.08 0 -1Z',col),r);
 }
 // A sampled strip follows its own tangent, widening through the middle.
 // The outside silhouette carries the dark edge and the inside catches light.
 function ribbon(fn,size,col,shine,steps=19){
  if(size<=.02)return;
  const outer=[],inner=[],gloss=[];
  let [u,v]=fn(0),[a,b]=[u,v];
  for(let i=0;i<=steps;i++){
   const q=i/steps,[X,Y]=fn(Math.min(1,(i+1)/steps));
   const nx=Y-b,ny=a-X,W=size*Math.pow(Math.max(0,sin(q*PI)),.65)/(Math.hypot(nx,ny)||1);
   const px=nx*W,py=ny*W;
   outer.push([u+px,v+py]);inner.push([u-px,v-py]);gloss.push([u+px*(.2+.75*q),v+py*(.2+.75*q)]);
   a=u;b=v;u=X;v=Y;
  }
  function strip(left,right,fill){
   g.beginPath();g.moveTo(...left[0]);
   for(let i=1;i<left.length;i++)g.lineTo(...left[i]);
   for(let i=right.length-1;i>0;i--)g.lineTo(...right[i]);
   g.closePath();g.fillStyle=fill;g.fill();
  }
  strip(outer,inner,col);strip(outer,gloss,shine);
 }
 function blade(X,Y,r,a,k,col,hot){
  local(X,Y,r,a,()=>{
   path('M-45 -116 Q96 -18 -48 120 Q24 1 -45 -116',col,hot,2);
   path('M-45 -116 Q86 -5 -48 120 Q55 -9 -45 -116',hot);
   path('M-35 -114 Q87 -46 8 72 Q98 -43 -35 -114',hot);
  },k);
 }
 function scar(X,Y,r,z,a,col,hot){
  local(X,Y,r,a,()=>{
   path('M-158 -1 Q-18 -23 164 0 Q-30 18 -158 -1Z',col);
   path('M-151 -1 Q-15 -11 164 0 Q-23 9 -151 -1Z',hot);
   glint(5,0,21,hot);
  },z);
 }
 // Stable launch seeds ensure the same projectile positions at every frame rate.
 function scatter(X,Y,u,col,hot,count=16,speed=1){
  if(u<=0||u>=1)return;
  local(X,Y,0,1-u*u,()=>{
   for(let i=0;i<count;i++){
    const a=rand(i+8)*3.8-1.9,L=(.3+.7*rand(i+23))*speed;
    const px=sin(a)*135*u*L,py=-cos(a)*255*u*L+144*u*u,k=(4+8*rand(i+50))*(1-.5*u);
    local(px,py,a,1,()=>{
     path('M0 -1 Q.88 .77 0 .8 Q-.9 .74 0 -1',col);
     ellipse(-.14,.24,.16,.31,hot);
    },k,k*1.65);
   }
  });
 }
 function wake(X,Y,k,a,color=sea,highlight=frost){
  local(X,Y,0,a,()=>{
   for(let j=0;j<3;j++){
    const v=(j/3+t*1.9)%1;
    local(0,0,0,1-v,()=>{
     ring(0,0,51+94*v,10+23*v,color,6-3*v);
     ring(0,0,51+94*v,9+23*v,highlight,2);
    });
   }
  },k);
 }
 function flame(X,Y,z,r,a=1,purple=false){
  const c=purple?'#b943ff':orange;
  local(X,Y,r,a,()=>{
   path('M-37 25 Q-62 -7 -40 -56 Q-36 -20 -20 -32 Q-37 -71 13 -111 Q-3 -81 21 -62 Q38 -50 25 -26 Q40 -37 41 -54 Q65 11 23 31 Q0 47 -37 25Z',
    gradient(0,30,0,-106,purple?'#40268a':red,c,purple?'#ff95fa':gold));
   path('M-22 24 Q-42 -1 -28 -26 Q-25 -10 -15 -13 Q-16 -41 4 -68 Q1 -45 20 -32 Q33 -15 18 -6 Q35 -14 35 -18 Q39 9 21 25 Q0 42 -22 24',
    purple?'#ff7cfe':gold);
   path('M-8 27 Q-17 21 -15 6 Q-2 13 3 -29 Q21 9 16 19 Q12 33 -8 27',sun);
  },z);
 }
 function basalt(X,Y,r,k,a,h=1,hot=true){
  local(X,Y,r,a,()=>{
   path('M-32 5 L-33 -60 -18 -85 8 -99 31 -65 25 9Z','#301832',hot?orange:'#e3aa58',2.2);
   path('M-33 -60 L-18 -85 8 -99 -1 -63 -22 -7Z','#91555a');
   path('M-33 -60 L-18 -85 8 -99 -18 -62Z',hot?'#ff9545':'#ffe18c');
   path('M-1 -63 L8 -99 31 -65 18 -9Z','#5f3452');
   if(hot){
    path('M-18 -85 L-12 -54 1 -46 -3 -35 21 -9 -10 -31 -7 -41 -18 -54Z',gold);
    path('M22 -58 L-6 -35 10 -53Z',orange);
   }
  },k,k*h);
 }
 function lavaWake(X,Y){
  const v=R(t,.18,1);
  local(X,Y,0,decay,()=>{
   const cracks=[];
   for(let j=0;j<=16;j++)cracks.push([j*30,rand(j+1)*32-17]);
   g.lineJoin='round';
   for(const [c,w] of [['#631831',15],['#ff691e',9],[sun,3]]){
    g.beginPath();g.moveTo(0,0);
    for(let j=1;j<=16*v;j++){
     const [a,b]=cracks[j];g.lineTo(a,b);
     if(j%3===0){g.lineTo(a-19,b-22);g.lineTo(a+8,b-42);g.moveTo(a,b)}
    }
    g.lineTo(480*v,0);g.strokeStyle=c;g.lineWidth=w;g.stroke();
   }
  });
 }
 // Pyro
 function midnight(){
  const v=R(t,.3,.7);
  if(under){
   local(362+152*v,270-36*v,0,P(t,.08,.38,.85,1.26),()=>{
    glow(0,0,146,'#8240ffb0');
    path('M-8 -79 A80 80 0 1 0 78 14 Q-24 44 -8 -79Z',gradient(-49,-58,41,75,'#a65cff','#fa64b0',gold),sun,3);
    glint(35,-42,23);glint(-18,70,16);
   },.64+.36*v);
   return;
  }
  for(let j=0;j<3;j++){
   const u=R(t,.38+.105*j,1.02+.075*j),a=P(t,.26+j*.14,.51+j*.1,.97+j*.08,1.2+j*.1);
   const px=462+365*u,py=360-53*sin(PI*u)+23*(j-1);
   local(px,py,.4-.27*j,a,()=>{
    blade(0,0,0,1,1.13-j*.13,'#863aff','#f9a4ff');
    blade(-18,0,-.08,1,.84-j*.12,orange,sun);
    for(let i=-1;i<=1;i++)flame(-22-i*i*19,i*45,.32+sin(i+t*22)*.09,-1.43,.95,i===0);
   },.8+.4*u);
  }
  scar(789,366,-.7,.85,P(t,.92,1,1.1,1.28),'#df59ff',sun);
 }
 function eruption(){
  const drake=name==='Infernodrake',wall=name==='Lavabastion';
  if(under){
   if(wall){
    local(315,483,0,P(t,.03,.42,1.13,1.54),()=>{
     glow(0,-62,180,'#ff52299e');
     for(let i=-2;i<=2;i++){
      const h=R(t,.08+.1*Math.abs(i),.47+.1*Math.abs(i));
      basalt(i*61,0,.17*i,1.4,1,(2.35-.29*Math.abs(i))*h);
     }
    });
   }else lavaWake(329,499);
   return;
  }
  if(wall){
   const a=P(t,.16,.66,1.15,1.48);
   local(322,487,0,a,()=>{
    path('M-131 -123 Q-103 -32 -8 -57 L23 -26 53 -59 Q115 -51 143 -133 L130 0 Q20 47 -130 0Z',
     gradient(0,-75,0,24,'#652640','#341826','#ff6727'),orange,5);
    path('M-126 -105 Q-90 -14 -10 -45 L23 -14 55 -46 Q109 -34 138 -117',null,gold,6);
    for(let i=-2;i<=2;i++)flame(i*53,5, .39+.1*sin(i*6+t*19),i*.23);
   });
   for(const dir of [-1,1]){
    const v=R(t,.5,1);
    ribbon(q=>[410+395*q*v,401+dir*(71+18*sin(q*9-t*8))*sin(q*PI)],14*v*a,orange,gold);
   }
  }
  const n=drake?4:7;
  for(let j=0;j<n;j++){
   const v=drake?.68+j*.04:wall?.52+j*.055:.28+j*.086;
   const a=P(t,v,v+.16,v+.29,v+.54),k=R(t,v,v+.18);
   const px=drake?748+32*j:wall?491+j*52:395+j*68;
   if(!a)continue;
   glow(px,463,95*a,'#ff601ea5');
   flame(px,459,(drake?2.1:(.5+j*.14))*a,.1*sin(j+t*14),a);
   if(!wall)basalt(px,502,drake?(j-1.5)*.24:-.21,.98,a,k*(drake?1.76:.78+j*.103+.17*sin(8*j)));
  }
  if(drake){
   for(let i=-2;i<=2;i++){
    const u=R(t,.64+.065*Math.abs(i),1.02);
    const a=P(t,.61,.9,1.13,1.42);
    local(794,506,.25*i,a,()=>{
     const h=(342-45*Math.abs(i))*u;
     path('M-23 5 Q-46 -52 1 -'+h+' L25 5Z',gradient(0,0,0,-h,red,gold,'#fffccc00'));
     basalt(0,-h*.66,.12,.57,a,1.4);
    });
   }
  }
  for(let i=0;i<13;i++){
   const u=C((t-.85-.13*rand(i))/.57),a=sin(u*PI);
   if(a>.02)basalt(780+(rand(i+32)-.48)*345*u,482-sin(u*PI)*(160+128*rand(i+53)),i+t*6,.18+.18*rand(i+2),a);
  }
 }
 function roar(){
  if(under){
   local(x,y,0,P(t,.07,.33,.94,1.24),()=>{
    for(let j=0;j<9;j++){const a=j*TAU/9;flame(126*cos(a),120*sin(a),.76+.12*sin(j+t*24),a+PI/2)}
   });
   return;
  }
  const z=R(t,.28,1);
  local(x+141+49*z,y-32*sin(t*PI),0,P(t,.27,.62,.99,1.29),()=>{
   glow(0,0,142,'#ff6a30b5');
   // Mane, muzzle and fangs made from the negative space of the roar.
   path('M-80 27 L-100 -8 -79 -12 -92 -95 -36 -56 Q0 -73 36 -56 L92 -95 79 -12 100 -8 80 27 L92 24 44 80 45 40 0 70 -45 40 -44 80 -92 24Z',gradient(0,-87,0,65,'#ffdd53','#ff661f','#ae253588'),gold,4);
   path('M-62 -33 L-7 -10 Q-41 13 -62 -33 M62 -33 L7 -10 Q41 13 62 -33 M-17 4 L17 4 0 19Z','#652234');
   path('M-46 -21 L-17 -9 Q-38 -4 -46 -21 M46 -21 L17 -9 Q38 -4 46 -21',sun);
   path('M-39 12 L0 27 39 12 26 65 19 31 0 40 -19 31 -26 65Z',sun);
  },.45+.55*z);
  for(let i=0;i<3;i++){
   const u=R(t,.42+i*.11,.99+i*.1);
   local(x+65+143*u,370,0,sin(u*PI),()=>{
    ring(0,0,36,111,gold,8);ring(4,0,35,107,sun,3);
   },.41+u);
  }
  scatter(799,380,(t-.88)/.52,orange,sun);
 }
 function phoenix(){
  if(under){
   const u=R(t,.21,1);
   for(let j=0;j<3;j++){
    ribbon(q=>[288+472*q*u,463-218*sin(q*2.51*u)+(j-1)*(33-23*q)*sin(q*7-t*9+j)+15*sin(q*8+t*9)],
     P(t,.06,.43,.89,1.34)*(14-j*2),j===1?'#7242b6':red,j===1?'#e391ff':gold);
   }
   for(let i=0;i<10;i++){
    const f=(i*.1+t*1.9)%1;
    flame(318+436*u*f,464-222*sin(f*2.4*u)-69*f*rand(i),.23*sin(PI*f),-.36+.65*sin(i+t),decay,i%3===1);
   }
   return;
  }
  const v=R(t,.25,.99),k=P(t,.03,.39,1.01,1.34);
  local(406+391*v,354-65*sin(PI*v),.08,k,()=>{
   glow(0,0,175,'#ff7e32ab');
   for(const side of [-1,1])local(0,0,.32*sin(t*11)*side,1,()=>{
    for(let j=0;j<6;j++){
     const r=j*.181;
     local(0,0,r,1,()=>{
      path('M0 2 Q84 -37 141 -124 Q124 -13 0 24Z',gradient(12,0,135,-74,orange,j%2?'#ff3f26':'#dd3771',j%2?gold:'#fb8fff'),gold,2);
      path('M6 3 Q85 -13 132 -101 Q93 -17 6 13',j%2?sun:gold);
     },1-j*.07);
    }
   },side,1);
   path('M-9 -16 Q-22 -49 4 -76 L0 -57 19 -61 15 -51 34 -42 14 -38 Q37 8 0 77 Q-30 19 -9 -16Z',gold,sun,3);
   path('M-4 -11 Q10 -38 13 -20 L0 51Z',sun);
   local(0,21,0,1,()=>path('M-16 1 Q-22 50 -28 81 Q0 69 0 112 Q30 83 13 5Z',gradient(0,12,0,111,'#fffdd5','#ffba31','#fe3e1f00')));
   glint(0,0,32);
  },(.64+.47*v)*k);
  scatter(792,356,(t-.87)/.68,'#bf65fa',gold,21,1.25);
 }
 // Aqua
 function bubble(X,Y,k,a,c=sea){
  local(X,Y,0,a,()=>{
   ellipse(0,0,30,30,gradient(-20,-24,18,28,'#f0fdffce',c+'44','#b576eebb'));
   ring(0,0,30,30,foam,2.3);
   path('M-24 -5 Q-22 -22 1 -25 Q-15 -21 -24 -5',frost,frost,1);
   ellipse(16,17,3,2.3,sun);
  },k);
 }
 function crest(X,Y,z,a,ink=false){
  local(X,Y,0,a,()=>{
   const dark=ink?'#281254':navy,mid=ink?'#086897':'#128fc7',lit=ink?'#4fffca':foam;
   path('M-214 5 Q-107 -21 -88 -135 Q-78 -241 27 -232 Q107 -229 114 -151 Q87 -177 73 -148 Q55 -184 28 -148 Q-19 -80 146 0 Q-39 41 -214 5Z',gradient(0,0,70,-221,dark,mid,sea,lit),lit,4);
   path('M-198 4 Q-73 -31 -72 -138 Q-79 10 88 5 Q-93 22 -198 4Z',dark);
   path('M-151 3 Q-86 -15 -76 -83 Q-77 -20 -21 1 Q-84 -23 -151 3Z',lit);
   path('M-86 -154 Q-68 -245 25 -238 Q103 -240 118 -145 Q89 -172 84 -128 Q74 -173 53 -155 Q43 -166 25 -142 Q7 -184 -16 -142 Q-31 -171 -47 -143 L-57 -162Z',lit);
   path('M-76 -181 Q-27 -276 75 -218 Q-11 -252 -76 -181 M43 -208 Q106 -201 116 -152 Q94 -188 43 -208',frost);
   path('M-60 -84 Q-34 -12 118 2 Q38 -23 -4 -80 Q26 -4 -60 -84Z',lit);
   for(let j=0;j<12;j++){
    const u=(t*2+j/12)%1;
    ellipse(12+130*u,-201-66*sin(u*PI)+89*u*u+rand(j)*18,4+j%4,7+j%4,frost);
   }
  },z);
 }
 function vice(){
  if(under){
   wake(300+495*fly,475,1.06,P(t,.04,.4,1.08,1.45));
   return;
  }
  for(const side of [-1,1]){
   const X=461+351*fly,Y=369+side*(71+69*sin(PI*fly)-57*hit);
   const a=P(t,.11,.49,1.05,1.38);
   local(X,Y,side*(.3-.66*fly),a,()=>{
    path('M-138 -28 Q-54 102 78 48 L128 -19 64 1 34 -17 21 2 -9 -21 -18 -4 -71 -51Z',gradient(0,-52,0,55,foam,sea,navy),frost,3);
    path('M-126 -23 Q-45 79 64 40 L99 3 Q-40 42 -126 -23Z',foam);
    path('M-90 -17 L-6 14 -32 12Z',frost);
   },.88,.88*side);
   ribbon(q=>[396+(X-401)*q,364+(Y-364)*q+side*38*sin(PI*q)],13*a,'#0886daba',foam);
  }
  scatter(812,358,(t-.91)/.51,sea,frost,16);
 }
 function cyclone(){
  const a=P(t,.1,.48,1.03,1.46);
  if(under){
   wake(x,y+126,.9,a);
   ribbon(q=>[237+(x-188)*q,418-151*sin(q*PI)+sin(q*8+t*7)*23],19*a,'#45d5f4af',foam);
  }
  const xx=x+149*fly;
  for(let j=0;j<4;j++){
   const offset=(t*2+j/4)%1;
   ribbon(q=>{
    const h=(q*.36+offset)%1;
    const r=135-q*83,angle=q*5+offset*TAU;
    return [xx+(q-.5)*97+r*cos(angle),y-153+293*q+34*sin(angle)+h*3];
   },(8.4-1.2*j)*a,j%2?'#72efdcca':'#179df2ca',frost);
  }
  if(!under){
   blade(770,356,.66,.97*P(t,.86,1,1.08,1.37),1.41,sea,frost);
   scatter(804,417,(t-.84)/.61,sea,frost);
  }
 }
 function eclipse(){
  if(under){
   wake(415+315*fly,476,1.24,P(t,.12,.47,1.06,1.5),'#824de6',foam);
   return;
  }
  const a=P(t,.08,.56,1,1.38),v=R(t,.46,1);
  local(461+315*v,344-30*sin(PI*v),t*.7,a,()=>{
   glow(0,0,165,'#7943faba');
   ellipse(0,0,85,85,gradient(-36,-62,41,71,'#663aa8','#17134a','#091830'));
   ring(0,0,86,86,'#b291ff',6);
   path('M-43 -73 A86 86 0 1 1 -73 42 A77 77 0 1 0 -43 -73',sea,foam,4);
   for(let i=0;i<3;i++){
    const r=t*5+i*TAU/3;
    ribbon(q=>[(44+81*q)*cos(r+q*3),(44+81*q)*sin(r+q*3)],11,i===1?'#c358f1':sea,foam);
   }
   glint(67,-48,35);
  },a*(.93+.16*fly));
  scar(780,362,-.19,1.11,P(t,.9,1,1.13,1.31),'#8a73ff',foam);
 }
 function cutter(){
  if(under){
   const xx=x+88;
   for(let j=0;j<3;j++)ribbon(q=>[203+q*(xx-173),443+18*j-15*sin(q*9+t*10)-83*q**3],
    (17-3*j)*P(t,.11,.5,1.01,1.3),navy,foam);
   return;
  }
  const a=P(t,.21,.61,1.02,1.37);
  local(x+144,401-.34*(x-300),-.12,a,()=>{
   path('M-114 109 Q-6 63 -41 -87 Q89 16 49 67Z',gradient(-40,3,62,0,navy,sea,foam),frost,4);
   path('M-27 -59 Q61 16 38 67 L20 72 Q47 11 -27 -59',frost);
  });
  scar(786,347,-.61,1.02,P(t,.81,1,1.04,1.36),sea,frost);
  scatter(771,431,(t-.83)/.57,sea,frost);
 }
 function lancer(){
  if(under){
   wake(370,482,1,P(t,.07,.42,1.1,1.51));
   return;
  }
  const a=P(t,.18,.53,1.05,1.35),X=475+333*fly;
  local(X,358-44*sin(PI*fly),-.16+.34*fly,a,()=>{
   path('M-167 3 L-77 -36 -31 -20 50 0 -33 20 -90 24Z',gradient(0,-29,0,27,foam,sea,navy),frost,3);
   path('M-170 0 L-42 -4 50 0 -32 12Z',sun);
   for(const dir of [-1,1])local(-72,0,0,1,()=>{
    path('M40 9 Q-29 14 -79 56 L-125 53 -87 45 -112 22 -72 40 -34 20 -39 66 -17 45 1 42 -20 35Z','#ff625d','#ffde9f',3);
   },1,dir);
   for(const dir of [-1,1])ribbon(q=>[-185+225*q,dir*32*sin(q*8+t*10)*sin(PI*q)],6,'#ff9c68',sun);
   glint(41,0,26);
  },.51+.5*fly);
  scatter(783,370,(t-.9)/.52,'#ff8178',frost);
 }
 function saw(){
  if(under){
   crest(x-38,493,.8,P(t,.14,.55,.94,1.24));
   return;
  }
  const a=P(t,.23,.57,1.08,1.45);
  local(x+114+41*fly,y-20,t*8,a,()=>{
   for(let j=0;j<11;j++)local(0,0,j*TAU/11,1,()=>{
    path('M82 -27 L118 -22 71 30 53 27Z',gradient(50,0,110,0,'#4e5f90',sea,frost),frost,2);
    path('M75 28 L118 -22 87 0Z','#c8e8ff');
   });
   ring(0,0,69,69,'#132f54',14);ring(0,0,70,70,sea,8);ring(0,0,73,73,frost,2);
   for(let i=0;i<3;i++)blade(0,0,i*TAU/3,.92,.49,navy,frost);
  },.73+.28*fly);
  scar(789,367,.63,1,P(t,.92,1,1.08,1.26),sea,frost);
 }
 function fortress(){
  const a=P(t,.05,.47,1.07,1.55);
  if(under){
   wake(308,477,1.25,a);
   local(308,352,0,a,()=>bubble(0,0,5,.32));
   return;
  }
  const v=R(t,.5,1);
  for(let j=0;j<9;j++){
   const angle=(j-4)*.354+sin(t*8)*.12;
   const u=R(t,.43+.032*Math.abs(j-4),1+.026*Math.abs(j-4));
   const tx=319+151*cos(angle),ty=337+153*sin(angle);
   bubble(tx+(808-tx)*u,ty+(370-ty)*u+28*sin(t*7+j)*sin(PI*u),.77+.23*cos(t*11+j)+.56*v,a*(1-hit*.85));
  }
  blade(406,344,.02,.72*a,1.36,'#76e6ea80',frost);
  scatter(809,391,(t-.89)/.54,sea,frost,16);
 }
 function moon(){
  const a=P(t,.04,.43,1.06,1.45);
  if(under){
   wake(x+91,484,1.23,a,'#ff94cb',frost);wake(435+332*fly,502,.91,a);
   return;
  }
  const X=462+337*fly,Y=323-77*sin(PI*fly)+52*fly;
  local(X,Y,0,a,()=>{
   glow(0,0,114,'#ffb3eacd');
   ellipse(0,0,42,42,gradient(-21,-31,15,41,frost,'#ffc9f2','#9284e9','#9dfffd'));
   ring(0,0,41,41,frost,3);ellipse(-15,-17,10,8,frost);
   for(let j=0;j<3;j++){
    const r=t*3+j*TAU/3;
    ribbon(q=>[89*cos(r+q*1.75),66*sin(r+q*1.75)],16,j%2?sea:'#ff9fd9',frost);
    glint(89*cos(r),66*sin(r),15);
   }
  },.53+.53*a);
  for(let i=0;i<3;i++){
   const u=C((t-.52-i*.13)/.56);
   blade(414+396*u,363,0,.88*sin(PI*u),.52+.76*u,'#f296cf',frost);
  }
 }
 function beacon(){
  if(under){wake(390,487,1.2,P(t,.08,.54,1.09,1.48));return}
  const X=452,Y=320+17*cos(t*9),p=R(t,.64,1),a=P(t,.13,.55,1.07,1.43);
  local(X,Y,0,a,()=>{
   glow(0,0,113,'#ffc33cbd');
   for(let i=0;i<8;i++){
    const r=i*TAU/8+t*.92;
    local(0,0,r,.9,()=>path('M49 0 L67 -7 103 0 67 7Z',gold,sun,2));
   }
   ring(0,0,51,51,foam,4);ellipse(0,0,32,32,gold);glint(0,0,58);
   if(p>.005){
    local(0,0,.17+.42*(1-p),1,()=>{
     const L=367*p;
     path('M4 -9 L'+L+' -65 L'+L+' 65 L4 9Z',gradient(0,0,360,0,'#71f1fff0','#ffc338c2','#ffeb7370'));
     for(let j=-1;j<=1;j++)line(0,j*9,L,j*48,j===0?sun:foam,j===0?13:4);
    });
   }
  });
  scatter(806,395,(t-.91)/.6,gold,sun);
 }
 function abyss(){
  const a=P(t,.06,.47,1.08,1.54),u=R(t,.26,1);
  if(under){
   crest(422+218*u,498,(.48+.86*u)*a,a,true);
   wake(476+214*u,492,1.53,a,foam,'#5ff1ee');
   return;
  }
  local(451+331*u,441-55*u,0,a*(1-.26*hit),()=>{
   glow(0,0,171,'#9f46ec86');
   ellipse(0,0,103,85,gradient(-70,-51,64,74,'#015589','#1f134a','#071f49'));
   for(let j=0;j<5;j++){
    const angle=j*TAU/5-t*6;
    ribbon(q=>{
     const r=24+129*q;
     return [r*cos(angle+q*3.51),r*.78*sin(angle+q*3.51)];
    },16,j%2?'#802cc3':'#047dbb',j%2?'#f19cfb':'#62ffcc');
   }
   for(let j=0;j<9;j++){
    const r=j*TAU/9-5*t;
    bubble(139*cos(r),117*sin(r),.27+.17*sin(t*7+j),1,j%2?'#86ff8c':'#ff72da');
   }
  },.45+.57*u);
  scatter(808,393,(t-.9)/.6,'#75fbb5',frost,13);
 }
 // Thunder. The discharge branches hold their shape for several frames,
 // then snap to a new channel as the strike travels.
 function bolt(X,Y,U,V,seed,w){
  const dx=U-X,dy=V-Y,len=Math.hypot(dx,dy)||1,n=11;
  const pts=[[X,Y]];
  for(let j=1;j<n;j++){
   const u=(j+.56*rand(seed+j))/n;
   const off=(rand(seed+Math.floor(t*12)*97+12*j)-.5)*Math.min(len*.4,66);
   pts.push([X+dx*u+dy/len*off,Y+dy*u-dx/len*off]);
  }
  pts.push([U,V]);
  for(const [col,k] of [['#1c84ff65',5.4],['#46cfffbc',2.9],['#ffdb36',1.65],[sun,.67]]){
   g.beginPath();g.moveTo(X,Y);
   for(const [a,b] of pts)g.lineTo(a,b);
   for(let j=3;j<10;j+=4){
    const [a,b]=pts[j],m=j===3?.16:-.16;
    g.moveTo(a,b);g.lineTo(a+dy*m,b-dx*m);g.lineTo(a+dy*m+dx*.14,b-dx*m+dy*.14);
   }
   g.lineJoin='bevel';g.strokeStyle=col;g.lineWidth=w*k;g.stroke();
  }
 }
 function crown(){
  const rise=R(t,.05,.46),a=P(t,.03,.46,1.06,1.54),X=390+123*rise,Y=312-73*rise;
  if(under){
   local(X,Y,0,a,()=>{
    glow(0,0,166,'#ffdb46c8');
    for(let j=-3;j<=3;j++)local(0,0,j*.46,.84,()=>{
     path('M-11 -42 L0 -143 11 -42',gradient(0,-42,0,-143,'#ffdb45ae','#ffdb4500'));
    });
    bolt(-101,-32,-193,82,83,2);bolt(107,-32,163,87,26,2);
   });
   return;
  }
  local(X,Y,0,a,()=>{
   path('M-114 -51 L-60 2 -57 -71 -26 -7 0 -98 26 -7 57 -71 60 2 114 -51 84 45 Q0 75 -84 45Z',
    gradient(0,-82,0,61,sun,'#ffcd37','#be5d0a',gold),sun,4);
   path('M-91 -24 L-50 23 -50 -33 -23 15 0 -54 23 15 50 -33 50 23 91 -24 74 35 Q0 60 -74 35Z',
    gradient(0,-36,0,57,'#1fb5f4','#153399'),gold,4);
   path('M0 -20 L23 19 0 56 -23 19Z',foam,sun,4);
   path('M0 -11 L0 45 -16 19Z','#238fe8');
   for(let i=-2;i<=2;i++)glint(i*57,-93+22*Math.abs(i),16+4*sin(t*12+i));
  },.4+.59*rise);
  const v=R(t,.55,1),X2=X+299*v,Y2=Y+16+109*v;
  if(v>.01)local(0,0,0,a,()=>{
   for(let i=-1;i<=1;i++){
    const r=sin(v*PI)*i;
    bolt(X,Y+18,X2,Y2+125*r,35+i*16,i===0?7:3);
   }
   glow(X2,Y2,75,'#ffdb4bcb');glint(X2,Y2,54);
   if(hit>.01)bolt(849,165,808,370,2,7*hit);
  });
 }
 function spring(){
  if(under){
   const u=R(t,.14,.41),a=P(t,.08,.27,.92,1.18);
   for(let j=0;j<6;j++){
    local(322+j*17*u,481-(j+1)*(9+36*u),-.27,a,()=>{
     ring(0,0,69-j*6,17,navy,9);ring(0,0,69-j*6,17,gold,5);ring(0,0,69-j*6,17,sun,2);
    });
   }
   local(0,0,0,a,()=>bolt(310,486,x,y,30,4));
   return;
  }
  const v=R(t,.53,1),a=P(t,.21,.58,1.02,1.38);
  local(x+135*v,y,0,a*(.39+.61*v),()=>{
   for(let j=0;j<3;j++)local(0,0,j*TAU/3+t*6,1,()=>{
    blade(91,0,0,.96,.91,gold,sun);bolt(75,45,64,-76,j*3,2.6);
   });
  });
  scar(800,368,.87,.83,P(t,.86,1,1.01,1.24),gold,sun);
 }
 function blitz(){
  if(under){
   const a=P(t,.05,.39,.96,1.35);
   for(let j=0;j<3;j++){
    const X=350+j*180;
    local(X,216+10*sin(t*6+j),0,a,()=>{
     path('M-118 -4 Q-94 -57 -58 -35 Q-30 -96 30 -43 Q72 -62 81 -32 Q117 -28 128 6 Q0 -10 -118 -4Z',
      gradient(0,-58,0,8,'#635beb','#403fa0','#16a7d7'),foam,2);
     path('M-82 -9 Q-36 -23 98 -8',null,sun,3);
    });
   }
   return;
  }
  for(let j=0;j<3;j++){
   const start=.25+j*.24,X=367+214*j,Y=215,u=R(t,start,start+.25);
   local(X,Y,0,P(t,start,start+.14,start+.33,start+.59),()=>{
    bolt(-36,0,4,204*u,j*58,6);
    glow(4,204*u,69,'#ffc941af');glint(4,204*u,31);
   });
  }
  for(let j=0;j<3;j++){
   const a=P(t,.26,.67,1,1.34);
   ribbon(q=>[320+(x-190)*q,301-79*sin(PI*q)+(y-300)*q+j*26],
    a*9,j===1?gold:'#76e6ff87',frost);
  }
 }
 function rush(){
  const a=P(t,.11,.49,1.1,1.36);
  if(under){
   for(let j=0;j<4;j++){
    const Y=291+48*j;
    ribbon(q=>[171+q*(x-86),Y-74*q+sin(q*7+t*8)*28],a*(14-j),j===1?gold:'#2ec6edb3',frost);
   }
   local(0,0,0,a,()=>bolt(207,408,x+63,y-4,243,5));
   return;
  }
  for(let j=-1;j<=1;j++){
   const u=R(t,.59+(j+1)*.06,.98+(j+1)*.04);
   const X=x+144*u+j*51,Y=y-122+131*u-j*18;
   local(X,Y,0,P(t,.41,.74,1.01,1.32),()=>{
    bolt(-88,-87,29,74,221+j,3);
    scar(0,0,.85,.98,.94,gold,sun);
   });
  }
 }
 // Leaf
 function leaf(X,Y,r,k,lit=false){
  local(X,Y,r,1,()=>{
   path('M-22 0 Q-6 -25 28 0 Q2 22 -22 0Z',lit?gold:'#3dc65b',lit?sun:lime,2);
   path('M-22 0 Q-6 -25 28 0Z',lit?sun:lime);
   line(-19,0,20,0,lit?'#ee7a15':'#216a52',2);
  },k);
 }
 function briar(X,Y,r,k){
  local(X,Y,r,1,()=>{
   path('M-5 9 L9 -24 5 8Z','#9b3421','#ffc551',2);
  },k);
 }
 function pounce(){
  const a=P(t,.07,.5,1.11,1.49);
  const L=R(t,.18,.97)*523;
  for(let j=0;j<2;j++){
   const r=j*PI,sign=under?-1:1;
   function curve(q){
    const z=q*L/523;
    return [305+L*q,453-180*sin(z*PI)-95*z+sign*55*sin(z*10+r+t*4)];
   }
   if(under){
    ribbon(curve,16*a,'#10574c',lime);
   }else if(a>.02){
    for(let i=0;i<7;i++){
     const [X,Y]=curve(i/7);
     leaf(X,Y,sin(i+t)+r,a*(.39+rand(i)*.65));
    }
   }
  }
  local(790,371,0,P(t,.74,.99,1.04,1.42),()=>{
   for(let j=0;j<2;j++){
    const u=(j*PI+t*4);
    ribbon(q=>[102*cos(q*3.6+u),98*sin(q*3.6+u)],14,'#217253',lime);
    for(let l=0;l<5;l++){
     const r=u+l*.65;
     briar(93*cos(r),89*sin(r),r-PI/2,1.3);
    }
   }
  },1.39-.52*hit);
 }
 function faultline(){
  const a=P(t,.09,.44,1.09,1.47);
  if(under){
   for(let j=0;j<6;j++){
    const u=R(t,.24+j*.1,.45+j*.11);
    basalt(360+j*77,502,.38,.98,a*u,1.31*u,false);
   }
   return;
  }
  for(const side of [-1,1]){
   const X=x+145;
   local(X,y-51,side*.49,.91*a,()=>{
    path('M-54 50 Q66 4 99 -91 L107 -22 144 -44 110 0 158 7 Q85 58 -54 74Z',
      gradient(0,54,63,-49,'#61372c','#ce8731',lime),sun,3);
    path('M-30 58 Q54 43 108 -11 Q64 48 -30 65Z',gold);
    for(let j=0;j<4;j++)leaf(54+j*26,28-j*11,-.3+j*.44,.6+j*.09);
   },a,a*side);
  }
  for(let j=0;j<11;j++){
   const u=(t*1.3+j/11)%1;
   leaf(x+153-311*u,367-(68+rand(j)*180)*sin(PI*u),j+t*7,a*sin(PI*u));
  }
 }
 function canopy(){
  const a=P(t,.01,.53,1.04,1.62),u=R(t,.03,.53),X=530,Y=503;
  if(under){
   local(X,Y,0,a,()=>{
    glow(0,-188,181,'#ffdb419e');
    for(let i=-2;i<=2;i++){
     const off=i*99;
     path('M0 0 Q'+(i*8-85)+' -190 '+off+' '+(-289+39*Math.abs(i))+' Q'+(i*9+28)+' -219 39 0Z',
      gradient(-63,-188,46,-7,'#27af5a','#376349','#a07134'),lime,3);
    }
    path('M-97 7 Q-14 -20 -11 -96 L-1 -32 Q30 -99 58 -114 Q38 -52 120 0 L37 -9 Q6 -27 -97 7',lime);
   },1,u);
   return;
  }
  const v=R(t,.14,.64);
  local(X,Y-268*u,0,a,()=>{
   const bloom=P(t,.35,.73,1.08,1.44);
   for(let j=0;j<5;j++){
    const px=(j-2)*95,py=Math.abs(j-2)*32;
    local(px,py,0,v,()=>{
     path('M-62 16 Q-90 -20 -40 -25 Q-32 -71 9 -50 Q38 -59 45 -31 Q88 -16 63 17 Q26 40 -6 17 Q-33 42 -62 16',
      gradient(0,-61,0,39,lime,'#4abb4a','#0b7252'),lime,2);
     for(let i=0;i<6;i++)leaf(-61+i*23, -22+sin(i*5+t*5)*11,i*.61,.72,i===2);
     local(1,-11,t,1,()=>{
      for(let i=0;i<5;i++)local(0,0,TAU*i/5,1,()=>ellipse(0,-15,8,17,sun));
      ellipse(0,0,10,10,gold);
     },bloom);
    },v);
   }
   glow(0,-36,119,'#ffda48cc');glint(0,-26,55*bloom);
  });
  const z=R(t,.53,1);
  local(546,226,0,P(t,.48,.77,1.07,1.39),()=>{
   for(let j=0;j<4;j++){
    const xx=(225+20*j)*z,Y=(99+27*j)*z;
    path('M-16 -4 L'+xx+' '+(Y-15)+' L'+xx+' '+(Y+17)+'Z','#fdeb6a79');
    line(-12,0,xx,Y,sun,5);
   }
  });
  for(let i=0;i<14;i++){
   const time=(t*1.6+i/14)%1;
   leaf(386+rand(i)*354+68*sin(time*PI),244+254*time,time*7+i,a*.68*sin(time*PI),i%3===0);
  }
 }
 g.save();
 try{
  switch(name){
   case 'Blazetail':midnight();break;
   case 'Infernodrake':case 'Lavabastion':case 'Volcanox':eruption();break;
   case 'Cindercub':roar();break;
   case 'Lavathan':phoenix();break;
   case 'Tideclaw':vice();break;
   case 'Riptalon':cyclone();break;
   case 'Abyssalord':eclipse();break;
   case 'Razorfinn':cutter();break;
   case 'Coralith':lancer();break;
   case 'Reefrazor':saw();break;
   case 'Aquavelle':fortress();break;
   case 'Pearlora':moon();break;
   case 'Tidalume':beacon();break;
   case 'Krakenor':abyss();break;
   case 'Voltrix':spring();break;
   case 'Stormvex':blitz();break;
   case 'Thundermaw':crown();break;
   case 'Thundoraptor':rush();break;
   case 'Mossback':pounce();break;
   case 'Briarhorn':faultline();break;
   case 'Elderbloom':canopy();break;
  }
 }finally{g.restore()}
 return true;
};
})();
