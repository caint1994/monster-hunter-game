'use strict';
// Dawn Ascent. All the upper and lower walks turn back before the next
// checkpoint. Only the suspended causeway continues towards the Citadel.
function buildDawnAscent(){
 const W=304,H=128,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {abs,min,max,round,floor,sqrt,sin,cos,PI}=Math;
 const rng=prng(150427),pick=n=>floor(rng()*n),route=x=>roadY(14,x);
 const post={x:292,y:73},blocked=new Set(),dawn={falls:[],lights:[],leaves:[],stars:[]};
 const stride=w/2,index=(x,y)=>(x>>1)+(y>>1)*stride;
 // A distance in world pixels for each 2x2 pixel. Each path supplies both
 // the painted edge of its deck and the collision boundary.
 const field=()=>new Int8Array(stride*(h/2)).fill(-127);
 const lawn=field(),deck=field(),main=field(),reserved=[];
 function stroke(field,r,points){
  for(let i=2;i<points.length;i+=2){
   const a=px(points[i-2]),b=py(points[i-1]),u=px(points[i]),v=py(points[i+1]);
   const dx=u-a,dy=v-b,z=1/(dx*dx+dy*dy||1),d=r+24;
   const l=max(0,min(a,u)-d)&~1,right=min(w,max(a,u)+d);
   const top=max(0,min(b,v)-d)&~1,end=min(h,max(b,v)+d);
   for(let y=top;y<end;y+=2)for(let x=l;x<right;x+=2){
    const k=index(x,y),t=max(0,min(1,((x-a)*dx+(y-b)*dy)*z));
    const X=a+t*dx-x,Y=b+t*dy-y;
    field[k]=max(field[k],round(r-sqrt(X*X+Y*Y)))
   }
  }
 }
 function pad(x,y,r){stroke(lawn,r,[x,y,x,y])}
 function reserve(x,y,a,b){reserved.push([px(x),py(y),a,b])}
 const highway=[];
 for(let x=4;x<=299;x++)highway.push(x,route(x));
 stroke(main,36,highway);
 // Paths use coordinates relative to each island's north observatory.
 // The ten silhouettes vary between spirals, loops, forks and switchbacks.
 for(let n=0;n<10;n++){
  const b=13+n*28,mid=route(b),high=mid-7;
  const offset=a=>a.map((v,i)=>i%2?v:b+v);
  function walk(...a){stroke(deck,24,offset(a))}
  function hill(r,...a){stroke(lawn,r,offset(a))}
  function ridge(...a){walk(...a);hill(49,...a)}
  const x=(n%3===0?-6:n%3===1?3:6),z=mid+round((99-mid)*.42);
  walk(-4,high,-4,route(b-4));
  walk(x,route(b+x),x,z);
  // Upper walks lead around, never through, the observatories.
  switch(n){
   case 0:
    ridge(-7,17,-7,28,0,28,7,41);
    walk(-7,28,-7,45,0,52,0,high,-4,high);
    walk(7,41,7,58,0,high);hill(52,-7,45,0,52);break;
   case 1:
    walk(0,28,7,23,7,13,-5,13,-7,17,-7,32,0,28);
    ridge(-7,32,-1,41,7,41);
    walk(7,41,1,49,5,59,5,mid);
    ridge(-7,51,-7,62,-4,high,5,59);walk(-7,51,-1,41);break;
   case 2:
    walk(-7,17,3,10,7,19,7,41,0,49,-4,high);
    ridge(-7,17,-7,26,0,28,0,35,7,41);
    walk(-7,26,-7,48,0,49);hill(52,-7,48,0,49);break;
   case 3:
    walk(-7,17,-3,13,5,13,5,28,0,28,-7,34,-7,17);
    hill(46,-7,17,-3,13,5,13);
    ridge(-7,34,-5,41,7,41);walk(5,28,7,41);
    walk(-5,41,-4,high);walk(7,41,7,mid);break;
   case 4:
    walk(-7,17,-7,30,0,28,7,32,7,41,0,45,-7,30);
    hill(52,-7,17,-7,30,0,28,7,32);
    ridge(0,45,4,51,-4,high);walk(4,51,4,route(b+4));break;
   case 5:
    ridge(-7,17,4,14,6,24,0,28);
    walk(-7,17,-7,36,0,28,7,41,4,47);
    ridge(-7,36,-7,47,4,47);walk(-7,47,-7,high,-4,high);walk(4,47,4,mid);break;
   case 6:
    walk(-7,17,-7,28,0,28,7,20,-1,11,-7,17);
    walk(-7,28,0,37,7,41,7,mid);ridge(0,37,-7,43,-4,high);
    hill(51,7,20,7,41);break;
   case 7:
    ridge(-7,17,-7,28,0,28,6,18);
    walk(-7,17,-2,11,6,18,6,31,0,36,7,41,7,mid);
    ridge(0,36,-6,39,-4,high);walk(-7,28,-6,39);break;
   case 8:
    walk(-7,17,0,12,6,17,6,29,0,28,-7,28,-7,17);
    hill(49,-7,17,0,12,6,17);hill(51,-7,28,6,29);
    walk(6,29,7,41,0,45,-4,high);ridge(-7,28,-7,41,0,45);break;
   case 9:
    ridge(-7,17,-7,30,0,28,7,30,7,41);
    walk(-7,30,-7,45,-4,high,2,high,7,41);
    walk(2,high,2,mid);walk(7,30,7,13,-7,17);break
  }
  // The lower islands drop further from the road towards sunrise.
  if(n%4===0){
   walk(x,z,-7,99,1,99,6,88,6,mid);
   ridge(-7,99,-6,110,5,110,1,99);hill(49,x,z,6,88)
  }else if(n%4===1){
   walk(x,z,7,92,1,99,-6,110,-7,90,x,z);
   hill(53,x,z,7,92,1,99);hill(48,-6,110,-7,90);
   walk(-7,90,-7,mid)
  }else if(n%4===2){
   walk(x,z,-6,z+6,-6,110,1,99,7,92,x,z);
   ridge(x,z,7,92,1,99);hill(49,-6,z+6,-6,94);
   walk(1,99,6,111,-6,110)
  }else{
   ridge(x,z,-7,91,1,99);
   walk(x,z,7,91,1,99,-6,110,6,110,7,91);
   hill(49,7,91,6,110);walk(7,91,7,mid)
  }
  pad(b,mid,105);pad(b,26,95);pad(b-4,high-1,61);pad(b+1,99,74);
  for(const [a,j] of [[-7,17],[7,41],[-6,110],[7,91]].slice(0,n===3||n===7?4:3)){
   pad(b+a,j,51);reserve(b+a,j,22,43)
  }
  reserve(b,28,73,122);reserve(b-4,high,40,87);reserve(b+1,99,57,93);
  for(let a=-2;a<=2;a++)for(let j=1;j<=5;j++)blocked.add([b+a,28-j].join());
  for(let a=-1;a<=1;a++)for(let j=1;j<=(n===0?4:3);j++)blocked.add([b-4+a,high-j].join())
 }
 pad(4,route(4),62);pad(294,route(294),119);pad(294,33,109);pad(292,73,83);
 stroke(deck,27,[294,route(294),294,33,290,42,290,route(290)]);
 stroke(deck,26,[290,route(290),290,63,292,73,298,66,298,route(298)]);
 reserve(294,33,63,92);reserve(292,73,45,72);
 for(const x of [4,299])reserve(x,route(x),44,86);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=index(px(x),py(y));
  if(lawn[k]<10&&deck[k]<6&&main[k]<6)blocked.add(x+','+y)
 }
 // Half-resolution backing store for the sky, turf and basalt cliffs.
 // Each island occupies only one depth layer. The same outline is extruded
 // downwards into broken columns streaked by veins of gold.
 const image=c.createImageData(stride,h/2),pix=new Uint32Array(image.data.buffer);
 const channel=new Uint8ClampedArray(4),word=new Uint32Array(channel.buffer);
 function mix(a,b,f){
  for(let i=0;i<3;i++){
   const s=16-8*i;
   channel[i]=(a>>s&255)*(1-f)+(b>>s&255)*f
  }
  channel[3]=255;return word[0]
 }
 function palette(cols){return cols.map(n=>mix(n,n,0))}
 function ramp(cols,f){
  const t=max(0,min(1,f))*(cols.length-1),i=min(cols.length-2,floor(t));
  return mix(cols[i],cols[i+1],t-i)
 }
 function rect(x,y,a,b,k){
  const i=max(0,round(x/2)),u=min(stride,round((x+a)/2)),j=max(0,round(y/2)),v=min(h/2,round((y+b)/2));
  if(u>i)for(let l=j;l<v;l++)pix.fill(k,l*stride+i,l*stride+u)
 }
 function oval(x,y,a,b,k){
  for(let i=-b;i<=b;i+=2){
   const dx=a*sqrt(1-(i/(b+.1))**2);
   rect(x-dx,y+i,dx*2+2,2,k)
  }
 }
 const dusk=[
  [0x141746,0x20367f,0x3550aa,0xb174b2,0xff8869],
  [0x2b296c,0x3e52ae,0x8279c6,0xff9993,0xffc363],
  [0x4a4396,0x6474c9,0xc393cd,0xffb699,0xffda87],
  [0x6966ae,0x9c98db,0xe6afe4,0xffd7b2,0xfff3c5],
  [0xae9dd9,0xc4c5f7,0xffd7f0,0xffefd7,0xfffbd8]
 ];
 const wave=Float32Array.from({length:1024},(_,i)=>sin(i*PI/512)),s=n=>wave[n&1023];
 for(let x=0;x<w;x+=4){
  const sky=dusk.map(cols=>ramp(cols,x/w));
  rect(x,0,4,76,sky[0]);rect(x,76,4,h-76,sky[1])
 }
 for(let i=0;i<4500;i++){
  const x=pick(w),y=pick(123);
  rect(x,y,pick(100)+4,2,ramp(dusk[y<75?1:0],x/w))
 }
 const sunrise=px(294),sunY=307;
 for(let a=410;a>=60;a-=8)oval(sunrise,sunY,a,a,ramp([0xfffdc4,0xffdf80,0xffae66,0xff8d6b],(a-60)/350));
 const white=mix(0xfffeec,0,0);
 oval(sunrise,sunY,83,83,white);
 for(let j=0;j<90;j++){
  const x=pick(w),y=pick(204);rect(x,y,2+2*pick(2),2,white)
 }
 // Staggered banks of cumulus lit from above. Place the brighter edge
 // on the side facing the sun, even in the western storm.
 function cloud(x,y,d,lit){
  const f=x/w,p=dusk.map(cols=>ramp(cols,f));
  for(let m=0;m<7;m++){
   const u=x+d*(m/3-1),a=round(d*(.18+rng()*.44)),v=y+pick(d*.35)+abs(m-3)*d*.07;
   oval(u,v,a,a*.67,p[lit?3:2]);
   oval(u-a*.08,v+4,a,a*.66,p[lit?2:1]);
   oval(u-a*.18,v+11,a*.93,a*.57,p[lit?1:0]);
   for(let k=0;k<5;k++)rect(u+pick(a)-a,v-a*.23+pick(a*.48),pick(a)+12,2,p[pick(3)])
  }
  for(let i=0;i<9;i++)rect(x-d+pick(1.8*d),y+d*.24+pick(d*.4),12+pick(d),2+pick(6),p[pick(3)])
 }
 for(let y=86;y<h+60;y+=75)for(let x=0;x<w;x+=90+pick(145)){
  if(y<390&&y>115&&x>sunrise-276)continue;
  cloud(x,y+pick(45),64+pick(87),pick(3)===0)
 }
 // Faraway sky settlements are silhouettes, never playable dead ends.
 function distant(x,y,d,spire){
  const p=dusk.map(cols=>ramp(cols,x/w));
  if(x===sunrise)p.splice(0,3,...palette([0x9a4767,0xca5b63,0xff9874]));
  for(let i=-d;i<=d;i+=4){
   const width=(1-abs(i/d)),depth=d*(.28+width*.62)+pick(26);
   rect(x+i,y,4,depth,p[i<0?0:1]);
   rect(x+i,y-5,4,5,p[2]);
   if(pick(8)===0)rect(x+i,y+depth,2,11+pick(50),p[2])
  }
  if(!spire)return;
  for(const i of [-3,3,-1,1,-2,2,0]){
   const u=x+i*d*.24,b=round(d*(1.43-abs(i)*.32)),a=round(d*(i?.086:.145));
   rect(u-a,y-b,2*a,b,p[0]);rect(u,y-b,a,b,p[1]);
   for(let j=0;j<a*4;j+=2)rect(u-a*1.5+j*.375,y-b-j,3*a-j*.75+2,2,p[0]);
   rect(u,y-b-a*4-12,2,16,p[0]);rect(u,y-b-a*4-11,a,5,p[2]);
   for(let j=8;j<b-10;j+=12)rect(u-2,y-j,4,6,p[4])
  }
 }
 for(let i=0;i<95;i++){
  const x=pick(w),y=pick(h-170)+66;
  if(x>sunrise-290&&y<400)continue;
  const k=index(x,y);
  if(max(lawn[k],deck[k],main[k])<-21)distant(x,y,17+pick(45),i%3===0)
 }
 distant(sunrise,399,76,true);
 const lightning=palette([0x92cfff,0xc3eaff,0xfffaff]);
 for(let m=0;m<14;m++){
  let x=pick(1300),y=pick(h-300);
  for(let z=0;z<9;z++){
   const dx=(z%2?1:-1)*(.73+rng()*.84),len=10+pick(26);
   for(let j=0;j<len;j+=2){
    rect(x-4,y,10,2,lightning[0]);rect(x-2,y,6,2,lightning[1]);rect(x,y,2,2,lightning[2]);
    x+=dx;y+=2
   }
  }
 }
 const rock=palette([0x151430,0x28204a,0x403368,0x604782,0x805991,0xb77c9c,0xe4a5a5,0xffdfbc]);
 const grass=Array.from({length:stride},(_,i)=>{
  const day=i/stride;
  return [0x142043,0x195067,0x15646c,0x248879,0x44ad85,0x65ce87,0x98ed96,0xe2ffbf]
    .map((a,k)=>mix(a,[0x27224a,0x235657,0x347c58,0x5a9e54,0x8db951,0xcdd855,0xffeb86,0xffffbe][k],day))
 });
 const sand=palette([0x365968,0xaa8968,0xd6b577,0xe9d494,0xffe9b2,0xfff4cc]);
 const oak=palette([0x181533,0x532c45,0x964453,0xca7050,0xf9a255,0xffd776,0xfff6ac]);
 const tile=palette([0x222046,0x443c70,0x7983aa,0xbebddd,0xeadbec,0xffede3,0xfffcfa]);
 const edge=new Int16Array(stride).fill(-512),depth=new Uint8Array(stride);
 const fracture=Array.from({length:stride},(_,i)=>s(i*23)+.72*s(i*52)+.47*s(i*87)+pick(5)*.13);
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const i=x>>1,k=index(x,y),a=deck[k],b=lawn[k],d=main[k],g=grass[i];
  if(b<-10&&a<-6&&d<-9&&y-edge[i]>depth[i])continue;
  const noise=s(x*5+y*6)+s(x*11-y*8)*.65+s(x*2+y*3)*.83;
  const zone=b+2*noise+pick(4),stone=fracture[i];
  if(zone>=0){
   edge[i]=y;depth[i]=round(49+stone*11+19*s(x*1.4+y*.8)+13*s(x*4));
   const level=round(3.65+noise*.9+s(x*6-y*2)*.8+rng());
   pix[k]=g[zone<2?0:zone<5?7:zone<9?5:max(2,min(6,level))];
   if(a>=4)pix[k]=sand[a<6?0:a<9?1:a<11?4:pick(13)===0?2:noise>.7?4:3]
  }else if(y-edge[i]<=depth[i]){
   const j=y-edge[i],n=j/depth[i],v=3.5+stone*1.13-2.5*n+s(x*32+y*5)*.6;
   pix[k]=j<6?g[1]:j<12?g[2]:n>.92?rock[0]:rock[max(1,min(6,floor(v)))];
   if(stone>1.48&&n<.65&&j>17&&x%24<4)pix[k]=oak[5]
  }
  if(a>=-6&&b<6){
   pix[k]=oak[a<-2?0:a<1?1:a<3?6:a<5?2:y%12===0?1:y%12===2?5:x%20===0?3:pick(21)===0?5:4]
  }
  if(d>=-9){
   const i=(x+((y>>4)&1)*16)%32,slab=i===0||y%16===0?2:i===2||y%16===2?6:pick(37)===0?3:5;
   pix[k]=d>=12||a>6?tile[slab]:d<-5?tile[0]:d<-2?tile[1]:d<0?tile[3]:d<2?oak[0]:
    d<4?oak[5]:d<6?oak[3]:d<8?oak[0]:tile[2]
  }
 }
 const ground=tileCanvas(stride,h/2);
 ground.getContext('2d').putImageData(image,0,0);c.imageSmoothingEnabled=false;
 c.drawImage(ground,0,0,w,h);ground.width=ground.height=1;
 const r=pencil(c),ink='#151531',navy='#30254e',cream='#fffadd',gold='#ffc35a',foam='#e4ffff',mint='#65f5eb';
 const brass=[ink,'#683349','#ae5141','#e48746',gold,'#fff09a'];
 const stone=[ink,'#333054','#55538b','#8986bc','#d9dbee','#fff5ef'];
 const sea=[ink,'#15325c','#104e79','#168fc1','#37d5e0','#86fbf4',foam];
 const blue=[ink,'#202650','#214f76','#147b8a','#28ada1','#5be099','#a9f8ac','#e2ffc2'];
 const red=[ink,'#472046','#8d2d51','#c73b54','#f36362','#ff9970','#ffcf7e','#fffbc5'];
 const yellow=[ink,'#5f2747','#934134','#c85e36','#f19531','#ffd545','#fff68b','#fffce8'];
 const lilac=[ink,'#332050','#523076','#784ba4','#977de2','#c299ff','#f8c6ff','#fff6ff'];
 const tones=[blue,lilac,blue,lilac,red,blue,red,yellow,red,yellow,yellow];
 const side=[-1,1];
 function dot(x,y,a,b,k){
  b=max(1,round(b));
  for(let j=-b;j<=b;j++){
   const q=round(a*sqrt(1-(j/(b+.2))**2));r(x-q,y+j,q*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const n=max(1,abs(round(x-u)),abs(round(y-v))),off=d>>1;
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n-off,y+(v-y)*i/n-off,d,d,k)
 }
 function spark(x,y,d,k){
  r(x-d,y,d*2+1,1,k);r(x,y-d,1,d*2+1,k);r(x-1,y-1,3,3,cream)
 }
 function bar(x,y,a,b,p=brass){
  r(x-1,y-1,a+2,b+2,ink);r(x,y,a,b,p[1]);r(x,y,a-1,b-1,p[3]);
  r(x+1,y,a-2,1,p[5]);r(x+1,y+1,1,b-2,p[4]);
  if(a>5&&b>4)r(x+2,y+2,a-4,b-4,p[2])
 }
 function diamond(x,y,d,p){
  for(let i=-d;i<=d;i++){
   const a=d-abs(i);
   r(x-a-1,y+i,2*a+3,1,ink);r(x-a,y+i,2*a+1,1,p[2]);
   r(x-a,y+i,a+1,1,p[4]);r(x-a,y+i,1,1,p[5])
  }
  spark(x,y,round(d*.47),cream);dawn.lights.push([x,y,d])
 }
 function bloom(x,y,d,p){
  for(let k=0;k<5;k++){
   const a=k*PI*.4+.27,u=x+cos(a)*d,v=y+sin(a)*d;
   dot(u,v,d,d*.76,p[2]);dot(u,v-1,d-1,d*.62,p[5]);r(u-1,v-2,2,2,p[7])
  }
  dot(x,y,d,d*.56,gold);r(x-1,y-2,2,2,cream)
 }
 function sprig(x,y,d,p){
  for(let i=-2;i<=2;i++){
   const u=x+i*d*.46,v=y-d+abs(i)*2-pick(5);
   line(x,y,u,v,blue[1],4);line(x,y-1,u,v-1,blue[4],2);r(u,v-3,2,4,blue[6]);
   if(i%2===0)bloom(u,v-2,pick(2)+2,p)
  }
 }
 // Add texture where grass meets the pale paths. Keep large canopies on
 // ornamental rock spires in the open sky, not over a walkable tile.
 for(let i=0;i<52000;i++){
  const x=pick(w),y=pick(h),k=index(x,y);
  if(lawn[k]<4||deck[k]>0||main[k]>-5)continue;
  const p=tones[min(10,floor(x/448))];
  if(i%27===0)sprig(x,y,7+pick(5),p);
  else if(i%12===0){
   dot(x,y,5,3,navy);dot(x,y-2,4,3,stone[3]);r(x-3,y-4,5,2,cream)
  }else{
   r(x-1,y,3,2,blue[2+pick(4)]);r(x,y-2,2,3,blue[4+pick(3)]);
   if(!pick(4))r(x-2,y-4,4,2,p[4+pick(4)])
  }
 }
 function plume(x,y,d,p){
  const j=pick(8)-4;
  dot(x,y,d,5,blue[1]);
  for(let i=-2;i<=2;i++){
   const X=x+d*.39*i;
   line(X,y,x,y-d,ink,6);line(X,y-1,x,y-d,brass[2],3);
   line(x,y-d,X+j,y-d*1.7,ink,5);line(x,y-d,X+j,y-d*1.7,brass[3],2)
  }
  for(let i=0;i<d*1.89;i++){
   const a=round(d*.16+7*max(0,1-i/9)),u=round(x+j*sin(i*.11));
   r(u-a-1,y-i,2*a+3,1,ink);r(u-a,y-i,2*a+1,1,brass[1]);r(u-a,y-i,a,1,brass[i%9===0?3:2]);
   r(u-a+1,y-i,1,1,brass[4])
  }
  for(let i=0;i<12;i++){
   const f=(i%4-1.5)*.51,q=1-i*.03;
   const X=x+d*q*f+j,Y=y-d*(1.39+i*.102-abs(f)*.32)+pick(6),a=round(d*(.4+rng()*.24));
   for(let z=0;z<7;z++)dot(X-z*.55,Y-z*1.6,a-z*.58,a*.71-z*.59,p[z]);
   for(let z=0;z<a;z++){
    const u=X+pick(a*1.7)-a*.87,v=Y-pick(.8*a)-4;
    r(u,v,3+pick(4),1+pick(4),p[4+pick(4)]);
    if(z%7===0)spark(u,v,2,p[7])
   }
  }
  dawn.leaves.push([x,y,d,p[5]])
 }
 function lantern(x,y,d){
  for(let j=0;j<4;j++)dot(x-j*.4,y-j*.5,d-j,d*1.3-j,[ink,brass[2],gold,cream][j]);
  for(const a of side)bar(x-d+1,y+a*d-1,d*2-1,2);
  r(x-1,y+d+2,3,6,brass[3]);r(x,y+d+2,1,6,cream);dawn.lights.push([x,y,d])
 }
 function spire(x,y,d,p){
  const a=round(.54*d);
  bar(x-a-5,y-9,2*a+11,8,stone);bar(x-a,y-41,2*a+1,31,stone);
  for(let i=-1;i<=1;i++){
   const u=x+round(i*a*.68);
   dot(u,y-27,4,7,ink);r(u-4,y-27,9,12,ink);r(u-2,y-30,5,11,gold);r(u-1,y-30,2,6,cream)
  }
  for(const i of side){
   bar(x+i*a-2,y-42,5,33);lantern(x+i*(a+6),y-27,5)
  }
  bar(x-a-9,y-46,2*a+19,5);
  for(let i=0;i<a+8;i++){
   const f=sqrt(1-(i/(a+8))**2),b=round((a+6)*f);
   r(x-b-1,y-47-i,2*b+3,1,ink);r(x-b,y-47-i,2*b+1,1,p[2]);
   r(x-b+1,y-47-i,b+1,1,p[4]);
   for(let j=-1;j<=1;j++)r(x+j*b*.71,y-47-i,2,1,j===0?gold:p[6]);
   r(x-.46*b,y-47-i,3,1,p[5])
  }
  bar(x-5,y-55-a,11,4);diamond(x,y-65-a,7,brass)
 }
 function waterfall(x,y,a,b){
  for(let j=-a;j<=a;j++){
   const z=pick(3),f=abs(j/a),len=b-pick(19);
   r(x+j,y,1,len,sea[f>.85?4+z:2+z]);
   for(let k=0;k<len/8;k++)r(x+j,y+pick(len-14),1,3+pick(12),sea[3+pick(4)])
  }
  for(let i=0;i<28;i++){
   const u=x+pick(3*a)-a*1.5,v=y+b+pick(15)-8;
   dot(u,v,10+pick(6),5+pick(6),sea[3+pick(4)])
  }
  for(let i=0;i<26;i++)r(x+pick(a*4)-a*2,y+b+pick(32)-10,3+pick(10),1,foam);
  dawn.falls.push([x,y,a,b])
 }
 function islet(x,y,d,p,n,height){
  for(let i=-d;i<d;i+=4){
   const f=abs(i/d),j=round((1-f)*d*.87+pick(17)+d*.55);
   r(x+i,y,4,j,ink);r(x+i+1,y,3,j-3,stone[i>0?2:1]);
   if(i%5)r(x+i+1,y,2,j-5,stone[pick(3)+1]);
   if(i%3===0){
    r(x+i,y+5,1,j+pick(18),blue[2]);
    for(let z=3;z<j+8;z+=4)r(x+i-pick(3),y+z,2+pick(3),3,blue[2+pick(4)])
   }
  }
  dot(x,y+5,d+2,d*.52,ink);dot(x,y+2,d+1,d*.5,blue[2]);
  dot(x,y,d,d*.45,blue[5]);dot(x,y-3,d-2,d*.39,blue[3]);
  for(let j=-d;j<d;j+=2){
   const v=round(d*.4*sqrt(1-j*j/(d*d))),pale=blue[4+pick(4)],k=5+pick(18);
   r(x+j,y+v-3,3,pick(7)+3,blue[1+pick(3)]);r(x+j,y+v-4,2,5,pale);
   if(j%4===0){
    r(x+j,y+v-6,2,4,pale);
    r(x+j,y+v,1,k,blue[2]);
    for(let a=5;a<k;a+=5)r(x+j-1,y+v+a,3,2,blue[3+pick(4)])
   }
  }
  if(height){
   const a=round(d*.44);
   dot(x,y,d*.68,d*.34,sea[1]);dot(x,y,d*.65,d*.32,mint);dot(x,y,d*.59,d*.3,sea[3]);
   waterfall(x,y,a,height);
   for(let i=0;i<24;i++)r(x+pick(a*2)-a,y-pick(a*.3),3+pick(4),1,sea[4+pick(3)])
  }
  for(const i of side)sprig(x+i*d*.76,y,7,p);
  if(n%4===0)spire(x,y-4,d,p);
  else plume(x,y-5,round(d*.78),p)
 }
 // The waterfalls spill out of cisterns perched over the electrical
 // currents. Preserve space beneath each one for its spray.
 const spires=[];
 function clear(x,y,d,length){
  if(x<d+4||x>w-d-4||y<d*2.8+120||y+length>h-14||x>sunrise-180&&y<475)return false;
  if(spires.some(([u,v,a,b])=>abs(x-u)<d+a+12&&y+length>v-2.8*a&&y-2.8*d<v+b))return false;
  if(reserved.some(([u,v,a,b])=>abs(x-u)<d+a+14&&y+length>v-b&&y-2.8*d<v+17))return false;
  for(let j=y-d*2.8;j<=y+length;j+=12)for(let i=x-d-7;i<x+d+9;i+=12){
   const k=index(i,j);
   if(lawn[k]>-9||deck[k]>-14||main[k]>-20)return false
  }
  return true
 }
 for(let m=0;m<3;m++)for(let i=0;i<2000;i++){
  const n=i%10,x=px(26+28*n)+pick(220)-110,y=160+pick(h-300);
  const d=(m===0?46:m===1?33:26)+pick(10),a=m===0?152+pick(90):0;
  const length=a?a+23:d*1.65+23;
  if(clear(x,y,d,length))spires.push([x,y,d,length,a,n])
 }
 spires.sort((a,b)=>a[1]-b[1]);
 for(const [i,[x,y,d,,a,n]] of spires.entries())islet(x,y,d,tones[n],i,a);
 // Inlaid sunbeams show the direction even after a steep change in level.
 const centre=x=>{
  const j=(x-8)/16,i=floor(j),f=j-i;
  return round(py(route(i))*(1-f)+py(route(i+1))*f)
 };
 for(let x=px(5);x<px(298);x++){
  const y=centre(x);r(x,y-3,1,7,brass[1]);r(x,y-2,1,5,gold);r(x,y-1,1,3,cream)
 }
 for(let i=6;i<299;i+=3){
  const x=px(i),y=centre(x);
  for(let j=-6;j<=6;j++){
   const d=6-abs(j);r(x-d-1,y+j,2*d+3,1,ink);r(x-d,y+j,2*d+1,1,gold);
   if(d>2)r(x-d+2,y+j,2*d-3,1,cream)
  }
 }
 // Each suspended span has two complete cables tied into its own
 // pylons. Keep the front cable low enough to see the rival's feet.
 for(let n=0;n<10;n++){
  const start=px(22+28*n),end=px(n===9?287:31+28*n),len=end-start;
  const a=centre(start),b=centre(end),p=n===9?brass:stone;
  for(let i=0;i<=len;i++){
   const x=start+i,t=i/len,z=round(a*(1-t)+b*t),sag=round(152*t*(1-t));
   const low=centre(x)+41,high=low-80;
   const lower=z+60+sag,upper=z-99+sag;
   if(i%16===0){
    r(x-1,low,3,lower-low,ink);r(x,low,1,lower-low,brass[4]);
    r(x-1,upper,3,high-upper,ink);r(x,upper,1,high-upper,brass[4])
   }
   for(const y of [lower,upper]){
    r(x,y,1,6,ink);r(x,y+1,1,3,p[4]);r(x,y+1,1,1,p[5])
   }
   if(n===9){r(x,lower+7,1,4,ink);r(x,lower+8,1,2,gold)}
   if(i%32===16&&i<len-3)lantern(x,lower+13,4)
  }
  for(const x of [start,end]){
   const y=centre(x)-42;
   bar(x-7,y-54,15,55,p);bar(x-11,y-11,23,11);bar(x-10,y-58,21,7);
   for(const j of side)r(x+4*j,y-50,2,38,p[4]);
   bar(x-8,y-62,17,4,p);diamond(x,y-72,9,n===9?brass:sea);
   bar(x-7,y+74,15,36,p);bar(x-10,y+100,21,8);
   diamond(x,y+80,8,n===9?brass:sea)
  }
  const x=px(24+n*28),y=py(route(24+n*28));
  for(const [d,k] of [[23,ink],[22,gold],[20,brass[2]],[18,stone[1]],[15,stone[2]]])dot(x,y,d,d*.58,k);
  for(let j=0;j<8;j++){
   const u=j*PI/4;
   r(x+cos(u)*16-1,y+sin(u)*9-1,3,3,cream)
  }
  diamond(x,y,7,brass)
 }
 // The last lookout is an open-air duelling circle. The eight points
 // of the wind rose line up with the inlay on the suspension bridge.
 {
  const x=px(294),y=py(33);
  for(const [d,k] of [[91,ink],[89,brass[2]],[87,gold],[85,cream],[83,navy],
   [73,ink],[71,brass[4]],[69,brass[2]],[66,stone[1]],[63,blue[2]]])dot(x,y,d,round(d*.68),k);
  for(let j=0;j<32;j++){
   const a=j*PI/16,u=x+78*cos(a),v=y+53*sin(a);
   if(j%4===0)diamond(u,v,5,brass);
   else dot(u,v,j%2?1:2,j%2?1:2,cream)
  }
  for(let j=0;j<8;j++){
   const a=j*PI/4,d=j%2===0?62:47;
   for(let i=0;i<d;i++){
    const z=round((d-i)*.24);
    const u=x+i*cos(a),v=y+i*sin(a)*.68;
    line(u-z*sin(a),v+z*cos(a)*.68,u,v,brass[3],2);
    line(u,v,u+z*sin(a),v-z*cos(a)*.68,brass[5],2)
   }
  }
  for(const [d,k] of [[23,navy],[21,gold],[19,cream],[16,navy]])dot(x,y,d,round(d*.68),k);
  diamond(x,y,9,sea);
  for(const j of side){
   const u=x+79*j;
   bar(u-6,y-59,13,43,stone);bar(u-9,y-21,19,6);bar(u-9,y-62,19,5);
   diamond(u,y-73,9,brass);
   for(let k=0;k<26;k++){
    const a=u-j*k,b=y-52+round(2*sin(k*.18)),z=11-round(k*.24);
    r(a,b,1,z,j===1?red[3]:blue[3]);r(a,b+1,1,z-3,j===1?red[5]:mint)
   }
  }
 }
 // Direction boards at the two ends and a brass mark for the scrap.
 for(const [i,j,d] of [[4,route(4),-1],[299,route(299),1],[post.x,post.y,0]]){
  const x=px(i),y=py(j);
  dot(x,y,24,7,navy);bar(x-7,y-36,15,36,stone);bar(x-14,y-7,29,6);
  bar(x-21,y-43,43,24);bar(x-18,y-40,37,18,stone);
  if(d){
   r(x-16,y-38,33,14,navy);r(x-11,y-32,23,3,mint);
   for(let k=-6;k<=6;k++)r(x+d*(10-abs(k)),y-31+k,4,1,cream);
   diamond(x,y-51,7,sea)
  }else{
   r(x-16,y-38,33,14,cream);
   for(let k=0;k<3;k++)r(x-13,y-36+k*4,14-k*3,2,brass[2]);
   diamond(x+9,y-31,6,brass)
  }
 }
 for(let i=0;i<3800;i++){
  const x=pick(w),y=pick(h),k=index(x,y);
  if(x<1400||max(lawn[k],main[k],deck[k])<-10)dawn.stars.push([x,y])
 }
 for(const [x,y,d] of dawn.lights){
  const a=d*3.8,g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,'#fffeba99');g.addColorStop(.47,'#ffb04944');g.addColorStop(1,'#ff862400');
  c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return {i:14,W,H,cv,blocked,post,decor:[],surf:[],glints:[],vents:[],falls:[],dawn,lawn,deck,main,roadY:route,stops:dawnAscent.stops,halts:dawnAscent.halts,feathers:dawnAscent.feathers,
  at:(field,x,z)=>x<0||x>=W||z<0||z>=H?-127:field[index(px(x),py(z))]}
}
function paintAscent(c,t){
 const {sin,round,min}=Math,a=world.dawn,r=pencil(c);
 const left=cameraX-64,right=cameraX+surface.width+64,top=cameraY-38,bottom=cameraY+surface.height+125;
 const visible=(x,y)=>x>left&&x<right&&y>top&&y<bottom;
 const white='#ffffef',mint='#9ffff2',gold='#ffe285';
 if(reduced)t=0;
 for(const [x,y,d,h] of a.falls){
  if(x<left||x>right||y<top-h||y>bottom)continue;
  for(let i=0;i<38;i++){
   const u=x+(i*17)%(d*2)-d,v=y+(t*.13+29*i)%(h-11);
   r(u,v,1+i%2,4+i%7,i%3?mint:white)
  }
  for(let i=-7;i<=7;i++){
   const f=(t/820+(i+7)*.32)%1;
   r(x+i*(d*.13+f*2),y+h-88*f*(1-f),2,2,white)
  }
 }
 for(const [x,y,d,k] of a.leaves)if(visible(x,y)){
  for(let j=0;j<4;j++){
   const f=(t/3700+j*.25+(x%91)/91)%1;
   r(x+sin(12*f+j*8)*d+22*f,y+d*(2.9*f-2.23),2+j%2,2,k)
  }
 }
 for(const [x,y] of a.lights)if(visible(x,y)){
  const d=3+round(sin(t/300+x)*2);
  r(x-d,y,2*d+1,1,white);r(x,y-d,1,2*d+1,white)
 }
 for(const [x,y] of a.stars)if(visible(x,y)){
  if(x<1400){
   if(!reduced){
    const u=x-((t*.087+y*.37)%52),v=y+((t*.174+y*.74)%104)-52;
    for(let i=0;i<4;i++)r(u-i,v+2*i,1,2,'#b2deffae')
   }
  }else{
   const f=((t/4600+x*.038)%1),u=x+sin(f*7+y)*12,v=y+54-108*f;
   const d=min(4,round(5*sin(t/610+x*.9+y)));
   if(d>0){r(u-d,v,2*d+1,1,gold);r(u,v-d,1,2*d+1,white)}
  }
 }
}
