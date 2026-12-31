'use strict';
// Route 14. The two sets of prints run east on opposite sides of the ivory
// causeway. Away from it the old ferry berths have grown into ten gardens.
function buildMoonpetalWay(){
 const W=256,H=116,w=W*16,h=H*16;
 const {abs,min,max,floor,round,sqrt,sin,cos,PI}=Math,tau=PI*2;
 const random=prng(146139),pick=n=>floor(random()*n),route=x=>roadY(13,x);
 const blocked=new Set(),post={x:238,y:40},petal={falls:[],fish:[],trees:[],stars:[],lamps:[],marks:[]};
 const sites=[],inns=[];
 // Distances at 2px resolution let the player follow the real shoreline,
 // even where a raised wooden bridge dips onto a little sandbar.
 const stride=w>>1,index=(x,y)=>(x>>1)+(y>>1)*stride;
 const field=()=>new Int8Array(stride*(h>>1)).fill(-127);
 const bank=field(),walk=field(),spine=field();
 function join(a,r,x,y,u,v){
  const X=px(x),Y=py(y),U=px(u),V=py(v),dx=U-X,dy=V-Y,R=r+32;
  const scale=1/(dx*dx+dy*dy||1);
  const left=max(0,min(X,U)-R)&~1,right=min(w,max(X,U)+R);
  const top=max(0,min(Y,V)-R)&~1,bottom=min(h,max(Y,V)+R);
  for(let j=top;j<bottom;j+=2)for(let i=left;i<right;i+=2){
   const t=min(1,max(0,((i-X)*dx+(j-Y)*dy)*scale)),p=X+t*dx-i,q=Y+t*dy-j;
   const k=index(i,j);a[k]=max(a[k],round(r-sqrt(p*p+q*q)))
  }
 }
 function strip(a,r,...path){
  for(let i=2;i<path.length;i+=2)join(a,r,path[i-2],path[i-1],path[i],path[i+1])
 }
 function pad(x,y,d){join(bank,d,x,y,x,y)}
 function lane(...path){strip(walk,26,...path)}
 function garden(d,...path){strip(bank,d,...path);lane(...path)}
 // Tide pools. Each garden has a return walk on its own side of the
 // checkpoint. Only the east-west causeway spans the deep channels.
 garden(52,6,16,4,22,11,25,17,39);
 lane(4,22,4,36,11,47,11,route(11));
 lane(5,16,12,13,17,18,11,25,10,35,4,36);
 lane(17,39,11,47);
 garden(45,8,75,4,84,6,99,13,89);
 lane(5,route(5),5,73,8,75,16,76,13,89,16,97,6,99);
 // The long canal and its double landing.
 lane(30,route(30),30,40,26,33,31,16,39,25,43,39,34,40,39,25);
 garden(46,31,16,39,14,39,25);
 garden(42,30,40,34,40,43,39);
 lane(41,route(41),43,39);
 lane(36,route(36),36,70,31,77,37,89,32,99,26,92,31,77);
 garden(54,32,99,40,100,44,88,40,80,37,89);
 // A loop enclosing the shallow reed bed.
 garden(55,57,16,53,26,54,35,59,40,69,39);
 lane(59,route(59),59,40,63,25,57,16,66,13,70,19,63,25,69,39);
 lane(53,route(53),53,26);
 lane(56,route(56),56,75,60,75,65,89,58,99,51,88,60,75);
 garden(43,65,89,72,77,66,72,60,75);
 lane(65,89,70,97,58,99);
 // High and low approaches to a single crossing.
 garden(53,83,16,80,26,86,40);
 lane(86,route(86),86,40,95,39,91,25,83,16);
 lane(91,25,86,40);
 lane(80,route(80),86,72,89,89,84,99,79,85,86,72);
 garden(61,84,99,95,93,96,78,86,72);
 lane(95,route(95),96,78);
 // Two old switchbacks surround the little cascade.
 lane(109,route(109),104,36,109,16,115,25,111,38,121,39,115,25);
 garden(43,109,16,118,14,122,19,115,25);
 garden(50,104,36,111,38);
 lane(121,39,118,route(118));
 garden(48,112,75,119,72,122,82,117,89,110,99);
 lane(109,route(109),109,75,112,75,105,85,110,99);
 lane(112,75,117,89);
 // The southern oxbow, with the low path between two banks.
 garden(50,135,16,130,25,138,40);
 lane(137,route(137),138,40,143,25,135,16);
 lane(143,25,147,39,138,40);
 lane(132,route(132),132,74,141,89,136,99,131,95,132,74);
 garden(63,136,99,147,98,149,88,141,89);
 lane(141,89,148,70,132,74);
 // Twin stepping islands.
 lane(160,route(160),161,40,167,25,161,16,155,32,161,40,173,39,167,25);
 garden(42,161,16,171,16,173,21,167,25);
 garden(48,155,32,155,41,161,40);
 lane(161,route(161),164,75,169,89,162,99,156,90,164,75);
 garden(56,169,89,173,96,162,99);
 lane(171,route(171),171,70,164,75);
 // An avenue of lights and the old dam.
 lane(186,route(186),190,40,181,32,187,16,195,25,190,40,199,39,195,25);
 garden(57,187,16,195,14,195,25);
 garden(51,190,40,199,39);
 lane(199,39,199,route(199));
 lane(193,route(193),194,72,193,89,188,99,181,91,181,80,194,72);
 garden(51,188,99,199,99,199,78,194,72);
 // The broken hillside and a lily pond.
 lane(213,route(213),214,42,208,33,213,16,219,25,225,39,214,42,219,25);
 garden(53,208,33,213,16,220,15,226,21,219,25);
 lane(219,route(219),219,75,216,75,207,81,214,99,221,89,216,75);
 garden(44,214,99,225,97,226,83,221,89);
 lane(221,89,226,73,216,75);
 // The last ferry has two quays. The chart lies west of the pavilion.
 garden(50,239,16,233,28,238,40,242,40,251,39,247,25);
 lane(238,route(238),238,40,247,25,239,16,249,14,247,25);
 lane(248,route(248),251,39);
 lane(236,route(236),235,77,245,89,240,99,233,91,235,77);
 garden(54,240,99,249,98,252,83,245,89);
 lane(247,route(247),250,69,245,89);
 for(let n=0;n<10;n++){
  const a=11+26*n,b=n%2?89:25,d=n%2?40:75;
  sites.push([a,b]);inns.push([a-3,d]);
  pad(a,b-1,83);pad(a-3,d-1,75);pad(a+2,n%2?25:89,51);
  for(const [x,y] of [[a-6,16],[a+6,39],[a-5,99]])pad(x,y,48)
 }
 for(const [x,y] of [[119,72],[250,69],[72,77],[173,96]])pad(x,y,53);
 for(let x=4;x<251;x++)join(spine,38,x,route(x),x+1,route(x+1));
 for(let n=0;n<9;n++){
  const x=px(22+26*n);
  for(let i=x-16;i<=x+16;i+=2)for(let j=0;j<h;j+=2)bank[index(i,j)]=walk[index(i,j)]=-127
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=index(px(x),py(y));
  if(bank[i]<10&&walk[i]<6&&spine[i]<5)blocked.add(x+','+y)
 }
 for(const [x,y] of sites)for(let a=-2;a<=2;a++)for(let b=-5;b<0;b++)blocked.add((x+a)+','+(y+b));
 for(const [x,y] of inns)for(let a=-1;a<=1;a++)for(let b=-3;b<0;b++)blocked.add((x+a)+','+(y+b));
 // Only the full map and 2D fallback need the 4096 × 1856 raster.
 let chartImage;
 function paintMoonpetalChart(){
 const cv=tileCanvas(w,h),c=cv.getContext('2d');
 // Palette. Bake the long twilight gradient and its reflection once.
 const ink='#101537',navy='#1c2654',violet='#453369',mulberry='#853663',brick='#c34c61',coral='#ff8372',
  mint='#72f5de',foam='#d2fff6',pale='#fff1ce',white='#fffef1',jade='#20af96',pine='#155962',
  shell='#ffe1d8',lilac='#cfb9ff',blush='#ff98bf',ivory='#eee4fa',lake='#107ca2',sea='#165283',azure='#6dd6ff',
  amber='#c27843',gold='#ffbe50',sun='#fff793',walnut='#6d3646',oak='#a34b46',sky='#91bbf6',slate='#696ea5';
 const side=[-1,1],lamplight=[];
 const image=c.createImageData(w,h),pix=new Uint32Array(image.data.buffer),memo=Object.create(null);
 const channel=new Uint8ClampedArray(4),rgba=new Uint32Array(channel.buffer);
 function rgb(k){
  const q=parseInt(k.slice(1),16);
  channel[0]=q>>16;channel[1]=q>>8&255;channel[2]=q&255;channel[3]=255;
  return memo[k]=rgba[0]
 }
 const palette=cols=>cols.map(rgb);
 function mix(a,b,t){
  const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16);
  for(let n=0;n<3;n++){
   const s=(2-n)*8;channel[n]=(1-t)*(p>>s&255)+t*(q>>s&255)
  }
  channel[3]=255;return rgba[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),u=min(w,round(x+a)),bot=min(h,round(y+b));
  if(l>=u)return;
  const value=typeof k==='number'?k:memo[k]??rgb(k);
  for(let j=max(0,round(y));j<bot;j++)pix.fill(value,j*w+l,j*w+u)
 }
 function oval(x,y,a,b,k){
  b=round(b);
  for(let j=-b;j<=b;j++){
   const z=round(a*sqrt(1-(j/(b+.33))**2));
   r(x-z,y+j,z*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const len=max(1,round(abs(u-x)),round(abs(v-y))),half=d>>1;
  for(let j=0;j<=len;j++)r(x+(u-x)*j/len-half,y+(v-y)*j/len-half,d,d,k)
 }
 function arc(x,y,a,b,k,d=1,start=0,end=tau){
  const len=round((end-start)*max(a,b)*1.35);
  for(let i=0;i<=len;i++){
   const angle=start+(end-start)*i/len;
   r(x+a*cos(angle)-(d>>1),y+b*sin(angle)-(d>>1),d,d,k)
  }
 }
 function box(x,y,a,b,k,p=ink){r(x-1,y-1,a+2,b+2,p);r(x,y,a,b,k)}
 function light(x,y,d,col){lamplight.push([x,y,d,col])}
 function spark(x,y,d,k){
  r(x-d,y,2*d+1,1,k);r(x,y-d,1,2*d+1,k);r(x-1,y-1,3,3,k);r(x,y,1,1,white)
 }
 function reflection(x,y,a,b){
  for(let i=2;i<b;i++){
   const sx=round(x-a+sin(i*.47)*5+pick(5)),end=round(x+a+pick(7)-3),p=round(y+i)*w,u=round(y-i)*w;
   if(p+end>=pix.length||sx<0||end>=w||u<0||i%7===3)continue;
   let k=sx;
   while(k<end){
    const d=3+pick(18);if(pick(12)>i/b*8)pix.copyWithin(p+k,u+k,u+min(end,k+d));
    k+=d+1+pick(6)
   }
  }
 }
 const wave=Float32Array.from({length:1024},(_,n)=>sin(n*PI/512)),s=z=>wave[z&1023];
 const day=['#24316d','#224b88','#16679d','#147ea8','#158fa9','#20aeaf','#3acaba','#6dddd2','#aef4dc',foam];
 const dark=['#141844','#201f5e','#292c7a','#23428b','#165a95','#106e9a','#248fb1','#36b5c1','#6adfe2',foam];
 const river=Array.from({length:64},(_,i)=>day.map((k,j)=>mix(k,dark[j],i/63)));
 const ledge=palette([ink,navy,'#2a467f','#4470a5','#6a9eda','#eaebff',foam]);
 const turf=palette([ink,'#195265','#197072','#268e75','#42ac78','#6fca80','#a9e98c','#ebffa9']);
 const marble=palette([ink,navy,'#6475a6','#8eacd1','#b3c9e2','#f9f0ea',white,walnut,gold,'#ffd984']);
 const plank=palette([ink,navy,walnut,'#9d5546','#b96b50','#df8c57','#ffa35d','#ffd279',pale]);
 const path=palette([pine,'#5f9376','#bba270','#ded08f','#f1e3ad','#ffeeb9',pale]);
 // Fractured ribbons of light under the islands.
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const j=index(x,y),k=y*w+x,edge=max(bank[j],spine[j]-12);
  const u=x+23*s(y*7+x*.3)+5*s(x*4+y*15),v=y+9*s(x*3+y*2)+3*s(y*11-x*3);
  const flow=s(1.3*u+v*2)+.58*s(v*6-u)+.38*s(u*7+v*4)+.32*s(u*12-v*14);
  const depth=3.5+flow+pick(5)*.12+.82*s(x*.6+y*.87)+max(0,1+edge/32)*3.7;
  const col=river[x>>6][max(0,min(9,floor(depth)))];
  pix[k]=pix[k+1]=pix[k+w]=pix[k+w+1]=col
 }
 for(let j=0;j<26000;j++){
  const x=pick(w),y=pick(h),k=river[x>>6][pick(6)+2];
  r(x,y,1+pick(13),1,k);
  if(j%13===0)r(x+3,y+2,1+pick(7),1,j%4?mint:foam)
 }
 // Where the river vanishes under the upper aqueduct, the sun and moon
 // are both reflected. Their blurred colour slips through the arches.
 for(let y=0;y<116;y++)for(let x=0;x<w;x+=8)r(x,y,8,1,mix(y<55?'#f58597':'#ffbf99',y<55?'#252155':'#614692',x/w));
 const sunX=180,moonX=w-246;
 for(const [x,k] of [[sunX,sun],[moonX,white]]){
  oval(x,44,31,31,k);light(x,44,131,k);
  for(let i=0;i<450;i++){
   const j=pick(h-102),a=x+sin(j*.009)*42+(pick(111)-55)*(1+j/h),b=102+j;
   r(a,b,2+pick(23),1,i%3?k:x===sunX?coral:azure)
  }
 }
 for(let i=0;i<610;i++)r(pick(w),pick(95),1+pick(2),1,shell);
 for(let n=0;n<3;n++)for(let x=0;x<w;x+=2){
  const y=round(51+n*19+13*s(x*1.9+n*72)+11*s(x*.62+n*32)+4*s(x*6)+pick(5));
  const q=mix(['#de7280','#9a496a','#673b68'][n],['#63539b','#463875','#2c2a62'][n],x/w);
  r(x,y,2,124-y,q)
 }
 for(let i=0;i<420;i++){
  const x=pick(w),y=99+pick(45),a=10+pick(23);
  oval(x,y,a,a*.8,[navy,pine,ink,'#20536f'][pick(4)])
 }
 const stone=[ink,'#424875','#7287ad','#a2bfdf','#e4edfc',white];
 const copper=[ink,walnut,oak,amber,gold,sun];
 function bar(x,y,a,b,p=copper){
  box(x,y,a,b,p[1]);r(x,y,a-1,b-1,p[3]);r(x+1,y+1,a-2,1,p[4]);r(x+1,y+1,1,b-2,p[4]);
  if(a>4&&b>4)r(x+2,y+2,a-4,b-4,p[2])
 }
 function column(x,y,d,hgt){
  bar(x-d,y-hgt,d*2+1,hgt,stone);
  for(let j=-d+3;j<d;j+=4){r(x+j,y-hgt,1,hgt-8,stone[2]);r(x+j+1,y-hgt,1,hgt-8,stone[4])}
  bar(x-d-4,y-hgt,d*2+9,5);bar(x-d-4,y-8,d*2+9,8,stone);bar(x-d-6,y-5,d*2+13,5)
 }
 for(let x=0;x<w;x+=128){
  for(let j=0;j<6;j++)arc(x+64,144,64-j*2,70-j*2,[ink,slate,ivory,sky,gold,navy][j],3,PI,tau);
  column(x,175,11,54);reflection(x,176,59,36);
  if(x%384<256){
   const a=x+30+pick(64),b=145+pick(41),d=13+pick(17);
   for(let j=0;j<d;j++){
    const y=96+pick(4);
    r(a+j,y,1,b-y,river[a>>6][pick(4)+5]);
    for(let k=0;k<5;k++)r(a+j,y+pick(b-y),1,5+pick(11),[azure,mint,foam,white][pick(4)])
   }
   for(let j=0;j<18;j++)oval(a-4+pick(d+8),b-3+pick(9),4+pick(7),1+pick(4),[azure,foam,mint][pick(3)]);
   petal.falls.push([a,b,d])
  }
 }
 function water(x,y,d){
  if(x<d||x>=w-d||y<d||y>=h-d)return false;
  const j=index(x,y);return bank[j]<-d&&walk[j]<-d&&spine[j]<-d
 }
 // At the foot of the aqueduct and in gaps between the gardens, fish
 // have pools large enough to complete a turn without crossing a bridge.
 for(let i=0;i<2200;i++){
  const x=pick(w),y=212+pick(h-280);
  if(!water(x,y,31))continue;
  if(!(i%6))petal.fish.push([x,y,pick(9)+9,pick(360)]);
  else if(i%3)petal.stars.push([x,y])
 }
 // The two textures use the same distances as the collision test. Pale
 // limestone runs east. Warm timber is the local route through a garden.
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const j=index(x,y),k=y*w+x,b=bank[j],a=walk[j],d=spine[j],top=bank[j-stride*8]??-127;
  if(max(a,b,d)<-15&&top<0)continue;
  const noise=s(7*x+4*y)+.74*s(3*y-11*x)+.47*s(15*y+x*8);
  const rim=b+3*noise+pick(4);
  let colour;
  if(rim>=1){
   const green=round(3.5+noise*.85+s(x*3-y*4)*.65+pick(5)*.16);
   colour=turf[rim<3?0:rim<6?6:rim<10?5:max(2,min(6,green))];
   if(a>4)colour=path[a<7?1:a<10?2:a<12?5:pick(8)===0?3:((x>>3)^(y>>3))%4===0?5:4]
  }else if(top>=0||rim>-9){
   const edge=round(2+.75*s(x*9)+.66*s(x*23)+.6*s(x*6+y*12));
   colour=ledge[rim>-1?5:top<2&&top>=0?6:max(0,min(4,edge))]
  }
  if(a>=-6&&b<4){
   const rail=(y>>3)%5===0;
   colour=plank[a<-3&&b<-6?0:a<1?2:a<3?0:a<5?6:a<7?3:
    y%12===0?2:y%12===2?7:x%16===0?4:pick(16)===0?6:rail?4:5]
  }else if(a<9&&a>0&&b>=4&&b<12)colour=plank[6];
  if(d>=-8){
   const i=(x+((y>>4)&1)*16)%32;
   const slab= i===0||y%16===0?3:i===2||y%16===2?6:i===28&&y%16===12?9:pick(31)===0?4:5;
   const rail=d<-6?0:d<-3?1:d<0?3:d<2?0:d<4?8:d<6?7:d<8?0:d<10?4:d<12?3:0;
   colour=marble[d<13&&a<7?rail:slab]
  }
  if(colour!==undefined)pix[k]=pix[k+1]=pix[k+w]=pix[k+w+1]=colour
 }
 const pink=[ink,'#462550','#762c61','#ac3f74','#ec6790','#ff9db7','#ffcccf','#fff1e3'];
 const purple=[ink,'#353063','#533c83','#7052a6','#9b74cd','#cd94ed','#f6b7ff','#fff0ff'];
 const peach=[ink,'#632448','#9d384f','#d4525b','#ed705c','#ff9f72','#ffd39c','#fff6c9'];
 const bark=[ink,'#321f46','#4e2c51','#743854','#ac5d55','#e69a6d'];
 function petalFlower(x,y,d,p=pink){
  for(let j=0;j<5;j++){
   const z=1.255*j-.31,a=x+round(cos(z)*d),b=y+round(sin(z)*d);
   oval(a,b,d,d*.8,p[3]);oval(a,b-1,d-1,d*.68,p[5]);oval(a,b-2,d-1,d*.52,p[7])
  }
  oval(x,y,d,d*.86,p[3]);oval(x,y-1,d-1,d*.77,gold);r(x-1,y-2,2,2,sun)
 }
 function lily(x,y,d,open){
  oval(x,y+3,d+1,d*.5,sea);oval(x,y+1,d,d*.5,pine);oval(x,y,d-1,d*.47,jade);
  arc(x,y,d-2,d*.42,'#a4eca2',2,PI,1.7*PI);
  for(let j=0;j<d*.54;j++)r(x+d*.3+j,y-j*.24,2,2+j*.45,pine);
  if(!open)return;
  for(const k of [0,-1,1,-2,2,-3,3]){
   const z=d*(1.24-abs(k)*.22);
   for(let i=0;i<=12;i++){
    const t=i/12,u=x+round((k*.34)*d*t),v=y-2-round(z*t),b=round(d*.24*sin(PI*t));
    r(u-b-1,v,2*b+3,2,pink[3]);r(u-b,v,2*b+1,2,pink[i<6?4:i<10?6:7])
   }
  }
  oval(x,y-3,3,2,gold);r(x-1,y-5,3,2,sun);
  if(d>11&&d<=16){light(x,y-d,20,blush);petal.stars.push([x+1,y-d])}
 }
 function branch(x,y,u,v,width){
  line(x,y,u,v,ink,width+2);line(x,y,u,v,bark[2],width);line(x-1,y-1,u-1,v-1,bark[4],max(1,width>>2))
 }
 function blossom(x,y,d,p){
  const sway=pick(8)-4;
  oval(x,y,d,6,pine);
  for(let n=-2;n<=2;n++)branch(x,y-d*.43,x+n*d*.31,y+pick(5)-2,3+pick(3));
  for(let j=0;j<1.72*d;j++){
   const a=x+round(sway*sin(j*.15)),b=round(d*(.25-j/(12*d))+max(0,6-j*.5));
   r(a-b,y-j,2*b+1,1,ink);r(a-b+2,y-j,b*2-3,1,bark[2]);
   r(a-b+2,y-j,b,1,bark[j%13<8?3:4]);r(a-b+3,y-j,2,1,bark[5]);r(a+2,y-j,1,1,ink)
  }
  for(const a of side){
   const u=x+a*d*.7,v=y-d;
   branch(x,y-d*.57,u,v,6);branch(u,v,u+a*d*.35,v-d*.56,4);
   branch(x,y-d*.73,x+a*d*.56,y-d*1.66,6);
   for(let i=0;i<9;i++){
    const z=x+a*d*(.38+.77*random()),q=round(d*(.21+.78*random()));
    for(let j=0;j<q;j++){
     if(j<q-6||pick(4))r(z+sin(j*.14),y-d*1.62+j,1+pick(3),2,p[3+pick(4)])
    }
   }
  }
  // Dark lower lobes give the flower clusters weight, then a broken
  // line of white tips catches the light along the crown.
  for(let n=0;n<19;n++){
   const f=n%7-3;
   const u=x+(f*.31+.3*random())*d,v=y-d*(1.5+n*.038-abs(f)*.11+random()*.24),a=d*(.47+.18*random());
   for(let j=1;j<7;j++)oval(u-j*.5,v-j*1.7,a-j*.8,a*.62-j*.54,p[j]);
   for(let j=0;j<a*1.35;j++){
    const X=u+d*(random()-.5),Y=v+sin(j)*a*.12-pick(a*.46)-6;
    r(X,Y,2+pick(4),1+pick(3),p[4+pick(4)]);
    if(j%4===0){r(X+1,Y-2,2,5,p[7]);r(X-1,Y,6,1,p[7])}
   }
  }
  for(let n=0;n<d*1.5;n++){
   const u=x-d+pick(d*2),v=y+5-pick(d*.8);
   r(u,v,2+pick(3),1,p[3+pick(5)])
  }
  petal.trees.push([x,y,d])
 }
 function isle(x,y,d,p){
  oval(x,y+7,d+6,d*.55,sea);oval(x,y+5,d+3,d*.54,mint);
  oval(x,y+3,d+2,d*.53,navy);oval(x,y,d,d*.5,pine);
  oval(x,y-3,d-2,d*.44,'#43bc81');
  for(let j=0;j<d*1.2;j++){
   const a=j*.48,z=d*(.78+random()*.25),u=x+cos(a)*z,v=y+sin(a)*z*.44-4;
   r(u,v,1+pick(3),1+pick(5),turf[3+pick(5)])
  }
  blossom(x,y-5,d*.67,p);
  if(y<h-d*1.8)reflection(x,y+6+d*.55,d,d*.69)
 }
 const pads=[];
 for(let i=0;i<6200;i++){
  const x=pick(w),y=210+pick(h-245);
  if(!water(x,y,19))continue;
  if(i%4===0){
   const d=7+pick(10);lily(x,y,d,true);pads.push([x,y]);
   for(let j=0;j<2;j++)lily(x+d+j*5+pick(7),y+5+pick(9),5+pick(5),false)
  }else if(!(i%8===1))r(x,y,4+pick(5),1,mint)
 }
 // Pick some quiet water away from the walk, leaving the channels at
 // the checkpoints clear and keeping the boughs off the paving.
 const crowns=[];
 for(let i=0;i<5300;i++){
  const x=pick(w-88)+44,y=257+pick(h-300),d=25+pick(23);
  if(!water(x,y,37)||!water(x,y-d,37)||!water(x,y+d*.68,35))continue;
  if(crowns.some(t=>abs(t[0]-x)<d+t[2]+11&&abs(t[1]-y)<d+t[2]+33))continue;
  crowns.push([x,y,d])
 }
 for(let x=0;x<w;x+=42+pick(45))crowns.push([x,h-12+pick(26),42+pick(21)]);
 crowns.sort((a,b)=>a[1]-b[1]);
 for(const [x,y,d] of crowns){
  const p=x<900&&pick(3)===1?peach:x>2350&&pick(2)?purple:pink;
  isle(x,y,d,p)
 }
 // Keep the moving koi in open water, clear of overhanging branches.
 petal.fish=petal.fish.filter(([x,y])=>
  !crowns.some(([u,v,d])=>abs(x-u)<d+22&&y>v-d*2.2-18&&y<v+d*.6+22)
  &&!pads.some(([u,v])=>abs(x-u-9)<42&&abs(y-v)<29));
 // Clover, small rocks and loose petals on the two banks.
 for(let k=0;k<36000;k++){
  const x=pick(w),y=pick(h),j=index(x,y);
  if(spine[j]>-6||walk[j]>-2||bank[j]<6)continue;
  if(k%18===0){
   for(let i=-2;i<=2;i++){
    const u=x+i*3,v=y-5-pick(6);
    line(x,y,u,v,turf[1],3);line(x,y,u,v,turf[6]);
    if(i%2===0)petalFlower(u,v,2)
   }
  }else if(k%9===0){
   const d=3+pick(5);
   oval(x,y,d,3,navy);oval(x-1,y-1,d-1,3,slate);
   r(x-d+2,y-4,d,2,ivory)
  }else{
   r(x,y,3,2,turf[2+pick(6)]);r(x+1,y-2,1,3,turf[4+pick(4)]);
   if(k%5===0)r(x+2,y-3,3,2,pink[4+pick(4)])
  }
 }
 // A line of paired prints runs between the rivals. Each pair leaves one
 // hand-sized and one very small flower at the turn towards its garden.
 function paw(x,y,d,k){
  oval(x,y,d,d*.68,k);
  for(let i=-1;i<=1;i++)oval(x+d*1.05*i,y-d*1.55+abs(i)*d*.4,d*.4,d*.47,k)
 }
 function lantern(x,y,d,k=coral){
  oval(x,y,d+1,d+3,ink);oval(x,y,d,d+2,mulberry);oval(x-1,y,d-1,d+1,k);
  oval(x-2,y,d-3,d,sun);r(x-2,y-d,1,2*d+1,pale);
  for(const j of side){
   r(x-d+1,y+j*(d+1)-1,2*d-1,3,ink);r(x-d+2,y+j*(d+1),2*d-3,1,gold)
  }
  r(x-1,y+d+3,3,4,brick);r(x,y+d+3,1,3,gold);light(x,y,4*d,k)
 }
 function roof(x,y,d,k){
  // Raised eaves, bronze ribs and a little copper finial.
  for(let j=0;j<16;j++){
   const w=round(d*(.32+.68*(j/15)**1.55));
   for(let i=-w;i<=w;i++){
    const z=round(3*(i/w)**6);
    r(x+i,y+j-z,1,5,ink);r(x+i,y+j-z,1,3,k[2]);
    r(x+i,y+j-z,1,1,i%6===0?k[1]:i%6===1?k[5]:j%4===0?k[3]:k[4])
   }
  }
  for(const j of side){
   line(x+j*d,y+10,x+j*d*.85,y+16,gold,2);
   line(x+j*d*.85,y+16,x,y+16,gold,2);
   r(x+j*d-1,y+8,3,4,sun);
   lantern(x+j*(d-7),y+24,4)
  }
  bar(x-d*.33,y-3,round(2*d*.33)+1,4);
  oval(x,y-7,4,5,ink);oval(x,y-7,3,4,gold);spark(x,y-9,3,sun)
 }
 function basin(x,y,a,b){
  for(const [d,k] of [[5,ink],[4,slate],[3,ivory],[1,navy],[0,sea],[-2,lake],[-4,jade]])oval(x,y,a+d,b+d,k);
  for(let i=0;i<45;i++){
   const z=random()*tau,f=random();
   r(x+cos(z)*f*(a-4),y+sin(z)*f*(b-2),pick(6)+2,1,[azure,mint,lake][pick(3)])
  }
 }
 function bell(x,y,d,green){
  const p=green?[ink,navy,pine,jade,mint,foam]:copper;
  arc(x,y-d,d*.28,d*.43,ink,4);arc(x,y-d,d*.28,d*.43,gold,2);
  for(let i=-d;i<=d;i++){
   const a=round(d*(i<0?.86*sqrt(1-(i/d)**2):.86+.3*(i/d)**4));
   r(x-a-1,y+i,2*a+3,2,ink);
   r(x-a,y+i,2*a+1,1,p[1]);r(x-a,y+i,round(a*1.55),1,p[2]);
   r(x-a+1,y+i,a,1,p[3]);r(x-round(a*.66),y+i,round(a*.31),1,p[4])
  }
  for(const i of [-.51,.63,1])bar(x-d*(i===1?1.21:.93),y+i*d-1,round(d*(i===1?2.42:1.86))+1,2);
  oval(x,y+d+3,d*.26,d*.22,ink);oval(x,y+d+3,d*.18,d*.16,sun);
  if(green)petalFlower(x,y,4,peach)
 }
 const ocean=[ink,navy,'#16496a','#186886','#2799a1','#44d1bb','#86ffe4',foam];
 for(let x=7;x<=248;x++){
  const u=px(x),y=py(route(x)),n=(x-7)%26;
  if(n>=11&&n<=15)continue;
  for(const a of side){
   const v=y+a*(14+2*(x%2)),k=a>0?'#9f78af':'#d88990';
   if(n===4)petalFlower(u,v,3,a>0?purple:pink);
   else paw(u,v,a>0?2:3,k)
  }
  if(n!==7&&n!==18)continue;
  for(const a of side){
   const v=y+a*39;
   if(walk[index(u,v)]>-13)continue;
   bar(u-3,v-16,7,17,stone);bar(u-6,v-4,13,4);
   lantern(u,v-20,5,a>0?blush:gold)
  }
 }
 for(let n=0;n<9;n++){
  const u=20+n*26,x=px(u),y=py(route(u));
  for(const [z,k] of [[23,ink],[22,brick],[20,gold],[18,navy],[15,violet]])oval(x,y,z,z*.58,k);
  for(let j=-1;j<=1;j++)line(x+j*5-2,y+5,x+j*5+2,y-5,j?blush:sun,3)
 }
 // The same roof and green cross identify every rest pavilion.
 for(const [n,[i,j]] of inns.entries()){
  const x=px(i),y=py(j),p=[ocean,purple,pink][n%3];
  oval(x,y-5,34,8,pine);
  bar(x-24,y-13,49,8,stone);
  box(x-19,y-38,39,24,walnut);box(x-10,y-35,21,22,p[2]);
  for(const m of side){
   box(x+m*15-4,y-33,8,14,gold);
   r(x+m*15,y-33,1,14,oak);r(x+m*15-4,y-26,8,1,oak);
   bar(x+m*22-2,y-39,5,26);petalFlower(x+m*26,y-9,3,p)
  }
  roof(x,y-57,34,p);
  oval(x,y-30,11,11,ink);oval(x,y-30,10,10,gold);oval(x,y-30,9,9,white);
  r(x-2,y-37,5,15,pine);r(x-7,y-32,15,5,pine);r(x-1,y-37,3,14,jade);r(x-7,y-31,14,3,jade);
  petal.marks.push([x,y-9,n])
 }
 // The old ferry crossings are now individual workshops.
 for(const [n,[i,j]] of sites.entries()){
  const x=px(i),y=py(j);
  oval(x,y-8,47,12,pine);oval(x,y-11,45,12,ink);
  oval(x,y-13,44,11,slate);oval(x,y-15,44,11,ivory);
  bar(x-38,y-21,77,9,stone);bar(x-24,y-15,49,6,stone);
  for(const a of side)petalFlower(x+a*34,y-14,4,n%2?purple:pink);
  if(n===0||n===4){
   for(const a of side){
    const u=x+a*31;
    if(n===0)bar(u-4,y-75,9,54);else column(u,y-20,4,44);
    bar(u-7,y-31,15,5);bar(u-7,y-24,15,4)
   }
   if(n===0){
    bar(x-43,y-73,87,8);bar(x-38,y-61,77,5);
    for(const a of side){
     line(x,y-74,x+a*40,y-78,ink,6);line(x,y-74,x+a*40,y-78,brick,4);
     line(x+a*40,y-78,x+a*45,y-83,gold,3);lantern(x+a*39,y-50,5)
    }
    for(let j=-1;j<=1;j++){
     const u=x+18*j,v=y-38-abs(j)*3;
     r(u-1,y-56,3,13,walnut);bell(u,v,j===0?10:6,false)
    }
    petalFlower(x,y-69,5)
   }else{
    bar(x-35,y-66,71,5);roof(x,y-80,46,ocean);bell(x,y-42,16,true)
   }
  }
  if(n===1){
   basin(x,y-47,36,28);
   for(const a of side){
    for(let j=0;j<4;j++){
     const u=x+a*(16+j%2*6),v=y-65+13*j;
     oval(u,v+1,8,6,navy);oval(u,v,8,5,a>0?lilac:shell);
     paw(u,v+2,a>0?2:3,a>0?violet:brick)
    }
   }
   for(let j=-1;j<=1;j++)lily(x,y-47+j*17,7,j===0)
  }
  if(n===2){
   basin(x,y-40,33,20);
   for(const m of side){
    const a=x+17*m,b=y-40-5*m;
    for(let j=-1;j<=1;j++)line(a-m*5,b,a-m*14,b+5*j,gold,3);
    oval(a,b,10,6,navy);oval(a,b-1,9,5,white);
    oval(a+m*4,b-2,4,4,coral);oval(a-3*m,b,3,3,brick);
    r(a+m*7-1,b-2,2,2,ink);r(a+m*3,b-4,2,2,pale);
    column(x+m*36,y-28,3,44)
   }
   for(let k=-2;k<=2;k++)bar(x+11*k-1,y-66,3,20);
   bar(x-40,y-69,81,6);bar(x-27,y-51,55,4);
   for(let j=0;j<8;j++)line(x,y-64,x+10*cos(j*PI/4),y-64+10*sin(j*PI/4),walnut,2);
   arc(x,y-64,10,10,ink,4);arc(x,y-64,10,10,gold,2);spark(x,y-64,4,sun)
  }
  if(n===3){
   basin(x,y-34,37,11);
   for(const a of side){lily(x+30*a,y-35,10,true);lantern(x+37*a,y-65,5,blush)}
   lily(x,y-36,30,false);
   for(const p of [0,-2,2,-1,1]){
    const k=abs(p);
    for(let i=0;i<36;i++){
     const u=x+round(i*p*.43),v=y-39-i+k*4,d=round((1-abs(1-i/18))*11);
     r(u-d-1,v-1,d*2+3,2,mulberry);r(u-d,v,d*2+1,1,i<12?pink[4]:pink[5]);
     r(u,v,d+1,1,i<12?pink[5]:i<22?pink[6]:pink[7])
    }
   }
   oval(x,y-38,6,3,gold);spark(x,y-41,3,sun);spark(x,y-80,3,sun)
  }
  if(n===5){
   for(const a of side){
    line(x+11*a,y-47,x+29*a,y-17,ink,7);line(x+11*a,y-47,x+29*a,y-17,amber,4)
   }
   bar(x-13,y-78,26,9);box(x-34,y-70,69,38,navy);bar(x-34,y-70,69,7);bar(x-34,y-37,69,6);
   box(x-29,y-59,11,7,white);box(x+21,y-59,9,5,brick);
   for(let i=-2;i<=2;i++)r(x+22,y-45+i*2,7,1,slate);
   for(const [d,k] of [[21,ink],[20,ivory],[18,slate],[16,ink],[14,violet],[12,sea],[9,navy]])oval(x,y-51,d,d,k);
   arc(x,y-51,13,13,azure,3,PI,PI*1.6);spark(x-5,y-56,5,white);light(x,y-51,31,azure)
  }
  if(n===6){
   for(const a of side){
    for(let k=0;k<15;k++){
     const u=x+a*(12+pick(33)),v=y-45-pick(31);
     line(x+25*a,y-21,u,v,pine,3);line(x+25*a,y-21,u-1,v,mint);
     oval(u,v-4,3,8,walnut);oval(u-1,v-5,2,6,amber);r(u-2,v-10,1,7,gold)
    }
   }
   arc(x,y-43,25,27,ink,7,PI,tau);arc(x,y-43,25,27,gold,4,PI,tau);
   oval(x,y-43,29,12,ink);oval(x,y-44,26,10,blush);oval(x,y-42,24,8,shell);
   for(let j=0;j<21;j++){
    const d=30-round((j/21)**2*14);
    r(x-d-1,y-43+j,2*d+3,2,ink);r(x-d,y-43+j,d*2+1,1,walnut);
    for(let i=-d+1;i<=d-6;i+=6)r(x+i,y-43+j,5,1,(j>>2)%2?j%4===0?gold:amber:j%4===0?amber:oak)
   }
   petalFlower(x,y-36,5);petalFlower(x,y-70,4,peach)
  }
  if(n===7){
   for(const a of side){
    bar(x+35*a-3,y-72,7,52);bar(x+35*a-6,y-75,13,5);
    line(x,y-60,x+a*35,y-72,ink,3);line(x,y-60,x+a*35,y-72,gold);
    lantern(x+a*35,y-76,5);lantern(x+20*a,y-52,7,blush);lantern(x+30*a,y-38,5,mint)
   }
   lantern(x,y-44,12);petalFlower(x,y-44,4)
  }
  if(n===8){
   for(const a of side){
    column(x+a*33,y-20,4,30);
    for(let j=0;j<6;j++)bar(x+a*(4+j*5)-2,y-35-j,5,14);
   }
   for(const [d,k] of [[27,ink],[26,gold],[24,slate],[22,navy],[20,lake],[19,azure],[18,sea]])oval(x,y-56,d,d,k);
   oval(x,y-56,14,14,foam);oval(x+6,y-60,14,14,sea);spark(x+8,y-58,5,sun);
   for(let j=0;j<3;j++)line(x-14+j*5,y-46,x+3+j*5,y-67,'#a0f3fd',j===1?3:1);
   light(x,y-56,33,azure)
  }
  if(n===9){
   basin(x,y-30,37,9);
   bar(x-1,y-78,3,43);
   for(const a of side){
    for(let j=0;j<29;j++){
     const u=x+2*a,v=y-73+j+3*a;
     const d=round(j*.81+3);
     r(a>0?u-1:u-d-1,v,d+3,2,ink);r(a>0?u:u-d,v,d+1,1,a===1?ivory:blush);
     r(a>0?u:u-d,v,round(d*.3),1,a===1?white:coral)
    }
    for(let j=0;j<16;j++){
     const w=36-j,v=y-45+j;
     r(a>0?x:x-w-2,v,w+2,2,ink);r(a>0?x:x-w,v,w,1,j===0?ink:a>0?lilac:white);
     line(x,v,x+a*j*1.23,v,a>0?shell:sky)
    }
   }
   petalFlower(x,y-80,4);paw(x-8,y-49,4,mulberry);paw(x+8,y-49,3,violet);
   light(x,y-45,24,sun)
  }
  oval(x,y-9,9,9,ink);oval(x,y-9,8,8,gold);oval(x,y-9,7,7,navy);petal.lamps.push([x,y-9,n])
 }
 for(const [x,y,d] of [[px(4),py(route(4)),-1],[px(251),py(route(251)),1],[px(post.x),py(post.y),0]]){
  oval(x,y,14,4,navy);bar(x-4,y-24,9,25);bar(x-18,y-36,37,21);
  if(d){
   box(x-14,y-32,29,13,navy);r(x-10,y-27,21,3,mint);
   for(let j=0;j<=5;j++)r(x+d*(6+j),y-31+j,2,11-j*2,white);
   lantern(x-17*d,y-26,5)
  }else{
   box(x-14,y-33,29,14,pale);
   for(let j=0;j<3;j++)r(x-11,y-31+j*4,14-j*2,2,oak);
   petalFlower(x+7,y-25,3)
  }
 }
 c.putImageData(image,0,0);
 for(const [x,y,a,k] of lamplight){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+'84');g.addColorStop(.46,k+'35');g.addColorStop(1,k+'00');
  c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return cv
 }
 return {i:13,W,H,get cv(){return chartImage??=paintMoonpetalChart()},blocked,post,decor:[],surf:[],glints:[],vents:[],falls:[],petal,bank,walk,spine,sites,inns,roadY:route,pearls:moonpetalWay.pearls,
  at:(field,x,z)=>x<0||x>=W||z<0||z>=H?-127:field[index(px(x),py(z))]}
}
function drawPetalLand(c,t){
 const {round,sin,cos,PI}=Math,a=world.petal,r=pencil(c);
 const left=cameraX-72,right=cameraX+surface.width+72,top=cameraY-64,bottom=cameraY+surface.height+130;
 const visible=(x,y)=>x>=left&&x<right&&y>=top&&y<bottom;
 const ink='#141434',gold='#ffbe50',white='#fffbe8',mint='#8cfff4',blush='#ff9bbf';
 if(reduced)t=0;
 for(const [x,y,d] of a.falls)if(visible(x,y)){
  for(let i=0;i<18;i++){
   const u=x+((11*i)%d),v=99+(t*.08+17*i)%(y-105);
   r(u,v,1+i%2,4+i%4,i%2?mint:white)
  }
  for(let j=-4;j<=4;j++){
   const f=(t/900+(j+4)*.27)%1;
   r(x+d/2+j*(d*.1+f*3),y-56*f*(1-f),2,2,white)
  }
 }
 for(const [x,y] of a.stars)if(visible(x,y)){
  const z=sin(t/490+x+y*.04);
  if(z>.62){
   const d=round((z-.62)*9);
   r(x-d,y,2*d+1,1,white);r(x,y-d,1,2*d+1,mint)
  }
 }
 for(const [x,y,d,j] of a.fish)if(visible(x,y)){
  const f=t/2700+j,u=x+sin(f)*d,v=y+cos(f)*d*.71;
  const dx=cos(f),dy=-sin(f)*.71;
  for(let k=0;k<10;k++){
   const tail=sin(t/180+j+k*.4)*k*.28,b=k<2?2:k<6?1:k===9?2:0;
   const xx=u-k*dx+dy*tail,yy=v-k*dy-dx*tail;
   r(xx-b,yy-b,2*b+1,2*b+1,k===1||k===5?white:j%2?gold:blush)
  }
  r(u+dx,v+dy,1,1,ink)
 }
 for(const [x,y,d] of a.trees)if(visible(x,y)){
  for(let i=0;i<5;i++){
   const f=(t/3400+x*.03+i*.2)%1,u=x+d*sin(i*7+x)+sin(f*9+i)*8,v=y+d*(f*2.33-1.75);
   r(u,v,2+round(sin(f*12)),2,i%2?blush:white)
  }
 }
 const state=progress.roads.petal;
 for(const [x,y,n] of a.lamps)if(visible(x,y)){
  if(n<state.step){
   for(let i=0;i<4;i++)r(x-4+i,y-1+i,2,2,mint);
   for(let i=0;i<6;i++)r(x-1+i,y+2-i,2,2,mint)
  }else if(n===state.step){
   const d=5+round(sin(t/380)*2);
   r(x-d,y,d*2+1,1,gold);r(x,y-d,1,d*2+1,gold);r(x-1,y-1,3,3,white)
  }else r(x-1,y-1,3,3,blush)
 }
 for(const [x,y,n] of a.marks)if(visible(x,y)){
  const k=state.halts.includes(n)?mint:gold;
  for(const d of [-1,1]){r(x+d*17-4,y-3,9,7,ink);r(x+d*17-2,y-1,5,3,k)}
 }
}
