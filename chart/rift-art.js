'use strict';
// Route 13 · Someone Came Back. The central 144 × 112 pixels always survive
// the phone crop. Landscape reveals the furnaces on the far side of the rift.
const drawRiftArt=(()=>{
 const {floor,round,sin,cos,PI,abs,min,max,sqrt}=Math,X=352,H=112,tau=2*PI,sides=[-1,1];
 const ink='#0c0c27',night='#19193f',basalt='#2c2c5b',slate='#4c5484',steel='#8e98bb',silver='#d6e7f4',
  plum='#451d42',vine='#76294a',rust='#aa4840',bronze='#d76a34',brass='#f99936',gold='#ffcb50',
  straw='#ffeb98',ivory='#fff8da',ruby='#c43149',red='#fc5056',rose='#ff8a80',pink='#ffb0ba',
  navy='#10345d',cyan='#086d8c',sea='#13b1b6',mint='#5ff8d0',frost='#c4ffff',violet='#7564bc',lilac='#d0a4ff';
 const tally=d=>d.done?4:d.notes?.length||0;
 function pin(p,x,y,col,lit=true,s=3){
  p.ring(x,y,s+2,ink,s+1,lit?brass:steel,s,lit?col:slate,s-2,lit?ivory:basalt);
  if(lit)p.glow(x,y,s*5,col,'88')
 }
 function tube(p,x,y,w,h,iron=false){
  const {r,rim,fade}=p;
  const k=iron?[basalt,slate,steel,silver]:[vine,rust,brass,straw];
  rim(x,y,w,h,k[0],k[3],ink);
  if(w>h){
   r(x,y,w,h,fade(y,h,k[3],k[2],k[1],k[0]));
   for(let i=4;i<w-1;i+=9)r(x+i,y+2,2,2,ink)
  }else{
   r(x+1,y,w-3,h,k[1]);r(x+1,y,round(w/3),h,k[2]);r(x+2,y,1,h,k[3]);
   for(let i=4;i<h-1;i+=9)r(x+w-2,y+i,2,2,ink)
  }
 }
 function chain(p,x,y,end){
  for(let v=y;v<end;v+=7){
   p.ring(x,v,3,ink,2,steel,1,night);
   p.r(x-1,v+1,3,6,ink);p.r(x,v+1,1,6,gold)
  }
 }
 function paw(p,x,y,s,col=ink){
  for(const m of sides){
   p.oval(x+2*s*m,y-3*s,s,2*s,col);p.oval(x+5*s*m,y-s,s,s+1,col);
   p.oval(x+2*s*m,y+3*s,2*s,2*s,col)
  }
  p.oval(x,y+2*s,2*s,2*s,col)
 }
 function sparks(p,t){
  for(let i=0;i<77;i++){
   const x=round((i*107)%530-265+6*sin(t*2+i)),y=105-floor((i*17+(i%12+5)*t)%107);
   p.r(x,y,1,i%2+1,i%3?gold:ivory);
   if(i%6===0)p.shine(x,y,round(2+sin(i+3*t)),gold)
  }
 }
 function steam(p,x,y,t,h=23){
  for(let i=0;i<11;i++){
   const j=(i/11+t*.57)%1;
   p.oval(x+round(5*j*sin(7*j+t)),y-round(j*h),1+floor(j*7),4,j<.5?'#ddfffc44':'#e5fff918')
  }
 }
 // Sky gradients, two receding cliff lines, glassworks and slag terraces
 // are static. Painting them once keeps the moving instruments inexpensive.
 function rift(p,id){
  const {r,oval,poly,line,glow,fade}=p,rand=prng(8131+713*id),n=a=>floor(a*rand());
  const cold=[0,1,4,5,8,11].includes(id),dawn=[2,7,9,13].includes(id);
  const sky=cold?[navy,cyan,sea,frost]:dawn?[basalt,violet,rose,straw]:[ink,basalt,vine,brass];
  r(-X,0,2*X,H,fade(0,90,...sky,brass,ruby));
  for(let i=0;i<440;i++)r(n(2*X)-X,n(45),1+n(8),1,i%3?'#fff6dc44':'#0a144722');
  for(const m of sides)for(let i=0;i<2;i++){
   const col=i?basalt:sky[1],shadow=i?night:sky[0],shine=i?bronze:sky[2];
   let z=i?48:26;
   while(z<X){
    const x=m*z,w=5+n(14),y=round(64+i*15-min(z/3,24)-n(i?22:31)+6*sin(z*.08+id));
    r(x-(m<0?w:0),y,w+1,88-y,col);r(x,y,2,88-y,shine);
    r(x+m*3,y+4,2,82-y,shadow);r(x+m*(w-3),y+7,2,79-y,shadow);
    line(shine,x,y,x+m*w,y);
    if(n(5)===0){
     const a=x+round(w*.5)*m;
     r(a-4,y-11,9,11,shadow);oval(a,y-10,4,4,shadow);
     r(a-1,y-19,3,8,col);r(a-1,y-20,3,1,gold);
     for(let j=-1;j<2;j++)r(a+2*j,y-8,1,4,j?gold:red)
    }
    z+=w
   }
  }
  // Lit stacks and service bridges follow the vanishing point.
  for(const m of sides){
   for(let i=0;i<6;i++){
    const x=m*(20+64*i),y=51+n(17);
    for(let a=0;a<4;a++){
     const u=x+m*a*13,v=y+n(6),h=6+n(24);
     r(u-5,v-h,11,h+25,plum);r(u-4,v-h,2,h+18,vine);
     r(u-6,v-h,13,2,rust);r(u-5,v-h+2,11,1,night);
     for(let j=0;j<5;j++)for(let s=-1;s<=1;s++)r(u+s*3,v-h+6+5*j,1,2,n(3)?brass:straw)
    }
    for(const a of [y,y+4])line(night,x,a,x+64*m,a+5);
    for(let j=0;j<=60;j+=5)r(x+j*m,y+round(j/13),1,5,night)
   }
  }
  r(-X,0,X*2,86,fade(0,86,'#cafbff00',cold?'#86f8ff40':'#ee8b6433','#51224924','#fe785c93'));
  r(-X,76,X*2,36,fade(76,36,straw,brass,bronze,ruby,vine));
  for(let i=0;i<940;i++){
   const y=n(35);r(n(X*2)-X,y+76,2+n(17),1,y<10?ivory:n(2)?brass:'#93274460')
  }
  for(const m of sides)for(let z=63;z<X;){
   const y=34+n(53),x=z*m,w=9+n(12);
   poly(ink,x,y,x+w*m,y-4,x+w*m,H,x,H);
   poly(basalt,x,y,x+m*4,y+1,x+m*4,H,x,H);
   poly(slate,x,y,x+m*4,y-4,x+m*w,y-4,x+m*5,y+1);
   line(gold,x,y,x+m*4,y-4,x+m*w,y-4);
   if(n(3)===0){
    r(x,y,3,H-y,ruby);r(x+1,y,1,H-y,gold);glow(x,y+18,18,brass)
   }
   z+=w
  }
  glow(0,65,63,gold,'77')
 }
 function pressure(p,t,d){
  const {r,ring,line,poly,oval,glow,shine,fade}=p,k=d.done?2:d.pressure??5;
  for(const m of sides){
   tube(p,46*m-6,-3,13,79);tube(p,46*m-11,17,23,6,true);
   tube(p,m<0?-88:8,56,81,15,true);
   p.rim(m*54-6,33,13,47,cyan,frost,ink);
   const level=round(9+4*k);
   r(m*54-5,78-level,11,level,fade(78-level,level,mint,sea,navy));
   for(let i=0;i<6;i++)r(m*54-5,42+i*6,4,1,frost);
   for(let i=0;i<4;i++)r(m*54+(i%2?0:3),75-floor((i*8+t*5)%level),2,2,frost);
   tube(p,m*54-9,79,19,6);steam(p,m*64,58,t,36)
  }
  r(-X,89,2*X,23,fade(89,23,mint,cyan,navy));
  for(let i=0;i<60;i++)r(i*61%210-104+round(4*cos(t*3+i)),90+i*7%22,i%13+3,1,i%3?mint:navy);
  oval(0,98,44,5,'#17204488');
  ring(0,54,44,ink,42,bronze,41,straw,39,brass,36,rust,35,ink,32,steel,31,ivory);
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   ring(39*cos(a),54+39*sin(a),2,vine,1,straw)
  }
  for(let i=0;i<=48;i++){
   const a=PI*(.75+i/32),c=i===16?sea:i<26?navy:ruby;
   line(c,29*cos(a),54+29*sin(a),(i%8?27:21)*cos(a),54+(i%8?27:21)*sin(a))
  }
  const a=PI*(.75+k/4),u=26*cos(a),v=26*sin(a);
  ring(-10,30,5,navy,4,mint,2,ivory);
  poly(ink,u,54+v,5*sin(a),54-5*cos(a),-8*cos(a),54-8*sin(a),-5*sin(a),54+5*cos(a));
  poly(k===2?sea:ruby,u,54+v,3*sin(a),54-3*cos(a),-3*sin(a),54+3*cos(a));
  ring(0,54,6,ink,4,brass,2,ivory);
  p.rim(-11,64,23,9,night,bronze,ink);
  for(let i=0;i<6;i++)r(-8+i*3,66,2,5,i<k?k===2?mint:brass:slate);
  glow(-21,36,16,ivory,'55');shine(-24,24,3+round(sin(4*t)),ivory)
 }
 function span(p,t,d){
  const {r,poly,line,glow,shine,oval}=p;
  const order=d.bell?[0,2,1]:[2,0,1],next=order[tally(d)];
  for(const m of sides){
   tube(p,m*65-5,43,11,53,true);
   pin(p,m*65,39,gold,true,5);
   line(ink,m*62,44,m*73,29,m*87,13,m*101,0);
   line(gold,m*63,44,m*74,29,m*88,13,m*102,0);
   steam(p,m*54,85,t,27);glow(m*35,83,35,brass,'bb')
  }
  for(let i=0;i<3;i++){
   const x=(i-1)*42,lit=order.indexOf(i)<tally(d),pulse=i===next;
   const y=lit?47:54+round(2*sin(3*t+i)),k=lit?mint:pulse?gold:rose;
   poly(ink,x-16,y-6,x+15,y-6,x+20,y+8,x+17,y+24,x-16,y+24,x-20,y+8);
   poly(lit?cyan:basalt,x-17,y+8,x+17,y+8,x+15,y+21,x-14,y+21);
   poly(lit?sea:slate,x-14,y-4,x+14,y-4,x+18,y+7,x-18,y+7);
   line(k,x-18,y+7,x+18,y+7);line(silver,x-15,y-5,x+14,y-5);
   line(k,x+7,y-4,x+11,y+1,x+6,y+7,x+10,y+13,x+6,y+21);
   line(k,x-14,y+2,x-8,y+5,x-11,y+16,x-8,y+21);
   for(let a=0;a<=i;a++)oval(x+(a-i*.5)*7,y+1,2,1,ivory);
   pin(p,x,y+15,k,lit||pulse,3);
   if(pulse){
    const h=32+round(3*sin(t*4));
    poly(ink,x-9,h-5,x+9,h-5,x,h+5);poly(gold,x-6,h-4,x+6,h-4,x,h+2);
    glow(x,h,18,straw);shine(x+4,y-4,3,ivory)
   }
  }
 }
 function child(p,x,y,m,col,scarf){
  const {oval,r,line,poly}=p;
  oval(x,y-16,5,5,col);
  oval(x-3*m,y-19,4,3,col);r(x-7*m,y-18,4,6,col);
  poly(col,x-3,y-12,x+3,y-12,x+5,y-4,x-5,y-4);
  for(const a of sides){r(x+2*a-1,y-5,2,6,col);r(x+2*a-1,y,3,1,col)}
  line(col,x+2*m,y-10,x+7*m,y-8,x+9*m,y-10);
  line(col,x+2*m,y-9,x+7*m,y-7,x+9*m,y-9);
  r(x-4,y-13,9,2,scarf);poly(scarf,x-2*m,y-13,x-13*m,y-10,x-11*m,y-8,x-3*m,y-11)
 }
 function brassBell(p,x,y,a,col,lit=false){
  const {r,oval,ring,poly,line,glow}=p;
  const h=round(a*1.42),w=round(a*.72);
  ring(x,y-2,4,ink,3,brass,1,vine);
  ring(x,y+h+2,4,ink,3,brass,1,straw);
  oval(x,y+w,w+2,w+2,ink);oval(x,y+w,w,w,brass);
  poly(ink,x-w-2,y+w,x+w+2,y+w,x+a+2,y+h,x+a+2,y+h+3,x-a-2,y+h+3,x-a-2,y+h);
  poly(rust,x-w,y+w,x+w,y+w,x+a,y+h,x-a,y+h);
  for(let u=-w;u<=w;u++){
   const v=round(w-sqrt(w*w-u*u));
   r(x+u,y+v,1,h-v,u<-w*.68?bronze:u<-w*.32?straw:u<w*.15?brass:u<w*.66?bronze:rust)
  }
  line(vine,x-w,y+w,x+w,y+w);r(x-a,y+h,a*2+1,2,gold);
  ring(x,y+h-4,3,ink,2,col,1,ivory);
  if(lit)glow(x,y+h-3,19,col)
 }
 function table(p){
  const {r,line}=p;
  for(let i=0;i<8;i++){
   r(-X,35+i*10,2*X,10,[vine,rust,plum][i%3]);
   r(-X,35+i*10,2*X,2,ink);r(-X,37+i*10,2*X,1,bronze);
   for(let m=-3;m<=3;m++)line(ink,52*m+3*i,34+10*i,52*m+3*i+3,44+10*i)
  }
 }
 function post(p,t,d){
  const {r,line,poly,glow,oval,shine}=p,z=tally(d);
  table(p);glow(-35,66,62,brass);
  poly(ink,-63,18,58,7,66,94,-55,106);
  poly(straw,-61,19,56,10,63,90,-54,101);
  poly(ivory,-58,21,54,12,61,88,-52,98);
  poly(rust,-53,27,0,22,6,87,-47,92);
  poly(brass,-51,29,-2,24,4,85,-45,90);
  oval(-24,49,16,16,straw);
  poly(vine,-48,69,-34,58,-19,74,-9,60,2,63,4,85,-45,90);
  child(p,-33,72,1,plum,ruby);brassBell(p,-16,49,8,gold);
  for(let i=0;i<4;i++)line(bronze,12,64+6*i,52,60+6*i);
  p.rim(33,20,16,17,rose,ruby,rust);p.star(41,28,6,straw);
  if(z>=2)paw(p,26,48,2,z>=3?plum:'#895244aa');
  if(z<2){
   const rand=prng(42);
   for(let i=0;i<(z?44:109);i++)oval(26+round(43*rand())-22,44+round(rand()*32)-16,1+floor(rand()*6),3,z?'#49394980':'#211d36bf')
  }
  if(z===1)steam(p,24,50,t,32);
  if(z>=3){glow(27,49,18,gold,'44');shine(36,37,3+round(2*sin(3*t)),gold)}
  if(!z){
   const a=round(sin(t*3)*4);
   poly(ink,29+a,61,64+a,85,59+a,94,20+a,70);poly(bronze,31+a,65,62+a,86,59+a,91,26+a,69);
   poly(rust,23+a,72,7+a,63,17+a,48,31+a,61);line(gold,24+a,72,31+a,60)
  }
 }
 function tracks(p,x,y,dx,dy,z){
  const {line,r}=p;
  for(let i=0;i<z;i+=6)r(x+dx*i-(dx?1:10),y+dy*i-(dy?1:10),dx?3:21,dy?3:21,rust);
  for(const m of sides){
   const u=x+dy*m*7,v=y+dx*m*7;
   for(let j=-2;j<=2;j++)line([ink,steel,silver,slate,ink][j+2],u+dy*j,v+dx*j,u+dx*z+dy*j,v+dy*z+dx*j)
  }
 }
 function yard(p,t,d){
  const {r,line,poly,ring,rim,glow,shine}=p,k=d.done?1:d.dir??0;
  const dx=[0,1,0,-1][k],dy=[-1,0,1,0][k];
  tracks(p,-100,56,1,0,200);tracks(p,0,-5,0,1,123);
  ring(0,56,42,ink,40,brass,39,straw,38,rust,34,ink,31,slate,29,basalt);
  for(let i=0;i<20;i++){
   const a=i*tau/20;
   ring(36*cos(a),56+round(36*sin(a)),2,ink,1,i===0?mint:gold)
  }
  tracks(p,-36*dx,56-36*dy,dx,dy,72);
  // Wedge points along the selected rail, toward the green destination.
  pin(p,57,56,mint,true,6);shine(57,56,round(3+sin(t*5)),ivory);
  for(const m of sides)ring(9*m,68,5,ink,3,steel,1,ink);
  poly(ink,-18,47,18,47,14,66,-14,66);
  poly(bronze,-15,48,15,48,11,64,-11,64);
  for(let j=0;j<5;j++){
   const x=(j-2)*5,y=45+abs(j-2)*2;
   ring(x,y,5,ink,4,j%2?rust:basalt,2,j%2?gold:violet)
  }
  rim(-17,47,35,5,rust,straw,ink);line(gold,-13,55,13,55);
  for(let j=-1;j<2;j++)r(j*8-1,57,3,5,plum);
  glow(0,38,14,brass,'88');
  const pointer=(a,b,w,col)=>poly(col,dx*a+dy*w,56+dy*a-dx*w,dx*b,56+dy*b,dx*a-dy*w,56+dy*a+dx*w);
  pointer(22,34,10,ink);pointer(24,32,7,k===1?mint:gold);
  if(d.done){
   rim(-25,83,51,17,night,gold,ink);
   // Seven-segment display for 11:59.
   const marks=['0110000','1011011','1111011'];
   for(let i=0;i<4;i++){
    const x=i*10-18,bits=marks[[0,0,1,2][i]],col=straw;
    if(bits[0]==='1')r(x,86,6,1,col);
    if(bits[1]==='1')r(x+5,86,1,5,col);
    if(bits[2]==='1')r(x+5,91,1,5,col);
    if(bits[3]==='1')r(x,95,6,1,col);
    if(bits[4]==='1')r(x,91,1,5,col);
    if(bits[5]==='1')r(x,86,1,5,col);
    if(bits[6]==='1')r(x,90,6,1,col)
   }
   r(0,88,2,2,gold);r(0,92,2,2,gold)
  }
 }
 function mill(p,t,d){
  const {r,line,ring,rim,glow,fade}=p;
  tube(p,-78,14,157,12,true);tube(p,-79,87,159,13,true);
  for(let i=0;i<3;i++){
   const x=(i-1)*43,on=d.done?i!==1:!!d.lights?.[i],col=on?mint:rose;
   tube(p,x-8,-6,17,47);tube(p,x-8,66,17,51);
   rim(x-7,60,15,28,navy,silver,ink);
   if(on){
    r(x-5,64,11,23,fade(63,20,cyan,sea,mint));
    for(let j=0;j<8;j++)r(x-4+j*7%9,65+floor((j*19+t*18)%17),1,4,frost);
    steam(p,x+13,90,t+i,29)
   }else r(x-5,84,11,3,rust);
   tube(p,x-11,27,23,6);tube(p,x-11,87,23,6);
   pin(p,x,17,i===1?rose:mint,true,4);
   ring(x,52,19,ink,17,steel,16,basalt,14,ink,13,col,11,on?cyan:rust,9,night);
   for(let j=0;j<6;j++){
    const a=j*tau/6+(on?0:PI/6),u=round(cos(a)*15),v=round(sin(a)*15);
    for(let m=-1;m<2;m++)line(m<0?straw:brass,x+m,52,x+u+m,52+v);
    ring(x+u,52+v,3,ink,2,bronze,1,straw)
   }
   ring(x,52,6,ink,5,col,3,on?navy:vine);
   if(on)r(x-1,49,3,7,ivory);else r(x-3,51,7,3,ivory);
   glow(x,52,21,col,'55')
  }
 }
 function bells(p,t,d){
  const {r,line,oval,glow,shine}=p;
  tube(p,-85,7,171,7);
  for(let i=0;i<3;i++){
   const x=(i-1)*43,k=[rose,gold,mint][i],a=19-i*3,lit=d.done||d.last===i;
   const y=32+i*5+(lit?round(2*sin(t*8)):0);
   chain(p,x,13,y);tube(p,x-6,9,13,6,true);
   if(lit){
    glow(x,y+17,31,k,'ce');
    for(let j=0;j<2;j++){
     const v=round((t*14+j*6)%12);
     oval(x,76,17+v,3,k+'77');shine(x+13-j*27,y-3,4-v%4,ivory)
    }
   }
   brassBell(p,x,y,a,k,lit);
   for(let m=0;m<=i;m++)r(x+5*m-i*2-1,y+6,2,4,plum)
  }
  tube(p,-37,87,75,12,true);
  for(let i=0;i<4;i++)pin(p,i*18-27,93,[rose,gold,mint][[1,0,2,1][i]],i<tally(d),4);
  line(straw,-51,100,51,100)
 }
 function carriage(p,t,d){
  const {r,line,ring,glow,shine,rim,poly,fade}=p,z=tally(d);
  // Broken glass at left, leather strap over the aisle, empty bench at right.
  r(-X,0,2*X,H,fade(0,H,plum,bronze,rust,plum,ink));
  for(let i=-4;i<=4;i++){
   const x=i*50+13;
   rim(x-20,16,41,42,ink,straw,plum);
   r(x-18,18,37,38,fade(18,37,navy,violet,rose,straw));
   poly(basalt,x-18,56,x-18,49,x-11,37,x-3,45,x+5,28,x+18,50,x+18,56);
   poly(slate,x+5,28,x+4,51,x-3,45);
   line(frost+'77',x+5,20,x-14,42);line(frost+'88',x+16,24,x+1,39);
   tube(p,x-21,58,43,4);
   rim(x-20,69,43,24,vine,rose,ink);rim(x-21,89,45,8,ruby,pink,ink);
   for(let j=0;j<6;j++)r(x-17+j*7,71,1,15,rust)
  }
  tube(p,-103,5,207,6);r(-6,11,12,30,ink);r(-4,12,8,28,bronze);r(-3,13,2,25,straw);
  const x=round(3*sin(t*2));
  ring(x,46,10,ink,8,gold,6,plum,5,basalt);
  // Water runs down the strap. A muddy mark is pressed into the cushion.
  const drop=floor(t*14%31);
  p.oval(x,55+drop,1,2,mint);r(x,55+drop,1,1,frost);
  p.oval(37,87,15,6,rust);p.oval(47,84,5,3,bronze);
  for(let j=0;j<7;j++)p.oval(25+j*5,88+(j*5)%9,2,1,plum);
  if(z>=2)paw(p,36,86,1,ink);
  for(let i=0;i<3;i++)line(frost,-47+i*5,25,-44+i*5,39,-42+i*5,42);
  if(z>=3)paw(p,-37,46,1,frost);
  const u=[-37,x,39],v=[41,46,87];
  for(let j=0;j<3;j++){
   const i=[1,2,0][j];
   if(j<z)pin(p,u[i]+12,v[i]+5,mint,true);
   else if(j===z){glow(u[i],v[i],26,gold,'88');shine(u[i]-5,v[i]-6,round(4+2*sin(t*3)),ivory)}
  }
 }
 function cabin(p,x,y,lit){
  const {r,poly,line,rim,ring,glow,fade}=p;
  rim(x-27,y,55,34,rust,brass,ink);rim(x-29,y-2,59,6,bronze,gold,ink);
  for(let i=-1;i<=1;i++){
   const a=x+i*17;
   rim(a-6,y+6,13,15,lit?brass:cyan,silver,ink);
   r(a-5,y+7,11,13,fade(y+7,13,lit?ivory:frost,lit?gold:sea,lit?bronze:navy));
   poly(whiteGlass,a-5,y+7,a+2,y+7,a-5,y+14)
  }
  r(x-25,y+24,51,8,vine);r(x-25,y+25,51,1,straw);
  for(const m of sides){
   pin(p,x+22*m,y+28,lit?mint:gold,true,2);
   ring(x+17*m,y+36,4,ink,2,steel);
   line(gold,x+m*7,y+32,x+m*17,y+32)
  }
  ring(x,y+27,7,ink,6,brass,4,rust);p.star(x,y+27,4,straw);
  if(lit)glow(x,y+13,30,gold,'44')
 }
 const whiteGlass='#fdffff65';
 function cable(p,x,y){
  const {line,ring}=p;
  for(let i=0;i<5;i++)line([ink,steel,ivory,basalt,ink][i],-X,y+38+i,0,y+i,X,y-38+i);
  for(const m of sides)ring(x+8*m,y-round((x+8*m)*.108)+1,6,ink,4,brass,3,rust,1,straw)
 }
 function rescue(p,t,d){
  const {r,line,poly,ring}=p,z=tally(d),y=z===1?57+round(2*sin(t*2)):z===2?57:25;
  cable(p,0,9);
  for(const m of sides){
   r(m*8-1,12,3,y-11,ink);r(m*8,12,1,y-11,straw);
   line(ink,m*8,y-7,m*19,y-1);line(steel,m*8,y-6,m*19,y);
   tube(p,m*56-5,45,11,74,true);
   ring(m*56,47,10,ink,9,brass,7,rust,5,basalt,2,steel);
   pin(p,m*56,47,mint,z>=2);steam(p,m*46,98,t+m,42);
   const dir=z>2?-1:1;
   const a=m*37,b=55+round(3*sin(t*3));
   poly(ink,a-7,b-dir*4,a+7,b-dir*4,a,b+dir*5);poly(gold,a-4,b-dir*3,a+4,b-dir*3,a,b+dir*2)
  }
  cabin(p,0,y,z>=3);
  if(z>=2)tube(p,-8,13,17,5,true);
  const u=round(2*sin(t*3)),h=y+36;
  // The sling stays on the ledge until the hook catches it.
  for(const m of sides){
   line(ink,m,h,m,h+8,u+m*3,h+11,u+m*6,h+10,u+m*6,h+6);
   line(straw,m,h,m,h+7,u+m*3,h+10,u+m*5,h+9,u+m*5,h+6)
  }
  if(z<3){
   tube(p,-26,104,53,8,true);
   for(let j=0;j<3;j++)line(j===1?rose:ruby,-22,99+j,-7,101+j,0,96+j,12,101+j,24,97+j)
  }else{
   for(let j=0;j<3;j++)line(j===1?rose:ruby,u+3,71,u+j-2,77,u+j+4,83);
   brassBell(p,u+4,85,10,gold,true);p.shine(u-3,91,round(3+sin(t*4)),ivory)
  }
 }
 function beacon(p,t,d){
  const {r,poly,line,ring,oval,glow,shine,fade}=p;
  const k=d.bell?gold:mint,seq=d.bell?[0,0,1]:[1,0,0],z=tally(d),lit=z>0;
  const angle=t*2,dy=round(8*sin(angle));
  for(const m of sides){
   poly(k+(lit?'90':'50'),m*8,32,m*X,dy-7,m*X,68+dy,m*8,49);
   tube(p,m*49-3,57,7,48,true);
   if(!d.bell){
    for(let i=0;i<3;i++)line(i===1?mint:navy,m*50,57+i,m*37,63+i,m*23,65+i,m*11,56+i);
    pin(p,m*49,55,mint,true)
   }else{
    poly(ink,m*49,30,m*57,48,m*49,60,m*41,48);
    poly(brass,m*49,34,m*55,48,m*49,57,m*44,48);line(straw,m*49,36,m*49,54)
   }
  }
  poly(ink,-19,H,-12,46,12,46,19,H);poly(rust,-16,H,-10,46,10,46,16,H);
  poly(brass,-11,H,-7,46,0,46,0,H);
  for(let i=0;i<4;i++)r(-9,64+i*4,18,2,ink);
  p.rim(-16,23,33,32,navy,k,ink);
  r(-13,25,27,29,fade(25,29,night,d.bell?rust:cyan,night));
  oval(0,39,11,13,k);oval(0,39,7,12,ivory);
  for(const m of sides)tube(p,m*15-2,24,5,29,true);
  tube(p,-20,53,41,6);poly(ink,-23,23,0,4,23,23);poly(bronze,-18,21,0,7,18,21);
  line(straw,-16,20,0,7,4,20);ring(0,7,3,ink,2,k);
  const pulse=d.last===1?24:15;
  glow(0,39,(lit?pulse:11)*2,k,'bd');shine(0,39,(lit?pulse:8)+round(3*sin(t*5)),ivory);
  p.rim(-34,86,69,15,basalt,brass,ink);
  for(let i=0;i<3;i++){
   const x=(i-1)*21,w=seq[i]?14:6;
   p.rim(x-w/2,90,w,6,i<z?k:slate,i<z?ivory:steel,ink);
   if(z>i)glow(x,93,10,k)
  }
 }
 function lift(p,t,d){
  const {r,rim,line,glow,shine}=p,z=tally(d);
  const slide=z>=3?21:0;
  for(const m of sides){
   tube(p,m*56-5,-5,11,117,true);
   tube(p,m*32-4,10,9,108);
   const a=(m===1?1:-25)+slide*m;
   rim(a,23,24,78,slate,silver,ink);
   r(a+2,24,2,76,steel);r(a+21,24,3,76,basalt);
   rim(a+5,37,14,21,navy,gold,ink);
   line(sea,a+6,51,a+17,40);line(frost,a+6,55,a+15,46);
   for(let i=0;i<5;i++)r(a+4,74+i*4,16,2,ink);
   pin(p,a+12,65,slide?mint:gold,true,3)
  }
  if(slide){
   glow(0,71,32,straw);shine(9,66,4,ivory);
   child(p,-3,90,1,ink,rose);paw(p,12,89,1,plum)
  }
  tube(p,-47,100,95,7,true);
  // A child, a bell and a ticket without a passenger number.
  rim(-42,4,85,27,bronze,straw,ink);
  for(let i=0;i<3;i++){
   const x=(i-1)*27;
   rim(x-11,6,23,23,i<z?straw:basalt,i<z?ivory:steel,ink);
   if(i>=z){
    for(let j=-1;j<2;j++)r(x+5*j-1,17,3,2,steel)
   }else if(i===0)child(p,x+1,28,1,plum,red);
   else if(i===1)brassBell(p,x,12,7,gold,true);
   else{paw(p,x,17,2,plum);shine(x+8,12,round(3+sin(t*4)),ivory)}
  }
 }
 function arrival(p,t,d){
  const {line,ring,r,poly,glow}=p;
  const x=round(-32+48*(1-cos(min(t,4)*PI/4))*.5),y=40-round(x*.108)+round(sin(t*3));
  for(const m of sides){
   tube(p,m*62-4,7-m*7,9,111,true);pin(p,m*62,8-m*7,gold,true,4);
   line(ink,m*65,61,m*49,87,m*49,H);
   poly(ink,m*43,103,m*79,97,m*79,H,m*42,H);
   steam(p,m*47,99,t+m,33)
  }
  cable(p,x,16);
  for(const m of sides){
   r(x+8*m-1,y-22,3,13,ink);r(x+8*m,y-20,1,11,steel);
   line(ink,x+8*m,y-11,x+24*m,y);
   line(gold,x+8*m,y-10,x+24*m,y+1)
  }
  cabin(p,x,y,true);
  ring(x,y+27,3,d.bell?gold:mint);glow(x,y+26,15,d.bell?gold:mint)
 }
 function halt(p,t){
  const {r,poly,rim,glow,line,ring,shine}=p;
  tracks(p,-139,103,1,0,278);
  for(const m of sides){
   tube(p,m*46-4,24,9,64);line(ink,m*28,29,m*47,49);
   tube(p,m*46-7,77,15,9,true)
  }
  poly(ink,-67,30,-37,7,35,7,67,30);
  poly(cyan,-58,28,-36,10,34,10,57,28);
  for(let i=-4;i<=4;i++)line(mint,i*8,10,i*11,27);
  tube(p,-64,28,129,6);
  for(const m of sides){
   chain(p,m*33,33,47);pin(p,m*33,50,gold,true,5)
  }
  rim(-29,62,59,14,rust,straw,ink);
  r(-27,66,55,2,plum);tube(p,-32,74,65,6);
  for(const m of sides)r(24*m-2,81,5,7,ink);
  tube(p,-64,87,129,6,true);
  ring(0,23,15,ink,13,straw,12,navy);
  r(-3,14,7,19,mint);r(-9,20,19,7,mint);
  glow(0,23,22,mint,'9b');shine(3,21,round(3+sin(t*4)),ivory);
  ring(-5,66,5,ink,3,bronze,2,navy);
  rim(0,60,14,12,rose,ivory,ink);r(1,61,3,10,straw);steam(p,6,60,t,23)
 }
 function stamp(p,t){
  const {r,line,ring,rim,glow,shine,poly}=p;
  const y=12+round(3*sin(t*2));
  glow(0,55,76,straw);
  rim(-35,y,71,87,straw,ivory,plum);
  for(let i=-4;i<=4;i++)for(const m of sides)ring(i*8,y+43+44*m,2,plum);
  for(let i=-5;i<=5;i++)for(const m of sides)ring(35*m,y+43+i*8,2,plum);
  rim(-29,y+6,59,75,navy,bronze,rust);
  for(let i=0;i<15;i++){
   const a=i*tau/15;
   line(gold,16*cos(a),y+42+16*sin(a),27*cos(a),y+42+29*sin(a))
  }
  ring(0,y+42,24,plum,22,brass,21,straw,20,rust,18,plum);
  poly(ruby,0,y+23,7,y+38,11,y+33,14,y+48,7,y+56,-6,y+56,-15,y+48,-10,y+30,-5,y+39);
  poly(brass,0,y+30,6,y+43,9,y+39,9,y+49,5,y+54,-5,y+54,-10,y+47,-7,y+41,-4,y+44);
  p.star(0,y+46,8,straw);glow(0,y+46,16,gold);
  for(const m of sides)for(const a of sides)p.star(21*m,y+43+28*a,4,m===a?mint:gold);
  for(let i=0;i<9;i++){
   const a=t*.5+i*tau/9;
   shine(48*cos(a),y+43+42*sin(a),round(3+sin(i+3*t)*2),ivory)
  }
 }
 function book(p,t){
  const {r,rim,poly,line,oval,shine,glow,fade}=p;
  table(p);glow(0,49,76,straw);
  rim(-65,15,131,85,plum,brass,ink);
  for(let i=4;i>=0;i--)rim(-61+i,10+i*2,121,79,straw,ivory,rust);
  r(-56,15,112,66,fade(15,65,basalt,violet,rose,straw,ivory));
  oval(26,38,15,15,straw);glow(28,38,28,straw);
  for(let i=0;i<16;i++){
   const x=i*7-56,h=round(8+6*sin(i*3));
   r(x,53-h,7,h,plum);r(x,53-h,6,1,bronze);r(x+2,55-h,2,2,straw)
  }
  for(const m of sides){
   r(m*45-1,26,3,29,ink);r(m*45-3,21,7,6,ink);r(m*45-2,22,5,4,straw)
  }
  r(-56,53,112,4,ink);r(-56,57,112,24,brass);
  for(let i=0;i<7;i++)line(rust,-56,58+i*4,55,58+i*4);
  for(let i=-3;i<=3;i++)line(rust,14*i,57,18*i,80);
  // Each flip advances a pair of steps. Both sets stop at the rail.
  const frame=floor(t*3+12)%18,step=min(6,floor(frame/2));
  const hop=frame%6===5&&step<6,x=-34+step*12+(hop?6:0);
  for(let i=0;i<=step;i++){
   const u=-34+i*12,v=i%2?3:0;
   oval(u,62+v,2,3,rust);
   if(i<step||frame%2){
    const mark=u-5,q=73-v;
    oval(mark,q+1,3,2,plum);
    for(let j=-1;j<=1;j++)oval(mark+3*j,q-3+abs(j),1,1,plum)
   }
  }
  glow(x,49,17,straw);
  child(p,x,hop?55:62-step%2,1,ink,ruby);shine(x+5,70,3,ivory);
  const h=round(14*(1-(t*3%1)));poly(ivory,60,88-h,60,89,57-h,89);
  line(bronze,60,88-h,57-h,89)
 }

 const scenes=[pressure,span,post,yard,mill,bells,carriage,rescue,beacon,lift,arrival,halt,stamp,book];
 let base,layer,current,cache;
 return (ctx,x,y,w,h,d={},t=0)=>{
  const id=d.n;
  if(!(w>0&&h>0)||!Number.isInteger(id)||id<0||id>13)return;
  const tick=floor(max(0,t||0)/100),s=tick*.1;
  const key=[id,tick,d.done,d.bell,d.dir,d.pressure,d.last,d.lights?.join(''),d.notes?.join('')].join('/');
  if(!base){base=tileCanvas(2*X,H);layer=tileCanvas(2*X,H)}
  if(current!==id){
   const c=base.getContext('2d');c.save();c.translate(X,0);rift(skyPixels(c,H),id);c.restore();current=id
  }
  if(cache!==key){
   const c=layer.getContext('2d'),p=skyPixels(c,H);
   c.drawImage(base,0,0);c.save();c.translate(X,0);sparks(p,s);
   scenes[id](p,s,d);
   c.restore();cache=key
  }
  const width=min(2*X,max(144,round(w*H/h)));
  ctx.save();ctx.imageSmoothingEnabled=false;
  ctx.drawImage(layer,X-floor(width/2),0,width,H,x,y,w,h);ctx.restore()
 }
})();
