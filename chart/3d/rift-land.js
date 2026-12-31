'use strict';
// Route 13. The aqueduct from the Undersea runs down the centre. Each
// spur returns to its own side of a gate, even with nine gates closed.
function buildCinderfallRift(){
 const W=240,H=112,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {max,min,abs,floor,round,sin,cos,sqrt,PI}=Math,tau=PI*2;
 const rand=prng(1387261),pick=n=>floor(rand()*n),route=x=>roadY(12,x);
 const blocked=new Set(),post={x:226,y:39};
 const rift={lamps:[],steam:[],falls:[],embers:[],drops:[],wheels:[],signals:[]};
 // Signed distances on a two-pixel grid. The art, the collision map and
 // the ledges at the changing waterline all use the same geometry.
 const stride=w>>1,at=(x,y)=>(x>>1)+(y>>1)*stride;
 const layer=()=>new Int8Array(stride*(h>>1)).fill(-127);
 const rock=layer(),trail=layer(),bridge=layer();
 function stroke(field,width,pts){
  for(let j=2;j<pts.length;j+=2){
   const x=px(pts[j-2]),y=py(pts[j-1]),u=px(pts[j]),v=py(pts[j+1]);
   const dx=u-x,dy=v-y,inv=1/(dx*dx+dy*dy||1),pad=width+22;
   const l=max(0,min(x,u)-pad)&~1,r=min(w,max(x,u)+pad);
   const top=max(0,min(y,v)-pad)&~1,bottom=min(h,max(y,v)+pad);
   for(let Y=top;Y<bottom;Y+=2)for(let X=l;X<r;X+=2){
    const f=min(1,max(0,((X-x)*dx+(Y-y)*dy)*inv)),a=X-x-f*dx,b=Y-y-f*dy;
    const index=at(X,Y);
    field[index]=max(field[index],round(width-sqrt(a*a+b*b)))
   }
  }
 }
 const spur=(width,...points)=>{stroke(rock,width,points);stroke(trail,19,points)};
 const pad=(x,y,r)=>stroke(rock,r,[x,y,x,y]);
 // Pressure lock. A vent rim and the long loop round the old sluice.
 spur(42,6,route(6),6,39,4,32,10,24,4,16,8,9,15,16,15,25,10,24);
 spur(33,10,24,16,39,6,39);
 spur(46,8,route(8),7,72,3,81,5,96,12,101,16,91,12,86,7,72);
 spur(31,5,96,12,86,16,76,7,72);
 // Glass terraces with a split viaduct on the south shore.
 spur(47,33,route(33),31,39,24,29,28,16,36,25,40,39,31,39);
 spur(32,28,16,38,10,40,18,36,25,31,39);
 spur(36,25,route(25),25,74,34,86,29,96,24,87,25,74);
 spur(42,39,route(39),39,74,34,86,40,99,29,96);
 // Ash post, north switchback and the crescent out by the slag heap.
 spur(42,52,route(52),48,37,58,24,52,16,60,10,65,15,65,29,58,24);
 spur(37,48,37,64,39,64,29);
 spur(40,58,route(58),55,72,48,84,53,96,60,86,55,72);
 spur(35,55,72,64,79,64,99,58,101,53,96);
 // Switchyard. Twin tracks meet at the lower turntable.
 spur(38,76,route(76),79,39,72,30,76,16,84,25,88,39,79,39);
 spur(33,76,16,84,16,84,25,79,39);
 spur(36,75,route(75),75,68,82,86,77,96,72,86,75,68);
 spur(44,75,68,88,68,88,86,82,86,88,96,77,96);
 // Cooling mill with a narrow millrace running down either side.
 spur(40,107,route(107),112,39,106,24,100,16,96,24,98,39,112,39);
 spur(32,100,16,110,10,112,17,106,24,98,39);
 spur(46,100,route(100),103,72,97,80,101,96,108,86,103,72);
 spur(32,103,72,112,72,112,97,101,96);
 // Bell mould. Wide circular lip with a short way to the foundry floor.
 spur(41,127,route(127),127,39,121,32,124,16,133,12,136,18,132,25,127,39);
 spur(30,124,16,132,25,136,39,127,39);
 spur(43,123,route(123),120,70,124,80,130,86,125,96,120,90,124,80);
 spur(36,135,route(135),136,77,130,86,136,96,132,102,125,96);
 // Lost carriage. The old track has collapsed around an intact loop.
 spur(38,148,route(148),147,39,154,24,148,16,157,8,160,18,160,39,147,39);
 spur(32,147,39,144,28,148,16);
 spur(45,149,route(149),151,72,156,86,149,96,144,86,151,72);
 spur(34,151,72,160,78,160,98,149,96);
 // Rescue platform and its second gantry above an open channel.
 spur(40,172,route(172),175,39,169,27,172,16,180,25,184,39,175,39);
 spur(30,172,16,181,11,185,17,180,25,175,39);
 spur(45,173,route(173),169,74,178,86,173,96,168,88,169,74);
 spur(33,169,74,183,74,184,97,173,96);
 // Signal tower, high aerial ridge and the return via the furnace vent.
 spur(42,195,route(195),195,39,202,24,196,16,192,28,195,39,208,39,202,24);
 spur(33,196,16,204,10,208,15,208,29,202,24);
 spur(43,201,route(201),199,72,194,78,197,96,204,86,199,72);
 spur(31,199,72,208,72,208,99,197,96);
 // Two bell galleries look over the lift into Emberdeep.
 spur(46,223,route(223),226,39,220,39,216,24,220,16,228,25,232,39,226,39);
 spur(35,220,16,231,10,235,16,228,25,220,39);
 spur(42,220,route(220),218,72,226,86,221,96,216,88,218,72);
 spur(41,232,route(232),234,70,226,86,234,96,221,96);
 const sites=[],shelters=[];
 for(let n=0;n<10;n++){
  const x=10+24*n,y=n%2?86:24,b=n%2?39:72;
  sites.push([x,y]);shelters.push([x-3,b]);
  pad(x,y-2,85);pad(x-3,b-1,70);pad(x+2,n%2?25:86,55);
  pad(x-6,16,49);pad(x+6,39,49);pad(x-5,96,47)
 }
 pad(234,70,59);
 const spine=[];
 for(let x=4;x<=235;x++)spine.push(x,route(x));
 stroke(bridge,40,spine);
 // No adjacent shoulders between zones. Each crossing can only use the
 // aqueduct, where the gate and its trainer are visible.
 for(let n=0;n<9;n++){
  const a=px(20+24*n);
  for(let y=0;y<h;y+=2)for(let x=a-12;x<=a+12;x+=2)rock[at(x,y)]=trail[at(x,y)]=-127
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const j=at(px(x),py(y));
  if(rock[j]<12&&bridge[j]<6)blocked.add(x+','+y)
 }
 function exclude(list,a,b){
  for(const [x,y] of list)for(let u=x-a;u<=x+a;u++)for(let v=y-b;v<y;v++)blocked.add(u+','+v)
 }
 exclude(sites,2,5);exclude(shelters,1,3);
 const ink='#110e2b',coal='#231932',night='#252043',slate='#45345a',iron='#674764',dust='#a16d78',clay='#ce8466',
  ice='#cbf8ff',white='#fffdda',cream='#ffeb9a',gold='#ffc246',bronze='#853d3a',copper='#e67a32',rust='#542435',
  sea='#184264',teal='#16788b',jade='#10b0b2',aqua='#61f7df',sky='#52baf0',lilac='#c192f6',grape='#52317d',
  red='#b52642',coral='#ff5541',pink='#ff9a89';
 // Cache the terrain in one bitmap. Position independent light, soot and
 // masonry are painted once, leaving only moving particles for each frame.
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer);
 const bytes=new Uint8Array(4),word=new Uint32Array(bytes.buffer),cache=Object.create(null),lights=[];
 function rgb(k){
  const n=parseInt(k.slice(1),16);
  bytes[0]=n>>>16;bytes[1]=n>>>8;bytes[2]=n;bytes[3]=255;
  return cache[k]=word[0]
 }
 const palette=list=>list.map(rgb);
 function r(x,y,a,b,k){
  const l=max(0,round(x)),right=min(w,round(x+a)),bottom=min(h,round(y+b));
  if(right<=l)return;
  const value=cache[k]??rgb(k);
  for(let j=max(0,round(y));j<bottom;j++)pixels.fill(value,j*w+l,j*w+right)
 }
 function box(x,y,a,b,k,border=ink){r(x-1,y-1,a+2,b+2,border);r(x,y,a,b,k)}
 function line(x,y,u,v,k,d=1){
  const len=max(1,round(abs(u-x)),round(abs(v-y)));
  for(let i=0;i<=len;i++)r(x+(u-x)*i/len-(d>>1),y+(v-y)*i/len-(d>>1),d,d,k)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const z=round(a*sqrt(1-j*j/((b+.35)**2)));
   r(x-z,y+j,z*2+1,1,k)
  }
 }
 function ring(x,y,a,b,k,d=1,lo=0,hi=tau){
  const len=round((hi-lo)*max(a,b)*1.3);
  for(let i=0;i<=len;i++){
   const angle=lo+(hi-lo)*i/len;
   r(x+a*cos(angle)-(d>>1),y+b*sin(angle)-(d>>1),d,d,k)
  }
 }
 function glow(x,y,a,k){lights.push([x,y,a,k])}
 const wave=Float32Array.from({length:1024},(_,i)=>sin(i*PI/512)),s=n=>wave[n&1023];
 const crack=['#130f2c','#261436','#3b1637','#631639','#991f39','#d52c30','#fc4f23','#ff841e','#ffc636','#fff094'];
 const lava=palette(crack),cliff=palette([ink,night,slate,iron,'#98506a','#d85f50','#ff974b',cream]);
 const rockTop=[
  [ink,night,'#2a3453','#3b4861','#596584','#92a1ac',aqua],
  [ink,'#201b3c','#342d59','#474264','#625785','#8488b7',lilac],
  [ink,'#301b37','#52283e','#773947','#9c5150','#c57150',gold],
  [ink,'#231834','#41213f','#5e324c','#81445b','#b97072',pink],
  [ink,'#112a41','#20415a','#2a5b70','#30768a','#57a9a6',aqua],
  [ink,'#351a34','#562538','#80373a','#ae4e39','#d87942',cream],
  [ink,night,'#383058','#483863','#5d4a78','#927292',lilac],
  [ink,'#271635','#43213b','#613345','#834259','#c7655e',gold],
  [ink,'#1c2141','#272d56','#343d6e','#4f5c94','#848ac6',sky],
  [ink,'#411e38','#5a2a43','#803445','#aa4e46','#d97357',cream]
 ].map(palette);
 const padStone=palette([ink,slate,iron,'#a35e58','#bd755b','#dc935f','#efb26f','#ffd890']);
 const glass=palette([ink,night,sea,'#23768a','#389ba2','#5ac7bb','#7ae7cf','#caffe3']);
 const rail=palette([ink,night,slate,iron,dust,bronze,copper,gold,cream,teal,jade,aqua,ice]);
 // A fault snakes between narrow pillars. Dark crust floats in broken
 // eddies while the river of glass grows hotter nearer to Emberdeep.
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const k=y*w+x;
  const u=x+12*s(y*14+x*1.5)+7*s(x*7+y*4),v=y+8*s(x*11+y*5)+4*s(x*4-y*10);
  const flow=s(u*3+v*2)+.66*s(v*6-u)+.43*s(u*9-v*5)+.22*s(u*12+v*24);
  const pool=3.1+.53*s(x*.87+y*.47)+.68*s(y*2.3-x*.75)+x/w*.95;
  const shade=lava[max(0,min(9,round(pool+flow*1.83+.56*s(u*4+v*21)+pick(7)*.09)))];
  pixels[k]=pixels[k+1]=pixels[k+w]=pixels[k+w+1]=shade
 }
 function voidAt(x,y,pad=0){
  if(x<pad||y<pad||x>=w-pad||y>=h-pad)return false;
  const i=at(x,y);return rock[i]<-pad&&bridge[i]<-pad
 }
 function column(x,y,d,height,far=false){
  const shade=far?[ink,coal,night,slate,iron]:[ink,night,slate,iron,dust],top=y-height;
  if(!far)oval(x,y,d+4,5,coral);
  for(let j=-d;j<=d;j++){
   const delta=round(.4*d-.5*max(0,abs(j)-d*.38)),a=x+j;
   const q=abs(j)===d?0:j<-d*.43?2:j<d*.48?1:0;
   r(a,top+delta,1,height,shade[q]);r(a,y+delta-3,1,4,far?shade[1]:crack[5+pick(3)]);
   if(j%7===2)r(a,top+delta+1,1,height*.6,shade[q+1]);
   r(a,top-delta,1,2*delta+1,shade[2]);r(a,top-delta,1,2,shade[3]);r(a,top+delta,1,1,far?shade[3]:clay)
  }
  for(let i=0;i<d/3;i++)r(x-d*.7+pick(d),top-3+pick(7),2+pick(5),1,shade[3])
 }
 for(let j=0;j<4;j++)for(let x=0;x<w+28;){
  const a=12+pick(26);
  column(x,43+j*51+38*sin(x*.026)+pick(15),a,60+pick(58),j<3);x+=a+pick(a)
 }
 for(let i=0;i<760;i++){
  const x=pick(w),y=pick(h),d=8+pick(17);
  if(voidAt(x,y,18))column(x,y,d,20+pick(80),i%3===0)
 }
 function fall(x,y,len,d){
  const base=y+len;
  for(let i=-d;i<=d;i++){
   const a=x+i,edge=d-abs(i),f=edge<2?4:edge<5?6:7+pick(3);
   r(a,y+pick(4),1,len,crack[f]);
   for(let j=0;j<10;j++)r(a,y+pick(len),1,3+pick(12),crack[6+pick(4)])
  }
  for(let j=0;j<9;j++)oval(x-d+pick(d*2),base-5+pick(9),4+pick(8),2+pick(4),crack[6+pick(4)]);
  for(let j=0;j<23;j++)r(x-d-5+pick(d*2+10),base+4+pick(12),2+pick(7),1,crack[7+pick(3)]);
  glow(x,base-8,d*2.8,coral);rift.falls.push([x,y,len,d])
 }
 for(let n=0;n<9;n++){
  const x=px(20+24*n);
  // Channels run down the centres of the gate fissures.
  fall(x,0,175+pick(97),21+pick(12));
  for(const y of [py(34),py(70)]){
   column(x,y+14,17,46);fall(x,y,120+pick(78),9)
  }
 }
 for(let i=0;i<6200;i++){
  const x=pick(w),y=pick(h);
  if(!voidAt(x,y,12))continue;
  r(x,y,pick(7)+1,1,i%3?coral:gold);
  if(i%7===0)rift.embers.push([x,y])
 }
 // A pair of overhead tram lines cross the fault behind the terraces.
 // The cables vanish behind tall basalt. The lower run carries ore.
 function cable(x,y,u,v,sag,col){
  const distance=max(abs(u-x),abs(v-y));
  for(let j=0;j<=distance;j++){
   const f=j/distance,a=x+(u-x)*f,b=y+(v-y)*f+4*sag*f*(1-f);
   r(a,b,2,3,ink);r(a,b,2,1,col)
  }
 }
 function tram(x,y,paint){
  for(const d of [-1,1]){
   oval(x+d*6,y,3,3,ink);r(x+d*6-1,y-1,3,2,gold);
   line(x+d*6,y+1,x,y+9,ink,2)
  }
  box(x-1,y+5,3,9,copper);
  box(x-14,y+13,29,21,paint);r(x-13,y+14,27,7,copper);
  box(x-16,y+11,33,3,gold);box(x-13,y+33,27,3,bronze);
  for(let i=-1;i<=1;i++){
   const a=x+8*i;
   box(a-3,y+16,7,9,sea);r(a-2,y+17,5,6,aqua);r(a-2,y+17,3,6,ice)
  }
  box(x-14,y+29,29,2,gold);r(x-9,y+29,18,1,cream);
  for(const d of [-1,1])r(x+d*12-1,y+29,2,2,white)
 }
 for(let n=0;n<8;n++){
  const x=20+24*n,u=x+24;
  for(const d of [-1,1]){
   const a=px(x),b=px(u),y=py(route(x))+d*64,v=py(route(u))+d*64;
   cable(a,y,b,v,41,d===-1?gold:iron);
   cable(a,y+6,b,v+6,41,d===-1?dust:copper);
   const f=.26+pick(45)*.01;
   tram(a+(b-a)*f,y+(v-y)*f+164*f*(1-f)+6,(n+d)%3===0?teal:red)
  }
 }
 // Black glass bedrock, cut paths and the two cooling pipes that mark
 // the route through the rift. Keep the stairs flush at each junction.
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const k=y*w+x,j=at(x,y),edge=rock[j],p=trail[j],b=bridge[j];
  const above=rock[j-stride*18]??-127,span=bridge[j-stride*8]??-127;
  if(edge<-20&&b<-14&&above<0&&span<0)continue;
  const zone=min(9,floor((x+56)/384)),m=rockTop[zone];
  const wiggle=s(9*x+6*y)+s(5*x-17*y)+s(29*x+13*y)*.55;
  const rim=edge+wiggle*2.25+pick(3);
  let colour;
  if(rim>=0){
   const grain=round(3.2+.68*s(5*x-2*y)+.48*s(11*x+5*y)+.32*wiggle+pick(5)*.15);
   colour=m[rim<2?0:rim<4?1:rim<6?6:rim<9?5:max(2,min(5,grain))];
   if(p>=0){
    const path=zone===0||zone===1||zone===4||zone===8?glass:padStone;
    const joint=(x+((y>>4)%2)*12)%24===0||y%16===0;
    const shine=(x+((y>>4)%2)*12)%24===2||y%16===2;
    colour=path[p<2?0:p<4?1:p<6?6:p<8?3:joint?3:shine?6:((x>>4)+(y>>4))%4===0?4:pick(28)===0?6:5]
   }
  }else{
   const facet=round(2.3+1.1*s(x*16)+.7*s(x*7)+.45*s(4*y+13*x));
   if(above>=0||rim>-12)colour=cliff[above>=0&&above<2?6:max(0,min(5,facet))];
   if(b>-9||span>=0)colour=rail[b>-6||x%24===0?0:5]
  }
  if(b>=0){
   const seam=x%32,strip=y%16;
   const k=seam===0||strip===0?1:seam===2||strip===2?4:((x>>5)^(y>>4))%2===0?2:3;
   const railEdge=b<2?0:b<4?5:b<6?7:b<8?6:b<10?0:b<12?9:b<14?11:b<16?9:0;
   colour=rail[b>=17?k:p>2?p<7?7:k:railEdge];
   if(b>=17&&b<23&&(seam===4||seam===28))colour=rail[7]
  }
  if(colour!==undefined)pixels[k]=pixels[k+1]=pixels[k+w]=pixels[k+w+1]=colour
 }
 const sides=[-1,1];
 function tube(x,y,a,b,steel=false){
  const k=steel?[slate,iron,'#a59abc','#e5daeb']:[bronze,copper,gold,cream];
  box(x,y,a,b,k[0]);
  if(a>b){
   r(x,y+1,a,b-3,k[1]);r(x,y+1,a,b*.4,k[2]);r(x+1,y+1,a-2,1,k[3]);
   for(let i=3;i<a;i+=11)r(x+i,y+b-2,2,2,ink)
  }else{
   r(x+1,y,a-3,b,k[1]);r(x+1,y,a*.4,b,k[2]);r(x+1,y+1,1,b-2,k[3]);
   for(let i=3;i<b;i+=11)r(x+a-2,y+i,2,2,ink)
  }
 }
 function band(x,y,d,steel=false){tube(x-d,y,2*d+1,5,steel)}
 function flare(x,y,d,k){
  r(x-d,y,d*2+1,1,k);r(x,y-d,1,2*d+1,k);
  r(x-1,y-1,3,3,k);r(x,y,1,1,white)
 }
 function pin(x,y,k,d=3){
  oval(x,y,d+2,d+2,ink);oval(x,y,d+1,d+1,copper);
  oval(x,y,d,d,k);r(x-1,y-d+1,2,2,white)
 }
 function lamp(x,y,k,d=3){
  pin(x,y,k,d);glow(x,y,5*d,k)
 }
 function cavity(x,y,a,b,k=night){
  box(x,y,a,b,bronze);box(x+1,y+1,a-2,b-3,copper,gold);
  box(x+3,y+3,a-6,b-6,k);
  r(x+3,y+3,a-6,1,iron);r(x+3,y+b-4,a-6,1,bronze)
 }
 function lens(x,y,a,k,fill=night){
  oval(x,y,a+2,a+2,ink);oval(x,y,a,a,copper);oval(x-1,y-1,a-1,a-1,gold);
  oval(x,y,a-2,a-2,ink);oval(x,y,a-4,a-4,fill);
  ring(x,y,a-5,a-5,k,2,3.6,5.6);ring(x,y,a-6,a-6,k,1,.4,1.3);
  for(let j=0;j<8;j++)r(x+(a-1)*cos(j*PI/4),y+(a-1)*sin(j*PI/4),1,1,white)
 }
 function chimney(x,y,height,d=5){
  tube(x-d,y-height,2*d+1,height,true);band(x,y-height,d+3);
  oval(x,y-height,d+2,2,ink);r(x-d+1,y-height,2*d-2,1,coral);
  for(let i=12;i<height;i+=14)band(x,y-i,d+1);
  rift.steam.push([x,y-height])
 }
 function paw(x,y,k){
  for(const d of sides){
   oval(x+d*2,y-3,1,2,k);oval(x+d*5,y-1,1,1,k);oval(x+d*2,y+3,2,2,k)
  }
  oval(x,y+2,2,2,k)
 }
 function geode(x,y,size,variant){
  const shade=[[grape,lilac,'#edbaff'],[teal,aqua,ice],[red,coral,cream],[bronze,gold,cream]][variant];
  for(const a of [-1,1,0]){
   const depth=round(size*(a===0?1:.5+pick(5)*.06));
   for(let j=0;j<depth;j++){
    const d=min(1+floor(j/3),1+floor(depth*.16)),u=x+a*(3+(depth-j)*.33),v=y-depth+j;
    r(u-d-1,v,d*2+3,1,ink);r(u-d,v,d,1,shade[1]);r(u,v,d+1,1,shade[0]);r(u-d+1,v,1,1,shade[2])
   }
  }
  oval(x,y,9,2,night);
  for(let j=0;j<6;j++)r(x-9+pick(18),y-3+pick(5),2+pick(3),2,iron);
  if(size>17){glow(x,y-size*.6,19,shade[1]);rift.drops.push([x,y-size+3])}
 }
 // Cinder lilies and crystals grow in seams off the beaten path.
 function lily(x,y,k){
  oval(x,y,7,2,ink);
  for(let j=-3;j<=3;j++){
   const b=4+pick(6),u=x+j*3,v=y-b;
   line(x,y,u,v,night,3);line(x,y,u,v,teal,2);r(u-1,v-1,2,3,j%2?aqua:jade);
   if(j%3===0){r(u-2,v-3,5,3,k);r(u-1,v-4,3,3,cream);r(u,v-3,1,1,white)}
  }
 }
 const colours=[aqua,lilac,coral,gold,aqua,gold,lilac,pink,sky,cream];
 for(let i=0;i<21000;i++){
  const x=pick(w),y=pick(h),j=at(x,y),a=rock[j],f=trail[j];
  if(a<6||f>-5||bridge[j]>-16)continue;
  const n=min(9,floor((x+56)/384)),cool=[0,1,4,8].includes(n);
  if(f<-11&&i%6===0)geode(x,y,12+pick(12),n%4);
  else if(f<-9&&i%4===0)lily(x,y,cool?lilac:coral);
  else{
   const d=2+pick(4);oval(x,y,d,2,ink);
   r(x-d+1,y-2,d+1,2,i%2?slate:iron);r(x-d+1,y-2,d,1,i%3?dust:colours[n])
  }
 }
 // The pylons rise from the same brass joints on each side of the road.
 for(let n=0;n<9;n++){
  const x=px(20+24*n),y=py(route(20+24*n)),k=colours[n];
  for(const d of sides){
   const b=y+d*64;
   for(const q of sides){
    const u=x+q*19;
    line(u,b,x+q*10,y+d*37,ink,8);line(u,b,x+q*10,y+d*37,bronze,6);line(u,b,x+q*10,y+d*37,gold,2);
    tube(u-4,b-9,9,28,true);band(u,b-13,6);band(u,b+13,6)
   }
   band(x,b+7,19);band(x,b-10,19,true);
   lens(x,b,16,k);rift.wheels.push([x,b,9,n%2?1:-1,k]);
   for(const q of sides)lamp(x+q*19,b,k)
  }
 }
 // The inn signs face the road. Crosses are readable even with the name
 // tags switched off. The roof enamel follows the glass of each station.
 for(let i=0;i<10;i++){
  const [a,b]=shelters[i],x=px(a),y=py(b),cold=[0,1,4,8].includes(i);
  const cap=cold?teal:red,shine=cold?aqua:coral;
  oval(x,y-2,31,8,ink);chimney(x+17,y-36,24,3);
  cavity(x-23,y-34,47,32,night);
  for(const d of sides){
   tube(x+21*d-3,y-34,6,28);box(x+d*14-4,y-24,9,14,teal);r(x+d*14-3,y-23,7,10,gold);
   r(x+d*14-3,y-23,3,10,cream);r(x+d*14,y-23,1,11,bronze);r(x+d*14-4,y-19,9,1,bronze);
   lamp(x+d*22,y-16,gold)
  }
  box(x-7,y-25,15,21,bronze);box(x-5,y-23,11,19,teal);r(x,y-22,1,17,ink);r(x+1,y-21,3,13,jade);
  for(let j=0;j<18;j++){
   const u=16+floor(j*.57);
   r(x-u-1,y-50+j,2*u+3,1,ink);r(x-u,y-50+j,2*u+1,1,j%5===0?shine:cap)
  }
  band(x,y-33,28);band(x,y-52,17);
  lens(x,y-40,12,aqua,teal);r(x-6,y-42,13,5,white);r(x-2,y-46,5,13,white);glow(x,y-40,22,aqua);
  for(let j=0;j<3;j++){const u=7+j*2;box(x-u,y-5+j*2,2*u+1,2,j===2?iron:dust)}
 }
 function bell(x,y,d){
  ring(x,y-d,d*.4,d*.4,gold,3);
  for(let j=0;j<d*2;j++){
   const u=round(d*(.66+.34*(j/(2*d))**4)-max(0,d*.34-j));
   r(x-u-2,y+j-d,2*u+5,1,ink);r(x-u,y+j-d,2*u+1,1,bronze);
   r(x-u,y+j-d,u*1.6,1,copper);r(x-u+1,y+j-d,u,1,gold);r(x-u+2,y+j-d,2,1,white)
  }
  oval(x,y+d,d+2,4,ink);oval(x,y+d,d+1,3,gold);oval(x,y+d+1,d,2,rust);pin(x,y+d+3,cream,2)
 }
 function chain(x,y,h){
  for(let i=0;i<h;i+=7){box(x-2,y+i,5,6,iron);r(x,y+i+1,1,4,ink);r(x-2,y+i,1,4,gold)}
 }
 function wheel(x,y,a,k,d=1){lens(x,y,a,k);rift.wheels.push([x,y,a-6,d,k])}
 function coach(x,y,paint){
  for(const d of sides){lens(x+d*21,y-3,8,gold);pin(x+d*21,y-3,coral)}
  cavity(x-33,y-39,67,33,paint);tube(x-36,y-42,73,5,true);
  for(const d of sides){
   const u=x+20*d;
   cavity(u-9,y-34,19,20,teal);r(u-5,y-29,11,10,jade);r(u-5,y-29,6,9,aqua);
   line(u-5,y-22,u,y-29,ice,2);line(u-1,y-21,u+4,y-28,ice);
   r(u-1,y-30,2,12,bronze)
  }
  cavity(x-10,y-36,21,30,teal);r(x-6,y-31,12,11,jade);r(x-6,y-31,6,11,aqua);
  paw(x,y-26,white);r(x-6,y-17,13,1,ice);r(x,y-16,1,7,ink);glow(x,y-24,22,aqua)
 }
 for(let n=0;n<10;n++){
  const [a,b]=sites[n],x=px(a),y=py(b),k=colours[n];
  // A brass threshold ties the ten different machines together.
  oval(x,y-4,46,9,ink);oval(x,y-7,43,7,bronze);
  band(x,y-14,40,true);
  for(const d of sides){
   for(let j=0;j<5;j++)line(x+d*(12+4*j),y-8,x+d*(9+4*j),y-4,j%2?ink:gold,2);
   lamp(x+d*36,y-8,k,3)
  }
  if(n===0){
   for(const d of sides){
    tube(x+d*30-6,y-55,13,41,true);
    for(let j=0;j<3;j++)band(x+d*30,y-56+j*17,9);
    tube(x+d*30-3,y-68,7,11);lamp(x+d*30,y-68,aqua,3);
    rift.steam.push([x+d*30,y-65])
   }
   lens(x,y-42,31,teal,sea);
   ring(x,y-42,22,22,jade,5,.75*PI,PI*1.51);
   ring(x,y-42,22,22,gold,5,PI*1.51,PI*1.85);
   ring(x,y-42,22,22,coral,5,PI*1.85,PI*2.26);
   for(let j=0;j<=14;j++){
    const u=PI*(.75+j*1.5/14);
    line(x+cos(u)*19,y-42+sin(u)*19,x+cos(u)*24,y-42+sin(u)*24,j%2?sea:white)
   }
   line(x,y-42,x+10,y-57,ink,4);line(x,y-42,x+10,y-57,cream,2);
   pin(x,y-42,coral,4);tube(x-8,y-31,17,6);
   for(let j=0;j<3;j++)r(x-6+5*j,y-30,3,4,j===2?coral:aqua);
   glow(x,y-49,38,aqua)
  }
  if(n===1){
   for(const d of sides){
    const u=x+40*d;
    tube(u-5,y-63,11,52,true);band(u,y-66,8);lamp(u,y-71,lilac);
    cable(u,y-59,x,y-45,7,gold);cable(u,y-54,x,y-39,7,dust)
   }
   for(let j=-1;j<=1;j++){
    const u=x+j*23,v=y+(j?0:-6),col=[aqua,lilac,gold][j+1];
    cavity(u-11,v-54,23,40,grape);r(u-7,v-49,15,29,teal);r(u-6,v-48,13,20,col);
    for(let m=0;m<3;m++)line(u-6,v-41+5*m,u,v-48+5*m,ice,m===1?1:3);
    r(u-5,v-25,10,2,col);glow(u,v-38,28,col)
   }
  }
  if(n===2){
   chimney(x-32,y-15,44,4);
   for(const d of sides){
    tube(x+d*24-4,y-60,9,48);pin(x+d*24,y-59,gold)
   }
   cavity(x-30,y-60,61,40,red);
   box(x-23,y-54,47,28,cream);
   for(let j=0;j<5;j++)r(x-20,y-48+j*4,18-pick(7),2,bronze);
   r(x+1,y-51,1,22,copper);box(x+13,y-51,8,8,coral,bronze);paw(x+10,y-37,bronze);
   for(let i=0;i<11;i++){
    const u=22+i;
    r(x-u-1,y-73+i,2*u+3,1,ink);r(x-u,y-73+i,2*u+1,1,i%4===0?coral:red)
   }
   band(x,y-63,34);lamp(x,y-69,cream,4);
   box(x+26,y-32,15,22,red);r(x+28,y-29,11,3,ink);r(x+30,y-22,7,6,cream)
  }
  if(n===3){
   for(let j=-7;j<=7;j++)tube(x+j*6-1,y-37,3,18,true);
   for(const dy of [-36,-24])tube(x-44,y+dy,89,4);
   wheel(x-13,y-38,25,gold);
   box(x+13,y-38,27,10,red);band(x+26,y-42,15);
   for(let j=0;j<6;j++){
    const u=x+16+pick(20),v=y-44-pick(6);
    oval(u,v,5,5,ink);oval(u-1,v-1,3,3,j%2?slate:iron);r(u-2,v-4,4,1,dust)
   }
   for(const d of sides)pin(x+26+d*8,y-26,cream);
   tube(x+8,y-65,4,31,true);lamp(x+10,y-66,coral,4)
  }
  if(n===4){
   for(let j=-1;j<=1;j++){
    const u=x+j*25,v=y-71+abs(j)*10;
    tube(u-7,v,15,y-v-13,true);
    band(u,y-20,9);band(u,v,9);r(u-4,v+6,8,15,sea);r(u-4,v+6,4,14,aqua);
    wheel(u,v+26,13,[aqua,coral,gold][j+1],j===0?-1:1);
    rift.steam.push([u,v])
   }
   for(const d of sides)lamp(x+d*38,y-28,aqua);
   tube(x-37,y-22,75,6);glow(x,y-45,37,aqua)
  }
  if(n===5){
   for(const d of sides){
    tube(x+d*40-4,y-60,9,49,true);band(x+d*40,y-30,7);lamp(x+d*40,y-63,gold)
   }
   band(x,y-60,44);band(x,y-53,43,true);
   for(let j=-1;j<=1;j++){
    const u=x+j*25;chain(u,y-52,13);bell(u,y-34,8+j*2);
    glow(u,y-35,21,gold)
   }
   ring(x,y-58,29,20,ink,8,PI,tau);ring(x,y-58,29,20,gold,4,PI,tau);lamp(x,y-78,cream,3)
  }
  if(n===6){
   for(let j=0;j<3;j++)line(x-38,y-18+j*3,x+40,y-18+j*3,j===0?cream:iron,2);
   chimney(x-29,y-44,22,4);coach(x,y-17,red);
   for(const d of sides)lamp(x+34*d,y-40,gold);
   for(let j=0;j<4;j++)line(x+14+j*3,y-38,x+18+j*3,y-43,ink);
   rift.steam.push([x+19,y-55])
  }
  if(n===7){
   for(const d of sides){
    const u=x+37*d;
    tube(u-4,y-69,9,55,true);band(u,y-57,8);band(u,y-25,7);
    line(u,y-58,x+d*18,y-73,ink,7);line(u,y-58,x+d*18,y-73,gold,3);
    chain(x+18*d,y-64,30)
   }
   band(x,y-74,43);wheel(x,y-66,14,gold);
   cavity(x-24,y-43,49,25,teal);
   box(x-20,y-38,41,15,jade);r(x-18,y-37,37,10,aqua);
   for(let j=-1;j<=1;j++)r(x+j*10-1,y-38,3,15,sea);
   lamp(x,y-30,gold,5);glow(x,y-29,32,aqua)
  }
  if(n===8){
   for(const d of sides){
    cable(x+d*41,y-18,x+d*14,y-56,5,gold);
    tube(x+d*32-3,y-34,7,21,true);lamp(x+d*32,y-37,coral)
   }
   for(let j=0;j<35;j++){
    const d=13+round(j*.22);
    r(x-d-1,y-48+j,2*d+3,1,ink);r(x-d,y-48+j,d*2+1,1,j%21<10?red:iron);
    r(x-d+1,y-48+j,d*1.3,1,j%21<10?coral:ice)
   }
   band(x,y-49,23);band(x,y-70,18);
   cavity(x-16,y-68,33,20,teal);
   for(let j=-3;j<=3;j++)r(x-10,y-59+j*2,21,1,cream);
   flare(x,y-59,8,white);glow(x,y-59,46,gold);rift.signals.push([x,y-59]);
   lamp(x,y-77,cream,4)
  }
  if(n===9){
   for(const d of sides){
    const u=x+d*33;chain(u,y-78,51);tube(u-6,y-53,13,38,true);
    wheel(u,y-62,12,gold,d);lamp(u,y-26,aqua)
   }
   cavity(x-26,y-57,53,43,night);
   for(let j=-2;j<=2;j++){
    const u=x+j*8;
    tube(u-3,y-48,7,28);r(u-2,y-45,5,12,sea);r(u-2,y-43,3,8,aqua)
   }
   band(x,y-57,29);band(x,y-20,28);
   cavity(x-21,y-74,43,18,night);
   for(let j=0;j<5;j++)r(x-15,y-70+j*2,18+pick(8),1,gold);
   lamp(x+14,y-66,aqua);paw(x,y-31,white);
   glow(x,y-29,30,gold)
  }
  pin(x,y-7,night,6);rift.lamps.push([x,y-7,n])
 }
 for(const [x,y,d] of [[px(4),py(route(4)),-1],[px(235),py(route(235)),1],[px(post.x),py(post.y),0]]){
  oval(x,y,14,5,ink);tube(x-4,y-27,9,25);band(x,y-6,8);
  cavity(x-19,y-38,39,23,night);
  if(d){
   r(x-12,y-28,25,3,aqua);
   for(let i=0;i<7;i++)r(x+d*(6+i),y-33+i,2,13-2*i,white);
   lamp(x-22*d,y-27,gold,3)
  }else{
   box(x-13,y-34,27,15,cream);
   for(let j=0;j<3;j++)r(x-10,y-32+j*4,12-j*2,2,rust);
   paw(x+6,y-27,bronze)
  }
 }


 c.putImageData(page,0,0);
 for(const [x,y,a,k] of lights){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+'89');g.addColorStop(.46,k+'35');g.addColorStop(1,k+'00');
  c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }

 return {i:12,W,H,cv,blocked,post,decor:[],surf:[],glints:[],vents:[],falls:[],rift,rock,trail,bridge,at,sites,shelters,roadY:route}
}
function drawRiftLand(c,t){
 const {sin,cos,PI,round}=Math,art=world.rift,r=pencil(c);
 const left=cameraX-72,right=cameraX+surface.width+72,top=cameraY-74,bottom=cameraY+surface.height+74;
 const visible=(x,y)=>x>=left&&x<right&&y>=top&&y<bottom;
 const ink='#110e2b',white='#fffdd7',gold='#ffcd47',aqua='#52ffdf';
 if(reduced)t=0;
 for(const [x,y,len,d] of art.falls)if(x>left&&x<right&&y+len>top&&y<bottom){
  for(let i=0;i<24;i++){
   const u=x-d+3+((i*23)%(d*2-6)),v=y+(i*41+t*.097)%(len-15);
   r(u,v,2,4+(i%5)*2,i%2?'#fff7a5':'#ff701c')
  }
  for(let i=0;i<9;i++){
   const f=(i/9+t*.00083)%1;
   r(x+(i-4)*(2+f*4),y+len-72*f*(1-f),2,2+i%3,i%3?gold:white)
  }
 }
 for(const [x,y] of art.embers)if(visible(x,y)){
  const f=(x*.021+y*.137+t/1970)%1,a=x+7*sin(f*8+x),b=y-f*48;
  r(a-2,b-2,5,5,'#ff793d4b');r(a,b,1,3,f<.5?white:gold)
 }
 for(const [x,y] of art.drops)if(visible(x,y)){
  const pulse=sin(t/377+x*.17+y*.11);
  if(pulse>.55){
   const d=round(10*(pulse-.54));
   r(x-d,y,2*d+1,1,white);r(x,y-d,1,2*d+1,'#b9fffb')
  }
 }
 for(const [x,y] of art.steam)if(visible(x,y)){
  for(let i=0;i<9;i++){
   const f=(t/2170+i/9+y*.007)%1,a=x+8*sin(f*6+x)*f,b=y-f*52,d=2+round(f*6);
   const col=f<.3?'#d9fffe78':f<.74?'#d4d5ef47':'#eeccdf1e';
   r(a-d,b-d+2,d*2+1,d*2-3,col);r(a-d+2,b-d,d*2-3,d*2+1,col)
  }
 }
 for(const [x,y,a,d,k] of art.wheels)if(visible(x,y)){
  for(let i=0;i<6;i++){
   const angle=t*d*.00072+i*PI/3,u=cos(angle),v=sin(angle);
   for(let j=3;j<a;j++)r(x+u*j-1,y+v*j-1,3,3,j>a-4?k:'#ad633c');
   r(x+a*u-1,y+a*v-1,3,3,gold);r(x+a*u,y+a*v,1,1,white)
  }
  r(x-4,y-4,9,9,ink);r(x-3,y-3,7,7,gold);r(x-1,y-1,3,3,white)
 }
 for(const [x,y] of art.signals)if(visible(x,y)){
  const dir=sin(t/1410);
  for(let i=0;i<33;i++)r(x+2*i*dir,y-i*.38,3,2+i*.21,'#fff8bb25')
 }
 const step=progress.roads.rift?.step||0;
 for(const [x,y,n] of art.lamps)if(visible(x,y)){
  const k=n<step?aqua:n===step?gold:'#ef5f65';
  r(x-5,y-3,11,7,k);r(x-3,y-5,7,11,k);
  if(n<step){
   for(let j=0;j<4;j++)r(x+j-4,y+j-1,2,2,ink);
   for(let j=0;j<6;j++)r(x+j-1,y+2-j,2,2,ink)
  }else if(n===step){
   const d=7+round(sin(t/313)*3);
   r(x-d,y,d*2+1,1,white);r(x,y-d,1,d*2+1,white)
  }
 }
}
