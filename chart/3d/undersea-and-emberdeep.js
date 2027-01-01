
// ── deep-land.js ──
'use strict';
// The submerged city. The outer brass geodesic, aqueducts and neighbourhoods are
// baked once. The two pump bearings, luminous currents and animals move separately.
function buildUndersea(open=false){
 const W=63,H=51,w=W*16,h=H*16,X=w/2,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {sin,cos,abs,round,floor,min,max,sqrt,PI}=Math,rnd=prng(871446),n=i=>floor(rnd()*i);
 const ink='#0e193d',navy='#172857',plum='#463e78',slate='#486295',mist='#7ca1c4',
  abyss='#062455',reef='#0e4777',sea='#0e6b89',tide='#0b9aa5',jade='#1cc8bc',mint='#66f9da',foam='#c2fff2',sky='#68e6ff',
  oak='#4a2b49',rust='#854150',copper='#bd604a',bronze='#e38d55',sand='#efb56d',gold='#ffcf59',cream='#fff09c',white='#fffedb',
  red='#c43f65',salmon='#ff6871',coral='#ff947c',violet='#7846a2',orchid='#c457b7',pink='#ff8de0',lilac='#ffc0fc';
 const free=new Set(),props=new Set(),blocked=new Set(),glow=[],surf=[],bubble=[],pistons=[];
 const inlay=tileCanvas(w,h),stamp=inlay.getContext('2d');
 const img=stamp.createImageData(w,h),buf=new Uint32Array(img.data.buffer),cache=Object.create(null);
 const rgba=new Uint8Array(4),col=new Uint32Array(rgba.buffer);
 let live=false;
 function r(x,y,a,b,color){
  const l=max(0,round(x)),u=min(w,round(x+a)),v=max(0,round(y)),d=min(h,round(y+b));
  if(l>=u||v>=d)return;
  if(live){c.fillStyle=color;c.fillRect(l,v,u-l,d-v);return}
  if(cache[color]===undefined){
   const k=parseInt(color.slice(1),16);rgba[0]=k>>16;rgba[1]=k>>8;rgba[2]=k;rgba[3]=255;cache[color]=col[0]
  }
  const q=cache[color];for(let j=v;j<d;j++)buf.fill(q,j*w+l,j*w+u)
 }
 function opaque(){
  stamp.putImageData(img,0,0);c.drawImage(inlay,0,0);buf.fill(0)
 }
 function oval(x,y,a,b,color){
  for(let j=-b;j<=b;j++){const q=round(a*sqrt(1-(j/(b+.27))**2));r(x-q,y+j,q*2+1,1,color)}
 }
 function line(x,y,u,v,color,d=1){
  const len=max(abs(x-u),abs(y-v),1);
  for(let k=0;k<=len;k++)r(x+(u-x)*k/len,y+(v-y)*k/len,d,d,color)
 }
 function box(x,y,a,b,color,edge=ink){r(x-1,y-1,a+2,b+2,edge);r(x,y,a,b,color)}
 function shine(x,y,a,k){glow.push([x,y,a,k])}
 function light(x,y,a,k){
  const g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
 }
 function freeTiles(a,b,u,v,mask=free){
  for(let x=a;x<=u;x++)for(let y=b;y<=v;y++)mask.add(x+','+y)
 }
 function wall(x,y,a,b){freeTiles(floor(x/16),floor(y/16),floor((x+a-1)/16),floor((y+b-1)/16),props)}
 // Rippled surface viewed from below, long wedges of sunlight and reef silhouettes.
 const grad=c.createLinearGradient(0,0,0,h);
 for(const [p,k] of [[0,'#78f4dc'],[.04,'#1cc3c5'],[.14,'#0c83a1'],[.31,'#075177'],[.59,'#0b3a6c'],[.85,'#082354'],[1,'#071944']])grad.addColorStop(p,k);
 c.fillStyle=grad;c.fillRect(0,0,w,h);
 for(let j=0;j<1250;j++){
  const x=n(w),y=floor(rnd()**2*64),a=2+n(53);
  r(x,y,a,1+n(2),y<14?[mint,foam,jade][n(3)]:y<32?[jade,mint,tide][n(3)]:[tide,jade][n(2)])
 }
 opaque();
 for(let j=0;j<66;j++){
  const x=n(w),a=5+n(40),y=130+n(390),s=(x-530)*.65;
  const g=c.createLinearGradient(x,0,x+s,y);g.addColorStop(0,j%5?'#bbfff724':'#b9ffef58');g.addColorStop(1,'#91fff800');
  c.fillStyle=g;c.beginPath();c.moveTo(x,0);c.lineTo(x+s,y);c.lineTo(x+s+a*2.8,y);c.lineTo(x+a,0);c.closePath();c.fill()
 }
 for(let k=0;k<2800;k++){
  const x=n(w),y=n(h);r(x,y,1+n(2),1,y<100?mint:y<172?jade:y<421?tide:sea);
  if(k%37===0)surf.push([x,y,n(6200)])
 }
 function weed(x,y,height,tint){
  for(let j=-2;j<=2;j++){
   const z=round(height*(.52+rnd()*.46));
   for(let i=0;i<z;i++){
    const u=x+sin(i*.119+j)*3+i*j*.18;
    r(u,y-i,2,2,tint);
    if(i%9===0)for(let a=0;a<9;a++)r(u+(i%18?1:-1)*a,y-i-a,3,1+4*sin(a*PI/9),tint)
   }
  }
 }
 for(let j=0;j<3;j++){
  const col=['#12678a','#0e5079','#103662'][j],v=260+j*36;
  for(let x=0;x<w;x+=8){
   const e=round(34+21*sin(x*.021+j)+sin(x*.052+j*5)*16+n(12));
   r(x,v-e,9,e+1,col);
   if(n(9)===0)weed(x,v-e+10,30+n(49),col);
   if(n(15)===0){
    const u=x+11,vv=v-e-29-n(36);r(x,vv,22,v-e-vv+14,col);oval(u,vv,11,11,col);r(u-1,vv-20,3,18,col);
    for(let j=0;j<4;j++)for(let k=-1;k<2;k++)r(u+k*6-1,vv+5+j*6,2,3,n(3)?tide:sand)
   }
  }
 }
 // Glass panels, radial braces and warm rivets of the outer shell.
 function domeX(u,z){return X+u*(.37+.63*sqrt(max(0,1-z*z)))}
 function archY(x){return 410-361*sqrt(max(0,1-((x-X)/495)**2))}
 for(let j=-5;j<=5;j++){
  const u=j*86;
  for(let k=0;k<352;k++){
   const b=1-k/352,x=domeX(u,b),v=54+k;
   if(v<archY(x))continue;
   r(x-4,v,9,1,reef);r(x-2,v,4,1,sea);r(x-1,v,1,1,j%2?jade:mint)
  }
 }
 for(let x=10;x<w-10;x++){
  const y=round(archY(x)),z=round((1-Math.pow(abs(x-X)/495,5))*55);
  r(x,y-3,1,12,navy);r(x,y-3,1,2,foam);r(x,y,1,3,jade);r(x,y+1,1,1,sky);r(x,y+6,1,1,tide);
  r(x,y+11,1,1,mint);r(x,y+z,1,3,sea);r(x,y+z+1,1,1,tide);
  if(x%26===14){oval(x,y+3,4,4,ink);oval(x,y+2,3,3,bronze);r(x-1,y,3,2,cream)}
 }
 for(let j=0;j<60;j++){
  const x=n(w),y=415+n(430);weed(x,y,31+n(64),j%2?reef:abyss);oval(x,y,24,14,navy);oval(x-7,y-8,11,8,reef)
 }
 function amethyst(x,y,size,kind){
  const p=[[rust,red,salmon,coral,cream],[plum,violet,orchid,pink,lilac],[reef,sea,tide,jade,foam]][kind];
  const s=size;
  if(live&&s>.6&&y>290)wall(x-8*s,y-6,16*s,5);
  oval(x,y,round(16*s),round(6*s),ink);oval(x-3,y-2,round(11*s),round(4*s),p[0]);
  for(let j=-3;j<=3;j++){
   const u=x+j*6*s,v=y-(14+n(21))*s;
   const len=v-y;
   for(let a=0;a<3;a++){
    const z=[6,4,2][a]*s,color=p[a];
    line(x-z/2,y,u-z/2,y+len*.52,color,z);
    line(u-z/2,y+len*.52,u-z/2,v,color,z);
    const d=j<0?-1:1;
    line(u-z/2,v+11*s,u-z/2+d*6*s,v+8*s,color,z);line(u-z/2+d*6*s,v+8*s,u-z/2+d*6*s,v+3*s,color,z)
   }
   oval(u,v+1,round(3*s),round(3*s),p[3]);r(u-1,v-1,2,2,p[4])
  }
  shine(x,y-16*s,round(s*31),p[3]+'53')
 }
 for(let j=0;j<47;j++){
  const x=n(w),y=414+n(408);
  if(x>45&&x<964&&y<762)continue;
  amethyst(x,y,.74+rnd()*.86,n(3))
 }
 for(let j=0;j<11;j++)bubble.push([n(w),188+n(48),100+n(95),n(3000)]);
 // Masonry with an inset rail, pressure relief holes and staggered tiles.
 function wallBand(x,y,a,d){
  box(x,y,a,d,ink);
  for(let k=0;k<d-4;k+=7)for(let j=0;j<a;j+=14){
   const u=x+j+((k/7)%2)*7;
   if(u>=x+a)continue;
   r(u,y+k,min(13,x+a-u),6,[plum,navy,'#293c70'][n(3)]);r(u,y+k,min(8,x+a-u),1,slate)
  }
  for(let k=10;k<a-14;k+=30){
   oval(x+k,y+10,6,6,ink);oval(x+k,y+10,5,5,slate);oval(x+k,y+10,4,4,navy);oval(x+k,y+10,2,2,tide);
   if(n(3)===0)bubble.push([x+k,y+d+16,15,n(2000)])
  }
  box(x-1,y+d-3,a+2,5,navy);r(x-1,y+d-3,a+2,2,sea);r(x+1,y+d,a,1,tide)
 }
 function floorField(x,y,a,b,type=0){
  const colors=type?[['#6f82a1','#597491','#486383'],['#7790a7','#6289a2','#6482a2']][type-1]:['#3d6187','#365b7c','#355279'];
  r(x,y,a,b,navy);
  for(let j=0;j<b;j+=8)for(let i=0;i<a;i+=16){
   const u=x+i,v=y+j;
   r(u,v,min(15,a-i),min(7,b-j),colors[n(3)]);r(u+1,v,min(12,a-i-1),1,type?mist:'#477296');
   r(u+1+n(7),v+3,2+n(5),1,type?slate:'#264971')
  }
 }
 function platform(a,b,u,v){
  const x=a*16,y=b*16,l=(u-a+1)*16,d=(v-b+1)*16;
  wallBand(x,y+d,l,21);box(x-3,y-1,l+6,d+3,navy);floorField(x,y,l,d);
  box(x-1,y+d-4,l+2,6,sea);r(x,y+d-4,l,2,mint);
  for(let j=0;j<l;j+=22)r(x+j,y+d-2,2,4,navy);
  for(let k of [0,l-2]){r(x+k,y,2,d,'#0d85a6');r(x+k,y,1,d,mint)}
  freeTiles(a,b,u,v)
 }
 function track(a,b,u,v){
  const x=a*16,y=b*16,A=16*(u-a+1),B=16*(v-b+1);
  floorField(x,y,A,B,1);
  const side=A>B;
  for(const j of [0,(side?B:A)-2]){
   const px=x+(side?0:j),py=y+(side?j:0);
   r(px,py,side?A:2,side?2:B,sand)
  }
 }
 function pipe(x,y,a,vertical=false,thick=12){
  const p=(i,j,w,h,col)=>vertical?r(x+j,y+i,h,w,col):r(x+i,y+j,w,h,col);
  p(0,-2,a,thick+4,ink);p(0,0,a,thick,rust);p(0,2,a,thick-6,bronze);p(0,3,a,2,cream);
  for(let k=2;k<a-5;k+=21){
   p(k,-3,6,thick+6,ink);p(k+1,-2,4,thick+4,copper);p(k+1,0,1,thick,cream)
  }
 }
 function viaduct(a,b,len,vertical=false){
  const x=a*16,y=b*16,l=len*16,d=48;
  const part=(p,q,a,b,col)=>vertical?r(x+q,y+p,b,a,col):r(x+p,y+q,a,b,col);
  freeTiles(a,b,a+(vertical?2:len-1),b+(vertical?len-1:2));
  part(0,-4,l,d+8,ink);part(0,0,l,d,plum);
  for(let j=0;j<l;j+=8){
   part(j,1,7,d-2,slate);part(j+1,4,1,d-6,mist);
   for(let s of [7,33]){part(j,s,7,8,reef);part(j+1,s+1,6,6,tide);part(j+2,s+2,5,2,mint)}
  }
  for(let k of [-4,d])pipe(x+(vertical?k:0),y+(vertical?0:k),l,vertical,7)
 }


 function eye(x,y,a,b,color,hot=true){
  oval(x,y,a+2,b+2,ink);oval(x,y,a+1,b+1,rust);oval(x,y-1,a,b,bronze);oval(x,y,a-1,b-1,gold);oval(x,y,a-2,b-2,oak);
  oval(x,y,a-3,b-3,color);r(x-a*.44,y-b*.45,round(a*.4),round(b*.24),white);
  if(hot)shine(x,y,a*2.6,color+'66')
 }
 function lantern(x,y,pole=true){
  if(pole){
   box(x-4,y-33,8,32,navy);r(x-3,y-33,3,30,sea);r(x-2,y-28,1,23,jade);
   box(x-6,y-6,12,5,oak);r(x-5,y-6,10,1,gold);y-=35
  }
  box(x-7,y-3,14,7,oak);
  oval(x,y-8,8,10,copper);oval(x,y-9,6,8,gold);r(x-3,y-13,4,10,cream);r(x-2,y-13,2,8,white);
  box(x-8,y-17,16,4,rust);r(x-7,y-17,14,2,sand);r(x-2,y-20,4,3,gold);
  box(x-7,y-3,14,5,rust);r(x-6,y-3,12,1,cream);shine(x,y-9,31,'#ffae498e')
 }
 function windowPane(x,y,a,b){
  box(x,y,a,b,oak);r(x+1,y+1,a-2,b-2,copper);r(x+2,y+2,a-4,b-4,gold);
  r(x+2,y+2,3,b-5,cream);r(x+2,y+2,a-4,2,white);r(x+floor(a/2),y+1,1,b-2,rust);r(x+1,y+floor(b/2),a-1,1,rust);
  box(x-1,y+b,a+2,3,plum);r(x-1,y+b,a+2,1,sand);shine(x+a/2,y+b/2,a*1.8,'#ffb24e55')
 }
 function stairs(x,y,a,b){
  box(x-3,y-3,a+6,b+6,ink);
  for(let k=0;k<b;k+=6){
   r(x,y+k,a,5,slate);r(x,y+k,a,2,mist);r(x+1,y+k,10,1,foam)
  }
  for(const u of [x-5,x+a-4]){box(u,y-5,8,b+9,navy);r(u,y-4,4,b+6,tide);r(u+1,y-4,2,b+6,mint)}
 }
 function radialDeck(x,y,a,b){
  for(const [d,col] of [[5,ink],[4,bronze],[3,cream],[2,navy],[-2,sea],[-3,tide],[-4,navy]])oval(x,y,a+d,b+d,col);
  for(let i=0;i<32;i++) {
   const k=i*PI/16,v=i%4===0?8:3;
   line(x+(a-3)*cos(k),y+(b-3)*sin(k),x+(a-3-v)*cos(k),y+(b-3-v)*sin(k),i%4===0?cream:mint,2)
  }
 }
 // The city's ironwork follows the old north-south avenue past the clock.
 // A broad lower quay connects the bell with the last few cottages.
 platform(17,14,45,20);platform(3,22,15,33);platform(47,22,59,33);
 platform(19,25,43,33);platform(14,36,41,46);platform(43,40,52,45);
 platform(5,37,11,41);
 track(17,18,45,19);track(23,17,25,20);track(37,17,39,20);
 track(5,28,57,30);track(7,25,9,33);track(53,25,55,33);
 track(23,25,25,33);track(37,25,39,33);track(30,29,32,33);
 track(17,42,41,44);track(30,36,32,45);track(23,36,25,42);track(37,36,39,43);
 track(7,37,9,41);
 for(const u of [23,37]){
  viaduct(u,21,4,true);viaduct(u,34,2,true)
 }
 for(const u of [16,44])viaduct(u,28,3);
 viaduct(7,34,3,true);viaduct(12,39,2);viaduct(42,42,1);
 viaduct(52,34,9,true);
 for(let u of [27,34]){pipe(u*16,327,68,true,15);pipe(u*16,532,48,true,15)}
 platform(29,34,33,35);stairs(478,539,52,42);
 // Bell loading spur and the left-hand coral grotto.
 track(43,42,51,44);track(11,39,15,41);track(3,31,8,32);
 for(const s of [-1,1]){
  const x=504+s*368;
  pipe(x-58,426,116,false,12);
  for(let u of [-40,40])pipe(x+u,404,33,true);
  const a=s<0?x+45:688;
  pipe(a,360,139);
  for(let v=0;v<3;v++)pipe(a+v*52,364,37,true,8)
 }
 radialDeck(504,662,72,53);
 // Compass rose in the station square, enamel set into a bronze ring.
 for(let j=0;j<16;j++){
  const k=j*PI/8,u=cos(k),v=sin(k);
  line(504+u*21,662+v*14,504+u*60,662+v*42,reef);
  if(j%4)oval(504+58*u,662+39*v,2,2,j%2?sea:sand);
  if(j%4===2){
   for(let i=-7;i<=7;i++)line(504+u*37,662+v*28,504+i*v,662-i*u,i<0?bronze:cream)
  }
 }
 for(let i=0;i<2;i++){
  const a=i?30:48,b=i?21:33;
  for(let j=0;j<360;j++){
   const k=j*PI/180;r(504+a*cos(k),662+b*sin(k),1,1,i?gold:tide)
  }
 }
 for(let j=0;j<4;j++){
  const a=j*PI/2;
  for(let k=-10;k<=10;k++)line(504+cos(a)*46,662+sin(a)*32,504+k*sin(a),662+k*cos(a),k<0?mint:tide)
 }
 eye(504,662,7,6,sky);
 for(const u of [334,450,558,682,790])eye(u,751,6,6,jade);
 // Glass relay towers on both sides of the lost civic avenue.
 function finial(x,y,c){
  box(x-6,y-29,12,27,plum);r(x-5,y-28,3,27,slate);r(x-2,y-28,4,24,navy);
  box(x-8,y-31,16,5,'#94464d');r(x-7,y-31,14,2,gold);
  for(let k=-13;k<=13;k++){
   const b=round((14-abs(k))*.55);
   r(x-b,y-47+k,2*b+1,1,ink);r(x-b+1,y-47+k,max(b*2-1,0),1,c);r(x-b+1,y-47+k,max(b*.8-1,0),1,white)
  }
  shine(x,y-46,30,c+'99')
 }
 // Fluted pressure tanks and copper stop valves carry the water around each station.
 function pump(u,y,side){
  wall(u-51,y-41,102,43);
  const x=u,v=y-53;
  radialDeck(x,y-6,59,13);
  for(let s of [-1,1]){
   const a=x+43*s;
   pipe(x+(s<0?-43:0),v-22,45);
   pipe(a-7,v-19,72,true,14);
   box(a-12,v-13,24,49,sea);r(a-10,v-11,5,45,jade);r(a-3,v-11,5,45,tide);r(a+6,v-11,6,45,reef);
   trimTank(a,v-13);trimTank(a,v+32);
   for(let i=0;i<5;i++)r(a-7,v+i*6,5,2,foam);
   eye(a,v+12,9,10,navy,false);
   box(a-6,v-32,12,9,oak);r(a-4,v-31,8,5,sand);
   eye(a,v-37,5,6,coral);
   bubble.push([a,v-46,80,n(1000)])
  }
  box(x-25,v-13,50,60,navy);r(x-23,v-8,46,52,slate);r(x-18,v-3,36,45,sea);
  for(let i=-1;i<=1;i++)windowPane(x+i*14-5,v+21,11,14);
  box(x-30,v+39,60,10,navy);r(x-29,v+40,58,3,sand);
  box(x-10,v-42,20,26,ink);r(x-8,v-41,16,24,copper);r(x-5,v-40,8,23,sand);
  eye(x,v,34,34,navy,false);
  for(let j=0;j<8;j++){
   const a=j*PI/4;oval(x+33*cos(a),v+33*sin(a),3,3,oak);oval(x+33*cos(a),v+33*sin(a),2,2,cream)
  }
  pistons.push([x,v,side]);stairs(x-23,y-4,46,10)
 }
 function trimTank(x,y){
  box(x-14,y,28,7,oak);r(x-13,y+1,26,3,bronze);r(x-8,y+1,6,3,cream)
 }
 // Enamel nameplates mark west and east even with the pumps stopped.
 function signalPlate(x,west){
  const y=350;
  wall(x-13,y+2,26,48);
  for(const s of [-1,1])pipe(x+s*9-3,y,44,true,7);
  box(x-15,y-11,30,33,oak);
  box(x-14,y-10,28,30,sand);box(x-12,y-8,24,26,navy);
  const glyph=west?['10001','10001','10101','10101','01010']:['11111','10000','11110','10000','11111'];
  for(let i=0;i<5;i++)for(let j=0;j<5;j++){
   if(glyph[i][j]==='1')r(x+j*3-7,y-2+i*3,3,3,cream)
  }
  for(let i of [-10,10])for(let j of [-6,15])r(x+i,y+j,2,2,copper)
 }
 signalPlate(64,true);signalPlate(944,false);
 pump(136,390,'west');pump(872,390,'east');
 // The astronomical clock is based on the Genesis harbour fountain.
 function clock(x,y){
  wall(x-45,y-84,90,86);radialDeck(x,y,58,11);
  box(x-34,y-113,68,109,plum);r(x-30,y-111,60,104,tide);r(x-22,y-99,44,90,reef);
  for(const s of [-1,1]){
   const u=x+s*35;
   box(u-5,y-93,10,91,rust);r(u-4,y-91,6,86,sand);r(u-4,y-89,2,82,cream);
   for(let j=0;j<3;j++){box(u-8,y-13-j*32,16,7,navy);r(u-6,y-12-j*32,12,2,gold)}
   windowPane(x+19*s-6,y-40,13,23);
   lantern(x+s*43,y-38,false)
  }
  box(x-8,y-45,16,34,ink);box(x-4,y-40,8,26,'#464671');r(x-1,y-41,2,22,gold);
  for(let i=0;i<41;i++){
   const a=round(42*sqrt(1-((i-40)/40)**2));
   const v=y-148+i;
   r(x-a-1,v,2*a+3,1,ink);r(x-a,v,2*a+1,1,sea);
   r(x-a*.77,v,a,1,tide);r(x-a*.51,v,a*.54,1,jade);
   for(let j=-2;j<=2;j++)r(x+a*j*.42,v,2,1,gold)
  }
  box(x-45,y-109,90,8,rust);r(x-44,y-108,88,3,gold);r(x-43,y-108,86,1,cream);
  eye(x,y-78,33,33,cream,true);
  oval(x,y-78,28,28,navy);oval(x,y-78,22,22,reef);
  for(let i=0;i<60;i++){
   const a=PI*i/30;
   if(i%5===0)line(x+22*cos(a),y-78+22*sin(a),x+26*cos(a),y-78+26*sin(a),cream,2);
   else r(x+26*cos(a),y-78+26*sin(a),1,1,sky)
  }
  box(x-6,y-152,12,6,oak);eye(x,y-155,6,6,mint);
  stairs(x-27,y-5,54,12)
 }
 clock(X,472);
 // Mooring cables lead to a brass sphere with a porthole and sealed hatch.
 function divingBell(x,y){
  wall(x-53,y-70,106,70);
  radialDeck(x,y-5,64,16);
  for(const s of [-1,1]){
   const u=x+s*47;
   box(u-5,y-132,10,128,navy);r(u-4,y-130,5,124,sea);r(u-3,y-128,2,124,mint);
   for(let j=0;j<4;j++)box(u-7,y-18-j*28,14,6,sand);
   line(u,y-133,x,y-121,rust,4);line(u,y-133,x,y-121,cream)
  }
  box(x-55,y-136,110,9,oak);r(x-54,y-135,108,4,bronze);r(x-50,y-135,98,1,cream);
  for(let j=-1;j<=1;j++)eye(x+j*45,y-131,8,8,navy,false);
  for(let k=0;k<7;k++)box(x-2+k%2,y-127+k*5,4,4,gold);
  eye(x,y-100,12,12,navy,false);
  for(let i=0;i<68;i++){
   const a=39*sqrt(max(0,1-((min(i,41)-41)/41)**2)),v=y-92+i;
   r(x-a-1,v,2*a+3,1,ink);r(x-a,v,2*a+1,1,rust);r(x-a*.87,v,a*1.45,1,bronze);r(x-a*.70,v,a*1.08,1,sand);
   r(x-a*.58,v,a*.23,1,gold);r(x-a*.48,v,a*.09,1,cream);
   if(i%13===4)for(let j=-3;j<=3;j++)r(x+j*a*.26,v,2,2,rust)
  }
  box(x-42,y-35,84,27,oak);
  for(let i=-3;i<=3;i++)box(x+11*i-3,y-32,7,22,i%2?bronze:rust);
  box(x-46,y-15,92,8,rust);r(x-45,y-14,90,3,gold);r(x-44,y-14,88,1,cream);
  eye(x,y-58,24,24,navy,false);oval(x,y-58,18,18,sea);oval(x-2,y-60,15,15,tide);oval(x-4,y-62,12,12,sky);
  r(x-11,y-64,10,2,foam);r(x-9,y-67,11,2,foam);r(x-6,y-70,5,2,white);
  for(let j=0;j<8;j++){const a=j*PI/4;oval(x+23*cos(a),y-58+23*sin(a),2,2,cream)}
  lantern(x-40,y-49,false);lantern(x+40,y-49,false);stairs(x-24,y-5,48,12);
  shine(x,y-58,39,'#6fefff80')
 }
 divingBell(744,678);
 // Draw old Genesis facades with reduced blue-hour colours and golden interiors.
 function relic(kind,x,y,a,b){
  const tile=tileCanvas(a,b),f=tile.getContext('2d');drawBuilding(f,kind,0,0,a,b);
  const image=f.getImageData(0,0,a,b),bytes=image.data;
  for(let j=0;j<bytes.length;j+=4){
   if(bytes[j+3]===0)continue;
   let R=bytes[j],G=bytes[j+1],B=bytes[j+2];
   if(G-R>39&&B-R>29&&B>114){
    if(j/4/a>b*.59){R=255;G=G>190?225:162;B=95}
    else {R=R*.48;G=G*.93;B=min(255,B*1.1)}
   }else{
    R=R*.7;G=G*.78+6;B=B*.87+21
   }
   bytes[j]=R;bytes[j+1]=G;bytes[j+2]=B
  }
  f.putImageData(image,0,0);c.drawImage(tile,x-a/2,y-b);
  wall(x-a*.44,y-b*.53,a*.88,b*.53);
  for(let s of [-1,1])shine(x+s*a*.29,y-b*.26,a*.24,'#ffab5476')
 }
 opaque();live=true;
 relic('lab',392,272,174,135);relic('arena',616,272,173,135);
 relic('lighthouse',759,352,73,123);
 relic('home',334,661,87,76);relic('shop',656,661,86,76);
 relic('home',436,590,78,68);relic('shop',574,590,78,68);
 relic('home',124,628,81,71);
 for(let k=0;k<2;k++){
  const u=392+k*224;
  for(let s of [-1,1]){
   const x=u+s*73;amethyst(x,269,.68,k);amethyst(x-s*23,272,.63,2)
  }
 }
 // The lab's doors and badge sit at the old scanner gate.
 box(377,228,30,38,ink);r(379,230,26,35,open?tide:plum);
 for(let j=0;j<2;j++){
  const x=380+13*j;
  if(open)r(x,230,11,35,reef);
  else{r(x,230,11,34,slate);r(x,231,11,16,navy);r(x+1,231,8,13,sea);r(x+1,233,4,9,mint)}
 }
 if(!open)for(let j=0;j<5;j++){
  r(380+j*5,249,5,7,oak);
  for(let k=0;k<7;k++)r(379+j*5+k*.4,249+k,3,1,gold)
 }
 for(const [x,y,s,k] of [[453,481,.94,0],[549,481,.95,1],[468,475,.7,2],[541,433,.55,0],[475,379,.61,1],
  [939,398,.84,2],[60,410,.9,0],[812,397,.7,1],[196,401,.8,1],[290,302,1,1],[714,289,1,0],
  [70,667,1.13,0],[168,673,.9,1],[275,688,.86,1],[666,721,.75,0],[406,739,.88,0],[603,743,.91,1],
  [842,733,.81,2],[933,525,1,0],[217,528,.87,2],[788,537,.8,1],[263,601,.84,2],[641,610,.61,2],[354,537,.8,0]])amethyst(x,y,s,k);
 for(let [x,y] of [[288,329],[720,329],[365,326],[419,326],[590,326],[644,326],[490,267],[518,267],[329,497],[677,497],[60,487],[948,495],[246,739],[659,740],[422,682],[589,682],[284,445],[726,445]]){
  lantern(x,y);wall(x-4,y-6,8,8)
 }
 finial(288,631,mint);finial(675,631,pink);wall(284,622,8,8);wall(671,622,8,8);
 for(const [x,y,a,color] of glow)light(x,y,a,color);
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){
  const k=x+','+y;
  if(!free.has(k)||props.has(k))blocked.add(k)
 }
 return {cv,W,H,open,decor:[],blocked,surf,bubble,pistons}
}
function drawUndersea(c,t,{pumps=[],found=false,done=false}={},map=world){
 const {round,floor,PI,sin,cos,sqrt,abs,min,max}=Math,r=pencil(c),ink='#0e193d',jade='#1ac4ab',mint='#77f8d8',sky='#68e6ff',gold='#ffd561',cream='#ffedbb',white='#fffde2';
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const z=round(a*sqrt(1-(j/(b+.25))**2));r(x-z,y+j,2*z+1,1,col)
  }
 }
 function glitter(x,y,a,col){
  r(x-a,y,2*a+1,1,col);r(x,y-a-1,1,2*a+3,col);r(x-1,y-1,3,3,col);r(x,y,1,1,white)
 }
 function glow(x,y,a,col){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');r(x-a,y-a,2*a,2*a,g)
 }
 // The bell's breathing cycle determines how wide its veil spreads.
 function jelly(x,y,size,tint,phase){
  const k=sin(phase),width=round(size*(1+.115*k)),height=round(size*(.8-.096*k));
  const v=round(y+9*cos(phase));
  glow(x,v,width*2.4,tint+'65');
  for(let j=-2;j<=2;j++){
   for(let i=0;i<18-(j%2)*3;i++){
    const px=x+j*width*.25+sin(i*.36+phase+j*.3)*width*.16;
    r(px,v+i*size*.095,1+j%2*j%2,2,i%5?tint:white)
   }
  }
  for(let j=0;j<height;j++){
   const n=round(sqrt(1-((j-height+.5)/height)**2)*width);
   r(x-n,v-height+j,2*n+1,1,j<height*.27?white:tint);
   if(n>2)r(x-n+2,v-height+j,2*n-4,1,tint+'a4')
  }
  for(let j=-4;j<=4;j++)r(x+j*width*.2-1,v-height*.21+1.4*cos(j),2,round(size*.24),white);
  r(x-.49*width,v-.63*height,width*.28,2,white)
 }
 for(const [x,y,a,tint] of [[118,117,24,'#ed9af4'],[215,222,17,'#74faea'],[808,173,21,'#e8a3f5'],[915,201,12,'#84f5e9'],[276,105,11,'#6bffd1'],[712,80,15,'#ed9af4'],[42,720,19,'#fb9ec4'],[935,650,24,'#92e5ff'],[273,784,10,'#82dffc']]){
  const phase=t/761+x;jelly(x+sin(phase*.54)*14,y,a,tint,phase)
 }
 for(const [x,y,z] of map.surf)if(y<140&&sin(t/391+z)>.55)glitter(x,y,1,mint);
 // A spotted ray crosses above the skylight, beating both fins in a slow wave.
 {
  const x=(t*.023+304)%1240-106,y=78+16*sin(t/1700);
  for(let j=0;j<54;j++)r(x-20-j,y+sin(j/11+t/570)*(j*.14),2,2,'#0c5473');
  for(let i=-27;i<=27;i++){
   const a=Math.max(0,1-abs(i-6)/26);
   const b=round((1-abs(i)/29)*7+a*a*(24+11*cos(t*.002+i*.036)));
   r(x+i,y-b,1,2*b+1,'#095275');
   if(b>8)r(x+i,y-b+4,1,2*(b-4)+1,'#116483')
  }
  oval(x+7,y,16,6,'#0e5676');
  for(const s of [-1,1]){
   r(x+22,y+s*4,9,2,'#0c5473');r(x+17,y+s*3,2,1,mint);
   for(let j=0;j<4;j++)r(x+j*4-4,y+s*(9+sin(j)*2),2,2,'#4facc0')
  }
 }
 for(let k=0;k<5;k++){
  const right=k%2===0,d=right?1:-1;
  const u=((t*(.017+k*.003)+k*294+98)%1190)-90,base=right?u:1008-u;
  for(let j=0;j<9;j++){
   const a=t/430+j*.73+k,x=base-d*j*10+sin(a*.32)*5;
   const y=50+k*19+(j%2?-1:1)*(3+j*1.8)+sin(a)*3+sin(t*.0007)*13;
   const color=k===1||k===3?'#075279':k===2?'#baf7e1':'#2c8ca4';
   if(y>132&&x>290&&x<720)continue;
   r(x-5,y-1,10,3,color);r(x-3,y-2,6,5,color);r(x-d*8,y-2+sin(a)*2,2,5,color);r(x-d*6,y-1,3,2,color);
   r(x+d*3,y-1,1,1,cream)
  }
 }
 for(const [x,y,length,p] of map.bubble){
  for(let j=0;j<4;j++){
   const d=(t/3560+p/3700+j*.25)%1;
   const u=x+sin(d*7+j)*6,v=y-d*length;
   r(u-2,v-1,1,3,mint);r(u+2,v-1,1,3,'#57c4d6');r(u-1,v-2,2,1,white);r(u-1,v+2,3,1,'#61d2db')
  }
 }
 // Pinwheel finds its bearing as soon as the pressure circuit closes.
 for(const [x,y,side] of map.pistons){
  const on=pumps.includes(side),speed=side==='west'?1:-1;
  const tint=on?mint:'#ff9763';
  for(let j=0;j<6;j++){
   const a=j*PI/3+(on?speed*t*.00128:0);
   for(let k=3;k<28;k++){
    const alpha=a+.54*(k/27)**2;
    r(x+k*cos(alpha)-3,y+k*sin(alpha)-3,6,6,on?'#25bfc1':'#a95154');
    r(x+k*cos(alpha+.15)-1,y+k*sin(alpha+.15)-1,2,2,tint)
   }
  }
  oval(x,y,11,11,ink);oval(x,y,9,9,tint);oval(x,y,7,7,on?'#139990':'#854454');
  if(on){
   for(let k=0;k<5;k++)r(x-6+k,y+k-1,2,2,white);
   for(let k=0;k<8;k++)r(x-2+k,y+3-k,2,2,white);
   glow(x,y,49,'#55ffde6d');
   for(const s of [-1,1]){
    const u=x+s*43;
    oval(u,y+12,6,7,mint);r(u-2,y+7,2,7,white);
    r(u-4,y-7+(t/51)%34,9,2,mint);glow(u,y+12,18,'#56fff395')
   }
  }else{r(x-1,y-5,3,6,cream);r(x-1,y+3,3,2,cream)}
 }
 // 11:59. With one pump, the seconds run backwards. The trickle returns.
 const cx=504,cy=394,active=pumps.length>0;
 for(let j=0;j<3;j++){
  const a=[-.005,-.105,done?t/960:active?-t/960:2.82][j]-PI*.5;
  for(let i=0;i<[13,20,25][j];i++)r(cx+cos(a)*i-1,cy+sin(a)*i-1,j===2?1:3,j===2?1:3,[gold,white,'#ff8568'][j])
 }
 oval(cx,cy,4,4,ink);oval(cx,cy,3,3,gold);
 const dx=active?sin(t/620)*8:0;
 for(let i=0;i<20;i++)r(cx+dx*i/20,433+i,2,2,gold);
 oval(cx+dx,453,6,6,ink);oval(cx+dx,453,5,5,active?mint:gold);
 if(active){
  glow(cx,cy,51,'#55e7fc6a');
  for(let j=0;j<24;j++){
   const d=(j/12+t/1280)%1,s=j<12?1:-1;
   r(cx+s*(10+d*35),471-16*sin(d*PI),2,3,d>.82?white:mint)
  }
 }
 if(map.open){
  glow(392,246,45,'#54fce9b2');
  for(let j=0;j<12;j++)r(381+j*2,266-(j*79+t/102)%33,1,5,mint);
  glitter(392,239,4,white)
 }
 if(done)for(let j=0;j<16;j++)glitter(392+sin(j*11+t/2000)*83,235-(j*37+t/41)%121,1+j%2,mint);
 if(!found){
  const x=72,y=522;glow(x,y,19,'#ffbb486a');
  oval(x-5,y,7,7,ink);oval(x-5,y,6,6,gold);oval(x-5,y,3,3,ink);
  r(x,y-1,11,4,ink);r(x,y-1,10,3,gold);r(x,y-1,10,1,white);
  for(let j=0;j<2;j++)r(x+4+j*4,y,2,5,gold);
  if(sin(t*.004)>.13)glitter(x-9,y-6,3,white)
 }
}
;

