
// ── spire-land.js ──
'use strict';
// Stormspire. Two palettes share one set of terraces, stairs and crossings.
function buildStormspire(online=false){
 const W=48,H=38,w=W*T,h=H*T,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const rng=prng(6033),n=k=>Math.floor(rng()*k),surf=[],blocked=new Set(),lights=[];
 const {min,max,round,abs,floor,sin}=Math;
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),colors=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function color(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;return colors[k]=word[0]
 }
 function r(x,y,a,b,k){
  const X=max(0,round(x)),stop=min(w,round(x+a)),Y=max(0,round(y)),end=min(h,round(y+b));
  if(X>=stop)return;
  const v=colors[k]??color(k);
  for(let j=Y;j<end;j++)pixels.fill(v,j*w+X,j*w+stop)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const m=round(a*Math.sqrt(1-j*j/((b+.2)**2)));r(x-m,y+j,2*m+1,1,k)
  }
 }
 function line(x,y,u,v,k,s=1){
  const len=max(1,abs(u-x),abs(v-y));
  for(let j=0;j<=len;j++)r(x+j*(u-x)/len,y+j*(v-y)/len,s,s,k)
 }
 const ink='#14182f',coal='#242344',grape='#3a3450',slate='#555072',ash='#706b88',dust='#9689a3',
  tin='#b0bdcb',cream='#fff3c7',gold='#ffc65f',honey='#ef9348',red='#bf4a39',rust='#903b39',brown='#592b3b',
  teal='#154568',navy='#172c51',blue='#186ca3',azure='#1f95bd',sea='#43cbcf',cyan='#63f1fb',ice='#e2fffa',
  power=online?cyan:'#fb7842',flux=online?ice:gold,lens=online?'#63f1ffaa':'#ff612866';
 const copper=[ink,brown,rust,honey,gold],metal=[ink,coal,slate,tin,ice],aqua=[ink,navy,blue,azure,cyan];
 function plate(x,y,a,b,p=metal){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);
  r(x+1,y+1,a-2,b-2,p[1]);r(x+1,y+1,a-2,b-4,p[2]);
  r(x+2,y+1,a-4,1,p[3]);r(x+2,y+1,(a-4)>>1,1,p[4])
 }
 function glow(x,y,a,k){lights.push([x,y,a,k])}
 function spark(x,y){surf.push([x,y,rng()*6.28])}
 function stripe(x,y,len){
  r(x,y,len,4,ink);
  for(let i=0;i<len-5;i+=7)for(let j=0;j<3;j++)r(x+i+3-j,y+j,4,1,gold)
 }
 function bolt(x,y,s,k){
  const pix=['    ###','   ### ','  ###  ',' ######','###### ','   ##  ','  ##   ',' ##    '];
  pix.forEach((row,j)=>[...row].forEach((z,i)=>{if(z==='#')r(x+(i-3)*s,y+(j-4)*s,s,s,k)}))
 }
 // The valley sits between snow-lined peaks and banks of low cloud.
 const sky=['#192340','#242a57','#353571','#514286','#745195','#945b9b','#c66d9d','#e5889a','#fda081','#ffd47d','#ffeda9'];
 sky.forEach((k,i)=>r(0,i*10,w,10,k));
 r(0,110,w,h-110,'#61558b');
 for(let i=0;i<160;i++){
  const x=n(w),y=n(59);
  r(x,y,1,1,tin);if(i%12===0){r(x-1,y,3,1,ice);r(x,y-1,1,3,ice)}
 }
 oval(487,58,25,25,'#ffefb0');glow(487,58,67,'#ffd57676');
 for(let j=0;j<46;j++){
  const x=n(w)-15,y=39+n(67),s=17+n(53);
  r(x,y,s,1,'#ffe4ad');r(x+8,y-2,s>>1,2,'#ffb895')
 }
 for(let j=0;j<3;j++){
  let x=-25,last=102+j*44;
  while(x<w){
   let L=42+n(44),high=37+j*39+n(35),low=83+j*44+n(25);
   for(let i=0;i<L*2;i+=2){
    const f=abs(i-L)/L,a=round(high+f*((i<L?last:low)-high))+n(4);
    const top=j===0?['#f2a8bb','#b687b4']:j===1?['#ba89b0','#906d9e']:['#916f97','#645280'];
    const pal=j===0?['#92689f','#765a94']:j===1?['#615385','#464571']:['#403a68','#30305c'];
    const face=i<L+(a-high)*.29+sin(i*.35)*4?0:1;
    r(x+i,a,2,h-a,pal[face]);if(f<.48)r(x+i,a,2,round(5+n(9)+sin(i*.28)*4),top[face]);
    if(n(3)===0)r(x+i,a+7,2,n(25),pal[1])
   }
   x+=L*2;last=low
  }
 }
 for(let k=0;k<12;k++){
  const y=151+k*41;
  for(let x=-8;x<w+24;x+=23+n(25)){
   const a=x+n(10),b=y+n(12)+sin(x*.046+k)*10;
   oval(a,b+19,46,33,'#615d93');oval(a,b+12,42,24,'#9385b6');
   oval(a,b+3,28,16,'#c2a5c8');oval(a+11,b+4,20,12,'#e4bed0');
   for(let j=0;j<3;j++)r(a-n(64),b+n(16),17+n(29),2,'#aa99c6')
  }
 }
 function lightning(x,y,s){
  const p=[[0,0],[-6,10],[-4,19],[-23,43],[-11,40],[-29,64],[-27,70],[-44,96]];
  for(let i=1;i<p.length;i++){
   const [a,b]=p[i-1],[u,v]=p[i];line(x+a*s,y+b,x+u*s,y+v,'#bbaafa',3);line(x+a*s+1,y+b,x+u*s+1,y+v,ice)
  }
  line(x-22*s,y+44,x-35*s,y+40,'#d8c9ff');line(x-35*s,y+40,x-48*s,y+53,'#d8c9ff');
  glow(x-17*s,y+48,50,'#a6a2ff62')
 }
 lightning(172,2,1);lightning(595,2,-1);
 const ground=Array.from({length:H},()=>new Uint8Array(W));
 function floorArea(x,y,a,b,val=1){
  for(let j=y;j<=b;j++)for(let i=x;i<=a;i++)ground[j][i]=val
 }
 function tile(x,y){
  const u=x*16,v=y*16,k=(x+y)%3;
  const pal=['#917b89','#96818c','#947c87'];
  r(u,v,16,16,'#655371');r(u+1,v+1,15,14,pal[k]);r(u+2,v+1,13,1,'#bb9b9d');
  r(u+2,v+2,1,11,'#af9094');r(u+1,v+14,15,1,'#785e75');
  for(let i=0;i<4;i++)r(u+2+n(11),v+3+n(10),2+n(2),1,n(2)?'#866d82':'#a68a90')
 }
 function cliff(x,y,length){
  for(let u=x;u<x+length;u+=16){
   const h=13+n(15);
   r(u,y,16,h,ink);r(u+1,y,14,h-2,coal);r(u+2,y,6,h-4,grape);r(u+2,y,1,h-3,slate);
   if(u%48===0){
    for(let j=0;j<5;j++)r(u+4+j*2,y+10+j*3,30-j*4,4,j%2?coal:slate);
   }
  }
  plate(x,y,length,10);r(x+3,y+4,length-6,2,coal);
  for(let u=x+8;u<x+length;u+=16){r(u-2,y+3,4,4,ink);r(u-1,y+3,2,2,tin)}
 }
 function terrace(x,y,a,b){
  const l=x*16,t=y*16,span=(a-x+1)*16,z=(b+1)*16;
  floorArea(x,y,a,b);cliff(l,z,span);r(l-3,t,span+6,z-t+5,ink);
  for(let j=y;j<=b;j++)for(let i=x;i<=a;i++)tile(i,j);
  for(const u of [l-2,l+span-3]){
   r(u,t,5,z-t,coal);r(u,t,2,z-t,honey);
   for(let v=t;v<z;v+=16)plate(u-1,v,7,7,copper)
  }
  plate(l-2,t-6,span+4,10,copper);
  r(l,t,span,2,ink);r(l,t+1,span,1,online?power:rust);
  for(let i=l;i<l+span;i+=16)plate(i,t-10,6,14,copper)
 }
 function span(x,y,a){
  const u=x*16,v=y*16,len=(a-x+1)*16;
  floorArea(x,y,a,y+1);
  r(u-2,v,len+4,35,ink);
  for(let i=0;i<len;i+=8){r(u+i,v+2,7,29,slate);r(u+i,v+3,1,26,tin);r(u+i+1,v+8,5,1,grape)}
  for(let j of [-4,30]){
   plate(u-2,v+j,len+4,8,copper);r(u,v+j+3,len,2,power);
   for(let i=0;i<=len;i+=16)plate(u+i-3,v+j-4,7,14,metal)
  }
 }
 function steps(x,y,size=3){
  const u=x*16,v=y*16;
  floorArea(x,y,x+2,y+size-1);
  r(u-2,v-4,52,size*16+8,ink);
  for(let j=0;j<size*16;j+=6){
   r(u,v+j,48,4,ash);r(u,v+j,48,1,tin);r(u,v+j+1,48,1,dust)
  }
  for(const a of [u-2,u+45]){
   r(a,v-4,5,size*16+7,brown);r(a+1,v,2,size*16,honey);
   for(let j=-4;j<=size*16;j+=16)plate(a-1,v+j,7,9,copper)
  }
 }
 for(const [x,a] of [[3,13],[18,28],[34,44]])terrace(x,11,a,15);
 for(const [x,a] of [[3,15],[18,28],[32,44]])terrace(x,18,a,21);
 for(const [x,a] of [[5,15],[18,28],[32,42]])terrace(x,25,a,30);
 terrace(14,34,32,35);
 for(const a of [[14,14,17],[29,14,33],[16,20,17],[29,20,31],[16,27,17],[29,27,31]])span(...a);
 for(let x of [7,22,38]){
  steps(x,16,3);steps(x,22,3)
 }
 floorArea(17,31,29,31);
 for(let x=17;x<30;x++)tile(x,31);
 plate(272,493,16,7,copper);plate(464,493,16,7,copper);

 // Painted steel conduits carry restored current across the terraces.
 function duct(x,y,u,v){
  const vert=x===u,len=max(abs(x-u),abs(y-v));
  for(const [off,s,col] of [[-3,7,grape],[-2,5,brown],[-1,3,online?cyan:'#b86647'],[0,1,online?ice:'#ec9965']]){
   r(x+(vert?off:0),y+(vert?0:off),vert?s:len,vert?len:s,col)
  }
  for(let j=9;j<len;j+=23){
   const l=x+(vert?0:j),m=y+(vert?j:0);
   r(l-(vert?4:1),m-(vert?1:4),vert?9:3,vert?3:9,coal);
   r(l-(vert?3:0),m-(vert?0:3),vert?7:1,vert?1:7,gold);
   if(online){spark(l,m);glow(l,m,15,'#49eaff77')}
  }
 }
 for(let x of [136,632])duct(x,203,x,239);
 duct(136,239,632,239);
 for(const y of [331,446])duct(140,y,630,y);
 for(const x of [354,397])duct(x,190,x,507);
 for(const x of [136,632]){duct(x,289,x,346);duct(x,402,x,456)}
 function medallion(x,y,s){
  for(let k=0;k<7;k++){
   const a=s-2*k;oval(x,y,a,round(a*.72),[ink,red,honey,brown,ink,online?cyan:gold,navy][k])
  }
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4,u=x+round((s-5)*Math.cos(a)),v=y+round((s-5)*.72*sin(a));
   r(u-2,v-2,4,4,ink);r(u-1,v-1,2,2,flux)
  }
  bolt(x,y,2,power)
 }
 medallion(376,428,32);medallion(376,327,23);
 function arch(x,y,w,h,k,col){
  r(x-w,y-h+5,w*2, h-5,k);r(x-w+3,y-h+2,w*2-6,4,k);r(x-w+7,y-h,w*2-14,3,k);
  r(x-w+3,y-h+7,w*2-6,h-7,col);r(x-w+5,y-h+5,w*2-10,4,col)
 }
 function windowPane(x,y,tall=false){
  const l=tall?20:14;
  plate(x-7,y-l,14,l,copper);r(x-5,y-l+2,10,l-5,ink);
  const on=n(4)===0||online;
  const tint=online?cyan:gold;
  for(let a of [-4,1]){
   r(x+a,y-l+3,3,l-8,on?tint:blue);
   r(x+a,y-l+4,3,4,on?cream:azure)
  }
  r(x-4,y-l+8,8,1,ink);if(on)glow(x,y-8,14,online?'#7bf9ff9a':'#ffc46180')
 }
 function roof(x,y,a,b,p){
  for(let i=0;i<b;i++){
   const t=round(a*.58+i*a*.42/b),j=i%7;
   r(x-t-2,y+i,4+2*t,1,ink);
   r(x-t,y+i,2*t,1,p[j===0?3:j===5||j===6?1:2]);
   for(let l=-2;l<=2;l++){
    const m=x+round(l*t*.34);r(m-2,y+i,4,1,p[1]);r(m-1,y+i,2,1,p[3]);
   }
   r(x-t,y+i,4,1,honey);r(x+t-4,y+i,4,1,rust)
  }
  plate(x-a-2,y+b,a*2+4,6,p);
  const z=round(a*.6);plate(x-z,y-3,2*z,5,copper)
 }
 function house(x,y,a,high=false,style=0){
  const b=high?44:32,title=y-b;
  oval(x,y-1,a+4,5,grape);
  plate(x-a,y-b,2*a,b,copper);
  r(x-a+3,title+2,a*2-6,b-6,style===1?'#a45a48':'#606080');
  for(let t=title+7;t<y-3;t+=4)r(x-a+2,t,2*a-4,1,style===1?'#853b3b':slate);
  for(let u of [x-a+1,x+a-6]){
   plate(u,title,5,b,copper);plate(u-1,y-9,7,9,metal)
  }
  for(let i of [-1,1])windowPane(x+(a-12)*i,y-7,high);
  if(a>=24){
   arch(x,y-1,9,22,ink,navy);r(x-4,y-17,9,16,brown);
   r(x-3,y-15,7,5,online?cyan:gold);r(x,y-15,1,6,ink);r(x+2,y-8,2,2,gold);
   plate(x-11,y-4,22,6,metal)
  }
  const v=title-(high?30:21),p=style===1?copper:aqua;
  const pipe=x+(style===0?1:-1)*(a-10);
  plate(pipe-6,v-10,12,30,metal);plate(pipe-8,v-11,16,7,copper);
  r(pipe-5,v-12,10,2,ink);
  roof(x,v,a+3,title-v,p);
  if(high){
   plate(x-12,title-17,24,23,p);oval(x,title-6,10,10,ink);oval(x,title-6,8,8,gold);
   oval(x,title-6,7,7,navy);bolt(x,title-6,1,online?cyan:cream)
  }
 }
 function tree(x,y,s){
  oval(x,y-1,13,5,grape);
  plate(x-9,y-11,18,12,copper);r(x-2,y-21,4,16,brown);
  for(let j=0;j<3;j++){
   let w=s-j*3;
   for(let i=0;i<w+4;i++){
    const z=y-23-j*8+i;
    r(x-i,z,2*i+1,1,ink);if(i>1)r(x-i+1,z,2*i-1,1,i<w?'#206155':'#1b4148');
    if(i>2&&i<w+2)r(x-i+2,z,1+floor(i*.79),1,i%4?'#50a26b':'#8ed573')
   }
   for(let i=0;i<w;i+=4)r(x-i-1,y-23-j*8+i,3,2,'#a6d975')
  }
 }
 function lamp(x,y){
  oval(x,y-1,7,3,grape);plate(x-3,y-27,7,28,copper);plate(x-5,y-8,11,8,metal);
  plate(x-6,y-34,13,15,copper);r(x-4,y-32,9,10,honey);r(x-2,y-30,5,8,cream);
  plate(x-8,y-36,17,6,copper);r(x-2,y-39,5,4,ink);r(x-1,y-38,3,3,gold);
  glow(x,y-27,22,'#ffb542aa');spark(x,y-28)
 }
 for(let x of [72,200,313,440,568,696])house(x,289,x===313||x===440?20:25,false,x===200||x===568?1:0);
 for(let x of [187,580])house(x,399,26,true,0);
 for(let x of [102,247,308,444,523,665])house(x,399,19,false,1);
 for(const x of [65,204,555,698])tree(x,212,10);
 // Bright market awnings, planters and two street banners pick out the shops.
 for(const x of [72,696,187,580]){
  const y=x===72||x===696?266:376;
  r(x-23,y,47,9,ink);
  for(let j=-4;j<=4;j++){
   const u=x+j*5-2,z=j%2===0;
   r(u,y+1,5,6,z?red:gold);r(u,y+2,4,3,z?'#ff8061':cream);
   r(u+1,y+7,3,2,z?rust:honey)
  }
 }
 for(const x of [294,437]){
  const d=x===294?1:-1;
  plate(x-2,342,5,52,copper);r(x-2,345,21,3,ink);
  for(let j=0;j<=17;j++){
   const u=x+2+j,len=20+round(abs(8-j)*.5);
   r(u,348,1,len,ink);r(u,348,1,len-1,gold);
   if(j>0&&j<17)r(u,350,1,len-5,d>0?navy:rust)
  }
  bolt(x+10,359,1,cream)
 }
 for(const [x,y] of [[60,285],[224,287],[698,287],[324,398],[430,398],[111,492],[623,492],[301,574],[452,574]]){
  plate(x-10,y-8,20,8,copper);
  for(let j=-8;j<9;j+=3){
   const v=y-9-n(3);r(x+j,v,3,4,'#3a8c69');r(x+j-1,v,2,2,'#aadb70');r(x+j,v-2,3,2,n(2)?'#fc898d':cream)
  }
 }

 for(const [x,y] of [[79,330],[242,331],[532,333],[698,331],[95,472],[232,477],[534,476],[661,473],[298,475],[452,475]])tree(x,y,9);
 for(let x of [104,168,344,408,600,664]){lamp(x,240);lamp(x,346)}
 for(let x of [311,441])lamp(x,455);
 function cable(x,y,u,v,bow,live=false){
  const len=max(abs(u-x),abs(v-y));
  for(let i=0;i<=len;i++){
   const t=i/len,l=round(x+(u-x)*t),a=round(y+(v-y)*t+bow*4*t*(1-t));
   r(l,a,2,3,ink);r(l,a,2,1,online&&live?power:ash);
   if(i%29===12){
    r(l-2,a-1,5,4,ink);r(l-1,a,3,2,honey);
    if(live&&online){glow(l,a,10,lens);spark(l,a)}
   }
  }
 }
 for(const s of [-1,1]){
  const x=s<0?136:632,b=376+65*s;
  cable(Math.min(x,b),139,Math.max(x,b),139,28,true);
  cable(Math.min(x,b),135,Math.max(x,b),135,16);
  cable(Math.min(x,b),149,Math.max(x,b),149,27,true)
 }
 function coil(x,y){
  oval(x,y,29,8,grape);plate(x-26,y-15,53,16,metal);
  plate(x-18,y-42,37,34,copper);r(x-15,y-34,31,18,navy);
  for(let j=-11;j<=12;j+=6){
   r(x+j-1,y-32,4,14,ink);r(x+j,y-31,2,12,power)
  }
  r(x-2,y-92,5,56,ink);r(x-1,y-91,2,48,cream);
  for(let i=0;i<5;i++){
   const a=16-i*2,v=y-40-i*7;
   oval(x,v,a,6,ink);oval(x,v-1,a-1,4,honey);oval(x,v-2,a-2,2,power);
   r(x-a+4,v-4,a-2,2,cream)
  }
  for(const s of [-1,1]){
   let u=x+s*23;
   plate(u-4,y-53,9,45,metal);
   line(u-1,y-52,x+s*14,y-61,ink,4);line(u,y-52,x+s*14,y-61,honey,2);
   plate(u-6,y-36,13,6,copper)
  }
  plate(x-28,y-9,57,10,copper);stripe(x-19,y-6,40);
  for(let i=0;i<13;i++){
   const z=min(i,12-i);
   r(x-z-1,y-95+i,2*z+3,2,ink);r(x-z,y-95+i,2*z+1,1,power);r(x,y-95+i,z+1,1,ice)
  }
  glow(x,y-88,23,lens);glow(x,y-54,29,lens);spark(x,y-85);
 }
 for(const x of [136,632])coil(x,207);
 floorArea(7,11,9,12,0);floorArea(38,11,40,12,0);

 // The station clock sits above two turbines and the open service entrance.
 function station(x,y){
  for(const s of [-1,1]){
   const u=x+65*s;
   plate(u-12,y-93,25,95,copper);
   plate(u-9,y-121,19,53,metal);plate(u-12,y-122,25,9,copper);
   for(let j=0;j<4;j++)plate(u-10,y-84-j*8,21,6,aqua);
   r(u-3,y-144,7,24,ink);r(u-1,y-141,3,21,cream);
   r(u-2,y-145,5,5,power);glow(u,y-143,17,lens);
   for(let j=0;j<3;j++)plate(u-17,y-95+j*33,35,9,metal);
   for(let v=y-84;v<y-8;v+=11){
    r(u-8,v,17,7,ink);r(u-6,v+1,13,4,online?power:rust);r(u-6,v+1,6,1,flux)
   }
  }
  plate(x-60,y-70,120,71,metal);
  roof(x,y-95,59,28,aqua);
  for(let i=0;i<4;i++)plate(x-27+i*15,y-110,10,30,copper);
  arch(x,y,28,120,ink,brown);
  arch(x,y,25,115,honey,navy);
  plate(x-21,y-115,42,15,aqua);
  plate(x-12,y-127,24,14,copper);
  r(x-2,y-155,5,30,ink);r(x-1,y-154,2,26,cream);
  for(let i=0;i<4;i++)plate(x-7,y-148+i*6,15,5,aqua);
  glow(x,y-154,38,lens);r(x-2,y-155,5,5,power);
  for(const [a,k] of [[23,ink],[21,honey],[19,cream],[17,brown],[16,ink],[13,navy]])oval(x,y-78,a,a,k);
  for(let i=0;i<12;i++){
   const t=i*Math.PI/6;
   r(x+round(Math.cos(t)*15)-1,y-79+round(sin(t)*15),3,2,gold)
  }
  bolt(x-1,y-78,2,power);glow(x,y-78,30,lens);spark(x,y-78);
  for(let s of [-1,1]){
   const u=x+s*43;
   plate(u-14,y-57,29,54,copper);
   for(let j=0;j<3;j++)r(u-10+j*8,y-54,5,17,online?cyan:gold);
   for(const [a,k] of [[16,ink],[14,tin],[12,slate],[11,ink],[4,honey]])oval(u,y-23,a,a,k);
   for(let j=0;j<6;j++){
    const t=Math.PI*j/3;
    line(u+round(Math.cos(t)*4)-1,y-24+round(sin(t)*4),u+round(Math.cos(t+.43)*9)-1,y-24+round(sin(t+.43)*9),online?cyan:slate,3)
   }
   plate(x+s*24-4,y-62,9,60,copper);
   r(x+s*24-1,y-57,3,48,power);
   glow(u,y-36,23,lens)
  }
  plate(x-27,y-53,54,12,metal);stripe(x-19,y-49,39);
  arch(x,y,20,44,ink,ash);
  arch(x,y,16,40,ink,'#0c1129');
  r(x-12,y-30,2,26,flux);r(x+10,y-30,2,26,flux);
  r(x-9,y-31,18,2,flux);
  for(let i=0;i<3;i++)plate(x-17-3*i,y-10+4*i,34+6*i,6,metal)
 }
 station(376,191);floorArea(18,11,28,11,0);
 // Short cog railway. At either side a stairway joins the lower platform.
 const X=360;
 for(let k=0;k<2;k++){
  const y=521+k*17;
  r(0,y,w,6,ink);r(0,y,w,2,tin);
  for(let x=0;x<w;x+=13){
   r(x,y-2,4,10,ink);r(x+1,y-1,2,7,slate)
  }
 }
 for(let y=520;y<541;y+=18)for(let u=0;u<w;u+=26){
  r(u,y,26,2,ink);r(u,y,26,1,tin);
  if(y===538){line(u,y,u+13,y+13,ink,2);line(u+13,y+13,u+26,y,ink,2)}
 }
 for(const x of [14,30])steps(x,31,3);
 for(let u=0;u<2;u++){
  const x=X+(u?37:-37),y=543;
  for(const s of [-1,1]){
   oval(x+s*23,y-4,6,6,ink);oval(x+s*23,y-4,4,4,ash);oval(x+s*23,y-4,2,2,ink)
  }
  plate(x-36,y-31,73,26,aqua);plate(x-34,y-36,69,9,copper);
  r(x-33,y-13,66,3,gold);r(x-32,y-11,64,1,red);
  for(let k=-2;k<=2;k++){
   if(u&&k<0)continue;
   const a=x+k*13;
   r(a-5,y-25,11,10,ink);r(a-4,y-24,9,8,online?cyan:honey);
   r(a-4,y-24,8,4,cream);r(a+1,y-24,1,8,ink)
  }
  if(u){
   plate(x-28,y-27,15,24,metal);r(x-26,y-25,11,22,ink);r(x-24,y-24,7,20,brown);
   plate(x-30,y-5,19,6,copper)
  }
 }
 plate(X-99,520,27,18,copper);plate(X-94,509,12,16,metal);plate(X-96,507,16,5,copper);
 r(X-101,524,5,8,cream);glow(X-98,529,20,'#ffc462ad');
 plate(X-104,537,33,6,metal);r(X+75,530,4,5,power);glow(X+76,532,16,lens);
 for(const x of [253,500])for(let j=0;j<11;j++){
  r(x+j-5,502-Math.floor(abs(j-5)*.8),1,3,gold)
 }
 for(let j=0;j<5;j++){
  const x=354+j*11;r(x,549,5,2,online?cyan:gold)
 }
 for(let x of [252,500])lamp(x,571);
 // House foundations and corner planters are solid. The paving defines all other barriers.
 for(const x of [3,4,5,11,12,13,18,19,20,26,27,28,34,35,36,42,43,44])ground[18][x]=0;
 for(const [x,y] of [[4,13],[12,13],[34,13],[43,13],[4,20],[15,20],[33,20],[43,20],[5,29],[14,29],[33,29],[41,29],[18,29],[28,29],[15,35],[31,35],[19,28],[27,28]])ground[y][x]=0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!ground[j][i])blocked.add(i+','+j);
 c.putImageData(page,0,0);
 for(const [u,v,a,k] of lights){
  const grad=c.createRadialGradient(u,v,0,u,v,a);
  grad.addColorStop(0,k);grad.addColorStop(1,'#c2fffb00');c.fillStyle=grad;c.fillRect(u-a,v-a,a*2,a*2)
 }
 return {W,H,cv,blocked,surf,decor:[]}
}
;

