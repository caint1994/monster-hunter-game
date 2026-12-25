'use strict';
// Fernway. Draw at native field resolution and reuse the completed poses.
const {paintFernBeast,paintFernWall,paintFernTag,paintFernSeed,paintFernAltar}=(()=>{
 const {round,sin,cos,PI}=Math;
 const ink='#201529',white='#fff8d2',lemon='#f4ff81',gold='#ffc943',amber='#e67c25',
  forest='#134335',ivy='#268245',lime='#89db40',bud='#d9ff68';
 const sprites=new Map();
 function stamp(key,w,h,paint){
  if(!sprites.has(key)){
   const cv=tileCanvas(w,h);
   paint(pencil(cv.getContext('2d')));
   sprites.set(key,cv)
  }
  return sprites.get(key)
 }
 function oval(r,x,y,w,h,col){
  for(let j=-h;j<=h;j++){
   const a=round(w*Math.sqrt(1-(j/(h+.2))**2));
   r(x-a,y+j,2*a+1,1,col)
  }
 }
 function star(r,x,y,size){
  if(size<1)return;
  r(x-size,y,2*size+1,1,white);r(x,y-size,1,2*size+1,white);
  if(size>2)r(x-1,y-1,3,3,'#ffffff')
 }
 function glow(c,x,y,r,col){
  const fill=c.createRadialGradient(x,y,0,x,y,r);
  fill.addColorStop(0,col);fill.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=fill;c.fillRect(x-r,y-r,2*r,2*r)
 }
 // Hard-edged facets with single-pixel outlines, even at the tips of the thorns.
 function facets(r){
  return function fill(col,...a){
   let top=a[1],bottom=top;
   for(let j=3;j<a.length;j+=2){top=Math.min(top,a[j]);bottom=Math.max(bottom,a[j])}
   for(let y=top;y<=bottom;y++){
    const cuts=[];
    for(let i=0;i<a.length;i+=2){
     const j=(i+2)%a.length,u=a[i+1],v=a[j+1];
     if((u>y)!==(v>y))cuts.push(round(a[i]+(a[j]-a[i])*(y-u)/(v-u)))
    }
    cuts.sort((u,v)=>u-v);
    for(let i=0;i<cuts.length;i+=2)r(cuts[i],y,cuts[i+1]-cuts[i]+1,1,col)
   }
   for(let i=0;i<a.length;i+=2){
    const j=(i+2)%a.length,dx=a[j]-a[i],dy=a[j+1]-a[i+1],n=Math.max(Math.abs(dx),Math.abs(dy));
    for(let k=0;k<n;k++)r(a[i]+dx*k/n,a[i+1]+dy*k/n,1,1,col)
   }
  }
 }
 function line(r,color,width,...points){
  const h=Math.floor(width/2);
  for(let j=2;j<points.length;j+=2){
   const x=points[j-2],y=points[j-1],dx=points[j]-x,dy=points[j+1]-y;
   const n=Math.max(1,Math.abs(dx),Math.abs(dy));
   for(let i=0;i<=n;i++)r(x-h+i*dx/n,y-h+i*dy/n,width,width,color)
  }
 }
 // Briarhorn's four paws hold their ground. The weight shift is all in
 // the shoulder plates, lowered head and tail, with a separate blink.
 function briarhorn(r,b,f,blink){
  const p=facets(r);
  const dark='#45303a',umber='#6c4c48',taupe='#aa8170',clay='#d3a893',cream='#f1ceb5',
   seam='#672627',rust='#ad4230',copper='#e2713e',light='#ff9850',peach='#ffd181',
   vine='#456019',moss='#87ac1e',leaf='#d1ed3d';
  function sprig(x,y,d){
   p('#35411b',x,y,x+d,y-4,x+4*d,y-5,x+5*d,y-5,x+4*d,y-2,x+3*d,y-1);
   p(moss,x+d,y-1,x+2*d,y-3,x+4*d,y-4,x+3*d,y-2);
   r(x+(d>0?2:-3),y-3,2,1,leaf);
  }
  function tendril(x,y){
   line(r,vine,2,x-3,y+1,x,y-1,x+2,y-1,x+3,y);
   p(vine,x-1,y,x,y-5,x+2,y-3,x+1,y-1);
   line(r,moss,1,x-3,y,x,y-1,x,y-4,x+1,y-3);
   r(x,y-3,1,1,leaf);r(x+2,y-2,1,1,moss)
  }
  function paw(x,y,d){
   const s=u=>x+u*d;
   p(ink,x,y-1,s(2),y-5,s(7),y-6,s(10),y-3,s(10),y-1,s(8),y,s(1),y);
   p(taupe,s(1),y-1,s(3),y-4,s(7),y-5,s(9),y-2,s(8),y-1);
   for(let i=0;i<3;i++){
    const u=s(1+3*i),k=y-1-(i===1?0:1);
    p(umber,u,k,u+d,k-2,u+2*d,k-3,u+3*d,k);
    p(cream,u,k,u+2*d,k-2,u+2*d,k);
    r(u+d,k-1,1,1,white)
   }
  }
  // Legs on the far side of the body.
  p(ink,17,29,24,32,18,39,14,44,8,44,11,38);
  p(umber,17,31,22,33,16,39,12,39);
  p(seam,12,35,17,38,14,43,9,43);
  p(copper,12,35,14,37,11,42,10,41);
  tendril(12,40);paw(6,46,1);
  p(ink,34,33,43,29,45,37,44,40,44,44,42,45,36,45,36,43,39,40,39,39,35,37);
  p(dark,35,33,42,30,44,37,43,41,43,44,37,44,40,40,40,38);
  p(umber,37,44,40,41,42,44);p(clay,37,44,38,42,39,44);
  // Leaf-tipped tail follows the shoulders a beat later.
  const ty=19+b+f;
  p(ink,51,22,56,21,60,ty+4,61,ty+2,61,ty,63,ty,62,ty+5,57,ty+6,52,27);
  p(umber,53,23,56,22,60,ty+5,62,ty+2,61,ty+5,55,25);
  sprig(62,ty,-1);sprig(60,ty+2,1);
  // Haunches and belly. The hind legs angle out from under the shell.
  p(ink,19,20,42,14,54,23,57,32,57,35,60,39,62,45,55,46,53,40,48,38,45,34,40,37,33,39,21,36,18,30);
  p(dark,20,22,42,16,53,24,56,32,56,35,59,40,60,44,56,44,54,39,49,37,45,33,39,36,32,38,21,35);
  p(umber,29,23,42,23,44,29,41,34,37,36,39,31,29,35);
  p(taupe,38,26,42,22,43,30,41,33,39,34,40,30);
  p(taupe,46,26,53,25,56,32,55,34,58,38,54,37,50,35,47,32);
  p(clay,47,27,49,26,50,31,53,35,50,34);
  p(seam,54,40,57,38,60,39,62,44,54,45);
  p(copper,55,41,58,39,60,40,61,43,55,44);
  tendril(58,41);paw(63,47,-1);
  // Near front leg with an overlapping terracotta cuff.
  p(ink,27,25,36,25,38,30,36,35,32,39,31,47,24,46,24,42,26,38,25,34);
  p(umber,27,27,35,26,37,30,35,34,31,39,30,46,25,45,25,42,27,38,26,34);
  p(taupe,30,27,34,28,36,31,34,34,27,38,26,35);
  p(clay,31,28,33,28,29,34,26,37,27,33);
  p(cream,29,31,27,35,29,33);
  p(seam,24,41,28,36,34,34,37,35,36,38,33,40,31,47,24,45);
  p(rust,25,41,29,36,34,35,36,36,32,40,30,46,25,44);
  p(copper,25,41,30,36,33,35,30,41,30,45,27,43,25,43);
  line(r,light,1,25,41,30,36,33,35);
  paw(20,50,1);tendril(31,41);
  line(r,moss,1,26,42,29,41,30,41);r(29,41,2,1,leaf);
  // Shell, neck guard and serrated shoulder plates.
  const a=(x,y,w,h,col)=>r(x,y+b,w,h,col),q=facets(a);
  sprig(26,10,1);sprig(41,15,1);sprig(50,23,1);
  q(ink,16,22,22,11,29,7,34,8,37,7,41,13,47,16,49,19,54,20,59,31,56,30,57,35,52,34,50,30,50,28,48,29,47,26,45,31,42,29,38,32,34,28,30,27,27,30,24,36,18,32);
  q(seam,17,21,23,11,29,8,35,9,38,9,42,15,47,17,49,20,54,21,57,29,55,29,56,34,52,33,49,26,47,25,45,30,41,28,38,31,34,27,30,26,26,30,23,35,19,32);
  q(rust,21,18,27,11,37,9,43,15,46,17,49,23,45,28,40,27,30,23,26,28,23,34,19,31);
  q(copper,19,29,31,20,26,27,23,34,20,32);
  line(a,light,1,19,29,20,32,23,34,25,29);
  q(copper,52,28,55,28,56,33,53,32);
  q(copper,51,22,55,23,58,30,55,28,51,28);
  line(a,light,1,51,28,52,24,55,25,57,28);
  q(copper,43,19,48,19,51,21,54,23,51,22,48,22,46,21);
  q(copper,42,18,46,20,47,25,45,29,44,25,42,23);
  line(a,light,1,42,21,44,24,45,28,47,26);
  q(seam,33,18,36,12,40,12,44,16,45,21,41,19,39,20);
  q(copper,35,17,37,13,40,13,43,16,44,19,41,18,38,19);
  line(a,light,1,36,15,38,13,41,14,44,19);
  q(seam,19,14,25,10,30,7,32,9,33,13,30,13,25,17,23,16);
  q(copper,20,14,26,10,30,8,32,12,29,12,25,16);
  line(a,light,1,22,13,29,8,30,8,32,12,29,12,25,16);
  sprig(32,10,1);tendrilOnPlate(34,15);
  q(seam,26,24,30,19,36,16,40,19,43,29,40,29,38,32,35,28,30,27,28,28);
  q(copper,27,24,31,19,36,17,39,19,42,28,40,28,38,30,35,27,31,26,28,27);
  q(rust,36,18,39,20,42,27,39,27,38,29,37,24);
  line(a,light,1,28,26,31,26,35,27,38,30,40,28,42,28);
  line(a,peach,1,27,24,31,19,36,17,38,19);
  function tendrilOnPlate(x,y){tendril(x,y+b)}
  tendrilOnPlate(38,25);tendrilOnPlate(25,29);
  // Far ear and the horn behind the muzzle.
  q(ink,16,17,15,15,15,10,19,14,20,18);
  q(taupe,16,16,16,12,19,15,18,17);
  function horn(...path){
   line(a,ink,3,...path);line(a,'#995331',2,...path);line(a,'#e79748',1,...path)
  }
  horn(13,25,8,21,7,16,5,12,3,11,2,8);
  horn(15,25,12,19,9,17,8,14);
  // Head and open mouth.
  q(ink,8,28,14,21,17,17,21,15,24,14,25,19,27,20,25,26,23,29,20,30,17,33,13,33,14,30,10,31,8,30);
  q(taupe,9,28,16,21,19,18,23,16,24,20,26,21,24,26,20,28,17,31,15,28,10,30,9,29);
  q(clay,9,28,20,19,21,21,19,24,21,24,17,26,13,26,11,29);
  q(umber,21,26,23,21,23,24,25,22,23,27,19,29);
  q(ink,13,31,15,28,16,28,17,30,16,32);
  q('#f07377',14,32,15,30,16,30,16,32);a(12,30,1,1,cream);
  a(12,28,2,1,dark);a(13,27,1,1,dark);
  if(blink)line(a,dark,1,15,25,17,25,19,23);
  else{
   q(ink,14,25,19,21,18,25,16,26);
   a(17,23,1,2,white);a(16,25,2,1,gold)
  }
  q(seam,9,26,14,20,18,16,20,15,23,18,22,21,19,21,14,25,11,27);
  q(copper,10,26,15,20,19,16,20,16,22,18,21,20,18,20,14,24);
  line(a,light,1,12,25,18,20,21,20,22,18);
  line(a,peach,1,15,20,19,16,20,16,21,17);
  q(ink,19,17,20,13,24,8,24,13,21,17);
  q(clay,20,17,21,13,23,10,23,13,21,16);
  line(a,dark,1,21,15,23,11);
  // Crooked, branching antler growing directly out of the nose plate.
  horn(10,26,5,21,3,17,2,12,3,7,6,4);
  horn(4,19,5,14,4,11,3,8);
  horn(9,24,8,20,5,17,4,15);
  line(a,'#a45a31',2,4,14,6,12,6,10);
  line(a,'#f1a352',1,4,14,6,12);
  for(const [x,y] of [[4,6],[1,15],[8,19],[9,24]]){
   a(x,y,1,2,vine);a(x+1,y-1,2,2,moss);a(x+2,y-2,1,2,leaf)
  }
 }
 // A runner stretches from the bridge behind the beast. Only the loop
 // cinched around the antler passes in front, following its movement.
 function snag(r,b){
  const p=facets(r),v=11+b;
  const path=[9,v+5,5,v+3,5,v,10,v-2,20,v,28,v+3,41,17,51,16,62,12,74,12,86,17,99,16];
  line(r,ink,4,...path);line(r,'#8d3641',2,...path);
  line(r,'#dc7142',1,...path);
  for(const [x,y,d] of [[6,v,1],[19,v,1],[69,12,1]]){
   p(ink,x,y+1,x-3*d,y-2,x-3*d,y-7,x,y-4,x+3*d,y-3,x+d,y);
   p('#cd2944',x,y,x-2*d,y-2,x-2*d,y-5,x,y-3,x+2*d,y-2);
   line(r,'#ff8471',1,x-2*d,y-5,x,y-3,x+2*d,y-2);
   r(x-2*d,y-5,1,1,white)
  }
  leaf(r,11,v-2,1,5);leaf(r,72,12,1,6)
 }
 function paintFernBeast(c,x,y,t){
  const b=Number(t%1570>780),f=round(sin(t/356)),blink=t%4310>4150;
  const cv=stamp('b'+b+':'+f+blink,66,52,r=>briarhorn(r,b,f,blink));
  oval(pencil(c),x,y-2,28,5,'#1f0d2269');
  c.drawImage(stamp('snag'+b,102,23,r=>snag(r,b)),round(x)-40,round(y)-50);
  c.drawImage(cv,round(x)-32,round(y)-50);
  const r=pencil(c),u=round(x)-32,v=round(y)-39+b;
  const loop=[u-3,v+2,u,v+4,u+4,v+3,u+7,v+1];
  line(r,ink,4,...loop);line(r,'#b32843',2,...loop);line(r,'#ff8662',1,...loop);
  r(u+3,v+2,2,1,white)
 }
 // Stiff leaves laid in alternate directions along a woody stem.
 function leaf(r,x,y,d,w=6){
  const p=facets(r);
  p(forest,x,y,x+d,y-4,x+d*(w-2),y-5,x+d*w,y-5,x+d*(w-1),y-2,x+3*d,y);
  p(ivy,x+d,y-1,x+2*d,y-3,x+d*(w-1),y-4,x+d*(w-2),y-2);
  line(r,lime,1,x+d,y-1,x+3*d,y-3,x+(w-1)*d,y-4);
  r(x+3*d,y-4,1,1,bud)
 }
 function bramble(r){
  const p=facets(r);
  function arm(...path){
   line(r,ink,7,...path);line(r,'#562335',5,...path);
   line(r,'#974333',3,...path);
   line((x,y,w,h,col)=>r(x-1,y-1,w,h,col),'#df8342',1,...path)
  }
  function thorn(x,y,d){
   p(ink,x-2*d,y-2,x+4*d,y-2,x+7*d,y-6,x+6*d,y,x+3*d,y+3,x+d,y+4);
   p('#be3042',x-d,y-1,x+4*d,y-1,x+6*d,y-4,x+5*d,y,x+2*d,y+3);
   line(r,'#fb7061',1,x,y-1,x+4*d,y-1,x+d*6,y-4);
   r(x+6*d,y-4,1,2,'#ffe4ad')
  }
  oval(r,18,53,13,23,'#25112b75');
  // Two woody vines weaving over and under one another.
  arm(10,73,13,63,23,54,24,47,13,35,13,30,24,21,24,11);
  arm(28,69,22,66,12,52,12,46,24,34,24,29,15,20,14,12,17,7);
  arm(24,56,25,48,14,35);
  arm(13,63,19,58,22,56);
  arm(11,76,16,70,18,63,14,57);
  for(const [x,y,d] of [[13,14,-1],[24,23,1],[13,31,-1],[26,34,1],[11,49,-1],[25,51,1],[12,63,-1],[24,69,1]])thorn(x,y,d);
  for(const [x,y,d] of [[15,9,1],[19,8,-1],[15,23,-1],[23,15,1],[15,28,-1],[22,40,1],[15,42,-1],[13,57,-1],[23,60,1],[12,73,-1],[24,74,1],[19,65,1]])leaf(r,x,y,d,7);
  // Seed pods split as the roots let go.
  for(const [x,y] of [[17,19],[20,36],[16,52],[20,66]]){
   oval(r,x,y,3,3,ink);oval(r,x,y,2,2,'#ce3249');
   r(x-1,y-1,3,2,'#ff712a');r(x-1,y-1,1,1,white)
  }
 }
 function paintFernWall(c,t,age=-1){
  if(age>=2500||(!t&&age>=0))return;
  const x=px(73),y=py(35),r=pencil(c);
  if(typeof cameraX!=='undefined'&&(x<cameraX-64||x>cameraX+c.canvas.width+64||y<cameraY-56||y>cameraY+c.canvas.height+88))return;
  const cv=stamp('thorns',38,80,bramble);
  // The knot splits at midspan, then recedes toward the two banks.
  const fade=Math.min(1,Math.max(0,(age-300)/1500)),gap=round(43*fade);
  if(!gap)c.drawImage(cv,x-19,y-46);
  else for(const d of [-1,1]){
   const h=(d<0?43:37)-gap;
   if(h>0){
    const sy=d<0?0:80-h;
    c.drawImage(cv,0,sy,38,h,x-19,y-46+sy,38,h)
   }
  }
  if(!gap)for(let j=0;j<4;j++){
   const u=x+(j%2?1:-2),v=y-27+j*16;
   glow(c,u,v,8,'#ff752872');star(r,u,v,round(2*sin(t/245+j*2)))
  }
  if(age<0)return;
  for(let j=0;j<44;j++){
   const d=j%2?1:-1,h=j%22/22,a=(age-220-1420*h)/880;
   if(a<0||a>=1)continue;
   const u=x+sin(j*5)*(6+28*a),v=y-3+37*h*d-22*sin(a*PI)-6*a;
   if(a<.55&&j%3===0)leaf(r,round(u),round(v),d);
   else if(a<.9)r(u,v,1+Number(a<.45),2,j%2?lemon:gold);
   if(j%4===0)star(r,u,v,round(3*(1-a)))
  }
 }
 function paintFernTag(c,x,y,t){
  const r=pencil(c),cv=stamp('tag',26,21,p=>{
   const q=facets(p);
   // Frayed transport harness, its white barcode sheared in two.
   line(p,ink,5,3,13,4,6,9,3,15,4,22,11);
   line(p,'#a53430',3,3,13,4,6,9,3,15,4,22,11);
   line(p,'#ff8731',1,3,12,4,6,9,2,15,3,22,10);
   p(10,0,6,6,ink);p(11,1,4,4,gold);p(11,2,3,2,ink);p(11,1,1,1,white);
   q(ink,1,7,13,7,11,11,13,14,10,18,1,18);
   q(white,2,8,11,8,9,11,11,14,9,17,2,17);
   q(ink,15,9,24,9,24,20,12,20,15,15,13,13);
   q(white,16,10,23,10,23,19,14,19,17,15,15,13);
   for(const u of [3,5,6,8,17,19,20,22])p(u,u<10?10:12,1,5,ink);
   p(3,16,6,1,amber);p(16,18,7,1,amber);
   leaf(p,3,18,1)
  });
  oval(r,x,y-1,13,3,'#21122f67');c.drawImage(cv,round(x)-13,round(y)-19);
  star(r,x-3,y-18,round(2+sin(t/247)));star(r,x+10,y-8,round(-2*sin(t/247)))
 }
 function paintFernSeed(c,x,y,t,n,found){
  const r=pencil(c),phase=t/360+n*2.4;
  oval(r,x,y,8,2,'#19253169');
  if(found){
   r(x,y-5,1,6,forest);r(x-3,y-2,3,2,ivy);r(x+1,y-3,2,2,lime);
   const petal=['#ffcc4f','#ff8d8a','#c7c3ff','#7ae7ff','#f9f4de'][n%5];
   for(const [i,j] of [[-3,-6],[2,-6],[-1,-9],[-1,-4]])r(x+i,y+j,2,2,petal);
   r(x-1,y-7,3,3,amber);r(x,y-7,2,2,lemon);return
  }
  const cv=stamp('seed',17,18,p=>{
   const q=facets(p);
   q(forest,1,17,3,14,8,13,13,14,15,17);
   leaf(p,7,17,-1);leaf(p,9,16,1);
   q(ink,8,0,13,7,12,12,8,15,4,12,3,7);
   q(amber,8,2,12,7,11,11,8,14,5,11,4,7);
   q(gold,8,2,11,8,8,13,5,8);
   q(lemon,8,3,9,8,8,11,6,7);
   p(6,6,2,3,white);p(7,5,2,2,white)
  });
  glow(c,x,y-9,15+sin(phase)*3,'#ffff72ab');
  c.drawImage(cv,round(x)-8,round(y)-17);
  star(r,x-6,y-10,round(3*sin(phase)));star(r,x+5,y-14,round(-2*sin(phase)));
  for(let j=0;j<3;j++){
   const a=(t/1620+j/3+n*.17)%1;
   r(x+sin(phase+j*4)*7,y-8-12*a,1,2,j%2?white:gold)
  }
 }
 function tree(r,n,lit){
  const p=facets(r),dark='#572b39',trim=lit?'#ffffa5':'#ffcf5d',water=lit?'#57fff1':'#337885';
  const [bark,wood,oak]=[
   ['#764435','#c58137','#f4b557'], // Willow
   ['#958285','#e7cbb8','#fff3dc'], // Birch
   ['#993838','#d65c32','#ff9853']  // Cedar
  ][n];
  // Buttress roots surround a stone cistern. Three carved waterways
  // catch the light all the way down the trunk once the sap flows.
  p(ink,1,35,5,33,9,28,9,19,4,15,3,8,8,8,10,12,14,13,12,8,14,5,21,5,24,8,23,13,27,11,28,7,33,7,32,15,27,20,28,30,32,34,35,35,35,38,27,38,24,36,12,36,8,39,1,39);
  p(dark,2,36,6,33,10,28,10,19,5,15,4,9,7,9,9,13,16,15,13,9,15,6,21,6,23,9,22,15,28,12,29,8,32,8,31,15,26,20,27,30,31,34,34,36,34,37,28,37,24,35,11,35,7,38,2,38);
  for(const d of [-1,1]){
   const u=a=>18+a*d;
   p(bark,u(15),36,u(10),33,u(8),27,u(7),19,u(12),14,u(13),10,u(11),11,u(8),15,u(4),16,u(5),31,u(10),36);
   line(r,wood,2,u(14),36,u(9),32,u(7),27,u(7),18,u(12),13);
   line(r,oak,1,u(10),32,u(8),28,u(8),19,u(12),15);
   line(r,ink,2,u(9),31,u(6),26,u(6),21,u(10),17);
   line(r,water,1,u(9),31,u(6),26,u(6),21,u(10),17);
   r(u(13)-2,9,5,2,dark);r(u(13)-2,9,5,1,gold);
   leaf(r,u(11),10,d,6);leaf(r,u(11),10,-d,5);
   leaf(r,u(10),36,d,6);
   if(n===0){
    for(const i of [15,17]){
     const v=i===15?19:15;
     r(u(i)-1,8,2,v-7,forest);r(u(i),9,1,v-9,ivy);
     for(let j=9;j<v;j+=3)r(u(i),j,1,2,lime)
    }
   }else if(n===1){
    for(const j of [13,17,21,27,31])r(u(j===13?12:j===17?9:8)-1,j,2,1,ink)
   }else{
    for(const [i,j] of [[13,9],[11,6],[9,4]]){
     p(forest,u(i),j-3,u(i-2),j+1,u(i+3),j+1);
     line(r,'#43d09a',1,u(i),j-2,u(i+2),j)
    }
   }
  }
  p(wood,15,7,21,7,22,12,20,14,16,14,14,11);
  oval(r,18,6,6,3,dark);oval(r,18,6,5,2,wood);oval(r,18,6,3,1,dark);
  // Distinctive sprout, crown and forked branch silhouettes.
  for(const d of [-1,1]){
   if(n===2)line(r,forest,2,18,7,18+4*d,4);
   leaf(r,18+(n===2?3*d:0),n===1?6:7,d,n===0?6:5);
   if(n===1)leaf(r,18,5,d,4);
   if(n===2)leaf(r,18+3*d,10,d,6)
  }
  r(14,10,9,1,trim);r(16,10,5,2,gold);
  // Central hollow, bound in gold.
  p(ink,10,18,18,10,26,18,26,24,20,30,16,30,10,24);
  p(amber,11,18,18,11,25,18,25,24,20,29,16,29,11,24);
  line(r,trim,1,11,21,11,18,18,11,25,18,25,21);
  p(ink,12,19,18,13,24,19,24,23,19,28,17,28,12,23);
  p(lit?'#225954':'#40303b',13,19,18,14,23,19,23,23,19,27,17,27,13,23);
  p(lit?gold:'#87493c',18,15,22,21,21,24,18,26,15,24,14,21);
  p(lit?lemon:'#d48038',18,17,20,21,20,23,18,25,16,23,16,21);
  r(17,20,1,3,lit?white:trim);
  r(16,28,5,5,ink);r(17,28,3,5,water);
  r(18,28,1,4,lit?white:'#56aea0');
  p(ink,6,35,10,32,26,32,30,35,27,40,9,40);
  p('#475062',7,35,11,33,25,33,29,35,26,39,10,39);
  r(10,37,17,1,'#7d7980');r(9,35,19,1,water);r(11,34,15,1,water);
  r(11,34,4,1,lit?white:'#68b6bb');r(22,35,3,1,lit?white:'#68b6bb');
  for(let i=0;i<=n;i++){const u=18+3*i-(3*n>>1);r(u-1,37,2,2,trim)}
 }
 function paintFernAltar(c,x,y,t,n,lit){
  const cv=stamp('tree'+n+!!lit,37,41,r=>tree(r,n,lit));
  const r=pencil(c),phase=t/418+n;
  oval(r,x,y-2,18,4,'#1c183971');c.drawImage(cv,round(x)-18,round(y)-40);
  if(!lit){star(r,x-1,y-20,round(2*sin(phase)));return}
  glow(c,x,y-19,15+sin(phase)*3,'#fff35999');
  glow(c,x,y-6,11,'#2dffe552');
  star(r,x-2,y-19,round(2+sin(phase)));star(r,x+6,y-6,round(2*cos(phase)));
  for(let j=0;j<7;j++){
   const a=(t/1910+j*.33+n*.23)%1;
   r(x+sin(phase+j*11)*15,y-12-33*a,1,2,j%2?lemon:white)
  }
 }
 return {paintFernBeast,paintFernWall,paintFernTag,paintFernSeed,paintFernAltar}
})();
