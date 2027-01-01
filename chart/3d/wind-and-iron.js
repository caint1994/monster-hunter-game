
// ── reach-land.js ──
'use strict';
// Skyreach. Both wind states use the same landing sites, gardens and bridges.
function buildSkyreach(active=false){
 const W=48,H=39,w=W*T,h=H*T,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const rng=prng(8159),n=k=>Math.floor(rng()*k),surf=[],blocked=new Set(),lights=[];
 const {min,max,round,abs,floor,sin}=Math;
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),colors=Object.create(null);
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
 const ink='#172445',navy='#203b63',slate='#414b75',smoke='#78668b',blue='#16578a',cobalt='#2475af',
  marine='#1996b2',teal='#34bec4',aqua='#6ce1df',mint='#99ffef',ice='#e4fffc',white='#fffef2',
  nut='#523044',rust='#91413a',copper='#c16039',amber='#ed8a3a',gold='#ffc757',lemon='#ffec93',
  clay='#b47866',sand='#e0aa75',tan='#efc588',cream='#ffe4b0',tile='#fff4cf',coral='#f56349',
  moss='#24555b',spruce='#327466',jade='#459354',leaf='#7eb942',grass='#aad85b',lime='#e2f578',
  wind=active?mint:gold,lens=active?ice:lemon;
 const glow=(x,y,a,col)=>lights.push([x,y,a,col]),spark=(x,y)=>surf.push([x,y,rng()*Math.PI*2]);
 const brass=[ink,nut,rust,copper,gold],stone=[ink,clay,sand,cream,tile],metal=[ink,navy,blue,marine,aqua];
 function bar(x,y,a,b,p=brass){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);r(x+1,y+1,a-2,b-2,p[1]);r(x+2,y+1,a-4,b-4,p[2]);
  r(x+2,y+1,a-5,2,p[3]);r(x+2,y+1,(a-4)>>1,1,p[4])
 }
 function orb(x,y,a,p=brass){
  for(let i=0;i<5&&i<a;i++)oval(x-floor(i*.4),y-floor(i*.52),a-i,a-i,p[i])
 }
 function star(x,y,col){
  r(x-2,y,5,1,col);r(x,y-2,1,5,col)
 }
 // Peach light spreads across two layers of drifting islands and cloud banks.
 const dawn=['#1584bc','#1c9ec8','#37bad4','#59ccd6','#7cdbd7','#a5e8d5','#c9f1d1','#fbebba','#ffd7a2','#ffb395','#efa2a0','#df9ca8'];
 dawn.forEach((k,i)=>r(0,10*i,w,10,k));r(0,120,w,h-120,'#869ec6');
 for(const [a,k] of [[42,'#ffeba2'],[38,'#fff1ae'],[32,'#fffad0'],[29,white]])oval(486,72,a,a,k);
 glow(486,72,98,'#ffdf7dc8');
 for(let i=0;i<55;i++){
  const a=n(w),b=17+n(92);r(a,b,16+n(59),1,i%3?'#fff1bc':'#e1f6d5');r(a+7,b+2,n(18),1,'#fff4d9')
 }
 function clouds(x,y,a,tier){
  const pal=[['#d094aa','#ffbca8','#ffdbb3','#fff1cb'],['#8e97be','#baaac6','#efd2d5','#ffedd2'],
   ['#7194ba','#8cb4ca','#b2d4de','#f1ebe2'],['#6694bb','#98bfd2','#c1dfeb','#fff6e2']][tier];
  const d=floor(a*.62);oval(x,y,a,d,pal[0]);oval(x,y-5,a-1,d-2,pal[3]);
  oval(x-4,y-1,a-4,d-3,pal[2]);oval(x-7,y+4,a-6,d-6,pal[1]);
  for(let j=0;j<4;j++)r(x+n(a)-a,y+n(d)-4,14+n(14),1,pal[2])
 }
 function distant(x,y,a,castle){
  for(let j=0;j<a;j+=2){
   const d=round((a-j)*.85);
   r(x-d,y+j,d*2+1,2,j%7?'#6a769e':'#7884a8')
  }
  for(let i=-3;i<=3;i++){
   const u=x+i*floor(a/4),z=y-6-n(8);
   if(castle){
    const b=8+n(21);
    r(u-4,z-b,8,y-z+b,'#7787ae');r(u-4,z-b,4,y-z+b,'#dab6ba');
    for(let j=0;j<6;j++)r(u-j,z-b-11+2*j,j*2+1,2,slate);
    r(u,z-b-13,1,5,slate);r(u-2,z-b+2,1,6,'#ffdfa1')
   }else oval(u,z,6,7,'#4d8e92')
  }
  oval(x,y-3,a,4,'#397d8b');oval(x,y-5,a-1,3,'#a2bf9a');
  r(x-1,y+a-4,2,9,'#c8fff9')
 }
 for(let j=0;j<17;j++){
  const y=j===0?120:112+j*32;
  for(let x=-28;x<w+42;x+=28+n(46))clouds(x,y+n(28),28+n(27),j<2?j:2+n(2));
  if(!j){
   distant(34,111,32,true);distant(271,85,28,false);distant(537,135,45,true);distant(717,83,29,false)
  }
 }
 for(let j=0;j<18;j++){
  const x=n(w),y=n(75)+9;
  line(x-4,y-2,x,y+1,blue);line(x,y+1,x+4,y-1,blue)
 }
 function balloon(x,y,a){
  line(x-a+1,y,x-3,y+a+6,slate);line(x+a-1,y,x+3,y+a+6,slate);
  oval(x,y,a,a+2,rust);oval(x,y-1,a-1,a+1,coral);oval(x,y-1,round(a*.64),a+1,lemon);
  oval(x,y-1,floor(a*.25),a+1,amber);r(x-a,y-1,a*2+1,2,white);bar(x-3,y+a+5,7,7)
 }
 for(let i=0;i<17;i++){
  const x=round(243+26*sin(i*1.61)),y=183+i*25;
  for(let j=0;j<2;j++)clouds(x+j*15,y+n(7),12+n(14),2+i%2)
 }
 for(let i=0;i<11;i++){
  const x=round(502+28*sin(i*1.57)),y=173+i*35;
  clouds(x,y+n(7),14+n(13),2+i%2)
 }
 balloon(184,39,10);balloon(213,61,6);balloon(609,43,8);
 // Each city district grows out of a basalt pinnacle. Long facets point down.
 function gem(x,y,a,b){
  for(let j=0;j<=b;j++){
   const d=round(a*min(1,(b-j)/(b*.76),.35+j/(b*.24)));
   r(x-d,y+j,2*d+1,1,navy);r(x-d+1,y+j,2*d-1,1,cobalt);r(x-d+1,y+j,d,1,teal);
   if(d>2){r(x-d+1,y+j,2,1,aqua);r(x-1,y+j,1,1,ice)}
  }
  glow(x,y+b*.55,26,'#77ffe683');star(x,y+b-1,mint);spark(x,y+b-1)
 }
 function isle(left,right,top,base){
  const mid=round((left+right)/2),a=round((right-left)/2);
  for(let j=-a;j<=a;j+=5){
   const u=mid+j,len=round((a-abs(j))*.78)+12+n(16);
   r(u,base-45,6,len+45,ink);r(u,base-45,5,len+42,navy);
   r(u,base-45,3,len+35,slate);r(u,base-45,2,len+23,smoke)
  }
  for(let u=-2;u<=2;u++){
   const x=mid+u*27,b=u===0?95:77-abs(u)*10;
   gem(x,base+2,min(15,round(b/5)),b)
  }
  for(let j=-a;j<=a;j++){
   const u=mid+j,v=abs(j),edge=round(max(0,v-a+27)*.86),
    north=top+edge,south=base-edge;
   r(u,north-5,1,south-north+9,ink);r(u,north-3,1,south-north+6,moss);
   r(u,north,1,south-north-2,jade);r(u,north+1,1,south-north-9,leaf);
   r(u,north+3,1,south-north-16,grass);r(u,south-8,1,3,lime);
   if(j%4===0){
    const length=3+n(22);
    r(u,south-4,2,length,moss);r(u,south-3,1,length-1,jade);
    for(let z=0;z<length;z+=4)r(u-1,south+z-3,3,2,z%3?leaf:spruce)
   }
  }
  for(let i=0;i<310;i++){
   const u=left+5+n(a*2-12),v=top+24+n(base-top-54);
   r(u,v,2+n(4),1,i%2?leaf:lime);
   if(!n(3)){r(u+1,v-2,1,2,leaf);r(u,v-3,3,2,n(2)?coral:white)}
  }
 }
 isle(26,209,188,478);isle(285,467,194,516);isle(544,724,190,478);
 function waterfall(x,y,side){
  oval(x,y-11,21,12,navy);oval(x,y-13,20,11,blue);oval(x,y-16,18,9,marine);
  for(let j=0;j<128;j++){
   const u=x+round(sin(j*.075)*2)+floor(j/24)*side,a=10+round(j*.05);
   r(u-a-1,y-12+j,2*a+3,1,skyBlue(j));
   r(u-a,y-12+j,a,1,teal);r(u-a+2,y-12+j,4,1,aqua);
   r(u+a-3,y-12+j,2,1,ice);r(u-3,y-12+j,2,1,ice);
   if(!n(5)){r(u+n(12)-6,y-12+j,1,5+n(10),white);spark(u,y-12+j)}
  }
  for(let j=0;j<4;j++)clouds(x-29+21*j,y+111+n(8),21+n(10),3)
 }
 function skyBlue(j){return j<38?marine:j<89?'#42b8d4':'#86d1e4'}
 waterfall(66,474,-1);waterfall(693,474,1);
 // The navigation grid follows the upper edge of each paved slab.
 const free=new Set();
 function path(l,t,a,b,p=0){
  for(let y=t;y<=b;y++)for(let x=l;x<=a;x++){
   const u=x*16,v=y*16;free.add(x+','+y);if(p===2)continue;
   const k=p===1?['#edbe7f','#e8b16b','#f1bf79']:['#f6d9a6','#ffe3ae','#f8d5a0'];
   r(u,v,16,16,'#d19864');
   r(u+1,v+1,15,14,k[n(3)]);r(u+2,v+1,13,1,p?gold:tile);r(u+1,v+2,1,11,cream);
   for(let i=0;i<3;i++)r(u+2+n(11),v+3+n(9),2,1,i?tan:tile);
   if(p&&(x+y)%3===1){line(u+8,v+5,u+5,v+8,copper);line(u+8,v+5,u+11,v+8,copper);line(u+5,v+8,u+8,v+11,copper);line(u+8,v+11,u+11,v+8,copper)}
  }
 }
 for(const x of [8,39]){
  path(x-2,14,x+2,16);path(x-1,17,x+1,28);path(x-1,14,x+1,28,1)
 }
 for(const x of [4,35]){
  path(x,19,x+8,21);path(x+1,22,x+7,24);path(x+2,25,x+6,28)
 }
 path(35,24,37,28);path(10,24,12,28);
 path(19,16,27,19);path(18,20,28,21);path(21,22,25,30);
 path(19,25,27,28);path(18,27,28,28);path(20,29,26,30);path(21,31,25,32);
 path(22,16,24,32,1);
 for(const x of [9,37]){
  path(x,20,x+1,21,1);path(x,27,x+1,28,1)
 }
 path(18,20,28,21,1);path(18,27,28,28,1);
 path(19,32,27,34,2);
 for(let j=0;j<8;j++){
  const y=269+j*4;
  r(326,y,100,4,clay);r(328,y,96,3,sand);r(328,y,96,1,tile)
 }
 for(let u of [323,423]){bar(u,263,7,40);orb(u+3,265,5)}
 function bridge(l,a,y){
  const x=l*16,b=(a+1)*16,v=y*16,len=b-x;
  path(l,y,a,y+1,2);
  for(let k=0;k<len;k+=8){
   const sag=round(3*sin(Math.PI*k/len));
   r(x+k,v+sag,8,32,nut);r(x+k+1,v+sag+1,7,30,clay);r(x+k+1,v+sag+1,2,30,sand);
   r(x+k+2,v+sag+5,3,2,rust);r(x+k+2,v+sag+25,3,2,rust)
  }
  for(const q of [-8,24]){
   for(let i=0;i<=len;i++){
    const sag=round(9*sin(Math.PI*i/len)),u=x+i;
    if(i%11===0)r(u,v+q+sag-8,2,17,ink);
    r(u,v+q+sag-8,1,3,nut);r(u,v+q+sag-8,1,1,gold);
    r(u,v+q+sag+3,1,3,nut);r(u,v+q+sag+3,1,1,amber)
   }
   for(const u of [x,b]){
    bar(u-4,v+q-14,9,23);orb(u,v+q-11,6)
   }
  }
 }
 for(let j of [20,27]){bridge(13,17,j);bridge(29,34,j)}
 // The copper guild builds cream walls in curved courses and caps them
 // with interlocking blue tiles. All the towers share their cast trim.
 function roundRoof(x,y,a,b,turquoise=false){
  const color=turquoise?[navy,blue,marine,teal,aqua]:[ink,navy,blue,cobalt,'#4bb8df'];
  for(let j=0;j<=b;j++){
   const t=j/b,m=round(a*(.17+.6*Math.pow(t,.62)+.23*t**5));
   r(x-m-1,y-b+j,2*m+3,1,ink);
   for(let k=-m;k<=m;k++){
    const u=k/m,band=round(u*4),shade=abs(u)>.85?1:u<-.26?3:u<.41?2:1;
    const edge=k===round(band*m/4);
    r(x+k,y-b+j,1,1,edge?(band%2===0?amber:color[4]):j%6===0?color[0]:color[shade])
   }
  }
  bar(x-a-2,y,2*a+5,6);
  r(x-a+1,y+1,a*2-2,1,gold);
  r(x-1,y-b-14,3,17,ink);r(x,y-b-13,1,12,amber);
  orb(x,y-b-8,4);bar(x-6,y-b-3,13,5)
 }
 function wall(x,y,a,b,widen=0){
  for(let j=0;j<b;j++){
   const q=a-round(widen*(1-j/b));
   r(x-q,y-b+j,2*q+1,1,ink);r(x-q+2,y-b+j,2*q-3,1,clay);r(x-q+3,y-b+j,2*q-9,1,sand);
   r(x-q+5,y-b+j,round(q*1.25),1,cream);r(x-q+6,y-b+j,round(q*.45),1,tile);
   if(j%6===2)r(x-q+6+n(2*q-18),y-b+j,6,2,tan)
  }
  bar(x-a-2,y-6,a*2+5,7)
 }
 function port(x,y,a,b,k){
  r(x-a,y-b+a,2*a+1,b-a,k);oval(x,y-b+a,a,a,k)
 }
 function windowpane(x,y,a=5,b=15){
  port(x,y,a+1,b+1,ink);port(x,y,a,b,nut);port(x,y-1,a-1,b-2,blue);
  port(x,y-2,a-2,b-4,skyGlass);r(x-1,y-b+3,2,b-3,navy);r(x-a,y-b+7,a*2,2,navy);
  r(x-a-1,y,2*a+3,2,ink);r(x-a,y-1,a*2+1,1,gold)
 }
 const skyGlass=active?mint:'#ffbe57';
 function clock(x,y,a){
  for(const [j,k] of [[0,ink],[1,copper],[2,gold],[3,navy],[4,tile]])oval(x,y,a-j,a-j,k);
  for(let i=0;i<12;i++){
   const t=Math.PI*i/6;r(x+(a-6)*Math.cos(t),y+(a-6)*sin(t),1,1,nut)
  }
  line(x,y,x-5,y-4,ink,2);line(x,y,x+4,y-6,ink);oval(x,y,2,2,copper)
 }
 function flag(x,y,s){
  r(x-1,y-10,3,19,ink);r(x,y-10,1,18,amber);
  for(let i=1;i<=18;i++){
   const v=y-8+sin(i*.25)*1.8,a=13-floor(i*.54);
   r(x+s*i,v,1,a,rust);r(x+s*i,v,1,a-2,coral);
   r(x+s*i,v+1,1,2,lemon)
  }
  orb(x,y-10,3)
 }
 function mill(x,y,west){
  const hub=y-66;
  oval(x,y,37,5,jade);wall(x,y,28,83,11);roundRoof(x,hub-12,25,23,!west);
  flag(x,hub-48,west?-1:1);
  for(let s of [-1,1])windowpane(x+16*s,y-16,5,16);
  port(x,y-4,10,29,ink);port(x,y-5,8,26,nut);port(x,y-6,7,24,copper);
  for(let j=-2;j<=2;j++)r(x+3*j,y-24,1,17,rust);
  r(x-6,y-19,13,2,nut);r(x-6,y-10,13,2,nut);orb(x+3,y-14,2);
  bar(x-30,y-40,61,9);r(x-27,y-37,55,2,wind);
  for(let i=-3;i<=3;i++)orb(x+8*i,y-37,3,i===0?metal:brass);
  bar(x-18,y-5,37,6,stone);
  for(const [a,k] of [[17,ink],[16,copper],[14,gold],[13,navy],[10,blue],[8,wind],[6,rust]])oval(x,hub,a,a,k);
  if(active){
   glow(x,hub,58,'#64fff7a9');glow(x,y-37,23,'#44fff9a0');
   for(let i=0;i<9;i++)spark(x-28+n(56),hub+n(38))
  }
 }
 function lift(x,y){
  const core=y-74;
  for(const s of [-1,1]){
   const u=x+53*s;
   wall(u,y-3,18,110);roundRoof(u,y-111,21,27,s===1);
   for(let i=0;i<3;i++)windowpane(u,y-17-20*i,6,17);
   for(const k of [y-74,y-8])bar(u-18,k,37,7);
   clock(u,y-88,14)
  }
  for(const [a,b,k] of [[45,127,ink],[43,125,copper],[40,122,gold],[37,119,rust],[35,117,navy],[32,114,blue],[28,109,ink]])port(x,y-7,a,b,k);
  for(let j=0;j<15;j++){
   const t=j*Math.PI/14;
   orb(x+40*Math.cos(t),y-88-40*sin(t),3)
  }
  for(let s of [-1,1]){
   const u=x+33*s;
   bar(u-5,y-87,11,74);r(u-2,y-84,5,62,navy);r(u-1,y-82,3,59,wind);
   for(const v of [y-24,y-91])bar(u-8,v,17,8,stone)
  }
  for(const [a,k] of [[16,ink],[15,amber],[12,lemon],[11,navy],[8,blue]])oval(x,y-123,a,a,k);
  for(let s of [-1,1]){
   line(x,y-127,x+s*21,y-139,ink,3);line(x+s*10,y-129,x+s*21,y-139,gold,2);
   line(x,y-120,x+s*5,y-125,wind,2)
  }
  for(let j=0;j<3;j++){
   const a=17-4*j,v=core+j*14;
   for(let i=0;i<a;i++){
    r(x-i,v+i*.57,2,4,wind);r(x+i,v+i*.57,2,4,wind)
   }
  }
  for(let i=0;i<2;i++)for(const [a,b,k] of [[41,14,ink],[39,12,amber],[37,11,wind],[33,9,navy],[30,8,blue],[23,6,marine],[20,5,active?mint:aqua]])oval(x,y-12-i*5,a,b,k);
  if(active){
   for(let i=0;i<3;i++)for(let j=0;j<110;j++){
    const angle=j*.042+i*.72;
    r(x+25*Math.cos(angle),y-29-i*27+10*sin(angle)-j*.09,2,1,i===1?mint:ice)
   }
   glow(x,core,69,'#41ffefa0');glow(x,y-18,48,'#79fff2c0');
   for(let j=0;j<16;j++){const u=x-19+n(39),v=y-19-n(84);star(u,v,white);spark(u,v)}
  }
 }
 mill(136,224,true);mill(632,224,false);lift(376,256);
 function cottage(x,y,style=0){
  oval(x,y,27,6,jade);wall(x,y,22,33);
  for(const s of [-1,1])windowpane(x+13*s,y-10,4,13);
  port(x,y-2,6,21,ink);port(x,y-3,4,18,rust);r(x+1,y-10,2,2,gold);
  roundRoof(x,y-34,24,19,style);
  r(x-16,y-28,33,2,nut);r(x-15,y-28,31,1,copper);
  for(let j=-2;j<=2;j++)r(x+j*6,y-26,3,4,j%2?gold:coral)
 }
 cottage(66,300,true);cottage(692,300);
 cottage(54,392);cottage(710,392,true);
 function market(x,y,p){
  oval(x,y,25,5,clay);bar(x-21,y-31,43,32);
  r(x-19,y-28,39,16,navy);r(x-18,y-26,37,13,nut);
  for(let i=0;i<7;i++){
   const u=x-24+i*7,k=i%2===0?(p?teal:coral):tile;
   r(u,y-39,7,23,ink);r(u,y-38,7,20,k);
   r(u,y-27,7,4,i%2===0?(p?blue:rust):sand);
   r(u,y-23,7,4,k);r(u+1,y-20,5,3,k)
  }
  bar(x-18,y-45,37,8,stone);star(x,y-41,p?teal:coral);
  bar(x-23,y-10,47,11);r(x-20,y-9,41,3,tan);
  for(let i=-2;i<=2;i++){
   const u=x+i*8,k=p?[aqua,skyGlass,lime,lemon,teal]:[coral,leaf,gold,coral,leaf];
   oval(u,y-12,4,3,ink);oval(u,y-12,3,2,k[i+2]);r(u-1,y-14,2,2,tile)
  }
 }
 market(309,396,false);market(443,396,true);
 function tree(x,y,a){
  const b=round(a*.66);
  oval(x,y,a,4,jade);r(x-3,y-22,7,22,nut);r(x-2,y-20,2,19,amber);
  for(const [u,v] of [[-b,-12],[b,-11],[0,-8],[0,-22],[-b+3,-21],[b-4,-27],[0,-32]]){
   oval(x+u,y+v,b+2,b+1,moss);oval(x+u,y+v-3,b+1,b,jade);oval(x+u-2,y+v-5,b,b-2,leaf);
   for(let j=0;j<6;j++){
    const xx=x+u+n(b)-5,yy=y+v+n(b)-11;
    r(xx,yy,3,2,j%2?grass:lime);if(!n(5))r(xx+2,yy+5,3,3,amber)
   }
  }
 }
 function pot(x,y){
  oval(x,y,10,3,jade);bar(x-8,y-10,17,11);bar(x-10,y-13,21,6,stone);
  for(let i=-3;i<=3;i++){
   const u=x+3*i,v=y-16-n(7);
   line(x,y-10,u,v,jade,3);oval(u,v,3,3,i%2?moss:spruce);
   oval(u-1,v-1,2,2,i%3?coral:lemon);r(u-1,v-1,1,1,white)
  }
 }
 for(const [x,y,a] of [[58,218,16],[91,230,11],[189,236,10],[568,236,10],[686,225,15],
 [41,254,10],[712,267,10],[47,344,12],[704,347,13],[37,441,10],[711,443,11],
 [299,299,7],[454,301,7],[288,397,5],[466,399,5]])tree(x,y,a);
 for(const [x,y] of [[92,247],[178,247],[582,247],[675,247],[53,335],[710,339],
 [302,491],[446,491],[83,420],[681,411],[190,285],[560,284]])pot(x,y);
 function light(tx,ty){
  const x=px(tx),y=ty*16+11;free.delete(tx+','+ty);
  oval(x,y,7,3,clay);bar(x-3,y-26,7,28);bar(x-6,y-31,13,16,metal);r(x-4,y-28,9,10,amber);
  r(x-3,y-28,7,8,lemon);r(x-1,y-27,3,6,white);orb(x,y-32,4);
  glow(x,y-24,18,'#ffc9459b')
 }
 for(const [a,b] of [[6,16],[10,16],[37,16],[41,16],[6,22],[11,22],[36,22],[41,22],
 [19,18],[27,18],[21,25],[25,25],[19,28],[27,28],[20,30],[26,30]])light(a,b);
 function compass(x,y){
  for(const [a,k] of [[35,clay],[33,nut],[31,amber],[29,tile],[26,teal],[24,blue],[21,marine]])oval(x,y,a,round(a*.57),k);
  for(let i=0;i<8;i++){
   const a=i*Math.PI*.25;
   for(let j=0;j<25;j++){
    const b=round((1-j/25)*5);
    r(x+j*Math.cos(a)-b,y+j*.57*sin(a)-1,b*2+1,3,i%2?sand:tile)
   }
  }
  orb(x,y,7)
 }
 compass(376,427);
 // Garlanded terraces, garden beds, and steps down to the ferry.
 function garden(x,y,a){
  bar(x,y-6,a,9,stone);
  for(let u=x+3;u<x+a-1;u+=4){
   const v=y-8-n(5);oval(u,v,3,4,moss);oval(u-1,v-2,2,2,leaf);
   if(n(3)){r(u-1,v-3,3,3,n(2)?lemon:coral);r(u,v-3,1,1,white)}
  }
 }
 function bunting(x,y,a){
  for(let j=0;j<=a;j++){
   const v=y+round(sin(j*Math.PI/a)*10);
   r(x+j,v,1,1,nut);
   if(j%12===5)for(let d=-4;d<=4;d++){
    const col=[coral,tile,teal,gold][floor(j/12)%4];
    r(x+j+d,v+1,1,8-abs(d)*2,nut);r(x+j+d,v+1,1,7-abs(d)*2,col)
   }
  }
  for(let u of [x,x+a])bar(u-2,y-3,5,24)
 }

 garden(153,475,29);garden(575,475,27);
 garden(193,392,13);garden(546,392,13);
 bunting(299,342,33);bunting(420,342,33);
 for(let x of [41,692]){
  const s=x===41?1:-1;
  oval(x+10,423,12,5,navy);oval(x+10,422,10,4,marine);oval(x+10,421,6,2,skyGlass);
  for(let j=0;j<31;j++){
   const u=x+10+round(j*s*.39);
   r(u-3,425+j,8,2,blue);r(u-2,425+j,6,1,marine);r(u,425+j,2,1,mint)
  }
 }
 for(const x of [294,460]){
  bar(x-2,491,5,25);orb(x,491,5);
  flag(x,494,x<376?-1:1)
 }
 for(const x of [159,562]){
  const y=298;
  bar(x-2,y,35,5,stone);
  for(let i=0;i<5;i++)r(x+7*i,y-7,2,7,navy)
 }
 // The south pier overhangs the island. The airship waits below its lip.
 for(let i=0;i<11;i++){
  const x=288+i*16;
  bar(x,511,18,54);
  r(x+3,514,11,47,clay);r(x+3,514,2,47,tan);
  for(let y of [517,546,558])r(x+9,y,2,2,nut);
  if(i%2===0)r(x+9,528,1,12,rust)
 }
 for(const x of [286,456]){
  bar(x,505,10,63);bar(x+(x<376?10:-10),511,11,50);orb(x+4,505,8,metal);orb(x+4,559,8);
  line(x+5,543,376,593,nut,2)
 }
 bar(284,558,186,9,stone);
 for(let x=305;x<456;x+=18)bar(x-4,555,9,13);
 for(let j=0;j<3;j++){
  line(370,538+4*j,376,541+4*j,gold,2);line(382,538+4*j,376,541+4*j,gold,2)
 }
 for(let s of [-1,1]){
  for(let j=0;j<17;j++){
   const x=376+s*(51+j);
   r(x,570-j,2,22+j*2,ink);r(x,574-j,2,16+j*2,blue)
  }
 }
 for(const [a,b,k] of [[68,21,ink],[66,19,rust],[65,16,copper],[61,15,tile],[60,10,sand],[59,8,cream]])oval(376,583,a,b,k);
 for(const s of [-1,1]){
  for(let k of [22,39,51]){
   for(let j=-17;j<=17;j++){
    const x=376+round(s*k*Math.sqrt(1-(j/22)**2));
    const span=round((k>40?14:18)*Math.sqrt(1-(j/19)**2));
    if(abs(j)<=span){
     r(x-2,583+j,5,1,nut);r(x-1,583+j,3,1,blue);r(x-1,583+j,1,1,skyGlass)
    }
   }
  }
 }
 for(let j=0;j<5;j++)bar(348+4*j,598+4*j,57-j*8,6);
 for(let i=-2;i<=2;i++)orb(376+i*8,606,4,metal);
 orb(376,583,11,metal);star(376,583,lemon);
 for(let i=0;i<4;i++){
  const x=301+i*48;
  r(x,519,6,15,navy);r(x+1,519,4,15,amber);r(x+2,520,1,12,lemon)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!free.has(x+','+y))blocked.add(x+','+y);
 c.putImageData(page,0,0);
 for(const [u,v,a,k] of lights){
  const halo=c.createRadialGradient(u,v,0,u,v,a);
  halo.addColorStop(0,k);halo.addColorStop(1,'#fff5c600');c.fillStyle=halo;c.fillRect(u-a,v-a,2*a,2*a)
 }
 return {W,H,cv,blocked,surf,decor:[]}
}
;

