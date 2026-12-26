'use strict';
// Pixel primitives shared by the gallery and its close-up instruments.
function skyPixels(c,H){
 const {round,min,max,floor,abs,sqrt}=Math;
 const r=pencil(c);
 function line(col,x,y,...points){
  for(let j=0;j<points.length;j+=2){
   const u=points[j],v=points[j+1],n=max(1,abs(u-x),abs(v-y));
   for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,1,1,col);
   x=u;y=v
  }
 }
 function poly(col,...p){
  const ys=p.filter((v,i)=>i%2),l=max(0,round(min(...ys))),h=min(H,round(max(...ys))),xs=[];
  for(let y=l;y<h;y++){
   xs.length=0;
   for(let i=0;i<p.length;i+=2){
    const b=(i+2)%p.length;
    if((p[i+1]>y)!==(p[b+1]>y))xs.push(round(p[i]+(y-p[i+1])*(p[b]-p[i])/(p[b+1]-p[i+1])))
   }
   xs.sort((a,b)=>a-b);
   for(let i=1;i<xs.length;i+=2)r(xs[i-1],y,xs[i]-xs[i-1]+1,1,col)
  }
  line(col,...p,p[0],p[1])
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-j*j/(b+.18)**2));r(x-d,y+j,d*2+1,1,col)
  }
 }
 function ring(x,y,...parts){
  for(let i=0;i<parts.length;i+=2)oval(x,y,parts[i],parts[i],parts[i+1])
 }
 function star(x,y,a,k){
  const b=max(1,round(a*.31));
  poly(k,x-a,y,x-b,y-b,x,y-a,x+b,y-b,x+a,y,x+b,y+b,x,y+a,x-b,y+b)
 }
 function shine(x,y,a,k){
  if(a<1)return;
  r(x-a,y,a*2+1,1,k);r(x,y-a,1,a*2+1,k);
  if(a>3)r(x-1,y-1,3,3,k);
  r(x,y,1,1,'#fffef4')
 }
 function glow(x,y,a,col,opacity='99'){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,col+opacity);g.addColorStop(1,col+'00');r(x-a,y-a,2*a,2*a,g)
 }
 function fade(y,h,...cols){
  const g=c.createLinearGradient(0,y,0,y+h);
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col));return g
 }
 function rim(x,y,w,h,col,highlight='#ffdf90',edge='#170e31'){
  r(x-2,y,w+4,h,edge);r(x,y-2,w,h+4,edge);
  r(x,y,w,h,col);r(x,y,w,1,highlight);r(x,y+1,1,h-2,highlight);
  r(x+1,y+h-2,w-1,2,'#26134059')
 }
 return {c,r,line,poly,oval,ring,star,shine,glow,fade,rim}
}

