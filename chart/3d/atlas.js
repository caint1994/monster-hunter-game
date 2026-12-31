
// ── atlas-art.js ──
'use strict';
// Chart anchors are at the foot of each miniature. Roads run from one
// anchor to the next. Additional coastlines can continue outside the chart.
// Northing is added only once where the original coastal survey is published
// and where its pixel layer is drawn. Existing landmarks retain their positions.
const atlasW=960,atlasNorth=320,atlasH=720+atlasNorth;
const atlasNodes=[
 [136,584],[437,567],[760,586],[825,375],[603,400],
 [380,342],[137,381],[169,156],[431,158],[644,154],[852,151],
 [689,-26],[423,-25],[186,-29],[161,-197],[536,-189]
].map(([x,y])=>({x,y:y+atlasNorth}));
const atlasPaths=[
 [[199,580],[236,561],[258,554],[282,554],[313,565],[353,570],[393,569]],
 [[486,561],[533,552],[572,537],[604,536],[644,550],[677,575],[718,584]],
 [[819,570],[841,544],[841,505],[859,494],[878,437],[878,402],[856,380]],
 [[773,377],[748,367],[737,339],[716,313],[693,344],[680,382],[656,397]],
 [[553,391],[533,364],[527,320],[502,283],[477,310],[454,335],[422,344]],
 [[330,342],[308,333],[287,314],[262,282],[232,315],[213,361],[185,377]],
 [[75,371],[57,344],[63,302],[85,272],[112,257],[155,232],[169,191]],
 [[213,155],[236,146],[259,125],[293,100],[321,137],[349,153],[384,157]],
 [[483,153],[498,135],[512,114],[539,90],[565,116],[581,141],[603,154]],
 [[695,153],[717,146],[731,122],[748,89],[769,118],[783,141],[802,151]],
 [[908,149],[928,127],[928,78],[907,20],[868,-16],[816,-35],[762,-33]],
 [[627,-25],[605,-31],[578,-46],[556,-74],[528,-61],[507,-48],[479,-30]],
 [[376,-26],[351,-37],[327,-57],[305,-88],[279,-74],[256,-51],[238,-39]],
 [[134,-29],[93,-42],[66,-66],[55,-79],[57,-151],[77,-185],[103,-194]],
 [[217,-192],[263,-197],[290,-212],[330,-221],[378,-220],[418,-202],[470,-194]]
].map((p,i)=>[[atlasNodes[i].x,atlasNodes[i].y],...p.map(([x,y])=>[x,y+atlasNorth]),[atlasNodes[i+1].x,atlasNodes[i+1].y]]);
const drawAtlasArt=(()=>{
 const {max,min,round,floor,abs,sin,cos,sqrt,PI}=Math;
 const north=atlasNorth,w=atlasW,h=atlasH-north,A=w/2,B=atlasH/2;
 const survey=atlasNodes.map(({x,y})=>({x,y:y-north}));
 const navy='#17274c',ink='#20203f',nut='#663842',oak='#9b543e',rim='#d68345',saffron='#ffba50',gold='#ffdd73',butter='#fff9b1',
  white='#ffffea',milk='#f1fffa',sky='#a0eeed',mint='#5af4cf',aqua='#2cb7bf',sea='#156695',night='#1a4775',teal='#176071',
  green='#28635a',leaf='#72b452',lime='#c6e971',ice='#9fdffe',coral='#ff7754',red='#ce4350',rose='#f478b1',lavender='#c996fd';
 const wave=[],lights=[],stacks=[],mills=[],clouds=[],embers=[];
 let chart;
 function bake(){
  const cv=tileCanvas(w,atlasH),c=cv.getContext('2d'),page=c.createImageData(w,atlasH),pix=new Uint32Array(page.data.buffer);
  const palette=Object.create(null),rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
  const rand=prng(3156103),n=k=>floor(rand()*k);
  function color(k){
   const v=parseInt(k.slice(1),16);rgba[0]=v>>>16;rgba[1]=v>>>8;rgba[2]=v;rgba[3]=255;return palette[k]=word[0]
  }
  function r(x,y,a,b,k){
   const l=max(0,round(x)),t=max(0,round(y)+north),e=min(w,round(x+a)),f=min(atlasH,round(y+b)+north);
   if(e<=l||f<=t)return;
   const v=palette[k]??color(k);
   for(let j=t;j<f;j++)pix.fill(v,j*w+l,j*w+e)
  }
  function oval(x,y,a,b,k){
   for(let j=-b;j<=b;j++){
    const s=round(a*sqrt(1-(j/(b+.32))**2));r(x-s,y+j,2*s+1,1,k)
   }
  }
  function line(x,y,u,v,k,d=1){
   const len=max(abs(u-x),abs(v-y),1);
   for(let j=0;j<=len;j++)r(x+(u-x)*j/len,y+(v-y)*j/len,d,d,k)
  }
  function stroke(points,k,d=1){
   for(let i=1;i<points.length;i++)line(...points[i-1],...points[i],k,d)
  }
  function dot(x,y,d,k){oval(x,y,d,d,k)}
  function star(x,y,k){r(x-2,y,5,1,k);r(x,y-2,1,5,k)}
  function light(x,y,d,k){lights.push([x,y,d,k])}
  // The two-pixel heightfield retains a crisp shoreline when zoomed in.
  // Blend ridges, terraces and coves with layered, seeded value noise.
  const len=A*B,fields=[112,46,18,7,3].map(f=>{
   const step=Math.ceil(w/f)+2,grid=Float32Array.from({length:step*(Math.ceil(h/f)+2)},()=>rand()*2-1),a=new Float32Array(len);
   for(let j=0;j<B;j++){
    const y=abs(j*2-north)/f,dy=y-floor(y),v=dy*dy*(3-2*dy);
    for(let i=0;i<A;i++){
     const x=i*2/f,k=floor(y)*step+floor(x),dx=x-floor(x),u=dx*dx*(3-2*dx);
     a[j*A+i]=((1-u)*grid[k]+u*grid[k+1])*(1-v)+((1-u)*grid[k+step]+u*grid[k+step+1])*v
    }
   }
   return a
  });
  const [f0,f1,f2,f3,f4]=fields,level=new Float32Array(len).fill(-1000),zone=new Uint8Array(len);
  // Biomes: evergreen, snow, geothermal, marsh, alpine, coral, scrub and twilight.
  function hill(x,y,a,b,biome,peak=min(a,b)){
   y+=north;
   const span=max(2.1,1+105/peak);
   for(let j=max(0,floor((y-b*span)/2));j<min(B,(y+b*span)/2);j++)for(let i=max(0,floor((x-a*span)/2));i<min(A,(x+a*span)/2);i++){
    const k=j*A+i,q=peak*(1-sqrt(((i*2-x)/a)**2+((j*2-y)/b)**2));
    if(q>level[k]){level[k]=q;zone[k]=biome}
   }
  }
  for(const p of [
   [121,561,116,94,0],[65,594,54,52,0],[182,542,76,48,0],[223,592,32,25,0],[173,650,44,35,0],
   [435,549,114,97,0],[372,578,74,54,0],[459,493,48,55,0],[540,505,31,29,0],[515,590,39,26,0],
   [762,568,87,74,5],[699,598,65,33,5],[808,601,75,37,5],[841,569,33,53,5],
   [823,353,106,110,2],[891,300,55,75,2],[882,402,39,54,2],[745,351,65,72,2],
   [611,370,120,124,0],[546,394,87,48,0],[566,312,84,68,0],[679,420,60,67,0],[695,374,58,63,0],
   [401,329,113,88,4],[459,350,88,51,4],[363,370,70,64,4],[326,290,58,78,4],[427,271,60,39,4],
   [140,343,125,118,1],[208,364,83,68,1],[163,258,74,63,1],[81,306,78,63,1],[240,298,61,68,1],
   [167,129,100,60,4],[122,115,67,65,4],[219,101,51,43,4],[52,157,35,23,4],
   [426,142,111,84,6],[462,100,87,72,6],[393,155,87,49,6],[413,193,38,57,6],[534,146,62,40,6],
   [657,146,97,72,3],[630,116,72,79,3],[638,202,52,49,3],[686,157,52,85,3],
   [950,47,106,89,7],[991,140,91,69,7],[886,58,78,62,7],[846,102,51,50,7],[910,122,44,47,7],
   [727,44,20,14,5],[755,44,20,13,5],[769,22,14,12,5],[704,36,12,11,5],
   [962,636,57,115,4],[933,701,158,42,4],[73,746,114,59,0],
   [304,79,23,26,4],[288,162,24,22,4],[535,236,26,20,4],[280,476,29,41,0],
   [48,456,20,26,1],[664,630,24,20,5],[344,668,33,21,0],[583,621,24,31,5],[612,659,18,17,5],
   [770,242,19,24,3],[221,437,21,29,1],[110,191,19,21,4],[332,85,17,21,4],
   // Starfall’s pearl shallows, the outer shoals and a scattering of
   // islands in the far northwest.
   [687,-50,109,73,5],[603,-25,63,38,5],[734,-56,71,76,5],[787,-21,31,24,5],
   [560,-101,47,31,5],[659,-131,22,18,5],[803,-112,38,28,5],[510,-46,29,26,5],
   [889,-108,22,19,5],[512,6,21,23,5],[937,-64,34,29,7],
   [0,-112,144,104,4],[76,-118,102,63,4],[117,-125,92,45,4],[93,-56,32,34,4],
   [201,-85,23,22,5],[244,-115,35,28,5],[265,-69,26,18,5],[280,-43,17,13,5],
   [310,-110,24,24,5],[159,-30,20,17,5],[352,-35,18,13,5]
  ])hill(...p);
  const waters=['#124879','#155385','#195c92','#14699e','#177aaa','#188db4','#199fbf','#24b9c3','#48d1cb','#81e7d0','#c1f8ce','#f1ffda'];
  const turf=[
   ['#438654','#58a052','#75b751','#8ec851','#abda60','#c5e570','#def28e'],
   ['#769bc8','#82b9da','#9ed6eb','#b8edf5','#ceedfa','#dbf9ff','#f5fffb'],
   ['#7d3e48','#9d4b46','#b45740','#ce6940','#df8141','#ed9b48','#ffb44c'],
   ['#164067','#185568','#1d706b','#208566','#399d6e','#6fbd65','#a9cb61'],
   ['#256269','#337b64','#469656','#68ae59','#8cc65e','#a6d96c','#c6e577'],
   ['#489f9b','#64c69b','#83d695','#aee8a3','#e5e897','#ffea9a','#fff1bb'],
   ['#643b49','#885054','#9e685e','#ba8566','#c79c6d','#e3ae74','#fbc782'],
   ['#453662','#624279','#8a5588','#b47098','#d98195','#ee957f','#ffa474']
  ];
  const wall=[
   ['#315459','#905045','#b16c47','#d2924b','#efbd68','#ffdc84'],
   ['#344e81','#4d72a2','#548db8','#76b8da','#9adcfa','#ddfaff'],
   ['#452641','#68303e','#85343d','#ab4f45','#d16a47','#ffab51'],
   ['#243556','#274361','#396660','#508665','#6bb067','#b4d761']
  ];
  wall[7]=['#39365b','#423663','#654575','#955383','#c86e85','#ffa070'];
  for(let k=0;k<len;k++){
   const e=level[k],m=zone[k],d=min(1,Math.max(.26,(e+88)/70));
   level[k]+=-6+d*(f0[k]*16+f1[k]*14+f2[k]*6+f3[k]*2.2+f4[k]*1.4);
   if(m===3&&e>11)level[k]-=max(0,(f1[k]+.21)*24)
  }
  const land=new Uint8Array(len);
  for(let j=0;j<B;j++)for(let i=0;i<A;i++){
   const k=j*A+i,y=j*2-north,x=i*2,e=level[k],m=zone[k],rock=wall[m]||wall[m===6?2:0];
   const bank=(m===0||m===5)?8:m===3?3:4;
   if(e<0){
    const q=e+f0[k]*3+f2[k]*2+f3[k];
    const v=e>=-1.5?11:q>=-4?10:q>=-7?9:q>=-10?8:q>=-15?7:q>=-20?6:q>=-30?5:q>=-43?4:q>=-59?3:q>=-75?2:q>=-90?1:0;
    r(x,y,2,2,waters[v]);continue
   }
   if(e<bank){
    r(x,y,2,2,e<2?'#fff7c3':m===1?'#acf4f9':m===3?'#77c7ad':m===2||m===6?'#ef9451':e<bank*.65?'#ffdd8d':'#f6bd67');continue
   }
   const q=f0[k]*1.3+f1[k]*1.5+f2[k]*.8+f3[k]*.5+f4[k]*.19;
   const shade=max(0,min(6,round(3.5+q)));
   r(x,y,2,2,e<bank+2?rock[0]:e<bank+5?turf[m][1]:turf[m][shade]);
   land[k]=1
  }
  for(let j=B-2;j>=0;j--)for(let i=0;i<A;i++){
   const k=j*A+i,m=zone[k],rock=wall[m]||wall[m===6?2:0];
   if(!land[k]||land[k+A])continue;
   const lift=m===5?1:m===4&&j<105+north/2?13:m===3?2:m===2||m===6||m===7?7:m===1?6:4;
   const v=Math.max(1,min(4,round(2.6+f2[k]*1.5+sin(i*1.25))));
   for(let l=0;l<=lift;l++){
    const id=k+A*l;if(id>=len||l&&land[id])break;
    const ix=l===0?0:l===lift?0:l===1?5:v;
    r(i*2,(j+l)*2-north,2,2,rock[ix]);
    level[id]=1
   }
  }

  const water=(x,y)=>level[(floor(x/2)+floor((y+north)/2)*A)]<-3;
  for(let i=0;i<11600;i++){
   const x=n(w),y=n(h),k=(x>>1)+((y+north)>>1)*A,e=level[k],m=zone[k];
   if(e<-4){
    const k=n(4),a=n(7)+2;
    if(n(14)===0){wave.push([x,y,n(5000),k]);continue}
    if(k&&n(3))continue;
    r(x,y,a,1,e>-13?(k?'#bffff0':'#5fcfc7'):e>-24?(k?'#6ce0d2':'#12a2ae'):e>-48?(k?'#35b9ca':'#1376a0'):(k?'#227da7':'#184f89'))
   }else if(e>12){
    const yv=n(8),k=turf[m][yv<3?2:yv<6?4:5];
    if(n(2))r(x,y,n(4)+1,1,k);
    else{r(x,y,2,1,k);r(x+3,y-1,1,2,k);if(n(4)===1)r(x+1,y-2,1,1,k)}
   }
  }
  function peak(x,y,a,b,m){
   const pal=[
    [navy,'#35466c','#54547b','#8084a3','#9facca','#c6e7e9','#fbfffd'],
    ['#224064','#396999','#5892bf','#6baade','#85d5fb','#bcfaff','#ffffff'],
    ['#492338','#78353e','#9c4b45','#c9674c','#f18c52','#ffb069','#ffda8b'],
    ['#442943','#63464e','#856266','#ab7663','#cf905d','#edba6a','#ffe097']
   ][m];
   const mid=x-a*.12,cap=n(9)+12;
   oval(x,y,a-1,5,pal[0]);
   for(let j=0;j<=b;j++){
    const q=j/b,dx=round(a*(q*.82+q*q*.18)),v=y-b+j;
    const left=round(mid-dx+min(j*.35,sin(j/5)*1.7)),right=round(mid+dx+q*8);
    const ridge=mid+round(q*(2+4*sin(j/7))+sin(j/4));
    r(left-1,v,right-left+3,1,pal[0]);r(left,v,right-left,1,pal[2]);
    if(j>1)r(left,v,ridge-left,1,pal[4]);
    if(dx>3){
     r(left,v,2+dx*.24,1,pal[3]);r(ridge+dx*.27,v,3,1,pal[1]);
     r(ridge-2,v,3,1,pal[3]);
     if(dx>=8)r(right-dx*.26,v,3,1,pal[3]);
     if(j>cap&&n(3)===0)r(left+n(dx),v,2,1,pal[5])
    }
    if(m<2&&j<cap+7)for(let u=left;u<right;u++){
     if(j<cap+sin(u*.7)*2+cos(u*.31)*3)r(u,v,1,1,u<ridge?pal[6]:pal[5])
    }
   }
  }
  for(const [cx,cy,m,amount,width,v] of [[152,295,1,14,226,81],[93,343,1,7,90,36],[227,351,1,8,107,53],[386,304,0,9,160,60],[426,120,3,14,192,75],[832,335,2,12,165,54],[922,132,0,9,121,64],[958,652,0,6,75,80]]){
   const peaks=[];
   for(let j=0;j<amount;j++)peaks.push([cx-width/2+n(width),cy+n(v)-v/2,13+n(17)]);
   for(const [x,y,d] of peaks.sort((a,b)=>a[1]-b[1]))peak(round(x),round(y),d,round(d*1.8)+n(25),m)
  }
  function tuft(x,y,d,p){
   oval(x,y,d,d,p[0]);oval(x-1,y-1,d-1,d-1,p[1]);oval(x-1,y-3,d-2,d-3,p[2]);oval(x-2,y-4,max(1,d-4),max(1,d-5),p[3]);
   for(let j=0;j<d;j++)r(x-d*.5+n(d),y-d+n(d),2,1,p[2+n(3)])
  }
  const pines=[
   ['#1e4c54','#276556','#358a51','#66b650','#ace06a'],
   [night,'#3f8097','#6bb4c5','#b8ebec',white],
   ['#672743','#ac3d41','#cd5540','#ef7c35','#ffbd51'],
   ['#142a48','#1f4860','#1e686b','#268875','#54c591'],
   ['#215355','#31735b','#459356','#8dbe50','#cee573'],
   ['#20495c','#2c6b65','#3f9c72','#77c284','#bbeba2'],
   ['#462843','#75404d','#a15448','#d9783c','#ffb756'],
   ['#352d59','#473464','#6b4182','#bb5a8e','#ff9c82']
  ];
  function tree(x,y,d,m){
   const p=pines[m];oval(x+1,y,d,2,p[1]);r(x-1,y-7,3,7,p[0]);r(x,y-6,1,5,oak);
   if(m===1||m===6||m===4||m===7||m===3&&n(2)){
    for(let l=0;l<3;l++){
     const size=d-l*1.5;
     for(let j=0;j<=size;j++){
      const v=y-5-(d+1)*l*.74-j;
      r(x-size+j,v,2*(size-j)+1,1,p[0]);
      r(x-size+j,v,2*(size-j),1,p[1]);
      r(x-size+j,v,size-j,1,p[2]);
      if(j>=size*.4)r(x-size+j,v,(size-j)*1.4,1,p[3]);
      r(x-size+j,v,1,1,p[4])
     }
    }
   }else if(m===2){
    peak(x,y,d,2*d,2)
   }else tuft(x,y-6,d,p)
  }
  const trees=[];
  for(let i=0;i<3500;i++){
   const x=n(w),y=n(h),k=(x>>1)+((y+north)>>1)*A,q=zone[k];
   if(level[k]<12||f1[k]+f2[k]<-.33||q===2&&n(3)||q===6&&n(4)||q===5)continue;
   if(survey.some(node=>abs(node.x-x)<50&&abs(y-node.y+18)<25))continue;
   trees.push([x,y,n(6)+5,q])
  }
  for(const p of trees.sort((a,b)=>a[1]-b[1]))tree(...p);
  function stream(points,pal){
   [13,11,8,4].forEach((d,i)=>{
    stroke(points.map(([x,y])=>[x-(d>>1),y-(d>>1)]),pal[i],d)
   });
   for(let q=1;q<points.length;q++){
    const [x0,y0]=points[q-1],[x1,y1]=points[q];
    for(let j=0;j<6;j++){
     const f=rand(),x=round(x0+f*(x1-x0)),y=round(y0+f*(y1-y0));
     r(x-2+n(3),y,3,1,pal[2])
    }
   }
  }
  const river=['#2e615d','#b4dc71',aqua,'#2e8fbc'];
  stream([[616,309],[610,324],[608,352],[618,360],[633,380],[633,393],[616,414],[609,437],[617,465],[614,475]],river);
  stream([[435,536],[432,549],[411,571],[411,592],[390,602],[384,614],[389,636]],river);
  stream([[835,309],[832,330],[852,337],[857,368],[847,380],[842,401],[820,419],[807,442]],['#55203f','#a43930','#ec522c','#ffbf44']);
  // Northern shoals, glacial shelves and distant, unreachable headlands.
  const northSeed=prng(518373),nn=k=>floor(northSeed()*k);
  for(let i=0;i<2500;i++){
   const x=nn(w),y=nn(north)-north,k=(x>>1)+((y+north)>>1)*A,e=level[k];
   if(e<-4){
    if(nn(12)===0)wave.push([x,y,nn(4900),nn(4)]);
    else if(nn(2))r(x,y,nn(7)+2,1,e>-12?sky:e>-33?'#44bbcc':e>-64?'#2489b7':'#205882');
    if(nn(16)===0)lights.push([x,y,0,nn(4000)])
   }else if(e>11)r(x,y,nn(5)+1,1,turf[zone[k]][2+nn(4)])
  }
  for(const [x,y,d] of [[10,-70,23],[49,-90,37],[21,-42,32],[83,-71,35],[114,-83,26],[58,-42,31],[103,-45,25]]){
   peak(x,y,d,d*2,0)
  }
  for(let y=-81;y<-6;y+=3)for(let i=0;i<9;i++){
   const x=nn(174),k=(x>>1)+((y+north)>>1)*A;
   if(level[k]>9&&(x<27||x>108||y>-44))tree(x,y,nn(6)+5,4)
  }
  // The old whirlpool is still moving beneath the city. Keep its image
  // below the new road so the approach remains visible at chart fit.
  {
   const {x,y}=survey[12],cy=y-31;
   const swirl=['#18548b','#176094','#166e9d','#1377a3','#1282ab','#1296b2','#16a8bf','#1381a7','#176398','#1e4981','#252f65','#181e4d'];
   for(let i=0;i<swirl.length;i++){
    const d=100-i*5;
    oval(x,cy,d,round(d*.56),swirl[i])
   }
   for(let k=0;k<4;k++)for(let j=0;j<245;j++){
    const d=58+j*.19,a=k*PI/2+j/80,col=d<70?lavender:d>89?sky:mint;
    const u=round(x+d*cos(a)),v=round(cy+d*.56*sin(a));
    if(j%57>8){r(u,v,3,2,col);r(u,v-1,2,1,white)}
    if(j%5===1)r(u+nn(9)-4,v+nn(9)-4,2,1,sky)
   }
   for(let i=0;i<49;i++){
    const a=i*2*PI/49,d=74+nn(39),u=x+d*cos(a),v=cy+d*.56*sin(a);
    if(i%9===0)star(u,v,white);
    else r(u,v,2+nn(4),1,i%7?aqua:mint)
   }
  }
  // The far north is a mirror lake. Its remote shore becomes a band of
  // twilight broken by waterfalls and the reflection of a ring in the sky.
  {
   const lakeSeed=prng(241516),pick=k=>floor(lakeSeed()*k);
   const dark=['#0c204c','#26235b','#3d2e76','#60448e','#a35ca4','#e89ab8','#f9caad'];
   const mirror=['#17477d','#175582','#166b93','#107c9c','#128aa5','#26a9b0','#47d2c2'];
   const horizon=-240;
   for(let y=-north;y<-140;y+=2)for(let x=0;x<w;x+=2){
    const i=(y+north)/2*A+x/2;
    const edge=-145+f0[i]*10+f1[i]*7+f3[i]*5;
    if(y>edge)continue;
    const field=sin(x*.017+y*.051)+f0[i]+f2[i]*.22+f4[i]*.19;
    const night=y<horizon;
    const z=night?((y+north)/80)**2*6+field:5-(y-horizon)/18+field;
    r(x,y,2,2,(night?dark:mirror)[min(6,max(0,floor(z)))])
   }
   // Distant ridges and the glimmering reflection on open water.
   for(let i=0;i<570;i++){
    const x=pick(w),y=-north+pick(75);
    if((x-515)**2+(y+236)**2<60**2)continue;
    if(i%31===0)star(x,y,milk);
    else r(x,y,1+pick(2),1,i%3?sky:lavender)
   }
   for(let x=0;x<w;x+=2){
    const d=round(9+3*sin(x*.2)+6*sin(x*.041)+7*cos(x*.02)+pick(3));
    const f=round(13+3*sin(x*.13)+6*sin(x*.062)+4*cos(x*.014)+pick(4));
    r(x,horizon-d,2,d+2,'#51407a');r(x,horizon+8-f,2,f,night);
    r(x,horizon+5,2,3,sea);r(x,horizon+7,2,2,mint)
   }
   for(let i=0;i<1300;i++){
    const x=pick(w),y=horizon+9+pick(78);
    if(abs(x-515)<30+pick(60))r(x,y,2+pick(16),1,i%4===0?butter:i%3===0?white:lavender);
    else if(i%7===0)wave.push([x,y,pick(3800),3]);
    else r(x,y,1+pick(9),1,i%3?sea:sky)
   }
   function crag(x,y,d,h){
    for(let i=0;i<d;i++){
     const a=round(h+cos(i*.1)*4+sin(i*.21)*5-abs(i-d*.5)*h*.31/d+pick(4));
     const v=y-a;
     r(x+i,v,1,a,['#1d3155','#134862','#196074','#24847e'][round(i*.73)%4]);
     r(x+i,v,1,5,teal);r(x+i,v-1,1,3,leaf);r(x+i,v-2,1,1,lime);
     if(pick(10)<4)r(x+i,y,1,1+pick(3),mint)
    }
   }
   // A ruined aqueduct at the opposite shore.
   crag(725,-183,237,53);crag(845,-152,120,81);crag(0,-181,282,50);
   for(const u of [720,788,856,924]){
    const v=-202;
    for(const [i,k] of [navy,'#7189b0','#b3dcdf',white].entries()){
     for(let a=0;a<114;a++){
      const z=a*PI/113;
      r(u+round(cos(z)*(34-i))-2,v-round(sin(z)*(46-i)),5,6,k)
     }
    }
    for(const a of [-34,34]){
     r(u+a-6,v-5,13,28,navy);r(u+a-4,v-4,9,26,'#819ebc');r(u+a-3,v-4,4,26,white);
     r(u+a-9,v-7,19,6,navy);r(u+a-8,v-6,18,4,milk);r(u+a-7,v+14,15,4,sky)
    }
    for(let i=0;i<15;i++)r(u-22+pick(44),v-39+pick(9),2,2,white)
   }
   for(const [x,y,d] of [[77,-201,8],[252,-173,16],[268,-177,5],[799,-176,20],[880,-149,14],[906,-141,8]]){
    for(let i=0;i<d;i++){
     const v=y-35-pick(5);
     r(x+i,v,1,y-v,i%4===0?white:i%2===0?sky:mint)
    }
    oval(x+d/2,y,d,3,sky);oval(x+d/2,y-1,d-3,2,white)
   }
  }
  // At dawn the surface of the lake blends into the far edge of the cloud sea.
  // Strata of light curl up through the sky behind the last floating islands.
  {
   const g=prng(869926),pick=d=>floor(g()*d);
   const dawn=['#171d4f','#252a6c','#343b91','#4e52ac','#665bb3','#945fac','#dc7cb2','#ff987d','#ffc073','#fff290'];
   const plumes=['#5967ba','#746bc7','#c397da','#fec3c1','#ffd6a2','#fff6bb'];
   const air=['#164986','#1c6897','#238aa6','#40c2ba','#8ae9c8','#fcffd7'];
   for(let x=190;x<w;x++){
    const bound=max(0,min(1,(x-190)/102));
    const h=round(bound*(102+8*cos(x*.066)+4*sin(x*.142)));
    for(let j=0;j<h;j+=2){
     const l=j*.1+sin(x*.03+j*.07)*.55+sin(x*.016)*.72;
     r(x,-north+j,1,2,dawn[max(0,min(9,floor(l)))])
    }
    const f=sin(x*.039)*5+sin(x*.021)*7+sin(x*.11)*1.3;
    for(const [b,p] of [[0,air],[1,plumes]]){
     const v=round((b?18:24)+f+b*sin(x*.012)*15+cos(x*.061)*2);
     const light=round(3+22*(.5+.5*sin(x*.053+b*4))**.5+pick(5));
     if(x<252||v>h)continue;
     for(let j=0;j<light;j++)r(x,-north+v-j,1,1,p[min(5,max(0,round(5-j/light*6)))])
    }
   }
   for(let k=0;k<370;k++){
    const a=pick(700)+259,b=pick(74)-north;
    if(k%14)r(a,b,k%4?1:2,1,k%3?milk:gold);else star(a,b,milk)
   }
   for(let i=0;i<7;i++){
    const x=301+pick(642),y=-308+pick(31);
    line(x,y,x-27,y+14,lavender);line(x-16,y+9,x-28,y+15,white,2);star(x-28,y+15,white)
   }
   // Sunlit edges follow the upper surfaces of the banks.
   for(let k=0;k<4;k++)for(let x=286;x<w+29;x+=5+pick(13)){
    const y=-243+16*k+round(5*sin(x*.042)+4*cos(x*.088+k));
    const d=9+pick(16);
    for(let j=0;j<5;j++)oval(x,y+j*2,d,d-5,plumes[5-j]);
    oval(x,y+8,d+3,d-5,k<2?'#795aa8':'#5564a1')
   }
   function island(x,y,d,height){
    const cliff=[ink,'#373065','#564381','#785ba2','#cc7c97'];
    for(let j=-d;j<=d;j++){
     const f=abs(j/d),h=round(height*(1-f*.84)+sin(j*.48)*4+pick(5));
     const l=min(4,round(1.2+f*2+cos(j*.65)));
     r(x+j,y,1,h,cliff[l]);r(x+j,y,1,4,oak);r(x+j,y,1,2,saffron)
    }
    oval(x,y,d,4,ink);oval(x,y-2,d-1,4,'#d16956');oval(x,y-3,d-4,3,butter);
    for(const j of [-8,1,9]){
     const h=pick(18)+10;
     r(x+j-2,y-4-h,6,h,navy);r(x+j-1,y-4-h,2,h,lavender);
     r(x+j-3,y-6-h,8,5,navy);r(x+j-2,y-5-h,6,3,saffron);star(x+j+1,y-h-8,milk)
    }
    for(let k=0;k<7;k++)dot(x+pick(d*2)-d,y+height-1+pick(11),1+pick(2),k%2?gold:navy)
   }
   island(339,-273,26,21);island(737,-252,41,45);island(813,-278,23,22);
   island(921,-259,36,20);island(881,-189,26,15);
   for(let k=0;k<90;k++){
    const x=320+pick(628),y=-191-pick(34);
    r(x,y,4+pick(24),1,k%2?'#a991d2':'#ddafdc')
   }
  }
  // Ocean and aerial crossings share the same luminous path as land roads.
  // A dark keyline keeps them readable on snowy slopes.
  const tracks=atlasPaths.map(route=>{
   const path=route.map(([x,y])=>[x,y-north]);
   const points=[];
   for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[u,v]=path[i],len=round(Math.hypot(u-x,v-y));
    for(let j=0;j<len;j++)points.push([round(x+(u-x)*j/len),round(y+(v-y)*j/len)])
   }
   return points
  });
  tracks.forEach((p,i)=>{
   if(typeof crossings!=='undefined'&&i>=crossings.length)return;
   const rail=i===4||i===5||i===8,blue=i<2||i===6||i===7||i===9||i===10||i===11;
   const k=i===14?[navy,'#be593f','#ffcb55']:i===13?[navy,'#9f4393','#f796c4']:i===12?[ink,'#b4283c','#ff8541']:i===11?[navy,'#6055b5','#b893f6']:blue?[navy,'#235584','#2aabb5']:rail?[ink,oak,'#e29845']:['#593246','#dd803d','#ffc261'];
   for(const [z,d] of [6,4,3].entries())for(const [x,y] of p)dot(x,y,d,k[z]);
   if(rail){
    for(let j=4;j<p.length-5;j+=7){
     const [x,y]=p[j],[u,v]=p[j+4],a=round((u-x)*.95),b=round((v-y)*.95);
     line(x-b,y+a,x+b,y-a,oak,2);line(x-b-1,y+a-1,x+b-1,y-a-1,butter)
    }
   }else for(let j=0;j<p.length;j+=13){
    const [x,y]=p[j];dot(x,y,2,blue?white:butter)
   }
  });

  // Town architecture. Each miniature uses a shared cut-stone foundation
  // and a different landmark to identify the district from the full chart.
  const roofRed=[ink,'#812747',red,coral,'#ffa462','#ffdc93'];
  const roofBlue=[navy,'#263878','#2964a7','#368ccb','#6ad7ed','#d3fffb'];
  const roofGreen=[navy,'#194f62','#1a7b73','#209f7d','#57d78b','#d6f479'];
  const roofGold=[ink,'#983943','#d76538','#fa963f','#ffcb5c','#fff1a0'];
  const roofPink=[ink,'#512355','#802f7c','#bc4e97','#ff93ba','#fff5c5'];
  const stone=[navy,'#8c5761','#c78265','#f4af74','#ffe0a1','#fffbd5'];
  const marble=[navy,'#516490','#8199bf','#b1dae5','#ebfff6',white];
  const metal=[ink,'#39314d','#564c70','#70698e','#ab9caa','#ffe3ca'];
  const brass=[ink,nut,oak,rim,saffron,butter];
  function plate(x,y,a,b,p){
   r(x,y,a,b,p[0]);r(x+1,y+1,a-2,b-2,p[1]);r(x+1,y+1,a-3,b-3,p[3]);
   r(x+1,y+1,a-3,1,p[5]);r(x+1,y+2,2,b-4,p[4])
  }
  function base(x,y,d,p=stone){
   oval(x+3,y-1,d+2,11,p[0]);oval(x,y-3,d,11,p[1]);oval(x,y-6,d,12,p[2]);
   oval(x,y-7,d-2,11,p[4]);oval(x,y-7,d-6,8,p[3]);
   for(let i=-18;i<=18;i+=6)r(x+i,y+2,3,1,p[5])
  }
  function orb(x,y,a,p=brass){
   dot(x,y,a,p[0]);dot(x,y,a-1,p[1]);dot(x,y-1,a-2,p[3]);dot(x-1,y-2,a-3,p[4]);dot(x-2,y-3,max(1,a-5),p[5])
  }
  function wallBox(x,y,a,b,p=stone){
   r(x-a,y-b,2*a+1,b,p[0]);r(x-a+2,y-b+1,2*a-3,b-3,p[2]);
   r(x-a+3,y-b+2,round(a*1.45),b-5,p[4]);r(x-a+2,y-4,2*a-3,2,p[1]);
   r(x-a+3,y-b+2,2,b-6,p[5]);
   for(let j=0;j<b/3;j++){
    const v=y-b+1+n(b-5);
    r(x-a+5+n(a),v,3,1,p[3])
   }
  }
  function windowAt(x,y,p=roofBlue){
   r(x-3,y-5,7,11,p[0]);r(x-2,y-4,5,8,p[2]);r(x-2,y-3,5,5,p[4]);r(x-2,y-3,2,4,p[5]);
   r(x,y-3,1,7,p[1]);r(x-3,y-1,7,1,p[1]);r(x-4,y+5,9,1,p[3])
  }
  function door(x,y,d=5,col=nut){
   dot(x,y-10,d,navy);r(x-d,y-10,d*2+1,10,navy);r(x-d+1,y-11,d*2-1,10,col);
   r(x-d+2,y-8,2,3,gold);r(x-d-2,y-1,2*d+5,2,'#ecb577');r(x-d-3,y+1,2*d+7,1,navy)
  }
  function roof(x,y,a,h,p=roofRed,peak=.56){
   r(x-a-1,y-1,2*a+3,3,p[0]);r(x-a+2,y-1,2*a-3,1,p[3]);
   for(let j=0;j<h;j++){
    const v=y-h+j,d=round(a*(1-peak+peak*j/h)),e=round(peak*a*.64*j/h);
    r(x-d-2,v,2*d+5,1,p[0]);r(x-d,v,2*d+1,1,p[j%4===3?1:2]);
    r(x-d,v,2*d-e,1,p[j%4===3?2:3]);r(x-d,v,2,1,p[5]);
    if(j%4!==3)for(let l=x-d+2;l<x+d-e-1;l+=6)r(l,v,1,1,p[4]);
    if(j%4===0)r(x-d,v,round(d*1.15),1,p[4])
   }
   const l=round(a*(1-peak));r(x-l-2,y-h-2,l*2+5,2,p[0]);r(x-l,y-h-1,l*2+1,2,p[5])
  }
  function flag(x,y,p=roofRed){
   r(x,y-16,2,17,p[0]);r(x,y-17,2,2,gold);
   for(let j=0;j<15;j++){
    const a=round(sin(j*.4)*1.3),b=j>9?16-j:7;
    r(x+2+j,y-15+a,1,b+1,p[0]);r(x+2+j,y-14+a,1,b-1,p[3]);r(x+2+j,y-14+a,1,1,p[4])
   }
  }
  function house(x,y,a=12,h=17,p=stone,q=roofRed,spire=false){
   wallBox(x,y,a,h,p);windowAt(x-a+6,y-10,q===roofBlue?roofGold:roofBlue);
   if(a>12)windowAt(x+a-6,y-10,q===roofBlue?roofGold:roofBlue);
   door(x+(a>12?0:4),y,3);roof(x,y-h+3,a+3,spire?a+7:a,q,spire?1:.5)
  }
  function tower(x,y,h,p=stone,q=roofRed,d=10){
   wallBox(x,y,d,h,p);
   for(let i=0;i<h-14;i+=14){windowAt(x,y-10-i,q===roofBlue?roofGold:roofBlue);plate(x-d-2,y-i-17,2*d+5,5,p)}
   roof(x,y-h+3,d+4,d+11,q,1);
   r(x-1,y-h-d-11,3,5,navy);r(x-1,y-h-d-10,3,3,gold)
  }
  function lightTower(x,y,p=roofRed){
   for(let i=0;i<39;i++){
    const d=10-floor(i*.13),k=i%14<7?marble:p;
    r(x-d,y-i,2*d+1,1,ink);r(x-d+1,y-i,2*d-1,1,k[2]);
    r(x-d+1,y-i,d+1,1,k[4]);r(x-d+2,y-i,2,1,k[5])
   }
   r(x-1,y-25,3,7,ink);plate(x-12,y-39,25,5,brass);
   r(x-8,y-54,17,15,ink);r(x-6,y-52,13,11,saffron);r(x-3,y-50,7,8,butter);
   roof(x,y-52,10,8,p,1);light(x,y-45,17,'#ffdb52ad')
  }
  function palm(x,y,d){
   for(let i=0;i<d;i++){
    const j=x+round(sin(i/d*3)*3);
    r(j-2,y-i,5,1,navy);r(j-1,y-i,3,1,i%5===0?oak:rim)
   }
   for(let j=0;j<7;j++){
    const a=-1+j*.34;
    for(let l=0;l<17;l++){
     const v=y-d-8*sin(l*.19)+(1.5-abs(a))*sin(j*3.55)*l*.64;
     const size=1+round(sin(l*.19)*2.3);
     r(x+a*l-size,v-size,2*size,2*size,navy);r(x+a*l-size+1,v-size+1,2*size-1,2*size-1,j%2===0?leaf:'#209965');
     r(x+a*l-size+1,v-size+1,2*size-2,1,lime)
    }
   }
   dot(x,y-d,3,nut);dot(x+3,y-d+2,2,oak)
  }
  function ring(x,y,a,b,p){
   for(let j=0;j<3;j++)oval(x,y,a-j*2,b-j*2,p[j*2]);
   oval(x,y,a-6,b-6,p[1])
  }
  // Genesis City. The blue glass roof of Lyra's lab, market and harbour light.
  {
   const x=136,y=584;base(x,y,58);
   lightTower(x+46,y-11);
   house(x-39,y-17,12,18,stone,roofRed,true);
   house(x+25,y-19,13,21,stone,roofRed);
   tower(x-20,y-20,36,marble,roofBlue,9);
   wallBox(x,y-5,26,37,marble);
   plate(x-28,y-28,57,6,roofBlue);
   for(const i of [-18,-9,0,9,18])windowAt(x+i,y-33);
   for(const i of [-18,-9,9,18])windowAt(x+i,y-15);
   roof(x,y-38,30,15,roofBlue,.31);
   ring(x,y-50,19,18,roofBlue);
   dot(x,y-50,12,aqua);dot(x-2,y-53,8,sky);dot(x-4,y-55,4,white);
   r(x-9,y-50,19,2,white);r(x-1,y-61,2,22,white);
   door(x,y-4,6,night);flag(x,y-65);
   house(x-41,y,12,18);house(x+33,y,11,16,stone,roofGreen)
  }
  // Brinebell. The bell is visible through the turquoise roofed belfry.
  {
   const x=437,y=567;base(x,y,54);
   palm(x-52,y-18,23);palm(x+39,y-33,23);
   house(x+30,y-12,14,22,stone,roofGreen);
   house(x-25,y-19,15,25,stone,roofGold);
   wallBox(x,y-4,18,29);windowAt(x-10,y-15);windowAt(x+10,y-15);door(x,y-5);
   plate(x-21,y-31,43,6,brass);
   for(const i of [-17,12])plate(x+i,y-56,6,27,brass);
   r(x-1,y-59,3,19,nut);orb(x,y-44,9);
   for(let j=0;j<6;j++){r(x-6-j,y-44+j,13+2*j,1,nut);r(x-5-j,y-44+j,11+2*j,1,gold)}
   plate(x-12,y-39,25,5,brass);orb(x,y-33,4);light(x,y-42,15,'#ffd75880');
   roof(x,y-54,22,20,roofGreen,1);flag(x,y-74,roofGold);
   house(x-34,y,11,16,stone,roofBlue);palm(x+47,y,22)
  }
  // Moonwake. Marble causeways and moon gate in a tidal pool.
  {
   const x=760,y=586;base(x,y-7,59,marble);
   oval(x,y-13,54,13,sea);oval(x,y-13,51,11,aqua);
   for(const dx of [-42,42]){tower(x+dx,y-8,29,marble,roofBlue,7);plate(x+dx-13,y-8,27,7,marble)}
   plate(x-30,y-12,61,9,marble);plate(x-26,y-16,53,7,marble);
   ring(x,y-48,32,32,marble);dot(x,y-48,25,night);dot(x,y-48,20,sea);
   dot(x,y-50,16,butter);dot(x+6,y-55,14,sea);star(x+9,y-41,white);
   light(x-5,y-45,23,'#aeeff756');
   for(const dx of [-22,22]){
    wallBox(x+dx,y-14,7,33,marble);
    plate(x+dx-9,y-51,19,6,marble);orb(x+dx,y-55,6,roofGold);
    r(x+dx-2,y-40,5,19,sea);r(x+dx-1,y-39,2,15,mint)
   }
   for(let j=0;j<6;j++)plate(x-13-j,y-17+j*3,27+2*j,4,marble);
   orb(x,y-79,7,roofBlue);star(x,y-80,white)
  }
  // Emberfall. A lava cone and an orange forge hall under the caldera.
  {
   const x=825,y=375;base(x,y,56,metal);
   for(let j=0;j<61;j++){
    const a=round(20+j*.64+sin(j*.36)*2),v=y-84+j;
    r(x-a,v,2*a,1,ink);r(x-a+2,v,2*a-4,1,'#743043');r(x-a+2,v,a-4,1,'#a3443a');
    for(let i=-2;i<=2;i++){
     const u=x+round(a*i*.38+sin(j*.34+i)*2);
     r(u-4,v,8,1,nut);r(u-3,v,6,1,'#ea392a');r(u-1,v,3,1,'#ff922f');
     if(i%2===0)r(u-1,v,1,1,butter)
    }
   }
   oval(x,y-83,23,8,ink);oval(x,y-83,21,6,red);oval(x,y-83,17,4,saffron);oval(x,y-82,11,3,butter);
   embers.push([x,y-83]);light(x,y-83,44,'#ff6a2799');
   house(x-33,y-6,12,16,metal,roofRed);house(x+33,y-10,12,18,metal,roofGold);
   house(x,y-2,21,23,stone,roofRed);
   orb(x,y-29,9,brass);star(x,y-29,white);light(x,y-16,22,'#ffac3788')
  }
  // Verdant Hollow. An ancient tree supporting a hanging lantern village.
  {
   const x=603,y=400;base(x,y,53,roofGreen);
   for(let j=0;j<67;j++){
    const v=y-3-j,d=round(13+12*(1-j/67)**6+sin(j*.22)*2);
    r(x-d,v,2*d,1,ink);r(x-d+1,v,2*d-3,1,nut);
    r(x-d+4,v,d-2,1,oak);r(x-d+7,v,3,1,rim)
   }
   for(const s of [-1,1]){
    line(x-3,y-20,x+s*34-3,y-52,ink,10);
    line(x-2,y-20,x+s*34-2,y-52,oak,7);
    for(let j=0;j<3;j++){
     const u=x+s*(29+j*8),v=y-22-n(18);
     r(u,y-57,1,v-y+57,navy);dot(u,v,3,navy);dot(u,v,2,gold);light(u,v,7,'#fff37877')
    }
   }
   for(const [a,b,d] of [[0,-56,27],[-28,-53,20],[29,-55,21],[-19,-70,21],[21,-70,20],[0,-79,21],[-36,-53,16],[0,-57,18]]){
    tuft(x+a,y+b,d,pines[0])
   }
   for(let j=0;j<33;j++){
    const a=j*2.39996,d=32*sqrt(j/33),u=round(x+cos(a)*d),v=round(y-67+sin(a)*d*.62);
    const color=j%3?lime:butter;
    r(u,v,3,2,color);r(u+2,v-1,2,1,color)
   }
   for(let j=0;j<4;j++)star(x+[-28,-6,23,12][j],y+[-67,-83,-75,-55][j],white);
   light(x,y-71,48,'#e4ff915e');
   house(x-24,y-30,10,13,stone,roofGold,true);house(x+22,y-36,9,12,stone,roofRed,true);
   door(x,y-6,7,teal);orb(x,y-27,8,roofGreen);star(x,y-28,butter);
   for(const i of [-1,1])for(let j=0;j<3;j++)tuft(x+i*(19+11*j),y-5-n(5),n(4)+6,pines[0])
  }
  // Stormspire. Two blue induction towers share one charged lightning rod.
  {
   const x=380,y=342;base(x,y,56,metal);
   for(const s of [-1,1]){
    const u=x+s*35;
    tower(u,y-9,38,metal,roofGold,8);orb(u,y-66,7,roofBlue);light(u,y-66,15,'#7cfffda9');
    stroke([[u,y-67],[u-s*8,y-65],[u-s*6,y-70],[x,y-59]],sky,2);
    plate(u-11,y-19,22,14,metal)
   }
   wallBox(x,y-4,18,58,metal);
   for(const j of [8,19,35,49,60])plate(x-21,y-j-4,43,6,brass);
   for(const s of [-1,1])r(x+13*s-1,y-57,3,46,aqua);
   r(x-3,y-91,7,27,ink);r(x-1,y-91,3,29,butter);
   for(const j of [0,1,2])plate(x-12+j*2,y-71-j*7,25-j*4,5,metal);
   orb(x,y-91,8,roofBlue);light(x,y-92,17,'#75e6ffb7');
   ring(x,y-46,21,21,brass);dot(x,y-46,16,navy);
   stroke([[x+3,y-59],[x-6,y-45],[x+3,y-46],[x-5,y-31]],saffron,4);
   stroke([[x+3,y-59],[x-6,y-45],[x+3,y-46],[x-5,y-31]],butter,2);
   door(x,y-3,7,sea)
  }
  // Frostlock. Ice vault behind the twin lodges.
  {
   const x=137,y=381;base(x,y,56,marble);
   for(let i=-3;i<=3;i++){
    const u=x+i*12,v=y-26+abs(i)*2,d=i===0?73:26+n(29);
    for(let j=0;j<d;j++){
     const a=max(1,min(11,round((d-j)*.37))),l=u+round(j*i*.08);
     r(l-a,v-j,2*a+1,1,night);r(l-a+1,v-j,2*a-2,1,sea);r(l-a+1,v-j,a,1,ice);r(l-a+2,v-j,2,1,white);
     if(j>d-21)r(l,v-j,a-1,1,aqua)
    }
   }
   for(const s of [-1,1])tower(x+24*s,y-14,34,marble,roofBlue,7);
   ring(x,y-28,24,24,marble);dot(x,y-28,18,night);r(x-19,y-29,39,24,navy);
   for(const s of [-1,1]){
    plate(x+s*20-4,y-28,9,26,marble);house(x+39*s,y-3,11,16,stone,roofBlue,true);
    line(x+39*s,y-41,x+39*s-13,y-15,white,2);line(x+39*s,y-41,x+39*s+13,y-15,white,2)
   }
   door(x,y-4,8,sea);orb(x,y-35,9,roofBlue);star(x,y-35,white);
   for(const d of [-9,0,9])line(x+d,y-64,x-d,y-81,white,2);
   light(x,y-72,21,'#8bdcffbd');light(x,y-33,16,'#72f9ff8e')
  }
  // Skyreach. The wind farms above the clouds.
  {
   const x=169,y=156;base(x,y,54);
   for(const [dx,h] of [[-32,35],[31,39],[0,58]]){
    const u=x+dx,d=dx?10:13,v=y-6;
    wallBox(u,v,d,h,stone);door(u,v,4);roof(u,v-h+4,d+6,d+6,roofRed,1);
    for(const s of [-1,1])r(u+s*(d-2),v-h+5,2,h-6,oak);
    plate(u-d-1,v-20,2*d+3,5,brass);
    if(!dx){windowAt(u,v-29,roofBlue);flag(u,v-h-15,roofGreen)}
    mills.push([u,v-h+8,dx?20:31])
   }
   for(const dx of [-42,44])house(x+dx,y,10,14,stone,roofBlue)
  }
  // Ironveil. Chimneys around the great wheel at the railhead.
  {
   const x=431,y=158;base(x,y,57,metal);
   for(const [dx,v] of [[-39,-55],[-28,-84],[12,-62],[30,-72],[44,-44]]){
    const u=x+dx;wallBox(u,y-10,6,-v-9,metal);
    plate(u-8,y+v,17,7,brass);plate(u-8,y+v+14,17,6,brass);
    r(u-5,y+v,11,2,gold);stacks.push([u,y+v-2]);light(u,y+v,9,'#ff9b4580')
   }
   wallBox(x,y-5,39,35,metal);roof(x,y-38,43,17,brass,.34);
   for(const s of [-1,1]){
    plate(x+35*s-8,y-42,17,35,metal);
    for(let i=0;i<3;i++)r(x+35*s-4,y-36+i*9,9,5,saffron);
    house(x+40*s,y-3,10,16,metal,roofRed)
   }
   for(let j=0;j<12;j++){
    const t=j*PI/6;plate(x+round(sin(t)*28)-4,y-43+round(cos(t)*28)-4,9,9,brass)
   }
   ring(x,y-43,28,28,brass);
   for(let j=0;j<8;j++){
    const t=j*PI/4;line(x-2,y-45,x-2+round(sin(t)*23),y-45+round(cos(t)*23),rim,5)
   }
   orb(x,y-43,13,brass);orb(x,y-43,7,roofRed);light(x,y-43,27,'#ff7e3366');
   door(x,y-3,6,navy)
  }
  function cap(x,y,a,p){
   const h=round(a*1.15);
   for(let i=0;i<h;i++){
    const u=round(a*(.27+.07*cos(i*.22))),v=y-i;
    r(x-u,v,2*u+1,1,ink);r(x-u+2,v,2*u-3,1,p[2]);r(x-u+3,v,u-2,1,p[4]);
    r(x-u+3,v,2,1,p[5])
   }
   const b=y-h+2,d=round(a*.79);
   oval(x,b,a,round(a*.30),ink);oval(x,b,a-2,round(a*.23),p[4]);
   for(let i=0;i<d;i++){
    const u=round(a*sqrt(1-(i/d)**2)),v=b-i;
    r(x-u-1,v,2*u+3,1,ink);r(x-u+1,v,2*u-1,1,p[1]);
    r(x-u+2,v,max(1,round(u*1.7-3)),1,p[2]);r(x-u+3,v,max(1,u-1),1,p[3]);
    r(x-u+3,v,2,1,p[4])
   }
   for(let j=0;j<7;j++){
    const t=j*2.4,q=round(a*.64*cos(t)),v=b-4-round((j%3)*a*.16);
    dot(x+q,v,max(1,round(a*.12)),p[4]);r(x+q-1,v-1,2,2,p[5])
   }
   light(x,b,a*1.5,p[4]+'88');light(x,b+7,a,butter+'75')
  }
  // Glassfen. Coral and turquoise bells illuminate the water.
  {
   const {x,y}=survey[9];base(x,y,57,metal);
   oval(x,y-14,53,13,teal);oval(x,y-15,51,11,aqua);
   cap(x-25,y-20,32,roofPink);cap(x+30,y-15,27,[navy,teal,'#168597',aqua,mint,white]);
   house(x,y-5,14,25,metal,roofGreen,true);
   house(x+36,y-3,10,17,stone,roofPink);
   cap(x-37,y-2,14,roofBlue);orb(x,y-30,6,brass);star(x,y-30,butter)
  }
  // Duskport. A copper lantern crowns the old lighthouse. The east and
  // west breakwaters wrap round the violet roofs of the ferry houses.
  {
   const {x,y}=survey[10];
   const plum=[ink,'#37265b','#624296','#9461bc','#ec97cc','#ffe9c1'];
   const dusk=[navy,'#54416d','#91678b','#d49698','#ffcd9b','#fff2c7'];
   const blue=[night,'#215288','#197d9e','#31afbb','#81d8c9',milk];
   base(x,y,61,metal);
   oval(x,y-9,56,10,blue[1]);oval(x,y-11,55,8,blue[2]);
   for(let j=-49;j<=44;j+=9)r(x+j,y-7+n(4),3+n(4),1,blue[3+n(2)]);
   plate(x-53,y-13,107,6,brass);
   for(const side of [-1,1]){
    const u=x+side*39;
    plate(u-14,y-10,29,15,brass);
    for(let j=-11;j<13;j+=4)r(u+j,y-8,1,10,oak);
    for(const i of [-1,1])plate(u+i*12-2,y-5,5,11,stone);
    house(u,y-13,12,22,dusk,side===1?plum:roofPink,true);
    windowAt(u-6,y-23,roofGold);
    house(x+side*24,y-10,9,17,marble,plum);
    const l=x+side*55;
    plate(l-2,y-25,5,20,metal);orb(l,y-25,5);light(l,y-26,11,'#ffaf42a1');
    line(l,y-36,l,y-25,ink);r(l-2,y-36,5,3,saffron)
   }
   plate(x-17,y-10,35,13,marble);
   for(let j=0;j<4;j++)plate(x-8-j,y-5+3*j,17+2*j,4,metal);
   for(let j=0;j<=52;j++){
    const u=16-floor(j/6),v=y-9-j;
    const p=j%20<10?marble:plum;
    r(x-u,v,2*u+1,1,ink);r(x-u+2,v,2*u-3,1,p[1]);
    r(x-u+2,v,round(u*1.5),1,p[3]);r(x-u+2,v,u-2,1,p[4]);r(x-u+3,v,2,1,p[5])
   }
   door(x,y-7,6,teal);windowAt(x,y-34,roofGold);windowAt(x,y-49,roofGold);
   plate(x-14,y-64,29,7,brass);
   plate(x-16,y-63,33,4,metal);
   plate(x-11,y-80,23,17,brass);
   r(x-9,y-77,19,13,saffron);r(x-7,y-77,14,12,butter);
   r(x-3,y-77,7,12,white);
   for(const i of [-8,8])r(x+i,y-78,2,14,nut);
   roof(x,y-79,15,11,plum,1);orb(x,y-92,4);flag(x,y-91,roofGold);
   for(let i=-15;i<=15;i+=5)r(x+i,y-68,1,6,ink);
   r(x-15,y-68,31,1,nut);r(x-15,y-69,31,1,gold);
   light(x,y-71,25,'#ffcf49b2');light(x,y-71,13,'#fffdabdd');
   for(const s of [-1,1]){
    const u=x+s*33;
    for(let i=0;i<5;i++)r(u-7+n(9),y+8+i*2,3+n(6),1,i%2?gold:rose)
   }
  }
  // The Undersea. A pearl bubble encloses the old city. Genesis' lab,
  // harbour light and rooflines echo the shapes at the journey's start.
  {
   const {x,y}=survey[12],cx=x,cy=y-60;
   const pearl=[navy,'#264575','#4482b3','#79cedc','#d6fbfc',white];
   const blue=[ink,'#283064','#3b389b','#505faf','#62b1ed',sky];
   const aquaRoof=[navy,'#165472','#147496','#1eb8b9','#74e8dc',milk];
   const glass=['#416ba3','#358cb9','#26a7ba','#319bc4','#257dac','#266292','#1a5787','#183e70','#1d3760','#142d54'];
   const arc=(radius,a,b,col,d)=>{
    for(let i=a;i<=b;i++)r(x+radius*cos(i*PI/180),y-38+radius*sin(i*PI/180),d,d,col)
   };
   const cxr=64;
   for(let j=-64;j<=38;j++){
    const half=round(sqrt(cxr*cxr-j*j)),shade=min(9,floor((j+64)/10));
    const v=y-38+j;
    r(x-half-2,v,half*2+5,1,navy);r(x-half,v,half*2+1,1,mint);
    if(half<4)continue;
    r(x-half+2,v,half*2-3,1,'#3889c5');r(x-half+4,v,half*2-7,1,glass[shade]);
    const w=max(2,round(half*.11));
    r(x-half+4,v,w,1,j<0?'#5ecfdd':'#3097b2');
    if(j<26&&j>-61)r(x+half-w-3,v,w,1,j<0?'#47becd':'#247fb7')
   }
   // Coral spires and submerged windows behind the keep.
   for(let i=-4;i<=4;i++){
    const u=x+11*i,v=y-38-11-nn(24);
    r(u-4,v,9,y-22-v,night);r(u-3,v+2,3,y-24-v,'#206b90');
    r(u,v-4,1,5,sky);
    for(let b=v+5;b<y-29;b+=5)if(nn(3))r(u-2,b,2,2,'#72d4ec')
   }
   base(x,y,59,blue);
   oval(x,y-9,54,9,teal);oval(x,y-11,52,6,mint);
   plate(x-52,y-18,105,9,pearl);
   for(let k=-6;k<=6;k++)r(x+8*k-1,y-16,3,5,k%3===0?butter:navy);
   for(const side of [-1,1]){
    const u=x+side*32;
    tower(u,y-21,27,pearl,aquaRoof,8);
    roof(u,y-50,12,15,blue,1);
    windowAt(u,y-36,roofGold);
    orb(u,y-67,4,brass);light(u,y-66,9,'#fff1a589')
   }
   // The face is kept clear for the moving hands.
   wallBox(x,y-13,17,55,pearl);
   roof(x,y-73,20,17,aquaRoof,1);
   plate(x-19,y-77,39,6,brass);
   r(x-1,y-95,3,7,navy);r(x,y-95,1,6,gold);
   orb(x,y-94,4,brass);star(x,y-95,milk);
   for(const side of [-1,1]){
    plate(x+side*16-3,y-70,7,53,brass);
    plate(x+side*15-2,y-68,5,43,pearl)
   }
   plate(x-19,y-44,39,6,brass);
   ring(cx,cy,19,19,brass);
   dot(cx,cy,14,ink);dot(cx,cy,13,'#ffc571');dot(cx-1,cy-1,11,'#fff8c4');
   for(let j=0;j<12;j++){
    const a=j*PI/6,k=j%3===0?1:0;
    r(cx+round(11*cos(a))-k,cy+round(11*sin(a))-k,k*2+1,k*2+1,nut)
   }
   light(cx,cy,33,'#ffeb8380');
   for(let j=-1;j<=1;j++)windowAt(x+j*8,y-31,roofGold);
   for(const s of [-1,1]){
    const u=x+s*37;
    house(u,y-10,12,20,pearl,s===1?blue:roofRed,true);
    house(x+s*22,y-5,9,14,pearl,aquaRoof);
    orb(u,y-43,3,brass);
    light(u,y-20,16,'#ffcc6c85');
    for(let j=0;j<2;j++){
     const a=x+s*(50+j*6),b=y-6+j*2,d=14+nn(10);
     line(a,b,a,b-d,navy,4);
     line(a+1,b,a+1,b-d,rose,2);
     line(a+1,b-10,a+s*6,b-15,rose,2);
     line(a+s*6,b-15,a+s*6,b-19,rose,2);
     dot(a+1,b-d,2,'#ffd4de')
    }
   }
   wallBox(x,y-4,13,17,pearl);roof(x,y-19,17,9,blue,.43);
   door(x,y-5,6,sea);orb(x,y-22,8,aquaRoof);orb(x,y-22,5,pearl);
   for(let i=0;i<3;i++)plate(x-9-i,y-4+i*3,19+2*i,4,pearl);
   for(const [a,b,d] of [[182,243,2],[249,286,1],[295,336,2],[344,357,1]])arc(63,a,b,milk,d);
   arc(58,207,235,sky,3);arc(55,222,234,white,2);arc(58,303,323,sky,2);
   for(const [u,v] of [[-56,-69],[-44,-84],[39,-87],[63,-46]]){
    star(x+u,y+v,white);light(x+u,y+v,14,'#9cfffca4')
   }
   for(let i=0;i<3;i++){
    const d=69+i*6;
    for(let j=0;j<9;j++)r(x-35+nn(d),y+6+i*3,2+nn(6),1,j%2?sky:mint)
   }
  }
  // The fault line reaches Emberdeep, where the First Bell hangs between
  // obsidian horns. A separate seed keeps the older landmarks unchanged.
  {
   const {x,y}=survey[13],basalt=[ink,'#442042','#723149','#ac4851','#eb7352','#ffbb6e'];
   const copper=[ink,'#7a3042','#ad4434','#ea732e','#ffb036','#fff2a7'];
   const bronze=[ink,'#6e3240','#b55429','#f8932c','#ffd55f','#ffffbb'];
   const fireseed=prng(1421081),rng=a=>floor(a*fireseed());
   for(const [i,k] of [sea,aqua,sky,navy,basalt[1],basalt[2],basalt[3]].entries()){
    oval(x,y-27,88-4*i,54-3*i,k)
   }
   // Two parallel lava falls spill onto the basalt terraces.
   for(const s of [-1,1]){
    const path=[[44,-64],[57,-48],[52,-31],[61,-18],[58,-8],[54,3],[51,12]];
    for(const [i,d] of [12,9,5,2].entries())stroke(path.map(([u,v])=>[x+u*s-(d>>1),y+v-(d>>1)]),[ink,red,saffron,butter][i],d);
    for(let j=0;j<15;j++)r(x+s*53-10+rng(21),y+10+rng(5),rng(6)+1,1,j%3?gold:coral);
    light(x+s*54,y,19,'#ff8128ac');
    for(const [a,b,d,h] of [[31,-33,15,52],[46,-43,10,27],[61,-29,12,42],[71,-17,8,27],[51,-19,10,18],[66,-6,9,18],[32,-7,13,35]]){
     const u=x+s*a,v=y+b;
     for(let j=0;j<h;j++){
      const w=max(1,d-floor(j*d/h*.92)),l=u+round(s*j*.23);
      r(l-w-1,v-j,2*w+3,1,ink);r(l-w,v-j,2*w,1,basalt[1]);r(l-w,v-j,w,1,basalt[2]);
      r(l-w,v-j,1,1,basalt[4]);r(l+1,v-j,1,1,ink);
      if(j<h*.61)r(l-1+round(sin(j*.48)),v-j,2,1,j<h*.25?gold:coral);
      if(j===h-1)r(l-w,v-j,2*w+1,2,coral)
     }
    }
   }
   base(x,y,47,basalt);
   oval(x,y-12,43,10,red);oval(x,y-12,37,8,saffron);oval(x,y-13,26,6,butter);
   for(const s of [-1,1]){
    const u=x+30*s;
    plate(u-7,y-67,15,61,metal);plate(u-3,y-67,7,59,copper);
    for(const j of [7,19,61])plate(u-10,y-j-3,21,7,bronze);
    for(let j=0;j<3;j++)plate(u-12+j,y-5-j*3,25-2*j,5,basalt);
    // Forge chimneys carry the same glowing crenellations as Lavabastion.
    const b=x+45*s;
    plate(b-8,y-47,17,37,basalt);plate(b-10,y-52,21,9,copper);
    for(const j of [-7,0,7])plate(b+j-3,y-56,7,7,basalt);
    for(const j of [-4,3]){r(b+j-1,y-41,5,21,ink);r(b+j,y-40,3,19,coral);r(b+j+1,y-35,1,14,butter)}
    for(const j of [11,17])plate(b-10,y-j-3,21,6,copper);
    light(b,y-38,26,'#ff6f237f');stacks.push([b,y-55]);embers.push([b,y-53])
   }
   plate(x-38,y-69,77,8,bronze);roof(x,y-69,37,19,roofRed,.7);
   plate(x-13,y-91,27,6,bronze);orb(x,y-93,6,copper);star(x,y-94,butter);
   // Faceted brass bell with a diamond inlay and a free clapper.
   r(x-3,y-61,7,13,ink);r(x-1,y-61,3,11,saffron);
   orb(x,y-53,5,bronze);
   for(let j=0;j<30;j++){
    const d=round(14+max(0,j-18)**2/15-max(0,9-j)**2/10);
    const v=y-51+j;
    r(x-d-1,v,2*d+3,1,ink);r(x-d+1,v,2*d-1,1,bronze[2]);
    r(x-d+1,v,d*1.65,1,bronze[3]);r(x-d+2,v,d,1,bronze[4]);r(x-d+4,v,3,1,bronze[5]);
    if(j===9||j===23)r(x-d,v,2*d,2,bronze[2])
   }
   plate(x-23,y-25,47,8,bronze);
   oval(x,y-17,22,4,ink);oval(x,y-17,18,2,nut);
   for(let j=-8;j<=8;j++){
    const d=8-abs(j);
    r(x-d,y-35+j,d*2+1,1,nut);
    if(d>1)r(x-d+2,y-35+j,d*2-3,1,j<0?mint:aqua)
   }
   star(x,y-36,white);light(x,y-36,17,'#9cffff92');
   for(const u of [-12,12])light(x+u,y-12,20,'#ffb9298f');
   for(const d of [-1,1])for(const j of [0,1])r(x+d*(65+j*6),y+11+j*2,6,1,sky)
  }
  // Moonpetal Way follows the fault through a former reservoir. A white
  // arch shelters the old tree and a flower on the surface of the spring.
  {
   const {x,y}=survey[14],moonSeed=prng(78614),pick=k=>floor(moonSeed()*k);
   const pink=['#3f245e','#914180','#d75496','#ff8bb8','#ffc3dc','#fffbf7'];
   const tile=[navy,'#4e5492','#758dc9','#addeea','#eaffff',white];
   const water=[night,teal,mint,navy,sea,aqua,'#58ffdb','#cbfff7',aqua,sea];
   for(const [i,k] of water.entries())oval(x,y-24,92-i*4,49-i*3,k);
   for(const side of [-1,1]){
    const u=x+side*53;
    // Water stair and petal canopy.
    for(let j=0;j<20;j++){
     const v=y-58-pick(5);
     r(u-10+j,v,1,y-14-v,j%5===0?white:j%3===0?sky:aqua)
    }
    oval(u,y-13,16,3,sky);oval(u,y-14,14,2,milk);
    const b=x+side*73;
    for(let j=0;j<39;j++){
     const h=round(8-j*.12),a=b+round(4*sin(j*.11));
     r(a-h,y-24-j,h*2,1,navy);r(a-h+2,y-24-j,h*1.4,1,oak);r(a-h+2,y-24-j,2,1,rim)
    }
    for(let i=0;i<20;i++){
     const a=b-16+pick(36),v=y-80+pick(21),h=6+pick(9);
     for(let j=0;j<4;j++)oval(a-j,v-j*3,h-j,round(h*.75)-j,pink[j+1]);
     for(let j=0;j<11;j++)r(a-h+pick(h*2),v-pick(19),2,1,milk)
    }
    for(let j=0;j<7;j++)r(b-14+pick(31),y-66,2,6+pick(14),pink[3+j%2]);
    const a=x+side*34;
    plate(a-7,y-59,15,44,tile);
    for(const k of [-4,0,4])r(a+k,y-53,1,34,k?tile[2]:white);
    for(const k of [0,37])plate(a-11,y-58+k,23,8,tile);
    for(const k of [0,34])plate(a-10,y-56+k,21,4,brass);
    orb(a,y-54,5,brass);dot(a,y-54,2,mint)
   }
   for(let j=0;j<182;j++){
    const f=j*PI/181;
    for(const [i,k] of [navy,brass[3],gold,navy,tile[3],tile[5],navy].entries()){
     const d=[41,39,38,36,34,32,28][i];
     r(x+cos(f)*d-1,y-57-sin(f)*(d+3)-1,3,4,k)
    }
   }
   for(let j=-3;j<=3;j++){
    const a=PI/2+j*.313;orb(x+round(cos(a)*36),y-57-round(sin(a)*39),j?4:8,brass)
   }
   // Twisted trunk and two roots.
   const twig=(a,b,u,v,d)=>{
    line(a,b,u,v,navy,d+2);line(a+1,b,u+1,v,oak,d);line(a+1,b,u+1,v,rim,2)
   };
   twig(x-6,y-22,x-13,y-40,9);twig(x-13,y-40,x-2,y-62,8);
   for(const s of [-1,1]){
    twig(x-3,y-26,x+20*s,y-14,4);twig(x-3,y-48,x+s*18,y-64,4)
   }
   for(const [u,v,d] of [[0,-72,12],[-14,-64,12],[12,-63,11],[-3,-60,12],[2,-69,10]]){
    for(let j=0;j<5;j++)oval(x+u-j/2,y+v-j*2,d-j,d-j-2,pink[j+1]);
    for(let j=0;j<15;j++)r(x+u-8+pick(17),y+v-pick(14),2,2,j%2?milk:pink[3])
   }
   for(let i=0;i<4;i++)plate(x-22-i*2,y-18+i*4,45+i*4,6,tile);
   for(const [u,v,d] of [[-22,-29,8],[21,-29,8],[-13,-38,8],[13,-38,8],[0,-44,9]]){
    for(let j=0;j<23;j++){
     const f=j/22,h=round(1+d*sin(f*PI)),cx=x+u*(1-f),cy=y+v*(1-f)-f*23;
     oval(cx,cy,h,h,j<10?pink[5]:j<18?pink[4]:pink[3])
    }
   }
   orb(x,y-26,6,brass);star(x,y-27,white);
   light(x,y-32,31,'#ffbbffc2');light(x,y-92,28,'#fff4ce8f');
   for(const a of [34,47,82,265,318,343,677,819,837,925,943]){
    const v=a<300?-241-pick(18):a<500?-185-pick(15):-245-pick(14);
    const high=a<300?29:a<500?16:22;
    oval(a,v+high+2,15,3,navy);oval(a,v+high,14,3,mint);
    r(a-3,v,6,high,navy);r(a-2,v,2,high,rim);r(a,v,1,high,oak);
    line(a,v+high-11,a-7,v+high-1,nut,2);line(a,v+high-10,a+7,v+high-1,nut,2);
    for(let i=0;i<4;i++)oval(a-i,v-i*3,13-i,10-i,pink[i+1]);
    for(let j=0;j<15;j++)r(a-9+pick(19),v-pick(18),2,1,milk)
   }
  }
  // The Awakening. A massive obsidian gate and paired golden wings rise
  // over the final landing. A pointed star sits inside the open iris.
  {
   const x=survey[15].x,y=survey[15].y-51;
   const black=['#181734','#292558','#423774','#6557a1','#9c80c9','#e6bbef'];
   for(const s of [-1,1]){
    for(let j=0;j<6;j++){
     const len=124-13*j;
     for(let k=0;k<len;k++){
      const f=k/len,u=x+s*(46+k),v=y+11+j*7-60*f*f+7*j*f;
      const d=round((1-f*f)*7)+1;
      r(u,v-d,2,d*2+2,black[0]);r(u,v-d+2,2,d*2-2,j%2?saffron:rim);
      r(u,v-d+2,2,d,white);r(u,v,2,d-1,butter)
     }
    }
    for(const j of [0,1,2]){
     const u=x+s*(90+j*23),v=y+19+j*8;
     plate(u-5,v-6,11,27-4*j,black);plate(u-8,v-9,17,7,brass);
     orb(u,v-12,5,black);star(u,v-13,butter);
     for(let i=0;i<12;i++)r(u-6+round(i*.5),v+19-4*j+i,13-i,1,black[2+i%2])
    }
   }
   for(const [i,k] of [black[0],rim,butter,black[1],black[2],black[0],saffron,white,black[1],'#7b4885','#c75874','#ff9b53',gold,white].entries())
    dot(x,y,[66,64,62,60,54,50,46,43,41,39,36,31,26,21][i],k);
   for(let j=0;j<24;j++){
    const a=j*PI/12,p=j%3?brass:roofGold;
    const u=x+round(55*cos(a)),v=y+round(55*sin(a));
    if(j%3===0)for(let i=0;i<19;i++){
     const d=round(10-i*.49),a0=56+i,b=x+round(a0*cos(a)),t=y+round(a0*sin(a));
     line(b-d*sin(a),t+d*cos(a),b+d*sin(a),t-d*cos(a),black[0],3);
     line(b-(d-2)*sin(a),t+(d-2)*cos(a),b,t,gold,2);
     line(b,t,b+(d-2)*sin(a),t-(d-2)*cos(a),rim,2)
    }
    orb(u,v,j%3?4:7,p);
    if(j%3===0)star(u,v-2,white);
    const rad=j%3?27:37;
    line(x,y,x+cos(a)*rad,y+sin(a)*rad,white,2)
   }
   for(let j=-34;j<=34;j++){
    const d=round(2+17*(1-abs(j/34))**3);
    r(x-d,y+j,2*d+1,1,black[0]);r(x-d+2,y+j,2*d-3,1,black[2])
   }
   for(let j=-31;j<=31;j++){
    const d=round(2+10*(1-abs(j/31))**4);
    r(x+j,y-d,1,2*d+1,black[0]);r(x+j,y-d+2,1,2*d-3,saffron)
   }
   for(let j=-16;j<=16;j++){
    const d=round(11*(1-abs(j/16)));
    r(x-d,y+j,2*d+1,1,gold);r(x-round(d*.55),y+j,round(d*1.1),1,white)
   }
   for(let j=0;j<6;j++){
    const l=27+j*7;
    plate(x-l,y+47+4*j,2*l+1,6,j===0||j===5?brass:black);
    r(x-l+4,y+48+4*j,l*2-7,1,gold)
   }
   light(x,y,54,'#ffad4c73')
  }
  // Starfall. The telescope, wisteria and detached mirror keys match the
  // harbour. The gold stars are also visible against the water at map fit.
  {
   const {x,y}=survey[11];
   const violet=[ink,'#352357','#633d9b','#8a57c5','#dd92f0','#ffdffc'];
   const jade=[navy,'#154974','#166486','#188eaa','#5cd7d1','#e6ffdb'];
   const shell=[ink,'#764456','#bb806f','#eba86f','#ffe5a4','#fffdd5'];
   function orchid(u,v,d){
    r(u-2,v-d-5,5,d+7,nut);r(u-1,v-d-5,2,d+7,rim);
    for(let i=-1;i<=1;i++)tuft(u+i*d*.65,v-d*1.3-4+abs(i)*3,d-abs(i),violet.slice(1));
    for(let i=0;i<d*2;i++){
     const a=u-d*1.2+n(round(2.4*d)),b=v-d+n(6)-6;
     const l=2+n(d-1);
     r(a,b,2,l,violet[2]);r(a,b,1,l,violet[4]);r(a,b+l,1,1,violet[5])
    }
   }
   function sunstone(u,v,size){
    for(let i=-size;i<=size;i++){
     const k=1+round(size*(1-abs(i)/size)**2*.8);
     r(u-k-1,v+i,2*k+3,1,nut);r(u-k,v+i,k*2+1,1,gold);r(u-k,v+i,k+1,1,butter)
    }
    star(u,v,white);light(u,v,size*2.7,'#ffee7fa4')
   }
   for(const [dx,dy] of [[-107,-76],[120,-96],[-157,6]]){
    const u=x+dx,v=y+dy;
    oval(u,v+3,17,4,night);oval(u,v,18,4,mint);oval(u,v-1,15,3,saffron);
    plate(u-10,v-5,21,5,marble);plate(u-6,v-10,13,6,brass);
    sunstone(u,v-18,9)
   }
   for(let j=0;j<13;j++){
    const u=595+n(215),v=-109+n(105);
    if(abs(u-x)>66&&v<y-18)orchid(u,v,n(4)+6)
   }
   for(const [a,b,k] of [[-72,6,11],[-63,3,10],[62,-39,13],[79,-50,12],[99,-62,8]])orchid(x+a,y+b,k);
   base(x,y,63,jade);
   for(const s of [-1,1]){
    const u=x+46*s;
    wallBox(u,y-7,12,24,shell);plate(u-13,y-9,27,5,brass);
    for(let i=0;i<13;i++){
     const d=round(sqrt(13**2-i*i)),v=y-31-i;
     r(u-d-1,v,2*d+3,1,ink);r(u-d+1,v,2*d-1,1,jade[2]);r(u-d+1,v,d,1,jade[4]);
     for(let j=-1;j<=1;j++)r(u+round(j*d*.77),v,1,1,gold)
    }
    orb(u,y-45,3);plate(u-15,y-32,31,6,brass);
    windowAt(u-5,y-17);windowAt(u+5,y-17)
    house(x+34*s,y-2,10,12,marble,roofGreen,true)
   }
   wallBox(x,y-3,30,40,marble);
   for(const s of [-1,1]){
    for(const a of [16,25]){
     plate(x+s*a-3,y-35,7,32,shell);windowAt(x+s*a,y-20,roofBlue)
    }
    for(let j=0;j<3;j++)plate(x+s*36-8,y-3+j*3,17,4,brass)
   }
   for(let i=0;i<36;i++){
    const d=round(sqrt(36**2-i**2)),v=y-39-i;
    r(x-d-1,v,2*d+3,1,ink);
    r(x-d+1,v,2*d-1,1,jade[1]);
    if(d>2){
     r(x-d+1,v,d*1.68,1,jade[2]);r(x-d+2,v,d*1.29,1,jade[3]);r(x-d+3,v,max(1,d*.66),1,jade[4]);
     for(let j=-2;j<=2;j++){
      const u=x+round(.43*d*j);
      r(u-2,v,4,1,oak);r(u-2,v,3,1,gold);r(u-1,v,1,1,butter)
     }
    }
   }
   plate(x-8,y-78,17,5,brass);roof(x,y-79,9,9,jade,1);
   line(x,y-87,x,y-102,ink,2);line(x,y-87,x,y-102,gold);sunstone(x,y-103,5);
   flag(x-34,y-47,roofRed);
   plate(x-39,y-46,79,9,brass);plate(x-36,y-39,73,5,shell);
   for(let j=-5;j<=5;j++)r(x+j*7,y-44,2,4,nut);
   for(let i=0;i<4;i++)plate(x-14-i,y-6+i*3,29+2*i,4,marble);
   door(x,y-5,9,night);sunstone(x,y-25,7);
   // Brass spyglass angled towards the falling stars, with raised
   // collars and a cool blue lens at the upper rim.
   const tx=x+9,ty=y-57;
   const tube=(lo,hi,d,p)=>{
    for(let j=lo;j<=hi;j++){
     const u=tx+j,v=round(ty-j*.54);
     for(let k=-d;k<=d;k++){
      const tint=j===lo||j===hi||abs(k)===d?0:k>d*.61?1:k>d*.2?2:k<-.74*d?5:k<-.15*d?4:3;
      r(u-round(k*.55),v-k,2,2,p[tint])
     }
    }
   };
   tube(-15,13,6,brass);tube(1,29,9,shell);tube(24,47,11,brass);
   for(const j of [-13,1,18,25,41,46])tube(j,j+4,j>22?13:j>0?11:9,brass);
   const ux=tx+50,vy=ty-27;
   oval(ux,vy,9,12,ink);oval(ux,vy,7,10,sea);oval(ux-1,vy-2,6,8,mint);
   oval(ux-3,vy-4,3,5,milk);light(ux,vy,26,'#92fff99f');
   orb(x-3,y-48,10,brass);orb(x-3,y-48,6,jade);
   for(const s of [-1,1])orchid(x+55*s,y+1,9);
   for(const [a,b] of [[72,-93],[90,-89],[-31,-76],[-42,-86]]){
    star(x+a,y+b,white);light(x+a,y+b,11,'#ffffd4dd')
   }
  }
  // Below the new shore, shards of falling stars light up the reef.
  for(const [x,y,d] of [[717,50,6],[728,45,11],[768,26,7],[776,28,4]]){
   oval(x,y+1,d+4,4,'#289fc1');oval(x,y,d+2,3,sky);oval(x,y-1,d+1,2,saffron);
   for(let i=-d;i<=d;i++){
    const h=round((1-abs(i)/d)**2*d*.62);
    r(x-h-1,y-d+i,h*2+3,1,night);r(x-h,y-d+i,h*2+1,1,i<0?sky:lavender);
    r(x-h,y-d+i,h+1,1,i<0?white:mint)
   }
   light(x,y-d,14,'#70fff391');star(x,y-d-2,white)
  }
  for(const [x,y] of [[58,2],[115,-131],[252,11],[508,-114],[826,-74],[798,46],[941,159],[950,109],[756,228],[920,208],[86,127],[113,163],[206,183],[240,107],[293,177],[58,712],[92,705],[843,699],[954,644],[487,117],[225,282],[422,279]]){
   clouds.push([x,y,round(18+rand()*25),n(1000)])
  }
  function sail(x,y){
   oval(x,y+1,16,3,night);oval(x,y-1,15,3,nut);r(x-13,y-3,27,2,rim);
   r(x,y-26,2,25,nut);
   for(let j=0;j<16;j++){
    const d=round(j*.77)+1;
    r(x-d,y-22+j,d,1,j<12?white:coral);
    r(x+2,y-22+j,d*.72,1,j<12?butter:red)
   }
   r(x+1,y-27,8,2,coral);wave.push([x,y+5,0,3])
  }
  sail(301,-13);sail(282,614);sail(595,583);sail(713,498);sail(277,218);sail(804,221);
  for(let j=0;j<550;j++){
   const x=n(w),y=n(h);
   if(water(x,y)&&n(2))lights.push([x,y,0,n(4000)])
  }
  // End static layer.
  c.putImageData(page,0,0);c.translate(0,north);
  for(const [x,y,a,k] of lights)if(a){
   const grad=c.createRadialGradient(x,y,0,x,y,a);
   grad.addColorStop(0,k);grad.addColorStop(1,k.slice(0,7)+'00');
   c.fillStyle=grad;c.fillRect(x-a,y-a,a*2,a*2)
  }
  for(let i=0;i<clouds.length;i++){
   const [x,y,a]=clouds[i],cloud=tileCanvas(a*2+16,36),pen=cloud.getContext('2d');
   for(const [shift,tint] of [[3,'#568aaa'],[1,'#b0e7f2'],[-1,'#f9fffa']]){
    for(let j=-3;j<=3;j++){
     const u=a+8+j*a*.26,v=22+shift,d=round((4-abs(j))*2.8+a*.145);
     for(let b=0;b<d;b++){
      const f=round(sqrt(d*d-b*b));pen.fillStyle=tint;pen.fillRect(round(u)-f,v-b,f*2+1,1)
     }
    }
   }
   clouds[i].push(cloud)
  }
  return cv
 }
 return function drawAtlasArt(c,t=0,still=false){
  c.save();c.beginPath();c.rect(0,0,w,atlasH);c.clip();c.imageSmoothingEnabled=false;
  c.drawImage(chart=chart??bake(),0,0);
  if(still){c.restore();return}
  c.translate(0,north);
  const r=pencil(c);
  const alpha=c.globalAlpha;
  for(const [x,y,p,k] of wave){
   const f=(t+p)%3400/3400;
   if(f>.46)continue;
   const v=round(sin(f*6.8)*(3+k)),u=x+round(f*13);
   r(u-v,y,v*2+1,1,k>1?'#abfff2':'#67d7ec')
  }
  for(const [x,y,a,f] of lights){
   if(a||((f+t)%3900)>270)continue;
   r(x-2,y,5,1,milk);r(x,y-2,1,5,milk)
  }
  for(const [x,y] of stacks){
   for(let i=0;i<8;i++){
    const f=(t/2130+i*.125+x*.0013)%1;
    const d=round(2+4*f),u=x+f*8+sin(f*6)*2,v=y-27*f;
    c.globalAlpha=alpha*(1-f)*.56;
    r(u-d,v-d+1,2*d+1,d*2-1,'#f8c0a2');
    r(u-d+1,v-d,2*d-2,2,'#ffe2b3')
   }
  }
  c.globalAlpha=alpha;
  for(const [x,y] of embers){
   for(let i=0;i<35;i++){
    const f=(t/1450+i*.178)%1,u=x+sin(i*9.15)*(8+35*f),v=y-(16+i*.98)*f;
    r(u,v,i%2+1,3-round(f*2),i%5?i%2?gold:coral:butter)
   }
  }
  for(const [i,[x,y,d]] of mills.entries()){
   const a=i*2+t*(d===20?.00056:.00038);
   for(let j=0;j<4;j++){
    const k=a+j*PI/2,u=sin(k),v=cos(k);
    for(let z=3;z<=d;z++){
     const a=z<d*.36?0:floor(z*.29);
     for(let f=-1;f<=a;f++){
      const color=f===-1||f===a||z===d?nut:z<=d*.36||z%5===0?rim:f===0?gold:white;
      r(x+u*z-v*f,y+v*z+u*f,2,2,color)
     }
    }
   }
   r(x-3,y-3,8,8,ink);r(x-2,y-2,6,6,rim);r(x-1,y-1,3,3,butter)
  }
  for(const [x,y,d,p,cloud] of clouds){
   c.globalAlpha=alpha*(x>770?.72:.67);
   c.drawImage(cloud,round(x-d+sin(t/5100+p)*11),round(y-20+sin(t/2312+p)*2))
  }
  c.globalAlpha=alpha;
  const signal=sin(t/693),x=survey[10].x,y=survey[10].y-71;
  // A low-resolution sweep points past the harbour to the new horizon.
  const dy=-.23+.14*sin(t/1730);
  for(let i=8;i<118;i+=2){
   const d=round(2+i*.075),v=y+round(i*dy);
   c.globalAlpha=alpha*(1-i/118)*(.3+.13*signal);r(x-i,v-d,2,d*2+1,butter)
  }
  c.globalAlpha=alpha*(.48+.32*signal);
  r(x-18,y,37,2,butter);r(x-1,y-12,3,25,white);
  for(const [u,v] of [[728,32],[768,17],[711,26]]){
   const d=round(2+1.4*sin(t/390+u));r(u-d,v,d*2+1,1,white);r(u,v-d,1,d*2+1,white)
  }
  c.globalAlpha=alpha;
  // Tides move around the glass. The long hand runs against the short one.
  const wx=survey[12].x,wy=survey[12].y;
  for(let i=0;i<3;i++)for(let j=0;j<60;j++){
   const a=i*2*PI/3+j*.018+t/1310,d=73+i*9+6*sin(j*.03+t/750);
   if((j+i*7)%34<6||sin(a)<-.2||sin(a)>.8)continue;
   r(wx+cos(a)*d,wy-31+sin(a)*d*.56,2,1+i%2,i===1?mint:milk)
  }
  for(const [a,len] of [[t/751-.8,11],[-t/6100-2.55,8]]){
   for(let j=1;j<=len;j++)r(wx-1+cos(a)*j,wy-61+sin(a)*j,3,3,navy)
  }
  r(wx-1,wy-61,3,3,red);
  for(let i=0;i<16;i++){
   const f=(i*.319+t/4600)%1,d=i%3===1?3:2;
   const u=wx+(i%2?1:-1)*(68+sin(i*6.2+t/1320)*5+7*(i%3)),v=wy-16-95*f;
   c.globalAlpha=alpha*min(1,6*f,6-6*f);
   r(u-d,v-d,2*d,1,mint);r(u+d-1,v-d,1,d*2,sky);r(u-d,v+d-1,d*2,1,aqua);r(u-d,v-d,1,d*2,sky);
   r(u-d+1,v-d+1,2,1,white)
  }
  c.globalAlpha=alpha;
  // One bronze clapper rocks slowly above the furnace.
  const bell=survey[13],swing=round(6*sin(t/451));
  for(let j=0;j<7;j++)r(bell.x-1+round(swing*j/6),bell.y-18+j,3,1,ink);
  r(bell.x-4+swing,bell.y-13,9,7,ink);r(bell.x-3+swing,bell.y-13,7,5,saffron);r(bell.x-3+swing,bell.y-13,4,3,butter);
  const sx0=survey[14].x,sy0=survey[14].y;
  for(let j=0;j<29;j++){
   const f=(j*.178+t/3200)%1,u=sx0+sin(j*8.54)*(16+f*68)+sin(j+t/393)*8,v=sy0-96+96*f;
   r(u,v,3,1,j%2?rose:white);r(u+1,v+1,2,1,milk)
  }
  for(const s of [-1,1])for(let j=0;j<6;j++){
   const f=(j*.718+t/1103)%1;
   r(sx0+s*(46+3*j),sy0-53+37*f,2,4+j%4,milk)
  }
  for(let j=0;j<36;j++){
   const a=j*PI/18+t*.00022,d=53+4*sin(j*7.5+t/670);
   r(survey[15].x+cos(a)*d,survey[15].y-51+sin(a)*d,2,2,j%3?gold:milk)
  }
  for(let j=0;j<42;j++){
   const f=(j*.238+t/3490)%1,u=survey[15].x+(j%2?1:-1)*(54+j*2.72),v=survey[15].y-19-97*f;
   c.globalAlpha=alpha*sin(f*PI);
   r(u,v,2,3,j%3?gold:white);if(j%5===0)r(u-2,v+1,6,1,milk)
  }
  c.globalAlpha=alpha;
  // Cold glints run along the objective lens. A meteor skims the water
  // beyond the western tower, brightening just before it disappears.
  const sx=survey[11].x,sy=survey[11].y;
  const flare=.52+.48*sin(t/450);
  c.globalAlpha=alpha*(.5+.5*flare);
  r(sx+43,sy-87,32,1,milk);r(sx+58,sy-102,2,33,white);
  const phase=t%5900/5900;
  if(phase<.55){
   const u=sx-64-phase*159,v=sy-121+phase*110;
   for(let j=0;j<41;j++){
    c.globalAlpha=alpha*sin(phase*PI/.55)*(1-j/41);
    r(u+j,v-j*.68,3,j<6?3:2,j<8?white:sky)
   }
   c.globalAlpha=alpha*sin(phase*PI/.55);r(u-5,v+1,12,1,milk);r(u,v-4,2,12,white)
  }
  c.restore()
 }
})();
;

