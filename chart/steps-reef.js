'use strict';
// Route 02. The ebb starts beneath Coralith, breaks the three fans in turn
// and carries the last scraps of foam away from the crossing.
const {paintStepsSurge,paintStepsBeast,paintStepsBell}=(()=>{
 const {sin,cos,round,PI}=Math,tau=2*PI;
 const ink='#20203d',plum='#47254b',ruby='#9c2152',rose='#d93769',pink='#ff678a',
  shell='#ffa89e',honey='#ffedbf',gold='#ffbc37',brass='#a84b2e',cream='#fffcd4',
  deep='#124a7b',sea='#0a82a2',aqua='#23d7d6',mint='#79f3db',white='#ecffff';
 const clamp=a=>Math.min(1,Math.max(0,a));
 const ease=a=>clamp(a)**2*(3-2*clamp(a));
 function oval(r,x,y,w,h,color){
  for(let j=-h;j<=h;j++){
   const a=round(w*Math.sqrt(1-(j/(h+.18))**2));
   r(x-a,y+j,a*2+1,1,color)
  }
 }
 function shine(r,x,y,n){
  r(x-n,y,n*2+1,1,honey);r(x,y-n,1,n*2+1,honey);
  if(n>2)r(x-1,y-1,3,3,white)
 }
 function ring(r,x,y,w,h,s,color){
  for(let i=0;i<2;i++)for(let j=0;j<36;j++){
   const a=i*PI+j*.077+s;
   r(x+w*cos(a),y+h*sin(a),1+round(4*Math.abs(sin(a))),1,color)
  }
 }
 function halo(c,x,y,n,col){
  const h=c.createRadialGradient(x,y,0,x,y,n);
  h.addColorStop(0,col);h.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=h;c.fillRect(x-n,y-n,n*2,n*2)
 }
 const cache=new Map();
 function sprite(id,w,h,paint){
  if(!cache.has(id)){
   const cv=tileCanvas(w,h);
   paint(pencil(cv.getContext('2d')));
   cache.set(id,cv)
  }
  return cache.get(id)
 }
 // Each fan has its own jagged outline. Unite the branches into one
 // silhouette first, then glaze the sunward edge and cut out the polyps.
 function coral(id){
  return sprite('fan'+id,48,50,r=>{
   const arms=[
    [[0,0,6],[-1,10,6],[3,17,5],[0,27,4],[2,37+id*3,2]],
    [[2,13,5],[10,19,4],[13,26,3],[13,33-id*3,2]],
    [[11,22,3],[17,24,2],[20,29-id*2,1]],
    [[0,23,4],[-7,28,3],[-8,34+id*3,2]],
    [[-1,8,5],[-10,15,4],[-12,24,3],[-15,28+id,1]],
    [[-11,15,3],[-18,18,2],[-20,23-id*3,2]],
    [[-1,7,4],[9,8,3],[14,13,3],[19,15+id,2]]
   ];
   function inkBranch(arm,pass){
    for(let i=1;i<arm.length;i++){
     const [x,y,a]=arm[i-1],[X,Y,b]=arm[i],n=Math.max(Math.abs(X-x),Y-y);
     for(let j=0;j<=n;j++){
      const k=j/n,u=24+round(x+(X-x)*k),v=43-round(y+(Y-y)*k),s=round(a+(b-a)*k);
      if(pass===0)oval(r,u,v,s+1,s+1,ink);
      if(pass===1)oval(r,u,v,s,s,ruby);
      if(pass===2)oval(r,u-1,v-1,s-1,s-1,rose);
      if(pass===3&&s>=2)oval(r,u-round(s*.4),v-1,s-2,s-2,pink);
      if(pass===4)r(u-s+1,v-1,1,2,shell)
     }
    }
   }
   for(const arm of arms)inkBranch(arm,0);
   for(const arm of arms)for(let pass=1;pass<=4;pass++)inkBranch(arm,pass);
   for(const arm of arms){
    const [x,y,n]=arm.at(-1),u=x+24,v=43-y;
    oval(r,u,v,n+1,2,plum);oval(r,u,v-1,n+1,1,shell);r(u-n,v-1,n*2,1,ruby);
    r(u-n,v-2,2,1,honey)
   }
   for(const [x,y] of [[15,30],[26,27],[25,18],[31,35],[20,38],[38,29],[11,23]]){
    r(x,y,1,2,shell);r(x,y,1,1,honey)
   }
   // Little turquoise ledges on the warm reef base.
   for(const [x,y,w] of [[27,42,10],[18,39,7],[28,33,5]]){
    oval(r,x,y,w,3,ink);oval(r,x,y-1,w-1,2,deep);
    r(x-w+1,y-2,2*w-2,2,sea);r(x-w+2,y-3,2*w-4,1,mint);
    r(x-w+3,y-3,3,1,cream)
   }
  })
 }
 function foam(r,x,y,t,k){
  // Globules follow short parabolic arcs, trailing the crest of the wave.
  for(let j=0;j<15;j++){
   const f=(t/(580+37*(j%4))+j*.413)%1;
   const a=(j%2?1:-1)*(j+8)*k;
   const u=x+(j%2?3:-3)+a*f,v=y-(8+j%6*3)*4*f*(1-f)*k;
   if(j%3===0&&f<.7){r(u-1,v-1,3,4,sea);r(u,v,2,2,mint)}
   r(u,v-1,1+Number(j%2===1),2,white)
  }
 }
 function breakwater(c,r,t,age){
  const x=px(66),y=py(30);
  for(let i=0;i<3;i++){
   const u=x+[1,-1,1][i],v=y+(i-1)*17+2,d=age-810-i*140;
   if(d>1430)continue;
   const k=clamp(d/920),s=1-ease((k-.54)/.46),w=round((i===1?17:14)*s);
   if(w){
    oval(r,u,v+1,w,4,'#28174a5a');
    c.save();c.translate(u+round(k*(i===1?22:-15)),v-round(k*(1-k)*76));
    if(k)c.rotate((i-1.35)*k*1.55);
    if(i===1)c.scale(-1,1);
    if(s<1)c.scale(s,s);
    c.drawImage(coral(i),-24,-43);c.restore()
   }
   if(d<0){
    const flash=sin(t/305-i*1.7);
    if(flash>.6)shine(r,u+13-i*4,v-31-i*3,round(flash*4));
    continue
   }
   // One bright impact per branch, followed by chips and spray.
   if(d<390)halo(c,u,v-20,32,white+'c0');
   if(d<760)foam(r,u,v,t+i*36,1.5-d/1000);
   for(let j=0;j<19;j++){
    const f=d/(680+j*39);
    if(f>=1)continue;
    const X=u+(j%2?1:-1)*(12+j*2)*f,Y=v-12-(j*3+16)*4*f*(1-f)+f*29;
    const a=round(3-2*f);
    r(X,Y,a,a+1,[ruby,deep,sea,rose][j%4]);
    r(X,Y-1,a,a,[pink,mint,white,shell][j%4])
   }
  }
 }
 function pool(c,r,x,y,t,k){
  // Baked depth bands keep the small spiral readable on a pale stone path.
  const cv=sprite('pool',98,48,p=>{
   for(const [w,h,col] of [[48,22,'#14547985'],[47,21,'#3ce0c9ba'],[45,20,'#defff9d6'],[43,19,'#54e3d4ee'],
    [40,17,'#1ac1cd'],[35,15,'#109bc1'],[29,13,'#0c7ab2'],[25,11,'#0e66a6'],[18,8,deep],[10,5,'#202a61']]){
    oval(p,49,24,w,h,col)
   }
  });
  const a=round(49*k),b=round(24*k);
  if(!a||!b)return;
  c.drawImage(cv,x-a,y-b,2*a,2*b);
  for(let i=0;i<3;i++)for(let j=0;j<68;j++){
   const v=j/68,d=(5+38*v)*k,angle=t/335+tau*i/3-v*4.9;
   const u=x+d*cos(angle),w=y+d*.455*sin(angle);
   r(u,w,3,v>.5?3:2,v>.51?aqua:'#2fadde');
   if(j%11>2)r(u,w,2,1,j>53?white:mint)
  }
  for(let i=0;i<30;i++){
   const u=t/657+i*tau/30;
   r(x+cos(u)*k*(46+sin(t/201+i)),y+sin(u)*k*21,i%4+2,1,i%2?white:mint)
  }
 }
 function paintStepsSurge(c,t,age){
  const x=px(62),y=py(29);
  if(typeof cameraX!=='undefined'&&(x-cameraX<-155||x-cameraX>c.canvas.width+100||y-cameraY<-115||y-cameraY>c.canvas.height+110))return;
  const r=pencil(c),k=1-ease((age-880)/1530);
  if(k>0){
   pool(c,r,x,y,t+Math.max(0,age)*.8,k);
   for(let j=0;j<3;j++){
    const f=(t/1740+j/3)%1;
    ring(r,x,y,k*(47+f*10),k*(22+f*6),j+t/910,f<.55?white+'c4':aqua+'9a')
   }
   for(const s of [-1,1])foam(r,x+s*round(33*k),y+4,t+270+s*131,k*.76)
  }
  breakwater(c,r,t,age);
  if(age<0)return;
  if(age<1280){
   const f=age/1280;
   ring(r,x,y,105*f,50*f,t/400,white);
   ring(r,x,y,102*f,49*f,t/400,mint);
   if(age<670)foam(r,x,y,t,1.85-age/500)
  }
  for(let j=0;j<3;j++){
   const k=(age-1580-j*310)/1830;
   if(k<0||k>=1)continue;
   c.save();c.globalAlpha*=1-k;
   ring(r,x+45,y+10,12+69*k,5+30*k,j+t/911,white);
   for(let a=0;a<7;a++){
    const u=x+43+68*sin(7*a+j),v=y-14+24*cos(11*a+j)-k*26;
    shine(r,u,v,round((2+a%3)*sin(PI*k)))
   }
   c.restore()
  }
 }
 function paintStepsBeast(c,x,y,t){
  const r=pencil(c);
  oval(r,x,y-1,28,6,'#15214785');
  c.save();c.translate(round(x),round(y-2+sin(t/192)*1.4));c.scale(2,2);
  drawWild(c,'Coralith',0,0,'left',0,t);c.restore();
  for(let j=0;j<14;j++){
   const a=t/373+j*.21;
   r(x+sin(a)*22,y+3+sin(a*2)*2,3,1,j%3?mint:white)
  }
 }
 function paintStepsBell(c,x,y,t,on){
  const r=pencil(c),color=on?mint:gold;
  if(on)halo(c,x,y-19,26,'#74ffdfab');
  oval(r,x,y,15,3,'#29194055');
  const cv=sprite(on?'lit':'off',31,42,p=>{
   // Brass diving bell suspended on a banded stone plinth.
   function plate(w,y,h,col){
    p(15-w,y,2*w+1,h,ink);p(16-w,y+1,2*w-1,h-2,col)
   }
   plate(13,34,6,'#745466');plate(12,31,6,'#ba8573');
   p(4,32,23,1,honey);p(5,33,5,2,'#e3b282');p(19,33,5,2,'#e3b282');
   for(const u of [6,12,18,24])p(u,37,2,1,gold);
   plate(4,3,9,brass);p(13,4,4,1,cream);p(14,6,3,3,ink);
   for(let j=0;j<18;j++){
    const w=j<6?[4,6,7,8,8,9][j]:j<14?9:10;
    p(15-w,10+j,2*w+1,1,ink);p(16-w,10+j,2*w-1,1,brass);
    p(16-w,10+j,2*w-4,1,'#eb8128');p(16-w,10+j,w+1,1,gold);p(17-w,10+j,2,1,'#ffe684')
   }
   plate(5,9,4,gold);p(11,10,5,1,cream);
   plate(12,26,6,brass);p(4,27,22,2,gold);p(5,27,8,1,cream);
   oval(p,15,21,6,6,ink);oval(p,15,21,5,5,color);oval(p,15,21,4,4,deep);
   oval(p,15,21,3,3,on?aqua:'#29416a');p(13,19,2,2,on?white:'#79bfd4');
   p(11,14,2,1,cream);p(9,16,1,2,honey)
  });
  c.drawImage(cv,round(x)-15,round(y)-39);
  for(let j=0;j<13;j++){
   const u=x+10-j*.04+sin(t/384)*j*.16,v=y-21+j;
   r(u,v,3,1,ink);r(u+1,v,1,1,j%3?honey:brass)
  }
  const u=x+11+sin(t/384)*2;
  oval(r,u,y-8,3,3,ink);oval(r,u,y-8,2,2,on?mint:rose);r(u-1,y-9,2,1,cream);
  if(on){
   halo(c,x,y-18,12,'#0decc786');shine(r,x,y-18,round(2+sin(t/180)));
   for(let j=0;j<5;j++){
    const v=(t/1390+j*.2)%1;
    if(v<.8)shine(r,x+sin(27*j)*14,y-18-v*33,round(2*sin(PI*v)))
   }
  }else if(t%2600<480)shine(r,x-7,y-24,round(3*sin(PI*(t%2600)/480)))
 }
 return {paintStepsSurge,paintStepsBeast,paintStepsBell}
})();
