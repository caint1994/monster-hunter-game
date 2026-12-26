'use strict';
// The lights of Lantern Marsh. Keep interactive props in the central 140 px
// and reveal more of the river on wider screens. Coordinates start at centre.
const drawMarshCard=(()=>{
 const {sin,cos,PI,round,floor,min,max,sqrt,abs}=Math,tau=2*PI,X=258,H=108;
 const ink='#0a102c',night='#161e42',indigo='#2c3262',violet='#565392',lilac='#beaafb',
  plum='#6b375b',red='#c04465',rose='#ff7592',pink='#ffc0b9',rust='#a54c42',bronze='#d9793f',
  gold='#ffa836',sun='#ffda68',ivory='#fff6ab',cream='#fffcde',lime='#c6ff6b',leaf='#76d857',
  pine='#0a3145',jade='#096356',teal='#13a079',mint='#49eab5',sea='#166192',
  blue='#309bc4',aqua='#76fff9',ice='#b4f4ff',white='#ffffff';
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
 function seed(a){const f=prng(a*419+713);return n=>floor(f()*n)}
 function spark(p,x,y,k,r=9){
  p.glow(x,y,r,k+'90');p.r(x-1,y-1,3,3,k);p.r(x,y,1,1,white)
 }
 function motes(p,t,n=24,y=88){
  for(let i=0;i<n;i++){
   const x=(i*97+37)%310-155+round(5*cos(t/550+i*9)),v=y-(i*43)%67+round(4*sin(t/420+i));
   const a=sin(t/350+3.8*i);
   if(a>.6)spark(p,x,v,i%3?lime:sun);
   else if(a>-.4)p.r(x,v,1,1,i%3?lime:gold)
  }
 }
 function ripple(p,x,y,w,t,k=ice){
  for(let i=0;i<4;i++){
   const f=(t/1457+i/4)%1,a=round(w*f)+1,b=round(f*6);
   p.c.globalAlpha=.7*(1-f);
   p.r(x-a,y+b,a>>1,1,k);p.r(x+a,y+b+1,-a,1,k)
  }
  p.c.globalAlpha=1
 }
 function water(p,h,moon,n){
  const {r,grad,glow}=p;
  grad(h,H-h,'#387cb6','#24659a','#193f6c','#101832');
  glow(moon,h,51,'#faa5bd8b');
  for(let i=0;i<340;i++)r(n(2*X)-X,h+n(H-h),n(15)+1,1,[ice+'66',indigo+'58',mint+'45'][n(3)]);
  for(let j=0;j<H-h;j+=1+n(3)){
   const d=round(5+j*.28);
   r(moon+n(d)-d,h+j,d+1+n(d),1,[pink+'82',lilac+'86',cream+'8c'][n(3)])
  }
  for(let i=0;i<25;i++){
   const x=n(2*X)-X;
   for(let y=0;y<27;y+=3)r(x+n(7)-3,h+y,2+n(9),1,y>16?blue+'80':night+'50')
  }
 }
 // Stagger the hills and trees to leave a clear stretch of horizon in
 // front of the moon, even in the narrowest portrait crop.
 function bayou(p,h,moon,variant=0){
  const {r,grad,glow,disc,oval,path,poly}=p,n=seed(moon+h);
  const sky=[['#0d1952','#674b97','#f483a7','#ffd097'],['#06294a','#245a89','#4593af','#8eeecb'],
    ['#0a123b','#242271','#43418a','#c878ad'],['#291654','#76468a','#ed6670','#ffc359']][variant];
  grad(0,h,...sky);
  const my=round(h*.36),size=variant===1?9:13;
  glow(moon,my,size*4,variant===3?'#ff896899':'#b0ecff75');
  for(let i=0;i<146;i++){
   const x=n(X*2)-X,y=n(h-6);
   if(i%15)p.r(x,y,1,1,i%3?ice:lilac);else p.star(x,y,1,cream)
  }
  disc(moon,my,size,variant===3?sun:ice,size-1,variant===3?ivory:cream);
  if(variant===2)disc(moon-5,my-4,size-2,sky[1]);
  for(let i=0;i<46;i++){
   const x=n(2*X)-X,y=round(h*.32)+n(round(h*.4));
   r(x,y,12+n(32),1,cream+'42');
   for(let j=0;j<4;j++)oval(x+n(27),y-1,5+n(6),1+n(3),pink+'22')
  }
  for(let j=0;j<2;j++){
   const k=[variant===1?'#226181':'#644a87',variant===1?'#143f61':'#35346a'][j];
   for(let x=-X-39;x<X+35;x+=9+n(13)){
    const y=h-round(h*(.24-j*.106))-n(10)+max(0,9-round(abs(x-moon)/4));
    poly(k,x-29,h,x-12,y+6,x-4,y+3,x,y,x+8,y+1,x+22,y+9,x+35,h);
    for(let a=-9;a<10;a+=3)oval(x+a,y+2+n(3),4,2+n(4),k)
   }
  }
  const shore=variant===1?'#0e314c':'#202553';
  for(let x=-X;x<X;x+=6+n(9)){
   const y=h-3-n(9);
   oval(x,y+4,14,6,shore);
   if(n(2)&&abs(x-moon)>20){
    const a=8+n(19);
    r(x,y-a,2,a+5,shore);
    for(let j=0;j<5;j++){
     const i=x+n(17)-8,v=y-a-n(7);
     oval(i,v,5+n(5),5,shore);r(i,v,2,n(13),shore)
    }
   }
   if(n(3)===1)r(x+5,h-4,2,2,gold)
  }
  water(p,h,moon,n)
 }
 function flag(p,x,y,w,torn=false){
  const {r,oval,path,poly}=p,h=round(w*.3)+1;
  oval(x,y+3,w+2,h+1,ink+'b0');
  oval(x,y+2,w,h,ink);oval(x,y,w,h,jade);
  oval(x,y-1,w,h-1,teal);oval(x-2,y-2,w-2,h-2,mint);
  r(x-w+1,y,3,1,ice);r(x-3,y-h,w>12?9:5,1,lime);
  path(jade,x-w+5,y+1,x,y,x+3,y-h+1);
  path(teal,x,y,x-5,y-h+2);
  poly(ink,x,y,x+w,y-2,x+w+1,y+2);
  if(torn){
   poly(ink,x-3,y-h-2,x+3,y-h-1,x-3,y-1,x+2,y+1,x-4,y+h+4,x-8,y+h+2,x-4,y+2,x-7,y-1);
   path(rose,x-4,y-h+1,x-7,y-1,x-4,y+2,x-7,y+h+1)
  }
 }
 function lily(p,x,y){
  const {poly,r}=p;
  for(const i of [-1,1,0]){
   poly(plum,x,y+1,x+i*9,y-6,x+i*2-2,y-4,x-1,y-11,x+i*3+2,y);
   poly(rose,x,y,x+i*8,y-5,x+i*3,y-4,x,y-10,x+2,y);
   r(x+i*5,y-5,2,2,pink)
  }
  r(x-3,y-3,7,3,gold);r(x-1,y-4,3,2,ivory)
 }
 function rushes(p,x,y,h,s=1){
  const {poly,path,r}=p;
  for(let j=-2;j<=2;j++){
   const u=x+s*j*3,v=y-h+abs(j)*6;
   poly(ink,x-5,y,u-2,v+9,u+j*3,v,u+3,v+9,x+6,y);
   poly(j%2?jade:pine,x,y,u,v+6,u+j*3,v,u+2,v+11);
   path(j%2?teal:sea,u+j*3,v,u+2,v+11,x+1,y-8)
  }
  path(ink,x,y,x+s*6,y-h-4);path(leaf,x-1,y-8,x+s*6-1,y-h-4);
  r(x+s*6-2,y-h-12,5,14,ink);r(x+s*6-1,y-h-10,3,11,rust);r(x+s*6,y-h-10,1,8,sun);
  r(x+s*6-1,y-h-13,2,2,gold)
 }
 function fringe(p,gap,variant=1){
  const n=seed(gap);
  for(const s of [-1,1]){
   if(variant)for(let x=gap+8;x<X+22;x+=10+n(11)){
    p.oval(s*x,-3,18,5+n(10),ink);
    for(let j=0;j<7;j++){
     const y=n(27),a=(x+n(13)-7)*s;
     p.r(a,1,1,y,pine);p.r(a-1,y,2,3,j%3?jade:teal)
    }
   }
   for(let x=gap+10;x<X;x+=18+n(23)){
    const y=88+n(13);
    flag(p,s*x,y,9+n(9));
    if(n(2))lily(p,s*x+3,y-1)
   }
   for(let x=gap+6;x<X;x+=5+n(12))rushes(p,s*x,112,13+n(variant?49:26),s)
  }
 }
 function arrivalPlate(p){
  bayou(p,62,-30);
  const {r,poly}=p;
  for(let x=-X;x<X;x+=33){
   r(x,64,6,16,night);r(x+2,65,2,14,violet);
   poly(ink,x,72,x+11,62,x+16,62,x+6,72);
   r(x-2,78,11,2,ink);r(x-5,80,18,1,blue)
  }
  r(-X,61,2*X,5,ink);r(-X,62,2*X,1,rust);r(-X,65,2*X,1,indigo);
  for(let x=-X;x<X;x+=8)r(x,61,6,1,gold);
  fringe(p,58,0)
 }
 function arrivalLive(p,t){
  const {r,glow,disc,oval,poly,path}=p;
  // Coach windows are warm against the blue light on the viaduct.
  const x=46;
  for(let a=x-59;a>-X-48;a-=45){
   r(a-1,54,46,3,ink);r(a,40,42,17,ink);r(a+2,41,38,14,red);
   r(a+3,42,36,9,night);r(a+1,51,40,1,sun);r(a+5,53,31,1,rust);
   r(a,39,42,2,ink);r(a+2,38,38,1,lilac);
   for(let j=0;j<5;j++){
    r(a+j*7+4,43,5,6,gold);r(a+j*7+4,43,5,4,ivory);
    r(a+j*7+4,77+j%2*6,4,1,gold)
   }
   for(const q of [7,33])disc(a+q,57,3,ink,1,violet)
  }
  r(x-27,43,26,15,ink);r(x-33,32,15,25,ink);r(x-35,31,19,3,indigo);
  r(x-34,31,17,1,gold);r(x-30,35,8,8,bronze);r(x-29,36,5,6,ivory);
  r(x-17,44,15,2,red);r(x-17,46,15,1,sun);r(x-32,50,31,3,rust);
  poly(ink,x-10,44,x-13,36,x-5,36,x-7,44);r(x-13,35,9,2,rust);
  for(const a of [7,15,26])disc(x-a,56,5,ink,4,rust,2,gold,1,night);
  for(const a of [7,15,26]){
   r(x-a-1,54,1,4,indigo);r(x-a-2,56,5,1,indigo);r(x-a,56,1,1,cream)
  }
  r(x-26,55,19,1,ice);r(x-3,44,4,6,ivory);glow(x,46,21,'#ffda6091');
  poly('#fff4ad40',x+1,46,x+48,38,x+48,59);
  for(let i=0;i<16;i++){
   const v=(t/89+i)%16,b=1+floor(v*.3);
   oval(x-9-round(v*3.6),32-round(v*.76+3*sin(v*.49)),b+2,b,'#ffe1e8a0')
  }
  for(const s of [-1,1]){
   rushes(p,s*61,113,28,s);
   for(const i of [0,1]){
    const u=s*(23+i*22),a=round(2*sin(t/420+i));
    r(u-3,86+i*6,6,2,sun);r(u-2+a,89+i*6,6,1,ivory);
    glow(u,87+i*6,11,'#f8b744b8')
   }
  }
  motes(p,t)
 }
 function lampPlate(p){
  bayou(p,65,40,1);fringe(p,44);
  const {r,disc,oval,poly,path,bevel}=p;
  bevel(-7,78,15,36,night,violet);
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   poly(ink,8,100,29,76,33,76,29,86,6,108);
   path(blue,7,100,29,77,32,77);
   r(7,103,11,2,bronze);r(17,98,4,7,ink);r(18,99,1,4,sun);
   path(ink,24,24,24,63,21,73);r(22,32,2,39,ink);
   path(gold,22,36,22,65,21,71);
   path(violet,24,35,29,39,29,54,24,61);
   poly(ink,28,50,32,54,29,64,26,54);
   poly(rose,29,52,31,54,29,61,27,54)
  });
  disc(0,11,7,ink,6,bronze,5,ivory,4,indigo);
  oval(0,51,22,28,ink);oval(0,51,20,26,violet);oval(0,51,19,25,pine);
  oval(0,53,15,23,night);r(-17,44,2,18,teal);r(15,42,2,15,teal);
  path(ice,-18,45,-16,40,-12,36);r(-16,49,1,5,white);r(13,60,1,4,aqua);
  poly(ink,-28,34,-25,27,-8,17,-5,13,5,13,8,17,25,27,28,34);
  poly(rust,-25,31,-20,26,-4,17,4,17,21,27,25,31);
  poly(bronze,-24,30,-9,20,3,17,-7,29);
  path(sun,-23,28,-7,18,6,18);
  for(const a of [-7,0,7])r(a-1,24,3,3,ink);
  bevel(-29,29,59,6,plum,gold);bevel(-9,13,19,6,rust,sun);
  bevel(-11,62,23,9,rust,sun);r(-5,61,11,3,gold);r(-2,54,5,8,ink);r(-1,55,2,6,bronze);
  bevel(-23,69,47,12,plum,sun);bevel(-25,80,51,5,rust,gold);
  for(const x of [-17,-10,10,17])r(x,72,2,6,ink);
  disc(0,75,6,ink,5,gold,4,night,2,teal)
 }
 function lampLive(p,t,d){
  motes(p,t);
  const checked=d.checked??7;
  if(checked&4){
   const x=-10+round(2*sin(t/369)),y=56+round(3*cos(t/383));
   p.oval(x,y,2,4,gold);p.r(x,y-3,1,7,ivory);p.glow(x,y,9,'#ffe480b5')
  }
  for(let j=0;j<6;j++)p.r(round(sin(t/310+j)*9)-6,91+j*3,15-j,1,j%2?sun:ivory);
  for(const [i,y] of [23,50,75].entries()){
   const on=checked&(1<<i);
   p.disc(0,y,4,ink,3,on?mint:violet,1,on?white:lilac);
   if(on){p.glow(0,y,16,'#52ffd991');p.star(0,y,2,aqua)}
  }
 }
 function reedPlate(p){
  bayou(p,72,-40,2);fringe(p,49);
  for(const x of [-55,-39,-6,29,51])rushes(p,x,108,26,1)
 }
 function reedLive(p,t,d){
  const {poly,path,r,oval,glow}=p;
  motes(p,t);
  for(let j=0;j<3;j++){
   const x=(j-1)*32,y=[33,12,45][j],on=(d.last??1)===j,k=on?mint:blue,h=on?ivory:aqua;
   poly(ink,x-9,y+4,x+3,y-2,x+9,y+1,x+9,84,x-9,89);
   poly(sea,x-8,y+5,x+7,y+3,x+7,86,x-8,87);
   poly(k,x-7,y+9,x-3,y+8,x+1,81,x-7,87);
   poly(k,x+3,y+8,x+6,y+5,x+5,71,x-2,85);
   poly(h,x-8,y+6,x+3,y,x+8,y+1,x+3,y+5,x-5,y+9);
   poly(pine,x-5,y+6,x+3,y+2,x+5,y+2,x+2,y+4);
   path(ice,x-7,y+10,x-7,79);path(mint,x+7,y+9,x+7,85);
   for(let a=y+16;a<=71;a+=9)p.disc(x+2,a,2,indigo,1,on?white:ink);
   if(j===1){
    p.star(x+5,y+4,3,ivory);
    path(ink,x-7,41,x-2,45,x-4,49,x+5,55,x+7,54);path(white,x-7,40,x-2,44,x-4,48,x+5,54);
   }
   if(on){
    glow(x,y+32,39,'#a5ffbcaa');glow(x,y+2,20,'#fbf993ba');
    p.star(x+6,y+1,3);p.star(x-6,y+21,2);
    for(let a=0;a<3;a++){
     const v=(floor(t/67)+a*8)%23;
     r(x+round(4*sin(v*.45+a)),y-v,2,2,ivory)
    }
   }
   oval(x,88,13,4,pine);oval(x,87,12,2,jade);
   ripple(p,x,87,15,t+157*j)
  }
  flag(p,-22,99,16);lily(p,-25,98);flag(p,21,102,18)
 }
 function liliesPlate(p){
  bayou(p,32,22,1);
  for(let x=-X;x<X;x+=47){
   p.oval(x,44,14,2,teal);p.oval(x+12,42,9,2,jade);
   if(x%2)lily(p,x+5,43)
  }
  fringe(p,64,0);
  for(const s of [-1,1]){flag(p,s*50,99,16);lily(p,s*51,98)}
 }
 function frog(p,x,y,blink){
  const {oval,r,disc,path}=p;
  oval(x,y,10,2,pine);oval(x,y-6,8,7,ink);oval(x,y-6,7,6,leaf);oval(x,y-4,5,4,ivory);
  for(const s of [-1,1]){
   oval(x+s*7,y-2,4,3,ink);oval(x+s*7,y-2,3,2,teal);
   r(x+s*6-2,y,5,1,lime);
   disc(x+s*5,y-11,5,ink,4,leaf,3,ivory);
   if(blink)r(x+s*5-2,y-11,5,1,ink);else{disc(x+s*5+1,y-11,2,ink);r(x+s*5+1,y-12,1,1,white)}
   r(x+s*6-1,y-6,3,1,rose)
  }
  path(ink,x-3,y-6,x-2,y-5,x+2,y-5,x+3,y-6)
 }
 function liliesLive(p,t,d){
  for(let j=0;j<5;j++){
   const x=(j-2)*27,y=68+round(4*cos(j*2.5)+sin(t/360+j));
   ripple(p,x,y+6,14,t+j*625);
   flag(p,x,y,12,j===2);
   if((d.pad??4)===j)frog(p,x,y-2,t%2570>2330)
  }
  motes(p,t,19)
 }
 function sluicePlate(p){
  bayou(p,72,37,3);
  const {bevel,r,path,disc}=p;
  for(let x=-X;x<X;x+=14){
   bevel(x,46,14,65,plum,rust);r(x+3,48,1,52,bronze);
   r(x+6,54,3,36,night);r(x+2,81,9,2,rust)
  }
  for(const a of [44,69,96])bevel(-X,a,2*X,8,indigo,lilac);
  bevel(-46,13,93,16,night,bronze);
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   bevel(33,8,18,102,night,bronze);bevel(31,12,22,6,rust,gold);
   for(let i=24;i<=90;i+=10)disc(42,i,3,ink,2,bronze,1,sun)
  });
  for(let i=-29;i<31;i+=9)bevel(i,28,9,80,indigo,violet);
  disc(0,19,15,ink,13,rust,11,gold,9,plum,6,ink,4,bronze,2,sun);
  for(let i=0;i<8;i++){
   const a=tau*i/8;path(gold,round(sin(a)*4),19+round(cos(a)*4),round(sin(a)*11),19+round(cos(a)*11))
  }
  fringe(p,59,0)
 }
 function sluiceLive(p,t,d){
  const {r,path,bevel}=p,v=d.level??2,y=90-v*9;
  r(-32,y,65,H-y,'#1360a7ec');r(-32,y,65,3,mint);r(-32,y,65,1,white);
  for(let i=0;i<24;i++){
   const x=(i*23+floor(t/121))%54-27;
   r(x-4,y+2+(i*7)%(H-y-1),8,1,i%3?aqua+'66':ice)
  }
  bevel(-9,30,19,68,pine,blue);
  for(let i=0;i<=6;i++){
   const b=90-i*9;
   r(-5,b-1,11,3,i===v?mint:i===2?sun:sea);
   if(i===v)r(-4,b,9,1,white)
  }
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   path(ink,14,72,28,66,28,78,14,72);p.poly(sun,16,72,27,67,27,77);r(24,69,3,6,ivory);
  });
  if(v===2)p.glow(0,y,28,'#96ffacab');
  motes(p,t,13,64)
 }
 function nurseryPlate(p){
  bayou(p,56,16,1);fringe(p,60);
  const {r,bevel,path}=p;
  r(-X,82,2*X,26,ink);
  for(let j=0;j<3;j++)bevel(-X,82+j*9,2*X,9,plum,bronze);
  for(let i=-X;i<X;i+=21)for(let j=0;j<3;j++)r(i+j*5,85+j*9,11,1,rust);
  for(const s of [-1,1])rushes(p,65*s,101,34,s)
 }
 function bug(p,x,y,open){
  p.glow(x,y,23,'#ccff5bba');
  for(const s of [-1,1])p.oval(x+4*s,y-(open?4:2),3,open?4:2,'#b0fcffdc');
  p.disc(x,y-3,3,ink,1,teal);p.disc(x,y+1,4,jade,3,lime,2,ivory);p.r(x,y+1,1,1,white)
 }
 function nurseryLive(p,t,d){
  const {r,oval,bevel,path}=p;
  for(let i=0;i<3;i++){
   const x=(i-1)*40,y=i===1?39:45,free=d.opened?.[i]??true;
   oval(x,90,18,3,ink+'99');
   bevel(x-14,y+3,29,86-y,pine,ice);
   bevel(x-10,y-5,21,10,pine,ice);
   bevel(x-12,y+4,25,82-y,sea,blue);
   oval(x,82,11,4,teal);r(x-11,y+9,23,78-y,teal+'74');
   path(white,x-13,77,x-13,y+8,x-10,y+5);
   r(x-10,y+14,2,10,ice);r(x+11,y+9,1,18,mint);
   r(x-9,y,19,2,ice);
   if(free){
    p.oval(x,y-4,11,3,aqua);p.oval(x,y-4,9,2,pine);
    bevel(x-13,84,27,7,rust,gold)
   }else bevel(x-13,y-9,27,8,rust,gold);
   const u=x+round(5*sin(t/610+i)),v=(free?y-23:67)+round(4*cos(t/429+i));
   bug(p,u,v,cos(t/68+i)>0);
   if(free)for(let j=0;j<8;j++)r(x+round(sin(j+i)*3),y+6-j*3,1,1,ivory)
  }
  motes(p,t,11)
 }
 function mirrorPlate(p){
  bayou(p,65,-41,2);
  fringe(p,57,0);
  const {r,poly,path,disc}=p;
  for(const s of [-1,1]){
   r(51+s*5,47,3,29,rust);r(52+s*5,47,1,29,sun)
  }
  poly(ink,38,47,52,34,66,47);poly(gold,42,45,52,37,62,45);r(42,73,20,3,gold);
  disc(52,54,10,ink,8,bronze,7,sun,6,plum,4,ink,1,ivory);
  p.glow(52,54,16,'#ffa93668');
  disc(0,54,34,ink,32,gold,30,rust,28,night,22,ink,21,blue,20,ice,18,sea);
  for(let j=0;j<32;j++){
   const u=round(sin(j*tau/32)*26),v=54+round(cos(j*tau/32)*26);
   if(j%4===0)disc(u,v,2,bronze,1,ivory);else r(u,v,1,1,sun)
  }
  poly(aqua,-15,49,-4,38,12,45,-10,65);
  poly(teal,-14,48,-5,41,10,45,-6,53);
  path(white,-7,55,5,44);path(ice,-6,58,6,46)
 }
 function mirrorLive(p,t,d){
  const {path,glow,star,disc}=p;
  const dir=d.dir??1,k=dir===1?mint:ice;
  const [u,v]=[[0,-1],[1,0],[0,1],[-1,0]][dir];
  for(let j=-4;j<=4;j++){
   path(abs(j)<1?white:abs(j)<2?k:k+'52',u*2+v*j,54+v*2+u*j,u*52+v*j,54+v*52+u*j);
  }
  disc(0,54,7,night,6,gold,5,ice,3,white);
  const z=9+floor(t/40)%37;
  star(u*z,54+v*z,4,ivory);glow(52*u,54+52*v,26,k+'be');
  star(52,54,3,dir===1?aqua:sun);ripple(p,1,89,26,t);motes(p,t,15)
 }
 function chimesPlate(p){
  bayou(p,77,3,2);fringe(p,56);
  const {oval,r}=p;
  oval(0,112,64,24,ink);oval(0,98,44,13,pine);
  for(const s of [-1,1])for(let j=0;j<4;j++)rushes(p,s*(6+j*15),115,9+(j*7)%11,s)
 }
 function chimesLive(p,t,d){
  const {poly,oval,r,path,glow}=p;
  motes(p,t);
  for(let i=0;i<2;i++){
   const x=i?29:-29,on=(d.last??1)===i,w=i?23:32;
   const y=(i?36:57)+(on?round(1.5*sin(t/138)):0),k=i?mint:rose,h=i?ice:pink;
   poly(ink,x-14,94,x-6,y,x+6,y,x+15,94);
   poly(i?sea:plum,x-11,92,x-5,y,x+5,y,x+12,92);
   poly(i?teal:red,x-8,92,x-3,y,x+4,y,x,89);
   path(h,x-5,y,x-9,91);
   for(let a=0;a<9;a++)r(x-4+(a*9)%12,76+(a*7)%14,2,2,indigo);
   oval(x,y,w,10,ink);oval(x,y,w-1,9,violet);
   oval(x,y-5,w-2,16,ink);oval(x,y-5,w-3,15,k);
   oval(x,y-12,w-11,8,h);
   poly(k,x-w,y-1,x-w+5,y-13,x+w-6,y-13,x+w,y-1);
   for(let j=-2;j<=2;j++){
    const z=x+round(j*w*.31),a=y-14+2*j*j;
    oval(z,a,3,2,h);r(z-1,a-1,3,2,white)
   }
   oval(x,y+1,w-3,5,plum);
   for(let j=-14;j<=14;j+=2)path(i?mint:pink,x,y-3,x+round(j*w/17),y+round(6*cos(j/11)));
   path(h,x-w+2,y-1,x-5,y-4,x+w-2,y-1);
   if(on){
    glow(x,y,45,k+'af');
    const a=max(11,y-23-(floor(t/139)%6));
    for(let j=0;j<2;j++){oval(x-8+j*12,a-j*2,3,2,ivory);r(x-6+j*12,a-j*2-8,2,8,ivory)}
    path(cream,x-6,a-8,x+7,a-10);p.star(x+16,y-19,3,white)
   }
  }
 }
 function beaconPlate(p){
  bayou(p,62,-24,2);
  const {r,poly,path,bevel}=p;
  poly(ink,-68,H,-8,61,8,61,68,H);
  for(let j=0;j<11;j++){
   const y=63+round(j*j*.4),w=y-55;
   r(-w,y,w*2,1,j%2?bronze:violet)
  }
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const x=s*(10+i*8),y=57+i*7;
   bevel(x-2,y,5,10+i*2,night,violet);
   if(i<5)path(rust,x,y+4,x+s*4,y+11,x+s*8,y+10)
  }
  fringe(p,53)
 }
 function beaconLive(p,t,d){
  const {bevel,disc,glow,poly,r,path}=p;
  const cool=d.glow==='blue',k=cool?aqua:sun;
  const lamps=d.lights??[true,true,true];
  motes(p,t);
  for(let i=0;i<3;i++){
   const x=(i-1)*39,y=i===1?29:44,on=lamps[i];
   bevel(x-3,y,7,49,night,bronze);
   disc(x,y-17,5,ink,4,bronze,3,night);
   poly(ink,x-15,y-5,x-4,y-16,x+4,y-16,x+15,y-5);
   path(gold,x-13,y-5,x-3,y-15,x+3,y-15,x+13,y-5);
   bevel(x-12,y-5,25,29,night,bronze);bevel(x-9,y-3,19,22,on?(cool?sea:bronze):indigo,on?k:violet);
   r(x-13,y+20,27,3,rust);r(x-14,y+21,29,1,gold);
   if(on){
    glow(x,y+8,33,k+'cf');
    poly(k,x-7,y+8,x,y-3,x+7,y+8,x,y+18);disc(x,y+9,4,white);
    p.star(x,y+7,5,cream)
   }else{
    r(x-3,y+16,7,2,ink);r(x,y+10,1,6,ink)
   }
   if(i!==1){
    const z=x+(i?9:-9);
    for(let j=0;j<8;j++)r(z-6+round(sin(t/481+j)*4),y+46+j*2,9,1,on?k+'b0':blue)
   }
  }
  if(lamps.every(Boolean))for(let j=0;j<7;j++){
   const y=64+(floor(t/92)+j*7)%43;
   p.star(round(4*sin(y/9)),y,1+(j%2),k)
  }
 }
 function springPlate(p){
  bayou(p,50,41,3);fringe(p,65,0)
 }
 function springLive(p,t){
  const {r,poly,oval,path,glow,bevel,disc}=p;
  mirror(p,0,round(2*sin(t/620)),1,()=>{
   poly(ink,-67,66,54,66,66,58,61,74,39,88,-42,88,-58,79);
   poly(rust,-61,69,56,69,62,65,56,75,36,85,-40,85);
   path(sun,-59,71,54,71,60,67);path(plum,-49,77,48,77,57,74);
   for(let i=-4;i<=5;i++)r(i*9,73,2,2,ivory);
   for(const x of [-38,10])bevel(x,31,6,36,plum,gold);
   poly(ink,-54,34,-34,15,2,15,24,34);
   poly(red,-51,33,-33,17,2,17,21,33);
   for(let x=-30;x<=1;x+=10)poly(rose,x,17,x+4,17,x*2+17,32,x*2+6,32);
   bevel(-54,32,79,5,rust,gold);
   for(const x of [-43,19]){
    r(x,36,1,9,ink);oval(x,48,6,9,red);r(x-3,41,7,14,gold);
    r(x-1,42,3,11,ivory);r(x-3,56,6,3,ink);glow(x,48,22,'#ffad4399')
   }
   disc(-17,49,10,ink,8,bronze,6,violet);oval(-17,58,13,10,ink);oval(-17,58,12,9,teal);
   oval(-19,55,8,6,mint);oval(-17,49,9,3,rust);r(-20,44,6,4,gold);
   poly(ink,-7,55,0,56,5,51,8,51,0,62,-7,63);path(sun,-6,56,0,57,6,52);
   for(let x=30;x<=42;x+=12)bevel(x,58,10,10,plum,cream);
   for(let j=0;j<10;j++){
    const q=(t/153+j)%10;
    r(6+round(2*cos(q)),50-round(1.8*q),2,1,cream+'d0')
   }
  });
  for(const x of [-43,19])ripple(p,x,87,23,t,sun);
  motes(p,t,14)
 }
 function keepsakePlate(p){
  bayou(p,86,49,2);fringe(p,55,0);
  for(let x=-45;x<53;x+=16){
   flag(p,x,104,13);if(x%3)lily(p,x,103)
  }
  p.glow(0,45,59,'#60399bc0')
 }
 function keepsakeLive(p,t){
  const {path,glow,r}=p;
  for(const s of [-1,1])mirror(p,0,0,s,()=>{
   path(teal,0,95,0,69);path(mint,0,92,15,80,23,79,17,88,0,92);
   path(lime,0,92,15,86)
  });
  for(let i=0;i<78;i++){
   const a=i*tau/78,b=26-12*cos(a*6);
   const x=round(b*sin(a)+1.1*sin(t/320+i)),y=round(45+b*cos(a)*.92+cos(t/481+i*6));
   if(sin(i*4+t/371)>.39)p.star(x,y,1,sun);else r(x,y,2,2,ivory);
   glow(x,y,6,'#f2f64780')
  }
  for(let i=0;i<11;i++){
   const a=t/1985+i*2.4;
   spark(p,round(sin(a)*sqrt(i)*2.6),45+round(cos(a)*sqrt(i)*2.6),sun,12)
  }
  motes(p,t,35)
 }
 function dropPlate(p){
  bayou(p,56,44,2);
  fringe(p,42,0);
  for(const s of [-1,1]){flag(p,s*42,89,16);lily(p,s*42,88)}
 }
 function dropLive(p,t){
  const {oval,poly,glow,path,r,star}=p;
  const a=round(3*cos(t/521));
  oval(0,87,17,3,jade);oval(0,87,11,2,mint);ripple(p,0,86,37,t,aqua);
  glow(0,55,49,'#3dfbd68a');glow(0,81,28,'#7efaff7e');
  mirror(p,0,a,1,()=>{
   poly(ink,0,9,18,39,21,53,16,65,7,72,-7,72,-16,65,-21,53,-18,39);
   poly(aqua,0,12,17,40,19,52,15,64,6,70,-6,70,-15,64,-19,52,-17,40);
   poly(teal,0,16,15,40,18,52,13,62,6,68,-6,68,-13,62,-17,52,-15,40);
   poly(jade,0,20,-6,48,-13,61,-16,50);
   poly(mint,0,18,-6,48,9,41);
   poly(lime,0,26,-4,45,3,41);
   poly(ice,-6,48,9,41,7,53,-2,61);
   poly(blue,-2,61,7,53,16,52,5,67);
   path(white,-13,40,-18,52,-14,62,-6,68);
   path(ice,6,31,12,40,15,50);r(-10,40,2,4,white);
   star(-14,47,4,white);star(10,60,2,ice)
  });
  for(let i=0;i<9;i++){
   const u=i%2?-1:1;
   star(u*(23+i%4*5),66-(i*13+floor(t/99))%60,1+round(cos(t/388+i)),aqua)
  }
  motes(p,t,16,78)
 }
 const scenes={
  arrival:[arrivalPlate,arrivalLive],
  lamp:[lampPlate,lampLive],
  reed:[reedPlate,reedLive],
  lilies:[liliesPlate,liliesLive],
  sluice:[sluicePlate,sluiceLive],
  nursery:[nurseryPlate,nurseryLive],
  mirror:[mirrorPlate,mirrorLive],
  chimes:[chimesPlate,chimesLive],
  beacon:[beaconPlate,beaconLive],
  spring:[springPlate,springLive],
  keepsake:[keepsakePlate,keepsakeLive],
  drop:[dropPlate,dropLive]
 };
 function make(back){
  const canvas=tileCanvas(2*X,H),ctx=canvas.getContext('2d');ctx.translate(X,0);back(kit(ctx));return canvas
 }
 return (ctx,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const [back,animate]=scenes[kind],tick=floor(max(t||0,0)/85);
  const key=[kind,tick,d.page,d.glow,d.checked,d.last,d.pad,d.level,d.opened?.join(''),d.dir,d.lights?.join('')].join('/');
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
