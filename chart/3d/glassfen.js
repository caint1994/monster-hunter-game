
// ── fen-land.js ──
'use strict';
// Glassfen. The walkable pads carry a network of stilted footpaths. Water,
// windows and the three distant banks are baked once per tide state.
function buildGlassfen(active=false){
 const {sin,cos,sqrt,PI,abs,round,floor,ceil,max,min}=Math;
 const W=49,H=40,w=W*16,h=H*16,X=w/2,cv=tileCanvas(w,h),ctx=cv.getContext('2d');
 const seed=prng(111377),sparkle=prng(111379),n=k=>floor(seed()*k),surf=[],lamps=[],blocked=new Set(),free=new Set();
 const ink='#111331',navy='#1c2040',indigo='#33285a',violet='#493076',iris='#7851ac',lilac='#cd93ee',
  wine='#602851',rose='#c34976',pink='#f98091',shell='#ffb8a3',cream='#ffefa0',white='#fffddb',
  oak='#422341',clay='#703447',mahogany='#954043',sienna='#b85842',sand='#d8854f',gold='#ffb75e',
  abyss='#10284e',bay='#12445c',pond='#115f74',sea='#148697',aqua='#2dc6c1',ice='#6af6de',milk='#d5ffeb',
  pine='#193b4d',spruce='#10565d',moss='#166e62',jade='#229568',grass='#4db868',lime='#8cdb6e',sun='#d6f48d';
 const page=ctx.createImageData(w,h),pix=new Uint32Array(page.data.buffer),palette={};
 const rgba=new Uint8Array(4),packed=new Uint32Array(rgba.buffer);
 function colour(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;return palette[k]=packed[0]
 }
 function r(x,y,a,b,k){
  const x0=max(0,round(x)),x1=min(w,round(x+a)),y0=max(0,round(y)),y1=min(h,round(y+b));
  if(x1<=x0||y1<=y0)return;
  const v=palette[k]??colour(k);
  for(let j=y0;j<y1;j++)pix.fill(v,j*w+x0,j*w+x1)
 }
 function oval(x,y,a,b,k){
  for(let i=-b;i<=b;i++){
   const l=round(a*sqrt(1-i*i/((b+.24)**2)));
   r(x-l,y+i,2*l+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const len=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=len;j++)r(x+(u-x)*j/len,y+(v-y)*j/len,d,d,k)
 }
 function glow(x,y,a,k){lamps.push([x,y,a,k])}
 function star(x,y,k=milk){
  r(x-2,y,5,1,k);r(x,y-2,1,5,k);surf.push([x,y,sparkle()*6.28])
 }
 function bloom(x,y,size){
  const a=size;
  for(const s of [-1,1])for(let j=0;j<a;j++){
   const dx=floor(a*.18+.22*j);
   r(x+s*(a-j)-dx,y-a+j,2*dx+1,1,j<a*.4?white:pink);
   r(x+s*(.4*a-.2*j)-dx,y-a*1.4+j,2*dx,1,j<a*.4?shell:rose)
  }
  oval(x,y,a,2,rose);oval(x,y-2,round(a*.55),2,gold);r(x-2,y-3,4,1,cream)
 }
 function pad(x,y,a,b,bright=true,cut=true){
  const hues=bright?[abyss,pine,spruce,moss,jade,grass,lime]:[ink,abyss,pine,spruce,moss,jade,grass];
  const fat=max(2,round(b/9));
  oval(x,y+fat+3,a+4,b+2,abyss);oval(x,y+fat,a+2,b+2,ink);
  oval(x,y+fat,a,b,hues[1]);
  for(const [d,k] of [[0,2],[1,6],[3,4],[6,3],[10,4]]){
   if(a<=d||b<=d)break;
   oval(x,y,a-d,b-d,hues[k])
  }
  const m=a>23?18:6;
  for(let j=0;j<m;j++){
   const t=j*PI*2/m;
   line(x,y,x+cos(t)*(a-3),y+sin(t)*(b-3),hues[5]);
   if(a>22)for(const u of [-1,1])line(x+.61*cos(t)*a,y+.61*sin(t)*b,x+cos(t+u*.096)*(a-3),y+sin(t+u*.096)*(b-3),hues[4])
  }
  for(let j=0;j<a*b/36;j++){
   const t=seed()*6.28,d=seed()*.91;
   r(x+cos(t)*d*a,y+sin(t)*d*b,1+n(3),1,n(3)?hues[5]:hues[6])
  }
  if(cut)for(let j=0;j<b;j++){
   const dx=round(j*a*.28/b);
   r(x+dx,y+j,round(j*a*.23/b)+1,1,hues[2]);
   if(j>2)r(x+dx+2,y+j,round(j*a*.23/b)-1,1,abyss)
  }
 }
 function shard(x,y,dx,length,purple=false){
  const a=max(2,round(length/8)),p=purple?[indigo,violet,iris,lilac,'#ffe5ff']:[abyss,pond,sea,ice,milk];
  for(let j=0;j<length;j++){
   const f=j/length,u=x+(1-f)*dx,b=round(a*min(1,j/a*.7)*(1-f*.6));
   r(u-b,y+j-length,b*2+1,1,p[0]);r(u-b+1,y+j-length,2*b-1,1,p[1]);
   r(u-b+1,y+j-length,b,1,p[f<.22?4:3]);r(u+1,y+j-length,b-1,1,p[2]);
   if(j>12&&j<16)r(u+1,y+j-length,b-1,1,p[3])
  }
  star(x+dx,y-length+2,p[4]);glow(x+dx*.7,y-length*.8,18,purple?'#cc65ff70':'#3ff6fd70')
 }
 function reeds(x,y,scale=1){
  for(let j=-2;j<=2;j++)shard(x+j*5,y+n(4),j*7,round((17+n(18))*scale),!!n(2));
  for(let j=0;j<14;j++)oval(x-15+n(30),y+n(4),3+n(4),2,n(2)?pine:moss)
 }
 function shimmer(x,y,a,col){
  for(let j=0;j<a;j++){
   const off=sin(j/2)*4+n(5)-2;
   if(n(3))r(x+off-n(9),y+j,4+n(8),1,col)
  }
 }
 function mushroom(x,y,a,b,hue=0){
  const size=round(a*.55),p=[[violet,iris,'#ad69eb','#f188e0','#ffcbec'],[bay,sea,aqua,ice,milk],[wine,rose,pink,shell,cream]][hue];
  oval(x,y,a,round(a*.19),pine);
  for(let j=b;j>=0;j--){
   const dx=round(sin(PI*j/b)*a*.15),u=round(a*(.16+.22*j*j/(b*b)));
   r(x+dx-u,y+j-b,2*u+1,1,ink);r(x+dx-u+1,y+j-b,2*u-1,1,hue===1?sea:iris);r(x+dx-u+1,y+j-b,u,1,p[3])
  }
  oval(x,y-b,a+1,size+1,ink);oval(x,y-b,a,size,p[1]);
  oval(x,y-b+1,a-1,max(2,size-2),p[2]);
  oval(x,y-b+size*.37,a-1,max(2,round(size*.4)),p[4]);
  oval(x,y-b+size*.54,a-2,max(1,round(size*.25)),p[1]);
  for(let j=0;j<a/3;j++)oval(x+n(a)-a/2,y-b-n(size*.77),1+n(2),1,p[4]);
  glow(x,y-b,a*1.78,p[3]+'61')
 }
 // Far bank, deep roots and a procession of fireflies along the river.
 for(let j=0;j<13;j++)r(0,12*j,w,12,['#10204d','#132755','#14315b','#0e4462','#12586d','#116775','#258688','#39a8a2','#6ed5bd','#99e5b3','#cdf6cd','#5ac9bb','#207981'][j]);
 for(let i=0;i<2;i++)for(let x=-25;x<w;x+=10+n(29)){
  const a=8+n(12),ht=55+n(83),k=i?'#1b4763':'#26617a';
  for(let j=0;j<ht;j++)r(x+sin(j/32)*6,j,a+round(22*j*j/(ht*ht)),1,k);
  oval(x,ht,a*2,13,k);r(x-6,ht,5,130-ht,k)
 }
 for(let x=-12;x<w+5;x+=6+n(7)){
  const u=round(129+sin(x/93)*9),a=8+n(18);
  oval(x,u,15,a,abyss);oval(x-3,u-a*.17,10,a,spruce);
  line(x,u,x+3+n(7),u-23-n(19),pond,2);
  if(n(3)===0)mushroom(x,u,8+n(9),23+n(29),n(2));
 }
 for(let y=142;y<h;y++){
  for(let x=0;x<w;x+=3){
   const a=sin(x/39+sin(y/17))+sin((x+y)/64)+cos(y/29-sin(x/39)*.5);
   const k=a<-1.25?abyss:a<-.25?bay:a<1.6?pond:sea;
   r(x,y,3,1,k)
  }
 }
 for(let j=0;j<4600;j++){
  const x=n(w),y=145+n(h-145);r(x,y,n(10)+1,1,[bay,pond,sea,aqua][n(4)]);
  if(n(74)===0)star(x,y,ice)
 }
 for(let j=0;j<270;j++){
  const x=n(w),y=153+n(h-160),a=4+n(11);pad(x,y,a,round(a*.54),n(3)===0);
  if(!n(5))bloom(x-3,y-3,4)
 }
 function mangrove(x,y,z){
  const b=z>0?1:-1,L=abs(z);
  for(const dx of [-1,1]){
   for(let j=0;j<L;j++){
    const f=j/L,t=y-L+j,shift=dx*round(40*f*f+sin(f*6.28)*8),a=round(17*(1-f)+6),X=x+shift;
    r(X-a,t,2*a,1,ink);r(X-a+2,t,2*a-4,1,indigo);
    r(X+round(6*sin(t/18)),t,round(a*.55),1,clay);r(X+round(6*sin(t/18)),t,2,1,sienna);
    if(j>L*.63&&j%11===0)line(X,t,X+dx*(7+n(19)),y,oak,4)
   }
  }
  for(let j=0;j<34;j++){
   const u=x-69+n(138),v=y-L+n(36),len=n(48)+23;
   line(u,v,u+b*6,v+len,abyss,2);
   for(let t=0;t<len;t+=4)oval(u+b*t*6/len-1+n(3),v+t,2,3,t>len*.84?grass:moss)
  }
  for(let j=0;j<38;j++){
   const u=x-71+n(142),v=y-L+n(47)-24;
   oval(u,v,19,15,pine);oval(u-1,v-3,16,12,moss);oval(u-3,v-6,12,7,jade);
   line(u-6,v-6,u,v-11,grass,2)
  }
  shimmer(x+36,y,22,sea)
 }
 for(const x of [0,221,563,784])mangrove(x,177+n(23),x>X?-163:163);
 for(const x of [0,15,104,271,313,470,508,653,769])reeds(x,180+n(48),1.65);
 for(let j=0;j<80;j++){
  const x=n(w),y=n(130);star(x,y,n(2)?cream:ice);glow(x,y,8,'#e6ff8762')
 }

 // Great floating leaves with raised rims. Northern and southern streets
 // are staggered to leave a clear silhouette around each bell.
 for(const s of [-1,1]){
  const x=X+256*s;
  pad(x,260,99,60,true,false);
  pad(x-5*s,333,102,80,true,false);
  pad(x-22*s,415,121,101,true,false);
  pad(x+15*s,468,64,44,true,false);
  pad(x-50*s,475,76,41,true,false);
  pad(X+s*119,394,70,42,true,false)
 }
 pad(X,300,72,89,true,false);pad(X,413,122,99,true,false);
 pad(X,484,90,62,true,false);
 for(const s of [-1,1]){
  for(const y of [348,444]){
   const xc=X+s*137;
   for(let i=-61;i<=61;i++){
    const arch=cos(i*PI/122);
    r(xc+i,y+24,1,11+round(7*arch),ink);
    r(xc+i,y+25,1,7+round(7*arch),oak);
    if((i+61)%14===0)r(xc+i,y+27,1,8,sienna)
   }
   r(xc-61,y-15,123,43,oak)
  }
 }
 function add(l,t,u,b){for(let i=l;i<=u;i++)for(let j=t;j<=b;j++)free.add(i+','+j)}
 function lane(l,t,u,b,mirror=false){
  add(l,t,u,b);
  if(mirror)add(W-1-u,t,W-1-l,b)
 }
 lane(23,14,25,20);lane(22,17,26,24);lane(21,20,27,23);lane(19,21,29,22);
 lane(19,24,29,29);lane(18,26,30,28);lane(20,30,28,30);
 lane(22,31,26,32);lane(23,33,25,35);
 lane(7,15,9,21,true);lane(6,17,10,22,true);lane(5,20,12,23,true);
 lane(5,23,10,25,true);lane(5,25,13,29,true);lane(6,30,12,30,true);
 lane(12,21,18,22,true);lane(12,27,18,28,true);
 const has=(i,j)=>free.has(i+','+j);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  if(!has(i,j)){blocked.add(i+','+j);continue}
  const x=i*16,y=j*16;
  if(!has(i,j+1)){r(x,y+16,16,7,ink);r(x,y+16,16,5,oak);r(x,y+16,15,2,sienna)}
  if(!has(i-1,j))r(x-2,y,2,16,ink);
  if(!has(i+1,j))r(x+16,y,2,16,ink);
  const bridge=j>=21&&j<=28&&(i>=14&&i<=18||i>=30&&i<=34);
  const path=j<17||j>31||bridge;
  if(path){
   const vertical=bridge;
   for(let d=0;d<16;d+=8){
    const paint=(a,b,w,h,k)=>vertical?r(x+d+b,y+a,h,w,k):r(x+a,y+d+b,w,h,k);
    paint(0,0,16,8,oak);paint(0,1,16,7,[sienna,'#b6694f','#b46a58'][n(3)]);paint(1,1,15,1,sand);
    paint(n(5),2+n(5),n(7)+3,1,n(2)?sand:mahogany);
    if(j===21||j===27)paint(1,4,1,1,oak)
   }
  }else{
   // Stagger the joins on the stilt platforms. Boundary planks are
   // pinned to the log below, and the wear runs along the grain.
   const join=(i+j)%2===1;
   const side=!has(i-1,j)||!has(i+1,j);
   const tint=['#c77c56','#c58258','#c9835b','#d9905f','#cc8457','#d08858'];
   for(let row=0;row<2;row++){
    const top=y+row*8,seam=row===+join||!has(i-1,j);
    const shade=(floor((i+Number(join===!!row))*.5)*7+j*5+row*3)%tint.length;
    r(x,top,16,8,'#83454a');r(x,top+1,16,7,tint[shade]);
    r(x,top+1,16,1,'#edac70');
    for(let k=0;k<2;k++)r(x+2+n(7),top+2+n(5),2+n(6),1,n(3)?'#d99562':'#b86c53');
    if(seam){
     r(x,top+1,1,7,'#96534a');
     r(x+2,top+4,1,1,'#8b4d4a');r(x+2,top+5,1,1,'#ffc276')
    }
    if(side){
     const u=x+(!has(i-1,j)?0:14);
     r(u,top,2,8,'#945044');r(u,top,1,8,'#edac70')
    }
   }
  }
  if(!has(i,j-1))r(x,y,16,1,oak);
  if(!has(i,j+1))r(x,y+15,16,1,clay)
 }
 function lamp(x,y,tall=true){
  const a=tall?26:12;
  r(x-3,y-a,7,a,oak);r(x-2,y-a,2,a,sienna);
  oval(x,y-a,7,10,ink);oval(x,y-a,6,9,sienna);oval(x,y-a,5,8,gold);oval(x-1,y-a,3,7,cream);
  r(x-5,y-a-6,11,1,oak);r(x-5,y-a+6,11,1,oak);r(x-1,y-a-12,3,4,oak);
  glow(x,y-a,22,'#ffcc4787')
 }
 for(const s of [-1,1]){
  for(const y of [336,432]){
   const x=X+s*136;
   for(const k of [-17,34]){
    for(let j=-45;j<=45;j++){
     const h=y+k+round(9*cos(j*PI/90));
     r(x+j,h,1,4,ink);r(x+j,h+1,1,2,sand);r(x+j,h+1,1,1,gold);
     if(!(j%13)){r(x+j,h+4,3,8,oak);r(x+j,h+4,1,7,sand)}
    }
    for(const d of [-1,1]){
     r(x+45*d-4,y+k-6,9,22,ink);r(x+45*d-3,y+k-4,7,17,sienna);r(x+45*d-3,y+k-4,2,17,sand);
     oval(x+45*d,y+k-5,6,3,ink);oval(x+45*d,y+k-6,5,2,gold)
    }
   }
  }
 }
 // Tiled spiral around the Keeper's lotus.
 for(const [a,b,k] of [[44,26,ink],[42,25,gold],[40,24,clay],[37,21,cream],[35,20,pond],[31,17,sea]])oval(X,438,a,b,k);
 for(let i=0;i<10;i++){
  const a=i*PI/5;
  for(let q=0;q<30;q++){
   const v=round(1.8*sin(q*PI/30));
   const arc=a+q*.016;
   oval(X+cos(arc)*q,438+sin(arc)*q*.52,v*2+1,v,i%2?ice:lime)
  }
 }
 oval(X,438,10,6,oak);oval(X,437,8,5,gold);oval(X,436,5,3,cream);
 function hut(x,y,variant){
  const p=variant?[indigo,violet,iris,'#b065b2','#ffaca4']:[abyss,pond,sea,aqua,ice];
  oval(x,y,40,7,pine);
  for(const s of [-1,1]){
   r(x+20*s-4,y-29,8,29,ink);r(x+20*s-3,y-26,5,24,sienna);r(x+20*s-3,y-14,2,12,sand);
   line(x+21*s,y-2,x-s*4,y-17,oak,3)
  }
  r(x-25,y-52,51,37,ink);r(x-23,y-49,47,31,clay);r(x-21,y-48,43,29,sienna);
  for(let i=-20;i<23;i+=5)r(x+i,y-44,1,26,sand);
  for(let j=-1;j<=1;j++){
   const tx=x+j*14;
   oval(tx,y-35,7,9,ink);r(tx-7,y-34,15,12,ink);
   oval(tx,y-34,5,8,gold);r(tx-5,y-34,11,11,gold);
   r(tx-3,y-38,7,12,cream);r(tx,y-42,1,19,oak);r(tx-5,y-34,11,1,oak);
   glow(tx,y-31,17,'#ff942866')
  }
  r(x-32,y-20,65,7,ink);r(x-31,y-19,63,3,sand);r(x-24,y-16,49,2,clay);
  for(let j=-31;j<=31;j++){
   const ht=round(31*(1-sqrt(abs(j)/31))+7*cos(j*PI/61));
   const v=y-48-ht; r(x+j,v,1,ht+7,ink);
   for(let t=0;t<ht+3;t++){
    const tooth=abs(j)/3+t*.134;
    const k=t<2?p[4]:t>=ht?p[1]:cos(tooth*3)>.39?p[2]:cos(tooth*3)<-.62?p[1]:p[3];
    r(x+j,v+t+2,1,1,k)
   }
  }
  r(x-33,y-45,67,4,ink);r(x-32,y-44,65,1,p[3]);
  oval(x,y-84,5,4,ink);oval(x,y-85,4,3,gold);
  lamp(x+29,y-10);bloom(x-28,y-16,6)
 }
 for(const s of [-1,1]){
  hut(X+s*90,316,s===1);
  hut(X+s*345,351,s===-1);
  hut(X+s*339,460,s===1);
  pad(X+s*135,552,62,27,false,false);hut(X+s*135,550,s===-1);
  lamp(X+s*37,276);lamp(X+s*48,516);lamp(X+s*90,435,false);
  for(const [u,v,a] of [[331,234,1],[176,240,1],[176,322,.75],[200,397,1],[336,498,1.32],[63,519,.9],[311,305,.9],[310,407,.64],[175,505,.8]]){
   reeds(X+s*u,v,a);bloom(X+s*u+5,v+3,6)
  }
  for(let i=0;i<8;i++){
   const u=X+s*(83+n(9)),v=316+i*2;oval(u,v,3,3,n(2)?grass:jade)
  }
 }

 // A ferry with a folded lotus sail.
 for(const s of [-1,1]){
  for(let j=0;j<8;j++){
   const x=X+s*(12+j*6),height=active?26+j*3:62-j*3;
   shard(x,146+n(7),s*(active?36:-8),height,j%3===1)
  }
  for(let j=0;j<10;j++){
   const y=215-j*7;
   r(X+s*53-5,y,11,6,ink);r(X+s*53-4,y,9,3,sand)
  }
  lamp(X+s*53,200);r(X+s*49-3,206,7,35,ink);r(X+s*49-2,207,5,33,sienna);
  line(X+s*45,229,X+s*24,245,ink,4);line(X+s*45,229,X+s*24,245,sand,2)
 }
 oval(X,206,49,20,abyss);
 for(let m=0;m<34;m++){
  const x=round(51-m*.72);
  r(X-x,182+m,2*x+1,1,ink);
  r(X-x+2,182+m,2*x-3,1,m%7===0?sand:m<8?oak:m<17?sienna:clay);
  if(!(m%8))for(let j=-x+3;j<x;j+=8)r(X+j,182+m,2,2,gold)
 }
 r(X-2,100,5,84,oak);r(X-1,104,2,73,sand);
 for(let s of [-1,1])for(let j=0;j<67;j++){
  const t=j/67,a=round(33*sin(PI*t*.81)),y=106+j;
  for(let i=0;i<=a;i++){
   r(X+s*(i+3),y,1,1,i===a||j===66?ink:i>a-3?gold:i<=2?cream:i%11===0?aqua:i<a*.48?ice:sea)
  }
 }
 for(const u of [-1,1]){
  line(X+u*3,108,X+u*50,183,oak);line(X+u*3,108,X+u*50,183,gold);
  bloom(X+u*37,183,6)
 }
 oval(X,198,10,11,ink);oval(X,198,8,9,gold);oval(X,198,6,7,pond);
 bloom(X,201,8);star(X,103,cream);glow(X,197,32,'#ffba597e');
 for(let j=0;j<3;j++){
  r(X-24,214+j*4,49,5,ink);r(X-23,214+j*4,47,3,sand);r(X-23,214+j*4,47,1,gold)
 }
 // Share one sequence of heights so opening the landing doesn't
 // re-roll the rest of the village.
 const gateHeights=Array.from({length:10},()=>n(12));
 if(!active)for(let i=-4;i<=4;i++)shard(X+i*6,221,5-i*5,26+gateHeights[i+4],i%2===0);
 else for(const s of [-1,1])for(let i=0;i<5;i++)shard(X+s*(31+i*5),221,s*18,23+gateHeights[i+(s>0?5:0)],i%2===0);
 for(let k=0;k<3;k++){
  line(X-8,238+7*k,X,234+7*k,cream,2);line(X+8,238+7*k,X,234+7*k,cream,2)
 }
 // The two Bell Caps. Gills and a seed pearl hang below each canopy.
 function bell(x,y,v){
  const p=v?[bay,'#155e87','#1177a8','#1596b2','#18c9c6','#51ddc7','#82f5bf','#e4ffa4']:[violet,'#5644a5','#8b4ac5','#b04edd','#cf59df','#f871d6','#ff9edb','#ffddcd'];
  for(const s of [-1,1]){
   mushroom(x+s*49,y+78,29,33,s===1?1:0);
   mushroom(x+s*71,y+84,16,20,s===1?2:1)
  }
  for(let j=0;j<=78;j++){
   const a=round(13+9*cos(j*.061)+20*(j/78)**3),u=round(x+4*sin(j*.084));
   for(let i=-a;i<=a;i++){
    const k=abs(i)>=a-1?ink:i<-a*.77?lilac:i<-a*.44?p[6]:i<a*.14?p[4]:i>a*.75?p[0]:p[2];
    r(u+i,y+j,1,1,k)
   }
  }
  for(let j=-2;j<3;j++){
   line(x+j*11,y+77,x+j*3,y+62,ink,4);line(x+j*11,y+77,x+j*3,y+62,p[5],2)
  }
  oval(x,y+5,68,25,ink);oval(x,y+4,66,23,p[1]);oval(x,y+5,62,21,p[3]);
  for(let j=0;j<27;j++){
   const a=j*PI/26;
   line(x,y+5,x+63*cos(a),y+4+21*sin(a),ink,2);
   line(x,y+5,x+62*cos(a),y+3+21*sin(a),p[6]);
   if(j%3===0){
    const u=x+62*cos(a),v=y+4+22*sin(a),d=11+n(21);
    line(u,v,u,v+d,p[6]);oval(u,v+d,3,5,p[4]);oval(u,v+d,2,4,p[7]);star(u,v+d);glow(u,v+d,14,p[5]+'ac')
   }
  }
  for(let i=-69;i<=69;i++){
   const q=i/69,top=round(-49*(1-q*q)**.81),bot=round(-6+q*q*13+2*cos(q*10));
   r(x+i,y+top,1,bot-top+3,ink);
   for(let j=top+2;j<bot+1;j++){
    const k=round((bot-j)/(bot-top)*5+.67*sin(q*8+j*.14)+.36*cos(q*31));
    r(x+i,y+j,1,1,j>bot-3?p[7]:p[max(0,min(6,k))])
   }
  }
  for(let j=-4;j<=4;j++){
   const t=j/4,u=round(x+54*t),v=round(y-18+15*t*t);
   oval(u,v,4,3,p[2]);oval(u,v-1,4,3,p[7]);oval(u-1,v-2,2,2,white);
   if(j%2===0)glow(u,v,11,p[5]+'bd')
  }
  for(let j=-2;j<=2;j++){
   const u=x+18*j,v=y-36+j*j*3;
   oval(u,v,6,4,p[3]);oval(u,v-1,5,4,p[7]);oval(u-1,v-2,3,2,white)
  }
  for(let j=0;j<30;j++){
   const z=n(95)-47;
   r(x+z,y-29+z*z*.006+n(15),2,1,p[7])
  }
  bloom(x,y-46,10);star(x,y-55,cream);glow(x,y-48,29,p[6]+'8a');
  oval(x,y+25,18,19,ink);oval(x,y+24,16,17,gold);oval(x,y+24,14,15,p[0]);oval(x,y+24,12,13,navy);
  for(const s of [-1,1])for(let i=1;i<11;i++)r(x-i*.56,y+24+s*(10-i),i+1,1,p[s===1?3:5]);
  glow(x,y-14,79,p[4]+'3a');
  lamp(x-30,y+91,false);lamp(x+30,y+91,false)
 }
 bell(136,151,false);bell(648,151,true);
 // The southern railway is built on piles beside luminous marsh lilies.
 for(let j=0;j<13;j++){
  const y=557+j*7;
  r(X-36,y,73,6,ink);r(X-33,y+1,67,4,sienna);r(X-31,y+1,63,1,sand)
 }
 for(let s of [-1,1]){
  r(X+s*21-2,557,6,84,ink);r(X+s*21-1,557,3,84,'#b2b5dd');
  lamp(X+s*38,570);
  for(const [v,y,b] of [[84,587,45],[187,612,96],[278,578,69],[340,614,80],[351,219,54]]){
   pad(X+s*v,y,b,round(b*.45),true,false);mushroom(X+s*v,y,b*.41|0,round(b*.6),n(3));
   bloom(X+s*(v+22),y+12,9);reeds(X+s*(v-24),y+21,.95)
  }
  for(const y of [258,382])reeds(X+189*s,y,1.12);
  for(const y of [308,392,478])mushroom(X+s*369,y,19,27,n(3))
 }
 r(X-45,572,91,40,ink);r(X-43,574,87,35,clay);r(X-42,575,85,14,gold);
 for(let j=-3;j<=3;j++){
  r(X+11*j-4,576,9,15,ink);r(X+11*j-3,577,7,12,cream);r(X+11*j-2,578,2,10,white)
 }
 r(X-46,570,93,6,ink);r(X-44,571,89,4,clay);r(X-44,572,89,2,gold);
 for(let j=0;j<5;j++){
  const a=44-j*4;r(X-a,591+j*5,a*2,5,ink);r(X-a+1,591+j*5,a*2-2,4,j%2?sand:sienna)
 }
 oval(X,600,13,13,ink);oval(X,600,11,11,gold);oval(X,600,9,9,bay);bloom(X,603,9);
 for(let i=0;i<3;i++)for(const s of [-1,1])line(X+s*7,542+6*i,X,546+6*i,cream,2);
 ctx.putImageData(page,0,0);
 for(const [x,y,a,k] of lamps){
  const g=ctx.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');ctx.fillStyle=g;ctx.fillRect(x-a,y-a,a*2,a*2)
 }
 return {W,H,cv,blocked,surf,decor:[]}
}
function animateFen(c,t,s){
 const r=pencil(c),{sin,cos,PI}=Math;
 for(const [name,x] of [['westCap',136],['eastCap',648]]){
  if(!s.bells.includes(name))continue;
  const col=x===136?'#ffc1f4':'#94ffce';
  const light=c.createRadialGradient(x,165,0,x,165,65);
  light.addColorStop(0,col+'d8');light.addColorStop(1,col+'00');
  c.fillStyle=light;c.fillRect(x-65,100,130,130);
  for(const a of [-1,1])for(let i=1;i<12;i++)r(x-i*.56,175+a*(11-i),i+1,1,i<6?col:'#fffdd2');
  for(let j=0;j<18;j++){
   const v=(j*.181+t/2170)%1,u=x+sin(j*14+t/970)*66,y=174-110*v;
   r(u-1,y,3,1,'#fffacc');r(u,y-1,1,3,col)
  }
 }
 for(let j=0;j<74;j++){
  const phase=j*.638+t/730,u=4+j*337%774+sin(phase)*9,y=152+(j*41)%471+cos(phase)*5;
  if(sin(phase+.62)>.42){r(u-1,y,3,1,'#fffabb');r(u,y-1,1,3,'#fcffda')}
  if(y<213||y>533)r(u+sin(t/391)*4,y-3,5,1,'#77fff58f')
 }
 if(s.returned){
  for(const u of [605,642]){
   r(u-3,322,7,3,'#f26ca1');r(u-2,320,5,3,'#ffd3bf');r(u,319,2,3,'#fff5ae')
  }
 }
 if(s.bells.length===2)for(let j=0;j<11;j++){
  const a=j*PI*.1;
  r(391+cos(a)*52,168-sin(a)*53,3,3,j%2?'#fffa8c':'#a7ffff')
 }
}
;

