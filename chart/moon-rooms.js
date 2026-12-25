'use strict';
// The reef's interiors share a pearl-and-brass doorway. Furniture, islands
// and their collision masks are drawn together. Only the light, instruments
// and uncollected objects need to be painted again on each frame.
const moonRooms=(()=>{
 const keys=['moonClinic','moonMart','moonHome','moonLab','moonCave'];
 const hosts={
  moonClinic:['moonNurse','Medic Vale','eira','Heal'],
  moonMart:['moonVendor','Trader Suki','merchant','Shop'],
  moonHome:['moonFisher','Netmaker June','neighbour','Talk'],
  moonLab:['moonDoctor','Dr. Oriel','lyra','Talk']
 };
 function people(id){
  if(!hosts[id])return [];
  const [kind,name,skin,action]=hosts[id];
  return [{kind,name,skin,dir:'down',x:7,y:5,type:'person',action}]
 }
 const spawn=id=>id==='moonCave'?[22,34]:[7,10];
 const shards=[[5,26],[6,8],[26,18],[39,8],[38,28]].map(([x,y],n)=>({
  kind:'moonShard'+n,n,x,y,type:'treasure',action:'Collect',name:'Glowing fragment'
 }));
 const chest={kind:'moonCaveChest',name:'Crystal chest',x:22,y:6,type:'treasure',action:'Open'};
 function objects(id){
  const [x,y]=spawn(id),list=[{kind:'moonExit',name:'Moonwake Reef',x,y:y+1,type:'site',action:'Leave',w:38,h:12}];
  if(id==='moonHome')list.push({kind:'moonLog',name:'Fishing log',type:'treasure',x:11,y:9,action:'Read'});
  if(id==='moonLab')list.push({kind:'moonScope',name:'Signal reader',type:'treasure',x:3,y:9,action:'Read'});
  if(id==='moonCave'){
   for(const a of shards)if(!progress.moon.shards.includes(a.n))list.push(a);
   if(!progress.moon.found.includes(chest.kind))list.push(chest)
  }
  return list
 }

 const ink='#171632',navy='#20234d',shadow='#160f396b',oak='#783851',wood='#b75c48',
  brass='#b87042',gold='#ffb84e',lemon='#ffed90',pearl='#fffcec',
  sky='#a5f8ff',aqua='#47e3ed',teal='#0d8195',blue='#356acc',plum='#5a3a87',
  pink='#ff8bb4',coral='#ee4866',mint='#71ffbd',steel='#415680',silver='#95b1d7';
 function brushes(c){
  const r=pencil(c);
  function box(x,y,w,h,col,line=ink){
   r(x+1,y,w-2,h,line);r(x,y+1,w,h-2,line);r(x+1,y+1,w-2,h-2,col)
  }
  function oval(x,y,w,h,col){
   for(let i=-h;i<=h;i++){
    const a=Math.round(w*Math.sqrt(1-(i/(h+.25))**2));
    r(x-a,y+i,2*a+1,1,col)
   }
  }
  function shine(x,y,col=lemon,s=3){
   r(x-s,y,s*2+1,1,col);r(x,y-s,1,s*2+1,col);r(x-1,y-1,3,3,pearl)
  }
  // Soft halos are baked into the low-resolution background.
  function glow(x,y,size,col){
   const grad=c.createRadialGradient(x,y,0,x,y,size);
   grad.addColorStop(0,col+'83');grad.addColorStop(.45,col+'32');grad.addColorStop(1,col+'00');
   r(x-size,y-size,size*2,size*2,grad)
  }
  function wedge(x,y,s,col){
   for(let i=-s;i<=s;i++)r(x-s+Math.abs(i),y+i,1+2*(s-Math.abs(i)),1,col)
  }
  function cutGem(x,y,w,h,tilt,p){
   for(let i=0;i<h;i++){
    const f=i/h,top=f<.26,l=x+Math.round(tilt*(1-f)),v=y+i-h;
    const a=1+Math.round(w*Math.min(1,f*4,(1-f)*3+.6)),b=Math.round(a*(.32-f*.8));
    r(l-a-1,v,a*2+3,1,ink);r(l-a,v,a*2+1,1,p[0]);
    r(l-a,v,a+b,1,p[1]);r(l+b,v,a-b,1,top?p[2]:p[0]);
    r(l-a,v,1,1,p[2]);r(l+b,v,1,1,top?pearl:p[2]);
    if(f>.28&&f<.47)r(l-a+2,v,1,1,pearl)
   }
  }
  return {r,box,oval,shine,glow,wedge,cutGem}
 }
 function room(id){
  const W=15,H=13,cv=tileCanvas(240,208),c=cv.getContext('2d'),blocked=new Set();
  const {r,box,oval,shine,glow,wedge,cutGem}=brushes(c);
  const clinic=id==='moonClinic',mart=id==='moonMart',home=id==='moonHome',lab=id==='moonLab';
  const [shade,mid,light]=clinic?['#1b5268','#139499','#5de3c7']:mart?['#572657','#ac3d77','#ff8da2']:
   home?['#542c54','#a95152','#f28a59']:['#293e72','#3868b6','#77e6ff'];
  function block(i,j,a=1,b=1){
   for(let x=i;x<i+a;x++)for(let y=j;y<j+b;y++)blocked.add(x+','+y)
  }
  function counter(i,j,w,h,col=brass){
   const x=i*16,y=j*16,a=w*16,b=h*16;
   block(i,j,w,h);r(x+1,y+2,a,b,shadow);box(x,y-5,a,b+6,shade);
   for(let u=x;u<x+a;u+=16){
    box(u,y+b-8,16,7,mid);r(u+6,y+b-6,5,1,lemon)
   }
   box(x,y-8,a,b,col);r(x+1,y-7,a-2,2,pearl);r(x+2,y+b-11,a-4,2,gold)
  }
  function windowAt(x,w){
   box(x,10,w,34,shade);box(x+1,11,w-2,30,gold);
   r(x+3,13,w-6,26,navy);r(x+3,19,w-6,17,'#424a9e');r(x+3,23,w-6,9,'#6964c8');
   for(let i=0;i<15;i++)r(x+4+(i*23)%(w-9),14+(i*13)%11,1,1,sky);
   const u=x+Math.floor(w*.4);
   oval(u,20,6,6,lemon);oval(u,20,5,5,pearl);
   for(let j=3;j<w-3;j++){
    const d=3+Math.round(1.8*Math.cos(j/2.8)+1.5*Math.cos(j/5));
    r(x+j,31-d,1,d,navy)
   }
   r(x+3,30,w-6,9,'#187db8');r(x+3,30,w-6,1,aqua);
   for(let j=0;j<4;j++){
    r(u-5+j,30+j*2,11-j*2,1,j%2?sky:lemon);
    r(x+w-15+j,32+j*2,5,1,aqua)
   }
   for(let j=x+14;j<x+w-10;j+=18){r(j,12,2,27,shade);r(j,12,1,27,'#ffffff90')}
   box(x-2,40,w+4,4,brass);r(x,41,w,1,lemon);glow(u,22,26,'#adabff')
  }
  function bottles(x,y,w,rows){
   box(x,y,w,rows*12+3,shade);
   for(let j=0;j<rows;j++){
    const v=y+12*j+12;
    r(x+2,v-9,w-4,9,ink);r(x+1,v,w-2,2,brass);r(x+2,v,w-4,1,lemon);
    for(let i=4;i<w-6;i+=7){
     const a=x+i,col=[mint,gold,pink,aqua,'#aa84ef'][((i+j)%5)];
     if(home||lab&&j===1){
      r(a,v-8,6,8,col);r(a,v-6,5,1,pearl);r(a,v-2,6,1,shadow)
     }else{
      r(a+1,v-8,3,5,silver);r(a+1,v-9,3,2,gold);
      r(a,v-6,5,6,col);r(a+1,v-5,1,3,pearl);r(a,v-1,5,1,shadow)
     }
    }
   }
  }
  function lamp(x,y){
   r(x,4,1,y-3,ink);oval(x,y,6,8,ink);oval(x,y,5,7,gold);oval(x,y,4,6,lemon);
   for(const j of [-7,6])box(x-4,y+j,9,4,brass);
   wedge(x,y+12,2,gold);glow(x,y,23,'#ffc158');shine(x,y,pearl)
  }
  function planter(x,y){
   oval(x,y+1,8,3,shadow);box(x-6,y-10,13,12,mid);box(x-8,y-11,17,5,gold);r(x-5,y-10,11,1,lemon);
   for(let j=-2;j<=2;j++){
    const f=y-19+Math.abs(j)*3,a=x+j*3;
    oval(a,f,4,5,'#16546b');oval(a,f-1,3,4,'#16bb9f');r(a-1,f-3,2,4,mint)
   }
   for(let d=-1;d<=1;d++)wedge(x+d*5,y-21+Math.abs(d)*4,3,d?pink:pearl)
  }

  block(0,0,15,3);block(0,3,1,9);block(14,3,1,9);block(0,12,15);
  r(0,0,240,208,ink);
  // Decking in the cottage and shop. Glazed tiles in both research rooms.
  for(let j=3;j<12;j++)for(let i=1;i<14;i++){
   const x=i*16,y=j*16;
   if(clinic||lab){
    const tile=clinic?['#b1dfdd','#99d1d4']:['#536fa0','#4c6795'];
    r(x,y,16,16,shade);r(x,y,15,15,tile[(i+j)%2]);r(x,y,15,1,'#ffffff59');r(x,y,1,15,'#ffffff34');
    r(x+1,y+1,2,2,'#ffffff51');r(x+12,y+12,2,2,'#2029522d')
   }else for(let d=0;d<=8;d+=8){
    const a=(i*3+j+d)%4;
    r(x,y+d,16,7,['#c36c50','#d67b52','#e5895d','#d87658'][a]);
    r(x,y+d,16,1,'#ffc680');r(x,y+d+3,2+3*a,1,'#a95952');
    if(!a)r(x,y+d,1,7,oak)
   }
  }
  for(let d=0;d<6;d++){
   const alpha=(.08-d*.009).toFixed(3);
   r(16,46,208,14-2*d,'rgba(23,15,48,'+alpha+')');
   for(const x of [16,210+2*d])r(x,47,14-2*d,145,'rgba(23,15,48,'+alpha+')')
  }
  r(3,4,234,40,shade);
  for(let x=14;x<225;x+=9){r(x,5,8,37,mid);r(x,5,2,37,'#ffffff2d')}
  for(const y of [2,41]){
   box(2,y,236,7,shade);r(4,y+1,232,3,mid);r(4,y+1,232,1,light);r(4,y+5,232,1,brass)
  }
  for(const x of [2,225]){
   box(x,2,13,202,shade);r(x+1,3,8,201,mid);r(x+1,3,2,200,light);
   for(let y=4;y<202;y+=46){
    box(x,y,13,7,brass);r(x+1,y+1,11,2,lemon);wedge(x+6,y+3,2,shade)
   }
  }
  for(const x of [2,137]){
   box(x,192,101,14,shade);r(x+1,193,99,6,mid);r(x+1,194,99,1,light);
   for(let j=0;j<6;j++)r(x+5+j*17,200,7,1,brass)
  }
  for(let j=0;j<4;j++){r(103,192+j*4,34,3,wood);r(104,192+j*4,32,1,lemon)}
  box(99,175,42,16,shade);r(101,177,38,12,mid);
  for(let j=0;j<5;j++)r(112+j*2,181+j,16-4*j,1,pearl);
  // Each runner bears the crest of the household.
  for(let x=96;x<147;x+=5)r(x,67,2,103,lemon);
  box(88,72,65,93,shade);box(90,74,61,89,gold);box(92,76,57,85,mid);
  for(const x of [96,144])for(let y=81;y<161;y+=11){
   wedge(x,y,3,shade);wedge(x,y,1,light)
  }
  for(const [size,col] of [[22,shade],[21,light],[19,shade],[18,navy]])oval(120,127,size,size,col);
  for(let j=0;j<8;j++){
   const u=j*Math.PI/4;
   wedge(120+15*Math.cos(u),127+15*Math.sin(u),1,j%2?light:gold)
  }
  if(clinic){
   // Cream cross set against a sea-green medical seal.
   oval(120,127,12,12,teal);r(117,118,7,19,pearl);r(111,124,19,7,pearl)
  }else if(home){
   oval(120,122,5,5,lemon);oval(120,122,3,3,navy);
   r(119,125,3,12,gold);r(114,126,13,2,lemon);
   for(let x=-10;x<=10;x++)r(120+x,135-x*x/16,1,3,lemon)
  }else if(mart){
   wedge(120,127,11,gold);wedge(120,127,9,coral);wedge(120,127,6,pink);shine(120,127,lemon,5)
  }else{
   oval(120,127,11,11,lemon);oval(124,123,9,9,navy);shine(127,122,aqua)
  }
  for(const i of [1,13]){block(i,11);planter(px(i),py(11))}
  if(home){
   windowAt(25,51);windowAt(164,51);
   box(87,8,66,34,oak);r(89,10,62,30,wood);
   // Floats above June's knotted seine.
   for(let i=0;i<51;i++)for(let j=0;j<21;j++){
    if((i+j)%8&&(i-j)%8)continue;
    r(95+i,12+j+4*Math.sin(i/16),1,1,lemon)
   }
   for(let i=0;i<6;i++)box(93+i*10,9+5*Math.sin(i*.65),6,8,i%2?coral:pearl)
  }else{
   bottles(24,6,51,3);bottles(165,6,51,3);
   windowAt(81,78)
  }
  for(const x of [19,221])lamp(x,24);
  if(clinic){
   for(const i of [2,10]){
    const x=i*16;
    counter(i,4,3,3,silver);
    box(x+2,57,44,16,'#9cdde2',steel);r(x+4,59,40,10,pearl);
    box(x+1,71,46,26,teal);r(x+2,72,44,22,light);r(x+3,74,42,3,pearl);
    r(x+3,91,42,2,pearl);r(x+21,79,5,10,mid);r(x+18,82,11,4,mid);
    counter(i,9,3,2,steel);
    box(x+3,123,42,28,ink);r(x+5,125,38,22,teal);r(x+6,126,36,20,navy);
    for(let j=0;j<3;j++)r(x+8,131+j*5,32,1,'#206184');
    for(let j=0;j<4;j++)box(x+3+j*11,151,9,6,j===0?gold:j===1?coral:mint)
   }
  }else if(mart){
   for(let i=0;i<16;i++){
    const x=12+i*13,col=i%2?pearl:pink;
    box(x,1,15,11,col);oval(x+7,11,7,4,ink);oval(x+7,10,6,4,col);
    r(x+2,2,10,3,i%2?lemon:coral)
   }
   for(const [i,j] of [[2,4],[10,4],[2,9],[10,9]]){
    const u=px(i+1),v=py(j);
    counter(i,j,3,2,wood);
    if(i===10&&j===9){
     box(u-20,v-14,24,20,steel);box(u-19,v-21,22,13,navy);r(u-16,v-18,16,7,teal);
     for(let n=0;n<4;n++)for(let k=0;k<2;k++)r(u-17+n*5,v-6+k*5,4,4,k?pearl:mint);
     for(let n=0;n<3;n++){oval(u+11+n,v+4-3*n,7,3,oak);oval(u+11+n,v+3-3*n,6,2,gold);r(u+8+n,v+2-3*n,5,1,lemon)}
    }else{
     for(let n=0;n<6;n++){
      const x=u-14+14*(n%3),y=v-9+14*Math.floor(n/3);
      if(i===10){
       wedge(x,y,7,ink);wedge(x,y,6,plum);wedge(x,y-1,5,'#a784ff');shine(x-1,y-2,pink,2)
      }else if(j===4){
       r(x-3,y-11,7,7,steel);box(x-3,y-12,7,4,gold);oval(x,y,6,6,ink);oval(x,y,5,5,coral);
       r(x-4,y-3,8,2,pink);r(x-3,y-3,2,3,pearl)
      }else{
       oval(x,y,6,6,ink);oval(x,y,5,5,gold);oval(x,y,3,3,teal);oval(x,y,2,2,mint);r(x-2,y-3,2,2,pearl)
      }
     }
    }
   }
  }else if(home){
   // Patchwork bed, tea service, a skiff's wheel and June's fishing log.
   counter(2,4,3,3,oak);box(34,58,44,15,'#eab487');r(36,59,40,11,pearl);
   box(33,72,46,27,plum);
   for(let i=0;i<5;i++)for(let j=0;j<3;j++){
    const x=36+8*i,y=74+8*j;
    r(x,y,7,7,(i+j)%2?pink:coral);wedge(x+3,y+3,2,(i+j)%2?lemon:gold)
   }
   block(2,9,3,2);oval(56,163,24,10,shadow);oval(56,154,24,17,ink);oval(56,154,23,16,wood);oval(56,149,24,17,ink);oval(56,149,23,16,gold);oval(56,149,21,14,'#f6c993');
   for(let d of [-1,1]){
    const x=56+11*d;
    oval(x,154,7,5,teal);oval(x,153,6,4,pearl);box(x-4,145,9,9,blue);oval(x,146,4,3,pearl);oval(x,146,3,2,oak)
   }
   oval(56,142,7,6,coral);oval(56,138,5,3,gold);r(55,132,3,5,lemon);
   counter(10,4,3,2,oak);oval(184,65,18,18,ink);oval(184,65,17,17,brass);oval(184,65,14,14,lemon);oval(184,65,12,12,navy);
   for(let j=0;j<8;j++)for(let k=0;k<22;k++)r(183+k*Math.cos(j*.7854),64+k*Math.sin(j*.7854),3,3,brass);
   oval(184,65,6,6,ink);oval(184,65,5,5,gold);wedge(184,65,4,sky);
   counter(10,9,3,2,oak);
   for(let j=-19;j<=19;j++){
    const y=140-Math.round(Math.sin(Math.abs(j)*.16)*4);
    r(184+j,y,1,23,wood);r(184+j,y,1,20,j?pearl:gold);
    if(Math.abs(j)>3&&Math.abs(j)<16)for(let k=0;k<4;k++)r(184+j,y+4+4*k,1,1,steel)
   }
   r(180,151,3,9,coral)
  }else{
   // Specimens suspended over copper coils, with a darkroom signal reader.
   for(const i of [2,10]){
    const x=px(i+1);
    block(i,4,3,3);
    for(const v of [102,97,91]){
     oval(x,v,24,8,ink);oval(x,v-1,22,6,mid);oval(x,v-1,19,5,sky);oval(x,v-1,17,4,teal)
    }
    box(x-19,49,39,43,navy);oval(x,89,18,6,teal);r(x-18,50,37,40,'#113b69');
    for(const d of [-17,15])r(x+d,51,3,39,'#368aae');
    r(x-15,52,2,37,sky);r(x+11,51,2,38,aqua);
    oval(x,51,20,8,ink);oval(x,50,18,6,mid);oval(x,49,15,5,sky);oval(x,48,12,4,navy);
    cutGem(x,84,8,24,2,i===2?[blue,aqua,sky]:[plum,'#af76ff',pink]);
    glow(x,73,29,i===2?aqua:'#cf96ff');
    counter(i,9,3,2,steel);box(x-21,120,43,31,navy);box(x-19,122,39,26,teal);
    r(x-17,124,35,22,navy);
    for(let j=0;j<3;j++){
     r(x-9+9*j,125,1,20,'#215678');r(x-16,129+5*j,33,1,'#215678')
    }
    for(let j=0;j<5;j++)box(x-18+j*8,152,7,6,j===3?mint:silver);
    if(i===10)for(let j=0;j<14;j++){
     const a=j%4===2?2:1;
     r(x-15+2*j,128,a,13,pearl)
    }
   }
  }
  return {W,H,cv,blocked,decor:[],surf:[]}
 }
 // The caves sit above a second, underground sea. Two loops meet at the
 // turquoise chamber. Broad rope bridges mark the way back to the entrance.
 const stone=[
  ['#364678','#446296','#557db2','#a0bbf5','#6873cf','#9a9fff',sky],
  ['#1a4b6c','#226684','#338da2','#7ee6dc','#0bbfd0','#56ffe1',pearl],
  ['#4b376d','#645085','#8261af','#d5adf4','#935abd','#ed89ed',pearl]
 ];
 const chambers=[
  [22,32,7,4,0],[7,25,5,5,1],[8,10,6,5,2],
  [22,20,6,5,1],[37,25,5,5,2],[36,10,6,5,0],[22,8,5,4,0]
 ];
 function cavern(){
  // A span of open water south of the landing keeps the exit clear of the
  // team and movement buttons when the phone camera reaches its lower edge.
  const W=45,H=44,cv=tileCanvas(W*16,H*16),c=cv.getContext('2d');
  const {r,oval,box,glow,cutGem,shine,wedge}=brushes(c);
  const rand=prng(251736),n=a=>Math.floor(a*rand()),blocked=new Set(),glints=[],water=[];
  const floor=new Map(),bridge=new Map();
  for(const [a,b,w,h,k] of chambers)for(let i=-w;i<=w;i++)for(let j=-h;j<=h;j++){
   if((i/(w+.35))**2+(j/(h+.35))**2<.94+rand()*.18)floor.set((a+i)+','+(b+j),stone[k])
  }
  // A landing at the broad end of each bridge keeps diagonal corners solid.
  function span(x1,y1,x2,y2){
   const vertical=x1===x2;
   for(let x=x1;x<=x2;x++)for(let y=y1;y<=y2;y++)for(let d=-1;d<2;d++){
    const key=(vertical?x+d:x)+','+(vertical?y:y+d);
    if(!floor.has(key))bridge.set(key,[vertical,d])
   }
  }
  span(7,10,7,25);span(37,10,37,25);
  span(7,22,37,22);span(7,28,7,30);span(37,28,37,30);span(7,30,37,30);
  span(22,8,22,20);span(8,10,22,10);span(22,10,36,10);

  r(0,0,cv.width,cv.height,'#101535');
  for(let i=0;i<2800;i++){
   const x=n(cv.width),y=n(cv.height),d=n(13)+3;
   r(x,y,d,2,'#172653');r(x+2,y-1,d,1,'#1d3661')
  }
  for(const [a,b,w,h] of chambers)glow(px(a),py(b),Math.max(w,h)*24,'#2787c4');
  // Layered ridges on the far wall in front of the falling water.
  for(let i=0;i<128;i++){
   const x=i*6,h=32+n(35);
   r(x,0,7,h,'#10102e');r(x,4,6,h-6,'#272055');r(x,10,4,h-18,'#392e6a');
   for(let j=0;j<9;j++)r(x+j*.3,h-j,5,1,j<4?'#463073':'#5d4b98')
  }
  for(let i=0;i<44;i++){
   const x=i*17+4,h=n(33)+19;
   for(let j=0;j<h;j++){
    const d=Math.floor(10*(1-j/h));
    r(x-d,j,d*2+1,1,ink);r(x-d+1,j,d,1,'#242357');r(x,j,d,1,'#131a46')
   }
  }
  for(let i=0;i<320;i++){
   const x=n(cv.width),y=n(cv.height);
   if(!floor.has((x>>4)+','+(y>>4))&&!bridge.has((x>>4)+','+(y>>4)))water.push([x,y,n(240)])
  }
  for(const x of [16,282,438,704]){
   const y=47;
   glow(x,y+48,50,blue);r(x-17,y,34,89,teal);r(x-13,y,27,88,blue);r(x-6,y,16,88,'#51b6e7');
   for(let i=0;i<19;i++){
    const u=x+n(33)-16;
    r(u,y,n(2)+1,85,'#96fcff78');
    oval(u,132+n(6),n(6)+4,n(3)+2,'#7fcaff')
   }
   glow(x,y+84,30,'#22dafa')
  }
  function ledge(x,y,p){
   const a=x*16,b=y*16;
   r(a,b+14,16,18,ink);
   for(let j=0;j<4;j++){
    const u=a+j*4,h=11+n(5);
    r(u,b+16,4,h,j%2?'#313270':'#272654');
    r(u,b+16,2,h-4,p[0]);r(u,b+15,3,3+n(4),p[2]);
    r(u,b+28+n(3),n(4)+3,2,p[4])
   }
   r(a,b+31,16,1,'#54c3ff');r(a+3,b+34,8,1,'#589dfb9f')
  }
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
   const key=i+','+j,p=floor.get(key);
   if(!p&&!bridge.has(key))blocked.add(key);
   if(p&&!floor.has(i+','+(j+1)))ledge(i,j,p)
  }
  const noise=prng(7632);
  for(const [key,p] of floor){
   const [i,j]=key.split(',').map(Number),x=i*16,y=j*16;
   r(x,y,16,16,p[1]);
   // Veins run through broad slabs, rather than outlining every tile.
   for(let z=0;z<2;z++){
    const d=y+z*8,a=x+n(4),b=n(4)+10;
    if(noise()>.69)for(let j=0;j<5;j++)r(a+j,d+j,b-j*2,1,p[0]+'65');
    if(noise()>.84)r(a+2,d+2,b-4,1,p[2]);
    r(x+n(12),d+n(5)+1,n(3)+1,1,p[2]+'b0')
   }
   for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]]){
    const side=(i+u)+','+(j+v);
    if(floor.has(side)||bridge.has(side))continue;
    const a=x+(u>0?13:0),b=y+(v>0?13:0);
    r(a,b,u?3:16,v?3:16,p[2]);r(a+(u>0?2:0),b+(v>0?2:0),u?1:16,v?1:16,p[3])
   }
  }
  for(const [key,[v,d]] of bridge){
   const [i,j]=key.split(',').map(Number),x=i*16,y=j*16;
   r(x,y,16,16,ink);
   for(let m=0;m<2;m++){
    const u=x+(v?0:8*m),b=y+(v?8*m:0);
    r(u,b,v?16:7,v?7:16,d===0?'#d48e68':'#a86055');
    r(u,b,v?16:1,v?1:16,d===0?'#ffcd8b':'#eda86b');
    r(u+2,b+3,3,1,wood)
   }
   if(d){
    const u=x+(v&&d>0?13:0),b=y+(!v&&d>0?13:0);
    r(u,b,v?3:16,v?16:3,ink);r(u+1,b+1,v?1:16,v?16:1,gold);
    if((v?j:i)%2===0){
     box(u+(v?-1:5),b+(v?-1:-7),6,11,wood);
     box(u+(v?-1:5),b+(v?-3:-9),6,6,gold);r(u+(v?0:6),b+(v?-2:-8),3,2,lemon)
    }
   }
  }
  function cluster(x,y,h,col){
   const p=stone[col],tone=p.slice(4),w=Math.round(h/6);
   oval(x,y+2,w*3,5,shadow);
   for(let d of [-1,1])cutGem(x+d*w,y,Math.ceil(w*.7),Math.round(h*.7),w*d,tone);
   cutGem(x,y+2,w,h,1,tone);glow(x,y-h/2,h+3,tone[0]);
   if(h>22)glints.push([x,y-h+5,col])
  }
  for(const [a,b,w,h,k] of chambers){
   // Crystals and lichens trace the outer edge, never a bridge landing.
   for(let i=-w;i<=w;i++)for(let j=-h;j<=h;j++){
    const x=a+i,y=b+j,side=(x,y)=>floor.has(x+','+y)||bridge.has(x+','+y);
    if(!floor.has(x+','+y)||Math.abs(i)<2||side(x,y-1)&&side(x-1,y)&&side(x+1,y))continue;
    if(Math.abs(i)<w-1&&j>-h+1||n(4)===0)continue;
    if(shards.some(s=>Math.abs(s.x-x)+Math.abs(s.y-y)<2))continue;
    blocked.add(x+','+y);cluster(px(x),py(y),16+n(18),k)
   }
   for(let j=0;j<16;j++){
    const v=j*Math.PI/8,x=px(a)+Math.round((w+.9)*16*Math.sin(v)),y=py(b)+Math.round((h+.75)*16*Math.cos(v));
    if(bridge.has((x>>4)+','+(y>>4))||floor.has((x>>4)+','+(y>>4)))continue;
    for(let d=0;d<4;d++){const u=x+n(14)-7,b=y+n(7);r(u,b,3,1,stone[k][5]);r(u+1,b-1,1,3,sky)}
   }
  }
  for(const [x,y,k] of [[2,4,2],[13,2,1],[32,3,2],[43,4,0],[13,15,2],[31,15,1],[2,17,2],[43,18,0],[1,34,0],[5,35,1],[39,35,2],[43,34,1],[16,37,2],[28,37,1]])cluster(px(x),py(y),n(23)+34,k);

  // The middle chamber records five fragments on a brass star dial.
  const dialX=px(22),dialY=py(20);
  for(const [size,col] of [[44,navy],[43,teal],[40,sky],[38,navy],[35,stone[1][0]],[23,aqua],[22,navy]])oval(dialX,dialY,size,size,col);
  for(let j=0;j<32;j++){
   const a=j*Math.PI/16;
   wedge(dialX+36*Math.sin(a),dialY-36*Math.cos(a),j%4?1:2,j%4?aqua:lemon)
  }
  for(let j=0;j<8;j++)for(let i=0;i<19;i++){
   const a=j*Math.PI/4,d=Math.floor((18-i)/5);
   wedge(dialX+i*Math.sin(a),dialY-i*Math.cos(a),d,j%2?teal:sky)
  }
  wedge(dialX,dialY,7,blue);wedge(dialX,dialY,5,pearl);
  // A crescent in the northern chamber, reflected on the stone dais.
  const cx=px(22),cy=py(4);
  for(const [radius,col] of [[31,ink],[29,gold],[27,lemon],[25,pearl]])oval(cx,cy-18,radius,radius,col);
  oval(cx+10,cy-27,25,25,navy);glow(cx-12,cy-7,54,'#9dbfff');shine(cx+11,cy-25,lemon,6);
  for(let i=20;i<=24;i++)blocked.add(i+',4');
  for(const [w,h,col] of [[38,14,navy],[36,12,gold],[34,10,plum],[27,8,pink],[24,7,navy]])oval(cx,py(6),w,h,col);
  for(const a of shards){
   const x=px(a.x),y=py(a.y);
   oval(x,y,12,5,navy);oval(x,y,11,4,steel);oval(x,y,9,3,ink);
   for(const d of [-1,1])wedge(x+10*d,y,2,sky)
  }
  // Exit stair. The Seeker spawns just above the gold line.
  for(let j=0;j<7;j++){
   const y=py(35)+j*4-9;
   box(cx-21,y,43,5,steel);r(cx-19,y+1,39,1,j?sky:lemon)
  }
  for(const d of [-1,1])cluster(cx+34*d,py(35)+12,29,0);
  for(let i=19;i<=25;i++)blocked.add(i+',36');
  for(const i of [20,24])blocked.add(i+',35');
  for(let x=0;x<cv.width;x+=4){
   const h=31+n(14)+Math.round(10*Math.cos(x/13)+13*Math.cos(x/41));
   r(x,cv.height-h,4,h,'#5964a9');r(x,cv.height-h+2,4,h,plum);r(x,cv.height-h+7,4,h,ink)
  }
  for(const d of [-1,1]){
   for(let i=0;i<5;i++)cluster(cx+d*(43+65*i),py(41)+n(13),25+n(22),i%3);
   for(let j=0;j<6;j++){
    const x=cx+d*(25+j*3),y=py(36)+j*8;
    r(x-7,y,15,1,'#749ad7');r(x-3,y+1,10,1,'#92dfdb')
   }
  }
  return {cv,W,H,blocked,decor:[],surf:[],glints,water}
 }
 function paint(c,t,id=scene){
  const {r,box,oval,shine,wedge,cutGem}=brushes(c);
  if(id==='moonCave'){
   const visible=(x,y)=>typeof cameraX==='undefined'||(x>cameraX-48&&y>cameraY-30&&x<cameraX+surface.width+48&&y<cameraY+surface.height+48);
   for(const [x,y,d] of world.water)if(visible(x,y)){
    const k=Math.sin(t/586+d);
    if(k>.2){r(x+k*6,y,5+d%6,1,'#80f1ff88');r(x+k*7+2,y+2,3,1,'#c7ecef')}
   }
   for(const [x,y,d] of world.glints)if(visible(x,y)){
    if(Math.cos(x+t/905)>.87)shine(x+1,y,stone[d][6],2);
    const f=(y+x+t/55)%34;
    r(x+5*Math.sin(f/9),y-f,1,2,stone[d][5])
   }
   if(visible(px(22),py(20)))for(let j=0;j<shards.length;j++){
    const a=j*Math.PI*2/shards.length,x=px(22)+29*Math.sin(a),y=py(20)-29*Math.cos(a);
    wedge(x,y,7,navy);wedge(x,y,5,teal);
    if(j<progress.moon.shards.length){
     wedge(x,y,5,gold);wedge(x,y,3,lemon);
     if(Math.cos(t/540+j)>.2)shine(x,y)
    }
   }
   for(const x of [16,282,438,704]){
    if(!visible(x,82))continue;
    for(let i=0;i<15;i++){
     const u=x+(i*17)%30-15,dy=(t/9+i*11)%75;
     r(u,47+dy,i%2+1,9,i%3?sky:aqua);
     r(u,128+Math.sin(t/150+i)*3,5,3,pearl)
    }
   }
   for(const a of shards)if(!progress.moon.shards.includes(a.n)){
    const x=px(a.x),y=py(a.y)-Math.round(Math.sin(a.n+t/490)*2);
    if(!visible(x,y))continue;
    oval(x,y-13,12,13,'#ffdf6840');cutGem(x,y-3,5,21,2,[gold,lemon,pearl]);shine(x+1,y-18);
    for(let i=0;i<3;i++){
     const z=i*11+t/53;
     r(x+10*Math.cos(z/7),y-z%30,2,2,lemon)
    }
   }
   const x=px(chest.x),y=py(chest.y);
   if(!visible(x,y))return;
   const open=progress.moon.found.includes(chest.kind);
   box(x-14,y-13,29,15,brass);box(x-12,y-12,25,12,wood);
   box(x-14,y-(open?26:20),29,11,gold);r(x-12,y-(open?24:18),25,3,lemon);
   if(open)box(x-13,y-17,27,8,ink);
   for(const d of [-1,1])r(x+9*d-1,y-19,3,18,gold);
   wedge(x,y-8,5,navy);wedge(x,y-8,3,mint);
   if(!open)shine(x+8*Math.sin(t/480),y-19,pearl);
   return
  }
  for(const x of [19,221])oval(x,24,8+Math.round(2*Math.sin(t/490)),9,'#ffef9922');
  if(id==='moonClinic'){
   for(const x of [56,184])for(let j=-16;j<=16;j++){
    const p=Math.round(Math.sin(j*1.28)*10/(1+j*j*.10));
    r(x+j,136+p,1,2,mint);
    if(j+16===Math.floor(t/40)%33)r(x+j,135+p,2,4,pearl)
   }
  }else if(id==='moonMart'){
   for(let j=0;j<4;j++)r(170+j*3,144,2,-2-(Math.floor(t/560)+j)%4,mint);
   if(Math.sin(t/400)>.45)shine(199,142);
   if(Math.cos(t/400)>.45)shine(184,64)
  }else if(id==='moonHome'){
   for(const x of [45,67])for(let j=0;j<3;j++){
    const v=(t/135+j*6)%19;
    r(x+2*Math.sin(v*.5),142-v,2,3,'#ffffeaac')
   }
   shine(193,135+Math.sin(t/330)*2)
  }else{
   for(const x of [56,184]){
    for(let j=0;j<6;j++){
     const v=(t/75+j*5)%32;
     r(x+(j%2?8:-9)+Math.sin(v/8),88-v,2,2,sky)
    }
    r(x-14,55+(t/41)%31,29,1,'#aafaff66')
   }
   for(let j=-15;j<=15;j++)r(56+j,134+4*Math.sin(j/3+t/230)+2*Math.sin(j+t/160),1,2,aqua);
   r(169,126+(t/91)%17,31,2,coral);
   shine(67,122+Math.sin(t/420)*3)
  }
 }
 return {keys,spawn,people,objects,paint,build:id=>id==='moonCave'?cavern():room(id)}
})();
