'use strict';
// The outer islands keep the old harbour, launch pads and guardian deck at
// their original coordinates. Each bridge stamps its own collision tiles.
function expandSkyreach(base,id){
 const city=id==='reach',storm=id==='eye';
 const [W,H]=city?[90,72]:storm?[57,48]:[76,62];
 const w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {min,max,round,floor,sin,cos,abs,sqrt,PI}=Math;
 const rand=prng(731+W),n=a=>floor(rand()*a),pick=a=>a[n(a.length)];
 const blocked=new Set(base.blocked),lights=[],water=[],banners=[],gems=[],steam=[],rigs=[],bubbles=[];
 const baseW=base.cv.width,baseH=base.cv.height;
 const ink='#192040',slate='#4b4779',navy='#243860',violet='#685aaa',lilac='#ae9ddd',
  wine='#562b50',plum='#803953',red='#bc334a',rose='#fc5564',blush='#ffa389',
  bark='#693d4e',wood='#a45740',ochre='#d78344',nut='#eca665',sand='#f4c998',gold='#ffca4a',cream='#fff1ac',white='#fff9e5',
  blue='#255397',azure='#2688bb',teal='#16a8b4',mint='#64e7d2',sky='#60ddf9',ice='#defff8',
  pine='#1e515c',spruce='#1e766b',leaf='#429759',grass=city?'#a9d75b':'#73bf67',lime=city?'#e0f47a':'#b7f176';
 const brass=[ink,bark,ochre,gold,cream],stone=[ink,wood,nut,sand,white],metal=[ink,navy,blue,azure,sky],
  lacquer=[ink,wine,red,rose,blush];
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),palette=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function color(k){
  const p=parseInt(k.slice(1),16);
  rgba[0]=p>>16;rgba[1]=p>>8;rgba[2]=p;rgba[3]=255;
  return palette[k]=word[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),u=min(w,round(x+a)),end=min(h,round(y+b));
  if(l>=u)return;
  const v=palette[k]??color(k);
  for(let i=max(0,round(y));i<end;i++)pixels.fill(v,i*w+l,i*w+u)
 }
 function oval(x,y,a,b,k){
  for(let i=-b;i<=b;i++){
   const d=round(a*sqrt(1-(i/(b+.26))**2));r(x-d,y+i,d*2+1,1,k)
  }
 }
 function line(x,y,X,Y,k,d=1){
  const length=max(1,round(max(abs(X-x),abs(Y-y))));
  for(let i=0;i<=length;i++)r(x+(X-x)*i/length,y+(Y-y)*i/length,d,d,k)
 }
 function block(x,y,a,b,p=brass){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);
  r(x+1,y+1,a-2,b-2,p[1]);r(x+2,y+1,a-4,b-4,p[2]);r(x+2,y+1,a-4,2,p[3]);r(x+2,y+1,a>>1,1,p[4])
 }
 function orb(x,y,a,p=brass){
  for(let i=0;i<min(5,a);i++)oval(x-floor(i/3),y-floor(i/2),a-i,a-i,p[i])
 }
 function flash(x,y,k=white){r(x-2,y,5,1,k);r(x,y-2,1,5,k)}
 function lamp(x,y,cold=false){
  block(x-3,y-23,7,25);block(x-6,y-31,13,17,metal);
  r(x-4,y-28,9,10,cold?teal:gold);r(x-3,y-28,6,8,cold?sky:cream);r(x-2,y-27,2,6,white);
  orb(x,y-32,4);lights.push([x,y-24,cold])
 }
 function mist(x,y,size,tier){
  const p=tier===0?['#d094aa','#ffbca8','#ffdbb3','#fff1cb']:tier===1?
   ['#8e97be','#baaac6','#efd2d5','#ffedd2']:tier===2?['#7194ba','#8cb4ca','#b2d4de','#f1ebe2']:
   tier===3?['#6694bb','#98bfd2','#c1dfeb','#fff6e2']:['#a78ad4','#c699de','#f9b9cd','#ffedcc'];
  const a=floor(size*.62);
  oval(x,y,size,a,p[0]);oval(x,y-5,size-1,a-2,p[3]);
  oval(x-4,y-1,size-4,a-3,p[2]);oval(x-7,y+4,size-6,a-5,p[1]);
  for(let i=0;i<4;i++)r(x+n(size)-size,y+n(a),12+n(13),1,p[2])
 }
 function backdrop(){
  if(storm){
   // Continue the deck's spiral out past the mooring. Sample finer detail
   // near the deck and broader bands in the distance.
   const p=['#111532','#19164c','#26216b','#342c8d','#4636a3','#6449bf','#7d65d0','#ae8fe9','#c9bdff'];
   for(let y=0;y<h;y+=2)for(let x=y<baseH?baseW:0;x<w;x+=2){
    const dx=x-184,dy=y-111,a=Math.atan2(dy,dx),b=sqrt(dx*dx+dy*dy);
    const phase=a*5+b*.069+.16*sin(b*.15)+.085*sin(a*20+b*.14);
    const level=3.1-2.4*cos(phase)+.67*sin(phase*3)+.42*sin(phase*5)+.22*sin(b*.7);
    r(x,y,2,2,p[max(0,round(level))])
   }
   for(let i=0;i<740;i++){
    const x=n(w),y=n(h);if(!n(9))flash(x,y,cream);else r(x,y,1+n(3),1,pick([white,lilac,sky]))
   }
   return
  }
  const palette=city?['#1584bc','#1c9ec8','#37bad4','#59ccd6','#7cdbd7','#a5e8d5','#c9f1d1','#fbebba','#ffd7a2','#ffb395','#efa2a0','#df9ca8']:
   ['#519cdd','#77bbe7','#9fd2ec','#bad9fa','#e0d6f8','#f4dbf0','#ffdfbd'];
  const step=city?10:31;
  r(0,0,w,h,city?'#869ec6':'#a78ad4');
  palette.forEach((k,j)=>r(0,j*step,w,step,k));
  for(let i=0;i<90;i++)r(n(w),n(104),12+n(53),1,city?'#fff4d9':'#dde4ff');
  if(city){
   for(let i=0;i<h/32;i++){
    const y=112+i*32;
    for(let x=-12;x<w+60;x+=28+n(46))mist(x,y+n(28),28+n(27),i<2?i:2+n(2))
   }
  }else{
   for(let i=0;i<h/65+1;i++){
    const top=99+i*65,edge=new Int16Array(w).fill(top+90);
    for(let x=-27;x<w+62;){
     const a=23+n(52),b=18+n(31),v=top+round(16*sin(x*.019+i*2))+n(9);
     for(let j=max(0,x-a);j<min(w,x+a);j++)edge[j]=min(edge[j],round(v-b*sqrt(1-((j-x)/a)**2)));
     x+=floor(a*.74)
    }
    for(let j=0;j<w;j++){
     const v=edge[j],z=round(sin(j*.1)*3);
     r(j,v,1,117,'#a78ad4');r(j,v,1,43+z,'#c699de');r(j,v,1,30-z,'#deabdd');
     r(j,v,1,18+z,'#f9b9cd');r(j,v,1,9,'#ffcfba');r(j,v,1,4,'#ffedcc')
    }
    for(let j=0;j<91;j++){
     const u=n(w);r(u,edge[u]+21+n(38),5+n(22),1,pick(['#f8c4dc','#c298db','#fbceca']))
    }
   }
  }
 }
 backdrop();
 const original=base.cv.getContext('2d').getImageData(0,0,baseW,baseH),src=new Uint32Array(original.data.buffer);
 for(let y=0;y<baseH;y++)pixels.set(src.subarray(y*baseW,(y+1)*baseW),y*w);
 if(!storm){
  for(let y=110;y<baseH+20;y+=32)mist(baseW+6+n(14),y,24+n(10),city?y<162?0:2+n(2):4);
  for(let x=2;x<baseW;x+=36){
   if(x>(city?270:255)&&x<(city?475:370))continue;
   mist(x,baseH+13+n(10),27+n(8),city?2+n(2):4)
  }
  if(!city){
   for(let x=10;x<baseW;x+=35){
    if(x>255&&x<370)continue;
    mist(x,baseH+1,29+n(13),4)
   }
   for(let y=148;y<baseH+5;y+=35)mist(baseW+8,y,28+n(7),4)
  }
  for(let i=0;i<10;i++){
   const x=baseW+36+n(w-baseW-75),y=19+n(58);
   for(const s of [-1,1]){line(x,y,x+s*4,y-3,blue);line(x+s*4,y-3,x+s*7,y-3,blue)}
  }
 }
 for(let j=0;j<H;j++)for(let i=j<base.H?base.W:0;i<W;i++)blocked.add(i+','+j);
 const tiles=new Set(),reserve=new Set();
 // Green terraces are cut into staggered bluff edges. The Eye replaces
 // the soil with ribbed skyship decks and electric-blue outriggers.
 function island(l,t,u,b,bevel=3){
  const x=l*16,X=(u+1)*16,y=t*16,Y=(b+1)*16,a=(X-x)/2,mid=x+a;
  for(let i=x;i<X;i+=5){
   const d=min(i-x,X-i),z=Y-max(0,bevel*16-d);
   const span=round((1-abs(i-mid)/a)*(storm?32:63))+12+n(19);
   r(i,z-10,5,span+12,ink);r(i+1,z-10,4,span+9,storm?navy:city?slate:wine);
   r(i+1,z-10,2,span+3,storm?blue:city?'#79698a':wood);
   if(!n(3))r(i+1,z-11,1,span-2,city?lilac:ochre)
  }
  for(let j=-1;j<=1;j++){
   const h=storm?32:city?62:43,s=mid+j*33,z=h-abs(j)*14;
   for(let i=0;i<z;i++){
    const d=round(10*min(.22+i/11,(z-i)*1.35/z));
    r(s-d,Y+i,2*d+1,1,ink);r(s-d+1,Y+i,2*d-1,1,blue);
    r(s-d+1,Y+i,d,1,teal);r(s-d+1,Y+i,1,1,sky);r(s,Y+i,1,1,ice)
   }
   flash(s,Y+z,white);gems.push([s,Y+z,n(100)])
  }
  for(let i=x;i<X;i++){
   const d=min(i-x,X-1-i),cut=max(0,bevel*16-d),v=y+cut,V=Y-cut;
   r(i,v-5,1,V-v+11,ink);r(i,v-3,1,V-v+5,storm?ochre:pine);
   r(i,v-1,1,V-v,storm?gold:leaf);r(i,v,1,V-v-6,storm?bark:grass);
   r(i,v,1,2,storm?cream:lime);
   if(!storm&&i%4===0){
    const a=4+n(24);
    r(i,V-4,2,a,pine);r(i,V-3,1,a-2,spruce);
    for(let j=0;j<a;j+=5)r(i-1,V-6+j,3,2,n(3)?leaf:lime)
   }else if(storm){
    r(i,V-4,1,2,gold);
    if(i%9)r(i,v+2,1,V-v-9,i%9===1?nut:i%9<6?wood:ochre)
   }
  }
  for(let j=t;j<=b;j++)for(let i=l;i<=u;i++){
   const d=min(i-l,u-i)+min(j-t,b-j);
   if(d<bevel)continue;
   const key=i+','+j;tiles.add(key);
   if(!storm)for(let k=0;k<9;k++){
    const a=i*16+n(12),v=j*16+n(12);
    r(a,v,n(4)+2,1,pick([leaf,lime,city?'#8cc94a':'#80d46d']));
    if(!n(9)){r(a+1,v-3,1,4,leaf);r(a-1,v-4,5,3,pick([white,rose,cream]));r(a+1,v-3,1,1,gold)}
   }
   if(i>l&&i<u&&j>t&&j<b&&d>=bevel+1)blocked.delete(key)
  }
 }
 function path(l,t,u,b,light=false){
  for(let j=t;j<=b;j++)for(let i=l;i<=u;i++){
   if(!tiles.has(i+','+j))continue;
   const x=i*16,y=j*16;
   reserve.add(i+','+j);blocked.delete(i+','+j);
   if(storm){
    r(x,y,16,16,ink);r(x+1,y+1,15,15,navy);r(x+1,y+1,14,13,light?azure:blue);
    r(x+1,y+1,14,1,light?sky:violet);r(x+3,y+3,2,2,light?ice:azure)
   }else{
    r(x,y,16,16,city?'#d19864':'#c58869');r(x+1,y+1,15,14,light?pick(['#edbe7f','#e8b16b','#f1bf79']):pick(['#f6d9a6','#ffe3ae','#f8d5a0']));
    r(x+2,y+1,13,1,light?gold:white);r(x+1,y+2,1,11,cream);
    for(let k=0;k<3;k++)r(x+3+n(9),y+3+n(9),2,1,n(2)?nut:white)
   }
   if(light&&(i+j)%4===1){
    for(const side of [-1,1]){
     line(x+8,y+4,x+8+side*4,y+8,storm?mint:ochre);line(x+8,y+12,x+8+side*4,y+8,storm?mint:ochre)
    }
   }
  }
 }
 function bridge(x,y,len,down=false){
  const X=x*16,Y=y*16,L=len*16;
  const bar=(u,v,w,h,k)=>down?r(X+v,Y+u,h,w,k):r(X+u,Y+v,w,h,k);
  for(let j=0;j<len;j++)for(let i=0;i<2;i++)blocked.delete((x+(down?i:j))+','+(y+(down?j:i)));
  bar(0,-2,L,37,ink);
  const p=storm?metal:brass;
  for(let j=0;j<L;j+=8){
   bar(j,0,7,32,storm?navy:wood);bar(j+1,0,6,31,storm?blue:n(3)?nut:sand);
   bar(j+1,0,1,31,storm?azure:cream);bar(j+4,6+n(15),1,5,storm?navy:ochre);
   for(const i of [4,27])bar(j+3,i,2,2,storm?sky:bark)
  }
  for(const i of [-2,31]){
   bar(0,i,L,3,p[1]);bar(0,i,L,1,storm?sky:gold);
   const count=max(1,round(L/58));
   for(let a=0;a<count;a++)for(let j=0;j<L/count;j++){
    const u=round(a*L/count+j),v=round(sin(j*PI*count/L)*7);
    const offset=down?(i<0?-7+v:7-v):v-9;
    bar(u,i+offset,1,3,ink);bar(u,i+offset,1,1,storm?ice:cream)
   }
   for(let j=0;j<=count;j++){
    const u=round(L*j/count),a=down?X+i:Y+i,b=down?Y+u:X+u;
    const x=down?a:b,y=down?b:a;
    block(x-3,y-12,7,15,p);orb(x,y-12,5,p);
    if(!j||j===count)flash(x,y-13,storm?sky:cream)
   }
  }
 }
 // Objects with solid footprints reserve their own tiles before the
 // remaining terrace edges are planted.
 function footprint(x,y,dx=0,dy=0){
  for(let j=y-dy;j<=y;j++)for(let i=x-dx;i<=x+dx;i++)blocked.add(i+','+j)
 }
 function shrub(x,y,a,pink=false){
  const p=pink?[wine,plum,red,rose,blush,'#ffddb9']:[pine,spruce,leaf,'#76b544','#b1df57',lime];
  oval(x,y,a,round(a*.44),p[0]);
  for(let j=-1;j<=1;j++){
   const u=x+round(j*a*.57),v=y-round(a*(j?.52:.86)),d=round(a*.57);
   oval(u,v,d,d,p[0]);oval(u,v-1,d-1,d-1,p[1]);oval(u-1,v-2,d-2,d-2,p[2]);
   oval(u-2,v-4,d-3,max(1,d-4),p[3]);
   for(let k=0;k<a;k++){
    const m=u+n(d*2-3)-d+1,b=v-n(d+1);
    r(m,b,3,2,p[3+n(3)])
   }
  }
 }
 function tree(i,j,size,pink=false){
  const x=px(i),y=py(j),p=pink?[wine,plum,'#ca4569','#f77783','#ffb19d','#ffe0bf']:[pine,spruce,leaf,'#71b748','#addb59',lime];
  oval(x,y,size+2,6,pine);oval(x-2,y-1,size,4,spruce);
  r(x-5,y-29,10,28,ink);r(x-4,y-29,8,26,bark);r(x-3,y-28,3,24,ochre);
  for(const s of [-1,1]){
   line(x,y-13,x+s*13,y-25,ink,4);line(x,y-12,x+s*13,y-24,wood,2)
  }
  function crown(u,v,a){
   oval(u,v,a,a,p[0]);oval(u,v-1,a-1,a-2,p[1]);oval(u-2,v-3,a-3,a-4,p[2]);
   oval(u-3,v-5,a-4,a-5,p[3]);oval(u-4,v-8,a-6,max(1,a-8),p[4]);
   for(let b=0;b<a*2;b++){
    const m=n(a*2-5)-a+2,l=round(sqrt(a*a-m*m));
    r(u+m,v-l+n(max(1,l-2)),3+n(2),2,p[pink?3+n(3):2+n(3)])
   }
  }
  crown(x,y-14,size);crown(x-9,y-22,size-2);crown(x+9,y-24,size-3);crown(x-2,y-34,size-1);
  for(let j=0;j<size;j++){
   const u=x+n(30)-16,v=y-19-n(25);r(u,v,2,2,p[5]);r(u+2,v-1,2,2,p[4])
  }
  footprint(i,j)
 }
 function flag(x,y,h,dir=1){
  block(x-3,y-h,7,h);orb(x,y-h,4);block(x-6,y-8,13,10,stone);
  banners.push([x,y-h+4,dir])
 }
 function fall(i,j,size=98){
  const x=px(i),y=py(j)-8;
  for(const [a,k] of [[22,ink],[20,blue],[18,teal],[14,mint]])oval(x,y-10,a,a>>1,k);
  for(let k=0;k<size;k++){
   const b=y+k-8,u=x+round(sin(k*.09)*2),d=10+round(k*.051);
   r(u-d,b,d*2,1,k<size*.62?azure:sky);
   r(u-d+2,b,7,1,teal);r(u-d+3,b,3,1,mint);r(u+d-5,b,4,1,ice);
   r(u-2,b,2,1,ice);if(!n(7))r(u+n(13)-6,b,2,5+n(6),white)
  }
  for(let z=-1;z<=1;z++)mist(x+z*17,y+size-6+n(5),16+n(6),city?3:4);
  footprint(i,j,1,1);water.push([x,y,size-25])
 }
 function pond(i,j,a,b){
  const x=px(i),y=py(j)-4;
  for(const [q,k] of [[9,pine],[7,stone[1]],[5,sand],[3,white],[1,navy],[0,blue],[-3,azure],[-7,teal]])oval(x,y,a+q,b+q,k);
  for(let z=0;z<a;z++){
   const d=n(a*2-18)-a+9,e=round(sqrt(1-(d/a)**2)*(b-4));
   const u=x+d,v=y+n(e*2)-e;
   r(u,v,3+n(5),1,n(3)?mint:sky);if(z%4===1)bubbles.push([u,v,n(120)])
  }
  for(let z=0;z<12;z++){
   const u=x+round(a*cos(z*PI/6)*.81),v=y+round(b*sin(z*PI/6)*.77);
   oval(u,v,6,3,pine);oval(u,v-1,5,2,lime);r(u+1,v-2,4,1,leaf);
   if(z%3===0){r(u-3,v-4,7,3,rose);r(u-1,v-6,3,5,blush);r(u,v-4,1,2,white)}
  }
  const width=floor((a+9)/16),height=floor((b+9)/16);
  for(let v=j-height;v<=j+height;v++)footprint(i,v,width);
 }
 function bunting(x,y,u,v){
  const d=u-x;
  for(let i=0;i<d;i++){
   const z=y+round((v-y)*i/d+sin(i*PI/d)*11);
   r(x+i,z,1,2,wine);
   if(i%13===6){
    const k=[rose,cream,teal,gold][floor(i/13)%4];
    for(let j=-5;j<=5;j++){r(x+i+j,z+1,1,12-abs(j)*2,ink);r(x+i+j,z+1,1,10-abs(j)*2,k)}
   }
  }
 }
 function windowPane(x,y,w,h){
  block(x,y,w,h,metal);r(x+3,y+3,w-6,h-6,teal);
  for(let i=1;i<w-6;i++)r(x+w-4-i,y+3+i,2,2,sky);
  r(x+(w>>1),y+1,2,h-2,ink);r(x+1,y+7,w-2,2,ink);
  r(x+2,y+h-4,w-4,2,navy);r(x+4,y+3,2,4,white)
 }
 function roof(x,y,a,h,p){
  for(let j=0;j<h;j++){
   const d=round(a*(.38+.62*j/h)),u=x-d;
   r(u,y+j,2*d+1,1,ink);r(u+2,y+j,2*d-3,1,p[1]);
   r(u+3,y+j,d-1,1,p[2]);r(u+4,y+j,4,1,p[3]);
   if(j%6<4)for(let z=-d+8;z<d-2;z+=8){
    r(x+z,y+j,2,1,z<0?p[3]:p[2]);if(j%6===0)r(x+z,y+j,5,1,p[3])
   }
   if(j%6===5)r(u+2,y+j,2*d-3,1,p[0])
  }
  block(x-a,y+h-2,a*2+1,7);block(x-round(a*.39),y-3,round(a*.78)+1,6)
 }
 function cottage(i,j,scarlet=false){
  const x=px(i),y=py(j),p=scarlet?lacquer:metal;
  const a=22;
  oval(x,y,a+4,6,pine);block(x-a,y-35,a*2+1,35,stone);r(x-a+3,y-28,2*a-5,24,white);
  for(const s of [-1,1]){
   block(x+s*(a-2)-2,y-27,5,26);
   windowPane(x+s*13-4,y-21,10,16)
  }
  block(x-7,y-20,15,21,p);orb(x+3,y-10,2);block(x-9,y-4,19,6,stone);
  block(x+9,y-59,8,20,stone);block(x+7,y-62,12,7);
  roof(x,y-53,26,26,p);orb(x,y-40,7);r(x-2,y-42,5,5,white);
  footprint(i,j,1,1)
 }
 function letter(x,y){
  block(x-13,y-8,27,18,stone);r(x-11,y-6,23,13,white);
  for(let s of [-1,1]){
   line(x+s*10,y+5,x+s*2,y-2,ochre,2);
   line(x+s*11,y-6,x,y+2,red,2)
  }
  orb(x,y+2,3,lacquer)
 }
 function postOffice(i,j){
  const x=px(i),y=py(j)-13;
  oval(x,y,82,9,pine);block(x-69,y-61,139,62,stone);
  for(let z=-61;z<65;z+=9)r(x+z,y-42,6,35,z%2?white:cream);
  block(x-68,y-13,137,11);block(x-67,y-13,135,7,stone);
  for(const s of [-1,1]){
   const u=x+s*47;
   block(u-22,y-91,45,37,stone);roof(u,y-92,26,29,metal);
   r(u-9,y-88,19,21,ink);r(u-7,y-87,15,19,blue);
   block(u-18,y-57,37,12);
   for(const k of [-1,1])windowPane(u+k*9-7,y-43,15,26);
   block(u-20,y-19,41,7,stone);lamp(u+s*27,y+8)
  }
  block(x-34,y-83,69,83);block(x-30,y-77,61,72,stone);
  for(const s of [-1,1]){
   const u=x+s*25;
   block(u-5,y-50,11,50,stone);block(u-8,y-11,17,11);
   windowPane(u-6,y-44,12,24)
  }
  for(let z=-32;z<33;z++){
   const a=round(sqrt(1-(z/33)**2)*39);
   r(x+z,y-70-a,1,a+1,ink);
   r(x+z,y-68-a,1,a-1,z<0?teal:azure);
   if(z%8===0)r(x+z,y-68-a,1,a,blue)
  }
  block(x-36,y-74,73,9);orb(x,y-108,6);r(x-1,y-119,3,8,ink);orb(x,y-121,4);
  for(let s of [-1,1])for(let z=0;z<4;z++){
   const a=30-z*4,u=x+s*14,v=y-71+z*5;
   line(u,v,u+s*a,v-6,ink,5);line(u,v,u+s*(a-1),v-6,cream,3)
  }
  orb(x,y-64,19,brass);oval(x,y-65,15,15,navy);letter(x,y-65);
  block(x-14,y-40,29,40,metal);
  for(let z=0;z<2;z++){
   const u=x-11+12*z;
   block(u,y-36,11,35,brass);r(u+2,y-32,7,13,teal);r(u+3,y-30,2,9,sky);orb(u+4,y-13,3)
  }
  for(let z=0;z<3;z++)block(x-17-z*3,y-5+z*4,35+z*6,5,stone);
  for(const s of [-1,1]){
   const u=x+s*34;
   block(u-3,y-12,7,26);block(u-10,y-27,21,22,lacquer);
   r(u-7,y-20,15,3,ink);r(u-6,y-14,13,4,white);
   flag(x+s*72,y-51,54,s)
  }
  footprint(i,j-1,4,3)
 }
 function baths(){
  const x=px(14),y=py(55)-4;
  pond(14,55,41,21);
  for(const s of [-1,1]){
   const u=x+s*39;
   for(let j=0;j<4;j++){
    oval(u+s*j*3,y-16-j*7,13-j,8,ink);
    oval(u+s*j*3,y-18-j*7,12-j,6,slate);
    oval(u+s*j*3-3,y-20-j*7,9-j,3,lilac)
   }
   block(u-3,y-53,6,40);block(u-s*9-13,y-52,27,8);
   const a=u-s*21;
   r(a-4,y-46,9,39,azure);r(a-1,y-46,4,37,sky);r(a,y-46,1,35,ice);
   oval(a,y-10,11,5,white);oval(a,y-10,6,3,sky);
   water.push([a,y-43,31]);steam.push([a,y-13]);
   lampsForBath(u+s*3,y+25)
  }
  function lampsForBath(u,v){lamp(u,v,true);footprint(round((u-8)/16),round((v-12)/16))}
  for(let j=0;j<4;j++){
   const a=16-j*2;
   r(x-a,y-45-j*3,2*a+1,5,j%2?blue:ink)
  }
  r(x-3,y-68,7,18,ice);r(x-9,y-62,19,7,ice);
  r(x-2,y-67,5,16,teal);r(x-8,y-61,17,5,teal);
  steam.push([x,y])
 }
 function balloon(i,j,a,p=red){
  const x=px(i),y=py(j),v=y-a-39;
  for(const s of [-1,1]){
   line(x+s*8,y-8,x+s*(a-2),v+6,bark,2);line(x+s*11,y-9,x+s*9,v+15,ink,2)
  }
  oval(x,v,a,a+5,ink);oval(x,v-1,a-2,a+3,p);
  oval(x,v-1,round(a*.73),a+3,cream);oval(x,v-1,round(a*.35),a+3,p);
  for(let j=-a;j<=a;j++){
   const d=round(sqrt(1-(j/a)**2)*10);
   r(x+j,v+d,1,4,ink);r(x+j,v+d,1,2,gold)
  }
  block(x-10,y-11,21,13);block(x-12,y-14,25,6,stone);
  for(let j=-1;j<=1;j++)r(x+j*6,y-7,2,7,bark);
  oval(x-a*.37,v-a*.58,5,3,white)
 }
 function mast(i,j,h){
  const x=px(i),y=py(j)-12;
  for(const s of [-1,1]){
   line(x+s*22,y,x+s*6,y-h,ink,6);line(x+s*22,y,x+s*6,y-h,ochre,3);
   for(let k=0;k<4;k++){
    const d=21-4*k,z=y-4-round(k*h/4);
    line(x+s*d,z,x-s*(d-4),z-h/4,ink,4);line(x+s*d,z,x-s*(d-4),z-h/4,gold,2)
   }
   block(x+s*22-8,y-8,19,10,stone)
  }
  for(const k of [0,1,2,3,4]){
   const a=30-k*3;
   block(x-a,y-6-k*h/4,a*2+1,6,metal)
  }
  block(x-11,y-27,23,27,brass);windowPane(x-8,y-23,17,14);
  block(x-20,y-h-8,41,9);
  footprint(i,j-1,1,3);return [x,y-h-9]
 }
 function windsock(){
  const [x,y]=mast(63,14,57);
  for(let j=-1;j<=1;j++)block(x+34*j-2,y+12,5,52);
  block(x-3,y-37,7,40);orb(x,y-39,6);
  for(let s of [-1,1]){
   const u=x+s*42,v=y+45;
   block(u-3,v,7,21);block(u-8,v-4,17,9,metal);
   oval(u,v-12,7,11,ink);oval(u,v-12,5,9,white);r(u-1,v-17,2,10,red);
   rigs.push([u,v-13,'rotor']);footprint(63+s*3,12)
  }
  rigs.push([x,y-27,'sock'])
 }
 function transmitter(){
  const [x,y]=mast(33,44,68);
  for(let j=0;j<7;j++){
   const a=24-j;
   oval(x,y-j*3,a,7,ink);oval(x,y-j*3-2,a-1,6,j%2?teal:blue);r(x-a+5,y-j*3-2,7,2,sky)
  }
  block(x-24,y+16,49,7);
  for(let i=-1;i<=1;i++){
   const u=x+i*16;
   block(u-2,y+20,5,6);
   for(let j=0;j<10-i;j++){
    const d=round(4+j*j*.024);r(u-d,y+24+j,d*2+1,1,ink);
    r(u-d+1,y+24+j,d*2-1,1,gold);r(u-d+2,y+24+j,2,1,white)
   }
   block(u-7,y+33-i,15,6);orb(u,y+39-i,3)
  }
  // The dish faces back towards the storm gate.
  for(let j=-25;j<=34;j++){
   const d=round(sqrt(1-(j/35)**2)*21),v=y-42+j*.43;
   r(x+j,v-d*.4,1,d*1.4+1,ink);r(x+j,v-d*.34+1,1,d*1.34-2,azure);
   r(x+j,v-d*.38,1,d*.8+1,cream);r(x+j,v-d*.21,1,d*.44+1,blue);
   if(j%7===0)r(x+j,v+d*.43,1,d*.28,navy)
  }
  line(x-23,y-53,x+11,y-69,ink,2);line(x+24,y-31,x+11,y-69,ink,2);
  line(x-1,y-45,x+10,y-69,ink,5);line(x,y-45,x+11,y-69,white,2);
  orb(x+12,y-69,8,lacquer);flash(x+11,y-72);rigs.push([x+12,y-70,'echo']);
  for(const s of [-1,1]){
   const u=x+s*39;
   line(x+s*10,y-2,u,y+66,ink,2);lamp(u,y+70,true);footprint(33+s*2,43)
  }
 }
 function wing(i,j,s=1){
  const x=px(i),y=py(j);
  oval(x,y,37,7,pine);
  for(let m=0;m<2;m++){
   for(let a=0;a<45;a++){
    const d=round((45-a)*.54),u=x+(m?1:-1)*a,v=y-36-round(a*.43*s);
    r(u,v,1,d+4,ink);r(u,v+2,1,d+1,a<8||a>29?red:cream);
    r(u,v+2,1,min(d,6),a<8||a>29?rose:white);
    if(!(a%13))r(u,v,1,d+4,bark)
   }
   line(x+(m?1:-1)*30,y-28-13*s,x,y-7,ink,2)
  }
  for(const m of [-1,1]){
   for(let i=0;i<2;i++){
    const d=i?21:10;
    line(x+m*d,y-35-round(d*.43*s),x+m*d,y-34-round(d*.43*s)+round((45-d)*.54),i?ochre:red,2)
   }
  }
  block(x-5,y-27,11,24);orb(x,y-33,8,metal);block(x-14,y-6,29,6,metal);
  footprint(i,j,2,1)
 }
 function crystal(x,y,a,k){
  for(let i=-a;i<a;i++){
   const d=round((a-abs(i))*.56);
   r(x-d,y+i,2*d+1,1,ink);if(d>0)r(x-d+1,y+i,2*d-1,1,k);
   r(x-d+1,y+i,d,1,k===teal?sky:gold);if(d>1)r(x-d+1,y+i,1,1,white)
  }
  flash(x-2,y-4)
 }
 function ring(x,y,a,b){
  for(const [i,k] of [[5,ink],[4,wood],[3,ochre],[2,gold],[1,cream],[0,navy],[-2,sky],[-3,blue]])oval(x,y,a+i,b+i,k);
  for(let j=0;j<12;j++){
   const u=cos(j*PI/6),v=sin(j*PI/6);
   orb(x+u*a,y+v*b,3);line(x+u*(a-9),y+v*(b-9),x,y,j%3?azure:mint,2)
  }
  orb(x,y,6);flash(x,y,ice)
 }
 function beacon(){
  const x=px(46),y=py(12)-13;
  for(const s of [-1,1]){
   const u=x+s*32;
   for(let j=0;j<3;j++){
    const v=y-j*21;
    block(u-6,v-20,13,24,metal);block(u-10,v-20,21,7)
   }
   crystal(u,y-70,16,teal);line(u,y-44,x,y-28,ink,4);line(u,y-44,x,y-28,cream,2);
   lights.push([u,y-70,true])
  }
  for(let j=0;j<53;j++){
   const a=round(22-j*.13),v=y-j;
   r(x-a,v,a*2+1,1,ink);r(x-a+2,v,a*2-3,1,j%24<13?red:sand);r(x-a+5,v,5,1,j%24<13?rose:white)
  }
  for(const j of [1,15]){
   const v=y-j*3;
   oval(x,v,19,6,ink);oval(x,v-2,19,5,red);r(x-15,v-4,7,4,rose);
  }
  for(const s of [-1,1])block(x+s*17-3,y-86,7,39);
  block(x-24,y-57,49,9);block(x-22,y-88,45,6);
  for(let j=0;j<14;j++)r(x-j-4,y-101+j,9+2*j,1,j%4?red:rose);
  orb(x,y-104,5);crystal(x,y-69,17,red);lights.push([x,y-69,false]);
  block(x-8,y-20,17,22,metal);r(x-3,y-13,6,8,sky);
  rigs.push([x,y-68,'beacon']);footprint(46,11,2,4)
 }
 function pylon(i,j){
  const x=px(i),y=py(j);
  oval(x,y,17,5,ink);
  block(x-8,y-28,17,28,metal);block(x-14,y-9,29,9);block(x-11,y-31,23,8);
  for(const s of [-1,1]){
   line(x+s*7,y-31,x+s*16,y-51,ink,5);line(x+s*8,y-30,x+s*17,y-50,gold,2)
  }
  crystal(x,y-47,19,teal);lights.push([x,y-46,true]);rigs.push([x,y-46,'spark']);footprint(i,j,0,1)
 }
 // Dock gardens frame the path without covering its paving. A small lip of
 // foliage breaks up the straight cut where a terrace meets open air.
 function plant(){
  const pink=id==='aerie';
  const grove=city?[
   [55,10],[58,11],[72,13],[51,16],[51,23],[61,19],[67,22],[72,22],
   [85,28],[63,38],[69,36],[78,37],[83,41],[64,44],[82,44],[71,46],
   [69,56],[75,56],[80,59],[79,63],[66,62],[52,49],[49,50],[54,54],
   [36,53],[38,60],[46,61],[54,61],[23,54],[27,52],[30,54],[30,62],
   [23,63],[28,66],[6,49],[12,47],[16,51],[6,54],[7,58],[14,61]
  ]:[
   [45,17],[51,17],[45,24],[51,25],[59,9],[61,8],[69,10],[68,13],[54,16],
   [55,22],[70,19],[50,32],[59,32],[66,31],[69,35],[49,37],[52,40],[67,40],
   [58,51],[62,50],[68,55],[44,46],[40,51],[45,53],[27,45],[35,49],[28,55],
   [36,53],[6,44],[11,42],[16,43],[20,48],[6,51],[16,54]
  ];
  for(const [i,j] of grove){
   if(reserve.has(i+','+j)||blocked.has(i+','+j))continue;
   tree(i,j,12+n(5),pink?n(3)!==1:!n(5))
  }
 }
 function trim(){
  const pink=id==='aerie';
  for(const key of tiles){
   const [i,j]=key.split(',').map(Number);
   if(!blocked.has(key)||n(4)>1)continue;
   const west=!tiles.has((i-1)+','+j),east=!tiles.has((i+1)+','+j);
   if(!(west||east||!tiles.has(i+','+(j-1))))continue;
   if(!((i===7||i===8||i===30||i===31||i===38||i===39)&&j>=38&&j<=48)){
    shrub(px(i),py(j),8+n(5),pink?!!n(2):!n(6))
   }
  }
 }
 function pennants(){
  // Windway's navigation lights hang above the training grounds.
  for(const [i,j,s] of [[55,14,-1],[67,11,1],[51,37,-1],[14,42,-1],[41,47,1]]){
   const x=px(i),y=py(j);
   block(x-2,y-41,5,43);block(x-6,y-10,13,11,stone);
   ring(x,y-48,14,15);gemNeedle(x,y-48,s);footprint(i,j)
  }
  function gemNeedle(x,y,s){
   for(let j=0;j<9;j++)r(x+s*(j-4),y-floor(j*.62),1,2*floor(j*.62)+1,cream)
  }
 }
 function market(i,j,p){
  const x=px(i),y=py(j),a=23;
  oval(x,y,a+3,5,pine);
  for(const s of [-1,1])block(x+s*20-2,y-34,5,35);
  block(x-a,y-12,47,13);block(x-a-1,y-15,49,6,stone);
  for(let z=0;z<9;z++){
   const u=x-22+5*z;
   if(p===teal)block(u,y-20,6,6,z%3?lacquer:stone);
   else{oval(u,y-18,3,4,red);oval(u-1,y-19,2,3,rose);r(u,y-22,2,2,leaf)}
  }
  for(let z=0;z<7;z++){
   const u=x-24+7*z;
   r(u,y-37,8,14,ink);r(u+1,y-35,6,10,z%2?white:p);
   oval(u+3,y-26,4,4,ink);oval(u+3,y-27,3,4,z%2?white:p)
  }
  for(let z=0;z<3;z++)r(x-15+z*12,y-9,2,8,ochre);
  r(x-20,y-9,41,2,gold);
  footprint(i,j,1,1)
 }
 function kite(i,j,a,k){
  const x=px(i),y=py(j);
  for(let z=0;z<a*2;z++){
   const d=round(sin(z/a*7)*6);
   r(x+d,y-z,3,2,ink);r(x+d,y-z,2,1,white);
   if(z%9===0)for(const s of [-1,1])for(let j=0;j<4;j++)r(x+d+j*s,y-z-j,1,j*2+1,k)
  }
  for(let z=-a;z<=a;z++){
   const d=round((a-abs(z))*.73),v=y-3*a+z;
   r(x-d-1,v,2*d+3,1,ink);
   if(z!==0){
    r(x-d,v,d,1,z<0?k:cream);r(x+1,v,d,1,z<0?white:k)
   }
  }
  block(x-3,y-11,7,12,brass);footprint(i,j)
 }
 function plantedQuays(){
  for(const [i,j,p] of [[60,14,rose],[67,19,teal],[76,62,rose],[41,55,teal],[28,55,teal],[7,56,rose]])market(i,j,p);
  for(const [i,j,a,k] of [[78,40,14,rose],[76,40,21,teal],[81,45,12,red],[80,45,16,teal],[84,30,12,red]])kite(i,j,a,k);
  // Sealed mailbags stand apart from the collectible feathers.
  for(const [i,j] of [[54,22],[62,15],[70,21],[69,19],[52,58]]){
   const x=px(i),y=py(j);
   oval(x,y,10,3,pine);oval(x,y-9,8,10,ink);oval(x-1,y-9,6,9,nut);
   block(x-5,y-20,11,6,brass);r(x-6,y-12,10,7,white);r(x-3,y-10,5,2,red);footprint(i,j)
  }
 }
 function bowsprit(i,j,s){
  const x=px(i),y=py(j);
  for(let k=0;k<3;k++)for(let z=0;z<35;z++){
   const v=y+k*25-z,u=x+z*s,d=round((35-z)/2);
   r(u,v-d,1,d*2+3,ink);r(u,v-d+2,1,2*d,blue);
   r(u,v-d+2,1,d,sky);r(u,v,1,1,gold)
  }
 }
 function wreckage(){
  const x=px(49)+6,y=py(12)-14;
  // Half a blue and ivory hull, with a split mast and the flight number
  // still visible above the last porthole. The beacon sits in the gap.
  for(let i=-83;i<66;i++){
   const v=round(10*(1-abs(i)/88)**2),b=round(29*(1-abs(i)/90));
   r(x+i,y+v-b,1,b+4,ink);r(x+i,y+v-b+1,1,b,wood);r(x+i,y+v-b+1,1,min(6,b),gold);
   r(x+i,y+v-b+3,1,2,cream)
  }
  function spar(a,b,u,v){
   line(a,b,u,v,ink,6);line(a+1,b+1,u+1,v+1,bark,4);line(a+1,b+1,u+1,v+1,nut,2)
  }
  spar(x+8,y-15,x+37,y-112);spar(x+44,y-12,x+61,y-61);
  spar(x-14,y-81,x+64,y-77);line(x+39,y-111,x+60,y-31,cream);
  for(let j=0;j<54;j++){
   const u=x-10+j,v=y-77+floor(j/15),b=round(40-j%17*.5+sin(j*.12)*5);
   r(u,v,1,b+4,ink);r(u,v+1,1,b+1,j<20?white:sand);r(u,v+2,1,7,blue);
   r(u,v+13,1,b-12,white);r(u,v+b-5,1,4,red)
  }
  for(const [j,bits] of [7,5,5,5,7].entries()){
   for(let i=0;i<3;i++)if((bits>>i)&1)r(x+10+i*3,y-62+j*3,3,3,blue)
  }
  r(x+22,y-62,10,3,blue);for(let j=1;j<=4;j++)r(x+29-floor(j*1.4),y-62+j*3,3,3,blue);
  for(let i=0;i<3;i++)orb(x+5+i*14,y-4,5,metal);
  footprint(48,11,3,2);
  for(const [i,j] of [[13,29],[32,10],[47,39],[28,38],[51,19]]){
   const x=px(i),y=py(j);block(x-7,y-8,15,9);
   line(x-7,y-5,x+6,y-16,ink,4);line(x-6,y-4,x+7,y-15,ochre,2);r(x+4,y-7,5,3,white);footprint(i,j)
  }
 }
 function mooringLines(){
  for(const [i,j,a] of [[30,6,5],[44,21,5],[40,38,4],[10,38,4],[13,28,3],[28,43,4]]){
   const x=px(i),y=py(j),d=a*16;
   for(const u of [x,x+d]){
    block(u-3,y-18,7,18,metal);orb(u,y-18,5);flash(u,y-19,ice)
   }
   for(let j=0;j<=d;j++){
    const z=round(sin(j*PI/d)*10);r(x+j,y-18+z,1,3,ink);r(x+j,y-18+z,1,1,gold)
   }
   footprint(i,j);footprint(i+a,j)
  }
  // Riveted joints echo the building style of the original launch deck.
  for(const [a,b,k] of [[30,18,6],[45,22,4],[40,33,3],[9,38,7],[28,34,4]]){
   for(let j=0;j<k;j++){
    const x=px(a+j),y=py(b);
    r(x-3,y-1,7,3,bark);r(x-3,y-2,7,2,ochre);
    r(x-2,y-2,2,1,gold);r(x+1,y-1,1,1,ink)
   }
  }
  for(const [i,j] of [[31,8],[14,36],[50,16],[32,39],[40,32]]){
   const x=px(i),y=py(j);
   for(let k=0;k<6;k++){
    const d=n(27)-12,u=x+d,v=y+n(20)-10;
    line(u,v,u+2,v+7,bark,2);r(u,v,2,2,nut)
   }
  }
 }
 function skylines(){
  // Royal post loop, balloon repair dock and the first two water gardens.
  island(50,8,74,26,4);island(78,22,86,32,2);
  island(61,34,84,47,4);island(63,54,82,65,4);
  island(35,47,56,62,4);island(21,50,32,67,3);island(4,45,18,63,3);trim();
  for(const a of [
   [51,20,65,21],[55,13,57,23],[53,12,56,13],[56,15,71,16],[64,12,66,17],[64,18,65,26],[69,15,71,24],[65,23,74,24],
   [78,23,82,24],[81,24,82,32],[81,28,84,29],[64,34,65,42],[64,37,70,38],[69,38,70,42],
   [81,34,82,43],[65,41,81,42],[73,41,74,47],[73,54,74,61],[63,58,76,59],[70,60,76,61],
   [38,47,39,56],[38,55,51,56],[50,53,52,59],[43,58,56,59],[43,55,44,59],[35,56,39,57],
   [21,56,32,57],[26,56,27,65],[24,62,29,63],[7,45,8,51],[8,50,10,51],[9,51,10,58],
   [10,57,16,58],[17,56,18,57]
  ])path(...a);
  for(const a of [[50,20,65,20],[56,13,56,20],[64,12,65,15],[65,37,65,41],[74,41,80,41],[38,47,38,55],[26,56,26,65]])path(...a,true);
  for(const b of [[44,20,7],[73,23,7],[81,32,3,true],[64,26,9,true],[73,47,8,true],[55,58,9],[32,56,4],[18,56,4],[7,29,17,true],[38,29,19,true]])bridge(...b);
  postOffice(65,12);baths();
  for(const a of [[53,16],[60,12],[72,14,1],[60,24,1],[68,41],[80,38],[67,57],[78,60,1],[47,53],[24,55,1],[16,48]])cottage(...a);
  for(const a of [[82,25,22],[85,26,16,azure],[79,30,20,teal],[76,15,23],[54,41,18,azure],[46,38,21],[3,42,17]])balloon(...a);
  for(const a of [[53,26,118],[69,26,85],[79,47,84],[66,65,86],[48,62,104],[12,63,99]])fall(...a);
  pond(74,37,35,23);pond(43,51,28,20);
  // Oars and guy ropes tie the three small balloons to the repair dock.
  for(const [i,j,s] of [[82,25,-1],[85,26,-1],[79,30,1]]){
   const x=px(i),y=py(j);
   line(x+8*s,y-1,x+17*s,y+7,bark,2);orb(x+17*s,y+7,3)
  }
  for(const [i,j] of [[52,19],[59,18],[69,14],[69,22],[62,40],[76,44],[66,60],[48,57],[23,58],[11,60]]){
   lamp(px(i),py(j));footprint(i,j)
  }
  for(const [x,y,u] of [[52,24,6],[75,45,4],[39,61,7],[6,61,6],[67,64,9]]){
   const a=px(x),b=py(y)-29;block(a-2,b,5,34);block(a+u*16-2,b,5,34);bunting(a,b,a+16*u,b);
   footprint(x,y);footprint(x+u,y)
  }
  for(const [x,y] of [[58,25],[72,25],[67,46],[55,56],[31,59],[23,60],[10,47],[16,61]]){
   flag(px(x),py(y),43);footprint(x,y)
  }
  for(const [x,y] of [[82,25],[85,26],[79,30]])footprint(x,y)
 }
 function apron(){
  island(43,14,52,28,3);island(53,6,71,24,3);island(46,29,70,41,4);
  island(56,48,70,57,3);island(38,44,48,54,3);island(26,40,36,58,3);island(4,40,22,55,4);trim();
  for(const a of [
   [43,21,48,22],[47,17,48,28],[48,17,52,18],[55,17,68,18],[56,9,57,18],
   [55,9,57,10],[62,14,63,24],[67,17,68,21],[67,20,70,21],
   [47,33,56,34],[54,31,55,39],[54,38,65,39],[64,33,65,41],[55,33,64,34],[62,29,63,34],
   [64,48,65,53],[56,51,65,52],[38,51,48,52],[42,47,43,52],[38,47,43,48],
   [30,40,31,55],[30,45,36,46],[33,44,34,55],[26,51,34,52],[7,40,8,51],[7,43,15,44],
   [14,44,15,51],[7,51,22,52]
  ])path(...a);
  for(const a of [[47,17,47,27],[57,17,66,17],[55,38,64,38],[64,49,64,52],[30,45,35,45],[8,51,21,51]])path(...a,true);
  for(const b of [[36,21,8],[51,17,4],[47,27,7,true],[62,24,6,true],[64,41,8,true],[48,51,9],[36,47,3],[22,51,5],[7,26,15,true],[30,26,15,true]])bridge(...b);
  windsock();transmitter();
  for(const a of [[48,20,-1],[66,23],[60,37,-1],[68,51],[16,49,1]])wing(...a);
  for(const a of [[44,25,75],[58,24,65],[51,40,108],[68,41,94],[58,56,67],[12,55,70]])fall(...a);
  pond(19,44,23,16);pond(59,21,26,16);pond(10,48,19,17);
  for(const [x,y] of [[45,20],[50,26],[57,21],[69,16],[60,32],[66,39],[61,55],[46,50],[28,48],[18,54],[9,47]]){
   flag(px(x),py(y),43);footprint(x,y)
  }
 }
 function moorings(){
  for(const [x,y,d] of [[26,9,-1],[39,8,1],[52,14,1],[50,34,1],[35,38,1],[25,37,-1],[4,33,-1],[20,29,1]])bowsprit(x,y,d);
  island(26,5,39,20,4);island(42,9,53,23,3);island(38,30,50,41,4);
  island(25,33,35,44,3);island(4,27,20,39,4);
  for(const a of [
   [26,13,39,14],[32,7,33,14],[30,14,31,20],[42,13,50,14],[45,12,46,23],[49,14,50,19],[45,18,50,19],
   [45,30,46,36],[38,35,46,36],[25,35,35,36],[30,33,31,41],[7,27,8,35],[8,34,20,35]
  ])path(...a);
  for(const a of [[26,13,38,13],[45,12,45,21],[39,35,46,35],[30,34,30,41],[8,34,18,34]])path(...a,true);
  for(const b of [[18,13,9],[39,13,4],[45,23,8,true],[35,35,4],[30,20,14,true],[20,34,6],[7,17,11,true]])bridge(...b);
  wreckage();beacon();
  for(const [i,j,a] of [[33,13,41],[48,16,27],[44,36,33],[30,37,40],[12,34,38]])ring(px(i),py(j),a,round(a*.73));
  for(const [i,j] of [[28,11],[37,11],[35,18],[43,17],[50,21],[41,34],[48,38],[28,41],[33,41],[11,30],[16,37]])pylon(i,j);
  for(const [i,j,s] of [[28,16,1],[37,17,-1],[51,16,1],[39,38,1],[26,38,1],[17,32,-1],[6,36,-1]]){
   flag(px(i),py(j),47,s);footprint(i,j)
  }
 }
 if(city)skylines();else if(storm)moorings();else apron();
 if(!storm)plant();
 if(city)plantedQuays();else if(storm)mooringLines();else pennants();
 c.putImageData(page,0,0);
 for(const [x,y,cold] of lights){
  const a=cold?28:21,halo=c.createRadialGradient(x,y,0,x,y,a);
  halo.addColorStop(0,cold?'#29fff683':'#ffe38a96');halo.addColorStop(1,'#fff5c600');c.fillStyle=halo;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return {...base,W,H,cv,blocked,highlands:{water,banners,gems,steam,rigs,bubbles}}
}
function drawSkyreachLand(c,t){
 const props=world.highlands;
 if(!props)return;
 const {water,banners,gems,steam,rigs,bubbles}=props;
 const {sin,cos,round,floor}=Math,r=pencil(c);
 const right=cameraX+surface.width,bottom=cameraY+surface.height;
 const visible=(x,y,a)=>x>=cameraX-a&&x<right+a&&y>=cameraY-a&&y<bottom+a;
 const ink='#172242',red='#bf334c',rose='#ff606b',white='#fff8cf',aqua='#83ffe7';
 const stage=progress.wind?.flight?.step||0;
 for(const [x,y,h] of water)if(visible(x,y,h)){
  for(let j=0;j<5;j++){
   const u=x-5+j*2,z=(t/12+j*13)%(h-7);
   r(u,y+z,2,7,j%2?'#aeffff':'#fffdfa')
  }
 }
 for(const [x,y,v] of gems)if(visible(x,y,6)&&sin(v+t/330)>.3){
  r(x-4,y,9,1,white);r(x,y-5,1,11,aqua)
 }
 for(const [x,y,v] of bubbles)if(visible(x,y,9)&&sin(v+t/330)>.3)r(x+sin(v+t/490)*3,y,5,1,white);
 for(const [x,y] of steam)if(visible(x,y,52)){
  for(let j=0;j<5;j++){
   const z=(t/54+j*9)%43,u=x+sin(t/657+j)*6;
   r(u,y-z,2+floor(z/8),3,'#eeffffb9');r(u+1,y-z-2,3,3,'#eeffff80')
  }
 }
 function pennant(x,y,s,width,k){
  for(let i=0;i<width;i++){
   const u=x+s*i,z=round(y+sin(i*.2-t/231)*i*.11),h=12-floor(i*8/width);
   r(u,z,1,h,ink);r(u,z+1,1,h-2,k);r(u,z+2,1,1,white)
  }
 }
 for(const [x,y,s] of banners)if(visible(x,y,40))pennant(x,y,s,32,rose);
 for(const [x,y,kind] of rigs)if(visible(x,y,100)){
  if(kind==='rotor'){
   for(let j=0;j<3;j++){
    const a=t/400+j*2.094;
    for(let i=4;i<15;i++){
     const u=x+cos(a)*i,v=y+sin(a)*i;
     r(u-2,v-2,5,5,ink);r(u-1,v-1,3,3,white)
    }
   }
   r(x-2,y-2,5,5,red)
  }else if(kind==='sock'){
   for(let j=0;j<43;j++){
    const v=y+round(sin(j*.12-t/360)*j*.115),b=8-floor(j*.11);
    r(x+j,v-b,1,b*2+1,ink);r(x+j,v-b+1,1,b*2-1,floor(j/8)%2?white:rose)
   }
   for(let j=-1;j<=1;j++)pennant(x+j*34,y+39,stage<2&&j===-1?-1:1,24,[rose,'#ffc342',aqua][j+1])
  }else if(kind==='echo'){
   for(let i=0;i<3;i++){
    const radius=11+(t/78+i*9)%27;
    for(let j=0;j<23;j++){
     const a=-2.22+j*.057;
     r(x+cos(a)*radius,y+sin(a)*radius,2,2,stage>=3?aqua:white)
    }
   }
  }else if(kind==='beacon'){
   const lit=stage===4,k=lit?aqua:white;
   if(lit||sin(t/432)>.08){
    const d=lit?16:9;
    r(x-d,y,2*d+1,1,k);r(x,y-d,1,2*d+1,k);r(x-3,y-3,7,7,k)
   }
  }else if(kind==='spark'){
   const a=t/555;
   for(let j=0;j<10;j++){
    const v=a+j*.628,h=18+sin(j*7+t/355)*5;
    r(x+h*cos(v),y+h*sin(v)*.6,2,2,j%2?aqua:white)
   }
  }
 }
}
