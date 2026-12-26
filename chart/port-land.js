'use strict';
// Duskport's twin working harbours. The clock, lighthouse, ferry and approach
// remain a single plate shared with the film. Only the two ends of each street
// are extended, so the old quay and the two braziers still line up in both tides.
const portDX=40,portDY=0;
function buildPortLand(lit=false){
 const W=137,H=62,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {min,max,floor,round,sin,cos,sqrt,abs,PI}=Math;
 const rand=prng(811321),n=a=>floor(rand()*a),pick=a=>a[n(a.length)];
 const core=buildDuskport(lit),free=new Uint8Array(W*H),blocked=new Set();
 const surf=[],glow=[],steam=[],birds=[],bells=[],flags=[];
 const ink='#101533',night='#22204a',grape='#473464',dusk='#735188',mist='#b29ed1',snow='#e4e3f6',
  plum='#5d3472',wine='#942f57',red='#e44a53',coral='#ff8969',orange='#fe9444',gold='#ffcf68',
  cream='#fff3ae',white='#fffbe1',coal='#322044',oak='#633453',rust='#99505a',wood='#bf6e52',sand='#ebaa68',
  navy='#142857',indigo='#243e72',blue='#376a9a',lagoon='#0b506b',aqua='#188e9d',mint='#61e9db',foam='#cbfff2';
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),colours=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function colour(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;
  return colours[k]=word[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),m=min(w,round(x+a)),end=min(h,round(y+b));
  if(l>=m)return;
  const v=colours[k]??colour(k);
  for(let j=max(0,round(y));j<end;j++)pixels.fill(v,j*w+l,j*w+m)
 }
 function frame(x,y,a,b,k,o=ink){r(x-1,y-1,a+2,b+2,o);r(x,y,a,b,k)}
 function oval(x,y,a,b,k){
  for(let i=-b;i<=b;i++){
   const u=round(a*sqrt(1-i*i/((b+.25)**2)));
   r(x-u,y+i,u*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,d=1){
  const count=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=count;j++)r(x+(u-x)*j/count,y+(v-y)*j/count,d,d,k)
 }
 function light(x,y,a=25,k='#ffb23d73'){glow.push([x,y,a,k])}
 function mark(a,b,z,f,value=1){
  for(let j=b;j<=f;j++)free.fill(value,j*W+a,j*W+z+1)
 }
 function shadow(x,y,a,b){oval(x,y,a,b,night);r(x-a*.7,y+b,a*1.4,1,grape)}
 function wake(x,y,width){
  oval(x,y+3,width+6,5,navy);oval(x,y+1,width+3,4,aqua);
  for(let i=0;i<width/3;i++)r(x-width+n(width*2),y+3+n(6),4+n(7),1,pick([aqua,mint,indigo,foam]));
  surf.push([x-width*.6,y+6,n(28)],[x+width*.4,y+5,n(23)])
 }
 function reflection(x,y,len,warm=true){
  const tint=warm?['#754f76','#b36b78',orange,gold,cream]:['#216481','#197c90',aqua,'#40c7cb',mint];
  for(let k=1;k<len;k+=2+n(3)){
   const u=x+n(16)-8+3*sin(y+k*.25),a=1+n(7)+round((1-k/len)*8);
   r(u-a,y+k,a*2,1+n(2),pick(tint));
   if(n(2))r(u-2,y+k,3+n(5),1,tint[3+n(2)]);
   if(!n(6))surf.push([u,y+k,n(21)])
  }
 }
 // Carry the dusk sky and distant shore around the city. Match the water
 // bands to the original plate, darkening into the open strait to the south.
 for(let y=0;y<113;y++)r(0,y,w,1,[night,'#32295c','#493471','#604882','#87538b','#b5698e','#ef857f'][min(6,floor(y/15))]);
 for(let a=0;a<365;a++){
  const x=n(w),y=n(76);r(x,y,1,1,snow);
  if(!n(16)){r(x-2,y,5,1,cream);r(x,y-2,1,5,cream)}
 }
 for(let a=0;a<130;a++){
  const x=n(w),y=48+n(45);r(x,y,23+n(74),1+n(2),y>77?coral:dusk)
 }
 for(let j=0;j<3;j++)for(let x=0;x<w;x+=7){
  const k=round(12+sin(x*.016+j)*7+sin(x*.037)*6+n(10)),y=98+j*7,tone=[dusk,grape,night][j];
  r(x,y-k,9,k+1,tone);
  if(!n(7))line(x,y-k-12,x,y-k,tone,2);
  for(let p=0;p<k/4;p++)if(!n(3))r(x+n(7),y-3-p*4,2,1,j===2?gold:mist)
 }
 for(let y=113;y<h;y++)r(0,y,w,1,y<121?blue:y<139?'#495684':y<169?indigo:y<284?navy:y<388?lagoon:y<584?'#123f65':y<800?'#113357':y<891?'#122e57':'#142858');
 for(let j=0;j<23400;j++){
  const x=n(w),y=114+n(h-114);
  r(x,y,2+n(15),1+n(2),pick([indigo,lagoon,navy,'#176887','#154772']));
  if(!n(27))r(x+1,y,4,1,aqua)
 }
 for(let x=0;x<w;x+=13+n(43)){
  if(x<620||x>1570)reflection(x,113,22+n(39),!!n(2))
 }
 for(let k=0;k<26;k++)reflection(64+n(w-128),881+n(73),36+n(72),!n(4));
 // The source canvas is needed only during the bake. Retain the small
 // animation descriptors for the clock, lens, brazier and bottle overlays.
 const source=new Uint32Array(core.cv.getContext('2d').getImageData(0,0,core.cv.width,core.cv.height).data.buffer);
 const stride=core.W*16;
 for(let j=0;j<core.H*16;j++)pixels.set(source.subarray(j*stride,(j+1)*stride),(j+portDY*16)*w+portDX*16);
 for(let j=0;j<core.H;j++)for(let i=0;i<core.W;i++)if(!core.blocked.has(i+','+j))free[(j+portDY)*W+i+portDX]=1;

 // Stone cutwaters, redwood decks and causeways. All dimensions are tile
 // bounds, inclusive, and the same calls open the corresponding walk mask.
 function quay(a,b,z,f){
  mark(a,b,z,f);
  const x=a*16,y=b*16,u=(z+1)*16,v=(f+1)*16;
  r(x-4,v,u-x+8,24,navy);r(x-2,v+19,u-x+4,3,aqua);
  for(let i=x;i<u-8;i+=3+n(9))r(i,v+21+n(6),3+n(9),1,n(2)?mint:blue);
  frame(x,v,u-x,19,ink);
  for(let j=0;j<3;j++)for(let i=x+5*(j%2);i<u-8;i+=12){
   r(i,v+j*6,11,5,pick([night,grape,indigo]));r(i+1,v+j*6,8,1,blue)
  }
  for(let i=x+6;i<u-3;i+=33){
   frame(i,v,7,19,ink);r(i,v,2,16,grape);
   for(let j=0;j<6;j++)r(i+n(7),v+n(7),1,n(10),n(2)?lagoon:aqua)
  }
  frame(x,y,u-x,v-y,indigo);
  for(let j=y;j<v;j+=8)for(let i=x+5*(j/8%2);i<u;i+=16){
   r(i,j,min(15,u-i),7,pick(['#546493','#586995','#536895','#5a70a0']));
   r(i+1,j+1,min(11,u-i-1),1,'#7587ad');r(i+2+n(7),j+5,2+n(3),1,'#465486')
  }
  r(x,y,u-x,2,mist);r(x,y,2,v-y,blue);r(u-3,y,3,v-y,night);
  frame(x,v-5,u-x,5,grape);r(x,v-5,u-x,2,mist);
  for(let i=x+4;i<u;i+=12)r(i,v-5,1,4,night)
 }
 function pier(a,b,z,f,stair=false){
  mark(a,b,z,f);
  const x=a*16,y=b*16,u=(z-a+1)*16,v=(f-b+1)*16,across=u>v;
  const len=across?u:v,span=across?v:u;
  const plank=(i,j,d,e,k)=>across?r(x+i,y+j,d,e,k):r(x+j,y+i,e,d,k);
  frame(x,y+3,u,v+4,ink);frame(x,y,u,v,coal);
  for(let i=0;i<len;i+=8){
   plank(i,0,7,span,stair?grape:pick([oak,rust,'#97525c']));
   plank(i,1,stair?3:2,span-2,stair?'#7a83a9':wood);
   plank(i,4,1,span*.36,stair?mist:sand);plank(i+3,span-7,2,2,coal);
   plank(i+3,6,1,1,night);plank(i+5,span-4,1,1,stair?mist:sand)
  }
  for(const j of [0,span-2]){plank(0,j,len,2,stair?indigo:oak);plank(0,j,len,1,stair?mist:sand)}
  for(let i=3;i<=len-2;i+=24)for(const s of [0,1]){
   const p=x+(across?i:s*u),q=y+(across?s*v:i);
   frame(p-3,q-6,6,12,oak);r(p-2,q-6,2,9,wood);oval(p,q-6,4,2,coal);oval(p,q-7,3,1,sand)
  }
 }
 function lamp(x,y,marine=false){
  oval(x,y,6,7,ink);oval(x,y,5,6,marine?aqua:red);oval(x,y,4,6,marine?mint:gold);
  r(x-1,y-5,3,10,white);r(x-4,y-7,9,2,oak);r(x-4,y+6,9,2,oak);
  r(x,y+8,1,3,coral);light(x,y,25,marine?'#55fad77c':'#ffb13f92')
 }
 function post(i,j,marine=false){
  const x=px(i),y=py(j)-2;mark(i,j,i,j,0);shadow(x,y,8,3);
  frame(x-2,y-38,4,37,oak);r(x-1,y-37,1,32,sand);frame(x-4,y-6,8,5,night);
  frame(x-7,y-38,14,4,indigo);r(x-6,y-37,12,1,gold);lamp(x,y-28,marine)
 }
 function festoon(x,y,len,drop,water=false){
  for(let i=0;i<len;i++)r(x+i,y+drop*sin(i*PI/len),1,2,coal);
  const count=floor(len/17);
  for(let j=1;j<count;j++){
   const u=x+len*j/count,v=y+drop*sin(j*PI/count);
   if(j%2)lamp(u,v+7,water);
   else for(let k=0;k<9;k++)r(u-5+k/2,v+2+k,10-k,1,[red,cream,mint][j%3])
  }
 }
 function crate(i,j,rope=false){
  const x=px(i),y=py(j)-2;
  mark(i,j,i,j,0);shadow(x,y,9,3);
  frame(x-7,y-13,14,13,oak);frame(x-6,y-15,12,3,wood);
  for(let k=0;k<3;k++)r(x-6+4*k,y-11,3,10,wood);
  for(const s of [-1,1])line(x-s*6,y-11,x+s*6,y-1,s<0?sand:rust,2);
  if(rope)for(let q=4;q>0;q--){
   oval(x,y-17,q+2,q,n(2)?sand:gold);oval(x,y-17,q+1,q-1,rust)
  }
 }
 function cask(i,j){
  const x=px(i),y=py(j)-2;
  mark(i,j,i,j,0);shadow(x,y,10,3);frame(x-7,y-16,14,16,rust);
  r(x-6,y-15,3,14,wood);r(x-4,y-14,1,14,sand);r(x+3,y-14,3,14,oak);
  for(const v of [y-12,y-4]){r(x-7,v,14,2,night);r(x-5,v,4,1,mist)}
  oval(x,y-16,8,4,coal);oval(x,y-16,7,3,sand);oval(x,y-16,5,2,oak)
 }
 // Tin sheds and the volunteer lifeboat house share their salt-weathered
 // timber frames, but use different roofs, doors and signals.
 function windowPane(x,y,w,h){
  frame(x-1,y-1,w+2,h+2,oak);r(x,y,w,h,orange);r(x+1,y+1,w-2,h-3,gold);
  r(x+2,y+3,w-4,h-5,cream);r(x+floor(w/2),y,1,h,rust);r(x,y+5,w,1,oak);
  r(x-2,y+h+2,w+4,2,sand);light(x+w/2,y+h/2,19)
 }
 function ring(x,y){
  for(const [a,k] of [[9,ink],[8,red],[5,white],[4,night]])oval(x,y,a,a,k);
  for(let s of [-1,1]){r(x-2,y+s*7-1,5,3,cream);r(x+s*7-1,y-2,3,5,cream)}
 }
 function shed(i,j,style=0,wide=2){
  const x=px(i),y=j*16-2,m=wide*16+5,b=y-46,k=[[navy,lagoon,aqua,mint],[oak,wine,red,coral],[night,plum,dusk,mist]][style];
  mark(i-wide,j-3,i+wide,j-1,0);
  shadow(x,y,m+4,6);frame(x-m,b,2*m,46,oak);
  for(let a=-m+4;a<m-3;a+=5){
   r(x+a,b,4,42,n(3)?rust:wood);r(x+a,b,1,41,sand)
  }
  for(let u of [x-m+1,x+m-6,x-14,x+10]){r(u,b,5,44,coal);r(u+1,b+3,1,39,sand)}
  for(let s of [-1,1]){
   windowPane(x+s*(m-11)-6,b+14,12,16);lamp(x+s*(m-5),b+35,style===0)
  }
  frame(x-10,y-29,20,28,indigo);
  for(let u=-9;u<=6;u+=4)r(x+u,y-28,3,26,style===1?red:blue);
  r(x,y-28,1,27,night);r(x-9,y-14,18,1,night);r(x-4,y-11,8,2,cream);
  frame(x-m+8,b-38,10,33,rust);frame(x-m+6,b-38,14,5,k[0]);r(x-m+8,b-37,10,1,snow);
  if(lit)steam.push([x-m+12,b-39]);
  for(let q=0;q<29;q++){
   const a=m-8+round(q*.52),v=b-24+q;
   r(x-a-1,v,2*a+2,2,ink);r(x-a,v,2*a,1,k[q%5===0?3:q%5===4?0:2]);
   for(let u=-a+5;u<a-3;u+=9)r(x+u,v,1,1,k[q%5===0?2:1])
  }
  frame(x-m-7,b+4,2*m+14,4,k[0]);r(x-m-6,b+4,2*m+12,1,sand);
  frame(x-12,b-10,24,24,k[0]);
  for(let p=0;p<18;p++){r(x-p,b-25+p,p*2+1,2,ink);if(p>2)r(x-p+2,b-25+p,p*2-3,1,k[2])}
  windowPane(x-6,b-12,12,12);
  if(style===1)ring(x,b+10);
  else{oval(x,b+11,7,5,k[1]);r(x-3,b+10,7,2,gold);r(x,b+8,1,6,cream)}
 }
 function stall(i,j,product){
  const x=px(i),y=j*16-2;
  mark(i-2,j-2,i+2,j-1,0);
  const k=[red,aqua,plum,blue][product];
  shadow(x,y,39,5);frame(x-34,y-36,68,34,oak);r(x-31,y-35,62,25,coal);
  for(const s of [-1,1]){
   frame(x+32*s-2,y-45,5,43,wood);r(x+32*s-1,y-43,2,40,sand);
   lamp(x+29*s,y-19,product===2)
  }
  for(let u=-35;u<35;u+=10){
   const tone=u%20===5||u%20===-15?cream:k;
   frame(x+u,y-41,10,14,tone);r(x+u,y-38,10,2,tone===cream?white:coral);
   oval(x+u+5,y-27,5,3,tone)
  }
  frame(x-34,y-45,68,4,wood);r(x-32,y-45,64,1,gold);
  frame(x-34,y-10,68,10,oak);r(x-34,y-10,68,3,sand);
  for(let u=-31;u<31;u+=8)r(x+u,y-7,7,6,rust);
  if(!product){
   frame(x-17,y-18,35,8,blue);oval(x,y-18,18,4,night);
   oval(x,y-18,14,3,snow);oval(x,y-18,12,2,orange);
   for(let p=-1;p<=1;p++)r(x+5*p,y-19,3,1,p?cream:mint);
   line(x+8,y-18,x+16,y-32,sand,2);steam.push([x,y-20]);
   // A little hanging sign with a steaming bowl.
   frame(x-13,y-59,26,20,red);r(x-12,y-58,24,1,cream);
   for(let q=0;q<6;q++)r(x-8+q,y-49+q,17-q*2,1,cream);
   for(const u of [-4,0,4])line(x+u,y-51,x+u+1,y-55,white)
  }else for(let u=-18;u<=18;u+=9){
   if(product===1){oval(x+u,y-14,4,4,n(2)?orange:red);r(x+u-2,y-17,2,1,cream);r(x+u,y-20,4,3,mint)}
   if(product===2){frame(x+u-3,y-18,6,8,aqua);frame(x+u-1,y-22,3,5,mint);r(x+u-2,y-16,2,3,foam)}
   if(product===3){oval(x+u,y-15,4,3,blue);r(x+u-3,y-15,7,1,mint);r(x+u+1,y-16,1,1,snow);r(x+u-3,y-12,5,1,snow)}
  }
 }
 // Small patches of sea holly grow in old quarter casks.
 function flowers(i,j){
  cask(i,j);
  const x=px(i),y=py(j)-20;
  for(let q=-4;q<=4;q++){
   const u=x+q*3,v=y-3-n(11);
   line(x,y,u,v,lagoon,3);line(x,y,u,v,aqua,1);
   if(q%2===0){oval(u,v,3,3,wine);r(u-2,v-2,4,3,coral);r(u,v-2,1,2,cream)}
   else r(u,v,3,2,mint)
  }
 }
 // The two pilot schools use this brass anchor for their practice grounds.
 function medallion(i,j){
  const x=px(i),y=py(j)-3;
  for(const [a,b,k] of [[35,23,grape],[33,21,sand],[31,19,night],[29,17,blue],[27,15,lagoon]])oval(x,y,a,b,k);
  for(let n=0;n<12;n++){
   const t=n*PI/6;
   r(x-1+25*cos(t),y-1+14*sin(t),3,2,n%3?mint:cream)
  }
  oval(x,y-8,4,3,gold);oval(x,y-8,2,1,blue);
  r(x-1,y-6,3,16,sand);r(x-7,y-4,15,2,cream);
  for(const s of [-1,1]){
   line(x,y+8,x+s*12,y+2,gold,2);r(x+s*12-2,y+1,5,2,cream)
  }
 }
 // A riveted air bell hangs from an old cast-iron hand winch.
 function salvage(i,j){
  const x=px(i),y=j*16-4;
  mark(i-3,j-5,i+3,j-1,0);shadow(x,y,49,6);
  for(let s of [-1,1]){
   const u=x+40*s;
   frame(u-5,y-80,10,80,oak);r(u-4,y-78,4,77,wood);r(u-3,y-74,1,69,sand);
   for(let k=0;k<4;k++){frame(u-6,y-67+k*19,12,5,indigo);r(u-4,y-66+k*19,3,2,mist)}
   line(u-2,y-46,u-26*s,y-75,ink,6);line(u,y-46,u-26*s,y-75,wood,3);
   frame(u-9,y-6,18,6,grape);r(u-7,y-6,14,2,gold);lamp(u,y-86)
  }
  frame(x-51,y-80,102,8,oak);r(x-50,y-80,100,2,sand);r(x-44,y-76,72,2,wood);
  line(x-37,y-73,x,y-84,ink,3);line(x-37,y-70,x,y-81,sand);
  for(let p=-36;p<=0;p+=4)r(x+p,y-84-p*.3,3,2,mist);
  for(const [a,k] of [[10,ink],[8,sand],[6,rust],[3,night]])oval(x,y-78,a,a,k);
  for(let q=0;q<6;q++){
   oval(x,y-67+q*4,3,4,night);oval(x,y-67+q*4,2,3,gold);r(x-1,y-68+q*4,3,4,oak)
  }
  // Save a small underwater view. The chart always shows the bell icon,
  // while the world raises it out of the well as the winch is repaired.
  oval(x,y-5,27,7,coal);oval(x,y-5,25,5,blue);oval(x,y-5,22,4,navy);
  const patch=tileCanvas(54,51),pc=patch.getContext('2d'),data=pc.createImageData(54,51);
  const under=new Uint32Array(data.data.buffer);
  for(let q=0;q<51;q++){
   const start=(y-48+q)*w+x-27;
   under.set(pixels.subarray(start,start+54),q*54)
  }
  pc.putImageData(data,0,0);
  frame(x-9,y-45,18,6,rust);r(x-7,y-45,14,2,gold);
  for(let q=0;q<36;q++){
   const span=round(18*sqrt(1-(max(0,17-q)/18)**2))+round(max(0,q-21)/3);
   r(x-span-1,y-40+q,2*span+2,1,ink);r(x-span,y-40+q,2*span,1,rust);
   r(x-span+1,y-40+q,span*1.6,1,wood);r(x-span+3,y-40+q,span,1,sand);
   r(x-span+5,y-40+q,4,1,gold)
  }
  for(const q of [-31,-8]){frame(x-21,y+q,42,3,gold);for(let p=-18;p<=18;p+=6)r(x+p,y+q+1,2,2,rust)}
  frame(x-25,y-5,50,5,rust);r(x-23,y-5,46,2,gold);
  for(const [a,k] of [[11,ink],[10,gold],[8,navy],[6,aqua]])oval(x,y-19,a,a,k);
  r(x-3,y-22,6,6,mint);r(x-4,y-24,4,3,white);light(x,y-20,33,'#5cfdfa99');bells.push([x,y,patch]);
  for(let k=0;k<10;k++){
   const a=k*PI/5;
   line(x-39+cos(a)*6,y-21+sin(a)*6,x-39+cos(a)*10,y-21+sin(a)*10,ink,4)
  }
  oval(x-38,y-20,10,10,ink);oval(x-38,y-20,8,8,wood);oval(x-38,y-20,5,5,grape);
  line(x-38,y-20,x-49,y-12,gold,3);oval(x-48,y-11,3,3,red)
 }
 function semaphore(i,j){
  const x=px(i),y=j*16-4;
  mark(i-2,j-3,i+2,j-1,0);shadow(x,y,42,6);
  for(const s of [-1,1]){
   line(x+3*s,y-98,x+32*s,y-7,navy,2);
   line(x+4*s,y-84,x+32*s,y-7,cream);
   frame(x+32*s-3,y-17,6,17,rust);lamp(x+32*s,y-17)
  }
  frame(x-5,y-110,10,109,oak);r(x-4,y-108,5,105,sand);r(x-3,y-107,2,104,cream);
  for(let p=0;p<6;p++){r(x-4,y-13-16*p,9,7,red);r(x-3,y-13-16*p,2,7,coral)}
  for(let q=0;q<2;q++){
   frame(x-37,y-92+q*35,74,5,rust);r(x-35,y-91+q*35,70,1,gold);
   for(const s of [-1,1]){
    const u=x+29*s,v=y-87+q*35;
    line(u,v,u,v+8,night,2);flags.push([u,v+7,q*2+(s>0?1:0)])
   }
  }
  lamp(x,y-113,true);frame(x-17,y-12,34,12,blue);r(x-15,y-10,30,2,cream);ring(x,y-14)
 }
 function hull(x,y,a,k){
  wake(x,y,a);oval(x,y,a-6,4,night);
  for(let q=0;q<15;q++){
   const span=a-5+round(q*1.4)-round(q*q/30);
   r(x-span,y-q,span*2,1,ink);r(x-span+2,y-q,span*2-4,1,q<3?navy:q===10?cream:q===13?sand:k)
  }
  for(let u=-a+7;u<a;u+=13){oval(x+u,y-7,3,3,night);r(x+u-1,y-8,3,2,gold)}
 }
 function cutter(x,y,ship=false,k=red){
  const a=ship?56:27;
  reflection(x-8,y+5,ship?70:23,k===red);hull(x,y,a,k);
  if(ship){
   line(x-48,y-16,x-7,y-89,oak);line(x+48,y-16,x-7,y-87,sand);
   frame(x-9,y-93,4,79,wood);r(x-7,y-92,1,76,gold);
   for(let p=0;p<61;p++){
    const span=round(p*.8-6*sin(p*PI/61));
    r(x-3,y-80+p,span,1,p%13===0?mist:k===red?cream:foam);
    r(x-3,y-80+p,span/4,1,p%13===0?sand:snow);
    r(x-span*.87-11,y-72+p*.85,span*.78,1,p%12===0?sand:k===red?coral:mint)
   }
   for(let k=0;k<21;k++)r(x-5+k,y-92+round(sin(k/4)),1,10-k/2,red);
   lamp(x-7,y-78)
  }else{
   frame(x-15,y-29,30,15,snow);frame(x-17,y-31,34,4,k);
   for(let j=-1;j<=1;j++){frame(x+j*9-3,y-25,6,7,orange);r(x+j*9-2,y-24,4,5,cream)}
   frame(x+8,y-45,3,15,oak);lamp(x+9,y-45,k!==red);ring(x-18,y-13)
  }
 }
 function lattice(i,j){
  const x=px(i),y=j*16-1;
  mark(i-2,j-1,i+2,j-1,0);
  for(let p=-28;p<=26;p+=6){
   line(x+p,y-33,x+p+11,y-10+round(5*cos(p/17)),blue,2);
   line(x+p+11,y-33,x+p,y-10+round(5*cos(p/17)),mint)
  }
  for(let p=-3;p<=3;p++){oval(x+p*9,y-25+n(12),4,2,n(2)?mist:foam);oval(x+p*9,y-33,3,3,n(2)?cream:red)}
  for(let p of [-30,34]){frame(x+p-2,y-39,5,38,wood);r(x+p-1,y-38,1,37,sand)}
  r(x-33,y-34,69,2,oak)
 }
 function reef(x,y){
  wake(x,y,23);
  for(let j=0;j<6;j++){
   const u=x+(n(30)-15),v=y+n(4),b=4+n(10);
   oval(u,v-b/2,8,b,ink);oval(u,v-b/2-2,7,b-2,grape);
   r(u-5,v-b-4,9,3,blue);r(u-4,v-b-4,5,1,mist)
  }
  for(let k=-4;k<=4;k++){
   const q=y-18-n(12);
   line(x,y-11,x+4*k,q,lagoon,2);r(x+k*4,q,2,6,aqua);r(x+k*4,q,1,2,mint)
  }
 }
 function beacon(i,j){
  const x=px(i),y=py(j);
  mark(i-1,j-1,i+1,j,0);shadow(x,y,18,6);
  for(let q=0;q<55;q++){
   const a=round(12-q/9);
   r(x-a-1,y-q,2*a+3,1,ink);r(x-a,y-q,2*a+1,1,q%26>12?red:mist);
   r(x-a+1,y-q,a+1,1,q%26>12?coral:snow);r(x-a+3,y-q,2,1,q%26>12?orange:white)
  }
  frame(x-14,y-57,28,6,grape);r(x-13,y-56,26,1,gold);
  frame(x-9,y-75,18,18,blue);windowPane(x-7,y-73,14,14);
  for(let j=0;j<=14;j++)r(x-j,y-90+j,2*j+1,1,j%3?red:wine);
  lamp(x,y-90,true);light(x,y-66,42,'#ffce5584')
 }
 // Shipping channel separating the two breakwaters. No symbols are used
 // for decoration that can be confused with the collectable glass floats.
 for(const [x,y] of [[35,392],[46,574],[575,312],[587,729],[89,905],[655,816],[752,873],[797,903],[1231,947],[1484,799],[1639,919],[2158,351],[2113,795],[1592,472],[2048,918]])reef(x,y);
 cutter(207,422,false,aqua);cutter(608,272);cutter(290,598,false,red);
 cutter(299,743,false,aqua);cutter(492,783,true,aqua);cutter(865,879,true);
 cutter(1348,858,true,aqua);cutter(1145,795,false,red);cutter(1806,400,false,red);
 cutter(2126,631,false,red);cutter(2096,752,false,red);cutter(1628,709,true,red);
 for(let i=0;i<11;i++){
  const x=815+i*52,y=722+n(42);
  if(abs(x-1145)<54)continue;
  reflection(x,y,31,i%2);oval(x,y,5,2,night);r(x-2,y-5,4,5,red);r(x-1,y-7,2,3,gold);
  light(x,y-5,12)
 }
 birds.push([193,70],[521,119],[1798,59],[2067,90],[917,829],[1457,759]);

 for(const [x,y,len] of [[61,360,53],[316,361,58],[517,288,33],[222,570,28],[383,534,22],[497,534,22],[127,867,38],[329,889,65],[447,889,54]])reflection(x,y,len,true);
 for(const [x,y,len] of [[1638,311,32],[1858,379,40],[2020,374,55],[2117,380,28],[2111,570,58],[1655,523,38],[1723,679,53],[1862,742,33],[1925,737,75],[1741,893,64],[1919,889,75]])reflection(x,y,len,true);
 // Salvage yard. Two dry docks are joined by transverse gangways. A lower
 // walk runs under the sheds and out to the western harbour light.
 quay(3,13,20,20);quay(26,11,35,16);
 quay(3,28,16,33);quay(21,23,33,31);
 quay(4,38,15,43);quay(22,35,34,41);quay(17,49,28,53);
 pier(21,15,25,16);pier(7,21,9,27,true);pier(26,17,28,22,true);
 pier(17,29,20,31);pier(9,34,11,37);pier(26,32,28,34);
 pier(16,39,21,41);pier(23,42,25,48,true);
 pier(8,44,10,51);pier(11,49,16,51);pier(29,50,36,52);
 pier(34,24,43,26);pier(35,36,43,37);
 medallion(26,28);medallion(26,38);
 shed(7,16,0,3);shed(18,15,2);salvage(14,18);
 post(3,13);flowers(3,17);flowers(10,16);post(20,17,true);lattice(30,13);flowers(27,14);cask(26,11);cask(34,12);crate(35,14,true);
 crate(3,20);crate(4,20,true);cask(16,19);cask(17,19);
 post(4,28,true);flowers(3,33);crate(14,32);post(15,30);lattice(12,29);crate(6,32);crate(13,33,true);
 post(22,25);post(32,25);festoon(px(22),py(25)-40,160,12);
 crate(23,28,true);crate(23,29);cask(30,28);cask(30,29);cask(32,31);
 shed(6,40,2);post(14,39,true);flowers(8,41);cask(15,42);crate(4,43,true);
 shed(31,38,0);flowers(33,38);post(22,36);post(34,40);cask(30,40);crate(31,41,true);
 post(18,50,true);flowers(17,53);crate(20,49,true);crate(21,50);cask(27,52);beacon(35,51);

 // Lifeboat station. The coloured pennants overlook two slips. Kitchen
 // awnings, fishmongers and a lamp-lit strand circle the lower tidal pool.
 quay(102,12,110,17);quay(115,12,133,21);quay(101,23,109,30);
 quay(114,27,126,31);quay(127,25,133,33);
 quay(105,34,114,40);quay(115,37,127,43);quay(107,48,119,53);
 pier(111,15,114,17);pier(104,18,106,22,true);pier(119,22,121,26);
 pier(110,27,113,29);pier(106,31,108,33);pier(119,32,121,36,true);
 pier(128,34,130,39);pier(111,41,113,47,true);pier(124,44,126,51);
 pier(120,49,123,51);pier(99,49,106,51);
 pier(93,24,100,26);pier(93,36,104,37);
 medallion(120,29);medallion(111,38);
 shed(106,14,2);post(102,16,true);flowers(110,13);post(110,16);
 shed(126,16,1);shed(131,15,0);semaphore(120,18);flowers(128,16);flowers(133,16);
 crate(116,13,true);post(116,19);post(132,20);cask(133,19);cask(127,19);crate(130,20);
 post(103,24);flowers(101,29);post(108,24);festoon(px(103),py(24)-40,80,9,true);
 crate(102,28);cask(103,28);crate(107,30,true);post(115,28,true);post(125,28);
 festoon(px(115),py(28)-40,160,11);
 stall(130,27,3);post(132,32,true);flowers(128,28);flowers(133,28);crate(127,31,true);
 stall(111,36,0);flowers(108,36);post(105,35);post(114,39);crate(114,34,true);cask(114,35);cask(105,39);
 stall(124,38,2);stall(116,37,1);flowers(127,38);cask(126,42);crate(116,42,true);
 post(119,42);post(125,42);festoon(px(119),py(42)-40,96,8);
 stall(116,50,3);post(108,49,true);flowers(117,53);post(119,52);crate(108,53,true);beacon(100,50);
 for(const [x,y] of [[34,24],[35,36],[100,24],[104,36]]){
  const u=px(x),v=py(y)-2,d=x<68?-1:1;
  for(let j=0;j<2;j++)for(let i=-4;i<=4;i++)r(u+d*(j*7-abs(i)),v+i,2,1,cream)
 }
 if(lit){
  festoon(px(3),py(14)-43,152,11,true);festoon(px(116),py(19)-40,256,11);
  for(const [x,y,len] of [[35,24,127],[94,24,94],[36,36,112],[94,36,154],[17,39,62],[108,49,80]]){
   for(const u of [px(x),px(x)+len])frame(u-1,py(y)-43,3,31,wood);
   festoon(px(x),py(y)-43,len,12,true)
  }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!free[y*W+x])blocked.add(x+','+y);
 c.putImageData(page,0,0);
 for(const [x,y,a,k] of glow){
  const gradient=c.createRadialGradient(x,y,0,x,y,a);
  gradient.addColorStop(0,k);gradient.addColorStop(1,k.slice(0,7)+'00');
  c.fillStyle=gradient;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return {W,H,cv,blocked,lit,decor:[],surf,steam,birds,bells,flags,core:{surf:core.surf,lit}}
}
function drawPortLand(c,t,s={},map=world){
 c.save();c.translate(portDX*16,portDY*16);
 drawDuskport(c,t,s,map.core);
 c.restore();
 const r=pencil(c),{sin,cos,round}=Math;
 for(const [x,y,q] of map.surf)if(sin(t/610+q)>.6)r(x+sin(t/430+q)*4,y,5,1,'#ffefc7');
 for(const [x,y] of map.birds){
  const u=x+sin(t/2400+y)*40,v=y+sin(t/820+x)*6;
  for(let k=-5;k<=5;k++)r(u+k,v-round(sin(k*.6)**2*2+cos(t/180)*k*k*.1),1,1,'#ffefbe')
 }
 for(const [x,y] of map.steam)for(let j=0;j<6;j++){
  const f=(t/2200+j/6)%1;
  r(x+sin(f*9)*4+f*8,y-36*f,2+round(f*7),3+round(f*4),f>.72?'#feeee62b':'#fffce471')
 }
 for(const [x,y,patch] of map.bells){
  if(!s.rescue&&!map.lit){
   c.drawImage(patch,x-27,y-48);
   for(let j=0;j<6;j++){
    const v=y-43+j*4;
    r(x-3,v,7,4,'#22204a');r(x-2,v,5,3,'#ffcf68');r(x-1,v,2,2,'#824354')
   }
   c.drawImage(map.cv,x-24,y-46,48,17,x-24,y-21,48,17);
   for(let j=0;j<4;j++)r(x-19+sin(t/550+j)*4+j*10,y-6+j,8,1,'#61e9db')
  }else for(let j=0;j<3;j++){
   const f=(t/1900+j/3)%1;
   r(x+sin(f*9+j)*3,y-16-9*f,2,2,'#fffbd1')
  }
 }
 for(const [x,y,j] of map.flags){
  if(j===0&&s.rescue===2&&sin(t/460)>.35){
   r(x+20,y-33,19,1,'#fff9bd');r(x+29,y-37,1,9,'#fff9bd')
  }
  const tone=['#ff675c','#66eae2','#ffcc67','#e7d9fa'][j];
  for(let i=0;i<16;i++){
   const wave=round(sin(i*.32+t/300+j)*1.6),u=x+(j%2?i-12:i-2),v=y+wave;
   r(u,v-1,1,16,'#211932');r(u,v,1,14,tone);
   if(j===0||j===1)r(u,v+(j?i:15-i)*.7,1,4,'#fff9bd');
   else r(u,v+(j===2?5:i<8?1:8),1,j===2?4:6,'#922e51')
  }
 }
}