// ── relay-land.js ──
'use strict';
// The station floor and the summit share their copperwork. The mask for
// each state is laid out with the floor tiles, before adding the machinery.
function buildGrid(online=false){return skyworks(false,online)}
function buildSummit(){return skyworks(true,true)}
function skyworks(peak,power){
 const W=peak?23:37,H=peak?22:32,w=W*16,h=H*16,X=w/2;
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),img=c.createImageData(w,h);
 const buf=new Uint32Array(img.data.buffer),ink=new Uint8Array(4),word=new Uint32Array(ink.buffer),pal={};
 const {sin,cos,round,floor,ceil,max,min,abs,sqrt}=Math;
 function pixel(col){
  const tone=parseInt(col.slice(1),16);
  ink[0]=tone>>>16;ink[1]=tone>>>8;ink[2]=tone;ink[3]=255;
  return pal[col]=word[0]
 }
 function r(x,y,a,b,col){
  const l=round(x),v=round(y),stop=min(h,v+round(b)),L=max(0,l),R=min(w,l+round(a));
  if(L>=R)return;
  const tone=pal[col]??pixel(col);
  for(let j=max(0,v);j<stop;j++)buf.fill(tone,j*w+L,j*w+R)
 }
 let rng=prng(peak?730:2348);
 const n=a=>floor(rng()*a),pick=list=>list[n(list.length)];
 const blocked=new Set(),surf=[],lights=[],walk=new Map();
 const dark='#11152b',voidInk='#0a0e21',coal='#222541',iron='#393655',tin='#585780',rim='#939dc3',silver='#c6dbed',
  ruby='#a73d3e',rust='#6b3544',brass='#b15b3e',copper='#ec8d45',gold='#ffca5b',white='#fff7d3',
  teal='#176594',blue='#229bd0',ice='#54ebff',pale='#d2ffff',
  rail=power?blue:rust,light=power?ice:gold,shine=power?pale:white;
 function glow(x,y,a,k){
  lights.push([x,y,a,k])
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const m=round(a*sqrt(1-(j/(b+.28))**2));
   r(x-m,y+j,2*m+1,1,col)
  }
 }
 function line(x,y,u,v,a,col){
  const len=max(1,ceil(max(abs(u-x),abs(v-y))));
  for(let j=0;j<=len;j++)r(x+(u-x)*j/len,y+(v-y)*j/len,a,a,col)
 }
 function panel(x,y,a,b,col,edge=rim){
  r(x,y,a,b,dark);r(x+1,y+1,a-2,b-2,col);r(x+1,y+1,a-2,1,edge);r(x+1,y+1,1,b-3,edge);r(x+1,y+b-3,a-2,2,coal)
 }
 function stud(x,y){
  r(x-1,y-1,4,4,dark);r(x,y,2,2,tin);r(x,y,2,1,silver)
 }
 function flash(x,y,s,k){
  for(let j=0;j<16;j++){
   const u=j<8?2-j*.85:1-(j-8)*.85,b=j<8?5:6-(j-8)*.5;
   r(x+u*s,y+(j-8)*s,b*s,s,k)
  }
 }
 function lamp(x,y,lit=power){
  panel(x-6,y-4,13,9,lit?teal:rust,lit?ice:copper);
  r(x-4,y-2,9,4,lit?ice:gold);r(x-3,y-1,7,2,lit?pale:white);
  glow(x,y,lit?25:19,lit?'#02a8ed99':'#f369228b');
  surf.push([x,y-2,rng()*6.28])
 }
 function wire(x,y,u,v,sag,thick,color){
  const step=ceil(abs(u-x));
  let a=x,b=y;
  for(let i=1;i<=step;i++){
   const t=i/step,xx=x+(u-x)*t,yy=y+t*(v-y)+4*sag*t*(1-t);
   line(a,b,xx,yy,thick,color);a=xx;b=yy
  }
 }
 function pipe(x,y,len,up,cold=false){
  const q=(a,b,l,d,k)=>up?r(x+b,y+a,d,l,k):r(x+a,y+b,l,d,k);
  const m=cold?tin:brass;
  q(0,-5,len,11,dark);q(0,-4,len,8,cold?iron:rust);
  q(0,-4,len,5,m);q(0,-3,len,2,cold?rim:copper);q(0,-3,len,1,cold?silver:gold);
  for(let j=1;j<len-5;j+=31){
   q(j,-7,6,15,dark);q(j+1,-6,4,12,iron);q(j+1,-4,4,7,tin);q(j+1,-4,4,2,rim);q(j+2,-3,2,3,dark)
  }
 }
 function arc(path,big){
  let dots=[];
  for(let j=1;j<path.length;j++){
   const [x,y]=path[j-1],[u,v]=path[j];
   const ct=max(1,round(Math.hypot(x-u,y-v)/5));
   for(let t=0;t<ct;t++)dots.push([x+(u-x)*t/ct+(t?n(5)-2:0),y+(v-y)*t/ct+(t?n(3)-1:0)])
  }
  dots.push(path.at(-1));
  for(const [sz,k] of [[big?5:3,'#3c65de'],[big?3:2,ice],[big?2:1,pale]]){
   for(let j=1;j<dots.length;j++){
    const [x,y]=dots[j-1],[u,v]=dots[j],a=floor(sz/2);
    line(x-a,y-a,u-a,v-a,sz,k)
   }
  }
 }
 function grass(x,y,len){
  for(let j=0;j<len;j++){
   const u=x+n(len),v=y+n(6),q=n(9)+2;
   line(u,v,u+n(8)-4,v-q,2,'#153445');
   line(u+1,v-1,u+n(8)-3,v-q+1,1,pick(['#2d6461','#427d72','#255060']))
  }
 }
 // The lowest layer seen between catwalks is a reinforced machine pit.
 function pit(){
  r(0,0,w,h,voidInk);
  for(let x=0;x<w;x+=48){
   for(let y=10;y<h;y+=38){
    panel(x,y,47,37,dark,coal);
    for(let j=0;j<5;j++)r(x+8,y+6+4*j,30,2,voidInk)
   }
   for(let y=0;y<498;y+=90){
    line(x,y,x+45,y+68,4,coal);line(x,y,x+46,y+68,1,iron)
   }
  }
  for(const x of [12,45,203,233,347,368,544,570]){
   panel(x-7,138,15,h-136,iron,tin);r(x-3,140,8,h,coal);
   for(let j=0;j<12;j++){panel(x-10,158+31*j,21,8,iron,tin);stud(x,160+31*j)}
  }
  for(const y of [166,181,372,430,474,491]){
   pipe(0,y,w,false,y!==181&&y!==491);
   if(y===181)for(let x=8;x<w-5;x+=33)r(x,y-1,26,1,power?ice:gold)
  }
  for(const x of [221,371])for(const y of [225,365]){
   oval(x,y,35,28,voidInk);oval(x,y,32,25,iron);oval(x,y,29,22,dark);
   for(let i=0;i<7;i++){
    const a=i*.898;
    for(let j=4;j<28;j++){
     const k=a+j*.025;
     r(x+cos(k)*j-4,y+sin(k)*j*.76-3,7,6,coal)
    }
   }
   oval(x,y,8,6,iron);oval(x,y,4,3,tin)
  }
  for(let i=0;i<400;i++)r(n(w),n(h),1+n(3),1,pick([iron,coal,tin]));
  // West and east bays. Broken windows look onto the peaks.
  for(let x=0;x<w;x+=64){
   panel(x,0,64,143,iron,tin);
   for(let y=0;y<143;y+=12)r(x,y,64,2,coal)
  }
  for(const x of [16,88,160,368,440,512]){
   panel(x,16,65,90,dark,rim);panel(x+4,20,57,82,iron);
   for(let y=0;y<69;y++)r(x+8,24+y,49,1,['#34335d','#595088','#7664a6','#908cc4','#bbacc6'][floor(y/14)]);
   for(let j=0;j<49;j++){
    const m=16+round(12*sin((x+j)*.10))+n(3);
    r(x+8+j,94-m,1,m,iron);r(x+8+j,94-m,1,2,tin)
   }
   for(let j=0;j<12;j++){
    const u=x+11+n(43),v=29+n(46);
    line(u,v,u-2,v+5,1,'#c4ade6')
   }
   for(let j=0;j<2;j++){
    const u=x+8+n(3)*17,v=24+n(3)*24;
    for(let i=0;i<14;i++)r(u+i,v+1+n(4),1,10+n(9),coal);
    line(u+2,v+1,u+6,v+7,1,silver);line(u+6,v+7,u+9,v+3,1,rim)
   }
   for(let j=0;j<3;j++){
    r(x+6+j*17,22,3,74,dark);r(x+7+j*17,22,1,74,iron);
    r(x+6,22+j*24,51,3,dark);r(x+6,22+j*24,51,1,tin)
   }
   panel(x,96,65,9,tin);glow(x+32,60,66,'#51349955')
  }
  for(const x of [6,80,153,225,367,440,513,586]){
   panel(x-6,0,13,163,iron);r(x-3,1,6,158,coal);
   for(let y=9;y<164;y+=34){panel(x-9,y,19,10,tin);stud(x-5,y+4);stud(x+4,y+4)}
   lamp(x,125)
  }
  pipe(0,111,w,false);pipe(0,138,w,false,true);
  for(let s of [-1,1]){
   for(let j=0;j<4;j++)wire(X+s*49,15+n(12),X+s*279,n(13),19+n(39),j%2+1,j===1?rust:dark);
   for(let j=0;j<6;j++)wire(X+s*55,127+n(10),X+s*(105+38*j),122+n(18),46+n(73),2,j===3?brass:dark);
   for(let j=0;j<5;j++)wire(X+s*58,320+n(15),X+s*(159+n(116)),284+n(30),102+n(61),3,j===2?rust:dark)
  }
  for(let i=0;i<13;i++){
   const u=n(w),v=8+n(50);
   for(let y=0;y<v;y+=6){r(u,y,3,5,dark);r(u+1,y+1,1,3,iron);r(u+1,y+5,1,2,coal)}
  }
 }
 function sky(){
  const ramp=['#191535','#28214f','#383170','#484589','#6559a6','#8477bd','#ab96d9','#f6abd4','#ffc6a4'];
  for(let i=0;i<9;i++)r(0,i*19,w,20,ramp[i]);
  r(0,170,w,h,'#7478ba');
  for(let i=0;i<6;i++){
   for(let x=-40;x<w+50;x+=n(28)+12){
    const u=n(36)+13,y=145+i*42+n(16);
    oval(x,y,u,10+n(9),'#f2cded');oval(x,y+4,u,10+n(9),'#c8bce8');
    oval(x,y+12,u+3,15+i,'#9f9ad8');oval(x-5,y+19,u,14,'#7478ba')
   }
  }
  for(const s of [-1,1]){
   for(let j=0;j<88;j++){
    const x=X+s*(80+n(111)),v=111+n(49);
    r(x,v,1,159-v,'#6e5e98')
   }
   for(let i=0;i<4;i++){
    const x=X+s*(33+n(139)),height=n(47)+12;
    for(let j=0;j<height;j++){
     const a=round(.58*j)+n(3),y=161-height+j;
     r(x-a,y,a*2,1,'#5d518d');r(x-a,y,a,1,'#756395');
     if(j<12)r(x-a,y,a,1,'#ded8fc')
    }
   }
   for(let x=0;x<146;x+=5){
    const a=85+n(4)+floor(17*cos(.07*x)-x*.25);
    for(let j=0;j<4;j++)oval(X+s*(185-x),a-j*13,12,8+n(5),['#917bc2','#5e579c','#3a366e','#262453'][j])
   }
   for(let i=0;i<3;i++){
    const x=X+s*(160-i*40),y=32+n(21);
    for(let j=0;j<4;j++)oval(x+j*5,y-j*9,37,15+n(13),['#514586','#342d61','#252142','#191535'][j])
   }
  }
  for(let i=0;i<189;i++){
   const x=n(w),y=n(158);
   line(x,y,x-2,y+5,1,y<55?'#484873':'#aaa7dd')
  }
  arc([[101,-3],[81,14],[103,12],[63,38],[74,50],[47,88],[71,90],[41,115]],true);
  arc([[61,45],[36,54],[29,67],[8,70]],false);
  arc([[285,0],[265,29],[281,25],[250,63],[265,64],[228,108]],true);
  arc([[260,49],[308,54],[332,74],[350,74],[356,98]],false);
  glow(85,39,66,'#188ee5ae');glow(270,41,65,'#167af399');
  glow(X,100,105,'#b190dba6')
 }
 if(peak)sky();else pit();

 const key=(x,y)=>x+','+y;
 function fill(x1,y1,x2,y2,style='deck',cut=0){
  for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
   if(min(x-x1,x2-x)+min(y-y1,y2-y)<cut)continue;
   walk.set(key(x,y),style)
  }
 }
 if(peak){
  fill(8,7,14,11,'deck',1);fill(5,10,17,18,'deck',2);
  fill(9,18,13,19);fill(10,20,12,20);
  for(const s of [-1,1]){
   // The outer cables are below the arena deck.
   for(let j=0;j<3;j++)wire(X+s*51,105+j*6,X+s*161,121,j*22+15,3,j===2?dark:iron);
   wire(X+s*51,211,X+s*162,218,86,5,dark)
  }
 }else{
  fill(14,5,22,8,'deck',1);
  if(power)fill(17,9,19,14,'bridge');
  fill(14,15,22,27,'deck',1);fill(16,27,20,28);fill(17,29,19,29);
  for(let j of [0,22]){
   fill(4+j,14,10+j,25,'deck',1)
  }
  for(let j of [11,23]){
   fill(j,17,j+2,19,'grate');fill(j,23,j+2,24,'grate')
  }
 }
 const has=(a,b)=>walk.has(key(a,b));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!has(x,y)){blocked.add(key(x,y));continue}
  if(!has(x,y+1)){
   const a=x*16,v=y*16;
   panel(a,v+13,17,16,iron);r(a+3,v+16,10,10,coal);
   line(a+2,v+24,a+10,v+16,3,tin);r(a,v+28,16,1,light);r(a,v+15,16,3,rust)
  }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const style=walk.get(key(x,y)),u=x*16,v=y*16;
  if(!style)continue;
  rng=prng(772*(1+x+y*W));
  if(style==='grate'||style==='bridge'){
   r(u,v,16,16,coal);
   for(let i=0;i<4;i++){
    const l=u+(style==='grate'?4*i:0),m=v+(style==='bridge'?4*i:0);
    r(l,m,style==='grate'?3:16,style==='grate'?16:3,style==='bridge'?teal:brass);
    r(l,m,style==='grate'?1:16,style==='grate'?16:1,style==='bridge'?silver:copper)
   }
   if(style==='bridge'&&x===18)for(let j=0;j<2;j++){
    line(u+3,v+5+j*7,u+7,v+1+j*7,2,ice);line(u+7,v+1+j*7,u+11,v+5+j*7,2,ice)
   }
  }else{
   r(u,v,16,16,'#34374e');
   const a=peak?pick(['#7679a0','#868ab4','#8089a7']):pick(['#575470','#565b7c','#676080']);
   r(u,v,15,15,a);r(u+1,v,14,1,peak?silver:rim);r(u,v+1,1,14,peak?rim:'#797a9b');
   for(let j=0;j<4;j++)r(u+2+n(10),v+2+n(11),1+n(3),1,n(3)?a:peak?'#7479a1':'#4c4966');
   if(!peak&&n(7)===1)for(let j=0;j<5;j++)r(u+10+n(4),v+2+n(9),1+n(3),1+n(2),pick(['#7d5257','#9a6052']));
   r(u+2,v+2,1,1,coal);r(u+13,v+12,1,1,coal)
  }
  for(const [a,b] of [[0,1],[0,-1],[1,0],[-1,0]]){
   if(has(x+a,y+b))continue;
   const l=u+(a===1?12:0),o=v+(b===1?12:0);
   r(l,o,a?4:16,b?4:16,dark);
   r(l+1,o+1,a?2:14,b?2:14,copper);
   for(let j=0;j<4;j++)r(l+(b?j*4:0),o+(a?j*4:0),a?4:2,b?4:2,dark);
   if(power)r(l,o,a?1:16,b?1:16,ice)
  }
 }
 rng=prng(956);
 function stairs(x,y){
  r(x-22,y,45,18,dark);
  for(let j=0;j<4;j++){
   r(x-20,y+4*j,41,3,tin);r(x-20,y+4*j,41,1,silver);r(x-12,y+4*j,25,1,light)
  }
  for(let s of [-1,1])panel(x+s*22-2,y-4,5,21,brass,copper)
 }
 function tower(x,y,a,short=false){
  // Porcelain insulator disks and copper solenoid windings.
  const top=y-a;
  oval(x,y,short?16:25,6,dark);
  panel(x-13,y-14,27,16,iron);panel(x-11,top+14,23,a-20,iron);
  r(x-8,top+17,6,a-25,tin);r(x-7,top+17,2,a-25,rim);
  r(x+3,top+17,6,a-25,dark);r(x+5,top+18,2,a-27,light);
  for(let j=0;j<4;j++){
   const z=top+14+j*6;
   oval(x,z,14,5,dark);oval(x,z-2,13,3,tin);oval(x,z-3,12,2,light)
  }
  for(let j=top+41;j<y-13;j+=7){
   oval(x,j,13,6,dark);oval(x,j-1,12,5,rust);oval(x,j-2,12,4,brass);
   oval(x,j-3,12,3,copper);oval(x,j-5,10,2,brass);r(x-7,j-2,4,2,gold);r(x+6,j-3,3,2,white)
  }
  for(const s of [-1,1]){
   const u=x+s*13;
   panel(u-3,y-18,7,16,iron);r(u-1,y-14,3,8,light)
  }
  panel(x-17,y-7,35,8,iron);lamp(x,y-5);
  panel(x-4,top+4,9,14,tin);r(x-1,top-11,3,18,dark);r(x,top-12,1,18,light);
  oval(x,top,10,10,dark);oval(x,top,9,9,brass);oval(x,top-2,8,6,gold);
  oval(x-2,top-3,3,3,white);glow(x,top,31,power?'#01b8ff87':'#ec641b65')
 }
 function ring(x,y,a,b){
  const layers=[dark,tin,rim,brass,gold,coal,iron,'#2d3656'];
  for(let i=0;i<layers.length;i++)oval(x,y,a-i*2,b-i,layers[i]);
  for(let i=0;i<12;i++){
   const t=2*Math.PI*i/12;
   stud(x-1+cos(t)*(a-6),y-1+sin(t)*(b-3));
   if(i%3===0)lamp(x+cos(t)*(a-5),y+sin(t)*(b-3))
  }
 }
 function machine(x,y){
  panel(x-42,y-19,85,22,iron);panel(x-38,y-76,77,67,coal);
  for(const s of [-1,1]){
   const u=x+s*32;
   panel(u-7,y-81,15,78,tin);r(u-3,y-74,6,63,iron);
   for(let i=0;i<8;i++)r(u-2,y-69+i*7,5,4,i<4&&!power?rust:light);
   panel(u-8,y-82,17,8,brass,gold);
   panel(u-9,y-11,19,11,brass,gold);stud(u-5,y-7);stud(u+3,y-7)
  }
  for(let j=0;j<7;j++){
   const a=y-68-j*6;
   oval(x,a,25,9,dark);oval(x,a-2,24,7,rust);oval(x,a-4,24,6,brass);oval(x,a-5,21,5,copper);
   r(x-15,a-1,8,2,gold);r(x+8,a-1,2,2,white);
   if(power)r(x-8,a+4,16,1,ice)
  }
  const u=y-39;
  for(const [a,k] of [[35,dark],[33,tin],[31,rim],[30,rust],[29,copper],[27,brass],[25,coal],[23,voidInk]])oval(x,u,a,a,k);
  for(let j=0;j<10;j++){
   const t=j*Math.PI*.2;
   stud(x+30*sin(t)-1,u+30*cos(t)-1);
   for(let a=7;a<23;a++){
    const m=t+.028*a;
    r(x+sin(m)*a-1,u+cos(m)*a-2,4,4,power?teal:iron);
    r(x+sin(m-.1)*a-1,u+cos(m-.1)*a-1,2,2,power?ice:rim)
   }
  }
  oval(x,u,12,12,dark);oval(x,u,10,10,power?teal:rust);
  flash(x+1,u,1,light);glow(x,u,42,power?'#27aaff91':'#ff721344');
  lamp(x,y-4);grass(x-44,y-3,13)
 }
 function elevator(x,y){
  panel(x-47,y-80,95,81,tin);
  panel(x-38,y-69,77,68,brass,gold);panel(x-34,y-66,69,66,coal);
  r(x-27,y-61,55,60,voidInk);
  for(let s of [-1,1]){
   const a=x+s*38;
   panel(a-6,y-69,13,64,tin);r(a-4,y-65,8,57,coal);
   for(let j=0;j<8;j++)r(a-2,y-63+j*7,5,5,light);
   panel(a-9,y-10,19,10,iron);lamp(a,y-6);
   if(!power){
    const u=x+s*13-12;
    panel(u,y-59,25,59,iron);
    for(let j=0;j<3;j++)r(u+4+j*7,y-56,2,52,tin);
    for(let j=0;j<3;j++){
     const k=y-38+j*6;
     line(u,k,u+14,k+4,3,gold);line(u+14,k+4,u+23,k,3,copper)
    }
   }else{
    for(let j=0;j<6;j++)r(x+s*21,y-54+8*j,2,5,teal)
   }
  }
  panel(x-46,y-80,93,14,iron);
  for(let j=0;j<2;j++){
   line(x-7,y-73+j*4,x,y-78+j*4,2,light);line(x,y-78+j*4,x+7,y-73+j*4,2,light)
  }
  if(power){
   for(let j=0;j<8;j++)r(x-23,y-3*j-3,47,2,['#3d96bc','#2475a5','#30548b','#284a7a','#234166','#1b3157','#162b49','#13213e'][j]);
   glow(x,y-24,61,'#147ecc95')
  }
 }
 function board(x,y,record){
  const a=record?20:34;
  panel(x-a,y-32,2*a+1,33,iron);r(x-a+3,y-9,2*a-5,7,dark);
  panel(x-a+1,y-19,2*a-1,11,tin);
  for(let i=x-a+6;i<x+a-3;i+=8){r(i,y-15,5,3,dark);r(i,y-16,4,2,pick([gold,copper,ice,ruby]))}
  panel(x-a+3,y-41,2*a-5,23,brass,copper);
  r(x-a+6,y-38,2*a-11,17,voidInk);
  if(record){
   for(let k=-4;k<=4;k++){const m=1+n(6);r(x+3*k,y-29-m,2,2*m,gold)}
   r(x-7,y-6,15,2,ruby)
  }else{
   for(let s of [-1,1]){
    const u=x+s*18;
    panel(u-6,y-36,13,14,iron);
    for(let j=0;j<3;j++)r(u-4,y-33+3*j,9,2,j===2||power?light:rust)
   }
   flash(x+1,y-29,1,light);lamp(x,y-5)
  }
  glow(x,y-26,35,record?'#ffc84565':power?'#00a2ff99':'#ff762851')
 }

 if(peak){
  ring(X,217,81,53);
  for(let j=0;j<3;j++){
   const a=38-j*2;
   for(let m=0;m<180;m++)r(X+a*sin(.035*m),217+.75*a*cos(.035*m),2,2,[blue,ice,teal][j])
  }
  flash(X+2,217,3,gold);
  stairs(X,143);stairs(X,300);stairs(X,319);
  for(const s of [-1,1]){
   tower(X+s*83,148,95);
   tower(X+s*116,255,103);
   tower(X+s*70,308,64,true);
   arc([[X+s*82,41],[X+s*70,15],[X+s*40,34],[X+s*26,20],[X+s*10,-1]],false);
   arc([[X+s*116,141],[X+s*136,120],[X+s*117,98],[X+s*145,67],[X+s*138,55],[X+s*181,28]],true);
   for(let j=0;j<36;j++)surf.push([X+s*(49+n(132)),21+n(250),rng()*6.28])
  }
  for(let j=8;j<=14;j++)for(let y=7;y<=8;y++)blocked.add(key(j,y))
 }else{
  for(const s of [-1,1]){
   tower(X+s*65,137,95);
   tower(X+s*253,288,124);
   tower(X+s*104,457,112);
   tower(X+s*39,468,72);
   for(let i=0;i<4;i++){
    grass(X+s*(214+n(38)),300+i*32,15);
    grass(X+s*(40+n(36)),303+i*34,11)
   }
   if(power){
    arc([[X+s*253,153],[X+s*248,113],[X+s*198,134],[X+s*200,117],[X+s*125,157],[X+s*130,138],[X+s*65,82]],true);
    for(let j=0;j<7;j++){
     const a=143+j*18;
     r(X+s*26-3,a,6,14,teal);r(X+s*26-1,a,2,14,pale);
     glow(X+s*26,a,23,'#159aff91')
    }
   }
   for(const x of [X+s*89,X+s*136]){
    lamp(x,267);lamp(x,317);lamp(x,362);lamp(x,396)
   }
   for(let j=0;j<30;j++)surf.push([X+s*(66+n(207)),127+n(307),rng()*6.28]);
   machine(X+s*176,271)
  }
  elevator(X,111);
  board(X,319,false);board(136,383,true);
  stairs(X,428);stairs(X,463);
  for(let j=0;j<3;j++){
   const x=450+j*14,y=376+n(8);
   panel(x,y,14,14,rust,copper);line(x+2,y+2,x+9,y+9,2,brass);line(x+10,y+2,x+2,y+10,2,copper)
  }
  for(const [a,b,d,e] of [[14,5,22,6],[4,14,10,16],[26,14,32,16],[16,17,20,19],[7,21,9,23],[28,24,30,24]])
   for(let i=a;i<=d;i++)for(let j=b;j<=e;j++)blocked.add(key(i,j))
 }
 c.putImageData(img,0,0);
 c.save();c.globalCompositeOperation='lighter';
 for(const [x,y,a,col] of lights){
  const grad=c.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,col);grad.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=grad;c.fillRect(x-a,y-a,a*2,a*2)
 }
 c.restore();
 return {W,H,cv,blocked,decor:[],surf}
}
;

