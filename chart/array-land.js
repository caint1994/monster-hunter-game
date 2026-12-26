'use strict';
// Keep the original lift, circuit, arena and tram where saved games expect
// them. The extension shares one tile mask for drawing and collision.
function expandSkyworks(base,peak,online){
 const W=peak?52:70,H=peak?43:54,w=W*16,h=H*16;
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 c.imageSmoothingEnabled=false;
 const {sin,cos,PI,round,ceil,sqrt,abs,max,min}=Math;
 const random=prng(peak?731887:731888),n=v=>Math.floor(random()*v);
 const dark='#11152b',voidInk='#0a0e21',coal='#222541',iron='#393655',tin='#585780',rim='#939dc3',silver='#c6dbed',
  rust='#6b3544',brass='#b15b3e',copper='#ec8d45',gold='#ffca5b',white='#fff7d3',
  teal='#176594',blue='#229bd0',ice='#54ebff',pale='#d2ffff',power=peak||online,
  rail=power?blue:brass,light=power?ice:gold,shine=power?pale:white;
 const blocked=new Set(),floor=Array.from({length:H},()=>new Uint8Array(W));
 const lights=[],pulses=[],rotors=[],sparks=[],glints=[],jets=[];
 for(let y=0;y<base.H;y++)for(let x=0;x<base.W;x++)if(!base.blocked.has(x+','+y))floor[y][x]=1;
 const pads=peak?[
  [24,11,30,18],[29,7,34,9],[38,10,45,15],[43,20,48,24],[21,22,27,26],
  [34,30,40,34],[21,35,27,39],[5,32,11,36],[5,25,12,28]
 ]:[
  [38,7,43,10],[42,14,49,20],[56,10,64,14],[56,24,64,28],[38,31,43,35],
  [45,42,51,46],[60,42,65,46],[30,46,36,49],[22,40,28,44],[5,41,12,45],
  [5,32,11,35],[25,31,32,34]
 ];
 // Two exits from the arena, three from the switchyard. Every outer
 // gallery has a way back around, even with a rival standing on the deck.
 const spans=peak?[
  [17,17,23,18],[16,18,16,18],[6,18,7,24],[29,10,30,10],[35,8,39,9],[31,13,37,14],
  [44,16,45,19],[25,19,26,21],[28,23,42,24],[13,25,20,26],[7,29,8,31],
  [12,34,20,35],[19,36,20,36],[24,27,25,34],[28,35,36,36],
  [39,25,40,31]
 ]:[
  [33,18,41,19],[5,25,6,31],[26,26,27,30],[42,11,43,13],
  [50,15,57,16],[62,15,63,23],[44,21,45,24],[41,25,55,26],[41,27,42,30],
  [44,33,59,34],[60,29,61,41],[50,35,51,41],[52,44,59,45],[35,44,44,45],
  [33,32,37,33],[26,35,27,39],[29,42,31,43],[30,44,31,45],[13,42,21,43],
  [8,36,9,40],[12,33,24,34]
 ];
 for(const [l,t,a,b] of spans)for(let y=t;y<=b;y++)floor[y].fill(2,l,a+1);
 for(const [l,t,a,b] of pads)for(let y=t;y<=b;y++){
  const cut=y===t||y===b?1:0;
  floor[y].fill(3,l+cut,a+1-cut)
 }
 const has=(x,y)=>!!floor[y]?.[x];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!has(x,y))blocked.add(x+','+y);
 function box(x,y,a,b,k=iron,hi=rim){
  r(x,y,a,b,voidInk);r(x+1,y+1,a-2,b-2,k);r(x+1,y+1,a-2,1,hi);r(x+1,y+2,1,b-3,tin);
  r(x+2,y+b-2,a-3,1,coal)
 }
 function oval(x,y,a,b,k,d=r){
  for(let j=-b;j<=b;j++){
   const u=round(a*sqrt(1-(j/(b+.4))**2));
   d(x-u,y+j,u*2+1,1,k)
  }
 }
 function line(x,y,u,v,s,k,d=r){
  const m=ceil(max(abs(u-x),abs(v-y)))||1;
  for(let i=0;i<=m;i++)d(x+(u-x)*i/m,y+(v-y)*i/m,s,s,k)
 }
 function cable(x,y,u,v,a,k=dark,s=3){
  const m=ceil(abs(u-x)+abs(v-y)+abs(a));
  for(let i=0;i<=m;i++){
   const p=i/m,q=y+(v-y)*p+4*a*p*(1-p);
   r(x+(u-x)*p,q,s,s,k);if(s>2)r(x+(u-x)*p,q,s,1,tin)
  }
 }
 function lamp(x,y){
  box(x-7,y-4,15,9,coal,tin);r(x-5,y-2,11,4,rail);r(x-4,y-1,9,2,light);
  pulses.push([x,y,n(64)]);lights.push([x,y,22,power?'#12cfff8e':'#ff6f147c'])
 }
 function stud(x,y){
  r(x-1,y-1,4,4,voidInk);r(x,y,2,2,rim);r(x,y,1,1,white)
 }
 function pipe(x,y,a,vert=false,hot=false){
  const paint=(u,v,f,g,k)=>vert?r(x+v,y+u,g,f,k):r(x+u,y+v,f,g,k);
  const pal=hot?[rust,brass,copper,gold]:[coal,iron,tin,rim];
  paint(0,-6,a,13,voidInk);paint(0,-5,a,11,pal[0]);paint(0,-5,a,8,pal[1]);
  paint(0,-4,a,5,pal[2]);paint(0,-3,a,1,pal[3]);
  for(let i=4;i<a-4;i+=54){
   paint(i-4,-8,9,17,dark);paint(i-3,-7,7,14,iron);paint(i-3,-5,7,4,tin);paint(i-3,-5,7,1,rim);
   stud(vert?x:x+i,vert?y+i:y+2)
  }
 }
 function floorArt(){
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
   const type=floor[y][x],u=x*16,v=y*16;
   if(type<2)continue;
   if(!has(x,y+1)){
    box(u,v+14,17,16,coal,tin);line(u+2,v+25,u+10,v+17,3,tin);
    r(u,v+28,16,1,rail);r(u,v+16,16,2,peak?tin:rust);
    if((x+y)%5===0)lamp(u+8,v+23)
   }
   if(type===2){
    const across=has(x-1,y)&&has(x+1,y)&&(!has(x,y-1)||!has(x,y+1));
    r(u,v,16,16,coal);
    for(let i=0;i<4;i++){
     const a=u+(across?4*i:0),b=v+(across?0:4*i);
     r(a,b,across?3:16,across?16:3,peak?'#3a6991':brass);
     r(a,b,across?1:16,across?16:1,peak?silver:copper)
    }
    if(across)r(u,v+8,16,1,peak?teal:rust);else r(u+8,v,1,16,peak?teal:rust)
   }else{
    const k=peak?['#7679a0','#868ab4','#8089a7'][n(3)]:['#575470','#565b7c','#676080'][n(3)];
    r(u,v,16,16,'#34374e');r(u,v,15,15,k);r(u+1,v,14,1,peak?silver:rim);
    r(u,v+1,1,14,peak?rim:'#797a9b');r(u+2,v+2,1,1,coal);r(u+13,v+12,1,1,coal);
    for(let i=0;i<3;i++)r(u+2+n(10),v+2+n(11),1+n(3),1,peak?'#7479a1':'#4c4966')
   }
   for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    if(has(x+a,y+b))continue;
    const l=u+(a===1?12:0),o=v+(b===1?12:0);
    r(l,o,a?4:16,b?4:16,dark);r(l+1,o+1,a?2:14,b?2:14,copper);
    for(let j=0;j<4;j++)r(l+(b?j*4:0),o+(a?j*4:0),a?4:2,b?4:2,dark);
    if(power)r(l,o,a?1:16,b?1:16,ice)
   }
  }
 }
 if(peak)sky();else works();
 c.drawImage(base.cv,0,0);
 if(peak){
  // The arena's cable car runs out to a steel support on the first span.
  line(352,155,346,269,5,dark);line(352,155,346,269,2,rim);
  line(352,155,371,269,5,dark);line(352,155,371,269,2,tin);
  for(let i=0;i<5;i++){
   const y=180+i*16;
   line(354-i,y,357+i*3,y+16,2,iron);line(358+i*3,y,354-i,y+16,2,iron)
  }
  box(343,149,22,10,iron);lamp(354,146);
  // Fade the storm into the starry sky just beyond the two coils.
  for(const [x,y,a,b,k] of [[369,60,23,13,'#917bc2'],[369,46,25,11,'#5e579c'],[368,34,34,14,'#3a366e'],[371,19,23,13,'#262453'],[374,7,29,10,'#191535']])oval(x,y,a,b,k);
  line(334,49,364,28,4,blue);line(364,28,376,33,4,blue);line(376,33,399,0,4,blue);
  line(335,50,365,29,2,pale);line(365,29,377,34,2,pale);line(377,34,400,0,2,pale);
  lights.push([378,33,51,'#129dff91'])
 }
 floorArt();
 // Break the rails at the new crossings. Leave the old centre stairs intact.
 const joints=peak?[[272,288,true],[112,288,false]]:[[528,304,true],[96,400,false],[432,416,false]];
 for(const [x,y,horizontal] of joints){
  const plate=(u,v,a,b,k)=>horizontal?r(x+u,y+v,a,b,k):r(x+v,y+u,b,a,k);
  plate(-5,-16,11,32,dark);plate(-4,-13,9,26,tin);
  for(let j=-3;j<6;j+=3)plate(j,-13,1,26,rim);
  for(const i of [-16,13])plate(-5,i,11,3,light)
 }
 c.save();c.globalCompositeOperation='lighter';
 for(const [x,y,a,k] of lights){
  const v=c.createRadialGradient(x,y,0,x,y,a);
  v.addColorStop(0,k);v.addColorStop(1,'rgba(0,0,0,0)');
  c.fillStyle=v;c.fillRect(x-a,y-a,a*2,a*2)
 }
 c.restore();
 return {...base,cv,W,H,blocked,arrayLand:{power,pulses,rotors,sparks,glints,jets}};
 function sky(){
  // Let the storm front part over the observatories. Continue the old
  // horizon, then bank the clouds around the suspended lower platforms.
  const ramp=['#191535','#28214f','#383170','#484589','#6559a6','#8477bd','#ab96d9','#f6abd4','#ffc6a4'];
  for(let i=0;i<9;i++)r(0,i*19,w,20,ramp[i]);
  r(0,170,w,h,'#7478ba');
  for(let i=0;i<290;i++){
   const x=369+n(w-369),y=n(125);
   r(x,y,1+n(2),1,n(3)?silver:white);if(i%6===0)glints.push([x,y,n(50)])
  }
  for(let j=0;j<22;j++){
   const x=354+n(w-342),a=9+n(55);
   for(let i=0;i<a;i++){
    const m=round(.57*i)+n(3),y=166-a+i;
    r(x-m,y,m*2,1,'#5d518d');r(x-m,y,m,1,'#756395');
    if(i<a*.25)r(x-m,y,m,1,'#ded8fc')
   }
  }
  const cloud=tileCanvas(118,60),d=pencil(cloud.getContext('2d'));
  for(const [a,b,u,v] of [[38,26,35,14],[83,31,33,13],[62,20,22,17],[26,37,25,10],[66,35,31,10]]){
   oval(a,b,u,v,'#f2cded',d);oval(a,b+4,u,v-1,'#c8bce8',d);
   oval(a,b+9,u,v,'#9f9ad8',d);oval(a-5,b+17,u,v,'#7478ba',d)
  }
  for(let i=0;i<14;i++){
   for(let x=i<5?317:-41;x<w;x+=42+n(44)){
    const y=121+i*43+n(16),scale=88+n(88);
    c.drawImage(cloud,x,y,scale,36+n(43))
   }
  }
  // The shadow below the high walks breaks up long banks of clouds.
  for(const [x,y,a] of [[455,276,163],[659,454,136],[109,422,112],[405,591,178],[793,597,197]]){
   const shade=c.createRadialGradient(x,y,0,x,y,a);
   shade.addColorStop(0,'#2b236678');shade.addColorStop(1,'#42305900');
   c.fillStyle=shade;c.fillRect(x-a,y-a,a*2,a*2)
  }
  // A backlit crescent and the constellation hung beneath Moon Platform.
  oval(78,462,35,35,'#ffc88a');oval(76,461,34,34,'#fffad5');
  oval(90,452,30,30,'#8581c6');
  lights.push([69,461,74,'#ffa15ba4']);
  const stars=[[40,591],[77,606],[122,638],[164,624],[195,635],[235,618],[287,635]];
  for(let i=0;i<stars.length;i++){
   const [x,y]=stars[i];
   if(i)line(...stars[i-1],x,y,1,silver);
   oval(x,y,4,4,'#987aba');r(x-5,y,11,1,white);r(x,y-5,1,11,white);r(x-1,y-1,3,3,gold);
   glints.push([x,y,n(30)]);lights.push([x,y,19,'#ffac4577'])
  }
  for(const [x,y,u,v,a] of [[370,179,490,135,44],[537,94,713,151,67],[465,262,710,300,63],
   [192,425,363,363,88],[103,433,91,548,15],[563,389,596,507,70],[166,549,353,600,48],
   [420,585,634,509,68],[599,475,753,330,105],[410,99,478,116,30]]){
   cable(x,y,u,v,a,dark,4);cable(x,y-11,u,v-8,a*.72,iron,2)
  }
  // Suspended parabolic dishes. Their reflective bowl, feed arm and
  // copper pivot are drawn separately to keep the silhouette readable.
  function dish(x,y,s){
   box(x-27,y-10,55,11,tin);box(x-17,y-38,35,30,iron);box(x-10,y-49,21,36,coal);
   for(let i=0;i<3;i++)r(x-6,y-27+i*5,13,2,ice);
   for(const k of [-1,1]){
    line(x+k*23,y-12,x+k*5,y-40,5,dark);line(x+k*23,y-12,x+k*5,y-40,2,rim)
   }
   for(const [a,k] of [[13,dark],[11,copper],[9,brass],[6,coal],[4,rim]])oval(x,y-39,a,a,k);
   const plot=(l,b,d,k)=>{
    const u=round(x+s*(.8*l-.6*b)),v=round(y-68+.6*l+.8*b);
    r(u-d,v-d,2*d+1,2*d+1,k)
   };
   for(let j=21;j>=-11;j--){
    const a=round(50*sqrt(1-(j<0?j*j/132:j/22)));
    for(let i=-a;i<=a;i++){
     const edge=abs(i)>a-3;
     plot(i,j,1,edge?dark:j>10?iron:j>4?tin:j>2?dark:j>0?gold:j>-3?silver:rim)
    }
   }
   for(let i=-44;i<=44;i++){
    const a=round(11*sqrt(1-i*i/1936));
    for(let j=-a;j<=a;j++)plot(i,j,0,j<-a+2?white:j<a-3?tin:rim)
   }
   for(const k of [-1,0,1])for(let i=0;i<42;i++){
    const l=k*(39-i*.95);
    plot(l,-i,1,dark);plot(l-1,-i,0,silver)
   }
   for(const [a,k] of [[7,dark],[5,copper],[3,gold],[1,white]])oval(x+s*25,y-102,a,a,k);
   lights.push([x+s*25,y-102,36,'#ff994a92']);lamp(x,y-5)
  }
  dish(510,112,1);dish(657,158,-1);dish(508,534,1);dish(238,552,-1);
  // The aurora arches over the eastern branch.
  function mast(x,y,a){
   box(x-15,y-9,31,10,tin);box(x-10,y-a,21,a-9,iron);box(x-6,y-a-5,13,a-13,teal,ice);
   r(x-3,y-a,7,a-23,ice);r(x-1,y-a,3,a-23,pale);
   for(let j=0;j<4;j++){
    const v=y-17-6*j;
    oval(x,v,12,5,dark);oval(x,v-1,11,4,brass);oval(x,v-2,10,3,copper);r(x-7,v-2,5,2,gold)
   }
   for(let j=0;j<3;j++){
    const v=y-a+5+j*6;
    oval(x,v,13,4,dark);oval(x,v-2,12,3,tin);r(x-9,v-1,19,2,ice)
   }
   oval(x,y-a-3,11,11,dark);oval(x,y-a-3,9,9,teal);
   oval(x,y-a-4,8,7,ice);oval(x-2,y-a-6,5,4,pale);
   lights.push([x,y-a-3,52,'#149fffc4']);jets.push([x,y-a-3]);lamp(x,y-5)
  }
  for(let i=0;i<=118;i++){
   const x=676+i,y=286-round(25*sin(i*PI/118));
   const v=round(8+18*sin(i*.15)**2+13*sin(i*.84)**2);
   r(x,y-v,1,v,'#59e5fc66');r(x,y-9,1,11,'#51bdfa88');r(x,y,1,3,'#387bf6');r(x,y,1,1,pale);
   if(i%8===0)glints.push([x,y,n(30)])
  }
  mast(676,353,64);mast(794,353,64);mast(406,170,79);
  mast(511,365,76);mast(308,544,64);mast(717,572,120);
  // The hanging bronze bell above the southern platform.
  function bell(x,y){
   for(let i=0;i<2;i++){
    const a=x+(i?29:-29);
    box(a-5,y-81,11,82,iron);box(a-8,y-13,17,13,tin);lamp(a,y-7)
   }
   box(x-38,y-83,77,11,brass,gold);box(x-32,y-77,65,12,tin);
   box(x-4,y-65,9,14,brass,gold);oval(x,y-17,6,6,dark);oval(x,y-18,4,4,copper);
   for(let j=0;j<37;j++){
    const a=round(5+10*sqrt(min(1,j/12))+8*(j/36)**5);
    r(x-a-2,y-56+j,2*a+5,1,dark);r(x-a,y-56+j,2*a+1,1,brass);
    r(x-a+1,y-56+j,a+4,1,copper);r(x-a+4,y-56+j,4,1,gold)
   }
   for(const [a,v] of [[16,-47],[19,-29],[24,-22]])box(x-a,y+v,2*a+1,6,copper,gold);
   r(x-2,y-41,5,10,brass);r(x-5,y-38,11,4,brass);r(x-1,y-39,3,6,white);
   lights.push([x,y-31,39,'#ff9a5c80'])
  }
  bell(445,556)
 }
 function works(){
  // Recessed masonry and runways in the machine pit.
  const bay=tileCanvas(116,96),p=pencil(bay.getContext('2d'));
  p(0,0,116,96,voidInk);
  for(let i=0;i<3;i++){
   for(let u=0;u<2;u++){
    const x=10+u*50,y=4+i*32;
    p(x,y,48,29,coal);p(x+1,y+1,46,1,iron);p(x+4,y+3,40,22,dark);
    for(let j=0;j<5;j++)p(x+7,y+5+j*4,34,1,coal)
   }
   p(1,i*32,14,32,coal);p(2,i*32,11,31,iron);p(4,i*32,6,32,coal);
   p(0,2+i*32,16,7,voidInk);p(1,3+i*32,14,5,iron);p(1,3+i*32,14,1,tin);
   p(3,5+i*32,2,2,rim);p(11,5+i*32,2,2,rim)
  }
  line(13,3,65,88,5,coal,p);line(14,3,66,88,1,iron,p);
  line(63,88,111,3,5,coal,p);line(65,88,113,3,1,iron,p);
  for(let y=0;y<h;y+=96)for(let x=0;x<w;x+=116)if(x+116>592||y+96>512)c.drawImage(bay,x,y);
  for(const y of [17,25,115,166,181,372,430,474,491,591,629,744,807,829])pipe(y<512?592:0,y,y<512?w-592:w,false,[115,181,491,591,829].includes(y));
  for(const x of [20,41,216,361,387,501,632,741,757,950,979,1068,1088,1106])pipe(x,x<592?512:0,x<592?h-512:h,true,x%2!==0);
  for(let u=0;u<2;u++){
   for(let i=0;i<4;i++)cable(596,39+i*3,1092-u*217,21+n(61),42+n(72),i===0?brass:dark,i%2+2);
   for(let i=0;i<5;i++)cable(210+u*475,563+i*3,523+u*513,526+n(78),85+n(87),i===0?brass:dark,i%2+2)
  }
  for(let i=0;i<13;i++){
   const x=606+n(489),v=8+n(85);
   for(let j=0;j<v;j+=6){r(x,j,3,5,dark);r(x+1,j+1,1,3,iron);r(x+1,j+5,1,2,coal)}
  }
  // Cooled metal crust surrounds the moving copper. The pond shares
  // the same trough construction, with a slatted overflow at its rim.
  function bath(x,y,a,b,cold=false){
   box(x-9,y-10,a+18,b+19,tin);box(x-6,y-7,a+12,b+12,iron);box(x-2,y-2,a+4,b+4,dark);
   const palette=cold?['#102845','#123653','#134665','#19648b','#2184a2','#82e3e3']:
    ['#50273a','#8a2e3b','#b13c39','#d45137','#ee7b3e','#ffd671'];
   r(x,y,a,b,palette[0]);
   for(let j=0;j<b;j+=2){
    const u=x+3+n(6)+round(4*sin(j/8)),e=x+a-10+n(6);
    for(let k=1;k<4;k++){
     const m=k*3+n(4)+round(3*sin(j/9+k));
     r(u+m,y+j,max(1,e-u-2*m),2,palette[k])
    }
    const v=x+16+n(a-51);
    r(v,y+j,9+n(14),1+n(2),palette[n(4)?4:5]);
    if(j%18===0)sparks.push([v+3,y+j,n(960),cold])
   }
   for(let i=x-5;i<x+a+5;i+=22){stud(i,y-6);stud(i,y+b+4)}
   for(let j=y;j<y+b;j+=22){stud(x-6,j);stud(x+a+5,j)}
   for(let j=y+14;j<y+b;j+=57)lights.push([x+a/2,j,cold?100:69,cold?'#1c9cff54':'#ff551a60'])
  }
  bath(60,547,137,260,true);bath(257,554,71,284);bath(740,300,81,500);bath(1018,206,71,278);
  // Reusable rotor frames keep the live pass to a single sprite per turbine.
  const frames=[];
  for(let j=0;j<(power?12:1);j++){
   const frame=tileCanvas(81,81),d=pencil(frame.getContext('2d'));
   oval(40,40,38,38,voidInk,d);
   for(let i=0;i<10;i++)for(let q=9;q<35;q++){
    const a=(i+j/12)*PI/5+.021*q;
    const x=40+sin(a)*q,y=40+cos(a)*q;
    d(x-3,y-3,7,7,power?teal:iron);
    d(x-3*cos(a)-2,y+3*sin(a)-2,4,4,power?blue:tin);
    d(x-4*cos(a)-1,y+4*sin(a)-1,2,2,power?ice:rim)
   }
   for(const [a,k] of [[16,dark],[14,brass],[13,gold],[12,coal],[10,power?teal:rust]])oval(40,40,a,a,k,d);
   line(41,32,35,40,3,light,d);d(36,39,9,3,light);line(43,40,36,47,3,light,d);
   frames.push(frame)
  }
  function turbine(x,y){
   box(x-66,y-51,133,109,iron);box(x-60,y-47,121,100,coal);
   for(const s of [-1,1]){
    const a=x+s*57;
    box(a-8,y-57,17,114,tin);box(a-5,y-45,11,89,voidInk);
    for(let j=0;j<12;j++)r(a-3,y-42+7*j,7,4,power||j>9?light:rust);
    for(const j of [-56,44]){
     box(a-9,y+j,19,13,brass,gold);stud(a-5,y+j+5);stud(a+4,y+j+5)
    }
   }
   for(let j=-56;j<=54;j+=9){
    oval(x,y+j,42,7,dark);oval(x,y+j-2,41,6,rust);oval(x,y+j-4,40,5,copper);oval(x,y+j-6,37,4,brass);
    r(x-32,y+j-2,11,2,gold);r(x-13,y+j-1,5,2,gold);r(x+24,y+j-3,6,2,white)
   }
   for(const [a,k] of [[52,dark],[50,tin],[48,rim],[47,iron],[45,brass],[44,gold],[42,copper],[40,brass],[39,coal],[38,voidInk]])oval(x,y,a,a,k);
   for(let i=0;i<16;i++)stud(x+cos(i*PI/8)*46,y+sin(i*PI/8)*46);
   c.drawImage(frames[0],x-40,y-40);
   if(power)rotors.push([x,y,frames]);
   lights.push([x,y,76,power?'#1aacff91':'#ff7b2044']);
   lamp(x,y+52)
  }
  turbine(953,94);turbine(869,338);turbine(896,630);
  // Glass fuse banks, old pressure dials and a coal cage on a chain drive.
  function fuses(x,y,count){
   box(x,y,count*24+8,68,tin);box(x+2,y+2,count*24+4,64,coal);
   for(let i=0;i<count;i++){
    const u=x+6+i*24;
    box(u,y+7,20,55,voidInk);box(u+2,y+13,16,35,rail);
    for(let j=0;j<5;j++)r(u+4,y+17+6*j,12,3,power||j===4?light:rust);
    r(u+5,y+15,2,31,power?shine:copper);
    box(u+1,y+6,18,9,brass,gold);box(u+1,y+47,18,9,brass,gold);
    stud(u+9,y+9);stud(u+9,y+50)
   }
   lamp(x+4+count*12,y+63)
  }
  fuses(615,43,3);fuses(715,147,3);fuses(572,444,3);fuses(901,458,2);
  for(let i=0;i<3;i++){
   const x=516+53*i,y=635+i%2*33;
   pipe(x,y,101-i%2*33,true,true);box(x-26,y-13,53,52,iron);box(x-22,y-10,45,46,coal);
   for(const [a,k] of [[23,voidInk],[22,brass],[20,copper],[18,iron],[16,silver]])oval(x,y,a,a,k);
   for(let j=0;j<13;j++){
    const a=PI*(1+j/12);r(x-1+cos(a)*13,y-1+sin(a)*13,2,3,j>9?rust:coal)
   }
   line(x-1,y-1,x+6*i-6,y-12,2,'#b13839');oval(x,y,3,3,iron);
   lamp(x,y+31)
  }
  for(const x of [1007,1070]){
   for(let y=461;y<637;y+=8){box(x-2,y,6,9,coal,tin);r(x,y+5,2,6,rim)}
   oval(x,507,16,16,dark);oval(x,507,13,13,copper);oval(x,507,10,10,iron);stud(x,507)
  }
  box(993,560,93,111,coal);box(998,566,83,98,dark);
  for(let j=0;j<74;j++){
   const x=1004+n(69),y=645-n(33)-round(21*sin((x-1004)*.046));
   oval(x,y,6,5,voidInk);r(x-3,y-4,6,2,iron);r(x-4,y-2,3,2,tin)
  }
  for(let j=0;j<5;j++)box(998+19*j,564,6,95,iron);
  box(993,642,93,23,rust,copper);
  for(let j=0;j<7;j++)line(996+12*j,656,1004+12*j,646,4,gold);
  lamp(1039,667);
  for(const x of [91,181])for(let i=0;i<5;i++){
   const y=580+i*5;
   oval(x,y,13,4,coal);oval(x,y-2,12,3,tin);r(x-8,y-1,16,2,ice)
  }
 }
}
function drawArrayLand(c,t){
 const data=world.arrayLand;
 if(!data)return;
 const {power,pulses,rotors,sparks,glints,jets}=data,r=pencil(c);
 const right=cameraX+surface.width,bottom=cameraY+surface.height;
 const inView=(x,y,a)=>x>=cameraX-a&&y>=cameraY-a&&x<right+a&&y<bottom+a;
 for(const [x,y,frames] of rotors)if(inView(x,y,41))c.drawImage(frames[Math.floor(t/45)%frames.length],x-40,y-40);
 for(const [x,y,p] of pulses)if(inView(x,y,8)&&Math.sin(p+t/538)>.4)r(x-3,y-1,7,1,power?'#d2ffff':'#fff7d3');
 for(const [x,y,p,cold] of sparks)if(inView(x,y,29)){
  const v=(t+p)%960/960,u=x+4*Math.sin(v*6+p),a=y-v*(cold?9:25);
  if(world.blocked.has((u>>4)+','+(a>>4)))r(u,a,v>.6?1:2,2,cold?'#bbffff':'#ffd765')
 }
 for(const [x,y,p] of glints)if(inView(x,y,6)&&Math.sin(t/448+p)>.66){
  r(x-3,y,7,1,'#d2ffff');r(x,y-4,1,9,'#fff7d3')
 }
 for(const [x,y] of jets)if(inView(x,y,52))for(let j=0;j<5;j++){
  const u=x+9*Math.cos(t/715+j*3),v=y-(t/51+j*9)%45;
  r(u-1,v,3,4,'#1fbfff91');r(u,v,1,3,'#d2ffff')
 }
}
