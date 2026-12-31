'use strict';
// The winding house and the midnight boat have independent walk masks.
// All fixed scenery is painted once, including the backing plates of the gears.
function buildPortRoom(id){
 const ferry=id==='nightferry',W=ferry?55:47,H=ferry?42:44,w=W*16,h=H*16;
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c),rand=prng(4179+W);
 const {sin,cos,sqrt,abs,min,max,PI,round,floor}=Math;
 const roll=n=>floor(rand()*n),pick=a=>a[roll(a.length)],X=w/2;
 const tiles=new Uint8Array(W*H),blocked=new Set(),lights=[],surf=[],wheels=[];
 const ink='#10142e',night='#19193b',deep='#202650',blue='#354776',slate='#5b6289',mist='#aaa2c6',
  purple='#52386e',dusk='#7e527d',rose='#e86276',pink='#ffb59c',red='#a5304a',wine='#6c2844',
  oak='#582b43',rust='#914149',copper='#c46c44',amber='#f6984d',gold='#ffcb60',sand='#ffeaa0',cream='#fff9d3',
  teal='#12466a',aqua='#197c92',jade='#24bfc5',mint='#76f8dc',snow='#ddfff5';
 function floorRect(x,y,a,b,tile=1){
  for(let j=y;j<y+b;j++)tiles.fill(tile,j*W+x,j*W+x+a)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.25))**2));
   r(x-d,y+j,2*d+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const n=max(1,abs(x-u),abs(y-v));
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,d,d,k)
 }
 function box(x,y,a,b,k,border=ink){
  r(x-1,y-1,a+2,b+2,border);r(x,y,a,b,k)
 }
 function coin(x,y,a,k){oval(x,y,a,a,k)}
 function band(x,y,a,b,k=amber){
  box(x,y,a,b,copper);r(x,y,a,1,gold);r(x+1,y+1,a-2,1,k);r(x,y+b-1,a,1,rust)
 }
 function pillar(x,y,b){
  box(x-5,y,11,b,oak);r(x-4,y,7,b,copper);r(x-3,y,2,b,gold);
  for(const v of [y,y+6,y+b-13,y+b-6])band(x-8,v,17,5)
 }
 function lamp(x,y,cold=false){
  box(x-3,y-7,7,16,oak);band(x-6,y-7,13,3);band(x-6,y+5,13,3);
  oval(x,y,5,5,ink);oval(x,y,4,5,cold?jade:amber);oval(x,y,3,4,cold?mint:gold);
  r(x-1,y-3,3,7,cream);
  lights.push([x,y,cold?mint:gold])
 }
 function aura(x,y,a,k){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+'83');g.addColorStop(1,k+'00');r(x-a,y-a,a*2,a*2,g)
 }
 function medallion(x,y,a,k){
  coin(x,y,a,ink);coin(x,y-1,a-1,copper);coin(x,y-1,a-3,gold);
  coin(x,y-1,a-4,k);coin(x-1,y-3,1,cream)
 }
 function lanternWire(x,y,u,v,dip){
  const length=u-x,count=floor(length/23);
  const curve=f=>y+(v-y)*f+sin(PI*f)*dip;
  for(let i=0;i<length;i++)r(x+i,curve(i/length),1,2,ink);
  for(let i=1;i<count;i++){
   const a=round(x+length*i/count),b=round(curve(i/count));
   if(i%4===2){lamp(a,b+8,i%8===2);continue}
   const k=i%2?rose:jade;
   for(let j=0;j<10;j++){
    r(a-5+j/2,b+2+j,11-j,1,j===1?sand:k);
    r(a-5+j/2,b+2+j,2,1,i%2?red:aqua)
   }
  }
 }
 // Rotating wheels share small sprites. Their shafts stay fixed in the stonework.
 function clockworks(){
  const gears=new Map();
  function gear(x,y,a,speed){
   let wheel=gears.get(a);
   if(!wheel){
    const b=a+2;
    wheel=tileCanvas(2*b+1,2*b+1);
    const g=wheel.getContext('2d'),pix=pencil(g);
    const outer=a-4,inner=a-10,n=a>30?20:14;
    for(let j=-a;j<=a;j++)for(let i=-a;i<=a;i++){
     const d=sqrt(i*i+j*j),angle=Math.atan2(i,j),rim=cos(angle*n)>.12?a:outer;
     if(d>rim||d<inner&&d>6&&abs(sin(angle*3))*d>5)continue;
     const k=d>rim-1.5||abs(d-inner)<1?ink:d<5?gold:d>outer-3?amber:d<inner?rust:copper;
     pix(i+b,j+b,1,1,k)
    }
    gears.set(a,wheel)
   }
   coin(x,y,a+4,ink);coin(x,y,a-2,deep);coin(x,y,6,copper);
   wheels.push([x,y,wheel,speed])
  }
  // Side balconies, two winding staircases and maintenance walks over the shaft.
  floorRect(11,11,25,4);floorRect(21,9,5,5,2);
  floorRect(8,26,31,3);floorRect(19,28,9,5);floorRect(21,31,5,4,2);
  for(let s=0;s<2;s++){
   const floorWing=(x,y,a,b,tile)=>floorRect(s?W-x-a:x,y,a,b,tile);
   floorWing(11,14,4,8);floorWing(6,20,8,4);
   floorWing(3,13,3,13);floorWing(3,24,8,2);
   floorWing(8,23,3,4);floorWing(11,30,5,3);floorWing(14,28,2,3,2);
   floorWing(11,17,4,2,2);floorWing(3,15,3,3,2)
  }
  r(0,0,w,h,ink);
  for(let y=0;y<h;y+=14)for(let x=-(y%28);x<w;x+=27){
   const k=y<180?pick([purple,blue,'#3d3c67']):pick([deep,night,'#262049']);
   r(x,y,26,13,k);r(x+1,y,25,1,y<180?slate:blue);r(x+1,y+1,1,11,blue);
   r(x+roll(18),y+4+roll(7),2+roll(6),1,night)
  }
  // Tall arched windows show the harbour sunset behind the iron frame.
  for(let i=-4;i<=4;i++){
   const x=X+84*i,v=33+abs(i)*4;
   for(let j=-32;j<95;j++){
    const a=j<0?round(sqrt(32*32-j*j)):32;
    r(x-a-4,v+j,a*2+9,1,ink);r(x-a-2,v+j,a*2+5,1,copper);
    r(x-a,v+j,a*2+1,1,[deep,blue,'#574286',dusk,'#ba6683',rose,amber,teal,aqua,teal][min(9,floor((j+32)/13))])
   }
   for(let j=0;j<23;j++)r(x-24+roll(49),v-13+roll(48),1,1,cream);
   for(let j=0;j<64;j+=4){
    const b=4+roll(15);r(x-32+j,v+60-b,4,b,ink);
    if(j%8===0)r(x-32+j,v+63-b,2,2,sand)
   }
   for(let j=0;j<31;j++)r(x-31+roll(55),v+62+roll(25),2+roll(5),1,pick([blue,amber,jade]));
   if(i===-2){coin(x-11,v+7,11,sand);coin(x-7,v+4,10,'#574286')}
   for(let k of [-18,17])box(x+k,v-25,2,118,rust);
   for(let k of [26,57])box(x-32,v+k,65,2,oak);
   pillar(x-36,v-8,106);pillar(x+36,v-8,106);band(x-38,v+92,77,6);
   aura(x,v+44,49,'#fa8752')
  }
  for(let j=0;j<3;j++){
   const y=151+j*7;box(0,y,w,5,rust);r(0,y+1,w,2,copper);
   for(let x=14;x<w;x+=50)box(x,y-2,4,9,slate)
  }
  // Service conduits and suspended chains disappear below the landing.
  for(const x of [8,22,99,145,223,299,452,528,606,652,729,743]){
   box(x-4,166,9,h,oak);r(x-3,166,5,h,rust);r(x-2,166,1,h,copper);
   for(let y=188;y<h;y+=54)band(x-7,y,15,5)
  }
  for(const x of [36,176,263,320,432,488,575,715]){
   for(let y=169;y<h;y+=10){
    box(x-2,y,5,8,rust);r(x-1,y+1,1,5,amber);r(x,y+4,1,7,copper)
   }
  }
  for(const side of [-1,1]){
   const at=(x,y,a,s)=>gear(X+side*x,y,a,side*s);
   at(105,273,20,-1);at(105,364,20,1);at(316,469,41,1);
   at(262,467,20,-2);at(218,548,23,2);at(152,571,42,-1);
   at(93,589,28,2);at(327,547,42,-1);at(258,614,48,1);
   at(184,640,32,-2);at(40,647,38,-1)
  }
  // Render the very same footprint used for pathfinding, with solid deck ends.
  const has=(x,y)=>tiles[x+y*W];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   if(!has(x,y))continue;
   const u=x*16,v=y*16;
   if(!has(x,y+1)){
    box(u-1,v+16,18,13,oak);r(u,v+18,15,7,rust);r(u+1,v+19,14,1,copper);
    r(u+6,v+21,3,2,amber);r(u+7,v+22,1,1,sand)
   }
   if(has(x,y)===2){
    for(let i=0;i<4;i++){r(u,v+4*i,16,4,night);r(u,v+4*i,16,2,slate);r(u,v+4*i,16,1,mist)}
   }else{
    r(u,v,16,16,night);r(u,v,15,15,pick([blue,'#46537b','#4d557b','#424974']));
    r(u+1,v,14,1,'#7a7b9b');r(u+1,v+13,14,2,'#2d335d');
    for(let k=0;k<3;k++)r(u+2+roll(8),v+3+roll(9),2+roll(3),1,k===1?slate:blue)
   }
   if(!has(x,y-1))band(u,v-4,16,4);
   if(!has(x,y+1))band(u,v+11,16,5);
   for(let i of [-1,1])if(!has(x+i,y)){
    const a=u+(i===1?12:0);
    box(a,v,4,16,rust);r(a+1,v,2,16,amber);r(a+1,v+2,2,2,sand)
   }
  }
  // A monumental tide clock stands between both winding mechanisms.
  const Y=324;
  for(const [a,k] of [[86,ink],[83,rust],[80,gold],[78,oak],[74,copper],[72,amber],[69,ink],[65,teal],[58,deep],[50,blue],[49,night]])coin(X,Y,a,k);
  for(let i=0;i<60;i++){
   const a=PI*i/30,u=sin(a),v=-cos(a),major=i%5===0;
   if(major)medallion(X+75*u,Y+75*v,5,jade);
   line(X+u*63,Y+v*63,X+u*(major?53:60),Y+v*(major?53:60),major?sand:jade,major?2:1)
  }
  for(let i=0;i<85;i++){
   const a=rand()*PI*2,d=roll(47);r(X+d*cos(a),Y+d*sin(a),1,1,pick([mint,cream,slate]))
  }
  coin(X+26,Y-11,10,sand);coin(X+29,Y-15,9,night);
  coin(X-23,Y+8,8,amber);coin(X-23,Y+8,6,gold);
  for(let i=0;i<8;i++)line(X-23+cos(i*PI/4)*10,Y+8+sin(i*PI/4)*10,X-23+cos(i*PI/4)*13,Y+8+sin(i*PI/4)*13,sand);
  for(let j=0;j<8;j++){
   for(let i=-31;i<=31;i++)r(X+i,Y+25+j*2+sin(i*.17+j*.4)*3,1,2,[aqua,mint,aqua,teal][j%4])
  }
  for(const side of [-1,1]){
   const x=X+side*256;
   for(const u of [x-37,x+37])pillar(u,205,109);
   box(x-43,199,87,11,oak);band(x-44,198,89,5);band(x-45,310,91,9);
   for(const u of [x-37,x+37])lamp(u,193,side===1);
   medallion(x,203,9,side===1?mint:gold);
   for(const [a,b] of [[189,171],[200,335],[151,415],[72,495],[42,551],[116,245],[54,140],[329,374]]){
    pillar(X+side*a,b-17,21);lamp(X+side*a,b-24)
   }
  }
  for(const x of [97,143]){
   medallion(x,223,12,copper);medallion(x,223,7,amber);
   for(let j=0;j<62;j+=4)r(x-1,236+j,3,3,gold)
  }
  // The splitter's faceted glass hangs in a brass gimbal.
  for(const [a,k] of [[34,ink],[32,copper],[30,gold],[28,teal],[26,deep]])coin(632,258,a,k);
  for(let j=-29;j<=29;j++){
   const a=round((1-abs(j)/30)*22);
   r(632-a,258+j,1+2*a,1,j<0?mint:jade);r(632-a,258+j,a,1,j<0?aqua:teal);
   r(632-a,258+j,2,1,snow);r(632+floor(a*.46),258+j,2,1,snow)
  }
  for(const x of [595,669])medallion(x,258,7,mint);
  // Copper arch and carpet to the lens.
  for(let j=-39;j<25;j++){
   const a=j<0?round(sqrt(39*39-j*j)):39;
   r(X-a-4,121+j,a*2+9,1,ink);r(X-a-2,121+j,a*2+5,1,gold);r(X-a,121+j,a*2+1,1,deep)
  }
  for(const x of [X-38,X+38]){pillar(x,112,38);lamp(x,112,true)}
  for(let j=0;j<7;j++)band(X-24-j*2,116+j*5,48+j*4,4,slate);
  for(let j=0;j<2;j++)for(let k=-7;k<=7;k++)r(X+k,95+j*6+abs(k),2,2,cream);
  for(const y of [145,498]){
   r(X-19,y,39,61,wine);r(X-17,y,35,61,red);
   for(const x of [X-17,X+15])r(x,y,2,61,gold);
   for(let j=0;j<60;j+=4)r(X-15,y+j,31,1,rose);
   for(let k=-7;k<=7;k++)r(X+k,y+29+(y===145?1:-1)*abs(k),2,3,sand)
  }
 }
 function midnight(){
  // The mast is just clear of the silhouetted hills on the far shore.
  for(let y=0;y<132;y++)r(0,y,w,1,[night,deep,'#2f3161','#42336a','#663d73','#955077','#ca677a','#f58678','#ffb16b'][floor(y/15)]);
  for(let i=0;i<310;i++)r(roll(w),roll(86),1,1,pick([pink,cream,mist]));
  for(let i=0;i<80;i++)r(roll(w),51+roll(54),22+roll(62),1+roll(2),pick([dusk,rose,pink]));
  coin(683,55,28,sand);coin(691,46,26,'#45316a');aura(683,55,68,'#ffcc88');
  for(let i=0;i<2;i++)for(let x=0;x<w;x+=6){
   const y=108+11*i+round(7*sin(x/54)+3*sin(x/12))-roll(14);
   r(x,y,6,135-y,i?night:purple);
   if(!roll(7)){r(x+1,y-13,3,14,i?night:purple);r(x+2,y-20,1,14,i?night:purple)}
   for(let j=y+3;j<130;j+=5)if(roll(3))r(x+1,j,2,1,pick([amber,gold,rose]))
  }
  for(let y=132;y<h;y++)r(0,y,w,1,y<143?blue:y<220?'#243e70':y<460?teal:'#122b51');
  for(let j=0;j<6900;j++){
   const x=roll(w),y=132+roll(h-132);
   r(x,y,2+roll(13),1+roll(2),pick([teal,'#175372','#246484',blue,deep]))
  }
  for(let x=0;x<w;x+=18+roll(20))for(let k=0;k<20;k++)r(x+roll(17),132+k*2,2+roll(9),1,pick([amber,dusk,red,aqua]));
  for(const x of [76,178,316,548,704,799]){
   for(let j=0;j<125;j+=2){
    const a=round(18-j*.115),u=x+sin(j*.25)*5+roll(12)-6;
    r(u-a,550+j,a*2,1,pick([teal,aqua,x===178||x===704?amber:jade,dusk,blue]));
    if(j%8===0)surf.push([u,550+j,roll(13)])
   }
  }
  for(let j=0;j<150;j++)surf.push([roll(w),581+roll(88),roll(15)]);
  // The hull has a bluff stern on the left and a long, swept bow.
  const left=y=>round(39+((y-328)/128)**4*65);
  const right=y=>round(859-((y-328)/128)**2*114);
  for(let y=200;y<=456;y++){
   const L=left(y),R=right(y);
   r(L-6,y+95,R-L+12,2,aqua);
   r(L-6,y+88,R-L+12,2,ink);
   r(L-5,y+78,R-L+10,2,wine);
   r(L-5,y+71,R-L+10,2,red);
   r(L-5,y+63,R-L+10,2,ink);
   r(L-5,y+59,R-L+10,2,gold);
   r(L-5,y+53,R-L+10,2,blue);
   r(L-5,y+36,R-L+10,2,mist);
   r(L-5,y+31,R-L+10,2,cream);
   r(L-5,y+26,R-L+10,2,ink);
   r(L-5,y+15,R-L+10,2,rust);
   r(L-5,y+9,R-L+10,2,amber);
   r(L-5,y,R-L+10,1,ink);r(L-4,y,R-L+8,1,cream);
   r(L-2,y,R-L+4,1,copper);
   if(y%8===0)r(L,y,R-L+1,1,oak);
   else{
    r(L,y,R-L+1,1,y%8===1?'#edaa6e':y%8===7?'#a34e46':'#c77b55');
    if(y%8===2)for(let u=L+roll(11);u<R-41;u+=22+roll(17)){
     r(u,y,1,5,rust);r(u+3,y+1,1,1,oak);r(u+6,y+roll(4),12+roll(8),1,pick([amber,'#db8851',copper]))
    }
   }
  }
  for(let x=119;x<741;x+=26){medallion(x,502,9,teal);r(x-4,498,7,2,mint)}
  // Curved side rails follow the usable deck, including the narrow bow.
  for(let y=202;y<=444;y++){
   const L=left(y),R=right(y);
   for(const x of [L+3,R-3]){
    r(x-1,y-16,4,2,oak);r(x,y-16,3,1,gold);
    if((y-202)%16===0)box(x-1,y-15,3,15,cream)
   }
   const a=max(3,floor((L+14)/16)),b=min(51,floor((R-15)/16));
   if(y%16===0)floorRect(a,y/16,b-a+1,1)
  }
  for(const y of [201,451]){
   for(let x=105;x<=739;x+=19){
    if(y>400&&abs(x-X)<47)continue;
    box(x,y-17,3,18,cream);band(x-9,y-19,20,4);r(x-9,y-9,20,2,oak);
    if(x%57===48&&x!==732)lamp(x+1,y-25)
   }
  }
  for(let j=0;j<2;j++){
   const x=j?711:176;
   for(const v of [x-15,x+19])line(v,456,v,480,oak,3);
   oval(x,481,15,15,ink);oval(x,481,13,13,rose);oval(x,481,7,7,ink);oval(x,481,5,5,mist);
   for(const s of [-1,1]){r(x-3,478+s*10,6,6,cream);r(x-3+s*10,478,6,6,cream)}
  }
  function rosette(x,y,a){
   for(const [b,k] of [[a,ink],[a-2,gold],[a-4,red],[a-7,deep],[a-9,teal]])oval(x,y,b,round(b*.72),k);
   for(let j=0;j<8;j++){
    const angle=j*PI/4,radius=a*(j%2?.42:.74),u=cos(angle),v=sin(angle);
    for(let i=-7;i<=7;i++)line(x+i*v,y-i*u*.72,x+radius*u,y+radius*v*.72,i<0?sand:amber)
   }
   medallion(x,y,7,jade)
  }
  // Twin coal funnels with their sea-bird crest and a narrow pilot bridge.
  for(const x of [393,487]){
   box(x-18,93,37,120,wine);r(x-15,93,27,120,red);r(x-13,93,5,120,rose);
   for(let i=0;i<3;i++)band(x-20,89+i*7,41,6);
   box(x-19,113,39,20,cream);r(x-15,114,5,18,sand);
   for(const s of [-1,1])line(x,126,x+9*s,119,red,3)
  }
  box(X-3,33,7,185,oak);r(X-2,33,2,185,gold);medallion(X,33,5,gold);
  for(let k=0;k<42;k++){
   const y=40+3*sin(k/5);r(X+k+3,y,1,23-k/2,red);r(X+k+3,y+3,1,13-k*.31,rose);r(X+k+3,y+7,1,6-k*.13,gold)
  }
  band(X-72,73,145,4);
  for(const side of [-1,1]){
   line(X+side*2,47,X+side*68,75,oak,2);line(X+side*68,75,X+side*86,199,oak,2)
  }
  lanternWire(82,185,370,74,45);lanternWire(510,74,788,218,35);
  floorRect(23,13,9,5,0);
  box(X-67,175,135,111,wine);
  for(let j=0;j<3;j++){
   const y=174+j*37;
   box(X-68,y,137,34,j===2?red:sand);
   for(let i=-3;i<=3;i++){
    const x=X+i*19;
    if(j===2)medallion(x,y+18,7,teal);
    else{box(x-7,y+6,15,19,teal);r(x-6,y+7,13,14,aqua);r(x-5,y+8,11,4,mint);line(x-4,y+20,x+3,y+11,mint,2)}
   }
   band(X-73,y-3,147,6)
  }
  rosette(X,261,27);
  for(const x of [X-69,X+69]){pillar(x,176,110);lamp(x,241)}
  function cabin(x,first){
   const shade=first?teal:wine,tint=first?aqua:red,edge=first?jade:rose,pale=first?mint:pink;
   floorRect((x-88)/16,13,11,5,0);
   oval(x+4,287,90,10,'#54263a55');oval(x,282,89,10,oak);
   box(x-86,189,173,96,shade);r(x-81,189,163,81,sand);
   for(let i=-80;i<=80;i+=6)r(x+i,190,1,82,amber);
   for(let i=-3;i<=3;i++)if(i){
    const u=x+24*i;
    box(u-10,216,21,36,shade);box(u-8,218,17,32,amber);
    r(u-7,219,15,29,gold);r(u-5,220,10,24,sand);r(u-7,219,15,5,cream);
    r(u-1,218,2,31,oak);r(u-7,231,15,2,oak);
    band(u-11,251,23,4);aura(u,230,20,'#ffc348')
   }
   for(let i=-3;i<=3;i++)medallion(x+i*23,276,5,copper);
   band(x-86,266,173,5);
   for(let j=0;j<42;j++){
    const a=75+floor(j*.55);
    r(x-a-2,158+j,2*a+5,1,ink);r(x-a,158+j,2*a+1,1,j%6===0?shade:j%6===1?edge:tint);
    if(j%6===2)for(let k=-a;k<a-2;k+=8)r(x+k,158+j,2,2,edge)
   }
   band(x-79,155,159,5);band(x-100,198,201,6);
   for(let i=0;i<17;i++){
    const u=x-96+12*i,col=i%2?edge:cream;
    box(u-6,203,12,8,col);oval(u,211,6,4,shade);oval(u,210,5,4,col)
   }
   for(const u of [x-85,x+85]){pillar(u,208,79);lamp(u,234,first)}
   box(x-16,209,33,76,shade);box(x-13,215,27,67,oak);
   r(x-11,217,23,64,rust);box(x-9,220,19,27,amber);r(x-8,221,17,22,gold);r(x-7,222,15,16,sand);
   r(x-1,219,3,27,oak);r(x-8,231,17,2,oak);box(x-9,253,18,24,oak);coin(x+9,252,2,sand);
   for(let j=0;j<4;j++)band(x-20-j,279+j*3,41+j*2,3,amber);
   // Signs distinguish a lantern for the passengers and a gilt travel ticket.
   medallion(x,190,25,shade);medallion(x,190,19,tint);
   if(first){
    box(x-14,181,29,15,sand);r(x-9,185,10,2,red);r(x-9,189,13,1,rust);
    for(let j=0;j<4;j++)r(x+6,182+j*4,1,2,oak);
    for(const side of [-1,1])coin(x+side*14,188,3,tint)
   }else{
    oval(x,180,6,7,oak);oval(x,180,4,5,edge);box(x-7,181,15,17,amber);
    r(x-4,183,9,12,sand);r(x-2,186,5,8,cream);band(x-10,178,21,4);band(x-10,196,21,4)
   }
   for(let i of [-1,1]){r(x+i*47,264,3,9,shade);r(x+i*47-4,260,11,5,pale)}
  }
  cabin(248,false);cabin(632,true);
  function bench(tx,ty){
   floorRect(tx,ty,5,1,0);
   const x=tx*16,y=ty*16;
   oval(x+41,y+12,40,6,'#582b4355');
   for(const u of [x+5,x+73])box(u-2,y-11,5,25,oak);
   for(let j=0;j<4;j++)band(x+1,y-11+j*5,78,5,j===2?rose:amber);
   for(const u of [x+2,x+75])box(u-2,y-4,5,12,rust)
  }
  function cargo(tx,ty){
   const x=tx*16,y=ty*16;floorRect(tx,ty,2,2,0);
   oval(x+17,y+28,18,7,'#582b4355');box(x,y+1,31,29,oak);r(x+2,y+4,26,23,rust);
   for(let i=0;i<3;i++)r(x+2+i*9,y+4,1,23,oak);
   line(x+3,y+4,x+26,y+25,copper,3);line(x+25,y+3,x+3,y+25,amber,3);
   band(x-1,y,33,3);band(x-1,y+27,33,3);
   box(x+4,y-9,23,10,copper);box(x+11,y-12,9,4,oak);
   for(const a of [x+9,x+20])r(a,y-9,3,10,sand)
  }
  for(const x of [13,37]){bench(x,23);bench(x,26)}
  for(const x of [7,46]){cargo(x,21);cargo(x+1,15)}
  for(const x of [22,31])cargo(x,24);
  for(const x of [21,32]){floorRect(x,21,2,1,0);pillar(x*16+16,307,42);lamp(x*16+16,305)}
  rosette(X,366,48);
  // Rope coils, mooring bitts and the white anchor painted over the bow.
  for(const x of [64,814]){
   const y=342;
   for(let j=0;j<4;j++){
    oval(x,y,19-j*5,13-j*3,oak);oval(x,y-1,18-j*5,12-j*3,sand)
   }
   box(x-3,y-18,7,20,deep);box(x-6,y-19,13,5,slate);r(x-6,y-19,13,1,mist)
  }
  for(const x of [4,50])floorRect(x,21,2,1,0);
  for(const side of [-1,1]){
   const x=780,y=373;
   for(let i=0;i<18;i++)r(x+side*i,y+18-i*i/25,2,3,cream);
   line(x+side*16,y+10,x+side*15,y+16,cream,2)
  }
  r(779,364,3,31,cream);r(770,372,21,2,cream);coin(780,364,5,cream);coin(780,364,3,copper);
  // Gangplank to the east pier.
  floorRect(25,27,5,9);
  for(let j=0;j<19;j++){
   const y=426+j*8;
   box(X-42,y,85,8,oak);r(X-40,y,81,6,j%2?rust:copper);
   r(X-40,y,81,1,amber);r(X-17,y,35,8,red);r(X-16,y,33,6,rose);
   for(const x of [X-18,X+17])r(x,y,2,8,gold)
  }
  for(const x of [X-42,X+42]){
   for(let y=428;y<575;y+=46){pillar(x,y-24,34);lamp(x,y-29)}
   r(x-1,404,3,143,copper);r(x,404,1,143,gold)
  }
  for(let k=-6;k<=6;k++)r(X+k,565-abs(k),2,3,cream)
 }
 if(ferry)midnight();else clockworks();
 for(const [x,y,k] of lights)aura(x,y,25,k);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!tiles[i+j*W])blocked.add(i+','+j);
 return {W,H,cv,blocked,surf,decor:[],wheels,lights,tiles}
}
function drawPortRoom(c,t,s,id=scene,map=world){
 const r=pencil(c),{sin,cos,round,abs,PI}=Math;
 function glint(x,y,k){
  r(x-3,y,7,1,k);r(x,y-3,1,7,k);r(x-1,y-1,3,3,'#fff9d3')
 }
 function glow(x,y,a,k){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+'bf');g.addColorStop(1,k+'00');r(x-a,y-a,2*a,2*a,g)
 }
 for(const [x,y,k] of map.lights)if(sin(t/420+x+y)>.82)glint(x,y,k);
 if(id==='nightferry'){
  for(const [x,y,p] of map.surf){
   const f=sin(t/500+p+x);
   if(f>.25)r(x+f*3,y,3+round(f*5),1,p%3?'#73efe3':'#ffea95')
  }
  for(const x of [393,487])for(let j=0;j<6;j++){
   const f=(t/4700+j/6)%1,u=x+f*46+sin(x+f*11)*4,v=86-f*82,d=round(4+9*f);
   if(f>.93)continue;
   r(u-d,v-d*.5,2*d,d,'#ffe5d144');r(u-d*.5,v-d,d,2*d,'#fee4d625')
  }
  // The passenger's light stays in the window after it has been found.
  const n=round(3*sin(t/400));
  glow(248,190,s.lantern?19:39+n,'#ffbe3b');
  if(!s.lantern){
   glint(248,189+n,'#ffffff');
   // A small face and a waving hand under the port awning.
   r(221,238,7,5,'#6c2844');r(220,241,8,9,'#6c2844');r(221,242,6,4,'#ffc283');
   r(222,243,1,2,'#582b43');r(225,243,1,2,'#582b43');
   r(227,246+n,2,4,'#6c2844');r(227,244+n,3,3,'#ffc283')
  }
  if(!s.done){
   glow(632,190,25+n,'#88f4fc');
   if(s.lantern)glint(637+n,189,'#c1fffa')
  }
  return
 }
 for(const [x,y,gear,speed] of map.wheels){
  c.save();c.translate(x,y);c.rotate(t/7900*speed);
  const a=-(gear.width-1)/2;c.drawImage(gear,a,a);c.restore();
  r(x-3,y-3,7,7,'#713753');r(x-2,y-2,4,4,'#ffd578')
 }
 // One minute before midnight. The long hand moves only when the ferry comes in.
 const done=s.lit,lean=done?0:-.105;
 for(let j=0;j<60;j++){
  r(375+sin(lean)*j,324-j,3,2,'#ffedaf');
  if(j<35)r(374,324-j,5,2,'#ff9c51')
 }
 r(370,319,13,11,'#793744');r(372,321,9,7,'#ffd578');r(374,322,5,5,'#fff8cd');
 // Both brass weights stop at the same height once the balance is right.
 for(const side of [-1,1]){
  const x=120+side*23,y=s.gears>=1?272:272+side*(13+round(sin(t/890)*4));
  r(x-6,y-6,13,28,'#191735');r(x-7,y-2,15,19,'#8d3b43');
  r(x-5,y-2,8,19,'#dd793d');r(x-4,y-2,3,19,'#ffcb60');
  for(const v of [y-3,y+16]){
   r(x-8,v,17,4,'#a54e3b');r(x-8,v,17,2,'#ffe593')
  }
  if(s.gears>=1)glow(x,y+9,19,'#ffc746')
 }
 glow(632,258,24+sin(t/650)*5,s.gears>=2?'#ffef70':'#6ce4ff');
 if(s.gears>=2){
  for(let i=0;i<3;i++){
   const d=t/2200+i*PI*2/3;glint(632+cos(d)*24,258+sin(d)*24,'#c6fff5')
  }
  glow(376,100,33,'#8bffed')
 }
 // Tiny flecks of brass in the shaft.
 for(let j=0;j<27;j++){
  const u=376+sin(j*37+t/5700)*125,v=399-(t/42+j*31)%151;
  if(abs(u-376)>83)r(u,v,2,2,'#ffeaa0')
 }
}