// ── ruin-land.js ──
'use strict';
// The three fountains share a water table. When the centre seal opens,
// the stepping stones rise and the marsh regains its blue reflections.
function buildRuins(linked=false){return glassMarsh(false,linked)}
function buildSanctum(){return glassMarsh(true,true)}
function glassMarsh(hall,linked){
 const W=hall?23:39,H=hall?22:32,w=W*16,h=H*16,X=w/2;
 const cv=tileCanvas(w,h),ctx=cv.getContext('2d'),rng=prng(hall?1105:7688);
 const data=ctx.createImageData(w,h),pixels=new Uint32Array(data.data.buffer),pal={};
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 const {min,max,round,floor,ceil,sin,cos,atan2,sqrt,PI,abs}=Math,tau=2*PI;
 const n=m=>floor(rng()*m),pick=a=>a[n(a.length)];
 const blocked=new Set(),surf=[],lights=[];
 let compassPatch=null;
 const ink='#160f30',coal='#281d42',dark='#392855',plum='#5c3461',oxide='#9b4c47',clay='#be6642',
  amber='#e6934a',gold='#ffc85e',honey='#fff199',ivory='#fffbe8',orange='#ff8832',cherry='#da3253',
  ebony='#171f40',navy='#213059',indigo='#344675',denim='#4c6390',steel='#829dc0',silver='#bddae9',
  root='#193b50',moss='#196665',fern='#269965',lime='#95d94a',jade='#138c95',aqua='#20cbcc',
  cyan='#55f2fb',mint='#8bffe0',lilac='#c197ff',pulse=linked?mint:gold;
 const glow=(x,y,a,k)=>lights.push([x,y,a,k]),mote=(x,y)=>surf.push([x,y,rng()*tau]);
 function color(col){
  const tone=parseInt(col.slice(1),16);
  rgba[0]=tone>>>16;rgba[1]=tone>>>8;rgba[2]=tone;rgba[3]=255;
  return pal[col]=word[0]
 }
 function r(x,y,a,b,col){
  const u=round(x),v=round(y),l=max(0,u),end=min(w,u+round(a)),bottom=min(h,v+round(b));
  if(end<=l)return;
  const value=pal[col]??color(col);
  for(let j=max(0,v);j<bottom;j++)pixels.fill(value,j*w+l,j*w+end)
 }
 function line(x,y,u,v,s,col){
  const len=max(1,ceil(abs(u-x)),ceil(abs(v-y)));
  for(let j=0;j<=len;j++)r(x+(u-x)*j/len,y+(v-y)*j/len,s,s,col)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.23))**2));r(x-d,y+j,2*d+1,1,col)
  }
 }
 function shape(col,...xy){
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
 function arc(x,y,a,b,start,span,size,col){
  const len=ceil(abs(span)*max(a,b)*1.15);
  for(let j=0;j<=len;j++){
   const t=start+span*j/len;
   r(x+a*cos(t)-floor(size/2),y+b*sin(t)-floor(size/2),size,size,col)
  }
 }
 function star(x,y,col=ivory){
  r(x-2,y,5,1,col);r(x,y-3,1,7,col);r(x-1,y-1,3,3,col)
 }
 function gem(x,y,a,b,col=pulse){
  shape(ink,x,y-b-2,x+a+2,y,x,y+b+2,x-a-2,y);
  shape(col,x,y-b,x+a,y,x,y+b,x-a,y);shape(ivory,x,y-b,x,y+1,x-a,y)
 }
 function rect(x,y,a,b,face=denim,rim=steel,edge=navy){
  r(x,y,a,b,ink);r(x+1,y+1,a-2,b-2,edge);r(x+1,y+1,a-3,b-3,face);
  r(x+1,y+1,a-3,1,rim);r(x+1,y+2,1,b-4,rim)
 }
 function rivet(x,y){
  r(x-1,y-1,3,3,coal);r(x-1,y-1,2,2,amber);r(x-1,y-1,1,1,honey)
 }
 function vine(x,y,len){
  const u=n(20),tip=n(2);
  for(let j=0;j<len;j++){
   const a=x+round(sin(j*.28+u)*2);r(a,y+j,2,1,root);
   if(j%4===0){
    const s=(tip+j/4)%2?1:-1;
    line(a,y+j,a+3*s,y+j-1,3,root);line(a+s,y+j,a+3*s,y+j-1,2,j>len*.5?fern:moss);
    r(a+3*s,y+j-1,2,1,j>len*.66?lime:fern)
   }
  }
 }
 function turf(x,y,a){
  for(let j=0;j<a*1.7;j++){
   const u=x+n(a),v=y+n(6),size=2+n(3);
   oval(u,v,size,2,root);oval(u,v-1,size-1,2,pick([moss,fern]));r(u-1,v-3,2,1,pick([fern,lime]))
  }
 }
 function traverse(tx,ty,tw,th){
  for(let j=0;j<th;j++)for(let i=0;i<tw;i++)blocked.delete((tx+i)+','+(ty+j))
 }
 const violet='#7438aa',rose='#ee548c',petal='#ffafc1',flame='#fff1ab',turq='#42eddb',
  slate='#225272',patina='#398482',grey='#74a596',chalk='#b4d68c',bark='#663951',pine='#21405c';
 const pool=linked?['#092246','#103653','#0f4965','#0c5d7b','#117a93','#249ca2','#2bbcb9','#67ede8','#bbfffb']:
  ['#180f39','#271950','#382365','#45297d','#673191','#8538aa','#bc55db','#f975ed','#ffd0fa'];
 function water(){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const s=sin(.023*x+1.2*cos(.035*y)),v=.8*sin(s*2+.68*y+.12*x)+.6*cos(x*.15-y*.285+s);
   const col=pool[max(0,min(5,round(2.5+v+.9*sin(.08*y+s*3)+s)))];
   pixels[y*w+x]=pal[col]??color(col)
  }
  for(let i=0;i<730;i++){
   const x=n(w),y=n(h),a=n(16)+2;
   r(x,y,a,1,pick(pool.slice(2,7)));r(x+4,y-1,a-6,1,pick(pool.slice(1,4)));
   if(n(8)===0){mote(x,y);r(x,y,3,1,pool[7])}
  }
 }
 function ripple(x,y,a){
  for(let j of [0,1,2])arc(x,y,a+j*5,a/5+j*2,j*.48,PI*.65,1,pool[7-j])
 }
 function pour(x,y,a,b){
  ripple(x,y+b,a+7);
  for(let j=-a;j<=a;j++){
   const v=n(4);
   r(x+j,y,1,b,pool[3+v]);r(x+j,y,1,n(b*.45),pool[1+v]);
   r(x+j,y+b*.46+n(b*.27),1,n(b*.26),pool[4+v]);
   r(x+j,y,1,n(5)+1,pool[7]);
   if(j%3===0){
    const z=y+b+n(3);
    oval(x+j,z,4,3,pool[7]);oval(x+j,z-1,3,2,pool[8]);
    r(x+j-3,z-5-n(7),2,2,pool[8]);mote(x+j,z-4)
   }
  }
  glow(x,y+b,a*3,linked?'#3acaff6d':'#fa4dfa78')
 }
 function lily(x,y,a,blossom=false){
  const b=round(a*.45);
  oval(x,y+1,a+2,b+1,pool[1]);oval(x,y,a,b,'#176477');oval(x,y-1,a-1,b-1,'#2a986e');
  arc(x,y-1,a-1,b-1,PI,PI,1,'#73ce76');
  shape(moss,x,y-1,x+a*.42,y+b+2,x+a,y+b-1);
  r(x-a*.63,y-b*.47,2,1,mint);
  if(!blossom)return;
  for(let j=-2;j<=2;j++){
   const u=x+j*4,v=y-10+abs(j)*3;
   shape(ink,x,y+2,u-4,v+3,u,v-2,u+4,v+3);
   shape(rose,x,y+1,u-3,v+3,u,v-1,u+3,v+3);
   shape(petal,x,y-1,u-3,v+2,u,v,u+2,v+2)
  }
  oval(x,y,4,2,gold);r(x-2,y-2,4,2,flame);
  glow(x,y-3,25,'#ff459b7d');mote(x,y-4)
 }
 function foliage(x,y,a,col){
  for(let i=0;i<18;i++){
   const u=x+n(a*2)-a,v=y-round(sqrt(abs(a*a-(x-u)*(x-u)))*rng()*.53);
   const b=3+n(6);
   oval(u,v,b+1,b,col[0]);oval(u,v-2,b,b-1,col[1]);
   arc(u,v-1,b-1,b-1,3.9,1.5,2,col[2]);
   r(u-1,v-b,3,1,col[3])
  }
 }
 function willow(x,y,a,back){
  const f=back?[ink,pine,slate,patina]:[ink,root,moss,fern];
  const bx=x+n(24)-12;
  for(let s of [-1,1]){
   line(x-9,y-12,bx-10,y-a,16,f[0]);line(x-6,y-11,bx-7,y-a,10,f[1]);
   line(x-6,y-13,x+s*25,y-2,7,f[0]);line(x-6,y-15,x+s*25,y-3,4,f[1]);
   line(bx,y-a+28,bx+s*33,y-a,6,f[0]);line(bx,y-a+26,bx+s*33,y-a,3,f[1]);
   for(let i=0;i<8;i++){
    const u=bx+s*n(55);
    for(let j=0,end=n(a*.68)+14;j<end;j++){
     const v=u+round(sin(i+j*.2));
     r(v,y-a+j,2,1,f[0]);if(j%5===0)r(v+n(4)-2,y-a+j,3,5,f[1])
    }
   }
  }
  foliage(bx-22,y-a,21,f);foliage(bx+22,y-a+4,24,f);foliage(bx,y-a-13,41,f)
 }
 function shroom(x,y,a,blue){
  const b=round(a*.74),v=y-a-6;
  const c=blue?[indigo,jade,cyan,mint]:['#482269','#9f3dc0','#e972ed','#ffc6ef'];
  oval(x,y,a-3,3,root);
  r(x-3,v,8,y-v,ink);r(x-2,v,6,y-v-1,c[0]);r(x-1,v,3,y-v-2,c[2]);
  oval(x,v,a+1,b+1,ink);oval(x,v,a,b,c[0]);
  for(let j=0;j<=b;j++){
   const width=round(a*sqrt(1-j*j/(b*b)));
   r(x-width,v-j,2*width+1,1,j===0?c[3]:j>b*.67?c[2]:c[1])
  }
  for(let j=0;j<6;j++){
   const u=x-a*.8+j*.31*a;
   line(u,v+1,x,v+b-2,1,c[1]);r(u-1,v-a*.23-n(a*.19),2,2,c[3])
  }
  r(x-a*.42,v-b*.71,a*.44,2,ivory);glow(x,v,2*a,blue?'#12edffff':'#ed62ebb6');mote(x,v)
 }
 function stone(x,y,a,b){
  rect(x,y,a,b,patina,grey,pine);
  r(x+1,y+1,a-3,2,chalk);r(x+1,y+3,2,b-5,grey);r(x+a-4,y+3,2,b-5,slate);
  if(a>12&&b>8){
   r(x+a-7,y+b-4,3,1,slate);r(x+4,y+3,4,1,grey);
   if(n(5)===0){line(x+a-6,y,x+a-10,y+3,1,pine);line(x+a-10,y+3,x+a-7,y+5,1,pine)}
  }
 }
 function pillar(x,y,H){
  stone(x-13,y-H,27,H);
  for(let j=-1;j<=1;j++){
   r(x+j*6-2,y-H,4,H,root);r(x+j*6-2,y-H,2,H,slate)
  }
  for(let v of [y-H,y-11]){
   stone(x-15,v,31,11);r(x-14,v+3,29,3,bark);r(x-14,v+3,29,1,gold)
  }
  for(let i=0;i<3;i++)gem(x,y-H+18+i*11,3,4,pool[6]);
  turf(x-15,y-H-2,28);vine(x+11,y-H,14+n(21))
 }
 function idol(x,y,cut=false){
  // Waterlogged sentinels. Their eyes still watch the ceremonial pools.
  const top=y-(cut?56:87);
  stone(x-33,top,67,y-top);
  for(let s of [-1,1]){
   const u=x+s*31;
   stone(u-11,top+18,21,32);gem(u,top+34,5,9,gold);
   const q=x+s*15;
   rect(q-11,top+23,22,12,pine,navy,ink);
   r(q-8,top+27,16,3,pulse);r(q-3,top+25,5,7,ivory);
   line(q-9,top+16-s*3,q+9,top+16+s*3,5,pine);
   glow(q,top+29,19,'#fff05963')
  }
  stone(x-5,top+21,11,22);stone(x-8,top+39,17,6);
  stone(x-37,top-2,75,13);stone(x-29,top-9,59,9);
  gem(x,top,6,10,pulse);
  turf(x-32,top-10,61);vine(x-21,top-6,22);vine(x+24,top-6,33);
  if(!cut){
   rect(x-20,top+49,41,25,pine,grey,navy);
   r(x-17,top+51,35,19,ink);
   pour(x,top+60,15,y-top-55)
  }else{
   r(x-27,y-7,56,7,root);r(x-35,y-1,67,2,pool[6]);
   r(x-21,y+3,25,1,pool[6]);r(x+15,y+5,21,1,pool[7]);ripple(x,y,30)
  }
 }
 function walk(t,u,a,b){traverse(t,u,a,b)}
 function deck(t,u,a,b){
  const x=t*16,y=u*16,v=a*16,z=b*16;
  oval(x+v/2,y+z+13,round(v/2)+6,8,pool[1]);
  for(let i=0;i<a;i++)stone(x+i*16,y+z,16,15);
  r(x-2,y-4,v+4,z+5,ink);
  for(let j=0;j<b;j++)for(let i=0;i<a;i++){
   const q=x+i*16,e=y+j*16;
   r(q,e,16,16,slate);r(q,e,15,14,pick(['#519884','#548997','#569592']));
   r(q,e,15,1,grey);r(q,e,1,14,grey);
   if(n(4)===0){r(q+3,e+5,6,2,patina);r(q+5,e+4,3,1,grey)}
   if(n(6)===1)r(q+11,e+9,2,1,slate)
  }
  for(let j of [x-5,x+v-2]){stone(j,y-2,7,z+3);r(j+2,y,2,z,root)}
  for(let i=0;i<a;i++){
   if(n(2)){turf(x+16*i,y+z-4,15);vine(x+8+16*i,y+z,13+n(15))}
  }
 }
 function lamp(x,y){
  oval(x,y+2,8,4,ink);rect(x-5,y-18,11,21,bark,clay,plum);
  rect(x-7,y-29,15,16,amber,honey,oxide);r(x-4,y-26,9,10,honey);r(x-2,y-26,5,9,ivory);
  shape(ink,x-10,y-28,x,y-38,x+10,y-28);shape(moss,x-8,y-29,x,y-36,x+8,y-29);
  r(x-5,y-31,11,1,jade);gem(x,y-36,2,3,gold);
  glow(x,y-21,24,'#ffc13ca0');mote(x,y-20)
 }
 function bridge(x,y,a){
  r(x,y-3,a,55,ink);
  for(let i=0;i<a;i+=8){
   const v=y+n(3)-1;
   r(x+i,v,7,48,oxide);r(x+i,v+1,5,46,pick([clay,'#b66d43','#c87b45']));
   r(x+i,v+2,1,42,amber);r(x+i+4,v+n(20),1,17,oxide);
   for(let j=4;j<=44;j+=39)r(x+i+3,v+j,2,2,plum)
  }
  for(let v of [y-4,y+48]){
   for(let j=0;j<a;j+=32){
    rect(x+j-3,v-13,8,20,clay,amber,bark);
    for(let i=0;i<32;i++){
     const k=v-9+5*sin(i*PI/32);r(x+j+i,k,1,3,ink);r(x+j+i,k,1,1,gold)
    }
   }
   rect(x+a-3,v-13,8,20,clay,amber,bark);
   for(let i of [x,x+a])lamp(i,v)
  }
 }
 function panelRune(x,y,rr,ry,tint){
  for(let [i,k] of [[0,ink],[1,clay],[3,gold],[4,pine],[6,root],[7,slate]])oval(x,y,rr-i,ry-floor(i*.65),k);
  for(let side of [-1,1]){
   line(x,y-ry*.6,x+side*rr*.59,y,2,tint);line(x,y+ry*.6,x+side*rr*.59,y,2,tint)
  }
  gem(x,y,5,8,tint)
 }
 function frog(x,y,k){
  const hue=[gold,mint,petal][k],a=linked?turq:hue;
  oval(x,y+31,42,10,pine);
  for(let s of [-1,1]){
   const u=x+s*31;
   oval(u,y+18,13,15,ink);oval(u,y+17,11,13,patina);oval(u,y+15,9,9,grey);
   r(u-4,y+12,8,2,slate);
   for(let j=-1;j<=1;j++)oval(u+j*5,y+29,3,4,chalk)
  }
  oval(x,y+9,34,23,ink);oval(x,y+9,32,21,patina);
  for(let s of [-1,1]){
   const u=x+s*21;
   oval(u,y-4,14,15,ink);oval(u,y-4,12,13,chalk);oval(u,y-3,10,10,root);
   oval(u,y-3,8,7,gold);oval(u,y-3,6,3,ink);r(u-3,y-7,4,3,ivory)
  }
  for(let j=-23;j<=23;j++){
   const v=round(3*cos(j/9));
   r(x+j,y+10+v,1,2,ink)
  }
  for(let s of [-1,1])r(x+s*6-1,y+8,3,2,pine);
  oval(x,y+17,8,5,navy);gem(x,y,5,7,a);glow(x,y,23,'#ffd2458a');
  for(let j=-1;j<=1;j++){
   const u=x+j*11;
   shape(ink,u-6,y-16,u,y-28+abs(j)*4,u+6,y-16);
   shape(j===0?gold:clay,u-5,y-17,u,y-26+abs(j)*4,u+5,y-17);
   gem(u,y-24+abs(j)*4,3,4,a)
  }
  rect(x-17,y+23,35,14,patina,chalk,slate);
  pour(x,y+17,5,13);r(x-20,y+36,41,3,pine);r(x-17,y+36,35,1,chalk)
 }
 function temple(){
  // Carved keystones flank a triangular arch.
  for(let j=0;j<6;j++){
   const a=51+j*13,v=8+j*17;
   for(let l=0;l<6;l++)stone(X-a+l*a/3,v,a/3,29);
   stone(X-a-3,v,2*a+6,6);
   for(let s of [-1,1]){
    const u=X+s*(a-16);
    turf(u-13,v-3,23);vine(u,v,10+n(18))
   }
  }
  for(let s of [-1,1]){
   pillar(X+s*64,112,70);lamp(X+s*64,106);
   pillar(X+s*98,129,68);gem(X+s*98,64,5,7,pulse)
  }
  for(let [i,col] of [[0,ink],[3,slate],[7,chalk],[8,root],[12,clay],[15,gold],[17,ink]]){
   const a=51-i,v=4+i*1.28;
   shape(col,X-a,104,X-a,51+i*.6,X,v,X+a,51+i*.6,X+a,104)
  }
  for(let s of [-1,1]){
   pillar(X+s*44,101,49);
   for(let j=0;j<5;j++){
    const u=X+s*(j+1)*8;
    gem(u,14+j*8,2,4,pulse)
   }
  }
  if(linked){
   for(let j=0;j<4;j++){
    const a=33-j*7;
    line(X-a,101,X-a,61+j*5,2,indigo);
    line(X+a,101,X+a,61+j*5,2,indigo);
    line(X-a,61+j*5,X,61+j*5-a,2,slate);
    line(X+a,61+j*5,X,61+j*5-a,2,slate)
   }
   for(let j=0;j<3;j++){
    const v=68+10*j;line(X-8,v+5,X,v,2,mint);line(X,v,X+8,v+5,2,mint)
   }
  }else{
   for(let i=-2;i<=2;i++){
    const u=X+i*12,top=45+abs(i)*9;stone(u-6,top,12,104-top)
   }
   panelRune(X,76,20,16,rose)
  }
  gem(X,23,9,16,pulse);glow(X,19,38,linked?'#1bd9ff80':'#ffdc4f76');
  for(let j=0;j<6;j++){
   const a=44+j*4;
   stone(X-a,100+j*5,a*2,6)
  }
  if(linked)walk(16,6,7,2)
 }
 function ruins(){
  water();
  // Distant canopy and half-sunken ancestral figures.
  for(let x=0;x<w;x+=43)willow(x,65+n(42),76,true);
  for(let x=0;x<w;x+=83)if(abs(x-X)>114)willow(x,103+n(28),89,false);
  for(let i=0;i<126;i++){
   const x=n(w),y=n(h-98)+97;
   lily(x,y,6+n(10),i%6===1)
  }
  for(let s of [-1,1]){
   const x=X+s*192;
   for(let i=0;i<4;i++){
    pillar(x+s*(18+i*34),135+n(24),76+n(44))
   }
   idol(x,119);idol(X+s*138,228,true);
   arc(x,127,47,9,0,PI,1,pool[7]);
   for(let v of [-1,1]){
    shroom(x+52*v,143,18,v>0);shroom(x+42*v,149,11,v<0);
    lily(x+29*v,156,11,true)
   }
   for(let j=0;j<14;j++){
    const u=X+s*(118+n(58)),v=152+n(91);
    if(j%5===0)star(u,v,mint);else r(u,v,2,2,flame);
    mote(u,v)
   }
   for(let j=0;j<4;j++){
    const u=X+s*(288+n(17)),v=217+j*69;
    pillar(u,v,47+n(28));shroom(u,v+4,18,j%2);vine(u-10,v+3,18)
   }
  }
  temple();
  for(let j=0;j<48;j++){
   const x=n(w),y=6+n(110);mote(x,y);
   r(x,y,2,2,mint);if(j%3===0)glow(x,y,9,'#a4ff8188')
  }
  for(let s of [-1,1]){
   const x=X+s*192,u=19+s*12;
   deck(u-4,15,9,11);walk(u-4,16,9,10);
   panelRune(x,344,30,22,pulse);
   for(let v of [-1,1]){
    const a=x+v*54;
    pillar(a,241,69);shroom(a,174,14,true);lamp(a,243);
    shroom(x+v*56,411,13,v>0);shroom(x+v*45,415,8,v<0);
    blocked.add((u+v*4)+',25')
   }
   frog(x,212,s===-1?0:1);
   idol(x-s*56,497,true);
   willow(x+s*68,506,54,false);
   for(let j=0;j<5;j++){
    const u=x+s*(15+j*19),v=473+n(40);
    shroom(u,v,11+n(16),j%2)
   }
  }
  deck(15,17,9,11);walk(15,18,9,10);
  for(let s of [-1,1]){
   for(let j=1;j<4;j++){
    const u=X+s*(84+6*j),y=424+j*22;
    pillar(u,y,35);shroom(u,y+2,j*4+6,s>0)
   }
   for(let x of [X+s*52,X+s*65])shroom(x,285,13,s>0)
  }
  for(let x of [168,360]){
   bridge(x,320,96);walk(x/16+.5,20,5,3)
  }
  if(linked){
   for(let j=0;j<10;j++){
    const x=X+round(sin(j*1.4)*5),y=136+16*j;
    ripple(x,y+7,20);oval(x,y+2,24,8,ink);oval(x,y,23,8,slate);oval(x,y-2,22,7,patina);oval(x,y-3,21,6,grey);
    for(let s of [-1,1])gem(x+s*15,y-3,3,3,mint);
    gem(x,y-3,4,4,ivory)
   }
   walk(19,8,1,10)
  }
  frog(X-(linked?40:0),244,2);panelRune(X,344,40,30,pulse);
  // Mooring ramp and knotted posts.
  walk(17,27,5,3);
  rect(270,429,84,55,clay,amber,bark);
  for(let j=0;j<8;j++)rect(272,430+j*6,80,7,clay,amber,bark);
  for(let s of [-1,1]){
   pillar(X+s*42,483,46);lamp(X+s*42,442);
   for(let i=0;i<2;i++)line(X,469-i*8,X+s*6,465-i*8,2,flame);
   for(let i=0;i<4;i++)lily(X+s*(142+n(38)),445+n(60),11,i%2===1)
  }
  // The skiff sits low against the end of the ramp.
  oval(X,502,54,8,pool[1]);line(X-39,481,X-47,495,2,gold);line(X+39,481,X+47,495,2,gold);
  for(let i=0;i<16;i++){
   const a=round(54-i*1.45);
   r(X-a,486+i,a*2+1,1,ink);
   r(X-a+2,486+i,a*2-3,1,[clay,gold,amber,bark,bark,slate,jade,patina,patina,slate,bark,gold,clay,bark,ink,ink][i])
  }
  for(let i of [-1,1]){
   for(let v of [18,30])r(X+i*v,486,2,12,clay);
   gem(X+i*40,487,4,5,petal)
  }
  gem(X,494,9,9,mint);r(X-49,504,22,1,pool[7]);r(X+12,505,29,1,pool[7]);
  for(let i=29;i<=31;i++)blocked.add(i+',23');
 }
 function compass(){
  compassPatch=tileCanvas(44,38);
  compassPatch.getContext('2d').drawImage(cv,467,350,44,38,0,0,44,38);
  const x=488,y=370;
  oval(x,y+11,15,4,ink);
  arc(x,y-13,5,5,0,tau,2,clay);
  for(let [a,col] of [[14,ink],[13,amber],[12,honey],[10,ink],[9,jade]])oval(x,y,a,a,col);
  shape(rose,x+5,y-11,x-3,y-1,x+3,y+1);
  shape(ivory,x-5,y+11,x-3,y-1,x+3,y+1);
  star(x-10,y-10);star(x+12,y+4);rivet(x,y);
 }
 function roseGlass(y){
  // Each radial panel has its own pair of colours. Cracks break the outer
  // circle in four places and scatter molten glass on the floor below.
  const glass=[[rose,petal],['#d9682e',honey],['#e08039','#ffda6a'],[plum,rose],[violet,lilac],[jade,mint]];
  for(const [a,k] of [[83,ink],[80,patina],[76,gold],[74,bark],[71,ink],[68,navy]])oval(X,y,a,a,k);
  for(let j=0;j<24;j++){
   const a=j*PI/12,b=a+PI/24,c=a+PI/12;
   const pt=(d,t)=>[X+cos(t)*d,y+sin(t)*d],key=(j%6===1)?5:j%5;
   const [base,tip]=glass[key],d=47+4*(j%3);
   shape(base,...pt(26,a),...pt(d,a),...pt(67,b),...pt(d,c),...pt(26,c));
   shape(tip,...pt(d,a),...pt(67,b),...pt(37,b));
   shape(tip,...pt(27,a),...pt(37,b),...pt(27,c));line(...pt(24,a),...pt(d+3,a),1,ink);
   line(...pt(d,a),...pt(67,b),1,honey);
   line(...pt(50,a),...pt(70,a),2,bark);
   if(j%3===0)gem(...pt(75,b),4,7,pulse);
   else gem(...pt(75,b),2,3,gold)
  }
  for(let [a,col] of [[33,ink],[31,gold],[29,plum],[28,rose],[23,orange],[16,honey],[11,ivory]])oval(X,y,a,a,col);
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   gem(X+cos(a)*25,y+sin(a)*25,2,3,honey)
  }
  for(let a of [.15,2.35,3.99,5.15]){
   const pt=(d,t)=>[X+cos(t)*d,y+sin(t)*d];
   shape(ink,...pt(22,a),...pt(54,a-.04),...pt(80,a+.12),...pt(72,a+.17),...pt(56,a+.07));
   line(...pt(22,a),...pt(54,a-.04),1,ivory);line(...pt(54,a-.04),...pt(67,a-.19),1,ink);
   shape(gold,...pt(86,a),...pt(90,a+.08),...pt(97,a+.02))
  }
  glow(X,y,56,'#ff902ab4')
 }
 function sanctum(){
  water();
  for(let j=0;j<24;j++){
   stone(j*16,-6,16,167);
   r(j*16+4,9,8,140,pine)
  }
  for(let s of [-1,1]){
   const u=X+s*138;
   for(let j=-1;j<=1;j++)pillar(u+j*26,156,157);
   idol(u,130);pour(u,114,17,122);
   for(let j=0;j<4;j++)vine(u+n(76)-37,1,19+n(54));
   for(let j=0;j<11;j++)lily(X+s*(95+n(82)),n(132)+218,9+n(7),j%3===0)
  }
  roseGlass(83);
  for(let s of [-1,1]){
   pillar(X+s*89,143,136);
   lamp(X+s*89,119);
  }
  deck(5,8,13,7);deck(7,15,9,3);walk(6,9,11,6);walk(7,15,9,3);
  deck(10,17,3,4);walk(10,17,3,4);
  for(let i=0;i<5;i++)stone(X-24,267+i*6,49,8);
  for(let s of [-1,1]){
   pillar(X+s*96,202,64);lamp(X+s*96,141);
   for(let j=0;j<5;j++)shroom(X+s*(82+n(27)),243+n(68),11+n(12),j%2);
   shroom(X+s*43,331,22,true);shroom(X+s*67,323,14,false);
   lamp(X+s*29,329);
   for(let i=0;i<2;i++)line(X,314-i*8,X+s*6,310-i*8,2,honey)
  }
  for(let [a,b,k] of [[76,17,ink],[74,14,clay],[72,13,gold],[70,11,navy]])oval(X,138,a,b,k);
  gem(X,148,8,6,honey);panelRune(X,206,57,28,cyan);
  for(let j=0;j<10;j++){
   const a=j*tau/10,u=X+cos(a)*52,v=206+sin(a)*24;
   gem(u,v,3,5,j%2?mint:gold);glow(u,v,14,'#14fff853')
  }
  for(let i=0;i<38;i++){
   const s=i%2?-1:1,x=X+s*(106+n(74)),y=n(258);
   shape(pick([mint,honey,petal,cyan]),x-2,y,x+2,y-5,x+1,y+4);mote(x,y)
  }
 }
 for(let i=0;i<W;i++)for(let j=0;j<H;j++)blocked.add(i+','+j);
 if(hall)sanctum();else ruins();
 ctx.putImageData(data,0,0);ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [x,y,a,col] of lights){
  const grad=ctx.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,col);grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grad;ctx.fillRect(x-a,y-a,a*2,a*2)
 }
 ctx.restore();
 if(!hall){
  compass();
  ctx.putImageData(data,0,0,467,350,44,38)
 }
 return {W,H,cv,blocked,surf,decor:[],compassPatch,linked,hall}
}

