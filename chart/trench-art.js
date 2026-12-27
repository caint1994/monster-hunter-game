'use strict';
// Route 12 · The Fourth Knock. Instruments stay in the central 144 pixels.
// Wider views reveal the trench walls and the neighbourhood beyond the glass.
const drawTrenchCard=(()=>{
 const {PI,round,abs,floor,cos,sin,max,min,sqrt}=Math,H=112,X=352,T=PI*2;
 const ink='#080d2a',deep='#131949',dusk='#323265',slate='#586898',steel='#919fd2',mist='#d4e0ff',
  abyss='#08234d',sea='#104773',tide='#117799',jade='#11bab9',mint='#5bf6d4',foam='#b9fff1',
  blue='#3b8cf8',ice='#6eeaff',iris='#7554ce',lilac='#ce9bff',magenta='#bc4fb1',pink='#ff9ccd',
  wine='#78224f',red='#d63854',rose='#ff6667',salmon='#ffa77d',plum='#502344',rust='#984249',
  copper='#c75e3a',brass='#ee903b',gold='#ffcc53',sand='#ffe892',cream='#fff9d4',white='#ffffff';
 const sides=[-1,1];
 function fern(p,x,y,h,n,colour){
  const {r,line,oval,glow}=p;
  const [a,b,c]=colour;
  for(let i=-2;i<=2;i++){
   let u=x,v=y;
   for(let j=0;j<3;j++){
    const dx=round(i*h/10+(n(7)-3)),dy=-round(h*(3-abs(i)*.35)/9);
    for(let z=0;z<3;z++)line(z===0?b:a,u+z,v,u+dx+z,v+dy);
    u+=dx;v+=dy;
    const m=i===0?j%2?1:-1:i>0?1:-1;
    if(j<2){
     line(a,u,v,u+6*m,v-2,u+6*m,v-6);
     line(b,u,v-1,u+5*m,v-3,u+5*m,v-6);
     r(u+5*m-1,v-7,3,2,c)
    }
   }
   oval(u+1,v,2,2,b);r(u,v-2,2,2,c);glow(u,v,7,b,'7f')
  }
 }
 function trench(p,id){
  const {r,poly,oval,line,fade,glow}=p,rand=prng(58123+id*97),n=a=>floor(a*rand());
  const palette=[
   [foam,jade,tide,sea,abyss,ink],
   [ice,blue,sea,abyss,deep,ink],
   [lilac,iris,dusk,deep,abyss,ink],
   [mint,'#1198a0','#0b567e',abyss,deep,ink]
  ][id%4];
  r(-X,0,2*X,H,fade(0,H,...palette));
  for(let j=0;j<450;j++){
   const x=n(X*2)-X,y=floor(rand()**2*14),z=n(19)+2;
   r(x,y,z,1,n(4)?palette[0]+'65':sea+'34')
  }
  for(let j=0;j<30;j++){
   const x=n(X*2)-X,y=n(45)+50,z=2+n(19),k=round(x*.2)+((id%3)-1)*24;
   poly(fade(0,y,foam+'5e',foam+'00'),x,0,x+z,0,x+k+2*z,y,x+k,y)
  }
  for(let j=0;j<1200;j++)r(n(X*2)-X,n(H),1,1,[ice,mint,palette[0]][n(3)]+'6f');
  // Arches of an old aqueduct and stacked, lit apartment windows.
  for(const m of sides){
   for(let i=0;i<8;i++){
    const x=m*(37+i*46),y=54+round(11*sin(i+id));
    r(x-24,y,48,6,sea);r(x-24,y,48,1,tide);r(x-4,y,8,44,abyss);
    for(const s of sides)for(let k=0;k<19;k++)r(x+s*(k+4),y+4,1,round(20-sqrt(400-(k-20)**2)),sea);
    const h=10+n(18);r(x-7,y-h,14,h,sea);oval(x,y-h,7,7,sea);
    r(x-1,y-h-12,2,9,sea);r(x-1,y-h-13,2,2,sand);
    for(let u=-4;u<=4;u+=4)for(let j=0;j<h-3;j+=5)r(x+u,y-h+j,2,2,n(5)?tide:sand)
   }
   for(let j=0;j<16;j++){
    const x=m*(49+j*21+n(7)),y=61+n(23);
    oval(x,y,11,9,abyss);r(x-11,y,23,40,abyss);r(x-7,y-10,11,1,tide);
    r(x-3,y-8,6,1,sea);
    for(let k=-2;k<=2;k++)for(let i=0;i<6;i++)r(x+k*4,y+i*4,2,2,n(4)?sea:n(3)?jade:gold)
   }
  }
  for(let x=-X;x<X;x+=3){
   const y=round(87+6*sin(x*.04+id)+4*sin(x*.17)+n(4));
   r(x,y,3,H-y,deep);r(x,y,3,2,slate);
   r(x,y+2,3,3,dusk);r(x,y+n(20),3,1,iris)
  }
  for(const m of sides){
   for(let i=0;i<11;i++){
    const x=m*(69+i*29),y=89+n(15);
    for(let j=-4;j<=4;j++){
     const h=n(30)+13;
     for(let k=0;k<h;k++){
      const u=x+round(j*k*.16+2*sin(k*.27+j*.8));
      r(u-2,y-k,4,1,abyss);r(u-1,y-k,1,1,k>h-4?jade:tide)
     }
    }
    fern(p,x,y,16+n(17),n,(i+id+(m+1)/2)%2?[iris,magenta,pink]:[wine,rose,sand]);
    for(let k=0;k<8;k++){
     const u=x+n(28)-14,v=y+n(8);
     oval(u,v,9,5,ink);oval(u,v-3,8,3,dusk);r(u-4,v-6,6,1,iris)
    }
   }
   for(let i=0;i<45;i++){
    const x=m*(51+n(X-55)),y=98+n(14);
    oval(x,y,3,2,ink);r(x-1,y-2,2,1,n(3)?mint:pink)
   }
  }
  glow(0,42,69,palette[0],'57')
 }
 function swim(p,t){
  const {r,oval,line,shine}=p;
  for(let i=0;i<32;i++){
   const m=i%2?1:-1,x=round(((i*129+t*(8+i%5))%718-359)*m);
   const y=round(22+(i*13)%49+2*sin(i+t*2));
   const k=y<44?sea:abyss;
   oval(x,y,4,2,k);line(k,x-3*m,y,x-6*m,y-2,x-6*m,y+2,x-3*m,y);r(x+2*m,y-1,1,1,foam)
  }
  for(let i=0;i<50;i++){
   const x=round((i%2?1:-1)*(47+(i*79)%217)+3*cos(t*2+i)),y=round(115-(i*71+t*(8+i%6))%120);
   if(i%3){
    r(x,y,2,1,foam);r(x-1,y+1,1,2,ice);r(x+2,y+1,1,2,jade);r(x,y+3,2,1,jade)
   }else shine(x,y,round(2*sin(t+i*5)),mint)
  }
 }
 // Enamel, pressed brass and thick glass recur on the old city machines.
 function port(p,x,y,a,cold=false){
  const {ring,glow,line,r}=p;
  ring(x,y,a,ink,a-1,cold?mist:gold,a-3,cold?slate:rust,a-4,ink,a-5,sea,a-6,tide);
  for(let i=0;i<8;i++){
   const u=x+(a-2)*cos(i*T/8),v=y+(a-2)*sin(i*T/8);
   r(u-1,v,2,2,plum);r(u-1,v,2,1,cold?white:sand)
  }
  const z=a-6;
  line(mint,x-z+1,y-1,x-z+4,y-6,x-1,y-z+1,x+3,y-z+1);
  r(x-5,y-5,3,2,white);r(x-7,y-2,2,2,foam);
  glow(x+1,y+4,z,mint)
 }
 function lamp(p,x,y,k,a=4,on=true){
  p.ring(x,y,a+2,ink,a+1,brass,a,on?k:dusk,a-2,on?cream:slate);
  if(on){p.glow(x,y,a*4,k,'bb');p.shine(x,y,a-1,white)}
 }
 function pipe(p,x,y,w,h,cold=false){
  const {r,rim}=p;
  rim(x,y,w,h,cold?slate:rust,cold?mist:sand,ink);
  r(x+2,y+1,w-4,h-3,cold?steel:copper);
  if(w>h)r(x+2,y+1,w-4,2,cold?mist:gold);
  else r(x+1,y+1,2,h-2,cold?mist:gold)
 }
 function city(p,x,y,w,h,motion){
  const {line,r,oval,glow}=p;
  oval(x,y,w,h,abyss);oval(x,y,w-2,h-2,tide);oval(x,y,w-3,h-3,sea);
  for(let j=-9;j<=9;j++){
   const u=x+round(j*w*.092),a=round(w*.054),b=round(h*(1-abs(j)/15)*(.57+.25*cos(j*7)));
   r(u-a,y-b,2*a+1,b+2,abyss);oval(u,y-b,a,a,abyss);
   r(u,y-b-a-5,1,5,tide);r(u,y-b-a-6,1,2,sand);
   for(let i=3;i<b;i+=4)for(const s of sides)r(u+s*2-1,y-b+i,2,2,(j+i*s)%3?jade:gold)
  }
  for(let j=-4;j<=4;j++){
   let a=x,b=y-h+1;
   for(let v=1;v<h;v++){
    const u=x+round(j*w*.25*sqrt(1-(1-v/h)**2));
    line(j===-4?foam:ice+'8c',a,b,u,y-h+v);a=u;b=y-h+v
   }
  }
  r(x-w,y,2*w+1,h+1,abyss);r(x-w,y,2*w+1,2,jade);r(x-w,y+2,2*w+1,1,foam);
  for(let j=-3;j<=3;j++)r(x+round(j*w*.29)-1,y+6,3,3,gold);
  glow(x-w*.43,y-h*.87,19,mint);p.shine(x-w*.43,y-h*.87,3+round(2*cos(motion*3)),foam)
 }
 function divingBell(p,x,y,t){
  const {r,line,oval,rim,glow,poly}=p;
  for(let u=-2;u<3;u++)r(x+u,0,1,y-18,u===-1?gold:u===0?copper:ink);
  for(let v=0;v<y-19;v+=6)line(rust,x-2,v,x+1,v+3);
  pipe(p,x-6,y-35,13,11);
  for(const m of sides){
   const u=x+m*26;
   poly(foam+'37',u-2,y-1,u+m*53,y+6,u+m*39,y+21,u+1,y+7);
   pipe(p,u-3,y-6,7,13);lamp(p,u,y+1,mint,4)
  }
  oval(x,y-3,25,25,ink);oval(x,y-3,23,23,gold);oval(x,y-2,22,21,copper);
  r(x-25,y-3,51,28,ink);r(x-23,y-3,47,24,rust);
  r(x-21,y-5,42,25,copper);
  for(let i=-20;i<=20;i++){
   const a=round(sqrt(21**2-i*i));
   r(x+i,y-3-a,1,a+22,i<-11?gold:i<-7?brass:i<6?copper:i<18?rust:plum)
  }
  for(let i=-2;i<=2;i++){
   const a=y-4-round(sqrt(21**2-i*i*81));
   line(ink,x+5*i,y-23,x+9*i,a+5,x+10*i,y-3,x+10*i,y+20);
   line(gold,x+5*i+1,y-23,x+9*i+1,a+6,x+10*i+1,y-3,x+10*i+1,y+20)
  }
  pipe(p,x-12,y-28,25,5);pipe(p,x-24,y-9,49,5);
  pipe(p,x-27,y+16,55,7);rim(x-19,y+24,39,3,ink,brass);
  for(let i=-3;i<=3;i++)r(x+7*i-1,y+19,2,2,plum);
  port(p,x,y,15);glow(x,y+28,18,mint,'8e');
  for(const m of sides)line(foam+'9f',x+5*m,y+30,x+m*13,y+30,x+19*m,y+28+2*sin(5*t))
 }
 function sub(p,x,y,t){
  const {r,line,oval,ring,rim,poly,glow}=p;
  poly(foam+'39',x+26,y,x+82,y-13,x+82,y+27,x+26,y+7);
  pipe(p,x-11,y-28,6,12,true);pipe(p,x-10,y-30,13,5,true);r(x+3,y-30,2,5,mint);
  rim(x-16,y-20,22,12,slate,mist);r(x-14,y-18,17,4,abyss);
  for(let i=-2;i<2;i++)r(x+i*4,y-17,2,2,i===1?rose:ice);
  const h=round(4+8*abs(cos(7*t)));
  oval(x-42,y,4,h,ink);oval(x-42,y,2,h-1,steel);
  pipe(p,x-43,y-3,19,7);
  for(const m of sides){
   poly(ink,x-7,y,x-32,y+m*18,x-42,y+m*19,x-37,y+m*4);
   poly(red,x-10,y,x-32,y+m*16,x-39,y+m*17,x-35,y+m*5);
   line(salmon,x-34,y+m*5,x-37,y+m*14)
  }
  oval(x,y,36,17,ink);oval(x,y,34,15,slate);oval(x,y-3,32,12,steel);oval(x,y-6,26,8,mist);
  r(x-30,y+5,58,4,red);r(x-30,y+5,54,1,salmon);
  for(const a of [-22,-10])ring(x+a,y-1,6,ink,5,steel,4,deep,3,jade,2,mint);
  port(p,x+14,y-1,15,true);lamp(p,x+34,y+3,ice,4);
  pipe(p,x-14,y+13,9,7,true);pipe(p,x+14,y+13,9,7,true);
  pipe(p,x-22,y+20,51,4,true);
  for(let j=0;j<10;j++){
   const f=(j*.1+t*.47)%1,u=x-45-round(26*f),v=y-round(25*f)+round(3*sin(j*17));
   ring(u,v,2,ice,1,sea);r(u-1,v-1,1,1,white)
  }
  glow(x+36,y+3,20,mint)
 }
 function arrival(p,t,d){
  city(p,21,102,54,35,t);
  const y=42+round(3*sin(t*1.8));
  if(d.bell)divingBell(p,-14,y,t);else sub(p,-11,y,t)
 }
 function sonar(p,t,d){
  const {ring,line,oval,r,poly,glow,shine}=p,x=-11,y=55;
  pipe(p,-63,19,117,73,true);pipe(p,-67,27,125,56);
  p.rim(-64,26,120,59,deep,brass);
  for(let i=0;i<5;i++)r(-63,30+i*11,5,4,i%2?rust:gold);
  ring(x,y,52,ink,50,gold,49,rust,46,ink,44,'#08403e',41,'#032b37');
  for(let i=0;i<48;i++){
   const a=i*T/48,b=i%4?45:43;
   line(i%4?brass:cream,x+47*cos(a),y+47*sin(a),x+b*cos(a),y+b*sin(a))
  }
  for(let a=10;a<=40;a+=10)for(let k=0;k<=round(a*7);k++){
   const b=k*T/round(a*7);
   r(x+cos(b)*a,y+sin(b)*a,1,1,jade+'99')
  }
  for(let i=0;i<8;i++)line('#0f6053',x,y,x+40*cos(T*i/8),y+40*sin(T*i/8));
  const a=t*1.8-1;
  for(let j=0;j<17;j++){
   const b=a-j*.067;
   poly('#45ff8d'+(66-j*3).toString(16),x,y,x+40*cos(b),y+40*sin(b),x+40*cos(b-.067),y+40*sin(b-.067))
  }
  line('#8affad',x,y,x+41*cos(a),y+41*sin(a));glow(x,y,24,'#64ff98','55');
  const pick=d.channel??0;
  for(const [i,[u,v]] of [[-23,-12],[15,18],[9,-28]].entries()){
   const on=d.done||i===pick;
   lamp(p,47,33+i*22,mint,6,on);
   ring(x+u,y+v,3,on?mint:jade,2,on?cream:tide);
   if(on){glow(x+u,y+v,14,mint);shine(x+u,y+v,4+round(2*sin(t*4)),white)}
  }
  shine(x,y,3,foam)
 }
 function chime(p,x,y,z,k,on,t){
  const {line,r,ring,poly,oval,glow,shine}=p;
  r(x-1,0,3,y-16,ink);r(x,0,1,y-16,brass);
  for(let i=y-23;i>0;i-=6)r(x-2,i,5,2,gold);
  ring(x,y-17,5,ink,4,gold,2,rust);
  if(on)glow(x,y,32,k,'bc');
  oval(x,y-1,z-2,z-1,ink);oval(x,y-1,z-4,z-3,k);
  for(const m of sides){
   poly(ink,x,y-7,x+m*(z-3),y-6,x+m*z,y+8,x+m*(z+3),y+14,x,y+15);
   poly(k,x,y-7,x+m*(z-5),y-6,x+m*(z-2),y+9,x+m*z,y+12,x,y+13);
   line(m<0?white:plum+'7e',x+m*3,y-11,x+m*6,y-7,x+m*8,y+10)
  }
  pipe(p,x-z+2,y-9,2*z-3,3);pipe(p,x-z-2,y+9,2*z+5,5);
  oval(x,y+16,z+2,4,ink);oval(x,y+16,z,2,rust);
  ring(x+(on?round(3*sin(8*t)):0),y+19,5,ink,4,gold,2,sand);
  p.star(x,y,6,ink);p.star(x,y,4,cream);
  if(on){
   shine(x,y,4+round(2*sin(5*t)),white);
   for(const m of sides)for(let j=0;j<2;j++)line(cream,x+3*m,y+26+j*4,x+10*m,y+24+j*4,x+15*m,y+21+j*4)
  }
 }
 function reef(p,t,d){
  const rand=prng(168),n=a=>floor(rand()*a);
  for(let i=-2;i<=2;i++)fern(p,i*29,110,25+n(12),n,i%2?[wine,rose,sand]:[tide,jade,foam]);
  for(const [i,k] of [pink,gold,mint].entries())chime(p,42*i-42,[57,39,52][i],14+(i%2)*2,k,d.done||i===d.last,t)
 }
 function wreck(p,t,d){
  const {r,ring,poly,line,oval,glow,shine}=p;
  // Broken skylights and a listing wheelhouse.
  for(let i=-5;i<=5;i++){
   const x=i*32,y=9+i*2;
   pipe(p,x,y,6,79,true);pipe(p,x,y,33,5);
   line(foam+'9b',x+8,y+6,x+18,y+23,x+26,y+27);
   if(i%2)poly(ice+'4c',x+6,y+6,x+30,y+6,x+22,y+16,x+16,y+10,x+15,y+24)
  }
  for(const m of sides){
   const x=m*65,y=70+m*7;
   for(let i=0;i<12;i++){
    const a=i*T/12;
    line(brass,x,y,x+26*cos(a),y+26*sin(a));
    oval(x+26*cos(a),y+26*sin(a),2,2,gold);
    for(let k=0;k<3;k++)line(k?rust:gold,x+(19+k)*cos(a),y+(19+k)*sin(a),x+(19+k)*cos(a+T/12),y+(19+k)*sin(a+T/12))
   }
   ring(x,y,7,ink,6,brass,3,rust)
  }
  poly(ink,-X,53,X,103,X,112,-X,112);
  for(let i=0;i<3;i++)line(i===0?gold:rust,-X,55+i*9,X,105+i*9);
  pipe(p,-19,61,38,38);pipe(p,-32,94,65,10);
  for(let j=-3;j<=3;j++)r(j*8,98,2,2,plum);
  ring(0,55,41,ink,39,gold,38,copper,36,plum,34,sand,32,cream,23,brass,22,ink,20,deep);
  const angle=i=>PI*(i-1.5)*.24;
  for(let i=-8;i<=8;i++){
   const a=i*PI/16;
   line(i<0?red:tide,24*sin(a),55-24*cos(a),29*sin(a),55-29*cos(a))
  }
  for(let j=0;j<4;j++){
   const a=angle(j);
   ring(28*sin(a),55-28*cos(a),5,ink,4,j<2?red:jade,2,j===(d.dir??0)?white:plum)
  }
  for(let j=0;j<7;j++)r(5*j-16,68+round(4*sin(j*.52)),3,2,j%2?ice:gold);
  const a=angle(d.dir??0),x=round(43*sin(a)),y=55-round(43*cos(a));
  for(let i=-4;i<=4;i++)line(i===-4||i===4?ink:i<0?sand:copper,i,55,x+i,y);
  ring(0,55,12,ink,10,brass,9,rust,6,gold,3,cream);
  ring(x,y,10,ink,8,wine,7,red,5,rose);ring(x-2,y-2,3,salmon,1,cream);
  glow(x,y,15,rose,'70');shine(x-3,y-3,2+round(2*sin(t*3)),white)
 }
 function current(p,t,d){
  const {line,poly,ring,r,glow,shine}=p,x=0,y=54;
  for(let j=0;j<17;j++){
   const n=j%3+1;
   for(let i=-4;i<4;i++){
    const u=round(i*96+(64*t+j*31)%96)-43,v=round(8+j*6+4*cos(j+t*2));
    line(foam+'7e',u-32,v,u-13,v,u-6,v-2,u+2*n,v-2);
    line(mint,u+8*n,v-4,u+8*n+4,v-2,u+8*n,v)
   }
  }
  pipe(p,-6,71,13,32);pipe(p,-23,98,47,7);
  ring(x,y,46,ink,44,brass,42,sand,41,rust,39,ink,37,sea,35,abyss);
  for(let i=0;i<32;i++){
   const a=i*T/32,h=i%4?39:36;
   line(i%4?gold:white,x+42*cos(a),y+42*sin(a),x+h*cos(a),y+h*sin(a))
  }
  for(let j=0;j<4;j++){
   const a=j*T/4;
   lamp(p,44*sin(a),y-44*cos(a),mint,4,j===(d.dir??0));
   const f=t*2.5+a;
   for(let i=0;i<10;i++){
    const k=f+i*.069,b=18+round(15*sin(i*PI/10));
    line(i===0?ice:i<5?jade:tide,10*cos(k),y+10*sin(k),b*cos(k),y+b*sin(k))
   }
  }
  const a=(d.dir??0)*PI/2;
  function pointer(col,z){
   const path=[];
   for(const [u,v] of [[0,-34],[15,-11],[6,-13],[6,20],[11,27],[-11,27],[-6,20],[-6,-13],[-15,-11]]){
    path.push(round(z*(u*cos(a)-v*sin(a))),y+round(z*(u*sin(a)+v*cos(a))))
   }
   poly(col,...path)
  }
  pointer(ink,1.08);pointer(sand,1);pointer(rose,.81);
  ring(0,y,10,ink,8,gold,6,rust,3,cream);
  const u=32*sin(a),v=y-32*cos(a);
  glow(u,v,14,gold);shine(u,v,3+round(sin(t*3)),white)
 }
 function vents(p,t,d){
  const {r,line,poly,ring,oval,rim,glow,shine}=p;
  for(const m of sides)for(let j=0;j<3;j++){
   const x=m*(40+j*19),y=63-15*j+14*(j%2);
   poly(ink,x-22,112,x-14,y+30,x-9,y,x+9,y,x+11,y+14,x+23,112);
   poly(dusk,x-11,112,x-8,y,x+7,y,x+4,y+18,x+12,y+37);
   line(red,x-5,y,x+2,y+13,x-3,y+17,x+3,y+27,x+2,y+37);
   for(let i=0;i<11;i++){
    const s=(i/11+t*.54)%1,u=x+round(5*sin(i+4*s)),v=y-round(43*s),a=round(4+8*s);
    oval(u,v,a,a,rose+'47');oval(u,v,a-3,a-3,brass+'57');
    r(u+3,v,2,3,gold)
   }
   oval(x,y,11,5,ink);oval(x,y,9,3,rose);oval(x,y,7,2,cream);glow(x,y,28,rose,'cf');
   shine(x+2,y-4,round(3+sin(t*5)),sand)
  }
  pipe(p,-7,66,15,34,true);pipe(p,-21,96,43,8,true);
  for(const m of sides){
   pipe(p,m<0?-44:11,77,34,8,true);
   pipe(p,m*24-4,64,8,28,true);lamp(p,m*24,82,rose,4)
  }
  const x=0,y=46;
  ring(x,y,39,ink,37,mist,36,slate,33,ink,31,wine,28,plum);
  for(let i=0;i<100;i++){
   const a=(i/99-.5)*PI*1.5;
   line(i<27?ice:i<70?gold:rose,23*sin(a),y-23*cos(a),29*sin(a),y-29*cos(a))
  }
  for(let i=0;i<=6;i++){
   const a=(i-3)*PI/4;
   line(cream,19*sin(a),y-19*cos(a),28*sin(a),y-28*cos(a));
   ring(25*sin(a),y-25*cos(a),2,cream,1,white)
  }
  const v=d.pressure??0,a=(v-3)*PI/4;
  poly(cream,27*sin(a),y-27*cos(a),-4*cos(a),y-4*sin(a),4*cos(a),y+4*sin(a));
  ring(0,y,8,ink,6,red,4,rose,2,white);
  rim(-16,y+11,33,7,ink,red);for(let i=0;i<6;i++)r(-14+i*5,y+13,4,3,i<v?rose:plum);
  glow(0,y,31,red,v>=5?'94':'40')
 }
 function crystal(p,x,y,h,z,k){
  const {line,poly,glow}=p;
  const s=h<0?-1:1,u=x+z,v=y-h;
  poly(ink,x-10,y,u-8,v+s*13,u,v,u+9,v+s*12,x+9,y);
  poly(iris,x-8,y,u-7,v+s*13,u,v+s*2,u+7,v+s*13,x+7,y);
  poly(k,x-5,y,u-6,v+s*14,u,v+s*3,u+1,v+s*16,x,y);
  poly(foam,u-6,v+s*14,u,v+s*3,u+6,v+s*12,u,v+s*16);
  line(ice,u+6,v+s*14,x+6,y);
  glow(u,v,16,k,'b4')
 }
 function cave(p,t,d){
  const {r,ring,glow,shine,rim}=p;
  for(const m of sides)for(let i=0;i<9;i++){
   const u=m*(31+14*i);
   crystal(p,u,112,41+(i*19)%43,-5*m,i%2?blue:ice);
   crystal(p,u,0,-17-(4*i)%21,m*8,i%2?iris:lilac)
  }
  for(const m of sides)for(let j=0;j<3;j++){
   const on=d.done||d.last===j;
   for(let i=-32;i<=32;i++){
    const a=i*.022,z=31+7*j+round(2*sin(t*4-j));
    r(m*z*cos(a),53+z*sin(a),2,2,on?white:ice+'85')
   }
  }
  r(-3,0,7,26,ink);r(-1,0,2,26,gold);
  pipe(p,-8,17,17,11,true);
  rim(-15,25,31,49,slate,mist);rim(-12,29,25,43,ink,jade);
  for(let i=0;i<8;i++){
   const y=32+i*5;
   r(-10,y,21,3,i===d.last*3||d.done?white:ice);r(-8,y,9,1,foam)
  }
  for(const m of sides)pipe(p,m*17-3,35,6,32,true);
  pipe(p,-15,73,31,6);ring(0,80,10,ink,8,brass,6,jade,4,mint);
  glow(0,47,37,ice);shine(-5,43,3+round(2*cos(t*4)),foam);
  for(let i=0;i<3;i++)lamp(p,i*19-19,99,[pink,gold,mint][i],5,d.done||d.last===i)
 }
 function lab(p,t,d){
  const {r,line,poly,ring,rim,glow}=p;
  for(const m of sides)for(let j=0;j<5;j++){
   const x=m*(68+44*j);
   pipe(p,x-4,0,8,93,true);pipe(p,x-22,80,44,8,true);
   lamp(p,x,15,m<0?ice:rose,3);
   line(foam+'68',x+6,7,x+24,29,x+31,32)
  }
  r(-X,88,2*X,24,deep);r(-X,88,2*X,3,steel);r(-X,94,2*X,1,ice);
  rim(-56,22,112,74,slate,mist);rim(-52,25,104,57,ink,steel);
  const notes=d.notes||[];
  for(const m of sides){
   const x=26*m,y=36;
   ring(x,y,24,ink,22,mist,21,slate,19,steel,17,deep,15,rust,13,plum);
   for(let j=0;j<5;j++){
    const a=t*1.7+j*T/5+notes.length*.45;
    ring(x+11*cos(a),y+11*sin(a),6,steel,4,dusk,3,deep)
   }
   ring(x,y,7,ink,5,sand,3,rust);
   line(gold,x+m*17,43,x+m*12,63,x,68,0,68);
   ring(x+m*12,63,4,steel,3,slate,1,gold);
   r(x+13,74,8,2,jade)
  }
  rim(-19,58,38,20,sea,mint);
  for(let i=0;i<16;i++){
   const h=round(1+abs(sin(t*6+i)*cos(t*2+i*.35))*11);
   r(-15+i*2,73-h,1,h,i%3?mint:gold)
  }
  for(let i=0;i<3;i++){
   const u=28*i-28,k=[rose,mint,lilac][i],on=d.done||notes.at(-1)===i;
   rim(u-11,84,22,12,on?k:dusk,k);
   poly(on?white:k,u-3,86,u+4,90,u-3,94);
   if(on)glow(u,90,18,k)
  }
  for(const [i,v] of notes.entries())r(-12+i*6,23,4,4,[rose,mint,lilac][v]||sand)
 }
 function buoy(p,t,d){
  const {r,line,poly,ring,rim,oval,glow,shine}=p;
  const y=round(3*sin(t*1.75));
  for(let i=y+87;i<=119;i+=8){
   const u=round(2*sin(t*2+i*.14));
   oval(u,i,5,7,ink);oval(u,i,3,6,steel);oval(u,i,1,4,ink)
  }
  pipe(p,-5,y+14,11,64,true);
  for(const m of sides){
   for(let k=0;k<4;k++)line(k?brass:ink,14*m+k,y+30,26*m+k,y+74);
   for(let j=0;j<3;j++){
    const a=1.9*t+j,radius=14+9*(a%3);
    for(let i=-15;i<16;i++)r(m*radius*cos(i*.04),y+16+radius*sin(i*.04),1,2,ice+'ca')
   }
  }
  lamp(p,0,15+y,rose,7);
  pipe(p,-14,y+24,29,4);
  rim(-46,y+34,92,26,slate,mist);rim(-43,y+36,86,21,ink,steel);
  for(const [i,k] of [rose,gold,mint].entries()){
   const x=(i-1)*29,on=d.done||d.lights?.[i];
   ring(x,y+47,13,deep,12,rust,11,gold,10,ink,9,on?k:dusk,7,on?cream:plum);
   r(x-5,y+42,5,2,on?white:k);
   if(on){glow(x,y+47,26,k,'bc');shine(x,y+47,4+round(2*sin(t*3+i)),white)}
  }
  oval(0,y+80,39,11,ink);oval(0,y+76,39,12,red);oval(0,y+73,38,10,rose);
  oval(0,y+72,31,7,rust);oval(0,y+71,30,6,ink);
  for(let i=-1;i<=1;i++){
   const x=24*i;
   poly(cream,x-4,80+y-3*abs(i),x+4,80+y-3*abs(i),x+5+i*6,87+y-4*abs(i),x-4+i*5,87+y-4*abs(i))
  }
  pipe(p,-14,y+63,29,6,true)
 }
 function fourth(p,t,d){
  const {oval,ring,r,glow,shine}=p;
  glow(0,103,79,blue,'dc');
  for(let i=0;i<4;i++){
   const n=(t*.4+i*.25)%1;
   const z=round(58*(1-n)+5);
   for(let j=0;j<146;j++){
    const a=j*T/146;
    r(z*cos(a),90+12*n+z*.16*sin(a),2,1,n>.55?white:ice)
   }
  }
  for(let i=-61;i<=61;i++){
   const k=1-abs(i)/61;
   r(i,98+round((7*sin(t*3+i*.41)+4*cos(i*.22+t*5))*k*k),1,2,mint)
  }
  pipe(p,-4,-5,9,22);ring(0,15,12,ink,10,brass,8,rust,5,sea);
  const y=10;
  oval(0,46,29,27,ink);oval(0,45,27,24,gold);
  for(let i=0;i<=55;i++){
   const k=i<21?sqrt(max(0,441-(21-i)**2))*1.27:27+14*((i-21)/34)**3;
   const a=round(k);
   r(-a-2,y+i+11,2*a+5,1,ink);
   for(const [dx,col] of [[-1,gold],[-.87,brass],[-.73,sand],[-.62,brass],[-.37,copper],[.1,rust],[.59,plum],[.79,copper],[.93,gold]]){
    const left=round(dx*a);r(left,y+i+11,a-left+1,1,col)
   }
  }
  pipe(p,-16,20,33,6);pipe(p,-30,37,61,4);pipe(p,-33,56,67,5);
  for(let i=-2;i<=2;i++){
   const u=i*11;
   p.star(u,49,i?5:8,plum);p.star(u,49,i?3:6,sand);
   if(!i)shine(u,49,round(4+3*sin(4*t)),white)
  }
  oval(0,71,47,9,ink);oval(0,69,45,8,gold);oval(0,72,45,7,copper);
  oval(0,75,43,6,ink);oval(0,76,39,4,tide);oval(0,77,31,3,ice);
  const x=round(sin(t*4)*5);
  ring(x,78,9,ink,7,brass,5,sand,3,cream);glow(x,82,28,mint);shine(0,101,5,white)
 }
 function dock(p,t,d){
  const {r,line,poly}=p;
  city(p,9,83,75,63,t);
  for(const m of sides){
   const x=m*44;
   r(x-6,0,13,86,ink);r(x-4,0,9,86,slate);r(x-2,0,4,86,steel);
   for(let j=1;j<=7;j++){
    r(x-3,j*11,7,3,deep);r(x-2,j*11,6,1,ice);
    r(x+m*7,j*11-3,2,4,j===round(t*3)%7+1?white:jade)
   }
   for(let j=0;j<6;j++){
    const u=x+m*(16+42*j);
    pipe(p,u-3,75,7,39,true);pipe(p,u,78,42,4,true);lamp(p,u,72,gold,3)
   }
  }
  r(-X,85,X*2,27,ink);r(-X,86,X*2,5,slate);r(-X,86,X*2,2,mist);
  for(let i=-17;i<17;i++){
   const u=i*21;
   poly(dusk,u,94,u+16,94,u+25,100,u+9,100);
   r(u+8,104,18,2,steel)
  }
  const y=42+round(2*cos(t*2));
  pipe(p,-38,8,77,6,true);
  if(d.bell)divingBell(p,0,y+7,t);else sub(p,0,y+7,t);
  for(const m of sides){
   pipe(p,m*34-3,10,7,77);
   line('#bcfffeb7',m*28,14,m*24,31,m*24,63,m*28,85);
   line('#baefff72',m*23,15,m*21,38);
   lamp(p,34*m,66,mint,4)
  }
  pipe(p,-39,83,79,8);pipe(p,-30,93,61,6,true);
  for(let i=-3;i<=3;i++)r(i*8-1,86,3,3,ink)
 }
 function find(p,t,d){
  const {r,poly,line,ring,glow,shine,oval}=p;
  // A fan of nacre catches the light behind the black pearl.
  const shell=(x,y,z)=>{
   const pts=[0,82,x-z,y+4,x-z,y,x-z+4,y-5,x+3,y-6,x+z,y-2,x+z,y+5];
   poly(ink,...pts);poly(iris,0,77,x-z+2,y+4,x-z+2,y,x-4,y-4,x+4,y-4,x+z-2,y,x+z-2,y+6);
   poly(pink,0,78,x-z+4,y+2,x-3,y-3,x+4,y-3,x+z-4,y+3);
   line(cream,0,76,x-2,y+3,x+3,y)
  };
  for(let i=3;i>0;i--)for(const m of sides)shell(i*15*m,24+i*i*4,11);
  shell(0,20,12);
  oval(0,85,55,20,ink);oval(0,85,53,18,iris);oval(0,82,53,17,pink);oval(0,80,50,15,cream);
  oval(0,79,44,13,salmon);oval(0,79,38,11,rose);oval(0,79,30,7,wine);
  for(let i=-5;i<=5;i++){
   const x=9*i,y=round(95-i*i*.36);
   oval(x,y,5,4,iris);oval(x,y-1,5,4,pink);r(x-3,y-4,5,2,cream)
  }
  const y=51+round(4*sin(t*2));
  glow(0,y,52,pink,'e6');
  ring(0,y,24,plum,23,cream,22,pink,21,magenta,20,iris,19,deep);
  ring(0,y-3,16,ink);ring(-5,y-9,8,dusk,6,iris);
  for(let i=0;i<27;i++){
   const a=i*.08;
   r(17*cos(a),y+17*sin(a),2,2,pink)
  }
  ring(-8,y-11,4,lilac,3,white);
  glow(6,y+10,14,magenta,'96');shine(-9,y-10,6,white);
  for(let i=0;i<9;i++)shine(35*cos(i*T/9+t*.6),y+31*sin(i*T/9+t*.6),round(2+2*sin(t*4+i)),cream)
 }
 function secret(p,t){
  const {r,line,poly,ring,rim,shine,glow,oval}=p;
  city(p,0,91,68,79,t);
  for(const m of sides){
   for(let j=0;j<4;j++){
    const x=m*(34+j*20),h=38+round(sin(4*j)*12)+j*4;
    rim(x-8,h+5,17,103-h,deep,ice);
    oval(x,h+4,10,10,ink);oval(x,h+3,8,8,tide);
    r(x,h-11,1,8,gold);shine(x,h-11,2,cream);
    for(let k=0;k<9;k++)for(let i=-1;i<=1;i++)r(x+4*i-1,h+7+k*6,2,3,(j+k-i)%3?jade:sand)
   }
   poly(ink,0,90,110*m,57,110*m,67,0,108);
   line(gold,0,90,110*m,57);line(jade,0,98,110*m,65);
   for(let j=1;j<8;j++){const x=m*j*14;pipe(p,x-2,92-4*j,4,36,true)}
  }
  rim(-17,43,35,63,slate,mist);rim(-11,65,23,40,abyss,gold);
  for(let j=-1;j<=1;j++)r(j*6-1,74,3,24,mint);
  pipe(p,-21,100,43,8,true);
  poly(ink,-27,29,0,3,27,29);poly(brass,-23,28,0,6,23,28);
  ring(0,44,29,ink,27,sand,26,copper,24,plum,22,gold,21,cream);
  for(let i=0;i<12;i++){
   const a=T*i/12;
   line(plum,19*cos(a),44+19*sin(a),16*cos(a),44+16*sin(a))
  }
  // The minute hand is one tick short of midnight.
  line(red,0,44,-2,25);line(red,-1,44,-3,25);
  r(0,32,2,13,ink);poly(ink,-1,35,1,30,3,35);ring(0,44,4,ink,3,brass,1,cream);
  shine(0,5,4+round(sin(t*3)),cream);glow(0,8,19,gold,'86');
  for(let i=0;i<9;i++){
   const u=round((i*19+t*10)%156-78),y=78+round(8*cos(i*4+t*1.8));
   oval(u,y,5,2,ink);poly(ink,u-8,y-3,u-3,y,u-8,y+3);r(u+3,y-1,1,1,white)
  }
 }
 const scenes={arrival,sonar,reef,wreck,current,vents,cave,lab,buoy,fourth,dock,find,secret};
 let active,background,frame,previous;
 return (ctx,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const tick=floor(max(0,t||0)/100);
  const key=[kind,tick,d.bell,d.done,d.last,d.channel,d.dir,d.pressure,d.lights?.join(''),d.notes?.join('')].join('/');
  if(!frame){frame=tileCanvas(2*X,H);background=tileCanvas(2*X,H)}
  if(active!==kind){
   const c=background.getContext('2d');
   c.save();c.translate(X,0);trench(skyPixels(c,H),Object.keys(scenes).indexOf(kind));c.restore();
   active=kind
  }
  if(previous!==key){
   const c=frame.getContext('2d'),p=skyPixels(c,H),seconds=tick*.1;
   c.drawImage(background,0,0);c.save();c.translate(X,0);
   swim(p,seconds);scenes[kind](p,seconds,d);c.restore();previous=key
  }
  const width=min(2*X,max(144,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);ctx.restore()
 }
})();
