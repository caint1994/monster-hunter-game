
// ── dusk-land.js ──
'use strict';
// Duskport by night. Three north quays meet the lamp market on the lower bank.
// The shared walk mask describes the same quays before and after the ferry arrives.
function buildDuskport(lit=false,plate=null){
 const W=57,H=44,w=W*16,h=H*16,X=w/2,cv=tileCanvas(w,h),ctx=cv.getContext('2d');
 const {round,sin,cos,floor,sqrt,abs,min,max,PI}=Math;
 let random=prng(491103);
 const n=k=>floor(k*random());
 const surf=[],glow=[],blocked=new Set(),free=new Set(),props=new Set();
 const ink='#101533',night='#22204a',grape='#473464',dusk='#735188',mist='#b29ed1',snow='#e4e3f6',
   purple='#5d3472',mulberry='#942f57',red='#e44a53',coral='#ff8969',orange='#fe9444',gold='#ffcf68',cream='#fff3ae',white='#fffbe1',
   coal='#322044',oak='#633453',rust='#99505a',wood='#bf6e52',sand='#ebaa68',
   navy='#142857',indigo='#243e72',blue='#376a9a',lagoon='#0b506b',aqua='#188e9d',mint='#61e9db',foam='#cbfff2';
 const page=ctx.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),cache={};
 const rgba=new Uint8Array(4),colour=new Uint32Array(rgba.buffer);
 function rgb(c){
  const a=parseInt(c.slice(1),16);rgba[0]=a>>16;rgba[1]=a>>8;rgba[2]=a;rgba[3]=255;
  return cache[c]=colour[0]
 }
 function r(x,y,a,b,c){
  const u=max(0,round(x)),v=min(w,round(x+a)),top=max(0,round(y)),end=min(h,round(y+b));
  if(v<=u||end<=top)return;
  const k=cache[c]??rgb(c);
  for(let p=top;p<end;p++)pixels.fill(k,p*w+u,p*w+v)
 }
 function oval(x,y,a,b,c){
  for(let j=-b;j<=b;j++){
   const m=round(a*sqrt(1-j*j/((b+.25)**2)));
   r(x-m,y+j,m+m+1,1,c)
  }
 }
 function line(x,y,u,v,c,d=1){
  const count=max(abs(x-u),abs(y-v),1);
  for(let k=0;k<=count;k++)r(x+(u-x)*k/count,y+(v-y)*k/count,d,d,c)
 }
 function trim(x,y,a,b,c,z=ink){r(x-1,y-1,a+2,b+2,z);r(x,y,a,b,c)}
 function light(x,y,a=22,k='#ffb83f6c'){glow.push([x,y,a,k])}
 function freeRect(a,b,c,d){
  for(let x=a;x<=c;x++)for(let y=b;y<=d;y++)free.add(x+','+y)
 }
 // Last blue light behind the harbour. The upper and lower edges of the
 // painted skyline repeat in broken bands on the water.
 for(let y=0;y<108;y++)r(0,y,w,1,[night,'#32295c','#493471','#604882','#87538b','#b5698e','#ef857f'][min(6,floor(y/15))]);
 for(let a=0;a<155;a++){
  const u=n(w),v=n(78);r(u,v,1,1,mist);
  if(a%11===0){r(u-2,v,5,1,cream);r(u,v-2,1,5,cream)}
 }
 for(let a=0;a<60;a++){
  const u=n(w),v=46+n(49);
  r(u,v,22+n(87),1+n(2),v>77?coral:dusk)
 }
 oval(640,45,24,24,cream);oval(649,37,22,21,'#493471');light(640,45,63,'#ffdc805f');
 for(let j=0;j<3;j++){
  const v=98+j*7;
  for(let x=0;x<w;x+=7){
   const k=round(12+sin(x*.017+j)*8+sin(x*.036)*6+n(10)),c=[dusk,grape,night][j];
   r(x,v-k,9,k+1,c);
   if(n(8)===0)line(x,v-k-13,x,v-k,c,2);
   for(let q=0;q<k/4;q++)if(n(3)===1)r(x+n(6),v-3-q*4,2,1,j===2?gold:mist)
  }
 }
 for(let y=113;y<h;y++)r(0,y,w,1,y<121?blue:y<139?'#495684':y<169?indigo:y<284?navy:y<388?lagoon:y<584?'#123f65':'#113357');
 for(let k=0;k<6900;k++){
  const x=n(w),y=114+n(h-114),a=2+n(15);
  r(x,y,a,1+n(2),[indigo,lagoon,navy,'#176887','#154772'][n(5)]);
  if(k%31===0)r(x+1,y,4,1,aqua)
 }
 function reflection(x,y,length,warm){
  const tint=warm?['#8a5672','#bf7669',orange,gold,cream]:['#216481','#197c90',aqua,'#40c7cb',mint];
  for(let k=1;k<length;k+=2+n(3)){
   const u=x+n(16)-8+3*sin(y+k*.25),a=1+n(7)+round((1-k/length)*7);
   r(u-a,y+k,a*2,1+n(2),tint[n(3)]);
   if(n(2))r(u-2,y+k,3+n(5),1,tint[3+n(2)]);
   if(n(6)===0)surf.push([u,y+k,n(21)])
  }
 }
 for(let x=0;x<w;x+=14+n(44))reflection(x,113,20+n(37),n(2));
 reflection(633,113,135,true);
 for(const x of [40,150,210,359,461,546,709,860])reflection(x,553,142,x%3);
 // Quay walls have piles, individual blocks, ropes of seaweed and broken foam.
 function quay(x,y,a,b,walk=true){
  const v=y+b;
  r(x-4,y+9,a+8,b+16,navy);r(x-3,v+18,a+6,3,aqua);
  for(let k=0;k<a;k+=3+n(11))r(x+k,v+21+n(5),2+n(11),1,n(2)?mint:blue);
  trim(x,v-1,a,20,ink);
  for(let j=0;j<3;j++)for(let k=0;k<a-8;k+=12){
   const u=x+k+(j%2)*5,t=v+j*6;
   r(u,t,11,5,[night,grape,indigo][n(3)]);r(u+1,t,8,1,blue)
  }
  for(let k=6;k<a-5;k+=33){
   trim(x+k,v,7,19,ink);r(x+k,v,2,16,grape);
   for(let j=0;j<6;j++)r(x+k+n(7),v+n(7),1,n(10),n(2)?lagoon:aqua)
  }
  trim(x,y,a,b,indigo);
  for(let j=0;j<b;j+=8)for(let k=0;k<a;k+=16){
   const u=x+k+4*(j/8%2),t=y+j;
   r(u,t,min(15,x+a-u),7,['#546493','#586995','#536895','#5a70a0'][n(4)]);
   r(u+1,t,min(10,x+a-u-1),1,'#7587ad');
   r(u+1+n(4),t+5,2+n(3),1,'#465486')
  }
  r(x,y,a,2,mist);r(x,y,2,b,blue);r(x+a-3,y,3,b,night);
  trim(x-1,v-5,a+2,5,grape);r(x,v-5,a,2,mist);
  for(let k=4;k<a;k+=12)r(x+k,v-5,1,4,night);
  if(walk)freeRect(x/16,y/16,(x+a)/16-1,v/16-1)
 }
 function dock(x,y,a,b,side=false){
  const g=side?a:b;
  trim(x,y+4,a,b+3,ink);trim(x,y,a,b,coal);
  for(let j=1;j<g;j+=7){
   const u=x+(side?j:0),v=y+(side?0:j),L=side?b:a;
   function plank(p,q,l,d,k){if(side)r(u+p,v+q,d,l,k);else r(u+q,v+p,l,d,k)}
   plank(0,0,L,6,[oak,rust,'#97525c'][n(3)]);plank(0,2,L-4,1,wood);
   plank(2,6+n(5),L*.38,1,oak);plank(4,L-8,3,1,sand);plank(3,5,2,1,coal)
  }
  for(let j=0;j<=g;j+=25)for(const s of [0,1]){
   const u=x+(side?j:s*a),v=y+(side?s*b:j);
   trim(u-3,v-7,6,12,oak);r(u-2,v-6,2,9,wood);oval(u,v-7,4,2,coal);oval(u,v-8,3,1,sand)
  }
  freeRect(x/16,y/16,(x+a)/16-1,(y+b)/16-1)
 }
 function stair(tx,ty,width,length){
  const x=tx*16,y=ty*16,a=width*16;
  r(x-4,y-6,a+8,length*16+9,ink);
  for(let j=-5;j<length*16;j+=6){
   r(x,y+j,a,5,grape);r(x,y+j,a,3,'#7a83a9');r(x,y+j,a,1,mist)
  }
  for(const u of [x-4,x+a-2]){
   trim(u,y-7,6,length*16+12,indigo);r(u+1,y-5,2,length*16+9,blue);
   for(let k=0;k<4;k++)r(u,y+length*16-3-k*13,6,2,sand)
  }
  freeRect(tx,ty,tx+width-1,ty+length-1)
 }
 function lamp(x,y,size=1){
  const a=size*3;
  oval(x,y,a+2,a+3,ink);oval(x,y,a+1,a+2,orange);oval(x,y,a,a+1,gold);
  r(x-1,y-a,3,a*2,white);r(x-a,y-a-3,a*2+1,2,oak);r(x-a,y+a+2,a*2+1,2,oak);
  r(x,y+a+4,1,3,coral);light(x,y,a*5+5,'#ffae2484')
 }
 function post(x,y){
  props.add(floor(x/16)+','+floor(y/16));
  oval(x,y,7,3,night);trim(x-2,y-35,4,35,oak);r(x-1,y-33,1,30,sand);
  trim(x-4,y-6,8,6,night);trim(x-6,y-36,12,4,indigo);r(x-5,y-36,9,1,gold);
  lamp(x,y-26,1.5);r(x-2,y-40,4,3,gold)
 }
 function bunting(x,y,a,sag){
  for(let k=0;k<=a;k++)r(x+k,y+sin(k/a*PI)*sag,1,2,coal);
  const count=floor(a/17);
  for(let k=1;k<count;k++){
   const u=x+a*k/count,v=y+sin(k/count*PI)*sag;
   if(k%2)lamp(u,v+7);
   else for(let d=0;d<8;d++)r(u-4+d*.5,v+2+d,9-d,1,k%4?red:mint)
  }
 }
 function windowpane(x,y,a,b,bright=true){
  trim(x-1,y-1,a+2,b+2,oak);r(x,y,a,b,bright?orange:indigo);
  r(x+1,y+2,a-2,b-3,bright?gold:blue);
  if(bright){r(x+2,y+4,a-4,b-6,cream);light(x+a/2,y+b/2,18)}
  r(x+floor(a/2),y,1,b,rust);r(x,y+4,a,1,oak);r(x-2,y+b+2,a+4,2,sand)
 }
 // Salt-stained timber houses with tiled roofs, tiny dormers and striped stalls.
 function inn(x,y,a,b,tint,shop=false){
  const l=x-a/2,v=y-b,p=[[grape,blue,'#7295d3',mist],[oak,red,'#ff7161',sand],[navy,lagoon,aqua,mint],[night,purple,dusk,mist]][tint];
  oval(x,y+1,a/2+3,6,night);trim(l,v,a,b,coal);
  r(l+3,v,a-6,b-6,tint%2?rust:'#885974');r(l+6,v+4,a-14,b-14,'#aa7480');
  for(let q=l+4;q<l+a;q+=5)r(q,v+2,1,b-7,'#965870');
  for(let q of [l+1,l+a-6,x-13,x+11]){r(q,v,4,b,oak);r(q,v,1,b,sand)}
  for(const q of [v+b/2,y-6]){r(l,q,a,4,coal);r(l+1,q,a-2,1,wood)}
  for(let j=0;j<2;j++)for(const s of [-1,1]){
   const u=x+s*a*.31,t=round(v+6+j*b*.46);
   windowpane(u-6,t,12,14,n(5)!==0||lit);r(u-10,t+1,2,12,p[0]);r(u+8,t+1,2,12,p[0])
  }
  trim(x-8,y-24,16,25,oak);r(x-6,y-21,12,21,night);windowpane(x-3,y-18,6,8);r(x+3,y-6,2,2,gold);
  trim(l+12,v-34,10,23,rust);trim(l+10,v-35,14,4,grape);r(l+11,v-35,11,1,snow);
  for(let j=0;j<=28;j++){
   const d=a/2-10+round(j*.53),z=v-24+j;
   r(x-d-1,z,2*d+2,2,ink);r(x-d,z,2*d,1,p[j%5===4?0:j%5===0?2:1]);
   for(let k=-d+4;k<d;k+=7)r(x+k,z,1,1,p[j%5===0?3:0])
  }
  trim(l-6,v+4,a+12,4,p[0]);r(l-6,v+4,a+12,1,p[3]);r(l+9,v-25,a-18,2,p[3]);
  for(let k=0;k<=16;k++){r(x-k,v-28+k,2*k+1,2,ink);if(k>2)r(x-k+2,v-27+k,2*k-3,1,p[1])}
  windowpane(x-5,v-17,10,11);
  if(shop){
   for(let j=0;j<8;j++){
    const u=l-1+j*a/8;
    r(u,y-26,a/8+1,10,j%2?cream:p[1]);r(u,y-25,a/8+1,2,j%2?white:p[2]);
    oval(u+a/16,y-16,round(a/16),3,j%2?sand:p[0])
   }
   trim(l+1,y-8,a-2,9,oak);r(l,y-8,a,2,sand);
   for(let j=0;j<a/8;j++){oval(l+j*8+4,y-11,3,2,j%2?red:gold);r(l+j*8+3,y-14,3,2,mint)}
  }
  lamp(l+2,y-19)
 }

 function crown(x,y,a,h,p){
  for(let j=0;j<h;j++){
   const m=1+round(a*(j/h)**1.6),z=y+j-h;
   r(x-m-1,z,2*m+3,2,ink);r(x-m,z,m*2+1,1,p[0]);r(x-m,z,m,1,p[1]);
   r(x-m,z,2,1,p[2]);r(x-m*.5,z,1,1,p[2]);if(j%7===0)r(x-m,z,2*m,1,p[0])
  }
  trim(x-a-2,y,2*a+5,4,oak);r(x-a-2,y,2*a+5,2,gold);
  line(x,y-h-12,x,y-h,coal,2);oval(x,y-h,3,3,gold);
  for(let j=0;j<17;j++)r(x+j+2,y-h-13+round(sin(j*.29)*2),1,9-j*.27,j<3?gold:red)
 }
 function clock(){
  const x=200,y=272;
  trim(x-35,y-82,70,81,night);
  r(x-31,y-79,62,73,rust);r(x-27,y-79,46,70,'#b37272');
  for(let s of [-1,1]){trim(x+28*s-3,y-79,6,79,oak);r(x+28*s-2,y-77,1,73,gold);lamp(x+s*25,y-14)}
  trim(x-36,y-30,72,4,wood);trim(x-36,y-80,72,5,wood);
  crown(x,y-81,37,37,[indigo,blue,mint]);
  const a=y-56;
  for(const [z,k] of [[26,ink],[24,sand],[22,night],[20,gold],[19,cream]])oval(x,a,z,z,k);
  for(let j=0;j<12;j++){
   const t=j*PI/6;
   line(x+sin(t)*14,a+cos(t)*14,x+sin(t)*18,a+cos(t)*18,oak,j%3?1:2)
  }
  // One minute shy of midnight until the harbour signal returns.
  line(x-1,a,x-1,a-11,ink,3);
  line(x,a,x-(lit?0:2),a-16,coal,1);oval(x,a,3,3,mulberry);light(x,a,48,'#fc993954');
  oval(x,y-15,12,12,oak);trim(x-12,y-16,24,16,oak);oval(x,y-15,9,9,indigo);r(x-9,y-15,19,15,indigo);
  r(x-1,y-23,2,12,sand);oval(x,y-10,5,5,gold);oval(x,y-10,3,3,cream)
 }
 function lighthouse(){
  const x=X;
  for(let s of [-1,1]){
   const u=x+56*s;trim(u-22,182,44,39,grape);trim(u-25,172,50,15,mulberry);
   for(let k=0;k<3;k++)r(u-24,173+k*5,48,2,red);
   windowpane(u-9,193,18,16,lit);lamp(u+s*20,190)
  }
  // Curvature, alternating masonry bands and a narrow line of moonlight.
  for(let j=0;j<124;j++){
   const a=24+round(15*(j/123)**1.68),v=103+j,p=j%54<25?[mulberry,red,coral,'#ffc38a']:[dusk,'#c7bac7',snow,white];
   r(x-a-2,v,a*2+4,2,ink);r(x-a,v,a*2,1,p[0]);r(x-a+3,v,a*1.58,1,p[1]);r(x-a+6,v,a*.88,1,p[2]);
   r(x-a*.56,v,3,1,p[3]);if(j%11===0)r(x+a*.62,v,a*.35,1,grape);
   if(j%7===2)r(x-a+6+n(a),v,3+n(5),1,p[1])
  }
  for(let j=0;j<2;j++)windowpane(X-6,129+j*46,12,16);
  trim(x-43,214,86,12,grape);r(x-42,215,84,2,mist);
  oval(x,207,15,15,oak);trim(x-15,207,30,19,oak);
  oval(x,207,12,12,ink);r(x-12,207,25,19,ink);
  for(let j=-2;j<=2;j++)r(x+j*4-1,206,3,19,lit?gold:rust);
  r(x-10,211,21,2,oak);r(x-10,221,21,2,oak);oval(x+4,217,1,1,gold);
  for(let k=0;k<4;k++)r(x-19-k,224+k*2,38+k*2,2,k%2?grape:mist);
  trim(X-23,66,46,36,night);
  for(let j=-2;j<=2;j++){
   r(X+j*9-3,69,7,31,lit?orange:blue);
   r(X+j*9-2,70,4,27,lit?cream:mint)
  }
  for(let k=-4;k<=4;k++)trim(X+9*k-1,94,2,10,oak);
  trim(X-38,92,76,2,sand);trim(X-38,103,76,5,oak);r(X-37,103,74,2,gold);
  for(let s of [-1,1])for(let k=0;k<10;k++)r(X+s*(33-k)-2,108+k,4,1,oak);
  crown(x,65,29,27,[mulberry,red,coral]);oval(x,82,10,10,lit?white:lagoon);oval(x,82,6,7,lit?white:mint);
  light(x,82,lit?105:40,lit?'#fff486d0':'#63ffff6c')
 }
 function hull(x,y,a,d,c){
  oval(x,y+1,a-3,7,navy);
  for(let j=0;j<d;j++){
   const v=y-d+j,m=a-round(j*j/d*.8);
   r(x-m-2,v,m*2+4,2,ink);r(x-m,v,m*2,1,j<2?cream:j<4?sand:j<d-6?c:j<d-3?red:grape);
   r(x-m+3,v,4,1,sand);r(x+m-7,v,4,1,oak)
  }
  for(let j=-2;j<=2;j++)r(x+j*a*.28-2,y-d+6,5,3,gold);
  for(let j=0;j<10;j++)r(x-a+n(a*2),y+1+n(7),3+n(9),1,j%2?mint:aqua)
 }
 function launch(x,y,d=1){
  reflection(x,y+2,34,true);
  hull(x,y,38,17,indigo);
  const u=x-10*d,v=y-18;
  trim(u-11,v-15,22,15,oak);windowpane(u-9,v-13,18,8);
  trim(u-14,v-17,28,4,d<0?red:blue);r(u-13,v-17,26,1,cream);
  const a=x+12*d;
  line(a,v,a,v-47,oak,3);line(a,v-47,a,v,sand);
  line(a,v-39,x+32*d,v,grape);line(a,v-39,x-30*d,v,grape);
  for(let j=0;j<13;j++)r(a+d*j,v-47+j*.22,1,7-j*.4,j%2?red:coral);
  lamp(a+7*d,v-21);oval(x-22*d,v+6,5,5,red);oval(x-22*d,v+6,3,3,cream);
  oval(x-22*d,v+6,2,2,oak)
 }
 function ferry(){
  const x=712,y=270;
  for(let j=-4;j<=4;j++)reflection(x+j*22,y+6,39,true);
  for(let j=0;j<2;j++){
   const u=x-20+j*46;
   trim(u-9,y-106,18,43,red);r(u-8,y-95,16,8,snow);r(u-7,y-100,3,27,coral);trim(u-11,y-110,22,6,night)
  }
  for(let j=0;j<3;j++){
   const a=104-j*29,v=y-46-j*17;
   trim(x-a,v,2*a,17,j===1?snow:mist);r(x-a,v+1,2*a,2,cream);
   for(let k=-a+6;k<a-9;k+=11){trim(x+k,v+5,7,8,oak);r(x+k+1,v+6,5,6,k%4===0?orange:gold);r(x+k+1,v+6,2,5,white)}
   trim(x-a-4,v-3,2*a+8,4,red);r(x-a-3,v-3,2*a+6,1,gold)
  }
  for(let s of [-1,1]){
   const u=x+s*78;
   line(u,y-47,u,y-102,ink,3);line(u,y-47,u,y-102,wood);
   line(u,y-95,x+s*115,y-45,oak);lamp(u,y-98);
   trim(u-18,y-34,36,7,wood);r(u-18,y-34,36,2,cream)
  }
  bunting(x-77,y-95,154,17);
  hull(x,y,133,29,indigo);
  for(let j=-8;j<=8;j++){oval(x+13*j,y-17,4,4,night);oval(x+13*j,y-17,3,3,gold);r(x+13*j-1,y-19,2,2,white)}
  for(const s of [-1,1]){oval(x+s*91,y-15,10,10,ink);oval(x+s*91,y-15,8,8,red);oval(x+s*91,y-15,5,5,cream);oval(x+s*91,y-15,3,3,indigo)}
  light(x,y-69,116,'#ffcc6441')
 }
 function brazier(x,y){
  oval(x,y,27,5,night);
  for(let s of [-1,1]){
   const u=x+20*s;
   trim(u-2,y-27,4,26,oak);r(u-1,y-26,1,24,sand);
   trim(u-4,y-29,9,4,gold);r(u-1,y-33,3,4,cream)
  }
  trim(x-10,y-21,20,17,grape);trim(x-6,y-20,12,13,indigo);
  for(let k=0;k<8;k++)r(x-k*.6,y-18+k,1+k,1,k<5?mint:blue);
  trim(x-18,y-6,36,6,night);r(x-17,y-6,34,2,sand);
  for(let j=0;j<13;j++){
   r(x-10-j,y-21-j,21+j*2,1,j%4===2?gold:j%4===1?wood:oak)
  }
  oval(x,y-34,24,5,ink);oval(x,y-34,22,4,gold);oval(x,y-34,19,3,mulberry);
  for(let j=0;j<15;j++)r(x-14+n(26),y-35+n(3),3,1,n(2)?coal:orange)
 }
 function barrel(x,y){
  props.add(floor(x/16)+','+floor(y/16));
  oval(x,y,10,3,ink);trim(x-7,y-15,14,15,wood);r(x-5,y-14,2,12,sand);r(x+2,y-14,4,12,rust);
  for(const v of [y-12,y-4])r(x-7,v,14,2,grape);
  oval(x,y-15,8,4,coal);oval(x,y-15,7,3,sand);oval(x,y-15,5,2,rust)
 }

 function bake(){
  ctx.putImageData(page,0,0);
  for(const [x,y,a,k] of glow){
   const gradient=ctx.createRadialGradient(x,y,0,x,y,a);
   gradient.addColorStop(0,k);gradient.addColorStop(1,k.slice(0,7)+'00');
   ctx.fillStyle=gradient;ctx.fillRect(x-a,y-a,a+a,a+a)
  }
  return cv
 }
 // The short crossing scene shares the same ship and masonry as this map.
 // Isolating it from the quay lets it approach the beacon over open water.
 if(plate==='ferry'){
  pixels.fill(0);glow.length=0;ferry();
  const ship=tileCanvas(310,141);
  ship.getContext('2d').drawImage(bake(),557,130,310,141,0,0,310,141);
  return ship
 }
 if(plate==='horizon'){
  for(let x=28;x<886;x+=40)reflection(x,273,111+n(68),n(3));
  quay(0,192,320,64,false);quay(592,192,320,64,false);
  for(let j=0;j<2;j++){
   const l=j*592;
   for(let a=0;a<4;a++)inn(l+40+80*a,224,74,42+n(25),[3,2,1,3][a],a===2);
   for(let a=0;a<4;a++)post(l+15+85*a,250);
   if(lit)bunting(l+14,214,255,14)
  }
  clock();
  quay(320,176,272,112,false);
  for(const s of [-1,1])inn(X+105*s,221,62,43,s<0?3:2);
  lighthouse();
  for(const u of [350,416,496,562])post(u,277);
  if(lit)bunting(349,241,213,12);
  for(const u of [112,176,228,326,382,467,553,690,810])reflection(u,u<320||u>592?283:313,112,lit);
  return bake()
 }
 // Tiny wave-cut shelves, sea glass and rock samphire on the harbour walls.
 function skerry(x,y){
  oval(x,y+3,24,7,navy);oval(x,y+1,21,6,aqua);oval(x,y+1,17,6,lagoon);
  for(let j=0;j<3;j++){
   const u=x+(j-1)*10,v=y+abs(j-1)*4;
   oval(u,v-4,8,6,ink);oval(u,v-6,7,5,grape);
   r(u-5,v-10,9,3,blue);r(u-4,v-10,5,1,mist)
  }
  for(let k=-3;k<=3;k++){
   line(x,y-10,x+4*k,y-19+n(6),lagoon,2);
   r(x+k*4,y-18,2,4,aqua);r(x+k*4,y-19,1,2,mint)
  }
  for(let j=0;j<6;j++)r(x+n(28)-17,y+8+n(4),3+n(6),1,mint)
 }
 for(const [x,y] of [[36,422],[79,472],[24,494],[838,482],[876,439],[879,557],[372,659],[543,637],[22,647],[871,238]])skerry(x,y);
 // North bank. The clock square has a slim boardwalk to the bottle.
 quay(320,176,272,112,false);freeRect(21,15,35,17);freeRect(27,14,29,14);
 for(const s of [-1,1])inn(X+105*s,221,62,43,s<0?3:2);
 lighthouse();
 for(const u of [350,416,496,562])post(u,277);
 quay(80,224,224,112,false);freeRect(5,17,18,20);
 for(const s of [-1,1])inn(200+s*74,268,66,60,s<0?1:2);
 clock();
 dock(48,320,96,32,true);freeRect(4,21,8,21);
 post(91,307);post(287,316);barrel(58,325);barrel(80,319);barrel(101,326);
 for(const u of [68,204,288])reflection(u,359,21,true);
 // The berth is open sea in the first scene. Once lit the ferry extends a gangway.
 if(lit)ferry();
 else{
  launch(626,225,-1);launch(823,215,1);
  for(const u of [671,752]){barrel(u,261);lamp(u,244);reflection(u,264,22,true)}
 }
 random=prng(42301);
 dock(592,288,240,48,true);
 for(const u of [607,675,749,818])post(u,307);
 for(const u of [600,623,642,788,801,824])barrel(u,301);
 if(lit){
  for(let j=0;j<6;j++)trim(691,266+j*5,42,4,j%2?sand:wood);
  for(const u of [689,735])line(u,260,u,291,cream,2)
 }else{
  trim(680,274,64,8,red);
  for(let j=0;j<7;j++)for(let k=0;k<6;k++)r(684+8*j-k*.5,275+k,4,1,cream)
 }
 for(const u of [296,621])launch(u,374,u>400?1:-1);
 launch(40,242);launch(867,371,-1);
 // South bank. The three docks are joined by covered stairs and timber bridges.
 quay(64,384,208,48);quay(640,384,208,48);quay(336,352,240,192);
 dock(272,384,64,48,true);dock(576,384,64,48,true);
 stair(11,21,3,3);stair(27,18,3,4);stair(43,21,3,3);
 for(let s of [-1,1]){
  const u=s<0?10:43,v=s<0?12:44,t=s<0?8:48;
  quay(u*16,432,64,96);quay((t-2)*16,480,80,48);
  const brazierX=px(t);
  trim(brazierX-26,460,52,21,indigo);r(brazierX-25,466,50,5,blue);
  r(brazierX-27,477,54,3,mist);brazier(brazierX,474);
  // Lower fishing village surrounds the central market and causeway.
  quay(s<0?64:576,528,272,80,false);
  quay(s<0?336:512,544,64,64,false);
  freeRect(s<0?4:32,36,s<0?24:52,37);
  freeRect(s<0?22:32,33,s<0?24:34,36);
  freeRect(s<0?14:40,30,s<0?16:42,36);
  dock(s<0?224:640,480,48,80);
  const aside=x=>s<0?x:w-x;
  inn(aside(105),570,74,47,2,true);
  inn(aside(184),570,66,44,1);
  inn(aside(316),570,66,53,3,true);
  for(const x of [94,180,297])reflection(aside(x),630,68,true);
  post(aside(80),593);post(aside(335),593);
  launch(aside(234),685,s);
  post(px(v)-32,382);post(px(v)+32,382);
  post(px(v)+39*s,417);
  bunting(px(v)-33,347,66,9);
  post(X+s*84,375);post(X+s*84,417);
  post(X+s*90,530);
  post(X+s*38,340);
  for(let j=0;j<2;j++)barrel(X+s*(105-j*13),370+j*7)
 }
 // Tidal rose. Brass points laid into the square point towards the three quays.
 for(const [a,b,col] of [[66,41,grape],[64,39,sand],[61,37,night],[58,34,indigo],[48,29,blue],[45,27,lagoon]])oval(X,472,a,b,col);
 for(let j=0;j<16;j++){
  const t=j*PI/8;
  line(X+49*cos(t),472+29*sin(t),X+56*cos(t),472+33*sin(t),j%2?mint:gold,2);
  if(j%2===0)for(let k=-6;k<=6;k++)line(X+43*cos(t),472+25*sin(t),X+13*cos(t)+k*sin(t),472+7*sin(t)-k*cos(t),k<0?gold:cream)
 }
 oval(X,472,14,9,navy);oval(X,472,11,7,blue);
 for(let j=-1;j<=1;j++)r(X+j*6-1,467+abs(j)*2,3,11-abs(j)*3,gold);
 // Fishing lines and rope cleats on each side of the market alleys.
 for(const u of [240,656]){
  for(let j=0;j<2;j++){
   const v=u+j*16;
   trim(v-2,475,4,14,oak);r(v-2,475,4,2,sand);
   line(v-2,478,v+5,470,mist)
  }
 }
 // Route 10, lamps and banner arch.
 dock(400,544,112,112);
 for(const u of [406,506]){post(u,571);post(u,632)}
 bunting(406,535,100,12);
 for(let j=-2;j<=2;j++)for(let k=-5;k<=5;k++)r(X+j*12+k,645-abs(k),2,2,cream);
 for(const s of [-1,1]){
  const u=s<0?354:490;
  bunting(u,161,68,11)
 }
 // Additional lanterns lit by the return of the ferry.
 if(lit){
  bunting(94,270,189,16);bunting(607,268,210,17);bunting(366,383,180,13);
  for(const x of [69,575])bunting(x,515,267,19)
 }
 for(const tile of props)free.delete(tile);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!free.has(x+','+y))blocked.add(x+','+y);
 bake();
 return {W,H,cv,blocked,surf,lit,decor:[]}
}
function drawDuskport(ctx,t,{west=false,east=false,bottle=false,clock=false}={},map=world){
 const r=pencil(ctx);
 for(const [x,y,phase] of map.surf)if(Math.sin(phase+t/600)>.59)r(x+Math.sin(t/410+phase)*4,y,4,1,'#fff4be');
 function glow(x,y,a,col){
  const g=ctx.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,col+'a3');g.addColorStop(1,col+'00');
  ctx.fillStyle=g;ctx.fillRect(x-a,y-a,a*2,a*2)
 }
 if(clock&&!map.lit){
  glow(200,216,25+6*Math.sin(t/330),'#ffe681');
  for(let j=0;j<16;j++)r(200-j*(2+Math.sin(t/90))/16,216-j,1,1,'#5c2132');
  r(198,214,4,4,'#a5343e');
  for(let k=0;k<4;k++){
   const t0=t/470+k*Math.PI*.5;
   r(199+Math.cos(t0)*21,215+Math.sin(t0)*21,3,2,'#fffde2')
  }
 }
 if(map.lit){
  const d=Math.cos(t/2100),x=456+530*d,y=82+Math.sin(t/2100)*96;
  ctx.save();
  const g=ctx.createLinearGradient(456,82,x,y);g.addColorStop(0,'#fffab5bf');g.addColorStop(1,'#ffe79b00');
  ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(456,76);ctx.lineTo(x,y-49);ctx.lineTo(x,y+49);ctx.lineTo(456,88);ctx.fill();
  ctx.restore();glow(456,82,42,'#fff6a1');
  for(let j=0;j<16;j++){
   const f=(t/3900+j/8)%1;
   r(692+46*(j%2)+f*28,162-f*38,4+f*9,3+f*5,'#d8bef542')
  }
 }
 for(const s of [-1,1]){
  if(!(s<0?west:east)&&!map.lit)continue;
  const x=456+s*320,y=441;
  glow(x,y-9,47,'#ff9a18');
  for(let j=0;j<21;j++){
   const u=x+Math.sin(t/160+j*.31)*j*.18,a=1+(20-j)*.57;
   r(u-a,y-j,a*2,2,'#fb6124');
   if(j<17)r(u-a*.68,y-j,a*1.3,1,'#ffce35');
   if(j<12)r(u-a*.36,y-j,a*.7,1,'#fffde6')
  }
  for(let j=0;j<6;j++){
   const f=(j*.19+t/1100)%1;
   r(x+14*Math.sin(j*41+f*3),y-f*32,2,2,'#fff586')
  }
 }
 if(!bottle){
  const x=72,y=343;
  r(x-5,y-6,10,10,'#102040');r(x-3,y-12,6,8,'#132855');r(x-2,y-11,4,8,'#62d3d1');
  r(x-2,y-13,4,4,'#fcb378');r(x-4,y-5,8,8,'#1b9eaa');r(x-3,y-3,5,4,'#ffe8a4');r(x-4,y-5,2,7,'#a5fffe');
  if(Math.sin(t/410)>.36){r(x+2,y-13,7,1,'#ffefbe');r(x+5,y-16,1,7,'#ffefbe')}
 }
}
;