// ── aerie-land.js ──
'use strict';
// Hanging gardens over the cloud sea and the last deck inside the cyclone.
function buildAerie(linked=false){return paintAerie(false,linked)}
function buildEye(){return paintAerie(true,true)}
function paintAerie(eye,linked){
 const W=eye?23:39,H=eye?22:32,w=W*16,h=H*16,X=w/2;
 const cv=tileCanvas(w,h),ctx=cv.getContext('2d'),rng=prng(eye?5833:945);
 const data=ctx.createImageData(w,h),pixels=new Uint32Array(data.data.buffer),pal={};
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 const {min,max,round,floor,ceil,sin,cos,atan2,sqrt,PI,abs}=Math,tau=2*PI;
 const n=m=>floor(rng()*m),pick=a=>a[n(a.length)];
 const blocked=new Set(),surf=[],lights=[];
 let parcelPatch=null;
 const ink='#20203d',night='#111632',plum='#523456',clay='#925264',bark='#ac634f',sienna='#c78058',
  amber='#e19b49',gold='#ffc95d',honey='#fff29a',ivory='#fff7e1',shadow='#cca7bb',
  jade='#128885',spruce='#155659',leaf='#33965f',grass='#70bb65',lime='#addd6a',
  navy='#213a73',blue='#365bb7',aqua='#27c6ed',mint='#68ffeb',sky='#8de6ff',
  red='#c83358',coral='#ff6867',pulse=linked?mint:gold;
 const glow=(x,y,a,k)=>lights.push([x,y,a,k]),mote=(x,y)=>surf.push([x,y,rng()*tau]);
 function color(col){
  const tone=parseInt(col.slice(1),16);
  rgba[0]=tone>>>16;rgba[1]=tone>>>8;rgba[2]=tone;rgba[3]=255;
  return pal[col]=word[0]
 }
 function r(x,y,a,b,col){
  const u=round(x),v=round(y),l=max(0,u),end=min(w,u+round(a)),bottom=min(h,v+round(b));
  if(end<=l)return;
  const value=pal[col]??color(col);
  for(let j=max(0,v);j<bottom;j++)pixels.fill(value,j*w+l,j*w+end)
 }
 function line(x,y,u,v,s,col){
  const len=max(1,ceil(abs(u-x)),ceil(abs(v-y)));
  for(let j=0;j<=len;j++)r(x+(u-x)*j/len,y+(v-y)*j/len,s,s,col)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.23))**2));r(x-d,y+j,2*d+1,1,col)
  }
 }
 function shape(col,...xy){
  const ys=xy.filter((_,i)=>i%2),bottom=max(...ys);
  for(let j=min(...ys);j<bottom;j++){
   const edge=[];
   for(let i=0;i<xy.length;i+=2){
    const k=(i+2)%xy.length,x=xy[i],y=xy[i+1],u=xy[k],v=xy[k+1];
    if((j>=y)!==(j>=v))edge.push(round(x+(u-x)*(j-y)/(v-y)))
   }
   edge.sort((a,b)=>a-b);for(let i=0;i<edge.length;i+=2)r(edge[i],j,edge[i+1]-edge[i]+1,1,col)
  }
 }
 function arc(x,y,a,b,start,span,size,col){
  const len=ceil(abs(span)*max(a,b)*1.15);
  for(let j=0;j<=len;j++){
   const t=start+span*j/len;
   r(x+a*cos(t)-floor(size/2),y+b*sin(t)-floor(size/2),size,size,col)
  }
 }
 function star(x,y,col=ivory){
  r(x-2,y,5,1,col);r(x,y-3,1,7,col);r(x-1,y-1,3,3,col)
 }
 function gem(x,y,a,b,col=pulse){
  shape(ink,x,y-b-2,x+a+2,y,x,y+b+2,x-a-2,y);
  shape(col,x,y-b,x+a,y,x,y+b,x-a,y);shape(ivory,x,y-b,x,y+1,x-a,y)
 }
 function ring(x,y,a,b,lit=true,broken=false){
  const span=broken?4.4:tau,begin=broken?-2.6:0;
  for(const [j,thick,col] of [[2,10,ink],[2,7,clay],[0,7,amber],[0,4,gold],[-1,1,honey]])
   arc(x,y+j,a,b,begin,span,thick,col);
  arc(x,y,a-8,b-8,begin,span,2,lit?mint:clay);
  for(let j=0;j<(broken?8:12);j++){
   const t=begin+j*tau/12,u=x+round(cos(t)*a),v=y+round(sin(t)*b);
   oval(u,v,5,5,ink);oval(u,v-1,4,4,amber);oval(u,v-1,2,2,lit?mint:honey);
   if(lit){glow(u,v,17,'#32ffc77c');mote(u,v)}
  }
 }
 // Fine, tapered strands and isolated gold sparks follow the spiral bands.
 function cyclone(){
  const tones=['#111532','#19164c','#26216b','#342c8d','#4636a3','#6449bf','#7d65d0','#ae8fe9','#c9bdff'];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const dx=x-X,dy=y-111,a=atan2(dy,dx),b=sqrt(dx*dx+dy*dy);
   const phase=a*5+b*.069+.16*sin(b*.15)+.085*sin(a*20+b*.14);
   const v=3.1-2.4*cos(phase)+.67*sin(phase*3)+.42*sin(phase*5)+.22*sin(b*.7);
   const tone=tones[max(0,round(v))];pixels[x+y*w]=pal[tone]??color(tone)
  }
  for(let i=0;i<152;i++){
   const d=60+n(184),t=n(5)*tau/5-d*.0138+.60+n(9)*.016;
   arc(X,111,d,d,t,.013+n(13)*.006,i%5?1:2,pick(['#a6a2ec','#829be3','#7999df']));
   if(i%4===0)mote(X+d*cos(t),111+d*sin(t))
  }
  for(let i=0;i<150;i++){
   const x=n(w),y=n(h);
   if(i%9)r(x,y,1+n(2),1,ivory);else star(x,y,honey)
  }
  glow(X,91,146,'#016ceeaa');
  ring(X,91,71,71);
  arc(X,91,81,81,0,tau,2,honey);
  for(let i=0;i<16;i++){
   const t=i*tau/16,a=i%2?88:96;
   line(X+cos(t)*82,91+sin(t)*82,X+cos(t)*a,91+sin(t)*a,2,gold);
   if(i%2===0)gem(X+cos(t)*a,91+sin(t)*a,4,7)
  }
 }
 function clouds(){
  const stripes=['#519cdd','#77bbe7','#9fd2ec','#bad9fa','#e0d6f8','#f4dbf0','#ffdfbd'];
  for(let j=0;j<7;j++)r(0,j*31,w,35,stripes[j]);
  for(let i=0;i<34;i++)r(n(w),n(123),9+n(31),1,'#dde4ff');
  // Overlapping banks have a shared silhouette and sunlit rims.
  for(let j=0;j<8;j++){
   const top=99+j*65,edge=new Int16Array(w).fill(top+80);
   for(let x=-25;x<w+58;){
    const a=20+n(49),b=12+n(35),v=top+round(17*sin(x*.019+j*2))+n(7);
    for(let i=max(0,x-a);i<min(w,x+a);i++)
     edge[i]=min(edge[i],round(v-b*sqrt(1-((i-x)/a)**2)));
    x+=floor(a*.72)
   }
   for(let i=0;i<w;i++){
    const v=edge[i],z=round(sin(i*.1)*3);
    r(i,v,1,168,'#a78ad4');
    r(i,v,1,43+z,'#c699de');r(i,v,1,30-z,'#deabdd');r(i,v,1,18+z,'#f9b9cd');
    r(i,v,1,9,'#ffcfba');r(i,v,1,4,'#ffedcc')
   }
   for(let i=0;i<53;i++){
    const u=n(w),v=edge[u]+21+n(38);
    r(u,v,4+n(22),1,pick(['#f8c4dc','#c298db','#fbceca']))
   }
  }
 }
 function cable(x,y,u,v,sag,flag=false){
  const len=max(1,u-x);
  for(let i=0;i<=len;i++){
   const t=i/len,d=y+(v-y)*t+4*sag*t*(1-t);
   r(x+i,d,1,3,ink);r(x+i,d,1,1,sienna);
   if(flag&&i%19===13&&i<len-6){
    shape(plum,x+i-6,d+2,x+i+6,d+2,x+i+2,d+17);
    shape([red,blue,jade][floor(i/19)%3],x+i-5,d+2,x+i+5,d+2,x+i+2,d+15);
    r(x+i-2,d+5,5,2,honey)
   }
  }
 }
 function mast(x,y,z,s){
  r(x-2,y-z,5,z,ink);r(x-1,y-z,2,z,bark);r(x-1,y-z,1,z,amber);
  oval(x,y-z,4,4,plum);oval(x,y-z-1,3,3,gold);r(x-1,y-z-3,2,1,honey);
  for(let j=0;j<2;j++){
   const v=y-z+3+j*6;
   shape(j?red:coral,x+s*2,v,x+s*12,v-2,x+s*26,v+1,x+s*37,v-2,x+s*25,v+6,x+s*13,v+4,x+s*2,v+6)
  }
  r(x-3,y-8,7,5,amber)
 }
 function wreck(x,y,s){
  const pt=(a,b)=>[x+a*s,y+b];
  for(let i=0;i<3;i++)shape([ink,clay,bark][i],
   ...pt(-70+5*i,-24+3*i),...pt(-17,-10+2*i),...pt(12,-7+2*i),...pt(57-i*6,-18+2*i),
   ...pt(46-i*5,-3),...pt(51-i*5,3),...pt(26,5),...pt(31,13),...pt(-12,22-3*i),...pt(-40,9-2*i));
  for(let j=0;j<5;j++){
   const u=x+s*(j*17-40),v=y-round((j-2)**2*1.5);
   oval(u,v,5,5,plum);oval(u,v,4,4,gold);oval(u,v,3,3,navy)
  }
  line(...pt(-67,-22),...pt(-17,-9),2,gold);
  line(...pt(-17,-9),...pt(53,-16),2,gold);
  line(...pt(-25,-7),...pt(-47,-86),5,ink);line(...pt(-24,-7),...pt(-46,-86),2,amber);
  line(...pt(-57,-56),...pt(4,-69),3,plum);
  shape(shadow,...pt(-44,-58),...pt(2,-65),...pt(12,-44),...pt(4,-39),...pt(11,-34),...pt(-4,-20),...pt(-19,-27),...pt(-30,-22));
  shape(ivory,...pt(-42,-58),...pt(-1,-65),...pt(6,-45),...pt(-2,-40),...pt(6,-35),...pt(-19,-33));
  line(...pt(-32,-54),...pt(-10,-58),5,red);line(...pt(-26,-46),...pt(-7,-49),2,amber);
  line(...pt(22,-14),...pt(48,-48),5,plum);line(...pt(21,-14),...pt(47,-48),2,sienna);
  line(...pt(23,-32),...pt(60,-20),3,plum);
  line(...pt(-43,-78),...pt(44,-17),1,ink);
  line(...pt(-42,-78),...pt(-63,-22),1,plum);
  for(let i=0;i<7;i++)oval(x-22+n(38),y+16+n(8),9,4,spruce)
 }
 if(eye)cyclone();else{
  clouds();
  for(const [x,y] of [[73,49],[175,78],[484,45],[379,91],[39,250],[560,374]]){
   for(const s of [-1,1]){line(x,y,x+6*s,y-5,2,navy);line(x+6*s,y-5,x+10*s,y-4,1,navy)}
  }
  ring(183,137,43,43,linked,true);
  ring(446,128,39,39,linked,true);
  wreck(75,138,1);wreck(551,108,-1);
  cable(35,59,205,120,27,true);cable(423,124,591,31,35,true);
  cable(107,115,176,170,34);cable(482,130,585,85,34)
 }
 // The exposed turf and planks use the same spans as the walkable tiles.
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)blocked.add(i+','+j);
 function clear(x,y,a=0){for(let i=x-a;i<=x+a;i++)blocked.delete(i+','+y)}
 function outcrop(x,y,a,b){
  const u=x+n(25)-12;
  shape(ink,x-a,y,u,y+b,x+a,y);
  shape(plum,x-a+2,y,u-5,y+b-9,x+8,y);
  shape(clay,x-a+4,y,u-9,y+b-21,x-11,y);
  shape(bark,x-a+9,y,u-20,y+b-30,x-20,y);
  for(let i=0;i<8;i++){
   const d=n(a)-a/2;
   line(x+d,y,x+d-3,y+10+n(19),3,pick([ink,plum,clay]))
  }
  for(let j=0;j<6;j++){
   const d=x+n(a+1)-a/2;
   for(let z=0;z<7;z++){
    oval(d+n(6)-3,y+z*6,3,5,spruce);oval(d+n(4)-3,y+z*6,2,3,leaf)
   }
  }
 }
 function meadow(x,y,half){
  for(let j=0;j<half.length;j++)clear(x,y+j,half[j]);
  const u=x*16+8,v=(y+half.length)*16,a=max(...half)*16;
  outcrop(u,v-20,a,101);outcrop(u+32,v-18,a-25,72);
  for(let j=0;j<half.length;j++){
   const d=16*half[j]+8,top=16*(j+y);
   r(u-d,top,2*d,26,ink);r(u-d+2,top,2*d-4,20,clay);
   for(let i=0;i<d*2;i+=9)r(u-d+i,top+14,6,8+n(7),pick([plum,clay,bark]));
  }
  for(let j=0;j<half.length;j++){
   const d=16*half[j]+8,v=16*(j+y);
   r(u-d,v,2*d,16,grass);
   for(let i=0;i<d/2;i++){
    const a=u+n(2*d-6)-d,b=v+n(15);
    r(a,b,2+n(4),1,pick([leaf,lime,'#88c769']));if(!n(8))r(a+2,b-2,1,3,lime)
   }
   for(let s of [-1,1]){
    const l=u+(s===1?d-6:-d);
    r(l,v,6,16,leaf);
    r(l+(s===1?4:0),v,2,16,spruce);
    for(let i=0;i<4;i++){
     const a=l+n(5)-1,b=v+n(14);
     r(a,b,4,3,pick([grass,lime,spruce]));if(n(6)===0)r(a+1,b,2,2,honey)
    }
   }
   if(!j)r(u-d,v,2*d,3,lime);
   if(j+1===half.length||half[j+1]<half[j]){
    const inner=j===half.length-1?0:16*half[j+1]+8;
    for(let s of [-1,1])for(let i=inner;i<d;i+=4){
     const x0=u+(s===1?i:-i-4);
     r(x0,v+14,4,5+n(4),spruce);r(x0,v+13,4,4+n(3),leaf);
     r(x0,v+12,4,3+n(2),grass)
    }
   }
  }
 }
 function scrub(x,y,scale,flower=true){
  oval(x,y,scale+3,6,spruce);
  for(let i=0;i<scale;i++){
   const u=x+n(scale*2)-scale,v=y-n(scale)-4,b=3+n(5);
   oval(u,v,b,b,spruce);oval(u-1,v-2,b-1,b-1,leaf);
   oval(u-2,v-4,b-2,b-2,grass);r(u-3,v-b-3,3,2,lime);
   if(flower&&!n(3)){r(u,v,3,3,coral);r(u+1,v,2,2,honey)}
  }
 }
 function gardenTree(x,y,z){
  oval(x,y,23,7,spruce);r(x-6,y-z,12,z,plum);r(x-4,y-z,4,z,bark);
  for(const s of [-1,1]){
   line(x-1,y-13,x+17*s,y-33,4,plum);
   scrub(x+13*s,y-z+7,16)
  }
  scrub(x,y-z-7,19)
 }
 function path(x,y,a,b){
  r(x,y,a,b,amber);r(x+1,y+1,a-2,b-2,'#f0c88f');
  for(let i=0;i<a*b/76;i++)r(x+2+n(a-5),y+1+n(b-3),2+n(2),1,pick(['#d49a72','#fedfa9']));
  for(let j=12;j<b;j+=20)for(let i=8;i<a-8;i+=17){
   const v=y+j+n(5)-3;
   r(x+i-5,v,12,3,'#e0a877');r(x+i-4,v-2,11,4,'#ffdbab')
  }
 }
 function post(x,y,a){
  r(x-4,y-a,9,a,ink);r(x-3,y-a,6,a-2,bark);r(x-2,y-a,2,a-2,sienna);
  for(let j=0;j<2;j++){r(x-5,y-a+j*6,11,3,plum);r(x-4,y-a+j*6,9,1,gold)}
  oval(x,y-a,5,3,gold);r(x-3,y-a-2,5,1,honey)
 }
 function span(a,b,y){
  const x=16*a,u=16*b,v=y*16;
  for(let j=a;j<b;j++){clear(j,y);clear(j,y+1)}
  r(x,v,u-x,36,ink);r(x,v+33,u-x,2,bark);
  for(let j=x+1;j<u;j+=8){
   r(j,v,7,32,sienna);r(j,v,6,4,amber);r(j,v+29,6,3,bark);r(j+1,v,1,30,'#efb27b');
   r(j+2,v+3,2,2,plum);r(j+2,v+25,2,2,plum);r(j+4,v+8+n(11),1,7,bark)
  }
  for(const d of [0,32]){
   for(let j=x;j<=u;j+=16){
    const t=(j-x)/(u-x);
    line(j,v+d,j,v+d-22+4*t*(1-t)*14,1,plum)
   }
   cable(x,v+d-22,u,v+d-22,14);
   post(x,v+d,24);post(u,v+d,24)
  }
 }
 function compass(x,y,a,b,deck=false){
  for(const [j,col] of [ink,clay,amber,gold,plum,ink,deck?navy:jade].entries())
   oval(x,y,a-j,b-j,col);
  for(let i=0;i<16;i++){
   const t=i*PI/8;
   const tip=i%2===0?.80:.58;
   const f=(d,e)=>[x+round(a*d*cos(t+e)),y+round(b*d*sin(t+e))];
   shape(i%2?blue:gold,...f(.14,-.8),...f(tip,0),...f(.14,.8));
   shape(i%2?aqua:honey,x,y,...f(tip,0),...f(.14,.8));
  }
  gem(x,y,7,9);
  if(deck){
   arc(x,y,a-16,b-12,0,tau,1,honey);
   for(let i=0;i<8;i++){
    const t=i*PI/4;
    gem(x+round((a-6)*cos(t)),y+round((b-4)*sin(t)),4,5)
   }
  }
 }
 function launch(x,y,fold=false){
  // Swept wings fold clear of the middle approach when the rings connect.
  const e=fold?34:8;
  for(const s of [-1,1]){
   const a=x+s*39;
   post(a,y-5,42);
   line(a,y-38,a+s*9,y-61,4,ink);line(a,y-38,a+s*9,y-61,2,gold);
   line(a,y-18,x+s*19,y-11,3,plum);line(a,y-18,x+s*19,y-11,1,gold)
  }
  if(!fold){
   compass(x,y-12,35,17);
   for(const s of [-1,1]){
    line(x+s*10,y-12,x+s*4,y-68,5,ink);line(x+s*10,y-12,x+s*4,y-68,2,gold)
   }
   ring(x,y-51,18,18,linked);gem(x,y-51,7,10);
   glow(x,y-48,28,linked?'#21fee177':'#ffa02961')
  }
  for(const s of [-1,1]){
   const pt=(a,v)=>[x+a*s,y-v];
   shape(ink,...pt(e,29),...pt(e,56),...pt(52,78),...pt(45,48),...pt(49,45),...pt(42,35));
   shape(shadow,...pt(e+2,31),...pt(e+2,55),...pt(50,75),...pt(42,48),...pt(46,45),...pt(40,36));
   shape(ivory,...pt(e+2,38),...pt(e+2,55),...pt(50,75),...pt(41,49));
   shape(blue,...pt(e+1,42),...pt(e+1,49),...pt(50,75),...pt(45,60));
   line(...pt(e,56),...pt(50,77),2,gold);
   line(...pt(e,30),...pt(41,35),2,clay);
   gem(x+s*39,y-24,4,7)
  }
 }
 function walkway(){
  for(let j=9;j<=17;j++){
   clear(19,j,1);
   const y=j*16;
   r(X-24,y,48,16,ink);r(X-20,y,40,15,navy);r(X-18,y+1,36,12,blue);
   for(const s of [-1,1]){
    r(X+s*22-1,y,2,16,pulse);line(X-1,y+3,X+s*8-1,y+9,2,mint);
    if(j%2===0)glow(X+s*21,y,26,'#25ffee85')
   }
  }
 }
 function door(){
  if(linked){
   for(const [i,col] of [ink,navy,blue,aqua,sky,ivory].entries())oval(X,56,50-i*7,50-i*7,col);
   for(let i=0;i<6;i++)arc(X,56,13+i*6,13+i*6,i*.78,2.7,2,ivory);
   glow(X,56,73,'#60eaff89')
  }else{
   oval(X,56,50,50,navy);
   for(let i=0;i<12;i++){
    const pt=(a,t)=>[X+round(a*cos(i*PI/6+t)),56+round(a*sin(i*PI/6+t))];
    shape(i%2?plum:ink,...pt(52,0),...pt(51,.55),...pt(12,1.2));
    line(...pt(49,0),...pt(14,.83),2,sienna)
   }
   compass(X,56,26,26)
  }
  ring(X,56,50,50,linked);
  for(const s of [-1,1]){
   const u=X+45*s;
   post(u,106,39);gem(u,69,6,8);
   line(u,91,u+s*14,108,4,plum);line(u,91,u+s*14,108,2,gold)
  }
 }
 function lift(x,y){
  for(let j=0;j<4;j++){
   r(x-23,y-7+j*4,46,4,ink);r(x-22,y-7+j*4,44,2,amber);r(x-21,y-7+j*4,42,1,honey)
  }
  for(let s of [-1,1]){
   post(x+23*s,y+7,21);gem(x+23*s,y-14,3,4)
  }
 }
 function deck(){
  const half=[2,3,4,5,5,6,6,6,6,5,5,4,3,2,1];
  for(let j=0;j<half.length;j++){
   const y=(j+6)*16,d=8+16*half[j];
   clear(11,j+6,half[j]);
   r(X-d,y,d*2,26,ink);r(X-d+2,y,d*2-4,20,clay);
   r(X-d+3,y,d*2-6,16,plum);
   for(let i=-d+4;i<d-4;i+=8){
    r(X+i,y,7,16,pick([bark,sienna,bark]));r(X+i+1,y,1,16,'#d3885b');
    r(X+i+3,y+n(11),2,5,bark)
   }
   for(const s of [-1,1]){
    r(X+s*(d-3)-2,y,4,16,gold);r(X+s*(d-3),y,2,16,amber)
   }
  }
  for(const s of [-1,1]){
   const u=X+s*105;
   for(let j=0;j<3;j++){
    const v=201+j*41,d=j===0?68:j===1?55:39;
    shape(ink,u,v,u+s*d,v-40,u+s*(d-12),v-1,u+s*8,v+47);
    shape(blue,u+s*2,v,u+s*(d-3),v-36,u+s*(d-14),v-3,u+s*8,v+40);
    shape(aqua,u+s*5,v+6,u+s*(d-4),v-35,u+s*(d-19),v-8);
    line(u,v,u+s*(d-1),v-39,2,gold)
   }
   mast(u,192,88,s);post(u,254,41);post(X+s*69,305,28);
   const tie=(a,b,c,d)=>s<0?cable(a,b,c,d,14):cable(c,d,a,b,14);
   tie(u,122,X+s*68,150);tie(u,214,X+s*69,277);
   for(let v=151;v<=231;v+=40){
    gem(u,v,8,10);glow(u,v,25,'#25fbddad')
   }
  }
  arc(X,93,65,45,PI*.1,PI*.8,5,clay);
  arc(X,93,65,45,PI*.1,PI*.8,2,gold);
  for(let i=-2;i<=2;i++){
   const u=X+24*i,v=136-3*i*i;
   post(u,v,22);gem(u,v-24,4,6)
  }
  for(const s of [-1,1]){
   for(let j=0;j<6;j++){
    const x=X+s*(73-j*9),y=261+j*10;
    line(x,y,x+s*8,y-7,3,plum);line(x,y+1,x+s*8,y-6,1,honey)
   }
   ring(X+s*111,278,16,16);
   arc(X+s*111,278,11,11,0,tau,2,gold)
  }
  compass(X,213,83,63,true);
  for(let j=0;j<3;j++){
   r(X-27,284+j*9,54,3,plum);r(X-26,284+j*9,52,1,gold)
  }
  lift(X,328);
  for(let j=6;j<=8;j++)for(let i=7;i<=15;i++)blocked.add(i+','+j)
 }
 if(eye)deck();else{
  meadow(19,6,[3,4,3]);door();
  meadow(7,15,[2,3,3,4,4,4,4,4,4,3,2]);
  meadow(31,15,[2,3,3,4,4,4,4,4,4,4,3,2]);
  meadow(19,17,[2,3,3,4,4,4,4,4,4,4,3,2,1]);
  for(const s of [-1,1]){
   const x=X+s*192;
   path(x-17,250,34,118);path(x+(s>0?-71:0),336,72,32);
   path(X+(s>0?0:-71),336,72,32);
   for(let j=0;j<2;j++){
    scrub(x+s*(48-j*12),359+j*43,9);
    scrub(x-s*44,383+j*14,8)
   }
   gardenTree(x+s*51,314,41);
   mast(x-s*48,310,58,-s);
   launch(x,255);
   scrub(X+s*57,412,9);scrub(X+s*37,452,8);
   mast(X+s*37,445,59,s);
   for(let i=0;i<30;i++){
    const a=X+s*(71+n(196)),b=140+n(284);mote(a,b)
   }
  }
  for(const s of [-1,1]){
   const x=X+s*192;
   for(let i=0;i<6;i++){
    const u=x-s*(24+n(13)),v=267+n(57);
    r(u,v,2,6,leaf);r(u-2,v,6,3,ivory);r(u,v-1,2,5,gold)
   }
   for(let i=0;i<8;i++){
    const u=X+s*(28+n(20)),v=305+n(26);
    r(u,v,2,5,spruce);r(u-2,v,6,3,i%2?coral:ivory);r(u,v-1,2,5,honey)
   }
   post(x+s*34,405,16);
   cable(min(x,x+s*34),397,max(x,x+s*34),397,6);
  }
  path(X-22,277,44,185);compass(X,362,36,28);
  span(12,15,21);span(24,27,21);
  if(linked)walkway();
  launch(X,287,linked);
  // The parcel on the lower eastern meadow.
  parcelPatch=tileCanvas(44,38);
  const clean=parcelPatch.getContext('2d'),patch=clean.createImageData(44,38);
  for(let i=0;i<38;i++){
   const a=((350+i)*w+467)*4;
   patch.data.set(data.data.subarray(a,a+44*4),i*44*4)
  }
  clean.putImageData(patch,0,0);
  const u=488,v=381;
  oval(u,v,21,5,spruce);
  r(u-16,v-23,33,23,ink);r(u-14,v-20,29,18,red);
  r(u-17,v-25,35,9,plum);r(u-16,v-24,33,6,coral);r(u-2,v-24,6,23,gold);r(u-1,v-24,2,23,honey);
  for(const s of [-1,1]){
   oval(u+s*6,v-26,6,4,plum);oval(u+s*6,v-27,5,3,gold);oval(u+s*6,v-27,2,1,plum)
  }
  star(u+16,v-25);lift(X,472);
  for(let i=0;i<2;i++)for(let x=5+i*24;x<=9+i*24;x++)blocked.add(x+',15');
  for(let x=29;x<=31;x++)blocked.add(x+',23');
  if(!linked)for(let x=17;x<=21;x++)blocked.add(x+',17');
  for(let y=18;y<20;y++){
   blocked.add('4,'+y);blocked.add('34,'+y)
  }
 }
 ctx.putImageData(data,0,0);ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [x,y,a,col] of lights){
  const grad=ctx.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,col);grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grad;ctx.fillRect(x-a,y-a,a*2,a*2)
 }
 ctx.restore();
 return {W,H,cv,blocked,surf,decor:[],parcelPatch}
}
;

