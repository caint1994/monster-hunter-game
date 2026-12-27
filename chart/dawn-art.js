'use strict';
// Paint the pass at a fixed pixel pitch. The same models become the little
// buildings on the islands. Only weather and signals move on the map.
const {drawDawnCard,drawDawnSite,drawDawnHalt}=(()=>{
 const {PI,sin,cos,abs,round,floor,min,max}=Math,H=112,X=352,sides=[-1,1];
 const ink='#10132e',night='#202047',indigo='#3d3b74',iris='#7467b4',lilac='#bda2ef',mist='#dee1ff',
  navy='#123357',sea='#126083',jade='#0e818b',surf='#27cdbc',mint='#8affde',ice='#d6fffd',
  plum='#562349',ruby='#98223e',red='#e53c49',pink='#ff8090',peach='#ffb994',silk='#ffe2c6',
  bark='#6b3441',rust='#a54631',copper='#dc7439',amber='#ffae45',gold='#ffd269',lemon='#fff399',cream='#fffdf0';
 const coin=(p,x,y,s=4)=>p.ring(x,y,s,ink,s-1,gold,s-2,copper,s-3,lemon);
 function ledge(p,x,y,w){
  p.rim(x-w,y,2*w+1,5,rust,lemon,ink);p.r(x-w,y+1,2*w+1,2,gold);
  for(let i=-w+3;i<w;i+=6)p.r(x+i,y+2,2,2,bark)
 }
 function column(p,x,y,h){
  p.rim(x-4,y,9,h,indigo,lilac,ink);p.r(x-2,y+1,4,h-2,navy);p.r(x-2,y+1,1,h-2,surf);
  ledge(p,x,y,6);ledge(p,x,y+h-4,6)
 }
 function island(p,n,x,y,w,falls){
  const {r,oval,poly,line,fade}=p;
  poly(ink,x-w,y,x-w+3,y+7,x+1,y+w,x+w-5,y+12,x+w,y);
  for(let i=-w;i<w;i+=3){
   const a=floor((w-abs(i))*.75)+n(9)+4;
   r(x+i,y,3,a,night);r(x+i,y+1,1,a-3,i<0?iris:indigo);r(x+i,y,n(3)+1,n(8),sea)
  }
  oval(x,y,w,4,navy);oval(x,y-2,w-1,4,jade);
  for(let k=0;k<w;k++){
   const u=x+n(w*2)-w,v=y-n(5)-2;
   oval(u,v,2,2,[jade,surf,sea][n(3)]);r(u-1,v-2,2,1,n(3)?mint:gold)
  }
  if(!falls)return;
  for(const sign of sides){
   const u=x+sign*floor(w*.57);
   r(u-4,y-2,9,H-y+3,fade(y,H-y,ice,surf,sea+'50',mint+'00'));
   for(let k=-4;k<4;k++)r(u+k,y+n(3)-3,1,9+n(26),ice+(k%2?'44':'95'));
   oval(u,y-3,6,1,ice);line(mint,u-4,y,u-5,y+17,u-6,y+24)
  }
 }
 function sky(p,id){
  const {r,poly,oval,line,shine,fade,glow}=p,rng=prng(1527+id),n=a=>floor(rng()*a);
  const wet=id<2,bright=id>=8&&id!==10;
  const colors=wet?[ink,indigo,'#495dae','#94beee',mint,'#a19ada']:
   bright?['#594299','#e27893','#ffa15d',lemon,cream,'#ea8c9a']:
   [night,'#414ca6','#698ade','#e895bf',silk,'#8979ca'];
  r(-X,0,X*2,H,fade(0,90,...colors));
  for(let i=0;i<350;i++){
   const x=n(X*2)-X,y=n(40);
   if(i%16)r(x,y,1,1,mist);else shine(x,y,2,cream)
  }
  if(!wet){
   const x=[0,0,-37,-38,23,0,-30,5,0,0,5,36][id],y=bright?43:35,s=bright?35:17;
   glow(x,y,82,gold,'ee');
   if(bright)for(let j=0;j<20;j++){
    const a=j*PI*.1;
    poly(cream+'36',x,y,x+159*sin(a),y+159*cos(a),x+159*sin(a+.08),y+159*cos(a+.08))
   }
   oval(x,y,s,s,cream);glow(x,y,s+6,lemon);
   for(let i=0;i<75;i++)r(n(X*2)-X,n(31)+20,11+n(69),1,cream+'69')
  }
  // Banks of stacked cumulus, lit from above and casting long blue shadows.
  for(let j=0;j<3;j++){
   const k=wet?[lilac,iris,indigo,night]:bright?[cream,peach,'#d37691','#84467e']:[silk,lilac,iris,indigo];
   for(let x=-X-25;x<X+36;x+=n(24)+11){
    const y=57+j*23+round(5*sin(x*.07+j))+n(8),a=10+n(13),b=4+n(11);
    for(let i=0;i<4;i++)oval(x,y+round(i*.29*b),a+i,b,k[i]);
    for(let h=0;h<14;h++)r(x-a+n(2*a),y+n(13)-3,4+n(12),1,k[1+n(3)]+'77')
   }
   if(j<2)r(-X,52+j*23,X*2,19,fade(52+j*23,19,cream+'00',wet?iris+'d9':peach+'b6'))
  }
  if(id===5){
   for(let j=74;j<H;j++)p.c.drawImage(p.c.canvas,0,147-j,X*2,1,-X+n(5)-2,j,X*2,1);
   r(-X,74,X*2,H-74,fade(74,H-74,lilac+'9b',surf+'be',sea+'ed',night));
   for(let j=0;j<257;j++)r(n(X*2)-X,74+n(38),n(19)+1,1,n(2)?ice+'80':navy+'69');
   for(let j=0;j<34;j++)r(n(40)-20,75+n(37),n(15)+4,1,lemon+'a9')
  }
  for(const m of sides)for(let j=0;j<6;j++){
   const x=m*(64+n(19)+j*57),y=29+n(29),w=12+n(12);
   island(p,n,x,y,w,n(2));
   for(let l=-1;l<=1;l++){
    const u=x+l*6,v=y-21+abs(l)*4;
    r(u-2,v,5,y-v-5,indigo);r(u-2,v,2,y-v-6,lilac);r(u,v+1,2,4,lemon);
    poly(night,u-4,v,u,v-7,u+4,v);line(gold,u-4,v,u,v-7);r(u,v-10,1,3,gold)
   }
   if(j%2)continue;
   for(let i=0;i<46;i++){
    const u=x+m*(i+6),v=y-3+round(sin(i*.06)*7);
    r(u,v-1,1,3,night);r(u,v-4,1,1,night);if(!(i%5))r(u,v-5,1,6,night)
   }
  }
  if(wet)for(const m of sides){
   const x=m*52;
   for(let i=0;i<3;i++)line(i===2?ice:iris,x+i,0,x-m*12+i,15,x+i,12,x-m*19+i,34,x-m*5+i,15);
   glow(x,15,29,mint,'8b')
  }
  if(id===6||id===7){
   // A balcony inside the old sound archive.
   for(const m of sides)for(let j=0;j<4;j++){
    const x=m*(75+j*74);
    column(p,x,0,H);
    for(let k=0;k<4;k++)line(k===3?gold:ink,x-38,0,x-6,31+k,x-6,38+k);
    for(let k=0;k<4;k++)line(k===3?gold:ink,x+38,0,x+6,31+k,x+6,38+k);
    ledge(p,x,29,9);ledge(p,x,74,9);
    p.ring(x,46,8,ink,7,gold,6,red,4,lemon);glow(x,46,19,gold)
   }
   r(-X,94,2*X,18,fade(94,18,bark,plum,night));
   for(let j=0;j<3;j++){
    r(-X,94+j*7,2*X,1,ink);r(-X,95+j*7,2*X,1,copper);
    for(let i=-X;i<X;i+=39)r(i+j*13,95+j*7,1,6,ink)
   }
  }
 }
 function key(p,t,d){
  const {r,line,poly,ring,star,shine,glow,oval}=p;
  const beat=t%3.6,k=beat<1.65?max(0,cos(beat*PI*4))**3:0,y=round(34+k*8+sin(t*3)*2);
  for(const [a,b,col] of [[47,10,ink],[45,9,copper],[43,8,gold],[41,7,night],[32,5,surf],[30,4,navy]])oval(0,92,a,b,col);
  for(let i=0;i<4;i++){
   const lit=d.done||i<(d.notes?.length||0);
   p.ring(i*13-20,92,3,ink,2,lit?mint:sea);
   if(lit)shine(i*13-20,92,2,ice)
  }
  glow(0,87,25,mint,k>.7?'ff':'8c');
  for(const m of sides){
   for(let j=2;j>=0;j--){
    const x=m*(50-8*j),a=y-20+j*13;
    poly(ink,m*12,y-6,x,a,x-3*m,a+10,m*23,y+11+4*j,m*12,y+10);
    poly(copper,m*14,y-4,x-2*m,a+3,x-5*m,a+10,m*23,y+9+4*j,m*14,y+9);
    poly(lemon,m*14,y-4,x-2*m,a+3,x-7*m,a+9,m*16,y+5);
    line(cream,m*19,y-5,x-2*m,a+3)
   }
  }
  r(-5,y+12,11,36,ink);r(-3,y+16,7,31,copper);r(-2,y+17,4,29,lemon);
  for(let i=0;i<2;i++){r(3,y+31+i*8,13-i*4,8,ink);r(1,y+32+i*8,13-i*4,5,amber);r(0,y+32+i*8,13-i*4,2,lemon)}
  ring(0,y,23,ink,21,rust,20,gold,18,cream,17,copper,15,ink,13,navy);
  for(const m of sides)for(const j of sides)coin(p,13*m,y+13*j);
  star(0,y,13,d.home?lemon:mint);star(0,y,7,cream);glow(0,y,37,mint);
  for(const m of sides){shine(m*21,y,3,gold);shine(0,y+m*21,4,ice)}
  shine(-18,y-12,3+round(2*sin(t*4)),cream)
 }
 function beacon(p,t,d){
  const {r,poly,oval,line,ring,star,rim,glow,shine}=p,{n:id,done}=d;
  const cold=id===1,river=id===4,col=cold?lilac:river?mint:gold,on=done?cream:col,y=36;
  if(!d.small){
   const random=prng(63);
   island(p,k=>floor(random()*k),0,94,58,river);
   if(river)for(const m of sides)for(let j=0;j<15;j++)r(m*33+j%9-4,92+(j*13+t*29)%21,1,4,ice)
  }
  for(const m of sides){
   const u=m*35;
   if(!d.small){
    line(ink,m*112,3,u,64,0,79);line(gold,m*112,2,u,63,0,78)
   }
   column(p,u,63,22);ring(u,61,6,ink,5,amber,4,on);shine(u,61,2,cream);
   for(let i=0;i<3;i++)line(ink,m*(25+i),54,m*(41+i),33,m*(34+i),23);
   line(gold,m*26,54,m*42,33,m*35,23);coin(p,m*35,22)
  }
  rim(-20,49,41,40,night);
  for(let k=-2;k<=2;k++){
   const x=k*7;
   r(x-2,60,5,25,indigo);r(x-2,61,2,21,iris);r(x-1,63,2,19,k%2?col:mist);
   r(x-2,61,5,round(6+sin(t*2+k)*3),navy)
  }
  for(const m of sides)column(p,22*m,54,31);
  ledge(p,0,49,29);ledge(p,0,85,31);ledge(p,0,91,39);
  if(river){
   const level=d.level??2;
   r(-14,84-3*level,29,3*level,surf+'91');
   r(-14,84-3*level,29,1,ice);
   for(let i=0;i<7;i++)r(-20,84-i*3,4,1,i===level?cream:i===2?gold:iris)
  }else{
   for(let i=0;i<3;i++){
    const u=13*(i-1),lit=d.lights?.[i]??d.done;
    ring(u,76,6,ink,5,lit?gold:iris,4,lit?mint:night);
    if(lit){shine(u,76,3,cream);glow(u,76,11,mint)}
   }
  }
  const phase=sin(t*.8)*.1;
  for(let i=0;i<16;i++){
   const a=i*PI/8+phase,x=cos(a),v=sin(a),b=i%4?27:33;
   poly(ink,x*20-v*4,y+v*20+x*4,x*b,y+v*b,x*20+v*4,y+v*20-x*4);
   line(gold,x*23,y+v*23,x*(b-3),y+v*(b-3))
  }
  ring(0,y,24,ink,22,gold,21,copper,18,lemon,17,night,15,navy);
  for(let i=0;i<12;i++){
   const a=i*PI/6+phase;
   oval(round(20*sin(a)),y+round(20*cos(a)),1,1,i%3?ink:on)
  }
  if(cold)poly(on,6,y-14,-9,y+1,-2,y+1,-6,y+14,10,y-3,3,y-3);
  else if(river){poly(on,0,y-14,-8,y-1,8,y-1);oval(0,y+2,8,8,on);oval(3,y+3,4,4,sea);shine(-4,y,2,cream)}
  else{star(0,y,14,on);ring(0,y,8,amber,6,cream)}
  glow(0,y,done?(d.small?36:52):29,col,done?'98':'76');
  for(const m of sides)shine(m*16,y-10,round(2+2*cos(t*4+m)),cream);
  if(done){
   for(let i=-2;i<=2;i++)r(i,0,1,20,on+(i?'82':'ff'));
   shine(0,12,6,cream)
  }
 }
 function children(p,t,d){
  const {c,r,line,oval,poly,glow,shine}=p;
  drawBuilding(c,'lab',-49,38,98,82);
  for(const m of sides){
   const x=24*m,y=56,a=m<0?jade:rust,b=m<0?surf:amber;
   rimRoof(p,x,y);
   oval(x,y,10,2,navy);r(x-7,y-11,15,11,ink);r(x-4,y-6,8,6,indigo);
   for(const j of sides){r(x+j*4-2,y-2,5,2,cream);r(x+j*4-2,y-7,4,5,navy)}
   oval(x,y-14,9,8,ink);r(x-7,y-18,14,10,a);r(x-4,y-18,8,10,b);
   line(cream,x-m*4,y-19,x+m*5,y-12);
   poly(ruby,x+5*m,y-20,x+21*m,y-19,x+28*m,y-23,x+24*m,y-16,x+26*m,y-13,x+5*m,y-16);
   line(pink,x+6*m,y-19,x+19*m,y-18,x+26*m,y-20);
   oval(x,y-28,12,12,ink);oval(x,y-29,11,10,a);
   oval(x-m*2,y-26,10,7,plum);oval(x-m*3,y-26,9,6,silk);
   for(let i=-1;i<=1;i++){
    const u=x+6*i,v=y-38-i*m;
    poly(ink,u-6,v+5,u+2*m,v-4,u+7,v+6,u+4*m,v+10);
    poly(a,u-4,v+5,u+2*m,v-2,u+5,v+6,u+4*m,v+8);line(b,u-3,v+3,u+3,v+4)
   }
   for(let i=0;i<2;i++){
    const u=x+m*(i*7-8);
    r(u-1,y-27,3,5,ink);r(u,y-27,1,1,cream);r(u,y-23,1,1,a);r(u,y-22,3,1,pink)
   }
   r(x-5*m,y-21,2,1,ruby);
   r(x-m*9-1,y-17,5,6,ink);oval(x-m*10,y-14,3,2,peach)
  }
  p.rim(-13,34,10,13,sea);r(-11,36,6,6,surf);shine(-9,38,2,ice);
  for(let i=0;i<5;i++)r(-6,33-i*3,3+i*3,1,mint+'ae');
  glow(-6,34,18,mint,'80');shine(10,23,round(3+2*sin(t*4)),cream);
  if(d.page==='focus'){
   const x=(d.level-(d.home?3:4))*6;
   for(const m of sides)for(const j of sides){
    const a=x+m*41,b=34+j*25;
    line(ice,a-m*10,b,a,b,a,b-j*9)
   }
  }
  function rimRoof(p,x,y){
   p.rim(x-13,y+1,27,8,navy,ice,ink);
   for(let i=-9;i<=9;i+=3)p.r(x+i,y+4,1,4,surf)
  }
 }
 function gondola(p,t,d){
  const {line,r,poly,rim,ring,shine,glow}=p;
  const y=49+round(2*cos(t*2))+(d.page==='cable'?3*(4-d.level):0),x=round(sin(t*2)*2);
  for(const i of [-1,1,0]){
   const z=d.small?56:X;
   line(i?ink:gold,-z,i+(d.small?25:69),0,17+i,33,11+i);
   line(i?ink:gold,d.done?33:46,i+11,z,i+(d.small?10:-33))
  }
  if(!d.done){
   const a=round(sin(t*2)*5);
   for(const k of [0,1,2]){
    const b=k===1?amber:ink;
    line(b,31+k,11,41+k,21,39+k+a,30,47+k+a,37);
    line(b,46+k,9,51+k,17,59+k+a,18)
   }
  }
  for(const m of sides){
   const a=m*13;
   for(let i=0;i<4;i++)line(i===1?gold:ink,a+i,17-m*2,x+i,y-16);
   ring(a,17-m*2,6,ink,4,amber,2,ink,1,cream)
  }
  rim(x-7,y-19,15,12,copper);rim(x-36,y-8,73,46,ruby);
  for(let j=-1;j<=1;j++){
   const a=x+22*j;
   rim(a-9,y-4,19,24,navy,mist);
   r(a-8,y+1,17,17,sea);r(a-7,y+2,15,13,jade);
   for(let l=0;l<6;l++)line(l===3?jade:mint,a-8,y+9+l,a+4,y-3+l);
   r(a+5,y-2,1,21,navy);r(a-8,y+24,17,6,red);r(a-7,y+24,15,1,pink)
  }
  for(const m of sides){coin(p,x+m*30,y+28);ring(x+m*37,y+8,4,ink,3,amber,2,cream)}
  ledge(p,x,y-10,40);ledge(p,x,y+34,34);ring(x,y+25,9,ink,8,gold,6,red);p.star(x,y+25,5,cream);
  shine(x-36,y-9,3,cream);glow(x+36,y+8,12,gold)
 }
 function boat(p,t,d){
  const {r,line,poly,oval,glow,shine}=p;
  const y=62+round(2*cos(t*2))-(d.done?7:2*(d.notes?.length||0));
  for(let j=0;j<3;j++)for(const m of sides){
   const v=92+j*6,u=m*(16+round(5*sin(j+t)));
   line(mint+'ae',u,v,m*29,v,m*34,v-1,m*38,v-3)
  }
  for(const m of sides){
   const x=m*(d.done?10:0);
   poly(bark,x+65*m,105,x+42*m,75,x+37*m,60,x+31*m,57,x+28*m,64,x+32*m,73,x+16*m,74,x+4*m,71,x,78,x+16*m,89,x+29*m,92,x+39*m,109);
   poly(peach,x+51*m,91,x+40*m,77,x+35*m,62,x+31*m,61,x+30*m,65,x+34*m,76,x+17*m,76,x+5*m,73,x+3*m,77,x+16*m,86,x+31*m,90,x+38*m,99);
   line(silk,x+3*m,76,x+18*m,82,x+32*m,83);
   line(rust,x+5*m,78,x+17*m,83,x+27*m,85);
   line(rust,x+11*m,82,x+18*m,86,x+27*m,88);
   line(silk,x+31*m,62,x+35*m,75,x+28*m,78);line(rust,x+35*m,66,x+39*m,77,x+32*m,81);
   poly(night,x+30*m,94,x+52*m,78,x+86*m,104,x+86*m,112,x+40*m,112);
   poly(m<0?jade:ruby,x+32*m,94,x+52*m,81,x+83*m,106,x+83*m,112,x+44*m,112);
   for(let j=0;j<=2;j++)line(j===2?copper:lemon,x+34*m,95+j,x+53*m,82+j);
   coin(p,x+48*m,95)
  }
  r(-2,y-45,3,49,bark);r(-1,y-46,1,50,lemon);
  poly(plum,0,y-42,26,y-17,27,y-8,0,y-3);
  poly(red,1,y-39,23,y-18,25,y-10,1,y-6);
  line(pink,2,y-36,19,y-19,20,y-12,2,y-9);
  poly(cream,-3,y-34,-27,y-9,-3,y-5);poly(peach,-6,y-25,-19,y-10,-6,y-8);
  poly(ink,-37,y-12,0,y-3,37,y-12,17,y+11,-16,y+11);
  poly(silk,-33,y-10,0,y-1,33,y-10,16,y+9,-15,y+9);
  poly(cream,-32,y-9,17,y+7,-13,y+8);poly(amber,32,y-9,17,y+7,2,y);
  coin(p,-1,y-44);glow(0,y-5,38,gold,'44');shine(-27,y-7,4,cream)
 }
 function cylinder(p,t,d){
  const {r,rim,line,oval,ring,glow,shine,fade}=p;
  rim(-51,76,103,19,bark);ledge(p,0,91,56);
  for(const m of sides){
   rim(m*47-4,42,9,37,copper);
   for(let i=0;i<2;i++)coin(p,m*(22+i*17),84)
  }
  ring(-45,32,28,ink,26,copper,25,gold,22,rust,18,bark,14,plum,6,ink);
  for(let i=0;i<14;i++){
   const a=i*PI/7;line(amber,-45+11*cos(a),32+11*sin(a),-45+22*cos(a),32+22*sin(a))
  }
  const needle=((d.level??9)-6)*4;
  for(let i=0;i<3;i++)line(i===1?gold:ink,needle+i,32,needle+i,20,31+i,20,36+i,39);
  coin(p,needle+1,31);
  rim(-37,32,75,40,fade(32,40,copper,lemon,amber,copper,bark),cream);
  for(let i=-36;i<=36;i+=3)r(i,33,1,38,plum+'4f');
  for(const m of sides){
   const x=m*36;
   oval(x,52,8,23,ink);oval(x,52,6,21,gold);oval(x,52,4,19,rust);oval(x,52,3,12,night);
   coin(p,m*41,52,6)
  }
  rim(-28,41,57,22,silk,cream,bark);
  // The hand-cut name also appears on the drawing beside the last bridge.
  const marks=['101101101101010','111100110100111','101101010010010','110101110101101','111101111001111'];
  marks.forEach((a,i)=>{
   for(let j=0;j<a.length;j++)if(a[j]==='1')r(-23+i*9+(i===4?4:0)+2*(j%3),47+2*floor(j/3)+(i%2),2,2,bark)
  });
  for(let j=0;j<7;j++)r(5*j-16,85,2,-round(2+5*(1+sin(t*5+j))*.5),mint);
  glow(-25,34,20,lemon,'75');shine(-29,31,3+round(sin(5*t)),cream)
 }
 function glass(p,t,d){
  const {r,rim,poly,oval,line,glow,shine}=p;
  const knock=t%3.4,z=knock<1.65?max(0,cos(knock*PI*4))**2:0;
  rim(-54,8,109,91,navy+'d4',gold,ink);
  for(let i=-2;i<=2;i++)if(i)line(sea,i*17-26,96,i*17+25,10);
  for(const m of sides)column(p,m*55,11,84);
  glow(-14,45,45,peach);glow(18,66,49,mint);
  // A warm silhouette on the far side of the glass, with five fingers.
  const hand=peach+'e6';
  poly(hand,-36,95,-22,62,-30,42,-3,43,-1,62,-12,95);
  oval(-15,53,16,19,peach);
  for(const [u,v,x,y] of [[-26,46,-36,35],[-21,44,-27,21],[-14,42,-16,16],[-6,44,-4,22],[-4,55,8,41]]){
   for(let j=0;j<9;j++)oval(round(u+(x-u)*j/8),round(v+(y-v)*j/8),3,3,peach);
   line(silk,u-2,v,x-2,y)
  }
  r(-49,13,98,78,mint+'1d');
  if(d.last===0)glow(-17,51,34,gold,'d4');
  for(let i=0;i<4;i++)line(ice+'76',7+i,94,47+i,20);
  ledge(p,0,94,56);
  // The blue cuff, gold trim and four dark talons belong to Tideclaw.
  const x=round(27-6*z),y=round(74-5*z);
  poly(ink,x+24,112,x-12,y,x+7,y-6,x+40,112);
  poly(jade,x+27,112,x-10,y,x+5,y-3,x+37,112);
  poly(ink,x-12,y+9,x-29,y-22,x-16,y-41,x+9,y-41,x+28,y-24,x+12,y+9);
  poly(jade,x-11,y+6,x-26,y-22,x-15,y-39,x+9,y-38,x+25,y-24,x+10,y+6);
  for(const [a,b] of [[-28,-22],[-16,-40],[6,-41],[25,-25]]){
   const u=x+a,v=y+b;
   poly(mint,x-6,y+2,u-5,v+3,u+6,v+3);
   oval(u,v,6,7,ink);oval(u+1,v-1,4,4,navy);line(mist,u-3,v-3,u,v-5,u+2,v-4);
   poly(ink,u-2,v-4,u+8,v-9,u+5,v-1)
  }
  poly(ink,x-16,y+5,x+8,y-5,x+22,y+12,x-7,y+24);
  poly(gold,x-14,y+6,x+8,y-3,x+19,y+11,x-6,y+21);
  poly(navy,x-10,y+7,x+7,y,x+16,y+10,x-5,y+18);
  p.ring(x+3,y+8,5,ice,3,sea,1,ice);shine(x-26,y-22,round(3+z*4),cream);glow(x-26,y-22,22,mint);
  if(d.last===1)glow(x-6,y-19,32,mint,'da');
  if(d.last===2||d.done){coin(p,0,91,8);p.star(0,91,5,mint);glow(0,91,22,lemon)}
 }
 function gate(p,t,d){
  const {r,poly,oval,ring,line,rim,glow,shine}=p,rng=prng(19027);
  const lift=d.done?(typeof reduced!=='undefined'&&reduced?1:min(1,t/1.8)):(d.notes?.length||0)*.16;
  island(p,a=>floor(a*rng()),0,65,38,false);
  // Concentric tiers of the sun gate, bracketed by two floating spires.
  for(let j=0;j<28;j++){
   const a=j*PI/14,u=round(sin(a)*35),v=42+round(cos(a)*35);
   oval(u,v,1,1,amber);if(!(j%4))shine(u,v,3,cream)
  }
  for(const m of sides)for(let j=0;j<2;j++){
   const u=m*(14+12*j),v=21+9*j;
   column(p,u,v+3,57-v);poly(ink,u-9,v+5,u,v-14,u+9,v+5);
   poly(jade,u-7,v+4,u,v-11,u+7,v+4);line(mint,u-7,v+3,u,v-12,u,v+2);
   ledge(p,u,v+4,7);r(u,v-16,1,6,amber);shine(u,v-16,3,cream);
   r(u-2,v+13,5,10,night);r(u-1,v+14,3,8,lemon)
  }
  ring(0,39,19,ink,18,gold,16,bark,15,amber,13,night,12,navy);
  rim(-16,43,33,18,indigo);
  oval(0,41,12,12,navy);r(-12,41,25,20,navy);
  for(let i=0;i<13;i++){
   const u=round(11*sin(i+1)),v=36+round(i*.84);r(u,v,1,1,ice)
  }
  for(let j=0;j<3;j++)ledge(p,0,57+j*3,14+3*j);
  for(const m of sides)column(p,m*14,38,17);
  p.star(0,42,8,mint);glow(0,44,27,mint,'cc');
  if(d.small)return;
  // Each board lifts from the clouds in sequence, near bank to far.
  for(let j=0;j<=12;j++){
   const f=j/12,v=min(1,max(0,lift*1.8-.8*(1-f))),h=3+round(f*f*7);
   const y=round(65+f*f*42+(1-v*v*(3-2*v))*62),w=9+round(f*f*34);
   const a=j%2?copper:rust;
   r(-w-1,y,2*w+3,h+2,ink);r(-w,y,2*w+1,h,a);r(-w,y,2*w+1,1,gold);
   r(-w+round(w*.33),y+1,w,1,amber);
   for(const m of sides){r(m*(w-2),y,1,h+1,navy);r(m*w,y,1,h,lemon)}
  }
  for(const m of sides){
   for(let j=0;j<5;j++){
    const a=round(8+6*j),u=m*(13+3*j*j),v=63+2*j*j;
    r(u-1,v-a,3,a*2,ink);r(u,v-a,1,a*2,amber);
    if(j!==4){
     const x=m*(13+3*(j+1)**2),y=63+2*(j+1)**2-a-6;
     line(bark,u,v-a,x,y);line(lemon,u,v-a-1,x,y-1)
    }
    coin(p,u,v-a,4);glow(u,v-a,10,gold)
   }
   column(p,m*58,64,45);ring(m*58,58,8,ink,6,gold,4,lemon);
   shine(m*58,58,4,cream)
  }
  if(lift===1){
   const v=round(3*sin(t*5));
   poly(plum,14,58,14,47,29,41,37,42+v,45,37+v,43,43+v,47,47+v,35,50+v,29,48,17,52,17,58);
   poly(red,15,57,15,48,29,42,37,43+v,43,39+v,41,43+v,45,46+v,35,48+v,29,47,16,51,16,57);
   line(pink,15,48,28,43,37,44+v,42,41+v)
  }
 }
 function feather(p,t,d){
  const {line,poly,glow,shine,oval}=p;
  const dy=round(3*sin(t*2));
  for(let i=0;i<18;i++){
   const a=t*.4+PI*i/9;
   line(gold+'79',20*sin(a),54+20*cos(a),57*sin(a),54+57*cos(a))
  }
  glow(0,53,75,mint,'96');
  // The shaft and the two fans of barbs follow the same arc.
  const spine=f=>[round(-19+53*f-34*f*(1-f)),round(80+dy-60*f)];
  for(const m of sides){
   for(let i=12;i>=0;i--){
    const f=i/13,s=sin(PI*(.93*f+.06));
    const [a,b]=spine(f),[u,v]=spine(f+.18);
    const x=round(a+m*(m<0?16:26)*s+7*s),y=round(b-(m<0?24:6)*s);
    const base=i%4===0?cream:m<0?gold:mint;
    poly(navy,a,b+1,x,y,x+1,y-9,u,v);
    poly(m<0?surf:jade,a,b,x-m,y-1,x+1-m,y-7,u,v);
    poly(base,a,b-2,x-2*m,y-2,x+1-2*m,y-7,u,v);
    line(cream,a,b-3,x-3*m,y-4)
   }
  }
  for(let i=-4;i<=18;i++){
   const [x,y]=spine(i/18),[u,v]=spine((i+1)/18);
   for(const [a,k] of [[3,rust],[2,gold],[1,cream],[0,lemon],[-1,copper]])line(k,x+a,y,u+a,v)
  }
  for(let j=-1;j<=1;j++)oval(-19+j*5,77-j*4+dy,4,4,amber);
  coin(p,-17,76+dy,7);shine(34,20+dy,5,gold);shine(-17,76+dy,4,cream)
 }
 function port(p,t,d){
  const {r,oval,line,poly,ring,rim,shine,glow}=p;
  const y=30+round(2*sin(t*1.8));
  for(const m of sides){
   const x=m*38;
   for(const a of [-15,0,15])line(ink,x-9*m,y+a*.2,x/3,65+a*.25);
   line(gold,x,y,x,85);column(p,x,66,26);
   poly(ruby,x+3*m,y-4,x+20*m,y-16,x+17*m,y,x+22*m,y+10,x+4*m,y+5);
   line(gold,x+3*m,y,x+17*m,y)
  }
  for(const [a,b,col] of [[48,23,ink],[46,21,copper],[43,20,amber],[41,16,lemon],[37,11,cream]])oval(0,y,a,b,col);
  for(let j=-2;j<=2;j++){
   const x=16*j,b=round(19-3*j*j*.6);
   for(let i=-1;i<2;i++)line(i?rust:gold,x+i,y-b,x*1.32+i,y,x+i,y+b)
  }
  r(-43,y-2,87,4,rust);r(-44,y-1,89,2,gold);
  ring(0,y,14,ink,13,gold,11,ruby,10,red);
  r(-3,y-8,7,17,cream);r(-8,y-3,17,7,cream);glow(0,y,26,lemon,'68');
  rim(-22,56,45,16,navy);ledge(p,0,55,24);
  for(let i=-2;i<=2;i++){r(i*8-2,62,6,8,jade);r(i*8-2,62,5,5,mint)}
  poly(ink,-37,70,37,70,27,84,-27,84);poly(rust,-33,72,33,72,25,82,-25,82);
  ledge(p,0,71,34);coin(p,0,76,6);
  ledge(p,0,88,47);
  for(const m of sides){ring(m*38,62,5,ink,4,surf,3,ice);shine(m*38,62,4,cream)}
 }
 const scenes=[key,beacon,children,gondola,beacon,boat,cylinder,glass,beacon,gate,feather,port];
 function weather(p,id,t){
  const wet=id<2;
  for(let i=0;i<(wet?97:42);i++){
   const x=round((i*73+t*(wet?-23:6))%428+428)%428-214;
   const y=round((29*i+t*(wet?102:8))%126)-9;
   if(wet)p.line(ice+'62',x,y,x-2,y+8);
   else if(i%4)p.r(x,y,1,1,cream);
   else p.shine(x,y,round(1+sin(t*4+i)),cream)
  }
 }
 let back,frame,theme,prev;
 function drawDawnCard(c,x,y,w,h,t,d){
  if(!(w>0&&h>0)||!scenes[d.n])return;
  const tick=floor(max(0,t||0)/90),time=tick*.09;
  const token=[d.n,tick,!!d.home,!!d.done,d.level,d.last,d.notes?.length,d.lights?.join()].join('/');
  if(!back){back=tileCanvas(2*X,H);frame=tileCanvas(2*X,H)}
  if(theme!==d.n){
   const ctx=back.getContext('2d');
   ctx.save();ctx.translate(X,0);sky(skyPixels(ctx,H),d.n);ctx.restore();theme=d.n
  }
  if(token!==prev){
   const ctx=frame.getContext('2d'),p=skyPixels(ctx,H);
   ctx.drawImage(back,0,0);ctx.save();ctx.translate(X,0);
   scenes[d.n](p,time,d);weather(p,d.n,time);ctx.restore();prev=token
  }
  const width=min(2*X,max(144,round(w*H/h)));
  c.save();c.imageSmoothingEnabled=false;c.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);c.restore()
 }
 const models=[];
 function drawDawnSite(c,u,v,n,t,done){
  const index=n*2+Number(!!done),tower=scenes[n]===beacon,dock=n===11;
  let model=models[index];
  if(!model){
   model=tileCanvas(124,H);models[index]=model;
   const ctx=model.getContext('2d'),p=skyPixels(ctx,H);
   ctx.translate(62,0);
   p.oval(0,105,60,7,ink+'69');
   p.oval(0,101,56,9,ink);p.oval(0,98,55,8,copper);p.oval(0,96,54,7,lemon);p.oval(0,95,52,6,navy);
   if(!tower&&!dock){
    column(p,-50,46,51);column(p,50,46,51);ledge(p,0,90,51);
    if(n===9){
     for(let i=0;i<4;i++)ledge(p,0,62+7*i,13+6*i)
    }
    ctx.save();ctx.translate(0,6);ctx.scale(n===5?.71:.87,n===2?.74:.8)
   }
   scenes[n](p,.42,{n,small:true,done,home:true});
   if(!tower&&!dock)ctx.restore();
   for(const a of sides)coin(p,49*a,99);
   for(let i=0;i<3;i++)p.rim(-12-i*3,100+i*4,25+i*6,3,i?iris:indigo,cream)
  }
  const width=dock?74:tower?150:112,height=dock?69:tower?143:104;
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(model,round(u-width/2),round(v-height),width,height);
  const r=pencil(c),dy=round(2*sin(t/357+n)),shine=done?mint:lemon;
  for(const m of sides){
   const a=u+m*round(width*.354),b=v-round(height*.51)+dy*m;
   r(a-3,b,7,1,shine);r(a,b-3,1,7,shine);r(a-1,b-1,3,3,cream)
  }
  if(done&&tower){
   const x=u+round(16*cos(t/609)),y=v-96+round(16*sin(t/609));
   r(x-3,y,7,1,cream);r(x,y-3,1,7,cream);r(x-1,y-1,3,3,ice)
  }
  c.restore()
 }
 function drawDawnHalt(c,u,v,t,done){drawDawnSite(c,u,v,11,t,done)}
 return {drawDawnCard,drawDawnSite,drawDawnHalt}
})();
