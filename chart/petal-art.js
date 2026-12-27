'use strict';
// Route 14 · The Waiting Shore. Draw into one reusable strip. The centre
// 144 pixels carry the puzzle even when a portrait panel crops the banks.
const drawPetalArt=(()=>{
 const {floor,round,abs,min,max,sin,cos,PI}=Math,H=112,X=352,tau=2*PI,sides=[-1,1];
 const ink='#101333',night='#202052',iris='#383877',blue='#36579e',lilac='#a290e7',mist='#c9d8fc',
  plum='#481c51',grape='#87396e',fuchsia='#d64f87',pink='#ff8ba4',blush='#ffccdc',dawn='#ffefef',
  wine='#782c44',red='#ce4443',rust='#ac503a',orange='#f89142',gold='#ffd161',lemon='#fff2a4',ivory='#fffdf2',
  deep='#112d60',bay='#105385',jade='#0c7477',aqua='#1bc7b7',mint='#85ffdc',ice='#caffff';
 const lamp=d=>d.home?gold:mint,step=d=>d.done?10:d.notes?.length||0;
 function bloom(p,x,y,s=1,k=blush){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   p.oval(x+round(s*1.55*sin(a)),y-round(s*1.55*cos(a)),s,s,k)
  }
  p.ring(x,y,s,fuchsia,0,gold)
 }
 function lantern(p,x,y,s,on,col=gold){
  const {line,oval,r,glow}=p;
  const w=s+2;
  r(x-1,y+s,3,9,wine);r(x,y+s+2,1,6,gold);
  oval(x,y,w+2,s+2,ink);oval(x,y,w,s,on?col===gold?red:jade:grape);
  oval(x-1,y,w-2,s,on?col:lilac);oval(x-2,y,max(1,w-5),s-2,on?ivory:iris);
  for(let j=-1;j<=1;j++)line(on?ink+'45':night,x-w,y+j*3,x+w,y+j*3);
  for(const m of sides){
   r(x-s,y+m*s-1,s*2+1,3,ink);r(x-s+1,y+m*s-1,s*2-1,1,gold)
  }
  if(on)glow(x,y,4*s,col,'65')
 }
 function bank(p,id,home){
  const {c,r,line,poly,oval,ring,shine,glow,fade}=p,rand=prng(727+id*817),n=a=>floor(rand()*a);
  const warm=home&&[0,3,6,8,11,13].includes(id),a=warm?gold:mint;
  r(-X,0,X*2,H,fade(0,63,ink,warm?iris:deep,warm?'#9565bb':blue,warm?pink:'#23bccf',warm?lemon:ice));
  for(let j=0;j<520;j++){
   const x=n(2*X)-X,y=n(50);
   if(j%18)r(x,y,1,1,j%2?mist:ivory);else shine(x,y,1+n(2),a)
  }
  const u=[-23,25,-12,39,19,-38,27,-34,32,0,0,-9,-42,0][id],size=[9,10,13].includes(id)?25:14;
  glow(u,31,71,a,'ba');ring(u,31,size,ice,size-1,ivory);
  for(let i=0;i<21;i++)oval(u+n(size+2)-size/2,31+n(size+4)-size/2,n(4),n(4),a+'33');
  for(let j=0;j<36;j++){
   const x=n(X*2)-X,y=15+n(37);
   for(let i=0;i<9;i++)r(x+n(50),y+floor(i*.5),5+n(38),1,i%3?'#f2cdff27':'#fff5e461')
  }
  for(let j=0;j<2;j++)for(let x=-X;x<X;x+=2){
   const h=round(47+6*j+4*sin(x*.057+id)+6*sin(x*.09+j)+2*sin(x*.22+j)-n(4));
   r(x,h,2,64-h,j?iris:blue);if(j)r(x,h,2,1,lilac)
  }
  // Skin of a silver bridge. Open arch under the two lantern keepers.
  for(const m of sides)for(let i=0;i<5;i++){
   const x=m*(44+82*i);
   for(let j=-27;j<52;j++){
    const h=round(45+j*j*.006);
    r(x+m*j,h,1,4,night);r(x+m*j,h,1,1,mist);
    if(!(j%6))r(x+m*j,h-4,1,4,night);
    r(x+m*j,h-4,1,1,night);
    if(abs(j)>19)r(x+m*j,h,1,63-h,night)
   }
   for(let j=-1;j<=1;j++){
    const v=x+j*7,y=41+abs(j)*4;
    r(v-3,y-8,7,9,plum);r(v-2,y-6,5,5,a);r(v,y-6,1,5,plum);
    poly(night,v-5,y-8,v,y-14,v+5,y-8);line(gold,v-5,y-8,v,y-14)
   }
   glow(x,38,15,a)
  }
  r(-X,59,X*2,6,fade(59,6,ice+'00',a+'8c'));
  // Reflect the actual sky and bridge, broken up into horizontal ripples.
  for(let y=64;y<H;y++)c.drawImage(c.canvas,0,62-(y-64),X*2,1,-X+n(9)-4,y,X*2,1);
  r(-X,64,2*X,48,fade(64,48,'#52d3f051','#14388766','#061b4ca8'));
  for(let j=0;j<600;j++){
   const v=n(48)+64;
   r(n(2*X)-X,v,n(18)+2,1,j%2?'#baeaff59':'#02175470');
   if(j<108)r(u+n(40)-23,v,2+n(17),1,n(2)?a+'77':ivory+'98')
  }
  for(const m of sides)for(let z=0;z<3;z++){
   const b=m*(98+z*135),h=74+n(18);
   oval(b,h,44,9,night);oval(b,h-3,42,6,jade);
   for(let i=0;i<27;i++)oval(b+n(70)-35,h-n(7)-5,5+n(6),3, [deep,jade,aqua][n(3)]);
   poly(ink,b-13,h,b+10,h,b-3*m,h-34,b+17*m,6,b+35*m,-8,b,-8,b-15*m,h-29);
   for(let j=-7;j<6;j+=3)line(iris,b+j,h,b+j-8*m,h-26,b+j+9*m,15);
   for(let i=0;i<6;i++){
    const u=b-m*(8+n(60)),v=n(39)-9;
    for(let j=0;j<4;j++)line(ink,b-10*m,h-28+j,b-29*m,32+j,u,v+j);
    for(let j=0;j<21;j++){
     const x=u-15+n(30),y=v-9+n(19);
     oval(x,y+3,6,5,grape);oval(x,y,6,5,fuchsia);
     for(let k=0;k<4;k++)bloom(p,x+n(12)-6,y+n(7)-6,1,[pink,blush,dawn][n(3)])
    }
   }
   for(let i=0;i<3;i++){
    const x=b-m*(25+i*12),y=34+n(23);
    line(ink,x,11,x,y);lantern(p,x,y,4,true,i%2?pink:gold)
   }
   for(let i=0;i<6;i++){
    const x=b+n(103)-53,y=93+n(22);
    oval(x,y+2,14,4,ink);oval(x,y,14,4,jade);line(mint,x-10,y-3,x+7,y-3);
    if(!(i%2))bloom(p,x,y-4,2,i?blush:ivory)
   }
  }
 }
 function drift(p,t){
  for(let i=0;i<55;i++){
   const y=65+(13*i)%47,x=(89*i)%420-205;
   p.r(x+4*sin(t+i),y,2+i%10,1,(i%2?mint:ice)+'9f');
   if(i%5===0)p.shine(x,y,round(2*sin(t*3+i)),ivory)
  }
  for(let i=0;i<64;i++){
   const x=round((i*89+t*7)%478-239+8*cos(t+i)),y=round((i*17+t*(7+i%8))%114);
   p.r(x,y,1+round(abs(sin(t+i))*2),1,pink);p.r(x+1,y-1,2,1,blush)
  }
 }
 function ripple(p,x,y,t,col=mint){
  for(let i=0;i<2;i++){
   const q=round((t*9+12*i)%24),w=8+q,h=round(q*.21)+1;
   for(const s of sides)p.line(col+(q<15?'c7':'68'),x+s*5,y-h,x+s*round(w*.7),y-h+1,x+s*w,y,x+s*round(w*.72),y+h,x+s*3,y+h)
  }
 }
 function paw(p,x,y,s,col){
  p.oval(x,y+s*2,s*3,s*2,col);
  for(let i=-1;i<=1;i++)p.oval(x+i*3*s,y-3*s+abs(i)*s,s,s+1,col)
 }
 function plank(p,x,y,w,h){
  const {r,rim}=p;
  rim(x,y,w,h,plum,orange,ink);r(x,y+1,w,h-3,wine);
  r(x+1,y+1,w-2,2,rust);r(x+2,y+2,w*.37,1,gold);
  r(x+3,y+h-4,w*.5,1,rust);r(x+w*.6,y+3,w*.35,1,rust)
 }
 function platform(p,y){
  for(let j=0;y<H;j++,y+=10){
   plank(p,-X,y,X*2,9);
   for(let i=-6;i<=6;i++){
    const x=round(i*(34+j*3)+18);
    p.line(ink,x,y,x+i*3,y+9);p.r(x+3,y+3,2,2,gold)
   }
  }
 }
 function boat(p,x,y,silhouette=false){
  const {poly,line,r}=p;
  const hull=silhouette?ink:wine,hue=silhouette?ink:rust;
  poly(ink,x-49,y-23,x-28,y-16,x+29,y-16,x+49,y-23,x+34,y,x-34,y);
  poly(hull,x-46,y-20,x-28,y-14,x+28,y-14,x+46,y-20,x+33,y-2,x-33,y-2);
  for(let i=0;i<3;i++)r(x-36,y-5-i*4,73,1,hue);
  for(const s of sides){
   line(silhouette?night:gold,x+48*s,y-22,x+29*s,y-15,x,y-15);
   p.ring(x+17*s,y-19,5,ink,4,silhouette?ink:gold,2,night);
   r(x+17*s-2,y-24,5,3,night)
  }
 }
 function ferry(p,x,y,t){
  const {poly,line,shine,glow}=p;
  poly(ink,x-51,y-27,x-24,y-23,x,y-47,x+24,y-23,x+51,y-27,x+33,y,x-33,y);
  poly(ice,x-25,y-19,x,y-44,x+25,y-19);
  poly(mist,x,y-44,x+25,y-19,x+9,y-16);
  poly(blush,x-48,y-25,x+39,y-14,x+31,y-2,x-32,y-2);
  poly(pink,x-48,y-25,x-24,y-20,x+4,y-18,x-32,y-2);
  poly(ivory,x+48,y-25,x+32,y-2,x-31,y-2);
  line(orange,x-31,y-2,x+48,y-25);line(ink,x-6,y-12,x-32,y-2);
  bloom(p,x+12,y-9,2,pink);glow(x,y-36,21,mint,'55');shine(x,y-45,round(4+sin(t*3)),ivory)
 }
 function bell(p,x,y,z,k,lit,clapper=true){
  const {poly,r,ring,oval,line,shine,glow}=p;
  const h=round(z*1.3),w=round(z*.76);
  ring(x,y-2,5,ink,4,rust,3,gold,1,ink);
  oval(x,y+w,w+2,w+2,ink);
  poly(ink,x-w-2,y+w,x-w-2,y+h-6,x-z-1,y+h,x-z-1,y+h+4,x+z+1,y+h+4,x+z+1,y+h,x+w+2,y+h-6,x+w+2,y+w);
  poly(rust,x-w,y+w,x-w,y+h-6,x-z,y+h+1,x+z,y+h+1,x+w,y+h-6,x+w,y+w);
  for(let i=-w;i<=w;i++){
   const a=round(w-Math.sqrt(w*w-i*i));
   r(x+i,y+a,1,h-a,i<-w*.8?rust:i<-w*.68?gold:i<-w*.42?lemon:i<-w*.04?gold:i<w*.4?orange:i<w*.82?rust:wine)
  }
  for(const j of [w-3,h-6]){
   const a=j===w-3?w:w+1;
   line(wine,x-a,y+j,x+a,y+j);line(gold,x-a,y+j-1,x+round(a/2),y+j-1)
  }
  oval(x,y+h+2,z+2,5,ink);oval(x,y+h+1,z+1,4,gold);oval(x,y+h+3,z,3,wine);oval(x,y+h+3,z-2,2,ink);
  for(let i=-2;i<=2;i++)ring(x+i*round(w*.32),y+w-5+abs(i),1,ivory);
  ring(x,y+h-10,6,wine,5,gold,4,jade,3,k);shine(x,y+h-10,2,ivory);
  if(clapper)ring(x,y+h+4,4,ink,3,orange,1,lemon);
  if(lit){glow(x,y+h-11,32,k,'bf');shine(x-5,y+5,3,ivory)}
 }
 function chimes(p,t,d){
  const k=lamp(d);
  plank(p,-78,8,156,8);
  for(let i=0;i<3;i++){
   const x=(i-1)*42,z=[19,16,13][i],active=d.last===i||d.done,y=29+4*i;
   const u=x+(active?round(3*sin(t*8)):0);
   for(let m=-1;m<=1;m++)p.line(m?ink:gold,x+m,15,u+m,y);
   p.ring(x,13,7,ink,5,gold,4,plum);bloom(p,x,12,2);
   const col=[pink,gold,mint][i];
   bell(p,u,y,z,col,active);ripple(p,x,82,t+i,active?k:mist);
   if(active)for(const m of sides){
    const r=round(t*13%6);p.line(ivory,u+m*(z+r),y+10,u+m*(z+r+2),y+14,u+m*(z+r),y+18)
   }
  }
  for(let i=0;i<4;i++){
   const x=i*23-35,y=96,col=i<step(d)?k:blue;
   p.oval(x,y+3,9,3,deep);p.oval(x,y+1,8,3,jade);bloom(p,x,y-3,3,col);
   if(i<step(d))p.glow(x,y-3,12,col)
  }
 }
 function pool(p,t){
  const {r,fade,glow}=p;
  r(-X,0,2*X,H,fade(0,H,night,deep,bay,jade,bay,deep,night));
  for(let i=0;i<320;i++){
   const x=i*163%512-256,y=i*17%109;
   r(x+round(6*sin(t+i)),y,i%19+2,1,i%2?'#4bfaef38':'#5c66a42b')
  }
  for(const m of sides){
   glow(m*56,52,74,aqua,'55');
   for(let i=0;i<65;i++){
    const x=(i*123)%220-110,y=m*(43+i*13%18)+56;
    p.oval(x,y,10,4,ink);p.oval(x,y-1,9,3,i%2?jade:deep);
    if(i%3===0)bloom(p,x,y-2,1,i%2?blush:pink)
   }
  }
 }
 function koi(p,x,y,dir,t,silver=false){
  const {poly,oval,r,line}=p;
  const a=dir,k=silver?mint:orange,f=silver?blue:red,z=round(sin(t*6)*3);
  oval(x,y+4,12,5,ink+'77');
  for(const m of sides){
   poly(k,x+3*a,y+m,x-5*a,y+9*m+z/2,x-4*a,y+m);
   poly(ivory,x-8*a,y+z/2,x-18*a,y+6*m+z,x-15*a,y+z)
  }
  oval(x,y,11,5,f);oval(x+2*a,y-1,9,4,ivory);
  oval(x+6*a,y-1,4,3,k);oval(x-3*a,y+1,3,4,f);oval(x-7*a,y-1,3,2,k);
  r(x+8*a,y-3,2,2,ink);r(x+8*a,y+2,2,2,ink);
  line(ivory,x+9*a,y,x+11*a,y)
 }
 function tracks(p,t,d){
  pool(p,t);
  const {r,oval,glow,line}=p;
  const k=lamp(d),a=d.done?4:d.a,b=d.done?4:d.b;
  for(const m of sides){
   const count=m===-1?a:b;
   for(let i=0;i<5;i++){
    const x=(i-2)*26,y=56+m*(19+(i%2)*5),active=i===count;
    const col=m<0?pink:k;
    oval(x,y+6,13,10,night);oval(x,y+3,12,10,iris);oval(x,y,12,10,i>count?blue:active?ivory:mist);
    line(i>count?lilac:ivory,x-8,y-8,x+8,y-8);
    if(i<=count)paw(p,x,y,m<0?1:2,active?ink:blue);
    if(active){glow(x,y-6,20,col);p.shine(x+7,y-7,3+round(2*sin(t*4)),ivory)}
    if(i<count)bloom(p,x+9,y+5,2,col)
   }
   for(let j=0;j<=4;j++)r(26*(j-2)-1,55,2,2,mint)
  }
  koi(p,round(sin(t)*38),56,cos(t)>0?1:-1,t,true)
 }
 function lock(p,t,d){
  const {r,oval,ring,line,glow}=p;
  for(let i=-1;i<=1;i++){
   const x=i*43,open=d.done||d.lights?.[i+1],y=open?10:38;
   plank(p,x-19,y+1,38,10);plank(p,x-19,y+11,38,11);
   for(const m of sides){
    r(x+15*m-1,y,3,22,ink);r(x+15*m,y,1,21,gold)
   }
   r(x-2,0,5,y,ink);r(x-1,0,2,y,gold);
   ring(x,y+11,10,ink,9,gold,8,plum,6,open?jade:rust);
   if(open)r(x-1,y+7,3,9,mint);else r(x-4,y+10,9,3,lemon);
   if(open){
    for(let j=0;j<10;j++){
     const dx=j*3-14;
     r(x+dx,33,3,49,(j%2?ice:aqua)+'66');r(x+dx,34+(j*17+floor(t*32))%40,1,8,ice);
     oval(x+dx,79+round(2*sin(j+t*4)),4,2,mint)
    }
    glow(x,65,26,ice,'66')
   }
   ripple(p,x,85,t+i,open?mint:mist)
  }
  for(let i=0;i<4;i++){
   const x=43*i-65;
   p.rim(x-3,0,7,86,iris,mist,ink);r(x-1,0,2,85,blue);
   for(const y of [21,68,80])p.rim(x-5,y,11,5,rust,gold,ink)
  }
  for(let j=0;j<3;j++){
   const u=j*1.91+t*.8;
   koi(p,round(56*sin(u)),93+round(6*cos(u)),cos(u)>0?1:-1,t+j,j===1)
  }
 }
 function flower(p,t,d){
  const {poly,line,r,rim,glow,shine}=p,z=step(d);
  platform(p,34);
  if(z<3){
   const u=z>1?24:43;
   rim(-u,16,u*2,79,mist,dawn,plum);
   r(-u,19,u*2,71,ivory);
   for(let i=0;i<6;i++){
    const y=26+i*11;
    line(lilac,-u+3,y+5,u-3,y+5);
    for(let j=0;j<5;j++){const x=-u+5+(7*i+j*11)%(2*u-14);line(iris,x,y-1,x+1,y+1,x+4,y-1,x+6,y)}
   }
   if(!z){
    p.ring(24,74,13,red,12,ivory,10,red);paw(p,24,74,2,ivory)
   }else{
    poly(blush,-u,94,u,94,-u,19);line(grape,u,94,-u,19);bloom(p,-u+13,72,4,pink)
   }
   if(z===2){poly(pink,-u,94,u,94,u,19);line(fuchsia,u,19,-u,94)}
  }else{
   glow(0,52,70,gold);
   for(let i=0;i<6;i++){
    const a=i*tau/6,b=a+tau/12;
    const x=round(46*sin(a)),y=54-round(46*cos(a)),v=round(21*sin(b)),w=54-round(21*cos(b));
    poly(ink,0,54,x,y,v,w);poly(i%2?ivory:blush,0,54,x*.95,54+(y-54)*.95,v,w);
    poly(pink,0,54,x,y,-21*sin(-a+tau/12),54-21*cos(-a+tau/12));line(fuchsia,0,54,x,y)
   }
   p.ring(0,54,14,plum,13,gold,10,ivory);paw(p,0,54,2,wine);
   glow(0,54,22,gold,'55');shine(15,40,5+round(2*sin(t*3)),ivory)
  }
  for(const m of sides)for(let j=0;j<4;j++)bloom(p,m*(53+j%2*9),26+j*21,2,blush)
 }
 function hollow(p,t,d){
  const {r,ring,glow,shine,poly}=p;
  const target=d.home?4:2,level=d.done?target:d.pitch??3,k=lamp(d),x=round(5*sin(t*2));
  plank(p,-86,4,172,7);
  for(const m of sides){
   p.line(ink,m*2,11,x+3*m,23);p.line(gold,m,11,x+2*m,23);
   plank(p,m*54-4,14,9,69);lantern(p,m*54,37,8,true,k);
   for(let i=0;i<4;i++)r(m*54-5,58+6*i,11,3,rust)
  }
  bell(p,x,30,27,k,true,false);
  const y=88-round((t*22)%20);
  poly(k+'77',x-16,69,x-27,97,x+27,97,x+16,69);
  glow(x,75,30,k);shine(x,y,4,ivory);ripple(p,x,84,t,k);
  plank(p,-50,93,100,11);
  for(let i=1;i<=5;i++){
   const u=(i-3)*19;
   ring(u,98,7,ink,6,i===target?gold:blue,4,i===level?k:night);
   if(i===target)poly(gold,u-4,84,u+4,84,u,89);
   if(i===level)shine(u,98,3,ivory)
  }
 }
 function plate(p,t,d){
  const {r,rim,line,glow,shine,fade}=p,z=step(d);
  platform(p,49);
  rim(-63,11,127,89,ink,gold,plum);
  rim(-59,15,119,81,iris,mist,night);
  r(-56,18,113,75,fade(18,75,deep,blue,lilac,ice,blue,night));
  for(let i=0;i<21;i++){
   const x=-56+i*5,h=round(14+6*sin(i)+8*cos(i*.64));
   r(x,60-h,6,h,blue);r(x,60-h,6,1,mist)
  }
  if(z>0)boat(p,0,76,z===1);
  for(let j=0;j<13;j++)r(j*23%77-49,78+j,j%9+10,1,ice+'bb');
  if(z<3){
   const rand=prng(405);
   for(let j=0;j<600/(z+1);j++)p.oval(-52+round(104*rand()),22+round(66*rand()),3,3,ink+['bb','54','25'][z]);
   r(-54,20,109,71,red+['66','55','22'][z])
  }else for(const m of sides){
   glow(m*17,57,18,gold);shine(m*17,57,3+round(2*sin(t*2)),ivory)
  }
  for(let j=0;j<4;j++)line(ice+'9a',-54+j*6,47,-38+j*6,19);
  const x=round(-54+t*43%97);
  line(ice+'88',x,89,x+10,70);
  for(const m of sides)for(const v of [17,93])p.ring(m*58,v,4,ink,3,orange,1,gold)
 }
 function cradle(p,t,d){
  const {line,poly,oval,r,rim,glow}=p,z=step(d),dy=round(sin(t*2));
  for(const m of sides){
   for(let i=0;i<7;i++){
    const x=(50+i*5)*m,y=46+round(25*sin(i)),a=x+round(5*cos(t+i));
    line(jade,x,104,a,y);line(mint,x+1,104,a+1,y);
    oval(a,y,3,8,wine);oval(a-1,y-2,2,6,orange);r(a-2,y-6,1,4,lemon);
    poly(jade,x,104,a+12,62+i*2,x+4,80)
   }
  }
  const y=51+dy;
  ripple(p,0,94,t);
  oval(0,90+dy,49,5,night+'99');
  oval(0,y,44,17,ink);oval(0,y,41,14,rust);
  if(z>=3){
   oval(0,y-1,37,13,blush);oval(0,y-3,35,12,ivory);
   for(let i=-3;i<=3;i++)bloom(p,i*10,y+3,1)
  }
  if(z>=5){
   paw(p,0,y-5,2,wine);glow(0,y-6,31,gold,'66');p.shine(12,y-11,4,ivory)
  }
  for(let j=-4;j<=4;j++){
   const a=j*10,b=j*7;
   poly(ink,a-3,y,a+3,y,b+3,y+36,b-3,y+36);
   poly(orange,a-1,y,a+2,y,b+2,y+35,b-1,y+35);
   line(lemon,a-1,y,b-1,y+35)
  }
  for(let i=0;i<5;i++){
   const v=y+30-6*i,w=32+3*i;
   if(i<z){
    rim(-w,v,2*w+1,5,orange,lemon,wine);
    for(let j=-4;j<=4;j++)r(round(j*(w-4)/4)-2,v,5,5,(i+j)%2?rust:gold);
    r(-w,v,w*2,1,lemon)
   }else if(i===z)line(mint,-w,v,w,v)
  }
  for(const m of sides){
   const x=m*45;line(ink,x,y,x+m*7,y-9,x+m*15,y-14);
   for(let j=0;j<3;j++)bloom(p,x+m*j*5,y-6*j,2,j===1?pink:ivory)
  }
 }
 function bend(p,t,d){
  const lit=d.done||d.lights?.every(Boolean),k=lamp(d);
  const {r,poly,line,glow}=p;
  r(-X,0,X*2,H,night+'63');
  for(let i=-1;i<=1;i++){
   const x=i*43,on=d.done||d.lights?.[i+1],y=33+abs(i)*8+round(2*sin(t*2+i));
   line(ink,x,0,x,y-12);line(gold,x+1,0,x+1,y-12);
   if(on)poly(k+'66',x-6,y,x+6,y,x+24,100,x-23,100);
   lantern(p,x,y,i?12:17,on,k);bloom(p,x,y,3,on?pink:lilac);
   if(on){p.shine(x-6,y-6,3,ivory);glow(x,87,33,k,'a8')}
  }
  const y=92+round(sin(t*2));
  if(lit){
   boat(p,0,y,true);
   p.oval(0,y+4,38,3,ink+'66');p.oval(0,y+9,29,2,ink+'66');
   p.line(k,-8,y-22,0,y-22,6,y-23);
   for(let i=0;i<17;i++)r((i*83)%75-33,95+i%13,6,1,k+'66')
  }
  ripple(p,0,99,t,k)
 }
 function pier(p,t,d){
  const {r,oval,ring,glow,line}=p,k=lamp(d),a=d.done?2:d.a,b=d.done?2:d.b;
  for(const z of sides){
   const y=z===-1?39:76,u=z===-1?a:b,col=z===-1?gold:mint;
   r(-X,y-13,X*2,26,z===-1?night+'bb':deep+'aa');
   for(const j of sides)line(col,-104,y+12*j,104,y+12*j);
   for(let i=0;i<5;i++){
    const x=(i-2)*27;
    if(i===u){
     plank(p,x-11,y-10,22,20);if(z===1)r(x-11,y-10,22,20,bay+'99');
     ring(x,y,10,ink,9,col,7,z===-1?rust:deep);
     if(z===-1){
      for(let j=0;j<8;j++)line(lemon,x+7*cos(j*PI/4),y+7*sin(j*PI/4),x,y);
      ring(x,y,4,lemon)
     }else{
      ring(x,y,6,ice);ring(x+3,y-2,5,deep)
     }
     glow(x,y,23,col,'66')
    }else{
     ring(x,y,4,ink,3,i===2?k:iris,1,deep)
    }
   }
   for(let i=-2;i<=2;i++)r(27*i-2,y+16*z,5,2,i===0?k:mist)
  }
  if(a===2&&b===2){
   plank(p,-10,51,21,12);bloom(p,0,56,3,ivory);glow(0,56,23,gold);
   p.shine(6,53,round(4+2*sin(t*3)),ivory)
  }else for(const m of sides)p.poly(k,m*8,54,m*8,60,m*3,57)
 }
 function shore(p,t,d){
  const {r,oval,line,glow}=p,z=step(d),k=lamp(d);
  for(const m of sides){
   oval(80*m,100,65,25,ink);oval(80*m,96,64,25,mist);oval(79*m,93,62,21,blush);
   for(let j=0;j<4;j++){
    const x=m*(62-12*j),y=96-(j%2)*9;
    if(j<z)paw(p,x,y,m>0?2:1,iris);else bloom(p,x,y,1,pink)
   }
   line(ink,m*42,75,m*42,56);lantern(p,m*42,62,5,true,k)
  }
  const y=84+round(sin(t*2));
  if(z>=3){
   const s=z>=4?.62+.25*Math.max(0,1-t*.32):.9;
   p.c.save();p.c.scale(s,s);ferry(p,0,round((y-5)/s),t);p.c.restore()
  }else{
   glow(0,75,30,k);ripple(p,0,y,t,k);
   for(let j=-1;j<=1;j++)bloom(p,j*11,y-8-abs(j)*6,j?2:3,ivory)
  }
  if(z>=4){
   for(let i=0;i<5;i++){
    const x=(i-2)*8,v=93-4*(i%2);
    bloom(p,x,v,2,i===2?ivory:pink);p.shine(x,v-7,3+round(2*sin(i+t*3)),lemon)
   }
  }
 }
 function welcome(p,t,d){
  const {c,r,oval,line,glow}=p,k=lamp(d);
  for(const m of sides){
   const x=47*m;
   r(x-2,35,5,63,ink);r(x-1,35,2,60,rust);
   line(ink,x,35,x-13*m,35,x-13*m,49);
   lantern(p,x-13*m,50,7,true,k);bloom(p,x,32,3);
   glow(x,82,22,k,'77')
  }
  platform(p,87);
  for(let i=-4;i<=4;i++){
   const x=i*15,y=96+(i%2)*4;
   if(i<0)paw(p,x,y,1,ink);else if(i>0)paw(p,x,y,2,ink);else bloom(p,x,y,2,pink)
  }
  const x=round(-8+5*sin(t));
  c.save();c.translate(x,91);c.scale(2,2);
  drawActor(c,'tideclaw',0,0,'right',floor(t*2)%3,t*1000);c.restore();
  p.shine(18,66,round(4+2*sin(t*3)),k);ripple(p,13,74,t,k)
 }
 function rest(p,t,d){
  const {poly,r,line,glow,rim,ring}=p;
  platform(p,89);
  for(const m of sides){
   plank(p,m*48-5,28,10,59);rim(m*48-7,76,15,8,blue,mist,ink);
   for(let j=0;j<6;j++)line(rust,m*48,58-j,m*27,35-j);
   lantern(p,34*m,49,7,true,gold)
  }
  poly(ink,-66,18,-42,20,-13,6,0,1,13,6,42,20,66,18,56,36,-56,36);
  poly(jade,-63,21,-41,23,0,5,41,23,63,21,55,32,-55,32);
  for(const m of sides)for(let j=1;j<6;j++)line(mint,j*8*m,j*3+6,j*11*m,32);
  plank(p,-60,32,120,6);plank(p,-29,71,58,8);
  for(const m of sides)plank(p,m*23-3,78,6,10);
  ring(0,25,16,ink,14,gold,12,deep);r(-3,16,7,19,mint);r(-9,22,19,7,mint);glow(0,25,29,mint);
  rim(-7,59,14,12,pink,blush,plum);r(-6,60,3,9,ivory);
  for(let j=0;j<4;j++){
   const v=round((j*4+8*t)%17);
   p.oval(round(3*sin(v*.3+t)),57-v,1+floor(v*.16),3,'#ffffef99')
  }
 }
 function pearl(p,t,d){
  const {poly,line,oval,ring,shine,fade,glow}=p;
  const y=41+round(3*sin(t*2)),k=lamp(d);
  glow(0,y,70,k,'cc');ripple(p,0,98,t,k);
  for(let j=0;j<9;j++){
   const a=j*tau/9;
   shine(45*cos(a+t*.34),y+4+37*sin(a+t*.34),3+round(2*sin(t*4+j)),ivory)
  }
  oval(0,89,44,10,ink);oval(0,86,43,9,jade);oval(0,84,40,8,aqua);
  for(let j=-2;j<=2;j++){
   const u=j*21,v=62+abs(j)*3;
   poly(grape,-11,87,u-12,v+4,u,v-10,u+12,v+4,11,87);
   poly(pink,-9,84,u-10,v+4,u,v-8,u+10,v+4,9,84);
   poly(blush,0,85,u-8,v+3,u,v-8,u,v+2)
  }
  ring(0,y,25,ink,24,ivory,22,fade(y-22,44,ice,mint,lilac,fuchsia,blush),20,fade(y-20,37,mint,blue,lilac,blush));
  oval(-7,y-9,12,8,'#edffff73');oval(-11,y-12,5,3,ivory);oval(11,y+13,6,2,ivory);
  bloom(p,3,y+3,4,dawn);shine(-16,y-14,6+round(2*sin(t*3)),ivory);glow(4,y+5,14,ivory,'60');
  for(const m of sides){
   poly(grape,0,89,m*28,68,m*19,84);
   poly(fuchsia,0,86,m*27,69,m*17,81);line(blush,0,86,m*27,69)
  }
 }
 function secret(p,t,d){
  const {r,shine,glow,line,oval}=p,k=lamp(d),x=round(8*sin(t*.9)),y=83+round(2*cos(t*2));
  const angle=t*.53;
  for(let j=0;j<32;j++){
   const a=j*tau/32+angle,u=round(63*cos(a)),v=round(54+47*sin(a));
   p.ring(u,v,3,ink,2,j%4?k:pink,1,ivory);
   if(!(j%4)){shine(u,v,3+round(2*sin(j+t*4)),ivory);glow(u,v,10,k)}
  }
  ripple(p,x,y+4,t);ferry(p,x,y,t);
  line(plum,x,y-44,x,y-59);p.poly(red,x,y-59,x+11,y-56,x,y-52);
  bloom(p,x+5,y-56,1);shine(x-6,y-38,round(3+2*sin(t*4)),ivory)
 }

 const scenes=[chimes,tracks,lock,flower,hollow,plate,cradle,bend,pier,shore,welcome,rest,pearl,secret];
 let sky,layer,current,cache;
 return function drawPetalArt(ctx,x,y,w,h,d={},t=0){
  const id=d.n;
  if(!(w>0&&h>0)||!Number.isInteger(id)||id<0||id>=scenes.length)return;
  const tick=floor(max(0,t||0)/100),s=tick*.1;
  const scene=id+Number(!!d.home)*scenes.length;
  const key=[scene,tick,d.done,d.pitch,d.last,d.a,d.b,d.lights?.join(''),d.notes?.join('')].join('/');
  if(!sky){sky=tileCanvas(2*X,H);layer=tileCanvas(2*X,H)}
  if(current!==scene){
   const c=sky.getContext('2d');
   c.save();c.translate(X,0);bank(skyPixels(c,H),id,d.home);c.restore();current=scene
  }
  if(cache!==key){
   const c=layer.getContext('2d'),p=skyPixels(c,H);
   c.drawImage(sky,0,0);c.save();c.translate(X,0);
   drift(p,s);scenes[id](p,s,d);
   c.restore();cache=key
  }
  const width=min(2*X,max(144,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(layer,X-floor(width/2),0,width,H,x,y,w,h);ctx.restore()
 }
})();
