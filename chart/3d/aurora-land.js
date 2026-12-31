'use strict';
// Aurora Spine. Northern and southern loops connect only to their own
// ridge. The sole crossing between ridges is the lantern bridge.
function buildAuroraSpine(){
 const W=120,H=94,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const blocked=new Set(),post={x:10,y:26},spine={steam:[],lights:[],auroras:[],falls:[],beacons:[],stars:[]};
 const ink='#151636',blue='#34447c',steel='#6b8bb6',white='#f3ffff',snow='#bcedff',teal='#11608b',sea='#1a9eb8',aqua='#60fcf5',copper='#ef713d',brick='#783344',rose='#eb4550',gold='#ffb849',sun='#fff698';
 const {floor,round,min,max,sin,cos,abs,sqrt}=Math;
 const bridges=[18,40,62,84,106],pines=[];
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
 path(77,30,[[4,51],[19,51],[35,43],[42,43],[58,51],[64,51],[80,43],[86,43],[102,51],[115,51]]);
 // The western gondola, old noticeboard and the pine ridge.
 path(54,12,[[6,51],[6,40],[12,36],[12,31],[10,26],[6,23],[6,17],[10,14],[13,14]]);
 path(46,11,[[13,14],[14,21],[10,26],[5,31],[6,40]]);
 path(55,12,[[11,51],[13,58],[10,63],[5,65],[6,71],[7,77],[12,79],[13,72],[10,63]]);
 path(47,10,[[5,65],[6,57],[8,51]]);
 // Rescue Station and the ravine. Approach the building from below.
 path(58,13,[[23,49],[22,42],[25,36],[31,33],[28,27],[28,24]]);
 path(51,11,[[25,36],[22,30],[22,19],[27,14],[33,13],[36,17],[35,28],[31,33],[35,37],[35,43]]);
 path(67,11,[[28,24],[28,20]]);
 path(57,14,[[24,49],[23,55],[26,59],[31,60],[35,55],[34,48],[30,46]]);
 path(55,11,[[31,60],[35,63],[33,68],[33,75],[29,80],[22,76],[24,70],[23,65],[26,59]]);
 path(43,10,[[24,70],[27,67],[33,68]]);
 // Blue ice and the two stargazing trails.
 path(56,13,[[45,45],[45,38],[50,30],[45,25],[48,18],[45,13],[50,10],[55,14],[58,20],[56,27],[50,30],[53,34],[57,39],[56,50]]);
 path(47,12,[[48,18],[52,21],[55,14]]);
 path(59,14,[[45,45],[49,49],[46,54],[47,62],[53,64],[58,60],[57,51]]);
 path(52,10,[[47,62],[45,69],[45,74],[50,80],[56,77],[58,69],[53,64]]);
 path(48,11,[[45,74],[52,72],[53,64]]);
 // The wreck, impact furrow and mineral spring.
 path(54,14,[[67,49],[66,40],[69,33],[72,29],[77,32],[78,38],[74,46]]);
 path(52,10,[[69,33],[65,29],[65,21],[66,13],[73,10],[79,14],[81,22],[80,28],[77,32]]);
 path(70,8,[[69,25],[76,25]]);
 path(61,12,[[68,49],[66,56],[68,66],[74,69],[80,62],[78,53],[80,43]]);
 path(56,12,[[68,66],[66,74],[70,80],[75,82],[80,76],[80,68],[74,69]]);
 path(58,18,[[74,69],[74,65]]);
 // Listening arrays. One flight of steps leads down into the bunker.
 path(54,11,[[89,45],[90,37],[87,31],[90,25],[88,17],[94,11],[98,16],[103,20],[99,26],[101,34],[96,40],[100,50]]);
 path(46,10,[[90,37],[94,32],[90,25],[99,26],[94,32],[101,34]]);
 path(51,10,[[89,45],[89,51],[94,56],[100,50]]);
 path(39,10,[[94,56],[90,59],[90,62]]);
 path(36,10,[[90,62],[90,67],[97,67],[100,73],[90,73]]);
 path(42,11,[[90,59],[87,60],[86,65],[86,74],[87,80],[93,83],[97,79]]);
 // The final lift and its windbreak.
 path(55,12,[[110,51],[110,44],[115,39],[113,33],[110,29],[112,24],[115,31],[115,39]]);
 path(48,10,[[110,51],[109,58],[113,63],[116,58],[115,51]]);
 const rgb=s=>0xff000000|(parseInt(s.slice(5),16)<<16)|(parseInt(s.slice(3,5),16)<<8)|parseInt(s.slice(1,3),16);
 const frame=c.createImageData(w,h),pixels=new Uint32Array(frame.data.buffer);
 // Beneath the snow line, the lights are reflected by the glacier. Sweep
 // pixels in the plate rather than compositing full-size aurora layers.
 const rand=prng(691147),pick=n=>floor(rand()*n);
 function stripe(x,y,n,color){
  if(y>=0&&y<h&&n>0&&x+n>0&&x<w)pixels.fill(color,y*w+max(x,0),y*w+min(x+n,w))
 }
 function fog(x,y,a,b,color){
  for(let j=-b;j<=b;j+=2){
   const dx=round(a*sqrt(1-(j/(b+.25))**2));
   stripe(x-dx,y+j,2*dx,color);stripe(x-dx,y+j+1,2*dx,color)
  }
 }
 const haze=['#1b2352','#292e69','#354484','#445796','#556db1','#738dda','#a0bbfa','#a9e4fc'].map(rgb);
 const bands=['#111337','#181b4c','#28205d','#32347b','#343b84','#344486','#3c5396','#465ea6','#6169ad','#8c83cf'].map(rgb);
 for(let k=0;k<6;k++){
  const offset=260*k;
  for(let y=0;y<260;y++)stripe(0,y+offset,w,bands[min(9,y>>4)]);
  for(let j=0;j<310;j++){
   const x=pick(w),y=pick(130)+offset;
   stripe(x,y,1+pick(2),haze[5+pick(3)]);
   if(!pick(7))spine.stars.push([x,y,pick(16)])
  }
  // Curtains of charged particles fold around themselves.
  for(let group=0;group<2;group++){
   const gradient=(group?['#29347d','#264892','#215a90','#1e7a9d','#159ca7','#2dc6bd','#41e1c0','#98ffdc']:
    ['#333074','#493787','#6143a5','#834fc0','#935bda','#aa70f2','#d98eff','#f6caff']).map(rgb);
   for(let x=0;x<w;x+=3){
    const phase=x*.009+k*2+group*2.7;
    const y=offset+77+round(25*sin(phase)+16*sin(x*.021+k)+7*cos(x*.052+group));
    const len=round(26+pick(18)+13*cos(phase*3)+9*cos(phase*9));
    const drift=round(10*sin(phase));
    for(let z=0;z<len;z++)stripe(x+round(drift*z/len),y-len+z,3,gradient[min(7,floor(z*8/len))]);
    if(!(x%12))spine.auroras.push([x,y,pick(11)])
   }
  }
  for(let i=0;i<25;i++){
   const x=i*89+pick(66)-60,y=offset+87+pick(60),size=90+pick(47);
   for(let j=0;j<size;j+=2){
    const l=round(.8*j+4*sin(.21*j)+pick(4)),u=round(.92*j+2*sin(.44*j)+pick(5)),ridge=round(j*.22+sin(.25*j)*3);
    for(let n=0;n<2;n++){
     stripe(x-l,y+j+n,l+u,haze[j<17?6:j<32?4:1]);
     stripe(x-l,y+j+n,l+ridge,haze[j<28?7:j<39?6:3]);
     stripe(x-l,y+j+n,round(l*.2),haze[j<33?7:4]);
     if(j>27)stripe(x+ridge+3,y+j+n,round(j*.18),haze[2])
    }
   }
  }
  for(let m=0;m<88;m++){
   const x=m*23+pick(51)-42,y=offset+206+pick(32),a=28+pick(47),b=16+pick(24);
   fog(x,y,a,b,haze[1]);fog(x,y-6,a,b-3,haze[3]);fog(x-5,y-14,a-11,b-8,haze[4])
  }
 }
 const palettes=[
  ['#5176ba','#84a9de','#b4daef','#dbf6fa','#fbffff'],
  ['#5f61a2','#8b99d9','#a9c8f3','#dae3fa','#fff8ff'],
  ['#3c7ba6','#5db7d2','#88d7e9','#abeef5','#ebffff'],
  ['#5769a0','#8c9cd5','#bdbede','#e3eaf6','#fffcf4'],
  ['#343c82','#6168b8','#9496e6','#b4b9f3','#f2eeff'],
  ['#336583','#61b8ba','#92d8da','#bfefe9','#f8ffff']
 ];
 const cliffs=['#131438','#201e4b','#2a285d','#353972','#49568b','#596daf','#639dd5','#7fc4ea','#98eeff','#c9f8ff'];
 const trail=['#2d3158','#455582','#57689c','#758bbe','#8baee0'];
 const snowbank=palettes.map(a=>a.map(rgb)),stone=cliffs.map(rgb),pathway=trail.map(rgb);
 const zone=x=>x<296?0:x<648?1:x<1000?2:x<1352?3:x<1704?4:5;
 const waves=Array.from({length:h/2},(_,i)=>[sin(i*.04)*5,cos(i*.11)*4,sin(i*.11)*4,cos(i*.28),sin(i*.28),cos(i*.06)*4]);
 for(let x=0;x<w;x+=2){
  const a=sin(x*.053),b=cos(x*.053),u=sin(x*.16),v=cos(x*.16),f=sin(x*.086)*3+sin(x*.24)*1.7;
  const face=floor(1.66+1.4*cos((x>>3)*121)),d=round(57+sin(x*.042)*10+sin((x>>4)*921)*8);
  const ice=round(10+12*(1+sin((x>>2)*441))+6*sin(x*.071));
  const palette=snowbank[zone(x)],gap=min(...bridges.map(n=>abs(x-px(n))));
  let lip=-120;
  for(let y=0;y<h;y+=2){
   const k=cell(x,y),j=y*w+x,q=waves[y>>1];
   const z=bank[k]=min(bank[k]+f+q[0]+a*q[1]+b*q[2]+pick(3),gap-25+q[5]+pick(4));
   let color;
   if(z>=0){
    lip=y;
    const t=tread[k]+u*q[3]*2+v*q[4]*2+pick(2),n=a*q[3]+b*q[4]+u*q[4]+v*q[3]+rand();
    if(z<3)color=stone[0];
    else if(z<7)color=palette[4];
    else if(z<10)color=palette[1];
    else if(t>-1)color=pathway[t<2?0:t<4?1:n<-.3?2:n<1.4?3:4];
    else color=palette[z<15||t>-5?1:n<0?2:n<1.8?3:4]
   }else if(y-lip<d){
    const t=y-lip;
    color=stone[t>d-5?0:t>d-12?1:t<6?0:t<ice?((x&2)?6:8):t<ice+4?1:t>38&&t<42?2:face+1+Number(!(x&6))+Number(t<37)]
   }
   if(color!==undefined)pixels[j]=pixels[j+1]=pixels[j+w]=pixels[j+w+1]=color
  }
 }
 c.putImageData(frame,0,0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const d=abs(y-roadY(5,x));
  if(bridges.includes(x)?d>1:bank[cell(px(x),py(y))]<10&&!(x>=4&&x<=115&&d<=1))wall(x,y,1,1)
 }
 // Snow drifts, polished facets and boot scuffs.
 for(let n=0;n<17600;n++){
  const x=pick(w),y=pick(h),k=cell(x,y),d=bank[k],f=tread[k];
  if(d<12)continue;
  const a=f<0?palettes[zone(x)]:trail,m=pick(7)+2;
  r(x-m,y,m*2,1,a[1]);r(x-m+1,y-1,m+3,1,a[4]);
  if(f<0&&!pick(13)){
   r(x-5,y-4,11,3,a[2]);r(x-3,y-6,7,3,a[3]);r(x-2,y-6,4,1,a[4])
  }
 }
 function lamp(x,y){
  box(x-4,y-5,9,12,rose);r(x-3,y-4,7,8,gold);r(x-2,y-4,4,7,sun);
  box(x-5,y-8,11,3,blue);r(x-2,y-11,5,3,white);
  spine.lights.push([x,y])
 }
 function rail(x,y,a,b){
  box(x,y,a,b,brick);
  if(a>b){r(x,y,a,2,copper);r(x,y+2,a,1,gold)}
  else {r(x,y,2,b,copper);r(x+2,y,1,b,gold)}
 }
 function pine(x,y,s){
  pines.push([(x-8)/16,(y-12)/16,s/16,false]);
  const p=zone(x),fir=p===4?['#23204b','#45336f','#694b94']:p===1?['#273155','#35506e','#447996']:['#102645','#134664','#11797b'];
  const drifts=palettes[p];
  oval(x,y,s-2,5,'#17133565');box(x-4,y-14,8,13,brick);r(x-2,y-13,2,13,copper);
  for(let j=0;j<4;j++){
   const u=round(s*(1-j*.16)),v=y-8-j*round(s*.76);
   for(let a=0;a<u*1.5;a+=2){
    const n=max(1,round(u-a*.67+sin(a*.54))+pick(3));
    r(x-n-2,v-a-2,2*n+5,3,ink);
    r(x-n,v-a-2,2*n+1,2,fir[a>4?1:0]);r(x-n,v-a-2,n,2,fir[a>4?2:1]);
    if(a>u*.46){
     r(x-n,v-a-2,2*n+1,3,drifts[1]);r(x-n,v-a-2,n+pick(n),3,drifts[3]);r(x-n,v-a-2,1+pick(n),2,white)
    }else if(a>2)r(x+pick(n*2)-n,v-a-2,4,3,drifts[2])
   }
  }
  r(x-1,y-8-round(s*3),3,3,white)
 }
 function ice(x,y,s){
  pines.push([(x-8)/16,(y-12)/16,s/16,true]);
  const tint=zone(x)===4?['#303366','#7249c3','#cb93ff','#ffd8ff']:['#16558b','#24a5dc','#6aeffc','#ecffff'];
  oval(x,y,s-1,4,'#21387977');
  for(const [i,l] of [[0,2.7],[-1,1.45],[1,1.84]]){
   const h=round(l*s);
   for(let j=0;j<h;j++){
    const width=min(round(s*.38),round((h-j)*.45)),u=x+i*round(s*.48+j*.22);
    r(u-width-1,y-j-1,2*width+3,2,ink);r(u-width,y-j,2*width+1,1,tint[j>h-11?2:0]);
    r(u-width,y-j,width+1,1,tint[j>h-11?3:1]);r(u-width+1,y-j,2,1,tint[2])
   }
  }
  r(x-7,y-1,15,3,snow);r(x-6,y-2,10,2,white)
 }
 for(let y=60;y<h-10;y+=21)for(let x=12;x<w-25;x+=24){
  const u=x+pick(13),v=y+pick(10),k=cell(u,v);
  if(bank[k]<9||tread[k]>-20||tread[k-15*stride]>-19||tread[k-24*stride]>-14||!pick(6)||abs(v-py(roadY(5,u/16)))<51)continue;
  if(zone(u)===4||!pick(zone(u)===2?2:5))ice(u,v,12+pick(8));else pine(u,v,13+pick(10));
  wall(floor(u/16),floor(v/16),1,1)
 }
 // Rope bridges and warm trail lamps.
 for(const a of bridges){
  const x=px(a),y=py(roadY(5,a));
  for(let j=-53;j<=53;j+=7){
   const u=x+j,v=y+round(3*cos(j*.032));
   box(u,v-29,6,60,brick);r(u,v-28,6,54,pick(2)?copper:'#d96639');r(u,v-28,2,54,'#f8954e');
   for(const d of [-1,1]){r(u,v+d*23,2,2,ink);r(u,v+d*27,5,2,snow)}
  }
  for(const d of [-1,1])for(const s of [-1,1]){
   const u=x+d*51,v=y+s*27;
   rail(u-3,v-24,7,33);lamp(u,v-26);
   for(let j=0;j<51;j++){
    const t=v-17+round(9*sin(j/32));
    r(u-j*d,t,1,4,ink);r(u-j*d,t,1,2,gold);
    if(!(j%10))r(u-j*d,t,2,19-round(9*sin(j/32)),ink)
   }
  }
 }
 for(let a=8;a<115;a+=9){
  if(bridges.some(b=>abs(b-a)<4))continue;
  const x=px(a),y=py(roadY(5,a))-38;
  if(tread[cell(x,y)]>-6)continue;
  rail(x-2,y-19,5,21);lamp(x,y-20);wall(a,roadY(5,a)-2,1,1)
 }
 // Cut the stairwell through the ridge. Keep dead rock around the
 // entrance so the communications room has no approach from the sides.
 wall(85,61,20,16);
 const floorTile=(x,y)=>blocked.delete(x+','+y);
 for(let j=61;j<=67;j++)floorTile(90,j);
 for(let j=66;j<=74;j++)for(let i=88;i<=101;i++)floorTile(i,j);
 for(let j=60;j<=78;j++)floorTile(86,j);
 for(let i=86;i<=90;i++)floorTile(i,60);
 for(let j=77;j<=81;j++)for(let i=87;i<=90;i++)floorTile(i,j);
 // Trail boards carry a lip of snow.
 function board(a,b,d){
  const x=px(a),y=py(b);
  for(const s of [-1,1])rail(x+13*s-2,y-23,5,24);
  box(x-18,y-32,37,22,brick);
  box(x-21,y-36,43,5,blue);r(x-21,y-36,42,3,snow);r(x-19,y-37,33,2,white);
  if(d){
   r(x-9,y-22,19,3,sun);
   for(let j=0;j<6;j++)r(x+d*(10-j)-1,y-21-j,3,2*j+2,sun)
  }else{
   r(x-12,y-29,24,16,'#ffe7b1');r(x-9,y-26,11,2,copper);r(x-9,y-22,16,2,brick);
   r(x+5,y-18,4,4,rose);lamp(x+24,y-28)
  }
 }
 board(post.x,post.y,0);board(3,51,-1);board(116,51,1);
 function mast(x,y,h){
  const n=round(h/13);
  for(let i=0;i<n;i++){
   const v=y-i*13,u=12-round(7*i/n);
   for(const d of [-1,1]){
    line(x-u*d,v,x+u*d,v-13,ink,3);line(x-u*d,v,x+u*d,v-13,steel,1);
    rail(x-u*d-2,v-14,5,14)
   }
   box(x-u-4,v-2,2*u+8,4,blue);r(x-u-4,v-2,2*u+8,1,snow)
  }
  const top=y-13*n;
  rail(x-2,top-30,5,35);
  for(let j=0;j<3;j++)box(x-16+j*3,top-6-j*7,33-j*6,3,steel);
  lamp(x,top-29);spine.beacons.push([x,top-29])
 }
 // Boarded lodge with a white rescue insignia and an unmanned radio mast.
 function lodge(a,b,station=false){
  const x=px(a),y=py(b),u=station?57:35;
  if(station)mast(x-45,y-14,111);
  oval(x,y,u+6,8,'#24346466');
  box(x-u,y-46,u*2,46,brick);
  for(let i=0;i<7;i++)r(x-u,y-44+i*6,u*2,5,i<2?'#512b4e':'#b05640');
  for(const side of [-1,1]){
   const q=x+round(side*u*.66);
   rail(x+side*(u-3)-2,y-46,5,45);
   box(q-10,y-32,21,20,blue);
   r(q-8,y-30,17,16,station?steel:gold);r(q-8,y-30,8,13,station?snow:sun);
   r(q-1,y-31,2,18,brick);r(q-8,y-23,17,2,brick);
   if(station){line(q-12,y-30,q+10,y-17,ink,5);line(q-11,y-29,q+10,y-16,copper,3)}
   box(q-13,y-12,27,4,snow)
  }
  box(x-11,y-30,23,30,ink);box(x-8,y-28,17,27,teal);r(x-6,y-26,13,9,sea);
  r(x+4,y-11,3,3,gold);
  box(x+16,y-92,13,35,brick);box(x+13,y-96,19,7,blue);r(x+13,y-96,19,3,white);
  for(let j=0;j<6;j++){
   const w=u+6-j*4,v=y-49-j*7;
   box(x-w,v,2*w+1,8,station?brick:teal);
   r(x-w,v,2*w+1,5,station?rose:sea);
   for(let i=-w;i<w-7;i+=8)r(x+i,v+1,6,2,station?'#ff9571':aqua);
   if(j>2||j===0)r(x-w,v-2,2*w+1,4,snow)
  }
  box(x-u+11,y-89,2*u-21,7,steel);r(x-u+11,y-89,2*u-21,4,white);
  if(station){
   box(x-17,y-79,35,36,ink);box(x-14,y-76,29,30,rose);
   r(x-10,y-65,21,7,white);r(x-3,y-72,7,21,white);
   lamp(x-17,y-31);lamp(x+17,y-31);
   wall(a-3,b-3,7,4)
  }else{
   lamp(x,y-48);
   spine.steam.push([x+22,y-96]);wall(a-2,b-2,5,3)
  }
 }
 lodge(28,22,true);lodge(9,47);lodge(28,77);lodge(51,60);lodge(114,47);
 mast(px(34),py(11),68);wall(33,10,3,2);
 mast(px(98),py(14),81);wall(97,13,3,2);
 // The research ship has pitched onto its nose. The gas envelope is
 // split open, leaving the forward spars bent and the gondola half buried.
 {
  const x=px(72),y=py(27);
  oval(x,y-5,112,14,'#283e6b77');
  for(const d of [-1,1]){
   line(x+52*d,y-22,x+78*d,y-70,ink,5);line(x+52*d,y-22,x+78*d,y-70,copper,2)
  }
  // Cadmium tail fins and a trailing broken propeller.
  for(let i=0;i<36;i++){
   const u=x-99+round(i*.35),v=y-132+i;
   r(u-2,v-1,8+i,2,ink);r(u,v,5+i,1,i>8&&i<14?snow:i>29?brick:rose)
  }
  for(let j=0;j<4;j++){
   const a=j*Math.PI/2+.65;
   for(let k=0;k<28;k++){
    const u=x-113+round(cos(a)*k),v=y-80+round(sin(a)*k);
    r(u-4,v-4,8,8,ink);r(u-3,v-3,6,6,k>20?gold:blue)
   }
  }
  box(x-120,y-85,32,13,blue);r(x-119,y-84,25,3,steel);
  const shell=[white,snow,'#84b5db','#45619b',blue];
  function contour(i){return y-74+round(i*.19)}
  function radius(i){return round(44*sqrt(1-i*i/10816))}
  for(let i=-104;i<=104;i++){
   const u=x+i,v=contour(i),h=radius(i);
   const split=i>27&&i<58&&i>32+7*sin(i*.9)&&i<53+6*cos(i*1.2);
   const strut=abs(i)%25;
   r(u,v-h-3,1,2*h+7,ink);
   if(!split){
    for(const [n,z] of [0,.12,.37,.59,.72,.84].entries()){
     const j=round(h*2*z);
     r(u,v-h+j,1,2*h-j,n===3?(abs(i)>78?gold:rose):shell[n>3?n-1:n])
    }
    if(strut<3&&abs(i)>4){
     r(u,v-h-2,1,2*h+4,ink);r(u,v-h-1,1,h+14,strut===1?gold:copper)
    }
   }else{
    r(u,v-26,1,4,steel);r(u,v+9,1,6,brick);r(u,v+10,1,2,copper);
    r(u,v-h-2,1,3+pick(14),white);
    r(u,v+h-6-pick(12),1,14,blue)
   }
  }
  for(const i of [-75,-50,-25,0,25,50,75]){
   const u=x+i,v=contour(i);
   box(u-3,v-2,7,7,blue);r(u-1,v,3,3,white)
  }
  // Tiny star stamped on the anchor, matching the note recovered earlier.
  oval(x-10,y-74,20,20,ink);oval(x-10,y-74,18,18,blue);
  for(let j=0;j<5;j++){
   const a=Math.PI*2*j/5-1.57;
   for(let k=0;k<15;k++){
    const n=round(7-k*.45);r(x-10+cos(a)*k-n,y-74+sin(a)*k-n,n*2+1,n*2+1,gold)
   }
  }
  for(let j=0;j<103;j++){
   const u=x-57+j,v=y-34+round(j*.09);
   r(u,v,1,24,ink);r(u,v+2,1,19,blue);r(u,v+3,1,4,steel);
   r(u,v+18,1,3,copper);
   if(j>5&&j<98&&j%15<11){r(u,v+6,1,10,ink);r(u,v+7,1,7,j%30<14?teal:gold)}
  }
  box(x-22,y-27,24,21,ink);r(x-18,y-25,16,17,brick);
  for(let j=0;j<54;j++)r(x-90+pick(195),y-13+pick(19),pick(9)+2,3,pick(3)?snow:steel);
  for(let j=0;j<10;j++){
   const u=x-106+pick(214),v=y-7+pick(9);
   oval(u,v,14,6,'#839ed3');oval(u,v-3,14,5,snow);oval(u,v-5,10,3,white)
  }
  lamp(x+58,y-22);spine.steam.push([x+41,y-85]);
  wall(67,22,11,6)
 }
 // The gouge left by the ship’s anchor.
 {
  const x=px(78),y=py(36);
  for(let j=0;j<31;j++){
   r(x+j/2-6,y+j,13,2,steel);r(x+j/2-5,y+j,5,2,blue);r(x+j/2+4,y+j,5,2,snow)
  }
  for(let j=0;j<12;j++)box(x-j*3-4,y-j*5-33,9,7,steel);
  rail(x-3,y-39,7,40);rail(x-13,y-29,27,5);
  for(let j=-18;j<=18;j++)r(x+j,y-j*j*.04,2,6,ink);
  for(const d of [-1,1])line(x+18*d,y-13,x+14*d,y-21,ink,6)
 }
 // Icewell skirts the bunker on a narrow wooden catwalk.
 for(let y=py(60)-8;y<py(78)+8;y+=6){
  const x=px(86);box(x-10,y,21,5,brick);r(x-9,y,19,2,copper);
  for(const d of [-1,1])r(x+11*d-2,y,4,6,blue)
 }
 rail(px(86)-11,py(60)-8,73,4);
 for(let j=0;j<8;j++)box(px(86)+j*7,py(60)-3,6,14,copper);
 // Cutaway communications bunker. The stair flight is the sole opening.
 {
  const x=px(88)-8,y=py(66)-12,w=224,h=144;
  box(x-9,y-49,w+18,h+58,blue);box(x-4,y-45,w+8,h+49,ink);
  for(let i=0;i<14;i++)for(let j=0;j<9;j++){
   const p=x+i*16,q=y+j*16;
   r(p,q,15,15,(i+j)%3?'#464d77':'#555987');
   r(p,q,15,1,steel);r(p+2,q+3,2,2,blue);r(p+11,q+12,2,2,blue)
  }
  for(let j=0;j<3;j++)for(let i=0;i<7;i++)box(x+32*i,y-44+14*j,30,12,j===0?steel:blue);
  for(let j=0;j<16;j++){
   const p=x+28,q=y-92+j*6;
   box(p,q,24,6,blue);r(p,q,24,2,steel);
   for(const d of [-1,1])r(p+10+d*14,q,4,5,j%2?gold:ink)
  }
  box(x+17,y-88,47,7,blue);r(x+19,y-88,43,3,snow);
  for(let i=0;i<3;i++){
   const p=x+71+i*48;
   box(p,y-40,41,37,teal);box(p+2,y-38,37,23,ink);r(p+6,y-34,29,15,'#12557b');
   for(let j=0;j<27;j++)r(p+7+j,y-27+4*sin(j/3+i*3),1,2,aqua);
   for(let j=0;j<8;j++)r(p+3+4*j,y-12,3,3,j%3?steel:gold);
   box(p+9,y-7,23,3,steel)
  }
  // Reel shelves and numbered drawer tabs along the southern wall.
  for(let i=0;i<6;i++){
   const p=x+8+i*35;
   box(p,y+h,33,26,blue);
   for(let j=0;j<5;j++)for(let n=0;n<2;n++){
    const a=p+2+j*6,b=y+h+2+n*12;
    r(a,b,5,10,[teal,rose,steel,brick][pick(4)]);r(a,b+2,5,2,snow)
   }
   r(p,y+h,33,2,steel)
  }
  for(const p of [x-5,x+w+4]){
   for(let j=1;j<6;j++)r(p-4,y+j*23,8,10,copper);
   lamp(p,y+17);lamp(p,y+h-19)
  }
  lamp(x+24,y-64);lamp(x+56,y-64)
 }
 // Lift pylons and cars at the old landing, south rim and last gondola.
 function gondola(a,b,d){
  const x=px(a),y=py(b);
  for(let i=0;i<5;i++){
   const v=y-i*12;
   line(x-9,v,x+9,v-12,ink,3);line(x+9,v,x-9,v-12,ink,3);
   for(const q of [-1,1])rail(x+q*9-2,v-14,5,15)
  }
  rail(x-15,y-61,31,6);
  for(let j=0;j<92;j++){
   const q=y-60+round(10*sin(j/32));
   r(x+j*d,q,1,2,ink);r(x+j*d,q+6,1,2,ink)
  }
  const u=x+d*60;
  box(u-7,y-52,15,9,blue);rail(u-2,y-52,5,16);
  box(u-22,y-40,45,34,rose);box(u-24,y-45,49,6,blue);
  r(u-21,y-46,41,3,snow);
  for(let i=-1;i<=1;i++){
   box(u+i*13-5,y-36,11,14,teal);
   r(u+i*13-4,y-35,8,10,aqua);r(u+i*13-3,y-33,3,7,white)
  }
  r(u-22,y-19,45,4,gold);box(u-18,y-8,37,6,brick);
  lamp(x,y-65);wall(a-1,b-1,3,2)
 }
 gondola(14,12,1);gondola(7,45,-1);gondola(114,22,1);
 // Frozen falls. Shafts of light glint inside the ice.
 for(const [a,b,h] of [[18,24,133],[18,62,91],[40,18,117],[40,52,134],[62,24,152],[62,69,108],[84,17,101],[106,32,122],[106,59,98]]){
  const x=px(a),y=py(b);
  for(let j=-8;j<=8;j++){
   const u=x+j*5,v=y+round(6*sin(j*.8)),z=round(27+10*cos(j*3.7));
   box(u-3,v-10,6,z,cliffs[3]);r(u-3,v-11,6,5,steel);r(u-2,v-12,6,3,snow)
  }
  for(let j=-5;j<=5;j++){
   const z=x+6*j,v=y-pick(15);
   box(z-4,v,8,50,blue);r(z-3,v+3,3,36,steel);r(z-4,v,8,5,snow);r(z-3,v,6,2,white)
  }
  for(let j=-4;j<=4;j++){
   const z=x+5*j,v=y-pick(7),n=h-12+pick(20);
   box(z-4,v,9,n,teal);r(z-3,v+2,7,n-4,pick(2)?'#53a2e9':'#277fc8');
   r(z-3,v+3,3,n-14,'#89d7ff');r(z-1,v+5,2,19+pick(30),white);
   r(z-2,v+3,4,6,snow);r(z-2,v+n-28,1,19,white)
  }
  oval(x,y+h,33,9,teal);oval(x,y+h-3,31,9,sea);
  for(let j=-3;j<=3;j++){const v=y+h-pick(11);oval(x+8*j,v,8,5,snow);oval(x+8*j,v-3,6,3,white)}
  spine.falls.push([x,y,h])
 }
 for(const [a,b] of [[54,12],[47,71],[87,83],[33,53]]){
  const x=px(a),y=py(b);
  for(const [j,color] of [ink,steel,snow,teal,sea,aqua].entries())oval(x,y-j,31-j*2,18-j,color);
  for(let j=0;j<10;j++)r(x+pick(31)-16,y-9+pick(10),4+pick(6),1,white);
  wall(a-1,b-1,3,2)
 }
 // Frost arch, sled camp and the star on the listening room floor.
 {
  const x=px(45),y=py(72);
  for(const q of [-1,1]){
   for(let j=0;j<17;j++){
    const u=x+round(q*37*cos(j*.095)),v=y-round(55*sin(j*.095));
    box(u-7,v-9,15,13,teal);r(u-6,v-9,12,9,steel);
    r(u-6,v-9,7,8,snow);r(u-5,v-9,9,3,white)
   }
  }
 }
 for(const a of [22,24]){
  const x=px(a),y=py(74);
  for(const d of [-1,1]){
   rail(x+d*10-2,y-28,5,30);r(x+d*10-1,y-30,3,4,snow)
  }
  for(let j=0;j<4;j++)box(x-11,y-24+j*6,23,4,copper);
  box(x-6,y-28,13,16,rose);r(x-1,y-28,3,16,gold);r(x-6,y-22,13,3,gold)
 }
 {
  const x=px(94),y=py(70);
  for(const [rad,col] of [[34,blue],[32,'#8197bc'],[29,blue]])oval(x,y,rad,rad-4,col);
  for(let j=0;j<5;j++){
   const a=j*Math.PI*.4-1.57,b=a+Math.PI*.8;
   line(x+cos(a)*24,y+sin(a)*21,x+cos(b)*24,y+sin(b)*21,steel,3)
  }
  for(let i=0;i<15;i++){
   const u=x-99+14*i;
   r(u,y-62,7,4,gold);r(u,y+51,7,4,gold)
  }
 }
 // Close any slivers of land left behind isolated trees or structures.
 const open=[[6,51]],seen=new Set(['6,51']);
 for(const [a,b] of open)for(const [x,y] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
  if(x<0||y<0||x>=W||y>=H)continue;
  const k=x+','+y;
  if(!blocked.has(k)&&!seen.has(k)){seen.add(k);open.push([x,y])}
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!seen.has(x+','+y))wall(x,y,1,1);
 return {i:5,W,H,cv,blocked,post,bank,tread,stride,bridges,pines,decor:[],surf:[],glints:[],vents:[],falls:[],spine}
}
function drawAuroraLand(c,t){
 const a=world.spine,r=pencil(c),{sin,cos,round}=Math;
 if(reduced)t=1200;
 const left=cameraX-54,right=cameraX+surface.width+54,top=cameraY-54,bottom=cameraY+surface.height+54;
 const visible=(x,y)=>x>left&&x<right&&y>top&&y<bottom;
 for(const [x,y,k] of a.auroras)if(visible(x,y)){
  const h=round(14+12*sin(t/1500+.015*x));
  r(x,y-h,2,h,k%3?'#c0fffb44':'#ffdedf60')
 }
 for(const [x,y,k] of a.stars)if(visible(x,y)&&sin(t/780+k)>.27){
  r(x-2,y,5,1,'#b4feff');r(x,y-2,1,5,'#fff')
 }
 for(const [x,y] of a.lights)if(visible(x,y)&&sin(t/880+x)>.15){
  r(x-6,y-6,13,13,'#ffba5522');r(x-10,y-3,21,6,'#ffde7044');r(x-2,y-4,5,6,'#fffbc2')
 }
 for(const [x,y] of a.steam)if(visible(x,y)){
  for(let j=0;j<6;j++){
   const f=(t/2900+j/6)%1,u=x-35*f+4*sin(f*12),v=y-50*f,w=round(3+6*f);
   const tint=f<.5?'#eef8ff98':'#f7fcff50';
   r(u-w,v-.5*w,2*w,w,tint);r(u-w*.5,v-w,w,2*w,tint)
  }
 }
 for(const [x,y,h] of a.falls)if(visible(x,y)||visible(x,y+h)||visible(x,y+h/2)){
  for(let i=0;i<16;i++){
   const f=(i*.618+t/2700)%1,u=x+(i*13)%42-21,v=y+f*h;
   r(u,v,1,4,'#e3fdff');r(u-1,v+1,3,1,'#c8dffe')
  }
 }
 for(const [x,y] of a.beacons)if(visible(x,y)&&sin(t/470)>.2){
  r(x-9,y-9,19,19,'#ff4a6055');r(x-5,y-5,11,11,'#ff6544');r(x-3,y-3,7,7,'#ffeecb')
 }
}