// ── deep.js ──
'use strict';
// Chapter 13 keeps the city memory separate from chapter-one state.
let deepPreview=false;
// Preserve the old centre of each map inside the wider neighbourhoods.
const deepOffsets={undersea:36,oldtown:22,archive:24};
const deepStops={undersea:[67,44],oldtown:[44,18],archive:[37,19]};
const inDeep=(id=scene)=>['undersea','oldtown','archive'].includes(id);
const deepMapPath=()=>progress.star.reply==='map';
const pumpOrder=(reply=progress.star.reply)=>reply==='map'?['west','east']:['east','west'];
const pumpNames={west:'West pump',east:'East pump'};
function newDeep(){
 return {arrived:false,met:false,pumps:[],lyra:false,record:false,won:false,done:false,found:false,letter:false,
  quietVersion:1,primed:false,reserve:false,aid:false,ferry:false,seals:[],rivals:[],drops:[],used:0}
}
function restoreDeep(data,ready,reply){
 const s=newDeep(),v=data.deep;
 if(!ready||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;
 const [first,second]=pumpOrder(reply),legacy=v.quietVersion==null;
 // Honour old pumps, the original rescue and a won battle independently.
 // No new reward or trainer victory is granted during migration.
 const pumps=Array.isArray(v.pumps)?v.pumps:[];
 s.primed=s.met&&(v.primed===true||legacy&&pumps.includes(first));
 s.reserve=s.met&&v.reserve===true;
 if(s.primed&&pumps.includes(first)){
  s.pumps=[first];s.lyra=v.lyra===true;
  s.aid=s.lyra&&(v.aid===true||legacy&&v.record===true);
  s.ferry=s.lyra&&(v.ferry===true||legacy&&v.record===true);
  s.record=s.aid&&s.ferry&&v.record===true;
  if(s.record&&pumps.includes(second))s.pumps.push(second)
 }
 if(s.pumps.length===2)s.seals=['west','east'].filter(k=>legacy&&v.won===true||Array.isArray(v.seals)&&v.seals.includes(k));
 s.won=s.seals.length===2&&v.won===true;s.done=s.won&&v.done===true;
 s.found=v.found===true;s.letter=s.found&&s.pumps.length>0&&v.letter===true;
 quietMinute.restore(s,v);
 return s
}
function deepChart(id){
 if(id==='archive')return maps.archive??=widenQuietCity(id,buildArchive());
 if(id==='oldtown')return maps.oldtown??=widenQuietCity(id,makeMemory());
 const open=progress.deep.pumps.length===2;
 return maps[open?'deepOn':'deepOff']??=widenQuietCity(id,buildUndersea(open))
}
function deepBeings(){
 const hosts=scene==='oldtown'?[{kind:'memoryLyra',skin:'lyra',x:39,y:16}]:scene==='undersea'?
  [{kind:'deepMarina',skin:'marina',x:69,y:37},{kind:'deepRiven',skin:'riven',x:81,y:29}]:[];
 return [...hosts,...quietMinute.people()]
}
function deepSites(){
 const s=progress.deep;
 const site=(kind,name,x,y,w,h,action='Check')=>({kind,name,x:x+deepOffsets[scene],y,w,h,action,type:'site'});
 if(scene==='archive')return [site('sealExit','The Undersea',13,22,90,18,'Leave'),
  {...site('abyss',s.won?'Heartstone':'Abyssalord',13,12,152,124,s.won?'Listen':'Meet'),type:'guardian'}];
 if(scene==='oldtown')return [
  site('goBack','Clock fountain',22,17,72,49,'Return'),
  site('oldBeacon','Lighthouse',33,14,48,80,'Signal'),
  site('oldArena','Arena',27,15,96,80,'Signal'),
  site('oldHome','Cottage',16,27,64,56,'Unlock'),
  site('oldMarket','Market',27,27,64,56,'Look')
 ];
 return [site('returnPod','Route 12',46,43,112,161,'Ascend'),
  site('westPump','West pump',8,25,112,107,'Repair'),site('eastPump','East pump',54,25,112,107,'Repair'),
  site('signalLab','Signal Archive',24,17,170,134,'Enter'),site('timeBell','Clock tower',31,30,110,147,'Rewind'),
  ...(s.done?[site('riftLine','Cinder Line',30,17,70,68,'Board')]:[]),
  ...(s.found?[]:[site('oldKey','A brass glint',4,32,20,19,'Pick up')])]
}
function deepGoal(){
 const s=progress.deep,m=deepMapPath(),goal=(target,title)=>({target,title});
 if(scene==='archive'&&s.seals.length<2)return !s.seals.includes('west')?goal('tapeWest','Play the west reel'):goal('tapeEast','Find the fourth pulse');
 if(scene==='archive')return s.done?goal('sealExit','Return to The Undersea'):goal('abyss',s.won?'Hear the heartbeat':'Face Abyssalord');
 if(scene==='oldtown'){
  if(!s.lyra)return goal('memoryLyra','Find Dr. Lyra');
  if(!s.aid&&(m||s.ferry))return goal('aidDesk','Pack the relief kits');
  if(!s.ferry)return goal('lastFerry','Board the last ferry');
  if(!s.record)return m?goal('oldBeacon','Light the beacon'):goal('oldArena','Power the arena');
  if(s.found&&!s.letter)return goal('oldHome','Open the cottage');
  return goal('goBack','Return to today')
 }
 if(!s.met)return m?goal('deepMarina','Find Marina'):goal('deepRiven','Check in with Riven');
 if(!s.primed)return m?goal('launchSlip','Free the lifeboat'):goal('gridCabin','Restart the grid');
 if(!s.pumps.length)return goal(pumpOrder()[0]+'Pump','Fix the '+pumpOrder()[0]+' pump');
 if(!s.record)return goal('timeBell','Rewind the clock');
 if(s.pumps.length===1)return goal(pumpOrder()[1]+'Pump','Fix the '+pumpOrder()[1]+' pump');
 if(!s.done)return goal('signalLab','Enter the archive');
 return goal('riftLine','Board the Cinder Line')
}
function deepLog(){
 const s=progress.deep,m=deepMapPath();
 return [[s.met,m?'Meet Marina by the clock':'Find Riven at the east gate'],
  [s.primed,m?'Release the lifeboat':'Restore backup power'],[s.pumps.length>0,'Restore the '+pumpOrder()[0]+' pump'],
  [s.lyra,'Visit Genesis at 11:59'],[s.aid&&s.ferry,'Help the clinic and the last ferry'],
  [s.record,m?'Light the evacuation beacon':'Restore the arena shelter'],
  [s.pumps.length===2,'Restore the '+pumpOrder()[1]+' pump'],[s.seals.length===2,'Archive recordings  ·  '+s.seals.length+'/2'],
  [s.done,'Hear the fourth knock'],[s.letter,'Extra  ·  The locked cottage']]
}
function previewDeep(){
 if(chartBeta)return;
 // Reuse a separate offline journey without copying any data into the saved slot.
 previewStar();starPreview=false;deepPreview=true;
 progress.roads.won.push(10);progress.roads.notes.push(10);progress.area='starfall';
 progress.star={...newStar(),arrived:true,met:true,keys:[...skyDials],plate:true,projected:true,tuned:['star','sun','moon'],won:true,reply:'map',done:true};
 place('starfall',67,46,'up');openPanel('deepIntro')
}
function startDeep(reply){
 if(!deepPreview||!previewMode||modal?.type!=='deepIntro'||!['map','warn'].includes(reply))return;
 progress.star.reply=reply;
 // Chapter preview starts at the descent. The saved crossing is untouched.
 progress.roads.won.push(11);progress.roads.trench={...newTrench(),step:9};
 progress.roads.active=11;progress.roads.back=false;
 placeRoad(true);divePearl(true)
}
function divePearl(east){
 if(!onRoad()||progress.roads.active!==11)return;
 if(!east){enterRegion('starfall',67,46,'up');toast('Starfall Isles  ·  Dawn Quay');return}
 if(!progress.roads.trench?.legacy&&progress.roads.trench?.step<9)return go(roadGoal().target);
 if(progress.roads.won.includes(11)&&progress.star.done){
  openPanel('dive',{started:now});
  if(City3.active()){
   landDeep();
   if(!reduced&&scene==='undersea')openPanel('deepArrival',{started:now})
  }
 }
}
function landDeep(){
 if(modal?.type!=='dive'||!onRoad()||progress.roads.active!==11)return;
 const s=progress.deep,first=!s.arrived;s.arrived=true;
 enterRegion('undersea',67,44,'up');
 toast(first?'Chapter 13  ·  The Quiet Minute':'The Undersea')
}
function deepGuide(who,lines){
 const q=deepGoal();talk(who,Array.isArray(lines)?lines:[lines],q.title,()=>go(q.target))
}
function jumpDeep(back=false){
 if(!progress.deep.pumps.length)return;
 openPanel('timeJump',{back,started:now})
}
function finishDeepView(){
 if(modal?.type==='glassRide')return quietMinute.land(modal.target);
 if(modal?.type==='timeJump')return finishJump();
 if(modal?.type==='deepArrival'||modal?.type==='clockArrival'){
  closePanel();City3.deepLanding?.();
  toast(scene==='oldtown'?'Old Genesis  ·  11:59 PM':scene==='undersea'?'The Undersea  ·  Today':'Signal Archive')
 }
}
function finishJump(){
 if(modal?.type!=='timeJump')return;
 const back=modal.back;
 if(back){enterRegion('undersea',67,30,'down');toast('The Undersea  ·  Today')}
 else{enterRegion('oldtown',44,18,'up');toast('A memory  ·  One minute to midnight')}
 if(!reduced&&City3.active())openPanel('clockArrival',{back,started:now})
}
function meetDeep(o){
 const m=deepMapPath(),s=progress.deep;
 switch(o.kind){
  case 'riftLine':if(s.done)takeRoad(12);return;
  case 'returnPod':return takeRoad(11,true,true);
  case 'deepMarina':case 'deepRiven':{
   const marina=o.kind==='deepMarina',who=marina?'marina':'riven';
   if(s.done&&marina)return openPanel('deepEnd');
   if(!s.met&&m!==marina)return deepGuide(who,m?'The diving bell landed right on target. Marina is waiting by the clock.':'The lab is sealed. Riven found a way round the lock at the east gate.');
   if(!s.met){
    s.met=true;remember();
    return deepGuide(who,m?['Lyra got your coordinates. She sent me down in the first bell. Look at the fountain. That’s our city, right down to the crack in the stone.','An empty lifeboat is caught in the west pump. Free it at the slipway and we can see the minute Genesis sank.']:['Your warning sealed the lab gates. We came down in the old service pod. Did you hear the knocking inside the hull?','The service cable ends at the grid cabin. Restore the backup line and we can use the east pump to reach 11:59.'])
   }
   if(!marina&&!s.found)return talk('riven',['There’s something glinting below the west pump. Could be the key to one of the old houses.'],'Search the shore',()=>go('oldKey'));
   return deepGuide(who,s.record?'You can still visit that minute at the clock. Whatever you saw there was saved in the stone.':'The clock can show us a minute from the past. Your city and '+playerPartner()+' will stay just as they are.')
  }
  case 'westPump':case 'eastPump':{
   const side=o.kind==='westPump'?'west':'east';
   if(!s.met)return deepGuide(m?'marina':'riven','The control lever is missing. Check in with the dive team first.');
   if(!s.primed)return deepGuide(m?'marina':'riven',m?'Free the boat at the slipway before opening the intake.':'The backup circuit needs two live fuses. Check the grid cabin.');
   if(side!==pumpOrder()[0]&&!s.record)return deepGuide('marina','This control panel has gone dark. We need the signal from the old city.');
   return openPump(side)
  }
  case 'oldKey':
   if(s.found)return;
   s.found=true;remember();
   return talk('riven',['The key has a tiny garden gate cut into its teeth. Try it on the cottage in the clock’s memory.'],s.pumps.length?'Find the clock':'Keep key',s.pumps.length?()=>go('timeBell'):closePanel);
  case 'timeBell':
   if(!s.pumps.length)return deepGuide('marina','The tower needs water pressure. Bring one of the pumps back online.');
   return jumpDeep();
  case 'goBack':return jumpDeep(true);
  case 'memoryLyra':
   if(!s.lyra){s.lyra=true;remember()}
   return deepGuide('lyra',s.record?'Thank you. The last boat is away. The fountain will take you home.':m?['You can see me? Then the glass kept a minute of our city. The evacuation boats are out there, but the lighthouse has gone dark.','Pack the clinic supplies. The last boat is still at the jetty. Once everyone is aboard, send the lighthouse signal.']:['I heard your warning through the lab door. The water is rising. If we shut that door we’ll cut power to the shelter.','Check the ferry manifest and take food from the clinic. Then we can use the arena relay to hold the shelter open.']);
  case 'oldBeacon':case 'oldArena':{
   const light=o.kind==='oldBeacon';
   if(!s.lyra)return deepGuide('lyra','Come to the lab. We have less than a minute.');
   if(light!==m)return deepGuide('lyra',light?'The lighthouse still has power. It’s the shelter we need.':'The shelter has a full battery. The boats at sea need our signal.');
   if(!s.aid||!s.ferry)return deepGuide('lyra','The last boat still needs supplies and a head count. There’s time to do both.');
   return quietMinute.signal(light)
  }
  case 'oldMarket':return talk('marina',['A chalkboard still hangs by the till. “Market closed. Take the fruit with you. There are blankets in the arena.”']);
  case 'oldHome':
   if(!s.found)return talk('riven',['There’s a garden gate carved into this lock. I saw the same shape on the west shore, back in the present.']);
   s.letter=true;remember();
   return talk('marina',['Inside is a postcard addressed to the next keeper. “We took the names of our streets with us. When the children asked where we were going, I said home.”','There’s a picture of the new Genesis on the back. My grandmother drew it on the boat.'],'Keep postcard',()=>go('goBack'));
  case 'signalLab':
   if(s.pumps.length<2)return deepGuide('marina','Both gauges need to be glowing before the archive can unseal.');
   return enterRegion('archive',37,19,'up');
  case 'sealExit':return enterRegion('undersea',60,18,'down');
  case 'abyss':
   if(s.done)return openPanel('deepEnd');
   if(s.won)return playPulse();
   if(s.seals.length<2)return deepGuide('marina','The two recorders are still running. Listen to the signals on both sides of the glass.');
   return talk('marina',['Abyssalord has kept this room dry all these years. You and '+playerPartner(true)+' will have to earn its trust.',lyraMoment(13),...(useHostArena()?['You can call Lyra’s Tideclaw once against Abyssalord. Listen for the knocks before you decide.']:[]),(useHostArena()?'Count three knocks, then Guard on the fourth. That opens its armour for two turns. Save a strong move for the opening.':'When the vault goes dark, guard against Trench Eclipse. Time it right and you’ll fully charge Scanner Overload.')],'Face Abyssalord',()=>quietMinute.battle())
 }
}
function endDeepBattle(won){
 if(scene!=='archive'||modal?.type!=='trainingBattle'||!modal.deep)return;
 closePanel();stageFade=now;
 if(won===true&&progress.deep.seals.length===2){progress.deep.won=true;remember();playPulse()}
 else toast('Check your team’s HP. Return to the glass to try again.');
 draw()
}
function playPulse(){openPanel('resonance',{started:now})}
function hearPulse(){
 if(modal?.type!=='resonance'||!progress.deep.won||scene!=='archive')return;
 talk('marina',['The fourth knock was Abyssalord. It was guiding the boats from below. Everyone made it out.','They built Genesis again on higher ground. And there’s something else. That sound underneath the knocking… it’s coming from a crack in the seabed.','The stone is warm. On its back is one word, written in Lyra’s hand. Emberdeep.'],'Keep the Heartstone',()=>{progress.deep.done=true;remember();openPanel('deepEnd')})
}
;

// ── deep-pump.js ──
'use strict';
// Ports use clockwise bits N,E,S,W. A tile is either a two-port pipe or a fixed plate.
const pumpRoutes={
 west:{path:[8,9,5,4,0,1,2,6,10,11],turn:[1,0,3,0,2,3,1,0,0,1,2,1,0,0,0,0]},
 east:{path:[4,0,1,5,9,8,12,13,14,10,6,2,3,7,11],turn:[0,3,1,1,2,1,0,1,1,2,1,1,3,1,0,0]}
};
const turnPipe=v=>((v<<1)&15)|(v>>3);
for(const board of Object.values(pumpRoutes)){
 const {path,turn}=board;
 board.target=Array(16).fill(0);
 path.forEach((cell,i)=>{
  const toward=other=>({[-4]:1,[1]:2,[4]:4,[-1]:8})[other-cell];
  board.target[cell]=(i?toward(path[i-1]):8)|(i+1<path.length?toward(path[i+1]):2)
 });
 board.tiles=board.target.map((tile,i)=>{for(let k=0;k<turn[i];k++)tile=turnPipe(tile);return tile})
}
function pipeFlow(d){
 const path=pumpRoutes[d.side].path,seen=[];
 let i=path[0],entry=8,spill=null;
 while(i>=0&&i<16&&!seen.includes(i)&&(d.tiles[i]&entry)){
  seen.push(i);
  const end=d.tiles[i]^entry;
  spill=[i,end];
  if(end===2&&i===path.at(-1)&&seen.length===path.length)return {seen,lit:true,spill:null};
  if((i%4===3&&end===2)||(i%4===0&&end===8))break;
  i+=({1:-4,2:1,4:4,8:-1})[end];entry=({1:4,2:8,4:1,8:2})[end]
 }
 return {seen,lit:false,spill}
}
function openPump(side){
 const s=progress.deep;
 if(scene!=='undersea'||!s.primed||!pumpRoutes[side]||side!==pumpOrder()[0]&&!s.record)return;
 const board=pumpRoutes[side];
 openPanel('pump',{side,tiles:[...board.tiles],focus:board.path[0],hint:-1,turns:0,keys:false,started:now})
}
function pumpInput(n){
 const d=modal;if(d?.type!=='pump'||d.finish!=null)return;
 const cfg=pumpRoutes[d.side];
 if(n==='reset')return openPump(d.side);
 if(n==='hint'){
  d.hint=cfg.path.find(k=>d.tiles[k]!==cfg.target[k])??-1;
  if(d.hint>=0){d.focus=d.hint;sayLive('Turn the highlighted pipe in row '+(1+Math.floor(d.hint/4))+', column '+(1+d.hint%4))}
  return
 }
 if(!d.tiles[n])return;
 d.focus=n;d.tiles[n]=turnPipe(d.tiles[n]);d.turns++;
 if(d.hint!==n||d.tiles[n]===cfg.target[n])d.hint=-1;
 if(!pipeFlow(d).lit)return;
 const s=progress.deep;
 d.repeat=s.pumps.includes(d.side);d.finish=now+(reduced?0:740);
 if(!d.repeat){
  s.pumps.push(d.side);remember();
  if(s.pumps.length===2)world=deepChart('undersea')
 }
 sayLive(pumpNames[d.side]+' working. '+s.pumps.length+' of two pumps.')
}
function deepKeys(k,dir){
 const t=modal?.type,enter=['e','enter',' '].includes(k),esc=k==='escape';
 if(t==='menu'&&k==='p'&&inDeep()&&progress.deep.letter){showPostcard();return true}
 if(t==='postcard'){if(esc||enter||k==='p')openPanel('menu');return true}
 if(t==='deepEnd'||t==='starEnd'){
  if(enter){if(t==='deepEnd')beginRift();else beginTrench()}
  else if(k==='m')openAtlas();else if(esc)closePanel();else if(k==='t')openPanel('title');
  return true
 }
 if(t==='pump'){
  const d=modal;
  if(esc){closePanel();return true}
  if(d.finish!=null)return true;
  if(dir){
   d.keys=true;const [dx,dy]=dirs[dir];
   for(let i=1;i<=4;i++){
    const a=(d.focus%4+dx*i+4)%4+4*((Math.floor(d.focus/4)+dy*i+4)%4);
    if(d.tiles[a]){d.focus=a;break}
   }
  }else if(enter){d.keys=true;pumpInput(d.focus)}
  else if(k==='h')pumpInput('hint');else if(k==='r')pumpInput('reset');
  return true
 }
 if(t==='deepIntro'){
  if(esc)openPanel('title');else if(k==='1'||k==='2')startDeep(k==='1'?'warn':'map');
  return true
 }
 if(['deepArrival','glassRide','clockArrival'].includes(t)){
  if(esc||enter)finishDeepView();return true
 }
 if(t==='dive'||t==='timeJump'||t==='resonance'){
  if(esc||enter)(t==='dive'?landDeep:t==='timeJump'?finishJump:hearPulse)();
  return true
 }
 return false
}
function pumpBoard(d,x,y,size,t){
 const cfg=pumpRoutes[d.side],flow=pipeFlow(d),cell=size/4,done=flow.lit;
 box(x-5,y-5,size+10,size+10,11,'#071a30','#4a6f8a',1.7);
 const L=x,R=x+size,A=y+(Math.floor(cfg.path[0]/4)+.5)*cell,B=y+(Math.floor(cfg.path.at(-1)/4)+.5)*cell;
 for(let k=0;k<16;k++){
  const u=x+(k%4+.5)*cell,v=y+(.5+Math.floor(k/4))*cell,mask=d.tiles[k],on=flow.seen.includes(k);
  const hint=d.hint===k,focused=d.keys&&d.focus===k,sel=hint||focused;
  const side=cell-3;
  box(u-side*.5,v-side*.5,side,side,6,on?'#145364':mask?'#23415b':'#102539',sel?gold:on?'#47aff1':mask?'#365a76':'#1e374b',sel?3:1);
  if(!mask){
   celestialGear(g,u,v,cell*.23,-t/3410);continue
  }
  const ports=[1,2,4,8].flatMap((b,i)=>mask&b?[i]:[]);
  const tip=(i,f)=>[u+Math.sin(i*Math.PI/2)*cell*f,v-Math.cos(i*Math.PI/2)*cell*f];
  g.save();g.lineCap='round';g.lineJoin='round';
  for(const [width,col] of [[.45,'#07152a'],[.385,'#bd8553'],[.31,'#ffdf91'],[.26,'#274965'],[.17,on?'#40fada':'#162841']]){
   g.beginPath();g.moveTo(...tip(ports[0],.49));g.quadraticCurveTo(u,v,...tip(ports[1],.49));
   g.strokeStyle=col;g.lineWidth=width*cell;g.stroke()
  }
  for(const a of ports){
   g.save();g.translate(u,v);g.rotate(a*Math.PI*.5);
   box(-cell*.227,-cell*.499,cell*.454,cell*.105,2,'#a97043','#3b323a',1);
   box(-cell*.18,-cell*.49,cell*.36,cell*.025,1,'#ffedb6');
   if(on)box(-cell*.069,-cell*.5,cell*.138,cell*.13,1,'#58ffe4');
   g.restore()
  }
  if(on){
   const order=flow.seen.indexOf(k),prev=flow.seen[order-1]??k-1,start=({1:1,'-1':3,4:2,'-4':0})[prev-k];
   const [a,b]=tip(start,.48),[p,q]=tip(ports.find(n=>n!==start),.48);
   const f=(t/830+.12*order)%1,z=1-f;
   disk(z*z*a+2*f*z*u+f*f*p,z*z*b+2*f*z*v+f*f*q,cell*.04,'#fbffed')
  }
  g.restore();
  for(let n of [-1,1])disk(u+n*cell*.343,v+n*cell*.343,cell*.031,'#86a7ac');
  if(hint){starHalo(g,u,v,cell*.5,'#ffcb6c5d');disk(u,v,cell*.23,gold,cream,1.5);text('↻',u,v,cell*.36,ink,'center',900)}
  if(!done)hit(u-cell/2,v-cell/2,cell,cell,'Pipe '+k,()=>pumpInput(k))
 }
 for(let [u,v,lit] of [[L-6,A,true],[R+6,B,done]]){
  const col=lit?aqua:'#ffa37b';
  disk(u,v,Math.min(14,cell*.2),col,ink,2);text('→',u,v,Math.min(19,cell*.31),ink,'center',900)
 }
}
function pumpScreen(d){
 if(d.type==='pump'&&d.finish!=null&&now>=d.finish)d.type='pumped';
 const wide=H<520&&W>=480,ok=d.type==='pumped';
 const {x,y,w,h,b,cx}=centered(wide?762:468,wide?460:639),side=Math.floor(wide?Math.min(w*.453,h-44):Math.min(w-68,h-223));
 const X=wide?x+31:cx-side*.5,Y=wide?y+(h-side)*.5:y+Math.min(111,(h-side)*.4);
 const l=wide?X+side+31:x+16,a=x+w-l-16,mid=l+a*.5;
 const flow=pipeFlow(d),q=deepGoal(),bh=wide?41:46,by=b-bh-17;
 const txt=ok?'Water is flowing':pumpNames[d.side];
 text('THE UNDERSEA   /   '+progress.deep.pumps.length+' OF 2',l,y+24,12,aqua,'left',800,a-33);
 text(txt,l,y+52,22,cream,'left',900,a-16);
 closeButton(x+w-28,y+26);
 text(flow.seen.length+' / '+pumpRoutes[d.side].path.length+' pipes linked',l,y+75,14,gold);
 pumpBoard(d,X,Y,side,reduced?0:now);
 const guide=wide?y+(h-bh-160)*.5+97:by-56;
 if(ok){
  text(progress.deep.pumps.length===2?'The archive door is open.':'The clock gives a single chime.',mid,guide,16,cream,'center',800,a);
  text('Solved in '+d.turns+' turns',mid,guide+25,14,dim,'center',600,a);
  button(l,by,a*.33-4,bh,'Explore',closePanel,'subtle');
  button(l+a*.33+4,by,a*.67-4,bh,q.title,()=>go(q.target))
 }else{
  text('Tap a pipe to turn it clockwise.',mid,guide,16,cream,'center',800,a);
  text(d.hint>=0?'Keep turning the gold tile until it clears.':'Link every pipe from left to right.',mid,guide+25,14,d.hint>=0?gold:aqua,'center',600,a);
  button(l,by,a*.43-4,bh,'Reset',()=>pumpInput('reset'),d.turns?'subtle':'off');
  button(l+a*.43+4,by,a*.57-4,bh,'Hint',()=>pumpInput('hint'),'gold')
 }
}
;

// ── deep-art.js ──
'use strict';
// Shoals at different depths pass behind the windows in the archive.
function glassFish(c,x,y,d,a,color,t){
 const r=pencil(c),tail=3+Math.sin(t/147)*2;
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(d*a,a);
 r(-6,-2,9,4,color);r(-4,-3,6,6,color);r(3,-1,2,2,color);
 r(-9,-tail,2,2*tail,color);r(-7,-2,2,4,color);r(-5,-4,3,1,color);
 r(1,-1,1,1,'#cefdfc');c.restore()
}
function trenchGlow(c,t){
 const r=pencil(c);
 for(let i=0;i<15;i++){
  const x=39+i*59,y=py(roadY(11,Math.floor(x/16)))+(i%2?-1:1)*(87+i%3*13);
  const shade=i%2?'#ff816d':'#9d86dd';
  for(let j=-3;j<4;j++){
   const h=17-3*Math.abs(j)+Math.sin(j+i)*4,v=y-h;
   r(x+3*j,y-h*.45,3,h*.45,shade);r(x+j*4,v,3,h*.65,shade);r(x+j*4,v,3,3,'#ffd4a2')
  }
  starDisc(c,x,y,9,4,'#712968','#f67796');starHalo(c,x,y-6,22,'#56ffe6bc');
  starDisc(c,x,y-6,5,5,'#86ffe7','#2da2cb');starBurst(c,x-1,y-8,2+2*Math.sin(i+t/480),'#fffce8');
  for(let k=0;k<3;k++)starDisc(c,x+8*Math.sin(t/357+i+k),y-15-(k*16+t/56)%46,1.6,1.6,null,'#a5ebffab');
  if(i%3===1)for(let k=0;k<4;k++)glassFish(c,x+Math.sin(i+t/1300)*18+11*k,y+28+Math.sin(i+k+t/545)*6,i%2?-1:1,.66,'#43dabfa0',t+k*450)
 }
}
function makeMemory(){
 const {W,H}=town,cv=tileCanvas(W*16,H*16),c=cv.getContext('2d'),r=pencil(c);
 c.drawImage(town.cv,0,0);r(0,0,cv.width,cv.height,'#30185894');
 for(const [u,v] of [[22,17],[17,15],[27,15],[16,27],[27,27],[33,14]]){
  const x=px(u),y=py(v);
  starHalo(c,x,y,87,'#ffb85d7d');
  for(let j=-1;j<=1;j+=2){
   r(x+j*14-1,y-25,3,12,'#ffce68');r(x+j*14-1,y-24,1,9,'#fffce3')
  }
 }
 for(let j=0;j<cv.height;j+=3)r(0,j,cv.width,1,'#cf8cfc25');
 return {...town,cv,blocked:new Set(town.blocked),decor:town.decor.map(d=>({...d}))}
}
function drawMemory(c,t){
 const s=progress.deep,m=deepMapPath(),x=px(m?33:27),y=py(m?14:15)-63,r=pencil(c);
 c.save();c.globalAlpha=.62;
 for(const [u,v,dir] of [[18,19,'right'],[25,18,'left'],[32,16,'left'],[15,28,'up'],[23,10,'down'],[22,24,'up']]){
  drawActor(c,'neighbour',px(u),py(v),dir,1,0);
  r(px(u)-8,py(v)-21+(t/80+u)%22,16,1,'#ffc380')
 }
 c.restore();
 if(s.record){
  starHalo(c,x,y,56,'#ffd37ec7');
  for(let i=0;i<3;i++){
   const q=(t/2100+i*.333)%1;
   starDisc(c,x,y,56*q,39*q,null,'rgba(255,228,162,'+(1-q)+')',1.5)
  }
  starBurst(c,x,y,13,'#ffffbf')
 }
 for(let i=0;i<210;i++){
  const u=(i*491+Math.sin(t/1350+i)*8)%736,v=592-(i*113+t/(51+i%6*6))%592;
  if(i%7)r(u,v,2,1,i%2?'#ffcf85':'#ffdfc2');else starBurst(c,u,v,2+Math.sin(t/493+i),'#fff3ab')
 }
 for(let i=0;i<3;i++){
  const radius=24+(i*11+t/134)%33;
  starDisc(c,px(22),py(17)-3,radius,radius*.37,null,'#ffeda989')
 }
}
function buildArchive(){
 const W=27,H=26,cv=tileCanvas(W*16,H*16),c=cv.getContext('2d'),blocked=new Set(),r=pencil(c);
 const dark='#081632',brass='#9e503b',light='#ffdb88',teal='#4aefd7',blue='#164571',rand=prng(812);
 const fill=c.createLinearGradient(0,0,0,370);
 for(const [p,col] of [[0,'#45d7d7'],[.4,'#0a4870'],[.62,'#0e1c43'],[1,'#05122e']])fill.addColorStop(p,col);
 r(0,0,432,416,fill);
 for(let i=-1;i<11;i++)for(let j=0;j<202;j+=2)r(i*52-j*.5,j,12+j*.045,2,'#a9faff1a');
 for(let i=0;i<54;i++){
  const u=i*8,v=77+Math.floor(rand()*88);
  r(u,v,9,208-v,'#11305a');r(u+2,v-5,5,6,'#11305a');
  for(let j=0;j<6;j++)if(rand()<.42)r(u+3,v+6+j*8,2,3,'#3bb2b6')
 }
 for(let i=-3;i<=3;i++){
  const x=216+i*65;
  for(let j=0;j<182;j++){
   const a=x+i*(j-154)*.101;
   r(a-7,j,14,1,dark);r(a-4,j,8,1,blue);r(a,j,2,1,light)
  }
 }
 for(let j=0;j<230;j++){
  const a=Math.floor(Math.sqrt(1-((j-82)/148)**2)*176);
  r(216-a,164+j,2*a,1,dark);
  if(a>10)r(224-a,164+j,2*a-16,1,j%8?'#174563':'#1d6980')
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dx=Math.abs(x-13),dy=Math.abs(y-16);
  if(y<11||y>22||dx>8||dx+dy>11||y<=12&&dx<4||y>20&&dx>3){blocked.add(x+','+y);continue}
  const a=x*16,b=y*16;
  r(a,b,16,16,'#0d2043');r(a+1,b+1,15,15,(x+y)%2?'#275575':'#2a6582');
  r(a+1,b+1,15,1,'#5992a3');r(a+2,b+2,2,2,'#93bcbd');
  if(dx===3&&y>=20)r(a+6,b,3,16,light)
 }
 const ring=(u,v,a,b,...paints)=>paints.forEach(([w,colour])=>starDisc(c,u,v,a-w,(a-w)*b/a,colour));
 ring(216,268,112,75,[0,dark],[4,brass],[6,light],[8,dark],[15,teal],[17,'#0d365f'],[58,'#28778a'],[63,light],[65,'#124067']);
 for(let j=0;j<64;j++){
  const a=j*Math.PI/32,s=Math.sin(a),u=Math.cos(a)*.667,h=j%4?99:92;
  skyLine(c,216+s*103,268+u*103,216+s*h,268+u*h,j%4?'#5b8a9e':light,2);
  if(j%4===0){
   const b=a+Math.PI*.5;skyLine(c,216+s*90,268+u*90,216+Math.sin(b)*90,268+Math.cos(b)*60,'#367098',1.6)
  }
 }
 for(let s of [-1,1]){
  for(let k=0;k<2;k++){
   const u=216+s*(109+k*41),v=188+k*66;
   for(let [dx,col] of [[18,dark],[15,brass],[12,light],[10,blue],[7,'#26afa9'],[4,teal]])r(u-dx,v-112,dx*2,112,col);
   for(let j of [0,11,86,95]){r(u-21,v-j,42,10,dark);r(u-19,v-j+2,38,6,brass);r(u-19,v-j+3,38,2,light)}
   starDisc(c,u,v-112,16,16,brass,dark,3);starDisc(c,u,v-112,11,11,'#0b3656',light,2);starBurst(c,u,v-112,7,teal)
  }
 }
 ring(216,102,93,93,[0,dark],[5,brass],[7,light],[9,'#724346'],[18,dark],[20,teal],[22,'#063555']);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12;
  starDisc(c,216+80*Math.sin(a),102+80*Math.cos(a),3,3,light,dark)
 }
 for(let j=0;j<8;j++)starDisc(c,216,202-4*j,66-j,12,[dark,brass,light,blue][j%4]);
 for(let j=0;j<6;j++){r(176,352+j*6,80,6,dark);r(177,352+j*6,78,4,j%2?'#336787':'#2e526e')}
 return {W,H,cv,blocked,decor:[],surf:[]}
}
function emberStone(c,x,y,a,t){
 c.save();c.translate(x,y);c.scale(a,a);
 starHalo(c,0,0,67+6*Math.sin(t/382),'#ff813db5');
 const pts=[[0,-40],[21,-16],[15,16],[0,34],[-21,12],[-16,-19]];
 pts.forEach(([x,y],i)=>{
  c.fillStyle=['#ff893c','#dd3560','#9f255b','#ef4554','#ffab47','#fff1a4'][i];
  c.beginPath();c.moveTo(-3,-6);c.lineTo(x,y);c.lineTo(...pts[(i+1)%6]);c.closePath();c.fill()
 });
 starBurst(c,-3,-6,10+Math.sin(t/250)*4,'#fff6c3');c.restore()
}
function drawArchive(c,t){
 const win=progress.deep.won;
 for(let i=0;i<15;i++)glassFish(c,(i*117+t/38)%478-23,34+i*53%86,1,.7+i%2*.3,'#10375cae',t+130*i);
 starHalo(c,216,102,76,win?'#fe8c66cd':'#3bf5ddbb');
 for(let k=0;k<33;k++){
  const x=216+Math.sin(k*5.17+t/1300)*62,y=161-(t/(14+k%12)+47*k)%108;
  starDisc(c,x,y,1+k%2,1+k%2,null,'#86ffef80')
 }
 const pic=images.Abyssalord;
 if(win)emberStone(c,216,112+Math.sin(t/348)*4,1.15,t);
 else if(pic?.width){
  const scale=Math.min(162/pic.width,134/pic.height),w=pic.width*scale,h=pic.height*scale;
  c.save();c.imageSmoothingEnabled=true;c.drawImage(pic,216-w*.5,171-h+Math.sin(t/456)*4,w,h);c.restore()
 }
 for(let k=0;k<3;k++){
  const q=(k/3+t/3600)%1;
  starDisc(c,216,268,93*q,62*q,null,'rgba(102,254,232,'+(1-q)*.55+')',2)
 }
 starBurst(c,216,268,11,'#9cffec')
}
;

