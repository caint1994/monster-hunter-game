'use strict';
// Mirror Shoals. The pearl causeway runs between nine branching sandbars.
// Survey the same footprints for the shore art and the walkable tiles.
function buildMirrorShoals(){
 const W=192,H=112,w=16*W,h=16*H,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {round,floor,sin,cos,PI,max,min,abs,sqrt}=Math;
 const rand=prng(110615),pick=n=>floor(n*rand()),tau=PI*2;
 const route=x=>roadY(10,x),blocked=new Set(),post={x:6,y:36};
 const shoals={stars:[],lamps:[],rays:[],petals:[],ripples:[],lights:[]};
 const ink='#10102f',navy='#202051',mid='#392d69',violet='#594093',blue='#4154a2',lilac='#807ace',
  mist='#bfd2fc',pearl='#f6edff',white='#fffde0',tide='#19618c',jade='#159ab0',cyan='#3ce1df',ice='#a2fff3',
  plum='#642b69',rose='#be417e',pink='#fa6ba8',blush='#ffadd3',apricot='#ffdbba',
  wine='#712e4a',coral='#ef4f58',fire='#ff8e46',honey='#cf7033',gold='#ffbd50',lemon='#fff489';
 const canvas=c.createImageData(w,h),pix=new Uint32Array(canvas.data.buffer);
 const palette=Object.create(null),bytes=new Uint8Array(4),packed=new Uint32Array(bytes.buffer);
 function colour(k){
  const v=parseInt(k.slice(1),16);
  bytes[0]=v>>16;bytes[1]=v>>8;bytes[2]=v;bytes[3]=255;
  return palette[k]=packed[0]
 }
 function r(x,y,a,b,k){
  const left=max(0,round(x)),right=min(w,round(x+a)),bottom=min(h,round(y+b));
  if(right<=left)return;
  const col=palette[k]??colour(k);
  for(let j=max(0,round(y));j<bottom;j++)pix.fill(col,w*j+left,w*j+right)
 }
 function line(x,y,u,v,k,d=1){
  const n=max(1,round(abs(u-x)),round(abs(v-y)));
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n-(d>>1),y+(v-y)*i/n-(d>>1),d,d,k)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.2))**2));r(x-d,y+j,2*d+1,1,k)
  }
 }
 function ring(x,y,a,b,angle,k,d=1,lo=0,hi=tau){
  const n=max(12,round((hi-lo)*max(a,b))),co=cos(angle),si=sin(angle);
  for(let j=0;j<=n;j++){
   const p=lo+(hi-lo)*j/n,u=a*cos(p),v=b*sin(p);
   r(x+u*co-v*si-(d>>1),y+v*co+u*si-(d>>1),d,d,k)
  }
 }
 function box(x,y,a,b,k,shadow=ink){
  r(x-1,y-1,a+2,b+2,shadow);r(x,y,a,b,k)
 }
 function star(x,y,z,k,core=white){
  for(let d=-z;d<=z;d++){
   const a=round((z-abs(d))**3/(z*z));r(x-a,y+d,2*a+1,1,k)
  }
  r(x-1,y,3,1,core);r(x,y-1,1,3,core)
 }
 const glows=[],halo=(x,y,z,k)=>glows.push([x,y,z,k]);
 const stride=w>>1,at=(x,y)=>(y>>1)*stride+(x>>1);
 const terrain=()=>new Int16Array(stride*(h>>1)).fill(-128);
 const bank=terrain(),way=terrain(),deck=terrain(),dir=new Uint8Array(bank.length);
 // Union of rounded segments. Crown height determines the material at each
 // pixel, so bridge ends meet the beaches without hard rectangular seams.
 function stroke(layer,a,p){
  for(let j=2;j<p.length;j+=2){
   const X=px(p[j-2]),Y=py(p[j-1]),U=px(p[j]),V=py(p[j+1]),dx=U-X,dy=V-Y;
   const pad=a+22,inv=1/(dx*dx+dy*dy||1);
   const left=max(0,min(X,U)-pad)&~1,top=max(0,min(Y,V)-pad)&~1;
   const right=min(w,max(X,U)+pad),bottom=min(h,max(Y,V)+pad);
   for(let y=top;y<bottom;y+=2)for(let x=left;x<right;x+=2){
    const i=at(x,y),f=min(1,max(0,((x-X)*dx+(y-Y)*dy)*inv));
    const z=round(a-sqrt((x-X-dx*f)**2+(y-Y-dy*f)**2));
    if(z<=layer[i])continue;
    layer[i]=z;
    if(layer===deck)dir[i]=+(abs(dx)<abs(dy))
   }
  }
 }
 const beach=(...p)=>{stroke(bank,51,p);stroke(way,15,p)};
 const bridge=(...p)=>stroke(deck,24,p);
 const pool=(x,y,a)=>stroke(bank,a,[x,y,x,y]);
 // Moon bowl. A rose stair goes down to the note on the western quay.
 bridge(6,route(6),6,36,12,30,9,22);
 beach(6,36,3,28,4,16,9,22,14,19);pool(9,21,92);
 bridge(10,route(10),14,73,9,77,10,84,4,79,4,69,8,route(8));
 beach(10,84,13,91,6,96,4,88,10,84);pool(9,89,82);
 // Bell cloister and coral chandlery.
 beach(24,route(24),24,37,28,25,34,30,35,39);
 bridge(35,39,35,route(35));bridge(28,25,24,17,35,14,34,30);
 bridge(23,route(23),26,73,23,82,30,88,36,78,36,route(36));
 beach(26,73,32,69,36,78);beach(23,82,23,95,35,98,30,88);pool(30,87,101);
 // Twin skiffs and a long jetty around the eastern inlet.
 bridge(46,route(46),46,34,52,24,58,32,58,39,58,route(58));
 beach(52,24,45,25,45,16,56,12,59,20,52,24);pool(52,24,86);
 beach(46,route(46),48,72,56,79,50,88,45,80,48,72);
 bridge(56,79,59,69,59,route(59));bridge(50,88,48,97,57,96,56,79);
 // Shell station, a forked lagoon and basalt stepping stones.
 bridge(69,route(69),69,30,78,34,78,route(78));
 beach(69,30,68,13,78,20,78,34);pool(78,20,77);
 beach(68,route(68),66,70,74,83,80,74,80,route(80));pool(74,83,95);
 bridge(74,83,67,90,72,99,80,94,80,74);
 // Meridian garden. The teahouse sits beyond the lower fan of shells.
 bridge(91,route(91),90,35,96,29,102,30,101,route(101));
 beach(90,35,89,22,96,18,102,21,102,30);pool(96,17,97);
 bridge(90,route(90),90,77,101,73,102,route(102));
 beach(90,77,89,89,93,98,99,88,103,94);pool(99,88,95);bridge(101,73,99,88);
 // Lantern works and the watch keeper's pier.
 beach(114,route(114),111,34,119,36,123,30,123,route(123));
 bridge(111,34,115,19,123,12,123,30);pool(115,19,80);
 bridge(112,route(112),112,73,118,87,124,80,124,route(124));
 beach(118,87,111,98,111,87,118,87,123,97);pool(118,86,96);
 // Whale glass. The western path continues behind the ribs.
 beach(135,route(135),132,38,140,33,146,34,146,route(146));
 bridge(132,38,133,15,143,11);bridge(140,33,140,23);
 beach(143,11,146,22,140,23);pool(140,22,97);
 bridge(135,route(135),134,76,143,86,146,75,145,route(145));
 beach(134,76,133,88,134,98,144,96,143,86);pool(143,86,72);
 // Star dial. The shorter path crosses the pool on gilded pillars.
 bridge(156,route(156),156,37,165,36,168,route(168));
 beach(156,37,160,23,168,16,165,36);bridge(160,23,156,15,168,16);
 beach(155,route(155),156,75,162,85,168,78,167,route(167));pool(162,84,106);
 bridge(162,85,156,94,161,101,168,95,168,78);
 // The letter house and the last lookout.
 bridge(178,route(178),177,37,182,22);bridge(177,37,187,37,187,route(187));
 beach(182,22,188,12,188,24,187,37);pool(182,21,92);
 bridge(183,route(183),186,71,181,84,177,74,183,route(183));
 beach(181,84,188,95,178,98,181,84);pool(186,71,69);
 const spine=[];
 for(let x=4;x<=187;x+=3)spine.push(x,route(x));
 stroke(deck,37,spine);
 // Each chart gate has just one crossing.
 for(let gate=18;gate<=172;gate+=22){
  for(let x=px(gate)-14;x<=px(gate)+14;x+=2)for(let y=0;y<h;y+=2){
   const i=at(x,y);bank[i]=way[i]=-128;
   if(abs(y-py(route(gate)))>45)deck[i]=-128
  }
 }
 const sites=[[9,22,2,3],[30,88,2,5],[52,24,3,4],[74,83,2,4],[96,18,3,5],
  [118,87,3,6],[140,23,4,4],[162,85,3,6],[182,22,3,6],[99,88,2,5],[186,71,1,3]];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=at(px(x),py(y));
  if(bank[i]<14&&deck[i]<5)blocked.add(x+','+y)
 }
 for(const [x,y,a,b] of sites)
  for(let j=x-a;j<=x+a;j++)for(let k=y-b;k<y;k++)blocked.add(j+','+k);
 // Reflected aurora, glazing on the beach, abalone paving and brass inlay.
 const waves=Float32Array.from({length:1024},(_,j)=>sin(j*PI/512)),s=x=>waves[x&1023];
 const cast=a=>a.map(colour);
 const sea=cast([ink,'#19183f','#1a1d51','#24215f','#2f2772','#3c327d','#42458d','#39519e','#3566ad','#3c85b5','#5dacbf','#6bd6ce','#a5fcd7']);
 const edge=cast([violet,blue,lilac,cyan,ice,jade,navy,ink]);
 const sand=cast([navy,violet,lilac,mist,pearl,'#f5b7dd','#e99acb','#cd7db9','#b963a0','#9d568e']);
 const moss=cast([mid,'#32478d','#315496','#307197','#328a9e','#5cb2ad','#9edabf']);
 const path=cast([mid,violet,'#b36699','#faa6b4','#ffbea9','#ffd8c2','#ffe6cf','#fff2dc']);
 const paving=cast([ink,navy,blue,lilac,gold,honey,'#3d478d','#5363ac','#6b78bc',mist,pearl]);
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const i=at(x,y),j=w*y+x,p=deck[i],d=bank[i],m=way[i];
  const froth=s(12*x+2*y)+s(5*x-17*y)+s(19*x+22*y),shore=d+2*froth+pick(3);
  let shade;
  if(shore>0){
   const z=pick(5);
   shade=sand[shore<2?0:shore<4?1:shore<6?2:shore<8?3:shore<11?4:shore<13?5:shore<17?6:7+(z>>2)];
   if(shore>22+s(x*8+y*6)*5+s(x*3-y*4)*6)
    shade=moss[2+round(s(x*8-y*5)+s(y*31)*.4+z*.48)];
   if(m>froth-1){
    const row=(y/10)|0;
    shade=path[m<1?0:m<2?2:m<4?3:y%10===0||(x+row%2*8)%16===0?4:5+(z>>1)]
   }
  }else{
   const ripple=s(y*9+x*.64)*2+s(y*39-x*.5)*1.5;
   const bands=s(x*1.1+y*.42+s(y*.66)*63+ripple)+s(x*.46-y*1.4+s(x*.78)*79);
   const wave=s(x*1.85-y*.73+ripple*2)+s(x*.53+y*3.3)+s(y*2.3-x*1.3);
   shade=sea[max(0,min(12,floor(4.1+wave*.65+bands*.91+max(0,bands-1)*4+ripple*.12)+ (pick(14)===0?1:0)))];
   if(shore>-16)shade=edge[max(0,min(7,8+(floor(shore)>>1)))];
   if(bank[i-stride*5]>0)shade=edge[(x%14===2?0:1)+(y%6===0?1:0)];
   if(p>-4||deck[i-stride*8]>0)shade=paving[0]
  }
  if(p>=0){
   const u=dir[i]?x:y,v=dir[i]?y:x,joint=(v+(u>>4)%2*8)%16;
   shade=paving[p<2?0:p<4?5:p<6?4:p<8?1:p<10?3:joint===0||u%16===0?2:joint===2||u%16===2?8:6+((u>>4)^(v>>4))%2];
   if(p===6&&v%14===0)shade=paving[10]
  }
  pix[j]=pix[j+1]=pix[j+w]=pix[j+w+1]=shade
 }
 // The counterpart of a skiff or spire appears in the water as broken
 // horizontal bands. Keep these little vignettes off all walkable tiles.
 const open=(x,y)=>x>=0&&x<w&&y>=0&&y<h&&bank[at(x,y)]<-18&&deck[at(x,y)]<-18;
 function reflect(x,y,a,b){
  for(let j=1;j<=b;j++){
   if(j%5===0||pick(8)===0)continue;
   const shift=round(2*sin(j*.72)+2*sin(j*.27))+pick(3)-1;
   for(let i=-a;i<=a;i++){
    const u=x+i+shift,v=y+j;
    if(!open(u,v))continue;
    const k=v*w+u,src=pix[(y-j)*w+x+i],dst=pix[k];
    pix[k]=0xff000000|((src&0xfefefe)>>>1)+((dst&0xfefefe)>>>1)
   }
  }
  for(let j=0;j<5;j++)r(x-a+pick(a*2),y+pick(b),pick(10)+1,1,blue)
 }
 function wake(x,y,a){
  r(x-a,y,2*a+1,1,jade);r(x-a+5,y+1,a,1,ice);r(x+a-14,y-1,10,1,cyan);
  r(x-6,y+3,a+2,1,tide);r(x-a-1,y+4,9,1,jade)
 }
 function boat(x,y,k,bright,d){
  line(x,y-5,x,y-57,ink,3);line(x-1,y-15,x-1,y-57,lemon);
  for(let j=0;j<36;j++){
   const a=round(j*.57);
   r(x+(d===1?2:-a-3),y-51+j,2+a,1,ink);
   r(x+(d===1?2:-a-2),y-51+j,a,1,j===23||j===26?gold:j<19?pearl:bright);
   if(j>8)r(x+(d===1?2:-a-2),y-51+j,2,1,k)
  }
  for(let j=0;j<29;j++){
   const a=round(j*.61);
   r(x+(d===1?-a-4:3),y-44+j,a+2,1,ink);
   r(x+(d===1?-a-3:4),y-44+j,a,1,j>23?bright:k)
  }
  for(let j=0;j<5;j++)r(x-7+d*6,y-58+j,13-j,1,j===0?gold:coral);
  for(let j=0;j<12;j++){
   const a=27-round(j*j*.09);
   r(x-a,y-12+j,2*a+1,1,ink);
   if(j>0&&j<10)r(x-a+2,y-12+j,2*a-3,1,j===1?gold:j<5?k:mid)
  }
  for(let j=-2;j<=2;j++)r(x+j*7-1,y-7,3,2,lemon)
 }
 function crystal(x,y,z,d,k,light){
  for(let j=0;j<z;j++){
   const a=round(min(j*.58,(z-j)*.16+z*.08)),u=x+round((z-j)*d*.28);
   r(u-a-1,y-z+j,a*2+3,1,navy);
   r(u-a,y-z+j,a*2+1,1,j<z*.7?k:blue);
   r(u-a,y-z+j,a,1,j<a*3?light:j<z*.7?lilac:violet);
   r(u,y-z+j,1,1,j<z*.55?pearl:k)
  }
  star(x+round(z*d*.2),y-round(z*.72),3,ice)
 }
 for(let j=0;j<6600;j++){
  const x=pick(w),y=pick(h);
  if(!open(x,y))continue;
  if(j%6===0)shoals.stars.push([x,y,rand()*tau]);
  if(j%7===0){
   r(x,y,4+pick(14),1,blue);r(x+3,y+2,2+pick(6),1,lilac)
  }else if(j%11===0)star(x,y,2+pick(3),mist);
  else r(x,y,1+pick(2),1,pick(5)?lilac:pearl)
 }
 const clear=(x,y,a,b)=>{
  for(let i=-a;i<=a;i+=8)for(let j=-b;j<=b;j+=8)if(!open(x+i,y+j))return false;
  return true
 };
 const anchors=[];
 for(let j=0;j<1700;j++){
  const x=pick(w),y=pick(h),a=j<350?36:24,b=j<350?62:44;
  if(!clear(x,y,a,b)||anchors.some(([u,v])=>abs(u-x)<90&&abs(v-y)<128))continue;
  anchors.push([x,y]);
  if(j<350&&anchors.length%3===1){
   boat(x,y,rose,blush,pick(2)?1:-1);reflect(x,y,29,56);wake(x,y,33)
  }else if(anchors.length%4===1){
   shoals.rays.push([x,y,rand()*tau])
  }else if(anchors.length%2===0){
   const z=23+pick(15);
   crystal(x-8,y-2,19,-1,rose,blush);crystal(x+7,y-1,26,1,blue,ice);
   crystal(x,y,z,0,jade,ice);reflect(x,y,20,z);wake(x,y,22);
   shoals.ripples.push([x,y]);halo(x,y-z+3,26,cyan)
  }else{
   let u=x-16,v=y;
   for(let i=0;i<5;i++){
    const a=u+5+pick(7),b=y+pick(62)-31;
    line(u,v,a,b,lilac);star(u,v,3,ice);u=a;v=b
   }
   star(u,v,5,lemon);halo(u,v,16,lemon)
  }
 }
 // Sea roses, sand dollars and clouds of blossom at the inner coast.
 function bloom(x,y,k){
  r(x-1,y-4,2,5,navy);r(x-5,y-3,3,2,jade);r(x+1,y-4,4,2,cyan);
  for(let j=0;j<5;j++){
   const u=round(x+3*sin(j*tau/5)),v=round(y-6+2*cos(j*tau/5));
   r(u-1,v-1,3,3,rose);r(u-1,v-2,3,3,k)
  }
  r(x-1,y-8,3,3,lemon)
 }
 function shell(x,y){
  oval(x,y,6,3,plum);
  for(let j=-2;j<=2;j++){
   const u=x+j*3,v=y-6+abs(j);
   line(x,y,u,v,rose,3);line(x,y-1,u,v-1,j%2?apricot:blush,2);r(u,v-2,2,2,white)
  }
  r(x-3,y,7,1,apricot)
 }
 function tree(x,y,k){
  oval(x,y,19,5,navy);
  for(const d of [-1,1]){
   line(x,y-4,x+11*d,y-22,ink,4);line(x+1,y-5,x+12*d,y-22,plum,2)
  }
  box(x-3,y-34,6,32,plum);r(x-1,y-26,2,22,rose);
  for(let i=0;i<6;i++)r(x-10+pick(20),y+pick(5),2,1,blush);
  const colours=k?[navy,tide,jade,cyan,ice]:[plum,rose,pink,blush,apricot];
  for(const [a,b,z] of [[-13,22,11],[13,24,11],[0,27,15],[-10,33,11],[11,34,10],[1,41,12]]){
   const u=x+a,v=y-b;
   for(let j=0;j<4;j++)oval(u,v-j*2,z-j,round(z*.76)-j,colours[j]);
   for(let j=0;j<12;j++){
    const y0=v-pick(13);
    r(u-z+pick(2*z),y0,pick(4)+1,2,colours[y0<v-8?4:2])
   }
  }
  for(let j=-2;j<=2;j++){
   const u=x+j*10,v=y-19-pick(4),a=3+pick(10);
   r(u-1,v,2,a,colours[1]);r(u,v,1,a-2,colours[3]);r(u-1,v+a+1,2,3,colours[4])
  }
  shoals.petals.push([x,y-34,rand()*tau,k])
 }
 const trees=[];
 for(let j=0;j<27000;j++){
  const x=pick(w-60)+30,y=pick(h-100)+65,i=at(x,y);
  if(deck[i]>-13||way[i]>-8||bank[i]<9)continue;
  if(sites.some(([a,b,n,m])=>abs(px(a)-x)<16*n+23&&y<py(b)+23&&y>py(b)-16*m-15))continue;
  if(bank[i]<18){
   if(!pick(6))shell(x,y);
   else r(x,y,2,1,pearl)
  }else if(pick(5))bloom(x,y,[blush,ice,pearl][pick(3)]);
  else{
   const u=floor(x/16),v=floor(y/16);
   if(way[i]>-14||deck[i]>-24||bank[i]>27||way[at(x,y-30)]>=0||trees.some(([a,b])=>abs(a-x)<48&&abs(b-y)<52))continue;
   if([y-19,y-40].some(b=>[x-17,x,x+17].some(a=>way[at(a,b)]>0||deck[at(a,b)]>0)))continue;
   trees.push([x,y]);blocked.add(u+','+v)
  }
 }
 trees.sort((a,b)=>a[1]-b[1]).forEach(([x,y],i)=>{
  if(i%3===2){crystal(x-6,y,22,-1,rose,blush);crystal(x+5,y,30,1,blue,ice)}
  else tree(x,y,i%4===0)
 });
 // Blue-tile causeway. A pair of mirror lanterns marks each crossing.
 function lamp(x,y,k,z){
  oval(x,y,8,3,ink);box(x-4,y-z+6,9,z-7,blue);r(x-2,y-z+7,2,z-11,lilac);
  box(x-7,y-z+3,15,4,honey);r(x-6,y-z+3,13,2,gold);
  box(x-6,y-z-10,13,12,mid);r(x-4,y-z-9,9,10,k);r(x-2,y-z-8,5,8,white);
  box(x-7,y-z-13,15,3,blue);r(x-4,y-z-15,9,2,navy);r(x-1,y-z-18,3,4,gold);
  shoals.lamps.push([x,y-z-4,k]);halo(x,y-z-4,24,k)
 }
 for(let y=12;y<h-12;y+=8)for(let x=10;x<w-10;x+=8){
  const i=at(x,y);
  if(deck[i]<-3||deck[i]>4||bank[i]>0)continue;
  if((dir[i]?y:x)%48!==(dir[i]?12:10))continue;
  if(abs(y-py(route(floor(x/16))))<54)continue;
  box(x-4,y-11,9,15,blue);r(x-2,y-9,2,12,lilac);box(x-6,y-13,13,4,gold);
  r(x-4,y-12,9,1,lemon)
 }
 // A gilt lip and corbels give the continuous path a raised southern edge.
 for(let x=px(4);x<px(187);x+=2){
  const a=py(route(floor(x/16)));
  let y=a+24;
  while(y<a+52&&deck[at(x,y)]>0)y+=2;
  if(y>=a+52||deck[at(x,y+14)]>0||bank[at(x,y+10)]>0)continue;
  const f=x%32;
  r(x,y,2,12,navy);r(x,y+2,2,7,mid);r(x,y+2,2,1,lilac);
  if(f>10&&f<22){
   r(x,y,2,17,ink);r(x,y,2,14,f===12?mist:blue);r(x,y,2,2,gold)
  }
 }
 for(let j=0;j<8;j++){
  const x=px(16+22*j),y=py(route(16+22*j));
  for(const d of [-1,1]){
   const u=x+d*53,v=py(route(16+22*j+d*3));
   lamp(u,v-35,j%2?pink:cyan,25);lamp(u,v+35,j%2?cyan:pink,16)
  }
  for(const d of [-1,1]){
   const u=x+31*d;
   box(u-1,y-56,3,29,honey);r(u-1,y-58,2,24,gold);
   box(u-10,y-55,21,2,honey);
   for(let a=0;a<20;a++){
    const b=9-max(0,a-12);
    r(u-b-1,y-52+a,b*2+3,2,ink);r(u-b,y-52+a,b*2+1,1,a<2?gold:j%2?rose:jade)
   }
   star(u,y-44,5,lemon);star(u,y-58,3,lemon)
  }
  for(const [a,b,k] of [[35,25,ink],[33,23,gold],[31,21,navy],[28,19,lilac],[27,18,blue]])
   oval(x,y,a,b,k);
  for(let i=0;i<8;i++){
   const p=i*PI/4;
   line(x,y,x+cos(p)*25,y+sin(p)*16,navy,3);line(x,y,x+cos(p)*24,y+sin(p)*15,i%2?mist:lemon)
  }
  star(x,y,11,j%2?pink:cyan);oval(x,y,5,5,navy);star(x,y,4,lemon)
 }
 // Story instruments stand on matching cut-glass plinths. The lights
 // change from magenta to gold as their corresponding entries are found.
 function plinth(x,y,z){
  for(const [b,a,h,k] of [[1,z+3,12,ink],[-2,z+2,11,mid],[-5,z+1,11,lilac],[-7,z,10,pearl],
   [-8,z-3,9,navy],[-8,z-6,8,blue]])oval(x,y+b,a,h,k);
  r(x-11,y+3,23,2,lemon)
 }
 function light(x,y,n){
  oval(x,y,7,7,ink);oval(x,y,6,6,gold);oval(x,y,5,5,plum);
  shoals.lights.push([x,y,n]);halo(x,y,19,lemon)
 }
 function cornice(x,y,a){
  box(x-a,y,2*a+1,6,honey);r(x-a,y,2*a+1,2,lemon);
  r(x-a+3,y+3,2*a-5,2,gold);
  for(let j=-1;j<=1;j+=2)r(x+j*(a-2)-1,y+1,3,5,apricot)
 }
 function column(x,y,b){
  box(x-5,y-b,11,b-3,lilac);r(x-4,y-b,4,b-4,mist);r(x-4,y-b,2,b-4,pearl);
  r(x+3,y-b,2,b-4,blue);cornice(x,y-b,8);cornice(x,y-7,9)
 }
 // Silver water and the two halves of a scallop.
 {
  const x=px(9),y=py(22);plinth(x,y,42);
  for(const d of [-1,1]){
   for(let j=0;j<8;j++){
    const u=x+d*(6+j*5),v=y-51+round(j*j*.42);
    line(x+9*d,y-18,u,v,mid,8);line(x+9*d,y-18,u,v,blush,6);
    line(x+9*d,y-18,u,v,j%2?pearl:pink,3)
   }
  }
  for(const [h,a,b,k] of [[12,28,8,mid],[15,33,10,lilac],[17,34,11,mist],[20,36,12,pearl],[20,32,10,blue],[19,30,8,jade],[18,23,6,cyan]])
   oval(x,y-h,a,b,k);
  ring(x,y-18,21,4,0,ice);ring(x,y-19,11,2,0,white);
  star(x-20,y-22,4,white);star(x+23,y-16,4,white);
  light(x,y-9,0)
 }
 // Three bells hanging in the door of the sky.
 {
  const x=px(30),y=py(88);plinth(x,y,52);
  for(const d of [-1,1]){
   column(x+39*d,y-7,62);crystal(x+39*d,y-70,17,0,jade,ice);
   line(x+39*d,y-51,x+19*d,y-73,navy,6);line(x+39*d,y-51,x+19*d,y-73,gold,3)
  }
  ring(x,y-65,37,19,0,ink,9,PI,tau);ring(x,y-65,37,19,0,blue,7,PI,tau);
  ring(x,y-65,37,19,0,ice,2,PI,tau);
  cornice(x,y-69,47);light(x,y-83,1);
  for(let j=-1;j<=1;j++){
   const u=x+j*21,v=y-48+abs(j)*7,k=[cyan,gold,pink][j+1];
   box(u-1,y-62,3,v-y+62,honey);oval(u,v+10,3,4,navy);oval(u,v+10,2,3,lemon);
   for(let i=0;i<17;i++){
    const a=i<5?round(sqrt(25-(i-5)**2)):i<11?5:i-5;
    r(u-a-1,v-9+i,2*a+3,1,ink);r(u-a,v-9+i,2*a+1,1,i===13?navy:k);
    if(a>4)r(u-a+2,v-9+i,2,1,i===13?navy:white)
   }
  }
 }
 // Two hulls share the same wake.
 {
  const x=px(52),y=py(24);plinth(x,y,59);
  oval(x,y-12,52,10,tide);ring(x,y-12,49,8,0,cyan);
  boat(x-27,y-15,rose,blush,-1);boat(x+27,y-13,jade,ice,1);
  for(let j=-1;j<=1;j++)r(x-22+j*28,y-9+3*j,18,1,ice);
  light(x,y-11,2)
 }
 // Conch receiver, spiral shell and cord.
 {
  const x=px(74),y=py(83);plinth(x,y,43);
  box(x-24,y-22,49,17,plum);cornice(x,y-26,27);cornice(x,y-9,26);
  for(let j=0;j<=42;j++){
   const a=round((j/42)**2*20)+4;
   r(x+j-15,y-42-a,1,a*2+2,ink);r(x+j-15,y-41-a,1,a*2,j%5?pink:rose)
  }
  for(const [a,b,k] of [[10,26,navy],[9,25,apricot],[7,22,gold],[5,20,rose],[4,15,plum]])
   oval(x+27,y-42,a,b,k);
  oval(x-9,y-45,23,22,ink);oval(x-9,y-46,22,21,rose);oval(x-10,y-47,21,19,blush);
  for(let i=0;i<340;i++){
   const p=i*.041,a=i*.056;
   r(x-10+a*cos(p)-1,y-47+a*sin(p)-1,3,3,rose);r(x-10+a*cos(p),y-48+a*sin(p),2,2,white)
  }
  for(let j=0;j<11;j++)ring(x-18-15*sin(j*.35),y-12-j*2,5,2,0,navy,2);
  line(x-36,y-42,x-36,y-23,ink,5);line(x-36,y-42,x-36,y-23,gold,3);
  for(const j of [24,43]){box(x-41,y-j-4,10,8,navy);r(x-40,y-j-3,3,6,cyan)}
  light(x,y-14,3)
 }
 // The mirrored meridian. The gnomon stands clear of its moving shadow.
 {
  const x=px(96),y=py(18);plinth(x,y,51);
  for(const [dy,a,b,k] of [[26,47,27,ink],[28,46,27,lilac],[32,46,27,navy],[33,44,26,gold],[34,41,24,mid],[34,38,21,jade],[34,36,20,cyan]])
   oval(x,y-dy,a,b,k);
  for(let j=0;j<24;j++){
   const p=j*PI/12;
   line(x+cos(p)*32,y-34+sin(p)*17,x+cos(p)*39,y-34+sin(p)*22,j%3?blue:navy,2)
  }
  ring(x,y-34,27,14,0,white);
  for(let j=0;j<37;j++){
   const a=round(j*.42);
   r(x-a-1,y-72+j,a+4,1,ink);r(x-a,y-72+j,a+1,1,j<22?pearl:mist);
   r(x+1,y-72+j,2,1,honey)
  }
  star(x,y-72,8,lemon);light(x,y-11,4)
 }
 function windowGlass(x,y,a,b){
  box(x,y,a,b,fire);
  r(x+1,y+1,a-2,b-3,gold);r(x+2,y+2,a-4,b-7,lemon);
  r(x+(a>>1),y,1,b,wine);r(x,y+(b>>1),a,1,wine);r(x-1,y+b+1,a+2,2,apricot);
  halo(x+(a>>1),y+(b>>1),19,fire)
 }
 function eaves(x,y,a,b,k,p){
  for(let j=0;j<b;j++){
   const z=round(a*(.55+.45*(j/b)**2));
   r(x-z-2,y+j,z*2+5,2,ink);r(x-z,y+j,z*2+1,1,j%6===0?navy:j%6===1?p:k);
   for(let i=-2;i<=2;i++)r(x+round(z*i/2)-1,y+j,2,1,i?mid:gold)
  }
  cornice(x,y+b,a)
 }
 function house(x,y,k){
  plinth(x,y,48);
  box(x-34,y-40,69,35,k);r(x-32,y-33,65,26,apricot);
  for(const d of [-1,1]){
   box(x+30*d-2,y-36,5,30,k);windowGlass(x+20*d-6,y-30,13,19)
  }
  box(x-9,y-30,19,24,wine);r(x-7,y-28,15,20,k);r(x+3,y-19,3,3,lemon);
  cornice(x,y-7,14)
 }
 // Lantern workshop with an observation gallery.
 {
  const x=px(118),y=py(87);house(x,y,rose);
  box(x-30,y-75,10,34,wine);cornice(x-25,y-76,8);
  for(let j=0;j<4;j++)r(x-28,y-68+j*6,5,2,coral);
  eaves(x,y-57,43,18,violet,lilac);
  box(x-15,y-84,31,27,mid);
  for(let j=-1;j<=1;j++)windowGlass(x+j*9-3,y-81,7,20);
  for(let j=0;j<10;j++)r(x-4-j*2,y-94+j,9+j*4,1,j%4?rose:pink);
  cornice(x,y-87,20);star(x,y-93,5,lemon);
  halo(x,y-70,49,gold);light(x,y-42,5)
 }
 // A translucent spine and ribs suspended above the listening platform.
 {
  const x=px(140),y=py(23);plinth(x,y,63);
  for(const d of [-1,1])column(x+39*d,y-6,31);
  for(let i=0;i<57;i++){
   const j=round(sin(i*PI/56)*13),u=x-19+i;
   r(u,y-46-j,1,j*2+2,blue);r(u,y-43-j,1,j,tide);
   if(i%8===1)r(u,y-46-j,1,2*j,cyan)
  }
  for(let j=-1;j<=1;j+=2){
   for(let i=0;i<21;i++){
    const a=round(sin(i*PI/20)*6);
    r(x+35+i,y-49+j*i-a-1,1,a*2+3,navy);r(x+35+i,y-49+j*i-a,1,a*2+1,j===1?lilac:jade);
    r(x+35+i,y-49+j*i-a,1,2,ice)
   }
  }
  for(let j=0;j<7;j++){
   const a=22-j*2,u=x-15+j*7,v=y-42-j;
   ring(u,v,9,a,.35,navy,6,-.4,3.4);ring(u,v,9,a,.35,ice,4,-.4,3.4);
   ring(u,v,9,a,.35,white,1,-.4,3.4)
  }
  for(let i=0;i<16;i++){
   const u=x-27+4*i,v=y-53-round(sin(i*.23)*10);
   box(u,v,4,5,mist);r(u,v,3,2,pearl)
  }
  oval(x-32,y-44,26,20,navy);oval(x-32,y-45,25,19,lilac);oval(x-33,y-49,23,14,ice);
  oval(x-34,y-49,21,11,mist);oval(x-39,y-47,7,7,navy);oval(x-39,y-47,4,4,blue);
  star(x-39,y-47,4,ice);
  line(x-56,y-38,x-28,y-35,mid,3);line(x-54,y-36,x-29,y-33,pearl,2);
  for(let j=0;j<8;j++)r(x-50+j*3,y-37+round(j*.3),1,3,ice);
  star(x+17,y-58,4,white);star(x+41,y-42,5,white);light(x,y-11,6)
 }
 // Armillary sphere. Layers are separated so planets can move on the rings.
 {
  const x=px(162),y=py(85);plinth(x,y,53);
  for(const d of [-1,1]){
   line(x+d*23,y-9,x,y-41,ink,8);line(x+d*23,y-9,x,y-41,honey,6);line(x+d*23,y-9,x,y-41,gold,2)
  }
  const v=y-55;
  for(const [a,b,p,k] of [[41,41,0,gold],[48,15,-.46,cyan],[42,20,.69,pink],[18,39,.23,mist]]){
   ring(x,v,a,b,p,ink,5);ring(x,v,a,b,p,k,3);ring(x,v-1,a,b,p,pearl)
  }
  oval(x,v,15,15,ink);oval(x,v,13,13,fire);oval(x-1,v-1,11,11,gold);
  oval(x-3,v-4,7,7,lemon);star(x-4,v-5,6,white);
  halo(x,v,44,lemon);light(x,y-13,7)
 }
 // Star mail has a red letter box beneath the dome.
 {
  const x=px(182),y=py(22);house(x,y,blue);
  box(x-21,y-71,43,24,mist);
  for(let j=-1;j<=1;j++)windowGlass(x+14*j-4,y-68,9,18);
  for(let i=0;i<22;i++){
   const a=round(sqrt(22**2-(21-i)**2));
   r(x-a-2,y-95+i,a*2+5,2,navy);r(x-a,y-95+i,a*2+1,1,blue);
   for(let j=-2;j<=2;j++)r(x+round(j*a*.42),y-95+i,2,1,j?lilac:cyan)
  }
  star(x,y-93,6,lemon);cornice(x,y-76,25);eaves(x,y-54,44,15,jade,cyan);
  box(x-12,y-51,25,16,pearl);
  for(const d of [-1,1])line(x+11*d,y-50,x,y-41,rose,2);
  box(x+35,y-29,10,27,wine);box(x+31,y-34,18,19,rose);r(x+31,y-34,18,3,pink);
  r(x+34,y-30,12,3,ink);r(x+36,y-24,8,6,apricot);light(x,y-36,8)
 }
 // Tea pavilion, lookout and the chart signs.
 {
  const x=px(99),y=py(88);house(x,y,rose);eaves(x,y-59,43,20,rose,pink);
  oval(x,y-58,18,18,navy);oval(x,y-58,16,16,pearl);oval(x,y-58,14,14,rose);
  ring(x+7,y-57,5,4,0,pearl,2);r(x-8,y-61,16,9,pearl);
  r(x-6,y-60,12,3,honey);r(x-9,y-50,18,2,lemon);
  for(const j of [-4,2])line(x+j,y-65,x+j+2,y-69,ice,2)
 }
 {
  const x=px(186),y=py(71);plinth(x,y,28);
  for(const d of [-1,1]){
   line(x+15*d,y-7,x,y-37,ink,6);line(x+15*d,y-7,x,y-37,honey,3)
  }
  line(x-17,y-25,x+19,y-47,navy,11);line(x-17,y-25,x+19,y-47,gold,8);
  line(x-17,y-27,x+19,y-49,lemon,2);
  oval(x+20,y-48,7,9,ink);oval(x+20,y-48,5,7,cyan);star(x+22,y-50,4,white)
 }
 for(const [a,b,d] of [[4,route(4),-1],[187,route(187),1],[post.x,post.y,0]]){
  const x=px(a),y=py(b);box(x-3,y-29,7,27,blue);r(x-2,y-23,2,20,lilac);
  box(x-21,y-36,43,21,honey);r(x-20,y-35,41,17,gold);r(x-18,y-34,37,15,navy);
  if(d){
   r(x-12,y-28,24,3,pearl);
   for(let j=0;j<6;j++)r(x+d*(7+j),y-32+j,2,11-2*j,pearl)
  }else{
   r(x-13,y-33,26,13,apricot);for(let j=0;j<3;j++)r(x-10,y-31+j*3,15-j*2,1,wine);
   oval(x+7,y-25,4,4,rose)
  }
  lamp(x-25,y,cyan,14)
 }
 c.putImageData(canvas,0,0);
 for(const [x,y,a,k] of glows){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+'94');g.addColorStop(.47,k+'33');g.addColorStop(1,k+'00');
  c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return {i:10,W,H,cv,blocked,post,decor:[],surf:[],glints:[],vents:[],falls:[],shoals,bank,way,deck,at,dir,trees,anchors,sites,roadY:route}
}
function drawShoalsLand(c,t){
 const r=pencil(c),q=world.shoals,{round,sin,cos,abs}=Math;
 const l=cameraX-72,b=cameraY+surface.height+72,u=cameraY-72,h=cameraX+surface.width+72;
 const visible=(x,y)=>x>l&&x<h&&y>u&&y<b;
 if(reduced)t=0;
 for(const [x,y,p] of q.stars)if(visible(x,y)){
  const z=sin(t/700+p);
  if(z>.05){
   const s=1+round(3*z);
   r(x-s,y,2*s+1,1,'#ffefc6');r(x,y-s,1,2*s+1,'#b4fff5');r(x-1,y-1,3,3,'#fffece')
  }
 }
 for(const [x,y,p] of q.rays)if(visible(x,y)){
  const u=x+14*sin(t/1900+p),v=y+19*cos(t/2200+p),f=sin(t/540+p);
  for(let j=-10;j<=10;j++){
   const z=round(9-6*abs(j)/10+2*f*abs(j)/10);
   r(u+j,v-z/2,1,z,'#12113e9e');r(u+j,v-z/2,1,1,'#79f6f685')
  }
  for(let j=0;j<8;j++)r(u+2*sin(j*.51+t/475),v+j+4,1,2,'#182059b8');
  r(u-2,v-3,1,1,'#c6ffff');r(u+2,v-3,1,1,'#c6ffff')
 }
 for(const [x,y] of q.ripples)if(visible(x,y)){
  const z=round(4*sin(t/660+x));
  r(x+z-18,y+4,18,1,'#8ee5ee');r(x-z+7,y+10,13,1,'#6ae5f9af')
 }
 for(const [x,y,p,k] of q.petals)if(visible(x,y)){
  for(let j=0;j<3;j++){
   const f=(t/3550+j/3+p)%1,u=x+19*sin(f*7+p)+f*13,v=y-10+f*52;
   r(u,v,round(2+sin(f*15)),2,k?'#bffff9':'#ffb4dd')
  }
 }
 for(const [x,y,k] of q.lamps)if(visible(x,y)&&sin(t/410+x)>.61){
  r(x-7,y,15,1,k);r(x,y-7,1,15,k);r(x-1,y-1,3,3,'#fffade')
 }
 const {step,letter}=progress.roads.shoals;
 for(const [x,y,n] of q.lights)if(visible(x,y)){
  const k=n===8&&letter==='sea'?'#63fcf9':n<step?'#ffe264':'#f36fb1';
  r(x-3,y-2,7,5,k);r(x-2,y-3,5,7,k);
  if(n<=step){
   const a=4+round(3*sin(t/410+.9*n));
   r(x-a,y,2*a+1,1,'#fffddd');r(x,y-a,1,2*a+1,'#fffddd')
  }
  if(n===0){
   const v=y-27+2*sin(t/615);
   r(x-11,v-7,23,15,'#431933');r(x-10,v-6,21,13,'#ffbd50');
   r(x-9,v-5,19,9,'#fff5b0');r(x-7,v-3,9,2,'#4f3154');r(x-7,v+1,6,1,'#8a4061');
   r(x+4,v-3,4,6,'#db3c65');r(x-8,y-11,16,1,'#dfffff')
  }
  if(n===4){
   const a=t/2300;
   for(let j=0;j<18;j++)r(x+sin(a)*j,y-22+cos(a)*j*.59,3,2,'#2556a3')
  }
  if(n===5){
   for(let j=0;j<4;j++){
    const f=(t/2440+j/4)%1,u=x-25+f*14+2*cos(f*8),v=y-35-30*f,a=3+round(f*4);
    if(f<.84){r(u-a,v-a,2*a,2*a,'#f5dcff42');r(u-a+2,v-a-2,a+1,a,'#ffe8fa56')}
   }
  }
  if(n===6){
   for(let j=0;j<5;j++){
    const f=(t/1700+j/5)%1;
    r(x-39+4*sin(6*f),y-51-22*f,2,2,'#b1ffff')
   }
  }
  if(n===7){
   for(const [a,b,p,col,speed] of [[48,15,-.46,'#6dfcef',920],[42,20,.69,'#ff78b1',-1380],[18,39,.23,'#fffadb',2160]]){
    const f=t/speed+p*2,u=x+a*cos(f)*cos(p)-b*sin(f)*sin(p),v=y-42+a*cos(f)*sin(p)+b*sin(f)*cos(p);
    r(u-3,v-4,7,9,'#10102f');r(u-4,v-3,9,7,'#10102f');
    r(u-3,v-2,7,5,col);r(u-2,v-3,5,7,col);r(u-1,v-2,2,2,'#fffde0')
   }
  }
 }
}
