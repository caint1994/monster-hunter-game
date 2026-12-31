'use strict';
// Preserve all existing stops and save coordinates. The new walks join the
// three old waterfronts at the edge of their decks, beyond the train and skiff.
function expandGlassfen(base,id){
 const village=id==='fen',hall=id==='sanctum',clear=base.linked;
 const [W,H]=village?[101,78]:hall?[64,54]:[84,68];
 const w=W*16,h=H*16,cv=tileCanvas(w,h),ctx=cv.getContext('2d');
 const {min,max,abs,floor,round,sin,cos,sqrt,PI}=Math,random=prng(91521+W);
 const roll=n=>floor(random()*n),pick=a=>a[roll(a.length)];
 const blocked=new Set(base.blocked),ground=new Map(),lights=[],fixtures=[];
 const gardens={stars:[],flies:[],pours:[],windows:[],sites:[],ripples:[]};
 const ink='#111331',shade='#1a1b3e',night='#14284e',indigo='#313160',dusk='#564076',
  purple='#7754a8',lilac='#c997fb',mist='#ffdaff',snow='#fffef0',
  bay='#12425a',deep='#135d71',pond='#148195',sea='#2cc4c1',ice='#78f9db',milk='#dffff1',
  pine='#17364b',spruce='#1b5458',moss='#166e62',jade='#21916c',grass='#50b776',lime='#9fe372',bud='#dcffa0',
  plum='#64254d',rose='#ba4274',pink='#fa7595',petal='#ffb8b2',
  bark='#482241',wood='#773848',rust='#a55444',clay='#c56a46',sand='#e8944b',gold='#ffbf59',sun='#ffeb93',
  stone='#324565',grey='#59748a',slate='#61769e',steel='#8dafbc',silver='#c8e2e8';
 const bronzes=[ink,bark,rust,clay,gold,sun],frogs=[ink,pine,spruce,jade,lime,bud],
  blues=[ink,night,deep,pond,sea,ice],pinks=[ink,plum,rose,pink,petal,sun],violets=[ink,indigo,dusk,purple,lilac,mist];
 ctx.drawImage(base.cv,0,0);
 const page=ctx.getImageData(0,0,w,h),pixels=new Uint32Array(page.data.buffer),palette=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function colour(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>16;rgba[1]=v>>8;rgba[2]=v;rgba[3]=255;
  return palette[k]=word[0]
 }
 function r(x,y,a,b,k){
  const u=max(0,round(x)),v=min(w,round(x+a)),bottom=min(h,round(y+b));
  if(v<=u)return;
  const key=palette[k]??colour(k);
  for(let j=max(0,round(y));j<bottom;j++)pixels.fill(key,j*w+u,j*w+v)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.24))**2));r(x-d,y+j,d*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const n=max(1,abs(x-u),abs(y-v));
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,d,d,k)
 }
 function diamond(x,y,a,b,p){
  for(let j=-b;j<=b;j++){
   const d=round((1-abs(j)/b)*a);
   r(x-d-1,y+j,2*d+3,1,ink);r(x-d,y+j,2*d+1,1,p[j>0?2:4]);r(x-d,y+j,d,1,p[j>0?3:5])
  }
 }
 function glow(x,y,a,k){lights.push([x,y,a,k])}
 function fireflies(x,y,count=8){
  for(let j=0;j<count;j++)gardens.flies.push([x-42+roll(85),y-33+roll(61),random()*7])
 }
 const mote=(x,y)=>gardens.stars.push([x,y,random()*7]);
 // The walkable grid also drives the deck edges. A change to a turning or
 // island changes both its hit area and the cut of its shoreline.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x>=base.W||y>=base.H)blocked.add(x+','+y);
 const put=(x,y,m)=>{
  if(x<base.W&&y<base.H&&!base.blocked.has(x+','+y))return;
  ground.set(x+y*W,m);blocked.delete(x+','+y)
 };
 function walk(m,...path){
  for(let j=2;j<path.length;j+=2){
   const x=path[j-2],y=path[j-1],dx=path[j]-x,dy=path[j+1]-y,n=max(abs(dx),abs(dy));
   for(let s=0;s<=n;s++)for(let u=-1;u<=1;u++)for(let v=-1;v<=1;v++)
    put(x+round(dx*s/n)+u,y+round(dy*s/n)+v,m)
  }
 }
 function deck(m,x,y,a=4,b=3){
  for(let j=-b;j<=b;j++)for(let i=-a;i<=a;i++)if(abs(i)+abs(j)<=a+b-2)put(i+x,j+y,m)
 }
 function layout(){
  if(village){
   walk('wood',43,22,55,22,55,41,38,41,38,30);
   walk('wood',9,30,9,55,19,55,30,55,38,55,38,41);
   walk('wood',55,22,55,15,69,15,69,13,86,13,94,14,94,24,86,24,86,34,74,34,69,29,69,15);
   walk('wood',55,26,69,26);
   walk('leaf',74,34,74,40,69,45,55,45,55,41);
   walk('leaf',86,34,93,40,93,53,85,56,68,56,68,45,77,45,83,45,83,56,83,69,86,69);
   walk('wood',83,69,62,69,56,64,51,64,51,55,38,55);
   walk('leaf',68,52,61,52,57,55,51,55);
   walk('wood',51,64,45,70,30,70,30,55,28,48,28,45,38,45);
   walk('wood',19,55,17,60,17,64,30,64);
   walk('leaf',21,64,14,68,8,68,6,65,6,56,9,55);
   for(const p of [[9,42],[19,55],[21,64,6],[28,48],[8,68],[38,44],[41,70],[51,64],[55,26],[53,41],[62,15],[69,13],[86,28],[94,14]])deck('deck',...p);
   for(const p of [[74,34],[77,45,6,4],[93,49],[83,56],[86,69],[68,52]])deck('garden',...p)
  }else if(!hall){
   walk('rock',35,21,47,21,47,12,56,12,68,12,76,13,76,22,73,25,73,39,59,39,59,47,52,51);
   walk('rock',58,35,55,35,55,41,63,41,63,39);
   walk('rock',26,52,22,52,22,58);
   walk('rock',7,25,7,40,7,52,12,58,26,58,26,48,20,48,20,33,32,33,32,25);
   walk('rock',32,33,43,35,47,31,47,21);
   walk('wood',7,40,20,40,34,41,34,33);
   walk('wood',47,21,56,21,56,27,64,27,73,27);
   walk('wood',43,35,59,35,59,41);
   walk('rock',34,41,34,51,52,51,52,61,43,61,34,61,26,58);
   walk('rock',59,41,59,47,63,54,73,54,73,39);
   walk('wood',34,51,26,51);
   if(clear){walk('steps',20,49,12,49,12,58);walk('steps',64,27,64,39);walk('steps',43,35,43,51)}
   for(const p of [[47,19],[73,30],[52,51],[20,49],[56,11],[76,13],[64,27],[73,54],[43,61],[34,41],[12,58],[6,40],[68,12],[59,41,6,4],[26,58],[43,35]])deck('stone',...p)
  }else{
   walk('glass',16,13,24,13,30,18,40,18,40,10,49,11,57,14,57,24,53,28,53,31);
   walk('glass',7,17,7,33,13,40,22,40,22,30,33,30,33,18);
   walk('glass',22,40,25,47,34,47,34,40,45,40,45,30,53,30,57,34,57,45,55,47,45,47,45,40);
   walk('glass',45,30,45,21,40,18);
   walk('glass',33,30,29,30,29,40,22,40);
   walk('glass',33,25,36,25,36,30,33,30);
   walk('glass',22,30,16,26,7,26);
   for(const p of [[32,18],[53,31],[22,40],[40,10],[57,14],[45,37],[55,47],[25,47],[6,33],[49,11],[34,40,5,3],[33,30]])deck('vault',...p)
  }
 }
 layout();
 function reserve(x,y,a,b){
  fixtures.push([x,y,a,b]);
  for(let i=x-a;i<=x+a;i++)for(let j=y-b;j<y;j++){
   ground.delete(i+j*W);blocked.add(i+','+j)
  }
 }
 if(village){
  reserve(62,15,3,5);reserve(77,45,3,4);reserve(21,64,2,4);reserve(53,41,1,4)
 }else if(!hall){
  reserve(68,12,2,4);reserve(59,41,3,5);reserve(26,58,3,4);reserve(43,35,1,4)
 }else{
  reserve(49,11,2,4);reserve(34,40,3,4);reserve(33,30,1,4)
 }
 function far(x,y,dx,dy){
  const l=floor((x-dx)/16),u=floor((x+dx)/16),a=floor((y-dy)/16),b=floor((y+6)/16);
  for(let j=a;j<=b;j++)for(let i=l;i<=u;i++)if(!blocked.has(i+','+j))return false;
  return true
 }
 function flower(x,y,a,p=pinks){
  for(const s of [-1,1])for(let j=0;j<a;j++){
   const u=round(a*.45*sin(j*PI/a)),v=round((a-j)*.78);
   r(x+s*v-u,y+j-a,2*u+1,1,p[j<a*.32?4:j>a*.78?2:3])
  }
  for(let j=0;j<a;j++){
   const u=round(a*.34*sin(j*PI/a));
   r(x-u,y+j-a-2,u*2+1,1,p[j<a*.3?5:4])
  }
  oval(x,y-1,a,2,p[2]);oval(x,y-2,round(a*.45),2,gold);r(x-2,y-4,4,1,sun)
 }
 function lily(x,y,a,b,bloom){
  for(const [d,k] of [[-2,night],[-1,pine],[0,jade],[1,grass],[2,moss]])
   oval(x,y+(d<0?2:0),a-d,b-d,k);
  for(let j=0;j<9;j++){
   const t=j*.71;line(x,y,x+(a-2)*cos(t),y+(b-2)*sin(t),j===4?lime:jade)
  }
  line(x-a*.65,y-b*.65,x-a*.17,y-b*.88,lime);
  if(bloom)flower(x-1,y,max(3,round(b*.78)),pick([pinks,violets]))
 }
 function crystal(x,y,a,len,drift,p){
  const tip=x+drift;
  for(let i=0;i<len;i++){
   const t=i/len,u=round(tip-drift*t),v=y-len+i,d=round(a*min(1,t*3.9)*(1-.42*t));
   r(u-d-1,v,d*2+3,1,ink);r(u-d,v,d*2+1,1,p[t<.24?4:2]);
   r(u-d,v,d,1,p[t<.24?5:3]);r(u-d+1,v,1,1,p[4]);
   if(t<.71)r(u-1,v,1,1,p[4]);
   if(t>.32&&t<.48)r(u-d+1,v,min(d*2-1,round((t-.32)*a*9)),1,p[4])
  }
  mote(tip,y-len+2);
  if(a>5)glow(tip,y-len+9,len*.51,p===violets?'#c771ff39':'#40fff93c')
 }
 function reef(x,y,hue){
  oval(x,y+3,28,8,night);oval(x,y+2,24,7,spruce);
  for(let i=-2;i<=2;i++)crystal(x+i*7,y,4+roll(7),24+roll(37)-abs(i)*3,i*9,i%2?blues:hue);
  for(let j=0;j<11;j++)oval(x-20+roll(41),y+roll(6),3+roll(5),3,pick([stone,deep,jade]))
 }
 function mushroom(x,y,a,b,p){
  oval(x,y+1,a,4,night);
  for(let i=0;i<b;i++){
   const u=round(x+sin(PI*i/b)*a*.16),d=round(a*(.13+.3*(i/b)**2)),v=y+i-b;
   r(u-d-1,v,d*2+3,1,ink);r(u-d,v,d*2+1,1,p[2]);r(u-d,v,d+1,1,p[4]);r(u-1,v,1,1,p[5])
  }
  const n=round(a*.53),t=y-b;
  oval(x,t,a+2,n+2,ink);oval(x,t,a,n,p[2]);oval(x,t-1,a-1,n-1,p[3]);
  oval(x,t+round(n*.43),a,n>>1,p[4]);
  for(let i=-a+2;i<a-2;i+=4)line(x+i,t+n*.76,x+i*.4,t+n*.37,p[2]);
  for(let i=-a+3;i<a-2;i+=5){
   const u=t-round(n*.27)+roll(5);
   oval(x+i,u,2,1,p[5]);r(x+i-1,u-2,2,2,p[4])
  }
  oval(x,t+n*.24,a,2,p[5]);glow(x,t,a*2,p===violets?'#c671ff67':'#63f9ff79')
 }
 function spills(x,y,a,b){
  for(let i=-a;i<=a;i++){
   r(x+i,y,1,b,abs(i)>a-2?deep:i%3?pond:sea);
   r(x+i,y,1,3,ice);r(x+i,y+roll(b),1,1+roll(5),ice)
  }
  for(let j=0;j<21;j++){
   const u=x+roll(a*3)-a*1.5,v=y+b-3+roll(9);
   oval(u,v,roll(4)+3,2,sea);r(u-2,v-2,5,1,ice)
  }
  glow(x,y+b,34,'#69eeff99');gardens.pours.push([x,y,a,b])
 }
 function post(x,y,a,b,p){
  r(x-a-1,y-b,a*2+3,b+3,ink);
  for(let i=-a;i<=a;i++)r(x+i,y-b,1,b,i===-a+1?p[4]:i>=a-1?p[1]:i%5?p[2]:p[3]);
  for(const j of [0,b-4]){
   r(x-a-2,y-b+j,a*2+5,6,ink);r(x-a-1,y-b+j+1,a*2+3,4,p[3]);r(x-a-1,y-b+j+1,a*2,1,p[4])
  }
 }
 function tassel(x,y){
  let u=x;
  for(let j=0,b=24+roll(45);j<b;j++){
   u=x+sin(j/9)*3;r(u,y+j,2,1,pine);if(j%5===0){
    const d=j%2?1:-1;
    oval(u+d*3,y+j,4,3,moss);line(u,y+j-1,u+5*d,y+j+1,j>b*.78?lime:jade)
   }
  }
 }
 function arch(x,y,a,b,spill=false){
  for(let s of [-1,1]){
   for(let j=0;j<=a;j++){
    const t=j/(a+1),v=y-b+round(t*t*a*.44);
    r(x+s*j-1,v,3,16,ink);r(x+s*j-1,v+2,3,12,spruce);
    r(x+s*j,v+3,1,7,j%7?grey:stone);r(x+s*j,v+2,1,1,steel);r(x+s*j,v+12,1,1,gold)
   }
   const u=x+s*a;
   oval(u,y+3,16,5,night);post(u,y,10,b-round(a*.43),blues);
   crystal(u,y-b+a*.43,8,24,0,violets);
   tassel(u+s*5,y-b+a*.6)
  }
  diamond(x,y-b+8,9,12,bronzes);
  if(spill)spills(x,y-b+19,a*.37,b-19)
 }
 // Old water and new water share the same horizon. The outer chambers
 // have a deeper blue cast and a high band of jagged, hanging crystal.
 function water(){
  const edge=base.W*16,shore=base.H*16;
  const colors=village?[night,bay,deep,pond]:hall?[shade,'#162048','#1a3258','#2b4577']:
   clear?['#142148',night,bay,deep]:['#181637','#222043','#363060','#47376b'];
  for(let y=0;y<h;y++){
   const off=sin(y/23)*27,edgeX=y<shore?edge:0;
   for(let x=edgeX;x<w;x+=4){
    const p=sin((x+off)*.023)+cos(x*.014+y*.06)+sin(y*.052+cos(x*.019));
    r(x,y,4,1,colors[p<-1.66?0:p<-.34?1:p<1.6?2:3])
   }
  }
  for(let j=0;j<w*h/115;j++){
   const x=roll(w),y=roll(h);
   if(x<edge&&y<shore)continue;
   r(x,y,1+roll(10),1,roll(8)?pick(colors):village?sea:clear?pond:purple);
   if(!roll(35))gardens.ripples.push([x,y,random()*7])
  }
  if(village){
   for(let j=0;j<14;j++)r(edge,j*10,w-edge,10,['#10204d','#10204d','#132755','#14315b','#0e4462','#12586d','#116775','#258688','#39a8a2','#6ed5bd','#99e5b3','#cdf6cd','#5ac9bb','#207981'][j]);
   for(let x=edge;x<w;x+=36+roll(51)){
    for(let j=0;j<134;j++){
     const u=x+sin(j/37)*12,b=8+round(j*j*.001);
     r(u-b,j,b*2,1,night);r(u-b,j,b,1,bay);r(u-b+4,j,3,1,deep)
    }
    for(let i=-32;i<=32;i+=8)tassel(x+i,roll(22))
   }
   for(let x=edge;x<w+10;x+=9){
    const y=124+sin(x/35)*10;
    oval(x,y,18,17,pine);oval(x,y-6,14,12,moss);
    if(!roll(3))mushroom(x,y,7+roll(9),15+roll(37),pick([blues,violets]))
   }
   for(let x=edge;x<w;x+=13+roll(12)){
    const y=roll(16);
    oval(x,y,30,23,pine);oval(x,y-5,29,16,moss);oval(x-8,y-11,18,12,jade)
   }
  }else{
   r(edge,0,w-edge,94,shade);
   for(let x=edge+8;x<w;x+=16){
    post(x,82+roll(10),8,95,blues);
    for(let j=0;j<2;j++)crystal(x-7+roll(14),70+roll(23),4+roll(4),24+roll(41),roll(24)-12,pick([blues,violets]));
    if(!roll(3))tassel(x,6);
    if(!roll(4))spills(x,72,6,39)
   }
  }
  // Vary the shore around each inherited canvas to soften its boundary.
  for(let j=0;j<(hall?255:500);j++){
   let x=roll(w),y=126+roll(h-126);
   if(j<26)x=edge-5+roll(12);
   else if(j<58){x=roll(edge);y=shore-7+roll(18)}
   else if(x<edge&&y<shore)continue;
   if(!far(x,y,17,13))continue;
   const a=7+roll(11);
   if(hall)crystal(x,y,3+roll(4),9+roll(14),roll(10)-5,pick([blues,violets]));
   else lily(x,y,a,round(a*.55),!roll(4))
  }
  for(let j=0;j<(hall?142:229);j++){
   let x=34+roll(w-68),y=149+roll(h-161);
   if(j<13)x=edge;
   else if(j<31){x=32+roll(edge-64);y=shore+8}
   else if(x<edge&&y<shore)continue;
   if(!far(x,y,33,64))continue;
   if(hall||!roll(3))reef(x,y,pick([blues,violets,pinks]));
   else mushroom(x,y,14+roll(16),21+roll(25),pick([violets,blues,pinks]))
  }
 }
 water();
 function lamp(x,y,p){
  oval(x,y,7,3,ink);post(x,y,2,14,bronzes);
  r(x-6,y-24,13,14,ink);r(x-5,y-23,11,11,p[3]);r(x-3,y-22,7,9,p[4]);r(x-1,y-21,3,7,p[5]);
  for(let i=0;i<8;i++){
   r(x-i-1,y-31+i,i*2+3,1,ink);r(x-i,y-31+i,i*2+1,1,i===7?p[4]:p[2]);r(x-i,y-31+i,i,1,p[3])
  }
  diamond(x,y-31,2,3,bronzes);
  glow(x,y-18,27,p===bronzes?'#ffc253b3':p===violets?'#c896ffc9':'#74ffefad');
  mote(x,y-18)
 }
 function floors(){
  const has=(x,y)=>!blocked.has(x+','+y);
  // The lower lip of each walkway sits in the water behind the floor.
  for(const i of ground.keys()){
   const a=i%W,b=floor(i/W),x=a*16,y=b*16;
   if(!has(a,b+1)){
    r(x-1,y+16,18,7,ink);r(x,y+16,15,5,village?bark:stone);
    r(x+2,y+16,3,7,village?rust:spruce);
    r(x+9,y+16,6,1,village?clay:deep)
   }
   if(!has(a-1,b))r(x-2,y,3,16,ink);
   if(!has(a+1,b))r(x+15,y,3,16,ink);
   if(!has(a,b-1))r(x,y-2,16,3,ink)
  }
  const trim=[];
  for(const [i,m] of ground){
   const a=i%W,b=floor(i/W),x=a*16,y=b*16,wooden=m==='wood'||m==='deck',green=m==='leaf'||m==='garden',blue=m==='glass'||m==='vault';
   if(wooden){
    const horizontal=m==='deck'||has(a-2,b)&&has(a+2,b);
    const plank=(u,v,w,h,k)=>horizontal?r(x+v,y+u,h,w,k):r(x+u,y+v,w,h,k);
    for(const j of [0,8]){
     plank(j,0,8,16,bark);plank(j+1,0,7,16,rust);
     plank(j+1,0,5,15,pick([clay,'#ba6845','#b25f46']));plank(j+1,0,1,15,sand);
     plank(j+3,roll(5),1,3+roll(7),rust);
     for(const d of [2,13]){plank(j+4,d,2,1,bark);plank(j+3,d,1,1,sand)}
    }
   }else if(green){
    r(x,y,16,16,pick([jade,'#20896e','#1c8d69']));
    for(let j=0;j<7;j++){
     const u=x+1+roll(13),v=y+1+roll(13);
     r(u,v,1+roll(3),1,pick([jade,grass,moss]))
    }
    if(!roll(12))flower(x+7,y+10,4,pinks)
   }else if(m==='steps'){
    r(x,y,16,16,night);oval(x+8,y+9,8,7,stone);oval(x+8,y+7,8,7,grey);
    r(x+3,y+2,10,1,steel);diamond(x+8,y+7,2,3,blues)
   }else{
    r(x,y,16,16,blue?night:pine);
    r(x+1,y,15,15,blue?pick([indigo,'#353b6f','#384477']):pick(['#426b7c','#4d7885','#477182']));
    r(x+2,y,12,1,blue?slate:'#6697a2');
    r(x+1,y+1,1,12,blue?stone:'#568990');
    for(let j=0;j<3;j++)r(x+3+roll(8),y+3+roll(9),1+roll(4),1,blue?indigo:'#3e6576');
    if(blue&&(a+b)%4===0){
     for(let s of [-1,1])for(let t of [-1,1])line(x+8,y+8+s*5,x+8+t*5,y+8,purple);
     r(x+7,y+7,3,3,slate)
    }
   }
   const trimDark=green?pine:blue?dusk:wooden?wood:stone;
   const trimLight=green?lime:blue?lilac:wooden?sand:steel;
   for(const s of [-1,1]){
    if(!has(a+s,b)){
     const u=s<0?x:x+13;
     r(u,y,3,16,trimDark);r(u+1,y,1,15,trimLight);
     if(b%3===0)trim.push([u+1,y+6,green,blue,a,b])
    }
    if(!has(a,b+s)){
     const v=s<0?y:y+13;
     r(x,v,16,3,trimDark);r(x,v+1,15,1,trimLight);
     if(s===-1&&a%3===0)trim.push([x+7,v+1,green,blue,a,b])
    }
   }
  }
  for(const [x,y,green,blue,a,b] of trim){
   const lantern=!green&&!roll(5)&&!has(a,b-1);
   if(fixtures.some(([u,v,w,h])=>abs(u-a)<=w&&b<=v&&b>=v-h))continue;
   if(green)flower(x,y,5,pinks);
   else if(lantern)lamp(x,y,hall?violets:village?bronzes:blues);
   else if(blue)crystal(x,y,4,11+roll(11),roll(8)-4,pick([blues,violets]));
   else post(x,y,3,9,bronzes)
  }
 }
 // Lantern houses ride on giant lily leaves. Each has glazed diamond
 // windows, several tiers of fan tiles and round cinnamon-coloured doors.
 function house(x,y,p,home=false){
  oval(x,y-1,53,14,night);
  for(const s of [-1,1])post(x+s*33,y-2,4,34,bronzes);
  r(x-40,y-55,81,46,ink);r(x-38,y-54,77,43,bark);
  for(let j=0;j<6;j++){
   r(x-36,y-51+j*6,73,5,j%2?wood:rust);r(x-36,y-51+j*6,73,1,clay)
  }
  for(const s of [-1,1]){
   const u=x+s*25;
   post(x+s*37,y-9,3,48,bronzes);
   r(u-8,y-41,17,22,ink);r(u-7,y-40,15,20,sand);r(u-6,y-39,13,18,sun);
   r(u-6,y-33,13,2,wood);r(u-1,y-40,2,20,rust);
   for(const i of [-5,5])r(u+i,y-31,1,11,clay);
   glow(u,y-30,29,'#ffbc5481');gardens.windows.push([u,y-33]);
   r(u-10,y-19,21,4,bark);r(u-10,y-18,21,1,gold)
  }
  for(let j=0;j<4;j++){
   oval(x,y-32,13-j,14-j,[ink,gold,wood,plum][j]);
   r(x-13+j,y-32,27-j*2,22,[ink,rust,wood,plum][j])
  }
  for(let j=-8;j<=8;j+=4)r(x+j,y-38,2,26,wood);
  diamond(x,y-32,6,7,home?frogs:bronzes);oval(x+6,y-20,2,2,gold);
  for(let j=0;j<=4;j++){
   const a=35-j*5;
   r(x-a,y-13+j*3,a*2+1,4,bark);r(x-a+1,y-13+j*3,a*2-1,2,j?sand:gold)
  }
  for(let j=0;j<=54;j++){
   const t=j/54,d=round(6+t*27+t*t*21),v=y-102+j;
   r(x-d-2,v,d*2+5,1,ink);
   for(let i=-d;i<=d;i++){
    const u=i/d,z=round(j+4*u*u),ridge=round((u+1)*55)%11;
    const k=z%13<2?1:ridge===0?4:ridge===1||z%13===2?3:ridge>8?1:2;
    r(x+i,v,1,1,p[k])
   }
  }
  for(let i=-56;i<=56;i++){
   const v=y-49-round(i*i*.0024);
   r(x+i,v,1,7,ink);r(x+i,v+1,1,4,rust);r(x+i,v+1,1,2,gold)
  }
  oval(x,y-103,11,4,ink);oval(x,y-104,9,3,gold);diamond(x,y-112,6,10,home?frogs:bronzes);
  glow(x,y-112,32,'#ffe27e98');
  for(const s of [-1,1])lamp(x+46*s,y-10,bronzes);
  if(home){
   oval(x,y-69,18,18,ink);oval(x,y-69,16,16,gold);oval(x,y-69,14,14,spruce);
   flower(x,y-63,11,pinks);glow(x,y-69,40,'#ff73ae72')
  }
 }
 function haven(x,y){
  oval(x,y-3,29,7,night);
  for(const s of [-1,1])post(x+s*19,y-4,3,36,frogs);
  for(let j=0;j<16;j++){
   const d=9+j;
   r(x-d-2,y-53+j,d*2+5,1,ink);r(x-d,y-53+j,d*2+1,1,j%5?jade:lime)
  }
  r(x-26,y-37,53,4,ink);r(x-25,y-36,51,2,gold);
  oval(x,y-22,16,16,ink);oval(x,y-22,14,14,gold);oval(x,y-22,12,12,rose);
  for(const [a,b] of [[8,3],[3,8]])r(x-a,y-22-b,2*a+1,2*b+1,snow);
  flower(x,y-50,10,pinks);glow(x,y-22,43,'#ffac8b78');
  fireflies(x,y-25,5)
 }
 function homes(){
  for(const [a,b,p] of [[54,14,violets],[62,15,frogs],[76,12,blues],[86,12,pinks],[64,43,blues],[19,52,pinks],[47,54,violets],[73,68,frogs]]){
   const x=px(a),y=py(b)-9;
   lily(x,y-29,79,37,false);house(x,y,p,a===62);fireflies(x,y-36)
  }
  for(const [a,b] of [[14,77],[36,63],[80,76],[98,64],[24,41],[51,74],[49,35],[80,21],[65,35]]){
   const x=px(a),y=py(b)-5;
   lily(x,y-5,55,23,false);
   for(let i=-3;i<=3;i++)mushroom(x+i*11,y-10+roll(11),13+roll(6),20+roll(40),i%2?blues:violets);
   fireflies(x,y-38)
  }
  for(const [a,b] of [[77,45],[93,63],[11,75],[20,42],[94,36],[78,65]]){
   const x=px(a),y=py(b)-10;
   for(const s of [-1,1])for(let i=0;i<3;i++){
    const u=x+s*(17+i*15),v=y-26+i*9;
    lily(u,v,19,10,false);flower(u,v-2,10+roll(6),i%2?blues:pinks)
   }
   for(let j=-2;j<=2;j++){
    const u=x+j*14,v=y-9+abs(j)*2;
    line(x,y,u,v-24+abs(j)*6,jade,3);
    flower(u,v-24+abs(j)*6,j?12:21,j?violets:pinks)
   }
   glow(x,y-35,57,'#ff66b187');fireflies(x,y-25)
  }
  const x=px(21),y=py(64)-8;
  for(let i=-3;i<=3;i++){
   const u=x+11*i,v=y-64+abs(i)*10;
   post(u,y-5,5,y-v-5,frogs);
   oval(u,v,6,4,gold);oval(u,v,5,3,spruce);oval(u,v,3,2,ink);
   for(let j=0;j<3;j++){oval(u,v+10+j*7,2,2,ink);r(u-1,v+12+j*7,3,1,ice)}
   mote(u,v)
  }
  for(const s of [-1,1])flower(x+s*28,y-3,11,violets);
  glow(x,y-45,51,'#7effc77e');fireflies(x,y-53)
 }
 function causeway(x,y){
  // Black water separates the halves until the sluice has been drained.
  oval(x,y-30,19,32,night);
  for(let j=0;j<13;j++)r(x+round(sin(j)*7)-4,y-49+j*4,8,1,deep);
  for(const s of [-1,1]){
   const u=x+s*33;
   post(u,y-4,9,62+6*s,blues);
   crystal(u,y-65-s*6,9,25,0,violets);
   spills(u,y-39,6,34);
   for(let i=0;i<15;i++){
    const v=y-67-2*s+round((i-13)**2/20);
    r(u-s*i,v,2,12,ink);r(u-s*i,v+1,2,9,stone);r(u-s*i,v+2,2,1,steel);r(u-s*i,v+8,2,1,gold)
   }
   tassel(u+s*11,y-66);
   for(let i=0;i<4;i++){
    const a=u-s*(10+i*4),v=y-3-i*5;
    oval(a,v,8,4,ink);oval(a,v-2,7,4,grey);r(a-3,v-6,6,2,silver)
   }
  }
  diamond(x,y-49,8,11,bronzes);glow(x,y-49,30,'#ffda7799');fireflies(x,y-49)
 }
 function mosaic(x,y){
  oval(x,y-8,57,11,night);oval(x,y-11,55,11,pine);
  for(const s of [-1,1])post(x+s*42,y-8,5,75,blues);
  for(const [a,k] of [[40,ink],[38,stone],[37,gold],[35,indigo],[33,night]])oval(x,y-43,a,a,k);
  for(let i=0;i<22;i++){
   const t=i*PI/11,u=x+cos(t)*31,v=y-43+sin(t)*31;
   diamond(u,v,2,3,i%2?blues:violets)
  }
  // A curled segmented tail inlaid in a sunken disc.
  for(let i=0;i<12;i++){
   const t=i*.31-.9,u=x+18*cos(t),v=y-53-14*sin(t);
   oval(u,v,5,5,ink);oval(u,v,4,4,purple);oval(u-1,v-2,2,2,lilac)
  }
  diamond(x-12,y-39,4,7,pinks);
  for(let s of [-1,1]){
   for(let i=0;i<3;i++){
    line(x,y-40+i*5,x+s*10,y-43+i*5,ink,4);
    line(x,y-40+i*5,x+s*10,y-43+i*5,lilac,2);
    line(x+s*10,y-43+i*5,x+s*13,y-37+i*5,purple,2)
   }
   line(x,y-32,x+s*18,y-34,dusk,5);
   oval(x+s*17,y-34,6,7,ink);oval(x+s*17,y-34,5,6,rose);
   diamond(x+s*21,y-28,3,5,pinks);diamond(x+s*14,y-28,3,4,pinks);
   crystal(x+s*42,y-82,6,17,0,violets);
   lamp(x+s*44,y-3,blues)
  }
  oval(x,y-39,9,13,ink);oval(x,y-39,7,12,purple);oval(x,y-31,8,7,dusk);
  for(let s of [-1,1])diamond(x+s*4,y-30,2,3,bronzes);
  for(let i=0;i<3;i++)r(x-5,y-47+i*5,11,1,lilac);
  glow(x,y-42,57,'#c36df453')
 }
 function steps(x,y){
  oval(x,y-29,46,28,ink);oval(x,y-30,44,26,gold);oval(x,y-30,42,24,bay);
  for(let i=0;i<26;i++){
   const t=i*PI/13,u=x+cos(t)*35,v=y-30+sin(t)*17;
   r(u,v,5,1,sea)
  }
  for(let i=0;i<5;i++){
   const u=x+sin(i*2.3)*16,v=y-47+i*9;
   oval(u,v,10,6,night);oval(u,v-1,10,5,grey);r(u-6,v-4,11,1,silver);
   diamond(u,v-1,4,3,clear?blues:bronzes)
  }
  for(const s of [-1,1]){
   post(x+46*s,y-10,4,40,blues);
   diamond(x+46*s,y-51,6,8,bronzes);spills(x+37*s,y-41,5,27)
  }
 }
 function flooded(){
  const passages=[[12,37],[27,46],[41,48],[41,59],[66,51],[58,60],[68,24],[62,19],[40,31],[79,49]];
  for(const [a,b] of passages){
   const x=px(a),y=py(b);
   if(far(x,y,50,94)){arch(x,y,32,72,true);fireflies(x,y-40)}
  }
  for(let j=0;j<430;j++){
   const x=24+roll(w-48),y=121+roll(h-137);
   if(x<base.W*16&&y<base.H*16||!far(x,y,21,73))continue;
   const b=25+roll(35);
   oval(x,y,17,5,night);post(x,y,10,b,blues);
   if(roll(2))mushroom(x,y-b,12,14,violets);else diamond(x,y-b-3,6,8,blues);
   if(!roll(3))tassel(x-6,y-b+5)
  }
  // The old current courses are broken until the Moon spring is lit.
  if(!clear)for(const [x,y,a,b] of [[12,49,8,0],[12,49,0,9],[64,27,0,12],[43,35,0,16]]){
   for(let j=0;j<a+b;j++){
    const u=x+(a?j:0),v=y+(b?j:0);
    if(!blocked.has(u+','+v))continue;
    const l=px(u),t=py(v);
    oval(l,t,9,4,indigo);r(l-5,t-2,9,1,purple);
    r(l-12,t+2,11,1,lilac);r(l+2,t+4,11,1,purple);gardens.ripples.push([l,t,random()*7])
   }
  }
 }
 function grotto(x,y){
  for(let i=0;i<8;i++)crystal(x+(i-4)*9,y-8,6,30+roll(24),(i-4)*6,i%2?violets:blues);
  for(const [a,k] of [[29,ink],[27,gold],[25,dusk],[23,slate],[21,pond]]){
   oval(x,y-38,a,a+7,k)
  }
  for(let j=0;j<36;j++){
   const a=j/36*2*PI;
   r(x+cos(a)*25,y-38+sin(a)*32,2,2,j%2?lilac:sun)
  }
  for(let j=-12;j<=12;j++){
   const v=y-38+j,u=x-round(j*.63);
   r(u-5,v,7,1,sea);r(u+5,v,4,1,ice)
  }
  diamond(x,y-37,13,22,violets);diamond(x,y-37,8,14,blues);
  glow(x,y-35,47,'#67f8ff5f');fireflies(x,y-36);
  for(const s of [-1,1])lamp(x+s*33,y-3,violets)
 }
 function heart(x,y){
  oval(x,y-11,58,13,ink);oval(x,y-12,55,11,gold);
  oval(x,y-12,52,10,purple);oval(x,y-12,48,9,pond);
  for(const s of [-1,1]){
   crystal(x+s*42,y-15,9,32,s*15,blues);
   // Two hooked talons surround the well.
   for(let j=0;j<38;j++){
    const u=x+s*(18+round(14*sin(j*.098))),v=y-15-j,d=round(11-j*.19);
    r(u-d-1,v,d*2+3,1,ink);r(u-d,v,d*2+1,1,dusk);r(u-d+2,v,d+1,1,purple);
    r(u-d+3,v,2,1,lilac);r(u+2,v,2,1,indigo)
   }
   diamond(x+s*12,y-47,5,8,violets);crystal(x+s*13,y-10,7,20,s*4,pinks)
  }
  diamond(x,y-29,11,18,pinks);glow(x,y-29,57,'#ff709f67');
  for(let i=-4;i<=4;i++)r(x+6*i,y-8+2*sin(i*3),6,1,ice);
  fireflies(x,y-36,14)
 }
 function caverns(){
  for(let j=0;j<190;j++){
   const x=22+roll(w-44),y=140+roll(h-160);
   if(x<base.W*16&&y<base.H*16||!far(x,y,20,80))continue;
   const b=51+roll(26),d=12+roll(7);
   oval(x,y,d,7,ink);post(x,y-5,d-5,b-15,violets);
   crystal(x,y+2,d,b,0,roll(3)?violets:blues)
  }
  for(const [a,b] of [[15,34],[26,28],[51,25],[50,45],[39,52]]){
   const x=px(a),y=py(b);
   if(far(x,y,45,91))arch(x,y,29,68)
  }
 }
 if(village)homes();else if(hall)caverns();else flooded();
 floors();
 function inlay(a,b,p,n){
  const x=px(a),y=py(b)-2;
  for(const [k,d] of [[ink,0],[p[3],2],[p[4],4],[p[1],5],[p[2],8]])oval(x,y,37-d,23-round(d*.6),k);
  for(let j=0;j<n;j++){
   const t=j*PI*2/n,u=x+cos(t)*22,v=y+sin(t)*12;
   line(x,y,u,v,p[3],2);
   diamond(u,v,3,3,j%2?bronzes:p)
  }
  for(const [k,d] of [[ink,9],[gold,7],[p[3],5]])oval(x,y,d,round(d*.68),k)
 }
 function cords(x,y,w){
  for(let i=0;i<=w;i++){
   const v=y+8*sin((i%32)*PI/32);
   r(x+i,v,1,3,ink);r(x+i,v,1,1,sand)
  }
  for(let j=0;j<=w;j+=32)post(x+j,y+10,3,16,bronzes)
 }
 function boardwalk(){
  for(const [a,b,n] of [[46,22,4],[59,26,6],[76,13,6],[33,55,4],[20,55,6],[65,69,6]]){
   cords(a*16,b*16-28,n*16);cords(a*16,b*16+20,n*16)
  }
  for(const [a,b] of [[55,26],[86,28],[19,55],[51,64],[94,14],[8,68],[41,70]]){
   inlay(a,b,blues,8)
  }
  for(const [a,b] of [[74,34],[93,49],[83,56],[86,69],[68,52]]){
   const x=px(a),y=py(b)-3;
   for(const [d,k] of [[0,pine],[2,lime],[4,grass],[6,moss],[11,jade]])oval(x,y,51-d,34-round(d*.65),k);
   for(let j=0;j<18;j++){
    const t=j*Math.PI/9;
    line(x,y,x+cos(t)*48,y+sin(t)*32,grass);
    for(let s of [-1,1])line(x+cos(t)*28,y+sin(t)*19,x+cos(t+s*.1)*44,y+sin(t+s*.1)*29,moss)
   }
   for(const s of [-1,1]){
    flower(x+s*42,y+12,9,pinks);flower(x+s*28,y-19,6,violets)
   }
   fireflies(x,y,7)
  }
 }
 // Weathered water gates and guardian faces mark the four outer terraces.
 function idol(x,y,p){
  oval(x,y,20,6,night);post(x,y-4,14,37,blues);
  r(x-18,y-35,37,29,ink);r(x-16,y-33,33,25,spruce);r(x-14,y-35,29,20,grey);
  for(const side of [-1,1]){
   const u=x+side*8;
   oval(u,y-25,7,8,ink);oval(u,y-25,6,7,p[3]);oval(u,y-25,5,6,p[4]);
   oval(u,y-25,2,4,ink);r(u-2,y-28,2,2,snow);mote(u-2,y-28);
   post(x+side*18,y-4,4,21,p);crystal(x+side*12,y-35,6,25,side*4,p)
  }
  diamond(x,y-35,6,8,bronzes);
  r(x-8,y-15,17,9,ink);r(x-6,y-13,13,5,deep);r(x-5,y-8,11,1,gold);
  spills(x,y-12,4,18);glow(x,y-25,22,'#a1ffee62')
 }
 function gates(){
  for(const [a,b] of [[47,19],[73,30],[52,51],[20,49],[34,41],[43,61],[56,11],[64,27]]){
   inlay(a,b,clear?blues:violets,6)
  }
  for(const [a,b] of [[6,40],[12,58],[73,54],[76,13]]){
   const x=px(a),y=py(b)-2;
   for(let side of [-1,1]){
    const u=x+side*61;
    post(u,y+21,8,59,blues);
    crystal(u,y-38,8,21,side*3,clear?blues:violets);
    for(let i=0;i<3;i++)mushroom(u+side*(8+roll(7)),y+21+roll(8),7+roll(6),12+roll(16),i%2?blues:violets)
   }
   for(let j=0;j<5;j++){
    const x1=x-26+j*13;
    diamond(x1,y+27,4,4,j%2?blues:bronzes)
   }
  }
  for(const [a,b] of [[15,38],[27,38],[54,33],[66,50],[28,31],[37,59],[70,19],[16,54],[40,18]]){
   const x=px(a),y=py(b);
   if(far(x,y,25,61))idol(x,y,clear?blues:violets)
  }
  for(const [a,b] of [[16,31],[57,18],[13,46],[66,59],[56,58],[28,56],[39,48],[50,45],[78,29],[66,65]]){
   const x=px(a),y=py(b);
   if(far(x,y,43,77))arch(x,y,28,54,true)
  }
  for(const [a,b] of [[11,40],[23,40],[50,21],[28,51]]){
   cords(a*16,b*16-26,64);cords(a*16,b*16+22,64)
  }
 }
 // Two vaults open onto the crystal walk. The north walls sit outside
 // the path so the floor and the Seeker remain visible along both exits.
 function vault(x,y){
  for(let j=-4;j<=4;j++){
   const u=x+j*16,b=y-54+max(0,abs(j)-2)*16;
   if(!far(u,b-10,6,51))continue;
   post(u,b-6,8,56,violets);
   for(let i=0;i<4;i++){
    r(u-7,b-18-i*12,15,10,indigo);r(u-7,b-17-i*12,14,1,slate);
    if(i%2)r(u,b-17-i*12,1,10,night)
   }
   if(j%2===0)crystal(u,b-5,6,24,0,blues)
  }
  for(let s of [-1,1]){
   const u=x+s*69;
   if(far(u,y-18,7,52))post(u,y-17,7,48,violets);
   crystal(x+s*53,y-20,8,37,3*s,violets);
   crystal(x+s*45,y-23,5,26,-4*s,blues);
   lamp(x+s*58,y+29,violets)
  }
  for(let i=-2;i<=2;i++){
   const u=x+i*13;
   diamond(u,y+27,5,5,i%2?blues:violets)
  }
 }
 function crystalWalk(){
  for(const [a,b] of [[32,18],[53,31],[22,40],[25,47],[45,37]]){
   inlay(a,b,violets,10)
  }
  for(const [a,b] of [[6,33],[55,47],[57,14],[40,10]])vault(px(a),py(b)-3);
  for(const [a,y1,y2] of [[7,20,24],[22,33,36],[45,23,28],[57,18,23],[40,14,16]]){
   for(let side of [-1,1]){
    const x=px(a+side*2),top=y1*16,bottom=(y2+1)*16;
    r(x-8,top,16,bottom-top,ink);
    for(let v=bottom-3;v>=top;v-=17){
     const k=roll(2)?blues:violets;
     post(x,v,7,19,k);crystal(x,v-9,7,21+roll(17),side*5,k)
    }
    for(const y of [top,bottom-1]){
     post(x,y,8,29,violets);diamond(x,y-33,7,10,blues);glow(x,y-33,21,'#5aecec99')
    }
   }
   for(const y of [y1*16,y2*16+8]){
    for(let j=0;j<4;j++)r(px(a)-23,y+3*j,47,2,j%2?purple:slate)
   }
  }
 }
 if(village)boardwalk();else if(hall)crystalWalk();else gates();
 function site(index,x,y,paint){
  const u=px(x),v=py(y)-10;
  if(paint)paint(u,v);
  gardens.sites.push([index,u,v])
 }
 if(village){
  site(1,62,15);site(2,77,45);site(3,21,64);haven(px(53),py(41)-10)
 }else if(!hall){
  site(4,68,12,causeway);site(5,59,41,mosaic);site(6,26,58,steps);haven(px(43),py(35)-10)
 }else{
  site(7,49,11,grotto);site(8,34,40,heart);haven(px(33),py(30)-10)
 }
 ctx.putImageData(page,0,0);
 for(const [x,y,a,k] of lights){
  const halo=ctx.createRadialGradient(x,y,0,x,y,a);
  halo.addColorStop(0,k);halo.addColorStop(1,k.slice(0,7)+'00');
  ctx.fillStyle=halo;ctx.fillRect(x-a,y-a,a*2,a*2)
 }
 return {...base,W,H,cv,blocked,gardens,ground}
}
// Only animate the visible window. Nothing moves a collision tile.
function drawFenLand(c,t){
 const g=world.gardens;
 if(!g)return;
 if(reduced)t=0;
 const {sin,cos,round}=Math,r=pencil(c),right=cameraX+surface.width,bottom=cameraY+surface.height;
 const near=(x,y,a)=>x>=cameraX-a&&x<=right+a&&y>=cameraY-a&&y<=bottom+a;
 const quest=progress.fen?.heart,step=quest?.step||0;
 const amber=(quest?.glow||progress.roads?.marsh?.glow)!=='blue';
 const sun='#fff9ad',snow='#ffffee',ice='#7affe3',glow=amber?'#ffc852':'#84cdff';
 for(const [x,y,a] of g.ripples)if(near(x,y,12)){
  const u=x+round(sin(a+t/720)*6);
  r(u-3,y,7,1,scene==='fen'?'#82f9ef8f':'#c3d9ff73');r(u+4,y+3,4,1,'#79dfde70')
 }
 for(const [x,y,a,b] of g.pours)if(near(x,y+b*.5,b)){
  for(let j=-4;j<=4;j++){
   const u=x+j*a*.19,v=(j*149+t*.068+788)%(b-6);
   r(u,y+v,1,5,j%2?ice:snow);r(u,y+b-5*sin(v*.19)**2,2,2,ice)
  }
 }
 for(const [x,y,a] of g.stars)if(near(x,y,7)&&sin(a+t/511)>.67){
  r(x-2,y,5,1,snow);r(x,y-2,1,5,ice)
 }
 for(const [x,y,a] of g.flies)if(near(x,y,16)){
  const u=x+sin(t/714+a)*9,v=y+cos(t/851+a*3)*8;
  if(sin(a+t/533)>.22){
   r(u-2,v,6,2,'#fffb6b74');r(u,v-2,2,6,'#fffb6b74');r(u,v,2,2,sun)
  }
 }
 for(const [x,y] of g.windows)if(near(x,y,12)&&sin(t/904+x)>.12){
  r(x-5,y-5,4,5,snow);r(x+2,y-5,4,5,sun)
 }
 for(const [index,x,y] of g.sites)if(near(x,y-31,83)){
  const on=step>=index,k=on?ice:glow;
  if(index===1){
   for(let side of [-1,1])for(let j=0;j<2;j++)r(x+side*25-4+j*6,y-38,3,4,k)
  }else if(index===2&&on){
   for(let i=0;i<7;i++){
    const a=Math.PI*2*i/7,u=x+sin(a)*14,v=y-36+cos(a)*14;
    r(u-2,v-2,5,5,ice);r(u-1,v-1,3,3,snow)
   }
  }else if(index===3&&on){
   for(let j=-3;j<=3;j++)r(x+j*11-1,y-64+Math.abs(j)*10,3,2,k)
  }else if(index===4&&on){
   for(let j=0;j<4;j++){
    const v=y-43+j*10;
    r(x-10,v,21,9,'#213059');r(x-9,v+1,19,6,'#607493');
    r(x-8,v+1,17,1,'#b9e8eb');r(x-2,v+3,5,2,ice)
   }
  }else if(index===5&&!on){
   // Missing tesserae fill back in when the mosaic is repaired.
   for(const [i,j] of [[0,-1],[1,-1],[1,0],[-1,1],[-2,1],[-2,0]]){
    const u=x+i*8,v=y-43+j*8;
    r(u,v,8,8,'#110e29');r(u+1,v+1,6,6,'#443565');r(u+1,v+6,5,1,'#65538b')
   }
  }else if(index===6){
   const j=on?4:Math.floor(t/435)%5,u=x+sin(j*2.3)*16;
   r(u-2,y-48+j*9,5,2,sun);r(u,y-50+j*9,1,6,snow)
  }else if(index===7&&on){
   for(let j=0;j<3;j++)for(let i=-17;i<18;i++){
    const u=x+sin(.98*j)*i,v=y-38+cos(.98*j)*i;
    r(u,v,1,1,j?k:snow)
   }
  }else if(index===8){
   const pulse=2+round((on?1:2)*(1+sin(t/146)));
   r(x-pulse,y-29,pulse*2+1,1,snow);r(x,y-29-pulse,1,pulse*2+1,snow)
  }
  for(let i=0;i<7;i++){
   const a=i*.9+t/1505,u=x+sin(a)*27,v=y-6+cos(a)*5;
   r(u-1,v,3,1,k);r(u,v-1,1,3,snow)
  }
  if(on)for(let i=0;i<13;i++){
   const a=(i*.349+t/2590)%1,u=x+sin(t/965+i*3.2)*32,v=y-5-a*56;
   r(u-1,v,3,1,k);r(u,v-1,1,3,snow)
  }
 }
}
