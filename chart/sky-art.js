'use strict';
// The Sky Below. Keep every moving part inside the central 144 pixels.
const drawSkyCard=(()=>{
 const X=352,H=112,{sin,cos,round,min,max,floor,PI,sqrt,abs}=Math;
 const ink='#0a0e28',deep='#191748',navy='#282f6e',cobalt='#455db1',iris='#9676d1',lilac='#ccb6ff',
  plum='#501b43',wine='#8f2346',red='#d93d51',rose='#ff6970',pink='#ffb9c3',shell='#fff1d9',
  brown='#6a3243',copper='#bb5936',brass='#e98e3f',gold='#ffbf51',peach='#ffe991',cream='#ffffe6',
  ocean='#133563',bay='#135987',sea='#168599',jade='#17bec4',ice='#79f6ed',foam='#d6fffe';
 function horizon(p,kind){
  const {r,poly,line,ring,glow,shine,fade}=p;
  const rand=prng(777+kind.length*134),n=a=>floor(rand()*a);
  const night=kind==='tide',low=night?jade:pink;
  r(-X,0,2*X,112,fade(0,112,ink,navy,night?cobalt:iris,low,night?ice:peach,low,iris,navy,ink));
  for(let i=0;i<1300;i++){
   const x=n(2*X)-X,y=n(49);
   r(x,y,1+n(2),1,i%3===0?foam:lilac);
   if(i%21===0)shine(x,y,1+n(3),cream)
  }
  for(let i=0;i<10;i++){
   const x=47+i*61,v=54-n(12),h=n(29)+8;
   for(const m of [-1,1]){
    poly(navy,m*(x-42),57,m*(x-7),v-5,m*x,v-h,m*(x+19),v,m*(x+39),57);
    poly(cobalt,m*(x-9),v-7,m*x,v-h,m*(x+3),v-h+8,m*(x-3),v-5);
    line(lilac,m*(x-17),v,m*(x-7),v-5,m*x,v-h);
    poly(deep,m*(x-39),56,m*x,56,m*(x+19),83,m*(x+34),56);
    r(m*x-3,v-h-4,7,3,gold);
    r(m*x-1,v-h-11,2,9,ink)
   }
  }
  r(-X,55,2*X,57,fade(55,58,low,night?bay:iris,cobalt,deep,ink));
  for(let i=0;i<660;i++){
   const x=n(2*X)-X,y=56+n(54);
   r(x,y,1+n(26),1,i%2?'#ffecb44d':'#210d6363')
  }
  if(kind!=='view'){
   const x=kind==='kite'?38:-35;
   ring(x,29,14,peach,13,cream);glow(x,29,44,peach);
   if(night)ring(-29,24,12,navy)
  }
 }
 function glitter(p,t){
  const {shine,r}=p;
  for(let i=0;i<44;i++){
   const x=(27+i*137)%503-250,y=6+i*47%98,z=sin(t*2+i*73);
   if(y>56)r(x+4*z,y,4+round(z*3),1,ice);
   shine(x,y,round(3*z),i%2?cream:ice)
  }
 }
 function table(p,y){
  const {r,line,fade}=p;
  r(-X,y-2,2*X,2,ink);r(-X,y,2*X,H-y,fade(y,H-y,brass,copper,brown,plum));
  for(let i=0;i<7;i++){
   r(-X,y+i*8,2*X,1,brown);r(-X,y+i*8+1,2*X,1,i===0?peach:brass);
   for(let m=-5;m<6;m++)line(brown,m*43-i*4,y+8*i,m*43-i*4-4,y+8*i+7)
  }
 }
 function letter(p,t,d){
  const {r,line,poly,rim,ring,star,shine,glow,oval}=p;
  const bird=d.letter==='sky',n=d.done?3:d.fold||0;
  table(p,72);
  oval(1,87,59,7,'#250f3498');
  if(!n){
   const y=round(3*sin(t*3));
   if(bird){
    poly(ink,-62,23,-8,46,-19,5,19,39,28,33,48,32,63,43,35,41,24,61,-8,85,-31,72,-55,86,-34,57);
    poly(lilac,-16,11,21,43,5,55,-6,47);
    poly(cream,-14,14,17,41,4,46);
    poly(cream,-58,28,-32,56,23,54);
    poly(shell,-54,32,10,53,-23,49);
    poly(iris,-32,56,19,54,-8,81,-30,70);
    poly(lilac,-32,58,-52,82,-30,70,10,55);
    poly(shell,-18,69,31,35,47,34,58,41,34,39,22,59,-8,81);
    poly(pink,-8,81,20,57,35,39,22,60);
    line(copper,24,42,33,39,39,36,44,39);r(39,36,3,3,ink);
    line(cream,-59,26+y,-25,38+y,-4,47,14,51)
   }else{
    poly(ink,-67,38,-28,42,0,10,24,42,68,38,34,80,-36,80);
    poly(cream,-31,48,0,14,-2,59);poly(lilac,0,14,28,48,-2,59);
    poly(cream,-62,41,34,56,-33,77);poly(lilac,62,41,-31,77,32,77);
    poly(pink,62,41,20,61,-23,70);line(copper,-58,43,5,53,58,43);
    line(iris,-28,74,20,59,56,46);line(shell,-29,78,27,78,50,59);
    r(-51,81+y,103,2,foam);r(-29,87+y,42,1,ice)
   }
   for(let j=0;j<3;j++){
    const x=(j-1)*15,v=62-[1,0,2][j]*2;
    ring(x,v,7,ink,6,copper,5,rose,4,wine);
    const count=(bird?[1,3,2]:[3,1,2])[j];
    for(let k=0;k<count;k++)r(x+(k*2+1-count)*1.5-1,v-1,2,3,peach)
   }
   shine(-2,58,2,cream);
   glow(0,62,23,gold,'6a')
  }else{
   rim(-55,24,110,59,gold);rim(-51,28,102,50,cream);
   r(-45,33,91,8,red);r(-43,46,30,3,copper);r(-43,51,23,2,brass);
   line(brown,-35,56,-22,56,-35,68,-22,68,-35,56);
   for(let j=0;j<3;j++)ring(1+j*16,56,6,brass,5,ink,4,j===1?ice:peach);
   line(copper,-48,73,47,73);
   if(n<3){
    const m=bird?-1:1;
    poly(ink,-8*m,23,56*m,24,56*m,82,-8*m,82);
    poly(lilac,-4*m,25,54*m,25,54*m,79,-4*m,79);
    poly(shell,4*m,26,53*m,26,20*m,62,4*m,54);
    line(iris,-4*m,25,54*m,79);
    if(n===1)poly(cream,-54*m,26,54*m,26,2*m,60)
   }
   if(n===3){glow(19,56,39,gold,'70');shine(36,53,4+round(sin(t*3)),cream)}
  }
 }
 function tide(p,t,d){
  const {r,line,ring,star,shine,glow}=p;
  const dir=d.done?2:d.dir||0,a=dir*PI/2;
  ring(0,55,50,ink,48,copper,46,gold,44,brown,43,deep,38,brass,36,ink,35,navy);
  for(let i=0;i<48;i++){
   const u=sin(i*PI/24),v=cos(i*PI/24);
   line(i%3?brass:peach,39*u,55+39*v,(i%3?41:44)*u,55+(i%3?41:44)*v)
  }
  for(let i=0;i<4;i++)star(48*sin(i*PI/2),55+48*cos(i*PI/2),6,i===2?ice:peach);
  for(let j=-4;j<=4;j++){
   const y=67+round(sin(j*7)*5),x=j*6;
   r(x-2,55,5,y-54,iris);r(x,y,1,5,pink);r(x-1,58,1,3,peach)
  }
  line(ice,-31,55,31,55);r(-25,52,49,1,jade);
  const pt=(u,v)=>[round(u*cos(a)-v*sin(a)),55+round(v*cos(a)+u*sin(a))];
  const rect=(l,y,w,h,col)=>{
   for(let j=0;j<h;j++)line(col,...pt(l,y+j),...pt(l+w,y+j))
  };
  rect(-6,-29,12,57,ink);rect(-5,-28,10,55,brass);rect(-3,-24,3,48,gold);rect(4,-24,1,48,copper);
  for(const j of [-24,-8,8,18]){rect(-7,j,14,5,ink);rect(-6,j+1,12,2,peach)}
  rect(-10,-33,20,9,ink);rect(-8,-31,16,6,brass);rect(-8,-33,16,2,ice);
  rect(-4,24,8,12,deep);rect(-5,31,10,4,gold);
  ring(0,55,12,ink,10,peach,9,copper,7,ink,5,jade,3,ice);shine(-1,53,2,foam);
  const [u,v]=pt(0,-35);glow(u,v,18,ice);shine(u,v,3+round(sin(t*4)),cream);
  if(dir===2)glow(0,84,38,ice)
 }
 function kite(p,t,d){
  const {r,line,poly,oval,ring,star,shine,glow,rim}=p;
  const j=d.done?4:d.height||1,x=round(4*sin(t*1.4)),y=76-j*9+round(sin(t*2));
  for(let i=1;i<=6;i++){
   const v=76-i*9;
   r(-49,v-1,11,3,ink);r(-48,v,9,1,peach);
   if(i===4){r(-42,v,87,1,'#fff9bc9d');star(-55,v,5,gold)}
   if(i===j)star(-36,v,4,ice)
  }
  line(cream,x,y,10,81);line(ink,x+1,y,11,81);
  for(let i=1;i<7;i++){
   const u=x+round(6*sin(i*.8+t*3)),v=y+14+5*i;
   line(rose,u,v,u+round(3*cos(i*.8+t*3)),v+5);r(u-2,v,5,3,i%2?red:gold)
  }
  for(const a of [19,17,14]){
   const b=round(a*.43);
   poly(a===19?ink:a===17?peach:brass,x,y-a,x+b,y-b,x+a,y,x+b,y+b,x,y+a,x-b,y+b,x-a,y,x-b,y-b)
  }
  for(const m of [-1,1]){
   poly(m<0?brass:gold,x,y-15,x+m*6,y-6,x,y);
   poly(m<0?peach:brass,x+m*15,y,x+m*6,y-6,x,y)
  }
  star(x,y,8,cream);glow(x,y,30,peach,'77');shine(x,y,3,cream);
  table(p,93);oval(0,102,34,6,plum);
  rim(-21,81,42,14,copper);r(-18,83,36,10,peach);
  for(let i=-16;i<18;i+=3)r(i,83,1,9,brass);
  for(const m of [-1,1]){rim(m*21-3,77,7,23,brass);ring(m*21,89,5,ink,4,gold,2,copper)}
  line(gold,21,89,35,93);ring(36,93,5,ink,4,red,2,rose)
 }
 function plate(p,t,d){
  const {r,line,poly,oval,ring,shine,rim,glow,fade}=p;
  const exposed=d.done?2:d.exposure||0,fixed=d.done||d.rinsed;
  r(-X,0,2*X,H,fade(0,H,ink,plum,wine,plum,ink));
  for(let i=-7;i<=7;i++){
   const a=i*44,b=14+round(9*sin(.4*i));
   r(a-14,b,29,41,ink);r(a-11,b+2,23,31,plum);r(a-3,b-7,4,10,brass);
   r(a,b+7,6,15,wine);r(a-6,b+19,14,6,wine)
  }
  for(const m of [-1,1]){
   const x=m*58;
   r(x-1,0,3,27,ink);rim(x-7,21,15,22,wine,rose);rim(x-4,24,9,16,rose,pink);
   r(x-2,26,4,10,pink);glow(x,32,31+round(4*cos(t*3)),red,'ca')
  }
  table(p,86);rim(-59,82,119,21,navy);rim(-54,84,109,13,wine,rose);
  for(let i=0;i<5;i++)r(-46+i*19+sin(t*3+i)*5,89+i%3,13,1,pink);
  const cold=!fixed,light=cold?pink:foam,mid=cold?rose:ice,shadow=cold?wine:bay;
  const y=round(sin(t*2)*2);
  rim(-43,13+y,86,74,shadow,mid);rim(-39,17+y,78,66,cold?plum:ocean,mid);
  r(-35,20+y,70,61,fade(20,64,cold?wine:navy,mid,shadow));
  if(exposed===0)r(-35,20+y,70,61,plum);
  else if(exposed===3)r(-35,20+y,70,61,cream);
  else{
   const x=-8;
   oval(x-11,50+y,13,24,shadow);ring(x-9,35+y,11,ink,9,shadow);
   oval(x,47+y,16,19,ink);oval(x,50+y,12,16,light);
   poly(shadow,x-14,52+y,x-13,35+y,x+11,36+y,x-7,47+y,x-11,57+y);
   poly(ink,x-8,59+y,x-4,69+y,x+12,62+y,x+23,81+y,x-26,81+y,x-17,69+y);
   poly(light,x-10,66+y,x-5,78+y,x,72+y,x+9,65+y,x+18,81+y,x-26,81+y,x-18,70+y);
   poly(shadow,x-5,71+y,x,68+y,x+6,71+y,x+10,80+y,x-4,80+y);
   for(let j=0;j<2;j++){
    const a=x-4+j*10,b=38+y-j;
    ring(a,b,6,ink,5,peach,4,shadow,3,mid);
    shine(a-2,b-2,1,cream);
    line(ink,a+1,50+y,a+5,50+y);r(a+2,51+y,2,3,shadow)
   }
   line(rose,x+3,59+y,x+6,58+y,x+8,58+y);
   poly(ink,x+6,79+y,x+14,66+y,x+35,66+y,x+27,79+y);
   line(mid,x+10,77+y,x+16,68+y,x+30,68+y,x+25,77+y,x+10,77+y);
   const v=49+y+round(sin(4*t)*3),a=7+round(3*cos(4*t));
   poly(light,21,v,21+a,v-8,20+a,v-2,21,v+3,21-a,v-4,20-a,v-10);
   shine(21,v,3,cream);
   if(exposed===1)r(-35,20+y,70,61,'#360932ae')
  }
  poly('#fffcfa33',-32,20+y,-16,20+y,24,79+y,8,79+y);
  for(let i=0;i<3;i++)ring(-12+i*12,94,4,ink,3,i<exposed?peach:plum);
  if(fixed)glow(22,48+y,22,ice)
 }
 function projector(p,t,d){
  const {r,line,poly,ring,rim,shine,glow,star,fade}=p;
  const colours=[gold,pink,ice],beams=d.done?[true,true,true]:d.beams||[];
  r(-X,0,2*X,H,fade(0,H,ink,navy,deep,ink));
  for(let i=-4;i<=4;i++){
   const a=i*92;
   ring(a,46,44,ink,43,brass,41,navy,38,deep);r(a-39,47,79,42,deep);
   r(a-1,9,3,80,brown);r(a-38,45,77,2,copper);
   for(let j=0;j<19;j++)r(a+(j*13)%51-25,22+j*19%54,2,1,lilac)
  }
  rim(-47,9,94,48,copper);
  rim(-43,12,86,41,fade(12,42,ink,navy,cobalt),peach);
  for(let j=0;j<25;j++)r(-37+j*29%71,15+j*19%36,1,1,lilac);
  table(p,94);
  for(const m of [-1,1]){
   const x=51*m,y=74;
   ring(x,y,19,ink,17,brass,15,gold,14,copper,11,navy,4,peach);
   for(let k=0;k<6;k++){
    const a=k*PI/3+t*1.8;
    ring(x+round(9*cos(a)),y+round(9*sin(a)),3,ink,2,deep)
   }
   line(brass,x-14*m,61,8*m,78)
  }
  rim(-38,75,76,28,brown);rim(-34,79,68,18,deep);
  for(let j=0;j<3;j++){
   const x=j*22-22,k=colours[j],on=beams[j];
   ring(x,84,10,ink,9,gold,8,copper,6,deep,5,on?k:navy,2,on?cream:cobalt);
   if(on){
    poly(k+'70',x-2,80,x-11,18,x+12,18,x+2,80);
    poly(k+'ad',x-2,80,x-5,23,x+5,23,x+2,80);
    glow(x,31,42,k,'bb');shine(x,84,4,cream);
    if(j===0){star(x,32,13,peach);ring(x,32,8,gold,6,cream)}
    else if(j===1){star(x,32,12,peach);star(x,32,9,cream)}
    else{ring(x,32,9,cream);ring(x+4,29,8,cobalt)}
    shine(x+round(3*sin(3*t)),61-round(14*sin(4*t)),2,foam)
   }else ring(x,32,6,deep,5,navy)
  }
 }
 function cafe(p,t){
  const {r,line,poly,ring,oval,glow,shine,rim}=p;
  table(p,64);
  oval(-13,86,50,10,plum);oval(-15,83,48,10,pink);oval(-16,80,47,10,cream);
  ring(1,56,17,ink,15,peach,12,plum,10,copper);
  oval(-26,61,27,21,ink);oval(-26,60,25,20,lilac);oval(-29,59,22,19,cream);
  rim(-53,45,54,13,shell);r(-52,53,52,4,brass);r(-52,54,52,2,gold);
  r(-50,58,48,4,cream);r(-3,58,2,5,lilac);
  for(let j=-1;j<2;j++){p.star(-26+j*13,68-abs(j)*3,j===0?8:4,copper);p.star(-26+j*13,68-abs(j)*3,j===0?6:3,gold)}
  oval(-26,43,29,10,ink);oval(-26,42,27,9,peach);oval(-26,42,24,7,brown);oval(-26,44,23,5,copper);
  line(gold,-41,43,-32,46,-23,46,-17,43,-22,41,-30,42);
  for(let i=0;i<3;i++)for(let j=0;j<22;j++){
   const x=-37+i*11+round(2*cos(j*.32+t*3+i));
   r(x,37-j,2,1,j<14?'#fff6ddef':'#fff5db8d')
  }
  oval(27,91,39,10,ink);oval(27,89,38,10,lilac);oval(27,86,37,10,cream);oval(27,87,29,7,copper);
  for(const [a,w,k] of [[0,31,ink],[0,29,copper],[-6,29,brass],[-8,27,peach],[-6,23,gold],[-7,18,brass],[-6,15,peach]]){
   const pts=[];
   for(let j=0;j<10;j++){
    const b=j*PI/5,z=j%2?w*.58:w;
    pts.push(27+round(z*sin(b)),71+a-round(z*.86*cos(b)))
   }
   poly(k,...pts)
  }
  ring(27,65,7,brown,6,red,4,rose);shine(25,63,2,cream);
  for(let i=0;i<21;i++)r(11+i*13%32,57+i*29%21,2,1,cream);
  glow(27,65,26,gold,'52')
 }
 function view(p,t){
  const {r,line,poly,ring,star,shine,glow,rim,oval}=p;
  for(const m of [-1,1]){
   const x=-39,y=56+m*21,col=m===1?ice:peach;
   ring(x,y,17,col,14,cream);glow(x,y,38,col,'d8');
   for(let j=0;j<7;j++)r(x-17+j,m*(8+j*2)+56,12+j*3,1,m===1?jade:pink)
  }
  for(let j=0;j<10;j++)r(-55+j+round(sin(2*t+j)*4),50+j,21-j,1,peach);
  const x=18;
  ring(x,56,36,ink,34,brass,32,gold,30,navy,28,cobalt);
  for(const m of [-1,1]){
   poly(ink,x-40,56,x-26,56+m*10,x+22,56+m*9,x+40,56);
   for(let j=-2;j<=2;j++){
    const u=x+j*9,h=round(sqrt(30*30-(j*9)**2));
    line(ink,x,56+m*30,u,56+m*h,u,56);
    r(u-2,m<0?44:59,5,11,ink);r(u-1,m<0?46:61,3,7,m<0?peach:ice)
   }
   r(x-7,m<0?17:88,14,7,ink);r(x-5,m<0?18:89,11,4,gold);
   line(gold,x,56+m*33,55,56+m*48);
   poly(ink,x,56+m*24,51,56+m*48,57,56+m*39,x+10,56+m*18);
   poly(brass,x+4,56+m*24,51,56+m*45,54,56+m*40,x+10,56+m*20);
   line(peach,x+4,56+m*24,51,56+m*45);
   ring(54,56+m*43,7,ink,6,gold,4,sea,3,ice);
   star(x,m<0?38:74,5,peach)
  }
  rim(-19,53,76,6,brass);
  for(let j=0;j<15;j++){
   const u=-18+j*5;
   r(u,55,3,1,peach);r(u+round(5*sin(t+j)),59+j*3,13,1,'#adeefe65')
  }
  shine(54,11,4+round(sin(t*4)),foam)
 }
 function find(p,t){
  const {r,line,poly,ring,rim,star,shine,glow,oval,fade}=p;
  table(p,76);
  oval(0,95,62,8,plum);
  rim(-43,26,86,53,copper);rim(-39,29,78,43,navy);rim(-35,33,70,35,fade(33,35,deep,navy,cobalt));
  for(const m of [-1,1]){star(m*29,41,4,peach);line(gold,m*31,49,m*31,61,m*22,61)}
  rim(-48,77,96,19,copper);rim(-51,71,102,9,brass);rim(-47,73,94,4,wine);
  ring(0,84,10,ink,9,brass,7,gold,5,brown);star(0,84,4,cream);
  const v=51+round(4*sin(t*2));
  for(const [col,h] of [[rose,41],[gold,29],[cream,19]])poly(col,0,v-8,51-h*.7,v-h,42-h*.7,v-h+15,61-h*.5,v-h+6,4,v+12);
  poly(ink,-20,v-5,-11,v-17,5,v-19,19,v-6,13,v+11,-1,v+19,-18,v+7);
  poly(iris,-17,v-4,-8,v-15,4,v-16,15,v-5,10,v+10,-1,v+16,-16,v+6);
  poly(ice,-17,v-4,-7,v-14,4,v-16,0,v,-16,v+6);poly(foam,-8,v-14,5,v-15,-2,v);
  poly(cobalt,-1,v+16,-1,v,15,v-5,10,v+9);line(lilac,-16,v+6,-1,v,15,v-5);
  glow(0,v,36,ice,'af');shine(-7,v-10,5+round(2*sin(t*5)),foam);
  for(let j=0;j<6;j++)shine(18+j*7,v-18-round(j*4),round(3*sin(j+t*3)),peach)
 }
 function photo(p,t){
  const {r,line,poly,rim,oval,ring,star,shine,glow,fade}=p;
  r(-X,0,2*X,H,fade(0,H,ink,navy,bay,deep,ink));
  for(let j=-4;j<=4;j++){
   const x=114*j;
   rim(x-57,3,114,103,ink);
   for(let a=0;a<2;a++)for(let k=0;k<11;k++)r(x-50+k*10,a?101:5,6,4,peach);
   rim(x-54,12,108,86,deep,cobalt);rim(x-51,15,102,61,fade(15,61,ice,jade,bay,ink),ice);
   for(let k=0;k<12;k++){
    const u=x+k*8-46,v=52+round(sin(k*32)*8);
    r(u-3,v,7,76-v,ocean);r(u-2,v+4,2,3,ice)
   }
   r(x-48,68,96,6,navy)
  }
  for(let j=0;j<15;j++){
   const u=round(((17*j+24*t)%99)-48),v=21+j*23%29+round(2*sin(t*2+j));
   oval(u,v,4,2,ocean);r(u-6,v-2,2,5,ocean);r(u+2,v-1,1,1,cream)
  }
  for(let j=0;j<22;j++){
   const x=(47*j)%97-48,y=round(69-(17*j+t*9)%51);
   ring(x,y,j%2?2:1,ice,1,jade);r(x,y,1,1,foam)
  }
  for(const m of [-1,1]){
   r(m*26-2,14,5,58,deep);r(m*26-1,14,1,58,cobalt);
   line('#9cfffba6',m*22-10,16,m*22+5,49);line('#9cfffba6',m*22-7,16,m*22+2,36)
  }
  rim(-47,44,29,25,navy);rim(-45,46,25,19,ocean,ice);
  line(ice,-43,54,-37,54,-34,49,-31,61,-27,54,-22,54);
  rim(-35,69,6,5,cobalt);rim(-41,73,18,4,navy);
  rim(13,57,27,20,cobalt);rim(17,60,19,12,ink,ice);star(26,66,4,ice);
  for(const i of [12,21,30]){r(i,78,5,2,peach);r(i+1,79,3,1,rose)}
  rim(-52,77,104,7,brass);r(-52,84,104,13,navy);
  poly(ink,-15,71,6,70,18,89,-13,89);poly(shell,-14,72,5,71,15,87,-12,87);
  for(let i=0;i<3;i++)r(-10+i,76+3*i,15+i,1,copper);
  glow(1,77,32,peach,'67');shine(8,75,3+round(sin(3*t)),cream)
 }
 const scenes={letter,tide,kite,plate,projector,cafe,view,find,photo};
 let frame,sky,active,previous;
 return (ctx,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const tick=floor(max(0,t||0)/100);
  const key=[kind,tick,d.letter,d.fold,d.height,d.dir,d.exposure,d.rinsed,d.beams?.join(''),d.done].join('/');
  if(!frame){frame=tileCanvas(X*2,H);sky=tileCanvas(X*2,H)}
  if(active!==kind){
   const c=sky.getContext('2d');
   c.save();c.translate(X,0);horizon(skyPixels(c,H),kind);c.restore();
   active=kind
  }
  if(previous!==key){
   const c=frame.getContext('2d'),p=skyPixels(c,H),s=tick*.1;
   c.drawImage(sky,0,0);c.save();c.translate(X,0);
   glitter(p,s);scenes[kind](p,s,d);c.restore();previous=key
  }
  const width=min(2*X,max(144,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);ctx.restore()
 }
})();
