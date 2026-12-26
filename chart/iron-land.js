'use strict';
// Keep the existing stations and their approaches on the original grid. The
// new lines loop east and south, so there is a second way home from each stop.
function expandIronveil(base,id){
 const city=id==='iron',mine=id==='tunnels';
 const [W,H]=city?[92,74]:mine?[80,66]:[60,50];
 const w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {min,max,round,floor,abs,sin,cos,sqrt,PI}=Math;
 const salt=prng(18027+W),roll=n=>floor(salt()*n),pick=a=>a[roll(a.length)];
 const blocked=new Set(base.blocked),decks=new Set(),lighting=[];
 const props={sparks:[],steam:[],works:[],flags:[],drops:[]};
 const ink='#110f29',violet='#2c2047',blue='#24365f',night='#181c3b',steel='#516494',fog='#879ec6',silver='#c4e3fb',
  brown='#56263b',rust='#883841',clay='#bf5640',copper='#da7637',brass='#ffa241',gold='#ffd065',cream='#fff2b1',white='#fffde6',
  plum='#642a51',red='#d92c46',flame='#ff5641',peach='#ff9965',pink='#f893af',
  sea='#1e516f',pine='#155b66',jade='#168881',teal='#2bb8b1',aqua='#65ffe3',ice='#dffeff',green='#3ead65',lime='#b5ef64';
 const hot=[ink,brown,rust,copper,brass,cream],cool=[ink,blue,pine,jade,teal,aqua],
  metal=[ink,night,blue,steel,fog,silver],paint=[ink,plum,'#9f2847',red,flame,peach];
 const page=c.createImageData(w,h),grid=new Uint32Array(page.data.buffer),cache=Object.create(null);
 const px4=new Uint8Array(4),word=new Uint32Array(px4.buffer);
 function color(k){
  const v=parseInt(k.slice(1),16);px4[0]=v>>16;px4[1]=v>>8;px4[2]=v;px4[3]=255;
  return cache[k]=word[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),end=min(w,round(x+a)),bottom=min(h,round(y+b));
  if(end<=l)return;
  const v=cache[k]??color(k);
  for(let i=max(0,round(y));i<bottom;i++)grid.fill(v,i*w+l,i*w+end)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.22))**2));r(x-d,y+j,d*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const n=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,d,d,k)
 }
 function plate(x,y,a,b,p=hot){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);r(x+1,y+1,a-2,b-2,p[1]);
  r(x+1,y+1,a-3,b-4,p[2]);r(x+2,y+2,a-5,b-5,p[3]);
  r(x+2,y+1,a-4,1,p[4]);r(x+2,y+1,min(7,a-4),1,p[5]);
  if(a>15&&b>=7)for(const i of [3,a-5]){r(x+i,y+3,2,2,ink);r(x+i,y+3,1,1,p[5])}
 }
 function disc(x,y,a,p=hot){for(let i=0;i<=min(a,5);i++)oval(x-floor(i/3),y-floor(i/3),a-i,a-i,p[i])}
 function beam(x,y,len,side=false,p=hot,d=8){
  for(let i=0;i<d;i++){
   const k=p[!i||i===d-1?0:i===d-2?1:i===1?4:i===2?5:i>d*.62?2:3];
   if(side)r(x,y+i,len,1,k);else r(x+i,y,1,len,k)
  }
 }
 function wire(x,y,u,v,droop,k=ink){
  for(let i=0;i<=u-x;i++){
   const t=i/(u-x);r(x+i,y+(v-y)*t+droop*4*t*(1-t),1,2,k)
  }
 }
 const shine=(x,y,a=31,k='#fff39575')=>lighting.push([x,y,a,k]);
 function lamp(x,y,cold=false){
  plate(x-5,y-4,11,6,metal);beam(x-2,y-21,18,false,hot,5);
  plate(x-6,y-33,13,17,metal);r(x-4,y-30,9,10,cold?teal:brass);
  r(x-3,y-30,6,9,cold?aqua:cream);r(x-2,y-30,2,8,white);disc(x,y-35,4);
  shine(x,y-25,28,cold?'#49ffe889':'#ffbd4fa0')
 }
 function reserve(i,j,a=0,b=0){
  for(let x=i-a;x<=i+a;x++)for(let y=j-b;y<=j;y++)blocked.add(x+','+y)
 }
 // A tile in decks always has a walkable plate or a reserved prop on top.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x>=base.W||y>=base.H)blocked.add(x+','+y);
 function pad(l,t,u,v,cut=1){
  for(let j=t;j<=v;j++)for(let i=l;i<=u;i++){
   if(min(i-l,u-i)+min(j-t,v-j)<cut)continue;
   decks.add(j*W+i);blocked.delete(i+','+j)
  }
 }
 const pads=city?[
  [51,10,60,30,2],[61,15,74,25,2],[75,12,87,22,2],[76,29,87,38,3],
  [61,30,68,36,1],[52,42,64,53,2],[69,43,83,52,2],[74,59,87,68,2],
  [48,55,56,68,1],[30,59,47,65,2],[19,50,36,58,1],[19,59,29,66,2],
  [4,47,13,56,2],[9,57,18,65,2]
 ]:mine?[
  [42,9,50,24,2],[51,13,62,20,1],[65,9,74,24,2],[59,29,69,38,2],
  [42,33,52,44,2],[62,46,74,56,2],[41,50,52,60,2],
  [22,40,35,52,2],[11,46,21,58,2],[4,49,10,57,1],[24,55,33,60,1]
 ]:[
  [27,7,36,21,2],[37,14,47,21,2],[48,10,55,19,1],[46,28,55,38,2],
  [28,31,40,41,2],[18,33,27,43,1],[6,29,17,38,2],[32,23,38,27,1]
 ];
 for(const a of pads)pad(...a);
 // Tracks use the centre of either a three-tile or a two-tile corridor.
 const links=city?[
  [44,26,51,26,2],[7,29,7,47,2],[55,31,55,41],[79,23,79,28],[80,39,80,42],
  [75,53,75,58],[57,61,73,61],[53,54,53,54],[65,47,68,47],[14,52,18,52],
  [64,26,64,29],[69,33,75,33],[63,37,63,41],[36,49,51,49]
 ]:mine?[
  [36,20,41,20],[5,26,5,48],[63,16,64,16],[67,25,67,28],[46,25,46,32],
  [53,34,58,34],[64,39,64,45],[53,52,61,52],[46,45,46,49],[36,41,41,41],
  [27,53,27,54],[34,56,40,56],[18,38,18,45],[7,38,18,38]
 ]:[
  [16,15,26,15],[3,14,3,32],[3,14,6,14],[3,32,5,32],[49,20,49,27],
  [41,34,45,34],[33,22,33,22],[34,28,34,30],[21,18,21,32]
 ];
 for(const [x,y,u,v,d=3] of links){
  const vert=x===u;
  for(let i=x;i<=u+(vert?d-1:0);i++)for(let j=y;j<=v+(vert?0:d-1);j++)blocked.delete(i+','+j)
 }
 function deckTiles(){
  for(const z of decks){
   const x=z%W*16,y=floor(z/W)*16;
   if(!decks.has(z+W)){
    const a=city?60:30;
    r(x-2,y+14,20,a,ink);r(x,y+15,16,a-5,night);
    beam(x,y+29,16,true,metal);
    if(city){
     for(let i=0;i<2;i++)r(x+4+i*6,y+46,3,7,(z+i)%3?brass:brown);
     r(x+3,y+57,12,1,steel)
    }
    if(z%3===0){beam(x-1,y+24,a-9,false,hot,9);plate(x-3,y+a+10,13,6,metal)}
    plate(x-1,y+16,18,9);r(x+4,y+18,8,1,gold)
   }
   if(!decks.has(z-1))beam(x-5,y,17,false,metal);
   if(!decks.has(z+1))beam(x+12,y,17,false,metal);
   if(!decks.has(z-W))beam(x,y-5,17,true)
  }
  const buff=[ink,'#623644','#914742','#bd6045','#f6995c','#ffc477'];
  for(const z of decks){
   const i=z%W,j=floor(z/W),x=i*16,y=j*16;
   const trim=!decks.has(z-W)||!decks.has(z+W)||!decks.has(z-1)||!decks.has(z+1);
   const p=city?(trim?metal:buff):mine?(trim?cool:metal):(trim?hot:metal);
   r(x,y,16,16,p[0]);r(x+1,y+1,15,15,p[2]);r(x+1,y+1,14,13,p[3]);
   r(x+1,y+1,14,1,p[4]);r(x+1,y+2,1,12,p[4]);r(x+2,y+1,3,1,p[5]);
   if(trim){
    for(const k of [3,12]){r(x+k,y+4,2,2,p[1]);r(x+k,y+4,1,1,p[4])}
    r(x+5,y+10,7,1,p[2])
   }else if((j+i)%5===0){
    for(const s of [-1,1])for(let k=0;k<4;k++){r(x+5+k,y+8+s*(3-k),1,1,p[4]);r(x+11-k,y+8+s*(3-k),1,1,p[4])}
   }else r(x+3+roll(6),y+3+roll(9),1+roll(3),1,p[4])
  }
 }
 function span(i,j,u,v,d=3){
  const vert=i===u,x=i*16,y=j*16,a=d*16,b=(vert?v-j+1:u-i+1)*16;
  const rail=(l,t,m,n,k)=>vert?r(x+l,y+t,m,n,k):r(x+t,y+l,n,m,k);
  rail(-2,0,a+4,b,ink);
  for(let t=0;t<b;t+=8){
   rail(1,t,a-2,7,brown);rail(3,t+1,a-6,6,city?copper:rust);rail(3,t+1,a-6,1,brass);
   for(const z of [-1,1])rail(a/2+z*6,t+2,2,2,ink)
  }
  for(const k of [-1,1]){
   const l=a/2+k*8;
   rail(l-2,0,6,b,ink);rail(l-1,0,4,b,steel);rail(l,0,1,b,silver);
   const e=k===1?a-4:-3;
   rail(e,0,7,b,ink);rail(e+1,0,5,b,rust);rail(e+2,0,2,b,gold);
   for(let t=0;t<b;t+=16){
    rail(e-1,t,9,4,ink);rail(e,t+1,7,2,copper);rail(e+3,t+1,2,2,cream)
   }
  }
  if(!vert){
   beam(x,y+a,b,true,metal);wire(x,y+a+5,x+b,y+a+5,round(b*.12));
   wire(x,y+a+4,x+b,y+a+4,round(b*.12),rust)
  }
 }
 function shard(x,y,a,purple=false){
  const p=purple?[violet,'#552b92','#9355cf','#d07aed','#ffb2f4','#fff6ff']:
   city?[pine,'#14606d','#329898','#70daca','#9cfabd',ice]:['#1f2c71','#364db0','#2d8bdd','#54d2f9','#87faff',white];
  for(let j=0;j<a;j++){
   const u=round(.23*min(a,j*2.66,(a-j)*4.2)),s=round(j<.38*a?j*.14:(a-j)*.085);
   r(x-u-1,y-a+j,u*2+3,1,p[0]);r(x-u,y-a+j,u*2+1,1,p[j<a*.38?3:2]);
   r(x+s,y-a+j,u-s+1,1,p[j<a*.38?2:1]);r(x-u,y-a+j,2,1,p[4]);
   r(x+s,y-a+j,1,1,p[j<a*.38?5:3])
  }
  line(x-a*.21,y-a*.62,x+a*.05,y-a*.52,p[4]);
  props.sparks.push([x,y-a+3,roll(50)])
 }
 function crystal(x,y,a,purple=false){
  oval(x,y,round(a*.61),5,ink);
  shard(x-abs(a*.32),y,round(a*.7),purple);
  shard(x+a*.38,y-1,round(a*.58),purple);
  shard(x+1,y+1,a,purple);shine(x,y-a*.76,a,purple?'#c37aff6b':'#63efef57')
 }
 function vine(x,y,a){
  for(let j=0;j<a;j++){
   const u=x+round(sin(j*.16+x)*3);r(u-1,y+j,3,2,blue);r(u,y+j,1,1,pine);
   if(j%6===0){
    const s=j%12?1:-1;
    line(u,y+j,u+4*s,y+j-3,green,3);line(u+1,y+j,u+1+4*s,y+j-3,teal)
   }
  }
 }
 function gear(x,y,a,p=hot){
  const t=2*PI/16;
  for(let i=0;i<16;i++){
   const u=cos(t*i)*a,v=sin(t*i)*a;
   plate(x+u-5,y+v-5,11,11,p)
  }
  for(const [d,k] of [[0,ink],[2,p[4]],[3,p[3]],[5,p[2]],[8,ink],[10,p[1]]])oval(x,y,a-d,a-d,k);
  for(let i=0;i<8;i++){
   const u=cos(t*i*2)*(a-7),v=sin(t*i*2)*(a-7);
   line(x-3,y-3,x+u-3,y+v-3,ink,7);line(x-2,y-2,x+u-2,y+v-2,p[2],5);
   line(x-2,y-2,x+u-2,y+v-2,p[4],2)
  }
  disc(x,y,10,p);disc(x,y,5,metal)
 }
 function chain(x,y,len){
  for(let j=0;j<len;j+=9){
   plate(x-3,y+j,7,11,metal);r(x-1,y+j+3,3,6,ink);
   r(x-1,y+j+6,3,7,brown);r(x-1,y+j+6,1,7,brass)
  }
 }
 function lights(x,y,a,b,k=cream){
  r(x-2,y-2,a+4,b+4,ink);r(x,y,a,b,k);r(x,y,a,2,white);
  for(let j=3;j<a;j+=6)r(x+j,y,2,b,brown);
  for(let j=5;j<b;j+=8)r(x,y+j,a,1,rust);
  shine(x+a/2,y+b/2,a+17,k===aqua?'#69ffe862':'#ffaa3573')
 }
 function lantern(x,y,cold){
  plate(x-6,y-11,13,20,metal);lights(x-4,y-8,9,13,cold?aqua:gold);
  plate(x-8,y-14,17,7);plate(x-7,y+5,15,6);disc(x,y+13,3);
  shine(x,y,29,cold?'#85f6ff72':'#ff9a3d7d')
 }
 function fall(x,y,a,len){
  const p=mine?[blue,'#1d57b2','#2b96e1','#3ddedb',aqua,white]:[brown,red,'#fe611f',brass,gold,cream];
  oval(x,y+len,a+19,9,p[2]);oval(x,y+len,a+8,7,p[1]);oval(x,y+len,a+4,5,p[4]);
  for(let u=-a;u<=a;u++){
   const d=abs(u)/a,v=roll(6)+3;
   r(x+u,y,1,len,p[d>.87?1:d>.65?2:3]);
   r(x+u,y+roll(v),1,len-roll(18),p[d>.79?2:3+roll(2)]);
   r(x+u,y+roll(24),1,roll(len-30),p[roll(3)+3]);
   r(x+u,y+len-v,1,v,p[4+roll(2)])
  }
  for(let i=0;i<28;i++)r(x-a-9+roll(2*a+14),y+len-2+roll(9),3+roll(7),1,p[5]);
  shine(x,y+len,62,mine?'#27d4ff89':'#ff9f1a9f');shine(x,y+34,54,mine?'#33faff50':'#ff981367');
  props.drops.push([x,y,a,len])
 }
 function sky(){
  // Suspended lanterns and a second tier of city lights below the terminus.
  for(let i=0;i<19;i++)r(0,i*23,w,23,['#151431','#211d43','#372952','#553359','#713650','#934151'][min(i,5)]);
  for(let y=0;y<h;y+=320){
   for(let x=0;x<w;x+=28+roll(32)){
    const b=y+43+roll(130),d=21+roll(45);
    r(x,b,d,340,roll(2)?'#482546':'#2c2549');r(x+4,b-6,d-9,6,plum);
    if(roll(2))r(x+8,b-31,6,27,'#4a2b49');
    for(let j=5;j<300;j+=9)for(let k=3;k<d-3;k+=6)if(!roll(3))r(x+k,b+j,2,4,pick([clay,'#ac625c','#ff9360']))
   }
  }
  for(let x=0;x<w;x+=88){
   const y=98;
   for(let i=0;i<88;i++){
    const g=round(42-sqrt(max(0,42**2-(i-44)**2)));r(x+i,y,1,11+g,night);
    r(x+i,y+10+g,1,1,'#743852')
   }
   r(x,y,6,350,night);r(x,y,88,2,clay);r(x,y+6,88,2,steel);
   chain(x+24,0,53);lantern(x+24,68,roll(3)===0)
  }
  for(let y of [373,750,1033]){
   for(let x=27;x<w;x+=57+roll(38)){
    const v=y+roll(54);
    beam(x,v,160,false,metal,22);plate(x-6,v-7,34,20);
    r(x+6,v+12,8,144,night);r(x+8,v+24,4,117,copper);
    for(let i=0;i<4;i++)plate(x-2,v+38*i+21,26,9,metal)
   }
  }
 }
 function lake(){
  const p=mine?['#102148','#152e59','#154470','#175d85','#217aa0','#38a6b6']:
   ['#851c39','#ae233e','#d83436','#f95026','#ff7e27','#ffa136','#ffc33b','#fff17a'];
  const start=mine?0:city?494:190;
  for(let y=start;y<h;y+=3){
   const f=(y-start)*.048;
   for(let x=0;x<w;){
    const n=6+roll(19),b=2.4+sin(f+x*.021+sin(f*1.4)*.3)+cos(x*.017-f*.7)*.75+sin(f*3-x*.057)*.72;
    const i=min(p.length-1,max(0,floor(b+(mine?0:1)+salt())));
    r(x,y,n,3,p[i]);if(!roll(5))r(x+2,y+1,n-4,1,p[min(i+2,p.length-1)]);
    x+=n
   }
  }
  for(let i=0;i<86;i++){
   const x=roll(w),y=start+roll(h-start);
   if(!mine&&(x>=base.W*16||y>=base.H*16))props.sparks.push([x,y,roll(91)]);
   r(x,y,3+roll(22),1,p[p.length-1])
  }
 }
 function cliffs(){
  const p=['#100e2b','#171937','#202144','#292b54','#383967'];
  for(let i=0;i<w;){
   const a=5+roll(22),b=164-round(24*sin(i*.03))-roll(29);
   r(i,0,a,b,p[0]);r(i+2,0,a-2,b-3,p[1+roll(3)]);r(i+2,11,2,b-18,p[4]);
   for(let j=0;j<a;j++){const n=round((1-abs(j*2/a-1))*a);r(i+j,b,1,n,p[1])}
   if(!roll(3))vine(i,0,b-36);
   i+=a
  }
  for(let i=0;i<50;i++){
   const x=roll(w),y=171+roll(h-171);
   if(x<base.W*16&&y<base.H*16)continue;
   for(let j=0;j<6;j++){
    const u=x-18+roll(38),v=y+roll(9),a=7+roll(22);
    oval(u,v,a,6,night);oval(u-1,v-3,a-1,5,blue);r(u-a,v-4,a-2,1,steel)
   }
   if(roll(3))crystal(x,y-3,23+roll(24),roll(2))
  }
  for(const [x,y,a,len] of [[828,64,16,125],[1020,86,16,155],[1223,55,15,187],[571,538,12,110],[587,546,13,104],[916,635,13,104],[887,662,9,81]]){
   fall(x,y,a,len);crystal(x,y,a+14)
  }
 }
 function forge(){
  for(let x=0;x<w;x+=88){
   beam(x,0,204,false,metal,56);plate(x-3,0,62,35);
   for(const j of [62,139])gear(x+33,j,32,j===139?metal:hot);
   chain(x+70,0,245);gear(x+70,235,20)
  }
  for(const [x,y,a] of [[387,64,19],[616,99,14],[754,72,20],[907,91,18]]){
   fall(x,y,a,240-y);plate(x-a-6,y-12,2*a+13,17)
  }
  for(const [x,y] of [[45,395],[278,469],[447,408],[654,411],[919,445],[344,761],[718,646],[912,702]]){
   const length=75+roll(95);
   beam(x-20,y-56,length,false,metal,40);beam(x-13,y-50,length,false,hot,26);
   for(let i=0;i<length-26;i+=26)plate(x-23,y-51+i,46,10,metal);
   gear(x,y,44);gear(x+20,y+43,21,metal);gear(x-30,y-43,27,metal)
  }
 }
 function backdrop(){
  r(0,0,w,h,mine?sea:city?night:brown);
  if(city)sky();
  lake();
  if(mine)cliffs();else if(!city)forge();
  else{
   // Behind the elevated streets the lava channels feed a buried smelter.
   for(let y=618;y<h;y+=24)r(0,y,w,24,['#342344','#3f294e','#502e4e','#663248','#733546'][min(4,(y-618)/24)]);
   for(let level=0;level<3;level++){
    for(let x=-30;x<w;){
     const y=629+roll(94)+level*186,d=40+roll(64);
     r(x,y,d,h-y,level?night:violet);r(x+3,y+4,d-9,h-y,level===2?ink:night);
     r(x+7,y-9,d-16,9,night);r(x+4,y,d-8,2,rust);
     if(roll(3)){
      beam(x+15,y-74,71,false,metal,10);
      for(let j=0;j<3;j++)plate(x+12,y-74+j*22,16,6)
     }
     for(let j=y+11;j<min(y+258,h);j+=15)for(let i=x+10;i<x+d-14;i+=8){
      const k=pick([rust,'#904643','#d67950',blue,'#5c3a50']);
      r(i,j,4,7,k);if(k===rust)r(i,j,4,3,brass)
     }
     x+=d-2
    }
   }
   for(let x=0;x<w;x+=155){
    wire(x,885,x+155,885,34);wire(x,896,x+155,896,34,brown);
    chain(x+77,917,21);lantern(x+77,947,false)
   }
   for(let x=19;x<w;x+=59)if(x<780||x>910)crystal(x,663+roll(17),40+roll(28))
   for(let x=8;x<w;x+=97)crystal(x,h+roll(17),54+roll(42))
  }
 }
 backdrop();
 // Do not light the stations above a background light or shine through
 // the central district copied from the original map.
 const outside=(x,y)=>x>=base.W*16||y>=base.H*16;
 for(let i=lighting.length-1;i>=0;i--){
  const [x,y]=lighting[i];
  if(!outside(x,y)||!blocked.has(floor(x/16)+','+floor(y/16)))lighting.splice(i,1)
 }
 props.sparks=props.sparks.filter(([x,y])=>outside(x,y)&&blocked.has(floor(x/16)+','+floor(y/16)));
 const old=new Uint32Array(base.cv.getContext('2d').getImageData(0,0,base.W*16,base.H*16).data.buffer);
 for(let y=0;y<base.H*16;y++)grid.set(old.subarray(y*base.W*16,(y+1)*base.W*16),y*w);
 deckTiles();
 for(const a of links)span(...a);
 function roof(x,y,a,p){
  const b=round(a*.39);
  for(let j=0;j<b;j++){
   const v=round(a-b+j);
   r(x-v-1,y+j,v*2+3,1,ink);
   r(x-v+1,y+j,v*2-1,1,p[j%5?3:2]);
   for(let k=-3;k<=3;k++)r(x+v*k*.29,y+j,2,1,p[j%5?4:3])
  }
  plate(x-a-1,y+b-1,2*a+3,6);plate(x-a+b-4,y-4,2*(a-b)+9,7,metal);
  for(let j of [-1,1])disc(x+j*(a-b),y-3,4)
 }
 function house(i,j,p=hot){
  reserve(i,j,1,2);
  const x=px(i),y=py(j);
  plate(x-23,y-44,47,46,metal);
  for(let d=-1;d<=1;d++)lights(x+d*14-4,y-32,9,19,p===cool?aqua:gold);
  plate(x-25,y-9,51,8);beam(x+10,y-72,33,false,metal,9);
  plate(x+8,y-76,13,8);props.steam.push([x+14,y-76]);
  roof(x,y-53,29,p);disc(x,y-39,7,p)
 }
 function paving(x,y,a,k){
  for(let [z,col] of [[a,ink],[a-1,gold],[a-3,copper],[a-6,night],[a-9,k],[a-12,blue]])oval(x,y,z,round(z*.57),col);
  for(let i=0;i<12;i++){
   const t=i*PI/6;r(x+(a-5)*sin(t),y+(a-5)*.57*cos(t),2,2,cream);
   line(x,y,x+(a-10)*sin(t),y+(a-10)*.57*cos(t),k,2)
  }
  oval(x,y,9,5,ink);oval(x,y,8,4,gold);oval(x,y,5,3,k)
 }
 function clock(){
  const x=px(66),y=py(17)-12;
  reserve(66,16,3,1);
  plate(x-50,y-68,101,65,metal);plate(x-40,y-62,81,55,cool);
  for(const s of [-1,1]){
   const u=x+s*46;beam(u-6,y-82,79,false,metal,13);
   plate(u-9,y-86,19,12);disc(u,y-87,6,cool);
   for(let j=0;j<4;j++)plate(u-8,y-14-j*16,17,7);
   lights(x+29*s-6,y-38,12,27,aqua);lantern(u,y-36,false);
   for(let j=0;j<4;j++){
    const v=x+s*(28+7*j);
    line(v-2,y-47,v+s*8-2,y-60-4*j,ink,6);
    line(v-1,y-46,v+s*8-1,y-59-4*j,gold,4)
   }
  }
  plate(x-55,y-6,111,8);plate(x-21,y-27,43,27);r(x-15,y-22,31,12,ink);
  r(x-10,y-18,21,11,cream);r(x-8,y-16,4,8,red);r(x-1,y-15,10,2,copper);
  gear(x,y-59,38);for(const [a,k] of [[32,ink],[30,brass],[29,sea],[26,ink],[25,gold],[23,cream]])oval(x,y-59,a,a,k);
  for(let i=0;i<12;i++)disc(x+19*sin(i*PI/6),y-59+19*cos(i*PI/6),i%3?1:2,[rust,ink,clay]);
  glowFace(x,y-59);props.works.push(['clock',x,y-59]);
  function glowFace(u,v){
   disc(u,v-42,8);disc(u,v-42,5,cool);
   for(let s of [-1,1])for(let i=0;i<4;i++){
    const a=u+s*(7+i*4),b=v-47-i*3;
    line(a,b,a+5*s,b-6,ink,4);line(a+1,b,a+5*s,b-6,cream,2)
   }
   shine(u,v,62,'#ffc34245')
  }
 }
 function tea(){
  const x=px(29),y=py(54)-12;
  reserve(29,53,3,3);plate(x-51,y-47,103,49,metal);
  for(const s of [-1,1]){
   lights(x+s*29-12,y-37,24,29,cream);
   beam(x+s*48-4,y-52,54);plate(x+s*46-8,y-9,16,9);
   for(let j=0;j<2;j++)plate(x+s*46-9,y-35+j*6,16,6,paint)
  }
  plate(x-14,y-43,29,42);r(x-10,y-35,21,34,ink);
  for(let i=0;i<7;i++)r(x-11+i*3,y-34,2,17,red);
  for(let j=0;j<3;j++)plate(x-14-j*5,y-6+j*3,29+j*10,4,metal);
  roof(x,y-70,59,cool);plate(x-24,y-75,49,32,paint);
  oval(x+11,y-58,7,7,cream);oval(x+11,y-58,4,4,red);
  oval(x,y-59,11,10,white);r(x-11,y-63,23,7,white);oval(x,y-63,11,3,cream);oval(x,y-63,9,2,green);
  r(x-15,y-49,31,2,cream);props.steam.push([x,y-66]);
  for(let s of [-1,1]){
   lamp(x+53*s,y-1);lantern(x+43*s,y-37,false)
  }
  for(let j of [21,23,34])bush(j,56)
 }
 function bush(i,j){
  reserve(i,j);const x=px(i),y=py(j);
  oval(x,y,13,5,night);plate(x-8,y-15,17,14);plate(x-10,y-15,21,7,metal);
  for(let t=0;t<15;t++){
   const u=x-12+roll(24),v=y-15-roll(11);oval(u,v,5,5,pine);oval(u-1,v-1,4,4,jade);r(u-3,v-4,6,2,green);
   if(!roll(4))r(u,v-3,3,3,pink)
  }
 }
 function bell(i,j){
  reserve(i,j,1,1);
  const x=px(i),y=py(j);
  for(let s of [-1,1]){beam(x+s*18-4,y-53,54,false,metal);plate(x+s*18-7,y-5,15,7)}
  roof(x,y-67,29,paint);disc(x,y-47,7,metal);
  disc(x,y-28,14);plate(x-14,y-28,29,14);plate(x-17,y-17,35,8);disc(x,y-7,5);
  lights(x-4,y-31,9,12,aqua)
 }
 function relay(){
  const x=px(57),y=py(14)-12;
  reserve(57,13,3,1);plate(x-44,y-43,89,43,metal);roof(x,y-62,52,cool);
  for(let s of [-1,1]){
   const u=x+s*36;
   beam(u-4,y-77,77,false,metal);plate(u-8,y-47,17,9);disc(u,y-77,7);
   wire(min(x,u),y-93,max(x,u),y-77,12);
   lantern(u,y-30,true);lights(x+s*22-6,y-33,12,21,cream)
  }
  plate(x-15,y-40,31,38);r(x-11,y-35,23,16,ink);
  for(let j=0;j<5;j++)r(x-9+j*4,y-22-j*2,3,3+2*j,aqua);
  for(let j=0;j<3;j++)disc(x-8+j*8,y-11,4,j===0?paint:metal);
  for(let i=0;i<3;i++){
   const y0=y-48-i*16,d=16-i*4;
   line(x-d-1,y0,x+d-3,y0-17,ink,4);line(x-d,y0,x+d-4,y0-17,brass,2);
   line(x+d-1,y0,x-d+3,y0-17,ink,4);line(x+d,y0,x-d+4,y0-17,brass,2);
   plate(x-d-5,y0,2*d+11,7,metal)
  }
  beam(x-4,y-104,53);disc(x,y-96,9);disc(x,y-97,5,cool);
  shine(x,y-96,48,'#6bfff677');props.works.push(['relay',x,y-96])
 }
 function winch(){
  const x=px(27),y=py(48)-12;
  reserve(27,47,3,3);
  plate(x-49,y-61,99,60,metal);r(x-46,y-48,93,38,ink);
  for(let s of [-1,1]){
   const u=x+s*49;beam(u-5,y-62,62,false,metal,11);
   plate(u-7,y-14,15,13);lamp(u,y-31,true);gear(x+29*s,y-28,21)
  }
  plate(x-57,y-65,115,12);plate(x-46,y-15,93,13);
  plate(x-22,y-47,45,30);for(let j=0;j<9;j++)beam(x-21+j*5,y-46,27,false,metal,5);
  for(let s of [-1,1]){beam(x+s*22-3,y-50,36);chain(x+s*12,y-77,32)}
  for(let i=0;i<11;i++)line(x-42+i*8,y-13,x-46+i*8,y-7,ink,3);
  props.works.push(['winch',x,y-36])
 }
 function carriage(x,y){
  for(let j of [-1,1]){disc(x+24*j,y-2,9,metal);disc(x+24*j,y-2,4)}
  plate(x-38,y-47,77,44,paint);plate(x-40,y-50,81,8,metal);
  beam(x-38,y-15,77,true,hot,6);
  for(let j=-2;j<=2;j++)lights(x-5+j*14,y-37,11,16,j===0?aqua:cream);
  for(let j of [-1,1])disc(x+34*j,y-10,5)
 }
 function cradle(){
  const x=px(42),y=py(16)-12;
  reserve(42,15,4,1);
  for(let j of [-1,1]){
   const u=x+j*59;beam(u-8,y-83,82,false,metal,17);
   beam(u-5,y-74,64);plate(u-10,y-79,21,21,metal);
   plate(u-11,y-13,23,13,metal);chain(x+j*43,y-71,42);
   lantern(u,y-52,true);gear(u,y-21,16)
  }
  plate(x-71,y-88,143,13,metal);beam(x-64,y-84,129,true,hot,6);
  for(let i=0;i<15;i++)line(x-54+i*8,y-85,x-57+i*8,y-79,ink,3);
  carriage(x,y-23);plate(x-48,y-19,97,17,metal);
  for(let j=-1;j<=1;j++)plate(x+j*34-13,y-21,27,20);
  props.works.push(['cradle',x,y-12])
 }
 // Merchants and freight are solid, while the track inlays belong to
 // plazas. Leave a wide apron in front of each of the rescue mechanisms.
 function kiosk(i,j,redAwning){
  reserve(i,j,1,1);const x=px(i),y=py(j),p=redAwning?paint:cool;
  plate(x-23,y-40,47,42);r(x-20,y-37,41,25,ink);
  for(let t=0;t<8;t++)disc(x-17+t*5,y-12-roll(5),5,pick([cool,hot,paint]));
  plate(x-26,y-11,53,11);
  for(let t=0;t<7;t++){
   const v=x-24+t*7;plate(v-1,y-43,10,20,metal);
   r(v,y-41,7,15,t%2?cream:p[3]);r(v,y-30,7,5,t%2?brass:p[2]);r(v,y-41,7,3,t%2?white:p[4])
  }
  disc(x,y-44,8,p);disc(x,y-44,5);shine(x,y-18,24)
 }
 function tram(i,j,p=hot){
  const x=px(i),y=py(j);
  reserve(i,j,2,2);
  for(const v of [-10,-2])beam(x-43,y+v,86,true,metal,5);
  carriage(x,y-6);
  for(let s of [-1,1]){
   beam(x+34*s-3,y-36,24,false,p,6);disc(x+s*37,y-20,5);disc(x+s*37,y-20,3,cool)
  }
 }
 function kiln(i,j){
  reserve(i,j,1,2);
  const x=px(i),y=py(j);beam(x-10,y-71,48,false,metal,20);
  for(let d=0;d<3;d++)plate(x-13,y-71+d*13,26,8);
  plate(x-21,y-39,43,39,metal);plate(x-18,y-35,37,35);
  oval(x,y-18,14,13,ink);r(x-14,y-18,29,14,ink);
  for(let k=0;k<25;k++){
   const u=x-12+k,a=6+roll(12);r(u,y-4-a,1,a,flame);
   r(u,y-6-a*.5,1,1+a*.5,brass);r(u,y-4-roll(5),1,3,cream)
  }
  for(let u=-10;u<=10;u+=5)beam(x+u,y-23,21,false,metal,3);
  plate(x-21,y-5,43,6);props.steam.push([x,y-72]);shine(x,y-16,48,'#ff4717a3');
  props.works.push(['furnace',x,y-13])
 }
 function mineCart(i,j){
  const x=px(i),y=py(j);reserve(i,j,1,2);
  for(let s of [-1,1]){disc(x+s*13,y-3,6,metal);disc(x+s*13,y-3,3)}
  crystal(x,y-21,24,i%2);
  plate(x-18,y-26,37,19,metal);plate(x-22,y-28,45,7);
  for(let k=-1;k<=1;k++)plate(x+k*12-5,y-20,11,11,metal);
  disc(x,y-15,6,i%2?paint:hot)
 }
 function torch(i,j){
  reserve(i,j);lamp(px(i),py(j),mine||j%3===0)
 }
 function flowers(i,j){
  reserve(i,j,1,1);crystal(px(i),py(j),30+roll(16),mine&&(i+j)%2)
 }
 function bunting(l,j,u){
  const x=px(l),y=py(j),d=(u-l)*16;
  reserve(l,j);reserve(u,j);
  for(const x0 of [x,x+d]){
   beam(x0-3,y-52,52);plate(x0-6,y-5,13,6,metal);disc(x0,y-51,5)
  }
  wire(x,y-48,x+d,y-48,12);
  for(let i=0;i<(u-l);i++){
   const t=(i+.5)/(u-l),b=round(y-48+48*t*(1-t)),a=round(x+d*t);
   if(i%4===0){lantern(a,b+14,i%8===0);continue}
   props.flags.push([a,b,i%3])
  }
 }
 function strip(i,j,u,v){
  const x=i*16,y=j*16,len=(max(u-i,v-j)+1)*16,vert=i===u;
  const bar=(l,t,a,b,k)=>vert?r(x+l+8,y+t,a,b,k):r(x+t,y+l+8,b,a,k);
  bar(-11,0,23,len,ink);
  for(let k=0;k<len;k+=8){
   bar(-10,k,21,6,brown);bar(-10,k,21,3,rust);bar(-9,k,19,1,copper)
  }
  for(let s of [-1,1]){
   bar(s*7-2,0,5,len,ink);bar(s*7-1,0,3,len,steel);bar(s*7,0,1,len,silver)
  }
 }
 function plaza(i,j){
  paving(px(i),py(j)-4,35,mine?teal:city?jade:rust)
 }
 function town(){
  for(const a of [[51,27,56,27],[56,20,56,30],[57,20,79,20],[80,18,80,22],
   [80,29,80,37],[76,34,79,34],[65,32,68,32],[56,42,56,49],[57,48,64,48],
   [69,48,76,48],[76,49,76,52],[76,59,76,65],[37,50,51,50],[8,47,8,53],[9,53,18,53]])strip(...a);
  for(const p of [[56,27],[66,20],[80,20],[80,34],[56,48],[76,48],[76,62],[8,53],[28,60]])plaza(...p);
  clock();tea();bell(83,16);bell(64,31);
  for(const [i,j] of [[54,14],[59,18],[78,16],[85,33],[56,45],[72,45],[80,46],[11,62],[79,63],[85,65]])house(i,j,i%2?cool:paint);
  for(const [i,j] of [[13,59],[17,64],[32,62],[39,61],[45,64],[62,51],[71,50],[84,37]])kiosk(i,j,i%2);
  tram(52,60);tram(60,23);
  kiln(83,61);kiln(52,66);kiln(11,50);
  for(const [i,j] of [[52,22],[58,29],[70,24],[77,17],[85,21],[67,35],[77,36],[63,45],[70,45],[82,51],[76,67],[56,56],[44,60],[21,53],[35,53],[5,55],[17,58]])flowers(i,j);
  for(const [i,j] of [[54,19],[67,22],[72,17],[80,32],[58,52],[60,52],[70,51],[74,44],[80,67],[20,60],[21,61],[27,65],[34,65],[40,65],[5,50],[9,56],[16,62]])bush(i,j);
  for(const [i,j] of [[52,25],[52,29],[58,25],[54,30],[61,18],[67,24],[71,22],[78,22],[86,18],[78,31],[79,38],[62,35],[54,43],[58,43],[53,51],[58,50],[62,47],[70,50],[74,52],[81,48],[78,60],[85,67],[55,65],[49,60],[42,65],[37,63],[28,57],[31,57],[24,53],[20,55],[23,66],[13,63],[13,55],[6,48],[6,55]])torch(i,j);
  for(const a of [[76,14,86],[69,46,78],[75,61,84],[51,12,59],[17,59,23],[35,62,45]])bunting(...a)
 }
 function railway(){
  for(const a of [[42,21,46,21],[47,17,68,17],[47,17,47,24],[68,17,68,24],
   [68,29,68,35],[61,35,67,35],[65,36,65,38],[47,33,47,44],[48,35,52,35],
   [42,42,46,42],[30,42,35,42],[65,46,65,53],[62,53,64,53],[47,50,47,57],
   [48,53,52,53],[41,57,46,57],[25,57,33,57],[28,55,28,57],[28,50,28,52],
   [19,46,19,53],[11,53,19,53],[6,51,6,54]])strip(...a);
  for(const p of [[47,21],[57,17],[68,17],[68,35],[47,35],[47,42],[65,53],[47,53],[28,57],[19,53]])plaza(...p);
  relay();winch();house(70,15,cool);bell(31,58);
  for(const p of [[45,15],[71,21],[62,33],[51,40],[69,49],[50,57],[24,44],[17,50],[14,57]])mineCart(...p);
  for(const p of [[44,11],[49,13],[43,18],[44,24],[53,18],[61,14],[66,12],[73,14],[72,23],
   [61,31],[67,32],[63,37],[43,36],[50,34],[45,40],[71,55],[73,49],[63,49],[43,54],
   [51,51],[43,59],[34,45],[31,51],[24,50],[25,59],[20,49],[12,50],[9,56],[6,52],[20,57]])flowers(...p);
  for(const p of [[43,23],[50,20],[52,16],[56,20],[59,20],[63,16],[66,15],[70,19],[66,23],
   [59,34],[65,30],[66,37],[45,34],[49,43],[43,41],[64,54],[68,51],[72,53],[68,47],[45,51],
   [49,58],[33,41],[34,50],[26,52],[25,56],[19,48],[12,54],[9,51],[5,55]])torch(...p);
  for(const [l,j,u] of [[45,10,49],[67,11,73],[64,48,71],[12,47,20]])bunting(l,j,u);
  for(const z of decks){
   if(!decks.has(z+W)&&!roll(2))vine(z%W*16+5,floor(z/W)*16+24,9+roll(28))
  }
 }
 function mills(){
  for(const a of [[27,16,49,16],[50,15,50,19],[34,17,34,21],[50,28,50,35],
   [46,35,50,35],[35,31,35,38],[35,35,40,35],[22,33,22,37],[10,33,20,33]])strip(...a);
  for(const p of [[34,16],[42,19],[50,16],[50,35],[35,35],[22,36],[11,33]])plaza(...p);
  cradle();bell(14,31);bell(53,33);
  for(const p of [[29,11],[35,12],[53,13],[49,31],[33,34],[26,39],[9,37]])kiln(...p);
  for(const p of [[29,20],[46,19],[53,37],[29,35],[39,39],[35,26],[20,41],[7,32]])mineCart(...p);
  for(const p of [[28,14],[34,8],[36,19],[38,18],[46,18],[49,13],[54,17],[47,34],[52,29],[50,38],
   [38,33],[33,40],[21,38],[25,35],[18,36],[12,36],[7,34],[16,34]])torch(...p)
 }
 function turntable(i,j){
  const x=px(i),y=py(j)-4;
  plate(x-24,y-24,49,49,metal);paving(x,y,22,teal)
 }
 function districts(){
  if(city){
   // A brass threshold replaces the rail at the south end of the old pier.
   plate(111,460,34,6,metal);beam(112,466,32,true,hot,5)
  }else if(mine){
   turntable(6,39);turntable(19,39)
  }else{
   turntable(4,15);turntable(4,33);turntable(22,16)
  }
  if(city)town();else if(mine)railway();else mills()
 }
 districts();
 c.putImageData(page,0,0);
 for(const [x,y,a,k] of lighting){
  const halo=c.createRadialGradient(x,y,0,x,y,a);
  halo.addColorStop(0,k);halo.addColorStop(1,'#fff4ba00');c.fillStyle=halo;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return {...base,W,H,cv,blocked,ironworks:props}
}
function drawIronLand(c,t){
 const props=world.ironworks;
 if(!props)return;
 const {abs,max,sin,cos,round,floor,PI}=Math,r=pencil(c);
 const right=cameraX+surface.width,bottom=cameraY+surface.height;
 const near=(x,y,d)=>x>cameraX-d&&y>cameraY-d&&x<right+d&&y<bottom+d;
 const step=progress.iron?.rescue?.step||0,ice='#bffffe',mint='#62ffe0',gold='#ffbc3f',white='#fffad6',ink='#17142c';
 const line=(x,y,a,b,k,w)=>{
  const n=max(1,abs(x-a),abs(y-b));
  for(let i=0;i<=n;i++)r(x+(a-x)*i/n,y+(b-y)*i/n,w,w,k)
 };
 for(const [x,y,a,len] of props.drops)if(near(x,y+len/2,len*.6)){
  for(let i=-5;i<=5;i++){
   const v=(t/13+(i+5)*129)%(len-9),u=x+round(a*i/6);
   r(u,y+v,1,9,scene==='tunnels'?ice:white);
   r(u,y+len-((t/72+i*29)%8+8)%8,2,2,white)
  }
 }
 for(const [x,y,a] of props.sparks)if(near(x,y,12)&&sin(t/407+a)>.83){
  const v=scene==='tunnels'?y:y-sin(t/611+a)*5;
  r(x-2,v,5,1,white);r(x,v-3,1,7,white)
 }
 for(const [x,y] of props.steam)if(near(x,y,58))for(let i=0;i<4;i++){
  const p=(t/69+i*11)%44,w=2+floor(p/7),u=x+sin(p*.12+t/828)*5,v=y-p;
  r(u-w*.5,v,w,w,'#fff5ed5f');r(u-w*.42+1,v-1,w-1,2,'#fffff487')
 }
 for(const [x,y,k] of props.flags)if(near(x,y,19))for(let j=0;j<11;j++){
  const u=x+sin(t/368+x+j*.19)*j*.31,d=6-floor(j*.5);
  r(u-d,y+j,2*d+1,1,ink);r(u-d+1,y+j,2*d-1,1,j<1?white:[mint,gold,'#fd5758'][k])
 }
 for(const [kind,x,y] of props.works)if(near(x,y,80)){
  if(kind==='clock'){
   const angle=(step?7:5)*PI/6;
   line(x-1,y-16,x-1,y,'#672240',3);
   line(x-1,y-1,x+sin(angle)*13-1,y-cos(angle)*13-1,ink,3);
   if(step)line(x,y,x+sin(t/3840)*18,y-cos(t/3840)*18,'#ea3730',1);
   r(x-2,y-2,5,5,ink);r(x-1,y-1,3,3,step?mint:gold)
  }else if(kind==='relay'){
   for(let s of [-1,1])for(let i=0;i<3;i++){
    const a=12+(i*10+t/68)%30;
    for(let j=-5;j<=5;j++)r(x+s*a*cos(j/8),y+a*sin(j/8),2,2,step>=2?mint:white)
   }
   if(sin(t/250)>0)r(x-2,y-2,5,5,step>=2?mint:gold)
  }else if(kind==='winch'){
   for(let s of [-1,1]){
    const a=step>=3?t/710:0,u=x+s*29;
    for(let j=0;j<6;j++)r(u+15*cos(a+s*j*PI/3)-1,y+8+15*sin(s*a+j*PI/3)-1,3,3,step>=3?mint:white);
    r(u-3,y+5,7,7,step>=3?mint:gold)
   }
  }else if(kind==='cradle'){
   for(let s=-1;s<=1;s++){
    const u=x+s*34;
    r(u-8,y-4,17,9,ink);r(u-7,y-3,15,6,step>=4?mint:gold);
    if(step>=4||floor(t/420)%3===s+1)r(u-5,y-2,11,2,white)
   }
  }else if(kind==='furnace'){
   for(let j=-2;j<=2;j++){
    const a=3+round(5*(1+cos(t/167+j*3.4)));
    r(x+5*j+2,y+3-a,2,a,j%2?white:gold)
   }
  }
 }
}
