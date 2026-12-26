'use strict';
// The Missing Flight. Paint the landscape on a consistent pixel grid and
// extend the wings of each composition as the reader turns the phone.
const {drawCloudCard,paintCloudGlider}=(()=>{
 const {round,floor,min,max,sin,cos,sqrt,PI,abs}=Math;
 const X=288,H=96,W=X*2,cache=new Map();
 const ink='#141934',night='#24234b',indigo='#463967',plum='#733e66',
  deep='#073854',blue='#267fb1',aqua='#30cdd5',mint='#97fff1',
  rust='#913641',red='#e34337',flame='#fc773d',bronze='#b56535',
  gold='#ffb846',light='#ffdd72',cream='#fff5bb',snow='#ffffef';
 let frame;
 function tools(c){
  const r=pencil(c);
  function line(col,...a){
   for(let j=2;j<a.length;j+=2){
    const x=a[j-2],y=a[j-1],dx=a[j]-x,dy=a[j+1]-y,n=max(1,abs(dx),abs(dy));
    for(let i=0;i<=n;i++)r(x+dx*i/n,y+dy*i/n,1,1,col)
   }
  }
  function face(col,...a){
   let top=H,end=0;
   for(let j=1;j<a.length;j+=2){top=min(top,a[j]);end=max(end,a[j])}
   const edges=[];
   for(let y=max(0,round(top));y<=min(end,H);y++){
    edges.length=0;
    for(let j=0;j<a.length;j+=2){
     const k=(j+2)%a.length;
     if((a[j+1]>y)===(a[k+1]>y))continue;
     edges.push(round(a[j]+(a[k]-a[j])*(y-a[j+1])/(a[k+1]-a[j+1])))
    }
    edges.sort((a,b)=>a-b);
    for(let j=0;j<edges.length;j+=2)r(edges[j],y,edges[j+1]-edges[j]+1,1,col)
   }
   line(col,...a,a[0],a[1])
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
    const a=round(w*sqrt(1-j*j/(h+.18)**2));
    r(x-a,y+j,a*2+1,1,col)
   }
  }
  function flare(x,y,a,col){
   const g=c.createRadialGradient(x,y,0,x,y,a);
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
   c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
  }
  function star(x,y,d,col){
   if(d<1)return;
   r(x-d,y,2*d+1,1,col);r(x,y-d,1,d*2+1,col);
   if(d>3)r(x-1,y-1,3,3,col);
   r(x,y,1,1,snow)
  }
  function wash(y,h,...cols){
   const g=c.createLinearGradient(0,y,0,y+h);
   cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));
   c.fillStyle=g;c.fillRect(-X,y,X*2,h)
  }
  function box(x,y,w,h,col,border=ink){
   r(x+2,y,w-4,h,border);r(x,y+2,w,h-4,border);
   r(x+1,y+1,w-2,h-2,border);r(x+2,y+2,w-4,h-4,col)
  }
  return {c,r,line,face,oval,flare,star,wash,box}
 }
 function layer(key,draw){
  if(cache.has(key))return cache.get(key);
  const cv=tileCanvas(W,H),c=cv.getContext('2d');
  c.translate(X,0);draw(tools(c));cache.set(key,cv);return cv
 }
 function scroll(c,strip,time){
  const dx=round(time)%W;
  c.drawImage(strip,-X-dx,0);
  if(dx)c.drawImage(strip,X-dx,0)
 }
 function lightSky(p,dawn){
  const {r,wash,flare,oval,face,line}=p,rand=prng(711);
  if(dawn)wash(0,H,'#474895','#ad65a0','#fc9881','#ffdd93','#fdd1bf','#9a88c1');
  else wash(0,H,'#265cad','#388fd5','#84ddf5','#fdf7c4','#b5cee3');
  for(let i=0;i<100;i++){
   const x=round(rand()*W)-X,y=round(6+rand()*49);
   line('#ffffff27',x,y,x+6+floor(rand()*48),y-2)
  }
  for(let j=0;j<4;j++){
   const x=-29+25*j;
   face('#ffffce12',x,0,x+10+j*4,0,x+79,H,x+51,H)
  }
  if(dawn){
   flare(37,34,68,'#ffc13ccf');oval(37,34,15,15,light);
   oval(37,34,14,14,cream);oval(37,33,13,13,snow);
   r(18,37,32,1,'#ffbb75');r(29,42,51,2,'#ffbf87')
  }else flare(-57,3,100,'#fff38642')
 }
 // A staggered seam and a repeating copy on either side let the cloud
 // banks move without scaling or an abrupt restart.
 function clouds(p,y,size,palette,seed){
  const {r,oval}=p,rnd=prng(seed),n=k=>floor(rnd()*k);
  const [shadow,mid,top,edge]=palette;
  for(let x=-X-20;x<X+16;x+=size+2){
   const u=x+n(6),v=y+round(5*cos(x*.07)+3*sin(x*.103))+n(6);
   for(let i=-1;i<=1;i++){
    const a=u+W*i;
    if(abs(a)>X+70)continue;
    r(a-2*size,v+8,4*size,H,shadow);
    oval(a,v+6,2*size,10,mid)
   }
  }
  for(let x=-X;x<X;x+=8+n(size)){
   const v=y+round(5*cos(x*.07)+3*sin(x*.103))-n(size*.73);
   const a=4+n(size),b=round(.7*a);
   for(let k=0;k<=3;k++){
    const u=x+round(.65*a*k),z=v+round(b*.42*k)+n(4);
    const m=max(3,a-k*2),h=max(3,b-k*2);
    for(let j=-1;j<=1;j++){
     const d=u+j*W;if(abs(d)>X+m+6)continue;
     oval(d,z,m,h,edge);oval(d+1,z+2,m,h,top);
     oval(d+3,z+round(.7*h),m,h-1,mid);
     oval(d+4,z+h,round(.82*m),h-1,shadow);
     oval(d-round(.55*m),z+3,round(.55*m),round(h*.56),top)
    }
   }
  }
  for(let i=0;i<160;i++){
   const x=n(W)-X,v=y+n(16)+2;
   r(x,v,4+n(19),1,i%3?mid:top)
  }
 }
 function island(p,x,y,a){
  const {r,line,face,oval}=p;
  const h=round(.85*a),v=round(.26*a);
  face('#4187a7',x-a,y,x+a,y,x+v,y+h,x,y+h+3,x-v,y+h);
  face('#366b98',x,y+2,x+a,y,x+v,y+h,x,y+h+3);
  oval(x,y,a,round(a*.22),'#52a79d');oval(x-2,y-1,a-3,round(a*.18),'#cbe696');
  r(x-4,y-6,7,5,'#f0dfa0');r(x,y-6,4,5,'#a67b85');r(x-5,y-7,10,2,'#d36571');
  r(x-4,y-8,8,1,'#f1a078');r(x-2,y-4,1,2,'#506f86');
  for(const k of [-1,1]){
   const u=x+k*round(.6*a);
   r(u,y-6,1,6,'#876582');oval(u,y-6,2,3,'#228787');oval(u-1,y-7,1,2,'#84d09a');
   line('#55b5d5',u,y+3,u-1,y+h,u-5,y+h+6)
  }
 }
 function birds(p,t,dy){
  const {line}=p;
  for(let i=0;i<6;i++){
   const a=i*.45+t/6200+(i>3?2:0);
   const x=round(56*cos(a)+i*1.2),y=dy+round(5*sin(a)+2*sin(4*a));
   const v=round(1.57*cos(t*.009+i*7));
   line(indigo,x-3,y-v,x-2,y-1,x,y+1,x+2,y-1,x+3,y-v)
  }
 }
 function vista(p,t,kind){
  const {c}=p,port=kind==='port',gliding=kind==='glide',mystery=kind==='shadow';
  c.drawImage(layer(port?'dawn':'sky',d=>lightSky(d,port)),-X,0);
  const speed=gliding?1/250:1/400;
  const row=(y,s,a,id,k)=>scroll(c,layer('bank'+id+y+a[0],d=>clouds(d,y,s,a,id*463)),t*speed*k);
  const pale=['#8dd4e8','#afecf0','#e8ffef',snow],cool=['#a6b8e2','#c5e4f0','#fff1cc',snow],
   warm=['#c686ac','#f6ac9f','#ffd997','#fff8c9'],dusk=['#875b9f','#bc78ae','#fdaf98','#ffefa9'];
  row(mystery?26:gliding?59:52,12,port?warm:pale,1,1);
  if(gliding){
   scroll(c,layer('isles',d=>{
    for(const [x,y,a] of [[-234,35,11],[-156,21,10],[-58,39,10],[54,22,12],[154,46,13],[242,24,8]])island(d,x,y,a)
   }),t*speed*1.6)
  }
  if(kind==='home'){
   c.drawImage(layer('horizon',d=>{
    for(const [x,y,a] of [[-192,32,18],[-158,36,11],[-123,55,25],[109,39,14],[157,29,21],[220,57,28]])island(d,x,y,a)
   }),-X,round(sin(t/1200)*2))
  }
  row(mystery?54:73,17,port?dusk:cool,2,gliding?3:1.8);
  row(96,20,port?dusk:gliding?pale:cool,3,gliding?6:2.6);
  if(gliding)p.wash(0,H,'#09467f00','#327ace23','#336fbb37')
 }
 function port(p){
  const {r,face,box,line,oval,flare}=p;
  // Staggered iron gantries and rails, an empty berth facing the sunrise.
  for(let i=0;i<3;i++){
   const y=66+i*6;
   r(-X,y,W,1,indigo);
   for(let x=-X+9;x<X;x+=20)r(x,y-2,2,8,night)
  }
  for(let x=61;x<X;x+=70){
   r(x,29,5,45,indigo);r(x+4,29,1,45,plum);
   r(x-2,29,9,3,night);r(x+1,27,3,2,flame);
   for(let i=0;i<24;i++){
    const y=round(39+13*sin(i*PI/24));
    line(indigo,x+i*3,y,x+i*3+3,round(39+13*sin((i+1)*PI/24)))
   }
   line(night,x,60,x-10,73,x+13,73,x+4,58);
   for(let i=0;i<4;i++)r(x+1,42+i*5,4,2,'#ffbc77')
  }
  r(-X,74,W,22,night);r(-X,74,W,1,light);
  for(let i=0;i<6;i++){
   const y=75+i*4;
   r(-X,y,W,3,i<3?'#8f5260':'#653d54');
   r(-X,y,W,1,i<3?'#e28463':'#b66755');
   for(let k=-X;k<X;k+=24)r(k+(i*9)%24,y,2,4,'#513355')
  }
  for(let i=0;i<17;i++){
   const x=round(30+sin(i*7)*15);
   r(x,74+i,8+(i*7)%20,1,i%2?'#ffb65f9d':'#ffeb8797')
  }
  for(let x=-X;x<-17;x+=6){
   r(x,49,7,25,night);r(x+1,50,4,18,'#7d5374');r(x+1,56,4,5,'#dfa169')
  }
  // Old boarding bridge with its loose pennants.
  for(let x=-236;x<-104;x+=52){
   box(x,31,8,44,plum);r(x+6,32,1,40,flame);
   line(ink,x+2,29,x+2,20,x+4,20,x+4,29);
   r(x+1,17,5,4,red);r(x+2,17,3,2,gold);
   for(let j=0;j<51;j++){
    const y=round(26+10*sin(j*PI/51));
    r(x+j+3,y,2,1,ink);
    if(j%8===6&&j<45&&j!==30)face(j%3?red:cream,x+j,y+1,x+j+6,y+1,x+j+2,y+6)
   }
   box(x-7,42,51,8,night);r(x-5,43,46,1,red);
   line(ink,x+9,62,x+18,52,x+38,52,x+47,62)
  }
  box(-99,44,91,9,indigo);r(-96,44,83,2,red);r(-96,43,86,1,light);
  for(let i=0;i<8;i++){
   const x=-79+8*i;
   line(ink,x,45,x+5,37,x+8,43);r(x+2,41,8,2,indigo)
  }
  // Art deco terminal, ribbed glazed ceiling and a stopped station clock.
  box(-54,30,38,45,indigo);box(-49,37,29,35,night);
  for(let i=0;i<4;i++){
   const u=-47+i*6;
   r(u,39,5,26,'#a85366');r(u,39,5,7,'#ef7c60');r(u,46+i*2,4,5,'#ffa658')
  }
  box(-45,57,22,17,ink);r(-43,59,17,10,indigo);
  r(-35,59,1,10,gold);line(cream,-30,61,-27,59);
  oval(-35,31,18,15,ink);oval(-35,31,16,13,indigo);oval(-30,30,11,12,plum);
  for(let i=0;i<5;i++)line(i>2?gold:night,-35,17,-49+i*7,28,-50+i*8,32);
  box(-57,30,44,5,night);r(-55,30,39,1,light);
  r(-37,7,3,11,night);r(-36,8,1,8,gold);r(-38,7,5,3,ink);
  oval(-35,34,11,11,ink);oval(-35,34,9,9,gold);oval(-35,34,8,8,plum);oval(-35,34,7,7,cream);
  line(ink,-35,29,-35,34,-31,36);r(-36,33,3,3,red);
  for(let i=-1;i<=1;i+=2){r(-35+i*6,34,1,1,bronze);r(-35,34+i*6,1,1,bronze)}
  for(let i=0;i<3;i++){
   const x=-56+23*i;box(x,49,7,28,indigo);r(x+4,51,2,23,bronze);
   box(x-2,54,11,13,red);r(x+1,56,5,6,gold);r(x+2,56,3,5,cream)
  }
  // Broken hanging board and old crates, partly reclaimed by creepers.
  line(ink,-21,42,-21,37,18,37);line(ink,-21,38,18,38);
  r(-7,39,1,8,ink);r(13,39,1,5,ink);
  box(-11,44,30,13,indigo);r(-8,47,23,1,gold);
  for(let i=0;i<6;i++)r(-8+i*4,50,2,4,i>3?plum:cream);
  line(ink,15,43,9,48,12,50,7,56);
  for(const [x,y] of [[-76,67],[-66,65],[-70,55],[66,70],[79,67],[77,56],[-10,68]]){
   box(x,y,14,13,plum);r(x+2,y+1,10,1,flame);line(bronze,x+2,y+2,x+11,y+10);line(gold,x+10,y+2,x+2,y+10)
  }
  for(const [x,y] of [[-56,32],[-61,46],[-14,31],[-13,46],[69,69],[-67,56],[-55,68]]){
   for(let i=0;i<11;i++){
    r(x+i-3,y,1,3+i*19%10,'#1e3844');r(x+i-3,y-1+i%2,2,2,i%2?'#488757':'#a4b657')
   }
  }
  for(let i=0;i<4;i++)line(ink,-X,82+i,8,82+i,25,95+i,38,95+i,56,82+i,X,82+i);
  for(let u=-60;u<68;u+=10)r(u,82,4,1,light);
  flare(37,47,46,'#ff964658')
 }
 function shadow(p,t){
  const {c,line}=p;
  // Silhouette at the centre even when animations are disabled.
  const stamp=layer('hull',s=>{
   s.face(ink,-43,41,-65,20,-51,21,-27,32,-24,48,-51,62,-63,61);
   s.oval(6,39,52,18,ink);s.oval(14,39,45,19,ink);
   s.face(ink,-59,38,-29,27,-8,51,-30,51);
   s.face(ink,-40,37,-66,35,-61,39,-68,43,-31,42);
   for(const x of [-28,-15,12,28]){
    s.line(ink,x,51,x+5,67);s.line(ink,x+1,51,x+6,67)
   }
   s.face(ink,-26,64,37,64,32,71,22,74,-11,74,-23,69);
   s.r(-19,60,43,6,ink);s.r(31,59,7,8,ink);s.r(-31,65,7,2,ink);
   s.oval(-32,66,1,7,ink);
   for(let j=0;j<7;j++)s.r(-12+j*6,65,3,3,'#6f76a3')
  });
  const x=round(4+12*sin(t/3300)),y=round(2*sin(t/2300));
  c.save();c.globalAlpha=.13;
  c.drawImage(stamp,-X+x+2,y+2);c.drawImage(stamp,-X+x-1,y-2);
  c.globalAlpha=.56;c.drawImage(stamp,-X+x,y);c.restore();
  birds(p,t,14);
  for(let i=0;i<5;i++){
   const a=2*PI*i/5+t/2100,u=-39+round(19*cos(a)),v=84+round(7*sin(a));
   const flap=round(2*sin(t/120+i));
   line(night,u-3,v-flap,u-1,v,u,v+1,u+1,v,u+3,v-flap)
  }
 }
 // Last position held on the instrument panel. All traces and dials are
 // graphics so that the log stays legible on the smallest phone.
 const course=[[-29,53],[-16,47],[-9,49],[3,32],[10,34],[21,23],[30,26]];
 function lab(p){
  const {box,face,r,line,oval,wash,flare}=p,rnd=prng(202);
  wash(0,H,ink,'#803d47',bronze,night);
  for(let x=-X+6;x<X;x+=29){
   box(x,-4,26,67,night);r(x+4,0,2,57,indigo);r(x+7,0,1,53,plum);
   for(let j=0;j<5;j++)r(x+10,9+j*3,11,1,ink)
  }
  for(let i=0;i<13;i++){
   const x=-142+i*31,y=8+(i*71)%24;
   line(ink,x-34,0,x-19,y-5,x-6,y,x+11,y,x+21,y-8,x+26,0);
   line(indigo,x-34,1,x-19,y-4,x-6,y+1,x+11,y+1,x+21,y-7,x+26,1)
  }
  // Pipes catch the amber light from the last working gauge.
  for(const [x,y] of [[-94,30],[-62,14],[44,7],[70,28],[108,30]]){
   box(x,y,23,10,bronze);r(x+2,y+2,19,1,light);
   box(x,-5,8,y+12,bronze);r(x+2,-2,1,y+7,gold);
   for(let i=0;i<3;i++)r(x-2,y-5+i*3,12,2,[rust,gold,ink][i]);
   box(x+17,y,9,76,bronze);r(x+19,y+2,1,70,gold)
  }
  for(let x=-X;x<X;x+=47){
   box(x,49,45,22,indigo);r(x+2,51,40,1,plum);
   for(let i=0;i<5;i++)r(x+4,54+2*i,14,1,ink);
   for(let i=0;i<3;i++)r(x+24+5*i,55,3,2,i?red:light)
  }
  for(const [x,y,a] of [[-53,31,16],[-54,59,9],[51,26,10],[87,33,14],[134,47,16],[-117,40,17]]){
   oval(x,y,a,a,ink);oval(x,y,a-2,a-2,bronze);oval(x-1,y-1,a-3,a-3,gold);
   oval(x,y,a-4,a-4,rust);oval(x,y,a-5,a-5,light);oval(x,y-2,a-6,a-7,cream);
   for(let i=0;i<=8;i++){
    const b=1.3*(i/8-.5)*PI;
    r(x+sin(b)*(a-6),y-cos(b)*(a-6),1,2,i<6?plum:red)
   }
   line(rust,x,y,x+(a>11?1:-1)*(a-6),y-3);oval(x,y,a>11?2:1,a>11?2:1,ink)
  }
  // Console in forced perspective.
  wash(69,27,plum,ink);box(-23,65,46,12,night);r(-20,73,40,2,indigo);
  for(let i=0;i<2;i++){
   const x=i?36:-96;
   face(ink,x+13,70,x+50,70,x+62,95,x-2,95);
   face(indigo,x+16,72,x+49,72,x+57,92,x+3,92);
   for(let j=0;j<5;j++){
    const u=x+17+6*j;line(ink,u,74,u-4,89);r(u-3,76+j*7%11,4,3,j%2?flame:gold)
   }
  }
  box(-40,8,81,62,night);box(-39,9,79,59,'#4c4b68');r(-35,10,71,2,bronze);
  box(-36,13,73,51,deep);box(-34,15,69,47,'#063868','#13689c');
  for(let x=-30;x<=30;x+=6)r(x,17,1,43,'#15568a');
  for(let y=20;y<=56;y+=6)r(-32,y,65,1,'#15568a');
  for(let i=0;i<26;i++){
   const x=round(58*rnd())-29,y=round(36*rnd())+21;
   oval(x,y,1+floor(rnd()*4),2,'#2176a8');r(x-1,y-2,3,1,blue)
  }
  face('#abffff22',-31,17,-11,17,-32,41);face('#abffff18',-2,17,4,17,-32,57,-32,52);
  line('#119ee6',...course.flat());line('#5efff7',...course.flat().map((n,i)=>i%2?n-1:n));
  for(const [x,y] of course){oval(x,y,2,2,aqua);r(x-1,y-1,3,3,deep);r(x,y,1,1,mint)}
  for(let y=17;y<60;y+=2)r(-32,y,65,1,'#010f3729');
  for(let j=0;j<6;j++)r(-34+j*4,65,2,1,j===5?gold:aqua);
  r(17,65,14,2,ink);
  face(ink,-30,76,30,76,41,94,-41,94);
  for(let j=0;j<4;j++)for(let k=-5;k<=5;k++){
   const x=k*(5+j*.25)-2,y=78+j*4;
   r(x,y,4,3,indigo);r(x,y,4,1,k===5&&j===0?flame:'#a2a6b9')
  }
  r(-12,90,24,3,indigo);r(-12,90,24,1,'#a2a6b9');
  for(let i=0;i<92;i++)r(-X+W*rnd(),69+27*rnd(),2,1,'#fabe7838');
  flare(-54,28,41,'#ff812b5f');flare(0,40,62,'#29d9ff31')
 }
 function monitor(p,t){
  const {face,star,flare,r}=p;
  const s=(3.5+t/1120)%6,i=floor(s),k=s-i;
  const [a,b]=course[i],[u,v]=course[i+1],x=round(a+(u-a)*k),y=round(b+(v-b)*k);
  face(cream,x-6,y+1,x-1,y-1,x+4,y-6,x+5,y-6,x+3,y-1,x+6,y+5,x+1,y+1,x-3,y+4,x-4,y+6,x-7,y+4,x-5,y+3);
  flare(x,y,15,'#58f6ff86');
  star(30,26,round(2+sin(t/230)),light);
  r(-31,18+floor(t/112)%40,63,1,'#8bfcee39');
  for(let i=0;i<18;i++)r(round(68*cos(i*7+t/14500)),(i*17+round(t/730))%93,1,1,'#ffffce80')
 }
 function manifest(p){
  const {r,line,face,box,oval,star,flare,wash}=p,rand=prng(197);
  wash(0,H,plum,rust,night);
  for(let i=0;i<7;i++){
   const y=i*16-7;
   r(-X,y,W,1,ink);r(-X,y+1,W,1,'#ffc16d52');
   for(let j=0;j<67;j++)r(-X+rand()*W,y+rand()*15,round(rand()*42),1,rand()<.5?'#41232977':'#ffb66936')
  }
  // Old copperplate chart and its dotted route.
  face(ink,-102,13,84,4,92,89,-95,102);
  face(bronze,-101,13,82,4,88,87,-94,98);
  face('#e69e52',-99,14,80,5,85,85,-92,96);
  for(let j=-85;j<78;j+=13)line('#c88049',j,15,j+6,85);
  for(let j=21;j<90;j+=13)line('#c88049',-92,j,81,j-7);
  for(let i=0;i<30;i++){
   const x=-75+round(rand()*141),y=14+round(rand()*61);
   oval(x,y,5,3,bronze);oval(x,y-1,4,3,'#acaa6a');oval(x+4,y+2,4,2,'#acaa6a')
  }
  for(let i=0;i<33;i++)r(i*4-67,47+round(15*cos(i*.37)),2,2,rust);
  // Tea, inks and a rolled chart occupy the table's outer corners.
  oval(-140,51,18,15,night);oval(-141,50,17,14,bronze);
  oval(-142,49,16,13,light);oval(-141,50,14,11,'#bfa067');
  box(-133,44,12,11,plum,cream);oval(-141,49,12,10,bronze);
  oval(-142,46,12,10,cream);oval(-142,46,10,8,rust);oval(-141,47,9,7,'#733136');
  r(-149,43,4,1,gold);r(-146,42,5,1,flame);
  for(const x of [135,148]){
   box(x,16,12,16,x===135?deep:red);r(x+3,14,6,4,night);r(x+4,13,5,3,gold);
   r(x+3,21,2,5,cream)
  }
  face(ink,105,87,111,71,203,42,209,58);
  face(light,105,86,110,70,202,41,208,57);line(cream,110,72,203,43);
  for(let j=0;j<4;j++)line(rust,143+j,60,148+j,75);
  oval(106,78,6,8,bronze);oval(106,78,5,7,cream);oval(106,79,4,6,rust);
  oval(107,78,3,4,light);oval(107,78,2,3,bronze);
  // The sheaf is split at the missing passenger's row.
  line(ink,-44,20,-30,94,28,87);
  face(rust,-41,15,15,7,28,85,-29,94);
  face(light,-41,14,13,5,26,83,-30,92);
  const jag=[32,59,28,55,22,60,18,56,14,62,7,56,4,60,-3,55,-12,61,-18,57,-24,65,-30,62];
  face(bronze,-31,67,30,60,34,91,-29,90);
  face(cream,-31,65,29,64,32,89,-28,88);
  face(bronze,-35,13,28,7,33,61,-27,69);
  face(cream,-34,12,27,6,...jag);
  line(gold,...jag);
  line(bronze,-31,15,24,10,25,18,-30,23,-31,15);
  line(plum,-18,18,7,16);line(plum,-18,19,7,17);line(bronze,10,16,20,15);
  for(let i=0;i<7;i++){
   const x=-29+round(i*.6),y=27+i*5+(i>5?15:0);
   line('#e4af69',x,y+3,x+56,y-2);
   for(let j=0;j<6;j++){
    const u=x+[1,7,16,23,37,46][j],v=y-round((u-x)/11);
    if(i===5&&j>2)continue;
    line(i===4?rust:bronze,u,v,u+round(1+rand()*(j===3?10:4)),v);
    r(u+1,v-1,1,1,bronze)
   }
  }
  // Pocket compass and pencil.
  oval(-50,30,5,6,ink);oval(-50,30,4,5,gold);oval(-50,30,3,4,bronze);
  for(const [d,col] of [[17,night],[16,bronze],[14,gold],[13,ink],[11,deep]])oval(-50,50,d,d,col);
  for(let j=0;j<16;j++)r(-50+10*sin(j*PI/8),50+10*cos(j*PI/8),1,1,light);
  face(red,-45,40,-47,52,-53,49);face(snow,-55,60,-47,52,-53,49);oval(-50,50,2,2,gold);
  face(ink,65,10,72,14,45,61,39,65,40,56);face(red,65,11,70,14,45,60,41,56);
  line(flame,66,12,42,56);face(cream,41,56,45,59,40,63);
  // Dr Lyra's wing seal in vermilion wax.
  face(rust,10,65,23,70,16,92,11,86,4,89);face(rust,25,69,36,66,44,89,37,86,32,93);
  oval(22,68,19,17,rust);oval(21,66,18,17,red);oval(8,69,7,7,red);oval(33,57,6,5,red);
  oval(21,66,16,15,flame);oval(21,67,15,14,rust);oval(21,66,13,12,'#c13238');
  star(13,61,3,light);
  for(let i=0;i<3;i++){
   const x=16+i,y=65+i*4;
   face(gold,x,y,31-i*2,y-8+i,28-i*2,y-3+i,x,y+3);line(cream,x,y,31-i*2,y-8+i)
  }
  face(light,16,65,20,71,13,75);
  flare(-47,22,61,'#ffb04163');flare(17,70,32,'#ffa95232')
 }
 const mills=[[-59,41,10],[-6,37,13],[-33,31,21]];
 function heights(p){
  const {face,line,r,oval,box}=p;
  face(indigo,-79,72,6,61,-29,100,-52,98);face(plum,-78,72,-46,72,-37,96,-60,92);
  for(let i=0;i<24;i++){
   const x=-74+i*3;
   r(x,71,3,round(7+5*sin(i*.5)),i%2?indigo:plum);
   r(x+1,72,1,round(5+5*sin(i*.5)),bronze)
  }
  oval(-35,65,45,9,deep);oval(-36,64,44,9,'#18866d');oval(-35,62,44,8,'#78bb60');
  oval(-41,61,30,6,'#d7e965');
  for(let i=0;i<20;i++){
   const x=-75+i*4,y=65+round(3*sin(i*.4));
   oval(x,y,4,3,'#369858');r(x,y-3,3,1,'#a2cb5d');
   if(i%2)r(x-2,y-3,1,2,red)
  }
  for(const [x,y,a] of mills){
   const w=round(.39*a),d=x-w,e=x+w,b=y+2;
   face(night,d,b,e,b,e+4,63,d-4,63);
   face(cream,d+1,b,e-1,b,e+3,61,d-3,61);
   face('#de8671',x+2,b,e-1,b,e+3,61,x+3,61);
   face(rust,d-2,b,x,y-w,e+2,b,e+3,b+4,d-2,b+4);
   face(red,d-2,b,x,y-w,e+2,b,e+2,b+2,d-2,b+2);
   line(flame,d,b,x,y-w+2,x+3,y-w+6);
   r(d,b+5,w*2+1,2,gold);box(x-3,54,7,9,bronze);
   r(x-2,b+9,4,4,deep);r(x,b+9,1,4,mint);
   if(a>10){
    r(d-4,52,w*2+10,2,rust);r(d-4,47,w*2+10,1,bronze);
    for(let j=d-4;j<e+6;j+=4)r(j,48,1,4,rust)
   }
  }
  for(const x of [-72,-49,-18,6]){
   const y=55+round(3*sin(x));
   r(x,y,2,8,bronze);oval(x,y,5,6,deep);
   oval(x-1,y-2,4,5,'#198262');oval(x-2,y-5,3,3,'#90ca4b')
  }
 }
 function wind(p,t){
  const {c,face,line,r,oval,star,flare}=p;
  c.drawImage(layer('mills',heights),-X,0);
  for(const [x,y,a] of mills){
   for(let i=0;i<4;i++){
    const b=i*PI/2+t*.00045+a*.03,u=sin(b),v=cos(b),d=round(a/4);
    const at=(j,k)=>[x+round(u*j-v*k),y+round(v*j+u*k)];
    face(rust,...at(3,0),...at(a,0),...at(a,-d),...at(5,-d));
    face(cream,...at(4,0),...at(a-1,0),...at(a-1,1-d),...at(5,1-d));
    line(flame,...at(a-3,0),...at(a-3,1-d));
    line(night,x,y,...at(a,0))
   }
   oval(x,y,a>17?3:2,a>17?3:2,rust);r(x-1,y-1,3,3,gold)
  }
  birds(p,t,10);
  const dx=round(sin(t/1050)*4),dy=round(cos(t/700)*3);
  c.save();c.translate(dx,dy);flare(33,42,47,'#ffec6990');
  const feather=layer('quill',s=>{
   const barbs=[15,65,15,49,18,40,18,50,22,34,29,27,27,35,34,25,37,23,46,19,59,16,
    55,27,48,38,41,41,47,40,42,47,34,51,39,51,28,60,21,61];
   s.face(bronze,...barbs);s.face(gold,...barbs.map((v,i)=>i%2?v-2:v));
   s.face(light,16,61,16,47,18,47,24,36,26,38,33,27,39,22,54,16,37,32,30,42);
   for(let i=0;i<7;i++){
    const x=23+i*4,y=53-i*5;
    s.line(flame,x,y,x+8,y-2);
    s.line(cream,x,y-4,x+1,y-11)
   }
   s.line(rust,8,77,22,55,38,35,54,20);
   s.line(cream,7,77,21,55,37,35,54,19);
   s.line(snow,6,76,20,54,36,34,55,17)
  });
  c.drawImage(feather,-X,0);
  for(const [x,y,i] of [[15,29,2],[41,19,1],[45,54,0],[58,35,4],[26,62,3]]){
   star(x,y,round(2+2*sin(i*4+t*.004)),i%2?snow:light)
  }
  c.restore()
 }
 function paint(p,t,kind){
  const {c,r,star,line}=p;
  if(kind==='lab'){
   c.drawImage(layer('lab',lab),-X,0);monitor(p,t);return
  }
  if(kind==='manifest'){
   c.drawImage(layer('manifest',manifest),-X,0);
   star(-59,39,round(1+2*cos(t/480)),cream);star(31,56,round(1.8+1.8*sin(t/360)),light);return
  }
  vista(p,t,kind);
  if(kind==='port'){
   c.drawImage(layer('terminal',port),-X,0);birds(p,t,10);
   for(let i=0;i<18;i++){
    const y=round(8+sin(t*.005+i*.45)*1.6+i*.18);
    r(-33+i,y,1,6-floor(i/6),i%8<4?red:cream)
   }
   star(63,27,round(1+1.5*cos(t/270)),flame);
   for(let j=0;j<5;j++){
    const x=21+round(sin(j*7+t/800)*15),y=72+j*2;
    line('#fff9a6ba',x,y,x+5,y)
   }
  }else if(kind==='shadow')shadow(p,t);
  else if(kind==='home')wind(p,t)
 }
 function drawCloudCard(c,x,y,w,h,t,kind,data={}){
  if(w<1||h<1||!['port','shadow','lab','manifest','home','glide'].includes(kind))return;
  const tick=floor(max(t||0,0)/64);
  if(!frame)frame=tileCanvas(W,H);
  if(frame.kind!==kind||frame.tick!==tick){
   const ctx=frame.getContext('2d');
   ctx.save();ctx.translate(X,0);paint(tools(ctx),tick*64,kind);ctx.restore();
   frame.kind=kind;frame.tick=tick
  }
  const width=min(W,max(112,round(H*w/h)));
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);c.restore()
 }
 // Cache four scarf positions and rotate the finished sprite. Painting
 // straight onto a rotated context would blur the little pilot's silhouette.
 const gliders=[];
 function glider(phase){
  if(gliders[phase])return gliders[phase];
  const cv=tileCanvas(44,32),c=cv.getContext('2d'),{face,r,line,oval}=tools(c);
  for(let i=0;i<15;i++){
   const y=round(20+sin(i*.58+phase*PI/2));
   r(7+i,y,1,4,ink);r(7+i,y+1,1,2,red)
  }
  line(ink,14,9,19,24,26,27,34,10);line(ink,31,10,30,17,28,24);
  face(ink,2,10,17,1,33,4,42,12,26,12,18,15,12,10,4,12);
  face(red,5,10,17,2,32,5,39,11,26,11,18,14,13,9);
  face(light,7,9,17,2,20,3,16,12,13,9);
  face(gold,28,5,32,5,38,10,33,10);
  line(cream,10,6,17,2,32,5);line(ink,17,3,25,11);
  r(40,11,2,2,cream);
  face(ink,11,23,15,23,20,20,26,20,30,25,29,27,21,27,15,29,10,28);
  r(15,25,5,2,indigo);r(19,23,6,3,blue);r(20,22,4,2,aqua);
  line(cream,24,23,28,25);r(10,26,3,2,bronze);
  oval(25,18,5,5,ink);oval(25,18,4,4,gold);r(24,18,6,3,deep);r(25,18,4,1,mint);
  r(23,15,3,1,cream);r(27,24,2,2,gold);
  gliders[phase]=cv;return cv
 }
 // The rider's centre is (x,y). A positive tilt points down into a dive.
 function paintCloudGlider(c,x,y,t=0,tilt=0){
  c.save();c.imageSmoothingEnabled=false;
  c.translate(round(x),round(y));c.rotate(.25*max(-1,min(1,tilt)));
  c.drawImage(glider(floor(max(0,t)/96)%4),-22,-16);c.restore()
 }
 return {drawCloudCard,paintCloudGlider}
})();