// ── dusk-film.js ──
'use strict';
// Five seconds to the midnight mooring. Keep the sea, steam, lens and
// reflected lights moving after the crossing. No access to story state.
const drawDuskFilm=(()=>{
 let dim,lit,ship;
 const {round,sin,cos,min,max,PI}=Math;
 function ease(s){s=max(0,min(1,s));return s*s*(3-2*s)}
 return function drawDuskFilm(ctx,x,y,width,height,timeMillis){
  if(width<=0||height<=0)return;
  dim=dim??buildDuskport(false,'horizon');lit=lit??buildDuskport(true,'horizon');ship=ship??buildDuskport(true,'ferry');
  const t=max(0,timeMillis||0),s=t/1000,f=ease((s-.28)/4.7),pulse=ease((s-.42)/1.26);
  const scale=min(width/365,height/(438+29*f)),w=width/scale,h=height/scale;
  const viewX=round(max(0,min(dim.width-w,456-w*(.30+.04*f))));
  const lens=456-viewX,water=round(320+86*f+sin(s*2.7)*2),size=.39+.73*f;
  const centre=round(w*(1.16-.56*f)),r=pencil(ctx);
  function halo(u,v,a,c,level=1){
   const g=ctx.createRadialGradient(u,v,0,u,v,a);
   g.addColorStop(0,c);g.addColorStop(1,c.slice(0,7)+'00');
   ctx.globalAlpha=level;ctx.fillStyle=g;ctx.fillRect(u-a,v-a,2*a,2*a);ctx.globalAlpha=1
  }
  function plate(cv){
   ctx.drawImage(cv,-viewX,0);
   // Reflect only the houses on the right so the beacon stays unique.
   const strip=224;
   for(let u=cv.width,n=0;u<w;u+=strip,n++){
    ctx.save();ctx.translate(u+(n%2?0:strip),0);if(n%2===0)ctx.scale(-1,1);
    ctx.drawImage(cv,cv.width-strip,0,strip,cv.height,0,0,strip,cv.height);ctx.restore()
   }
  }
  ctx.save();
  ctx.beginPath();ctx.rect(x,y,width,height);ctx.clip();ctx.translate(x,y);ctx.scale(scale,scale);
  ctx.imageSmoothingEnabled=false;
  ctx.fillStyle='#113357';ctx.fillRect(0,0,w,h);
  if(pulse!==1)plate(dim);
  if(pulse>0){ctx.globalAlpha=pulse;plate(lit);ctx.globalAlpha=1}
  if(s<2.9)r(0,0,w,h,'rgba(5,8,39,'+(.46*(1-ease(s/2.9)))+')');
  for(let j=0;j<22;j++){
   const u=(j*137+31)%w,v=7+j*47%59;
   if(sin(j*6.3+s*3)>.51){r(u-2,v,5,1,'#e3dafa');r(u,v-2,1,5,'#fffadd')}
  }
  // Sweep across the bay to find the ship, then return to the horizon.
  if(pulse>0){
   const sweep=ease((s-.53)/2.15),z=ease((s-2.8)/1.63);
   const u=lens+w*(-1.3+2.1*sweep)+w*.28*sin((s-3)*1.3)*z;
   const v=86+(water-100)*sin(PI*(.20+.40*sweep))*(1-z)+56*cos(s*1.4)*z;
   const a=Math.atan2(v-82,u-lens),d=w*1.42;
   ctx.save();ctx.translate(lens,82);ctx.rotate(a);
   const g=ctx.createLinearGradient(0,0,d,0);g.addColorStop(0,'#fffddaeb');g.addColorStop(.4,'#ffe98a7c');g.addColorStop(1,'#ffe18500');
   ctx.fillStyle=g;ctx.globalAlpha=pulse;
   ctx.beginPath();ctx.moveTo(0,-5);ctx.lineTo(d,-d*.153);ctx.lineTo(d,d*.153);ctx.lineTo(0,5);ctx.closePath();ctx.fill();ctx.restore();
   halo(lens,82,50,'#fffbc8cd',pulse);r(lens-24,81,49,2,'#fffef3')
  }
  // Distorted lantern reflections across the wake.
  for(let k=0;k<200;k++){
   const u=(k*197+sin(k+s)*7)%w,v=315+k*17%max(1,h-315);
   r(u,v,4+k%14,1,k%5?'#45d9cb82':'#f7de88a3')
  }
  for(let k=0;k<100;k++){
   const u=(k*89%246-124)*size,v=(k*33+22)%69;
   r(centre+u+sin(k+s*2)*4,water+v,5+k%17,1+k%2,k%3?'#ef625b9d':'#ffc663be')
  }
  ctx.save();ctx.translate(centre,water);ctx.scale(size,size);
  for(let j=0;j<26;j++){
   const q=(j/13+s*.46)%1,u=(j%2?25:-20)+q*(32-20*f),v=-106-q*61;
   const a=round(q*11)+2;
   ctx.globalAlpha=(1-q)*.36;
   r(u-a,v-a,a*2,a*1.5,'#e4cee4');r(u-a-3,v-a+3,a*2,a,'#eddee7')
  }
  ctx.globalAlpha=1;
  ctx.drawImage(ship,-155,-140);
  for(const v of [-78,78])halo(v,-98,23,'#ffd656a2');
  for(let k=0;k<64;k++){
   const f1=(k*.39+s*.95)%1,u=(k%2?111:-113)+f1*(k%2?62:-25),v=sin(f1*PI)*(-3-k%6)+k%7;
   ctx.globalAlpha=(1-f1)*(.95-.45*f);
   r(u,v,2+k%9,2,k%3?'#a6fff9':'#49c8c7')
  }
  ctx.restore();
  // Paper lights rise over the quays once the ship is home.
  if(f>.44)for(let k=0;k<28;k++){
   const q=(s*.097+k*.317)%1,u=(31+k*137)%w+8*sin(k+s*.8),v=258-q*256;
   halo(u,v,13,'#ffb632a9',sin(q*PI)*ease((f-.44)/.56));
   ctx.globalAlpha=sin(q*PI)*ease((f-.44)/.56);
   r(u-2,v,5,5,'#ffa145');r(u-1,v,3,4,'#fff4b4');ctx.globalAlpha=1
  }
  ctx.restore()
 }
})();
;