// ── deep-film.js ──
'use strict';
function cityLens(x,y,w,h,t,echo=false){
 const map=deepChart(echo?'oldtown':'undersea').core;
 const scale=Math.max(w/map.cv.width,h/map.cv.height,Math.min(w/468,h/385));
 const ax=clamp(w/2-(echo?360:504)*scale,w-map.cv.width*scale,0);
 const ay=clamp(h*.5-(echo?232:258)*scale,h-map.cv.height*scale,0);
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x+ax,y+ay);g.scale(scale,scale);
 g.imageSmoothingEnabled=false;g.drawImage(map.cv,0,0);
 if(echo){drawMemory(g,t);clockFountain(g,px(22),py(16)-4,t)}
 else drawUndersea(g,t,progress.deep,map);
 g.restore()
}
function descent(w,h,t){
 const v=starEase(t/4790),drift=Math.min(t,4900),cx=w*.5,cy=h*(.235+v*.346),brass=deepMapPath();
 const r=pencil(g),rng=prng(388);
 const bg=g.createLinearGradient(0,-h*v*.7,0,h);
 for(let [q,col] of [[0,'#8affe8'],[.21,'#27aebe'],[.62,'#135482'],[1,'#051738']])bg.addColorStop(q,col);
 r(0,0,w,h,bg);
 for(let k=0;k<16;k++){
  const x=w*(rng()*1.5-.25);
  shape([[x,0],[x+6+rng()*43,0],[x-h*.29,h],[x-h*.43,h]],k%2?'#bcfff311':'#80fcef12')
 }
 for(let j=0;j<42;j++){
  const z=j%7,q=j%2?1:-1,dx=(w+128+(j*39+q*t/19)%(w+128))%(w+128);
  glassFish(g,dx-56,((j*97+z*51+1930-drift/11)%(h*1.2))-30,q,1+(j%3)*.58,j%3?'#16447088':'#42ded9a9',t+46*j)
 }
 // The top of the glass dome comes into view as the bell reaches the landing.
 const depth=starEase((t-1820)/2960),map=deepChart('undersea').core;
 const y=h*(1-depth*.32);
 g.save();g.globalAlpha=depth;g.imageSmoothingEnabled=false;
 const zoom=Math.max(w/794,h/836);g.translate(cx-504*zoom,y);g.scale(zoom,zoom);
 g.drawImage(map.cv,0,0);drawUndersea(g,t,progress.deep,map);g.restore();
 const scale=Math.min(w/364,h/337);
 g.save();g.translate(cx+Math.sin(t/886)*5,cy+Math.cos(t/324)*3);g.scale(scale,scale);
 const dark='#111934',rust=brass?'#924632':'#344f75',mid=brass?'#ed9047':'#6e97ae',hi=brass?'#ffd683':'#c5edee';
 const rivet=(x,y)=>{disk(x,y,3.5,rust,dark);disk(x-1,y-1,1.6,hi)};
 r(-5,-420,10,369,dark);r(-2,-420,3,369,mid);
 for(let i=0;i<44;i++)r(-4,-61-i*8+t/20%8,7,2,hi);
 disk(0,-65,13,dark,mid,5);disk(0,-65,8,null,hi,2);
 const lamp=brass?'#efffab':'#ff947a';
 for(const s of [-1,1]){
  shape([[s*36,42],[s*174,196],[s*39,204]],'#ffeda51c');
  box(s*55-9,-18,18,62,6,rust,dark,4);r(55*s-4,-14,6,46,mid);
  disk(s*47,37,12,mid,dark,3);disk(s*47,37,7,lamp);starHalo(g,s*47,37,35,'#ffd6819c')
 }
 box(-55,-57,110,112,brass?48:22,rust,dark,5);
 box(-50,-54,99,106,brass?46:19,mid);box(-42,-49,82,94,brass?40:16,hi);
 box(-28,-60,56,10,4,mid,dark,3);r(-25,-59,40,3,hi);
 for(let k=0;k<2;k++){
  box(-62+k*5,45+k*10,124-k*10,12,4,k?rust:mid,dark,3);
  r(-58+k*5,47+10*k,90-5*k,3,hi)
 }
 disk(0,-1,48,dark);disk(0,-1,45,mid);disk(0,-1,41,rust);
 disk(0,-1,37,'#103257',dark,3);disk(0,-1,34,'#328fab',aqua,2);
 for(let j=0;j<12;j++)rivet(42*Math.sin(j*Math.PI/6),42*Math.cos(j*Math.PI/6)-1);
 g.save();g.beginPath();g.arc(0,-1,33,0,Math.PI*2);g.clip();
 starHalo(g,0,4,37,'#5bfce6bd');g.scale(1.28,1.28);
 towns.drawLead(g,-17,10,'right',t);
 drawActor(g,'hero',0,12,'down',0,t);drawActor(g,'labGuide',16,10,'down',0,t);
 shape([[-17,10],[-4,-18],[4,-18],[-11,11]],'#ffffff3b');
 shape([[1,8],[15,-18],[18,-18],[5,8]],'#ffffff2f');g.restore();
 for(let k=0;k<27;k++){
  const dist=(t/5+k*37)%310,b=k%2?1:-1;
  disk((55+dist*.176+Math.sin(dist/19+k)*8)*b,51-dist,1+k%5,'#b9fffd22','#ceffffa0',1)
 }
 g.restore()
}
function rewindCity(w,h,t,back){
 const phase=starEase((t-340)/2320),k=back?1-phase:phase;
 const cx=w*.5,cy=h*.5,R=Math.min(w,h)*.38;
 cityLens(0,0,w,h,t,back);g.save();g.globalAlpha=phase;cityLens(0,0,w,h,t,!back);g.restore();
 const alpha=1-.48*phase;
 g.save();g.globalAlpha=alpha;g.translate(cx,cy);
 disk(0,0,R+4,'#0c1436b8','#d68752',3);disk(0,0,R,null,gold,2);disk(0,0,R*.85,null,aqua,1.25);
 for(let i=0;i<60;i++){
  const a=i*Math.PI/30;
  g.rotate(a);box(-1,-R*.976,i%5?1.4:3,i%5?5:R*.112,1,i%5?aqua:gold);g.rotate(-a)
 }
 for(const [n,angle,len] of [[4,-k*Math.PI*(2+1/360),.54],[2,-k*Math.PI*(6+1/30),.78]]){
  g.save();g.rotate(angle);box(-n,-len*R,2*n,R*(len+.15),n,n===4?cream:gold);g.restore()
 }
 disk(0,0,R*.067,gold);starHalo(g,0,0,R*.83,'#ffd3885c');
 g.restore()
}
function stoneFilm(w,h,t){
 const a=Math.min(w,h),x=w*.5,y=h*.48;
 const grad=g.createRadialGradient(x,y,0,x,y,a*.9);
 grad.addColorStop(0,'#792e56');grad.addColorStop(.48,'#152d57');grad.addColorStop(1,'#050e23');
 g.fillStyle=grad;g.fillRect(0,0,w,h);
 starField(g,0,0,w,h,t,87);
 for(let i=0;i<4;i++){
  const q=clamp((t-i*670)/2360,0,1);
  if(q===0||q===1)continue;
  g.save();g.globalAlpha=1-q;
  disk(x,y,a*q*.76,null,i<3?'#64feff':'#ffab49',i<3?2:6);g.restore()
 }
 const v=starEase((t-2180)/1510);
 g.save();g.globalAlpha=v;
 let last=[x,y];for(let n=1;n<=18;n++){
  const pt=[x+Math.sin(n*23.5)*a*.04,y+n*h*.032];
  skyLine(g,...last,...pt,'#fe6c58',7);skyLine(g,...last,...pt,'#fff1a0',2);last=pt
 }
 starHalo(g,x,h,a*.68,'#fa6f30b4');g.restore();
 emberStone(g,x,y+Math.cos(t/310)*3,a*(.0034+v*.0016),t)
}
function deepFilm(d){
 const dive=d.type==='dive',jump=d.type==='timeJump',t=reduced?5600:now-d.started;
 const h=Math.min(H-132,W*1.375),w=Math.min(W-12,h*1.83),x=(W-w)/2,y=(H-h)/2-15;
 g.fillStyle='#061532';g.fillRect(0,0,W,H);
 const lab=dive?'ROUTE 12     /     PEARL TRENCH':jump?'GENESIS     /     '+(d.back?'TODAY':'11:59 PM'):'SIGNAL ARCHIVE     /     THE FOURTH KNOCK';
 text(lab,W*.5,y*.5,14,aqua,'center',800,w-12);
 g.save();g.beginPath();g.roundRect(x,y,w,h,12);g.clip();g.translate(x,y);
 if(dive)descent(w,h,t);else if(jump)rewindCity(w,h,t,d.back);else stoneFilm(w,h,t);g.restore();
 const title=dive?(t>3350?'There’s a whole city down here.':deepMapPath()?'Marina’s diving bell':'Riven’s service pod'):jump?(d.back?'Back to the present':'One minute to midnight'):t<2110?'Three knocks from the shore.':'One answer from below.';
 text(title,W*.5,y+h+(H-y-h-46)*.49,Math.min(20,w*.061),cream,'center',800,w);
 const ready=t>=(dive?4710:jump?2640:3680);
 button(W*.5-112,H-58,224,43,ready?(dive?'Enter the city':jump?'Step through':'Listen'):'Skip scene',dive?landDeep:jump?finishJump:hearPulse,ready?'gold':'subtle')
}
function deepPanel(d){
 if(d.type==='pump'||d.type==='pumped')return pumpScreen(d);
 const intro=d.type==='deepIntro',wide=H<498&&W>=480;
 const {x,y,w,h,b,cx}=centered(wide?770:477,wide?436:657);
 const l=x+16+(wide?Math.floor(w*.43):0),a=x+w-l-16,mid=l+a*.5,t=reduced?0:now;
 const bh=wide?42:46,by=b-bh-17,sy=by-bh-87;
 text(intro?'CHAPTER 13   /   PREVIEW':'CHAPTER 13 COMPLETE',l,y+24,13,aqua,'left',800,a-32);
 text(intro?'The Quiet Minute':'The Heartstone',l,y+52,22,cream,'left',900,a-8);
 closeButton(x+w-27,y+26,intro?()=>openPanel('title'):closePanel);
 const ax=wide?x+15:l,ay=wide?y+15:y+75,aw=wide?l-ax-16:a,ah=wide?h-30:sy-ay-9;
 if(ah>16){
  g.save();g.beginPath();g.roundRect(ax,ay,aw,ah,12);g.clip();
  if(intro)cityLens(ax,ay,aw,ah,t);else{g.translate(ax,ay);stoneFilm(aw,ah,4700+t%20000)}
  g.restore()
 }
 if(intro){
  text('A city waits below the waves.',mid,sy+6,16,gold,'center',800,a);
  text('Which reply did you send Dr. Lyra?',mid,sy+30,14,cream,'center',700,a);
  text('This preview leaves your save untouched.',mid,sy+53,13,aqua,'center',700,a);
  button(l,by-bh-9,a,bh,'1   ·   Warn Lyra',()=>startDeep('warn'),'sea');
  button(l,by,a,bh,'2   ·   Send coordinates',()=>startDeep('map'))
 }else{
  text('The next signal leads to Emberdeep.',mid,sy+6,16,gold,'center',800,a);
  text(progress.deep.letter?'Marina’s postcard is in your journal.':progress.deep.found?'The brass key fits the old cottage.':'A brass key lies on the west shore.',mid,sy+30,14,cream,'center',600,a);
  text(progress.field.cleared.includes(12)?'Route 13   ·   Cinderfall Rift':'Defeat Riptalon to open Route 13.',mid,sy+53,13,aqua,'center',700,a);
  button(l,by-bh-9,a,bh,progress.field.cleared.includes(12)?'Board the Cinder Line':'Find Riptalon',beginRift);
  button(l,by,a*.48-4,bh,'Explore The Undersea',()=>enterRegion('undersea',60,18,'down'),'sea');
  button(l+a*.48+4,by,a*.52-4,bh,'Dive map',()=>openPanel('map'),'subtle')
 }
}

