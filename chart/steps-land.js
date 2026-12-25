'use strict';
// Route 02. Carve the rock, lagoons and walking grid together, then keep only
// the finished pixel art, collision tiles and a few moving sea features.
function buildCoralSteps(){
 const W=96,H=60,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const rand=prng(2793601),pick=n=>Math.floor(rand()*n),blocked=new Set(),foam=[],falls=[];
 const ink='#26304d',copper='#a55047',dark='#68455b',wood='#935036',sun='#ffd25d',pearl='#fff9d9',teal='#138f93',pink='#f44e71';
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const i=Math.round(a*Math.sqrt(1-(j/(b+.34))**2));
   r(x-i,y+j,i*2+1,1,col)
  }
 }
 function box(x,y,a,b,col,edge=ink){
  r(x-1,y,a+2,b,edge);r(x,y-1,a,b+2,edge);r(x,y,a,b,col)
 }
 function line(x,y,u,v,col,s=1){
  const len=Math.max(1,Math.ceil(Math.max(Math.abs(u-x),Math.abs(v-y))));
  for(let j=0;j<=len;j++)r(x+j*(u-x)/len,y+j*(v-y)/len,s,s,col)
 }
 function block(a,b,width=1,height=1){
  for(let i=a;i<a+width;i++)for(let j=b;j<b+height;j++)blocked.add(i+','+j)
 }
 const land=new Int16Array(w*h).fill(-127),path=new Int16Array(w*h).fill(-127);
 function shelf(X,Y,A,B,cut=false){
  const x=px(X),y=px(Y),a=16*A,b=16*B,L=cut?17:96;
  for(let j=Math.max(0,Math.floor(y-b-L));j<=Math.min(h-1,y+b+L);j++){
   const dy=(j-y)/b;
   for(let i=Math.max(0,Math.floor(x-a-L));i<=Math.min(w-1,x+a+L);i++){
    const dx=(i-x)/a;
    const d=Math.round((1-Math.sqrt(dx*dx+dy*dy))*Math.min(a,b)),k=j*w+i;
    land[k]=cut?Math.min(land[k],-d):Math.max(land[k],d)
   }
  }
 }
 for(const e of [
  // Mooring, twin pillars and the shell beds.
  [10.2,29,6.1,6],[9.5,21,5,9.6],[10.5,14,5.6,4.5],[9,34,5.2,5.7],[8.8,41,6.2,6.3],
  // The court sits on a spur of the high island, split by the upper ravine.
  [25.8,29,5.4,5.5],[29.3,23,6.2,7.8],[29,14,6.8,5.8],[38,13,7.4,5],[42,20,5.6,8],
  [38,24,9.5,6.3],[43,24,5.6,4.7],[26.3,36,4.2,8.1],[26.6,43,6,4.7],[35,38,8.9,5.4],
  [42.2,34,6,7.4],[36,29,4.2,8],
  // The two shrines and the last pass across the reef.
  [58.1,15,5.6,6.1],[58.8,21.6,4.7,7.4],[56.8,25,5.3,4.5],[59.8,29,5.1,6],
  [59,35,4.3,5],[58.7,41.3,5.8,5.7],[73.4,15,6.5,6.5],[74,23,5,9.4],[73.9,30,6.1,6.7],
  [74,36.4,5.1,6.7],[74.2,42.2,5.4,4.4],[88,28.2,4.7,6.9],[88,36.3,3.9,7.6],[88.7,43,5.3,4.6]
 ])shelf(...e);
 for(const e of [[9.6,20.2,1.45,2.8],[9,38.3,1.6,2],[32.98,19.5,2,2.85],[34.7,30.9,2.6,2.3],
  [41.8,33.4,2.1,2.15],[58.4,19.3,1.51,2.4],[74,23.7,1.84,2.74],[74.2,36.1,1.27,1.85]])shelf(...e,true);
 // Low reef heads at the edge of deep water. These never become walking tiles.
 const rocks=[[2,15],[16,8],[17.9,20.2],[18.2,40],[3,48],[13,50],[21,11],[21,22],[33,5],[38,6],[48.6,11],[50.2,17],
  [50.5,34],[48.3,42],[41,48],[36,46],[30,51],[20,45],[63.7,8],[67.4,16],[66.7,38],[68,49],[78,49],
  [81.4,42.1],[82.1,18],[85,10],[91,16],[94,35],[92,51],[55,50],[10,6],[52,7],[72,5],[22,35],[2,23]];
 for(const [a,b] of rocks)shelf(a,b,1+rand()*.65,.85+rand()*.6);
 // Trails meet the same centreline as the rival checkpoints.
 function ribbon(points,size){
  for(let n=1;n<points.length;n++){
   const [x,y]=points[n-1].map(px),[X,Y]=points[n].map(px),dx=X-x,dy=Y-y;
   const len=dx*dx+dy*dy,pad=size+7;
   for(let j=Math.min(y,Y)-pad;j<=Math.max(y,Y)+pad;j++){
    for(let i=Math.min(x,X)-pad;i<=Math.max(x,X)+pad;i++){
     const u=Math.min(1,Math.max(0,((i-x)*dx+(j-y)*dy)/len)),k=j*w+i;
     const a=i-x-u*dx,b=j-y-u*dy;
     path[k]=Math.max(path[k],size-Math.round(Math.sqrt(a*a+b*b)))
    }
   }
  }
 }
 ribbon([[5,30],[24,30],[36,24],[53,24],[65,30],[90,30]],23);
 for(const route of [
  [[9,30],[7,25],[6.5,20],[7,16],[10,14],[12.5,16],[13,21],[12,25],[11,28],[11,30]],
  [[8,30],[6,34],[5,39],[6,42],[8,43],[12,41],[12,36],[11,33],[12,30]],
  [[23,30],[25,26],[26,21],[25,16],[29,13],[33,14],[34,16],[37,15],[40,12],[44,15],[45,21],[43,24]],
  [[30,27],[29,22],[29,17],[29,13]],[[39,24],[37,21],[37,15]],
  [[24,30],[25,34],[24,40],[25,44],[29,42],[31,38],[36,37],[38,33],[38,28],[36,24]],
  [[36,37],[40,39],[44,36],[46,32],[43,29],[41,24]],
  [[55,25],[55,19],[57,13],[61,16],[62,20],[60,24],[59,27]],
  [[57,26],[57,34],[55,39],[56,40],[58,43],[61,42],[62,38],[61,34],[62,29]],
  [[71,30],[71,24],[70.5,19],[73,12],[77,16],[77,22],[77,26],[76,30]],
  [[71,30],[71,36],[72,40],[74,44],[77,40],[77,35],[76,30]],
  [[86,30],[86,27],[89,25],[91,28],[90,30]],
  [[86,30],[87,34],[86,39],[87,43],[90,43],[91,41],[90,37],[90,33],[88,30]]
 ])ribbon(route,12);

 const image=c.createImageData(w,h),pixels=new Uint32Array(image.data.buffer);
 const P=[
  '12366f','124785','125ca4','0e75bb','0898c1','11b6c6','2cd1c4','6de3cf','a0f4df','ecfff5',
  '283451','47496a','755b75','ab746f','d99974','ebbc8f','fff0be','ffdf9f','ffefbc','f9d297',
  '33816a','4ba965','6cc95d','81d261','96d765',
  'c1846c','e1ad83','ffda9d','f8cc8f','ffe8b5','fff3c9'
 ].map(s=>parseInt('ff'+s.slice(4)+s.slice(2,4)+s.slice(0,2),16));
 const waves=Float32Array.from({length:w},(_,i)=>Math.sin(i*.08)*2+1.1*Math.cos(i*.33)+1.7*Math.cos(i*.145));
 const cliff=17;
 function paintRow(y){
  for(let x=0;x<w;x++){
   const k=y*w+x,d=land[k],z=y<cliff?-127:land[k-w*cliff],jitter=waves[x]+waves[y]*.6;
   const p=path[k],a=(x+4*Math.floor(y/9))%21,b=y%9;
   let color;
   if(d<0&&z<0){
    const L=Math.max(d,z-2)+jitter;
    color=L< -83?0:L< -61?1:L< -45?2:L< -32?3:L< -21?4:L< -12?5:L< -7?6:L< -3?7:L< -1?8:9
   }else if(d<0){
    // Scalloped columns recessed behind the pale outcrop.
    const j=(x+Math.floor(x/53)*7)%19;
    color=z<2?10:z<4||d> -4?11:j===0||j===18?12:j===1?15:j<6?14:j<13?13:12;
    if(z>7&&d>-9&&color>12)color++;
   }else if(d<8){
    color=d<2?10:d<4?13:d<5?15:d<7?16:17
   }else if(p>=-3){
    color=p<0?p===-1?15:25:p<3?26:p<5?30:b===0||a===0?26:b===1||a===1?30:27+(Math.floor(x/21)+Math.floor(y/9)*7)%3
   }else{
    const edge=d+jitter*.6;
    color=edge<12?19:edge<17||y>640?17+(x%7===0&&b===2?2:0):edge<19?20:edge<23?21:22+((x>>3)*3+(y>>3)*5+(x>>2))%7%3
   }
   pixels[k]=P[color]
  }
 }
 for(let j=0;j<h;j++)paintRow(j);
 c.putImageData(image,0,0);
 for(let j=0;j<24000;j++){
  const x=pick(w),y=pick(h),k=x+y*w,d=land[k],z=land[k-w*cliff];
  if(d<-6&&z<-4){
   const n=pick(15)+2;
   r(x,y,n,pick(2)+1,j%2?'#7aeed747':'#194c864d');
   if(j%10===0){r(x-2,y,8,1,'#c9ffff9a');r(x+1,y-1,5,1,'#92edff93')}
   if(j%39===0&&y>150&&y<760)foam.push([x,y,pick(70)])
  }else if(d>12&&path[k]<-7){
   if(d>22&&y<640){
    r(x-1,y,5,2,'#4dab65');r(x,y-2,1,3,'#b5ed64');r(x+2,y-1,1,2,'#d3ee73')
   }else{
    r(x,y,pick(4)+1,1,'#d8a56e');r(x,y-1,2,1,pearl)
   }
  }
 }
 const islands=[[3,16],[21,48],[52,64],[68,80],[84,93]];
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const k=px(j)*w+px(i);
  // Exclude offshore skerries as well as the visible water.
  if(land[k]<8||!islands.some(([a,b])=>i>=a&&i<=b)||j<8||j>47||
   rocks.some(([u,v])=>Math.abs(i-u)<1.65&&Math.abs(j-v)<1.45))block(i,j)
 }
 // The bridges use narrow gold rails so a standing Seeker stays fully visible.
 function bridge(a,b,j){
  const x=16*a,X=16*(b+1),y=px(j),mid=(x+X)/2;
  for(let i=x;i<X;i++){
   const d=(i-mid)/(mid-x),v=y+Math.round(d*d*5)-4,u=Math.round(21*Math.sqrt(Math.max(0,1-d*d*1.4)));
   r(i,v+20,1,34-u,'#18334e70');r(i,v+19,1,30-u,ink);
   r(i,v+19,1,27-u,'#674f6b');r(i,v+19,1,22-u,'#ae7365');r(i,v+39-u,1,4,i%10?'#ffdd94':'#844354');
   for(let m=0;m<6;m++){
    const h=v-23+m*8;
    r(i,h,1,8,'#b67e65');r(i,h,1,7,(i+8*(m%2))%16===0?'#b87a67':'#efc085');r(i,h,1,1,pearl)
   }
   for(const s of [-1,1]){
    const Y=v+s*23;
    r(i,Y-4,1,9,ink);r(i,Y-3,1,6,teal);r(i,Y-3,1,2,pearl);r(i,Y+2,1,1,sun)
   }
  }
  for(let i=x+4;i<X;i+=(X-x-8)/4)for(const s of [-1,1]){
   const v=y+Math.round(((i-mid)/(mid-x))**2*5)-4+s*23;
   box(i-3,v-10,7,15,'#14647a');r(i-2,v-9,2,12,'#33d2be');
   box(i-5,v-13,11,5,'#ba6445');r(i-5,v-13,11,2,sun);
   box(i-2,v-17,5,4,pearl)
  }
  for(let i=a;i<=b;i++)for(let y=j-1;y<=j+1;y++)blocked.delete(i+','+y)
 }
 bridge(15,22,30);bridge(47,53,24);bridge(64,69,30);bridge(79,85,30);
 for(let i=4;i<=91;i++)for(let j=-1;j<=1;j++)blocked.delete(i+','+(stepsY(i)+j));
 function deck(x,y,a,b){
  const u=x+a,v=y+b;
  r(x+3,y+9,a,b,'#17264d85');box(x,y,a,b+5,wood);
  for(let j=x;j<u;j+=8){
   r(j,y,7,b,['#cd7548','#ec9c58','#db8a50'][pick(3)]);r(j,y,1,b,'#ffd582');
   for(let i=0;i<b;i+=12)r(j+pick(4)+2,y+i+1,1,5+pick(5),'#8f3d3c60')
  }
  for(const j of [y,v-4]){box(x,j,a,4,'#a14f43');r(x,j,a,1,sun)}
  for(let i=x+4;i<u;i+=24)for(const j of [y,v]){
   box(i-3,j-9,7,12,wood);r(i-2,j-8,2,9,'#e59657');
   box(i-4,j-11,9,4,'#ffd886');r(i-4,j-10,8,1,pearl);r(i-3,j-4,7,1,sun)
  }
 }
 deck(32,464,80,48);deck(1440,464,64,48);
 for(const a of [2,3,92,93])for(let b=29;b<=31;b++)blocked.delete(a+','+b);
 // Mooring arrows point back to Brinebell and ahead to Moonwake Reef.
 for(const [a,dir] of [[4,-1],[91,1]]){
  const x=px(a),y=py(28);
  block(a,28);box(x-2,y-20,5,24,wood);box(x-14,y-23,29,15,'#8d4139');
  r(x-14,y-23,29,2,sun);r(x-12,y-20,25,11,'#bf653c');r(x-8,y-16,17,3,pearl);
  for(let j=0;j<6;j++)r(x+dir*(3+j),y+j-20,1,11-2*j,pearl)
 }
 // Curled staghorn clusters grow in three shades. Ink every branch before
 // adding the colour so their stems fuse at each fork.
 function coral(x,y,size,hue=0){
  const colors=[['#672a55','#be3266','#ff5b77','#ffb898'],['#512e67','#984fa0','#e979d3','#ffcecb'],['#78334b','#cd493f','#ff7958','#ffe198']][hue];
  const stems=[];
  function branch(a,b,angle,len,d){
   const u=a+Math.sin(angle)*len,v=b-Math.cos(angle)*len;
   stems.push([a,b,u,v,d]);
   if(d===1)return;
   for(const s of [-1,1])branch(u,v,angle*.55+s*(.27+rand()*.57),len*(.62+rand()*.24),d-1)
  }
  for(let i=-1;i<2;i++)branch(x,y-2,i*.99,size*(.26+rand()*.12),size>30?4:3);
  oval(x,y,size*.54,4,'#23375162');
  for(let pass=0;pass<4;pass++){
   for(const [a,b,u,v,d] of stems){
    const radius=Math.max(0,Math.ceil((d+1)*.52)-pass+1);
    if(pass===3&&d>1)continue;
    line(a-radius,b-radius,u-radius,v-radius,colors[pass],radius*2+1)
   }
  }
  for(const d of [-1,1]){
   oval(x+d*5,y-1,7,4,ink);oval(x+d*5,y-2,6,3,'#567493');oval(x+d*5-2,y-3,3,1,'#88d6cb')
  }
 }
 function palm(a,b,dir){
  block(a,b);
  const x=px(a),y=py(b),H=32+pick(10);
  oval(x+2,y,18,4,'#22514a55');
  for(let j=0;j<H;j++){
   const u=x+dir*Math.floor(8*Math.sin(j*1.9/H)),v=y-j;
   r(u-5,v,11,1,ink);r(u-4,v,8,1,j%6?'#914242':dark);
   r(u-3,v,4,1,j%6===0?wood:j%6===1?sun:'#d9863e')
  }
  const X=x+dir*8,Y=y-H;
  for(const [d,k,h] of [[-1,23,-11],[1,21,-12],[-1,29,1],[1,31,6],[-1,23,19],[1,17,21]]){
   for(let j=0;j<=k;j++){
    const f=j/k,u=X+d*j,v=Y+h*f-38*f*(1-f);
    const A=Math.round(7*Math.sin(Math.PI*f)**.75),n=A>2&&j%6===1?3:0;
    r(u,v-A*.5-1,1,2+2*A-n,'#243e54');r(u,v-A*.5,1,2*A-n,'#177262');
    r(u,v-A*.5,1,A,'#3cb668');r(u,v-A*.5,1,2,j<5?'#43a864':'#9cd958')
   }
  }
  for(const d of [-5,3,1]){
   const v=d===1?10:5;
   oval(X+d,Y+v,5,5,ink);oval(X+d,Y+v,4,4,'#cf5831');oval(X+d-1,Y+v-1,3,2,sun)
  }
  for(let j=0;j<7;j++)flower(c,x-11+pick(23),y+pick(6)-4,pick(3))
 }
 for(const [i,[x,y]] of rocks.entries()){
  if(i%4===1)leaves(c,px(x),py(y),13,i*37,1);
  else coral(px(x),py(y),18+pick(25),i%3)
 }
 for(const [a,b,d] of [[6,26,-1],[9,24,1],[14,17,1],[5,15,1],[5,36,-1],[13,37,1],[11,44,1],
  [24,21,-1],[27,16,-1],[31,21,1],[23,27,-1],[27,34,1],[23,42,1],[39,39,-1],[42,37,1],[45,29,1],
  [45,20,1],[38,16,-1],[54,17,-1],[61,15,1],[55,28,-1],[59,35,1],[69,28,-1],[76,17,1],[79,15,1],
  [73,34,1],[71,40,-1],[78,40,1],[88,27,-1],[85,42,-1],[92,45,1]])palm(a,b,d);
 function thicket(a,b,size,color){
  block(a,b);const x=px(a),y=py(b);
  if(size)coral(x,y,size,color);
  else leaves(c,x,y,10+pick(6),a*400+b,pick(3));
  for(let i=0;i<6;i++)flower(c,x+pick(24)-12,y+pick(6)-5,i%3)
 }
 for(const [a,b,s] of [
  [6,23],[10,25],[11,25],[14,20],[14,19],[5,17],[5,27],[15,28,24],[8,28,19],
  [6,32,19],[8,34],[10,35,18],[13,34],[4,41,26],[13,42,24],[6,45,17],
  [21,28],[24,25],[27,25],[27,23],[27,21],[27,19],[24,18,27],[25,12,24],[32,11],[31,16,17],
  [35,12,22],[36,11],[38,10],[44,13,22],[45,16,29],[45,18],[46,21,18],[43,21],[35,21,25],[32,23],
  [23,33,25],[27,32],[28,34,28],[27,36],[23,38,23],[26,40,18],[30,44,22],[32,40,23],[31,36],[33,36],
  [36,35],[37,35],[37,27,23],[40,28,23],[44,28],[39,30],[46,30,22],[46,34,20],[46,36,21],[42,40,21],
  [54,14,24],[60,14,21],[63,17,24],[57,16],[57,22],[59,22,18],[56,27,18],[59,31,17],[62,33,26],
  [56,32,18],[58,36,27],[57,37],[55,37,20],[55,42,21],[60,45,18],
  [71,11,25],[76,10,24],[69,18,29],[74,20],[78,23,26],[78,25],[72,26],[75,27,24],[69,27,19],[77,28],
  [71,33,23],[77,32],[77,34,24],[70,36,23],[78,38],[75,39,19],[74,40],[85,28,23],[89,33,19],[86,35,23],
  [91,37,18],[88,40,22],[90,41],[86,45,25],[91,46,21]
 ])thicket(a,b,s,(a+b)%3);
 // Ridged treads in the limestone, with salt-stained brass corners.
 function stairs(a,b,n=2){
  const x=px(a)-n*8,y=px(b)-10;
  for(let j=0;j<5;j++){
   const v=y+j*5;
   box(x,v,n*16,4,'#d99571','#855264');r(x,v,n*16,2,'#ffdf9e');r(x,v,n*16,1,pearl);
   r(x+4+(j%2)*8,v,1,4,'#ae6952');r(x+n*16-5-(j%2)*8,v,1,4,'#ae6952')
  }
  for(const u of [x-3,x+n*16]){
   box(u,y-2,4,28,teal);r(u,y,1,25,'#82ead1');
   for(const d of [-1,23]){box(u-1,y+d,6,4,'#ac7238');r(u-1,y+d,6,2,sun)}
  }
 }
 for(const p of [[6.6,20],[13,22],[12,37],[25,19],[29,20],[44.7,19],[37,18],[25,35],[38,31],[55,19],[62,19],[57,33],[71,23],[77,23],[77,37],[87,36]])stairs(...p);
 // Nautilus mosaics. Aperture colours pick out the court, shrines and pass.
 function roundel(a,b,R,col){
  const x=px(a),y=px(b);
  for(const [d,v] of [[0,dark],[1,'#f8c877'],[3,pearl],[5,copper],[6,col],[10,ink],[11,col]]){
   oval(x,y,R-d,Math.round((R-d)*.74),v)
  }
  for(let j=0;j<24;j++){
   const f=j*Math.PI/12;
   r(x+(R-8)*Math.cos(f)-1,y+(R-8)*Math.sin(f)*.74-1,3,2,j%3?pearl:sun)
  }
  for(let j=0;j<140;j++){
   const angle=j/12,radius=(R-15)*j/140;
   r(x+Math.cos(angle)*radius-1,y+Math.sin(angle)*radius*.74-1,2,2,j%4?sun:pearl)
  }
 }
 roundel(29,13,39,'#159c94');roundel(57,13,35,'#cb6736');roundel(61,42,35,'#4766a3');
 roundel(62,29,45,'#c75069');roundel(73,12,35,'#3284ad');roundel(10,30,29,'#168698');
 // Remains of the old tide observatory.
 function pillar(x,y,H,width=19){
  const l=x-Math.floor(width/2);
  oval(x,y+2,width,5,'#20446155');
  box(l,y-H,width,H,'#a16b70');r(l,y-H,width-3,H,'#ffc689');
  for(let i=2;i<width-4;i+=5){
   r(l+i,y-H,3,H,'#dc916b');r(l+i,y-H,1,H,'#ffd999')
  }
  for(let j=10;j<H-6;j+=14)r(l,y-j,width,1,'#985055');
  for(const j of [y-7,y-H]){
   box(l-4,j,width+8,6,dark);r(l-3,j,width+6,3,'#f9c481');r(l-3,j,width+6,1,pearl);
   box(l-2,j-3,width+4,3,'#127e86');r(l-2,j-3,width+4,1,'#6fe4c6')
  }
  for(let i=0;i<6;i++)flower(c,l-4+pick(width+8),y+pick(4)-2,i%2)
 }
 function crest(x,y,b){
  for(const [s,k] of [[b+1,ink],[b,sun],[b-2,'#b04a39'],[b-3,'#0d667f']])oval(x,y,s,s,k);
  for(let j=-4;j<=4;j++){
   line(x,y+4,x+j*1.7,y-5+Math.floor(j*j*.3),j%2?pink:'#ffd591',1)
  }
  oval(x,y+4,3,2,pearl)
 }
 for(const d of [-1,1]){
  const a=10+3*d,x=px(a),y=py(12);
  block(a-1,11,3,2);
  pillar(x,y,d<0?41:55,23);
  coral(x,y-(d<0?42:56),d<0?29:34,d<0?1:0)
 }
 const x=px(10),y=py(14);
 box(x-2,y-19,5,20,wood);box(x-15,y-31,31,20,'#aa4d40');box(x-16,y-33,33,4,sun);
 box(x-10,y-26,21,12,pearl);
 line(x-9,y-25,x,y-18,copper);line(x,y-18,x+9,y-25,copper);box(x-2,y-21,5,4,pink);
 function ruin(a,b,w,color){
  const x=px(a),y=py(b);
  for(const d of [-1,1]){
   pillar(x+w*d,y,45,17);block(a+w/16*d,b-1,1,2)
  }
  for(let i=-w-8;i<=w+8;i++){
   const h=Math.round(Math.sqrt(Math.max(0,(w+8)**2-i*i)));
   const f=Math.round(Math.sqrt(Math.max(0,(w-8)**2-i*i)));
   const top=y-42-h;
   r(x+i,top,1,h-f+6,ink);r(x+i,top+1,1,h-f+2,i%11?'#cd805e':'#724656');
   r(x+i,top+1,1,Math.floor((h-f)*.5)+1,i%11?'#ffce86':'#b47652');
   r(x+i,top+2,1,2,pearl);r(x+i,top+5,1,3,color)
  }
  crest(x,y-42-w,11);
  for(const d of [-1,1]){
   for(let j=0;j<6;j++){
    const u=x+(w-2*j)*d,v=y-56-j*2;
    oval(u,v,4,3,'#22695a');r(u,v-2,4,2,'#a6d958');r(u,v,1,5+pick(9),'#327056')
   }
  }
 }
 ruin(29,12,32,teal);ruin(57,12,32,'#d74646');ruin(61,41,32,'#5280af');
 // Two cascades from reliefs carved into the rock above each pool.
 function cascade(a,b,top){
  const x=px(a),y=py(b),u=y-top;
  for(const d of [-1,1]){
   pillar(x+d*22,u+42,34,17);coral(x+d*22,u+5,22,d<0?1:0)
  }
  for(let i=-15;i<=15;i++){
   const f=Math.round(2*Math.cos(i*.59));
   r(x+i,u,1,top,ink);
   if(Math.abs(i)<14)r(x+i,u+6,1,top+f-6,['#12b6d2','#81f8f6','#affcfa','#1be2e7'][pick(4)])
  }
  box(x-29,u,59,6,'#ca7463');r(x-28,u,56,2,pearl);
  box(x-17,u-6,35,6,teal);r(x-15,u-5,31,2,'#88f3cb');crest(x,u-4,8);
  oval(x,y,19,5,'#b5ffea');falls.push([x,u+6,top-6])
 }
 cascade(33,20,51);cascade(74,24,49);
 // The high falls behind the second headland shelter an inlet to the east.
 const waterfallX=px(40),waterfallY=py(20);
 for(let j=0;j<59;j++){
  const d=Math.round(26+j*.29)+Math.floor(j/13)*2,v=waterfallY-63+j;
  r(waterfallX-d-2,v,d*2+5,1,ink);
  r(waterfallX-d,v,d*2,1,'#b67561');
  for(let k=0;k<2*d;k++){
   const m=(k+Math.floor(j/13)*3)%16;
   r(waterfallX-d+k,v,1,1,j%13<2?dark:m<2?'#936269':m<5?'#fbce93':'#d5916a')
  }
 }
 for(const d of [-1,1])leaves(c,waterfallX+d*20,waterfallY-61,12,421+d,1);
 oval(waterfallX,waterfallY+1,45,10,ink);oval(waterfallX,waterfallY-1,43,9,'#1ca4b9');
 oval(waterfallX,waterfallY,38,7,'#3fd0d2');
 cascade(40,20,61);block(38,17,5,4);
 // Shipwreck on the southern sandbar. Frame timbers project above a broken rail.
 const A=px(27),B=py(43);
 block(26,41,3,3);
 for(let i=-26;i<=26;i++){
  const v=B-10+Math.round(i*.29),d=Math.round(17*Math.sqrt(1-(i/26)**2));
  r(A+i,v-d,1,d*2+3,ink);r(A+i,v-d+2,1,d*2-1,wood);
  for(let j=2;j<d*2;j+=6)r(A+i,v-d+j,1,3,i%8?'#dc8850':'#9a4140')
 }
 for(let i=-2;i<=2;i++){
  const u=A+i*10,v=B-10+i*3;
  box(u-2,v-20,4,17,'#b66146');r(u-2,v-20,4,2,sun)
 }
 line(A-17,B-14,A+5,B-67,ink,5);line(A-16,B-13,A+6,B-66,'#f6af68',3);
 for(let i=0;i<28;i++){
  const j=B-65+Math.floor(i*.36)+Math.sin(i/3);
  r(A+7+i,j,1,15-Math.round(i*.46),ink);
  r(A+7+i,j+1,1,13-Math.round(i*.46),i<7?pearl:pink)
 }
 for(let j=0;j<8;j++)r(A+pick(51)-26,B+pick(8)-2,3+pick(7),1,pearl);
 // A compass rose set into the timber arena.
 deck(70*16,41*16,9*16,6*16);
 const X=px(74),Y=px(44);
 for(const [n,col] of [[52,ink],[50,sun],[47,'#c2454b'],[42,pearl],[40,'#126f83'],[31,'#0d546c']])oval(X,Y,n,Math.round(n*.74),col);
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4;
  for(let d=5;d<(i%2?21:35);d++){
   const k=Math.round((35-d)*.18);
   for(let j=-k;j<=k;j++){
    const u=d*Math.cos(a)-j*Math.sin(a),v=d*Math.sin(a)+j*Math.cos(a);
    r(X+u,Y+v*.74,2,2,j<=0?pearl:i%2?'#e28353':sun)
   }
  }
 }
 crest(X,Y,9);
 for(let i=70;i<=78;i++)for(let j=41;j<=46;j++)blocked.delete(i+','+j);
 for(const a of [70,78])for(const b of [41,46]){
  const x=px(a),y=py(b),d=a===70?1:-1;
  block(a,b);box(x-1,y-34,3,36,wood);box(x-2,y-38,5,5,sun);
  for(let i=1;i<24;i++){
   const v=y-32+Math.floor(i/4);
   r(x+d*i,v,1,14-Math.floor(i/2),ink);r(x+d*i,v+1,1,12-Math.floor(i/2),i<8?pearl:b===41?pink:teal)
  }
 }
 // Giant scallop fans along Shell Garden, Starspring and Gull Point.
 function scallop(a,b,col){
  const x=px(a),y=py(b);
  block(a,b);oval(x,y,19,6,'#8150536e');
  for(let j=-3;j<=3;j++){
   const u=x+j*6,v=y-24+j*j;
   oval(u,v,6,7,ink);oval(u,v,5,6,pearl);oval(u,v+2,4,5,col)
  }
  for(let j=0;j<24;j++){
   const k=5+Math.round(j*.8);
   r(x-k,y-j,2*k+1,1,ink);r(x-k+1,y-j,2*k-1,1,col)
  }
  for(let j=-3;j<=3;j++){
   line(x+j,y,x+j*6,y-23+j*j,pearl,2)
  }
  box(x-7,y-2,15,4,'#a95a59');r(x-7,y-2,15,1,sun);
  oval(x,y-5,6,6,'#683c59');oval(x,y-6,5,5,'#ffb4d9');oval(x-1,y-7,4,4,pearl);r(x-2,y-10,3,2,'#fff')
 }
 scallop(8,41,'#ff8891');scallop(90,45,'#5edbcb');scallop(74,11,'#b67adc');
 for(const [x,y] of [[11,39],[8,45],[11,46],[6,44],[7,41],[26,45],[28,46],[33,41],[37,42],[40,41],[56,44],[54,43],[87,45],[90,42],[89,39]]){
  const u=px(x),v=py(y);
  for(let j=0;j<4;j++){
   const a=u+pick(23)-11,b=v-pick(12);
   oval(a,b,4,2,'#cc7d64');oval(a,b-2,3,2,'#fff7b6');r(a-2,b-3,1,3,pink);r(a,b-4,1,4,pink)
  }
 }
 for(const [u,v] of [[6,28],[13,28],[15,32],[23,32],[26,26],[34,27],[36,22],[41,22],[46,26],[53,26],[54,22],
  [57,29],[65,32],[70,32],[78,28],[86,32],[90,28],[6,16],[13,14],[22,41],[42,11],[69,16],[91,42]]){
  block(u,v);lantern(c,px(u),py(v))
 }
 // A handful of glazed waymarks lead around the coast.
 for(const [a,b] of [[13,18],[26,29],[33,25],[40,39],[55,16],[72,15],[88,26]]){
  const x=px(a),y=px(b);
  for(let i=0;i<6;i++){
   const u=x+Math.cos(i*Math.PI/3)*7,v=y+Math.sin(i*Math.PI/3)*4;
   oval(u,v,3,2,'#cf735a');oval(u,v-1,2,1,pearl)
  }
  oval(x,y,3,3,wood);oval(x,y,2,2,sun)
 }
 block(64,41);coral(px(64),py(41),26,0);
 return {i:1,W,H,cv,blocked,surf:[],glints:[],vents:[],falls,post:{x:10,y:14},decor:[],foam}
}