// ── dusk-art.js ──
'use strict';
function straitSign(c,t){
 const u=px(42),v=py(28),r=pencil(c);
 r(u-3,v-23,6,23,'#331c32');r(u-2,v-23,3,21,'#b05e48');
 r(u-18,v-30,36,17,'#1a1634');r(u-16,v-28,32,13,'#faaf5b');r(u-15,v-27,30,11,'#673249');
 for(let k=0;k<3;k++)for(let i=-3;i<=3;i++)r(u-11+k*8+3-Math.abs(i),v-22+i,3,1,'#fff3aa');
 lantern(c,u+21,v);r(u+20,v-31+Math.sin(t/400)*2,2,2,'#ffeeaa')
}
// The lantern gallery. Metal arcs, deep blue glass, copper lens and a lit compass rose.
function buildBeacon(){
 const W=25,H=24,cv=tileCanvas(W*16,H*16),c=cv.getContext('2d'),r=pencil(c),blocked=new Set();
 const ink='#0f1831',edge='#384064',brass='#bc6d40',glow='#ffd572',ivory='#fff4b4';
 const rect=(x,y,w,h,col,stroke=ink)=>{r(x-1,y-1,w+2,h+2,stroke);r(x,y,w,h,col)};
 const oval=(x,y,w,h,col)=>{for(let j=-h;j<=h;j++){let a=Math.round(w*Math.sqrt(1-j*j/h/h));r(x-a,y+j,a*2+1,1,col)}};
 const rand=prng(8174);
 r(0,0,400,384,'#0f1b34');
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dx=Math.abs(12-x),dy=Math.abs(14-y);
  if(dy>6||dx>8||dx+dy>11||y<=10&&dx<=3||y===20&&dx>2)blocked.add(x+','+y)
 }
 for(let j=0;j<16;j++){
  const a=170-j*3;
  oval(200,223+j*4,a,82-j*4,j%4===0?'#915648':j%4===1?'#58354a':ink)
 }
 for(let j=0;j<10;j++)for(let k=0;k<11;k++){
  const x=2+k*38+(j%2)*19,y=j*12;
  r(x,y,37,11,rand()>.55?'#273252':'#30355a');r(x,y+1,37,1,'#3d4970')
 }
 for(let i=0;i<5;i++){
  const u=200+(i-2)*69;
  rect(u-34,15,68,109,'#151e3c',brass);
  for(let j=0;j<10;j++)r(u-28,20+j*8,56,8,['#172151','#212564','#29316c','#3c3479','#563a7b','#95487e','#d16a82','#fa9074','#26618a','#163e69'][j]);
  for(let j=0;j<23;j++)r(u-26+rand()*51,20+rand()*42,1,1,ivory);
  for(let j=0;j<20;j++)r(u-27+rand()*42,86+rand()*13,8,1,rand()>.7?brass:'#448fb5');
  if(i===3){oval(u+10,48,10,10,ivory);oval(u+14,45,9,10,'#393476')}
  for(let side of [-1,1]){
   const x=u+side*31;
   rect(x-3,12,6,104,brass);r(x-2,13,2,100,glow);
   for(let k of [11,21,94,104,109])rect(x-6,k,12,4,k===104?glow:brass)
  }
  for(let v of [31,76])rect(u-28,v,56,2,'#69495b');
  rect(u-29,102,58,7,'#894744');r(u-29,102,58,2,glow)
 }
 for(let j=0;j<14;j++){
  let y=114+16*j,width=Math.min(10,6+j,17-j);
  for(let i=-width;i<width;i++){
   const x=200+i*16;
   r(x,y,15,15,['#35446b','#394973','#3e5076','#46587f'][Math.floor(rand()*4)]);
   r(x,y,15,1,'#566795');r(x,y+13,15,2,'#283654')
  }
  for(let s of [-1,1]){
   const x=200+width*16*s;
   rect(x-3,y-4,6,18,brass);r(x-1,y-4,2,18,glow);
   if(j%3===1){rect(x-7,y-28,14,37,'#493249');rect(x-9,y-32,18,5,brass);r(x-8,y-32,16,2,glow);lantern(c,x,y-19)}
  }
 }
 for(let k=0;k<8;k++){
  const y=318+k*5;rect(158-k,y,84+2*k,4,edge);r(158-k,y,84+2*k,1,'#8193b0');r(184,y,32,4,'#923c52');
  for(let x of [184,214])r(x,y,2,4,glow)
 }
 for(let [radius,col] of [[80,ink],[77,brass],[75,glow],[72,'#1e355b'],[64,'#127083'],[62,'#163053']])oval(200,234,radius,Math.floor(radius*.74),col);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,k=i%2?34:57;
  for(let j=0;j<k;j++){
   const length=11*(1-j/k);
   for(let v=-length;v<=length;v++)r(200+j*Math.cos(a)+v*Math.sin(a),234+(j*Math.sin(a)-v*Math.cos(a))*.74,2,2,v>0?ivory:brass)
  }
 }
 oval(200,234,15,12,ink);oval(200,234,11,8,'#4debd3');
 for(let i=0;i<6;i++){oval(200,148+i*4,69-i*2,14,i%2?ink:brass)}
 rect(138,120,124,29,'#323352');
 for(let i=0;i<13;i++)rect(144+i*9,126,3,17,glow);
 oval(200,120,64,14,ink);oval(200,119,63,13,glow);oval(200,117,60,12,'#347e90');
 return {W,H,cv,blocked,surf:[],decor:[]}
}
function drawBeaconRoom(c,t){
 const r=pencil(c),s=progress.dusk,pi=Math.PI;
 const glow=c.createRadialGradient(200,80,7,200,80,110);
 glow.addColorStop(0,s.lit?'#fff5a6ef':'#3ee8eddc');glow.addColorStop(1,'#50f5ff00');r(80,0,240,200,glow);
 for(let i=0;i<7;i++){
  c.beginPath();c.arc(200,80,53-i*7,0,pi*2);
  c.strokeStyle=i%2?'#fff7b6':'#d28041';c.lineWidth=i<2?5:2;c.stroke()
 }
 for(let i=0;i<8;i++){
  const a=i*pi/4+t/4100;r(198+52*Math.cos(a),78+52*Math.sin(a),5,5,'#fffddd')
 }
 if(!s.won){
  const img=images.Riptalon;
  if(img?.width){
   let scale=Math.min(141/img.width,109/img.height),w=img.width*scale,h=img.height*scale;
   c.save();c.imageSmoothingEnabled=true;c.drawImage(img,200-w/2,143-h+Math.sin(t/461)*3,w,h);c.restore()
  }
 }else{
  const y=84+Math.sin(t/500)*2;
  for(let j=0;j<6;j++)r(182+j,y+j,36-2*j,1,j===0?'#fff9a3':'#e55036');
  for(let j=0;j<17;j++)r(198-Math.floor(j*.68),y-20+j,1+Math.floor(j*.68),1,'#fff6ce');
  r(200,y-25,2,27,'#593358');r(202,y-24,9,5,'#f35647')
 }
 for(let i=0;i<27;i++){const u=(i*.31+t/2800)%1;r(200+Math.sin(i*23+u)*93,151-u*136,2,2,i%3?'#fff8a3':'#a5ffff')}
}
;

// ── buoys.js ──
'use strict';
// Tide currents carry the boat to the last clear square. Passing a lamp is sufficient.
const tideRuns=[
 {n:5,rocks:[22,19,3,10],lamps:[7,16],home:4,start:20},
 {n:5,rocks:[13,21,10,8],lamps:[16,23],home:4,start:20},
 {n:6,rocks:[29,15,19,6,2],lamps:[12,7,22],home:5,start:30}
];
const buoyNames={left:'Left',right:'Right',up:'Up',down:'Down'};
function startBuoys(id){
 if(!inDusk()||(id?scene!=='beacon'||!progress.dusk.won:scene!=='dusk'||progress.dusk.rescue!==2))return;
 const track=id?2:Number(progress.fen.plant==='fen'),cfg=tideRuns[track];
 openPanel('buoys',{id,track,pos:cfg.start,mask:0,steps:0,history:[],hint:'',slide:null})
}
function sailRay(cfg,pos,mask,dir){
 const {n,lamps,rocks}=cfg,[dx,dy]=dirs[dir];
 let x=pos%n,y=Math.floor(pos/n);
 const path=[];
 while(x+dx>=0&&x+dx<n&&y+dy>=0&&y+dy<n&&!rocks.includes((y+dy)*n+x+dx)){
  x+=dx;y+=dy;pos=y*n+x;path.push(pos);
  const lamp=lamps.indexOf(pos);if(lamp>=0)mask|=1<<lamp
 }
 return {pos,mask,path}
}
function docked(cfg,pos,mask){return cfg.home===pos&&mask===(1<<cfg.lamps.length)-1}
function buoyHint(d){
 const cfg=tideRuns[d.track],queue=[[d.pos,d.mask,'']],seen=new Set();
 for(const [p,m,first] of queue){
  if(docked(cfg,p,m))return first;
  const key=p+':'+m;if(seen.has(key))continue;
  seen.add(key);
  for(const dir of Object.keys(dirs)){
   const move=sailRay(cfg,p,m,dir);
   if(move.pos!==p)queue.push([move.pos,move.mask,first||dir])
  }
 }
 return 'reset'
}
function sailInput(cmd){
 const d=modal;if(d?.type!=='buoys'||d.slide)return;
 if(cmd==='reset')return startBuoys(d.id);
 if(cmd==='hint'){d.hint=buoyHint(d);sayLive('Try '+(buoyNames[d.hint]||'Reset'));return}
 if(cmd==='undo'){
  if(d.history.length){[d.pos,d.mask]=d.history.pop();d.steps--;d.hint=''}
  return
 }
 if(!dirs[cmd])return;
 const next=sailRay(tideRuns[d.track],d.pos,d.mask,cmd);
 if(!next.path.length)return;
 d.hint='';d.history.push([d.pos,d.mask]);
 d.slide={...next,from:d.pos,started:now,ms:130+next.path.length*83};
 if(reduced)finishSlide(d)
}
function finishSlide(d){
 if(modal!==d||!d.slide)return;
 const cfg=tideRuns[d.track];d.pos=d.slide.pos;d.mask=d.slide.mask;d.steps++;d.slide=null;
 if(!docked(cfg,d.pos,d.mask))return;
 const s=progress.dusk,again=d.id?s.lit:s.west&&s.east;
 s.best[d.id]=Math.min(s.best[d.id]||d.steps,d.steps);
 if(!d.id)s.west=s.east=true;else s.lit=true;
 remember();
 if(d.id&&!again){portReturn();return}
 openPanel('mooring',{id:d.id,count:d.steps,again})
}
function duskKeys(k,dir){
 const type=modal?.type;
 if(type==='buoys'){
  if(k==='escape')closePanel();else if(dir)sailInput(dir);
  else if(k==='r')sailInput('reset');else if(k==='h')sailInput('hint');else if(k==='1')sailInput('undo');
  return true
 }
 if(type==='duskIntro'){
  if(k==='escape')openPanel('title');
  if(['1','2','enter',' '].includes(k))beginDuskPreview(k==='2'?'wood':'fen');
  return true
 }
 if(type==='homecoming'){
  if(['escape','enter',' ','e'].includes(k))dockFerry();
  return true
 }
 return false
}
function buoyScreen(d){
 if(d.slide&&now-d.slide.started>=d.slide.ms){finishSlide(d);if(d!==modal){draw();return}}
 const wide=H<515&&W>=480;
 const {x,y,w,h,b,cx}=centered(wide?746:458,wide?478:634),cfg=tideRuns[d.track],{n,rocks,lamps,home}=cfg;
 const side=Math.floor(wide?Math.min(h-30,w*.49):Math.min(w-34,h-234));
 const X=wide?x+15:cx-side/2,Y=wide?y+(h-side)/2:y+Math.min(105,(h-side)*.36);
 const l=wide?X+side+15:x+16,a=x+w-16-l,mid=l+a/2;
 const t=reduced?0:now,cell=side/n;
 const xx=k=>X+(k%n+.5)*cell,yy=k=>Y+(Math.floor(k/n)+.5)*cell;
 const delta=d.slide?clamp((now-d.slide.started)/d.slide.ms,0,1):0;
 const boat=d.slide,frac=delta*delta*(3-2*delta);
 const mask=boat?boat.path.slice(0,Math.round(frac*boat.path.length)).reduce((m,k)=>lamps.includes(k)?m|(1<<lamps.indexOf(k)):m,d.mask):d.mask;
 const total=lamps.filter((p,i)=>mask&(1<<i)).length;
 text(d.id?'The midnight ferry':d.track?'Eastern channel':'Western channel',l,y+26,20,cream,'left',900,a-40);
 closeButton(x+w-26,y+26);
 text('Sail until a reef or the edge stops you.',l,y+52,14,dim,'left',600,a);
 text('Collect all lights, then stop at the tower.',l,y+71,14,aqua,'left',700,a);
 box(X-5,Y-5,side+10,side+10,7,'#0d1831','#5b8194',1.5);
 for(let k=0;k<n*n;k++){
  let u=xx(k),v=yy(k);
  box(u-cell/2+1,v-cell/2+1,cell-2,cell-2,3,(Math.floor(k/n)+k%n)%2?'#105278':'#11496e');
  g.save();g.translate(u,v);g.scale(cell/40,cell/40);
  const r=pencil(g);
  for(let j=-1;j<2;j++){
   const q=Math.round(Math.sin(t/550+k+j)*4);
   r(q+j*8-4,j*10,7,1,'#357c99');r(q+j*8,j*10-1,4,1,'#2d6993')
  }
  if(rocks.includes(k)){
   disk(0,5,14,'#65b1ba');disk(0,5,12,'#268593');
   shape([[-15,7],[-11,-5],[-4,-7],[0,-15],[8,-11],[15,8],[6,12],[-4,11]],'#3b4161','#101e39',1.5);
   shape([[-13,5],[-10,-4],[-4,-6],[-6,2]],'#8989a4');
   shape([[-4,-5],[0,-14],[7,-10],[2,-9],[1,-2],[-4,4]],'#abb1bc');
   shape([[2,-9],[7,-10],[12,4],[7,1],[4,6]],'#646787');
   r(-10,12,9,1,aqua);r(6,11,6,1,aqua)
  }
  if(k===home){
   if(total===lamps.length)disk(0,0,18,'#fbd36957',gold);
   shape([[-7,12],[-4,-7],[4,-7],[7,12]],cream,ink,1.3);
   r(-5,0,11,5,'#ec6547');r(-8,11,17,3,ink);r(-5,-11,11,5,gold);r(-3,-11,3,5,'white');
   r(-7,-7,15,2,ink);shape([[-8,-12],[0,-17],[8,-12]],'#ff6447',ink);
   r(-2,8,4,5,ink)
  }
  const ix=lamps.indexOf(k);
  if(ix>=0){
   if(mask&(1<<ix))text('✓',0,0,15,aqua,'center',900);
   else{
    g.translate(0,Math.sin(t/315+k)*1.5);disk(0,0,14,'#ffef942c');
    shape([[-9,0],[-3,-3],[0,-12],[3,-3],[9,0],[3,3],[0,12],[-3,3]],gold,'#fff4ae',1.2);
    disk(0,0,3,'white')
   }
  }
  g.restore()
 }
 for(let dir of Object.keys(dirs)){
  const {path}=sailRay(cfg,d.pos,d.mask,dir);
  if(!boat)for(let p of path){
   if(!lamps.includes(p)&&p!==home)disk(xx(p),yy(p),dir===d.hint?3.8:2.2,dir===d.hint?gold:'#93eac1a3');
   hit(xx(p)-cell/2,yy(p)-cell/2,cell,cell,buoyNames[dir]+' lane',()=>sailInput(dir))
  }
 }
 const u=boat?xx(d.pos)+(xx(boat.pos)-xx(d.pos))*frac:xx(d.pos);
 const v=boat?yy(d.pos)+(yy(boat.pos)-yy(d.pos))*frac:yy(d.pos);
 g.save();g.translate(u,v+Math.sin(t/403)*1.5);g.scale(cell/40,cell/40);
 disk(0,1,16,'#0a2f52b5',aqua,1.4);
 shape([[-14,4],[14,4],[8,11],[-8,11]],'#fa6d49',ink,1.5);
 shape([[-1,1],[-1,-13],[-11,1]],cream);shape([[2,1],[2,-10],[11,1]],gold);
 box(-12,4,24,2,1,cream);g.restore();
 const bh=wide?Math.min(53,(h-162)/2):Math.min(53,(h-side-157)/2),by=b-18-bh*2-9;
 const info=d.hint?'Hint   ·   '+(buoyNames[d.hint]||'Reset'):(total===lamps.length?'Sail to the tower':total+' / '+lamps.length+' lights');
 text(info,l,by-22,15,gold,'left',800,a*.63);text(d.steps+' moves',l+a,by-22,14,dim,'right',700,a*.36);
 const width=(a-18)/4;
 ['left','up','down','right'].forEach((dir,j)=>{
  const ok=sailRay(cfg,d.pos,d.mask,dir).path.length;
  button(l+j*(width+6),by,width,bh,['←','↑','↓','→'][j],()=>sailInput(dir),!ok?'off':dir===d.hint?'gold':'sea')
 });
 ['Undo','Reset','Hint'].forEach((cmd,i)=>button(l+i*(a+7)/3,by+bh+9,(a-14)/3,bh,cmd,()=>sailInput(cmd.toLowerCase()),i===0&&!d.steps?'off':i===2?'gold':'subtle'))
}
;