// ── voltage.js ──
'use strict';
// The disk in each wing spins inside a stationary gold rim. Draw each pose
// on a pixel grid once, then reuse it for both the map and encounter view.
const {drawRaptor,drawThunder}=(()=>{
 const cache=new Map(),ink={
  k:'121229',n:'24213b',s:'403d5e',m:'646285',l:'9591ac',p:'ccc6d6',w:'fff3ec',W:'ffffff',
  a:'08354f',b:'125f87',c:'118ec1',d:'22cbd6',e:'9dfcfb',
  g:'8a4226',o:'cf721e',y:'f5af11',Y:'ffdc16',L:'fff376',H:'fffdd8',
  r:'671d3b',R:'ca3452',u:'ff7783',h:'be9282',i:'efd2ac',I:'fff1d0'
 };
 const rgba=Object.create(null);
 for(const [key,value] of Object.entries(ink)){
  const n=parseInt(value,16);
  rgba[key]=[n>>16,(n>>8)&255,n&255,255]
 }
 function render(w,h,painter,args){
  const canvas=tileCanvas(w,h),ctx=canvas.getContext('2d');
  const rows=Array.from({length:h},()=>Array(w));
  let dx=0,dy=0;
  const shift=(x=0,y=0)=>{dx=x;dy=y};
  function dot(k,x,y){
   x=Math.round(x+dx);y=Math.round(y+dy);
   if(x>=0&&x<w&&y>=0&&y<h)rows[y][x]=k
  }
  function line(k,...a){
   for(let j=2;j<a.length;j+=2){
    const x=a[j-2],y=a[j-1],u=a[j],v=a[j+1],n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++)dot(k,x+(u-x)*i/n,y+(v-y)*i/n)
   }
  }
  function fill(k,...a){
   const yy=a.filter((_,i)=>i%2),end=Math.max(...yy);
   for(let y=Math.min(...yy);y<end;y++){
    const cut=[];
    for(let j=0;j<a.length;j+=2){
     const p=(j+2)%a.length;
     if((a[j+1]>y)===(a[p+1]>y))continue;
     cut.push(Math.round(a[j]+(y-a[j+1])*(a[p]-a[j])/(a[p+1]-a[j+1])))
    }
    cut.sort((x,y)=>x-y);
    for(let j=0;j<cut.length;j+=2)for(let x=cut[j];x<=cut[j+1];x++)dot(k,x,y)
   }
   line(k,...a,a[0],a[1])
  }
  function rim(k,...a){fill(k,...a);line('k',...a,a[0],a[1])}
  function art(x,y,...pattern){
   pattern.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')dot(row[i],x+i,y+j)})
  }
  painter({dot,line,fill,rim,art,shift},...args);
  // Write the whole stamp at once so a new pose doesn't stall movement.
  const pixels=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const color=rows[y][x]||((rows[y-1]?.[x]||rows[y+1]?.[x]||rows[y][x-1]||rows[y][x+1])?'k':null);
   if(color)pixels.data.set(rgba[color],4*(y*w+x))
  }
  ctx.putImageData(pixels,0,0);
  return canvas
 }
 function stamp(c,x,y,w,h,flip,id,painter,...args){
  const tag=id+args.join(':');
  if(!cache.has(tag))cache.set(tag,render(w,h,painter,args));
  c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));
  if(flip)c.scale(-1,1);
  c.drawImage(cache.get(tag),-(w>>1),1-h);c.restore()
 }
 function raptor({dot,line,fill,rim,art,shift},frame){
  const t=frame*Math.PI/16;
  const bob=Math.round(1.4*Math.sin(t)),tilt=Math.round(Math.cos(t)*2),reach=Math.round(Math.sin(t+.7)*2);
  const charged=frame>=24&&frame<28;
  function turbine(x,y,r,far){
   for(let j=-r-1;j<=r+1;j++)for(let i=-r-1;i<=r+1;i++){
    const d=Math.hypot(i,j),angle=Math.atan2(j,i);
    const blade=(angle/Math.PI*3+12+d*.085+(far?-frame:frame)/4)%1;
    const metal=far?'knssmmp':'knssmmlpw';
    let color=metal[Math.floor(blade*metal.length)];
    if(d>r+1)continue;
    if(d>r-.15)color='k';
    else if(d>r-1.6)color=charged?'H':i+j<0?'L':'y';
    else if(d>r-2.2)color='n';
    if(d<2.9)color=d>2?'k':i+j>0?'y':'L';
    dot(color,x+i,y+j)
   }
   dot('W',x-1,y-1)
  }
  function wing(far){
   const cx=far?32:62,cy=(far?24:23)+bob,scale=far ? .74 : 1;
   function points(a){
    return a.map((v,i)=>i%2?Math.round(cy+(v-23)*scale+(a[i-1]-62)*tilt/40):Math.round(cx+(v-62)*scale*(far?-1:1)))
   }
   const pen=(f,k,...a)=>f(k,...points(a));
   pen(rim,'s',42,48,49,39,52,23,56,17,66,12,85,7,73,18,66,29,56,42,48,49);
   pen(fill,'n',44,47,53,33,56,22,62,29,58,33,54,41);
   pen(line,'l',44,43,50,37,53,23,57,17,65,13,78,9);
   pen(fill,'Y',46,43,55,28,53,36,58,32,51,41,53,36);
   pen(fill,'Y',57,17,72,8,66,14,71,13,62,19,65,15);
   // Small coverts overlap the long primaries from the bottom up.
   const feathers=[
    [59,29,66,45,57,37],[60,29,75,42,62,38],[62,28,83,39,67,37],
    [63,27,92,36,74,34],[64,25,100,30,78,31],[65,23,102,21,82,27],
    [65,21,104,12,82,21],[65,19,101,5,82,15]
   ];
   feathers.forEach(([x,y,u,v,bx,by],i)=>{
    const upper=i>=4,edge=upper?'o':'a',end=upper?'Y':far?'b':'d';
    const a=Math.round(x+(u-x)*.41),b=Math.round(y+(v-y)*.41)-3;
    pen(rim,edge,x,y,a,b,u,v,bx,by,bx-5,by+1,x-2,y+4);
    pen(fill,end,x,y,a,b+1,u-2,v,bx,by-1,bx-5,by,x,y+3);
    if(i>=1){
     pen(fill,upper?(far?'b':'d'):'b',x,y,a,b+1,bx+3,by-2,bx-4,by,x-1,y+3);
     pen(fill,far?'l':'p',x-2,y,a-4,b+1,bx-2,by-2,a-4,b+4,x,y+4);
     pen(fill,far?'p':'w',x,y,a-5,b+1,bx-4,by-2,a-6,b+3);
     if(i>=4)pen(line,'L',a,b+1,u-2,v);
     if(i>=6)pen(line,'H',a+2,b+1,a+7,b)
    }
   });
   turbine(cx,cy,far?7:9,far)
  }
  wing(true);
  // Fan tail. The point sweeps a wider arc than the root.
  const sweep=Math.round(3*Math.sin(t+.5));
  shift(0,bob);
  rim('s',47,52,65,55,79,50+sweep,91,53+sweep,78,59+sweep,63,63,53,61);
  fill('l',54,54,69,56,82,51+sweep,81,55+sweep,73,59+sweep,64,60,57,58);
  fill('p',52,53,63,55,72,53+sweep,69,56+sweep,82,51+sweep,83,54+sweep,76,57+sweep,79,54+sweep,67,59,69,56,59,59);
  shift(0,bob+sweep);
  rim('b',72,55,83,44,93,40,105,39,97,43,104,45,93,47,79,55);
  fill('c',76,53,86,44,96,43,90,47,97,46,85,50);
  fill('Y',79,49,88,43,95,41,103,40,94,44,101,45,92,46,96,44,89,44);
  line('L',84,46,93,42,100,41);
  fill('w',75,56,86,48,84,51,94,47,80,55,83,52);
  shift();
  function talon(x,y,lean){
   rim('s',x-2,y,x,y-2,x+2,y-1,x+2+lean,y+2,x+lean,y+5,x-1+lean,y+2);
   line('l',x-1,y,x,y-1,x+1,y,x+lean,y+2);dot('p',x,y-1)
  }
  function foot(x,y){
   shift(x,y);
   rim('m',-9,1,-4,-2,-1,-5,4,-3,8,0,8,3,3,3,1,4,-5,3);
   fill('p',-8,1,-2,-2,0,-5,3,-3,7,0,3,0,1,2,-3,0);
   line('w',-7,1,-1,-2,0,-4,1,-2,5,-1);
   talon(-6,1,-3);talon(-1,2,-2);talon(5,1,2);shift()
  }
  // Far leg folds backwards at the hock.
  shift(0,bob);
  rim('s',41,52,48,59,39,65,32,67,36,71,30,74,25,69,25,63,34,55);
  fill('m',28,65,33,59,41,56,38,60);
  fill('p',27,66,35,65,32,67,34,70,30,72);
  fill('Y',27,65,30,59,35,57,32,60,37,59,30,63,32,60);
  shift();
  rim('m',26,67+bob,33,70+bob,21,79,16,80,22,75,28,71+bob);
  fill('Y',27,69+bob,31,70+bob,24,76,26,73,18,79,28,71+bob);
  foot(19,77);
  shift(0,bob);
  rim('s',34,43,39,49,30,57,14,59,13,55,24,53);
  fill('m',32,48,29,54,25,55,20,55,26,53);
  fill('Y',24,54,19,55,23,55,15,58,17,55,13,54);
  shift(0,bob-reach);
  fill('p',7,56,15,55+reach,18,58+reach,13,61,7,59);
  line('w',7,56,12,57,15,56+reach);
  talon(6,57,-3);talon(10,59,-3);talon(15,60,-1);
  shift(0,bob);
  rim('s',21,36,31,35,37,43,47,40,55,45,62,52,59,59,51,64,42,62,33,56);
  fill('n',35,45,42,41,48,42,54,48,45,57,48,61,37,55);
  fill('m',26,39,32,39,37,46,44,43,38,51,41,56,34,51);
  wing(false);
  shift(0,bob);
  // A stepped white bib gives the throat a serrated silhouette.
  rim('l',21,39,30,39,37,46,41,45,39,49,45,52,42,53,49,60,42,58,48,63,37,58,31,52,31,55);
  fill('p',24,41,32,42,36,47,39,47,38,50,42,52,40,52,45,58,37,54,41,58,34,54,31,49,31,51);
  fill('w',25,42,31,43,34,47,36,47,37,51,40,52,36,52,39,55,34,52,31,47,31,49);
  line('m',30,45,33,48,33,46,37,49);
  rim('s',45,56,50,51,57,52,63,60,68,66,63,71,56,68,48,65,45,61);
  fill('m',47,59,51,54,55,54,58,59,56,65,51,62);
  fill('p',56,54,61,58,60,59,66,63,62,63,66,67,61,66,62,69,54,65,60,66);
  line('w',61,60,64,62,61,62,63,65,60,64,61,67);
  fill('Y',47,61,48,57,51,54,50,59,53,56,57,64,52,60,49,62,49,58);
  line('L',50,56,49,60,52,57,54,60);
  shift();
  rim('m',62,66+bob,67,65+bob,71,71,74,79,69,80,68,74,65,71,61,69+bob);
  fill('p',63,67+bob,66,66+bob,70,71,72,76,68,72,67,69);
  fill('Y',64,67+bob,68,68+bob,70,72,71,71,74,79,69,74,69,75);
  foot(71,80);
  // Leading wing shoulder and foreshortened, open foreclaw.
  shift(0,bob);
  rim('n',38,43,43,39,48,39,54,43,61,43+reach,62,49+reach,54,52,47,50,43,47,39,47);
  fill('m',39,45,42,41,47,40,51,42,46,42,43,44);
  fill('s',45,45,48,43,55,45,51,49,46,48,49,46);
  fill('Y',40,44,43,41,47,41,45,42,50,43,43,45,45,43);
  shift(0,bob+reach);
  rim('b',48,48,54,43,59,42,63,37,68,39,69,44,73,47,66,48,59,48,56,52,55,50,51,53);
  fill('d',49,48,55,44,62,41,57,46,58,48,55,49,56,46,51,51);
  fill('Y',50,48,54,44,59,43,55,46,60,44,57,49,56,47,53,51,54,46);
  fill('l',55,45,59,40,64,40,69,41,72,45,67,46,62,45,58,48);
  fill('w',55,45,58,42,62,42,64,39,67,42,69,42,69,44,64,43,61,45,60,43);
  talon(57,46,-2);talon(66,40,1);talon(71,44,2);
  art(59,35,'..kkk','.kmlmk','klsknsk','kkn.kmk','.....s');
  shift(0,bob+(charged?-1:0));
  // A hinged lower jaw. Teeth move with the jaw, the beak stays fixed.
  const jaw=charged?2:frame<11?0:-1;
  rim('r',8,43,21,40,18,47,10,51+jaw,8,50+jaw,13,46);
  fill('R',10,49+jaw,15,44,18,43,16,47,10,50+jaw);
  line('u',10,49+jaw,15,46,16,44);
  line('p',8,50+jaw,9,51+jaw,17,46,22,45);
  line('w',10,50+jaw,10,49+jaw,12,49+jaw,12,47+jaw,14,47+jaw);
  rim('b',10,39,18,30,28,29,37,30,29,34,35,35,29,38,35,41,29,41,36,45,25,43,18,41);
  fill('c',18,36,30,31,26,35,33,35,25,38,30,38,27,40,32,42,22,40);
  line('d',21,35,29,32,26,35,32,35);
  rim('l',7,41,15,35,25,35,30,37,25,38,30,39,26,40,32,43,27,43,32,47,25,44,26,46,19,42,15,43,8,44);
  fill('w',8,41,17,35,24,36,20,37,26,37,21,39,26,39,23,40,28,42,23,41,26,44,19,41,12,42);
  line('w',9,44,10,46,11,43,13,44,14,43,15,43);
  art(4,40,'....ppl','..ppslm','.lmsnnn','smnkk','sns','n');
  rim('o',7,41,13,33,17,30,15,34,22,28,21,31,32,24,28,30,35,29,21,35);
  fill('Y',8,40,15,33,14,36,22,29,19,34,30,26,25,31,32,30,22,34);
  fill('H',9,40,18,33,16,36,23,31,20,34,27,32,21,35);
  line('k',9,41,15,38,23,34,29,33);
  art(13,37,'....kkk','..kYYnk','kwYknk','.pYyk','..kk');
  dot('W',16,38);line('L',11,38,18,35,23,34);
  if(frame===13)art(13,38,'..wskk','wwksk','.pllw');
  line('o',21,39,24,37,22,37,25,36);
  line('Y',20,39,23,37,21,37,24,36);
  shift();
  if(frame%8<3){
   const z=frame%3;
   line('e',67,15,72+z,12,71,10,81,6-z,83,8-z,88,5);
   line('W',67,15,72+z,12,71,10,77,8-z);
   line('L',25,23,21-z,19,17,21,12+z,16);
   dot('W',15+z,15);dot('e',86,7)
  }
  if(charged){
   const z=frame%3;
   line('e',8,46,3+z,50,7,51,2,55);
   line('H',73,44,79,41-z,78,38,84,35+z,87,38,95,33);
   line('e',87,38,89,36,90,38,95,34);
   art(79,38-z,'.W','eWe','.W')
  }
 }
 function field({dot,line,art,shift},lion,gait,phase){
  const stride=gait===1?-1:gait===2?1:0;
  const bounce=stride?(stride===1?-1:0):phase>=4?-1:0;
  const swish=[0,1,1,1,0,-1,-1,-1][phase];
  const blink=phase===5&&!stride;
  if(!lion){
   // Voltrix holds its forepaws up and springs on long hind feet.
   shift(0,bounce+swish);
   art(15,4,'.......YYL','.....YLHY','....YLYo','...YLYYYY','...YYooYYy','......YLy','.....YLy','....YLYYY','.....yyYYY','......o.LY','.....YLYy','....YYy');
   shift(0,bounce);
   line('o',13,13,18,15+swish,21,14+swish);
   line('Y',13,12,18,14+swish,19,14+swish);
   art(7,12,'...yyyy','..oyyyo','..hyyo','...hyh','...oih');
   shift();
   line('h',11,16+bounce,12,18,7+stride,21);
   line('i',10,16+bounce,11,18,6+stride,21);
   art(3+stride,20,'.iih','iiiyh','sshh');
   shift(0,bounce);
   art(6,8,'.....Yy','...YYY...Y','..YLYyYYYY','..YYyksYkYY','yYYYYsYYnsYy','iiyYYoysnYYy','iiIiyYYsYYyi','hiiihyyyyihi','.hh....oo.i');
   art(2,11,'...Y','...yi','..yi','..iI','.ih','ms');
   art(6,12,'..Yy','...y','..yi','.yi','iIh','ms');
   // Far ear and near ear twitch out of phase.
   art(3,2+(phase===2?1:0),'....s','...sn','..Ys','..YY','.LYy','.Yyo','Yyoi','Yiih','yi');
   art(6,2+(phase===7?1:0),'.......ssn','.....YYsn','...YLYYs','..YLyyYy','.YLyiIy','.YyiIIh','YyiIIh','YiIih','Iih');
   art(1,8,'...LYYYi','..LYYYyo','.LYYkkwY','YYknwwY','nkLkwhYY','iWwwiiy','.rRihh','..hi');
   if(blink)art(3,11,'Ynn','YYi','iii');
   shift();
   line('h',15,15+bounce,17,17,20-stride,21);
   line('I',16,15+bounce,18,17,21-stride,21);
   art(19-stride,20,'.Ii','iIih','ssms');
   if(phase===1||phase===7)art(19,2,'.W','LWL','.H')
  }else{
   // Thundermaw pads forward with diagonally paired steps.
   function paw(x,y,d,dark){
    const lift=d<0?-1:0;
    line(dark?'m':'l',x,y+bounce,x+1,18,x+d,20+lift);
    line(dark?'p':'W',x-1,y+bounce,x,18,x+d-1,20+lift);
    art(x-3+d,20+lift,...(dark?['.llp','pllm','oyyo']:['.pww','wwpp','YLYy']))
   }
   paw(14,15,-stride,true);paw(5,15,stride,true);
   shift(0,bounce);
   line('l',17,12,20,14,23,13,24,10+swish);
   line('w',17,11,20,13,22,13,23,11+swish,22,8+swish);
   art(18,4+swish,'...y','..YLYy','.LYYYYy','YYyIYyy','..iIhi','...wI','...pi');
   art(8,9,'..wppppp','pwwwIppwwy','wwwwYIwwyYy','wwwYwwpwYYy','wpwwwhpwIYw','pwpphl.pwww','lpplm..pppp','lm......llp');
   shift();paw(18,15,stride,false);paw(9,14,-stride,false);
   shift(0,bounce);
   art(1,2,'....Y..YL...Y','..YY.YLY..YLY','..YLYLYYLYLY','LYLYIYLYLYYyyYY','YYIYIILYIYYYYy','yIIYIIiIYYyiiyYY','..YIwwYYyYLLLLy','...IwwIYyyoyyYYy','..YwwIYYhooo..yy','..wIIYLYhiwwI','YYIiiIYyoYww','yYwiIYLhwYYwp','.wIhYLYpYIwh','..ihYYpwYpwp','..phIYwwlpp','...hY.wpl','....h');
   art(1,5,'...wwwwI','..wwpYwh','..wYYnh','..kYkwIy','wwwwpIhw','sppihhi','.wknpwY','.rRkwiY','..uwI');
   art(7,12,'..wwl','..wYwp','..YYwp','.wYwwl','wwYpl','.wwp');
   line('o',8,6,11,5,14,6);line('h',8,9,11,8,14,9);
   if(blink)art(3,8,'nnk');
   if(phase===2||phase===3)art(15,2,'..L','.W','LW','L')
  }
 }
 return {
  drawRaptor(c,x,y,t=0){
   stamp(c,x,y,108,89,false,'raptor',raptor,Math.floor(t/90)%32)
  },
  drawThunder(c,kind,x,y,dir='left',walk=0,t=0){
   const gait=walk?1+Math.floor(t/130)%2:0;
   const color=c.fillStyle;
   c.fillStyle='#130d2d64';c.fillRect(Math.round(x)-10,Math.round(y)-2,20,3);c.fillStyle=color;
   stamp(c,x,y,26,24,dir==='right','thunder',field,kind==='Thundermaw',gait,Math.floor(t/317)%8)
  }
 }
})();
;