// A keepsake that can be opened again from the chapter journal.
function showPostcard(){
 if(inDeep()&&progress.deep.letter)openPanel('postcard')
}
function postcardPanel(){
 const wide=H<478&&W>=480;
 const {x,y,w,h,b}=centered(wide?765:477,wide?426:617);
 const l=x+16+(wide?Math.floor(w*.43):0),a=x+w-l-16,mid=l+a*.5;
 const ax=wide?x+15:l,ay=wide?y+15:y+68,aw=wide?l-ax-15:a,ah=wide?h-30:h-292;
 const t=reduced?0:now,back=()=>openPanel('menu');
 text('FROM THE OLD COTTAGE',l,y+23,12,aqua,'left',800,a-31);
 text('Marina’s postcard',l,y+47,20,cream,'left',900,a-10);closeButton(x+w-27,y+26,back);
 if(ah>24){
  box(ax,ay,aw,ah,7,'#ffedc4','#f1a15b',2);
  const z=Math.max((aw-18)/550,(ah-18)/440);
  g.save();g.beginPath();g.rect(ax+9,ay+9,aw-18,ah-18);g.clip();
  g.translate(ax+aw/2,ay+ah/2);g.scale(z,z);g.translate(-450,-257);
  g.imageSmoothingEnabled=false;g.drawImage(town.cv,0,0);
  clockFountain(g,px(22),py(16)-4,t);drawFerry(g,t);pencil(g)(0,0,736,592,'#ffae5747');
  g.restore();
  const u=ax+aw-36,v=ay+35;
  disk(u,v,22,'#ffedd7eb','#b24a40',2);disk(u,v,18,null,'#b24a40');
  starBurst(g,u,v,13,'#b24a40');disk(u,v,4,'#ffefc1');
  for(let i=0;i<3;i++)for(let j=0;j<47;j++)pencil(g)(u-j-13,v+9+i*4+Math.sin(j/5)*2,1,1,'#993838');
  box(ax+aw*.5-61,ay+ah-36,122,25,5,'#142743de');
  text('GENESIS CITY',ax+aw*.5,ay+ah-23,13,cream,'center',900,aw-28)
 }
 const ty=wide?y+66:b-210,bh=b-72-ty;
 box(l,ty,a,bh,6,'#ffedc8','#d48251',1.5);
 const letter=['To the next keeper,','We took the names of our streets','with us. When the children asked','where we were going, I said home.'];
 for(let i=0;i<4;i++)text(letter[i],l+14,ty+bh*(.18+i*.21),i?15:16,i?ink:'#9c3735','left',i?600:800,a-28);
 button(l,b-59,a,42,'Back to journal',back,'sea')
}
;