// ── flight.js ──
'use strict';
// Skyreach field poses. Wing tips trail the shoulder through the stroke.
// Each tuft and primary is attached to its own joint in the pixel grid.
const {drawTempest,drawZephyris}=(()=>{
 const atlas=new Map();
 const colors={
  k:'100e25',n:'241139',v:'35134e',V:'521d70',u:'792e9d',U:'aa4ec7',g:'d080ec',
  s:'3d345a',m:'655985',l:'9385ae',p:'c7bada',w:'efe8fb',W:'fffdfb',
  A:'7246a1',B:'a478d4',C:'cda0f9',D:'f5dcff',
  b:'7b3c27',o:'c77b23',y:'f8b731',Y:'ffe540',H:'fff5ab',r:'7e1e3b',R:'f44948',
  a:'0b354b',c:'0c5772',d:'048787',e:'00c3b4',f:'62f6dd',F:'bcfff1'
 };
 const palette={j:[250,239,255,205],q:[210,189,255,148]};
 for(const [key,hex] of Object.entries(colors)){
  const n=parseInt(hex,16);
  palette[key]=[n>>16,(n>>8)&255,n&255,255]
 }
 function sprite(width,height,draw,...pose){
  const canvas=tileCanvas(width,height),ctx=canvas.getContext('2d');
  const map=Array(width*height);
  let dx=0,dy=0;
  function shift(x=0,y=0){dx=x;dy=y}
  function dot(k,x,y){
   x+=dx;y+=dy;
   if(x>=0&&x<width&&y>=0&&y<height)map[x+y*width]=k
  }
  function line(k,...a){
   for(let j=2;j<a.length;j+=2){
    const x=a[j-2],y=a[j-1],u=a[j],v=a[j+1],n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++)dot(k,Math.round(x+(u-x)*i/n),Math.round(y+(v-y)*i/n))
   }
  }
  function fill(k,...a){
   let top=height,bottom=0;
   for(let i=1;i<a.length;i+=2){top=Math.min(top,a[i]);bottom=Math.max(bottom,a[i])}
   const cuts=[];
   for(let y=top;y<bottom;y++){
    cuts.length=0;
    for(let j=0;j<a.length;j+=2){
     const p=(j+2)%a.length;
     if((a[j+1]>y)===(a[p+1]>y))continue;
     cuts.push(Math.round(a[j]+(y-a[j+1])*(a[p]-a[j])/(a[p+1]-a[j+1])))
    }
    cuts.sort((x,y)=>x-y);
    for(let j=0;j<cuts.length;j+=2)for(let x=cuts[j];x<=cuts[j+1];x++)dot(k,x,y)
   }
   line(k,...a,a[0],a[1])
  }
  function rim(k,...a){fill(k,...a);line('k',...a,a[0],a[1])}
  function art(x,y,...rows){
   rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')dot(row[i],x+i,y+j)})
  }
  draw({dot,line,fill,rim,art,shift},...pose);
  const solid=k=>k&&k!=='j'&&k!=='q';
  const image=ctx.createImageData(width,height);
  for(let i=0;i<map.length;i++){
   const key=map[i]||((solid(map[i-1])||solid(map[i+1])||solid(map[i-width])||solid(map[i+width]))?'k':null);
   if(key)image.data.set(palette[key],4*i)
  }
  ctx.putImageData(image,0,0);return canvas
 }
 function paint(c,x,y,w,h,flip,draw,...pose){
  const key=w+':'+pose.join(':');
  if(!atlas.has(key))atlas.set(key,sprite(w,h,draw,...pose));
  c.save();c.imageSmoothingEnabled=false;
  c.translate(Math.round(x),Math.round(y));
  if(flip)c.scale(-1,1);
  c.drawImage(atlas.get(key),-(w>>1),1-h);
  c.restore()
 }
 function tempest({dot,line,fill,rim,art,shift},frame){
  const t=frame*Math.PI/16;
  const bob=Math.round(Math.sin(t+.54)*2),sway=Math.round(Math.cos(t));
  const charge=frame>=14&&frame<=18,spark=charge?'H':'Y';
  const call=frame>=10&&frame<18;
  // Shoulder, elbow and wrist follow one another. Only the outer
  // primaries fold back, leaving a solid leading edge on the upstroke.
  function wing(back){
   const a=back ? .8 : 1,phase=t+(back ? .18 : 0),drop=(1-Math.cos(phase))*.5;
   function draw(f,k,...pts){
    for(let i=0;i<pts.length;i+=2){
     const x=pts[i]-39,y=pts[i+1]-45;
     const curl=Math.max(0,x-22),flutter=Math.sin(phase-.6+y*.038);
     pts[i]=Math.round((back?38:39)+(back ? -.58 : 1)*(x+(drop*-.12*x-drop*.36*y)-curl*.09*Math.sin(phase)));
     pts[i+1]=Math.round(45+bob+a*(y+drop*x*.51+curl*.12*flutter)+(back?2:0))
    }
    f(k,...pts)
   }
   const plume=(k,...a)=>draw(rim,k,...a);
   const tint=(k,...a)=>draw(fill,k,...a);
   const vein=(k,...a)=>draw(line,k,...a);
   plume('v',31,42,34,33,46,20,61,13,77,11,83,15,74,32,59,41,41,49);
   const tips=[
    [42,38,54,46,59,51],[44,36,58,43,65,48],[45,32,64,41,73,44],
    [48,30,68,36,81,40],[51,26,74,32,88,33],[54,23,80,27,94,25],
    [57,20,83,21,96,17],[61,16,84,14,94,8],[63,13,79,10,88,4]
   ];
   tips.forEach(([x,y,m,h,u,v],i)=>{
    const shade=back?'V':i>3?'u':'V';
    plume('v',x-2,y,m-5,h-6,u,v,m+3,h+1,m-4,h+2,x-1,y+6);
    tint(shade,x,y,m-4,h-5,u-1,v,m,h,m-5,h+1,x+4,y+3);
    tint(back?'v':'V',x+1,y+2,m-6,h-4,m+4,h-2,m,h,x+5,y+4);
    vein(i>5?'U':back?'V':'u',m-2,h-4,u-2,v);
    vein('n',x+3,y+4,m-5,h+1,m+1,h);
    if(!back)vein(i>3?'U':'u',m-4,h-1,m+1,h-2,u-3,v)
   });
   // Layer the shorter coverts over the roots of the flight feathers.
   for(let j=0;j<6;j++){
    const x=39+j*3,y=37-j*4;
    plume('V',x-4,y+3,x+5,y-4,x+15,y-4,x+21,y-1,x+13,y+2,x+15,y+4,x+6,y+4,x+8,y+6);
    tint('u',x-2,y+3,x+5,y-3,x+14,y-3,x+18,y-1,x+11,y-1,x+5,y+1);
    vein(back?'V':'U',x+3,y,x+9,y-2,x+13,y-2);
    tint('v',x+4,y+4,x+8,y+1,x+13,y+1,x+10,y+3)
   }
   plume('V',32,44,34,34,43,21,60,11,69,9,59,17,52,24,43,33,41,43);
   tint('u',33,41,38,30,46,20,62,11,53,18,46,24,42,32);
   for(let i=0;i<5;i++){
    const x=33+i*2,y=43-i*4;
    plume('m',x-1,y,x+2,y-5,x+10,y-6,x+14,y-9,x+10,y-3,x+5,y,x+1,y+1);
    tint(back?'l':'p',x,y,x+4,y-5,x+11,y-6,x+8,y-3,x+3,y-2);
    if(!back)vein('w',x,y,x+5,y-5,x+9,y-5)
   }
   if(!back){
    for(let j=0;j<5;j++){
     const x=38+j*2,y=38-4*j;
     tint('l',x-3,y+4,x+1,y,x+8,y-2,x+12,y-5,x+6,y+1,x+1,y+2);
     vein('p',x-1,y+2,x+3,y,x+7,y-1)
    }
   }
   // Storm cells crest on the leading edge, each catching the same
   // flash reflected in the chest and tail markings.
   function cloud(x,y){
    plume('A',x-12,y+6,x-9,y,x-4,y-3,x+1,y-4,x+6,y-8,x+12,y-8,x+15,y-6,x+14,y-4,x+17,y-3,x+16,y,x+12,y+3,x+6,y+4,x+2,y+6,x-4,y+6,x-10,y+10);
    tint('B',x-11,y+5,x-8,y,x-4,y-2,x+1,y-3,x+7,y-7,x+11,y-7,x+14,y-6,x+12,y-3,x+16,y-2,x+11,y+1,x+9,y,x+5,y+3,x+1,y+2,x-3,y+5,x-3,y+3);
    tint('C',x-11,y+6,x-7,y,x+1,y-3,x+6,y-6,x+11,y-7,x+13,y-6,x+10,y-4,x+12,y-4,x+8,y-1,x+6,y-2,x+2,y,x-1,y+1,x+1,y-1,x-5,y+1);
    tint('D',x-9,y+3,x-5,y-1,x,y-2,x-4,y);
    tint(charge?'W':'D',x+2,y-3,x+8,y-7,x+12,y-7,x+9,y-5,x+10,y-5,x+7,y-3);
    tint('A',x+2,y+5,x+6,y+2,x+9,y+1,x+8,y+3);
    vein('W',x-7,y+1,x-3,y-2,x+1,y-2)
   }
   cloud(52,22);cloud(66,13);
   plume('A',58,26,64,19,69,17,72,18,77,14,81,15,82,18,79,21,73,23,68,26);
   tint('B',60,24,66,19,69,18,72,19,77,15,80,16,79,19,74,22,66,24);
   tint('D',61,23,67,18,69,18,65,21);tint('C',72,20,77,15,80,16,78,18);
   tint(spark,71,7,59,14,63,14,54,21,55,18,46,26,51,19,54,19,59,15,55,15);
   vein('Y',65,10,59,14,63,14,53,22);
   vein('U',57,13,53,16,58,16,54,20);
   vein('Y',54,18,46,26,50,19);
   tint(spark,76,16,69,20,72,20,64,27,68,22,66,22);
   if(charge){
    vein('W',71,7,59,14,64,14,54,21,55,18,47,25);
    vein('H',78,24,80,21,83,21,89,14)
   }
  }
  wing(true);
  // Independent tail fan. Each plume bends from a common base at the rump.
  const wave=Math.round(3*Math.sin(t-.8));
  shift(0,bob);
  for(const [y,m,h,x,v,light] of [
   [50,62,59,79,70,true],[48,70,59,92,66,false],[49,76,58,100,61,true],
   [48,76,54,105,53,false],[48,82,48,104,46,true],[49,81,46,104,40,false],
   [49,78,42,100,33,true],[49,76,41,94,29,true]
  ]){
   const end=v+wave,mid=h+Math.round(wave*.55);
   rim(light?'m':'V',47,y,m-6,mid-5,m+5,mid-5,x-5,end-2,x,end,x-6,end,m+5,mid+2,m-3,mid+3,49,y+6);
   fill(light?'p':'u',48,y,m-6,mid-4,m+3,mid-4,x-2,end-1,m+2,mid+1,m-2,mid+1);
   fill(light?'w':'U',51,y+1,m-3,mid-4,x-4,end-1,m+2,mid-2);
   line(light?'l':'v',53,y+2,m-1,mid,m+3,mid+1)
  }
  fill('V',55,51,76,45+wave,93,38+wave,100,38+wave,84,46+wave,90,47+wave,69,51+wave,59,53);
  fill(spark,65,51,79,45+wave,78,43+wave,90,39+wave,83,44+wave,90,44+wave,72,50+wave,80,46+wave);
  line('H',72,49+wave,85,44+wave,81,44+wave,88,40+wave);
  rim('n',43,42,58,39,65,44,74,44,67,47,72,49,65,50,69,55,58,53,51,55);
  fill('m',51,44,59,43,68,46,63,47,67,49,59,48,64,52,55,49);
  // Curved gold claws fold as the feet rise.
  function grasp(x,y,back){
   const bend=back?Math.round(1.4*Math.cos(t)):Math.round(1.5*Math.cos(t-.7));
   const u=x+bend,v=y-bob*2;
   rim('v',x+22,y-23,x+27,y-18,x+18,y-9,u+4,v,u+1,v+2,u-3,v,u,v-4);
   fill('u',x+22,y-21,x+23,y-19,x+16,y-12,u+2,v-1,u,v-3);
   line('U',x+22,y-21,x+14,y-15,u,v-3);
   for(let i=0;i<3;i++){
    const a=u-5+i*5,b=v+(i===1?4:0);
    rim('V',u-2,v-4,a-1,b-1,a,b+2,u+1,v+1,u+3,v-2);
    line('u',u,v-3,a,b);dot('U',a,b-1);
    art(a-5,b-1,'..kkk','.kYHyo','kyWyo','kHok','kok','.o')
   }
   art(u+3,v-3,'..yyok','.YWHyok','yoo.kyk','Vk...ok','.....o')
  }
  grasp(14,68,true);
  shift(-sway,bob);
  rim('n',21,42,30,34,44,34,57,40,62,46,59,52,51,58,43,59,34,57,26,56);
  fill('v',25,44,38,38,55,40,56,49,49,56,45,54,35,57);
  fill('V',32,41,47,41,56,44,50,49,46,49,43,55,37,50,35,54);
  fill('m',24,46,37,42,31,46,39,46,35,49,38,53,32,51,34,55,27,52);
  fill('p',25,46,34,44,30,47,35,47,31,50,29,49,30,52);
  fill(spark,30,44,36,48,35,46,41,49,38,49,40,54,34,48);
  shift();
  wing(false);
  shift(0,bob);
  grasp(30,75,false);
  // Layered trousers follow the upper leg, leaving the wrist free.
  rim('V',36,60,40,51,47,47,55,45,52,49,58,48,54,53,50,56,51,57,43,62,39,61,34,65);
  fill('u',37,59,43,51,50,48,48,51,54,50,49,53,50,54,44,57,42,60,40,59);
  fill('U',38,58,43,51,49,49,45,51,48,51,42,55,43,53);
  fill('p',39,54,43,50,51,47,46,50,48,50,43,52);
  fill(spark,33,68,39,60,37,61,46,54,41,61,43,60);
  // Raptor face. Hold the eye level as the body pitches. Open the
  // lower beak independently of the hooked upper mandible.
  shift(-sway,Math.round(bob/2));
  const jaw=call?3:-1;
  rim('V',12,50,17,42,23,34,32,29,29,34,36,31,34,36,42,32,40,36,45,36,38,41,42,41,34,45,37,47,30,47,33,51,27,51,27,55,20,51);
  fill('u',13,49,19,41,27,33,25,36,33,33,27,39,38,34,34,39,40,38,32,43,23,45);
  fill('U',14,48,18,42,25,36,22,40,29,37,26,40,32,39,24,43);
  line('g',15,46,19,40,17,44,25,38);
  fill('l',15,49,24,44,33,40,30,43,39,40,34,44,37,44,32,46,36,48,29,48,31,52,26,50,27,54,20,51);
  fill('w',16,49,27,43,25,46,36,42,30,46,34,46,28,47,30,50,25,48,27,51,22,49);
  rim('r',13,52,21,49,19,57+jaw,17,58+jaw,16,54);
  fill('R',16,53,20,51,18,56+jaw);
  line('y',15,53,17,56+jaw,18,58+jaw,19,53);
  art(10,49,'...kkksss','.ksmlplpp','ksmlmlloo','kmnsnnyH','kssk..y','knk','.s');
  art(15,45,'.......nnn','.....kkk','...kWysk','..kYok','pWwml');
  line('W',13,50,20,45,25,44);
  line('l',22,47,27,45,25,47,31,46);line('w',24,48,27,49);
  line('n',11,50,13,49,16,49);
  if(frame===27)line('n',17,48,21,46);
  fill(spark,17,44,23,37,22,40,29,33,25,39,26,38);
  line('H',18,43,23,38,22,41,26,37);
  shift();
  // Swept air and ionised sparks track the roll of the wings.
  for(let j=0;j<3;j++){
   const k=(frame+11*j)%32;
   if(k>21)continue;
   const x=53+2*k,y=69+5*j-Math.round(2*Math.sin(k*.3));
   line(k<15?'j':'q',x,y,x+4,y-1,x+7,y-1);dot('j',x+8,y-1)
  }
  if(charge){
   const y=frame%3;
   line('H',48,64,54,61+y,51,66,63,61,59,65+y,68,63);
   line('Y',5,49,9+y,43,6,44,9+y,39);dot('W',54,62+y)
  }
 }
 function zephyr({dot,line,art,shift},frame,step){
  const t=frame*Math.PI/8,lean=step?1:0;
  const bob=frame<=5||frame>=14?0:-1;
  const flick=Math.round(1.25*Math.sin(t+.65));
  const stride=step===1?-1:step===3?1:0;
  shift(0,bob);
  // Two loose tail streamers track the body with slightly different delays.
  line('c',12,15,17,18,20,18,24,16+flick,26,17+flick);
  line('e',12,14,16,17,19,17,24,15+flick,26,16+flick);
  line('f',21,16+flick,23,15+flick);
  line('d',14,16,18,19,21,20-flick,24,19-flick,26,20-flick);
  line('f',18,18,21,19-flick,24,18-flick,26,19-flick);
  art(10,12,'cdddca','acddea','adceaaa','cdeacea','ccdaaadc','.ccaaed','..acccc','....aa');
  // Crescent primaries have independent tips and a warm, thin leading edge.
  function fan(right){
   const drop=(1-Math.cos(t+(right?0:.23)))*.5;
   function plume(k,...points){
    for(let i=0;i<points.length;i+=2){
     const x=points[i]-14,y=points[i+1];
     points[i]=right?14+x:14-x;
     points[i+1]=Math.round(y+drop*(x*.58-1.3))
    }
    line(k,...points)
   }
   plume('c',15,11,19,8,22,4,20,2,23,3,25,7,25,10,22,12,20,13,17,13,14,11);
   plume('d',15,10,20,7,22,4,21,2,24,5,24,7,26,6,25,9,20,11,23,11,20,12);
   plume('e',22,3,25,6,25,8,26,7);
   plume('y',20,2,22,4,21,6);
   plume('Y',21,3,21,4);
   plume('p',14,11,19,9,22,6,22,9,18,11,21,11,17,12,18,13,15,12);
   plume('w',15,10,20,8,22,5,22,7,20,9,23,8,19,11,16,11);
   plume('W',16,10,20,8,22,5);
   plume('l',18,10,21,9,19,11);
   plume('w',15,11,19,12);
   plume('d',20,13,22,12,24,12);
   dot('f',right?24:4,4+Math.round(4*drop));
   plume('w',16,11,20,12);plume('p',18,8,19,10,22,9)
  }
  fan(false);fan(true);
  // Boots plant on alternating beats and tuck up as Zephyris glides.
  function foot(x,d,y){
   shift();
   line('s',x,16+bob,x+d,20,x+d,y);
   line('l',x-1,16+bob,x-1+d,20,x-1+d,y-1);
   art(x-2+d,y-1,'.smn','ynyn','o.o')
  }
  foot(9,-stride,23-(step===2?1:0));foot(17,stride,23-(step===4?1:0));
  shift(-lean,bob);
  art(8,8,'...lpwlpw','...wWlpwl','..ppwwpppp','..wwWpwpp','...pwppp','...wWwp','...pWpl','..wwWlpw','.pwewlwwp','.wwplplwpw','pwpp..plwp','pel....pwp','pl......ll');
  art(6,11,'.pwlp','..wpp','.wwl','pw.m','sl','yo');
  art(15,11,'pwlp','lwpp','.pwl','..pww','...ls','...ny');

  // White head crest, upturned beak and teal streamers.
  art(8,2,'.....wwW','...pwwpef','..wwedddc','.wdeewedee','pwplpwpldc','wwpwplpww','pwwlpldep','..pwplccde','...pp');
  art(7,6,'...wwWw','.wkned','pleklpw','wppl','.lp');
  line('e',14,5,18,4,19,5+flick,17,7+flick);
  art(9,11,'y..Y.Y','.oYeY','..ydy','...o');
  if(frame===12)line('s',9,8,11,7);
  if(frame===3||frame===4)dot('W',12,12)
 }
 function drawTempest(c,x,y,t=0){
  paint(c,x,y,108,89,false,tempest,Math.floor(t/72)%32)
 }
 function drawZephyris(c,x,y,dir='left',walk=0,t=0){
  const phase=Math.floor(t/103)%16,step=walk?1+Math.floor(t/118)%4:0;
  const color=c.fillStyle;
  c.fillStyle='#120e3767';c.fillRect(Math.round(x)-9,Math.round(y)-2,18,3);c.fillStyle=color;
  paint(c,x,y,28,26,dir==='right',zephyr,phase,step)
 }
 return {drawTempest,drawZephyris}
})();
;