// ── train.js ──
'use strict';
// The mountain railway. Draw on a small integer grid and move each layer by
// whole pixels so that steel cables, spokes and the ridges stay crisp.
const railScreen=(()=>{
 const {round,floor,sin,cos,abs,min,max}=Math;
 const dark='#151833',shade='#29294b',steel='#62597c',silver='#b1b1ca',
  brown='#5d293b',copper='#ab4640',orange='#ed884a',gold='#ffca63',cream='#fff4bf',
  navy='#10345d',blue='#1c73a8',aqua='#36bed4';
 let cached;
 function oval(r,x,y,w,h,color){
  for(let i=-h;i<=h;i++){
   const a=round(w*Math.sqrt(1-(i/(h+.25))**2));r(x-a,y+i,2*a+1,1,color)
  }
 }
 function halo(c,x,y,d,k){
  const grad=c.createRadialGradient(x,y,0,x,y,d);
  grad.addColorStop(0,k);grad.addColorStop(1,'#ffde8900');
  c.fillStyle=grad;c.fillRect(x-d,y-d,d*2,d*2)
 }
 function scenery(w,h){
  const rnd=prng(6619),n=a=>floor(rnd()*a);
  const sky=tileCanvas(w+12,h),c=sky.getContext('2d'),r=pencil(c);
  const colors=['#172242','#202454','#2e2f69','#453d82','#574594','#73509b','#995998','#bf6797','#db7896','#f98d88','#ffb578','#ffdc8b','#ffebad'];
  const band=Math.ceil(h*.43/colors.length);
  colors.forEach((k,i)=>r(0,i*band,w+12,band,k));
  r(0,band*colors.length,w+12,h,'#df93a0');
  for(let i=0;i<w*h/460;i++){
   const x=n(w+12),y=n(.245*h);
   r(x,y,1,1,i%4?silver:cream);
   if(i%11===0){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream)}
  }
  const X=w*.75,Y=h*.318,R=round(min(w*.09,h*.086));
  halo(c,X,Y,3*R,'#ffcb6bce');oval(r,X,Y,R,R,'#fff0ab');
  for(let i=0;i<32;i++){
   const x=n(w+12),y=.185*h+n(.22*h);
   r(x,y,n(30)+8,1,i%2?'#ef9eac':'#ffd293');r(x+6,y+2,n(14)+2,1,'#ffb6aa')
  }
  function range(move,y,size,palette){
   const cv=tileCanvas(w+move,h),r=pencil(cv.getContext('2d'));
   for(let x=-40;x<w+move+80;x+=size+n(.74*size)){
    const yy=round(y+n(size*.6)),slope=.7+rnd()*.7;
    for(let j=-size;j<=size;j+=2){
     const d=abs(j)*slope,v=round(yy+d+n(5)),f=j>0?2:1;
     r(x+j,v,2,h,palette[f]);r(x+j,v,2,n(size*.5),palette[f+1]);
     if(n(3)===0)r(x+j,v+3,1,6+n(size*.8),palette[1]);
     if(d<size*.6)r(x+j,v,2,n(max(2,size*.27-.5*d))+1,j<0?palette[3]:palette[4])
    }
   }
   return cv
  }
  function clouds(move,y,size,palette){
   const cv=tileCanvas(w+move,h),r=pencil(cv.getContext('2d'));
   for(let j=0;j<3;j++){
    const base=round(y+j*size*.95);
    r(0,base+size,w+move,h,palette[0]);
    for(let x=-size;x<w+move+size;x+=round(size*1.35)){
     const v=base+n(size*.7),a=size+n(size);
     oval(r,x,v,a,size,palette[2]);oval(r,x+3,v+2,a,size,palette[1]);
     oval(r,x-3,v+size*.65,a+6,size,palette[0]);
     r(x,v,a,1,palette[2]);r(x+8,v+2,n(a),1,palette[1])
    }
   }
   return cv
  }
  return {w,h,frame:tileCanvas(w,h),sky,
   far:range(32,h*.32,min(38,round(h*.103)),['','#745383','#915e93','#bc79a7','#f7b8b6']),
   high:clouds(53,h*.49,min(13,round(h*.033)),['#9275a0','#ca97b7','#ffd0bd']),
   close:range(97,h*.42,min(51,round(h*.14)),['','#413969','#55467d','#775d99','#bd8bb4']),
   low:clouds(142,h*.69,min(23,round(h*.067)),['#61588b','#917db1','#dfacce']),
   fog:clouds(342,h*.9,min(27,round(h*.078)),['#252549','#433b72','#71619c'])}
 }
 // Riveted trestles stand above the cloud sea.
 function bridge(r,w,h,y,p){
  const span=80,offset=round(300*p);
  for(let x=-(offset%span)-span;x<w;x+=span){
   for(let j=0;j<36;j++){
    r(x+j,y+44-j,3,5,dark);r(x+span-j,y+44-j,3,5,dark);
    r(x+j,y+44-j,1,2,copper);r(x+span-j,y+44-j,1,2,orange)
   }
   for(let j=y+9;j<h;j+=28){
    for(let i=0;i<13;i++){
     r(x-6+i,j+i*2,3,4,shade);r(x+6-i,j+i*2,3,4,brown)
    }
    r(x-9,j,22,5,dark);r(x-7,j,17,1,copper)
   }
   for(const u of [x-10,x+6]){
    r(u,y,6,h,dark);r(u+1,y,2,h,brown);r(u+1,y,1,h,copper)
   }
   r(x-13,y+7,28,7,dark);r(x-12,y+8,26,2,copper);
   for(let i=-10;i<14;i+=7)r(x+i,y+9,2,2,gold)
  }
  r(0,y+1,w,8,dark);r(0,y+4,w,3,brown);r(0,y+5,w,1,copper);
  for(let x=-(offset%10);x<w;x+=10){
   r(x,y+2,4,3,steel);r(x+1,y+5,1,1,orange)
  }
  r(0,y,w,2,silver)
 }
 function pylon(c,r,w,y,p){
  const phase=round(p*350)%175;
  for(let x=-phase;x<w+175;x+=175){
   for(let j=0;j<175;j++){
    const v=y-51+11*sin(j*Math.PI/175);
    r(x+j,v,1,1,shade);r(x+j,v+4,1,1,shade)
   }
   r(x-2,y-53,5,55,dark);r(x-1,y-53,2,52,copper);
   r(x-8,y-49,17,3,dark);r(x-7,y-49,15,1,orange);
   r(x-3,y-55,7,6,dark);r(x-2,y-54,5,4,gold);r(x-1,y-54,3,3,cream);
   halo(c,x,y-53,11,'#ffc34c90')
  }
 }
 function carriage(c,r,x,y,engine,t){
  const width=engine?31:48;
  // Underframe, traction wheels and moving connecting rods.
  r(x-3,y-8,53,4,dark);
  for(const i of [7,39]){
   oval(r,x+i,y-5,5,5,dark);oval(r,x+i,y-5,3,3,steel);oval(r,x+i,y-5,1,1,gold)
  }
  r(x+7+2*sin(t/86),y-5+2*cos(t/86),33,1,silver);
  r(x,y-24,width,18,dark);r(x+1,y-23,width-2,15,navy);
  r(x+1,y-22,width-2,11,blue);r(x+1,y-12,width-2,2,gold);
  r(x+2,y-8,width-4,1,aqua);
  // Layered copper roof and carriage windows.
  r(x-1,y-26,width+2,4,dark);r(x+1,y-28,width-2,5,dark);
  r(x+2,y-27,width-4,3,copper);r(x+3,y-27,width-6,1,orange);
  r(x,y-25,width,1,gold);
  for(let j=3;j<width-7;j+=9){
   r(x+j,y-21,8,8,dark);r(x+j+1,y-20,6,6,orange);r(x+j+1,y-20,5,4,cream);
   r(x+j+4,y-20,1,6,brown)
  }
  if(!engine){
   r(x+39,y-22,8,16,dark);r(x+40,y-21,6,13,steel);
   r(x+41,y-20,4,6,gold);r(x+41,y-13,1,1,cream);
   return
  }
  // The steam bell and side-lit boiler sit just ahead of the driving cab.
  r(x+30,y-19,20,12,dark);r(x+32,y-18,16,9,brown);r(x+32,y-18,16,5,copper);
  r(x+32,y-17,16,1,orange);
  for(const j of [33,43]){r(x+j,y-19,3,11,dark);r(x+j+1,y-18,1,9,gold)}
  r(x+39,y-28,7,10,dark);r(x+40,y-27,4,8,steel);r(x+37,y-29,11,4,dark);r(x+38,y-28,9,2,copper);
  r(x+49,y-17,4,6,dark);r(x+50,y-16,3,4,cream);halo(c,x+52,y-14,14,'#ffd56ead');
  for(let j=0;j<7;j++)r(x+46+j,y-8+j,5,1,j%2?brown:orange)
 }
 return function railScreen(d){
  const up=d.to!=='wood',t=reduced?0:now-d.started,k=reduced?.5:clamp(t/3600,0,1),p=up?k:1-k;
  if(!City3.railRide?.(d,k)){
  const scale=min(W/213,H/154),w=round(W/scale),h=round(H/scale);
  if(!cached||w!==cached.w||h!==cached.h)cached=scenery(w,h);
  const {frame,sky,far,high,close,low,fog}=cached,c=frame.getContext('2d'),r=pencil(c);
  const y=round(h*(.61-.06*p));
  c.drawImage(sky,-round(12*p),0);
  for(const layer of [far,high,close,low])c.drawImage(layer,-round((layer.width-w)*p),round(7*p));
  pylon(c,r,w,y,p);bridge(r,w,h,y,p);
  c.save();c.translate(round(w*(.5+.13*(p-.5))),y);
  if(!up)c.scale(-1,1);
  // Soft, steadily dissipating puffs trail the smokestack.
  for(let j=11;j>=0;j--){
   const u=((t/168+j)%12)/12,a=round(u*10)+2;
   const x=65-u*132,b=-31-34*(1-Math.exp(-u*3))+3*sin(19*u);
   c.globalAlpha=.92*(1-u);
   oval(r,x,b,a+5,a,'#d3b4cd');oval(r,x-1,b-2,a+2,a,'#fff2d4')
  }
  c.globalAlpha=1;
  for(let j=0;j<3;j++)carriage(c,r,-77+j*50,0,j===2,t);
  r(-79,-16,3,4,'#ff663a');c.restore();
  c.drawImage(fog,-round(342*p),0);
  g.save();g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,W,H);g.restore();
  }
  const short=H<460,bw=min(W-30,312),top=short?8:21;
  box((W-bw)/2,top,bw,short?48:65,12,'#161e40e8','#efa267',1.6);
  text(d.to==='spire'?'CHAPTER 06   /   MOUNTAIN LINE':up?'ROUTE 05   /   SKYRAIL':'SKYRAIL   /   FOREST LINE',W/2,top+(short?13:20),short?10:12,gold,'center',900);
  text(d.to==='spire'?'Stormspire':up?'Copper Heights':'Verdant Hollow',W/2,top+(short?31:45),short?18:22,cream,'center',900);
  button(W/2-80,H-(short?54:65),160,44,'Arrive',stepOff,'subtle')
 }
})();
;

// ── storm.js ──
'use strict';
// Stormspire. All progress, including the response to the last transmission,
// stays inside the selected offline journey.
const sparks=['Voltrix','Thundermaw'];
const stormStops={spire:[23,31],grid:[18,26],summit:[11,17]};
const skyFolk=[
 {kind:'juno',skin:'juno',x:23,y:26},
 {kind:'finch',skin:'sailor',x:35,y:20},
 {kind:'rivenSky',skin:'riven',x:12,y:19}
];
const flashHerd=sparks.map((kind,i)=>{
 const x=i?36:12,y=27;
 return {x,y,kind,i,type:'wild',action:'Meet',home:{x,y},dir:'left',t:0,phase:0,next:i*520}
});
function onMountain(id=scene){return Object.hasOwn(stormStops,id)}
function hasThunder(){return sparks.some(k=>progress.sightings.includes(k))}
function newStorm(){return {array:arrayRecord(),arrived:false,brief:false,rods:[],cells:[],power:false,won:false,lens:false,tuned:false,reply:'',record:false,delivered:false,race:false,medal:false}}
function restoreStorm(data,access,sightings){
 const f=newStorm(),s=data.storm;
 if(!access||s?.arrived!==true)return f;
 f.arrived=true;f.brief=s.brief===true;
 const found=sparks.filter(k=>Array.isArray(data.sightings)&&data.sightings.includes(k));
 sightings.push(...found);
 const pair=arr=>Array.isArray(arr)?['west','east'].filter(s=>arr.includes(s)):[];
 if(f.brief&&found.length)f.rods=pair(s.rods);
 if(f.rods.length===2)f.cells=pair(s.cells);
 f.power=f.cells.length===2&&s.power===true;
 f.won=f.power&&s.won===true;f.lens=f.won&&s.lens===true;
 if(f.lens&&['lyra','terra'].includes(s.reply))f.reply=s.reply;
 // A recorded reply predates the dial puzzle. A newly tuned radio also
 // survives a reload if the player is still deciding whom to contact.
 f.tuned=f.lens&&(s.tuned===true||!!f.reply);
 f.record=f.rods.length===2&&s.record===true;
 f.delivered=f.record&&s.delivered===true;
 f.race=s.race===true;f.medal=found.length===2&&s.medal===true;
 f.array=arrayRecord(s.array,f.rods.length===2,f.power);
 return f
}
function stormMap(id){
 if(id==='summit')return maps.summit=maps.summit??expandSkyworks(buildSummit(),true,true);
 const key=id+(progress.storm.power?'On':'Off');
 return maps[key]=maps[key]??(id==='spire'?expandStormspire(buildStormspire(progress.storm.power),progress.storm.power):expandSkyworks(buildGrid(progress.storm.power),false,progress.storm.power))
}
const spireTracks=[['spire',18,28],['spire',32,18],['spire',50,33],['spire',10,51],['spire',72,41],
 ['grid',13,24],['grid',35,32],['grid',49,19],['summit',14,14],['summit',25,29],['summit',40,15]]
 .map(([area,x,y],n)=>({kind:'spireWild'+n,type:'person',name:'Wild tracks',wildPier:true,action:'Search',x,y,area}));
function stormSites(){
 const obj=(kind,name,x,y,w,h,action='Check')=>({type:'site',kind,name,x,y,w,h,action});
 if(scene==='spire')return [...flashHerd,
  obj('train','Skyrail',23,34,151,39,'Ride'),obj('station','Power station',23,12,156,133,'Enter'),
  obj('westRod','West rod',8,13,61,92,'Charge'),obj('eastRod','East rod',39,13,61,92,'Charge')
 ];
 if(scene==='grid')return [
  obj('leaveGrid','City',18,29,48,18,'Leave'),
  obj('westCell','West turbine',7,17,82,112,'Fit'),
  obj('eastCell','East turbine',29,17,82,112,'Fit'),
  obj('panel','Switchboard',18,20,72,45,'Grid'),
  obj('recorder','Recorder',8,24,43,38,'Read'),
  obj('elevator','Summit lift',18,7,96,87,'Ride')
 ];
 return [...(progress.storm.reply?[obj('tram','Aurora Spine',16,14,52,43,'Ride')]:[]),obj('descend','Station',11,20,48,18,'Leave'),
  {...obj('raptor','Thundoraptor',11,8,111,90,'Meet'),type:'guardian'}]
}
function stormPins(){
 return objects().map(o=>[o.name||({juno:'Juno',rivenSky:'Riven',finch:'Finch'})[o.kind]||o.kind,o.kind,o])
}
function skyGoal(){
 const s=progress.storm,goal=(target,title)=>({target,title});
 if(scene==='summit'){
  if(!s.won)return goal('raptor','Face Thundoraptor');
  if(!s.lens)return goal('raptor','Take the Storm Lens');
  if(!s.reply)return goal('raptor',s.tuned?'Send a reply':'Tune the radio');
  if(!progress.ice.decoded)return goal('tram','Aurora Spine departure');
  return goal('descend','Back to the station')
 }
 if(scene==='grid'){
  if(s.reply)return s.record?goal('leaveGrid',s.delivered?'Back to Stormspire':'Find Finch in town'):goal('recorder','Find the recording');
  if(s.power)return goal('elevator','Ride to the summit');
  if(!s.cells.includes('west'))return goal('westCell','Fit the west cell');
  if(!s.cells.includes('east'))return goal('eastCell','Fit the east cell');
  return goal('panel','Restore power')
 }
 if(spire.emergency())return spire.goal();
 if(!s.brief)return goal('juno','Meet Engineer Juno');
 if(!hasThunder())return goal('Voltrix','Study a Thunder signal');
 if(!s.rods.length&&progress.sightings.includes('Thundermaw')&&!progress.sightings.includes('Voltrix'))return goal('eastRod','Charge the east rod');
 if(!s.rods.includes('west'))return goal('westRod','Charge the west rod');
 if(!s.rods.includes('east'))return goal('eastRod','Charge the east rod');
 if(!s.reply)return goal('station',s.power?'Return to the lift':'Enter the station');
 if(s.record&&!s.delivered)return goal('finch','Visit Courier Finch');
 const left=sparks.find(k=>!progress.sightings.includes(k));
 if(left)return goal(left,'Find '+left);
 if(!s.medal)return goal('juno','Collect Juno’s pin');
 if(!s.race)return goal('rivenSky','Challenge Riven');
 if(!s.record)return goal('station','Find the recorder');
 return goal('train','Back to Copper Heights')
}
function stormLog(){
 const s=progress.storm;
 return [[s.brief,'Meet Engineer Juno'],[hasThunder(),'Study a Thunder signal'],[s.rods.length===2,'Charge the rods  ·  '+s.rods.length+'/2'],[s.cells.length===2,'Fit the cells  ·  '+s.cells.length+'/2'],[s.power,'Restore power to Stormspire'],[!!s.reply,s.reply?'Radio contact  ·  '+names[s.reply]:'Answer the summit signal']]
}
function skyrail(to){
 if(!progress.wood.read||!['wood','spire'].includes(to))return;
 openPanel('rail',{to,started:now})
}
function stepOff(){
 if(modal?.type!=='rail')return;
 if(modal.to==='copper')return takeRoad(4,!!modal.back,true);
 if(modal.to==='wood'){enterRegion('wood',25,29,'up');remember(true);toast('Verdant Hollow  ·  Skyrail');return}
 const first=!progress.storm.arrived;progress.storm.arrived=true;
 enterRegion('spire',23,31,'up');remember(true);
 if(first)toast('Tap the top left goal to walk to Juno.',3400)
}
function stormMeet(o){
 if(o.kind==='terra'&&progress.wood.read){openPanel('platform');return true}
 if(!onMountain())return false;
 const s=progress.storm;
 const guide=(line)=>{const q=skyGoal();talk('juno',[line],q.title,()=>go(q.target))};
 switch(o.kind){
  case 'train':skyrail('wood');break;
  case 'juno':
   if(!s.brief)talk('juno',['You and '+playerPartner()+' caught the last train! Our rods picked up a signal under the forest. Then the whole city went dark.',lyraMoment(6),'Thundoraptor has been holding the storm back alone. Help me restart the old power station.'+(useHostArena()?' You can call your guide for one turn at the High Array.':''),'Find Voltrix to the west or Thundermaw to the east. Record one call to summon them at the rods. Bring their cells to the station.'],hasThunder()?'Let’s charge the rods':'Study a Thunder signal',()=>{s.brief=true;remember();go(skyGoal().target)});
   else if(!s.medal&&sparks.every(k=>progress.sightings.includes(k)))talk('juno',['You recorded both storm runners! You’ve earned this pin. I made it from a pair of old conductor tags.'],'Take the Conductor Pin',()=>{s.medal=true;remember();toast('Conductor Pin added to your guide.')});
   else if(s.reply)talk('juno',['I can see every house on the ridge again. The skyrail will take you home whenever you like.'],'Visit the skyrail',()=>go('train'));
   else guide(!hasThunder()?'Look along the lower streets. Find either Thunder monster and choose Match signal or Battle instead.':s.rods.length<2?'Use your recording to call for help at each rod. Visit the west and east towers.':'The old station is up the central stairs. Both turbines need a cell.');break;
  case 'finch':
   if(s.delivered)talk('finch',['I played the recording at the platform. Every house on the ridge switched its lights off and on in reply.']);
   else if(!s.record)talk('finch',['My sister ran the last night shift. She left a recording by the west turbine. Could you bring it back?']);
   else talk('finch',['That’s her laugh at the end. I’d forgotten what it sounded like.','Here, take her brass ticket. She used it on the first train to the summit.'],'Take the brass ticket',()=>{s.delivered=true;remember();toast('Brass ticket added to your guide.')});break;
  case 'rivenSky':
   talk('riven',s.race?['One more round above the clouds?']:['Think you can keep up with my Thundermaw? Get your Signal ready before the sparks start flying.'],s.race?'Rematch':'Spar with Riven',()=>lineup('sparSky'));break;
  case 'westRod':case 'eastRod':{
   if(!s.brief||!hasThunder()){guide(!s.brief?'The tower needs an access pass. Come and see me in the square.':'Record Voltrix or Thundermaw and use its call at a tower.');break}
   const side=o.kind==='westRod'?'west':'east';
   if(s.rods.includes(side)){toast(o.name+'  ·  Cell collected');break}
   if(spire.emergency()){spire.warn();break}
   s.rods.push(side);remember();openPanel('rod',{side,started:now});break
  }
  case 'station':
   if(s.rods.length<2){guide('The old station is sealed. You need a charged cell from each tower.');break}
   enterRegion('grid',18,26,'up');toast(s.power?'Station online':'Abandoned station');break;
  case 'leaveGrid':enterRegion('spire',23,12,'down');toast('Stormspire');break;
  case 'westCell':case 'eastCell':{
   const side=o.kind==='westCell'?'west':'east';
   if(!s.rods.includes(side))return true;
   if(s.cells.includes(side)){toast(o.name+' already running.');break}
   s.cells.push(side);remember();toast(s.cells.length===2?'Both turbines ready. Try the switchboard.':o.name+'  ·  Cell fitted');break
  }
  case 'recorder':
   talk('finch',['Night shift log, day 42. We sent three pulses down the line. Someone answered from the ice.','Finch, if you’re listening, tell Mum the train runs just as well backwards. I checked!'],s.record?'Done':'Keep the recording',()=>{s.record=true;remember();toast('Recording saved for Finch.')});break;
  case 'panel':
   if(s.power){toast('Power restored. The summit lift is online.');break}
   if(s.cells.length!==2){guide('Fit one cell into each turbine, then try the switchboard.');break}
   startGrid();break;
  case 'elevator':
   if(!s.power){toast('Restore power at the switchboard first.');break}
   enterRegion('summit',11,17,'up');toast('Stormspire  ·  The high array');break;
  case 'descend':enterRegion('grid',18,7,'down');toast('Power station  ·  Upper gantry');break;
  case 'raptor':
   if(s.won&&!s.lens){claimLens();break}
   if(s.lens&&!s.reply){tuneStormRadio();break}
   spire.guardian();break;
  default:return false
 }
 return true
}
function skyResult(d){
 if(d.id==='sparSky'){talk('riven',['Clean timing! You can keep my racing pennant. I’ll see you at the next station.']);return}
 if(progress.storm.lens){talk('lyra',['The array is clear. Listen to those wings!']);return}
 talk('lyra',['The storm has lifted. Thundoraptor is offering you the Storm Lens. Hold it above your scanner.'],'Take the Storm Lens',claimLens)
}
function claimLens(){
 if(!progress.storm.won)return;
 progress.storm.lens=true;remember();openPanel('lens',{started:now})
}
function tuneStormRadio(){
 const s=progress.storm;
 if(scene!=='summit'||!s.lens||s.reply)return;
 if(s.tuned)return openPanel('radio');
 voltageChallenge(6,()=>{s.tuned=true;openPanel('radio')})
}
function radioReply(who){
 const s=progress.storm;
 if(!s.lens||!s.tuned||!['lyra','terra'].includes(who))return;
 if(!s.reply){s.reply=who;remember()}
 const lines=s.reply==='terra'?
  ['I felt the door shudder as soon as you sent that. The knocks have stopped.','The roots point to Frostlock Pass. Someone carved your scanner’s serial number into the ice.']:
  ['I heard that same pattern the day you met Tideclaw, my guide at the lab.','It’s coming from Frostlock Pass. Someone up there was calling for Tideclaw before we even met.'];
 talk(s.reply,lines,'See Stormspire',()=>openPanel('skyEnd',{started:now}))
}
// A board shared by the route and the city advances exactly one objective.
// Preview journeys never write puzzle flags or checkpoints.
function voltageChallenge(index,complete){
 if(!previewMode&&!voltagePuzzles.done(index))return voltagePuzzles.open(index,complete);
 complete();remember(true)
}
function startGrid(){
 const s=progress.storm;
 if(scene!=='grid'||s.cells.length!==2||s.power)return;
 voltageChallenge(5,()=>{
  const old=world;s.power=true;world=chart('grid');
  openPanel('reboot',{old,started:now});sayLive('Power restored. The summit lift is online.')
 })
}
;

