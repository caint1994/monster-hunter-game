'use strict';
// Beacon Strait. The centre of each plate holds the interactive prop.
// The longer horizon is revealed on small landscape screens.
const drawStraitCard=(()=>{
 const {sin,cos,PI,min,max,round,floor,abs,sqrt}=Math,X=330,H=96,T=PI*2;
 const ink='#0b0f29',night='#161e44',blue='#30366c',indigo='#514889',mauve='#936ba2',
  deep='#102e57',sea='#175187',bay='#167891',wave='#28b7bb',aqua='#55ebda',ice='#bafffb',
  plum='#562944',brick='#983841',red='#df4344',melon='#ff7958',blush='#ffb99a',
  chestnut='#6e3736',bronze='#b65a33',brass='#e88a33',gold='#ffbc47',sun='#ffe178',
  ivory='#fff6c3',white='#ffffff',jade='#1c7669',leaf='#59cb89',fog='#a2b6df';
 const skies=[
  [night,blue,indigo,'#ee8195','#ffcf8a'],
  ['#091337','#14366e','#0e7699','#40c2c2','#f4e49e'],
  ['#100f32','#282764','#675091','#be6f89','#feab7d']
 ];
 function brush(c){
  const r=pencil(c);
  function line(k,...a){
   for(let i=2;i<a.length;i+=2){
    const x=a[i-2],y=a[i-1],dx=a[i]-x,dy=a[i+1]-y,n=max(1,abs(dx),abs(dy));
    for(let j=0;j<=n;j++)r(x+dx*j/n,y+dy*j/n,1,1,k)
   }
  }
  function poly(k,...a){
   const ys=a.filter((_,i)=>i%2),lo=max(0,min(...ys)),hi=min(H,max(...ys)),xs=[];
   for(let y=lo;y<hi;y++){
    xs.length=0;
    for(let i=0;i<a.length;i+=2){
     const b=(i+2)%a.length;
     if((a[i+1]>y)!==(a[b+1]>y))xs.push(round(a[i]+(y-a[i+1])*(a[b]-a[i])/(a[b+1]-a[i+1])))
    }
    xs.sort((u,v)=>u-v);
    for(let j=1;j<xs.length;j+=2)r(xs[j-1],y,xs[j]-xs[j-1]+1,1,k)
   }
   line(k,...a,a[0],a[1])
  }
  function oval(x,y,a,b,k){
   for(let j=-b;j<=b;j++){
    const w=round(a*sqrt(1-(j/(b+.16))**2));
    r(x-w,y+j,2*w+1,1,k)
   }
  }
  function ring(x,y,...a){
   for(let i=0;i<a.length;i+=2)oval(x,y,a[i],a[i],a[i+1])
  }
  function bar(x,y,w,h,k,lit=gold,edge=ink){
   r(x,y+1,w,h-2,edge);r(x+1,y,w-2,h,edge);
   r(x+1,y+1,w-2,h-2,k);r(x+1,y+1,w-2,1,lit);r(x+1,y+2,1,h-3,lit)
  }
  function grad(y,h,...col){
   const g=c.createLinearGradient(0,y,0,y+h);
   col.forEach((v,i)=>g.addColorStop(i/(col.length-1),v));r(-X,y,X*2,h,g)
  }
  function glow(x,y,a,k,alpha='99'){
   const g=c.createRadialGradient(x,y,0,x,y,a);
   g.addColorStop(0,k+alpha);g.addColorStop(1,k+'00');r(x-a,y-a,2*a,2*a,g)
  }
  function glint(x,y,w,k=ivory){
   if(w<1)return;
   r(x-w,y,w*2+1,1,k);r(x,y-w,1,w*2+1,k);r(x,y,1,1,white)
  }
  return {c,r,line,poly,oval,ring,bar,grad,glow,glint}
 }
 const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717','02020'];
 function number(p,x,y,s,z,k){
  for(const ch of String(s)){
   const bits=digits[ch===':'?10:Number(ch)];
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)if(bits[i]&(4>>j))p.r(x+j*z,y+i*z,z,z,k);
   x+=4*z
  }
 }
 function random(seed){const f=prng(seed);return n=>floor(f()*n)}
 function lantern(p,x,y,k=gold){
  const {r,ring,bar,glow}=p;
  ring(x,y-7,3,ink,2,bronze,1,ink);
  bar(x-5,y-6,11,13,k,brass);bar(x-6,y-7,13,4,chestnut,gold);
  r(x-3,y-3,7,8,ivory);r(x-1,y-3,3,8,white);
  r(x-5,y+6,11,2,ink);r(x-3,y+5,7,1,bronze);glow(x,y,17,k)
 }
 function pier(p,y){
  const {r,bar,line}=p;
  for(let j=-X;j<X;j+=23)bar(j,y+2,8,27,plum,bronze);
  bar(-X,y,2*X,11,chestnut,brass);
  for(let j=-X;j<X;j+=21){
   r(j,y+2,19,3,bronze);r(j,y+2,8,1,gold);r(j+1,y+7,12,1,plum);
   r(j+16,y+3,2,2,ink);line(ink,j+20,y+2,j+20,y+8)
  }
 }
 function cliffs(p,n,x,y,s,h){
  const {r,poly,line}=p;
  for(let j=0;j<7;j++){
   const v=x+j*7*s,a=round(h*(j+1)/7)+n(5),t=y-a;
   poly(night,v-7,y,v-5,t+3,v-2,t,v+6,t+1,v+9,y);
   r(v-5,t+4,4,a-5,blue);r(v,t+2,2,a-3,indigo);r(v-3,t+5,1,n(6),mauve);
   line(jade,v-6,t+4,v-3,t,v+5,t+1);r(v-3,t,6,1,leaf);
   r(v-5+n(6),y+1,6,1,aqua);r(v+n(5),y+3,5,1,wave);
   if(j>1&&n(3)){
    const u=4+n(9);
    poly(night,v-3,t,v,t-u,v+3,t);line(jade,v-3,t,v,t-u)
   }
  }
 }
 function harbour(p,id){
  const {r,grad,glow,ring,glint,line,poly,oval}=p,n=random(1142+id*57);
  const mode=id%3,y=id===13?42:52,mx=(id%2?-1:1)*(40+n(8)),my=id===0?18:17+n(9);
  grad(0,y,...skies[mode]);
  for(let i=0;i<220;i++){
   const a=n(2*X)-X,b=n(y-17);
   if(i%7)r(a,b,1,1,ivory+'aa');else glint(a,b,1,fog)
  }
  glow(mx,my,32,blush);ring(mx,my,11,sun,10,ivory,9,white);
  for(let j=0;j<20;j++){
   const x=mx+n(15)-7,v=my+n(11)-5;r(x,v,n(3)+1,1,ivory)
  }
  for(let i=0;i<40;i++){
   const x=n(X*2)-X,v=y-8-n(27),size=3+n(14);
   r(x-size,v,size*2,1,ivory+'88');r(x-size+3,v-1,size,1,blush+'88');
   r(x+size-4,v+2,8,1,ivory+'55')
  }
  for(let j=0;j<2;j++)for(let x=-X;x<X;x+=8+n(10)){
   const h=n(10)+3+(abs(x)>72?n(13):0),k=j?blue+'bb':indigo+'9a';
   poly(k,x-14,y,x-2,y-h,x+5,y-h+1,x+18,y)
  }
  for(let x=-X;x<X;x+=7+n(4)){
   const h=n(7)+2;
   r(x,y-h,8,h,night);poly(night,x-1,y-h,x+4,y-h-4,x+9,y-h);
   for(let i=1;i<7;i+=3)if(n(3))r(x+i,y-h+1,2,1,n(2)?sun:melon)
  }
  grad(y,H-y,mode===1?wave:mauve,bay,sea,deep,night);
  r(-X,y,X*2,1,blush);
  for(let i=0;i<750;i++){
   const v=n(H-y);
   r(n(2*X)-X,y+v,1+n(4+floor(v/4)),1,[ink+'48',aqua+'59',white+'63',blue+'85'][n(4)])
  }
  for(let i=0;i<100;i++){
   const b=n(H-y),w=5+floor(b*.53);
   r(mx+n(w)-floor(w/2),y+b,1+n(7),1,[sun+'9a',blush+'a2',ivory+'b7'][n(3)])
  }
  for(const s of [-1,1]){
   for(let i=0;i<4;i++)cliffs(p,n,s*(47+n(18)+i*63),y+6+n(13),s,18+n(25));
   cliffs(p,n,s*(67+n(18)),91,s,34);
   for(let j=0;j<6;j++){
    const a=s*(73+j*45);
    r(a,35,2,22,night);r(a-1,34,4,2,gold);r(a,34,2,1,white);glow(a,35,9,gold)
   }
  }
  for(let i=0;i<7;i++){
   const x=10+n(51),v=11+n(19),s=mx>0?-1:1;
   line(night,s*x-3,v-1,s*x-1,v,s*x,v+1,s*x+2,v-1,s*x+4,v-1)
  }
  if(id===0||id===13)glow(0,46,72,ink,'82');
  if(id===1||id===3||id===5||id===7||id===11){
   for(const s of [-1,1]){
    const x=s*55;
    for(let j=0;j<6;j++)r(x-1,j*4,3,3,ink);
    lantern(p,x,30)
   }
  }
  if(id===2||id===5||id===7||id===9)pier(p,82);
  if(id===4){
   pier(p,79);r(0,79,X,H-79,deep);
   for(let j=0;j<90;j++)r(n(130),79+n(17),2+n(11),1,n(2)?bay:sea)
  }
  if(id===10){
   for(const s of [-1,1]){
    const x=s*49;
    barPost(p,x);
    for(let j=0;j<6;j++)r(x-1,j*5,3,4,ink);
    lantern(p,x,34)
   }
   r(-X,0,X*2,5,ink);r(-X,5,X*2,2,chestnut);
   for(let y=74;y<96;y+=8)barPlank(p,y);
   oval(0,85,43,5,ink+'b4')
  }
 }
 function barPost(p,x){p.bar(x-6,0,13,H,plum,bronze);p.r(x+2,0,2,H,chestnut)}
 function barPlank(p,y){p.bar(-X,y,X*2,9,chestnut,bronze)}
 function waterlight(p,t,y=61){
  for(let i=0;i<70;i++){
   const x=(i*83)%292-146+round(4*sin(i+t/708)),v=y+(i*13)%(H-y);
   const a=round(2+2*cos(i+t/395));
   if(a)p.r(x,v,a+1,1,i%3?ice+'9c':sun+'dd')
  }
 }
 function mist(p,t,y){
  for(let j=0;j<3;j++){
   const dy=y+4*j,x=round(23*sin(t/1980+j*2));
   for(let i=-6;i<7;i++){
    const u=i*26+x,a=12+round(6*cos(i+j));
    p.oval(u,dy,a,2+(i+9)%3,ice+'48');p.r(u-12,dy+3,22,1,white+'49')
   }
  }
 }
 function ferry(p,x,y){
  const {r,poly,line,bar,ring,glow}=p;
  // Funnel, mast and handrails.
  bar(x-9,y-34,12,19,red,melon);r(x-9,y-35,12,4,ink);r(x-7,y-27,8,4,ivory);
  r(x+17,y-43,2,27,ink);r(x+12,y-36,13,2,ink);
  poly(red,x+19,y-43,x+33,y-41,x+19,y-38);
  line(night,x+18,y-36,x+45,y-13);line(night,x+18,y-36,x-33,y-14);
  bar(x-28,y-22,61,14,fog,ivory);bar(x+1,y-31,25,11,ivory,white);
  r(x-1,y-32,30,3,ink);r(x,y-32,28,1,melon);
  for(let j=0;j<4;j++)r(x+4+j*5,y-27,4,4,sea);
  for(let j=0;j<10;j++){
   const u=x-25+6*j;
   r(u,y-19,5,7,night);r(u+1,y-18,3,4,brass);r(u+1,y-18,3,2,ivory)
  }
  poly(ink,x-48,y-15,x+27,y-15,x+32,y-19,x+50,y-19,x+36,y,x-39,y);
  poly(blue,x-45,y-13,x+29,y-13,x+33,y-17,x+46,y-17,x+34,y-3,x-38,y-3);
  line(ivory,x-46,y-14,x+28,y-14,x+33,y-18,x+49,y-18);
  r(x-39,y-4,77,2,red);
  for(let j=0;j<9;j++)ring(x-30+j*8,y-9,2,ink,1,gold);
  r(x-46,y,82,1,wave);r(x+33,y-1,12,2,ice);r(x-44,y-1,14,1,aqua);
  for(const v of [-26,7,31])glow(x+v,y-17,12,gold,'74');
  glow(x+18,y-42,9,melon);p.glint(x+18,y-42,2)
 }
 function sail(p,t,stars){
  const {r,oval,glow,glint,line}=p;
  const y=(stars?50:63)+round(1.5*sin(t/749)),x=round(2*sin(t/1000));
  for(let j=0;j<4;j++)oval(x-5-j*6,y-38-3*j,3+j,2+j,night+'77');
  if(!stars)mist(p,t,37);
  ferry(p,x,y);
  for(let j=0;j<7;j++)for(let i=0;i<4;i++){
   r(x-30+j*10+round(2*cos(t/379+i+j)),y+3+i*4,3+i,1,brass+'9d')
  }
  if(!stars){mist(p,t,54);mist(p,t,71);return}
  p.grad(54,42,deep+'82',night,ink);
  // Twenty-four tokens trace the ferry reflected in the sea below.
  const trail=[[-49,68],[-35,57],[-25,57],[-15,57],[-5,57],[5,57],[15,57],[25,57],[35,57],[49,68],
   [33,68],[31,78],[18,78],[15,87],[5,87],[5,78],[-6,78],[-6,87],[-17,87],[-20,78],[-31,78],[-33,68],[-20,68],[20,68]];
  for(let i=1;i<trail.length;i++)line(aqua,...trail[i-1],...trail[i]);
  for(const [u,v] of trail){
   glow(u,v,7,aqua);glint(u,v,2+round(sin(t/379+u)),white)
  }
 }
 function ticket(p,t){
  const {r,line,poly,bar,ring,glint,glow}=p;
  glow(0,51,63,gold);
  const y=18+round(2*sin(t/560));
  // Clipped corners, a row of punched holes and a stub with a maritime stamp.
  poly(ink,-50,y+6,-44,y,44,y,50,y+6,50,y+56,44,y+62,-44,y+62,-50,y+56);
  poly(brass,-48,y+6,-44,y+2,44,y+2,48,y+6,48,y+56,44,y+60,-44,y+60,-48,y+56);
  bar(-46,y+4,93,55,ivory,white,chestnut);
  r(-43,y+7,15,49,sea);r(-41,y+8,2,47,wave);
  for(let j=0;j<6;j++){
   const v=y+11+8*j;
   ring(-24,v,2,bronze,1,night)
  }
  for(const s of [-1,1]){
   ring(48*s,y+31,6,ink,5,deep);
   r(-18,y+31+s*20,58,1,bronze)
  }
  bar(-19,y+20,61,22,night,brass);number(p,-17,y+24,'11:59',3,sun);
  for(let j=0;j<22;j++)r(-17+2*j,y+47,1+(j%4===1),3+j%3,plum);
  r(-12,y+14,34,2,bronze);r(26,y+14,12,2,red);
  line(ivory,-36,y+21,-36,y+40);line(ivory,-41,y+27,-31,y+27);
  line(ivory,-41,y+36,-36,y+41,-31,y+36);ring(-36,y+22,2,ivory,1,sea);
  ring(34,y+48,7,brick,5,red,4,melon);glint(34,y+48,3);
  glint(43,y+5,3+round(sin(t/220)),white);glint(-44,y+56,2)
 }
 function horn(p,t,d){
  const {r,oval,ring,poly,line,bar,glow,glint}=p;
  bar(-31,75,50,9,bronze,gold);bar(-21,48,28,30,brick,brass);
  r(-17,52,10,23,red);r(-17,55,3,20,melon);
  bar(-25,69,36,5,chestnut,brass);ring(-7,62,6,ink,5,brass,3,bronze,1,sun);
  bar(-47,39,26,15,chestnut,gold);bar(-39,35,11,23,bronze,sun);
  r(-37,39,7,3,gold);r(-37,51,7,2,brass);
  poly(ink,-31,37,-9,36,4,31,21,18,21,71,5,60,-9,55,-31,55);
  poly(red,-28,39,-7,37,5,32,20,21,20,68,3,58,-7,53,-28,53);
  poly(melon,-28,40,-7,37,5,32,20,21,20,31,3,38,-7,41,-28,43);
  poly(brick,-28,49,-9,49,20,53,20,67,-8,53,-28,53);
  line(ivory,-27,40,-10,39,4,34,15,27);
  for(let i=0;i<3;i++)bar(-26+i*5,37,4,19,bronze,gold);
  oval(21,45,15,29,ink);oval(21,45,13,27,gold);oval(21,45,11,24,bronze);
  oval(22,45,10,23,ivory);oval(22,45,9,22,brick);oval(21,45,7,18,plum);oval(19,45,4,11,ink);
  const notes=d.notes||[],hi=notes[notes.length-1]===1,k=hi?ice:sun;
  for(let j=0;j<3;j++){
   const x=40+6*j;
   if(j!==floor(t/274)%3)line(k,x,38-4*j,x+3,45,x,52+4*j)
  }
  for(let j=0;j<notes.length;j++){
   const x=-41+10*j,y=notes[j]?13:22;
   ring(x,y,4,ink,3,notes[j]?aqua:gold);r(x+2,y-8,2,9,ivory)
  }
  glow(24,46,18,k,'67');glint(18,20,3);glint(-36,39,1)
 }
 function tide(p,t,d){
  const {r,bar,poly,grad,ring,glow}=p,v=d.level??(d.page==='entry'?2:5),y=82-13*v;
  bar(-12,8,25,88,chestnut,brass);r(-9,11,19,85,ivory);r(7,11,3,85,gold);
  ring(0,9,6,ink,4,bronze,3,gold,1,ivory);
  for(let i=0;i<=5;i++){
   const u=82-13*i;
   r(-9,u,7,2,night);r(-9,u+6,4,1,brick);
   number(p,-1,u-4,i,2,night)
  }
  grad(y+2,H-y,ice+'9c',wave+'c8',sea+'e0',deep);
  for(let x=-X;x<X;x+=3){
   const v=y+round(1.4*sin(t/394+x/9));
   r(x,v,3,3,aqua);r(x,v,3,1,white)
  }
  waterlight(p,t,y+3);
  for(let i=0;i<=v;i++)number(p,-1,78-13*i,i,2,i===v?ink:ivory);
  r(-13,56,11,1,white);r(6,56,8,1,white);
  for(const s of [-1,1]){
   const x=15*s;
   poly(ink,x,56,x+10*s,48,x+10*s,64);
   poly(gold,x+2*s,56,x+9*s,50,x+9*s,62);
   glow(x+6*s,56,13,gold)
  }
  bar(29,43,22,25,plum,brass);number(p,36,48,2,3,sun)
 }
 function winch(p,t,d){
  const {r,line,poly,bar,ring,glow}=p,u=d.lift??(d.page==='entry'?4:0),y=65-u*8;
  // Cross-braced jib, cabin and winding drum.
  poly(ink,-48,77,-40,39,21,7,35,14,-28,55,-32,78);
  poly(bronze,-45,74,-38,40,21,9,32,14,-30,53,-35,74);
  line(sun,-40,42,21,9,29,14);
  for(let j=0;j<6;j++){
   const x=-37+j*10,v=42-j*5;
   poly(plum,x,v,x+9,v-5,x+5,v+2);poly(plum,x+7,v+3,x+11,v-3,x+16,v-2)
  }
  bar(-52,43,36,35,red,brass);bar(-47,48,27,15,deep,gold);
  r(-45,50,22,7,wave);r(-44,51,19,2,ice);r(-34,49,3,13,ink);
  bar(-55,40,42,6,brick,melon);bar(-54,74,45,7,night,brass);
  ring(-19,65,11,ink,9,bronze,7,plum,5,brass,2,chestnut);
  for(let i=0;i<5;i++){
   const a=T*i/5+u*.5;
   r(-20+round(7*cos(a)),64+round(7*sin(a)),2,2,ivory)
  }
  line(ink,-14,57,27,14);ring(27,14,6,ink,4,gold,2,bronze);
  r(29,14,2,y-15,ink);r(26,15,1,y-17,chestnut);ring(28,y-3,4,ink,3,brass,1,night);
  poly(ink,18,y,38,y,35,y+6,43,y+14,42,y+24,14,y+24,13,y+15,21,y+6);
  poly(red,20,y+1,36,y+1,33,y+7,41,y+14,40,y+22,16,y+22,15,y+15,23,y+7);
  bar(19,y+4,18,5,brick,brass);bar(20,y+11,17,10,ivory,white);
  line(bronze,21,y+12,28,y+17,35,y+12);ring(28,y+17,2,red);
  glow(28,y+15,18,ivory,'56');p.glint(36,y+10,2);
  if(u<2){
   for(let i=0;i<8;i++)r(9+i*5,81+round(sin(t/226+i)),6,1,ice)
  }
 }
 function flags(p,t,d){
  const {r,line,poly,ring,bar,glow}=p;
  const raised=d.flags??(d.page==='entry'?[true,false,true]:[false,false,false]);
  for(let i=0;i<3;i++){
   const x=-50+i*37,y=raised[i]?16:48,k=[red,wave,gold][i],a=round(2*sin(i+t/370));
   bar(x-2,10,6,75,bronze,sun);ring(x,9,5,ink,4,brass,3,sun,1,white);
   bar(x-6,75,14,9,plum,brass);r(x-5,14,1,60,ink);
   for(let j=0;j<3;j++)r(x-2,66+j*3,5,2,ivory);
   poly(ink,x+2,y-2,x+33,y+12+a,x+3,y+27);
   poly(k,x+4,y+1,x+30,y+12+a,x+4,y+24);
   line(ivory,x+4,y+1,x+25,y+10+a);
   if(i===0){
    r(x+10,y+4,4,16,white);r(x+4,y+10,20,4,white)
   }else if(i===1){
    poly(ivory,x+5,y+2,x+15,y+6,x+5,y+17);
    poly(ivory,x+12,y+20,x+21,y+9,x+26,y+12);
   }else{
    poly(red,x+11,y+5,x+18,y+12,x+11,y+19,x+5,y+12);
    ring(x+11,y+12,2,ivory)
   }
   if(raised[i]){glow(x,9,12,sun);p.glint(x,9,3)}
  }
 }
 function boat(p,t,d){
  const {r,line,bar,poly,ring,oval,glint}=p,b=round(2*sin(t/600));
  oval(-7,81+b,50,5,night+'bd');
  poly(ink,-60,51+b,-47,38+b,9,38+b,30,49+b,15,77+b,-41,77+b);
  poly(bronze,-57,51+b,-46,40+b,8,40+b,28,49+b,14,75+b,-40,75+b);
  poly(chestnut,-52,49+b,-44,43+b,4,43+b,21,49+b,5,57+b,-38,57+b);
  for(const x of [-42,-22,-2]){
   poly(ink,x,41+b,x+6,41+b,x+13,56+b,x+7,56+b);
   poly(gold,x+1,42+b,x+5,42+b,x+11,55+b,x+8,55+b)
  }
  poly(ink,-59,51+b,-34,56+b,28,48+b,12,76+b,-41,76+b);
  poly(red,-56,54+b,-34,58+b,24,50+b,11,74+b,-40,74+b);
  poly(brick,-47,67+b,15,65+b,11,74+b,-40,74+b);
  line(ivory,-56,54+b,-35,58+b,23,50+b);line(gold,-53,59+b,-35,62+b,20,55+b);
  line(ink,-46,69+b,9,68+b);
  r(-49,75+b,63,1,aqua);r(-43,77+b,44,1,white);
  ring(-25,63+b,9,ink,8,ivory,5,red,4,night);
  for(const s of [-1,1]){r(-27,62+b+6*s,5,3,red);r(-26+6*s,61+b,3,5,red)}
  line(ink,-47,40+b,-47,22+b,-39,22+b,-39,29+b);lantern(p,-39,34+b);
  ring(30,22,8,ink,7,brass,5,chestnut,4,blue);
  ring(30,51,28,ink,26,bronze,24,gold,23,ivory,21,chestnut,20,deep,17,sea);
  for(let i=0;i<16;i++){
   const a=i*T/16;
   line(i%4?ivory:gold,30+round(19*sin(a)),51+round(19*cos(a)),30+round((i%4?17:14)*sin(a)),51+round((i%4?17:14)*cos(a)))
  }
  poly(ink,19,66,26,48,41,36,34,54);
  poly(red,27,48,40,38,33,53);poly(ice,20,65,27,49,33,54);
  ring(30,51,4,ink,3,gold,1,white);glint(48,33,3)
  for(const [i,x,y] of [[1,-53,54+b],[2,-16,43+b],[4,30,51]]){
   if(d.checked&i){p.glow(x,y,16,aqua);glint(x,y,4,ice)}
  }
 }
 function lens(p,t,d){
  const {r,line,ring,bar,poly,glow,glint}=p,a=(d.dir??0)*PI/2,dx=round(sin(a)),dy=-round(cos(a));
  bar(-35,75,71,7,bronze,gold);bar(-28,67,57,10,plum,brass);
  ring(0,44,37,ink,35,chestnut,33,brass,32,sun,30,plum,28,deep,26,wave,24,sea,20,wave,18,bay,14,aqua,12,wave);
  for(let i=0;i<16;i++){
   const b=i*T/16;
   ring(round(32*sin(b)),44-round(32*cos(b)),2,bronze,1,ivory)
  }
  for(let y=-20;y<=16;y+=4){
   const w=round(sqrt(23*23-y*y));
   r(-w,y+44,2*w,1,y%8?ice+'a4':night+'6c')
  }
  line(white,-22,39,-17,29,-10,24);line(ice,-20,42,-13,30);
  const u=dx*X,v=44+dy*X;
  poly(ice+'66',-dy*3,44+dx*3,u-dy*56,v+dx*56,u+dy*56,v-dx*56,dy*3,44-dx*3);
  line(white,0,44,u,v);glow(0,44,25,ice);ring(0,44,8,ice,6,white);
  const x=dx*40,y=44+dy*40;
  poly(ink,x+dx*4,y+dy*4,x-8*dx+dy*7,y-8*dy-dx*7,x-8*dx-dy*7,y-8*dy+dx*7);
  poly(sun,x+dx*2,y+dy*2,x-7*dx+dy*5,y-7*dy-dx*5,x-7*dx-dy*5,y-7*dy+dx*5);
  glint(0,44,10+round(2*sin(t/315)),white);glint(-23,21,3);
  glint(dx*53,44+dy*53,3,white)
 }
 function buoys(p,t,d){
  const {r,oval,bar,poly,glow,glint,line}=p,step=d.pad??(d.page==='entry'?5:0);
  for(let i=0;i<5;i++){
   const x=(i-2)*26,y=[71,51,78,52,69][i]+round(2*sin(t/597+2*i));
   const dark=i%2===1,lit=!dark&&i<step,k=dark?blue:lit?aqua:gold;
   oval(x,y+3,13,3,deep);oval(x,y+1,12,2,bay);r(x-10,y+2,6,1,ice);
   for(let j=0;j<4;j++)r(x-3+round(3*sin(j+t/360)),y+5+j*3,6+2*j,1,k+'99');
   poly(ink,x-10,y-1,x-7,y-18,x+7,y-18,x+10,y-1);
   bar(x-8,y-21,17,19,dark?night:lit?jade:brick,dark?indigo:lit?wave:melon);
   bar(x-11,y-6,23,7,dark?blue:lit?wave:red,dark?fog:white);
   bar(x-5,y-30,11,11,k,dark?night:ivory);bar(x-6,y-32,13,5,night,k);
   if(!dark){r(x-2,y-26,5,5,ivory);glow(x,y-24,lit?17:9,k)}
   number(p,x-3,y-17,i+1,2,white);
   if(i+1===step){
    line(aqua,x-4,y-41,x,y-37,x+4,y-41);glint(x,y-46,2,ice)
   }
  }
 }
 function tower(p,x,y,k,t){
  const {r,poly,ring,line,bar,glow,glint}=p;
  poly(ink,x-23,y,x-17,y-6,x+12,y-8,x+24,y);
  poly(ink,x-15,y-3,x-9,y-54,x+9,y-54,x+15,y-3);
  poly(fog,x-13,y-5,x-8,y-53,x+8,y-53,x+13,y-5);
  poly(ivory,x-12,y-6,x-7,y-53,x+3,y-53,x+3,y-6);
  for(let i=0;i<2;i++){
   const n=9+i*2,v=y-49+i*21;
   poly(red,x-n,v+8,x+n,v,x+n+1,v+8,x-n-1,v+17);
   poly(brick,x+4,v+3,x+n,v,x+n+1,v+8,x+4,v+11)
  }
  bar(x-4,y-15,9,12,plum,bronze);r(x+1,y-10,1,2,sun);
  for(let i=0;i<2;i++)bar(x-3,y-45+21*i,7,9,gold,ivory);
  r(x-14,y-54,29,4,ink);r(x-12,y-54,25,1,gold);
  for(let j=-2;j<=2;j++)r(x+6*j,y-59,1,5,ink);
  bar(x-10,y-67,21,15,k,ivory);r(x-5,y-65,11,10,white);
  r(x-1,y-79,2,8,ink);ring(x,y-80,2,ink,1,gold);
  poly(ink,x-14,y-66,x,y-77,x+14,y-66);
  poly(red,x-11,y-67,x,y-75,x+10,y-67);
  line(melon,x-11,y-67,x,y-75,x+2,y-68);
  glow(x,y-60,22,k);glint(x,y-60,7+round(sin(t/330)),white)
 }
 function signal(p,t,d){
  const {r,line,poly,glow}=p,blue=d.beam==='blue',k=blue?aqua:gold,s=blue?-1:1;
  const b=round(8*sin(t/1340));
  poly(k+'89',0,22,X*s,-9+b*2,X*s,92+b*2,0,28);
  poly(white+'4d',0,24,X*s,24+b*2,X*s,55+b*2,0,27);
  line(white,0,25,X*s,42+b*2);
  poly(ink,-55,96,-41,86,-22,80,12,78,43,90,58,96);
  poly(blue?sea:indigo,-43,94,-30,86,-8,81,-24,95);
  tower(p,0,85,k,t);
  for(const a of [-1,1]){
   const x=a*37;
   r(x-1,67,3,21,night);lantern(p,x,67,k)
  }
  glow(0,24,33,k,'88')
  if(d.flashes?.length){
   for(let i=0;i<(d.flashes.length>1?4:1);i++){
    const x=[-38,-25,-18,-11][i];
    glow(x,12,7,sun);p.glint(x,12,2)
   }
  }
 }
 function rest(p,t){
  const {r,poly,oval,bar,ring,glow,line}=p;
  // A hot bowl and glass of ginger tea in the galley window.
  oval(-7,83,32,6,night);oval(-7,81,31,5,fog);oval(-7,80,26,4,sea);
  ring(42,65,10,ink,8,ivory,5,blue);
  bar(23,53,21,28,brick,melon);bar(21,51,25,7,brass,ivory);r(27,53,14,2,chestnut);
  r(30,61,6,15,ivory);r(26,65,14,6,ivory);
  for(let i=0;i<2;i++){
   const x=22+i*6;
   poly(ink,x,18,x+4,20,4+i*5,62,1+i*5,62);
   line(gold,x+2,20,4+i*5,58)
  }
  poly(ink,-40,54,-29,76,-20,82,6,82,18,74,25,54);
  poly(ice,-37,56,-27,75,-18,80,5,80,15,74,22,56);
  poly(sea,-34,65,-21,77,6,77,17,65,11,74,2,79,-18,79);
  oval(-7,54,34,11,ink);oval(-7,54,32,9,ivory);oval(-7,54,30,7,bronze);oval(-8,53,26,6,brass);
  for(let i=0;i<6;i++){
   const x=-29+i*8;
   line(sun,x,57,x+3,54,x+7,50,x+10,52);r(x,51+i%2,3,3,jade)
  }
  oval(-13,51,10,6,ivory);oval(-13,50,5,4,gold);oval(-14,49,3,2,sun);
  ring(6,53,3,leaf,1,jade);ring(11,51,3,leaf,1,jade);
  for(let i=0;i<5;i++)r(-26+i*9,67,4,4,bay);
  glow(-7,46,28,sun,'5a');
  for(let j=0;j<3;j++)for(let i=0;i<22;i++){
   const x=-25+j*13+round(2*sin(i/3+j+t/275)),y=40-i;
   r(x,y,3,1,i<12?white+'b7':white+'66')
  }
 }
 function find(p,t){
  const {r,ring,poly,glint,glow}=p,y=46+round(2*sin(t/575));
  glow(0,y,54,sun);
  ring(0,y+3,37,ink,35,chestnut,33,bronze);
  ring(0,y,36,ink,34,gold,32,sun,31,bronze,29,brass,27,chestnut,25,deep,23,sea);
  for(let j=0;j<24;j++){
   const a=j*T/24;
   ring(round(30*sin(a)),y-round(30*cos(a)),1,j%2?chestnut:ivory)
  }
  const star=[];
  for(let i=0;i<10;i++){
   const a=i*T/10,b=i%2?10:23;
   star.push(round(b*sin(a)),y-round(b*cos(a)))
  }
  poly(chestnut,...star);
  for(let j=0;j<10;j++){
   const i=j*2,n=(i+2)%20;
   poly(j%2?brass:sun,0,y-1,star[i],star[i+1]-1,star[n],star[n+1]-1)
  }
  ring(0,y,6,bronze,4,ivory,3,wave,1,white);
  glint(-21,y-25,4+round(sin(t/180)),white);glint(21,y+24,2,white);
  for(let j=0;j<14;j++){
   const v=84-((floor(t/95)+j*19)%77),u=(39+j%6*3)*(j%2?-1:1);
   glint(u,v,1+round(sin(t/313+j)),j%2?ivory:gold)
  }
 }
 function vista(p,t,d){
  const {r,poly,bar,ring,line,glow,glint}=p,n=random(615);
  // Two piers face each other across a channel. Only the clock stands still.
  for(let x=-100;x<95;x+=11){
   const y=42+n(14);
   bar(x,y,14,21,blue,indigo);poly(night,x-1,y+1,x+7,y-7,x+15,y+1);
   for(let i=0;i<3;i++)r(x+2+i*4,y+4,2,4,n(2)?gold:melon);
   r(x,62,20,6,night)
  }
  const lamp=d.beam==='blue'?aqua:gold;
  poly(lamp+'a7',28,22,X,-18,X,60,28,25);
  tower(p,31,83,lamp,t);
  bar(-43,30,37,44,plum,brass);bar(-46,68,43,7,night,brass);
  poly(ink,-47,30,-25,6,-2,30);poly(red,-44,28,-25,9,-6,28);poly(brick,-25,9,-6,28,-23,28);
  r(-25,3,2,9,ink);glint(-24,5,2,sun);
  bar(-46,28,43,5,chestnut,brass);
  ring(-25,41,19,ink,17,bronze,16,sun,15,ivory);
  for(let i=0;i<12;i++){
   const a=T*i/12;
   r(-26+round(13*sin(a)),40-round(13*cos(a)),2,2,chestnut)
  }
  line(night,-25,41,d.docked?-25:-26,29);line(night,-25,41,-25,32);ring(-25,41,2,red);
  bar(-41,60,33,10,night,bronze);number(p,-34,63,d.docked?'12:00':'11:59',1,ivory);
  for(let i=0;i<26;i++){
   const a=(i%2?-26:31)+round(6*cos(t/669+i*2)),v=74+i%22;
   r(a,v,2+i%8,1,gold+'a7')
  }
  glow(-25,41,22,gold,'44')
  if(d.docked){
   p.c.save();p.c.translate(26,89);p.c.scale(.55,.55);ferry(p,0,0);p.c.restore()
  }
 }
 const scenes={arrival:(p,t)=>sail(p,t,false),ticket,horn,tide,winch,flags,boat,lens,buoys,signal,rest,find,vista,keepsake:(p,t)=>sail(p,t,true)};
 // Only keep the current backdrop and one composited frame for mobile.
 let background,frame,kindNow,last;
 return (ctx,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const tick=floor(max(t||0,0)/90);
  const key=[kind,tick,d.page,d.notes?.join(''),d.level,d.lift,d.flags?.join(''),d.checked,d.dir,d.pad,d.beam,d.flashes?.length,d.docked].join('/');
  if(!frame){frame=tileCanvas(X*2,H);background=tileCanvas(X*2,H)}
  if(kind!==kindNow){
   const c=background.getContext('2d');
   c.save();c.translate(X,0);harbour(brush(c),Object.keys(scenes).indexOf(kind));c.restore();
   kindNow=kind
  }
  if(key!==last){
   const c=frame.getContext('2d');
   c.drawImage(background,0,0);c.save();c.translate(X,0);c.imageSmoothingEnabled=false;
   const p=brush(c);
   if(kind!=='rest')waterlight(p,tick*90);
   scenes[kind](p,tick*90,d);c.restore();last=key
  }
  const width=min(2*X,max(128,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);ctx.restore()
 }
})();
