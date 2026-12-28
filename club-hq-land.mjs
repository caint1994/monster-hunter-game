// Seeker Club HQ · the island, buildings and collision map use the same grid.
// Draw the whole island once. Only the water and lights need a second pass.
const T = 24, N = 35, size = T * N;
const {abs, min, max, floor, round, sqrt, cos, sin, PI} = Math;
const at = n => T * n + T / 2;
const sides = [-1, 1];
const buildings = [
  ['arena', 7, 10], ['hall', 17, 8], ['gate', 27, 10],
  ['dojo', 5, 19], ['lodge', 29, 19],
  ['forge', 9, 28], ['market', 25, 28], ['war', 17, 28]
];
const terrain = Array.from({length:N}, () => Array(N).fill('sea'));
const blocked = new Set();
const tile = (x,y) => terrain[y]?.[x] || 'sea';
function area(x,y,w,h,type) {
  for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) {
    if(type) terrain[j][i] = type;
    else blocked.add(j*N+i);
  }
}
for(let y=1;y<32;y++) {
  const inset = [0,11,5,3,2][y] || [0,10,5,3,2][32-y] || 1;
  area(inset,y,N-inset*2,1,'lawn');
}
for(const x of [11,22]) area(x,0,2,9,'sea');
area(0,24,N,2,'sea');
area(14,31,7,2,'pier');
area(16,33,3,1,'pier');
for(const [x,y,w,h] of [
  [6,10,23,3],[14,8,7,3],[4,10,6,2],[25,10,6,2],
  [9,13,17,8],[4,19,27,2],[11,21,13,2],[16,23,3,7],
  [12,23,2,7],[21,23,2,7],[7,28,21,2]
]) area(x,y,w,h,'stone');
// The War Room spans the central channel. Both side bridges stay open.
for(const x of [12,21]) area(x,24,2,2,'bridge');
area(15,24,5,2,'fort');
for(const [kind,x,y] of buildings) {
  const w = kind==='hall'?4:['market','forge','war'].includes(kind)?2:3;
  const h = kind==='hall'||kind==='arena'||kind==='gate'?6:5;
  area(x-w,y-h,2*w+1,h);
}
area(15,14,5,4); // fountain
area(16,12,3,2); // crystal
const trees=[], props=[];
function pair(kind,x,y) {
  for(const t of [x,N-1-x]) {
    (kind==='pink'||kind==='jade'?trees:props).push([kind,t,y]);
    area(t,y,1,1);
  }
}
for(const [x,y] of [
  [4,3],[6,3],[8,3],[10,3],[13,2],[2,5],[3,6],[2,8],[3,9],[2,10],
  [2,12],[4,13],[6,13],[8,13],[1,16],[1,18],[1,20],[2,21],[3,22],[5,23],
  [7,23],[2,27],[3,28],[5,29],[6,30],[8,30],[10,31],[12,31]
]) pair('jade',x,y);
for(const [x,y] of [[3,5],[2,7],[3,11],[10,9],[13,9],[9,14],[3,13],[4,22],[8,22],[11,23],[4,28],[11,31]])
  pair('pink',x,y);
trees.sort((a,b)=>a[2]-b[2]);
for(const [x,y] of [[11,14],[12,17],[10,20],[13,11],[14,22],[7,20],[10,29],[14,30]]) pair('flower',x,y);
for(const [x,y] of [[11,11],[12,14],[9,18],[11,20],[14,26],[14,29],[6,28],[3,19]]) pair('lamp',x,y);
for(const [x,y] of [[13,15],[14,9],[14,23],[14,32]]) pair('flag',x,y);
for(const [x,y] of [[12,16],[11,16],[12,21],[13,21]]) pair('seat',x,y);

// Don't accept a remote visit at a point beyond the harbour rail or
// hidden in a roof garden. Only the district connected to the plaza counts.
const district=new Set([20*N+17]);
for(const i of district) {
  const u=i%N,v=floor(i/N);
  for(const [x,y] of [[u+1,v],[u-1,v],[u,v+1],[u,v-1]]) {
    if(tile(x,y)!=='sea'&&!blocked.has(y*N+x)) district.add(y*N+x);
  }
}
export function walkable(x,y) {
  return Number.isInteger(x) && Number.isInteger(y) &&
    x>=0 && x<N && y>=0 && y<N && district.has(y*N+x);
}

const ink='#192440', deep='#283a59', slate='#556589', mist='#8c99ae', ice='#b9d4da',
  white='#ffffec', cream='#ffedbb', gold='#ffb535', sun='#ffe977', amber='#b8612d',
  brass='#7d4035', brown='#553341', oak='#a4513e', tan='#e29957', red='#ed4c35',
  aqua='#55f8f7', mint='#adfff5', teal='#21869a', blue='#215198', shadow='#21386655';
const devices = {
  sun:['#ff9423','#bd4528','#fff799'], wave:['#159ee0','#224093',mint],
  bolt:['#9c5beb','#5835a6',sun], leaf:['#27b879','#10636a','#e1ff7d'],
  moon:['#5972df','#382880',mint], flame:['#ff5743','#ae2644',sun]
};
const roofs = {
  ruby:['#671e3c','#ad283f','#ed4638','#ff9361'],
  sky:['#203278','#224eab','#169ee2','#72f3fa'],
  violet:['#35246f','#5542ba','#9960f6','#eb9ffb'],
  green:['#154457','#176460','#12a278','#72df9e'],
  orange:['#78353f','#bf4a28','#f38025','#ffd660']
};

// Bake tiny details directly into the same buffer. This avoids thousands
// of canvas state changes on phones. Native byte order is used throughout.
function mosaic(ctx,width=size,height=size) {
  const image=ctx.createImageData(width,height),bytes=image.data;
  const pixels=new Uint32Array(bytes.buffer);
  const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
  const palette=Object.create(null);
  let dx=0,dy=0;
  function color(k){
    const rgb=parseInt(k.slice(1,7),16);
    rgba[0]=rgb>>>16;rgba[1]=rgb>>>8;rgba[2]=rgb;rgba[3]=255;
    return palette[k]=word[0];
  }
  function blend(k,x,y,end,bottom) {
    const t=parseInt(k.slice(7),16)/255,base=1-t;
    const rgb=parseInt(k.slice(1,7),16);
    const a=(rgb>>>16)*t,b=((rgb>>>8)&255)*t,c=(rgb&255)*t;
    for(let j=y;j<bottom;j++) for(let i=4*(j*width+x);i<4*(j*width+end);i+=4) {
      bytes[i]=bytes[i]*base+a;bytes[i+1]=bytes[i+1]*base+b;bytes[i+2]=bytes[i+2]*base+c;
    }
  }
  function r(x,y,w,h,k){
    const left=max(0,dx+round(x)),top=max(0,dy+round(y));
    const end=min(width,dx+round(x+w)),bottom=min(height,dy+round(y+h));
    if(end<=left||bottom<=top)return;
    if(k.length===9)return blend(k,left,top,end,bottom);
    const fill=palette[k]??color(k);
    for(let j=top;j<bottom;j++){
      const last=j*width+end;
      if(end-left>16)pixels.fill(fill,j*width+left,last);
      else for(let i=j*width+left;i<last;i++)pixels[i]=fill;
    }
  }
  return {r,origin(x,y){dx=x;dy=y},paint(){ctx.putImageData(image,0,0)}};
}

// Snap both ends of strokes to native pixels, including the curves.
function brush(r) {
  function line(x,y,u,v,k,d=1) {
    const n=max(1,round(max(abs(u-x),abs(v-y))));
    for(let i=0;i<=n;i++) r(x+(u-x)*i/n,y+(v-y)*i/n,d,d,k);
  }
  function oval(x,y,w,h,k) {
    for(let i=-h;i<=h;i++){
      const a=round(w*sqrt(1-(i/(h+.2))**2));
      r(x-a,y+i,2*a+1,1,k);
    }
  }
  function box(x,y,w,h,k,b=ink) {
    r(x+1,y,w-2,h,b); r(x,y+1,w,h-2,b);
    r(x+1,y+1,w-2,h-2,k);
  }
  function jewel(x,y,w,h,k){
    for(let i=-h;i<=h;i++){
      const a=round(w*(1-abs(i)/h));
      r(x-a,y+i,2*a+1,1,k);
    }
  }
  function spark(x,y,n,k=white) {
    r(x-n,y,n*2+1,1,k);r(x,y-n,1,n*2+1,k);
    if(n>=4) r(x-1,y-1,3,3,k);
  }
  return {line,oval,box,jewel,spark};
}

