'use strict';
// The old lift, two terraces and cave approach retain their exact tile addresses.
// Build the new wards around them, then join the existing streets at their rims.
function buildGreaterEmberfall(){
 const W=84,H=62,w=W*16,h=H*16,old=buildEmberfall();
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c),rnd=prng(4397),n=k=>Math.floor(rnd()*k);
 const blocked=new Set(),steam=[],chimes=[],surf=[],land=new Uint8Array(W*H);
 const ink='#251e3b',coal='#3d2b49',steel='#65455c',clay='#a85e51',copper='#ce7042',amber='#ffa449',
  gold='#ffda77',silk='#fff7c0',red='#b52f43',scarlet='#f15638',teal='#15566b',blue='#278e9c',mint='#6bdcd2';
 const key=(i,j)=>i+','+j;
 const at=(i,j)=>land[i+j*W];
 function block(i,j,a=1,b=1){
  for(let y=j;y<j+b;y++)for(let x=i;x<i+a;x++)blocked.add(key(x,y))
 }
 function box(x,y,a,b,col,border=ink){
  r(x,y-1,a,b+2,border);r(x-1,y,a+2,b,border);r(x,y,a,b,col)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=Math.round(a*Math.sqrt(1-j*j/(b+.3)**2));r(x-d,y+j,2*d+1,1,col)
  }
 }
 function line(x,y,u,v,s,col){
  const len=Math.max(1,Math.abs(x-u),Math.abs(y-v));
  for(let i=0;i<=len;i++)r(x+i*(u-x)/len,y+i*(v-y)/len,s,s,col)
 }
 function glow(x,y,radius,col){
  const g=c.createRadialGradient(x,y,0,x,y,radius);
  g.addColorStop(0,col);g.addColorStop(1,'#ffc76000');
  c.fillStyle=g;c.fillRect(x-radius,y-radius,2*radius,2*radius)
 }
 // 1 original town, 2 basalt terrace, 3 brick street, 4 east-west bridge, 5 north-south bridge.
 for(let j=0;j<old.H;j++)for(let i=0;i<old.W;i++)if(!old.blocked.has(key(i,j)))land[j*W+i]=1;
 function street(path,radius=3.1,road=1.15){
  for(let k=1;k<path.length;k++){
   const [u,v]=path[k-1],[x,y]=path[k],a=x-u,b=y-v;
   for(let j=Math.max(0,Math.floor(Math.min(y,v)-radius));j<Math.min(H,Math.max(y,v)+radius+1);j++)
    for(let i=Math.max(0,Math.floor(Math.min(x,u)-radius));i<Math.min(W,Math.max(x,u)+radius+1);i++){
     const t=Math.max(0,Math.min(1,((i-u)*a+(j-v)*b)/(a*a+b*b)));
     const d=(i-u-t*a)**2+(j-v-t*b)**2;
     if(d<=radius*radius)land[j*W+i]=Math.max(at(i,j),road>=0&&d<=road*road?3:2)
    }
  }
 }
 function bridge(i,j,a,b){
  for(let y=j;y<j+b;y++)for(let x=i;x<i+a;x++)land[y*W+x]=a>b?4:5
 }
 // Lantern Market, ash orchards and the quay.
 street([[22,39],[22,45],[31,45]],4.6);
 street([[10,45],[15,45],[22,45]],4.7);
 street([[15,45],[14,50],[11,54],[7,54]],3.5);
 street([[8,45],[6,48],[7,54]],2.75,.8);
 street([[29,45],[31,48],[33,51],[33,54]],3.2);
 street([[21,47],[21,52],[24,54],[30,54]],2.6,.9);
 street([[14,41],[28,41]],3.8,-1);
 bridge(21,30,3,8);
 // East bank. Glass kilns to the north, brake house on the lower rail.
 street([[53,22],[60,22],[65,25],[70,25]],5.1);
 street([[54,22],[54,16],[58,15],[65,15]],4.7);
 street([[66,15],[71,12],[75,12]],3.45);
 street([[71,13],[73,17],[72,21],[70,25]],3.2,.76);
 street([[55,23],[56,28],[60,31],[66,31],[71,31],[77,32]],4);
 street([[57,27],[77,27]],3.8,-1);
 street([[75,27],[77,32]],3.4,.8);
 street([[70,24],[70,31]],3);
 street([[62,22],[62,31]],2.1,.8);
 bridge(44,20,7,3);
 // Pools, cooling stacks and the belfry above the lava lake.
 street([[45,46],[49,46],[54,46]],4.7);
 street([[43,45],[44,42],[49,41],[53,42],[54,46]],3,.95);
 street([[44,46],[47,50],[52,51],[56,49],[55,46]],3.3);
 street([[66,42],[66,47],[71,47],[75,49]],4.5);
 street([[63,47],[66,47],[66,52],[71,54],[75,49]],3.7);
 street([[70,42],[72,43]],4.8,-1);
 bridge(33,44,10,3);bridge(57,46,6,3);bridge(65,34,3,7);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!at(i,j))block(i,j);

 // Continue the sunset and the three ridgelines behind the glassworks.
 c.drawImage(old.cv,0,0);
 const sky=['#36214d','#513062','#77365e','#9e3f61','#d85357','#f37252','#ff914d','#ffad4c','#ffd26d','#ffe49a'];
 for(let j=0;j<10;j++)r(768,j*10,w-768,10,sky[j]);
 for(let k=0;k<52;k++){
  const a=768+n(w-768),b=n(72),l=12+n(49);
  r(a,b,l,2,'#ffbe784d');r(a+4,b-2,l*.68|0,2,'#ff866f44')
 }
 for(let k=0;k<3;k++)for(let x=768;x<w;x+=2){
  const y=68+k*27+Math.sin(x*.044+k)*14+Math.cos(x*.073+k*.4)*6-Math.abs(Math.sin(x*.0192+k))*27+n(3);
  r(x,y,2,160,['#af475a','#753653','#4b274a'][k]);r(x,y,2,2,['#de6c5f','#b1525d','#7a3d53'][k])
 }
 // Distant aqueduct carrying magma to the city.
 for(let x=778;x<w;x+=49){
  for(let j=0;j<44;j++){
   const d=Math.floor(Math.sqrt(22*22-(j-22)**2));
   r(x+j,91,1,37-d,coal);r(x+j,124-d,1,3,'#974154')
  }
  r(x+44,91,5,72,coal);r(x+44,93,2,70,'#a95453')
 }
 r(768,86,w-768,8,coal);r(768,87,w-768,4,scarlet);r(768,87,w-768,2,gold);
 for(let x=781;x<w;x+=49)r(x,83,6,12,coal);
 for(let x of [802,1103,1287]){
  glow(x,88,24,'#ff8c46b8');
  for(let k=0;k<96;k+=2){
   const a=x+Math.round(2*Math.sin(k/7))+n(2);
   r(a-6,87+k,12,2,red);r(a-4,87+k,8,2,scarlet);r(a-3,87+k,5,2,amber);r(a-2,87+k,2,2,gold)
  }
 }
 function basalt(x,y,a,b){
  oval(x,y,a,4,ink);
  for(let j=0;j<b;j++){
   const d=a-Math.round(j*a*.19/b)-Math.max(0,j-b+4);
   r(x-d,y-j,d*2,1,ink);r(x-d+1,y-j,d,1,steel);r(x-d+2,y-j,2,1,clay);r(x+1,y-j,d-2,1,coal)
  }
  oval(x,y-b,a-4,2,'#895865');r(x-a+6,y-b-2,a-4,1,'#f59767')
 }
 const magma=['#942644','#c32e36','#e34325','#f75a22','#ff8124','#ffb42e','#ffc645'];
 for(let y=153;y<h;y+=3)for(let x=y<576?768:0;x<w;x+=6){
  if(at(x>>4,y>>4))continue;
  const d=3+Math.sin(x*.033+y*.087)+Math.cos(x*.024-y*.052)+Math.sin(y*.05)+rnd()*.9;
  r(x,y,6,3,magma[Math.max(0,Math.min(6,Math.floor(d)))]);
  if(!n(3))r(x,y+1,3+n(8),1,n(3)?'#ffc448':'#ffe378');
  if(!n(110))surf.push([x,y,rnd()*6.28]);
  if(y>194&&!n(125))basalt(x,y,7+n(7),9+n(14))
 }
 for(let x=772;x<w;x+=17)basalt(x,168+n(9),12+n(7),17+n(24));
 for(let y=h-29;y<h+16;y+=18)for(let x=-8;x<w+10;x+=17)basalt(x+n(8),y+n(7),14+n(6),17+n(14));
 for(const p of old.surf)if(at(p[0]>>4,p[1]>>4)===0)surf.push(p);
 // Basalt columns support the lip of every new terrace.
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
  if(at(i,j)<2||at(i,j+1))continue;
  const x=i*16,y=(j+1)*16;
  r(x,y,16,20,ink);
  for(let k=0;k<16;k+=4){
   const a=16+n(7);
   r(x+k,y,4,a,ink);r(x+k,y+1,3,a-3,n(2)?coal:steel);r(x+k,y+2,1,a-5,clay);
   r(x+k,y+a-2,4,1,scarlet);r(x+k,y+a-1,4,1,amber)
  }
 }
 for(let j=1;j<H-1;j++)for(let i=1;i<W-1;i++){
  const a=at(i,j),x=i*16,y=j*16;
  if(a<2)continue;
  if(a>=4){
   const vertical=a===5;
   r(x,y,16,16,ink);
   for(let k=0;k<2;k++){
    const u=x+(vertical?0:k*8),v=y+(vertical?k*8:0);
    r(u,v,vertical?16:7,vertical?7:16,steel);
    r(u,v,vertical?16:1,vertical?1:16,'#d89375');
    r(u+3,v+3,2,2,ink)
   }
   for(const s of [-1,1]){
    if(at(i+s,j)!==5&&vertical){
     const u=x+(s>0?12:0);r(u,y,4,16,ink);r(u+1,y,2,16,amber);r(u,y+2,4,3,clay)
    }
    if(at(i,j+s)!==4&&!vertical){
     const v=y+(s>0?12:0);r(x,v,16,4,ink);r(x,v+1,16,2,amber);r(x+2,v,3,4,clay)
    }
   }
   continue
  }
  if(a===3){
   r(x,y,16,16,'#92535a');
   for(let k=0;k<4;k++){
    const u=x+(k%2)*8,v=y+(k>>1)*8;
    r(u+1,v+1,7,7,['#bf785e','#da9367','#c18067','#d68b6a'][n(4)]);r(u+1,v+1,7,1,'#f6b679')
   }
  }else{
   r(x,y,16,16,['#905a59','#975b5c','#9d655d','#9f6359'][n(4)]);
   for(let k=0;k<10;k++)r(x+n(15),y+n(15),2,1,n(4)?'#824e55':'#c27f61')
  }
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const b=at(i+dx,j+dy);
   if(b&&!(a===3&&b===2))continue;
   const u=x+(dx>0?13:0),v=y+(dy>0?13:0);
   r(u,v,dx?3:16,dy?3:16,b?'#934e53':ink);r(u+1,v+1,dx?1:14,dy?1:14,b?'#ecaf78':'#e5784f')
  }
 }
 // Pillars and eaves share a palette of lacquer, brass and verdigris.
 function column(x,y,h){
  box(x-4,y-h,9,h,clay);r(x-3,y-h,2,h,copper);r(x+2,y-h,3,h,coal);
  for(const v of [y-6,y-h+4]){box(x-6,v,13,5,steel);r(x-5,v,11,2,gold)}
 }
 function roof(x,y,w,h,col=teal){
  for(let j=0;j<h;j++){
   const d=w-Math.floor((h-j)**1.4*.32);
   r(x-d,y-h+j,2*d,1,ink); r(x-d+2,y-h+j,d*2-4,1,j%5?col:blue);
   for(let u=0;u<d;u+=7){r(x+u,y-h+j,1,1,ink);r(x-u,y-h+j,1,1,ink)}
   r(x-d+2,y-h+j,1,1,mint)
  }
  box(x-w,y-1,2*w,5,clay);r(x-w,y,2*w,1,gold);
  for(const d of [-1,1]){
   const u=x+d*w;box(u-3,y-3,6,6,amber);r(u-2,y-3,4,2,silk)
  }
 }
 function lanternString(i,u,j){
  const x=px(i),w=px(u)-x,y=py(j);
  for(let k=0;k<=w;k++){
   const v=y+Math.round(9*Math.sin(Math.PI*k/w));
   r(x+k,v,1,2,ink);
   if(k%20===10){
    const a=x+k,b=v+9;
    r(a-1,v,3,18,ink);r(a,v+12,1,6,gold);
    oval(a,b,6,6,ink);oval(a,b-1,5,5,k%40>10?red:teal);
    r(a-3,b-4,2,8,k%40>10?scarlet:mint);r(a-4,b-1,9,2,gold);
    box(a-2,b-8,5,2,amber)
   }
  }
 }
 function blossom(i,j){
  const x=px(i),y=py(j);
  block(i,j);
  oval(x,y,12,3,'#703547');box(x-3,y-20,7,20,clay);r(x+1,y-16,3,14,coal);
  for(let d of [-1,1])line(x,y-7,x+d*11,y-19,3,ink);
  for(const [a,b] of [[-8,-16],[7,-16],[-2,-21],[2,-15],[5,-24],[-7,-25],[0,-29]]){
   const s=7+n(5);
   oval(x+a,y+b,s,s-2,'#672941');oval(x+a,y+b-2,s-1,s-3,red);oval(x+a-1,y+b-4,s-2,s-5,scarlet);
   for(let k=0;k<11;k++)r(x+a+n(s*2)-s,y+b-6-n(6),3,2,n(3)?amber:gold)
  }
 }
 // Striped silk awnings, trays of fruit, stoneware and a lantern seller.
 function stall(i,j,type){
  const x=px(i),y=py(j),base=[teal,red,'#51437a'][type],trim=[blue,scarlet,'#aa639c'][type];
  block(i-2,j-3,5,4);
  box(x-30,y-39,61,37,coal);
  for(const d of [-1,1])column(x+d*29,y,42);
  box(x-33,y-9,67,11,base);r(x-33,y-8,67,2,gold);
  for(let k=-3;k<=3;k++){
   const u=x+k*8,b=y-13;
   if(type===1){
    r(u-1,b-9,3,13,gold);oval(u,b-3,4,6,ink);oval(u,b-3,3,5,k%2?amber:scarlet);r(u-2,b-4,5,2,silk)
   }else{
    oval(u,b,4,4,ink);oval(u,b-1,3,3,type?(k%2?mint:blue):(k%2?scarlet:amber));
    r(u-2,b-3,2,1,silk);r(u-2,b-6,5,2,type?gold:'#8cbc5f')
   }
  }
  for(let k=0;k<20;k++){
   const d=25+(k*.7|0);
   for(let j=0;j<9;j++){
    const a=x+Math.round((j-4.5)*d*2/9),b=x+Math.round((j-3.5)*d*2/9);
    r(a,y-49+k,b-a,1,j%2?(k%7?gold:silk):k%7?base:trim)
   }
  }
  for(let k=-4;k<=4;k++){
   oval(x+8*k,y-29,5,5,ink);oval(x+8*k,y-30,4,5,k%2?silk:trim)
  }
  box(x-27,y-52,55,4,base);r(x-26,y-52,52,1,gold)
 }
 stall(13,42,0);stall(23,42,1);stall(30,42,2);stall(16,49,1);stall(27,49,0);
 lanternString(13,23,39);lanternString(23,30,39);
 // The quay crane lowers loaded baskets over the rim of the lake.
 {
  const x=px(35),y=py(54);
  block(34,52,2,3);
  column(x-6,y,59);
  line(x-12,y-53,x+42,y-65,6,ink);line(x-10,y-53,x+42,y-65,3,amber);
  line(x-5,y-27,x+31,y-60,4,ink);line(x-6,y-27,x+30,y-60,2,copper);
  oval(x+40,y-62,7,7,ink);oval(x+40,y-62,5,5,gold);oval(x+40,y-62,3,3,coal);
  r(x+45,y-60,2,38,ink);line(x+45,y-27,x+35,y-15,2,ink);line(x+45,y-27,x+55,y-15,2,ink);
  box(x+33,y-15,25,12,clay);r(x+33,y-14,25,2,gold);
  for(let k=0;k<5;k++)r(x+34+k*5,y-11,2,7,coal)
 }
 // Two furnaces and an outdoor cooling rack of blown glass.
 function kiln(i,j){
  const x=px(i),y=py(j);
  block(i-2,j-4,5,5);
  box(x-11,y-78,23,60,steel);
  for(let k=1;k<5;k++){box(x-14,y-16*k,29,5,coal);r(x-13,y-16*k,27,1,gold)}
  box(x-16,y-81,33,8,ink);r(x-15,y-81,31,3,copper);steam.push([x,y-80,true]);
  for(const [size,col] of [[36,ink],[34,steel],[31,coal]]){
   oval(x,y-27,size,20,col);r(x-size,y-27,2*size+1,27,col)
  }
  box(x-36,y-18,73,20,steel);
  for(const d of [-1,1])column(x+31*d,y,26);
  for(const [size,col] of [[22,ink],[19,copper],[17,gold],[15,ink],[13,scarlet],[10,amber],[8,silk]]){
   oval(x,y-16,size,14,col);r(x-size,y-16,2*size+1,16,col)
  }
  for(let k=-2;k<=2;k++)r(x+5*k-1,y-16,2,16,ink);
  box(x-34,y-3,69,5,steel);r(x-32,y-3,65,1,gold);
  glow(x,y-9,35,'#ff893555')
 }
 kiln(55,13);kiln(62,13);
 // Framed panes of tinted glass cool under a tiled canopy.
 {
  const x=px(66),y=py(21);
  block(64,19,5,3);
  for(const d of [-1,1])column(x+d*33,y,40);
  box(x-33,y-39,67,32,coal);
  for(let k=0;k<6;k++){
   const u=x-30+k*10,v=y-31;
   box(u,v,9,23,k%2?teal:'#9d4067');
   r(u+1,v+1,6,19,k%2?blue:'#d55b6a');
   line(u+1,v+12,u+6,v+6,2,k%2?mint:gold);line(u+1,v+16,u+6,v+10,1,k%2?mint:gold);
   r(u+1,v+2,1,7,silk)
  }
  roof(x,y-34,39,14);box(x-31,y-6,63,6,steel);r(x-30,y-6,61,1,gold)
 }
 function crystal(i,j){
  const x=px(i),y=py(j);
  block(i,j);oval(x,y,12,4,ink);
  for(let k=-1;k<=1;k++){
   const u=x+k*6,h=k===0?24+n(9):12+n(6);
   for(let a=0;a<h;a++){
    const d=Math.min(5,Math.floor(a*.7)),v=y-h+a;
    r(u-d,v,d*2+1,1,ink);r(u-d+1,v,d,1,blue);r(u+1,v,d-1,1,teal);
    if(d>2)r(u-d+2,v,2,1,mint)
   }
   r(u-2,y-h+7,2,5,silk)
  }
 }
 // Rail lines descend past the pair of ore sheds to a buffer stop.
 {
  const x=px(55),y=py(27);
  for(let i=0;i<47;i++){
   box(x+i*8,y-13,5,17,coal);r(x+i*8,y-13,1,17,clay)
  }
  for(const v of [y-10,y]){
   r(x-1,v-2,380,5,ink);r(x,v-1,378,3,steel);r(x,v-1,378,1,'#f4c19c');
   for(let k=0;k<24;k++)r(x+k*16,v,2,2,ink)
  }
  // Reserve the moving cart and its coupling. Keep both sides passable.
  block(70,27,5);block(71,26,3);
  for(const i of [55,79]){
   const u=px(i);
   block(i,27);column(u,y+3,24);box(u-12,y-14,25,8,red);
   for(let k=0;k<3;k++)line(u-12+k*9,y-9,u-8+k*9,y-14,3,silk)
  }
  for(let i of [58,76]){
   const u=px(i);
   block(i-1,23,3,3);
   box(u-21,y-61,43,30,steel);
   for(let d of [-1,1])column(u+d*18,y-30,34);
   box(u-10,y-56,21,24,coal);r(u-8,y-55,17,5,amber);
   for(let j=-1;j<=1;j++)r(u+j*5-1,y-56,2,23,ink);
   roof(u,y-60,28,13)
  }
 }
 // A cogwheel press feeds the rail yard. The counterweight marks the turn
 // from the bridge towards the engineer, without obscuring the through path.
 function press(i,j){
  const x=px(i),y=py(j);
  block(i-1,j-2,3,3);
  box(x-23,y-13,47,13,coal);
  for(let s of [-1,1])column(x+s*16,y,24);
  const v=y-25;
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6,u=x+20*Math.cos(a),b=v+20*Math.sin(a);
   box(u-3,b-3,7,7,copper)
  }
  for(const [a,col] of [[21,ink],[19,copper],[17,gold],[16,coal],[14,steel]])oval(x,v,a,a,col);
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4;
   line(x-1,v-1,x-1+15*Math.cos(a),v-1+15*Math.sin(a),3,amber)
  }
  oval(x,v,8,8,ink);oval(x,v,6,6,amber);oval(x,v,3,3,coal)
 }
 press(59,20);press(51,27);
 // Steam gardens. The outer dark bands of each pool mark its impassable rim.
 for(let [i,j,a,b] of [[48,44,36,15],[52,48,32,14],[47,52,25,12],[56,49,21,9]]){
  const x=px(i),y=j*16+8;
  for(let u=-2;u<=2;u++)if(16*Math.abs(u)<a+6)block(i+u,j);
  for(const [k,col] of [[0,ink],[2,clay],[4,gold],[6,teal],[8,blue],[11,mint]])oval(x,y,a-k,Math.max(b-k,2),col);
  r(x-7,y-2,14,2,'#c5ffff');steam.push([x,y,false])
 }
 // Brass signal bell suspended over the high plaza.
 {
  const x=px(70),y=py(44);
  block(67,39,7,6);
  box(x-49,y-6,99,9,steel);r(x-48,y-6,97,2,gold);
  for(let d of [-1,1]){
   column(x+d*35,y-4,76);column(x+d*28,y-4,69)
  }
  roof(x,y-68,53,22);roof(x,y-86,34,14);box(x-5,y-113,11,15,clay);
  oval(x,y-111,6,6,gold);oval(x,y-111,3,3,silk);
  r(x-3,y-65,7,15,ink);oval(x,y-11,6,6,ink);oval(x,y-12,4,4,amber);
  for(let k=0;k<38;k++){
   const d=12+Math.floor(Math.sin(Math.min(k,12)/8)*5)+Math.floor(Math.max(0,k-27)*.5);
   r(x-d,y-54+k,d*2+1,1,ink);r(x-d+2,y-54+k,d*2-3,1,copper);
   r(x-d+5,y-54+k,d+1,1,amber);r(x-d+8,y-54+k,3,1,gold)
  }
  for(let k of [0,5]){box(x-23,y-20+k,47,4,copper);r(x-22,y-20+k,45,1,gold)}
  for(let j=-6;j<=6;j++){
   const a=6-Math.abs(j);r(x-a,y-33+j,2*a+1,1,red);r(x,y-33+j,2,1,gold)
  }
  chimes.push([x-46,y-63],[x+46,y-63])
 }
 for(let [i,j] of [[7,43],[8,44],[6,46],[10,48],[5,50],[9,51],[6,53],[10,54],[12,53],[12,55],[15,52],[17,43],[19,41],[26,44],[30,52],[21,55],[64,44],[75,45],[71,51],[64,51],[74,53],[44,49],[54,51],[53,44],[41,43],[46,40]])blossom(i,j);
 for(let [i,j] of [[51,17],[58,12],[67,13],[69,15],[73,10],[77,13],[75,16],[73,20],[54,25],[58,30],[64,29],[72,29],[79,31],[68,33],[49,39],[56,47],[76,51],[68,52],[31,53],[12,48]])crystal(i,j);
 for(let [i,j] of [[20,37],[24,37],[9,43],[20,48],[24,48],[29,47],[13,55],[32,43],[31,50],[43,47],[52,45],[56,45],[63,45],[64,41],[68,41],[74,48],[68,55],[51,19],[51,24],[57,19],[65,17],[72,14],[59,26],[65,26],[74,26],[59,32],[64,33],[75,33]]){
  block(i,j);lantern(c,px(i),py(j));glow(px(i),py(j)-21,18,'#ffd76e55')
 }
 // Avoid restoring old bookmarks inside isolated pockets behind scenery.
 const q=[24*W+8],seen=new Uint8Array(W*H);
 seen[q[0]]=1;
 for(let i=0;i<q.length;i++)for(const a of [q[i]-1,q[i]+1,q[i]-W,q[i]+W]){
  if(!seen[a]&&at(a%W,Math.floor(a/W))&&!blocked.has(key(a%W,Math.floor(a/W)))){
   seen[a]=1;q.push(a)
  }
 }
 for(let i=0;i<seen.length;i++)if(!seen[i])block(i%W,Math.floor(i/W));
 return {W,H,cv,blocked,decor:[],surf,steam,chimes,land,coreGrid:old.coreGrid}
}

