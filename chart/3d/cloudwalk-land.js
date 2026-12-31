'use strict';
// Cloudwalk is a survey of six floating shelves. The distance to each surveyed
// line controls both the edge of its turf and the shape of the footpath.
function buildCloudwalk(){
 const W=128,H=94,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {round,floor,sqrt,sin,cos,abs,min,max,PI}=Math,rand=prng(7614718),n=k=>floor(rand()*k);
 const post={x:9,y:28},blocked=new Set(),clouds={lamps:[],flags:[],ropes:[],mist:[],petals:[],water:[],falls:[]};
 const ink='#242344',slate='#465077',metal='#7e91b2',pale='#cedde1',ivory='#fff6d2',white='#fffff9',
  bark='#512f44',wood='#96513a',oak='#c67a45',honey='#efa958',straw='#ffd686',red='#ad3447',coral='#fa6344',
  teal='#12626c',pool='#23acc2',ice='#86f2e6',pine='#1b594c',leaf='#398051',lime='#8fc852',sun='#ffed78';
 // Fill the opaque sky and rock in a single bitmap, then use the canvas
 // for smaller props and translucent shadows.
 const frame=c.createImageData(w,h),pixels=new Uint32Array(frame.data.buffer),palette=new Map();
 function rgba(col){
  if(palette.has(col))return palette.get(col);
  const k=parseInt(col.slice(1),16),v=(0xff000000|((k&255)<<16)|(k&65280)|(k>>16))>>>0;
  palette.set(col,v);return v
 }
 let r=(x,y,a,b,col)=>{
  x=round(x);y=round(y);
  const from=max(0,x),to=min(x+a,w),end=min(y+b,h),v=rgba(col);
  if(to>from)for(let j=max(0,y);j<end;j++)pixels.fill(v,j*w+from,j*w+to)
 };
 const stride=w/2,index=(x,y)=>(x>>1)+(y>>1)*stride;
 const bank=new Int16Array(stride*h/2).fill(-300),tread=new Int16Array(bank.length).fill(-300);
 function path(rad,width,points){
  for(let j=1;j<points.length;j++){
   const [a,b]=points[j-1],[u,v]=points[j],x=px(a),y=py(b),dx=px(u)-x,dy=py(v)-y;
   const inv=1/(dx*dx+dy*dy||1),m=rad+14,endX=min(w,max(x,x+dx)+m),endY=min(h,max(y,y+dy)+m);
   for(let k=max(0,min(y,y+dy)-m)&~1;k<endY;k+=2)for(let i=max(0,min(x,x+dx)-m)&~1;i<endX;i+=2){
    const f=max(0,min(1,((i-x)*dx+(k-y)*dy)*inv)),d=sqrt((x+f*dx-i)**2+(y+f*dy-k)**2),p=index(i,k);
    bank[p]=max(bank[p],rad-d);tread[p]=max(tread[p],width-d)
   }
  }
 }
 const gates=[18,42,66,90,114];
 const bridges=[[9,41],[9,54],[31,37],[26,52],[50,36],[54,51],[79,45],[77,60],[100,42],[102,55]];
 path(74,27,[4,20,36,44,60,68,84,92,108,123].map(a=>[a,roadY(6,a)]));
 // The old harbour and the long pier.
 path(65,17,[[9,47],[9,37],[10,36],[9,28],[6,23]]);
 path(42,8,[[10,36],[5,33],[5,29],[9,28],[13,26]]);
 path(60,15,[[9,47],[9,59],[12,65],[8,71],[6,77]]);
 path(42,9,[[9,59],[5,63],[5,67],[8,71],[13,74]]);
 // Windmill plateau, millrace and first runway.
 path(58,16,[[31,43],[31,34],[34,33],[36,28],[37,23],[32,22],[29,22],[24,15]]);
 path(49,10,[[31,34],[24,31],[23,26],[29,22]]);
 path(66,0,[[28,19],[31,19]]);
 path(60,15,[[26,45],[26,56],[24,57],[24,62],[31,66],[32,72],[34,79]]);
 path(46,10,[[26,57],[33,55],[37,59],[31,66],[25,71],[26,76],[34,79]]);
 // High observatory, hot spring and the survey huts.
 path(64,16,[[50,43],[50,33],[54,26],[49,21],[49,13]]);
 path(72,0,[[52,23],[56,23]]);
 path(48,10,[[49,13],[57,15],[60,20],[60,34],[54,34],[50,33],[46,28],[49,21]]);
 path(66,15,[[54,44],[54,55],[50,56],[49,62],[46,68],[52,71],[58,78]]);
 path(54,12,[[54,55],[60,57],[60,61],[56,64],[52,71],[47,76],[51,81],[58,78]]);
 path(40,9,[[56,64],[61,69],[58,78]]);
 // Updraft, signal isle and the night shift observatory.
 path(62,16,[[79,52],[79,40],[76,33],[74,25],[71,15]]);
 path(52,10,[[79,40],[83,39],[85,30],[84,21],[80,17],[71,15]]);
 path(41,9,[[76,33],[70,30],[70,26],[74,25],[84,21]]);
 path(61,16,[[77,51],[77,64],[72,65],[72,71],[79,72],[86,80]]);
 path(65,0,[[77,69],[81,69]]);
 path(48,9,[[77,64],[84,63],[86,69],[79,72],[77,79],[71,81],[72,71]]);
 // The abandoned aerodrome, crane walk and pilot's rest.
 path(63,17,[[100,51],[100,37],[101,27],[96,23],[96,16]]);
 path(77,0,[[98,23],[105,23]]);
 path(47,11,[[100,37],[108,35],[108,26],[107,16],[103,14],[96,16]]);
 path(42,8,[[100,37],[95,34],[94,29],[101,27]]);
 path(64,16,[[102,50],[102,61],[97,65],[97,71],[99,79]]);
 path(51,10,[[102,61],[108,64],[107,72],[99,79],[95,79]]);
 path(42,9,[[97,71],[102,68],[107,72]]);
 path(61,16,[[120,47],[120,33]]);
 path(45,10,[[120,47],[121,52],[119,58]]);
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j+=2){const d=round(a*sqrt(max(0,1-j*j/b/b)));r(x-d,y+j,2*d+1,2,col)}
 }
 function line(x,y,u,v,col,s=2){
  const d=max(1,round(max(abs(u-x),abs(v-y))));
  for(let i=0;i<=d;i++)r(x+(u-x)*i/d,y+(v-y)*i/d,s,s,col)
 }
 function box(x,y,a,b,k,edge=ink){r(x-2,y-2,a+4,b+4,edge);r(x,y,a,b,k)}
 function wall(x,y,a,b){for(let j=y;j<y+b;j++)for(let i=x;i<x+a;i++)blocked.add(i+','+j)}
 // The cloud sea sits several hundred metres below the walking surface.
 for(let j=0;j<h;j+=8)r(0,j,w,8,['#61b2e2','#65b6e5','#69bbe7','#6ebee8','#72c3ea','#77c8ed'][floor(j*6/h)]);
 function cloud(x,y,size){
  const lobes=Array.from({length:8},(_,i)=>[x+round((i-3.5)*size*.46),y-n(8),n(size/2)+round(size*.4)]);
  for(const [dy,col] of [[11,'#8fd1f2'],[6,'#bde9fb'],[0,'#eefdff']]){
   for(const [u,v,s] of lobes)oval(u,v+dy,s,round(s*.6),col);
   r(x-1.7*size,y+dy,round(3.4*size),6,col)
  }
 }
 for(let i=0;i<168;i++){
  const x=n(w),y=n(h),s=n(37)+15;
  if(n(4)===0){
   for(let j=0;j<4;j++){
    const a=x+n(94)-47,b=y-n(170),width=11+n(25);
    for(let k=b;k<=y;k+=4){
     const d=floor((k-b+12)/(y-b+12)*width*.4)+n(3)+3;
     r(a-d,k,d*2,5,'#5c9ed0');r(a-d,k,d,5,'#96d0e8')
    }
   }
  }
  cloud(x,y,s)
 }
 for(let i=0;i<700;i++)r(n(w),n(h),n(48)+8,2,'#a4d9f2');
 // Clear a cleft between shelves at each crossing. There are no paths
 // crossing underneath a bridge. The planks have their own collision mask.
 const glens=Array.from({length:w},(_,x)=>min(...gates.map(a=>abs(x-px(a))))-38);
 const rock=new Uint8Array(bank.length);
 for(let x=0;x<w;x+=2){
  const ledge=glens[x]+round(4*sin(x*.107)),cuts=bridges.filter(([a])=>abs(x-px(a))<125).map(([,b])=>py(b));
  const mainY=py(roadY(6,(x-8)/16)),lip=min(x-28,w-28-x);
  const base=38+12*sin(.07*x)+9*sin(.025*x)+4*cos(.23*x);
  let depth=0,drop=0;
  for(let y=0;y<h;y+=2){
   const p=index(x,y);
   if(bank[p]<-12&&depth>=drop){rand();continue}
   const rough=4*sin(.11*x+.07*y)+5*sin(.05*x-.06*y)+n(5)-2;
   let d=min(bank[p]+rough,ledge+3*sin(.061*y),lip);
   for(let l=0;l<cuts.length;l++)d=min(d,max(36-abs(y-mainY),abs(y-cuts[l])-35+rough*.5));
   bank[p]=round(d);tread[p]+=round(rough*.38);
   if(d>=0){
    drop=round(base+n(5));depth=0
   }else if(depth<drop){
    depth+=2;rock[p]=round(depth*96/drop)+1
   }
  }
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(bank[index(px(i),py(j))]<9)wall(i,j,1,1);
 const cliffs=['#22274d','#3a3863','#54528a','#716d93','#947c92','#ba9190','#dfac80'];
 const grass=['#236255','#328052','#65ac50','#8ac65a','#a4d568','#c1e175','#d9e88b'];
 const road=['#659548','#a4ba5b','#dfac65','#f2c677','#f7d389','#ffe09b','#ffe8ad'];
 const land=grass.map(rgba),trail=road.map(rgba),stone=cliffs.map(rgba);
 function stamp(x,y,col){
  const p=x+y*w;
  pixels[p]=pixels[p+1]=pixels[p+w]=pixels[p+w+1]=col
 }
 const veins=Array.from({length:w/2},(_,i)=>round(1.2*sin(.42*i)+.8*sin(.93*i)+.55*sin(.143*i)));
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const p=index(x,y),d=bank[p],f=tread[p],rib=veins[x>>1];
  if(d<0){
   const k=rock[p];if(!k)continue;
   const j=k>90?0:k<12?2:max(0,min(6,round(4.2-k/30+rib*.8+(n(9)-4)*.12)));
   stamp(x,y,stone[j]);continue
  }
  const shade=sin(.054*x+.056*y)+cos(.13*x-.07*y)+sin(.031*x+.095*y)+n(8)*.15;
  let color=land[d<3?0:d<6?1:d<10?2:min(6,max(2,round(3.7+shade*.64)))];
  if(f>=-3&&d>4)color=trail[f<0?0:f<2?1:f<5?2:min(6,round(3.5+shade*.47))];
  stamp(x,y,color)
 }
 c.putImageData(frame,0,0);r=pencil(c);
 for(let j=0;j<82000;j++){
  const x=n(w),y=n(h),p=index(x,y),d=bank[p],f=tread[p];
  if(d<0||d>6&&d<10)continue;
  if(d<=6){
   if(bank[p+stride*4]<0&&n(5)===0){
    const a=7+n(26);
    r(x,y,2,a,pine);
    for(let i=0;i<a;i+=5)r(x-n(3),y+i,4,4,i%2?leaf:lime)
   }
  }else if(f<-3){
   const col=n(2)?'#f9f19699':'#338d494d';
   r(x,y,5,2,col);r(x+1,y-2,2,3,col);
   if(n(11)===0){r(x,y-4,2,5,pine);r(x-1,y-5,4,3,[coral,white,sun,'#af69ec'][n(4)])}
  }else if(f>5&&n(8)===0){
   const l=n(6)+2;r(x,y,l,2,'#c28b504c');r(x+1,y+2,l,1,ivory)
  }
 }
 // The upwind side of each island carries a different grove. Broad crowns
 // lean over the drop while the trunk occupies just one tile on the fringe.
 const groves=[
  [pine,'#186b5c','#239260','#67bd5d','#bae277'],
  ['#6d3640','#b7522d','#e88135','#ffc64a','#ffeb81'],
  ['#263c5a','#226379','#208886','#4fc1af','#99f1cd'],
  ['#36335c','#643e87','#9958bf','#d380e3','#ffd1ed'],
  ['#363859','#694167','#aa5166','#df7366','#ffb282'],
  [pine,'#186b5c','#239260','#67bd5d','#bae277']
 ];
 function crown(x,y,a,p){
  oval(x,y,a+2,round(a*.79),ink);
  oval(x,y-1,a,round(a*.72),p[0]);
  for(let k=0;k<4;k++){
   const u=x+(k%2?1:-1)*a*.33,v=y+round(k<2?2:-a*.27);
   oval(u,v,round(a*.63),round(a*.42),p[k<2?1:2])
  }
  for(let i=0;i<19;i++){
   const u=n(a*1.55)-a*.78,v=n(a)-a*.55;
   r(x+u-2,y+v-2,4+n(3),3,v<0?p[n(2)+2]:p[1])
  }
  for(let j=0;j<6;j++)r(x-n(a),y-a*.55+n(5),4,3,p[4])
 }
 const saved=[[4,47,2,3],[13,47,2,3],[36,40,2,3],[75,72,2,3],[120,56,1,3],[120,47,3,3],[10,35,6,6],[9,28,2,3],[6,23,2,3],[6,77,3,3],[12,65,2,2],[29,21,4,6],[37,22,3,2],
  [31,66,4,4],[54,24,4,5],[50,55,4,3],[60,33,2,2],[76,33,4,3],[79,70,4,5],[86,80,3,3],[101,24,7,6],
  [107,16,3,3],[108,35,2,3],[120,32,2,4],[46,68,2,3],[99,79,3,3],[58,78,2,2],[49,13,2,2],
  [24,57,2,2],[34,79,2,3],[83,39,2,2],[71,15,2,2],[96,16,2,3],[72,65,2,2]];
 const trees=[];
 for(let b=8;b<=85;b++)for(let a=2;a<=125;a++){
  const x=px(a),y=py(b),p=index(x,y),d=bank[p];
  if(d<7||d>28||tread[p]>-12||n(5)>1||abs(b-roadY(6,a))<2)continue;
  if(saved.some(([u,v,i,j])=>abs(a-u)<=i&&abs(b-v)<=j))continue;
  if(bridges.some(([u,v])=>abs(a-u)<3&&abs(b-v)<5)||gates.some(g=>abs(a-g)<4))continue;
  if(trees.some(([u,v])=>abs(a-u)<2&&abs(b-v)<3))continue;
  const palette=groves[gates.filter(g=>g<a).length];
  const large=n(4)!==0;
  if(!large){crown(x,y-4,9,palette);continue}
  trees.push([a,b]);wall(a,b,1,1);
  const size=9+n(7),height=round(size*2.3);
  oval(x,y,13,5,'#19374b55');box(x-3,y-height,6,height,wood);r(x-2,y-height,2,height,oak);
  for(const s of [-1,1]){
   line(x,y-7,x+s*9,y-19,bark,4);
   line(x+1,y-7,x+s*9+1,y-19,oak,2)
  }
  crown(x+9,y-height+8,size-3,palette);crown(x-8,y-height+6,size-2,palette);
  crown(x,y-height-3,size,palette)
 }
 function lamp(x,y,height=28){
  box(x-2,y-height,5,height,wood);r(x-1,y-height,2,height,honey);
  box(x-5,y-height-7,11,11,oak);r(x-4,y-height-6,9,7,sun);r(x-2,y-height-6,4,5,white);
  r(x-8,y-height-10,17,3,ink);r(x-4,y-height-13,9,3,slate);
  clouds.lamps.push([x,y-height-3])
 }
 function flag(x,y,height=36,colour=coral){
  r(x-2,y-height,4,height,ink);r(x-1,y-height,1,height,straw);
  box(x-2,y-height-3,5,4,sun);clouds.flags.push([x,y-height+2,colour])
 }
 function bolt(x,y){r(x-1,y-1,4,4,ink);r(x,y,2,2,pale)}
 function deck(x,y,a,b){
  box(x-a,y-b,2*a,2*b+4,bark);
  for(let k=-b;k<b;k+=8){
   const l=n(3),u=x-a+l;
   r(u,y+k,2*a-l,7,n(4)?oak:wood);r(u,y+k,2*a-l,2,honey);
   for(let i=0;i<a/12;i++)r(x-a+4+n(2*a-18),y+k+4,n(7)+5,1,'#713e3c80');
   for(const j of [-1,1])bolt(x+j*(a-5),y+k+3)
  }
 }
 // Chain suspension spans. The hand ropes sway in the wind above the fixed ties.
 function span(a,b,vertical){
  const x=px(a),y=py(b),p=vertical?25:28;
  for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++){
   const u=vertical?a+k:a+j,v=vertical?b+j:roadY(6,u)+k;
   blocked.delete(u+','+v)
  }
  const points=[];
  for(let i=-56;i<=56;i+=8){
   const sag=round(4*(1-i*i/3136));
   const u=vertical?x-2+sag:x+i,v=vertical?y+i:py(roadY(6,a+i/16))+sag-2;
   if(vertical){
    box(u-p,v-4,p*2,8,bark);r(u-p,v-4,p*2,7,n(4)?oak:wood);r(u-p,v-4,p*2,2,straw);
    r(u-p+n(20),v,12+n(14),2,honey)
   }else{
    box(u-4,v-p,8,p*2,bark);r(u-4,v-p,7,p*2,n(4)?oak:wood);r(u-4,v-p,2,p*2,straw);
    r(u,v-p+n(20),2,12+n(14),honey)
   }
   points.push([u,v]);
   for(const j of [-1,1])bolt(vertical?u+j*(p-4):u,vertical?v:v+j*(p-4))
  }
  for(const j of [-1,1]){
   const chain=[];
   for(let k=0;k<points.length;k++){
    const [u,v]=points[k],d=vertical?u+j*(p+2):u,e=vertical?v:v+j*(p+2);
    const height=round(21-9*sin(PI*k/(points.length-1)));
    if(!k||k===points.length-1){
     box(d-3,e-25,7,30,wood);r(d-2,e-24,3,28,honey);box(d-4,e-26,9,5,straw);
     r(d-4,e-18,9,4,ink);bolt(d,e-16)
    }else if(k%3===1){
     line(d,e-height,d,e,ink,3);line(d+1,e-height,d+1,e,honey,1)
    }
    chain.push([d,e-height])
   }
   clouds.ropes.push([x,y,vertical,chain])
  }
 }
 for(const a of gates)span(a,roadY(6,a),false);
 for(const [a,b] of bridges)span(a,b,true);
 function crate(x,y){
  box(x-10,y-20,20,20,wood);box(x-8,y-17,16,15,oak,bark);
  line(x-8,y-4,x+6,y-17,honey,3);line(x-8,y-18,x+6,y-5,honey,3);
  r(x-11,y-21,22,3,straw);r(x-10,y-2,19,2,bark)
 }
 function rose(x,y,radius){
  for(const [d,k] of [[0,ink],[2,honey],[4,wood],[6,teal],[8,slate]])oval(x,y,radius-d,radius-d,k);
  for(let i=0;i<8;i++){
   const a=i*PI/4,s=i%2?radius*.55:radius*.83;
   for(let k=0;k<s;k++){
    const wid=round(4-4*k/s);
    r(x+cos(a)*k-wid,y+sin(a)*k-wid,1+2*wid,1+2*wid,i===6?coral:i%2?honey:ivory)
   }
  }
  box(x-3,y-3,7,7,sun)
 }
 function sign(a,b,dir){
  const x=px(a),y=py(b)-14;
  box(x-3,y-27,7,30,wood);r(x-2,y-27,2,30,honey);
  box(x-16,y-30,33,18,oak);r(x-16,y-30,33,3,straw);
  if(dir){
   r(x-9,y-22,19,3,ivory);
   for(let i=0;i<6;i++)r(x+dir*(9-i)-1,y-21-i,3,2*i+1,ivory)
  }else{
   box(x-9,y-28,19,15,ivory,bark);r(x-6,y-24,12,2,oak);r(x-6,y-20,7,2,oak);r(x+4,y-19,5,5,coral)
  }
 }
 function mill(a,b){
  const x=px(a),y=py(b)-19;
  wall(a-2,b-5,5,5);oval(x,y,49,11,'#19374b55');
  for(let k=0;k<76;k+=2){
   const d=34-floor(k/6);
   r(x-d-2,y-k,2*d+4,2,ink);r(x-d,y-k,2*d,2,k%13===0?pale:ivory);
   r(x+d-15,y-k,15,2,k%14===0?metal:pale);r(x-d+3,y-k,5,2,white)
  }
  box(x-12,y-27,24,27,wood);r(x-8,y-25,5,25,oak);r(x-1,y-25,2,25,bark);
  bolt(x+6,y-11);
  for(const d of [-1,1])box(x+d*19-4,y-41,9,14,teal);
  box(x-33,y-55,66,6,wood);r(x-33,y-55,67,2,honey);
  for(let k=0;k<33;k+=2){
   const d=36-round(k*.87);
   r(x-d-2,y-69-k,2*d+4,3,ink);r(x-d,y-68-k,2*d,2,k%8?red:bark);
   r(x-d,y-68-k,d+6,2,k%8?coral:red)
  }
  box(x-4,y-111,9,10,honey);flag(x,y-110,20);
  clouds.mill=[x,y-66];
  for(const d of [-1,1]){box(x+d*35-7,y-5,16,7,wood);oval(x+d*35,y-8,11,5,leaf);
   for(let k=0;k<6;k++)r(x+d*35+n(16)-9,y-10-n(6),4,4,n(2)?white:coral)}
 }
 function pond(x,y,a,b,spring=false){
  for(const [d,k] of [[10,leaf],[7,bark],[5,metal],[2,pale],[0,teal],[-4,pool],[-9,'#53d8ce']])oval(x,y,a+d,b+d,k);
  for(let j=0;j<34;j++){
   const ang=PI*j/17,u=x+cos(ang)*(a+3),v=y+sin(ang)*(b+3),s=n(4)+4;
   oval(u,v,s+1,s,slate);oval(u,v-2,s,s-1,metal);r(u-s+1,v-s,s+1,2,pale)
  }
  for(let j=0;j<15;j++)r(x-a*.6+n(a),y-.6*b+n(b),n(8)+4,2,ice);
  if(spring)clouds.mist.push([x,y]);
  clouds.water.push([x,y,a,b])
 }
 function dome(a,b,type){
  const x=px(a),y=py(b)-21,light=type===1?ice:'#f8caef',glass=type===1?pool:'#935fca',tint=type===1?teal:'#563481';
  wall(a-3,b-5,7,5);
  oval(x,y,74,12,'#19374b66');
  for(const s of [-1,1]){
   const u=x+48*s;
   box(u-11,y-43,23,42,slate);r(u-9,y-41,14,40,metal);
   for(let j=0;j<4;j++)box(u-12,y-12*j-6,25,4,pale);
   box(u-7,y-52,15,7,tint);r(u-6,y-50,12,3,light);
   line(u,y-54,x+s*32,y-75,ink,4)
  }
  for(const [d,k] of [[45,ink],[42,slate],[39,tint],[34,glass]])oval(x,y-46,d,d,k);
  for(let i=-2;i<=2;i++){
   for(let k=0;k<41;k++){
    const d=round(i*18*sqrt(1-k*k/1681));
    r(x+d-2,y-46-k,5,2,slate);r(x+d-1,y-46-k,2,2,pale)
   }
  }
  for(let i=0;i<12;i++){
   r(x-28+i,y-58-i,3,4,light);r(x+3+i,y-60-i,2,3,light)
  }
  box(x-42,y-48,84,48,metal);
  box(x-46,y-51,92,6,pale);r(x-43,y-48,86,3,white);
  box(x-45,y-8,90,8,slate);r(x-43,y-8,86,2,pale);
  for(const s of [-1,1]){
   box(x+s*29-10,y-37,20,22,tint);
   for(let j=0;j<3;j++)r(x+s*29-8,y-34+j*6,16,3,j===2?glass:light);
   r(x+s*29-10,y-41,20,3,white);
   for(let j=0;j<7;j++)r(x+s*(32+j*3),y-6-j*7,5,6,n(2)?pine:leaf)
  }
  box(x-14,y-37,28,38,pale);box(x-10,y-28,20,28,tint);
  r(x-8,y-26,16,5,light);r(x-1,y-27,2,27,ink);
  for(let j=0;j<type;j++)r(x-2-(type-1)*4+j*8,y-36,4,6,tint);
  box(x-9,y-91,18,7,slate);lamp(x,y-91,12);
  if(type===1){
   // A lens on a brass, three-section barrel.
   line(x-24,y-81,x-52,y-98,ink,17);
   line(x-22,y-80,x-50,y-97,metal,12);
   line(x-21,y-80,x-49,y-97,pale,4);
   for(let j=0;j<3;j++){
    const u=x-22-j*12,v=y-83-j*7;
    line(u,v+15,u+7,v+1,ink,5);line(u+1,v+15,u+8,v+1,honey,3)
   }
   box(x-54,y-102,10,18,ink);r(x-52,y-100,7,14,light);r(x-51,y-99,4,8,white)
  }else{
   // The sister station carries a directional radio dish.
   line(x+19,y-60,x+31,y-84,ink,9);line(x+21,y-60,x+33,y-84,honey,4);
   for(let j=0;j<=42;j++){
    const d=round(16*sin(j*PI/42));
    r(x+13+j,y-112+j,4,d+4,ink);r(x+13+j,y-110+j,3,d,slate)
   }
   line(x+15,y-110,x+55,y-70,ink,6);line(x+16,y-109,x+56,y-69,pale,3);
   line(x+34,y-90,x+55,y-109,ink,4);line(x+35,y-89,x+56,y-108,honey);
   box(x+53,y-112,7,7,light)
  }
  for(const s of [-1,1]){bolt(x+39*s,y-4);r(x+s*57,y-16,2,8,honey)}
 }
 function launch(a,b,side){
  const x=px(a),y=py(b);
  deck(x,y,57,40);rose(x,y,23);
  for(const s of [-1,1]){
   flag(x+s*52,y-31,38,s===side?coral:pool);lamp(x+s*52,y+33,17);
   for(let k=-3;k<=3;k++)r(x+s*32+side*(5-abs(k)*3),y+3*k,5,3,ivory)
  }
  const u=x+side*25,v=y-38;
  // Folded training glider, with two sail panels and exposed cross-braces.
  for(let k=-22;k<=22;k++){
   const d=round(27-abs(k)*.9);
   r(u-19,v+k,7+d,3,ink);r(u-17,v+k,3+d,2,k<0?honey:coral);
   if(abs(k)>8&&abs(k)<13)r(u-16,v+k,d,2,ivory)
  }
  line(u+12,v,u-19,v-22,ink);line(u+12,v,u-19,v+22,ink);
  box(u-20,v-2,38,5,ivory);box(u+7,v-3,10,7,pool)
 }
 function board(){
  const x=px(10),y=py(36)-17;
  wall(7,33,7,3);
  deck(x,y-1,78,24);
  for(const s of [-1,1]){
   const u=x+s*45;
   box(u-4,y-65,9,73,wood);r(u-3,y-63,3,71,honey);bolt(u,y);
   flag(u,y-62,19,s===1?pool:coral)
  }
  box(x-51,y-58,103,51,oak);box(x-47,y-54,95,43,teal);
  r(x-45,y-51,91,37,ink);r(x-44,y-40,89,2,metal);
  // Departure board. An amber row with missing destinations.
  for(let j=0;j<4;j++){
   const v=y-48+9*j+(j===0?0:3),col=j===2?honey:j===0?ice:ivory;
   for(let k=0;k<18;k++){
    if(k===3||k===11||k>5&&j===2&&k<16)continue;
    r(x-42+4*k,v,3,5,col);r(x-41+4*k,v+n(3),2,2,ink)
   }
   r(x+32,v,9,4,j===2?coral:ice)
  }
  box(x-58,y-65,117,7,red);r(x-58,y-65,117,3,coral);
  for(let j=-4;j<=4;j++)r(x-3+12*j,y-65,6,7,ivory);
  crate(x-63,y+9);lamp(x+67,y+9,39)
 }
 function tower(a,b,height,canopy){
  const x=px(a),y=py(b)-18;
  wall(a-1,b-3,3,3);oval(x,y,41,10,'#2536584d');
  for(let k=0;k<height;k+=18){
   line(x-17,y-k,x+17,y-k-18,ink,6);line(x-16,y-k,x+18,y-k-18,oak,3);
   line(x+17,y-k,x-17,y-k-18,ink,6);line(x+18,y-k,x-16,y-k-18,honey,3)
  }
  for(const d of [-1,1]){
   box(x+19*d-3,y-height,6,height+4,wood);r(x+19*d-2,y-height,2,height+4,honey);
   box(x+19*d-6,y-8,12,12,slate);bolt(x+19*d,y-4)
  }
  const v=y-height;
  box(x-28,v-6,56,10,oak);r(x-28,v-6,56,3,straw);
  if(canopy){
   box(x-22,v-40,44,32,ivory);box(x-22,v-34,44,18,teal);
   for(let j=-1;j<=1;j++){r(x+j*14-5,v-32,10,13,pool);r(x+j*14-5,v-32,4,10,ice)}
   for(let k=0;k<23;k+=2){
    const d=31-k;r(x-d-2,v-42-k,2*d+4,3,ink);r(x-d,v-41-k,2*d,2,k%8?red:bark);
    r(x-d,v-41-k,d+4,2,k%8?coral:red)
   }
   flag(x,v-63,28);lamp(x+24,y,35)
  }else{
   box(x-7,v-17,14,10,metal);lamp(x,v-17,19);
   for(let i=0;i<10;i++)r(x+24+n(7),v+n(24),4,6,leaf)
  }
 }
 function aerodrome(){
  const x=px(101),y=py(27);
  deck(x,y-52,103,88);
  for(let i=-2;i<=2;i++){
   r(x+28*i,y-133,15,6,ivory);r(x+28*i,y+23,15,6,ivory)
  }
  for(const s of [-1,1]){
   const u=x+s*92;
   lamp(u,y+28,32);tower(101+s*5,25,54,false);
   line(u,y-128,u,y+14,ink,4);line(u,y-128,u,y+14,honey);
   for(let j=0;j<7;j++){
    box(u-4,y+10-j*22,8,8,metal);
    r(u-4,y+10-j*22,8,3,pale)
   }
  }
  // Splayed cable stays and an empty cradle for the missing airship.
  for(const s of [-1,1]){
   line(x-78*s,y-103,x-31*s,y-61,ink,4);line(x-78*s,y-103,x-31*s,y-61,metal);
   line(x-78*s,y-107,x-44*s,y-99,ink,4);line(x-78*s,y-107,x-44*s,y-99,metal)
  }
  for(const [d,k] of [[0,ink],[3,metal],[6,slate],[11,ink],[13,teal]])oval(x,y-71,63-d,44-d,k);
  for(let j=0;j<14;j++){
   const a=j*PI/7;
   bolt(x+cos(a)*57,y-71+sin(a)*38)
  }
  rose(x,y-72,26);
  for(let j=0;j<4;j++)crate(x-78+22*(j%2),y-14+floor(j/2)*19);
  for(let i=0;i<35;i++){
   const u=x+(n(2)?1:-1)*(n(24)+78),v=y-133+n(145);
   oval(u,v,6,3,leaf);r(u-2,v-4,4,4,lime)
  }
  flag(x+72,y+17,44,'#9e6ea8')
 }
 function crane(a,b){
  const x=px(a),y=py(b)-20;
  tower(a,b,54,false);
  const u=x+51,v=y-113;
  for(const d of [0,14]){
   line(x-16,y-56+d,u,v+d,ink,7);line(x-15,y-55+d,u,v+1+d,honey,4)
  }
  for(let k=0;k<7;k++){const i=x-15+10*k,j=y-54-9*k;line(i,j,i+4,j+10,ink,4)}
  line(u,v,u,v+64,ink,3);box(u-4,v-3,11,11,oak);box(u-6,v+55,16,10,wood);bolt(u+1,v+60)
 }
 function lookout(a,b){
  const x=px(a),y=py(b);
  deck(x,y-14,42,32);
  for(const s of [-1,1]){
   flag(x+s*37,y-40,32,s<0?pool:coral);
   box(x+s*37-3,y-13,6,22,wood)
  }
  line(x-37,y-49,x+37,y-49,ink,4);line(x-37,y-49,x+37,y-49,honey);
  rose(x,y-21,14)
 }
 board();mill(29,22);launch(31,66,-1);launch(76,33,1);
 // Twin spillways from the Cloud Well hide the lens station.
 for(const d of [-1,1]){
  const x=px(54)+d*65,y=py(26)-32;
  for(let j=-2;j<=2;j++){
   const u=x+j*7,v=y-74-4*j*j;
   box(u-6,v,11,y-v,slate);r(u-4,v+2,4,y-v-6,metal);
   oval(u,v+3,10,6,pine);oval(u,v,10,4,lime)
  }
  box(x-10,y-79,20,76,teal);
  for(let j=-4;j<5;j++)r(x+j*2,y-78,2,76,[pool,ice,'#53dcca'][abs(j)%3]);
  r(x-10,y-78,20,4,white);
  for(let j=0;j<5;j++)oval(x-13+6*j,y-(j%2)*3,6,3,ice);
  clouds.falls.push([x,y]);
  wall(54+d*4,20,1,5)
 }
 dome(54,26,1);dome(79,72,2);aerodrome();tower(120,33,72,true);
 lookout(107,16);crane(108,35);
 sign(post.x,post.y,0);sign(3,47,-1);sign(124,47,1);
 pond(px(50),py(56)-34,41,24,true);wall(48,53,5,3);
 pond(px(37),py(23)-30,32,19);wall(36,21,3,2);
 pond(px(86)-28,py(80)+19,34,19);wall(83,81,3,2);
 // Small landmarks make the cache names useful even before the survey.
 function tent(a,b,colour){
  const x=px(a),y=py(b)-18;
  wall(a-1,b-2,3,2);
  for(let d=0;d<=38;d+=2){
   const l=floor(d*.66),u=x-l-12,v=y-37+d;
   r(u-2,v,2*l+29,2,ink);r(u,v,2*l+25,2,colour);r(u,v,25,2,red);
   r(u+25,v,2*l,2,straw);r(x+12-l*.6,v,l*1.2,2,ink);
   if(d%12<2)r(u,v,24,2,coral)
  }
  line(x-38,y,x-12,y-38,ivory);line(x+12,y-38,x+38,y,ivory);
  r(x-24,y-39,46,3,ink);flag(x-18,y-38,21,colour);crate(x+34,y)
 }
 function bell(a,b){
  const x=px(a),y=py(b)-15;
  deck(x,y,27,16);
  for(const s of [-1,1]){box(x+s*15-3,y-38,6,42,wood);r(x+15*s-2,y-38,2,42,straw)}
  box(x-23,y-41,46,7,oak);flag(x,y-41,25,pool);
  box(x-7,y-27,14,16,oak);r(x-5,y-29,7,17,sun);box(x-10,y-14,20,4,honey);
  box(x-2,y-7,4,4,straw)
 }
 function ring(a,b,fern){
  const x=px(a),y=py(b)-12;
  for(const s of [-1,1]){
   box(x+s*24-6,y-31,12,35,fern?metal:wood);
   r(x+s*24-4,y-29,4,30,fern?pale:oak);
   box(x+s*24-8,y-6,16,9,fern?slate:oak)
  }
  for(const [rad,col] of [[30,ink],[28,fern?slate:wood],[25,fern?metal:honey],[23,fern?pale:sun]]){
   for(let i=0;i<100;i++){
    const f=i*PI*.01;
    r(x+cos(f)*rad-2,y-28-sin(f)*rad-2,4,4,col)
   }
  }
  if(fern)for(let j=0;j<15;j++){
   const f=PI*j/14,u=x+cos(f)*27,v=y-29-sin(f)*27,h=n(16)+6;
   r(u,v,3,h,pine);r(u-2,v+3,7,6,leaf);r(u,v+9,6,3,lime);r(u-1,v-3,6,4,n(3)?leaf:sun)
  }
  else for(const s of [-1,1])flag(x+s*24,y-26,20,pool)
 }
 function scope(a,b){
  const x=px(a),y=py(b)-20;
  for(const d of [-1,0,1]){
   line(x,y-20,x+18*d,y,ink,5);line(x+1,y-20,x+18*d+1,y,honey,2)
  }
  line(x-16,y-37,x+19,y-18,ink,13);
  line(x-14,y-34,x+19,y-16,metal,8);
  box(x-18,y-38,9,17,teal);r(x-16,y-36,4,12,ice);bolt(x+5,y-20)
 }
 function kite(a,b,colour){
  const x=px(a),y=py(b);
  line(x,y,x-32,y-64,ivory,1);
  for(let j=-17;j<=18;j++){
   const d=round((18-abs(j))*.8);
   r(x-32-d-1,y-64+j,d*2+3,1,ink);
   r(x-32-d,y-64+j,d,1,j<0?colour:ivory);r(x-32,y-64+j,d,1,j<0?ivory:colour)
  }
  for(let j=0;j<3;j++)r(x-29+j*5,y-40+10*j,6,4,colour)
 }
 function windpad(a,b){
  const x=px(a),y=py(b);
  oval(x,y,21,17,'#d39054');oval(x,y,19,15,ivory);oval(x,y,16,12,'#e5ac64');
  for(const d of [-1,1]){
   line(x,y+7*d,x-10,y-5*d,ivory,3);line(x,y+7*d,x+10,y-5*d,ivory,3)
  }
 }
 bell(6,23);rose(px(12),py(65),24);
 deck(px(6),py(77),42,24);crate(px(4),py(77));lamp(px(8),py(77)+9,27);
 for(let j=0;j<15;j++){
  const x=px(6)-42+n(84),y=py(77)+24;
  r(x,y,4,4+n(14),leaf);r(x-2,y-2,6,4,lime)
 }
 kite(24,57,coral);ring(34,79,false);kite(71,15,pool);ring(60,34,true);
 tent(46,68,coral);tent(99,79,pool);scope(58,78);
 bell(96,16);tower(83,39,36,false);
 for(let j=0;j<3;j++)lamp(px(70+j*2),py(64)-j*5,18+j%2*9);
 pond(px(49),py(13)-23,23,13,true);wall(48,11,3,2);
 for(const [a,b] of [[24,15],[37,23],[86,80]]){
  for(let j=0;j<16;j++){
   const f=PI*(.9+j/13),x=px(a)+30*cos(f),y=py(b)+17*sin(f);
   r(x-2,y,4,6,pine);r(x-3,y-2,6,4,n(2)?coral:ivory);r(x-1,y-2,2,3,sun)
  }
 }
 for(const [a,b] of [[5,45],[13,45],[22,44],[34,39],[46,39],[58,44],[70,46],[84,52],[94,51],[108,45],[118,45],[121,56]]){
  if(bank[index(px(a),py(b))]<13)continue;
  const x=px(a),y=py(b)-1;
  flag(x,y,35,a%3?coral:pool);crate(x,y);wall(a,b,1,1)
 }
 for(const [a,b] of [[5,49],[13,49],[22,49],[35,42],[47,44],[59,49],[71,51],[84,56],[95,55],[108,49],[122,50],[119,58]]){
  if(bank[index(px(a),py(b))]<13)continue;
  lamp(px(a),py(b),20);wall(a,b,1,1)
 }
 windpad(36,40);windpad(75,72);
 // Two pre-rendered silhouettes, each composited in one pass so its
 // overlapping parts cast a single even shadow.
 function shadow(kind){
  const canvas=tileCanvas(194,90),paint=pencil(canvas.getContext('2d')),color='#21214f';
  function lobe(x,y,a,b){
   for(let j=-b;j<=b;j+=2){const d=round(a*sqrt(1-j*j/b/b));paint(x-d,y+j,d*2+1,2,color)}
  }
  if(kind==='cloud'){
   lobe(47,44,45,22);lobe(93,35,53,32);lobe(143,50,48,21);lobe(83,53,65,23)
  }else{
   lobe(107,39,78,27);lobe(115,40,76,23);
   for(let j=0;j<28;j+=2){
    paint(7+j,4+j,21,2,color);paint(7+j,72-j,21,2,color)
   }
   paint(22,33,30,13,color);paint(4,37,30,5,color);paint(4,24,4,29,color);
   for(let j=0;j<3;j++)paint(78+23*j,59,4,17,color);
   paint(70,72,69,9,color);paint(77,80,52,5,color);
   paint(62,68,12,11,color);paint(57,62,3,22,color)
  }
  return canvas
 }
 clouds.liner=shadow('liner');clouds.shade=shadow('cloud');
 for(let i=0;i<330;i++)clouds.petals.push([n(w),n(h),n(3)]);
 // Close cliff slivers that have no walkable neighbour.
 const open=[[6,47]],seen=new Set(['6,47']);
 for(const [a,b] of open)for(const [x,y] of [[a-1,b],[a+1,b],[a,b-1],[a,b+1]]){
  if(x<0||y<0||x>=W||y>=H)continue;
  const k=x+','+y;
  if(!blocked.has(k)&&!seen.has(k)){seen.add(k);open.push([x,y])}
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!seen.has(i+','+j))wall(i,j,1,1);
 return {i:6,W,H,cv,blocked,post,bank,tread,stride,gates,bridges,rock,trees,roadY:x=>roadY(6,x),decor:[],surf:[],glints:[],vents:[],falls:[],clouds}
}
function drawCloudwalkLand(c,t){
 const sky=world.clouds,r=pencil(c),{sin,cos,round,floor,PI}=Math;
 const phase=progress.roads.cloud?.step||0,wind=phase>=2?1:-1;
 if(reduced)t=1400;
 const left=cameraX-75,right=cameraX+surface.width+75,top=cameraY-75,bottom=cameraY+surface.height+75;
 const visible=(x,y)=>x>=left&&x<=right&&y>=top&&y<=bottom;
 function line(x,y,u,v,k,size){
  const d=Math.max(1,round(Math.max(Math.abs(u-x),Math.abs(v-y))));
  for(let i=0;i<=d;i++)r(x+(u-x)*i/d,y+(v-y)*i/d,size,size,k)
 }
 for(const [x,y,vertical,rope] of sky.ropes){
  if(!visible(x,y))continue;
  let a,b;
  for(let i=0;i<rope.length;i++){
   const k=2.2*sin(t/460+x+y+i*.2)*sin(i*PI/(rope.length-1)),u=rope[i][0]+(vertical?k:0),v=rope[i][1]+(vertical?0:k);
   if(i){line(a-1,b-1,u-1,v-1,'#3d2440',4);line(a,b,u,v,'#f4b758',2)}
   if(i%3===1)r(u-1,v-1,4,4,'#372542');
   a=u;b=v
  }
 }
 for(const [x,y,col] of sky.flags)if(visible(x,y)){
  for(let i=1;i<13;i++){
   const u=x+wind*2*i,v=y+round(i*.23*sin(t/220-i*.45+x)),h=i<7?12:18-i;
   r(u,v-1,2,h+2,'#562746');r(u,v,2,h,i===4||i===5?'#fff3bc':col)
  }
 }
 const [mx,my]=sky.mill;
 if(visible(mx,my)){
  for(let i=0;i<4;i++){
   const a=t/1600*wind+i*PI*.5,u=cos(a),v=sin(a);
   for(let k=12;k<55;k++){
    const x=mx+k*u,y=my+k*v,len=k<15||k>50?0:12;
    line(x,y,x-v*len,y+u*len,'#512d43',4);
   }
   for(let k=17;k<50;k++){
    const x=mx+k*u,y=my+k*v;
    line(x-v*3,y+u*3,x-v*11,y+u*11,k%11<2?'#e6a951':'#fff7d1',2)
   }
   line(mx,my,mx+u*54,my+v*54,'#502c42',4);
   line(mx+1,my+1,mx+u*54+1,my+v*54+1,'#e48c48',2)
  }
  r(mx-6,my-6,15,15,'#382142');r(mx-4,my-4,11,11,'#d6763d');r(mx-2,my-2,6,6,'#ffed75')
 }
 for(const [x,y] of sky.lamps)if(visible(x,y)&&sin(t/480+x)>.1){
  r(x-11,y-6,23,15,'#ffb65233');r(x-6,y-11,13,23,'#ffb65222');r(x-4,y-3,9,7,'#fffcbf')
 }
 for(const [x,y,a,b] of sky.water)if(visible(x,y)){
  for(let i=0;i<10;i++){
   const u=x+cos(i*4.8)*a*.64+sin(t/730+i)*4,v=y+sin(i*5.6)*b*.6;
   r(u-2,v,7,1,'#f0ffff');if(sin(t/410+i)>.6)r(u,v-2,1,5,'#f0ffff')
  }
 }
 for(const [x,y] of sky.falls)if(visible(x,y-36)){
  for(let i=0;i<12;i++){
   const f=(t/890+i*.391)%1,u=x-9+(i*7)%17;
   r(u,y-74+64*f,2,5+i%4,'#f4ffffbc');
   if(f>.6)r(u+wind*(f-.6)*17,y-8-(f-.6)*23,2,2,'#fefefe')
  }
 }
 // The radio and berth lights come back on as their records are recovered.
 if(phase>=6&&visible(px(79),py(72)-125)){
  const x=px(79)+56,y=py(72)-129;
  for(let j=0;j<2;j++){
   const f=(t/1600+j*.5)%1;
   for(let k=0;k<10;k++){
    const a=(k/10-1)*1.44;
    r(x+(8+f*23)*cos(a),y+(8+f*23)*sin(a),3,3,f<.7?'#ffe4ec':'#fff9f580')
   }
  }
 }
 if(phase>=7&&visible(px(101),py(27)-60)){
  for(let j=0;j<7;j++)for(const s of [-1,1]){
   const x=px(101)+s*92,y=py(27)+10-j*22;
   r(x-3,y-3,6,6,'#a4fff1');
   if(reduced||sin(t/310+j)>.3){r(x-7,y-7,14,14,'#bdffff66');r(x-3,y-3,6,6,'#ffffea')}
  }
 }
 if(phase>=8&&visible(px(120),py(33)-70)){
  const f=t/5200%1,x=px(120)+sin(10*f)*13+34*f+24,y=py(33)-138+112*f;
  for(let j=0;j<10;j++){
   const u=x+sin(4*f+j*.08)*j;
   if(j<9)r(u-3,y+j,5,2,j%4?'#ffba3c':'#ffe64e');
   r(u,y+j,1,2,'#fff4a5')
  }
 }
 for(const [x,y] of sky.mist)if(visible(x,y)){
  for(let i=0;i<11;i++){
   const f=(t/2400+i*.271)%1,u=x-25+i*5+wind*f*14+sin(i+t/350)*4,v=y-40*f+cos(i*5.6)*7,s=round(4+5*f);
   r(u-s,v-s*.5,s*2,s,f<.6?'#ffffff70':'#ffffff35');r(u-2,v-s,s,s*2,'#ffffff32')
  }
 }
 // Wind lanes run the full width of the map. Reversal follows the mill.
 const width=world.cv.width+120;
 for(const [ox,y,k] of sky.petals){
  const x=(ox+width+wind*(t*(.031+k*.011)%width))%width-60;
  if(!visible(x,y))continue;
  const v=y+9*sin(x*.017+y);
  if(k===0){
   for(let j=0;j<7;j++)r(x-j*7,v+sin(j*.6)*3,8,1,j<4?'#f5ffff94':'#f5ffff50')
  }else{
   r(x,v,3,2,k===1?'#fff5d3':'#fff582');r(x+1,v+sin(.01*t+y)*2,2,2,k===1?'#fff':'#eb9d51')
  }
 }
 if(reduced)return;
 // Shadows glide over the terrain underneath the Seeker. The missing liner
 // flies through the same cloud lane until the transmission falls silent.
 const shift=(t/95)%680;
 c.save();c.globalAlpha=.074;
 for(let i=-1;i<=1;i++){
  const x=cameraX+shift+i*680,y=cameraY+surface.height*.25+sin(x*.007)*39;
  if(x<left-70||x>right+70)continue;
  c.drawImage(sky.shade,round(x)-96,round(y)-40)
 }
 if(phase>=1&&phase<8){
  const f=(t/17800+.09)%1;
  if(f<.24){
   const u=f/.24,v=cameraY+surface.height*.5-70+u*94;
   const x=cameraX-120+u*(surface.width+240);
   c.globalAlpha=.32;c.drawImage(sky.liner,round(x)-97,round(v)-45)
  }
 }
 c.restore()
}
