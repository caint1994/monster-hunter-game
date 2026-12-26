'use strict';
// Flight 07 on the railway. Draw one landscape per stop and animate on a
// separate pixel layer so wide and narrow cards keep the same focal point.
const drawFoundryCard=(()=>{
 const X=252,H=104,stills=new Map();
 const {PI,round,floor,sin,cos,max,min,abs,sqrt}=Math;
 const ink='#14112c',navy='#242042',steel='#4c4974',slate='#7882a4',plum='#4f2850',
  wine='#882a48',brick='#aa453e',rust='#9b4c38',copper='#d67539',fire='#ff6936',
  gold='#ffa738',sun='#ffd260',lemon='#fff295',cream='#fff9d5',white='#ffffff',
  red='#e93340',pool='#175b7e',teal='#138896',mint='#40edd0',ice='#abffff';
 let surface,lastKey,lastTick;
 function pens(c){
  const r=pencil(c);
  function line(k,...v){
   for(let i=2;i<v.length;i+=2){
    const x=v[i-2],y=v[i-1],dx=v[i]-x,dy=v[i+1]-y,n=max(1,abs(dx),abs(dy));
    for(let j=0;j<=n;j++)r(x+dx*j/n,y+dy*j/n,1,1,k)
   }
  }
  function fill(k,...v){
   const ys=v.filter((_,i)=>i%2),edges=[];
   for(let y=max(0,min(...ys));y<min(H,max(...ys));y++){
    edges.length=0;
    for(let i=0;i<v.length;i+=2){
     const j=(i+2)%v.length;
     if((v[i+1]>y)!==(v[j+1]>y))edges.push(round(v[i]+(y-v[i+1])*(v[j]-v[i])/(v[j+1]-v[i+1])))
    }
    edges.sort((a,b)=>a-b);
    for(let j=1;j<edges.length;j+=2)r(edges[j-1],y,edges[j]-edges[j-1]+1,1,k)
   }
   line(k,...v,v[0],v[1])
  }
  function oval(x,y,a,b,k){
   for(let i=-b;i<=b;i++){
    const span=round(a*sqrt(1-i*i/(b+.18)**2));
    r(x-span,y+i,span*2+1,1,k)
   }
  }
  function hub(x,y,...colors){
   for(let i=0;i<colors.length;i+=2)oval(x,y,colors[i],colors[i],colors[i+1])
  }
  function glow(x,y,b,k){
   const ramp=c.createRadialGradient(x,y,0,x,y,b);
   ramp.addColorStop(0,k);ramp.addColorStop(1,k.slice(0,7)+'00');r(x-b,y-b,b*2,b*2,ramp)
  }
  function ramp(y,h,...colors){
   const v=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((k,i)=>v.addColorStop(i/(colors.length-1),k));
   r(-X,y,2*X,h,v)
  }
  function star(x,y,size,k){
   if(size<1)return;
   r(x-size,y,size*2+1,1,k);r(x,y-size,1,size*2+1,k);r(x,y,1,1,white)
  }
  function arch(x,y,w,h,k){
   oval(x,y,w,w,k);r(x-w,y,1+w*2,h,k)
  }
  return {c,r,line,fill,oval,hub,glow,ramp,star,arch}
 }
 // Two digits cut into both the glider paint and the passenger ticket.
 function seven(p,x,y,s,k){
  const {r}=p;
  ['11110111','10110001','10110010','10110010','10110100','11110100'].forEach((row,a)=>{
   for(let i=0;i<row.length;i++)if(row[i]==='1')r(x+i*s,y+a*s,s,s,k)
  })
 }
 function valley(p,night=false){
  const name=night?'dusk':'sunset';
  if(!stills.has(name)){
   const base=tileCanvas(2*X,H),c=base.getContext('2d');
   c.translate(X,0);drawValley(pens(c),night);stills.set(name,base)
  }
  p.c.drawImage(stills.get(name),-X,0)
 }
 function drawValley(p,night){
  const {r,oval,ramp,line,fill,glow,hub}=p,rnd=prng(267428),n=k=>floor(k*rnd());
  if(night)ramp(0,H,'#131338','#443571','#b9719c','#fea06c',plum);
  else ramp(0,H,'#513264','#d8495b','#ff9350','#ffdc76','#ffe59d');
  const orb=night?27:-26;
  for(let i=0;i<68;i++)r(n(2*X)-X,n(42),1,1,night?'#ffcfe2':'#ffbd83');
  glow(orb,28,63,night?'#9b97f5e0':'#ffb23de0');
  hub(orb,28,16,night?'#edcefd':'#ffdc61',15,night?'#fff8ff':'#fff5a2');
  if(night)for(let j=0;j<7;j++)oval(orb+5-n(15),20+n(15),1+n(4),n(3),'#c59ad956');
  for(let i=0;i<23;i++){
   const x=n(2*X)-X,y=10+n(35),v=n(28)+8;
   for(let j=0;j<5;j++){
    const a=n(v)-v/2;
    oval(x+a,y,4+n(10),n(5)+1,night?'#563977a6':'#ffcd868c')
   }
   r(x-v,y,v*2+5,1,night?'#976da0':'#ffd888');r(x-v-6,y+2,v+9,1,night?'#cb8db5':'#ffd888')
  }
  // Successive ridges cast longer shadows towards the cooling channel.
  for(let i=0;i<3;i++){
   const a=night?['#66457c','#433565','#30284e']:['#ba565e','#86405b','#542f51'];
   for(let x=-X-40;x<X+50;x+=16+n(26)){
    const y=23+i*12+n(18)+max(0,18-floor(abs(x)*.54));
    fill(a[i],x-49,90,x-31,y+32,x-21,y+19,x-17,y+18,x-8,y+5,x,y,x+11,y+6,x+12,y+12,x+42,90);
    fill(i===2?'#dc80505a':'#ffc89464',x,y,x+10,y+6,x+11,y+13,x+24,y+26,x+11,y+19,x+5,y+9,x+2,y+12)
   }
  }
  r(-X,85,2*X,19,navy);
  // Sawtooth roofs, smokestacks, and cross-lit factory windows.
  for(let x=-X;x<X;x+=14+n(12)){
   const y=59+n(15),w=18+n(9),z=n(29)+7;
   if(n(5)>0){
    const u=x+7;
    r(u,y-z,5,z,navy);r(u,y-z,1,z,brick);
    for(let j=0;j<z-3;j+=8)r(u-1,y-z+j,7,2,plum);
    r(u,y-z,5,1,gold);r(u+1,y-z-1,3,1,lemon);
    for(let j=0;j<5;j++)oval(u+2+j*3,y-z-j*3-4,j+3,j+2,night?'#78638e68':'#fcad7870')
   }
   fill(navy,x,y+3,x+8,y-4,x+8,y,x+16,y-5,x+16,y,x+w,y-4,x+w,91,x,91);
   line(brick,x,y+3,x+8,y-4,x+8,y,x+16,y-5);
   for(let v=y+4;v<85;v+=5)for(let u=x+2;u<x+w-2;u+=4)r(u,v,2,3,[plum,fire,sun,rust][n(4)]);
   if(n(3)===1)glow(x+7,y+7,19,'#ff4819c4')
  }
  ramp(86,18,pool,'#33274b',ink);
  for(let j=0;j<330;j++)r(n(2*X)-X,86+n(18),3+n(14),1,[pool,teal,'#18b2b0',slate,brick,copper][n(6)])
 }
 function pine(p,x,y,h,k,lit){
  const {r,fill,line}=p;
  r(x-1,y-h,3,h,k);
  for(let j=0;j<5;j++){
   const a=round(h*(.044+j*.026)),b=y-h+round(j*h*.15);
   fill(k,x,b,x+a,b+a*2,x+1,b+a,x-a,b+a*2);
   line(lit,x,b,x-a+1,b+a*2)
  }
 }
 function signal(p,x,y,go){
  const {r,hub,glow}=p;
  r(x-2,y,5,31,ink);r(x-1,y,1,30,copper);
  for(let j=0;j<3;j++){r(x-3,y+9+j*7,7,3,ink);r(x-3,y+9+j*7,7,1,slate)}
  r(x-5,y,11,12,ink);r(x-6,y-3,13,3,ink);r(x-5,y-3,11,1,gold);
  for(let i=0;i<2;i++){
   const z=y+2+i*6,lit=i===Number(go);
   hub(x,z,2,lit?(go?mint:fire):plum,1,lit?(go?white:sun):navy);
   if(lit)glow(x,z,11,go?'#0bffa7ac':'#ff2302df')
  }
 }
 function lamp(p,x,y,mintLight=false){
  const {r,fill,glow}=p;
  r(x-1,y-5,3,5,ink);fill(ink,x-7,y+3,x-2,y-1,x+2,y-1,x+7,y+3);
  r(x-5,y+3,11,12,ink);r(x-6,y+14,13,3,ink);
  r(x-3,y+4,7,9,mintLight?teal:fire);r(x-2,y+4,5,9,mintLight?mint:gold);r(x-1,y+5,3,7,cream);
  r(x-5,y+2,11,1,gold);r(x-5,y+14,11,1,copper);
  glow(x,y+8,22,mintLight?'#20ffdf99':'#ff9427b5')
 }
 function smoke(p,t,x,y,dx=1){
  const {c,oval}=p;
  for(let j=0;j<9;j++){
   const age=(j+t/312)%9,b=round(2+age*.72),u=x+round(dx*(age*age*.64+1.5*sin(age*1.5))),v=y-round(age*3.1);
   c.globalAlpha=(9-age)/12;oval(u,v,b,b,cream);oval(u-1,v-1,b,max(0,b-2),white)
  }
  c.globalAlpha=1
 }
 function sparks(p,t,x,y,len=80){
  const {r}=p;
  for(let i=0;i<31;i++){
   const a=(i*27+floor(t/38))%59;
   r(x+round((i*37%len)-len/2+sin(a*.14+i)*3),y-a,1,1+(i%3===0?1:0),i%3?'#ffc752ad':'#fff7c2')
  }
 }
 function arrival(p){
  const {r,line,fill,oval,glow}=p;
  valley(p);
  // The trestle spans the whole valley and slips into the cloud shelf.
  for(let i=-8;i<=8;i++){
   const x=32*i,y=55+round(sin(x/67)*10);
   fill(ink,x-5,y,x+5,y,x+9,104,x-9,104);
   line(copper,x-4,y,x-8,104);line(rust,x+3,y+2,x+7,104);
   for(let k=0;k<4;k++)r(x-7,y+10*k+4,15,2,plum);
   line(ink,x+2,y+3,x+30,y+34);line(ink,x+2,y+4,x+30,y+35);
   line(ink,x+28,y+4,x+1,y+30);line(ink,x+28,y+5,x+1,y+31)
  }
  for(let x=-X;x<X;x++){
   const y=53+round(sin(x/67)*10);
   r(x,y,1,6,ink);r(x,y,1,1,sun);r(x,y+2,1,1,brick);
   if(x%5===0)r(x,y+3,1,1,gold);
   if(x%16===0)r(x,y-5,1,5,ink)
  }
  for(let i=0;i<6;i++){
   const x=-65+i*12,y=53+round(sin(x/67)*10);
   r(x,y-9,11,9,navy);r(x-1,y-10,13,2,ink);r(x-1,y-10,12,1,slate);
   for(let j=0;j<3;j++)r(x+1+j*3,y-7,2,4,j===1?sun:gold);
   r(x,y-2,11,1,red);r(x+1,y-1,3,2,ink);r(x+7,y-1,3,2,ink)
  }
  r(7,42,8,12,ink);r(6,41,10,2,ink);r(8,44,4,5,lemon);r(15,47,11,8,navy);
  r(22,42,3,8,ink);r(21,41,5,2,ink);r(15,49,11,1,copper);
  r(8,52,18,3,ink);r(23,52,6,3,ink);r(26,48,2,2,white);
  for(let j=0;j<4;j++)oval(10+j*5,54,2,2,ink);
  fill('#fff69452',26,48,58,44,58,61,26,50);glow(26,49,12,'#ffed73c8');
  for(let i=-X;i<X;i+=9)if(abs(i)>28){
   const y=104-round(13*abs(sin(i/58)));
   pine(p,i,y+8,round(10+min(44,(abs(i)-28)*.65+sin(i*.31)*10)),ink,steel)
  }
  for(let k=0;k<12;k++)oval(-100+k*6,56+round(6*sin(k)),9,7,'#ffdabe46');
  signal(p,51,59,true);line(ink,51,60,51,39,74,24);
  line(copper,52,60,52,39,75,24);r(47,37,14,3,ink);
  for(let i=0;i<116;i++)r(-65+i,36+round(12*sin(i*PI/115)),1,1,ink)
 }
 function glider(p){
  const {r,line,fill,oval,glow}=p;
  valley(p,true);
  for(let x=-X;x<X;x+=14)pine(p,x,77,14+round(abs(sin(x/51))*33),navy,steel);
  fill(ink,-X,66,-60,77,-5,84,50,76,X,71,X,H,-X,H);
  for(let j=0;j<3;j++){
   for(let i=0;i<2;i++){
    const x=(j*33+31+i*15)*(1-i*2),h=42+14*j+12*i;
    pine(p,x,78,h,ink,'#725478')
   }
  }
  pine(p,-18,78,63,'#182033',teal);pine(p,8,79,52,navy,pool);
  // The fabric is snagged in the tree. Dark ribs follow the folds.
  fill(ink,-64,48,0,17,63,29,30,44,40,44,12,51,-13,62,-10,57,-30,64,-29,58,-45,68);
  fill(cream,-61,48,0,19,59,30,25,43,34,44,9,49,-8,57,-6,53,-29,61,-26,55,-44,65);
  fill('#c8b6c0',-59,48,-22,43,-44,65);fill('#ddc7ba',-28,59,-24,44,0,19,-2,50);
  fill('#f0cb8a',0,19,11,48,26,43);
  fill('#ffa968',0,19,58,30,25,34);
  fill(gold,-61,48,-5,20,8,19,-39,42);
  fill(red,-60,48,-52,44,-35,59,-44,65);
  fill(red,43,27,59,30,46,35,37,32);
  fill(wine,-55,54,-44,53,-39,58,-43,64);
  line(white,-58,47,-1,19,57,30);line(rust,-24,34,-23,55,-29,60);
  line(rust,0,20,-3,50);line(rust,2,19,25,43);
  seven(p,-20,34,2,red);
  line(ink,-43,57,0,18,14,50,43,33);line(ink,2,19,34,37);
  line(ink,4,18,3,52,15,61,21,61,43,33);
  line(steel,5,18,4,51,16,60,21,60,43,33);
  line(ink,-40,57,-13,72,16,62);line(slate,-40,56,-13,71,16,61);
  fill(ink,-16,71,0,59,10,58,14,61,30,55,24,64,5,72,-10,75);
  fill(copper,-11,71,7,60,13,63,26,58,20,64,1,71);
  line(sun,-10,71,10,62,13,63,26,58);
  oval(3,64,7,4,ink);oval(4,63,5,2,slate);
  for(let i=0;i<4;i++)pine(p,12-i*7,83,round(20-i*2),ink,pool);
  // Stepped ties on a sloping embankment.
  for(let x=-X;x<X;x+=13){
   const y=88-round(sin(x/82)*10);
   fill('#754055',x-2,y-9,x+3,y-9,x+10,y+13,x+2,y+15);
   line(brick,x-1,y-9,x+4,y+14)
  }
  for(let x=-X;x<X;x++)for(const k of [-4,7]){
   const y=88-round(sin(x/82)*10)+k;
   r(x,y,1,4,navy);r(x,y,1,1,k===7?slate:copper);r(x,y+1,1,1,steel)
  }
  signal(p,44,49,false);glow(-2,23,41,'#fff48155')
 }
 function desk(p,y=0){
  const {r,glow}=p,rand=prng(19872),n=k=>floor(k*rand());
  for(let j=y;j<H;j+=14){
   r(-X,j,2*X,14,plum);r(-X,j+1,2*X,12,'#703543');r(-X,j+1,2*X,1,rust);
   for(let l=0;l<95;l++)r(n(2*X)-X,j+2+n(11),3+n(25),1,['#482442','#bb6741','#894641'][n(3)]);
   for(let x=n(66)-X;x<X;x+=78){
    r(x,j,1,14,ink);r(x-5,j+4,2,2,plum);r(x+4,j+4,2,2,plum)
   }
  }
  glow(0,41,109,'#ff9f4677')
 }
 function brassWing(p,x,y){
  const {r,line,fill,hub}=p;
  for(const d of [-1,1])for(let i=0;i<3;i++){
   const a=y+i*4-3,b=y-10+i*5,f=x+(18-i*4)*d;
   fill(wine,x,a,f,b,f-3*d,b+5,x,a+5);
   line(lemon,x,a+4,f-3*d,b+5,f,b)
  }
  hub(x,y+1,6,rust,5,lemon,4,wine,3,teal);
  r(x-1,y-1,2,2,ice)
 }
 function keepsake(p){
  bench(p);
  const {r,line,fill,oval,glow}=p;
  oval(0,89,52,5,'#1311397d');
  // A child's drawing of the railway and the ticket for the journey home.
  fill(ink,-29,8,29,8,34,80,-37,80);
  fill(cream,-28,9,28,9,33,79,-36,79);
  for(let i=0;i<6;i++){
   const x=i*11-32;
   line('#42babb',x,37,x+3,33,x+7,36,x+9,33)
  }
  for(let j=0;j<2;j++){
   const x=j*13-13;
   oval(x,20,4,4,'#efa46f');
   oval(x,18,4,4,plum);oval(x,19,3,3,'#ffbf75');r(x,18,1,1,ink);
   fill(j?teal:red,x,22,x+4,29,x-4,29);
   line(ink,x-2,29,x-3,32);line(ink,x+2,29,x+3,32);
   line(ink,x-1,24,x-7,23);line(ink,x+2,24,x+6,23);
   const u=j*26-23;
   r(u,38,20,10,red);r(u-1,37,22,2,wine);r(u+3,40,5,4,sun);r(u+11,40,5,4,sun);
   for(const v of [u+5,u+15])oval(v,48,2,2,navy)
  }
  r(-29,50,55,1,plum);
  for(let j=0;j<8;j++)r(-27+j*7,51,3,2,rust);
  for(const x of [-24,22]){
   oval(x,31,9,3,'#e9be795e');
   oval(x,31,7,2,'#faf1be');
   oval(x+3,29,3,3,white)
  }
  fill(wine,-45,87,-39,47,41,47,46,87);
  fill('#fb4442',-43,85,-38,49,40,49,44,85);
  fill(wine,-42,84,-2,58,3,58,42,84);
  fill(red,-42,85,-2,61,3,61,42,85);
  line(cream,-41,84,0,61,41,84);
  for(let i=0;i<2;i++){
   const x=-24+26*i;
   r(x,58,22,17,rust);r(x+1,59,20,15,gold);r(x+2,60,18,12,lemon);
   seven(p,x+4,62,1,wine);r(x+4,70,14,1,copper);r(x+16,61,2,8,rust)
  }
  glow(13,82,26,'#ffbe315e')
 }
 function gear(p,x,y,a){
  const {r,hub,oval}=p;
  for(let i=0;i<14;i++){
   const t=i*PI/7,d=round(a/6);
   oval(x+round(a*cos(t)),y+round(a*sin(t)),d,d,ink);
   r(x+round(a*cos(t))-d+1,y+round(a*sin(t))-d+1,d*2-1,d*2-1,rust)
  }
  hub(x,y,a,ink,a-2,copper,a-3,plum,a-5,rust);
  for(let i=0;i<6;i++){
   const t=i*PI/3;
   oval(x+round(a*.54*cos(t)),y+round(a*.54*sin(t)),round(a*.17),round(a*.17),ink)
  }
  hub(x,y,6,ink,5,copper,4,rust,3,ink)
 }
 function bench(p){
  const {r,line,fill}=p;
  desk(p);
  fill(ink,-94,17,41,-1,51,86,-76,106);
  fill(pool,-92,19,39,1,49,83,-75,104);
  for(let i=0;i<9;i++)line('#2b809e',-91+i*2,20+i*10,39+i,3+i*10);
  for(let i=0;i<13;i++)line('#2b809e',-91+i*10,20-i, -74+i*10,102-i);
  line(mint,-81,34,-50,30,-27,60,22,54,38,29);
  for(let x=-74;x<=8;x+=7)r(x,30-round(x*.12),3,1,ice);
  gear(p,-73,14,16);gear(p,-55,89,12);gear(p,71,65,19);gear(p,97,81,10)
 }
 function ticket(p){
  const {r,fill,line,oval,hub,glow}=p;
  bench(p);oval(2,81,52,8,'#1b113d72');
  for(let i=0;i<4;i++){
   const x=55-i,y=20+i,v=83-2*i;
   fill([ink,rust,lemon,gold][i],-x,y+6,-x+6,y,x-6,y,x,y+6,x,v-6,x-6,v,-x+6,v,-x,v-6)
  }
  for(let i=-48;i<49;i++){
   r(i,23,1,55,abs(i+23)<6||abs(i-22)<12?'#ffd568':'#ffb639');
   if(i%4===0){r(i,27,1,1,wine);r(i,72,1,1,wine)}
  }
  line(rust,-44,24,44,24,50,30,50,70,44,76,-44,76,-50,70,-50,30,-44,24);
  for(const x of [-53,53])hub(x,50,6,sun,5,rust,4,ink);
  for(let y=30;y<71;y+=4)r(22,y,1,2,rust);
  for(const x of [-43,43])for(const y of [31,68])hub(x,y,2,rust,1,lemon);
  for(let i=0;i<4;i++){
   r(27,56+i*3,17-i*2,1,wine);r(27,57+i*3,17-i*2,1,lemon)
  }
  seven(p,27,39,2,wine);
  brassWing(p,-11,42);r(-35,55,45,1,rust);r(-35,56,45,1,lemon);
  for(const [x,w] of [[-28,0],[-16,0],[-4,9]]){
   for(const [a,k] of [[4,lemon],[3,wine],[2,ink]]){
    oval(x,64,a,a,k);oval(x+w,64,a,a,k);if(w)r(x,64-a,w,2*a+1,k)
   }
  }
  glow(6,21,20,'#ffffbc77')
 }
 function cache(p){
  const {r,line,oval,hub,glow}=p;
  bench(p);oval(3,85,48,8,'#18132888');
  for(let j=3;j>=0;j--)hub(0,50+j,35,ink,33,j?rust:lemon);
  hub(0,50,31,copper,29,lemon,28,gold,25,rust,24,sun);
  for(let j=0;j<30;j++)oval(round(27*cos(j*PI/15)),50+round(27*sin(j*PI/15)),1,1,lemon);
  brassWing(p,0,49);
  for(let j=0;j<3;j++){
   const x=j*6-8;
   r(x,64,j===2?6:3,3,rust);r(x,67,j===2?6:3,1,lemon)
  }
  for(let j=0;j<5;j++)line('#fff7ac79',-23+j,36,-4+j,75);
  glow(19,23,36,'#fff39b87')
 }
 function pipe(p,x,y,h,w){
  const {r}=p;
  r(x,y,w,h,ink);r(x+1,y,w-2,h,rust);r(x+2,y,round(w*.5),h,copper);r(x+3,y,1,h,sun);
  for(let j=y+7;j<y+h;j+=27){
   r(x-2,j,w+4,6,ink);r(x-1,j+1,w+2,3,rust);r(x-1,j+1,w+2,1,gold);r(x+2,j+2,2,1,lemon)
  }
 }
 function workshop(p){
  const {r,line,glow}=p;
  r(-X,0,X*2,H,ink);
  for(let j=0;j<H;j+=9)for(let x=-X+(j%2)*11-11;x<X;x+=21){
   r(x,j,20,8,(j+x)%4===1?plum:navy);
   r(x+1,j,18,1,steel)
  }
  for(const x of [-121,-69,-52,46,60,123,143])pipe(p,x,0,H,10);
  for(let x=-X;x<X;x+=70)line(ink,x,0,x+34,30,x+68,0);
  glow(0,69,89,'#ff782877')
 }
 function boiler(p){
  const {r,oval,hub,line,glow,arch}=p;
  workshop(p);gear(p,-59,59,18);gear(p,61,65,14);
  arch(0,46,41,57,ink);arch(0,46,39,57,brick);arch(0,46,37,57,plum);
  r(-40,40,81,60,navy);r(-38,45,77,3,rust);
  for(const d of [-1,1]){
   const x=d*36;
   r(x-2,27,5,68,steel);r(x-1,30,2,65,navy);
   for(let j=0;j<6;j++)hub(x,32+11*j,2,ink,1,gold)
  }
  arch(0,81,31,22,ink);arch(0,81,29,22,copper);arch(0,81,27,22,brick);
  arch(0,81,25,22,plum);arch(0,81,23,22,wine);
  for(let j=0;j<17;j++){
   const x=-21+round(j*2.6),y=95-round(6*abs(sin(j*5)));
   hub(x,y,5,rust,4,fire,2,gold)
  }
  for(let i=0;i<11;i++){
   const a=(i/10)*PI;
   hub(round(cos(a)*27),81-round(sin(a)*27),2,ink,1,sun)
  }
  r(-55,95,110,11,ink);r(-53,95,106,2,copper);
  pipe(p,-44,6,93,9);pipe(p,36,6,93,9);
  hub(0,32,27,ink,25,copper,24,sun,23,rust,21,ink,20,cream,18,'#ffdf99');
  for(let i=0;i<10;i++){
   const a=dialAngle(i),k=i===7?teal:i>7?red:navy;
   line(k,round(14*cos(a)),32+round(14*sin(a)),round(18*cos(a)),32+round(18*sin(a)));
   if(i===7)hub(round(17*cos(a)),32+round(17*sin(a)),3,teal,2,mint)
  }
  line(white,-22,29,-19,21,-13,14);glow(-17,16,11,'#fffac788')
 }
 const dialAngle=v=>PI*(.78+1.44*v/9);
 function stoke(p,t,d){
  const {r,fill,line,glow,hub}=p;
  const v=d?.heat??7,a=dialAngle(v),x=round(15*cos(a)),y=32+round(15*sin(a));
  line(ink,-2,32,x,y,2,32);line(red,0,32,x,y);
  hub(0,32,4,ink,3,copper,1,cream);glow(12,20,7,v===7?'#30fdc8ac':'#30fdc84a');
  r(-21,88,43,7,fire);
  for(let j=0;j<11;j++){
   const x=-20+j*4,h=round(5+max(0,17-abs(x)*.8)*(.5+.065*v)+3*sin(t/170+j*31));
   const u=round(cos(t/190+j)*2);
   fill(fire,x-2,92,x-2,85,x+u,88-h,x+3,88,x+2,92);
   fill(sun,x-2,94,x+u,93-h,x+3,94);
   fill(lemon,x-2,94,x+u,94-round(h*.55),x+3,94)
  }
  for(let j=-20;j<22;j+=8){r(j,79,3,16,ink);r(j,79,1,12,copper)}
  glow(0,89,round(27+sin(t/140)*2+v*.9),'#ff6c26ad');sparks(p,t,0,94,44);
  smoke(p,t,40,13);smoke(p,t,-40,13,-1)
 }
 function platform(p){
  const {r,line,fill,glow}=p;
  valley(p);desk(p,79);
  for(let i=0;i<2;i++)for(let x=-X;x<X;x++){
   const y=62+round((1.25+i*.3)*abs(x+8)*.16);
   r(x,y+7*i,1,4,ink);r(x,y+7*i,1,1,sun);r(x,y+7*i+1,1,1,rust)
  }
  for(let x=-195;x<X;x+=105){
   r(x-4,0,9,84,ink);r(x-3,9,3,70,rust);r(x-3,9,1,70,gold);
   for(let j=0;j<3;j++){
    line(ink,x-24,5+j,x,30+j,x+24,5+j);
    r(x-6,8+j*29,13,6,ink);r(x-6,9+j*29,12,1,copper)
   }
   r(x+27,0,1,22,ink);lamp(p,x+27,19)
  }
  glow(-11,47,58,'#ff9e3aaa');
  fill(ink,-X,0,X,0,X,7,156,12,-73,6,-X,23);
  r(-X,5,2*X,3,ink);
  for(let x=-X;x<X;x+=13)r(x,4,2,1,copper)
 }
 function envelope(p,x,y,w,h){
  const {r,line}=p;
  r(x-1,y-1,w+2,h+2,wine);r(x,y,w,h,cream);
  line(rust,x,y,x+round(w/2),y+round(h*.55),x+w-1,y);r(x,y,1,h,sun);r(x,y+h-1,w,1,gold)
 }
 function mail(p){
  const {r,line,fill,hub,oval,glow}=p;
  platform(p);oval(1,84,29,5,'#1d15389f');
  // A chain, swinging hook, and the battered canvas mailbag.
  for(let j=0;j<3;j++){
   oval(0,j*5+2,2,4,ink);oval(0,j*5+2,1,3,copper)
  }
  hub(0,20,6,ink,5,slate,4,ink,3,brick);
  fill(ink,0,11,0,21,6,25,9,24,6,29,-4,27,-4,16);
  line(copper,0,13,0,19,6,26,9,24);
  fill(ink,-16,43,-5,29,-3,23,5,23,10,31,14,40,26,70,25,79,15,83,-19,83,-27,78,-25,62);
  for(let j=0;j<3;j++){
   line(rust,-14+j,42,0+j,26,14+j,42);line(gold,-14+j,41,0+j,25)
  }
  fill(wine,-21,36,-16,30,-8,31,-2,35,7,31,19,30,20,37,10,45,22,61,24,77,14,81,-19,81,-25,75,-22,62,-12,46);
  fill(red,-19,35,-16,31,-3,40,0,36,15,31,4,46,18,66,12,79,-18,79,-23,73,-17,59,-6,46);
  fill('#ff7351',-16,32,-5,41,-12,39);fill('#ff7351',-8,51,-18,72,-20,65);
  fill(brick,-20,77,2,79,22,74,14,81,-18,81);
  line(copper,-24,72,-17,78,12,78,19,74);
  for(let i=-17;i<17;i+=4)r(i,78,2,1,lemon);
  r(-14,42,27,6,ink);r(-14,43,27,4,rust);
  for(let j=-14;j<13;j+=4)line(sun,j,46,j+3,43);
  line(sun,11,44,19,40,26,41,27,46,23,49,11,46,21,55,25,56);
  line(cream,13,47,17,56,20,62);
  fill(cream,17,55,24,52,32,62,22,70,15,61);
  r(18,57,2,2,wine);line(rust,19,61,24,57);line(rust,21,64,26,60);
  envelope(p,-12,56,21,13);
  hub(-1,63,2,wine,1,red);glow(-18,48,25,'#ff7c1947')
 }
 function crane(p){
  const {r,fill,line,hub,glow}=p;
  valley(p);
  // Truss legs sit in front of the old viaduct.
  r(-X,88,2*X,16,ink);r(-X,87,2*X,1,sun);
  for(let x=-X;x<X;x+=10){line(steel,x,94,x+5,101,x+10,94);r(x+2,90,8,1,plum)}
  for(const e of [-1,1]){
   const x=e*50;
   fill(ink,x-5,13,x+5,13,x+11,86,x-11,86);
   fill(copper,x-4,13,x+4,13,x+9,84,x-9,84);
   fill(navy,x-2,13,x+2,13,x+5,84,x-6,84);
   for(let j=0;j<5;j++){
    const w=3+j,y=17+j*13;line(gold,x-w,y,x+w,y+13,x-w,y+13,x+w,y)
   }
   line(lemon,x-4,16,x-9,83);r(x-12,82,25,6,ink);r(x-10,83,20,2,slate)
  }
  r(-72,6,144,14,ink);r(-70,7,140,12,copper);r(-70,7,140,1,lemon);r(-69,10,138,6,plum);
  for(let x=-67;x<62;x+=10)line(gold,x,15,x+5,10,x+10,15);
  for(let x=-61;x<61;x+=10)r(x,17,1,1,lemon);
  r(-48,18,20,15,ink);r(-47,20,17,11,copper);
  r(-46,20,15,7,navy);r(-45,21,4,5,teal);r(-39,21,7,5,mint);r(-39,21,3,5,ice);
  glow(-38,24,11,'#40ffee86');
  r(-54,71,48,5,ink);r(-54,71,48,2,ice);glow(-33,71,23,'#289cffbf');r(6,71,48,5,ink);r(6,71,48,2,gold)
 }
 function postVan(p,t,d){
  const {r,hub,line,glow}=p;
  const f=t&&d?.moved?max(0,min(1,(t+d.started-d.moved)/165)):1;
  const position=d?.hook??0,from=d?.from??position;
  const hook=round(15*(from+(position-from)*f*f*(3-2*f)-2));
  const loaded=d?.loaded,x=loaded||d?.hook==null?hook:30;
  const y=loaded?37+round(1.5*cos(t/775)):46,u=loaded?y-8:31;
  r(hook-11,11,22,12,ink);r(hook-10,12,20,10,rust);
  for(let j=-7;j<8;j+=7)hub(hook+j,17,4,ink,3,steel,2,navy,1,sun);
  for(const i of [-4,-2,2,4]){
   line(ink,hook+i,22,hook+i,u-3);if(abs(i)===2)line(slate,hook+i,22,hook+i,u-3)
  }
  r(hook-6,u-4,13,6,ink);r(hook-5,u-3,11,4,gold);
  for(let i=0;i<3;i++)line(ink,hook-5+i*4,u,hook-2+i*4,u-3);
  line(ink,hook,u+2,hook,u+7,hook+4,u+7,hook+4,u+5);
  line(gold,hook+1,u+2,hook+1,u+6,hook+3,u+6);
  for(const i of [-1,1]){
   if(loaded){
    line(ink,x,y-3,x+18*i,y,x+25*i,y+20);line(slate,x,y-4,x+18*i,y-1)
   }
   hub(x+16*i,y+21,5,ink,3,slate,2,navy,1,copper)
  }
  r(x-24,y,49,21,ink);r(x-23,y+2,47,17,wine);r(x-22,y+2,45,12,red);
  r(x-25,y,51,4,ink);r(x-24,y,49,1,gold);r(x-25,y+16,51,2,copper);
  for(const v of [x-17,x+17]){
   r(v-4,y+5,9,10,ink);r(v-3,y+6,7,8,gold);r(v-3,y+6,7,4,sun);
   r(v-2,y+6,2,7,cream)
  }
  envelope(p,x-7,y+6,15,8);r(x-4,y+18,9,2,navy);glow(x,y+12,25,'#ff87265b');
  p.star(hook-7,16,round(1+1.5*cos(t/540)),white)
 }
 function junction(p){
  const {r,arch,fill,line,glow,oval,ramp}=p;
  valley(p,true);
  for(const d of [-1,1]){
   for(let x=28;x<X;x+=13)pine(p,x*d,66,22+round(abs(sin(x*.065))*39),ink,steel);
   fill(ink,d*19,65,d*64,47,d*86,56,d*143,39,d*X,37,d*X,90,d*126,81,d*117,100)
  }
  arch(0,39,27,31,ink);arch(0,39,25,30,steel);
  for(let j=0;j<17;j++)line(navy,round(24*cos(PI*j/16)),39-round(24*sin(PI*j/16)),round(19*cos(PI*j/16)),39-round(19*sin(PI*j/16)));
  arch(0,39,20,25,ink);arch(0,40,17,23,plum);arch(0,42,16,19,ink);
  arch(0,48,11,8,brick);arch(0,48,9,8,gold);
  glow(0,51,19,'#ffb240da');
  for(let j=0;j<4;j++)for(const d of [-1,1])r(d*(10+j*2),43-3*j,1+j,1+j,sun);
  ramp(54,50,navy,pool,'#2de2d8');
  for(let j=0;j<82;j++)r(j*41%278-142,64+j*23%39,3+j%7,1,j%2?'#c5fff777':'#157293');
  // An elevated three-way fan. Ties get wider near the camera.
  for(const bend of [-1,1,0]){
   for(let j=62;j>=0;j--){
    const w=round(3+23*j/62),u=round(bend*j*j*.019),y=52+j;
    r(u-w-2,y,2*w+5,1,ink);r(u-w,y,2*w+1,1,j%6<2?rust:plum);
    const d=round(w*.7);
    for(const sign of [-1,1]){
     r(u+sign*d,y,round(1+j/19),1,slate);r(u+sign*d,y,1,1,cream)
    }
   }
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*39,y=i===1?12:48,h=i===1?19:35;
   r(x-2,y,5,h,ink);r(x-1,y,1,h,slate);
   for(let j=0;j<3;j++)r(x+2,y+7+j*4,4,1,ink);
   oval(x,y,10,10,ink);oval(x,y,8,8,rust);oval(x,y,7,7,navy);
   fill(ink,x-11,y-3,x-8,y-10,x+8,y-10,x+11,y-3);
   r(x-7,y-10,15,1,gold)
  }
 }
 function railLights(p,t,d){
  const {r,hub,glow,star}=p;
  for(let i=0;i<3;i++){
   const on=d?.lamps?.[i]??(i!==1),x=(i-1)*39,y=i===1?12:48;
   hub(x,y,6,ink,5,on?teal:wine,4,on?mint:red,3,on?'#82ff83':'#ff5840');
   r(x-2,y-3,3,2,white);glow(x,y,19+round(2*sin(t/500)),on?'#54ff997f':'#fa2612b7')
  }
  star(0,49,3+round(2*cos(t/450)),white);
  for(let j=0;j<12;j++)r(-85+j*13+round(sin(t/430+j)*4),90+j*7%14,6,1,'#dafef9cd')
 }
 function radio(p){
  const {r,hub,line,fill,oval,glow}=p;
  valley(p,true);
  for(let x=-X;x<X;x+=32){
   r(x,0,6,62,ink);r(x+1,0,1,61,rust)
  }
  r(-X,22,2*X,4,ink);r(-X,24,2*X,1,copper);
  r(-X,48,X*2,8,ink);r(-X,49,X*2,2,copper);
  desk(p,56);
  // Enamel pulse indicator and brass contacts.
  r(-31,10,62,28,ink);r(-29,11,58,25,rust);
  r(-28,12,56,22,copper);r(-27,13,54,20,navy);r(-25,15,50,16,ink);
  for(let j=0;j<2;j++){
   const x=j?24:-25;
   r(x,37,3,12,ink);r(x,39,1,9,gold)
  }
  for(const x of [-65,64]){
   r(x-9,11,19,45,ink);r(x-8,13,16,42,plum);
   for(let i=0;i<10;i++){
    r(x-9,17+i*3,19,2,rust);r(x-4,17+i*3,6,1,gold)
   }
   hub(x,12,6,ink,4,copper,2,sun)
  }
  for(let y=0;y<2;y++){
   line(y?ink:rust,-65,47+y,-65,71+y,-57,82+y,-44,83+y,-34,79+y);
   line(y?ink:rust,63,35+y,52,44+y,52,67+y,46,72+y)
  }
  oval(-1,86,59,8,'#23113280');
  fill(ink,-37,63,37,63,48,78,48,87,-48,87,-48,78);
  fill(brick,-36,65,36,65,46,78,46,85,-46,85,-46,78);
  fill(copper,-36,65,36,65,46,78,-46,78);
  r(-45,78,91,1,sun);r(-44,80,89,3,rust);
  for(const x of [-39,38])hub(x,82,2,ink,1,gold);
  for(const x of [-25,1,27]){
   oval(x,71,8,4,ink);oval(x,70,6,3,rust);oval(x,69,6,2,sun);
   r(x-4,58,9,10,ink);r(x-3,58,7,10,copper);r(x-2,58,2,10,lemon);
   r(x-5,58,11,2,rust)
  }
  lamp(p,-45,3);glow(30,58,28,'#ffd15145')
 }
 function key(p,t,d){
  const {r,glow,oval,hub,line,fill}=p;
  const offset=round(2*cos(t/210));
  fill(ink,-31,51-offset,34,51+offset,34,58+offset,-31,58-offset);
  fill(copper,-30,53-offset,33,53+offset,33,56+offset,-30,56-offset);
  line(sun,-30,53-offset,32,53+offset);hub(1,55,6,ink,5,rust,4,sun,3,copper,1,cream);
  r(20,44+offset,13,8,ink);oval(26,44+offset,14,6,ink);oval(26,43+offset,11,4,steel);oval(26,42+offset,9,3,navy);
  r(22,40+offset,6,1,white);
  hub(-25,52-offset,4,ink,3,gold,1,cream);
  if(offset>0)glow(-25,55,8,'#ffef94c1');
  const pulses=d?.signal??[0,0,1],len=pulses.length;
  let x=-floor((pulses.reduce((n,i)=>n+(i?13:5),0)+max(0,len-1)*4)/2);
  r(-22,23,45,1,pool);
  for(const i of pulses){
   const w=i?13:5;
   r(x,20,w,7,teal);r(x,21,w,5,mint);r(x,22,w,2,ice);glow(x+floor(w/2),23,10,'#28ffcc97');
   x+=w+4
  }
  if(!len)r(-2,23,4,1,ice);
  for(const sign of [-1,1]){
   const lit=round(10+5*sin(t/330+sign));
   glow(64*sign,12,lit,'#ffd267b9');
   p.star(64*sign,11,round(lit/5),cream)
  }
 }
 function railGap(p){
  const {r,line,fill,oval,hub,glow}=p;
  valley(p,true);
  r(-X,0,2*X,H,'#19194d63');
  for(let i=0;i<18;i++){
   const x=i*31-X;
   oval(x,5,23,4+round(4*abs(sin(i))),navy);
   if(abs(x)>55)pine(p,x,77,round(51+13*cos(i)),ink,steel)
  }
  // Broken plate girder. Only a few buckled supports remain beneath the coach.
  for(const x of [-131,-75,-20,85,140]){
   fill(ink,x-8,70,x+7,70,x+14,104,x-14,104);
   line(steel,x-6,70,x-12,105);line(plum,x+5,72,x+11,105);
   for(let y=74;y<102;y+=8){r(x-10,y,21,3,ink);r(x-9,y,20,1,steel)}
  }
  for(const [a,b] of [[-X,17],[72,X]]){
   r(a,68,b-a,12,ink);r(a,68,b-a,1,slate);r(a,72,b-a,1,steel);
   for(let x=a;x<b-8;x+=10){
    r(x,70,3,1,copper);line(navy,x,79,x+4,73,x+9,79)
   }
  }
  fill(ink,13,68,28,73,34,86,19,79,15,88,1,79);
  line(slate,11,68,28,73,34,86);line(steel,13,73,20,78,18,83);
  fill(ink,73,68,59,76,54,94,67,79,78,84);
  line(steel,75,68,59,76,54,94);
  for(let x=0;x<30;x++)r(11+x,77+round(11*sin(x*.104)+x*.63),2,2,navy);
  // Locomotive in cold metal, with no fire in the cab.
  r(-54,44,41,19,ink);r(-52,46,36,11,steel);r(-51,48,37,7,navy);r(-54,57,40,3,rust);
  r(-53,59,63,3,ink);
  fill(ink,-58,68,-50,58,-47,58,-47,68);
  for(let i=0;i<3;i++)line(steel,-56+3*i,66,-51+2*i,61);
  fill(ink,-50,28,-37,28,-41,36,-41,46,-48,46,-48,36);
  r(-52,27,17,4,ink);r(-51,28,15,1,copper);r(-47,37,1,7,slate);
  for(const x of [-34,-23]){
   hub(x,42,5,ink,4,steel,3,navy);r(x-5,43,11,3,ink);r(x-3,46,2,13,ink);r(x-2,46,1,13,slate)
  }
  r(-16,34,19,28,ink);r(-14,36,15,21,wine);r(-14,36,15,11,navy);
  r(-18,31,23,5,ink);r(-17,32,21,1,copper);r(-17,33,21,1,rust);
  for(const x of [-12,-6]){
   r(x,37,5,9,ink);line(steel,x,42,x+3,38);line(steel,x+2,45,x+4,42)
  }
  r(-13,50,12,5,plum);r(-12,51,10,1,copper);
  for(const x of [-49,-38,-24,-10,12,19,41,48]){
   const a=x===-49||x>0?4:7;
   hub(x,67-a,a,ink,a-1,steel,a-2,navy,1,copper)
  }
  line(slate,-38,60,-11,60);line(copper,-38,61,-11,61);
  r(4,55,6,3,ink);
  // One warm window. A figure is reaching towards the glass.
  r(7,35,47,25,ink);r(8,36,45,22,wine);r(9,37,43,19,brick);
  r(5,55,52,6,ink);r(7,56,48,1,copper);
  r(4,30,53,6,ink);r(6,29,49,4,navy);r(7,29,47,1,slate);
  r(8,34,45,1,gold);r(9,54,43,1,rust);
  for(const x of [10,16,45]){
   r(x,37,6,16,ink);r(x+1,38,4,12,navy);
   line(steel,x+1,42,x+4,39);r(x+1,45,4,1,ink)
  }
  r(22,36,23,19,ink);r(23,37,21,16,fire);r(24,38,19,15,sun);
  oval(33,45,8,7,lemon);glow(32,45,24,'#ff950a98');
  oval(36,43,3,4,ink);oval(38,44,3,4,ink);
  fill(ink,32,43,35,42,40,44,42,53,32,53,34,48,34,45);
  line(ink,34,49,31,48,29,43);line(ink,34,50,30,48,29,44);
  r(28,42,2,3,ink);r(24,52,19,1,ink);
  r(25,38,2,13,'#fffc938a');r(27,40,6,1,white)
 }
 function storm(p,t,d){
  const {c,r,line,glow}=p;
  // Keep the distant flash slow. The yellow light is never obscured.
  const strike=(1+cos(t/940))*.5;
  c.globalAlpha=.18+.5*strike;
  line('#95bbff',-8,5,-3,13,-8,14,-4,21,-12,25,-15,31);
  line(white,-7,5,-2,13,-7,14,-3,21,-11,25,-14,31);
  line('#aedaff',-4,21,1,21,5,23);
  glow(-6,17,26,'#b4d6ffaf');c.globalAlpha=1;
  for(let i=0;i<46;i++){
   const u=i*39%298-147,y=(i*37+floor(t/27))%H;
   line('#a9ceff76',u,y,u-1,y+3)
  }
  glow(30,44,round(21+sin(t/430)*4),'#fff2844a');
  if(d?.page==='entry'){
   line(white,29,42,26,40,27,43,29,44,31,43,32,40,29,42)
  }
  smoke(p,t,-44,27,-1)
 }
 function spring(p){
  const {r,oval,line,fill,glow}=p;
  valley(p,true);
  for(let i=-X;i<X;i+=12)if(abs(i)>29)pine(p,i,74,round(46+16*sin(i*.14)),ink,steel);
  r(-X,60,2*X,44,ink);
  for(let i=0;i<4;i++){
   const x=[-69,-31,37,73][i],y=[34,45,43,29][i];
   r(x-1,y-4,3,29,ink);r(x-1,y+2,1,21,copper);
   lamp(p,x,y-16,i%3===0)
  }
  for(const [a,b,k] of [[65,24,navy],[59,22,teal],[55,20,mint],[53,19,'#12bab7'],[47,16,mint],[44,15,'#55ebd1'],[40,13,'#27c7bd']])oval(0,72,a,b,k);
  for(let i=0;i<28;i++){
   const a=i*PI/14,x=round(cos(a)*57),y=round(72+sin(a)*21);
   const w=8+round(3*cos(i)),h=5+round(2*sin(i*5));
   if(y>88&&x<0&&x>-27)continue;
   oval(x,y,w+1,h+1,ink);oval(x,y,w,h,navy);oval(x,y-2,w-1,h-1,steel);
   oval(x-1,y-3,w-3,h-2,y>72?teal:slate);
   line(y>72?mint:sun,x-4,y-h,x+2,y-h-2,x+6,y-h)
  }
  for(let i=0;i<10;i++)r(-19+i,89,1,15,[mint,teal,ice,teal,mint][i%5]);
  // Forged copper spout.
  pipe(p,-6,33,24,10);r(-8,31,18,9,ink);r(-6,32,15,6,copper);r(-5,33,14,1,sun);
  r(7,32,6,8,ink);r(7,33,5,6,rust);r(7,34,5,1,lemon);
  fill(mint,12,35,16,35,23,49,24,64,20,64,19,52,16,42,12,39);
  line(ice,13,36,15,36,20,44,23,56,23,63);
  oval(22,64,11,2,ice);glow(16,65,32,'#98fff877')
 }
 function mist(p,t){
  const {r,line}=p;
  for(let j=0;j<5;j++)for(let i=0;i<23;i++){
   const x=round(-28+14*j+2*sin(i*.33+j+t/600));
   r(x,72-i,3,1,i<12?'#feffff99':'#feffff55')
  }
  for(let i=0;i<15;i++)line('#f8ffffb3',-38+i*5,64+i*5%19,-36+i*5+round(2*sin(t/530+i)),64+i*5%19);
  for(let i=0;i<5;i++)r(22+round(7*sin(t/320+i)),64-((i*11+floor(t/89))%7),1,1,white)
 }
 function shine(p,t){
  const {star}=p;
  star(-22,26,round(2+2*cos(t/310)),white);
  star(31,61,round(1-2*sin(t/450)),cream);
  sparks(p,t,1,79,132)
 }
 const scenes={
  arrival:[arrival,(p,t)=>{smoke(p,t,24,40,-1);sparks(p,t,22,102,134)}],
  glider:[glider,(p,t,d)=>{
   const u=[-36,-10,13],v=[43,67,62];
   for(let i=0;i<3;i++)if(d?.checked&(1<<i))p.star(u[i],v[i],3+round(sin(t/360+i)),white);
   p.star(-3,21,round(2+2*cos(t/380)),white);sparks(p,t,-29,99,157)
  }],
  ticket:[ticket,shine],boiler:[boiler,stoke],mail:[mail,shine],keepsake:[keepsake,shine],
  switch:[junction,railLights],radio:[radio,key],crane:[crane,postVan],
  train:[railGap,storm],spring:[spring,mist],cache:[cache,shine]
 };
 return (c,x,y,w,h,t,kind,d)=>{
  if(d?.page==='keepsake')kind='keepsake';
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const [back,animate]=scenes[kind];
  if(!stills.has(kind)){
   const canvas=tileCanvas(2*X,H),g=canvas.getContext('2d');
   g.translate(X,0);back(pens(g));stills.set(kind,canvas)
  }
  const tick=floor(max(t||0,0)/70);
  const key=[kind,d?.page,d?.checked,d?.heat,d?.lamps?.join(''),d?.signal?.join('')??'-',d?.hook,d?.loaded,d?.moved].join('/');
  if(!surface)surface=tileCanvas(2*X,H);
  if(lastKey!==key||lastTick!==tick){
   const g=surface.getContext('2d');
   g.drawImage(stills.get(kind),0,0);
   g.save();g.translate(X,0);animate(pens(g),tick*70,d);g.restore();
   lastKey=key;lastTick=tick
  }
  const width=min(X*2,max(138,round(w*H/h)));
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(surface,X-floor(width/2),0,width,H,x,y,w,h);c.restore()
 }
})();
