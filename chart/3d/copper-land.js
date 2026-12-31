'use strict';
// Copper Heights. The skyrail spans five ravines. A separate hiking trail
// winds up and down each ridge without ever crossing a locked bridge.
function buildCopperHeights(){
 const W=99,H=86,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const blocked=new Set(),post={x:11,y:25};
 const heights={mist:[],blades:[],steam:[],falls:[],lights:[],wires:[],kites:[]};
 const ink='#20203b',blue='#374464',steel='#65829b',pale='#c6e4e8',teal='#146677',sea='#1ba8a4',aqua='#62efe3',copper='#bb5f36',brick='#793b3b',rose='#eb7940',gold='#ffba50',sun='#fff594';
 const {floor,round,min,max,sin,cos,abs,sqrt}=Math;
 const bridges=[18,40,63,75,85],pines=[];
 function box(x,y,a,b,color,edge=ink){
  r(x-1,y-1,a+2,b+2,edge);r(x,y,a,b,color)
 }
 function oval(x,y,a,b,color){
  for(let j=-b;j<=b;j++){
   const u=round(a*sqrt(1-(j/(b+.3))**2));
   r(x-u,y+j,u*2+1,1,color)
  }
 }
 function line(x,y,u,v,color,size=1){
  const n=max(abs(x-u),abs(y-v),1);
  for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,size,size,color)
 }
 function wall(a,b,u,v){
  for(let y=b;y<b+v;y++)for(let x=a;x<a+u;x++)blocked.add(x+','+y)
 }
 // Distance to the cliff edge and trail centre are sampled every two pixels.
 const stride=w/2,bank=new Int16Array(stride*h/2).fill(-140),tread=new Int16Array(bank.length).fill(-140);
 const cell=(x,y)=>(x>>1)+(y>>1)*stride;
 function path(radius,width,points){
  for(let j=1;j<points.length;j++){
   const [x1,y1]=points[j-1],[x2,y2]=points[j],a=px(x1),b=py(y1),u=px(x2),v=py(y2),dx=u-a,dy=v-b;
   const d=1/(dx*dx+dy*dy||1),m=radius+18;
   const left=max(0,min(a,u)-m)&~1,right=min(w,max(a,u)+m);
   const top=max(0,min(b,v)-m)&~1,bottom=min(h,max(b,v)+m);
   for(let y=top;y<bottom;y+=2)for(let x=left;x<right;x+=2){
    const k=cell(x,y),f=min(1,max(0,((x-a)*dx+(y-b)*dy)*d)),dist=sqrt((x-a-f*dx)**2+(y-b-f*dy)**2);
    bank[k]=max(bank[k],radius-dist);
    tread[k]=max(tread[k],width-dist)
   }
  }
 }
 path(82,32,[[4,49],[20,49],[36,41],[43,41],[55,47],[64,47],[84,37],[94,37]]);
 // West platform, cloud pier and the pine switchbacks.
 path(58,15,[[7,49],[7,45],[10,45],[13,41],[10,36],[5,35],[5,28],[11,25],[13,20],[10,16],[15,13]]);
 path(51,10,[[5,35],[11,31],[11,25],[6,21],[6,17],[10,16]]);
 path(56,14,[[4,49],[5,57],[10,61],[13,59],[13,55],[15,49]]);
 path(50,9,[[10,61],[12,67],[10,71],[7,68],[5,63],[5,57]]);
 // Wind farm, cable works and the southern freight loop.
 path(57,15,[[23,48],[23,37],[27,31],[27,23],[22,18],[24,12],[30,10],[34,10],[35,18],[31,22],[27,23]]);
 path(53,10,[[27,31],[33,27],[35,32],[32,40],[32,43]]);
 path(54,10,[[25,46],[23,51],[25,56],[30,55],[35,50],[35,42]]);
 path(55,14,[[25,56],[23,62],[26,67],[33,65],[35,59],[30,55]]);
 path(47,9,[[26,67],[23,74],[29,77],[34,74],[33,65]]);
 // The foundry sits below an open seam of copper. The lower trail skirts
 // the baths, with a second path behind the waterfall.
 path(62,14,[[45,42],[46,35],[50,31],[46,25],[46,15],[52,11],[57,15],[53,21],[58,26],[55,34],[58,39],[57,47]]);
 path(51,10,[[46,25],[53,21],[50,31],[55,34]]);
 path(53,13,[[45,42],[46,51],[50,54],[47,59],[47,65],[51,65],[55,60],[59,57],[58,50],[53,49],[52,45]]);
 path(57,9,[[47,65],[44,71],[48,76],[54,76],[58,71],[58,66],[55,60]]);
 path(48,11,[[50,54],[53,49]]);
 // Storm glass overlook, kite lake and the old crane yard.
 path(57,12,[[65,46],[68,40],[67,33],[68,26],[72,20],[66,13]]);
 path(42,9,[[68,26],[65,21],[66,13]]);
 path(62,12,[[68,44],[67,51],[68,55],[66,61],[69,66],[71,70],[70,74]]);
 path(52,12,[[79,40],[80,30],[78,24],[80,20],[79,15]]);
 path(53,11,[[81,39],[79,47],[81,53],[79,62],[77,68],[80,75]]);
 path(54,12,[[91,37],[89,31],[92,26],[94,20]]);
 path(58,13,[[94,37],[94,43],[90,48],[92,53]]);
 // Blue mountains and distant clouds. Fill the sky into the same buffer as
 // the cliffs, avoiding a canvas readback and thousands of tiny draw calls.
 const rgb=s=>0xff000000|(parseInt(s.slice(5),16)<<16)|(parseInt(s.slice(3,5),16)<<8)|parseInt(s.slice(1,3),16);
 const frame=c.createImageData(w,h),pixels=new Uint32Array(frame.data.buffer);
 const paints=['#566cb0','#6c87c4','#90bde1','#a1d4e9','#bde9f5','#d2f2f5'].map(rgb);
 function stripe(x,y,len,col){
  if(y>=0&&y<h&&len>0&&x+len>0&&x<w)pixels.fill(paints[col],y*w+max(x,0),y*w+min(x+len,w))
 }
 function puff(x,y,a,b,col){
  for(let j=-b;j<=b;j+=2){
   const t=round(a*sqrt(1-(j/(b+.25))**2));
   stripe(x-t,y+j,2*t,col);stripe(x-t,y+j+1,2*t,col)
  }
 }
 for(let y=0;y<h;y++){
  const f=y/h;
  pixels.fill(0xff000000|(floor(186+45*f)<<16)|(floor(129+69*f)<<8)|floor(98+47*f),y*w,(y+1)*w)
 }
 const sky=prng(513946),cloud=n=>floor(sky()*n);
 for(let tier=0;tier<8;tier++){
  const y0=tier*199+77;
  for(let i=0;i<17;i++){
   const u=i*108+cloud(30),v=y0-cloud(72),peak=92+cloud(40);
   for(let j=0;j<peak;j+=2){
    const left=round(j*.79+3*sin(j*.18)+cloud(4)),right=round(j*.95+6*sin(j*.12)+cloud(4));
    const crest=21+round(8*sin(i*.7)+cloud(4));
    for(let q=0;q<2;q++){
     stripe(u-left,v+j+q,left+right,j<crest?2:j<peak*.75?0:1);
     stripe(u-left,v+j+q,left+round(j*.15+sin(j*.19)*4),j<crest+11?5:j<peak*.75?1:2)
    }
   }
  }
  for(let i=0;i<50;i++){
   const u=i*34+cloud(60)-80,v=y0+83+cloud(47);
   for(let j=0;j<2;j++){
    const x=u+cloud(80)-40,y=v-cloud(23),a=cloud(27)+26,b=cloud(20)+14;
    puff(x,y,a,b,2);puff(x,y-4,a-2,b-1,3);
    puff(x,y-7,a-6,b-2,4);puff(x-5,y-12,a-12,b-6,5)
   }
  }
 }
 // The sky has its own seed so cloud variations never move a tree or a path.
 const rnd=prng(2138459403),pick=n=>floor(rnd()*n);
 const turf=[
  ['#1f4854','#216854','#38945e','#64b352','#acd157'],
  ['#5f493b','#8f5634','#c87b33','#e59d42','#ffd062'],
  ['#1d4153','#20605c','#24896c','#42b77e','#8de889'],
  ['#302f59','#464378','#495888','#537cad','#68bdc6']
 ];
 const stone=['#181c38','#25274b','#353057','#503864','#694061','#914e4f','#bf6443','#ed9443'];
 const sand=['#6f3a34','#af6140','#d2874c','#eaa65b','#ffca77'];
 const grass=turf.map(g=>g.map(rgb)),rock=stone.map(rgb),earth=sand.map(rgb),dark=rgb(ink);
 const zone=x=>x<288?0:x<646?1:x<1016?2:3;
 const row=Array.from({length:h/2},(_,j)=>[sin(j*.069)*5,cos(j*.17)*3,sin(j*.17)*3,cos(j*.137),sin(j*.137),sin(j*.041)*5]);
 for(let x=0;x<w;x+=2){
  const gap=min(...bridges.map(n=>abs(x-px(n)))),a=sin(x*.047),b=cos(x*.047),d=sin(x*.079),e=cos(x*.079),wave=sin(x*.15)*2+sin(x*.053)*3;
  const depth=56+round(8*sin(x*.044))+10*(1+sin((x>>3)*936)),face=floor(1.7+1.5*cos((x>>3)*543));
  let lip=-100;
  for(let y=0;y<h;y+=2){
   const k=cell(x,y),j=y*w+x,q=row[y>>1],b0=grass[zone(x)];
   const v=bank[k]=min(bank[k]+wave+q[0]+d*q[1]+e*q[2]+pick(3),gap-23+q[5]+pick(4));
   let color;
   if(v>=0){
    lip=y;
    const f=tread[k]+d*q[3]*2+e*q[4]*2+pick(3),n=a*q[4]+b*q[3]+d*q[3]+e*q[4]+rnd();
    if(v<3)color=dark;
    else if(v<7)color=b0[4];
    else if(v<12)color=b0[1];
    else if(f>-1)color=earth[f<2?0:f<5?1:n<-.5?2:n<1.45?3:4];
    else color=b0[n<-.7?1:n<.5?2:n<1.65?3:4]
   }else if(y-lip<=depth){
    const t=y-lip,level=face+1+Number((x&6)===0)+Number(t<22)+Number(t<42);
    color=rock[t>depth-4?0:t>depth-13?1:t<6?1:t<10?5:t>39&&t<44?2:level]
   }
   if(color!==undefined)pixels[j]=pixels[j+1]=pixels[j+w]=pixels[j+w+1]=color
  }
 }
 c.putImageData(frame,0,0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const d=abs(y-roadY(4,x));
  if(bridges.includes(x)?d>1:bank[cell(px(x),py(y))]<9&&!(x>=4&&x<=94&&d<=1))wall(x,y,1,1)
 }
 // Pull texture towards the edges so pickups remain legible.
 for(let n=0;n<13700;n++){
  const x=pick(w),y=pick(h),k=cell(x,y),d=bank[k],f=tread[k];
  if(d<9)continue;
  if(f>=0){
   r(x,y,3+pick(7),2,sand[2]);r(x,y,3+pick(5),1,sand[4]);continue
  }
  const a=turf[zone(x)],s=3+pick(4);
  r(x-3,y,7,2,a[1]);r(x-1,y-s,2,s+1,a[4]);r(x+2,y-s+3,2,s,a[3]);
  if(!pick(7)){r(x-1,y-s-1,4,3,[sun,'#ff8673','#beeaff','#f598ca'][pick(4)]);r(x-1,y-s-2,2,2,'#fff')}
 }
 // Pines and firs on ledges.
 const conifers=[
  [ink,'#123847','#1a534d','#1a7d59','#45ad5a','#9cd866'],
  [ink,'#4b2930','#8d362e','#bb462c','#f87a31','#ffbc42'],
  [ink,'#133247','#144555','#116468','#1f9673','#4ec879'],
  [ink,'#292550','#293767','#2b5680','#2d8b99','#78ccc0']
 ];
 function pine(x,y,s){
  pines.push([(x-8)/16,(y-12)/16,s/16]);
  const g=conifers[zone(x)];
  oval(x,y,round(s*.78),5,'#181a3e55');box(x-3,y-12,7,12,brick);r(x-2,y-12,2,11,rose);
  for(let j=0;j<3;j++){
   const u=round(s*(1-.16*j)),v=y-7-j*round(s*.72);
   for(let a=0;a<2*u;a+=2){
    const wide=max(1,round(u-a*.5+sin(a*.45)*1.2)+pick(3));
    r(x-wide-2,v-a-2,2*wide+5,2,g[0]);
    r(x-wide,v-a-2,2*wide+1,3,g[1+(a>4?1:0)]);
    r(x-wide,v-a-2,wide+1+pick(3),2,g[a>4?3:2]);
    if(a>4&&wide>1)r(x-wide,v-a-2,1+pick(wide),2,g[j===2?5:4]);
    if(a>6&&wide>5)r(x+pick(wide-3),v-a-2,3,2,g[3])
   }
  }
 }
 for(let y=60;y<h;y+=22)for(let x=12;x<w-12;x+=27){
  const u=x+pick(13),v=y+pick(10),k=cell(u,v);
  if(bank[k]<8||tread[k]>-20||tread[k-15*stride]>-17||tread[k-24*stride]>-14||!pick(4)||abs(v-py(roadY(4,u/16)))<50)continue;
  pine(u,v,12+pick(10));wall(floor(u/16),floor(v/16),1,1)
 }
 // Bridges use the continuous rail grade, with the collision mask rounded
 // to the nearest tile. Short, flat platforms at each terminus.
 const grade=x=>{
  const a=x/16-.5;
  return py(49-(min(16,max(0,a-20))-min(12,max(0,a-43))+min(20,max(0,a-64)))/2)
 };
 function girder(x,y,u,v){
  box(x,y,u,v,brick);r(x,y,u-1,v-1,copper);
  if(u>v)r(x,y,u,2,gold);else r(x,y,2,v,gold);
  r(x+2,y+2,2,2,ink);r(x+u-4,y+v-4,2,2,ink)
 }
 function lamp(x,y){
  box(x-4,y-5,9,12,rose);r(x-3,y-4,7,8,gold);r(x-2,y-4,4,7,sun);
  box(x-5,y-8,11,3,blue);r(x-2,y-11,5,3,gold);
  heights.lights.push([x,y])
 }
 for(const a of bridges){
  const x=px(a),u=x-58;
  // Copper lattice, abutments and a slung service walkway.
  for(let j=0;j<=4;j++){
   const p=u+29*j,q=grade(p);
   if(j===0||j===4){
    girder(p-6,q+23,14,53);girder(p-10,q+26,22,9);
    for(let n=0;n<3;n++)box(p-8,q+42+n*10,18,4,blue)
   }
   if(j<4){
    const v=grade(p+29);
    for(const [b,d] of [[33,57],[57,33]]){
     line(p-2,q+b,p+27,v+d,ink,6);line(p-1,q+b+1,p+28,v+d+1,rose,3)
    }
   }
  }
  for(let j=0;j<=116;j+=4){
   const p=u+j,v=grade(p);
   r(p,v-31,4,66,ink);r(p,v+31,4,3,brick);r(p,v-29,4,58,j%8?rose:copper);
   r(p,v-29,1,58,brick);r(p+1,v-28,1,57,gold);
   r(p,v+57,4,6,ink);r(p,v+58,4,2,rose)
  }
  for(const s of [-1,1]){
   for(let j=0;j<=116;j++){
    const p=u+j,q=grade(p)+s*27;
    if(!(j%12))r(p,q-9,2,11,ink);
    r(p,q-12,1,4,ink);r(p,q-11,1,2,gold)
   }
   for(const j of [0,116]){
    const p=u+j,q=grade(p)+s*27;
    girder(p-3,q-21,8,22);box(p-5,q-11,12,4,blue);lamp(p,q-29)
   }
  }
 }
 for(const [a,b] of [[2,9],[88,96]]){
  const y=py(roadY(4,a));
  for(let j=a*16;j<=b*16+8;j+=6){
   r(j,y-37,6,76,ink);r(j,y-34,5,68,pick(2)?'#cc7848':'#b06547');
   r(j+1,y-34,1,67,'#eea762');
   for(const d of [-1,1])r(j+2,y+d*30,2,2,brick)
  }
  for(const d of [-1,1])girder(a*16,y+d*35,(b-a)*16+14,5)
 }
 // Two polished rails with brass clips and irregular stone ballast.
 for(let x=px(2);x<px(96);x+=2){
  const y=grade(x);
  r(x,y-14,2,27,pick(3)?'#704549':'#854f40');
  if(x%6===0){
   r(x,y-15,4,30,ink);r(x+1,y-15,3,30,brick);r(x+1,y-14,1,26,copper)
  }
  for(const d of [-1,1]){
   const v=y+d*9;
   r(x,v-2,2,6,ink);r(x,v-1,2,3,steel);r(x,v-1,2,1,pale);
   if(!(x%12))r(x,v+2*d,3,2,gold)
  }
 }
 // Double overhead lines. Their travelling lights follow the cable sag.
 let last;
 for(const a of [4,14,22,32,38,43,52,60,68,78,87,94]){
  const x=px(a),y=grade(x)-34;
  if(last){
   const [u,v]=last;
   for(let j=u;j<=x;j++){
    const f=(j-u)/(x-u),q=v+(y-v)*f+54*f*(1-f);
    r(j,q-41,1,3,ink);r(j,q-40,1,1,gold);r(j,q-33,1,2,ink);
    if(j%31===0)r(j,q-41,1,9,brick)
   }
   heights.wires.push([u,v,x,y])
  }
  last=[x,y];
  box(x-5,y-10,11,11,blue);girder(x-3,y-39,7,31);box(x-8,y-35,17,4,blue);
  for(const d of [-1,1]){
   for(let i=0;i<3;i++)box(x+d*6-2,y-44+3*i,5,2,aqua,teal)
  }
  r(x-2,y-40,5,11,steel);lamp(x,y-42)
 }
 function train(a,b,dir){
  const x=px(a),y=py(b);
  c.save();c.translate(x,y);c.scale(dir,1);
  oval(0,-2,70,8,'#14132999');box(-70,-9,137,7,blue);r(-70,-9,137,2,pale);
  for(let i=-51;i<=49;i+=25){
   oval(i,-12,12,12,ink);oval(i,-12,10,10,copper);oval(i,-12,8,8,blue);
   for(let n=0;n<8;n++)line(i,-12,i+cos(n*.785)*9,-12+sin(n*.785)*9,rose,2);
   box(i-2,-14,5,5,gold)
  }
  box(-62,-25,122,7,teal);r(-61,-25,120,2,gold);girder(-51,-12,102,4);
  box(-60,-59,45,34,teal);box(-66,-62,57,6,sea);
  r(-64,-62,53,2,aqua);r(-59,-33,42,5,rose);
  for(let i=-55;i<-18;i+=19){
   box(i,-53,15,17,ink,brick);r(i+1,-52,13,12,gold);r(i+1,-52,6,12,sun);r(i+6,-52,2,15,brick)
  }
  box(-15,-47,64,22,blue);r(-14,-43,62,6,steel);r(-14,-45,62,2,pale);
  for(const i of [-12,6,28,44])girder(i,-47,5,23);
  box(24,-65,11,18,blue);box(19,-68,21,6,copper);r(20,-68,17,2,gold);
  box(-5,-53,13,6,brick);oval(1,-53,6,5,rose);r(-2,-56,5,2,gold);
  box(50,-43,6,21,brick);lamp(54,-35);
  for(let j=0;j<6;j++)r(52,-23+j*3,7+2*j,2,j%2?gold:rose);
  c.restore();
  heights.steam.push([x+dir*30,y-70,1]);wall(a-4,b-2,9,3)
 }
 train(5,46,1);train(92,34,-1);
 // Chart scrap and directional boards.
 function sign(a,b,dir){
  const x=px(a),y=py(b);
  girder(x-3,y-24,7,25);box(x-16,y-28,33,15,brick);r(x-15,y-27,31,4,copper);
  r(x-9,y-22,19,3,sun);
  for(let j=0;j<6;j++)r(x+dir*(9-j)-1,y-21-j,3,2*j+2,sun)
 }
 sign(3,49,-1);sign(95,37,1);
 {
  const x=px(post.x),y=py(post.y);
  for(const d of [-1,1])girder(x+d*13-3,y-28,6,28);
  box(x-19,y-33,39,24,brick);box(x-21,y-36,43,5,teal);r(x-21,y-36,43,1,aqua);
  r(x-12,y-29,24,16,'#ffe7b1');r(x-9,y-26,11,2,copper);r(x-9,y-22,16,2,brick);
  r(x+5,y-18,4,4,rose);lamp(x+24,y-28)
 }
 // Ridge-top wind farm and radio repeaters.
 function mast(a,b,rotor=false){
  const x=px(a),y=py(b),top=y-(rotor?73:90);
  oval(x,y,23,6,'#13223d6d');
  for(let j=0;j<5;j++){
   const u=x-16+j*2,v=y-15*j,d=32-4*j;
   for(const [left,right] of [[u,u+d-2],[u+d,u+2]]){
    line(left,v,right,v-15,ink,4);line(left+1,v,right+1,v-15,rose,2)
   }
   girder(u-2,v-3,d+6,4)
  }
  for(const d of [-1,1]){
   line(x+16*d-2,y,x+6*d-2,y-74,ink,5);line(x+16*d-1,y,x+6*d-1,y-74,gold,2)
  }
  if(rotor){
   box(x-11,top-7,23,14,teal);box(x-6,top-10,13,18,rose);
   heights.blades.push([x,top,pick(900)])
  }else{
   girder(x-3,top-11,7,30);
   for(let i=0;i<3;i++){
    const n=12+i*5,v=top+i*10;
    box(x-n,v,n*2+1,4,steel);
    for(const d of [-1,1]){box(x+n*d-3,v-6,7,6,sea);r(x+n*d-2,v-6,5,2,aqua)}
   }
   lamp(x,top-14)
  }
  wall(a-1,b-1,3,2)
 }
 mast(25,15,true);mast(30,8,true);mast(34,16,true);mast(83,19);mast(78,11);mast(94,19,true);
 // Service houses with slate green roof tiles and a bell over the foundry.
 function shed(a,b,bell=false){
  const x=px(a),y=py(b);
  oval(x,y,47,10,'#20163455');
  box(x-37,y-39,75,38,brick);
  for(let j=0;j<6;j++)r(x-36,y-37+j*6,73,5,j<2?brick:copper);
  for(const d of [-1,1]){
   const u=x+d*23;
   girder(x+d*33-3,y-38,7,37);
   box(u-7,y-29,15,19,ink);r(u-6,y-28,13,16,gold);r(u-5,y-27,10,10,sun);
   r(u-1,y-28,2,17,brick);r(u-6,y-21,13,2,brick);box(u-9,y-11,19,3,rose)
  }
  box(x-10,y-26,21,26,ink);box(x-7,y-23,15,21,teal);r(x-5,y-21,11,8,sea);r(x+3,y-10,3,3,gold);
  girder(x-43,y-42,87,6);girder(x-31,y-78,11,23);box(x-32,y-79,13,6,blue);
  heights.steam.push([x-26,y-80,-1]);
  for(let j=0;j<5;j++){
   const u=42-j*3,v=y-46-j*6;
   box(x-u,v,u*2+1,7,teal);r(x-u,v,u*2+1,4,sea);
   for(let m=-u;m<u-5;m+=8)r(x+m,v+2,6,1,aqua)
  }
  girder(x-31,y-75,63,5);
  if(bell){
   box(x-16,y-97,33,27,blue);
   for(const d of [-1,1])girder(x+14*d-2,y-98,5,32);
   box(x-18,y-100,37,6,rose);
   oval(x,y-80,9,12,gold);r(x-7,y-85,3,11,sun);box(x-11,y-77,23,4,gold);
   box(x-2,y-72,5,4,brick);lamp(x,y-105)
  }else lamp(x,y-74);
  wall(a-2,b-2,5,3)
 }
 shed(9,35);shed(28,73);shed(57,32,true);shed(88,51);
 // The cargo crane, pulleys and suspended cable car.
 function crane(a,b,car){
  const x=px(a),y=py(b);
  for(const d of [-1,1]){
   const u=x+d*11;
   girder(u-3,y-65,7,66);box(u-5,y-9,11,10,blue);
   for(let j=0;j<4;j++)line(u,y-12-j*12,x-d*11,y-24-j*12,ink,2)
  }
  girder(x-21,y-70,82,9);girder(x-3,y-86,7,19);
  for(const d of [-19,56])line(x,y-87,x+d,y-70,ink,2);
  for(const u of [x+2,x+54]){
   oval(u,y-66,8,8,ink);oval(u,y-66,6,6,gold);oval(u,y-66,3,3,brick)
  }
  for(const u of [x+51,x+56])r(u,y-62,2,29,ink);
  lamp(x,y-90);
  if(car){
   box(x+32,y-35,42,28,brick);box(x+29,y-39,48,6,rose);r(x+33,y-19,40,3,gold);
   for(let j=0;j<3;j++)box(x+35+j*13,y-31,10,10,aqua);
   r(x+34,y-11,39,2,copper)
  }else{
   box(x+39,y-35,30,28,brick);girder(x+38,y-34,32,5);girder(x+38,y-13,32,5);
   line(x+40,y-29,x+67,y-14,gold,3);line(x+67,y-29,x+40,y-14,gold,3)
  }
  wall(a-1,b-2,3,3)
 }
 crane(4,16,true);crane(21,66,true);crane(80,72,false);crane(89,24,false);
 // Copper outcrops to the west, lightning-fused glass to the east.
 function ore(a,b,glass){
  const x=px(a),y=py(b),colors=glass?[blue,'#6752bc','#8478ed','#93c5fa','#c6f1ff']:[brick,copper,rose,gold,sun];
  oval(x,y,25,7,'#23162a77');
  for(const [u,v,l] of [[-15,0,22],[0,-5,38],[15,-1,31],[6,6,18],[-8,6,15]]){
   const z=x+u,q=y+v;
   for(let j=0;j<l;j++){
    const wide=min(7,round((l-j)*.62)),p=z+round(u*j/l*.45);
    r(p-wide-1,q-j-1,wide*2+3,2,ink);r(p-wide,q-j,wide*2+1,1,colors[j>l-12?2:0]);
    r(p-wide,q-j,wide+2,1,colors[j>l-12?4:2]);r(p-2,q-j,2,1,colors[3])
   }
  }
  wall(a-1,b,3,1)
 }
 for(const [a,b] of [[46,12],[49,16],[43,20],[56,18],[61,28],[49,37],[36,52],[26,78],[43,61]])ore(a,b,false);
 for(const [a,b] of [[66,10],[69,14],[72,24],[65,30],[81,26],[71,35],[76,51],[82,58],[89,29],[93,45]])ore(a,b,true);
 // Cascades vanish into the clouds. Spring water catches the steam.
 function pool(a,b,u,v,hot=false){
  const x=px(a),y=py(b);
  oval(x,y,u+5,v+6,ink);oval(x,y,u+3,v+4,blue);oval(x,y-2,u,v,teal);
  oval(x,y-2,u-4,v-4,sea);oval(x,y-3,u-9,v-6,'#48cfcd');
  for(let j=0;j<24;j++){
   const angle=j*Math.PI/12,p=x+u*cos(angle),q=y+v*sin(angle),m=4+pick(5);
   oval(p,q,m+2,m,ink);oval(p,q-2,m,m-1,steel);r(p-m/2,q-m,m,2,pale)
  }
  for(let j=0;j<14;j++)r(x+pick(u)-u/2,y+pick(v)-v/2,3+pick(8),1,aqua);
  if(hot)for(let j=-1;j<=1;j++)heights.steam.push([x+j*18,y-4+pick(7),0]);
  for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++)if((i*16/u)**2+(j*16/v)**2<1.15)wall(i+a,j+b,1,1)
 }
 pool(47,57,34,20,true);pool(51,71,43,31,true);pool(68,71,37,26);
 function cascade(a,b,v){
  const x=px(a),y=py(b);
  if(a!==51){
   for(let i=-5;i<=5;i++){
    const q=x+i*6,z=y-16-pick(17),m=30+pick(30);
    box(q-3,z,6,m,stone[2]);r(q-2,z,3,m-5,stone[3]);
    box(q-4,z-1,8,6,teal);r(q-3,z-3,5,3,sea)
   }
   oval(x,y+v+1,33,9,blue);oval(x,y+v-1,31,9,steel);oval(x,y+v-4,29,8,pale)
  }
  for(let i=-3;i<=3;i++){
   const n=pick(10),u=x+i*5;
   box(u-3,y-8-n,7,v+8+n,blue);r(u-2,y-7-n,5,4,sea);r(u-1,y-8-n,4,2,aqua)
  }
  for(let i=-14;i<=14;i+=3){
   r(x+i,y-3,3,v+3,[teal,sea,'#43d9d3'][pick(3)]);r(x+i,y-3,2,8+pick(11),aqua);
   r(x+i,y+v-11-pick(8),3,15,aqua)
  }
  oval(x,y+v,20,7,'#bdf6eb');oval(x,y+v-2,18,4,'#ecffff');
  heights.falls.push([x,y,v])
 }
 cascade(17,38,55);cascade(18,23,79);cascade(40,19,97);cascade(40,53,89);cascade(63,30,67);cascade(51,68,42);cascade(75,50,89);cascade(85,20,82);cascade(85,64,73);
 // Bright pennants fly above the lake. Their strings start away from the path.
 for(const [a,b] of [[65,68],[73,73],[72,59],[10,69],[94,55]]){
  const x=px(a),y=py(b);
  girder(x-2,y-19,5,19);heights.kites.push([x,y-19,pick(9)])
 }
 for(let i=0;i<350;i++){
  const x=pick(w),y=pick(h);
  if(bank[cell(x,y)]<-70)heights.mist.push([x,y,pick(80)])
 }

 // Close any slivers of land left behind isolated trees or structures.
 const open=[[6,49]],seen=new Set(['6,49']);
 for(const [a,b] of open)for(const [x,y] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
  if(x<0||y<0||x>=W||y>=H)continue;
  const k=x+','+y;
  if(!blocked.has(k)&&!seen.has(k)){seen.add(k);open.push([x,y])}
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!seen.has(x+','+y))wall(x,y,1,1);
 return {i:4,W,H,cv,blocked,post,bank,tread,stride,bridges,pines,decor:[],surf:[],glints:[],vents:[],falls:[],heights}
}
// Only animate details near the camera. The map and route planner can
// share the static plate without allocating a second full-size canvas.
function drawCopperHeights(c,t){
 const r=pencil(c),a=world.heights;
 const visible=(x,y,m)=>x+m>=cameraX&&x-m<=cameraX+surface.width&&y+m>=cameraY&&y-m<=cameraY+surface.height;
 const {sin,cos,round}=Math;
 if(reduced)t=1350;
 for(const [x,y,k] of a.mist)if(visible(x,y,87)){
  const u=x+round(53*sin(t/4600+k)),v=y+round(7*cos(t/2800+k));
  r(u-33,v,57,4,'#dff7fb73');r(u-17,v-4,31,4,'#f0ffff6c');
  r(u-9,v-8,15,4,'#f0ffff6c');r(u+12,v+8,27,2,'#fff9e960')
 }
 for(const [x,y,v] of a.falls)if(visible(x,y,100)){
  for(let j=0;j<26;j++){
   const k=(j*.618+t/750)%1;
   r(x+(j*19)%28-13,y+k*v,2,4+j%6,j%3?'#a7fff1':'#fff');
   r(x+(j*23)%43-21,y+v-48*k*(1-k),2,2,'#f8fff6')
  }
 }
 for(const [x,y,d] of a.steam)if(visible(x,y,80)){
  for(let j=0;j<5;j++){
   const k=(t/2400+j/5+x*.113)%1,u=x-d*32*k+5*sin(k*9+x),v=y-55*k,s=round(3+8*k);
   if(k>.92)continue;
   const tint=k>.65?'#fcffec31':d?'#fffbe998':'#d8ffe979';
   r(u-s,v-s*.5,2*s,s,tint);r(u-s*.5,v-s,s,2*s,tint)
  }
 }
 for(const [x,y,k] of a.blades)if(visible(x,y,46)){
  for(let j=0;j<3;j++){
   const angle=t/1660+2*Math.PI*j/3+k,dx=cos(angle),dy=sin(angle);
   for(let pass=0;pass<2;pass++)for(let m=4;m<=40;m++){
    const s=(m<10?3:m<18?7:m<30?6:4)+2*(1-pass),p=x+dx*m-dy*m*.13-s*.5,q=y+dy*m+dx*m*.13-s*.5;
    r(p,q,s,s,pass?(m>34||m<9?'#ff9756':'#fff1c3'):'#32213e')
   }
  }
  r(x-6,y-6,13,13,'#28203e');r(x-5,y-5,11,11,'#ff8a45');r(x-3,y-3,6,6,'#fff282')
 }
 for(const [x,y,z,v] of a.wires)if(visible(x,y,193)){
  const f=(t/1600+x*.1)%1,u=x+(z-x)*f,q=y+(v-y)*f+54*f*(1-f)-40;
  r(u-5,q-1,11,3,'#ffbf3566');r(u-2,q-1,5,2,'#ffffa5');r(u,q-3,1,6,'#ffffa5')
 }
 for(const [x,y] of a.lights)if(visible(x,y,18)&&sin(t/800+x)>.15){
  r(x-6,y-7,13,14,'#ffba5522');r(x-9,y-3,19,5,'#ffde7044');r(x-2,y-4,5,6,'#fffbc2')
 }
 for(const [x,y,k] of a.kites)if(visible(x,y,113)){
  const u=x+13+20*cos(t/2100+k),v=y-86+10*sin(t/970+k),color=k%2?'#fb6646':'#16c4af';
  for(let n=0;n<76;n++)r(x+(u-x)*n/76+6*sin(n/24),y+(v-y)*n/76,1,2,'#413350');
  for(let j=0;j<30;j++){
   const dx=j<12?j:round((30-j)*.66);
   r(u-dx-1,v+j-13,dx*2+3,2,'#391e3a');
   r(u-dx,v+j-13,dx+1,1,j<12?'#fff9aa':color);r(u+1,v+j-13,dx,1,j<12?color:'#ffbf46')
  }
  for(let m=0;m<7;m++)r(u-3+5*sin(t/420+m),v+18+3*m,6,3,m%2?color:'#fffccb')
 }
}
