'use strict';
// A chain of glacial islands at the foot of Frostlock's ice shelf.
// The same survey defines the bank contours and the walkable mesh.
function buildIcefall(){
 const W=84,H=64,w=16*W,h=16*H,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const {min,max,round,floor,sin,cos,abs,sqrt}=Math,rand=prng(745903),n=k=>floor(rand()*k);
 const blocked=new Set(),surf=[],frost={vapour:[],lamps:[],falls:[],stars:[]};
 const ink='#141a3d',indigo='#2c3868',slate='#525d97',blue='#567ec1',sky='#8ccef3',snow='#c5ecfa',white='#faffff',
  dusk='#532e52',red='#b83149',cherry='#f45148',peach='#ff9753',gold='#ffd568',lemon='#fffbb6',copper='#aa503d',
  spruce='#14475c',green='#137b81',aqua='#34ced5',mint='#92ffe9';
 const key=(x,y)=>x+','+y;
 function wall(x,y,a,b){for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)blocked.add(key(i,j))}
 const pines=[];
 const stride=w/2,index=(x,y)=>(x>>1)+(y>>1)*stride;
 const bank=new Int16Array(stride*h/2).fill(-260),trail=new Int16Array(bank.length).fill(-260);
 function path(radius,tread,points){
  for(let i=1;i<points.length;i++){
   const [a,b]=points[i-1],[u,v]=points[i],x=px(a),y=py(b),dx=(u-a)*16,dy=(v-b)*16;
   const inv=1/(dx*dx+dy*dy||1),m=radius+13;
   const endX=min(w,max(x,x+dx)+m),endY=min(h,max(y,y+dy)+m);
   for(let j=max(0,min(y,y+dy)-m)&~1;j<endY;j+=2){
    for(let k=max(0,min(x,x+dx)-m)&~1;k<endX;k+=2){
     const f=max(0,min(1,((k-x)*dx+(j-y)*dy)*inv)),d=sqrt((x+f*dx-k)**2+(y+f*dy-j)**2),p=index(k,j);
     bank[p]=max(bank[p],radius-d);trail[p]=max(trail[p],tread-d)
    }
   }
  }
 }
 // Railhead, the three causeways, and the shrines around Mirror Pool.
 path(74,22,[[41,56],[41,48]]);
 path(65,16,[[41,36],[41,16]]);
 path(61,14,[[41,35],[33,35],[25,29],[14,29],[14,25]]);
 path(64,14,[[41,35],[48,35],[57,26],[63,26],[69,23],[69,20]]);
 path(49,9,[[14,29],[7,29],[6,33],[12,36],[20,34],[25,29],[25,22],[22,17],[13,12],[7,16],[6,23],[7,29]]);
 path(47,9,[[25,22],[29,18],[31,12],[28,10],[22,17]]);
 path(50,9,[[25,22],[33,22],[37,19],[41,19],[46,19],[50,16],[50,10],[57,12],[57,26]]);
 path(68,0,[[36,14],[46,14]]);
 path(54,20,[[41,36],[41,47]]);
 path(58,0,[[14,25],[14,21]]);
 path(83,0,[[69,20],[69,16]]);
 path(54,9,[[69,23],[77,22],[78,27],[76,31],[68,34],[63,26]]);
 path(42,8,[[57,26],[56,32],[60,36],[68,34]]);
 // Fox den loop in the west. The hot pools in the east drain into Moon Dock.
 path(47,11,[[41,50],[36,48],[29,48],[20,42],[20,34]]);
 path(48,10,[[20,42],[13,45],[7,43],[6,48],[7,53],[12,56],[18,53],[24,56],[29,48],[33,35]]);
 path(48,9,[[18,53],[21,48],[20,42]]);
 path(50,11,[[41,50],[47,48],[55,42],[60,36]]);
 path(49,12,[[55,42],[59,47],[66,47],[72,48],[77,43],[71,39],[68,34]]);
 path(53,8,[[47,48],[51,55],[59,56],[59,47]]);
 path(52,9,[[59,56],[67,54],[74,55],[72,48]]);
 path(66,0,[[64,44],[68,44]]);
 const page=c.createImageData(w,h),buf=new Uint32Array(page.data.buffer);
 const col=s=>0xff000000|(parseInt(s.slice(5),16)<<16)|(parseInt(s.slice(3,5),16)<<8)|parseInt(s.slice(1,3),16);
 function stroke(x,y,d,k){if(y>=0&&y<h&&x+d>0&&x<w)buf.fill(k,y*w+max(0,x),y*w+min(w,x+d))}
 const skyband=['#101336','#1c224f','#212962','#303b79','#415795','#5579b0','#8599cf','#f7afc2','#ffe3b7'].map(col);
 const lake=['#0f173c','#19275c','#133367','#154374','#17618a','#2882b5','#48bcd7','#a5f4fa'].map(col);
 for(let y=0;y<h;y++)stroke(0,y,w,y<150?skyband[min(8,y>>4)]:lake[1]);
 for(let i=0;i<480;i++){
  const x=n(w),y=n(117);stroke(x,y,1+n(2),skyband[8]);if(!n(8))frost.stars.push([x,y])
 }
 // Long ribbons of light behind the glacier.
 for(let g=0;g<2;g++){
  const tones=(g?['#243f77','#22557c','#1c738a','#159793','#2fcfae','#87f5cb']:['#272356','#3a296c','#512d88','#77439f','#ae62c8','#e59acb']).map(col);
  for(let x=0;x<w;x+=3){
   const p=x*.015+g*2.7,y=round(62+24*sin(p)+9*sin(p*2.1)+5*cos(p*3.2)),len=23+round(11*cos(p*2))+n(13);
   for(let i=0;i<len;i++)stroke(x+(i>>2),y-len+i,4,tones[floor(i*6/len)])
  }
 }
 // Snow-capped ranges disappearing behind mist and distant pine silhouettes.
 for(let g=0;g<2;g++)for(let i=0;i<21;i++){
  const x=i*78+n(62)-35,y=59+g*42+n(52);
  for(let j=0;j<min(126,234-y);j++){
   const l=j+round(3*sin(j*.21))+n(4),u=round(j*.79+5*sin(.28*j)),q=round(.36*j+sin(j*.27)*3),lip=20+n(8);
   stroke(x-l,y+j,l+u,skyband[j<lip?6:1]);stroke(x-l,y+j,l+q,skyband[j<lip?8:3]);
   stroke(x-l,y+j,round(l*.28),skyband[j<lip?7:5]);stroke(x-q,y+j,round(l*.37),skyband[j<lip+14?6:2])
  }
 }
 for(let x=0;x<w;x+=3){
  const height=16+n(39)+round(13*cos(x*.034));
  for(let j=0;j<height;j++)stroke(x-(j>>3),233-height+j,(j>>3)*2+2,lake[1])
 }
 for(let i=0;i<22100;i++){
  const x=n(w),y=n(h-220)+220;
  if(bank[index(x,y)]>2)continue;
  stroke(x,y,2+n(22),lake[n(4)]);if(!n(7))stroke(x+4,y+1,1+n(9),lake[4])
 }
 const ice=['#171e4a','#27346a','#363d83','#505fad','#6185ce','#6cb3e6','#7cdef1','#adfaff','#ebffff'].map(col);
 const snowfield=[['#6285c3','#9abada','#ccdef8','#eff8ff'],['#5964a9','#8da3da','#abd0f2','#d4efff'],['#4284b6','#70b7db','#9bdde9','#d1f6fa']].map(p=>p.map(col));
 const track=['#343967','#5a609d','#727ebe','#8e9bce','#a6bfea'].map(col);
 const ripples=Array.from({length:h/2},(_,k)=>[cos(k*.095),sin(k*.23),cos(k*.31),sin(k*.083)]);
 for(let x=0;x<w;x+=2){
  const U=sin(x*.054),V=sin(x*.21),F=cos(x*.12),edge=U*4+F*2+V*1.5,tip=round(11+7*sin((x>>2)*97)+9*U*U);
  const face=floor(1.65+1.53*cos((x>>4)*187)),cut=31+round(U*9+F*3)+((x>>3)%3)*5;
  const snowbank=snowfield[x<540?0:x<820?2:1];
  const channel=abs(664-x)<105,relief=round(V*2+U*6);
  let lip=-150;
  for(let y=0;y<h;y+=2){
   const k=index(x,y),p=y*w+x,q=ripples[y>>1],a=q[0],e=q[3];
   if(bank[k]<-42&&y-lip>cut+19)continue;
   let z=bank[k]+edge+a*4+F*e*2+n(3),color;
   if(channel)z=min(z,abs(y-684)-43+relief);
   bank[k]=z;
   if(z>0){
    lip=y;
    const t=trail[k]+a+V*e+rand()*1.9,s=U*q[1]+F*q[2]+a*V+rand();
    color=z<2?ice[0]:z<5?ice[8]:z<8?snowbank[0]:t>0?track[t<2?0:t<4?1:s<.2?2:s<1.8?3:4]:snowbank[t>-3?0:z<13||s<-.16?1:s<1.36?2:3]
   }else if(y-lip<cut){
    const v=y-lip;
    color=ice[v<4?1:v<tip?((x&2)?6:7):v<tip+3?2:v>=cut-4?0:face+1+Number(!(x&6))+Number(v<20)]
   }else if(y-lip<cut+18){
    color=lake[y-lip<cut+4?6:y-lip<cut+9?4:3]
   }
   if(color!==undefined)buf[p]=buf[p+1]=buf[p+w]=buf[p+w+1]=color
  }
 }
 c.putImageData(page,0,0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(bank[index(px(x),py(y))]<9)wall(x,y,1,1);
 for(let i=0;i<11200;i++){
  const x=n(w),y=n(h),k=index(x,y),d=bank[k],a=2+n(6);
  if(d<-26&&y>266){if(!n(7))surf.push([x,y,n(36)]);continue}
  if(d<12)continue;
  if(trail[k]>0){r(x,y,a,1,blue);r(x+1,y+1,2,1,sky)}
  else {r(x-a,y,a*2,1,'#6b95d477');r(x-a+1,y-1,a+2,1,white)}
 }
 function box(x,y,a,b,k,border=ink){r(x-1,y-1,a+2,b+2,border);r(x,y,a,b,k)}
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.25))**2));r(x-d,y+j,d*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,s=1){
  const z=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=z;j++)r(x+(u-x)*j/z,y+(v-y)*j/z,s,s,k)
 }
 function lamp(x,y){
  box(x-4,y-6,9,11,cherry);r(x-3,y-5,7,9,gold);r(x-2,y-4,4,7,lemon);
  box(x-6,y-9,13,3,indigo);r(x-5,y-10,9,2,white);
  frost.lamps.push([x,y])
 }
 function beam(x,y,a,b){
  box(x,y,a,b,dusk);
  if(a>b){r(x,y,a,3,copper);r(x,y,a,1,peach)}
  else {r(x,y,3,b,copper);r(x,y,1,b,peach)}
 }
 function fir(x,y,s){
  pines.push([(x-8)/16,(y-12)/16,s/16,false]);
  oval(x,y,s-1,5,'#2831735e');box(x-4,y-13,9,12,dusk);r(x-3,y-11,3,11,copper);
  for(let q=0;q<4;q++){
   const z=s-round(s*.16*q),v=y-7-q*round(s*.79);
   for(let j=0;j<z*1.6;j+=2){
    const u=max(1,round(z-.61*j+sin(j*.58))+n(3));
    r(x-u-1,v-j-3,u*2+3,4,ink);r(x-u,v-j-3,u*2+1,4,spruce);
    r(x-u+1,v-j-2,u,2,green);
    if(j>z*.34){r(x-u,v-j-3,u*2+1,4,blue);r(x-u,v-j-3,u+round(u*.45),4,snow);r(x-u,v-j-3,n(u)+1,4,white)}
    else if(j>1)r(x-u+n(u*2),v-j-1,4,2,sky)
   }
  }
 }
 function shard(x,y,s){
  pines.push([(x-8)/16,(y-12)/16,s/16,true]);
  const tones=x<720?[spruce,green,aqua,mint]:['#392c77','#714eb7','#bc8aff','#ffddff'];
  for(const d of [0,-1,1]){
   const z=round((d ? .83 : 1.7)*s+n(10));
   for(let j=0;j<z;j++){
    const u=x+round(d*(s*.49+j*.3)),a=min(round(s*.36),round((z-j)*.44));
    r(u-a-1,y-j-1,a*2+3,2,ink);r(u-a,y-j,a*2+1,1,tones[j>z-9?2:0]);
    r(u-a,y-j,a+1,1,tones[j>z-11?3:1]);r(u-a,y-j,2,1,tones[2])
   }
  }
  oval(x,y,s,3,snow);r(x-s+2,y-3,s+2,2,white)
 }
 // Keep the canopies away from trail centres, including the northern branches.
 for(let y=5;y<H-1;y++)for(let x=2;x<W-2;x+=2){
  const u=px(x),v=py(y),k=index(u,v);
  if(!n(5)||bank[k]<8||trail[k]>-23||trail[k-stride*12]>-20||trail[k-stride*24]>-20||trail[k-stride*32]>-16)continue;
  if((x>=33&&x<=49&&y<=17)||(x>=61&&x<=71&&y>=39&&y<=49)||
     (x>=65&&x<=73&&y<22)||(x>=9&&x<=19&&y>14&&y<=25)||
     (x>=37&&x<=45&&y>=52))continue;
  if(!n(x>30&&x<53?2:6))shard(u,v,12+n(10));else fir(u,v,13+n(8));
  wall(x,y,1,1)
 }
 // The great suspension bridge over the main outflow.
 {
  const x=px(41),y=py(42);
  for(let i=-74;i<74;i+=7){
   const b=y+i;
   box(x-28,b,57,6,copper);r(x-27,b,55,2,peach);r(x-26,b+3,n(23)+8,1,dusk);
   for(const d of [-1,1]){r(x+d*21,b+2,2,2,ink);r(x+d*25-2,b,5,6,snow)}
  }
  for(const d of [-1,1]){
   const u=x+d*29;
   beam(u-2,y-90,5,144);
   for(let i=-72;i<=72;i+=24){beam(u-3,y+i-21,7,25);box(u-4,y+i-23,9,3,snow)}
   for(let i of [-72,72])lamp(u,y+i-30)
  }
  wall(39,38,5,9);
  for(let i=40;i<=42;i++)for(let j=38;j<=46;j++)blocked.delete(key(i,j))
 }
 function glow(x,y,radius,colour){
  const g=c.createRadialGradient(x,y,0,x,y,radius);
  g.addColorStop(0,colour);g.addColorStop(1,colour.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-radius,y-radius,radius*2,radius*2)
 }
 function light(x,y){
  box(x-9,y-11,19,23,dusk);box(x-8,y-10,17,19,peach);
  r(x-7,y-9,15,12,gold);r(x-6,y-9,8,11,lemon);
  r(x-1,y-10,3,20,dusk);r(x-8,y-2,17,2,dusk);box(x-11,y+9,23,4,snow);
  glow(x,y,23,'#ffba5c84')
 }
 // Listening lodge. A tilted elliptical receiver sits on a gimballed mount.
 {
  const x=px(14),y=py(25)-13;
  oval(x,y,73,10,'#32346b64');box(x-62,y-47,125,47,dusk);
  for(let j=0;j<7;j++){const v=y-j*6-8;r(x-60,v,121,5,j<5?copper:dusk);r(x-59,v,111,1,'#e27652')}
  for(let d of [-1,1]){
   beam(x+d*58-3,y-47,7,47);light(x+d*38,y-22);
   beam(x+d*17-2,y-38,5,38);lamp(x+d*18,y-34)
  }
  box(x-13,y-32,27,32,indigo);box(x-10,y-30,21,29,spruce);box(x-8,y-28,17,12,green);
  r(x-6,y-26,12,7,aqua);line(x-6,y-21,x-1,y-26,mint,2);r(x+5,y-11,3,3,gold);
  for(let i=0;i<4;i++){
   const a=69-i*6,b=y-51-i*7;
   box(x-a,b,2*a+1,8,red);r(x-a,b,2*a+1,5,cherry);
   for(let j=-a+1;j<a-5;j+=8)r(x+j,b+1,5,2,peach);
   if(i===0||i===3){r(x-a,b-1,a*2+1,4,snow);r(x-a+2,b-2,a*2-5,2,white)}
  }
  box(x-16,y-57,33,22,indigo);r(x-14,y-55,29,17,green);
  for(let i=-2;i<=2;i++){const z=round(7-abs(i)*2)+1;r(x+5*i-1,y-46-z,3,2*z-1,lemon)}
  box(x-19,y-85,39,11,blue);r(x-18,y-85,36,4,sky);box(x-8,y-111,17,28,slate);
  r(x-7,y-111,4,27,snow);
  for(let d of [-1,1])line(x,y-112,x+d*16,y-86,ink,3);
  // The bowl flares from a steel hinge to its snow-white rim.
  function dish(u,v,a,b,k){
   for(let j=-b;j<=b;j++){
    const z=round(a*sqrt(1-(j/(b+.3))**2));
    line(u-z*.8-j*.6,v-z*.6+j*.8,u+z*.8-j*.6,v+z*.6+j*.8,k,2)
   }
  }
  const u=x+8,v=y-126;
  for(let j=24;j>=0;j-=4){
   const a=round(sqrt(1-(j/27)**2)*48);
   dish(u-j*.6,v+j*.8,a+2,18,ink);dish(u-j*.6,v+j*.8,a,16,j>15?slate:j>8?blue:sky)
  }
  dish(u,v,49,19,ink);dish(u,v,47,17,white);dish(u,v,44,14,slate);dish(u,v+2,39,11,blue);
  for(let d of [-1,1]){
   line(u+36*d,v+26*d,u+22,v-31,ink,3);line(u+36*d,v+26*d,u+22,v-31,snow)
  }
  line(u,v,u+22,v-31,ink,5);line(u+1,v,u+23,v-31,white,2);
  lamp(u+23,v-31);
  wall(10,20,9,5);
  // Do not allow stepping behind the bowl.
  wall(11,16,7,4)
 }
 // The glacier is built up in thick terraces with hanging curtains of blue
 // ice on either side of a recess. The three studs match the three knocks.
 {
  const x=px(41),y=py(16)-16;
  const tones=['#151640','#232761','#354086','#3764a9','#3897cc','#55cadd','#87eff6','#cefcff',white];
  for(let u=-133;u<134;u+=2){
   const f=abs(u)/134,v=y-145+round(f*71+13*sin(u*.046)+5*cos(u*.15))+n(5);
   const a=x+u,b=y-round(f*18+4*cos(u*.04)),shard=round(22+17*sin((u>>2)*331));
   const phase=floor(1.8+1.6*sin((u>>4)*46));
   r(a,v,2,b-v+6,ink);r(a,v,2,b-v,tones[1+phase]);r(a,v,2,5,white);
   const lip=round(15+6*cos(u*.08));
   r(a,v+3,2,lip,sky);r(a,v+3,2,lip-4,snow);r(a,v+lip,2,shard,tones[5+Number(!(u&4))]);
   if(!(u&12))r(a,v+16,2,b-v-18,tones[4+Number(!(u&2))]);
   const pool=round(5+3*sin(u*.15));
   r(a,b-pool,2,pool+5,blue);r(a,b-pool,2,4,snow)
  }
  // A hanging cornice joins both sources above the arch.
  for(let j=-77;j<=77;j++){
   const v=y-159+round(7*sin(j*.042)+4*cos(j*.24)),a=23+n(8);
   r(x+j,v,1,a+6,ink);r(x+j,v+2,1,a,j%6?slate:blue);
   r(x+j,v+2,1,7+n(4),sky);r(x+j,v+2,1,4+n(4),white)
  }
  for(const i of [-1,1])for(const q of [1,0]){
   const u=x+i*(q?103:57),length=q?85:147,span=q?14:23,b=y-(q?18:7),v=b-length;
   frost.falls.push([u,v,length,span]);
   const palette=['#085e98','#119cb9','#23c8dd','#60edef','#a6fff5','#efffff'];
   for(let j=-span;j<=span;j++){
    const f=abs(j)/span,p=f>.93?5:f>.79?1:f>.45?3:2;
    const a=u+j,l=v+round(6*cos(f*3.14))+n(4);
    r(a,l,1,b-l,palette[max(0,p-(j&2)+n(2))%6]);
    r(a,l,1,n(22)+9,palette[4+n(2)]);r(a,l+23+n(36),1,15+n(8),palette[min(5,p+1)]);
    r(a,b-14-n(9),1,14,palette[4]);r(a,b-7-n(5),1,13,palette[5])
   }
   for(let j=0;j<24;j++){
    const z=u+n(span*2+8)-span-3,a=b-n(12)+2;
    oval(z,a,6+n(6),2+n(4),palette[3+n(3)])
   }
  }
  for(const d of [-1,1]){shard(x+d*89,y-4,18);shard(x+d*128,y-10,24)}
  for(let j=0;j<9;j++){
   const a=46-j*3,v=y-27,k=tones[[0,3,5,7,4,2,6,1,0][j]];
   for(let b=0;b<=round(a*1.12);b++){
    const z=round(sqrt(max(0,a*a-(b/1.12)**2)));r(x-z,v-b,2*z+1,1,k)
   }
   r(x-a,v,a*2+1,30,k)
  }
  for(let d of [-1,1]){
   for(let j=0;j<5;j++){
    const a=x+d*(j*10),b=y-90+round(j*j*1.85);
    for(let i=0;i<17-j*2;i++)r(a-6+round(i*.37),b+i,13-round(i*.37)*2,1,i<3?white:i<8?snow:sky)
   }
   box(x+28*d-4,y-28,9,30,blue);r(x+28*d-3,y-27,4,28,sky);
   lamp(x+28*d,y-31)
  }
  for(let d=-1;d<=1;d++){oval(x+d*12,y-35,4,4,green);oval(x+d*12,y-35,3,3,mint)}
  for(let i=0;i<3;i++)box(x-18-i*4,y+i*4,37+8*i,4,i===2?blue:sky);
  glow(x,y-33,52,'#5afde07e');wall(33,6,17,10)
 }
 // The old beacon is a lighthouse over a brass clock, with iron bands
 // holding its broken stone courses together and two wind-torn pennants.
 {
  const x=px(69),y=py(20)-13;
  oval(x,y,72,10,'#22214966');
  for(const d of [-1,1]){
   const u=x+49*d;
   beam(u-2,y-89,5,90);lamp(u,y-91);
   for(let i=0;i<19;i++){
    const a=u+d*(i+2),v=y-81+round(3*sin(.31*i));
    r(a,v,1,34-n(7),red);r(a,v,1,14,cherry);r(a,v+5,1,3,gold)
   }
   for(let j=0;j<4;j++){
    const a=x+d*(45-j*3);
    box(a-9,y-12-j*12,19,12,indigo);r(a-8,y-12-j*12,14,9,slate);
    r(a-8,y-12-j*12,10,4,blue);r(a-9,y-13-j*12,17,2,sky)
   }
  }
  for(let j=0;j<12;j++){
   const a=37-j,v=y-j*9-9;
   box(x-a,v,a*2+1,9,indigo);r(x-a,v,a+13,8,slate);r(x-a+2,v,10,8,blue);r(x-a+3,v,5,7,sky);
   for(let q=-a+(j%2)*8;q<a;q+=15)r(x+q,v,1,8,ink);
   if(j%4===3){beam(x-a-4,v,2*a+9,5);r(x-a-4,v,2*a+9,1,white)}
  }
  oval(x,y-20,13,15,ink);r(x-13,y-20,27,20,ink);
  oval(x,y-20,10,12,copper);r(x-10,y-20,21,19,copper);r(x-2,y-32,4,29,dusk);
  for(const d of [-1,1]){r(x+d*5-1,y-14,3,3,gold);lamp(x+d*22,y-25)}
  for(const [a,k] of [[23,ink],[21,copper],[19,gold],[17,indigo],[15,spruce]])oval(x,y-65,a,a,k);
  for(let i=0;i<12;i++)r(x+round(13*sin(i*Math.PI/6))-1,y-66+round(13*cos(i*Math.PI/6)),2,2,lemon);
  line(x,y-65,x+7,y-71,lemon,2);line(x,y-65,x-8,y-70,mint,2);r(x-1,y-66,4,4,gold);
  box(x-34,y-117,69,13,dusk);beam(x-39,y-120,79,6);r(x-37,y-121,73,3,white);
  box(x-26,y-159,53,39,red);
  for(let i=-1;i<=1;i++){
   const a=x+17*i;
   box(a-7,y-158,15,35,peach);r(a-6,y-155,13,29,gold);r(a-5,y-151,10,21,lemon);
   r(a-7,y-140,15,2,copper)
  }
  for(let i=0;i<7;i++){
   const a=35-i*5,v=y-164-i*4;
   box(x-a,v,2*a+1,5,red);r(x-a,v,a*2+1,2,cherry);r(x-a,v,a,2,peach);
   if(i<2)r(x-a+2,v-1,a*2-2,3,snow)
  }
  beam(x-2,y-212,5,23);lamp(x,y-211);glow(x,y-141,81,'#ffb450a6');
  wall(65,14,9,6);wall(67,9,5,5)
 }
 // A mineral bath rimmed with warm stone and a carved cedar overflow.
 {
  const x=px(66),y=py(47)-48;
  for(const [j,k] of [ink,slate,sky,white,indigo,green,aqua,mint].entries())oval(x,y-j,81-j*4,39-j*2,k);
  for(let j=0;j<70;j++){
   const t=j*.09,a=x+round(cos(t)*70),b=y-6+round(sin(t)*34);
   oval(a,b,8,5,indigo);oval(a,b-2,7,4,slate);oval(a,b-4,6,3,snow)
  }
  for(let j=0;j<52;j++){
   const u=x+n(100)-50,v=y-20+n(29);
   r(u,v,4+n(8),1,n(2)?white:aqua)
  }
  for(const d of [-1,1]){beam(x+d*76-3,y-25,7,35);lamp(x+d*76,y-29)}
  beam(x-47,y-60,13,35);beam(x-47,y-61,33,9);
  r(x-20,y-53,6,35,aqua);r(x-19,y-53,3,37,white);
  oval(x-17,y-17,11,3,white);oval(x-17,y-18,7,2,aqua);
  for(const u of [-41,-8,28,47])frost.vapour.push([x+u,y-10+n(14)]);
  wall(61,42,11,5)
 }
 // Twin rail cars descend out of view beneath the timber boarding platform.
 {
  const x=px(41),y=py(56)+3;
  for(let d of [-1,1]){
   for(let j=0;j<2;j++){
    const u=x+d*(43+j*14);
    line(u,y,u+d*67,h,ink,4);line(u+1,y,u+d*67+1,h,blue,2)
   }
  }
  for(let i=0;i<15;i++){
   const u=x-52+i*7;
   box(u,y-22,6,47,copper);r(u,y-22,2,47,peach);r(u+3,y-8+n(7),1,13,dusk);
   for(let j of [-17,18])r(u+2,y+j,2,2,ink)
  }
  for(let d of [-1,1]){
   const u=x+d*55;
   beam(u-4,y-61,9,81);beam(u-7,y-4,15,7);lamp(u,y-65);
   for(let j=0;j<2;j++){oval(u,y-37+16*j,8,8,ink);oval(u,y-37+16*j,6,6,copper);oval(u,y-37+16*j,3,3,gold)}
  }
  for(let i=-1;i<=1;i++){line(x-7,y-10+4*i,x,y-6+4*i,lemon,2);line(x,y-6+4*i,x+7,y-10+4*i,lemon,2)}
  for(let d of [-1,1]){
   const u=x+d*(d<0?44:78),v=y+(d<0?34:73);
   beam(u-3,v-14,7,19);
   box(u-35,v,71,44,red);r(u-33,v+1,67,36,cherry);r(u-34,v+29,69,3,gold);
   for(let j=-1;j<=1;j++){
    const a=u+j*21;box(a-8,v+5,17,18,green);r(a-7,v+6,14,14,j===-1?gold:aqua);
    r(a-6,v+7,12,7,j===-1?lemon:sky);line(a-6,v+17,a+3,v+8,white,2)
   }
   box(u-38,v-5,77,6,indigo);r(u-36,v-6,73,4,snow);
   for(let j of [-27,27])lamp(u+j,v+35)
  }
  wall(37,57,9,6);for(let d of [-1,1])wall(41+3*d,53,1,4)
 }
 // Named detours. Their silhouettes survive after the caches are collected.
 {
  // Den tucked under the roots of a fallen tree. A trail of pawprints
  // marks the turn from the main path.
  const x=px(7)+21,y=py(53)-23;
  oval(x,y,27,6,'#26337160');
  for(let i=0;i<6;i++){
   const a=x-17+6*i,b=y-6-8*sin(.6*i);
   line(a,b+4,a-11,b-17,ink,5);line(a,b+4,a-11,b-17,copper,3)
  }
  oval(x,y-8,24,13,indigo);oval(x,y-10,22,12,sky);oval(x-3,y-15,18,8,white);
  oval(x,y-5,13,10,spruce);oval(x,y-4,10,9,ink);r(x-5,y-6,3,2,gold);r(x+3,y-6,3,2,gold);
  for(let i=1;i<7;i++){
   const a=x-6-i*7,b=y+2+i*2+(i%2)*4;
   oval(a,b,2,1,blue);r(a-2,b-2,1,1,blue);r(a+1,b-2,1,1,blue)
  }
  wall(7,51,3,1)
 }
 {
  const x=px(20)+25,y=py(42)-9;
  for(let i=0;i<5;i++){
   const a=17-i*2,v=y-7*i,b=x+round(3*sin(5*i));
   oval(b,v,a,5,ink);oval(b,v-1,a-1,4,i%2?slate:blue);
   oval(b-3,v-3,a-5,2,sky);r(b-3,v-1,5,2,mint)
  }
  box(x-3,y-39,7,7,green);r(x-2,y-38,4,5,mint);wall(21,41,2,2)
 }
 // Fir Bend's snow pennants.
 {
  const x=px(6),y=py(33)-5;
  for(let d of [-1,1]){beam(x+31*d-2,y-32,5,32);lamp(x+31*d,y-33)}
  for(let i=-31;i<=31;i++){
   const v=y-29-round(i*i*.012);
   r(x+i,v,1,2,ink);
   if(i%9===0)for(let q=0;q<5;q++)r(x+i-q,v+2+2*(4-q),q*2+1,2,i%2?cherry:gold)
  }
  wall(4,33,1,1);wall(8,33,1,1)
 }
 {
  for(const [a,b,d] of [[13,12,-1],[76,31,1]]){
   const x=px(a)+22*d,y=py(b)-6;
   beam(x-2,y-60,5,60);
   for(let i=0;i<4;i++)box(x-15+i*3,y-36-i*6,31-i*6,3,slate);
   for(let i=0;i<22;i++){
    const z=y-30+round(3*sin(.23*i));
    r(x+i*d,z,1,13,red);r(x+i*d,z,1,8,cherry);r(x+i*d,z,1,2,gold)
   }
   lamp(x,y-62);wall(a+d,b,1,1)
  }
 }
 {
  const x=px(31)-35,y=py(12)+22;
  for(const [i,k] of [indigo,white,blue,indigo,green,aqua].entries())oval(x,y-i,24-i*2,14-i,k);
  for(let i=0;i<7;i++)r(x-10+n(17),y-11+n(12),3+n(7),1,white);
  wall(28,13,2,2);
  for(let i=0;i<3;i++)shard(px(50)+12+i*18,py(10)-12-i*7,13+n(10));
  wall(51,9,3,1)
 }
 {
  const x=px(55),y=py(42)-6;
  for(const d of [-1,1]){
   for(let i=0;i<10;i++){
    const a=x+round(d*31*cos(i*.17)),v=y-round(45*sin(i*.17));
    box(a-7,v-9,15,12,slate);r(a-6,v-9,9,10,blue);r(a-6,v-9,11,4,sky);r(a-5,v-10,11,2,snow)
   }
   frost.vapour.push([x+32*d,y+1]);lamp(x+26*d,y-27);
   wall(55+d*2,42,1,1)
  }
  box(x-6,y-59,13,15,green);r(x-1,y-57,3,10,mint)
 }
 {
  const x=px(74),y=py(55);
  for(let j=-2;j<=8;j++){
   const a=x+j*7;box(a,y-23,6,50,copper);r(a,y-23,2,50,peach);r(a+2,y+n(14),1,7,dusk);
   for(let d of [-1,1])r(a,y+22*d,6,3,snow)
  }
  for(let d of [-1,1]){beam(x+47,y+d*22-20,7,24);lamp(x+50,y+d*22-21)}
  beam(x+34,y-60,6,42);box(x+25,y-63,23,23,indigo);
  oval(x+37,y-52,8,8,lemon);oval(x+40,y-55,7,7,indigo);
  wall(76,54,2,1);wall(77,56,1,1);
  for(let i=74;i<=76;i++)blocked.delete(key(i,55))
 }
 // Lanterns pick out the next junction from the edge of a phone screen.
 for(const [a,b] of [[18,27],[9,31],[23,25],[26,33],[23,46],[28,52],[35,37],[39,32],[44,22],[45,37],[49,48],[60,24],[72,25],[59,38],[62,48],[68,51],[50,56],[33,50],[52,20]]){
  const x=px(a),y=py(b);
  if(blocked.has(key(a,b)))continue;
  oval(x,y,8,3,'#292e5b55');beam(x-2,y-19,5,21);box(x-5,y-3,11,4,slate);lamp(x,y-21);
  wall(a,b,1,1)
 }
 // Each trail junction is set with a brass bearing rose.
 for(const [a,b] of [[41,50],[41,35],[41,19],[25,29],[57,26],[69,23],[29,48],[59,47]]){
  const x=px(a),y=py(b);
  oval(x,y,12,8,indigo);oval(x,y-1,11,7,peach);oval(x,y-1,10,6,slate);
  for(let i=-5;i<=5;i++){const z=round(7/(abs(i)+1));r(x-z,y+i-1,z*2+1,1,i>0?peach:lemon)}
  r(x-1,y-2,3,3,red)
 }
 // Tiny warm berries and holly leaves break up the snow on the banks.
 for(let j=0;j<190;j++){
  const a=n(W-2)+1,b=n(H-2)+1,x=px(a),y=py(b),k=index(x,y);
  if(bank[k]<11||trail[k]>-13||blocked.has(key(a,b))||blocked.has(key(a,b+1)))continue;
  oval(x,y,8,2,'#33437766');
  for(let d of [-1,1]){line(x,y,x+d*5,y-4,spruce,2);r(x+d*6-2,y-6,5,3,green)}
  for(let i=0;i<3;i++){
   const u=x-4+i*3,v=y-4-n(5);
   r(u,v,3,4,red);r(u,v,3,2,cherry);r(u,v,2,1,lemon)
  }
 }
 // Close pockets between relief contours and the silhouettes of the buildings.
 const queue=[[41,53]],seen=new Set(['41,53']);
 for(const [a,b] of queue)for(const [x,y] of [[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){
  if(x<0||x>=W||y<0||y>=H)continue;
  const p=key(x,y);
  if(!blocked.has(p)&&!seen.has(p)){seen.add(p);queue.push([x,y])}
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!seen.has(key(x,y)))wall(x,y,1,1);

 for(let [x,y] of frost.lamps)glow(x,y,24,'#ff9e446d');
 return {W,H,cv,blocked,surf,decor:[],frost,bank,trail,stride,pines}
}
function drawIcefall(c,t){
 const {vapour,lamps,falls,stars}=world.frost,r=pencil(c),{sin,cos,round}=Math;
 const l=cameraX-90,b=cameraY+surface.height+90,u=cameraY-90,h=cameraX+surface.width+90;
 const visible=(x,y)=>x>l&&x<h&&y>u&&y<b;
 if(reduced)t=1600;
 for(const [x,y] of stars)if(visible(x,y)&&sin(t/670+x)>.5){
  r(x-2,y,5,1,'#c7f9fc');r(x,y-2,1,5,'#ffffff')
 }
 for(const [x,y,k] of world.surf)if(visible(x,y)&&cos(t/800+k)>.12)r(x+2*sin(t/800+k),y,4+round(3*cos(t/800+k)),1,'#92eaff88');
 for(const [x,y] of lamps)if(visible(x,y)&&sin(t/880+x)>.12){
  r(x-8,y-4,17,8,'#ffb62233');r(x-5,y-6,11,12,'#fff69955');r(x-2,y-4,5,6,'#fffebe')
 }
 for(const [x,y] of vapour)if(visible(x,y)){
  for(let i=0;i<6;i++){
   const f=(t/3200+i/6+x*.103)%1,a=x-f*18+sin(f*15+x)*5,v=y-71*f,w=round(2+7*f);
   const k=f<.5?'#d1ffffa4':'#ffffff50';
   r(a-w,v,2*w,w,k);r(a-w*.5,v-w,w,2*w,k)
  }
 }
 for(const [x,y,len,a] of falls)if(visible(x,y+len*.5)){
  for(let j=0;j<14;j++){
   const f=(t/1600+j*.618+x*.09)%1,b=x+(j*13)%(2*a)-a,v=y+f*len;
   r(b,v,1,5,'#ffffffd0');r(b-1,v+1,3,1,'#d7faff');
   if(j%2)r(b+f*9,y+len-7-13*sin(f*3.14),2,2,'#e5ffff')
  }
 }
 const x=px(69),y=py(20)-154;
 if(visible(x,y)){
  const a=x+round(sin(t/860)*19);
  r(a-5,y-18,11,34,'#ffffca99');r(a-2,y-13,5,22,'#fffefa')
 }
 for(let i=0;i<47;i++){
  const w=surface.width+16,z=surface.height+16,s=i%3?1:2;
  const a=(i*231.41+t*.015+sin(i+t/1400)*7+8)%w,v=(i*118.7+t*(.02+.004*(i%4)))%z;
  r(cameraX+a-8,cameraY+v-8,s,s,s===1?'#ffffffa8':'#ffffffdf')
 }
}
