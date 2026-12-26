'use strict';
// Frostlock's radio memories and rewards. Each painting is centred on its subject
// at x = 0, with extra landscape on either side for wide phones.
const drawFrostCard=(()=>{
 const {sin,cos,PI,abs,floor,round,sqrt,min,max}=Math;
 const X=304,H=96,still=new Map();
 const ink='#0c1131',night='#202458',slate='#444c88',teal='#14699c',blue='#239cdc',
  pale='#93d4fb',snow='#eeffff',mint='#6bffef',purple='#7a70d6',pink='#ff86a3',
  red='#fa3e43',wine='#992953',amber='#ffb647',cream='#fffbb5';
 let frame;
 function tools(c){
  const r=pencil(c);
  function line(col,...a){
   for(let j=2;j<a.length;j+=2){
    const x=a[j-2],y=a[j-1],dx=a[j]-x,dy=a[j+1]-y,n=max(1,abs(dx),abs(dy));
    for(let i=0;i<=n;i++)r(x+dx*i/n,y+dy*i/n,1,1,col)
   }
  }
  function face(col,...a){
   let top=H,end=0;
   for(let j=1;j<a.length;j+=2){top=min(top,a[j]);end=max(end,a[j])}
   const edges=[];
   for(let y=max(0,round(top));y<=min(end,H);y++){
    edges.length=0;
    for(let j=0;j<a.length;j+=2){
     const k=(j+2)%a.length;
     if((a[j+1]>y)===(a[k+1]>y))continue;
     edges.push(round(a[j]+(a[k]-a[j])*(y-a[j+1])/(a[k+1]-a[j+1])))
    }
    edges.sort((a,b)=>a-b);
    for(let j=0;j<edges.length;j+=2)r(edges[j],y,edges[j+1]-edges[j]+1,1,col)
   }
   line(col,...a,a[0],a[1])
  }
  function oval(x,y,w,h,col){
   for(let j=-h;j<=h;j++){
    const a=round(w*sqrt(1-j*j/(h+.18)**2));
    r(x-a,y+j,a*2+1,1,col)
   }
  }
  function flare(x,y,a,col){
   const g=c.createRadialGradient(x,y,0,x,y,a);
   g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
   c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
  }
  function star(x,y,d,col){
   if(d<1)return;
   r(x-d,y,2*d+1,1,col);r(x,y-d,1,d*2+1,col);
   if(d>3)r(x-1,y-1,3,3,col);
   r(x,y,1,1,snow)
  }
  function wash(y,h,...cols){
   const g=c.createLinearGradient(0,y,0,y+h);
   cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));
   c.fillStyle=g;c.fillRect(-X,y,X*2,h)
  }
  function box(x,y,w,h,col,border=ink){
   r(x+2,y,w-4,h,border);r(x,y+2,w,h-4,border);
   r(x+1,y+1,w-2,h-2,border);r(x+2,y+2,w-4,h-4,col)
  }
  return {c,r,line,face,oval,flare,star,wash,box}
 }
 function sky(p,storm){
  const {c,r,line,oval,flare,star,wash}=p,rnd=prng(2067);
  if(storm)wash(0,H,'#23184b','#784988','#f58490','#ffc7a3','#5868b2');
  else wash(0,H,'#0b1146','#23368b','#6e92cc','#fdacbe','#c1b4f3');
  if(!storm){
   // The light curtains fold back into one another, fainter at the top.
   for(let layer=0;layer<2;layer++)for(let x=-X;x<X;x++){
    const a=layer?x*.043+.7:x*.04-1;
    const f=sin(a)+.31*cos(x*.124+layer*3);
    const v=round(14+9*layer+9*f+6*sin(x*.02)),h=round(21+rnd()*6+7*cos(x*.07));
    const colour=layer?'#34ffbe':'#e77aff';
    for(let j=0;j<h;j++){
     c.globalAlpha=(1-j/h)**1.45*(.51+.18*cos(x*.11+layer)+.13*sin(x));
     r(x,v-j,1,1,colour)
    }
    c.globalAlpha=.37;r(x,v,1,1,layer?mint:pink)
   }
   c.globalAlpha=1
  }
  for(let i=0;i<195;i++){
   const x=floor(rnd()*2*X)-X,y=floor(rnd()*38);
   if(!storm&&i%21===0)star(x,y,1,pale);else r(x,y,1,1,storm?'#ffe7ed88':'#eafaffaa')
  }
  const mx=storm?52:-60,my=storm?29:15;
  flare(mx,my,39,storm?'#ff9375ba':'#53fdff88');
  oval(mx,my,storm?14:9,storm?14:9,storm?'#ffd69e':snow);
  if(!storm)oval(mx-3,my-3,8,8,'#63bdee');
  for(let j=0;j<85;j++){
   const x=round(rnd()*2*X-X),y=round(6+rnd()*44),w=round(7+rnd()*55);
   line(storm?'#ea93b538':'#b5e0ff1d',x,y,x+w,y-2)
  }
  const hues=storm?
   [['#89558d','#ffc2ac','#d67895'],['#503c7d','#f49ea1','#8c5998'],['#342e64','#af82b0','#62528d']]:
   [['#605fba','#dbedff','#9a9ede'],['#404e9a','#bee2ff','#708ad9'],['#212962','#6d95d8','#4a56a2']];
  for(let j=0;j<3;j++){
   const [base,lit,shade]=hues[j];
   for(let x=-X-28;x<X+20;x+=23+round(rnd()*36)){
    const peak=round(29+j*14+16*rnd()-10*cos(.05*x+j));
    const spread=round(27+rnd()*18);
    for(let k=-spread;k<=spread;k++){
     const y=peak+round(abs(k)*.82+cos(k*.45)+sin(k*.23)+rnd()*1.6);
     const h=round((spread-abs(k))*.36+cos(k*.66)*2+rnd()*4+sin(k*.24)*4);
     r(x+k,y,1,H-y,base);
     if(h>0)r(x+k,y,1,h,k<=0?lit:shade);
     if(k<0)r(x+k,y,1,1,lit);
     if(h>5&&k<0)r(x+k,y+round(h*.65),1,round(h*.4),shade)
    }
   }
   if(j<2)wash(48+j*12,26,'#c5daff00',storm?'#ff96a440':'#93eeff43','#5154ab00')
  }
  for(let i=-X;i<X;i++){
   const h=round(76+sin(i*.038)*6+cos(i*.08)*3),a=round(rnd()*8);
   r(i,h,1,H-h,night);
   if(i%3===0)for(let k=1;k<=a;k++)r(i-floor(k/4),h-a+k,1+2*floor(k/4),1,night)
  }
  for(let i=0;i<200;i++){
   const x=floor(rnd()*2*X)-X,y=round(76+sin(x*.038)*6+cos(x*.08)*3+rnd()*10);
   r(x,y,1+(i%2),1,i%3?amber:cream)
  }
 }
 function ridge(p,storm){
  const {r,line,face}=p,rnd=prng(9903);
  for(let x=-X;x<X;x++){
   const y=round((storm?76:74)+min(22,abs(x)*.137)+2*cos(x*.093)+rnd()*1.25);
   r(x,y,1,H-y,night);r(x,y,1,round(5+rnd()*7),slate);
   r(x,y,1,round(3+rnd()*4),storm?'#b199cf':pale);r(x,y,1,2,storm?'#ffd6de':snow)
  }
  for(const dir of [-1,1])for(let i=0;i<22;i++){
   const h=round(12+rnd()*22+(i%4===0?20:0)),x=dir*(92+i*10+floor(rnd()*5));
   const y=round(91+rnd()*10);
   r(x-1,y-h+3,3,h,ink);
   for(let j=0;j<5;j++){
    const b=y-h+round(j*h*.135),a=round(h*(.078+j*.032));
    face(ink,x,b,x-a,b+a+2,x-2,b+a,x+1,b+a+2,x+3,b+a,x+a,b+a+2);
    line(slate,x-a+1,b+a+1,x,b+1,x+floor(a*.7),b+a);
    line(storm?purple:pale,x,b+1,x-dir*round(a*.65),b+a-1)
   }
  }
 }
 function station(p){
  const {r,face,box,oval,line,flare}=p;
  // The roof and its amber observation windows sit below the main dish.
  face(ink,-61,75,56,75,53,82,46,83,-32,78,-57,84);
  line(slate,-58,79,-55,81,-33,78,34,78,47,82,53,80);
  box(-62,60,109,20,slate);box(-58,62,67,14,ink);
  for(let x=-56;x<6;x+=7){
   r(x,64,5,9,'#f8754e');r(x,65,5,5,amber);r(x,68,3,2,cream)
  }
  for(let j=0;j<4;j++)r(12,65+j*3,23,1,ink);
  box(37,54,20,27,night);r(40,58,14,14,ink);r(42,59,10,11,amber);
  r(43,60,6,6,cream);r(46,58,2,13,night);r(40,64,14,2,night);
  flare(-25,69,38,'#ff8f244d');
  box(-66,55,105,8,night);r(-65,55,103,3,pale);r(-64,55,94,2,snow);
  box(33,50,29,7,slate);r(34,51,27,2,snow);
  for(let i=0;i<7;i++){
   r(37+i*3,44,1,7,ink);r(36+i*3,43,2,2,pale)
  }
  r(36,45,22,1,night);r(48,32,3,14,ink);r(49,33,1,12,pale);
  box(47,30,5,6,red);r(49,31,1,3,cream);
  for(const x of [-53,-52,-47,-46])line(ink,x-3,55,x+1,38,x+6,55);
  oval(-50,37,12,11,night);oval(-50,36,11,10,slate);oval(-53,34,8,8,pale);
  line(snow,-60,33,-55,27,-50,26,-47,27);r(-63,36,27,3,ink);
  r(-60,36,15,1,pale);box(-60,40,21,6,slate);r(-55,42,11,2,mint);
  // Dish aimed up at the Spine, with a deep ribbed back and a tripod feed.
  face(ink,-23,56,-16,36,2,36,10,56);
  face(slate,-20,53,-15,38,0,38,6,53);face(pale,-20,53,-15,38,-13,38,-16,53);
  face(night,-10,53,-6,44,2,53);box(-27,50,40,6,slate);r(-24,51,34,1,pale);
  oval(-7,40,10,9,ink);oval(-7,40,8,7,slate);oval(-7,40,5,5,night);
  oval(-7,40,3,3,teal);r(-8,39,3,2,mint);
  face(ink,-28,8,-24,7,30,40,29,43,15,46,1,45,-11,41,-20,34,-26,22);
  face(slate,-26,12,23,41,13,44,2,44,-10,40,-19,33,-24,23);
  face(blue,-25,16,-17,25,-8,35,5,42,-5,40,-15,34,-22,24);
  for(let i=0;i<6;i++)line(night,-6,40,-20+i*9,15+5*i);
  face(pale,-27,8,-20,8,-6,12,12,22,25,33,30,40,21,41,9,38,-7,30,-19,20);
  face(teal,-22,11,-9,14,7,22,20,32,24,38,13,36,1,30,-13,21);
  face(blue,-17,14,-6,17,9,25,19,34,8,31,-7,23);
  line(snow,-26,9,-21,16,-7,28,9,36,21,40,28,40);
  for(const [x,y] of [[-23,10],[1,26],[27,38]]){
   line(ink,x,y,13,9);line(snow,x,y-1,13,8)
  }
  face(ink,7,9,13,3,20,7,14,14);face(slate,9,9,14,5,18,7,13,12);
  r(13,6,4,3,mint);
  for(let i=0;i<4;i++)r(-59+i*24,58,4,1,amber);
  for(let i=0;i<12;i++){
   const u=5*i-60,v=round(79-.044*(u+60)),w=3+(i%4);
   r(u,v,w,2,pale);r(u,v,w,1,snow)
  }
  for(const u of [-62,33,55]){
   r(u,76,5,6,night);r(u,75,5,2,pale);r(u+1,75,3,1,snow)
  }
 }
 function tower(p){
  const {r,line,oval,face,box,flare}=p;
  for(const side of [-1,1]){
   for(let k=0;k<2;k++)line(ink,side*(5+k),26,side*(48+8*k),79);
   for(let k=0;k<4;k++){
    const y=38+k*10,a=7+k*2;
    line(ink,-side*a,y,side*(a+2),y+11);
    line(slate,-side*a,y+1,side*(a+2),y+12)
   }
   for(let k=0;k<5;k++)line([ink,wine,red,pink,ink][k],side*(4+k),33,side*(13+k),77);
   box(side*15-6,69,13,10,slate);r(side*15-5,70,11,2,snow);
   box(side*45-4,74,8,8,night);r(side*45-3,75,6,2,pale)
  }
  for(let y=40;y<73;y+=6)r(-3,y,7,1,pale);
  for(const x of [-4,3])r(x,36,2,39,ink);
  r(-2,3,5,16,ink);r(-1,4,2,13,pale);r(-1,3,2,2,red);
  face(ink,-17,18,-13,14,-4,10,4,10,13,14,17,18);
  face(wine,-14,17,-3,11,3,11,14,17);face(red,-10,17,-2,11,0,11,4,17);
  line(snow,-13,15,-4,10,3,10,10,13);
  box(-14,17,29,18,wine);r(-10,19,21,12,red);
  r(-8,20,17,10,'#ff742e');r(-5,21,11,8,amber);
  oval(0,25,4,4,cream);
  for(const i of [-9,8])r(i,18,2,16,ink);
  for(let i=-20;i<=20;i+=5)r(i,27,1,7,ink);
  r(-20,28,41,1,night);
  box(-22,32,45,6,slate);r(-21,32,43,2,snow);
  for(let i=0;i<3;i++){
   box(-95+8*i,80-i*5,16,8,night);r(-94+8*i,81-i*5,14,2,pale)
  }
  // Transmission hut.
  face(ink,-78,74,-40,75,-38,82,-57,85,-77,91);
  box(-73,56,35,29,wine);
  for(let x=-69;x<=-46;x+=8){
   box(x,62,8,17,amber);r(x+2,65,4,6,cream);r(x+1,70,6,1,wine)
  }
  r(-70,44,7,11,ink);r(-71,44,9,2,snow);
  face(ink,-81,61,-72,52,-47,52,-34,61);
  face(slate,-78,59,-71,53,-48,53,-38,59);r(-72,52,25,2,snow);
  r(-78,59,39,1,pale);flare(-58,71,18,'#ff81447d');
  line('#ffd5d4',-81,88,-65,84,-61,84,-39,81);
  for(let i=0;i<6;i++)r(-40-i*7,80+round(.85*i),8,2,slate);
  for(let x=30;x<=82;x+=13){
   r(x,70,3,15,ink);r(x-1,70,5,2,snow);
   if(x!==82)line(ink,x,72,x+6,74,x+13,72)
  }
 }
 // Ice floes catch highlights only along the edges facing the aperture.
 function crystal(p,x,y,h,w,lean,colour){
  const {face,line}=p,a=round(h*.31),u=x+lean,v=y-h,b=round(lean*.7);
  face(ink,x-w,y,x+b-w,v+a,u,v,x+b+w,v+a,x+w,y);
  face(colour,x-w+1,y-1,x+b-w+1,v+a,u,v+2,x+b+w-1,v+a,x+w-1,y-1);
  face('#17205b80',u,v+2,x+b,v+a+2,x,y-1,x+w-1,y-1,x+b+w-1,v+a);
  face('#78eaf1b8',u,v+2,x+b,v+a+2,x+b-w+1,v+a);
  line('#adfaffc7',x-w+2,y-3,x+b-w+1,v+a,u,v+1,x+b+w-1,v+a);
  line('#affffcb0',x+b-w+1,v+a,x+b,v+a+2,x,y-4);
  line('#85fcff5d',x-w+2,y-6,x+w-1,y-a-1)
 }
 function cavern(p,vault){
  const {r,face,line,oval,flare,wash}=p,rnd=prng(vault?3885:1207);
  if(vault)wash(0,H,'#151047','#413aa2','#278ee8','#a8efff','#232366');
  else wash(0,H,'#0c193e','#10518b','#5bebfb','#afdcff','#1c3e8a');
  for(let i=0;i<210;i++)r(round(rnd()*X*2-X),round(rnd()*66),1,1,'#bafaff99');
  if(vault){
   // Recessed glasswork and gilt ribs of the Aurora Vault.
   for(const s of [-1,1]){
    for(let j=0;j<5;j++){
     const x=s*(88+j*47);
     r(x-13,0,26,77,night);r(x-11,0,22,74,slate);
     r(x-9,0,18,72,ink);r(x-7,0,14,72,teal);
     r(x-5,0,10,72,blue);r(x-3,0,6,72,pale);r(x-1,0,2,72,snow);
     for(let y=0;y<62;y+=21){
      face(slate,x-9,y,x,y+10,x+9,y,x,y+14);line(mint,x-8,y,x,y+10,x+8,y)
     }
     for(let i=0;i<6;i++)r(x-12-i,54+i*4,24+i*2,4,i%2?slate:ink)
    }
   }
   for(const [d,col] of [[82,ink],[79,slate],[77,amber],[76,night],[70,purple],[68,mint],[67,teal],[64,ink],[60,blue],[57,night]]){
    oval(0,46,d,d,col)
   }
   for(let i=0;i<40;i++){
    const a=i*PI/20,x=round(73*cos(a)),y=46+round(73*sin(a));
    if(i%4===0)face(cream,x-4,y,x,y-4,x+4,y,x,y+4);
    else oval(x,y,1,1,pale)
   }
   flare(0,40,61,'#60fdffb2')
  }else{
   // The frozen curtain breaks to reveal the moon. Some rivulets
   // still catch the light and vanish beneath the scanner's pedestal.
   flare(65,25,37,'#7cfffdcb');
   oval(65,24,15,15,snow);oval(62,21,12,12,'#c6faff');oval(68,18,3,2,'#b3f4ff');
   line('#94e9ff',39,27,58,27,89,25);
   for(let i=-X;i<X;i+=3){
    const a=round(6+rnd()*22+sin(i*.119)*8);
    if(i>32&&i<94)continue;
    r(i,0,4,64,'#266bcf7c');
    r(i,a,3,65-a,'#83f8ff68');r(i,a,1,round(rnd()*24+10),'#afffffb3')
   }
   for(let j=0;j<2;j++){
    const x=j?68:-66;
    for(let i=-28;i<=28;i++){
     const y=j?round(44+abs(i)*.2):round(18+rnd()*5-abs(i)*.25);
     r(x+i,y,1,68-y,i%4?'#93efffcf':'#e1ffffb0');
     r(x+i,y,1,3,snow);
     if(rnd()>.4)r(x+i,y+3,1,round(rnd()*(61-y)),'#368ad2ca')
    }
    for(let i=0;i<26;i++)oval(x+round(rnd()*60-30),round(63+rnd()*4),round(2+rnd()*6),round(1+rnd()*3),'#d4ffffaa')
   }
   for(let i=-X;i<X;i+=4){
    const h=round(3+rnd()*7+3*sin(i*.15)+(abs(i)>89?rnd()*17:0))*((i>=45&&i<88) ? .53 : 1);
    face(night,i-3,0,i,h+3,i+4,0);line(blue,i+3,0,i,h+2);
    if(i%28===0&&abs(i)>90)face(teal,i-4,0,i+2,h+7,i+4,0)
   }
  }
  for(const side of [-1,1])for(let j=0;j<24;j++){
   const x=side*(99+j*10+round(8*rnd())),y=72+round(rnd()*4);
   crystal(p,x,y,round(22+rnd()*54),round(7+rnd()*9),side*round(rnd()*30),[blue,purple,teal][j%3]);
   if(j%2===1)flare(x,y-15,24,vault?'#a98bff67':'#27b4ff6e')
  }
  wash(68,28,'#5cd0fd','#1b52a3','#14175a');
  for(let i=0;i<360;i++)r(round(rnd()*X*2-X),round(rnd()*27)+69,round(1+rnd()*18),1,'#d7fafa59');
  for(let i=0;i<45;i++)r(round(41+rnd()*39),round(rnd()*19)+69,round(2+rnd()*11),1,'#cffaff94');
  for(const s of [-1,1]){
   const d=vault?75:43;
   for(let j=0;j<18;j++){
    const x=s*(d+j*16+round(6*rnd())),y=round(85+rnd()*8),h=round(8+rnd()*21);
    crystal(p,x,y,h,round(4+rnd()*5),round(s*6*rnd()),j%2?blue:teal)
   }
   for(let i=0;i<5;i++)crystal(p,s*(115+i*36),108,round(31+rnd()*22),13,-s*12,slate)
  }
  if(vault){
   for(let i=3;i>=0;i--){
    oval(0,84+i*4,83+i*9,12,ink);oval(0,83+i*4,82+i*9,12,i===0?pale:purple)
   }
   oval(0,82,80,11,snow);oval(0,82,76,10,teal);oval(0,82,72,9,pale);
   oval(0,82,69,8,slate);oval(0,81,65,8,night)
  }else{
   face(ink,-71,96,-43,79,-28,74,20,74,45,80,57,96);
   face(teal,-64,96,-41,80,-29,77,20,76,41,81,51,96);
   face(blue,-51,90,-41,81,38,81,44,90);
   for(let i=-50;i<41;i+=4){
    const y=round(85+abs(i)*.07),h=round(4+rnd()*11);
    face(i%3?teal:slate,i-2,y,i+2,y+h,i+2,y);
    line(i%3?pale:blue,i-2,y,i+2,y+h)
   }
   oval(0,81,42,6,pale);oval(-2,79,37,5,snow);oval(2,80,29,4,teal)
  }
 }
 function scanner(p){
  const {r,line,face,box,flare,oval}=p;
  // The casing, lights and recessed screen match the relic in the capsule.
  box(-21,22,43,58,night);box(-20,21,41,55,pale);
  box(-19,22,39,54,'#325a80',mint);box(-16,25,33,34,night,teal);
  r(-13,28,27,28,ink);r(-12,29,25,26,'#0a2446');
  line('#587d9b',-18,64,-17,72,6,72);line(snow,-17,24,-17,22,5,22);
  for(let x=-10;x<=10;x+=10)oval(x,66,4,4,ink);
  for(const x of [-17,16])for(const y of [25,71])r(x,y,2,1,pale);
  for(const x of [-13,10])r(x,23,4,1,ink);
  for(let j=0;j<5;j++)r(-11,32+j*5,23,1,'#68caff27');
  // The same four-point star carried by the Masked Seeker.
  face(amber,0,31,3,39,11,42,3,45,0,53,-3,45,-11,42,-3,39);
  face(cream,0,31,0,42,-11,42,-3,39);face(cream,0,53,0,42,11,42,3,45);
  flare(0,42,18,'#fba23877');
  for(let i=0;i<3;i++){
   crystal(p,-24-i*6,83+i,19-i*6,5,-5,blue);
   crystal(p,23+i*6,84+i,15-i*4,4,6,purple)
  }
  line(snow,-22,80,-16,79,-6,81,5,80,16,80)
 }
 function bath(p){
  const {r,box,line,oval,flare}=p;
  for(const s of [-1,1]){
   for(let i=0;i<4;i++){
    const x=s*(30+i*7),y=41+i*3;
    box(x-4,y,9,36,wine);r(x-2,y+2,3,28,'#e18863');
    r(x-4,y,9,3,pale);r(x-3,y,7,2,snow)
   }
   line(ink,s*29,53,s*52,62);
   const x=31*s;
   box(x-3,23,7,34,night);box(x-8,25,17,21,red);r(x-5,28,11,15,amber);
   r(x-3,29,7,13,cream);box(x-10,23,21,6,slate);r(x-8,23,17,2,snow);
   r(x-8,35,16,1,wine);flare(x,36,26,'#ff9d51cb')
  }
  oval(0,73,70,22,ink);oval(0,72,64,19,teal);oval(0,71,60,17,blue);
  oval(0,71,52,15,'#41e8d1');oval(0,70,48,13,'#30adcb');
  for(let i=0;i<36;i++){
   const a=PI*i/18,x=round(62*cos(a)),y=round(73+18*sin(a));
   oval(x,y,8,6,ink);oval(x,y-1,7,5,slate);oval(x,y-3,6,3,pale);
   oval(x-1,y-4,5,2,snow)
  }
  flare(0,63,51,'#7effde84')
 }
 function chest(p){
  const {r,box,oval,line}=p;
  box(-25,47,51,32,wine);box(-23,48,47,13,'#5b244d');box(-26,58,53,7,amber);
  for(const x of [-20,13]){
   box(x,47,8,33,amber);r(x+2,49,2,29,cream)
  }
  box(-7,59,15,16,amber);r(-1,62,3,10,ink);oval(0,65,3,3,ink);
  line(snow,-21,47,-12,47,-9,48);r(-17,61,4,1,cream);r(10,61,9,1,cream)
 }
 function sunstone(p,t){
  const {r,face,flare,star}=p,y=29+round(3*sin(t/510));
  flare(0,y,39,'#ff8724e0');
  for(let i=0;i<10;i++){
   const a=PI*i/5+t/3300;
   star(round(27*cos(a)),y+round(24*sin(a)),round(1.5+sin(2*a)),cream)
  }
  face(ink,0,y-18,18,y,0,y+18,-18,y);
  face('#d75367',0,y-16,16,y,0,y+16,-16,y);
  face(amber,0,y-16,16,y,0,y);face('#fc9163',0,y+16,-16,y,0,y);face(cream,0,y-16,-16,y,0,y);
  face('#fffdec',0,y-9,-7,y,0,y+7,7,y);r(-6,y-7,5,2,snow);star(-8,y-8,4,cream)
 }
 function backdrop(kind){
  const cv=tileCanvas(2*X,H),p=tools(cv.getContext('2d'));
  p.c.translate(X,0);
  if(kind==='titan'||kind==='ice'){
   cavern(p,kind==='titan')
  }else if(kind==='falls'||kind==='spring'||kind==='find'){
   p.c.drawImage(still.get('ice')||backdrop('ice'),-X,0);
   if(kind==='falls')scanner(p);
   else if(kind==='spring')bath(p);
   else chest(p)
  }else{
   const storm=kind==='beacon';
   sky(p,storm);ridge(p,storm);
   if(storm)tower(p);else station(p)
  }
  still.set(kind,cv);
  return cv
 }
 function motion(p,t,kind){
  const {c,r,line,flare,oval,star}=p;
  const storm=kind==='beacon',cold=kind!=='listen'&&!storm;
  if(kind==='titan'){
   drawTitan(c,0,90,t);
   flare(0,82,37,'#47fdff22')
  }else if(kind==='spring'){
   for(let i=0;i<9;i++){
    const f=(i*.434+t/3180)%1,x=(i*17)%62-31+round(6*sin(7*f)),y=68-round(46*f);
    oval(x,y,round(1+5*f),2,f<.6?'#eaffff66':'#eaffff40');
    r(x-3,y+3,3,2,'#eeffff52');
    r(5*sin(t/480+i)+(i*19)%76-39,66+i%5*3,8,1,i%2?mint:'#fff5b8')
   }
  }else if(kind==='find'){
   sunstone(p,t)
  }else if(kind==='falls'){
   const z=t%2450;
   for(let i=0;i<3;i++){
    const lit=abs(z-[780,1400,160][i])<=160;
    oval(10*i-10,66,2,2,lit?amber:teal);
    if(lit){r(10*i-11,65,2,1,cream);flare(10*i-10,66,7,'#ffa03e8e')}
   }
   const y=round(42+11*sin(t*.003));
   star(0,42,3,cream);r(-12,y,25,2,'#65ffea87');r(-12,y,25,1,mint);
   flare(0,y,22,'#2dffea67');
   for(const x of [-69,65])for(let i=0;i<7;i++){
    const a=(t/730+i*.37)%1;
    const w=round(2+a*9);
    r(x+(i%3-1)*18-w,68+i%3+a*6,w*2,1,a>.6?'#e3ffff5c':'#f3ffffab')
   }
   for(let i=0;i<25;i++){
    const x=-91+(i*13)%51,y=24+round((i*17+t*.034)%38);
    r(x,y,1,3,'#ebffffb6')
   }
  }else if(storm){
   // Two quick flashes, a rest, then one. Match the Spine flare code.
   const z=t%3200,intensity=max(0,1-abs(z-210)/210,1-abs(z-730)/210,1-abs(z-1990)/290);
   flare(0,24,round(27+14*intensity),'#ff6234c3');
   star(0,24,round(3+intensity*5),cream);
   if(intensity>0){
    flare(0,24,32+round(intensity*39),'#ff4929b4');star(0,24,round(intensity*10),cream)
   }
   for(const s of [-1,1]){
    const u=floor((t/41)%74);
    for(let j=0;j<3;j++){
     const a=22+u+j*74;
     for(let i=-29;i<=29;i++){
      const x=s*(a-round(i*i/(a*1.74)));
      r(x,24+i,1,1,i%13===1?cream:'#ffcf9385')
     }
    }
    line('#ff764774',s*8,24,s*X,16);
    line('#ffe59e87',s*8,25,s*X,28)
   }
  }else{
   for(let j=0;j<3;j++){
    const a=round(11+14*j+(t/77)%14);
    for(let i=-45;i<=32;i++){
     const x=13+round(a*cos(i*.015-.36)),y=7+round(a*sin(i*.015-.36));
     r(x,y,1,1,j===0?snow:mint)
    }
   }
   flare(14,7,14,'#40fffebf');star(14,7,2,snow);
   flare(49,32,round(6+3*sin(t/309)),'#ff5327bb')
  }
  if(cold){
   for(let i=0;i<16;i++){
    const x=38+(i*71)%240,y=8+(i*33)%78;
    star(i%2?-x:x,y,round(2*sin(i*3+t/413)),mint)
   }
  }
  for(let i=0;i<(storm?336:cold?50:113);i++){
   const f=1+i%3,dx=storm ? .074 : cold ? .005 : .016;
   const x=round(X-(i*113+t*dx*f)%(2*X+8)),y=round((i*43+t*(cold ? .004 : .014)*f)%H);
   r(x,y,storm?2*f:1,1,i%5?'#cbf3ff7d':'#fffefbd8');
   if(storm&&i%3===0)r(x-3,y+1,4,1,'#defaff6a');
   if(storm&&i%7===0){
    r(x+2,y-1,2,2,'#f7ffffac');r(x+6,y-1,8,1,'#dcefff68')
   }
  }
 }
 // Composite at 16 fps regardless of the display refresh rate. In reduced
 // motion mode the caller supplies t=0, so the resting frame stays fixed.
 return function drawFrostCard(c,x,y,w,h,t,kind,data={}){
  if(w<1||h<1||!['listen','falls','beacon','titan','spring','find'].includes(kind))return;
  const tick=floor(max(t||0,0)/64);
  if(!frame)frame=tileCanvas(2*X,H);
  if(frame.kind!==kind||frame.tick!==tick){
   const ctx=frame.getContext('2d');
   ctx.drawImage(still.get(kind)||backdrop(kind),0,0);
   ctx.save();ctx.translate(X,0);motion(tools(ctx),tick*64,kind);ctx.restore();
   frame.kind=kind;frame.tick=tick
  }
  const width=min(2*X,max(116,round(H*w/h)));
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);c.restore()
 }
})();
