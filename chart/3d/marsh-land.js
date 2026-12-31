'use strict';
// Route 09. The boardwalk is the only dry crossing between islets. Trails
// branch on either side into reed beds, flooded gardens and crystal groves.
function buildLanternMarsh(){
 const W=160,H=104,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {min,max,sin,cos,sqrt,round,abs,floor,ceil,PI}=Math;
 const seed=prng(904107),n=a=>floor(seed()*a),pick=a=>a[n(a.length)];
 const blocked=new Set(),post={x:7,y:34},fen={motes:[],ripple:[],lamps:[],gems:[],blooms:[],machines:[]};
 const ink='#111636',dusk='#221e45',indigo='#202555',plum='#532c62',violet='#674295',lilac='#b07fdf',
  bark='#4c2945',rust='#893e4c',oak='#ae5655',cedar='#de825a',reed='#ffbc72',gold='#ffb933',
  flame='#ff782e',lime='#caff6b',sun='#ffe858',ivory='#fff4bd',white='#ffffed',
  deep='#13295b',blue='#135486',teal='#188f9f',aqua='#3be3e1',ice='#affff5',
  fern='#116265',jade='#168479',green='#36b577',mint='#57f6b0',sea='#15526a',
  grape='#942970',rose='#dd3983',pink='#ff77ac',petal='#ffa8cd';
 const water=[ink,indigo,'#172653','#182f64','#183a70','#1a457b','#175481','#166584','#187a89','#189597',aqua];
 const ground=[indigo,'#153854','#135266','#126763','#177762','#288569','#43a565','#79ca6c','#c2ef7f'];
 const tiles=[dusk,'#694363','#9a6877','#c5857e','#d99d86','#f6b880'];
 const logs=[bark,'#643047','#894054','#a55856','#b05f58','#c9725c','#e38d64','#ffbc83'];
 const gates=[18,39,61,82,103,125,146];
 const page=c.createImageData(w,h),grid=new Uint32Array(page.data.buffer),cache=Object.create(null);
 const bytes=new Uint8Array(4),word=new Uint32Array(bytes.buffer);
 function color(k){
  const v=parseInt(k.slice(1),16);
  bytes[0]=v>>16;bytes[1]=v>>8;bytes[2]=v;bytes[3]=255;
  return cache[k]=word[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),u=min(w,round(x+a)),v=min(h,round(y+b));
  if(u<=l)return;
  const col=cache[k]??color(k);
  for(let j=max(0,round(y));j<v;j++)grid.fill(col,j*w+l,j*w+u)
 }
 function line(x,y,a,b,k,z=1){
  const len=max(1,abs(x-a),abs(y-b));
  for(let j=0;j<=len;j++)r(x+(a-x)*j/len,y+(b-y)*j/len,z,z,k)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.35))**2));r(x-d,y+j,d*2+1,1,k)
  }
 }
 function box(x,y,a,b,k,edge=ink){r(x-2,y-2,a+4,b+4,edge);r(x,y,a,b,k)}
 function poly(k,...p){
  for(let y=ceil(min(...p.filter((_,i)=>i%2)));y<=max(...p.filter((_,i)=>i%2));y++){
   const t=[];
   for(let i=0;i<p.length;i+=2){
    const j=(i+2)%p.length,a=p[i+1],b=p[j+1];
    if((a<=y&&y<b)||(b<=y&&y<a))t.push(round(p[i]+(p[j]-p[i])*(y-a)/(b-a)))
   }
   t.sort((a,b)=>a-b);for(let i=1;i<t.length;i+=2)r(t[i-1],y,t[i]-t[i-1]+1,1,k)
  }
 }
 // Survey at two-pixel intervals. The same signed widths determine the
 // contours of the islands, worn paths and valid destinations on the grid.
 const stride=w>>1,idx=(x,y)=>(x>>1)+(y>>1)*stride;
 const field=()=>new Int16Array(w*h/4).fill(-180);
 const land=field(),soil=field(),wood=field(),pads=field(),dirs=new Uint8Array(wood.length);
 function trace(layer,width,points){
  for(let j=2;j<points.length;j+=2){
   const a=px(points[j-2]),b=py(points[j-1]),u=px(points[j]),v=py(points[j+1]);
   const dx=u-a,dy=v-b,f=1/(dx*dx+dy*dy||1),rad=width+22;
   const left=max(0,min(a,u)-rad)&~1,top=max(0,min(b,v)-rad)&~1,right=min(w,max(a,u)+rad),bottom=min(h,max(b,v)+rad);
   for(let y=top;y<bottom;y+=2)for(let x=left;x<right;x+=2){
    const t=min(1,max(0,((x-a)*dx+(y-b)*dy)*f)),d=round(width-sqrt((a+t*dx-x)**2+(b+t*dy-y)**2)),ix=idx(x,y);
    if(d<=layer[ix])continue;
    layer[ix]=d;if(layer===wood)dirs[ix]=+(abs(dy)>abs(dx))
   }
  }
 }
 const isle=(x,y,a,b)=>{
  const left=px(x),top=py(y);
  for(let y=max(0,top-b-24)&~1;y<min(h,top+b+24);y+=2)for(let x=max(0,left-a-24)&~1;x<min(w,left+a+24);x+=2){
   const i=idx(x,y),d=(1-sqrt(((x-left)/a)**2+((y-top)/b)**2))*min(a,b);
   land[i]=max(land[i],round(d))
  }
 };
 function lane(...pts){trace(land,49,pts);trace(soil,12,pts)}
 function deck(...pts){trace(wood,24,pts)}
 function lilies(...pts){trace(pads,24,pts)}
 // Ironveil tram stop, the lamp keeper's hut and a willow grove.
 lane(8,44,7,34,12,29,11,20,5,19,5,12,11,12,14,15);
 deck(8,52,8,44);deck(7,34,4,30,4,19);lilies(12,29,14,37,12,52);
 isle(10,20,96,104);isle(10,51,80,91);
 deck(8,52,8,60,13,63,13,69,8,70,8,60,4,61,4,69,8,70);
 lane(8,70,12,77,6,83,6,90,12,90,13,87);
 lilies(4,69,4,77,6,83);deck(12,77,12,90);
 // Glass reeds on the spring-fed channel.
 deck(25,49,25,40,34,35,31,27,23,23,23,14,31,17,31,27);
 lane(25,40,22,36,22,27,23,23);lane(34,35,35,44);
 isle(31,17,87,89);isle(27,49,114,79);
 lane(23,50,23,58,29,66,34,65,35,58);
 deck(34,45,35,58);lilies(23,58,22,68,26,73,29,66);
 deck(26,73,31,82,22,88,22,76,26,73);
 isle(31,81,96,116);lane(22,88,27,92,34,91,34,82,31,82);
 // Frog pools, broad lily stepping stones and the old sluice.
 lilies(44,46,44,38,50,33,56,36,56,45,53,50);
 deck(44,38,44,27,50,21,44,13,55,13,56,22,50,21);
 lane(50,33,50,21);lilies(56,36,56,22);
 isle(49,21,109,76);isle(44,13,54,74);
 deck(47,48,47,65,53,65,56,59,56,52);
 lane(47,65,44,74,44,88,52,90,57,88,53,80,44,80);
 deck(53,65,53,80);lilies(56,59,58,67,56,72,53,80);
 isle(52,80,100,104);
 // Twin pools and the firefly sanctuary.
 lane(67,55,67,48,73,42,66,36,66,26,71,22,65,17,72,12,77,16,77,22,71,22);
 lilies(66,36,73,35,77,30,77,22);deck(73,42,78,43,78,59);
 isle(72,42,102,83);
 deck(68,55,68,65,72,76,78,71,78,59);
 lane(68,65,64,72,65,79,72,76,77,82,74,90,67,90,65,79);
 isle(71,75,117,120);lilies(78,71,77,82);
 // A floating looking glass and a long ribbon of wisteria.
 deck(89,57,89,45,94,41,87,35,91,22,98,23,98,13);
 lane(87,35,86,23,86,17,94,12,98,13);
 lilies(94,41,99,33,98,23);lane(94,41,99,43,99,52);
 isle(91,22,95,105);
 lane(87,58,87,69,95,74,98,80,98,89,90,92,86,88,87,81,95,74);
 deck(99,52,99,62,95,67,95,74);lilies(87,69,90,76,87,81);
 // Mushroom belfries and floating market.
 deck(109,49,109,37,116,36,121,41,121,44);
 lane(109,37,106,29,108,20,116,14,121,18,119,24,116,36);
 lilies(108,20,114,26,119,24);isle(116,14,88,81);
 lane(110,49,111,56,118,59,121,69,113,70,109,66,111,56);
 lilies(121,44,120,52,118,59);deck(113,70,113,76,119,82,119,90,109,91,109,82,113,76);
 isle(113,70,120,107);isle(117,85,73,54);
 // Beacon, departure mooring and the Glassfen lookout.
 lane(131,47,131,38,140,38,141,31,136,20,139,12,130,12,130,22,136,20);
 deck(140,38,140,52);lilies(131,38,128,31,130,22);
 isle(136,20,104,116);isle(132,48,91,84);
 deck(130,46,130,60,137,67,141,62,141,52);
 lilies(130,60,128,70,132,77,137,67);
 lane(132,77,133,87,140,91,142,83,139,75,137,67);
 deck(152,52,152,43,156,37,152,27);
 isle(152,27,87,87);lane(152,27,149,36,152,43);
 deck(153,52,153,60,156,65,156,72,150,75,150,63,153,60);isle(153,66,68,90);
 // Only one bridge crosses each tidal channel.
 const path=[4,19,35,40,56,62,78,83,99,104,120,126,142,155];
 trace(wood,36,path.flatMap(x=>[x,roadY(8,x)]));
 for(const g of gates){
  const left=px(g)-11,right=px(g)+12;
  for(let y=0;y<h;y+=2)for(let x=left&~1;x<right;x+=2){
   const i=idx(x,y);
   land[i]=-100;
   if(abs(y-py(roadY(8,g)))>36)wood[i]=pads[i]=-100
  }
 }
 const landmarks=[[11,20,2,4],[29,66,2,4],[50,21,2,2],[53,80,3,4],
  [72,76,2,5],[91,22,2,4],[113,70,3,5],[136,20,3,6],[31,82,2,4],[152,27,2,5],[7,34,1,2]];
 const open=(x,y)=>{
  const i=idx(px(x),py(y));
  return land[i]>9||wood[i]>2||pads[i]>3
 };
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!open(x,y))blocked.add(x+','+y);
 for(const [x,y,width,height] of landmarks)for(let a=x-width;a<=x+width;a++)for(let b=y-height;b<y;b++)blocked.add(a+','+b);
 const glow=[];
 const halo=(x,y,d,k)=>glow.push([x,y,d,k]);
 // Pixel bands across the water are stable under camera motion. Small
 // individual highlights and the creatures that swim under them move.
 for(const ramp of [water,ground,tiles,logs])for(const k of ramp)color(k);
 const sine=Float32Array.from({length:8192},(_,i)=>sin(i*.03125));
 const s=i=>sine[i&8191];
 const chips=Uint8Array.from({length:16384},()=>n(7));
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const i=idx(x,y),j=y*w+x,dx=x>>1,dy=y>>1;
  const sway=s(x+2*y)+s(3*x-y)+s(5*y-x),peb=n(4);
  const d=land[i]+sway*3+peb,u=soil[i]+sway+peb,k=wood[i];
  let col;
  if(d>2){
   col=ground[d<4?0:d<7?2:d<10?7:d<12?6:d<18?5:3+floor((sway+peb+5)*.35)];
   if(u>0)col=tiles[u<2?1:u<5?2:peb>1?3:4]
  }else{
   const depth=4.2+s(2*y)+s(x*.21+y*.31)+s(2*y+x*.38)+s(10*y+x+s(3*x)*2)*.45+peb*.21;
   col=water[max(1,min(8,floor(depth)))];
   if(d>-16)col=d<-11?water[7]:d<-10?water[9]:d<-7?teal:d<-4?indigo:d<-2?sea:ink;
   if(wood[i-stride*6]>-4||k>-5)col=water[1];
   if(land[i-stride*7]+sway>0)col=y%12===0?teal:sea
  }
  if(k>=0){
   const a=dirs[i]?x:y,b=dirs[i]?y:x,p=(b+2)%12;
   const z=chips[((b+2)/12|0)*31+(a>>6)&16383];
   col=k<=1||p===0?ink:k<5?logs[1]:k<=7?logs[7]:p===2?logs[6]:p===10?logs[2]:logs[3+(z>>2)];
   if(p===6&&n(10)<3)col=logs[5];
   if(p===6&&k>8&&k<=10)col=ivory
  }
  grid[j]=grid[j+1]=grid[j+w]=grid[j+w+1]=cache[col]??color(col)
 }
 const clear=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&land[idx(x,y)]<-10&&wood[idx(x,y)]<-8&&pads[idx(x,y)]<-6;
 for(let i=0;i<15600;i++){
  const x=n(w),y=n(h);
  if(clear(x,y)){
   const k=pick([water[1],water[4],water[5],water[7],water[8]]);
   r(x,y,4+n(15),1,k);r(x+6,y-2,5,1,k);
   if(!n(8))fen.ripple.push([x,y,n(901)]);
   if(!n(30))fen.motes.push([x,y,n(800),n(6)])
  }else{
   const p=idx(x,y);
   if(land[p]>10&&wood[p]<-2&&soil[p]<-4){
    r(x-2,y,6,2,fern);r(x,y-3,2,4,jade);
    r(x-1,y-5,1,4,mint);r(x+2,y-2,2,2,green)
   }
  }
 }
 const posts=[];
 for(let y=16;y<h-16;y+=2)for(let x=16;x<w-16;x+=2){
  const i=idx(x,y);
  if(wood[i]<0||wood[i]>2)continue;
  const b=dirs[i]?y:x;
  if(b%48!==24)continue;
  if(wood[i-1]>=0&&wood[i-stride]>=0&&wood[i+1]>=0&&wood[i+stride]>=0)continue;
  const a=posts.at(-1);
  if(a&&abs(a[0]-x)<15&&abs(a[1]-y)<15)continue;
  const low=wood[i+stride]<0;
  if(low&&land[i]<0){
   r(x-4,y+1,9,20,ink);r(x-2,y+1,5,17,bark);
   r(x-2,y+3,2,15,oak);r(x-6,y+19,12,2,blue);r(x-9,y+22,6,1,aqua)
  }
  posts.push([x,y])
 }
 function lotus(x,y,bud){
  const k=bud?pink:ice;
  oval(x,y+1,9,3,fern);oval(x,y,7,2,green);
  for(const a of [-1,1]){
   line(x,y-1,x+6*a,y-5,rose,3);line(x,y-2,x+3*a,y-7,k,2);
   line(x-1,y-2,x+6*a,y-3,petal,2)
  }
  r(x-1,y-8,3,7,k);r(x,y-9,1,5,white);r(x-2,y-4,4,3,sun);
  halo(x,y-4,17,bud?pink:aqua)
 }
 function pad(x,y,size,bright){
  const b=round(size*.63);
  oval(x,y+2,size+2,b,ink);oval(x,y,size+1,b+1,bright?lime:teal);oval(x,y,size,b,bright?green:fern);
  oval(x-1,y+2,size-2,b-2,bright?jade:sea);
  for(let j=0;j<7;j++){
   const a=j*PI*2/7+.2;
   line(x,y,x+cos(a)*(size-3),y+sin(a)*(b-2),bright?mint:jade)
  }
  poly(deep,x,y,x+size+2,y-3,x+size+2,y+2);
  r(x-1,y-1,3,2,bright?lime:green)
 }
 for(let i=0;i<450;i++){
  const x=n(w),y=n(h);
  for(let j=0;j<7;j++){
   const u=x+n(70)-35,v=y+n(60)-30;
   if(!clear(u,v))continue;
   pad(u,v,6+n(7),false);
   if(n(9)===0)lotus(u,v,n(3))
  }
 }
 for(let y=0;y<h;y+=16)for(let x=0;x<w;x+=16){
  const i=idx(x+8,y+12);
  if(pads[i]<3||wood[i]>0||land[i]>12)continue;
  pad(x+7,y+10,12+n(3),true);
  if(pads[i]<14&&!n(7))lotus(x+6,y+8,true)
 }
 for(const [x,y] of posts){
  r(x-4,y-11,9,15,ink);r(x-2,y-10,5,11,oak);r(x-1,y-9,2,9,cedar);
  r(x-5,y-13,11,5,ink);r(x-4,y-12,9,3,reed);r(x-2,y-12,5,2,ivory);
  r(x-3,y-5,7,2,dusk)
 }
 function glint(x,y,k){
  r(x-3,y,7,1,k);r(x,y-3,1,7,k);r(x-1,y-1,3,3,white)
 }
 function lip(x,y,a,lit){
  r(x-a-5,y+2,2*a+10,2,blue);r(x-a,y+3,a*2,1,lit?ice:teal);
  r(x-3,y+5,a+3,1,lit?aqua:teal)
 }
 function shard(x,y,a,b,delta,lit){
  const u=x+delta,v=y-b,m=y-b*.67;
  poly(ink,x-a-1,y-1,u-a,m,u,v-3,u+a+2,m,x+a+1,y-1,x,y+2);
  poly(lit?blue:plum,x-a,y-2,u-a+2,m,u,v,u+a,m,x+a-1,y-1);
  poly(lit?teal:violet,x-a,y-2,u-a+2,m,u+1,m+4,x+1,y-1);
  poly(lit?aqua:lilac,u,v,u-a+2,m,u+1,m+4,u+a,m);
  line(u,v,u-a+1,m,ice);line(u+1,m+4,x+1,y-3,lit?mint:petal);
  r(u,m-2,2,4,white);fen.gems.push([u,m,n(899)])
 }
 function crystal(x,y,b){
  lip(x,y,17,false);
  shard(x-5,y-1,5,round(b*.77),-8,n(3));
  shard(x+4,y,6,b,2,n(4));
  shard(x+9,y+1,4,round(b*.52),8,1);
  shard(x-1,y+3,4,round(b*.4),-5,1);
  halo(x,y-b*.65,b+13,aqua)
 }
 function rushes(x,y,b,bud){
  for(let j=0;j<7;j++){
   const u=x-8+j*3,v=y-n(b)-6,a=j-3;
   line(u,y,u+a*2,v,ink,3);
   line(u+1,y,u+a*2+1,v,j%2?fern:jade,2);
   line(u+a+1,(y+v)>>1,u+a*2+1,v,j%2?teal:green);
   if(j===2||j===5){
    const k=bud?pink:reed;
    box(u+2*a,v-5,3,8,bud?grape:bark);r(u+2*a,v-5,2,6,k);
    r(u+2*a,v-7,1,3,ivory)
   }
  }
  lip(x,y,12,false)
 }
 function mushroom(x,y,a,b,bright=0){
  const v=y-b,cap=max(4,round(a*.55)),stem=max(2,round(a*.25));
  const pal=bright===2?[violet,blue,teal,aqua,ice]:bright?[grape,rose,pink,petal,ivory]:[plum,violet,lilac,pink,petal];
  oval(x,y,a*.72,4,ink);
  poly(ink,x-stem-4,y,x-stem,v-3,x+stem,v-3,x+stem+4,y);
  poly(violet,x-stem-2,y,x-stem+1,v,x+stem-1,v,x+stem+2,y);
  poly(petal,x-stem-1,y-2,x-stem+1,v,x+1,v,x,y-1);
  r(x-1,y-6,b>15?2:1,5,lilac);
  oval(x,v,a+2,round(cap*.8),ink);
  oval(x,v,a,round(cap*.66),pal[1]);
  oval(x,v,a-2,round(cap*.56),pal[3]);
  if(a>10)for(let i=-4;i<=4;i++)line(x+i*3*a/14,v,x+i*a/5,v+cap*.5*(1-abs(i)/7),pal[1]);
  for(let j=0;j<=cap;j++){
   const half=round(a*sqrt(1-(j/(cap+.15))**2));
   r(x-half-1,v-j-2,2*half+3,3,ink);
   r(x-half,v-j-1,2*half+1,2,pal[j>cap*.62?2:j>cap*.31?1:0]);
   r(x-half,v-j-1,2+round(a*.15),1,pal[3])
  }
  oval(x-a*.24,v-cap*.73,max(2,a*.23),max(1,round(cap*.16)),pal[3]);
  for(let j=0;j<4;j++){
   const dx=(j-1.5)*a*.43;
   oval(x+dx,v-cap*(j%2?.27:.46),max(1,round(a*.095)),a>13?2:1,pal[4])
  }
  r(x-a,v,2*a,1,pal[2]);r(x-a*.62,v+1,a*.94,1,pal[4]);
  if(bright||a>12){halo(x,v,a*2.3,bright===2?mint:pink);fen.blooms.push([x,v+3,a,bright])}
 }
 const treeColors=[
  [indigo,sea,fern,jade,green,mint],[indigo,'#303367',violet,'#8152aa',lilac,petal],
  [indigo,'#323261','#534f90','#985899','#ca669b',pink],
  [indigo,deep,blue,'#186f95',teal,aqua]
 ];
 function tuft(x,y,a,swatch){
  const b=round(a*.65);
  oval(x,y,a+2,b+2,ink);oval(x,y,a,b,swatch[1]);oval(x-1,y-2,a-1,b-1,swatch[2]);
  oval(x-3,y-4,a-4,b-3,swatch[3]);
  for(let j=0;j<a*2;j++){
   const u=x-a*.86+n(round(a*1.54)),v=y-b+n(b+2)+round(((x-u)/a)**2*b*.6);
   r(u,v,3+n(3),2,swatch[2+n(3)]);r(u-1,v-2,2,3,swatch[n(4)?3:5])
  }
 }
 function willow(x,y,a,zone){
  const k=treeColors[zone],b=a+round(a*1.6);
  oval(x,y,a,6,indigo);lip(x,y,a,true);
  for(let j=-2;j<=2;j++){
   const u=x+j*a*.34;
   line(x-1,y-a,u,y+1,ink,6);line(x-1,y-a,u,y,bark,4);
   line(x-1,y-a,u,y,oak,2)
  }
  for(const j of [-1,1,0]){
   const u=x+j*a*.72,v=y-b+abs(j)*a*.53;
   line(x-6,y-a,u-3,v,ink,11);line(x-4,y-a,u-2,v,bark,8);
   line(x-4,y-a,u-2,v,oak,2)
  }
  for(let j=-2;j<=2;j++){
   const u=x+j*a*.60,v=y-b+abs(j)*a*.44;
   for(let z=-1;z<=1;z++){
    const m=u+z*a*.38,d=round((.53+seed()*.9)*a);
    for(let i=0;i<d;i++){
     const e=m+round(2*sin(i*.28+j));
     r(e-2,v+i,6,1,ink);r(e-1,v+i,4,1,k[2]);
     r(e,v+i,1,1,k[3+(i>d-6?1:0)])
    }
    if(!n(4)){r(m-1,v+d,3,3,gold);r(m,v+d,1,3,ivory);fen.motes.push([m,v+d,n(600),0])}
   }
   tuft(u,v,round(a*.74),k)
  }
  tuft(x-a*.48,y-b-a*.1,round(a*.83),k);tuft(x+a*.6,y-b-a*.15,round(a*.71),k);
  if(zone===2&&a>26)halo(x,y-b,a*2,pink)
 }
 function firecup(x,y,part,z){
  oval(x,y,9,4,indigo);r(x-3,y-z,7,z,ink);r(x-1,y-z,3,z-1,oak);
  r(x-4,y-7,9,3,gold);const v=y-z;
  for(const j of [-1,1]){
   poly(ink,x,v+4,x+j*11,v-10,x+j*9,v+2,x,v+9);
   poly(rose,x,v+4,x+j*9,v-6,x+j*7,v+2,x,v+7);
   line(x+j*9,v-7,x+j*7,v,pink,2)
  }
  oval(x,v-3,6,9,ink);oval(x,v-3,4,7,part?plum:flame);
  r(x-4,v-13,9,3,reed);r(x-1,v-16,3,4,sun);r(x-4,v+4,9,2,gold);
  r(x-1,v-8,2,10,part?lilac:ivory);
  fen.lamps.push([x,v-3,part,0]);if(!part)halo(x,v-3,28,flame)
 }
 // A fringe of willow roots and luminous rushes. Keep all tall crowns
 // away from walkable space and any unrecovered reward.
 function vacant(x,y,a,b){
  for(let v=max(0,y-b);v<=min(h-1,y+6);v+=8)for(let u=max(0,x-a);u<=min(w-1,x+a);u+=8){
   const i=idx(u,v);
   if(land[i]>3||wood[i]>-3||pads[i]>-4)return false
  }
  return true
 }
 const foliage=[];
 for(let j=0;j<6200;j++){
  const x=n(w),y=n(h),a=12+n(19);
  if(!clear(x,y))continue;
  const zone=gates.findIndex(v=>x<px(v)),edge=y>h-130||y<130||x> w-40||x<40;
  if(j<1050&&vacant(x,y,a*1.83,a*3.1)){
   const theme=zone===3||zone===5?2:zone===1||zone===4?3:zone<1?0:1;
   foliage.push([x,y,edge?0:n(5)?1:0,a,theme])
  }else if(j<2800&&vacant(x,y,18,a*1.3)){
   foliage.push([x,y,zone===5||zone===3?3:n(3)?2:3,a,zone])
  }else if(vacant(x,y,10,22)&&n(3)===0)foliage.push([x,y,2,16,zone])
 }
 foliage.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,kind,a,z] of foliage){
  if(!kind)willow(x,y,a,z);
  else if(kind===1&&z===3)crystal(x,y,a+8);
  else if(kind===1||kind===3&&z===5)mushroom(x,y,round(a*.57),a,z===1||z===4?2:1);
  else if(kind===3)crystal(x,y,a);
  else rushes(x,y,a-5,z%2)
 }
 for(let j=0;j<6400;j++){
  const x=n(w),y=n(h),i=idx(x,y);
  if(land[i]<10||land[i]>24||wood[i]>-8||soil[i]>-4)continue;
  if(j%4===0){
   for(let d=-1;d<=1;d++)r(x+3*d,y-n(4)-1,2,2,pick([sun,pink,ice]));
   r(x,y-3,2,3,white)
  }else{
   r(x-4,y-2,10,4,fern);r(x-3,y-3,6,4,green);
   r(x-4,y-5,3,4,mint);r(x-1,y-7,2,4,green);r(x+3,y-4,2,3,lime)
  }
 }
 // Plank ties along the main promenade. Lanterns change from violet
 // to warm gold as the rescue recovers their fireflies.
 for(const [x,y] of posts){
  const tx=floor(x/16),d=round(y-py(roadY(8,tx)));
  if(abs(d)>=28&&abs(d)<=43&&x%96===24&&!gates.some(g=>abs(px(g)-x)<46)){
   const k=gates.findIndex(g=>px(g)>x);
   firecup(x,y,k<0?0:[1,2,4,5,6,7,8][k],d<0?23:14)
  }else if(abs(d)>54&&y%192===24&&wood[idx(x-6,y-10)]<0&&n(3)===0)firecup(x,y,0,22)
 }
 function basin(x,y,a,b){
  for(const [i,k] of [sea,fern,green,lime,fern,ink,blue,teal].entries()){
   oval(x,y,a+7-i,b+7-i,k)
  }
  oval(x,y-2,a-2,b-4,blue);
  for(let j=0;j<36;j++){
   const u=x+n(2*a)-a;
   const v=round(sqrt(max(.01,1-((u-x)/a)**2))*(b-4));
   r(u-1,y+n(2*v)-v,2+n(4),1,pick([teal,aqua,sea,deep]))
  }
  for(const k of [-1,1]){
   const u=x+k*(a-3);
   pad(u,y+2,11,true);lotus(u,y+1,k===1);
   rushes(u-6*k,y-b*.7,20,k===-1)
  }
 }
 function framed(x,y,a,b,t=oak){
  box(x,y,a,b,t);
  r(x,y,a,2,reed);r(x+1,y+2,2,b-3,cedar);
  r(x+3,y+b-3,a-3,3,bark);r(x+a-2,y+3,2,b-3,rust)
 }
 function stud(x,y){
  r(x-2,y-2,5,5,ink);r(x-1,y-1,3,3,gold);r(x-1,y-1,2,1,white)
 }
 function stage(x,y,a){
  oval(x,y+1,a+6,7,indigo);
  for(let j=-1;j<=1;j++)framed(x-a-j*3,y-8+j*4,a*2+j*6,5);
  for(const k of [-1,1]){
   const u=x+k*(a-4);stud(u,y-6);r(u-3,y+1,7,2,bark)
  }
 }
 function dome(x,y,a,b,part){
  for(const [j,k] of [ink,reed,rust,oak,plum,ink,blue,indigo].entries())oval(x,y,a-j,b-j,k);
  line(x-a+5,y-4,x-a+8,y-b*.46,ice,2);
  const count=part===1?1:2;
  for(let j=-count;j<=count;j++){
   const u=y+j*round((b-7)/(count+.2));
   oval(x,u,4,4,violet);oval(x,u,2,2,ink);
   fen.lamps.push([x,u,part,1])
  }
  for(let k=-1;k<=1;k+=2){
   const u=x+k*a;
   stud(u,y);line(u,y,u+5*k,y-7,ink,2);
   line(u+5*k,y-7,u+5*k,y+7,ink,2);line(u+5*k,y+7,u,y,reed);
   r(u,y+2,2,14,reed);r(u-1,y+14,4,5,rose);r(u,y+15,2,3,pink)
  }
  const v=y-b+4;
  poly(ink,x-a-6,v+3,x-5,v-9,x+5,v-9,x+a+6,v+3,x+a+5,v+6,x-a-5,v+6);
  poly(cedar,x-a-3,v+1,x-3,v-8,x+3,v-8,x+a+3,v+2);
  poly(reed,x-a+3,v,x-3,v-8,x-5,v);
  r(x-a-3,v+2,2*a+7,2,gold);
  oval(x,v-10,5,5,ink);oval(x,v-10,3,3,gold);oval(x,v-10,1,1,bark)
 }
 function pavilion(x,y,span,hot){
  const col=hot?[grape,rose,pink]:[indigo,blue,teal];
  for(let i=-1;i<=1;i++){
   const a=span-i*6,v=y+i*5;
   poly(ink,x-a-2,v+2,x-a*.68,v-10,x+a*.68,v-10,x+a+2,v+2,x+a+1,v+7,x-a,v+7);
   poly(col[0],x-a,v+3,x-a*.64,v-8,x+a*.64,v-8,x+a,v+3);
   for(let j=-4;j<=4;j++)line(x+j*a/5,v+2,x+j*a*.64/5,v-8,col[1],3);
   r(x-a,v+3,2*a+1,2,col[2]);
   for(const k of [-1,1])r(x+k*a-1,v-1,3,5,gold)
  }
  framed(x-span*.51,y-16,span,5)
 }
 function skiff(x,y,tea){
  const a=tea?54:33;
  oval(x,y+2,a,6,ink);
  for(let i=0;i<7;i++)r(x-a+n(a),y+3+i,5+n(a),1,i%3?blue:teal);
  poly(ink,x-a-2,y-21,x-a+13,y-14,x+a-14,y-14,x+a+3,y-22,x+a-3,y-8,x+a-15,y,x-a+11,y);
  poly(oak,x-a+2,y-17,x-a+13,y-12,x+a-14,y-12,x+a,y-19,x+a-5,y-9,x+a-16,y-3,x-a+12,y-3);
  line(x-a+9,y-10,x+a-10,y-10,reed,2);r(x-a+14,y-6,a*2-32,2,bark);
  for(let i=-2;i<=2;i++)stud(x+i*(a/3),y-8);
  if(tea){
   for(const k of [-1,1])framed(x+k*20-9,y-46,5,32);
   pavilion(x-8,y-40,30,true);
   box(x-17,y-24,20,9,reed);oval(x-7,y-27,6,4,bark);r(x-9,y-31,5,4,ink);
   r(x-9,y-28,4,2,pink);line(x-10,y-27,x-16,y-31,rust,2);
   fen.machines.push(['steam',x-9,y-31]);
   firecup(x+33,y-7,0,19);
   halo(x+29,y-30,46,gold)
  }else{
   box(x-8,y-17,18,5,rust);firecup(x-17,y-9,0,11);
   line(x-4,y-20,x+18,y-3,ink,4);line(x-4,y-20,x+18,y-3,reed,2);
   line(x+15,y-5,x+23,y+2,oak,4)
  }
 }
 // Dusk post. Three sockets in an unlit lantern.
 {
  const x=px(11),y=py(20);
  stage(x,y,28);framed(x-5,y-43,11,32,violet);
  for(const k of [-1,1]){
   line(x-2,y-12,x+k*21,y-24,ink,5);line(x-1,y-14,x+k*21,y-25,reed,2);
   mushroom(x+k*32,y-7,9,11,k===1?1:2)
  }
  dome(x,y-43,17,22,1)
 }
 // A reed rising through the cracked glass. Nearby reeds light in answer.
 {
  const x=px(29),y=py(66);
  basin(x,y-26,37,19);crystal(x-20,y-22,25);crystal(x+21,y-24,37);
  shard(x,y-13,11,63,2,1);
  for(const k of [-1,1])shard(x+7*k,y-9,5,32,8*k,1);
  line(x-7,y-41,x+1,y-37,indigo,2);line(x+1,y-37,x,y-31,indigo,2);
  line(x,y-31,x+8,y-29,indigo,2);
  for(const k of [-1,0,1])fen.lamps.push([x+k*19,y-42+abs(k)*6,2,1])
 }
 {
  const x=px(50),y=py(21);
  basin(x,y-17,47,12);
  for(let i=-2;i<=2;i++)pad(x+i*17,y-17+2*(i%2),10,true);
  lotus(x-28,y-9,true);fen.machines.push(['frog',x,y-19])
 }
 {
  const x=px(53),y=py(80);
  basin(x,y-15,49,10);
  for(let j=-4;j<=4;j++)framed(x+j*8-3,y-55,7,47,j%2?blue:violet);
  for(const k of [-1,1]){
   const u=x+k*42;
   framed(u-6,y-68,12,60);
   for(let j=0;j<5;j++)stud(u,y-16-10*j)
  }
  framed(x-51,y-66,103,11);
  for(let i=0;i<4;i++){r(x-35,y-53+9*i,70,3,indigo);r(x-35,y-52+9*i,70,1,lilac)}
  oval(x,y-47,17,17,ink);oval(x,y-47,15,15,rust);oval(x,y-47,13,13,reed);
  oval(x,y-47,11,11,indigo);fen.machines.push(['sluice',x,y-47]);
  for(const k of [-1,1])fen.lamps.push([x+k*34,y-61,4,1])
 }
 // Glow garden. Three glass jars suspended over the reed nursery.
 {
  const x=px(72),y=py(76);
  stage(x,y,41);
  for(const k of [-1,1]){
   framed(x+k*36-3,y-65,7,53);rushes(x+k*45,y-6,19,true)
  }
  pavilion(x,y-65,46,false);
  for(let i=-1;i<=1;i++){
   const u=x+22*i,v=y-45+abs(i)*5;
   line(u,y-52,u,v,gold,2);
   box(u-8,v,17,23,ice);box(u-5,v-5,11,6,mint);
   r(u-7,v+1,15,20,blue);r(u-7,v+14,15,7,teal);r(u-6,v+2,2,6,white);
   r(u+4,v+9,1,7,ice);r(u-7,v-6,15,3,cedar);
   fen.machines.push(['jar',u,v,i]);halo(u,v+12,21,lime)
  }
 }
 {
  const x=px(91),y=py(22);
  basin(x,y-19,47,15);
  for(const k of [-1,1]){
   crystal(x+k*29,y-20,37);shard(x+k*21,y-12,5,19,3*k,0)
  }
  const v=y-46;
  for(const [j,k] of [ink,oak,gold,cedar,bark,ink,ice,teal,blue].entries())oval(x,v,25-j,30-j,k);
  poly(teal,x-14,v+5,x+8,v-19,x+13,v-12,x-10,v+10);
  line(x-9,v+12,x+14,v-9,ice,2);line(x-14,v+1,x+1,v-16,aqua,2);
  glint(x-9,v-11,white);r(x-1,v-33,3,6,gold);
  for(let j=0;j<8;j++){
   const a=j*PI/4;stud(x+22*cos(a),v+27*sin(a))
  }
  fen.machines.push(['lens',x,v])
 }
 {
  const x=px(113),y=py(70);
  basin(x,y-13,55,10);
  for(const k of [-1,1]){
   const u=x+k*25,b=k===1?65:43,v=y-b;
   mushroom(u,y-12,25,b-12,k===1?2:1);
   for(const j of [-1,1]){
    const a=u+13*j;
    line(a,v+7,a,v+17,ink,3);line(a+1,v+8,a+1,v+15,reed);
    oval(a+1,v+18,4,5,oak);r(a-3,v+18,8,2,sun);
    fen.lamps.push([a+1,v+18,7,1])
   }
  }
  lotus(x-1,y-8,1)
 }
 {
  const x=px(136),y=py(20);
  stage(x,y,43);
  for(const side of [-1,1]){
   const u=x+side*32;
   framed(u-4,y-61,9,49,blue);
   for(let j=0;j<3;j++){
    const a=u+side*(j-1)*9;
    line(a-1,y-14,a+side*7,y-37,ink,4);line(a,y-15,a+side*7,y-37,lilac,2)
   }
   firecup(u,y-46,8,15)
  }
  for(let j=0;j<3;j++)framed(x-24+5*j,y-14-7*j,49-10*j,6,violet);
  framed(x-9,y-46,19,21);
  dome(x,y-63,23,32,8);
  fen.machines.push(['beacon',x,y-63])
 }
 {
  const x=px(31),y=py(82);
  basin(x,y-16,58,11);skiff(x,y-6,true)
 }
 {
  const x=px(152),y=py(27);
  stage(x,y,36);
  for(const k of [-1,1]){
   framed(x+k*29-4,y-67,9,55);line(x+k*29,y-21,x+10*k,y-48,ink,6);
   line(x+k*29,y-22,x+10*k,y-49,cedar,3)
  }
  framed(x-36,y-52,73,8);pavilion(x,y-66,43,true);
  for(const k of [-1,1]){r(x+k*17,y-61,1,12,reed);firecup(x+k*17,y-17,0,12)}
  line(x-4,y-19,x+4,y-42,ink,4);line(x+4,y-19,x-4,y-42,ink,4);
  line(x-12,y-29,x+11,y-36,ink,9);line(x-11,y-28,x+11,y-35,teal,6);
  line(x-11,y-28,x+11,y-35,mint,2);line(x+9,y-37,x+11,y-30,gold,4)
 }
 for(const [tx,ty,k] of [[4,52,-1],[155,52,1],[7,34,0]]){
  const x=px(tx),y=py(ty);
  framed(x-3,y-29,7,28);
  framed(x-17,y-34,34,21);r(x-15,y-31,30,14,ivory);
  if(k){
   r(x-10,y-26,21,4,sea);
   for(let i=0;i<6;i++)r(x+(9-i)*k-1,y-24-i,3,i*2+1,sea);
   firecup(x+k*24,y-4,0,23)
  }else{
   for(let j=0;j<3;j++)r(x-11,y-29+4*j,13-j*2,2,oak);
   oval(x+9,y-22,4,4,rose);r(x+8,y-24,2,3,pink)
  }
 }
 // Moor small boats beside the landing stages.
 const boats=[[px(4),py(57)]];
 for(let j=0;j<10000&&boats.length<14;j++){
  const x=62+n(w-124),y=72+n(h-144);
  if(wood[idx(x+52,y)]<8&&wood[idx(x-52,y)]<8&&wood[idx(x,y+36)]<8)continue;
  if(boats.some(([a,b])=>abs(x-a)+abs(y-b)<208))continue;
  if(vacant(x,y,37,44))boats.push([x,y])
 }
 for(const [x,y] of boats)skiff(x,y,false)
 c.putImageData(page,0,0);
 for(const [x,y,a,k] of glow){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+"62");g.addColorStop(.5,k+"24");g.addColorStop(1,k+"00");
  c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return {i:8,W,H,cv,blocked,post,land,soil,wood,pads,dirs,stride,gates,idx,foliage,boats,posts,roadY:x=>roadY(8,x),decor:[],surf:[],glints:[],vents:[],falls:[],fen}
}
function paintLanternMarsh(c,t){
 const q=world.fen,r=pencil(c),{round,sin,cos,PI}=Math;
 const left=cameraX-65,right=cameraX+surface.width+65,top=cameraY-80,bottom=cameraY+surface.height+100;
 const visible=(x,y)=>x>left&&x<right&&y>top&&y<bottom;
 const step=progress.roads.marsh?.step||0;
 if(reduced)t=0;
 function star(x,y,k){
  r(x-3,y,7,1,k);r(x,y-4,1,9,k);r(x-1,y-1,3,3,'#ffffed')
 }
 function fly(x,y,p){
  const k=sin(t/386+p);
  if(k<-.62)return;
  if(k>.35){
   r(x-4,y-3,10,8,'#b9ff6b22');r(x-2,y-2,6,6,'#ffe85844');
   if(sin(t/44+p)>0)r(x-2,y,6,1,'#ffffae77')
  }
  r(x,y,2,2,k>0?'#fffca5':'#d3ff7e99')
 }
 for(const [x,y,p] of q.ripple)if(visible(x,y)){
  const a=sin(t/520+p);
  if(a>0){
   const u=x+4*cos(t/520+p);
   r(u,y,round(2+6*a),1,'#71e6fb99');r(u-3,y+3,3,1,'#abfffd55')
  }
 }
 for(const [x,y,p] of q.gems)if(visible(x,y)&&sin(t/568+p)>.976)star(x,y,'#bbffff')
 for(const [x,y,a,k] of q.blooms)if(visible(x,y)&&sin(t/729+x)>.26){
  r(x-a+2,y,2*a-3,2,k===2?'#beffdb80':'#ffcaeb80');
  r(x-2,y-1,5,5,'#fffbbd44')
 }
 for(const [x,y,part,socket] of q.lamps)if(visible(x,y)&&step>=part){
  const h=round(sin(t/156+x));
  r(x-6,y-6,13,13,'#ff95493d');r(x-10,y-2,21,5,'#ffac3929');
  if(!socket)r(x-3,y-5+h,7,10-h,'#ff882d');
  r(x-2,y-2,5,5,'#ffdb45');r(x-1,y-2+h,3,4-h,'#fffac0');
  if(part&&sin(t/640+y)>.75)star(x+3,y-2,'#fff1af')
 }
 for(const [kind,x,y,id] of q.machines)if(visible(x,y)){
  if(kind==='frog'){
   const beat=t/1260,f=Math.min(1,(beat%1)*3),i=Math.floor(beat)%8;
   const u=x+17*(2-Math.abs(i+f-4)),v=y-5-12*sin(f*PI);
   r(u-7,v-3,15,6,'#111636');r(u-6,v-2,13,5,'#36b577');r(u-3,v+1,7,2,'#caff6b');
   for(const k of [-1,1]){
    const a=u+k*4;
    r(a-3,v-7,7,6,'#111636');r(a-2,v-6,5,6,'#86ee60');
    if(beat%3<2.8)r(a-1,v-5,3,3,'#ffffed');
    r(a,v-4,2,2,'#111636');r(u+k*7-1,v+2,3,2,'#86ee60')
   }
  }else if(kind==='sluice'){
   for(let j=0;j<6;j++){
    const a=(step>=4?t/1420:0)+j*PI/3;
    for(let k=2;k<10;k++)r(x+cos(a)*k-1,y+sin(a)*k-1,3,3,'#de825a')
   }
   r(x-2,y-2,5,5,'#ffbc72');
   if(step>=4)for(let j=0;j<15;j++){
    const f=(t/750+j*.276)%1;
    r(x+j*3-22,y+22+16*f,2,4,'#affff5bf')
   }
  }else if(kind==='jar'){
   const free=step>=5;
   for(let j=0;j<5;j++){
    const p=id*5+j*7;
    fly(x+(free?19:4)*sin(t/561+p),y+(free?-21:12)+(free?16:6)*cos(t/405+p),p)
   }
  }else if(kind==='lens'&&step>=6){
   const a=t/1300;
   for(let j=-13;j<14;j++)r(x+j,y-1+8*sin(a)-j*.6,1,3,'#98fffda0');
   star(x+9*cos(a),y+8*sin(a)-5.4*cos(a),'#faffff')
  }else if(kind==='beacon'&&step>=8){
   for(let j=0;j<18;j++){
    const f=(t/2160+j*.276)%1;
    fly(x+sin(j*7+f)*f*49,y-45*f+cos(j)*9,j)
   }
  }else if(kind==='steam'){
   for(let j=0;j<6;j++){
    const f=(t/1800+j/6)%1,u=x+4*sin(7*f),v=y-19*f;
    r(u-2,v,4+round(f*4),3,f>.6?'#e4ffff44':'#fffde088')
   }
  }
 }
 for(const [x,y,p,a] of q.motes)if(visible(x,y)){
  fly(x+(6+a)*cos(t/877+p),y+(3+a)*sin(t/534+p),p)
 }
}
