'use strict';
// Starfall's outer islands. The original five keys share the same quay,
// Observatory and ferry art with the story scenes, 34 tiles farther east.
function buildStarIsles(open=false){
 const W=135,H=90,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {round,floor,ceil,sqrt,sin,cos,min,max,abs,PI}=Math;
 const core=buildStarfall(open),offset=34*16,blocked=new Set(),pass=new Uint8Array(W*H);
 const dice=prng(6472819),n=a=>floor(dice()*a),pick=a=>a[n(a.length)];
 const ink='#192347',navy='#153960',grape='#45417a',mist='#8b8ac5',rose='#eb6681',purple='#854ba2',lilac='#b367d0',pink='#f69cde',blush='#ffd7e7',
  oak='#5e354a',red='#b44858',fire='#fa765c',rust='#a65c46',wood='#cb7547',wheat='#eda962',sand='#f8c98a',gold='#ffd760',cream='#fff2b3',white='#fffce4',
  sea='#176ca2',blue='#1d94ad',aqua='#23bdc0',mint='#7af2d8',foam='#ccffee',lagoon='#0a6b82',
  fern='#18576a',leaf='#197867',turf='#2ca971',grass='#73d977',lime='#c3f27d';
 const glows=[],sparkles=[],petals=[],falls=[],bridges=[],wheels=[],smoke=[],sails=[],lights=[];
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),cache=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function colour(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;
  return cache[k]=word[0]
 }
 function r(x,y,a,b,k){
  const u=max(0,round(x)),v=min(w,round(x+a)),top=max(0,round(y)),end=min(h,round(y+b));
  if(v<=u||end<=top)return;
  const col=cache[k]??colour(k);
  for(let j=top;j<end;j++)pixels.fill(col,j*w+u,j*w+v)
 }
 function oval(x,y,a,b,k){
  for(let i=-b;i<=b;i++){
   const d=round(a*sqrt(1-i*i/((b+.25)**2)));
   r(x-d,y+i,d*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const count=max(abs(x-u),abs(y-v),1);
  for(let j=0;j<=count;j++)r(x+(u-x)*j/count,y+(v-y)*j/count,d,d,k)
 }
 function box(x,y,a,b,k,col=ink){r(x-1,y-1,a+2,b+2,col);r(x,y,a,b,k)}
 function light(x,y,a=24,k='#ffc84865'){glows.push([x,y,a,k])}
 function flare(x,y,a,col){
  r(x-a,y,2*a+1,1,col);r(x,y-a-1,1,2*a+3,col);r(x-1,y-1,3,3,col);r(x,y,1,1,white)
 }
 function mark(a,b,u,v,z=1){for(let j=b;j<=v;j++)pass.fill(z,j*W+a,j*W+u+1)}
 // The western and eastern horizons meet the original mountains. Further
 // south, the shallows give way to a second night sky below the water.
 const heights=['#42428d','#63549d','#8a6cb0','#b682b5','#d597b4','#f8a9a3','#ffb890','#ffc998','#ffda99','#ffe699'];
 for(let j=0;j<10;j++)r(0,j*12,w,12,heights[j]);
 for(let i=0;i<190;i++){
  const x=n(w),y=n(79);if(i%5===0)flare(x,y,2,cream);else r(x,y,2,1,white)
 }
 for(let j=0;j<78;j++){
  const x=n(w),y=24+n(86),a=20+n(38);
  for(let i=-4;i<=4;i++){
   const d=round((4-abs(i))*(a*.045+n(4)));
   oval(x+i*a*.18,y-d,a*.19,d,heights[min(9,floor(y/12)+1)])
  }
  r(x-a,y,a*2,1,blush);r(x-a*.68,y-2,a*.85,2,cream)
 }
 for(const [j,col] of ['#d08ca2','#9877a1','#6a6091'].entries()){
  for(let x=0;x<w;x+=3){
   const z=round((.5+.5*sin(x*.028+j))**2*abs(sin(x*.008+j))*(49-j*9));
   r(x,117-z+n(4),4,z+9,col)
  }
 }
 for(let j=0;j<31;j++){
  const x=n(w),b=n(24)+8,a=4+n(6);r(x-a,124-b,a*2,b,grape);
  for(let k=0;k<12;k++)r(x-(a+3)*k/11,112-b+k,1+2*(a+3)*k/11,1,navy);
  r(x-1,126-b,2,4,gold)
 }
 const abyss=[sea,'#1965a3','#1c5999','#205093','#22478d','#2a4287','#2b3c83','#2c337b','#302d74','#372e71','#402d78','#462e7a'];
 for(let y=124;y<h;y++){
  let band=y<130?'#faaf99':y<136?'#c68ab1':y<146?mist:y<170?'#647ec1':y<210?'#478cbb':y<350?blue:y<548?'#167baa':y<630?blue:y<753?'#187fa5':sea;
  if(y<=885)r(0,y,w,1,band);
  else for(let x=0;x<w;x+=4){
   const f=floor((y-870+27*sin(x*.012)+28*sin(x*.006+y*.021)+n(16))/38);
   r(x,y,4,1,abyss[max(0,min(11,f))])
  }
 }
 for(let i=0;i<27600;i++){
  const x=n(w),y=124+n(h-125);
  const k=y<154?pick([mist,blush,'#fead9d','#957bb6','#8265a6']):y<213?pick(['#647bc0','#a78ace','#f9c4c9',blue,'#4e9cc1']):y<889?
   pick(['#1486ab','#1573a8','#2189b3','#116ba3',blue]):abyss[max(0,min(11,floor((y-879)/38)+n(5)-2))];
  r(x,y,2+n(20),1+n(2),k)
 }
 for(let i=0;i<169;i++){
  let x=n(w),y=175+n(h-175);
  for(let j=0;j<4;j++){
   const u=x+20+n(48),v=y-44+n(82);
   if(y>192&&v>192){
    line(x,y,u,v,y<900?'#2d9dc0':'#4774bd');flare(x,y,2+n(2),pick([aqua,mint,cream,mist]))
   }
   x=u;y=v
  }
 }
 for(let i=0;i<3900;i++){
  const x=n(w),y=175+n(h-175);
  if(x>=offset&&x<offset+core.cv.width&&y<core.cv.height)continue;
  if(y>900&&i%3)r(x,y,1+n(2),1,pick([mist,'#869ce7','#53c3df',pink]));
  else r(x,y,2+n(6),1,pick([mint,aqua,'#478cbb']));
  if(!n(4))sparkles.push([x,y,n(8000)])
 }
 // Copy the painted old quay before attaching the light bridges.
 const src=core.cv.getContext('2d').getImageData(0,0,core.cv.width,core.cv.height);
 const base=new Uint32Array(src.data.buffer);
 for(let y=0;y<core.cv.height;y++)pixels.set(base.subarray(y*core.cv.width,(y+1)*core.cv.width),y*w+offset);
 for(let x=0;x<core.W;x++)for(let y=0;y<core.H;y++){
  if(!core.blocked.has(x+','+y))pass[y*W+x+34]=1
 }
 function shrub(x,y){
  oval(x,y+3,9,4,fern);
  for(let j=-2;j<=2;j++){
   const u=x+4*j,v=y-9+3*abs(j)-n(4);
   line(x,y,u,v,leaf,3);line(x+1,y,u,v,grass);
   r(u,v,2,2,j%2?blush:lime)
  }
 }
 // The same shore profile supplies the shelf, the cliff and the walk mask.
 function shore(tx,ty,rx,ry,streams=[]){
  const x=px(tx),y=py(ty),a=rx*16,b=ry*16,edge=[];
  for(let j=-a;j<=a;j++){
   const f=sqrt(1-abs(j/a)**(2.1+tx%6*.22)),s=round(f*b),u=x+j;
   const top=y-s+round(f*(4*sin(j*.06)+cos(j*.17)*3+10*sin(j*.025+tx)));
   const base=y+s+round(f*(5*cos(j*.065)+sin(j*.19)*2+8*sin(j*.042+ty)));
   edge.push([u,top,base]);
   if(j%16===0&&s>12)mark(tx+j/16,ceil((top-8)/16),tx+j/16,floor((base-14)/16));
   r(u,top-13-n(5),1,base-top+59,blue);
   r(u,top-11,1,base-top+50,aqua);r(u,top-7,1,base-top+44,mint);
   r(u,top-3,1,base-top+38,lagoon);
   if(!n(6))r(u,base+40+n(9),4+n(15),1,foam)
  }
  for(const d of [-a,a]){
   oval(x+d,y+15,14,35,aqua);oval(x+d,y+16,10,30,mint);oval(x+d,y+15,5,21,lagoon)
  }
  for(const [u,top,base] of edge){
   const k=floor(u/7),z=round(2*sin(k*3)+3*cos(k*.65)),span=base-top;
   r(u,top-1,1,span+34,ink);r(u,top,1,span+29,grape);
   r(u,top,1,span+23+z,['#815282','#724e82','#664978','#674578'][k%4]);
   r(u,top,1,span+12+z,'#c67887');if(!(u%7))r(u,base+12,1,12,grape);
   if(u%11===0)r(u,base+21,1,8,ink);
   r(u,top,1,span+7+n(4),leaf);r(u,top-1,1,span+4+n(4),fern);
   r(u,top,1,span+4,turf);r(u,top+1,1,span,grass);r(u,top+1,1,1+n(5),lime);
   if(!n(6))r(u,base+n(5),1,6+n(10),turf)
  }
  for(let j=0;j<rx*ry*11;j++){
   const [u,top,base]=pick(edge),v=top+n(base-top);
   r(u,v,2+n(4),1+n(2),n(2)?'#55c87c':'#9ee77b');
   if(!n(17)){
    r(u-1,v,5,2,leaf);r(u-1,v-2,4,3,n(2)?blush:cream);r(u,v-1,2,1,n(2)?wheat:rose)
   }
  }
  for(let i=5;i<edge.length-4;i+=11+n(8)){
   const [u,top,base]=edge[i];
   if(n(2))shrub(u,top+3);if(n(2))shrub(u,base+1)
  }
  for(const dx of streams){
   const [u,,v]=edge[a+dx*16];
   oval(u,v+34,25,8,aqua);oval(u,v+32,21,7,mint);oval(u,v+30,14,5,foam);
   oval(u,v-5,16,6,fern);oval(u,v-6,13,5,aqua);
   for(let j=-12;j<=12;j++){
    r(u+j,v-5,1,36,pick([blue,mint,aqua,foam]));r(u+j,v-8,1,n(6),foam)
   }
   falls.push([u,v-6])
  }
 }
 shore(18,26,14,10,[-8,9]);shore(117,26,14,11,[-9,7]);
 shore(25,45,11,9,[4]);shore(113,48,12,9,[8]);
 shore(15,65,11,11,[-4,7]);shore(40,68,13,12,[-6,8]);
 shore(71,68,15,13,[-5,7]);shore(104,69,10,12,[-3,6]);shore(123,65,8,10,[0]);
 function pave(tx,ty,end,last){
  const x=tx*16,y=ty*16,a=(end-tx+1)*16,b=(last-ty+1)*16;
  for(let j=0;j<a;j+=5){
   r(x+j,y-2-n(3),5,b+4+n(3),turf);r(x+j,y,5,b,sand)
  }
  for(let j=0;j<b;j+=8)for(let i=0;i<a;i+=12){
   const u=x+i+(j%16?4:0),v=y+j;
   r(u,v,11,7,n(2)?'#ffdda0':'#ffe5aa');r(u+1,v,8,1,cream);r(u+3,v+5,5,1,'#efc98a')
  }
 }
 for(const path of [
  [9,27,29,29],[19,24,21,34],[11,22,13,32],[23,20,25,28],[12,20,24,21],
  [18,43,33,45],[19,39,21,50],[28,40,30,49],
  [8,67,24,69],[10,60,12,68],[18,57,20,71],[11,59,20,61],
  [27,68,52,70],[35,65,37,75],[45,61,47,73],[31,74,42,75],[36,61,47,62],
  [57,68,84,70],[66,64,68,74],[61,59,63,69],[76,62,78,76],[62,61,78,62],
  [96,68,112,70],[102,70,104,72],[108,61,110,77],[98,62,108,64],[98,63,100,68],
  [117,68,129,70],[118,56,120,68],[126,60,128,68],[119,60,127,62],
  [103,46,121,48],[110,39,112,54],[117,42,119,55],[111,53,118,54],
  [105,27,126,29],[113,24,115,29],[110,29,112,34],[120,20,122,32],[108,20,122,21]
 ])pave(...path);
 function span(tx,ty,length,vertical=false){
  const x=tx*16,y=ty*16,a=16*length;
  mark(tx,ty,tx+(vertical?2:length-1),ty+(vertical?length-1:2));
  const board=(i,j,w,h,k)=>vertical?r(x+j,y+i,h,w,k):r(x+i,y+j,w,h,k);
  board(0,-2,a,56,ink);board(0,0,a,49,rust);board(0,2,a,43,lagoon);
  for(let j=0;j<a;j+=8){
   board(j,3,7,42,j%16===0?'#35c6c5':'#36b2c0');
   board(j+1,4,2,39,mint);board(j+1,n(19)+4,1,13,foam);
   for(let i=0;i<4;i++)board(j+4,8+i*9,1,3,aqua)
  }
  for(const j of [0,46]){
   board(0,j-2,a,4,navy);board(0,j-2,a,2,gold);
   const z=ceil(a/48);
   for(let i=0;i<=z;i++){
    const d=round(i*a/z),u=x+(vertical?j:d),v=y+(vertical?d:j);
    box(u-3,v-19,6,25,wood);r(u-2,v-17,2,19,sand);
    box(u-5,v-15,10,4,rust);r(u-5,v-15,10,1,wheat);
    oval(u,v-19,5,3,ink);oval(u,v-20,4,2,gold);
    if(i===0||i===z){box(u-4,v-32,8,10,wheat);r(u-2,v-31,4,8,white);light(u,v-26)}
   }
  }
  for(let i=26;i<a-16;i+=48){
   const u=x+(vertical?24:i),v=y+(vertical?i:24);
   oval(u,v,9,9,lagoon);flare(u,v,6,gold);bridges.push([u,v])
  }
 }
 span(28,27,12);span(96,27,11);
 span(19,33,9,true);span(110,33,10,true);
 span(31,43,21);span(93,46,13);
 span(18,49,10,true);span(118,53,9,true);
 span(62,48,14,true);
 span(23,68,7);span(51,68,9);span(83,68,15);span(111,68,8);
 // Glazed copper homes, mail sheds and windmills. Only the footprint
 // behind the front edge is solid, with room to walk all the way around.
 function trim(x,y,w,h){
  box(x,y,w,h,wood);r(x,y,w,2,cream);r(x,y+2,w,3,wheat);r(x,y+h-2,w,2,rust)
 }
 function rim(x,y,a,b,k){
  oval(x,y,a+4,b+4,ink);oval(x,y,a+3,b+3,rust);oval(x,y-1,a+2,b+2,gold);
  oval(x,y,a,b,cream);oval(x,y,a-1,b-1,k)
 }
 function crescent(x,y,a){
  oval(x,y,a,a,cream);oval(x+a*.38,y-a*.42,a-1,a-1,navy);flare(x+a*.44,y-a*.55,2,gold)
 }
 function lantern(x,y){
  box(x-4,y-6,9,12,wheat);r(x-2,y-6,5,11,cream);r(x-1,y-4,2,7,white);
  for(const k of [-8,6])box(x-6,y+k,13,2,rust);r(x-1,y+9,3,4,fire);light(x,y)
 }
 function canopy(x,y,width,k=0){
  const cols=[[navy,lagoon,aqua,mint],[oak,red,rose,sand],[grape,purple,lilac,blush]][k];
  const height=round(width*.44);
  for(let i=0;i<=height;i++){
   const a=width-13+round(i*13/height);
   r(x-a-1,y-height+i,a*2+3,3,ink);r(x-a,y-height+i,a*2+1,1,i%7===6?cols[0]:i%7===0?cols[3]:cols[i%7>3?1:2]);
   for(let j=-4;j<=4;j++){
    const u=x+round(a*j/5);
    r(u,y-height+i,1,1,cols[0]);r(u+1,y-height+i,1,1,cols[3])
   }
  }
  trim(x-width+11,y-height-5,width*2-22,5);
  trim(x-width-1,y,width*2+2,7)
 }
 function windowAt(x,y,w=12){
  box(x-w/2,y,w,18,oak);r(x-w/2+1,y+1,w-2,16,wheat);r(x-w/2+2,y+1,w-4,11,cream);
  r(x-1,y,2,17,rust);r(x-w/2,y+7,w,2,rust);trim(x-w/2-2,y+17,w+4,4)
 }
 function flowers(x,y,w,k){
  for(let j=0;j<41;j++){
   const u=x+n(w)-w/2,v=y+n(11);
   r(u-2,v-2,6,4,turf);r(u-1,v-4,2,4,leaf);r(u-2,v-6,4,4,k?pink:gold);
   r(u-1,v-5,3,2,k?blush:cream);r(u,v-5,1,1,k?rose:wheat)
  }
 }
 function home(tx,ty,k=0,mill=false){
  const x=px(tx),y=py(ty);
  mark(tx-2,ty-3,tx+2,ty,0);
  oval(x,y,42,8,leaf);box(x-35,y-43,70,43,rust);r(x-33,y-43,66,37,sand);
  for(let j=-3;j<=3;j++)r(x+j*10,y-38,1,32,wheat);
  trim(x-37,y-5,74,6);
  trim(x-32,y-77,11,38);trim(x-34,y-79,15,5);smoke.push([x-28,y-80]);
  canopy(x,y-48,42,k);
  box(x-11,y-30,23,30,oak);r(x-9,y-27,19,25,wood);
  for(let side of [-1,1]){
   const u=x+side*24;
   trim(u+side*8-2,y-41,4,37);
   windowAt(u,y-30);shrubsAt(u,y-3,k);
   r(x+side*4,y-26,1,23,rust)
  }
  r(x-6,y-25,13,8,cream);r(x+4,y-14,3,3,gold);
  trim(x-13,y-2,27,4);
  rim(x,y-44,11,11,navy);
  if(mill)wheels.push([x,y-44,k]);else if(k===1)crescent(x,y-44,8);else flare(x,y-44,7,gold)
 }
 function shrubsAt(x,y,k){
  shrub(x,y);for(let i=-1;i<=1;i++)oval(x+i*6,y-7-n(6),3,3,(k+i)%2?blush:rose)
 }
 for(const a of [[16,19,0,true],[27,24,1],[25,42,2],[15,58,1,true],[41,60,0],[46,77,2],[72,60,1],[83,66,2,true],[104,60,0],[108,45,2],[118,45,1],[115,19,2,true],[124,60,1]])home(...a);
 function bloom(tx,ty,hue){
  const x=px(tx),y=py(ty),tone=hue===1?[navy,leaf,turf,lime,mint]:hue===2?[oak,red,rose,blush,cream]:[grape,purple,lilac,pink,blush];
  mark(tx-1,ty-1,tx+1,ty,0);
  oval(x,y,25,6,leaf);
  for(let i=-2;i<=2;i++){
   const u=x+i*12;
   line(x-3,y-6,u,y-41,ink,7);line(x-1,y-6,u,y-41,oak,5);line(x+1,y-6,u+1,y-41,rust,1)
  }
  for(let j=-6;j<=6;j++){
   const u=x+j*5,v=y-41+round(5*sin(u*.15));
   for(let i=0;i<9+n(9);i+=3){
    r(u,v+i,2,4,tone[2]);r(u-1,v+i+1,4,2,tone[n(3)+2])
   }
  }
  for(const [u,v,a] of [[0,-49,29],[-20,-53,15],[19,-55,16],[-3,-66,24],[4,-74,14]]){
   oval(x+u,y+v,a+1,13,ink);
   for(let j=0;j<3;j++)oval(x+u,y+v-3*j,a-2*j,12-j*2,tone[j]);
   for(let i=0;i<9;i++){
    const z=x+u+n(a*1.32)-a*.66;
    oval(z,y+v-n(5)-8,2+n(4),3,tone[3+n(2)])
   }
  }
  petals.push([x,y,tone[3]])
 }
 for(const a of [
 [7,26,1],[15,24],[25,19],[28,33,1],[15,35,2],[22,32],[27,38,1],[16,46,2],[28,51],[31,49,1],
 [8,64],[15,70],[21,61,1],[10,73,2],[22,73],[31,65],[41,67,2],[50,65,1],[39,78,1],[32,73],
 [60,64],[74,67,1],[70,75,2],[82,75],[60,76,1],[99,74,1],[104,79],[111,65,2],
 [106,51],[113,55,1],[121,51],[122,43,1],[117,36],[108,26],[119,24,1],[125,21,2],[129,33],
 [122,64,1],[120,72],[128,72,2]
 ])bloom(...a);
 for(const [u,v,k] of [[8,30,0],[23,35,1],[29,37,1],[24,49,0],[10,71,1],[22,65,0],[34,72,0],[47,72,1],
 [61,74,1],[73,73,0],[82,65,0],[104,74,1],[101,65,0],[118,66,0],[123,73,1],[116,51,0],[115,32,1],[126,33,0]])flowers(px(u),py(v),54,k);
 // Two classes of sailboat moored on the outer reaches.
 function boat(x,y,k){
  const swatch=[fire,lilac,aqua][k];
  for(let i=0;i<5;i++)r(x-39+n(17),y+2+i*4,42+n(21),1,i%2?mint:blue);
  oval(x,y,36,5,navy);
  for(let i=0;i<11;i++){
   r(x-37+i,y-12+i,74-2*i,2,ink);r(x-35+i,y-12+i,70-2*i,1,i<2?gold:i<7?wood:rust)
  }
  box(x-3,y-69,5,56,wood);r(x-2,y-68,1,53,sand);
  for(let i=0;i<47;i++){
   const z=round(.64*i+4*sin(i*.088));
   r(x-z-5,y-64+i,z+1,2,ink);r(x-z-4,y-64+i,z,1,i<2||i>44?cream:i%18<6?swatch:white);
   if(i<9)continue;
   const m=round(.8*(i-8)+sin(i*.11)*4);
   r(x+4,y-64+i,m+1,2,navy);r(x+4,y-64+i,m,1,i<38?cream:swatch)
  }
  for(let i=0;i<17;i++)r(x+3+i,y-69+i*.22,1,8-i*.43,swatch);
  sails.push([x,y])
 }
 for(const a of [[5,44,0],[11,48,1],[40,38,2],[48,54,1],[92,55,0],[99,37,2],[130,42,0],[88,80,1],[53,82,2],[3,76,0]])boat(px(a[0]),py(a[1]),a[2]);
 // Draw a coarse polygon one scan line at a time to keep sharp edges on
 // the slanted glass, paper kites, folded envelopes and striped awnings.
 function panel(points,k){
  const ys=points.map(p=>p[1]);
  for(let v=min(...ys);v<=max(...ys);v++){
   const hits=[];
   for(let i=0;i<points.length;i++){
    const [x,y]=points[i],[u,b]=points[(i+1)%points.length];
    if((y<=v&&v<b)||(b<=v&&v<y))hits.push(x+(u-x)*(v-y)/(b-y))
   }
   if(hits.length)r(min(...hits),v,max(...hits)-min(...hits)+1,1,k)
  }
 }
 function stage(tx,ty,a,b){
  mark(tx-a,ty-b,tx+a,ty-1,0);
  const x=px(tx),y=py(ty)-10,w=a*16+7;
  oval(x,y+4,w+5,11,leaf);oval(x,y,w+3,12,ink);oval(x,y,w+1,10,wood);
  oval(x,y-4,w+1,10,cream);oval(x,y-6,w,9,navy);oval(x,y-6,w-6,7,blue);
  trim(x-16,y,32,6);trim(x-19,y+5,38,4);return [x,y]
 }
 // The workshop's kite doubles as the windsock for the island mail.
 {
  const [x,y]=stage(20,25,2,2);
  box(x-29,y-20,57,15,wood);trim(x-32,y-9,64,6);
  for(const k of [-24,24]){
   trim(x+k-3,y-32,6,25);rim(x+k,y-32,5,5,navy)
  }
  box(x-21,y-35,42,18,oak);
  for(let j=-19;j<=19;j+=4)r(x+j,y-34,3,16,j%3?cream:wheat);
  for(const d of [-1,1]){
   box(x-22,y-50,44,4,red);line(x+24*d,y-34,x+22*d,y-47,rust,3)
  }
  r(x-20,y-49,41,1,cream);rim(x,y-47,7,7,navy);flare(x,y-47,4,gold);
  for(let i=0;i<47;i++){
   const f=i/47;
   r(x+21*sin(f*PI)-1,y-32-i,2,2,white)
  }
  const u=x-5,v=y-91;
  for(let j=0;j<2;j++){
   let a=u,b=v+14;
   for(let i=1;i<=42;i++){
    const h=u+sin(i*.115)*(j+1)*8+i*(j?.8:1.2),k=v+14+i*.6+sin(i*.2+j)*2;
    line(a,b,h,k,ink,4);line(a+1,b+1,h+1,k+1,j?fire:pink,2);a=h;b=k
   }
  }
  for(const d of [-1,1]){
   panel([[u,v-35],[u+38*d,v-4],[u,v+34]],ink);
   panel([[u,v-32],[u+34*d,v-4],[u,v+31]],d===1?fire:pink);
   panel([[u,v+28],[u+33*d,v-3],[u,v-12]],d===1?purple:rose);
   line(u+d*34,v-4,u,v-13,cream,2);line(u,v-27,u+27*d,v-5,white,2);
   line(u,v+22,u+24*d,v,cream,2)
  }
  line(u,v-35,u,v+30,wheat,2);rim(u,v-4,10,10,grape);flare(u,v-4,8,cream);
  lights.push([u,v-4,'sun'])
 }
 // The tide telescope tilts downward into the reflected sky. Cross
 // sections widen towards the turquoise objective glass.
 {
  const [x,y]=stage(114,26,3,3);
  for(const d of [-1,1]){
   line(x-5,y-49,x+24*d-5,y-12,ink,9);line(x-3,y-47,x+24*d-3,y-10,wood,5);
   line(x-2,y-46,x+24*d-2,y-9,gold,2);trim(x+24*d-8,y-12,16,5)
  }
  trim(x-5,y-45,10,40);rim(x,y-47,14,14,navy);
  for(let j=-43;j<=28;j++){
   const u=x+j,v=y-49+j*.55,a=j<-26?7:j<-6?11:j<15?14:18,ring=j===-42||j===-28||j===-9||j===12;
   for(let k=-a;k<=a;k++){
    const col=ring||abs(k)===a?ink:k<-a*.77?rust:k<-a*.33?gold:k<-a*.17?white:k<a*.19?wheat:k<a*.6?wood:red;
    r(u-k*.55,v+k,2,2,col)
   }
  }
  for(const d of [27,30,33])rim(x+d,y-49+d*.55,13,19,d<33?rust:navy);
  oval(x+34,y-31,10,16,blue);oval(x+36,y-34,8,12,mint);oval(x+37,y-36,4,8,foam);
  flare(x+38,y-35,5,white);rim(x-6,y-47,10,10,navy);crescent(x-6,y-47,7);
  lights.push([x+38,y-35,'moon'])
 }
 // An open-air post desk below the landing. A paper bird shares the
 // counter with the boat, so both ways of sending the letter are visible.
 {
  const [x,y]=stage(67,65,2,2);
  box(x-32,y-33,64,24,rust);trim(x-26,y-18,52,7);
  for(let j=-3;j<=3;j++)r(x+8*j,y-29,4,9,wood);
  rim(x,y-16,6,6,red);flare(x,y-16,3,white);trim(x-38,y-37,76,8);
  for(const d of [-1,1]){
   box(x+32*d-3,y-64,6,54,wood);r(x+32*d-2,y-64,2,48,wheat);
   lantern(x+40*d,y-49)
  }
  trim(x-40,y-67,80,6);
  for(let i=-4;i<=4;i++)oval(x+i*8,y-59,4,4,i%2?blush:fire);
  const u=x-14,v=y-40;
  panel([[u-17,v-8],[u+15,v-8],[u+8,v+1],[u-8,v+1]],navy);
  panel([[u-15,v-7],[u+13,v-7],[u+8,v],[u-8,v]],foam);
  panel([[u-7,v-6],[u,v-17],[u+4,v-6]],white);
  panel([[x+2,y-53],[x+26,y-47],[x+11,y-39]],pink);
  panel([[x+8,y-41],[x+18,y-53],[x+26,y-46],[x+19,y-47]],cream);
  lights.push([x,y-16,'star'])
 }
 // A crescent weathervane, tea steam and the reflection in a round bay window.
 {
  const [x,y]=stage(36,67,3,4);
  box(x-45,y-62,90,55,rust);r(x-42,y-57,84,46,sand);
  for(let d of [-1,1]){
   trim(x+d*41-3,y-56,6,49);windowAt(x+d*28,y-40,17);trim(x+d*27-12,y-22,24,6);
   shrubsAt(x+d*26,y-13,1)
  }
  box(x-15,y-44,30,41,oak);r(x-12,y-40,24,35,wood);r(x-10,y-38,20,18,cream);
  r(x-1,y-40,2,35,rust);r(x-11,y-29,22,2,rust);r(x+6,y-16,3,3,wheat);
  trim(x-33,y-86,11,29);trim(x-36,y-88,17,6);smoke.push([x-28,y-88]);
  canopy(x,y-62,51,2);
  for(let i=-6;i<=6;i++){
   r(x+i*8-4,y-54,8,6,i%2?blush:fire);oval(x+i*8,y-48,4,4,i%2?blush:fire)
  }
  rim(x,y-64,17,17,navy);crescent(x,y-64,13);
  for(let d of [-1,1])lantern(x+d*49,y-37)
 }
 // Dawn Watch's brass railing surrounds a slowly turning model of the sky.
 {
  const [x,y]=stage(103,72,3,3);
  for(let k=-3;k<=3;k++){
   const u=x+k*13,v=y-11+round(k*k*.68);
   trim(u-2,v-21,4,20);rim(u,v-21,3,3,blue);
   if(k<3)line(u,v-20,u+13,y-31+round((k+1)**2*.68),gold,2)
  }
  trim(x-24,y-20,48,8);trim(x-14,y-32,28,12);
  rim(x,y-54,31,31,navy);rim(x,y-54,21,21,grape);rim(x,y-54,14,14,navy);
  flare(x,y-54,12,white);light(x,y-54,37,'#ffe17575')
 }
 // Small garden landmarks keep each quarter distinct at walking scale.
 function pennants(ax,ay,bx,k){
  const a=px(ax),b=px(bx),y=py(ay);
  for(const x of [a,b]){
   box(x-2,y-43,4,43,wood);r(x-1,y-41,1,40,sand);rim(x,y-44,2,2,gold)
  }
  for(let u=0;u<b-a;u++){
   const v=y-42+round(13*sin(PI*u/(b-a))),j=u%14;
   r(a+u,v,1,2,oak);r(a+u,v,1,1,sand);
   if(j>1)r(a+u,v+2,1,10-abs(8-j)*1.5,[fire,cream,k,gold][floor(u/14)%4])
  }
 }
 for(const a of [[9,32,11,rose],[26,47,29,aqua],[15,63,17,lilac],[37,73,44,pink],[70,67,75,fire],
 [105,78,109,aqua],[123,73,127,fire],[112,51,117,pink],[110,34,115,lilac],[124,24,128,mint]])pennants(...a);
 function pond(tx,ty,a,k){
  const x=px(tx),y=py(ty)-7;
  mark(tx-1,ty-1,tx+1,ty,0);
  oval(x,y+5,a+3,16,leaf);rim(x,y+1,a,13,wood);rim(x,y-4,a,12,blue);
  oval(x,y-5,a-4,9,aqua);oval(x,y-6,a-9,6,mint);
  for(let j=-1;j<=1;j++){
   const u=x+13*j;
   for(let z=-7;z<=7;z++){
    const v=y-18+(j?10:0);
    r(u+z,v+2*abs(z)-16,1,15-abs(z),ink);
    r(u+z,v+2*abs(z)-14,1,12-abs(z),z<0?k:mist);
    r(u+z,v+2*abs(z)-14,1,1,z<0?white:blush);
    r(u+z,v+abs(z)-1,1,6-abs(z),z<0?purple:grape)
   }
   flare(u-1,y-29+(j?10:0),2,white)
  }
  light(x,y-23,38,k+'75')
 }
 for(const a of [[8,29,22,blush],[24,50,21,foam],[15,64,21,pink],[41,72,23,blush],
 [74,74,25,foam],[98,66,19,pink],[125,66,19,foam],[113,42,23,blush],[125,28,27,mint]])pond(...a);
 for(const [tx,ty] of [[18,26],[22,26],[17,43],[23,49],[8,68],[21,67],[31,71],[43,70],[64,66],[70,66],
 [97,70],[108,70],[121,67],[128,68],[108,48],[120,48],[109,27],[118,27]]){
  const x=px(tx),y=py(ty);oval(x,y,6,2,leaf);
  trim(x-2,y-31,4,30);trim(x-5,y-7,10,5);lantern(x,y-36)
 }
 c.putImageData(page,0,0);
 for(const [x,y,a,k] of glows){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }
 for(let i=0;i<W*H;i++)if(!pass[i])blocked.add(i%W+','+floor(i/W));
 const water=([x,y])=>!pass[floor(y/16)*W+floor(x/16)];
 core.surf=core.surf.filter(([x,y])=>water([x+offset,y]));
 core.cv.width=1;core.cv.height=1;
 return {W,H,cv,blocked,decor:[],open,core,offset,sparkles:sparkles.filter(water),falls,petals,bridges,wheels,smoke,sails,lights}
}
function drawStarIsles(c,t,state={},map=world){
 const {round,sin,cos,PI}=Math,r=pencil(c),white='#fffce4',gold='#ffd760',foam='#ccffee',mint='#7af2d8';
 c.save();c.translate(map.offset,0);drawStarfall(c,t,state,map.core);c.restore();
 const screen=c.canvas===surface;
 const visible=screen?(x,y)=>x>cameraX-96&&x<cameraX+surface.width+96&&y>cameraY-96&&y<cameraY+surface.height+96:()=>true;
 for(const [x,y,p] of map.sparkles)if(visible(x,y)){
  const z=sin(p+t/720);
  if(z>.33){
   const a=round(z*3);r(x-a,y,2*a+1,1,white);r(x,y-a,1,2*a+1,foam)
  }
 }
 for(const [x,y] of map.falls)if(visible(x,y)){
  for(let j=0;j<12;j++){
   r(x+2*j-11,y+(t*.059+j*11)%31,1,3+j%4,white);
   r(x+2*j-11+4*sin(t/360+j),y+35+sin(t/290+j)*3,3,2,white)
  }
 }
 for(const [x,y] of map.bridges)if(visible(x,y)){
  const f=sin(t/650+x*.025+y*.03);
  if(f>.15){r(x-5,y,11,1,white);r(x,y-7,1,15,white)}
 }
 for(const [x,y,k] of map.petals)if(visible(x,y))for(let i=0;i<4;i++){
  const p=((x+y+t)/4200+i*.25)%1;
  r(x+25*sin(p*10+i*2)+p*11,y-65+77*p,3,2,k)
 }
 for(const [x,y] of map.smoke)if(visible(x,y))for(let j=0;j<5;j++){
  const p=(t/2350+j*.2+x*.21)%1,a=round(p*4)+1;
  if(p<.89)r(x+sin(p*9)*3+p*8-a,y-p*34,2*a,2*a,p<.56?'#fff4cc99':'#fff5ff52')
 }
 for(const [x,y] of map.sails)if(visible(x,y))for(let j=0;j<6;j++){
  const q=sin(t/650+j+x);r(x+q*6+(j%2?4:-27),y+4+j*2,19,1,q>.2?mint:'#48a8cc')
 }
 for(const [x,y,k] of map.wheels)if(visible(x,y)){
  for(let j=0;j<4;j++){
   const u=t/1700+x+j*PI/2,dx=cos(u),dy=sin(u);
   for(let i=0;i<42;i++){
    const a=x+i*dx,b=y+i*dy;
    r(a-1,b-1,3,3,'#192347');r(a,b,1,1,gold);
    if(i>11)for(let d=1;d<=9;d++){
     const col=d===9||i===41?'#192347':d===8?gold:i%9<2?['#e9707a','#5ccdd5','#c76fce'][k]:white;
     r(a-d*dy,b+d*dx,2,2,col)
    }
   }
  }
  r(x-4,y-4,9,9,gold);r(x-2,y-2,5,5,'#a65c46')
 }
 for(const [x,y,key] of map.lights)if(visible(x,y)){
  const on=state.keys?.includes(key),a=2+round(2*sin(t/420));
  r(x-a,y,2*a+1,1,white);r(x,y-a,1,a*2+1,white);
  if(on)for(let j=0;j<5;j++){
   const q=t/900+j*1.257;r(x+15*cos(q),y+17*sin(q),3,2,j%2?gold:mint)
  }
 }
 const u=px(103),v=py(72)-64;
 if(visible(u,v))for(let j=0;j<3;j++){
  const a=t/(980+j*620)+j*2.72;
  const x=u+cos(a)*(12+9*j),y=v+sin(a)*(12+9*j);
  r(x-3,y-3,7,7,'#192347');r(x-2,y-2,5,5,[gold,mint,'#f69cde'][j]);r(x-1,y-1,2,2,white)
 }
}
