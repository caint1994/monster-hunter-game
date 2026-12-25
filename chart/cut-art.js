'use strict';
// Cinder Cut. Cache the outlined poses on the same 16-pixel grid as the trail.
const {paintCutBeast,paintCutFire,paintCutOre,paintCutLever,paintCutVault,paintCutTag}=(()=>{
 const {round,sin,PI}=Math;
 const ink='#170f29',plum='#36233f',iron='#614464',steel='#a392b0',silver='#e5d8e5',
  brown='#743032',copper='#b45032',sand='#ea8950',gold='#ffbf42',white='#fff7cc',
  red='#c42627',hot='#fe5217',orange='#ff9224',sun='#ffe94c',mint='#60ffd6';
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
 // Hard-edged facets with single-pixel outlines, even at the tips of the fire.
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
 // Blazetail crouches low. Chest and jaw move on the breath while the paws
 // stay planted. The flame tips cycle separately from the weight shift.
 function wolf(r,b,f,blink){
  const p=facets(r),fur='#2d213e',shade='#20172f',rim='#553963',violet='#803cb2',
   lilac='#ca70ff',ash='#b5a0a4',ruff='#f7e4cb';
  // Far legs.
  p(ink,14,31,19,32,15,41,18,40,13,44,9,51,4,52,0,53,1,50,4,49,9,44,11,38);
  p(shade,14,33,17,34,14,41,11,44,10,43);
  p(violet,2,51,5,49,11,43,10,46,13,44,8,50);
  p(ink,33,31,39,32,34,38,40,40,41,39,39,44,35,49,29,50,30,47,33,46,36,42,31,40,29,36);
  p(shade,34,32,37,32,33,38,39,41,37,44,36,41,31,39,30,37);
  p(violet,31,48,34,46,39,42,34,48);
  // Tail folds back on itself above the haunch.
  p('#6f192c',39,26,46,22,49,18,47,15,50,16,47,13,37,13,40,11,36,10,31+f,13,36,7,42,6,44,7,43,4,51,7,49,3,45,3,49,1,57,2,56,0,60,3,62,9,63,7+f,63,18,61,24,55,28,58,28,54,31,45,30);
  p(red,41,26,48,22,50,18,48,13,44,12,39,12,42,10,37,9,34,10,39,7,45,8,44,6,53,9,51,4,49,2,54,2,59,5,58,3,61,9,62,13,62,11,62,19,58,24,53,28,56,28,51,30);
  p(hot,41,26,48,24,52,19,49,12,45,11,42,11,39,9,34+f,11,38,7,43,8,45,7,53,9,52,6,57,9,54,3,60,7,61,14,62,15,60,22,54,26,51,28,54,29,48,29);
  p(orange,43,26,51,22,53,18,52,13,47,10,41,9,45,8,51,9,55,13,54,9,57,12,59,10+f,59,16,61,14,59,21,55,24,56,22,50,28);
  p(sun,44,26,52,22,55,17+f,54,21,57,18,58,13,59,18,57,22,51,26,53,24);
  p(sun,46,9,49,8,53,10,56,15,52,11);
  p(white,49,24,53,23,56,20,54,23);
  // Shoulder, flank and rear foot.
  p(ink,10,25,14,19,24,17,29,20,40,22,47,27,45,28,49,32,47,31,51,37,51,34,54,39,55,46,57,49,56,53,52,52,50,53,49,49,51,47,48,40,41,36,37,31,33,30,29,33,21,35,14,33);
  p(fur,13,24,17,20,25,18,32,22,40,23,46,27,44,27,46,31,45,29,47,35,52,39,51,37,53,40,53,46,49,39,42,35,38,30,33,29,29,32,23,32,20,27);
  p(rim,29,23+b,38,23+b,43,26+b,40,25+b,35,25+b,36,27+b);
  p(ash,28,32+b,34,28+b,39,32+b,35,31+b,33,34+b,33,30+b);
  p(hot,40,26+b,43,29+b,44,28+b,45,35+b,43,31+b,41,31+b,42,29+b);
  p(violet,50,49,52,47,51,42,54,46,54,44,55,48,56,50,55,51,53,50,52,51,51,50,50,51);
  p(lilac,51,49,53,47,53,45,55,49,53,48);
  // Fiery mane and ears.
  p(brown,7,25+b,11,17+b,17,14+b,15,17+b,26,12+b,24,15+b,30,10+b+f,29,16+b,34,14+b,32,18+b,38,15+b,35,20+b,41,18+b,40,21+b,46,19+b,43,24+b,27,22+b,18,20+b);
  p(hot,8,24+b,12,18+b,16,16+b,15,18+b,24,14+b,21,17+b,29,13+b,27,18+b,32,16+b,30,19+b,35,17+b,33,20+b,38,22+b,43,21+b,42,23+b,34,22+b,21,20+b);
  p(sun,12,20+b,20,16+b,18,18+b,28,14+b+f,25,18+b,28,17+b,32,21+b,21,19+b);
  p(sun,32,21+b,33,19+b,33,21+b,37,21+b);
  // Near foreleg and purple claws.
  p(ink,21,30+b,23,25+b,28,25+b,32,32+b,35,31+b,31,37,34,37,28,40,25,48,25,53,22,56,19,55,16,56,17,52,21,49,25,38,25,35);
  p(fur,22,29+b,24,26+b,27,26+b,30,33+b,33,33+b,28,39,26,44,27,36);
  p(rim,25,42,27,38,31,35,28,39,26,45);
  p(hot,23,30+b,26,25+b,25,29+b,27,28+b,28,33+b,25,30+b);
  p(violet,17,54,18,52,21,50,25,43,25,46,27,44,24,50,24,53,22,54,21,53,20,54,19,53);
  p(lilac,18,52,22,50,24,45,24,49,23,52,22,51,21,52);
  for(const [x,y] of [[2,51],[5,51],[17,54],[20,54],[23,54],[50,51],[53,51],[55,51],[31,48],[34,48]]){
   r(x,y,2,2,ink);r(x-1,y+2,1,1,ink);r(x,y,1,1,steel)
  }
  // Chin, bared fangs and pale chest tufts.
  const q=(color,...a)=>p(color,...a.map((n,i)=>i%2?n+b:n));
  q(ink,1,32,5,30,7,21,8,24,12,15,12,21,16,13,15,21,21,18,26,18,22,21,30,22,26,24,21,28,24,32,22,31,25,38,21,36,19,41,17,36,15,38,14,34,11,36,12,33,9,32,5,36,4,36,3,34);
  q(fur,4,32,7,26,9,24,11,19,11,24,15,17,14,23,21,19,24,19,20,22,26,22,21,24,23,26,18,25,21,29,15,28,12,32,9,30);
  q(rim,9,26,10,24,14,19,13,24,17,22,12,27);
  q(violet,11,24,14,20,13,24,14,23,12,26);
  q(rim,15,26,19,23,23,23,20,24,21,26,18,25);
  q(ash,4,32,10,29,14,27,12,30,17,29,14,32,18,29,23,35,20,34,19,39,17,34,16,36,15,32,13,34,11,31,8,31,5,35);
  q(ruff,3,32,10,29,13,28,11,30,14,30,10,31,8,31,5,34);
  q(ruff,14,32,18,30,20,33,18,32,19,37,17,33,16,35,16,32);
  q(ink,3,33,7,31,9,31,5,35,4,35);
  q(red,5,34,8,31,8,32);r(5,32+b,1,2,white);r(7,31+b,1,1,white);
  r(1,31+b,3,2,ink);r(2,31+b,1,1,steel);
  q(ink,5,30,8,27,11,26,9,29);
  q(hot,5,29,6,27,10,25,8,27);
  if(!blink){q(sun,6,29,9,27,8,29);r(7,28+b,1,1,white)}
 }
 function paintCutBeast(c,x,y,t){
  const r=pencil(c),b=Number(t%1390>735),f=round(sin(t/113)),blink=t%3900>3775;
  oval(r,x,y,28,5,'#260e3066');
  const cv=stamp('wolf'+b+':'+f+blink,64,58,p=>wolf(p,b,f,blink));
  c.drawImage(cv,round(x)-31,round(y)-55);
  for(let j=0;j<10;j++){
   const a=(t/1120+.37*j)%1;
   r(x+sin(j*13)*15+11+6*a,y-26-j%3*5-29*a,1,2,a<.5?sun:orange)
  }
 }
 // A rolling front extinguishes from the far end. Each tongue shrinks in
 // place before rising as steam, leaving the crossing completely clear.
 function paintCutFire(c,t,age){
  if(age>=3000)return;
  const x=px(68),y=py(38),r=pencil(c);
  if(typeof cameraX!=='undefined'&&(x<cameraX-65||x>cameraX+c.canvas.width+65||y<cameraY-48||y>cameraY+c.canvas.height+104))return;
  for(let j=0;j<5;j++){
   const u=x+(j%2?3:-3),v=y-19+j*11,elapsed=age-550-j*170;
   const s=1-Math.max(0,Math.min(1,elapsed/630));
   if(s){
    const frame=Math.floor(t/108+j*1.7)%6;
    const cv=stamp('fire'+frame,32,43,p=>{
     const q=facets(p),f=round(sin(frame*PI/3)*4),a=round(3*sin(frame*PI/3+2));
     oval(p,16,38,13,4,'#6e1c2a81');
     q(red,4,39,2,31,5,18+a,8,23,15+f,9,13+f,0,20,10,22,22,29,15-a,27,25,30,30,27,38,19,40,8,40);
     q(hot,5,36,5,23+a,9,29,12,19,16+f,10,14+f,3,19,11,20,26,26,21-a,26,30,28,29,25,37,17,39,11,39);
     q(orange,6,35,9,27,10,31,13,22,15+f,16,16+f,9,18,17,18,26,22,31,25,25,24,35,18,38,12,38);
     q(sun,9,36,14,28+a,15,20,18,25+a,18,31,21,29,22,36,15,38);
     q(white,12,36,16,28+a,18,36);
     p(4+f,10,2,4,orange);p(23-a,7+a,1,3,sun)
    });
    glow(c,u,v-16*s,34*s,'#ffaf2975');
    const w=round(32*s),h=round(43*s);
    if(w&&h)c.drawImage(cv,u-round(w/2),v-h+3,w,h);
    for(let k=0;k<5;k++){
     const a=(t/850+j*.32+k*.21)%1;
     r(u+sin(j+k*7)*14+11*a,v-26*s-36*a,1+k%2,2,k%2?sun:orange)
    }
   }
   if(elapsed<0||elapsed>1740)continue;
   c.save();
   for(let k=0;k<7;k++){
    const a=(elapsed-k*62)/1360;
    if(a<0||a>=1)continue;
    c.globalAlpha=(1-a)*.65;
    const w=round(3+6*a),X=u+sin(j*7+k*19)*a*23+13*a,Y=v-4-53*a;
    oval(r,X,Y,w,w,'#dcd6e8');oval(r,X-2,Y-2,w-2,w-2,'#fff6dc')
   }
   c.restore()
  }
 }
 function paintCutOre(c,x,y,t,color,taken){
  const r=pencil(c),p=facets(r);
  oval(r,x,y,9,3,'#28112572');
  for(const [u,v] of [[-5,-4],[4,-6],[1,-3]]){
   oval(r,x+u,y+v,4,4,ink);oval(r,x+u,y+v,3,3,plum);
   r(x+u-2,y+v-3,4,2,iron);r(x+u-2,y+v-3,2,1,steel)
  }
  if(taken)return;
  const a=t/570+x*.33;
  p(ink,x-6,y-11,x-2,y-17,x+2,y-11,x,y-4,x-4,y-5);
  p(color,x-5,y-11,x-2,y-15,x+1,y-11,x-1,y-6,x-3,y-6);
  p('#20274d70',x-2,y-14,x+1,y-11,x-1,y-6,x-2,y-6);
  r(x-4,y-11,2,2,white);r(x+2,y-7,3,2,color);
  star(r,x-3,y-14,round(3*sin(a)));star(r,x+4,y-8,round(-2*sin(a)))
 }
 function paintCutLever(c,x,y,t,active){
  const r=pencil(c),lamp=active?mint:'#ff5640',dir=active?1:-1;
  glow(c,x,y-23,15,active?'#7afce665':'#ff592b73');
  const cv=stamp('lever'+active,31,35,p=>{
   const q=facets(p);
   // Brass semaphore housing and signal post.
   p(12,11,7,18,ink);p(13,12,5,16,copper);p(14,12,2,16,sand);
   p(8,2,15,15,ink);p(7,5,17,10,ink);p(9,3,13,12,iron);p(9,3,13,2,silver);
   oval(p,15,9,6,6,ink);oval(p,15,9,5,5,active?'#00756c':red);
   oval(p,15,8,4,4,lamp);p(12,6,3,2,white);
   p(5,27,21,6,ink);p(6,28,19,4,iron);p(7,28,17,1,steel);
   for(let j=7;j<24;j+=5)p(j,29,2,2,gold);
   q(ink,13,26,13+dir*10,17,17+dir*10,17,17,28);
   q(silver,14,26,15+dir*10,17,16+dir*10,17,16,26);
   const h=15+dir*10;
   oval(p,h,17,4,4,ink);oval(p,h,17,3,3,copper);p(h-2,15,5,3,gold);p(h-1,15,2,1,white);
   oval(p,15,26,5,4,ink);oval(p,15,26,4,3,copper);p(13,24,5,1,sand);p(14,25,3,3,ink);p(14,25,2,2,white)
  });
  c.drawImage(cv,x-15,y-31);
  if(active)star(r,x-3,y-25,round(sin(t/340)*2))
 }
 function paintCutVault(c,x,y,t,opened){
  const r=pencil(c),cv=stamp('vault'+opened,29,26,p=>{
   oval(p,14,23,14,2,'#260e306e');
   const y=opened?0:5;
   p(2,y+2,25,10,ink);p(4,y,21,4,ink);p(4,y+1,21,10,copper);p(5,y+2,19,3,sand);
   p(3,y+5,23,1,brown);p(3,y+9,23,1,ink);p(3,y+8,23,1,gold);
   if(opened){p(4,3,21,12,plum);p(4,3,21,2,brown);p(3,10,23,5,ink)}
   p(2,14,25,10,ink);p(3,15,23,8,brown);p(4,16,21,3,copper);p(3,15,23,1,sand);
   for(const u of [5,21]){
    p(u-1,y+1,5,22-y,ink);p(u,y+1,3,22-y,copper);p(u,y+2,2,20-y,gold);p(u,y+3,2,2,white);
    if(opened)p(u-1,10,5,5,ink);
    p(u,16,3,2,sand);p(u,20,2,2,white)
   }
   if(opened)return;
   p(10,11,9,8,ink);p(11,12,7,6,gold);p(11,12,7,2,white);
   p(13,13,3,3,ink);p(14,16,1,2,ink)
  });
  c.drawImage(cv,x-14,y-23);
  if(!opened)star(r,x-4,y-11,round(3*sin(t/340)))
 }
 function paintCutTag(c,x,y,t){
  const r=pencil(c),cv=stamp('tag',25,25,p=>{
   const q=facets(p);
   p(1,4,23,20,ink);p(2,5,21,18,brown);
   for(let i=0;i<4;i++){
    p(3+i*5,6,4,16,copper);p(3+i*5,6,1,16,sand)
   }
   for(const j of [6,19]){
    p(2,j,21,4,plum);p(3,j,19,3,iron);p(4,j,17,1,steel);
    p(4,j+1,1,1,white);p(20,j+1,1,1,white)
   }
   q(ink,1,4,5,2,8,5,10,1,13,5,18,3,20,6,24,5,22,9,18,8,12,11,7,9,1,11);
   q(white,2,9,11,9,9,13,11,16,9,18,2,18);
   q(white,13,10,21,10,21,19,11,19,13,15,11,13);
   for(const i of [3,5,6,8,14,16,17,19])p(i,i<10?10:11,1,6,ink);
   for(const u of [15,19,23]){
    q(brown,u-4,11,u-1,4,u,4,u-2,8);
    q(orange,u-4,10,u-1,5,u-2,8)
   }
  });
  c.drawImage(cv,x-12,y-22);
  for(let j=0;j<5;j++){
   const a=(t/1130+.22*j)%1;
   r(x-8+j*4+sin(a*5+j)*2,y-15-a*14,1,2,j%2?gold:hot)
  }
 }
 return {paintCutBeast,paintCutFire,paintCutOre,paintCutLever,paintCutVault,paintCutTag}
})();