function buildSkyGallery(){
 const W=69,H=55,w=W*16,h=H*16,X=w/2,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {sin,cos,abs,PI,round,floor,min,max,sqrt}=Math;
 const {r,line,poly,oval,ring,star,shine,glow,fade,rim}=skyPixels(c,h);
 const rand=prng(12872),n=a=>floor(a*rand()),pick=a=>a[n(a.length)];
 const dark='#0d0e27',blue='#171b45',delft='#293569',cobalt='#4354a1',iris='#9979c9',lilac='#dac0f6',
  claret='#491d41',wine='#872440',red='#c93c53',rose='#ff6771',pink='#ffbad4',chestnut='#71364a',
  copper='#bb6147',orange='#ed9544',gold='#ffcc5a',peach='#ffe59d',cream='#fff9dd',
  bay='#143868',jade='#12647b',aqua='#24b2be',ice='#79f8e8',foam='#dbfffc';
 const blocked=new Set(),sparkles=[],orbits=[];
 // The same balcony outline drives the stonework and the walk mask.
 const margin=y=>3+max(0,15-y,y-42);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(y<12||y>49||x<margin(y)||x>=W-margin(y))blocked.add(x+','+y)
 }
 function block(x,y,a,b){
  for(let i=y;i<y+b;i++)for(let j=x;j<x+a;j++)blocked.add(j+','+i)
 }
 function brass(x,y,a,b=5){
  rim(x,y,a,b,copper);r(x+1,y+1,a-1,2,gold);
  if(a>16)for(let u=4;u<a;u+=8)r(x+u,y+3,2,1,chestnut)
 }
 function post(x,y,z){
  rim(x-8,y,17,z,claret);r(x-7,y,11,z,copper);r(x-6,y,5,z,gold);r(x-5,y,2,z,peach);
  r(x+2,y,3,z,chestnut);r(x+6,y,1,z,orange);
  for(const j of [0,8,z-13,z-6])brass(x-12,y+j,25);
  star(x,y+z/2,10,dark);star(x,y+z/2,7,gold);star(x,y+z/2,4,cream)
 }
 function light(x,y,col=ice){
  rim(x-5,y-10,11,21,chestnut);brass(x-9,y-13,19,4);brass(x-9,y+10,19,4);
  oval(x,y,7,10,dark);oval(x,y,6,9,col);oval(x-1,y-1,3,7,cream);
  glow(x,y,40,col);sparkles.push([x,y,cream])
 }
 function moon(x,y,a,k=peach){
  ring(x,y,a,dark,a-1,k,a-5,orange,a-6,gold);
  ring(x+4,y-4,a-5,blue);star(x+6,y-4,4,cream)
 }
 function sky(){
  r(0,0,w,h,fade(0,h,dark,delft,'#69438c',dark));
  for(let i=0;i<2300;i++)r(n(w),n(h),1+n(2),1,pick([pink,lilac,cobalt,ice]));
  for(let i=0;i<80;i++)sparkles.push([n(w),n(h),pick([pink,ice])]);
  for(let y=12;y<=49;y++){
   const left=margin(y)*16,top=y*16,a=w-left*2;
   r(left-17,top,a+34,42,dark);r(left-14,top,a+28,39,chestnut);
   r(left-12,top,a+24,32,copper);r(left-11,top,a+22,30,dark);
   r(left-10,top,a+20,25,delft);r(left-8,top,a+16,18,peach);
   for(let x=left;x<w-left;x+=16){
    const k=(x/16+y)%2;
    r(x,top,16,16,blue);r(x+1,top+1,15,15,k?'#44467e':'#474c88');
    r(x+2,top+2,13,1,'#7973ae');r(x+2,top+3,1,11,'#7270a4');
    r(x+1,top+15,15,1,'#303263');
    if(n(8)===0)star(x+8,top+8,3,'#6164a7')
   }
  }
  for(const s of [-1,1]){
   const x=X+s*250;
   for(let j=0;j<2;j++){
    const y=306+j*310;
    rim(x-241,y,482,70,blue);r(x-238,y+3,476,62,copper);
    r(x-237,y+5,474,58,gold);r(x-235,y+7,470,54,jade);
    r(x-234,y+10,468,48,'#195579');
    for(let i=-216;i<=216;i+=24){
     line(aqua,x+i-12,y+34,x+i,y+19,x+i+12,y+34,x+i,y+49,x+i-12,y+34);
     star(x+i,y+34,4,jade);r(x+i-1,y+33,3,3,aqua)
    }
   }
  }
  rim(X-68,231,136,563,copper);
  for(const s of [-1,1]){
   const x=X+s*63;r(x,233,2,559,gold);r(x+s*2,233,1,559,peach);
   for(let y=243;y<792;y+=10)r(x-1,y,4,4,chestnut)
  }
  r(X-60,231,121,563,claret);r(X-57,231,115,563,wine);r(X-52,231,105,563,'#972e55');
  for(let y=242;y<792;y+=26)for(const i of [-1,1])star(X+i*49,y,5,rose)
 }
 function window(x){
  const y=81;
  for(const [a,col] of [[76,dark],[73,copper],[71,gold],[69,blue],[63,orange],[60,dark],[57,fade(22,149,dark,cobalt,iris,rose,peach)]]){
   ring(x,y,a,col);r(x-a,y,2*a+1,97,col)
  }
  for(let j=0;j<130;j++){
   const u=n(99)-49;
   r(x+u,83-round(sqrt(57*57-u*u))+n(94),1+n(2),1,pick([lilac,pink,cream,ice]))
  }
  for(let a=-50;a<=50;a+=10){
   const b=106+n(38);
   r(x+a-5,b,10,173-b,cobalt);r(x+a-4,b+5,2,3,pink);
   r(x+a,b-7,2,7,cobalt)
  }
  for(let a=-48;a<=48;a+=16){
   const b=126+n(28);
   r(x+a-8,b,16,178-b,blue);r(x+a-4,b-6,9,8,blue);
   r(x+a,b-21,1,22,blue);r(x+a,b-21,1,2,peach);
   for(let j=b+5;j<175;j+=6)for(let i=-4;i<=4;i+=4)r(x+a+i,j,2,3,n(2)?gold:iris)
  }
  for(let j=0;j<11;j++){
   const a=PI*(j/10+1),u=x+round(55*cos(a)),v=y+round(55*sin(a));
   line(dark,x,y,u,v);line(copper,x+1,y+1,u+1,v+1);
   if(j%2)star(u,v,4,cream)
  }
  r(x-56,y,113,5,dark);r(x-56,y,113,1,gold);
  for(const i of [-28,0,28]){r(x+i-2,y,5,94,dark);r(x+i-1,y,1,94,orange)}
  moon(x,y,21);glow(x,y,41,peach,'70');
  brass(x-75,175,151,8);brass(x-68,185,137,4);
  for(const s of [-1,1]){
   line(gold,x,y+83,x+s*24,y+59,x+s*52,y+59);
   star(x+s*28,y+59,6,orange)
  }
 }
 function vault(){
  r(0,0,w,192,fade(0,192,dark,delft,blue,dark));
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const x=X+s*(183+143*j);
    window(x);post(x+s*72,52,136);light(x+s*72,129)
   }
   for(let j=0;j<3;j++){
    const x=X+s*(183+143*j);
    poly(fade(132,205,'#ffc99356','#ffc99300'),x-39,137,x+47,137,x-s*141+66,339,x-s*141-44,339)
   }
  }
  for(const [a,col] of [[126,dark],[121,orange],[118,gold],[114,chestnut],[109,copper],[106,dark],[101,delft],[97,blue],[92,gold],[88,dark],[82,fade(26,155,dark,cobalt,'#8474f7',ice)]]){
   c.save();c.beginPath();c.rect(X-128,0,257,189);c.clip();
   ring(X,136,a,col);r(X-a,136,2*a+1,53,col);c.restore()
  }
  glow(X,115,83,lilac);
  for(let j=0;j<42;j++){
   const a=j*PI/41;
   const u=X+round(95*cos(a)),v=136-round(95*sin(a));
   line(gold,u,v,X+round(103*cos(a)),136-round(103*sin(a)));
   if(j%4===0)star(u,v,4,peach)
  }
  for(let i=0;i<4;i++){
   const k=1-i*.13;
   for(let j=0;j<186;j++){
    const a=j*PI/93,x=round(49*k*cos(a)),y=round(20*k*sin(a)),b=.69+i*PI/2;
    r(X+x*cos(b)-y*sin(b),112+y*cos(b)+x*sin(b),2,2,i%2?peach:gold)
   }
  }
  ring(X,111,29,dark,26,copper,25,gold,21,orange,19,peach,14,cream);
  star(X,111,12,orange);star(X,111,9,cream);glow(X,111,58,gold);
  for(let j=0;j<110;j++){
   const x=n(144)-72,y=139-round(sqrt(72*72-x*x))+n(58);
   r(X+x,y,1+n(2),1,foam)
  }
  for(let i=0;i<10;i++){
   const y=164+i*8,a=45+i*4;
   rim(X-a,y,2*a+1,7,cobalt,lilac);r(X-a+5,y,2*a-10,1,cream);
   r(X-26-i,y,53+i*2,7,red);r(X-26-i,y,53+i*2,1,rose);
   for(const s of [-1,1])r(X+s*(22+i),y,2,5,gold)
  }
  for(const s of [-1,1]){
   post(X+s*97,110,85);light(X+s*97,142,peach);
   for(let i=0;i<10;i++){
    const x=X+s*(52+i*4),y=148+i*8;
    rim(x-4,y,9,22,chestnut,peach);r(x-2,y,3,19,copper);r(x-5,y,10,5,gold)
   }
   light(X+s*91,220)
  }
  block(28,12,13,3);
  for(let j=0;j<3;j++)for(const s of [-1,1])line(peach,X,221+j*6,X+s*6,225+j*6)
 }
 // A view through the glass floor. Inverted towers hang over the central star.
 function gallery(){
  const y=462;
  for(const [a,b,col] of [[197,158,dark],[193,155,copper],[190,152,gold],[187,149,chestnut],[184,146,dark],[179,142,delft],[175,137,blue],[166,129,gold],[164,127,dark],[159,122,fade(340,245,'#ff999c','#8357bd','#343595','#121249','#281d65','#783886')]])oval(X,y,a,b,col);
  for(let j=0;j<720;j++){
   const a=rand()*2*PI,x=X+154*cos(a)*rand(),v=y+117*sin(a)*rand();
   r(x,v,1+n(2),1,pick([iris,ice,cream,pink]));
   if(j%9===0)sparkles.push([x,v,pick([peach,ice,lilac])])
  }
  for(let j=0;j<120;j++){
   const a=j*PI/60;
   line(j%5?orange:peach,X+168*cos(a),y+130*sin(a),X+178*cos(a),y+140*sin(a));
   if(j%10===0){ring(X+185*cos(a),y+147*sin(a),6,dark,5,copper,4,gold,3,aqua);shine(X+185*cos(a),y+147*sin(a),2,cream)}
  }
  for(let tier=0;tier<2;tier++){
   for(let u=-140-tier;u<=140;u+=10+tier*6){
    const b=y-round(115*sqrt(1-(u/153)**2)),z=14+n(29)+tier*8;
    const col=tier?blue:cobalt;
    r(X+u-6,b-2,13,z,col);r(X+u-5,b+z-2,11,6,col);r(X+u-1,b+z+2,2,n(18)+6,col);
    for(let j=4;j<z-2;j+=6){
     r(X+u-3,b+j,2,3,n(3)?iris:peach);
     r(X+u+1,b+j,2,3,n(3)?cobalt:ice)
    }
   }
  }
  for(let j=0;j<3;j++){
   const a=j*PI/3;
   for(let i=0;i<780;i++){
    const b=i*PI/390,x=132*cos(b),v=68*sin(b);
    r(X+x*cos(a)-v*sin(a),y+(v*cos(a)+x*sin(a))*.79,1,1,'#9be7ffac')
   }
  }
  for(let u=-120;u<=120;u+=40){
   const z=round(sqrt(1-(u/157)**2)*120);
   r(X+u-1,y-z,3,z*2,'#17163876');r(X+u+2,y-z,1,z*2,'#62d9ec55')
  }
  for(let v=-90;v<=90;v+=30){
   const z=round(sqrt(1-(v/120)**2)*157);
   r(X-z,y+v-1,z*2,2,'#17163876');r(X-z,y+v+1,z*2,1,'#62d9ec44')
  }
  for(const i of [-66,20]){
   poly('#aeeaff1c',X+i,y-102,X+i+26,y-102,X+i+85,y+95,X+i+60,y+95);
   line('#eafdff52',X+i,y-102,X+i+60,y+95)
  }
  star(X,y,60,'#342154');star(X,y,56,copper);star(X,y,53,gold);star(X,y,46,peach);
  ring(X,y,24,dark,22,orange,19,red,16,gold,12,peach,7,cream);
  glow(X,y,62,gold);
  for(let j=0;j<4;j++){
   const a=11+j*3,planet=tileCanvas(2*a+1,2*a+1),p=skyPixels(planet.getContext('2d'),2*a+1);
   const colours=[[copper,gold,peach],[jade,aqua,ice],[claret,red,pink],[delft,cobalt,lilac]][j];
   p.ring(a,a,a,dark,a-2,colours[0],a-3,colours[1]);p.ring(a-2,a-2,a-5,colours[2]);p.ring(a-4,a-4,2,cream);
   for(let i=-a+4;i<=a-4;i++){
    const z=round(2*cos(i*.28+j));
    p.r(a+i,a+z+3,1,2,colours[0]);
    p.r(a+i,a+z+2,1,1,cream)
   }
   orbits.push([planet,a,j*PI/3,j*2.2])
  }
 }
 function books(x,y,w){
  rim(x,y,w,59,claret);r(x+4,y+4,w-8,53,dark);
  const binding=[red,orange,iris,jade,cobalt,rose,chestnut,aqua];
  for(let j=0;j<3;j++){
   for(let u=x+5;u<x+w-9;){
    const b=y+17+j*17,a=3+n(5),h=9+n(6);
    r(u,b-h,a,h,pick(binding));r(u,b-h,1,h,'#fff3db55');r(u,b-3,a,1,gold);u+=a+1
   }
   brass(x+1,y+18+j*17,w-2,4)
  }
  brass(x-2,y-1,w+4);brass(x-2,y+58,w+4);
  for(let i=0;i<4;i++)post(x+round((w-8)*i/3)+4,y,65)
 }
 function station(x,y,a){
  oval(x,y-3,a+10,9,'#0a103ba1');rim(x-a,y-27,2*a+1,20,chestnut);
  brass(x-a-3,y-31,a*2+7);brass(x-a+3,y-9,a*2-5);
  for(let j=-1;j<=1;j++){
   const b=round((a-6)*2/3);
   rim(x+j*b-floor(b/2)+2,y-23,b-4,9,claret,copper);star(x+j*b,y-19,4,gold)
  }
 }
 function darkroom(){
  block(8,12,9,6);
  const x=200,y=295;
  rim(x-64,y-103,129,93,claret);rim(x-57,y-98,115,78,wine);
  for(let i=0;i<15;i++)r(x-56+i*8,y-96,3,70,claret);
  brass(x-69,y-108,139);light(x,y-92,rose);glow(x,y-72,75,rose);
  for(let j=-59;j<=59;j++)r(x+j,y-70-j*j/280,1,2,dark);
  for(let j=-2;j<=2;j++){
   const a=x+j*22,b=y-70-round((a-x)**2/280);
   rim(a-8,b,17,19,peach);r(a-7,b+1,15,15,claret);star(a,b+8,5,rose);
   r(a-1,b-3,3,7,orange)
  }
  station(x,y,62);
  for(const a of [-1,1]){
   light(x+a*60,y-44,rose);rim(x+a*35-8,y-41,17,9,red);r(x+a*35-4,y-48,9,8,peach)
  }
  rim(x-24,y-39,49,14,dark);rim(x-21,y-37,43,9,rose);r(x-8,y-38,17,6,pink);glow(x,y-33,50,rose)
 }
 function projector(){
  block(52,12,9,6);
  const x=904,y=295;
  rim(x-60,y-112,120,73,blue);brass(x-65,y-116,130);
  rim(x-52,y-107,104,56,fade(y-107,56,dark,cobalt,iris,pink));
  for(let j=0;j<71;j++)r(x-48+n(97),y-105+n(41),1+n(2),1,cream);
  star(x,y-80,21,orange);star(x,y-80,17,peach);star(x,y-80,12,cream);
  for(const m of [-1,1]){post(x+m*60,y-108,78);light(x+m*60,y-65)}
  station(x,y,66);
  for(const m of [-1,1]){
   const a=x+m*38;
   ring(a,y-49,17,dark,15,copper,14,gold,12,cobalt,10,delft);
   for(let j=0;j<6;j++)ring(a+7*cos(j*PI/3),y-49+7*sin(j*PI/3),3,dark)
  }
  rim(x-19,y-52,39,20,jade);ring(x,y-44,14,dark,12,gold,10,blue,8,aqua,6,ice,4,cream);
  glow(x,y-50,36,ice)
 }
 function lounge(){
  const x=X,y=646;
  block(30,36,9,4);
  rim(x-68,y-73,137,46,wine);brass(x-69,y-75,139);
  for(let j=-6;j<=6;j++){
   const a=x+j*10;
   r(a-4,y-68,9,31,red);star(a,y-57,3,rose)
  }
  for(const m of [-1,1])light(x+m*64,y-54,gold);
  station(x,y,58);
  for(let j=-1;j<=1;j++){
   const a=x+j*30;
   oval(a,y-33,12,5,claret);oval(a,y-34,11,4,peach);
   if(j===0){
    oval(a,y-42,11,9,iris);r(a-9,y-42,19,4,gold);
    rim(a-7,y-55,15,4,copper);star(a,y-56,5,cream)
   }else{
    oval(a+7,y-40,5,5,peach);oval(a+7,y-40,3,3,chestnut);
    rim(a-6,y-42,13,7,cream);oval(a,y-42,6,2,copper)
   }
  }
 }
 function library(){
  for(const m of [-1,1]){
   const left=m<0?5:49;
   for(const j of [24,31]){
    block(left,j,15,3);
    books(left*16+4,j*16-15,232);
    for(let a=0;a<2;a++)light(left*16+6+a*228,j*16+10,gold)
   }
   for(const i of [0,1]){
    const x=X+m*(161+i*218),y=697;
    block(floor(x/16)-1,42,3,2);
    oval(x,y,29,7,dark);rim(x-20,y-28,41,24,jade);brass(x-24,y-32,49);
    for(const u of [-12,0,12])star(x+u,y-15,u===0?8:4,peach);
    brass(x-18,y-6,37);
    for(let j=0;j<28;j++){
     const a=rand()*52-26,b=y-42-n(32);
     line(j%2?jade:aqua,x,y-30,x+round(a),b);
     oval(x+round(a),b,3,5,j%3?aqua:ice)
    }
    for(let j=0;j<7;j++)star(x+n(48)-24,y-55-n(26),5,pick([pink,gold,lilac]))
   }
   for(let j=0;j<5;j++){
    const x=X+m*516,y=260+j*75;post(x,y,74);light(x,y+26,j%2?ice:gold)
   }
  }
  for(const m of [-1,1]){
   for(let j=0;j<3;j++){
    const x=X+m*(113+j*111),y=730;
    for(let i=-1;i<=1;i+=2){
     line(iris,x+i*32,y,x,y-16,x-i*32,y);
     line(cobalt,x+i*32,y,x,y+16,x-i*32,y)
    }
    star(x,y,10,blue);star(x,y,8,iris);shine(x,y,3,lilac);
    for(const u of [-41,41])star(x+u,y,4,iris)
   }
  }
  for(let j=0;j<5;j++){
   const y=770+j*8,a=45-j*2;
   rim(X-a,y,a*2+1,7,cobalt);r(X-25,y,51,7,red);r(X-25,y,51,1,rose);
   for(const m of [-1,1])r(X+m*20,y,2,6,peach)
  }
  for(let j=0;j<3;j++)for(const m of [-1,1])line(peach,X,786+j*5,X+m*6,782+j*5);
  for(const m of [-1,1])light(X+m*53,779)
 }
 sky();vault();gallery();darkroom();projector();lounge();library();
 return {cv,W,H,blocked,surf:[],decor:[],sparkles,orbits}
}

