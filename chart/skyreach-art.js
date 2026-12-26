'use strict';
// Flight 07. Keep the same pixel grid across every card, with room to show
// more of the landscape either side of the subject on wide screens.
const drawSkyreachCard=(()=>{
 const {PI,round,floor,min,max,sin,cos,sqrt,abs}=Math;
 const X=224,H=104,stills=new Map();
 const ink='#141331',navy='#252048',plum='#492954',wine='#852e4b',rust='#9f4837',
   copper='#d36b32',gold='#ffae38',lemon='#ffdf6f',ivory='#fff4be',white='#fffffa',
   sky='#429fe6',foam='#80ffff',teal='#187db2',jade='#13cdba',red='#ef3746';
 let frame;
 function pens(c){
  const r=pencil(c);
  function line(k,...arr){
   for(let j=2;j<arr.length;j+=2){
    const x=arr[j-2],y=arr[j-1],u=arr[j]-x,v=arr[j+1]-y,m=max(1,abs(u),abs(v));
    for(let a=0;a<=m;a++)r(x+a*u/m,y+a*v/m,1,1,k)
   }
  }
  function shape(k,...arr){
   const edges=[];
   const ys=arr.filter((a,i)=>i%2);
   for(let y=max(0,min(...ys));y<min(H,max(...ys));y++){
    edges.length=0;
    for(let j=0;j<arr.length;j+=2){
     const i=(j+2)%arr.length;
     if((arr[i+1]>y)===(arr[j+1]>y))continue;
     edges.push(round(arr[i]+(arr[j]-arr[i])*(y-arr[i+1])/(arr[j+1]-arr[i+1])))
    }
    edges.sort((a,b)=>a-b);
    for(let j=0;j<edges.length;j+=2)r(edges[j],y,edges[j+1]-edges[j]+1,1,k)
   }
   line(k,...arr,arr[0],arr[1])
  }
  function oval(x,y,a,b,k){
   for(let i=-b;i<=b;i++){
    const d=round(a*sqrt(1-i*i/(b+.14)**2));
    r(x-d,y+i,2*d+1,1,k)
   }
  }
  function wash(y,h,...colors){
   const ramp=c.createLinearGradient(0,y,0,y+h);
   colors.forEach((k,i)=>ramp.addColorStop(i/(colors.length-1),k));
   r(-X,y,2*X,h,ramp)
  }
  function light(x,y,w,k){
   const g=c.createRadialGradient(x,y,0,x,y,w);
   g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');
   r(x-w,y-w,w*2,w*2,g)
  }
  function shine(x,y,d,k){
   if(d<1)return;
   r(x-d,y,d*2+1,1,k);r(x,y-d,1,d*2+1,k);
   if(d>3)r(x-1,y-1,3,3,k);
   r(x,y,1,1,white)
  }
  return {c,r,line,shape,oval,wash,light,shine}
 }
 function desk(p,start){
  const {r,light}=p,rnd=prng(6139),n=k=>floor(k*rnd());
  r(-X,start,2*X,H,plum);
  for(let y=start;y<H;y+=13){
   r(-X,y,2*X,12,'#783c40');r(-X,y,2*X,1,'#ef9055');
   for(let i=0;i<100;i++)r(n(2*X)-X,y+n(10)+1,4+n(33),1,['#5a2c41','#9e4440','#bc5e40'][n(3)]);
   for(let x=-X+n(59);x<X;x+=75){
    r(x,y,1,13,plum);r(x+3,y+4,2,2,plum);r(x-4,y+8,2,2,plum)
   }
  }
  light(0,45,93,'#ff9344db')
 }
 // The same pair of wings is stamped in the wax and left between the pages.
 function wings(p,x,y){
  const {r,line,shape,oval}=p;
  for(const d of [1,-1]){
   for(let i=0;i<3;i++){
    const a=24-5*i,b=y-11+i*6;
    shape(plum,x+2*d,y+i*2-2,x+d*a,b-2,x+d*(a-3),b+5,x+d*(a-7),b+8,x+3*d,y+i*3+3);
    shape(gold,x+2*d,y+i*2-1,x+d*(a-2),b,x+d*(a-5),b+5,x+3*d,y+i*3+1);
    line(ivory,x+3*d,y+i*2-1,x+d*(a-2),b);
    line(copper,x+d*(a-6),b+5,x+d*4,y+i*3+1)
   }
  }
  for(const [a,k] of [[7,plum],[6,copper],[5,lemon],[4,ink],[3,teal]])oval(x,y+2,a,a,k);
  shape(foam,x,y-1,x+2,y+2,x,y+5,x-2,y+2);r(x-1,y,2,2,white)
 }
 function post(p,sorting=false){
  const {r,line,shape,oval,light}=p,rnd=prng(4512),n=k=>floor(k*rnd());
  r(-X,0,2*X,66,ink);
  for(let x=-220;x<220;x+=29)for(let y=-13;y<58;y+=21){
   r(x,y,28,20,'#783340');r(x+1,y,26,1,'#c16b44');
   r(x+2,y+3,24,14,'#381d39');r(x+4,y+4,21,8,ink);
   for(let i=0;i<3;i++)if(n(4)){
    const y0=y+13-i*3;
    r(x+4+n(3),y0,19,3,[copper,'#ca8360','#7a7192'][n(3)]);
    r(x+5+n(3),y0,16,1,'#faae72')
   }
   r(x+10,y+16,8,4,plum);r(x+11,y+17,6,2,copper);r(x+12,y+17,4,1,gold)
  }
  for(const x of [-141,48,154]){
   oval(x,28,32,32,plum);r(x-32,28,65,39,plum);
   oval(x,28,29,29,gold);r(x-29,28,59,32,gold);
   oval(x,28,27,27,navy);r(x-27,28,55,31,navy);
   oval(x,28,24,24,sky);r(x-24,28,49,28,sky);
   for(let j=-22;j<20;j+=5){
    const dy=30+n(11);
    oval(x+j,dy,6,7,white);r(x+j-2,dy,5,19,ivory)
   }
   for(let i=-1;i<=1;i++)r(x+i*14-1,4+abs(i)*5,3,49,plum);
   r(x-24,22,49,3,plum);r(x-24,42,49,3,plum);r(x-36,53,73,5,copper);r(x-36,53,73,1,ivory)
  }
  light(48,34,55,'#ffed86a8');
  for(let j=0;j<3;j++)shape('#fff38921',30+j*13,14,41+j*13,14,-20+j*13,62,-31+j*13,62);
  desk(p,58);
  // A little bundle of post awaiting a return flight.
  for(let i=0;i<6;i++){
   const x=-85+n(4),y=78-i*6;
   r(x,y,37,7,ink);r(x+1,y+1,35,5,i%2?'#faaf66':'#d88050');
   r(x+2,y+1,32,1,ivory);r(x+5,y+4,31,1,rust)
  }
  r(-71,48,4,36,wine);r(-71,48,2,36,red);
  line(red,-70,48,-76,45,-76,41,-71,44,-70,48,-65,42,-61,42,-62,46,-70,48);
  oval(-70,48,3,2,red);
  if(sorting){
   for(const x of [-42,0,42]){
    oval(x,81,21,5,'#281230ac');
    shape(ink,x-16,47,x+16,47,x+20,81,x-20,81);
    shape(wine,x-15,49,x+15,49,x+18,79,x-18,79);
    shape('#e33e39',x-16,78,x-1,58,x+16,78);
    shape(rust,x-15,51,x+15,51,x,71);
    shape(red,x-15,49,x+15,49,x,67);
    line('#ff9663',x-15,49,x+15,49,x,67,x-15,49);
    for(const [a,k] of [[5,plum],[4,copper],[3,gold],[1,lemon]])oval(x,66,a,a,k);
    line(lemon,x-3,65,x,63,x+2,64)
   }
   return
  }
  // An airmail envelope lit from the sorting hall window.
  oval(-4,85,55,8,'#281230ac');
  shape(ink,-44,26,39,26,47,86,-50,86);
  shape('#f1bf73',-42,28,37,28,45,84,-48,84);
  shape('#ffefa5',-47,82,-6,49,3,49,43,82);
  line(rust,-47,82,-6,49,3,49,43,82);
  shape('#c67842',-42,32,37,32,0,66,-5,66);
  shape(ivory,-42,28,37,28,1,60,-6,60);
  line(white,-41,29,36,29);
  line(copper,-41,31,-5,61,1,61,36,31);
  for(let j=0;j<12;j++){
   const x=-43+j*7;
   shape(j%2?teal:red,x,81,x+3,78,x+6,78,x+3,81)
  }
  for(let j=0;j<8;j++){
   const x=-41-floor(j*.7),y=32+j*6;
   for(const a of [x,-5-x])line(j%2?teal:red,a,y,a-2,y+3,a,y+2,a+1,y)
  }
  for(const [a,k] of [[15,wine],[14,'#ae203e'],[13,red],[11,'#ff7751'],[10,wine],[9,'#c7283f']])oval(-2,56,a,a,k);
  wings(p,-2,54);
  // Plumed pen and bottled midnight ink.
  oval(59,84,12,4,ink);
  r(50,71,19,12,navy);r(52,72,15,7,teal);r(54,72,2,8,foam);
  r(53,67,13,5,ink);r(53,68,13,2,gold);
  shape(navy,59,68,60,52,65,48,64,41,74,32,76,26,91,17,88,31,82,39,86,38,78,48,71,52,75,52,64,59);
  shape(jade,61,62,62,52,66,51,66,43,76,33,78,27,89,20,84,33,76,42,82,40,68,51,72,50);
  line(ivory,58,68,70,45,85,25);line(foam,64,52,65,44,74,35);
  light(25,27,46,'#fff28546')
 }
 function journal(p){
  const {r,shape,line,oval,light}=p;
  desk(p,0);
  // Old brass compass and the three flight cards on the navigator's desk.
  oval(-96,51,23,22,'#32182f95');
  oval(-96,22,6,6,ink);oval(-96,22,5,5,lemon);oval(-96,22,4,4,rust);
  r(-100,26,9,5,gold);
  for(const [d,k] of [[22,ink],[21,copper],[20,gold],[18,ivory],[17,plum],[16,navy]])oval(-96,49,d,d,k);
  for(let i=0;i<32;i++){
   const a=i*PI/16,h=i%4?13:11;
   line(i%4?teal:ivory,-96+round(h*cos(a)),49+round(h*sin(a)),-96+round(15*cos(a)),49+round(15*sin(a)))
  }
  shape(red,-89,37,-93,50,-99,48);shape(white,-103,61,-93,50,-99,48);
  oval(-96,49,3,3,rust);oval(-96,49,2,2,lemon);
  for(let j=2;j>=0;j--){
   const x=77+j*6,y=28-j*4;
   r(x,y,27,42,ink);r(x+1,y+1,25,40,copper);r(x+2,y+2,23,38,ivory);
   r(x+4,y+4,19,28,[teal,wine,navy][j]);r(x+4,y+35,19,1,copper);
   for(let i=0;i<3;i++){
    oval(x+13,y+10+i*7,6,2,gold);oval(x+13,y+10+i*7,4,1,teal)
   }
  }
  oval(1,88,74,10,'#21142fc2');
  for(const d of [-1,1]){
   function leaf(k,a,b){
    shape(k,0,17+b,d*16,12+b,d*a,15+b,d*(a+8),84+b,d*19,81+b,0,86+b)
   }
   leaf(ink,59,6);leaf('#116377',57,4);leaf(gold,55,3);leaf(rust,54,2);
   for(let j=2;j>=0;j--){
    const a=d*(51+j),b=j*3;
    shape(j===0?ivory:'#da9956',0,17+b,d*14,8+b,a,12+b,a+d*9,79+b,d*18,76+b,0,85+b);
    line('#b07040',0,85+b,d*18,76+b,a+d*9,79+b)
   }
   line(white,0,17,d*14,8,d*51,12);line('#d08d57',d*2,19,d*2,81);
   line('#efbe6c',d*4,18,d*14,12,d*47,16,d*55,74,d*18,71,d*5,77,d*4,18)
  }
  shape(wine,-14,81,-8,79,-9,103,-13,99,-17,103);
  line(red,-12,81,-15,98);r(0,18,1,65,rust);
  // Etched underground railway. Rails curl from the page edge into a vaulted tunnel.
  const sepia='#63383d',umber='#9a6040',ochre='#c58c50';
  for(let i=0;i<6;i++){
   const x=8+i*7,y=21+(i*7)%9;
   line(umber,x,y,x+2,y-4,x+5,y+3)
  }
  for(let i=0;i<6;i++)line(ochre,8,30+i,11,27+i,14,28+i);
  oval(30,38,14,15,umber);r(16,38,29,10,umber);
  oval(30,38,12,13,'#e2ae66');r(18,38,25,9,'#e2ae66');
  for(let j=0;j<=8;j++){
   const a=PI*j/8;
   line(umber,30+round(9*cos(a)),38-round(9*sin(a)),30+round(14*cos(a)),38-round(15*sin(a)))
  }
  oval(30,38,9,10,sepia);r(21,38,19,9,sepia);
  for(let j=0;j<3;j++){
   for(const x of [17,40])line(umber,x,40+j*3,x+3,40+j*3)
  }
  r(14,46,10,2,sepia);r(38,46,9,2,sepia);
  for(let i=0;i<13;i++){
   const f=i/12,v=41+round(f*29),x=30+round(6*sin(f*5)-3*f),w=2+round(9*f);
   line(umber,x-w-2,v,x+w+2,v+1)
  }
  for(const d of [-1,1]){
   line(sepia,30+d*2,41,35+d*4,49,32+d*6,57,22+d*10,66,21+d*11,70);
   line(sepia,30+d*2+1,41,36+d*4,49,33+d*6,57,23+d*10,66,22+d*11,70)
  }
  for(let i=0;i<3;i++){
   const x=42+3*i;
   line(umber,x-4,61-2*i,x,59-2*i,x+2,63-2*i,x+3,67-2*i)
  }
  for(let j=0;j<4;j++){
   line('#ad7242',-47,57+j*4,-21,56+j*4,-11,59+j*4);r(-44+j,19+j*3,23-4*j,1,'#bd8755')
  }
  for(let j=0;j<28;j++){
   const x=-31+round(4*sin(j*.2)),y=2+j;
   for(const d of [1,-1]){
    const u=x+d*(13-round(j*.4));
    r(u,y,3,3,rust);r(u,y,2,2,j%2?lemon:copper)
   }
  }
  r(-32,33,5,8,plum);r(-31,34,3,6,gold);r(-31,34,1,6,ivory);
  for(const [a,k] of [[5,plum],[4,gold],[2,wine]])oval(-30,31,a,a,k);
  wings(p,-30,42);light(-33,38,35,'#fff54033')
 }
 function cloudbank(p,y,size,colors,seed){
  const {r,oval}=p,[bright,lit,mid,dark]=colors,rng=prng(seed),n=k=>floor(k*rng());
  for(let x=-X-20;x<X+20;x+=size){
   const h=y+round(6*sin(x/28)+3*cos(x/9))+n(6),w=size+n(size);
   oval(x,h+4,w,size,bright);r(x-w,h+4,2*w,H,dark);
   for(let j=-2;j<=2;j++){
    const a=x+round(w*j*.35),b=h+round(.65*size*abs(j))-n(7),s=round(size*.7)+n(7);
    oval(a,b,s,s,bright);oval(a,b+2,s,s,lit);
    oval(a+2,b+round(.4*s),s,s,mid);oval(a+5,b+round(.74*s),s,s,dark);
    oval(a-3,b+2,round(.73*s),round(.48*s),lit);
    oval(a-3,b+5,round(.73*s),round(.48*s),mid)
   }
  }
 }
 function cliff(p,x,y,w,sun){
  const {r,shape,line,oval}=p,rnd=prng(4908+x),n=k=>floor(k*rnd());
  const stone=sun?['#342f60','#60416a','#a65c66','#de8064']:['#151833','#3f2851','#81405d','#da705d'];
  const grass=sun?['#165158','#187f61','#59b749','#cdf55d']:['#23214e','#58275f','#ad3361','#ff9a64'];
  shape(stone[0],x-w,y,x+w,y,x+w-2,y+10,x+6,y+w,x-5,y+w+3,x-w+1,y+9);
  for(let i=-w+1;i<w-2;i+=3){
   const h=round((w-abs(i))*.78)+n(8),k=n(2)+1;
   r(x+i,y,3,h,stone[k]);r(x+i+2,y,1,h-1,stone[0]);r(x+i,y+6,1,max(2,h-9),stone[k+1])
  }
  oval(x,y,w,5,grass[0]);oval(x,y-1,w,5,grass[2]);oval(x-2,y-3,w-2,4,grass[3]);
  for(let i=-w+1;i<w;i+=2){
   const a=x+i,b=y+n(4),h=n(3);
   oval(a,b,2,h+1,grass[1]);r(a,b-h-2,2,2,grass[2]);
   if(i%3)r(a,y-6-n(2),1+n(2),n(4),grass[2]);
   if(!n(4))r(a,y-7,2,1,i%3?ivory:red)
  }
  if(sun){
   const a=x+w-9;
   shape(teal,a-3,y,a+3,y,a+2,y+19,a+5,y+33,a+1,y+37,a-3,y+20);
   r(a-2,y,3,21,foam);r(a,y+2,2,12,white);
   line('#a2f7ff',a-1,y+19,a+3,y+33,a+2,y+40);
   line(white,a+2,y+9,a+3,y+18,a+8,y+26)
  }
 }
 const masts=[[-42,56,34],[-5,72,26],[35,52,33]];
 function vanes(p,bath=false){
  const {r,line,shape,oval,wash,light}=p;
  wash(0,H,'#2860bf',sky,'#8fe5f6','#fff6c4','#c197d6');
  light(-23,5,78,'#cafff878');
  for(let i=0;i<6;i++){
   const x=-80+i*25;
   shape('#ffffdd1c',x,0,x+6,0,x+49,66,x+32,66)
  }
  cloudbank(p,52,9,[white,'#e9ffff','#baf3fe','#79cbe9'],552);
  for(const x of [-156,-91,-34,5,65,117,158]){
   const y=46+round(sin(x)*8);
   shape('#608cc0',x-8,y,x+8,y,x+2,y+12,x-4,y+8);oval(x,y,8,2,'#5cbcae');
   oval(x-1,y-1,7,1,'#ceefa7');
   r(x-2,y-7,4,6,'#fce8a4');r(x+1,y-8,2,7,'#a68095');
   shape('#d56377',x-4,y-6,x,y-10,x+4,y-6)
  }
  cloudbank(p,86,14,[white,'#f5fffe','#bdf4fa','#91d6f6'],712);
  for(const [x,y,w] of [[-169,57,33],[-108,90,27],[92,78,31],[158,51,38]])cliff(p,x,y,w,true);
  if(bath)return;
  for(const [x,y,w] of [[-53,61,20],[-10,77,25],[29,57,22]])cliff(p,x,y,w,true);
  for(const [x,y,h] of masts){
   r(x-2,y-h,4,h+2,ink);r(x-1,y-h,2,h+2,copper);r(x-1,y-h,1,h+2,lemon);
   r(x-3,y-4,7,7,navy);r(x-2,y-3,4,4,copper);r(x-2,y-3,2,2,gold);
   oval(x,y-h-2,3,3,navy);oval(x,y-h-2,2,2,gold);r(x-1,y-h-3,2,1,ivory);
  }
 }
 function billow(p,t,flags){
  const {c,r,line,oval}=p;
  for(const [j,[u,y,h]] of masts.entries()){
   const a=y-h,phase=t/420+u;
   c.save();c.translate(u,0);
   if(flags&&!flags[j])c.scale(-1,1);
   line(navy,1,a+1,6,a-6);line(navy,1,a+1,6,a+6);
   for(let i=0;i<22;i++){
    const b=a+round(sin(i*.27-phase)*i*.09),d=6-floor(i*.15);
    const stripe=floor(i/5)%2;
    r(i+6,b-d,1,d*2+1,ink);
    r(i+6,b-d+1,1,d*2-1,stripe?'#d59aa1':wine);
    r(i+6,b-d+1,1,d+1,stripe?ivory:red);
    r(i+6,b-d+1,1,1,stripe?white:'#ff9970');
    if(i===21)r(i+6,b-d,1,d*2+1,ink)
   }
   oval(6,a,2,6,ink);oval(6,a,1,5,wine);r(6,a-3,1,5,plum);c.restore()
  }
  for(let i=0;i<37;i++){
   const x=(floor(t/28)+i*127)%(2*X)-X,y=3+i*53%87+round(2*sin(i+t/400));
   line('#fcfffd98',x,y,x+5+i%8,y-1);
   if(!(i%4))r(x-6,y,2,1,i%3?lemon:'#ff8fa4')
  }
 }
 function evening(p){
  const {r,line,shape,oval,wash,light}=p,rnd=prng(1010);
  wash(0,H,'#192465','#433a9f','#a465b3','#f8989b','#ffe18b','#d57aa0');
  light(36,40,58,'#ffbb73db');oval(36,40,17,17,'#ffd58b');oval(36,40,16,16,ivory);
  for(let i=0;i<170;i++)r(floor(rnd()*2*X)-X,floor(rnd()*33),1,1,'#fffde7b5');
  for(let i=0;i<24;i++){
   const x=floor(rnd()*2*X)-X,y=round(41+rnd()*24);
   line('#ffd4a04d',x,y,x+round(20+rnd()*26),y-1)
  }
  cloudbank(p,67,13,['#fff0c1','#ffaa85','#d47091','#8b53a0'],922);
  cloudbank(p,89,17,['#ff987e','#bb6091','#713787','#43307d'],77);
  for(const [x,y,w] of [[-145,69,23],[116,68,27],[-25,92,36]])cliff(p,x,y,w,false);
  // Suspended cables and riveted steel cross-braces.
  for(let j=0;j<3;j++)for(let x=-154;x<116;x++){
   const u=x<-25?(x+154)/129:(116-x)/141;
   const y=61-u*(22+4*j)+sin(PI*u)*(30+10*j);
   r(x,y,1,2,j===0?plum:navy);
   if(j===2&&x%12===0){r(x,y+2,3,4,navy);r(x+1,y+3,1,2,gold)}
  }
  for(const x of [-154,116]){
   r(x-2,47,5,20,ink);r(x-1,48,2,18,rust);r(x-5,57,11,2,ink);
   r(x-1,47,3,4,red);r(x,47,1,2,ivory)
  }
  for(let j=0;j<4;j++){
   const w=3+2*j,y=34+13*j;
   line(ink,-25-w,y,-23+w,y+13);line(ink,-25+w,y,-27-w,y+13);
   line(plum,-25-w,y+1,-23+w,y+14);line(copper,-26+w,y,-28-w,y+13);
   r(-28-w,y,w*2+7,3,navy);r(-28-w,y,w*2+7,1,rust)
  }
  for(const d of [-1,1]){
   for(let j=-2;j<=2;j++)line(abs(j)===2?ink:j<0?rust:navy,-25+3*d+j,33,-25+d*11+j,88);
   line(gold,-25+3*d+2,35,-25+d*11+2,86)
  }
  r(-27,14,5,19,navy);r(-25,16,1,16,ivory);r(-32,31,15,3,ink);r(-31,31,13,1,gold);
  r(-29,22,9,2,ink);r(-28,22,7,1,copper);r(-27,10,5,6,ink);
  oval(-25,56,10,7,ink);r(-35,57,21,8,ink);r(-34,55,19,8,'#236097');
  for(let i=0;i<4;i++){r(-33+4*i,56,3,5,foam);r(-33+4*i,60,3,2,jade)}
  shape(ink,-39,55,-25,46,-11,55);shape(copper,-36,54,-25,48,-14,54);
  line(lemon,-36,54,-25,48,-22,50);r(-39,63,29,3,ink);r(-38,63,27,1,lemon);
  r(-43,84,37,6,ink);r(-40,85,32,2,copper);
  for(let i=0;i<5;i++)r(-36+i*5,85,2,2,ivory)
 }
 function signal(p,t){
  const {c,line,r,oval,light,shape,shine}=p;
  // Outgoing waves, leaving a gap for the ship.
  for(let j=0;j<3;j++){
   const rad=6+(floor(t/110)+7*j)%21;
   c.globalAlpha=min(1,(28-rad)*.14);
   for(const d of [-1,1])for(let k=-15;k<16;k++){
    const a=k*.05;
    r(-25+d*rad*cos(a),12+rad*sin(a),2,1,foam)
   }
  }
  c.globalAlpha=1;light(-25,12,20,'#30fffee6');shine(-25,12,3+round(sin(t/460)),white);
  c.save();c.translate(29+round(4*sin(t/2870)),35+round(1.8*sin(t/820)));
  shape(navy,12,-2,21,-8,24,-8,21,0,24,7,19,7,11,2);
  line(gold,17,-4,22,-7,20,-2);line(red,17,3,22,6);
  oval(0,0,18,7,ink);oval(0,0,17,6,wine);oval(-1,-1,16,5,copper);
  oval(-2,-2,14,3,gold);line(ivory,-11,-3,-5,-5,4,-5,9,-4);
  for(const a of [-9,0,9])line(plum,a-1,-5,a-2,0,a,5,a,10);
  shape(ink,-11,8,10,8,6,12,-7,12);
  r(-8,9,15,1,gold);r(-4,9,2,1,plum);r(2,9,2,1,plum);
  shine(-13,3,1,ivory);c.restore()
 }
 function eye(p){
  const {r,line,oval,shape,wash,light}=p;
  wash(0,H,'#161638','#304591','#41a0cf','#84ffe9','#6e91d9','#221952');
  light(4,46,65,'#e5fff9f0');
  const rnd=prng(8147),n=k=>floor(k*rnd());
  for(let layer=0;layer<3;layer++){
   const edge=['#adf7fe','#7cb0ff','#8c83dc'][layer],mid=['#51b3e0','#4e66b7','#493f91'][layer],
         deep=['#4475c1','#32438c','#2a225d'][layer];
   for(let x=-X;x<X+30;x+=9){
    const y=round(27-cos((x+10*layer)/32)*20)-layer*12+n(6),a=n(10)+8;
    r(x-8,0,20,max(y,0),deep);
    oval(x,y,a+4,a-3,edge);oval(x+2,y-2,a+4,a-3,mid);
    oval(x+4,y-6,a+4,a-3,deep)
   }
  }
  for(let j=0;j<35;j++){
   const x=n(X*2)-X,y=n(48),w=n(28)+19;
   line(j%2?'#a9cafa6e':'#9dfcf980',x,y,x+w-12,y-2,x+w,y-4)
  }
  cloudbank(p,78,16,['#a6faff','#77d3ea','#597cd7','#5148a7'],2281);
  // Tempestalon seen head-on, flying across the light.
  light(-42,27,44,'#88cbff9c');light(41,27,44,'#88cbff9c');
  const bird='#161434';
  for(const d of [-1,1]){
   shape(bird,d*2,41,d*9,33,d*24,23,d*38,22,d*48,24,d*40,31,d*28,37,d*20,44,d*9,47);
   for(const [a,b,u,v] of [[41,23,56,13],[44,24,62,19],[45,26,65,25],[43,28,63,31],[40,30,57,36],[34,32,51,40],[30,35,44,43],[22,38,36,46],[15,42,27,49]]){
    const l=round((2*a+u)/3),m=round((b*2+v)/3);
    shape(bird,d*(a-5),b-1,d*l,m-4,d*u,v,d*(l+4),m+3,d*a,b+3,d*(a-5),b+4);
    line('#392461',d*(a-1),b,d*(l+3),m)
   }
   shape(bird,d*3,37,d*8,30,d*7,36,d*15,30,d*9,43,d*5,49,d*11,57,d*5,55,d*5,62,d*1,55,0,51);
   line('#4d3579',d*12,38,d*23,29,d*36,26);line('#975ad3',d*16,35,d*25,28,d*30,27)
  }
  shape(bird,-6,39,0,28,6,39,7,48,0,60,-7,48);
  for(const d of [-1,1]){
   line(lemon,4*d,39,2*d,40);line('#683483',5*d,44,2*d,47,0,48)
  }
  shape(gold,-1,42,1,42,0,44)
 }
 function wreck(p){
  const {r,shape,line,oval}=p;
  // The sheared front of the gondola hangs by two rigging cables.
  for(let j=0;j<3;j++){
   line(ink,55+j,69,86+j,34,124+j,0);line(navy,-46+j,78,-97+j,0)
  }
  for(const d of [-1,1]){
   const x=127*d;
   shape(navy,x-48,75,x-22,64,x-26,56,x-17,60,x+5,39,x+30,52,x+41,63,x+55,69,x+47,87,x-52,100);
   line('#58528f',x-4,47,x+4,39,x+21,48,x+28,55);
   for(let i=0;i<8;i++){
    const a=x-12+i*5,b=54+i;
    line(plum,a,b,a-7,b+12);line('#654787',a+1,b,a-6,b+12)
   }
  }
  for(let i=0;i<56;i++){
   const f=i/55;
   r(13+i,73+round(9*sin(PI*f)-20*f),2,2,navy);r(-20-i,78+round(9*sin(PI*f)-29*f),2,2,navy)
  }
  shape(ink,-85,47,-46,60,-38,75,-20,79,-15,87,55,66,63,61,58,90,39,95,26,105,-51,105,-64,92);
  shape(plum,-75,57,-47,63,-41,83,-27,83,-20,92,-32,102,-62,88);
  shape('#854660',-75,57,-46,62,-36,78,-62,70);
  for(let i=0;i<7;i++){
   const x=-67+5*i,y=63+i*2;
   line(ink,x,y,x+8,y+19);line('#ac6979',x+1,y,x+9,y+18)
  }
  shape(ink,-20,72,-7,75,-14,65,19,70,50,53,52,71,40,86,-5,101,-27,100,-19,93,-29,87,-16,84);
  shape('#7b3a46',-16,76,2,78,45,58,44,78,-1,97,-21,97,-11,91,-23,87,-8,84);
  line(copper,-16,76,-4,77,1,77,46,56);
  line(gold,-14,75,-3,76,2,76,47,55);
  line('#df8050',-13,95,9,89,48,71);line(ink,-13,96,9,90,48,72);
  for(let j=0;j<4;j++){
   const x=6+j*10,y=83-5*j;
   oval(x,y,4,4,ink);oval(x,y,3,3,copper);oval(x,y,2,2,navy);r(x-1,y-1,2,1,sky)
  }
  shape(ink,-X,69,-102,55,-71,92,-35,80,-7,94,11,93,46,81,98,77,168,54,X,77,X,105,-X,105);
  for(let i=-X;i<X;i+=24){
   const y=94+round(5*sin(i*.12));
   line(plum,i,y,i+8,y-5,i+19,y-2)
  }
  // Red rescue lamp on the shattered mast.
  const x=-28;
  r(x-7,70,15,23,ink);r(x-5,72,11,17,plum);r(x-3,74,5,14,rust);
  for(let y=71;y<90;y+=7){r(x-7,y,15,3,ink);r(x-6,y,12,1,copper)}
  r(x-9,68,19,5,ink);r(x-7,69,15,2,gold);
  r(x-6,52,13,16,ink);r(x-5,53,11,14,red);
  shape(ink,x-8,53,x-5,48,x+5,48,x+8,53);r(x-4,49,9,2,copper);
  r(x-2,46,5,3,ink)
 }
 function chicks(p){
  const {r,shape,oval,line}=p;
  oval(9,73,25,7,ink);oval(9,73,23,6,rust);oval(9,71,21,4,plum);
  for(const [x,y] of [[-4,68],[10,67],[23,63]]){
   oval(x,y,7,6,ink);oval(x,y,6,5,'#ddac78');oval(x,y-1,5,4,ivory);
   shape(ink,x-4,y-3,x+3,y-7,x+8,y-8,x+5,y-4,x+3,y-2);
   shape(jade,x-1,y-4,x+4,y-6,x+6,y-6,x+3,y-3);
   shape(ink,x-4,y,x-9,y+1,x-7,y+3,x-4,y+2);
   line(ink,x-4,y-1,x-2,y,x,y-1);r(x+2,y,3,1,teal);
   line(teal,x+2,y+4,x+6,y+2,x+7,y+2)
  }
  for(let i=0;i<3;i++)line(i%2?gold:copper,-14,72+i*2,-4,76+i*2,12,75+i*2,25,72+i*2,31,69+i*2)
 }
 function flash(p,t){
  const {c,r,line,light,shine}=p,flash=(cos(t/300)+1)/2;
  for(let j=0;j<40;j++){
   const y=(j*31+floor(t/28))%H,x=j*111%(2*X)-X-floor(y*.5);
   line('#aef4ff87',x,y,x-2,y+4)
  }
  light(-28,61,16+round(17*flash),'#ff3918de');
  r(-31,55,7,11,'#ff9754');r(-30,56,4,9,'#feffbb');
  c.globalAlpha=.3+.7*flash;
  light(-28,60,17,'#fff58cee');shine(-28,60,6,white);
  line('#ffd5ba8b',-56,60,-11,60);
  c.globalAlpha=1
 }
 function dust(p,t,book){
  const {r,shine}=p;
  for(let i=0;i<48;i++){
   const x=round(i*57%284-142+6*sin(i*1.1+t/1460)),y=103-((i*31+floor(t/135))%105);
   r(x,y,1,1,i%2?'#fffcdcdc':'#ffe58c9d')
  }
  const a=book?-30:-2,b=book?42:54;
  shine(a-18,b-7,round(2+2*cos(t/450)),white);
  shine(a+16,b+1,round(1-2*sin(t/470)),ivory)
 }
 function spring(p){
  const {r,line,oval,light}=p;
  vanes(p,true);cliff(p,0,75,67,true);
  for(const [a,b,k] of [[49,15,navy],[47,14,teal],[45,12,foam],[43,11,jade],[37,9,'#29a8c9']])oval(0,68,a,b,k);
  for(let i=0;i<21;i++){
   const t=i*.3,x=round(cos(t)*49),y=round(68+sin(t)*15);
   if(x>8&&x<21&&y>68)continue;
   const a=8+round(2*cos(i)),b=4+round(2*sin(i*5));
   oval(x,y,a,b,navy);oval(x-1,y-2,a-1,b-1,'#635282');oval(x-2,y-3,a-3,b-2,'#f1ae8a')
  }
  for(const x of [-33,29]){
   r(x-3,28,7,30,navy);r(x-2,29,5,29,rust);r(x-1,29,2,29,gold);
   r(x-9,32,19,4,ink);r(x-5,20,11,13,ink);r(x-4,22,9,9,lemon);
   r(x-2,22,5,9,ivory);r(x-7,18,15,4,wine);r(x-5,16,11,2,red);
   r(x-2,14,5,2,gold);line(ink,x-4,27,x+4,27);light(x,26,24,'#ffce41bb')
  }
  for(let i=0;i<12;i++)r(10+i,80,1,24,[teal,foam,white,sky][i%4])
 }
 function mist(p,t){
  const {r,line}=p;
  for(let j=0;j<4;j++){
   for(let i=0;i<24;i++){
    const x=round(-23+14*j+3*sin(i*.31+j+t/700));
    r(x,63-i,2,1,'#fffeeaaa')
   }
  }
  for(let i=0;i<14;i++)line('#e3fbfdc7',-29+i*4,63+i*3%11,-26+i*4+round(sin(t/350+i)*3),63+i*3%11)
 }
 function feather(p){
  const {r,line,shape,oval,light}=p;
  desk(p,0);light(0,50,70,'#ffd46066');oval(1,85,52,5,'#29173983');
  for(let i=0;i<12;i++){
   const x=-26+i*5,y=73-i*5,length=round(4+10*sin(i*PI/11));
   shape(plum,x-4,y+6,x-2,y-length,x+4,y-length-5,x+5,y,x+length+7,y,x+length,y+7);
   shape(gold,x-3,y+4,x-1,y-length,x+3,y-length-3,x+4,y+2,x+length+5,y+1,x+length,y+5);
   line(ivory,x-2,y+2,x,y-length,x+3,y-length-3);line(copper,x+1,y+4,x+length+1,y+3)
  }
  shape(plum,27,15,43,5,42,16,36,23,31,19);shape(gold,28,16,41,8,40,16,35,21,31,19);
  line(ink,-46,94,39,9);line(gold,-46,93,39,8);line(white,-46,92,39,7);
  oval(-44,91,6,6,ink);oval(-44,91,5,5,gold);oval(-44,91,3,3,teal);r(-45,89,2,2,foam)
 }
 const harbor=p=>{eye(p);wreck(p)};
 const scenes={spring:[spring,mist],find:[feather,(p,t)=>dust(p,t,true)],
   sorting:[p=>post(p,true),(p,t)=>dust(p,t,false)],nest:[p=>{harbor(p);chicks(p)},flash],post:[post,(p,t)=>dust(p,t,false)],log:[journal,(p,t)=>dust(p,t,true)],vanes:[vanes,billow],
   tower:[evening,signal],beacon:[harbor,flash]};
 return (c,x,y,w,h,t,kind,d)=>{
  if(d?.page==='find'||d?.page==='spring')kind=d.page;
  if(d?.page==='post')kind='sorting';
  if(d?.page==='beacon')kind='nest';
  const flags=kind==='vanes'&&d?.page==='vanes'?d.flags:null,pattern=flags?.join();
  if(w<1||h<1||!Object.hasOwn(scenes,kind))return;
  const [background,paint]=scenes[kind],tick=floor(max(t||0,0)/70);
  if(!stills.has(kind)){
   const base=tileCanvas(2*X,H),b=base.getContext('2d');
   b.translate(X,0);background(pens(b));stills.set(kind,base)
  }
  if(!frame)frame=tileCanvas(X*2,H);
  if(frame.tick!==tick||frame.kind!==kind||frame.pattern!==pattern){
   const g=frame.getContext('2d');
   g.drawImage(stills.get(kind),0,0);
   g.save();g.translate(X,0);paint(pens(g),tick*70,flags);g.restore();
   frame.tick=tick;frame.kind=kind;frame.pattern=pattern
  }
  const width=min(X*2,max(138,round(w*H/h)));
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);c.restore()
 }
})();