// ── glider.js ──
'use strict';
// The races use three altitudes. Each hoop has one target lane. Advance
// only while the game is visible. Pausing never costs a ring.
const courses=[
 {name:'West run',rings:[1,0,1,2,1,0],period:1580,need:4},
 {name:'East run',rings:[1,2,0,1,0,2,1],period:1410,need:5},
 {name:'High run',rings:[1,0,2,1,2,0,1,0,2],period:1240,need:7}
];
const laneNames=['High','Middle','Low'];
const courseDone=(i,s=progress.wind)=>s.best[i]>=courses[i].need;
const canFlyHigh=(s=progress.wind)=>courseDone(0,s)&&courseDone(1,s);
const perfectWing=(s=progress.wind)=>courses.every((a,i)=>s.best[i]===a.rings.length);
function beginFlight(id){
 if(!Number.isInteger(id)||!courses[id]||scene!=='aerie'||progress.wind.mills.length!==2||id===2&&!canFlyHigh())return;
 openPanel('glider',{id,started:now,stage:'brief',calm:reduced,lane:1,alt:1,caught:0,index:0,elapsed:0,flash:0,last:now})
}
function flyMode(calm){
 const d=modal;if(d?.type!=='glider'||d.stage!=='brief')return;
 d.stage='flying';d.calm=calm;d.last=now;d.flash=0;announceRing(d)
}
function announceRing(d){
 const course=courses[d.id];
 sayLive('Ring '+(d.index+1)+' of '+course.rings.length+'. Fly '+laneNames[course.rings[d.index]]+'.')
}
function setLane(lane){
 const d=modal;if(d?.type!=='glider'||d.stage!=='flying'||!Number.isInteger(lane))return;
 d.lane=clamp(lane,0,2);
 if(reduced)d.alt=d.lane
}
function pauseRun(){
 const d=modal;if(d?.type!=='glider')return;
 if(d.stage==='flying')d.stage='paused';
 else if(d.stage==='paused'){d.stage='flying';d.last=now}
}
function passRing(d){
 if(d!==modal||d.stage!=='flying')return;
 const c=courses[d.id],ok=c.rings[d.index]===d.lane;
 d.flash=now+(reduced?0:480);d.hit=ok;d.alt=d.lane;
 if(ok)d.caught++;
 d.index++;d.elapsed=0;
 if(d.index<c.rings.length){announceRing(d);return}
 d.stage='score';d.win=d.caught>=c.need;
 const s=progress.wind;
 const was=courseDone(d.id);
 s.best[d.id]=Math.max(s.best[d.id],d.caught);
 d.newBridge=d.id===2&&d.win&&!was;
 if(d.newBridge){d.old=world;world=chart('aerie')}
 remember(true);d.started=now;
 sayLive((d.win?'Course cleared. ':'Try again. ')+d.caught+' rings of '+c.rings.length)
}
function flightTick(d){
 if(d.stage!=='flying')return;
 const delta=clamp(now-d.last,0,75);d.last=now;
 const step=delta/143;
 d.alt=reduced?d.lane:d.alt+clamp(d.lane-d.alt,-step,step);
 if(d.calm)return;
 d.elapsed+=delta;
 if(d.elapsed>=courses[d.id].period)passRing(d)
}
function flightNext(){
 const d=modal;if(d?.type!=='glider'||d.stage!=='score')return;
 if(!d.win){beginFlight(d.id);return}
 if(progress.wind.read){closePanel();return}
 go(windGoal().target)
}
function flyKey(k,dir){
 const d=modal;
 if(d?.type!=='glider')return false;
 const ok=['enter','e',' '].includes(k);
 if(d.stage==='brief'){
  if(k==='escape')closePanel();
  else if(k==='1'||k==='2'||ok)flyMode(k==='2'||ok&&reduced)
 }else if(d.stage==='paused'){
  if(k==='escape')closePanel();else if(ok||k==='p')pauseRun();
  else if(k==='2'){d.calm=true;d.elapsed=0;pauseRun()}
 }else if(d.stage==='flying'){
  if(['escape','p'].includes(k))pauseRun();
  else if(dir==='up'||dir==='down')setLane(d.lane+(dir==='up'?-1:1));
  else if(['1','2','3'].includes(k))setLane(Number(k)-1);
  else if(ok&&d.calm)passRing(d)
 }else if(d.stage==='score'){
  if(k==='r')beginFlight(d.id);
  else if(k==='escape')closePanel();
  else if(ok)flightNext()
 }
 return true
}
;

