'use strict';
// The Wellspring. Keep the playable part of every scene inside the central
// 144 pixels. One painted backdrop and one moving layer serve all eight cards.
const drawLetterArt=(()=>{
 const H=112,X=352,{sin,cos,round,floor,abs,max,min,PI}=Math,sides=[-1,1];
 const ink='#0e1232',night='#20224e',iris='#443983',violet='#7664b1',lilac='#c2b4f6',sky='#bccdf8',
  abyss='#112e5e',blue='#215b8c',bay='#0f7093',teal='#128f93',jade='#26cead',mint='#8dfbca',frost='#caffff',
  plum='#501e40',wine='#8e2541',red='#db3342',peony='#ee6681',rose='#ffa4b6',shell='#ffdad5',
  oak='#652d3c',rust='#a7482b',copper='#d87437',brass='#ffa846',gold='#ffd66b',lemon='#fff2a3',cream='#fffce3';
 const seed=i=>{const rand=prng(54523+i*37);return a=>floor(rand()*a)};
 function blossom(p,x,y,k,s=1){
  for(let i=0;i<5;i++)p.oval(x+round(1.6*s*sin(i*PI*.4)),y-round(1.6*s*cos(i*PI*.4)),s,s,k);
  p.ring(x,y,s,peony,0,lemon)
 }
 // Reuse the little bunches across the canopy instead of redrawing thousands
 // of petal outlines on a phone each time a letter opens.
 const sprays=[];
 function canopy(p,n,x,y){
  const variant=n(8);
  if(!sprays[variant]){
   const cv=tileCanvas(21,23),brush=skyPixels(cv.getContext('2d'),23),pick=seed(variant);
   brush.oval(10,14,8,5,plum);brush.oval(10,12,8,4,wine);brush.oval(10,10,8,4,peony);
   for(let z=0;z<3;z++)blossom(brush,4+pick(12),6+pick(6),z===1?shell:rose);
   sprays[variant]=cv
  }
  p.c.drawImage(sprays[variant],x-10,y-10)
 }
 function lamp(p,x,y,s,on,col=gold){
  const {r,oval,line,glow}=p;
  r(x-2,y+s,5,3,ink);r(x,y+s+3,1,5,on?brass:violet);
  oval(x,y,s+2,s+1,ink);oval(x,y,s,s,on?(col===gold?red:teal):iris);
  oval(x-1,y,s-1,s-1,on?col:violet);oval(x-2,y,max(1,s-4),s-2,on?cream:lilac);
  for(const m of sides){
   line(ink+'66',x-s,y+2*m,x+s,y+2*m);
   r(x-s+1,y+s*m-1,2*s-1,3,ink);r(x-s+2,y+s*m-1,2*s-3,1,on?gold:violet)
  }
  if(on)glow(x,y,s*4,col,'76')
 }
 function cord(p,x,y,u,v,h){
  const {r}=p,n=abs(u-x);
  for(let i=0;i<=n;i++){
   const t=i/n,l=x+(u-x)*t,b=y+(v-y)*t+h*sin(PI*t);
   r(l,b-1,1,4,ink);r(l,b,1,2,i%4===1?rust:brass);if(i%4!==0)r(l,b,1,1,lemon)
  }
 }
 function water(p,y,col=blue){
  const {c,r,fade}=p,n=seed(y);
  for(let v=y;v<H;v++)c.drawImage(c.canvas,0,max(0,y-2-(v-y)),X*2,1,-X+n(7)-3,v,X*2,1);
  r(-X,y,2*X,H-y,fade(y,H-y,col+'7d',teal+'bd',abyss+'ef',night));
  for(let j=0;j<680;j++)r(n(2*X)-X,y+n(H-y),2+n(17),1,(n(3)?mint:ink)+'45')
 }
 function horizon(p,nr,home){
  const {r,ring,oval,poly,line,shine,fade,glow}=p,n=seed(301+nr),dawn=nr===5;
  const x=[-17,0,-16,14,-25,5,37][nr],y=dawn?38:23,R=dawn?23:15;
  const warm=dawn||home;
  r(-X,0,2*X,H,dawn?fade(0,58,iris,'#cb709e',rose,'#ffe7a3',lemon):
   fade(0,60,ink,iris,warm?'#9571bc':blue,warm?rose:jade,warm?lemon:frost));
  for(let j=0;j<(dawn?40:370);j++){
   const u=n(2*X)-X,v=n(42);
   if(j%21)r(u,v,1,1,j%2?cream:sky);else shine(u,v,2,cream)
  }
  glow(x,y,64,warm?gold:mint,'d0');ring(x,y,R+1,dawn?gold:sky,R,cream);
  for(let j=0;j<12;j++)oval(x-9+n(18),y-9+n(18),n(4),n(3),warm?gold+'48':mint+'52');
  for(let i=0;i<55;i++){
   const u=n(2*X)-X,v=n(33)+14;
   for(let j=0;j<5;j++)r(u+n(20),v+n(5),n(35)+2,1,cream+(dawn?'57':'34'))
  }
  for(let i=0;i<2;i++)for(let u=-X;u<X;u++){
   const h=round(44+i*7+5*sin(u*.07+nr+i)+3*cos(u*.14-i)+sin(u*.42))-n(i+1);
   r(u,h,1,62-h,i?night:iris);if(!i)r(u,h,1,1,warm?rose:sky)
  }
  for(let i=-10;i<=10;i++){
   const u=i*33+n(14)-5,a=35+n(16);
   r(u-4,a,9,57-a,night);r(u-2,a+1,2,5,warm?gold:mint);r(u+1,a+1,2,5,warm?gold:mint);
   poly(night,u-7,a,u,a-6,u+7,a);line(lilac,u-7,a,u,a-6);
   if(i%3===0){r(u,a-10,1,6,ink);shine(u,a-11,2,lemon)}
   for(let j=0;j<7;j++)r(u-7+n(28),51+n(6),2,2,n(3)?brass:lemon)
  }
  r(-X,56,X*2,3,fade(56,3,iris+'00',warm?rose:jade));
  water(p,59,warm?iris:bay);
  for(let j=0;j<68;j++)r(x+n(33)-18,59+n(51),3+n(10),1,(warm?gold:frost)+'a1');
  for(const m of sides)for(let j=0;j<5;j++){
   const u=m*(85+j*63),b=66+n(21);
   oval(u,b,27,7,night);oval(u,b-3,26,6,teal);
   for(let i=0;i<15;i++)oval(u-21+n(41),b-4-n(6),6,3,[blue,jade,abyss][n(3)]);
   poly(ink,u-8,b,u+9,b,u+m*6,b-14,u+m*18,20,u+m*33,-3,u,-3,u+1,b-23);
   line(violet,u-m*2,b-4,u+m*6,25,u+m*14,3);
   for(let k=0;k<3;k++){
    const a=u-m*n(36),v=n(32)-6;
    for(let l=0;l<3;l++)line(ink,u+m*5,b-31+l,a,v+l);
    for(let f=0;f<20;f++)canopy(p,n,a+n(34)-17,v+n(19)-9)
   }
   if(j<3){
    line(ink,u-m*19,13,u-m*19,43);
    lamp(p,u-m*19,43,4,true,warm?gold:mint)
   }
   for(let f=0;f<9;f++){
    const dx=m*(67+j*66+n(56)),dy=84+n(32);
    oval(dx,dy+1,10,4,ink);oval(dx,dy,10,3,teal);line(mint,dx-6,dy-2,dx+6,dy-2);
    if(f%2)blossom(p,dx,dy-4,f%3?rose:cream,2)
   }
  }
 }
 function petals(p,t){
  for(let i=0;i<36;i++){
   const x=(41*i+7*t)%384-192+6*sin(i+t),y=(i*51+t*(6+i%9))%116-2;
   p.r(x,y,2,2,peony);p.r(x+sin(i+t),y-1,2,2,shell)
  }
 }
 function swell(p,t){
  for(let i=0;i<65;i++){
   const x=i*131%460-230,y=61+i*37%52;
   p.r(x+4*cos(i+t*1.75),y,3+i%9,1,(i%2?mint:cream)+'ad');
   if(i%4===0)p.shine(x,y,round(3*sin(i+t*3)),frost)
  }
 }
 function wake(p,x,y,t,k=mint){
  for(let j=0;j<2;j++){
   const z=(t*.58+j*.5)%1,w=round(17+z*26),h=round(2+z*6);
   for(const m of sides)p.line(k+(z>.65?'75':'cf'),x+m*9,y-h,x+m*w,y-1,x+m*(w-2),y+2,x+m*8,y+h)
  }
 }
 function deck(p,y){
  const {r,line,fade}=p;
  r(-X,y-2,2*X,2,ink);r(-X,y,2*X,H-y,fade(y,H-y,brass,rust,oak));
  for(let j=0;y<H;j++,y+=9){
   r(-X,y,2*X,1,ink);r(-X,y+1,2*X,1,brass);
   for(let i=-8;i<8;i++){
    const x=i*(33+4*j)+13;
    line(oak,x,y,x+i*4,y+9);r(x+2,y+3,2,2,gold);r(x+9,y+4,7+i,1,rust)
   }
  }
 }
 function roof(p,x,y,w,h){
  const {poly,r,line,ring}=p;
  const corners=[x-w,y+h-4,x-w*.65,y+h-5,x,y,x+w*.65,y+h-5,x+w,y+h-4];
  poly(ink,...corners,x+w-6,y+h+6,x-w+6,y+h+6);
  poly(bay,x-w+3,y+h-2,x-w*.65,y+h-3,x,y+2,x+w*.65,y+h-3,x+w-3,y+h-2,x+w-7,y+h+3,x-w+7,y+h+3);
  for(let m=-5;m<=5;m++){
   const u=round(x+m*(w-8)*.2),v=round(x+m*.11*w),a=y+2+round(abs(m)*.155*(h-4));
   line(abyss,v-1,a,u-1,y+h+3);line(jade,v,a,u,y+h+3);
   r(u-2,y+h+1,6,2,mint)
  }
  line(gold,...corners);ring(x,y,4,ink,3,brass,1,lemon);
  p.rim(x-w+6,y+h+6,(w-6)*2+1,5,oak,brass,ink)
 }
 function envelope(p,x,y,a,b,k){
  const {r,line,poly,ring}=p;
  p.rim(x-a,y-b,a*2+1,b*2+1,shell,cream,oak);
  poly(cream,x-a,y-b,x+a,y-b,x,y+2);
  for(const m of sides){
   line(rust,x+m*a,y-b,x,y+2);
   line(copper,x+m*a,y+b,x+m*4,y)
  }
  ring(x,y+2,4,oak,3,k,1,gold);r(x-2,y,2,1,cream)
 }
 function paperBoat(p,x,y,t,mail){
  const {poly,line,glow,shine}=p;
  const w=mail?34:17;
  poly(ink,x-w-2,y-w*.58,x-w*.6,y-w*.4,x,y-w-1,x+w*.6,y-w*.4,x+w+2,y-w*.58,x+w*.68,y,x-w*.68,y);
  poly(rose,x-w*.6,y-w*.32,x,y-w+2,x+w*.6,y-w*.32);
  poly(red,x,y-w+2,x+w*.56,y-w*.34,x,y-w*.29);
  if(mail){
   p.rim(x-17,y-32,35,21,wine,rose,ink);
   if(mail.done){
    poly(red,x-17,y-32,x,y-44,x+17,y-32);
    p.rim(x-14,y-36,29,19,cream,lemon,oak);
    for(let i=0;i<3;i++)p.r(x-10,y-32+i*4,19-i*2,1,copper);
    line(red,x+5,y-25,x+16,y-29,x+27,y-39,x+36,y-38,x+40,y-34);
    line(rose,x+6,y-26,x+16,y-30,x+27,y-40,x+36,y-39,x+40,y-35)
   }else{
    poly(red,x-17,y-32,x,y-18,x+17,y-32);
    for(const m of sides){
     line(rose,x-17*m,y-32,x,y-18);
     if(!mail.notes?.includes(m+1))for(let j=0;j<4;j++){
      const u=x+m*(15-3*j),v=y-32+2*j;line(lemon,u-m,v,u+m,v+4)
     }
    }
    if(!mail.notes?.includes(1))p.ring(x,y-21,6,oak,5,gold,4,rust,2,lemon)
   }
  }
  poly(red,x-w,y-w*.5,x+w*.72,y-w*.19,x+w*.65,y-1,x-w*.65,y-1);
  poly(peony,x-w,y-w*.5,x,y-w*.29,x-w*.65,y-1);
  poly(wine,x+w,y-w*.5,x+w*.65,y-1,x-w*.65,y-1);
  line(shell,x-w,y-w*.5,x,y-w*.29,x+w,y-w*.5);
  line(brass,x-w*.65,y-1,x+w,y-w*.5);line(red,x-w*.65,y,x+w*.65,y);
  glow(x-w*.5,y-w*.55,w*.6,gold,'54');shine(x+w*.61,y-w*.38,round(3+sin(t*3)),cream)
 }
 function post(p,t,d){
  const {r,rim,glow,ring}=p,x=32;
  // A brass mail slot under a pair of tiled eaves.
  for(const m of sides)rim(x+m*20-3,56,7,23,oak,copper,ink);
  rim(x-26,25,53,39,wine,brass,ink);
  for(let i=-2;i<=2;i++){
   const u=x+i*9;
   r(u-3,32,7,19,brass);r(u-2,37,5,14,lemon);
   r(u-3,42,7,1,oak);r(u-3,39,7,1,oak)
  }
  roof(p,x,9,36,17);envelope(p,x,26,11,6,red);
  rim(x-15,49,31,11,red,gold,plum);rim(x-10,53,21,3,ink,brass,plum);
  for(const m of sides)lamp(p,x+m*24,43,5,true,d.home?gold:mint);
  rim(-3,64,78,6,oak,brass,ink);
  for(let j=0;j<3;j++){
   const u=x+(j-1)*14;
   ring(u,66,4,ink,3,d.done||d.notes?.includes(j)?mint:rust,1,lemon)
  }
  glow(x,41,29,gold,'66');
  const u=-21+round(6*sin(t*.85)),v=96+round(2*sin(t*2));
  for(let j=0;j<9;j++)r(u-21+j*3,v+1+(j*5)%8,9,1,peony+'ba');
  wake(p,u,v,t);paperBoat(p,u,v,t,d)
 }
 function studio(p){
  const {r,ring,rim,line,oval,fade,glow}=p,n=seed(937);
  r(-X,0,2*X,H,fade(0,H,ink,iris,plum,oak));
  for(let i=-7;i<=7;i++){
   const x=i*46;
   if(i%2===0){
    ring(x,29,27,ink,25,rust,23,brass,21,blue,19,fade(10,41,blue,violet,rose,lemon));
    for(let j=-1;j<=1;j++)r(x+j*10,13,2,33,iris);
    r(x-20,27,40,2,iris)
   }
   rim(x+22,0,6,90,plum,rust,ink);
   for(let v of [41,70]){
    rim(x-18,v,39,5,plum,copper,ink);
    for(let j=-1;j<=1;j++){
     const u=x+13*j,b=v-7,h=6+n(9),k=[jade,peony,gold,violet][n(4)];
     rim(u-2,b-h,5,h,iris,lilac,ink);
     oval(u,b,6,6,ink);oval(u,b,5,5,blue);
     oval(u,b+1,4,3,k);line(cream,u-3,b,u-2,b-3,u,b-4);
     r(u-4,b-h,9,3,copper);r(u-3,b-h,7,1,brass)
    }
   }
   if(i%2)glow(x,48,32,brass,'66')
  }
  r(-63,0,126,72,ink+'99');deck(p,72)
 }
 function portrait(p,t,d){
  const {c,r,rim,ring,line,poly,glow,shine,fade}=p;
  const lamps=[0,1,2].map(i=>d.done||d.lights?.[i]),count=lamps.filter(Boolean).length;
  // The three lenses illuminate the same plate from different angles.
  for(const i of [0,1,2]){
   const u=(i-1)*44,v=i===1?22:32,k=[rose,gold,mint][i],on=lamps[i];
   if(on){
    poly(k+'5e',u-10,v,u+10,v,13,v+53,-13,v+53);
    line(k,u-5,v,-7,70);line(k,u+5,v,7,70)
   }
   r(u-3,0,7,v,ink);r(u-1,0,3,v,copper);
   ring(u,v,20,ink,18,rust,17,gold,16,copper,14,plum,13,on?k:violet,12,
    on?fade(v-12,24,cream,k,teal,blue):fade(v-12,24,lilac,blue,night));
   line(frost,u-10,v+1,u-2,v-10);line(frost+'ae',u-8,v+3,u,v-8);
   for(let j=0;j<4;j++){
    const a=j*PI/2+PI/4;
    ring(u+round(16*cos(a)),v+round(16*sin(a)),2,oak,1,lemon)
   }
   if(on){glow(u,v,34,k,'a6');shine(u+4,v,round(4+sin(t*4+i)),cream)}
   else if(d.last===i)shine(u-8,v-4,3,cream)
  }
  rim(-27,53,55,51,cream,gold,ink);r(-23,57,47,40,fade(57,40,oak,copper,lemon,brass,oak));
  c.save();c.translate(-2,95);c.scale(2,2);drawActor(c,'tideclaw',0,0,'down',0);c.restore();
  for(const m of sides){
   const u=m*17;
   ring(u,63,5,oak,4,brass,3,lemon,2,rust);line(wine,u,65,u,82,u-6*m,87);
   line(red,u+m,65,u+m,82,u-5*m,87)
  }
  line(red,-12,86,3,85,11,86,16,83);line(rose,-12,85,3,84,11,85);
  for(let i=0;i<3;i++){
   const a=14-i*2;r(-a,89+i*3,a*2+1,3,oak);r(-a,89+i*3,a*2+1,1,brass)
  }
  r(-23,57,47,40,oak+['cf','ab','89','39'][count]);
  for(let i=0;i<4;i++)line(cream+'79',-22+i*3,75,-11+i*3,57);
  for(const m of sides){
   rim(m*43-5,79,10,19,rust,gold,ink);
   ring(m*43,76,10,ink,9,copper,8,lemon,7,rust,4,plum,2,gold);
   line(lemon,m*43,76,m*43+6*cos(t),76+6*sin(t))
  }
  if(count===3){glow(0,73,33,lemon,'38');shine(21,59,4+round(2*sin(3*t)),cream)}
 }
 function pipes(p,t,d){
  const {r,line,oval,rim,glow,poly,shine}=p;
  for(const m of sides){
   for(let j=0;j<9;j++){
    const u=m*(51+j*4),v=40+(j*13)%48,x=u+round(2*sin(t+j));
    line(ink,u,106,x,v);line(mint,u+1,106,x+1,v+1);
    oval(x,v-4,3,8,oak);oval(x-1,v-5,2,6,brass);r(x-2,v-8,1,4,lemon);
    poly(teal,u,106,u-9*m,70+j,u+2*m,103)
   }
   line(ink,m*59,0,m*59,23);lamp(p,59*m,23,6,true,d.home?gold:mint)
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*37,y=55-14*i,k=[rose,gold,mint][i],on=d.done||d.last===i;
   wake(p,x,94,t+i);
   rim(x-8,y,17,92-y,oak,brass,ink);
   r(x-6,y,11,91-y,copper);r(x-5,y,6,91-y,gold);r(x-4,y,2,91-y,lemon);r(x+6,y,1,91-y,brass);
   for(const u of [y+7,83])rim(x-10,u,21,4,rust,lemon,ink);
   oval(x,y,14,7,ink);oval(x,y,12,5,gold);oval(x,y,10,4,rust);oval(x,y+1,9,3,on?k:ink);
   for(let j=0;j<=i;j++)p.ring(x+1,y+19+j*10,4,oak,3,brass,2,ink);
   if(on){
    glow(x,y,29,k,'a1');shine(x+6,y-2,round(3+sin(t*4)),cream);
    for(let j=0;j<2;j++){
     const v=y-10-round((t*16+13*j)%26),u=x+round(4*sin(t*3+j*2));
     oval(u,v,4,3,ink);oval(u,v,3,2,k);
     r(u+2,v-10,2,11,k);line(k,u+4,v-10,u+8,v-8,u+8,v-6)
    }
   }
  }
  const played=d.notes||[];
  for(let i=0;i<played.length;i++){
   const k=[rose,gold,mint][played[i]],x=(i-(played.length-1)/2)*12;
   p.ring(x,102,5,ink,4,k,2,cream)
  }
 }
 function paw(p,x,y,s,k){
  p.oval(x,y+s,s*2+1,s+1,k);
  for(let i=-1;i<=1;i++)p.oval(x+i*(2*s+2),y-3*s-1+abs(i)*s,s,s,k)
 }
 function quay(p,t,d){
  const {c,r,rim,line,ring,oval,glow,shine,fade}=p;
  r(-X,32,2*X,80,fade(32,80,frost+'00',teal+'df',blue,night));
  const level=d.done?2:d.level??5,waterline=103-level*13;
  for(let j=0;j<6;j++){
   const a=23+j*6,y=25+j*14;
   rim(-a,y,2*a+1,13,abyss,sky,ink);r(-a,y,2*a+1,9,blue);
   r(-a+2,y+1,2*a-3,5,'#86b8bd');r(-a+1,y+8,2*a-1,1,sky);
   for(let k=-1;k<=1;k++)line(abyss,k*(a-9)+6,y,k*(a-8)+6,y+8);
   const x=(j%2?1:-1)*(3+j*2),hue=j===4?lemon:frost;
   if(j===4)glow(x,y+5,14,gold)
   paw(p,x,y+4,1,abyss);paw(p,x,y+3,1,hue);
   if(j===5){paw(p,x-29,y+6,2,abyss);paw(p,x-29,y+5,2,hue)}
  }
  for(const m of sides){
   for(let j=0;j<3;j++){
    const x=(24+j*20)*m,y=27+j*30;
    rim(x-4,y,9,25,oak,copper,ink);r(x-2,y+1,3,23,rust);
    oval(x,y,6,4,ink);oval(x,y,5,3,brass);oval(x,y,3,2,rust);
    for(let k=0;k<3;k++)r(x-5,y+5+k*2,11,1,gold);
    if(j<2)cord(p,x,y+7,x+m*20,y+36,6);
    else cord(p,x,y+6,x+m*73,y-19,11);
    if(j===1){line(ink,x,y,x,23);lamp(p,x,30,6,true,gold)}
   }
  }
  r(-X,waterline,2*X,H-waterline,fade(waterline,H-waterline,mint+'84',teal+'68',abyss+'b9'));
  for(let i=0;i<110;i++){
   const u=i*37%298-149,y=waterline+(i*17)%(H-waterline);
   r(u+5*sin(i+t*2),y,2+i%9,1,(i%2?frost:iris)+'72')
  }
  for(let i=-66;i<=66;i++){
   const y=round(sin(i*.13+t*3)*1.5);
   r(i,waterline+y,1,2,frost)
  }
  r(-48,76,97,3,wine);r(-48,76,97,1,peony);
  for(const m of sides){
   ring(m*46,77,4,plum,3,gold,2,red);
   for(let j=0;j<5;j++)ring(m*56,38+j*13,4,ink,3,j===3?gold:j<5-level?iris:jade,1,j===3?cream:blue);
   if(level===2)shine(m*56,77,round(5+sin(t*4)),cream)
  }
  if(d.done){
   ring(0,19,16,ink,15,copper,14,gold,13,rust,12,night);
   for(let j=0;j<12;j++)r(10*sin(j*PI/6)-1,18+10*cos(j*PI/6),2,2,lemon);
   line(cream,0,19,-1,11);line(gold,0,19,0,13);ring(0,19,2,brass,1,lemon);
   c.save();c.translate(22,76);c.scale(2,2);drawActor(c,'riven',0,0,'left',0,t*1000);c.restore();
   line(wine,18,56,2,57,-4,64,-12,61,-17,66);line(red,18,55,2,56,-4,63,-12,60,-17,65);
   line(rose,18,54,2,55,-4,62,-12,59,-17,64);shine(2,55,3,cream)
  }
  paperBoat(p,-15,waterline+round(sin(t*2)),t,false)
 }
 function ferry(p,t,d){
  const {r,rim,poly,oval,ring,line,shine,glow}=p,y=round(1.5*sin(t*1.6));
  wake(p,0,98,t);
  poly(ink,-73,74+y,-50,102+y,50,102+y,73,74+y);
  poly(oak,-68,76+y,-48,99+y,48,99+y,68,76+y);
  for(let j=0;j<4;j++)r(-52-j*4,97-j*5+y,105+j*8,2,j===0?brass:rust);
  for(const m of sides)ring(m*38,91+y,8,ink,7,cream,6,red,4,ink,3,oak);
  rim(-34,33+y,69,45,oak,gold,ink);
  for(let j=-2;j<=2;j++){
   const u=j*13;r(u-5,36+y,11,19,brass);r(u-4,38+y,9,16,lemon);
   r(u-4,43+y,9,1,rust);r(u-1,37+y,1,15,rust)
  }
  rim(25,10+y,10,23,plum,copper,ink);rim(23,9+y,14,4,red,rose,ink);
  rim(-41,28+y,83,7,teal,mint,ink);
  // The bell above the middle place swings with the ferry.
  const u=round(2*sin(t*2));
  ring(u,9+y,4,ink,2,gold);
  oval(u,17+y,9,8,ink);oval(u,17+y,7,7,brass);
  r(u-8,17+y,17,6,ink);r(u-6,17+y,13,6,brass);r(u-4,12+y,3,10,lemon);
  rim(u-10,22+y,21,3,copper,lemon,ink);ring(u,27+y,3,ink,2,gold);
  glow(u,19+y,17,gold,'72');shine(u-5,14+y,3,cream);
  for(const m of sides){
   r(58*m,34+y,3,45,plum);cord(p,0,27+y,m*59,34+y,5)
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*42,b=59+y,on=d.done?i!==1:!!d.seats?.[i];
   line(ink,x,33+y,x,b-9);lamp(p,x,b-15,7,on,d.home?gold:mint);
   rim(x-13,b,27,16,plum,copper,ink);
   for(let j=-1;j<=1;j++)r(x+j*8-3,b+2,7,10,on?rust:iris);
   rim(x-14,b+12,29,5,on?red:violet,on?gold:lilac,ink);
   if(on){glow(x,b+3,18,gold,'79');blossom(p,x,b+5,cream,2)}
   else if(d.done)paw(p,x,b+5,1,cream)
  }
  rim(-67,78+y,135,5,wine,brass,ink);
  ring(0,89+y,11,ink,10,brass,9,lemon,8,teal,6,abyss);paw(p,0,90+y,1,cream)
 }
 function rescue(p,t){
  const {c,line,r,rim,poly,glow}=p;
  for(let j=0;j<4;j++){
   const x=round(7+30*cos(t*.5+j*2)),v=12+5*j,h=round(sin(t*4+j)*3)-1;
   line(iris,x-5,v+h,x-2,v-1,x,v+1,x+2,v-1,x+5,v+h)
  }
  for(const m of sides){
   rim(64*m-4,53,9,42,oak,brass,ink);rim(64*m-6,51,13,5,copper,lemon,ink);
   cord(p,0,63,m*64,62,7);cord(p,m*64,62,m*149,48,10)
  }
  deck(p,86);
  for(let j=0;j<10;j++)blossom(p,j*44%151-74,90+j*17%27,j%2?shell:rose);
  c.save();c.translate(-35,93);c.scale(3,3);drawActor(c,'sailor',0,0,'right',0,t*1000);c.restore();
  c.save();c.translate(14,92);c.scale(2,2);drawActor(c,'tideclaw',0,0,'left',0,t*1000);c.restore();
  // Replace the sailor’s resting arm with an extended sleeve and open hand.
  const cloth={'#':night,a:blue,b:'#75a6c8',c:sky,d:'#db935e',g:gold};
  ['.###','#cbb#','#bbaa#','#bbbaa#','#abbba#','#aabbba#','#aaa#bbb#','aaaa#agg#','.#aa###g#dd#','.......#ddd#','........###'].forEach((row,i)=>{
   for(let j=0;j<row.length;j++)if(cloth[row[j]])r(-41+j*3,51+i*3,3,3,cloth[row[j]])
  });
  const fin={'#':ink,a:teal,b:jade,c:mint};
  ['....####.','..##ccbba','.#ccbaaab','#baa####.','.###.....'].forEach((row,i)=>{
   for(let j=0;j<row.length;j++)if(fin[row[j]])r(-13+j*2,72+i*2,2,2,fin[row[j]])
  });
  const y=78+round(2*sin(t*3));
  poly(ink,18,75,30,74,39,y-10,45,y-8,42,y-3,45,y+1,37,y-1,30,80,19,80);
  poly(red,18,77,30,76,40,y-8,43,y-7,40,y-4,42,y-1,37,y-3,30,78,19,78);
  rim(4,76,21,4,red,peony,ink);r(5,76,13,1,shell);
  p.ring(19,77,4,wine,3,red,1,rose);
  paperBoat(p,46,101,t,false);
  glow(2,52,47,gold,'48');p.shine(-9,69,round(2+sin(t*4)),lemon)
 }
 function pavilion(p,t,d){
  const {r,ring,rim,line,oval,glow,shine}=p;
  for(const m of sides){
   const u=m*47;
   rim(u-5,26,11,67,oak,brass,ink);r(u-3,32,4,53,rust);
   for(let i=0;i<4;i++)line(ink,u,55+i,u-m*23,28+i);
   for(const j of [33,74,86])rim(u-7,j,15,5,copper,lemon,ink);
   line(ink,m*31,20,m*31,53);lamp(p,m*31,52,7,true,d.home?gold:mint)
  }
  roof(p,0,5,68,19);
  ring(0,26,17,ink,15,gold,13,oak,12,abyss,10,teal);
  r(-3,18,7,17,cream);r(-8,23,17,7,cream);glow(0,26,24,mint,'82');
  for(const [w,h,k] of [[58,18,ink],[55,17,rust],[52,14,copper],[49,13,ink],[47,11,teal],[44,9,jade],[42,7,mint]])oval(0,86,w,h,k);
  for(let i=-5;i<=5;i++){
   const x=i*10,y=100-round(i*i*.37);
   oval(x,y+1,6,4,ink);oval(x,y,5,3,i%2?violet:iris);r(x-2,y-2,5,1,sky);
   if(i%2)blossom(p,x,y-4,shell,2)
  }
  for(let i=0;i<7;i++){
   const v=(t*11+i*7)%35,x=round((i-3)*7+3*sin(v*.26+t));
   oval(x,80-round(v),2+floor(v/8),4,v<23?frost+'86':frost+'48')
  }
  wake(p,0,85,t,frost);glow(0,77,31,mint);
  for(let i=0;i<3;i++)shine(18*(i-1),68+4*sin(i+t),round(1+2*sin(t*3+i)),cream)
 }
 function souvenir(p,t){
  const {r,rim,line,ring,shine,glow,poly,fade}=p;
  rim(-72,24,145,73,cream,gold,ink);
  for(const m of sides){
   line(rust,m*72,24,0,72);line(rust,m*72,96,m*16,62);
   for(let j=0;j<7;j++)line(j%2?peony:bay,m*(71-11*j),25,m*(66-11*j),30)
  }
  // Gold foil with paper perforations and a pool of iridescent ink.
  rim(-32,13,65,84,cream,lemon,oak);
  for(let j=-4;j<=4;j++)for(const m of sides)ring(j*7,55+m*42,2,oak,1,rust);
  for(let j=-5;j<=5;j++)for(const m of sides)ring(m*32,55+j*7,2,oak,1,copper);
  r(-28,17,57,75,fade(17,75,brass,gold,lemon,copper,gold));
  rim(-23,22,47,65,gold,lemon,rust);
  for(let j=0;j<20;j++){
   const a=j*.1*PI;line(copper,0,55,22*cos(a),55+31*sin(a))
  }
  ring(0,55,22,oak,21,lemon,19,brass,18,plum,16,teal,15,abyss);
  paw(p,0,57,3,brass);paw(p,0,56,3,lemon);
  for(const m of sides)for(let j=-1;j<=1;j++)blossom(p,j*14,55+26*m,j?lemon:cream,j?1:2);
  const x=round(t*29%88)-50;
  for(let j=-4;j<=4;j++){
   const a=x+j;
   for(let b=0;b<75;b++){
    const u=a+round((75-b)*.35);
    if(abs(u)<28)r(u,17+b,1,1,cream+(j%4===0?'7a':'34'))
   }
  }
  for(const m of sides){
   const y=55+round(31*sin(t*1.5+m));glow(m*25,y,21,lemon,'97');shine(m*25,y,4+round(2*sin(t*4+m)),cream)
  }
 }
 const scenes=[post,portrait,pipes,quay,ferry,rescue,pavilion,souvenir];
 let skyLayer,frame,backdrop,cache;
 return function drawLetterArt(c,x,y,w,h,d={},t=0){
  if(!(w>0&&h>0)||!Number.isInteger(d.n)||d.n<0||d.n>=scenes.length)return;
  const tick=floor(max(0,t||0)/100),s=tick*.1,scene=d.n+Number(!!d.home)*scenes.length;
  const key=[scene,tick,d.done,d.last,d.level,d.lights?.join(),d.notes?.join(),d.seats?.join()].join('/');
  if(!skyLayer){skyLayer=tileCanvas(2*X,H);frame=tileCanvas(2*X,H)}
  if(backdrop!==scene){
   const ctx=skyLayer.getContext('2d'),p=skyPixels(ctx,H);
   ctx.save();ctx.translate(X,0);
   if(d.n===1||d.n===7)studio(p);else horizon(p,d.n,d.home);
   ctx.restore();backdrop=scene
  }
  if(cache!==key){
   const ctx=frame.getContext('2d'),p=skyPixels(ctx,H);
   ctx.drawImage(skyLayer,0,0);ctx.save();ctx.translate(X,0);
   if(d.n!==1&&d.n!==7)swell(p,s);
   scenes[d.n](p,s,d);
   if(d.n!==1&&d.n!==7)petals(p,s);
   ctx.restore();cache=key
  }
  const width=min(2*X,max(144,round(w*H/h)));
  c.save();c.imageSmoothingEnabled=false;c.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);c.restore()
 }
})();