// A cutaway of the War Room while the Seeker is at the door. The actual
// draw, standings and targets are loaded only after opening the board.
export function drawWarTable(canvas) {
  canvas.width=336;canvas.height=108;
  const {r,paint}=mosaic(canvas.getContext('2d'),canvas.width,canvas.height);
  const {line,oval,box,jewel,spark}=brush(r);
  r(0,0,336,108,'#10213c');
  for(let j=0;j<9;j++)for(let i=-1;i<16;i++){
    r(i*22+(j%2)*11,j*8,21,7,j<6?'#213454':'#385071');
  }
  for(let j=0;j<7;j++){
    r(0,66+j*7,336,1,ink);
    line(168+(j-3)*46,65,168+(j-3)*64,108,ink);
  }
  for(const s of sides){
    const x=168+s*124;
    const colors=s<0?roofs.sky:roofs.ruby;
    for(const dx of [-28,28]){
      box(x+dx-7,-2,15,66,slate);r(x+dx-5,0,4,61,mist);
      for(const y of [6,56]){box(x+dx-9,y,19,6,amber);r(x+dx-8,y+1,17,1,sun)}
    }
    for(let j=-17;j<=17;j++){
      const h=55-floor(abs(j)*.75);
      r(x+j,0,1,h,ink);r(x+j,0,1,h-2,gold);
      if(abs(j)<16)r(x+j,0,1,h-4,colors[abs(j)%12<3?1:2]);
    }
    jewel(x,25,11,16,gold);jewel(x,25,9,14,colors[0]);
    jewel(x,25,5,9,sun);jewel(x,25,3,6,white);
    for(const dx of [-12,12])r(x+dx,0,1,40,colors[3]);
    const torch=x+28*s;
    oval(torch,36,25,25,'#ff97532a');oval(torch,36,17,18,'#ff975333');
    box(torch-3,42,7,18,brass);box(torch-8,41,17,6,gold);
    for(const j of [-4,0,4])jewel(torch+j,35,4,j?7:13,red);
    jewel(torch,36,5,10,sun);jewel(torch,37,3,6,white);
  }
  oval(168,99,136,16,ink);
  for(const [w,h,y,k] of [[129,40,80,ink],[127,39,78,brass],[126,38,76,tan],[126,38,74,brown],
    [129,40,65,ink],[127,39,65,gold],[125,38,65,cream],[120,36,65,deep],[118,35,65,teal],
    [116,34,65,aqua],[114,33,65,'#1367a0']])oval(168,y,w,h,k);
  for(let j=0;j<32;j++){
    const a=j*PI/16,x=168+123*cos(a),y=65+37*sin(a);
    jewel(x,y,3,2,amber);jewel(x,y,2,1,sun);
  }
  for(let j=-3;j<=3;j++){
    const w=round(109*sqrt(1-(j/3.5)**2));
    r(168-w,65+9*j,w*2,1,'#62edfd5e');
  }
  for(let j=-6;j<=6;j++){
    const h=round(31*sqrt(1-(j/6.5)**2));
    r(168+j*17,65-h,1,2*h+1,'#62edfd5e');
  }
  for(const s of sides){
    const x=168+62*s,y=65-5*s;
    const colors=s<0?roofs.sky:roofs.ruby;
    for(const [dx,dy,w,h] of [[0,0,29,12],[-21,4,10,6],[14,-6,17,7],[-6,13,6,3],[33,7,5,2]]){
      oval(x+dx,y+dy+2,w+2,h+2,mint);oval(x+dx,y+dy+1,w+1,h+1,tan);
      oval(x+dx,y+dy,w,h,cream);oval(x+dx,y+dy,w-2,h-1,'#8ccc65');
    }
    oval(x,y+2,20,4,teal);
    box(x-13,y-15,27,18,mist);r(x-12,y-14,21,15,cream);box(x-4,y-8,9,11,deep);
    for(const d of sides){
      const tx=x+d*13;
      box(tx-5,y-19,11,23,ice);r(tx+2,y-18,3,21,mist);box(tx-2,y-12,5,9,deep);
      for(let j=0;j<11;j++){
        const w=round(j*.7);
        r(tx-w-1,y-29+j,2*w+3,1,ink);r(tx-w,y-29+j,2*w+1,1,colors[1]);
        r(tx-w,y-29+j,w+1,1,colors[2]);
      }
      r(tx-7,y-19,15,2,gold);
    }
    box(x-1,y-42,3,28,sun);jewel(x,y-43,3,4,gold);
    for(let j=0;j<20;j++){
      const h=13-floor(j*.5),top=y-40+round(sin(j*.3));
      r(x+j+1,top,1,h,ink);r(x+j+1,top+1,1,h-2,colors[2]);r(x+j+1,top+1,1,1,colors[3]);
    }
    for(let i=1;i<6;i++)oval(168+s*i*6,64-round(i*s*.8),1,1,sun);
  }
  jewel(168,64,10,14,blue);jewel(168,64,8,12,gold);jewel(168,64,5,9,sun);
  spark(168,64,6);spark(151,78,3);spark(185,49,2);paint();
}