// ── skyreach.js ──
'use strict';
// The flight chart, airship and glider courses belong to this journey alone.
const windStops={reach:[23,31],aerie:[19,26],eye:[11,17]};
const windFolk=[
 {kind:'sora',x:23,y:26},
 {kind:'windRiven',skin:'riven',x:9,y:20},
 {kind:'airPip',skin:'merchant',x:38,y:20}
];
const windHerd=['Zephyris','Gustrel'].map((kind,i)=>{
 const x=i?38:9,y=26;
 return {kind,i,x,y,flock:kind==='Gustrel',type:'wild',action:i?'Call':'Meet',home:{x,y},dir:i?'left':'right',t:0,phase:0,next:380*i}
});
const inWind=(id=scene)=>Object.hasOwn(windStops,id);
function newWind(){
 return {flight:{step:0,legacy:false,found:[],rivals:[],used:0},arrived:false,met:false,flock:false,mills:[],best:[0,0,0],won:false,plume:false,read:false,parcel:false,delivered:false,spar:false,pin:false}
}
function restoreWind(data,ok,sightings){
 const s=newWind(),v=data.wind;
 if(!ok||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;
 if(Array.isArray(data.sightings)&&data.sightings.includes('Zephyris'))sightings.push('Zephyris');
 s.flock=s.met&&v.flock===true;
 if(s.met&&Array.isArray(v.mills)){
  if(sightings.includes('Zephyris')&&v.mills.includes('westMill'))s.mills.push('westMill');
  if(s.flock&&v.mills.includes('eastMill'))s.mills.push('eastMill')
 }
 if(s.mills.length===2&&Array.isArray(v.best)){
  for(let j=0;j<3;j++){
   if(j===2&&!canFlyHigh(s))break;
   const n=v.best[j];
   if(Number.isInteger(n)&&n>=0&&n<=courses[j].rings.length)s.best[j]=n
  }
 }
 s.won=courseDone(2,s)&&v.won===true;s.plume=s.won&&v.plume===true;
 s.read=s.plume&&v.read===true;s.parcel=s.mills.length===2&&v.parcel===true;
 s.delivered=s.parcel&&v.delivered===true;s.spar=v.spar===true;
 s.pin=perfectWing(s)&&v.pin===true;
 skyreach.restore(s,v.flight);
 return s
}
function windChart(id){
 const s=progress.wind;
 if(id==='eye')return maps.eye=maps.eye??expandSkyreach(buildEye(),'eye');
 if(id==='reach'){
  const on=s.mills.length===2;
  return maps[on?'windCity':'stillCity']=maps[on?'windCity':'stillCity']??expandSkyreach(buildSkyreach(on),'reach')
 }
 const linked=courseDone(2);
 return maps[linked?'aerieOpen':'aerieClosed']=maps[linked?'aerieOpen':'aerieClosed']??expandSkyreach(buildAerie(linked),'aerie')
}
const skyTracks=Object.entries({
 reach:[[19,20],[5,20],[40,23],[51,21],[71,23],[65,45],[29,52],[11,52]],
 aerie:[[10,18],[28,18],[44,21],[58,33],[31,47],[12,43]],
 eye:[[29,12],[45,31],[13,34]]
}).flatMap(([area,sites])=>sites.map(([x,y])=>({area,x,y}))).map((p,n)=>({...p,kind:'skyWild'+n,type:'person',name:'Wild tracks',wildPier:true,action:'Search'}));
function windSites(){
 const site=(kind,name,x,y,w,h,action='Ride')=>({kind,name,x,y,w,h,action,type:'site'});
 if(scene==='reach')return [...windHerd,
  ...(progress.wind.read?[site('ironDock','Foundry lift',26,28,50,47,'Ride')]:[]),
  site('airHome','Cloudwalk',23,34,128,28),site('windLift','Wind lift',23,16,146,150),
  site('westMill','West mill',8,14,102,116,'Turn'),site('eastMill','East mill',39,14,102,116,'Turn')];
 if(scene==='aerie')return [site('downWind','Skyreach',19,29,48,18),
  site('runWest','West launch',7,16,96,82,'Fly'),site('runEast','East launch',31,16,96,82,'Fly'),
  site('runHigh','High launch',19,18,96,82,'Fly'),
  ...(progress.wind.parcel?[]:[site('packet','Lost parcel',30,24,44,36,'Find')]),
  site('eyeGate','Storm gate',19,6,120,100,'Enter')];
 return [site('toAerie','Windway',11,20,48,18,'Leave'),
  {...site('tempest','Tempestalon',11,8,112,92,'Meet'),type:'guardian'}]
}
function windPins(){
 return objects().map(o=>[o.name||(o.kind==='Gustrel'?'East flock':names[o.kind])||o.kind,o.kind,o])
}
function windGoal(){
 const s=progress.wind,goal=(target,title)=>({target,title});
 const clue=skyreach.goal();
 if(clue)return clue;
 if(scene==='eye'){
  if(!s.won)return goal('tempest','Face Tempestalon');
  if(!s.plume)return goal('tempest','Take the Sky Plume');
  if(!s.read)return goal('tempest','Read the flight log');
  return goal('toAerie','Back to the Windway')
 }
 if(scene==='aerie'){
  if(s.read)return s.parcel?goal('downWind','Ride down to the city'):goal('packet','Find Pip’s parcel');
  if(!courseDone(0))return goal('runWest','Fly the west course');
  if(!courseDone(1))return goal('runEast','Fly the east course');
  if(!courseDone(2))return goal('runHigh','Fly above the storm');
  return goal('eyeGate','Enter the storm eye')
 }
 if(!s.met)return goal('sora','Meet Captain Sora');
 if(!progress.sightings.includes('Zephyris'))return goal('Zephyris','Meet Zephyris');
 if(!s.mills.includes('westMill'))return goal('westMill','Start the west mill');
 if(!s.flock)return goal('Gustrel','Call the east flock');
 if(!s.mills.includes('eastMill'))return goal('eastMill','Start the east mill');
 if(!s.read)return goal('windLift','Ride the wind lift');
 if(s.parcel&&!s.delivered)return goal('airPip','Deliver Pip’s parcel');
 if(perfectWing()&&!s.pin)return goal('sora','Collect Gold Wings');
 if(!progress.roads.won.includes(7))return goal('ironDock','Ride to Foundry Run');
 if(!s.spar)return goal('windRiven','Challenge Riven');
 if(!s.parcel)return goal('windLift','Find Pip’s parcel');
 return goal('ironDock','Ride to Foundry Run')
}
function windLog(){
 const s=progress.wind;
 return [[s.met,'Find Captain Sora'],[progress.sightings.includes('Zephyris'),'Study Zephyris'],[s.flock,'Call Gustrel’s old flock'],[s.mills.length===2,'Running mills   '+s.mills.length+' / 2'],[courseDone(2),'Glider courses   '+courses.filter((_,i)=>courseDone(i)).length+' / 3'],[s.read,'Recover the flight log']]
}
function boardShip(to){
 if(to==='reach'&&progress.ice.decoded&&inSnow()){
  if(scene!=='pass')return go(scene==='icevault'?'toCaves':scene==='glacier'?'snowTown':'snowLift');
  takeRoad(6);
  return
 }
 if(!progress.ice.decoded||!['pass','reach'].includes(to))return;
 openPanel('ship',{to,started:now})
}
function dockShip(){
 if(modal?.type!=='ship')return;
 if(modal.to==='cloud')return takeRoad(6,!!modal.back,true);
 if(modal.to==='pass'){enterRegion('pass',30,19,'down');remember(true);toast('Frostlock Pass  ·  East landing');return}
 const first=!progress.wind.arrived;progress.wind.arrived=true;
 enterRegion('reach',23,31,'up');remember(true);toast(first?'Tap the goal at top left to find Sora.':'Skyreach Harbour',3300)
}
function callWindLift(up){
 if(progress.wind.mills.length!==2)return;
 openPanel('windRide',{up,started:now})
}
function exitWindLift(){
 if(modal?.type!=='windRide')return;
 if(modal.up){enterRegion('aerie',19,26,'up');toast('The Windway  ·  Glider docks')}
 else{enterRegion('reach',23,16,'down');toast('Skyreach  ·  Lift square')}
}
function windMeet(o){
 if(o.kind==='skyDock'){boardShip('reach');return true}
 if(!inWind())return false;
 const s=progress.wind;
 const help=msg=>{const q=windGoal();talk('sora',[msg],q.title,()=>go(q.target))};
 switch(o.kind){
  case 'airHome':boardShip('pass');break;
  case 'sora':
   if(!s.met)talk('sora',[
    progress.roads.cloud?.step===8?'You opened Mum’s case on Cloudwalk? Those little brass wings were for me. I waited at berth seven until the lamps went out.':'That chart from Frostlock belonged to my mum, Pilot Iona. She flew Flight 07 into the eye of the storm.',
    'The sorting office found a bag of Mum’s mail. Will you and '+playerPartner()+' help me look for the letter with my wings inside?',
    lyraMoment(8),
    'I know that call! That Gustrel from your notes grew up here. It used to race Zephyris between the two windmills.',
    'Find Zephyris on the west island. Then call Gustrel’s flock on the east. We need both mills to lift us above the clouds.'
   ],'Find the letter',()=>{s.met=true;remember();go(windGoal().target)});
   else if(perfectWing()&&!s.pin)talk('sora',['Every ring on all three courses! My mother wore these on her first flight. I think you should have them.'],'Take Gold Wings',()=>{s.pin=true;remember();toast('Gold Wings added to your guide.')});
   else if(s.read)talk('sora',[s.pin?'Keep those wings polished. You’ve earned them.':'Try the glider launches again. Fly through every ring on all three routes to earn Gold Wings. Both flight modes count.']);
   else if(!skyreach.record().step)help('The sorting office is on the far eastern island. Look for Mum’s red envelopes.');
   else help(!progress.sightings.includes('Zephyris')?'Meet Zephyris across the west bridge. Match its signal or win a battle.':s.mills.length<2?'Zephyris can start the west mill. Call the flock below Pip and Gustrel can start the east one.':'Ride the lift at the north end of the square.');break;
  case 'Gustrel':
   if(!s.met){help('That call sounds familiar. Meet me in the harbour first.');break}
   if(!s.flock)talk('sora',['Gustrel knows this flock. Look, the youngest one is copying its dive!','The whole flock is turning into the wind. Play the call you recorded on the coast at the east mill.'],'Call the flock',()=>{s.flock=true;remember();go('eastMill')});
   else talk('sora',['See that dive? The whole flock is following Gustrel’s lead. They’ll be safe here.']);break;
  case 'westMill':case 'eastMill':{
   const east=o.kind==='eastMill';
   if(!s.met){help('Meet me by the harbour. I’ll show you how to restart the mills.');break}
   if(east&&!s.flock){talk('sora',['Gustrel needs the flock to turn this mill. Call them by the east bridge.'],'Find the flock',()=>go('Gustrel'));break}
   if(!east&&!progress.sightings.includes('Zephyris')){help('Zephyris is just below this mill. Try matching its signal.');break}
   if(s.mills.includes(o.kind)){toast(o.name+' is turning.');break}
   const old=world;s.mills.push(o.kind);remember();
   if(s.mills.length===2)world=chart('reach');
   openPanel('rotor',{east,old,started:now});break
  }
  case 'airPip':
   if(!s.parcel)talk('merchant',['A gust tore the red parcel off my cart. Last I saw, it was drifting towards the east launch on the Windway.']);
   else if(!s.delivered)talk('merchant',['My parcel! These seeds are from Genesis City. I promised Sora we’d grow her mother’s favourite flowers up here.','Take my brass postmark. It’s made the journey between our cities more times than I can count.'],'Take the postmark',()=>{s.delivered=true;remember();toast('Brass postmark added to your guide.')});
   else talk('merchant',['I planted the first seeds by the harbour. I wonder where the wind will take them.']);break;
  case 'windRiven':
   talk('riven',s.spar?['Fancy a rematch above the clouds?']:['My Zephyris can turn on a gust. Let’s see how quickly you can change your plans.'],s.spar?'Rematch':'Spar with Riven',()=>lineup('windSpar'));break;
  case 'windLift':
   if(s.mills.length<2){help('The lift needs both windmills.');break}
   callWindLift(true);break;
  case 'downWind':callWindLift(false);break;
  case 'packet':
   talk('merchant',['You found the seeds! Keep the packet tucked inside your jacket. I’m across the east bridge in Skyreach.'],'Pack the parcel',()=>{s.parcel=true;remember();toast('Red parcel packed for Pip.')});break;
  case 'runWest':case 'runEast':case 'runHigh':{
   const i=['runWest','runEast','runHigh'].indexOf(o.kind);
   if(i===2&&!canFlyHigh()){help('Clear the two side courses first. The gold rings mark the safest way through the wind.');break}
   beginFlight(i);break
  }
  case 'eyeGate':
   if(!courseDone(2)){help('Clear the high course to reach the storm gate.');break}
   if(!skyreach.canEnter()){help('The storm is covering the landing lights. Find the wind signal at the tower.');break}
   enterRegion('eye',11,17,'up');toast('Eye of the Storm');break;
  case 'toAerie':enterRegion('aerie',19,6,'down');toast('The Windway');break;
  case 'tempest':
   if(s.won&&!s.plume){takePlume();break}
   if(s.plume&&!s.read){openLog();break}
   skyreach.tempest();break;
  default:return false
 }
 return true
}
function windResult(d){
 if(d.id==='windSpar'){talk('riven',['That last turn was a beauty. You can have my racing goggles!']);return}
 if(progress.wind.plume){talk('sora',['Even the wind stopped to watch that one.']);return}
 talk('sora',['Tempestalon has landed. See the long feather beside the tube? That’s a Sky Plume. Use its tip to open the lock.'],'Take the Sky Plume',takePlume)
}
function takePlume(){
 if(!progress.wind.won)return;
 progress.wind.plume=true;remember();openPanel('plume',{started:now})
}
function openLog(){
 if(!progress.wind.plume)return;
 skyreach.log()
}
;

// ── iron-land.js ──
'use strict';
// Ironveil. The city stands on three basalt shelves above the smelting river.
// All coordinates here are native pixels, apart from the marked walkable tiles.
function buildIronveil(active=false){
 const W=47,H=39,w=W*T,h=H*T,X=w/2,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const rng=prng(9839),rnd=k=>Math.floor(rng()*k),surf=[],blocked=new Set(),lights=[];
 const {max,min,cos,sin,PI,round,abs,floor,sqrt}=Math;
 const page=c.createImageData(w,h),pxl=new Uint32Array(page.data.buffer),colors={};
 const rgba=new Uint8Array(4),val=new Uint32Array(rgba.buffer);
 function hex(k){
  const v=parseInt(k.slice(1),16);
  rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;return colors[k]=val[0]
 }
 function r(x,y,a,b,k){
  const i=max(0,round(x)),j=min(w,round(x+a)),y0=max(0,round(y)),y1=min(h,round(y+b));
  if(j<=i)return;
  const color=colors[k]??hex(k);
  for(let t=y0;t<y1;t++)pxl.fill(color,t*w+i,t*w+j)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.19))**2));r(x-d,y+j,d*2+1,1,k)
  }
 }
 function line(x,y,u,v,k,s=1){
  const n=max(1,abs(u-x),abs(v-y));
  for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,s,s,k)
 }
 const glow=(x,y,a,k)=>lights.push([x,y,a,k]),spark=(x,y)=>surf.push([x,y,rng()*6.28]);
 const ink='#100f26',coal='#1b1832',navy='#222447',steel='#353760',stone='#56567a',fog='#8580a0',
  deep='#1c3651',sea='#145877',green='#177683',teal='#27b0ab',ice='#6cf1db',light='#cdfff0',
  mauve='#712c47',wine='#542638',rose='#a7413d',red='#dd4936',fire='#ff7326',amber='#ffa438',sun='#ffd661',
  wood='#4b2338',rust='#8a3a34',bronze='#c26135',brass='#eb9040',gold='#ffcc6a',cream='#fff1aa',white='#fffde0',
  charcoal='#3a293f',iron='#564360',sienna='#83505a',clay='#ab6860',sand='#d99769',tan='#ecc083',
  glass=active?ice:sun,core=active?light:cream;
 const hot=[ink,wood,rust,bronze,brass,gold],cool=[ink,deep,sea,green,teal,ice],
  metal=[ink,navy,steel,stone,fog,'#c8c9d0'],buff=[ink,wood,sienna,clay,sand,tan];
 function plate(x,y,a,b,p=hot){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);r(x+1,y+1,a-2,b-2,p[1]);
  r(x+1,y+1,a-2,b-3,p[2]);r(x+2,y+2,a-4,b-5,p[3]);
  r(x+2,y+1,a-4,1,p[4]);r(x+2,y+1,min(8,a-5),1,p[5]);
  if(a>=13&&b>=8)for(const i of [3,a-5]){r(x+i,y+3,2,2,p[0]);r(x+i,y+3,1,1,p[5])}
 }
 function gem(x,y,a,p=hot){
  for(let i=0;i<=min(5,a);i++)oval(x-floor(i/3),y-floor(i/3),a-i,a-i,p[i])
 }
 function sparkle(x,y,k){r(x-2,y,5,1,k);r(x,y-2,1,5,k);spark(x,y)}
 function pipe(x,y,len,vertical=true,d=9,p=hot){
  for(let k=0;k<d;k++){
   const i=k===0||k===d-1?0:k===1?2:k===2?4:k===3?5:k>=d-3?1:3;
   if(vertical)r(x+k,y,1,len,p[i]);else r(x,y+k,len,1,p[i])
  }
  for(let j=1;j<len-8;j+=29)if(vertical)plate(x-2,y+j,d+4,8,p);else plate(x+j,y-2,8,d+4,p)
 }
 function glowWindow(x,y,a,b,blue=false){
  const col=blue?teal:amber,center=blue?ice:sun;
  r(x-1,y-1,a+2,b+2,ink);r(x,y,a,b,blue?sea:rose);r(x,y+2,a,b-2,col);
  r(x+1,y+3,a-2,b-3,center);r(x+1,y+3,1,b-4,blue?light:cream);
  r(x,y+floor(b*.43),a,1,wood);if(a>6)r(x+floor(a/2),y,1,b,wood)
 }
 // A distant furnace floodlights the silhouette of the undercity and rail viaduct.
 const palette=['#11122d','#1c2243','#292953','#413665','#64416b','#8a4164','#af4755','#cf5348','#ef693d','#f18444','#ffbe68'];
 palette.forEach((k,i)=>r(0,17*i,w,17,k));r(0,187,w,h,'#321b38');
 for(let l=0;l<2;l++){
  const base=180+l*54;
  for(let x=-10;x<w;x+=9+rnd(15)){
   const y=base-46-rnd(60)-round(25*sin((x+l*40)/60)),a=10+rnd(17),col=l?'#412445':'#623258';
   r(x,y,a,base-y,col);r(x+3,y-4,a-6,4,col);
   if(rnd(2)){
    const t=9+rnd(24);r(x+4,y-t,5,t,col);r(x+3,y-t,7,3,col);
    for(let j=0;j<7;j++)oval(x+6+j*2,y-t-3-j*2,2+rnd(4),3,j>3?'#634069':'#843e5c')
   }
   for(let v=y+4;v<base-2;v+=6)for(let u=x+3;u<x+a-2;u+=4)if(!rnd(3))r(u,v,2,3,rnd(4)?'#e2734d':'#ffc658')
  }
 }
 for(let x=-2;x<w+4;x+=43){
  const y=103;
  r(x,y,43,7,navy);r(x,y-1,43,2,ink);
  for(let j=-21;j<=21;j++){
   const ht=round(min(68,18-sqrt(max(0,18**2-j*j))+(abs(j)>18?60:0)));
   r(x+21+j,y+6,1,ht+3,navy);r(x+21+j,y+6,1,ht,steel)
  }
  for(let j=0;j<8;j++)r(x+6*j,y-6,1,5,navy);
  r(x,y-6,43,1,navy);r(x+2,y+8,1,48,mauve)
 }
 for(let i=0;i<3;i++){
  const x=438+i*37;
  r(x,87,34,13,navy);r(x+2,89,30,9,iron);r(x+2,100,28,2,navy);
  for(let j=0;j<6;j++)r(x+3+j*5,91,3,4,j%3?sun:brass)
 }
 for(let i=0;i<2;i++)for(let x=0;x<w;x+=4+rnd(9)){
  const y=(i?4:14)+rnd(i?17:32)+15*abs(sin(x/87));
  const color=i?ink:navy;
  r(x,0,14,y,color);r(x,y-6,6,13,color);r(x+4,y-8,3,19,color);r(x+6,y-1,1,6,i?steel:stone)
 }
 function chain(x,y,bottom){
  for(let j=y;j<bottom;j+=9){
   r(x-2,j,5,8,ink);r(x-1,j+1,2,6,iron);r(x,j+2,1,4,ink);
   r(x-1,j+6,3,6,ink);r(x,j+7,1,4,rust)
  }
 }
 function lantern(x,y,a=1){
  plate(x-6,y-3,13,6);plate(x-7,y+12,15,6);
  glowWindow(x-4,y+2,9,11,!a);r(x-1,y+2,2,11,rust);
  glow(x,y+7,23,a?'#ffbb4596':'#7af7e37a')
 }
 for(const x of [25,77,228,277,448,537,700,740]){
  const y=rnd(28)+42;chain(x,0,y);lantern(x,y,x%3)
 }
 // Lava runs down behind the suspended city and spills into a lake far below.
 for(let q=0;q<4;q++){
  const x=[-51,229,523,803][q];
  for(let j=0;j<399;j++){
   const y=213+j,k=round(33+sin(j/36)*6+sin(j/9)*3);
   r(x-k-8,y,2*k+17,1,mauve);r(x-k,y,2*k+1,1,red);
   r(x-k+9,y,2*k-17,1,fire);r(x-k+18,y,2*k-35,1,amber);
   r(x+k-14,y,3,1,sun)
  }
  for(let i=0;i<55;i++)r(x-24+rnd(46),222+rnd(334),1+rnd(3),4+rnd(16),rnd(2)?sun:fire)
 }
 for(let j=0;j<133;j++){
  const y=491+j;
  r(0,y,w,1,[red,fire,amber,fire,red,rose,mauve][min(6,floor(j/19))]);
  for(let i=0;i<24;i++){
   const x=rnd(w),v=(j<87?[sun,amber,fire,cream]:[fire,rose,red,rust])[rnd(4)];
   r(x,y,4+rnd(24),1,v)
  }
 }
 for(let i=0;i<3;i++){
  for(let x=0;x<w;x+=6+rnd(15)){
   const y=558+i*24+rnd(31),k=[mauve,wood,coal][i];
   const a=6+rnd(22),top=y-rnd(29);
   r(x,top,a,h-top,k);r(x+3,top-4,a-6,5,k);
   for(let j=0;j<4;j++)r(x+4+rnd(a-6),top+4+rnd(21),2,3,i===2?rust:fire)
  }
 }
 function crystal(x,y,a,b,dx=0){
  for(let j=0;j<b;j++){
   const u=round(x+dx*(1-j/b)),v=y+j-b,d=round(a*min(1,j/(b*.27),.35+(b-j)*3/b));
   r(u-d,v,2*d+1,1,ink);
   if(d>1){
    r(u-d+1,v,2*d-1,1,j<b*.29?teal:sea);
    r(u-d+1,v,d,1,j<b*.29?ice:green);
    r(u-d+2,v,1,1,light);r(u+1,v,1,1,ice);
    if(j<b*.28)r(u+1,v,d-2,1,light)
   }
  }
  glow(x+dx,y-b*.77,b*.77,'#48edee6e');sparkle(x+dx,y-b+1,light)
 }
 function cluster(x,y,a){
  crystal(x,y,a,a*4,-4);crystal(x-9,y+2,floor(a*.77),a*3,-9);crystal(x+8,y+3,floor(a*.7),a*2,8)
 }
 // Carved stone foundations with dark elevator shafts, pipes and buttresses.
 function shelf(l,z,b,top=188){
  const a=z-l;
  r(l,top,a,b-top+65,ink);r(l+2,top+2,a-4,b-top+58,navy);
  for(let x=l+2;x<z-10;x+=15){
   const v=42+rnd(48);
   r(x,b,16,v,ink);r(x,b,12,v-5,steel);r(x+2,b,7,v-3,navy);
   r(x+4,b+12,2,v-25,coal);r(x+1,b+v-8,4,10,ink)
  }
  for(let x=l+5;x<z-26;x+=43){
   r(x,b+14,29,33,ink);oval(x+14,b+15,14,10,ink);r(x+3,b+20,22,25,coal);
   r(x,b+47,28,3,iron);plate(x+2,b+46,24,7,metal);
   for(let i=0;i<4;i++)r(x+5+i*5,b+29,2,5,i%3?amber:fire)
  }
  for(const x of [l+8,z-18])pipe(x,b+2,72,true,11);
  plate(l,b-3,a,10,metal);pipe(l+1,b+6,a-2,false,8)
 }
 shelf(20,210,475);shelf(542,732,475);shelf(266,486,501);
 for(const x of [238,514]){
  for(let j=0;j<2;j++){
   const y=191+17*j,d=33-j*4;
   r(x-d,y,d*2,19,ink);r(x-d+2,y,d*2-4,17,mauve);
   r(x-d+4,y+2,d*2-8,15,fire);r(x-d+7,y+3,d*2-14,14,amber);
   r(x-d+8,y+5,d*2-17,12,sun);r(x-d+12,y+3,d*2-27,6,cream);
   if(j<2)pipe(x-d-6,y-4,2*d+12,false,8,metal)
  }
  for(const side of [-1,1]){
   const u=x+side*31;
   plate(u-5,158,11,65,metal);lantern(u,155);
   for(let y=216;y<293;y+=14)plate(u-5,y,11,15,metal)
  }
  for(let j=-15;j<16;j++){
   const len=4+rnd(49);
   r(x+j,222,1,len,amber);r(x+j,221,1,round(len*.49),sun);r(x+j,221,1,round(len*.23),cream)
  }
  for(let j=-7;j<8;j++)r(x+j*2,217,1,1+rnd(16),cream);
  glow(x,233,55,'#ff9c2882')
 }
 for(const x of [23,196,556,729])cluster(x,253,12);
 for(const x of [74,175,577,678])cluster(x,557,11);
 for(const x of [15,40,111,164,221,256,288,465,498,534,583,653,727,746])cluster(x,641,9+rnd(13));
 // Raised tilework and twin viaducts. The grout is the collision mask.
 const free=new Set();
 function tile(i,j,mode=0){
  free.add(i+','+j);const x=i*16,y=j*16;
  const a=mode===1?[iron,stone,fog,'#a59eb4']:mode===2?[rust,bronze,sand,tan]:[sienna,clay,sand,tan];
  r(x,y,16,16,charcoal);r(x+1,y+1,15,14,a[0]);r(x+1,y+1,14,13,a[1]);
  r(x+1,y+1,14,1,a[2]);r(x+1,y+2,1,12,a[2]);r(x+2,y+2,4,1,a[3]);
  if((i+j)%4===0){
   for(const s of [-1,1])for(let k=0;k<4;k++){r(x+5+k,y+8+s*(3-k),1,1,a[2]);r(x+11-k,y+8+s*(3-k),1,1,a[2])}
  }else r(x+4+rnd(6),y+5+rnd(7),2,1,a[2])
 }
 for(const sign of [-1,1]){
  for(let i=2;i<=12;i++)for(let j=14;j<=28;j++){
   const x=sign===-1?i:46-i;
   if(j<16&&(i<6||i>10)||i<4&&j<25||i===4&&j>=17&&j<19||i<5&&j===23)continue;
   tile(x,j,abs(i-8)<2||[19,20,21,26,27].includes(j)?2:1)
  }
 }
 for(let i=17;i<=29;i++)for(let j=14;j<=30;j++){
  if((j<16||j===30)&&(i<19||i>27)||j>21&&j<26&&(i<20||i>26))continue;
  tile(i,j,abs(i-23)<3||[19,20,21,26,27].includes(j)?2:1)
 }
 for(let j=31;j<=34;j++)for(let i=20;i<=26;i++)tile(i,j,1);
 function railing(x,y,len){
  r(x,y-7,len,3,ink);r(x,y-7,len,1,brass);r(x,y-2,len,2,navy);
  for(let i=x+2;i<x+len;i+=7)r(i,y-7,2,8,navy);
  for(const u of [x,x+len-4]){plate(u-1,y-14,7,15,metal);gem(u+2,y-14,4)}
 }
 function bridge(l,z,j){
  const x=l*16,b=16*j,d=(z-l+1)*16;
  for(let y=j;y<j+2;y++)for(let i=l;i<=z;i++)tile(i,y,1);
  for(let i=0;i<d;i+=8){
   r(x+i,b,7,32,wood);r(x+i+1,b,6,31,bronze);r(x+i+1,b,2,31,clay)
  }
  for(const y of [b+7,b+24]){r(x,y-2,d,5,coal);r(x,y-1,d,2,fog);r(x,y-1,d,1,tan)}
  pipe(x,b+33,d,false,9);railing(x-3,b,d+6);railing(x-3,b+37,d+6);
  for(let i=0;i<d;i++){
   const y=b+45+round(14*(1-sin(i*PI/d)));
   r(x+i,y,1,4,ink);r(x+i,y+1,1,1,bronze)
  }
 }
 for(const row of [20,26]){bridge(13,16,row);bridge(30,33,row)}
 // Rail terminus. A sunburst clock crowns the arched western portal.
 function arch(x,y,a,b,k){
  oval(x,y,a,a,k);r(x-a,y,2*a+1,b,k)
 }
 function stripe(x,y,w){
  plate(x,y,w,8);for(let i=x+7;i<x+w-6;i+=7)r(i,y+3,3,2,sun)
 }
 function chimney(x,y,b){
  for(let i=0;i<7;i++){
   const v=y-b-i*6;oval(x+i*3,v,7+i,7,steel);oval(x+i*3-2,v-3,6+i,5,stone)
  }
  pipe(x-7,y-b,b,true,15,metal);plate(x-10,y-b-4,21,10);
  for(let i=y-b+15;i<y-9;i+=22)plate(x-8,i,17,8)
 }
 function tower(x,y,b){
  const a=y-b;
  plate(x-14,a+6,29,b-6,metal);r(x-10,a+9,21,b-13,deep);
  for(let v=a+20;v<y-18;v+=29){
   glowWindow(x-8,v,7,17,true);glowWindow(x+2,v,7,17,true);
   plate(x-11,v+17,23,6);glow(x,v+7,18,'#89f6fe5a')
  }
  stripe(x-17,a+8,35);
  for(let j=0;j<28;j++){
   const d=round(17*(j/27)**1.2);
   r(x-d,a+j-20,2*d+1,1,ink);
   if(d>1){r(x-d+1,a+j-20,2*d-1,1,sea);r(x-d+1,a+j-20,d-1,1,teal);r(x,a+j-20,1,1,ice)}
  }
  r(x-1,a-36,3,20,ink);r(x,a-34,1,17,brass);gem(x,a-35,4);sparkle(x,a-36,cream);
  stripe(x-17,y-12,35);plate(x-14,y-6,29,7,metal)
 }
 function station(x,y){
  for(const side of [-1,1]){
   const t=x+side*69;
   chimney(t+side*16,y-37,116);tower(t,y,134);
   pipe(t+side*16-4,y-77,76,true,9);gem(t+side*16,y-77,6)
  }
  arch(x,y-103,59,99,ink);arch(x,y-103,57,99,bronze);
  arch(x,y-103,53,99,wood);arch(x,y-103,50,99,brass);arch(x,y-103,47,95,navy);
  for(let i=-41;i<=41;i++){
   const d=round(sqrt(43**2-i*i));
   r(x+i,y-103-d,1,d+7,abs(i)%7<2?green:teal);
   r(x+i,y-103-d,1,round(d*.48),ice);r(x+i,y-104-d,1,3,light)
  }
  for(let i=-7;i<=7;i++){
   const a=i*PI/14,s=sin(a),co=cos(a);
   line(x-1,y-102,x+51*s-1,y-102-51*co,ink,3);line(x,y-102,x+51*s,y-102-51*co,brass,1);
   gem(x+55*s,y-103-55*co,4)
  }
  for(const s of [-1,1]){
   const u=x+s*46;
   pipe(u-5,y-104,101,true,11);pipe(u-12*s-4,y-101,98,true,9,metal);
   glowWindow(x+s*39-3,y-85,6,61,true);
   plate(u-8,y-18,17,18,metal);plate(u-8,y-101,17,14);gem(u,y-94,6,cool)
  }
  for(let i=0;i<4;i++)plate(x-21+i*5,y-157-i*5,43-10*i,7);
  crystal(x,y-162,6,22);
  stripe(x-62,y-102,125);plate(x-39,y-94,79,8,metal);
  for(const [a,k] of [[29,ink],[27,brass],[25,rust],[23,ink],[21,amber],[19,cream]])oval(x,y-110,a,a,k);
  for(let j=0;j<12;j++){
   const a=j*PI/6;line(x+15*sin(a),y-111-15*cos(a),x+17*sin(a),y-111-17*cos(a),rust,2)
  }
  line(x,y-111,x-8,y-119,ink,2);line(x,y-111,x+10,y-122,ink,2);gem(x,y-111,4);glow(x,y-110,45,'#ffca5d70');
  for(const [a,k] of [[33,ink],[31,gold],[28,rust],[26,ink],[24,steel],[21,coal]])arch(x,y-43,a,41,k);
  for(let i=-2;i<=2;i++)plate(x+i*10-4,y-41-round(sqrt(31**2-100*i*i)),9,7);
  for(let j=0;j<6;j++)r(x-21,y-25+4*j,43,2,sienna);
  for(const s of [-1,1]){
   line(x+s*8,y-29,x+s*15,y,steel,4);line(x+s*8,y-29,x+s*15,y,fog,2);
   lantern(x+s*31,y-52,active?0:1)
  }
  // The trolley slides out of the dark when both wheel couplings are engaged.
  const yy=y-(active?7:16);
  for(const s of [-1,1])gem(x+s*10,yy-1,5,metal);
  plate(x-16,yy-18,33,17,active?cool:metal);plate(x-18,yy-23,37,8);
  r(x-13,yy-12,27,3,deep);gem(x,yy-11,8);
  oval(x,yy-11,4,4,glass);r(x-1,yy-13,3,3,core);glow(x,yy-11,22,active?'#91fff7af':'#ffcf4c68')
 }
 for(const s of [-1,1]){
  const x=X+s*98;
  pipe(x-6,200,56,true,13,metal);pipe(x-21,203,42,false,10);
  cluster(x,251,11)
 }
 station(X,223);
 for(let s of [-1,1]){
  const x=X+57*s;
  plate(x-7,223,15,42,metal);lantern(x,215);
  pipe(x-47*s-5,224,29,true,10,metal)
 }
 for(let j=0;j<7;j++){
  const y=224+5*j;
  r(323,y,107,5,wood);r(323,y+1,107,2,bronze);r(323,y+1,107,1,tan);
  r(355,y+1,43,3,red);r(355,y+1,2,3,amber);r(396,y+1,2,3,amber)
 }
 // Flywheel houses. A stationary frame surrounds each working wheel.
 for(const x of [136,616]){
  const side=x<X?-1:1;
  chimney(x+side*45,217,143);chimney(x+side*68,211,101);
  plate(x-64,163,129,64,metal);
  for(const s of [-1,1]){
   const u=x+s*55;
   pipe(u-6,139,84,true,13);plate(u-9,133,19,12);
   pipe(u-9,210,18,true,16,metal);gem(u,138,6,cool);
   glowWindow(x+s*43-3,188,7,22,true);lantern(u,168)
  }
  for(const [a,k] of [[52,ink],[50,bronze],[47,wood],[45,brass],[44,navy],[40,ink]])oval(x,161,a,a,k);
  for(let j=0;j<20;j++)gem(x+47*sin(j*PI/10),161+47*cos(j*PI/10),3,metal);
  stripe(x-67,216,135);plate(x-15,204,31,22,metal);plate(x-12,207,25,7);
  for(let j=0;j<2;j++){
   line(x-6,216+j*5,x,219+j*5,glass,2);line(x+6,216+j*5,x,219+j*5,glass,2)
  }
  for(const s of [-1,1])cluster(x+s*56,246,7)
 }
 function house(x,y,p){
  plate(x-28,y-47,57,47,buff);r(x-24,y-43,49,36,wood);
  for(let i=-1;i<=1;i++)glowWindow(x+i*14-4,y-35,9,20,p===cool);
  plate(x-25,y-12,51,9,metal);
  for(let j=0;j<22;j++){
   const d=round(15+j*.89);
   r(x-d,y-66+j,2*d+1,1,ink);r(x-d+2,y-66+j,2*d-3,1,j%6===3?p[2]:p[3]);
   for(const u of [-1,-.5,0,.5,1])r(x+d*u,y-66+j,2,1,p[4])
  }
  plate(x-34,y-45,69,7);plate(x-16,y-70,33,7,metal);
  pipe(x-20,y-85,33,true,9,metal);gem(x,y-50,9);oval(x,y-50,5,5,glass);
  glow(x,y-24,35,'#ffb65376')
 }
 for(const s of [-1,1]){
  house(X+s*333,299,s===1?hot:cool);house(X+s*333,392,s===1?cool:hot);
  cluster(X+s*342,455,10);
  for(const x of [X+s*294,X+s*193])railing(x-15,294,30);
  pipe(X+s*343-4,300,28,true,9);plate(X+s*349-15,300,38,9,metal);
  plate(X+s*347-17,389,35,9,metal);pipe(X+s*352-4,393,25,true,9);
  for(let i=0;i<3;i++)plate(X+s*(339-i*12)-4,399+i*5,11,9,metal);
  railing(X+s*353-8,469,22);
  const u=X+s*82;
  plate(u-23,350,47,61,metal);
  for(let i=-2;i<=2;i++){
   const y=339+rnd(4);
   r(u+8*i-4,y,9,29,ink);r(u+8*i-3,y+2,7,25,i%2?cream:s===1?red:teal);
   r(u+8*i-3,y+21,7,7,i%2?sand:s===1?fire:green)
  }
  plate(u-23,388,47,13);plate(u-15,331,31,12,metal);
  for(let j=0;j<4;j++){gem(u-13+8*j,383,5,j%2?hot:cool)}
  gem(u,336,7);sparkle(u,336,cream)
 }
 function lamp(i,j){
  free.delete(i+','+j);const x=px(i),y=py(j);
  r(x-5,y-3,11,5,coal);pipe(x-3,y-24,24,true,7,metal);lantern(x,y-35,j%2)
 }
 for(const i of [5,11,18,28,35,41])for(const j of [18,24,28])lamp(i,j);
 for(const i of [20,26])for(const j of [17,23,29])lamp(i,j);
 // Founder’s plaza. A brass cog inlaid in stone under Sora's feet.
 function dial(x,y){
  for(const [a,k] of [[41,ink],[39,gold],[37,bronze],[35,ink],[33,sea],[29,green],[24,deep]])oval(x,y,a,round(a*.55),k);
  for(let j=0;j<16;j++){
   const t=j*PI/8;
   line(x+20*sin(t)-2,y+11*cos(t)-1,x+29*sin(t)-2,y+16*cos(t)-1,brass,4);
   line(x+20*sin(t),y+11*cos(t),x+28*sin(t),y+15*cos(t),gold,2)
  }
  for(const [a,k] of [[21,wood],[19,amber],[15,teal],[11,navy],[8,ice]])oval(x,y,a,round(a*.55),k)
 }
 dial(X,427);
 for(const x of [48,143,545,640])railing(x,469,64);
 for(const x of [276,433])railing(x,483,42);
 for(const side of [-1,1]){
  for(const x of [X+side*48,X+side*56])pipe(x-3,493,66,true,7,metal);
  for(const i of [0,1,2])cluster(X+side*(94+i*13),511+i*3,7+rnd(4))
 }
 // South landing. The brass gondola hangs below the platform on steam pistons.
 for(let j=0;j<10;j++){
  const u=X-47+j*10;r(u,498,8,60,wood);r(u+1,499,6,60,clay);r(u+2,499,2,60,sand)
 }
 for(const s of [-1,1]){
  const x=X+49*s;chain(x,488,593);gem(x,493,9,metal);gem(x,550,9);
  pipe(x-6,521,31,true,13);lantern(x,506,0)
 }
 stripe(X-52,555,105);
 for(let j=0;j<3;j++){
  line(X-8,531+j*6,X,535+j*6,cream,2);line(X+8,531+j*6,X,535+j*6,cream,2)
 }
 plate(X-48,564,97,49);plate(X-51,566,103,41,cool);
 for(let j=-3;j<=3;j++)glowWindow(X+j*13-4,573,9,23);
 for(let j=0;j<4;j++)plate(X-54+j*6,599+j*5,109-j*12,7,metal);
 plate(X-58,565,117,8);gem(X,588,16);gem(X,588,11,cool);sparkle(X,588,light);
 for(const s of [-1,1]){pipe(X+s*53-5,577,29,true,11);glow(X+s*24,588,41,'#ffb25378')}
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!free.has(i+','+j))blocked.add(i+','+j);
 c.putImageData(page,0,0);
 for(const [x,y,a,k] of lights){
  const v=c.createRadialGradient(x,y,0,x,y,a);v.addColorStop(0,k);v.addColorStop(1,'#fff6b300');
  c.fillStyle=v;c.fillRect(x-a,y-a,a*2,a*2)
 }
 animateIronCity(c,0,{wheels:active?['westWheel','eastWheel']:[]});
 return {W,H,cv,blocked,surf,decor:[]}
}
// Each frame rotates a cached toothed disk over an opaque back plate.
// Stopped and moving versions share a common axle and footprint.
const animateIronCity=(()=>{
 const gears=[],{sin,cos,PI,abs,round}=Math;
 function stamp(on){
  const cv=tileCanvas(86,86),c=cv.getContext('2d'),r=pencil(c);
  for(let i=-41;i<=41;i++)for(let j=-41;j<=41;j++){
   const d=Math.sqrt(i*i+j*j),a=Math.atan2(j,i),tooth=cos(16*a)>.06?41:35;
   let k=null;
   if(d>tooth)continue;
   if(d>tooth-1)k='#140f2a';
   else if(d>tooth-3)k='#ffc566';
   else if(d>31)k='#bd5731';
   else if(d>29)k='#ffdd89';
   else if(d>26)k=on?'#7effe6':'#ec9943';
   else if(abs(sin(a*4))*d<12)k=abs(sin(a*4))*d<5?'#ffc564':'#ad492b';
   if(k)r(i+43,j+43,1,1,k)
  }
  return cv
 }
 const frame=tileCanvas(85,85);
 return function animateIronCity(c,t,s){
  const r=pencil(c);
  for(const side of [-1,1]){
   const x=376+side*240,y=161,on=+s.wheels.includes(side===-1?'westWheel':'eastWheel');
   const ctx=frame.getContext('2d');
   ctx.clearRect(0,0,85,85);ctx.save();ctx.translate(42,42);
   ctx.beginPath();ctx.arc(0,0,42,0,2*PI);ctx.fillStyle='#131627';ctx.fill();
   ctx.imageSmoothingEnabled=false;ctx.rotate(on*side*t/1390);
   ctx.drawImage(gears[on]=gears[on]??stamp(on),-43,-43);ctx.restore();
   c.drawImage(frame,x-42,y-42);
   for(const [i,k] of [[15,'#351b38'],[13,'#f99537'],[11,'#824039'],[9,'#182646'],[7,on?'#4ef0dd':'#cc5c2e']]){
    c.beginPath();c.arc(x,y,i,0,2*PI);c.fillStyle=k;c.fill()
   }
   for(let j=0;j<5;j++)r(x-4+j,y-4+j,9-2*j,8-2*j,on?'#efffd3':'#ffcc65');
   if(on){
    for(let j=0;j<14;j++){
     const u=(t/980+.173*j)%1;r(x+cos(j*11)*(41+7*u),y+sin(j*11)*41-u*13,2,2,j%2?'#78fff8':'#fff9b3')
    }
   }
   if(!on&&side===1)for(let j=0;j<53;j++){
    const u=x+11*Math.sin(j*.14)+15-j*.42,v=y+j-30;
    r(u,v,4,1,'#13314a');r(u+1,v,2,1,'#659148');
    if(j%9===0){r(u-3,v,5,3,'#459661');r(u-4,v-1,4,2,'#8fc849');r(u+4,v+3,6,3,'#4ca258');r(u+5,v+2,3,2,'#a7d94b')}
   }
   for(let i=0;i<19;i++){
    const a=(t/31+47*i)%378;
    r(376+side*(147+sin(i*12+a/19)*20),590-a,1,2,i%2?'#ffcf5d':'#fff288')
   }
  }
  if(s.delivered)for(let i=1;i<17;i++)r(376+sin(t/9549.3)*i,112-cos(t/9549.3)*i,1,1,'#c14120');
  if(s.wheels.length===2){
   for(let j=0;j<13;j++){
    const u=376+Math.sin(j*PI/12-PI*.5)*54,v=120-cos(j*PI/12-PI*.5)*54;
    r(u-1,v-1,3,3,(j+Math.floor(t/140))%3?'#fff4bf':'#5ffce6')
   }
  }
 }
})();
;

