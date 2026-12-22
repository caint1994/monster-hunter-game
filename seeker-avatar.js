/* Scanborn Seeker V4 — original modular character artwork.
   The game owns profile persistence; this renderer does not write storage. */
(function(root){
"use strict";
const styles=["Signal Explorer","Trail Scout","Urban Tracker","Frost Expedition","Dune Ranger","Night Signal"];
const hairNames=[["Original spikes","Side sweep","Textured crop","Messy curtains","Slicked undercut","Tied-back"],["Original layers","Short bob","Long straight","High ponytail","Side braid","Pixie cut"]];
const hairColors=["Chestnut","Jet black","Golden blonde","Copper","Silver","Midnight blue"];
const skinColors=["Light neutral","Fair peach","Golden medium","Warm tan","Rich brown","Deep brown"];
const eyeColors=["Brown","Amber","Green","Blue","Violet","Grey"];
const stateDefault={sex:0,hair:0,hairColor:0,skinColor:0,eyeColor:0,jacket:0,trousers:0,boots:0,headgear:"none",neck:"none",wrist:"none",waist:"none",gloves:"none"};
const GARMENTS=[{"sheet":0,"top":[24,41,271,353],"pants":[48,384,253,763],"boots":[[44,822,127,970],[172,822,256,970]],"cuffs":[85.59,212.91],"hands":[43.03,251.06],"bootAnchors":[92.63,205.95],"skinStart":218,"topY":128},{"sheet":0,"top":[296,60,508,353],"pants":[312,387,492,763],"boots":[[318,830,384,969],[423,830,493,969]],"cuffs":[348.1,454.85],"hands":[314.23,488.72],"bootAnchors":[355.39,452.41],"skinStart":229,"topY":159},{"sheet":0,"top":[528,38,773,353],"pants":[552,384,755,764],"boots":[[553,832,631,967],[670,832,749,968]],"cuffs":[589.06,716.1],"hands":[547.39,753.72],"bootAnchors":[599.79,700.36],"skinStart":211,"topY":134},{"sheet":0,"top":[791,64,1010,353],"pants":[814,388,988,764],"boots":[[806,835,874,966],[917,835,989,967]],"cuffs":[848.75,952.2],"hands":[806.62,992.91],"bootAnchors":[846.93,944.75],"skinStart":222,"topY":165},{"sheet":0,"top":[1030,46,1273,351],"pants":[1056,385,1251,763],"boots":[[1047,832,1132,969],[1172,833,1261,969]],"cuffs":[1091.8,1213.3],"hands":[1050.43,1252.56],"bootAnchors":[1099.22,1204.46],"skinStart":245,"topY":142},{"sheet":0,"top":[1294,67,1516,352],"pants":[1321,389,1487,764],"boots":[[1313,833,1385,967],[1421,834,1495,967]],"cuffs":[1352.65,1453.05],"hands":[1309.79,1498.83],"bootAnchors":[1355.96,1448.18],"skinStart":280,"topY":168},{"sheet":1,"top":[17,37,273,349],"pants":[46,384,247,763],"boots":[[43,820,130,969],[162,820,249,969]],"cuffs":[84.15,207.45],"hands":[40.95,250.45],"bootAnchors":[93.13,198.6],"skinStart":282,"topY":125},{"sheet":1,"top":[295,58,509,346],"pants":[314,389,484,762],"boots":[[309,830,384,968],[415,830,491,968]],"cuffs":[348.75,450.7],"hands":[311.55,490.57],"bootAnchors":[352.13,445.66],"skinStart":285,"topY":157},{"sheet":1,"top":[527,45,768,349],"pants":[550,384,749,764],"boots":[[544,833,631,969],[667,833,754,968]],"cuffs":[587.51,707.0],"hands":[544.57,749.98],"bootAnchors":[594.8,701.32],"skinStart":207,"topY":138},{"sheet":1,"top":[787,69,1003,347],"pants":[809,389,981,764],"boots":[[801,836,875,968],[911,837,984,968]],"cuffs":[844.71,944.15],"hands":[802.01,987.25],"bootAnchors":[844.08,940.99],"skinStart":215,"topY":165},{"sheet":1,"top":[1024,40,1267,348],"pants":[1051,384,1245,763],"boots":[[1044,833,1130,968],[1167,834,1252,968]],"cuffs":[1088.57,1206.03],"hands":[1046.4,1247.53],"bootAnchors":[1095.22,1200.92],"skinStart":282,"topY":133},{"sheet":1,"top":[1291,64,1509,348],"pants":[1314,388,1482,764],"boots":[[1307,840,1384,967],[1415,840,1494,967]],"cuffs":[1349.3,1446.36],"hands":[1305.38,1493.62],"bootAnchors":[1352.17,1445.85],"skinStart":284,"topY":160}];
const accessoryRects={headband:[25,122,385,300],goggles:[448,151,438,188],headset:[909,29,386,402],cap:[1342,73,420,310],scarf:[23,478,383,386],scanner:[944,529,320,255],pouch:[1342,532,420,262]};

const W=380,H=900,C=190;
const clean=Object.create(null),topCache=new Map(),faceCache=new Map(),wigCache=new Map();
const CACHE_LIMIT=6;
// Canvas backing stores are explicitly released on eviction for mobile Safari.
function cacheGet(cache,key){
  if(!cache.has(key))return null;
  const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;
}
function trimCache(cache,limit){
  while(cache.size>limit){
    const oldest=cache.keys().next().value,entry=cache.get(oldest),canvas=entry.canvas||entry;
    cache.delete(oldest);canvas.width=0;canvas.height=0;
  }
}
function cachePut(cache,key,value){
  cache.set(key,value);
  trimCache(cache,CACHE_LIMIT);
  return value;
}
// Derived recolour layers are reproducible from the original sheets. Keep the
// newest layer of each kind when hidden, but leave painted avatars and source
// sheets intact, so resuming never blanks a character or downloads artwork.
function trimHiddenAvatarCaches(){
  for(const cache of [topCache,faceCache,wigCache])trimCache(cache,1);
}
if(typeof document!=="undefined"){
  document.addEventListener?.("visibilitychange",()=>{if(document.hidden)trimHiddenAvatarCaches();});
  root.addEventListener?.("pagehide",trimHiddenAvatarCaches);
}
const assetNames=["pieces1","pieces2","faces","wigs","access","gloves"];
const accessoryValues={headgear:["none","headband","goggles","cap","headset"],neck:["none","scarf"],wrist:["none","scanner"],waist:["none","pouch"],gloves:["none","fingerless"]};
const numericKeys=["hair","hairColor","skinColor","eyeColor","jacket","trousers","boots"];
function normalize(raw){
  const state={...stateDefault};
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return state;
  state.sex=raw.sex===1?1:0;
  for(const k of numericKeys)if(Number.isInteger(raw[k])&&raw[k]>=0&&raw[k]<6)state[k]=raw[k];
  for(const [k,values] of Object.entries(accessoryValues))if(values.includes(raw[k]))state[k]=raw[k];
  return state;
}
function mapValue(value,choices,indices){const i=choices.indexOf(value);return i<0?0:indices[i];}
function fromProfile(profile){
  if(profile?.avatarV4?.version===1)return normalize(profile.avatarV4.choices);
  const a=profile?.appearance||{};
  return normalize({
    hair:mapValue(a.style,["short","spiky","long","side sweep","layered bob","side braid"],[2,0,5,1,3,5]),
    hairColor:mapValue(a.hair,["#38251e","#171923","#d6a64c","#a84b36","#e2e5ef"],[0,1,2,3,4]),
    skinColor:mapValue(a.skin,["#f5c9a5","#d99a70","#a96848","#75452f","#513125"],[0,3,4,5,5]),
    eyeColor:mapValue(a.eyes,["#513125","#3279a8","#43834c","#777080"],[0,3,2,5]),
    jacket:mapValue(a.outfitStyle,["field jacket","trail vest","signal hoodie","expedition coat"],[0,1,2,3]),
    trousers:mapValue(a.trousers,["#34435a","#24252d","#82715a","#52644c"],[0,2,4,1]),
    boots:mapValue(a.boots,["#252d3b","#694a36","#e0e4e9"],[0,4,3]),
    headgear:a.accessory==="headband"?"headband":"none",
    neck:a.accessory==="scarf"?"scarf":"none",
    wrist:a.accessory==="scanner"?"scanner":"none"
  });
}
function updateProfile(profile,choices){
  // Preserve unknown future schemas. V4 is now the sole active appearance for every profile.
  if(profile.avatarV4&&profile.avatarV4.version!==1)return {...profile};
  return {...profile,avatarV4:{version:1,enabled:true,choices:normalize(choices)}};
}
// Load only the sheets needed for the current look. Explicit no-argument
// loadAssets() still prepares every sheet for callers doing synchronous renders.
const pendingAssets=Object.create(null);
const sheetQueue=[];
const SHEET_CONCURRENCY=2;
let activeSheets=0;
function pumpSheets(){
  while(activeSheets<SHEET_CONCURRENCY&&sheetQueue.length){
    const {task,resolve,reject}=sheetQueue.shift();
    activeSheets++;
    Promise.resolve().then(task).then(resolve,reject).finally(()=>{
      activeSheets--;pumpSheets();
    });
  }
}
function queueSheet(task){
  return new Promise((resolve,reject)=>{sheetQueue.push({task,resolve,reject});pumpSheets();});
}
function requiredAssets(raw){
  const state=normalize(raw),needed=new Set(["faces","wigs"]);
  for(const n of [state.jacket,state.trousers,state.boots]){
    needed.add(GARMENTS[n*2+state.sex].sheet?"pieces2":"pieces1");
  }
  if([state.headgear,state.neck,state.wrist,state.waist].some(value=>value!=="none"))needed.add("access");
  if(state.gloves!=="none")needed.add("gloves");
  return assetNames.filter(key=>needed.has(key));
}
function loadSheet(key){
  if(clean[key])return Promise.resolve();
  if(pendingAssets[key])return pendingAssets[key];
  // Two downloads can overlap on a mobile connection. Alpha preprocessing
  // is synchronous and runs one sheet at a time; never start all six decodes.
  const job=queueSheet(async()=>{
    const im=new Image();
    await new Promise((resolve,reject)=>{im.onload=resolve;im.onerror=()=>reject(new Error("Seeker asset unavailable: "+key));im.src=new URL("assets/seeker/"+key+".webp",document.baseURI).href;});
    const c=document.createElement("canvas");c.width=im.width;c.height=im.height;
    try{
      const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(im,0,0);
      const d=g.getImageData(0,0,c.width,c.height);
      for(let i=3;i<d.data.length;i+=4){const alpha=d.data[i];d.data[i]=key==="access"?Math.max(0,Math.min(255,(alpha-230)*17)):Math.max(0,Math.min(255,(alpha-183)*4.1));}
      g.putImageData(d,0,0);clean[key]=c;
    }catch(error){c.width=0;c.height=0;throw error;}
  });
  pendingAssets[key]=job.finally(()=>{delete pendingAssets[key];});
  return pendingAssets[key];
}
function loadAssets(raw){
  return Promise.all((raw===undefined?assetNames:requiredAssets(raw)).map(loadSheet));
}
const commandColors={amplify:"#ff615f",heal:"#51f5aa",firewall:"#56caff",reboot:"#edfbff",disrupt:"#cf85ff",surge:"#57dcff"};
function renderCommand(canvas,look,key,frame){
  return renderAvatar(canvas,{...look,wrist:"scanner"},false,{key,frame});
}
function renderAvatar(canvas,raw,blink=false,command=null){
  const blinking=blink===true;
  const state=normalize(raw);
  if(!requiredAssets(state).every(key=>clean[key]))throw new Error("Seeker artwork not loaded");
  const width=command?512:W,height=command?512:H;
  if(canvas.width!==width)canvas.width=width;if(canvas.height!==height)canvas.height=height;
  const ctx=canvas.getContext("2d");

function gm(n){return GARMENTS[n*2+state.sex]}
function cloth(m){return clean[m.sheet?"pieces2":"pieces1"]}
function rectDraw(im,r,dx,dy,dw,dh){const [l,t,rr,bb]=r;ctx.drawImage(im,l,t,rr-l,bb-t,dx,dy,dw,dh);}
function topTransform(){const m=gm(state.jacket),[l,t,r,b]=m.top,h=492-m.topY,scale=h/(b-t),w=(r-l)*scale;return {m,l,t,r,b,h,w,scale,x:C-w/2,y:m.topY};}
function drawPantsAndBoots(){const p=gm(state.trousers),b=gm(state.boots),[l,t,r,bb]=p.pants,sex=state.sex;const sx=sex?1.045:1.055,px=C-(r-l)*sx/2,py=sex?359:355;const bs=sex?1.045:1.06;
const boots=b.boots,bootY=872-Math.max(...boots.map(q=>(q[3]-q[1])*bs)),pantEnd=bootY+15;rectDraw(cloth(p),p.pants,px,py,(r-l)*sx,pantEnd-py);
for(let i=0;i<2;i++){const q=boots[i],center=px+(p.cuffs[i]-l)*sx,w=(q[2]-q[0])*bs,h=(q[3]-q[1])*bs,dx=center-(b.bootAnchors[i]-q[0])*bs;rectDraw(cloth(b),q,dx,872-h,w,h);}}
function topImage(tr){const {m,l,t,r,b}=tr,n=state.skinColor,key=[state.sex,state.jacket,n].join(":");const cached=cacheGet(topCache,key);if(cached)return cached;const c=document.createElement("canvas");c.width=r-l;c.height=b-t;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(cloth(m),l,t,r-l,b-t,0,0,r-l,b-t);
if(n){const d=g.getImageData(0,0,c.width,c.height),a=d.data,st=skinTargets[n],w=c.width,h=c.height,N=w*h,start=Math.max(0,m.skinStart-t-32),candidate=new Uint8Array(N),seen=new Uint8Array(N),queue=new Int32Array(N);let head=0,tail=0;
for(let y=start;y<h;y++)for(let x=0;x<w;x++){if(x>w*.32&&x<w*.68)continue;const j=y*w+x,i=j*4,R=a[i],G=a[i+1],B=a[i+2];if(a[i+3]<20||R<90||R-G<19||R-B<27||G-B<5||G-B>68||G/R<.53)continue;candidate[j]=1;if(y>=h-42){seen[j]=1;queue[tail++]=j;}}
while(head<tail){const j=queue[head++],x=j%w,y=Math.floor(j/w);for(const k of [x>0?j-1:-1,x<w-1?j+1:-1,y>start?j-w:-1,y<h-1?j+w:-1]){if(k>=0&&!seen[k]&&candidate[k]){seen[k]=1;queue[tail++]=k;}}}
for(let j=0;j<N;j++){if(!seen[j])continue;const i=j*4,R=a[i],q=Math.min(1,Math.max(.52,(R-75)/45));for(let k=0;k<3;k++)a[i+k]=Math.round(a[i+k]*(1-q+q*st[k]/[251,194,163][k]));}g.putImageData(d,0,0);}
return cachePut(topCache,key,c);}
function drawTop(tr){ctx.drawImage(topImage(tr),tr.x,tr.y,tr.w,tr.h);}
function handAnchor(tr,i){return tr.x+(tr.m.hands[i]-tr.l)*tr.scale;}
const gloveRects=[[106,92,462,636],[629,92,988,636],[1203,125,1530,624],[1722,125,2050,624]];
function drawGloves(tr){if(state.gloves!=="fingerless")return;for(let i=0;i<2;i++){const q=gloveRects[state.sex*2+i],w=state.sex?37:43,h=state.sex?59:67,cx=handAnchor(tr,i);rectDraw(clean.gloves,q,cx-w/2,492-h-12,w,h);}}
const faceMeta=[
[[61,289,175],[350,578,464],[638,866,752],[921,1150,1035],[1205,1435,1320],[1491,1722,1606]],
[[62,286,174],[348,571,460],[632,856,744],[917,1141,1030],[1203,1428,1315],[1490,1715,1603]]];
const wigMeta=[
[[22,338,175],[345,603,474],[626,884,753],[888,1185,1035],[1197,1450,1328],[1480,1764,1621]],
[[19,331,175],[330,600,476],[598,902,749],[903,1198,1044],[1199,1461,1330],[1480,1752,1620]]];

const irisTargets=[null,[159,106,41],[83,142,74],[62,113,185],[120,75,165],[112,128,143]];
function headImage(sex,tone,eye){const key=[sex,tone,eye].join(":");const cached=cacheGet(faceCache,key);if(cached)return cached;const [l,r,c]=faceMeta[sex][tone],top=sex?451:20,hh=sex?420:405,cy=sex?621:187;const c1=document.createElement("canvas");c1.width=r-l;c1.height=hh;const g=c1.getContext("2d",{willReadFrequently:true});g.drawImage(clean.faces,l,top,r-l,hh,0,0,r-l,hh);
if(eye){const d=g.getImageData(0,0,c1.width,c1.height),a=d.data,t=irisTargets[eye];for(let y=0;y<c1.height;y++)for(let x=0;x<c1.width;x++){const dx=x-(c-l),dy=y-(cy-top),ix=Math.min(Math.abs(dx-45),Math.abs(dx+45));if((ix/14)**2+(dy/13)**2>1)continue;const i=(y*c1.width+x)*4,R=a[i],G=a[i+1],B=a[i+2],lum=.2126*R+.7152*G+.0722*B;if(a[i+3]<50||R<G+7||G<B+2||lum<35||lum>175||R-G>65)continue;for(let j=0;j<3;j++)a[i+j]=Math.min(255,t[j]*lum/96);}g.putImageData(d,0,0);}
return cachePut(faceCache,key,{canvas:c1,l,c,top,cy});}
function drawFace(){const sx=state.sex,q=headImage(sx,state.skinColor,state.eyeColor),scale=sx?.355:.385,eyeY=sx?113:85;ctx.drawImage(q.canvas,C+(q.l-q.c)*scale,eyeY+(q.top-q.cy)*scale,q.canvas.width*scale,q.canvas.height*scale);}
function drawBlink(){if(!blinking)return;const y=state.sex?113:85;for(const x of state.sex?[172,208]:[172,209]){const pix=ctx.getImageData(x,y+10,1,1).data;if(pix[3]<200)continue;const tone="rgb("+pix[0]+","+pix[1]+","+pix[2]+")",dark="rgb("+Math.round(pix[0]*.79)+","+Math.round(pix[1]*.79)+","+Math.round(pix[2]*.79)+")";const lid=ctx.createLinearGradient(x,y-6,x,y+7);lid.addColorStop(0,dark);lid.addColorStop(.48,tone);lid.addColorStop(1,tone);ctx.fillStyle=lid;ctx.beginPath();for(const [i,q] of [[-11,-3],[-8,-6],[6,-6],[11,-3],[11,3],[6,6],[-6,6],[-11,3]].entries()){if(i)ctx.lineTo(x+q[0],y+q[1]);else ctx.moveTo(x+q[0],y+q[1]);}ctx.closePath();ctx.fill();ctx.beginPath();ctx.moveTo(x-11,y+1);ctx.quadraticCurveTo(x,y+5,x+11,y+1);ctx.strokeStyle="rgb("+Math.round(pix[0]*.31)+","+Math.round(pix[1]*.28)+","+Math.round(pix[2]*.25)+")";ctx.lineWidth=1.6;ctx.stroke();}}
function drawHair(){const sx=state.sex,n=state.hairColor,[l,r,center]=wigMeta[sx][state.hair],row=sx?410:0,sh=sx?477:410,scale=sx?.405:.44,eyeY=sx?605:197,targetY=sx?113:85,dx=C+(l-center)*scale,dy=targetY+(row-eyeY)*scale;
if(n===0){ctx.drawImage(clean.wigs,l,row,r-l,sh,dx,dy,(r-l)*scale,sh*scale);return;}
const key=[sx,state.hair,n].join(":");let wig=cacheGet(wigCache,key);if(!wig){const c=document.createElement("canvas");c.width=r-l;c.height=sh;const g=c.getContext("2d",{willReadFrequently:true});g.drawImage(clean.wigs,l,row,r-l,sh,0,0,r-l,sh);const d=g.getImageData(0,0,c.width,c.height),a=d.data,t=hairTargets[n];for(let i=0;i<a.length;i+=4){if(a[i+3]<5)continue;const lum=.2126*a[i]+.7152*a[i+1]+.0722*a[i+2];if(lum<18)continue;const k=lum/104,h=Math.min(.26,Math.max(0,(lum-165)/190));for(let j=0;j<3;j++)a[i+j]=Math.min(255,t[j]*k+(255-t[j])*h);}g.putImageData(d,0,0);wig=cachePut(wigCache,key,c);}
ctx.drawImage(wig,dx,dy,(r-l)*scale,sh*scale);}
function drawHeadset(y){ctx.drawImage(clean.access,941,35,336,200,C-65,y,130,72);ctx.drawImage(clean.access,915,185,148,202,C-67,y+53,34,65);ctx.drawImage(clean.access,1150,185,142,201,C+34,y+53,33,65);ctx.drawImage(clean.access,1078,382,143,39,C+9,y+110,42,12);}
function addAccessory(name,x,y,w,h){if(name==="none")return;const r=accessoryRects[name];if(!r)return;ctx.drawImage(clean.access,...r,x,y,w,h);}
const hairTargets=[null,[46,49,58],[187,149,78],[167,86,55],[151,158,174],[62,77,124]];
const skinTargets=[null,[253,199,169],[247,188,141],[237,168,127],[220,151,114],[184,125,98]];
// Five held drawings. Each uses the same costume pieces, with fixed boot
// anchors and separate shoulder, elbow and wrist positions in a 512px frame.
function drawCommand({key,frame}){
  // The idle stance is also the first drawing of both result sequences.
  // Rows give hip height, torso lean, head tilt, and the two elbow/wrist pairs.
  const stance=[265,.13,-.04,134,221,177,261,302,222,344,180];
  const field={
    stance:[stance],
    victory:[stance,
      [281,.19,.12,141,238,166,289,313,230,268,187],
      [254,.03,-.08,136,209,159,266,309,159,321,96],
      [240,-.09,-.19,126,180,96,232,288,101,310,39],
      [247,-.05,-.14,132,201,113,251,293,110,318,51]],
    loss:[stance,
      [269,-.08,-.09,114,209,128,275,290,212,335,218],
      [280,.08,.15,138,240,143,308,299,246,316,292],
      [313,.35,.37,166,272,175,335,302,274,319,326],
      [325,.46,.46,183,282,174,344,309,286,327,338]]
  }[key]?.[frame];
  const tr=topTransform(),f=state.sex,wind=!field&&frame===1,reach=!field&&frame>=2;
  const poses={
    amplify:[[310,189,398,182],[332,181,447,171],[324,184,437,176]],
    heal:[[306,214,366,199],[321,210,389,166],[316,211,387,158]],
    firewall:[[313,202,350,136],[345,191,399,139],[338,197,390,142]],
    reboot:[[306,211,321,120],[308,202,300,110],[305,208,304,118]],
    disrupt:[[309,191,385,140],[334,190,438,209],[330,188,431,197]],
    surge:[[321,159,399,129],[339,147,425,116],[336,150,418,120]]
  };
  const [ex,ey,wx,wy]=field?field.slice(7):reach?poses[key][frame-2]:wind?[298,223,223,172]:[297,231,332,287];
  const lean=field?field[1]:[.05,-.09,.12,.22,.18][frame],hip=field?211:[211,204,211,219,217][frame],base=field?field[0]:[260,267,266,273,271][frame];
  ctx.save();ctx.clearRect(0,0,512,512);
  function at(x,y,angle,paint){
    ctx.save();ctx.translate(x,y);ctx.rotate(angle);paint();ctx.restore();
  }
  function clip(points,paint){
    ctx.save();ctx.beginPath();
    for(const [x,y] of points)ctx.lineTo(x,y);
    ctx.closePath();ctx.clip();paint();ctx.restore();
  }
  // Rotate a costume piece between joints. Overlap the ends under the cuffs.
  function bone(x,y,u,v,cx,cy,length,width,paint){
    at(x,y,Math.atan2(x-u,v-y),()=>{
      ctx.scale(width,Math.hypot(u-x,v-y)/length);ctx.translate(-cx,-cy);paint();
    });
  }
  function capsule(cx,y,w,h){
    ctx.beginPath();
    ctx.roundRect(cx-w/2,y,w,h,w/2);
    ctx.clip();
  }
  for(const sign of [-1,1]){
    const x=hip+sign*27,kx=sign<0?135:322+Math.min(18,base-260),ky=(sign<0?352:335)+Math.max(0,base-273)*.45,foot=sign<0?79:340;
    const pants=gm(state.trousers);
    const cx=C+(pants.cuffs[sign>0?1:0]-(pants.pants[0]+pants.pants[2])/2)*(f?1.045:1.055);
    function leg(a,b){clip([[C,a],[C+sign*180,a],[C+sign*180,b],[C,b]],drawPantsAndBoots);}
    at(foot,433,sign*.12,()=>{
      ctx.scale(.59,.56);ctx.translate(-cx,-770);leg(730,885);
    });
    bone(kx,ky,foot,437,cx,579,191,.56,()=>leg(552,781));
    bone(x,base,kx,ky,C+sign*47,406,173,.58,()=>{capsule(C+sign*54,326,122,275);leg(362,608);});
  }
  const sx=hip+Math.sin(lean)*111,sy=base-109;
  function arm(sign,x,y,u,v){
    const shoulder=sx+sign*(f?27:32),ax=C+sign*(f?76:84),hx=handAnchor(tr,sign>0?1:0);
    const end=sign>0&&reach;
    const kind=!end?'fist':frame===2?'open':({surge:'point',heal:'lift',firewall:'stop',disrupt:'open',reboot:'up'})[key]||'fist';
    const angle=Math.atan2(v-y,u-x);
    const skin=skinTargets[state.skinColor]||[252,196,158];
    const tone=n=>'rgb('+skin.map(k=>Math.round(k*n)).join(',')+')';
    const long=[2,3,5].includes(state.jacket);
    const fabric=["#253851","#ad8666","#502634","#dacdbf","#9a4827","#382c4a"][state.jacket];
    ctx.lineCap="round";ctx.lineWidth=f?21:26;ctx.strokeStyle=fabric;
    ctx.beginPath();ctx.moveTo(shoulder,sy);ctx.lineTo(x,y);ctx.stroke();
    at(x,y,angle,()=>{
      const len=Math.hypot(u-x,v-y);
      const gradient=ctx.createLinearGradient(0,-15,0,15);
      [1.13,1,.66].forEach((n,i)=>gradient.addColorStop(i/2,tone(n)));
      ctx.beginPath();ctx.moveTo(-7,-13);ctx.lineTo(len+4,-8);ctx.lineTo(len+4,8);ctx.lineTo(-7,14);ctx.closePath();
      ctx.lineWidth=2;ctx.strokeStyle='#251b29';ctx.stroke();ctx.fillStyle=long?fabric:gradient;ctx.fill();
    });
    // Upper sleeve and rolled cuff taken from the selected jacket.
    function sleeve(a,b,c,d){
      const mid=c<200?ax:hx-sign*9;
      const radius=f?29:33;
      capsule(mid,c,2*radius,d-c);
      clip([[C+sign*a,c],[C+sign*175,c],[C+sign*175,d],[C+sign*b,d]],()=>drawTop(tr));
    }
    bone(shoulder,sy,x,y,ax+sign*5,f?219:200,f?96:106,.67,()=>sleeve(f?49:52,f?64:72,158+(f?29:0),321));
    bone(x,y,u,v,hx-sign*9,308,118,.68,()=>sleeve(f?68:79,f?77:87,286,418));
    const glove=state.gloves==='fingerless';
    const handAngle=kind==='stop'?-1.47:kind==='lift'?-.34:kind==='up'?-1.58:angle;
    at(u,v,handAngle,()=>{
      const palm=glove?'#293043':tone(.94);
      function shape(points,color){
        ctx.beginPath();for(const [a,b] of points)ctx.lineTo(a,b);
        ctx.closePath();ctx.lineJoin='round';ctx.lineWidth=1.7;ctx.strokeStyle='#352335';ctx.stroke();ctx.fillStyle=color;ctx.fill();
      }
      shape([[-11,-8],[11,-12],[21,-9],[23,7],[12,12],[-11,8]],palm);
      for(let i=3;i>=0;i--){
        const straight=kind==='point'?i===0:kind!=='fist';
        const len=straight?(kind==='point'?33:[19,23,21,15][i]):8-i;
        at(16,-8+5*i,straight&&kind!=='point'?(i-1.5)*(kind==='lift'?.055:.18):0,()=>{
          shape([[-2,-2],[len-2,-2],[len,0],[len-1,2],[1,3]],tone(1.06-i*.085));
        });
      }
      shape([[5,-7],[10,-13],[kind==='fist'||kind==='point'?21:17,kind==='fist'||kind==='point'?-7:-21],[18,-5],[11,-2]],palm);
    });
    if(sign>0)at(u,v,angle-Math.PI/2,()=>{
      addAccessory('scanner',-18,-21,36,30);
    });
  }
  if(field)arm(-1,...field.slice(3,7));
  else arm(-1,reach?137:140,reach?208:220,reach?93:wind?119:161,reach?279:291);
  if(!wind)arm(1,ex,ey,wx,wy);
  at(hip,base,lean,()=>{
    ctx.scale(.54,.56);ctx.translate(-C,-386);
    ctx.save();ctx.beginPath();ctx.rect(C-18,123,36,76);ctx.clip();drawFace();ctx.restore();
    clip([[C-52,365],[C-56,226],[C-87,135],[C,100],[C+87,135],[C+56,226],[C+52,365],[C+90,442],[C-91,442]],()=>drawTop(tr));
    if(state.waist==='pouch')addAccessory('pouch',f?110:101,387,77,48);
    at(C,162,field?field[2]:wind?.18:-.04,()=>{
      ctx.translate(-C,-168);
      ctx.save();ctx.beginPath();ctx.rect(C-65,0,130,f?168:139);ctx.clip();ctx.translate(C+11,0);ctx.scale(.83,1);ctx.translate(-C,0);drawFace();ctx.restore();
      drawHair();headgear();
    });
    if(state.neck==='scarf')addAccessory('scarf',C-62,f?153:122,124,108);
  });
  if(wind)arm(1,ex,ey,wx,wy);
  if(field){ctx.restore();return;}
  // Wrist light stays attached to the scanner, including on the mirrored side.
  at(wx,wy,0,()=>{
    const radius=wind?49:reach?36:21,color=commandColors[key];
    const glow=ctx.createRadialGradient(0,0,1,0,0,radius);
    glow.addColorStop(0,'white');glow.addColorStop(.23,color);glow.addColorStop(1,color+'00');
    ctx.fillStyle=glow;ctx.fillRect(-radius,-radius,2*radius,2*radius);
    ctx.strokeStyle=color;ctx.lineWidth=2;
    if(wind||reach){
      ctx.beginPath();
      const sides=key==='firewall'?6:64,r=wind?49:frame===3?52:34;
      for(let i=0;i<=sides;i++){
        const a=i*Math.PI*2/sides;
        ctx.lineTo(r*Math.cos(a),r*Math.sin(a));
      }
      ctx.stroke();
    }
  });
  ctx.restore();
}
function headgear(){
const f=state.sex,hy=f?43:6;
switch(state.headgear){case "goggles":addAccessory("goggles",C-51,hy+29,102,44);break;case "headband":addAccessory("headband",C-57,hy+22,114,89);break;case "cap":addAccessory("cap",C-69,hy-7,138,102);break;case "headset":drawHeadset(hy+3);break;}
}
function render(){ctx.clearRect(0,0,W,H);drawFace();drawBlink();const tr=topTransform();drawPantsAndBoots();drawTop(tr);drawHair();drawGloves(tr);
const f=state.sex;headgear();
if(state.neck==="scarf")addAccessory("scarf",C-62,f?153:122,124,108);
if(state.wrist==="scanner"){const hx=handAnchor(tr,1);addAccessory("scanner",hx-22,410,45,36);}
if(state.waist==="pouch")addAccessory("pouch",f?110:101,387,77,48);

}

  if(command)drawCommand(command);else render();return canvas;
}
// A single canvas per avatar keeps edits smooth and avoids replacing a large backing
// store on every native picker change. A burst of edits renders only the latest state.
const avatarViews=new WeakMap();
function createAvatar(choices){
  const wrapper=document.createElement("div");
  wrapper.className="seeker-avatar seeker-raster-avatar";
  wrapper.setAttribute("role","img");wrapper.setAttribute("aria-label","Custom Seeker character");
  const placeholder=document.createElement("span");placeholder.className="seeker-avatar-placeholder";placeholder.textContent="Loading character…";wrapper.append(placeholder);
  const view={state:normalize(choices),canvas:null,pending:false,loading:false,paintedKey:null};
  function unavailable(){
    if(view.canvas){view.canvas.width=0;view.canvas.height=0;}
    view.canvas=null;view.paintedKey=null;
    wrapper.replaceChildren(placeholder);placeholder.textContent="Character artwork unavailable";
    wrapper.setAttribute("aria-label","Seeker character artwork unavailable");
  }
  function paint(){
    view.pending=false;
    if(!wrapper.isConnected)return;
    const key=JSON.stringify(view.state);
    if(view.canvas&&view.paintedKey===key)return;
    if(!requiredAssets(view.state).every(name=>clean[name])){
      view.loading=true;
      if(!view.canvas){placeholder.textContent="Loading character…";wrapper.setAttribute("aria-label","Loading Seeker character");}
      // Capture the requested look for error handling; the next paint always
      // uses the latest choices, including changes during a pending download.
      loadAssets(view.state).then(()=>{
        view.loading=false;schedule();
      }).catch(()=>{
        view.loading=false;
        if(!wrapper.isConnected)return;
        if(JSON.stringify(view.state)!==key)schedule();
        else unavailable();
      });
      return;
    }
    try{
      const canvas=view.canvas||document.createElement("canvas");
      view.canvas=canvas;
      renderAvatar(canvas,view.state);
      if(view.paintedKey===null){canvas.setAttribute("aria-hidden","true");wrapper.replaceChildren(canvas);}
      view.paintedKey=key;wrapper.setAttribute("aria-label","Custom Seeker character");
    }catch{unavailable();}
  }
  function schedule(){
    if(view.pending||view.loading)return;
    view.pending=true;
    if(typeof root.requestAnimationFrame==="function")root.requestAnimationFrame(paint);
    else Promise.resolve().then(paint);
  }
  avatarViews.set(wrapper,{set(next){view.state=normalize(next);schedule();},blink(){
    if(view.blinking||!view.canvas||view.loading||view.pending||!wrapper.isConnected||view.paintedKey!==JSON.stringify(view.state))return;
    const key=view.paintedKey;view.blinking=true;
    try{renderAvatar(view.canvas,view.state,true);}catch{view.blinking=false;return;}
    setTimeout(()=>{view.blinking=false;if(view.canvas&&view.paintedKey===key){try{renderAvatar(view.canvas,view.state);}catch{view.paintedKey=null;schedule();}}},120);
  }});
  schedule();
  return wrapper;
}
function updateAvatar(wrapper,choices){
  const view=avatarViews.get(wrapper);
  if(!view)return false;
  view.set(choices);return true;
}
function blinkAvatar(wrapper){avatarViews.get(wrapper)?.blink();}
let editorSerial=0;
function mountEditor(container,choices,onChange,{grouped=false}={}){
  let state=normalize(choices);
  const fields=[
    ["sex","Character base",["Masculine","Feminine"]],
    ["hair","Hairstyle",()=>hairNames[state.sex]],["hairColor","Hair colour",hairColors],
    ["skinColor","Skin tone",skinColors],["eyeColor","Eye colour",eyeColors],
    ["jacket","Jacket",styles],["trousers","Trousers",styles],["boots","Boots",styles],
    ["headgear","Headwear",accessoryValues.headgear],["neck","Neckwear",accessoryValues.neck],
    ["wrist","Wrist accessory",accessoryValues.wrist],["waist","Waist accessory",accessoryValues.waist],
    ["gloves","Gloves",accessoryValues.gloves]
  ];
  const controls={};
  let panels=null;
  if(grouped){
    const names=["Appearance","Clothing","Accessories"], serial=++editorSerial;
    const tabs=document.createElement("div");
    tabs.className="seeker-editor-tabs";tabs.setAttribute("role","tablist");tabs.setAttribute("aria-label","Seeker customisation category");
    container.className+=" seeker-grouped-controls";
    const buttons=[];
    panels=names.map((name,i)=>{
      const panel=document.createElement("div"),tab=document.createElement("button");
      panel.className="seeker-editor-panel";
      panel.id="seeker-editor-"+serial+"-panel-"+i;panel.setAttribute("role","tabpanel");
      tab.type="button";tab.textContent=name;tab.id="seeker-editor-"+serial+"-tab-"+i;
      tab.setAttribute("role","tab");panel.setAttribute("aria-labelledby",tab.id);
      tab.setAttribute("aria-controls",panel.id);
      tab.onclick=()=>activate(i);buttons.push(tab);tabs.append(tab);
      return panel;
    });
    function activate(i){panels.forEach((panel,j)=>{panel.hidden=i!==j;buttons[j].setAttribute("aria-selected",String(i===j));buttons[j].tabIndex=i===j?0:-1;});}
    buttons.forEach((button,i)=>{button.onkeydown=event=>{if(event.key==="ArrowLeft"||event.key==="ArrowRight"||event.key==="Home"||event.key==="End"){event.preventDefault();const j=event.key==="Home"?0:event.key==="End"?2:(i+(event.key==="ArrowRight"?1:2))%3;activate(j);buttons[j].focus();}};});
    container.append(tabs,...panels);activate(0);
  }
  function fill(key,items){
    const c=controls[key];c.replaceChildren();
    items.forEach((name,i)=>{const o=document.createElement("option");
      o.value=String(accessoryValues[key]?name:i);o.textContent=accessoryValues[key]?(name==="fingerless"?"Fingerless gloves":name==="scanner"?"Rift Scanner":name[0].toUpperCase()+name.slice(1)):name;c.append(o);
    });c.value=String(state[key]);
  }
  function sync(){for(const [key,,items] of fields)fill(key,typeof items==="function"?items():items);}
  function changed(){state=normalize(state);onChange({...state});}
  for(const [index,[key,labelText]] of fields.entries()){
    const label=document.createElement("label");label.textContent=labelText;
    const choice=document.createElement("select");controls[key]=choice;
    choice.onchange=()=>{state[key]=accessoryValues[key]?choice.value:Number(choice.value);if(key==="sex")fill("hair",hairNames[state.sex]);changed();};
    label.append(choice);(panels?panels[index<5?0:index<8?1:2]:container).append(label);
  }
  const actions=document.createElement("div");actions.className="seeker-layered-actions";
  const random=document.createElement("button");random.type="button";random.textContent="Randomise";
  random.onclick=()=>{state={...stateDefault,sex:Math.floor(Math.random()*2)};for(const key of numericKeys)state[key]=Math.floor(Math.random()*6);for(const [key,items] of Object.entries(accessoryValues))state[key]=items[Math.floor(Math.random()*items.length)];sync();changed();};
  const reset=document.createElement("button");reset.type="button";reset.textContent="Reset look";reset.onclick=()=>{state={...stateDefault};sync();changed();};
  actions.append(random,reset);container.append(actions);sync();
}
const api=Object.freeze({normalize,fromProfile,updateProfile,loadAssets,renderAvatar,renderCommand,createAvatar,updateAvatar,blinkAvatar,mountEditor});
if(typeof module==="object"&&module.exports)module.exports=api;
else root.ScanbornSeekerAvatar=api;
})(typeof window==="object"?window:globalThis);