// Small currents carry pads and petals past the stones. Use fixed anchors so
// each pad stays off the collision path, even when the centre channel opens.
function ruinRipples(c,t,land){
 const {hall,linked}=land,{sin,cos,round}=Math,r=pencil(c);
 const foam=linked?'#a8fff1':'#ffc2ff',froth=linked?'#37e8ff':'#e772fb';
 const pads=hall?[[19,280],[83,312],[292,308],[331,265],[214,343]]:
  [[237,173],[268,196],[354,184],[378,149],[219,282],[407,275],[255,494],[378,497]];
 for(let i=0;i<pads.length;i++){
  const [u,v]=pads[i],a=t/2574+i*2.4,x=u+round(sin(a)*12),y=v+round(3*cos(a*1.72));
  r(x-9,y+5,12,1,froth);r(x+6,y+3,6,1,foam);
  r(x-9,y-1,19,5,'#141535');r(x-7,y-3,15,8,'#13605e');r(x-8,y-2,17,5,'#37975d');
  r(x-6,y-3,10,1,'#80e992');r(x+3,y+1,6,2,'#13605e');
  if(i%2)continue;
  for(let j=-1;j<=1;j++){
   const q=x+j*3,z=y-7+2*j*j;
   r(q-2,z,5,6,'#e3508f');r(q-1,z-1,3,5,'#ffa7cf');r(q,z-2,1,4,'#fff3df')
  }
  r(x-2,y-2,5,2,'#ffdd62')
 }
 for(let s of [-1,1]){
  const u=hall?184+s*138:312+s*192,Y=hall?118:96,h=hall?115:26;
  for(let j=0;j<(hall?31:16);j++){
   const f=(j*.223+t*(j%3+2)*.023/h)%1,x=u+(j*7)%27-13;
   r(x,Y+f*h,1,j%4+1,j%3?froth:foam);
   if(j<12)r(x+(x-u)*f*.57,Y+h-6*sin(f*Math.PI),j%2+1,2,foam)
  }
  for(let i=0;i<3;i++){
   const a=t/747+2.8*i+s;
   const x=(hall?184+s*117:312+s*(111+70*i))+round(24*sin(a)),y=(hall?204+i*35:272-17*i)+round(18*cos(1.3*a));
   const span=sin(t/73+i)>.42?1:3;
   r(x-span,y-2,span*2+1,2,'#affcf1');r(x-1,y-1,3,4,'#f4ae39');r(x,y,1,2,'#fffede')
  }
 }
}
;