// ── pass-land.js ──
'use strict';
// Frostlock Pass. The ice, timber bridges and paths stay put when the bells wake.
function buildFrostlock(awake=false){
 const W=46,H=38,w=W*T,h=H*T,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const rng=prng(7103),n=k=>Math.floor(rng()*k),surf=[],blocked=new Set(),lights=[];
 const {min,max,round,abs,floor,sin}=Math;
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),colors=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function color(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;return colors[k]=word[0]
 }
 function r(x,y,a,b,k){
  const X=max(0,round(x)),stop=min(w,round(x+a)),Y=max(0,round(y)),end=min(h,round(y+b));
  if(X>=stop)return;
  const v=colors[k]??color(k);
  for(let j=Y;j<end;j++)pixels.fill(v,j*w+X,j*w+stop)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const m=round(a*Math.sqrt(1-j*j/((b+.2)**2)));r(x-m,y+j,2*m+1,1,k)
  }
 }
 function line(x,y,u,v,k,s=1){
  const len=max(1,abs(u-x),abs(v-y));
  for(let j=0;j<=len;j++)r(x+j*(u-x)/len,y+j*(v-y)/len,s,s,k)
 }
 const ink='#131c40',navy='#22315c',slate='#394682',steel='#556ca2',lilac='#9c9ecd',
  shadow='#718cba',powder=awake?'#acd8eb':'#99bfdf',frost=awake?'#dcf8fb':'#b7daee',white='#f5ffff',
  fir='#1d5366',teal='#23818a',sky='#64ceea',mint='#75fff6',brown='#4e2c43',pine='#834041',oak='#b66145',
  terra='#d76942',flame='#f58d43',amber=awake?'#ffca51':'#ffb443',butter=awake?'#fffbc0':'#ffed9e';
 const glow=(u,v,d,k)=>lights.push([u,v,d,k]),spark=(x,y)=>surf.push([x,y,rng()*6.28]);
 function snow(x,y,w){
  r(x,y-2,w,4,ink);r(x+1,y-4,w-2,5,shadow);r(x+2,y-5,w-4,5,frost);r(x+4,y-5,w-8,2,white);
  for(let j=5;j<w-3;j+=5+n(9)){
   const d=n(5)+1;
   r(x+j,y,3,d,shadow);r(x+j,y-1,2,d,frost)
  }
 }
 function star(x,y,k=white){
  r(x-2,y,5,1,k);r(x,y-2,1,5,k)
 }
 function wood(x,y,a,b){
  r(x,y,a,b,ink);r(x+1,y+1,a-2,b-2,brown);r(x+1,y+1,a-3,b-3,pine);
  r(x+2,y+1,a-4,1,oak);r(x+1,y+1,1,b-4,oak)
 }
 function mix(a,b,t){
  const channels=[16,8,0].map(v=>round(((a>>v)&255)*(1-t)+((b>>v)&255)*t));
  return '#'+channels.map(v=>v.toString(16).padStart(2,'0')).join('')
 }
 // Curtains of light follow the ridge above the pass.
 const dusk=[0x0b1537,0x112352,0x163267,0x234979,0x34598d,0x5465a2,0x836baf,0xad7bb6,0xe894b4,0xffbaa9];
 for(let i=0;i<dusk.length;i++)r(0,i*10,w,10,mix(dusk[i],0x72baf6,0));
 for(let i=0;i<2;i++){
  for(let x=0;x<w;x+=2){
   const a=x*.018+i*4,m=round(37+18*sin(a)+6*sin(a*2)+6*sin(a*3.1));
   const v=round(max(4,m*(i?.81:1.18))),s=19+n(9)+round(13*sin(a*1.85));
   if(!i||sin(a)<-.64)for(let j=0;j<s;j+=2){
    const z=v-j;if(z<0)break;
    const base=dusk[floor(z/10)],power=(awake?.98:.52)*(.8+.18*sin(a*4))*(1-j/s)**1.4;
    const col=j>s*.56?0x996aff:i?0x8bacff:j<5?0x82fff3:0x2ce4b5;
    r(x,z,2,2,mix(base,col,power))
   }
  }
 }
 for(let i=0;i<225;i++){
  const x=n(w),y=n(68);
  if(i%16===0)star(x,y);else r(x,y,1,1,i%3?frost:white)
 }
 oval(486,40,18,18,frost);oval(483,38,15,16,white);glow(486,40,49,'#cefaff88');
 for(let j=0;j<2;j++){
  let x=-38,last=91+j*30;
  while(x<w){
   const d=32+n(55),high=45+n(29)+j*34,low=92+n(13)+j*31;
   for(let i=-d;i<d;i+=2){
    const y=round(high+abs(i)/d*((i<0?last:low)-high))+n(4);
    const left=i<.42*(y-high)+sin(i*.38)*4;
    r(x+d+i,y,2,h-y,j?(left?slate:navy):(left?steel:slate));
    const snowline=max(1,round((1-abs(i)/d)*25)+n(7)+round(4*sin(i*.41)));
    r(x+d+i,y,2,snowline,j?(left?shadow:steel):(left?frost:shadow));
    if(n(3)===0)r(x+d+i,y,1,n(12)+3,j?steel:lilac);
    r(x+d+i,y,2,1,j?shadow:'#ffd8dc')
   }
   x+=2*d;last=low
  }
 }
 for(let j=0;j<3;j++)for(let x=-9;x<w;x+=7+n(6)){
  const top=95+15*j+n(17);
  for(let k=0;k<36;k+=2){
   const b=round(k*.27)+n(3);
   r(x-b,top+k,2*b+1,3,j?navy:slate);r(x-b,top+k,b,1,j?slate:steel)
  }
 }
 // Snow banks and worn paths. Raster and collision use the same tile rectangles.
 const path=new Set();
 function ground(l,t,a,b,style=0){
  for(let y=t;y<=b;y++)for(let x=l;x<=a;x++){
   const u=x*16,v=y*16;path.add(x+','+y);
   if(style){
    r(u,v,16,16,style===1?powder:shadow);
    for(let k=0;k<6;k++)r(u+n(13),v+n(15),1+n(4),1,k%2?frost:shadow)
   }
  }
 }
 function bank(y,b){
  r(0,y,w,b-y,frost);
  for(let x=-4;x<w+12;x+=9+n(15)){
   oval(x,y,16,6+n(9),powder);oval(x,y-2,15,5,white);oval(x,y+4,13,6,frost)
  }
  for(let i=0;i<(b-y)*1.8;i++){
   const x=n(w),v=y+n(b-y);
   oval(x,v,3+n(12),2+n(3),powder);r(x-3,v,8,1,frost);
   if(i%3)r(x+8,v-4,2,1,white)
  }
 }
 function water(y,b,frozen){
  r(0,y,w,b-y,navy);
  for(let i=0;i<6;i++)r(0,y+3*i,w,b-y-3*i,[navy,slate,steel,'#296eab','#318cca',frozen?'#6bbedd':'#337cb5'][i]);
  for(let j=0;j<280;j++){
   const x=n(w),v=y+4+n(b-y-4);
   r(x,v,4+n(19),1,j%3?sky:frost);if(j%4===0)spark(x,v)
  }
  if(frozen)for(let i=0;i<13;i++){
   const x=n(w),v=y+22+n(20);
   line(x,v,x+32,v-9,frost);line(x+3,v+3,x+20,v-2,frost)
  }
  for(let x=-6;x<w;x+=13+n(17)){
   oval(x,y,19,7,steel);oval(x,y-3,19,7,shadow);oval(x,y-6,19,7,frost);
   r(x-6,y-4,16,2,white)
  }
 }
 bank(153,216);water(212,269,false);bank(264,358);water(355,410,true);bank(404,h);
 function bridge(x,y,b){
  const u=x*16-16,v=y*16,a=16*(b-y+1);
  ground(x-1,y,x+1,b);
  r(u,v,48,a,ink);
  for(let k=0;k<a;k+=8){
   r(u+1,v+k+1,46,7,k%3?oak:pine);r(u+2,v+k+1,44,1,'#e39169');
   r(u+3+n(18),v+k+4,8+n(12),1,pine);r(u+5,v+k+3,2,2,brown);r(u+41,v+k+3,2,2,brown)
  }
  for(const t of [u-3,u+45]){
   wood(t,v,6,a);r(t+1,v,2,a,powder);
   for(let j=0;j<=a;j+=16){wood(t-2,v+j-7,10,13);snow(t-3,v+j-6,12)}
  }
 }
 ground(5,11,39,12,1);ground(20,10,24,10,1);
 for(let x of [8,17,27,36])bridge(x,13,16);
 ground(4,18,41,21);ground(6,19,38,20,1);
 for(let x of [8,17,27,36])ground(x-1,17,x+1,18,1);
 ground(19,18,25,21,1);
 for(let x of [11,22,33])bridge(x,22,24);
 ground(7,25,38,29);ground(7,26,37,28,1);
 ground(21,25,23,32,1);ground(19,29,25,30);ground(18,31,26,34);
 ground(7,30,13,30);ground(31,30,38,30);
 for(let x=0;x<W;x++)for(let y=0;y<H;y++)if(!path.has(x+','+y))blocked.add(x+','+y);
 const block=(x,y)=>blocked.add(x+','+y);
 const base=(u,v)=>[px(u),py(v)-3];
 function firTree(x,y,a=1){
  const b=round(a*18);oval(x,y,b-1,5,shadow);r(x-4,y-15,8,15,ink);r(x-2,y-13,3,12,brown);
  for(let j=0;j<3;j++){
   const p=b-3*j,z=y-6-round(j*12*a);
   for(let k=-p;k<=p;k++){
    const m=z-round((p-abs(k))*1.21)-4-n(3);
    r(x+k,m,1,z-m,ink);r(x+k,m,1,z-m-2,k<0?fir:navy);
    r(x+k,m,1,6+n(3),k<0?teal:fir);r(x+k,m,1,4+n(3),k<0?frost:shadow);
    if(k<1)r(x+k,m,1,2,white);
    const edge=z-2-round(abs(2*sin(k*.47)))-round(abs(k)*.02);
    if(m+7<edge){
     r(x+k,edge-3,1,4,k<0?teal:fir);
     r(x+k,edge-4,1,3,k<0?powder:shadow);
     if(k<3)r(x+k,edge-5,1,2,frost)
    }
   }
  }
 }
 for(const y of [166,199,273,326,386,437,474,525,565,604]){
  for(const s of [-1,1]){
   const limit=y<230?73:y<380?49:y<500?95:268;
   for(let x=0;x<limit;x+=19+n(12))firTree(s<0?x:w-x,y+n(9),.72+n(5)*.13)
  }
 }
 for(let x of [4,12,14,30,32,40])firTree(...base(x,10));
 for(let x of [5,14,30,39])firTree(...base(x,17),.77);
 for(let x of [7,19,25,37])firTree(...base(x,24),.75);
 // The glacier is made of split, translucent spires.
 function crystal(x,y,a,b,left){
  const d=round(b*.31);
  for(let k=0;k<=b;k++){
   const p=round(x+left*(b-k)/b),span=round(min(a,a*k/d));
   r(p-span,y-b+k,span*2+1,1,navy);
   if(k<2)continue;
   r(p-span+1,y-b+k,2*span-1,1,awake?'#1b72bd':slate);
   r(p-span+1,y-b+k,span,1,awake?sky:'#4c88ba');
   r(p-span+1,y-b+k,2,1,frost);
   if(k<d+span)r(p-span+2,y-b+k,max(1,2*span-4),1,k<d?white:powder);
   if(k%23<4&&span>5)r(p+2,y-b+k,span-3,1,awake?sky:steel)
  }
 }
 function arch(x,y,a,b,k){
  r(x-a,y-b+a,2*a+1,b-a,k);oval(x,y-b+a,a,a,k)
 }
 function cavern(x,y){
  oval(x,y,71,7,shadow);
  for(const s of [-1,1]){
   for(const [a,b,v,z] of [[43,61,14,12],[36,82,13,9],[14,95,18,6],[53,39,9,8]])crystal(x+a*s,y,v,b,s*z);
   glow(x+26*s,y-57,47,awake?'#3feeff8e':'#6b7de75e')
  }
  for(const [a,k] of [[37,ink],[36,slate],[33,shadow],[31,steel],[29,navy],[27,awake?mint:sky],[25,navy],[24,ink]])arch(x,y,a,a+27,k);
  for(let i=-5;i<=5;i++){
   const u=x+i*6,b=y-27-round(Math.sqrt(36*36-36*i*i));
   snow(u-4,b,9);
   if(i%2===0){
    r(u-1,b+1,3,7,lilac);r(u,b+2,1,9,white)
   }
  }
  for(let j=0;j<4;j++)r(x-26,y-3*j,53,2,awake?sky:steel);
  for(let i=0;i<5;i++){
   const u=x+(i-2)*10;
   if(!awake){
    crystal(u,y-1,5,29+n(8),0)
   }else{
    r(u,y-5,2,1,white);spark(u,y-12);star(u,y-13-n(18))
   }
  }
  if(!awake){
   r(x-15,y-28,31,18,ink);r(x-13,y-27,27,15,slate);
   for(const i of [-1,0,1]){
    oval(x+i*8,y-20,3,3,ink);oval(x+i*8,y-20,2,2,steel)
   }
  }else{
   glow(x,y-26,47,'#2ce8ffcf');glow(x,y-4,29,'#a8ffffc9');
   for(const u of [-53,53])star(x+u,y-44)
  }
 }
 cavern(360,159);
 function windowpane(x,y,a,b){
  r(x,y,a,b,ink);r(x+1,y+1,a-2,b-2,brown);r(x+2,y+2,a-4,b-4,flame);
  r(x+2,y+2,a-4,b-7,amber);r(x+2,y+2,a-4,3,butter);
  r(x+(a>>1),y+2,1,b-4,brown);r(x+2,y+6,a-4,1,brown);
  r(x-1,y+b-2,a+2,2,ink);r(x,y+b-2,a,1,frost);
  glow(x+(a>>1),y+(b>>1),awake?26:15,awake?'#ffd35770':'#ffa33959')
 }
 function roof(x,y,a,b,color){
  for(let t=0;t<=b;t++){
   const u=round(a*t/b);
   r(x-u-2,y-b+t,2*u+5,1,ink);
   r(x-u,y-b+t,2*u+1,1,t%5?color:brown);
   for(let p=-u+4;p<u;p+=8)if(t%5===1)r(x+p,y-b+t,3,1,oak)
  }
  r(x-a-3,y,2*a+7,4,ink);r(x-a-2,y,2*a+5,1,oak);
  for(let i=-a;i<=a;i++){
   const z=y-b+round(abs(i)*b/a);
   r(x+i,z-6,1,10,ink);r(x+i,z-5,1,7,shadow);r(x+i,z-5,1,5,i<0?white:frost);
   if(i%9===0){r(x+i,z-4,2,10,powder);r(x+i,z+3,1,7,white)}
  }
  r(x-3,y-b-6,7,3,white)
 }
 function steam(x,y){
  for(let i=0;i<4;i++){
   oval(x+2*i,y-i*6,3+i,3+i,i<2?powder:shadow);oval(x+2*i,y-i*6-1,2+i,2+i,i<2?white:powder)
  }
 }
 function lodge(tx,ty,detail){
  const x=px(tx),y=ty*16-3,sign=detail%2?1:-1;
  oval(x,y,38,5,shadow);r(x-30,y-34,61,35,ink);
  for(let j=0;j<6;j++){
   wood(x-29,y-33+5*j,59,7);
   r(x-26+n(30),y-31+5*j,13,1,brown)
  }
  for(let s of [-1,1]){
   wood(x+27*s-2,y-33,5,33);
   windowpane(x+17*s-7,y-23,14,16)
  }
  arch(x,y-1,9,26,ink);arch(x,y-2,7,23,oak);arch(x,y-2,6,22,brown);
  for(let j=-1;j<2;j++)r(x+j*4-1,y-19,3,16,pine);
  r(x-3,y-19,7,6,ink);r(x-2,y-18,5,4,amber);r(x+4,y-10,2,2,butter);
  wood(x-10,y-3,21,6);r(x-8,y-4,17,2,powder);
  const dx=x+sign*21;
  wood(dx-5,y-62,11,30);r(dx-3,y-60,3,19,terra);
  for(let j=0;j<4;j++)r(dx-4,y-55+j*5,9,1,brown);
  snow(dx-7,y-61,15);steam(dx,y-71);
  roof(x,y-32,34,27,detail%3?pine:fir);
  oval(x,y-44,7,7,ink);oval(x,y-44,5,5,amber);star(x,y-44,butter);
  r(x-5,y-44,11,1,brown);r(x,y-49,1,11,brown);
  snow(x-36,y-30,73);
  for(let j=-4;j<=4;j++){
   const v=y-31+round((16-j*j)*.36);
   r(x+j*7-2,v,5,2,ink);r(x+j*7-1,v+1,3,3,(j+4)%3===0?mint:amber)
  }
  if(detail%2){
   for(let i=-2;i<=2;i++)r(x+sign*19+i*3,y-10,2,9,ink);
   snow(x+sign*19-9,y-8,18)
  }
 }
 lodge(3,18,2);lodge(12,18,3);lodge(32,18,4);lodge(41,18,5);
 for(const [x,y,i] of [[7,35,2],[12,35,1],[16,34,3],[29,34,1],[34,35,3],[39,35,2]])lodge(x,y,i);
 function bell(x,y){
  const shine=awake?mint:amber;
  r(x-2,y-17,5,8,brown);oval(x,y+9,4,4,ink);oval(x,y+9,3,3,shine);
  for(let i=0;i<20;i++){
   const v=y-10+i,a=i<5?4+i:i<15?8:8+(i-15);
   r(x-a,v,2*a+1,1,ink);r(x-a+2,v,2*a-3,1,oak);
   r(x-a+2,v,round(a*1.2),1,shine);r(x-a+3,v,2,1,butter)
  }
  r(x-10,y+5,21,2,brown);r(x-10,y+5,21,1,amber);
  r(x-13,y+8,27,3,ink);r(x-12,y+8,25,1,shine);
  if(awake){
   glow(x,y,33,'#64fffdb5');glow(x,y,16,'#ffffbe99');
   for(let i=0;i<7;i++){
    const u=x+n(42)-21,v=y+n(42)-21;
    if(i%3===0)star(u,v);spark(u,v)
   }
  }
 }
 function tower(tx,ty,clock){
  const x=px(tx),y=ty*16-2,d=clock?23:31,m=y-d;
  oval(x,y,clock?46:32,6,shadow);
  if(clock){
   r(x-39,y-29,79,28,ink);
   for(const s of [-1,1]){
    const a=x+29*s;
    wood(a-10,y-28,21,27);windowpane(a-7,y-22,14,18);roof(a,y-29,13,21,teal)
   }
  }
  arch(x,y,23,d+25,ink);arch(x,y,20,d+22,navy);arch(x,y,17,d+18,'#101636');
  for(let s of [-1,1]){
   wood(x+s*19-4,m-20,9,d+16);
   for(const b of [m-14,y-12]){
    r(x+s*19-5,b,11,5,ink);r(x+s*19-4,b,9,2,amber)
   }
  }
  bell(x,m);
  if(clock){
   wood(x-16,m-47,33,33);
   roof(x,m-44,23,19,fir);
   for(const [a,k] of [[15,ink],[14,amber],[12,oak],[11,ink],[10,butter]])oval(x,m-31,a,a,k);
   for(let i=0;i<12;i++){
    const u=i*Math.PI/6; r(x+round(9*Math.cos(u)),m-31+round(9*sin(u)),1,1,brown)
   }
   line(x,m-31,x-4,m-35,brown,2);line(x,m-31,x+4,m-38,ink);
   glow(x,m-31,24,'#ffa83241');snow(x-23,m-14,47)
  }else{
   roof(x,m-18,29,26,teal);snow(x-30,m-16,61);
   r(x-2,m-52,5,8,ink);oval(x,m-52,3,3,amber);star(x,m-52,butter)
  }
  for(let i=0;i<3;i++){
   r(x-24-i*2,y-7+3*i,49+4*i,4,ink);r(x-23-i*2,y-7+3*i,47+4*i,2,i===0?frost:shadow)
  }
 }
 tower(8,11,false);tower(36,11,false);
 for(let y=16;y<=18;y++)for(let x=20;x<=24;x++)block(x,y);
 for(const [a,k] of [[60,shadow],[56,powder],[51,frost],[47,powder],[43,frost]])oval(360,312,a,round(a*.48),k);
 for(let j=0;j<24;j++){
  const t=j*Math.PI/12;
  r(358+53*Math.cos(t),311+26*sin(t),4,2,j%2?amber:teal)
 }
 tower(22,19,true);
 function streetlight(i,j){
  const [x,y]=base(i,j);block(i,j);
  oval(x,y,7,3,shadow);wood(x-3,y-25,7,26);
  wood(x-5,y-3,11,5);
  r(x-6,y-31,13,15,ink);r(x-4,y-29,9,11,flame);r(x-3,y-29,7,9,amber);
  r(x-2,y-28,5,7,butter);r(x,y-26,2,6,white);snow(x-8,y-30,17);
  glow(x,y-24,awake?34:26,awake?'#ffbb5ff0':'#ffab57c0');glow(x,y-3,19,'#ffb45851')
 }
 function snowman(i,j,flip){
  const [x,y]=base(i,j);block(i,j);
  oval(x,y,13,4,shadow);
  for(let s of [-1,1]){
   line(x,y-7,x+s*14,y-14,brown,2);
   line(x+s*10,y-12,x+s*11,y-17,brown)
  }
  for(const [z,a] of [[8,10],[22,8]]){
   oval(x,y-z,a,a,steel);oval(x,y-z,a-1,a-1,powder);oval(x-2,y-z-1,a-3,a-3,white)
  }
  r(x-8,y-17,16,4,'#c63644');r(x-7,y-17,14,1,'#ff9365');r(x+4,y-14,4,8,'#cb3f4d');
  r(x-8,y-29,17,3,ink);r(x-5,y-36,11,8,ink);r(x-4,y-32,9,2,terra);r(x-5,y-37,10,2,white);
  r(x-3,y-24,2,2,ink);r(x+2,y-24,2,2,ink);
  line(x,y-20,x+flip*6,y-19,flame,2);r(x-1,y-11,2,2,navy);r(x-1,y-7,2,2,navy)
 }
 for(let i of [5,11,19,25,33,39])streetlight(i,11);
 for(let i of [6,10,15,29,34,38])streetlight(i,17);
 for(let i of [9,13,20,24,31,35])streetlight(i,21);
 for(let i of [8,14,20,24,30,36])streetlight(i,25);
 for(let i of [7,15,18,26,29,37])streetlight(i,29);
 snowman(6,21,1);snowman(39,20,-1);snowman(17,29,1);snowman(28,29,-1);
 // A low log fence guides the high path past the tree line.
 for(const [x,a,v] of [[174,110,174],[437,104,174],[64,62,350],[597,75,350],[112,104,494],[495,110,493]]){
  wood(x,v-9,a,6);
  for(let b=x;b<=x+a;b+=20){
   wood(b,v-13,7,16);snow(b-1,v-13,9);
   if(b+12<x+a){
    r(b+8,v-9,10,1,powder);
    r(b+11,v-6,3,4,amber);r(b+11,v-6,2,2,butter)
   }
  }
 }
 // Flagstones lead from a chime to each bridge. Old ribbons mark the crossing.
 for(const u of [8,36]){
  for(let j=0;j<3;j++){
   const x=px(u)-12+j*12;
   r(x-4,184,10,6,shadow);r(x-3,184,8,4,frost)
  }
 }
 for(let x of [7,16,29,38]){
  const u=x*16-1,s=x<22?-1:1;
  r(u-2,197,4,30,ink);r(u-1,197,2,29,oak);
  for(let i=0;i<14;i++){
   const y=197+sin((i/14)*Math.PI)*3;
   r(u+s*i,y,1,10,'#913443');r(u+s*i,y,1,8,'#da4347')
  }
  oval(u,195,2,2,amber);star(u+7*s,204,butter)
 }
 // A line of boots through the square and tracks that double back on the pond.
 for(let j=0;j<10;j++){
  const x=342+sin(j*.8)*4,y=414+j*8;
  r(x-3,y,2,3,shadow);r(x+2,y+4,2,3,shadow)
 }
 for(let i=0;i<46;i++){
  const x=n(w),y=411+n(63);
  r(x,y,2,1,powder);r(x+3,y-2,1,2,powder)
 }
 for(let i=0;i<2;i++){
  for(let j=0;j<6;j++){
   const x=(i?480:126)+j*10,v=448+round(12*sin(j*.75));
   oval(x,v,2,1,shadow);r(x-2,v-3,1,1,shadow);r(x,v-4,1,1,shadow);r(x+2,v-3,1,1,shadow)
  }
  for(let j=0;j<200;j++){
   const t=j*.0314,v=382+10*sin(t),u=(i?451:270)+28*sin(2*t);
   r(u,v,2,1,white);r(u+3,v+2,1,1,frost)
  }
 }
 // Bottom landing and the red lift car. Passengers board from above the cable.
 for(let i=0;i<9;i++){
  const x=288+16*i;
  wood(x-1,495,18,67);r(x,496,4,63,oak);r(x+3,502+n(25),1,19,pine);
  for(let y of [500,528,553])r(x+7,y,2,2,ink)
 }
 for(const x of [284,427]){
  wood(x,492,9,70);snow(x-3,493,15);
  for(let j=0;j<4;j++)wood(x-3,493+17*j,15,8)
 }
 for(let i=0;i<2;i++){
  const x=i?431:289;
  wood(x-7,521,15,45);snow(x-9,522,19);
  line(x,527,x+(i?118:-118),h+6,ink,3);line(x,528,x+(i?118:-118),h+7,steel);
  oval(x,527,6,6,ink);oval(x,527,4,4,amber);oval(x,527,2,2,navy)
 }
 r(287,552,149,7,ink);r(287,553,149,2,amber);
 for(let i=0;i<7;i++)r(303+i*18,551,8,5,ink);
 for(const u of [318,402]){
  line(u,551,u-31,609,ink,3);line(u+1,551,u-30,609,steel)
 }
 wood(320,555,81,41);r(323,555,75,36,'#b82f41');r(324,556,73,28,'#fa5746');
 r(321,580,79,3,amber);r(324,589,73,3,pine);r(328,595,65,3,ink);
 for(const j of [-2,-1,1,2]){
  const x=360+15*j;
  r(x-6,559,13,18,ink);r(x-5,560,11,15,j>0?fir:teal);r(x-4,560,9,8,sky);r(x-4,560,9,3,frost);
  line(x-3,567,x+2,562,white)
 }
 r(352,556,17,39,ink);r(354,558,13,35,pine);r(355,560,11,15,butter);r(360,558,1,35,ink);
 snow(318,556,85);r(344,548,32,3,ink);
 for(let s of [-1,1]){
  const x=360+s*35;r(x-4,582,9,7,ink);r(x-3,583,7,4,butter);glow(x,584,18,'#ffb34dc5')
 }
 streetlight(18,31);streetlight(26,31);
 for(let i=0;i<3;i++){
  line(355,534+4*i,360,537+4*i,amber,2);line(360,537+4*i,365,534+4*i,amber,2)
 }
 // Tide pools and drifts give way to fallen snow.
 for(const [x,y] of [[130,305],[590,303],[191,328],[528,330],[295,431],[430,422],[221,474],[509,479]]){
  oval(x,y,12,3,powder);
  for(let i=-2;i<=2;i++){
   const a=x+i*3,b=y-4+round(3*sin(i*12+x));
   line(a,y,a+i,b,teal);r(a+i,b,3,2,i%2?'#d94746':'#d46875');r(a+i,b,2,1,white)
  }
 }
 for(let i=0;i<150;i++){
  const x=n(w),y=n(h-150)+150;
  if(path.has(floor(x/16)+','+floor(y/16)))r(x,y,1,1,white)
 }
 c.putImageData(page,0,0);
 for(let [u,v,a,k] of lights){
  const fade=c.createRadialGradient(u,v,0,u,v,a);fade.addColorStop(0,k);fade.addColorStop(1,'#ffecd300');
  c.fillStyle=fade;c.fillRect(u-a,v-a,2*a,2*a)
 }
 return {W,H,cv,blocked,surf,decor:[]}
}
;

