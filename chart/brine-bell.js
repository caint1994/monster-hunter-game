'use strict';
// The three harbour marks are cast into both the bell's base and the smaller posts.
const {paintGreatBell,paintEchoPost}=(()=>{
 const ink='#242540',oak='#80404a',bronze='#ae5325',copper='#e77d27',
  gold='#ffb936',butter='#ffe769',cream='#ffe6a9',white='#fffcda',
  slate='#526580',sand='#dfa376',deep='#155076',teal='#11858a',mint='#52e2bb';
 const hues=['#ffbd32','#1be6e5','#ca92ff'],lights=['#fff49a','#bdffff','#f6cbff'];
 const sin=Math.sin,cos=Math.cos,round=Math.round,pi=Math.PI;
 function oval(r,x,y,w,h,col){
  for(let j=-h;j<=h;j++){
   const a=round(w*Math.sqrt(1-(j/(h+.25))**2));
   r(x-a,y+j,2*a+1,1,col)
  }
 }
 function block(r,x,y,w,h,col){
  r(x+1,y,w-2,h,ink);r(x,y+1,w,h-2,ink);r(x+1,y+1,w-2,h-2,col)
 }
 function glint(r,x,y,s,col){
  r(x-s,y,s*2+1,1,col);r(x,y-s,1,s*2+1,col);r(x-1,y-1,3,3,white)
 }
 function glow(c,x,y,r,col){
  const haze=c.createRadialGradient(x,y,0,x,y,r);
  haze.addColorStop(0,col);haze.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=haze;c.fillRect(x-r,y-r,r*2,r*2)
 }
 const symbols=[
  ['....#....','.#..#..#.','...###...','..#####..','#########','..#####..','...###...','.#..#..#.','....#....'],
  ['.........','....####.','...###..#','..###....','..###....','.#####..#','#########','##..###..','.........'],
  ['....#....','...###...','...###...','#########','.#######.','..#####..','..##.##..','.#.....#.','.........']
 ];
 function badge(r,x,y,n,lit){
  oval(r,x,y,8,8,ink);oval(r,x,y,7,7,lit?hues[n]:sand);
  oval(r,x,y,6,6,lit?'#263353':'#4f5168');
  symbols[n].forEach((row,j)=>{
   for(let i=0;i<9;i++)if(row[i]==='#')r(x+i-4,y+j-4,1,1,lit?(j<4?lights[n]:hues[n]):'#d1bd9d')
  });
  r(x-2,y-7,4,1,lit?white:cream)
 }
 // Rasterize the unchanging stonework and metal once at the world's pixel scale.
 const pieces=new Map();
 function stamp(c,key,x,y,w,h,paint){
  let picture=pieces.get(key);
  if(!picture){
   picture=c.canvas.ownerDocument.createElement('canvas');
   picture.width=w;picture.height=h;
   paint(pencil(picture.getContext('2d')));
   pieces.set(key,picture)
  }
  c.drawImage(picture,x,y)
 }
 function stonework(p){
  const r=(x,y,w,h,col)=>p(58+x,y,w,h,col);
  // A vaulted recess with stepped side walls and a shaded rear railing.
  r(-43,41,87,68,ink);r(-38,48,77,57,'#183d63');
  for(let j=0;j<21;j++){
   const a=round(36*Math.sqrt(1-((j-20)/20)**2));
   r(-a,48+j,2*a+1,1,deep)
  }
  r(-36,69,73,36,deep);r(-35,76,71,27,'#0e6482');
  for(let x=-33;x<=33;x+=6){
   r(x,89,3,14,ink);r(x,89,1,12,slate)
  }
  r(-36,87,73,4,ink);r(-35,88,71,1,'#729497');
  // Wide limestone steps.
  for(let n=0;n<3;n++){
   const a=57-3*n,y=128-n*5;
   block(r,-a,y,2*a+1,5,'#957783');r(-a+1,y+1,2*a-1,1,white);
   for(let k=0;k<5;k++)r(-a+1+k*20+n*4,y+2,16,1,'#cda899')
  }
  block(r,-50,100,101,20,oak);r(-48,102,97,13,cream);
  for(let x=-46;x<44;x+=9){
   r(x,102,8,4,sand);r(x+4,107,8,6,'#eabd8b')
  }
  r(-49,114,99,3,'#9b5955');r(-48,115,97,1,white);
  block(r,-35,99,71,18,bronze);r(-33,101,67,14,deep);r(-33,101,67,1,butter);
  for(let i=-30;i<=30;i+=4)r(i,107,2,2,gold);
  // Outer brass lanterns, carved pillars and tied-back ceremonial drapes.
  for(const s of [-1,1]){
   const x=s*42;
   r(52*s-1,41,3,18,ink);block(r,52*s-4,54,9,12,bronze);
   r(52*s-3,56,7,7,gold);r(52*s-2,56,3,7,white);r(52*s-1,66,3,3,copper);
   block(r,x-7,42,15,71,sand);
   r(x-5,45,9,64,cream);r(x-4,45,3,64,white);
   for(let y=52;y<=100;y+=10){
    r(x-6,y,13,1,'#c37b64');r(x-6,y+1,8,1,white);r(x+3,y+6,2,1,sand)
   }
   for(const y of [42,51,98,108]){
    block(r,x-9,y,19,7,bronze);r(x-8,y+1,16,2,gold);r(x-7,y+1,8,1,white);
    r(x-7,y+4,14,1,copper)
   }
   for(let j=0;j<33;j++){
    const a=round(19*(1-j/33)**2)+4,b=42-a;
    const xx=s===1?b:-42;
    r(xx,45+j,a+1,1,ink);r(xx+1,45+j,a-1,1,'#ab294b');
    r(xx+round(a*.44),45+j,round(a*.42),1,'#ff5442');
    r(s*(b+1),45+j,1,1,'#ffcb64')
   }
   for(let j=0;j<10;j++){
    const u=x+s*round(j*.48);
    r(u-3,78+j,7,2,ink);r(u-2,78+j,5,1,'#d42c3b');r(u-1,78+j,2,1,'#ff8565')
   }
   block(r,x-4,76,9,4,gold);r(x-3,77,6,1,white)
  }
  // Swept copper roof with eight ribs, a gold ridge and upturned ends.
  for(let j=0;j<27;j++){
   const a=round(6+48*(j/26)**1.6),v=12+j;
   r(-a,v,2*a+1,1,ink);r(2-a,v,a*2-3,1,deep);
   r(2-a,v,Math.floor(a*1.47)-1,1,teal);
   r(2-a,v,a-1,1,'#20bcaa');
   if(j%5===4)r(2-a,v,a*2-3,1,'#163b5d75');
   if(a>8)for(const k of [-.78,-.54,-.27,0,.27,.54,.78]){
    const u=round(a*k);r(u-1,v,3,1,deep);r(u-1,v,2,1,k<0?mint:'#29b9b3')
   }
   r(2-a,v,2,1,butter);r(a-3,v,2,1,copper)
  }
  for(let i=-56;i<=56;i++){
   const d=round(Math.max(0,Math.abs(i)-41)**2/23);
   r(i,36-d,1,10,ink);r(i,37-d,1,5,bronze);r(i,37-d,1,2,butter);
   r(i,40-d,1,1,gold);r(i,43-d,1,1,oak);
   if(i%6===0)r(i,40-d,1,1,white)
  }
  for(const s of [-1,1]){
   const x=s*53;
   oval(r,x,27,4,5,ink);oval(r,x,27,3,4,gold);oval(r,x,27,1,2,bronze);
   r(x-2,24,2,2,white)
  }
  // Compass over the yoke.
  oval(r,0,37,9,9,ink);oval(r,0,37,8,8,gold);oval(r,0,37,6,6,deep);
  for(let j=-6;j<=6;j++){
   const w=Math.max(0,2-Math.floor(Math.abs(j)/2));
   r(-w,37+j,2*w+1,1,butter);r(j,37-w,1,2*w+1,butter)
  }
  r(-1,36,3,3,white);block(r,-6,10,13,5,gold);
  r(-1,1,3,10,ink);r(0,1,1,9,cream);r(-2,0,5,2,butter)
 }
 function casting(p){
  const r=(x,y,w,h,col)=>p(x+25,y,w,h,col);
  block(r,-4,0,9,10,bronze);r(-3,1,4,8,butter);
  // The shoulder, waist and flared lip are one continuous casting.
  for(let y=6;y<=44;y++){
   const a=y<16?round(16*Math.sqrt(1-((16-y)/11)**2)):
    y<29?16:y<39?16+round(8*((y-29)/10)**2):y<43?24:22;
   r(-a,y,2*a+1,1,ink);
   if(y===44||y===6)continue;
   r(2-a,y,2*a-3,1,bronze);r(2-a,y,2*a-6,1,copper);
   r(3-a,y,Math.floor(a*1.25),1,gold);
   r(4-a,y,round(a*.39),1,butter);
   if(y>9&&y<24)r(5-a,y,2,1,white);
   if(y>21&&y<38)r(a-5,y,2,1,gold);
   if(y===15||y===31||y===41)r(2-a,y,2*a-3,1,bronze);
   if(y===14||y===30||y===39)r(2-a,y,2*a-3,1,butter);
   if(y===33)r(2-a,y,2*a-3,1,'#f49729')
  }
  // Raised anchor and wave frieze.
  oval(r,0,19,3,3,bronze);oval(r,0,19,1,1,butter);
  r(-1,21,3,9,bronze);r(-5,22,11,2,bronze);
  r(0,21,1,7,butter);r(-5,22,11,1,butter);
  for(const s of [-1,1]){
   for(let d=0;d<=7;d++){
    const v=28-round(.085*d*d);r(s*d,v,1,2,bronze);r(s*d,v,1,1,butter)
   }
   r(s*6-1,24,3,2,bronze);
   for(let d=0;d<18;d++)r(s*d,35+round(sin(.75*d)),1,1,bronze)
  }
  block(r,-11,4,23,5,bronze);r(-10,5,21,2,gold);r(-8,5,7,1,white)
 }
 function paintGreatBell(c,t,lit,rang,age=-1){
  const yoke=46,ring=t!==0&&age>=0&&age<5200;
  const phase=age*pi/650,amp=ring?Math.min(1,age/160,(5200-age)/1450):0;
  const tilt=.25*amp*sin(phase);
  c.save();c.translate(px(37),24*T-133);c.imageSmoothingEnabled=false;
  const r=pencil(c);
  stamp(c,'tower',-58,0,116,133,stonework);
  for(let i=1;i<=21;i++){
   const y=2+round(sin(i*.33-t/220)*1.4),w=9-Math.max(0,i-16);
   r(i,y,1,w,ink);r(i,y+1,1,w-2,i<=10?'#f45845':'#b93347');r(i,y+1,1,1,butter);
   if(i>3&&i<8)r(i,y+3,1,3,white)
  }
  for(let n=0;n<3;n++){
   const x=(n-1)*22,on=rang||lit.includes(n);
   if(on)glow(c,x,108,13,hues[n]+'99');
   badge(r,x,108,n,on);
   if(ring&&age>n*200&&age<n*200+1300)glow(c,x,108,17,lights[n]+'88')
  }
  if(rang)glow(c,0,69,37,ring?'#ffc44d88':'#ffe48141');
  // Swing the casting on the yoke. The clapper lags on its own pin.
  c.save();c.translate(0,yoke);c.rotate(tilt);
  c.save();c.translate(0,10);c.rotate(-.35*amp*cos(phase));
  r(-2,8,5,28,ink);r(-1,9,2,27,bronze);
  oval(r,0,36,5,5,ink);oval(r,0,36,4,4,copper);oval(r,-1,35,2,2,butter);r(-2,34,2,1,white);
  c.restore();stamp(c,'bell',-25,0,51,45,casting);
  if(rang&&t){
   const z=t%3400;
   if(z<810)glint(r,-10,10+z/29,1+round(3*sin(z*pi/810)),butter);
   if(z>1720&&z<2110)glint(r,17,39,3,butter)
  }
  c.restore();block(r,-4,44,9,5,oak);r(-1,45,3,3,gold);
  // Three peals pass out across the village without a screen flash.
  if(ring)for(let k=0;k<3;k++){
   const f=(age-485-1300*k)/1870;
   if(f<0||f>1)continue;
   c.save();c.translate(0,79);
   for(let j=0;j<2;j++){
    const radius=14+(9+j*13)+f*181;
    c.globalAlpha=(1-f)*.9;c.strokeStyle=j?butter:white;c.lineWidth=j?1:2;
    c.beginPath();c.arc(0,0,radius,0,pi*2);c.stroke()
   }
   for(let i=0;i<23;i++){
    const a=i*2.4+k*1.3,dist=(31+f*(60+i%5*19));
    c.globalAlpha=1-f;glint(r,cos(a)*dist,sin(a)*dist-f*24,i%2?1:3,i%3?butter:lights[k])
   }
   c.restore()
  }
  c.restore()
 }
 function paintEchoPost(c,t,x,y,n,lit){
  c.save();c.translate(x,y);
  const r=pencil(c),col=lit?hues[n]:'#7587a3';
  oval(r,0,-1,14,2,'#24355355');
  block(r,-14,-5,28,5,sand);r(-12,-4,24,1,white);
  block(r,-11,-19,23,16,cream);r(-9,-17,19,12,deep);
  for(const s of [-1,1]){
   block(r,10*s-2,-29,5,15,bronze);r(10*s-1,-28,2,13,butter);
   block(r,10*s-3,-18,7,11,sand);r(10*s-1,-17,3,8,white)
  }
  if(lit)glow(c,0,-16,22,hues[n]+'88');
  block(r,-1,-30,3,18,gold);
  for(let j=0;j<7;j++){
   const a=j<1?3:j<4?4:6;
   r(-a,-24+j,2*a+1,1,ink);r(1-a,-24+j,2*a-1,1,lit?gold:sand);
   r(2-a,-24+j,2,1,lit?white:cream)
  }
  for(let j=0;j<9;j++){
   const a=3+round(j*1.25);
   r(-a,-37+j,2*a+1,2,ink);r(2-a,-37+j,2*a-3,1,col);r(2-a,-37+j,round(a*.8),1,lit?lights[n]:cream)
  }
  block(r,-14,-29,28,4,bronze);r(-13,-28,26,1,butter);
  badge(r,0,-10,n,lit);
  if(lit&&t)for(let i=0;i<3;i++){
   const k=(i/3+t/1600)%1;glint(r,13*sin(k*5+n),-24-25*k,1+round(sin(k*pi)),lights[n])
  }
  c.restore()
 }
 return {paintGreatBell,paintEchoPost}
})();