// ── tunnel-land.js ──
'use strict';
// Ironveil. Bake the underground lake, suspended rail trestles and forge
// onto the same native tile grid as Skyreach. Each room has a fixed seed.
function buildTunnels(linked=false){return deepRail(false,linked)}
function buildForgeHall(){return deepRail(true,true)}
function deepRail(hall,linked){
 const W=hall?23:39,H=hall?22:32,w=W*16,h=H*16,X=w/2;
 const cv=tileCanvas(w,h),ctx=cv.getContext('2d'),rng=prng(hall?417:41052);
 const data=ctx.createImageData(w,h),pixels=new Uint32Array(data.data.buffer),pal={};
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 const {min,max,round,floor,ceil,sin,cos,atan2,sqrt,PI,abs}=Math,tau=2*PI;
 const n=m=>floor(rng()*m),pick=a=>a[n(a.length)];
 const blocked=new Set(),surf=[],lights=[];
 let toolPatch=null;
 const ink='#160f30',coal='#281d42',dark='#392855',plum='#5c3461',oxide='#9b4c47',clay='#be6642',
  amber='#e6934a',gold='#ffc85e',honey='#fff199',ivory='#fffbe8',orange='#ff8832',cherry='#da3253',
  ebony='#171f40',navy='#213059',indigo='#344675',denim='#4c6390',steel='#829dc0',silver='#bddae9',
  root='#193b50',moss='#196665',fern='#269965',lime='#95d94a',jade='#138c95',aqua='#20cbcc',
  cyan='#55f2fb',mint='#8bffe0',lilac='#c197ff',pulse=linked?mint:gold;
 const glow=(x,y,a,k)=>lights.push([x,y,a,k]),mote=(x,y)=>surf.push([x,y,rng()*tau]);
 function color(col){
  const tone=parseInt(col.slice(1),16);
  rgba[0]=tone>>>16;rgba[1]=tone>>>8;rgba[2]=tone;rgba[3]=255;
  return pal[col]=word[0]
 }
 function r(x,y,a,b,col){
  const u=round(x),v=round(y),l=max(0,u),end=min(w,u+round(a)),bottom=min(h,v+round(b));
  if(end<=l)return;
  const value=pal[col]??color(col);
  for(let j=max(0,v);j<bottom;j++)pixels.fill(value,j*w+l,j*w+end)
 }
 function line(x,y,u,v,s,col){
  const len=max(1,ceil(abs(u-x)),ceil(abs(v-y)));
  for(let j=0;j<=len;j++)r(x+(u-x)*j/len,y+(v-y)*j/len,s,s,col)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.23))**2));r(x-d,y+j,2*d+1,1,col)
  }
 }
 function shape(col,...xy){
  const ys=xy.filter((_,i)=>i%2),bottom=max(...ys);
  for(let j=min(...ys);j<bottom;j++){
   const edge=[];
   for(let i=0;i<xy.length;i+=2){
    const k=(i+2)%xy.length,x=xy[i],y=xy[i+1],u=xy[k],v=xy[k+1];
    if((j>=y)!==(j>=v))edge.push(round(x+(u-x)*(j-y)/(v-y)))
   }
   edge.sort((a,b)=>a-b);for(let i=0;i<edge.length;i+=2)r(edge[i],j,edge[i+1]-edge[i]+1,1,col)
  }
 }
 function arc(x,y,a,b,start,span,size,col){
  const len=ceil(abs(span)*max(a,b)*1.15);
  for(let j=0;j<=len;j++){
   const t=start+span*j/len;
   r(x+a*cos(t)-floor(size/2),y+b*sin(t)-floor(size/2),size,size,col)
  }
 }
 function star(x,y,col=ivory){
  r(x-2,y,5,1,col);r(x,y-3,1,7,col);r(x-1,y-1,3,3,col)
 }
 function gem(x,y,a,b,col=pulse){
  shape(ink,x,y-b-2,x+a+2,y,x,y+b+2,x-a-2,y);
  shape(col,x,y-b,x+a,y,x,y+b,x-a,y);shape(ivory,x,y-b,x,y+1,x-a,y)
 }
 function rect(x,y,a,b,face=denim,rim=steel,edge=navy){
  r(x,y,a,b,ink);r(x+1,y+1,a-2,b-2,edge);r(x+1,y+1,a-3,b-3,face);
  r(x+1,y+1,a-3,1,rim);r(x+1,y+2,1,b-4,rim)
 }
 function rivet(x,y){
  r(x-1,y-1,3,3,coal);r(x-1,y-1,2,2,amber);r(x-1,y-1,1,1,honey)
 }
 function lamp(x,y,tall=false,hot=true){
  const a=tall?7:5,b=tall?17:11;
  const col=hot?gold:cyan;
  rect(x-a,y-b,a*2+1,b+5,clay,gold,plum);
  r(x-a+2,y-b+2,a*2-3,b,col);r(x-a+3,y-b+3,a*2-6,b-3,hot?honey:ivory);
  r(x-2,y-b+3,3,b-3,ivory);r(x-a-1,y+1,a*2+3,3,coal);r(x-a,y+1,a*2,1,amber);
  r(x-a-1,y-b-1,a*2+3,4,coal);r(x-a,y-b,a*2+1,1,gold);
  r(x-3,y-b-3,7,2,clay);r(x-2,y-b-3,4,1,honey);
  if(tall){r(x-2,y-b-6,5,3,ink);r(x-1,y-b-6,3,2,amber)}
  glow(x,y-b/2,tall?34:22,hot?'#ff961c89':'#16ecff80');mote(x,y-3)
 }
 function vine(x,y,len){
  const u=n(20),tip=n(2);
  for(let j=0;j<len;j++){
   const a=x+round(sin(j*.28+u)*2);r(a,y+j,2,1,root);
   if(j%4===0){
    const s=(tip+j/4)%2?1:-1;
    line(a,y+j,a+3*s,y+j-1,3,root);line(a+s,y+j,a+3*s,y+j-1,2,j>len*.5?fern:moss);
    r(a+3*s,y+j-1,2,1,j>len*.66?lime:fern)
   }
  }
 }
 function turf(x,y,a){
  for(let j=0;j<a*1.7;j++){
   const u=x+n(a),v=y+n(6),size=2+n(3);
   oval(u,v,size,2,root);oval(u,v-1,size-1,2,pick([moss,fern]));r(u-1,v-3,2,1,pick([fern,lime]))
  }
 }
 function gear(x,y,a,hue=0,fill=true){
  const col=hue===1?[indigo,navy,denim,steel]:hue===2?[plum,coal,oxide,clay]:[clay,oxide,amber,honey];
  const k=max(8,round(a*.33)),z=max(2,round(a*.13));
  const ring=(g,size,col)=>arc(x,y,g,g,0,tau,size,col);
  if(fill){oval(x,y,a,a,ink);oval(x,y,a-1,a-1,coal)}
  for(let i=0;i<k;i++){
   const t=i*tau/k,u=cos(t),v=sin(t),j=i%2;
   for(const [s,c] of [[z+3,ink],[z+1,col[1]],[z,col[2]]]){
    const l=a*.86,r=a*1.08;
    line(x+l*u-s/2,y+l*v-s/2,x+r*u-s/2,y+r*v-s/2,s,c)
   }
   if(!j&&a>12)line(x-z/2,y-z/2,x+u*(a-2)-z/2,y+v*(a-2)-z/2,z,col[0])
  }
  ring(a*.86,z+4,ink);ring(a*.86,z+2,col[1]);ring(a*.9,z,col[2]);ring(a*.92,1,col[3]);
  oval(x,y,round(a*.42),round(a*.42),ink);oval(x,y,round(a*.32),round(a*.32),col[2]);
  oval(x,y,round(a*.2),round(a*.2),coal);rivet(x,y)
 }
 function quartz(x,y,w,h,lean=0,ice=false){
  const a=x+lean,b=y-h,c=a-lean*.22,v=y-h*.72;
  const [base,mid,lit,shine]=ice?[indigo,jade,cyan,mint]:['#45226d','#7e42db','#aa71ff','#f3c4ff'];
  shape(ink,x-w-2,y,c-w-1,v,a,b-2,c+w+1,v,x+w+2,y,x,y+4);
  shape(base,x-w,y,c-w,v,a,b,c+w,v,x+w,y,x,y+3);
  shape(mid,x-w,y,c-w,v,a,b,c,v+3,x+1,y+2);
  shape(lit,x-w,y,c-w,v,a,b,c-2,v,x-2,y);
  shape(shine,c-w,v,a,b,c,v+4);
  shape(lit,a,b,c+w,v,c,v+4);
  line(x-2,y-1,c-2,v+3,1,shine);line(c-w,v,a,b,1,ivory);
  if(h>23){star(c-w,v,shine);mote(c-w,v);glow(c,v,w*3,ice?'#0bd0ff53':'#be34ff5a')}
 }
 function cluster(x,y,large=1,ice=false){
  oval(x,y+1,round(21*large),6,ink);
  for(const [u,v,b,a] of [[-8,-15,25,6],[7,14,31,6],[0,1,44,9],[-9,-5,15,5],[6,9,19,5]])
   quartz(x+u*large,y+4*(b<22),round(a*large),round(b*large),v*large,ice);
  r(x-10,y+6,23,1,ice?jade:dark)
 }
 function chain(x,top,len,col=denim){
  for(let y=top;y<top+len;y+=10){
   r(x-2,y,5,7,ink);r(x-1,y,3,6,col);r(x,y+1,1,4,ink);
   r(x-1,y+4,3,8,ink);r(x,y+5,1,5,col)
  }
 }
 function cliff(x,y,len,col=indigo){
  const a=5+n(12),b=n(15)+9;
  shape(ink,x-a,y-b,x+a,y-b,x+a,y+len-b,x,y+len,x-a,y+len-7);
  shape(col,x-a+1,y-b,x+a-2,y-b,x+a-2,y+len-b,x,y+len-3,x-a+1,y+len-8);
  shape(navy,x,y-b,x+a-2,y-b,x+a-2,y+len-b,x,y+len-3);
  line(x-a+1,y+1,x,y+len-3,1,navy);
  if(n(3)===0)line(x-a+2,y+len*.4,x-a+2,y+len-12,1,denim)
 }
 function water(y,lava){
  const colours=lava?['#7f1c45','#a02142','#de3041','#f95233','#ff8f31','#ffca44','#fff49c']:
   ['#152954','#144473','#14588d','#15719f','#148eb0','#14adbc','#43e5e0'];
  for(let j=y;j<h;j++)for(let x=0;x<w;x++){
   const amplitude=sin(j*.46+sin(x*.06+j*.13))*cos(x*.127+j*.57);
   const wave=sin(2.8*sin(x*.017+j*.054)+j*.36+x*.03)+amplitude*.8;
   const k=2.2+1.3*sin(x*.036+1.5*sin(j*.03))+wave+1.2*cos(j*.076);
   const tone=colours[min(5,max(0,round(k)))];
   pixels[j*w+x]=pal[tone]??color(tone)
  }
  for(let i=0;i<700;i++){
   const u=n(w),v=y+n(h-y);r(u,v,1+n(10),1,pick(colours));
   if(i%11===0){r(u,v,3,1,colours[6]);r(u+5,v+1,2,1,colours[5]);mote(u,v)}
  }
 }
 function cascade(x,y,a,b,lava=false){
  const colors=lava?['#bf3144','#ff6734','#ffb433','#ffde56','#fffaad']:['#1a5a9a','#128db7','#20c7d7','#58edfa','#b3ffff'];
  for(let j=0;j<4;j++)arc(x,y+b,a*1.35+6*j,4+j*3,0,tau,1,colors[j===0?4:2]);
  for(let i=-a;i<=a;i++){
   const shade=(i===-a||i===a)?3:n(4);
   const u=i+x;r(u,y,1,b,colors[shade]);r(u,y,1,n(b*.55),colors[max(0,shade-1)]);
   r(u,y+b*.28+n(b*.56),1,n(b*.16),colors[min(4,shade+1)]);
   if(i%4===0){const v=y+b+rng()*4;oval(u,v,6,4,colors[3]);oval(u,v-3,5,3,colors[4])}
  }
  for(let i=0;i<42;i++){
   const a1=x-a-5+n(2*a+11),b1=y+b-n(21);r(a1,b1,1+n(2),1+n(2),colors[4]);
   if(i%7===0)mote(a1,b1)
  }
  glow(x,y+b,55,lava?'#ff61116f':'#16ddee8a')
 }
 function floorTiles(x,y,a,b,warm=false){
  const pal=warm?['#995050','#904454','#975051','#a55249']:['#556995','#596d99','#4c6290','#537297'];
  const edge=warm?clay:'#7993b7',shade=warm?plum:indigo;
  r(x,y,a,b,coal);
  for(let j=y;j<y+b;j+=16)for(let i=x;i<x+a;i+=16){
   const u=min(16,x+a-i),v=min(16,y+b-j);
   r(i,j,u-1,v-1,shade);r(i,j,u-1,v-3,pick(pal));r(i,j,u-1,1,edge);r(i,j,1,v-3,edge);
   if(n(6)===0&&v===16&&u===16){
    r(i+6,j+6,4,3,shade);r(i+4,j+7,7,1,shade);r(i+5,j+6,3,1,edge)
   }
  }
 }
 function lip(x,y,a){
  rect(x,y,a,8,oxide,amber,plum);r(x+1,y+1,a-2,2,gold);r(x+1,y+4,a-2,1,clay);
  for(let i=x+4;i<x+a-2;i+=16)rivet(i,y+4)
 }
 function bridgeBase(x,y,a,b){
  const z=y+b;
  for(let j=1;j<=4;j++)r(x+8*j,z+4*j,a-16*j,7,ink);
  for(let s of [-1,1]){
   const u=s<0?x+10:x+a-24;
   line(u,z+34,u-s*33,z,5,ink);line(u+1,z+34,u-s*33+1,z,2,oxide);
   rect(u-1,z,15,44,navy,indigo,coal);r(u+2,z+2,1,37,clay);
   for(let i=0;i<3;i++)rect(u-3,z+i*18,20,6,indigo,steel,navy);
   oval(u+6,z+45,14,2,jade)
  }
  rect(x,y,a,b+11);lip(x,z,a);r(x+1,z+8,a-2,2,coal);
  for(let i=x+3;i<x+a-6;i+=8)r(i,z+7,3,4,oxide);
 }
 function platform(tx,ty,tw,th){
  const x=tx*16,y=ty*16,a=tw*16,b=th*16;
  bridgeBase(x-4,y-3,a+8,b+4);
  for(let j=0;j<tw*2-1;j++){
   const t=n(20);if(t<8)cliff(x+8+j*8,y+b+24,6+t*2)
  }
  for(let left of [x-7,x+a-2]){
   rect(left,y-2,9,b+8,oxide,amber,plum);r(left+3,y,2,b,amber);
   for(let i=0;i<b;i+=16)rivet(left+4,y+5+i)
  }
  floorTiles(x,y,a,b);lip(x-5,y+b,a+10);
  for(let i=0;i<tw;i++)if(n(4)===1){
   const u=x+i*16;turf(u,y+b-3,12);vine(u+6,y+b,9+n(19))
  }
 }
 function traverse(tx,ty,tw,th){
  for(let j=0;j<th;j++)for(let i=0;i<tw;i++)blocked.delete((tx+i)+','+(ty+j))
 }
 function tracks(u,v,len,horizontal=false,lit=false){
  function bar(x,y,a,b,col){
   if(horizontal)r(u+y,v+x,b,a,col);
   else r(u+x,v+y,a,b,col)
  }
  bar(-15,0,31,len,coal);bar(-14,0,29,len,plum);
  for(let j=0;j+6<=len;j+=8){
   bar(-14,j,29,6,ink);bar(-13,j,27,4,oxide);bar(-13,j,27,1,amber);
   bar(-7,j+2,15,1,clay);if(lit)bar(-3,j+1,7,2,mint)
  }
  for(let s of [-1,1]){
   const i=s*9;
   bar(i-2,0,5,len,ink);bar(i-1,0,3,len,steel);bar(i-1,0,1,len,lit?mint:ivory);
   bar(i+1,0,1,len,lit?jade:denim);
   for(let j=0;j<len;j+=16)bar(i-2,j,4,1,navy)
  }
 }
 function switchPlate(x,y,a=29,b=21,turn=false){
  for(let [j,c] of [[0,ink],[1,oxide],[3,amber],[5,gold],[6,coal],[8,navy],[10,denim],[12,indigo]])
   oval(x,y,a-j,b-round(j*.75),c);
  for(let i=0;i<12;i++)rivet(x+cos(i*tau/12)*(a-4),y+sin(i*tau/12)*(b-3));
  if(turn){
   for(let sign of [-1,1]){
    const r0=sign*8;
    for(let [offset,c] of [[0,ink],[-1,denim],[-2,silver],[-3,ivory]])line(x-13+r0*.5,y-9-r0+offset,x+13+r0*.5,y+9-r0+offset,2,c)
   }
  }else{
   for(let s of [-1,1]){
    r(x+s*9-2,y-b+6,5,2*b-11,ink);r(x+s*9-1,y-b+6,3,2*b-11,steel);r(x+s*9-1,y-b+6,1,2*b-11,ivory)
   }
  }
  gem(x,y,5,6,turn?gold:mint)
 }
 function signal(x,y,col){
  const post=col===mint;
  rect(x-6,y-36,13,38,denim,steel,navy);rect(x-10,y-12,21,12,navy,denim,coal);
  rect(x-10,y-43,21,32,ink,gold,oxide);
  for(let j=0;j<2;j++){
   const glowCol=j===0?cherry:mint,v=y-34+j*13,on=j===Number(post);
   oval(x,v,6,6,coal);oval(x,v,5,5,on?glowCol:plum);
   if(on){oval(x-1,v-1,3,3,j===0?'#ff8881':cyan);r(x-3,v-2,3,2,ivory);glow(x,v,20,j===0?'#ff311575':'#39ffee74');mote(x,v)}
  }
 }
 function consoleAt(x,y,k){
  const lit=k===0&&linked;
  if(lit){
   for(let s of [-1,1]){signal(x+s*34,y,mint);lamp(x+s*34,y-48,false,false)}
   return
  }
  const c=[gold,cyan,lilac][k];
  oval(x,y-1,38,5,coal);rect(x-30,y-32,61,31,indigo,steel,navy);
  rect(x-29,y-40,59,19,navy,silver,coal);
  rect(x-24,y-36,49,11,coal,plum,ink);
  for(let sign of [-1,1]){
   const a=x+sign*25;
   rect(a-6,y-39,13,36,oxide,amber,plum);
   for(let i=1;i<=3;i++)rivet(a,y-7*i);
   lamp(a,y-38,false,k!==1);
   r(x+sign*14-3,y-17,7,5,ink);r(x+sign*14-2,y-16,5,2,c)
  }
  gear(x,y-25,19);
  oval(x,y-25,10,10,ink);gem(x,y-25,7,8,c);glow(x,y-25,20,k===2?'#b06aff8a':'#35f4f577');
  rect(x-19,y-8,39,8,clay,gold,oxide);
  for(let i=0;i<4;i++)r(x-15+i*8,y-6,6,3,i===k?c:ink)
 }
 function tunnelMouth(x,y){
  const a=linked?mint:cherry;
  rect(x-79,y-46,159,56,indigo,steel,navy);
  for(let j=0;j<4;j++)for(let i=0;i<16;i++)rect(x-78+i*10,y-41+j*11,9,11,navy,denim,coal);
  for(const [rad,c] of [[57,ink],[55,plum],[51,oxide],[48,amber],[44,gold],[42,clay],[39,coal],[37,ink]]){
   oval(x,y-37,rad,rad,c);r(x-rad,y-37,rad*2+1,38,c)
  }
  for(let j=0;j<15;j++){
   const t=PI*j/14;line(x+39*cos(t),y-37-39*sin(t),x+54*cos(t),y-37-54*sin(t),2,ink);
   rivet(x+47*cos(t+.11),y-37-47*sin(t+.11))
  }
  for(let j=1;j<4;j++)arc(x,y-35,36-j*6,32-j*6,PI,PI,2,j===1?plum:coal);
  for(let s of [-1,1]){
   const u=x+s*56;
   rect(u-10,y-54,21,54,denim,silver,indigo);
   rect(u-13,y-6,27,9,oxide,amber,plum);
   lamp(u,y-28,true, !linked);
   turf(u-15,y-65,32);vine(u+8,y-62,28);
   signal(x+s*34,y,a);
   line(x+4*s,y-38,x+s*10,y+3,3,steel)
  }
  if(!linked){
   for(let j=0;j<4;j++)lip(x-26,y-37+j*9,53);gem(x,y-20,7,10,cherry)
  }else for(let j=0;j<3;j++){
   const v=y-31+9*j;
   line(x-6,v+3,x,v,2,mint);line(x,v,x+6,v+3,2,mint)
  }
  gear(x,y-80,15);gem(x,y-80,5,7,a);glow(x,y-79,30,linked?'#33ebed85':'#ff4d3870')
 }
 function cavern(){
  r(0,0,w,h,ink);
  for(let j=0;j<14;j++)r(0,j*14,w,15,[coal,ebony,navy,indigo,denim][min(4,floor(j/3))]);
  for(let j=0;j<82;j++){
   const x=n(w),y=70+n(60),a=5+n(14);
   shape(pick([navy,indigo]),x-a,170,x,y-a*2,x+a,170)
  }
  for(let j=0;j<7;j++){
   const x=j*104;
   rect(x-9,63,19,105,navy,indigo,ink);
   arc(x+52,123,50,44,PI,PI,9,navy);arc(x+52,123,50,44,PI,PI,1,denim)
  }
  for(let x=0;x<w;x+=14)r(x,52,2,12,indigo);
  r(0,52,w,2,indigo);r(0,61,w,12,navy);r(0,62,w,2,denim);
  for(let x=0;x<w;x+=16)r(x,68,4,1,steel);
  for(let i=0;i<256;i++)r(n(w),n(126),1,2,pick([aqua,denim,lilac]));
  water(143,false);
  for(let s of [-1,1]){
   const u=X+s*172;
   for(let i=0;i<5;i++)cliff(u-24+i*12,43,110);
   for(let i=0;i<3;i++)cascade(u-22+i*20,27+i*15,9,116-i*13);
   for(let i=0;i<8;i++)quartz(u-12+i*10,40,6,22+n(26),5,true);
   for(let i=0;i<8;i++)cliff(u+126*s+n(56)-28,25,150+n(26));
   for(let j=0;j<3;j++)cluster(u+s*(105+j*14),126+j*12,.87+j*.2);
   for(let j=0;j<4;j++)vine(u+s*(106+j*12),119+j*8,19+n(30));
   const cx=u+s*115;cascade(cx,140,6,54);
   cluster(u-s*84,137,1.15,true);
   for(let i=0;i<2;i++)glow(u+i*36,135,83,'#0269ad42')
  }
  for(let i=0;i<64;i++)cliff(i*11,-2,9+n(38),pick([ink,coal,navy]));
  for(let i=0;i<23;i++)vine(n(w),2,22+n(46));
  for(let i=0;i<6;i++){
   const x=[73,200,232,390,446,561][i],y=56+n(74);
   chain(x,-2,y-12);lamp(x,y,true)
  }
  for(let j=0;j<270;j++){
   const x=n(w),y=n(h);if(j%14===0)star(x,y,mint);else r(x,y,1,1,ivory)
  }
  for(let i=0;i<65;i++)mote(n(w),n(h));
 }
 function bridgeY(){
  for(let s of [-1,1]){
   const x=X+s*27;
   for(let v=126;v<240;v+=26){
    line(x,v+2,x+s*6,v+27,4,ink);line(x,v+2,x+s*6,v+27,2,clay);
    line(x+s*6,v+2,x,v+27,4,ink);line(x+s*6,v+2,x,v+27,2,amber)
   }
   rect(x-2,118,7,136,oxide,gold,plum);
   for(let v=130;v<253;v+=29)rivet(x+1,v)
  }
  floorTiles(X-24,126,48,126);tracks(X,109,188,false,true);
  for(let s of [-1,1]){
   for(let y=136;y<242;y+=44)lamp(X+s*25,y,false,false)
  }
 }
 function tunnel(){
  cavern();
  platform(15,6,9,2);tunnelMouth(X,100);
  if(linked)traverse(15,6,9,2);
  for(const side of [-1,1]){
   const tx=19+side*12,x=tx*16+8;
   // Detached low viaducts run out into the quarry walls.
   const start=side===1?x+58:0;
   bridgeBase(start,314,63,46);tracks(start,338,63,true);
   r(start,312,63,4,ink);r(start,314,63,1,amber);
   rect(x-58,158,116,86,navy,denim,ink);
   for(let i=-2;i<=2;i++){
    const u=x+i*22;
    rect(u-9,161,19,71,indigo,denim,coal);
    rect(u-7,168,15,45,ink,oxide,coal);
    for(let j=0;j<4;j++){r(u-5,172+j*9,10,7,j>1?clay:amber);r(u,172+j*9,1,7,coal)}
   }
   for(let s of [-1,1]){
    rect(x-55,199+s*17,111,9,oxide,amber,plum);
    r(x-51,201+s*17,102,1,gold);
    rect(x+s*53-7,149,15,92,indigo,steel,coal);
    for(let j=0;j<9;j++)rivet(x+s*53,157+9*j);
    lamp(x+s*54,191,true)
   }
   shape(ink,x-68,151,x-46,132,x+42,132,x+68,151,x+68,164,x-68,164);
   for(let i=0;i<17;i++){
    const a=43+i;r(x-a,134+i,2*a+1,1,i%4===3?root:jade);
    for(let j=-5;j<=5;j++)r(x+j*a*.18,134+i,2,1,i%4===3?jade:aqua)
   }
   lip(x-66,152,132);gear(x,149,19);gem(x,149,6,9,side<0?cyan:lilac);
   for(let i=0;i<8;i++){
    const u=x+(i>3?-44:23)+n(23);
    turf(u-6,152,12);vine(u,156,n(30)+7)
   }
   platform(tx-4,15,9,11);traverse(tx-4,16,9,10);
   tracks(x,248,116);consoleAt(x,247,side<0?1:2);
   for(let s of [-1,1]){
    const u=x+s*52;cluster(u,249,.83,s===side);turf(u-15,249,28);
    cluster(u,409,.68,s!==side);turf(u-14,410,29);vine(u,414,15+n(19))
   }
   for(let j=0;j<3;j++){
    const u=x+side*94,v=234+j*30;
    cluster(u,v,.64+j*.17);r(u-6,v+7,17,1,cyan)
   }
   for(let s of [-1,1])for(let j=0;j<2;j++){
    const u=x+side*(82+n(36)),v=437+j*34;
    arc(u,v,20,5,0,tau,1,aqua);cluster(u,v,1+n(3)*.21,s>0)
   }
   glow(x,156,67,'#fea71838')
  }
  platform(15,16,9,12);platform(17,27,5,3);traverse(15,18,9,10);traverse(17,27,5,3);
  for(let s of [-1,1]){
   const x=X+s*52;cluster(x,278,.97,s<0);turf(x-17,279,31);
   cluster(x,433,.78);turf(x-13,436,26);vine(x,443,17);
   for(let i=0;i<2;i++){
    const a=X+s*(101+n(22)),b=429+46*i;
    cluster(a,b,1.2+i*.34,i===1);
    glow(a,b-21,68,'#7522ca55')
   }
  }
  for(let start of [192,384]){
   bridgeBase(start-6,318,92,49);traverse(start/16,20,5,3);
   for(let y of [313,366]){
    r(start-7,y,96,2,ink);r(start-7,y,96,1,gold);
    for(let j=0;j<9;j++){
     rect(start-6+j*11,y-2,4,10,oxide,gold,plum)
    }
    r(start-7,y+5,96,2,ink);r(start-7,y+5,96,1,amber);
    for(let a of [start-3,start+83])lamp(a,y)
   }
  }
  tracks(121,344,383,true);
  tracks(X,275,234);
  if(linked){bridgeY();traverse(18,8,3,10);traverse(17,16,5,2)}
  else{r(X-39,258,79,5,ink);lip(X-40,255,80)}
  consoleAt(X,279,0);
  for(let x of [120,504])switchPlate(x,344,29,23,true);
  switchPlate(X,344,38,30,!linked);
  // The southern platform has a pair of buffers and a striped ramp.
  for(let s of [-1,1]){
   rect(X+s*31-4,447,9,31,navy,denim,coal);
   for(let i=0;i<4;i++)rect(X+s*31-4,449+i*8,9,4,amber,gold,oxide);
   lamp(X+s*31,448,true)
  }
  for(let j=0;j<2;j++){
   line(X-6,455+9*j,X,460+9*j,2,honey);line(X,460+9*j,X+6,455+9*j,2,honey)
  }
  // Preserve the unoccupied platform for the pickup.
  for(let x=29;x<=31;x++)blocked.add(x+',23')
 }
 function toolbox(){
  toolPatch=tileCanvas(44,38);
  toolPatch.getContext('2d').drawImage(cv,467,350,44,38,0,0,44,38);
  const x=488,y=381;
  oval(x,y,19,5,coal);rect(x-8,y-26,17,11,amber,honey,oxide);
  r(x-4,y-22,9,5,indigo);rect(x-16,y-18,33,19,amber,gold,oxide);
  rect(x-17,y-19,35,9,gold,honey,clay);
  for(let s of [-1,1]){
   rect(x+s*10-2,y-17,5,17,oxide,amber,plum);
   rivet(x+s*10,y-6)
  }
  rect(x-3,y-14,7,8,silver,ivory,denim);r(x-1,y-12,3,2,navy);
  star(x-10,y-22);star(x+17,y-18)
 }
 function forge(){
  const sun=86;
  r(0,0,w,h,ink);
  for(let x=0;x<w;x+=22){
   const k=n(4);
   rect(x,0,22,185,k?coal:dark,plum,ink);
   rect(x+4,-4,14,186,plum,oxide,coal);r(x+10,5,2,157,k===1?clay:dark)
  }
  for(let i=0;i<14;i++){
   const x=n(w),y=n(119),d=7+n(24);gear(x,y,d,2)
  }
  water(157,true);
  for(let s of [-1,1]){
   const u=X+s*137;
   rect(u-43,-7,87,168,navy,plum,coal);
   for(let i=0;i<3;i++){
    const x=u-24+i*24;
    rect(x-10,-1,21,164,oxide,clay,plum);r(x-6,2,3,156,amber);r(x+3,2,4,156,plum)
   }
   for(let i=0;i<4;i++)lip(u-42,8+i*37,84);
   gear(u+s*8,51,33);gear(u-s*25,19,15,1);
   rect(u-34,109,69,45,oxide,amber,plum);rect(u-25,118,51,35,ink,clay,plum);
   cascade(u,128,19,74,true);glow(u,162,60,'#ff681a93');
   for(let sign of [-1,1]){
    const x=u+sign*30;chain(x,-6,225,amber);gear(x,214,9,1)
   }
   for(let j=0;j<62;j++){
    const a=u-52+n(104),b=49+n(169);
    r(a,b,1,1+n(3),honey);if(j%3===0)mote(a,b)
   }
  }
  gear(X,sun,76);
  for(const [a,k] of [[65,ink],[63,oxide],[61,amber],[60,honey],[58,ink],[57,navy],[50,ink],[47,plum],[46,dark],[45,coal]])oval(X,sun,a,a,k);
  for(let i=0;i<60;i++){
   const t=i*tau/60,u=cos(t),v=sin(t),a=i%5===0?49:53;
   line(X+u*a,sun+v*a,X+u*56,sun+v*56,i%5===0?2:1,i%5===0?honey:gold);
   if(i%5===0)gem(X+u*66,sun+v*66,4,5,i%10===0?mint:gold)
  }
  for(let t of [3.73,5.4]){
   const x=X+cos(t)*49,y=sun+sin(t)*49;
   line(X-2,sun-2,x-2,y-2,5,oxide);line(X-1,sun-1,x-1,y-1,3,gold);line(X,sun,x,y,1,honey)
  }
  gear(X,sun,13);glow(X,sun,118,'#e3451636');
  for(let j=0;j<4;j++){
   const a=82+j*8;lip(X-a,109+6*j,a*2)
  }
  for(let s of [-1,1]){
   const x=X+s*87;rect(x-10,6,21,127,indigo,steel,navy);
   rect(x-6,8,13,121,oxide,gold,plum);r(x-3,14,3,111,amber);
   for(let i=0;i<6;i++)lip(x-13,14+i*20,27);
   lamp(x,102,true,false)
  }
  platform(5,8,13,7);traverse(5,9,13,6);
  platform(7,15,9,3);traverse(7,15,9,3);
  floorTiles(X-72,208,144,80);
  tracks(X,195,157);traverse(10,18,3,3);
  floorTiles(X-24,278,48,58);tracks(X,276,76);
  for(let s of [-1,1]){
   const x=X+s*97;
   rect(x-12,127,25,115,oxide,amber,plum);
   for(let j=0;j<4;j++)lip(x-14,130+j*32,29);
   for(let y of [149,232]){gear(x,y,13,1);lamp(x,y-6,true)}
   const u=X+s*66;lamp(u,279,true,false);
   rect(X+s*29-3,289,7,47,oxide,gold,plum);lamp(X+s*29,333);
   gear(X+s*98,291,26);gear(X+s*132,264,18,1);
   gear(X+s*157,308,32,2)
  }
  for(let j=9;j<=14;j++){blocked.add('5,'+j);blocked.add('17,'+j)}
  for(let i of [6,16])blocked.add(i+',9');
  for(let j=0;j<4;j++){
   const a=73-j*4;oval(X,139,a,17-j*3,[ink,oxide,amber,navy][j])
  }
  switchPlate(X,208,56,32,false);
  for(let s of [-1,1])for(let v of [-1,1]){
   const x=X+s*43,y=208+v*21;
   gem(x,y,5,7,cyan);glow(x,y,17,'#28dcef56')
  }
  for(let j=0;j<2;j++){
   line(X-6,307+9*j,X,312+9*j,2,honey);line(X,312+9*j,X+6,307+9*j,2,honey)
  }
 }
 for(let i=0;i<W;i++)for(let j=0;j<H;j++)blocked.add(i+','+j);
 if(hall)forge();else tunnel();
 ctx.putImageData(data,0,0);ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [x,y,a,col] of lights){
  const grad=ctx.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,col);grad.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=grad;ctx.fillRect(x-a,y-a,a*2,a*2)
 }
 ctx.restore();
 if(!hall){
  toolbox();
  ctx.putImageData(data,0,0,467,350,44,38)
 }
 return {W,H,cv,blocked,surf,decor:[],toolPatch}
}
;