// ── venom.js ──
'use strict';
// Glassfen. Draw each articulated pose on an integer grid, then hold it in
// an atlas shared by the field, guide and title screen.
const {drawScorpionyx,drawVirofang,drawVenomcoil}=(()=>{
 const colors={
  k:'130f22',n:'261b37',v:'3c2b4a',b:'594368',s:'826188',m:'ac8eb4',p:'d9badd',w:'fffbe2',W:'ffffff',
  H:'683039',B:'9f5131',a:'bd7135',o:'e78920',t:'ffa943',g:'ffcb39',y:'ffe96c',Y:'fffbb3',
  D:'4d3044',l:'986345',d:'bc8956',h:'e8b875',f:'ffdfa2',j:'fff4d1',
  q:'34422a',e:'57721a',i:'81a900',G:'bbdc00',L:'ddf927',J:'f8ff70',F:'fdffe5',
  r:'4c1240',z:'731454',u:'9f1660',x:'c32471',P:'ee327a',A:'ff69a5',R:'ffb2c6',
  N:'4b1655',V:'702277',S:'9b309a',M:'c84abd',T:'f995ea'
 };
 const atlas=new Map(),palette={};
 for(const [key,hex] of Object.entries(colors)){
  const n=parseInt(hex,16);palette[key]=[n>>16,n>>8&255,n&255,255]
 }
 function sheet(w,h,model,frame,walk){
  const pixels=[],cv=tileCanvas(w,h),ctx=cv.getContext('2d');
  let dx=0,dy=0;
  const move=(x=0,y=0)=>{dx=x;dy=y};
  const dot=(k,x,y)=>{
   x=Math.round(x)+dx;y=Math.round(y)+dy;
   if(x>=0&&y>=0&&x<w&&y<h)pixels[x+y*w]=k
  };
  function line(k,...a){
   for(let i=2;i<a.length;i+=2){
    const x=a[i-2],y=a[i-1],u=a[i]-x,v=a[i+1]-y,n=Math.max(1,Math.abs(u),Math.abs(v));
    for(let j=0;j<=n;j++)dot(k,x+u*j/n,y+v*j/n)
   }
  }
  function fill(k,...a){
   const ys=a.filter((x,i)=>i%2),end=Math.max(...ys);
   for(let y=Math.min(...ys);y<end;y++){
    const at=[];
    for(let j=0;j<a.length;j+=2){
     const m=(j+2)%a.length;
     if((y<a[j+1])!==(y<a[m+1]))at.push(Math.round(a[j]+(a[m]-a[j])*(y-a[j+1])/(a[m+1]-a[j+1])))
    }
    at.sort((a,b)=>a-b);
    for(let i=0;i<at.length;i+=2)for(let x=at[i];x<=at[i+1];x++)dot(k,x,y)
   }
   line(k,...a,a[0],a[1])
  }
  function plate(k,...a){fill(k,...a);line('k',...a,a[0],a[1])}
  function stamp(x,y,...rows){
   rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')dot(row[i],x+i,y+j)})
  }
  model({move,dot,line,fill,plate,stamp},frame,walk);
  const img=ctx.createImageData(w,h);
  for(let i=0;i<w*h;i++){
   if(pixels[i])img.data.set(palette[pixels[i]],i*4);
   else if(pixels[i-1]||pixels[i+1]||pixels[i-w]||pixels[i+w])img.data.set(palette.k,i*4)
  }
  ctx.putImageData(img,0,0);
  return cv
 }
 function paint(c,x,y,w,h,model,frame,walk=0,flip=false){
  const key=model.name+"~"+frame+"~"+walk;
  if(!atlas.has(key))atlas.set(key,sheet(w,h,model,frame,walk));
  c.save();c.imageSmoothingEnabled=false;
  c.translate(Math.round(x),Math.round(y));
  if(flip)c.scale(-1,1);
  if(model!==scorpion){const previous=c.fillStyle;
   c.fillStyle='#15112e67';c.fillRect(-10,-2,20,3);c.fillStyle=previous
  }
  c.drawImage(atlas.get(key),-w/2,1-h);
  c.restore()
 }
 const sin=(frame,n=32)=>Math.sin(frame*Math.PI*2/n);
 const beat=(frame,amplitude,n)=>Math.round(amplitude*sin(frame,n));
 function scorpion({move,dot,line,fill,plate,stamp},frame){
  const lift=beat(frame,1),swing=beat(frame+6,2),pulse=sin(frame,16);
  const charge=pulse>.52?'J':pulse<-.49?'G':'L';
  // A tapered segment with a dark chitin ridge. Each joint follows the next
  // segment so the hooked tail can change curvature without detaching.
  function shell([x,y],[u,v],a,b,lit,band=false){
   const l=Math.hypot(u-x,v-y),nx=(y-v)/l,ny=(u-x)/l;
   const side=ny>0?-1:1;
   const P=(t,d)=>[Math.round(x+(u-x)*t+nx*d*side),Math.round(y+(v-y)*t+ny*d*side)];
   plate('v',...P(-.15,0),...P(.08,a),...P(.65,b),...P(.92,b*.72),...P(1.15,0),...P(.86,-b*.82),...P(.42,-b),...P(.02,-a));
   fill('n',...P(.04,0),...P(.78,-b*.6),...P(.89,-b*.47),...P(.84,-b*.75),...P(.46,-b*.84),...P(.06,-a*.7));
   fill(lit?'b':'v',...P(.05,a*.22),...P(.19,a*.83),...P(.58,b*.92),...P(.91,b*.47),...P(.56,b*.55),...P(.5,b*.19));
   if(lit){
    line('s',...P(.08,a*.49),...P(.24,a*.8),...P(.62,b*.88));
    line('m',...P(.25,a*.79),...P(.51,b*.84))
   }
   if(band){
    fill('l',...P(.05,-a*.12),...P(.46,-b*.66),...P(.56,-b*.82),...P(.06,-a*.85));
    fill('h',...P(.06,-a*.23),...P(.29,-b*.56),...P(.08,-a*.65));
    line(charge,...P(.63,b*.84),...P(.89,b*.12),...P(.87,-b*.4));
    line('i',...P(.66,b*.76),...P(.77,b*.12),...P(.87,-b*.4))
   }
  }
  const tail=[[66,47+lift],[78,43+lift],[90,40+lift],[99,32],[101,21],[94,13],[83,11],[72,14]];
  for(let j=2;j<tail.length;j++){
   tail[j][0]+=beat(frame+3-j,j>5?3:2);
   tail[j][1]+=beat(frame+13-j,j>4?2:1)
  }
  for(let j=0;j<tail.length-1;j++){
   const radius=[7,6,7,7,7,6,7,6];
   shell(tail[j],tail[j+1],radius[j],radius[j+1],true,true)
  }
  // The hooked fang swings with the last plate of the tail.
  move(tail[7][0]-72,tail[7][1]-12);
  plate('G',72,10,73,14,71,18,67,21,67,19,63,21,60,26,60,30,57,25,57,19,60,14,64,11,68,10);
  fill('i',72,11,71,16,68,19,68,17,67,18,63,18,60,22,59,26,59,19,62,15,67,12);
  fill(charge,71,13,68,16,64,17,61,20,59,24,60,19,65,14);
  line('J',59,26,58,22,58,19,61,14,64,12,69,11);
  line('F',60,17,61,14,64,12,66,12);line('W',62,15,63,13);
  dot('Y',65,16);
  if(frame>12&&frame<22){
   const a=31+(frame-13)*(frame-13)/6;
   line('G',59,a,59,a+2);dot('W',58,a+1)
  }
  move();
  // Four legs on the far bank, followed by the copper belly.
  function leg(bx,by,kx,ky,mx,my,tx,ty,i,near){
   const knee=[kx+beat(frame+i,1),ky+beat(frame+i*2,1)];
   const ankle=[mx,my],shift=beat(frame+i,1);
   const bend=[Math.round((knee[0]+mx)/2)+shift,Math.round((knee[1]+my)/2)-2];
   shell([bx,by+lift],knee,3,4,near);
   shell(knee,bend,4,3,near);
   shell(bend,ankle,3,2,near);
   if(near){
    line(charge,knee[0],knee[1]-3,bend[0]-1,bend[1]-1,bend[0],bend[1]+2);
    line('i',knee[0]+1,knee[1]-2,bend[0],bend[1])
   }
   const sign=tx<mx?-1:1;
   plate(near?'d':'l',mx-sign*2,my-1,mx+sign*2,my-2,tx,ty-4,tx,ty,tx-sign*4,ty-4,mx-sign*2,my+3);
   line(near?'h':'d',mx+sign,my-1,tx-sign,ty-4)
  }
  leg(65,49,72,45,87,59,91,64,3,false);
  leg(53,52,60,48,65,66,68,72,5,false);
  leg(45,55,39,55,34,66,30,71,9,false);
  leg(41,54,33,57,26,69,21,76,13,false);
  move(0,lift);
  plate('l',33,47,62,41,79,46,71,55,55,61,43,59,33,55);
  fill('d',36,52,50,49,67,53,54,60,44,58,35,55);
  for(let i=0;i<4;i++){
   const j=40+7*i,h=56+Math.round(3*Math.sin(i*1.4));
   line('H',j-2,51,j+2,h);line('h',j,52,j+3,h-1)
  }
  // Three angular plates with a glowing chevron and a dorsal spike.
  for(let j=2;j>=0;j--){
   const x=43+10*j,y=39+3*j;
   plate('v',x-2,y+1,x+3,y-7,x+9,y-10,x+13,y-10,x+10,y-6,x+9,y+2);
   line('s',x+1,y-4,x+6,y-8,x+10,y-9);
   plate('v',x-5,y+4,x+3,y-4,x+10,y-4,x+16,y+2,x+12,y+8,x+8,y+12,x+4,y+9,x-4,y+12);
   fill('n',x-3,y+5,x+6,y+1,x+12,y+3,x+9,y+9,x+3,y+8,x-3,y+10);
   fill('b',x-2,y+2,x+4,y-3,x+10,y-3,x+6,y-1,x+11,y+1,x+4,y);
   line('m',x+1,y-1,x+4,y-3,x+8,y-3);
   line('i',x+9,y-3,x+14,y+2,x+11,y+7,x+8,y+9);
   line(charge,x+8,y-3,x+12,y+1,x+14,y+2,x+11,y+5,x+9,y+9);
   dot('J',x+11,y)
  }
  move();
  leg(78,48,87,45,105,63,110,72,1,true);
  leg(67,48,79,49,91,71,96,82,5,true);
  leg(56,50,67,53,77,71,81,81,10,true);
  leg(49,53,56,60,51,73,49,80,15,true);
  // Far claw. Its wrist and tips follow a separate phase.
  const handY=beat(frame+10,2),grip=1+beat(frame+2,1,16);
  shell([38,51+lift],[22,56+handY],5,6,false);
  move(0,handY);
  plate('B',20,47,19,53,24,55,26,61,24,65,23,62,19,61,15,63,11,67,11,73,15,79,10,77,4,72,2,65,3,59,9,54);
  fill('o',18,50,16,54,21,56,24,60,18,59,11,63,8,69,11,75,6,71,3,65,5,59);
  fill('g',12,55,6,63,6,68,4,65,5,60,10,56);
  fill('H',8,66,14,60,19,59,21,61,15,61,11,64,10,70,12,75);
  line('y',4,63,6,59,11,56,15,54);
  for(let j=0;j<5;j++){
   const x=[19,15,12,9,10][j],y=[59,60,62,66,70][j];
   fill(j%2?'g':'t',x,y,x-2,y+3,x+3,y+4);
   line('w',x-1,y+1,x,y,x+1,y+2)
  }
  line('Y',5,69,8,73,13,77);move()

  // Rising cranial spurs, angular visor and two hook mandibles.
  move(0,lift);
  plate('n',23,50,25,42,30,36,28,44,34,39,41,30,49,25,53,24,49,29,48,34,53,37,55,43,52,49,48,53,41,54,33,53,26,56);
  fill('b',28,49,33,42,38,37,42,31,48,27,43,34,43,37,49,35,50,41,39,44);
  line('s',27,48,30,43,38,37,43,30,50,26);
  line('m',39,35,42,31,45,29);
  line('b',25,49,26,44,28,40);
  plate('v',21,51,27,43,36,39,47,35,52,35,49,41,44,45,44,48,38,52,26,54,23,56);
  fill('b',24,50,30,43,36,40,49,36,44,40,43,42,32,45,30,48);
  fill('s',29,45,36,41,41,39,38,42,35,42);
  line('m',24,49,29,44,36,40,45,37);
  line('p',32,42,36,40);
  fill('k',24,53,29,48,42,43,37,49,31,52,26,53);
  line('S',26,53,31,48,39,45,35,50,29,52);
  if(frame!==27){
   fill('L',27,52,31,49,36,47,33,50);
   dot('J',31,50);line('k',32,49,32,50);dot('W',31,49)
  }
  line('T',27,53,32,52,36,49,39,45);
  line('m',21,52,23,51,24,48);dot('s',22,49);
  fill('h',35,51,43,46,41,50,37,54,33,54);
  plate('d',27,53,23,55,23,58,25,61,25,57,29,55);
  line('f',24,58,24,56,26,54);
  plate('h',29,54,33,52,36,54,35,57,29,61,32,57,31,55);
  line('f',31,54,33,54,34,55);
  move();
  // Near manipulator and a pair of articulated citrine jaws.
  const bob=beat(frame-3,2),lean=beat(frame+10,1);
  shell([50,51+lift],[57,46+lift],5,6,true);
  shell([57,46+lift],[64+lean,57+bob],6,7,true);
  move(lean,bob);
  plate('B',43,67,45,62,50,57,55,57,60,52,66,53,71,59,74,68,70,77,62,84,55,86,61,74,61,67,56,64,49,66,42,72);
  fill('o',44,68,47,62,52,59,56,59,60,54,66,54,62,57,62,62,67,69,64,75,62,65,56,63,50,64);
  fill('a',64,56,68,56,71,61,71,68,68,71,66,64);
  fill('H',67,71,72,66,71,74,62,82);
  line('t',63,54,61,57,61,61,66,67);
  line('g',44,68,48,62,53,60,56,60,59,56,63,54);
  line('Y',48,62,52,60);line('f',67,70,70,68,72,65);
  move(lean,bob-grip);
  plate('o',59,61,59,67,54,69,50,68,47,72,46,69,43,72,41,76,40,70,42,65,47,60,52,59,55,56);
  fill('g',41,72,42,66,47,61,53,60,55,58,54,62,49,63,44,67);
  fill('t',46,67,51,62,55,62,58,65,59,67,51,66);
  line('Y',42,69,44,65,48,61,52,60);line('w',46,63,49,61);
  line('a',49,64,46,67,44,70);dot('W',53,61);
  move(lean,bob);
  plate('a',64,61,66,69,63,76,59,82,53,86,42,89,33,89,39,87,45,83,50,78,56,77,60,72,58,66);
  fill('o',38,88,49,81,58,78,62,70,64,66,62,76,58,81,51,85,43,88);
  fill('H',61,64,63,68,61,75,57,79,48,82,55,78,58,74,59,68);
  line('g',62,77,57,82,51,85,42,88,37,88);
  line('Y',61,75,58,80,53,83,46,86,38,88);
  // Alternate warm and cool highlights around the broken inner faces.
  for(let j=0;j<7;j++){
   const x=[60,61,60,58,55,51,46][j],y=[64,68,72,76,79,81,84][j];
   const flash=(frame>>1)%7===j;
   fill('B',x+3,y-2,x-2,y-4,x-5,y,x-2,y+3,x+2,y+2);
   fill(j%2?'y':'t',x-1,y-3,x-4,y,x,y+2,x+2,y-1);
   fill(flash?'W':'f',x-1,y-3,x-3,y,x,y+1);
   line('w',x-3,y,x-1,y-2,x,y-2);
   dot(flash?'W':'g',x+1,y)
  }
  if(frame%8<3){
   const j=Math.floor(frame/8),x=[58,52,65,47][j],y=[70,82,55,65][j],rad=1+frame%8;
   line('Y',x-rad,y,x+rad,y);line('W',x,y-rad,x,y+rad)
  }
  move()
 }

 function virofang({move,dot,line,fill,plate,stamp},frame,walk){
  const stride=[0,-1,0,1,0][walk],rise=walk?(walk%2?-1:0):beat(frame,1,16);
  // The plume curls behind the back. Three hinges give the tip a delayed swish.
  const curl=beat(frame+5,1,16);
  move(0,curl);
  fill('i',19,14,25,12,27,8,29,8,27,13,24,15,21,16);
  fill('L',22,14,26,11,26,8,28,7,28,10,26,13);
  line('V',21,14,24,14,26,12);
  move(0,beat(frame+3,1,16));
  fill('G',25,10,25,6,22,4,26,3,28,5,29,7,29,9,28,11);
  fill('V',25,9,24,6,20,5,23,3,26,5,27,9,26,8);
  line('J',28,5,29,8);
  move(beat(frame+2,1,16),beat(frame,1,16));
  stamp(15,2,'......VSSSV','...VSMMSVVLGL','..VSSVVGGLLJL','.SVVVGiiGGLGG','V...V....ii');
  // Alternate paws plant on opposite beats.
  function foot(x,y,reach,lift,near){
   const X=x+reach,Y=y+rise;
   plate(near?'V':'N',x,Y,x+2,Y+1,X+1,lift-1,X,lift,X-3,lift,X-2,lift-2);
   line(near?'S':'V',x+1,Y+1,X-1,lift-1);
   stamp(X-3,lift-1,near?'hNhNh':'dNdNd',near?'j.w.f':'h.h.h')
  }
  move();
  foot(19,20,-2-stride,25-(walk===2?1:0),false);
  foot(10,20,-3+stride,26-(walk===4?1:0),false);
  move(0,rise);
  plate('i',7,14,13,15,19,12,23,12,25,14,25,17,22,21,15,21,13,22,8,21);
  fill('L',11,15,18,12,22,12,24,14,24,16,22,15,18,17,15,20);
  line('J',16,14,18,13,21,13);
  fill('f',10,18,16,20,20,17,22,18,17,21,14,21,11,22);
  line('V',13,17,15,20,18,17,21,16);dot('S',18,14);dot('V',17,15);
  line('S',20,14,21,14);
  move();
  foot(25,20,2+stride,26-(walk===4?2:0),true);
  foot(11,21,-5-stride,27-(walk===2?2:0),true);
  move(0,rise);
  fill('G',19,17,23,15,25,16,26,19,27,18,27,21,24,21);
  fill('j',18,18,21,17,23,19,22,19,24,21,21,20);
  line('L',23,16,25,19);line('V',24,20,26,21);
  fill('G',10,18,14,18,13,21,14,21,10,23,11,21,9,22);
  fill('L',10,18,12,19,10,21,8,22);
  stamp(6,15,'....iiGGi','..jhffGLGGL','..fjfjiiGG','.ffjfjfii','..fjjfjf','.hfjfjfh','..f.fjh','....h.h');
  // Low ears, whiskers and two ivory fangs frame the bite.
  move(0,rise+beat(frame+9,1,16));
  stamp(2,6,
   '......JG...GG',
   '...h.JLGGGLL',
   '..pVJLLLJLiiG',
   '..VJLLGGjhSkGG',
   '..JLLJGiMVVkLLG',
   '.GLLGVGGSVViG',
   '.LJVVkVLLGGGLL',
   '.GVWWVGGjjjfiG',
   'VffpkjjjjhfiGG',
   '.wNNPNrfh...i',
   '.j.MTjN',
   '...VSj',
   '....V');
  dot('P',5,13);dot('k',6,13);dot('W',6,12);dot('j',8,16);
  if(frame===11)line('n',4,13,6,13,7,12);
  line('n',1,13,2,14);line('n',1,15,2,14);
  line('j',5,16,5,18)
 }
 function venomcoil({move,dot,line,fill,plate,stamp},frame,walk){
  const slide=[0,-1,0,1,0][walk],lean=beat(frame,1,16),puff=beat(frame+4,1,16);
  // Copper rattle and a curling tail, behind the resting coils.
  const shake=beat(frame+1,1,8);
  move(0,puff);
  plate('u',22,20,25,15,24+shake,9,26+shake,8,29,14,29,19,26,23);
  line('G',25+shake,11,28,13,26,16,28,19);
  line('P',25+shake,10,27,14,26,17);dot('A',26,13);
  move(shake,puff);
  stamp(22,2,'....go','...ygo','..yggB','.ygooa','.Bggyo','yggooo','HgyggoB','yggtooo','aBooaHH');
  dot(frame%4?'y':'W',25,5);
  move(0,slide);
  plate('p',3,22,5,18,9,16,17,16,21,17,24,20,22,23,5,24);
  fill('x',4,21,7,18,17,16,21,18,23,21,21,20,16,19,7,20);
  line('L',6,18,9,20,13,17,16,19,20,17);line('A',17,17,19,17,21,18);
  // Flexible pale belly with a hot-pink diamondback.
  move(lean,walk?slide:puff);
  plate('u',10,21,9,17,12,13,16,8,14,5,18,5,20,8,19,12,15,17,16,21);
  fill('p',11,20,10,17,12,14,17,9,16,7,18,8,18,11,14,16,14,20);
  line('w',11,17,13,14,17,10);line('s',10,18,14,17);
  line('s',12,14,15,14);line('s',16,11,18,11);
  line('G',15,15,17,16,16,19,18,20);line('P',17,13,19,10);
  move(lean,0);
  const nod=walk?slide:puff;
  stamp(4,4+nod,
   '........PAAxuu',
   '.....PAAPxGGLPx',
   '...PAPPxuuxPPLLx',
   '..PPxPPPAAPxuuGG',
   '.AAxPxxkkuxxxuu',
   'PPxukygkPPxRRr',
   'xxPxxkkxxRRp',
   '.wkkknnRRm',
   '.f.wzuRm',
   '...f.rR',
   '.....p');
  dot('k',5,10+nod);stamp(9,8+nod,'..kW','kygk','kkk');
  if(frame===9)line('n',9,9+nod,11,9+nod,12,8+nod);
  if(frame%8<5){
   line('r',9,13+nod,6,15+nod,3,15+nod,2,16+nod);
   line('P',9,12+nod,7,14+nod,4,14+nod,3,13+nod);
   dot('P',3,15+nod)
  }
  move(slide,0);
  stamp(2,19,
   '...PAx...............xPAPP',
   '..PxAGx............xGzuPux',
   '.PxxGxxPAAxxxxxxPPAGurrrGx',
   'PxPGrrrGGPPPPPALGrrrrrrGGx',
   'uxPxGrrrrrGGPGGrrrrrrGGxum',
   'muxPxGGrrGGxPxAGrrrGGxuum',
   '.pmuuuxGGuuuuuuxxGGxxumm',
   '...pmmpmmsmmppsmmpmmm',
   '......pmmpmmmpmppp');
  line('R',5,20,6,20);dot('w',17,22);dot('R',18,21)
 }
 function drawScorpionyx(c,x,y,t=0){
  paint(c,x,y,112,94,scorpion,Math.floor(t/85)%32)
 }
 function drawVirofang(c,x,y,dir='left',walk=0,t=0){
  paint(c,x,y,32,30,virofang,Math.floor(t/117)%16,walk?1+Math.floor(t/105)%4:0,dir==='right')
 }
 function drawVenomcoil(c,x,y,dir='left',walk=0,t=0){
  paint(c,x,y,32,30,venomcoil,Math.floor(t/95)%16,walk?1+Math.floor(t/106)%4:0,dir==='right')
 }
 return {drawScorpionyx,drawVirofang,drawVenomcoil}
})();
;