function drawSkyGallery(c,t){
 const {round,sin,cos}=Math,{r,shine,poly,glow}=skyPixels(c,world.H*16);
 const visible=(x,y)=>x>cameraX-60&&x<cameraX+surface.width+60&&y>cameraY-60&&y<cameraY+surface.height+60;
 for(const [x,y,k] of world.sparkles)if(visible(x,y))shine(x,y,round(sin(t/567+x+y)*4),k);
 for(const [planet,a,b,d] of world.orbits){
  const u=132*cos(t/(4200+200*a)+d),v=68*sin(t/(4200+200*a)+d);
  const x=552+round(u*cos(b)-v*sin(b)),y=462+round((v*cos(b)+u*sin(b))*.79);
  if(visible(x,y)){c.drawImage(planet,x-a,y-a);shine(x-3,y-4,4,'#fffdfd')}
 }
 if(visible(904,235)){
  for(const [j,col] of ['#ff8393','#ffdf82','#70ffe8'].entries()){
   const x=904+(j-1)*24+round(sin(t/720+j)*3);
   poly(col+'7e',900,246,x-12,198,x+12,198,908,246);glow(x,209,19,col)
  }
 }
 for(const x of [522,582]){
  if(!visible(x,600))continue;
  for(let i=0;i<3;i++){
   const u=(t/2080+i/3)%1;
   r(x+sin(u*8+x)*3,600-u*27,3+round(u*3),4,'#fff9e375')
  }
 }
}