// ── glacier-land.js ──
'use strict';
// Frostlock's flooded excavation and the polar vault share the same ice and alloy.
function buildGlacier(open=false){return paintPolarTerrain(false,open)}
function buildVault(){return paintPolarTerrain(true,true)}
function paintPolarTerrain(vault,open){
 const W=vault?23:37,H=vault?22:32,w=W*16,h=H*16,X=w/2;
 const cv=tileCanvas(w,h),ctx=cv.getContext('2d'),rng=prng(vault?877:2861);
 const {min,max,round,floor,sin,cos,sqrt,abs,ceil,PI}=Math;
 const n=m=>floor(rng()*m),pick=a=>a[n(a.length)];
 const blocked=new Set(),surf=[],lights=[];
 let ledge=null;
 const night='#0a1236',ink='#192152',dusk='#34317a',purple='#684998',lilac='#9c80db',mist='#dccfff',
  deep='#183876',blue='#295db0',aqua='#268cce',glacier='#65bcec',foam='#b1e7ff',snow='#f3ffff',
  lake='#156692',mint='#54fbdd',frost='#c5fff9',rose='#ff87b2',peach='#ffe1cd',
  steel='#495187',tin='#8d9abb',gold='#eea75c',copper='#ba6361',wine='#743766';
 const glow=(x,y,r,c)=>lights.push([x,y,r,c]);
 const mote=(x,y)=>surf.push([x,y,rng()*6.28]);
 function r(x,y,a,b,col){
  ctx.fillStyle=col;ctx.fillRect(round(x),round(y),round(a),round(b))
 }
 function line(x,y,u,v,s,col){
  const z=max(1,ceil(abs(u-x)),ceil(abs(v-y)));
  for(let i=0;i<=z;i++)r(x+(u-x)*i/z,y+(v-y)*i/z,s,s,col)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.24))**2));r(x-d,y+j,2*d+1,1,col)
  }
 }
 function poly(col,...xy){
  const ys=xy.filter((_,i)=>i%2),bottom=max(...ys);
  for(let j=min(...ys);j<bottom;j++){
   const edge=[];
   for(let i=0;i<xy.length;i+=2){
    const k=(i+2)%xy.length,x=xy[i],y=xy[i+1],u=xy[k],v=xy[k+1];
    if((j>=y)!==(j>=v))edge.push(round(x+(u-x)*(j-y)/(v-y)))
   }
   edge.sort((a,b)=>a-b);for(let i=0;i<edge.length;i+=2)r(edge[i],j,edge[i+1]-edge[i]+1,1,col)
  }
 }
 function star(x,y,col=snow){
  r(x-2,y,5,1,col);r(x,y-3,1,7,col);r(x-1,y-1,3,3,col)
 }
 function flake(x,y,a,col){
  for(let j=0;j<6;j++){
   const t=PI*(j/3+.5),b=x+cos(t)*a*.55,d=y+sin(t)*a*.55;
   line(x,y,x+a*cos(t),y+a*sin(t),2,col);
   for(let s of [-1,1])line(b,d,b+a*.34*cos(t+s*.87),d+a*.34*sin(t+s*.87),2,col)
  }
  oval(x+1,y+1,3,3,col)
 }
 function gem(x,y,a,b,col,lit){
  poly(ink,x,y-b-2,x+a+2,y,x,y+b+2,x-a-2,y);
  poly(col,x,y-b,x+a,y,x,y+b,x-a,y);poly(lit,x,y-b,x,y+1,x-a,y);
  line(x-a,y,x,y-b,1,snow);line(x+a,y,x,y+b,1,foam)
 }
 // Long split facets give each icicle a different internal reflection.
 function shard(x,y,a,b,lean=0,bright=true,pink=false){
  const [lo,mid,high,side,tip]=pink?[purple,lilac,rose,mist,snow]:bright?[blue,aqua,glacier,foam,frost]:[ink,deep,blue,dusk,aqua];
  const u=x+lean,v=y-b,m=x+round(lean*.69),q=y-round(b*.72);
  poly(lo,x-a,y,x-a,q,x-2+lean,v,x+a,y-round(.61*b),x+a,y);
  poly(mid,x-a,y,x-a,q,u,v,m+1,q,x,y);
  poly(side,x-a,q,u,v,m+1,q,x-a,y);
  poly(high,x,y,m+1,q,x+a,y-round(.61*b),x+round(a*.5),y);
  poly(tip,u,v,x-a,q,m+1,q);
  line(u,v,x+a,y-round(.61*b),1,side);
  line(x-a,q,x-a/2,y-round(.5*b),1,high)
 }
 function cluster(x,y,a,b,pink=false){
  oval(x,y,a*2,5,deep);
  shard(x-a,y,a,round(b*.66),-a,true,pink);shard(x+a,y,a,round(b*.52),a);
  shard(x,y+3,a,b,round(a/3),true,pink);
  shard(x-2,y+4,ceil(a/2),round(b*.38),-a);
  glow(x,y-b*.7,b*.62,pink?'#fc57ad88':'#18dbff84');
  star(x-2,y-b*.72);mote(x,y-b)
 }
 function plinth(x,y,a,b){
  oval(x,y,a+3,7,deep);r(x-a,y-b,a*2,b,night);
  for(const s of [-1,1]){
   const u=x+(s<0?-a:0);
   r(u+1,y-b,a-2,b-2,s<0?steel:dusk);r(u+2,y-b,a-4,2,tin);r(u+3,y-5,a-6,1,copper);
   r(x+s*(a-5)-1,y-b+4,2,b-8,tin)
  }
  oval(x,y-b,a,5,night);oval(x,y-b-1,a-2,4,tin);oval(x,y-b-1,a-5,3,steel)
 }
 // Background gradients are built from discrete bands so the ice stays sharp.
 r(0,0,w,h,night);
 if(vault){
  for(let i=0;i<10;i++)r(0,i*16,w,16,['#111844','#15225a','#1d2c70','#273785','#43449e','#644fa8','#885eb0','#be78c3','#de9cc5','#ffb5c9'][i]);
  ctx.globalCompositeOperation='lighter';
  for(let j=0;j<2;j++)for(let i=0;i<w;i++){
   const v=round(30+j*28+13*sin(i*.034+j*3)+22*sin(i*.012+j*2)+n(2));
   const z=33+n(5)+round(7*sin(i*.09));
   for(let t=0;t<8;t++){
    ctx.globalAlpha=(8-t)*.072;
    r(i,v-floor(z*t/8),1,ceil(z/8),j?i<135?lilac:mint:i<177?mint:rose)
   }
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
  for(let j=0;j<95;j++)r(n(w),n(119),1,1,pick([snow,mist,glacier]));
  for(const [x,y] of [[31,82],[89,27],[248,42],[316,15],[202,11]])star(x,y);
  for(let i=0;i<2;i++)for(let x=-25;x<w;x+=23+n(31)){
   const top=75+i*22+n(53),k=x-20+n(40);
   poly(i?dusk:lilac,x-60,179,k,top,x+71,179);
   poly(i?steel:mist,x-60,179,k,top,x-15,179);
   poly(i?mist:snow,k,top,k-16,top+24,k-4,top+18,k+2,top+13,k+14,top+19)
  }
 }else{
  for(let i=0;i<6;i++)r(0,25*i,w,27,[night,ink,deep,blue,glacier,foam][i]);
  for(let x=-14;x<w+30;x+=18+n(18)){
   shard(x,155,23+n(16),68+n(90),n(65)-32,false);
   shard(x,163,14+n(12),22+n(75),n(28)-14)
  }
 }
 // A derelict boring rig sits half-frozen along the far bank.
 function rig(x,y){
  for(const [ax,ay,bx,by] of [[x-18,y-42,x+27,y-97],[x+27,y-97,x+92,y-74],[x+92,y-74,x+97,y-28]]){
   for(let j=0;j<4;j++)line(ax-j*2,ay-j*2,bx-j*2,by-j*2,13-j*3,[night,steel,copper,gold][j]);
   oval(ax+4,ay+3,9,9,ink);oval(ax+4,ay+3,6,6,copper);oval(ax+4,ay+3,3,3,tin)
  }
  for(let i=0;i<6;i++){
   const a=15-i*2,v=y-29+5*i;
   r(x+101-a,v,a*2,5,night);r(x+103-a,v+1,2*a-3,3,steel);r(x+104-a,v+1,a-1,2,tin)
  }
  line(x-34,y-39,x+18,y-100,2,ink);
  line(x+18,y-100,x+101,y-78,1,night);
  r(x-60,y-21,124,20,night);
  for(let i=-57;i<=57;i+=18){
   oval(x+i,y-12,12,12,ink);oval(x+i,y-12,8,8,steel);oval(x+i,y-12,4,4,night);
   r(x+i-5,y-18,9,2,tin)
  }
  r(x-63,y-43,119,22,night);r(x-60,y-40,114,15,wine);r(x-60,y-38,114,8,copper);
  r(x-56,y-43,92,4,gold);
  for(let i=0;i<5;i++)r(x-54+5*i,y-38,3,12,ink);
  r(x-51,y-60,8,17,ink);r(x-50,y-60,3,17,tin);
  r(x-28,y-71,47,44,ink);r(x-25,y-68,40,38,copper);r(x-25,y-66,40,23,gold);
  for(let i=0;i<2;i++){
   const u=x-23+i*18;
   r(u,y-64,17,20,ink);r(u+2,y-63,13,16,deep);r(u+3,y-62,11,8,lake);
   line(u+3,y-51,u+12,y-62,2,glacier)
  }
  r(x-30,y-73,49,4,foam);r(x-27,y-74,27,2,snow);
  r(x+27,y-31,19,8,ink);r(x+29,y-30,15,4,rose);glow(x+35,y-29,22,'#f5798288');
  ctx.globalAlpha=.39;
  for(let i=0;i<6;i++)shard(x-67+22*i,y+4,15,15+n(53),14);
  ctx.globalAlpha=1;
  for(let i=0;i<11;i++)r(x-64+n(120),y-n(24),3+n(9),1,foam)
 }
 if(!vault){
  rig(109,127);
  for(let i=0;i<6;i++)shard(384+i*39,136,23+n(10),43+n(87),n(45)-22,true,i===2);
  for(let x=-8;x<w+22;x+=14+n(18)){
   const big=x<47||x>360;
   shard(x,-8,10+n(14),-(18+n(big?93:25)),n(13)-7,n(4)!==0)
  }
 }
 const bank=vault?160:128;
 // Rippling ice reflects the distant shore and trapped machinery.
 for(let j=bank;j<h;j++){
  const z=j-bank;
  r(0,j,w,1,[aqua,lake,deep,ink,night][min(4,floor(z/23))]);
  if(z<92){
   ctx.globalAlpha=.5-z*.005;
   ctx.drawImage(cv,0,bank-z-1,w,1,n(11)-6,j,w,1);
   ctx.globalAlpha=1
  }
  if(z<90)for(let i=0;i<4;i++)r(n(w),j,3+n(31),1,pick([blue,glacier,lake,deep]))
 }
 for(let i=0;i<145;i++){
  const x=n(w),y=bank+n(h-bank);
  r(x,y,2+n(7),1,pick([deep,lake,aqua]));if(i%4===0)mote(x,y)
 }
 function floe(x,y,a){
  poly(blue,x-a,y,x-5,y-8,x+a,y-4,x+a-3,y+4,x-3,y+8,x-a,y+4);
  poly(foam,x-a,y,x-5,y-8,x+a,y-4,x+a-3,y+1,x-3,y+3);
  line(x-a,y,x-6,y-8,1,snow);r(x-5,y,9,1,glacier)
 }
 for(let i=0;i<14;i++)floe(n(w),bank+12+n(75),5+n(17));
 // Every playable shelf has an icy wall. Lay the walkable surface over the
 // cliff using the same spans that control collision.
 const shelves=[];
 function row(y,l,u){shelves.push([y,l,u])}
 if(vault){
  for(let j=7;j<=20;j++){
   const half=[2,4,5,5,6,6,6,6,5,4,3,2,1,1][j-7];row(j,11-half,11+half)
  }
 }else{
  row(6,15,21);row(7,14,22);row(8,15,21);
  if(open)for(let y=9;y<=16;y++)row(y,17,19);
  for(let y=15;y<=26;y++){
   const a=[2,3,4,4,3,3,2,3,4,4,3,2][y-15];
   row(y,6-a,6+a);row(y,30-a,30+a)
  }
  for(let y=17;y<=29;y++){
   const a=[3,4,5,5,5,6,6,6,5,4,3,2,1][y-17];row(y,18-a,18+a)
  }
  for(const y of [18,19,23,24])row(y,8,28)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)blocked.add(x+','+y);
 for(const [y,l,u] of shelves)for(let i=l;i<=u;i++)blocked.delete(i+','+y);
 for(const [y,l,u] of shelves)for(let i=l;i<=u;i++){
  if(!blocked.has(i+','+(y+1)))continue;
  const x=i*16,v=(y+1)*16;
  r(x,v,16,56,ink);r(x,v,12,41,deep);r(x+1,v,4,38,blue);r(x+6,v,2,24,glacier);
  shard(x+8,v-1,7,-(15+n(37)),n(7)-3,n(5)!==0);
  shard(x+2,v-1,3,-(7+n(17)),0)
 }
 const pass=(i,j)=>i>=0&&i<W&&j>=0&&j<H&&!blocked.has(i+','+j);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  if(!pass(i,j))continue;
  const x=i*16,y=j*16,isLink=!vault&&j>8&&j<17&&i>14&&i<22;
  const icy=vault||open,base=icy?'#77c7ed':'#639bda',tint=icy?'#97e0fa':'#77afe6';
  r(x,y,16,16,isLink?lake:base);
  if(!isLink){
   if(!n(3))poly(tint,x,y+7,x+15,y+1,x+15,y+6,x,y+10);
   for(let t=0;t<3;t++)r(x+n(12),y+n(15),1+n(4),1,pick([tint,base,glacier]));
   if(!n(8)){
    line(x+4,y+14,x+7,y+9,1,blue);line(x+7,y+9,x+14,y+7,1,blue);
    line(x+7,y+10,x+14,y+8,1,tint)
   }
  }
  if(!pass(i,j-1)){r(x,y,16,4,foam);r(x,y,16,2,snow)}
  if(!pass(i,j+1)){r(x,y+13,16,3,foam);r(x,y+13,16,1,snow);r(x,y+16,16,1,blue)}
  for(let s of [-1,1])if(!pass(i+s,j)){
   const a=s<0?x:x+12;
   r(a,y,4,16,foam);r(a+(s<0?0:3),y,1,16,snow);
   for(let ii=0;ii<5;ii++)r(a+n(4)-2,y+n(14),4,2,foam)
  }
 }
 function stair(y){
  for(let i=0;i<4;i++){
   r(X-20,y+i*4,40,4,blue);r(X-20,y+i*4,40,2,foam);r(X-20,y+i*4,40,1,snow)
  }
 }
 function pylon(x,y,z){
  plinth(x,y,13,15);r(x-7,y-z,15,z-15,night);
  r(x-6,y-z,12,z-16,steel);r(x-4,y-z,3,z-16,tin);
  r(x,y-z,3,z-16,ink);r(x+1,y-z,1,z-16,mint);
  for(const q of [y-24,y-z+7,y-z]){
   r(x-9,q,19,6,ink);r(x-9,q+1,19,3,copper);r(x-7,q+1,14,1,peach)
  }
  gem(x,y-z-9,7,11,mint,snow);glow(x,y-z-7,28,'#40ffe99a');mote(x,y-z-18)
 }
 function gateway(y){
  for(let i=0;i<5;i++){
   const a=49-i*3,col=[night,steel,tin,ink,night][i];
   oval(X,y-38,a,42-i*3,col);r(X-a,y-38,2*a+1,38,col)
  }
  if(open){
   for(let i=0;i<5;i++)r(X-33,y-39+i*8,67,8,[deep,blue,aqua,glacier,frost][i]);
   for(let k=0;k<15;k++)mote(X-31+n(62),y-12-n(34));
   glow(X,y-12,65,'#39e2ffad')
  }else{
   for(let s of [-1,1]){
    for(let j=1;j<36;j++){
     const z=round(37+sqrt(36**2-j*j));
     r(X+s*j,y-z,1,z-1,[ink,deep,steel,blue][floor(j/5)%4])
    }
    for(let j=0;j<4;j++)shard(X+s*(6+8*j),y,6,15+n(28),s*4)
   }
   gem(X,y-38,13,17,purple,rose)
  }
  for(let s of [-1,1])pylon(X+s*44,y,46);
  for(let i=-4;i<=4;i++){
   const a=i*.265;
   oval(X+43*sin(a),y-38-35*cos(a),2,2,open?mint:rose)
  }
  gem(X,y-74,10,14,open?mint:rose,snow)
 }
 function mirror(x,y,s){
  plinth(x,y,27,16);r(x-4,y-39,9,23,ink);r(x-3,y-32,4,16,tin);
  for(let j=0;j<6;j++)oval(x,y-44,24-j,30-j,[night,gold,peach,copper,ink,deep][j]);
  oval(x-s*2,y-45,16,22,blue);oval(x-s*4,y-49,13,15,aqua);
  for(const k of [-11,-5,4])line(x+k-7,y-37,x+k+7,y-57,3,k===4?foam:glacier);
  for(const side of [-1,1])gem(x+24*side,y-42,5,7,rose,peach);
  gem(x,y-17,5,7,mint,snow);star(x+7,y-52);
  glow(x,y-45,39,open?'#50efe59a':'#68b0ed91');mote(x,y-51)
 }
 function seal(y){
  if(open){
   for(let j=0;j<10;j++){
    const v=144+16*j;
    r(X-22,v,44,16,aqua);r(X-19,v,38,15,glacier);
    r(X-19,v,38,2,foam);line(X-19,v+13,X+4,v+3,2,foam);
    for(const s of [-1,1]){
     r(X+s*23-1,v,3,16,mint);r(X+s*20-1,v,2,16,snow);
     if(j%2===0)glow(X+s*22,v,37,'#1affc97c')
    }
   }
  }else{
   r(X-37,y-55,75,55,night);r(X-34,y-52,69,50,steel);
   for(let i=0;i<8;i++)r(X-31+i*8,y-49,6,48,deep);
   for(let i=0;i<7;i++)oval(X,y-33,34-i,34-i,[night,tin,snow,steel,dusk,rose,ink][i]);
   for(let i=0;i<12;i++)oval(X+31*cos(i*PI/6),y-33+31*sin(i*PI/6),2,2,foam);
   flake(X-1,y-34,23,frost);gem(X,y-33,6,8,rose,peach);
   glow(X,y-33,50,'#c44acd72')
  }
  for(const s of [-1,1])pylon(X+37*s,y,open?34:48)
 }
 function capsule(x,y){
  // A nose-down rescue capsule is caught in the eastern wall of the array.
  const a=(u,v)=>[x+u+round(.54*v),y+v-round(.54*u)];
  for(let i=0;i<5;i++){
   const b=22-i;
   poly([night,steel,tin,ink,copper][i],...a(-37+i,-9),...a(-19,-b),...a(27,-b),...a(29,b),...a(-19,b),...a(-37+i,8))
  }
  for(let i=0;i<4;i++){
   const u=26+4*i;
   line(...a(u,-18),...a(u,16),6,ink);line(...a(u,-16),...a(u,14),3,tin)
  }
  poly(gold,...a(-28,-10),...a(-19,-17),...a(23,-17),...a(23,-6),...a(-28,-4));
  for(const u of [8,17]){
   line(...a(u,-18),...a(u,14),7,wine);line(...a(u+1,-18),...a(u+1,14),4,peach)
  }
  for(let i=0;i<5;i++)oval(x-12,y+5,14-i,14-i,[ink,steel,foam,ink,deep][i]);
  oval(x-14,y+2,7,6,aqua);line(x-20,y+4,x-13,y-3,2,foam);
  r(x+9,y-14,5,4,rose);glow(x+11,y-11,21,'#ff5f8fa0');
  ctx.globalAlpha=.58;
  for(let i=0;i<6;i++)shard(x-32+i*13,y+32,10,17+n(28),-9);
  ctx.globalAlpha=1
 }
 if(vault){
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=X+s*(78+24*i),y=170+9*i;
    shard(x,y,23,70+n(31),s*13,false);
    shard(x,y,13,41+n(36),s*6)
   }
   cluster(X+s*160,267,11,66);
   cluster(X+s*119,311,12,54,true);
   pylon(X+s*83,166,61);
   pylon(X+s*103,259,55);
   pylon(X+s*56,313,36);
  }
  cluster(51,136,13,58,true);capsule(306,109);
  stair(142);
  for(let i=0;i<8;i++){
   oval(X,215,92-i,63-i,[night,tin,steel,gold,night,dusk,mint,deep][i])
  }
  oval(X,215,79,52,blue);oval(X,215,76,50,'#3577bf');
  for(let i=0;i<12;i++){
   const a=PI*i/6;
   gem(X+89*cos(a),215+60*sin(a),4,5,rose,peach);
   for(let j=0;j<26;j++){
    const t=a+.017*j;
    r(X+56*cos(t),215+37*sin(t),2,2,glacier)
   }
  }
  flake(X-1,214,30,foam);gem(X,215,8,11,mint,snow);
  glow(X,215,79,'#32bdea58');stair(303);stair(320);
  for(let i=8;i<=14;i++)for(let j=7;j<=8;j++)blocked.add(i+','+j)
 }else{
  gateway(95);
  for(const s of [-1,1]){
   for(let j=0;j<6;j++){
    const x=X+s*(247+n(40)),y=202+j*58;
    shard(x,y,24,71+n(64),s*14,false);cluster(x,y,11,48+n(42),j===3)
   }
   cluster(X+s*165,212,9,51);cluster(X+s*106,279,10,44,true);
   cluster(X+s*111,355,8,32);cluster(X+s*121,467,17,84);
   cluster(X+s*73,499,13,60,true);
   pylon(X+s*40,465,42);
   // Buried light pipes trace the two mirror routes to the seal.
   const wire=open?mint:mist;
   for(let i=0;i<4;i++){
    const t=3-i*2,k=[lake,glacier,wire,foam][i];
    line(X+s*190-2,279+t,X+s*167-2,302+t,3,k);
    r(X+(s<0?-167:37),302+t,130,3,k)
   }
   for(const d of [71,110,153]){
    const u=X+s*d;
    gem(u,303,4,4,wire,snow);if(open)glow(u,302,19,'#82ffbfab')
   }
   mirror(X+s*192,255,s);
   for(let i=0;i<8;i++){
    const x=X+s*(18+(i%2)*5),y=403-i*8;
    oval(x,y,2,3,blue);r(x-1,y,3,2,glacier)
   }
  }
  seal(303);stair(448);stair(464);
  ledge=tileCanvas(50,47);
  ledge.getContext('2d').drawImage(cv,95,350,50,47,0,0,50,47);
  // Pippa's scarf trails down a ledge beside the western track.
  oval(119,379,19,4,blue);oval(116,376,13,5,foam);
  for(const [dx,dy,c] of [[-1,2,wine],[0,0,'#e62859'],[0,-2,'#ff6b6b']]){
   line(104+dx,369+dy,121+dx,374+dy,5,c);
   line(121+dx,374+dy,133+dx,365+dy,5,c);
   line(115+dx,373+dy,109+dx,380+dy,5,c)
  }
  line(129,367,132,371,2,peach);line(108,369,107,375,2,peach);
  glow(120,374,23,'#f43f6e50');star(135,361);
  for(const [a,b,d,e] of [[5,15,7,15],[29,15,31,15],[7,23,7,23],[16,17,16,18],[20,17,20,18]])
   for(let i=a;i<=d;i++)for(let j=b;j<=e;j++)blocked.add(i+','+j);
  if(!open)for(let i=17;i<=19;i++)for(let j=17;j<=18;j++)blocked.add(i+','+j)
 }
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [x,y,a,col] of lights){
  const grad=ctx.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,col);grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grad;ctx.fillRect(x-a,y-a,a*2,a*2)
 }
 ctx.restore();
 return {W,H,cv,blocked,surf,ledge,decor:[]}
}
;

