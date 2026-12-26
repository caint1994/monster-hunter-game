'use strict';
// Aurora Spine. The same star appears on the recorder, the compass and
// the stranger's mask. All field stamps are anchored at ground level.
const {paintGhostRadio,paintGhostPrints,paintGhostBox,paintGhostGate,paintGhostTape,
 paintGhostSpring,paintGhostCache,paintGhostMask,paintGhostFlare,paintGhostBeacon,
 ghostScene,drawGhostSnow}=(()=>{
 const {round,floor,sin,cos,PI,abs,max,min,sqrt}=Math;
 const ink='#121536',night='#282957',slate='#515988',ice='#94cef2',snow='#e8ffff',
  ruby='#ad2451',hot='#f33f4f',tangerine='#fa7836',gold='#ffbe49',honey='#fff58c',
  cyan='#43fbf3',blue='#219dd7',teal='#155489',violet='#8863ea';
 const stamps=new Map();
 function stamp(c,key,x,y,w,h,draw){
  let cv=stamps.get(key);
  if(!cv){
   cv=tileCanvas(w,h);const ctx=cv.getContext('2d');
   draw(pencil(ctx),ctx);stamps.set(key,cv)
  }
  c.drawImage(cv,round(x),round(y))
 }
 function far(c,x,y){
  return typeof mainLayer!=='undefined'&&c===mainLayer&&
   (x<cameraX-44||x>cameraX+c.canvas.width+44||y<cameraY-36||y>cameraY+c.canvas.height+58)
 }
 function ellipse(r,x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-j*j/(b+.3)**2));
   r(x-d,y+j,2*d+1,1,col)
  }
 }
 function stroke(r,col,...p){
  for(let j=2;j<p.length;j+=2){
   const x=p[j-2],y=p[j-1],dx=p[j]-x,dy=p[j+1]-y,k=max(1,abs(dx),abs(dy));
   for(let i=0;i<=k;i++)r(x+i*dx/k,y+i*dy/k,1,1,col)
  }
 }
 function bevel(r,x,y,w,h,col,trim=ink){
  r(x+1,y,w-2,h,trim);r(x,y+1,w,h-2,trim);r(x+1,y+1,w-2,h-2,col)
 }
 function glow(c,x,y,a,col){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
 }
 function shine(r,x,y,n,col=snow){
  if(n<1)return;
  r(x-n,y,2*n+1,1,col);r(x,y-n,1,2*n+1,col);
  if(n>=3){r(x-1,y-1,3,3,col);r(x,y,1,1,'#ffffff')}
 }
 function star(r,x,y,n,a=gold,b=honey){
  for(let i=-n;i<=n;i++){
   const w=i===0?n:floor((n-abs(i))**2/n*.57);
   r(x-w,y+i,2*w+1,1,a);r(x+(i<0?-w:0),y+i,w+1,1,b)
  }
  r(x-1,y-1,3,3,snow)
 }
 function base(c,x,y,w){
  const r=pencil(c);
  ellipse(r,x,y-1,w,2,'#14205966');
  return r
 }
 function paintGhostRadio(c,x,y,t){
  if(far(c,x,y))return;
  const r=base(c,x,y,15);
  stamp(c,'radio',x-14,y-34,29,35,p=>{
   p(6,11,16,7,ink);p(7,12,14,5,slate);p(9,14,10,3,ink);
   p(23,3,3,17,ink);p(24,3,1,14,snow);bevel(p,22,2,5,5,hot);
   for(const u of [4,10,16])bevel(p,u,15,5,4,u===4?gold:slate);
   bevel(p,0,17,29,17,night);bevel(p,1,17,27,15,tangerine);
   p(3,18,23,1,honey);p(2,19,1,10,gold);p(3,30,23,1,ruby);
   bevel(p,4,20,11,10,ink,ruby);
   for(let i=0;i<4;i++)p(6,21+i*2,7,1,slate);
   p(16,20,9,4,ink);p(17,21,7,2,teal);
   for(const u of [18,23]){ellipse(p,u,27,2,2,ink);p(u-1,26,3,2,ice);p(u,26,1,1,snow)}
   p(2,33,5,2,ink);p(22,33,5,2,ink)
  });
  const ticks=floor(t/165)%3;
  for(let j=0;j<3;j++){
   const k=3*(j+1),u=x+10,v=y-30;
   if(j<=ticks)stroke(r,cyan,u-k,v-2,u-k,v+2,u-k+2,v+4);
   r(x+3+j*2,y-12,1,1,j<=ticks?cyan:blue)
  }
  glow(c,x+10,y-30,7,'#ff502799');r(x+10,y-30,1,1,honey)
 }
 function paintGhostPrints(c,x,y,t){
  if(far(c,x,y))return;
  const r=pencil(c);
  stamp(c,'tracks',x-16,y-23,33,24,p=>{
   for(let i=0;i<3;i++){
    const u=4+i*10,v=17-6*i+i%2*3;
    ellipse(p,u,v+2,4,3,snow);ellipse(p,u,v+1,4,3,night);
    ellipse(p,u+1,v+2,3,2,teal);p(u-1,v,3,2,blue);
    for(const [a,b] of [[-3,-3],[0,-5],[3,-5]]){
     p(u+a,v+b,2,3,night);p(u+a,v+b+2,2,1,ice)
    }
   }
  });
  const n=floor(t/450)%3,u=x-12+n*10,v=y-5-6*n+n%2*3;
  glow(c,u,v,7,'#13e2ff92');shine(r,u,v,1,cyan);
  shine(r,x+13,y-19,round(3+sin(t/240)),snow)
 }
 function paintGhostBox(c,x,y,t){
  if(far(c,x,y))return;
  const r=base(c,x,y,15);
  stamp(c,'flight',x-15,y-23,31,24,p=>{
   bevel(p,9,3,13,6,slate);p(11,5,9,3,ink);
   bevel(p,1,7,29,16,night);p(3,8,25,2,slate);p(2,10,27,2,ink);p(2,19,27,2,ink);
   for(const u of [4,23]){
    p(u,6,4,18,ink);p(u+1,7,2,16,tangerine);p(u+1,7,2,2,honey);
    p(u,12,4,5,ink);p(u+1,13,2,2,ice)
   }
   p(11,12,9,6,ink);star(p,15,15,5);
   for(const k of [9,20])p(k,13,2,1,ice)
  });
  r(x-6,y-6,2,1,sin(t/190)>.2?hot:gold);
  shine(r,x+1,y-9,max(0,round(sin(t/350)*3)))
 }
 function paintGhostGate(c,x,y,t,lit=0){
  if(far(c,x,y))return;
  const r=base(c,x,y,14);
  stamp(c,'lock',x-14,y-28,29,29,p=>{
   bevel(p,5,17,19,11,slate);p(10,20,9,7,night);
   bevel(p,0,3,29,19,night);p(2,5,25,2,ice);p(1,7,27,1,slate);
   for(let i=0;i<3;i++){
    bevel(p,3+8*i,9,7,8,ink,slate);p(5+8*i,18,3,1,ice)
   }
   p(11,22,7,3,ink);p(2,20,25,1,slate);
   for(const u of [3,19])bevel(p,u,26,7,3,night)
  });
  for(let i=0;i<3;i++){
   const u=x+8*i-8,col=i<lit?cyan:hot;
   ellipse(r,u,y-15,2,2,col);r(u-1,y-16,2,1,snow);glow(c,u,y-15,6,col+'70')
  }
  r(x-2,y-5,1+floor(t/260)%5,1,lit===3?cyan:gold)
 }
 function paintGhostTape(c,x,y,t){
  if(far(c,x,y))return;
  const r=base(c,x,y,13),v=y-20+round(sin(t/540));
  stamp(c,'tape',x-14,v,29,20,p=>{
   bevel(p,0,0,29,20,night);p(2,1,25,1,ice);p(2,2,25,2,slate);
   bevel(p,2,3,25,11,'#fffac6');p(3,4,23,2,'#fc744a');
   bevel(p,4,6,21,6,ink);p(11,8,7,2,slate);p(11,8,3,2,ice);
   for(const u of [7,21])ellipse(p,u,9,2,2,snow);
   p(6,16,17,3,slate);p(8,15,13,2,slate);p(11,16,7,2,ink);
   for(const u of [3,25])p(u,16,1,1,ice);
   p(20,14,5,5,ruby);ellipse(p,22,14,3,3,ruby);ellipse(p,22,13,2,2,hot);
   shine(p,22,13,1,honey)
  });
  for(const u of [-7,7]){
   const a=floor(t/200)%2;
   r(x+u-1,v+9-a,3,1+2*a,ink);r(x+u-a,v+8,1+2*a,3,ink);
   if(a)shine(r,x+u,v+9,1,snow);r(x+u,v+9,1,1,ink)
  }
 }
 function paintGhostSpring(c,x,y,t){
  if(far(c,x,y))return;
  const r=pencil(c);
  stamp(c,'spring',x-24,y-25,49,30,p=>{
   ellipse(p,24,19,23,8,night);ellipse(p,24,18,22,8,teal);
   ellipse(p,24,18,19,6,blue);ellipse(p,24,17,16,5,'#46e6db');
   for(let i=0;i<15;i++){
    const a=i*PI*2/15,u=round(24+20*cos(a)),v=round(18+8*sin(a));
    ellipse(p,u,v,4,3,night);ellipse(p,u,v-1,3,2,slate);
    ellipse(p,u,v-2,3,1,ice);p(u-2,v-3,4,1,snow)
   }
   bevel(p,4,1,12,12,teal);p(9,3,2,8,cyan);p(6,6,8,2,cyan);
   p(9,13,2,4,night)
  });
  for(let i=0;i<5;i++){
   const f=(i*.41+t/2400)%1,u=x+i*5-10,v=y-7-round(23*f);
   r(u+3*sin(7*f),v,3,2,f<.67?'#ecffffcb':'#deffff69');
   r(u+2*sin(t/540+i),y-9+i%3*2,4,1,snow)
  }
 }
 function paintGhostCache(c,x,y,t){
  if(far(c,x,y))return;
  const r=base(c,x,y,8),f=t/385+x,v=y-12+round(sin(f));
  stamp(c,'compass',x-10,v-12,21,23,p=>{
   ellipse(p,10,3,3,3,ink);p(9,1,3,2,gold);p(10,2,1,1,ink);
   ellipse(p,10,13,10,9,ink);ellipse(p,10,12,9,9,teal);
   ellipse(p,10,12,8,8,cyan);ellipse(p,10,12,7,7,night);
   for(const d of [-1,1])for(const a of [-1,1])p(9+d*4,7+a*4+4,2,2,blue);
   star(p,10,12,7,tangerine,gold);star(p,10,12,5,gold,honey)
  });
  glow(c,x,v,12,'#ffe94344');shine(r,x-6,v-5,max(0,round(3*cos(f))));
  shine(r,x+7,v+4,max(0,round(-3*cos(f))))
 }
 function paintGhostMask(c,x,y,t){
  if(far(c,x,y))return;
  const r=base(c,x,y,9),f=Number(sin(t/429)>.35);
  // Violet parka, pale fur hood and opaque star visor. The scarf blows
  // sideways in the same gusts as the trail snow.
  for(let i=0;i<10;i++){
   const v=y-12+round(1.4*sin(t/220+.48*i));
   r(x-13+i,v,1,4,ink);r(x-13+i,v+1,1,2,i===2?gold:violet)
  }
  stamp(c,'mask'+f,x-10,y-29,21,30,p=>{
   for(let j=0;j<2;j++){
    const u=j?11:4;
    bevel(p,u,21,6,9,night);p(u+1,26,4,1,slate);p(u+1,28,4,1,'#28386c')
   }
   const ramp={'#':ink,d:'#362970',p:'#6143ac',v:violet,k:'#b199f8',a:'#5575b0',b:'#aecdee',w:snow,g:gold,y:honey,t:cyan};
   const hood=[
    '.......#######.......',
    '.....##wwwwbbw##.....',
    '....#wwbbaabbaaw#....',
    '...#wbapvvvvpdaab#...',
    '..#wbpvkkvvvpppdab#..',
    '..#bavvvppgpvpppda#..',
    '.#wbvpdd#gyg#dddda#..',
    '.#wavd###gyg#####b#..',
    '.#bad##ggywygg###b#..',
    '.#bad####gyg#####b#..',
    '.#bb##tt##y##tt##a#..',
    '..#wb##tt#g#tt##ab#..',
    '..#wb###########aw#..',
    '...#bwb#######abw#...',
    '...#vkbwbbbabwwdp#...',
    '..#vppddgggggddpvv#..',
    '..#pp#pvdgygdvp#pp#..',
    '.#vpd#vpddgddvp#dpv#.',
    '.#ppd#pdp#g#pdp#dpp#.',
    '.#abb#dpp#g#ppd#bba#.',
    '.#ddd#vvddgddvv#ddd#.',
    '..###pdddpvpdddpp##..',
    '....#pdpvbwbvppd#....',
    '...#abbbbaaaabbbb#...',
    '...#####.....#####...'
   ];
   hood.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')p(i,j+f,1,1,ramp[row[i]])})
  });
  if(sin(t/438)>.89)shine(r,x-1,y-21+f,2,honey)
 }
 function paintGhostFlare(c,x,y,t){
  if(far(c,x,y))return;
  const r=base(c,x,y,5);
  bevel(r,x-2,y-13,5,14,hot);r(x-1,y-10,3,3,snow);r(x,y-6,1,4,ruby);
  glow(c,x,y-15,13,'#ff3859bb');
  for(let j=0;j<11;j++){
   const v=y-13-j,u=x+round(j*.2*sin(t/197+j*.7))-floor(j*.25),w=4-floor(j*.35);
   r(u-w,v,2*w+1,1,hot);
   if(j<9)r(u-w+1,v,2*w-1,1,j<6?honey:tangerine)
  }
  for(let i=0;i<6;i++){
   const f=(i/6+t/925)%1;
   r(x+sin(i*66)*3-6*f,y-19-14*f,2,2,f<.5?gold:hot)
  }
  shine(r,x,y-15,2)
 }
 function paintGhostBeacon(c,x,y,t){
  if(far(c,x,y))return;
  const r=base(c,x,y,7);
  bevel(r,x-6,y-4,13,5,slate);bevel(r,x-3,y-16,7,14,night);
  r(x-1,y-12,2,8,blue);bevel(r,x-6,y-23,13,12,night);
  bevel(r,x-4,y-22,9,9,blue);r(x-2,y-20,5,5,cyan);
  r(x-4,y-24,9,2,snow);glow(c,x,y-18,10,'#40ffefa6');
  shine(r,x,y-18,round(2+sin(t/200)))
 }
 function drawGhostSnow(c,t,strength=1){
  if(strength<=0)return;
  const r=pencil(c),w=c.canvas.width,h=c.canvas.height;
  const x=typeof cameraX==='number'?cameraX:0,y=typeof cameraY==='number'?cameraY:0;
  const count=round(min(228,w*h/650)*min(1,strength));
  c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
  for(let i=0;i<count;i++){
   const f=1+(i%4)*.49,
    u=round(x+w-((i*157.1+t*f*.034+40+x*.22+22*sin(t/1830+i))%(w+9))),
    v=round(y+(i*43.1+t*f*.019+1000-y*.17)%(h+3));
   r(u,v,1+(i%3),1,i%5?'#efffff86':snow);
   if(i%4===3&&strength>.5)r(u-2,v+1,3,1,'#d6faff76')
  }
  c.restore()
 }
 // Card scenes are composited at field resolution before scaling to the
 // available viewport. Redraw only the snow, machinery and projection.
 function peaks(r,c,future){
  const rnd=prng(future?6578:1809);
  const sky=c.createLinearGradient(0,0,0,94);
  sky.addColorStop(0,'#0b1035');sky.addColorStop(.47,future?'#733992':'#265da4');
  sky.addColorStop(.72,future?'#f88089':'#9decf0');sky.addColorStop(1,'#9379b6');
  c.fillStyle=sky;c.fillRect(0,0,192,96);
  const u=future?39:145;
  glow(c,u,23,29,'#bafbffb8');
  ellipse(r,u,23,9,9,snow);ellipse(r,u-2,21,8,8,'#b4e8ff');
  for(let i=0;i<132;i++){
   const a=floor(rnd()*192),b=floor(rnd()*47);
   if(i%19===0)shine(r,a,b,1);else r(a,b,1,1,ice)
  }
  // Aurora curtains reflect the two edges of the channel in the ice.
  for(let k=0;k<2;k++)for(let i=0;i<192;i++){
   const phase=i*.051+k*3.4;
   const base=round(22+k*8+9*sin(phase)+5*sin(i*.073)+4*cos(i*.12));
   const n=round(9+10*rnd()+6*cos(i*.11));
   const color=k?'#63ffcd':'#d39af9';
   for(let j=0;j<n;j++){
    c.globalAlpha=(1-j/n)**1.7*(.53+sin(i*.24)*.21);
    r(i,base-j,1,1,color)
   }
   c.globalAlpha=.27;r(i,base,1,1,snow)
  }
  c.globalAlpha=1;
  for(let layer=0;layer<3;layer++){
   const col=[['#7089cd','#bfd6fc','#8a9dda'],['#4857a1','#8aaddc','#647cc0'],['#283775','#698bcc','#455ca3']][layer];
   for(let i=-23;i<205;i+=18+floor(22*rnd())){
    const y=round(37+9*layer+13*rnd()-abs(i-96)*.13),d=21+floor(rnd()*19);
    for(let j=-d;j<=d;j++){
     const b=y+round(abs(j)*(1+.22*sin(i))*.9+rnd()*2+1.2*sin(j*.93));
     r(i+j,b,1,96-b,col[0]);
     const snowline=max(0,round((d-abs(j))*.46+4*sin(j*.56)+rnd()*3));
     const glacier=j>0?col[2]:col[1];
     if(snowline)r(i+j,b,1,snowline,glacier);
     if(j<=0)r(i+j,b,1,1,col[1])
    }
   }
  }
  const fog=c.createLinearGradient(0,47,0,90);fog.addColorStop(0,'#aacdff00');
  fog.addColorStop(.73,future?'#d890ea8f':'#8cdafa9f');fog.addColorStop(1,'#16224c');
  c.fillStyle=fog;c.fillRect(0,47,192,49);
  for(let j=0;j<2;j++)for(let i=0;i<192;i++){
   const base=round(81+j*8-abs(96-i)*.32+sin(i/18)*6);
   const col=j?'#211d4e':'#424c8c';
   r(i,base,1,96-base,col);
   if(i%3===0){
    const h=round(2+rnd()*6);
    for(let k=1;k<=h;k++)r(i-floor(k*.27),base-h+k,1+2*floor(k*.27),1,col)
   }
  }
  if(future)return;
  // Lattice mast and amber chalet on the far slope.
  for(const d of [-1,1]){
   stroke(r,ink,22+2*d,25,22+6*d,71);
   stroke(r,night,22+d,25,22+d*4,71);
   for(let j=0;j<4;j++)stroke(r,ink,22+d*(j+2),29+j*9,22-d*(j+3),38+j*9)
  }
  bevel(r,11,22,23,4,slate);r(11,22,23,1,ice);
  bevel(r,19,18,7,5,night);r(21,15,3,4,ink);r(22,15,1,2,hot);
  bevel(r,148,54,38,19,'#332854');r(151,58,30,9,ink);
  for(let i=0;i<6;i++){r(152+5*i,59,3,6,gold);r(152+5*i,60,3,2,honey)}
  for(let i=0;i<7;i++){r(144+i,56-i,46-2*i,1,ink);r(144+i,54-i,46-2*i,2,i>3?snow:ice)}
  r(177,42,4,8,night);r(176,42,6,2,ice);
  for(let i=0;i<2;i++)stroke(r,ink,-1,18+i*5,22,20+i*5,119,28+i*5,195,29+i*5);
  for(const i of [12,18,27,32])ellipse(r,i,22,2,2,ink);
  for(let i=0;i<20;i++){
   const x=i<10?i*4:149+4*(i-10),h=round(14+rnd()*24);
   r(x,94-h,2,h+5,ink);
   for(let j=1;j<6;j++){
    const a=round(93-h+j*h*.15);
    for(let v=0;v<j+2;v++){
     const d=round(v*1.25);
     r(x-d,a+v,2*d+1,2,ink);r(x-d,a+v,1+d,1,j<3?ice:slate)
    }
   }
  }
 }
 function cable(c,r,t){
  const x=round(94+12*sin(t/3760)),y=round(26+(x-94)*.08);
  glow(c,22,16,6+round(sin(t/219)*3),'#ff4b51cf');
  for(const d of [-1,1]){
   ellipse(r,x+6*d,y-1,3,3,ink);ellipse(r,x+6*d,y-1,1,1,ice)
  }
  bevel(r,x-9,y-1,19,4,night);
  r(x-2,y,5,15,ink);r(x-1,y,2,14,slate);
  stroke(r,ink,x-14,y+13,x,y+5,x+14,y+13);
  stamp(c,'car',x-21,y+11,43,36,p=>{
   bevel(p,2,6,39,25,ink);bevel(p,4,4,35,29,ink);
   bevel(p,6,6,31,28,ink);bevel(p,9,29,25,7,ink);
   p(6,6,31,26,ruby);p(5,12,33,16,hot);
   p(4,16,35,8,tangerine);p(4,23,35,2,honey);
   bevel(p,2,6,39,16,ink);
   for(let j=0;j<4;j++){
    const u=4+j*9;
    p(u,8,8,12,tangerine);p(u,8,8,10,gold);p(u,8,8,6,honey);
    stroke(p,snow,u+1,11,u+4,8,u+5,8,u+1,12)
   }
   p(20,5,3,27,ink);p(21,5,1,26,ruby);
   p(3,2,37,5,ink);p(5,2,33,3,slate);
   bevel(p,0,3,43,4,hot);p(2,2,39,2,ice);p(6,1,31,2,snow);
   p(7,30,29,2,night);p(8,30,27,1,violet);
   for(const u of [10,32]){p(u-1,32,4,2,ink);p(u,32,2,2,honey)}
   // A lone passenger, looking west.
   ellipse(p,16,15,2,3,night);p(14,17,6,3,night);p(14,14,5,1,slate)
  });
  glow(c,x,y+27,23,'#ffac393d');
  for(let i=0;i<3;i++){
   const d=round(7+i*5+(t/240)%5);
   stroke(r,i===2?'#8fffff88':cyan,x-25,y+19-d,x-25-d*.6,y+20-d*.8,x-25-d,y+20,x-25-d*.6,y+20+d*.8,x-25,y+21+d)
  }
  for(let j=0;j<149;j++){
   const pace=1+j%3,u=193-(j*31+t*.045*pace)%201,v=(j*53+t*.021*pace)%98;
   r(u,v,pace,1,j%6?'#edffff99':snow);
   if(j%3===2)r(u-2,v+1,2,1,'#cdfffc7a')
  }
 }
 function recording(c,r,t){
  // Two offset waveforms converge on an orbital chronometer.
  r(0,0,192,96,'#15144769');
  for(let i=0;i<192;i+=8)r(i,0,1,96,'#89edff1d');
  for(let i=0;i<96;i+=8)r(0,i,192,1,'#89edff1d');
  for(let i=0;i<192;i+=2){
   const a=i*.54+t/304,k=round(abs(13*cos(i*.19+t/790)*sin(a)+4*cos(a*.37)));
   r(i,42-k,1,k*2+1,cyan);
   r(i,49+round(sin(i*.54+t/304-1.5)*k),1,2,'#ff79be')
  }
  glow(c,96,42,52,'#46efffc9');
  for(const [a,col] of [[35,ink],[34,teal],[33,cyan],[32,night],[28,slate],[27,ink]])
   ellipse(r,96,42,a,a,col);
  for(let i=0;i<60;i++){
   const a=i*PI/30,d=i%5?1:3;
   stroke(r,d===3?snow:ice,96+round(26*cos(a)),42+round(26*sin(a)),96+round((26-d)*cos(a)),42+round((26-d)*sin(a)))
  }
  for(let i=0;i<3;i++){
   const a=i*PI*2/3+t/2260,x=96+round(cos(a)*34),y=42+round(sin(a)*34);
   ellipse(r,x,y,4,4,ink);star(r,x,y,3)
  }
  const angle=t/1750;
  stroke(r,cyan,96,42,96+round(sin(angle)*22),42-round(cos(angle)*22));
  stroke(r,honey,96,42,106,30);stroke(r,gold,96,42,86,35);
  star(r,96,42,7);
  for(let i=0;i<2;i++){
   const y=6+(t/112+i*42)%84;r(54,y,84,1,'#96fff645')
  }
  for(const side of [-1,1]){
   const a=96+side*83;
   stroke(r,cyan,a,21,a,9,a-side*14,9);stroke(r,cyan,a,75,a,87,a-side*14,87);
   for(let i=0;i<3;i++)stroke(r,i===floor(t/305)%3?honey:ice,96+side*(49+i*6),65,96+side*(45+i*6),69,96+side*(49+i*6),73)
  }
  bevel(r,61,84,71,11,night);r(66,87,61,2,cyan);
  for(let i=0;i<7;i++)r(69+i*9,91,3,1,i<3?gold:slate);
  paintGhostTape(c,96,88,t)
 }
 const picture=new Map();
 function ghostScene(c,x,y,w,h,t,scene){
  if(w<1||h<1)return;
  const future=scene==='future';
  if(!picture.has(future))picture.set(future,tileCanvas(192,96));
  const cv=picture.get(future),ctx=cv.getContext('2d');
  const frame=floor(t/65);
  if(cv.last!==frame){
   const r=pencil(ctx);
   stamp(ctx,'peaks'+future,0,0,192,96,(p,k)=>peaks(p,k,future));
   if(future)recording(ctx,r,frame*65);else cable(ctx,r,frame*65);
   cv.last=frame
  }
  c.save();c.imageSmoothingEnabled=false;c.drawImage(cv,x,y,w,h);c.restore()
 }
 return {paintGhostRadio,paintGhostPrints,paintGhostBox,paintGhostGate,paintGhostTape,
   paintGhostSpring,paintGhostCache,paintGhostMask,paintGhostFlare,paintGhostBeacon,ghostScene,drawGhostSnow}
})();
