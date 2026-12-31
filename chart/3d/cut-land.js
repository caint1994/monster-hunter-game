'use strict';
// Cinder Cut. Trace the ore road and its side paths into a single height field.
// The map and collision grid use the same basalt rim, bridges and buildings.
function buildCinderCut(){
 const W=97,H=70,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const rand=prng(381524),pick=n=>Math.floor(rand()*n),blocked=new Set(),sparks=[],steam=[],falls=[];
 const ink='#211c36',slate='#473653',steel='#808098',brass='#e9873f',gold='#ffcd64',sun='#fff4bf',rust='#a34535',blue='#227088',turq='#50ddd3';
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const i=Math.round(a*Math.sqrt(1-(j/(b+.33))**2));
   r(x-i,y+j,2*i+1,1,col)
  }
 }
 function line(x,y,u,v,col,s=1){
  const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
  for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,s,s,col)
 }
 function box(x,y,a,b,col,border=ink){
  r(x-1,y,a+2,b,border);r(x,y-1,a,b+2,border);r(x,y,a,b,col)
 }
 function block(x,y,a=1,b=1){
  for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)blocked.add(i+','+j)
 }
 const land=new Int8Array(w*h).fill(-127),trail=new Int8Array(w*h).fill(-127);
 // Expand the polyline by two radii. A few wider shoulders leave room for
 // ore wagons, the baths and the large structures above the trail.
 function trace(points,size,path=12){
  for(let k=1;k<points.length;k++){
   const [x,y]=points[k-1].map(px),[u,v]=points[k].map(px),a=u-x,b=v-y,len=a*a+b*b||1;
   const p=size+35,left=Math.max(0,Math.min(x,u)-p),right=Math.min(w-1,Math.max(x,u)+p);
   for(let j=Math.max(0,Math.min(y,v)-p);j<=Math.min(h-1,Math.max(y,v)+p);j++){
    for(let i=left;i<=right;i++){
     const f=Math.max(0,Math.min(1,((i-x)*a+(j-y)*b)/len));
     const dx=i-x-a*f,dy=j-y-b*f,d=Math.round(Math.sqrt(dx*dx+dy*dy)),n=i+j*w;
     if(size-d>land[n])land[n]=size-d;
     if(path-d>trail[n])trail[n]=path-d
    }
   }
  }
 }
 for(const [a,b] of [[5,11],[24,44],[57,62],[74,76],[89,92]]){
  trace([[a,roadY(2,a)],[b,roadY(2,b)]],68,-99)
 }
 trace([[4,36],[21,36],[35,29],[51,29],[71,39],[92,39]],0,22);
 // Moonwake lift • ash terraces • the chart post.
 trace([[8,36],[6,31],[7,26],[12,24],[13,29],[11,31],[11,36]],53);
 trace([[8,36],[11,41],[10,46],[7,49]],61);
 // Miners' camp and the loop around the flooded lava tube.
 trace([[24,35],[26,30],[24,25],[24,18],[27,14],[34,14],[37,10]],69,15);
 trace([[33,14],[36,18],[41,20],[45,20]],59);
 trace([[36,29],[39,26],[39,19]],66);
 trace([[27,11],[32,10]],72,-99);
 // Lower basin, hot springs and the old switch tower.
 trace([[24,35],[24,39],[28,44],[29,49],[32,52],[38,49],[42,43],[41,37],[38,34],[38,29]],69,14);
 trace([[29,49],[25,51],[22,56],[24,59],[30,58],[32,52]],56);
 trace([[31,48],[34,47]],72,-99);
 // Foundry and sidings.
 trace([[58,33],[57,27],[56,24],[56,19],[58,16],[61,13],[62,9]],57);
 trace([[57,25],[61,25],[62,21],[59,16]],54);
 trace([[61,26],[62,28]],62,-99);
 trace([[58,33],[56,38],[56,45],[59,53],[59,57]],63,14);
 trace([[59,57],[54,60]],48,14);
 trace([[59,53],[63,49],[63,43],[61,40],[61,34]],53);
 // Observatory ridge and the gate on Emberfall's side.
 trace([[74,39],[76,33],[73,28],[73,23],[76,18],[73,11]],53);
 trace([[76,18],[78,24],[78,28],[76,33]],49);
 trace([[77,14],[78,14]],56,-99);
 trace([[89,39],[88,44],[90,49],[90,56]],59);
 trace([[89,34],[91,33]],52,-99);
 const img=c.createImageData(w,h),pixels=new Uint32Array(img.data.buffer);
 const palette=[
  '462039','72213a','a22c3b','cc3a34','ef512e','ff862d','ffbd46','ffed8a',
  '211b34','39223c','52304a','783c50','aa4d48','e56644','ff9753','ffc565',
  '64354b','81424c','914949','a45143','b35b40','c97347','ec914c',
  '542e43','964c41','d07149','e79759','f6b668','ffdc91','f3aa5f'
 ].map(s=>parseInt('ff'+s.slice(4)+s.slice(2,4)+s.slice(0,2),16));
 const tremor=Float32Array.from({length:w},(_,i)=>Math.sin(i*.092)*3+Math.cos(i*.195)*1.5+Math.sin(i*.34));
 const seam=Int16Array.from({length:w},(_,x)=>Math.floor((x+6*Math.sin(Math.floor(x/42)*2.8)+17)%15));
 for(let y=0;y<h;y++){
  for(let x=0;x<w;x++){
   const k=y*w+x,d=land[k],z=y<31?-160:land[k-31*w],p=trail[k],j=seam[x],wave=tremor[x]+tremor[y];
   let color;
   if(d<0&&z<0){
    // Slow braided currents, glowing edges and darker islands of slag.
    const heat=Math.max(Math.max(d,z)+39+wave*.8,15+tremor[(x>>1)+(y>>2)]*2+tremor[y]*1.4+tremor[x>>2]*2);
    color=heat<5?0:heat<10?1:heat<19?2:heat<23?3:heat<27?4:heat<31?5:heat<35?6:7
   }else if(d<0){
    const depth=Math.min(z,-d);
    color=z<2?14:depth<3?8:j<2?8:j<4?12:j<8?11:j<12?10:9;
    if(z<7&&depth>=3)color++
   }else if(d<10){
    color=d<2?8:d<4?10:d<6?12:d<8?14:15
   }else if(p>=-4){
    const brick=(x+9*Math.floor(y/11))%19;
    color=p< -2?23:p<0?25:p<2?28:p<4?25:!brick||y%11===0?25:brick===1||y%11===1?28:
     [26,27,29,27][(Math.floor(x/19)*5+Math.floor(y/11)*7)%4]
   }else{
    const k=d+wave*.55,cell=(x+(y>>2)*2)%17;
    color=k<14?23:k<18?16:k<23?17:cell===0&&y%12<5?17:18+((x>>4)+(y>>4)*3)%3
   }
   pixels[k]=palette[color]
  }
 }
 c.putImageData(img,0,0);
 for(let j=0;j<21500;j++){
  const x=pick(w),y=pick(h),k=x+y*w;
  if(land[k]<-10&&land[k-w*31]<-6){
   r(x,y,3+pick(13),1+pick(2),j%3?'#ffb33269':'#591a356e');
   if(j%21===0)sparks.push([x,y,pick(600)])
  }else if(land[k]>19&&trail[k]<-9){
   r(x,y,2+pick(4),2,'#783645');r(x,y-1,2,1,'#ed8951')
  }
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  if(land[px(i)+px(j)*w]<10)block(i,j)
 }
 // Heat-resistant suspension bridges at the four narrow checkpoints.
 function bridge(a,b){
  const left=a*16,right=(b+1)*16,mid=(left+right)/2;
  const elevation=x=>{
   const f=x/16-.5;
   // Sample every other tile so a diagonal slope keeps smooth rails.
   const i=Math.floor((f-1)/2)*2+1;
   return px(roadY(2,i)+(roadY(2,i+2)-roadY(2,i))*(f-i)/2)
  };
  for(let x=left;x<right;x++){
   const y=elevation(x),f=Math.abs(x-mid)/(mid-left),drop=Math.round(14+f*f*25);
   r(x,y+22,1,drop,ink);r(x,y+24,1,drop-5,slate);
   r(x,y+drop+18,1,3,brass);r(x,y+drop+21,1,1,gold);
   r(x,y-24,1,48,ink);
   for(let j=-2;j<=2;j++){
    const v=y+j*9-4,q=x%13;
    r(x,v,1,9,q===0?ink:q===1?gold:q<5?'#d97745':'#b9583a');
    if(q>0)r(x,v,1,1,'#faaf53');
    if(q===4||q===9)r(x,v+4,1,2,rust)
   }
   for(const s of [-1,1]){
    const v=y+s*23;
    r(x,v-4,1,8,ink);r(x,v-3,1,5,steel);r(x,v-2,1,1,sun);r(x,v+1,1,2,blue)
   }
  }
  for(let i=a;i<=b;i++){
   const y=roadY(2,i);
   for(let j=-1;j<=1;j++)blocked.delete(i+','+(y+j));
   if(i>a&&i<b){block(i,y-2);block(i,y+2)}
  }
  for(const s of [-1,1])for(let j=0;j<=4;j++){
   const x=left+3+(right-left-6)*j/4,y=elevation(x)+s*23;
   box(x-3,y-10,7,15,slate);r(x-2,y-9,2,12,steel);
   box(x-5,y-12,11,4,brass);r(x-5,y-12,11,1,gold);
   box(x-2,y-17,5,5,turq);r(x-1,y-16,2,3,sun)
  }
 }
 bridge(14,22);bridge(47,54);bridge(66,71);bridge(79,85);
 // Brass sockets set into the ground by the rail switches and vault.
 for(const [a,b] of [[42,43],[58,16],[54,60]]){
  const x=px(a),y=py(b);
  for(const [width,height,col] of [[27,16,ink],[25,15,brass],[23,13,gold],[22,12,slate],[18,10,steel],[16,9,blue]]){
   oval(x,y,width,height,col)
  }
  for(let j=0;j<12;j++){
   const angle=j*Math.PI/6;
   r(x-1+20*Math.cos(angle),y-1+11*Math.sin(angle),2,2,sun)
  }
 }
 // Black glass spires and glowing splits along the old caldera.
 function basalt(x,y,h,a){
  oval(x,y,a+5,4,'#311e3db5');
  for(let j=0;j<h;j++){
   const b=Math.min(a,Math.round((h-j)*.52)),k=x+Math.round(j/9);
   r(k-b,y-j,b*2+1,1,ink);
   if(b>2){
    r(k-b+1,y-j,b-1,1,'#574161');r(k-b+1,y-j,2,1,'#8d6275');
    r(k+1,y-j,b-2,1,'#382943');
    if(j<5)r(k+b-1,y-j,1,1,brass)
   }
  }
 }
 for(let n=0;n<250;n++){
  const x=pick(w),y=pick(h);
  if(y<60||land[x+y*w]>-36||land[x+(y-50)*w]>-40||land[x+(y-28)*w]>-18||Math.abs(y-px(roadY(2,x>>4)))<94)continue;
  const h1=18+pick(43);
  basalt(x,y,h1,9+pick(8));basalt(x-10,y+4,14+pick(14),6);basalt(x+14,y+4,21+pick(14),7)
 }
 // Basalt stacks on the rim occupy their own cells, clear of footpaths.
 for(let j=3;j<H-1;j++)for(let i=2;i<W-2;i++){
  const x=px(i),y=py(j),k=x+px(j)*w;
  if(land[k]<13||land[k]>31||trail[k]>-19||trail[k-w*22]>-9||pick(4)||Math.abs(j-roadY(2,i))<=2)continue;
  block(i,j);
  if(pick(3)){
   basalt(x-2,y,21+pick(13),7);basalt(x+5,y,11+pick(10),5)
  }else{
   for(let d=-2;d<=2;d++){
    const u=x+d*3,v=y-pick(6);
    oval(u,v,4,4,ink);oval(u,v-1,3,3,'#308b78');oval(u-1,v-2,2,1,'#aee76f')
   }
   for(let l=0;l<3;l++){const u=x+pick(12)-6,v=y-7+pick(5);oval(u,v,2,2,'#e6404b');r(u,v-1,2,2,sun)}
  }
 }
 // Lava spillways tip over the southern lip of each outcrop.
 for(const [a,b] of [[10,49],[34,57],[44,44],[62,53],[78,40],[91,56]]){
  const x=px(a);let y=px(b);
  while(y<h-60&&land[x+y*w]>=0)y++;
  if(y>=h-60||land[x+(y+40)*w]>0)continue;
  for(let i=-13;i<=13;i++){
   const l=Math.abs(i),d=Math.round(2*Math.sin(i*.85));
   r(x+i,y-8,1,44+d,l>11?ink:l>9?'#ba323d':l>6?'#ff6a2b':i%4?gold:sun)
  }
  oval(x,y+35,17,4,'#ff9837');oval(x,y+34,13,3,'#ffe675');falls.push([x,y-6])
 }
 // Copper beams, riveted plates and geared wheels shared by both lift stations.
 function beam(x,y,w,h){
  box(x,y,w,h,slate);r(x,y,w,2,steel);r(x,y,2,h,steel);
  if(w>h)r(x,y+3,w,2,brass);else r(x+3,y,2,h,brass);
  for(const a of [x+1,x+w-3])for(const b of [y+1,y+h-3])r(a,b,2,2,gold)
 }
 function wheel(x,y,a,col=brass){
  for(let i=0;i<12;i++){
   const f=i*Math.PI/6,u=x+Math.cos(f)*a,v=y+Math.sin(f)*a;
   box(u-2,v-2,5,5,col)
  }
  for(const [d,v] of [[0,ink],[1,gold],[3,col],[5,rust],[6,ink]])oval(x,y,a-d,a-d,v);
  for(let i=0;i<6;i++){
   const f=i*Math.PI/3;
   line(x-1,y-1,x-1+(a-5)*Math.cos(f),y-1+(a-5)*Math.sin(f),col,3)
  }
  oval(x,y,4,4,ink);oval(x,y,3,3,sun);oval(x,y,2,2,steel)
 }
 function arrow(a,b,d){
  const x=px(a),y=py(b);
  block(a,b);beam(x-2,y-22,6,24);box(x-13,y-24,27,14,blue);r(x-13,y-24,27,2,turq);
  r(x-8,y-18,16,3,sun);
  for(let i=0;i<6;i++)r(x+(3+i)*d,y-22+i,1,11-i*2,sun)
 }
 function station(a,b,d){
  const x=px(a),y=py(b);
  block(a-2,b-3,5,4);
  for(const dir of [-1,1]){
   const u=x+dir*30;
   line(u,y-50,u+140*d,y-101,ink,3);line(u,y-50,u+140*d,y-101,steel);
   beam(u-4,y-55,9,57);beam(u-7,y-8,15,8)
  }
  beam(x-39,y-56,79,9);
  box(x-22,y-42,45,39,blue);box(x-27,y-45,55,8,brass);r(x-25,y-44,51,2,sun);
  for(const dir of [-1,1]){
   const u=x+10*dir;
   box(u-8,y-35,17,20,turq);
   line(u-7,y-25,u+1,y-33,'#dfffff',2);line(u-4,y-20,u+6,y-30,'#92f8ea',2);
   box(u-8,y-11,17,6,steel);wheel(x+dir*29,y-53,10)
  }
  wheel(x,y-47,11);beam(x-24,y-2,49,4);
  for(let i=0;i<4;i++){
   const u=x-24-i;
   box(u,y+3+i*4,49+2*i,3,steel);r(u,y+3+i*4,49+2*i,1,sun)
  }
 }
 station(5,33,-1);arrow(3,35,-1);station(91,35,1);arrow(93,38,1);
 const post={x:12,y:24};
 const X=px(post.x),Y=py(post.y);
 beam(X-2,Y-19,6,18);box(X-15,Y-31,31,20,rust);r(X-15,Y-31,31,2,gold);
 box(X-10,Y-26,21,12,sun);line(X-9,Y-25,X,Y-18,rust);line(X,Y-18,X+9,Y-25,rust);box(X-2,Y-21,5,4,'#f23843');
 // Ore skips. The dark tunnel is the head of the mine's narrow-gauge line.
 function tunnel(a,b){
  const x=px(a),y=py(b);
  block(a-2,b-2,5,3);
  for(let i=-3;i<=3;i++)basalt(x+12*i,y-5,68-9*Math.abs(i)+pick(9),12);
  oval(x,y-14,25,24,ink);r(x-25,y-15,51,16,ink);
  for(const d of [-1,1]){
   const u=x+d*27;
   beam(u-5,y-39,10,39);beam(u-8,y-6,16,6);
   box(u-3,y-26,6,9,brass);r(u-2,y-25,4,6,sun)
  }
  beam(x-35,y-41,70,8);wheel(x,y-40,12);
  for(const s of [-1,1])r(x+7*s,y-7,2,8,steel)
 }
 function rails(a,b,end){
  const x=px(a),y=py(b),bottom=py(end);
  for(let v=y;v<bottom;v+=8){
   box(x-13,v,27,4,'#964232');r(x-13,v,27,1,brass)
  }
  for(const d of [-1,1]){
   const u=x+d*7;
   box(u-1,y,3,bottom-y,steel);r(u-1,y,1,bottom-y,sun)
  }
 }
 function cart(a,b){
  const x=px(a),y=py(b);
  block(a,b);
  for(let j=-2;j<=2;j++)basalt(x+j*5,y-13,8+pick(10),5);
  for(const d of [-1,1]){oval(x+d*7,y-2,5,5,ink);oval(x+d*7,y-2,3,3,steel)}
  for(let j=0;j<13;j++){
   const n=14-Math.floor(j/3);
   r(x-n,y-18+j,2*n+1,1,ink);r(x-n+1,y-18+j,2*n-1,1,j<3?gold:j<5?rust:slate)
  }
  for(const d of [-1,0,1])r(x+d*7-1,y-12,2,3,brass)
 }
 tunnel(27,11);rails(27,11,19);cart(27,18);
 tunnel(59,46);rails(59,46,57);cart(59,48);cart(59,56);
 for(const [a,b] of [[32,12],[33,12],[25,21],[61,45],[62,46],[55,58],[60,54],[43,41],[57,14]]){
  const x=px(a),y=py(b);
  block(a,b);box(x-7,y-14,15,15,rust);
  for(let j=-5;j<=5;j+=5)r(x+j,y-13,4,13,'#ba6537');
  line(x-6,y-13,x+5,y-2,gold,2);line(x+5,y-13,x-6,y-2,brass,2);
  for(const v of [y-14,y-1])r(x-7,v,15,1,gold)
 }
 // Bath pools glint blue against the basalt. A copper pipe feeds each basin.
 function bath(a,b,s){
  const x=px(a),y=py(b);
  for(let j=-2;j<=2;j++)for(let i=-4;i<=4;i++){
   if((i*16/s)**2+(j*16/29)**2<1)block(a+i,b+j)
  }
  for(const [d,col] of [[0,ink],[2,slate],[5,steel],[7,'#113c61'],[9,'#196b89'],[13,'#22a4aa'],[18,'#45d5c9']])oval(x,y,s-d,31-d,col);
  for(let j=0;j<26;j++){
   const u=x+Math.cos(j*.242)*s,v=y+Math.sin(j*.242)*30;
   oval(u,v,7,4,ink);oval(u,v-1,6,4,slate);oval(u-1,v-3,4,2,steel)
  }
  for(let j=0;j<18;j++)r(x+pick(s)-s/2,y-7+pick(13),1+pick(10),1,'#c3fff8');
  beam(x-5,y-44,11,23);box(x-8,y-30,17,9,brass);r(x-7,y-28,15,2,gold);
  r(x-5,y-21,11,15,turq);r(x-3,y-21,3,15,sun);oval(x,y-6,10,2,'#defffd');
  for(const d of [-1,0,1])steam.push([x+d*18,y+5,false])
 }
 bath(32,48,51);bath(36,43,38);
 // A riveted foundry, with a copper stack and white-hot furnace.
 function mill(a,b){
  const x=px(a),y=py(b);
  block(a-2,b-3,5,4);
  for(const [d,h] of [[-1,78],[1,95]]){
   const u=x+d*25,v=y-h;
   beam(u-7,v,15,h);
   for(let j=0;j<h-36;j+=12){
    box(u-8,v+j,17,7,rust);r(u-8,v+j,16,2,brass)
   }
   beam(u-11,v-2,23,7);steam.push([u,v-2,true])
  }
  box(x-38,y-40,77,41,slate);
  for(let j=0;j<7;j++){
   const v=y-39+6*j;
   r(x-37,v,75,1,ink);for(let k=-34+(j%2)*6;k<=36;k+=12)r(x+k,v,1,6,ink)
  }
  for(let j=0;j<18;j++){
   const a=32+Math.floor(j*.62);
   r(x-a,y-55+j,a*2+1,1,ink);r(x-a+2,y-54+j,a*2-3,1,[blue,'#359ba1',turq,blue,blue][j%5])
  }
  beam(x-43,y-39,87,6);wheel(x,y-49,13);
  for(const d of [-1,1]){
   const u=x+d*29;
   beam(u-4,y-32,9,32);box(u-3,y-23,7,14,brass);r(u-2,y-21,5,9,gold);r(u-1,y-20,3,7,sun)
  }
  for(const [a,col] of [[22,ink],[20,brass],[17,rust],[15,ink],[13,'#fa4a24'],[10,gold],[7,sun]]){
   oval(x,y-9,a,a,col);r(x-a,y-9,2*a+1,9,col)
  }
  for(let i=-2;i<=2;i++)r(x+5*i-1,y-16,2,16,ink);
  beam(x-24,y-3,49,4)
 }
 mill(61,29);
 // The Obsidian telescope, turned toward the eastern ridge.
 function observatory(a,b){
  const x=px(a),y=py(b);
  block(a-2,b-2,5,3);
  box(x-35,y-37,71,36,slate);
  for(let j=-2;j<=2;j++){
   const u=x+j*14;
   beam(u-6,y-23,12,21);box(u-4,y-18,8,13,blue);r(u-3,y-17,5,10,turq)
  }
  for(let j=0;j<40;j++){
   const d=Math.round(Math.sqrt(1600-j*j)),v=y-27-j;
   r(x-d,v,2*d+1,1,ink);r(x-d+1,v,2*d-1,1,j%12?'#325779':ink);
   for(let k=-2;k<=2;k++){
    const u=x+Math.round(k*d*.42);
    r(u-2,v,5,1,blue);r(u-1,v,2,1,turq)
   }
  }
  beam(x-41,y-30,83,8);beam(x-37,y-4,75,6);
  oval(x,y-49,14,14,ink);
  for(let j=0;j<42;j++){
   const u=x+j,v=y-50-Math.round(j*.65),d=j<8?7:j<24?9:j<36?11:14;
   r(u,v-d,1,2*d+1,ink);r(u,v-d+2,1,d*2-3,j%12<3?rust:brass);r(u,v-d+3,1,4,gold)
  }
  for(const [d,col] of [[0,ink],[2,gold],[4,blue],[6,turq]])oval(x+42,y-77,9-d,15-d,col);
  r(x+40,y-85,3,9,sun);
  for(let j=0;j<8;j++){
   const f=j*Math.PI/4;line(x,y-45,x+10*Math.cos(f),y-45+10*Math.sin(f),gold,2)
  }
  oval(x,y-45,4,4,sun)
 }
 observatory(78,15);
 for(const [i,j] of [[6,28],[14,31],[12,43],[22,31],[26,23],[34,17],[41,26],[37,36],[34,51],[27,56],
  [44,30],[55,21],[63,21],[55,36],[64,47],[57,55],[73,30],[78,36],[87,41],[92,47]]){
  block(i,j);lantern(c,px(i),py(j))
 }
 // Close small pockets behind buildings and outcrops. A bookmark from
 // the older narrow route must never strand a returning player there.
 const queue=[36*W+6],seen=new Uint8Array(W*H);
 seen[queue[0]]=1;
 for(let n=0;n<queue.length;n++){
  for(const next of [queue[n]-1,queue[n]+1,queue[n]-W,queue[n]+W]){
   if(seen[next]===0&&!blocked.has(next%W+','+Math.floor(next/W))){
    seen[next]=1;queue.push(next)
   }
  }
 }
 for(let i=0;i<seen.length;i++)if(!seen[i])block(i%W,Math.floor(i/W));
 return {i:2,W,H,cv,blocked,post,land,trail,decor:[],surf:[],glints:[],vents:[],sparks,steam,falls}
}