// ── dusk.js ──
'use strict';
// Chapter eleven. Store milestones only. No account, team or battle inventory writes.
const duskStops={dusk:[68,37],clockworks:[23,32],beacon:[12,18],nightferry:[27,32]};
const portFolk=[{kind:'portMarina',skin:'marina',x:68,y:29},{kind:'portIona',skin:'iona',x:81,y:24}];
const inDusk=(id=scene)=>Object.hasOwn(duskStops,id);
function newDusk(){
 return {arrived:false,met:false,clock:false,west:false,east:false,won:false,lit:false,done:false,bottle:false,pin:false,best:[0,0],
  rescue:0,gears:0,lantern:false,rivals:[],found:[],used:0}
}
function restoreDusk(data,open){
 const s=newDusk(),d=data.dusk;
 if(!open||d?.arrived!==true)return s;
 s.arrived=true;s.met=d.met===true;s.clock=s.met&&d.clock===true;
 for(const side of ['west','east'])s[side]=s.clock&&(d[side]===true||(data.fen.plant==='fen')===(side==='west'));
 // Retain completed milestones and old lantern-room saves without making
 // anyone repeat the buoy courses. New saves progress through both floors.
 const both=s.east&&s.west;
 s.rescue=both?2:s.clock&&[1,2].includes(d.rescue)?d.rescue:0;
 s.gears=!both?0:d.won===true||d.gears==null&&data.area==='beacon'?2:[1,2].includes(d.gears)?d.gears:0;
 s.won=both&&d.won===true;
 s.lit=s.won&&d.lit===true;s.done=s.lit&&d.done===true;
 s.lantern=s.lit&&(s.done||d.lantern===true);
 lastFerry.restore(s,d);
 s.bottle=d.bottle===true;s.pin=s.bottle&&d.pin===true;
 s.best=s.best.map((_,i)=>Number.isSafeInteger(d.best?.[i])&&d.best[i]>0&&(i?s.lit:s.east&&s.west)?d.best[i]:0);
 return s
}
function duskChart(id){
 const lit=progress.dusk.lit;
 if(id==='beacon')return maps.beacon=maps.beacon??buildBeacon();
 if(id==='clockworks'||id==='nightferry')return maps[id]??=buildPortRoom(id);
 // Replace the large harbour layer when the ship comes home.
 if(maps.port?.moored!==lit){
  maps.port=buildPortLand(lit);maps.port.moored=lit
 }
 return maps.port
}
function duskSites(){
 const s=progress.dusk;
 const site=(kind,name,x,y,w,h,action='Check')=>({kind,name,x,y,w,h,action,type:'site'});
 if(scene==='beacon')return [
  site('stairs','Clockworks',12,20,80,19,'Leave'),
  {...site('duel',s.won&&!s.lit?'Fresnel lens':'Riptalon',12,10,127,110,s.lit?'Rematch':s.won?'Steer':'Meet'),type:'guardian'}
 ];
 const list=[...lastFerry.items(),...duskTracks.filter(o=>o.area===scene)];
 if(scene==='clockworks')return [...list,site('portDown','Duskport',23,34,64,25,'Exit'),site('portUp','Lantern room',23,9,78,40,'Climb')];
 if(scene==='nightferry')return [...list,site('gangway','Duskport',27,35,72,25,'Leave')];
 return [...list,site('straitBack','Route 10',68,40,76,15,'Cross'),site('clock','Tide clock',52,17,98,129),
  site('west','West brazier',48,30,65,59,s.west?'Look':'Light'),site('east','East brazier',88,30,65,59,s.east?'Look':'Light'),
  site('tower','Lighthouse',68,14,112,185,'Enter'),site('ferryPier','Midnight ferry',84,18,214,106,s.lit?'Board':'Look'),
  ...(s.bottle?[]:[site('bottle','Sea glass',44,21,20,18,'Pick up')])]
}
function duskGoal(){
 const s=progress.dusk,goal=(target,title)=>({target,title});
 if(scene==='beacon')return !s.won?goal('duel','Meet Riptalon'):!s.lit?goal('duel','Guide the ferry'):goal('stairs','Down the stairs');
 if(scene==='nightferry')return !s.lantern?goal('portLantern','Find the waving child'):goal('portTicket',s.done?'Read the ticket':'Search first class');
 if(scene==='clockworks')return s.lit?goal('portDown','Return to the port'):s.gears===0?goal('portWeight','Balance the weights'):
  s.gears===1?goal('portPrism','Align the prism'):goal('portUp','Climb to the lens');
 if(!s.met)return goal('portMarina','Meet Keeper Marina');
 if(!s.clock)return goal('clock','Wind the tide clock');
 if(s.rescue===0)return goal('portBell','Raise the diving bell');
 if(s.rescue===1)return goal('portFlags','Signal the lifeboats');
 if(!s.west)return goal('west','Light the west brazier');
 if(!s.east)return goal('east','Light the east brazier');
 if(!s.lit)return goal('tower','Climb the lighthouse');
 if(!s.done)return goal('ferryPier','Board the ferry');
 if(!s.bottle)return goal('bottle','Find the glint');
 if(!s.pin)return goal('portIona','Show Iona the note');
 return goal('ferryPier','Sail to Mirror Shoals')
}
function duskLog(){
 const s=progress.dusk;
 return [[s.met,'Meet Marina in Duskport'],[s.clock,'Wind the tide clock'],[s.rescue===2,'Signal the lifeboats'],[s.west&&s.east,'Harbour lights   '+(+s.west + +s.east)+' / 2'],[s.gears===2,'Repair the lighthouse'],[s.won,'Win Riptalon’s trust'],[s.lit,'Guide the midnight ferry home'],[s.done,'Search the ferry'],[s.pin,'Extra  ·  A note for Iona']]
}
function arrivePort(east){
 if(!east)return enterRegion('fen',42,28,'left');
 const s=progress.dusk,first=!s.arrived;
 s.arrived=true;enterRegion('dusk',68,37,'up');
 toast(first?'Chapter 11   ·   The Last Ferry':'Duskport   ·   South bridge')
}
function portHint(msg,who='marina'){
 const next=duskGoal();talk(who,[msg],next.title,()=>go(next.target))
}
function meetDusk(o){
 const s=progress.dusk,fen=progress.fen.plant==='fen';
 switch(o.kind){
  case 'straitBack':return takeRoad(9,true);
  case 'portMarina':
   if(s.met)return portHint(s.done?'Keep Lyra’s ticket dry. I’ve marked those islands on your chart.':s.lit?'The ferry’s moored at the east pier. The cabin light is still on.':s.clock?'Both braziers feed the great lens above the harbour. Follow their glow.':'Follow the western quay. Listen for the tick under your feet.');
   s.met=true;remember();
   const call=progress.roads?.strait?.beam;
   return talk('marina',[...(call==='gold'?['I saw your amber light. A little girl on the ferry held her lamp up to the glass. She was waving.']:
    call==='blue'?['Your blue beam found the ferry’s wake. It keeps crossing itself, like someone sewing a button.']:[]),
    'You made it. The midnight ferry is out there in the fog. I can hear her bell, but I can’t get a light to her.','The clock stopped at 11:59. Wind it and watch the braziers. Your glass lily might still have a little sunshine to spare.'],'Find the clock',()=>go('clock'));
  case 'portIona':
   if(s.bottle&&!s.pin){
    s.pin=true;remember();
    return talk('iona',['That’s my handwriting. “Count the stars below the boat.” I wrote that on the night I vanished.','I only remember throwing it overboard… from the sky. Take my anchor pin. If you ever see the stars below you, hold on tight.'],'Take anchor pin')
   }
   return talk('iona',[s.pin?'An anchor for a pilot. Funny, isn’t it? I’m glad you have it.':'Did you see that flash by the western seawall? Green glass, just below the clock.'],s.pin?'Done':'Investigate',s.pin?closePanel:()=>go('bottle'));
  case 'bottle':
   if(s.bottle)return;
   s.bottle=true;remember();
   return talk('iona',['A bottle! The note inside is signed “Iona”. One line is circled three times. “Count the stars below the boat.”'],'Find Iona',()=>go('portIona'));
  case 'clock':
   if(!s.met)return portHint('Marina is waving from the south bridge. She has the winding key.');
   if(s.clock)return portHint(s.lit?'Midnight, at last.':'The minute hand trembles. A bell rings somewhere beyond the mist.');
   s.clock=true;s[fen?'west':'east']=true;remember();
   return portHint(fen?'As you turn the key, the Glassfen lily shines in the clock face. Its reflection leaps across the water and lights the west brazier. There’s a bell ringing under the boatyard. Bring it up.':'A root from Verdant Hollow threads through the gears. A golden pulse runs along it and lights the east brazier. Haul up the diving bell at the boatyard.');
  case 'east':case 'west':
   if(!s.clock)return portHint('The clockwork below this bowl is still. The brass dial reads 11:59.');
   if(s[o.kind]&&o.kind===(fen?'west':'east'))return portHint(fen?'Glass petals shimmer inside the flame.':'Tiny green leaves turn in the flame.');
   if(s.rescue<2)return portHint('The lifeboat crew must mark a safe channel before you sail.');
   return startBuoys(0);
  case 'tower':
   if(!s.east||!s.west)return portHint('Two flames are engraved on the door. Both must burn before the lock will turn.');
   return enterRegion('clockworks',23,32,'up');
  case 'portDown':return enterRegion('dusk',68,15,'down');
  case 'portUp':
   if(s.gears!==2)return portHint('The staircase turns with the lens. Fix the mechanism to lower it.');
   return enterRegion('beacon',12,18,'up');
  case 'stairs':return enterRegion('clockworks',23,11,'down');
  case 'gangway':return enterRegion('dusk',84,18,'down');
  case 'duel':
   if(s.won&&!s.lit)return startBuoys(1);
   return lastFerry.guardian();
  case 'ferryPier':
   if(!s.lit)return portHint('An empty rope swings against the quay. The ferry is still out there.');
   return s.done?lastFerry.board():enterRegion('nightferry',27,32,'up');
 }
}
function endBeaconBattle(won){
 if(scene!=='beacon'||!modal?.dusk||modal.type!=='trainingBattle')return;
 closePanel();stageFade=now;
 if(progress.dusk.lit){
  toast(won?'Riptalon salutes you.':'Riptalon waits beside the lens.');draw();return
 }
 if(won===true){
  progress.dusk.won=true;remember();
  talk('marina',['See the tiny ship between those fins? You and '+playerPartner()+' can guide the ferry home. Steer that spot of light on the lens.',lyraMoment(11)],'Guide the ferry',()=>startBuoys(1))
 }else toast('Check your team’s HP. Return to Riptalon to try again.');
 draw()
}
// This is the state of a clean, completed Ch. 10 playthrough, isolated in memory.
let previewMode=false,savedJourney=null;
function previewDusk(){
 if(chartBeta)return;
 if(!previewMode)savedJourney=progress;
 previewMode=true;starPreview=false;deepPreview=false;kilnPreview=false;originPreview=false;finalePreview=false;
 progress=previewCheckpoint();progress.deep=newDeep();progress.star=newStar();progress.dusk=newDusk();
 place('sanctum',11,17,'up');openPanel('duskIntro')
}
function beginDuskPreview(garden){
 if(!previewMode||modal?.type!=='duskIntro')return;
 progress.fen.plant=garden;takeRoad(9)
}
function leavePreview(){
 progress=savedJourney;savedJourney=null;previewMode=false;starPreview=false;deepPreview=false;kilnPreview=false;originPreview=false;finalePreview=false;
 place('city',22,18,'down');hasMoved=!!progress.stage
}
function previewCheckpoint(){
 if(chartBeta)return fresh();
 return {finale:newFinale(),origin:newOrigin(),kiln:newKiln(),"roads":{"won":[0,1,2,3,4,5,6,7,8],"notes":[0,1,2,3,4,5,6,7,8],"active":-1,"back":false},"fen":{"arrived":true,"met":true,"bells":["westCap","eastCap"],"best":[2,3,6],"won":true,"seed":true,"plant":"wood","compass":false,"returned":false,"spar":false,"pin":false},"iron":{"arrived":true,"met":true,"wheels":["westWheel","eastWheel"],"best":[2,3,5],"won":true,"key":true,"home":true,"tool":false,"delivered":false,"spar":false,"pin":false},"wind":{"arrived":true,"met":true,"flock":true,"mills":["westMill","eastMill"],"best":[6,7,9],"won":true,"plume":true,"read":true,"parcel":false,"delivered":false,"spar":false,"pin":false},"ice":{"arrived":true,"met":true,"bells":["westBell","midBell","eastBell"],"mirrors":["west","east"],"bridge":true,"won":true,"prism":true,"decoded":true,"scarf":false,"gift":false,"spar":false,"pin":false},"storm":{"arrived":true,"brief":true,"rods":["west","east"],"cells":["west","east"],"power":true,"won":true,"lens":true,"reply":"lyra","record":false,"delivered":false,"race":false,"medal":false},"wood":{"arrived":true,"met":true,"rubbing":true,"runes":["dew","fern","sun"],"open":true,"victory":true,"sigil":true,"read":true,"pin":false,"spar":false},"fire":{"arrived":true,"briefed":true,"gloves":true,"vents":["westVent","eastVent"],"bridge":true,"won":true,"crown":true,"helped":false},"wins":["rivenReef","nella"],"visited":true,"low":true,"advice":true,"crest":true,"message":true,"stage":4,"lit":[0,1,2],"area":"sanctum","sightings":["Gustrel","Coralith","Razorfinn","Emberfang","Mossback","Voltrix","Frosthorn","Zephyris","Ferravex","Gearmantis","Virofang","Venomcoil"],"lead":"Tideclaw","forged":true,"rang":true,"sailed":true,"shell":true,"letter":0}
}

function portReturn(){
 enterRegion('dusk',68,15,'down');openPanel('homecoming',{started:now})
}
function dockFerry(){
 if(modal?.type!=='homecoming'||!progress.dusk.lit)return;
 enterRegion('dusk',68,15,'down');toast('Midnight  ·  The ferry is home')
}
function homecomingScreen(d){
 const elapsed=reduced?5600:now-d.started;
 if(City3.active()&&City3.draw()){
  const title=elapsed<1680?'The minute hand moves.':elapsed<3360?'A light cuts through the fog.':'Midnight in Duskport';
  fenTravelBand(title,'THE LAST FERRY',clamp(elapsed/5600,0,1),elapsed<4700?'Skip crossing':'Go ashore',dockFerry);return
 }
 g.fillStyle='#08152d';g.fillRect(0,0,W,H);
 const w=Math.min(W,1.89*(H-94)),h=Math.min(H-94,w*1.34),y=(H-h)*.5-15;
 drawDuskFilm(g,(W-w)*.5,y,w,h,elapsed);
 const title=elapsed<1800?'The minute hand moves.':elapsed<3700?'A light cuts through the fog.':'Midnight in Duskport';
 text(title,W*.5,y*.48,Math.min(24,Math.max(16,y*.27)),cream,'center',900,W-30);
 const by=(y+h+H)*.5-21;
 button(W*.5-111,by,222,42,elapsed<4700?'Skip crossing':'Go ashore',dockFerry,elapsed<4700?'subtle':'gold')
}
function duskScreen(d){
 if(d.type==='buoys')return buoyScreen(d);
 const intro=d.type==='duskIntro',end=d.type==='duskEnd',wide=H<452&&W>475;
 const {x,y,w,h,b,cx}=centered(wide?726:470,wide?428:intro?650:590);
 const col=wide?Math.round(w*.43):0,l=x+16+col,a=w-32-col,mid=l+a/2;
 const t=reduced?0:now,head=wide?y+22:y+27,title=head+(wide?29:31);
 const label=intro?'CHAPTER 11   /   PREVIEW':end?'CHAPTER 11 COMPLETE':d.id?'FERRY CROSSING':'BOTH BRAZIERS LIT';
 const headline=intro?'The Last Ferry':end?'A ticket for tomorrow':d.id?'Safe passage':'A path through the fog';
 const close=intro?()=>openPanel('title'):closePanel;
 text(label,l,head,13,aqua,'left',800,a-32);closeButton(x+w-27,y+25,close);
 text(headline,l,title,22,cream,'left',900,a);
 const bh=wide?41:46,by=b-bh-17,base=by-(intro?39:13);
 const footer=base-(intro?79:end?110:54);
 const ax=wide?x+15:l,ay=wide?y+15:title+25,aw=wide?col-13:a,ah=wide?h-30:footer-ay-14;
 if(ah>12){
  g.save();g.beginPath();g.roundRect(ax,ay,aw,ah,10);g.clip();
  drawDuskFilm(g,ax,ay,aw,ah,intro||!end&&!d.id?100:5200+t%25000);
  g.restore()
 }
 if(intro){
  text('The ferry is missing. The clock has stopped.',mid,footer+7,14,cream,'center',700,a);
  text('Where did you plant the glass seed?',mid,footer+31,15,gold,'center',800,a);
  text('Your choice lights one side of the harbour.',mid,footer+54,13,dim,'center',600,a);
  text('Preview progress stays separate and is discarded.',mid,by-24,12,aqua,'center',600,a);
  button(l,by,a*.44-4,bh,'Glassfen',()=>beginDuskPreview('fen'),'sea');
  button(l+a*.44+4,by,a*.56-4,bh,'Verdant Hollow',()=>beginDuskPreview('wood'))
 }else if(end){
  const v=footer;
  box(l,v,a,100,8,'#ffe5ad','#ffbf63',2);
  text('D U S K P O R T     /     0 0 : 0 0',l+14,v+18,12,'#87503d','left',800,a-27);
  text('Starfall Isles',l+14,v+45,24,'#283254','left',900,a-28);
  text('Dr. Lyra   ·   Departs tomorrow',l+14,v+76,14,'#724034','left',800,a-27);
  for(let side of [0,1])disk(l+side*a,v+59,7,navy);
  button(l,by,a*.46-4,bh,'Sail Route 11',nextShoals,'subtle');
  button(l+a*.46+4,by,a*.54-4,bh,'Explore port',()=>meetDusk({kind:'gangway'}))
 }else{
  text(d.count+' moves    ·    Best '+progress.dusk.best[d.id],mid,footer+8,16,gold,'center',800,a);
  text(d.id?'The captain salutes from the bridge.':'The lighthouse door swings open.',mid,footer+32,14,dim,'center',600,a);
  button(l,by,a*.33-4,bh,'Replay',()=>startBuoys(d.id),'subtle');
  button(l+a*.33+4,by,a*.67-4,bh,d.id?'See crossing':'To the lighthouse',()=>d.id?portReturn():go('tower'))
 }
}
;