// ── frost.js ──
'use strict';
// Frostlock's field sprites. Each pose is painted once. The reflected
// direction shares the same bitmap, including the contact point of the feet.
const {drawTitan,drawFrost}=(()=>{
 const atlas=new Map();
 const colors={
  k:'10142b',n:'20233e',s:'36416a',m:'576993',l:'879ac5',p:'bccbec',w:'e7efff',I:'fffbef',W:'ffffff',
  a:'093557',b:'1557a3',c:'158bdf',d:'27c9ff',e:'78f4ff',f:'cbffff',
  A:'362e40',B:'514751',C:'75686a',D:'99877b',E:'bca998',F:'e5d0b9',
  v:'362957',V:'593a8d',u:'9159cd',U:'cd9bea',
  r:'661837',R:'c33956',o:'fd8291'
 };
 const palette={};
 for(const [key,hex] of Object.entries(colors)){
  const n=parseInt(hex,16);
  palette[key]=[n>>16,(n>>8)&255,n&255,255]
 }
 function sprite(width,height,draw,...pose){
  const canvas=tileCanvas(width,height),ctx=canvas.getContext('2d');
  const map=Array(width*height);
  let dx=0,dy=0;
  function shift(x=0,y=0){dx=x;dy=y}
  function dot(k,x,y){
   x+=dx;y+=dy;
   if(x>=0&&x<width&&y>=0&&y<height)map[x+y*width]=k
  }
  function line(k,...a){
   for(let j=2;j<a.length;j+=2){
    const x=a[j-2],y=a[j-1],u=a[j],v=a[j+1],n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++)dot(k,Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n))
   }
  }
  function fill(k,...a){
   let top=height,bottom=0;
   for(let i=1;i<a.length;i+=2){top=Math.min(top,a[i]);bottom=Math.max(bottom,a[i])}
   const cuts=[];
   for(let y=top;y<bottom;y++){
    cuts.length=0;
    for(let j=0;j<a.length;j+=2){
     const p=(j+2)%a.length;
     if((a[j+1]>y)===(a[p+1]>y))continue;
     cuts.push(Math.round(a[j]+(y-a[j+1])*(a[p]-a[j])/(a[p+1]-a[j+1])))
    }
    cuts.sort((x,y)=>x-y);
    for(let j=0;j<cuts.length;j+=2)for(let x=cuts[j];x<=cuts[j+1];x++)dot(k,x,y)
   }
   line(k,...a,a[0],a[1])
  }
  function rim(k,...a){fill(k,...a);line('k',...a,a[0],a[1])}
  function art(x,y,...rows){
   rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')dot(row[i],x+i,y+j)})
  }
  draw({dot,line,fill,rim,art,shift},...pose);
  const image=ctx.createImageData(width,height);
  for(let i=0;i<map.length;i++){
   const key=map[i]||((map[i-1]||map[i+1]||map[i-width]||map[i+width])?'k':null);
   if(key)image.data.set(palette[key],4*i)
  }
  ctx.putImageData(image,0,0);return canvas
 }
 function paint(c,x,y,w,h,flip,draw,...pose){
  const key=w+':'+pose.join(':');
  if(!atlas.has(key))atlas.set(key,sprite(w,h,draw,...pose));
  c.save();c.imageSmoothingEnabled=false;
  c.translate(Math.round(x),Math.round(y));
  if(flip)c.scale(-1,1);
  c.drawImage(atlas.get(key),-(w>>1),1-h);
  c.restore()
 }
 function titan({dot,line,fill,rim,shift,art},frame){
  const t=frame*Math.PI/16,breath=Math.round(1.4*Math.sin(t));
  const rise=Math.round(Math.cos(t+.6)),sway=Math.round(Math.cos(t));
  const roar=frame>=21&&frame<=27;
  const glow=roar?'f':frame%8<3?'e':'d';
  const spark=(x,y)=>art(x-2,y-2,'..e','..f','efWfe','..f','..e');
  // Plant the four feet at different depths. The rear pair are kept in shade.
  function paw(x,y,light,large=false){
   shift(x,y);
   const step=large?6:4,w=step*2+1;
   rim(light?'l':'m',-w,0,-w+1,-4,-5,-7,2,-9,w-2,-7,w,-3,w,1,2,3,-w+2,2);
   fill(light?'p':'l',-w+1,-1,-w+2,-4,0,-7,w-3,-6,w-1,-2,w-6,-3,2,0,-4,-3);
   // The white wrist curls over the paw. Keep the toe roots in shade.
   fill(light?'p':'l',-5,-8,3,-11,7,-9,5,-6,0,-4,-2,-6,-6,-5);
   if(light){
    fill('I',-5,-8,-1,-10,2,-9,4,-10,4,-8,7,-7,1,-8,-2,-6,-2,-8);
    line('w',-6,-6,-3,-9,-3,-7,0,-8)
   }
   for(let i=0;i<4;i++){
    const a=-w+2+step*i,b=i===0||i===3?-1:0;
    fill(light?'I':'p',a-2,b,a-1,b-3,a+1,b-5,a+3,b-2,a+2,b+1);
    line(light?'W':'l',a-1,b-2,a+1,b-4,a+2,b-3);
    rim('n',a-2,b+1,a,b-1,a+1,b-1,a+2,b+2,a-2,b+5,a-2,b+3);
    line('m',a-2,b+3,a-1,b+1,a,b,a+1,b+1);
    dot('p',a,b)
   }
   shift()
  }
  // Short rear leg beneath the barrel of the chest.
  rim('s',38,49,52,51,49,63,42,69,42,75,28,74,32,66,31,67,34,59);
  fill('m',33,65,40,52,45,57,42,64,39,65,41,67,34,71);
  fill('l',31,68,35,60,41,59,37,63,39,62,35,67,36,65);
  paw(35,73,false);
  // Far foreleg. The corner of its rock cuff flexes with the shoulder.
  rim('m',12,48+breath,29,45+breath,27,58,24,63,24,66,20,70,19,77,6,76,8,69,6,70,8,61,6,63);
  fill('l',8,65,14,51+breath,24,51,21,58,24,56,19,64,15,65,17,67,10,74);
  fill('p',8,62,14,52,20,54,19,58,21,57,16,63,15,59,10,68,11,63);
  fill('I',8,64,12,55,16,54,13,61,15,60,10,65,12,60);
  line('w',9,70,12,65,11,69,15,66);
  paw(11,76,true);
  shift(0,breath);
  rim('B',5,48,4,41,8,35,16,31,26,33,28,44,23,48,19,54,12,56,7,59);
  fill('C',6,54,7,44,14,38,22,35,23,41,16,42,14,49);
  fill('E',6,43,10,38,14,36,12,42,9,43,8,48);
  line('A',5,49,12,47,15,42,22,41);
  fill('b',6,54,12,46,16,45,13,49,9,50);
  line(glow,7,53,11,47,13,47,17,43);
  fill('l',4,46,6,38,12,33,17,32,22,34,13,37,10,43,9,40,6,46,6,43);
  fill('W',4,43,7,37,13,33,19,33,11,36,9,39,8,38);
  // Broad rump, short tufted tail and the near hock.
  shift(sway,rise);
  rim('m',79,38,90,39,97,43,101,47,97,46,101,51,93,49,86,52);
  fill('p',83,39,91,41,97,44,94,44,99,48,92,46,89,50);
  fill('I',85,40,91,41,95,43,92,43,95,46,90,45);
  shift();
  rim('l',62,43,76,36+rise,89+sway,42+rise,95+sway,52,94,55,101,61,98,61,102,68,100,69,102,77,87,77,86,70,81,66,82,68,73,63,65,57);
  fill('m',65,52,77,49,87,58,86,55,92,63,91,68,96,70,95,73,88,74,86,67,82,64,82,66,73,61);
  fill('p',79,40,88+sway,43+rise,94+sway,52,92,53,99,59,95,58,100,66,97,64,99,71,94,69,91,63,87,61,87,64,82,57,79,50);
  fill('I',81,42,89+sway,45+rise,92,49,91,48,94,54,92,52,97,57,94,57,98,63,95,61,96,67,92,60,89,59,86,54,87,57,82,50,85,51);
  line('w',92,66,95,70,98,68,97,71);
  fill('l',86,56,91,60,91,57,96,63,92,61,93,66,89,60,88,61);
  line('w',91,46,92,51,90,49,91,54);
  paw(95,77,true);
  shift(0,breath);
  rim('s',21,31,38,14,64,12,83,34,78,53,64,61,49,66,44,63,44,66,37,62,33,60,24,54);
  fill('m',25,41,50,30,57,45,51,54,52,61,45,58,47,62,38,58,39,61,32,56);
  fill('l',31,44,41,50,45,51,48,56,44,54,46,58,37,54);
  // Near wrist bends inwards over the widest paw.
  shift();
  rim('m',48+sway,45+breath,67+sway,36+breath,77+sway,44+breath,78+sway,54+breath,74,59,75,62,70,68,70,74,65,81,43,80,47,75,44,76,47,67,43,70,44,61,48,54);
  fill('l',49,51+breath,61+sway,43+breath,73+sway,43+breath,77+sway,52+breath,72,58,74,62,69,65,69,72,65,76,56,72,46,76,51,65,45,68,47,58);
  fill('p',49,48+breath,68+sway,42+breath,74+sway,44+breath,75+sway,52+breath,70,58,72,60,68,65,67,71,70,75,62,72,62,75,55,72,47,76,53,65,46,68,48,59,51,56,48,57);
  fill('I',50,49+breath,67+sway,42+breath,71+sway,47+breath,72,55,67,60,71,58,68,63,65,66,66,69,60,66,62,70,56,68,51,72,55,65,51,66,54,60,46,66,49,59,53,56,50,57,55,51);
  fill('W',48,62,50,57,58,51,55,57,61,55,56,60,51,62,54,59);
  fill('w',49,73,53,68,52,71,59,68,56,72,60,71,56,75);
  fill('p',55,54,60,50,59,53,65,49,57,56,58,53);
  fill('p',54,68,60,62,60,65,66,61,63,66,65,67,60,66,58,69,59,65);
  line('l',65,70,67,67,67,69,70,67);
  // Splinters of ice growing out of the elbow.
  rim('c',60,61,64,53+breath,64,56,71,49+breath,70,53,77,46+breath,75,56,71,62,72,57,66,59);
  fill('e',61,60,64,54,64,57,70,51+breath,68,57,65,58);
  fill('d',68,58,76,48+breath,74,55,72,57,71,54);
  line('W',62,58,63,56,64,58,70,52,69,56,75,49+breath);
  paw(56,82,true,true);
  // The main shoulder is built from fractured basalt with a lit seam.
  shift(sway,breath);
  function crag(x,y,size){
   const a=size;
   rim('B',x-7,y+5,x-6,y-1,x+2,y-8,x+13,y-13,x+23,y-13,x+30,y-10,x+33,y-4,x+32,y+a,x+28,y+a+1,x+24,y+a-1,x+14,y+a,x+7,y+a+2,x-2,y+a+7);
   fill('C',x-6,y+3,x+1,y-5,x+14,y-11,x+23,y-11,x+31,y-6,x+31,y+2,x+24,y+1,x+13,y+2,x+2,y+6,x-4,y+9);
   fill('D',x-5,y+4,x-4,y,x+5,y-7,x+12,y-10,x+9,y-3,x+5,y+2,x+2,y+1,x-3,y+7);
   fill('E',x-5,y+2,x,y-5,x+5,y-7,x+4,y-3,x+1,y-2,x-2,y+3);
   fill('D',x+7,y+1,x+13,y-10,x+21,y-11,x+24,y-8,x+21,y-4,x+17,y-4,x+15,y-1);
   fill('E',x+8,y-2,x+14,y-10,x+18,y-10,x+14,y-6,x+14,y-4);
   fill('E',x+23,y-9,x+28,y-7,x+30,y-2,x+25,y-5);
   fill('A',x+2,y+7,x+8,y+3,x+9,y-2,x+13,y+2,x+21,y,x+14,y+4,x+10,y+3);
   fill('B',x+21,y+3,x+24,y-3,x+27,y-3,x+31,y+3,x+26,y);
   line('A',x+24,y-4,x+23,y-7,x+25,y-10);
   line('F',x-5,y+1,x,y-4,x+3,y-5)
  }
  crag(53,36,5);
  crag(52,26,6);
  fill('a',48,44,53,35,56,34,60,29,69,27,62,32,61,35,56,37,54,42);
  fill('c',50,42,54,35,57,34,60,30,66,28,61,32,60,34,55,36);
  line(glow,50,42,54,35,57,34,60,30,65,29);
  line('W',53,38,55,35,57,35);
  fill('a',67,30,70,27,75,26,78,29,74,29,71,32);
  fill(glow,69,29,72,27,75,27,73,29,71,30);
  dot('W',73,27);
  // Facets share a consistent light source on the upper left.
  function shard(x,y,w,h){
   rim('b',x-w,y,x-w+2,y-h+5,x+w-2,y-h,x+w,y-3,x+3,y+2);
   fill('c',x-w+1,y-1,x-w+3,y-h+5,x+w-2,y-h+2,x+1,y-3);
   fill('d',x-w+1,y-1,x+w-2,y-h+2,x+1,y-4);
   fill('e',x-w+2,y-h+6,x+w-2,y-h+1,x,y-5,x-w+1,y-2);
   fill('f',x-w+3,y-h+5,x+w-2,y-h+1,x,y-h+6);
   line('W',x-w+1,y-2,x-w+3,y-h+5,x+w-2,y-h+1,x+1,y-4);
   line('d',x+w-2,y-h+2,x+w-1,y-5,x+1,y-4)
  }
  shard(57,19,7,15);shard(77,19,5,10);shard(68,18,8,15);
  rim('l',45,34,47,26,54,19,59,18,62,15,72,14,81,17,85,22,85,27,81,23,79,26,75,21,74,24,69,20,64,20,61,26,60,22,56,23,53,28,52,26,49,28,47,34);
  fill('p',46,31,48,26,54,20,58,20,63,16,70,15,80,18,84,23,80,21,79,23,73,19,73,21,68,18,64,19,61,23,60,20,55,22,51,26,51,24);
  fill('W',47,29,49,25,55,20,59,19,63,16,72,15,79,18,82,21,76,18,78,20,70,17,64,18,60,21,59,20,55,21,52,24,52,23);
  if(frame%16<3)spark(72,7+frame%16);
  if(frame%16===9)spark(54,36);
  shift(-sway,breath);
  // Dense ruff arches over a hanging, faceted chest plate.
  rim('m',18,30,22,22,34,13,46,8,44,12,51,10,47,16,51,15,45,22,47,22,43,27,46,27,41,34,42,40,39,38,42,45,40,44,40,50,36,47,35,54,27,50,28,54,22,47,20,49,20,43,17,45,17,40,12,42,16,35,13,36);
  fill('l',22,29,32,15,44,9,41,14,49,11,44,17,47,16,41,23,45,22,40,28,44,27,39,33,40,37,37,35,40,43,34,40,35,48,30,45,26,48,24,43,21,45,21,41,18,43,20,37,16,40);
  rim('c',26,45,32,49,35,45,36,49,41,43,39,51,38,57,33,54,31,51,28,52);
  fill('d',27,46,31,50,32,52,30,50,29,51);
  fill('e',33,50,35,47,36,51,39,46,37,55);
  line('W',32,49,34,52,38,55);
  fill('p',17,34,30,19,43,10,40,15,48,12,42,18,46,17,40,22,43,23,38,28,42,28,37,33,39,38,36,36,37,43,34,40,31,48,27,44,26,46,23,40,22,44,21,39,17,41,19,36);
  fill('I',18,33,27,18,35,14,42,11,38,15,45,14,38,18,41,18,36,22,40,23,36,25,39,29,35,28,37,34,33,32,35,38,32,36,30,43,26,39,25,44,23,38,21,40,22,35);
  fill('W',29,20,34,16,39,14,36,18,40,17,34,20,37,21,31,22);
  fill('I',14,40,19,32,24,35,23,40,21,37,18,42,19,37);
  // A projected chin opens with the call. The lower canine follows the jaw.
  const gape=roar?3:frame<11?1:0;
  shift(-sway-(roar?1:0),breath-(roar?1:0));
  rim('r',9,24,17,23,22,31,14,35+gape,11,34+gape,13,32+gape);
  fill('k',10,25,16,25,18,28,13,31);
  fill('R',12,33+gape,17,29,19,30,15,34+gape);
  line('o',13,33+gape,17,30,18,30);
  fill('p',10,34+gape,15,34+gape,20,29,21,33,17,35+gape,14,38+gape,14,36+gape,12,37+gape);
  line('I',10,34+gape,15,35+gape,19,32);line('W',12,34+gape,12,31+gape,13,34+gape);
  rim('l',7,23,14,20,18,16,25,15,29,12,28,16,34,13,32,18,37,19,33,21,39,23,33,24,36,27,31,27,35,32,30,30,31,37,26,33,27,37,22,33,18,30,16,26,9,28);
  fill('p',8,23,14,21,19,17,27,16,31,15,29,19,34,19,30,21,36,23,30,24,34,26,29,25,33,30,28,28,29,34,24,30,25,34,19,30,16,25,9,27);
  fill('I',8,23,15,21,19,18,26,17,27,19,31,19,28,21,32,22,27,23,31,25,26,24,29,28,24,26,26,31,22,29,23,31,20,29,16,25,11,25);
  line('W',10,23,17,21,23,21,20,23,25,24);
  art(6,22,'..nssp','.smml','snnn','nkn','kk');
  art(9,26,'pwwIwp','.wpkpw','..w..w','..w');
  art(15,18,'......smm','...sssn','..kbenn','.kdcns','..ww');
  if(frame===14)art(16,20,'.kkkn','pplll');

  fill('c',17,18,22,13,21,16,26,12,24,16,30,12,27,17);
  line('e',18,17,21,14,20,17,25,13,24,16,29,13);
  line('W',21,17,24,14);
  art(24,15+(frame===15?1:0),'..nssn','.lpwwpk','pwlslmw','wpnnsmw','..plspp','....pp');
  // Break the cheek into locks, leaving a smooth, rounded muzzle.
  fill('p',19,24,23,24,21,25,27,28,22,27,23,29);
  line('l',26,28,30,30,28,30,30,34);
  line('p',30,20,34,19,31,21,35,22);
  line('l',35,25,39,26,37,27,40,29);
  line('m',37,35,40,38,38,37,39,40);
  line('p',24,39,26,41,27,38,30,41);
  line('s',8,25,12,24,16,25,19,28);
  dot('W',9,22);
  if(roar){
   const v=frame-21;
   art(6-Math.floor(v/2),30+(v%3),'..e','efWe','..f');
   dot('e',3+v%3,26-v%3);dot('W',6+v%2,36+v%4);
   if(v===2||v===3)spark(38,53)
  }
   // Fine ice crystals shed from the shoulder. Their travel loops outside
  // the silhouette, keeping the fur and paw positions independent.
  shift();
  for(let i=0;i<3;i++){
   const age=(frame+i*11)%32;
   if(age>23)continue;
   const x=84+i*4+Math.round(age*.45+Math.sin(t*2+i)),y=11+i*4+age;
   dot(age>19?'l':'e',x,y);
   if(age>6&&age<15)dot('W',x-1,y);
   if(age===10||age===11)art(x-1,y-1,'.f','fWf','.f')
  }
 }
 function wild({dot,line,art,shift},fang,walk,phase){
  // Front-left and back-right share the same stride. The body rises at
  // mid-step while the planted leg remains in contact with the ground.
  const step=walk?[-1,0,1,0][walk-1]:0;
  const bob=walk?(step?0:-1):phase>=4?-1:0;
  const flick=[0,1,1,0,-1,-1,0,0][phase];
  const blink=phase===6&&!walk;
  function leg(x,front,near){
   const sign=front===near?1:-1,heel=x+step*sign;
   const y=near?22:20;
   const raised=walk===(sign===1?4:2)?1:0;
   const ankle=y-raised-2,knee=x+(front?1:-1)+(raised?-1:0);
   const light=near?(fang?'V':'p'):(fang?'v':'m');
   const shade=fang?'n':'s';
   line(shade,x,13+bob,knee,17-raised,heel,ankle);
   line(shade,x+1,13+bob,knee+1,17-raised,heel+1,ankle);
   line(light,x-1,13+bob,knee-1,17-raised,heel-1,ankle);
   if(fang){
    art(heel-2,ankle-2,near?'..e':'..l',near?'.dcV':'.bcv',near?'pwwp':'lmml',near?'wdwd':'pblb',near?'cbc':'bsb')
   }else{
    art(heel-2,ankle-1,near?'..wp':'.ll',near?'.ccb':'.smb',near?'psll':'msss',near?'snns':'nnns')
   }
  }
  leg(8,true,false);leg(15,false,false);
  shift(0,bob);
  if(fang){
   // Glacierfang. A raised tail, a mantle of crystals, and two long fangs.
   art(19,5+flick,'..plp','.plwlm','..mVVs','..vVuV','..nVVv','.vvVn','vnnn','nnn');
   art(5,8,'.....pplllll','...lpmmmmmmml','..mmssssnsnnns','nssnsnsvnvVVvnn','nnvVnvvVvnVunnn','vvVvvnVuvvvVvnn','nnVVvnnVnvnVvn','nnvvvvnnn.vnn','..nnnnn');
   art(6,4,'......w..f','.....ep.ec...w','..w.fdewc.pwe','..wecwecpwlc..p','.pwewdpwwpppwpp','pwplpplmblmlpmlm','plmslplsVnslbnll','lm.v.lp...mb..lb','...V..l....s....b');
   art(3,10,'..wllwpw','wplpwwpl','ppwpllpm','lwpfwml','.pdebpl','..bcp','...m');
   art(2,3,'...l....l','..cd..pec','..m...cm','.ls..mVs','.ps.lpms','.pvlwpVv','snvnnnnVnn','knnnsmmnVss','nnnVpwpnnsl','nkkpwplp','npppwppwl','.nRkmlppl','.nRn.mm','..kk');
   art(1,9,'.....VV','....Vup','..nkfk','knekn','swwpp','ndRkw','.e.dp','.c.b','...b');
   dot('e',3,12);dot('n',2,12);
   if(blink)art(3,11,'..nn','ssn');
   if(phase===1||phase===2)art(18,4,'.f','eWf','.e')
  }else{
   // Frosthorn. Rounded locks frame a spiralling pair of ice horns.
   art(18,7+flick,'..wpp','.pIwwl','pwplpwI','wpIlwpw','wlppwpl','plwlpl','.lmml');
   art(5,8,'....ppppwwpp','..wwIwwpwIwwp','.wpwwlpwpwlwIpl','.lplpwllpplppwm','mlmllmwplllpppm','mlpllmlplpdplll','lppppllldedbllm','lmlllmplpbcplm','lmmmsmlmpllmm','..msmm');
   art(3,8,'....wpwwpp','..wwIwwlpww','.wpplpwplpwp','wwIIlwpwwpl','wlppwwlllwp','wpwllpwwppl','.pwwppplwl','..pwplppp','..lpdewp','...lbcl','....s');
   art(1,4,'...edee','..eebdd','.edcwpp','cdpwIpp','bcpwpw','bplpw','llwwl');
   art(2,8,'....wwp','..pwIpIp','.wllppIl','pldnwllpp','nnwwplpw','ppwwpll','..mmll');
   art(6,2,'.....pppp','...ewwppwwp','..wedceecdpw','.pecdbbcdcep','wecbppwpbdce','dcbppwpplbcd','cbwpplcdpbbd','bwpldccbcbdc','pplpdbbbddc','plwpbdeedc','..lplbbbl');
   art(6,8,'.wwpp','wIorp','Iwwpp');
   dot('R',9,9);
   art(4,10,'...np','..dk','wcnp');
   if(blink)art(5,11,'.nn','lp');
   if(phase===1||phase===2)art(12,2,'.f','eWf','.e')
  }
  shift();
  leg(11,true,true);leg(19,false,true)
 }
 function drawTitan(c,x,y,t=0){
  paint(c,x,y,108,89,false,titan,Math.floor(t/96)%32)
 }
 function drawFrost(c,kind,x,y,dir='left',walk=0,t=0){
  const gait=walk?1+Math.floor(t/106)%4:0;
  const color=c.fillStyle;
  c.fillStyle='#110f3464';c.fillRect(Math.round(x)-10,Math.round(y)-2,20,3);c.fillStyle=color;
  paint(c,x,y,26,24,dir==='right',wild,kind==='Glacierfang',gait,Math.floor(t/327)%8)
 }
 return {drawTitan,drawFrost}
})();
;