// Keep animated highlights in the camera rectangle, even on long side paths.
function paintCoralSteps(c,t){
 const r=pencil(c),white='#effff2',ink='#263450',gold='#ffd564';
 const visible=(x,y,pad=32)=>typeof cameraX==='undefined'||(
  x+pad>=cameraX&&x-pad<=cameraX+surface.width&&y+pad>=cameraY&&y-pad<=cameraY+surface.height);
 for(const [x,y,k] of world.foam){
  if(!visible(x,y,14))continue;
  const f=Math.sin(k+t/541),v=x+3*f;
  if(f>0){
   r(v,y,5+k%4,1,'#aefff8');r(v+3,y-1,4,1,'#7cebfb');
   if(f>.92){r(v+4,y-2,1,4,white);r(v+2,y-1,5,1,white)}
  }
 }
 for(const [x,y,H] of world.falls){
  if(!visible(x,y,80))continue;
  for(let j=-13;j<=13;j++){
   const u=((t/11+j*j*5+x)%23),h=6+j*j%7;
   for(let i=-1;i<3;i++){
    const a=Math.max(0,u+i*23),b=Math.min(H,u+i*23+h);
    if(b>a)r(x+j,y+a,1,Math.ceil(b-a),j%3?'#72f6ef':white)
   }
  }
  for(let j=0;j<31;j++){
   const f=(t/670+j/31)%1,X=x+((j*17)%31)-15,Y=y+H;
   r(X,Y+Math.cos(j+t/120)*4,3,4,white);r(X,Y-42*f*(1-f),2,2,'#cbfff9')
  }
  for(let j=0;j<3;j++)r(x-15+j*4,y+H+5+j*2,24-j*5,1,white)
 }
 // Shoals follow the eddy in each inlet.
 for(const [u,v,d] of [[9.6,20.6,11],[9,39,11],[34.8,31.5,19],[41.8,34,15],[58.4,20,12],[74,36.5,11],
  [17.9,25,19],[19,34,21],[50,30,20],[66,24,20],[81.8,37,16],[16,47,16],[74,51,18]]){
  const x=px(u),y=px(v);
  if(!visible(x,y,d+20))continue;
  for(let i=0;i<4;i++){
   const f=t/1701+i*.66+y,X=x+Math.sin(f)*d,Y=y+Math.cos(f)*d*.67,s=Math.cos(f)>0?1:-1;
   r(X-5,Y-2,10,5,'#103665');r(X-5*s-1,Y-3,3,7,'#103665');
   r(X-4,Y-1,8,3,i%2?'#ff805a':'#4edcd9');r(X+2*s,Y-1,1,1,white)
  }
 }
 // The Brinebell and Moonwake skiffs bob at opposite moorings.
 for(const [x,y,col] of [[40,448,'#fb6658'],[1496,446,'#24c9c4'],[146,865,'#ffc043'],[1350,351,'#c588e7']]){
  if(!visible(x,y,68))continue;
  const Y=y+Math.sin(t/520+x)*2;
  for(let j=0;j<10;j++)r(x-22+j+Math.sin(t/315+j)*3,Y+j*2,42-2*j,1,j%2?'#54b9d2':'#e3b6939f');
  for(let j=0;j<12;j++){
   r(x-27+j,Y-12+j,55-2*j,1,j===0||j===11?ink:j===1||j===6?gold:j<=5?col:'#8a4646');
   if(j===4)for(let i=-2;i<=2;i++)r(x+i*8-2,Y-9,4,3,white)
  }
  r(x-2,Y-61,5,50,ink);r(x-1,Y-60,2,48,gold);
  for(let i=0;i<16;i++)r(x+i,Y-60+Math.sin(i*.4+t/223)+i*.16,1,8-Math.floor(i*.44),col);
  for(let j=0;j<37;j++)for(const s of [-1,1]){
   const w=Math.round(2+j*(s<0?.56:.4)+Math.sin(j*.09)*3),u=x+(s===1?4:-w-4);
   r(u-1,Y-52+j,w+2,1,ink);r(u,Y-52+j,w,1,j>24&&j<31?col:s<0?white:'#a3f2e3')
  }
  for(let j=0;j<9;j++)r(x-24+6*j,Y+Math.sin(t/310+j)*2,6,1,white)
 }
 for(let i=0;i<8;i++){
  const x=(i*211+t/53)%1576-20,y=px([9,46,22,37,18,35,14,42][i])+11*Math.sin(i+t/1060);
  if(!visible(x,y,10))continue;
  for(let j=0;j<8;j++){
   const v=y+Math.sin(t/187+i)*j*.7-j*(8-j)*.20;
   for(const u of [x-j,x+j]){r(u,v,2,3,ink);r(u,v-1,2,2,white)}
  }
  r(x+1,y,3,2,gold)
 }
}