// ── star-land.js ──
'use strict';
// Sunrise at the Five Keys. Coastline and collision are generated from the same cross sections.
function buildStarfall(open=false){
 const W=67,H=54,w=W*16,h=H*16,X=w/2,cv=tileCanvas(w,h),ctx=cv.getContext('2d');
 const {round,sin,cos,floor,sqrt,abs,min,max,PI}=Math;
 let random=prng(88131);
 const n=k=>floor(k*random());
 const surf=[],glow=[],blocked=new Set(),free=new Set(),props=new Set(),falls=[],petals=[],dials=[];
 const ink='#192347',navy='#153960',grape='#45417a',mist='#8b8ac5',rose='#eb6681',purple='#854ba2',lilac='#b367d0',pink='#f69cde',blush='#ffd7e7',
   oak='#5e354a',red='#b44858',fire='#fa765c',rust='#a65c46',wood='#cb7547',wheat='#eda962',sand='#f8c98a',gold='#ffd760',cream='#fff2b3',white='#fffce4',
   sea='#176ca2',blue='#1d94ad',aqua='#23bdc0',mint='#7af2d8',foam='#ccffee',lagoon='#0a6b82',
   fern='#18576a',leaf='#197867',turf='#2ca971',grass='#73d977',light='#c3f27d';
 const page=ctx.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),cache={};
 const rgba=new Uint8Array(4),colour=new Uint32Array(rgba.buffer);
 function rgb(c){
  const a=parseInt(c.slice(1),16);rgba[0]=a>>16;rgba[1]=a>>8;rgba[2]=a;rgba[3]=255;
  return cache[c]=colour[0]
 }
 function r(x,y,a,b,c){
  const u=max(0,round(x)),v=min(w,round(x+a)),top=max(0,round(y)),end=min(h,round(y+b));
  if(v<=u||end<=top)return;
  const k=cache[c]??rgb(c);
  for(let p=top;p<end;p++)pixels.fill(k,p*w+u,p*w+v)
 }
 function oval(x,y,a,b,c){
  for(let j=-b;j<=b;j++){
   const m=round(a*sqrt(1-j*j/((b+.25)**2)));
   r(x-m,y+j,m+m+1,1,c)
  }
 }
 function line(x,y,u,v,c,d=1){
  const count=max(abs(x-u),abs(y-v),1);
  for(let k=0;k<=count;k++)r(x+(u-x)*k/count,y+(v-y)*k/count,d,d,c)
 }
 function trim(x,y,a,b,c,z=ink){r(x-1,y-1,a+2,b+2,z);r(x,y,a,b,c)}
 function shine(x,y,a=22,k='#ffb83f6c'){glow.push([x,y,a,k])}
 function floorTiles(a,b,c,d,mask=free){
  for(let x=a;x<=c;x++)for(let y=b;y<=d;y++)mask.add(x+','+y)
 }
 function wall(x,y,a,b){floorTiles(floor(x/16),floor(y/16),floor((x+a-1)/16),floor((y+b-1)/16),props)}
 function flare(x,y,a,c){
  r(x-a,y,a*2+1,1,c);r(x,y-a-2,1,a*2+5,c);r(x-1,y-1,3,3,c);r(x,y,1,1,white)
 }
 // Horizon, cloudbanks and the last morning stars.
 const bands=['#42428d','#63549d','#8a6cb0','#b682b5','#d597b4','#f8a9a3','#ffb890','#ffc998','#ffda99','#ffe699'];
 for(let j=0;j<10;j++)r(0,j*12,w,12,bands[j]);
 for(let j=0;j<120;j++){
  const x=n(w),y=n(65);r(x,y,1,1,blush);
  if(!n(8))flare(x,y,2,cream)
 }
 oval(755,94,31,31,cream);oval(755,94,28,28,white);shine(755,92,122,'#ffed7cbf');
 for(let j=0;j<48;j++){
  const x=n(w),y=28+n(81),m=n(53)+21;
  r(x-m,y,m*2,1,bands[min(9,floor(y/12)+1)]);
  if(j%3===0)continue;
  for(let k=-4;k<=4;k++){
   let a=round(m*.13+n(6)),b=max(1,round(a*(4-abs(k))*.32));
   oval(x+k*m*.17,y-b*.75,a,b,bands[min(9,floor(y/12)+1)])
  }
  r(x-m*.6,y,m*.88,2,y>66?cream:'#ffc4b8')
 }
 for(let j=0;j<3;j++){
  const c=['#d08ca2','#9877a1','#6a6091'][j];
  for(let x=0;x<w;x+=4){
   const v=round((.5+.5*sin(x*.041+j))**2*abs(sin(x*.013+j))*(46-j*7));
   r(x,119-v+n(5)-n(3),5,v+9,c)
  }
 }
 for(let j=0;j<16;j++){
  const u=n(w),a=3+n(6),b=8+n(22);r(u-a,122-b,a*2,b,grape);
  for(let k=0;k<11;k++)r(u-(a+3)*k/10,111-b+k,1+2*(a+3)*k/10,1,navy);
  r(u-1,125-b,2,3,gold)
 }
 for(let j=124;j<h;j++){
  const k=j<130?'#faaf99':j<136?'#c68ab1':j<146?mist:j<170?'#647ec1':j<210?'#478cbb':j<350?blue:j<548?'#167baa':j<630?blue:j<753?'#187fa5':sea;
  r(0,j,w,1,k)
 }
 for(let j=0;j<10100;j++){
  const u=n(w),v=124+n(h-125),q=n(5);
  const c=(v<154?[mist,blush,'#fead9d','#957bb6','#8265a6']:v<213?['#647bc0','#a78ace','#f9c4c9',blue,'#4e9cc1']:['#1486ab','#1573a8','#2189b3','#116ba3',blue])[q];
  r(u,v,2+n(20),1+n(2),c)
 }
 for(let j=0;j<170;j++){
  const v=124+n(160),u=755+n(70)-35;
  r(u+n(22),v,3+n(16),1+n(2),[gold,white,wheat,pink][n(4)])
 }
 // Stars below the water, laid out like a paper star chart.
 for(let j=0;j<53;j++){
  let u=n(w),v=170+n(h-170);
  for(let k=0;k<3;k++){
   const x=u+18+n(38),y=v+n(65)-32;
   if(v>202&&y>190)line(u,v,x,y,'#2d9dc0');
   u=x;v=y;
   if(v>202){flare(u,v,2+n(2),n(2)?aqua:'#6ed7df');surf.push([u,v,n(9000)])}
  }
 }
 for(let j=0;j<1200;j++){
  const x=n(w),y=169+n(h-170);
  r(x,y,2+n(6),1,n(3)?aqua:mint);if(!n(3))surf.push([x,y,n(7000)])
 }
 function coral(x,y,variant){
  oval(x,y+2,19,6,lagoon);oval(x,y,17,6,navy);
  const col=variant?[purple,lilac,pink]:[red,fire,'#ffbb86'];
  for(let k=-3;k<=3;k++){
   const v=y-10-n(14),u=x+k*5;
   for(let a of [3,1]){
    line(x,y-1,u,v+5,col[a===3?0:1],a);
    line(u,v+6,u,v,col[a===3?0:2],a);
    line(u,v+8,u+4,v+5,col[a===3?0:1],a)
   }
   r(u,v-1,3,2,blush)
  }
  for(let j=0;j<7;j++)r(x-21+n(31),y+4+n(6),4+n(9),1,j%3?mint:aqua)
 }
 for(let i=0;i<54;i++)coral(n(w),240+n(615),i%3===0);
 function bush(x,y,s=1){
  oval(x,y,9*s,4*s,leaf);
  for(let j=-3;j<=3;j++){
   let a=x+3*j*s,b=y-7*s-n(6)*s;
   line(x,y,a,b,fern,4);line(x,y-1,a,b-1,turf,3);line(x,y-4,a,b-1,grass);
   if(!n(3)){r(a,b,4,3,n(2)?rose:gold);r(a,b,2,1,white)}
  }
 }
 // Each profile forms a grassy table over magenta basalt and a shallow reef.
 function island(x,y,a,b,salt){
  const profile=[];
  for(let j=-a;j<=a;j++){
   const f=sqrt(1-(abs(j)/a)**3),q=round(f*b),i=x+j;
   const sh=round((4*sin(j*.087)+2*sin(j*.19)+2*cos(j*.04))*f);
   let top=y-q+sh,base=y+q+round(sin(j*.15)*f*4+f*cos(j*.06)*5);
   profile.push([i,top,base]);
   const d=15+n(4);
   r(i,top-d,2,base-top+64,aqua);r(i,top-7,2,base-top+49,mint);
   r(i,top-3,2,base-top+41,'#3185a1');r(i,top,2,base-top+35,navy);
   if(!n(5))r(i,base+41+n(10),5+n(12),1,foam);
   if(j%16===0&&abs(j)<a-5)floorTiles((i-8)/16,Math.ceil((top+5-8)/16),(i-8)/16,floor((base-13)/16))
  }
  for(let side of [-1,1]){
   const u=x+side*a;oval(u,y+24,15,34,aqua);oval(u,y+21,9,26,mint);oval(u,y+19,5,19,lagoon)
  }
  for(const [i,top,base] of profile){
   const p=floor(i/7),k=round((1+sin(p*5)+cos(p*.71))*2);
   r(i,top-1,1,base-top+34,ink);r(i,top,1,base-top+29,grape);
   r(i,top,1,base-top+23+k%5,['#815282','#724e82','#664978','#674578'][p%4]);
   r(i,top,1,base-top+11+k%4,'#c67887');
   if(i%7===0)r(i,base+8,1,13,grape);
   if(i%9===0)r(i,base+19,1,10,ink);
   r(i,top,1,base-top+6+n(6),leaf);r(i,top,1,base-top+4+n(4),fern);
   r(i,top-1,1,base-top+4,turf);
   r(i,top+1,1,base-top,grass);r(i,top+1,1,1+n(4),light);
   if(!n(7))r(i,base+n(4)+1,1,5+n(10),turf)
  }
  for(let j=0;j<1800;j++){
   const [u,top,base]=profile[n(profile.length)],v=top+n(base-top);
   r(u,v,1+n(5),1+n(2),n(2)?'#55c87c':'#9ee77b');
   if(!n(16)){
    const c=n(3)?cream:blush;
    r(u-1,v-1,5,3,'#51bd70');r(u-2,v-3,3,1,'#4eaf69');
    r(u-1,v-3,1,3,'#4eaf69');r(u,v-3,3,3,c);r(u+1,v-2,1,1,n(2)?gold:fire)
   }
  }
  for(let j=-a+4;j<a;j+=9+n(10)){
   const [u,top,base]=profile[a+j];
   if(n(2))bush(u,top+6,1);if(n(3))bush(u,base+4,.8)
  }
  for(const dx of salt){
   const [u,v,base]=profile[dx+a],t=base-4;
   oval(u,t+36,24,8,aqua);oval(u,t+36,19,7,mint);oval(u,t+34,13,6,foam);
   oval(u,t-2,15,4,fern);oval(u,t-3,14,4,aqua);
   for(let j=-12;j<13;j++){
    const c=[blue,aqua,mint,'#58e4d7',foam][n(5)];
    r(u+j,t,1,36,c);r(u+j,t-2,1,n(7),foam)
   }
   falls.push([u,t]);wall(u-11,t-6,23,12)
  }
 }
 island(X,259,209,77,[-128,128]);
 island(200,408,162,103,[-88,26]);
 island(872,408,162,103,[-29,80]);
 island(X,503,128,91,[-85,82]);
 island(504,715,183,86,[-117,116]);
 // Cut flagstones. Weathering breaks up the sides and marks the way to the towers.
 function pave(x,y,a,b){
  for(let j=-2;j<a;j+=3){r(x+j,y+n(4)-3,4,b+2+n(4),turf);r(x+j,y,4,b,sand)}
  for(let j=0;j<b;j+=7)for(let i=0;i<a;i+=12){
   const u=x+i+(j%2)*5,v=y+j;
   r(u,v,11,min(6,b-j),n(2)?'#ffdda0':'#ffe5aa');
   r(u+1,v,8,1,cream);r(u+3,v+4,2+n(4),1,'#efc98a')
  }
 }
 pave(514,260,44,74);
 for(const u of [184,888])pave(u-17,374,34,94);
 pave(104,431,228,36);pave(740,431,214,36);
 pave(278,440,35,42);pave(920,440,35,42);
 pave(463,431,140,36);pave(457,449,30,99);pave(584,449,30,99);
 pave(462,524,143,35);pave(519,536,34,53);pave(519,649,34,112);pave(353,725,302,35);

 function lamp(x,y){
  trim(x-4,y-7,9,12,wood);r(x-3,y-6,7,10,gold);r(x-2,y-5,3,8,white);
  trim(x-6,y-8,13,2,oak);trim(x-5,y+4,11,2,rust);r(x-1,y+7,3,5,rose);
  shine(x,y,22,'#ffbc4866')
 }
 function flag(x,y,s){
  trim(x-1,y,2,39,wood);r(x-1,y,1,37,gold);oval(x,y-1,3,3,oak);oval(x,y-2,2,2,gold);
  for(let j=0;j<26;j++){
   const u=x+s*(j+2),v=y+2+round(1.5*sin(j*.25));
   r(u,v,1,14-j*.4,red);r(u,v+1,1,12-j*.4,fire);r(u,v+2,1,2,j%12>=6?gold:cream)
  }
  flare(x+8*s,y+9,2,white)
 }
 function bunting(x,y,a,b){
  for(let i=0;i<a;i++){
   const v=y+sin(i*PI/a)*b;
   r(x+i,v,1,2,oak);
   if(i%12<8)r(x+i,v+2,1,8-abs(i%12-4)*1.7,[rose,cream,blue,gold][floor(i/12)%4])
  }
 }
 function wisteria(x,y,scale=1,teal=false){
  const s=scale,flowers=teal?[fern,leaf,turf,grass,light,cream]:[grape,purple,lilac,pink,blush,white];
  const at=(u,v,a,b,col)=>r(x+u*s,y+v*s,a*s,b*s,col);
  oval(x,y,round(24*s),round(6*s),leaf);
  wall(x-20*s,y-53*s,40*s,56*s);
  for(let j=-1;j<=1;j++){
   const b=x+j*20*s;
   line(x-5*s,y-1,b,y-47*s,ink,9*s);line(x-4*s,y-2,b,y-47*s,oak,7*s);
   line(x-4*s,y-1,b,y-47*s,rust,3*s);line(x,y-7*s,x+17*s*j,y-2,oak,3*s)
  }
  for(const [dx,dy,m] of [[-24,-40,17],[24,-40,18],[2,-43,24],[13,-53,18],[-12,-53,23],[-2,-63,17]]){
   const u=x+round(dx*s),v=y+round(dy*s),a=round(m*s),b=round(m*.69*s);
   oval(u,v,a+1,b+1,ink);oval(u,v,a,b,flowers[0]);oval(u,v-3,a,b-2,flowers[1]);
   for(let k=0;k<32;k++){
    const q=n(a*2)-a,l=sqrt(1-q*q/(a*a)),e=round(b*l);
    const p=n(e+1)-e;
    oval(u+q,v+p,round(3*s)+n(3),round(2*s)+n(3),flowers[p<-b*.48?3:2])
   }
   for(let k=0;k<26;k++)at(dx+n(m*2)-m,dy-n(m*.6)-2,n(4)+1,2,flowers[k%3===1?4:3])
  }
  if(!teal)for(let j=-35;j<=35;j+=3+n(4)){
   const u=j,v=-42+n(6),l=10+n(17);
   at(u,v,1,l,flowers[0]);
   for(let k=0;k<l;k+=2)at(u-n(3),v+k,2+n(4)*(1-k/l),3,flowers[k<6?1:2+n(3)]);
   at(u,v+l,1,2,blush)
  }
  petals.push([x,y,teal])
 }
 function windowpane(x,y,a,b){
  trim(x,y,a,b,oak);r(x+1,y+1,a-2,b-2,gold);r(x+1,y+1,3,b-3,cream);r(x+1,y+1,a-3,2,white);
  r(x+floor(a/2),y+1,1,b-2,rust);r(x,y+floor(b*.45),a,1,rust);trim(x-1,y+b,a+2,2,wood);
  shine(x+a/2,y+b/2,19,'#ffe89355')
 }
 function cottage(x,y,variant){
  const roof=[[purple,red,fire,'#ff9978'],[navy,sea,blue,aqua],[grape,purple,lilac,pink]][variant];
  wall(x-35,y-57,70,57);oval(x,y+3,44,6,leaf);
  trim(x-35,y-51,70,51,wheat);r(x-34,y-39,66,28,'#ffe4ac');
  for(let j=-32;j<34;j+=11)for(let k=0;k<6;k++){
   const u=x+j+4*(k%2),v=y-27+4*k;r(u,v,7,1,n(2)?wheat:sand)
  }
  for(let i of [-34,-12,11,31]){trim(x+i,y-42,4,42,oak);r(x+i+1,y-40,2,38,wood)}
  trim(x-35,y-7,70,7,grape);r(x-35,y-7,70,2,mist);
  for(let j of [-1,1]){
   const u=x+22*j;windowpane(u-6,y-27,12,15);bush(u,y+1,.75)
  }
  trim(x-8,y-25,16,25,oak);r(x-6,y-22,12,21,red);r(x-4,y-20,7,10,wheat);r(x+2,y-8,2,2,gold);
  trim(x-11,y,22,3,oak);r(x-10,y,20,1,wheat);
  trim(x-24,y-78,12,32,rust);r(x-23,y-76,4,28,sand);trim(x-26,y-81,16,6,grape);
  for(let j=0;j<33;j++){
   const a=22+round(j*.66),v=y-68+j;
   r(x-a-2,v,2*a+4,2,ink);r(x-a,v,2*a,1,roof[j%7<2?1:2]);
   for(let b=-a+1;b<a;b+=10){
    r(x+b,v,1,1,roof[1]);if(j%7===2)r(x+b+1,v,7,1,roof[3])
   }
  }
  trim(x-26,y-70,52,4,roof[0]);r(x-26,y-70,52,1,cream);
  trim(x-44,y-37,88,5,roof[0]);r(x-43,y-37,86,2,roof[3]);
  for(let j=0;j<30;j++){
   const a=round(j*.78);r(x-a-2,y-61+j,a*2+4,2,ink);r(x-a,y-61+j,a*2,1,oak);
   if(j>4)r(x-a+3,y-61+j,max(0,a*2-6),1,j<10?wheat:sand)
  }
  for(let s of [-1,1])line(x,y-62,x+s*23,y-32,roof[3],2);
  oval(x,y-41,7,7,ink);oval(x,y-41,6,6,roof[0]);flare(x,y-41,3,cream);
  lamp(x+13,y-18)
 }
 // Rope spans dip between brass-capped posts.
 function bridge(tx,ty,tiles,vertical=false,pier=false){
  const x=16*tx,y=16*ty,a=tiles*16,b=48;
  const plank=(p,q,l,m,c)=>vertical?r(x+q,y+p,m,l,c):r(x+p,y+q,l,m,c);
  floorTiles(tx,ty,tx+(vertical?2:tiles-1),ty+(vertical?tiles-1:2));
  plank(0,-1,a,b+8,ink);plank(0,1,a,b+1,oak);
  for(let i=0;i<a;i+=8){
   plank(i,0,7,b,[rust,wood,'#cf8556'][n(3)]);
   plank(i+1,1,2,b-3,wheat);plank(i+1,5+n(8),1,10,sand);
   plank(i+3,4+n(15),1,18,rust);
   plank(i+3,4,2,2,ink);plank(i+3,b-6,2,2,ink)
  }
  const count=round(a/40);
  for(let k of [0,b])for(let j=0;j<=count;j++){
   const d=j*a/count,u=x+(vertical?k:d),v=y+(vertical?d:k);
   if(j<count&&!(pier&&k===0&&(j>=2&&j<=6||j>=count-2)||tx===17&&ty===43&&k===0&&j===0))for(let i=0;i<a/count;i++){
    const sag=round(sin(i*count*PI/a)*10);
    r(u+(vertical?0:i),v-24+(vertical?i:0)+sag,2,3,oak);
    r(u+(vertical?0:i),v-24+(vertical?i:0)+sag,2,1,cream)
   }
   if(pier&&k===0&&j>2&&j<=6)continue;
   trim(u-3,v-27,6,33,oak);r(u-3,v-25,2,29,wood);
   trim(u-4,v-24,8,5,rust);r(u-4,v-24,8,2,wheat);
   oval(u,v-27,5,3,ink);oval(u,v-28,4,2,sand);r(u-3,v-29,4,1,cream);
   if(pier&&j%2===0||vertical&&j===0)lamp(u,v-36)
  }
 }
 // Layer the islands' paths before the suspension bridges.
 bridge(32,20,7,true);bridge(20,27,9);bridge(38,27,9);bridge(32,36,6,true);
 bridge(17,30,14,true);bridge(17,43,6);bridge(57,30,17,true);
 // A meadow of luminous flowers hides the piece of brass.
 for(const [u,v] of [[977,432],[995,478],[129,419],[211,414],[878,480],[243,479],[554,770],[467,292],[591,305],[387,301],[689,301],[458,713]]){
  for(let j=0;j<24;j++){
   const dx=n(43)-21,dy=round((n(25)-12)*(1-abs(dx)/24));
   r(u+dx,v+dy,5,2,turf);r(u+dx+2,v+dy-4,1,4,leaf);
   r(u+dx,v+dy-4,5,2,n(3)?gold:rose);r(u+dx+1,v+dy-5,3,4,j%3?cream:pink);r(u+dx+1,v+dy-4,2,2,j%3?fire:purple)
  }
 }
 // Tiled landing and guest houses.
 for(let [u,v,s,k] of [[356,659,.78,0],[494,694,.84,1],[576,695,.74,1],[680,708,.72,0],[409,772,.7,0],[588,777,.7,0],
 [399,266,1.31,0],[673,262,1.3,0],[90,483,.93,0],[263,385,1,0],[1015,421,.8,1],[798,390,1,0],
 [421,535,.78,0],[651,530,.86,1],[482,430,.66,1],[594,425,.71,0]])wisteria(u,v,s,!!k);
 for(let [u,v,k] of [[427,697,1],[633,692,0],[322,407,1],[751,402,2],[102,398,0],[962,397,1]])cottage(u,v,k);
 for(const [u,v,s] of [[343,753,1],[661,770,-1],[61,436,1],[1008,465,-1],[425,314,1],[647,314,-1]])flag(u,v-39,s);
 bunting(357,610,143,19);bunting(567,610,116,17);
 // Carved rising stairs and matching brass lamps.
 // Mailboxes and small planters between front doors.
 function planter(u,v){
  trim(u-11,v-9,22,10,wood);r(u-10,v-8,20,3,wheat);
  for(let j=0;j<3;j++){
   const x=u-8+j*8;bush(x,v-8,.65);
   oval(x,v-15+n(3),3,3,j%2?pink:rose);r(x-1,v-15,2,2,cream)
  }
 }
 for(const [u,v] of [[292,415],[348,417],[731,413],[779,412],[402,708],[457,707],[610,703],[653,703],[127,406],[943,404]])planter(u,v);
 function stairs(x,y,width){
  trim(x-width/2,y,width,19,grape);
  for(let j=0;j<4;j++){r(x-width/2,y+5*j,width,4,wheat);r(x-width/2,y+5*j,width,2,cream)}
  for(const d of [-1,1]){const u=x+d*width*.5;trim(u-3,y-5,6,28,oak);r(u-2,y-4,4,26,wood)}
 }
 function disc(x,y,a,b,col){
  for(let [w,h,c] of [[a+4,b+4,ink],[a+3,b+3,wood],[a+2,b+2,gold],[a,b,col],[a-4,b-3,ink]])oval(x,y,w,h,c);
  for(let j=0;j<24;j++){
   const k=j*PI/12;r(x+cos(k)*(a-2)-1,y+sin(k)*(b-2)-1,3,2,j%3?gold:white)
  }
 }
 function planet(x,y,a,c,d){
  oval(x,y,a+1,a+1,ink);oval(x,y,a,a,c);oval(x-1,y-1,a-1,a-1,d);
  r(x-a*.65,y-a*.65,3,2,white)
 }
 function dial(kind,x,y,col){
  const cy=y-56;
  wall(x-27,y-73,54,kind==='star'?69:74);
  disc(x,y+1,32,10,navy);
  for(let l of [-1,1]){
   const u=x+25*l;trim(u-4,y-27,8,27,oak);r(u-3,y-25,6,24,rust);r(u-3,y-25,3,24,sand);
   trim(u-6,y-28,12,4,wood);r(u-6,y-28,12,1,cream);lamp(u,y-36)
  }
  trim(x-18,y-26,36,24,grape);r(x-17,y-22,34,18,col);
  for(let j=-2;j<=2;j++)trim(x+7*j-1,y-22,3,17,gold);
  trim(x-22,y-32,44,9,oak);r(x-22,y-31,44,3,wheat);
  disc(x,cy,31,31,col);
  // Tilted orbital bands and satellites.
  for(let k=0;k<360;k++){
   const a=k*PI/180,u=x+42*cos(a),v=cy+13*sin(a)-15*cos(a);
   if(abs(u-x)<27&&abs(v-cy)<14)continue;
   r(u-2,v-2,4,4,ink);r(u-1,v-1,2,2,gold)
  }
  planet(x-38,cy+20,6,red,col);planet(x+39,cy-19,5,wood,cream);
  oval(x,cy,21,21,ink);oval(x,cy,20,20,grape);oval(x,cy,18,18,navy);
  for(let j=0;j<8;j++){
   const a=j*PI/4;r(x+round(15*cos(a))-1,cy+round(15*sin(a))-1,2,2,col)
  }
  dials.push([kind,x,cy,col]);
 }
 dial('sun',184,375,gold);dial('moon',888,375,mint);dial('star',536,530,pink);

 // The heliograph and the great brass refractor.
 function observatory(){
  const x=X,y=263;
  wall(x-98,185,196,82);
  oval(x,y,107,13,leaf);oval(x,y,103,9,fern);
  for(const s of [-1,1]){
   const u=x+s*69;
   trim(u-28,y-45,56,45,sand);r(u-27,y-37,54,26,cream);
   trim(u-31,y-12,62,13,grape);r(u-30,y-11,60,2,mist);
   for(const k of [-1,1]){
    const a=u+k*13;
    oval(a,y-32,8,7,ink);oval(a,y-32,7,6,navy);
    windowpane(a-6,y-31,12,16)
   }
   for(let j=-26;j<=26;j++){
    const v=y-55-round(20*sqrt(1-j*j/680));
    r(u+j,v,1,y-47-v,ink);r(u+j,v+2,1,y-49-v,j%9===0?grape:j<1?aqua:blue);
    if(j%9===0)r(u+j-1,v,1,y-49-v,gold)
   }
   trim(u-6,y-76,12,4,rust);planet(u,y-81,5,wood,gold);
   trim(u-29,y-55,58,11,rust);r(u-28,y-54,56,2,gold);
   for(let k=-3;k<4;k++)r(u+8*k-2,y-50,4,4,sand);
   const l=u+s*28;
   trim(l-4,y-46,8,43,oak);r(l-3,y-45,6,41,wheat);r(l-3,y-44,2,40,cream);
   trim(l-6,y-7,12,8,grape);r(l-6,y-7,12,2,wheat);
   lamp(l-8*s,y-27);bush(u+14*s,y,.72)
  }
  // Copper dome with radial ribs and an open slit.
  const cy=169;
  for(let j=-58;j<=58;j++){
   const top=cy-7-round(56*sqrt(1-j*j/(58*58)));
   const base=cy+round(10*sqrt(1-j*j/(58*58)));
   r(x+j,top,1,base-top+4,ink);
   r(x+j,top+2,1,base-top, j<-36?blue:j<-15?aqua:j<11?'#49d9c4':j<34?aqua:j<46?blue:sea);
   if(j<-40||j>40)r(x+j,top+3,1,4,lagoon);
   if(j>-17&&j<3)r(x+j,top+6,1,7,mint)
  }
  for(let row=1;row<6;row++)for(let j=-56;j<=56;j++){
   const d=sqrt(1-j*j/(58*58)),v=cy+8*d-(8+54*d)*row/6;
   r(x+j,v,1,1,sea);r(x+j,v+1,1,1,mint)
  }
  for(let s of [-1,1])for(let k of [1,2,3]){
   for(let j=0;j<=58;j++){
    const a=j/58*PI*.5,u=x+18*k*sin(a)*s,v=cy-6-56*cos(a)+11*sin(a)*sin(a);
    r(u-2,v,4,3,oak);r(u-1,v,2,2,wheat);r(u-1,v,1,2,cream)
   }
  }
  trim(x-16,102,32,6,rust);r(x-15,102,30,2,gold);
  trim(x-11,95,22,8,grape);windowpane(x-6,95,12,5);
  trim(x-15,91,30,4,oak);r(x-15,91,30,2,gold);
  for(let j=-12;j<=12;j++)r(x+j,78+abs(j),1,13-abs(j),j<0?blue:navy);
  trim(x-1,58,3,23,wheat);planet(x,67,4,wood,gold);
  flare(x,55,5,cream);shine(x,55,25,'#ffcd83ba');
  for(const s of [-1,1]){
   const u=x+57*s;flag(u,122,s);
   trim(u-6,159,12,18,rust);r(u-5,159,4,18,gold)
  }
  // Rotated tube with independently layered aperture rings.
  function sample(a,b,z,col){
   r(x+28+a*.83+b*.56,147-a*.56+b*.83,z,z,col)
  }
  function barrel(offset,length,size,col,dark){
   for(let j=offset;j<offset+length;j++)for(let k=-size;k<=size;k++){
    const c=abs(k)>=size-1?ink:k===-size+2?gold:k>=size*.66?dark:k>size*.35?rust:k<-.65*size?wheat:k<-.48*size?cream:col;
    sample(j,k,2,c)
   }
  }
  const origin=x+28;
  planet(origin,147,21,oak,wood);planet(origin,147,17,ink,navy);
  barrel(-11,41,10,gold,wood);barrel(9,9,13,rust,oak);
  barrel(18,35,13,gold,wood);barrel(48,54,17,wood,rust);
  barrel(54,37,15,gold,wood);
  for(let k of [2,27,42,53,79,88,95])barrel(k,4,k<7?12:k<44?15:18,k<44?gold:wheat,oak);
  for(let k=-1;k<3;k++)barrel(94+k*3,6,19+k,wheat,rust);
  for(const [a,b,col] of [[9,23,ink],[8,22,gold],[7,19,wood],[6,18,ink],[5,16,navy],[4,13,blue],[3,10,mint]]){
   for(let j=-a;j<=a;j++)for(let k=-b;k<=b;k++)if(j*j/(a*a)+k*k/(b*b)<=1)sample(105+j,k,2,col)
  }
  flare(x+111,81,3,white);shine(x+114,88,34,'#6bf7ff88');
  // Vault entrance and first light reflected through the skylights.
  trim(x-50,176,100,90,wheat);r(x-47,180,93,80,cream);r(x-48,177,96,10,rust);
  for(let i=-4;i<=4;i++){
   trim(x+i*10-4,193,8,20,rust);r(x+i*10-3,195,6,16,sea);r(x+i*10-3,196,4,9,blue);r(x+i*10-3,196,2,9,mint)
  }
  for(let j=0;j<3;j++){
   const v=168+8*j;
   trim(x-62+j*3,v,124-j*6,8,oak);r(x-61+j*3,v+1,122-j*6,6,wood);r(x-61+j*3,v+1,122-j*6,2,gold);
   for(let i=-6;i<=6;i++)r(x+8*i,v+4,3,2,j===1?red:cream)
  }
  trim(x-57,212,114,8,oak);r(x-56,214,112,3,gold);r(x-52,219,104,2,wood);
  trim(x-57,254,114,13,grape);r(x-56,256,112,3,mist);
  for(const s of [-1,1]){
   const u=x+45*s;
   for(let j=-1;j<=1;j++){
    const a=u+j*7;
    trim(a-3,215,6,47,rust);r(a-2,216,4,43,wheat);r(a-1,217,2,41,cream)
   }
   for(let v of [218,255,261]){
    trim(u-13,v,26,6,wood);r(u-13,v,26,3,sand)
   }
   lamp(u,236);
   for(let j=0;j<5;j++){
    const v=221+j*8;line(x+24*s,v,x+31*s,v-2,wood,3)
   }
  }
  for(let a=24;a>=15;a-=3){
   const c=a===24?ink:a===21?wood:a===18?gold:navy;
   oval(x,239,a,a,c);r(x-a,239,2*a+1,27,c)
  }
  r(x-14,238,29,27,ink);r(x-13,239,27,26,open?blue:grape);
  for(let j=-2;j<=2;j++){
   r(x+j*6,237,2,27,open?aqua:navy);r(x+j*6,238,1,26,open?mint:mist)
  }
  disc(x,202,18,18,red);flare(x,202,8,white);
  for(let i=0;i<3;i++)planet(x-10+i*10,229,4,ink,open?[gold,mint,pink][i]:grape);
  stairs(x,267,62)
 }
 observatory();
 // Home pier. The incoming steamer is the same ship that left Duskport.
 bridge(39,46,21,false,true);
 wall(679,678,170,52);
 // High roof ridges and the steep banks above the falls are impassable.
 for(const [u,v,a,b] of [[5,18,20,20],[56,18,64,20],[63,21,64,22],[26,49,26,49],[37,49,37,49],[30,39,30,39]])floorTiles(u,v,a,b,props);
 ctx.putImageData(page,0,0);
 const ferry=buildDuskport(true,'ferry');
 ctx.imageSmoothingEnabled=false;ctx.drawImage(ferry,664,625,245,111);
 for(let j=0;j<6;j++){
  ctx.fillStyle=j%2?wood:wheat;ctx.fillRect(758,730+3*j,36,3)
 }
 for(const [x,y,a,k] of glow){
  const gradient=ctx.createRadialGradient(x,y,0,x,y,a);
  gradient.addColorStop(0,k);gradient.addColorStop(1,k.slice(0,7)+'00');
  ctx.fillStyle=gradient;ctx.fillRect(x-a,y-a,a+a,a+a)
 }
 for(let j=0;j<W;j++)for(let k=0;k<H;k++){
  const key=j+','+k;if(!free.has(key)||props.has(key))blocked.add(key)
 }
 // Keep the glints on the open water. Exclude the steamer, which overlays the pixel buffer.
 const glints=surf.filter(([x,y])=>x>=0&&x<w&&y>170&&y<h&&!(x>653&&x<901&&y>621&&y<739)&&
   blocked.has(floor(x/16)+','+floor(y/16))&&!props.has(floor(x/16)+','+floor(y/16)));
 return {cv,W,H,blocked,open,decor:[],surf:glints,falls,petals,dials}
}
function drawStarfall(c,t,{tuned=[],done=false,found=false}={},map=world){
 const r=pencil(c),{round,cos,sin,PI,sqrt}=Math,ink='#192347',white='#fffce4',gold='#ffd760',mint='#7af2d8',pink='#f69cde';
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const k=round(a*sqrt(1-j*j/((b+.25)**2)));r(x-k,y+j,k*2+1,1,col)
  }
 }
 function sparkle(x,y,a,c){
  r(x-a,y,2*a+1,1,c);r(x,y-a-2,1,2*a+5,c);r(x-1,y-1,3,3,c);r(x,y,1,1,white)
 }
 function glow(x,y,a,col){
  const z=c.createRadialGradient(x,y,0,x,y,a);z.addColorStop(0,col);z.addColorStop(1,col.slice(0,7)+'00');
  r(x-a,y-a,2*a,2*a,z)
 }
 for(const [x,y,p] of map.surf){
  const k=sin(t/420+p);
  if(k<.47)continue;
  if(p%4===0)sparkle(x,y,2,white);else r(x+4*k,y,4,1,mint)
 }
 // A pair of little shoals circle just under the surface. Their fins break the water.
 for(const [u,v] of [[191,633],[718,580],[102,192],[909,192]]){
  for(let j=0;j<4;j++){
   const a=t/2260+u+j*.28,x=u+65*cos(a),y=v+19*sin(a)+j*6;
   const dx=sin(a)>0?-1:1,dy=sin(a*8)*1.5;
   r(x-4,y+4,9,2,'#166198');r(x-5,y,11,3,'#45d3ca');r(x-4,y-1,7,1,mint);
   r(x+dx*3,y,1,1,ink);r(x-dx*6,y-1+dy,2,5,'#49c5c8')
  }
 }
 for(let j=0;j<5;j++){
  const x=(t/37+297+j*231)%1112-20,y=42+sin(t/820+j)*6+j%3*14;
  // Far birds pass behind the observatory.
  if(x>465&&x<680&&y>50)continue;
  for(let d of [-1,1])for(let a=0;a<6;a++){
   r(x+a*d,y-sin(a*.42)*2+a*.37*sin(t/240+j),2,1,a<3?'#525784':white)
  }
 }
 for(const [x,y] of map.falls){
  for(let j=0;j<12;j++){
   const u=x+j*2-11,v=y+(t*.064+j*7)%32;
   r(u,v,1,3+j%3,white);r(u+sin(t/480+j)*4,y+35+sin(j+t/380)*3,3,2,white)
  }
 }
 for(const [x,y,teal] of map.petals)for(let j=0;j<4;j++){
  const d=((t+x*3)/4900+j*.25)%1,u=x+cos(d*9+j)*34,v=y-54+d*82;
  r(u,v,3,1,teal?'#fff9ac':'#ffd4f3');r(u,v-1,1,1,white)
 }
 for(const [kind,x,y,col] of map.dials){
  const on=tuned.includes(kind),a=t/1100+x;
  const tint=on?white:col;
  if(on)glow(x,y,51,col+'cc');
  if(kind==='sun'){
   oval(x,y,7,7,tint);
   for(let k=0;k<8;k++){
    const q=k*PI/4+a*.23;r(x+cos(q)*11-1,y+sin(q)*11-1,3,3,tint)
   }
  }else if(kind==='moon'){
   oval(x-1,y,11,11,tint);oval(x+3,y-4,9,9,ink);sparkle(x+6,y-5,1,col)
  }else{
   for(let i=0;i<4;i++)for(let j=0;j<12;j++){
    const q=i*PI/2;
    for(let k=-4;k<=4;k++)if(Math.abs(k)<=4*(1-j/12))r(x+j*cos(q)+k*sin(q),y+j*sin(q)-k*cos(q),2,2,tint)
   }
  }
  if(on)for(let j=0;j<6;j++){
   const q=a+j*PI/3;sparkle(x+cos(q)*35,y+sin(q)*35,1+j%2,col)
  }
 }
 for(let j=0;j<3;j++){
  const x=526+j*10;
  if(tuned.includes(['sun','moon','star'][j])){
   const col=[gold,mint,pink][j];oval(x,229,3,3,col);glow(x,229,14,col+'b9');r(x-1,228,2,2,white)
  }
 }
 if(map.open){
  glow(536,244,39,'#7cfdf9c7');
  for(let j=0;j<12;j++)r(524+(j*13)%25,263-(j*7+t/110)%26,2,3,mint)
 }
 if(done)for(let j=0;j<18;j++)sparkle(536+cos(t/1800+j*5)*79,174-(t/54+j*7)%118,2,j%2?gold:mint);
 if(!found){
  const x=984,y=449;
  oval(x,y-8,3,3,ink);oval(x,y-8,2,2,gold);oval(x,y,8,8,ink);oval(x,y,7,7,gold);oval(x,y,5,5,'#2c6a88');
  r(x-1,y-4,3,5,white);r(x-1,y,3,5,'#ff7765');
  if(sin(t/290)>.05)sparkle(x+5,y-6,3,white)
 }
}
;

