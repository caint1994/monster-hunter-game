'use strict';
// Tidal Coast. Land, paths and shallows share the same 16-pixel chart.
// Paint the three shore types once, then add moving water and wildlife in paintTide.
function buildTidalCoast(){
 const W=84,H=58,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const ink='#233554',cream='#fff4cc',gold='#ffbf47',wood='#934639',rose='#ed5448',mint='#24c9af';
 const blocked=new Set(),rand=prng(687311),pick=n=>Math.floor(rand()*n);
 function block(a,b,u=1,v=1){
  for(let x=a;x<a+u;x++)for(let y=b;y<b+v;y++)blocked.add(x+','+y)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const n=Math.round(a*Math.sqrt(1-(j/b)**2));
   r(x-n,y+j,2*n+1,1,col)
  }
 }
 function box(x,y,a,b,col,edge=ink){
  r(x-1,y,a+2,b,edge);r(x,y-1,a,b+2,edge);r(x,y,a,b,col)
 }
 const shore=new Float32Array(w*h).fill(-99),path=new Float32Array(w*h).fill(-99);
 // Elliptic sandbars enclose smaller tidal basins. Negative values are under water.
 function bank(a,b,u,v,cut=false){
  const x=px(a),y=px(b),A=u*16,B=v*16,pad=cut?12:52;
  for(let j=Math.max(0,Math.floor(y-B-pad));j<Math.min(h,y+B+pad);j++){
   for(let i=Math.max(0,Math.floor(x-A-pad));i<Math.min(w,x+A+pad);i++){
    const k=j*w+i,d=(1-Math.sqrt(((i-x)/A)**2+((j-y)/B)**2))*Math.min(A,B);
    shore[k]=cut?Math.min(-d,shore[k]):Math.max(d,shore[k])
   }
  }
 }
 for(const bar of [
  // West port, shell square and palm summit.
  [19,18,11.8,11.1],[19,10,7.5,6],[13,13,5,6],[27,13,4.4,5.7],[25,21,6.2,7.6],
  [13,23,5.4,5.5],[16,30,5.8,7.1],[13,33,5.8,4.4],[21,33,6.2,4.9],[24,30,3.4,5],
  // The laboratory headland and coral garden below the two bridges.
  [40,13,8,9.1],[35,11,4,5.1],[39,18,6.7,5.1],[45,17,5.4,6.4],[49,20,3.7,3.9],
  [34,32,6,6.1],[37,36,6,5.7],[42,29,3.4,4.1],[44,34,5,6.9],
  [48,36,5,8],[49,41,6.3,5.5],[54,31,4.8,5.2],[54,35,3.8,4],
  // The storm bluff, cove road and quiet sand spits beyond it.
  [62.5,15,6.5,10.3],[63,22,6.5,6.4],[67,13.7,2.7,4.8],[59,22,4.4,5.8],[57,18,3.1,5.9],
  [61,32,4.5,5],[68,33,5,5],[71,36,4.6,5.3],[67,39,6.8,5.3],[61,40,3.6,4.9],
  // Small offshore skerries.
  [5,7,2,1.3],[30,4,1.7,1.2],[51,9,2.4,2],[39,46,2.3,1.6],[13,42,2.4,2],
  [8,29,1.1,1.1],[25,43,1.5,1],[53,50,2,1.5],[76,12,3,2.1],[78,43,2.4,1.3]
 ])bank(...bar);
 for(const pool of [[13,10,1.6,1.4],[19.4,26.1,2,1],[22.3,30,1.35,1.9],
  [34.3,14,1.2,1.9],[44.7,11,1.6,1.4],[47,20,1.7,1.3],
  [33,35,2.6,1.3],[38,32,1.4,1.85],[42,37.8,1.5,.9],[51.2,33,1.7,1.5],
  [59.6,16,1.6,2.2],[64.5,32,1.5,2],[69.1,34.4,.65,.72],[62.4,40.3,1.2,1.1]
 ])bank(...pool,true);
 function road(width,pts){
  for(let j=1;j<pts.length;j++){
   const [a,b]=pts[j-1],[u,v]=pts[j],x=px(a),y=px(b),X=px(u),Y=px(v);
   const dx=X-x,dy=Y-y,len=dx*dx+dy*dy,pad=width+5;
   for(let J=Math.min(y,Y)-pad;J<=Math.max(y,Y)+pad;J++)for(let I=Math.min(x,X)-pad;I<=Math.max(x,X)+pad;I++){
    const t=Math.max(0,Math.min(1,((I-x)*dx+(J-y)*dy)/len)),k=J*w+I;
    path[k]=Math.max(path[k],width-Math.sqrt((I-x-dx*t)**2+(J-y-dy*t)**2))
   }
  }
 }
 // Main promenade. Walks leading away from the cobbles narrow into sandy paths.
 road(23,[[9,19],[15,19],[22,19],[28,18],[37,18],[45,18],[47,17],[57,17],[57,22],[59,24],[65,24],[69,25]]);
 road(19,[[15,16],[15,24],[18,24],[27,24],[27,21],[25,19],[25,16]]);
 road(18,[[39,15],[39,18]]);road(22,[[65,18],[65,24]]);
 for(const walk of [
  [[11,19],[10,15],[10,12],[11,8],[15,7],[19,7],[20,9],[20,18]],
  [[20,10],[24,9],[28,10],[29,12],[29,17]],[[11,22],[11,25],[14,27],[14,32],[11,33]],
  [[24,24],[24,30],[23,34],[16,34],[14,32]],[[18,34],[18,31]],
  [[36,18],[36,12],[34,9],[37,8],[41,8],[42,10],[43,16],[43,18]],
  [[39,18],[39,21],[36,22],[36,30],[33,31],[31,33],[31,36],[34,37],[38,38],[40,36],[46,36],[46,34]],
  [[48,17],[50,20],[50,24],[48,28],[46,29],[42,29],[40,32],[40,36]],
  [[24,33],[30,33],[33,31],[35,31],[37,29],[41,29]],
  [[46,36],[46,40],[48,42],[50,41],[51,38],[54,36],[55,31],[58,30],[61,32],[61,36],[66,38],[71,39],[72,36],[71,33],[68,32],[68,29],[66,25]],
  [[57,17],[57,12],[60,11],[62,11],[62,17],[61,20],[58,21]],
  [[62,11],[63,8],[65,8],[68,11],[68,17],[66,20]]
 ])road(13,walk);
 const image=c.createImageData(w,h),pixels=new Uint32Array(image.data.buffer);
 const palette=[
  '164989','145c99','1377aa','1e94bc','1cbbcb','49d8d2','82ecd6','b5fff1','f5fff1','d8a262',
  'f8c478','ffda89','ffe7a5','fff0ba','73b556','478754','99d45d','92d05c','8acc5b','b0dd68',
  '263c60','42537d','60789c','8394a3','b7bbab','fcd297','c07858','e39766','f1ae78','f9bf83',
  '654b59','916262','b98372','dfb583','578e90','77bca6','9bd5a9','b8e2ba','7ebc70','349776'
 ].map(col=>parseInt('ff'+col.slice(4)+col.slice(2,4)+col.slice(0,2),16));
 const wave=Float32Array.from({length:w},(_,i)=>1.3*Math.sin(i*.39)+2*Math.sin(i*.107)+Math.cos(i*.22));
 function drawCoastline(y){
  const row=y*w,wy=wave[y]*.68;
  for(let x=0;x<w;x++){
   const k=row+x,j=shore[k],d=j+wave[x]+wy,walk=path[k];
   if(d<2){
    pixels[k]=palette[d<-54?0:d<-42?1:d<-29?2:d<-21?3:d<-13?4:d<-7?5:d<-4?6:d<0?7:8];
    continue
   }
   const island=x<498?0:x<859?1:2;
   const cliff=island!==0&&y<444,beach=y>485||x<195;
   const square=island===0&&y>283&&y<399&&((x-328)/85)**2+((y-341)/57)**2<=1;
   const paved=square||island===0&&y>243&&y<418||cliff&&x>=880&&y>=289;
   const noise=((x>>2)*13+(y>>2)*3+(x>>4)*7)%11;
   let id;
   if(j>2&&(square||walk>-3)){
    if(!square&&walk<0)id=walk<-1?15:9;
    else if(!paved)id=noise===1?11:12;
    else{
     const a=(x+(y&8))%16,b=y%8;
     id=(b===7||a===0)?26:b===0||a===1?25:28-((x>>4)+(y>>3))%3%2;
     if(cliff)id=id===26?22:id===25?37:34+(id-26)
    }
   }else if(cliff&&d<18){
    const tier=island===1?30:20;
    id=d<5?tier:d<8?tier+1:d<12?tier+2:d<15?tier+3:15
   }else if(beach&&d<46)id=d<4?9:d<10?10:d<18?11:d<40?12:d<43?11:14;
   else if(d<16)id=d<5?9:d<10?11:d<13?12:14;
   else id=island===2&&cliff?noise<3?36:38:16+noise%3;
   pixels[k]=palette[id]
  }
 }
 for(let y=0;y<h;y++)drawCoastline(y);
 c.putImageData(image,0,0);
 for(let i=0;i<16300;i++){
  const x=pick(w),y=pick(h),k=y*w+x,d=shore[k];
  if(d<-6){
   r(x,y,4+pick(18),1+pick(2),i%2?'#55cfeb40':'#07349645');
   if(i%6===0){r(x+3,y-2,2+pick(7),1,'#daffff9e');r(x,y-1,4,1,'#8deafa94')}
  }else if(path[k]<-4&&d>20&&(y<485&&x>195||d>47)&&!(x>236&&x<422&&y>285&&y<404)){
   r(x,y,4,2,'#519657');r(x+2,y-2,1,3,'#d9f37e');r(x,y-1,1,2,'#c5ea70')
  }else if(d>6&&path[k]<-3||d>4&&(y>425||y<233)&&path[k]>0){
   r(x,y,2+pick(3),1,'#b1754d45');r(x+4,y-1,2,1,'#fff5cc98')
  }
 }
 for(let b=0;b<H;b++)for(let a=0;a<W;a++){
  const k=px(b)*w+px(a);
  if(shore[k]<(path[k]>0?4:10))block(a,b)
 }
 // Compass medallion inlaid in the lookout paving, below the lamp.
 const compassX=px(65),compassY=py(22)-2;
 for(const [radius,col] of [[27,'#526f7d'],[25,'#f6ce82'],[23,'#568799'],[21,'#73b5ad']])oval(compassX,compassY,radius,Math.round(radius*.69),col);
 for(let j=0;j<22;j++){
  const d=Math.round((22-j)*.28);
  for(const side of [-1,1]){
   r(compassX+side*j,compassY-d,1,d,cream);r(compassX+side*j,compassY,1,d,'#d99c58');
   r(compassX-d,compassY+Math.round(side*j*.84),d,1,side<0?'#ed694d':cream);
   r(compassX,compassY+Math.round(side*j*.84),d,1,side<0?'#ba4c48':'#d99c58')
  }
 }
 oval(compassX,compassY,5,4,ink);oval(compassX,compassY,4,3,gold);
 // Small stone insets down the laboratory walk.
 for(let i=0;i<11;i++){
  const x=563+i*19;
  for(const y of [275,315]){
   box(x,y,15,4,'#f7cc89','#bb825f');r(x+1,y,13,1,cream);
   r(x+4+i%7,y+2,3,1,'#cc9663')
  }
 }
 function post(x,y){
  box(x-4,y-10,8,12,wood);r(x-2,y-10,3,11,'#eb9553');
  box(x-5,y-13,10,5,'#eda663');r(x-4,y-13,8,1,cream);
  r(x-5,y-6,10,3,ink);r(x-5,y-6,9,2,'#ffc883')
 }
 function deck(a,b,u,v,vertical=false){
  const x=a*16,y=b*16,X=(u+1)*16,Y=(v+1)*16;
  r(x+3,y+9,X-x,Y-y,'#09386e89');
  c.save();c.translate(x,y);if(vertical)c.transform(0,1,1,0,0,0);
  const L=vertical?Y-y:X-x,D=vertical?X-x:Y-y;
  box(0,0,L,D+4,wood);
  for(let i=0;i<L;i+=8){
   r(i,0,7,D,['#cf7b48','#e49b5c','#e09557'][pick(3)]);r(i,0,1,D,'#ffcb84');
   for(let j=0;j<D;j+=5)r(i+2+pick(3),j+pick(4),1,pick(4)+2,'#86394252');
   r(i+3,6,2,2,wood);r(i+3,D-8,2,2,wood)
  }
  for(const j of [0,D-3]){box(0,j,L,4,wood);r(0,j,L,1,gold)}
  c.restore();
  const posts=Math.max(1,Math.round(L/28));
  for(let i=0;i<=posts;i++){
   const s=4+Math.round(i*(L-8)/posts);
   if(vertical){post(x,y+s);post(X,y+s)}else{post(x+s,y+1);post(x+s,Y+4)}
  }
  for(let i=a;i<=u;i++)for(let j=b;j<=v;j++)blocked.delete(i+','+j)
 }
 for(const d of [[3,18,10,20],[29,17,34,19],[48,16,56,18],[67,24,79,26],[35,21,37,29,true],[48,22,50,29,true],[24,32,30,34],[55,30,60,32],[66,26,68,32,true]])deck(...d);
 // Branching red fans and little gold finger corals in the intertidal rock gardens.
 function reef(a,b,size,col){
  const x=px(a),y=py(b);
  block(a,b);
  oval(x,y+1,17,5,'#12537c66');
  for(let j=0;j<5;j++){
   const u=x-13+j*6,v=y+pick(4)-1;
   oval(u,v,5,4,ink);oval(u,v-1,4,3,'#476382');r(u-2,v-4,5,2,'#b7c7b2')
  }
  for(let j=0;j<5;j++){
   const dir=j-2,L=6+pick(size),z=x+dir*4;
   for(let k=0;k<L;k++){
    const u=z+Math.round(dir*.18*k),v=y-k;
    r(u-3,v-4,6,5,'#982c52');r(u-2,v-3,4,4,col);r(u-2,v-3,1,4,'#ffb97d');
    if(k===L-1)r(u-2,v-3,4,2,cream);
    if(k===L-5){
     const s=j%2?1:-1;
     r(u-2+s*4,v-3,6,5,'#a43350');r(u-1+s*4,v-2,4,3,col);
     r(u-1+s*6,v-6,4,7,col);r(u-1+s*6,v-6,4,2,cream)
    }
   }
  }
 }
 for(const [a,b,col] of [[8,29,rose],[12,36,gold],[24,38,rose],[27,31,rose],[28,36,gold],[31,35,rose],
  [34,36,rose],[33,34,gold],[36,35,'#fa6972'],[37,40,rose],[39,41,gold],[37,32,gold],[39,33,rose],
  [44,39,rose],[50,45,gold],[55,42,rose],[53,33,gold],[57,39,rose],[61,41,gold],
  [63,33,rose],[66,35,gold],[69,35,rose],[73,33,gold],[74,39,rose],[67,9,rose],[47,22,gold],
  [54,12,rose],[48,15,gold],[70,23,rose],[40,22,rose],[32,14,rose],[27,10,gold]])reef(a,b,13,col);
 // Striped skiffs moored in the channels.
 for(const [x,y,col] of [[73,432,rose],[457,630,gold],[532,379,mint],[680,405,rose],
  [883,173,gold],[769,142,rose],[906,739,mint],[1242,552,rose],[375,63,rose]]){
  oval(x,y,25,6,'#0d3b7190');
  for(let i=-10;i<=10;i++){
   const d=24-Math.floor(i*i*.2);
   r(x-d,y-8+i,d*2,1,ink);
   r(x-d+2,y-8+i,d*2-4,1,i>=5?col:i===4||i===-9?cream:i>=2?'#793742':'#bc6d46')
  }
  for(const s of [-1,1]){
   box(x+s*9-2,y-15,4,9,'#f5b959');r(x+s*9-1,y-14,1,8,cream);
   for(let i=0;i<14;i++)r(x+i-5,y-11+i*s,3,2,'#fdd481');
   box(x+6,y-13+s*13,7,5,'#d9964e')
  }
 }
 // A broken hull in the strand south of the rescue station.
 const wx=759,wy=720;
 block(45,44,5,2);
 oval(wx,wy+4,45,9,'#70393767');
 for(let i=0;i<19;i++){
  const half=45-Math.floor(i*.84);
  r(wx-half,wy+i-18,half*2,1,ink);
  if(i%6!==0)r(wx-half+2,wy+i-18,half*2-4,1,i%6===1?'#f6b975':'#a06144')
 }
 for(let i=0;i<9;i++){
  const u=wx-36+i*9,v=wy-19-pick(10);
  box(u,v,4,wy-v-12,'#865040');r(u,v,2,4,'#ffdf9b')
 }
 for(let j=0;j<32;j++){
  r(wx-j,wy-14-j,6,2,ink);r(wx-j+1,wy-15-j,4,2,'#c58049')
 }
 for(let i=0;i<26;i++)r(wx-27+i,wy-41+Math.floor(i*.3),1,12-i%6,i%8<4?cream:rose);
 for(let i=0;i<7;i++)r(wx+20-i,wy-18+i,5,2,ink);
 // Scatter starfish, shells and pebbles on the quieter beaches.
 for(let i=0;i<3200;i++){
  const x=pick(w),y=pick(h),k=y*w+x,d=shore[k];
  if(y<490||d<6||d>37||path[k]>0)continue;
  if(i%3===0){
   for(let j=0;j<5;j++)for(let n=0;n<5;n++){
    const angle=j*Math.PI*.4;
    r(x+Math.sin(angle)*n,y+Math.cos(angle)*n,2,2,'#ed6a47')
   }
   r(x-1,y-1,3,2,'#ffb845')
  }else{
   oval(x,y,3,2,'#e2a56b');oval(x,y-1,3,2,cream);r(x,y-2,1,3,'#fcbe95')
  }
 }
 // The launch ramp sits just below the passenger ferry.
 for(let j=0;j<5;j++)box(74,266+j*4,28,4,j%2?'#b87448':'#dc9d5c');
 for(const [x,y] of [[580,198],[695,232],[933,187],[938,315],[980,412]]){
  for(let j=0;j<5;j++){
   box(x-13,y+j*5,26,4,'#94786e','#694d57');
   r(x-13,y+j*5,26,2,'#fee7bb');r(x-9+j*4,y+j*5,1,4,'#ae7364')
  }
 }
 // Stalls with scalloped canopies and baskets of fresh food.
 function stall(a,b,col){
  const x=px(a),y=py(b);block(a-1,b-1,3,2);
  oval(x,y+1,25,5,'#51434366');
  box(x-19,y-25,38,21,wood);
  r(x-16,y-24,32,14,'#592f46');
  for(let j=0;j<5;j++)for(let i=0;i<4;i++)box(x-19+j*8-i,y-35+i*3,8,4,j%2?cream:col);
  for(let j=0;j<5;j++)box(x-23+j*9,y-23,8,5,j%2?cream:col);
  box(x-23,y-10,46,10,'#c2703a');r(x-22,y-9,44,2,'#ffda81');
  for(let j=0;j<7;j++){
   r(x-20+j*6,y-8,1,8,wood);
   oval(x-18+j*6,y-13,3,3,[rose,gold,'#cbe956'][j%3]);
   r(x-18+j*6,y-16,2,1,cream)
  }
 }
 stall(10,23,rose);stall(24,23,mint);
 function bunting(a,b,v){
  const x=px(a),X=px(b),y=py(v)-38;
  for(const i of [x,X]){box(i-2,y-4,4,42,wood);r(i-2,y,1,36,gold);box(i-3,y-7,6,5,gold)}
  const cord=i=>y+Math.round(Math.sin(Math.PI*(i-x)/(X-x))*7);
  for(let i=x;i<X;i++)r(i,cord(i),1,2,ink);
  for(let i=x+6,j=0;i<X-6;i+=13,j++){
   for(let s=0;s<6;s++)r(i-5+s,cord(i)+s*2,11-s*2,2,[rose,cream,mint,gold][j%4])
  }
  block(a,v);block(b,v)
 }

 // Shell plaza. A scallop in beaten gold and a fountain on a mosaic dais.
 const fx=328,fy=355;block(19,21,3,2);
 for(const [a,b,o,col] of [[35,19,0,'#8c4641'],[33,18,-3,cream],[31,15,-4,'#4d7797'],[27,13,-5,'#15507d'],[25,11,-5,'#40d9df'],[21,9,-6,'#77feea']])oval(fx,fy+o,a,b,col);
 box(fx-9,fy-19,18,14,'#427a99');r(fx-7,fy-19,5,14,'#c4e7e5');
 oval(fx,fy-17,18,7,ink);oval(fx,fy-19,18,6,'#ffcf65');oval(fx,fy-20,16,4,'#44dde2');
 for(let pass=0;pass<2;pass++)for(let i=-3;i<=3;i++){
  const angle=i*.35;
  for(let j=23;j>=0;j--){
   const x=fx+Math.round(Math.sin(angle)*j),y=fy-21-Math.round(Math.cos(angle)*j);
   const rad=Math.round(.17*j);
   if(!pass)r(x-rad-2,y-3,rad*2+5,7,'#943d38');
   else{
    r(x-rad,y-2,rad*2+1,5,i%2?'#f9943c':gold);
    r(x-rad,y-1,rad,3,i%2?gold:cream)
   }
  }
 }
 oval(fx,fy-24,7,6,ink);oval(fx,fy-24,6,5,'#6cbdef');oval(fx,fy-25,5,4,'#cefff6');oval(fx-2,fy-27,2,2,cream);
 // Carefully placed trees leave the walking lanes and all interaction spots clear.
 function palm(a,b,mini=false){
  const x=px(a),y=py(b),lean=pick(2)?1:-1,n=mini?5:8;
  block(a,b);oval(x,y,13,4,'#2b595c66');
  for(let j=0;j<n;j++){
   const u=x+Math.round(j*j*.12)*lean,v=y-j*4;
   box(u-3,v-5,7,5,'#b96937');r(u-2,v-5,4,3,'#f3b556')
  }
  const u=x+Math.round(n*n*.12)*lean,v=y-n*4;
  for(const dir of [-1,1])for(const [dx,dy,curve,col,lit] of [
   [12,-13,7,'#195c4e','#40a052'],[22,-3,8,'#238453','#8fcf42'],
   [20,11,10,'#238a54','#a9e75e'],[10,18,6,'#196457','#7cc73c']
  ]){
   for(let j=0;j<dx;j++){
    const f=j/dx,A=u+dir*j,B=v+Math.round(dy*f-curve*4*f*(1-f)),L=Math.max(1,Math.round(9*Math.sin(f*Math.PI)**.6)-(j%6===5?3:0));
    r(A,B-2,1,L+4,'#144549');r(A,B-1,1,L+1,col);r(A,B,1,2,lit)
   }
  }
  for(const i of [-1,0,1]){oval(u+5*i,v+5+Math.abs(i)*2,4,4,'#79372a');oval(u+5*i,v+4+Math.abs(i)*2,3,3,gold)}
 }
 for(const [a,b] of [[10,14],[10,26],[14,26],[24,28],[26,36],[14,35],[9,34],[17,37],[22,37],[27,8],[16,9],
  [31,12],[10,9],[29,23],[39,21],[46,15],[43,8],[35,39],[35,41],[51,43],[53,38],[59,35],[72,39],[66,42],
  [5,7],[13,42],[39,46],[76,12],[51,9],[53,50]])palm(a,b);
 for(const [a,b] of [[16,6],[18,6],[23,7],[24,6],[26,9],[8,14],[18,16],[19,16],[22,16],[30,14],[17,22],[26,20],[28,26],[24,27],[12,30],[10,31],[20,36],
  [33,16],[37,8],[38,7],[42,7],[43,9],[47,11],[44,14],[35,20],[40,21],[44,21],[51,21],
  [56,18],[57,16],[59,12],[62,13],[60,9],[61,7],[64,7],[69,14],[58,26],[62,27],[64,26],[68,23],[68,19],
  [32,28],[29,31],[30,35],[41,28],[44,29],[47,28],[54,29],[52,36],[43,40],[44,42],[62,34],[62,37],[69,31],[73,36],[71,41],[64,42],
  [25,43],[30,4],[78,43]]){
  block(a,b);leaves(c,px(a),py(b),11+pick(5),b*381+a,a>55?1:pick(3));
  for(let j=0;j<9;j++)flower(c,px(a)+pick(26)-13,py(b)-pick(7)+3,j%3)
 }
 for(const [a,b] of [[17,18],[23,18],[28,20],[13,26],[20,33],[30,21],[34,20],[41,16],[47,19],[57,20],[62,19],[68,24],[79,26],[42,35],[49,35],[54,33],[60,33],[63,37],[70,39]]){
  block(a,b);lantern(c,px(a),py(b))
 }
 bunting(9,12,18);bunting(28,32,17);bunting(74,79,24);bunting(47,51,16);
 // Bronze cove arrow and pennants.
 for(const [a,b] of [[9,21],[32,20],[56,23],[75,26]]){
  const x=px(a),y=py(b);
  block(a,b);box(x-2,y-18,4,18,wood);box(x-12,y-24,23,14,wood);r(x-12,y-24,23,2,gold);r(x-8,y-18,12,3,cream);
  for(let k=0;k<6;k++)r(x+2+k,y-22+k,1,11-2*k,cream)
 }
 for(const b of tidalDoors){
  const u=Math.floor(b.w/32),v=Math.floor(b.h/16);
  block(b.x-u,b.y-v,2*u+1,v);tidalFacade(c,b)
 }
 // Keep skerries and slivers of coastline out of the roaming and tap-to-walk grids.
 const seen=new Set(),pending=[[8,19]];
 while(pending.length){
  const [x,y]=pending.pop(),key=x+','+y;
  if(x<0||x>=W||y<0||y>=H||seen.has(key)||blocked.has(key))continue;
  seen.add(key);pending.push([x-1,y],[x+1,y],[x,y+1],[x,y-1])
 }
 for(let a=0;a<W;a++)for(let b=0;b<H;b++)if(!seen.has(a+','+b))block(a,b);
 return {W,H,cv,blocked,decor:[],surf:[]}
}
function paintTide(c,t,cleared,sailing=1){
 const r=pencil(c),ink='#233554',cream='#fff7d8',gold='#ffc447';
 const visible=(x,y,pad=40)=>typeof cameraX==='undefined'||(
  x+pad>=cameraX&&x-pad<=cameraX+surface.width&&y+pad>=cameraY&&y-pad<=cameraY+surface.height);
 if(visible(88,270,95)){
  c.save();c.translate(-1312,-354);c.scale(2,2);drawFerry(c,t);c.restore()
 }
 if(visible(328,338)){
  for(const s of [-1,1])for(let j=0;j<8;j++){
   const f=(j+t/90)%8/8;
   r(328+s*(12+f*12),335+f*f*19,3,4,j%3?'#f5ffff':'#29dbe6')
  }
 }
 // The stranded cutter is listing off the headland until Stormvex is gone.
 const shipX=cleared?1148+Math.round(sailing*(48+25*Math.sin(t/5800))):1148,shipY=355+Math.round(Math.sin(t/520)*2);
 if(visible(shipX,shipY,96)){
  const x=shipX,y=shipY,red=cleared?'#0da9a4':'#dd454b';
  for(let j=0;j<7;j++){
   const a=x-30+2*j+Math.round(Math.sin(j+t/370)*4);
   r(a,y+j*3,60-j*4,2,'#06346077');
   r(a+7,y+j*3,10,1,cleared?'#f8ca6285':'#b7687887')
  }
  c.save();c.translate(x,y);
  if(!cleared)c.transform(1,.085+.03*Math.cos(t/500),0,1,0,0);
  // Two masts with split canvas, signal flags and stay ropes.
  for(const [a,h,span] of [[9,77,30],[-19,61,20]]){
   r(a-2,-h,4,h-7,ink);r(a-1,-h,1,h-9,'#f5ac59');
   for(let i=0;i<12;i++){
    const f=Math.round(Math.sin(t/155+i*.56)*1.5);
    r(a-i-2,-h+f,1,7,red);r(a-i-2,-h+f+3,1,1,cream)
   }
   const H=h-30;
   for(let j=0;j<H;j++){
    const f=j/H,d=Math.round(span*f**.74),cut=cleared?0:j%13===10?Math.floor(d*.55):j%13===11?Math.floor(d*.8):0;
    const col=j<2||j===H-1?ink:j>H-4?'#b07658':j>H-7?red:j>H-12?'#e0b27b':cream;
    const off=Math.round(1.8*Math.sin(j*.16+t/355));
    r(a-d+cut+off,-h+8+j,d-cut,1,col);
    r(a-d+cut+off-1,-h+8+j,2,1,ink);
    if(d>7)r(a-4,-h+8+j,2,1,'#deb887')
   }
   r(a-span-2,-22,span+6,3,ink);r(a-span,-22,span+2,1,gold)
  }
  for(let j=0;j<57;j++){
   const n=Math.round(30*j/56);
   r(11,-75+j,n+1,1,ink);
   if(n>1)r(11,-75+j,n-1,1,j<38||j>47?cream:red)
  }
  r(-34,-21,22,7,ink);r(-33,-20,19,5,'#af5841');
  for(const a of [-32,-26,-20])r(a,-20,4,4,cleared?'#fff499':'#4e4c70');
  for(let i=0;i<17;i++){
   const a=-38+Math.floor(i*.62),b=43-Math.floor(i*1.31);
   r(a-1,-16+i,b-a+2,1,ink);
   if(i>0&&i<15)r(a+1,-16+i,b-a-2,1,i<3?gold:i<9?'#be5c39':i===9?cream:'#7a3346')
  }
  for(let i=-26;i<=24;i+=8){r(i,-12,5,4,ink);r(i+1,-11,3,2,cleared?gold:'#536287')}
  if(cleared||t%920<470){r(6,-81,7,6,cleared?gold:'#ff7363');r(7,-80,5,3,cream)}
  c.restore();
  for(let j=0;j<4;j++)r(x-32+j*17+Math.sin(t/200+j)*5,y+2+j%2,12,2,'#c1ffff')
 }
 // Ren's pink corals pulse in sequence, followed by a curl of foam across the pools.
 for(const [x,y,a,b] of [[535,568,31,35],[535,568,34,36],[535,568,36,35],[616,520,39,33],[616,520,37,32],[1126,379,70,23]]){
  if(!visible(x,y,62))continue;
  const phase=(t+x*21)%3600,glow=phase-(a%4)*100;
  if(glow>0&&glow<580){
   const u=px(a),v=py(b),w=Math.sin(glow*Math.PI/580);
   c.save();c.globalAlpha=w;
   for(let j=-2;j<=2;j++){
    const X=u+j*6,Y=v-11-Math.round(6*Math.sin(j*5+b));
    r(X-4,Y-4,9,9,'#ffa4b078');r(X-1,Y-4,3,9,'#fff4b7');r(X-4,Y-1,9,3,'#fffcec')
   }
   c.restore()
  }
  if((a===34||a===39||a===70)&&phase>830&&phase<1520){
   const p=(phase-830)/690;
   for(let i=-12;i<=12;i++){
    const u=x+i*(a===39?1:2),v=y-8+p*14+Math.sin(i*.7+p*3)*2;
    r(u,v,2,3,'#65e7ef');r(u,v,2,i%3?1:2,cream)
   }
  }
 }
 // Bright shoals cruise in the pools. Ripples and glints pick out each channel.
 for(const [x,y,d] of [[74,377,32],[228,634,24],[361,492,12],[320,422,19],[217,168,14],
  [491,426,23],[530,572,21],[616,521,13],[681,615,12],[739,394,21],[759,329,13],
  [723,184,15],[860,211,24],[891,430,19],[958,262,13],[1039,515,11],[1109,560,8],
  [1247,306,32],[1182,477,21],[911,683,15],[532,691,26],[673,737,11]]){
  if(!visible(x,y,d+12))continue;
  for(let i=0;i<9;i++){
   const a=x+Math.sin(t/540+i)*d*.5+Math.sin(i*37)*d*.44,b=y+Math.cos(i*13)*d;
   r(a,b,3+i%6,1,'#a6ffefaf');r(a+2,b-1,2,1,cream);
   if((i*900+t)%3100<320)r(a+3,b-2,1,4,'#efffff')
  }
  for(let i=0;i<3;i++){
   const q=t/1360+i*.7+y,a=x+Math.sin(q)*d*.68,b=y+Math.cos(q)*d*.53,s=Math.cos(q)>0?1:-1;
   r(a-3,b-1,7,3,'#1a6488');r(a-4*s,b-2,2,5,'#20618e');
   r(a-2,b-1,5,2,i===1?'#ff9a52':'#55bfdd');r(a+2*s,b-1,1,1,cream)
  }
 }
 for(let i=0;i<11;i++){
  const x=(t/45+i*149)%1380-16,y=px([10,21,15,25,32,40,12,28,39,17,35][i])+Math.sin(i*5+t/840)*9;
  if(!visible(x,y,12))continue;
  for(let j=0;j<7;j++){
   const b=y+Math.sin(i+t/174)*j*.76-j*(7-j)*.18;
   for(const a of [x-j,x+j]){r(a,b,2,3,ink);r(a,b-1,2,2,cream)}
  }
  r(x+1,y,3,2,gold)
 }
}
