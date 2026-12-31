'use strict';
// Beacon Strait. The causeway is the only continuous east-west crossing.
// Branches loop through the islands, with a shipping lane at each checkpoint.
function buildBeaconStrait(){
 const W=176,H=112,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d');
 const {floor,round,sin,cos,min,max,sqrt,abs,PI}=Math;
 const random=prng(268151),roll=n=>floor(random()*n),pick=a=>a[roll(a.length)];
 const blocked=new Set(),post={x:8,y:36};
 const strait={wake:[],shoals:[],buoys:[],lights:[],birds:[],smoke:[]};
 const ink='#10152f',deep='#16234a',slate='#30456e',steel='#527ca0',silver='#a1bed4',
  ice='#b8fbff',foam='#71ecd8',cyan='#37bcc8',ocean='#186995',blue='#1e487a',
  pine='#12404b',sea='#116661',jade='#1e9676',mint='#72dea0',lime='#d1ef85',
  cocoa='#482741',wine='#782f4b',red='#bf394a',coral='#f96252',peach='#ff9d6b',
  dark='#64374a',rust='#9e4c3b',brass='#ca7344',amber='#f79c44',gold='#ffcf61',
  pale='#fff0aa',white='#fffce0',pink='#ed8dbe';
 const seaTones=[deep,'#1c295a','#183363','#18416d','#1d4c7c','#205a83','#1a668a','#237d92','#239aab','#35bcc4'];
 const stone=[ink,deep,slate,'#4c577f','#665e80','#88708b','#9b838f','#c6a590','#e3b881','#f8d88d'];
 const grass=[pine,sea,'#177068','#16826c','#289271','#54ac70','#7acd79'];
 const timber=[cocoa,dark,'#894547','#a75a47','#b26850','#c77b51','#e38d53','#ffc879'];
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),cache=Object.create(null);
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function colour(k){
  const i=parseInt(k.slice(1),16);
  rgba[0]=i>>>16;rgba[1]=i>>>8;rgba[2]=i;rgba[3]=255;
  return cache[k]=word[0]
 }
 function r(x,y,a,b,k){
  const l=max(0,round(x)),v=min(w,round(x+a)),end=min(h,round(y+b));
  if(v<=l)return;
  const col=cache[k]??colour(k);
  for(let j=max(0,round(y));j<end;j++)pixels.fill(col,j*w+l,j*w+v)
 }
 function line(x,y,u,v,k,z=1){
  const count=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=count;j++)r(x+(u-x)*j/count,y+(v-y)*j/count,z,z,k)
 }
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const z=round(a*sqrt(1-(j/(b+.23))**2));r(x-z,y+j,z*2+1,1,k)
  }
 }
 function box(x,y,a,b,k,edge=ink){
  r(x-1,y-1,a+2,b+2,edge);r(x,y,a,b,k)
 }
 const glow=[],halo=(x,y,a,k)=>glow.push([x,y,a,k]);
 // A two-pixel survey drives both the shoreline and the collision grid.
 const stride=w>>1,at=(x,y)=>(y>>1)*stride+(x>>1);
 const field=()=>new Int16Array(stride*(h>>1)).fill(-100);
 const land=field(),trail=field(),pier=field(),dir=new Uint8Array(land.length);
 function survey(layer,radius,path){
  for(let j=2;j<path.length;j+=2){
   const a=px(path[j-2]),b=py(path[j-1]),u=px(path[j]),v=py(path[j+1]),dx=u-a,dy=v-b;
   const f=1/(dx*dx+dy*dy||1),margin=radius+19;
   const x0=max(0,min(a,u)-margin)&~1,y0=max(0,min(b,v)-margin)&~1;
   const x1=min(w,max(a,u)+margin),y1=min(h,max(b,v)+margin);
   for(let y=y0;y<y1;y+=2)for(let x=x0;x<x1;x+=2){
    const t=min(1,max(0,((x-a)*dx+(y-b)*dy)*f)),p=at(x,y);
    const d=round(radius-sqrt((x-a-dx*t)**2+(y-b-dy*t)**2));
    if(d<=layer[p])continue;
    layer[p]=d;
    if(layer===pier)dir[p]=+(abs(dx)<abs(dy))
   }
  }
 }
 function isle(tx,ty,a,b){
  const u=px(tx),v=py(ty);
  for(let y=max(0,v-b-24)&~1;y<min(h,v+b+24);y+=2)for(let x=max(0,u-a-24)&~1;x<min(w,u+a+24);x+=2){
   const i=at(x,y);
   land[i]=max(land[i],round((1-sqrt(((x-u)/a)**2+((y-v)/b)**2))*min(a,b)))
  }
 }
 const lane=(...p)=>{survey(land,55,p);survey(trail,16,p)};
 const jetty=(...p)=>survey(pier,23,p);
 const route=x=>roadY(9,x);
 // The ticket office and Glassfen landing.
 jetty(7,route(7),7,42,8,36,14,30,14,22,10,18);
 lane(8,36,4,29,4,22,10,18);isle(10,17,98,93);
 jetty(7,route(7),7,66,14,72,14,80,10,82,5,76,7,66);
 lane(10,82,11,90,5,95,4,87,10,82);isle(8,85,82,82);
 // Cliff gardens, a bell tower and the breakwater behind it.
 jetty(23,route(23),23,41,22,30,29,27,35,35,35,route(35));
 lane(22,30,22,20,29,18,33,24,29,27);isle(27,20,89,89);
 jetty(29,18,33,12,37,12);
 lane(26,route(26),24,70,31,73,36,67,36,route(36));
 jetty(24,70,24,81,30,86,36,79,36,67);
 lane(30,86,26,93,36,98,36,91,30,86);isle(30,85,114,96);
 // Tide pools and the winch over the salvage slips.
 lane(46,route(46),45,37,53,35,53,25,46,26,45,15);
 jetty(45,15,57,15,60,22,53,25);isle(53,24,102,88);
 jetty(53,35,61,39,61,route(61));
 jetty(48,route(48),48,68,57,68,60,75,54,84,46,83,48,68);
 lane(46,83,46,96,58,96,54,84);isle(54,84,105,96);
 // Signal masts face the harbour kitchens across the main bridge.
 jetty(73,route(73),73,40,81,32,85,39,85,route(85));
 lane(81,32,70,29,70,20,76,18,81,23,81,32);isle(76,17,97,95);
 jetty(81,23,85,18,85,12);
 jetty(71,route(71),71,72,80,72,84,65,84,route(84));
 lane(71,72,70,83,80,87,86,97);isle(79,86,99,88);
 jetty(80,72,80,87,73,96,86,97);
 // Lee of the sandbar. Two old stone paths meet at the lifeboat.
 lane(94,route(94),95,32,102,34,106,40,106,route(106));
 jetty(95,32,95,21,101,19,109,13);isle(101,19,91,80);
 lane(102,34,101,19);
 jetty(97,route(97),97,69,108,79,108,route(108));
 lane(97,69,94,81,100,88,107,95,110,89,108,79);
 isle(100,88,114,104);isle(95,82,67,72);
 // Blue glassworks and the south wharf.
 jetty(122,route(122),122,38,117,32,122,21);
 lane(122,21,132,15,133,26,129,32,122,38);isle(122,20,102,84);
 lane(118,route(118),118,73,125,80,133,76);
 jetty(133,route(133),133,76,127,91,118,90,118,73);
 lane(127,91,133,98);isle(127,91,93,90);
 // Beacon headland and the outer channel.
 lane(147,route(147),147,38,154,35,153,21,143,14,141,25,147,38);
 jetty(154,35,158,40,158,route(158));isle(153,20,106,98);
 jetty(145,route(145),145,72,157,68,157,route(157));
 jetty(145,72,146,90,155,99,155,85,146,90);
 lane(157,68,155,85);isle(146,90,86,75);
 // Duskport lookout. This shore is accessible after the final checkpoint.
 jetty(168,route(168),165,40,168,33,168,25);
 lane(168,25,172,13);isle(168,25,76,84);
 jetty(169,route(169),169,69,165,75,168,81,172,75,169,69);
 lane(168,81,171,95);isle(168,88,72,89);
 const spine=[];
 for(let x=4;x<=171;x+=3)spine.push(x,route(x));
 spine.push(171,route(171));survey(pier,37,spine);
 // Sheer channel edges ensure that no northern or southern path can
 // bypass a gate, even where the islands would otherwise touch.
 for(let gate=18;gate<=162;gate+=24){
  for(let x=px(gate)-14;x<=px(gate)+14;x+=2)for(let y=0;y<h;y+=2){
   const p=at(x,y);
   land[p]=trail[p]=-100;
   if(abs(y-py(route(gate)))>47)pier[p]=-100
  }
 }
 const sites=[[10,18,2,4],[30,86,2,6],[53,25,2,5],[54,84,2,4],[76,18,2,6],
  [100,88,3,3],[122,21,3,5],[146,90,2,3],[153,21,2,7],[80,87,3,4],[168,25,1,3]];
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const i=at(px(x),py(y));
  if(pier[i]<4&&land[i]<13)blocked.add(x+','+y)
 }
 for(const [x,y,a,b] of sites){
  for(let u=x-a;u<=x+a;u++)for(let v=y-b;v<y;v++)blocked.add(u+','+v)
 }
 // Twilight water, pale foam at the rocks, grass rim and flagstone paths.
 const sines=Float32Array.from({length:16384},(_,i)=>sin(i*PI/128)),s=j=>sines[j&16383];
 const stains=Uint8Array.from({length:16384},()=>roll(4));
 for(const palette of [seaTones,stone,grass,timber])for(const k of palette)colour(k);
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
  const i=at(x,y),j=y*w+x,swell=s(y*2+x)+s(5*x-4*y)+s(y*7+x*3);
  const d=land[i]+swell*2+roll(3),p=pier[i],u=trail[i]+swell+roll(3);
  let col;
  if(d>0){
   const speck=roll(4);
   col=grass[d<2?0:d<6?1:d<9?6:d<14?5:2+(speck>>1)+(swell>.2?1:0)];
   if(u>=0){
    const row=(y/10)|0,colX=(x+row%2*9)%18;
    col=stone[u<2?3:u<5?5:y%10===8||colX<2?6:7+(speck>1?1:0)]
   }
  }else{
   const wave=4.1+s(2*y+x*.28)+s(x*.63-y*.29)+s(y*6+s(3*x)*6)*.65+s(y*15+x)*.23;
   col=seaTones[floor(wave)+(roll(7)===0?1:0)];
   if(d>-17)col=d<-14?ocean:d<-12?cyan:d<-10?foam:d<-7?cyan:d<-4?blue:ink;
   if(land[i-stride*7]>0)col=stone[(x%14<2?1:2)+(y%6===0?1:0)];
   if(p>-5||pier[i-stride*6]>0)col=deep
  }
  if(p>=0){
   const a=dir[i]?x:y,b=dir[i]?y:x,z=b%12,grain=stains[((b/12|0)*53+(a>>5))&16383];
   col=timber[p<2?0:p<4?1:p<6?7:p<8?2:z===0?1:z===2?6:z===10?2:3+(grain>>1)];
   if(p>8&&z===6&&roll(7)===0)col=timber[5];
   if(p===10&&z===6)col=gold
  }
  pixels[j]=pixels[j+1]=pixels[j+w]=pixels[j+w+1]=cache[col]??colour(col)
 }
 const openSea=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&land[at(x,y)]<-18&&pier[at(x,y)]<-16;
 function vacant(x,y,a,b){
  for(let u=x-a;u<=x+a;u+=8)for(let v=y-b;v<=y+5;v+=8)if(!openSea(u,v))return false;
  return true
 }
 function sparkle(x,y,k){
  r(x-3,y,7,1,k);r(x,y-3,1,7,k);r(x-1,y-1,3,3,white)
 }
 function wake(x,y,a,k){
  r(x-a-2,y,2*a+5,1,cyan);r(x-a,y+1,2*a,1,k);
  r(x-5,y+4,a+3,1,foam);r(x-a-3,y+5,6,1,ice);
  strait.wake.push([x-4,y+6,roll(628)])
 }
 for(let j=0;j<14900;j++){
  const x=roll(w),y=roll(h),p=at(x,y);
  if(openSea(x,y)){
   const k=pick([blue,deep,ocean,seaTones[5],seaTones[6],seaTones[7]]);
   r(x,y,4+roll(16),1,k);r(x-3,y+2,5,1,k);
   if(!roll(18))strait.wake.push([x,y,roll(628)]);
   if(!roll(125)&&vacant(x,y,24,15))strait.shoals.push([x,y,roll(72)])
  }else if(land[p]>11&&pier[p]<-3&&trail[p]<-4){
   r(x-2,y,6,2,sea);r(x-1,y-4,2,5,grass[5]);r(x+2,y-2,2,3,mint);
   if(!roll(7)){r(x-3,y-4,3,3,pink);r(x-2,y-5,1,2,white);r(x+1,y-3,2,2,gold)}
  }
 }
 function rock(x,y,a,b){
  oval(x,y+2,a+3,4,blue);
  for(let j=0;j<b;j++){
   const cut=round(j*j*a/(b*b*1.28)),u=x-a+cut,v=y-j,z=a*2-cut*2;
   r(u-1,v,z+2,1,ink);r(u+1,v,z-2,1,j<3?deep:slate);
   r(u+1,v,round(z*.42),1,j<3?blue:steel);r(u+3,v,z*.14,1,j<3?steel:silver);
   if(j>=b-3)r(u+1,v,z-2,1,j===b-1?ice:silver)
  }
  wake(x,y+3,a,blue)
 }
 function pineTree(x,y,a){
  oval(x,y,a+2,5,deep);box(x-3,y-21,6,20,rust);
  for(let j=0;j<3;j++){
   const u=x+j-1,v=y-8-j*a*.74,z=a-j*2;
   for(let l=0;l<z*2;l+=2){
    const b=round(z-l*.48)+roll(3),p=v-l;
    r(u-b-1,p,b*2+3,2,ink);r(u-b,p,b*2,2,l<z*.6?pine:sea);
    r(u-b,p,b*.65,2,l<z*.6?sea:jade);
    if(l>z*1.2)r(u-b,p,b+1,2,mint)
   }
  }
 }
 for(let j=0;j<600;j++){
  const x=roll(w),y=roll(h),a=5+roll(11),b=a+roll(11);
  if(!vacant(x,y,a+6,b+5))continue;
  rock(x,y,a,b);
  if(!roll(5)&&a>10&&vacant(x,y,22,69)){
   rock(x+9,y+2,10,12);rock(x-11,y,7,10);
   oval(x,y-10,16,6,pine);oval(x,y-12,15,4,jade);
   pineTree(x,y-12,10+roll(5))
  }else if(!roll(4)){
   r(x-2,y-b-2,5,3,coral);r(x-1,y-b-3,2,2,pale)
  }
 }
 // Planted iron feet, cleats and light strings on the outer landing edges.
 function lamp(x,y,k,a=22){
  box(x-2,y-a,5,a,dark);r(x-1,y-a,1,a,amber);
  box(x-5,y-a-9,11,13,slate);r(x-3,y-a-8,7,10,k);
  r(x-1,y-a-7,3,7,white);box(x-6,y-a-12,13,3,rust);
  r(x-3,y-a-15,7,3,ink);r(x-1,y-a-16,3,2,gold);
  halo(x,y-a-4,28,k);strait.lights.push([x,y-a-4,k,0])
 }
 const posts=[];
 for(let y=4;y<h-4;y+=2)for(let x=4;x<w-4;x+=2){
  const i=at(x,y),prev=posts.at(-1);
  if(pier[i]<0||pier[i]>2||(dir[i]?y:x)%48!==8)continue;
  if(pier[i-1]>=0&&pier[i+1]>=0&&pier[i+stride]>=0&&pier[i-stride]>=0)continue;
  if(prev&&abs(x-prev[0])<14&&abs(y-prev[1])<14)continue;
  if(pier[i+stride]<0&&land[i]<0){
   box(x-4,y,9,19,dark);r(x-3,y+3,2,12,rust);wake(x,y+21,7,cyan)
  }
  posts.push([x,y])
 }
 for(const [x,y] of posts){
  box(x-4,y-10,9,15,dark);r(x-3,y-7,3,10,brass);
  box(x-6,y-12,13,5,slate);r(x-5,y-12,11,2,silver);r(x-4,y-4,9,2,gold);
  if(!roll(9))lamp(x,y-12,roll(2)?gold:foam,9)
 }
 function flag(x,y,k,length=22){
  for(let i=0;i<length;i++){
   const v=y+round(2*sin(i*.29)+i*.09),b=round(12-i*8/length);
   r(x+i,v-1,1,b+2,ink);r(x+i,v,1,b,k);r(x+i,v,1,1,white);
   if(i>=4&&i<=7)r(x+i,v,1,b,pale)
  }
 }
 function rope(x,y,u,v,k){
  const length=u-x;
  for(let i=0;i<=length;i++){
   const l=i/length,b=y+(v-y)*l+7*sin(l*PI);
   r(x+i,b,1,2,ink);r(x+i,b,1,1,k);
   if(i%13===6){
    const col=pick([coral,gold,foam,pink]);
    for(let j=0;j<9;j++)r(x+i-4+j*.5,b+1+j,9-j,1,col)
   }
  }
 }
 // Fishing luggers, with their own small pools of reflected colour.
 function boat(x,y,sail,k,afloat=true){
  oval(x,y+1,40,6,deep);
  for(let j=0;j<16;j++){
   const a=round(26+sqrt(j)*3.8),v=y-j;
   r(x-a,v,a*2+1,1,ink);
   r(x-a+3,v,a*2-5,1,j<4?wine:j<7?red:j<10?k:j<12?pale:blue)
  }
  oval(x,y-16,40,7,ink);oval(x,y-17,38,6,brass);oval(x,y-17,35,4,dark);
  for(let j=-2;j<=2;j++)r(x+j*10-2,y-10,5,3,gold);
  box(x-2,y-68,4,52,rust);r(x-1,y-67,1,51,pale);
  line(x-37,y-17,x-1,y-58,ink);line(x+1,y-61,x+32,y-17,ink);
  if(sail){
   for(let j=0;j<39;j++){
    const a=round((40-j)*.74),v=y-22-j;
    r(x-a-4,v,a+2,1,ink);r(x-a-2,v,a-1,1,j%16>=11?k:pale);
    r(x-a-3,v,2,1,j%16>=11?red:peach);
    r(x+2,v,a+3,1,ink);r(x+3,v,a,1,j%16<5?k:white)
   }
  }else{
   box(x-25,y-35,35,15,silver);box(x-28,y-39,42,5,k);
   for(let j=0;j<3;j++)box(x-22+10*j,y-33,7,8,roll(2)?pale:gold);
   box(x+15,y-28,13,9,brass);r(x+19,y-28,3,9,pale)
  }
  flag(x+2,y-68,k,14);
  if(!afloat)return;
  wake(x,y+1,38,ocean);
  for(let j=0;j<6;j++)r(x-18+roll(24),y+7+j*3,roll(22)+4,1,j%2?blue:k)
 }
 const fleet=[];
 for(let j=0;j<2200&&fleet.length<33;j++){
  const x=49+roll(w-98),y=90+roll(h-122);
  if(!vacant(x,y,46,75)||fleet.some(([a,b])=>abs(x-a)+abs(y-b)<236))continue;
  if(!((pier[at(x+46,y)]>-60||pier[at(x-46,y)]>-60||land[at(x,y+29)]>-64)||!roll(5)))continue;
  fleet.push([x,y]);boat(x,y,roll(3),pick([coral,cyan,pink,amber]))
 }
 for(let j=0;j<160;j++){
  const x=24+roll(w-48),y=40+roll(h-68);
  if(!vacant(x,y,12,28)||fleet.some(([a,b])=>abs(x-a)+abs(y-b)<94))continue;
  strait.buoys.push([x,y,roll(2)?coral:foam]);halo(x,y-12,26,strait.buoys.at(-1)[2]);
  if(j%5===0)strait.birds.push([x,y,roll(62)])
 }
 // Clumps of sea lavender, wind-pruned pines and little colonies of gulls
 // share the steep edges, never the stone paths or boarding platforms.
 function lavender(x,y,k){
  oval(x,y+1,10,3,pine);
  for(let j=-2;j<=2;j++){
   const u=x+j*4,v=y-6-roll(7);
   line(x+j,y,u,v,pine,3);line(x+j+1,y-1,u+1,v,mint);
   oval(u,v,3,3,ink);oval(u,v-1,3,2,k);
   r(u-1,v-3,2,2,white);r(u+1,v-1,1,2,pale)
  }
 }
 function gull(x,y,d){
  r(x-3,y-3,2,4,amber);r(x+1,y-3,2,4,amber);
  oval(x,y-6,7,4,deep);oval(x,y-7,6,3,white);
  line(x,y-6,x-d*7,y-9,steel,2);
  oval(x+4*d,y-10,4,4,ink);oval(x+4*d,y-10,3,3,white);
  r(x+5*d,y-11,1,2,ink);r(x+8*d-1,y-9,4,2,amber)
 }
 const flowers=[pink,pale,ice,coral,lime,foam,pink,peach];
 for(let y=16;y<h-15;y+=18)for(let x=16;x<w-14;x+=22){
  const u=x+roll(8),v=y+roll(8),i=at(u,v);
  if(land[i]<4||land[i]>13||pier[i]>-16||trail[i]>-12||roll(3))continue;
  if(land[at(u,v-17)]<9&&pier[at(u,v-26)]<-16&&!roll(3)){
   pineTree(u,v,11+roll(6))
  }else if(!roll(12))gull(u,v,roll(2)?1:-1);
  else lavender(u,v,flowers[floor((u+96)/384)%8])
 }
 // Cargo, life rings and coiled lines hang on the water side of the deck.
 function crate(x,y){
  box(x-9,y-15,18,16,rust);
  for(let i=-7;i<=6;i+=5)r(x+i,y-14,3,14,brass);
  line(x-8,y-14,x+6,y-1,dark,2);line(x+6,y-14,x-8,y-1,peach,2);
  box(x-10,y-19,20,5,brass);r(x-8,y-19,16,2,gold)
 }
 for(let tx=4;tx<172;tx+=4){
  const u=px(tx),v=py(route(tx)),d=tx%8?1:-1;
  const y=v+47*d;
  if(pier[at(u,y)]>0||land[at(u,y)]>0||tx%24===16)continue;
  if(tx%12===0){
   oval(u,y,11,11,ink);oval(u,y,10,10,white);
   r(u-3,y-10,7,21,coral);r(u-10,y-3,21,7,coral);
   oval(u,y,6,6,ink);oval(u,y,5,5,blue);wake(u,y+11,10,cyan)
  }else if(d<0){
   crate(u-6,y+9);crate(u+9,y+7);if(roll(2))crate(u+1,y-6);else gull(u-6,y-12,1)
  }else if(tx%3===1){
   lamp(u,v+40,foam,12);gull(u+14,v+44,-1)
  }else{
   oval(u,y-6,10,7,ink);oval(u,y-7,9,6,rust);oval(u,y-7,8,5,peach);
   oval(u,y-7,6,4,dark);oval(u,y-7,5,3,amber);oval(u,y-7,3,2,ink)
  }
 }
 // Compass roses under the seven crossing crews. Their points face the
 // two branches and the gate. Only the central road spans the channel.
 function rose(x,y,k){
  for(const [a,b,col] of [[32,24,ink],[30,22,gold],[28,20,dark],[25,18,slate],[22,16,deep]])oval(x,y,a,b,col);
  for(let i=0;i<8;i++){
   const f=i*PI*.25,d=i%2?13:23;
   for(let j=0;j<d;j++){
    const a=(1-j/d)*4;
    line(x+cos(f)*j,y+sin(f)*j*.7,x+cos(f)*j-a*sin(f),y+(sin(f)*j+a*cos(f))*.7,k,2);
    line(x+cos(f)*j,y+sin(f)*j*.7,x+cos(f)*j+a*sin(f),y+(sin(f)*j-a*cos(f))*.7,pale)
   }
  }
  oval(x,y,5,4,ink);oval(x,y,3,2,gold)
 }
 for(let i=0;i<7;i++){
  const tx=16+24*i,x=px(tx),y=py(route(tx));
  rose(x,y,i%2?cyan:coral);
  for(const k of [-1,1]){
   const a=x+k*21;
   box(a-2,y-62,5,33,dark);r(a-1,y-62,1,32,amber);
   flag(a+2,y-62,i%2?coral:cyan,16)
  }
  rope(x-21,y-54,x+21,y-54,pale)
 }
 // Station hardware. Warm windows and signal lamps light the pale stone
 // aprons. Their small round indicator lamps belong to the puzzle state.
 function led(x,y,n){
  oval(x,y,7,7,ink);oval(x,y,6,6,brass);oval(x,y,5,5,deep);
  r(x-2,y-3,3,1,silver);strait.lights.push([x,y,foam,n])
 }
 function brace(x,y,u,v,k=brass){
  line(x-2,y-2,u-2,v-2,ink,6);line(x-1,y-1,u-1,v-1,k,4);line(x,y-1,u,v-1,gold,1)
 }
 function beam(x,y,a,b,k=brass){
  box(x,y,a,b,k);r(x,y,a,1,gold);r(x,y+b-2,a,2,dark);r(x,y,2,b-1,peach);
  for(const u of [x+2,x+a-3])r(u,y+2,1,1,pale)
 }
 function shade(x,y,a){
  oval(x,y-7,a+7,11,deep);oval(x,y-10,a+6,11,slate);
  oval(x,y-12,a+5,11,silver);oval(x,y-12,a+1,9,steel);
  for(let j=0;j<4;j++)r(x-8-j*2,y-12+3*j,17+4*j,2,j===3?gold:silver)
 }
 function windowPane(x,y,a,b){
  box(x,y,a,b,brass);box(x+2,y+2,a-4,b-4,amber);r(x+3,y+3,a-6,b-8,pale);
  r(x+floor(a/2),y,2,b,dark);r(x,y+floor(b*.55),a,2,dark);
  halo(x+a/2,y+b/2,b*1.3,gold)
 }
 function roof(x,y,a,b,p){
  for(let j=0;j<b;j++){
   const z=round(a-j*.56),v=y-j;
   r(x-z-2,v,z*2+5,1,ink);r(x-z,v,z*2+1,1,p[j%6<2?0:j%6<4?1:2]);
   r(x-z,v,z*.27,1,p[2]);r(x+z*.78,v,z*.22,1,p[0]);
   for(let i=0;i<z*2;i+=11)r(x-z+i,v,1,1,p[1]);
   r(x-z,v,2,1,peach)
  }
  const width=round(a-b*.56);
  beam(x-width-3,y-b,width*2+7,4);beam(x-a,y,a*2+1,5,rust)
 }
 function stall(x,y,k){
  const galley=k===1,lens=k===2,a=galley||lens?45:34;
  shade(x,y,a);
  const roofTone=lens?[deep,blue,cyan]:galley?[pine,sea,jade]:[wine,red,coral];
  box(x-a,y-46,a*2,34,peach);r(x-a,y-46,a*2,8,rust);
  for(let i=-a;i<a;i+=7)r(x+i,y-43,1,28,brass);
  for(const d of [-1,1]){
   beam(x+d*(a-3)-2,y-47,5,38,rust);
   windowPane(x+d*(a-15)-7,y-37,15,20)
  }
  box(x-10,y-37,21,27,deep);
  if(!k){
   r(x-8,y-34,17,17,gold);r(x-8,y-34,17,10,pale);
   r(x-1,y-34,2,17,dark);r(x-8,y-27,17,2,dark);
   beam(x-16,y-18,33,5);r(x-9,y-21,11,4,white)
  }else{
   r(x-8,y-34,17,24,rust);r(x-6,y-34,2,23,brass);r(x+4,y-23,3,2,gold);
   windowPane(x-6,y-33,13,10)
  }
  if(galley){
   box(x+20,y-82,12,29,slate);box(x+18,y-85,16,6,steel);
   strait.smoke.push([x+25,y-84])
  }
  roof(x,y-48,a+6,24,roofTone);
  for(let i=0;i<9;i++){
   const z=round(2*a/9),u=x-z*4.5+i*z;
   box(u,y-48,z,10,i%2?pale:roofTone[2]);
   r(u,y-41,z,3,i%2?peach:roofTone[1])
  }
  if(lens){
   for(const [size,k] of [[23,ink],[21,brass],[19,gold],[17,deep],[15,blue],[11,cyan],[7,foam]])oval(x,y-78,size,size,k);
   oval(x-5,y-84,5,4,white);sparkle(x+4,y-78,pale);
   for(let d of [-1,1])beam(x+d*26-2,y-82,5,22,steel);
   halo(x,y-78,38,cyan);led(x,y-58,7)
  }else if(galley){
   oval(x,y-62,20,13,ink);oval(x,y-62,18,11,white);
   oval(x,y-62,15,9,red);r(x-3,y-69,7,15,white);r(x-9,y-64,19,5,white);
   lamp(x-a-5,y-8,gold,18)
  }else{
   r(x-17,y-68,35,16,ink);r(x-15,y-66,31,12,pale);
   for(let j=0;j<4;j++)r(x-10+j*4,y-64,1+j%2,8,rust);
   r(x+8,y-66,1,12,coral);r(x+13,y-62,3,5,ink);
   led(x,y-79,1)
  }
 }
 stall(px(10),py(18),0);stall(px(80),py(87),1);stall(px(122),py(21),2);
 // Foghorn and a suspended brass bell, with a striped rain hood.
 {
  const x=px(30),y=py(86);
  shade(x,y,35);
  for(const d of [-1,1]){
   brace(x+d*26,y-12,x+d*20,y-76);brace(x+d*23,y-46,x+d*9,y-66);
   beam(x+d*25-5,y-21,11,11,steel)
  }
  beam(x-32,y-69,64,6);roof(x,y-75,35,21,[wine,red,coral]);
  r(x-2,y-66,5,12,ink);oval(x,y-35,5,6,dark);
  for(let j=0;j<23;j++){
   const a=round(8+9*(j/23)**2),v=y-58+j;
   r(x-a-1,v,2*a+3,1,ink);r(x-a,v,a*2+1,1,j%17===3?rust:amber);
   r(x-a+2,v,a*.54,1,j%17===3?gold:pale);r(x+a*.55,v,a*.44,1,brass)
  }
  beam(x-20,y-38,41,5,amber);led(x,y-75,2);
  for(let j=0;j<19;j++){
   const a=round(3+j*.27);r(x+24+j,y-61-a,1,2*a,ink);
   r(x+24+j,y-60-a,1,a*2-2,j%7?gold:amber)
  }
  oval(x+44,y-61,4,10,rust);oval(x+45,y-61,3,8,deep)
 }
 // Tide gauge with an enamel dial and two transparent level tubes.
 {
  const x=px(53),y=py(25);shade(x,y,31);
  for(const d of [-1,1]){
   const u=x+d*23;box(u-6,y-65,12,51,steel);
   r(u-4,y-61,8,43,blue);r(u-4,y-47+d*7,8,29-d*7,cyan);
   r(u-2,y-58,1,39,ice);r(u-4,y-47+d*7,8,3,white);
   for(let j=0;j<6;j++)r(u+1,y-58+j*7,5,2,pale);
   beam(u-8,y-66,16,6);beam(u-8,y-20,16,6)
  }
  box(x-10,y-45,21,31,slate);led(x,y-24,3);
  for(const [a,k] of [[26,ink],[24,brass],[22,gold],[20,deep],[18,ice]])oval(x,y-61,a,a,k);
  for(let i=0;i<13;i++){
   const t=(i-9)*PI/9;line(x+12*cos(t),y-61+12*sin(t),x+16*cos(t),y-61+16*sin(t),i<8?slate:red,2)
  }
  line(x-2,y-59,x+9,y-71,red,3);oval(x,y-61,4,4,ink);oval(x,y-61,2,2,gold)
 }
 // Salvage winch with chain, ratchet wheel and suspended hook.
 {
  const x=px(54),y=py(84);shade(x,y,37);
  beam(x-26,y-21,51,10,steel);
  brace(x-21,y-22,x-14,y-69,steel);brace(x+16,y-22,x-13,y-65,steel);
  beam(x-25,y-74,62,9,amber);brace(x-11,y-48,x+26,y-67);
  for(let i=0;i<7;i++)box(x+31-i%2,y-65+5*i,3+2*(i%2),5,silver);
  oval(x+32,y-28,7,7,ink);oval(x+32,y-28,6,6,silver);oval(x+29,y-30,5,5,deep);
  for(const [a,k] of [[21,ink],[19,brass],[17,steel],[14,deep]])oval(x-7,y-38,a,a,k);
  for(let j=0;j<8;j++){
   const a=j*PI/4;line(x-8,y-39,x-8+cos(a)*16,y-39+sin(a)*16,gold,3)
  }
  led(x-7,y-38,4)
 }
 // Semaphore yard.
 {
  const x=px(76),y=py(18);shade(x,y,35);
  for(const d of [-1,1])brace(x+20*d,y-12,x,y-45,steel);
  beam(x-3,y-93,7,82);beam(x-35,y-70,71,5);beam(x-27,y-44,55,5);
  flag(x+4,y-94,coral,27);
  for(let i=0;i<4;i++){
   const u=x-32+i*18;
   box(u,y-64,11,16,i===1?cyan:i===2?red:pale);
   for(let j=0;j<9;j++)r(u+1+j,y-62+(i%2?j:8-j),1,5,i===1?pale:i===2?white:i?blue:red)
  }
  led(x,y-29,5)
 }
 // A clinker-built rescue launch in a sand cradle.
 {
  const x=px(100),y=py(88);shade(x,y,49);
  for(const d of [-1,1])brace(x+20*d,y-13,x+30*d,y-32);
  boat(x,y-19,false,coral,false);
  for(const d of [-1,1]){
   const u=x+28*d;
   oval(u,y-31,9,9,ink);oval(u,y-31,8,8,white);
   r(u-2,y-39,5,17,red);r(u-8,y-33,17,5,red);oval(u,y-31,4,4,wine)
  }
  led(x,y-28,6)
 }
 // Port, centre and starboard buoy cradles.
 {
  const x=px(146),y=py(90);shade(x,y,39);
  for(const d of [-1,0,1]){
   const u=x+25*d,v=y+(d?0:-9),k=d<0?coral:d?foam:gold;
   oval(u,v-22,13,6,ink);oval(u,v-23,11,4,k);
   brace(u-8,v-24,u-3,v-46,steel);brace(u+8,v-24,u+3,v-46,steel);
   beam(u-12,v-47,24,4);box(u-6,v-58,12,11,k);
   r(u-3,v-57,5,8,white);halo(u,v-52,27,k)
  }
  led(x,y-23,8)
 }
 // The headland lighthouse, with a fluted copper lantern room.
 {
  const x=px(153),y=py(21);shade(x,y,37);
  for(let j=0;j<76;j++){
   const a=round(29-j*.16),v=y-13-j,band=floor(j/15)%2;
   r(x-a-2,v,2*a+5,1,ink);r(x-a,v,2*a+1,1,band?red:silver);
   r(x-a+2,v,1.25*a,1,band?coral:white);r(x-a+5,v,4,1,band?peach:pale);
   r(x+a*.63,v,a*.37,1,band?wine:steel);
   if(j%15===0)r(x-a,v,2*a+1,1,band?rust:slate)
  }
  box(x-9,y-35,19,23,slate);windowPane(x-6,y-32,13,17);
  for(const j of [48,70])windowPane(x-5,y-j,11,13);
  beam(x-30,y-89,61,7);box(x-20,y-116,41,26,slate);
  for(let j=-1;j<=1;j++)windowPane(x+12*j-5,y-113,11,20);
  for(let j=-3;j<=3;j++)r(x-1+j*9,y-98,2,10,ink);
  r(x-29,y-99,59,2,ink);roof(x,y-119,25,15,[wine,red,coral]);
  led(x,y-105,9);halo(x,y-105,46,gold)
 }
 {
  const x=px(168),y=py(25);shade(x,y,28);
  for(const d of [-1,1])brace(x+16*d,y-11,x,y-37);
  brace(x-18,y-30,x+21,y-51,steel);
  line(x-1,y-44,x+18,y-54,ink,11);line(x,y-42,x+18,y-52,brass,8);
  line(x,y-41,x+18,y-51,gold,3);
  oval(x+23,y-50,6,9,ink);oval(x+23,y-50,4,7,cyan);sparkle(x+22,y-52,white)
 }
 // Painted signs at each approach and the chart-scrap post.
 for(const [a,b,d] of [[4,route(4),-1],[171,route(171),1],[post.x,post.y,0]]){
  const x=px(a),y=py(b);beam(x-3,y-28,7,26);
  beam(x-19,y-35,39,20,rust);r(x-15,y-32,31,13,pale);
  if(d){
   r(x-11,y-27,23,3,blue);
   for(let i=0;i<6;i++)r(x+d*(5+i)-1,y-31+i,3,12-2*i,blue)
  }else{
   for(let i=0;i<3;i++)r(x-10,y-30+4*i,15-i*2,2,brass);
   oval(x+8,y-24,4,4,red)
  }
  lamp(x-23,y-6,gold,16)
 }
 c.putImageData(page,0,0);
 for(const [x,y,a,k] of glow){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k+'83');g.addColorStop(.5,k+'30');g.addColorStop(1,k+'00');
  c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)
 }
 return {i:9,W,H,cv,blocked,post,land,trail,pier,dir,stride,idx:at,posts,fleet,sites,roadY:route,decor:[],surf:[],glints:[],vents:[],falls:[],strait}
}
// Time-dependent detail is limited to the current camera. The walkable
// causeway, station art and lamp glows stay on the cached canvas.
function drawStraitLand(c,t){
 const q=world.strait,r=pencil(c),{round,cos,sin}=Math;
 const left=cameraX-48,top=cameraY-48,right=cameraX+surface.width+48,bottom=cameraY+surface.height+48;
 const visible=(x,y)=>x>=left&&x<=right&&y>=top&&y<=bottom;
 const state=progress.roads.strait,step=state?.step||0,beam=state?.beam==='blue'?'#81ffff':'#ffe588';
 if(reduced)t=0;
 for(const [x,y,p] of q.wake)if(visible(x,y)){
  const k=sin(t/650+p),u=x+4*cos(t/610+p);
  if(k>.06){
   r(u,y,round(4+7*k),1,'#69eee6a0');r(u-3,y+2,3,1,'#9effffa8')
  }
 }
 for(const [x,y,p] of q.shoals)if(visible(x,y)){
  const k=sin(t/1680+p),d=cos(t/1680+p)>0?1:-1;
  for(let j=0;j<3;j++){
   const u=x+11*k-j*7*d,v=y+4*(j%2)+2*sin(t/430+p+j);
   r(u,v,5,2,'#0f254e99');r(u+(d>0?-2:5),v-1,2,4,'#0f254e80');
   r(u+1,v,2,1,'#5de7d69e')
  }
 }
 for(const [x,v,k] of q.buoys)if(visible(x,v)){
  const y=v+round(2*sin(x+t/681));
  for(let j=0;j<5;j++)r(x-6+3*sin(j+t/445),y+3+j*3,12-j,1,k+'82');
  r(x-8,y-6,17,7,'#132045');r(x-6,y-5,13,3,k);
  r(x-4,y-17,9,11,'#10152f');r(x-2,y-15,5,8,k);r(x-1,y-14,3,4,'#fffce0');
  if(sin(t/590+x)>.48){r(x-6,y-12,13,1,k);r(x,y-19,1,12,'#fffce0')}
 }
 for(const [x,y,k,n] of q.lights){
  if(n>step)continue;
  const col=n===9?beam:n?k:'#fff5ad';
  if(n===9&&x>left-240&&x<right+240&&y>top-132&&y<bottom+132){
   const a=sin(t/2250)*.58;
   c.save();c.translate(x,y);c.rotate(a);
   for(let j=0;j<2;j++){
    c.rotate(Math.PI);
    const grad=c.createLinearGradient(0,0,226,0);
    grad.addColorStop(0,col+'b8');grad.addColorStop(1,col+'00');c.fillStyle=grad;
    c.beginPath();c.moveTo(0,-3);c.lineTo(226,-28);c.lineTo(226,28);c.lineTo(0,3);c.fill()
   }
   c.restore()
  }
  if(!visible(x,y))continue;
  if(n){
   r(x-9,y-9,19,19,col+'36');r(x-4,y-3,9,7,col);r(x-3,y-4,7,9,col);
   r(x-2,y-2,5,5,'#fffce0')
  }
  if(sin(t/370+x)>.27){
   r(x-7,y,15,1,col);r(x,y-7,1,15,col);r(x-1,y-1,3,3,'#fffce0')
  }
 }
 for(const [x,y] of q.smoke)if(visible(x,y)){
  for(let i=0;i<4;i++){
   const p=(t/2350+i*.25)%1,u=x+p*17+sin(p*10)*3,v=y-p*36,a=round(3+p*5);
   if(p<.9){r(u-a,v-a,a*2,a*2,'#ffdbcf57');r(u-2,v-a-2,a+1,a+1,'#ffe5de42')}
  }
 }
 for(const [x,y,p] of q.birds)if(visible(x,y)){
  const u=x+32*sin(t/3600+p),v=y+12*cos(t/2900+p),b=round(sin(t/231+p)*2);
  for(const d of [-1,1])for(let i=0;i<4;i++){
   const dy=round(2-i*.45+b*i*.34);
   r(u+d*2*i,v+dy+1,2,2,'#1e3059');r(u+d*2*i,v+dy,2,1,'#fffce0')
  }
  r(u-1,v+1,4,2,'#fffce0')
 }
}
