'use strict';
// Copper Heights. Keep the field sprites on the map's native pixel grid.
const {paintCopperBeast,paintCopperGate,paintCopperTicket,paintCopperRelay,paintCopperTag}=(()=>{
 const {round,sin,cos,PI}=Math,cache=new Map();
 const edge='#8db3be',ink='#1b142b',iron='#393049',rust='#8e4238',copper='#df6935',apricot='#ff9752',
  gold='#ffc448',lemon='#ffed92',white='#fffedc',pine='#143752',jade='#187277',mint='#48ffdc';
 function outside(c,x,y){
  return typeof mainLayer!=='undefined'&&c===mainLayer&&
    (x<cameraX-40||x>cameraX+c.canvas.width+40||y<cameraY-48||y>cameraY+c.canvas.height+68)
 }
 function sprite(key,w,h,paint){
  if(!cache.has(key)){
   const cv=tileCanvas(w,h);
   paint(pencil(cv.getContext('2d')));cache.set(key,cv)
  }
  return cache.get(key)
 }
 function shine(c,x,y,radius,col){
  const light=c.createRadialGradient(x,y,0,x,y,radius);
  light.addColorStop(0,col);light.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=light;c.fillRect(x-radius,y-radius,2*radius,2*radius)
 }
 function oval(r,x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const n=round(a*Math.sqrt(1-j*j/((b+.2)*(b+.2))));
   r(x-n,y+j,n*2+1,1,col)
  }
 }
 function line(r,col,size,...p){
  const h=Math.floor(size/2);
  for(let j=2;j<p.length;j+=2){
   const x=p[j-2]-h,y=p[j-1]-h,dx=p[j]-p[j-2],dy=p[j+1]-p[j-1];
   const n=Math.max(1,Math.abs(dx),Math.abs(dy));
   for(let i=0;i<=n;i++)r(x+dx*i/n,y+dy*i/n,size,size,col)
  }
 }
 // Fill and outline on the same grid to keep the blade and claws sharp.
 function facet(r){
  return function(col,...p){
   let lo=p[1],hi=p[1];
   for(let j=3;j<p.length;j+=2){lo=Math.min(lo,p[j]);hi=Math.max(hi,p[j])}
   for(let y=lo;y<hi;y++){
    const edges=[];
    for(let j=0;j<p.length;j+=2){
     const k=(j+2)%p.length,u=p[j+1],v=p[k+1];
     if((u>y)!==(v>y))edges.push(round(p[j]+(p[k]-p[j])*(y-u)/(v-u)))
    }
    edges.sort((a,b)=>a-b);
    for(let i=0;i<edges.length;i+=2)r(edges[i],y,edges[i+1]-edges[i]+1,1,col)
   }
   line(r,col,1,...p,p[0],p[1])
  }
 }
 function spark(r,x,y,a,col=white){
  if(a<1)return;
  r(x-a,y,2*a+1,1,col);r(x,y-a,1,2*a+1,col);
  if(a>2)r(x-1,y-1,3,3,'#ffffff')
 }
 // A crouching Ferravex. The joints flex with the body, leaving all four
 // claws fixed on the sleepers. Its lance moves separately from the shell.
 function ferravex(r,b,l,blink){
  const p=facet(r),steel='#72738c',silver='#bfc6de',frost='#f6faff',
   dark='#7e1535',ruby='#bb1237',red='#ef224a',pink='#ff7691';
  function claw(x,y,d){
   const u=i=>x+d*i;
   p(ink,u(-5),y,u(-4),y-3,u(-2),y-5,x,y-5,u(2),y-6,u(5),y-4,u(6),y-2,u(6),y,u(2),y-2,x,y-2,u(-2),y-2);
   p(iron,u(-4),y-1,u(-3),y-3,u(-2),y-4,u(-1),y-4,u(-1),y-3);
   p(steel,u(-4),y-1,u(-3),y-3,u(-2),y-4);
   p(iron,u(2),y-4,u(4),y-4,u(5),y-2,u(3),y-3,u(2),y-3);
   r(u(3),y-4,1,1,silver);r(u(-2),y-4,1,1,silver);
   r(x,y-5,1,3,silver);r(x,y-5,1,1,frost)
  }
  // Back pair in shadow.
  p(ink,34,16+b,38,17+b,34,23,30,25,27,29,24,30,25,26,29,21);
  p(iron,35,17+b,37,17+b,33,22,30,23);
  p(steel,30,21,30,24,27,28,25,29,26,26);
  line(r,silver,1,26,26,30,21);
  claw(25,32,1);
  p(ink,20,17,24,17,27,19,31,15+b,34,19+b,28,22,22,21,18,18);
  p(steel,21,18,24,18,27,20,26,21,23,20);
  line(r,silver,1,20,18,22,17,27,19);
  p(ink,22,16,21,19,22,21,17,23,14,27,14,29,10,31,9,33,6,33,9,28,12,23,16,19);
  p(silver,20,17,19,21,16,23,14,26,13,24,16,20);
  line(r,frost,1,14,23,16,20,20,17);
  p(gold,20,17,19,19,20,21,21,21,20,19,21,17);
  p(ruby,13,22,13,26,9,29,10,27);
  line(r,red,1,9,29,13,22);r(13,22,1,3,gold);
  p(silver,8,31,13,27,13,29,10,30,8,33);
  claw(8,35,1);
  // Abdomen behind the wing covers.
  const a=(x,y,w,h,col)=>r(x,y+b,w,h,col),q=facet(a);
  q(ink,28,11,38,5,47,5,57,10,63,16,58,20,53,20,48,23,42,21,38,23,32,21);
  q(iron,39,9,51,9,62,16,58,19,53,19,48,22,43,20,38,22,34,19);
  q(steel,48,12,49,17,45,21,47,18);
  q(silver,46,12,47,16,45,19,42,20,45,16);
  // Rear armour and its two-part greave.
  p(ink,50,14+b,55,17+b,56,21,60,24,62,23,66,26,68,31,65,33,63,29,57,26,53,25,49,21);
  p(iron,54,19,59,24,63,25,65,28,57,25,53,22);
  p(steel,51,16+b,54,18+b,54,21,56,25,52,23,50,20);
  q(silver,50,19,51,16,54,18,55,21,52,18);
  line(a,frost,1,50,19,51,16,53,17);
  p(silver,61,26,64,26,67,31,65,31,64,28);
  p(ruby,61,23,65,26,66,29,62,27,61,27);
  line(r,red,1,61,23,65,26,66,28);
  line(r,gold,1,60,23,61,25,60,27);r(60,23,1,1,white);
  claw(64,35,1);
  // Metallic wing case, warm reflected light below a silver rim.
  q(ink,36,8,39,4,44,2,49,2,55,4,58,6,62,11,64,17,65,19,60,17,50,17,45,15,40,12);
  q(steel,37,8,40,4,45,3,50,3,55,5,60,10,64,17,60,16,50,16,45,14,41,12);
  q(silver,42,11,50,14,58,14,62,16,56,15,51,16,46,14);
  q(frost,48,15,54,14,57,14,52,15);
  q(ruby,40,4,46,3,50,3,56,5,60,10,63,15,56,13,51,14,45,12);
  q(dark,55,8,60,10,63,15,57,13);
  q(red,41,4,45,3,50,3,56,5,60,10,53,7,49,5);
  q(pink,48,4,53,4,57,7,53,6);
  line(a,gold,1,44,11,51,14,56,13,59,13,63,15);
  line(a,lemon,1,51,14,55,13);
  q(silver,39,4,42,3,45,5,46,8,44,11,42,11,43,7);
  line(a,frost,1,40,4,42,3,45,5,46,7);
  // Thorax with a red shield and bright, gold-edged collar.
  q(ink,27,12,30,5,37,2,41,4,44,7,44,10,40,13,38,17,35,19,32,23,30,20,27,18);
  q(ruby,28,12,34,4,38,3,41,5,43,8,43,10,39,12,38,16,32,22,28,17);
  q(red,36,4,39,4,42,6,43,9,40,10,38,13,34,12);
  q(dark,29,13,35,12,37,14,32,20,29,17);
  q(red,28,15,32,18,32,21,29,18);
  line(a,gold,1,28,14,28,17,32,22,36,18,37,14,39,12,40,13,43,10);
  line(a,lemon,1,29,18,32,22,34,20);
  q(iron,25,14,34,9,34,14,32,18,29,16);
  line(a,steel,1,27,15,30,15,32,17);
  // Near foreleg and articulated elbow.
  p(ink,36,17+b,38,14+b,41,15+b,44,18+b,45,21,48,24,49,29,48,33,50,35,45,36,43,33,44,31,42,26,40,24,37,22);
  p(iron,37,17+b,39,15+b,42,17+b,44,21,46,25,42,25,38,21);
  p(silver,38,17+b,39,15+b,41,16+b,44,20+b,44,22+b,42,20+b,40,20+b,40,23,38,21);
  line(a,frost,1,38,17,39,15,41,16,43,20);
  line(a,steel,1,38,18,39,21,40,22);
  p(silver,43,26,45,23,48,27,47,31,48,34,44,34,45,31);
  p(ruby,44,25,45,22,47,24,48,28,46,31);
  line(r,red,1,45,23,47,25,47,29);
  line(r,gold,1,44,21,44,24,43,26);r(44,21,1,1,white);
  line(r,frost,1,45,30,46,32,45,34);
  claw(46,38,1);
  // Visor, eyes and serrated mandibles move with the long lance.
  const u=(x,y,w,h,col)=>a(x-l,y+l-2,w,h,col),v=facet(u);
  v(ink,19,11,27,5,33,3,32,10,29,14,25,17,23,19,23,17,21,18,22,15,19,14);
  v(silver,21,12,29,9,27,14,25,16,24,14);
  v('#da6173',22,14,23,15,22,17);
  v('#ffb2a8',24,15,25,16,24,18);
  v(ink,2,7,17,8,22,5,27,3,31,2,36,2,39,3,38,7,39,13,37,12,34,12,30,14,33,9,30,10,28,12,29,9,22,12,19,15,17,12,5,9);
  v(steel,4,8,18,9,31,3,36,3,38,4,37,7,38,12,36,11,33,11,35,6,28,9,21,12,19,14,17,11);
  v(silver,5,8,18,9,31,3,36,3,38,4,36,8,38,11,35,10,33,11,35,6,29,9,22,11,19,13,18,11);
  v(frost,5,8,17,9,22,9,31,6,28,9,23,10,19,11);
  line(u,frost,1,33,11,36,10,38,11,37,8);
  v(ruby,17,8,24,5,31,3,35,3,36,4,28,7,23,9,19,9);
  v(red,18,8,24,5,31,3,34,3,27,5,21,8);
  line(u,pink,1,22,7,26,5,31,3);
  u(26,5,2,1,frost);
  line(u,gold,1,17,8,19,9,23,9,31,6,35,5,36,4,35,3);
  line(u,lemon,1,19,9,23,9,26,8);
  v(ink,21,12,29,9,27,13,25,14,23,14);
  if(!blink){
   v(frost,22,13,28,10,26,13,24,13);
   u(23,12,3,2,red);u(24,12,1,1,ink);u(25,11,1,1,ruby);u(23,12,1,1,frost)
  }
  v(ink,27,12,29,9,32,7,35,6,32,11,31,10);
  v(gold,28,11,30,9,34,7,32,10,31,9);
  line(u,lemon,1,29,10,31,8,34,7)
 }
 function paintCopperBeast(c,x,y,t){
  if(outside(c,x,y))return;
  const r=pencil(c),b=Number(sin(t/330)>.35),l=Number(t%2900>2450),blink=t%3960>3840;
  const cv=sprite('f'+b+l+blink,72,42,r=>ferravex(r,b,l,blink));
  oval(r,x,y-3,31,5,'#110c305a');
  c.drawImage(cv,round(x)-36,round(y)-37);
  const hot=t%2900;
  if(hot>2250&&hot<2770){
   const u=x-34-l,v=y-32+b+l;
   shine(c,u,v,10,'#5cf7ff99');spark(r,u,v,round(4*sin((hot-2250)*PI/520)));
   line(r,'#9bffff',1,u,v,u+4,v-3,u+5,v-1,u+9,v-5)
  }
 }
 // Copper brake coils sit above the track on ceramic feet.
 function pylon(r,safe){
  const p=facet(r),core=safe?mint:'#9ffbff';
  p(ink,1,21,4,16,14,16,17,21,17,24,1,24);
  r(2,21,15,2,iron);r(3,20,13,1,edge);
  r(2,21,3,2,jade);r(13,21,3,2,pine);
  r(5,6,9,13,ink);r(6,7,7,12,rust);r(7,8,2,11,apricot);
  for(const j of [7,11,15]){
   r(3,j,13,4,ink);r(4,j,11,2,copper);r(5,j,9,1,gold);
   r(6,j,2,1,white);r(11,j+1,3,1,rust)
  }
  p(ink,5,6,5,3,8,0,10,0,13,3,13,6,11,7,7,7);
  p(safe?jade:'#417bdd',6,5,6,3,8,1,10,1,12,3,12,5,11,6,7,6);
  oval(r,9,3,2,2,core);r(8,2,2,2,white);
  r(5,20,9,4,ink);r(6,21,7,2,safe?jade:'#d42e40');r(7,21,3,1,safe?mint:'#ffb559')
 }
 function bolt(r,frame,branch){
  const path=[15,2];
  for(let j=1;j<9;j++){
   const d=3*sin(frame*1.7+j*3.4)+2*cos(j*5+frame*2.1);
   path.push(round(15+d+branch*(2+2.8*sin(j+frame))),round(2+9*j+sin(frame+j)*2))
  }
  path.push(15,82);
  if(branch)line(r,'#79ecffb8',1,...path);
  else{
   line(r,'#474eff45',7,...path);
   line(r,'#138bffc4',3,...path);
   line(r,'#8cfff9',2,...path);
   line(r,'#f7ffff',1,...path);
   for(const k of [4,10,14]){
    const d=k===10?-1:1,x=path[k],y=path[k+1];
    line(r,'#b6faff',1,x,y,x+d*3,y-4,x+d*4,y-3,x+d*8,y-9)
   }
  }
 }
 function paintCopperGate(c,x,y,t,clear=0){
  if(outside(c,x,y))return;
  const r=pencil(c),k=Math.max(0,Math.min(1,Number(clear))),safe=k>.8;
  const cv=sprite('coil'+safe,19,25,p=>pylon(p,safe));
  x=round(x);y=round(y);
  for(const d of [-1,1]){
   const v=y+d*40;
   oval(r,x,v-1,11,3,'#16112d6b');
   c.drawImage(cv,x-9,v-24)
  }
  const frame=Math.floor(t/135)%8;
  if(k<1){
   const trace=sprite('arc'+frame,31,85,p=>{bolt(p,frame,1);bolt(p,frame,0)});
   const gap=round(k*40),m=42-gap;
   c.save();c.globalAlpha*=1-k;
   for(const d of [-1,1]){
    const a=d<0?0:85-m,h=d<0?m+1:m;
    c.drawImage(trace,0,a,31,h,x-15,y-63+a,31,h)
   }
   c.restore()
  }
  for(const d of [-1,1]){
   const v=y+d*40-21;
   shine(c,x,v,10+round(sin(t/240)*2),safe?'#5df19186':'#64dfffad');
   spark(r,x,v,round(2+sin(t/192+d)))
  }
  if(k>0&&k<1)for(let j=0;j<16;j++){
   const u=x+sin(j*3.1+1)*21*k,v=y-21+(j%2?-1:1)*(3+(j*7%24)+14*k);
   spark(r,u,v,round((2+j%3)*(1-k)),j%3?mint:white)
  }
 }
 function paintCopperTicket(c,x,y,t){
  if(outside(c,x,y))return;
  const r=pencil(c),phase=t/418+x*.43+y*.7;
  const cv=sprite('ticket',19,15,p=>{
   const q=facet(p);
   // Clipped corners, a sunset stamp, a perforation line and a punched stub.
   q(ink,0,6,2,4,14,0,16,0,18,7,17,10,5,14,3,14,1,12);
   q(copper,1,6,3,5,15,1,17,7,16,9,4,13,2,11);
   q(gold,1,6,3,5,15,1,17,7,15,8,4,12,2,10);
   line(p,lemon,1,1,6,3,5,15,1,17,7);
   line(p,rust,1,4,11,15,7);
   q(rust,3,9,5,6,7,7,8,5,11,7);
   line(p,white,1,4,6,5,5,6,5);
   for(const [a,b] of [[11,3],[12,5],[13,7],[14,9]])p(a,b,1,1,rust);
   p(14,4,2,2,ink);p(14,6,2,1,lemon);p(11,3,1,1,ink);p(12,6,1,1,ink);p(13,8,1,1,ink)
  });
  oval(r,x,y,9,2,'#15234264');
  shine(c,x,y-7,14+round(sin(phase)*3),'#ffdf4494');
  const u=round(x)-9,v=round(y)-14+round(sin(phase));
  c.drawImage(cv,u,v);
  spark(r,u+2,v+5,round(2+sin(phase)));
  spark(r,u+15,v+1,round(3*cos(phase)));
  const s=round(15*((t/1750+(x+y)*.03)%1));
  if(s>2&&s<12)r(u+s,v+6-round(s/3),2,2,white)
 }
 function paintCopperTag(c,x,y,t){
  if(outside(c,x,y))return;
  const r=pencil(c),cv=sprite('tag',29,23,p=>{
   const q=facet(p);
   // Buckled rail, exposed copper braid, then two pieces of the label.
   q(ink,0,14,5,12,20,8,24,3,28,6,25,13,21,17,5,21,1,20);
   q(iron,1,15,21,9,24,5,27,6,24,13,20,16,5,20,2,19);
   line(p,edge,2,2,16,21,11,25,6);
   line(p,'#d9eff7',1,2,14,21,9,24,5,26,6);
   line(p,rust,3,3,5,7,2,13,3,17,7,20,7,24,4);
   line(p,apricot,1,3,4,7,1,13,2,17,6,20,6,24,3);
   q(ink,3,5,14,5,12,9,14,11,11,16,3,16);
   q(white,4,6,12,6,10,9,12,11,10,15,4,15);
   q(ink,16,10,25,10,25,22,13,22,16,16,14,14);
   q(white,17,11,24,11,24,21,15,21,18,16,16,14);
   for(const i of [5,7,8,10,18,20,21,23])p(i,i<12?7:12,1,6,ink);
   p(5,14,6,1,copper);p(16,19,8,1,copper);p(11,11,2,2,white);p(12,12,1,1,ink)
  });
  oval(r,x,y-2,15,4,'#20172d66');
  c.drawImage(cv,round(x)-14,round(y)-21);
  spark(r,x+9,y-18,round(2+sin(t/310)));
  spark(r,x-8,y-15,round(-2*sin(t/310)))
 }
 // The mast silhouettes and brass studs identify stations even if the
 // red/green lenses are hard to distinguish. Lifted arms mean clear.
 function relay(r,n,lit){
  const p=facet(r),trim=[apricot,mint,lemon][n],main=[copper,jade,gold][n];
  p(ink,4,42,7,38,25,38,28,42,28,45,4,45);
  r(5,42,22,3,iron);r(6,42,20,1,edge);
  r(8,39,17,3,rust);r(9,39,15,1,apricot);
  // Raised plinth and braces.
  for(const d of [-1,1]){
   line(r,ink,5,16+d*3,23,16+d*7,38);
   line(r,rust,3,16+d*3,23,16+d*7,38);
   line(r,apricot,1,15+d*3,23,15+d*7,38)
  }
  r(12,6,9,33,ink);r(13,7,7,31,rust);
  r(14,7,4,29,main);r(14,7,1,29,trim);
  r(10,30,13,3,ink);r(11,31,11,1,gold);
  r(11,35,11,6,ink);r(12,36,9,4,pine);
  for(let i=0;i<=n;i++){
   const a=16+3*i-Math.floor(n*1.5);
   r(a,37,2,2,gold);r(a,37,1,1,white)
  }
  // High copper bell, triple lightning fork, or faceted crown.
  if(!n){
   p(ink,8,10,11,7,12,4,15,2,17,2,20,4,21,7,24,10);
   p(copper,10,9,12,7,13,4,16,3,19,4,20,7,22,9);
   line(r,lemon,1,12,7,14,4,17,4);r(15,0,3,3,ink);r(16,1,1,2,gold)
  }else if(n===1){
   for(const d of [-1,0,1]){
    const x=16+d*6,y=d?5:1;
    line(r,ink,3,x,y,x,8,16,12);line(r,main,1,x,y,x,8,16,12);
    r(x-2,y,5,3,ink);r(x-1,y,3,2,trim);r(x-1,y,1,1,white)
   }
  }else{
   p(ink,7,5,13,7,16,0,19,7,25,5,22,12,10,12);
   p(gold,9,7,14,9,16,2,18,9,23,7,21,11,11,11);
   line(r,white,1,14,9,16,3,17,7);r(15,7,3,3,rust)
  }
  // Semaphore arms swing from the axle behind the lamps.
  for(const d of [-1,1]){
   const x=16+d*14,y=lit?9:19;
   line(r,ink,5,16+d*4,19,x,y);
   line(r,lit?jade:'#b72936',3,16+d*4,19,x,y);
   line(r,lit?mint:'#ff7545',1,16+d*4,18,x,y-1);
   r(x-1,y-1,3,3,white)
  }
  p(ink,9,14,12,10,20,10,23,14,23,24,20,28,12,28,9,24);
  p(main,10,14,13,11,19,11,22,14,22,24,19,27,13,27,10,24);
  line(r,trim,1,10,22,10,14,13,11,19,11);
  r(11,14,11,10,ink);
  oval(r,16,19,5,5,ink);
  oval(r,16,19,4,4,lit?jade:'#871737');
  oval(r,16,18,3,3,lit?mint:'#ff483a');
  r(14,16,2,2,white);r(16,16,2,1,lit?white:apricot);
  r(13,25,7,1,ink);r(14,25,5,1,lit?mint:gold)
 }
 function paintCopperRelay(c,x,y,t,n,lit){
  if(outside(c,x,y))return;
  const r=pencil(c),cv=sprite('s'+n+!!lit,33,46,p=>relay(p,n,lit));
  oval(r,x,y-1,15,4,'#19143260');
  c.drawImage(cv,round(x)-16,round(y)-45);
  const phase=t/375+n;
  shine(c,x,y-27,12+round(3*sin(phase)),lit?'#26ffd5c7':'#ff5d2963');
  if(lit){
   spark(r,x-1,y-28,round(2+sin(phase)));
   for(let i=0;i<4;i++){
    const a=(t/1600+i*.25)%1;
    r(x+sin(phase+i*3)*15,y-23-23*a,1,2,i%2?white:mint)
   }
  }else spark(r,x-2,y-29,round(2*cos(phase)))
 }
 return {paintCopperBeast,paintCopperGate,paintCopperTicket,paintCopperRelay,paintCopperTag}
})();