// ── forged.js ──
'use strict';
// Ironveil. Geometry is filled and outlined on the integer grid. Store each
// finished pose once, including its moving joints and capacitor filaments.
const {drawSteelarchon,drawFerravex,drawGearmantis}=(()=>{
 const colors={
  k:'100f22',n:'222138',v:'3b3a56',s:'595972',b:'85869f',m:'aaaec7',p:'d5daea',w:'eef1ff',W:'ffffff',
  x:'6b352f',a:'ac5c27',o:'e7952e',g:'ffc74d',y:'ffe583',Y:'fff7c4',
  t:'062452',d:'103d94',u:'005ed5',c:'00aaff',e:'22e9ff',f:'acffff',
  h:'530f31',r:'a60d33',R:'e41439',P:'ff4c57',q:'ffa8a8',
  i:'103536',l:'216244',L:'73a94f',j:'cded7e',z:'523445',B:'93533d'
 };
 const atlas=new Map(),palette={};
 for(const [key,hex] of Object.entries(colors)){
  const n=parseInt(hex,16);palette[key]=[n>>16,n>>8&255,n&255,255]
 }
 function sheet(w,h,model,frame,walk){
  const pixels=[],cv=tileCanvas(w,h),ctx=cv.getContext('2d');
  let dx=0,dy=0;
  const move=(x=0,y=0)=>{dx=x;dy=y};
  const dot=(k,x,y)=>{
   x=Math.round(x)+dx;y=Math.round(y)+dy;
   if(x>=0&&y>=0&&x<w&&y<h)pixels[x+y*w]=k
  };
  function line(k,...a){
   for(let i=2;i<a.length;i+=2){
    const x=a[i-2],y=a[i-1],u=a[i]-x,v=a[i+1]-y,n=Math.max(1,Math.abs(u),Math.abs(v));
    for(let j=0;j<=n;j++)dot(k,x+u*j/n,y+v*j/n)
   }
  }
  function fill(k,...a){
   const ys=a.filter((x,i)=>i%2),end=Math.max(...ys);
   for(let y=Math.min(...ys);y<end;y++){
    const at=[];
    for(let j=0;j<a.length;j+=2){
     const m=(j+2)%a.length;
     if((y<a[j+1])!==(y<a[m+1]))at.push(Math.round(a[j]+(a[m]-a[j])*(y-a[j+1])/(a[m+1]-a[j+1])))
    }
    at.sort((a,b)=>a-b);
    for(let i=0;i<at.length;i+=2)for(let x=at[i];x<=at[i+1];x++)dot(k,x,y)
   }
   line(k,...a,a[0],a[1])
  }
  function plate(k,...a){fill(k,...a);line('k',...a,a[0],a[1])}
  function stamp(x,y,...rows){
   rows.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')dot(row[i],x+i,y+j)})
  }
  model({move,dot,line,fill,plate,stamp},frame,walk);
  const img=ctx.createImageData(w,h);
  for(let i=0;i<w*h;i++){
   if(pixels[i])img.data.set(palette[pixels[i]],i*4);
   else if(pixels[i-1]||pixels[i+1]||pixels[i-w]||pixels[i+w])img.data.set(palette.k,i*4)
  }
  ctx.putImageData(img,0,0);
  return cv
 }
 function paint(c,x,y,w,h,model,frame,walk=0,flip=false){
  const key=h*1000+frame*10+walk;
  if(!atlas.has(key))atlas.set(key,sheet(w,h,model,frame,walk));
  c.save();c.imageSmoothingEnabled=false;
  c.translate(Math.round(x),Math.round(y));
  if(flip)c.scale(-1,1);
  if(model!==archon){const previous=c.fillStyle;
   c.fillStyle='#15112e67';c.fillRect(-10,-2,20,3);c.fillStyle=previous
  }
  c.drawImage(atlas.get(key),-w/2,1-h);
  c.restore()
 }
 const sin=(frame,n=32)=>Math.sin(frame*Math.PI*2/n);
 const beat=(frame,amplitude,n)=>Math.round(amplitude*sin(frame,n));
 function archon({move,dot,line,fill,plate,stamp},frame){
  const x=beat(frame+7,1),y=beat(frame,2),throb=sin(frame,16);
  const coolant=throb>.54?'e':throb<-.52?'u':'c',arc=throb>.42?'W':'f';
  // Boots remain planted while the knees flex and the breastplate rises.
  plate('s',24,62,38+x,57+y,32,75,28,79,34,82,36,86,19,86,16,81);
  fill('n',24,71,32,68,29,80,22,82);
  plate('m',22,66,30+x,62+y,37,71,35,76,32,73,21,78);
  fill('p',23,73,26,68,29,67,32,71);
  plate('m',14,81,21,76,21,78,27,75,30,82,27,87,17,87);
  fill('w',16,81,21,77,21,79,26,76,23,82);
  fill('s',15,82,21,81,25,83,26,86,18,85);
  plate('s',51+x,55+y,62+x,55+y,75,67,87,82,79,86,67,73,58,69);
  fill('n',55+x,57+y,63+x,57+y,70,70,60,65);
  plate('m',60,69,65,69,68,62,77,68,78,75,75,72,71,74,71,81,66,76,60,74);
  fill('p',61,70,66,70,68,64,70,71,68,75,61,73);
  line('o',70,79,68,74,70,71,73,70,78,74);
  line('y',68,74,69,71,72,70,74,70);
  plate('s',66,84,73,77,81,78,81,76,89,82,88,86,73,90,65,89);
  plate('m',69,90,70,83,74,77,81,78,81,76,89,82,87,85,78,83,73,90);
  fill('w',71,85,74,78,84,81,86,83,77,81,73,83);
  line('p',66,88,68,85);
  function talon(u,v,hand){
   plate('o',u,v,u+hand*2,v-5,u+hand*6,v-7,u+hand*8,v-4,u+hand*8,v);
   fill('g',u+hand,v-1,u+hand*3,v-5,u+hand*6,v-6,u+hand*5,v-3);
   line('Y',u+hand,v-2,u+hand*3,v-5,u+hand*5,v-6)
  }
  talon(10,87,1);talon(14,88,1);talon(18,88,1);
  talon(94,89,-1);talon(88,90,-1);talon(82,90,-1);
  // Waist, segmented back and far arm.
  move(x,y);
  plate('v',20,44,24,35,31,34,34,27,40,26,49,39,49,54,40,53,33,44,29,47);
  fill('m',24,41,26,36,29,38,26,42);
  plate('s',28,36,29,29,37,25,45,26,37,33,33,32);
  fill('p',29,34,31,30,36,28,32,31);
  plate('s',29,27,40,17,57,18,69,30,59,48,64,59,53,66,39,65,31,60,35,48);
  fill('n',38,32,52,20,64,32,57,47,60,55,43,61,36,52);
  line('b',54,37,49,42,54,46,60,42);
  line('b',51,49,55,52,60,48);
  plate('m',35,48,38,54,32,61,28,69,26,64,21,65,25,58);
  fill('p',22,64,29,56,33,54,28,62);
  line('w',23,62,27,58,32,55);
  line('g',22,65,25,63,27,64,28,68,31,63);
  plate('b',54,46,66,53,63,56,64,66,60,65,57,69,52,62);
  fill('p',55,50,55,56,58,62,63,64,62,59);
  fill('w',55,51,56,57,59,60);
  line('g',55,64,57,68,60,65,63,65);
  plate('b',40,44,41,57,40,71,37,68,37,58,35,52,31,55,34,50);
  line('w',39,50,38,58,38,65);
  plate('b',47,54,54,48,54,52,51,56,51,68,48,72);
  line('p',48,57,49,54,53,50);
  // Shared knuckle stamp. The fingers bend round dark cuffs.
  function fist(X,Y){
   stamp(X,Y,'....kkkkkk....','..kkppppmbk...','.kwpwmmmmmbk..',
    'kwmmkvvvvpmbk.','kpbkkpppkmbbk.','kbvkmmbbkbssk.',
    'kvkkbbsvkssvk.','kpkknkkknsvvk.','kmmkwppbkvvnk.',
    'kbbkmbbskvnk..','.kvkssvvknk...','..kknkkknk....',
    '...kmmmbkk....','....kbbsk.....','.....kkk......')
  }
  // Smaller shield, moving on the counter-beat.
  move(x,beat(frame-4,2));
  plate('m',6,50,10,40,17,33,22,32,20,36,26,39,30,45,25,58,16,64,13,72,9,65);
  fill('d',7,51,12,40,19,34,19,37,24,39,20,51,13,64,9,62);
  fill('u',9,48,13,41,18,37,21,41,17,44,12,61,9,59);
  line(coolant,10,51,12,44,16,40,18,39);
  const bend=beat(frame,1,8);
  line(arc,9,52,15,45,17+bend,45,18,41,21,40);
  line('e',13,50,10+bend,55,13,58,13,63);
  line('y',19,37,24,39);
  plate('g',6,52,12,41,10,49,14,48,18,50,13,51,9,55,8,61);
  line('Y',7,52,9,49,9,53);
  dot('c',8,51);
  plate('b',12,57,15,48,20,44,25,42,24,47,29,50,32,49,28,56,24,60,19,58,15,65);
  fill('w',16,50,21,45,24,44,21,49);
  line('p',20,49,24,51,28,49);
  line('p',9,64,13,66,14,68);
  fist(11,50);
  move(x,y);
  // Crown of the carapace.
  plate('b',24,24,39,19,48,16,58,15,67,17,78,22,69,30,57,30,42,36,37,31);
  fill('p',39,28,45,21,54,17,61,16,69,18,59,18,51,21,48,25);
  fill('w',43,26,51,20,56,19,63,20,60,22,54,21,48,23);
  line('w',47,17,57,16,63,16);
  plate('m',45,37,49,30,56,25,62,25,64,31,57,30,53,30,48,33);
  fill('w',48,33,52,28,56,27,61,28,52,30);
  plate('g',39,31,44,27,49,25,54,24,60,24,65,21,73,20,79,22,71,22,63,25,61,28,55,27,48,28,42,33,40,37);
  line('Y',42,30,49,26,55,25,59,25);
  line('o',63,24,69,21,75,21);
  // Long gold-capped horn and visor. The brow dips on exhalation.
  move(x+beat(frame-2,1),y+beat(frame+1,1,16));
  plate('m',19,22,28,15,36,12,43,11,37,17,45,18,40,22,35,24,40,29,34,28,28,26,25,30,23,34,22,31,25,27,20,28,18,25);
  fill('w',25,21,31,15,41,12,35,15,31,19);
  line('p',32,19,37,18,41,18);
  plate('s',27,25,33,24,39,26,43,31,39,34,36,29,33,28,35,32);
  fill('p',29,25,34,25,39,27,40,29,35,27);
  fill('n',20,26,27,25,30,28,26,27,23,32,23,30,25,29);
  dot(arc,24,30);
  plate('p',17,25,26,21,33,20,39,20,32,23,28,26,21,28);
  line('W',22,24,30,21,35,21);
  stamp(22,24,'..knntk','.kdcefk','..kffk.','...kk..');
  line('m',29,24,27,27,28,29,24,34,23,32);
  line('p',27,27,31,28,33,30);
  line('w',26,31,24,33);
  dot('e',24,30);
  if(frame===23)line('v',22,26,28,24);
  plate('g',15,26,19,22,21,22,23,17,32,11,38,8,31,14,28,19,25,21,22,25);
  line('Y',17,25,20,23,23,23);
  fill('u',22,21,24,17,29,14,27,18);
  line('e',23,20,24,18,28,15);
  line('Y',28,16,32,12,36,10);
  line('o',24,22,27,20,30,15);
  // Gold-trimmed thorax and the three exposed capacitors.
  move(x,y);
  plate('g',32,26,36,27,40,30,42,35,45,34,50,40,46,42,40,41,38,35,37,30);
  line('Y',36,28,39,31,41,35);
  plate('b',33,37,39,40,42,45,40,49,35,44,32,42);
  line('p',34,39,38,41,39,43);
  plate('a',39,41,42,37,45,36,49,40,48,52,45,57,41,52);
  fill('d',41,41,44,38,47,41,47,52,42,52);
  fill('u',42,41,44,39,46,42,46,51,42,51);
  for(let i=0;i<3;i++){
   const Y=41+i*5;
   line(coolant,43,Y-1,43,Y+2);
   line(arc,44,Y-1,44,Y+2);
   line('g',41,Y+2,43,Y+1,46,Y+1,47,Y+2);
   dot('Y',44,Y+1)
  }
  plate('g',40,54,43,56,44,52,48,56,48,66,44,77,40,65);
  fill('a',44,57,47,60,47,67,44,71);
  fill('u',41,61,44,57,47,62,47,65,44,68,41,65);
  line('e',42,64,43,59,46,62,46,65);
  line('Y',44,54,44,73);line('w',41,57,41,60);
  // The near arm is raised at the elbow. Shoulder, shield and fist
  // translate together with the rotation of the upper hinge.
  move(x+beat(frame,1),beat(frame+4,3));
  plate('s',57,47,59,36,64,29,71,24,79,23,86,26,94,33,99,44,100,53,98,61,88,75,86,69,80,65,73,62,74,58,65,54);
  fill('b',87,73,88,57,95,49,99,51,98,57,95,64);
  fill('m',87,72,91,60,96,54,98,53,96,61);
  fill('p',90,65,93,54,97,49,98,52,94,59);
  fill('d',60,45,65,33,72,26,79,24,87,28,93,34,98,45,95,53,90,60,81,55,76,43,69,40);
  fill('u',62,44,66,33,72,27,78,25,86,30,92,36,97,45,92,54,90,57,82,53,77,41,69,38);
  fill(coolant,66,37,70,30,77,26,81,30,77,33,84,37,87,44,83,49,78,41,72,37);
  fill(coolant,89,37,95,41,96,46,91,54,88,51);
  line(arc,72,26,76,29,79,29+bend,82,32,80,35,84,38);
  line(arc,66,32,70,33+bend,75,32,78,36,81,36);
  line('f',65,36,69,37,71,40,76,39);
  line(arc,83,53,82,49,84+bend,46,84,42);
  line(arc,94,52,94,48+bend,91,46,88,49);
  line('f',96,44,93,41,93,39);
  plate('m',57,46,58,38,61,31,65,27,69,25,72,29,69,30,65,35,62,43);
  fill('w',58,43,60,35,64,31,67,31,63,35,61,41);
  line('p',62,31,66,28,69,27);
  plate('b',57,46,63,42,69,39,74,39,72,43,68,44,62,48,60,52);
  fill('w',58,46,66,41,73,40,70,42,64,43);
  plate('m',79,22,83,24,88,28,89,34,87,31,82,27,78,26);
  line('W',80,23,85,27,87,29);
  plate('m',92,31,96,36,99,44,96,40,92,36);
  line('w',93,33,96,38);
  plate('g',71,40,77,37,85,36,88,32,90,37,95,40,99,46,95,43,91,41,90,51,89,61,85,70,84,65,87,53,87,42,85,40,78,40,71,42);
  fill('o',88,43,89,53,87,63,85,67);
  line('Y',73,40,78,38,85,37,88,34);
  line('y',88,44,88,54,86,59);
  fill('d',86,37,88,34,90,38,88,42);
  line('e',87,37,88,35,89,38,88,40);
  dot('W',88,37);
  plate('m',72,43,78,40,81,41,85,55,78,58);
  fill('w',78,41,80,41,83,52,81,51);
  plate('s',73,62,77,56,83,52,88,55,85,67,80,64);
  fill('m',74,61,78,56,83,53,87,55,86,61,80,60);
  line('p',77,57,82,54,86,55);
  plate('b',65,53,68,46,75,42,80,46,81,53,76,59,68,58);
  fill('w',68,49,73,43,78,45,79,48,75,47);
  fill('s',76,50,80,48,80,53,76,57);
  fist(63,45);
  line('w',67,46,70,46);
  // A warm moving glint along the bevel of the near shield.
  const n=frame<16?frame:31-frame;
  const sx=73+n,sy=40-Math.round(n*.27);
  line('Y',sx-1,sy,sx+1,sy);
  if(frame<16)line('W',sx,sy-1,sx,sy+1)
 }
 function ferravex({move,dot,line,fill,plate,stamp},frame,walk){
  const lift=beat(frame,1,16),tilt=beat(frame+2,1,16),swing=[0,-2,0,2,0][walk];
  // Far legs reach forwards on the opposite step to the near pair.
  function limb(sx,sy,kx,ky,tx,ty,light){
   const s=light?'m':'s';
   line('n',sx,sy,kx,ky,tx,ty);
   line(s,sx,sy-1,kx,ky-1);
   line(light?'R':'r',kx,ky,tx,ty-1);
   dot(light?'g':'o',kx,ky-1);
   const dir=tx>kx?1:-1;
   line('s',tx,ty,tx+dir,ty-1,tx+dir*2,ty+1);
   dot(light?'w':'m',tx+dir,ty-1)
  }
  limb(16,11+lift,13,14,11-swing,18-(walk===2?2:0),false);
  limb(20,10+lift,23,14,26+swing,18-(walk===4?2:0),false);
  move(0,lift);
  stamp(11,6,'....ssskkssbb','..kvppbbskmvv','knsbssskksvv','nsbssnnvkkv','kkbvnkvksvk','.nmmbnsskv','..nsvskvk','...knkkk');
  // Glossy elytra.
  const flare=[4,5,6].includes(frame)?1:0;
  move(0,lift-flare);
  stamp(13,3,'...mpbkkkkk','..rRmpmrRRrr','.rRRhmpPPRRRr',
   'rRPrhnmpRPPPRr','rrrhnnmpRRRRRrr','grhkkkmmporrrrh',
   'ognkkkksbpgggrh','kognkk..kksmmpb','kagk.......knvsb');
  limb(13,10+flare,9,14,5+swing,19-lift-(walk===4?2:0),true);
  limb(17,10+flare,20,14,21-swing,20-lift-(walk===2?2:0),true);
  stamp(15,9,'.mpm','pwbmb','.pmsbk','..kvsog','....kRR','.....kR');
  // Long lance horn, white eye and bright red helm.
  move(0,lift+tilt);
  stamp(8,3,'.....rRRrr','...rRPPqRro','..rRPRRRoop','.rRRrrooopp',
   'kyyyyogpbmb','.kkknwpnnsb','...knwknnk','.knppbkn','..kRkk');
  fill('m',2,5,11,6,15,5,11,9,9,7);
  line('W',2,5,9,6,12,6);
  line('s',7,7,10,8,13,7);
  stamp(10,8,'..wk','.kRk','kWk');
  if(frame===11)line('n',11,10,13,8)
 }
 function gearmantis({move,dot,line,fill,plate,stamp},frame,walk){
  const lift=beat(frame,1,16),swing=[0,-1,0,1,0][walk];
  function leg(x,y,k,u,v,n,back){
   line('z',x,y,k,u,v,n);
   line(back?'l':'L',x,y-1,k,u-1);
   line(back?'B':'o',k,u-1,v,n-1);
   dot(back?'o':'y',k,u-1);
   const s=v>k?1:-1;
   line('g',v,n,v+s,n+1,v+2*s,n+1)
  }
  leg(16,16+lift,13,20,10-swing,24-(walk===2?2:0),true);
  leg(19,16+lift,24,21,26+swing,25-(walk===4?2:0),true);
  move(0,lift);
  // Abdomen and paired wing cases.
  stamp(11,10,'Lygv..','loyvk..','zLgykn','..ngokgg','..kwymglo',
   '..kpomoglyo','.vpYgLlggliok','..kmmpozlligo','...kmpmoBzlioo',
   '....kmpkgzBzzk','.....kmk..kkn');
  const flap=beat(frame,2,8);
  fill('g',17,14,23,15+flap,29,20+flap,20,18);
  line('Y',17,14,22,15+flap,28,19+flap);
  line('w',19,16,23,17+flap);
  leg(16,17,19,21,20-swing,26-lift-(walk===2?2:0),false);
  leg(15,17,9,19,6+swing,25-lift-(walk===4?2:0),false);
  stamp(14,15,'..gyl','..kolL','..kzgL','...kblj','....ogL','.....li');
  // Upper claws hinge around the gear. Each scythe has a serrated edge.
  function claw(x,y,front){
   stamp(x,y,'....ogoo','...gjgyo','..gLLog','..LLip','oljip',
    'gLimb','Llpm','Llm','ipm','im','ip','.m');
   if(front){
    dot('Y',x+5,y+1);dot('g',x+2,y+5);
    line('w',x+1,y+8,x+2,y+6,x+3,y+6)
   }
  }
  claw(2,9+beat(frame,1,16),false);
  stamp(11,7,'....zgzhg','...ogyyggg','..goBBaoxao','..gBgyygBgg',
   '.oghgyxghag','..gxYoygBgo','..agBBxBggo','...ogygygo','....o.gg');
  for(let j=0;j<4;j++){
   const a=(j+frame/16)*Math.PI/2;
   line('y',17,11,17+Math.round(Math.cos(a)*3),11+Math.round(Math.sin(a)*3));
   dot('g',17+Math.round(Math.cos(a)*5),11+Math.round(Math.sin(a)*5))
  }
  dot('x',17,11);
  line('z',16,12,12,15,10,14);line('g',15,12,12,14,10,13);
  // Head, mandibles and fine antennae.
  move(0,lift);
  line('g',7,7,9,4,12,3,14,3+beat(frame+2,1,16));
  line('o',6,7,6,5,8,3,10,2);
  stamp(5,6,'.....ggo','...gyLLli','..yoLig','gygpykga','gwRpmkgL','kpkn..kiL','.o.....gl');
  dot('W',6,10);if(frame===10)dot('n',7,10);
  move(0,lift+beat(frame+7,1,16));
  claw(6,12,true)
 }
 function drawSteelarchon(c,x,y,t=0){
  paint(c,x,y,108,94,archon,Math.floor(t/85)%32)
 }
 function drawFerravex(c,x,y,dir='left',walk=0,t=0){
  paint(c,x,y,32,24,ferravex,Math.floor(t/117)%16,walk?1+Math.floor(t/105)%4:0,dir==='right')
 }
 function drawGearmantis(c,x,y,dir='left',walk=0,t=0){
  paint(c,x,y,32,30,gearmantis,Math.floor(t/95)%16,walk?1+Math.floor(t/106)%4:0,dir==='right')
 }
 return {drawSteelarchon,drawFerravex,drawGearmantis}
})();
;

