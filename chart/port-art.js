'use strict';
// Small, animated cutaways of the equipment. The instrument stays at the
// centre of the picture while the horizon extends into the landscape margins.
const drawPortCard=(()=>{
 const {min,max,sin,cos,floor,round,sqrt,PI}=Math;
 const ink='#0c1230',deep='#192146',plum='#43264e',purple='#60569a',red='#c73952',rose='#f9676a',
  orange='#ff8f4a',honey='#ffbf54',gold='#ffe587',white='#fff7d2',snow='#efffff',
  sea='#154472',bay='#157b90',jade='#26adb4',foam='#63f1dc',ice='#bdfff6',wood='#823f43',iron='#4f5479';
 let plate,sky;
 function brush(c){
  const r=pencil(c);
  function line(x,y,u,v,k,w=1){
   const n=max(1,round(max(Math.abs(x-u),Math.abs(y-v))));
   for(let i=0;i<=n;i++)r(x+(u-x)*i/n,y+(v-y)*i/n,w,w,k)
  }
  function oval(x,y,w,h,k){
   for(let j=-h;j<=h;j++){
    const a=round(w*sqrt(1-j*j/(h+.3)**2));r(x-a,y+j,2*a+1,1,k)
   }
  }
  function halo(x,y,a,k){
   const g=c.createRadialGradient(x,y,0,x,y,a);
   g.addColorStop(0,k+'c7');g.addColorStop(1,k+'00');c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
  }
  function rim(x,y,w,h,k){
   r(x-2,y,w+4,h,ink);r(x,y-2,w,h+4,ink);r(x,y,w,h,k);
   r(x,y,w,1,white);r(x,y+h-2,w,2,wood)
  }
  function ring(x,y,a,k){
   for(const [v,col] of [[a+2,ink],[a,wood],[a-2,honey],[a-4,orange],[a-6,ink],[a-7,k]])oval(x,y,v,v,col);
   for(let j=0;j<8;j++){let q=PI*j/4;r(x-1+(a-3)*cos(q),y-1+(a-3)*sin(q),2,2,white)}
  }
  function spark(x,y,v,k=white){r(x-v,y,2*v+1,1,k);r(x,y-v,1,2*v+1,k);r(x,y,1,1,snow)}
  return {r,line,oval,halo,rim,ring,spark}
 }
 function horizon(){
  const cv=tileCanvas(520,118),c=cv.getContext('2d'),{r,oval,halo,spark}=brush(c);
  let random=prng(1195),n=k=>floor(random()*k);
  const gradient=c.createLinearGradient(0,0,0,62);
  gradient.addColorStop(0,'#121439');gradient.addColorStop(.41,'#664587');gradient.addColorStop(.78,'#ec7174');gradient.addColorStop(1,'#ffc484');
  c.fillStyle=gradient;c.fillRect(0,0,520,65);
  for(let i=0;i<134;i++){const x=n(520),y=n(34);if(i%11===0)spark(x,y,2);else r(x,y,1,1,white)}
  for(let i=0;i<73;i++){let y=28+n(25);r(n(520),y,n(32)+3,1,y<37?'#ed889c':'#ffc184')}
  halo(321,22,29,'#ffd8ad');oval(321,21,12,12,white);oval(326,17,10,10,'#7a588c');
  for(let j=0;j<2;j++)for(let x=0;x<520;x+=5+n(3)){
   let h=4+n(15)-3*j,y=64-h;
   r(x,y,8,h,j?deep:purple);r(x+2,y-3,5,3,j?deep:purple);
   if(n(3)===1)r(x+4,y-8,1,6,deep);
   for(let yy=y+2;yy<62;yy+=4)for(let k=1;k<7;k+=3)if(n(3)===0)r(x+k,yy,2,2,n(2)?honey:rose)
  }
  r(0,64,520,54,sea);
  for(let i=0;i<1750;i++)r(n(520),64+n(54),1+n(11),1,[deep,'#2d5c92',sea,bay,'#284f88'][n(5)]);
  for(let x=0;x<520;x+=10+n(23)){
   for(let j=0;j<17;j++){
    const v=n(35);r(x+n(9),64+v,n(8)+1,1,v>20?jade:(n(2)?rose:honey))
   }
  }
  return cv
 }
 return function(c,x,y,w,h,t,k,d,blue){
  if(w<4||h<4)return;
  plate??=tileCanvas(520,118);sky??=horizon();
  const ctx=plate.getContext('2d'),{r,line,oval,halo,rim,ring,spark}=brush(ctx);
  ctx.drawImage(sky,0,0);
  const X=260,done=d.page==='entry',s=t/1000,bob=round(2*sin(2*s)),seq=d.seq||[],glint=blue?foam:honey;
  for(let j=0;j<17;j++){
   const u=108+(j*41)%287,v=66+j*7%46;
   r(u+sin(s+j)*6,v,3+j%7,1,j%2?foam:ice)
  }
  // A line of paper lamps strung over the harbour.
  for(const m of [-1,1]){
   for(let j=0;j<143;j++)r(X+m*(j+33),-6+22*sin(j*.024),1,2,deep);
   for(let j=1;j<=5;j++){
    const a=j*22,xx=X+m*(a+33),yy=-1+22*sin(a*.024);
    r(xx,yy-4,1,5,ink);halo(xx,yy+3,14,orange);oval(xx,yy+3,4,6,red);oval(xx,yy+3,3,5,orange);
    r(xx-1,yy,2,7,gold);r(xx-2,yy-3,5,2,wood);r(xx-2,yy+8,5,2,wood)
   }
  }
  if(!['bell','float','flags','guardian'].includes(k)){
   for(let j=0;j<4;j++){r(0,88+j*8,520,8,plum);r(0,88+j*8,520,6,wood);r(0,88+j*8,520,1,'#ee8a57');for(let i=0;i<14;i++)r(39*i+j*15,88+j*8,2,7,ink)}
   for(const m of [-1,1]){const a=X+79*m;rim(a-5,-4,10,96,wood);r(a-4,0,2,87,orange);rim(a-9,68,18,5,honey)}
  }
  if(k==='bell'){
   const y=(done?16:40-5*seq.length)+bob;
   for(let j=0;j<13;j++){r(X-3,j*6,6,6,ink);r(X-1,j*6,3,5,honey);r(X-2,j*6,5,1,orange)}
   halo(X,y+42,59,sea);oval(X,y+8,9,10,wood);oval(X,y+8,7,8,honey);oval(X,y+8,4,5,ink);
   oval(X,y+38,34,28,ink);oval(X,y+38,31,26,orange);oval(X-5,y+36,23,23,honey);
   rim(X-32,y+34,64,38,orange);r(X-28,y+31,9,40,honey);r(X+22,y+30,8,42,wood);
   rim(X-38,y+69,76,8,honey);rim(X-19,y+11,38,6,honey);ring(X,y+43,20,sea);
   halo(X,y+45,16,glint);spark(X-4,y+38,4);spark(X+6,y+46,2);
   for(const m of [-1,1])for(const j of [34,45,56])r(X+26*m-1,y+j,3,3,white);
   for(let j=0;j<39;j++)r(X-51+(j*23%99)+bob,100+j*3%17,3+j%11,1,j%3?foam:snow)
  }else if(k==='flags'){
   for(let m=-1;m<=1;m++){
    const i=m+1,u=X+47*m,v=29+Math.round(2*sin(s*3+i))-(seq.includes(i)||done?11:0);
    rim(u-20,15,3,87,wood);oval(u-19,12,4,4,honey);
    for(let j=0;j<38;j++){
     const q=v+round(3*sin(j/8+s*2)),height=40-floor(j/3);
     r(u-17+j,q,1,height,ink);r(u-17+j,q+2,1,height-5,[bay,red,purple][i]);r(u-17+j,q+height-4,1,2,honey)
    }
    if(i===0){oval(u,v+16,8,8,white);oval(u+4,v+13,7,7,bay)}
    if(i===1){oval(u,v+16,6,6,gold);for(let j=0;j<8;j++){let a=j*PI/4;line(u+8*cos(a),v+16+8*sin(a),u+10*cos(a),v+16+10*sin(a),gold,2)}}
    if(i===2){for(let j=-10;j<=10;j++){const b=round(9*(1-Math.abs(j)/10)**2);r(u-b,v+16+j,b*2+1,1,white)}}
    if(seq.includes(i)||done)spark(u,77,4+Number(bob>0))
   }
  }else if(k==='weight'){
   const load=done?4:d.load,delta=2*(load-4);
   rim(X-4,23,8,77,honey);rim(X-30,95,60,8,orange);
   line(X-48,24-delta,X+48,24+delta,ink,6);line(X-48,25-delta,X+48,25+delta,honey,3);
   ring(X,26,12,plum);
   for(const m of [-1,1]){
    const a=X+46*m,z=26+delta*m,n=m<0?4:load;
    for(const j of [-1,1])line(a,z,a+23*j,z+48,white,1);
    oval(a,z,4,4,orange);rim(a-24,z+47,48,5,honey);
    for(let j=0;j<n;j++)rim(a+(j%3-1)*12-4,z+39-floor(j/3)*9,9,6,m<0?orange:jade);
    if(load===4)halo(a,z+43,18,honey)
   }
  }else if(k==='prism'){
   const a=((done?(blue?3:1):d.dir)-1)*PI/2;
   ring(X,58,47,deep);
   for(let j=0;j<40;j++){
    const q=j*PI/20;line(X+36*cos(q),58+36*sin(q),X+40*cos(q),58+40*sin(q),j%5?iron:gold)
   }
   const to=blue?-1:1;
   halo(X+to*61,58,16,glint);spark(X+to*61,58,6,glint);
   line(X,58,X+100*cos(a),58+100*sin(a),glint,5);line(X,60,X+100*cos(a),60+100*sin(a),white,2);
   halo(X,58,35,jade);
   for(let v=-25;v<=25;v++){
    const b=round((25-Math.abs(v))*.77);
    r(X-b,58+v,b*2+1,1,white);r(X-b+1,58+v,max(0,b-1),1,v>0?bay:ice);r(X+1,58+v,max(0,b-1),1,v>0?sea:jade)
   }
   spark(X-8,47,4+bob)
  }else if(k==='lamp'){
   ring(X,57,51,deep);halo(X,68,36,honey);
   oval(X,32,19,17,wood);oval(X,32,15,14,ink);rim(X-24,35,48,5,orange);
   rim(X-18,41,36,40,red);r(X-15,42,30,37,orange);
   for(let j=-12;j<=12;j+=12)r(X+j,41,2,39,wood);
   oval(X,63,9,14,gold);oval(X,67,6,9,white);rim(X-22,81,44,6,honey);halo(X,58,26+seq.length*3+bob,honey);
   for(let j=0;j<4;j++)oval(X-18+j*12,96,3,3,done||j<seq.length?white:purple)
  }else if(k==='ticket'){
   const z=done?3:seq.length;
   rim(X-70,24+bob,140,70,z?gold:ice);rim(X-65,29+bob,130,60,z?'#ffd8a0':'#94cddb');
   for(const m of [-1,1])oval(X+m*70,59+bob,6,6,plum);
   for(let j=0;j<12;j++)r(X+32,31+j*5+bob,1,3,wood);
   r(X-55,36+bob,76,4,wood);r(X-55,69+bob,70,2,wood);r(X-55,75+bob,42,2,wood);
   for(let j=0;j<12;j++)r(X+39+j*2,39+bob,1,19+(j*7%17),plum);
   ctx.save();ctx.translate(X-17,61+bob);ctx.scale(z>=3?1:-1,1);ctx.fillStyle=ink;ctx.font='bold 15px monospace';ctx.textAlign='center';ctx.fillText('DR. LYRA',0,0);ctx.restore();
   if(!z)for(let j=0;j<25;j++)spark(X-60+(j*41)%120,31+j*23%57,1+j%4,snow);
   oval(X+46,78+bob,9,9,red);spark(X+46,78+bob,5,gold)
  }else if(k==='float'){
   const y=60+bob;halo(X,y,54,foam);ring(X,y,33,sea);
   oval(X,y,28,28,bay);oval(X-3,y-5,23,20,jade);oval(X-4,y-12,19,13,foam);
   rim(X-9,y-37,18,6,honey);r(X-31,y,62,3,honey);r(X-2,y-29,4,59,orange);
   for(const m of [-1,1])for(let j=-25;j<25;j++)r(X+m*round(11+6*cos(j/13)),y+j,2,1,gold);
   oval(X-10,y-18,6,3,snow);spark(X+13,y-11,5,white);spark(X-23,y+10,3,snow)
  }else if(k==='rest'){
   oval(X,87,44,10,ink);oval(X,73,42,26,red);oval(X,67,43,21,honey);oval(X,66,39,18,white);
   oval(X,67,36,15,orange);
   for(let j=0;j<13;j++)oval(X-26+j*11%49,57+j*9%19,5,3,[gold,foam,red,white][j%4]);
   for(let j=0;j<3;j++)for(let v=0;v<30;v++)r(X+14*(j-1)+3*sin(v/5+s*3),50-v,2,1,white);
   line(X+15,65,X+51,31,wood,5);line(X+15,65,X+51,31,honey,2)
  }else if(k==='photo'){
   rim(X-61,12,122,94,gold);rim(X-56,17,112,78,deep);r(X-2,17,4,78,honey);
   halo(X-28,52,28,orange);halo(X+28,52,28,jade)
  }else if(k==='guardian')halo(X,59,58,glint);
  const sw=min(520,round(118*w/h)),off=floor((520-sw)/2);
  c.imageSmoothingEnabled=false;c.drawImage(plate,off,0,sw,118,x,y,w,h);
  const a=w/sw,mid=x+w/2;
  if(k==='guardian')drawImageFit('Riptalon',mid-62*a,y+3,124*a,h-7);
  if(k==='photo')for(const m of [-1,1])drawImageFit('lyra',mid+(m*28-24)*a,y+17*h/118,48*a,76*h/118,m===1)
 }
})();
