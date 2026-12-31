'use strict';
// Verdant Hollow's outer ring. The original shrine and its two states stay
// in place. The four new paths branch off the old walk, south of the seal.
function expandHollow(base,revealed){
 const W=82,H=64,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {abs,cos,sin,PI,max,min,floor,round,sqrt}=Math;
 const rnd=prng(8632),pick=n=>floor(rnd()*n),key=(x,y)=>x+','+y;
 const blocked=new Set(base.blocked),route=new Float32Array(W*H).fill(99),water=new Set(),crossings=[[19,47],[64,19],[64,29],[64,44]];
 const old=(x,y)=>x<base.W&&y<base.H,river=(x,y)=>water.has(key(x,y));
 const bridge=(x,y)=>crossings.some(([a,b])=>abs(a-x)<=3&&abs(b-y)<=1);
 const distance=(x,y)=>route[x+y*W]??99;
 const still=(x,y)=>blocked.has(key(x,y));
 const pools=[],spray=[],dust=[],lights=[];
 // Paint paths from a common distance mask. It covers the packed tread,
 // the grassy shoulders and the collision boundary of each branch.
 function path(...pts){
  for(let k=2;k<pts.length;k+=2){
   const [x,y,a,b]=pts.slice(k-2,k+2),dx=a-x,dy=b-y;
   for(let j=min(y,b)-3;j<=max(y,b)+3;j++)for(let i=min(x,a)-3;i<=max(x,a)+3;i++){
    const p=max(0,min(1,((i-x)*dx+(j-y)*dy)/(dx*dx+dy*dy)));
    route[i+j*W]=min(distance(i,j),Math.hypot(i-x-p*dx,j-y-p*dy))
   }
  }
 }
 path(10,29,10,34,9,38,12,42,12,47,13,52,11,57,6,57,4,51,4,45,7,42,12,42);
 path(12,47,24,47,28,48,32,46,36,46,39,48,38,53,32,56,26,56,23,53,24,47);
 path(29,33,33,36,37,41,36,46);
 path(37,41,44,41,50,39,55,36,55,28,56,24,59,19,59,16,57,11,55,9,52,12,52,18);
 path(42,27,43,31,46,35,50,39);
 path(39,48,42,51,46,52,51,53,56,49,57,45,50,45,45,45,44,41);
 path(44,17,48,19,55,19,59,19,69,19,74,14,77,18,77,23,74,26,72,31);
 path(55,28,59,29,68,29,72,31,75,37,73,43,69,44,57,44,55,36);
 path(59,29,61,32,59,36,55,36);
 path(73,43,74,48,74,55,70,56,68,52,69,44);
 path(69,19,70,23,68,29);
 function pond(x,y,rx,ry){
  for(let j=max(0,floor(y-ry));j<=min(y+ry,H-1);j++)for(let i=max(0,floor(x-rx));i<=min(x+rx,W-1);i++){
   if(((i-x)/rx)**2+((j-y)/ry)**2<=1)water.add(key(i,j))
  }
 }
 for(let y=5;y<H;y++){
  const x=y<50?64:round(64-(y-50)*.41);
  for(let a=-2;a<=2;a++){
   water.add(key(x+a,y));
   if(y>=40)water.add(key(19+a,y))
  }
 }
 pond(64,9,5,4.5);pond(64,38,4,5);pond(65,57,6,4);
 pond(8,49,3,5.9);pond(20,54,3.4,5.7);pond(29,57,6,4);
 pond(32,42,3.2,2.8);pond(71,35,1.7,1.6);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(old(x,y)&&distance(x,y)>2.33)continue;
  const k=key(x,y),d=distance(x,y);
  if(bridge(x,y)||d<=2.3&&(!river(x,y)||d<=1.35)){
   blocked.delete(k);if(!bridge(x,y))water.delete(k)
  }else blocked.add(k)
 }
 const ink='#13243c',dark='#143e45',shade='#1c5955',teal='#207758',leaf='#409554',green='#6eba52',lime='#abdb57',
  sun='#fff19b',amber='#ff9e3c',aqua='#5cfcc6',white='#fffee3',pink='#ff8d9d',coral='#cf4c61',navy='#0b5267';
 const maple=['#172938','#602d40','#914744','#cc7340','#f4aa4c','#ffcc65'];
 const stone=[ink,'#3e5060','#608080','#98baa0','#c7d7a0'];
 const bark=[ink,'#473341','#7f4842','#b26746','#de9c59'];
 const canopy=[[ink,dark,shade,teal,leaf],[dark,shade,teal,leaf,green],[shade,teal,leaf,green,lime],
  [ink,'#264457','#375d5a','#378872','#5db985'],[ink,'#482f51','#984063','#dd5b7a','#ff99a0']];
 // Batch the static ground into one image. Only the wheel, falling water,
 // irrigation channels and fireflies are repainted during play.
 c.drawImage(base.cv,0,0);
 const page=c.getImageData(0,0,w,h),pixels=new Uint32Array(page.data.buffer),colors=new Map();
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function tone(col){
  const rgb=parseInt(col.slice(1),16);
  rgba[0]=rgb>>>16;rgba[1]=rgb>>>8;rgba[2]=rgb;rgba[3]=255;
  colors.set(col,word[0]);return word[0]
 }
 let r=(x,y,a,b,col)=>{
  const u=round(x),v=round(y),l=max(0,u),e=min(w,u+round(a));
  if(l>=e)return;
  const tint=colors.get(col)??tone(col);
  for(let j=max(0,v);j<min(h,v+b);j++)pixels.fill(tint,j*w+l,j*w+e)
 };
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const dx=round(a*sqrt(1-(j/(b+.4))**2));r(x-dx,y+j,1+2*dx,1,col)
  }
 }
 function line(x,y,X,Y,size,col){
  const n=max(1,Math.ceil(max(abs(x-X),abs(y-Y))));
  for(let i=0;i<=n;i++)r(x+(X-x)*i/n,y+(Y-y)*i/n,size,size,col)
 }
 function block(x,y,a,b,p=stone){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);r(x+1,y+1,a-2,b-2,p[1]);
  r(x+1,y+1,a-3,b-4,p[2]);r(x+2,y+1,a-4,2,p[3]);r(x+2,y+1,a>>1,1,p[4])
 }
 function pad(u,v,a,flower){
  oval(u,v+1,a,round(a*.6),dark);oval(u,v-1,a,round(a*.6),leaf);
  oval(u-1,v-2,a-1,round(a*.51),green);r(u-3,v-4,4,1,lime);r(u+2,v-2,a-1,1,teal);
  if(flower){
   for(let k=-2;k<=2;k++)line(u,v-3,u+3*k,v-10+abs(k)*2,3,pink);
   r(u-3,v-5,8,2,white);r(u-1,v-6,4,2,sun)
  }
 }
 function flowersAt(u,v,col){
  for(let i=0;i<4;i++){
   const x=u+pick(13)-6,y=v+pick(13)-6;
   r(x,y,1,5,teal);r(x-2,y+2,5,1,leaf);r(x-2,y-1,5,3,col);r(x-1,y-2,3,5,col);r(x,y,2,1,amber)
  }
 }
 function ground(x,y,u,v){
  const variant=x<17&&y>40,edge=distance(x,y)>1.43;
  const grass=variant?['#448e60','#6fb971','#86cb6f']:['#479355','#61b05b','#94ca5b'];
  r(u,v,16,16,edge?grass[0]:grass[1]);
  r(u+1,v,14,16,edge?grass[1]:grass[2]);r(u,v+1,16,14,edge?grass[1]:grass[2]);
  // Interpolate dirt across neighbouring cells to soften diagonal corners.
  for(let j=0;j<16;j+=2)for(let i=0;i<16;i+=2){
   const dx=(i-7)/16,dy=(j-7)/16,ax=abs(dx),ay=abs(dy),X=x+Math.sign(dx),Y=y+Math.sign(dy);
   const d=(1-ay)*((1-ax)*distance(x,y)+ax*distance(X,y))+ay*((1-ax)*distance(x,Y)+ax*distance(X,Y));
   if(d<1.14+rnd()*.23)r(u+i,v+j,2,2,d<1.1?'#edc575':pick(2)?'#dfb761':'#c5c862')
  }
  const road=distance(x,y)<1.17;
  for(let j=0;j<(road?7:13);j++){
   const a=u+pick(15),b=v+pick(15);
   r(a,b,1+pick(3),1,road?(j%2?'#d8a965':'#f9db8a'):pick(2)?'#609f50':'#bbe05e')
  }
  if(!road&&pick(5)===0)flowersAt(u+8,v+8,[pink,sun,'#ffb4df',white][pick(4)])
 }
 function lake(x,y,u,v){
  for(let j=0;j<16;j+=2)for(let i=0;i<16;i+=4){
   const z=sin(.064*(u+i)+.082*(v+j))+cos(.024*(u+i)-.031*(v+j))+rnd();
   const p=x<20?['#145960','#17676a','#1d7773','#28917c','#3d9c7b']:['#10656e','#107078','#138586','#16958d','#21a597'];
   r(u+i,v+j,4,2,p[max(0,min(4,floor(2+z)))]);
   if(!pick(7))r(u+i,v+j,3+pick(6),1,pick(6)?'#4ecdb0':'#98fed8')
  }
  if(!river(x,y-1)&&!(x<23&&y===40)){
   r(u,v,16,7,ink);r(u,v,15,6,stone[1]);r(u,v,14,3,teal);r(u,v,13,1,green);
   r(u,v+7,16,2,navy);r(u+pick(6),v+9,7,1,aqua)
  }
  if(!river(x,y+1)){r(u,v+13,16,3,dark);r(u,v+13,16,1,'#70e5bb')}
  for(const i of [-1,1])if(!river(x+i,y)){
   const b=u+(i<0?0:13);r(b,v,3,16,shade);r(b-i,v,2,16,'#69dfae')
  }
  if(!bridge(x,y)){
   if(!pick(x<40?3:10))pad(u+8,v+8,5+pick(4),!pick(3));
   else if(!pick(4))pools.push([u+8,v+9,rnd()])
  }
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(old(x,y)&&distance(x,y)>2.3)continue;
  const u=x*16,v=y*16;
  if(river(x,y))lake(x,y,u,v);
  else if(!still(x,y))ground(x,y,u,v);
  else r(u,v,16,16,dark)
 }
 function bush(x,y,a,b,p){
  oval(x,y+2,a,b,p[0]);oval(x,y,a,b,p[1]);oval(x-1,y-3,a-1,b-1,p[2]);
  for(let j=0;j<a*1.4;j++){
   const u=pick(a*2)-a,v=round(sqrt(1-u*u/(a*a))*b*rnd());
   const m=v>b*.48?3:2;
   r(x+u-2,y-v,5,2,p[m]);r(x+u-1,y-1-v,3,1,p[m]);if(!pick(3))r(x+u-1,y-v-2,3,1,p[m+1])
  }
 }
 function crown(x,y,a,p){
  oval(x,y+4,a+4,round(a*.58),ink);
  for(let i=-2;i<=2;i++)bush(x+i*a*.4,y+sin(i)*4,round(a*.33),round(a*.25),p);
  for(let i=-1;i<=1;i++)bush(x+i*a*.62,y-a*.3+abs(i)*5,round(a*.41),round(a*.26),p);
  bush(x-3,y-a*.56,round(a*.46),round(a*.25),p)
 }
 function vine(x,y,length,col){
  for(let i=0;i<length;i++){
   const xx=x+round(sin(i*.27)*2);
   r(xx,y+i,2,1,shade);r(xx,y+i,1,1,green);
   if(i%5===0){
    const d=i%10?1:-1;
    r(xx+2*d-2,y+i,4,2,leaf);r(xx+3*d-1,y+i-1,3,1,lime);
    if(col&&i%15===0)r(xx+3*d-1,y+i+1,3,2,col)
   }
  }
 }
 function giant(x,y,a,b,p){
  oval(x,y,a+15,8,dark);
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const u=x+s*pick(a),v=y-19+pick(9),X=x+s*(a+pick(17)),Y=y-5+pick(9);
   line(u,v,X,Y,6,bark[1]);line(u,v,X,Y,4,bark[2]);line(u,v,X,Y,1,bark[4])
  }
  for(let i=0;i<b;i++){
   const u=x+sin(i/39)*4,d=a+round(a*.5*Math.exp(-i*.14));
   r(u-d,y-i-6,d*2,1,ink);r(u-d+2,y-i-6,d*2-5,1,bark[1]);r(u-d+4,y-i-6,round(d*1.24),1,bark[2]);
   for(let k=-3;k<=3;k++){
    const v=u+k*d*.23+sin(i/17+k)*2;
    r(v,y-i-6,2,1,k<2?bark[3]:bark[2]);r(v-2,y-i-6,2,1,k<1?bark[1]:ink);
    if(k<0&&i%28<13)r(v,y-i-6,1,1,bark[4])
   }
  }
  for(const s of [-1,1]){
   line(x,y-b*.58,x+s*a*2,y-b*.86,round(a*.54),bark[1]);
   line(x,y-b*.58,x+s*a*2,y-b*.86,4,bark[3]);
   vine(x+s*a*1.76,y-b*.84,25+pick(27),p===canopy[4]?pink:null)
  }
  for(let j=0;j<4;j++)bush(x-a+pick(2*a),y-4-pick(7),9,5,canopy[1]);
  crown(x-a*1.48,y-b*.79,a+8,p);crown(x+a*1.48,y-b*.86,a+4,p);crown(x,y-b,a*2,p)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(old(x,y)&&x<51&&y<39||river(x,y)||!still(x,y))continue;
  const u=px(x),v=py(y)-4,edge=!still(x+1,y)||!still(x-1,y)||!still(x,y+1)||!still(x,y-1);
  const p=x<20&&y>40?canopy[3]:canopy[edge?1+pick(2):0];
  bush(u,v,9+pick(3),8,p);
  if(!edge&&!pick(6)&&still(x,y-2)&&!river(x,y-1))crown(u+2,v,17+pick(7),p)
 }
 for(const [x,y,a,b,p] of [
  [53,7,27,123,1],[60,7,21,130,2],[69,11,22,121,1],[79,12,30,161,1],[52,24,20,76,1],
  [80,32,22,128,1],[49,32,18,70,1],[60,41,15,86,1],[79,46,25,150,1],
  [3,39,24,84,3],[15,43,20,90,3],[25,43,24,94,1],[40,38,18,68,1],
  [1,57,17,137,3],[14,63,21,66,3],[37,61,19,80,4],[54,60,23,80,4],
  [45,59,22,62,4],[78,62,22,82,1]
 ])giant(px(x),py(y)-4,a,b,canopy[p]);
 function lamp(x,y){
  r(x-2,y-14,4,14,bark[1]);r(x-1,y-13,1,13,bark[4]);
  block(x-5,y-25,11,14,bark);r(x-3,y-23,7,9,amber);r(x-2,y-22,5,7,sun);r(x,y-21,2,5,white);
  lights.push([x,y-18,19,'#ffe23f66'])
 }
 for(const [a,b] of crossings){
  const x=px(a),y=py(b)-4;
  r(x-56,y-24,112,48,bark[1]);
  for(let i=0;i<16;i++){
   const u=x+i*7-56;
   r(u,y-23,6,46,bark[2]);r(u,y-22,5,41,bark[3]);r(u,y-22,1,41,bark[4]);
   r(u+3,y-16+pick(12),1,6+pick(16),bark[2])
  }
  for(const d of [-1,1]){
   const v=y+d*23;
   block(x-56,v-7,112,6,bark);
   for(let i=-3;i<=3;i+=2)block(x+17*i-4,v-12,9,17,bark);
   for(const s of [-1,1])lamp(x+s*51,v-10)
  }
 }
 function crystal(x,y,a,col){
  for(let j=-a;j<=a;j++){
   const u=floor((a-abs(j))*.58);
   r(x-u-2,y+j,2*u+4,1,ink);
   r(x-u,y+j,u+1,1,white);r(x+1,y+j,u,1,col)
  }
  lights.push([x,y,a*2,col+'88'])
 }
 function stepping(x,y,width){
  for(let i=0;i<3;i++){
   const l=width/3;
   for(let j=0;j<3;j++)block(x-width/2+j*l+(i%2)*4,y+i*6,l-1,6,['#ae814c','#d4a866','#edc372','#ffe396',sun])
  }
 }
 for(const [a,b] of [[10,33],[32,36],[44,29],[46,18],[52,15],[56,23],[69,23],[74,41],[44,42],[42,38],[55,40],[70,53],[9,40],[28,48]])stepping(px(a),py(b)-12,28);
 // Lily Bank. Wooden walks meander between two patches of floating lilies.
 for(const [a,b] of [[8,49],[19,54],[64,38],[64,57],[26,59]]){
  for(let i=0;i<9;i++){
   const u=px(a)+pick(61)-30,v=py(b)+pick(71)-35;
   if(river(u>>4,v>>4)&&!bridge(u>>4,v>>4))pad(u,v,5+pick(6),i%3===0)
  }
 }
 function plank(x,y,m){
  r(x-m-2,y,m*2+4,8,bark[0]);r(x-m,y,m*2,7,bark[1]);
  r(x-m,y,m*2,5,bark[3]);r(x-m,y,m*2,1,bark[4]);
  r(x-m+pick(15),y+2,m,1,bark[2]);
  for(const d of [-1,1]){
   r(x+d*(m-4),y+2,2,2,bark[1]);r(x+d*(m-4),y+1,1,1,stone[4])
  }
 }
 for(const a of [4,12]){
  for(let j=0;j<19;j++){
   const b=px(a)+(a===12?max(0,j-7):max(0,7-j)),y=735+j*8;
   plank(b,y,15+pick(3));
   if(j%5===2)for(const d of [-1,1]){
    block(b+d*17-3,y-7,7,13,bark);if(j===7)lamp(b+d*17,y-7)
   }
  }
 }
 for(let j=0;j<300;j++){
  const x=pick(32),y=41+pick(20);
  if(!river(x,y)||bridge(x,y)||river(x+1,y)&&river(x-1,y))continue;
  const u=px(x)+pick(11)-5,v=py(y)+pick(8)-5;
  for(let d=-1;d<=1;d++){
   const l=6+pick(12);
   line(u,v,u+3*d,v-l,2,teal);line(u,v,u+3*d,v-l,1,green);
   r(u+3*d,v-l-3,2,4,d===0?'#ffba54':lime)
  }
 }
 // Reed shrine, cut from the same stone as the root seal.
 {
  const x=px(26),y=py(54);
  for(let j=0;j<3;j++)block(x-41+4*j,y-7*j,82-j*8,9);
  for(const d of [-1,1]){
   const u=x+d*25;
   block(u-10,y-27,20,13);block(u-7,y-65,14,40);block(u-9,y-70,18,9);
   r(u-4,y-59,2,29,stone[4]);r(u+3,y-59,1,25,stone[1]);
   lamp(x+d*36,y-4);vine(u+5,y-67,34,pink)
  }
  block(x-43,y-76,86,11);block(x-36,y-82,72,8);
  for(let j=-3;j<=3;j++)bush(x+11*j,y-81,9,5,canopy[2]);
  for(const [a,c] of [[21,ink],[19,stone[2]],[17,stone[4]],[13,ink],[12,teal]])oval(x,y-42,a,a,c);
  crystal(x,y-42,11,aqua);pad(x,y-16,11,true);
  vine(x-38,y-75,25);vine(x+36,y-75,20)
 }
 function falls(x,y,a,b){
  for(let i=-a;i<=a;i++){
   const col=['#13768b','#1d9fa1','#39cebd','#8af9de'][pick(4)];
   r(x+i,y-b,1,b,col);r(x+i,y-b+pick(b-13),1,4+pick(9),white)
  }
  for(let i=0;i<23;i++)oval(x+pick(2*a+12)-a-6,y-pick(7),4+pick(5),1+pick(3),i%3?'#74f0d5':white);
  spray.push([x,y,a,b])
 }
 // The sacred spring is ringed with long, luminous leaves.
 {
  const x=px(32),y=py(43);
  for(let i=-4;i<=4;i++){
   const l=44-abs(i)*6+pick(7);
   block(x+i*11-7,y-22-l,14,l);
   bush(x+i*11,y-23-l,8,5,canopy[2])
  }
  for(const [a,b,col] of [[47,18,navy],[41,16,'#1f968e'],[37,13,'#3cd8c3'],[29,11,'#93fff2']])oval(x,y-3,a,b,col);
  falls(x,y-8,13,47);
  for(let j=-5;j<=5;j++)if(abs(j)>1){
   const u=x+round(sin(j*.29)*45),v=y+round(cos(j*.29)*19);
   oval(u,v,10,6,stone[1]);oval(u,v-2,9,5,stone[3]);oval(u-1,v-4,7,3,stone[4]);
   if(abs(j)%2)pad(u,v-3,7,true)
  }
  for(const d of [-1,1]){
   const u=x+d*38;
   block(u-10,y-24,20,26);block(u-13,y-29,26,9);
   crystal(u,y-41,13,aqua);vine(u-10,y-27,25)
  }
  lights.push([x,y-8,65,'#66ffe6a0'])
 }
 // Glass Gardens. Ribbed panes and the seedling benches under the eaves.
 function glasshouse(x,y,a,b){
  oval(x,y,a+7,8,shade);
  const pane=['#145559','#137872','#1b9282','#26b295','#4bd7ae','#7cefc3'];
  for(let i=-a;i<=a;i++){
   const roof=round(b*sqrt(1-(i/a)**2)),u=x+i,v=y-18-roof;
   r(u,v-2,1,y-v,ink);r(u,v,1,y-v-5,pane[2]);
   r(u,v,1,roof,pane[max(0,min(pane.length-1,2-floor(i*3/a)))]);
   r(u,v,1,5,pane[5]);r(u,v+1,1,1,white);
   if(i<0&&i%15<-7&&roof>12)r(u,v+5,1,6,white);
   if(i%14===0){r(u,v,2,y-v,bark[0]);r(u,v,1,y-v,bark[4])}
  }
  for(let i=-a+7;i<a;i+=14){
   const h=8+pick(12);
   r(x+i,y-5-h,2,h,leaf);r(x+i-3,y-10,7,3,green);
   r(x+i-2,y-5-h,6,3,pink)
  }
  for(const j of [19,5])block(x-a-2,y-j,a*2+4,7,bark);
  block(x-8,y-23,17,26,bark);r(x-5,y-21,9,22,dark);r(x-2,y-17,2,7,green);
  crystal(x,y-b-24,7,sun);
  for(const d of [-1,1]){r(x+d*(a-3),y-22,4,24,bark[1]);vine(x+d*(a-3),y-23,16,pink)}
 }
 glasshouse(px(48),py(50),46,36);
 glasshouse(px(52),py(26),35,30);
 function planter(x,y,n,col){
  block(x-n*5-2,y-7,n*10+4,14,bark);
  r(x-n*5,y-6,n*10,7,bark[1]);
  for(let j=0;j<n;j++){
   const u=x-n*5+j*10+5,h=9+pick(5);
   block(u-4,y-7,9,8,maple);r(u,y-5-h,1,h,green);
   r(u-4,y-9,4,3,leaf);r(u-4,y-10,3,1,lime);r(u+1,y-12,4,3,green);
   r(u-2,y-5-h,5,3,col);r(u-1,y-6-h,3,5,col);r(u,y-4-h,1,2,sun)
  }
 }
 for(let j=0;j<3;j++)planter(px(52),py(27)+j*19,4,[pink,white,amber][j]);
 for(const j of [25,26,31,32])planter(px(58)+3,py(j),5,j%2?white:pink);
 for(const d of [-1,1]){
  planter(px(48)+d*28,py(50)+4,4,pink);lamp(px(48)+d*47,py(50));
  planter(px(50)+d*27,py(44)-7,4,d>0?white:pink)
 }
 // The last bed on the east bank is directly below the feeder.
 for(const [a,b] of [[69,33],[73,33],[76,29]]){
  const u=px(a),v=py(b);
  for(const d of [-1,1])block(u+21*d-3,v+2,7,14,bark);
  block(u-30,v+3,60,8,bark);planter(u,v,5,a===73?pink:white)
 }
 for(const d of [-1,1]){
  const u=px(72)+d*54,v=py(31)+7;
  block(u-4,v-9,9,19,bark);r(u-2,v-7,4,6,stone[2]);r(u-2,v+3,4,5,stone[4])
 }
 for(const [a,b] of [[56,22],[48,36],[52,36],[73,38],[76,51],[13,42],[6,54],[27,46],[40,51],[45,47],[79,21]]){
  const u=px(a),v=py(b);
  bush(u,v-4,11,6,canopy[2]);flowersAt(u,v-5,b%2?white:pink)
 }
 // The upper headwaters and the twin sluice towers.
 {
  const x=px(64),y=py(16);
  for(let j=-4;j<=4;j++){
   const u=x+j*17,v=py(8)-67+pick(17);
   block(u-11,v,22,70);bush(u,v,15,6,canopy[2]);
   if(abs(j)>2)vine(u,v,24+pick(20))
  }
  falls(x-26,py(9),14,71);falls(x+26,py(9),14,71);
  crystal(x,py(6),12,sun);
  for(const d of [-1,1]){
   const u=x+d*43;
   block(u-14,y-7,29,12);block(u-10,y-62,21,58);block(u-13,y-58,27,12);block(u-11,y-65,23,9);
   r(u-7,y-45,4,37,stone[3]);r(u-6,y-42,2,31,stone[4]);
   crystal(u,y-78,13,aqua);vine(u+7,y-55,32)
  }
  block(x-44,y-51,88,9,bark);
  block(x-32,y-47,65,8,maple);
  for(let i=-4;i<=4;i++)r(x+i*7,y-45,2,3,sun);
  for(let j=-1;j<=1;j+=2)block(x-88,y+j*5-3,42,6,bark);
  block(x-91,y-9,23,13);block(x-89,y-12,19,7,maple)
 }
 // Small trailhead lamps frame the western paths and the eastern rise.
 for(const [a,b] of [[55,7],[53,8],[43,33],[46,32],[77,20],[79,24],[13,55],[5,56],[36,38],[31,38],[59,34],[51,41]]){
  const u=px(a),v=py(b);
  if(!still(a,b))continue;
  block(u-6,v-4,13,7);lamp(u,v-2);bush(u+7,v-1,8,4,canopy[1])
 }
 // Sunspire's three gold rings are visible from the nursery's high walk.
 {
  const x=px(74),y=py(12);
  for(let j=0;j<4;j++)block(x-42+6*j,y-j*8,84-12*j,10);
  for(const d of [-1,1]){
   block(x+33*d-7,y-51,15,51);block(x+33*d-10,y-53,21,9);
   crystal(x+33*d,y-64,10,sun);vine(x+33*d+6,y-52,38)
  }
  block(x-11,y-102,23,78);block(x-16,y-109,32,11);
  for(const j of [32,60,88]){
   block(x-18,y-j,36,10,bark);r(x-16,y-j+2,32,5,amber);r(x-13,y-j+2,26,2,sun)
  }
  for(const [a,col] of [[22,ink],[20,amber],[17,sun],[14,bark[2]],[12,bark[1]]])oval(x,y-61,a,a,col);
  crystal(x,y-61,11,sun);crystal(x,y-124,17,amber);
  for(let i=0;i<8;i++){
   const u=cos(i*PI/4),v=sin(i*PI/4);
   line(x+22*u,y-61+22*v,x+29*u,y-61+29*v,3,amber)
  }
  lights.push([x,y-71,68,'#ffce4777'])
 }
 // Amber Mill. A waterwheel turns again once the feeder opens.
 {
  const x=px(71),y=py(52);
  block(x-36,y-62,71,62,bark);
  for(let j=0;j<7;j++)block(x-33,y-54+j*7,65,9,bark);
  for(const d of [-1,1]){
   block(x+20*d-8,y-38,17,21,maple);r(x+20*d-5,y-36,11,14,sun);
   r(x+20*d,y-37,2,16,bark[2]);r(x+20*d-6,y-30,14,2,bark[2])
  }
  block(x-10,y-27,20,29,bark);r(x-7,y-25,14,25,bark[1]);r(x-5,y-22,10,21,bark[2]);
  r(x+2,y-12,2,3,sun);block(x-16,y-1,32,7);
  for(let j=0;j<6;j++){
   const n=41-j*5;
   block(x-n,y-60-j*7,n*2,13,maple);
   for(let i=-n+7;i<n;i+=11)r(x+i,y-58-j*7,2,6,bark[2])
  }
  block(x-12,y-84,24,25,bark);crystal(x,y-72,10,sun);bush(x-30,y-59,14,6,canopy[2]);
  vine(x+29,y-58,18);vine(x-32,y-58,27);
  block(x-77,y-25,50,10,bark);
  for(let i=0;i<120;i++){
   const u=cos(i*PI/60),v=sin(i*PI/60);
   r(x-57+u*25-3,y-20+v*25-3,7,7,'#36263b');
   r(x-57+u*25-2,y-20+v*25-2,5,5,'#b56438')
  }
  for(const d of [-1,1])lamp(x+d*33,y-4)
 }
 // Keep the original bridge's northern island exactly as it was, while
 // sealing off small pockets of grass behind the new structures.
 for(const [x,y,X,Y] of [[24,49,28,54],[29,39,34,44],[45,47,51,50],[50,23,54,26],
   [51,27,53,29],[57,25,60,26],[57,31,59,32],[48,43,52,43],[72,7,76,12],
   [69,46,73,52],[48,31,50,32],[68,33,74,33],[75,29,77,29]]){
  for(let j=y;j<=Y;j++)for(let i=x;i<=X;i++)blocked.add(key(i,j))
 }
 const todo=[[25,32]],seen=new Set(['25,32']);
 for(const [x,y] of todo)for(const [i,j] of [[x+1,y],[x-1,y],[x,y-1],[x,y+1]]){
  if(i<0||i>=W||j<0||j>=H||still(i,j)||seen.has(key(i,j)))continue;
  seen.add(key(i,j));todo.push([i,j])
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!seen.has(key(x,y))&&(revealed||y>9||x<22||x>28))blocked.add(key(x,y));
  if(!old(x,y)&&!pick(15))dust.push([px(x)+pick(13)-6,py(y)+pick(13)-6,rnd()])
 }
 c.putImageData(page,0,0);r=pencil(c);
 for(const [x,y,a,tint] of lights){
  const g=c.createRadialGradient(x,y,0,x,y,a);g.addColorStop(0,tint);g.addColorStop(1,'#e7ff8e00');
  c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
 }
 for(const [x,y] of [[896,203],[1120,357],[1189,621],[1154,897],[765,835],[540,737],[157,784],[403,916],[828,524],[1024,628]]){
  for(const [u,n] of [[-9,5],[0,22],[30,8]]){
   for(let i=0;i<174;i++){
    const f=i/174;
    r(x+u+i*.38,y-i,floor(n*(1.4-f)),1,'rgba(255,255,170,'+(.18*sin(f*PI))+')')
   }
  }
 }
 return {...base,W,H,cv,blocked,route,water,crossings,hollowLand:{pools,spray,dust}}
}
function drawHollowLand(c,t){
 const r=pencil(c),{pools,spray,dust}=world.hollowLand;
 const near=(x,y,m)=>x+m>=cameraX&&x-m<=cameraX+surface.width&&y+m>=cameraY&&y-m<=cameraY+surface.height;
 const {cos,sin,PI}=Math;
 for(const [x,y,k] of pools)if(near(x,y,16)){
  const f=(t/2600+k)%1;r(x-7*f,y,Math.max(1,14*f|0),1,f<.65?'#85f9d5':'#70dac6')
 }
 for(const [x,y,k] of dust)if(near(x,y,32)){
  const f=(t/2940+k)%1,u=x+sin(k*100+t/700)*5,v=y-f*20;
  if(f<.44)r(u-2,v-2,5,5,'#fffa5555');
  if(f<.8)r(u,v,2,2,'#fffb9d')
 }
 for(const [x,y,a,b] of spray)if(near(x,y,b+10)){
  for(let j=0;j<30;j++){
   const f=(t/710+j*.67)%1;
   r(x+(j*17)%(2*a)-a,y-b+b*f,2,4+j%6,j%3?'#a9fff0':'#effffa');
   r(x+(j*11)%(2*a+12)-a-6,y-69*f*(1-f),2,2,'#ebfff6')
  }
 }
 const flow=hollow.water();
 if(near(px(64),py(16),119)){
  const x=px(64),y=py(16),width=65;
  r(x-32,y-40,width,flow?6:39,'#291e33');
  for(let j=0;j<(flow?1:5);j++){
   r(x-31,y-39+j*8,63,6,'#a25532');r(x-31,y-39+j*8,63,2,'#fcb14e')
  }
  if(flow){
   r(x-31,y-32,63,36,'#227f8a');
   for(let j=0;j<62;j++){
    const v=(t/735+(j*29%53)/53)%1,u=x-31+j;
    r(u,y-32,1,37,j%4?'#20a5a6':'#2ac5ae');
    r(u,y-32+v*31,1,5+j%5,j%2?'#8ff7de':'#caffed');
    r(u,y+5+sin(t/227+j)*2,2,2,'#caffed')
   }
  }
  for(let j=0;j<=15;j++){
   const u=x-80+(flow?-1:1)*j*.67;
   r(u-2,y-9-j,5,2,'#372333');r(u-1,y-9-j,2,1,'#ffce6c')
  }
  const u=x-80+(flow?-10:10);
  r(u-6,y-31,12,11,'#31283e');r(u-4,y-29,8,7,flow?'#62ffb4':'#ff703a');r(u-3,y-29,6,2,'#ffeed1')
 }
 // A shallow furrow carries the diverted stream across the nursery.
 if(near(px(70),py(31),131)){
  for(let i=0;i<67;i++){
   const x=px(66)+i*2,y=py(31)+5+sin(i*.11)*4;
   r(x,y-3,2,9,'#735a3e');r(x,y-2,2,6,flow?'#15949a':'#ad7c41');r(x,y-1,2,2,flow?'#5cdcc8':'#d99e54');
   if(flow&&(i-(t/60|0))%9===0)r(x,y,4,2,'#e3fff7')
  }
  if(flow&&!hollow.safe())for(let i=0;i<14;i++){
   const f=(t/817+i*.11)%1;
   r(px(72)+sin(i*5)*23,py(31)+2-51*f*(1-f),2,3,'#ddfffb')
  }
 }
 const x=px(71)-57,y=py(52)-20;
 if(near(x,y,39)){
  for(let j=0;j<12;j++){
   const a=j*PI/6+(flow?t/1800:0),dx=cos(a),dy=sin(a);
   for(let i=0;i<27;i+=2){
    r(x+dx*i-2,y+dy*i-2,5,5,'#4b2b30');
    r(x+dx*i-1,y+dy*i-1,3,3,'#ea9641')
   }
   r(x+dx*28-4,y+dy*28-4,9,9,'#49233a');r(x+dx*28-3,y+dy*28-3,7,6,'#f9c158')
  }
  r(x-6,y-6,13,13,'#49233a');r(x-4,y-4,9,9,'#ffb958');r(x-2,y-2,5,5,'#835039')
 }
}