// ── ice-slide.js ──
'use strict';
// A star counts even when the skater passes over it. A move stops only at
// the last open square before a rock or the edge of the pond.
const rinks={
 west:{title:'West mirror',n:5,rocks:[10,23,1],stars:[7]},
 east:{title:'East mirror',n:6,rocks:[6,35,22,21,0,24],stars:[13,26]},
 seal:{title:'Ice seal',n:7,rocks:[12,19,46,22,25,24,10,0,44,1],stars:[31,37,32]}
};
function glacierStart(board){return {pos:board.n*(board.n-1),mask:0}}
function glacierWin(board,s){return s.pos===board.n-1&&s.mask===(1<<board.stars.length)-1}
function glide(board,s,dir){
 if(!Object.hasOwn(dirs,dir))return null;
 const [dx,dy]=dirs[dir],{n,rocks,stars}=board;
 let {pos,mask}=s;
 for(;;){
  const x=pos%n+dx,y=Math.floor(pos/n)+dy,v=y*n+x;
  if(x<0||y<0||x>=n||y>=n||rocks.includes(v))break;
  pos=v;const i=stars.indexOf(pos);if(i!==-1)mask|=1<<i
 }
 return pos===s.pos?null:{pos,mask}
}
function iceHint(board,s){
 const seen=new Set([s.pos*8+s.mask]),q=[{state:s,first:null}];
 for(const {state,first} of q){
  if(glacierWin(board,state))return first;
  for(const dir of Object.keys(dirs)){
   const v=glide(board,state,dir);if(!v)continue;
   const key=v.pos*8+v.mask;if(seen.has(key))continue;
   seen.add(key);q.push({state:v,first:first||dir})
  }
 }
 return null
}
function beginSlide(id){
 const s=progress.ice,board=rinks[id];
 if(!board||s.bells.length!==3||s.mirrors.includes(id)||s.bridge||id==='seal'&&s.mirrors.length!==2)return;
 openPanel('skate',{id,state:glacierStart(board),hint:null,history:[],started:now,until:0,dir:'up',warning:''})
}
function skateMove(cmd){
 const d=modal;if(d?.type!=='skate'||now<d.until||d.solved)return;
 const board=rinks[d.id];
 d.warning='';
 if(cmd==='hint'){d.hint=iceHint(board,d.state);sayLive('Slide '+d.hint);return}
 d.hint=null;
 if(cmd==='reset'){beginSlide(d.id);return}
 if(cmd==='undo'){if(d.history.length)d.state=d.history.pop();return}
 const v=glide(board,d.state,cmd);
 if(!v){d.warning='Blocked. Try another direction.';return}
 d.history.push(d.state);d.state=v;d.dir=cmd;d.started=now;
 const gap=Math.abs(d.history.at(-1).pos-v.pos);
 d.until=now+(reduced?0:106+47*(gap>=board.n?gap/board.n:gap));
 if(glacierWin(board,v)){
  d.solved=true;
  if(d.id==='seal')progress.ice.bridge=true;
  else progress.ice.mirrors.push(d.id);
  remember();
  if(reduced)landSlide(d)
 }else if(v.pos===board.n-1)d.warning='Collect every star first.'
}
function landSlide(d){
 if(d!==modal||!d?.solved||now<d.until)return;
 const old=world;
 if(d.id==='seal')world=chart('glacier');
 openPanel('cleared',{old,id:d.id,moves:d.history.length,started:now})
}
;

// ── frostlock.js ──
'use strict';
// The expedition lives in the current journey. Stormspire's reply is kept
// throughout the trip, including when a visitor comes back on the cable car.
const frostKinds=['Frosthorn','Glacierfang'];
const polarStops={pass:[22,30],icefall:[41,53],glacier:[18,26],icevault:[11,17]};
const snowFolk=[
 {kind:'eira',x:22,y:25},{kind:'pippa',x:33,y:18},{kind:'snowRiven',skin:'riven',x:11,y:18}
];
const snowHerd=frostKinds.map((kind,i)=>{
 const x=i?33:11,y=27;
 return {kind,x,y,i,home:{x,y},action:'Meet',type:'wild',dir:i?'left':'right',phase:0,t:0,next:500+i*355}
});
const chimeNames=['westBell','midBell','eastBell'];
const chimeLabels=['West chime','Clock chapel','East chime'];
const inSnow=(id=scene)=>Object.hasOwn(polarStops,id);
const frostSignal=()=>frostKinds.find(k=>progress.sightings.includes(k));
function newIce(){
 return {echo:{step:0,rivals:[],found:[],used:0},arrived:false,met:false,bells:[],mirrors:[],bridge:false,won:false,prism:false,decoded:false,scarf:false,gift:false,spar:false,pin:false}
}
function restoreIce(data,reply,sightings){
 const s=newIce(),v=data.ice;
 if(!reply||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;
 const valid=(options,arr)=>options.filter(k=>Array.isArray(arr)&&arr.includes(k));
 const caught=valid(frostKinds,data.sightings);sightings.push(...caught);
 if(s.met&&caught.length)s.bells=valid(chimeNames,v.bells);
 if(s.bells.length===3)s.mirrors=valid(['west','east'],v.mirrors);
 s.bridge=s.mirrors.length===2&&v.bridge===true;
 s.won=s.bridge&&v.won===true;s.prism=s.won&&v.prism===true;
 s.decoded=s.prism&&v.decoded===true;
 s.scarf=s.bells.length===3&&v.scarf===true;s.gift=s.scarf&&v.gift===true;
 s.spar=v.spar===true;s.pin=caught.length===2&&v.pin===true;
 frostlock.restore(s,v.echo);
 return s
}
function polarMap(id){
 const s=progress.ice;
 if(id==='icefall')return maps.icefall??=buildIcefall();
 if(id==='icevault')return maps.icevault=maps.icevault??buildVault();
 if(id==='pass'){
  const lit=s.bells.length===3;
  return maps[lit?'snowDay':'snowDusk']=maps[lit?'snowDay':'snowDusk']??buildFrostlock(lit)
 }
 return maps[s.bridge?'iceOpen':'iceClosed']=maps[s.bridge?'iceOpen':'iceClosed']??buildGlacier(s.bridge)
}
const frostTracks=[['pass',12,30],['pass',34,24],['pass',7,16],['pass',26,15],
 ['icefall',36,47],['icefall',12,38],['icefall',22,21],['icefall',48,36],['icefall',71,30],['icefall',57,49],
 ['glacier',8,21],['glacier',25,23],['glacier',31,18]]
 .map(([area,x,y],n)=>({kind:'frostWild'+n,type:'person',name:'Wild tracks',wildPier:true,action:'Search',x,y,area}));
function snowSites(){
 const site=(kind,name,x,y,w,h,action='Read')=>({kind,name,x,y,w,h,action,type:'site'});
 if(scene==='icefall')return [];
 if(scene==='pass')return [...snowHerd,
  ...(progress.ice.decoded?[site('skyDock','Sky Dock',30,19,68,46,'Fly')]:[]),
  site('cableHome','Aurora Spine',22,33,115,25,'Ride'),
  site('cavern','Crystal caves',22,10,128,102,'Enter'),
  ...chimeNames.map((k,i)=>site(k,chimeLabels[i],[8,22,36][i],i===1?19:11,i===1?85:61,i===1?91:86,'Wake'))
 ];
 if(scene==='glacier')return [
  site('snowTown','Village',18,29,48,18,'Leave'),
  site('west','West mirror',6,16,62,78,'Slide'),
  site('east','East mirror',30,16,62,78,'Slide'),
  site('iceDoor','Ice seal',18,19,90,74,'Slide'),
  ...(progress.ice.scarf?[]:[site('redScarf','Red scarf',7,24,40,27,'Find')]),
  site('northGate','Aurora Vault',18,6,111,91,'Enter')
 ];
 return [site('toCaves','Caves',11,20,48,18,'Leave'),
  {...site('titan','Frosttitan',11,8,113,92,'Meet'),type:'guardian'}]
}
function snowPins(){return objects().map(o=>[o.name||names[o.kind]||o.kind,o.kind,o])}
function snowGoal(){
 const s=progress.ice,goal=(target,title)=>({target,title});
 if(scene==='icefall')return frostlock.goal();
 if(scene==='pass'&&frostlock.pending())return goal('basinLift','Ride to Icefall Basin');
 if(scene==='icevault'){
  if(!s.won)return goal('titan','Meet Frosttitan');
  if(!s.prism)return goal('titan','Claim the Ice Prism');
  if(!s.decoded)return goal('titan','Read the capsule');
  return goal('toCaves','Return to the caves')
 }
 if(scene==='glacier'){
  if(s.decoded)return s.scarf?goal('snowTown','Return to the village'):goal('redScarf','Find the red scarf');
  if(s.bridge)return goal('northGate','Cross to the vault');
  if(!s.mirrors.includes('west'))return goal('west','Slide the west mirror');
  if(!s.mirrors.includes('east'))return goal('east','Slide the east mirror');
  return goal('iceDoor','Break the ice seal')
 }
 if(!s.met)return goal('eira','Meet Guide Eira');
 if(!frostSignal())return goal('Frosthorn','Study a Frost signal');
 const route=frostSignal()==='Glacierfang'?[2,1,0]:[0,1,2];
 for(const i of route)if(!s.bells.includes(chimeNames[i]))return goal(chimeNames[i],['Wake the west chime','Wake the chapel','Wake the east chime'][i]);
 if(!s.decoded)return goal('cavern','Enter the ice caves');
 if(s.scarf&&!s.gift)return goal('pippa','Return Pippa’s scarf');
 const left=frostKinds.find(k=>!progress.sightings.includes(k));
 if(left)return goal(left,'Find '+left);
 if(!s.pin)return goal('eira','Collect Eira’s pin');
 if(!s.spar)return goal('snowRiven','Challenge Riven');
 if(!s.scarf)return goal('cavern','Find Pippa’s scarf');
 return goal('skyDock','Fly to Cloudwalk')
}
function snowLog(){
 const s=progress.ice;
 return [[s.met,'Speak with Guide Eira'],[s.echo?.step===4,'The Ghost Transmission  ·  '+(s.echo?.step||0)+'/4'],[!!frostSignal(),'Study a Frost signal'],[s.bells.length===3,'Wake the chimes  ·  '+s.bells.length+'/3'],[s.mirrors.length===2,'Clear the mirrors  ·  '+s.mirrors.length+'/2'],[s.bridge,'Raise the ice bridge'],[s.won,'Defeat Frosttitan'],[s.decoded,'Read the frozen capsule']]
}
function rideCable(to){
 if(!progress.storm.reply||!['summit','pass'].includes(to))return;
 openPanel('cable',{to,started:now})
}
function disembark(){
 if(modal?.type!=='cable')return;
 if(modal.to==='spine')return takeRoad(5,!!modal.back,true);
 if(modal.to==='basin'||modal.to==='village')return frostlock.arrive(modal.to);
 if(modal.to==='summit'){enterRegion('summit',16,14,'left');remember(true);toast('Stormspire  ·  High Array');return}
 const first=!progress.ice.arrived;progress.ice.arrived=true;
 enterRegion('pass',22,30,'up');remember(true);toast(first?'Tap the goal at top left to walk to Eira.':'Frostlock Pass',3400)
}
function snowMeet(o){
 if(o.kind==='tram'){rideCable('pass');return true}
 if(!inSnow())return false;
 const s=progress.ice;
 const hint=message=>{const q=snowGoal();talk('eira',[message],q.title,()=>go(q.target))};
 if(chimeNames.includes(o.kind)){
  if(frostlock.pending()){hint('The chimes are carrying two voices. Take the east lift to Icefall Basin to separate them.');return true}
  if(!s.met||!frostSignal()){hint(!s.met?'Come and see me by the lower square. I know how to clear that ice.':'Frosthorn and Glacierfang know how to clear the frost from the bells. Find either one in the village.');return true}
  if(s.bells.includes(o.kind)){toast(o.name+' is awake.');return true}
  const old=world;s.bells.push(o.kind);remember();
  if(s.bells.length===3)world=chart('pass');
  openPanel('chime',{old,which:chimeNames.indexOf(o.kind),started:now});return true
 }
 switch(o.kind){
  case 'cableHome':rideCable('summit');break;
  case 'eira':
   if(!s.met){
    const lyra=progress.storm.reply==='lyra';
    talk('eira',[
     lyra?'Dr. Lyra called. Something beneath our village is sending the signal of her lab guide, Tideclaw. Feel those three knocks?':'Terra sent me the number on your scanner. I found it on a door sealed under the glacier. Then the knocking began.',
     lyraMoment(7),
     'Frosttitan buried the old crossing to stop the village from sinking. Now even our chimes have frozen solid.',
     progress.roads.aurora?.step===9?'Riven played me your recording. Listen closely. There’s a second voice under his.':'Riven heard his own voice on the rescue radio. The call was dated three days from now.',
     'Take '+playerPartner()+' down to Icefall Basin on the east lift. The listening post can separate the voices. I’ll stay on the line.'
    ],'Find the basin lift',()=>{s.met=true;remember();go(snowGoal().target)})
   }else if(frostlock.pending()){
    hint('Riven’s signal is coming from the listening post in Icefall Basin. Take the east lift.');
   }else if(!s.pin&&frostKinds.every(k=>progress.sightings.includes(k)))talk('eira',['Frosthorn leaves deep hoofprints. Glacierfang steps right in them to hide its trail. You spotted them both!'],'Take the Snowtrack Pin',()=>{s.pin=true;remember();toast('Snowtrack Pin added to the guide.')});
   else if(s.decoded)talk('eira',['Even the little ones can cross to the vault now. Look up when you ride the cable car. You might spot a city above the clouds.']);
   else hint(!frostSignal()?'Follow the hoofprints or the pawprints. Match a signal or win a battle.':s.bells.length<3?'Visit the two towers and the clock chapel. Play the call you recorded to get help breaking the ice.':'Follow the chimes north. The two mirrors inside the caves hold the bridge together.');
   break;
  case 'pippa':
   if(!s.scarf)talk('pippa',['My red scarf blew into the caves. I last saw it below the west mirror. Could you look for it?']);
   else if(s.gift)talk('pippa',['The snowman and I share my scarf. He has it on night duty.']);
   else talk('pippa',['You found it! See the stitches? Mum put a tiny map of our village in the wool so I could always find my way home.','I made you a snowflake from the spare thread. It won’t melt in your pocket.'],'Take the wool star',()=>{s.gift=true;remember();toast('Wool star added to the guide.')});break;
  case 'snowRiven':
   talk('riven',s.spar?['Another round in the snow?']:['That blur in the snow is Glacierfang. Keep your guard up and make your hits count.'],s.spar?'Rematch':'Spar with Riven',()=>lineup('snowSpar'));break;
  case 'cavern':
   if(s.bells.length!==3){hint('The ice is too thick. The three village chimes can open a way through.');break}
   enterRegion('glacier',18,26,'up');toast('Crystal Caves');break;
  case 'snowTown':enterRegion('pass',22,10,'down');toast('Frostlock Pass');break;
  case 'redScarf':
   if(s.scarf){toast(s.gift?'Pippa has her scarf back.':'Take the scarf to Pippa.');break}
   talk('pippa',['That’s it! Shake the snow out before you fold it. I’ll be by the east road.'],'Keep the red scarf',()=>{s.scarf=true;remember();toast('Red scarf packed for Pippa.')});break;
  case 'west':case 'east':
   if(s.mirrors.includes(o.kind)){toast(o.name+' is clear.');break}
   beginSlide(o.kind);break;
  case 'iceDoor':
   if(s.bridge){toast('The path to the vault is clear.');break}
   if(s.mirrors.length!==2){hint('The seal needs light from both mirrors. Slide over the stars, then reach the gold gate.');break}
   beginSlide('seal');break;
  case 'northGate':
   if(!s.bridge){hint('Clear both mirrors and break the seal to raise the bridge.');break}
   enterRegion('icevault',11,17,'up');toast('Aurora Vault');break;
  case 'toCaves':enterRegion('glacier',18,6,'down');toast('Crystal Caves');break;
  case 'titan':
   if(s.won&&!s.prism){collectPrism();break}
   if(s.prism&&!s.decoded){openCapsule();break}
   frostlock.titan();break;
  default:return false
 }
 return true
}
function polarResult(d){
 if(d.id==='snowSpar'){talk('riven',['You found the calm in the storm. Take my silver skate. I won it on this lake, long before we met.']);return}
 if(progress.ice.prism){talk('eira',['You and Frosttitan are getting good at this.']);return}
 talk('eira',['Frosttitan has moved aside. It left an Ice Prism in the snow. Hold it up to the capsule and look inside.'],'Take the Ice Prism',collectPrism)
}
function collectPrism(){
 if(!progress.ice.won)return;
 progress.ice.prism=true;remember();openPanel('prism',{started:now})
}
function openCapsule(){
 if(!progress.ice.prism)return;
 openPanel('capsule',{started:now})
}
function readCapsule(){
 if(!progress.ice.prism)return;
 const who=progress.storm.reply;
 talk(who,who==='terra'?[
  'That’s your scanner’s number on the casing. And here it is again, etched into the first scanner ever made.',
  'They’re a pair. Dr. Lyra’s Tideclaw woke this one with a call. Those three knocks were its way of saying hello.',
  'An old flight chart is tucked inside. Follow the wind to Skyreach. Look for a city above the clouds.'
 ]:[
  'That’s the other half of my first scanner! We lost it in the glacier years ago. It recognised my Tideclaw’s call.',
  'It’s been knocking once for you, once for Tideclaw and once for me. That was our old lab signal.',
  'There’s a flight chart inside. The last expedition flew to Skyreach, a city above the clouds.'
 ],progress.ice.echo?.step===4?'Listen for Riven':'See the northern lights',()=>{
  progress.ice.decoded=true;remember();
  if(progress.ice.echo?.step===4)frostlock.epilogue();else openPanel('aurora',{started:now})
 })
}
;