// ── stars.js ──
'use strict';
// Chapter 12. The crossings before the isles keep their original keys and route numbers.
const starStops={starfall:[67,46],starGallery:[34,46],orrery:[13,19]};
const starPeople=[{kind:'starIona',skin:'iona',x:67,y:42},{kind:'starRiven',skin:'riven',x:51,y:29}];
const inStar=(id=scene)=>id==='starfall'||id==='starGallery'||id==='orrery';
const skyDials=['star','sun','moon'];
const dialNames={star:'Star dial',sun:'Sun dial',moon:'Moon dial'};
let starPreview=false;
function newStar(){return {skyVersion:1,keys:[],plate:false,projected:false,rivals:[],stones:[],used:0,arrived:false,met:false,tuned:[],won:false,reply:'',done:false,found:false,medal:false}}
function restoreStar(data,open){
 const s=newStar(),v=data.star;
 if(!open||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;
 // Honour old constellations, including an already-open Observatory.
 const old=v.skyVersion==null;
 if(s.met){
  const keys=old?v.tuned:v.keys;
  if(Array.isArray(keys))s.keys=skyDials.filter(k=>keys.includes(k));
  if(Array.isArray(v.tuned))s.tuned=[...new Set(v.tuned.filter(k=>s.keys.includes(k)))]
 }
 s.plate=s.tuned.length===3&&(v.plate===true||old);
 s.projected=s.plate&&(v.projected===true||old);
 skyBelow.restore(s,v);
 s.won=s.projected&&v.won===true;
 if(s.won&&['warn','map'].includes(v.reply))s.reply=v.reply;
 s.done=!!s.reply;s.found=v.found===true;s.medal=s.found&&v.medal===true;
 return s
}
function starChart(id){
 if(id==='starGallery')return maps.starGallery??=buildSkyGallery();
 if(id==='orrery')return maps.orrery=maps.orrery??buildOrrery();
 const open=progress.star.tuned.length===3;
 if(maps.isles?.gate!==open){
  maps.isles=buildStarIsles(open);maps.isles.gate=open
 }
 return maps.isles
}
function starSites(){
 const s=progress.star;
 const site=(kind,name,x,y,w,h,action='Look')=>({kind,name,x,y,w,h,action,type:'site'});
 const localTracks=isleTracks.filter(o=>o.area===scene);
 if(scene==='starGallery')return [...skyBelow.items(),...localTracks];
 if(scene==='orrery')return [
  site('exitDome','Star Gallery',13,22,96,17,'Leave'),
  {...site('lens',s.done?'Prismwing':s.won?'Echo glass':'Prismwing',13,12,147,116,s.done?'Rematch':s.won?'Listen':'Meet'),type:'guardian'}
 ];
 return [...skyBelow.items(),...localTracks,site('starBoat','Route 11',82,47,206,96,'Return'),
  ...(s.done?[site('trenchPier',s.reply==='map'?'Diving bell':'Service pod',88,48,109,75,'Dive')]:[]),
  site('sun','Sun dial',45,24,89,102,'Trace'),site('moon','Moon dial',89,24,89,102,'Trace'),
  site('star','Star dial',67,33,89,102,'Trace'),site('dome','Observatory',67,17,199,210,'Enter'),
  ...(s.found?[]:[site('brass','A glint',95,28,20,20,'Pick up')])]
}
function starGoal(){
 const s=progress.star,goal=(target,title)=>({target,title});
 if(scene==='starGallery')return skyBelow.galleryGoal();
 if(scene==='orrery'){
  if(!s.won)return goal('lens','Face Prismwing');
  if(!s.done)return goal('lens','Hear the echo');
  return goal('exitDome','Back to the gallery')
 }
 if(!s.met)return goal('starIona','Speak to Iona');
 const k=skyDials.find(v=>!s.tuned.includes(v));
 if(k&&!s.keys.includes(k))return skyBelow.keyGoal(k);
 if(k)return goal(k,dialNames[k]+'  ·  '+s.tuned.length+' / 3');
 if(!s.done)return goal('dome','Enter the dome');
 if(!s.found)return goal('brass','Search the east shore');
 if(!s.medal)return goal('starRiven','Find Riven');
 return goal('trenchPier','Dive Route 12')
}
function starLog(){
 const s=progress.star;
 return [[s.met,'Meet Iona at Dawn Quay'],...skyDials.map(k=>[s.tuned.includes(k),dialNames[k]+({star:'  ·  Letter desk',sun:'  ·  West kite',moon:'  ·  East tide lens'})[k]]),[s.won,'Pass Prismwing’s test'],[s.done,'Send a reply to Genesis'],[s.medal,'Extra  ·  Riven’s compass']]
}
function starDeparture(east){
 if(!onRoad()||progress.roads.active!==10)return;
 if(!east){enterRegion('dusk',84,18,'down');toast('Duskport  ·  Midnight quay');return}
 if(!progress.roads.won.includes(10)||!progress.dusk.done)return;
 if(mirrorShoals.tracing())return go(mirrorShoals.goal().target);
 openPanel('starSail',{started:now});
 stepAshore();
 if(!reduced&&scene==='starfall')openPanel('dawnArrival',{started:now})
}
function stepAshore(){
 if(modal?.type!=='starSail'||!onRoad()||progress.roads.active!==10)return;
 const first=!progress.star.arrived;
 progress.star.arrived=true;enterRegion('starfall',67,46,'up');
 toast(first?'Chapter 12  ·  The Sky Below':'Starfall Isles  ·  Dawn Quay')
}
function previewStar(){
 if(chartBeta)return;
 if(!previewMode)savedJourney=progress;
 previewMode=true;starPreview=true;deepPreview=false;kilnPreview=false;originPreview=false;finalePreview=false;
 progress=previewCheckpoint();progress.deep=newDeep();
 // A clean Duskport checkpoint in memory. Nothing here calls an account or a scanner.
 progress.roads.won.push(9);progress.roads.notes.push(9);
 progress.dusk={...newDusk(),arrived:true,met:true,clock:true,west:true,east:true,won:true,lit:true,done:true,rescue:2,gears:2,lantern:true,best:[6,9]};
 progress.area='dusk';progress.star=newStar();
 place('dusk',84,18,'up');openPanel('starIntro')
}
function starLead(who,lines){
 const q=starGoal();talk(who,lines,q.title,()=>go(q.target))
}
function meetStar(o){
 const s=progress.star;
 switch(o.kind){
  case 'starBoat':return takeRoad(10,true);
  case 'trenchPier':if(s.done)return takeRoad(11);return;
  case 'starIona':
   if(s.done)return openPanel('starEnd');
   if(s.met)return starLead('iona',[s.tuned.length===3?'The brass dome is open! That light in the glass is moving.':'You can wake the three dials in any order. Take your letter to the desk south of here. Look for the kite in the west and the tide lens in the east.']);
   s.met=true;remember();
   return talk('iona',[...mirrorShoals.greeting(),progress.dusk.pin?'You kept my anchor pin! Hold it over the water. See those stars below us? Now you know why I wrote that note.':'Did you see it too? Lyra stepped onto this very pier. Then a wave went through her boots.','The Observatory keeps a copy of every sunrise. Find the patterns for its three dials. Start at the letter desk, the kite or the tide lens.'],starGoal().title,()=>go(starGoal().target));
  case 'starRiven':
   if(s.medal)return talk('riven',[s.done?'Two cities. Two skies. One compass that points straight down. Guess we’re going to need a diving bell.':'Those brass rings at the centre of the dome are turning faster. Something’s waking up.']);
   if(!s.found)return talk('riven',['My compass jumped right out of my hand! Last I saw it, it was rolling uphill past the east dial.','Find it and I’ll show you what’s hidden in the needle.'],'Search the shore',()=>go('brass'));
   s.medal=true;remember();
   return talk('riven',['You found it. Press the little catch. See the star inside? It’s cut from the same glass as the dome.','My north star is pointing below the sea. Take it with you. I think you’re going to need it.'],'Keep north star');
  case 'brass':
   if(s.found)return;
   s.found=true;remember();
   return talk('riven',['A brass compass lies under a shell. Someone has scratched “RIVEN” into the lid. Its needle casts two shadows.'],'Return to Riven',()=>go('starRiven'));
  case 'sun':case 'moon':case 'star':
   if(!s.met)return starLead('iona',['Bring Lyra’s ticket to me first. The punched holes line up with the dials.']);
   if(!s.keys.includes(o.kind))return go(skyBelow.keyGoal(o.kind).target);
   return startDial(o.kind);
  case 'dome':
   if(s.tuned.length!==3)return starLead('iona',['Three tiny mirrors sit in the door. '+s.tuned.length+' of them are shining. Light the rest to open it.']);
   return enterRegion('starGallery',34,46,'up');
  case 'exitDome':return enterRegion('starGallery',34,16,'down');
  case 'lens':
   if(!s.projected)return;
   if(s.won&&!s.done)return startEcho();
   return skyBelow.guardian()
 }
}
function endStarBattle(won){
 if(scene!=='orrery'||modal?.type!=='trainingBattle'||!modal.star||!progress.star.projected)return;
 closePanel();stageFade=now;
 if(won===true){
  if(progress.star.won)return toast('Prismwing bows. Your message is safe.');
  progress.star.won=true;remember(true);
  startEcho()
 }else toast('Rest in the gallery or heal on the Isles map.');
 draw()
}
function startEcho(){
 if(scene==='orrery'&&progress.star.won)openPanel('echo',{started:now})
}
function hearLyra(){
 if(modal?.type!=='echo')return;
 if(progress.star.done)return openPanel('starEnd');
 talk('lyra',['I can see you and '+playerPartner()+' from Genesis Lab! Look at the date on my ticket. That’s today for me.',lyraMoment(12),'I sent a recording on the ferry. The glass sent it back a day. You saw my echo get off at Starfall.','There’s a city below the waves. Its clock started when you brought the ferry home. I can hold this link for one more message.'],'Answer Lyra',()=>openPanel('starChoice'))
}
function sendEcho(reply){
 const s=progress.star;
 if(modal?.type!=='starChoice'||s.done||!s.won||!['warn','map'].includes(reply))return;
 s.reply=reply;s.done=true;remember();
 const line=reply==='map'?'I see the way in. I’ll send a diving bell to the east pier. You’ve just drawn a road on a map nobody thought was real.':'I’ve shut the lab gates. The relays are quiet now. Wait… something on the other side is still knocking.';
 talk('lyra',[line,s.medal?'Your north star is moving. Follow it down to the Undersea. If you find the other lab, leave the door open for me.':'The signal comes from another Genesis. One far beneath our own. The old records call it the Undersea.'],'Keep the echo',()=>openPanel('starEnd'))
}
;

// ── starlines.js ──
'use strict';
// Each sequence defines the edges of an undirected graph. Any complete trail is accepted.
const starGraphs={
 star:{title:'The hourglass',colour:'#73eada',dots:[[23,18],[50,50],[23,82],[77,82],[77,18]],path:[0,1,2,3,1,4,0],
  lines:['The sand runs upwards.','The ticket bears tomorrow’s date.']},
 sun:{title:'The solar crown',colour:'#ffd16d',dots:[[50,12],[83,31],[83,69],[50,88],[17,69],[17,31]],path:[0,1,2,3,4,5,0,2,4,0],
  lines:['A voice slips through the dial.','“I’m still at the lab. Can you hear me?”']},
 moon:{title:'The tide moon',colour:'#c0b7ff',dots:[[77,82],[43,87],[17,66],[13,35],[40,13],[76,17],[48,35],[45,60],[65,62]],path:[0,1,2,3,4,5,6,7,8,0,7,2,6,3],
  lines:['Stars shimmer under your feet.','A second city glows beneath the waves.']}
};
for(const p of Object.values(starGraphs))p.edges=p.path.slice(1).map((v,i)=>[p.path[i],v]);
function startDial(k){
 if(!skyDials.includes(k)||scene!=='starfall'||!progress.star.met||!progress.star.keys.includes(k))return;
 openPanel('starDial',{k,trail:[0],hint:null,started:now,warning:''});
 sayLive(starGraphs[k].title+'. Start at 1 and trace every line once.')
}
function leftLines(cfg,path){
 const lines=cfg.edges.slice();
 for(let i=1;i<path.length;i++){
  const j=lines.findIndex(e=>e.includes(path[i-1])&&e.includes(path[i]));
  if(j>=0)lines.splice(j,1)
 }
 return lines
}
function skyMoves(from,lines){return lines.filter(e=>e.includes(from)).map(([a,b])=>a===from?b:a)}
function lightHint(d){
 // Backtrack from this exact trail. If it cannot be finished, suggest undoing a move.
 const cfg=starGraphs[d.k];
 function next(pos,lines){
  if(!lines.length)return true;
  for(const to of skyMoves(pos,lines)){
   if(next(to,lines.filter(e=>!e.includes(pos)||!e.includes(to)))!==null)return to
  }
  return null
 }
 return next(d.trail.at(-1),leftLines(cfg,d.trail))??'undo'
}
function traceLine(cmd){
 const d=modal;if(d?.type!=='starDial'||scene!=='starfall'||!progress.star.keys.includes(d.k))return;
 const p=d.trail,cfg=starGraphs[d.k];
 d.warning='';d.hint=null;
 if(cmd==='undo'){if(p.length>1)p.pop();return}
 if(cmd==='reset'){p.splice(1);return}
 if(cmd==='hint'){d.hint=lightHint(d);sayLive(d.hint==='undo'?'Undo one move':'Choose star '+(1+d.hint));return}
 if(!skyMoves(p.at(-1),leftLines(cfg,p)).includes(cmd)){
  d.warning='Choose a connected star on a dotted line.';sayLive(d.warning);return
 }
 d.started=now;p.push(cmd);
 const missing=leftLines(cfg,p);
 if(missing.length){
  if(!skyMoves(cmd,missing).length)d.warning='No path from here. Try Undo.';
  sayLive(d.warning||'Star '+(cmd+1)+'. '+missing.length+' lines to go.');
  return
 }
 const s=progress.star,repeat=s.tuned.includes(d.k);
 if(!repeat){
  s.tuned.push(d.k);remember();
  if(s.tuned.length===3)world=starChart(scene)
 }
 openPanel('starLit',{k:d.k,repeat,started:now,trail:p});
 sayLive(dialNames[d.k]+' lit. '+s.tuned.length+' of 3.')
}
function starKeys(k,dir){
 const t=modal?.type,enter=['enter',' ','e'].includes(k),esc=k==='escape';
 if(t==='starDial'){
  if(esc)closePanel();else if(/^[1-9]$/.test(k))traceLine(+k-1);
  else if(k==='h')traceLine('hint');else if(k==='r')traceLine('reset');
  else if(dir==='left')traceLine('undo');
  return true
 }
 if(t==='starChoice'){
  if(k==='1'||k==='2')sendEcho(k==='1'?'warn':'map');else if(esc)closePanel();
  return true
 }
 if(t==='starIntro'){
  if(esc)openPanel('title');else if(enter)takeRoad(10);
  return true
 }
 if(t==='starSail'||t==='echo'){
  if(esc||enter){if(t==='starSail')stepAshore();else hearLyra()}
  return true
 }
 return false
}
function starBurst(c,x,y,size,col){
 c.beginPath();
 for(let i=0;i<8;i++){
  const v=size*(i%2?.26:1),a=i*Math.PI/4;
  c.lineTo(x+Math.cos(a)*v,y+Math.sin(a)*v)
 }
 c.closePath();c.fillStyle=col;c.fill()
}
function skyLine(c,x,y,u,v,col,thickness=1){
 c.strokeStyle=col;c.lineWidth=thickness;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function starField(c,x,y,w,h,t,seed=22){
 const rand=prng(seed);
 for(let i=0;i<112;i++){
  const u=x+rand()*w,v=y+rand()*h,rad=1+Math.sin(t/542+u)*.52;
  if(i%7===0)starBurst(c,u,v,rad*2.7,i%2?'#fff5cdaf':'#6fe2ffad');
  else{c.fillStyle=i%3?'#c6e9ff9c':'#f9db84aa';c.fillRect(Math.round(u),Math.round(v),rad,rad)}
 }
}
function dialBoard(d,x,y,size,t){
 const cfg=starGraphs[d.k],left=leftLines(cfg,d.trail),end=d.trail.at(-1),moves=skyMoves(end,left);
 const done=d.type==='starLit',z=size/100,col=cfg.colour,r=Math.min(z*6.4,21);
 const points=cfg.dots.map(([u,v])=>[x+u*z,y+v*z]),cx=x+50*z,cy=y+50*z;
 const grd=g.createRadialGradient(cx,cy,2,cx,cy,67*z);
 grd.addColorStop(0,'#283f6e');grd.addColorStop(.68,'#122648');grd.addColorStop(1,'#080e27');
 box(x,y,size,size,12,grd,'#617f99',1.5);starField(g,x+3,y+3,size-6,size-6,t);
 for(let a of [24,41,46,48])disk(cx,cy,a*z,'transparent',a===46?'#ce9b6588':'#88abca40',1);
 for(let i=0;i<72;i++){
  const a=Math.PI*i/36,u=Math.cos(a)*z,v=Math.sin(a)*z;
  skyLine(g,cx+u*46,cy+v*46,cx+u*(i%3?44:42),cy+v*(i%3?44:42),i%3?'#f3c4764f':'#fbd38298',1.3)
 }
 for(const e of cfg.edges){
  const [a,b]=e,[u,v]=points[a],[p,q]=points[b];
  const hint=e.includes(end)&&e.includes(d.hint),free=left.includes(e);
  g.save();g.lineCap='round';
  if(free&&!hint)g.setLineDash([2,6]);
  else{g.shadowBlur=8;g.shadowColor=hint?gold:col}
  skyLine(g,u,v,p,q,hint?gold:free?'#b6cbe0':col,hint?4:free?2.5:3);g.restore()
 }
 if(!reduced&&d.trail.length>1&&t-d.started<440){
  const a=points[d.trail.at(-2)],b=points[end],p=clamp((t-d.started)/440,0,1);
  starBurst(g,a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p,11,cream)
 }
 points.forEach(([u,v],i)=>{
  const active=i===end,ok=moves.includes(i),next=d.hint===i;
  if(active||next||done)disk(u,v,r+3.5+Math.sin(t/211)*1.2,'#112b52',next?gold:col,1.7);
  disk(u,v,r,active||next?gold:done?col:ok?'#1c5472':'#0c1a36',active||next?cream:ok?col:done?cream:'#839ec0',2.1);
  if(done)starBurst(g,u,v,r*.82,'#192c4d');
  else{
   text(i+1,u,v,Math.min(19,r*1.14),active||next?ink:ok?'#fff':dim,'center',900);
   const hitSize=Math.min(22,z*9.1);
   hit(u-hitSize,v-hitSize,2*hitSize,2*hitSize,'Star '+(i+1),()=>traceLine(i))
  }
 })
}
function skyDialPanel(d){
 const wide=H<521&&W>=480;
 const {x,y,w,h,b,cx}=centered(wide?785:456,wide?490:618),done=d.type==='starLit';
 const p=starGraphs[d.k],t=reduced?0:now;
 const size=Math.floor(wide?Math.min(h-29,w*.492):Math.min(w-32,h-224));
 const X=wide?x+15:cx-size*.5,Y=wide?y+(h-size)*.5:y+Math.max(90,Math.min(117,(h-size-36)*.46));
 const l=wide?X+size+16:x+16,a=x+w-16-l,mid=l+a/2;
 const title=done?dialNames[d.k]+' restored':p.title;
 text(dialNames[d.k].toUpperCase()+'   /   '+progress.star.tuned.length+' OF 3',l,y+24,12,p.colour,'left',800,a-32);
 text(title,l,y+54,22,cream,'left',900,a-16);
 closeButton(x+w-28,y+26);
 dialBoard(d,X,Y,size,t);
 const bh=wide?42:47,by=b-16-bh,infoY=wide?y+(h-bh-140)*.48+86:by-54;
 if(done){
  const all=progress.star.tuned.length===3;
  text(p.lines[0],mid,infoY,15,cream,'center',700,a);
  text(p.lines[1],mid,infoY+25,14,dim,'center',600,a);
  button(l,by,a*.37-4,bh,'Explore',closePanel,'subtle');
  button(l+a*.37+4,by,a*.63-4,bh,all&&!progress.star.done?'Observatory':starGoal().title,()=>go(starGoal().target))
 }else{
  const count=d.trail.length-1;
  text(count+' / '+p.edges.length+' lines',l+a-3,wide?y+85:y+74,13,p.colour,'right',800,a*.41);
  text('At star '+(d.trail.at(-1)+1),l,wide?y+85:y+74,13,gold,'left',700,a*.5);
  text('Trace each dotted line once.',mid,infoY,16,cream,'center',700,a);
  const tip=d.hint==='undo'?'Undo one move, then ask for another hint.':d.hint!==null?'Next, tap star '+(d.hint+1)+'.':d.warning||'Tap a star linked to the gold one.';
  text(tip,mid,infoY+24,14,d.warning||d.hint!==null?gold:dim,'center',600,a);
  ['Undo','Reset','Hint'].forEach((label,i)=>{
   button(l+i*(a+8)/3,by,(a-16)/3,bh,label,()=>traceLine(label.toLowerCase()),i===2||i===0&&d.hint==='undo'?'gold':i===0&&!count?'off':'subtle')
  })
 }
}
;

// ── star-art.js ──
'use strict';
function starDisc(c,x,y,rx,ry,col,stroke,width=1){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
 if(col){c.fillStyle=col;c.fill()}
 if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke()}
}
function starHalo(c,x,y,r,col){
 const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,col);grad.addColorStop(1,col.slice(0,7)+'00');
 c.fillStyle=grad;c.fillRect(x-r,y-r,r*2,r*2)
}
function celestialGear(c,u,v,size,angle){
 const dark='#1c1940',bronze='#ba724e',bright='#ffd07a';
 c.save();c.translate(u,v);c.rotate(angle);
 const r=pencil(c);const n=size>31?24:16;
 for(let i=0;i<n;i++){
  c.rotate(Math.PI*2/n);r(-3,-size-4,6,8,dark);r(-2,-size-3,4,6,bright)
 }
 starDisc(c,0,0,size,size,dark,bronze,2);
 starDisc(c,0,0,size-4,size-4,'#382e52',bright,1.5);
 for(let i=0;i<6;i++){
  c.rotate(Math.PI/3);r(-2,0,5,size-5,bronze);r(-2,0,1,size-5,bright)
 }
 starDisc(c,0,0,7,7,bronze,dark,2);starDisc(c,0,0,4,4,'#53f4e2',bright);
 c.restore()
}
function buildOrrery(){
 const W=27,H=26,cv=tileCanvas(W*16,H*16),c=cv.getContext('2d'),r=pencil(c),blocked=new Set(),rand=prng(26113);
 const centre=216,navy='#0d1733',black='#0d112a',blue='#264575',brass='#b96e51',gold='#ffcd78',teal='#83f7df';
 const bar=(x,y,w,h,col)=>{r(x-1,y-1,w+2,h+2,black);r(x,y,w,h,col);r(x,y,w,1,gold)};
 r(0,0,432,416,navy);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const dx=Math.abs(13-x),dy=Math.abs(16-y);
  if(y<11||y>22||dx>8||dx+dy>11||y<=12&&dx<4||y>20&&dx>3)blocked.add(x+','+y)
 }
 // Arched windows and a sea of clouds behind the mechanism.
 const sky=c.createLinearGradient(0,0,0,167);
 for(const [a,b] of [[0,'#071730'],[.23,'#372665'],[.6,'#664991'],[.83,'#c678a3'],[1,'#ffcd96']])sky.addColorStop(a,b);
 r(0,0,432,169,sky);
 starField(c,0,0,432,144,0);
 for(let i=0;i<630;i++){
  const u=rand()*432,v=135-u*.3+(rand()+rand()+rand()-1.5)*44;
  r(u,v,1+rand()*3,1,rand()>.5?'#fff7db83':'#b497ff85')
 }
 for(let j=0;j<3;j++)for(let i=0;i<50;i++){
  const x=rand()*432,y=138+j*13+rand()*12;
  for(let m=0;m<4;m++)r(x-m*7,y+m*3,15+12*m,4,['#efd5e887','#cc93c6','#7661aa'][j])
 }
 for(let j=0;j<4;j++){
  const R=195-j*8;
  starDisc(c,216,200,R,R,null,[black,brass,gold,navy][j],j%2?9:5)
 }
 for(let step=-5;step<=5;step++){
  const x=216+step*44;
  if(!step)continue;
  for(let y=0;y<165;y++){
   const u=x+(y-165)*step*.064;
   r(u-3,y,7,1,'#192344');r(u-2,y,3,1,'#875578');r(u-2,y,1,1,brass)
  }
 }
 for(let y of [53,113,160])bar(0,y,432,4,'#593653');
 for(let s of [-1,1]){
  for(let i=0;i<2;i++){
   const x=centre+s*(106+i*69);
   bar(x-12,24,24,157,'#383451');
   for(let j=-1;j<=1;j++)bar(x+j*6-1,27,2,151,j===0?gold:brass);
   for(let y of [27,43,127,145,164])bar(x-17,y,34,7,brass);
   r(x-7,54,14,65,'#162946');r(x-2,65,4,43,teal);
   starHalo(c,x,85,28,'#51fff866');starBurst(c,x,86,14,'#fff3bd')
  }
 }
 // Mosaic tiles, fluted risers and polished glass at the centre.
 for(let i=0;i<11;i++)starDisc(c,216,287+i*4,188,88,[navy,brass,black,blue][i%4]);
 for(let row=0;row<12;row++){
  const y=174+row*16,d=Math.min(11,7+row,16-row);
  for(let k=-d;k<d;k++){
   const x=216+k*16;
   r(x,y,15,15,['#3a4e77','#44577e','#3d4b75','#454c72'][Math.floor(4*rand())]);
   r(x,y,15,1,'#7a87b5');r(x,y+14,15,1,'#293257');
   if(rand()>.71)r(x+4,y+7,7,1,'#8e94bb')
  }
  for(let s of [-1,1]){
   const u=216+d*16*s;
   bar(u-5,y-4,10,17,'#783d56');r(u-1,y,2,15,gold);
   if(row%3===1){bar(u-6,y-25,12,24,'#3e3652');bar(u-9,y-29,18,7,brass);lantern(c,u,y-20)}
  }
 }
 for(let n=0;n<8;n++){
  bar(169-n*2,359+n*5,94+n*4,5,blue);
  r(196,359+n*5,40,5,'#8a3d6e');for(let s of [-1,1])r(215+18*s,359+n*5,2,5,gold)
 }
 for(const [a,col] of [[114,navy],[110,brass],[108,gold],[105,'#181f3f'],[98,'#177e8b'],[95,navy],[90,'#233a68'],[83,'#1a2755']])starDisc(c,216,273,a,a*.715,col);
 for(let k=0;k<48;k++){
  const a=k*Math.PI/24,x=Math.cos(a),y=Math.sin(a)*.715;
  skyLine(c,216+104*x,273+104*y,216+98*x,273+98*y,k%3?brass:gold,k%3?1:3)
 }
 starField(c,156,233,120,80,0);
 for(let k=0;k<8;k++){
  const a=k*Math.PI/4,b=a+Math.PI*3/4;
  skyLine(c,216+81*Math.cos(a),273+58*Math.sin(a),216+81*Math.cos(b),273+58*Math.sin(b),'#eab981',1.5);
  starBurst(c,216+81*Math.cos(a),273+58*Math.sin(a),6,teal)
 }
 for(let j=0;j<7;j++)starDisc(c,216,198-4*j,69-j,14,[black,brass,blue,gold][j%4]);
 starDisc(c,216,172,59,11,'#54c6c1',teal,2);
 return {W,H,cv,blocked,surf:[],decor:[]}
}
function drawOrrery(c,t){
 const s=progress.star,u=216,v=115;
 for(let side of [-1,1]){
  celestialGear(c,u+side*89,140,33,t*.00026*side);
  celestialGear(c,u+side*130,166,18,-t*.0005*side)
 }
 starHalo(c,u,v,101,s.won?'#a9ffffca':'#fbd3769e');
 starDisc(c,u,v,68,68,'#271c52ae','#b4634f',5);
 for(let k=0;k<3;k++){
  const j=t*.00051+k*2.094;
  starDisc(c,u,v,68-k*5,68-k*5,null,k===1?'#ffe3a1':'#ad754f',1.5);
  const x=u+(68-5*k)*Math.cos(j),y=v+(68-5*k)*Math.sin(j);
  starDisc(c,x,y,6,6,['#ff9266','#b796fb','#78f8ee'][k],'#ffd07a',1.3);
  starBurst(c,x-1,y-1,3,'#fff9da')
 }
 if(!s.won){
  const img=images.Prismwing;
  if(img?.width){
   const scale=Math.min(161/img.width,124/img.height),w=img.width*scale,h=img.height*scale;
   c.save();c.imageSmoothingEnabled=true;c.drawImage(img,u-w/2,172-h+Math.sin(t/410)*4,w,h);c.restore()
  }
 }else{
  starHalo(c,u,v,67,'#86fbfbae');
  for(let i=-38;i<39;i++){
   let a=Math.floor((38-Math.abs(i))*.68);
   pencil(c)(u-a,v+i,2*a+1,1,i<0?'#acfeec':'#3886c3');
   pencil(c)(u-a,v+i,a+1,1,i<0?'#61ceea':'#645ff1')
  }
  starBurst(c,u,v,17+4*Math.sin(t/414),'#fff9d9')
 }
 for(let k=0;k<19;k++){
  const a=t*.0006+k*2.414;
  starBurst(c,u+Math.sin(a)*86,273+Math.cos(a)*49,Math.max(.5,1.3+Math.sin(a+k)),k%2?'#d0afff':'#95fff7')
 }
}
;

