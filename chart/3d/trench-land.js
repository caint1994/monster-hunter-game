'use strict';
// Route 12. The same distance fields carve the seabed and its collision map.
// The power line is continuous. Every survey station has two ways back to it.
function buildPearlTrench(){
 const W=216,H=112,w=W*16,h=H*16;
 const {min,max,floor,round,sin,cos,sqrt,abs,PI}=Math,tau=2*PI;
 const random=prng(1248191),roll=a=>floor(random()*a),route=x=>roadY(11,x);
 const blocked=new Set(),post={x:6,y:39},glows=[];
 const trench={beacons:[],bubbles:[],sparks:[],fish:[],rotors:[],vents:[]};
 const stride=w>>1,at=(x,y)=>(y>>1)*stride+(x>>1);
 const layer=()=>new Int8Array(stride*(h>>1)).fill(-127);
 const bed=layer(),walk=layer(),rail=layer();
 function drawPath(field,radius,points){
  for(let i=2;i<points.length;i+=2){
   const X=px(points[i-2]),Y=py(points[i-1]),U=px(points[i]),V=py(points[i+1]);
   const dx=U-X,dy=V-Y,inv=1/(dx*dx+dy*dy||1),pad=radius+35;
   const l=max(0,min(X,U)-pad)&~1,right=min(w,max(X,U)+pad);
   const top=max(0,min(Y,V)-pad)&~1,end=min(h,max(Y,V)+pad);
   for(let y=top;y<end;y+=2)for(let x=l;x<right;x+=2){
    const j=at(x,y),f=min(1,max(0,((x-X)*dx+(y-Y)*dy)*inv));
    field[j]=max(field[j],round(radius-sqrt((x-X-f*dx)**2+(y-Y-f*dy)**2)))
   }
  }
 }
 const cove=(x,y,a)=>drawPath(bed,a,[x,y,x,y]);
 const path=(a,...p)=>{drawPath(bed,a,p);drawPath(walk,18,p)};
 // Divers can always return to the same section of the line. The wall
 // narrows between each pair of chambers, directly under a rival gate.
 const sites=[],docks=[];
 for(let i=0;i<9;i++){
  const x=10+24*i,a=i%2?86:24,d=i%2?39:72;
  sites.push([x,a]);docks.push([x-3,d]);cove(x,a-1,91);cove(x-3,d-2,72)
 }
 // Bell hollow and the long nursery below the starting pontoon.
 path(47,6,route(6),6,39,10,24,4,16,5,11);
 path(33,4,16,12,8,16,18,10,24);
 path(40,10,24,16,39,6,39);
 path(40,7,route(7),4,69,7,72,4,80,5,96,13,101,12,86,16,79,7,72);
 path(28,12,86,5,96);cove(12,86,66);
 // Tide garden. An outer ridge bypasses the central chime platform.
 path(38,27,route(27),24,44,31,39,36,25,28,16,27,28,31,39);
 path(30,28,16,39,9,36,25,40,39,37,route(37));
 path(60,28,route(28),27,77,34,86,29,96,23,88,27,77);
 path(33,29,96,39,101,40,72,34,86);cove(26,75,76);
 // A wreck on a basalt ledge, with a coral garden beyond the keel.
 path(41,60,route(60),64,39,58,24,52,16,61,13,65,21,64,39);
 path(32,58,24,50,35,64,39);
 path(49,52,route(52),55,72,60,86,53,96,48,78,55,72);
 path(32,60,86,63,101,65,78,55,72);cove(61,87,63);
 // The whirlpool. One high shelf and a deep hook curl around the vane.
 path(53,76,route(76),79,39,74,26,76,16,84,25,88,39,79,39);
 path(29,76,16,84,8,89,17,84,25);cove(85,22,81);
 path(35,76,route(76),72,72,77,96,82,86,88,90,88,route(88));
 path(55,72,72,82,68,88,76,82,86);
 // Vent field. Split routes around the fault and a low, narrow return.
 path(38,100,route(100),96,37,106,24,100,16,113,10,112,39,110,route(110));
 path(27,106,24,112,39);cove(99,18,62);
 path(44,108,route(108),103,72,98,82,101,96,108,86,112,70,103,72);
 path(26,101,96,112,101,108,86);
 // A cleft above the listening cave, then a deepwater crescent.
 path(42,124,route(124),127,39,120,32,124,16,132,25,136,39,127,39);
 path(28,124,16,134,9,132,25);cove(132,24,74);
 path(36,126,route(126),120,66,130,86,125,96,135,100,130,86);
 path(44,136,route(136),137,73,130,86);cove(122,70,62);
 // The two laboratories are connected by a short diagonal service tunnel.
 path(33,148,route(148),146,33,148,16,154,24,160,39,157,route(157));
 path(49,146,33,154,24,160,13,148,16);
 path(54,147,route(147),151,72,156,86,149,96,145,83,151,72);
 path(28,149,96,158,103,161,81,156,86);cove(147,95,60);
 // Blue lanterns. A ribbon over open water crosses the outer circuits.
 path(41,178,route(178),175,39,184,39,180,25,172,16,169,33,175,39);
 path(33,172,16,180,10,184,19,180,25);
 path(39,172,route(172),169,66,176,78,178,86,173,96,168,83,176,78);
 path(47,184,route(184),184,70,178,86,184,99,173,96);
 // Final dome and the sunken berths beyond the last dive pod.
 path(38,198,route(198),194,40,196,16,202,24,208,39,206,route(206));
 path(40,196,16,205,10,211,19,202,24,194,40);
 path(44,197,route(197),199,72,204,86,197,96,194,80,199,72);
 path(40,199,72,210,70,210,96,204,86);cove(210,70,65);
 const spine=[];
 for(let x=4;x<=211;x++)spine.push(x,route(x));
 drawPath(rail,38,spine);
 for(let i=0;i<8;i++){
  const gx=20+i*24;
  for(let x=px(gx)-16;x<=px(gx)+16;x+=2)for(let y=0;y<h;y+=2)bed[at(x,y)]=walk[at(x,y)]=-127
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const j=at(px(x),py(y));
  if(rail[j]<5&&bed[j]<13)blocked.add(x+','+y)
 }
 // The threshold itself stays clear, including when approached from a side.
 for(const [x,y] of sites)for(let u=x-2;u<=x+2;u++)for(let v=y-5;v<y;v++)blocked.add(u+','+v);
 for(const [x,y] of docks)for(let u=x-1;u<=x+1;u++)for(let v=y-3;v<y;v++)blocked.add(u+','+v);
 // Only the flat fallback needs the 3456 by 1792 pixel seabed.
 let flat,mini;
 function sonarChart(){
  const canvas=tileCanvas(W*4,H*4),ctx=canvas.getContext('2d');
  const data=ctx.createImageData(W*4,H*4),bytes=data.data;
  const sea=[[12,40,76],[17,54,87],[23,69,100]],shelf=[[38,122,145],[99,95,156],[41,133,139],[48,130,152],[144,87,110],[83,90,154],[40,128,150],[72,110,168],[37,116,142]];
  for(let y=0;y<H*4;y++)for(let x=0;x<W*4;x++){
   const j=at(x*4+2,y*4+2),d=4*(y*W*4+x),sand=bed[j],line=rail[j];
   const tone=line>0?(line>29?[255,105,116]:[54,82,117]):
    sand<0?sea[sand< -26?0:sand< -10?1:2]:sand<7?[88,204,203]:
    walk[j]>0?[161,212,200]:shelf[min(8,floor((x+13)/96))];
   bytes[d]=tone[0];bytes[d+1]=tone[1];bytes[d+2]=tone[2];bytes[d+3]=255
  }
  ctx.putImageData(data,0,0);return canvas
 }
 function paintSeabed(){
 const cv=tileCanvas(w,h),c=cv.getContext('2d');
 const ink='#080f2b',night='#122049',slate='#26396b',blue='#395e90',steel='#6793b6',silver='#a6cfe0',
  pearl='#ddffff',white='#fffadd',teal='#0b667e',aqua='#10aeb3',mint='#4cf5db',lemon='#fff28a',
  rust='#673846',bronze='#a3513c',copper='#dd7d39',gold='#ffbf54',peach='#ffde92',
  grape='#492d65',purple='#7e4c9e',lilac='#b69aec',plum='#802c69',red='#c93563',pink='#ff6187',rose='#ffadc0';
 const page=c.createImageData(w,h),pix=new Uint32Array(page.data.buffer);
 const bytes=new Uint8Array(4),word=new Uint32Array(bytes.buffer),cache=Object.create(null);
 function colour(k){
  const n=parseInt(k.slice(1),16);
  bytes[0]=n>>>16;bytes[1]=n>>>8;bytes[2]=n;bytes[3]=255;
  return cache[k]=word[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),u=min(w,round(x+a)),v=min(h,round(y+b));
  if(l>=u)return;
  const col=cache[k]??colour(k);
  for(let j=max(0,round(y));j<v;j++)pix.fill(col,j*w+l,j*w+u)
 }
 function line(x,y,u,v,k,d=1){
  const z=max(1,round(abs(u-x)),round(abs(v-y)));
  for(let j=0;j<=z;j++)r(x+(u-x)*j/z-(d>>1),y+(v-y)*j/z-(d>>1),d,d,k)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const z=round(a*sqrt(1-j*j/((b+.3)**2)));
   r(x-z,y+j,2*z+1,1,k)
  }
 }
 function ring(x,y,a,b,k,d=1,lo=0,hi=tau){
  const n=round((hi-lo)*max(a,b)*1.3);
  for(let j=0;j<=n;j++){
   const t=lo+(hi-lo)*j/n;
   r(x+a*cos(t)-(d>>1),y+b*sin(t)-(d>>1),d,d,k)
  }
 }
 function box(x,y,a,b,k,lip=ink){r(x-1,y-1,a+2,b+2,lip);r(x,y,a,b,k)}
 function glow(x,y,a,k){glows.push([x,y,a,k])}
 function flare(x,y,z,k){
  r(x-z,y,z*2+1,1,k);r(x,y-z,1,z*2+1,k);r(x-1,y-1,3,3,k);r(x,y,1,1,white)
 }
 // Blue-green shafts of sunlight, scalloped cliff faces and a ribbon of
 // crushed shell. Material colours darken through the volcanic reaches.
 const palette=a=>a.map(colour);
 const sea=palette(['#050c23','#081332','#0a1b40','#0b2450','#0b305e','#0d416e','#104f7c','#115f87','#12728a','#178c98','#2aa6a2']);
 const rock=palette([ink,'#13173b','#202554','#293466','#335186','#3b6690','#598ca0','#74a8ae']);
 const reefs=[
  ['#12607b','#167d88','#23958c','#38a998','#60c4a0','#8cdfac'],
  ['#302668','#563984','#734792','#a2549e','#ca75a0','#f29eb1'],
  ['#18526f','#216784','#337a90','#589695','#80bfab','#b7d796'],
  ['#134f72','#156d8f','#1985a0','#38adc0','#5cdacc','#94edde'],
  ['#452867','#6a3767','#8f4459','#bc5250','#d56a47','#ff9e59'],
  ['#251c59','#383178','#554595','#7062b0','#998ad0','#c6a8e7'],
  ['#165a72','#187489','#238996','#36a8ae','#67d3c2','#8aecca'],
  ['#303171','#3b4489','#516db0','#568ec9','#89b7df','#acdbec'],
  ['#2d426a','#306084','#3d859c','#58aeb2','#8ed5bf','#c5e9cf']
 ].map(palette);
 const sand=palette([slate,'#366792','#519ba9','#69b0ba','#92c8bc','#acd9bf','#c1e6c9','#dff5d3']);
 const metal=palette([ink,night,bronze,gold,teal,mint,'#1b4363','#2b5275','#386488','#5784a2','#79b7bf',pearl]);
 const waves=Float32Array.from({length:1024},(_,j)=>sin(j*PI/512)),s=n=>waves[n&1023];
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const j=at(x,y),k=y*w+x,p=rail[j],f=walk[j],m=bed[j],hue=reefs[min(8,floor((x+54)/384))];
  const noise=s(x*12+y*14)+s(x*8-y*7)+s(x*27-y*12)*.47;
  const coast=m+3*noise+roll(3);
  let shade;
  if(coast>=0){
   const lit=round(2.5+.63*s(x*4-y*3)+.65*s(x*13+y*5)+.44*noise+roll(3)*.42);
   shade=hue[coast<2?0:coast<5?1:coast<7?5:coast<10?4:min(5,max(1,lit))];
   if(f+noise>0){
    const grain=roll(29);
    shade=sand[f<1?0:f<3?1:f<5?2:f<7?3:grain<2?4:grain<20?5:grain<28?6:7]
   }
  }else{
   const u=x+y*.25+s(y*2.6+x*.4)*10,shaft=s(u*1.9)+s(u*4)+s(u*9)*.5;
   const depth=3.3+1.1*s(x*.53+y*.88)+1.1*s(y*1.95-x*.7)+1.6*cos(y*.0019);
   shade=sea[min(10,max(0,floor(depth+shaft*.62+max(0,shaft-1.54)*3+noise*.23)))];
   if(m>-19)shade=rock[min(7,max(0,4+floor(coast*.41)))];
   if(bed[j-stride*9]>-1&&m<1)shade=rock[max(1,min(6,round(3+1.6*s(x*16)+s(y*3+x*35))))];
   if(p>-7||rail[j-7*stride]>=0)shade=metal[0]
  }
  if(p>=0){
   const seam=x%32,step=y%16;
   const edge=f<1;
   shade=metal[!edge&&p<10?9:p<2?0:p<4?2:p<6?3:p<9?1:p<11?5:
    seam===0||step===0?6:seam===2||step===2?9:7+((x>>5)^(y>>4))%2];
   if(p>10&&p<16&&(seam===4||seam===28))shade=metal[10];
   if(!edge&&p<11)shade=metal[(y>>2)%2?9:10]
  }
  pix[k]=pix[k+1]=pix[k+w]=pix[k+w+1]=shade
 }
 // A cutaway through the water column. Shoals pass behind the outcrops.
 function gap(x,y,a,b){
  if(x-a<0||x+a>=w||y-b<0||y+b>=h)return false;
  for(let u=x-a;u<=x+a;u+=8)for(let v=y-b;v<=y+b;v+=8){
   const j=at(u,v);if(bed[j]>-16||rail[j]>-11)return false
  }
  return true
 }
 function caveRock(x,y,a,b,k=0){
  const cols=k?[ink,grape,plum,red,copper,gold]:[ink,night,slate,blue,teal,aqua];
  for(let j=0;j<a*2;j+=3){
   const z=round(b*sqrt(1-(j/a-1)**2)),t=round(z*(.7+.13*sin(j*.21)+.11*sin(j*.95)));
   const f=round(1.8+sin(j*.36));
   r(x-a+j,y-t,3,t+4,cols[f]);r(x-a+j,y-t,3,2,cols[f+1]);
   if(j%18===0)r(x-a+j,y-t,1,t,cols[3])
  }
 }
 function stinger(x,y,a,k){
  const p=k?[grape,purple,lilac,rose,white]:[slate,blue,aqua,mint,pearl];
  for(let j=-3;j<=3;j++){
   const h0=24+roll(31);
   for(let z=0;z<h0;z++){
    const u=x+j*a*.23+sin(z*.17+j)*3+sin(z*.052)*4;
    r(u,y+z,j%2?1:2,2,p[z%11===5?3:1]);if(z===h0-1)r(u-1,y+z,3,4,p[3])
   }
  }
  for(let j=-a;j<=a;j++){
   const z=round(a*.83*sqrt(1-(j/(a+.3))**2)),end=round(a*.07+sin(j*.42)*2);
   r(x+j,y-z,1,z+end+1,p[1]);r(x+j,y-z,1,round(.5*z),p[2]);
   r(x+j,y-z,1,2,p[3]);r(x+j,y+end,1,2,p[3]);
   if(j%9===0)r(x+j,y-z+7,2,2,p[4])
  }
  for(let j=1;j<=3;j++)ring(x,y,a*j*.26,round(a*.8),p[3],1,PI,2*PI);
  oval(x,y-3,a>>2,3,p[3]);flare(x-a*.45,y-a*.56,4,white);
  glow(x,y-5,a*2,p[2]);trench.bubbles.push([x+5,y-8])
 }
 function whale(x,y,d){
  // Broad spotted head, pale throat, ridged back, a split crescent tail.
  for(const v of [-1,1])for(let j=0;j<35;j++){
   const z=round(14*sin(j*PI/34));
   r(x+d*(65+j)-z*.5,y-10+v*j,z+1,2,slate);
   r(x+d*(65+j)-z*.5,y-10+v*j,2,2,aqua)
  }
  for(let j=0;j<34;j++){
   const z=round(23*(1-j/34)**1.3);
   r(x+d*(j-10)-z*.5,y-10-j,z+1,2,slate);r(x+d*(j-10)-z*.5,y-10-j,2,2,aqua)
  }
  for(let j=0;j<144;j++){
   const z=round(min(1,sqrt(j/16))*(sin(j/35+.95)*9+17-j*.036));
   const u=x+d*(j-78),v=y+round(4*sin(j/37)-j*.043);
   r(u,v-z,1,z*2+1,slate);r(u,v-z,1,round(z*1.28),blue);
   r(u,v-z,1,2,aqua);r(u,v+z*.53,1,z*.47,steel);
   if(j<113&&j%5===0)r(u,v-z+roll(z)+3,2,2,mint)
  }
  for(let j=0;j<50;j++){
   const z=round((1-j/50)**1.4*10);
   r(x+d*(j-17),y+12+j*.55-z,1,z*2+2,night);
   r(x+d*(j-17),y+12+j*.55-z,1,z*2,slate);
   r(x+d*(j-17),y+12+j*.55-z,1,2,aqua)
  }
  for(let j=0;j<4;j++)line(x-d*(j*4+28),y+1,x-d*(j*4+31),y+13,slate,2);
  line(x-d*76,y+5,x-d*56,y+10,night,2);
  oval(x-d*57,y,5,5,night);oval(x-d*58,y-1,3,3,mint);r(x-d*59,y-3,2,2,white);
  glow(x-d*56,y,17,mint);trench.bubbles.push([x-d*68,y])
 }
 for(let j=0;j<8000;j++){
  const x=roll(w),y=roll(h);
  if(rail[at(x,y)]>-9||bed[at(x,y)]>-12)continue;
  const dot=roll(7);
  r(x,y,dot>4?2:1,1,dot===1?mint:dot===2?aqua:steel);
  if(j%15===0)trench.sparks.push([x,y]);
  if(j%36===0&&gap(x,y,41,19))trench.fish.push([x,y,j%5?1:-1])
 }
 const openSea=[];
 for(let j=0;j<3200;j++){
  const x=roll(w),y=roll(h),big=j<520&&openSea.length<10,a=big?102:26,b=big?47:44;
  if(!gap(x,y,a,b)||openSea.some(([u,v,z])=>abs(x-u)<z+a+12&&abs(y-v)<108))continue;
  openSea.push([x,y,a,j%4===0]);
  if(big)whale(x,y,roll(2)?1:-1);
  else if(j%4===0)stinger(x,y-12,14+roll(10),roll(2));
  else{
   caveRock(x,y,24,22+roll(23));
   if(j%6===1)trench.bubbles.push([x,y-25])
  }
 }
 // Bioluminescent sea fans, tube colonies, ribbon kelp and champagne vents.
 const blooms=[[plum,red,pink,rose],[teal,aqua,mint,pearl],[grape,purple,lilac,rose],[rust,copper,gold,lemon]];
 function fan(x,y,k,size){
  const p=blooms[k];
  function trunk(a,b,z,dx,layer){
   const u=a+dx*z,v=b-z;
   line(a,b,u,v,p[0],layer+2);line(a,b-1,u,v-1,p[1],layer+1);
   line(a-1,b-1,u-1,v-1,p[2],max(1,layer-1));
   if(layer===1){oval(u,v,2,2,p[2]);r(u-1,v-2,2,2,p[3]);return}
   trunk(u,v,z*.73,dx*.38+(roll(5)-2)*.2,layer-1);
   const dir=dx===0?(roll(2)?1:-1):Math.sign(dx);
   trunk(a+dx*z*.58,b-z*.58,z*.75,-dir*(.55+roll(7)*.13),layer-1)
  }
  for(const d of [-1,1,0])trunk(x,y,d?size*.77:size,d*(.81+roll(5)*.07),3);
  glow(x,y-size*1.48,size*2,p[2]);
  trench.sparks.push([x,y-round(size*2)])
 }
 function kelp(x,y,z,k){
  const p=blooms[k];
  for(let j=-2;j<=2;j++){
   const a=z-roll(11);
   for(let v=1;v<a;v++){
    const u=x+j*(1+v*.13)+sin(v*.29+j)*2.4;
    r(u-1,y-v,3,2,p[1]);r(u,y-v,1,2,p[2]);
    if(v%5===3)r(u-(v%2?2:0),y-v,3,2,p[3])
   }
  }
 }
 function vent(x,y,z,hot){
  const p=hot?[ink,grape,red,copper,gold,lemon]:[night,slate,teal,aqua,mint,pearl];
  for(const j of [-1,1,0]){
   const u=x+j*11,v=y-round(z*(j?.61:1));
   for(let a=0;a<y-v;a++){
    const d=4+round(4*(a/(y-v))**2)+roll(2);
    r(u-d-1,v+a,2*d+3,1,p[0]);r(u-d+1,v+a,2*d-1,1,p[1]);r(u-d+2,v+a,3,1,a<5?p[3]:p[2])
   }
   oval(u,v,7,4,p[0]);oval(u,v-1,6,3,p[3]);oval(u,v-1,4,2,p[4]);
   r(u-3,v-2,5,1,p[5]);glow(u,v,20,p[3]);
   if(!j)(hot?trench.vents:trench.bubbles).push([u,v])
  }
 }
 function starfish(x,y){
  for(let j=0;j<5;j++){
   const a=j*tau/5;
   line(x,y,x+5*sin(a),y-4*cos(a),plum,3);line(x,y-1,x+5*sin(a),y-1-4*cos(a),pink,2)
  }
  r(x-1,y-2,3,3,lemon)
 }
 const gardens=[];
 for(let i=0;i<53000;i++){
  const x=roll(w-60)+30,y=roll(h-86)+60,j=at(x,y);
  if(rail[j]>-8||bed[j]<9||walk[j]>-5)continue;
  if(i%7)r(x,y,2,2,i%3===0?pearl:i%3===1?teal:mint);
  else if(i%5===0)starfish(x,y);
  else{
   if(bed[j]>18||gardens.some(([u,v])=>abs(x-u)<36&&abs(y-v)<41))continue;
   let clear=true;
   for(let a=-18;a<=18&&clear;a+=6)for(let b=-42;b<=0;b+=6){
    const l=at(x+a,y+b);
    if(walk[l]>-2||rail[l]>-4){clear=false;break}
   }
   if(clear)gardens.push([x,y])
  }
 }
 gardens.sort((a,b)=>a[1]-b[1]);
 for(const [x,y] of gardens){
  const k=roll(4),area=floor((x+54)/384);
  caveRock(x,y,15,10,area===4);
  if(area===4&&roll(3))vent(x,y,19+roll(15),true);
  else if(area===1||roll(4)<2)fan(x,y,k,11+roll(8));
  else if(roll(4))kelp(x,y,17+roll(17),k);
  else vent(x,y,14+roll(14),false)
 }
 // Gardens rooted in the chasm frame the routes without hiding a single
 // tile of the shell track. Several shelves carry a whole colony.
 for(const [x,y,a,jelly] of openSea){
  if(jelly||a>26||!gap(x,y+6,34,38))continue;
  const k=roll(4);
  oval(x,y+27,27,6,night);caveRock(x,y+22,26,21);
  if(k===0)vent(x,y+12,23+roll(15),x>1440&&x<1900);
  else{
   kelp(x-16,y+19,28,k);kelp(x+15,y+16,26,blooms.length-1-k);
   fan(x,y+12,roll(4),20+roll(7))
  }
 }
 for(let j=0;j<1600;j++){
  const x=roll(w-96)+48,y=roll(h-118)+80;
  if(!gap(x,y,34,49)||openSea.some(([u,v,a])=>abs(u-x)<a+40&&abs(v-y)<94))continue;
  openSea.push([x,y,34]);caveRock(x,y+32,29,27);
  const k=roll(4);
  kelp(x-11,y+15,42,k);kelp(x+10,y+24,34,k);fan(x,y+19,(k+2)%4,22)
 }
 // Small growths along the cliff lip. Keep an entire tile clear around
 // both the survey stations and the path, including its narrowest bends.
 const gardens2=[];
 for(let n=0;n<30000;n++){
  const x=roll(w-40)+20,y=roll(h-60)+40,j=at(x,y);
  if(bed[j]<7||bed[j]>16||walk[j]>-10||rail[j]>-10)continue;
  if(gardens.some(([u,v])=>abs(u-x)<22&&abs(v-y)<36)||gardens2.some(([u,v])=>abs(u-x)<19&&abs(v-y)<22))continue;
  if([y-17,y].some(a=>[x-8,x+8].some(b=>walk[at(b,a)]>0||rail[at(b,a)]>0)))continue;
  gardens2.push([x,y]);const k=roll(4);
  if(roll(4)===0)fan(x,y,k,7+roll(3));
  else if(roll(3)===0)kelp(x,y,13+roll(7),k);
  else for(let i=-1;i<=1;i++){
   const u=x+i*6,z=7+roll(8),p=blooms[k];
   box(u-2,y-z,5,z,p[1]);r(u-2,y-z,2,z,p[2]);
   oval(u,y-z,4,2,p[2]);r(u-2,y-z,5,1,p[0]);r(u-1,y-z-2,3,1,p[3])
  }
 }
 // Relic chains and porcelain fragments are caught between the columns.
 // Only the far water takes these outlines, leaving the shell road clear.
 for(let j=0;j<950;j++){
  const x=roll(w-68)+34,y=roll(h-116)+58;
  if(!gap(x,y,27,43)||openSea.some(([u,v,a])=>abs(x-u)<a+28&&abs(y-v)<96))continue;
  openSea.push([x,y,30]);
  if(j%2){
   const z=16+roll(25);
   for(let n=0;n<z;n++){
    const a=round(12+n*.25);
    r(x-a,y-10+n,2*a+1,1,night);r(x-a+2,y-10+n,a,1,slate);
    r(x-a+4,y-10+n,3,1,blue)
   }
   oval(x,y-10,14,7,ink);oval(x,y-11,13,6,steel);oval(x,y-11,10,4,night);
   for(let n=0;n<3;n++)ring(x,y-18+n*8,5,6,teal,2);
   kelp(x+10,y+z-7,24,1)
  }else{
   for(let n=0;n<9;n++)ring(x+sin(n*.7)*4,y-38+n*8,n%2?2:5,6,blue,2);
   ring(x,y+19,17,16,steel,3,0,PI);line(x,y+17,x,y+34,steel,4);line(x-8,y+18,x+8,y+18,steel,4);
   flare(x+6,y+18,3,aqua)
  }
 }
 // Forged edging on the main service line and a matching enamel dial
 // under each checkpoint. Insulators sit between the player and the wall.
 function band(x,y,z,k=gold){
  box(x-z,y-2,z*2+1,5,bronze);r(x-z,y-2,z*2+1,2,k);r(x-z+1,y-2,z,1,white);
  for(let j=-1;j<=1;j+=2)r(x+j*(z-2),y+1,2,2,peach)
 }
 function bulb(x,y,k,a=5){
  oval(x,y,a+2,a+2,ink);oval(x,y,a+1,a+1,bronze);oval(x,y,a,a,k);
  r(x-2,y-2,3,2,white);glow(x,y,a*4,k)
 }
 function pillar(x,y,z,k){
  oval(x,y,9,4,night);
  box(x-5,y-z,11,z-3,slate);r(x-4,y-z,3,z-4,steel);r(x,y-z,2,z-5,k);
  band(x,y-4,7);band(x,y-z,7);bulb(x,y-z-7,k);
  trench.sparks.push([x,y-z-7])
 }
 function latch(x,y,a,b,k){
  box(x,y,a,b,slate);r(x+1,y+1,a-2,b-3,k);r(x+2,y+1,a-4,1,silver);
  for(const i of [2,a-4])for(const j of [2,b-4]){r(x+i,y+j,2,2,night);r(x+i,y+j,1,1,pearl)}
 }
 function lens(x,y,a,k=aqua){
  for(const [z,b] of [[0,ink],[1,bronze],[3,gold],[5,night],[7,k]])oval(x,y,a-z,a-z,b);
  ring(x,y,a-4,a-4,white,1,3.4,4.74);
  if(a>=12){
   oval(x,y,a-9,a-9,teal);ring(x,y,a-9,a-9,mint,1,0,2.32);
   r(x-a+10,y-4,4,3,pearl);r(x-a+14,y-7,3,2,pearl)
  }
  glow(x,y,a*1.4,k)
 }
 // An underslung copper conduit and riveted support brackets give
 // the brass service line a distinct vertical face over open water.
 for(let x=px(4);x<=px(211);x+=2){
  let y=py(route(floor(x/16)))+18;
  while(y<py(route(floor(x/16)))+75&&rail[at(x,y)]>=0)y+=2;
  if(bed[at(x,y)]>-12||bed[at(x,y+12)]>-7)continue;
  r(x,y+1,2,10,ink);r(x,y+2,2,5,slate);r(x,y+3,2,1,steel);r(x,y+8,2,2,bronze);
  if(x%32<12){r(x,y,2,15,night);r(x,y+1,2,12,x%32===2?steel:blue);r(x,y+9,2,2,gold)}
 }
 // Open rail joints mark every side route. An inlaid arrow leads off
 // the steel walkway onto the shell track.
 for(const d of [-1,1]){
  let start=-1;
  for(let u=px(4);u<px(211);u+=2){
   const v=py(route(floor(u/16)))+d*39;
   if(walk[at(u,v)]>0){if(start<0)start=u;continue}
   if(start<0)continue;
   const x=round((start+u)/2),y=py(route(floor(x/16)))+d*21;
   if(u-start>=18){
    for(let i=-5;i<=5;i++){
     r(x+i,y+d*(4-abs(i))-1,1,4,night);r(x+i,y+d*(4-abs(i)),1,2,mint)
    }
    for(let i=-1;i<=1;i+=2)bulb(x+i*12,y+d*6,mint,2)
   }
   start=-1
  }
 }
 for(let j=7;j<209;j+=5){
  const x=px(j),y=py(route(j));
  if(abs((j+6)%24-12)<4||j===7)continue;
  for(const d of [-1,1]){
   const z=y+35*d;
   if(bed[at(x,z)]>-8)continue;
   pillar(x,z,d<0?18:9,j%2?mint:gold);
   trench.bubbles.push([x,z-24])
  }
 }
 for(let i=0;i<8;i++){
  const a=18+24*i,x=px(a),y=py(route(a));
  for(const [z,b,k] of [[36,26,ink],[34,24,bronze],[33,23,gold],[30,21,night],[27,18,teal],[23,15,slate]])oval(x,y,z,b,k);
  for(let j=0;j<16;j++){
   const f=tau*j/16;
   line(x+cos(f)*20,y+sin(f)*12,x+cos(f)*29,y+sin(f)*19,j%4?aqua:lemon,2)
  }
  for(let j=0;j<4;j++){
   const f=j*PI/2;line(x,y,x+cos(f)*23,y+sin(f)*16,night,5);line(x,y,x+cos(f)*22,y+sin(f)*15,pearl,2)
  }
  bulb(x,y,mint);
  for(const d of [-1,1]){
   const u=x+d*29;pillar(u,y-32,24,d===1?gold:mint);
   line(u,y-50,u+d*10,y-54,ink,3);
   for(let j=0;j<16;j++)r(u+d*7-5,y-51+j,11-max(0,j-9),1,j===0||j===13?lemon:d===1?red:teal);
   flare(u+d*7,y-45,3,white)
  }
 }
 // The brass cradles and glass pressure tubes share fittings with the
 // main line. Docks have a bright plus sign for healing.
 function dais(x,y,a){
  for(const [v,b,k] of [[2,2,ink],[0,2,slate],[-3,1,blue],[-5,0,silver],[-7,0,bronze],[-8,-2,gold],[-9,-4,night],[-10,-6,slate]])oval(x,y+v,a+b,11,k);
  for(let j=-2;j<=2;j++)r(x+j*8-1,y+3,4,2,mint)
 }
 function dome(x,y,a,k){
  for(let j=-a;j<=a;j++){
   const z=round(sqrt(a*a-j*j));
   r(x+j,y-z-2,1,z+2,ink);
   r(x+j,y-z,1,z,k);r(x+j,y-z,1,2,mint);
   if(j<-a*.45)r(x+j,y-z+2,1,z*.63,aqua)
  }
  ring(x,y,a-4,a-4,pearl,2,PI+.35,PI+1.22);
  r(x-a+6,y-4,5,2,mint)
 }
 for(const [u,v] of docks){
  const x=px(u),y=py(v);
  dais(x,y,31);
  for(const d of [-1,1])pillar(x+d*24,y-8,20,mint);
  box(x-16,y-45,33,35,teal);r(x-14,y-42,29,31,aqua);r(x-11,y-42,24,31,night);
  dome(x,y-45,17,teal);
  for(const d of [-1,1]){
   box(x+d*15-2,y-45,5,34,steel);r(x+d*15-2,y-44,2,32,pearl)
  }
  band(x,y-45,20,mint);band(x,y-12,20,mint);
  oval(x,y-29,11,11,teal);r(x-3,y-38,7,19,pearl);r(x-9,y-32,19,7,pearl);
  glow(x,y-29,35,mint);trench.bubbles.push([x-12,y-49]);
  trench.sparks.push([x+24,y-35])
 }
 function gear(x,y,a,k=gold){
  for(let j=0;j<8;j++){
   const f=j*PI/4;line(x+cos(f)*(a-3),y+sin(f)*(a-3),x+cos(f)*(a+3),y+sin(f)*(a+3),ink,6);
   line(x,y,x+cos(f)*(a+3),y+sin(f)*(a+3),k,3)
  }
  ring(x,y,a,a,ink,5);ring(x,y,a,a,k,3);bulb(x,y,mint,4)
 }
 function wire(x,y,u,v,k){
  let a=x,b=y;
  for(let j=1;j<=12;j++){
   const t=j/12,l=x+(u-x)*t,h=y+(v-y)*t+sin(t*PI)*10;
   line(a,b,l,h,ink,4);line(a,b-1,l,h-1,k,1);a=l;b=h
  }
 }
 function tube(x,y,u,v,k){
  line(x,y,u,v,ink,9);line(x,y,u,v,k,7);line(x-2,y-1,u-2,v-1,peach,2)
 }
 function bell(x,y,a,k){
  for(let j=-a;j<=a;j++){
   const h=round(sqrt(a*a-j*j)*.77);
   r(x+j,y-h,1,h+3,ink);r(x+j,y-h+2,1,h+1,k)
  }
  for(let j=0;j<a*.9;j++){
   const d=a+round(j*j*.48/a);
   r(x-d-1,y+j,2*d+3,1,ink);r(x-d,y+j,2*d+1,1,k);r(x+d-5,y+j,5,1,bronze);
   if(d>=9)r(x-d+3,y+j,3,1,peach)
  }
  const bottom=y+round(a*.9);
  oval(x,bottom+4,5,5,ink);oval(x,bottom+4,4,4,gold);band(x,bottom,round(a*1.4));
  ring(x,y,a-2,round(a*.77)-3,peach,2,PI+.25,PI+1.26)
 }
 for(const [i,[u,v]] of sites.entries()){
  const x=px(u),y=py(v);
  dais(x,y,50);
  for(const d of [-1,1]){
   wire(x+d*43,y-20,x+d*13,y-39,steel);
   pillar(x+d*43,y-8,13,mint)
  }
  if(i===0){
   // Acoustic diving bell, suspended over a small pool of living light.
   oval(x,y-10,32,7,teal);ring(x,y-10,28,5,mint);
   for(const d of [-1,1])tube(x+37*d,y-15,x+20*d,y-78,bronze);
   band(x,y-78,29);bulb(x,y-82,mint);
   wire(x-22,y-75,x,y-64,gold);wire(x+22,y-75,x,y-64,gold);
   box(x-7,y-70,15,10,bronze);band(x,y-66,10);
   bell(x,y-46,24,copper);lens(x,y-44,17);
   for(let j=0;j<3;j++)ring(x,y-44,4+j*3,4+j*3,mint,1,3.8,5.55);
   flare(x,y-44,3,pearl);trench.bubbles.push([x+20,y-50])
  }
  if(i===1){
   // A fan of anemones shelters three enamel chimes.
   for(const d of [-1,1]){
    fan(x+d*33,y-11,d<0?0:1,21);
    tube(x+d*33,y-15,x+d*33,y-58,bronze)
   }
   ring(x,y-53,33,24,ink,7,PI,tau);ring(x,y-53,33,24,copper,5,PI,tau);
   ring(x,y-53,33,24,peach,2,PI,tau);band(x,y-56,41);
   for(let j=-1;j<=1;j++){
    const a=x+j*22,b=y-39+abs(j)*6;
    box(a-1,y-55,3,18,gold);bell(a,b,8,[pink,gold,mint][j+1])
   }
   bulb(x,y-76,pink,6);flare(x,y-77,7,white)
  }
  if(i===2){
   // The wreck has snapped yards, a torn sail, a wheel and engine orders.
   line(x-16,y-18,x-27,y-82,ink,6);line(x-16,y-18,x-27,y-82,copper,3);
   line(x-44,y-62,x+4,y-73,ink,5);line(x-44,y-62,x+4,y-73,gold,2);
   for(let j=0;j<38;j++){
    const a=x-41+j,b=y-61-round(j*.23),z=22+round(sin(j*.3)*4)-j%6;
    r(a,b,1,z,steel);r(a,b,1,z-3,silver);
    if(j%6===2)r(a,b+z-6,1,6,blue)
   }
   for(let j=0;j<27;j++){
    const a=47-round(j*.7),b=y-40+j;
    r(x-a-1,b,a*2+3,1,ink);r(x-a,b,2*a+1,1,j%7===0?rust:j===1?gold:bronze)
   }
   for(let j=-2;j<=2;j++)bulb(x+14*j,y-29,peach,3);
   band(x,y-41,46);gear(x-23,y-44,10);
   tube(x+19,y-20,x+19,y-58,bronze);
   lens(x+19,y-58,19);ring(x+19,y-58,11,11,gold,3,PI,tau);
   line(x+19,y-58,x+26,y-67,pink,3);bulb(x+19,y-58,pearl,2);
   kelp(x-41,y-11,23,1)
  }
  if(i===3){
   // Gimballed current reader. The impeller is drawn above the housing.
   for(const d of [-1,1]){
    tube(x+d*28,y-12,x+d*14,y-43,copper);
    ring(x,y-45,42,24,aqua,2,d===1?0:PI,d===1?PI:tau)
   }
   lens(x,y-46,35);gear(x-32,y-23,7);gear(x+32,y-23,7);
   for(let j=0;j<12;j++){
    const a=j*PI/6;line(x+cos(a)*27,y-46+sin(a)*27,x+cos(a)*31,y-46+sin(a)*31,peach,2)
   }
   trench.rotors.push([x,y-46]);trench.bubbles.push([x-29,y-38])
  }
  if(i===4){
   // A relief valve fed by the two hottest chimneys.
   for(const d of [-1,1]){
    caveRock(x+d*27,y-10,26,48,1);vent(x+d*28,y-28,d<0?46:33,true);
    tube(x+d*30,y-26,x+d*30,y-43,copper);
    tube(x+d*30,y-43,x,y-43,copper)
   }
   box(x-14,y-44,29,29,slate);band(x,y-19,17);
   for(let j=-1;j<=1;j++)r(x+j*7-2,y-37,4,12,pink);
   lens(x,y-46,23,red);gear(x,y-46,15,pink);glow(x,y-46,42,gold)
  }
  if(i===5){
   // Cave listening post. A suspended microphone sits in the limestone jaw.
   for(let j=-5;j<=5;j++){
    const z=round(45-1.3*j*j);
    caveRock(x+j*7,y-9,15,z+28);
    oval(x+j*7,y-23-z,12,11,night);oval(x+j*7,y-27-z,12,9,slate);
    oval(x+j*7,y-30-z,9,5,blue)
   }
   oval(x,y-32,34,30,ink);
   for(let j=-4;j<=4;j++){
    const h=5+roll(13),u=x+j*7,v=y-65+round(j*j*.9);
    for(let f=0;f<h;f++){
     const b=round(4*(1-f/h));r(u-b,v+f,2*b+1,1,purple);r(u,v+f,1,1,lilac)
    }
   }
   for(const d of [-1,1]){
    pillar(x+d*32,y-10,18,lilac);
    wire(x+d*32,y-36,x,y-43,lilac);
    ring(x,y-31,22,18,mint,2,d<0?2.4:-.7,d<0?3.84:.7)
   }
   line(x,y-63,x,y-42,silver,2);
   oval(x,y-34,10,14,slate);ring(x,y-34,10,14,gold,2);
   for(let j=-2;j<=2;j++)r(x-6,y-35+j*4,13,2,mint);
   glow(x,y-34,32,lilac);trench.bubbles.push([x-27,y-40])
  }
  if(i===6){
   // Observation capsule and the lab's two spools of recorded sound.
   for(const d of [-1,1]){
    box(x+d*34-8,y-52,17,36,steel);
    band(x+d*34,y-52,10);band(x+d*34,y-17,10);
    for(let j=0;j<4;j++)r(x+d*34-5,y-25-j*6,11,3,j===3?lemon:teal)
   }
   dome(x,y-52,31,blue);
   for(let j=-1;j<=1;j++){
    line(x-12+j*8,y-55,x+j*8,y-68,mint,2);r(x+j*8,y-68,3,3,white)
   }
   latch(x-31,y-53,63,39,blue);band(x,y-53,36);band(x,y-14,34);
   box(x-24,y-47,49,26,night);
   for(const d of [-1,1]){
    const u=x+d*11;oval(u,y-35,10,10,steel);oval(u,y-35,9,9,night);
    for(let j=0;j<3;j++)oval(u+sin(j*tau/3)*5,y-35+cos(j*tau/3)*5,3,3,silver);
    r(u-1,y-36,3,3,gold)
   }
   r(x-14,y-25,29,1,peach);glow(x,y-65,40,mint)
  }
  if(i===7){
   // Counterweighted light buoy, with an open Fresnel lens.
   for(const d of [-1,1]){
    wire(x+d*38,y-17,x+d*12,y-46,copper);wire(x+d*35,y-17,x+d*10,y-39,steel);
    tube(x+d*18,y-10,x+d*10,y-50,red)
   }
   for(let j=0;j<32;j++){
    const a=round(12+j*.35);
    r(x-a,y-46+j,2*a+1,1,j<12||j>23?red:pearl);r(x-a+1,y-46+j,5,1,j<12||j>23?pink:silver)
   }
   band(x,y-26,23);band(x,y-44,19);
   box(x-17,y-72,35,26,night);lens(x,y-59,18,gold);
   for(let j=-2;j<=2;j++)r(x-9,y-60+j*3,19,2,lemon);
   band(x,y-75,23);bulb(x,y-80,lemon);
   glow(x,y-56,59,gold);flare(x,y-60,7,white);trench.rotors.push([x,y-59,1])
  }
  if(i===8){
   // The last bell is housed in a miniature of the drowned city.
   for(const d of [-1,1]){
    const u=x+d*30;
    box(u-6,y-61,13,49,slate);r(u-4,y-58,4,42,steel);
    band(u,y-16,10);band(u,y-61,10);bulb(u,y-69,mint);
    for(let j=0;j<4;j++)r(u-4,y-55+j*9,9,3,teal);
    fan(x+d*42,y-8,d<0?2:0,13)
   }
   ring(x,y-57,31,22,ink,8,PI,tau);ring(x,y-57,31,22,gold,5,PI,tau);
   ring(x,y-57,31,22,peach,2,PI,tau);
   band(x,y-64,38);band(x,y-14,31);bulb(x,y-80,mint);
   box(x-4,y-61,9,12,bronze);bell(x,y-41,17,gold);
   flare(x-4,y-44,6,white);glow(x,y-44,38,gold)
  }
  bulb(x,y-6,night,6);trench.beacons.push([x,y-6,i])
 }
 for(const [a,b,d] of [[4,route(4),-1],[211,route(211),1],[post.x,post.y,0]]){
  const x=px(a),y=py(b);
  oval(x,y,13,4,night);box(x-4,y-22,9,20,blue);band(x,y-5,7);
  latch(x-20,y-38,41,22,night);
  if(d){
   r(x-12,y-28,25,3,mint);
   for(let i=0;i<7;i++)r(x+d*(6+i),y-33+i,2,13-2*i,pearl);
   bulb(x-24*d,y-25,gold,4)
  }else{
   box(x-12,y-34,25,15,peach);
   for(let j=0;j<3;j++)r(x-9,y-32+j*4,16-j*3,2,rust);
   oval(x+7,y-24,4,4,red)
  }
 }
 c.putImageData(page,0,0);
 for(const [x,y,a,k] of glows){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+'80');g.addColorStop(.42,k+'33');g.addColorStop(1,k+'00');
  c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return cv
 }
 return {i:11,W,H,get cv(){return flat??=paintSeabed()},get chartImage(){return mini??=sonarChart()},blocked,post,decor:[],surf:[],glints:[],vents:[],falls:[],trench,bed,walk,rail,at,sites,docks,roadY:route}
}
function drawTrenchLand(c,t){
 const {round,sin,cos,PI}=Math,q=world.trench,r=pencil(c);
 const left=cameraX-85,right=cameraX+surface.width+85,top=cameraY-85,bottom=cameraY+surface.height+85;
 const visible=(x,y)=>x>left&&x<right&&y>top&&y<bottom;
 if(reduced)t=0;
 for(const [x,y,d] of q.fish)if(visible(x,y)){
  const a=x+29*sin(x+t/2800),b=y+12*cos(y+t/2100),dir=cos(x+t/2800)<0?-1:1;
  for(let j=0;j<4;j++){
   const u=round(a-j*9*dir),v=round(b+j*(j%2?4:-3)+sin(t/230+j));
   const k=d===1?'#55c9db':'#f3a477';
   r(u-4,v-1,9,3,'#102447');r(u-3,v-2,7,3,k);r(u-4*dir-1,v-2,2,4,k);
   r(u+dir,v-2,2,1,'#f8ffff')
  }
 }
 for(const [x,y] of q.bubbles)if(visible(x,y)){
  for(let j=0;j<3;j++){
   const f=(t/3400+x*.04+j/3)%1,u=x+5*sin(x+f*8),v=y-f*77,a=1+round(f*2);
   r(u-a,v-a,2*a,1,'#deffffbf');r(u-a-1,v-a+1,1,2*a-1,'#76edff9f');
   r(u+a,v-a+1,1,2*a-1,'#76edff9f');r(u-a,v+a,2*a,1,'#56d7e781')
  }
 }
 for(const [x,y] of q.vents)if(visible(x,y)){
  for(let j=0;j<6;j++){
   const f=(t/2050+j/6+x*.03)%1,u=x+sin(9*f+y)*4,v=y-58*f,a=round(2+6*f);
   r(u-a,v-a,2*a,2*a,'#fb734333');r(u-1,v-1,2,2,f<.5?'#ffe781':'#ff8986')
  }
 }
 for(const [x,y] of q.sparks)if(visible(x,y)){
  const v=sin(t/420+x*.55+y*.79);
  if(v>.6){
   const z=round((v-.57)*10);
   r(x-z,y,z*2+1,1,'#fff6ae');r(x,y-z,1,z*2+1,'#c4ffff')
  }
 }
 for(const [x,y,lamp] of q.rotors)if(visible(x,y)){
  if(lamp){
   const d=sin(t/1380);
   for(let j=0;j<35;j++)r(x+j*d*2,y-j*.12-1,3,2+j*.19,'#fff8ad27')
  }else{
   for(let j=0;j<4;j++){
    const a=t/1500+j*PI*.5;
    for(let i=0;i<19;i++){
     const z=2+round(i*.2);
     r(x+cos(a+i*.037)*i-z,y+sin(a+i*.037)*i-z,z*2,z*2,j%2?'#63ffe9':'#ffc95b')
    }
   }
   r(x-4,y-4,9,9,'#11365e');r(x-2,y-2,5,5,'#fffbd3')
  }
 }
 // Threads of current slip between the station walls at the tide vane.
 for(let i=0;i<22;i++){
  const y=py(77)+i*7,x=px(81);
  if(!visible(x,y))continue;
  const f=(i*.143+t/3300)%1,a=round(x-80+f*153),b=round(y+5*sin(f*8+i));
  const water=u=>world.blocked.has(Math.floor(u/16)+','+Math.floor(b/16));
  if(water(a)&&water(a+14)){
   r(a,b,12,1,'#75efe99c');r(a+8,b-1,7,1,'#acfff9af')
  }
 }
 const step=progress.roads.trench?.step||0;
 for(const [x,y,n] of q.beacons)if(visible(x,y)){
  const k=n<step?'#42ffda':n===step?'#ffdc59':'#ec668d';
  r(x-5,y-3,11,7,k);r(x-3,y-5,7,11,k);
  if(n<=step){
   const a=n===step?7+round(3*sin(t/360)):3;
   r(x-a,y,2*a+1,1,'#ffffde');r(x,y-a,1,2*a+1,'#ffffde')
  }
 }
}