// ── mirrors.js ──
'use strict';
// Orthogonal beams reflect on both sides of the glass. A diamond splits a
// beam into perpendicular rays. Remember the heading to handle a closed loop.
function traceFen(p,mask){
 const queue=[p.start],seen=new Set(),lit=new Set(),rays=[];
 for(let i=0;i<queue.length;i++){
  let [x,y,u,v]=queue[i];const path=[[x,y]];rays.push(path);
  for(;;){
   const tag=[x,y,u,v].join();
   if(seen.has(tag))break;
   seen.add(tag);
   x+=u;y+=v;
   if(x<0||y<0||x>=p.n||y>=p.n){path.push([x-u*.56,y-v*.56]);break}
   path.push([x,y]);
   const tile=y*p.n+x;
   if(p.lilies.includes(tile)){lit.add(tile);break}
   if(p.prisms.includes(tile)){queue.push([x,y,v,-u],[x,y,-v,u]);break}
   const k=p.mirrors.indexOf(tile);
   if(k!==-1)[u,v]=mask&(1<<k)?[-v,-u]:[v,u]
  }
 }
 return {rays,lit,ok:lit.size===p.lilies.length}
}
function mirrorAdvice(p,mask){
 let best=null;
 for(const solution of p.solutions){
  const path=[];
  for(let k=0;k<p.mirrors.length;k++)if((solution^mask)&(1<<k))path.push(k);
  if(!best||path.length<best.length)best=path
 }
 return best
}
function lilyBoard(title,n,start,mirrors,prisms,lilies,initial){
 const ids=cells=>cells.map(([x,y])=>x+y*n);
 const p={title,n,start,mirrors:ids(mirrors),prisms:ids(prisms),lilies:ids(lilies),initial,solutions:[]};
 for(let mask=0;mask<1<<mirrors.length;mask++)if(traceFen(p,mask).ok)p.solutions.push(mask);
 p.par=mirrorAdvice(p,initial).length;
 return p
}
const pools=[
 lilyBoard('Dew spring',5,[0,4,1,0],[[2,4],[2,1]],[],[[4,1]],0),
 lilyBoard('Twin spring',6,[0,4,1,0],[[5,0],[0,2],[5,2],[2,4],[2,5]],[[2,2]],[[0,0],[5,5]],22),
 lilyBoard('Moon spring',7,[0,3,1,0],[[2,0],[5,0],[4,1],[6,2],[4,5],[0,6],[2,6],[6,6]],[[2,3],[4,2]],[[0,0],[3,1],[5,5]],95)
];
const springOpen=(i,s=progress.fen)=>s.best[i]>0;
const perfectPools=(s=progress.fen)=>pools.every((p,i)=>s.best[i]===p.par);
function startPool(id){
 if(scene!=='ruins'||!Number.isInteger(id)||!pools[id]||progress.fen.bells.length!==2||id===2&&(!springOpen(0)||!springOpen(1)))return;
 openPanel('mirrors',{id,mask:pools[id].initial,history:[],hint:-1,notice:'',bloom:null});
 sayLive(pools[id].title+'. Tap a numbered mirror to turn the beam. Light every lily.')
}
function mirrorTurn(k){
 const d=modal;if(d?.type!=='mirrors'||d.bloom!==null)return;
 const p=pools[d.id];d.hint=-1;d.notice='';
 if(k==='hint'){
  d.hint=mirrorAdvice(p,d.mask)[0]??-1;
  d.notice=d.hint<0?'All lit! Choose Release water.':'Turn mirror '+(d.hint+1)+' to bend the beam.';
  sayLive(d.notice);return
 }
 if(k==='undo'){if(d.history.length)d.mask=d.history.pop();return}
 if(k==='reset'){d.history=[];d.mask=p.initial;return}
 if(!Number.isInteger(k)||k<0||k>=p.mirrors.length)return;
 d.history.push(d.mask);d.mask^=1<<k;const result=traceFen(p,d.mask);
 sayLive('Mirror '+(k+1)+' turned. '+result.lit.size+' of '+p.lilies.length+' lilies lit.'+(result.ok?' Release water.':''))
}
function releaseSpring(){
 const d=modal;if(d?.type!=='mirrors')return;
 if(d.bloom!==null){finishSpring(d);return}
 if(!traceFen(pools[d.id],d.mask).ok){mirrorTurn('hint');return}
 d.bloom=now;if(reduced)finishSpring(d)
}
function finishSpring(d){
 if(modal!==d||d?.type!=='mirrors'||d.bloom===null||!traceFen(pools[d.id],d.mask).ok)return;
 const s=progress.fen,count=d.history.length,old=world;
 const opened=d.id===2&&!springOpen(2),previous=s.best[d.id];
 s.best[d.id]=previous?Math.min(previous,count):count;
 if(opened)world=chart('ruins');
 remember();openPanel('springWon',{id:d.id,count,old,opened,started:now});
 sayLive(pools[d.id].title+' cleared in '+count+' turns.')
}
function mirrorKey(k){
 const d=modal;if(d?.type!=='mirrors')return false;
 const ok=['e','enter',' '].includes(k);
 if(d.bloom!==null){if(ok||k==='escape')finishSpring(d);return true}
 if(k==='escape')closePanel();
 else if(k==='h')mirrorTurn('hint');
 else if(k==='r')mirrorTurn('reset');
 else if(k==='0')mirrorTurn('undo');
 else if(/^[1-8]$/.test(k))mirrorTurn(Number(k)-1);
 else if(ok){
  if(d.hint>=0)mirrorTurn(d.hint);
  else if(traceFen(pools[d.id],d.mask).ok)releaseSpring();
  else mirrorTurn('hint')
 }
 return true
}
;

