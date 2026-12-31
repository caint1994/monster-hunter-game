'use strict';
// Keep the old landing, lookout and guardian ring intact. The new decks
// share a tiled pass mask with their bridges, including the two old rails.
function expandBough(base,deep){
 const W=deep?47:66,H=deep?39:51,w=W*16,h=H*16;
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const random=prng(deep?884122:41831),pick=n=>Math.floor(random()*n);
 const {round,sin,cos,sqrt,PI}=Math;
 const ink='#172138',pine='#135049',mint='#89ffcb',white='#fffbd6',lemon='#fff4a0',
  dark='#38253b',bark='#65364b',copper='#ba6547',orange='#e88f52',gold='#ffcd69',blue='#2cc4c0';
 const surf=base.surf.slice(),falls=[],glints=[],chimes=[],flags=[];
 const blocked=new Set(),walk=Array.from({length:H},()=>new Uint8Array(W));
 const decks=deep?
  [[26,12,32,16],[37,14,43,19],[37,8,43,11],[26,22,31,24],[27,29,35,32],[38,28,42,33],
   [19,22,22,26],[17,30,22,33],[8,30,15,33]]:
  [[38,9,45,13],[37,18,45,22],[55,18,61,23],[50,32,61,37],[52,41,56,44],
   [37,31,43,35],[36,40,42,44],[21,37,29,41],[24,23,29,27],[5,30,11,32],[5,39,13,44]];
 const bridges=deep?
  [[18,13,25,14],[33,14,36,15],[39,12,40,13],[28,17,29,21],[28,25,29,28],[36,30,37,31],
   [39,20,40,27],[23,22,25,23],[20,27,21,29],[16,31,16,32]]:
  [[31,12,37,13],[38,14,39,17],[46,19,54,20],[60,24,61,31],[53,38,54,40],
   [39,23,40,30],[44,34,49,35],[38,36,39,39],[30,40,35,41],[27,28,28,36],[22,24,23,25],
   [7,22,8,29],[5,33,6,38],[14,39,20,40],[43,42,51,43]];
 for(let y=0;y<base.H;y++)for(let x=0;x<base.W;x++)if(!base.blocked.has(x+','+y))walk[y][x]=1;
 for(const [x,y,u,v] of [...decks,...bridges])for(let j=y;j<=v;j++)walk[j].fill(1,x,u+1);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!walk[y][x])blocked.add(x+','+y);
 c.imageSmoothingEnabled=false;
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const u=round(a*sqrt(1-(j/(b+.4))**2));
   r(x-u,y+j,u*2+1,1,k)
  }
 }
 function box(x,y,a,b,k,hi,edge=ink){
  r(x,y,a,b,edge);r(x+1,y+1,a-2,b-2,k);r(x+1,y+1,a-2,1,hi)
 }
 function glow(x,y,a,k){
  const v=c.createRadialGradient(x,y,0,x,y,a);
  v.addColorStop(0,k);v.addColorStop(1,'#11324500');c.fillStyle=v;c.fillRect(x-a,y-a,a*2,a*2)
 }
 function stone(x,y,a,b,k,hi){
  for(let j=-b;j<=b;j++){
   const m=round(a*(1-Math.abs(j)/b));
   r(x-m-1,y+j,2*m+3,1,ink);r(x-m,y+j,2*m+1,1,k);r(x-m,y+j,m,1,hi)
  }
  r(x-1,y-b+1,2,b,white)
 }
 // A few reusable stamps for the distant forest and nearer branches.
 const canopy=[];
 function crown(x,y,size,tint){
  if(!canopy[tint]){
   const palette=[
    ['#10233d','#103b4b','#145455','#187061','#27835f','#60ba68','#97db75'],
    ['#122c42','#165252','#1a7360','#228a5b','#43af5c','#8acb4c','#dafb86'],
    ['#111e38','#142a42','#193c4e','#145356','#156b63','#248478','#57baa0'],
    ['#292d4c','#393b64','#59578d','#8768b5','#bd76be','#fcaabc','#fff8cf']
   ][tint];
   const b=canopy[tint]=tileCanvas(96,68),d=pencil(b.getContext('2d'));
   function spray(x,y,a,k){
    for(let j=-a;j<=a;j+=2){
     const q=round(1.22*sqrt(a*a-j*j))+pick(4);
     const l=k+(j<-.6*a?3:j<-.2*a?2:j<.48*a?1:0);
     d(x-q,y+j,q*2+3,2,palette[l]);if(j<=0)d(x-q,y+j,pick(q+1),2,palette[l+1])
    }
    for(let u=0;u<a*2;u++){
     const i=x+pick(2*a)-a,j=y-pick(a),l=Math.min(6,k+2+pick(3));
     d(i-1,j,5,3,palette[l-2]);d(i,j,4,2,palette[l-1]);d(i,j-1,2,2,palette[l])
    }
   }
   spray(48,39,22,0);
   for(let i=0;i<12;i++){
    const a=i*PI/6;
    spray(48+cos(a)*25,34+sin(a)*15,11+pick(4),sin(a)<0?1:0)
   }
   for(let i=0;i<5;i++)spray(28+i*10,23+pick(15),10+pick(4),2)
  }
  c.drawImage(canopy[tint],round(x-48*size),round(y-34*size),round(96*size),round(68*size))
 }
 function trunk(x,y,to,a){
  const p=deep?['#101d35','#1e263f','#292940','#443651','#594056','#725063']:[ink,'#33273f','#4b3044','#70414c','#92514d','#bd7052'];
  for(let j=y;j<to;j+=2){
   const b=a+round(sin(j/13)*3),k=x+round(6*sin(j*.032));
   r(k-b-2,j,2*b+4,2,p[0]);
   for(let i=0;i<9;i++){
    const v=round((i/4.5-1)*b),m=round(((i+1)/4.5-1)*b)-v,z=4-Math.floor(i/3);
    r(k+v,j,m,2,p[z]);r(k+v,j,2,2,p[z+1]);r(k+v+m-1,j,1,2,p[z-1]);
    if(!pick(6))r(k+v+2,j,2,2,p[z-1])
   }
  }
 }
 function vine(x,y,n){
  for(let j=0;j<n;j++){
   const u=x+round(2*sin(j/6)),s=j%2?1:-1;
   r(u,y+j,2,1,pine);
   if(j%9===1){r(u+s*2-1,y+j-1,4,3,'#26865c');r(u+s*3-1,y+j-2,3,2,deep?'#81c7a0':'#a6d859')}
  }
 }
 function roots(x,y,m,n,u,v,a){
  const length=round((Math.abs(x-m)+Math.abs(y-n)+Math.abs(u-m)+Math.abs(v-n))*.45);
  for(let k=0;k<4;k++)for(let i=0;i<=length;i++){
   const q=i/length,f=1-q,z=Math.max(2,round(a*(1-q*.88)));
   const l=x*f*f+2*q*f*m+q*q*u,b=y*f*f+2*q*f*n+q*q*v;
   if(k===3){r(l,b-z*.37,3,2,i%7?deep?'#15afa2':orange:mint);continue}
   const p=deep?[ink,'#393648','#6a5752']:[ink,bark,'#a45748'];
   oval(l,b-k*z*.13,Math.max(1,z-k),Math.max(1,round(z*(.76-k*.22))),p[k])
  }
 }
 function highSky(){
  // Continue the original dawn sky over the eastern treeline.
  for(let j=0;j<7;j++)r(576,j*16,w-576,16,['#53b3c6','#67cad1','#94dfd8','#b8ebd4','#dbf4c5','#fff3b7','#ffdf9c'][j]);
  for(let i=0;i<26;i++){
   const u=563+pick(w-548),v=12+pick(74),a=23+pick(62);
   r(u,v,a,2,'#ffffcead');r(u+7,v-3,a>>1,3,'#fffee0b3');r(u+18,v-5,a>>2,2,'#ffffebb3')
  }
  for(let j=0;j<4;j++)for(let x=576;x<w;x+=2){
   const y=96+32*j+13*sin(x*.047+j)-44*Math.abs(sin(x*.015+j))**3+pick(4);
   r(x,y,2,h-y,['#80c1b8','#5baba6','#3e8e90','#347880'][j]);r(x,y,2,4+pick(5),['#a2d6be','#79c2ad','#5da999','#45958b'][j])
  }
  r(0,476,576,h-476,'#307780');
  for(let j=166;j<h+38;j+=19)for(let i=-15;i<w+40;i+=33){
   if(j<440&&i<545)continue;
   crown(i+pick(14),j+pick(13),.48+pick(13)*.01,2)
  }
  for(let i=140;i<h;i+=20)r(0,i,w,20,'rgba(95,196,195,'+Math.max(.08,.45-(i-140)/830)+')');
  for(let i=0;i<180;i++)r(pick(w)-21,163+pick(h-160),16+pick(80),2,'#a8efe725');
  for(const [x,y,a] of [[671,124,37],[910,144,24],[823,365,24],[661,397,27],[438,437,31],[291,471,32],[122,460,36],[899,528,30],[623,644,38],[130,605,32]]){
   trunk(x,y,h,a);
   for(const s of [-1,1]){
    roots(x,y+92,x+s*13,y+44,x+s*81,y+36,17);
    for(let j=0;j<4;j++)crown(x+s*(19*j+pick(19)),y+pick(81),.82+pick(50)/100,pick(2))
   }
  }
  for(const x of [0,w-5]){
   trunk(x,99,h,30);
   for(let y=76;y<h+24;y+=48)crown(x+pick(48)-24,y,1.35,pick(2))
  }
  for(let i=0;i<10;i++){
   const x=740+pick(220),y=22+pick(54);
   r(x,y,4,1,'#477383');r(x+5,y,4,1,'#477383');r(x+3,y+1,3,1,'#477383')
  }
  c.drawImage(base.cv,0,0);
  trunk(569,75,344,19);
  for(let i=557;i<=574;i+=12)for(let j=79;j<452;j+=71)crown(i,j+pick(21),.98,pick(2));
  for(let i=-6;i<=590;i+=54)crown(i,480+pick(15),1.1,pick(2));
  for(let j=109;j<h;j+=61)for(const x of [49,w-49,557])vine(x+pick(21),j,52+pick(52));
  for(let i=-5;i<w+46;i+=48)crown(i,h-23+pick(29),1.3,pick(2));
  for(const [x,y] of [[479,563],[988,593],[559,752],[224,519],[61,680],[758,111],[729,402],[948,717],[826,463]]){
   for(let i=0;i<5;i++)crown(x+pick(73)-36,y+pick(34)-17,.61+pick(40)/100,i===4?1:3)
  }
 }
 function garden(x,y,a){
  box(x,y-7,a,10,copper,orange);box(x-1,y-9,a+2,6,bark,gold);
  for(let i=3;i<a-1;i+=4){
   const l=y-12-pick(4);
   r(x+i-2,l,5,y-7-l,pine);r(x+i-1,l-2,3,4,'#87bc46');r(x+i,l-2,2,2,'#d9ec74');
   if(pick(4))flower(c,x+i,l-pick(6),pick(3))
  }
 }
 function lamp(x,y){
  box(x-2,y-31,5,33,bark,orange);box(x-5,y-33,11,5,copper,lemon);
  box(x-5,y-27,11,15,'#cb4145',orange);r(x-3,y-25,7,10,gold);r(x-1,y-25,3,10,white);
  r(x-3,y-10,7,2,orange);glow(x,y-21,18,'#ffca567f')
 }
 function post(x,y){
  box(x-3,y-11,7,15,bark,orange);box(x-4,y-14,9,5,orange,lemon);
  r(x-1,y-8,2,8,copper);r(x-3,y-3,7,2,gold)
 }
 function timber(){
  for(const [a,b,l,m] of decks){
   const x=a*16,y=b*16,u=(l+1)*16,v=(m+1)*16;
   box(x,v-5,u-x,18,bark,orange);
   for(let i=x+6;i<=u-5;i+=16){
    box(i,v,7,17,copper,gold);
    if(!walk[m+1][i>>4])vine(i+3,v+10,9+pick(35))
   }
   box(x+1,v+2,u-x-2,6,bark,orange);
   r(x,y,u-x,v-y,bark);
   for(let j=y;j<v;j+=8)for(let i=x;i<u;i+=16){
    r(i,j,16,7,['#b57056','#c17c54','#b8714f','#cc8259'][pick(4)]);r(i+1,j,15,1,'#e99f64');
    r(i+1+pick(8),j+3,2+pick(6),1,'#985454');if(!pick(3))r(i,j,1,7,bark)
   }
   for(let i=a;i<=l;i++){
    if(!walk[b-1][i])box(i*16,y-4,17,6,bark,gold);
    if(!walk[m+1][i])box(i*16,v-4,17,6,bark,gold)
   }
   for(let j=b;j<=m;j++){
    if(!walk[j][a-1])box(x-2,j*16,5,17,bark,gold);
    if(!walk[j][l+1])box(u-3,j*16,5,17,bark,gold)
   }
   for(const i of [x,u])for(const j of [y,v])post(i,j);
   lamp(x+8,v-5);lamp(u-8,v-5);
   for(let i=0;i<7;i++)surf.push([x+pick(u-x),y+pick(v-y),random()*6.28])
  }
  for(const [a,b,l,m] of bridges){
   const horizontal=l-a>m-b,x=a*16,y=b*16,u=(l+1)*16,v=(m+1)*16;
   const length=horizontal?u-x:v-y;
   function mark(i,j,p,q,k){if(horizontal)r(x+i,y+j,p,q,k);else r(x+j,y+i,q,p,k)}
   const dip=i=>round(5*sin(PI*i/length));
   for(let i=-4;i<length+4;i+=8){
    const f=horizontal?dip(i+4)-2:0;
    mark(i,f,8,32,ink);mark(i+1,f,7,30,copper);mark(i+1,f,2,29,gold);mark(i+1,f+26,7,4,bark);
    for(const j of [4,22])mark(i+3,f+j,2,2,bark)
   }
   for(const side of [0,32])for(let i=0;i<=length;i+=2){
    const p=horizontal?side-12+dip(i):side-2;
    if(horizontal&&i%10===0)mark(i,p,2,13,bark);
    mark(i,p,2,4,ink);mark(i,p+1,2,1,gold);
    if(!horizontal&&i%16===0)mark(i,p-2,3,7,orange);
    if(horizontal&&side===32&&i%22===6)mark(i,side+4,2,4,pine)
   }
   for(const i of [x,u])for(const j of [y,v])post(i,j)
  }
 }
 function house(x,y,p,dome=false){
  // Stave walls, warm glass, a carved door, layered glazed roof.
  box(x-40,y-48,81,48,bark,orange);
  for(let i=0;i<6;i++)box(x-38,y-46+i*7,77,8,i%2?copper:'#9d5247',orange,bark);
  for(const s of [-1,1]){
   const u=x+s*35;
   box(u-4,y-44,8,44,bark,copper);r(u-3,y-41,2,40,orange);
   const k=x+s*22;
   oval(k,y-26,9,10,ink);oval(k,y-26,7,8,orange);
   box(k-9,y-26,19,18,dark,gold);r(k-6,y-29,13,17,gold);
   r(k-5,y-30,11,7,lemon);r(k-6,y-25,13,2,bark);r(k-1,y-32,2,21,bark);
   garden(k-11,y-2,22)
  }
  oval(x,y-23,12,12,ink);oval(x,y-23,10,10,gold);box(x-12,y-23,25,24,bark,gold);
  oval(x,y-22,8,8,dark);r(x-8,y-23,17,23,dark);
  for(let i=-7;i<8;i+=4)r(x+i,y-22,3,21,p[1]);
  stone(x,y-23,4,6,p[3],mint);r(x+4,y-10,2,2,gold);
  box(x-49,y-47,99,8,bark,gold);box(x-43,y-51,87,7,copper,lemon);
  if(dome){
   // Brass observatory with a segmented verdigris dome.
   for(let j=0;j<=34;j++){
    const a=round(38*sqrt(1-(1-j/34)**2)),b=y+j-86;
    r(x-a-2,b,2*a+5,2,ink);r(x-a,b,2*a+1,1,p[1]);r(x-a,b,a,1,p[2]);
    r(x-a*.87,b,round(a*.24),1,p[3]);
    for(let i=-2;i<=2;i++){
     const t=x+i*a*.46;
     r(t-2,b,4,1,bark);r(t-1,b,2,1,gold)
    }
    if(j%9===8)r(x-a,b,2*a+1,1,ink)
   }
   box(x-40,y-58,81,7,orange,lemon);
   for(let i=0;i<61;i++){
    const a=i<14?6:i<26?8:i<38?10:i<54?12:14;
    const b=y-63-(i>>1);
    r(x+i,b-a,1,2*a,ink);r(x+i,b-a+1,1,2*a-3,i%12===1?bark:orange);
    r(x+i,b-a+3,1,3,i%12===1?copper:lemon);r(x+i,b+1,1,a-3,copper)
   }
   oval(x+61,y-93,7,14,ink);oval(x+61,y-93,6,12,gold);
   oval(x+62,y-93,5,10,p[0]);oval(x+63,y-94,4,9,blue);oval(x+64,y-98,2,5,white);
   return
  }
  for(let j=0;j<=34;j++){
   const a=6+round(45*(j/34)**1.25),b=y-86+j;
   r(x-a-2,b,2*a+5,2,ink);r(x-a,b,2*a+1,1,p[1]);r(x-a,b,a+1,1,p[2]);
   if(j%6===0)r(x-a,b,2*a+1,1,p[3]);
   if(j%6===5)r(x-a,b,2*a+1,1,p[0]);
   if(j%6===2)for(let i=-a+3;i<a-2;i+=7)r(x+i,b,1,3,p[0]);
   for(const s of [-1,1])r(x+s*a-1,b,2,1,gold)
  }
  stone(x,y-89,4,6,p[3],gold);
  for(const [a,k] of [[12,ink],[10,gold],[8,dark],[6,lemon]])oval(x,y-56,a,a,k);
  r(x-1,y-63,2,14,bark);r(x-7,y-57,14,2,bark)
 }
 function highHouses(){
  const lagoon=['#183343','#126378','#20968d','#86db91'];
  house(px(41),144,lagoon,true);
  house(px(10),624,['#402453','#7b3447','#d44d52','#ff994d']);
  house(px(23),592,['#352748','#584e85','#9475b2','#f7cbe1']);
  // A low herb stall below the observatory leaves the ladder in sight.
  for(const x of [657,727])box(x-3,249,7,41,bark,gold);
  box(654,267,76,21,bark,orange);
  for(let i=0;i<7;i++){
   box(657+i*10,269,10,18,copper,lemon);
   for(let j=0;j<6;j++)flower(c,658+i*10+pick(8),258+pick(8),i%3)
  }
  box(648,242,87,7,bark,gold);box(658,231,68,7,bark,orange);
  for(let i=0;i<9;i++){
   const u=651+i*9;
   box(u,234,10,19,i%2?'#087b87':'#78c956',mint);oval(u+5,251,5,4,ink);
   oval(u+5,250,4,4,i%2?blue:'#ace85f')
  }
  // Bird nursery tucked under the eaves.
  const x=135,y=605;
  oval(x,y,16,6,dark);oval(x,y-3,15,7,copper);oval(x,y-4,11,4,bark);
  for(let i=0;i<3;i++){
   oval(x-7+i*7,y-8,4,7,ink);oval(x-7+i*7,y-8,3,6,i%2?white:mint)
  }
  for(let i=0;i<18;i++)r(x-13+pick(21),y-4+pick(7),7,2,i%2?gold:orange);
  // Wind chime garden. Two cedar frames carry brass and glass chimes.
  for(const s of [-1,1]){
   const a=px(54)+s*58;
   for(const d of [-1,1]){
    box(a+d*21-4,455,9,58,bark,orange);box(a+d*21-5,499,11,13,copper,gold)
   }
   box(a-32,445,65,9,dark,gold);box(a-28,452,57,8,copper,lemon);
   for(let i=-2;i<=2;i++)chimes.push([a+8*i,460,11+(i+2)*4,Math.abs(i+s)%3]);
   garden(a-23,515,46);
   stone(a,442,5,8,blue,mint)
  }
  for(const [x,y,a] of [[674,222,34],[595,363,22],[674,364,30],
   [886,607,34],[927,607,30],[650,572,27],
   [608,719,45],[119,527,43],[391,444,32],[399,669,30],[139,715,37]])garden(x,y,a);
  // The mooring mast and bright, fork-tailed kites above the eastern docks.
  for(const [x,y,len] of [[897,291,78],[979,291,95],[667,640,65],[175,480,41]]){
   box(x-3,y-len,7,len,bark,orange);r(x-1,y-len,2,len,gold);
   box(x-8,y-6,17,7,bark,gold);stone(x,y-len-4,4,7,orange,lemon);flags.push([x+3,y-len+4,len%3])
  }
  for(let i=0;i<68;i++)r(898+i,215+round(17*sin(i*PI/68))-round(i*.25),2,2,bark);
  for(let i=0;i<6;i++){
   const a=901+i*11,b=round(215+17*sin((a-898)*PI/68)-(a-898)*.25);
   for(let j=0;j<=8;j++)r(a+(j>>1),b+j,9-(j>>1)*2,1,[gold,'#fb6651',mint][i%3])
  }
  for(let i=0;i<41;i++){
   const a=934+round(5*sin(i*.21));
   r(a,210-i,2,1,ink);if(i%8===0)r(a-4,208-i,10,4,i%16?gold:'#ff6b58')
  }
  stone(938,150,20,26,'#dd424d','#ffac43');stone(938,150,12,16,'#167997',mint);
  r(937,125,2,51,lemon);r(920,149,37,2,lemon)
 }

 // The guardian pool feeds two lower chambers. Their broken stairways
 // sit above a submerged ridge, crossed by pale roots and aqueducts.
 function basin(){
  r(0,0,w,h,'#101731');
  for(let x=0;x<w;x+=8){
   const y=106+pick(48);
   r(x,0,8,y,'#163648');r(x,0,2,132,'#235351');
   for(let j=0;j<4;j++)r(x+pick(8),pick(129),2,2,'#72ada9')
  }
  for(let j=119;j<h;j+=2){
   const a=round(542+35*sin(j/42)),b=round(j<332?70:105);
   r(0,j,w,2,['#102e49','#163c4b','#15374d','#16304b'][pick(4)]);
   r(a-b,j,2*b,2,['#134763','#155369','#144664','#13436d'][pick(4)]);
   r(a-b/2,j,b,2,['#105989','#155575','#165e82'][pick(3)]);
   for(let i=0;i<12;i++){
    const u=pick(w),n=5+pick(25);
    r(u,j,n,1,['#155071','#176082','#2396a1','#19626e'][pick(4)]);
    if(pick(4)===1)r(u,j,n>>1,1,'#40a8af')
   }
   if(!pick(3))r(a+pick(b)-b/2,j,4+pick(24),1,'#6ce4e3')
  }
  for(const [x,y] of [[327,1],[431,42],[687,34],[737,197],[288,347],[38,312],[708,379],[105,539]]){
   trunk(x,y-115,y+136,28+pick(11));
   for(const s of [-1,1]){
    roots(x,y-8,x+s*42,y+63,x+s*114,y+82,24);
    roots(x,y+53,x+s*93,y+99,x+s*49,y+144,18);
    for(let i=0;i<3;i++)crown(x+s*pick(43),y+133+pick(28),.7+pick(35)*.01,2)
   }
  }
  // Folded limestone around the glimmering stream.
  for(let i=0;i<540;i++){
   const x=pick(w),y=119+pick(h-100);
   if(y>328&&y<465&&x>80&&x<290||Math.abs(x-(542+35*sin(y/42)))<84||walk[y>>4]?.[x>>4])continue;
   for(let j=0;j<3;j++){
    const u=x+pick(23)-11,v=y+pick(17)-8,a=6+pick(15),b=4+pick(8);
    oval(u,v+2,a+1,b,ink);
    oval(u,v,a,b,'#23344a');oval(u,v-b*.3,a-1,b-2,'#2b485b');
    r(u-a/2,v-b+2,a,2,'#487471')
   }
  }
  c.drawImage(base.cv,0,0);
  for(let x=0;x<=380;x+=41)crown(x,358+pick(9),.89,2);
  for(let x=359;x<w+54;x+=37)crown(x,pick(46),1.1,2);
  for(let i=0;i<5;i++)crown(358+pick(34),78+i*55,1.08,2);
  for(let i=0;i<27;i++)vine(361+pick(376),31+pick(22),10+pick(67));
  roots(355,21,451,73,511,14,23);roots(442,68,480,94,544,69,15);
  roots(144,351,106,391,51,316,17);roots(262,352,327,400,402,316,17);
  for(let i=0;i<100;i++){
   const x=7+pick(w-14),y=136+pick(h-151);
   if(x<359&&y<352||walk[y>>4][x>>4])continue;
   glints.push([x,y,random()*6.28])
  }
 }
 function waterfall(x,y,a,b){
  box(x-a-8,y-8,a*2+17,b+9,'#10354a','#82d5e2');
  for(let i=-a;i<=a;i+=3){
   const u=x+i;
   r(u,y,3,b,['#116c97','#2d9fba','#0886b5','#78ecf1'][pick(4)]);
   r(u,y,2,pick(b),pick(2)?'#96ffff':'#50d6de');
   r(u,y+b-12-pick(13),2,11,'#9cffff')
  }
  for(let j=0;j<9;j++)oval(x+pick(2*a)-a,y+b-pick(7),pick(5)+6,4,j%2?mint:white);
  oval(x,y+b+1,a+17,6,blue);oval(x,y+b+1,a+15,5,'#176f8a');
  glow(x,y+b,a+44,'#51f7fc82');falls.push([x,y,a,b]);
  for(let i=-a;i<=a;i+=7)r(x+i,y-1,7,3,pick(2)?mint:white)
 }
 function clusters(x,y,violet=false){
  glow(x,y-12,39,violet?'#b377ff7a':'#51f9f78e');
  for(let j=-1;j<=1;j++){
   const u=x+j*8,b=13+pick(11)+(j===0?11:0);
   for(let i=0;i<=b;i++){
    const k=u+j*i*.26,z=Math.min(5,b-i);
    r(k-z-1,y-i,z*2+3,1,ink);r(k-z,y-i,z*2+1,1,violet?'#6f50af':'#067b9c');
    r(k-z,y-i,z+1,1,violet?'#c081ff':'#3ddbdd');
    if(i>b*.17)r(k-z+1,y-i,1,1,mint);
    if(i>b*.86)r(k,y-i,2,1,white)
   }
  }
  for(let j=0;j<6;j++)oval(x+pick(27)-13,y+pick(5),5,3,'#195155');
  for(let j=0;j<7;j++)surf.push([x+pick(34)-17,y-pick(48),random()*6.28])
 }
 function heartwood(){
  const x=184,y=475;
  // A natural arch cradling the amber heart at the stream's source.
  for(const s of [-1,1]){
   roots(x+s*59,y,x+s*54,y-63,x,y-86,21);
   roots(x+s*44,y,x+s*9,y-39,x+s*34,y-71,15);
   roots(x+s*36,y,x+s*73,y-21,x+s*90,y-8,12);
   for(let i=0;i<4;i++)crown(x+s*(11+i*11),y-78+i*8,.55,i%2?1:0);
   for(let i=0;i<4;i++)vine(x+s*(8+i*11),y-76+pick(11),12+pick(26))
  }
  stone(x,y-34,15,26,'#d56439',gold);
  stone(x,y-34,8,15,'#ffb134',lemon);
  oval(x,y-6,21,6,dark);oval(x,y-8,21,5,'#527967');oval(x,y-8,17,3,'#d3dc7c');
  glow(x,y-34,61,'#ffbd46ad');
  for(let i=0;i<23;i++)surf.push([x+pick(51)-25,y-pick(63),random()*6.28])
 }
 function stones(){
  for(const [a,b,l,m] of decks){
   const x=a*16,y=b*16,u=(l+1)*16,v=(m+1)*16;
   // A bevel and a bright mossy fringe make the islands stand clear
   // of the submerged masonry, even at the smallest zoom level.
   for(let i=x;i<u;i+=16){
    const depth=12+pick(9);
    box(i,v-4,17,depth,ink,'#438b81');
    r(i+2,v+1,4,depth-6,'#334358');r(i+6,v+3,8,depth-9,'#24374c');
    if(!walk[m+1][i>>4])vine(i+6,v+2,11+pick(14))
   }
   box(x-2,y-2,u-x+4,v-y+4,'#2c504e','#85ce8b');
   for(let j=b;j<=m;j++)for(let i=a;i<=l;i++){
    const u=i*16,v=j*16;
    box(u,v,17,17,['#607b72','#637769','#79866e','#6c826e'][pick(4)],'#a4b489','#3b5658');
    r(u+1,v+13,14,3,'#51666a');r(u+3,v+4,2+pick(6),1,'#849878');
    r(u+8,v+10,2+pick(3),2,'#476b62');
    if(!pick(4)){r(u+1,v+1,6,3,'#569867');r(u+2,v,3,2,'#a5d279')}
   }
   for(let i=a;i<=l;i++)for(const j of [b,m]){
    if(walk[j===b?j-1:j+1][i])continue;
    const u=i*16,v=j===b?y:16*(m+1)-4;
    r(u,v,16,4,'#335054');r(u,v,16,1,'#b8c489');r(u+2,v+2,11,1,'#489781')
   }
   for(let j=b;j<=m;j++)for(const i of [a,l]){
    if(walk[j][i===a?i-1:i+1])continue;
    const u=i===a?x:x+(l-a+1)*16-4,v=j*16;
    r(u,v,4,16,'#335054');r(u,v,1,16,'#b8c489');r(u+2,v+2,1,11,'#489781')
   }
   for(const i of [x,u])for(const j of [y,v]){
    if(i===u&&walk[(j===y?b:m)][l+1]||i===x&&walk[(j===y?b:m)][a-1])continue;
    oval(i,j,6,4,ink);oval(i,j-3,5,3,'#667f74');stone(i,j-9,3,5,blue,mint)
   }
  }
  // Inlaid leaves trace the old watercourse underneath the islands.
  for(const [a,b,d] of [[29,14,22],[40,16,26],[40,30,19],[30,30,17],[12,31,16],[40,9,17]]){
   const x=px(a),y=py(b)-4;
   for(const [size,k] of [[d,ink],[d-1,'#cdc578'],[d-3,'#3d725f'],[d-5,'#365e60']])oval(x,y,size,round(size*.7),k);
   for(let i=0;i<8;i++)for(let j=2;j<=d-5;j+=2){
    const z=round(sin((j-2)/(d-7)*PI)*2)+1;
    oval(x+cos(i*PI/4)*j,y+sin(i*PI/4)*j*.68,z,z-1,i%2?'#7acb97':'#aed288')
   }
   stone(x,y,3,5,'#0fa29c',mint)
  }
  // Carved stone treads with phosphorescent strips at the waterline.
  for(const [a,b,l,m] of bridges){
   const horizontal=l-a>m-b||a===16,x=a*16,y=b*16,length=horizontal?(l-a+1)*16:(m-b+1)*16;
   function mark(i,j,p,q,k){if(horizontal)r(x+i,y+j,p,q,k);else r(x+j,y+i,q,p,k)}
   for(let i=-2;i<length;i+=8){
    mark(i,0,11,32,ink);mark(i+1,1,8,30,'#456267');mark(i+1,1,5,30,'#7e937d');
    mark(i+1,4,1,24,'#d0d98e');
    for(const j of [0,27]){mark(i,j,8,5,'#204657');mark(i+1,j+1,6,2,'#43c2bc')}
   }
  }
 }
 function chamber(){
  basin();
  waterfall(635,69,26,49);waterfall(560,324,15,73);waterfall(102,380,12,61);
  heartwood();
  for(const [x,y] of [[406,175],[439,147],[515,169],[563,139],[733,264],[577,303],[393,323],[717,395],
   [701,99],[367,474],[367,417],[275,455],[243,481],[89,526],[663,434],[489,449],[137,581],[461,576],
   [716,524],[571,521],[701,568],[571,246],[395,437],[578,429],[311,576]])clusters(x,y,!!pick(2));
  for(let i=0;i<w+42;i+=38)crown(i,h-17+pick(34),.93,pick(2)?2:1);
  for(const [x,y] of [[563,165],[566,271],[549,411],[519,432],[537,579],[391,276],[38,497],[47,541]]){
   for(let i=0;i<3;i++){
    const u=x+pick(28)-14,v=y+pick(14)-7;
    oval(u,v+1,9,4,ink);oval(u,v-1,9,4,'#368067');oval(u,v-2,6,3,'#6eaa71');
    if(i===2){
     for(let j=-1;j<=1;j++)oval(u+j*3,v-7+Math.abs(j)*3,2,4,'#ec90c7');
     oval(u,v-4,3,2,lemon);glow(u,v-5,15,'#ff9fcc68')
    }
   }
  }
  stones()
 }

 if(deep)chamber();
 else{highSky();timber();highHouses()}
 return {...base,W,H,cv,blocked,walk,bridges,decks,surf,falls,glints,chimes,flags}
}
function drawBoughLand(c,t){
 if(!world.chimes)return;
 const r=pencil(c),visible=(x,y)=>x+54>=cameraX&&x-54<=cameraX+surface.width&&y+60>=cameraY&&y-60<=cameraY+surface.height;
 for(const [x,y,len,k] of world.chimes){
  if(!visible(x,y))continue;
  const delta=Math.sin(x+t/500)*2+Math.sin(t/890)*2;
  for(let j=0;j<len;j++)r(x+delta*j/len,y+j,1,2,'#312638');
  r(x+delta-2,y+len,6,13,'#342448');r(x+delta-1,y+len+1,4,11,['#ff945f','#5ef7e0','#ffcb67'][k]);
  r(x+delta-1,y+len+2,1,8,'#fffdac');r(x+delta,y+len+14,2,3,'#fff1a0')
 }
 for(const [x,y,k] of world.flags){
  if(!visible(x,y))continue;
  for(let i=0;i<24;i++){
   const u=y+Math.sin(i/5-t/396)*2,left=Math.max(i-14,0);
   r(x+i,u,1,16,'#2a2237');r(x+i,u+1,1,14,['#e34353','#22a48a','#8f6ebb'][k]);
   r(x+i,u+2,1,2,'#ffe96b');
   if(i>7&&i<15)r(x+i,u+8-Math.min(i-8,14-i),1,2*Math.min(i-8,14-i)+1,'#fff699');
   if(left)r(x+i,u+8-Math.floor(left/2),1,left,'#2a2237')
  }
 }
 for(const [x,y,a,b] of world.falls){
  if(!visible(x,y+b/2))continue;
  for(let i=0;i<18;i++){
   const u=x-a+i*13%(2*a),v=(i*.382+t/600)%1;
   r(u,y+v*b,2,6,i%3?'#9efcec':'#effffa');
   r(u,y+b-54*v*(1-v),2,2,'#e1fbf5')
  }
 }
 for(const [x,y,phase] of world.glints){
  if(!visible(x,y))continue;
  const k=(t/1700+phase)%1,u=x+5*Math.sin(phase+t/1000);
  r(u-5*k,y,2+Math.round(9*k),1,k<.63?'#40e4e1':'#3887be');
  if(k<.35){r(u,y-1,1,3,'#f6ffff');r(u-1,y,3,1,'#e6ffc6')}
 }
}