// ── star-flight.js ──
'use strict';
function starEase(v){v=clamp(v,0,1);return v*v*(3-2*v)}
// Animate the original Duskport ferry through a reflected night sky.
function crossingFilm(x,y,w,h,t){
 const c=g,r=pencil(c),pi=Math.PI;
 const ship=maps.starShip=maps.starShip??buildDuskport(true,'ferry');
 const phase=starEase(t/5250),drift=Math.min(t,5250),horizon=h*.415;
 c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);
 const grad=c.createLinearGradient(0,0,0,h);
 for(const [pos,col] of [[0,'#151c50'],[.23,'#5f4e95'],[.385,'#ffa28c'],[.42,'#ffda8b'],[.43,'#426995'],[.64,'#194872'],[1,'#091833']])grad.addColorStop(pos,col);
 r(0,0,w,h,grad);starField(c,0,0,w,horizon*.77,t,96);
 const sx=w*.75,sy=horizon-h*.12*phase,rad=Math.min(w,h)*.102;
 starHalo(c,sx,sy,rad*2.9,'#fcd587ce');
 starDisc(c,sx,sy,rad,rad,'#ffdc98');
 starDisc(c,sx,sy,rad*.81,rad*.81,'#fff5c1');
 const rng=prng(309);
 for(let k=0;k<27;k++){
  const u=(rng()*(w+240)+drift/56)%(w+240)-160,v=rng()*h*.29+h*.045;
  for(let j=0;j<5;j++)r(u-j*4,v+j*3,rng()*w*.10+12*j,3,'#ffdfba3b')
 }
 for(let k=0;k<2;k++){
  const col=k?'#282951':'#66406c',step=Math.floor(w/9);
  for(let i=-5;i<12;i++){
   const u=i*step+drift*(k+1)/125,z=(Math.sin(i*22+2*k)+1)*h*.045;
   for(let j=0;j<step+1;j+=2){
    const rise=Math.max(1,Math.floor((Math.sin(j/step*pi)*z+2+rng()*3)/2)*2);
    r(u+j,horizon-rise,2,rise+1,col)
   }
   if((i+k+15)%3===1){
    const top=horizon-z-h*.047;
    r(u+step*.45,top,8,z+h*.047,col);r(u+step*.45-3,top,14,4,col);
    r(u+step*.45+3,top-7,2,8,col);r(u+step*.45+2,top+5,3,3,'#ffd859')
   }
  }
 }
 r(0,horizon,w,2,'#ffc478');
 const rand=prng(865);
 for(let k=0;k<290;k++){
  const v=rand()*.56*h,u=(rand()*(w+27)+drift/(35-v/h*35)+Math.sin(t/665+k)*5)%(w+27)-15;
  const light=Math.abs(u-sx)<rad*(1-v/h)+Math.cos(k)*18;
  r(u,horizon+5+v,(light?20:10)*rand()+2,1+k%2,light?'#ffd194ae':k%2?'#4ba8c277':'#bf75a05e')
 }
 const scale=Math.min(w/360,h/343),cx=w*(.93-.56*phase),cy=h*.64+Math.sin(t/393)*1.5;
 c.save();c.translate(cx,cy);c.scale(scale,scale);c.imageSmoothingEnabled=false;
 for(let j=0;j<30;j++){
  const dx=(j%2?-19:25),q=(j*.16+t/1593)%1,d=4+q*9;
  c.globalAlpha=(1-q)*.33;starDisc(c,dx+q*68,-108-q*64,d,d*.72,'#ffded2')
 }
 c.globalAlpha=1;c.drawImage(ship,-155,-140);
 for(let j=0;j<37;j++){
  c.globalAlpha=.26*(1-j/37);
  c.drawImage(ship,0,137-j*3,310,3,-155+Math.sin(t/190+j*.94)*(4+j*.21),j*2+1,310,2)
 }
 c.globalAlpha=1;
 for(let j=0;j<88;j++){
  const u=102+(j*41+t/6)%322;r(u,Math.sin(j)*10+u*.035,4+9*rand(),2,'#f0facba0')
 }
 c.restore();
 // A constellation resolves in the water as Iona's note predicted.
 const constellation=[[.12,.83],[.34,.74],[.46,.89],[.63,.78],[.84,.87],[.91,.71]];
 for(let i=0;i<constellation.length;i++){
  const [u,v]=constellation[i],px=u*w,py=v*h+Math.sin(i+t/424)*2;
  c.globalAlpha=starEase((t-1000-i*450)/590);
  if(i){let [a,b]=constellation[i-1];skyLine(c,a*w,b*h,px,py,'#8ff9fbe0',1.5)}
  starHalo(c,px,py,21,'#62ffecb9');starBurst(c,px,py,9+Math.sin(t/312+i)*3,'#ffedb0');
 }
 c.restore()
}
function echoFilm(x,y,w,h,t){
 g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.translate(x,y);
 const c=g,r=pencil(c),u=w/2,v=h*.48,a=Math.min(w*.44,h*.447),pi=Math.PI;
 const reveal=starEase((t-550)/1990);
 const grad=c.createLinearGradient(0,0,0,h);grad.addColorStop(0,'#121b45');grad.addColorStop(.53,'#412f69');grad.addColorStop(1,'#0f2244');
 r(0,0,w,h,grad);starField(g,0,0,w,h,t,88);
 starHalo(g,u,v,a*1.6,'#4be6e488');
 for(let j=0;j<2;j++){
  c.save();c.translate(u,v);c.rotate((j?1:-1)*t/6400);
  starDisc(c,0,0,a*(1-j*.12),a*(1-j*.12),null,j?'#5ccad7':'#dfa068',j?2:3);
  for(let i=0;i<24;i++){
   c.rotate(pi/12);
   if(i%4===0)starBurst(g,0,-a*(1-j*.12),8,j?'#abffff':'#ffde8e');
   else r(-1,-a*(1-j*.12),2,9,j?'#61f5EA':'#ffd68b')
  }
  c.restore()
 }
 const middle=v+a*.80;
 c.save();c.globalAlpha=reveal*.94;
 drawImageFit('lyra',u-a*.95,v-a*.94,a*1.90,a*1.75);
 c.restore();
 for(let j=0;j<40;j++){
  const dy=(j*23+t/48)%(a*1.65),run=a*.87*(.5+dy/(a*3));
  r(u-run,v-a*.85+dy,run*2,1,'#99fffb33')
 }
 starDisc(c,u,middle,a*.8,13,'#112044e6','#99ffff',1.5);
 starDisc(c,u,middle,a*.54,6,'#3897b8','#fff3ad',2);
 starHalo(c,u,middle,a*.46,'#68ffffff');
 c.globalAlpha=1-reveal;
 starBurst(c,u,v,a*.52,'#72ffec');starBurst(c,u,v,a*.31,'#ffebbc');
 c.restore()
}
function starFilm(d){
 const echo=d.type==='echo',t=reduced?5600:now-d.started;
 const h=Math.min(H-132,W*1.375),w=Math.min(W-12,h*1.83),x=(W-w)/2,y=(H-h)/2-15;
 g.fillStyle='#0a1730';g.fillRect(0,0,W,H);
 text(echo?'GENESIS LAB     /     +24 H':'MIRROR SHOALS     /     DAWN',W/2,y/2,14,aqua,'center',800,w-6);
 (echo?echoFilm:crossingFilm)(x,y,w,h,t);
 const title=echo?(t>2570?'Dr. Lyra’s echo':'A voice in the glass'):(t>3010?'The stars are under the boat.':'First light on the water');
 text(title,W*.5,y+h+(H-y-h-46)*.49,Math.min(20,w*.061),cream,'center',800,w);
 const ready=t>=(echo?2650:4820);
 button(W*.5-112,H-58,224,43,ready?(echo?'Listen to Lyra':'Step ashore'):'Skip scene',echo?hearLyra:stepAshore,ready?'gold':'subtle')
}
function starScape(x,y,w,h,t){
 const m=starChart('starfall');
 const scale=Math.max(w/m.cv.width,h/m.cv.height,Math.min(h/385,w/395));
 const offset=Math.min(0,h*.46-174*scale);
 g.save();g.translate(x+w*.5,y+offset);g.scale(scale,scale);
 g.translate(-1080,0);g.imageSmoothingEnabled=false;g.drawImage(m.cv,0,0);
 drawStarIsles(g,t,progress.star,m);g.restore()
}
function starScreen(d){
 if(d.type==='starDial'||d.type==='starLit')return skyDialPanel(d);
 const intro=d.type==='starIntro',end=d.type==='starEnd',choice=d.type==='starChoice';
 const wide=H<478&&W>477;
 const {x,y,w,h,b,cx}=centered(wide?765:480,wide?435:646);
 const l=x+16+(wide?Math.floor(w*.43):0),a=x+w-l-16,mid=l+a*.5,t=reduced?0:now;
 const back=intro?()=>openPanel('title'):closePanel;
 const bh=wide?42:46,by=b-bh-17;
 const title=intro?'The Sky Below':end?'The city under the sea':'One message left';
 text(intro?'CHAPTER 12  /  PREVIEW':end?'CHAPTER 12 COMPLETE':'REPLY TO DR. LYRA',l,y+24,13,aqua,'left',800,a-31);
 text(title,l,y+53,22,cream,'left',900,a-6);closeButton(x+w-27,y+26,back);
 const extra=(choice||end)?bh+9:0;
 const sy=by-extra-85,ax=wide?x+15:l,ay=wide?y+15:y+78,aw=wide?l-ax-16:a,ah=wide?h-30:sy-ay-13;
 if(ah>14){
  g.save();g.beginPath();g.roundRect(ax,ay,aw,ah,10);g.clip();
  if(intro)starScape(ax,ay,aw,ah,t);else if(end)crossingFilm(ax,ay,aw,ah,t%24000+5200);else echoFilm(ax,ay,aw,ah,t%24000+3000);
  g.restore()
 }
 if(intro){
  text('A ferry ticket in Dr. Lyra’s name.',mid,sy+8,16,gold,'center',800,a);
  text('Dated tomorrow. Already used.',mid,sy+31,15,cream,'center',700,a);
  text('This preview leaves your saved journey untouched.',mid,by-21,13,aqua,'center',600,a);
  button(l,by,a,bh,'Start Route 11',()=>takeRoad(10))
 }else if(end){
  const map=progress.star.reply==='map';
  text(map?'You sent the coordinates.':'You sent a warning.',mid,sy+9,16,gold,'center',800,a);
  text(map?'Lyra is sending a diving bell.':'Lyra sealed the lab. The knocking continues.',mid,sy+33,14,cream,'center',600,a);
  text('Next route   ·   12   /   Pearl Trench',mid,sy+58,14,aqua,'center',800,a);
  button(l,by-extra,a,bh,'Dive Route 12',beginTrench);
  button(l,by,a*.48-4,bh,'World map',openAtlas,'sea');
  button(l+a*.48+4,by,a*.52-4,bh,'Isles map',()=>openPanel('map'),'subtle')
 }else{
  text('The glass can carry one reply.',mid,sy+7,15,gold,'center',800,a);
  text('Send a warning to seal Genesis Lab,',mid,sy+30,14,cream,'center',600,a);
  text('or send the coordinates for a diving bell.',mid,sy+51,14,cream,'center',600,a);
  button(l,by-extra,a,bh,'1   ·   Warn Lyra',()=>sendEcho('warn'),'sea');
  button(l,by,a,bh,'2   ·   Send coordinates',()=>sendEcho('map'))
 }
}
;
