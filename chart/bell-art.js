'use strict';
// The First Bell · Workshop close-ups. Keep the moving pieces within the
// central 144 pixels so both landscape and portrait show the same clues.
const drawBellArt=(()=>{
 const {sin,cos,abs,round,floor,min,max,PI}=Math,tau=2*PI,X=352,H=112,sides=[-1,1];
 const ink='#100d29',night='#201746',shade='#343064',stone='#4e5688',steel='#8d9ec6',silver='#d5e9f4',
  wine='#471734',mahogany='#722941',copper='#b94c38',amber='#f37e35',gold='#ffc653',straw='#ffed99',cream='#fffdda',
  navy='#0d3262',deep='#124579',teal='#0c7998',sea='#17b7b0',mint='#68ffdb',ice='#deffff',
  ruby='#bc2044',red='#fb3840',rose='#ff7680',pink='#ffb7aa',violet='#8861ba',lilac='#d3a0f6';
 const tally=d=>d.done?5:d.notes?.length||0;
 function pipe(p,x,y,w,h,cold=false){
  const {r,rim,fade}=p,k=cold?[shade,stone,steel,silver]:[mahogany,copper,gold,straw];
  rim(x,y,w,h,k[0],k[3],ink);
  if(w>h){
   r(x,y,w,h,fade(y,h,k[3],k[2],k[1],k[0]));
   for(let i=4;i<w-2;i+=10)r(x+i,y+h-3,2,2,ink)
  }else{
   r(x+1,y,w-3,h,k[1]);r(x+1,y,round(w/3),h,k[2]);r(x+2,y,1,h,k[3]);
   for(let i=4;i<h-1;i+=9)r(x+w-2,y+i,2,2,ink)
  }
 }
 function gem(p,x,y,col,s=3,lit=true){
  p.ring(x,y,s+3,ink,s+1,lit?gold:steel,s,col,s-2,lit?cream:stone);
  if(lit)p.glow(x,y,s*5,col,'9e')
 }
 function wheel(p,x,y,r,a,k=copper){
  const {line,ring}=p;
  ring(x,y,r+1,ink,r,k,r-2,straw,r-3,ink,r-4,night);
  for(let i=0;i<8;i++){
   const u=a+i*tau/8,v=round(r*cos(u)),w=round(r*sin(u));
   line(amber,x,y,x+v,y+w);
   p.r(x+v-2,y+w-2,5,5,ink);p.r(x+v-1,y+w-1,3,3,k)
  }
  ring(x,y,5,ink,4,gold,2,k)
 }
 function chandelier(p,x,y,t){
  const {r,ring,poly,glow,shine}=p;
  r(x-1,0,3,y,ink);r(x,0,1,y,amber);
  for(let j=2;j<y;j+=6)ring(x,j,2,ink,1,straw);
  poly(ink,x,y-4,x+8,y+5,x+4,y+13,x,y+19,x-4,y+13,x-8,y+5);
  poly(amber,x,y,x+6,y+5,x,y+15,x-6,y+5);
  glow(x,y+6,19+round(2*sin(t*4)),gold);
  shine(x,y+6,5,cream)
 }
 function bell(p,x,y,u=1,k=gold,swing=0){
  const {ring,r,poly,oval}=p;
  ring(x,y,4*u,ink,3*u,k,u,wine);
  for(const [offset,col] of [[2,ink],[0,k]]){
   const a=offset;
   poly(col,x-5*u-a,y+3*u,x+5*u+a,y+3*u,x+9*u+a,y+8*u,x+10*u+a,y+15*u,x+13*u+a,y+18*u,
    x-13*u-a,y+18*u,x-10*u-a,y+15*u,x-9*u-a,y+8*u)
  }
  r(x-6*u,y+6*u,3*u,8*u,straw);r(x-5*u,y+5*u,6*u,u,cream);
  r(x+4*u,y+7*u,3*u,8*u,copper);r(x-10*u,y+15*u,20*u,1,mahogany);
  oval(x,y+19*u,14*u,4*u,ink);oval(x,y+19*u,12*u,3*u,amber);
  oval(x,y+20*u,11*u,2*u,wine);
  ring(x+swing,y+21*u,4*u,ink,3*u,k);r(x+swing-u,y+19*u,2*u,u,cream)
 }
 function vapour(p,x,y,t,h=26){
  for(let i=0;i<13;i++){
   const f=(t*.62+i/13)%1;
   p.oval(x+round(sin(f*7+t)*6*f),y-round(h*f),2+floor(f*7),4,f>.5?'#fffeda23':'#fffdfb53')
  }
 }
 // Behind the workbenches, the foundry and its viaducts span both banks.
 function backdrop(p,id){
  const {r,oval,poly,line,ring,fade,glow}=p,rand=prng(1983+id*102),n=a=>floor(a*rand());
  const forge=[4,5,9].includes(id),day=id===0||id===2,dusk=[6,8].includes(id);
  const sky=day?[navy,teal,sea,ice]:dusk?[night,violet,rose,straw]:[ink,shade,mahogany,amber];
  r(-X,0,2*X,H,fade(0,90,...sky,straw));
  const sun=id===0?-32:41;
  ring(sun,27,14,straw,12,cream);glow(sun,26,49,straw);
  for(let j=0;j<480;j++)r(n(X*2)-X,n(61),n(day?12:3)+1,1,'#ffffe85f');
  for(let layer=0;layer<3;layer++){
   const k=layer===0?day?teal:violet:layer===1?shade:night;
   for(let x=-X;x<X;){
    const y=44+layer*13-n(24),w=12+n(13),a=x+floor(w/2);
    r(x,y,w,H-y,k);r(x,y,2,H-y,day?sea:copper);
    if(n(3)){
     poly(k,x-1,y,a,y-6-n(8),x+w,y);
     r(a-1,y-16,2,9,k);r(a-1,y-17,2,2,gold)
    }else{
     r(x-2,y,w+4,3,k);line(amber,x-1,y,x+w,y);
     r(a-5,y-11,7,11,k);r(a-6,y-12,9,2,k)
    }
    for(let j=4;j<28;j+=6)for(let b=3;b<w-2;b+=4)r(x+b,y+j,2,3,n(4)?gold:amber);
    x+=w+n(7)
   }
  }
  r(-X,0,X*2,88,fade(0,88,'#ffeccc00',day?'#acffff35':'#f271623a',day?'#edfffec7':'#ff9931bc'));
  for(let i=-10;i<=10;i++){
   const x=i*35;
   r(x-18,67,37,6,ink);r(x-18,65,37,2,gold);r(x-3,71,7,32,night);
   for(const m of sides)poly(night,x+m*3,70,x+m*15,70,x+m*4,82);
   r(x-2,71,2,22,copper);r(x,54,1,11,ink);ring(x,54,3,night,2,straw)
  }
  if(forge){
   r(-X,0,2*X,78,fade(0,78,ink,shade,wine));
   for(let x=-X;x<X;){
    const w=4+n(14),h=11+n(49);
    poly(night,x,0,x+w,0,x+w,h-7,x+3,h+4,x,h);
    r(x+1,0,2,h,stone);r(x+w-3,0,2,h-7,ink);
    if(n(4)===0){r(x,h,3,78-h,amber);r(x+1,h,1,78-h,cream);glow(x,65,16,gold)}
    x+=w
   }
   glow(0,68,90,red)
  }
  r(-X,78,2*X,34,fade(78,34,straw,gold,amber,red,mahogany));
  for(let i=0;i<1160;i++)r(n(2*X)-X,78+n(34),1+n(19),1,n(3)?'#fff3bd80':'#8a184658');
  // Carved basalt piers and copper joints around the foreground arch.
  for(const m of sides)for(let k=0;k<6;k++){
   const x=m*(77+k*55);
   r(x-11,0,23,112,ink);r(x-8,0,17,112,shade);
   pipe(p,x-10,-2,4,116);pipe(p,x+6,-2,4,116);
   for(const y of [5,90,104])pipe(p,x-12,y,25,5,true);
   gem(p,x,18,mint);
   line(amber,x,26,x+4,50,x,79,x-4,50,x,26);
   for(let i=-1;i<2;i++)r(x+i*3,42,1,13,steel)
  }
 }
 function bench(p,y=81){
  const {r,line,fade}=p;
  r(-X,y,2*X,H-y,fade(y,H-y,amber,copper,mahogany,wine));
  for(let j=1;j<34;j+=7){
   line(wine,-X,y+j,X,y+j);
   for(let i=0;i<53;i++)r((i*29+j*30)%420-210,y+j+2+i%4,3+i%11,1,'#ef9d6259')
  }
  pipe(p,-X,y-3,2*X,5)
 }
 function dust(p,t,forge){
  for(let i=0;i<68;i++){
   const x=i*59%410-205+round(4*sin(t+i)),y=102-floor(((i+9)*23+t*(i%9+6))%103);
   p.r(x,y,1,forge?2:1,i%3?gold:cream);
   if(i%8===0)p.shine(x,y,round(2+sin(t*3+i)),cream)
  }
 }
 function glazier(p,t,d){
  const {r,poly,ring,line,glow,shine,fade}=p;
  const angles=d.done?[0,0,0]:d.angles||[3,2,1];
  const beam=angles.every(i=>!i);
  // The old lighthouse receives the focused ray.
  for(const m of sides)chandelier(p,m*61,13,t);
  poly(ink,-10,42,-6,21,6,21,10,42);poly(cream,-7,41,-5,22,5,22,7,41);
  poly(ruby,-6,28,5,23,6,28,-7,33);
  r(-10,20,21,3,ink);r(-8,11,17,9,night);r(-6,11,13,8,beam?straw:teal);
  poly(ink,-11,11,0,1,11,11);poly(red,-7,10,0,4,7,10);
  for(const m of sides){
   poly(beam?'#ffffcbbb':'#fff5bc4a',m*3,16,m*23,36,m*58,36);
   if(beam)poly('#fffeda88',m*4,14,m*142,-4,m*142,26)
  }
  glow(0,16,beam?36:14,straw);shine(0,15,beam?8:3,cream);
  bench(p,86);pipe(p,-64,94,129,7);
  for(let i=0;i<3;i++){
   const x=(i-1)*41,k=angles[i],a=k*PI/2,u=round(sin(a)),v=-round(cos(a));
   const col=k?[rose,lilac,gold][i]:mint;
   pipe(p,x-7,62,15,30);pipe(p,x-14,86,29,7,true);
   if(!k){poly('#fffea3ad',x-12,43,-1,17,1,17,x+12,43);line(cream,x,43,0,17)}
   ring(x,60,22,ink,20,copper,19,straw,17,amber,16,ink,14,fade(46,28,navy,teal,sea));
   for(let j=0;j<8;j++)ring(x+18*sin(tau*j/8),60+18*cos(tau*j/8),1,ink);
   line(ice,x-11,57,x-3,49);line(ice,x+4,72,x+12,64);
   for(const [s,h] of [[1,ink],[0,col]]){
    const a=12+s,b=8+s,w=3+s;
    poly(h,x+u*a,60+v*a,x-v*b,60+u*b,x-v*w,60+u*w,x-u*9-v*w,60-v*9+u*w,
     x-u*9+v*w,60-v*9-u*w,x+v*w,60-u*w,x+v*b,60-u*b)
   }
   glow(x,60,20,col,'6a');gem(p,x,90,col,3,!k);
   if(!k)shine(x+8,50,round(3+2*sin(t*6+i)),cream)
  }
 }
 function breakers(p,t,d){
  const {r,poly,oval,ring,line,rim,glow,fade}=p;
  bench(p,91);
  const on=d.done?[true,true,true]:d.lights||[false,true,false];
  for(let i=0;i<3;i++){
   const x=(i-1)*42,lit=on[i],col=lit?mint:red;
   for(const m of sides){
    pipe(p,x+m*7-3,-4,6,33,true);
    line(ink,x+12*m,67,x+17*m,82,x+17*m,100)
   }
   rim(x-16,22,33,63,fade(22,63,stone,shade,night),silver,ink);
   for(let j=0;j<5;j++)pipe(p,x-13,24+5*j,27,3);
   rim(x-8,21,17,31,navy,teal,ink);
   for(const m of sides)r(x+6*m,23,1,27,lit?mint:teal);
   if(lit){
    for(let j=0;j<2;j++){
     let bx=x,by=23;
     for(let y=26;y<=50;y+=3){
      const u=x+round(4*sin(t*33+j+y*18));
      line(j?ice:sea,bx,by,u,y);bx=u;by=y
     }
    }
    glow(x,37,25,mint)
   }else for(let j=0;j<3;j++)r(x-3,29+j*7,7,2,stone);
   rim(x-12,54,25,27,ink,copper,ink);
   oval(x,67,6,11,night);ring(x,67,6,stone,4,ink);
   const lever=lit?-1:1;
   poly(silver,x-2,67,x+2,67,x+4,67+lever*9,x-4,67+lever*9);
   rim(x-9,64+lever*8,19,6,col,cream,ink);
   for(let j=-1;j<=1;j++)r(x+5*j,66+lever*8,1,2,ink);
   gem(p,x,15,col,5,lit);pipe(p,x-14,82,29,6,true);
   for(let j=0;j<3;j++){
    const wired=i===1||Math.abs(i-j)<=1;
    ring(x+(j-1)*8,98,3,ink,2,wired?gold:shade)
   }
  }
 }
 function fork(p,t,d){
  const {r,line,rim,poly,glow,ring,fade}=p,n=d.done?4:d.pitch??1;
  const active=n===4,wobble=round((d.done?2:1)*sin(t*13));
  bench(p,87);
  for(const m of sides){
   pipe(p,50*m-3,52,7,38);gem(p,m*50,46,active?mint:gold,5);
   for(let i=0;i<3;i++){
    const x=m*(31+7*i+wobble);
    line(active?ice:cream,x,23-i*3,x+5*m,34,x+5*m,43,x,54+i*3)
   }
  }
  pipe(p,-5,59,11,37);
  for(let j=-1;j<2;j++){
   const x=18*j,y=j?16:6,col=j?silver:straw;
   const q=x+wobble*(j||-1);
   poly(ink,q-6,y,q+6,y,x+6,53,x-6,53);
   poly(j?stone:copper,q-4,y,q+4,y,x+4,52,x-4,52);
   line(col,q-3,y,x-3,52);line(col,q-2,y,x-2,52);
   pipe(p,q-5,y-1,11,7,!!j);
   pipe(p,x-6,51,13,8,!!j)
  }
  for(const m of sides){
   poly(ink,m*24,57,m*18,67,m*5,74,0,74,0,58);
   poly(gold,m*20,58,m*16,65,m*5,71,0,71,0,61)
  }
  gem(p,0,58,active?mint:lilac,7);
  rim(-41,77,83,23,fade(77,23,stone,night,navy),straw,ink);
  for(let i=1;i<=5;i++){
   const x=(i-3)*16;
   rim(x-5,91-i*2,11,4+i*2,i===n?active?mint:gold:stone,i===4?mint:silver,ink);
   if(i===n)glow(x,89,18,i===4?mint:gold);
   if(i===4)poly(mint,x-4,74,x+4,74,x,78);
   if(i===n)ring(x,100,3,ink,2,cream)
  }
 }
 function hammer(p,t,d){
  const {r,rim,line,poly,ring,glow,shine,fade}=p,z=tally(d),hit=z>3;
  bench(p,86);wheel(p,-43,45,20,z*.38,copper);wheel(p,-25,21,11,-z*.76,stone);
  pipe(p,-53,45,14,46,true);pipe(p,-61,85,31,7);
  const angle=hit?.26:.025-min(z,2)*.35;
  const u=cos(angle),v=sin(angle),x=-40+round(63*u),y=44+round(63*v);
  pipe(p,17,74,39,11,true);pipe(p,25,78,22,16);
  rim(13,68,46,7,stone,cream,ink);ring(36,84,3,amber,2,wine);
  for(const [m,k] of [[6,ink],[4,copper],[2,gold]]){
   poly(k,-40-v*m,44+u*m,-40+v*m,44-u*m,x+v*m,y-u*m,x-v*m,y+u*m)
  }
  gem(p,-40,44,z>=3?mint:gold,7);
  const blade=(w,h,k)=>poly(k,x+u*w-v*h,y+v*w+u*h,x-u*w-v*h,y-v*w+u*h,x-u*w+v*h,y-v*w-u*h,x+u*w+v*h,y+v*w-u*h);
  blade(11,18,ink);blade(9,16,fade(y-15,30,silver,steel,stone,steel,silver));blade(9,10,amber);blade(9,7,copper);
  gem(p,x,y,z>2?mint:gold,3);
  for(let i=0;i<3;i++)gem(p,-23+i*12,72,z>i?i>1?mint:gold:stone,3,z>i);
  if(hit){
   glow(23,67,42,gold);shine(23,64,9,cream);
   for(let i=0;i<28;i++){
    const f=(t*1.6+i*.49)%1;
    r(21+round(f*42*sin(3.6*i)),67-round(f*(93-i*2)-54*f*f),2,2,cream)
   }
  }
 }
 function hull(p,t,d){
  const {r,line,poly,ring,glow,rim,oval,fade}=p,z=tally(d);
  for(let j=0;j<6;j++){
   const y=8+j*16;
   rim(-X,y,2*X,14,fade(y,14,copper,mahogany,wine),amber,ink);
   for(let k=-4;k<5;k++)r(k*29+8*(j%3),y+5,16,1,copper)
  }
  for(const m of sides){
   const x=m*56;
   pipe(p,x-5,-2,11,H+2,true);
   for(let i=0;i<5;i++)ring(x,11+22*i,4,ink,2,silver,1,copper);
   chandelier(p,m*70,19,t)
  }
  const y=z>2?10:16;
  if(z){
   const paper=z>2?straw:z===2?steel:silver;
   poly(ink,-48,y-3,46,y,49,y+77,-44,y+83);
   poly(paper,-46,y,44,y+2,46,y+75,-41,y+81);
   for(let i=0;i<83;i++)r(74*i%83-42,y+3+19*i%68,3,1,z===2?stone:'#be715747');
   line(copper,-41,y+4,40,y+6,42,y+71,-37,y+76,-41,y+4);
   if(z>1)for(let i=0;i<54;i++)line(z===2?stone:'#934a4466',-37+round(sin(i)*3),y+14+i,35,y+10+i);
   if(z>2){poly(cream,31,y+2,44,y+2,45,y+18);poly(amber,31,y+2,30,y+18,45,y+18)}
  }
  const inked=z>1;
  for(let i=-1;i<=1;i++){
   const x=i*17,top=y+12+abs(i)*10;
   const col=!z?ink:inked?wine:'#9a775a52';
   const cut=(o,k)=>poly(k,x+4+o,top,x+8+o,top+11,x+1+o,y+51,x-8+o,y+61,x-4+o,top+12);
   cut(2,inked?cream:z?'#fffcec64':gold);cut(0,col);
   if(z>2)p.shine(x+3,top+5,3+round(2*sin(i+t*4)),cream)
  }
  if(z===2){
   const x=round(20*cos(t*4)),v=y+44+round(7*sin(t*4));
   poly(ink,x-1,v,x+20,v-22,x+27,v-16,x+6,v+5);
   poly(cream,x+1,v,x+20,v-19,x+24,v-16,x+5,v+2);
   glow(x,v,13,cream)
  }
 }
 function echo(p,t,d){
  const {r,line,glow,shine,ring,oval,poly,fade}=p,z=tally(d);
  for(const m of sides){
   pipe(p,m*60-4,-3,9,116);wheel(p,m*54,70,16,m*t*.5,stone);
   chandelier(p,m*44,12,t)
  }
  pipe(p,-60,6,121,7,true);
  const k=z>=4?mint:gold;
  for(let i=0;i<3;i++){
   const x=(i-1)*30;
   pipe(p,x-2,12,5,17);
   bell(p,x,29,1,i<z?gold:steel,i===z-1?round(3*sin(t*11)):0);
   if(i<z){glow(x,44,22,gold);shine(x-5,36,round(2+sin(t*3)),cream)}
  }
  oval(0,87,59,18,ink);oval(0,85,55,16,copper);oval(0,83,51,13,straw);
  oval(0,83,48,11,night);
  for(let i=-20;i<21;i++){
   const n=round(abs(sin(t*6+i*.81))*(z>=4?15:3+z*2)*(1-abs(i)/24));
   r(i*2,82-n,1,1+n*2,k)
  }
  if(z>=4){
   poly('#66ffeb44',-6,100,-39,54,39,54,6,100);
   for(let i=0;i<4;i++){
    const y=round(93-(i*12+t*26)%46);
    const w=round((100-y)*.5);
    line(ice,-w,y+6,0,y,w,y+6)
   }
   glow(0,81,44,mint);shine(0,71,9,cream)
  }
  pipe(p,-45,95,91,10);
  for(let i=0;i<4;i++)gem(p,-27+i*18,99,i>=z?stone:i<3?gold:mint,4,i<z)
 }
 function hearth(p,t){
  const {r,rim,poly,oval,ring,glow,fade,line}=p;
  for(let i=0;i<11;i++){
   const y=11*i;
   for(let j=-3;j<4;j++){
    const x=j*23+(i%2?0:11);
    rim(x-11,y,21,9,i%2?mahogany:copper,i%2?copper:amber,wine)
   }
  }
  ring(0,62,37,ink,35,gold,33,mahogany,31,ink);
  r(-37,62,75,40,ink);
  r(-29,62,59,29,fade(62,29,ink,wine,red));
  for(const m of sides){
   pipe(p,m*39-6,37,13,62);pipe(p,m*39-9,86,19,7);
   chandelier(p,m*56,18,t);
   for(let j=0;j<4;j++)rim(m*56-9,57+j*8,19,6,mahogany,amber,ink)
  }
  pipe(p,-54,30,109,7);pipe(p,-42,90,85,6,true);
  rim(-35,40,71,8,wine,amber,ink);
  ring(0,25,19,ink,17,gold,15,cream,13,teal);
  r(-3,15,7,21,mint);r(-10,22,21,7,mint);glow(0,25,24,mint);
  for(let i=-2;i<=2;i++){
   const x=i*8,y=56+round(7*sin(t*8+i)+abs(i)*5),f=round(5*sin(t*4+2*i));
   for(const [w,k] of [[10,red],[7,amber],[5,straw]]){
    const v=y+16-w;
    poly(k,x-4,88,x-w,78,x+f,v,x+f+3,69,x+w,78,x+6,88)
   }
  }
  for(let i=0;i<11;i++)r(-20+i*4,83-floor((i*7+t*11)%41),1,2,cream);
  glow(0,72,40+round(6*cos(t*4)),gold,'c0');
  for(const m of sides){
   rim(12*m-9,82,19,6,copper,gold,ink);ring(21*m,85,5,ink,4,gold,2,copper);
   oval(m*51,101,12,3,wine);rim(m*51-7,90,15,9,sea,cream,ink);
   oval(m*51,89,7,2,ice);oval(m*51,89,5,1,mahogany);
   line(straw,m*51-4,91,m*51-4,97);
   vapour(p,m*51,85,t,19)
  }
 }
 function chip(p,t){
  const {r,rim,poly,ring,glow,shine,line,oval}=p;
  bench(p,84);
  for(const m of sides)chandelier(p,m*55,15,t);
  // A fragment of the old rim, with the chime engraved in its enamel.
  const y=round(3*sin(t*2)),u=-13;
  oval(u,96,33,4,'#1a103a8c');
  poly(ink,-18,8+y,4,18+y,14,11+y,24,48+y,13,67+y,-16,88+y,-48,72+y,-45,47+y,-55,39+y);
  poly(gold,-18,11+y,4,21+y,12,15+y,21,47+y,9,66+y,-15,85+y,-45,70+y,-42,45+y,-52,39+y);
  poly(cream,-18,11+y,-12,22+y,-42,43+y,-52,39+y);
  poly(amber,-45,70+y,-29,65+y,-15,85+y);
  poly(copper,-15,85+y,9,66+y,21,47+y,8,50+y);
  ring(u,48+y,27,wine,25,gold,24,straw,22,copper,20,ink,19,deep,17,navy);
  bell(p,u,36+y,1,gold,round(sin(t*3)));
  for(let i=0;i<8;i++){
   const a=t*.53+tau*i/8;
   shine(u+round(34*cos(a)),48+y+round(36*sin(a)),round(3+2*sin(2*t+i)),cream)
  }
  glow(u,46+y,25,gold,'4d');
  // Supply satchel and a rolled bandage.
  oval(36,100,23,4,'#160e298c');
  rim(24,55,24,27,ink,gold,ink);rim(28,59,16,18,wine);
  rim(14,65,45,31,ruby,cream,ink);r(16,69,41,11,red);
  for(const m of sides){r(35+16*m,67,4,29,amber);ring(37+16*m,80,3,ink,2,gold)}
  ring(36,80,12,ink,10,cream);r(33,72,7,17,sea);r(28,77,17,7,sea);
  rim(15,92,15,10,silver,ice);ring(14,97,6,ink,5,ice,3,steel,1,navy);
  line(steel,24,94,24,100)
 }
 function keepsake(p,t){
  const {r,rim,ring,line,glow,shine,poly,oval,fade}=p;
  bench(p,93);
  // Lid, inset brass moon and polished enamel horizon.
  rim(-58,5,117,66,copper,straw,ink);
  rim(-53,9,107,56,fade(9,56,deep,teal,rose,straw),gold,wine);
  ring(24,29,13,straw,11,cream);glow(24,31,29,straw);
  for(let i=0;i<15;i++){
   const x=-52+i*7,h=round(4+abs(13*cos(i*13)));
   r(x,51-h,7,h,night);r(x+1,52-h,3,2,gold);r(x+3,57-h,2,2,gold)
  }
  for(let i=0;i<16;i++)shine((i*17)%96-48,12+(i*13)%22,round(1+sin(t*3+i)),cream);
  pipe(p,-61,60,123,6);
  for(const m of sides)pipe(p,m*51-2,48,5,24);
  // Mechanism rotates beneath the boat. The wake hides the linkage.
  const a=t*1.02,x=round(28*sin(a)),y=46+round(2*cos(4*a)+2*sin(a));
  r(x-2,y,5,39,ink);r(x,y,2,39,gold);
  for(let i=0;i<2;i++)wheel(p,i?38:-38,62,i?11:9,i?a:-a);
  rim(x-14,y-6,28,12,cream,straw,ink);
  for(let i=-2;i<3;i++)r(x+5*i-1,y-4,3,6,teal);
  rim(x-16,y-10,32,3,ruby,cream,ink);rim(x+5,y-17,5,8,wine,straw,ink);
  for(let i=0;i<4;i++)oval(x+8+round(4*cos(a*5+i))-3*i,y-20-4*i,i+1,i+1,'#fffbdab3');
  poly(ink,x-24,y+5,x+23,y+5,x+14,y+16,x-15,y+16);
  poly(ruby,x-20,y+7,x+19,y+7,x+12,y+14,x-13,y+14);
  line(gold,x-17,y+9,x+17,y+9);ring(x,y+9,4,cream,2,red);
  for(let x=-52;x<=52;x++){
   const v=59+round(2*sin(t*4+x*.28));
   r(x,v,1,69-v,teal);r(x,v,1,3,mint);r(x,v,1,1,ice)
  }
  for(let i=0;i<12;i++)r(-48+(i*17+round(t*10))%92,64+i%4,4,1,ice);
  const bx=round(-33*sin(a));
  bell(p,bx,11,1,gold,round(3*cos(4*a)));
  shine(bx-5,21,round(3+sin(a*5)),cream);
  rim(-61,69,123,28,fade(69,28,copper,mahogany,wine),straw,ink);
  rim(-35,72,71,20,ink,amber,wine);
  for(let i=0;i<19;i++){
   const v=round(4*cos(5*a-i));
   r(-27+i*3,75,2,15+min(0,v),steel);r(-27+i*3,79+v,2,4,gold)
  }
  for(const m of sides){
   wheel(p,48*m,82,9,m*a,amber);pipe(p,46*m-6,98,13,4)
  }
 }
 function caldera(p,t,d){
  const {r,glow,poly,oval,ring,line,shine,fade}=p;
  const cold=d.done,z=min(2,tally(d)),k=cold?mint:gold;
  // Columns rise in three beats. Cooling cracks open from the crown down.
  oval(0,95,66,16,ink);oval(0,91,64,14,stone);oval(0,89,62,13,night);
  oval(0,88,54,11,k);oval(0,88,51,10,shade);
  for(let i=-3;i<=3;i++){
   const x=i*15,y=cold?68+abs(i)*4:46+abs(i)*7-z*7;
   const f=round(4*sin(i+t*7));
   if(!cold){
    poly(ruby,x-8,85,x-7,y+3,x+f,y-17,x+5,y,x+8,y-8,x+8,88);
    poly(gold,x-4,y+7,x+f,y-10,x+6,y+3)
   }
   poly(ink,x-8,y-1,x,y-6,x+8,y-1,x+8,86,x,91,x-8,86);
   poly(stone,x-7,y,x,y-4,x+7,y,x,y+4);
   poly(shade,x-6,y+3,x,y+6,x,88,x-6,84);
   poly(night,x+1,y+6,x+6,y+3,x+6,84,x+1,88);
   line(k,x-4,y+2,x+3,y+10,x-3,y+17);
   if(cold)vapour(p,x,65,t+i*.15,32);
   else glow(x,y-1,22,amber,'a4')
  }
  if(cold||z>=2){
   for(let j=0;j<13;j++){
    const x=j*9-54,y=18-round(6*cos(j*1.1+2*t));
    for(const [off,col] of [[3,navy],[1,teal],[-2,sea],[-5,cold?ice:steel]])oval(x,y+off,12,7,col)
   }
   if(cold)for(let i=0;i<40;i++){
    const x=i*29%120-60,y=27+floor((i*8+t*79)%61);
    line(ice,x,y,x-3,y+7)
   }
  }
  for(let j=0;j<3;j++)gem(p,20*(j-1),98,cold?mint:j<z?red:gold,5,cold||j<=z);
  if(cold){glow(0,69,36,mint);shine(0,71,round(6+2*sin(6*t)),cream)}
 }
 const scenes=[glazier,breakers,fork,hammer,hull,echo,hearth,chip,keepsake,caldera];
 let base,layer,current,cache;
 return (ctx,x,y,w,h,d={},t=0)=>{
  const id=d.n;
  if(!(w>0&&h>0&&Number.isInteger(id)&&scenes[id]))return;
  const tick=floor(max(t||0,0)/100),s=tick/10;
  const key=[id,tick,d.done,d.bell,d.last,d.angles?.join(''),d.lights?.join(''),d.pitch,d.notes?.join('')].join('/');
  if(!base){base=tileCanvas(2*X,H);layer=tileCanvas(2*X,H)}
  if(current!==id){
   const c=base.getContext('2d');c.save();c.translate(X,0);backdrop(skyPixels(c,H),id);c.restore();current=id
  }
  if(cache!==key){
   const c=layer.getContext('2d'),p=skyPixels(c,H);
   c.drawImage(base,0,0);c.save();c.translate(X,0);
   dust(p,s,id===4||id===5||id===9);scenes[id](p,s,d);
   c.restore();cache=key
  }
  const width=min(2*X,max(144,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(layer,X-floor(width/2),0,width,H,x,y,w,h);ctx.restore()
 }
})();
