'use strict';
// The Quiet Minute. Preserve the centre of each chapter map, including
// both pump states, the old town's fountain and the guardian's glass.
function widenQuietCity(id,base){
 const sea=id==='undersea',past=id==='oldtown',vault=id==='archive',shift=sea?36:past?22:24;
 const W=base.W+2*shift,H=base.H,w=W*16,h=H*16,offset=shift*16;
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),{r,line,poly,oval,ring,shine,glow,fade,rim}=skyPixels(c,h);
 const {sin,cos,floor,round,max,min,sqrt,PI}=Math,random=prng(3231+shift),n=a=>floor(random()*a);
 const ink='#0a1739',abyss='#05122e',navy='#123357',slate='#445c8d',steel='#7b99ca',
  ice='#bafcff',teal='#0f647c',jade='#189c99',pool='#22cfc8',mint='#72f7de',white='#fffbd8',
  gold='#ffc955',lemon='#fff398',sand='#ffc681',copper='#c87343',rust='#8d4042',oak='#472744',
  crimson='#b93856',blush='#fa7677',rose='#ffb8bd',purple='#613887',lilac='#bc7aed',pink='#fc9fef';
 const quiet={shift,glints:[],wheels:[],puffs:[],trails:[],sparks:[]};
 const pass=new Uint8Array(W*H),blocked=new Set();
 function area(l,a,u,b,m=1){
  for(let y=a;y<=b;y++)pass.fill(m,y*W+l,y*W+u+1)
 }
 // Each room is assembled from raised landings and three-tile spans.
 // Their bounds drive both the paving and the collision map.
 function land(x,y,u,v,cut=1){
  for(let j=y;j<=v;j++){
   const d=max(0,cut-min(j-y,v-j));
   area(x+d,j,u-d,j)
  }
 }
 const spans=[];
 function span(l,y,u,vertical=false){
  if(vertical)area(l-1,y,l+1,u,2);else area(l,y-1,u,y+1,2);
  spans.push([l,y,u,vertical])
 }
 for(let y=0;y<H;y++)for(let x=0;x<base.W;x++)if(!base.blocked.has(x+','+y))pass[y*W+x+shift]=3;
 if(sea){
  // The dry dock and tide turbines sit under separate glass canopies.
  land(2,9,19,26,4);land(21,7,31,22,2);land(3,28,14,42,2);land(17,33,29,45,3);
  land(24,26,33,32,1);land(2,14,8,20);land(12,38,23,41);
  span(18,18,22);span(25,21,27,true);span(8,25,29,true);span(13,29,24);span(31,29,38);
  span(27,32,34,true);span(28,40,40);
  land(114,8,132,28,4);land(102,7,112,24,2);land(101,26,110,32,1);
  land(116,31,131,43,3);land(104,36,115,44,2);land(122,11,132,20);
  span(110,18,115);span(106,23,27,true);span(123,27,32,true);span(96,29,103);
  span(109,29,116);span(115,27,32,true);land(113,30,119,34,1);
  span(108,31,37,true);span(114,39,118);span(91,40,105);
 }else if(past){
  // An open lane through the west grove. The eastern decks meet both
  // bridges at the far end of Sunwake Quay.
  land(2,8,18,22,3);land(4,18,25,19,0);land(3,25,19,37,3);land(2,30,9,35,1);
  land(4,22,6,26,0);land(14,22,17,26,0);
  land(100,9,117,23,3);land(101,25,118,37,3);land(100,27,103,32,1);
  span(91,15,102);span(91,28,102);span(105,22,26,true);span(114,22,26,true);
 }else{
  // The tapes occupy outer galleries, leaving the central seal untouched.
  for(let side=0;side<2;side++){
   const f=x=>side?W-1-x:x;
   const lens=(x,y,u,v,d)=>land(min(f(x),f(u)),y,max(f(x),f(u)),v,d);
   lens(2,7,14,18,2);lens(17,6,22,14,1);lens(5,17,21,23,2);
   lens(13,10,18,12,0);lens(20,13,23,20,1);
   span(side?46:22,17,side?52:28)
  }
 }
 const structures=sea?[[13,17,3,5],[120,17,3,5],[23,37,3,4]]:
  past?[[10,15,3,5],[108,15,3,5],[10,32,3,5]]:[[10,11,3,5],[64,11,3,5],[19,19,2,4]];
 // Paint the base before closing off the footprints of the buildings.
 const place=(x,y)=>pass[y*W+x];


 function fill(x,y,a,b,col,hi=gold){rim(x,y,a,b,col,hi,ink)}
 function eye(x,y,z,k){
  ring(x,y,z+3,ink,z+2,rust,z+1,gold,z,ink,z-2,k);
  r(x-z+4,y-z+3,max(1,z-3),2,white)
 }
 function lamp(x,y,k=gold,a=14){
  fill(x-2,y-a,5,a,slate,ice);
  fill(x-4,y-a-7,9,10,copper);r(x-3,y-a-5,7,7,k);r(x,y-a-4,2,5,white);
  fill(x-5,y-a-8,11,2,rust);r(x,y-a-11,2,3,gold);
  glow(x,y-a-2,30,k,'84');quiet.glints.push([x,y-a-2])
 }
 function coral(x,y,i){
  const [a,b,d]=[[purple,lilac,pink],[rust,blush,rose],[teal,pool,mint]][i%3];
  oval(x,y,17,5,navy);oval(x,y-2,15,4,a);
  for(let z=-2;z<=2;z++){
   const u=x+z*6,v=y-16+n(11)-round(13*cos(z*.74)),l=v-4-n(7);
   for(let j=6;j>=2;j-=2){
    const col=j===6?ink:j===4?a:b;
    for(let k=0;k<11;k++)r(x+z*k*.6-j/2,y-3-k*(y-v-2)/10,j,j,col);
    r(u-j/2,l,j,v-l+2,col)
   }
   ring(u,l,4,a,3,b,2,d);r(u-1,l-2,2,1,white)
  }
  glow(x,y-17,29,d,'65');quiet.glints.push([x,y-25])
 }
 function ladder(x,y,a,b,metal){
  for(let k=0;k<b;k+=5){
   r(x,y+k,a,5,ink);r(x+1,y+k,a-2,2,metal?steel:sand);
   r(x+1,y+k+2,a-2,2,metal?slate:copper)
  }
 }
 function halo(x,y,a,b,k){
  for(const [j,col] of [[5,ink],[4,rust],[3,sand],[2,navy],[0,k]])oval(x,y,a+j,b+j,col)
 }
 function chartRose(x,y,a,col){
  halo(x,y,a,round(.68*a),navy);
  for(let j=0;j<24;j++){
   const q=j*PI/12,u=cos(q),v=.68*sin(q);
   line(j%3?steel:sand,x+a*u,y+a*v,x+(a-4)*u,y+(a-4)*v)
  }
  for(let j=0;j<8;j++){
   const q=j*PI/4,u=cos(q),v=sin(q),d=j%2?a*.6:a*.87;
   poly(j%2?steel:col,x,y,x+u*d,y+.68*v*d,x-v*8,y+u*5);
   poly(j%2?teal:white,x,y,x+u*d,y+.68*v*d,x+v*8,y-u*5)
  }
  eye(x,y,5,col);quiet.glints.push([x,y])
 }
 function hull(x,y,w,h,k,light){
  for(let i=0;i<h;i++){
   const a=round(w*sqrt(1-((i-h+.5)/h)**2));
   r(x-a-2,y+i-h,2*a+5,1,ink);r(x-a,y+i-h,2*a+1,1,k);
   r(x-a+1,y+i-h,a,1,light);r(x-a*.68,y+i-h,1+floor(a*.15),1,'#ffffff98');
   for(let j=-2;j<3;j++)r(x+j*.42*a,y+i-h,2,1,navy);
   if(i<2)r(x-a,y+i-h,2*a+1,1,gold)
  }
  fill(x-w-3,y,2*w+7,4,rust)
 }
 function dome(x,y,a,b){
  for(let i=0;i<b;i++){
   const z=sqrt(1-((b-i-.5)/b)**2),half=round(a*z);
   r(x-half-4,y+i,5,1,ink);r(x+half,y+i,5,1,ink);
   r(x-half,y+i,2*half+1,1,'#28deda25');
   for(let j=-3;j<=3;j++){
    const q=j===3?1:j===-3?-1:j*.355,u=x+half*q;
    r(u-1,y+i,4,1,navy);r(u,y+i,1,1,j%2?jade:gold)
   }
   if(i%12===0){
    r(x-half,y+i,2,3,mint);r(x+half,y+i,2,3,mint)
   }
  }
  eye(x,y,6,gold);shine(x,y,6,white)
 }
 function skyline(){
  for(const left of [true,false]){
   const u=left?0:w-offset,v=u+offset;
   c.save();c.beginPath();c.rect(u,0,offset,h);c.clip();
   if(past){
    r(u,0,offset,h,'#309fc7');
    for(let i=0;i<1040;i++){
     const x=u+n(offset),y=n(h);r(x,y,3+n(9),1,n(2)?'#92ebee77':'#368eb666');
     if(i%13===0)quiet.sparks.push([x,y])
    }
    for(let i=0;i<33;i++){
     const x=u+n(offset),y=n(h);
     oval(x,y,10,3,'#67c4df');oval(x,y-1,7,3,navy);oval(x,y-3,6,3,slate);r(x-3,y-6,4,2,steel)
    }
    if(left){
     for(let y=0;y<36;y++)for(let x=0;x<shift;x++){
      if(y>=32+round(sin(x*.3)*2)&&x<19)continue;
      if(y>11&&y<31&&x>1&&x<19)continue;
      if(y>31&&x>19)continue;
      r(x*16,y*16,16,16,'#639752');
      leaves(c,px(x),py(y),13,n(8000),n(3))
     }
    }
   }else{
    const bg=sea?fade(0,h,'#66f3de','#0e6582','#073361','#072450','#071537'):
     fade(0,370,'#45d7d7','#096396','#0a4870','#0e1c43',abyss);
    r(u,0,offset,h,bg);
    for(let i=0;i<29;i++){
     const x=u+n(offset);
     for(let j=0;j<205;j+=2)r(x+(.48-(i%3)*.45)*j,j,6+n(2)+j*.068,2,'#e0ffff12')
    }
    if(sea)for(let i=0;i<525;i++)r(u+n(offset),n(48),4+n(14),1,i%2?'#e9ffff98':'#0c9dad70');
    for(let i=0;i<35;i++){
     const x=u+n(offset),y=sea?108+n(119):67+n(84),a=7+n(12);
     r(x,y,a,sea?190:101,'#092959c5');r(x+3,y-6,a-6,6,navy);
     r(x+floor(a*.5),y-17,1,16,navy);
     for(let j=0;j<22;j++)if(n(4)===1)r(x+2+j%2*4,y+4+floor(j/2)*7,2,3,'#36d8cc7c')
    }
    for(let i=0;i<230;i++){
     const x=u+n(offset),y=n(h);
     r(x,y,1,1,'#51bde6');if(i%9===0)quiet.sparks.push([x,y])
    }
    if(sea){
     for(let i=0;i<56;i++){
      const x=u+n(offset),y=347+n(h-305);
      for(let j=0;j<5;j++)line('#0b3765',x,y,x+7*j-12,y-12-j*5,x+9*j-10,y-22-j*5);
      oval(x,y,17,7,'#0a3465')
     }
     dome(u+offset/2,52,offset/2-13,346)
    }else{
     for(let x=u+10;x<v;x+=61){
      const dx=x<u+offset/2?-27:27;
      for(let y=0;y<218;y++){
       const q=x+dx*(y-154)/174;
       r(q-6,y,13,1,ink);r(q-4,y,9,1,navy);r(q,y,2,1,sand)
      }
     }
     for(let x=u;x<v;x+=23){
      r(x,151,22,h-151,ink);r(x,161,21,h-161,navy);
      for(let y=168;y<h;y+=9)r(x+3,y,16,3,teal)
     }
    }
   }
   c.restore()
  }
 }
 // The memory gardens are cut into turf. The present has glazed tile,
 // riveted rims and brass pipes suspended over open ocean.
 function floorTiles(){
  for(let y=H-1;y>=0;y--)for(let x=0;x<W;x++){
   if(place(x,y)!==1)continue;
   const u=x*16,v=y*16;
   const south=!place(x,y+1),north=!place(x,y-1),west=!place(x-1,y),east=!place(x+1,y);
   if(past){
    const grass=x<shift&&!(y>=17&&y<=19||x>=9&&x<=11||y>=32&&y<=33||y>=15&&y<=16);
    if(south&&(x<18||x>25)){r(u,v+16,16,6,oak);r(u,v+16,16,3,copper);r(u,v+22,16,2,'#e3fff2')}
    r(u,v,16,16,grass?'#8bcb65':(x+y)%2?'#ebc483':'#f1cc92');
    for(let j=0;j<9;j++)r(u+n(15),v+n(15),2,1,grass?'#6ab859':'#c4795484');
    if(!grass)for(let j=0;j<16;j+=8){r(u,v+j,16,1,'#dca774');r(u+(j?8:0),v+j,1,8,'#dca774')}
    if(north)r(u,v,16,3,gold);
    if(south)r(u,v+13,16,3,'#ffd788');
    if(west)r(u,v,2,16,sand);
    if(east)r(u+14,v,2,16,sand);
    if(grass&&n(4)===1)flower(c,u+5+n(6),v+6+n(5),n(3));
    continue
   }
   if(south){
    r(u,v+16,16,18,ink);r(u,v+19,16,9,navy);r(u,v+22,16,2,teal);
    if(!(x%3))eye(u+8,v+24,4,jade)
   }
   r(u,v,16,16,ink);
   r(u+1,v+1,15,15,vault?(x+y)%2?'#275575':'#2a6582':(x+y)%2?'#445a85':'#4b658c');
   r(u+1,v+1,15,1,vault?'#5992a3':'#7286ad');r(u+2,v+2,2,2,'#93bcbd');
   if(!vault){r(u+1,v+8,15,1,'#263554');r(u+3,v+11,3,1,'#11275572')}
   if(north){r(u,v,16,5,ink);r(u,v+1,16,2,teal);r(u,v+1,16,1,mint)}
   if(south){r(u,v+12,16,4,ink);r(u,v+13,16,2,copper);r(u,v+13,16,1,gold)}
   if(west||east){
    const a=west?u:u+12;r(a,v,4,16,ink);r(a+1,v,2,16,copper);r(a+1,v,1,16,gold)
   }
  }
 }
 function bridge(x0,y0,end,vertical){
  const x=(x0-(vertical?1:0))*16,y=(y0-(vertical?0:1))*16,L=16*(end-(vertical?y0:x0)+1);
  function rail(a,b,u,v,col){if(vertical)r(x+b,y+a,v,u,col);else r(x+a,y+b,u,v,col)}
  rail(0,0,L,48,past?oak:ink);
  for(let j=0;j<L;j+=8){
   rail(j+1,3,7,42,past?copper:slate);rail(j+1,3,1,42,past?sand:steel);
   if(!past){
    rail(j+2,6,4,36,navy);rail(j+3,6,2,36,teal);
    for(let k=0;k<4;k++)rail(j+3,k*9+8,2,3,k%2?mint:jade)
   }else for(let k=0;k<4;k++)rail(j+3+n(4),k*10+6,1,7,oak+'70')
  }
  for(let i=0;i<2;i++){
   const d=i*44;
   rail(0,d,L,4,rust);rail(0,d,L,1,gold);
   for(let j=0;j<L;j+=32){rail(j,d-1,5,6,ink);rail(j+1,d,3,3,sand)}
  }
 }
 function signal(x,y,col){
  fill(x-12,y-3,25,5,rust);fill(x-7,y-12,15,9,teal);
  eye(x,y-16,8,col);shine(x,y-16,5,white);
  glow(x,y-16,44,col,'a0');quiet.glints.push([x,y-16])
 }
 function wheel(x,y,z,k){
  ring(x,y,z+5,ink,z+3,rust,z+1,gold,z-1,ink,z-3,navy);
  for(let j=0;j<28;j++){
   const a=j*PI/14,b=j%2?z-5:z-7;
   line(j%2?slate:k,x+(z-3)*cos(a),y+(z-3)*sin(a),x+b*cos(a),y+b*sin(a))
  }
  ring(x,y,z-8,ink,z-10,teal,6,ink,4,k);glow(x,y,z*1.75,k,'45');
  quiet.wheels.push([x,y,z-9,k])
 }
 function pier(x,y,z=57,k=teal){
  fill(x-z,y-12,z*2+1,10,k);fill(x-z+5,y-20,z*2-9,7,slate,steel);
  for(const s of [-1,1]){
   fill(x+s*(z-9)-4,y-29,9,24,rust);r(x+s*(z-9)-2,y-26,3,18,copper);
   eye(x+s*(z-9),y-27,5,mint)
  }
  ladder(x-20,y-12,41,13,true)
 }
 function lifeboat(x,y,dim=false){
  const col=dim?jade:crimson;
  // White cabin, signal flag, clamped rescue float and a pair of davits.
  for(let s of [-1,1]){
   const a=x+s*58;
   fill(a-4,y-89,9,86,slate,steel);r(a-1,y-83,2,77,ice);
   for(let j=0;j<15;j++)r(a-s*j-5,y-88-j,11,7,j%5===0?gold:rust);
   eye(a-s*15,y-101,6,gold);r(a-s*15-1,y-100,2,56,oak);
   glow(a,y-91,16,lemon)
  }
  pier(x,y,58);fill(x-5,y-103,4,48,copper);
  poly(ink,x,y-103,x+28,y-96,x,y-87);poly(col,x,y-101,x+23,y-96,x,y-90);r(x,y-101,2,12,white);
  ring(x-3,y-105,3,ink,2,lemon);
  fill(x-33,y-69,62,27,'#ffc18a',white);fill(x-21,y-79,40,10,col,rose);
  fill(x-37,y-71,70,4,rust);
  for(let j=0;j<4;j++){
   const u=x-27+j*13;fill(u,y-63,9,15,teal,navy);r(u+1,y-61,7,7,pool);r(u+1,y-61,2,10,white)
  }
  for(let j=0;j<24;j++){
   const a=floor(57-j*.78),k=j<4?ink:j<7?white:j<12?sand:j<19?col:oak;
   r(x-a,y-45+j,2*a+1,1,ink);r(x-a+3,y-45+j,2*a-5,1,k)
  }
  for(let i of [-32,-20,20,32])ring(x+i,y-35,4,ink,2,gold);
  ring(x,y-35,13,ink,11,white,7,ink,5,navy);
  for(let j=0;j<4;j++){
   const d=j*PI/2;r(x+8*cos(d)-3,y-38+8*sin(d),7,7,blush)
  }
  glow(x-15,y-56,31,mint,'65')
 }
 function power(x,y){
  for(const s of [-1,1]){
   const u=x+s*42;
   fill(u-11,y-83,23,68,slate,steel);r(u-5,y-78,11,52,jade);r(u-3,y-78,4,52,mint);
   for(let j=0;j<5;j++)fill(u-14,y-32-11*j,29,4,rust,sand);
   eye(u,y-91,11,lemon);shine(u,y-91,7,white);glow(u,y-91,42,gold);
   quiet.trails.push([u,y-91,x,y-106]);
   quiet.puffs.push([u+s*8,y-92,mint])
  }
  fill(x-28,y-68,57,48,teal,steel);
  hull(x,y-69,29,32,teal,jade);eye(x,y-105,7,lemon);
  wheel(x,y-53,30,mint);pier(x,y);
  fill(x-13,y-30,27,13,ink);r(x-9,y-28,19,9,teal);
  for(let i=-1;i<=1;i++)r(x+i*5-1,y-27,3,6,mint);
  glow(x,y-24,25,pool)
 }
 function inn(x,y){
  for(const s of [-1,1]){
   const u=x+s*34;fill(u-15,y-48,31,37,steel);hull(u,y-51,16,20,teal,jade);
   for(let i=-1;i<=1;i++)fill(u+i*8-2,y-41,4,18,teal,mint);
   eye(u,y-12,6,ice)
  }
  fill(x-24,y-57,49,51,slate,ice);hull(x,y-57,27,27,jade,pool);
  for(let j=-1;j<=1;j+=2)fill(x+j*20-2,y-51,5,44,copper);
  fill(x-12,y-31,25,25,navy,steel);r(x-9,y-28,19,23,teal);r(x-7,y-26,15,19,pool);r(x,y-27,1,21,navy);
  ladder(x-17,y-9,35,10,true);
  eye(x,y-53,16,teal);r(x-10,y-56,21,7,mint);r(x-3,y-63,7,21,mint);
  r(x-9,y-55,18,2,white);r(x-2,y-62,2,18,white);glow(x,y-53,42,mint,'75');
  quiet.glints.push([x,y-53]);quiet.puffs.push([x-37,y-72,mint])
 }
 function sub(x,y,k){
  // A service sub anchored to the seabed by a winch.
  r(x-2,y-30,4,52,navy);ring(x,y+11,6,ink,4,gold,2,ink);
  fill(x+8,y-45,4,16,copper);fill(x+1,y-48,12,4,rust);
  fill(x+22,y-24,15,6,slate);fill(x+34,y-35,3,30,teal,mint);
  halo(x,y-22,28,14,k);r(x-23,y-14,47,5,rust);r(x-19,y-14,38,2,sand);
  eye(x-17,y-24,11,pool);eye(x+10,y-24,6,teal);
  fill(x+5,y-6,10,5,slate);lamp(x-29,y+2,lemon,10);quiet.puffs.push([x+37,y-12,mint])
 }
 function pallet(x,y,k){
  for(let i=-1;i<=1;i++){
   const a=x+i*13,b=y-(i===0?10:0);
   fill(a-6,b-12,13,11,rust,sand);r(a-6,b-9,13,5,k);r(a-1,b-10,3,7,gold);r(a+2,b-10,2,7,copper)
  }
 }
 function hoist(x,y,s){
  for(let j=0;j<29;j++)r(x+s*j-3,y-44-j,7,6,j%7?copper:gold);
  fill(x-6,y-54,13,51,teal,steel);fill(x-10,y-4,21,5,rust);
  for(let j=0;j<3;j++)fill(x-8,y-14-j*13,17,3,rust);
  eye(x,y-49,8,jade);eye(x+s*29,y-73,5,gold);
  r(x+s*29-1,y-71,2,37,ink);ring(x+s*29,y-33,5,ink,4,sand,2,navy)
 }
 function turbine(x,y,k){
  fill(x-6,y-26,13,22,teal,steel);fill(x-19,y-3,39,4,rust);
  wheel(x,y-38,25,k);
  for(const s of [-1,1]){
   fill(x+s*24-4,y-32,9,32,teal);eye(x+s*24,y-32,6,k)
  }
 }
 function mast(x,y,k){
  fill(x-8,y-80,17,77,teal,steel);r(x-4,y-75,9,74,k);r(x-4,y-75,3,67,white);
  for(let i of [1,8,69,76])fill(x-13,y-5-i,27,4,rust);
  eye(x,y-87,10,ink);shine(x,y-87,7,k);glow(x,y-87,27,k,'7a');quiet.glints.push([x,y-87])
 }
 function recorder(x,y,k){
  for(let s of [-1,1]){
   const u=x+s*46;
   fill(u-6,y-68,13,59,navy,k);
   for(let i=0;i<7;i++)r(u-4,y-61+7*i,9,3,i%3?k:teal);
   ring(u,y-74,8,ink,6,k,4,teal);
   quiet.glints.push([u,y-74])
  }
  fill(x-40,y-77,81,64,rust,gold);fill(x-36,y-73,73,55,navy,ice);
  fill(x-30,y-56,61,29,ink,k);
  for(let s of [-1,1])wheel(x+s*21,y-65,20,k);
  for(let j=0;j<4;j++)line(j%2?copper:sand,x-26,y-58+j,x-11,y-34+j,x+11,y-34+j,x+26,y-58+j);
  eye(x,y-35,7,k);pier(x,y,52);
  for(let j=-1;j<=1;j++)r(x+8*j-2,y-17,5,4,j===0?k:blush);
  glow(x,y-56,51,k,'42')
 }
 function booth(x,y){
  fill(x-30,y-36,61,28,slate,ice);hull(x,y-38,30,22,purple,lilac);
  for(let j of [-21,21])eye(x+j,y-22,6,pink);
  fill(x-12,y-41,25,30,teal);r(x-8,y-29,17,5,white);r(x-2,y-35,5,17,white);
  ladder(x-22,y-8,45,10,true);glow(x,y-28,32,pink,'91')
 }
 function bookshelf(x,y,k){
  fill(x-21,y-35,43,36,rust);r(x-18,y-33,37,31,ink);
  for(let j=0;j<2;j++)for(let i=0;i<7;i++){
   const a=x-16+i*5,b=y-j*15-14;r(a,b,4,12,n(3)===0?k:slate);r(a,b+2,3,2,sand)
  }
  fill(x-21,y-19,43,3,rust)
 }
 function galley(x,y,soup){
  const main=soup?crimson:jade,hi=soup?blush:mint;
  fill(x-47,y-49,95,43,'#e4a66b',sand);
  for(let i=-2;i<=2;i++){
   fill(x+i*19-6,y-37,13,20,oak);r(x+i*19-4,y-34,9,14,lemon);r(x+i*19,y-34,2,14,copper);
   r(x+i*19-5,y-27,10,2,copper)
  }
  fill(x-51,y-16,103,9,rust,gold);
  for(let i=-4;i<=4;i++){
   const a=x+i*11,b=y-17-n(3);
   oval(a,b-1,6,4,oak);oval(a,b-2,5,4,soup?white:gold);oval(a,b-3,4,2,soup?blush:sand);
   if(!soup)r(a,b-6,1,3,lemon)
  }
  fill(x-39,y-85,13,38,rust);fill(x-42,y-88,19,5,copper);
  quiet.puffs.push([x-32,y-88,white]);quiet.puffs.push([x-37,y-94,white]);
  for(let i=0;i<27;i++){
   const a=35+round(i*.72);
   r(x-a-2,y-72+i,a*2+5,2,ink);r(x-a,y-72+i,a*2+1,1,i%6?main:hi);
   for(let j=-2;j<=2;j++)r(x+j*.37*a,y-72+i,2,1,i%6?hi:white)
  }
  fill(x-54,y-45,109,6,oak);
  for(let j=-5;j<=5;j++){
   const a=x+j*10;r(a-4,y-43,9,7,Math.abs(j%2)?white:hi);r(a-3,y-36,7,2,main)
  }
  ring(x,y-68,22,ink,20,gold,18,oak,15,main);
  if(soup){
   oval(x,y-66,13,9,white);oval(x,y-69,13,6,sand);oval(x,y-69,11,4,blush);
   r(x-4,y-71,5,3,lemon);r(x+5,y-68,3,2,mint);r(x-6,y-58,13,2,white);
   for(let i of [-4,3])line(white,x+i,y-75,x+i-2,y-79,x+i,y-83)
  }else{
   for(let i of [-1,1]){oval(x+7*i,y-66,6,8,oak);oval(x+7*i,y-67,5,8,gold)}
   oval(x,y-70,7,10,copper);oval(x,y-71,6,10,lemon);r(x-3,y-75,7,2,sand);r(x-3,y-70,7,2,sand)
  }
  glow(x,y-29,46,lemon,'72');quiet.glints.push([x,y-66]);ladder(x-19,y-8,39,8,false)
 }
 function glasshouse(x,y,k){
  // Places of work remain lit, though their owners have left.
  fill(x-30,y-31,61,32,slate,steel);hull(x,y-34,33,20,k,jade);
  for(let s of [-1,1]){
   fill(x+s*20-7,y-23,15,15,oak);r(x+s*20-5,y-21,11,11,lemon);r(x+s*20,y-21,2,11,copper);
   glow(x+s*20,y-16,27,gold,'65')
  }
  fill(x-8,y-24,17,25,ink,steel);r(x-6,y-23,13,23,navy);r(x-4,y-20,9,9,ice)
 }
 function planter(x,y){
  fill(x-12,y-8,25,10,copper);
  for(let j=-2;j<=2;j++)flower(c,x+j*5,y-10-n(3),n(3))
 }
 function shed(x,y){
  fill(x-48,y-42,97,43,rust);r(x-39,y-35,79,24,navy);
  for(let i=-2;i<=2;i++){
   const a=x+16*i;ring(a,y-24,6,ink,4,lemon);r(a-2,y-22,5,4,gold)
  }
  for(let j=-5;j<=5;j++){
   const a=x+j*10,col=j%2?ice:teal;
   r(a-4,y-54,10,16,col);oval(a,y-38,5,4,col)
  }
  fill(x-51,y-56,103,3,copper);eye(x,y-54,10,mint);
  fill(x-24,y-9,49,11,oak);r(x-19,y-5,39,3,copper)
 }
 // Fixed scenery closes just its floor footprint. Overhanging lanterns
 // and highlights never remove a square from the walking path.
 function prop(x,y,size,fn,...args){
  fn(px(x),py(y)-3,...args);area(x-size,y,x+size,y,0)
 }
 function undersea(){
  for(const [i,[x,y]] of [[1,18],[3,26],[13,8],[20,14],[22,7],[31,14],[33,24],
    [1,38],[5,43],[10,45],[19,46],[29,44],[33,37],[25,34],[33,31],[17,27],
    [102,18],[112,7],[117,7],[133,26],[113,23],[99,35],[105,45],[130,43],[114,46],
    [131,30],[134,12],[131,34],[106,29],[119,26],[130,25]].entries()){
   if(!place(x,y))coral(px(x),py(y),i)
  }
  for(const [x,y,k] of [[3,17,2],[8,10,0],[18,15,1],[23,9,1],[31,18,2],[30,32,1],[9,31,0],[4,37,1],
    [17,40,2],[19,43,0],[23,45,0],[111,16,1],[102,31,0],[104,11,2],[115,16,0],[125,12,2],
    [131,24,1],[122,41,2],[130,36,1],[106,42,0]])prop(x,y,0,coral,k);
  chartRose(px(10),py(21),44,gold);chartRose(px(123),py(23),42,mint);
  chartRose(px(26),py(14),37,mint);chartRose(px(107),py(14),37,gold);
  chartRose(px(9),py(35),40,pink);chartRose(px(123),py(38),43,gold);
  for(const [x,y] of [[4,13],[17,12],[22,12],[30,14],[23,20],[4,22],[14,26],[29,27],
    [5,32],[12,34],[19,38],[27,38],[22,44],[102,28],[109,22],[110,35],[110,42],
    [116,21],[119,34],[127,21],[131,22],[129,37],[122,42],[113,41],[104,13],[111,12]]){
   prop(x,y,0,lamp,(x+y)%2?gold:mint,23)
  }
  prop(7,13,0,hoist,-1);prop(17,23,0,hoist,-1);
  prop(5,18,1,pallet,blush);prop(27,10,1,pallet,gold);
  prop(29,20,0,signal,mint);prop(103,21,0,signal,gold);
  prop(9,41,1,pallet,pink);prop(6,31,1,glasshouse,purple);prop(27,43,1,pallet,mint);
  prop(21,41,1,glasshouse,teal);
  prop(110,40,1,turbine,mint);prop(127,34,1,turbine,gold);
  prop(128,13,1,turbine,ice);prop(119,27,1,pallet,mint);prop(119,42,1,glasshouse,purple);
  prop(107,9,1,pallet,rose);prop(131,19,0,signal,gold);
  sub(px(17),py(34),blush);sub(px(113),py(35),gold);
  lifeboat(px(13),py(17));power(px(120),py(17));inn(px(23),py(37))
 }
 function oldGenesis(){
  // The refuge and the emergency pier share the memory's amber haze.
  for(const [x,y,a] of [[3,11,4],[16,11,2],[17,21,2],[4,28,2],[15,27,3],[6,35,4]]){
   for(let j=0;j<a;j++)prop(x+j,y,0,()=>leaves(c,px(x+j),py(y),11,n(1000),j%3))
  }
  for(const [x,y] of [[6,16],[14,16],[7,33],[13,33],[20,20],[6,25],[13,22],[17,34],[102,15],[114,15],[116,20],[102,21],[103,27],[116,26],[105,35],[114,33]]){
   prop(x,y,0,(a,b)=>lantern(c,a,b));glow(px(x),py(y)-20,41,gold,'a7');quiet.glints.push([px(x),py(y)-20])
  }
  for(const [x,y] of [[5,14],[16,15],[17,26],[18,32],[102,12],[114,12],[115,21],[107,35],[112,35],[103,30],[117,31]]){
   prop(x,y,0,()=>leaves(c,px(x),py(y),10,n(1000),2))
  }
  for(let i of [3,8,12,17])prop(i,20,1,planter);
  for(let i of [4,16])prop(i,29,1,planter);
  galley(px(10),py(15),false);galley(px(10),py(32),true);
  lifeboat(px(108),py(15),true);
  prop(107,20,1,pallet,blush);prop(115,18,1,pallet,gold);
  prop(109,30,3,shed);prop(105,33,1,pallet,mint);
  prop(115,29,1,hoist,-1);prop(113,34,1,pallet,gold);
  for(const [u,v,a,b] of [[22,18,4,3],[91,14,7,3],[91,27,7,3]]){
   r(u*16,v*16,16*a,16*b,'#30185894');
   for(let y=v*16+(3-v*16%3)%3;y<(v+b)*16;y+=3)r(u*16,y,16*a,1,'#cf8cfc25')
  }
  for(const x of [0,w-offset]){
   r(x,0,offset,h,'#30185894');
   for(let y=0;y<h;y+=3)r(x,y,offset,1,'#cf8cfc25')
  }
  for(const [x,y] of [[10,15],[10,32],[108,15],[109,30]]){
   const a=px(x),b=py(y);glow(a,b,77,sand,'9d');
   for(const s of [-1,1])r(a+s*15,b-23,2,9,lemon)
  }
 }
 function archive(){
  for(const i of [0,1]){
   const f=x=>i?W-1-x:x,k=i?pink:mint;
   for(let j of [5,15,22])prop(f(j),9,0,mast,k);
   for(let j of [4,15,21])prop(f(j),j===4?18:14,0,lamp,k,23);
   recorder(px(f(10)),py(11),k);chartRose(px(f(10)),py(16),38,k);
   prop(f(11),22,1,bookshelf,k);
   prop(f(19),10,1,bookshelf,k)
  }
  booth(px(19),py(19));prop(55,19,1,bookshelf,pink);prop(57,20,0,lamp,gold,21)
 }
 skyline();c.drawImage(base.cv,offset,0);
 floorTiles();
 for(const p of spans)bridge(...p);
 if(sea)undersea();else if(past)oldGenesis();else archive();
 for(const [x,y,dx,dy] of structures)area(x-dx,y-dy,x+dx,y-1,0);
 // The mainland in the old memory has scattered pockets behind trees.
 // Limit this scene's destinations to ground reachable from its entrance.
 const start=sea?44*W+shift+31:past?18*W+shift+22:19*W+shift+13;
 const reached=new Uint8Array(W*H),queue=[start];reached[start]=1;
 for(let n=0;n<queue.length;n++){
  const i=queue[n];
  for(const j of [i-W,i+W,i-1,i+1])if(pass[j]&&!reached[j]){reached[j]=1;queue.push(j)}
 }
 for(let i=0;i<W*H;i++)if(!reached[i])blocked.add(i%W+','+floor(i/W));
 const decor=base.decor.map(o=>({...o,x:o.x+shift}));
 return {W,H,cv,blocked,quiet,core:base,decor,surf:[],open:base.open}
}
// Only the moving pieces over each wing are repainted. The fixed camera
// time used by reduced motion freezes the wheels and lights as well.
function drawQuietLand(c,t){
 const q=world.quiet,{sin,cos,round,PI}=Math,{r,shine,line,ring}=skyPixels(c,world.H*16);
 const visible=(x,y)=>x>=cameraX-70&&y>=cameraY-70&&x<cameraX+surface.width+70&&y<cameraY+surface.height+70;
 for(const [x,y] of q.glints)if(visible(x,y)&&sin(x+t/400)>.6)shine(x,y,2+round(3*sin(t/190+y)),'#ffffd9');
 for(const [x,y,z,k] of q.wheels){
  if(!visible(x,y))continue;
  for(let i=0;i<5;i++){
   const a=(x%2?-1:1)*t/923+i*PI*.4;
   const u=x+z*cos(a),v=y+z*sin(a);
   line(k,x,y,x+z*.68*cos(a+.32),y+z*.68*sin(a+.32),u,v);
   r(u-1,v-1,3,3,'#fffbd8')
  }
  ring(x,y,5,'#05122e',3,k,1,'#fffbd8')
 }
 for(const [x,y,u,v] of q.trails){
  if(!visible(x,y))continue;
  const p=Math.floor(t/104);
  for(let j=0;j<9;j++){
   const a=x+(u-x)*j/9,b=y+(v-y)*j/9,h=sin(p+j*9.7)*4;
   line(j%3?'#7afbd9':'#fffbd8',a,b,a+(u-x)/18,b+h,a+(u-x)/9,b+(v-y)/9)
  }
 }
 for(const [x,y,k] of q.puffs){
  if(!visible(x,y))continue;
  for(let j=0;j<5;j++){
   const z=(t/2100+j/5)%1,a=x+sin(9*z+y)*4,b=y-z*39;
   if(scene==='oldtown')r(a,b,3+z*3,4,'#ffd59675');
   else{r(a-1,b,4,2,k+'73');r(a,b-1,2,2,'#d5fffec0')}
  }
 }
 for(const [x,y] of q.sparks){
  if(!visible(x,y))continue;
  const p=sin(t/452+x);
  if(scene==='oldtown')r(x+p*4,y,3,1,'#ffe49e80');
  else if(p>.5)shine(x,y,2,'#b1fffb')
 }
 if(scene==='undersea'){
  // Twin shoals pass between the skylight and the outer glass.
  for(let side of [0,1])for(let j=0;j<7;j++){
   const d=side?1:-1,base=side?world.W*16-q.shift*16:0;
   const x=base+36+(t/36+42*j+189*side)%(q.shift*16-72);
   const u=side?x:q.shift*16-x,y=74+11*sin(j+t/610)+j%3*7;
   if(!visible(u,y))continue;
   r(u-6,y,13,4,'#0e4169');r(u-4,y-2,8,6,'#0e4169');r(u+3*d,y,2,2,'#faffdc');
   for(let a=0;a<4;a++)r(u-d*(6+a),y+1-a,2,1+2*a,'#107688')
  }
 }
}