// ── glassfen.js ──
'use strict';
// Chapter 10. A glass seed from the sanctum can change an earlier map.
// Each journey owns its plant. Decoration is drawn at runtime, never baked
// into shared scenery or used as a collision tile.
const toxicKinds=['Virofang','Venomcoil'];
const fenTracks=Object.entries({
 fen:[[22,20],[27,24],[55,33],[69,23],[74,39],[87,56],[49,67],[28,54],[9,48]],
 ruins:[[8,25],[29,19],[47,25],[60,12],[73,47],[52,58],[33,51],[7,47]],
 sanctum:[[15,12],[40,14],[57,21],[36,28],[11,37]]
}).flatMap(([area,sites])=>sites.map(([x,y])=>({area,x,y}))).map((p,n)=>({...p,kind:'fenWild'+n,type:'person',name:'Wild tracks',wildPier:true,action:'Search'}));
const fenStops={fen:[24,32],ruins:[19,26],sanctum:[11,17]};
const inFen=(id=scene)=>Object.hasOwn(fenStops,id);
const fenFolk=[
 {kind:'fenTerra',skin:'terra',x:24,y:27},
 {kind:'fenRiven',skin:'riven',x:9,y:21},
 {kind:'fenIona',skin:'iona',x:39,y:21}
];
const fenHerd=toxicKinds.map((kind,i)=>{
 const x=i?38:10,y=27;
 return {kind,i,x,y,type:'wild',action:'Meet',home:{x,y},dir:i?'left':'right',t:0,phase:0,next:i*430}
});
function newFen(){
 return {heart:{step:0,glow:null,legacy:false,found:[],rivals:[],used:0},arrived:false,met:false,bells:[],best:[0,0,0],won:false,seed:false,plant:'',compass:false,returned:false,spar:false,pin:false}
}
function restoreFen(data,eligible,sightings){
 const s=newFen(),v=data.fen;
 if(!eligible||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;
 toxicKinds.forEach((k,i)=>{
  if(Array.isArray(data.sightings)&&data.sightings.includes(k)){
   sightings.push(k);
   const key=i?'eastCap':'westCap';
   if(s.met&&Array.isArray(v.bells)&&v.bells.includes(key))s.bells.push(key)
  }
 });
 if(s.bells.length===2&&Array.isArray(v.best)){
  pools.forEach((p,i)=>{
   if(i===2&&(!springOpen(0,s)||!springOpen(1,s)))return;
   if(Number.isSafeInteger(v.best[i])&&v.best[i]>=p.par)s.best[i]=v.best[i]
  })
 }
 s.won=springOpen(2,s)&&v.won===true;s.seed=s.won&&v.seed===true;
 s.plant=s.seed&&['fen','wood'].includes(v.plant)?v.plant:'';
 s.compass=s.bells.length===2&&v.compass===true;s.returned=s.compass&&v.returned===true;
 s.spar=v.spar===true;s.pin=perfectPools(s)&&v.pin===true;
 fenHeart.restore(s,v.heart);
 return s
}
function fenChart(id){
 if(id==='sanctum')return maps.sanctum=maps.sanctum??expandGlassfen(buildSanctum(),id);
 if(id==='fen'){
  const live=progress.fen.bells.length===2;
  return maps[live?'fenGlow':'fenDim']=maps[live?'fenGlow':'fenDim']??expandGlassfen(buildGlassfen(live),id)
 }
 const clear=springOpen(2);
 return maps[clear?'ruinsOpen':'ruinsFlooded']=maps[clear?'ruinsOpen':'ruinsFlooded']??expandGlassfen(buildRuins(clear),id)
}
function fenSites(){
 const site=(kind,name,x,y,w,h,action='Ride')=>({kind,name,x,y,w,h,action,type:'site'});
 if(scene==='fen')return [...fenHerd,
  ...(progress.fen.plant?[site('strait','Beacon Strait',42,28,63,42,'Sail')]:[]),
  site('fenRail','Lantern Marsh',24,35,118,27,'Walk'),site('skiff','Reed boat',24,14,148,136,'Sail'),
  site('westCap','West bell',8,15,142,143,'Ring'),site('eastCap','East bell',40,15,142,143,'Ring')];
 if(scene==='ruins')return [
  site('skiffBack','Glassfen',19,29,76,20,'Sail'),
  site('dewPool','Dew spring',7,16,114,94,'Shine'),site('twinPool','Twin spring',31,16,114,94,'Shine'),
  site('moonPool','Moon spring',19,18,100,91,'Shine'),
  ...(progress.fen.compass?[]:[site('compass','Compass',30,24,44,36,'Find')]),
  site('glassGate','Glass Sanctum',19,6,113,84,'Enter')];
 return [site('toRuins','Sunken Ruins',11,20,52,18,'Leave'),
  {...site('scorpion','Scorpionyx',11,8,112,97,'Meet'),type:'guardian'}]
}
function fenPins(){return objects().map(o=>[o.name||names[o.kind]||o.kind,o.kind,o])}
function fenGoal(){
 const clue=fenHeart.goal();
 if(clue)return clue;
 const s=progress.fen,goal=(target,title)=>({target,title});
 if(scene==='sanctum'){
  if(!s.won)return goal('scorpion','Face Scorpionyx');
  if(!s.seed)return goal('scorpion','Take the glass seed');
  if(!s.plant)return goal('scorpion','Choose a garden');
  return goal('toRuins','Back to the ruins')
 }
 if(scene==='ruins'){
  if(s.plant)return s.compass?goal('skiffBack','Sail to Glassfen'):goal('compass','Find Iona’s compass');
  if(!springOpen(0))return goal('dewPool','Light the Dew spring');
  if(!springOpen(1))return goal('twinPool','Light the Twin spring');
  if(!springOpen(2))return goal('moonPool','Light the Moon spring');
  return goal('glassGate','Enter the sanctum')
 }
 if(!s.met)return goal('fenTerra','Meet Terra');
 if(!progress.sightings.includes('Virofang'))return goal('Virofang','Find Virofang');
 if(!s.bells.includes('westCap'))return goal('westCap','Ring the west bell');
 if(!progress.sightings.includes('Venomcoil'))return goal('Venomcoil','Find Venomcoil');
 if(!s.bells.includes('eastCap'))return goal('eastCap','Ring the east bell');
 if(!s.plant)return goal('skiff','Sail to the ruins');
 if(!progress.dusk.arrived)return goal('strait','Sail to Beacon Strait');
 if(s.compass&&!s.returned)return goal('fenIona','Return the compass');
 if(perfectPools()&&!s.pin)return goal('fenTerra','Collect the lily pin');
 if(!s.spar)return goal('fenRiven','Challenge Riven');
 if(!s.compass)return goal('skiff','Find Iona’s compass');
 return goal('fenRail','Return to Lantern Marsh')
}
function fenLog(){
 const s=progress.fen;
 return [[s.met,'Join Terra in Glassfen'],[toxicKinds.every(k=>progress.sightings.includes(k)),'Record both Toxic signals'],[s.bells.length===2,'Mushroom bells   '+s.bells.length+' / 2'],[springOpen(2),'Springs   '+s.best.filter(n=>n).length+' / 3'],[fenHeart.record().step===8,'The Heart Beneath   '+fenHeart.record().step+' / 8'],[s.won,'Calm Scorpionyx'],[!!s.plant,'Find a home for the seed']]
}
function fenTrain(toFen){
 if(toFen&&progress.iron.home&&inIron()){
  if(scene!=='iron')return go(scene==='foundry'?'toTunnel':'cartBack');
  takeRoad(8);return
 }
 if(progress.iron.home&&!toFen)openPanel('fenTrain',{toFen,started:now})
}
function stopFenTrain(){
 if(modal?.type!=='fenTrain')return;
 if(modal.marsh)return takeRoad(8,false,true);
 if(!modal.toFen){enterRegion('iron',27,27,'left');remember(true);toast('Ironveil  ·  Marsh platform');return}
 const first=!progress.fen.arrived;progress.fen.arrived=true;
 enterRegion('fen',24,32,'up');toast(first?'Tap your goal to walk to Terra.':'Glassfen Station',3000)
}
function sailFen(up){
 if(progress.fen.bells.length===2)openPanel('skiffRide',{up,started:now})
}
function exitSkiff(){
 if(modal?.type!=='skiffRide')return;
 if(modal.up){enterRegion('ruins',19,26,'up');toast('Sunken Ruins')}
 else{enterRegion('fen',24,16,'down');toast('Glassfen  ·  Reed landing')}
}
function fenMeet(o){
 if(o.kind==='fenPlatform'){fenTrain(true);return true}
 if(!inFen())return false;
 const s=progress.fen;
 const help=msg=>{const q=fenGoal();talk('terra',[msg],q.title,()=>go(q.target))};
 switch(o.kind){
  case 'strait':takeRoad(9);break;
  case 'fenRail':takeRoad(8,true,true);break;
  case 'fenTerra':
   if(!s.met)talk('terra',[
    ...(progress.roads.marsh?.glow==='gold'?['Your amber lantern brought a whole cloud of fireflies to my door. They’re tapping on the glass, all in time.']:
     progress.roads.marsh?.glow==='blue'?['I saw your blue signal on the marsh. When the temple pulsed back, every glass reed here lit up from the roots.']:[]),
    progress.storm.reply==='terra'?'I followed the roots from Verdant Hollow. Feel this reed. Even its little hairs have turned to glass.':'Iona was right. The reeds are turning to glass. That second heartbeat on your scanner is coming from the sunken temple.',
    lyraMoment(10),
    'Hear that tapping beside '+playerPartner()+'? Answer it at my floating house. Then ring both mushroom bells to part the reeds.',
    'Virofang knows the west bell. Venomcoil knows the east. Match their calls or win a battle. I’ll stay here and listen.'
   ],'Follow the trail',()=>{s.met=true;remember();go(fenGoal().target)});
   else if(perfectPools()&&!s.pin)talk('terra',['Two turns, three turns, six turns. You lit all three springs without wasting a single ray. This lily pin is yours.'],'Take the lily pin',()=>{s.pin=true;remember();toast('Lily pin added to your guide.')});
   else if(s.plant)talk('terra',[s.pin?'See the lights along the bank? Every firefly has come home.':'Light the springs in two, three and six turns for a lily pin. You can still use hints.']);
   else if(fenHeart.goal())help('The second heartbeat is getting louder. Let’s follow it.');
   else help(s.bells.length===2?'The boat is at the north landing.':'Look for Virofang to the west and Venomcoil to the east. Use each call at the mushroom above its trail.');break;
  case 'westCap':case 'eastCap':{
   const east=o.kind==='eastCap',k=toxicKinds[+east];
   if(!s.met){help('Find me by the south platform. These bells need a little help.');break}
   if(!progress.sightings.includes(k)){talk('terra',[k+' can ring this bell. Look south on the boardwalk.'],'Find '+k,()=>go(k));break}
   if(s.bells.includes(o.kind)){toast(o.name+' is humming.');break}
   s.bells.push(o.kind);remember();
   if(s.bells.length===2)world=chart('fen');
   openPanel('capSong',{east,started:now});break
  }
  case 'fenIona':
   if(!s.compass)talk('iona',['My glass compass went overboard by the east spring. If you find it, look closely at the needle.']);
   else if(!s.returned)talk('iona',['You found it! The needle has stopped spinning. It points straight at the lighthouse across the marsh.','Keep my pilot’s star. If you ever get lost on the water, hold it up to the moon.'],'Take the pilot star',()=>{s.returned=true;remember();toast('Pilot star added to your guide.')});
   else talk('iona',['The beacon across the water just blinked twice. Someone’s still on watch.']);break;
  case 'fenRiven':
   talk('riven',['Virofang can hide in a single lily. Think you can keep up with it?'],s.spar?'Rematch':'Spar with Riven',()=>lineup('fenSpar'));break;
  case 'skiff':
   if(s.bells.length<2){help('Both bells have to ring before the reeds will part.');break}
   if(!fenHeart.ready()&&fenHeart.record().step<3){help('We need a sample of the water before we sail.');break}
   sailFen(true);break;
  case 'skiffBack':sailFen(false);break;
  case 'compass':
   talk('iona',['There’s my compass, shining through the water. Bring it to the east walk in Glassfen.'],'Pack the compass',()=>{s.compass=true;remember();toast('Compass packed for Iona.')});break;
  case 'dewPool':case 'twinPool':case 'moonPool':{
   const i=['dewPool','twinPool','moonPool'].indexOf(o.kind);
   if(i===2&&(!springOpen(0)||!springOpen(1))){help('Restore the two side springs first. Turn the mirrors to shine light on every lily.');break}
   startPool(i);break
  }
  case 'glassGate':
   if(!springOpen(2)){help('Restore the Moon spring first.');break}
   if(!fenHeart.ready()&&fenHeart.record().step<6){help('Follow the pulse through the ruins before we go inside.');break}
   enterRegion('sanctum',11,17,'up');toast('Glass Sanctum');break;
  case 'toRuins':enterRegion('ruins',19,6,'down');toast('Sunken Ruins');break;
  case 'scorpion':
   if(s.won&&!s.seed){takeSeed();break}
   if(s.seed&&!s.plant){gardenChoice();break}
   fenHeart.guardian();break;
  default:return false
 }
 return true
}
function fenResult(d){
 if(d.id==='fenSpar'){talk('riven',['Look at that, even the lilies opened to watch. Have my reed whistle.']);return}
 if(progress.fen.seed){talk('terra',['Scorpionyx is getting the hang of these friendly matches.']);return}
 talk('terra',['Look! It’s opening its claw. Easy, little seed. I can feel your heart beating through my glove.',fenHeart.glow()==='blue'?'The blue light is fading. That second pulse on your scanner is gone.':'The fireflies have stopped tapping. They’re settling on its back, one by one.'],'Take the glass seed',takeSeed)
}
function takeSeed(){
 if(!progress.fen.won)return;
 progress.fen.seed=true;remember();openPanel('seed',{started:now})
}
function gardenChoice(){
 if(progress.fen.seed&&!progress.fen.plant)openPanel('garden',{selected:'',started:now})
}
function pickGarden(id){
 const d=modal;if(d?.type!=='garden'||!['fen','wood'].includes(id))return;
 d.selected=id;sayLive('Selected '+areaNames[id]+'. Choose Plant seed to confirm.')
}
function plantSeed(){
 const d=modal,s=progress.fen;
 if(d?.type!=='garden'||!s.seed||s.plant||!['fen','wood'].includes(d.selected))return;
 s.plant=d.selected;remember();openPanel('grow',{started:now})
}
function fenSignal(){
 if(modal?.type!=='grow')return;
 const here=progress.fen.plant==='fen';
 talk('terra',[
  here?'The glass is melting. Look at the flower’s reflection. There’s a whole town in the water, but where are the buildings?':'The old roots have carried the seed to Verdant Hollow. Ivy says a flower opened by the camp. Its shadow looks like a town.',
  'There’s writing on the petals. “Duskport. Light the lamp before the last shadow falls.” Do you see the lighthouse blinking across the water?'
 ],'Watch the beacon',()=>openPanel('fenEnd',{started:now}))
}
;