export function drawGround(ctx,{emblem='sun',banner,level=1,warChampion=false}={}) {
  const {r,origin,paint:finish}=mosaic(ctx);
  const {line,oval,box,jewel,spark}=brush(r);
  const key=Object.hasOwn(devices,emblem)?emblem:'sun';
  const [bright,dark,light]=devices[key];
  const cloth=banner==='banner_dawn'?roofs.orange:banner==='banner_night'?roofs.violet:[dark,dark,bright,light];
  let seed=177053;
  const rand=n=>floor(((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)*n);
  const pick=a=>a[rand(a.length)];
  const land=(x,y)=>tile(x,y)==='lawn'||tile(x,y)==='stone';


  // Tidal channel. Long broken streaks run beneath the quays and bridges.
  r(0,0,size,size,'#176aa6');
  for(let y=0;y<size;y+=4) for(let x=-rand(40);x<size;x+=36+rand(26)){
    r(x,y,22+rand(60),4+rand(3)*2,pick(['#10619f','#197bb5','#2187bc','#1674af']));
  }
  for(let y=0;y<N;y++) for(let x=0;x<N;x++){
    if(!land(x,y)) continue;
    const a=x*T,b=y*T;
    r(a-14,b-8,52,58,'#168fae'); r(a-10,b-5,44,53,'#18a8bb');
    r(a-6,b-3,36,48,'#42c8c9'); r(a-3,b-1,30,43,'#94f1e5');
  }
  for(let i=0;i<900;i++){
    const x=rand(size),y=rand(size),w=3+rand(12);
    r(x,y,w,1,'#7efafa8f');r(x+2,y-1,3,1,'#e2fffad9');
    if(i%6===0){r(x+w+2,y-1,5,1,mint);r(x-2,y-2,5,1,aqua)}
  }
  for(let y=0;y<N;y++) for(let x=0;x<N;x++) {
    if(!land(x,y)) continue;
    const a=x*T,b=y*T;
    if(!land(x,y+1)){
      r(a,b+T,24,16,deep);r(a,b+T,24,5,'#344b6a');
      for(let j=0;j<24;j+=6){
        r(a+j,b+26,5,9+rand(5),pick(['#496484','#6b7587','#597293']));
        r(a+j,b+27,2,3+rand(8),'#88999e');
        r(a+j,b+29,5,2,deep);
        if(rand(3)===0)r(a+j,b+32,3,2,ice);
      }
      r(a,b+T,24,3,'#254357');
      r(a,b+40,24,1,mint);
    }
    r(a,b,T,T,'#80c867');
    for(let i=0;i<9;i++){
      const X=a+rand(20),Y=b+rand(21);
      r(X,Y,3+rand(4),2,pick(['#75be61','#89d46d','#8ace65']));
      if(i%3===0){
        r(X,Y-1,1,2,'#58ab58');r(X+2,Y-2,1,2,'#58ab58');r(X+3,Y-3,1,1,'#c8eb68');
      }
    }
    for(const d of sides){
      if(!land(x+d,y)){
        r(a+(d>0?21:0),b,3,24,'#205266');r(a+(d>0?20:3),b,2,24,'#dced88');
      }
      if(!land(x,y+d)){
        r(a,b+(d>0?21:0),24,3,'#234a59');r(a,b+(d>0?19:3),24,2,'#d3eb88');
      }
    }
    if(tile(x,y)!=='stone') continue;
    r(a,b,T,T,'#c89c7d');
    for(let j=0;j<3;j++) for(let i=0;i<2;i++){
      const X=a+i*12,Y=b+j*8;
      r(X,Y,11,7,pick(['#f5d899','#efd294','#ffe0a3','#f9d59c']));
      r(X+1,Y,9,1,'#ffedbd');r(X+2,Y+6,9,1,'#e7bd85');
      if(rand(3)===0)r(X+rand(7),Y+rand(5),3,1,'#eac78b');
    }
    for(const d of sides){
      const curb=(X,Y,w,h)=>{
        r(X,Y,w,h,'#96715f');r(X+1,Y+1,w-2,h-2,'#ffeda3');
      };
      if(tile(x+d,y)!=='stone')curb(a+(d>0?20:0),b,4,24);
      if(tile(x,y+d)!=='stone')curb(a,b+(d>0?20:0),24,4);
    }
  }
  function planks(x,y,w,h) {
    r(x,y,w,h,deep);
    for(let i=1;i<h;i+=6) {
      r(x+1,y+i,w-2,5,oak);r(x+2,y+i,w-4,3,tan);
      r(x+3,y+i,w-6,1,'#ffd38b');
      for(let j=8;j<w-5;j+=14)r(x+j,y+i+1,5,1,amber);
    }
  }
  function post(x,y) {
    box(x-4,y-6,9,14,oak);
    r(x-3,y-6,2,12,tan);r(x+2,y-6,2,12,brown);
    oval(x,y-6,4,3,ink);oval(x,y-6,3,2,cream);r(x-2,y-7,3,2,tan);
  }
  for(const [x,w] of [[288,48],[504,48]]){
    planks(x,568,w,66);
    for(const X of [x,x+w-4]){
      box(X-1,562,7,68,brown);r(X,563,4,63,oak);r(X,563,2,63,gold);
      for(let y=564;y<=628;y+=16) post(X+2,y);
    }
  }
  planks(336,744,168,48);planks(384,789,72,27);
  for(const x of [340,380,460,500]){
    post(x,746);post(x,789);
  }
  post(388,814);post(452,814);

  // A compass rose in warm limestone with concentric aquamarine inlay.
  const cx=420,cy=396;
  for(const [w,h,k] of [[158,130,'#6c6e7b'],[156,128,'#ffe7ab'],[153,125,'#b5805e'],
    [151,123,'#44788e'],[146,118,'#fed789'],[142,114,'#c9916c'],[140,112,'#f7daac'],
    [118,95,'#e9b87f'],[116,93,'#ffe4b6'],[92,74,'#e9be8d'],[90,72,'#f7daa9']]) oval(cx,cy,w,h,k);
  for(let i=0;i<64;i++){
    const a=i*PI/32,dx=cos(a),dy=sin(a);
    line(cx+dx*57,cy+dy*45,cx+dx*140,cy+dy*112,'#dfae774d');
    const x=cx+148*dx,y=cy+120*dy;
    if(i%8===0){
      jewel(x,y,7,9,brass);jewel(x,y,6,7,sun);jewel(x,y,3,5,teal);
    } else if(i%2===0)jewel(x,y,2,3,cream);
    else r(x,y,1,2,'#5abcc0');
  }
  for(let i=0;i<16;i++){
    const a=i*PI/8,dx=cos(a),dy=sin(a),len=i%2?97:136;
    for(let j=42;j<=len;j++){
      const t=(1-j/len)*21;
      const X=cx+dx*j,Y=cy+dy*j*.8;
      line(X,Y,X+t*dy,Y-.8*t*dx,'#eaba79',2);
      line(X,Y,X-t*dy,Y+.8*t*dx,'#ffeeaf',2);
    }
  }
  // Earned decorations stay in the ground buffer, behind visitors. Keep
  // them off the terrain grid and out of the island's seeded random stream.
  if(level>=2) {
    for(let i=0;i<16;i++){
      const a=i*PI/8,dx=cos(a),dy=sin(a),len=i%2?93:136;
      for(let j=50;j<=len;j++){
        const w=(len-j)*.14,x=cx+dx*j,y=cy+dy*j*.8;
        line(x,y,x+dy*w,y-dx*w*.8,'#187896',2);
        line(x,y,x-dy*w,y+dx*w*.8,'#6de4d9',2);
        for(const s of sides)r(x+s*dy*w,y-s*dx*w*.8,2,2,s<0?white:gold);
      }
      const x=cx+dx*101,y=cy+dy*81;
      jewel(x,y,5,7,brass);jewel(x,y,4,6,gold);jewel(x,y,2,4,blue);r(x-1,y-2,2,2,mint);
    }
  }

  // Every standard on the island bears the club's actual device.
  function badge(x,y) {
    oval(x,y,12,12,ink);oval(x,y,11,11,gold);oval(x,y,10,10,sun);
    oval(x,y,9,9,dark);oval(x,y,8,8,bright);
    if(key==='sun'){
      for(let i=0;i<8;i++){
        const a=PI/4*i;
        line(x+cos(a)*3,y+sin(a)*3,x+cos(a)*7,y+sin(a)*7,light);
      }
      oval(x,y,4,4,light);oval(x,y,2,2,bright);r(x-1,y-1,2,2,white);
    } else if(key==='leaf'){
      for(let i=-4;i<5;i++) oval(x+i,y-i,max(1,4-abs(i)),max(1,4-abs(i)),light);
      line(x-6,y+6,x+2,y-2,dark);
    } else if(key==='moon'){
      oval(x-1,y,6,6,light);oval(x+2,y-2,5,5,bright);spark(x+3,y-3,2);
    } else if(key==='bolt'){
      for(let j=0;j<6;j++){
        r(x-j,y-6+j,5,1,light);r(x-j+1,y+j,4,1,light);
      }
      r(x-5,y-1,10,2,light);
    } else if(key==='wave'){
      oval(x+1,y,6,6,light);oval(x+4,y,4,4,bright);
      r(x-6,y-6,4,7,bright);r(x-6,y+2,6,2,light);
      line(x-5,y+4,x+1,y+5,white);
    } else {
      oval(x,y+2,5,4,light);jewel(x,y-1,3,6,light);jewel(x-4,y,1,3,light);
      jewel(x+3,y,2,4,light);jewel(x,y+3,2,3,bright);
    }
    spark(x-7,y-7,2);
  }
  function standard(x,y) {
    oval(x+3,y,11,5,shadow);box(x-6,y-6,13,8,slate);
    box(x-4,y-9,9,6,gold);box(x-2,y-60,5,54,amber);r(x-1,y-57,1,50,sun);
    box(x-18,y-56,37,5,amber);r(x-17,y-55,35,1,sun);
    for(let i=-14;i<=14;i++) {
      const h=43-floor(abs(i)*.55);
      r(x+i,y-52,1,h,ink);r(x+i,y-52,1,h-2,gold);
      if(abs(i)<13)r(x+i,y-52,1,h-4,cloth[abs(i)>10?1:2]);
    }
    r(x-10,y-51,2,32,cloth[3]);r(x+9,y-52,2,33,cloth[1]);
    for(const dx of [-16,-8,8,16])r(x+dx-1,y-56,3,5,gold);
    jewel(x,y-60,5,7,ink);jewel(x,y-60,4,6,gold);jewel(x-1,y-61,2,3,sun);
    badge(x,y-34);
  }
  function pennant(x,y,k=red) {
    box(x-1,y-28,3,30,cream);
    for(let i=0;i<24;i++){
      const Y=y-25+round(1.6*sin(i*.27)),h=12-floor(i*.38);
      r(x+2+i,Y,1,h,ink);r(x+2+i,Y+1,1,h-2,k);
      r(x+2+i,Y+2,1,1,gold);
    }
    oval(x,y-28,3,3,ink);oval(x,y-29,2,2,sun);
  }
  function vessel(x,y,k) {
    oval(x,y+4,39,6,'#16396899');oval(x-7,y+7,37,3,'#9ceadc66');
    for(let j=0;j<16;j++){
      const w=round(35-6*(j/16)**2-j*.35);
      r(x-w,y-10+j,w*2,1,j<2||j>13?ink:j<5?gold:j<8?brown:oak);
    }
    r(x-25,y,50,1,tan);
    for(let i=-18;i<=18;i+=12) {oval(x+i,y-2,3,3,brass);oval(x+i,y-2,2,2,deep)}
    line(x+3,y-65,x-33,y-10,deep);
    box(x+2,y-66,4,58,oak);
    for(let j=0;j<45;j++){
      const a=round(5+27*sqrt(1-((45-j)/46)**2));
      r(x+3-a,y-58+j,a,1,deep);r(x+4-a,y-58+j,a-2,1,j<4||j>41?k:cream);
      r(x+6-a,y-58+j,2,1,white);
      if(j>8){
        const w=round(j*.49);
        r(x+6,y-58+j,w,1,deep);if(w>3)r(x+7,y-58+j,w-2,1,j>40?gold:white);
      }
    }
    jewel(x-10,y-30,6,10,k);jewel(x-10,y-30,3,6,sun);
    pennant(x+4,y-51,k);
  }
  vessel(289,808,cloth[2]);vessel(551,803,red);
  if(level>=6) for(const x of [218,622]) {
    // A matched pair of striped lighthouses beyond the outer moorings.
    oval(x,801,23,6,aqua);oval(x,798,21,7,deep);oval(x,796,19,6,slate);
    for(let i=0;i<32;i++){
      const w=7+floor(i/6),stripe=floor(i/8)%2;
      r(x-w,764+i,w*2+1,1,ink);
      r(x-w+1,764+i,w*2-1,1,stripe?red:white);
      r(x+w-4,764+i,4,1,stripe?roofs.ruby[1]:mist);
    }
    box(x-3,785,7,11,deep);box(x-3,768,7,6,blue);r(x-1,769,2,4,aqua);
    box(x-9,748,19,16,gold);r(x-6,749,13,12,sun);r(x-5,751,11,8,white);
    box(x-13,761,27,5,amber);r(x-11,762,23,2,gold);
    for(let i=0;i<10;i++){
      r(x-1-i,738+i,3+i*2,1,ink);r(x-i,738+i,1+i*2,1,red);
      r(x-i,738+i,i,1,roofs.ruby[3]);r(x+1,738+i,i,1,roofs.ruby[1]);
    }
    jewel(x,738,3,5,brass);jewel(x,737,2,3,sun);
    for(const s of sides){
      for(let j=0;j<30;j++)r(x+s*(10+j),752-j*.2,1,7+j*.4,'#ffec9255');
      spark(x+s*16,755,4);
    }
  }

  function blossom(x,y,k){
    r(x-3,y-1,7,3,k);r(x-1,y-3,3,7,k);
    r(x-1,y-1,3,3,gold);r(x-1,y-1,2,2,white);
  }
  function bush(x,y,w,h) {
    oval(x,y,w,h,'#126367');
    for(let i=0;i<w*2;i++){
      const u=rand(2*w-4)-w+2,v=(rand(h)-h*.7)*sqrt(1-(u/w)**2);
      oval(x+u,y+v,3,2,v<0?'#56b74f':'#2a9452');
      r(x+u-1,y+v-2,3,1,'#b1dc63');
    }
  }
  function tree(x,y,pink) {
    const hues=pink?['#762f61','#ae4371','#d7557a','#f77d94','#ffa8af','#ffdfc6']:
      ['#114757','#0a6757','#14946b','#32b877','#7cd05f','#d3e85b'];
    oval(x+7,y+1,22,7,'#22625772');
    for(const s of sides) {
      line(x-2,y-14,x+s*9-2,y-1,brown,5);line(x,y-14,x+s*9,y,oak,3);
    }
    box(x-6,y-23,13,24,brown);r(x-4,y-20,6,20,oak);r(x-3,y-19,2,15,tan);
    function cluster(cx,cy,w,h,shade) {
      oval(cx,cy,w+1,h+1,hues[0]);
      oval(cx,cy,w,h,hues[shade]);oval(cx-1,cy-3,w-1,h-2,hues[shade+1]);
      for(let i=0;i<30;i++){
        const u=rand(2*w)-w,v=rand(h)-h*.86;
        const Y=cy+v*sqrt(1-(u/w)**2);
        oval(cx+u,Y,2+rand(3),2,hues[shade+1+rand(2)]);
        if(i%2===0)r(cx+u-1,Y-2,3,2,hues[shade+2]);
      }
      for(let i=0;i<9;i++){
        const u=cx+rand(w*2-4)-w+2;
        r(u,cy-h*.34-rand(h*.45),2+rand(4),2,hues[shade+3]);
      }
    }
    oval(x,y-31,23,24,hues[0]);
    cluster(x,y-20,14,11,1);cluster(x+12,y-27,13,12,1);cluster(x-12,y-28,13,12,2);
    cluster(x+7,y-40,16,11,2);cluster(x-7,y-41,14,12,2);cluster(x-2,y-49,12,10,2);
    cluster(x+1,y-31,12,11,2);
    if(pink)for(let i=0;i<26;i++) {
      const X=x-17+rand(35),Y=y-54+rand(37);
      r(X,Y,2,3,cream);r(X-1,Y+1,4,1,white);
    }
    for(let i=0;i<6;i++)r(x-18+rand(36),y-3+rand(11),3,2,hues[4]);
  }
  function lamp(x,y) {
    oval(x+3,y,10,4,shadow);box(x-5,y-6,11,8,slate);box(x-4,y-8,9,4,gold);
    box(x-2,y-30,5,24,deep);r(x-1,y-27,1,20,ice);
    box(x-6,y-37,13,15,amber);r(x-4,y-36,9,12,sun);r(x-3,y-34,5,7,white);
    box(x-7,y-25,15,4,gold);box(x-8,y-39,17,4,slate);
    jewel(x,y-39,7,6,ink);jewel(x,y-39,5,4,teal);r(x-1,y-47,3,5,gold);
    r(x-8,y-38,17,1,cream);
  }
  function decor(k,x,y){
    if(k==='flag') return standard(x,y);
    if(k==='lamp') return lamp(x,y);
    oval(x+2,y+4,14,5,shadow);
    if(k==='flower') {
      box(x-11,y-8,23,14,slate);box(x-12,y-9,25,5,ice);
      r(x-9,y-3,19,4,cream);r(x-5,y+1,13,2,mist);
      bush(x,y-9,11,7);
      for(let i=-9;i<10;i+=6)blossom(x+i,y-11-rand(6),pick([white,red,'#ff74b1','#ac6add']));
    } else {
      for(const s of sides)box(x+s*8-1,y-15,4,21,brown);
      for(const dy of [-16,-11,-4,0]){
        box(x-12,y+dy,24,5,oak);r(x-11,y+dy+1,22,1,tan);
      }
    }
  }
  for(let i=0;i<190;i++) {
    const u=rand(N),v=rand(N);
    if(tile(u,v)!=='lawn') continue;
    const x=at(u)+rand(14)-7,y=at(v)+rand(14)-7;
    for(let j=0;j<5;j++){
      const X=x+rand(13)-6,Y=y+rand(10)-5;
      r(X-2,Y,5,3,'#45a563');blossom(X,Y,pick([sun,white,'#fa8c9b']));
    }
  }
  for(const [k,x,y] of trees)tree(at(x),at(y),k==='pink');

  function stairs() {
    for(let i=0;i<3;i++){
      box(-22+i*3,-3-i*4,45-i*6,6,slate);
      r(-21+i*3,-2-i*4,43-i*6,2,cream);
    }
    jewel(0,8,7,4,amber);jewel(0,8,5,3,sun);r(-2,7,5,2,white);
  }
  function beam(x,y,w) {
    box(x,y,w,7,brass);
    r(x+1,y+1,w-2,3,gold);r(x+2,y+1,w-4,1,sun);
    for(let j=7;j<w-6;j+=10){r(x+j,y+2,2,2,cream);r(x+j,y+5,3,2,ink)}
  }
  function pier(x,y,h,w=12) {
    box(x-w/2,y,w,h,mist);r(x-w/2+1,y+1,w*.6,h-2,cream);
    r(x-2,y+1,2,h-2,white);r(x+2,y+1,1,h-2,'#caa374');
    beam(x-w/2-2,y-2,w+4);beam(x-w/2-2,y+h-5,w+4);
  }
  function wall(x,y,w,h,k=cream) {
    box(x,y,w,h,slate);r(x+2,y+6,w-7,h-12,k);
    r(x+2,y+h-14,w-7,5,'#d0a46d');r(x+1,y+1,w-4,8,'#64455588');
    for(let i=0;i<w*h/200;i++){
      const X=x+rand(w-13)+2,Y=y+rand(h-15)+6;
      r(X,Y,4+rand(4),3,'#833e4222');r(X,Y+3,6,1,'#fffddd55');
    }
    beam(x-2,y,w+4);box(x-1,y+h-8,w+2,8,mist);r(x+1,y+h-7,w-2,2,cream);
  }
  function arch(x,y,w,h,k) {
    const b=floor(w/2);
    oval(x,y-h+b,b,b,k);r(x-b,y-h+b,b*2+1,h-b,k);
  }
  function window(x,y) {
    arch(x,y,16,27,brown);arch(x,y-1,12,24,'#196699');
    r(x-5,y-17,10,11,'#66d6e0');line(x-5,y-12,x,y-17,white,2);line(x,y-11,x+4,y-15,mint,2);
    r(x-1,y-22,2,21,brass);r(x-6,y-11,13,2,brass);box(x-9,y-3,19,5,gold);
  }
  function door(h=44,k=oak) {
    arch(0,-5,42,h+1,ink);
    arch(0,-6,38,h-2,gold);arch(0,-6,32,h-5,brass);
    arch(0,-7,28,h-7,ink);arch(0,-7,24,h-10,k);
    for(let j=-10;j<=10;j+=5)r(j,-h+13,1,h-20,brass);
    for(const s of sides){
      const X=s*7;
      jewel(X,-h+17,4,6,ink);jewel(X,-h+17,3,5,aqua);r(X-1,-h+14,2,3,mint);
      box(X-5,-19,11,4,brass);
      oval(s*4,-24,2,2,ink);r(s*4-1,-25,2,2,sun);
    }
    jewel(0,-h-4,5,6,brass);jewel(0,-h-5,4,4,cream);
    stairs();
  }
  function roof(x,y,w,h,flare,k) {
    const colors=roofs[k];
    for(let i=0;i<h;i++) {
      const a=w+floor(flare*i/h);
      r(x-a,y+i,2*a+1,1,ink);
      const t=i%7;
      r(x-a+2,y+i,2*a-3,1,colors[t===0?3:t===6?0:2]);
      if(t!==0&&t!==6) {
        for(let j=-a+6+(floor(i/7)%2)*5;j<a-2;j+=10) {
          r(x+j,y+i,1,1,colors[0]);r(x+j+1,y+i,1,1,colors[3]);
          if(t===5)r(x+j+1,y+i,min(8,a-j-2),1,colors[1]);
        }
      }
      r(x-a+1,y+i,3,1,colors[3]);r(x+a-5,y+i,5,1,colors[1]);
    }
    beam(x-w-2,y-4,2*w+5);beam(x-w-flare,y+h-2,2*w+2*flare+1);
  }
  function spire(x,y,w,h,k) {
    const colors=roofs[k];
    for(let i=0;i<h;i++){
      const a=1+round(w*(i/h)**1.28);
      r(x-a,y+i,a*2+1,1,ink);r(x-a+1,y+i,2*a-1,1,colors[1]);
      r(x-a+1,y+i,a+floor(a/3),1,colors[2]);
      r(x-a*.69,y+i,max(1,a*.34),1,colors[3]);
      if(i%9===8)r(x-a,y+i,2*a+1,1,colors[0]);
      if(i%9===0)r(x-a,y+i,a+2,1,colors[3]);
    }
    beam(x-w,y+h-2,w*2+1);jewel(x,y,5,8,ink);jewel(x,y,4,7,gold);r(x-2,y-3,2,5,sun);
  }
  function gable(x,y,w,k) {
    const colors=roofs[k],h=round(w*.83);
    for(let i=0;i<h;i++){
      const a=round(w*(1-i/h));
      r(x-a,y-i,2*a+1,1,ink);
      if(a>1)r(x-a+2,y-i,a*2-3,1,colors[0]);
      if(a>4)r(x-a+4,y-i,a*2-7,1,colors[i%6===0?0:1]);
    }
    for(const s of sides) {
      line(x,y-h-1,x+s*w,y-1,ink,5);
      line(x+1,y-h,x+s*w+1,y,amber,3);
      line(x+1,y-h,x+s*w+1,y,gold,2);
      line(x+1,y-h,x+s*w+1,y,sun);
    }
    beam(x-w-3,y-1,w*2+7);
    jewel(x+2,y-h-4,4,7,brass);jewel(x+2,y-h-4,3,6,sun);
  }
  function hall() {
    if(level>=9) for(const s of sides) {
      // The arches pass behind the central device and the watchtowers.
      for(let i=0;i<47;i++){
        const h=round(31*sqrt(1-(i/47)**2));
        const x=s*(33+i),y=-119-h;
        r(x,y,1,40+h,brass);r(x,y+2,1,5,gold);r(x,y+3,1,2,sun);
        r(x,y+9,1,30+h,blue);
      }
      for(let i=0;i<3;i++){
        const x=s*(59-10*i);
        pier(x,-125,38,9);
        jewel(x,-131,6,10,brass);jewel(x,-132,5,8,gold);jewel(x,-133,3,5,aqua);
      }
      for(let i=0;i<4;i++) {
        const x=s*(13+i*10),y=-144-i*5;
        line(x-3,y,s*10-3,-130+i*3,brass,7);
        line(x-2,y,s*10-2,-130+i*3,sun,5);
        jewel(x,y,5,9,amber);jewel(x,y,4,7,sun);jewel(x-1,y-1,2,5,white);
      }
      spark(s*43,-167,4);
    }
    // A pair of blue watchtowers frame the sunlit trophy gallery.
    for(const x of [-77,77]) {
      wall(x-17,-96,35,84,ice);window(x,-62);window(x,-24);
      spire(x,-140,22,46,'sky');pennant(x,-142,cloth[2]);
      box(x-14,-54,29,6,cream);
    }
    wall(-63,-75,127,71);roof(0,-104,42,35,24,'sky');
    wall(-30,-102,61,60,ice);roof(0,-124,19,25,14,'sky');
    for(const s of sides) {
      window(45*s,-21);
      for(const a of [26,60])pier(a*s,-61,56);
      window(s*16,-74);
    }
    beam(-73,-67,147);beam(-67,-60,135);
    gable(-2,-60,40,'sky');
    // Chalice on a stepped pedestal.
    for(const d of sides){
      oval(10*d,-74,6,6,amber);oval(10*d,-74,4,4,sun);
      oval(10*d,-74,2,2,deep);
    }
    oval(0,-73,9,8,amber);oval(0,-74,8,7,gold);
    r(-9,-82,19,8,gold);r(-5,-80,3,10,sun);
    box(-12,-84,25,5,sun);r(-2,-68,5,8,gold);box(-9,-64,19,5,gold);spark(-6,-78,3);
    door(44,'#205e9c');
    for(const s of sides){
      beam(37*s-11,-13,23);bush(40*s,-11,12,5);
      for(let i=-1;i<=1;i++)blossom(40*s+7*i,-14,red);
    }
    badge(0,-119);jewel(0,-144,7,12,amber);jewel(0,-145,5,10,sun);jewel(0,-146,2,6,white);
  }
  function arena() {
    // Stepped ellipse of the open stadium, red awnings and duelling blades.
    for(const x of [-60,-30,0,30,60])pennant(x,abs(x)*.3-106,x===0?gold:red);
    oval(0,-87,78,35,ink);oval(0,-87,76,33,gold);oval(0,-87,73,31,brass);
    for(let i=0;i<5;i++){
      oval(0,-84+i*3,71-2*i,28-i,roofs.ruby[i%2?2:0]);
      oval(0,-83+i*3,69-2*i,27-i,roofs.ruby[3]);
    }
    oval(0,-74,57,20,ink);oval(0,-73,55,19,'#ba5736');oval(0,-73,43,13,cream);
    oval(0,-73,39,11,'#f8b751');oval(0,-73,14,6,white);oval(0,-73,10,5,'#f8b751');
    for(let i=0;i<10;i++){
      const x=-67+15*i,y=-47-round((abs(x)/12)**2*.62);
      wall(x-8,y-9,17,53,'#f8d786');
      arch(x,y+34,11,29,brass);arch(x,y+34,7,26,deep);
      box(x-8,y-16,17,14,red);r(x-7,y-15,15,3,'#ff9671');
      beam(x-8,y-5,17);
    }
    for(const x of [-65,65]){
      wall(x-12,-70,25,55);window(x,-24);roof(x,-76,10,10,6,'ruby');
      for(const j of [-1,0,1]) box(x+j*10-4,-86,8,10,cream);
    }
    wall(-33,-56,67,51,'#f7c587');door(36);roof(0,-65,24,16,15,'ruby');
    oval(0,-60,21,21,ink);oval(0,-60,19,19,gold);oval(0,-60,17,17,'#ab2641');
    for(const s of sides) {
      line(10*s-2,-72,-13*s-2,-50,deep,5);
      line(10*s-1,-72,-7*s-1,-55,ice,3);
      line(10*s-1,-72,-7*s-1,-55,white);
      line(-12*s-1,-59,-4*s-1,-51,gold,3);
      jewel(-12*s,-48,3,3,sun);
    }
    spark(10,-71,3);
    if(level>=7) for(const x of [-65,65]){
      // Fire bowls on the two crenellated towers.
      const side=x<0?-1:1;
      for(const [dx,h] of [[-10,26],[9,31],[-2,41]]){
        for(let i=0;i<h;i++){
          const t=i/h,y=-94-i,u=x+side*(dx+4*sin(t*7)-t*3);
          const w=round((dx===-2?10:7)*sin((1-t)*PI*.74));
          r(u-w-1,y,2*w+3,1,roofs.ruby[0]);r(u-w,y,2*w+1,1,red);
          if(w>2)r(u-w+2,y,2*w-3,1,'#ff8527');
          if(w>4)r(u-w+4,y,2*w-7,1,gold);
          if(w>6)r(u-w+6,y,2*w-11,1,sun);
          if(w>8)r(u-1,y,3,1,white);
        }
      }
      oval(x,-96,18,9,ink);oval(x,-97,17,8,amber);oval(x,-99,13,4,sun);
      beam(x-19,-99,39);jewel(x,-94,4,6,brass);jewel(x,-94,3,5,white);
      spark(x-13*side,-126,3,sun);spark(x+9*side,-132,2);
    }
  }
  function portal() {
    // Obsidian standing stones, concentric runes, starfield and rift.
    for(let i=0;i<4;i++)oval(0,-10-i*5,80-i*7,17-i*2,[ink,slate,'#6653ab','#311d67'][i]);
    for(const x of [-63,63]){
      for(let j=0;j<76;j++){
        const w=round(6+j*.065);
        r(x-w,-104+j,2*w,1,ink);r(x-w+1,-104+j,w,1,'#634aaa');
        r(x-w+2,-104+j,2,1,'#b18bfd');
      }
      beam(x-11,-41,23);beam(x-9,-96,19);
      jewel(x,-106,10,19,ink);jewel(x,-106,8,16,'#943cf0');jewel(x,-108,5,11,'#fcbbff');
      for(let i=0;i<4;i++)jewel(x,-83+i*10,3,4,i%2===0?aqua:'#e587ff');
    }
    for(const [w,k] of [[54,ink],[51,'#50439f'],[49,'#9071e4'],[47,'#372a67'],[42,amber],
      [41,gold],[40,'#c687ff'],[38,'#763feb'],[35,'#5622ba'],[31,'#40148c'],[28,'#210f51']]) oval(0,-69,w,w+6,k);
    for(let i=0;i<20;i++) {
      const a=i*PI/10,x=44*cos(a),y=-69+50*sin(a);
      const color=i%5===0?gold:'#eeb4ff';
      jewel(x,y,4,5,color);
      if(i%5===0)jewel(x,y,7,10,amber);
      jewel(x,y,2,3,i%5===0?aqua:'#6a33cb');
    }
    for(let i=0;i<99;i++){
      const a=i*1.17,t=rand(31);
      r(t*cos(a),-69+t*sin(a),1,1,i%2?aqua:'#ffb0fb');
    }
    for(let i=0;i<6;i++) {
      const a=i*PI/3;
      for(let j=0;j<32;j++)r((j+3)*cos(a+j*.041),-69+(j+3)*sin(a+j*.041),2,2,j%6===1?white:'#885ffe');
    }
    jewel(0,-69,12,22,'#5732dc');jewel(0,-69,8,18,aqua);jewel(0,-69,4,16,white);
    for(let j=0;j<4;j++){
      box(-25-j*5,-21+j*5,51+j*10,8,deep);r(-24-j*5,-20+j*5,49+j*10,2,'#ce9bff');
    }
    jewel(0,7,7,4,deep);jewel(0,7,5,3,aqua);
    if(level>=8) {
      const stars=[[-56,-132],[-31,-145],[-13,-136],[0,-157],[19,-135],[34,-149],[55,-134]];
      for(let i=1;i<stars.length;i++){
        const [x,y]=stars[i-1],[a,b]=stars[i];
        line(x-1,y-1,a-1,b-1,roofs.violet[0],3);line(x,y,a,b,aqua);
      }
      for(const [x,y] of stars){
        const n=x?7:12;
        jewel(x,y,n,n+3,ink);jewel(x,y,n-1,n+1,x?roofs.violet[2]:gold);
        jewel(x,y,n-3,n-1,x?roofs.violet[3]:aqua);spark(x,y,n-2);
      }
    }
  }

  function dojo() {
    function eaves(y,w){
      for(let i=-w;i<=w;i++){
        const rise=round((abs(i)/w)**5*10);
        for(let j=0;j<19;j++){
          const v=rise+floor((18-j)*.6);
          if(abs(i)>w-v+rise)continue;
          const stripe=(i+w)%7;
          const k=j===18||j===0?ink:j===15?gold:j>15?brass:
            roofs.green[stripe===0||j%7===6?1:stripe===1||j%7===0?3:2];
          r(i,y+j-rise,1,1,k);
        }
      }
    }
    wall(-58,-59,117,52);wall(-41,-91,83,34);eaves(-97,56);eaves(-66,71);
    for(const s of sides){
      for(let i=0;i<3;i++)box(s*(12+9*i)-3,-80,8,14,brown);
      for(let i=0;i<7;i++)box(s*(22+5*i)-2,-43,6,28,i%2?cream:'#f4c98c');
      for(const x of [20,55]){
        box(s*x-4,-52,9,47,'#bc3d28');r(s*x-2,-49,2,40,'#ff8863');
        beam(s*x-6,-13,13);
      }
      for(const y of [-33,-22])r(s===-1?-53:23,y,31,2,brown);
      oval(42*s,-41,7,10,ink);oval(42*s,-42,6,9,red);r(42*s-3,-49,3,14,gold);
      box(42*s-5,-35,11,5,brass);r(42*s,-31,2,6,gold);
      oval(69*s,-32,13,13,ink);oval(69*s,-32,11,11,cream);
      oval(69*s,-32,8,8,red);oval(69*s,-32,5,5,white);oval(69*s,-32,3,3,red);
      for(const d of sides)line(69*s+d*4,-20,69*s+d*10,-6,brown,3);
    }
    gable(-2,-53,22,'green');door(40,'#802e2c');
    jewel(0,-62,7,8,sun);jewel(0,-62,3,4,red);
    if(level>=3) for(const s of sides){
      // Lanterns strung between the upturned eaves.
      for(let i=0;i<=56;i++)r(s*i,-94-round(14*(i/56)**2),2,2,brown);
      for(const j of [13,32,51]){
        const x=s*j,y=-86-round(14*(j/56)**2);
        oval(x,y,9,11,ink);oval(x,y,8,10,j===32?gold:red);
        oval(x-1,y,5,10,j===32?sun:'#ff8663');
        r(x-3,y-7,3,14,j===32?white:sun);
        for(const d of sides)box(x-6,y+9*d-2,13,5,gold);
        line(x,y+11,x,y+16,brass,3);r(x+1,y+11,1,6,gold);
      }
    }
  }
  function lodge() {
    // Copper-bound observatory and the club's survey telescope.
    if(level>=4){
      const x=-48;
      for(const s of sides) {
        line(x+6*s,-103,x+18*s,-126,deep,2);
        line(x+4*s,-103,x+5*s,-126,amber);
      }
      box(x-8,-107,17,11,brown);box(x-9,-108,19,6,gold);
      for(let i=-26;i<=29;i++){
        const w=round(23*sqrt(1-(i/29)**2)*(i>0?1-i/85:1));
        const y=-142+i;
        r(x-w,y,2*w+1,1,ink);
        for(const [v,k] of [[1,roofs.ruby[1]],[.87,red],[.63,cream],[.35,'#ff8050']])
          r(x-round(w*v)+1,y,round(w*v)*2-1,1,k);
      }
      box(x-10,-170,21,5,gold);box(x-7,-119,15,5,gold);
      badge(x,-141);spark(x-12,-157,3);
    }
    wall(-67,-66,135,59);roof(0,-91,53,31,20,'green');
    for(const x of [-50,50]){window(x,-22);box(x-13,-20,27,9,oak);bush(x,-24,10,5)}
    wall(-32,-76,65,73,'#ebc498');
    for(let i=0;i<=36;i++){
      const w=round(35*sqrt(1-((36-i)/36)**2));
      r(-w,-114+i,2*w+1,1,ink);if(!w)continue;
      r(-w+1,-114+i,2*w-1,1,teal);r(-w*.74,-114+i,w,1,'#39baa5');
      r(-w*.6,-114+i,max(1,w/3),1,'#8cdebf');
      for(const s of [-.84,-.2,.42,.9])r(s*w,-114+i,2,1,gold);
    }
    beam(-38,-80,77);
    for(const [x,y,d,k] of [[0,-98,9,deep],[-1,-100,7,amber],[-2,-101,4,gold],
      [14,-112,13,deep],[13,-112,10,tan],[11,-113,6,sun]]) line(x,y,x+27,y-18,k,d);
    oval(47,-123,10,11,ink);oval(47,-123,8,9,gold);oval(47,-123,6,7,blue);
    oval(47,-126,4,4,aqua);spark(49,-128,3);
    oval(0,-67,17,17,ink);oval(0,-67,15,15,gold);oval(0,-67,13,13,deep);
    jewel(0,-67,11,3,ice);jewel(0,-67,4,13,sun);jewel(0,-71,3,7,red);oval(0,-67,2,2,white);
    for(const s of sides) pier(s*28,-72,68);
    door(41);
  }
  function crate(x,y) {
    box(x-10,y-17,21,18,brass);box(x-9,y-16,19,16,tan,amber);
    for(let j=-6;j<7;j+=4)r(x+j,y-15,1,13,oak);
    line(x-8,y-15,x+6,y-3,oak,3);line(x-8,y-15,x+6,y-3,cream);
    r(x-8,y-3,17,2,amber);
  }
  function gear(x,y,k) {
    for(let i=0;i<8;i++){
      const a=i*PI/4;
      box(x+13*cos(a)-3,y+13*sin(a)-3,7,7,k);
    }
    oval(x,y,12,12,brass);oval(x,y,11,11,k);oval(x,y-1,9,9,cream);
    oval(x,y,9,9,k);oval(x,y,6,6,brown);oval(x,y,3,3,slate);
    r(x-1,y-2,2,2,ice);
    for(const d of sides){r(x+d*8-1,y-1,2,2,brass);r(x-1,y-1+d*8,2,2,brass)}
  }
  function forge() {
    for(const [x,y] of [[-42,-110],[-18,-97]]){
      box(x-8,y,17,68,slate);r(x-6,y,6,65,mist);
      for(let i=0;i<4;i++)beam(x-10,y+14*i,21);
      box(x-11,y-1,23,5,deep);
    }
    wall(-57,-59,115,52,'#eb9c62');roof(0,-79,44,23,17,'orange');
    gable(-2,-56,27,'orange');door(38,deep);
    gear(0,-65,gold);gear(19,-83,ice);
    arch(-37,-14,29,32,ink);arch(-37,-15,25,28,'#9d2b31');
    for(let i=-10;i<=10;i+=7){
      jewel(-37+i,-24,5,7+rand(6),red);jewel(-37+i,-22,4,6+rand(4),sun);
    }
    for(let i=-10;i<=10;i+=5) r(-38+i,-36,2,21,deep);
    beam(-54,-15,34);window(39,-21);crate(44,-5);crate(55,-10);
    if(level>=5) {
      const x=29,y=-103;
      box(x-4,y,9,27,brass);r(x-3,y,3,25,sun);
      for(let i=0;i<8;i++){
        const a=PI*i/4,u=x+18*cos(a),v=y+18*sin(a);
        line(x-3,y-3,u-3,v-3,deep,7);line(x-2,y-2,u-2,v-2,teal,5);
        jewel(u,v,6,9,ink);jewel(u,v,5,8,teal);jewel(u,v,3,6,aqua);
        r(u-1,v-4,2,6,white);
      }
      gear(x,y,gold);jewel(x,y,6,8,blue);jewel(x,y,4,6,aqua);spark(x-1,y-2,3);
    }
  }
  function market() {
    wall(-53,-64,107,59,tan);roof(0,-82,37,24,17,'violet');
    for(const x of [-31,29])pennant(x,-80,red);
    for(let i=-4;i<=4;i++){
      const x=i*12,k=i%2?red:cream;
      box(x-6,-58,14,24,k);
      r(x-5,-53,12,14,i%2?'#ff7453':white);
      oval(x,-35,7,6,ink);oval(x,-36,6,5,k);r(x-3,-34,6,2,i%2?'#ffb34d':sun);
      box(x-5,-27,11,11,brass);
    }
    for(const s of sides){
      box(35*s-17,-18,35,16,brown);
      for(let i=-15;i<17;i+=5){
        r(35*s+i,-14,4,10,tan);
        for(let j=0;j<2;j++){
          const x=35*s+i,y=-21-5*j+rand(4);
          oval(x,y,4,4,brass);oval(x,y,3,3,pick([aqua,red,sun,'#74dd6a']));r(x-1,y-2,2,2,white);
        }
      }
      beam(35*s-18,-18,37);
    }
    box(-15,-30,31,28,ink);stairs();crate(-47,0);
    box(-22,-80,45,19,brass);box(-21,-80,43,9,gold);
    box(-5,-74,11,9,sun);r(-1,-72,3,4,deep);
    for(const i of [-1,1]){
      r(i*15-1,-79,3,17,gold);r(i*15-1,-79,1,16,sun);
      r(i*15-1,-72,3,2,brass);r(i*15-1,-64,3,1,brass);
    }
    spark(-16,-84,4);
  }
  function war() {
    // Two watchtowers keep the war table lit above the tidal channel.
    wall(-50,-82,101,77,ice);
    roof(0,-92,27,24,21,'ruby');
    gable(-2,-69,32,'ruby');
    for(const s of sides){
      const x=s*45;
      wall(x-13,-78,27,73,ice);
      window(x,-24);
      spire(x,-109,14,35,'ruby');
      beam(x-15,-56,31);
      box(x-15,-17,31,12,mist);
      beam(x-16,-17,33);
      jewel(x,-65,6,9,ink);jewel(x,-65,5,8,gold);
      jewel(x,-65,3,6,s<0?aqua:'#ff7964');
      spark(x-1,-67,2);
      if(warChampion){
        // Championship colours hang below the two signal crystals.
        for(let j=-10;j<=10;j++){
          const h=31-floor(abs(j)*.7);
          r(x+j,-49,1,h,ink);r(x+j,-49,1,h-2,gold);
          if(abs(j)<9)r(x+j,-49,1,h-4,j<0?'#37248a':'#5232a7');
        }
        for(let j=-6;j<=6;j++){
          const top=-39+round(4*sin(abs(j)*PI/6));
          r(x+j,top,1,-29-top,gold);r(x+j,top,1,2,sun);
        }
        r(x-5,-31,11,1,sun);jewel(x,-33,1,2,red);spark(x-5,-39,2);
      }
      pier(s*27,-63,54,9);
    }
    // A low arch lets you see the two camps marked on the chart.
    arch(0,-8,43,54,brass);arch(0,-9,39,51,gold);arch(0,-9,35,48,ink);
    oval(0,-32,15,8,teal);oval(0,-32,13,6,aqua);
    oval(0,-32,11,5,'#106294');oval(-7,-31,3,2,sun);oval(6,-33,4,2,sun);
    for(const x of [-7,6]){
      r(x,-45,1,14,cream);
      box(x-1,-45,7,6,x<0?aqua:red);
      line(x,-44,x+3,-44,white);
    }
    r(-13,-29,27,3,teal);beam(-15,-27,31);
    stairs();badge(0,-85);
    jewel(0,-107,6,10,ink);jewel(0,-107,5,9,gold);jewel(0,-109,3,5,sun);
    spark(-1,-112,3);
  }
  const paint={hall,arena,gate:portal,dojo,lodge,forge,market,war};
  for(const [kind,x,y] of buildings){
    origin(at(x),y*T);
    const w=kind==='hall'?104:['market','forge','war'].includes(kind)?62:83;
    oval(4,-6,w,12,shadow);paint[kind]();
  }

  // The fountain's upper bowl carries a faceted crystal above four jets.
  function fountain() {
    origin(420,392);
    oval(4,13,63,30,shadow);
    for(const [x,y,w,h,k] of [[0,9,61,30,ink],[0,8,60,29,slate],[0,7,59,28,ice],
      [0,4,59,28,'#65738c'],[0,1,60,29,gold],[0,-2,61,29,ink],
      [0,-3,60,28,cream],[0,-3,56,26,'#a76542'],[0,-3,53,24,'#155c88'],
      [0,0,51,21,'#21a9c6'],[0,1,49,18,'#47dbdf'],[0,2,44,15,'#0facc4']])oval(x,y,w,h,k);
    for(let i=0;i<90;i++){
      const a=i*2.29,d=rand(38)+8;
      r(d*cos(a),.37*d*sin(a),rand(6)+2,1,i%3?mint:'#65efed');
    }
    for(let i=0;i<12;i++){
      const a=i*PI/6,X=58*cos(a),Y=27*sin(a)-3;
      jewel(X,Y,4,4,brass);jewel(X,Y,3,3,gold);r(X-1,Y-2,2,2,white);
    }
    oval(0,0,23,9,'#226890');oval(0,-4,20,8,ice);
    pier(0,-34,33,19);
    for(const [y,w,k] of [[-29,14,brass],[-33,22,gold],[-36,25,deep],[-38,27,cream],[-39,23,teal],[-38,21,aqua]])oval(0,y,w,7,k);
    for(const s of sides) {
      for(let j=0;j<42;j++){
        const x=s*(6+j*.8),y=-40-1.75*j+.065*j*j;
        r(x-2,y,5,5,'#218fbf');r(x-1,y-1,3,5,'#57e7fd');r(x-1,y-2,2,3,white);
      }
      for(let j=0;j<38;j++){
        const x=s*(8+.28*j),y=-35-1.1*j+.065*j*j;
        r(x-2,y,5,5,teal);r(x-1,y-1,4,5,aqua);r(x,y-2,2,3,mint);
      }
      for(const [x,y] of [[38,-2],[19,14]]){
        oval(s*x,y,9,4,mint);oval(s*x,y,6,2,aqua);
      }
      jewel(29*s,-66,6,10,ink);jewel(29*s,-66,5,9,gold);jewel(29*s,-67,3,6,sun);
      spark(s*31,-70,2);
    }
    // Floating astrolabe around the prism.
    if(level>=10) for(const s of sides){
      // Faceted wings tuck behind the existing prism, leaving the jets free.
      for(let i=0;i<4;i++){
        const span=40+i*6;
        for(let j=18;j<=span;j++){
          const y=-69-4*i-round((j-18)**2*.012)-round(i*j*.07);
          const h=round(8*sqrt(1-((j-18)/(span-18))**2));
          r(s*j,y-h,1,h*2+1,ink);r(s*j,y-h+1,1,h*2-1,gold);
          r(s*j,y-h+3,1,h*2-5,blue);r(s*j,y-h+3,1,h-2,aqua);
          if(h>3)r(s*j,y-h+2,1,1,white);
        }
      }
      spark(s*53,-111,4);
    }
    for(const [w,k] of [[25,ink],[24,amber],[23,sun],[21,brass],[20,teal],[19,'#20487a']])oval(0,-80,w,w,k);
    for(let i=0;i<8;i++) {
      const a=i*PI/4;
      jewel(23*cos(a),23*sin(a)-80,4,5,brass);
      jewel(23*cos(a),23*sin(a)-81,3,4,gold);
    }
    jewel(0,-80,17,37,ink);jewel(0,-80,16,35,gold);jewel(0,-80,14,32,'#2167d1');
    for(let j=-30;j<31;j++){
      const w=round((1-abs(j)/31)*13);
      r(-w,j-80,w,1,j>0?'#2aa5e9':'#b9ffff');
      r(0,j-80,w+1,1,j>0?'#2551b7':'#2adffe');
      r(-w*.4,j-80,w*.6,1,j>0?'#3490db':'#54f0fb');
    }
    line(0,-110,-6,-80,white);line(-13,-80,0,-75,white);line(0,-75,13,-80,mint);
    spark(-7,-88,5);spark(17,-96,3,sun);
    if(level>=10){
      for(let j=-21;j<=21;j++){
        const top=-120-floor((1-abs(j)/21)*4)-floor(abs(cos(j*PI/21))*13);
        r(j,top,1,-110-top,brass);r(j,top+2,1,-114-top,gold);
        r(j,top+2,1,2,sun);
      }
      jewel(0,-111,8,9,brass);jewel(0,-110,6,7,gold);jewel(0,-110,3,5,sun);
      beam(-22,-117,45);
      for(const x of [-21,0,21]){
        const y=x?-134:-139;
        jewel(x,y,5,7,brass);jewel(x,y,4,6,sun);jewel(x,y,2,4,white);
        jewel(x*.6,-119,5,6,brass);jewel(x*.6,-119,4,5,x?aqua:red);spark(x*.6-1,-121,2);
      }
    }
  }
  fountain();
  origin(0,0);
  for(const [k,x,y] of props)decor(k,at(x),at(y));
  finish();
}

export function drawAmbient(ctx,seconds=0) {
  function r(x,y,w,h,k) {
    ctx.fillStyle=k;
    ctx.fillRect(round(x),round(y),round(x+w)-round(x),round(y+h)-round(y));
  }
  const {spark}=brush(r),t=Number.isFinite(seconds)?seconds:0;
  ctx.save();
  for(const s of sides) {
    const pulse=(t*.65+(s+1)*.25)%1;
    spark(420+s*45,607,1+round(2*sin(pulse*PI)),s<0?mint:sun);
    for(let i=0;i<4;i++){
      const j=(i*10.5+t*22)%42;
      const X=420+s*(6+j*.8),Y=352-1.75*j+.065*j*j;
      r(X-1,Y,2,3,white);
      const h=(i*9+t*18)%37;
      r(420+s*(8+.28*h),357-1.1*h+.065*h*h,2,3,white);
      for(const [x,y] of [[38,-2],[19,14]]){
        const d=(t*1.7+i*.25)%1;
        r(420+s*(x+8*d-3),392+y-sin(PI*d)*8,2,2,white);
      }
    }
    for(let i=0;i<7;i++){
      const d=(t*.5+i*.17)%1;
      const x=660+s*(28+sin(d*5+i*2)*11),y=207-d*75;
      spark(x,y,1+round(1.5*sin(d*PI)),i%2?aqua:'#ffd1ff');
    }
  }
  for(let i=0;i<10;i++){
    const a=t*.68+i*PI*.2;
    const k=round(1+2*(1+sin(i*2+t*3)));
    if(k>2)spark(660+cos(a)*39,171+sin(a)*45,k,white);
    if(k>3)spark(420+cos(a)*23,312+sin(a)*23,k-1,i%2?mint:sun);
  }
  for(let i=0;i<6;i++){
    const d=(t*.38+i/6)%1;
    const x=186+24*(i%2)+d*13+2*sin(7*d+i);
    const y=556-d*25;
    r(x,y,4+4*d,3+4*d,d>.7?'#fffad04a':'#ffefd79e');
    r(x+2,y-1,2+d*3,1,d>.7?'#fffad05c':'#fffad0c1');
  }
  for(let i=0;i<100;i++){
    const n=i*311,x=(n*13+17)%size,y=(n*7+11)%size;
    if(tile(floor(x/T),floor(y/T))!=='sea') continue;
    const a=sin(t*2.4+i*17);
    if(a>0)r(x+a*3,y,2+a*7,1,mint);
    if(a>.75)spark(x+4,y,2,white);
  }
  ctx.restore();
}
