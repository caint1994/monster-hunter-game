'use strict';
// Chapter 13. The flooded district and its memory use the same skyline.
// Keep all interactive instruments inside the narrowest phone crop.
const drawQuietCard=(()=>{
 const {floor,round,cos,sin,abs,sqrt,max,min,PI}=Math,H=112,X=336,T=PI*2;
 const ink='#0b102f',night='#181942',berry='#422151',plum='#762d51',wine='#a83b4a',red='#e44351',rose='#ff7882',
  navy='#113160',blue='#205190',lake='#147295',teal='#1098a9',spray='#26cbc2',mint='#71f8d9',frost='#b8fff8',
  indigo='#3b367a',purple='#9168da',lilac='#c09cfa',pink='#ffacd4',slate='#484975',steel='#7884ad',silver='#c9dbed',
  bark='#673446',rust='#a95342',orange='#e97a3c',gold='#ffba43',amber='#ffe176',ivory='#fff5c9',white='#fffefe';
 const sides=[-1,1],colours=[mint,gold,rose],score=d=>d.done?3:min(3,d.notes?.length||0);
 function lamp(p,x,y,k,on=true,r=3){
  p.ring(x,y,r+2,ink,r+1,on?orange:steel,r,on?k:slate,r-2,on?ivory:silver);
  if(on){p.glow(x,y,r*4,k);p.shine(x,y,r-1,white)}
 }
 function rail(p,x,y,w,h,cold=false){
  const {r,rim}=p;
  rim(x,y,w,h,cold?slate:rust,cold?silver:amber,ink);
  if(w>h){
   r(x+1,y+1,w-2,h-3,cold?steel:orange);r(x+1,y+1,w-2,1,cold?silver:gold);
   for(let u=x+3;u<x+w-1;u+=7)r(u,y+3,2,1,ink)
  }else{
   r(x+1,y+1,w-3,h-2,cold?steel:orange);r(x+1,y+1,1,h-2,cold?silver:gold);
   for(let v=y+3;v<y+h-1;v+=8)r(x+w-3,v,1,2,ink)
  }
 }
 function bolt(p,x,y,z,k=gold){
  p.ring(x,y,z+1,ink,z,k,z-2,rust,z-3,bark,z-5,k);
  p.line(ivory,x-z+1,y-1,x-2,y-z+2,x+2,y-z+2)
 }
 function skyline(p,n,dawn,sub){
  const {r,oval,poly,line}=p;
  for(let i=0;i<2;i++){
   for(let x=-X;x<X;){
    const w=8+n(13),v=60+n(11)+i*7,h=9+n(i?16:25),y=v-h;
    const k=sub?(i?navy:lake):dawn?(i?indigo:plum):(i?night:indigo);
    const a=x+floor(w/2),b=max(3,floor(w*.36));
    r(x,y,w,90-y,k);
    if(n(3))oval(a,y,b,b,k);else poly(k,x,y,a,y-b,x+w,y);
    r(a,y-b-4,1,9,k);r(a,y-b-6,1,2,amber);
    line(dawn?orange:sub?teal:slate,x+1,y,x+w-2,y);
    for(let j=x+2;j<x+w-2;j+=4)for(let u=y+3;u<v;u+=5)r(j,u,2,2,n(4)?sub?teal:dawn?rose:slate:n(2)?gold:ivory);
    x+=w-1
   }
  }
 }
 function depths(p,n,archive){
  const {r,poly,glow,fade,line,oval}=p;
  r(-X,0,X*2,H,fade(0,H,...(archive?[lilac,indigo,navy,night,ink]:[frost,teal,lake,navy,night])));
  for(let j=0;j<560;j++)r(n(2*X)-X,n(9),n(22)+1,1,mint+'76');
  for(let j=0;j<45;j++){
   const x=n(2*X)-X,y=n(49)+40,b=n(20)+2;
   poly(fade(0,y,frost+'44',frost+'00'),x,0,x+b,0,x-10+b*2,y,x-32,y)
  }
  for(let j=0;j<930;j++)r(n(2*X)-X,n(95),1,1,frost+'5c');
  skyline(p,n,false,true);
  for(let x=-X;x<X;x+=3){
   const y=79+n(7)+round(4*sin(x*.09));
   r(x,y,3,H-y,navy);r(x,y,3,1,teal);r(x,y+1,3,2,lake);r(x,y+7,3,31,night)
  }
  for(const s of sides)for(let j=0;j<18;j++){
   const x=s*(57+j*17),y=89+n(17);
   for(let k=-2;k<=2;k++){
    let u=x,v=y;
    const tone=j%2?[purple,pink]:[spray,mint];
    for(let g=0;g<3;g++){
     const a=u+k*2+n(4)-2,b=v-n(9)-3;
     for(let i=-1;i<=1;i++)line(i?indigo:tone[0],u+i,v,a+i,b);
     if(g<2){line(tone[0],a,b,a+s*4,b-1,a+s*4,b-4);r(a+s*4-1,b-5,3,2,tone[1])}
     u=a;v=b
    }
    oval(u,v,2,2,tone[0]);r(u-1,v-2,3,2,tone[1]);glow(u,v,7,tone[0])
   }
   for(let k=0;k<4;k++){
    const a=x+n(16)-8,b=y+n(6);oval(a,b,7,5,ink);oval(a,b-2,6,3,indigo);r(a-4,b-5,5,1,purple)
   }
  }
  glow(0,38,77,archive?lilac:mint,'80')
 }
 function harbour(p,n,dawn){
  const {r,oval,line,poly,glow,fade,ring}=p;
  r(-X,0,X*2,H,fade(0,73,...(dawn?[purple,rose,'#ff9b62',amber,ivory]:[night,indigo,purple,rose,amber])));
  if(dawn){
   for(let j=0;j<24;j++){
    const a=j*T/24;
    poly(amber+'5f',0,42,114*cos(a),42+114*sin(a),114*cos(a+.145),42+114*sin(a+.145))
   }
   glow(0,42,61,gold,'f2');ring(0,42,23,amber,21,ivory,18,white)
  }else{
   ring(-45,19,13,lilac,12,ivory);glow(-45,19,24,lilac);
   oval(-40,16,10,11,indigo)
  }
  for(let i=0;i<110;i++){
   const x=n(2*X)-X,y=n(48);
   if(abs(x)<24&&dawn)continue;
   const k=dawn?rose:indigo;
   oval(x,y,n(16)+7,3,k+'99');r(x-12,y+2,24,1,dawn?gold:purple)
  }
  skyline(p,n,dawn,false);
  const sea=dawn?[rose,orange,indigo,navy]:[steel,blue,navy,night];
  r(-X,75,2*X,37,fade(75,37,...sea));
  for(let j=0;j<1250;j++){
   const x=n(X*2)-X,y=75+n(37);
   r(x,y,2+n(12),1,abs(x)<20&&dawn?amber+'d9':sea[n(4)]+'be')
  }
  for(const s of sides)for(let j=0;j<10;j++){
   const x=(69+32*j)*s;
   r(x-1,50,2,29,ink);line(ink,x,56,x+s*16,65,x+s*30,55);
   line(ink,x,50,x+s*10,47,x+s*14,48);lamp(p,x+s*14,49,gold,true,2);
   r(x-16,77,34,3,ink);r(x-16,77,34,1,rust);
   for(let i=0;i<6;i++)r(x+s*14-n(4),81+n(11),n(6)+1,1,gold)
  }
 }
 function current(p,t){
  const {r,line,oval,shine}=p;
  for(let i=0;i<24;i++){
   const m=i%2?-1:1,x=round(m*((i*73+t*(9+i%6))%720-360)),y=round(14+(i*17)%39+sin(t+i)*3);
   oval(x,y,4,2,navy);line(navy,x-m*2,y,x-m*6,y-3,x-m*6,y+2,x-m*2,y);r(x+m*2,y-1,1,1,mint)
  }
  for(let i=0;i<64;i++){
   const u=round((i%2?-1:1)*(39+i*71%177)+2*cos(t*1.8+i)),v=round(116-(i*39+(10+i%5)*t)%123);
   if(i%3)shine(u,v,round(1+sin(t*2+i)),mint);
   else{r(u-1,v,3,1,frost);r(u-2,v+1,1,2,mint);r(u+2,v+1,1,2,spray);r(u-1,v+3,3,1,teal)}
  }
 }
 function weather(p,t,wet){
  const {r,line}=p;
  for(let i=0;i<140;i++){
   const x=(i*37)%675-X,y=77+(i*47)%34;
   r(x+round(4*sin(t*2+i)),y,3+i%6,1,i%4?frost+'66':amber)
  }
  if(wet)for(let i=0;i<154;i++){
   const y=(i*43+t*97)%126-9,x=(i*83)%678-X-y*.3;
   line(silver+'70',x,y,x-2,y+6)
  }
 }
 function boat(p,x,y,s=1){
  const {poly,r,line,glow}=p;
  poly(ink,x-s*11,y-4,x+s*13,y-5,x+s*8,y,x-s*8,y);
  line(gold,x-s*10,y-3,x+s*11,y-4);r(x-4,y-9,9,5,plum);r(x-5,y-10,11,1,ivory);
  for(let i=-1;i<=1;i++)r(x+i*3-1,y-8,2,3,amber);
  r(x-1,y-16,1,6,ink);r(x-1,y-16,6,3,red);glow(x,y-6,10,amber,'88');r(x-9,y+1,20,1,ivory)
 }
 function wood(p,y){
  const {r,line}=p;
  r(-X,y,X*2,H-y,bark);r(-X,y,X*2,1,gold);
  for(let j=y+2;j<H;j+=9){
   r(-X,j,X*2,1,ink);r(-X,j+1,X*2,1,orange);
   for(let i=-12;i<=12;i++){
    const x=i*30+(j%2)*12;
    r(x,j,2,9,berry);r(x+2,j+3,18,1,rust);r(x+12,j+6,14,1,rust);r(x+3,j+5,1,1,gold)
   }
  }
 }
 function launch(p,t,d){
  const {r,oval,ring,poly,rim,line,glow}=p,n=score(d);
  const y=54-3*n+round(sin(t*2));
  for(const s of sides){
   const x=s*54;
   rail(p,x-4,-7,9,97);rail(p,x-7,9,15,6);rail(p,x-7,62,15,7);
   line(ink,x,7,31*s,7,24*s,14,24*s,y);line(amber,x,8,31*s,8,25*s,14,25*s,y);
   for(let j=12;j<y;j+=5)r(s*25-1,j,3,2,bark);
   bolt(p,25*s,10,7);lamp(p,x,28,n===3?mint:rose,true,4)
  }
  // Riveted rescue boat, rising as the cable winds in.
  oval(0,y,29,19,ink);oval(0,y,27,17,orange);oval(0,y,24,15,amber);oval(0,y,23,14,gold);
  rim(-9,y-21,20,6,rust,amber,ink);r(-6,y-25,13,3,ink);r(-4,y-27,10,3,red);
  for(let j=-1;j<=1;j++){
   const x=15*j;
   ring(x,y-4,7,ink,6,rust,5,navy,4,teal);line(frost,x-3,y-4,x,y-7,x+2,y-7);r(x-2,y-3,2,2,mint)
  }
  poly(ink,-39,y-2,-23,y+1,16,y+1,39,y-4,31,y+11,22,y+16,-26,y+16);
  poly(orange,-35,y,14,y+4,35,y-1,26,y+12,-24,y+12);
  line(amber,-36,y,-23,y+3,16,y+3,36,y-2);line(ivory,-32,y+4,19,y+7,32,y+3);
  r(-23,y+10,50,3,rust);
  for(let x=-24;x<=24;x+=8)r(x,y+9,2,2,ink);
  ring(0,y+6,7,ink,6,red,4,ivory,2,navy);
  for(const s of sides){
   const x=34*s;
   poly(ink,x,y+13,x+11*s,y+7,x+6*s,95,x-6*s,95);
   poly(steel,x,y+16,x+8*s,y+13,x+3*s,92,x-3*s,92);
   bolt(p,x,89,8)
  }
  rail(p,-74,92,149,10,true);rail(p,-22,86,45,17);rim(-18,89,37,10,night,silver,ink);
  for(let i=0;i<3;i++)lamp(p,(i-1)*12,94,mint,i<n);
  const x=-46,z=79;
  ring(x,z,24,ink,22,orange,21,gold,19,rust,17,night);
  for(let j=0;j<8;j++){
   const a=j*T/8+n*.53,u=x+round(19*cos(a)),v=z+round(19*sin(a));
   for(let k=-1;k<2;k++)line(k?rust:gold,x+k,z,u+k,v);
   r(u-1,v-1,3,3,ivory)
  }
  bolt(p,x,z,10);glow(x-14,z-16,9,amber);
  rail(p,37,83,20,13,true);r(45,72,4,18,ink);rim(40,68,12,7,n===3?mint:red,ivory,ink)
 }
 function grid(p,t,d){
  const {r,line,rim,ring,glow,oval}=p;
  for(const s of sides){
   rail(p,s*54-4,3,9,93,true);rail(p,s*54-7,33,15,7);
   for(let j=0;j<4;j++)r(s*54-2,52+j*8,5,4,teal)
  }
  rail(p,-64,5,129,9);rail(p,-63,93,127,10);
  for(let i=0;i<3;i++){
   const x=(i-1)*34,hue=colours[i],on=d.lights?.[i]??d.done;
   rail(p,x-4,9,9,21,true);rail(p,x-10,20,21,8);
   rim(x-13,30,27,45,navy,silver,ink);
   rim(x-10,34,21,35,on?teal:night,on?frost:steel,ink);
   for(let v=0;v<3;v++){
    r(x-5,34+v*3,11,2,orange);r(x-5,61+v*3,11,2,orange)
   }
   r(x-8,36,2,26,frost+'81');r(x+8,46,1,20,frost+'55');
   if(on){
    let u=x,v=41;
    for(let j=1;j<=7;j++){
     const a=j===7?x:x+round(5*sin(j*4+t*8)),b=v+3;
     line(hue,u-1,v,a-1,b);line(white,u,v,a,b);line(hue,u+1,v,a+1,b);u=a;v=b
    }
    glow(x,52,22,hue,'ed');p.shine(x,52,4,frost)
   }else{line(steel,x,41,x+3,47,x-2,52);line(slate,x+1,61,x-3,57)}
   rail(p,x-10,72,21,8);rail(p,x-4,81,9,13,true);lamp(p,x,89,hue,on,5)
  }
 }
 function kitchen(p,n){
  const {r,oval,ring,glow,rim,line,fade}=p;
  r(-X,0,X*2,H,fade(0,H,bark,rust,orange));
  for(let i=0;i<12;i++){
   r(-X,i*9,2*X,1,bark);
   for(let x=-X+(i%2)*9;x<X;x+=18){r(x,i*9,1,9,bark);r(x+2,i*9+1,15,1,orange)}
  }
  for(const s of sides)for(let j=0;j<6;j++){
   const x=(53+j*58)*s;
   for(const y of [23,48]){
    rail(p,x-24,y,49,5);
    for(let i=-2;i<=2;i++){
     const z=x+i*9,h=6+n(7),k=[mint,red,purple,amber][n(4)];
     rim(z-3,y-h-2,6,h,k,silver,ink);r(z-4,y-h-5,8,2,gold);r(z-2,y-h-1,2,h-3,ivory);r(z,y-6,3,2,ivory)
    }
   }
  }
  rim(-26,-8,53,71,plum,amber,ink);rim(-23,-4,47,64,indigo,gold,ink);
  for(let j=-2;j<=2;j++){
   const x=j*10,y=35+n(10);
   r(x-4,y,9,18,night);for(let b=0;b<3;b++)r(x-2,y+3+b*5,3,2,gold)
  }
  for(let j=0;j<21;j++){
   const x=n(42)-21,y=n(30)+14;line(lilac,x,y,x-2,y+5)
  }
  for(const x of [-14,0,14])r(x-1,0,3,58,rust);
  ring(0,22,21,ink,19,gold,17,bark,15,ivory);
  for(let i=0;i<12;i++){
   const a=i*T/12;line(berry,12*cos(a),22+12*sin(a),14*cos(a),22+14*sin(a))
  }
  line(ink,0,22,0,13);line(wine,0,22,-2,10);ring(0,22,2,orange,1,ink);
  glow(0,51,31,amber,'7d');wood(p,68)
 }
 function steam(p,x,y,t){
  for(let j=0;j<3;j++)for(let k=0;k<12;k++){
   const f=(k+round(t*8))%20,u=x+6*(j-1)+round(sin(j+k*.5+t*2)*1.6);
   p.r(u,y-f,2,2,ivory+'70')
  }
 }
 function loaf(p,x,y,a){
  const {oval,line,r}=p;
  oval(x,y,a,11,ink);oval(x,y-1,a-2,10,rust);oval(x,y-3,a-3,8,orange);
  oval(x-1,y-5,a-5,5,gold);
  for(let j=-1;j<=1;j++){
   line(rust,x+7*j-1,y-9,x+7*j+3,y-5,x+7*j+4,y-2);
   line(ivory,x+7*j-3,y-9,x+7*j+1,y-5,x+7*j+2,y-2)
  }
  for(let j=-2;j<3;j++)r(x+5*j,y+3+(j%2),2,1,amber)
 }
 function aid(p,t,d){
  const {r,line,oval,rim,glow}=p;
  for(let j=-1;j<=1;j++)oval(j*40,86,19,5,ink+'99');
  for(let j=0;j<3;j++){
   const x=-57+j,y=72-j*9;
   rim(x,y,31,10,[blue,teal,red][j],ivory,ink);
   r(x+6,y+1,2,7,ivory);r(x+9,y+1,1,7,ivory);r(x+23,y+1,3,7,ivory);line(bark,x+2,y+6,x+29,y+6)
  }
  r(-43,54,4,11,ivory);r(-47,58,12,4,ivory);
  rim(-15,68,31,14,orange,amber,ink);
  for(let i=-2;i<=2;i++)r(i*6-1,71,3,9,rust);
  loaf(p,-3,61,16);loaf(p,3,71,16);
  line(ink,45,68,56,48);line(ivory,46,68,57,48);oval(57,48,3,5,ink);oval(57,48,2,4,silver);
  oval(41,70,17,14,ink);oval(41,70,15,12,blue);oval(41,69,15,9,spray);oval(41,67,17,7,ink);oval(41,67,15,5,ivory);oval(41,67,13,4,orange);
  for(let j=-2;j<=2;j++)r(41+j*4,66+j%2,3,2,j%2?wine:mint);
  glow(40,64,24,amber,'7e');steam(p,39,62,t);
  for(let j=0;j<3;j++){
   const x=(j-1)*40,on=d.done||d.notes?.includes(j);
   rim(x-11,92,23,9,on?teal:bark,on?mint:gold,ink);
   if(on)for(let v=0;v<2;v++)line(ivory,x-5,95+v,x-2,98+v,x+4,92+v);
   else r(x-5,96,11,2,orange)
  }
 }
 function ferry(p,t,d){
  const {line,poly,r,rim,oval,glow,ring}=p;
  const y=round(79+sin(t*2));
  for(const s of sides){
   const x=s*60;
   rail(p,x-3,16,7,78,true);rail(p,x-7,17,15,5);rail(p,x-7,74,15,6);lamp(p,x,13,mint);
   line(ink,x,26,s*31,41,s*20,42);line(gold,x,25,s*31,40,s*20,41)
  }
  for(let i=0;i<6;i++){
   const a=(i+t)%7;oval(-16-round(a*5),y-60-round(a*3),3+floor(a),2+floor(a),silver+'8e')
  }
  rim(-22,y-55,13,24,wine,rose,ink);r(-21,y-50,11,6,ivory);rail(p,-24,y-59,17,5,true);
  r(14,y-66,2,29,ink);poly(red,16,y-66,32,y-61,16,y-57);r(17,y-64,2,6,amber);
  rim(-5,y-47,35,19,ivory,white,ink);rail(p,-9,y-49,44,4);
  for(let i=0;i<4;i++){r(-2+i*8,y-42,6,8,ink);r(-1+i*8,y-41,4,6,lake);r(-1+i*8,y-41,2,4,mint)}
  lamp(p,28,y-53,gold,true,2);
  rim(-41,y-31,82,22,ivory,white,ink);rail(p,-43,y-32,86,4);
  for(let j=0;j<3;j++){
   const x=(j-1)*26,on=d.done||d.notes?.includes(j);
   rim(x-10,y-24,21,11,on?gold:lake,on?amber:mint,ink);
   for(const s of sides)r(x+4*s,y-24,2,11,ink);
   if(on)glow(x,y-20,16,amber,'d3');
   else line(frost,x-9,y-19,x-6,y-22)
  }
  poly(ink,-54,y-13,13,y-13,54,y-18,45,y,35,y+6,-42,y+6);
  poly(wine,-50,y-10,49,y-14,42,y,33,y+4,-41,y+4);
  poly(blue,-50,y-11,15,y-10,51,y-16,45,y-5,-45,y-2);
  line(ivory,-50,y-10,13,y-10,50,y-15);
  for(let j=-3;j<=3;j++)ring(11*j,y-6,2,ink,1,amber);
  for(let k=0;k<4;k++)r(-45+round(sin(k+t)*6),y+4+2*k,86-k*8,1,k%2?teal:ivory);
  for(const s of sides)for(let i=0;i<3;i++)r(s*60-12,85+5*i,25,4,i?bark:orange)
 }
 function light(p,t,d){
  const {poly,r,oval,line,glow,rim}=p,k=score(d),x=-16;
  for(let i=0;i<3;i++)boat(p,20+22*i,83+round(sin(t*2+i))+i%2*14);
  poly(ink,-65,112,-52,91,-38,84,5,84,17,98,38,112);
  poly(navy,-61,112,-50,94,-32,88,2,87,12,99,22,112);
  for(let j=0;j<21;j++){
   const u=-50+(j*39)%51,v=96+(j*19)%16;
   oval(u,v,7,3,night);r(u-5,v-3,9,1,steel)
  }
  poly(ink,x-11,34,x+11,34,x+19,92,x-19,92);
  for(let j=0;j<52;j++){
   const a=9+floor(j/7),b=j%23<12;
   r(x-a,38+j,2*a+1,1,b?silver:wine);
   r(x-a,38+j,a+3,1,b?ivory:red);r(x-a+2,38+j,2,1,b?white:rose)
  }
  rim(x-4,77,9,13,bark,amber,ink);lamp(p,x,64,gold,!!k);
  r(x-1,4,3,20,ink);rim(x-10,18,21,19,blue,mint,ink);
  poly(ink,x-16,18,x,5,x+16,18);poly(red,x-12,17,x,8,x+12,17);line(rose,x-9,16,x,9,x+3,16);
  rail(p,x-15,34,31,5,true);lamp(p,x,26,amber,true,6);
  const z=42+round(33*sin(t*.94));
  poly(amber+'55',x+7,24,X,z-52,X,z+40,x+7,30);poly(ivory+'aa',x+7,26,X,z-24,X,z+12,x+7,29);
  glow(x+3,26,34,amber,'de');
  for(let i=0;i<3;i++)lamp(p,x-10+i*10,97,gold,i<k)
 }
 function traveller(p,x,y,k,small){
  const {r,oval}=p,h=small?6:10;
  r(x-3,y-4,2,5,ink);r(x+1,y-4,2,5,ink);
  r(x-4,y-h,8,h-3,ink);r(x-3,y-h,6,h-4,k);r(x-3,y-h,4,1,ivory);
  oval(x,y-h-5,4,5,ink);oval(x,y-h-4,3,3,'#f7ae71');oval(x,y-h-8,3,2,bark);
  r(x-2,y-h-8,5,1,rust);r(x+1,y-h-5,1,2,ink)
 }
 function shelter(p,t,d){
  const {r,rim,oval,glow,line,poly,ring}=p,n=score(d);
  oval(0,49,64,32,ink);oval(0,48,62,29,steel);oval(0,47,60,26,teal);oval(0,48,53,25,navy);
  for(let k=-4;k<=4;k++){
   line(mint,k*6,25,k*12,42);r(k*12-3,36,6,4,amber)
  }
  rim(-58,44,117,36,blue,mint,ink);rail(p,-63,41,127,5,true);rail(p,-60,78,121,5,true);
  for(const s of sides){
   rail(p,52*s-4,45,8,36,true);rail(p,26*s-4,45,8,36,true);
   rim(39*s-7,51,14,22,berry,silver,ink);
   for(let j=0;j<3;j++)r(39*s-6,53+j*7,12,4,amber)
  }
  ring(0,28,17,ink,15,ivory,13,red);r(-9,25,19,6,white);r(-3,19,7,18,white);
  rim(-22,49,45,35,ink,silver,ink);
  const a=7+n*4;
  r(-a,52,2*a+1,31,gold);r(-a,53,2*a+1,12,amber);
  poly(amber+'45',-a,83,a,83,a+27,112,-a-30,112);glow(0,65,39,gold,'ba');
  for(let i=0;i<3;i++)lamp(p,(i-1)*12,47,mint,i<n);
  for(let i=0;i<4;i++)r(-25-3*i,84+i*4,51+6*i,4,i%2?slate:steel);
  for(let i=0;i<3;i++){
   const s=i===0?-1:1,x=i===1?0:s*(44-(i<n?30:0)),y=i===1?90:96;
   traveller(p,x-5,y,[rose,mint,purple][i],false);traveller(p,x+4,y,orange,true);
   r(x-6,y+5,16,1,ivory+'90')
  }
  for(let j=0;j<64;j++){
   const y=round((j*39+t*88)%116),x=j*41%201-100;
   if(abs(x)>23)line(silver+'74',x,y,x-2,y+7)
  }
 }
 function reel(p,x,y,t){
  const {ring,r,line,oval}=p;
  ring(x,y,20,ink,18,silver,17,slate,15,ink,12,plum,11,steel);
  for(let j=0;j<6;j++){
   const a=j*T/6+t,u=x+round(8*cos(a)),v=y+round(8*sin(a));
   oval(u,v,3,3,ink);r(u,v-2,2,1,silver)
  }
  ring(x,y,5,ink,4,orange,2,ivory)
 }
 function west(p,t,d){
  const {rim,r,line,poly,glow,ring}=p;
  rim(-53,9,107,93,steel,silver,ink);rim(-49,12,99,87,blue,silver,ink);
  rim(-46,15,93,43,navy,steel,ink);
  reel(p,-24,36,t*1.4);reel(p,24,36,t*1.4);
  line(ink,-41,39,-31,55,-16,62,16,62,31,55,41,39);
  line(gold,-41,37,-31,54,-16,61,16,61,31,54,41,37);
  rail(p,-9,40,19,17,true);lamp(p,0,29,rose,true,3);
  rim(-43,63,87,18,ink,teal,ink);
  for(let i=-7;i<=7;i++)r(i*6,65,1,14,navy);
  for(let j=0;j<3;j++){
   const x=(j-1)*27,k=colours[j],on=d.done||j===d.last||j<score(d);
   let v=72;
   for(let i=-13;i<=13;i++){
    const b=round(72+sin(t*3+i*1.24)*max(0,8-abs(i)));
    line(on?white:k,x+i-1,v,x+i,b);v=b
   }
   glow(x,72,13,k,on?'c5':'57');rim(x-11,86,23,9,on?k:slate,k,ink);
   poly(on?ink:k,x-3,87,x+4,90,x-3,93)
  }
  for(const s of sides)for(const y of [15,97])ring(s*49,y,2,ink,1,silver)
 }
 function east(p,t,d){
  const {r,oval,line,rim,glow}=p;
  for(const s of sides){
   const x=s*50;
   rail(p,x-4,1,8,110,true);
   for(let j=0;j<3;j++){
    const v=24+j*24;
    rail(p,x-10,v-5,20,9);lamp(p,x,v,colours[j],d.done||j<score(d)||d.last===j,6)
   }
  }
  rail(p,-4,-4,9,34);rail(p,-8,9,17,5,true);
  for(let j=0;j<3;j++){
   const y=51+round(((j/3+t*.5)%1)*33),w=y-41;
   for(const s of sides)line(colours[j],s*(w-8),y,s*w,y-3,s*(w+5),y-7)
  }
  oval(0,42,14,22,ink);oval(0,42,12,20,gold);oval(0,42,10,18,rust);
  rim(-10,30,21,19,navy,mint,ink);
  for(let j=-2;j<=2;j++){
   r(j*4-1,32,2,15,teal);r(j*4-1,34,2,10,mint)
  }
  rail(p,-14,50,29,6,true);lamp(p,0,60,mint,true,5);
  for(let i=0;i<4;i++){
   const a=round(8+((i/4+t*.36)%1)*49);
   oval(0,94,a,round(a*.18),lilac);oval(0,94,a-2,max(0,round(a*.18)-1),night)
  }
  const k=round(9+sin(t*3)*3);
  glow(0,88,39,lilac,'ff');p.star(0,88,k,pink);p.shine(0,88,k-2,white)
 }
 function rest(p,t){
  const {r,oval,rim,line,glow,ring}=p;
  for(const s of sides){
   rail(p,s*67-4,-6,9,91,true);rail(p,s*67-8,54,17,10);lamp(p,s*67,30,gold,true,5)
  }
  rail(p,-91,68,183,7);wood(p,74);oval(-23,85,36,9,ink);oval(-23,83,36,9,silver);oval(-23,81,32,9,ivory);
  oval(-46,61,14,13,ink);oval(-46,61,12,11,gold);oval(-46,61,8,7,ink);oval(-46,61,6,5,teal);
  oval(-21,61,24,23,ink);oval(-21,61,22,21,ivory);r(-45,44,49,18,ink);r(-43,45,45,17,ivory);r(-42,54,43,8,mint);
  oval(-21,44,24,8,ink);oval(-21,44,22,6,gold);oval(-21,44,20,5,rust);oval(-21,43,18,3,bark);r(-34,43,9,1,amber);
  ring(-20,66,11,ink,10,blue);ring(-20,61,3,ivory,1,blue);r(-21,63,3,9,ivory);r(-25,65,11,2,ivory);
  line(ivory,-27,68,-24,71,-20,72,-16,71,-13,68);glow(-23,45,23,orange,'7e');steam(p,-20,36,t);
  oval(32,87,27,10,ink);oval(32,86,25,8,silver);oval(32,84,23,7,ivory);loaf(p,31,76,21);loaf(p,36,67,18);
  for(let i=0;i<7;i++)r(22+i*4,83+i%2,2,1,rust)
 }
 function find(p,t){
  const {poly,r,oval,rim,line,glow,star,shine}=p,y=round(34+3*sin(t*2));
  oval(0,99,51,7,ink);rim(-38,71,77,26,rust,amber,ink);rim(-42,68,85,14,gold,ivory,ink);
  oval(0,72,40,8,ink);oval(0,72,36,6,indigo);oval(0,70,30,4,purple);
  for(const s of sides)rail(p,s*27-4,81,8,18);
  for(let j=-2;j<=2;j++)r(j*9-1,91,2,2,ink);
  bolt(p,0,89,11);star(0,89,7,mint);glow(0,68,31,mint,'ce');
  for(const s of sides)for(let j=0;j<4;j++){
   const x=(26+j*6)*s,a=round(6*(.5+.5*cos(2*t+j)));
   shine(x,14+j*15,a,j%2?amber:mint)
  }
  glow(0,y,44,'#55faff','ed');
  poly(ink,0,y-27,19,y-1,19,y+12,9,y+23,-9,y+23,-19,y+12,-19,y-1);
  poly(frost,0,y-24,17,y,17,y+11,8,y+21,-8,y+21,-17,y+11,-17,y);
  poly(spray,0,y-23,16,y,8,y-1,6,y+14,-10,y+12);
  poly('#297dea',16,y+1,7,y+13,8,y-2);poly(lake,16,y+2,16,y+10,8,y+19,-8,y+19,6,y+13);
  poly(teal,-16,y+1,-8,y-1,-10,y+12,-16,y+10);poly(mint,-10,y+12,0,y-17,5,y+10);
  line(white,0,y-19,-7,y-2,-6,y+6);shine(-7,y-2,5,white);shine(8,y+13,4,frost)
 }
 function secret(p,t){
  const {line,r,poly,ring,oval,glow}=p;
  for(let j=-2;j<=2;j++){
   const x=j*24,y=85+round(2*sin(t*2+j))+abs(j%2)*16;
   boat(p,x,y,j>0?1:-1)
  }
  for(let i=0;i<4;i++){
   const x=-25+15*i,y=32+round(5*cos(i+t*.57));
   line(plum,x-5,y-2,x-2,y-2,x,y,x+2,y-2,x+4,y-2)
  }
  // Faceted amber and blue glass around the rescued city.
  for(const s of sides){
   for(let j=0;j<8;j++){
    const x=s*(64+42*j);
    rail(p,x-3,2,7,108);
    for(let k=0;k<4;k++){
     const u=x+s*21,v=15+k*28;
     poly(ink,u,v-15,u+19,v,u,v+15,u-19,v);
     poly(k%2?mint:pink,u,v-13,u+16,v,u,v+13,u-16,v);
     poly(k%2?teal:purple,u,v-10,u+13,v,u,v+10);
     ring(u,v,7,ink,5,gold,3,ivory)
    }
   }
   for(let i=0;i<5;i++){
    const a=i*PI/10,b=(i+1)*PI/10;
    const point=(v,z)=>[s*round(z*sin(v)),round(62-.82*z*cos(v))];
    poly(ink,...point(a,86),...point(b,86),...point(b,55),...point(a,55));
    poly(i%2?purple:teal,...point(a+.02,83),...point(b-.02,83),...point(b-.02,58),...point(a+.02,58));
    poly(i%2?pink:mint,...point(a+.04,78),...point(b-.04,78),...point((a+b)*.5,60));
    line(gold,...point(a,57),...point(b,57));
    line(amber,...point(a,56),...point(b,56))
   }
   rail(p,s*59-3,60,7,50);lamp(p,s*59,60,gold,true,4)
  }
  rail(p,-X,106,X*2,6);glow(0,30,35,gold,'a1');ring(0,10,9,ink,7,gold,5,orange);p.shine(0,10,6,ivory)
 }
 const scenes={launch,grid,aid,ferry,light,shelter,west,east,rest,find,secret};
 let bg,frame,active,previous;
 return (c,x,y,w,h,t,kind,d={})=>{
  if(w<=0||h<=0||!Object.hasOwn(scenes,kind))return;
  const tick=floor(max(0,t||0)/100),seconds=tick*.1;
  const key=[kind,tick,d.done,d.last,d.lights?.join(''),d.notes?.join('')].join('/');
  const sky=['light','shelter','ferry','secret'].includes(kind);
  if(!frame){frame=tileCanvas(2*X,H);bg=tileCanvas(2*X,H)}
  if(active!==kind){
   const b=bg.getContext('2d'),p=skyPixels(b,H),rnd=prng(977271+Object.keys(scenes).indexOf(kind)*493),n=i=>floor(rnd()*i);
   b.save();b.translate(X,0);
   if(sky)harbour(p,n,kind==='secret');
   else if(kind==='aid')kitchen(p,n);
   else depths(p,n,kind==='west'||kind==='east');
   b.restore();active=kind
  }
  if(previous!==key){
   const a=frame.getContext('2d'),p=skyPixels(a,H);
   a.drawImage(bg,0,0);a.save();a.translate(X,0);
   if(sky)weather(p,seconds,kind!=='secret');
   else if(kind!=='aid')current(p,seconds);
   scenes[kind](p,seconds,d);
   a.restore();previous=key
  }
  const width=min(2*X,max(140,round(w*H/h)));
  c.save();c.imageSmoothingEnabled=false;
  c.drawImage(frame,X-floor(width/2),0,width,H,x,y,w,h);c.restore()
 }
})();
