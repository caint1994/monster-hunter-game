'use strict';
// The Heart Beneath. Compose layered pixel scenes around a common centre,
// with additional scenery on the wings for short landscape panels.
const drawFenCard=(()=>{
 const {PI,sin,cos,min,max,abs,sqrt,floor,round}=Math,X=264,H=108,turn=PI*2;
 const ink='#0b0b29',navy='#182044',slate='#344073',mist='#8389bf',fog='#bfc8f1',
  violet='#553681',iris='#925bcf',orchid='#df99ff',snow='#ffe6ff',
  berry='#80295e',ruby='#cb4162',coral='#ff6f81',peach='#ffb79b',cream='#fff3bf',
  umber='#4c273f',oak='#9f4937',copper='#dc713e',gold='#ffad37',sun='#ffe464',
  deep='#0b375a',lake='#116685',sky='#259ebe',cyan='#30e1da',ice='#aafff3',
  pine='#113b49',fir='#185656',jade='#138467',mint='#46d98a',lime='#bdff81',white='#ffffff';
 const sides=[-1,1],cool=[navy,lake,sky,cyan,ice],warm=[umber,oak,copper,gold,cream],amethyst=[navy,violet,iris,orchid,snow];
 function tools(c){
  const r=pencil(c);
  function line(k,...pts){
   for(let i=2;i<pts.length;i+=2){
    const x=pts[i-2],y=pts[i-1],u=pts[i]-x,v=pts[i+1]-y,n=max(abs(u),abs(v),1);
    for(let j=0;j<=n;j++)r(x+u*j/n,y+v*j/n,1,1,k)
   }
  }
  function shape(k,...pts){
   const ys=pts.filter((v,i)=>i%2),to=min(H,max(...ys)),cuts=[];
   for(let y=max(0,min(...ys));y<to;y++){
    cuts.length=0;
    for(let i=0;i<pts.length;i+=2){
     const j=(i+2)%pts.length;
     if((y<pts[i+1])!==(y<pts[j+1]))cuts.push(round(pts[i]+(pts[j]-pts[i])*(y-pts[i+1])/(pts[j+1]-pts[i+1])))
    }
    cuts.sort((a,b)=>a-b);
    for(let i=0;i<cuts.length;i+=2)r(cuts[i],y,cuts[i+1]-cuts[i]+1,1,k)
   }
   line(k,...pts,pts[0],pts[1])
  }
  function oval(x,y,a,b,k){
   for(let j=-b;j<=b;j++){
    const half=round(a*sqrt(1-j*j/(b+.18)**2));
    r(x-half,y+j,2*half+1,1,k)
   }
  }
  function ring(x,y,...levels){
   for(let i=0;i<levels.length;i+=2)oval(x,y,levels[i],levels[i],levels[i+1])
  }
  function skybox(y,h,...stops){
   const g=c.createLinearGradient(0,y,0,y+h);
   stops.forEach((k,i)=>g.addColorStop(i/(stops.length-1),k));r(-X,y,2*X,h,g)
  }
  function halo(x,y,a,k,strength='98'){
   const g=c.createRadialGradient(x,y,0,x,y,a);
   g.addColorStop(0,k+strength);g.addColorStop(1,k+'00');r(x-a,y-a,a*2,a*2,g)
  }
  function flare(x,y,a=2,k=cream){
   if(a<=0)return;
   r(x-a,y,2*a+1,1,k);r(x,y-a,1,2*a+1,k);r(x,y,1,1,white)
  }
  function rim(x,y,w,h,body,edge,shade=ink){
   r(x+1,y,w-2,h,shade);r(x,y+1,w,h-2,shade);r(x+1,y+1,w-2,h-2,body);
   r(x+1,y+1,w-3,1,edge);r(x+1,y+2,1,h-4,edge)
  }
  function at(x,y,dir,fn){c.save();c.translate(x,y);c.scale(dir,1);fn();c.restore()}
  return {r,line,shape,oval,ring,skybox,halo,flare,rim,at}
 }
 function rng(n){const f=prng(n*821+135);return limit=>floor(f()*limit)}
 function dust(p,t,k=ice,count=24){
  for(let i=0;i<count;i++){
   const x=(83*i+59)%278-139+round(4*sin(i+t/651)),y=95-(i*27+floor(t/91))%92;
   const f=sin(t/452+i*13);
   if(f>.72){p.halo(x,y,7,k);p.flare(x,y,1,k)}
   else if(f>-.35)p.r(x,y,1,1,k)
  }
 }
 function ripples(p,t,x,y,w,k){
  for(let i=0;i<5;i++){
   const u=round(4*sin(i+t/455)),a=round(w*(.7+.28*cos(t/271+i*2)));
   p.r(x-a+u,y+i*3,a*2,1,k+(i%2?'57':'bc'))
  }
 }
 function water(p,h,k,n){
  p.skybox(h,H-h,...k);
  for(let i=0;i<5*(H-h);i++){
   const y=h+n(H-h);
   p.r(n(X*2)-X,y,1+n(6)+n(8),1,[ice+'49',deep+'85',mist+'54',white+'57'][n(4)])
  }
 }
 function lotus(p,x,y,w,bud=false){
  const {r,line,shape,oval}=p,a=round(w*.28);
  oval(x,y+3,w+2,a+1,ink);oval(x,y+1,w,a+1,fir);oval(x,y,w,a,jade);oval(x-1,y-1,w-2,a-1,mint);
  line(lime,x-w+3,y,x-w+6,y-a+1,x-2,y-a);line(jade,x-1,y,x+2,y-a);
  shape(pine,x-2,y,x+w,y+1,x+w-1,y-2);
  if(bud){
   for(const s of sides){
    shape(berry,x,y-1,x+10*s,y-8,x+3*s,y-6,x,y-12,x-3*s,y-5);
    shape(coral,x,y-2,x+8*s,y-7,x+2*s,y-5,x,y-10,x-2*s,y-5);
    line(cream,x,y-3,x+3*s,y-6,x+6*s,y-6)
   }
   r(x-3,y-4,7,2,gold);r(x-1,y-5,3,2,sun)
  }
 }
 function shard(p,x,y,u,h,w,a){
  const {shape,line}=p;
  shape(ink,x-w,y,x+u-w,y-h+8,x+u,y-h-1,x+u+w,y-h+6,x+w,y);
  shape(a[1],x-w+2,y-1,x+u-w+1,y-h+9,x+u,y-h+1,x+u+w-1,y-h+6,x+w-1,y-2);
  shape(a[2],x-w+2,y-2,x+u-w+1,y-h+9,x+u,y-h+12,x,y-3);
  shape(a[3],x+u-w+1,y-h+8,x+u,y-h+1,x+u+w-1,y-h+6,x+u,y-h+12);
  shape(a[4],x+u-w+1,y-h+8,x+u,y-h+1,x+u,y-h+10);
  line(a[3],x+u-w+1,y-h+10,x-w+2,y-2);line(a[2],x+u+w-1,y-h+8,x+w-1,y-4)
 }
 function framing(p,margin,crystal=false){
  const n=rng(margin);
  for(const s of sides){
   for(let x=margin+8;x<X+23;x+=12+n(19)){
    const h=n(13)+7;
    p.oval(s*x,-2,20,h,ink);
    for(let i=0;i<11;i++){
     const u=s*(x+n(22)-11),v=h+n(21);
     p.r(u,h-4,1,v-h+4,crystal?violet:pine);p.r(u-1,v,2,4,crystal?iris:jade);
     if(!n(3))p.flare(u,v+3,1,crystal?orchid:lime)
    }
   }
   for(let x=margin+5;x<X;x+=9+n(12)){
    for(let i=-1;i<2;i++)shard(p,s*(x+i*5),109,i*8,n(31)+21,3+i*i,crystal&&n(2)?amethyst:cool);
    p.oval(s*x,108,14,5,ink)
   }
  }
 }
 function cap(p,x,y,w,h,k){
  const {oval,shape,r,line}=p;
  shape(ink,x-w+3,y,x-3,y-h,x+2,y-h,x+w-5,y);
  shape(k[1],x-w+6,y-1,x-2,y-h,x+1,y-h,x+w-8,y-1);
  line(k[2],x-w+6,y-2,x-2,y-h+3);
  const v=y-h,b=round(w*.6);
  oval(x,v,w+1,b,ink);oval(x,v,w,b-1,k[2]);oval(x,v+2,w,round(b*.45),k[3]);
  oval(x,v+3,w-1,round(b*.29),k[1]);
  for(let i=-3;i<4;i++){
   const u=x+round(i*w*.23),a=v-b+3+round(i*i*.45);
   r(u,a,2+i%2,2,k[4]);line(k[3],x,v+1,u,v+4)
  }
  p.halo(x,v,w+6,k[2],'70')
 }
 function haven(p,skyTheme,waterAt){
  const {r,oval,halo,line}=p,n=rng(29+skyTheme);
  const skyColours=[['#23114a',violet,'#f28599','#ffdf91'],['#07224c','#0a7588','#46c5bf','#e2ffbf'],
   ['#211142','#644288','#cc6994','#ffb877']][skyTheme];
  p.skybox(0,waterAt,...skyColours);
  const sunX=skyTheme===1?37:-40;
  halo(sunX,28,48,peach);p.ring(sunX,28,12,peach,11,cream);
  for(let i=0;i<105;i++)r(n(2*X)-X,n(25),1,1,snow);
  for(let i=0;i<70;i++)r(n(2*X)-X,18+n(25),8+n(49),1,cream+'36');
  for(let j=0;j<2;j++)for(let x=-X-8;x<X+29;x+=9+n(20)){
   const k=j?deep:'#423b78',h=waterAt-4-j*2-n(j?9:16);
   oval(x,h+17,19,18,k);
   for(let i=0;i<4;i++)oval(x-4+n(15),h+4,8,4+n(7),k);
   if(!n(3)){
    const u=x+n(10);
    r(u,h-18,3,21,k);line(k,u,h-14,x-6,h-23,x-14,h-24);
    for(let i=-2;i<=2;i++){
     const a=u+i*7,b=h-21-n(9);oval(a,b,10,6,k);r(a-4,b,2,9+n(12),k)
    }
   }
   if(n(2))r(x,waterAt-6,2,2,gold)
  }
  water(p,waterAt,[sky,deep,navy,ink],n);
  for(let i=0;i<40;i++)r(sunX-17+n(28),waterAt+n(31),n(11)+2,1,peach+'80');
  for(const s of sides)for(let j=49;j<X;j+=21+n(26))lotus(p,j*s,waterAt+n(91-waterAt)+5,10+n(7),!n(3))
 }
 function windowBack(p){
  const {r,line,shape,rim,ring,oval,at}=p;
  haven(p,0,65);
  for(const s of sides)at(0,0,s,()=>{
   for(let x=65;x<X;x+=54){
    rim(x-15,50,34,17,umber,oak);
    shape(navy,x-20,50,x,37,x+22,50);
    line(copper,x-20,50,x,37,x+22,50);
    for(let i=-1;i<=1;i++)r(x-2+i*10,54,5,6,gold);
    r(x-20,66,41,2,navy)
   }
  });
  oval(0,74,63,7,ink);oval(0,72,61,6,fir);oval(0,70,59,5,jade);
  for(let x=-50;x<=50;x+=25)rim(x-2,64,6,12,umber,copper);
  rim(-55,65,111,7,umber,copper);rim(-38,31,77,35,umber,oak);
  for(let i=0;i<6;i++)r(-36,34+5*i,73,2,oak);
  rim(-34,17,11,14,umber,copper);rim(-36,14,15,5,oak,peach);
  r(-1,7,3,15,ink);ring(0,8,4,ink,3,gold,2,berry);
  for(const s of sides)at(0,0,s,()=>{
   shape(ink,0,10,10,13,27,25,36,29,49,27,45,34,34,39,18,38,0,28);
   shape(berry,0,12,11,16,25,26,37,31,46,29,41,34,34,37,19,36,0,26);
   shape(ruby,0,13,11,16,25,26,38,31,29,30,10,22,0,21);
   line(coral,2,13,10,16,25,26,36,30,46,28);
   line(gold,0,24,22,34,35,36,41,34,46,30);
   for(let j=0;j<3;j++)line(umber,22+j*3,32+j,32+j*2,32+j);
   rim(33,38,5,29,umber,copper);
   r(42,33,1,14,ink);oval(42,48,4,6,berry);oval(42,47,3,5,gold);r(41,43,3,8,sun);
   r(40,54,5,2,ink);r(42,55,1,4,ruby);p.halo(42,48,16,gold);
   rim(10,39,21,24,ink,gold);rim(12,41,17,20,navy,copper);
   line(slate,14,50,21,43);line(slate,15,52,23,44);rim(9,62,23,4,oak,gold);
   r(11,86,19,10,deep);r(10,82,22,2,oak);r(11,94,20,1,copper)
  });
  oval(0,46,9,11,ink);rim(-9,46,19,21,oak,copper);
  r(-7,44,15,9,oak);
  for(let j=-5;j<=5;j+=5)r(j,48,1,17,umber);
  ring(0,42,5,ink,4,gold,3,pine,1,jade);r(4,53,2,3,gold);
  rim(-14,65,29,5,umber,copper);rim(-17,70,35,4,umber,copper);
  rim(-11,17,23,6,berry,coral);ring(0,23,9,ink,8,copper,7,sun,6,pine,5,deep);
  line(mint,-3,20,3,25,0,27,-3,23,3,20);p.flare(0,23,2,cream);
  framing(p,52);
  for(const s of sides){lotus(p,44*s,94,14,true);lotus(p,34*s,102,9)}
 }
 function window(p,t,d){
  const {r,oval,line,ring,halo,flare}=p,blue=d.glow==='blue',k=blue?ice:sun;
  const song=d.notes??(blue?[1,0,1]:[0,1,0]);
  for(let i=0;i<2;i++){
   const x=i?20:-20,active=song.at(-1)===i,lit=song.includes(i),shine=active?k:lit?(blue?sky:gold):lake;
   r(x-6,43,13,17,lit?(blue?lake:oak):navy);
   if(lit&&!blue){
    r(x-6,43,13,16,shine);r(x-6,43,13,7,active?cream:sun);
    halo(x,51,26,sun)
   }
   r(x-6,50,13,2,umber);r(x,43,1,17,umber);
   if(blue){
    for(let j=0;j<8;j++){
     const x1=x+round(2*sin(t/291+j));
     r(x1-7,82+j*2,15,1,active?ice:shine);
     if(active&&j%2)r(x1-3,83+j*2,7,1,white)
    }
    halo(x,90,active?24:15,lit?cyan:sky)
   }else ripples(p,t,x,82,9,lit?gold:sky)
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*9,on=song[i]!==undefined;
   ring(x,75,4,ink,3,on?k:slate,2,on?cream:navy);
   if(on){
    const side=song[i]?1:-1;
    line(umber,x-side,74,x+side,75,x-side,76)
   }
  }
  if(blue){
   const x=(song.at(-1)??1)?20:-20;
   for(let i=0;i<3;i++){
    const a=round((t/125+i*5)%15);
    oval(x,88,a+1,1+round(a*.24),ice+'60');oval(x,88,a,round(a*.24),deep+'94')
   }
   for(let i=0;i<6;i++){
    const y=99-(floor(t/106)+i*4)%24;
    flare(x+round(5*sin(y*.56)),y,1+i%2,ice)
   }
  }else{
   const x=((song.at(-1)??0)?20:-20)+round(4*sin(t/350)),y=50+round(4*cos(t/287));
   for(const s of sides)oval(x+3*s,y-2,3,sin(t/83)>0?3:1,ice+'c7');
   ring(x,y,3,umber,2,sun,1,white);halo(x,y,14,sun)
  }
  dust(p,t,k,20)
 }
 function gardenBack(p){
  haven(p,1,64);
  for(const s of sides){
   cap(p,s*60,79,16,36,s>0?amethyst:cool);
   cap(p,s*43,84,10,24,[navy,berry,ruby,coral,peach]);
   lotus(p,s*34,92,19,true);lotus(p,s*52,99,16)
  }
  framing(p,51);lotus(p,0,87,32)
 }
 function bud(p,t,d){
  const {line,r,shape,ring,halo,flare,at}=p,leaves=d.leaves??[true,true,true],bloom=leaves.every(Boolean);
  ripples(p,t,0,92,22,ice);
  r(-3,57,7,30,pine);r(-2,57,4,29,jade);r(-2,60,1,23,lime);
  for(const s of sides)at(0,0,s,()=>{
   shape(pine,0,85,14,72,24,70,17,83);
   shape(jade,2,83,14,73,23,71,12,81);
   line(mint,3,83,14,74,21,72)
  });
  for(let i=0;i<3;i++){
   const open=leaves[i],s=i-1;
   at(0,54,1,()=>{
    const a=s*(open?1.24:.67),v=open?40:33;
    const pos=(x,y)=>[round(cos(a)*x+sin(a)*y),-round(cos(a)*y-sin(a)*x)];
    const edges=(fn,k,...pts)=>fn(k,...pts.flatMap(pt=>pos(...pt)));
    const hues=open?[fir,jade,mint,lime,cream]:amethyst;
    edges(shape,ink,[0,-8],[-11,13],[-9,24],[0,v+1],[9,24],[11,13]);
    edges(shape,hues[1],[0,-6],[-9,13],[-8,24],[0,v],[8,24],[9,13]);
    edges(shape,hues[2],[0,-3],[-8,14],[-7,24],[0,v-1]);
    edges(line,hues[4],[-8,17],[-7,24],[0,v]);edges(line,hues[3],[0,v-3],[0,2]);
    for(const j of [11,17,23])for(const k of sides)edges(line,hues[3],[0,j-4],[5*k,j]);
    const [x,y]=pos(0,24);
    if(open){halo(x,y,19,lime);flare(x,y,2,white)}
   })
  }
  shape(ink,-11,52,0,33,11,52,9,62,0,67,-9,62);
  shape(bloom?lime:coral,-9,52,0,36,9,52,6,61,0,65,-7,61);
  shape(bloom?mint:ruby,-8,52,0,50,0,64,-7,60);
  shape(cream,0,37,-2,49,6,53);
  halo(0,53,23+round(3*cos(t/357)),bloom?lime:coral);flare(0,54,4,cream);
  for(let i=0;i<3;i++)ring((i-1)*11,76,4,ink,3,leaves[i]?lime:iris,1,leaves[i]?cream:orchid);
  dust(p,t,lime)
 }
 function reedBack(p){
  haven(p,2,61);
  for(const s of sides){
   cap(p,s*38,66,22,s===1?37:43,s>0?cool:amethyst);
   cap(p,s*55,68,14,22,[navy,berry,ruby,coral,peach]);
   for(let i=0;i<3;i++){
    const x=s*(8+5*i),y=14+(i*9+s*3+11)%19;
    shard(p,x,67,s*2,67-y,4,i%2?cool:amethyst);
    p.oval(x+2*s,y+4,4,2,ice);p.oval(x+2*s,y+4,3,1,deep)
   }
  }
  for(let i=0;i<5;i++)p.rim(-X,68+i*9,2*X,9,umber,oak);
  for(let x=-X;x<X;x+=19)p.r(x,79+abs(x)%21,13,1,copper);
  framing(p,54,false);
  p.rim(-57,58,115,9,umber,gold);
  for(const s of sides)p.rim(s*53-4,63,9,29,umber,copper)
 }
 function samples(p,t,d){
  const {r,line,oval,rim,halo,ring,flare}=p;
  for(let i=0;i<3;i++){
   const x=(i-1)*35,y=i===1?36:43,on=(d.checked??7)&(1<<i);
   const a=[cool,amethyst,[pine,fir,jade,mint,lime]][i];
   oval(x,91,16,4,ink);oval(x,74,14,17,ink);oval(x,74,12,15,sky);oval(x,74,11,14,deep);
   rim(x-7,y,15,24,deep,ice);r(x-5,y+5,11,23,deep);
   rim(x-10,y+1,21,6,lake,ice);rim(x-7,y-4,15,7,oak,peach);
   line(ice,x-6,y+9,x-6,61,x-11,68,x-11,78,x-8,83);
   r(x-9,68,2,6,white);r(x+6,65,1,7,cyan);
   if(on){
    oval(x,78,10,10,a[2]);oval(x,71,10,3,a[3]);r(x-7,71,11,1,a[4]);
    for(let j=0;j<4;j++)r(x+round(sin(j+t/350)*5),83-(j*7+floor(t/112))%14,2,2,a[4]);
    if(i===1)for(let j=0;j<32;j++){
     const off=round(2*sin(j*.45+t/417));
     r(x+off,81-j,2,1,j%6?orchid:snow)
    }
    if(i===2)for(const [u,v] of [[-3,81],[0,79],[4,83]])flare(x+u,v,2,cream);
    halo(x,75,25,a[3]);flare(x+5,78,3,white)
   }
   ring(x,92,5,ink,4,on?a[4]:mist,3,navy);
   for(let j=0;j<=i;j++)r(x-i+j*2,91,1,3,on?a[4]:mist)
  }
  dust(p,t,cream,14)
 }
 function colonnade(p,x,y,w,h){
  const {r,rim,line,ring}=p;
  rim(x-w,y-h,w*2+1,h,navy,mist);
  for(let u=x-w+3;u<x+w-1;u+=4)r(u,y-h+7,2,h-13,slate);
  for(const a of [y-h,y-7]){
   rim(x-w-3,a,w*2+7,8,slate,mist);r(x-w-1,a+4,w*2+2,1,copper)
  }
  ring(x,y-h+5,5,ink,4,copper,3,deep,1,cyan);
  line(pine,x-w-2,y-h+7,x-w+5,y-h+14,x+w,y-h+10,x+w-1,y-h+24);
  for(let i=0;i<4;i++)r(x-w+3+i*4,y-h+10+i%2*3,3,5+i*2,i%2?jade:fir)
 }
 function ruins(p,h){
  const n=rng(h),{r,shape,oval,line}=p;
  p.skybox(0,h,navy,'#266398','#4ac3b9','#f7ffca');
  p.halo(0,h-5,59,ice);
  for(let x=-X;x<X;x+=18+n(25)){
   if(abs(x)<24)continue;
   const y=h-n(19)-9,k=abs(x)<50?lake:deep;
   r(x-9,y,18,h-y,k);r(x-12,y,24,4,k);r(x-6,y-4,10,4,k);
   line(k,x,y,x+6,y-10,x+4,y-13)
  }
  for(let x=-X;x<X;x+=13)oval(x,h+1,n(10)+13,n(6)+2,deep);
  water(p,h,[cyan,sky,lake,deep,navy],n);
  for(let x=-X;x<X;x+=24)if(abs(x)>59)colonnade(p,x,h+17+n(19),8,40+n(42));
  for(const s of sides)for(const [x,y,w,a] of [[31,h+11,5,36],[54,h+23,9,64]])colonnade(p,x*s,y,w,a);
  shape(ink,-25,h,-21,h-23,-13,h-31,11,h-31,20,h-23,25,h);
  shape(deep,-23,h,-19,h-22,-11,h-29,9,h-29,18,h-22,23,h);
  for(const s of sides)p.rim(s*18-4,h-25,9,27,slate,mist);
  p.rim(-24,h-27,49,6,slate,mist);p.ring(0,h-26,7,ink,6,copper,4,deep,2,cyan);
  p.rim(-12,h-21,25,20,pine,lake);
  for(let i=-8;i<=8;i+=4)r(i,h-19,2,17,navy)
 }
 function causewayBack(p){
  ruins(p,39);
  const {line,r,shape,rim}=p;
  for(let i=0;i<7;i++){
   const y=[39,44,50,58,69,83,99,122][i],w=14+round((y-39)*.64),h=4+round((y-39)*.24);
   const gap=i===3?6:i===4?3:0;
   for(const s of sides)p.at(0,0,s,()=>{
    shape(ink,gap,y,w,y,w+round(h*.5),y+h,gap,y+h+2);
    shape(slate,gap+1,y+1,w-1,y+1,w+round(h*.5)-1,y+h-1,gap+1,y+h-1);
    line(mist,gap+1,y+1,w-1,y+1,w+round(h*.5)-1,y+h-1);
    line(navy,w-4,y+2,w-7,y+3,w-5,y+6);
    line(lake,w-6,y+1,w-6+round(h*.5),y+h-1)
   });
   if(i===4)r(-6,y+1,8,3,deep)
  }
  framing(p,55)
 }
 function causeway(p,t,d){
  const {r,rim,line,shape,halo,flare}=p,v=d.level??1,y=95-v*16;
  r(-X,y,2*X,H-y,'#106aacbf');r(-X,y,2*X,3,cyan);r(-X,y,2*X,1,ice);
  for(let i=0;i<78;i++){
   const x=(i*53+floor(t/83))%242-121;
   r(x,y+2+i*7%(H-y-1),3+i%11,1,i%4?ice+'81':cyan)
  }
  for(const s of sides)p.at(0,0,s,()=>{
   rim(39,17,16,88,navy,mist);rim(36,13,22,9,deep,mist);
   for(let i=0;i<=4;i++){
    const a=95-i*16;
    rim(41,a-5,12,10,i===v?(i===1?mint:cyan):slate,i===1?sun:mist);
    if(i===1)r(43,a-1,8,2,white)
   }
   shape(ink,24,79,38,71,38,87);shape(gold,27,79,36,74,36,84);line(cream,28,79,36,74);
   if(v===1){flare(47,y,3,cream);halo(47,y,22,mint)}
  });
  if(v===1)for(let i=0;i<5;i++){
   const a=76-(i*8+floor(t/72))%41;
   flare(round(3*sin(a*.3)),a,1+i%2,sun)
  }
  if(v<=1){
   line(navy,8,46,8,53,12,58,11,64,16,69,16,76);
   for(const [x,b] of [[-4,49],[2,55],[-5,63]]){
    p.oval(x,b,2,1,ink);r(x-2,b-2,1,1,ink);r(x,b-2,1,1,ink);r(x+2,b-2,1,1,ink)
   }
  }
  dust(p,t,ice,16)
 }
 // A glazed stone relief. The seed sits between Scorpionyx's right pincers.
 function mosaicBack(p){
  const {r,ring,rim,line,oval,shape,at}=p,n=rng(79);
  p.skybox(0,H,deep,slate,navy);
  for(let i=0;i<10;i++)for(let x=-X-11+i%2*12;x<X;x+=24){
   rim(x,11*i,24,11,n(2)?navy:slate,slate);
   for(let j=0;j<5;j++)r(x+3+n(16),11*i+3+n(6),2,1,lake)
  }
  for(const s of sides)colonnade(p,64*s,112,7,118);
  rim(-55,6,111,97,navy,copper);
  ring(0,54,46,ink,45,oak,44,gold,42,navy,39,lake,37,deep,33,navy,31,deep);
  for(let i=0;i<36;i++){
   const a=i*turn/36,x=round(sin(a)*41),y=54+round(cos(a)*41);
   r(x-1,y-1,3,3,i%2?copper:cyan);
   line(lake,round(13*sin(a)),54+round(13*cos(a)),round(36*sin(a)),54+round(36*cos(a)))
  }
  for(let i=0;i<9;i++){
   const a=i*.4,x=round(18*sin(a)),y=72+round(16*cos(a));
   ring(x,y,6,ink,5,violet,4,iris,2,orchid);r(x-4,y-1,8,2,violet)
  }
  shape(ink,13,71,14,60,10,55,20,58,23,65,19,71);
  shape(gold,16,70,16,60,13,57,20,61,21,65,19,70);
  for(const s of sides)at(0,0,s,()=>{
   for(let i=0;i<3;i++){
    const x=22+i*4,y=63+i*5;
    shape(ink,6,52+i*6,x,y-6,x+3,y+6,x,y+3,x-2,y-2,7,56+i*6);
    line(orchid,8,54+i*6,x-1,y-5,x+2,y+3)
   }
   ring(18,48,7,ink,6,iris,4,violet,2,orchid);ring(24,51,6,ink,5,iris,3,violet);
   shape(ink,21,49,16,42,18,33,27,27,25,36,28,40,34,37,36,29,32,23,40,26,45,35,43,46,35,51,26,54);
   shape(copper,22,48,18,41,20,34,25,30,23,37,28,43,36,38,38,29,35,25,40,29,43,35,41,45,34,50,27,52);
   line(sun,21,45,20,38,22,34);line(gold,30,44,38,39,40,33,39,28);line(cream,30,49,38,45,41,40)
  });
  for(let j=0;j<4;j++){
   const w=10-j,y=54+j*6;
   oval(0,y,w+2,6,ink);oval(0,y,w+1,5,iris);oval(0,y+1,w,4,violet);
   r(-4,y-2,9,2,orchid)
  }
  shape(ink,-16,28,-7,35,0,31,7,35,16,28,12,47,7,55,0,50,-7,55,-12,47);
  shape(iris,-14,32,-7,38,0,33,7,38,14,32,10,46,7,51,0,47,-7,51,-10,46);
  shape(navy,-12,36,0,41,12,36,9,46,0,48,-9,46);
  for(const s of sides)shape(lime,3*s,43,10*s,39,8*s,44);
  ring(30,33,6,ink,5,jade,4,mint,2,lime,1,cream);
  for(let i=-52;i<54;i+=6)r(i,10,1,89,ink+'3d');
  for(let y=11;y<99;y+=6)r(-53,y,107,1,ink+'3d');
  framing(p,57,true)
 }
 function mosaic(p,t,d){
  const {rim,ring,line,shape,halo,flare}=p;
  const pieces=d.pieces??[true,true,true];
  for(let i=0;i<3;i++){
   const x=35*(i-1);
   if(!pieces[i]){
    rim(x-17,10,35,89,navy,slate);
    for(let j=0;j<7;j++)line(slate,x-14,16+12*j,x-2,21+12*j,x+10,16+12*j);
    shape(ink,x,34,x+11,53,x,72,x-11,53);line(mist,x-10,53,x,36,x+10,53);
    for(let j=0;j<=i;j++)ring(x+5*j-i*2,54,2,iris,1,orchid)
   }else{
    halo(x,89,15,cyan);flare(x,89,2,ice)
   }
  }
  if(pieces[2]){halo(30,33,15+round(3*sin(t/284)),lime);flare(30,33,3,white)}
  dust(p,t,gold,16)
 }
 function streamBack(p){
  ruins(p,35);
  const {r,shape,line}=p;
  for(const s of sides)p.at(0,0,s,()=>{
   shape(pine,0,108,34,91,88,82,123,51,X,43,X,108);
   for(let x=23;x<X;x+=11){
    const y=max(53,107-round(x*.4));
    line(fir,x,y,x+7,y-3,x+19,y);r(x-4,y+1,9,1,jade)
   }
   lotus(p,41,98,13,true);lotus(p,59,93,11)
  });
  framing(p,69)
 }
 function stream(p,t,d){
  const {r,oval,ring,halo,line,flare}=p;
  for(let i=0;i<46;i++){
   const x=(floor(t/37)+i*83)%238-119,y=40+i*13%48;
   r(x,y+round(2*sin(x/18+i)),6+i%11,1,ice+'7a')
  }
  for(let i=0;i<5;i++){
   const x=(i-2)*26,y=[70,55,69,58,73][i],toxic=i===2;
   oval(x,y+7,13,6,ink);oval(x,y+6,12,5,toxic?violet:slate);
   oval(x,y,13,7,ink);oval(x,y,12,6,toxic?iris:mist);
   oval(x,y+1,11,5,toxic?violet:slate);
   line(toxic?orchid:fog,x-10,y-1,x-4,y-4,x+4,y-4,x+10,y-1);
   ripples(p,t+i*391,x,y+10,11,toxic?orchid:ice);
   if(toxic){
    for(const s of sides){line(ink,x+s*6,y-3,x-6*s,y+5);line(coral,x+s*6,y-4,x-6*s,y+4)}
    halo(x,y,21,orchid);
    for(let j=0;j<5;j++){
     const h=(floor(t/78)+j*6)%29,u=x+round(6*sin(j+h*.33));
     ring(u,y-h-4,2,violet,1,orchid)
    }
   }else if((d.pad??4)===i){
    const k=d.glow==='blue'?ice:sun,a=y-15+round(3*sin(t/457));
    halo(x,a,25,k);ring(x,a,7,ink,6,k,4,cream,2,white);
    flare(x,a,8,white);r(x-4,y,9,2,k)
   }
  }
 }
 function grotto(p){
  const {r,oval,line,rim,halo}=p,n=rng(50);
  p.skybox(0,H,ink,'#311459',iris,'#8548a0',navy);
  for(let x=-X;x<X;x+=6+n(14)){
   const y=15+n(35);
   p.shape(violet,x-10,0,x+3,0,x+6,y-10,x,y);
   shard(p,x,86,n(19)-9,20+n(39),6,n(3)?amethyst:cool)
  }
  water(p,79,[iris,violet,navy,ink],n);
  for(let j=0;j<7;j++){
   const y=76+round(j*j*.9),a=33+j*6;
   rim(-a,y,2*a+1,4+j,navy,violet);r(-a+4,y+1,a*2-8,1,iris)
  }
  for(const s of sides)for(let x=60;x<X;x+=n(20)+13){
   const v=85+n(11);
   shard(p,s*x,v,s*11,52+n(36),8,n(3)?amethyst:cool);
   halo(s*x,v-34,19,orchid,'50')
  }
  for(let i=0;i<54;i++)p.flare(n(2*X)-X,n(71),1,snow);
  oval(0,54,57,57,navy+'c3');halo(0,54,60,iris);
  framing(p,61,true)
 }
 function prismBack(p){
  grotto(p);
  const {ring,line,r}=p;
  ring(0,53,48,ink,46,violet,45,iris,44,navy,42,deep,38,navy,33,ink);
  for(let i=0;i<48;i++){
   const a=turn*i/48,pt=k=>[round(k*sin(a)),53+round(k*cos(a))];
   line(i%3?slate:mist,...pt(i%3?39:35),...pt(42));
   if(!(i%6))ring(...pt(38),3,ink,2,iris,1,snow)
  }
  for(const s of sides){
   ring(53*s,53,11,ink,10,copper,9,gold,8,navy,5,lake,3,sky);
   ring(0,11+84*(s>0),7,ink,6,mist,5,navy,3,violet);
   for(let i=-1;i<=1;i++)r(53*s+i*5,41,1,3,slate)
  }
 }
 function prism(p,t,d){
  const {line,ring,shape,halo,flare}=p,blue=d.glow==='blue';
  const target=blue?3:1,dir=d.dir??target,lit=dir===target;
  const [x,y]=[[0,-1],[1,0],[0,1],[-1,0]][dir],k=blue?ice:sun;
  const end=(i,j=0)=>[x*i-j*y,53+y*i+j*x],a=x?52:43,goalX=blue?-53:53;
  halo(goalX,53,23,k);ring(goalX,53,7,k,6,navy,3,k,1,cream);
  if(!blue)for(let i=0;i<8;i++){
   const j=i*turn/8+t/1500;
   flare(goalX+round(10*cos(j)),53+round(17*sin(j)),1+i%2,k)
  }
  if(lit)halo(goalX,53,29,k,'c0');
  for(let j=-3;j<=3;j++)line(!j?white:abs(j)===1?k:k+'60',...end(0,j),...end(a,j));
  for(let i=0;i<3;i++)flare(...end(16+(i*12+floor(t/61))%(a-16)),2,white);
  ring(0,53,25,ink,23,iris,22,violet,20,navy);
  shape(ink,...end(30),...end(-5,18),...end(-21),...end(-5,-18));
  shape(iris,...end(27),...end(-5,16),...end(-18),...end(-5,-16));
  shape(orchid,...end(27),...end(3),...end(-5,-16));
  shape(snow,...end(20),...end(3),...end(-2,-10));
  shape(violet,...end(-18),...end(3),...end(-5,16));
  line(snow,...end(-5,16),...end(27),...end(-5,-16),...end(-18));
  ring(0,53,6,ink,5,copper,4,k,2,white);halo(0,53,12,k);
  flare(...end(27),3,k);dust(p,t,orchid,18)
 }
 function heartBack(p){
  grotto(p);
  const {shape,r,line,ring,at}=p;
  // Ridged citrine claw with a smaller moving finger on the left.
  for(const s of sides)at(0,s>0?0:8,s,()=>{
   shape(ink,6,90,25,74,31,59,30,38,23,22,9,9,29,13,42,24,54,45,53,60,44,79,32,92,19,98,4,102,-5,94);
   shape(oak,7,92,26,75,33,60,32,37,23,19,15,12,28,15,41,26,52,45,51,60,43,77,30,90,8,100,0,95);
   shape(copper,15,93,31,72,37,49,33,34,25,20,37,27,49,45,48,58,36,79,29,84);
   shape(gold,31,17,42,27,51,45,49,49,41,32,27,21);
   line(cream,16,12,28,15,41,26,51,44);line(gold,19,16,28,28,34,39,34,56,29,70,15,87);
   line(umber,35,25,34,31,42,40,47,53,43,65,37,70,29,84,14,90);
   for(let i=0;i<5;i++){
    const x=[31,32,32,29,23][i],y=32+i*10;
    shape(ink,x+3,y-5,x-6,y,x+4,y+6);
    shape(gold,x+2,y-3,x-4,y,x+3,y+4);
    r(x-1,y-1,3,2,sun)
   }
   line(sun,24,23,30,38,31,60,24,75);
   for(let i=0;i<4;i++){
    const x=[39,45,43,36][i],y=31+i*13;
    ring(x,y,4,umber,3,copper,2,gold,1,cream)
   }
  });
  for(const s of sides)at(0,0,s,()=>{
   line(mint,0,55,13,58,23,54,37,60,44,52,52,52,60,38,73,31);
   line(ice,22,54,34,48,42,35,56,33,64,18);
   line(lime,11,62,24,73,38,74,46,67,57,74,72,69);
   line(cyan,20,71,28,82,57,90,70,88)
  })
 }
 function heart(p,t,d){
  const {line,shape,ring,halo,flare,r}=p,notes=d.notes??[0,1,1,0];
  const a=sin(t/183),f=round(2*max(0,a)),key=d.glow==='blue'?ice:sun;
  const k=notes.length===4?lime:key;
  for(const s of sides){
   const x=(floor(t/52)%49+16)*s,v=[57,49,75][floor(t/2580)%3];
   flare(x,v+round(4*sin(x/6)),2,k)
  }
  halo(0,51,37+f*4,k);
  p.at(0,-f,1,()=>{
   shape(ink,0,23,14,37,19,52,17,64,8,74,-5,77,-16,69,-20,53,-12,37);
   shape(ice,0,26,13,39,17,52,15,64,7,72,-5,75,-14,67,-18,53,-11,38);
   shape(jade,0,28,12,41,15,53,12,63,6,70,-5,73,-12,66,-16,53,-10,38);
   shape(mint,0,29,9,43,-7,54,-12,46);
   shape(cyan,10,44,14,55,6,70,-6,72,4,60);
   shape(ice,-7,54,9,43,4,60,-5,66);
   line(white,-13,44,-17,54,-13,64,-6,71);line(lime,1,42,-2,51,2,58,1,70);
   line(lime,0,60,-5,64,-8,61);line(cream,1,51,10,47,8,39);
   ring(0,54,7,fir,6,mint,5,k,3,cream,1,white);halo(0,54,15+f*3,k);
   flare(-10,42,3,white);flare(10,63,2,white)
  });
  for(let i=0;i<4;i++){
   const x=i*16-24,v=notes[i],y=v?84:92;
   if(i&&v!==undefined)line(k,x-16,notes[i-1]?84:92,x,y);
   ring(x,y,6,ink,5,v===undefined?slate:k,4,navy);
   if(v!==undefined){
    const s=v?-1:1;line(k,x-2,y-s,x,y+s,x+2,y-s);r(x,y,1,1,white)
   }
  }
  dust(p,t,lime,16)
 }
 function petal(p,x,y,angle,length,w,k){
  const {shape,line}=p,point=(a,b)=>[x+round(sin(angle)*a+cos(angle)*b),y-round(cos(angle)*a-sin(angle)*b)];
  const piece=(fn,colour,...pairs)=>fn(colour,...pairs.flatMap(v=>point(...v)));
  const mid=length*.58,tip=length*.85;
  piece(shape,ink,[0,0],[mid,-w],[tip,-w*.66],[length,0],[tip,w*.66],[mid,w]);
  piece(shape,k[1],[2,0],[mid,1-w],[tip,2-w*.66],[length-2,0],[tip,w*.66-1],[mid,w-1]);
  piece(shape,k[2],[4,0],[mid,1-w],[tip,2-w*.66],[mid,2]);
  piece(shape,k[3],[mid,2],[tip,2-w*.66],[length-2,0],[tip,w*.66-1]);
  piece(shape,k[4],[mid,1],[tip,1-w*.66],[length-2,0]);
  piece(line,k[4],[2,0],[mid,2],[tip,0]);
  piece(line,k[3],[mid,1-w],[tip,1-w*.66],[length-2,0]);
  piece(line,k[2],[mid,2],[tip,w*.66-1]);
  piece(line,k[3],[4,0],[mid,w-1],[tip,w*.66-1])
 }
 function dropBack(p){
  p.skybox(0,H,navy,deep,lake,slate,navy);
  p.halo(0,43,53,sky);
  water(p,77,[lake,deep,ink],rng(42));
  for(const s of sides)for(let i=0;i<4;i++)shard(p,s*(37+i*9),95,s*6,27+(i*19)%51,6,i%2?cool:amethyst);
  framing(p,44,true);
  for(const s of sides)lotus(p,s*29,96,17,s===1)
 }
 function drop(p,t){
  const {halo,flare,oval,line}=p;
  oval(0,88,17,3,lake);ripples(p,t,0,86,22,ice);
  const y=77+round(3*sin(t/427));
  halo(0,48,51,cyan);petal(p,-15,y,.42,74,23,[navy,violet,sky,cyan,ice]);
  line(ice,-7,y-18,-11,y-35,-17,y-39);
  line(ice,0,y-32,-1,y-43,-7,y-50);
  line(cyan,-8,y-15,7,y-23,14,y-25);line(cyan,0,y-30,11,y-32,21,y-41);
  for(const [x,v,a] of [[-16,-27,3],[16,-34,2],[3,-51,3],[15,-66,2]])flare(x,y+v,a,white);
  for(let i=0;i<13;i++){
   const x=round(31*sin(i*.47+t/682)),v=54+round(8*cos(i*.47+t/682))-round(i*2.6);
   if(x<0||v>37)flare(x,v,1+i%2,cream)
  }
  dust(p,t,ice,32)
 }
 function beaconBack(p){
  const n=rng(27),{r,shape,line,oval}=p;
  p.skybox(0,60,navy,violet,coral,'#ffca84');
  for(let i=0;i<123;i++)p.flare(n(X*2)-X,n(39),1,n(2)?snow:fog);
  p.ring(-33,29,14,peach,13,cream);
  for(let i=0;i<52;i++)r(n(2*X)-X,26+n(28),9+n(27),1,cream+'62');
  for(let x=-X;x<X;x+=11+n(8)){
   oval(x,59,13,6+n(4),violet);
   const a=3+n(9);
   r(x-5,57-a,11,a+1,navy);shape(navy,x-7,57-a,x-2,53-a,x+3,53-a,x+6,57-a);
   for(let j=0;j<3;j++)r(x-4+j*3,59-a,1,2,n(2)?sun:coral)
  }
  water(p,59,[violet,slate,deep,ink],n);
  for(const x of [-33,44])for(let i=0;i<29;i++)r(x-6+n(6),59+n(31),3+n(11),1,peach+'96');
  shape(ink,30,58,36,51,50,53,57,58);
  shape(ink,33,54,37,24,47,24,52,54);
  shape(cream,35,52,38,25,46,25,49,52);
  shape(ruby,37,36,47,31,48,37,36,43);line(peach,46,27,48,51);
  p.rim(35,12,15,13,berry,gold);r(38,14,9,8,umber);r(41,14,3,8,oak);
  shape(ink,32,13,42,4,52,13);shape(coral,35,12,42,6,49,12);
  p.rim(32,23,21,5,berry,gold);r(41,45,3,7,navy);
  framing(p,54);lotus(p,-14,95,32)
  // Bake all 24 petals. The lighthouse in the centre repeats the ferry call.
  for(let i=0;i<8;i++)petal(p,-12,54,i*turn/8,43,11,i%2?amethyst:cool);
  for(let i=0;i<8;i++)petal(p,-12,54,(i+.5)*turn/8,27,8,[pine,jade,mint,lime,ice]);
  for(let i=0;i<8;i++)petal(p,-12,54,i*turn/8,17,5,warm);
  p.ring(-12,54,11,ink,10,copper,8,sun,7,navy);
  r(-14,54,5,6,cream);r(-14,55,5,2,coral);r(-16,53,9,1,oak);r(-14,50,5,3,gold);
  shape(coral,-15,50,-12,47,-9,50)
 }
 function bloom(p,t){
  const {r,shape,halo,flare}=p;
  const signal=floor(t/510)%12;
  if(signal===0||signal===3||signal===5||signal===7){
   r(38,14,9,8,sun);r(41,14,3,8,cream);
   shape('#fff8b85a',39,17,-25,47,-7,52,39,19);halo(42,18,22,sun);flare(42,18,4,cream);
   halo(-12,51,18,sun);flare(-12,51,3,white);ripples(p,t,44,59,8,sun)
  }
  for(let i=0;i<8;i++){
   const a=turn*i/8;
   flare(-12+round(39*sin(a)),54-round(39*cos(a)),2+round(sin(t/219+i)),white)
  }
  dust(p,t,sun,33)
 }
 function restBack(p){
  haven(p,1,61);framing(p,57);
  for(let j=0;j<4;j++)p.rim(-X,74+9*j,X*2,9,umber,copper);
  const {r,shape,oval,ring,rim,line,halo}=p;
  oval(0,90,47,6,ink+'a0');
  for(const s of sides)p.at(0,0,s,()=>{
   shard(p,22,78,11,38,7,amethyst);shard(p,33,80,12,27,7,cool);
   rim(14,69,33,20,jade,mint);rim(12,65,37,6,deep,ice);
   r(28,72,4,12,white);r(24,76,12,4,white)
  });
  ring(0,68,22,ink,20,lake,18,sky);oval(0,72,17,14,jade);oval(-4,68,9,5,mint);
  rim(-11,38,23,20,deep,ice);rim(-15,34,31,7,lake,ice);rim(-11,25,23,11,oak,gold);
  r(-9,42,18,14,lake);r(-7,47,14,9,cyan);r(-7,48,13,1,ice);
  line(white,-9,50,-15,57,-18,66,-17,72);
  shape(ink,0,78,-12,65,-7,60,0,64,7,60,12,65);
  shape(coral,0,76,-10,65,-7,62,0,66,7,62,10,65);
  halo(0,68,19,coral);p.flare(-6,65,2,cream)
 }
 function rest(p,t){
  for(let i=0;i<7;i++){
   const a=(floor(t/149)+i*3)%21;
   p.flare(round(4*sin(a+i)),22-a,1+i%2,ice)
  }
  dust(p,t,lime,14)
 }
 const scenes={
  window:[windowBack,window],bud:[gardenBack,bud],reed:[reedBack,samples],
  flood:[causewayBack,causeway],mural:[mosaicBack,mosaic],current:[streamBack,stream],
  prism:[prismBack,prism],heart:[heartBack,heart],
  drop:[dropBack,drop],bloom:[beaconBack,bloom],rest:[restBack,rest]
 };
 const backdrops=new Map();
 let frame,previous;
 return (ctx,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const [back,live]=scenes[kind],tick=floor(max(0,t||0)/85);
  const key=[kind,tick,d.glow,d.notes?.join('')??'-',d.leaves?.join(''),d.checked,d.level,d.pieces?.join(''),d.pad,d.dir].join('/');
  if(!backdrops.has(kind)){
   const cv=tileCanvas(2*X,H),c=cv.getContext('2d');
   c.translate(X,0);back(tools(c));backdrops.set(kind,cv)
  }
  if(!frame)frame=tileCanvas(2*X,H);
  if(previous!==key){
   const c=frame.getContext('2d');
   c.drawImage(backdrops.get(kind),0,0);
   c.save();c.translate(X,0);c.imageSmoothingEnabled=false;
   live(tools(c),tick*85,d);c.restore();previous=key
  }
  const width=min(X*2,max(140,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);
  ctx.restore()
 }
})();