function paintCinderCut(c,t){
 const r=pencil(c);
 const visible=(x,y,pad)=>x+pad>=cameraX&&x-pad<=cameraX+surface.width&&y+pad>=cameraY&&y-pad<=cameraY+surface.height;
 for(const [x,y,k] of world.sparks){
  if(!visible(x,y,44))continue;
  const f=(k/600+t/2100)%1,u=x+Math.sin(k+f*5)*5+f*7,v=y-f*39;
  if(f<.6)r(x-4+f*6,y,Math.ceil(10*f),1,'#ffba4a');
  r(u,v,f>.74?1:2,2,f<.36?'#fff4ae':f<.7?'#ffb240':'#ee5839')
 }
 for(const [x,y] of world.falls){
  if(!visible(x,y,48))continue;
  for(let i=0;i<25;i++){
   const f=(i*.61+t/510)%1;
   r(x+(i*17)%18-9,y+f*36,2,4,i%3?'#ffd656':'#fff7b0');
   r(x+i-12,y+39-36*f*(1-f),2,2,i%3?'#ffbe41':'#fff59e')
  }
 }
 for(const [x,y,smoke] of world.steam){
  if(!visible(x,y,75))continue;
  for(let j=0;j<6;j++){
   const f=(j/6+t/2400+x*.01)%1,u=x+Math.sin(f*6+x)*5+f*f*15,v=y-f*(smoke?69:39),s=3+Math.floor(f*7);
   const col=smoke?'#47324e99':'#eaffff87';
   r(u-s,v-2,s*2,5,col);r(u-s+2,v-4,s*2-4,9,col);
   r(u-s+1,v-2,3,2,smoke?'#bb868c':'#ffffff')
  }
 }
}
