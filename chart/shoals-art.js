'use strict';
// Route 11. Instruments fit inside the central 142 pixels. The mirrored sky
// extends to both edges when a phone turns sideways.
const drawShoalCard=(()=>{
 const {sin,cos,sqrt,abs,floor,round,max,min,PI}=Math,X=352,H=112,T=PI*2;
 const ink='#0b0927',deep='#171543',sky='#302d74',violet='#6053ae',iris='#9e88e9',
  plum='#472047',wine='#822d56',rose='#e64876',pink='#ff91b3',blush='#ffd8cf',
  dark='#592839',copper='#aa5342',brass='#ec8946',gold='#ffcb67',lemon='#fff598',
  pearl='#fffae4',snow='#ffffff',steel='#444371',silver='#969aca',frost='#cbe3fc',
  bay='#114478',pool='#147cac',aqua='#43ddd9',ice='#a1ffef';
 function tools(c){
  const r=pencil(c);
  function line(k,...p){
   for(let i=2;i<p.length;i+=2){
    const x=p[i-2],y=p[i-1],u=p[i]-x,v=p[i+1]-y,n=max(1,abs(u),abs(v));
    for(let j=0;j<=n;j++)r(x+u*j/n,y+v*j/n,1,1,k)
   }
  }
  function poly(k,...p){
   const ys=p.filter((_,i)=>i%2),l=max(0,round(min(...ys))),u=min(H,round(max(...ys))),xs=[];
   for(let y=l;y<u;y++){
    xs.length=0;
    for(let i=0;i<p.length;i+=2){
     const b=(i+2)%p.length;
     if((p[i+1]>y)!==(p[b+1]>y))xs.push(round(p[i]+(y-p[i+1])*(p[b]-p[i])/(p[b+1]-p[i+1])))
    }
    xs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i+=2)r(xs[i-1],y,xs[i]-xs[i-1]+1,1,k)
   }
   line(k,...p,p[0],p[1])
  }
  function oval(x,y,w,h,k){
   for(let j=-h;j<=h;j++){
    const a=round(w*sqrt(1-j*j/(h+.16)**2));r(x-a,y+j,2*a+1,1,k)
   }
  }
  function ring(x,y,...parts){
   for(let i=0;i<parts.length;i+=2)oval(x,y,parts[i],parts[i],parts[i+1])
  }
  function rim(x,y,w,h,k,light=gold){
   r(x,y+2,w,h-4,ink);r(x+1,y+1,w-2,h-2,ink);r(x+2,y,w-4,h,ink);
   r(x+2,y+2,w-4,h-4,k);r(x+2,y+1,w-4,1,light);r(x+2,y+2,1,h-5,light)
  }
  function glow(x,y,a,k,opacity='aa'){
   const g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,k+opacity);g.addColorStop(1,k+'00');
   r(x-a,y-a,2*a,2*a,g)
  }
  function spark(x,y,w,k=lemon){
   if(w<1)return;
   r(x-w,y,2*w+1,1,k);r(x,y-w,1,2*w+1,k);
   if(w>3)r(x-1,y-1,3,3,k);
   r(x,y,1,1,snow)
  }
  function star(x,y,a,k){
   const d=round(a*.35);
   poly(k,x-a,y,x-d,y-d,x,y-a,x+d,y-d,x+a,y,x+d,y+d,x,y+a,x-d,y+d)
  }
  return {c,r,line,poly,oval,ring,rim,glow,spark,star}
 }
 function random(seed){const f=prng(seed);return n=>floor(f()*n)}
 function dune(p,x,y,z){
  const {r,poly,line}=p;
  poly(deep,x-28,y,x-18,y-4,x-10,y-5,x-4,y-z+4,x,y-z,x+4,y-z+5,x+7,y-10,x+11,y-12,x+18,y-4,x+29,y);
  poly(sky,x-8,y-5,x-4,y-z+4,x,y-z,x+2,y-z+10,x-1,y-z+7,x-3,y-4);
  line(iris,x-16,y-5,x-10,y-6,x-4,y-z+3,x,y-z,x+2,y-z+2);
  r(x-12,y-3,29,2,ink);r(x-26,y,53,2,deep);r(x-28,y+2,42,1,pink)
 }
 function horizon(p,id){
  const {c,r,ring,glow,spark,line,oval}=p,n=random(2817+id*57);
  const warm=id%3===1,a=warm?rose:violet,b=id%3===2?aqua:pink;
  const g=c.createLinearGradient(0,0,0,H);
  [ink,sky,a,b,blush,b,a,sky,ink].forEach((k,i)=>g.addColorStop(i/8,k));
  r(-X,0,2*X,H,g);
  for(let u=-X;u<X;u+=2){
   const v=round(16+7*sin(.039*u+id)+7*sin(.073*u));
   for(let j=0;j<6;j++)r(u,v+j*3,2,3,b+['09','14','20','28','47','18'][j]);
   r(u,v+13,1,1,ice+'77')
  }
  for(let j=0;j<315;j++){
   const x=n(X*2)-X,y=n(37);
   if(j%11)r(x,y,1,1,j%3?frost:lemon);else spark(x,y,n(2)+1)
  }
  const mx=(id%2?-1:1)*(41+n(10)),my=19+n(5);
  glow(mx,my,43,b);ring(mx,my,12,blush,11,pearl);ring(mx+5,my-4,10,warm?'#994584':'#6253a8');
  spark(mx+2,my-2,3);glow(mx,my,18,gold,'66');
  for(let j=0;j<75;j++){
   const x=n(X*2)-X,y=28+n(22),w=4+n(43);
   r(x,y,w,1,blush+'77');r(x+3,y-1,floor(w*.66),1,pink+'71')
  }
  for(let j=-X;j<X;j+=8+n(13)){
   const z=3+n(10);
   oval(j,54,18,z,sky);r(j-4,52-z,4,5,violet);line(iris,j-10,54-z,j-1,52-z,j+3,52-z)
  }
  for(let m of [-1,1])for(let x=76;x<X;x+=35+n(39))dune(p,x*m,54,16+n(25));
  r(-X,56,X*2,2,pearl);r(-X,58,X*2,1,pink);
  // Reflect the skyline in horizontal strips, preserving the inverted stars.
  c.save();c.globalAlpha=.78;
  for(let j=0;j<53;j++)c.drawImage(c.canvas,0,54-j,2*X,1,-X+round(sin(j*1.4)*2),59+j,2*X,1);
  c.restore();
  for(let j=0;j<1024;j++){
   const y=58+n(54),w=1+n(13);
   r(n(X*2)-X,y,w,1,[pool,sky,pink,ice,ink,pearl][n(6)]+'66')
  }
  for(let j=0;j<39;j++)r(mx-11+n(18),58+n(47),n(8)+2,1,lemon+'aa')
 }
 function glitter(p,t){
  const {r,spark}=p;
  for(let j=0;j<28;j++){
   const x=j*47%283-141,y=64+j*19%45,z=round(1.6*sin(j*2+t*3));
   r(x+4*cos(t*2+j),y,3+j%11,1,ice+'92');
   spark(x,y,z,ice);spark(x+24,4+j*37%29,z,pearl)
  }
 }
 function bench(p,y=86){
  const {r,line}=p;
  r(-X,y,X*2,H-y,ink);
  for(let j=0;j<6;j++){
   const b=y+j*7;
   r(-X,b+1,X*2,6,dark);r(-X,b+1,X*2,2,copper);
   for(let i=-X;i<X;i+=41){
    r(i+3,b+1,16,1,brass);r(i+8,b+4,22,1,plum);
    line(ink,i+j*7,b+1,i+j*7+3,b+6)
   }
  }
 }
 function gem(p,x,y,k=aqua){
  p.ring(x,y,5,ink,4,brass,3,lemon,2,k);p.r(x-1,y-1,2,1,snow)
 }
 function ticket(p,t,d){
  const {r,oval,ring,line,rim,glow,spark,star}=p,y=11+round(2*sin(t*2));
  bench(p,80);oval(0,94,62,10,ink);
  for(let i=0;i<15;i++)oval(0,78-i,50+i,19,i<3?ink:i<7?steel:i<9?iris:i<11?silver:ink);
  oval(0,63,64,20,silver);oval(0,62,64,19,frost);oval(0,62,60,17,steel);
  oval(0,63,58,15,deep);oval(0,64,56,13,bay);oval(0,62,44,10,pool);
  for(const m of [-1,1]){
   for(let i=0;i<4;i++)r(m*(15+i*10)-2,85-i*2,3,4,frost);
   gem(p,58*m,72)
  }
  gem(p,0,90);glow(0,62,53,aqua);
  rim(-43,y,86,35,brass,lemon);r(-40,y+3,80,28,pearl);
  for(let i=0;i<8;i++)r(21,y+2+i*4,1,2,copper);
  for(let m of [-1,1])ring(m*41,y+17,5,dark,4,ink);
  r(-35,y+5,49,2,copper);r(-35,y+26,44,1,copper);
  ring(30,y+16,7,rose);star(30,y+16,5,lemon);
  // Pixel lettering survives both scaling and the reversed reflection.
  const name=['65556','65655','44447','55222','65655','25575'];
  for(let i=0;i<6;i++)for(let j=0;j<5;j++)for(let u=0;u<3;u++){
   if(!(name[i][j]&(4>>u)))continue;
   const x=-34+i*8+u*2+(i>=2?5:0);
   r(-x-18,y+11+j*2,2,2,dark);r(x+7+round(sin(j+t*2)),71-y+j*2,2,2,ice)
  }
  r(1,y+19,2,2,dark);r(-12,79-y,2,2,ice);
  if(d.done)for(const [x,a] of [[-20,3],[-6,2],[8,4]])ring(x,y+29,a+1,copper,a,ink);
  for(let i=0;i<9;i++)r(i*9-40+sin(t+i)*3,58+i*7%14,5+i%5,1,ice+'a2');
  for(const m of [-1,1]){
   line(ice,m*30,55,m*43,58,m*47,62,m*41,67,m*34,69);
   spark(m*38,58+6*m,3+round(2*sin(t*3+m)),ice)
  }
 }
 function bells(p,t,d){
  const {r,poly,line,ring,rim,oval,spark,glow,star}=p;
  for(const m of [-1,1]){
   const x=m*58;
   rim(x-6,16,13,96,copper);r(x-4,22,2,79,brass);r(x+2,22,3,79,dark);
   rim(x-9,79,19,8,brass);rim(x-8,89,17,28,steel,silver);gem(p,x,30)
  }
  poly(ink,-72,7,-51,11,-26,9,0,1,26,9,51,11,72,7,65,20,50,23,0,17,-50,23,-65,20);
  line(gold,-69,10,-51,14,-26,12,0,4,26,12,51,14,69,10);
  line(brass,-66,16,-51,19,-26,17,0,11,26,17,51,19,66,16);
  gem(p,0,11);
  for(let i=0;i<3;i++){
   const lit=i===d.last||d.done,x=(i-1)*34+(lit?round(2*cos(t*6)):0),a=10+i*3,y=60+i*7;
   const k=[pink,ice,lemon][i];
   r(x-1,19,3,27,ink);r(x,19,1,27,brass);
   ring(x,34,5,ink,4,gold,2,ink);ring(x,y,5,ink,4,copper,3,gold);
   for(let j=0;j<y-36;j++){
    const w=round(a*(.48+.24*min(1,j/6)+.24*(j/(y-37))**6));
    r(x-w,36+j,2*w+1,1,ink);r(x-w+2,36+j,2*w-3,1,copper);
    r(x-w+2,36+j,w,1,brass);r(x-w+3,36+j,2,1,gold)
   }
   rim(x-a,38,2*a+1,6,brass);rim(x-a-1,y-6,a*2+3,7,brass);
   star(x,round((y+38)/2),3+i,k);
   if(lit){
    glow(x,y-9,29,k);spark(x+4,y-10,4);
    for(let j=0;j<3;j++)oval(x,y+9+j*5+round(sin(t*5)),a-j*3,1,k)
   }
  }
 }
 function boats(p,t,d){
  const {r,poly,line,rim,ring,spark,glow}=p;
  for(let i=0;i<2;i++){
   const x=i?34:-34,y=67+round(2*sin(t*2+i));
   glow(x,y-21,29,brass);
   for(let j=0;j<16;j++)r(x-23+sin(t*3+j*2)*4,y+2+j,48-j,1,j%3?ink+'99':rose+'b8');
   r(x-1,y-52,2,29,ink);poly(rose,x,y-51,x+15,y-48,x,y-44);spark(x,y-52,2);
   line(deep,x-27,y-10,x,y-46,x+25,y-11);
   rim(x-16,y-38,9,20,wine);rim(x-18,y-39,13,6,deep);
   rim(x+2,y-33,17,12,frost);r(x+5,y-29,11,4,bay);
   rim(x-22,y-23,46,16,pearl);rim(x-24,y-26,50,6,rose,pink);
   for(let j=-2;j<=2;j++){
    r(x+j*8-3,y-19,6,7,deep);r(x+j*8-2,y-18,4,5,gold);r(x+j*8-2,y-18,2,4,pearl)
   }
   poly(ink,x-31,y-13,x+16,y-13,x+31,y-17,x+24,y-2,x+20,y,x-23,y);
   poly(wine,x-28,y-10,x+15,y-10,x+28,y-14,x+22,y-3,x-22,y-3);
   line(rose,x-25,y-7,x+13,y-7,x+26,y-11);
   for(let j=-2;j<=2;j++)ring(x+j*8,y-8,2,ink,1,lemon);
   for(let j=0;j<15;j++)r(x-28+j*4,y+2+j%4+sin(t*3+j),6,1,ice);
   if(i)for(let j=0;j<3;j++){
    const u=x-18+j*18,v=y+17+round(2*cos(t*3+j));
    const a=d.checked||d.done?7:5;
    glow(u,v,3*a,gold);p.star(u,v,a,lemon);spark(u,v,a-1+round(sin(t*3+j)),pearl)
   }
  }
 }
 function shell(p,t,d){
  const {r,poly,line,oval,ring,rim,glow,spark}=p;
  bench(p,82);
  // A conch horn with a coiled brass cord and a rotary nacre dial.
  for(let x=-60;x<=60;x+=2){
   const y=80+round(15*cos(x/10));
   ring(x,y,3,ink,2,copper);r(x-1,y-2,2,1,gold)
  }
  oval(0,93,47,11,ink);
  rim(-39,77,78,19,wine);rim(-44,89,88,9,rose);rim(-33,68,66,15,rose);
  for(let m of [-1,1])rim(m*24-4,40,9,34,copper);
  poly(ink,-55,44,-27,23,-4,19,11,21,33,12,49,16,61,29,62,45,51,62,35,63,20,52,-12,53,-42,58,-55,54);
  poly(rose,-53,46,-23,25,-5,21,13,23,29,16,22,30,24,49,-3,50,-41,55,-53,53);
  for(let i=0;i<5;i++){
   const x=-48+i*13,y=43-i*6;
   poly(pink,x,max(y,25),x+8,max(y-7,22),x+6,38,x+14,50-i,x+5,52-i*2,x,43);
   line(blush,x,46-i*3,x+1,max(27,y),x+6,max(22,y-5))
  }
  oval(39,38,22,25,pink);oval(40,37,20,23,pearl);
  oval(42,39,17,20,wine);oval(44,40,14,18,plum);oval(43,39,11,14,ink);
  for(let j=0;j<80;j++){
   const a=j*.18,w=1+j*.12;
   r(42+w*cos(a),39+1.2*w*sin(a),2,2,j<47?gold:rose)
  }
  ring(-10,36,15,wine,13,pink,10,blush,8,rose,6,pearl,4,pink,2,rose);
  ring(0,75,22,ink,20,copper,19,gold,18,brass,15,dark,9,lemon,7,pool);
  for(let j=0;j<10;j++){
   const a=j*T/10;
   ring(13*cos(a),75+13*sin(a),3,ink,2,blush)
  }
  const a=(d.done?1:d.channel||0)*1.2;
  line(pearl,0,75,round(13*sin(a)),75-round(13*cos(a)));
  spark(0,75,5,ice);glow(43,39,24,a>0?aqua:rose);
  for(let j=0;j<3;j++){
   const y=31+j*7;
   r(55,y,6+round(5*sin(t*6+j)),2,lemon)
  }
  spark(-16,29,3+round(2*sin(t*3)),pearl)
 }
 // Tiny hand-set digits for the reflection, which moves against the hands.
 function time(p,x,y,k,n){
  const font=['75557','26227','71747','','','74717','','','75757','75717','02020'];
  const digits=n<0?[1,1,10,5,10+n]:[1,2,10,0,n];
  for(const index of digits){
   const bits=font[index];
   for(let j=0;j<5;j++)for(let i=0;i<3;i++)if(bits[j]&(4>>i))p.r(x+i*2,y+j*2,2,2,k);
   x+=8
  }
 }
 function dial(p,t,d){
  const {r,line,poly,ring,rim,glow,spark}=p;
  bench(p,88);rim(-52,92,104,12,copper);
  for(let j=0;j<16;j++){
   const a=T*j/16,x=cos(a),y=sin(a);
   poly(ink,41*x-9*y,52+41*y+9*x,56*x,52+56*y,41*x+9*y,52+41*y-9*x);
   line(gold,41*x-7*y,52+41*y+7*x,52*x,52+52*y,41*x+7*y,52+41*y-7*x)
  }
  ring(0,52,47,ink,45,brass,43,gold,42,copper,40,ink,38,frost,36,silver,34,sky,32,bay,25,pool);
  for(let j=-25;j<26;j++){
   const w=round(sqrt(625-j*j));
   if(j<0)r(-w,52+j,w*2+1,1,j<-15?sky:violet);
   if(j%4===0)r(-w,52+j,w*2+1,1,ice+'77')
  }
  for(let i=0;i<60;i++){
   const a=i*T/60;
   line(i%5?frost:lemon,round(33*sin(a)),52-round(33*cos(a)),round((i%5?32:29)*sin(a)),52-round((i%5?32:29)*cos(a)))
  }
  for(let i=0;i<12;i++)ring(41*sin(i*T/12),52-41*cos(i*T/12),2,dark,1,gold);
  const n=d.done?0:d.minute??-1;
  poly(ink,0,62,-5,47,3*n,20,0,40,5,49);
  poly(gold,0,59,-3,46,3*n,25,0,46);
  line(pearl,1,50,1,33);gem(p,0,52,rose);
  rim(-24,67,49,18,ink);time(p,-19,71,n?lemon:ice,n);
  glow(0,45,29,ice,'44');spark(-21,24,4+round(2*sin(t*2)));
  spark(27,48,3+round(1.5*sin(t*2+PI)),ice)
 }
 function lamp(p,t,d){
  const {r,line,rim,ring,oval,poly,glow,spark,star}=p;
  bench(p,83);
  const k=d.beam==='blue'?aqua:gold,on=d.lit||d.done;
  for(const m of [-1,1]){
   const x=m*58;
   rim(x-5,-2,11,85,dark,brass);rim(x-9,17,19,6,copper);
   for(let i=0;i<6;i++)line(brass,x-3,48+i*5,x+3,51+i*5);
   poly(ink,x-9,72,x-5,66,x-4,60,x+4,60,x+5,66,x+9,72,x+9,93,x-9,93);
   rim(x-8,71,17,20,m>0?pool:wine,pearl);rim(x-5,60,11,7,brass);
   star(x,80,5,m>0?ice:pink)
  }
  oval(0,95,41,8,ink);
  ring(0,16,14,ink,12,gold,10,copper,8,ink,7,sky);
  for(let m of [-1,1]){
   oval(m*25,57,14,30,ink);oval(m*25,57,11,27,copper);oval(m*25,57,9,24,brass);oval(m*25,57,7,22,ink)
  }
  rim(-29,32,59,54,steel,silver);rim(-25,35,51,47,deep,ice);
  poly(bay,-22,39,-6,39,-22,65);poly(bay,21,78,7,78,21,52);
  for(let m of [-1,1]){
   line(ice,m*21,42,m*21,61);line(silver,m*17,63,m*17,72)
  }
  rim(-19,20,39,12,brass);rim(-33,28,67,11,copper);
  rim(-32,80,65,11,copper);rim(-36,89,73,9,brass);
  for(let i=-3;i<=3;i++)r(i*8-1,32,3,4,ink);
  gem(p,0,88,k);rim(-9,71,19,10,copper);r(-1,64,3,9,brass);
  if(on){
   const x=3*sin(5*t);
   poly(k,-11,64,-10,54,-5,57,x,41,10,57,11,64,6,70,-7,70);
   star(0,60,8,pearl);glow(0,58,54+4*sin(t*6),k);
   if(d.notes?.length||d.done)spark(0,59,10+round(4*cos(t*5)),pearl);
   for(let m of [-1,1])poly(k+'4a',m*18,51,X*m,-23,X*m,111,m*18,66)
  }else{
   for(let j=0;j<19;j++)r(2*sin(j/4+t*3),63-j,2,1,frost+'84');
   spark(0,64,2+round(sin(t*4)),gold)
  }
  spark(-24,38,3+round(2*cos(t*2)),pearl)
 }
 function whale(p,t,d){
  const {r,poly,line,ring,oval,glow,spark}=p,bob=round(2*sin(t*1.8));
  p.c.save();p.c.translate(0,bob);glow(0,54,64,aqua,'77');
  // A glass fluke and articulated vertebrae above the shore.
  poly(ink,48,48,44,33,31,12,46,13,56,23,66,17,74,17,63,35,59,48);
  poly(aqua,49,46,45,31,34,14,45,16,55,27,68,20,61,34,57,46);
  line(pearl,36,15,46,19,55,29,68,20);
  for(let i=0;i<19;i++){
   const x=55-i*4,y=40+round(18*sin(i*.22));
   ring(x,y,4,ink,3,pool,2,ice);r(x-1,y-3,1,4,pearl)
  }
  poly(ink,-70,60,-58,44,-43,32,-21,30,-11,36,-3,52,-12,69,-27,75,-58,76,-67,71);
  poly(pool,-68,61,-57,45,-42,34,-22,32,-13,38,-6,52,-13,64,-33,67,-65,65);
  poly(aqua,-65,60,-55,45,-41,34,-21,32,-15,37,-35,43,-47,56);
  poly(ice,-64,62,-45,57,-26,60,-18,54,-24,64,-49,66);
  line(snow,-65,58,-55,45,-40,34,-22,33,-15,38);
  line(ice,-65,70,-56,73,-29,72,-17,67);line(frost,-64,69,-53,72,-31,71);
  ring(-26,47,10,deep,9,ice,7,bay,6,ink);ring(-46,55,4,ink,2,bay);
  for(let i=0;i<9;i++)r(-58+i*3,65,1,3+i%2,frost);
  for(let i=0;i<8;i++){
   const x=-12+7*i,y=35+round(21*sin(i*.282)),h=40-i*3;
   for(let j=0;j<h;j++){
    const v=x+round(6*sin(PI*j/h));
    r(v-3,y+j,7,1,deep);r(v-2,y+j,5,1,pool);r(v-2,y+j,3,1,aqua);r(v-1,y+j,1,1,snow)
   }
   ring(x,y,4,ink,3,ice,2,aqua)
  }
  poly(pool,-4,68,-15,92,-11,94,10,75);line(ice,-4,68,-15,92,-11,94,10,75);
  spark(-42,37,3+round(2*sin(t*2)),snow);spark(22,63,3+round(2*cos(t*2)),snow);
  p.c.restore();
  if(d.notes?.length){
   const x=[31,10,-11][d.last];
   glow(x,62,24,lemon);spark(x,62,6,pearl)
  }
  for(let j=0;j<3;j++){
   const a=round(4+((t*10+j*6)%18));
   for(let v=-a;v<=a;v++)r(-28+v,32-round(sqrt(a*a-v*v)*.75),1,1,d.done?lemon:ice)
  }
  for(let j=0;j<36;j++)r(j*21%132-66,91+j*43%20,6+sin(t*3+j)*3,1,aqua)
 }
 function orrery(p,t,d){
  const {r,line,ring,star,rim,oval,glow,spark}=p;
  bench(p,91);rim(-39,96,79,10,copper);rim(-28,88,57,11,brass);
  for(let m of [-1,1])rim(m*48-4,43,9,65,copper);
  ring(0,51,49,ink,47,brass,45,gold,44,dark,43,ink,40,deep,37,sky,35,deep);
  for(let i=0;i<48;i++){
   const a=i*T/48;
   r(41*cos(a),51+41*sin(a),1,1,lemon);
   if(i%6===0)gem(p,46*cos(a),51+46*sin(a),i%12?pink:ice)
  }
  for(let i=0;i<3;i++){
   const a=.36+i*2,dx=cos(a),dy=sin(a),u=32-i*4,v=11+i*2;
   for(let j=0;j<190;j++){
    const x=u*cos(j*T/190),y=v*sin(j*T/190);
    r(x*dx-y*dy,51+x*dy+y*dx,1,1,[gold,pink,aqua][i])
   }
   const x=u*cos(t*.8+a),y=v*sin(t*.8+a);
   ring(x*dx-y*dy,51+x*dy+y*dx,4,ink,3,[gold,pink,aqua][i],1,pearl)
  }
  ring(0,51,12,ink,10,brass,9,gold,8,lemon,6,pearl);glow(0,51,23,gold);
  const a=(d.done?2:d.dir||0)*PI/2,x=32*sin(a),y=51-32*cos(a);
  line(gold,0,51,x,y);star(x,y,12,ink);star(x,y,10,gold);star(x,y,8,lemon);
  glow(x,y,17,gold);spark(x,y,4+round(2*cos(t*3)))
 }
 function post(p,t,d){
  const {r,line,rim,oval,poly,glow,spark,star}=p;
  bench(p,91);oval(16,99,42,8,ink);rim(-19,88,77,12,copper);
  rim(-12,26,63,67,wine,pink);rim(-11,27,54,63,rose,pink);
  poly(ink,-22,28,-11,19,16,5,42,19,60,28,60,33,-22,33);
  poly(deep,-17,28,16,8,55,28);
  line(gold,-19,28,16,8,57,28);line(violet,-9,27,16,13,43,27);
  star(16,19,9,gold);spark(16,19,5,lemon);glow(16,19,19,brass);
  rim(-22,27,82,9,sky,gold);rim(-6,40,45,12,gold);r(-3,44,39,6,ink);
  rim(-6,56,45,30,wine);r(-2,60,38,21,pearl);
  for(let i=0;i<3;i++)r(15,64+i*5,17-2*i,2,copper);
  star(6,70,8,rose);
  const x=-31+round(3*cos(t*2)),y=51+round(3*sin(t*2));
  glow(x,y,42,aqua);
  if(d.fold==='sky'){
   poly(ink,x-26,y-23,x,y-5,x+25,y-9,x-5,y+18,x-31,y+17,x-15,y+7);
   poly(frost,x-23,y-19,x,y-3,x+20,y-7,x-7,y+14,x-26,y+15,x-13,y+7);
   poly(pearl,x-15,y-22,x,y-3,x+20,y-7,x-4,y+4);
   line(silver,x-25,y+13,x-4,y+3,x+15,y-5)
  }else if(d.fold==='sea'){
   poly(ink,x-30,y-3,x-13,y-3,x,y-19,x+13,y-3,x+27,y-3,x+14,y+13,x-14,y+13);
   poly(pearl,x-24,y-1,x-13,y-1,x,y-16,x+13,y-1,x+23,y-1,x+12,y+10,x-13,y+10);
   poly(silver,x-12,y,x,y-15,x,y);poly(frost,x-10,y+10,x+22,y-1,x+12,y+10);
   line(steel,x-23,y-1,x+20,y-1,x-4,y+9)
  }else{
   rim(x-24,y-15,47,31,pearl,blush);
   line(copper,x-20,y+11,x,y-2,x+18,y+11);
   poly(blush,x-21,y-12,x+19,y-12,x,y+4);
   line(copper,x-21,y-12,x,y+4,x+19,y-12);
   gem(p,x,y+2,rose)
  }
  spark(x-15,y-15,4+round(sin(t*3)));spark(x+18,y+13,3)
 }
 function tea(p,t){
  const {r,poly,line,rim,ring,oval,glow,spark,star}=p;
  bench(p,68);rim(-X,-5,X*2,13,copper);
  for(let m of [-1,1]){
   const x=63*m;
   rim(x-6,-1,13,71,wine);rim(x-9,56,19,12,copper);
   for(let i=0;i<3;i++){
    const u=x-m*i*13,y=16+i*4+round(2*sin(t*2+i));
    r(u,4,1,y-8,ink);oval(u,y,7,10,ink);oval(u,y,6,9,rose);oval(u,y,4,8,brass);
    r(u-1,y-7,2,15,lemon);r(u-3,y+9,7,2,ink);glow(u,y,16,brass)
   }
  }
  oval(-6,91,63,12,ink);oval(-6,88,59,11,frost);oval(-6,88,53,8,pool);oval(-6,88,48,6,sky);
  ring(32,66,17,ink,15,gold,12,frost,9,ink,8,dark);
  for(let j=0;j<37;j++){
   const w=round(36-17*(j/37)**2),y=54+j;
   r(-8-w,y,w*2+1,1,ink);r(-6-w,y,w*2-3,1,pool);r(-5-w,y,w+13,1,aqua);r(-5-w,y,7,1,ice)
  }
  oval(-8,54,37,12,ink);oval(-8,54,35,10,pearl);oval(-8,54,32,8,gold);oval(-8,55,31,7,copper);
  oval(-9,56,29,6,brass);oval(-19,56,11,2,lemon);
  star(-8,76,9,deep);star(-8,76,7,gold);spark(-8,76,4,pearl);
  for(let i=0;i<3;i++){
   for(let j=0;j<30;j++){
    const x=-24+i*16+4*sin(t*2+j/5+i);
    r(x,51-j,3,1,pearl+(j<18?'cd':'66'))
   }
  }
  glow(-8,53,32,gold,'66');
  for(let i=0;i<3;i++)line(rose,4+i*5,57,12+i*4,54)
 }
 function vista(p,t){
  const {r,poly,line,ring,oval,rim,glow,spark}=p;
  for(let m of [-1,1]){
   const x=m*43;
   dune(p,x,77,34);
   rim(x-9,36,18,25,sky);oval(x,35,9,8,ink);oval(x,34,7,6,pool);
   for(let j=0;j<3;j++)r(x-6+j*4,41,2,7,gold);
   r(x,19,1,9,ink);spark(x,20,2,ice)
  }
  oval(0,78,65,8,ink);
  for(let j=0;j<17;j++){
   const x=j*7-56,h=14+round(10*sin(j*2.3));
   r(x,75,7,h,deep);r(x,77,2,h-2,sky);r(x+1,77,1,h-3,violet);
   r(x-2,75+h,10,1,aqua)
  }
  rim(-28,41,57,36,steel,silver);rim(-30,67,61,9,deep,brass);
  for(let j=0;j<7;j++)rim(-24+j*7,49,6,15,j%2?pool:gold,pearl);
  oval(0,40,26,25,ink);oval(0,40,24,23,pool);oval(-4,38,19,21,aqua);
  for(let j=0;j<=21;j++){
   const w=round(sqrt(21*21-j*j));
   r(-w/2,40-j,2,1,ice);r(w/2,40-j,2,1,bay);r(-1,40-j,3,1,gold)
  }
  rim(-31,38,63,9,sky,lemon);
  poly(ink,2,29,27,5,40,18,13,35);
  poly(copper,5,29,28,8,36,17,11,33);
  line(gold,7,28,28,10);ring(33,12,10,ink,8,gold,6,bay,4,ice);
  ring(8,32,8,ink,6,gold,4,copper,2,lemon);
  rim(-13,53,27,25,sky,brass);ring(0,62,9,ink,7,gold,5,pearl);
  r(-7,62,15,12,lemon);r(-5,62,11,12,pearl);
  for(let j=0;j<6;j++)r(-10-j*2,73+j*3,21+j*4,2,j%2?silver:frost);
  glow(0,65,31,gold);glow(33,12,20,ice);spark(33,12,4+round(2*cos(t*2)),pearl);
  for(let j=0;j<23;j++)r(-12+j*7%25+4*sin(t*2+j),91+j*5%21,3+j%8,1,lemon)
 }
 function cache(p,t){
  const {r,poly,line,oval,glow,spark,star}=p;
  oval(0,92,61,9,deep);
  for(let i=-4;i<=4;i++){
   const a=i*.3,x=46*sin(a),y=66-43*cos(a);
   oval(x,y,15,17,ink);oval(x,y,13,15,blush);oval(x,y+1,11,13,pink);
   poly(wine,x-11,y,x+11,y,16,75,-16,75)
  }
  for(let i=-4;i<=4;i++){
   const a=i*.3,x=46*sin(a),y=66-43*cos(a);
   poly(rose,x-9,y-1,x,y-9,x+9,y-1,0,77);line(pink,x,y-8,0,77)
  }
  oval(0,80,51,16,ink);oval(0,78,51,15,rose);oval(0,75,53,14,pearl);
  oval(0,75,48,12,pink);oval(0,74,42,9,wine);
  for(let i=-3;i<=3;i++)oval(i*13,82+round(6*cos(i*.5)),7,5,blush);
  const y=46+round(2*sin(t*2));
  glow(0,y,46,aqua);star(0,y,29,deep);star(0,y,26,aqua);star(0,y,22,ice);
  poly(snow,0,y-21,0,y,21,y,5,y-5);poly(snow,0,y+21,0,y,-21,y,-5,y+5);
  for(let i=0;i<8;i++){
   const a=i*T/8+t*.42;
   spark(33*sin(a),y+26*cos(a),3+round(2*sin(t*3+i)),lemon)
  }
 }
 function photo(p,t){
  const {r,line,poly,ring,rim,oval,glow,spark}=p;
  rim(-63,3,127,106,pearl,lemon);r(-57,9,115,87,deep);
  glow(0,47,46,iris);
  for(let m of [-1,1]){
   const x=31*m,k=m===1?pink:ice;
   glow(x,32,26,k);ring(x,32,12,k,9,pearl);
   for(let j=0;j<39;j++){
    const u=j*41%53,v=j*29%49;
    r(m*u,11+v,1,1,k);r(m*u,60+v%24,4,1,k+'88')
   }
   for(let j=0;j<14;j++)r(x+6*cos(j+t),61+j,7,1,k);
   line(k,-50*m,48,-31*m,23,-7*m,33,14*m,17,41*m,42);
   spark(-7*m,33,3,k);spark(14*m,17,2+round(sin(t*3)),k)
  }
  r(-56,57,113,2,frost);r(-56,59,113,1,pink);
  oval(0,91,53,18,silver);r(-56,91,112,5,pearl);
  for(let m of [-1,1]){
   poly(deep,0,76,m*7,76,m*39,85,m*30,91,0,79);
   oval(m*40,89,8,4,deep);
   const v=m<0?round(4*cos(t*3)):0;
   line(deep,m*23,83,m*27,78,m*(37+v),77);
   line(deep,m*23,84,m*27,79,m*(37+v),78)
  }
  r(-5,65,4,13,deep);r(2,65,4,13,deep);poly(ink,-10,71,-7,53,6,53,10,71);
  ring(0,47,8,ink);line(ice,-8,47,-7,41,-1,38);
  line(pink,6,42,8,49,6,52);r(-7,53,14,3,rose);line(rose,5,54,15,51,23,53,27,50);
  line(ink,-5,56,-15,54,-18,46);line(ink,-5,57,-16,55,-19,46);
  ring(-19,45,2,ink);
  r(-52,101,32,2,brass);r(-15,101,14,2,brass);spark(49,101,3,rose)
 }
 function chart(p,t){
  const {r,line,poly,ring,rim,spark,glow}=p;
  bench(p,55);rim(-67,14,135,87,copper);
  for(let m of [-1,1]){
   poly(gold,m,16,m*14,9,m*58,9,m*63,13,m*63,95,m*15,94,m,98);
   poly(pearl,m*2,17,m*14,11,m*60,11,m*60,91,m*15,91,m*2,96);
   r(m<0?-56:6,18,51,59,deep);
   for(let j=0;j<55;j++)r(m*(8+j*29%46),20+j*37%55,1,1,iris);
   for(let j=0;j<3;j++)r(m<0?-55:6,80+j*4,43-j*6,2,brass);
   let x=m*13,y=67;
   for(let j=0;j<5;j++){
    const u=m*(10+(j*19+(m<0?9:1))%40),v=60-j*9;
    line(aqua,x,y,u,v);x=u;y=v;glow(x,y,8,ice);spark(x,y,2+round(sin(t*2+j)))
   }
  }
  r(-1,16,3,81,dark);r(1,15,1,79,brass);
  ring(49,78,19,ink,17,gold,15,copper,14,deep,12,bay);
  poly(rose,46,76,56,68,52,80);poly(pearl,46,76,42,88,52,80);
  gem(p,49,78,lemon)
 }
 const scenes={ticket,bells,boats,shell,dial,lamp,whale,orrery,post,tea,vista,cache,photo,chart};
 let background,frame,scene,last;
 return (ctx,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const tick=floor(max(0,t||0)/90);
  const key=[kind,tick,d.last,d.lit,d.beam,d.done,d.dir,d.fold,d.channel,d.minute,d.checked,d.notes?.length].join('/');
  if(!frame){frame=tileCanvas(2*X,H);background=tileCanvas(2*X,H)}
  if(scene!==kind){
   const c=background.getContext('2d');
   c.save();c.translate(X,0);horizon(tools(c),Object.keys(scenes).indexOf(kind));c.restore();
   scene=kind
  }
  if(key!==last){
   const c=frame.getContext('2d'),p=tools(c),s=tick*.09;
   c.drawImage(background,0,0);c.save();c.translate(X,0);c.imageSmoothingEnabled=false;
   glitter(p,s);scenes[kind](p,s,d);c.restore();last=key
  }
  const width=min(2*X,max(144,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);ctx.restore()
 }
})();