// ── kiln-land.js ──
'use strict';
// Emberdeep is suspended over the molten lake. A cell on a basalt island
// or a bridge is always safe, even if the towers are still venting steam.
const kilnTerrain=(()=>{
 const {sin,cos,PI,abs,max,min,floor,round,sqrt}=Math;
 const ink='#170f28',night='#251735',plum='#422342',smoke='#623648',slate='#514165',lilac='#806080',
  wine='#772d42',russet='#ab4435',copper='#dd6434',apricot='#ff9855',gold='#ffca62',cream='#fff49a',white='#fffada',
  sea='#174259',teal='#116879',patina='#1c9995',tide='#31ccae',foam='#8effdf',ice='#e6fffc',
  ruby='#be1e32',fire='#fc4727',magma='#ffa72f',red='#ff593b',orange='#ffa131';
 const brass=[wine,russet,copper,apricot,gold,cream],blue=[night,sea,teal,patina,tide,foam];
 function make(W,H,seed){
  const w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),random=prng(seed),n=k=>floor(random()*k);
  const sheet=c.createImageData(w,h),screen=new Uint32Array(sheet.data.buffer),rgba=new Uint8Array(4),pixel=new Uint32Array(rgba.buffer),palette={};
  const sparks=[],vents=[],glows=[],flows=[],shoals=[],gems=[],blocked=new Set(),safe=new Set();
  function r(x,y,a,b,color){
   const x0=max(0,round(x)),x1=min(w,round(x+a)),y0=max(0,round(y)),y1=min(h,round(y+b));
   if(x1<=x0||y1<=y0)return;
   if(!palette[color]){
    const k=parseInt(color.slice(1),16);
    rgba[0]=k>>16;rgba[1]=k>>8;rgba[2]=k;rgba[3]=255;
    palette[color]=pixel[0]
   }
   const col=palette[color];
   for(let v=y0;v<y1;v++)screen.fill(col,v*w+x0,v*w+x1)
  }
  function ellipse(x,y,a,b,col){
   b=round(b);
   for(let v=-b;v<=b;v++){const u=round(sqrt(1-(v/(b+.45))**2)*a);r(x-u,y+v,2*u+1,1,col)}
  }
  function line(x,y,X,Y,k,d=1){
   const len=max(1,abs(x-X),abs(y-Y));
   for(let j=0;j<=len;j++)r(x+(X-x)*j/len,y+(Y-y)*j/len,d,d,k)
  }
  function rect(x,y,a,b,col){r(x-1,y-1,a+2,b+2,ink);r(x,y,a,b,col)}
  function halo(x,y,a,col){glows.push([x,y,a,col])}
  function ring(x,y,a,b,fill,colors=brass){
   for(let [s,z] of [[3,ink],[2,colors[1]],[1,colors[4]],[0,colors[2]],[-1,colors[0]],[-2,ink],[-3,fill]])ellipse(x,y,a+s,b+s,z)
  }
  function beam(x,y,a,b=7,p=brass){
   rect(x,y,a,b,p[0]);r(x+1,y,a-2,b-2,p[2]);r(x+1,y+1,a-2,1,p[4]);
   r(x+4,y,round(a*.24),max(2,b-4),p[3]);r(x+5,y,2,b-3,p[5]);
   for(let u=8;u<a;u+=16){r(x+u,y+2,2,2,p[0]);r(x+u,y+2,1,1,p[5])}
  }
  function pillar(x,y,a,b,p=brass){
   rect(x,y,a,b,p[0]);r(x+1,y,a*.68,b,p[2]);r(x+2,y,a*.42,b,p[3]);
   r(x+a*.25,y,max(1,a*.13),b,p[5]);r(x+a*.62,y,a*.12,b,p[1]);r(x+a-2,y,1,b,p[3])
  }
  function rivet(x,y,a,fill){
   ellipse(x,y,a,a,ink);ellipse(x,y-1,a-1,a-1,copper);ellipse(x,y,a-2,a-2,gold);
   ellipse(x,y,a-3,a-3,fill);r(x-2,y-a+3,2,2,white)
  }
  function jewel(x,y,a,b,p=brass){
   for(let j=-b;j<=b;j++){
    const z=round((1-abs(j)/(b+.5))*a);
    r(x-z-2,y+j,2*z+5,1,ink);r(x-z,y+j,2*z+1,1,p[j<0?4:2]);
    r(x,y+j,z+1,1,p[j<0?3:1]);r(x-z+1,y+j,1,1,p[5])
   }
  }
  function rock(x,y,a,b,shade=false){
   const p=shade?[ink,night,plum,slate,lilac]:[wine,smoke,night,plum,russet];
   const d=floor(a*.28);
   for(let j=0;j<b;j++){
    const u=max(0,d-j),v=min(a,j>d?0:d-j),m=a-u-v;
    r(x+u,y+j,m,1,p[0]);r(x+u+1,y+j,m*.83,1,p[1]);r(x+u+2,y+j,m*.66,1,p[2]);
    if(j<d+3)r(x+u,y+j,m,1,p[3]);
    if(j===0||j<d)r(x+u,y+j,j?2:m,1,p[4])
   }
   r(x+4,y+d+4,2,max(1,b-d-8),p[3]);r(x+a-4,y+d+4,1,b*.46,p[4])
  }
  function lake(){
   const strata=['#ff8127','#f85325','#ed3a23','#e32f24','#c7212d','#b21d34','#a61a31'];
   for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=6){
    const x=i+(j%2?-3:0),y=j;
    const d=sin(i*.038+j*.041+1.5*cos(y*.072))*.6+sin(y*.087+sin(x*.028))*.7+sin(j*.031-i*.056)*.47;
    r(x,y,8,4,strata[min(6,max(0,floor(3+d*1.9)))])
   }
   for(let j=0;j<w*h/95;j++){
    const x=n(w),y=n(h),a=n(19)+2;
    r(x,y,a,1+n(2),[ruby,fire,copper,'#ff7626',orange][n(5)]);
    if(j%15===0){r(x-3,y+1,a*.7,2,magma);r(x,y+1,a*.34,1,cream);shoals.push([x,y,n(700)])}
   }
   for(let i=0;i<w*h/2900;i++){
    const x=n(w),y=n(h),a=6+n(16);
    ellipse(x,y,a+4,6,orange);ellipse(x,y-1,a+2,6,ruby);ellipse(x,y-2,a+1,6,wine);
    rock(x-a+1,y-6-n(7),a+4,7+n(5));rock(x+2,y-7,a,6);
    if(i%4===0)sparks.push([x,y,n(6400)])
   }
  }
  function falls(x,y,a,b,cold=false){
   const p=cold?[sea,teal,patina,tide,foam,ice]:[ruby,fire,'#ff7028',magma,gold,cream];
   rect(x-4,y,a+8,b,p[0]);
   for(let i=0;i<a;i+=2){
    const z=i<a*.15||i>a*.82?1:n(3)+2;
    r(x+i,y,3,b,p[z]);r(x+i,y+n(max(1,b>>1)),1,round(b*.44),p[z+1]);
    for(let j=0;j<7;j++)r(x+i,y+n(b),2,3+n(12),p[min(5,z+1)])
   }
   for(let j=0;j<12;j++)ellipse(x+n(a),y+b-n(7),4+n(8),3+n(6),p[2+n(4)]);
   flows.push([x,y,a,b,cold]);halo(x+a/2,y+b,a*1.26,cold?'#35ffff83':'#ffab327f')
  }
  // The ocean can still be seen through a fissure behind the far ridge.
  function horizon(){
   const edge=w/2;
   const bands=['#106e84','#199998','#1db3b0','#53c8bf','#77ddd6','#a3eee0','#c4e3c4','#ffe998','#ffb880','#fb8170','#df5363'];
   for(let y=0;y<160;y++){
    const k=min(10,floor(y/12));
    r(0,y,w,1,bands[k]);
    for(let j=0;j<6;j++)r(n(w),y,3+n(71),1,bands[min(10,k+1)])
   }
   for(let i=0;i<4;i++){
    const p=['#566c87','#4b4369','#42244a',night][i];
    for(let x=0;x<w;x+=4){
     const y=round(94+i*25+19*sin(x*.029+i)+16*sin(x*.01-i*.73)-n(10));
     r(x,y,4,228-y,p);if(i>=1&&n(7)===0)r(x,y-11,2,17,p)
    }
   }
   for(let j=0;j<2;j++)for(let x=-8;x<w;x+=9+n(12)){
    const a=13+n(29),b=floor((.06+.48*abs(x-edge)/edge)*160*(.56+n(57)/100))+(j?0:21+n(23));
    const p=j?night:plum;
    r(x,0,a,b,p);
    for(let z=0;z<a;z++){
     const u=floor((a-abs(a*.5-z)*2)*(.26+.036*n(2)));
     r(x+z,b,1,u,p);r(x+z,b+u,1,1,j?slate:smoke)
    }
    if(!n(5))jewel(x+6,b,4,14,blue)
   }
   for(let x=-12;x<w;){
    const a=18+n(43),b=45+n(97)+floor(44*abs(x-edge)/edge);
    rock(x,242-b,a,b,true);rock(x+4,204+n(10),a+11,38,true);
    x+=a-5
   }
   for(let x=-7;x<w;x+=13+n(22)){
    const y=219+n(18),a=14+n(26);
    rock(x,y,a,27+n(20));
    if(n(5)===1)r(x+2,y+12,2,9,fire)
   }
   for(let x of [34,275,686,947]){
    const y=x%2?125:143;
    falls(x,y,45,240-y);
    for(let j=0;j<3;j++)rock(x-16+n(50),y-18-n(13),12+n(24),19+n(9),true)
   }
   for(let x of [202,812])falls(x,95,27,173,true);
   for(let k of [97,353,677,923]){
    const y=120+n(40);
    for(let j=0;j<4;j++){
     const x=k+j*8-10,v=y+n(28)-18;
     r(x,v,8,250-v,plum);r(x+1,v,4,250-v,smoke);
     r(x-2,v,12,4,wine);r(x-1,v,10,1,apricot);
     for(let i=0;i<7;i++)r(x+2,v+9+i*7,3,2,n(2)?apricot:russet)
    }
   }
  }
  function tiles(a,b,u,v,unblock=true){
   for(let y=b;y<=v;y++)for(let x=a;x<=u;x++){
    const k=x+','+y;if(unblock)safe.add(k);else safe.delete(k)
   }
  }
  function wall(x,y,a,b){
   tiles(floor(x/16),floor(y/16),floor((x+a-1)/16),floor((y+b-1)/16),false)
  }
  function flag(X,Y,bright=false){
   const x=X*16,y=Y*16,p=bright?['#99605b','#9b6966','#aa7166','#a96a5a']:['#60405c','#624560','#664664','#583b57'];
   r(x,y,16,16,bright?smoke:plum);
   r(x,y,15,15,p[n(4)]);r(x+1,y,12,1,bright?'#db9769':'#926078');
   r(x+1+n(8),y+3+n(10),3+n(4),1,bright?'#8c5152':'#53354d');r(x+2,y+2,1,1,bright?apricot:lilac);
   if(!n(7))for(let j=0;j<3;j++)r(x+13-j*2,y+14-j*2,3,2,bright?smoke:plum)
  }
  // A bevelled rim follows the walk mask on each island.
  function island(a,b,u,v,d=2){
   const mask=(x,y)=>x>=a&&x<=u&&y>=b&&y<=v&&min(x-a,u-x)+min(y-b,v-y)>=d;
   for(let x=a;x<=u;x++){
    const x0=x*16,y0=(v+1-max(0,d-min(x-a,u-x)))*16;
    const z=13+n(17);
    ellipse(x0+6,y0+z,15,4,orange);rock(x0-2,y0-12,20,z+11);
    r(x0+1,y0+7,1,6,red);r(x0+13,y0+4,1,8,apricot)
   }
   for(let y=b;y<=v;y++)for(let x=a;x<=u;x++)if(mask(x,y)){
    const X=16*x,Y=16*y;
    flag(x,y);safe.add(x+','+y);
    if(!mask(x,y-1))beam(X,Y,16,5,blue);
    if(!mask(x,y+1)){beam(X,Y+13,16,7);r(X+8,Y+15,2,2,gold)}
    for(let k of [-1,1])if(!mask(x+k,y)){
     const z=k<0?X:X+13;
     r(z,Y,3,16,ink);r(z+1,Y,1,16,apricot);r(z+1,Y+5,1,3,gold)
    }
   }
  }
  function path(a,b,u,v){
   const side=u-a>v-b;
   for(let y=b;y<=v;y++)for(let x=a;x<=u;x++)if(safe.has(x+','+y)){
    flag(x,y,true);
    if(side&&(y===b||y===v))r(x*16,y*16+(y===b?0:14),16,1,apricot);
    if(!side&&(x===a||x===u))r(x*16+(x===a?0:14),y*16,1,16,apricot)
   }
  }
  function bridge(a,b,len,up=false){
   const x=16*a,y=16*b,l=len*16;
   tiles(a,b,a+(up?2:len-1),b+(up?len-1:2));
   const p=(i,j,A,B,col)=>up?r(x+j,y+i,B,A,col):r(x+i,y+j,A,B,col);
   p(0,-3,l,54,ink);p(0,0,l,48,night);
   for(let k=0;k<l;k+=8){
    p(k,1,7,46,slate);p(k,3,2,42,lilac);
    for(let q of [7,36]){p(k+1,q,5,4,ink);p(k+1,q,3,1,foam);p(k+1,q+2,4,1,teal)}
    for(let v of [15,27])p(k+4,v,1,6,plum)
   }
   for(let v of [-4,45]){
    p(0,v,l,7,ink);p(0,v+1,l,5,wine);p(0,v+2,l,2,apricot);
    for(let k=0;k<l;k+=16){p(k,v-1,5,9,ink);p(k+1,v,3,7,copper);p(k+1,v,2,4,gold)}
   }
  }
  function step(x,y,a,b){
   rect(x-a,y,2*a,b,ink);
   for(let j=0;j<b;j+=5){r(x-a,y+j,2*a,4,slate);r(x-a,y+j,2*a,1,lilac);r(x-a+4,y+j,12,1,apricot)}
   for(let k of [-a-3,a-2])pillar(x+k,y,6,b)
  }
  function lamp(x,y,high=22){
   wall(x-2,y-3,5,4);ellipse(x,y,8,3,plum);
   if(high){pillar(x-2,y-high,5,high);beam(x-6,y-4,13,4)}
   y-=high;
   ellipse(x,y-7,8,10,ink);ellipse(x,y-7,6,9,ruby);ellipse(x,y-7,5,7,gold);r(x-3,y-12,3,9,white);
   beam(x-7,y-16,15,4);r(x-2,y-19,5,4,apricot);beam(x-6,y-2,13,4);
   halo(x,y-7,31,'#ffab3387')
  }
  function window(x,y,a,b){
   rect(x-1,y-1,a+2,b+2,wine);r(x,y,a,b,orange);
   r(x+1,y+1,a*.72,b*.63,cream);r(x+2,y+1,a*.44,3,white);
   r(x+floor(a*.5),y,1,b,wine);r(x,y+floor(b*.42),a,1,wine);
   r(x-2,y+b,a+4,1,apricot);halo(x+a/2,y+b/2,a+6,'#ff954066')
  }

  function chimney(x,y,b){
   pillar(x-6,y-b,13,b);beam(x-9,y-b+8,19,5);beam(x-9,y-b-2,19,6,blue);
   r(x-7,y-b-2,15,2,ink);vents.push([x,y-b-2,n(4000)])
  }
  function roof(x,y,a,b,p){
   for(let j=0;j<b;j++){
    const z=round(a*(.14+.86*(2/PI)*Math.asin(min(1,1.4*j/b-.4)*.7+.3)));
    const v=round(max(3,z*.57+a*.43*sqrt(j/b)));
    r(x-v-2,y+j,v*2+5,1,ink);r(x-v,y+j,v*2+1,1,p[1]);
    r(x-v*.77,y+j,v*1.31,1,p[2]);r(x-v*.61,y+j,v*.63,1,p[3]);r(x-v*.48,y+j,v*.21,1,p[4]);
    for(let k=-3;k<=3;k++)r(x+v*k/3,y+j,2,1,k%2?brass[3]:brass[5]);
    if(j%9===8)r(x-v,y+j,2*v+1,1,p[0])
   }
   beam(x-a-3,y+b,a*2+7,8);beam(x-5,y-3,11,5);
   r(x-1,y-9,3,7,apricot);r(x,y-9,1,6,cream)
  }
  function hut(x,y,p,shop=false){
   wall(x-32,y-43,64,43);
   ellipse(x,y,39,6,plum);rect(x-31,y-38,62,36,smoke);
   for(let b=0;b<4;b++)for(let k=0;k<6;k++){
    const u=x-30+k*10,v=y-34+b*8;r(u,v,9,7,b%2?plum:smoke);r(u,v,8,1,lilac)
   }
   chimney(x+20,y-42,35);roof(x,y-74,34,31,p);
   for(let k of [-21,21]){window(x+k-6,y-28,12,17);pillar(x+k*1.42-2,y-35,5,35)}
   rect(x-9,y-23,18,23,night);r(x-7,y-21,14,20,russet);r(x-6,y-19,10,7,orange);
   r(x+3,y-8,3,2,gold);beam(x-32,y-4,65,5,p);
   if(shop)for(let i=0;i<9;i++){
    const u=x-31+i*7,k=i%2;
    rect(u,y-36,7,10,k?apricot:red);ellipse(u+3,y-26,3,3,k?cream:fire)
   }
   step(x,y-3,9,6)
  }
  function ore(x,y,sz,p){
   ellipse(x,y,sz+3,5,ink);ellipse(x,y,sz+1,3,p[0]);wall(x-sz*.51,y-4,sz,5);
   for(let k=-1;k<=1;k++){
    const b=round((.86+n(9)/10)*sz),a=round(.33*sz);
    for(let j=0;j<b;j++){
     const z=min(a,floor((b-j)*.68)),u=x+k*(sz*.43+j*.23),v=y-j;
     r(u-z-1,v,2*z+3,1,ink);r(u-z,v,2*z+1,1,p[2]);r(u-z,v,z+1,1,p[4]);
     if(z<a)r(u-z,v,z+1,1,p[5]);
     else{
      const q=round(j/b*z);
      r(u-z,v,1,1,p[3]);r(u+z-q,v,q,1,p[3]);
      if(j>4)r(u-z+q,v,1,1,p[5]);
      if(j<(u%3)+4)r(u-z,v,z,1,p[2])
     }
    }
    if(!k)gems.push([x,y-b+1])
   }
   for(let k=-2;k<=2;k++)jewel(x+round(k*sz*.38),y-1,1,2+abs(k),p);
   halo(x,y-sz,sz*2,p[4]+'4a')
  }
  function medallion(x,y,a,b){
   ring(x,y,a,b,night);
   for(let k=0;k<72;k++){
    const ang=k*PI/36,u=cos(ang),v=sin(ang)*b/a,q=k%3?7:12;
    line(x+u*(a-5),y+v*(a-5),x+u*(a-q),y+v*(a-q),k%3?russet:gold,2);
    if(k%6===0){
     const len=k%18? a*.57:a*.84;
     for(let j=-8;j<=8;j++)line(x+u*len,y+v*len,x+u*8-v*j,y+v*8+u*j,j<0?teal:tide);
     if(k%18)ellipse(x+u*a*.68,y+v*a*.68,2,2,apricot)
    }
   }
   ring(x,y,round(a*.27),round(b*.27),ruby);jewel(x,y,9,12)
  }
  function finish(){
   c.putImageData(sheet,0,0);
   for(const [x,y,a,k] of glows)starHalo(c,x,y,a,k);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!safe.has(x+','+y))blocked.add(x+','+y);
   return {cv,W,H,blocked,decor:[],surf:[],sparks,vents,flows,gems,shoals:shoals.filter(([x,y])=>y>212&&[ruby,fire,copper,'#ff7626',orange,magma,cream].some(k=>screen[y*w+x]===palette[k]))}
  }
  return {W,H,c,r,ellipse,line,rect,halo,ring,beam,pillar,rivet,jewel,rock,lake,falls,horizon,tiles,wall,flag,island,path,bridge,step,lamp,window,chimney,roof,hut,ore,medallion,finish,n}
 }
 function district(){
  const {r,ellipse,line,rect,halo,ring,beam,pillar,rivet,jewel,rock,lake,falls,horizon,wall,island,path,bridge,step,lamp,window,chimney,roof,hut,ore,medallion,finish,n}=make(65,53,630984);
  lake();horizon();
  // Basalt spires at the rim catch the orange light from below.
  for(let j=-1;j<=1;j+=2){
   const x=j<0?0:1040;
   for(let y=338;y<861;y+=23){
    const a=16+n(32);rock(j<0?-6:x-a,y-30-n(60),a,99,true);
    if(!n(3))ore(x-j*11,y-16,13+n(16),blue)
   }
  }
  for(let x=0;x<1040;x+=17+n(18)){
   const b=16+n(41);
   rock(x,860-b,36,b,true);if(n(3)===0)ore(x+8,867-b,b*.32,blue)
  }
  // Broad circular tanks below each tower, fed by fissures in the seabed.
  for(let u of [152,888]){
   ring(u,316,118,59,teal,blue);ellipse(u,311,108,47,patina);
   for(let j=0;j<260;j++){
    const x=n(181)-90,y=n(76)-38;
    if(x*x/9900+y*y/2050>1)continue;
    r(x+u,y+312,2+n(11),1,n(3)?tide:foam)
   }
   falls(u-95,284,20,29,true);falls(u+72,284,19,29,true);
   for(let k of [-1,1]){
    const v=u+k*79;
    pillar(v-9,267,18,82,blue);beam(v-15,269,30,8);rivetedPipe(v,264,u,0);rivet(v,267,10,tide)
   }
  }
  function rivetedPipe(x,y,to,L=14){
   const left=min(x,to),d=abs(x-to);beam(left,y,d,L||11);
   for(let k=0;k<d-6;k+=29){pillar(left+k,y-2,7,(L||11)+4);r(left+k+1,y+4,3,3,cream)}
  }
  for(let side of [-1,1]){
   const x=520+side*177;
   pillar(x-6,243,13,237);pillar(x+15,231,9,248,blue);
   for(let j=0;j<9;j++){beam(x-9,244+j*25,20,8);beam(x+12,234+j*25,14,5)}
   rivetedPipe(x,290,x+side*111);rivetedPipe(x,313,x+side*111,10);
   for(let k of [28,77])pillar(x+side*k,285,12,47);
   for(let j=0;j<5;j++){
    const u=x+side*(54+j*7);
    r(u,342,3,71,night);r(u+1,351,1,42,apricot)
   }
   beam(x+side*68-20,378,40,14,blue);beam(x+side*68-25,391,50,5);
   for(let k of [-14,0,14])rivet(x+side*68+k,385,5,gold)
  }
  island(21,13,43,19);island(3,20,15,30);island(49,20,61,30);
  island(21,24,43,33);island(3,36,14,44);
  island(18,37,46,47);island(49,33,60,40);
  path(24,16,40,18);path(23,17,25,19);path(39,17,41,19);
  for(let x of [9,55]){path(x-1,23,x+1,30);path(x-4,26,x+4,28)}
  path(23,26,25,33);path(39,26,41,33);path(21,30,43,32);path(31,30,33,33);
  path(4,40,14,42);path(8,36,10,40);path(18,40,33,42);path(31,37,33,46);path(33,44,45,46);
  path(49,35,57,37);path(54,33,56,40);
  for(let x of [23,39]){
   bridge(x,19,7,true);bridge(x,33,6,true);
   step(x*16+24,391,23,19)
  }
  bridge(14,26,9);bridge(42,26,9);
  bridge(8,30,8,true);bridge(54,30,5,true);
  bridge(13,40,7);bridge(46,37,6);
  bridge(31,33,6,true);
  medallion(520,690,67,45);
  // A short flight of steps leads to the gate. The central hub holds the seal.
  function gate(x,y){
   wall(x-98,y-91,196,92);
   ellipse(x,y-1,101,10,night);rect(x-96,y-65,192,64,plum);
   for(let j=0;j<6;j++){
    const u=x-80+j*31;
    pillar(u-10,y-60,21,56,blue);window(u-6,y-52,12,37)
   }
   for(let s of [-1,1]){
    const u=x+s*76;
    chimney(u-7,y-39,103);chimney(u+11,y-41,89);pillar(u-14,y-74,29,72);
    for(let v of [-82,-67,-15])beam(u-18,y+v,36,10,blue);
    rect(u-9,y-58,18,40,night);
    for(let k=0;k<6;k++){r(u-6,y-55+k*6,12,3,ruby);r(u-4,y-55+k*6,8,2,k%2?orange:red)}
    rivet(u,y-73,10,foam);
    line(x,y-130,u,y-77,ink,6);line(x+1,y-131,u+1,y-78,apricot,2)
   }
   ring(x,y-65,59,58,night);rect(x-58,y-61,117,61,night);
   roof(x,y-144,57,43,blue);jewel(x,y-150,7,11);halo(x,y-150,32,'#ff9f3e7c');
   for(let s of [-1,1]){
    const u=x+44*s;
    pillar(u-8,y-92,17,84);beam(u-12,y-89,25,9);beam(u-13,y-14,27,10);
    for(let j=0;j<4;j++)r(u-3,y-71+13*j,7,8,night);
    lamp(u,y-25,5)
   }
   rect(x-29,y-57,59,56,ink);ring(x,y-60,33,32,plum);
   for(let i=-26;i<=26;i++){
    const b=round(53+24*sqrt(1-(i/26)**2));
    r(x+i,y-b,1,b,i%6===0?night:abs(i)<=1?ink:i%3===0?smoke:slate)
   }
   for(let j=0;j<2;j++)beam(x-26,y-43+j*28,53,5);
   for(let j=0;j<17;j++){
    const a=PI*j/16;
    rivet(round(x-31*cos(a)),round(y-60-30*sin(a)),4,j%2?orange:cream)
   }
   ring(x,y-41,17,17,night);jewel(x,y-41,8,13);
   ring(x,y-97,14,14,night);jewel(x,y-97,5,9,blue);
   step(x,y-6,30,16)
  }
  gate(520,250);
  // Copper cooling horns with glazed condenser fins on either side.
  function tower(x,y,s){
   wall(x-55,y-59,110,60);
   ring(x,y-5,61,11,smoke);ring(x,y-11,52,10,night);
   for(let k of [-1,1]){
    const u=x+k*44;
    pillar(u-10,y-84,21,67,blue);
    for(let j=0;j<4;j++){
     beam(u-14,y-90+j*22,29,6);r(u-8,y-82+j*22,5,9,foam)
    }
    chimney(u,y-84,27);
    lamp(u,y-13,3)
   }
   for(let j=0;j<115;j++){
    const v=y-133+j,a=floor(21+16*((j-44)/58)**2);
    r(x-a-2,v,a*2+5,1,ink);r(x-a,v,2*a+1,1,sea);r(x-a*.87,v,a*1.49,1,teal);
    r(x-a*.71,v,a*.91,1,patina);r(x-a*.54,v,a*.27,1,tide);
    for(let k=-2;k<=2;k++){
     const u=x+k*a*.41;r(u-2,v,5,1,ink);r(u-1,v,3,1,copper);r(u-1,v,1,1,cream)
    }
   }
   ring(x,y-128,35,9,ink);ellipse(x,y-130,29,5,fire);ellipse(x,y-130,25,3,orange);
   beam(x-35,y-121,71,7);beam(x-28,y-95,57,7);beam(x-36,y-25,73,8);beam(x-43,y-17,87,8,blue);
   ring(x,y-59,34,34,night);
   for(let j=0;j<12;j++){const a=j*PI/6;rivet(round(x+31*cos(a)),round(y-59+31*sin(a)),4,cream)}
   const glyph=s<0?['10001','10001','10101','10101','01010']:['11111','10000','11110','10000','11111'];
   const u=x+s*66;
   wall(u-7,y-8,14,10);
   pillar(u-4,y-45,9,45);rect(u-13,y-52,27,30,apricot);rect(u-11,y-50,23,26,night);
   for(let j=0;j<5;j++)for(let k=0;k<5;k++)if(glyph[j][k]==='1')r(u-7+k*3,y-44+j*3,3,3,cream);
   step(x,y-8,25,12)
  }
  tower(152,378,-1);tower(888,378,1);
  // Open belfry. The polished bell is drawn in the motion pass.
  function belfry(x,y){
   wall(x-52,y-85,104,86);
   ring(x,y-3,61,10,ink);beam(x-60,y-12,121,9);beam(x-56,y-22,113,9,blue);
   rect(x-43,y-92,87,69,night);
   for(let j=-3;j<=3;j++)pillar(x+j*12-2,y-92,5,68,blue);
   for(let s of [-1,1]){
    const u=x+s*44;
    pillar(u-7,y-105,15,85);beam(u-11,y-33,23,11);beam(u-10,y-80,21,9);
    rect(u-4,y-68,9,28,sea);r(u-2,y-67,5,25,tide);r(u-2,y-66,2,22,foam);
    lamp(u+s*9,y-51,0);
    for(let j=0;j<9;j++)r(x+s*(56-j*2),y-114-j*2,3,21,copper)
   }
   beam(x-60,y-103,121,11,blue);roof(x,y-143,53,39,blue);jewel(x,y-149,5,9);
   ring(x,y-102,13,13,night);jewel(x,y-102,6,9);
   step(x,y-12,28,21)
  }
  belfry(520,474);
  function hoist(x,y){
   wall(x-51,y-79,102,80);
   rect(x-49,y-20,99,20,smoke);rect(x-35,y-78,71,62,night);
   for(let side of [-1,1]){
    const u=x+side*43;
    pillar(u-5,y-130,11,120,blue);
    for(let j=0;j<6;j++)beam(u-8,y-122+20*j,17,8);
    line(u,y-124,x,y-96,ink,4);line(u+1,y-125,x+1,y-97,gold,1);
    for(let j=0;j<=15;j++){rect(x+side*22-2,y-120+j*5,5,4,j%2?copper:gold)}
   }
   beam(x-53,y-131,106,11);beam(x-50,y-140,100,8,blue);
   for(let j=-1;j<2;j++)rivet(x+41*j,y-124,11,night);
   beam(x-36,y-83,73,9);roof(x,y-108,33,24,brass);
   for(let k=-2;k<=2;k++)window(x+12*k-5,y-71,10,26);
   beam(x-37,y-43,75,9,blue);
   for(let i=-3;i<=3;i++)pillar(x+i*10-2,y-33,6,16);
   for(let i=-1;i<2;i++)for(let j=0;j<5;j++)r(x+i*8-3,y-11+j,4,2,i?copper:gold);
   for(let s of [-1,1])lamp(x+40*s,y-14,12);
   step(x,y-10,25,19)
  }
  hoist(696,714);
  hut(199,620,blue,true);hut(340,635,brass);hut(613,630,blue,true);hut(934,561,brass);
  for(let [x,y,b,k] of [[55,677,13,0],[82,618,21,1],[210,683,19,1],[335,733,21,1],[392,732,15,0],
    [746,755,21,1],[624,745,15,1],[939,617,17,1],[809,625,18,0],[231,471,16,0],[81,472,23,1],
    [809,463,20,1],[945,463,19,0],[362,490,14,1],[677,486,20,1],[580,414,13,0],[446,413,16,1],
    [361,244,16,0],[677,236,18,1],[431,311,13,1],[609,313,14,1]])ore(x,y,b,k?blue:brass);
  for(let [x,y] of [[350,301],[689,301],[437,282],[601,282],[225,410],[812,408],
    [360,458],[678,458],[439,511],[600,512],[315,675],[455,613],[578,614],[791,541],[944,597],[79,645],[419,735],[579,737]])lamp(x,y);
  // Brass kegs bound for the market.
  for(let [x,y] of [[373,625],[391,626],[374,608],[81,681],[813,541],[924,613],[119,684],[202,477],[934,475],[719,760],[682,760]]){
   wall(x-6,y-10,12,11);pillar(x-8,y-20,16,20);beam(x-9,y-7,19,4,blue);
   ellipse(x,y-19,9,4,ink);ellipse(x,y-20,8,3,apricot);ellipse(x,y-20,5,2,wine);r(x-1,y-20,5,1,copper)
  }
  return finish()
 }
 function chamber(){
  const {r,ellipse,line,rect,halo,ring,beam,pillar,rivet,jewel,rock,lake,falls,tiles,wall,flag,step,chimney,ore,medallion,finish,n}=make(27,26,8853);
  lake();
  for(let x=-12;x<432;x+=16+n(15)){
   const height=124+n(65);rock(x,186-height,39,height,true);r(x,0,35,48,plum)
  }
  for(let x=-4;x<432;x+=9+n(13)){
   const height=25+n(37);r(x,0,24,height,night);ellipse(x+12,height,12,7,night)
  }
  // Hot and cold spillways keep the cast suspended above molten rock.
  for(let s of [-1,1]){
   const u=216+s*148;
   falls(u-25,53,50,158);beam(u-32,28,65,17);beam(u-32,45,65,9,blue);
   falls(206+s*193,118,22,124,true);
   for(let x of [u-33,u+33]){
    pillar(x-6,42,13,167,blue);
    for(let j=0;j<5;j++)beam(x-9,60+j*31,19,6)
   }
   for(let j=0;j<5;j++){
    const x=216+s*(65+j*27),y=35+floor(16*sin(j*.44));
    ellipse(x,y,7,6,ink);ellipse(x,y,5,4,copper);ellipse(x,y,4,3,ink);
    if(j<4)line(x,y,x+s*27,35+floor(16*sin((j+1)*.44)),apricot,2)
   }
   for(let j=0;j<6;j++){
    const x=216+s*(135+j*12);
    rock(x-12,188+j*11,20,55+n(41),true)
   }
  }
  // Large toothed mould behind the guardian. Triangular braces match the bell.
  for(let i=0;i<32;i++){
   const a=i*PI/16;
   for(let j=-6;j<=6;j++){
    const x=216+cos(a)*j,y=110+sin(a)*j;
    line(x+sin(a)*85,y-cos(a)*85,x+sin(a)*106,y-cos(a)*106,abs(j)===6?ink:j<0?copper:wine,2)
   }
  }
  ring(216,110,97,97,plum);ring(216,110,84,84,ruby,blue);ellipse(216,110,76,76,wine);
  for(let i=0;i<24;i++){
   const a=i*PI/12;
   rivet(round(216+91*cos(a)),round(110+91*sin(a)),5,i%3?orange:cream);
   line(216,110,216+74*sin(a),110-74*cos(a),ruby,2)
  }
  halo(216,110,147,'#ff8c278d');
  // Each tile beyond the ring is part of the approach or the return steps.
  for(let x=3;x<=23;x++){
   const dx=abs(x-13),a=16*x;
   const bottom=dx<4?23:dx<7?21:27-dx;
   const top=dx<6?11:dx+6;
   for(let y=top;y<bottom;y++){
    flag(x,y);if(y<=12&&dx<=4)continue;
    tiles(x,y,x,y)
   }
   beam(a,bottom*16-3,16,7);rock(a,bottom*16+5,16,14+n(16))
  }
  medallion(216,267,101,62);
  for(let s of [-1,1]){
   for(let k=0;k<2;k++){
    const x=216+s*(105+k*43),y=207+k*53;
    wall(x-13,y-22,26,25);
    pillar(x-11,y-67,23,67,blue);beam(x-17,y-9,35,11);beam(x-15,y-63,31,9);
    pillar(x-5,y-52,11,40);ring(x,y-67,15,12,ink);jewel(x,y-69,7,15,blue);
    halo(x,y-71,38,'#27ffe487')
   }
   ore(216+s*139,296,18,brass);ore(216+s*87,327,13,blue);
   for(let j=0;j<4;j++)rock(196+s*(110+j*25),411-n(52),35,70,true)
  }
  step(216,342,46,32);
  for(let j=0;j<4;j++)beam(154+j*2,195-j*6,125-j*4,6,j%2?brass:blue);
  ring(216,179,63,12,wine);ellipse(216,176,55,8,red);ellipse(216,176,43,6,magma);
  return finish()
 }
 function ambient(c,t,m){
  const r=pencil(c);
  // Use the screen bounds to avoid issuing calls for offscreen chimneys.
  const matrix=c.getTransform();
  const x0=-matrix.e/matrix.a-48,y0=-matrix.f/matrix.d-52;
  const x1=x0+c.canvas.width/matrix.a+96,y1=y0+c.canvas.height/matrix.d+116;
  for(const [x,y,a,b,water] of m.flows){
   if(x+a<x0||x>x1||y+b<y0||y>y1)continue;
   for(let j=0;j<17;j++){
    const d=(j*.318+t/(1210+j*30))%1,v=(j*7+2)%(a-3);
    if(d<.91)r(x+v,y+b*d,j%3?1:2,3+j%6,water?'#c4fffaab':'#fff08da4');
    const k=(j*3.7+t/750)%1;
    r(x+v+16*k*sin(j),y+b-18*sin(k*PI),2,3,water?foam:gold)
   }
  }
  for(const [x,y,z] of m.shoals){
   if(x<x0||x>x1||y<y0||y>y1)continue;
   const f=sin(t/480+z);
   if(f>.15)r(x+4*f,y,2+round(9*f),1,cream)
  }
  for(const [x,y,z] of m.sparks){
   if(x<x0||x>x1||y<y0||y>y1)continue;
   for(let j=0;j<3;j++){
    const d=((t+z)/2900+j*.3333)%1,px=x+sin(d*8+z)*11,py=y-d*61;
    r(px,py,1+j%2,2,d>.75?'#ff834478':d>.4?orange:cream)
   }
  }
  for(let [x,y,z] of m.vents){
   if(x<x0||x>x1||y<y0||y>y1)continue;
   steam(c,x,y,t+z,4,37,7,false)
  }
  for(let [x,y] of m.gems){
   if(x<x0||x>x1||y<y0||y>y1)continue;
   const f=sin(t/639+x+y);
   if(f>.88)starBurst(c,x,y,(f-.88)*38,white)
  }
 }
 function steam(c,x,y,t,n,height,width,cold){
  for(let i=0;i<n;i++){
   const d=(i/n+t/2300)%1,u=x+sin(i*3+d*5)*width*.53+10*d*d,v=y-d*height,a=width*(d+.31);
   const col=cold?'#a9fff0':n===4?'#eeacc4':'#ffcf8c';
   starDisc(c,round(u),round(v),a,a*.82,col+(d<.33?'8e':d<.66?'49':d<.83?'2d':'15'))
  }
 }
 function cooling(c,t,x,y,cold){
  const r=pencil(c),col=cold?foam:cream,primary=cold?tide:orange;
  for(let k=-1;k<=1;k++)steam(c,x+16*k,y-71,t+390*k,6,cold?31:64,12,cold);
  starDisc(c,x,y-71,27,4,primary);starDisc(c,x,y-72,19,2,col);
  starHalo(c,x,y-72,42,cold?'#69ffe77d':'#ff862aa3');
  // Two-layer gauges. The moving liquid settles at the measuring line when cool.
  for(let j=-25;j<=25;j++){
   const a=floor(sqrt(26**2-j*j)),v=sin(t/360+j/13);
   r(x+j,y-a,1,a*2+1,cold?sea:plum);
   const b=max(-a,min(a,round((cold?-3:8)+v*2)));
   r(x+j,y+b,1,a-b+1,cold?teal:ruby);
   if(a>abs(b)+2)r(x+j,y+b,1,2,primary)
  }
  for(let k=0;k<9;k++){
   const a=(k/8-.5)*PI*.83;r(x+round(22*sin(a))-1,y-round(22*cos(a)),2,k%2?2:4,col)
  }
  for(let j=0;j<7;j++){
   const u=x-13+((j*29)%28);
   r(u,y+21-(t/109+j*6)%13,2,2,primary)
  }
  if(cold){
   for(let j=0;j<27;j++){
    const a=j<10?floor(j*.66):max(0,round((26-j)*.43));
    r(x-a,y-13+j,a*2+1,1,tide)
   }
   for(let k=0;k<=6;k++)r(x-10+k,y+k-2,4,4,white);
   for(let k=0;k<=13;k++)r(x-4+k,y+4-k,4,4,white)
  }else{
   const a=1+.23*sin(t/390);
   for(let j=0;j<18;j++)r(x+sin(a)*j-1,y-cos(a)*j-1,3,3,cream);
   starDisc(c,x,y,6,6,red,night,2);starDisc(c,x,y,3,3,cream);
   for(let i=-1;i<=1;i++){
    const u=x+i*11,v=y+13;
    for(let j=0;j<9;j++)r(u+sin(j*.55+t/260),v-j,2,2,gold)
   }
  }
  starHalo(c,x,y,45,cold?'#7dffdc68':'#ff793c63')
 }
 function bell(c,t,active){
  const r=pencil(c),x=520,y=388;
  const swing=active?sin(t/640)*.17:0;
  starHalo(c,x,y+25,45,active?'#fff979be':'#ffad4567');
  c.save();c.translate(x,y);c.rotate(swing);
  for(let j=0;j<45;j++){
   const a=floor(20*sqrt(max(0,1-(min(0,j-18)/18)**2))+max(0,j-24)**2*.019);
   r(-a-2,j,a*2+5,1,ink);r(-a,j,a*2+1,1,wine);
   r(-a*.94,j,a*1.67,1,copper);r(-a*.75,j,a*1.04,1,apricot);
   r(-a*.58,j,a*.51,1,gold);r(-a*.44,j,3,1,cream);r(a*.81,j,2,1,gold)
  }
  for(let [j,a] of [[12,20],[36,24],[43,30]]){
   r(-a-1,j,2*a+3,5,wine);r(-a,j,2*a+1,2,gold);r(-a+3,j,8,1,cream)
  }
  for(let k=-1;k<=1;k++)for(let j=-6;j<=6;j++){
   const u=round((6-abs(j))*.67);
   r(k*11-u,25+j,u*2+1,1,k?russet:sea);
   if(!k)r(-u+1,25+j,u,1,tide)
  }
  starDisc(c,0,49,30,7,night,copper,2);
  if(active){
   c.rotate(-1.7*swing);r(-2,49,4,9,apricot);emberStone(c,0,60,.27,t)
  }
  c.restore()
 }
 function streets(c,t,s={},map=world){
  const r=pencil(c);
  ambient(c,t,map);
  for(let i=0;i<2;i++){
   const side=i?'east':'west',k=i?1:-1,cold=s.cooled?.includes(side);
   cooling(c,t,520+k*368,319,cold);
   if(cold)for(let j=0;j<13;j++){
    const u=(j/13+t/2500)%1;
    r(520+k*(89+193*(1-u)),400+sin(u*PI)*12,3,2,foam)
   }
  }
  bell(c,t,!!s.rung);
  if(s.rung){
   for(let j=-25;j<=25;j++){
    const a=56+round(22*sqrt(1-(j/25)**2));
    r(520+j,244-a,1,a,abs(j)>21?teal:night)
   }
   for(let j=0;j<18;j++){
    const d=(j*.138+t/3400)%1;
    r(520+sin(j*9)*20,241-d*59,1,4,d>.55?tide:ice)
   }
   starHalo(c,520,220,53,'#6dffe592');starBurst(c,520,212,7+sin(t/418)*3,foam)
  }
  if(!s.found){
   const x=104,y=665;
   starHalo(c,x,y,21,'#d6f9ff92');
   starDisc(c,x,y,8,8,night);starDisc(c,x,y-1,7,7,'#cadcee');starDisc(c,x,y-1,5,5,slate);
   starDisc(c,x-2,y-4,2,2,ink);
   r(x-1,y,4,2,white);starBurst(c,x+5,y-6,4+sin(t/270)*3,white)
  }
  if(s.done)for(let j=0;j<14;j++){
   const u=(t/3800+j*.216)%1;
   starBurst(c,520+53*sin(j+u*3),461-u*105,1+sin(t/280+j)*.8,cream)
  }
 }
 function cast(c,t){
  const s=progress.kiln,r=pencil(c),win=s.won;
  ambient(c,t,world.core);
  for(let i=0;i<16;i++){
   const angle=PI*i/8+t*.00028,u=216+78*cos(angle),v=110+78*sin(angle);
   starDisc(c,u,v,2,2,win?foam:gold)
  }
  for(let j=0;j<20;j++){
   const d=(j*.731+t/2400)%1;
   r(216+sin(j*2.47+t/1100)*68,176-d*120,2,2,win?foam:cream)
  }
  for(let k=0;k<3;k++){
   const a=(k/3+t/3900)%1;
   starDisc(c,216,267,a*90,a*55,null,(win?'rgba(80,254,216,':'rgba(255,177,84,')+((1-a)*.74)+')',1.6)
  }
  starHalo(c,216,119,99,win?'#47fff774':'#ffbc3b96');
  if(!win){
   const p=images.Lavabastion;
   if(p?.width){
    const scale=min(173/p.width,145/p.height),w=p.width*scale,h=p.height*scale;
    starDisc(c,216,175,53,7,'#7b2729ab');starDisc(c,214,175,38,5,'#4e1634a5');
    c.save();c.imageSmoothingEnabled=true;c.drawImage(p,216-w/2,192-h+.65*sin(t/510),w,h);c.restore()
   }
  }else{
   const y=125+sin(t/471)*3;
   starDisc(c,216,y,54,32,wine,gold,3);starDisc(c,216,y-6,54,32,apricot,cream,3);
   starDisc(c,216,y-6,45,25,russet,gold,2);
   for(let j=-1;j<=1;j++){
    const x=216+j*17,v=y-8+5*abs(j);
    starDisc(c,x,v,5,10,plum,cream,2);
    starHalo(c,x,v,20,'#69ffe67e');starBurst(c,x,v,4+3*sin(t/440-j),foam)
   }
  }
 }
 return {district,chamber,streets,cast,make,ambient}
})();
function buildEmberdeep(){return kilnTerrain.district()}
function drawEmberdeep(c,t,s,map){kilnTerrain.streets(c,t,s,map)}
function buildCrucible(){return kilnTerrain.chamber()}
function drawCrucible(c,t){kilnTerrain.cast(c,t)}
;

