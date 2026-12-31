'use strict';
// Fernway. Each branch has separate widths for its tread and its riverbank.
// Render on a two-pixel grid so the outline and the walk mask share the same bank.
function buildFernway(){
 const W=98,H=76,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const rnd=prng(120738),pick=n=>Math.floor(rnd()*n),blocked=new Set(),falls=[],motes=[],ripples=[];
 const ink='#15273a',oak='#683840',wood='#af5c39',bark='#da8642',gold='#ffbf58',sun='#fff4b0',moss='#359463',lime='#bde767',mint='#73ffe3';
 const post={x:11,y:23},crossings=[18,40,62,73,84],fernTrees=[];
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const i=Math.round(a*Math.sqrt(1-(j/(b+.35))**2));
   r(x-i,y+j,2*i+1,1,col)
  }
 }
 function line(x,y,u,v,col,s=1){
  const n=Math.max(1,Math.abs(x-u),Math.abs(y-v));
  for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,s,s,col)
 }
 function box(x,y,a,b,col,edge=ink){
  r(x-1,y,a+2,b,edge);r(x,y-1,a,b+2,edge);r(x,y,a,b,col)
 }
 function block(x,y,a,b){
  for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)blocked.add(i+','+j)
 }
 const stride=w/2,bank=new Int16Array(w*h/4).fill(-220),trail=new Int16Array(bank.length).fill(-220);
 const cell=(x,y)=>(x>>1)+(y>>1)*stride;
 function path(radius,width,points){
  for(let j=1;j<points.length;j++){
   const [x1,y1]=points[j-1],[x2,y2]=points[j],a=px(x1),b=py(y1),dx=px(x2)-a,dy=py(y2)-b;
   const dist=dx*dx+dy*dy||1,m=radius+104;
   const left=Math.max(0,Math.min(a,a+dx)-m),right=Math.min(w,Math.max(a,a+dx)+m);
   const top=Math.max(0,Math.min(b,b+dy)-m),bottom=Math.min(h,Math.max(b,b+dy)+m);
   for(let y=top;y<bottom;y+=2)for(let x=left;x<right;x+=2){
    const k=cell(x,y),f=Math.min(1,Math.max(0,((x-a)*dx+(y-b)*dy)/dist));
    const d=Math.sqrt((x-a-f*dx)**2+(y-b-f*dy)**2);
    bank[k]=Math.max(bank[k],radius-d);
    trail[k]=Math.max(trail[k],width-d)
   }
  }
 }
 path(77,23,[[4,40],[20,40],[34,33],[42,33],[56,40],[64,40],[78,33],[93,33]]);
 // The ash walk and its old signal lodge.
 path(53,13,[[10,40],[13,34],[13,29],[8,27],[7,23],[11,23],[12,19],[8,17],[4,21],[4,30],[10,33],[10,40]]);
 path(51,12,[[5,40],[5,46],[8,50],[12,50],[13,45],[12,40]]);
 path(45,7,[[8,50],[6,54],[7,56]]);
 // Amber Falls, mill race and the orchard.
 path(58,14,[[24,38],[23,28],[27,25],[28,16],[34,16],[35,25],[32,29],[33,34]]);
 path(49,8,[[28,16],[25,12],[27,8],[31,8],[34,9],[34,16]]);
 path(56,14,[[24,38],[24,43],[23,49],[23,52],[23,56],[28,61],[32,59],[37,53],[36,43],[32,38],[32,34]]);
 path(38,7,[[23,49],[25,51],[28,51],[34,49]]);
 // The spore ring, reed marsh and healing pools.
 path(53,14,[[46,35],[45,28],[50,24],[48,19],[43,17],[43,12],[46,8],[51,8],[55,10],[57,16],[55,22],[50,24]]);
 path(47,9,[[48,19],[52,17],[55,10]]);
 path(50,11,[[55,22],[58,28],[56,33],[53,39]]);
 path(60,15,[[47,35],[49,39],[48,45],[45,49],[45,55],[46,58],[50,59],[54,52],[58,48],[57,40]]);
 path(47,9,[[46,58],[46,63],[49,67],[53,66],[57,61],[57,55],[54,52]]);
 // A narrow sanctuary on each side of the briar curtain.
 path(61,13,[[66,39],[67,33],[70,28],[67,21],[66,16],[68,11]]);
 path(50,9,[[65,40],[67,44],[64,48],[64,52],[65,54],[68,55],[70,59],[68,64],[65,64]]);
 path(59,14,[[78,33],[80,27],[77,23],[78,16]]);
 path(60,12,[[79,33],[78,40],[80,46],[78,51],[75,54],[75,59],[79,61]]);
 path(57,12,[[92,33],[93,27],[92,23]]);
 path(52,9,[[90,33],[88,40],[88,46],[91,47]]);
 const water=['#112e44','#12364d','#19485a','#165466','#1c6a71','#26838b','#39a298','#78d4ab'];
 const grass=[['#713743','#934731','#ab5a2e','#bd6a38'],['#507043','#70923c','#89a943','#a0ba49'],['#23664e','#328452','#489e58','#5fb85d'],['#19534c','#1c6a56','#238162','#399969']];
 const road=[['#a25a38','#d88746','#f4ac5b','#ffc576'],['#a46438','#d69b54','#eab667','#f4ca77'],['#98643f','#c0874e','#dca661','#ecc77b'],['#77634d','#a3845a','#bf9e66','#dabc79']];
 const rock=['#152837','#24394a','#374852','#4f5d57','#728464'];
 const rgb=col=>(255<<24)|(parseInt(col.slice(5),16)<<16)|(parseInt(col.slice(3,5),16)<<8)|parseInt(col.slice(1,3),16);
 const turf=grass.map(a=>a.map(rgb)),track=road.map(a=>a.map(rgb)),basalt=rock.map(rgb),river=water.map(rgb),edge=rgb(ink);
 const im=c.createImageData(w,h),pixels=new Uint32Array(im.data.buffer);
 const zone=(x,y)=>x+Math.sin(y*.027)*26<305?0:x+Math.sin(y*.017)*45<565?1:x+Math.sin(y*.012)*55<1000?2:3;
 // Factor each wave into separate row and column terms, keeping the
 // per-pixel loop free of trigonometry and colour parsing.
 const rows=Array.from({length:h/2},(_,j)=>{
  const y=j*2;
  return [305-Math.sin(y*.027)*26,565-Math.sin(y*.017)*45,1000-Math.sin(y*.012)*55,
   Math.sin(y*.029)*6,Math.sin(y*.031)*5,Math.sin(y*.09)*5,Math.cos(y*.09)*5,
   Math.sin(y*.073)*2,Math.cos(y*.073)*2,Math.sin(y*.032),Math.cos(y*.032),Math.sin(y*.052),Math.cos(y*.052)]
 });
 for(let x=0;x<w;x+=2){
  const gap=Math.min(...crossings.map(a=>Math.abs(x-px(a))));
  const face=Math.sin(x*.117)*2+Math.sin(x*.037)*3;
  const a=Math.cos(x*.018),b0=Math.sin(x*.018),a1=Math.cos(x*.05),b1=Math.sin(x*.05);
  const a2=Math.cos(x*.061),b2=Math.sin(x*.061),a3=Math.cos(x*.035),b3=Math.sin(x*.035),ridge=Math.sin((x>>3)*31)<.3?3:4;
  for(let y=0;y<h;y+=2){
   const z=rows[y>>1],k=cell(x,y),j=y*w+x,p=x<z[0]?0:x<z[1]?1:x<z[2]?2:3,b=turf[p],g=track[p];
   const d=bank[k]=Math.min(bank[k]+face+a*z[5]+b0*z[6]+z[3]+pick(4),gap-17-z[4]-pick(3));
   const v=trail[k]+a1*z[7]+b1*z[8]+pick(4),lump=a2*z[9]+b2*z[10]-a3*z[11]+b3*z[12]+rnd();
   let col;
   if(d>=0){
    if(d<3)col=edge;
    else if(d<7)col=b[3];
    else if(d<12)col=b[0];
    else if(v<0)col=b[lump<-.9?0:lump<.2?1:lump<1.7?2:3];
    else col=g[v<2?0:v<6?1:lump>1.1?3:2];
   }else if(y>=26&&bank[k-13*stride]>=0){
    const f=bank[k-13*stride];
    col=basalt[f<3?0:f<6?1:f<12?2:ridge]
   }else{
    const f=Math.max(d,y>=26?bank[k-13*stride]:d);
    col=river[f>-4?7:f>-7?6:f>-17?5:f>-36?4:f>-62?3:f>-90?2:lump<1?0:1]
   }
   pixels[j]=pixels[j+1]=pixels[j+w]=pixels[j+w+1]=col
  }
 }
 c.putImageData(im,0,0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const d=Math.abs(y-roadY(3,x));
  if(crossings.includes(x)?d>1:bank[cell(px(x),py(y))]<9&&!(x>=4&&x<=93&&d<=1))block(x,y,1,1)
 }
 // Ankle-high grass, leaf litter, stepping stones and floating lilies.
 for(let j=0;j<17800;j++){
  const x=pick(w),y=pick(h-36)+32,k=cell(x,y),d=bank[k],v=trail[k],p=zone(x,y),g=grass[p];
  if(d>8&&v<1){
   const a=2+pick(4);
   r(x-2,y,6,2,g[0]);r(x,y-a,2,a+1,g[3]);r(x+3,y-a+1,2,a-1,g[3]);
   if(!pick(6)){r(x,y-a-1,3,3,[sun,gold,'#ff897a','#c2afff'][pick(4)]);r(x+3,y+1-a,2,2,sun)}
  }else if(d>9&&v>1){
   const a=2+pick(6);
   r(x,y,a,2,road[p][1]);r(x,y,a-1,1,road[p][3])
  }else if(d<-5&&bank[k-13*stride]<-5){
   r(x,y,pick(11)+3,1,pick(3)?'#58cbba45':'#031e3b45');
   if(!pick(33))ripples.push([x,y,pick(1500)]);
   if(!pick(x>650&&x<1000&&y>720?6:80)){
    const s=4+pick(6);
    oval(x,y+2,s,s>>1,ink);oval(x,y,s,s>>1,moss);r(x-s+2,y-2,s,2,lime);r(x,y,s,1,'#1c6a71');
    if(!pick(4)){r(x-3,y-5,6,3,'#fe7d9b');r(x-2,y-7,4,4,'#ffdfc4')}
   }
  }
 }
 // Backwater at the wheel and the wetland pools beside Heron Marsh.
 function pond(a,b,u,v){
  const x=px(a),y=py(b);
  for(let j=-v;j<=v;j++){
   const d=Math.floor(u*Math.sqrt(1-(j/v)**2)+Math.sin(j*.21)*2);
   if(d<4)continue;
   r(x-d-2,y+j,2*d+5,1,ink);r(x-d,y+j,2*d,1,water[6]);
   r(x-d+4,y+j,2*d-8,1,j<-v+9?water[3]:water[4])
  }
  for(let j=0;j<22;j++){
   const m=x-u*.7+pick(u*1.4),n=y-v*.6+pick(v*1.2);
   r(m,n,3+pick(9),1,water[6]);if(!(j%5))ripples.push([m,n,pick(1500)])
  }
  for(let j=b-3;j<=b+3;j++)for(let i=a-3;i<=a+3;i++)if(((i-a)*16/u)**2+((j-b)*16/v)**2<1)block(i,j,1,1)
 }
 pond(30,48,40,29);pond(50,55,39,32);pond(52,62,49,30);
 // Clustered leaves are rendered into reusable canopy stamps.
 const palettes=[
  ['#47293a','#742f2a','#a9442e','#d85b28','#ff903a','#ffce61'],
  ['#30333b','#5c4933','#907337','#bfa132','#edc533','#ffec83'],
  ['#112e3a','#184634','#23663d','#428e3c','#78b747','#badd5a'],
  ['#102739','#123d3b','#15534a','#19745c','#28a667','#75e597'],
  ['#102338','#113945','#134455','#125e62','#1c8072','#3db898']
 ];
 const crowns=palettes.map(colors=>Array.from({length:3},(_,i)=>{
  const stamp=tileCanvas(80,68),s=pencil(stamp.getContext('2d'));
  function tuft(x,y,a,b){
   for(let j=-a;j<=a;j+=2){
    const u=Math.round(Math.sqrt(a*a-j*j))+pick(3);
    s(x-u,y+j,u*2,2,colors[0]);s(x-u+2,y+j,Math.max(0,u*2-4),2,colors[j>a*.6?1:j>0?b:b+1]);
    if(j<0&&u>4)s(x-u+3,y+j,2+pick(u),2,colors[b+2])
   }
   for(let j=0;j<a;j++){
    const u=x+pick(a)-a/2,v=y+pick(a)-a*.9;
    s(u,v,3+pick(3),2,colors[b+1+pick(2)]);s(u-2,v+2,3,2,colors[b])
   }
  }
  for(const [a,b,d] of [[0,14,16],[-19,10,16],[20,8,14],[-21,-4,12],[15,-6,18],[-7,-4,16],[-3,-16,14]])tuft(40+a+pick(4)-2,34+b,d,(b<0?2:1)+pick(2));
  return stamp
 }));
 function crown(x,y,p,s=1){
  c.drawImage(crowns[p][pick(3)],Math.round(x-40*s),Math.round(y-34*s),Math.round(80*s),Math.round(68*s))
 }
 c.imageSmoothingEnabled=false;
 // Distant crowns fill the ravines. Keep the white water at the bridges open.
 for(let y=-10;y<h+50;y+=29)for(let x=-10;x<w+50;x+=39){
  const u=x+pick(20),v=y+pick(12),k=cell(Math.max(0,Math.min(w-1,u)),Math.max(0,Math.min(h-1,v)));
  if(bank[k]<-61&&pick(7))crown(u,v,zone(u,v)>1?4:2,1.15)
 }
 function tree(x,y,p,s){
  fernTrees.push([Math.floor(x/16),Math.floor(y/16),p,s]);
  oval(x,y,Math.round(22*s),Math.round(8*s),'#12213768');
  box(x-7,y-45,14,42,oak);r(x-3,y-42,4,39,wood);
  for(const dir of [-1,1]){
   line(x-2,y-14,x+14*dir,y-3,ink,5);line(x-1,y-15,x+14*dir,y-4,wood,3)
  }
  crown(x,y-34*s-12,p,s)
 }
 for(let y=40;y<h;y+=31)for(let x=20;x<w-10;x+=39){
  const u=x+pick(18),v=y+pick(12),k=cell(u,v);
  if(bank[k]<6||trail[k]>-16||trail[k-20*stride]>-14||trail[k-32*stride]>-12||!pick(8))continue;
  if(u>px(27)&&u<px(34)&&v>py(46)&&v<py(54))continue;
  if(u>px(47)&&u<px(55)&&v>py(51)&&v<py(65))continue;
  if(u>px(63)&&u<px(70)&&v>py(44)&&v<py(55))continue;
  if(u>px(74)&&u<px(81)&&v>py(50)&&v<py(60))continue;
  tree(u,v,Math.min(4,zone(u,v)+(!pick(5)?1:0)),.79+rnd()*.42);
  block(Math.floor(u/16),Math.floor(v/16),1,1)
 }
 function beam(x,y,a,b){
  box(x,y,a,b,oak);r(x+1,y+1,a-2,b-3,wood);
  if(a>b)r(x,y,a,2,bark);else r(x,y,2,b,bark)
 }
 function lamp(x,y){
  box(x-4,y-6,9,13,wood);r(x-3,y-5,7,9,gold);r(x-2,y-4,4,6,sun);
  r(x-6,y-7,13,3,ink);r(x-2,y-10,5,3,ink);r(x-1,y+7,3,4,gold)
 }
 // Cascades have a stepped slate lip, separate streams and a frothy pool.
 function waterfall(a,b,n){
  const x=px(a),y=py(b);
  if(a!==54){
   for(let i=-4;i<=4;i++){
    const u=x+i*6,m=12+pick(10);
    box(u-3,y-m,6,m+10,rock[2]);box(u-3,y-m,6,4,moss);r(u-3,y-m,6,1,lime)
   }
   for(const d of [-1,1])for(let i=0;i<4;i++){
    const u=x+(n+5+pick(8))*d,v=y+7+pick(36);
    oval(u,v,6,5,ink);oval(u,v-1,5,4,rock[3]);r(u-3,v-5,6,2,moss)
   }
  }
  oval(x,y+46,n+7,8,'#43bfb5');oval(x,y+44,n+4,6,'#cafbd9');
  for(let i=-n-4;i<=n+4;i+=5){
   const m=pick(6);
   r(x+i,y-6-m,5,46+m,ink);r(x+i+1,y-5-m,4,40+m,rock[2]);r(x+i,y-6-m,5,4,moss)
  }
  for(let i=-n;i<n;i+=3){
   r(x+i,y-2,3,45,['#278a97','#41cfc4','#77e5d2'][pick(3)]);
   r(x+i,y,2,4+pick(12),'#c7ffe1');r(x+i,y+42-pick(6),3,6,'#d6ffef')
  }
  falls.push([x,y,n])
 }
 for(const [a,b,n] of [[18,29,15],[40,11,16],[40,26,12],[62,22,12],[62,54,13],[73,17,11],[84,26,13],[84,53,14],[31,19,15]])waterfall(a,b,n);
 // Slung cedar decks. The rails follow the same stair-step as the road.
 for(const a of crossings){
  const left=px(a)-50,yAt=x=>a===73?py(35)-(x-px(73))*.5:py(roadY(3,x/16-.5));
  for(let x=left;x<left+100;x+=4){
   const y=yAt(x+2);
   r(x,y-28,4,60,ink);r(x,y+25,4,5,oak);r(x,y-25,4,49,pick(2)?wood:'#c26b3b');
   r(x,y-24,1,48,bark);r(x+3,y-23,1,47,oak);r(x+1,y-21+pick(18),1,15,bark)
  }
  for(const d of [-1,1]){
   for(let x=left;x<=left+100;x++){
    const y=yAt(x)+d*26;
    r(x,y-1,1,4,ink);r(x,y-1,1,2,bark);
    if(!((x-left)%10))r(x,y-10,2,11,oak);
    const z=y-15+Math.sin((x-left)*Math.PI/100)*6;
    r(x,z,1,3,ink);r(x,z,1,1,gold)
   }
   for(const x of [left,left+100]){
    const y=yAt(x)+d*26;
    beam(x-3,y-22,7,28);r(x-4,y-15,9,3,gold);r(x-4,y-11,9,2,gold);lamp(x,y-29)
   }
  }
 }
 // Reed beds and the spring boardwalk.
 for(const [a,b] of [[49,57],[51,56],[55,58],[48,61],[49,63],[54,63],[57,60],[45,65],[52,69],[22,53],[31,48],[38,53]]){
  for(let i=0;i<24;i++){
   const x=px(a)+pick(48)-24,y=py(b)+pick(26)-13,n=6+pick(11);
   if(trail[cell(x,y)]>-11)continue;
   r(x-3,y,7,2,ink);r(x,y-n,1,n,moss);r(x+2,y-7,2,7,lime);
   if(!pick(3)){box(x-1,y-n-5,3,7,wood);r(x-1,y-n-5,2,1,gold)}
  }
 }
 for(const [a,b] of [[45,51],[57,59]]){
  const x=px(a),y=py(b);
  for(let i=-4;i<=4;i++){
   const u=x+(a===45?-1:1)*i,v=y+i*6;
   box(u-17,v,34,5,wood);r(u-16,v+1,32,1,bark);
   for(const d of [-1,1])r(u+13*d,v+2,2,2,ink)
  }
  for(const d of [-1,1])for(const e of [-1,1])beam(x+18*d-2,y+24*e-8,5,13)
 }
 // Mill, gatehouse and forest ranger's lodge.
 let wheel;
 function lodge(a,b,roof,mill=false){
  const x=px(a),y=py(b);
  block(a-2,b-3,5,4);
  oval(x,y,49,10,'#11233366');box(x-35,y-41,71,38,oak);
  for(let j=-35;j<-4;j+=6)r(x-34,y+j,69,5,j%4===1?bark:wood);
  for(const d of [-1,1]){
   beam(x+d*32-3,y-42,6,40);
   const u=x+d*21;
   box(u-6,y-26,13,13,ink);r(u-5,y-25,11,11,gold);r(u-4,y-24,9,7,sun);
   r(u-1,y-26,2,13,oak);r(u-6,y-20,13,2,oak);beam(u-8,y-12,17,3)
  }
  box(x-10,y-28,21,27,ink);box(x-7,y-26,15,24,oak);r(x-4,y-23,9,7,mint);r(x+4,y-10,2,2,gold);
  beam(x-14,y-4,29,4);beam(x-17,y+1,35,4);
  box(x+16,y-79,11,34,rock[2]);box(x+14,y-81,15,5,rock[4]);
  for(let i=0;i<6;i++){
   const u=x-27-3*i,v=y-72+i*6;
   box(u,v,55+6*i,8,ink);
   for(let j=1;j<53+6*i;j+=8){
    r(u+j,v,7,7,roof[pick(2)]);r(u+j,v,7,2,roof[2]);r(u+j+1,v+6,5,2,roof[1])
   }
  }
  beam(x-32,y-76,65,5);
  for(let i=0;i<19;i++)r(x-2-i,y-57+i,5+2*i,1,oak);
  for(const d of [-1,1]){
   line(x-1,y-60,x+d*24-1,y-37,ink,5);line(x-1,y-60,x+d*24-1,y-37,bark,3)
  }
  lamp(x,y-43);
  if(mill){
   wheel=[x+50,y-12];
   oval(x+50,y-12,28,28,ink);oval(x+50,y-12,25,25,bark);oval(x+50,y-12,21,21,oak);oval(x+50,y-12,19,19,'#203642');
   block(a+2,b-2,3,3)
  }
 }
 lodge(6,35,['#993531','#bb4433','#e8733b']);
 lodge(27,48,['#94333b','#ad4038','#ef7942'],true);
 lodge(52,35,['#134159','#155969','#209184']);
 lodge(89,29,['#1f574f','#27825b','#70b858']);
 function arch(a,b,d){
  const x=px(a),y=py(b);
  for(const s of [-1,1]){
   beam(x+24*s-4,y-52,9,56);lamp(x+24*s,y-37);
   for(let i=0;i<3;i++)r(x+24*s-5,y-i*4,11,2,gold)
  }
  beam(x-34,y-57,69,7);beam(x-21,y-62,43,5);box(x-13,y-57,27,14,oak);
  r(x-8,y-51,17,3,sun);
  for(let j=0;j<6;j++)r(x+d*(9-j),y-51-j,2,3+j*2,sun)
 }
 arch(4,40,-1);arch(93,33,1);
 // Moss-trimmed ash rail and amber apiary.
 for(const [a,b,len] of [[7,28,3],[7,48,2],[10,43,4],[20,32,2],[29,29,2],[46,39,2],[55,43,2],[89,36,4]]){
  const x=px(a),y=py(b);
  for(let d=0;d<2;d++)beam(x,y-10+d*6,len*16,3);
  for(let j=0;j<=len;j++){
   beam(x+j*16-2,y-13,5,16);r(x+j*16-2,y-13,5,2,gold)
  }
 }
 for(const [a,b] of [[29,13],[30,13],[31,12],[11,19],[12,19]]){
  const x=px(a),y=py(b);
  beam(x-7,y-5,14,5);
  for(let j=0;j<4;j++)box(x-7+j,y-10-4*j,15-j*2,4,j%2?gold:bark,oak);
  r(x-2,y-11,5,6,ink);r(x-1,y-21,2,2,sun);
  block(a,b,1,1)
 }
 // The chart pinned to the old ash walk.
 const X=px(post.x),Y=py(post.y);
 beam(X-2,Y-20,5,19);box(X-15,Y-31,31,20,oak);r(X-15,Y-31,31,2,bark);
 box(X-10,Y-26,21,12,sun);line(X-9,Y-25,X,Y-18,wood);line(X,Y-18,X+9,Y-25,wood);box(X-2,Y-21,5,4,'#f23843');
 // The old watch tower and the flooded root cellar.
 function tower(a,b,ruin){
  const x=px(a),y=py(b),height=ruin?34:69;
  block(a-1,b-1,3,2);oval(x,y,34,9,'#11233370');
  box(x-22,y-height,45,height,ink);
  for(let j=0;j<height;j+=8)for(let i=-21;i<21;i+=14){
   const u=x+i+(j%16===0?3:0);
   box(u,y-j-7,12,6,rock[2+pick(2)]);r(u,y-j-7,11,1,rock[4]);
   if(!pick(5))r(u+1,y-j-6,5,5,moss)
  }
  oval(x,y-17,10,10,ink);r(x-10,y-17,21,18,ink);
  for(const d of [-1,1])lamp(x+17*d,y-18);
  if(!ruin){
   for(let i=0;i<3;i++){
    const u=x-14+14*i;
    box(u-3,y-58,7,15,ink);r(u-2,y-57,5,12,mint)
   }
   for(let i=0;i<30;i++)r(x-i,y-height-30+i,2*i+1,2,i%5===0?lime:i%5===4?ink:moss);
   lamp(x,y-height-33)
  }
  for(let i=0;i<18;i++){
   const u=x+pick(54)-27,v=y-height;
   r(u,v,3,5+pick(19),moss);r(u,v-2,4,5,lime)
  }
 }
 tower(68,9,false);tower(65,62,true);tower(91,45,false);
 function fungi(a,b,s,cap,flash){
  const x=px(a),y=py(b),t=y-s;
  oval(x,y,s,6,'#0c283960');box(x-5,t,11,s,'#dfbe89');r(x-3,t,4,s,sun);
  oval(x,t,s,8,ink);oval(x,t,s-2,6,'#ffcb8b');
  for(let i=-s+2;i<s;i+=4)r(x+i,t,2,4,oak);
  for(let j=-s;j<=s;j++){
   const n=Math.round(Math.sqrt(s*s-j*j)*.8);
   r(x+j,t-n-4,1,n+4,ink);r(x+j,t-n-2,1,n,cap);r(x+j,t-n-1,1,Math.min(n,3),flash)
  }
  for(let i=0;i<6;i++)oval(x-s*.6+pick(s*1.2),t-3-pick(s*.43),2+pick(3),2,sun);
  block(a,b,1,1)
 }
 for(const [a,b,s] of [[53,8,27],[57,9,21],[58,11,14],[55,13,20],[51,12,16],[48,12,21],[58,30,21],[51,62,28],[76,20,21],[81,42,19]]){
  fungi(a,b,s,a%2?'#b63848':'#8b4a9f',a%2?'#ff6655':'#ef8add')
 }
 // Ancient glowwood. Buttress roots, lantern sap and hanging air plants.
 function ancient(a,b,p){
  const x=px(a),y=py(b),birch=a===48,cedar=a===68,willow=a===32;
  block(a-2,b-2,5,3);oval(x,y,58,13,'#10233e77');
  if(!cedar)for(const d of a===79?[1]:[-1,1]){
   line(x-9,y-53,x+d*52-9,y-103,ink,20);
   line(x-7,y-53,x+d*52-7,y-103,oak,14);
   line(x-5,y-53,x+d*52-5,y-103,wood,5)
  }
  for(let k=-25;k<=25;k+=4){
   const m=pick(3);
   r(x+k,y-116,5,113,ink);r(x+k+1,y-112,4,105,[oak,wood,'#7e4944'][m]);
   if(!pick(3))r(x+k,y-100,2,72,moss)
  }
  if(birch){
   for(const d of [-1,1])line(x-5,y-53,x+d*52-5,y-103,'#e3e2b6',10);
   box(x-24,y-112,50,106,'#abc5a2');r(x-20,y-112,34,105,'#f3ebc7');
   for(let j=0;j<17;j++)r(x+(j%2?13:-24),y-100+j*5,6+pick(9),1+pick(3),ink)
  }
  for(const d of [-1,1])for(let j=0;j<3;j++){
   const u=x+d*(18+11*j),v=y+7-6*j;
   line(x+d*(5+5*j)-6,y-34-j*6,u-6,v-9,ink,12);line(x+d*(5+5*j)-4,y-35-j*6,u-5,v-9,birch?rock[4]:wood,9);
   line(x+d*(5+5*j)-4,y-35-j*6,u-4,v-8,birch?sun:j===2?moss:bark,3);
   line(u-2,v-5,u+d*14-2,v-3,oak,5)
  }
  oval(x,y-31,13,21,ink);oval(x,y-31,10,18,'#1b8c81');oval(x,y-31,7,14,mint);oval(x,y-33,3,8,sun);
  const glow=c.createRadialGradient(x,y-31,4,x,y-31,36);
  glow.addColorStop(0,'#7affe766');glow.addColorStop(1,'#7affe700');c.fillStyle=glow;c.fillRect(x-36,y-67,73,73);
  if(cedar){
   for(let level=0;level<5;level++){
    const v=y-61-level*19,d=56-level*8;
    for(let j=-d;j<=d;j+=2){
     const z=v+Math.floor(15*Math.abs(j)/d)+pick(5),u=z-62+Math.round(43*Math.abs(j)/d);
     r(x+j,u,2,z-u,ink);r(x+j,u+2,2,z-u-7,palettes[3][pick(3)+1]);r(x+j,u+3,2,6+pick(7),moss);
     if(!pick(4)){r(x+j,z-9,2,4,lime);motes.push([x+j,z,pick(3900)])}
    }
   }
   return
  }
  for(let j=0;j<(willow?57:21);j++){
   const u=x+(a===79?pick(98)-32:pick(144)-72),v=y-104+pick(willow?85:53);
   r(u,y-129,willow?3:1,v-y+129,moss);
   for(let i=0;i<6;i++)r(u-2+pick(4),v-i*6,3,5,i?moss:mint);
   motes.push([u,v,pick(3900)])
  }
  const side=a===79?36:willow?6:0;
  const clusters=a===79?[[-13,-109,1.0],[20,-92,1.2],[-3,-137,1.16],[-33,-81,1]]:
   willow?[[-35,-104,1],[41,-108,1.18],[3,-129,1.4],[0,-91,1.1]]:
   birch?[[-44,-118,1.02],[46,-112,1.08],[1,-152,1.35],[-4,-117,1.21]]:
   [[-52,-114,1.23],[49,-117,1.32],[0,-148,1.51],[3,-98,1.34]];
  for(const [u,v,s] of clusters)crown(x+u+side,y+v,p,s)
  if(willow)for(let j=0;j<23;j++){
   const u=x+pick(121)-60,v=y-86+pick(29);
   for(let m=0;m<6;m++)r(u,v-m*4,2+pick(4),4,m>1?moss:lime)
  }
 }
 ancient(32,57,2);ancient(48,17,3);ancient(68,53,3);
 ancient(78,14,3);ancient(79,59,4);ancient(91,21,3);
 // The healing spring, standing stones and the short cascade between them.
 {
  const x=px(54),y=py(50);
  block(52,48,5,3);oval(x,y,49,22,ink);oval(x,y-2,46,21,'#279993');oval(x,y-3,40,17,'#7cebd6');
  for(let j=0;j<21;j++){
   const u=x+Math.sin(j*.3)*46,v=y+Math.cos(j*.3)*20;
   oval(u,v,9,6,ink);oval(u,v-2,8,5,rock[3]);oval(u,v-4,7,3,rock[4])
  }
  for(let i=-2;i<=2;i++){
   const u=x+i*15,n=54-12*Math.abs(i);
   box(u-7,y-14-n,14,n,rock[3]);r(u-4,y-14-n,5,n,rock[4]);box(u-8,y-16-n,16,6,moss);r(u-7,y-16-n,13,2,lime)
  }
  waterfall(54,47,10);lamp(x-27,y-41);lamp(x+27,y-41)
 }
 for(let i=0;i<310;i++){
  const x=pick(w),y=pick(h);
  if(bank[cell(x,y)]>-25)motes.push([x,y,pick(3900)])
 }
 // Seal any one-tile pockets left between the riverbank and the trunks.
 const open=[[6,40]],seen=new Set(['6,40']);
 for(const [a,b] of open)for(const [x,y] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
  if(x<0||y<0||x>=W||y>=H)continue;
  const k=x+','+y;
  if(!blocked.has(k)&&!seen.has(k)){seen.add(k);open.push([x,y])}
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!seen.has(x+','+y))block(x,y,1,1);
 return {i:3,W,H,cv,blocked,post,bank,trail,stride,crossings,fernTrees,decor:[],surf:[],glints:[],vents:[],falls,motes,wheel,ripples}
}
function paintFernway(c,t){
 const r=pencil(c),visible=(x,y,m)=>x+m>=cameraX&&x-m<=cameraX+surface.width&&y+m>=cameraY&&y-m<=cameraY+surface.height;
 for(const [x,y,n] of world.falls){
  if(!visible(x,y,53))continue;
  for(let j=0;j<22;j++){
   const f=(j*.61+t/610)%1;
   r(x+(j*17)%(2*n)-n,y+f*38,2,5,j%3?'#aaf9df':'#effffa');
   r(x+(j*3)%(n*2+8)-n-4,y+45-49*f*(1-f),2,2,'#f1fff6')
  }
 }
 for(const [x,y,k] of world.ripples)if(visible(x,y,18)){
  const f=(t/2150+k/1500)%1;
  r(x-8*f,y,1+Math.round(14*f),1,f>.65?'#77e4cf6a':'#b1f7dc')
 }
 for(const [x,y,k] of world.motes)if(visible(x,y,42)){
  const f=(t/3900+k/3900)%1,u=x+10*Math.sin(k+f*5),v=y+f*28;
  if(x<490){
   r(u,v,3,2,'#fa7a35');r(u+1,v-1,2,1,'#ffd363')
  }else if(f<.78){
   if(f<.6){r(u-3,v-1,8,4,'#ceff6044');r(u-1,v-3,4,8,'#ceff6044')}
   r(u,v,2,2,f<.6?'#fcffbc':'#c1ef7c')
  }
 }
 const [x,y]=world.wheel;
 if(visible(x,y,36)){
  for(let j=0;j<10;j++){
   const a=(progress.roads.fern?.clear?t/2400:0)+j*Math.PI/5,dx=Math.sin(a),dy=Math.cos(a);
   for(let i=4;i<27;i+=2)r(x+i*dx-2,y+i*dy-2,4,4,'#bd7344');
   r(x+dx*27-3,y+dy*27-3,6,6,'#592f36');r(x+dx*27-3,y+dy*27-3,5,4,'#ffc976')
  }
  r(x-5,y-5,11,11,'#251e33');r(x-3,y-3,7,7,'#ffc976')
 }
}