function paintGreaterEmberfall(c,t){
 const r=pencil(c);
 const near=(x,y,pad)=>x+pad>=cameraX&&x-pad<=cameraX+surface.width&&y+pad>=cameraY&&y-pad<=cameraY+surface.height;
 for(let [x,y,smoke] of world.steam){
  if(!near(x,y,64))continue;
  for(let k=0;k<7;k++){
   const f=(t/2600+k/7+x*.01)%1,u=x+Math.sin(f*6+y)*5+f*f*15,v=y-f*(smoke?55:40),a=3+Math.floor(f*4);
   r(u-a,v-2,a*2,5,smoke?'#72445a88':'#ceffff88');r(u-a+2,v-4,2*a-4,9,smoke?'#ae61716f':'#f6ffff59')
  }
 }
 for(const [x,y] of world.chimes){
  if(!near(x,y,40))continue;
  const f=Math.sin(t/540+x)*4;
  for(let i=0;i<31;i++)r(x+i*f/31,y+i,2,1,i<14?'#251e3b':i<25?'#ef502e':'#ffcf56');
  r(x+f-2,y+15,7,11,'#b6383c');r(x+f,y+16,2,8,'#ffc461')
 }
 const cleared=progress.field?.cleared.includes(3),brake=progress.fire.fall?.brake;
 const x=px(71)+(cleared?29:brake?0:10+Math.round(8*Math.sin(t/160))),y=py(27);
 if(!near(x,y,64))return;
 const ink='#251e3b';
 if(!cleared){
  const u=px(68)+16;
  r(u,y-11,x-u-10,5,ink);
  for(let a=u;a<x-13;a+=5){
   r(a,y-10,4,3,'#ffb349');r(a+1,y-9,2,1,ink)
  }
 }
 for(let v=0;v<22;v++){
  const a=19-(v>>2);r(x-a,y-28+v,2*a+1,1,ink);r(x-a+2,y-28+v,2*a-3,1,v<4?'#ffbc46':'#825167');
  if(v>5)r(x-a+3,y-28+v,2,1,'#e19460')
 }
 for(let i=-1;i<=1;i++){
  const u=x+10*i;
  r(u-5,y-32-i*2,10,7,ink);r(u-3,y-33-i*2,7,5,'#805363');r(u-3,y-33-i*2,5,1,'#eea05c')
 }
 r(x-19,y-27,39,3,'#ffbd43');r(x-18,y-15,37,3,ink);r(x-4,y-18,9,9,'#d55336');r(x-2,y-16,5,5,'#ffcf57');
 for(let d of [-1,1]){
  const a=x+10*d;r(a-5,y-8,11,9,ink);r(a-3,y-6,7,5,'#ffaf48');r(a-1,y-5,3,3,ink);
  if(!brake&&!cleared)for(let k=0;k<5;k++){
   const f=(t/410+k/5)%1;r(a+f*13,y-19*f*(1-f),2,2,k%2?'#fff5a7':'#ff8f35')
  }
 }
}
