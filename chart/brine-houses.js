'use strict';
// Brass signs, hand-painted shutters and striped glazing tie each room back
// to its street entrance. Door tile coordinates are below the front step.
const coveDoors=[
 ['inn','Tide Inn',14,17,96,85],['forge','Bell Workshop',51,18,98,88],
 ['brineMedic','Harbour Clinic',13,30,84,72],['brineMart','Quay Market',24,31,92,79],
 ['lanternHouse','Lantern Loft',25,14,86,80],['brineArchive','Tide Archive',63,24,94,87],
 ['boatYard','Boathouse',56,35,104,80]
].map(([kind,name,x,y,w,h])=>({kind,name,x,y,w,h}));

const {brineFacade,buildBrineRoom,paintBrineRoom}=(()=>{
 const ink='#25253f',deep='#273c59',iron='#556580',fog='#a4b0bc',oak='#834147',cedar='#b65b44',tan='#e69861',
  cream='#ffdfa2',paper='#fff7d9',gold='#ffac29',lemon='#ffea73',red='#ef493e',wine='#9f3441',ivy='#1b655c',
  lime='#ade249',mint='#61e0c1',sky='#8ce3ea',sea='#1582b4',shadow='#2a213d57';
 const roofs={
  inn:['#205074','#16819a','#54cfbe'],forge:['#6e2c3b','#c44432','#ff8546'],
  brineMedic:['#13535c','#0b9e8e','#7defc1'],brineMart:['#a33c42','#ef6841','#ffbe59'],
  lanternHouse:['#782d63','#b63975','#ff8d80'],brineArchive:['#3c3977','#5955ae','#adb2ff'],
  boatYard:['#20426a','#276ab1','#63c3ed']
 };
 function brush(c){
  const r=pencil(c);
  function box(x,y,w,h,col,line=ink){
   r(x+1,y,w-2,h,line);r(x,y+1,w,h-2,line);r(x+1,y+1,w-2,h-2,col)
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
    const v=Math.round(Math.sqrt(1-j*j/(h+.1)**2)*w);r(x-v,y+j,2*v+1,1,col)
   }
  }
  function star(x,y){
   r(x-3,y,7,1,lemon);r(x,y-3,1,7,lemon);r(x-1,y-1,3,3,paper)
  }
  function light(x,y,col=red){
   r(x,y-9,1,20,ink);r(x,y+7,1,4,gold);
   oval(x,y,6,7,ink);oval(x,y,5,6,col);r(x-3,y-5,5,11,gold);r(x-2,y-5,3,10,lemon);
   for(const a of [-4,3])r(x-4,y+a,9,1,'#a94a414f');
   r(x-3,y-7,7,2,ink);r(x-3,y+6,7,2,ink);r(x-1,y-2,2,3,paper)
  }
  function bell(x,y){
   oval(x,y-8,3,3,ink);oval(x,y-8,2,2,gold);r(x,y-8,1,1,oak);
   oval(x,y+5,3,3,ink);oval(x,y+5,2,2,gold);
   for(let j=0;j<=12;j++){
    const a=j<3?j+3:j<9?6:j-2;
    r(x-a,y-7+j,2*a+1,1,ink);
    if(j>0&&j<12){
     r(x-a+1,y-7+j,2*a-1,1,j===8?oak:gold);
     r(x-a+2,y-7+j,a,1,j===8?cedar:lemon)
    }
   }
   r(x-3,y-5,2,5,paper);r(x-8,y+3,17,1,lemon)
  }
  function emblem(x,y,k){
   if(k==='inn'){
    oval(x-1,y,9,9,lemon);oval(x+2,y-3,7,7,deep);star(x+6,y-3)
   }else if(k==='forge')bell(x,y);
   else if(k==='lanternHouse'){light(x,y);star(x+6,y+3)}
   else if(k==='brineArchive'){
    for(const d of [-1,1]){
     for(let j=1;j<=9;j++){
      const v=y-6-Math.round(2*Math.sin(j*.28));
      r(x+j*d,v,1,14,gold);r(x+j*d,v,1,12,paper);
      if(j>2&&j<8)for(let i=3;i<11;i+=3)r(x+j*d,v+i,1,1,tan)
     }
    }
   }else if(k==='brineMedic'){
    oval(x,y,11,11,paper);r(x-3,y-9,7,19,wine);r(x-9,y-3,19,7,wine);r(x-2,y-8,5,17,red);r(x-8,y-2,17,5,red)
   }else if(k==='brineMart'){
    oval(x,y-3,6,6,gold);oval(x,y-3,4,4,deep);
    for(let i=0;i<9;i++)r(x-10+Math.floor(i/3),y-2+i,21-Math.floor(i/3)*2,1,i%3?tan:lemon);
    for(let j=-1;j<=1;j++)r(x+5*j,y,2,6,cedar)
   }else{
    oval(x,y-7,4,4,paper);oval(x,y-7,2,2,deep);
    r(x-1,y-5,3,14,paper);r(x-5,y-3,11,2,gold);
    for(let j=-8;j<=8;j++)r(x+j,y+7-Math.round(j*j/13),1,3,paper);
    for(const d of [-1,1])r(x-2+d*8,y,5,4,paper)
   }
  }
  function bloom(x,y){
   box(x-8,y-4,17,6,cedar);r(x-7,y-3,15,2,tan);
   for(const d of [-5,5,0]){
    const h=y-(d?6:9);
    oval(x+d,h,5,4,ivy);oval(x+d-1,h-1,4,2,lime);
    r(x+d-1,h-2,4,4,d?red:gold);r(x+d,h-2,2,2,paper)
   }
  }
  return {r,box,oval,star,light,bell,emblem,bloom}
 }
 function brineFacade(c,b){
  const {kind:k,w,h}=b,m=w/2,e=h-34,[dark,mid,bright]=roofs[k];
  const {r,box,oval,light,bloom,emblem}=brush(c);
  const loft=k==='lanternHouse',inn=k==='inn',smith=k==='forge',lib=k==='brineArchive',mart=k==='brineMart',boat=k==='boatYard';
  c.save();c.translate(px(b.x)-m,b.y*16-h);
  function panes(x,y){
   box(x-8,y-10,17,19,oak);box(x-6,y-9,13,16,sea);
   r(x-5,y-8,11,6,sky);r(x-4,y-8,4,3,paper);r(x,y-9,1,16,cream);r(x-6,y-3,13,1,cream);
   for(const a of [-11,9]){r(x+a,y-9,3,15,dark);r(x+a,y-8,2,12,mid)}
   box(x-9,y+6,19,4,tan)
  }
  function shingle(u,v,d,len,col=mid){
   for(let j=0;j<len;j++){
    const a=d+Math.floor(j*.7),y=v+j;
    r(u-a,y,a*2+1,1,ink);
    if(j>0)r(u-a+2,y,a*2-3,1,j%5===0?dark:j%5===1?bright:col);
    if(j%5>1)for(let i=u-a+5;i<u+a-2;i+=8)r(i,y,1,1,dark)
   }
   const a=d+Math.floor((len-1)*.7);
   box(u-a,v+len-1,2*a+1,5,dark);r(u-a+1,v+len,2*a-1,1,bright)
  }
  function gable(x,y,a){
   for(let i=0;i<a;i++){
    r(x-i-2,y+i,5+2*i,1,ink);r(x-i-1,y+i,3+2*i,1,gold);
    if(i>2)r(x-i+2,y+i,2*i-3,1,i%4?cream:tan)
   }
   r(x-1,y+4,3,a-4,oak);r(x-a,y+a,2*a+1,3,ink);r(x-a+1,y+a,2*a-1,1,tan)
  }
  r(2,h-5,w-4,5,shadow);
  box(5,e-6,w-10,38,smith?oak:cream);
  for(let j=e;j<h-7;j+=5){
   r(7,j,w-14,1,smith?ink:tan);
   for(let x=9+(j%2)*6;x<w-7;x+=12)r(x,j-4,1,4,smith?ink:'#a758423a')
  }
  box(4,h-9,w-8,7,dark);r(5,h-8,w-10,2,bright);
  for(const d of [-1,1]){
   const x=m+d*(m-21),u=m+d*(m-9);
   box(u-3,e,7,32,oak);r(u-2,e+4,2,23,tan);
   box(u-4,e+26,9,6,cedar);r(u-3,e+27,7,1,gold);
   panes(x,h-17);bloom(x,h-7)
  }
  if(smith){
   for(const x of [m-28,m+26]){
    box(x-7,4,15,35,cedar);
    for(let i=0;i<5;i++){r(x-6,8+5*i,13,1,oak);r(x+(i%2?3:-3),9+5*i,1,4,oak)}
    box(x-9,1,19,7,iron);r(x-7,2,15,2,fog)
   }
  }else if(inn||mart||loft){
   box(w-28,6,12,21,cedar);r(w-26,7,3,14,tan);box(w-30,4,16,6,cream)
  }else if(boat){
   r(m,1,2,21,ink);
   for(let i=1;i<18;i++)r(m+i,i>8?4:2,1,7,i<8?red:wine)
  }
  if(lib){
   oval(m,34,30,30,ink);oval(m,34,28,28,mid);
   for(let j=-2;j<=2;j++)for(let i=0;i<28;i++)r(m+j*Math.sqrt(784-i*i)*.39,34-i,2,1,bright);
   box(m-3,1,7,7,gold);box(m-25,24,51,10,dark);r(m-23,25,47,2,gold)
  }
  if(inn||loft){
   shingle(m,11,m-19,17);
   box(11,30,w-22,14,cream);
   for(const d of [-1,1]){
    const x=m+d*(m-22);
    box(x-7,31,15,12,deep);r(x-5,32,11,9,sky);r(x,32,1,9,paper);r(x-5,36,11,1,paper)
   }
  }
  const len=inn||loft?11:lib?16:26;
  shingle(m,e-len,m-2-Math.floor((len-1)*.7),len);
  if(inn||loft)gable(m,2,21);
  if(smith||boat)gable(m,e-42,24);
  if(mart){
   for(let i=0;i<12;i++){
    const x=1+Math.floor(i*(w-2)/12),z=2+Math.floor((i+1)*(w-2)/12);
    box(x,e-5,z-x,15,i%2?cream:mid);r(x+1,e-4,z-x-2,8,i%2?paper:red)
   }
  }
  // Arched door, semicircular fanlight and two brass latches.
  oval(m,h-23,11,10,ink);oval(m,h-23,9,8,oak);oval(m,h-23,7,6,lemon);
  box(m-11,h-24,23,20,oak);box(m-9,h-23,19,20,dark);
  for(const x of [m-7,m+1]){
   r(x,h-21,7,16,mid);r(x+1,h-20,5,7,bright);r(x+1,h-19,5,3,sky);r(x+1,h-12,5,1,cream)
  }
  r(m-3,h-11,7,2,gold);box(m-12,h-6,25,5,smith?iron:cedar);r(m-11,h-5,23,2,paper);r(m-14,h-2,29,2,cream);
  for(const d of [-1,1]){
   const x=m+d*(m-8);
   r(x,e+1,1,14,ink);light(x,e+12,loft?mid:red)
  }
  if(loft)for(const d of [-1,1])light(m+d*21,27,d>0?red:sea);
  const y=e-(mart?16:12);
  oval(m,y,16,16,ink);oval(m,y,14,14,gold);oval(m,y,12,12,deep);emblem(m,y,k);
  c.restore()
 }
 function buildBrineRoom(k){
  const W=15,H=13,cv=tileCanvas(240,208),c=cv.getContext('2d'),blocked=new Set();
  const [dark,mid,bright]=roofs[k],{r,box,oval,light,bloom,emblem,bell,star}=brush(c);
  const clinic=k==='brineMedic',forge=k==='forge',library=k==='brineArchive',loft=k==='lanternHouse',market=k==='brineMart',inn=k==='inn';
  function block(x,y,w=1,h=1){
   for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)blocked.add(i+','+j)
  }
  function table(i,j,w,h,top=tan,base=cedar){
   const x=i*16,y=j*16,a=w*16,b=h*16;
   block(i,j,w,h);r(x+1,y+2,a,b,shadow);box(x,y-2,a,b+2,base);
   box(x,y-6,a,b,top);r(x+2,y-5,a-4,2,paper);
   for(let f=0;f<w;f++){
    const u=x+16*f;
    r(u,y+b-6,1,5,ink);r(u+6,y+b-4,5,1,cream)
   }
  }
  function barrel(x,y){
   oval(x,y+1,11,3,shadow);box(x-9,y-18,19,20,oak);
   r(x-8,y-13,13,12,cedar);r(x-6,y-14,4,12,tan);
   for(let i=-5;i<=5;i+=5)r(x+i,y-12,1,11,oak);
   for(const j of [-11,-4]){r(x-9,y+j,19,3,ink);r(x-7,y+j+1,15,1,fog)}
   oval(x,y-17,9,5,ink);oval(x,y-17,8,4,tan);oval(x,y-17,6,3,cedar);
   r(x-5,y-17,11,1,oak);r(x+2,y-17,2,2,cream)
  }
  function bookshelf(x,y,w,glass=false){
   box(x,y,w,36,oak);r(x+2,y+2,w-4,31,ink);
   for(let j=0;j<3;j++){
    for(let i=3;i<w-6;i+=5){
     const a=x+i,b=y+11+j*11,col=[mint,red,gold,sky,'#ac87dc',paper][(i+j)%6];
     if(glass){
      r(a+1,b-8,2,4,cream);r(a,b-5,4,5,col);r(a+1,b-4,1,2,paper)
     }else{
      const h=6+(i*3+j)%3;
      r(a,b-h,4,h,col);r(a,b-h+1,4,1,paper);r(a,b-2,4,1,shadow)
     }
    }
    r(x+1,y+11+j*11,w-2,2,tan)
   }
  }
  function windowView(x,y,w){
   box(x,y,w,32,oak);r(x+2,y+2,w-4,27,sky);
   r(x+7,y+8,19,2,paper);r(x+12,y+6,9,3,paper);
   for(let j=2;j<w-2;j++){
    const h=Math.floor(5+Math.cos(j*.2)*3+Math.sin(j*.6));
    r(x+j,y+20-h,1,h,ivy);r(x+j,y+20-h,1,2,lime)
   }
   r(x+2,y+20,w-4,9,sea);r(x+2,y+20,w-4,2,mint);
   for(let i=1;i<6;i++)r(x+5+i*5,y+23+i%4,5,1,paper);
   for(let i=x+15;i<x+w-6;i+=15)r(i,y+2,2,28,paper);
   r(x+2,y+13,w-4,2,cream);box(x-2,y+29,w+4,5,cedar);r(x,y+30,w,1,cream)
  }
  function openBook(x,y){
   for(let i=-17;i<=17;i++){
    const a=y-11-Math.round(3*Math.sin(Math.abs(i)*.2));
    r(x+i,a,1,24,oak);r(x+i,a,1,22,i?paper:tan);
    if(Math.abs(i)>3&&Math.abs(i)<16)for(let k=4;k<20;k+=4)r(x+i,a+k,1,1,cedar)
   }
   r(x+4,y+3,3,10,red)
  }
  block(0,0,15,3);block(0,3,1,9);block(14,3,1,9);block(0,12,15);
  r(0,0,240,208,ink);
  const boards=forge?[iron,'#65778a']:clinic?['#b2ded4','#d9edd7']:inn?['#cf855b','#d78e60']:['#e6a264','#f0b878'];
  // Walkable deck, recessed side beams and a door mat aligned to tile (7,11).
  r(15,46,210,146,clinic?'#579392':forge?deep:oak);
  const step=clinic||forge?16:8;
  for(let y=48;y<192;y+=step)for(let x=16;x<224;x+=16){
   const i=((x>>4)+Math.floor(y/step))%2;
   r(x,y,15,step-1,boards[i]);r(x,y,15,1,'#fff3d340');
   if(step===8){r(x+15,y,1,7,i?tan:oak);r(x+3+i*5,y+4,6,1,'#89453b49')}
  }
  r(7,5,226,39,forge?iron:clinic?sky:cream);
  for(let x=10;x<229;x+=8){r(x,6,1,35,shadow);r(x+1,6,1,35,'#fffbed60')}
  for(const y of [2,39]){
   box(2,y,236,8,dark);r(4,y+1,232,4,mid);r(4,y+1,232,2,bright)
  }
  r(16,47,208,8,shadow);
  for(const x of [2,225]){
   box(x,3,13,202,dark);r(x+1,4,8,197,mid);r(x+1,4,2,197,bright);
   for(let y=6;y<200;y+=37){box(x,y,13,6,cedar);r(x+1,y+1,11,2,gold)}
  }
  for(const x of [2,137]){
   box(x,192,101,14,dark);r(x+1,193,99,7,mid);r(x+2,194,97,2,bright)
  }
  for(let i=0;i<4;i++){r(104,192+i*4,32,3,cedar);r(105,192+i*4,30,1,cream)}
  box(98,172,44,17,dark);r(101,174,38,13,mid);
  for(let j=0;j<4;j++)r(113+2*j,179+j,14-4*j,1,paper);
  for(let i=-29;i<30;i+=5){r(120+i,67,2,8,cream);r(120+i,157,2,8,cream)}
  box(88,71,65,91,dark);box(90,73,61,87,gold);r(93,76,55,81,mid);
  for(const u of [96,144])for(let j=80;j<156;j+=11){
   r(u-1,j-2,3,5,bright);r(u-2,j-1,5,3,bright)
  }
  oval(120,129,20,20,dark);oval(120,129,18,18,bright);oval(120,129,16,16,deep);emblem(120,129,k);
  if(library||clinic||market){
   bookshelf(19,6,57,!library);bookshelf(164,6,57,!library);windowView(82,7,76)
  }else if(forge){
   for(let i=0;i<8;i++)for(let j=0;j<5;j++)r(19+i*25+(j%2)*8,6+j*7,24,6,j%2?oak:cedar);
   for(const x of [47,120,193]){
    box(x-19,4,39,8,oak);r(x-16,5,33,2,tan);
    for(let i=-1;i<=1;i++){
     const a=x+12*i;
     r(a,11,1,12,ink);r(a-3,19,7,16,iron);r(a-2,19,2,12,fog);r(a-6,18,13,3,gold)
    }
   }
  }else{
   windowView(18,7,65);windowView(157,7,65);
   if(inn)bookshelf(90,6,60,true);
   else windowView(90,7,60)
  }
  for(const x of [20,220]){r(x,2,1,21,ink);light(x,27,mid)}
  if(inn){
   table(2,4,3,2);table(10,4,3,2,paper,oak);
   for(const x of [44,67])barrel(x,82);
   // A made-up bunk with a patchwork quilt and a stitched moon.
   box(161,56,16,27,cream);r(163,58,12,22,paper);
   box(176,57,31,31,dark);r(177,58,29,27,mid);
   for(let j=0;j<3;j++)for(let i=0;i<3;i++)r(179+i*9,59+j*9,8,8,(i+j)%2?bright:sea);
   oval(191,71,8,8,lemon);oval(194,69,6,6,mid);star(197,68);
   for(const i of [2,10]){
    const x=px(i+1);
    block(i,8,3,3);
    for(const d of [-1,1])box(x-12+d*10,121,25,14,oak);
    oval(x,148,24,18,shadow);oval(x,145,23,18,ink);oval(x,145,22,17,cedar);
    oval(x,141,22,16,tan);oval(x,141,20,14,cream);
    for(const d of [-1,1]){
     oval(x+10*d,142,8,7,sea);oval(x+10*d,142,7,6,paper);oval(x+10*d,142,5,4,red);
     r(x+10*d-2,139,4,2,lemon);r(x+10*d+1,142,2,2,lime)
    }
    light(x,131)
   }
  }else if(forge){
   // Kiln flanked by firebrick, casting moulds and a cooling trough.
   block(2,4,3,4);
   box(31,42,50,79,deep);
   for(let i=0;i<3;i++)for(let j=0;j<9;j++)r(33+15*i,45+8*j,14,7,j%2?cedar:oak);
   oval(56,81,20,22,ink);r(36,81,41,27,ink);oval(56,85,16,19,wine);r(40,85,33,18,wine);
   box(31,103,50,9,iron);r(33,104,46,3,gold);
   table(2,9,3,2,iron,deep);box(35,141,42,26,deep);r(38,145,36,19,sea);
   for(let i=0;i<10;i++)r(41+i*3,148+i%4*4,4,1,sky);
   table(10,4,3,3,oak);box(167,91,34,8,iron);box(176,78,16,16,deep);
   box(166,70,36,12,deep);r(168,71,32,3,fog);
   for(let i=0;i<10;i++)r(165-i,71,1,11-i,iron);
   table(10,9,3,2);bell(173,151);bell(195,151);
   for(let i=0;i<12;i++)r(190-i,72+i,3,3,tan);
   box(187,66,10,12,ink);r(188,67,8,7,iron);r(188,67,8,2,paper);
   for(let j=0;j<4;j++){
    const y=150+j*3;
    r(51+j*3,y,7,1,'#8debdc')
   }
  }else if(clinic){
   for(const i of [2,10]){
    table(i,4,3,4,paper,dark);const x=i*16;
    box(x+5,62,38,17,'#abd5e0');r(x+7,64,34,10,paper);
    box(x+2,79,44,34,mid);r(x+4,80,40,4,mint);r(x+4,85,40,2,bright);r(x+4,107,40,2,bright);
    table(i,9,3,2,sky,iron);box(x+5,131,38,24,deep);
    for(let j=0;j<4;j++)box(x+5+10*j,157,8,6,j%2?red:mid)
   }
  }else if(library){
   for(const i of [2,10]){
    const x=px(i+1);
    block(i,4,3,2);bookshelf(x-25,53,50);
    table(i,8,3,2);
    if(i===2)openBook(x,134);
    else{
     box(x-19,122,39,24,paper);
     for(const d of [-1,1]){
      box(x+17*d-3,120,6,28,tan);r(x+17*d-2,122,2,23,cream)
     }
     for(let j=-12;j<=12;j++){
      const a=133+Math.round(3*Math.sin(.34*j));
      if(j%2)r(x+j,a,1,1,red)
     }
     for(const [u,v] of [[-9,4],[9,-6],[1,5]]){
      oval(x+u,134+v,4,3,sea);oval(x+u,133+v,3,2,lime)
     }
     star(x+2,130)
    }
    box(x-10,155,21,13,oak);r(x-8,156,17,6,tan);r(x-9,162,19,4,cedar)
   }
  }else if(market){
   for(const i of [2,10])for(const j of [4,8]){
    table(i,j,3,2,oak);
    for(let n=0;n<8;n++){
     const x=i*16+8+11*(n%4),y=j*16+2+13*Math.floor(n/4);
     oval(x,y,5,5,ink);oval(x,y,4,4,i===2?(j===4?red:gold):(j===4?mint:'#b767cc'));
     r(x-1,y-5,3,2,ivy);r(x-3,y-2,2,2,cream)
    }
    box(i*16+27,j*16+18,17,9,paper);r(i*16+30,j*16+21,11,2,oak)
   }
   for(let n=0;n<24;n++)box(13+n*9,2,10,12,n%2?paper:mid);
   // Cash desk and brass till.
   box(160,122,48,30,cedar);r(162,124,44,24,tan);box(165,123,24,23,dark);
   box(167,116,20,13,iron);r(170,119,14,6,deep);r(177,120,5,3,mint);
   for(let i=0;i<4;i++)for(let j=0;j<3;j++)r(168+i*5,130+j*4,3,2,paper);
   for(const [x,y] of [[194,143],[200,140],[198,144]]){oval(x,y,4,3,oak);oval(x,y-1,3,2,lemon)}
   box(194,122,10,13,paper);r(195,125,6,1,oak);r(195,128,6,1,oak)
  }else if(loft){
   for(const i of [2,10]){
    block(i,5,3,2);table(i,9,3,2);
    box(i*16-1,51,50,6,cedar);r(i*16+1,52,46,2,gold);
    for(const x of [i*16+3,i*16+41])box(x,57,5,47,oak);
    if(i===10){
     box(164,138,40,24,cream);r(168,141,31,18,red);
     for(let j=0;j<8;j++)r(169+j*4,142,1,16,wine);
     for(let j=0;j<17;j++)r(178+j,158-j,2,2,deep);
     oval(194,141,2,4,ink);oval(194,141,1,3,gold);
     light(172,147,mid)
    }else for(let j=0;j<4;j++){
     const x=i*16+5+j*11;box(x-2,137,9,25,deep);
     r(x,139,5,20,[lemon,red,mint,bright][j]);r(x,154,5,2,paper)
    }
   }
  }else{
   block(2,4,3,6);
   // Timber hull in its cradle, with each rib visible inside the gunwales.
   for(let j=0;j<92;j++){
    const a=Math.round(21*Math.sin(Math.PI*(j+3)/106)),y=60+j;
    r(56-a,y,a*2+1,1,ink);r(58-a,y,2*a-3,1,gold);
    if(a>5)r(61-a,y,2*a-9,1,j%12<3?tan:oak)
   }
   r(54,63,5,85,cedar);r(55,64,2,84,cream);
   for(let j=0;j<3;j++)box(37,89+j*19,39,6,tan);
   table(10,4,3,3,sky);table(10,9,3,2);barrel(173,167);
   for(let j=0;j<3;j++){
    const y=162-j*4;
    oval(195,y,10,6,oak);oval(195,y-1,9,5,gold);oval(195,y-1,6,3,oak);
    for(const d of [-1,1])r(195+d*8,y-3,2,5,cream)
   }
   r(202,155,2,11,cream);r(198,166,6,2,cream)
  }
  for(const i of [1,13]){block(i,11);bloom(px(i),py(11))}
  return {W,H,cv,blocked,decor:[],surf:[]}
 }
 function paintBrineRoom(c,t,k,rang){
  const {r,star,oval,light}=brush(c);
  if(k==='forge'){
   for(let j=0;j<31;j++){
    const h=Math.round(16+6*Math.sin(j*.45+t/130)+4*Math.cos(t/74-j*.7)+5*Math.sin(j/11));
    r(41+j,103-h,1,h,red);r(41+j,105-Math.round(h*.8),1,Math.round(h*.8)-2,gold);
    r(41+j,103-Math.round(h*.42),1,Math.round(h*.42),lemon)
   }
   for(let j=1;j<=6;j++)r(41+j*4,88-(t/71+7*j)%21,2,2,lemon)
  }else if(k==='lanternHouse'){
   for(const x of [56,184])for(let j=-1;j<=1;j++){
    const y=Math.round((j?77:91)+Math.sin(t/870+j*2)*2);
    r(x+j*13,56,1,y-56,ink);light(x+j*13,y,j===0?red:j===1?mint:'#f66b89')
   }
  }else if(k==='boatYard'){
   const x=184+Math.round(4*Math.sin(t/690)),y=86+Math.round(Math.sin(t/340));
   r(x,y-20,2,21,ink);
   for(let j=1;j<=15;j++){
    const d=Math.ceil(j*.72);
    r(x-d-1,y-16+j,d,1,j===12?red:paper);r(x+3,y-16+j,d,1,j===12?gold:cream)
   }
   r(x+2,y-20,7,4,rang?ivy:red);
   for(let j=0;j<7;j++)r(x-16+j,y+j,33-2*j,1,j===0||j===6?ink:j===1?gold:cedar)
  }else if(k==='brineMedic'){
   for(const x of [56,184])for(let j=-16;j<16;j++){
    const y=Math.round(7*Math.sin(j*1.3)/(1+j*j*.14));
    r(x+j,142+y,1,2,mint);
    if(Math.floor(t/55)%32===j+16)r(x+j,141+y,2,4,paper)
   }
  }else if(k==='inn'){
   for(const x of [46,66,174,194])for(let j=0;j<3;j++){
    const f=(j*5+t/134)%16;r(x+2*Math.sin(f*.5),136-f,2,3,'#fffde299')
   }
  }else if(k==='brineArchive'){
   for(const x of [56,184]){const j=Math.round(10*Math.sin(t/910));star(x+j,129+Math.sin(t/650)*5)}
  }
  for(const x of [20,220]){
   oval(x,27,9+Math.round(Math.sin(t/415)),10,'#ffcc362a');
   if(rang)star(x+4,24)
  }
 }
 return {brineFacade,buildBrineRoom,paintBrineRoom}
})();