// ── kiln.js ──
'use strict';
// Chapter 14. Keep IDs independent of Ember Crater (Chapter 4).
let kilnPreview=false;
const kilnOffsets={emberdeep:48,crucible:32};
const kilnStops={emberdeep:[80,45],crucible:[45,19]};
const inKiln=(id=scene)=>id==='emberdeep'||id==='crucible';
function newKiln(){
 return {arrived:false,met:false,cooled:[],rung:false,won:false,call:'',done:false,found:false,token:false,
  bellVersion:1,supply:[],tuning:[],echoes:[],rivals:[],chips:[],used:0}
}
function restoreKiln(data,ready){
 const s=newKiln(),v=data.kiln;
 if(!ready||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;
 const old=v.bellVersion==null,has=(list,k)=>Array.isArray(list)&&list.includes(k);
 // A tower, a rung bell and a won fight each grandfather just the repairs
 // that led to that milestone. Optional finds and victories start empty.
 if(s.met)for(const k of ['west','east']){
  if(old?has(v.cooled,k):has(v.supply,k))s.supply.push(k);
  if(s.supply.includes(k)&&has(v.cooled,k)){
   s.cooled.push(k);
   if(old?v.rung===true:has(v.tuning,k))s.tuning.push(k)
  }
 }
 s.rung=s.tuning.length===2&&v.rung===true;
 if(s.rung)s.echoes=['west','east'].filter(k=>old?v.won===true:has(v.echoes,k));
 s.won=s.echoes.length===2&&v.won===true;
 if(s.won&&v.done===true&&['home','below'].includes(v.call)){s.call=v.call;s.done=true}
 s.found=v.found===true;s.token=s.found&&v.token===true;
 firstBell.restore(s,v);
 return s
}
function kilnChart(id){
 if(id==='crucible')return maps.crucible??=widenBellCity(id,buildCrucible());
 if(!maps.emberdeep){
  const map=maps.emberdeep=widenBellCity(id,buildEmberdeep());
  for(const k of ['84,45','84,46','86,46'])map.blocked.delete(k)
 }
 return maps.emberdeep
}
function kilnBeings(){
 const hosts=scene==='emberdeep'?[{kind:'kilnCinder',skin:'cinder',x:78,y:39},{kind:'kilnRiven',skin:'riven',x:99,y:35}]:[];
 return [...hosts,...firstBell.people()]
}
function kilnSites(){
 const s=progress.kiln,site=(kind,name,x,y,w,h,action)=>({type:'site',kind,name,x:x+kilnOffsets[scene],y,w,h,action});
 if(scene==='crucible')return [site('outKiln','Emberdeep',13,22,92,20,'Leave'),
  {...site('bastion',s.won?'The casting':'Lavabastion',13,12,165,135,s.won?'Listen':'Meet'),type:'guardian'}];
 return [
  ...(s.done?[site('petalGate','Lantern House',37,45,84,65,'Walk')]:[]),
  site('riftLift','Route 13',43,45,106,145,'Travel'),
  site('westTank','West tower',9,24,120,141,'Cool'),
  site('eastTank','East tower',55,24,120,141,'Cool'),
  site('firstBell','First Bell',32,30,124,146,'Ring'),
  site('kilnDoor','Crucible',32,16,198,140,'Enter'),
  ...(s.found?[]:[site('tin','A silver glint',6,41,22,23,'Pick up')])
 ]
}
function kilnGoal(){
 const s=progress.kiln,goal=(target,title)=>({target,title});
 if(scene==='crucible'){
  if(s.done)return goal('bastion','Review the first cast');
  if(!s.echoes.includes('west'))return goal('hullPrint','Read the ferry hull');
  if(!s.echoes.includes('east'))return goal('echoForge','Play the echo');
  return goal('bastion',s.won?'Answer the bell':'Face Lavabastion')
 }
 if(!s.met)return goal('kilnCinder','Find Warden Cinder');
 for(const side of progress.star.reply==='map'?['west','east']:['east','west']){
  const west=side==='west';
  if(!s.supply.includes(side))return west?goal('glassBench','Align the glass'):goal('cableBench','Fix the cable');
  if(!s.cooled.includes(side))return goal(side+'Tank','Cool the '+side+' tower');
  if(!s.tuning.includes(side))return west?goal('tuningFork','Tune the fork'):goal('testHammer','Test the striker')
 }
 if(!s.rung)return goal('firstBell','Ring the First Bell');
 if(!s.done)return goal('kilnDoor','Enter the Crucible');
 return goal('petalGate','Walk to Lantern House')
}
function kilnLog(){
 const s=progress.kiln;
 return [[s.met,'Find Warden Cinder by the lift'],[s.supply.length===2,'Restore glass and cable  ·  '+s.supply.length+'/2'],
  [s.cooled.length===2,'Cool the towers  ·  '+s.cooled.length+'/2'],[s.tuning.length===2,'Tune the fork and test the striker'],
  [s.rung,'Hang the Heartstone in the First Bell'],[s.echoes.length===2,'Recover the ferry call  ·  '+s.echoes.length+'/2'],
  [s.won,'Stand your ground against Lavabastion'],[s.done,s.call==='below'?'Send a signal below':s.call==='home'?'Send a signal home':'Choose where to send the signal'],
  [s.token,'Extra  ·  A passenger without a ticket']]
}
function kilnRewards(){
 const s=progress.kiln;
 return ['Chips '+s.chips.length+'/32','Rivals '+s.rivals.length+'/16',s.token?'Ferry tag':s.found?'Tin tag':'',s.done?'First cast':''].filter(Boolean)
}
function previewKiln(){
 if(chartBeta)return;
 previewDeep();deepPreview=false;kilnPreview=true;
 progress.roads.won.push(11);progress.roads.notes.push(11);
 progress.deep={...newDeep(),arrived:true,met:true,primed:true,pumps:pumpOrder(),lyra:true,aid:true,ferry:true,record:true,seals:['west','east'],won:true,done:true};
 progress.area='undersea';place('undersea',60,18,'down');openPanel('kilnIntro')
}
function startKiln(town=false){
 if(!previewMode||!kilnPreview||modal?.type!=='kilnIntro')return;
 // An optional local preview can start at the far gate without changing the player's saved journey.
 if(town){progress.roads.won.push(12);progress.roads.rift={...newRift(),step:10}}
 takeRoad(12);
 if(town)crossRift(true)
}
function crossRift(east){
 if(!onRoad()||progress.roads.active!==12||!progress.deep.done)return;
 if(!east){enterRegion('undersea',66,18,'up');toast('The Undersea  ·  Cinder Line');return}
 if(!cinderfallRift.canCross())return go(roadGoal().target);
 if(progress.roads.won.includes(12)){
  openPanel('riftLift',{started:now});
  if(City3.active()){
   stepIntoKiln();
   if(!reduced&&scene==='emberdeep')openPanel('kilnArrival',{started:now})
  }
 }
}
function finishKilnView(){
 if(modal?.type==='bellRide14')return firstBell.land(modal.target);
 if(modal?.type==='kilnArrival'){
  closePanel();City3.kilnLanding?.();toast('Emberdeep  ·  Bell Court')
 }
}
function stepIntoKiln(){
 if(modal?.type!=='riftLift'||!onRoad()||progress.roads.active!==12||!cinderfallRift.canCross()||!progress.roads.won.includes(12)||!progress.deep.done)return;
 const s=progress.kiln,first=!s.arrived;s.arrived=true;
 enterRegion('emberdeep',80,45,'up');toast(first?'Chapter 14  ·  The First Bell':'Emberdeep')
}
function kilnLead(who,lines){
 const q=kilnGoal();talk(who,Array.isArray(lines)?lines:[lines],q.title,()=>go(q.target))
}
function meetKiln(o){
 const s=progress.kiln;
 switch(o.kind){
  case 'petalGate':if(s.done)takeRoad(13);return;
  case 'riftLift':return takeRoad(12,true);
  case 'kilnCinder':
   if(!s.met){
    s.met=true;remember();
    return kilnLead('cinder',[
     'You brought the Heartstone back! See that flat spot? It struck the inside of our bell for a hundred years.',
     progress.star.reply==='map'?'The boats followed your beam. Down here, the last of the lighthouse glass is still hot.':'You kept the shelter open. The cable that powered it runs all the way down here. It’s still red hot.',
     progress.roads.rift?.step===10?'That little bell you found in the sling has the same dent as our First Bell. Hold them together. Hear it? One is ringing a second too late.':'Listen to the Heartstone. Two notes, a second apart. Until they match, the bell will crack if we hang it.',
     'The glass feeds our west tower. The cable feeds the east. Cool each tower, then bring its instrument back into tune.'
    ])
   }
   if(s.done)return openPanel('kilnEnd');
   return kilnLead('cinder',s.rung?'Look for a piece of the ferry hull in the Crucible. The metal remembers every knock.':s.tuning.length===2?'It’s time. Bring the Heartstone to the bell court.':'Each tower needs power, water and a sound check. Use the gold marks on the tanks.');
  case 'westTank':case 'eastTank':{
   if(!s.met)return kilnLead('cinder','Keep clear of those valves. Come over here so I can show you the safety marks.');
   const side=o.kind==='westTank'?'west':'east';
   if(!s.supply.includes(side))return kilnLead('cinder',side==='west'?'The gauge is dark. Align the lighthouse glass at the glazier’s shop.':'The pump has no power. Reconnect the line at the cable works.');
   return openTower(side)
  }
  case 'firstBell':
   if(s.done)return openPanel('kilnEnd');
   if(s.cooled.length!==2)return kilnLead('cinder','The frame is still hot. Cool both towers before we lower the bell.');
   if(s.tuning.length!==2)return kilnLead('cinder','The metal is cool, but the notes still clash. Check the tuning fork and test hammer.');
   if(s.rung)return kilnLead('cinder','Tideclaw has gone quiet. Look where it’s pointing. The gate is open.');
   return talk('cinder',[
    'When the harbour flooded, the last ferry waited for three knocks. Anything in the water could call it back.',
    'Give Lyra’s Tideclaw a little room. Go on, show us what you did at the window.'
   ],'Hang the Heartstone',()=>openPanel('bellWake',{started:now}));
  case 'kilnDoor':
   if(!s.rung)return kilnLead('cinder','No keyhole. The latch is tuned to the First Bell.');
   return enterRegion('crucible',45,19,'up');
  case 'outKiln':return enterRegion('emberdeep',80,17,'down');
  case 'tin':
   if(s.found)return;
   s.found=true;remember();
   return talk('riven',['A little disc of tin. There’s a punched hole where the passenger number ought to be. Let me get a closer look.'],'Take it to Riven',()=>go('kilnRiven'));
  case 'kilnRiven':
   if(s.token)return openPanel('kilnToken');
   if(!s.found)return talk('riven',['There’s a flash of silver on the west jetty, just above the water. I thought it was a fish, but it’s been there an hour.'],'Search the jetty',()=>go('tin'));
   return talk('riven',[
    'A ferry tag! My grandad punched these. He said the last boat took one more passenger than he had tickets for.',
    'He pressed a scrap of tin around a tiny claw instead. Tideclaw, hold still a second…'
   ],'Compare the marks',()=>{s.token=true;remember();openPanel('kilnToken')});
  case 'bastion':
   if(s.done)return openPanel('kilnEnd');
   if(s.won)return listenKiln();
   if(s.echoes.length!==2)return kilnLead('cinder','The casting has two grooves. Take a rubbing from the hull and play the echo before approaching Lavabastion.');
   return talk('cinder',[
    'That slab under Lavabastion is the first casting of our bell. Every knock left a mark in it.',
    (useHostArena()?'Count the heat pulses. Guard on the third beat to get one safe attack. If you can call Heavy Rain, keep it falling on the third beat for two.':'When Lavabastion prepares Caldera Wall, open Field and call Heavy Rain. It cools the shell and charges Overload.')
   ],'Face Lavabastion',firstBell.battle)
 }
}
function wakeKiln(){
 if(modal?.type!=='bellWake'||scene!=='emberdeep'||progress.kiln.tuning.length!==2)return;
 progress.kiln.rung=true;remember();
 kilnLead('cinder',['Three knocks. The gate is opening.','Wait. There’s the fourth. See the dust jump beside '+playerPartner()+'? That came from inside the casting.'])
}
function endKilnBattle(won){
 if(scene!=='crucible'||modal?.type!=='trainingBattle'||!modal.kiln)return;
 closePanel();stageFade=now;
 if(won===true&&progress.kiln.rung&&progress.kiln.echoes.length===2){progress.kiln.won=true;remember();listenKiln()}
 else toast('Check your team’s HP. Return to the casting to retry.');
 draw()
}
function listenKiln(){
 talk('cinder',[
  'Lavabastion lifts a claw. Underneath are three little dents. Tideclaw puts its claw in the first one. An exact fit.',
  lyraMoment(14),
  'I remember now. A hatchling was tapping on the hull. Abyssalord answered, and the ferry turned around.',
  'There’s a signal in the metal. The city can hear it if you send it up. Send it down and we might find out who taught that hatchling to knock.'
 ],'Choose a direction',()=>openPanel('kilnCall'))
}
function sendKiln(call){
 const s=progress.kiln;
 if(modal?.type!=='kilnCall'||scene!=='crucible'||!s.won||s.done||!['home','below'].includes(call))return;
 // The choice is committed at the button press. Reopening the casting can replay its echo.
 s.call=call;s.done=true;remember();openPanel('kilnEcho',{started:now})
}
function hearKiln(){
 if(modal?.type!=='kilnEcho'||!progress.kiln.done)return;
 const home=progress.kiln.call==='home';
 talk(home?'lyra':'cinder',home?[
  'I’m at the lab window. Every relay in the bay just lit up. I can see a line of light beneath the water.',
  'It leads to the Wellspring. And Seeker? Something on the other side of the glass is tapping back.'
 ]:[
  'Watch the cracks in the floor. That light is running upstream, all the way to the Wellspring.',
  'There’s a name scratched into the metal. Tideclaw. And a date, a hundred years before we cast this bell.'
 ],'Keep the first cast',()=>openPanel('kilnEnd'))
}
;

// ── kiln-towers.js ──
'use strict';
// Transfers conserve water. A state is just three integer readings, so a
// shortest sequence from the player's actual position fits in a small queue.
const towerSpecs={
 west:{capacity:[8,5,3],target:0,litres:6,title:'West tower'},
 east:{capacity:[10,7,3],target:1,litres:5,title:'East tower'}
};
function tankPour(levels,cap,i,j){
 if(i===j||!levels[i]||!(levels[j]<cap[j]))return null;
 const out=[...levels],qty=Math.min(out[i],cap[j]-out[j]);
 out[i]-=qty;out[j]+=qty;return out
}
function nextTowerPour(d){
 const {capacity,target,litres}=towerSpecs[d.side];
 const q=[[d.levels,null]],seen=new Set([d.levels.join()]);
 for(const [v,first] of q){
  if(v[target]===litres)return first;
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){
   const a=tankPour(v,capacity,i,j);
   if(!a||seen.has(a.join()))continue;
   seen.add(a.join());q.push([a,first||[i,j]])
  }
 }
 return null
}
function openTower(side){
 const s=progress.kiln,cfg=towerSpecs[side];
 if(!s.met||scene!=='emberdeep'||!cfg||!s.supply.includes(side))return;
 openPanel('quench',{side,started:now,levels:[cfg.capacity[0],0,0],selected:-1,history:[],hint:null,
  error:'',focus:-1,flow:null,solved:false})
}
const tankLetter=i=>'ABC'[i];
function towerTap(n){
 const d=modal;if(d?.type!=='quench'||d.solved||scene!=='emberdeep'||!progress.kiln.supply.includes(d.side))return;
 const cfg=towerSpecs[d.side],cap=cfg.capacity;
 d.error='';
 if(n==='reset')return openTower(d.side);
 if(n==='undo'){
  if(d.history.length)d.levels=d.history.pop();
  d.selected=-1;d.hint=d.flow=null;return
 }
 if(n==='hint'){
  d.hint=nextTowerPour(d);
  if(!d.hint)return;
  if(d.selected!==d.hint[0])d.selected=-1;
  sayLive('Pour from '+tankLetter(d.hint[0])+' into '+tankLetter(d.hint[1]));return
 }
 if(!Number.isInteger(n)||n<0||n>2)return;
 const from=d.selected;
 if(n===from){d.selected=-1;return}
 if(from===-1){
  if(!d.levels[n]){d.error='That tank is empty.';return}
  d.selected=n;
  if(d.hint&&d.hint[0]!==n)d.hint=null;
  sayLive('Tank '+tankLetter(n)+' selected. Choose the receiving tank.');return
 }
 const next=tankPour(d.levels,cap,from,n);
 if(!next){d.error='That tank is full. Try another.';return}
 d.history.push(d.levels);
 d.flow={from,to:n,start:now,old:d.levels};d.levels=next;d.hint=null;d.selected=-1;
 d.solved=next[cfg.target]===cfg.litres;
 if(d.solved){
  const s=progress.kiln;d.started=now;
  if(!s.cooled.includes(d.side)){s.cooled.push(d.side);remember(true)}
  sayLive(cfg.title+' cooled. '+kilnGoal().title)
 }else sayLive('Tank levels '+next.join(', ')+' litres.')
}
function towerKey(k,dir){
 const d=modal;
 if(k==='escape')closePanel();
 else if(d.solved){
  if(['enter',' ','e'].includes(k))go(kilnGoal().target)
 }else if(dir){
  d.focus=d.focus<0?0:(d.focus+(['up','left'].includes(dir)?2:1))%3
 }else if(k==='r')towerTap('reset');
 else if(k==='h')towerTap('hint');
 else if(k==='0')towerTap('undo');
 else if(/^[123]$/.test(k))towerTap(+k-1);
 else if(['enter',' ','e'].includes(k)){
  if(d.hint)towerTap(d.hint[Number(d.selected!==-1)]);
  else if(d.focus>=0)towerTap(d.focus);
  else towerTap('hint')
 }
}
// Each cylinder is drawn against its own scale and has an exact number
// underneath. The target indicator has both a line and inward arrows.
function tankDisplay(d,x,y,w,h){
 const {capacity,target,litres}=towerSpecs[d.side],cw=w/3,t=reduced?0:now;
 const flow=d.flow,f=!flow||reduced?1:starEase((now-flow.start)/390);
 const pipeY=y+14,mid=i=>x+(i+.5)*cw;
 const steel='#384c68',brown='#66313a',bronze='#d27940',brass='#ffc375';
 box(x,y,w,h,13,'#0b1d33','#4c6375',1.3);
 for(const i of [0,1,2]){
  const u=mid(i);
  box(u-5,pipeY,10,24,3,brown);
  box(u-3,pipeY,6,24,3,bronze);
  box(u-2,pipeY,2,24,1,brass)
 }
 const start=mid(0)-6;
 box(start,pipeY-5,2*cw+12,11,5,brown);box(start+1,pipeY-4,2*cw+10,8,4,bronze);box(start+3,pipeY-3,2*cw+6,3,1,brass);
 if(f<1){
  const a=mid(flow.from),b=mid(flow.to);
  for(let j=0;j<5;j++){
   const u=a+(b-a)*clamp(1.32*f-j*.08,0,1);
   disk(u,pipeY,3.9-j*.35,j?'#66e7f7':'#ffffff')
  }
 }
 for(let i=0;i<3;i++){
  const u=mid(i),v=d.levels[i],cap=capacity[i],mark=i===target;
  const sel=d.selected===i,advice=d.hint?.[Number(d.selected!==-1)]===i,focus=d.focus===i;
  const width=Math.min(cw*.65,77),left=u-width/2,right=u+width/2;
  const top=y+39,bottom=y+h-52,high=bottom-top,unit=high/cap;
  const volume=f===1?v:flow.old[i]+(v-flow.old[i])*f,water=bottom-volume*unit;
  const col=sel?aqua:advice||focus?gold:steel;
  if(sel||advice||focus)box(u-cw*.46,y+21,cw*.92,h-27,11,sel?'#13606975':'#7d493c69',col,2);
  box(left-4,top-3,width+8,high+7,9,'#060e22',mark?gold:'#63819b',1.5);
  g.save();g.beginPath();g.roundRect(left,top,width,high,6);g.clip();
  const grad=g.createLinearGradient(left,top,right,top);
  for(const [p,c] of [[0,'#1d4766'],[.23,'#224467'],[.7,'#112a45'],[1,'#0a1a30']])grad.addColorStop(p,c);
  g.fillStyle=grad;g.fillRect(left,top,width,high);
  if(volume>0){
   const liquid=g.createLinearGradient(0,water,0,bottom+1);
   liquid.addColorStop(0,'#6bfff1');liquid.addColorStop(.22,'#16becb');liquid.addColorStop(1,'#156095');
   g.fillStyle=liquid;g.beginPath();g.moveTo(left,bottom);
   for(let j=0;j<=25;j++)g.lineTo(left+width*j/25,water+1.85*Math.sin(t/270+j*.28+i)+Math.cos(t/218+j*.46));
   g.lineTo(right,bottom);g.fill();
   for(let j=0;j<14;j++){
    const k=(t/(27+j*3)+j*43)%high;
    if(k<volume*unit-5)starDisc(g,left+6+(j*17.2)%(width-12),bottom-k,1+j%2,1+j%2,null,'#c2ffffc5',1)
   }
  }
  g.fillStyle='#acffff35';g.fillRect(left+4,top,width*.126,high);g.fillRect(right-8,top,3,high);
  for(let j=1;j<cap;j++){
   const yy=bottom-unit*j;
   g.fillStyle='#ebffffb0';g.fillRect(left,yy,j%2?6:10,1.35);
   g.fillRect(right-5,yy,5,1.35)
  }
  g.restore();
  for(const q of [top-5,bottom-4]){
   box(left-6,q,width+12,11,3,brown,'#121628',1);
   box(left-5,q+1,width+10,7,2,bronze);box(left-4,q+2,width+8,2,1,brass);
   for(const dx of [-1,1])disk(u+dx*(width*.5-2),q+5,2,'#904633',brass,.8)
  }
  if(mark){
   const yy=bottom-unit*litres;
   g.save();g.strokeStyle='#4a221f';g.lineWidth=4;g.beginPath();g.moveTo(left-3,yy);g.lineTo(right+3,yy);g.stroke();
   g.strokeStyle=gold;g.lineWidth=2.2;g.stroke();g.restore();
   for(let z of [-1,1]){
    const edge=u+z*width*.5;
    shape([[edge-z*3,yy],[edge+z*8,yy-6],[edge+z*8,yy+6]],gold,'#552d2e',1)
   }
  }
  disk(u,top-9,12.5,sel?aqua:mark?gold:navy,mark?brass:'#a1bfcb',1.4);
  text(tankLetter(i),u,top-9,15,sel||mark?ink:cream,'center',900);
  text(v+' / '+cap+' L',u,bottom+28,16,sel?aqua:mark?gold:cream,'center',800,cw-9);
  if(!d.solved)hit(x+i*cw,y,cw,h,'Tank '+tankLetter(i),()=>towerTap(i))
 }
}
function towerPanel(d){
 const wide=H<496&&W>=480,cfg=towerSpecs[d.side],s=progress.kiln;
 if(City3.active()&&d.solved){
  const q=kilnGoal(),w=Math.min(W-20,438),x=(W-w)*.5,y=H-121;
  box(x,9,w,61,15,'#251734f7','#ffb958',1.5);
  text('EMBERDEEP    /    '+s.cooled.length+' OF 2',W*.5,27,12,gold,'center',850,w-22);
  text(cfg.title+' cooled',W*.5,50,21,cream,'center',900,w-20);
  box(x,y,w,111,15,'#251734f7','#ffb958',1.5);
  text(s.rung?'The tower is running smoothly.':s.cooled.length===2?'The bell is cool enough to touch.':'Steam clears from the first tower.',W*.5,y+19,16,aqua,'center',750,w-26);
  text('Tank '+tankLetter(cfg.target)+'   ·   '+cfg.litres+' L   /   '+d.history.length+' pours',W*.5,y+43,14,cream,'center',700,w-26);
  button(x+12,y+56,w*.31-12,44,'Explore',closePanel,'subtle');
  button(x+w*.31+7,y+56,w*.69-19,44,q.title,()=>go(q.target));return
 }
 const {x,y,w,h,b,cx}=centered(wide?840:466,wide?460:627);
 const l=wide?x+w*.49+12:x+16,a=x+w-l-16,mid=l+a*.5;
 const bh=wide?41:46,by=b-16-bh,guide=wide?y+100+Math.max(0,(h-287)*.43):by-76;
 const ax=wide?x+14:l,ay=wide?y+15:y+101,aw=wide?l-ax-20:a,ah=wide?h-30:guide-14-ay;
 const lab=cfg.title+(d.solved?' cooled':'');
 text('EMBERDEEP   /   '+s.cooled.length+' OF 2',l,y+25,12,aqua,'left',800,a-35);closeButton(x+w-28,y+26);
 text(lab,l,y+51,22,cream,'left',900,a-10);
 text('Leave '+cfg.litres+' L in tank '+tankLetter(cfg.target)+'.',l,y+78,17,gold,'left',800,a);
 tankDisplay(d,ax,ay,aw,ah);
 if(d.solved){
  const q=kilnGoal();
  text(s.rung?'The tower is running smoothly.':s.cooled.length===2?'The bell is cool enough to touch.':'Steam clears from the first tower.',mid,guide+12,15,aqua,'center',800,a);
  text(d.history.length+' pours',mid,guide+38,14,cream,'center',700,a);
  button(l,by,a*.32-4,bh,'Explore',closePanel,'subtle');
  button(l+a*.32+4,by,a*.68-4,bh,q.title,()=>go(q.target))
 }else{
  const hint=d.hint?'Pour '+tankLetter(d.hint[0])+' into '+tankLetter(d.hint[1]):'';
  const prompt=d.selected<0?'Tap a tank, then its destination.':'Pour '+tankLetter(d.selected)+' into which tank?';
  text(d.error||hint||prompt,mid,guide+5,16,d.error?'#ffac86':hint?gold:cream,'center',800,a);
  text('Flow stops when one tank fills',mid,guide+28,14,dim,'center',600,a);
  text('or the other empties.',mid,guide+46,14,dim,'center',600,a);
  const part=(a-14)/3;
  for(const [i,label] of ['Undo','Reset','Hint'].entries())button(l+i*(part+7),by,part,bh,label,()=>towerTap(label.toLowerCase()),i===2?'gold':d.history.length||d.selected!==-1?'subtle':'off')
 }
}
;

