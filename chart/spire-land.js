// Stormspire's outer terraces. Keep the central city and all its exits in place.
function expandStormspire(base,online=false){
 const W=86,H=67,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const rnd=prng(73039),n=k=>Math.floor(rnd()*k),{round,abs,sin,cos,min,max}=Math;
 const blocked=new Set(base.blocked),lights=[],spinners=[],falls=[];
 const ink='#14182f',coal='#242344',grape='#3a3450',slate='#555072',ash='#706b88',dust='#9689a3',
  tin='#b0bdcb',cream='#fff3c7',gold='#ffc65f',honey='#ef9348',red='#bf4a39',rust='#903b39',brown='#592b3b',
  teal='#154568',navy='#172c51',blue='#186ca3',azure='#1f95bd',sea='#43cbcf',cyan='#63f1fb',ice='#e2fffa',
  power=online?cyan:'#fb7842',flux=online?ice:gold,pink=online?'#ff63cb':'#da655c';
 const copper=[ink,brown,rust,honey,gold],metal=[ink,coal,slate,tin,ice],aqua=[ink,navy,blue,azure,cyan];
 c.drawImage(base.cv,0,0);
 const page=c.getImageData(0,0,w,h),pixels=new Uint32Array(page.data.buffer),colors=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function color(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;return colors[k]=word[0]
 }
 function r(x,y,a,b,k){
  const X=max(0,round(x)),stop=min(w,round(x+a)),Y=max(0,round(y)),end=min(h,round(y+b));
  if(X>=stop)return;
  const v=colors[k]??color(k);
  for(let j=Y;j<end;j++)pixels.fill(v,j*w+X,j*w+stop)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const m=round(a*Math.sqrt(1-j*j/((b+.2)**2)));r(x-m,y+j,2*m+1,1,k)
  }
 }
 function line(x,y,u,v,k,s=1){
  const len=max(1,abs(u-x),abs(v-y));
  for(let j=0;j<=len;j++)r(x+j*(u-x)/len,y+j*(v-y)/len,s,s,k)
 }
 function plate(x,y,a,b,p=metal){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);
  r(x+1,y+1,a-2,b-2,p[1]);r(x+1,y+1,a-2,b-4,p[2]);
  r(x+2,y+1,a-4,1,p[3]);r(x+2,y+1,(a-4)>>1,1,p[4])
 }
 function glow(x,y,a,k){lights.push([x,y,a,k])}
 // The last rosy light of the sunset disappears behind the rain front.
 ['#192340','#242a57','#353571','#514286','#745195','#945b9b','#c66d9d','#e5889a','#fda081','#ffd47d','#ffeda9']
 .forEach((k,i)=>r(768,i*10,w-768,10,k));
 r(768,110,w-768,h-110,'#61558b');r(0,608,768,h-608,'#615d93');
 for(let i=0;i<175;i++){
  const x=768+n(w-768),y=n(55);r(x,y,1,1,tin);
  if(i%12===0){r(x-1,y,3,1,ice);r(x,y-1,1,3,ice)}
 }
 for(let j=0;j<32;j++){
  const x=768+n(w-768),y=41+n(63),s=17+n(53);
  r(x,y,s,1,'#ffe4ad');r(x+8,y-2,s>>1,2,'#ffb895')
 }
 for(let j=0;j<3;j++){
  let x=768,last=65+j*44;
  while(x<w){
   let L=42+n(44),high=36+j*39+n(35),low=83+j*44+n(25);
   for(let i=0;i<L*2;i+=2){
    const f=abs(i-L)/L,a=round(high+f*((i<L?last:low)-high))+n(4);
    const top=j===0?['#f2a8bb','#b687b4']:j===1?['#ba89b0','#906d9e']:['#916f97','#645280'];
    const pal=j===0?['#92689f','#765a94']:j===1?['#615385','#464571']:['#403a68','#30305c'];
    const face=i<L+(a-high)*.29+sin(i*.35)*4?0:1;
    r(x+i,a,2,180,pal[face]);if(f<.48)r(x+i,a,2,round(5+n(9)+sin(i*.28)*4),top[face]);
    if(n(3)===0)r(x+i,a+7,2,n(25),pal[1])
   }
   x+=L*2;last=low
  }
 }
 // Remote spires break through alternating banks of cloud.
 function skyline(x,y,scale=1){
  for(let j=-3;j<=3;j++){
   const u=x+round(j*18*scale),b=round((23+n(24)+(3-abs(j))*11)*scale),a=round((8+n(6))*scale);
   r(u-a,y-b,a*2,b+12,'#343865');r(u-a+1,y-b+2,a-1,b+8,'#575381');
   r(u-a+2,y-b-8,a*2-4,10,'#494272');r(u-1,y-b-15,2,9,'#343865');
   r(u-1,y-b-17,2,2,online?'#80dbe5':'#feb281');
   for(let d=5;d<b;d+=6)for(let k=-a+3;k<a-1;k+=5)if(n(5)>1){
    r(u+k,y-b+d,2,3,n(4)===0?(online?'#73b8d3':'#f0a78e'):'#686499')
   }
  }
 }
 for(const [x,y,s] of [[1061,0,-1],[1282,1,1]]){
  const arc=[[0,0],[-6,10],[-4,19],[-23,43],[-11,40],[-29,64],[-27,70],[-44,96]];
  for(let i=1;i<arc.length;i++){
   const [a,b]=arc[i-1],[u,v]=arc[i];
   line(x+a*s,y+b,x+u*s,y+v,'#b6a6fb',3);line(x+a*s+1,y+b,x+u*s+1,y+v,ice)
  }
  line(x-22*s,y+44,x-35*s,y+40,'#d8c9ff');line(x-35*s,y+40,x-48*s,y+53,'#d8c9ff');
  glow(x-17*s,y+48,49,'#a6a2ff65')
 }
 const vapour=[
  ['#615d93','#9385b6','#c2a5c8','#e4bed0','#aa99c6'],
  ['#49497d','#746faa','#9f94c4','#c2aed3','#9185ba'],
  ['#343966','#56538c','#736fad','#988dc0','#685e9d'],
  ['#262a53','#404275','#575997','#756dab','#4c4d87'],
  ['#20254f','#313565','#444883','#585d99','#393d76']
 ];
 for(let k=0;k<24;k++){
  const y=151+k*41;
  if(k===17)skyline(942,y,1.22);
  if(k===18)skyline(335,y,.74);
  if(k===21){skyline(574,y,.92);skyline(969,y,.88);skyline(1307,y,.68)}
  for(let x=y>=602?-8:756;x<w+24;x+=23+n(25)){
   const a=x+n(10),b=y+n(12)+sin(x*.046+k)*10;
   const pal=vapour[min(4,max(0,Math.floor(max((x-750)/128,(y-560)/120)+rnd()*.5)))];
   oval(a,b+19,46,33,pal[0]);oval(a,b+12,42,24,pal[1]);
   oval(a,b+3,28,16,pal[2]);oval(a+11,b+4,20,12,pal[3]);
   for(let j=0;j<3;j++)r(max(x<840&&y<602?734:0,a-n(64)),b+n(16),17+n(29),2,pal[4])
  }
 }
 // One plan drives paving, railings and collision. 1=squares, 2=viaducts, 3=steps.
 const mask=Array.from({length:H},()=>new Uint8Array(W));
 function area(x,y,a,b,k=1){
  for(let j=y;j<=b;j++)mask[j].fill(k,x,a+1)
 }
 area(51,10,62,16);area(53,7,60,9);
 area(69,12,79,18);area(67,14,81,16);
 area(75,19,79,21);area(73,22,81,25);
 area(61,21,67,25);area(61,39,67,43);
 area(50,26,59,35);area(48,28,49,31);
 area(68,29,79,36);area(70,28,77,37);
 area(40,40,53,50);area(43,51,51,57);
 area(5,44,18,52);area(8,53,15,55);area(4,56,17,60);
 area(23,44,35,54);area(25,55,33,61);
 area(65,48,77,58);area(70,52,81,57);area(68,59,74,60);
 for(const [x,y,a,b] of [
  [45,14,50,15],[63,14,66,15],[45,20,54,21],[60,32,67,33],
  [43,28,47,29],[68,23,72,24],[54,41,60,42],[19,47,22,48],
  [36,47,39,48],[18,58,24,59],[34,55,42,56],[52,55,64,56]
 ])area(x,y,a,b,2);
 for(const [x,y,a,b] of [
  [53,17,55,19],[53,22,55,25],[63,26,65,31],[63,34,65,38],
  [75,26,77,27],[63,44,65,47],[72,38,74,47],[16,36,18,43],[27,36,29,43]
 ])area(x,y,a,b,3);
 area(53,20,55,21);area(63,48,64,50);
 const open=(x,y)=>mask[y]?.[x]||(x>=0&&x<base.W&&y>=0&&y<base.H&&!base.blocked.has(x+','+y));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const k=mask[y][x],u=x*16,v=y*16;
  if(!k){if(!open(x,y))blocked.add(x+','+y);continue}
  blocked.delete(x+','+y);
  if(!open(x,y+1)){
   const height=k===2?10:18+n(17);
   r(u,v+16,16,height,ink);r(u+1,v+16,14,height-2,coal);
   r(u+2,v+16,6,height-4,grape);r(u+2,v+16,1,height-4,slate);
   plate(u,v+16,16,8);r(u+5,v+19,6,2,coal);
   if(k===1&&x%3===1)r(u+6,v+19,4,1,power)
  }
  if(k===1){
   const pal=['#88788e','#918095','#907e93'];
   r(u,v,16,16,'#564e6e');r(u+1,v+1,15,14,pal[(x+y)%3]);r(u+2,v+1,13,1,'#bc9eae');
   r(u+2,v+2,1,11,'#ab92a9');r(u+1,v+14,15,1,'#685d7c');
   for(let i=0;i<4;i++)r(u+2+n(11),v+3+n(10),2+n(2),1,n(2)?'#806c86':'#a08b9e');
  }else if(k===2){
   r(u,v,16,16,ink);
   for(let i=0;i<16;i+=8){r(u+i+1,v,7,16,slate);r(u+i+1,v,1,16,dust)}
   plate(u,v+6,16,4,copper)
  }else{
   r(u,v,16,16,coal);
   for(let i=0;i<16;i+=8){r(u,v+i,16,1,ink);r(u,v+i+1,16,4,slate);r(u,v+i+1,16,1,tin)}
  }
  for(const side of [-1,1]){
   if(!open(x+side,y)){
    const X=side===1?u+13:u-2;
    r(X,v,5,16,ink);r(X+1,v,3,16,side===1?rust:brown);r(X+1,v,1,16,honey);
    plate(X-1,v,7,5,copper)
   }
   if(!open(x,y+side)){
    const Y=side===1?v+12:v-4;
    r(u,Y,16,5,ink);r(u,Y+1,16,3,brown);r(u,Y+1,16,1,honey);
    plate(u+1,Y-4,6,10,copper)
   }
  }
 }
 // The access stairs always break through a rail at the same spot as the walking route.
 for(const [i,j,a] of [[45,14,2],[45,20,2],[43,28,2]]){
  const x=i*16-3,y=j*16;
  r(x-1,y+1,6,a*16-3,slate);r(x,y+1,1,a*16-3,dust);
  for(let b=0;b<a;b++)plate(x-2,y+6+b*16,10,4,copper)
 }
 for(const i of [16,27]){
  const x=i*16,y=36*16;
  r(x+3,y-4,42,6,ink);r(x+3,y-3,42,4,slate);r(x+3,y-3,42,1,tin);
  for(const d of [11,31])for(let k=-5;k<=5;k++)r(x+d+k,y+1+round((5-abs(k))*.6),1,2,gold)
 }
 // Cables follow the streets into the older city. A dark conductor remains visible in a blackout.
 function cable(x,y,u,v,bow=0,bulbs=false){
  const len=max(abs(u-x),abs(v-y),1);
  for(let i=0;i<=len;i++){
   const t=i/len,l=round(x+t*(u-x)),a=round(y+t*(v-y)+bow*4*t*(1-t));
   r(l-2,a-2,5,5,ink);r(l-1,a-1,3,3,brown);r(l,a,1,1,power)
  }
  if(bulbs)for(let i=12;i<len-6;i+=18){
   const t=i/len,l=round(x+t*(u-x)),a=round(y+t*(v-y)+bow*4*t*(1-t));
   const col=[gold,pink,power][(i-12)/18%3];
   r(l-1,a,3,6,ink);oval(l,a+7,4,5,brown);oval(l,a+6,3,4,col);r(l-1,a+4,2,4,cream);
   glow(l,a+5,11,col+'78')
  }
 }
 function circuit(points){
  for(let j=1;j<points.length;j++){
   const x=px(points[j-1][0]),y=py(points[j-1][1])-4,u=px(points[j][0]),v=py(points[j][1])-4;
   const a=min(x,u),b=min(y,v),l=abs(u-x),m=abs(y-v);
   r(a-2,b-2,l+5,m+5,grape);r(a-1,b-1,l+3,m+3,online?teal:rust);r(a,b,l+1,m+1,online?cyan:honey);
   for(let i=16;i<l+m;i+=32){
    const X=a+(l?i:0),Y=b+(m?i:0);
    plate(X-3,Y-3,7,7,copper);
    if(online){r(X-1,Y-1,3,3,ice);glow(X,Y,14,'#44edff88')}
   }
  }
 }
 circuit([[51,14],[62,14]]);circuit([[67,15],[77,15],[77,23],[73,23]]);
 circuit([[61,24],[64,24],[64,25]]);circuit([[64,39],[64,41],[61,41]]);
 circuit([[48,29],[54,29],[54,32],[59,32]]);circuit([[54,26],[54,29]]);
 circuit([[68,32],[77,32]]);circuit([[77,29],[77,35],[73,35],[73,37]]);
 circuit([[40,48],[47,48],[47,41],[53,41]]);circuit([[47,48],[47,55],[51,55]]);
 circuit([[43,55],[47,55]]);circuit([[65,55],[73,55],[73,48]]);
 circuit([[15,49],[15,47],[18,47]]);circuit([[23,48],[35,48]]);
 function solid(x,y,a=1,b=1){
  for(let i=x;i<x+a;i++)for(let j=y;j<y+b;j++)blocked.add(i+','+j)
 }
 function shadow(x,y,a){oval(x,y-1,a,5,grape);oval(x,y-2,a-3,3,coal)}
 function lamp(i,j,neon=false){
  const x=px(i),y=py(j),col=neon?power:gold;
  solid(i,j);shadow(x,y,7);plate(x-3,y-28,7,28,copper);plate(x-5,y-8,11,8);
  plate(x-6,y-34,13,15,copper);r(x-4,y-32,9,10,col);r(x-2,y-30,5,8,cream);
  plate(x-8,y-36,17,6,neon?aqua:copper);r(x-2,y-39,5,4,ink);r(x-1,y-38,3,3,col);
  glow(x,y-27,22,col+'ad')
 }
 function crate(i,j){
  const x=px(i),y=py(j);
  solid(i,j);shadow(x,y,8);plate(x-8,y-15,16,16,copper);
  line(x-5,y-12,x+5,y-3,brown,2);line(x+5,y-12,x-5,y-3,honey);
  for(const u of [-7,5])r(x+u,y-14,2,13,slate);
  r(x-3,y-15,6,4,cream);r(x-2,y-14,4,1,red)
 }
 function gardenBox(i,j){
  const x=px(i),y=py(j);
  solid(i,j);shadow(x,y,9);plate(x-9,y-8,19,8,copper);
  for(let k=-8;k<9;k+=3){
   const a=y-9-n(4);r(x+k,a,3,4,'#267468');r(x+k-1,a,2,2,'#aadb70');r(x+k,a-2,3,2,n(2)?'#ff96a2':cream)
  }
 }
 function roof(x,y,a,b,p){
  for(let j=0;j<b;j++){
   const m=round(a-10+j*10/b);
   r(x-m,y+j,m*2+1,1,ink);r(x-m+2,y+j,m*2-3,1,p[2]);
   if(j%6===2)r(x-m+2,y+j,m*2-3,1,p[1]);
   for(let i=-4;i<=4;i++){
    const t=x+round(i*(m-4)/4);r(t-1,y+j,3,1,p[1]);r(t,y+j,1,1,p[3]);
   }
  }
  plate(x-a+6,y-4,a*2-11,6,p);plate(x-a-1,y+b-3,a*2+3,7,p)
 }
 function windowPane(x,y,a,b){
  plate(x-a,y-b,a*2+1,b+2,copper);
  r(x-a+2,y-b+2,a*2-3,b-4,ink);r(x-a+3,y-b+3,a*2-5,b-7,honey);
  for(let j=3;j<b-5;j+=8)for(let i=-a+3;i<a-4;i+=6){
   r(x+i,y-b+j,5,6,gold);r(x+i,y-b+j,2,6,cream);r(x+i+5,y-b+j,1,8,rust)
  }
  r(x-a+3,y-b+4,a*2-5,1,cream);r(x-a+3,y-5,a*2-5,2,rust)
 }
 // Beacon Point. Copper bands, a Fresnel lens and a narrow maintenance balcony.
 function beacon(x,y){
  solid(57,7,3,2);shadow(x,y,25);
  for(let j=0;j<71;j++){
   const m=14+Math.floor(j/10),stripe=Math.floor((j+7)/16)%2;
   r(x-m,y-72+j,m*2+1,1,ink);
   r(x-m+2,y-72+j,m*2-3,1,stripe?rust:ash);
   r(x-m+4,y-72+j,m+3,1,stripe?red:tin);
   r(x-m+6,y-72+j,m-6,1,stripe?'#f3854f':cream);
   if(j%16===9)r(x-m+1,y-72+j,m*2-1,1,brown)
  }
  plate(x-23,y-7,47,8,copper);
  for(let j=0;j<3;j++){
   const v=y-22-18*j;
   plate(x-4,v,9,13,copper);r(x-2,v+2,5,7,navy);r(x-1,v+3,2,6,flux)
  }
  plate(x-21,y-100,43,29,copper);
  for(let i=-2;i<=2;i++){
   const u=x+i*7;
   r(u-3,y-97,6,21,navy);r(u-3,y-96,6,18,online?azure:honey);
   r(u-2,y-95,4,16,power);r(u-2,y-90,4,6,cream)
  }
  for(let j=0;j<5;j++)r(x-12,y-94+j*4,24,1,flux);
  oval(x,y-87,9,10,flux);oval(x,y-87,5,9,ice);
  for(let u=x-26;u<=x+26;u+=13)plate(u-2,y-81,5,14,copper);
  plate(x-29,y-81,59,5,copper);plate(x-29,y-72,59,8);
  roof(x,y-114,26,14,aqua);
  plate(x-2,y-132,5,16,copper);oval(x,y-131,4,4,ink);oval(x,y-132,3,3,power);
  glow(x,y-87,online?69:43,power+'99');glow(x,y-87,27,cream+'ae')
 }
 beacon(px(58),py(8));
 // East and west storm collectors. The turbines stop in a blackout.
 function turbine(i,j){
  const x=px(i),y=py(j);
  solid(i-1,j-1,3,2);shadow(x,y,25);
  plate(x-22,y-42,45,43);plate(x-20,y-48,41,12,copper);
  for(const side of [-1,1]){
   const u=x+side*17;
   plate(u-4,y-65,9,31,copper);plate(u-6,y-66,13,7);
   r(u-1,y-77,3,11,ink);r(u,y-76,1,10,cream);
   r(u-2,y-79,5,5,power);glow(u,y-78,14,power+'83');
   plate(u-4,y-34,9,30,copper);
   for(let k=0;k<4;k++)r(u-2,y-30+k*6,5,3,online?power:rust)
  }
  oval(x,y-24,18,18,ink);oval(x,y-24,16,16,ash);oval(x,y-24,15,15,navy);oval(x,y-24,13,13,ink);
  for(let k=0;k<6;k++){
   const a=k*Math.PI/3;
   line(x,y-24,x+round(10*cos(a)),y-24+round(10*sin(a)),slate,2)
  }
  oval(x,y-24,4,4,rust);oval(x,y-24,2,2,cream);
  plate(x-24,y-6,49,8,copper);
  spinners.push([x,y-24]);glow(x,y-23,22,power+'42')
 }
 for(const p of [[70,13],[78,13],[58,27],[78,30]])turbine(...p);
 function transformer(i,j){
  const x=px(i),y=py(j);
  solid(i-1,j,3,1);shadow(x,y,22);
  plate(x-19,y-27,39,28,copper);plate(x-16,y-26,33,20);
  for(let k=-2;k<=2;k++){
   r(x+6*k-2,y-22,5,11,coal);r(x+6*k-1,y-22,3,9,power);
   r(x+6*k-1,y-21,1,6,flux)
  }
  for(let k=0;k<5;k++){
   const u=x-16+k,v=y-33-k*6;
   oval(x,v,17-k,6,ink);oval(x,v-1,16-k,4,rust);
   oval(x,v-2,14-k,3,power);r(u+4,v-4,9,2,cream)
  }
  plate(x-20,y-7,41,8);
  for(let k=-15;k<=15;k+=6)line(x+k,y-4,x+k+2,y-6,gold,2);
  glow(x,y-49,24,power+'91')
 }
 transformer(64,21);transformer(66,39);transformer(56,31);
 // Wind vanes high on Aurora Walk.
 function vane(i,j){
  const x=px(i),y=py(j);
  solid(i,j);shadow(x,y,9);plate(x-3,y-52,7,53,copper);plate(x-7,y-12,15,12);
  for(let k=0;k<32;k++){
   const v=y-52+round(sin(k*.23)*3+k*.2),a=16-(k>>2);
   r(x+3+k,v,1,a,ink);r(x+3+k,v+1,1,a-2,k%12<6?red:cream);r(x+3+k,v+2,1,2,k%12<6?honey:ice)
  }
  oval(x,y-53,4,4,ink);oval(x,y-53,3,3,flux)
 }
 vane(80,22);vane(51,10);vane(80,52);vane(16,56);
 for(const p of [[54,10],[61,16],[73,12],[70,18],[80,25],[61,21],[67,25],[61,39],[67,43],[51,26],[59,35],[68,35],[79,36]])lamp(...p,true);
 for(const p of [[53,7],[60,7],[51,16],[62,10],[69,18],[79,18],[73,22],[73,25],[81,25],[50,26],[50,35],[56,35],[79,35]])gardenBox(...p);
 for(const p of [[58,34],[59,34],[50,34],[51,35],[69,35],[70,35],[78,35],[79,34],[78,36],[76,28]])crate(...p);

 // A second tram shed and its glazed clock tower over the south viaduct.
 function shed(i,j){
  const x=px(i),y=py(j);
  solid(i-5,j,11,1);shadow(x,y,89);
  plate(x-84,y-50,169,51,copper);
  for(let k=-3;k<=3;k++){
   const u=x+24*k;
   plate(u-12,y-49,25,49);
   windowPane(u,y-10,10,35);
   plate(u-14,y-7,29,8,copper);
   glow(u,y-24,23,'#ffb93f69')
  }
  for(const s of [-1,1]){
   const u=x+s*70;
   plate(u-7,y-82,15,35,copper);plate(u-9,y-87,19,9);
   for(let k=0;k<3;k++)r(u-5,y-77+k*6,11,3,brown)
  }
  roof(x,y-71,87,26,aqua);
  for(const u of [x-80,x+80]){
   plate(u-5,y-42,11,43,copper);plate(u-7,y-15,15,16);
   plate(u-6,y-42,13,8,aqua);
  }
  plate(x-25,y-86,51,81,copper);
  plate(x-22,y-86,45,81);
  plate(x-19,y-44,39,42,copper);
  plate(x-15,y-39,31,32,aqua);
  windowPane(x-7,y-8,7,28);windowPane(x+7,y-8,7,28);
  plate(x-24,y-8,49,9);r(x-18,y-4,37,2,gold);
  roof(x,y-101,27,19,copper);
  oval(x,y-65,24,24,ink);oval(x,y-65,22,22,rust);oval(x,y-65,21,21,gold);
  oval(x,y-65,19,19,ink);oval(x,y-65,17,17,navy);
  for(let j=0;j<12;j++)r(x-1+cos(j*Math.PI/6)*14,y-66+sin(j*Math.PI/6)*14,2,2,cream);
  line(x,y-65,x-7,y-71,cream,2);line(x,y-65,x+9,y-73,flux,2);
  oval(x,y-65,3,3,gold);glow(x,y-65,32,'#fdb55969');
  plate(x-46,y-42,93,10,aqua);
  for(let j=-5;j<=5;j++)r(x-2+j*8,y-39,5,2,power);
  for(const s of [-1,1])for(let i=0;i<3;i++){
   const u=x+s*(18+i*6);
   line(u,y-4,u+5*s,y-4,cream);line(u,y-5,u+5*s,y-5,gold)
  }
 }
 shed(47,40);
 // A narrow inspection carriage, visible on a gantry beneath the city platforms.
 function carriage(i,j){
  const x=px(i),y=py(j);
  solid(i-2,j-1,5,2);shadow(x,y,43);
  for(const s of [-1,1]){
   const u=x+s*24;
   oval(u,y-5,7,7,ink);oval(u,y-5,5,5,ash);oval(u,y-5,3,3,grape);
   line(x,y-60,u,y-39,ink,3);line(x,y-60,u,y-39,tin);
  }
  plate(x-13,y-60,27,6,copper);
  plate(x-39,y-41,79,35,copper);plate(x-40,y-42,81,7);
  r(x-36,y-34,73,24,red);r(x-36,y-18,73,3,cream);
  for(let k=-2;k<=2;k++)windowPane(x+14*k,y-20,7,14);
  plate(x-40,y-12,81,7,aqua);r(x-31,y-10,62,1,power);
  for(const s of [-1,1]){
   r(x+s*36-2,y-16,5,4,gold);glow(x+s*36,y-14,12,'#ffbd578f')
  }
 }
 carriage(50,45);
 for(const p of [[41,40],[53,40],[40,49],[53,49],[43,52],[51,52],[43,57],[51,57]])lamp(...p);
 for(const p of [[40,40],[53,50],[43,51],[51,51],[45,57],[49,57]])gardenBox(...p);
 for(const p of [[42,46],[41,46],[41,45],[52,45],[52,46],[53,46],[49,50],[50,50],[45,53]])crate(...p);
 // Night Market. Contrasting awnings, paper lanterns, hot food and flowers.
 function booth(i,j,style=0){
  const x=px(i),y=py(j),p=style===1?aqua:copper;
  const stripe=[['#9c374e','#d85055','#ff9d86'],['#1a577c','#178d9b','#5ff9dd'],['#5e3576','#ad4c93','#ff9ace']][style];
  solid(i-1,j-1,3,2);shadow(x,y,26);
  plate(x-23,y-36,47,37,p);
  r(x-20,y-34,41,25,brown);
  windowPane(x,y-14,18,23);
  for(const s of [-1,1])plate(x-2+19*s,y-36,5,35,copper);
  for(let z=0;z<13;z++){
   const a=17+(z>>1);
   r(x-a-2,y-46+z,2*a+5,1,ink);
   for(let k=-4;k<=4;k++){
    const col=k%2?(z%6===0?gold:cream):stripe[z<3?2:z%5===4?0:1];
    r(x+round((k-.5)*a/4.5),y-46+z,round((k+.5)*a/4.5)-round((k-.5)*a/4.5),1,col)
   }
  }
  plate(x-19,y-50,39,6,p);r(x-16,y-48,33,1,pink);
  for(let k=-4;k<=4;k++){
   const u=x+5*k;
   r(u-2,y-34,5,7,ink);r(u-2,y-34,5,5,k%2?honey:stripe[0]);r(u-1,y-34,3,4,k%2?cream:stripe[2])
  }
  plate(x-23,y-11,47,11,copper);r(x-20,y-8,41,3,stripe[0]);r(x-19,y-7,39,1,stripe[2]);
  for(let k=-2;k<=2;k++){
   const u=x+k*8;
   if(style===0){
    oval(u,y-14,4,3,ink);oval(u,y-15,3,2,cream);r(u-2,y-16,5,2,k%2?red:honey);r(u,y-17,2,1,'#7ac455')
   }else if(style===1){
    r(u-1,y-20,3,7,navy);r(u-2,y-16,5,5,ink);r(u-1,y-16,3,4,k%2?sea:gold);r(u-1,y-20,3,2,cream)
   }else{
    r(u-2,y-16,5,5,'#174355');r(u-1,y-19,3,6,'#58ba6c');
    oval(u,y-20,3,3,k%2?pink:cream);r(u-1,y-21,2,2,gold)
   }
  }
  glow(x,y-25,28,'#ffb85299')
 }
 cable(px(24),py(45)-54,px(34),py(45)-54,18,true);
 cable(px(24),py(52)-47,px(34),py(52)-47,17,true);
 for(const p of [[25,45,0],[33,45,1],[25,52,2],[33,52,0],[27,57,1],[32,59,2]])booth(...p);
 for(const p of [[23,44],[35,44],[23,54],[35,54],[25,61],[33,61]])lamp(...p);
 for(const p of [[23,45],[35,45],[28,54],[30,54],[25,56],[26,61],[32,61]])gardenBox(...p);
 for(const p of [[26,54],[31,50],[32,54],[33,54],[31,56]])crate(...p);
 // Neon menu signs over the awnings.
 for(const [i,j,signal] of [[25,45,0],[33,45,1],[25,52,2],[33,52,0],[27,57,1],[32,59,2]]){
  const x=px(i),y=py(j)-51,col=signal===0?gold:signal===1?power:pink;
  plate(x-11,y-9,23,14,aqua);r(x-9,y-7,19,10,navy);
  if(signal===0){
   for(let d=-5;d<=5;d++)r(x+d,y-2,1,5-round(Math.abs(d)*.65),col);
   for(let d=-3;d<=3;d+=3)r(x+d,y-5,1,2,cream)
  }else if(signal===1){
   for(let d=-4;d<=4;d++){
    const m=4-abs(d);r(x-m,y-2+d,1+m*2,1,col)
   }
   r(x-1,y-4,1,4,ice)
  }else{
   for(const [a,b] of [[3,0],[-3,0],[0,2],[0,-2]])oval(x+a,y-2+b,2,2,col);
   oval(x,y-2,1,1,gold)
  }
  glow(x,y-3,online?18:13,col+'95')
 }
 // Rain Gardens. Blue cypress, flowering maples and two spillways above the clouds.
 function tree(i,j,blossom=false){
  const x=px(i),y=py(j);
  solid(i,j);shadow(x,y,14);plate(x-10,y-10,21,11,copper);
  r(x-3,y-32,7,26,ink);r(x-2,y-32,4,25,rust);r(x-1,y-29,1,18,honey);
  if(blossom){
   for(let k=-1;k<=1;k++)line(x,y-13,x+k*12,y-28,brown,3);
   for(const [u,v,a] of [[0,-28,17],[-12,-26,10],[12,-26,11],[-8,-34,10],[7,-35,11],[0,-42,10]]){
    oval(x+u,y+v,a,a-2,ink);oval(x+u,y+v-1,a-1,a-4,'#8b395a');
    oval(x+u-1,y+v-3,a-2,a-5,'#c75a78');oval(x+u-3,y+v-5,a-4,a-7,'#f88d92');
    for(let z=0;z<6;z++)r(x+u-a+3+n(a*2-6),y+v-6+n(9),2+n(2),2,n(2)?'#ffad9d':'#ffdaab')
   }
  }else for(let k=0;k<3;k++){
   for(let d=0;d<16-k*3;d++){
    const b=y-29-k*9+d;
    r(x-d,b,d*2+1,1,ink);if(d>1)r(x-d+1,b,d*2-1,1,d%5===4?'#1a3e4c':'#1c5d56');
    if(d>2)r(x-d+1,b,d,1,d%4?'#43a378':'#8ad275')
   }
   r(x-1,y-29-k*9,3,2,'#a4de87')
  }
 }
 function pond(i,j){
  const x=px(i),y=py(j)-5;
  solid(i-2,j-1,5,3);shadow(x,y+20,42);
  for(const [a,b,v,k] of [[41,23,3,ink],[39,22,2,slate],[39,21,0,tin],[36,19,0,navy],[33,16,1,blue],[30,14,2,azure]]){
   oval(x,y+v,a,b,k)
  }
  for(let k=0;k<22;k++)r(x-29+n(48),y-7+n(18),3+n(7),1,k%3?sea:ice);
  for(const s of [-1,1]){
   for(let d=0;d<24;d++){
    const v=y-10-round(sin(d*.145)*15)+round(d*.25);
    r(x+d*s,v,2,4,blue);r(x+d*s,v,2,2,sea);r(x+d*s,v,1,1,ice)
   }
   oval(x+s*23,y+2,6,2,ice);oval(x+s*23,y+2,4,1,sea);
   falls.push([x+s*23,y+2])
  }
  plate(x-5,y-32,11,36,copper);oval(x,y-8,12,5,navy);oval(x,y-9,11,4,tin);
  oval(x,y-25,15,6,ink);oval(x,y-26,14,5,honey);oval(x,y-27,13,4,sea);
  oval(x,y-33,6,7,ink);oval(x,y-34,5,6,power);r(x-2,y-38,2,5,ice);
  glow(x,y-34,17,power+'88')
 }
 pond(10,47);pond(12,58);
 for(const p of [[5,44],[7,44,true],[10,44],[13,44,true],[5,48],[18,51,true],[6,52,true],[9,52],[12,52,true],[17,52],[4,56],[7,56,true],[4,60],[16,60,true]])tree(...p);
 for(const p of [[15,44],[5,51],[18,52],[8,54],[15,54],[4,58],[17,60]])lamp(...p);
 for(const p of [[6,44],[8,44],[9,44],[11,44],[14,44],[5,45],[5,49],[5,50],[5,52],[8,52],[10,52],[13,52],[15,52],[8,55],[15,55],[5,56],[6,56],[5,60],[7,60],[13,60]])gardenBox(...p);
 // Cloud Docks. A rigged mail ship moored to the northern bollards.
 function airship(i,j){
  const x=px(i)+8,y=py(j),v=y-68;
  solid(i-1,j,4,1);
  shadow(x,y,38);
  for(const s of [-1,1]){
   cable(x+s*39,v+10,x+s*23,y-4);cable(x+s*32,v+16,x+s*15,y-12);
   for(let k=0;k<8;k++){
    const u=x+s*(39+k),a=14+round(k*.68);
    r(u,v-a,1,a*2+1,ink);if(k<7)r(u,v-a+2,1,a*2-3,blue);
    if(k<6)r(u,v-a+4,1,a*2-7,k%5===0?sea:navy)
   }
  }
  oval(x,v,45,35,ink);
  oval(x,v-1,43,32,rust);
  oval(x,v-4,42,29,red);
  oval(x,v-8,40,24,'#df7050');
  oval(x,v-14,36,16,'#f89958');
  oval(x,v-18,31,10,'#ffca77');
  for(let k=-2;k<=2;k++){
   for(let d=-41;d<=41;d++){
    const z=round(k*10*Math.sqrt(1-d*d/1764));
    r(x+d,v+z,1,2,rust);r(x+d,v+z-1,1,1,k<1?cream:honey)
   }
  }
  for(let k=-3;k<=3;k++){
   const d=k*12,a=round(32*Math.sqrt(1-d*d/1936));
   for(let b=-a;b<=a;b++){
    const u=x+d+round(k*2*(1-b*b/(a*a)));
    r(u-2,v+b,5,1,brown);r(u-1,v+b,3,1,honey);r(u-1,v+b,1,1,cream)
   }
  }
  for(const s of [-1,1]){
   const u=x+s*32;
   plate(u-9,v-5,19,12,aqua);r(u-7,v-2,15,3,power);
   for(let k=-1;k<=1;k++)r(u+k*6,v-2,2,3,cream);
   plate(x+s*45-3,v-7,7,15,copper)
  }
  oval(x,v,22,21,ink);oval(x,v,20,19,gold);oval(x,v,18,17,navy);
  for(let k=0;k<16;k++)r(x-1+cos(k*.393)*15,v-1+sin(k*.393)*14,2,2,cream);
  for(let d=0;d<11;d++){
   const m=11-d;
   r(x-m,v+d-5,2*m+1,1,power);
   if(d<7)r(x-m+2,v+d-5,2*m-3,1,cream);
   r(x,v+d-5,m+1,1,honey)
  }
  plate(x-26,y-30,53,28,copper);
  for(let k=-2;k<=2;k++)windowPane(x+k*10,y-10,5,18);
  plate(x-30,y-33,61,8,aqua);plate(x-28,y-10,57,9);
  r(x-20,y-6,41,2,power);
  glow(x,y-19,30,'#ffb65f99')
 }
 airship(68,48);
 for(const p of [[63,48],[65,51],[65,57],[71,49],[75,48],[81,52],[81,57],[74,60],[68,60]])lamp(...p,true);
 for(const p of [[65,48],[66,52],[67,52],[67,51],[68,53],[66,57],[69,60],[70,59],[70,60],[74,59],[75,57],[76,50],[77,50],[77,51],[80,53],[81,53],[81,54]])crate(...p);
 for(const p of [[64,48],[65,52],[68,52],[77,48],[76,57],[80,57]])gardenBox(...p);
 // Slate compass roses under the rival duels.
 function rose(i,j){
  const x=px(i),y=py(j)-4;
  for(const [a,b,k] of [[24,17,ink],[22,15,rust],[21,14,honey],[20,13,navy],[17,11,ink],[16,10,teal]])oval(x,y,a,b,k);
  for(const s of [-1,1]){
   for(let d=0;d<=13;d++){
    const b=round(4*(1-d/13));
    r(x+s*d,y-b,1,b*2+1,online?sea:honey);
    r(x-b,y+round(s*d*.7),b*2+1,1,flux)
   }
   r(x+s*20-1,y-1,3,3,gold)
  }
  oval(x,y,5,4,rust);oval(x,y,3,2,cream)
 }
 rose(15,49);rose(49,55);rose(73,16);
 // The last rail pier just above the depot roof.
 for(let u=700;u<765;u+=12){
  line(u,539,u+6,545,ink,2);line(u+6,545,u+12,539,ink,2);
  r(u,520,3,19,ink);r(u+1,520,1,17,ash)
 }
 for(const v of [522,535]){
  r(700,v,65,4,ink);r(700,v+1,65,2,slate);r(700,v,65,1,tin)
 }
 for(const u of [727,761]){
  plate(u-5,513,11,27,copper);plate(u-8,515,17,7);
  r(u-3,507,7,8,ink);r(u-2,508,5,6,red);r(u-1,508,3,3,gold);glow(u,511,12,'#ff7453aa')
 }
 c.putImageData(page,0,0);
 // Thin, stepped curtains of light above Aurora Walk.
 for(let x=996;x<w;x+=3){
  const z=sin(x*.032)*9+sin(x*.079)*4,fade=min(1,(x-996)/110);
  for(let j=0;j<6;j++){
   const a=fade*(.034+j*.018),v=19+z+j*4+round(sin(x*.45));
   c.fillStyle='rgba(88,255,236,'+a+')';c.fillRect(x,round(v),3,6);
   c.fillStyle='rgba(191,161,255,'+a+')';c.fillRect(x,round(v+16),3,4)
  }
 }
 // Bake soft lights once, keeping the live draw to a few pixels per moving detail.
 for(const [x,y,a,k] of lights){
  const halo=c.createRadialGradient(x,y,0,x,y,a);
  halo.addColorStop(0,k);halo.addColorStop(1,k.slice(0,7)+'00');
  c.fillStyle=halo;c.fillRect(x-a,y-a,2*a,2*a)
 }

 return {...base,W,H,cv,blocked,spireLand:{online,lights,spinners,falls}}
}
function drawSpireLand(c,t){
 if(!world.spireLand||!t)return;
 const {online,lights,spinners,falls}=world.spireLand,r=pencil(c);
 const right=cameraX+surface.width,bottom=cameraY+surface.height;
 const near=(x,y,m)=>x+m>=cameraX&&x-m<=right&&y+m>=cameraY&&y-m<=bottom;
 for(const [x,y] of spinners)if(online&&near(x,y,16)){
  for(let k=0;k<6;k++){
   const a=t/340+k*1.0472;
   for(let d=3;d<=11;d+=2)r(x+Math.cos(a+d*.04)*d-1,y+Math.sin(a+d*.04)*d-1,3,2,d>8?'#87fbfd':'#289ccd')
  }
 }
 for(const [x,y] of falls)if(near(x,y,16)){
  const h=(t/81+x)%11;
  r(x-1,y-13+h,2,3,'#c2fffc');r(x-5+h,y-1,1,1,'#e2fffb')
 }
 for(const [x,y] of lights)if(near(x,y,8)&&Math.sin(t/450+x*.47+y)>.84){
  r(x-2,y,5,1,'#ffffe6');r(x,y-2,1,5,'#ffffda')
 }
 // Only the outer ridge catches the squall. Rain is sparse after the grid recovers.
 const span=online?50:34;
 for(let i=Math.floor((cameraX+cameraY*.29)/span)-1;i<=(right+bottom*.29)/span+1;i++){
  const v=t*.093+i*71;
  for(let j=Math.floor((cameraY-v)/span)-1;j<=(bottom-v)/span;j++){
   const y=j*span+v,x=i*span+(Math.abs(j*83+i*31)%span)-y*.29;
   if(x<752&&y<594)continue;
   r(x,y,1,3,'#b7e8ff70');r(x-1,y+3,1,2,'#d0f6ff96')
  }
 }

}
