'use strict';
// Flight 07 • Ironveil. Keep the puzzle machinery in the middle 140 pixels.
// The station and its mountains continue to the edges on landscape phones.
const drawIronCard=(()=>{
 const {sin,cos,PI,round,floor,min,max,sqrt,abs}=Math,tau=2*PI,X=258,H=108;
 const ink='#130f29',night='#261f42',plum='#502b50',violet='#544977',grey='#7885a9',
  steel='#b4c9dc',claret='#83283f',red='#e43a3e',scarlet='#ff5c42',rust='#9b4935',
  bronze='#cf6c33',gold='#ffac3c',sun='#ffd86c',ivory='#fff1aa',cream='#fff9db',
  pine='#103c5c',blue='#176584',teal='#1197a2',aqua='#34e0c8',ice='#aefff4',white='#ffffff';
 const plates=new Map();
 let frame,previous;
 function kit(c){
  const r=pencil(c);
  function path(k,...a){
   for(let i=2;i<a.length;i+=2){
    const x=a[i-2],y=a[i-1],u=a[i]-x,v=a[i+1]-y,n=max(abs(u),abs(v),1);
    for(let j=0;j<=n;j++)r(x+u*j/n,y+v*j/n,1,1,k)
   }
  }
  function poly(k,...a){
   const ys=a.filter((v,i)=>i%2),lo=max(0,min(...ys)),hi=min(H,max(...ys)),xs=[];
   for(let y=lo;y<hi;y++){
    xs.length=0;
    for(let i=0;i<a.length;i+=2){
     const j=(i+2)%a.length;
     if((y<a[i+1])!==(y<a[j+1]))xs.push(round(a[i]+(y-a[i+1])*(a[j]-a[i])/(a[j+1]-a[i+1])))
    }
    xs.sort((a,b)=>a-b);
    for(let i=1;i<xs.length;i+=2)r(xs[i-1],y,xs[i]-xs[i-1]+1,1,k)
   }
   path(k,...a,a[0],a[1])
  }
  function oval(x,y,w,h,k){
   for(let j=-h;j<=h;j++){
    const a=round(w*sqrt(1-j*j/(h+.1)**2));r(x-a,y+j,2*a+1,1,k)
   }
  }
  function disc(x,y,...a){for(let i=0;i<a.length;i+=2)oval(x,y,a[i],a[i],a[i+1])}
  function grad(y,h,...colors){
   const g=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));r(-X,y,X*2,h,g)
  }
  function glow(x,y,w,k){
   const g=c.createRadialGradient(x,y,0,x,y,w);
   g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');r(x-w,y-w,w*2,w*2,g)
  }
  function star(x,y,a=2,k=ivory){
   if(a<1)return;
   r(x-a,y,1+a*2,1,k);r(x,y-a,1,1+a*2,k);r(x,y,1,1,white)
  }
  function bevel(x,y,w,h,body,top=gold,edge=ink){
   r(x+2,y,w-4,h,edge);r(x,y+2,w,h-4,edge);
   r(x+2,y+1,w-4,h-2,body);r(x+1,y+2,w-2,h-4,body);
   r(x+2,y+1,w-4,1,top);r(x+1,y+2,1,h-5,top)
  }
  return {c,r,path,poly,oval,disc,grad,glow,star,bevel}
 }
 function mirror(p,x,y,dir,fn){
  p.c.save();p.c.translate(x,y);p.c.scale(dir,1);fn();p.c.restore()
 }
 // The two halves of the badge, cut like swept-back glider wings.
 function wings(p,x,y){
  const {poly,path,disc}=p;
  for(const dir of [-1,1])mirror(p,x,y,dir,()=>{
   for(let i=2;i>=0;i--){
    const a=22-i*4,b=-8+i*5;
    poly(ink,1,b+4,a,b-1,a-3,b+5,4,b+9);
    poly(bronze,2,b+5,a-1,b,a-4,b+4,3,b+8);
    poly(sun,3,b+5,a-1,b,a-4,b+2,3,b+7);
    path(cream,3,b+5,a-1,b)
   }
  });
  disc(x,y+2,6,ink,5,bronze,4,sun,3,blue,2,aqua);p.r(x-1,y,2,2,white)
 }
 function sign07(p,x,y,s,k){
  ['11101111','10100001','10100010','10100010','11100100'].forEach((row,j)=>{
   for(let i=0;i<row.length;i++)if(row[i]==='1')p.r(x+i*s,y+j*s,s,s,k)
  })
 }
 function lantern(p,x,y,k=gold){
  const {r,poly,glow}=p;
  r(x-1,0,2,y,ink);r(x,y-6,1,6,rust);
  poly(ink,x-7,y+4,x-2,y-1,x+2,y-1,x+7,y+4);
  r(x-4,y+4,9,11,ink);r(x-5,y+14,11,2,ink);r(x-5,y+3,11,1,bronze);
  r(x-3,y+5,7,8,k);r(x-2,y+5,4,7,ivory);r(x-1,y+6,2,5,white);
  glow(x,y+9,25,k+'99')
 }
 function steam(p,t,x,y,dx=1){
  for(let i=0;i<11;i++){
   const a=(i+t/236)%11,u=x+dx*round(sin(a)*1.7+a*a*.15),b=round(1+a*.41);
   p.c.globalAlpha=.52*(1-a/11);p.oval(u,y-round(a*2.9),b,b+1,cream)
  }
  p.c.globalAlpha=1
 }
 function dust(p,t,y=107,k='#ffdc84',speed=63){
  for(let i=0;i<46;i++){
   const a=(floor(t/speed)+i*39)%100,x=(i*103%414)-207+round(5*sin(a*.1+i));
   p.c.globalAlpha=.35+.55*abs(cos(a*.07));p.r(x,y-a,1,1+(i%4===0?1:0),k)
  }
  p.c.globalAlpha=1
 }
 function dusk(p,nightfall=false){
  const {r,grad,disc,glow,poly,path,oval}=p,rand=prng(514),n=a=>floor(rand()*a);
  const sx=nightfall?37:0;
  if(nightfall)grad(0,H,'#0f2145','#375591','#df6ca4','#ffc989');
  else grad(0,H,'#533879','#ce4859','#ff9a47','#ffd577','#fff5c6');
  for(let i=0;i<133;i++)r(n(X*2)-X,n(41),1,1,nightfall?'#fff8de':'#ffd299');
  glow(sx,39,65,nightfall?'#9ecfff95':'#ffad45ee');
  disc(sx,39,21,nightfall?'#dae8ff':'#ffcf56',20,nightfall?'#fffff5':'#fff2a1');
  for(let i=0;i<31;i++){
   const x=n(2*X)-X,y=9+n(44),w=10+n(26);
   for(let j=0;j<5;j++)oval(x+n(w),y,8+n(9),1+n(5),nightfall?'#5d598a85':'#ffe08980');
   r(x-4,y+3,w+14,1,nightfall?grey:'#ffe9ae');r(x+6,y+5,w-2,1,nightfall?grey:'#ffc469')
  }
  for(let i=0;i<3;i++){
   const a=nightfall?['#394476','#222d55',night]:['#ba515c','#8d3954','#522749'];
   for(let x=-X-40;x<X+50;x+=18+n(25)){
    const y=21+13*i+n(14)+max(0,29-floor(abs(x-sx)*.46));
    poly(a[i],x-50,108,x-23,y+24,x-17,y+21,x-10,y+8,x-8,y+9,x,y,x+7,y+4,x+10,y+12,x+19,y+17,x+26,y+34,x+58,108);
    const dir=x<sx?1:-1;
    poly(nightfall?'#91acdb50':'#ffcb7365',x,y,x+7*dir,y+6,x+13*dir,y+16,x+7*dir,y+13,x+4*dir,y+8,x+2*dir,y+9)
   }
  }
  // Viaduct and the windows of Ironveil, built in tiers up the valley.
  for(let x=-X;x<X;x+=19){
   r(x,70,19,4,plum);r(x,70,19,1,bronze);r(x,72,4,33,plum);
   poly(plum,x+4,73,x+9,73,x+4,82);poly(plum,x+19,73,x+13,73,x+19,82)
  }
  for(let x=-X;x<X;x+=12+n(15)){
   const y=75+n(16)-(abs(x)>50?12:0),w=19+n(8);
   if(n(3)&&abs(x)>36){
    const h=14+n(29);
    r(x+3,y-h,6,h,night);r(x+3,y-h,1,h,rust);
    for(let i=0;i<h;i+=7)r(x+2,y-h+i,8,2,plum);
    r(x+2,y-h,8,1,bronze);r(x+4,y-h-1,4,1,ivory);
    for(let i=1;i<7;i++)oval(x+5+i*2,y-h-i*3,i+2,i,nightfall?'#7888bc64':'#ffd09754')
   }
   poly(night,x,y+7,x+7,y,x+w-6,y,x+w,y+6,x+w,108,x,108);
   path(rust,x,y+7,x+7,y,x+w-6,y,x+w,y+6);
   for(let j=y+8;j<105;j+=6)for(let i=x+2;i<x+w-2;i+=4)r(i,j,2,3,[rust,night,gold,scarlet,sun][n(5)])
  }
 }
 function beam(p,x,y,h){
  const {r,path}=p;
  r(x-5,y,11,h,ink);r(x-4,y,1,h,grey);r(x+2,y,2,h,violet);
  for(let i=y;i<y+h-9;i+=11){
   path(violet,x-3,i,x+2,i+9);path(plum,x+2,i,x-3,i+9);
   r(x-6,i,13,2,night);r(x-6,i,13,1,bronze);r(x-3,i,1,1,sun)
  }
 }
 function station(p){
  dusk(p);
  const {r,disc,oval,glow,bevel,path,poly}=p;
  r(-X,90,2*X,18,ink);r(-X,91,2*X,2,rust);
  for(let i=-X;i<X+15;i+=18)path(plum,i,93,i+7,107);
  r(-X,95,2*X,1,bronze);r(-X,103,2*X,1,plum);
  for(const s of [-1,1]){
   beam(p,78*s,0,92);beam(p,148*s,0,92);
   path(ink,78*s,25,55*s,0,34*s,0,51*s,5,77*s,31);
   lantern(p,56*s,12);lantern(p,117*s,7)
  }
  r(-X,0,X*2,4,ink);r(-X,4,X*2,1,bronze);
  // Ornate enamel dial on a marble plinth.
  oval(0,99,41,4,'#0c0a207a');
  poly(ink,-26,52,26,52,26,84,35,95,35,99,-35,99,-35,95,-26,84);
  bevel(-25,59,51,31,pine,bronze);bevel(-31,90,63,5,claret,bronze);
  r(-33,95,67,2,rust);r(-33,95,67,1,gold);
  for(let x=-23;x<24;x+=4)r(x,68,1,22,teal);
  disc(0,43,39,ink,37,rust,36,gold,34,ivory,33,night,31,pine,29,teal,28,ink,27,gold,26,ivory,24,cream);
  for(let i=0;i<24;i++){
   const a=tau*i/24,u=round(sin(a)*32),v=43-round(cos(a)*32);
   disc(u,v,1,i%2?teal:gold);r(u,v,1,1,ivory)
  }
  for(let i=0;i<12;i++){
   const a=tau*i/12,u=round(sin(a)*23),v=43-round(cos(a)*23);
   if(i%3)disc(u,v,1,ink);
   else r(u-1,v-1,3,3,claret)
  }
  // Numerals leave an unbroken centre for the moving hands.
  for(const [x,y,rows] of [
   [-4,23,['0100111','1100001','0100111','0100100','1110111']],
   [17,41,['111','001','011','001','111']],
   [-1,58,['111','100','111','101','111']],
   [-19,41,['111','101','111','001','111']]
  ])rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]==='1')r(x+i,y+j,1,1,ink)});
  wings(p,0,81);glow(0,84,23,'#ffe1663d');
  bevel(39,69,23,23,rust,bronze);bevel(41,71,19,18,plum,bronze);
  sign07(p,43,74,2,ivory);r(41,85,18,1,gold)
 }
 function clock(p,t,d){
  const {r,path,disc,star}=p;
  const hour=d.hour??(d.page==='entry'?7:5),a=tau*hour/12;
  const x=round(13*sin(a)),y=43-round(13*cos(a));
  path(pine,0,48,0,29);path(blue,-1,45,-1,31);path(teal,1,46,1,31);
  for(let j=-1;j<=1;j++){
   path(claret,j,43,x+j,y);path(claret,0,43+j,x,y+j)
  }
  path(red,0,43,x,y);disc(x,y,2,claret,1,scarlet);disc(0,43,4,ink,3,gold,2,claret,1,sun);
  p.c.save();p.c.translate(-49,98);p.c.scale(1.65,1.65);drawActor(p.c,'sora',0,0,'right',0,t);p.c.restore();
  if(d.page==='entry'){
   p.bevel(-39,75,18,11,gold,cream);sign07(p,-33,78,1,claret);
   path(rust,-36,77,-36,83)
  }
  star(-20,74,round(1.7+1.6*cos(t/350)),white);
  star(22,15,round(1+2*sin(t/440)));
  dust(p,t)
 }
 function cavern(p,hot=false){
  const {r,poly,path,grad,glow}=p,rand=prng(728),n=w=>floor(rand()*w);
  grad(0,H,ink,hot?'#4b183b':pine,hot?'#d63b29':teal,hot?'#ff9143':'#75f6d7');
  for(let layer=0;layer<3;layer++){
   const body=[hot?claret:blue,hot?plum:pine,night][layer],shine=hot?rust:teal;
   for(let x=-X;x<X+35;x+=17+n(10)){
    const h=8+n(22)+layer*20-max(0,25-abs(x)*.21);
    poly(body,x-23,0,x+18,0,x+17,h+5,x+8,h+11,x+3,h+20,x-3,h+15,x-8,h+5,x-20,h+1);
    path(shine,x+5,h+15,x+8,h+11,x+15,h+6);
    if(n(3)===1)r(x+7,h+11,1,n(19),shine+'8e')
   }
  }
  for(let x=-X;x<X;x+=14+n(12)){
   const y=n(8)+85;
   poly(night,x-9,107,x,y+5,x+3,y,x+9,y+6,x+21,y+12,x+29,107);
   path(hot?gold:ice,x+1,y+4,x+3,y,x+7,y+5)
  }
  for(let i=0;i<206;i++){
   const x=n(X*2)-X,y=n(16)+92;
   r(x,y,1+n(7),1,hot?[red,scarlet,bronze,ivory][n(4)]:[blue,pine,ice,aqua][n(4)])
  }
  glow(0,93,104,hot?'#ff97413d':'#36fff470')
 }
 function mine(p,hot=false){
  cavern(p,hot);
  const {r,path}=p;
  for(const s of [-1,1]){
   for(const x of [65,117,200]){
    beam(p,x*s,0,99);
    lantern(p,(x+14)*s,8,hot?gold:aqua)
   }
   for(let j=0;j<2;j++){
    for(let x=0;x<108;x++)r(s*(x+65),8+j*7+round(13*sin(PI*x/108)),1,2,ink);
    path(ink,65*s,30,41*s,6,32*s,6,47*s,16,65*s,33)
   }
  }
  r(-X,0,X*2,7,ink);r(-X,1,X*2,2,violet);r(-X,6,X*2,1,bronze);
  for(let x=-X;x<X;x+=12)r(x,2,1,1,steel)
 }
 function counter(p,y){
  const {r,path}=p;
  r(-X,y,2*X,H-y,ink);r(-X,y+1,2*X,2,gold);
  for(let i=y+3;i<108;i+=8){
   r(-X,i,2*X,7,rust);r(-X,i+4,2*X,2,'#49224490');r(-X,i+1,2*X,1,bronze);
   for(let x=-X;x<X;x+=19)path(plum,x,i+6,x+10,i+6,x+12,i+4,x+17,i+4)
  }
 }
 function brass(p,x,y,w,h){
  p.bevel(x,y,w,h,rust,sun);p.r(x+3,y+2,w-6,h-4,bronze);
  p.r(x+4,y+2,w-8,1,ivory);p.r(x+3,y+h-4,w-6,1,claret)
 }
 function telegraph(p){
  mine(p);counter(p,73);
  const {bevel,r,disc,oval,poly,path,glow}=p;
  // Vacuum tubes on the old switchboard, with the received rhythm above.
  for(const dir of [-1,1])mirror(p,0,0,dir,()=>{
   poly(ink,19,0,23,0,23,13,49,28,50,39,48,40,45,31,19,16);
   path(bronze,22,0,22,13,47,27,49,30,49,38)
  });
  bevel(-51,22,103,53,night,bronze);brass(p,-28,5,56,16);bevel(-25,7,50,11,ink,claret);
  for(const i of [-1,1])disc(-8+i*6,13,2,ivory);
  r(5,11,12,4,ivory);glow(2,13,27,'#ff950744');
  for(let j=-1;j<=1;j++){
   const x=j*30;
   disc(x,38,13,ink,12,bronze,11,night,10,pine);r(x-13,38,27,27,ink);r(x-12,38,25,26,bronze);
   r(x-11,38,23,25,night);r(x-10,38,21,24,pine);
   r(x-9,37,1,18,teal);r(x+8,44,1,8,teal);
   path(ice,x-8,35,x-6,32,x-4,31);
   r(x-6,58,13,1,blue);r(x-4,59,2,5,steel);r(x+3,59,2,5,steel);
   brass(p,x-14,61,29,8)
  }
  bevel(-54,69,109,12,plum,grey);r(-51,72,103,2,steel);
  for(let i=0;i<2;i++){
   const x=i?34:-34;
   bevel(x-17,80,35,16,night,bronze);
   for(let j=-1;j<=1;j++)disc(x+j*10,88,4,ink,3,j?rust:teal,2,j?gold:ice)
  }
  oval(0,102,44,4,'#260f28b3');bevel(-34,95,68,9,plum,gold);
  oval(-17,92,11,4,ink);r(-27,85,21,9,ink);
  for(let i=0;i<4;i++)oval(-17,92-2*i,9,3,i===3?sun:bronze);
  poly(ink,-4,97,1,85,6,84,12,97);disc(4,89,5,ink,4,bronze,2,ivory);
  r(22,89,5,7,bronze);r(21,89,7,2,ivory)
 }
 function relay(p,t,d){
  const {r,path,disc,bevel,glow}=p;
  const seq=d.signal??(d.page==='entry'?[0,0,1]:[]);
  for(let i=0;i<3;i++){
   const x=(i-1)*30,amber=seq[i]===1;
   if(seq[i]===undefined){
    if(i===seq.length)r(x-6,52,13,2,cos(t/230)<-.3?grey:ice);
    continue
   }
   const tint=amber?gold:aqua;
   glow(x,45,22,tint+'dd');
   if(amber){bevel(x-9,41,19,8,cream,white,bronze);r(x-6,44,13,2,white)}
   else disc(x,45,6,teal,5,ice,3,white);
   r(x-7,65,15,1,tint)
  }
  const y=80+round(2*cos(t/308));
  for(let i=0;i<4;i++)path([ink,sun,bronze,ink][i],-17,84+i,3,82+i,25,y+i);
  bevel(18,y-4,15,8,claret,scarlet);
  glow(-40,33,13,'#42d5f451')
 }
 function shaft(p){
  mine(p);
  const {r,path,poly,disc,bevel,glow}=p;
  // Seven teeth on each rack. The long illuminated marks indicate level 3.
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   bevel(16,10,43,91,night,grey);bevel(18,22,39,77,ink,plum);
   r(21,24,1,72,blue);r(53,24,1,72,blue);
   for(let j=0;j<=6;j++){
    const y=88-j*9;
    r(18,y,6,1,steel);r(51,y,6,1,steel);
    r(25,y,25,1,j===3?aqua:night)
   }
   for(const x of [17,57]){
    const k=x===17?1:-1;
    poly(aqua,x,57,x+k*5,61,x,65);
    glow(x,61,12,'#58faf89b')
   }
   disc(37,15,11,ink,10,rust,9,sun,8,bronze,7,ink);
   for(let j=0;j<8;j++){
    const a=tau*j/8;
    path(gold,37,15,37+round(7*cos(a)),15+round(7*sin(a)))
   }
   disc(37,15,4,ink,3,gold,2,bronze);r(36,14,1,1,cream)
  });
  path(ink,-36,4,0,18,37,4);path(gold,-34,4,0,17,34,4);
  lantern(p,0,14);
  bevel(-9,53,19,16,pine,aqua);
  r(-3,57,7,2,ice);r(-1,60,5,2,ice);r(-3,64,7,2,ice);r(2,58,2,7,ice)
 }
 function winch(p,t,d){
  const {r,bevel,path,disc,glow}=p;
  const pair=d.page==='entry'?[3,3]:[d.left??0,d.right??6];
  for(let i=0;i<2;i++){
   const x=i?37:-37,n=pair[i],y=88-9*n,good=n===3;
   const light=good?ice:ivory,mid=good?aqua:gold,shadow=good?teal:rust;
   for(let j=24;j<y-7;j+=4){
    r(x-2,j,5,4,grey);r(x-1,j+1,3,2,night);r(x,j+2,1,3,steel)
   }
   disc(x,y-8,4,ink,3,shadow,2,mid,1,ink);bevel(x-13,y-7,27,15,shadow,mid);
   r(x-10,y-4,21,9,mid);r(x-10,y-4,21,2,light);
   for(const j of [-9,-6,6,9])path(ink,x+j-1,y+3,x+j+1,y-3);
   disc(x,y,5,ink,4,good?pine:claret);
   if(good)path(ice,x-2,y,x,y+2,x+3,y-2);
   else {
    const k=n>3?1:-1;path(ivory,x-2,y-k,x,y+k,x+2,y-k)
   }
   glow(x,y,19,mid+(sin(t/265)>0?'56':'26'))
  }
  if(d.page==='entry'){
   path(rust,-14,82,0,68,14,82);
   r(-16,83,33,5,ink);r(-12,85,25,1,bronze);
   for(const x of [-8,8]){
    disc(x,85,8,ink,7,bronze,6,gold,5,pine,4,teal);
    path(ice,x-3,84,x-1,82,x+1,82)
   }
  }
  dust(p,t,107,ice)
 }
 function carriage(p,y){
  const {bevel,r,path,disc,glow}=p;
  bevel(-46,y,92,26,claret,bronze);bevel(-48,y-1,96,6,night,grey);
  r(-43,y+5,86,17,red);r(-43,y+17,86,2,sun);
  for(let x=-39;x<40;x+=13){
   bevel(x-5,y+6,11,10,ink,rust);r(x-3,y+8,7,6,gold);
   path(ivory,x-3,y+13,x+2,y+8,x+3,y+8,x-2,y+13);
   r(x-2,y+7,5,1,sun);r(x-3,y+13,7,1,bronze)
  }
  r(-3,y+8,7,6,aqua);r(-1,y+9,3,3,plum);r(-2,y+12,5,2,pine);glow(0,y+12,15,'#57e8ff7a');
  for(const x of [-34,-27,27,34])disc(x,y+26,4,ink,3,violet,1,steel);
  r(-43,y+23,86,2,night);r(-41,y+22,82,1,bronze);
  bevel(-6,y+16,13,8,claret,gold);sign07(p,-4,y+18,1,ivory);
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   bevel(46,y+20,8,4,grey,steel);r(42,y+6,2,13,night);
   r(40,y+5,1,13,sun);disc(43,y+17,3,ink,2,gold,1,cream);
   glow(43,y+16,12,'#ffad3495')
  })
 }
 function brokenLine(p,y){
  const {r,path}=p;
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   r(54,y,X,10,ink);r(53,y,X,2,steel);r(56,y+4,X,1,rust);
   for(let i=0;i<24;i++){
    const x=57+i*10;
    path(steel,x,y+3,x+6,y+8);path(grey,x+5,y+8,x+11,y+3)
   }
   path(ink,53,y+2,50,y+10,52,y+14,50,y+16);path(gold,53,y+2,52,y+8,56,y+13)
  })
 }
 function forge(p){
  mine(p,true);brokenLine(p,73);
  const {r,path}=p;
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   r(45,0,3,40,ink);r(46,0,1,39,steel);
   path(steel,47,1,47,40,40,46)
  });
  p.bevel(-46,96,93,9,night,grey);
  for(let x=-42;x<42;x+=7){
   path(gold,x,98,x+4,102);path(gold,x+1,98,x+5,102)
  }
 }
 function cradle(p,t,d){
  const {r,disc,bevel,path,glow,c}=p;
  drawSteelarchon(c,0,94,t);
  carriage(p,42);
  // Fingers curl over the outer buffers, leaving the three sockets visible.
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   bevel(46,49,13,17,grey,steel);disc(53,56,4,ink,3,teal,2,ice);
   for(let i=0;i<3;i++){
    const y=51+i*5;
    bevel(41-i,y,9,5,grey,steel);r(42-i,y+1,3,2,white)
   }
  });
  for(let i=0;i<3;i++){
   const x=i*30-30,up=d.braces?.[i]??(d.page==='entry'),a=up?68:83;
   r(x-9,a,19,93-a,ink);r(x-6,a,13,93-a,grey);
   r(x-4,a,3,93-a,steel);
   bevel(x-12,a,25,7,up?teal:rust,up?ice:gold);
   bevel(x-10,88,21,11,plum,bronze);
   disc(x,91,7,ink,6,up?teal:claret,5,up?pine:rust);
   if(up)path(ice,x-3,91,x-1,93,x+3,89);
   else path(ivory,x-3,92,x,89,x+3,92);
   glow(x,91,16,up?'#4effc55e':'#ffb32838')
  }
  dust(p,t,105,ivory,48)
 }
 function guardian(p,t){
  const {c,glow,path,star}=p;
  c.save();c.translate(7,-13);c.scale(1.4,1.4);drawSteelarchon(c,0,93,t);c.restore();
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   path(ink,68,0,49,76,49,96);path(steel,69,0,50,76,50,96);
   path(ink,69,1,51,76,51,96);path(steel,70,1,52,76,52,96)
  });
  carriage(p,78);glow(-47,53,round(13+4*sin(t/250)),'#17e4ff85');
  star(21,15,round(1+2*cos(t/315)),ice);dust(p,t,108,sun,39)
 }
 function windowSeat(p){
  dusk(p);
  const {r,poly,path,bevel}=p;
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   for(let i=0;i<3;i++){
    const x=59+i*66;
    poly(ink,x-9,0,x+18,0,x+13,16,x+13,90,x-2,90,x-2,15,x-9,10);
    bevel(x-1,3,13,88,claret,scarlet);r(x+8,5,2,82,plum);
    path(cream,x-10,7,x-3,13,x-3,86)
   }
   poly('#fff4ae3b',28,0,33,0,-12,74,-15,72);
   poly('#fff4ae57',41,0,57,0,18,62,12,62);
   bevel(37,75,102,39,claret,gold);r(42,80,93,1,red);
   for(let x=47;x<128;x+=11)r(x,82,2,25,plum)
  });
  r(-X,0,X*2,5,ink);r(-X,5,X*2,1,gold);
  r(-38,86,76,22,plum);r(-42,88,84,5,ink);r(-43,87,86,2,gold)
 }
 function portrait(p,mum){
  const {r,path,disc,poly,oval,bevel}=p;
  const a=mum?'#30344d':'#301e41',b=mum?'#696392':'#704345',m=mum?'#cbc2ba':'#c96547',l=mum?'#fff1cc':'#ffad67';
  const jacket=mum?claret:pine,mid=mum?red:blue,light=mum?gold:aqua,skin=mum?'#e3a270':'#e79664';
  // Warm rim light from the carriage window.
  poly(ink,-25,86,-22,64,-18,55,-9,51,-7,35,7,33,9,51,14,54,21,78,21,88);
  poly(jacket,-24,86,-21,64,-17,56,-6,49,11,54,17,63,19,87);
  poly(mid,-21,70,-16,56,-6,51,10,54,15,64,13,76,6,71,-8,64,-13,69);
  poly(light,-20,63,-16,55,3,48,14,55,9,62,-3,57,-15,61);
  poly(a,-17,54,-13,47,3,45,11,52,0,56);
  poly(b,-7,37,7,36,7,50,3,53,-7,48);
  poly(ink,-18,26,-12,8,8,8,17,17,17,27,21,32,18,35,17,42,13,45,5,45,-8,41);
  poly(skin,-16,27,-9,9,7,9,16,17,16,28,20,32,17,33,16,42,12,44,5,44,-7,40);
  poly('#ffcb87',10,19,15,19,16,28,19,32,16,33,15,41,12,43,7,42,11,38,12,31);
  path('#fff5b4',15,22,16,28,19,32,17,32);
  oval(4,34,5,2,'#d46850');path(claret,10,37,13,39,16,38);
  path(ivory,13,42,15,41,16,40);
  // A layered swept bob with the same hue ramps as the walk sprites.
  poly(ink,-15,46,-20,43,-18,37,-24,34,-21,32,-25,24,-22,15,-23,10,-17,11,-16,6,-12,6,-7,2,5,1,15,6,18,11,20,18,12,15,7,21,6,18,-2,26,-6,26,-7,36,-10,43);
  poly(a,-15,44,-19,42,-16,36,-22,34,-19,31,-23,25,-21,14,-20,12,-16,13,-15,8,-11,8,-6,4,5,3,14,7,17,11,18,16,12,14,8,18,7,15,-3,24,-7,24,-8,34,-11,42);
  poly(b,-18,39,-16,30,-21,29,-22,20,-18,14,-16,14,-14,9,-10,9,-6,4,5,3,14,7,17,13,8,11,4,15,-5,17,-12,26,-12,36);
  poly(m,-21,22,-17,15,-11,13,-8,8,0,4,7,5,15,9,18,15,9,11,6,14,3,11,-11,17);
  poly(l,-9,10,-5,6,2,4,9,6,16,10,19,16,12,11,8,11,5,8,2,9,2,7);
  path(ivory,4,3,10,5,15,8,18,13);
  path(m,-9,19,-15,24,-16,29);path(b,-18,15,-8,11,-2,11,-7,13);
  oval(-6,31,4,5,claret);oval(-5,31,3,4,skin);r(-6,34,2,3,sun);
  path(a,5,22,9,20,13,21);
  if(!mum){
   path(ink,4,29,7,26,10,26,13,28);path(ink,5,29,7,27,10,27);r(3,28,3,1,ink);
   path(cream,8,32,9,33,9,35);r(9,36,1,1,ivory)
  }else{
   // Iona's leather flying goggles from the east winch.
   poly(ink,-22,27,-21,21,12,20,12,31,-4,31);
   path(bronze,-21,22,8,21);path(rust,-21,24,8,23);path(rust,-21,25,8,24);
   bevel(-13,20,7,9,plum,gold);r(-11,22,3,4,bronze);
   disc(9,26,10,ink,9,bronze,8,sun,7,pine,6,teal);
   poly(blue,4,29,10,20,14,23,8,32);path(aqua,5,29,7,27,11,27,13,29);
   path(ice,4,26,8,21,10,21);path(white,5,26,9,22);r(12,22,1,2,ice)
  }
 }
 function family(p){
  windowSeat(p);
  const {r,path,poly,disc}=p;
  mirror(p,-27,23,1,()=>portrait(p,false));mirror(p,26,14,-1,()=>portrait(p,true));
  // Sora catches the old goggle strap and Iona steadies her elbow.
  poly(ink,-38,102,-40,88,-34,82,-26,82,-16,92,0,74,12,61,16,60,17,52,23,47,31,49,29,56,26,60,22,61,21,68,3,94,-8,108,-32,108);
  poly(pine,-37,101,-39,88,-34,83,-26,83,-15,94,1,75,13,62,21,67,2,93,-9,108,-31,108);
  poly(blue,-38,89,-34,84,-26,83,-15,95,6,71,17,68,-12,102,-21,99,-31,92);
  path(aqua,-36,86,-32,83,-26,84,-15,95,1,76,9,70);
  poly('#e79664',14,61,17,61,18,53,23,48,29,49,27,55,23,56,22,60,19,64);
  path('#ffce8c',16,60,19,53,23,49,27,50);
  path('#ffce8c',21,55,24,52,28,53);
  poly(teal,8,65,13,60,22,66,19,72);path(ice,8,65,12,60,18,64);
  poly(ink,0,108,4,94,-4,89,-4,86,-1,84,4,85,9,87,13,93,29,90,40,97,37,108);
  poly(claret,2,108,7,94,14,94,29,91,39,98,36,108);
  poly(red,8,101,8,97,16,95,29,92,35,96,17,98);
  poly('#e3a270',4,94,-3,89,-2,85,4,86,9,88,12,92,8,94);
  path('#ffdc9b',-2,86,4,87,8,89,10,91);
  disc(13,96,3,ink,2,gold,1,sun);r(13,95,1,1,cream)
 }
 function home(p,t){
  p.star(24,28,round(1+2*cos(t/625)),white);
  p.glow(-1,23,round(24+4*sin(t/690)),'#ffcb553c');
  dust(p,t,107,cream,113)
 }
 function desk(p){
  const {r,grad,glow,bevel,oval}=p;
  grad(0,H,night,plum,rust);
  for(let x=-X;x<X;x+=73){
   bevel(x,0,70,48,plum,rust);bevel(x+4,3,62,42,night,claret);brass(p,x+24,18,21,8)
  }
  for(const x of [-115,-53,77,134])lantern(p,x,8);
  counter(p,39);
  glow(0,47,121,'#ffac4659');oval(0,90,67,11,'#130e28b8')
 }
 function caseTag(p){
  desk(p);
  const {r,bevel,path,disc,poly,glow}=p;
  bevel(-32,11,45,22,rust,gold);bevel(-26,16,33,13,night,ink);
  for(const x of [-33,6])brass(p,x,20,9,10);
  bevel(-60,25,106,64,plum,rust);bevel(-58,28,102,54,claret,gold);
  bevel(-56,31,98,18,rust,bronze);r(-56,48,98,1,ink);r(-55,50,98,1,gold);
  bevel(-56,52,98,28,rust,bronze);r(-55,74,96,5,'#803044');
  for(const x of [-42,12]){
   bevel(x,24,11,62,plum,bronze);r(x+2,28,6,53,claret);r(x+4,28,2,53,rust);
   for(let j=0;j<5;j++)r(x+5,30+4*j,1,1,ink);
   brass(p,x-2,51,15,12);bevel(x+1,53,9,8,night,gold);r(x+5,53,1,5,sun);
   for(let i=0;i<3;i++)r(x+5,66+i*5,1,1,cream)
  }
  for(const x of [-57,31])for(const y of [26,72]){
   brass(p,x,y,12,12);disc(x+5,y+5,2,rust,1,ivory)
  }
  // A first-aid cross and the brass punch hole used by the conductor.
  bevel(-21,52,23,23,teal,aqua);r(-12,56,5,15,cream);r(-17,61,15,5,cream);
  bevel(-20,36,21,10,night,gold);sign07(p,-14,39,1,sun);
  path(ink,14,26,16,10,25,6,41,8,49,19,47,35,39,43);
  path(cream,15,26,17,11,25,7,40,9,48,19,46,34,39,42);
  poly(ink,14,51,26,34,49,34,62,51,62,94,14,94);
  poly(bronze,15,51,27,35,48,35,61,51,61,93,15,93);
  poly(sun,16,51,29,36,47,36,60,51,60,90,16,90);
  poly(ivory,17,51,30,37,45,37,52,47,17,80);
  bevel(18,52,40,35,bronze,gold);bevel(19,53,38,33,claret,sun);
  r(23,79,30,1,gold);r(29,82,18,1,bronze);
  disc(38,44,6,bronze,5,cream,4,rust,3,plum);
  path(ink,43,37,40,43,39,45,37,45);path(cream,45,35,41,43,39,45);
  wings(p,38,64);glow(36,63,37,'#ffb32449')
 }
 function kettle(p){
  dusk(p,true);
  const {r,oval,path,poly,disc,bevel,glow}=p;
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   r(63,0,8,63,ink);r(64,0,2,63,bronze);
   r(70,0,100,55,plum);r(71,6,99,45,night);
   for(let j=0;j<2;j++){
    r(71,25+25*j,99,3,bronze);
    for(let i=0;i<6;i++){
     const x=75+15*i,y=11+25*j,h=i%2?11:15;
     bevel(x,y+14-h,12,h,i%2?pine:claret,bronze);
     r(x+1,y+12-h,9,3,gold);r(x+2,y+5,7,6,ivory);r(x+4,y+6,3,4,rust)
    }
   }
   lantern(p,55,8);
   r(52,0,X,3,ink);r(52,3,X,1,bronze)
  });
  counter(p,57);
  oval(-3,91,68,8,'#0c0a2677');
  // Copper pot on a fluted coal warmer.
  bevel(-32,70,57,22,ink,grey);
  r(-26,77,45,9,claret);
  for(let i=-22;i<19;i+=6){r(i,77,3,9,scarlet);r(i,80,3,5,sun);r(i,83,3,2,ivory)}
  bevel(-35,67,63,9,night,steel);glow(-1,85,24,'#ff70204f');
  oval(17,44,16,19,ink);oval(17,44,14,17,bronze);oval(17,44,12,15,gold);oval(17,44,10,13,night);
  poly(ink,-22,45,-30,41,-38,28,-49,28,-43,35,-35,53,-19,63);
  poly(bronze,-22,47,-31,42,-38,29,-47,29,-41,35,-34,52,-19,61);
  path(sun,-47,29,-38,29,-34,37,-32,40,-27,45);
  path(cream,-47,29,-40,29);
  oval(-4,51,25,19,ink);oval(-4,50,24,18,rust);oval(-4,48,23,15,bronze);oval(-4,46,21,11,gold);
  r(-28,51,49,3,claret);r(-27,54,47,1,sun);
  oval(-17,43,4,5,ivory);oval(-16,41,2,2,cream);oval(7,46,4,6,bronze);
  oval(-4,35,18,4,ink);oval(-4,33,17,4,bronze);oval(-4,32,14,2,ivory);
  disc(-4,27,5,ink,4,plum,3,rust,1,ivory);
  wings(p,-4,52);
  for(const x of [-49,42]){
   oval(x,89,18,5,night);oval(x,88,17,4,gold);oval(x,87,16,3,cream);
   oval(x+11,74,6,6,cream);oval(x+11,74,4,4,plum);
   oval(x,78,11,9,blue);r(x-11,68,23,10,blue);r(x-10,72,21,8,teal);r(x-8,72,3,9,aqua);
   oval(x,68,11,4,ivory);oval(x,68,10,3,rust);oval(x,69,8,2,bronze);r(x-6,68,6,1,sun)
  }
 }
 function tea(p,t){
  steam(p,t,-42,26,-1);steam(p,t,42,65);steam(p,t,-49,65,-1);
  p.glow(-4,81,round(21+4*sin(t/315)),'#ff381e75');
  p.star(3,31,round(1+cos(t/330)),white)
 }
 function cap(p,x,y,child){
  // Iona and her junior pilot wore matching aviator caps for the photograph.
  const {r,oval,disc}=p;
  drawActor(p.c,child?'sora':'iona',x,y,'down',0,0);
  oval(x,y-22,8,5,plum);oval(x,y-23,7,3,rust);
  r(x-7,y-22,15,2,bronze);
  for(const dir of [-1,1])disc(x+3*dir,y-22,3,ink,2,gold,1,aqua)
 }
 function album(p){
  desk(p);
  const {r,poly,oval,path,bevel,glow}=p;
  bevel(-65,13,130,78,claret,gold);bevel(-62,16,124,71,bronze,rust);
  for(const dir of [-1,1])mirror(p,0,0,dir,()=>{
   poly(gold,1,20,47,15,58,17,58,84,45,82,0,86);
   poly(cream,2,18,46,12,58,14,58,81,45,79,2,84);
   path(sun,3,18,46,12,57,14);
   r(1,19,2,64,'#a0554556');
   for(let i=0;i<6;i++)r(6,21+i*8,49,1,'#a9563432')
  });
  // The photograph is slipped into the binding by its two bottom corners.
  bevel(-53,22,47,48,plum,rust);r(-51,24,43,44,cream);r(-49,26,39,34,teal);
  oval(-34,32,6,5,ivory);r(-49,47,39,13,pine);r(-49,56,39,4,bronze);
  path(ice,-48,35,-36,35,-33,32,-30,35,-18,35);
  poly(violet,-49,48,-41,38,-31,49,-20,40,-10,48);
  bevel(-30,51,17,9,rust,gold);path(bronze,-28,52,-17,57);path(gold,-27,57,-17,52);
  cap(p,-39,57,false);p.c.save();p.c.translate(-22,51);p.c.scale(.76,.76);cap(p,0,0,true);p.c.restore();
  for(let i=0;i<3;i++)r(-47+i*11,63,8,1,rust);
  sign07(p,24,22,2,claret);
  // Red-tipped glider folded over the seam of the album.
  poly(claret,9,48,29,35,33,35,52,48,34,44,31,54,27,44);
  poly(gold,14,46,29,36,27,43);
  poly(gold,33,36,47,45,34,43);
  path(bronze,19,43,27,39,27,42);path(bronze,35,39,42,44);
  path(rust,9,48,31,54,52,48);
  path(ink,31,36,31,56);r(29,48,5,3,teal);r(30,48,1,2,ice);
  path(blue,30,52,26,54);path(blue,32,52,36,54);
  for(let i=0;i<3;i++)r(13,59+i*4,32-5*i,1,bronze);
  for(let y=23;y<83;y+=9)bevel(-4,y,9,5,plum,gold);
  oval(8,88,33,5,'#271238b5');
  for(const s of [-1,1])mirror(p,7,84,s,()=>{
   poly(ink,0,-3,32,-16,25,-5,13,2,4,6);
   poly(bronze,0,-2,30,-14,24,-5,10,2,4,5);
   poly(sun,0,-2,30,-14,25,-8,12,0,4,4);
   path(white,0,-2,30,-14)
  });
  wings(p,7,82);glow(8,84,32,'#ffcd5066')
 }
 function shine(p,t){
  const a=round(1.7+2*cos(t/384)),b=round(1.6-2*sin(t/352));
  p.star(-19,23,a);p.star(38,65,b,white);p.star(7,82,a,ice);
  dust(p,t,99,ivory,101)
 }
 const scenes={
  clock:[station,clock],relay:[telegraph,relay],winch:[shaft,winch],
  cradle:[forge,cradle],guardian:[forge,guardian],family:[family,home],
  cache:[caseTag,shine],spring:[kettle,tea],keepsake:[album,shine]
 };
 function make(back){
  const canvas=tileCanvas(2*X,H),ctx=canvas.getContext('2d');ctx.translate(X,0);back(kit(ctx));return canvas
 }
 return (ctx,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const [back,animate]=scenes[kind],tick=floor(max(t||0,0)/85);
  const key=[kind,tick,d.page,d.hour,d.signal?.join(''),d.left,d.right,d.braces?.join('')].join('/');
  if(!plates.has(kind))plates.set(kind,make(back));
  if(!frame)frame=tileCanvas(X*2,H);
  if(previous!==key){
   const c=frame.getContext('2d');
   c.drawImage(plates.get(kind),0,0);
   c.save();c.translate(X,0);c.imageSmoothingEnabled=false;
   animate(kit(c),tick*85,d);c.restore();previous=key
  }
  const width=min(X*2,max(140,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);
  ctx.restore()
 }
})();