// ── junctions.js ──
'use strict';
// Tile numbers run 0..24 in reading order. A turnout directs every arriving
// cart to one of two neighbours. Its centre remains operable on a dead end.
function railPlan(title,main,branches,gears,initial){
 const options={},keys=[];
 for(let i=0;i<main.length-1;i++)options[main[i]]=[main[i+1]];
 for(const path of branches){
  const [k,to]=path;keys.push(k);options[k].push(to);
  for(let j=1;j<path.length-1;j++)options[path[j]]=[path[j+1]]
 }
 const layout={title,options,keys,gears,start:main[0],goal:main.at(-1),initial,valid:[]};
 for(let i=0;i<2**keys.length;i++)if(railTrace(layout,i).ok)layout.valid.push(i);
 layout.par=railAdvice(layout,initial).length;
 return layout
}
function railTrace(p,mask){
 const route=[p.start];let loop=false;
 for(let i=0;i<25;i++){
  const at=route.at(-1),choices=p.options[at];if(!choices)break;
  const next=choices.length===1?choices[0]:choices[(mask>>p.keys.indexOf(at))&1];
  loop=route.includes(next);route.push(next);if(loop)break
 }
 const found=p.gears.filter(v=>route.includes(v)).length;
 return {route,loop,found,ok:!loop&&route.at(-1)===p.goal&&found===p.gears.length}
}
function railAdvice(p,mask){
 let best;
 for(const target of p.valid){
  const swaps=[];
  p.keys.forEach((tile,i)=>{if((target^mask)&(1<<i))swaps.push(i)});
  if(!best||swaps.length<best.length)best=swaps
 }
 return best
}
const railLines=[
 railPlan('West siding',[20,21,16,11,12,13,8,3,4],[[21,22,23,18,13],[13,14,9,4]],[11,3],3),
 railPlan('East siding',[20,15,10,11,16,17,18,13,8,7,6,1,2,3,4],
  [[10,5,0,1],[16,21,22,23,18],[18,19,14,9,4],[8,3]],[11,17,7],13),
 railPlan('Midnight line',[20,21,22,17,16,15,10,5,6,11,12,13,8,7,2,3,4],
  [[21,16],[22,23,24,19,14,9,4],[16,11],[5,0,1,2],[6,7],[12,17],[13,14],[8,3]],[17,10,11,7],181)
];
const lineClear=(i,s=progress.iron)=>s.best[i]>0;
const allOnPar=(s=progress.iron)=>railLines.every((p,i)=>s.best[i]===p.par);
function startLine(id){
 if(scene!=='tunnels'||!railLines[id]||progress.iron.wheels.length!==2)return;
 if(id===2&&(!lineClear(0)||!lineClear(1)))return;
 const p=railLines[id];
 openPanel('points',{id,mask:p.initial,history:[],hint:-1,run:null,note:''});
 sayLive(p.title+'. Tap numbered arrows. Collect every cog and reach the flag.')
}
function pointMove(i){
 const d=modal;if(d?.type!=='points'||d.run)return;
 const p=railLines[d.id];
 d.note='';
 if(i==='hint'){
  const help=railAdvice(p,d.mask);
  d.hint=help[0]??-1;
  d.note=help.length?'Tap switch '+(d.hint+1)+' to turn the arrow.':'Route ready. Send the cart!';
  sayLive(d.note);return
 }
 d.hint=-1;
 if(i==='undo'){if(d.history.length)d.mask=d.history.pop();return}
 if(i==='reset'){d.history=[];d.mask=p.initial;return}
 if(!Number.isInteger(i)||i<0||i>=p.keys.length)return;
 d.history.push(d.mask);d.mask^=1<<i;
 const a=railTrace(p,d.mask);
 sayLive('Switch '+(i+1)+' turned. '+a.found+' of '+p.gears.length+' cogs on the route.'+(a.ok?' Ready to send.':''))
}
function sendCart(){
 const d=modal;if(d?.type!=='points')return;
 if(d.run){finishLine(d);return}
 d.note='';d.hint=-1;
 d.run={...railTrace(railLines[d.id],d.mask),started:now};
 if(reduced)finishLine(d)
}
function finishLine(d){
 if(d!==modal||d?.type!=='points'||!d.run)return;
 const r=d.run;d.run=null;
 if(!r.ok){
  d.note=r.loop?'Loop ahead. Turn a switch on the loop.':'Missed a cog. Follow the gold trail.';
  sayLive(d.note);return
 }
 const s=progress.iron,count=d.history.length,old=world;
 const bridge=d.id===2&&!lineClear(2),best=s.best[d.id];
 s.best[d.id]=best?Math.min(best,count):count;
 if(bridge)world=chart('tunnels');
 remember();
 openPanel('lineWon',{id:d.id,count,old,bridge,started:now});
 sayLive(railLines[d.id].title+' open in '+count+' turns.')
}
function pointKey(k){
 const d=modal;if(d?.type!=='points')return false;
 if(d.run){if(['enter','e',' ','escape'].includes(k))finishLine(d);return true}
 if(k==='escape')closePanel();
 else if(k==='r')pointMove('reset');
 else if(k==='0')pointMove('undo');
 else if(k==='h')pointMove('hint');
 else if(/^[1-8]$/.test(k))pointMove(Number(k)-1);
 else if(['enter','e',' '].includes(k)){
  if(d.hint>=0)pointMove(d.hint);
  else if(railTrace(railLines[d.id],d.mask).ok)sendCart();
  else pointMove('hint')
 }
 return true
}
;

// ── ironveil.js ──
'use strict';
// Chapter 9. The mountain railway and its three track records belong to a journey.
const metalKinds=['Ferravex','Gearmantis'];
const ironTracks=Object.entries({
 iron:[[5,26],[19,19],[35,22],[40,17],[56,34],[81,40],[46,61],[10,54]],
 tunnels:[[9,22],[33,22],[41,42],[61,19],[62,52],[14,47]],
 foundry:[[15,15],[35,14],[47,32],[15,35]]
}).flatMap(([area,sites])=>sites.map(([x,y])=>({area,x,y}))).map((p,n)=>({...p,kind:'railWild'+n,type:'person',name:'Wild tracks',wildPier:true,action:'Search'}));
const ironStops={iron:[23,31],tunnels:[19,26],foundry:[11,17]};
const inIron=(id=scene)=>Object.hasOwn(ironStops,id);
const ironFolk=[
 {kind:'railSora',skin:'sora',x:23,y:26},
 {kind:'ironRiven',skin:'riven',x:8,y:20},
 {kind:'railFlint',skin:'anvil',x:38,y:20}
];
const ironHerd=metalKinds.map((kind,i)=>{
 const x=i?37:9,y=26;
 return {kind,i,x,y,type:'wild',action:'Meet',home:{x,y},dir:i?'left':'right',t:0,phase:0,next:i*450}
});
function newIron(){
 return {rescue:{step:0,legacy:false,found:[],rivals:[],used:0},arrived:false,met:false,wheels:[],best:[0,0,0],won:false,key:false,home:false,tool:false,delivered:false,spar:false,pin:false}
}
function restoreIron(data,eligible,sightings){
 const s=newIron(),v=data.iron;
 if(!eligible||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;
 metalKinds.forEach((k,i)=>{
  if(Array.isArray(data.sightings)&&data.sightings.includes(k)){
   sightings.push(k);
   const key=i?'eastWheel':'westWheel';
   if(s.met&&Array.isArray(v.wheels)&&v.wheels.includes(key))s.wheels.push(key)
  }
 });
 if(s.wheels.length===2&&Array.isArray(v.best)){
  railLines.forEach((line,i)=>{
   if(i===2&&(!lineClear(0,s)||!lineClear(1,s)))return;
   if(Number.isSafeInteger(v.best[i])&&v.best[i]>=line.par)s.best[i]=v.best[i]
  })
 }
 s.won=lineClear(2,s)&&v.won===true;s.key=s.won&&v.key===true;s.home=s.key&&v.home===true;
 s.tool=s.wheels.length===2&&v.tool===true;s.delivered=s.tool&&v.delivered===true;
 s.spar=v.spar===true;s.pin=allOnPar(s)&&v.pin===true;
 ironRail.restore(s,v.rescue);
 return s
}
function ironChart(id){
 if(id==='foundry')return maps.foundry=maps.foundry??expandIronveil(buildForgeHall(),id);
 if(id==='iron'){
  const live=progress.iron.wheels.length===2;
  return maps[live?'ironOpen':'ironIdle']=maps[live?'ironOpen':'ironIdle']??expandIronveil(buildIronveil(live),id)
 }
 const linked=lineClear(2);
 return maps[linked?'tunnelOpen':'tunnelIdle']=maps[linked?'tunnelOpen':'tunnelIdle']??expandIronveil(buildTunnels(linked),id)
}
function ironSites(){
 const site=(kind,name,x,y,w,h,action='Ride')=>({kind,name,x,y,w,h,action,type:'site'});
 if(scene==='iron')return [...ironHerd,
  ...(progress.iron.home?[site('fenPlatform','Marsh platform',27,27,56,46,'Check')]:[]),
  site('upShaft','Foundry Run',23,34,112,28,'Walk'),site('railStation','Minecart',23,14,172,164),
  site('westWheel','West wheel',8,14,110,110,'Turn'),site('eastWheel','East wheel',38,14,110,110,'Turn')];
 if(scene==='tunnels')return [
  site('cartBack','Ironveil',19,29,61,18),
  site('railWest','West siding',7,16,94,74,'Route'),site('railEast','East siding',31,16,94,74,'Route'),
  site('railMid','Midnight line',19,18,100,74,'Route'),
  ...(progress.iron.tool?[]:[site('toolbox','Toolbox',30,24,44,36,'Find')]),
  site('forgeGate','Old Foundry',19,6,115,84,'Enter')];
 return [site('toTunnel','Rail tunnels',11,20,52,18,'Leave'),
  {...site('steelBoss','Steelarchon',11,8,112,97,'Meet'),type:'guardian'}]
}
function ironPins(){return objects().map(o=>[o.name||names[o.kind]||o.kind,o.kind,o])}
function ironGoal(){
 const clue=ironRail.goal();
 if(clue)return clue;
 const s=progress.iron,goal=(target,title)=>({target,title});
 if(scene==='foundry'){
  if(!s.won)return goal('steelBoss','Face Steelarchon');
  if(!s.key)return goal('steelBoss','Take the brass key');
  if(!s.home)return goal('steelBoss','Unlock the carriage');
  return goal('toTunnel','Back to the tunnels')
 }
 if(scene==='tunnels'){
  if(s.home)return s.tool?goal('cartBack','Ride back to town'):goal('toolbox','Find Flint’s tools');
  if(!lineClear(0))return goal('railWest','Route the west cart');
  if(!lineClear(1))return goal('railEast','Route the east cart');
  if(!lineClear(2))return goal('railMid','Open the Midnight line');
  return goal('forgeGate','Enter the Old Foundry')
 }
 if(!s.met)return goal('railSora','Find Captain Sora');
 if(!progress.sightings.includes('Ferravex'))return goal('Ferravex','Study Ferravex');
 if(!s.wheels.includes('westWheel'))return goal('westWheel','Turn the west wheel');
 if(!progress.sightings.includes('Gearmantis'))return goal('Gearmantis','Study Gearmantis');
 if(!s.wheels.includes('eastWheel'))return goal('eastWheel','Turn the east wheel');
 if(!s.home)return goal('railStation','Board the minecart');
 if(s.tool&&!s.delivered)return goal('railFlint','Return Flint’s tools');
 if(allOnPar()&&!s.pin)return goal('railSora','Collect the rail badge');
 if(!s.spar)return goal('ironRiven','Challenge Riven');
 if(!s.tool)return goal('railStation','Find Flint’s tools');
 return goal('fenPlatform','Ride to Lantern Marsh')
}
function ironLog(){
 const s=progress.iron;
 return [[s.met,'Join Sora at the station'],[metalKinds.every(k=>progress.sightings.includes(k)),'Record both Metal signals'],[s.wheels.length===2,'Flywheels   '+s.wheels.length+' / 2'],[lineClear(2),'Rail lines   '+s.best.filter(n=>n).length+' / 3'],[ironRail.record().step===4,'Rescue stations   '+ironRail.record().step+' / 4'],[s.won,'Help Steelarchon'],[s.home,'Unlock the carriage']]
}
function shaftRide(down){
 if(!progress.wind.read)return;
 if(down&&inWind()){
  if(scene!=='reach')return go(scene==='eye'?'toAerie':'downWind');
  takeRoad(7);
  return
 }
 openPanel('shaftRide',{down,started:now})
}
function leaveShaft(){
 if(modal?.type!=='shaftRide')return;
 if(modal.run)return takeRoad(7,false,true);
 if(!modal.down){enterRegion('reach',26,28,'left');remember(true);toast('Skyreach  ·  East platform');return}
 const first=!progress.iron.arrived;progress.iron.arrived=true;
 enterRegion('iron',23,31,'up');toast(first?'Tap your goal to find Captain Sora.':'Ironveil  ·  Lower station',3000)
}
function takeCart(up){
 if(progress.iron.wheels.length===2)openPanel('cartRide',{up,started:now})
}
function exitCart(){
 if(modal?.type!=='cartRide')return;
 if(modal.up){enterRegion('tunnels',19,26,'up');toast('Abandoned railway')}
 else{enterRegion('iron',23,16,'down');toast('Ironveil Central')}
}
function ironMeet(o){
 if(o.kind==='ironDock'){shaftRide(true);return true}
 if(!inIron())return false;
 const s=progress.iron;
 const help=msg=>{const q=ironGoal();talk('sora',[msg],q.title,()=>go(q.target))};
 switch(o.kind){
  case 'upShaft':takeRoad(7,true,true);break;
  case 'railSora':
   if(!s.met)talk('sora',[
    progress.roads.foundry?.step===8?'Hear that? The same knock we heard on Foundry Run! Mum’s still in that carriage. We can reach her from here.':'Shh. Two short knocks, then one long one. Mum used to knock like that on my cabin door. It’s coming from the old railway!',
    lyraMoment(9),
    ...(useHostArena()?['If we get to Steelarchon, you can call Lyra’s Tideclaw for a turn while we secure the carriage.']:[]),
    'Mum used to hide messages behind the ticket clock. Wind it to her flight number. Look for the clock tower east of the station.',
    'Ferravex can prise the west wheel loose. Gearmantis can cut the vines on the east wheel. Match their signals or win their trust in battle.'
   ],'Follow the signal',()=>{s.met=true;remember();go(ironGoal().target)});
   else if(allOnPar()&&!s.pin)talk('sora',['Two turns, three turns and five. You matched Mum’s records on all three lines! This badge makes you an honorary driver.'],'Take the rail badge',()=>{s.pin=true;remember();toast('Rail badge added to your guide.')});
   else if(s.home)talk('sora',[s.pin?'Mum says you can drive the next train. I’ll watch the signals.':'Beat each line in the fewest switch turns for a rail badge. Hints count, too!']);
   else if(!ironRail.record().step&&!ironRail.ready())help('Set the ticket clock to seven. We need the message hidden inside.');
   else help(s.wheels.length===2?'The minecart is ready at the north station.':'Find Ferravex west of here and Gearmantis to the east. Each one can free a flywheel.');break;
  case 'westWheel':case 'eastWheel':{
   const east=o.kind==='eastWheel',k=metalKinds[+east];
   if(!s.met){help('Meet me at the harbour end of the station. Listen for the knocking.');break}
   if(!progress.sightings.includes(k)){talk('sora',[k+' can free this wheel. Look south of here.'],'Find '+k,()=>go(k));break}
   if(s.wheels.includes(o.kind)){toast(o.name+' is turning.');break}
   s.wheels.push(o.kind);remember();
   if(s.wheels.length===2)world=chart('iron');
   openPanel('wheel',{east,started:now});break
  }
  case 'railFlint':
   if(!s.tool)talk('anvil',['My brass toolbox took a ride without me. Last I saw, it was lodged below the east siding.']);
   else if(!s.delivered)talk('anvil',['That’s my box! With these tools I can finally fix the ticket clock.','Here’s the very first ticket the new clock stamped. Keep it safe.'],'Take the ticket',()=>{s.delivered=true;remember();toast('First ticket added to your guide.')});
   else talk('anvil',['A station without a clock is just a very draughty hall. Thanks, Seeker.']);break;
  case 'ironRiven':
   talk('riven',['My Ferravex has a shell like iron. Save enough Signal to hit hard.'],s.spar?'Rematch':'Spar with Riven',()=>lineup('ironSpar'));break;
  case 'railStation':
   if(s.wheels.length<2){help('Both flywheels have to turn before we can ride.');break}
   takeCart(true);break;
  case 'cartBack':takeCart(false);break;
  case 'toolbox':
   talk('sora',['Flint’s initials are stamped on the lid. Let’s get this back to him on the east side of Ironveil.'],'Pack the tools',()=>{s.tool=true;remember();toast('Toolbox packed for Flint.')});break;
  case 'railWest':case 'railEast':case 'railMid':{
   const i=['railWest','railEast','railMid'].indexOf(o.kind);
   if(i===2&&(!lineClear(0)||!lineClear(1))){help('Route both side carts to power the centre console.');break}
   startLine(i);break
  }
  case 'forgeGate':
   if(!lineClear(2)){help('The Midnight line needs a clear route first.');break}
   enterRegion('foundry',11,17,'up');toast('The Old Foundry');break;
  case 'toTunnel':enterRegion('tunnels',19,6,'down');toast('Abandoned railway');break;
  case 'steelBoss':
   if(s.won&&!s.key){takeBrassKey();break}
   if(s.key&&!s.home){unlockCoach();break}
   ironRail.guardian();break;
  default:return false
 }
 return true
}
function ironResult(d){
 if(d.id==='ironSpar'){talk('riven',['Your timing is spot on. Take my pocket watch.']);return}
 if(progress.iron.key){talk('sora',['Even the west wheel stopped rattling for that one.']);return}
 talk('sora',['The carriage is safe. Steelarchon is holding out a brass key. I recognise the little pair of wings on it.'],'Take the brass key',takeBrassKey)
}
function takeBrassKey(){
 if(!progress.iron.won)return;
 progress.iron.key=true;remember();openPanel('brassKey',{started:now})
}
function unlockCoach(){
 if(!progress.iron.key)return;
 openPanel('coach',{started:now})
}
function reunion(){
 talk('iona',[
  'Sora! You remembered our knock. I kept tapping it until my hands went numb. Then I heard you answer.',
  progress.storm.reply==='terra'?'I followed Terra’s roots beneath the track. Something in the marsh is turning them into glass.':'Lyra’s scanner picked up a second heartbeat. I traced its wire through the tunnel to a marsh full of glass reeds.',
  'Steelarchon caught us when the rails gave way. You and '+playerPartner()+' can ride up front. We’ve got to warn Glassfen.'
 ],'Give Sora her wings',ironRail.family)
}
;