// ── atlas-ui.js ──
'use strict';
// The chart opens from the title and the map button. Selection order alternates
// settlement and route so every destination is reachable without a precise tap.
const atlasSize=()=>districts.length+crossings.length;
function openAtlas(){
 const preview=modal?.type==='title',s=progress.roads;
 const index=s.active>=0?s.active*2+1:districtIndex(preview?progress.area:scene)*2;
 openPanel('atlas',{preview,index,zoom:1,x:atlasW/2,y:atlasH/2})
}
function dismissAtlas(){
 if(modal?.preview)openPanel('title');else closePanel()
}
function atlasSpot(k){
 if(k%2===1)return atlasPaths[(k-1)/2][4];
 const node=atlasNodes[k/2];return [node.x,node.y-16]
}
function focusAtlas(d,index){
 d.index=(index+atlasSize())%atlasSize();
 [d.x,d.y]=atlasSpot(d.index);sayLive(atlasInfo(d).name)
}
// The ninth checkpoint opens the last shore. The ferry completes the crossing.
function routeCleared(i,s=progress.roads){
 return s.won.includes(i)&&(i!==13||!s.petal||s.petal.legacy||s.petal.step===10)
}
function routesCleared(s){
 return s.won.length-Number(s.won.includes(13)&&!routeCleared(13,s))
}
function atlasInfo(d){
 if(!Number.isInteger(d.index)||d.index<0||d.index>=atlasSize())return {name:'',action:'Unavailable',fn:null};
 const i=Math.floor(d.index/2),s=progress.roads;
 const info={fn:null};
 if(d.index%2){
  const way=crossings[i],unlocked=roadOpen(i),won=routeCleared(i,s),here=s.active===i;
  const back=districtVisited(i+1)&&districtIndex()===i+1;
  info.name=way.name;
  info.top='ROUTE '+way.number+'   ·   '+(won?'CLEARED':unlocked?'OPEN':'LOCKED');
  info.line=districts[i].name+'  →  '+districts[i+1].name;
  info.detail=unlocked?roadWins(i)+'/'+rivalCount(i)+' rivals   ·   '+(s.notes.includes(i)?'Chart scrap found':'1 chart scrap'):districts[i].goal;
  if(unlocked&&i===14)info.detail=(roadWins(i)+(s.dawn?.rivals?.length||0))+'/16 rivals   ·   '+(s.dawn?.found?.length||0)+'/32 feathers';
  if(unlocked&&i===13)info.detail=(roadWins(i)+(s.petal?.rivals?.length||0))+'/21 rivals   ·   '+(s.petal?.step||0)+'/10 shore stops';
  info.action=here?'Return to route':unlocked?'Walk Route '+way.number:'Route locked';
  if(unlocked)info.fn=here?closePanel:()=>takeRoad(i,back);
 }else{
  const dst=districts[i],known=districtVisited(i),here=!onRoad()&&districtIndex()===i,opened=roadOpen(i-1);
  info.name=dst.name;info.line=dst.sites;
  info.top='REGION '+String(i+1).padStart(2,'0')+'   ·   '+(here?'YOU ARE HERE':known?'VISITED':opened?'NEXT STOP':'UNDISCOVERED');
  info.detail=known?districtDone(i)?i===districts.length-1?'The adventure is complete.':'Chapter complete   ·   '+crossings[i].name+' is open':dst.goal:opened?'Cross '+crossings[i-1].name+' to reach this region.':districts[i-1].goal;
  if(chartBeta&&i===districts.length-1&&progress.message){
   info.top='CHAPTER 3   ·   BETA COMPLETE';
   info.line='The Tidal Crest is yours.';
   info.detail='You can revisit the coast whenever you like.'
  }
  if(!chartBeta&&i===districts.length-1&&progress.finale?.done){
   info.top='REGION 16   ·   JOURNEY COMPLETE';
   info.line='Lyra’s Tideclaw has come home.';
   info.detail=s.notes.length===crossings.length?'The Lost Chart is whole. All 15 scraps found.':'Return to any route to finish the chart.'
  }
  if(here){info.action='Area map';info.fn=()=>openPanel('map')}
  else if(known){info.action='Travel here';info.fn=()=>travelKnown(i)}
  else if(opened){info.action='Walk Route '+crossings[i-1].number;info.fn=()=>takeRoad(i-1)}
  else info.action='Region locked'
 }
 if(d.index===3&&roadOpen(1)&&s.active!==1)info.action='Walk to Coral Steps';
 if(d.index===4&&s.active===1&&s.won.includes(1)){
  info.action='Cross to Moonwake Reef';info.fn=()=>go('eastRoad')
 }
 if(d.index===4&&progress.message)info.detail='Tidal Crest earned  ·  The crater lift leads to Cinder Cut';
 if(d.index===4&&s.active===2){info.action='Ride down to the reef';info.fn=()=>go('westRoad')}
 if(d.index===5&&roadOpen(2)&&s.active!==2){
  const down=districtIndex()===3&&s.won.includes(2);
  info.action=down?'Ride down to Cinder Cut':'Ride the crater lift';
  info.fn=()=>scene==='reef'?go('upLift'):scene==='ember'?go('downLift'):takeRoad(2,down)
 }
 if(d.index===6&&s.active===2&&s.won.includes(2)){
  info.action='Ride to Emberfall';info.fn=()=>go('eastRoad');
  info.detail='Cinder Cut cleared  ·  Take the lift at the east station.'
 }
 if(d.index===6&&progress.fire.crown)info.detail='Ember Crown earned  ·  Cinder opens the trail to Fernway.';
 if(d.index===6&&s.active===3){info.action='Walk back to Emberfall';info.fn=()=>go('westRoad')}
 if(d.index===7&&roadOpen(3)&&s.active!==3){
  info.action='Take the ash trail';info.fn=()=>scene==='ember'?go('cinder'):takeRoad(3)
 }
 if(d.index===7&&inWood()){
  info.action='Back to Fernway';info.fn=()=>scene==='wood'?go('trail'):takeRoad(3,true)
 }
 if(d.index===8&&s.active===3&&s.won.includes(3)){
  info.action='Enter Verdant Hollow';info.fn=()=>go('eastRoad');
  info.detail='Fernway cleared  ·  Continue past Hollow Watch.'
 }
 if(d.index===8&&progress.wood.read)info.detail='Verdant Sigil earned  ·  Terra opens the skyrail to Copper Heights.';
 if(d.index===8&&s.active===4){info.action='Ride to Verdant Hollow';info.fn=()=>go('westRoad')}
 if(d.index===9&&roadOpen(4)&&s.active!==4){
  info.action='Board the skyrail';info.fn=()=>scene==='wood'?go('terra'):takeRoad(4)
 }
 if(d.index===9&&onMountain()){
  info.action='Back to Copper Heights';info.fn=()=>scene==='spire'?go('train'):takeRoad(4,true)
 }
 if(d.index===10&&s.active===4&&s.won.includes(4)){
  info.action='Ride to Stormspire';info.fn=()=>go('eastRoad');
  info.detail='The mountain line is clear. Board at East Station.'
 }
 if(d.index===10&&s.active===5){info.action='Tram to the High Array';info.fn=()=>go('westRoad')}
 if(d.index===11&&roadOpen(5)&&s.active!==5){
  info.action='Board the sky tram';info.fn=()=>scene==='summit'?go('tram'):takeRoad(5);
  info.detail='Trace the distress call across Aurora Spine.'
 }
 if(d.index===11&&inSnow()){
  info.action='Back to Aurora Spine';info.fn=()=>scene==='pass'?go('cableHome'):takeRoad(5,true)
 }
 if(d.index===12&&s.active===5&&s.won.includes(5)){
  info.action='Ride to Frostlock Pass';info.fn=()=>go('eastRoad');
  info.detail='Board the last gondola for the village.'
 }
 if(d.index===12&&s.active===6){info.action='Airship to Frostlock';info.fn=()=>go('westRoad')}
 if(d.index===13&&roadOpen(6)&&s.active!==6){
  info.action='Board the airship';info.fn=()=>inSnow()?(scene==='pass'?go('skyDock'):boardShip('reach')):takeRoad(6);
  info.detail='Follow the shadow of Flight 07 through the floating islands.'
 }
 if(d.index===13&&inWind()){
  info.action='Airship to Cloudwalk';info.fn=()=>scene==='reach'?go('airHome'):takeRoad(6,true)
 }
 if(d.index===14&&s.active===6&&s.won.includes(6)){
  info.action='Fly to Skyreach';info.fn=()=>go('eastRoad');
  info.detail='Captain Sora is waiting in the harbour.'
 }
 if(d.index===14&&s.active===7){info.action='Lift to Skyreach';info.fn=()=>go('westRoad')}
 if(d.index===15&&roadOpen(7)&&s.active!==7){
  info.action='Ride to Foundry Run';info.fn=()=>scene==='reach'?go('ironDock'):inWind()?shaftRide(true):takeRoad(7);
  info.detail='Follow Iona’s trail from the broken glider to the last carriage.'
 }
 if(d.index===15&&inIron()){
  info.action='Walk to Foundry Run';info.fn=()=>scene==='iron'?go('upShaft'):takeRoad(7,true)
 }
 if(d.index===16&&s.active===7&&s.won.includes(7)){
  info.action='Enter Ironveil';info.fn=()=>go('eastRoad');
  info.detail='Follow the knocking to the old railway.'
 }
 if(d.index===16&&progress.iron.home)info.detail='Flight 07 is safe. Explore the city or return to the railway.';
 if(d.index===16&&s.active===8){info.action='Train to Ironveil';info.fn=()=>go('westRoad')}
 if(d.index===17&&roadOpen(8)&&s.active!==8){
  info.action='Ride to Lantern Marsh';info.fn=()=>scene==='iron'?go('fenPlatform'):takeRoad(8);
  info.detail='Trace the missing fireflies with Iona on the way to Glassfen.'
 }
 if(d.index===17&&inFen()){
  info.action='Walk to Lantern Marsh';info.fn=()=>scene==='fen'?go('fenRail'):takeRoad(8,true)
 }
 if(d.index===18&&s.active===8&&s.won.includes(8)){
  info.action='Enter Glassfen';info.fn=()=>go('eastRoad');
  info.detail='Meet Terra at the south platform.'
 }
 if(d.index===18&&progress.fen.plant)info.detail='The glass lily has opened. Revisit the ruins or explore the floating gardens.';
 if(d.index===18&&s.active===9){info.action='Sail to Glassfen';info.fn=()=>go('westRoad')}
 if(d.index===19&&roadOpen(9)&&s.active!==9){
  info.action='Sail to Beacon Strait';info.fn=()=>scene==='fen'?go('strait'):takeRoad(9);
  info.detail='Follow Iona and investigate the ferry caught at 11:59.'
 }
 if(d.index===19&&inDusk()){
  info.action='Return to Beacon Strait';info.fn=()=>scene==='dusk'?go('straitBack'):takeRoad(9,true)
 }
 if(d.index===20&&s.active===9&&s.won.includes(9)){
  info.action='Enter Duskport';info.fn=()=>go('eastRoad');
  info.detail='Find Keeper Marina on the south bridge and bring the midnight ferry home.'
 }
 if(d.index===20&&s.active===10){info.action='Sail to Duskport';info.fn=()=>go('westRoad')}
 if(d.index===21&&roadOpen(10)&&s.active!==10){
  info.action='Sail to Mirror Shoals';info.fn=()=>scene==='nightferry'||scene==='dusk'?nextShoals():takeRoad(10);
  info.detail='Board the midnight ferry and look for the second passenger.'
 }
 if(d.index===21&&inStar()){
  info.action='Return to Mirror Shoals';info.fn=()=>scene==='starfall'?go('starBoat'):takeRoad(10,true)
 }
 if(d.index===22&&s.active===10&&s.won.includes(10)&&!mirrorShoals.tracing()){
  info.action='Enter Starfall Isles';info.fn=()=>go('eastRoad');info.detail='Meet Pilot Iona at Dawn Quay.'
 }else if(d.index===22&&progress.star.done)info.detail='The Sky Below complete   ·   '+progress.star.stones.length+' / 24 fragments';
 if(d.index===22&&s.active===11){
  info.action='Surface at Starfall';info.fn=()=>go('westRoad')
 }
 if(d.index===23&&roadOpen(11)&&s.active!==11){
  info.action='Dive Route 12';info.fn=beginTrench;
  info.detail=progress.star.reply==='map'?'Follow Lyra’s coordinates in Marina’s diving bell.':'Take Riven’s service pod down the sealed shaft.'
 }
 if(d.index===23&&inDeep()){
  info.action='Return to Pearl Trench';info.fn=()=>scene==='undersea'?go('returnPod'):takeRoad(11,true,true)
 }
 if(d.index===24&&s.active===11&&s.won.includes(11)&&!pearlTrench.tracing()){
  info.action='Enter The Undersea';info.fn=()=>go('eastRoad');
  info.detail=deepMapPath()?'Meet Marina by the clock tower.':'Find Riven by the eastern pump.'
 }else if(d.index===24&&progress.deep.done)info.detail='The Heartstone   ·   '+progress.deep.drops.length+' / 28 glass drops';
 if(d.index===24&&s.active===12){info.action='Return to The Undersea';info.fn=()=>go('westRoad')}
 if(d.index===25&&roadOpen(12)){
  info.detail=(roadWins(12)+s.rift.rivals.length)+' / 20 rivals   ·   '+s.rift.found.length+' / 30 stamps';
  if(s.active!==12){
   info.action=progress.field.cleared.includes(12)?'Board the Cinder Line':'Find Riptalon';
   info.fn=beginRift
  }else if(s.won.includes(12)&&!cinderfallRift.canCross())info.detail='Passenger roll   ·   Read the last line to open the lift.'
 }
 if(d.index===25&&inKiln()){
  info.action='Return to Cinderfall Rift';info.fn=()=>scene==='emberdeep'?go('riftLift'):takeRoad(12,true)
 }
 if(d.index===26&&s.active===12&&s.won.includes(12)&&cinderfallRift.canCross()){
  info.action='Descend to Emberdeep';info.fn=()=>go('eastRoad');
  info.detail='Find Warden Cinder at the foot of the lift.'
 }else if(d.index===26&&progress.kiln.arrived){
  info.detail=(progress.kiln.done?'First cast':'The First Bell')+'   ·   '+progress.kiln.chips.length+' / 32 Bell Chips';
 }
 if(d.index===26&&s.active===13){info.action='Return to Emberdeep';info.fn=()=>go('westRoad')}
 if(d.index===27&&roadOpen(13)){
  info.detail=(roadWins(13)+s.petal.rivals.length)+' / 21 rivals   ·   '+s.petal.found.length+' / 32 Dew Pearls';
  if(s.active!==13){
   info.action=progress.field.cleared.includes(13)?'Walk Moonpetal Way':'Find Bouldrake';
   info.fn=beginPetal
  }else if(s.won.includes(13)&&!moonpetalWay.canCross())info.detail='Waiting shore   ·   Launch the paper ferry.'
 }
 if(d.index===27&&inOrigin()){
  info.action='Return to Moonpetal Way';info.fn=()=>scene==='sourcehall'?guideSpring(()=>go('moonstone')):go('moonstone')
 }
 if(d.index===28){
  if(progress.origin.arrived)info.detail=progress.origin.letters+' / 5 memories   ·   '+progress.origin.stamps.length+' / 32 stamps';
  if(inOrigin()){info.action='Spring map';info.fn=()=>openPanel('map')}
  else if(s.active===13&&s.won.includes(13)&&moonpetalWay.canCross()){
   info.action='Follow the paper ferry';info.fn=()=>go('eastRoad')
  }else{info.action='Reach the paper ferry';info.fn=null}
 }
 if(d.index===28&&s.active===14){info.action='Walk to Skylark Lodge';info.fn=()=>go('westRoad')}
 if(d.index===28&&atLodge()){info.action='Walk to The Wellspring';info.fn=()=>go('lodgeWest')}
 if(d.index===29&&roadOpen(14)){
  info.detail=(roadWins(14)+s.dawn.rivals.length)+' / 16 rivals   ·   '+s.dawn.found.length+' / 32 feathers';
  if(s.active!==14){
   info.action=progress.field.cleared.includes(14)?'Climb Dawn Ascent':'Find Scorpionyx';
   info.fn=beginAscent
  }
 }
 if(d.index===29&&inFinale()){
  info.action='Return to Dawn Ascent';info.fn=()=>navigateLight('awakening','skyWay')
 }
 if(d.index===30){
  if(inFinale()){info.action=scene==='skyvault'?'Vault map':'Citadel map';info.fn=()=>openPanel('map')}
  else if(s.active===14&&s.won.includes(14)){
   info.action='Enter the Citadel';info.fn=()=>go('eastRoad')
  }
  if(!s.won.includes(14)){info.action='Finish Dawn Ascent';info.fn=null}
  if(progress.finale.arrived&&!progress.finale.done)info.detail=progress.finale.echoes+' / 5 echoes   ·   '+progress.finale.seals.length+' / 3 anchors   ·   '+progress.finale.tokens.length+' / 24 keepsakes'
 }
 if(d.index>30)info.fn=null;
 if(d.preview){info.fn=()=>loadSlot();info.action=progress.stage?'Resume journey':'Begin in Genesis'}
 return info
}
function atlasRect(){
 const wide=W>H*1.23&&W>=568;
 if(wide){
  const sw=Math.min(327,W*.369),h=H-73;
  return {x:10,y:60,w:W-sw-25,h,wide,L:W-sw-4,C:sw-10,A:60,b:H-13}
 }
 const y=H<590?53:66,b=H-12,card=Math.min(239,Math.max(165,H*.28));
 return {x:8,y,w:W-16,h:b-y-card-10,wide,L:8,C:W-16,A:b-card,b}
}
function atlasZoom(d,level){
 if(chartBeta)return;
 const z=clamp(level,1,3.4);
 if(d.zoom===1&&z>1)[d.x,d.y]=atlasSpot(d.index);
 d.zoom=z
}
function fittedAtlas(d,r){
 const z=Math.min(r.w/atlasW,r.h/atlasH)*d.zoom;
 d.x=z*atlasW<r.w?atlasW*.5:clamp(d.x,r.w/(2*z),atlasW-r.w/(2*z));
 d.y=z*atlasH<r.h?atlasH*.5:clamp(d.y,r.h/(2*z),atlasH-r.h/(2*z));
 return {z,l:r.x+r.w*.5-z*d.x,u:r.y+r.h*.5-z*d.y}
}
// The three coastal stops share a single stretch of ocean in the full chart.
// Keep their local map at a readable scale, with a full touch row per stop.
function coastalAtlas(d){
 const t=reduced?0:now,info=atlasInfo(d),s=progress.roads,wide=W>H*1.12&&W>=460;
 const hTop=H<350?45:57,b=H-10,gap=H<350?3:6;
 const w=Math.min(wide?W*.54:W-20,592),x=wide?10:(W-w)/2;
 const card=wide?b-hTop:clamp(H*.28,149,226);
 const L=wide?x+w+10:x,C=wide?W-L-10:w,A=b-card;
 const h=wide?card:A-hTop-9,small=card<188;
 const photo=h>=310?Math.min(h-230,w*.32):0;
 const listY=hTop+photo+(photo?7:0),row=(hTop+h-listY-4*gap)/5;
 g.fillStyle='#0a1d32';g.fillRect(0,0,W,H);
 text('World map',15,hTop*.49,Math.min(22,W*.052),cream,'left',900,W*.33);
 text(s.won.length+'/2 routes   ·   '+s.notes.length+'/2 scraps',W-55,hTop*.49,13,aqua,'right',700,W*.45);
 closeButton(W-27,hTop*.49,dismissAtlas);
 function art(u,v,a,b,cx,cy,scale){
  g.save();g.beginPath();g.roundRect(u,v,a,b,10);g.clip();
  g.translate(u+a*.5,v+b*.5);g.scale(scale,scale);g.translate(-cx,-cy);
  g.imageSmoothingEnabled=false;drawAtlasArt(g,t,reduced||a<100);g.restore()
 }
 if(photo)art(x,hTop,w,photo,438,atlasH-126,w/864);
 for(let i=0;i<atlasSize();i++){
  const j=i>>1,way=!!(i%2),chosen=d.index===i,y=listY+i*(row+gap),m=y+row*.5;
  const label=way?'Route '+crossings[j].number:districts[j].name,cleared=way?s.won.includes(j):districtDone(j);
  const known=way?roadOpen(j):districtVisited(j)||roadOpen(j-1);
  const tile=Math.min(92,w*.23,row*1.52),left=x+tile+15;
  box(x,y,w,row,10,chosen?'#29506a':way?'#0f293f':'#1a3551',chosen?gold:'#3b5a72',chosen?2:1);
  if(way){
   const mid=x+tile*.5+3;
   box(mid-1,y,2,row,1,'#4f798a');
   disk(mid,m,Math.min(row*.4,18),chosen?gold:cleared?aqua:ink,chosen?gold:aqua,1.5);
   text(crossings[j].number,mid,m,12,chosen||cleared?ink:cream,'center',900)
  }else{
   const p=atlasNodes[j];
   art(x+3,y+3,tile,row-6,p.x,p.y-36,Math.max(tile/171,(row-6)/136))
  }
  text(way?crossings[j].name:label,left,m,way?14:16,chosen?gold:cream,'left',800,w-tile-90);
  text(cleared?'✓':known?'›':'Locked',x+w-14,m,known||cleared?20:12,chosen?gold:cleared?aqua:dim,'right',800,55);
  hit(x,y,w,row,'Select '+label,()=>focusAtlas(d,i))
 }
 panel(L,A,C,card);
 const mid=L+C*.5,btnH=small?39:44,bot=b-btnH-12;
 text(info.top,mid,A+(small?16:23),12,aqua,'center',800,C-30);
 text(info.name,mid,A+(small?37:51),small?19:22,cream,'center',900,C-26);
 if(card>340){
  const [u,v]=atlasSpot(d.index);
  art(L+16,A+79,C-32,card-237,u,v-13,Math.max((C-32)/242,(card-237)/201))
 }
 if(wide&&card>=190){
  para(info.line,L+15,bot-77,C-30,13,cream,15);
  para(info.detail,L+15,bot-38,C-30,12,dim,14)
 }else{
  text(info.line,mid,bot-(small?36:53),14,cream,'center',700,C-24);
  text(info.detail,mid,bot-(small?16:27),13,dim,'center',600,C-24)
 }
 button(L+12,bot,C-24,btnH,info.action,info.fn,info.fn?'gold':'off')
}
function atlasScreen(d){
 if(chartBeta)return coastalAtlas(d);
 const t=reduced?0:now,r=atlasRect(),{x,y,w,h,wide,L,C,A,b}=r,{l,u,z}=fittedAtlas(d,r);
 const info=atlasInfo(d),s=progress.roads,small=b-A<209;
 g.fillStyle='#09192c';g.fillRect(0,0,W,H);
 text('World map',17,y*.47,Math.min(22,W*.049),cream,'left',900,W*.313);
 text(routesCleared(s)+'/'+crossings.length+' routes  ·  '+s.notes.length+'/'+crossings.length+' scraps',W-56,y*.47,W<440?12:14,aqua,'right',700,W*.45);
 closeButton(W-29,y*.47,dismissAtlas);
 box(x,y,w,h,14,'#103555','#46768c',1.5);
 g.save();g.beginPath();g.roundRect(x+1,y+1,w-2,h-2,13);g.clip();
 g.fillStyle='#123955';g.fillRect(x,y,w,h);
 for(let a=0;a<w;a+=32)for(let v=0;v<h;v+=32)g.fillRect(x+a,y+v,1,1);
 g.save();g.translate(l,u);g.scale(z,z);g.imageSmoothingEnabled=false;drawAtlasArt(g,t);g.restore();
 const here=s.active>=0?s.active*2+1:districtIndex(d.preview?progress.area:scene)*2;
 const choose=(k,dx,dy,dw,dh)=>{
  const x0=Math.max(dx,x),y0=Math.max(dy,y),x1=Math.min(dx+dw,x+w),y1=Math.min(dy+dh,y+h);
  if(x1-x0>9&&y1-y0>9)hit(x0,y0,x1-x0,y1-y0,'Select '+(k%2?'Route '+crossings[k>>1].number:districts[k>>1].name),()=>focusAtlas(d,k))
 };
 for(let k=0;k<atlasSize();k++){
  const [a,v]=atlasSpot(k),tx=l+z*a,ty=u+z*v,selected=k===d.index;
  const node=!(k%2),isHere=k===here,ok=node?districtVisited(k/2):routeCleared(k>>1,s);
  const edge=selected?gold:isHere||ok?aqua:'#b7cde0';
  if(node){
   const name=districts[k/2].name,sz=clamp(z*21,10,17),width=Math.min(196*z,name.length*sz*.65+14);
   const row=ty+z*44,ht=Math.max(16,sz+7);
   if(selected||isHere){
    const v=ty-Math.min(83*z,72)+Math.sin(t/289)*2;
    shape([[tx-7,v-6],[tx+7,v-6],[tx,v+3]],selected?gold:aqua,ink,1.5)
   }
   box(tx-width/2,row-ht/2,width,ht,5,selected?gold:'#10243af2',edge,selected?2:1);
   text(name,tx,row,sz,selected?ink:cream,'center',800,width-5);
   choose(k,tx-width*.5,ty-z*58,width,102*z+ht*.5)
  }else{
   const rad=clamp(z*20,10,17);
   disk(tx,ty,rad+1,'#0b1c33a5');disk(tx,ty,rad,selected?gold:ok?'#236965':'#1c314c',edge,selected?2:1);
   text(crossings[k>>1].number,tx,ty,clamp(z*16,10,15),selected?ink:cream,'center',800,rad*1.75);
   choose(k,tx-rad-5,ty-rad-6,2*rad+10,2*rad+12)
  }
 }
 g.restore();
 // Put zoom controls in the letterbox margins on tall screens.
 const mh=atlasH*z,gap=(h-mh)/2;
 const zy=y+h-47;
 if(gap>=50){
  text('Tap a place or numbered route',x+w/2,y+gap/2,14,cream,'center',700,w-18);
  if(gap>79){
   text('Gold shows your selection.  +  zooms in.',x+w/2,y+gap/2+23,12,dim,'center',600,w-18);
   const line=y+h-gap+(gap-47)*.50;
   text(info.top.startsWith('ROUTE')?'Walk to the rival and win to open the far gate.':'Complete each region to open the next route.',x+w/2,line,13,aqua,'center',600,w-18)
  }
  text('Drag when zoomed',x+14,zy+19,13,dim,'left',600,w-163)
 }
 const tools=gap>46||d.zoom>1;
 if(tools){
  button(x+w-141,zy,40,36,'−',()=>atlasZoom(d,d.zoom/1.55),d.zoom>1?'subtle':'off');
  button(x+w-95,zy,40,36,'Fit',()=>atlasZoom(d,1),'subtle');
  button(x+w-49,zy,40,36,'+',()=>atlasZoom(d,d.zoom*1.55),d.zoom<3.4?'sea':'off')
 }
 const centre=L+C/2,aw=C-24;
 panel(L,A,C,b-A);
 text(info.top,centre,A+(small?17:23),12,aqua,'center',800,C-100);
 text(info.name,centre,A+(small?40:51),small?19:23,cream,'center',900,C-95);
 button(L+10,A+12,35,38,'‹',()=>focusAtlas(d,d.index-1),'subtle');
 button(L+C-45,A+12,35,38,'›',()=>focusAtlas(d,d.index+1),'subtle');
 const footer=b-(small?53:64),fh=small?39:47;
 if(wide&&b-A>372){
  const smallH=Math.min(144,(b-A)*.30),m=A+82;
  g.save();g.beginPath();g.roundRect(L+14,m,C-28,smallH,8);g.clip();
  const [nx,ny]=atlasSpot(d.index);
  g.translate(centre,m+smallH*.58);g.scale(1.2,1.2);g.translate(-nx,-ny);g.imageSmoothingEnabled=false;drawAtlasArt(g,t);g.restore()
 }
 const space=footer-A-(wide&&b-A>372?Math.min(144,(b-A)*.30)+90:60);
 const off=footer-Math.max(46,Math.min(99,space-4));
 if(wide&&b-A>550){
  const mx=A+254;
  text('JOURNEY LOG',L+16,mx,12,aqua,'left',800,C-28);
  const lines=[districts.filter((d,i)=>districtVisited(i)).length+' of '+districts.length+' regions visited',s.won.length+' of '+crossings.length+' rivals defeated',s.notes.length+' of '+crossings.length+' chart scraps',progress.sightings.length+' of 16 sightings'];
  for(let i=0;i<4;i++)text(lines[i],L+16,mx+28+24*i,14,cream,'left',600,C-28)
 }
 if(wide&&space>88&&C>=238){
  para(info.line,L+15,off+1,C-30,13,cream,15);
  para(info.detail,L+15,off+46,C-30,13,dim,16)
 }else{
  if(wide&&C<238){
   para(info.line,L+13,footer-95,C-26,12,cream,14);
   para(info.detail,L+13,footer-45,C-26,12,dim,14)
  }else text(info.line,centre,footer-(small?39:59),14,cream,'center',700,aw);
  if(!(wide&&C<238))text(info.detail,centre,footer-(small?18:30),13,dim,'center',600,aw)
 }
 const btn=tools?'Locate':d.zoom>1?'Fit':'Zoom in';
 button(L+12,footer,aw*.32,fh,btn,()=>{
  if(!tools)atlasZoom(d,1.85);
  else{d.index=here;atlasZoom(d,1);focusAtlas(d,here)}
 },'subtle');
 button(L+19+aw*.32,footer,aw*.68-7,fh,info.action,info.fn,info.fn?'gold':'off')
}
let atlasDrag=null;
function startAtlasDrag(e,p){
 if(chartBeta||modal?.type!=='atlas')return false;
 const r=atlasRect(),button=buttons.slice().reverse().find(q=>p.x>=q.x&&p.x<=q.x+q.w&&p.y>=q.y&&p.y<=q.y+q.h);
 if(p.x<r.x||p.x>r.x+r.w||p.y<r.y||p.y>r.y+r.h||button&&!button.label.startsWith('Select '))return false;
 atlasDrag={id:e.pointerId,d:modal,sx:p.x,sy:p.y,x:modal.x,y:modal.y,z:fittedAtlas(modal,r).z,button};
 return true
}
function moveAtlasDrag(e,p){
 const a=atlasDrag;if(!a||a.id!==e.pointerId||a.d!==modal)return false;
 const dx=p.x-a.sx,dy=p.y-a.sy;
 if(Math.hypot(dx,dy)>6)a.moved=true;
 if(a.moved){modal.x=a.x-dx/a.z;modal.y=a.y-dy/a.z}return true
}
function finishAtlasDrag(e){
 const a=atlasDrag;if(!a||a.id!==e.pointerId)return;
 atlasDrag=null;if(e.type!=='pointerup'||a.d!==modal||a.moved)return;
 a.button?.fn();draw()
}
screenEl.addEventListener('wheel',e=>{
 if(modal?.type==='atlas'){e.preventDefault();atlasZoom(modal,modal.zoom*(e.deltaY>0?.8:1.25));draw()}
},{passive:false});
function atlasKey(k){
 const d=modal;
 if(k==='escape'||k==='m')dismissAtlas();
 else if(['arrowleft','arrowup','a','w'].includes(k))focusAtlas(d,d.index-1);
 else if(['arrowright','arrowdown','d','s'].includes(k))focusAtlas(d,d.index+1);
 else if([' ','e','enter'].includes(k))atlasInfo(d).fn?.();
 else if(k==='0')atlasZoom(d,1);
 else if(k==='+'||k==='=')atlasZoom(d,d.zoom*1.55);
 else if(k==='-')atlasZoom(d,d.zoom/1.55)
}
function startScreen(){
 const t=reduced?0:now,wide=W>H*1.2&&W>=480,small=H<454;
 const s=progress,playing=s.stage>0,road=s.roads.active;
 const w=Math.min(wide?W*.455:W-24,414),h=Math.min(chartBeta?H<510?196:231:small?292:H<678?318:368,H-14);
 const x=wide?W*.738-w/2:(W-w)/2,y=wide?H*.5-h*.5:H-h-Math.min(35,H*.035);
 const z=chartBeta?Math.max(W/810,H/241):Math.max(W/atlasW,H/atlasH);
 g.save();g.imageSmoothingEnabled=false;
 const mid=.607+Math.sin(t/6600)*.095;
 if(chartBeta)g.translate(W*.5-(426+Math.sin(t/8100)*19)*z,H-atlasH*z);
 else g.translate((W-atlasW*z)*mid,(H-atlasH*z)*.018);
 g.scale(z,z);drawAtlasArt(g,t);g.restore();
 const shade=g.createLinearGradient(0,0,0,H);
 shade.addColorStop(0,'#221735dd');shade.addColorStop(.36,'#18183b82');shade.addColorStop(1,'#0b1938e0');
 g.fillStyle=shade;g.fillRect(0,0,W,H);
 const l=wide?W*.253:W*.5,top=wide?H*.13:Math.min(105,H*.084),sz=Math.min(84,(wide?W*.462:W*.89)/6.85,H*.117);
 g.save();g.font='900 '+sz+'px "Arial Black",system-ui,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=sz*.16;
 g.strokeStyle='#111830';g.strokeText('SCANBORN',l,top+3);g.fillStyle='#ab512a';g.fillText('SCANBORN',l,top+4);g.fillStyle='#fff5d0';g.fillText('SCANBORN',l,top);g.restore();
 const tagW=Math.min(244,sz*5.8),tagY=top+sz*.63;
 box(l-tagW/2,tagY,tagW,31,7,'#172740',gold,1.5);
 text('THE LOST CHART',l,tagY+16,15,gold,'center',900,tagW-45);
 const gem=(u,v,d,k)=>shape([[u-d,v],[u,v-d],[u+d,v],[u,v+d]],k);
 for(const side of [-1,1])gem(l+side*(tagW/2-14),tagY+15,4,'#fff6af');
 const ground=wide?H*.95:y+1,room=ground-tagY-30;
 if(room>65){
  const span=Math.min(room*1.52,wide?W*.505:W*.99,660),base=ground-(room-span/1.52)*.37;
  const x0=l-span/2,v0=base-span/1.52;
  g.save();
  const aura=g.createRadialGradient(l,v0+span*.33,span*.06,l,v0+span*.33,span*.64);
  aura.addColorStop(0,'#2c155fc7');aura.addColorStop(.74,'#3729815c');aura.addColorStop(1,'#22172900');
  g.fillStyle=aura;g.fillRect(x0,v0,span,span*.66);
  g.shadowBlur=14;g.shadowColor='#080c2abb';g.shadowOffsetY=8;
  drawImageFit(chartBeta?'Abyssalord':'Krakenor',x0+span*.365,v0+Math.sin(t/824)*3,span*.63,span*.605);
  drawImageFit('Tideclaw',x0+.015*span,base-.436*span+Math.sin(t/739)*2,.401*span,.40*span,true);
  g.restore();
  for(let j=0;j<28;j++){
   const f=(t/3900+j*.618)%1,u=x0+span*(.1+.83*((j*.317)%1))+Math.sin(j*274+t/590)*6;
   g.globalAlpha=Math.min(1,f*6,(1-f)*4);
   const v=base-span*.606*(1-f);
   if(j%3===0)gem(u,v,2.4,'#fff3be');
   else{
    gem(u,v,2+j%2,j%2?'#ffffed':'#ffcc5e');
    if(j%4===0){g.fillStyle='#ffc88d91';g.fillRect(u-1,v-7,1.5,15)}
   }
  }
  g.globalAlpha=1
 }
 // Starting or resuming uses the full-width touch target. Chapter numbers
 // on the earlier shortcuts match the journal and preserve input labels.
 const cx=x+w/2,L=x+14,S=w-28,compact=h<310;
 const row=Math.min(49,Math.floor(h*.143)),gap=7,main=y+Math.round(h*.148);
 const start=main+row+Math.round(h*.105),base=y+h-row*2-gap-(compact?29:34);
 panel(x,y,w,h);
 if(chartBeta){
  const title=s.message?'Tidal Crest earned':playing?(road<0?areaNames[s.area]:crossings[road].name):'Genesis City   →   Moonwake Reef';
  text('BETA    /    CHAPTERS 1–3',cx,y+h*.11,13,aqua,'center',900,S);
  text(title,cx,y+h*.26,18,cream,'center',900,S-8);
  const bh=Math.min(48,h*.211);
  button(L,y+h*.375,S,bh,playing?'Continue':'Start journey',()=>loadSlot());
  button(L,y+h*.375+bh+8,S,bh,'World map',openAtlas,'sea');
  text(s.roads.won.length+'/2 routes cleared   ·   '+(canSave?'Local save':'Session only'),cx,y+h*.917,12,dim,'center',700,S);
  return
 }
 text('STORY    /    ALL 16 CHAPTERS',cx,y+h*.081,compact?11:13,'#ffe6a2','center',900,S);
 button(L,main,S,row+4,playing?'Continue':'Start journey',()=>loadSlot());
 const half=(S-8)*.54;
 button(L,start,half,row,'Preview the finale',previewFinale,'sea');
 button(L+half+8,start,S-half-8,row,'World map',openAtlas,'subtle');
 const status=s.finale?.done?'Journey complete   ·   '+s.roads.notes.length+' / '+crossings.length+' scraps':playing?(road<0?areaNames[s.area]:crossings[road].name)+'   ·   '+routesCleared(s.roads)+'/'+crossings.length+' routes cleared':districts.length+' regions   ·   '+crossings.length+' routes';
 text(status,cx,(main+row+4+start)/2+1,12,cream,'center',700,S);
 text('CHAPTER PREVIEWS   ·   NO SAVE OR EXP',cx,(start+row+base)/2+1,11,dim,'center',800,S);
 const labels=[['Duskport',previewDusk],['Starfall Isles',previewStar],['The Undersea',previewDeep],['Emberdeep',previewKiln],['The Wellspring',previewOrigin]];
 labels.forEach(([name,fn],i)=>{
  const count=i<3?3:2,a=(S-gap*(count-1))/count,u=L+(i<3?i:i-3)*(a+gap),v=base+(i<3?0:row+gap);
  box(u,v+2,a,row,9,'#102139');box(u,v,a,row,9,'#29425c','#496a85',1.25);
  text('CH. '+(11+i),u+a/2,v+row*.315,11,aqua,'center',800,a-10);
  text(name,u+a/2,v+row*.685,compact?12:13,'#f5f8fc','center',700,a-9);
  hit(u,v,a,row,'Preview '+name,fn)
 });
 text(canSave?'Previews won’t change your save':'Session only',cx,y+h-(compact?14:16),12,aqua,'center',700,S)
}
function roadPanel(d){
 const {i,n=0}=d,trainer=routeTrainer(i,n),way=crossings[i],clear=d.type==='routeClear',note=d.type==='chartNote';
 const {x,y,w,h,cx,b}=centered(440,note?353:444),small=h<382,S=w-32,L=x+16;
 const txt=note?'Chart scrap  '+way.number:clear?(routeCleared(i)?way.name+' cleared':roadWins(i)+' / '+rivalCount(i)+' rivals beaten'):trainer.name;
 text('ROUTE '+way.number+'   ·   '+way.name.toUpperCase(),L,y+24,12,aqua,'left',800,S-36);
 closeButton(x+w-29,y+25);
 text(txt,cx,y+(small?52:64),small?20:24,cream,'center',900,S);
 if(note){
  const top=y+(small?75:96);
  box(L,top,S,b-top-76,10,'#fff1c9',gold,2);
  const noteEnd=para(way.note,L+15,top+25,S-30,15,ink,20);
  if(i===12&&b-106-noteEnd>=32){
   // A child's sketch of the First Bell and Tideclaw's print on the Emberdeep scrap.
   const q=Math.min(1,(b-108-noteEnd)/53),p='#a35438',a='#ffcc68';
   g.save();g.translate(cx,(noteEnd+b-108)/2);g.scale(q,q);
   g.rotate(-.12);g.lineJoin='round';
   disk(-22,-20,4,a,p,2);disk(-22,15,5,p);
   g.beginPath();g.moveTo(-44,13);g.bezierCurveTo(-30,0,-44,-16,-22,-16);
   g.bezierCurveTo(-3,-17,-13,-1,0,13);g.closePath();
   g.fillStyle=a;g.fill();g.strokeStyle=p;g.lineWidth=2.5;g.stroke();
   box(-45,10,46,6,3,a,p,2);
   shape([[-22,-11],[-16,-1],[-22,7],[-28,-1]],p);
   g.rotate(.36);
   for(const m of [-1,0,1])shape([[26+m*12,-11+4*Math.abs(m)],[29+m*12,-23+4*Math.abs(m)],[33+m*12,-12+4*Math.abs(m)]],p);
   shape([[11,5],[19,-6],[34,-7],[42,3],[40,9],[25,6],[15,12]],p);
   g.restore()
  }
  if(i===13&&b-106-noteEnd>=32){
   const q=Math.min(1,(b-108-noteEnd)/53);
   g.save();g.translate(cx,(noteEnd+b-108)/2);g.scale(q,q);
   for(let j=0;j<5;j++){
    const x=(j-2)*29,y=Math.sin(j*2.3)*7;
    disk(x,y,7,'#d57999');
    for(let k=0;k<5;k++){
     const a=k*2*Math.PI/5+.34*j;
     disk(x+8*Math.cos(a),y+8*Math.sin(a),4.8,'#f6adc2','#aa4876',1)
    }
    disk(x,y,4,gold,'#994561',1)
   }
   g.restore()
  }
  if(i===14&&b-106-noteEnd>=32){
   const q=Math.min(1,(b-108-noteEnd)/57),brown='#964d35';
   g.save();g.translate(cx,(noteEnd+b-108)/2);g.scale(q,q);
   disk(0,1,26,'#fcc45e',brown,2);disk(0,1,20,'#fff9d1',brown,2);
   for(let j=0;j<8;j++){
    g.rotate(Math.PI/4);shape([[-4,-10],[0,j%2?-22:-15],[4,-10],[0,-4]],brown)
   }
   for(const s of [-1,1])for(let j=0;j<4;j++){
    const h=j*7-7;
    shape([[25*s,h],[(70-j*9)*s,h-14],[32*s,h+6],[24*s,h+5]],j%2?'#ffbd56':'#fff6c2',brown,1.5)
   }
   disk(0,1,5,brown);g.restore()
  }
  text(progress.roads.notes.length===crossings.length?(chartBeta?'Both coastal scraps found':'The Lost Chart is whole'):progress.roads.notes.length+' / '+crossings.length+' chart scraps',cx,b-98,14,'#895033','center',800,S-30);
  button(L,b-62,S,45,'Back to the trail',closePanel);return
 }
 const bottom=b-(small?130:160),top=y+(small?72:91),art=bottom-top;
 for(let j=0;j<3;j++){
  const ww=(S-12)/3,l=L+j*(ww+6),name=trainer.team[j];
  box(l,top,ww,art,9,'#11253d',clear?aqua:border,1);
  drawImageFit(name,l+4,top+4,ww-8,art-31);
  text(name,l+ww*.5,bottom-15,13,cream,'center',800,ww-6)
 }
 const trench=clear&&i===11&&pearlTrench.tracing();
 const rift=clear&&i===12&&cinderfallRift.tracing();
 const petal=clear&&i===13&&moonpetalWay.tracing();
 const dawn=clear&&i===14&&dawnAscent.tracing();
 const l1=clear?trainer.name+(d.again?' · Rematch won':trench||rift||petal||dawn?' · Victory':progress.roads.won.includes(i)?' · Route open':' · Victory'):useHostArena()?'Your squad faces all three, one at a time.':'Tideclaw faces all three, one at a time.';
 const fire=clear&&i===2&&cut.fire();
 const thorns=clear&&i===3&&fern.tangled();
 const stalled=clear&&i===4&&copper.fault();
 const distress=clear&&i===5&&aurora.investigating();
 const shoal=clear&&i===10&&mirrorShoals.tracing();
 const ferry=clear&&i===9&&beaconStrait.tracing();
 const lanterns=clear&&i===8&&lanternMarsh.tracing();
 const missing=clear&&(i===6&&cloudwalk.tracing()||i===7&&foundryRun.tracing());
 const blackout=clear&&i===0&&pier.outage(),surge=clear&&i===1&&steps.surge();
 const offer=clear&&i===14&&n===9&&!progress.roads.dawn.riven;
 const l2=offer?'Riven is waiting across the bridge.':dawn?'The Fourth Knock':petal?'The Waiting Shore':rift?'Someone Came Back':trench?'The Fourth Knock':shoal?'The Second Passenger':ferry?'The Missing Minute':lanterns?'The Borrowed Lights':missing?'The Missing Flight':distress?'The Ghost Transmission':stalled?'Emergency stop! Sparks on the east line.':thorns?'Thorns cover the east bridge!':fire?'Fire has cut off the east bridge!':surge?'A whirlpool is tearing up the causeway!':blackout?'The ferry lights just went out!':clear?(progress.roads.won.includes(i)?roadClues[i][0]:'Your team keeps its remaining HP.'):useHostArena()?(previewMode?'Preview battle · No EXP or rewards.':'Win to earn squad EXP and Seeker EXP.'):'Use Guard before a heavy hit. Follow the gold move.';
 text(l1,cx,bottom+(small?18:23),15,aqua,'center',700,S);
 text(l2,cx,bottom+(small?40:50),14,cream,'center',600,S);
 text(offer?'One last friendly battle? It’s your call.':dawn||petal||rift||trench||shoal||ferry||lanterns||missing?roadGoal().title:distress?aurora.goal().title:stalled?'Check in with the engineer by the rails.':thorns?'Find the forester by the bridge.':fire?'A torn barcode was found by the furnace.':surge?'Coralith broke free of a salvage barcode.':blackout?'Voltrix has escaped at the generator.':clear?(progress.roads.won.includes(i)?roadClues[i][1]:'Visit Town to heal or use a potion.'):'Rival '+(n+1)+' of '+rivalCount(i)+'  ·  '+districts[i+1].name,cx,bottom+(small?59:74),clear?14:13,clear?cream:dim,'center',600,S);
 const by=b-(small?55:66),bh=small?41:47;
 if(clear){
  const next=roadGoal();
  if(offer){
   button(L,by,S*.46-4,bh,'Meet Riven',()=>go('dawn_riven'),'sea');
   button(L+S*.46+4,by,S*.54-4,bh,'To the Citadel',()=>go('eastRoad'))
  }else{
   button(L,by,S*.31-4,bh,'Explore',closePanel,'subtle');
   button(L+S*.31+4,by,S*.69-4,bh,next.title,()=>go(next.target))
  }
 }else button(L,by,S,bh,n<roadWins(i)?'Rematch':'Challenge '+trainer.name.replace(/^Challenger /,''),()=>challengeRoad(i))
}
function roadJournal(){
 const s=progress.roads,i=s.active,way=crossings[i],q=roadGoal();
 const {x,y,w,h,cx,b}=centered(430,426),l=x+16,S=w-32,w2=(S-8)/2,small=h<370,r=small?39:47;
 text(way.name,l,y+27,20,cream,'left',900,S-41);closeButton(x+w-29,y+26);
 text(districts[i].name+'   →   '+districts[i+1].name,cx,y+57,14,aqua,'center',700,S);
 const base=b-14-r*4-24;
 if(!small){
  text(i===14?(roadWins(i)+s.dawn.rivals.length)+' / 16 rivals beaten':i===13?(roadWins(i)+s.petal.rivals.length)+' / 21 rivals beaten':i===12?(roadWins(i)+s.rift.rivals.length)+' / 20 rivals beaten':i===11?(roadWins(i)+s.trench.rivals.length)+' / 18 rivals beaten':i===10?(roadWins(i)+s.shoals.rivals.length)+' / 17 rivals beaten':i===9?(roadWins(i)+s.strait.rivals.length)+' / 15 rivals beaten':i===8?(roadWins(i)+s.marsh.rivals.length)+' / 14 rivals beaten':i===7?(roadWins(i)+s.foundry.rivals.length)+' / 12 rivals beaten':i===6?(roadWins(i)+s.cloud.rivals.length)+' / 10 rivals beaten':roadWins(i)+' / '+rivalCount(i)+' rivals beaten',l,y+93,16,cream);
  text((s.notes.includes(i)?'✓  ':'')+'Chart scrap    ·    '+s.notes.length+' of '+crossings.length+' found',l,y+120,14,dim)
 }
 button(l,base,S,r,q.title,()=>go(q.target));
 const sideBattle=i===14?['Sky rivals',()=>openPanel('map',{tab:1})]:i===13?['Shore rivals',()=>openPanel('map',{tab:1})]:i===12?['Rift rivals',()=>openPanel('map',{tab:1})]:i===11?['Trench rivals',()=>openPanel('map',{tab:1})]:i===10?['Island rivals',()=>openPanel('map',{tab:1})]:i===0&&roadWins(i)>0?['Angler Nori',()=>go('pierAngler')]:['Visit rival',()=>go(s.won.includes(i)?'roadRival':roadGoal().target)];
 const spots=[['World map',openAtlas],[i===0?'Pier map':i===1?'Steps map':i===2?'Cut map':i===3?'Fern map':i===4?'Rail map':i===5?'Spine map':i===6?'Sky map':i===7?'Run map':i===8?'Marsh map':i===9?'Strait map':i===10?'Shoals map':i===11?'Trench map':i===12?'Rift map':i===13?'Petal map':i===14?'Dawn map':'Area map',()=>openPanel('map')],sideBattle,['Chart scrap',()=>go('roadNote')],['Field guide',()=>openPanel('guide')],[previewMode?'Exit preview':'Title screen',()=>{remember(true);openPanel('title')}]];
 if(!previewMode&&chartHost.storyFirst)spots[5]=['Return to Journal',()=>{closePanel();fieldMenu.open('journal')}];
 spots.forEach(([label,fn],n)=>button(l+(n%2)*(w2+8),base+(1+Math.floor(n/2))*(r+8),w2,r,label,fn,n<2?'sea':'subtle'))
}
;
