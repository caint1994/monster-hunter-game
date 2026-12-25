'use strict';
// Doorways sit at the foot of each facade. The same colours and trade emblems
// repeat inside so that the buildings are recognisable even at phone scale.
const tidalDoors=[
 ['surfClinic','Reef Clinic',15,16,80,70],['fishMarket','Fish Market',25,16,88,67],
 ['sailLoft','Sail Loft',18,31,84,72],['tideLab','Tide Lab',39,15,94,80],
 ['lifeboat','Rescue Station',46,34,86,76],['stormTower','Storm Tower',65,18,84,121]
].map(([kind,name,x,y,w,h])=>({kind,name,x,y,w,h}));

const {tidalFacade,buildTidalRoom,paintTidalRoom}=(()=>{
 const ink='#232641',deep='#1c4160',oak='#80434a',wood='#ba6951',tan='#e7a565',cream='#ffe5ad',white='#fff8dc',
  gold='#ffaf35',lemon='#ffed75',coral='#ef574e',rust='#a7354a',sea='#08779b',mint='#61efda',ice='#acfff2',
  shadow='#23234154',leaf='#237763',lime='#abdf5c';
 const colours={
  surfClinic:['#146573','#18a39a','#76ebbb'],fishMarket:['#9c3249','#dc5145','#ff9860'],
  sailLoft:['#59407b','#8f5ba3','#e294cd'],tideLab:['#25458a','#128abe','#65e1eb'],
  lifeboat:['#a44134','#f4803f','#ffc552'],stormTower:['#2a3767','#4160a3','#7caddb']
 };
 function kit(c){
  const r=pencil(c);
  function box(x,y,w,h,col,line=ink){
   r(x+1,y,w-2,h,line);r(x,y+1,w,h-2,line);r(x+1,y+1,w-2,h-2,col)
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
    const v=Math.round(Math.sqrt(1-j*j/(h+.22)**2)*w);r(x-v,y+j,2*v+1,1,col)
   }
  }
  function ring(x,y,s){
   oval(x,y,s+1,s+1,ink);oval(x,y,s,s,white);
   for(const d of [-1,1]){
    r(x-2,y+s*d-(d>0?4:0),5,5,coral);r(x+s*d-(d>0?4:0),y-2,5,5,coral)
   }
   oval(x,y,s-4,s-4,ink);oval(x,y,s-5,s-5,deep)
  }
  function fish(x,y,col,d=1){
   for(let j=0;j<4;j++)r(x-6*d+j*d,y-3+j,1,7-2*j,col);
   oval(x+d,y,4,2,col);r(x,y-3,3,1,col);r(x-1,y+1,5,1,white);r(x+3*d,y-1,1,1,ink)
  }
  function cross(x,y){
   r(x-3,y-9,7,19,ink);r(x-9,y-3,19,7,ink);
   r(x-2,y-8,5,17,coral);r(x-8,y-2,17,5,coral);
   r(x-2,y-8,5,1,'#ffa96e');r(x-8,y-2,6,1,'#ffa96e')
  }
  function dinghy(x,y){
   r(x-1,y-17,2,20,oak);
   for(let j=0;j<15;j++){
    const w=Math.floor(.67*j)+1;
    r(x-w-1,y-15+j,w,1,j===11?coral:white);r(x+2,y-15+j,w,1,j===11?coral:cream)
   }
   for(let j=0;j<6;j++)r(x-14+j,y+j,29-2*j,1,j===0||j===5?ink:j===1?gold:wood);
   r(x+1,y-17,7,3,coral)
  }
  function star(x,y){
   r(x-3,y,7,1,lemon);r(x,y-3,1,7,lemon);r(x-1,y-1,3,3,white)
  }
  function plant(x,y){
   oval(x,y-1,9,2,shadow);box(x-6,y-9,13,9,wood);box(x-7,y-10,15,4,tan);
   r(x-3,y-6,2,4,cream);
   for(const [u,v] of [[-4,-15],[5,-13],[1,-20],[0,-12]]){
    oval(x+u,y+v,4,5,ink);oval(x+u,y+v,3,4,leaf);r(x+u-2,y+v-3,3,3,lime)
   }
  }
  function flag(x,y){
   r(x-1,y,3,16,ink);r(x,y+2,1,14,tan);
   for(let i=1;i<=13;i++){
    const v=y+(i>7?2:1);r(x+i,v,1,7,ink);r(x+i,v+1,1,5,i<8?coral:rust);r(x+i,v+1,1,1,gold)
   }
   r(x-1,y,3,2,lemon)
  }
  return {r,box,oval,ring,fish,cross,dinghy,star,plant,flag}
 }
 function tidalFacade(c,b){
  const {kind:k,w,h}=b,m=w/2,[dark,mid,light]=colours[k];
  const {r,box,oval,ring,fish,cross,dinghy,star,flag}=kit(c);
  c.save();c.translate(px(b.x)-m,b.y*16-h);
  const tower=k==='stormTower',lab=k==='tideLab',market=k==='fishMarket',sail=k==='sailLoft',rescue=k==='lifeboat';
  const base=h-34;
  r(4,h-5,w-7,5,shadow);
  if(tower){
   // Glass lantern room, cast iron gallery and a banded limestone shaft.
   flag(m,0);
   for(let j=0;j<11;j++){
    const a=j*2+1;r(m-a,12+j,a*2+1,2,ink);
    if(j){r(m-a+2,12+j,a*2-3,1,rust);r(m-a+2,12+j,a+1,1,coral);r(m-j,12+j,2,1,gold)}
   }
   box(m-21,23,43,21,dark);r(m-18,25,37,16,gold);r(m-15,26,31,14,lemon);
   oval(m,33,9,7,white);
   for(const d of [-16,-9,8,15])r(m+d,24,2,18,ink);
   for(let i=0;i<44;i++){
    const a=14+Math.floor(i/6),y=46+i,band=i>11&&i<24;
    r(m-a,y,2*a+1,1,ink);r(m-a+2,y,2*a-3,1,band?rust:tan);
    r(m-a+2,y,2*a-10,1,band?coral:cream);r(m-a+5,y,4,1,band?'#ff9c6c':white);
    if(i%5===0)r(m-a+2,y,2*a-3,1,'#793c5a26')
   }
   for(const y of [49,73]){box(m-4,y,9,10,deep);r(m-2,y+2,4,5,mint);r(m-1,y+2,2,5,ice)}
   for(let i=-24;i<=24;i+=6)r(m+i,37,2,9,ink);
   box(m-26,36,53,3,cream);box(m-26,43,53,5,dark);r(m-24,44,49,1,light)
  }
  if(lab){
   // Rounded glass observatory with white ribs.
   c.save();c.beginPath();c.rect(0,0,w,base+4);c.clip();
   oval(m,44,39,39,ink);oval(m,44,37,37,deep);oval(m,44,36,36,sea);
   oval(m-4,39,31,30,'#38bbd1');oval(m-10,31,20,18,'#79e2df');
   for(let y=8;y<42;y++){
    for(const s of [-1,0,1]){
     const u=m+s*Math.round(20*Math.sqrt(1-((44-y)/37)**2));
     r(u-2,y,4,1,deep);r(u-1,y,2,1,white)
    }
   }
   for(let i=0;i<8;i++)r(m-7-i,15+i,3,1,white);
   box(m-8,3,17,6,gold);star(m+13,14);c.restore()
  }
  box(5,base,w-10,32,tan);r(7,base+3,w-14,23,sail?'#cb7b53':cream);
  for(let y=base+7;y<h-7;y+=5){
   r(7,y,w-14,1,sail?oak:'#e6ad75');
   for(let x=8+(y%2)*7;x<w-9;x+=14)r(x,y-4,1,4,'#975b463b')
  }
  box(4,h-9,w-8,7,dark);r(6,h-8,w-12,2,light);
  for(const side of [-1,1]){
   const a=m+side*(m-9),x=m+side*(m-18);
   box(a-3,base+1,6,31,mid);r(a-2,base+3,2,27,light);
   box(a-4,base+27,8,6,tan);
   box(x-7,h-25,15,15,dark);r(x-5,h-23,11,11,sea);r(x-5,h-23,11,4,mint);
   r(x-5,h-23,11,1,ice);r(x,h-24,1,13,white);r(x-5,h-18,11,1,white);
   box(x-8,h-12,17,4,mid);r(x-7,h-11,15,1,white);
   if(rescue||market||tower){
    r(a,h-28,1,15,ink);oval(a,h-13,4,5,ink);oval(a,h-13,3,4,coral);r(a-3,h-14,7,3,white)
   }else{
    for(let i=-1;i<=1;i++){
     oval(x+i*5,h-14,4,3,leaf);r(x+i*5-1,h-16+(i?1:0),3,3,i?coral:lemon)
    }
   }
  }
  if(!lab){
   const roof=tower?base-8:base-22;
   if(!tower){
    if(rescue)flag(w-22,roof-14);
    else {box(w-25,roof-7,9,11,wood);box(w-27,roof-8,13,5,cream)}
   }
   for(let v=roof;v<base+3;v+=4){
    const a=1+Math.floor((base+2-v)*.55);
    box(a,v,w-2*a,6,mid);r(a+2,v+1,w-2*a-4,1,light);
    for(let x=a+4+v%3;x<w-a-4;x+=7){r(x,v+2,1,3,dark);r(x+1,v+2,1,2,light)}
   }
  }
  box(1,base+2,w-2,6,dark);r(3,base+3,w-6,2,light);
  // Brass trim and a very visible recessed entry.
  box(m-11,h-29,22,27,tan);box(m-9,h-28,18,26,deep);
  for(const x of [m-7,m+1]){
   r(x,h-24,6,18,mid);r(x,h-23,6,10,mint);r(x,h-23,6,3,ice);r(x,h-14,6,1,light)
  }
  r(m-3,h-12,6,2,lemon);
  box(m-13,h-6,26,5,wood);r(m-11,h-5,22,2,white);r(m-14,h-2,28,2,cream);
  if(market||sail){
   for(let n=0;n<12;n++){
    const a=2+Math.floor(n*(w-4)/12),z=Math.floor((n+1)*(w-4)/12)-a+2;
    box(a,base,w<86?z+1:z,12,n%2?cream:dark);r(a+1,base+1,z-2,7,n%2?white:mid)
   }
  }
  if(tower){ring(m,base+1,8)}
  else if(rescue){ring(m,base-8,14)}
  else if(sail){oval(m,base-9,17,16,ink);oval(m,base-9,15,14,deep);dinghy(m,base-3)}
  else if(market){
   box(m-18,base-24,37,23,deep);c.save();c.translate(m,base-13);c.scale(2,2);fish(0,0,lemon);c.restore()
  }else if(lab){
   // The lab's gilt nautilus, with a coiled inner whorl.
   const y=base-6;
   oval(m,y,15,14,ink);oval(m,y,13,12,deep);
   oval(m-1,y,9,9,gold);oval(m-2,y-1,8,7,lemon);
   for(let j=0;j<9;j++)r(m+j,y-2+j,10-j,3,j<4?lemon:gold);
   for(let j=0;j<55;j++){
    const a=j/5,s=1+j/8;
    r(m-2+s*Math.cos(a),y+s*Math.sin(a),2,1,oak)
   }
   star(m+7,y-6)
  }else{
   oval(m,base-9,15,15,ink);oval(m,base-9,13,13,gold);oval(m,base-9,11,11,white);cross(m,base-9)
  }
  c.restore()
 }
 function buildTidalRoom(kind){
  const W=15,H=13,cv=tileCanvas(240,208),c=cv.getContext('2d'),blocked=new Set();
  const {r,box,oval,ring,fish,cross,dinghy,star,plant}=kit(c),[dark,mid,light]=colours[kind];
  const clinic=kind==='surfClinic',market=kind==='fishMarket',loft=kind==='sailLoft',
   lab=kind==='tideLab',rescue=kind==='lifeboat',tiled=lab||clinic;
  function block(x,y,w=1,h=1){
   for(let u=x;u<x+w;u++)for(let v=y;v<y+h;v++)blocked.add(u+','+v)
  }
  function table(i,j,w,h,top=tan,side=wood){
   block(i,j,w,h);
   const x=i*16,y=j*16;
   r(x+2,y+2,w*16,h*16+1,shadow);box(x,y-5,w*16,h*16+5,side);
   box(x,y-6,w*16,h*16,top);r(x+2,y-5,w*16-4,2,white);
   for(let n=0;n<w;n++){
    const a=x+16*n,b=y+16*h-5;r(a+1,b,1,4,ink);r(a+6,b,5,1,cream)
   }
  }
  function seaView(x,y,w,h){
   box(x,y,w,h,dark);r(x+2,y+2,w-4,h-4,'#70d9f2');
   for(let i=0;i<w-4;i++){
    const u=x+2+i,dy=Math.round(3+2*Math.sin(i*.26)+1.2*Math.cos(i*.5));
    r(u,y+h-12-dy,1,dy,leaf);r(u,y+h-13-dy,1,2,lime)
   }
   r(x+2,y+h-12,w-4,10,sea);r(x+2,y+h-12,w-4,3,mint);
   for(let i=0;i<5;i++)r(x+4+i*7,y+h-6-i%3,3,1,ice);
   r(x+6,y+7,16,2,white);r(x+9,y+5,8,3,white);
   for(let i=0;i<6;i++)r(x+w-7-i,y+4+i,3,1,'#ffffffaa');
   for(let i=x+15;i<x+w-7;i+=16)r(i,y+1,2,h-2,white);
   box(x-2,y+h-2,w+4,5,wood);r(x,y+h-1,w,1,cream)
  }
  function cask(x,y){
   box(x-8,y-16,17,17,wood);r(x-5,y-14,4,12,tan);r(x+4,y-13,2,12,oak);
   for(const v of [y-10,y-4]){r(x-8,v,17,2,ink);r(x-5,v,8,1,cream)}
   oval(x,y-15,8,4,ink);oval(x,y-15,7,3,tan);r(x-5,y-15,11,1,wood)
  }
  function shelf(x,y,w,bottles=false){
   box(x,y,w,33,oak);r(x+2,y+3,w-4,27,ink);
   for(let i=0;i<3;i++){
    const v=y+10+i*10;
    for(let u=x+4;u<x+w-7;u+=6){
     const col=[coral,mint,lemon,white,'#cda4eb'][((u-x)+i)%5];
     if(bottles){r(u+1,v-7,2,3,white);r(u,v-5,4,5,col);r(u+1,v-4,1,2,white)}
     else{r(u,v-7,5,7,col);r(u,v-6,5,1,white);r(u+4,v-7,1,7,shadow)}
    }
    r(x+1,v,w-2,2,wood);r(x+2,v,w-4,1,tan)
   }
  }
  function terminal(x,y){
   box(x-19,y-14,38,23,deep);r(x-16,y-11,32,16,'#183657');r(x-17,y-13,34,1,ice);
   box(x-14,y+9,28,7,'#9bbccd');
   for(let j=0;j<8;j++)for(let k=0;k<2;k++)r(x-12+j*3,y+10+k*2,2,1,white);
   for(let j=-14;j<=14;j++){
    const h=clinic?Math.round(8*Math.sin(j*1.3)/(1+j*j*.18)):1+(j+14)*7%12;
    r(x+j,y-(clinic?4:8)+h,1,clinic?2:13-h,j%7===0?lemon:mint)
   }
  }
  function scroll(x,y){
   box(x-18,y-13,36,26,cream);
   for(let j=-15;j<14;j++){
    if(j%2===0)r(x+j,y+Math.sin(j*.27)*4,1,1,coral);
    if(j%9===0)oval(x+j,y+Math.cos(j*.3)*6,4,3,'#46b69f')
   }
   for(const u of [x-18,x+14])box(u,y-15,5,30,tan);
   star(x+9,y+5)
  }
  function potted(i,j){block(i,j);plant(px(i),py(j))}
  block(0,0,15,3);block(0,3,1,9);block(14,3,1,9);block(0,12,15);
  r(0,0,240,208,ink);r(6,4,228,40,tiled?'#b8e5db':loft?'#df9467':cream);
  for(let x=8;x<=232;x+=8){r(x,5,1,33,shadow);r(x+1,5,1,33,'#ffffff66')}
  for(const y of [3,37]){
   box(3,y,234,8,dark);r(5,y+1,230,3,mid);r(5,y+1,230,1,light)
  }
  const under=tiled?'#74a6ae':oak;
  r(16,45,208,147,under);
  for(let y=48;y<192;y+=tiled?16:8)for(let x=16;x<224;x+=16){
   const i=(x+y)>>4;
   const top=tiled?(lab?['#85becd','#9dccdd']:['#b5e0d9','#caede1'])[i%2]:['#d4935f','#e6ad71','#e9b37c'][i%3];
   r(x,y,16,tiled?16:8,under);r(x,y,15,tiled?15:7,top);r(x+1,y+1,14,1,'#fff7cf58');
   if(!tiled){r(x+15,y,1,7,y%32===0?oak:top);r(x+(i%8),y+4,6,1,'#855c4926')}
  }
  r(16,45,208,10,shadow);r(16,55,4,137,shadow);r(221,55,3,137,shadow);
  for(const x of [2,225]){
   box(x,3,13,200,mid);r(x+2,5,3,196,light);r(x+9,5,3,196,dark);
   for(let y=4;y<200;y+=31){box(x,y,13,6,dark);r(x+2,y+2,8,1,gold)}
  }
  for(const x of [2,136]){
   box(x,192,102,14,dark);r(x+1,193,100,7,mid);r(x+2,194,98,2,light)
  }
  for(let i=0;i<4;i++){r(104,192+i*4,32,3,wood);r(105,192+i*4,30,1,cream)}
  // Inlaid runner beneath the host and brass compass at the threshold.
  box(88,69,64,96,dark);box(90,71,60,92,cream);r(93,74,54,86,mid);
  for(const x of [95,143])for(let y=76;y<158;y+=7){r(x,y,2,4,light);r(x-1,y+1,4,2,light)}
  oval(120,133,19,19,dark);oval(120,133,17,17,light);oval(120,133,15,15,mid);
  for(let j=-13;j<=13;j++){
   const a=Math.floor(4-Math.abs(j)*.29);
   r(120-a,133+j,a*2+1,1,j<0?white:gold);r(120+j,133-a,1,a*2+1,j<0?gold:white)
  }
  oval(120,133,4,4,dark);oval(120,133,2,2,lemon);
  box(98,173,44,16,dark);r(101,175,38,12,mid);
  for(let j=0;j<4;j++)r(113+2*j,179+j,14-4*j,1,cream);
  if(clinic){
   shelf(19,8,59,true);shelf(162,8,59,true);seaView(85,7,70,31);
   oval(120,24,15,15,dark);oval(120,24,13,13,white);cross(120,24);
   for(const i of [2,10]){
    const x=16*i;
    table(i,4,3,3,white,dark);box(x+5,60,38,16,'#c4dfe2');r(x+7,62,34,10,white);
    box(x+2,77,44,27,mid);r(x+4,79,40,3,ice);r(x+4,83,40,2,light);
    for(let j=0;j<3;j++)r(x+7+15*j,87,2,15,dark);
    table(i,9,3,2,ice,dark);terminal(x+24,146);
    for(let j=0;j<3;j++){oval(x+9+15*j,164,5,3,dark);oval(x+9+15*j,163,4,2,j===1?gold:coral)}
    potted(i+1,3)
   }
  }else if(market){
   seaView(17,8,48,30);seaView(175,8,48,30);shelf(71,8,98,true);
   for(let j=0;j<26;j++)box(16+j*8,3,9,12,j%2?coral:white);
   for(const i of [2,10]){
    for(const j of [4,8]){
     table(i,j,3,2,'#92d9d9');
     const x=i*16,y=j*16;
     for(let k=0;k<24;k++)r(x+3+k*7%40,y-2+k*11%21,3,2,ice);
     for(let k=0;k<6;k++){
      const u=x+9+14*(k%3),v=y+5+Math.floor(k/3)*9;
      if(i===10&&j===8){
       oval(u,v,5,4,oak);oval(u,v,4,3,k%2?coral:gold);
       for(let f=-1;f<=1;f++)r(u+f*2,v-2,1,4,cream)
      }else fish(u,v,[sea,coral,gold][(i+j+k)%3],k%2?-1:1)
     }
     box(x+31,y+14,14,8,cream);r(x+34,y+17,8,1,oak)
    }
    for(let n=0;n<3;n++){block(i+n,10);cask(px(i+n),py(10))}
   }
  }else if(loft){
   seaView(81,7,78,31);dinghy(120,30);
   for(const x of [25,172]){
    box(x,11,44,4,wood);
    for(let j=0;j<5;j++){
     const a=x+3+j*8;
     box(a,14,7,23+j%2*5,[white,mid,light,mint,coral][j]);r(a+1,27,5,2,tan)
    }
   }
   table(2,5,3,5);box(35,79,42,63,cream);r(40,83,1,54,wood);
   for(let j=0;j<49;j++)r(41,84+j,2+Math.floor(j*.63),1,j%18<5?coral:white);
   table(10,5,3,2);box(165,84,35,12,ink);box(169,69,24,6,deep);r(170,74,6,11,deep);
   r(190,74,1,10,ink);oval(176,72,6,6,ink);oval(176,72,4,4,gold);r(176,70,1,5,oak);
   table(10,8,3,2);
   for(let i=0;i<4;i++){
    const x=167+i*11;box(x-4,122,10,23,oak);r(x-3,125,8,17,[mint,light,lemon,coral][i]);
    for(let y=126;y<=140;y+=3)r(x-3,y,8,1,'#ffffff66')
   }
   potted(12,4);potted(3,10)
  }else if(lab){
   // Rear aquarium. Wildlife swims in front of the distant reef.
   box(18,4,204,41,dark);r(21,7,198,35,deep);r(21,8,198,25,sea);r(21,8,198,8,'#20a8bc');
   for(let i=0;i<19;i++){
    const x=25+10*i;oval(x,39,5,2+i%2,'#95639a');
    for(let j=-1;j<=1;j++){
     const h=3+(i*11+j*5+5)%9;
     r(x+j*3,39-h,3,h,j?leaf:coral);r(x+j*3,39-h,2,2,j?lime:gold)
    }
   }
   for(const i of [2,10]){
    table(i,5,3,2,'#aecbde',dark);terminal(i*16+24,85);
    table(i,9,3,2,'#aecbde',dark);
    for(let j=0;j<2;j++){
     const x=i*16+12+24*j;
     box(x-10,129,20,35,deep);r(x-8,134,16,25,sea);r(x-7,135,3,22,mint);
     oval(x,147,5,6,i===2?(j?light:coral):(j?lime:gold));r(x-3,143,2,3,white);
     box(x-9,129,18,5,dark);box(x-9,159,18,5,dark);r(x-3,161,6,1,lemon)
    }
   }
  }else if(rescue){
   for(const x of [24,164]){
    seaView(x,8,52,30);ring(x+26,24,12)
   }
   scroll(120,23);
   for(let i=0;i<2;i++){
    const x=55+129*i;block(2+i*8,4,3,5);oval(x,106,22,40,shadow);
    oval(x,100,20,39,ink);oval(x,100,18,37,i?gold:coral);oval(x,100,14,32,cream);
    oval(x,100,12,30,oak);oval(x,100,10,27,wood);
    for(let j=0;j<3;j++)box(x-13,81+j*16,27,6,tan);
    r(x-1,61,2,9,white);r(x-19,97,4,6,white);r(x+16,97,4,6,white);
    ring(x,101,9);box(x-7,126,15,14,deep);r(x-4,128,9,2,ice);
    for(let n=0;n<3;n++){block(2+8*i+n,10);cask(x-15+16*n,173)}
   }
  }else{
   for(const x of [19,151])seaView(x,7,70,31);
   box(95,6,50,37,deep);
   for(let x=99;x<144;x+=7)r(x,8,1,32,sea);
   for(let y=10;y<40;y+=5)r(97,y,46,1,sea);
   for(const i of [2,10]){
    table(i,5,3,2,dark);
    table(i,9,3,2,dark,dark);
    const x=i*16+24;
    if(i===2)scroll(x,86);
    else{
     // The keeper's brass telescope on a cast iron tripod.
     oval(x,98,16,4,ink);
     for(let j=0;j<18;j++){
      for(const d of [-1,0,1])r(x-1+d*Math.round(j*.6),82+j,3,2,d?tan:wood)
     }
     for(let j=0;j<36;j++){
      const u=x-18+j,y=90-Math.round(j*.52),h=j<8?3:j<18?5:7;
      r(u,y-h,1,2*h+1,ink);r(u,y-h+1,1,2*h-1,j%10<2?oak:gold);
      r(u,y-h+2,1,2,white)
     }
     oval(x+18,72,4,8,ink);oval(x+18,72,3,6,sea);r(x+17,68,2,6,mint)
    }
    oval(x,152,18,12,ink);oval(x,152,15,10,gold);oval(x,152,11,7,white);
    for(const d of [-1,1])for(let j=0;j<8;j++)r(x-2+d*j,151-d*j,5,2,d<0?coral:sea);
    potted(i+1,3)
   }
  }
  return {W,H,cv,blocked,decor:[],surf:[]}
 }
 function paintTidalRoom(c,t,kind,cleared){
  if(kind!=='tideLab'&&kind!=='stormTower')return;
  const {r,oval,fish,star}=kit(c);
  if(kind==='tideLab'){
   for(let i=0;i<12;i++){
    const f=t/(1500+i*80)+i*2.72;
    fish(120+Math.cos(f)*(50+i*4),14+i%4*4+Math.sin(f*4)*2,[lemon,coral,ice][i%3],Math.sin(f)<0?1:-1);
    r(25+15*i,37-(t/104+i*7)%28,2,2,ice)
   }
   for(let x=29;x<210;x+=63)for(let j=0;j<14;j++)r(x-j,8+j,4,1,'#c3fffa44')
  }else{
   const col=cleared?mint:gold;
   oval(120,24,16,16,ink);oval(120,24,14,14,sea);oval(120,24,12,12,deep);
   const a=t/875;
   for(let j=1;j<12;j++)r(120+j*Math.cos(a),24+j*Math.sin(a),2,2,col);
   star(120,24);r(126,17,2,2,col);r(113,27,2,2,col)
  }
 }
 return {tidalFacade,buildTidalRoom,paintTidalRoom}
})();
