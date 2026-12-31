'use strict';
// Foundry Run. Six trestles carry the mountain line through terraces in a
// basalt gorge. The footpaths, cliff lips and collision share one survey.
function buildFoundryRun(){
 const W=144,H=96,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {sin,cos,PI,round,floor,sqrt,min,max,abs}=Math;
 const random=prng(736428),pick=a=>floor(random()*a);
 const gates=[18,40,63,85,108,130],blocked=new Set(),works={smoke:[],falls:[],gears:[],lights:[],steam:[],pools:[],sparks:[],flags:[]};
 const ink='#201d38',slate='#353350',shadow='#292945',iron='#585875',steel='#808aa1',mist='#a1c1ce',frost='#def2e6',
  oak='#5d3442',walnut='#85473e',copper='#bd643e',rust='#e88541',amber='#ffb840',honey='#ffe077',cream='#fff6cf',
  red='#a62f46',flame='#f24d2b',sea='#126174',blue='#178792',aqua='#4bceca',ice='#a7f9e2',leaf='#196350',mint='#7ed753';
 const r=pencil(c);
 function line(x,y,u,v,color,z=1){
  const n=round(max(1,abs(x-u),abs(y-v)));
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,z,z,color)
 }
 function oval(x,y,a,b,color){
  for(let j=-b;j<=b;j++){
   const k=round(a*sqrt(1-j*j/(b+.3)/(b+.3)));
   r(x-k,y+j,k*2+1,1,color)
  }
 }
 function box(x,y,a,b,k,edge=ink){r(x-2,y-2,a+4,b+4,edge);r(x,y,a,b,k)}
 function wall(a,b,i,j){
  for(let y=b;y<b+j;y++)for(let x=a;x<a+i;x++)blocked.add(x+','+y)
 }
 function stud(x,y){
  r(x-2,y-2,5,5,ink);r(x-1,y-1,3,3,copper);r(x-1,y-1,2,2,cream)
 }
 function strip(x,y,a,b,k,t){
  box(x,y,a,b,k);r(x,y,a,2,t);r(x,y,2,b,t);r(x+2,y+b-3,a-2,3,shadow)
 }
 function lamp(x,y,high=27){
  oval(x,y,8,3,'#20193866');box(x-1,y-high,3,high,steel);
  r(x-4,y-4,9,5,ink);r(x-3,y-4,7,2,amber);
  const v=y-high;
  box(x-4,v-8,9,11,amber);r(x-2,v-7,5,8,cream);
  r(x-7,v-12,15,3,ink);r(x-4,v-14,9,2,rust);r(x-1,v-17,3,3,ink);
  works.lights.push([x,v-3])
 }
 function duct(x,y,size,vertical=false){
  const bar=(u,v,i,j,col)=>vertical?r(x+v,y+u,j,i,col):r(x+u,y+v,i,j,col);
  bar(0,-7,size,14,ink);bar(0,-5,size,10,walnut);
  bar(0,-5,size,7,copper);bar(0,-3,size,3,amber);bar(0,-3,size,1,cream);
  for(let a=2;a<size;a+=31){
   bar(a-2,-9,7,18,ink);bar(a,-7,3,14,steel);bar(a,-6,3,5,frost)
  }
 }
 const stride=w/2,cell=(x,y)=>(x>>1)+(y>>1)*stride;
 const bank=new Int16Array(stride*h/2).fill(-200),trail=new Int16Array(bank.length).fill(-200);
 function path(a,b,coords){
  for(let j=2;j<coords.length;j+=2){
   const x=px(coords[j-2]),y=py(coords[j-1]),u=px(coords[j]),v=py(coords[j+1]),dx=u-x,dy=v-y;
   const f=1/(dx*dx+dy*dy||1),m=a+12;
   const right=min(w,max(x,u)+m),bottom=min(h,max(y,v)+m);
   for(let t=max(0,min(y,v)-m)&~1;t<bottom;t+=2)for(let s=max(0,min(x,u)-m)&~1;s<right;s+=2){
    const p=cell(s,t),q=clamp(((s-x)*dx+(t-y)*dy)*f,0,1);
    const dist=sqrt((s-x-dx*q)**2+(t-y-dy*q)**2);
    bank[p]=max(bank[p],a-dist);trail[p]=max(trail[p],b-dist)
   }
  }
 }
 const spine=[4,18,36,40,58,64,80,86,104,110,126,139];
 // Interpolate between survey stakes, so a diagonal rail follows the
 // same slope as the walking grid without jumping a tile at each tie.
 function center(x){
  const stop=spine.findIndex(a=>x<=px(a));
  if(stop<=0)return py(roadY(7,stop<0?139:4));
  const a=spine[stop-1],b=spine[stop],from=roadY(7,a),to=roadY(7,b);
  return py(from+(to-from)*(x-px(a))/(px(b)-px(a)))
 }
 path(73,28,spine.flatMap(x=>[x,roadY(7,x)]));
 // Pine shelf, the pilot's gliding field and the old observatory descent.
 const post={x:8,y:29};
 path(51,16,[8,48,8,40,12,35,8,29,5,24,5,16,12,15,12,19,8,29]);
 path(42,9,[8,40,4,37,4,31,8,29,13,27,12,19]);
 path(55,15,[11,48,11,54,6,58,9,62,13,63,13,72,6,82]);
 path(44,10,[5,48,5,55,6,58,5,67,8,71,13,72]);
 path(43,8,[8,71,4,76,6,82,12,84,13,81]);
 // The ticket hall loop, freight elevators and sheltered hot baths.
 path(55,15,[26,44,26,31,31,27,35,25,35,18,30,18,26,21,22,13]);
 path(50,10,[26,31,22,29,22,24,26,21,30,11,34,12,35,18]);
 path(46,10,[31,27,34,32,34,41]);
 path(56,16,[30,43,30,52,25,56,25,62,32,62,33,69,27,73,24,76]);
 path(45,9,[25,56,22,48,24,45,25,43]);
 path(46,11,[30,52,35,51,36,61,32,62,28,67,23,67,24,76,31,81,35,79,33,69]);
 // Lower furnaces and the express dispatch building.
 path(56,15,[51,45,52,36,45,30,47,24,54,18,58,13]);
 path(51,11,[45,30,44,36,47,41,51,42,58,36,58,27,54,23,54,18]);
 path(44,10,[47,24,45,17,50,12,54,11,58,13,59,19,54,18]);
 path(60,14,[48,44,48,55,44,60,48,67,55,67,59,61,59,54,56,48]);
 path(49,10,[48,55,51,59,59,61,59,72,54,76,51,83,45,79,45,73,48,67]);
 path(44,9,[55,67,54,76]);
 // The crossing and two broken sidings above the slag channels.
 path(57,14,[73,53,73,44,69,39,69,33,74,28,74,21,69,13]);
 path(48,9,[69,33,67,22,69,13,77,12,81,17,79,22,74,28,81,31,80,37,75,41,73,44]);
 path(51,12,[80,37,82,44,78,49,79,56]);
 path(53,15,[72,52,72,60,67,65,75,69,80,67,80,58,78,54]);
 path(49,10,[72,60,77,63,80,67,81,73,80,81,73,84,68,79,67,74,67,65]);
 path(42,9,[75,69,75,77,80,81]);
 // Crane quay, wire walk and the sunken relay.
 path(55,15,[97,51,96,39,91,34,91,27,98,21,103,23,104,31,96,39]);
 path(47,10,[91,27,89,21,93,13,101,12,103,23]);
 path(44,10,[91,34,89,42,92,48,96,48]);
 path(58,15,[94,52,94,60,89,66,95,73,102,66,102,57,99,50]);
 path(51,10,[94,60,98,62,102,66,104,75,100,81,93,83,89,78,89,66]);
 path(45,9,[95,73,93,83]);
 // The guard's garden and the final signal tower, above the vanished line.
 path(53,16,[118,44,118,36,113,32,113,24,119,19,112,12]);
 path(47,11,[118,36,123,28,126,24,125,14,121,10,112,12,112,17,113,24]);
 path(39,10,[119,19,123,28]);
 path(54,16,[118,44,118,51,113,57,113,63,118,64,123,61,124,54,121,42]);
 path(49,11,[113,63,112,73,114,80,121,83,125,80,123,71,118,64]);
 path(41,8,[123,61,127,66,123,71,118,75,114,80]);
 path(58,16,[135,40,135,30,138,25,135,20]);
 path(47,10,[135,30,139,36,138,40,139,52,134,56,135,62]);
 // A distant range seen through banks of furnace smoke. Furnace heat
 // colours the lower gorge, emptying into two cold mill streams.
 const gradient=c.createLinearGradient(0,0,w,0);
 for(const [stop,k] of [[0,'#89d2e2'],[.17,'#fbce9a'],[.39,'#f29a61'],[.56,'#f17145'],[.67,'#efa085'],[.80,'#deb5a0'],[.94,'#db7f65'],[1,'#995974']])gradient.addColorStop(stop,k);
 c.fillStyle=gradient;c.fillRect(0,0,w,h);
 function cloud(x,y,a,col){
  for(let k=0;k<7;k++){
   const u=x+round((k-3)*a*.26),b=round(.35*a);
   oval(u,y-pick(6),b,4+pick(b>>1),col)
  }
  r(x-a-19,y,2*a+65,3,col)
 }
 for(let i=0;i<215;i++)cloud(pick(w),pick(h),16+pick(69),'#ffe9be');
 for(let z=0;z<4;z++){
  let base=91+z*74;
  for(let x=0;x<w;x+=2){
   const a=sin(x*.012+z*3.9),b=cos(x*.044-z),p=sin(x*.105);
   const y=round(base+47*a+17*b+5*p+pick(4));
   r(x,y,2,h-y,['#816688','#654d72','#46395e','#2e2c50'][z]);
   if(cos(x*.012+z*3.9)-sin(x*.044-z)>.15)r(x,y,2,round(28+23*a),['#c98685','#976776','#734d69','#5d3a59'][z])
  }
  if(z===3)continue;
  for(let j=0;j<37;j++){
   const x=280+pick(w-280),y=base+pick(40),d=6+pick(13),k=['#bb756e','#91596c','#653f5b'][z];
   r(x,y-30,d+14,70,k);r(x+5,y-38,d,20,k);
   if(pick(3)){
    r(x+4,y-70,d/2|0,40,k);r(x+1,y-72,(d/2|0)+6,4,k);
    for(let m=0;m<4;m++)oval(x+6+m*8,y-80-m*5,7+m*2,5,'#f8cf9266')
   }
   for(let u=0;u<d+7;u+=7)for(let v=0;v<35;v+=9)if(!pick(3))r(x+3+u,y-25+v,3,4,'#ffdc8b')
  }
 }
 // Layers at the floor of the gorge run behind every trestle.
 for(let v=370;v<h;v+=94){
  for(let x=0;x<w;x+=4){
   const u=v+round(24*sin(x*.02+v)+17*sin(x*.061)+6*cos(x*.22+v))+pick(5);
   r(x,u,4,164,['#232341','#282747','#302847','#242441'][pick(4)]);
   if(!pick(3))r(x,u,4,12+pick(44),'#403150')
  }
 }
 const lava=['#582c47','#9d3545','#ec4b2d','#ff7b31','#ffb22e','#ffd653','#fff1a2'],
  river=['#134363','#126080','#117e97','#26a4ae','#43c6c0','#6ad9cf','#c2f4ce'];
 for(let k=0;k<gates.length;k++){
  const hot=k===2||k===3||k===5,b=gates[k],p=hot?lava:river;
  for(let t=0;t<2;t++)for(let y=t?350:250;y<h;y+=2){
   const x=px(b)+(t?168:0)+round(12*sin(y*.037+k)+8*cos(y*.083)+6*cos(y*.028+k*3)),a=(t?23:41)+round(11*sin(y*.045+b))+pick(9);
   for(let j=3;j>=0;j--)r(x-a-j*7,y,(a+j*7)*2,2,p[3-j]);
   r(x-a+8,y,2*a-16,2,p[3]);
   for(let j=0;j<2;j++)r(x-pick(a)+pick(a),y,pick(12)+3,2,p[pick(5)+2])
  }
 }
 // Spillways feed the mill streams and iron channels high above the
 // trestles. Their courses cross beneath the headlands, never over them.
 for(const [j,b] of gates.entries()){
  const hot=[2,3,5].includes(j),x=px(b),p=hot?lava:river;
  for(const [u,y] of [[x,250],[x+168,350]]){
   for(let a=-88;a<88;a+=4){
    const d=floor(10*sin(a*.18)+6*sin(a*.44)+abs(a)*.46);
    r(u+a,y-68+d,4,70-d,slate);r(u+a,y-68+d,4,5,iron)
   }
   strip(u-60,y-61,120,20,iron,steel);
   for(let k=-2;k<=2;k++)stud(u+k*26,y-51);
   for(let a=-36;a<=36;a+=2){
    const z=round(4*sin(a*2.34)+.3*abs(a));
    r(u+a,y-39,2,60+z,p[3+round(sin(a*.46))]);r(u+a,y-35,2,40+z,p[4]);
    r(u+a,y-28+z,2,20+z,p[5]);r(u+a,y+8+z,2,6,p[6])
   }
   for(const s of [-1,1])strip(u+s*45-6,y-70,12,74,iron,steel);
   works.falls.push([u,y-40,hot])
  }
  for(let v=312;v<h;v+=46){
   const z=v/46;
   for(const s of [-1,1]){
    const u=round(x+s*(47+17*sin(z*.7+j)+5*sin(z*4))+14*sin(v*.037+j)+8*cos(v*.083));
    const a=21+round(11*cos(z*1.23+j)),d=21+round(15*sin(z*1.42+j));
    oval(u,v+9,a+2,7,p[2]);oval(u,v+3,a+2,9,ink);
    for(let i=0;i<d;i+=2){
     const extent=round(a*(1-i/d*.65));
     r(u-extent,v-i,extent*2,3,slate);r(u-extent,v-i,extent,3,iron)
    }
    oval(u,v-d,round(a*.5),4,steel)
   }
  }
 }
 for(const [a,b] of [[18,26],[40,58],[63,33],[63,74],[85,62],[108,29],[108,60],[130,34],[130,51]]){
  const x=px(a)-101,y=py(b);
  for(let i=0;i<4;i++){
   line(x+i*50,y,x+(i+1)*50,y+29,iron,3);line(x+i*50,y+29,x+(i+1)*50,y,iron,3)
  }
  duct(x,y,203);duct(x,y+26,203)
 }
 // Sample in pairs of pixels. A signed field gives a continuous trail
 // around the corners and a chipped rim around each flat shelf.
 const land=[
  ['#163746','#1e6350','#287c50','#4ba35a','#80c957','#bfdf67'],
  ['#543541','#773e42','#b45e3e','#d68835','#e6ae44','#ffe272'],
  ['#352840','#5a3452','#814254','#ae5443','#d77543','#f7a447'],
  ['#332743','#4a3451','#61405b','#7b475a','#9d534e','#ca7956'],
  ['#193747','#25515b','#207764','#319672','#6abb70','#acd777'],
  ['#243147','#36425e','#45607c','#6882a0','#9db5bf','#e5e0bb'],
  ['#352947','#45304d','#654263','#834367','#bb6361','#ef9b68']
 ];
 const shades=[ink,'#282241','#3d2a4a','#543654','#70425b','#8d5057','#c16c55','#e99660'];
 const gravel=['#643844','#ad5b40','#c67e4e','#e09e57','#edb563','#ffd68a'];
 const frame=c.getImageData(0,0,w,h),pixels=new Uint32Array(frame.data.buffer);
 const rgb=col=>{const n=parseInt(col.slice(1),16);return (0xff000000|((n&255)<<16)|(n&65280)|n>>16)>>>0};
 const rock=shades.map(rgb),top=land.map(a=>a.map(rgb)),pathColors=gravel.map(rgb);
 const district=x=>gates.reduce((a,k)=>a+Number(x>=px(k)),0);
 const ripple=Array.from({length:h/2},(_,i)=>[sin(i*.119),cos(i*.129),sin(i*.052),cos(i*.24)]);
 for(let x=0;x<w;x+=2){
  const sep=min(...gates.map(b=>abs(x-px(b)))),p=top[district(x)];
  const a=cos(x*.047),b=sin(x*.104),d=sin(x*.23),offset=round(2*d+3*b+3*a);
  const seam=cos((x>>3)*.881),drop=round(41+12*seam+8*b+6*a);
  const bright=round(1+cos((x>>3)*2.18)+.7*b),s=sin(x*.087);
  let lip=-100;
  for(let y=0;y<h;y+=2){
   const j=cell(x,y),row=ripple[y>>1],v=bank[j]=min(bank[j]+offset+5*row[0]+d*row[1]+2*row[2]+pick(3),sep-29+5*row[2],x-24,w-24-x);
   let color;
   if(v>=0){
    lip=y;
    const f=trail[j]+row[1]*2+row[3]+2*s+pick(3);
    const z=clamp(round(3.05+.72*(s*row[2]+b*row[1]+a*row[0]+row[0]+random())),2,5);
    color=v<3?rock[0]:v<7?p[5]:v<12?p[1]:f>=0?pathColors[f<2?0:f<4?1:z]:p[z]
   }else if(y-lip<=drop){
    const height=y-lip,vein=height+4*seam;
    let c=bright+Number((x&6)===0)+Number(height<22)+Number(height<36);
    color=rock[height>drop-4?0:height>drop-10?1:height<4?1:vein<8?6:vein>17&&vein<22?2:clamp(c,1,6)]
   }else continue;
   const id=y*w+x;pixels[id]=pixels[id+1]=pixels[id+w]=pixels[id+w+1]=color
  }
 }
 c.putImageData(frame,0,0);
 // Cut narrow spans across each remaining cleft. The road is three
 // tiles wide on the bridge, enough to walk around a rematch.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const lane=x>=4&&x<=W-5&&abs(y-roadY(7,x))<=1;
  if(!lane&&(gates.includes(x)||bank[cell(px(x),py(y))]<10))wall(x,y,1,1)
 }
 for(let j=0;j<26700;j++){
  const x=pick(w),y=pick(h),p=cell(x,y),v=bank[p],g=land[district(x)];
  if(v<3)continue;
  if(v<9&&bank[p+stride*4]<0&&g[0]===land[0][0]){
   const a=pick(19);r(x,y,2,a,leaf);
   for(let z=4;z<a;z+=5)r(x-pick(4),y+z,6,3,g[3])
  }else if(v>12){
   if(trail[p]>=0){
    const k=pick(6)+3;
    r(x,y,k,2,'#95594377');r(x+1,y+2,k,1,'#ffe7ab99')
   }else if(x>px(40)&&x<px(85)||x>px(108)){
    const k=pick(6)+3;
    r(x,y,k,3,g[1]);r(x-1,y-2,k,3,g[3]);r(x,y-2,k-2,1,g[5]);
    if(!pick(7))r(x+3,y-4,2,2,amber)
   }else{
    r(x-3,y,7,2,g[2]);r(x-2,y-3,2,4,g[5]);r(x+1,y-5,2,4,g[4]);
    if(!pick(6)){r(x+1,y-7,3,3,[cream,'#ff693e','#ffbe43'][pick(3)]);r(x+1,y-7,2,1,honey)}
   }
  }
 }
 // The east-west track is a broad loading apron with a single railway
 // along its centre. Cut-stone retaining walls become brass trusses.
 for(const gate of gates){
  const x=px(gate),y=center(x);
  for(const s of [-1,1]){
   const a=x+s*58;
   strip(a-10,y+15,20,89,iron,steel);
   for(let j=0;j<4;j++)strip(a-13,y+22+j*21,26,6,walnut,rust)
  }
  for(let j=-2;j<2;j++){
   const u=x+29*j,v=center(u)+25;
   line(u-1,v,u+29,v+29,ink,6);line(u-1,v+29,u+29,v,ink,6);
   line(u,v+1,u+30,v+30,rust,2);line(u,v+30,u+30,v+1,rust,2)
  }
  duct(x-69,y+55,138)
 }
 for(let x=px(3);x<=px(140);x++){
  const y=center(x),a=x%16,br=gates.some(g=>abs(x-px(g))<65);
  if(br){
   r(x,y-32,1,68,ink);r(x,y-30,1,60,a<2?slate:a<4?mist:steel);
   for(const v of [y-27,y+26]){r(x,v-2,1,5,slate);r(x,v-1,1,2,a<9?amber:rust)}
   if(a===8)for(const v of [y-27,y+27])stud(x,v)
  }else{
   r(x,y-24,1,49,'#b96d47');r(x,y-21,1,43,'#e4a85d');
   if(a<2)r(x,y-21,1,43,'#ce8b51')
  }
  r(x,y-13,1,27,ink);r(x,y-12,1,25,a<7?walnut:slate);
  if(a<7||a===13)for(const dy of [-12,11])r(x,y+dy,1,2,oak);
  if(a<6){r(x,y-11,1,23,a===0?'#eda767':a===5?oak:copper)}
  for(const v of [y-8,y+8]){
   r(x,v-2,1,6,ink);r(x,v-1,1,3,iron);r(x,v-1,1,1,a===0?steel:frost);
   if(a===2)r(x,v+3,2,1,cream)
  }
 }
 for(const x of gates){
  for(const side of [-1,1]){
   const u=px(x)+side*51,v=center(u);
   for(const s of [-1,1]){
    const y=v+s*30;
    strip(u-4,y-30,9,30,copper,amber);strip(u-7,y-25,15,8,iron,mist);
    stud(u,y-21);r(u-2,y-32,5,2,cream)
   }
   lamp(u,v-30,23)
  }
 }
 // A ring of silver forks marks each tram stop. Gold bulbs come on in
 // order with the dispatcher's call, independently of rematches.
 function beacon(x,y,step){
  box(x-3,y-28,6,27,iron);r(x-2,y-27,2,23,mist);
  strip(x-6,y-7,12,7,slate,rust);strip(x-5,y-39,10,18,slate,mist);
  for(const z of [-35,-26]){
   oval(x,y+z,4,4,ink);oval(x,y+z,3,3,z===-35?red:leaf)
  }
  r(x-7,y-40,14,2,amber);
  works.lights.push([x,y-35,step])
 }
 function flag(x,y,col){
  box(x-1,y-50,3,50,steel);r(x-1,y-52,2,52,honey);
  stud(x,y-52);r(x-5,y-5,11,6,ink);r(x-4,y-5,9,2,rust);
  works.flags.push([x,y-48,col])
 }
 function tail(x,y,side){
  strip(x-24,y-39,48,13,walnut,honey);
  for(let i=-1;i<=1;i++)for(let j=-4;j<=4;j++)r(x+i*11+side*(4-abs(j)),y-33+j,3,1,cream);
  for(const s of [-1,1]){
   strip(x+19*s-3,y-23,6,21,copper,rust);stud(x+19*s,y-18);
   lamp(x+19*s,y-39,5)
  }
 }
 tail(px(4),py(48),-1);tail(px(139),py(40),1);
 function board(x,y){
  for(const d of [-1,1])strip(x+13*d-3,y-22,6,22,walnut,rust);
  strip(x-21,y-36,42,24,copper,amber);
  r(x-18,y-33,36,16,cream);
  for(let j=0;j<3;j++)r(x-14,y-30+j*4,13+6*(j%2),2,walnut);
  r(x+9,y-30,7,8,red);r(x+11,y-29,3,3,honey);
  lamp(x-25,y,35);wall(post.x-1,post.y-2,3,2)
 }
 board(px(post.x),py(post.y));
 // Utility props shared by the industrial yards.
 function crate(x,y){
  box(x-10,y-16,20,18,walnut);r(x-10,y-16,20,4,rust);
  for(const j of [-10,6])r(x+j,y-16,4,18,copper);
  for(let i=-8;i<=8;i++){
   r(x+i,y-9+round(.7*i),2,3,rust);
   r(x+i,y-9-round(.7*i),2,3,amber)
  }
  r(x-10,y-16,20,1,cream);r(x-10,y,20,2,oak)
 }
 function pine(x,y,size,p){
  const a=size;
  oval(x,y+1,a,5,'#16173166');box(x-3,y-a,6,a,walnut);r(x-2,y-12,3,11,rust);
  for(let j=0;j<3;j++){
   const h=round(a*(1-j*.13)),v=y-round(6+a*j*.63);
   for(let i=h+4;i>=0;i--){
    const z=floor(h*(1-i/(h+5)))+(i%4===0?2:0),u=v-i;
    r(x-z-1,u-1,2*z+3,3,ink);r(x-z,u-1,z*2+1,2,p[0]);
    r(x-z+1,u-1,z+2,2,i%3===0?p[1]:p[2]);
    if(i%4===0)r(x-z+1,u-1,4+pick(3),2,p[3]);
    if(i>h-3)r(x-z,u-2,z+1,1,p[3])
   }
  }
 }
 function chimney(x,y,d,coal=true){
  oval(x,y,14,5,'#16173166');
  box(x-9,y-d,18,d,oak);
  for(let j=0;j<d;j+=6){
   r(x-9,y-d+j,10,5,copper);r(x-6,y-d+j,3,5,rust);
   r(x-(j%12?2:7),y-d+j,1,5,walnut)
  }
  for(const j of [0,9,d-19,d-10])strip(x-12,y-d+j,24,5,iron,steel);
  oval(x,y-d,14,4,ink);oval(x,y-d,10,2,coal?red:slate);
  works.smoke.push([x,y-d-5,coal])
 }
 function drum(x,y,a,d,k=copper){
  oval(x,y,a+1,7,ink);box(x-a,y-d,2*a+1,d,oak);
  r(x-a,y-d,1.57*a|0,d,k);r(x-a+3,y-d,4,d,k===copper?rust:aqua);
  r(x-a+9,y-d,2,d,k===copper?amber:ice);
  oval(x,y-d,a+2,6,ink);oval(x,y-d,a,4,k);r(x-a+3,y-d,7,2,cream);
  for(const j of [y-d+5,y-7]){
   r(x-a-3,j,2*a+7,7,ink);r(x-a-1,j+2,2*a+3,3,steel);r(x-a+2,j+2,9,1,cream);
   stud(x+5,j+3)
  }
 }
 function cog(x,y,a){
  oval(x,y,a+2,a+2,ink);oval(x,y,a,a,copper);oval(x,y,a-3,a-3,rust);
  oval(x,y,a-6,a-6,ink);oval(x,y,a-8,a-8,slate);
  for(let j=0;j<12;j++){
   const f=j*PI/6,u=round(x+a*cos(f)),v=round(y+a*sin(f));
   r(u-3,v-3,7,7,ink);r(u-2,v-2,5,5,copper);r(u-1,v-2,3,2,amber)
  }
  works.gears.push([x,y,a])
 }
 function windowPane(x,y,w,h,lit=true){
  box(x,y,w,h,lit?amber:blue);r(x,y,w,4,lit?rust:sea);
  r(x+1,y+4,w-2,h-5,lit?honey:aqua);r(x+2,y+4,2,h-6,lit?cream:ice);
  r(x,y+5,w,2,oak);r(x+floor(w/2)-1,y,2,h,oak);
  strip(x-2,y+h,w+4,3,copper,amber)
 }
 function canopy(x,y,a,b,col){
  const [lo,mid,hi,light]=col;
  strip(x-a,y-b,a*2,b+3,lo,mid);
  for(let i=0;i<b;i+=6){
   const d=floor((b-i)*.59);
   r(x-a+d-2,y-b+i,a*2-2*d+4,10,ink);
   r(x-a+d,y-b+i,a*2-2*d,7,mid);r(x-a+d,y-b+i,a*2-2*d,2,hi);
   for(let j=x-a+d+(i%12?7:0);j<x+a-d-6;j+=10){
    r(j,y-b+i+1,1,5,lo);r(j+1,y-b+i,2,1,light)
   }
  }
  strip(x-a,y,a*2,4,lo,hi);strip(x-a+12,y-b-4,2*a-24,6,mid,light)
 }
 function plate(x,y,k){
  const digits=['75557','26227','71747','71717','55711','74717','74757','71111','75757','75717'];
  strip(x-17,y-10,34,21,slate,honey);
  for(const [i,v] of [0,k].entries()){
   const code=digits[v];
   for(let j=0;j<5;j++)for(let u=0;u<3;u++)if(Number(code[j])&(4>>u))r(x-11+i*13+u*3,y-8+j*3,3,3,honey)
  }
  stud(x-16,y);stud(x+15,y)
 }
 const redRoof=['#6d2e42','#b5393f','#e96637','#ffbb68'],blueRoof=['#233653','#17567a','#3297a4','#8be8d9'];
 function depot(a,b,step,col){
  const x=px(a),y=py(b)-13;
  wall(a-3,b-4,7,4);
  oval(x,y,67,14,'#21183666');
  chimney(x+34,y-20,79);
  strip(x-47,y-49,94,50,walnut,rust);
  for(let i=0;i<6;i++)r(x-46,y-i*7-3,92,2,oak);
  strip(x-13,y-31,26,32,ink,amber);r(x-8,y-26,16,24,slate);
  r(x+1,y-17,3,6,honey);
  for(const d of [-1,1]){
   windowPane(x+29*d-8,y-31,16,18,step!==6);
   strip(x+45*d-3,y-45,6,47,iron,steel);
   stud(x+45*d,y-8)
  }
  canopy(x,y-45,55,25,col);
  for(let j=0;j<11;j++){
   const u=x+j*8-44;
   r(u,y-43,8,8,j%2?cream:col[2]);r(u+1,y-35,6,2,j%2?honey:col[1])
  }
  plate(x,y-48,step===2?8:7);
  for(let j=0;j<3;j++)r(x-17-3*j,y+j*4,35+j*6,4,j%2?steel:mist);
  beacon(x+54,y+9,step)
 }
 // The bent spar and the pilot's red thread are visible under the pines.
 {
  const x=px(12),y=py(15);
  wall(10,12,5,3);
  const needles=['#19494c','#206b54','#428957','#a7d568'];
  for(const [u,v,a] of [[-40,-46,21],[22,-48,18],[43,-30,14],[-11,-29,16]])pine(x+u,y+v,a,needles);
  oval(x,y-13,57,10,'#1d202959');
  for(let i=-63;i<=63;i++){
   const p=abs(i),u=x+i,v=y-76+round(p*.67)+round(4*sin(i*.071)),h=round(29*(1-p/74))+3;
   r(u,v-2,1,h+4,ink);r(u,v,1,h,p<9||p>38&&p<49||p>55?red:'#e6b77a');
   r(u,v+1,1,h-7,p<9||p>38&&p<49||p>55?'#f6573e':cream);
   if(p%19===0)r(u,v+1,1,h,p<9?red:'#c99872');
   r(u,v,1,1,cream)
  }
  line(x-51,y-35,x+8,y-12,ink,3);line(x+52,y-39,x+8,y-12,ink,3);
  line(x,y-81,x+7,y-9,ink,6);line(x+1,y-79,x+8,y-10,rust,3);
  strip(x-3,y-22,20,13,red,amber);stud(x+6,y-17);
  for(let z=0;z<23;z++)r(x+9+z,y-12+5*sin(z*.19),2,3,'#ef373d');
  beacon(x-40,y-3,1);flag(x+43,y-6,red)
 }
 depot(26,31,2,blueRoof);
 {
  const x=px(26),y=py(31);
  strip(x-62,y-45,14,34,slate,mist);r(x-61,y-39,12,9,honey);r(x-60,y-33,10,2,oak);
  r(x-61,y-24,12,2,ink);r(x-59,y-23,8,5,cream);crate(x+35,y-7)
 }
 // The old rolling mill. Copper steam lines feed a double-header boiler.
 {
  const x=px(48),y=py(67)-14;
  wall(44,62,9,5);wall(44,60,2,3);
  oval(x,y,82,18,'#1d202959');
  chimney(x-55,y-7,132);chimney(x-32,y-8,114);
  duct(x-57,y-77,118);duct(x+40,y-75,67,true);
  drum(x+42,y-2,25,59,sea);drum(x-33,y,29,58);
  drum(x,y-3,33,77);
  strip(x-21,y-24,42,26,ink,iron);
  oval(x,y-21,21,13,ink);oval(x,y-21,18,10,red);r(x-18,y-20,37,15,red);
  for(let j=-16;j<=16;j++){
   const b=pick(13)+9;r(x+j,y-b-5,1,b,flame);r(x+j,y-round(.55*b)-5,1,round(.55*b),honey)
  }
  for(let j=-15;j<=15;j+=6)r(x+j,y-29,2,26,slate);
  cog(x,y-56,18);cog(x-44,y-28,13);
  strip(x-24,y,49,6,steel,mist);beacon(x+68,y+10,3);works.sparks.push([x,y-18,3])
 }
 // The post sack is secured beneath the brass number seven.
 depot(54,18,4,redRoof);
 {
  const x=px(54)-30,y=py(18)-3;
  crate(x-24,y-6);
  oval(x,y-13,13,13,ink);oval(x,y-14,11,11,red);
  oval(x-3,y-18,7,6,'#e04a36');r(x-6,y-16,12,7,cream);r(x-4,y-15,7,1,rust);
  strip(x-5,y-32,10,8,red,flame);r(x-6,y-25,12,3,honey);stud(x,y-24)
 }
 // Crossover, semaphore and switch lever.
 {
  const x=px(74),y=py(28);
  wall(71,25,7,3);
  for(let i=-74;i<=74;i++){
   const u=x+i,v=y-24;
   r(u,v-12,1,25,i%10<4?copper:slate);
   for(const j of [-9,9]){
    const branch=v+j-round(34*(1+sin(i*.022))*.49);
    for(const z of [v+j,branch]){
     r(u,z-2,1,5,ink);r(u,z-1,1,3,steel);r(u,z-1,1,1,frost)
    }
   }
  }
  strip(x-22,y-29,44,20,iron,rust);strip(x-17,y-25,34,12,slate,steel);
  line(x-2,y-22,x+13,y-58,ink,7);line(x,y-22,x+15,y-58,rust,3);
  oval(x+16,y-56,9,9,ink);oval(x+16,y-56,7,6,red);r(x+11,y-61,5,3,cream);
  cog(x-5,y-21,12);
  strip(x-46,y-94,8,76,copper,honey);
  for(let i=0;i<7;i++)strip(x-62,y-80+i*8,16,3,iron,steel);
  box(x-44,y-85,38,8,red);r(x-20,y-85,8,8,cream);stud(x-42,y-81);
  beacon(x-42,y-59,5);flag(x+48,y-17,red)
 }
 depot(95,73,6,blueRoof);
 {
  const x=px(95),y=py(73);
  for(const s of [-1,1]){
   line(x-47+s*12,y-30,x-48,y-131,ink,5);
   line(x-46+s*12,y-30,x-47,y-131,steel,2)
  }
  for(let i=0;i<4;i++){
   const u=x-47,v=y-117+i*14,d=6+i*2;
   strip(u-d-7,v,d*2+14,3,copper,honey);
   line(u-d,v,u+d+1,v+12,ink,2);line(u+d,v,u-d-1,v+12,ink,2)
  }
  oval(x-46,y-133,5,6,red);works.lights.push([x-46,y-134,6]);
  const cord=(d,high)=>{
   for(let i=0;i<110;i++)r(x-46+d*i,y-high+round((133-high)*i/110+21*sin(i*.0286)),1,2,ink)
  };
  cord(1,103);cord(-1,117)
 }
 // A heavy travelling crane. The red post van hangs by two cables.
 function van(x,y){
  oval(x,y+2,40,6,'#14172c88');
  for(const s of [-1,1]){
   oval(x+s*20,y,9,9,ink);oval(x+s*20,y,7,7,iron);oval(x+s*20,y,4,4,steel);stud(x+s*20,y)
  }
  strip(x-35,y-35,70,31,red,flame);strip(x-36,y-6,72,5,iron,steel);
  strip(x-37,y-39,74,6,slate,mist);
  for(const a of [-28,17]){
   windowPane(x+a,y-27,11,11,true);
   r(x+a-3,y-9,17,2,amber)
  }
  box(x-10,y-27,20,17,red);r(x-8,y-24,16,10,cream);
  for(let j=-7;j<=7;j++)r(x+j,y-19-round(abs(j)*.6),1,2,copper)
 }
 {
  const x=px(98),y=py(21)-9;
  wall(93,17,3,4);wall(97,19,5,2);wall(103,18,1,3);
  oval(x,y,90,13,'#1a163666');
  for(const k of [-1,1]){
   const u=x-54+16*k;
   strip(u-4,y-116,8,110,copper,honey);strip(u-7,y-13,14,11,iron,steel)
  }
  for(let j=0;j<5;j++){
   const v=y-16-j*20;
   for(const s of [-1,1]){
    line(x-55+s*13,v,x-55-s*13,v-19,ink,5);line(x-54+s*13,v,x-54-s*13,v-19,rust,3)
   }
  }
  for(const s of [-1,1]){
   const u=x+10+24*s;
   r(u,y-106,3,60,ink);r(u+1,y-105,1,59,steel);
   stud(u,y-50)
  }
  van(x+10,y-12);
  strip(x-78,y-129,8,57,iron,steel);
  line(x-78,y-131,x+77,y-107,ink,4);line(x-77,y-131,x+78,y-107,rust,1);
  for(let j=0;j<10;j++){
   const u=x-83+j*16;
   line(u,y-112,u+16,y-91,ink,5);line(u+1,y-111,u+17,y-91,amber,2);
   line(u+16,y-112,u,y-91,ink,4);line(u+17,y-111,u+1,y-91,rust,2)
  }
  for(const d of [-116,-94])strip(x-84,y+d,166,6,copper,amber);
  for(let j=0;j<10;j++)stud(x-80+j*17,y-91);
  strip(x-69,y-89,31,26,blue,aqua);windowPane(x-64,y-84,20,13,true);
  cog(x-55,y-31,16);beacon(x+68,y,7);flag(x+69,y-112,red)
 }
 // At the broken span, rails bend into the ravine. The far signal is
 // level with the sighting lamp in the opposite bank of rock.
 {
  const x=px(118),y=py(64);
  wall(115,62,7,2);
  for(let s=0;s<2;s++){
   const a=s?42:-100;
   for(let i=0;i<(s?49:105);i++){
    const u=x+a+i,v=y-27+round(s?-i*.18:sin(i*.06)*2);
    r(u,v-12,1,27,i%12<6?copper:slate);
    for(const k of [-1,1]){
     const yy=v+k*9;
     r(u,yy-3,1,6,ink);r(u,yy-2,1,3,steel);r(u,yy-2,1,1,frost)
    }
   }
  }
  for(const j of [-9,9]){
   line(x+4,y-27+j,x+18,y-23+j,ink,5);line(x+4,y-27+j,x+18,y-23+j,mist,2);
   line(x+42,y-27+j,x+31,y-31+j,ink,5);line(x+42,y-27+j,x+31,y-31+j,mist,2)
  }
  for(let i=0;i<4;i++){
   const a=x-16+i*8;line(a,y-14,a+6,y-23,ink,7);line(a,y-14,a+6,y-23,amber,4)
  }
  for(const s of [-1,1]){
   const u=x+s*46;
   strip(u-5,y-93,10,84,copper,rust);strip(u-10,y-14,20,7,iron,mist);
   box(u-8,y-87,17,40,slate);
   for(const k of [0,1,2]){
    oval(u,y-80+k*13,6,6,ink);
    oval(u,y-80+k*13,4,4,[red,amber,leaf][k]);
    works.lights.push([u,y-80+k*13,8])
   }
   for(let j=0;j<4;j++)stud(u,y-42+j*8)
  }
  strip(x-58,y-95,116,8,copper,honey);plate(x,y-94,7);
  flag(x-55,y-88,blue);flag(x+55,y-88,red)
 }
 function spring(a,b,large){
  const x=px(a),y=py(b)-25,A=large?46:30,B=large?21:14;
  wall(a-(large?2:1),b-(large?3:2),large?5:3,large?3:2);
  for(const [m,k] of [[6,ink],[4,steel],[2,iron],[0,sea],[-3,aqua],[-6,ice]])oval(x,y,A+m,B+m,k);
  for(let j=0;j<17;j++){
   const t=2*PI*j/17,u=round(x+cos(t)*A),v=round(y+sin(t)*B),d=4+pick(5);
   oval(u,v,d+1,6,ink);oval(u,v-1,d,5,iron);oval(u-2,v-4,d-2,3,steel);
   r(u-5,v-6,d,2,mist)
  }
  works.steam.push([x,y]);works.pools.push([x,y,A-12]);
  if(large){
   const u=x-29;
   strip(u-8,y-49,18,39,walnut,rust);strip(u-13,y-54,30,7,copper,amber);
   duct(u-2,y-37,24);
   for(let j=0;j<6;j++)r(u+14+j,y-35+round(4*sin(j)),2,31,aqua);
   r(u+17,y-34,3,29,ice);oval(u+16,y-5,11,4,cream);
   lamp(x+47,y,32)
  }
 }
 spring(32,62,true);
 // Ironveil's outline, seen through the last telescope.
 {
  const x=px(135),y=py(20);
  wall(133,18,5,2);
  for(let i=-5;i<=5;i++){
   const u=x+i*15,v=y-58-pick(42);
   strip(u-6,v,13,y-35-v,slate,iron);
   for(let a=v+6;a<y-44;a+=8)r(u-3,a,6,3,pick(2)?rust:amber);
   if(i%2===0)chimney(u,v,22+pick(18),false)
  }
  strip(x-55,y-41,110,24,iron,steel);
  for(let j=-50;j<=50;j+=10)r(x+j,y-38,2,18,slate);
  for(let d=-1;d<=1;d++){
   line(x,y-36,x+d*19,y-7,ink,5);line(x+1,y-36,x+d*19+1,y-7,rust,3)
  }
  line(x-20,y-30,x+21,y-56,ink,13);line(x-18,y-28,x+21,y-54,steel,8);
  line(x-18,y-28,x+21,y-54,cream,2);
  strip(x+17,y-59,8,18,blue,aqua);stud(x,y-37);lamp(x-47,y-9,27)
 }
 // Beside the line. The workers' allotments use waste heat from the
 // foundry. Straight rows of beans lead up to arched greenhouse windows.
 function garden(a,b){
  const x=px(a),y=py(b);
  wall(a-2,b-4,5,5);
  oval(x,y,54,10,'#2923464b');
  strip(x-42,y-40,84,34,leaf,ice);
  for(let j=-41;j<=41;j++){
   const v=floor(24*sqrt(1-j*j/1764));
   r(x+j,y-40-v,1,v+2,ink);r(x+j,y-38-v,1,v,sea);
   if(abs(j)<40)r(x+j,y-38-v,1,6,aqua);
   if(abs(j)<37)r(x+j,y-36-v,1,1,ice)
  }
  for(let j=-2;j<=2;j++)windowPane(x-37+(j+2)*16,y-35,11,22,false);
  for(let j=-4;j<=4;j++){
   const u=x+j*9;
   for(let k=0;k<2;k++){
    const v=y-4-k*6;
    oval(u,v,6,4,leaf);r(u-4,v-3,5,3,mint);r(u+1,v-6,3,4,cream)
   }
  }
  duct(x-50,y-42,88);flag(x+43,y-10,amber)
 }
 garden(95,32);garden(98,57);
 function yard(a,b,deep){
  const x=px(a),y=py(b);
  wall(a-2,b-2,5,3);
  oval(x,y,53,9,'#15163277');
  chimney(x-25,y,54+deep*12);drum(x+22,y-4,16,27,sea);
  duct(x-35,y-37,62);duct(x+23,y-38,23,true);
  strip(x-29,y-29,48,29,copper,rust);cog(x-10,y-19,18);
  if(deep)works.sparks.push([x-26,y-43,0])
 }
 yard(56,37,0);yard(68,45,1);yard(78,61,1);yard(118,27,0);
 // A low retaining wall, an old loading ramp and a small water cascade
 // give each bank an identifiable silhouette from the walking level.
 function cascade(a,b){
  const x=px(a),y=py(b)-18;
  wall(a-1,b-3,3,4);wall(a-2,b,5,1);
  for(let j=0;j<5;j++){
   const u=x+(j-2)*15,d=42+pick(24);
   strip(u-7,y-d,16,d+8,iron,steel);
   r(u-6,y-d,13,3,mist);pine(u,y-d,8+pick(5),['#18334c','#19605c','#207c67','#84d580'])
  }
  duct(x-39,y-47,77);
  for(let j=-13;j<=13;j++){
   r(x+j,y-40,1,55,sea);r(x+j,y-39,1,47,river[3+pick(3)])
  }
  oval(x,y+15,35,12,sea);oval(x,y+14,31,9,aqua);oval(x,y+13,23,5,ice);
  for(let j=-5;j<=5;j++)oval(x+4*j,y+10-pick(3),5,2+pick(3),cream);
  works.falls.push([x,y-38,false])
 }
 cascade(12,41);cascade(28,56);cascade(105,37);cascade(116,53);
 // The lower freight line skirts the gorge. Wagons, spilled cargo and
 // empty couplers carry the missing van motif throughout the route.
 const south=py(91);
 for(let x=0;x<w;x+=32){
  strip(x,south,31,26,iron,steel);line(x,south+4,x+29,south+23,ink,3);
  line(x,south+23,x+29,south+4,ink,3);
  if(x%96===0)strip(x,south,14,72,walnut,copper);
  for(let j=0;j<3;j++)strip(x+j*11,south-13,5,20,copper,rust)
 }
 for(const v of [south-10,south+4]){r(0,v,w,5,ink);r(0,v+1,w,2,mist)}
 for(let x=124;x<w;x+=180)lamp(x,south+4,34);
 // Survey markers. Keep access to each cache open even after discovery.
 const sites=[[8,29],[12,15],[26,31],[48,67],[54,18],[74,28],[95,73],[98,21],[118,64],[32,62],[135,20]];
 const actors=[[9,62],[30,18],[52,36],[75,69],[96,39],[119,19]];
 const caches=[[5,16],[13,72],[6,82],[22,13],[35,25],[24,76],[45,30],[58,13],[59,61],[51,83],
  [69,13],[80,37],[67,65],[80,81],[91,27],[102,66],[93,83],[112,12],[123,28],[114,80]];
 const reserved=[...sites,...actors,...caches];
 const groves=[
  ['#123d48','#206655','#2a8e50','#9be471'],['#673748','#bc4b29','#eb792d','#ffdd50'],
  ['#491f43','#76334b','#b13741','#f68639'],['#332043','#76364c','#af454f','#f68043'],
  ['#153953','#1d5c6d','#249575','#b1ef79'],['#282451','#345386','#598da9','#e4f4e7'],
  ['#2d2248','#4f315f','#a0465c','#ff9155']
 ];
 function ore(x,y,p){
  oval(x,y+1,12,5,'#26234388');
  for(const s of [-1,1,0]){
   const u=x+s*6,d=s?9+pick(10):16+pick(13),a=pick(3)+3;
   for(let i=d;i>=0;i--){
    const v=y-i,k=min(a,d-i);
    r(u-k-1,v,k*2+3,2,ink);r(u-k,v,k+1,1,p[3]);r(u,v,k+1,1,p[1]);
    if(i<d-5)r(u+1,v,k-1,1,p[2])
   }
   r(u-2,y-d+3,3,4,cream)
  }
 }
 const clutter=[],occupied=[];
 for(let b=8;b<88;b++)for(let a=2;a<W-2;a++){
  const x=px(a),y=py(b),j=cell(x,y),d=bank[j],f=trail[j],z=district(x);
  if(d<6||f>-14||pick(3)===0||abs(b-roadY(7,a))<2.2)continue;
  if([[95,32],[98,57],[12,41],[28,56],[105,37],[116,53],[56,37],[68,45],[78,61],[118,27]].some(([u,v])=>abs(u-a)<=3&&b>v-5&&b<=v+2))continue;
  if(occupied.some(([u,v])=>abs(u-a)<2&&abs(v-b)<2))continue;
  if(reserved.some(([u,v])=>abs(u-a)<3&&abs(v-b)<3))continue;
  if(sites.some(([u,v])=>abs(u-a)<5&&b>v-8&&b<=v))continue;
  if(blocked.has(a+','+b)&&d>10||gates.some(u=>abs(a-u)<3&&abs(b-roadY(7,u))<5))continue;
  const p=groves[z],small=d>25||f>-24,clumps=pick(6);
  if(small&&clumps<3)continue;
  if(z===2||z===3||z===5){
   if(!small&&!pick(3)){
    if(pick(4))crate(x,y);else drum(x,y,9,25,pick(2)?copper:sea)
   }else ore(x,y,p)
  }else if(small){
   oval(x,y-1,10,6,p[0]);oval(x,y-4,9,6,p[1]);oval(x-3,y-6,6,4,p[2]);
   r(x-3,y-10,4,2,p[3]);r(x+2,y-9,3,2,p[3])
  }else pine(x,y,11+pick(8),p);
  clutter.push({x:a,z:b,zone:z,kind:z===2||z===3||z===5?small||clumps>1?'ore':'cargo':small?'bush':'pine'});
  occupied.push([a,b]);wall(a,b,1,1)
 }
 for(const [a,b] of [[6,46],[12,46],[23,44],[31,40],[45,40],[53,44],[68,48],[78,53],[92,56],[98,49],[113,45],[122,40],[135,38]]){
  const x=px(a),y=py(b);
  if(abs(b-roadY(7,a))<2||blocked.has(a+','+b)||trail[cell(x,y)]>0)continue;
  clutter.push({x:a,z:b,kind:'flag'});flag(x,y,a%2?red:blue);crate(x,y);wall(a,b,1,1)
 }
 for(const [a,b] of caches){
  const x=px(a),y=py(b);
  if(a===35||a===102||a===13||a===69)lamp(x-14,y,21);
  if(a===5||a===93||a===58||a===114)for(let k=0;k<9;k++){
   const u=x+round(24*cos(k*.36)),v=y+round(12*sin(k*.36));
   oval(u,v,5,4,leaf);r(u-1,v-4,4,4,k%2?cream:honey)
  }
 }
 // The 07 engine is assembled once. Only its position and exhaust change
 // while a player is on the lower terraces.
 const local=tileCanvas(310,90),paint=pencil(local.getContext('2d'));
 function panel(x,y,a,b,k){paint(x-2,y-2,a+4,b+4,ink);paint(x,y,a,b,k)}
 function wheel(x,y){
  for(const [d,k] of [[10,ink],[8,slate],[6,copper],[4,iron],[2,mist]]){
   for(let j=-d;j<=d;j++){
    const v=round(sqrt(d*d-j*j));paint(x-v,y+j,2*v+1,1,k)
   }
  }
 }
 panel(7,62,282,8,slate);
 for(let i=0;i<3;i++){
  const x=9+67*i;
  wheel(x+9,72);wheel(x+46,72);panel(x,38,57,26,i===1?red:walnut);
  for(let j=0;j<4;j++){
   const u=x+j*13+5;panel(u,44,8,11,amber);paint(u+1,45,5,6,honey);paint(u+2,45,3,5,cream)
  }
  panel(x-3,34,63,5,iron);paint(x,34,57,2,steel);paint(x,60,57,2,honey)
 }
 panel(210,22,32,43,red);panel(208,19,37,7,copper);
 panel(216,29,17,18,aqua);paint(217,30,4,13,ice);paint(223,29,3,18,slate);
 panel(240,36,48,29,sea);paint(241,39,44,7,blue);paint(246,40,36,2,ice);
 panel(274,16,9,21,iron);panel(270,13,17,6,copper);
 panel(247,28,10,9,amber);panel(268,35,7,28,amber);panel(280,36,6,29,rust);
 panel(207,57,84,9,walnut);paint(209,58,81,2,amber);
 for(const j of [220,246,272])wheel(j,70);
 panel(219,69,54,3,steel);panel(288,46,6,8,cream);
 for(let i=0;i<14;i++)paint(287,59+i,i+3,1,i%3?iron:amber);
 works.engine=local;
 // Remove single-tile slivers between two adjoining crowns.
 for(let y=2;y<H-2;y++)for(let x=2;x<W-2;x++){
  if(!blocked.has(x+','+y)&&blocked.has((x+1)+','+y)&&blocked.has((x-1)+','+y)&&blocked.has(x+','+(y+1))&&blocked.has(x+','+(y-1)))wall(x,y,1,1)
 }
 return {i:7,W,H,cv,blocked,post,clutter,bank,trail,stride,gates,spine,center,roadY:x=>roadY(7,x),decor:[],surf:[],glints:[],vents:[],falls:[],works}
}
function paintFoundryRun(c,t){
 const q=world.works,r=pencil(c),{floor,round,sin,cos,PI}=Math;
 const left=cameraX-65,right=cameraX+surface.width+65,top=cameraY-80,bottom=cameraY+surface.height+100;
 const visible=(x,y)=>x>left&&x<right&&y>top&&y<bottom;
 const step=progress.roads.foundry?.step||0;
 if(reduced)t=0;
 function puff(x,y,size,k){
  r(x-size,y-size/2,2*size+1,size,k);r(x-size/2,y-size*.75,size,round(size*1.5),k)
 }
 function light(x,y){
  r(x-5,y-5,11,11,'#ffb51b66');r(x-11,y-2,23,5,'#ffb51b55');r(x-3,y-3,7,7,'#ffdd56');r(x-1,y-2,3,4,'#fffdda')
 }
 for(const [x,y,part] of q.lights)if(visible(x,y)){
  if(!part){if(!t||sin(t/370+x)+cos(t/710+y)>.1)light(x,y);continue}
  if(step>=part){
   light(x,y);r(x-2,y-2,5,5,'#63ffce');r(x-1,y-2,2,2,'#eeffff')
  }else if(step+1===part&&(!t||sin(t/330)>.1))light(x,y)
 }
 for(const [x,y,col] of q.flags)if(visible(x,y)){
  for(let i=1;i<=21;i++){
   const v=y+round(sin(i*.35-t/280+x)*i*.15),h=16-(i>>1);
   r(x+i,v-1,1,h+2,'#29243b');r(x+i,v,1,h,i===6||i===7?'#fff3c7':col)
  }
 }
 for(const [x,y,a] of q.gears)if(visible(x,y)){
  const spin=(a%2===0?1:-1)*t/(step>=3?1150:2500);
  for(let i=0;i<6;i++){
   const th=spin+i*PI/3,cx=cos(th),cy=sin(th);
   for(let j=4;j<=a-4;j++)r(x+j*cx-1,y+j*cy-1,3,3,'#e3843d')
  }
  r(x-5,y-5,11,11,'#151633');r(x-3,y-3,7,7,'#f39242');r(x-1,y-1,3,3,'#ffe870')
 }
 for(const [x,y,hot] of q.smoke)if(visible(x,y)){
  for(let i=0;i<7;i++){
   const f=(t/2530+i*.15+x*.181)%1,size=round(5+9*f),a=x+2*sin(t/230+i)+26*f*f,b=y-51*f;
   puff(a,b,size,hot?'#77566a55':'#ccc9ce55');r(a-size,b-size*.65,size+3,3,'#ffe0b755')
  }
 }
 for(const [x,y,hot] of q.falls)if(visible(x,y)){
  for(let j=0;j<12;j++){
   const f=(t/(hot?1430:770)+j*.49)%1,a=x+((j*17)%25)-12,b=y+41*f;
   r(a,b,2,3+j%6,hot?'#ffdd4c':'#d2fffd');r(a-1,b+1,1,5,'#fff29077');
   if(j%3===0)puff(a,y+45-f*5,5,hot?'#ffeb8255':'#ffffff66')
  }
 }
 for(const [x,y,a] of q.pools)if(visible(x,y)){
  for(let j=0;j<11;j++){
   const f=x+a*cos(18*j)+3*sin(t/271+j),v=y+9*sin(j*1.4)+cos(t/277+j);
   r(f,v,6,1,'#feffff');if(sin(t/330+j)>.3)r(f+3,v-2,1,5,'#feffff')
  }
 }
 for(const [x,y] of q.steam)if(visible(x,y)){
  for(let j=0;j<15;j++){
   const f=(t/2400+j*.31)%1;
   puff(x-31+j*4+8*sin(6*f+j),y-f*53,round(4+5*f),f<.6?'#e2fffc77':'#f0fbff44')
  }
 }
 for(const [x,y,part] of q.sparks)if(step>=part&&visible(x,y)){
  for(let j=0;j<16;j++){
   const f=(t/1180+j*.3345)%1,u=x+22*sin(2*j)*f,v=y-38*f+cos(7*j)*6;
   r(u-1,v-2,3,5,'#ff723833');r(u,v,1,3,j%2?'#fff3bf':'#ffb84d')
  }
 }
 const y=py(91)-75;
 if(y<bottom&&y+90>top){
  const width=world.cv.width+520;
  const x=round(t?(t*.048+width*.435)%width-380:px(40));
  if(x+340>left&&x<right){
   for(let i=0;i<7;i++){
    const f=(t/2200+i*.143)%1;
    puff(x+280-144*f,y+9-28*f+3*sin(t/150+i*.87),round(5+9*f),'#ffeecc66')
   }
   c.drawImage(q.engine,x,y);light(x+291,y+50)
  }
 }
}