// ── kiln-film.js ──
'use strict';
// The lift, bell, and outgoing signal are separate, skippable scenes.
function kilnLens(w,h,t,x=520,y=340,zoom=1,lit=false){
 const m=kilnChart('emberdeep').core,cv=m.cv;
 const z=Math.max(w/cv.width,h/cv.height,Math.min(w/490,h/410)*zoom);
 const dx=clamp(w*.5-x*z,w-cv.width*z,0),dy=clamp(h*.5-y*z,h-cv.height*z,0);
 g.save();g.imageSmoothingEnabled=false;g.translate(dx,dy);g.scale(z,z);
 g.drawImage(cv,0,0);
 drawEmberdeep(g,t,lit?{...progress.kiln,rung:true}:progress.kiln,m);
 g.restore()
}
function riftMovie(w,h,t){
 const f=starEase(t/4550),r=pencil(g);
 const metal='#212038',red='#853937',copper='#d47539',light='#ffd070',teal='#248d92';
 kilnLens(w,h,t,440+f*122,173+f*272,.85+.22*f);
 const shade=g.createLinearGradient(0,0,0,h);
 shade.addColorStop(0,'#071932c4');shade.addColorStop(.57,'#461a394d');shade.addColorStop(1,'#e4471a99');
 r(0,0,w,h,shade);
 // Layers of basalt at the edges scroll past at different speeds.
 for(let side of [-1,1]){
  for(let k=0;k<2;k++){
   g.save();g.translate(side===-1?0:w,0);g.scale(-side,1);
   const cw=w*(.21-.105*f-k*.054),v=h/12;
   for(let j=0;j<20;j++){
    const y=(j*v+h*5-(k+1)*f*h*1.5)%(20*v)-v;
    const edge=Math.floor(cw*(.81+.22*Math.sin(j*4+side*5+k*4)));
    r(0,y,edge,v+1,k?'#170f29':'#472246');r(edge-3,y,3,v*.75,k?'#643448':'#bf5840');
    for(let u=0;u<4;u++)r(edge-u*4,y+u*3,2,4,k?'#522847':'#ffab54')
   }
   g.restore()
  }
 }
 for(let j=0;j<60;j++){
  const x=(j*47+Math.cos(j+t/670)*11+w)%w,y=h-((j*103+t/(8+j%12))%h);
  r(x,y,1+j%3,2+j%5,j%2?'#ffc361':'#ffe995');
  if(j%4===0)starHalo(g,x,y,11,'#ff542988')
 }
 const sz=Math.min(w/330,h/345),x=w*(.38+.21*f),y=h*(.32+.33*f)+Math.sin(t/214)*1.6;
 g.save();g.translate(x,y);g.scale(sz,sz);
 for(let side of [-1,1]){
  const u=52*side;
  r(u-4,-470,8,423,metal);r(u-1,-470,3,435,light);
  for(let j=0;j<57;j++)r(u-3,-47-8*j,6,3,red);
  celestialGear(g,u,-54,18,side*(t/840+4*f));
 }
 g.rotate(Math.sin(t/540)*.025);
 box(-62,-50,124,112,9,red,metal,5);
 box(-54,-44,108,98,8,teal,light,3);
 box(-47,-37,94,84,7,'#14233e','#170d25',3);
 for(let j=-2;j<=2;j++)r(j*18-3,-35,6,76,'#233651');
 starHalo(g,0,24,54,'#2de2b765');
 for(let j of [-1,1]){
  const u=61*j;
  box(u-6,-47,12,97,3,metal);
  r(u-3,-42,6,86,copper);r(u-2,-42,2,86,light);
  for(let i=0;i<5;i++)r(u-6,-42+i*20,12,6,teal);
  disk(u,48,12,red,metal,3);disk(u,48,7,'#fff6ae',light,2);
  starHalo(g,u,48,24,'#ffd357ac');
  shape([[u-5,54],[u+5,54],[u+39,178],[u-39,178]],'#ffdd5420')
 }
 for(const [v,a] of [[-53,140],[47,143],[57,130]]){
  box(-a/2,v,a,11,3,copper,metal,3);
  r(-a/2+2,v+1,a-4,3,light);
  for(let j=-3;j<=3;j++)disk(j*18,v+6,2.1,red)
 }
 g.save();g.scale(1.96,1.96);towns.drawLead(g,-22,22,'right',t);
 drawActor(g,'hero',0,22,'down',0,t);drawActor(g,'labGuide',19,22,'down',0,t);g.restore();
 for(let j=-3;j<=3;j++)box(-3+j*15,27,6,19,1,teal,metal,1);
 box(-54,22,108,8,2,copper,metal,2);r(-52,23,105,2,light);
 g.restore()
}
function bellMovie(w,h,t){
 const cx=w*.5,cy=h*.44,k=Math.min(w/320,h/358),swing=Math.max(0,t-1040);
 kilnLens(w,h,t,520,414,2.15);
 g.fillStyle='#130e2ed1';g.fillRect(0,0,w,h);
 starHalo(g,cx,cy,158*k,'#f787368f');
 g.save();g.translate(cx,cy);g.scale(k,k);
 for(let i=0;i<4;i++){
  const q=clamp((t-1100-590*i)/1580,0,1);
  if(q>0&&q<1){
   g.save();g.globalAlpha=1-q;
   starDisc(g,0,31,25+q*227,12+q*170,null,i===3?'#87ffec':gold,i===3?9:3);g.restore()
  }
 }
 const shadow='#26142d',blue='#155364',golden='#ffdf7f',hot='#b04732';
 for(let j of [-1,1]){
  const u=121*j;
  box(u-12,-116,24,290,6,blue,shadow,4);box(u-7,-114,5,276,1,'#34a6a1');
  for(let n=0;n<6;n++){
   box(u-17,-111+n*50,34,18,3,hot,shadow,3);box(u-15,-108+n*50,30,5,2,golden);
   disk(u,-101+n*50,4,golden,shadow,1)
  }
  celestialGear(g,u,43,26,j*swing/970);
  celestialGear(g,u,79,17,-j*swing/608)
 }
 box(-147,-119,294,26,5,blue,shadow,4);
 box(-146,-118,292,4,1,aqua);
 for(let j=-6;j<=6;j++)disk(j*21,-105,4,'#ffa73c',shadow,1.5);
 const amp=swing?Math.min(1,swing/230)*Math.exp(-Math.max(0,swing-1800)/600):0;
 g.save();g.translate(0,-102);
 g.rotate(.205*Math.sin(swing*Math.PI/590)*amp);
 disk(0,0,21,hot,shadow,4);disk(0,0,14,blue,golden,3);disk(0,0,5,aqua);
 const gradient=g.createLinearGradient(-90,0,90,0);
 for(const [p,c] of [[0,'#98413a'],[.14,'#ed7e35'],[.32,'#fff3aa'],[.47,'#ffbc4a'],[.73,'#c6502f'],[.89,'#852341'],[1,'#ffd379']])gradient.addColorStop(p,c);
 g.beginPath();g.moveTo(-92,145);
 g.bezierCurveTo(-39,102,-75,28,-12,22);g.lineTo(12,22);g.bezierCurveTo(75,28,39,102,92,145);
 g.closePath();g.fillStyle=gradient;g.fill();g.lineWidth=4;g.strokeStyle=shadow;g.stroke();
 for(const [v,width] of [[22,54],[53,104],[114,136],[128,158],[142,191]]){
  box(-width/2,v,width,9,4,hot,shadow,2);box(2-width/2,v+1,width-4,4,2,golden)
 }
 disk(0,85,23,blue,shadow,3);disk(0,85,19,'#0c3347',golden,2);
 for(let j=-1;j<=1;j++)box(9*j-2,74+Math.abs(j)*6,4,22-Math.abs(j)*12,2,aqua);
 starDisc(g,0,151,96,13,'#6e3041',shadow,3);starDisc(g,0,152,85,8,shadow);
 g.rotate(-.33*amp*Math.sin((swing-85)*Math.PI/590));
 const yy=183+92*(1-starEase(t/1120));
 box(-4,147,8,yy-147,3,hot,shadow,1);emberStone(g,0,yy,.8,t);
 g.restore();
 for(let j=0;j<37;j++){
  const x=(j*79)%330-165,v=192-(j*67+t/(11+j%12))%358;
  starBurst(g,x,v,1.5+Math.sin(t/200+j),'#ffdc91')
 }
 g.restore()
}
function kilnSignal(w,h,t,mode){
 const home=mode==='home',choice=mode==='both';
 if(home)cityLens(0,0,w,h,t,true);
 else kilnLens(w,h,t,520,choice?288:195,1.5,true);
 g.fillStyle=home?'#0a1a4bb0':'#120b2bb2';g.fillRect(0,0,w,h);
 const cx=w/2,cy=h*.5,s=Math.min(w,h)*.26;
 for(const dir of (choice?[-1,1]:[home?-1:1])){
  const light=dir<0?'#71ffed':'#ffb254';
  let last=[cx,cy];
  for(let j=1;j<=21;j++){
   const u=cx+Math.sin(j*45)*s*.10+dir*j*.41,v=cy+dir*j*h/40;
   skyLine(g,...last,u,v,light+'44',10);skyLine(g,...last,u,v,light,2);last=[u,v];
   if(j%5===0)starBurst(g,u,v,5+Math.sin(j+t/211),cream)
  }
  const f=choice?1:starEase(t/2110);
  for(let j=0;j<4;j++){
   const u=cx+Math.sin(j*23)*s*.12,v=cy+dir*h*((t/2700+j*.25)%1)*.56*f;
   starHalo(g,u,v,s*.51,light+'be');starBurst(g,u,v,6,cream)
  }
  if(!choice){
   const phase=starEase((t-1760)/940);
   starHalo(g,w/2,cy+dir*h*.48,phase*s*2+.01,light+'ba');
   for(let i=0;i<5;i++){
    const q=(i*.2+t/3200)%1;
    g.save();g.globalAlpha=(1-q)*phase;starDisc(g,cx,cy+dir*h*.49,s*q*3,s*q*1.2,null,light,2.3);g.restore()
   }
  }
 }
 celestialGear(g,cx,cy,s,t/6900);
 disk(cx,cy,s*.71,'#162344',gold,2);
 for(let j=0;j<12;j++){
  const angle=Math.PI*j/6+t/2250;
  disk(cx+s*.85*Math.cos(angle),cy+s*.85*Math.sin(angle),s*.043,j%2?gold:aqua)
 }
 emberStone(g,cx,cy+s*.05*Math.cos(t/360),s*.013,t)
}
function kilnTag(w,h,t){
 kilnLens(w,h,t,490,540,1.2);
 g.fillStyle='#09142ca6';g.fillRect(0,0,w,h);
 const a=Math.min(w/325,h/235);
 g.save();g.translate(w*.5,h*.49);g.scale(a,a);g.rotate(-.08+.037*Math.sin(t/790));
 const metal=g.createLinearGradient(-84,-80,74,115);
 for(const [p,c] of [[0,'#5d7b93'],[.35,'#faffef'],[.62,'#95c2bf'],[1,'#354566']])metal.addColorStop(p,c);
 disk(0,5,103,'#081629');disk(0,0,102,metal,ink,4);disk(0,0,93,'#78acb2',cream,3);disk(0,0,86,'#c6dfcf',ink,2);
 disk(0,-68,9,'#142338',dim,2);text('GENESIS',0,-42,17,ink,'center',900);
 for(let i=-1;i<=1;i++){
  const x=24*i,y=-11+7*Math.abs(i);
  shape([[x-7,y+19],[x-9,y],[x+4,y-8],[x+9,y+3],[x+8,y+17]],'#48747c',ink,2)
 }
 starDisc(g,0,25,23,12,'#48747c',ink,2);
 text('LAST FERRY',0,58,13,ink,'center',800);
 starBurst(g,-78,-57,9+4*Math.sin(t/320),cream);g.restore()
}
function kilnFilm(d){
 const lift=d.type==='riftLift',bell=d.type==='bellWake',t=reduced?5500:now-d.started;
 const h=Math.min(H-146,W*1.39,710),w=Math.min(W-16,h*1.92),x=(W-w)/2,y=(H-h)/2-20;
 g.fillStyle='#0b142a';g.fillRect(0,0,W,H);
 text(lift?'ROUTE 13     /     CINDERFALL RIFT':bell?'EMBERDEEP     /     BELL COURT':'THE CRUCIBLE     /     FIRST CAST',W/2,y/2,14,aqua,'center',800,w-8);
 g.save();g.beginPath();g.roundRect(x,y,w,h,12);g.clip();g.translate(x,y);
 if(lift)riftMovie(w,h,t);else if(bell)bellMovie(w,h,t);else kilnSignal(w,h,t,progress.kiln.call);
 g.restore();
 const ready=t>=(lift?4580:bell?3960:3050);
 const title=lift?(t<2570?'Below the last light of the sea':'Emberdeep'):bell?(t<2860?'Tideclaw taps three times.':'The bell answers on its own.'):progress.kiln.call==='home'?'A line of light reaches Genesis.':'Light slips under the mountain.';
 text(title,W/2,y+h+(H-y-h-51)*.45,Math.min(20,w*.06),cream,'center',800,w);
 button(W/2-111,H-59,222,43,ready?(lift?'Step off the lift':bell?'Follow the sound':'Listen'):'Skip scene',lift?stepIntoKiln:bell?wakeKiln:hearKiln,ready?'gold':'subtle')
}
function kilnPanel(d){
 const intro=d.type==='kilnIntro',choice=d.type==='kilnCall',token=d.type==='kilnToken',wide=H<510&&W>=480;
 const {x,y,w,h,b}=centered(wide?800:482,wide?450:675);
 const l=x+16+(wide?Math.floor(w*.44):0),a=x+w-l-16,mid=l+a*.5,t=reduced?0:now;
 const bh=wide?42:46,by=b-bh-17,sy=by-(token?80:bh+86)-(d.type==='kilnEnd'?(wide&&h<342?bh-17:bh+8):0);
 const ax=wide?x+15:l,ay=wide?y+15:y+73,aw=wide?l-ax-16:a,ah=wide?h-30:sy-ay-11;
 const headline=intro?'Emberdeep':choice?'One last knock':token?'The ferry tag':'The First Bell';
 text(intro?'CHAPTER 14   /   PREVIEW':choice?'THE FIRST CAST':token?'EMBERDEEP   /   KEEPSAKE':'CHAPTER 14 COMPLETE',l,y+25,13,aqua,'left',800,a-30);
 text(headline,l,y+52,24,cream,'left',900,a-10);
 closeButton(x+w-27,y+26,intro?()=>openPanel('title'):closePanel);
 if(ah>10){
  g.save();g.beginPath();g.roundRect(ax,ay,aw,ah,12);g.clip();g.translate(ax,ay);
  if(intro)kilnLens(aw,ah,t,520,317,1.04);
  else if(token)kilnTag(aw,ah,t);
  else kilnSignal(aw,ah,3770+t%18000,choice?'both':progress.kiln.call);
  g.restore()
 }
 const lines=intro?['A bell waits beneath the seabed.','Follow the rails or go straight to town.','Preview progress stays separate.']:
  choice?['Where should Tideclaw send the signal?','Home reaches Dr. Lyra in Genesis.','Below follows the source of the knock.']:
  token?['The marks line up perfectly.','The last passenger was Tideclaw.','Visit Riven to see the tag again.']:
  [progress.kiln.call==='home'?'Your signal reached Dr. Lyra.':'Your signal reached the Wellspring.','Next route  ·  14  /  Moonpetal Way',progress.field.cleared.includes(13)?'The paper ferry is waiting.':'Defeat Bouldrake to open the way.'];
 (wide&&h<342&&d.type==='kilnEnd'?lines.slice(0,2):lines).forEach((line,i)=>text(line,mid,sy+7+i*23,i===0?16:14,[gold,cream,aqua][i],'center',i===0?800:600,a));
 if(intro){
  button(l,by-bh-8,a,bh,'Start Route 13',()=>startKiln());
  button(l,by,a,bh,'Go straight to Emberdeep',()=>startKiln(true),'sea')
 }else if(choice){
  button(l,by-bh-8,a,bh,'1   ·   Send it home',()=>sendKiln('home'),'sea');
  button(l,by,a,bh,'2   ·   Send it below',()=>sendKiln('below'))
 }else if(token){
  const q=kilnGoal();
  button(l,by,a*.36-4,bh,'Explore',closePanel,'subtle');button(l+a*.36+4,by,a*.64-4,bh,q.title,()=>go(q.target))
 }else{
  button(l,by-2*(bh+8),a,bh,progress.field.cleared.includes(13)?'Walk Moonpetal Way':'Find Bouldrake',beginPetal,'sea');
  button(l,by-bh-8,a*.53-4,bh,'Explore town',()=>enterRegion('emberdeep',80,17,'down'),'gold');
  button(l+a*.53+4,by-bh-8,a*.47-4,bh,'Replay signal',()=>openPanel('kilnEcho',{started:now}),'sea');
  button(l,by,a*.48-4,bh,'World map',openAtlas,'subtle');
  button(l+a*.48+4,by,a*.52-4,bh,'Keep exploring',closePanel,'subtle')
 }
}
function kilnKeys(k,dir){
 const t=modal?.type,enter=['e','enter',' '].includes(k),esc=k==='escape';
 if(t==='kilnArrival'||t==='bellRide14'){if(esc||enter)finishKilnView();return true}
 if(t==='quench'){towerKey(k,dir);return true}
 if(t==='kilnIntro'){
  if(esc)openPanel('title');else if(k==='2')startKiln(true);else if(k==='1'||enter)startKiln();
  return true
 }
 if(t==='kilnCall'){
  if(k==='1'||k==='2')sendKiln(k==='1'?'home':'below');else if(esc)closePanel();
  return true
 }
 if(t==='kilnEnd'){
  if(enter)beginPetal();
  else if(esc)closePanel();else if(k==='m')openAtlas();else if(k==='t')openPanel('title');else if(k==='r')openPanel('kilnEcho',{started:now});
  return true
 }
 if(['riftLift','bellWake','kilnEcho'].includes(t)){
  if(esc||enter)(t==='riftLift'?stepIntoKiln:t==='bellWake'?wakeKiln:hearKiln)();
  return true
 }
 return false
}
;
