
// ── fen-art.js ──
'use strict';
// The sanctuary is reflected one row at a time in the basin below it.
// Cache the terraces, mirror and islands. Only the falls and spores move.
const drawFenArena=(()=>{
 const {abs,cos,floor,max,min,PI,round,sin,sqrt}=Math,cache=new Map();
 const ink='#110f29',plum='#231840',night='#222451',teal='#175b74',pine='#105363',
  sea='#0e8d9a',lagoon='#2bc0c1',mint='#7bffdc',glow='#caffd9',butter='#fffabf',
  leaf='#73dd97',berry='#a0489b';
 function build(w,h,X,span,base,title){
  const layer=tileCanvas(w,h),c=layer.getContext('2d'),r=pencil(c),seed=prng(19189),rnd=n=>floor(seed()*n);
  const at=round(base*.7),falls=[];
  function haze(x,y,d,k,alpha='90'){
   const g=c.createRadialGradient(x,y,0,x,y,d);
   g.addColorStop(0,k+alpha);g.addColorStop(1,k+'00');
   c.fillStyle=g;c.fillRect(x-d,y-d,d*2,d*2)
  }
  function grad(a,b,stops){
   const g=c.createLinearGradient(0,a,0,b);
   stops.forEach((k,i)=>g.addColorStop(i/(stops.length-1),k));
   c.fillStyle=g;c.fillRect(0,a,w,b-a)
  }
  function oval(x,y,a,b,k){
   b=max(1,round(b));
   for(let j=-b;j<=b;j++){
    const d=round(a*sqrt(1-j*j/(b+.25)**2));
    r(x-d,y+j,2*d+1,1,k)
   }
  }
  function ray(x,y,u,v,k){
   const d=max(abs(x-u),abs(y-v),1);
   for(let i=0;i<=d;i++)r(x+(u-x)*i/d,y+(v-y)*i/d,1,1,k)
  }
  function star(x,y,k){r(x-1,y,3,1,k);r(x,y-1,1,3,k)}
  grad(0,at+1,[plum,'#412c7f','#6056b5','#a9a6ff','#8cffdd']);
  const moon=round(min(span*.164,at*.28)),my=round(.46*at);
  haze(X,my,moon*2.4,'#98fffb');
  oval(X,my,moon,moon,'#b5ffff');oval(X,my-1,moon-1,moon-2,'#f0ffdd');
  for(let j=0;j<55;j++){
   const a=seed()*2*PI,d=moon*(.42+seed()*.46);
   oval(X+cos(a)*d,my+sin(a)*d,1+rnd(3),1,'#bbeede65')
  }
  for(let i=0;i<w*.46;i++){
   const x=rnd(w),y=rnd(at*.6);
   if((x-X)**2+(y-my)**2<moon*moon)continue;
   if(i%7)r(x,y,1,1,'#ceffec');
   else{star(x,y,butter);haze(x,y,6,'#eee1ff')}
  }
  for(let i=0;i<w*.16;i++){
   const x=rnd(w),y=round(at*(.35+.42*seed()));
   r(x,y,9+rnd(51),1,'#dafff284');r(x-6,y+1,18+rnd(39),1,'#bfb7ff63')
  }
  // The old roof lines descend towards the central gate.
  for(let stage=0;stage<=1;stage++){
   const k=stage?'#284780':'#5773b6';
   for(let i=0;i<w;i+=4){
    const b=round(at*(.73+stage*.15+.098*sin(i*.115)-.10*sin(i*.033)))+rnd(4);
    r(i,b,5,max(1,at-b),k);
    if(rnd(3))continue;
    r(i,b-11,1,15,k);
    for(let j=0;j<11;j++)r(i-floor(j*.33),b-13+j,2*floor(j*.33)+1,2,k)
   }
  }
  const U=round(min(span*.15,at*.243));
  function column(x,y,a){
   r(x-a,y,2*a+1,at-y+1,night);r(x-a+1,y,2*a-2,at-y,teal);
   r(x-a+1,y,1,at-y,'#4d9cac');
   for(let i=y;i<at;i+=6+rnd(4)){
    r(x-a,i,a*2+1,1,night);r(x-a+1,i+1,a+1,1,sea)
   }
   for(let j=-2;j<3;j++)r(x-a-2+abs(j),y+j,5+2*a-2*abs(j),1,j===-1?leaf:j<1?sea:night);
   for(let s of [-1,1])for(let j=1;j<=a;j++)r(x-.64*j,y-a-5+s*(a-j),round(1.28*j),1,j>a-2?butter:mint);
   haze(x,y-a-5,a+7,mint)
  }
  function cascade(x,y,a){
   const left=x-a;
   r(left-1,y-1,a*2+3,at-y+2,night);
   for(let i=0;i<2*a;i++)r(left+i,y,1,at-y,[sea,lagoon,'#56dece',mint][rnd(4)]);
   r(left,y,2*a,1,glow);r(left+2*a-2,y,1,at-y,mint);
   for(let j=0;j<2*a;j++)oval(left+j,at-1-rnd(3),2,2,j%3?glow:mint);
   haze(x,at-3,a*2+7,glow);falls.push([left,y,2*a])
  }
  for(let s of [-1,1]){
   for(let j=3;j>=1;j--){
    const x=X+s*round(U*(j+1.02)),y=at-round(U*(2.5-j*.52));
    const left=x-round(U*.53);
    r(left,y,U+1,at-y,night);r(left,y,U+1,3,teal);r(left,y,U+1,1,leaf);
    for(let i=y+6;i<at;i+=5)r(left,i,U,1,'#27436c');
    column(x,y-round(U*.41),max(2,round(U*.16)));
    cascade(x-s*round(U*.30),y+2,max(2,round(U*.16)))
   }
  }
  const gate=at-round(U*1.3);
  for(let j=-U;j<=U;j++){
   const bend=sqrt(1-(j/U)**2),top=round(gate-U*bend);
   r(X+j,top,1,at-top,night);r(X+j,top,1,3,pine);
   r(X+j,top,1,1,lagoon);r(X+j,top+3,1,1,leaf);
   if(abs(j)>U*.74)continue;
   const h=round(gate-.65*U*sqrt(1-(j/(U*.74))**2));
   r(X+j,h,1,at-h,teal);r(X+j,h,1,2,mint)
  }
  for(let s of [-1,1])column(X+s*U,gate,max(2,round(U*.21)));
  cascade(X,gate+1,max(2,round(U*.64)));
  haze(X,gate,U*1.5,mint);
  for(let i=0;i<6;i++){
   const t=PI*(i+.5)/6;
   r(X+cos(t)*U*.84-1,gate-sin(t)*U*.81,2,2,butter)
  }
  // Gold-tipped vines, tree trunks and reflected fungi.
  const purple=[plum,'#50216f','#972d9e','#c43bbb','#f366ca','#ff9ddd','#ffe8df'],
    cyan=[night,'#143a6d','#0c6f92','#049db6','#2ee5d5','#69ffe4','#e6ffe1'];
  function mushroom(x,y,a,d,p,s){
   const b=round(a*.59),v=y-d;
   for(let j=0;j<d;j++){
    const dx=round(a*(.35-.13*sin(j*PI/d)+.09*cos(j*PI*2/d))),
     u=x+round(s*a*.21*sin(j*PI/d));
    r(u-dx,v+j,2*dx+1,1,ink);r(u-dx+1,v+j,2*dx-1,1,p[1]);
    r(u-dx+1,v+j,round(dx*.78),1,p[j<d*.34?5:3]);
    r(u+dx-2,v+j,1,1,p[2])
   }
   oval(x,v,a,round(a*.26),ink);oval(x,v,a-1,round(a*.21),p[2]);
   for(let j=0;j<=12;j++){
    const t=PI*j/12;
    ray(x,v,x+(a-1)*cos(t),v+a*.21*sin(t),p[5])
   }
   for(let j=-a;j<=a;j++){
    const f=j/a,h=round(v-b*(1-f*f)**.72),q=v-round((.16-f*f*.24)*b);
    r(x+j,h,1,q-h+2,ink);
    for(let i=h+1;i<q+1;i++){
     const k=min(5,max(1,round(1.5+(q-i)/b*4-f*.5+sin(f*7)*.6)));
     r(x+j,i,1,1,p[k])
    }
    r(x+j,q,1,1,p[6])
   }
   for(let j=-2;j<=2;j++){
    const u=x+round(j*a*.36),z=round(v-b*(.53-.065*j*j));
    oval(u,z,round(a*.082),round(a*.051),p[5]);r(u,z-1,2,1,p[6])
   }
   for(let j=0;j<a*.51;j++){
    const u=rnd(a*1.5)-round(a*.75);
    r(x+u,v-b*(.31+.32*seed()-(u/a)**2*.26),1,1,p[6])
   }
   haze(x,v-b*.32,a*1.5,p[4],'85');
   if(a<12)return;
   for(let j=-3;j<=3;j+=2){
    const u=x+j*round(a*.276),h=round(a*(.28+seed()*.38));
    r(u,v+2,1,h,p[5]);star(u,v+h+2,p[6]);haze(u,v+h+2,6,p[4])
   }
  }
  for(const s of [-1,1]){
   const end=s===1?w-X:X;
   for(let i=0;i<end;i++){
    const step=i/span,d=step<.2?0:min(.94,(step-.2)*2.1);
    const u=X+i*s,y=at-round((at*.18+7*sin(i*.18))*d);
    r(u,y,1,at-y+1,ink);r(u,y,1,1,sea);
    const k=round(at*(.035+.10*sin(i*.061)+.44*d));
    if(k<1)continue;
    r(u,0,1,k,ink);
    if(rnd(5)===0){
     const b=rnd(16)+5;
     r(u,k,1,b,pine);
     for(let j=1;j<b;j+=3)r(u+rnd(4)-2,k+j,2,3,rnd(3)?teal:sea);
     if(rnd(2)===0){star(u,k+b+1,mint);haze(u,k+b+1,8,lagoon)}
    }
   }
   for(let j=round(end);j>=span*.29;j-=7+rnd(9)){
    const a=4+rnd(8);
    mushroom(X+j*s,at,a,round(a*.94+rnd(at*.23)),rnd(2)?cyan:purple,s)
   }
   const a=round(min(span*.166,at*.385));
   mushroom(X+round(.466*span)*s,at,a,round(at*(s===1?.662:.574)),s===1?cyan:purple,s);
   mushroom(X+round(.377*span)*s,at,round(a*.55),round(at*(s===1?.22:.277)),s===1?purple:cyan,-s)
  }
  const mirror=tileCanvas(w,at),q=mirror.getContext('2d');
  q.drawImage(layer,0,0);
  grad(at,h,[sea,teal,night,ink]);
  c.globalAlpha=.52;
  for(let j=0;j<h-at;j++){
   const offset=round(2*sin(j*.69)+rnd(5)-2);
   c.drawImage(mirror,0,max(0,at-1-j),w,1,offset,at+j,w,1)
  }
  c.globalAlpha=1;
  for(let i=0;i<w*(h-at)/32;i++){
   const y=at+rnd(h-at);
   r(rnd(w),y,2+rnd(11),1,i%4===0?'#acfbe681':'#180a3f63')
  }
  function lily(x,y,a,b){
   oval(x,y+2,a+2,b+1,ink);oval(x,y,a,b,'#68f1bc');
   oval(x,y+1,a-2,b-1,'#219f8a');oval(x,y,a-4,b-2,'#14656f');
   for(let j=0;j<20;j++){
    const t=j*PI/10;
    ray(x,y,x+cos(t)*(a-4),y+sin(t)*(b-2),'#29887e');
    r(x+cos(t)*(a-1),y+sin(t)*(b-1),1,1,j%3?mint:butter)
   }
   oval(x,y,round(a*.61),round(b*.57),'#11475d')
  }
  for(let i=0;i<w/14;i++){
   const x=rnd(w),y=at+4+rnd(h-at-5);
   if(abs(x-X)<span*.25)continue;
   oval(x,y,6,2,ink);oval(x,y-1,6,2,pine);r(x-5,y-2,8,1,leaf);
   if(i%2)continue;
   r(x-3,y-5,7,3,berry);r(x-2,y-6,5,3,'#ff89c3');r(x-1,y-6,2,2,butter);haze(x,y-5,7,'#ff5fa6')
  }
  if(title)lily(X,round(base*.934),round(span*.379),max(5,round(span*.065)));
  else for(const s of [-1,1])lily(round(X+s*w*.25),base,round(w*.224),max(5,round(w*.036)));
  return {layer,falls,at}
 }
 return function drawFenArena(c,x,y,W,H,t,title=false){
  const w=max(158,round(W/2.07)),h=max(66,round(H*w/W));
  const wide=title&&W>=510&&c.canvas.width>=c.canvas.height*1.08;
  const X=round(w*(wide?.265:.5)),span=round(wide?w*.54:w);
  const base=round((title?.92*max(.65*H,H-(wide?0:95)):H-8)*h/H);
  const key=[w,h,X,span,base,title].join();
  if(!cache.has(key)){
   if(cache.size>=5)cache.delete(cache.keys().next().value);
   cache.set(key,build(w,h,X,span,base,title))
  }
  const {layer,falls,at}=cache.get(key);
  c.save();c.translate(x,y);c.scale(W/w,H/h);c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(layer,0,0);
  const r=pencil(c);
  for(const [u,v,d] of falls){
   for(let i=0;i<d;i+=2){
    const f=(i*3.7+t*(.035+.012*(i%3)))%max(1,at-v);
    r(u+i,v+f,1,max(1,min(6,round(at-v-f))),i%3?mint:glow)
   }
   const a=(t*.027+v)%17;r(u-a*.5,at+1+a*.34,round(d+a),1,'#a8ffeca3')
  }
  for(let j=1;j<=39;j++){
   const v=(j*.411+t*(1+j%5)*.000059)%1,u=round((j*13.13+4*sin(t/580+j))%w);
   r(u,(1-v)*base,1,1,j%2?butter:mint);
   if(sin(t/337+j*.735)>.76){
    r(u-1,(1-v)*base,3,1,butter);r(u,(1-v)*base-1,1,3,glow)
   }
   if(j%2)r(u,at+((j*.19+t*.00033)%1)*(h-at),3+j%6,1,'#9dffe04f')
  }
  c.restore()
 }
})();
;

// ── skiff.js ──
'use strict';
// Each bank slides independently, from the long reeds of Glassfen
// to the broken colonnade. Reverse the crossing on the way home.
const skiffScreen=(()=>{
 const {round,floor,min,max,abs,sin,cos,sqrt}=Math;
 const ink='#100e2a',night='#171738',plum='#3c2355',red='#c44247',coral='#ff8a5d',
  wood='#813843',amber='#df7b40',gold='#ffcb59',pale='#fffbaf',white='#fffdef',
  teal='#12898f',blue='#224378',green='#23745c',mint='#98ffe0',aqua='#33f2ff',violet='#cf93ff';
 let cache;
 function glow(c,x,y,a,color){
  const grad=c.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,color);grad.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=grad;c.fillRect(x-a,y-a,a*2,a*2)
 }
 function oval(r,x,y,a,b,k){
  for(let i=-b;i<=b;i++){const t=round(a*sqrt(1-i*i/(b*b)));r(x-t,y+i,t*2+1,1,k)}
 }
 function line(r,x,y,u,v,b,k){
  const d=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=d;j++)r(x+(u-x)*j/d,y+(v-y)*j/d,b,b,k)
 }
 function prepare(w,h){
  const frame=tileCanvas(w,h),back=tileCanvas(w+94,h),mid=tileCanvas(w+462,h),fore=tileCanvas(w+842,h);
  const horizon=round(.435*h),rand=prng(1777),n=a=>floor(a*rand());
  let c=back.getContext('2d'),r=pencil(c);
  const sky=c.createLinearGradient(0,0,0,h);
  ['#0f1032','#392975','#9664ba','#f18aaa','#ffcf88','#8951ac','#345698','#153a6c','#081530'].forEach((k,i)=>sky.addColorStop([0,.19,.32,.394,.435,.456,.53,.72,1][i],k));
  r(0,0,back.width,h,sky);
  const sun=round(back.width/2),sy=horizon-round(h*.15),a=min(round(h*.081),31);
  for(let i=0;i<back.width/2;i++){
   const x=n(back.width),y=n(horizon);
   r(x,y,1,1,i%2?violet:white);if(!(i%19)){r(x-1,y,3,1,pale);r(x,y-2,1,5,pale)}
  }
  glow(c,sun,sy,a*2.8,'#ffb36bd9');oval(r,sun,sy,a,a,pale);
  oval(r,sun-1,sy-1,a-2,a-2,white);
  for(let j=0;j<26;j++){
   const x=n(back.width),y=sy-6+n(horizon-sy),s=6+n(25);
   for(let k=0;k<6;k++)r(x+n(s),y+n(6),s,2,j%2?'#f9bdc292':'#ffaf9692')
  }
  for(let k=0;k<2;k++){
   const tone=k?'#604380':'#a26396';
   for(let x=0;x<back.width+10;x+=10){
    const y=horizon-8-round((sin(x*.06+k)+1)*(k?2:6))-n(7);
    r(x-5,y,12,horizon-y,tone);oval(r,x,y,10,6,tone);
    if(n(9)===1)for(let i=0;i<5;i++)r(x-9+i*2,y-i*6,18-i*4,7,tone)
   }
  }
  // A row of distant shrine roofs appears as the skiff nears the ruins.
  for(let j=-1;j<=1;j++){
   const x=back.width-41+j*28,y=horizon-18;
   for(let l=0;l<(j?2:3);l++){
    const u=y-l*10,b=12-2*l;
    r(x-b+4,u-7,2*b-7,11,'#402d66');
    for(let q=-1;q<=1;q++)r(x+q*4,u-4,1,3,pale);
    for(let k=-b;k<=b;k++){
     const v=round(u-11+abs(k)*.48-(abs(k)>b-3?2:0));
     r(x+k,v,1,4,'#342659');r(x+k,v,1,1,'#e48977')
    }
    r(x,u-15,1,7,'#432852')
   }
  }
  for(let i=0;i<500;i++){
   const x=n(back.width),y=horizon+n(h-horizon),u=abs(x-sun)<n(10+(y-horizon)/2);
   r(x,y,1+n(20),1,u?'#ffd69498':'#afdcff52')
  }
  c=mid.getContext('2d');r=pencil(c);
  for(let x=-16;x<mid.width+28;x+=18+n(27)){
   const y=horizon+2+n(10),b=18+n(29);
   oval(r,x,y+1,b,3,'#472e72');oval(r,x,y-4,b,6,'#21315a');
   for(let j=0;j<17;j++)line(r,x-23+n(46),y-n(14),x,y,2,j%2?'#294566':'#1c2a4e');
   if(abs(x-mid.width/2)<46)continue;
   if(x<mid.width*.48||n(4)===1){
    let u=x;
    for(let j=0;j<60;j++){
     u+=sin(j*.12)*.41;
     r(u,y-j,7,1,night);r(u+5,y-j,2,1,'#454575')
    }
    for(let j=0;j<18;j++){
     const xx=u+n(67)-30,yy=y-46-n(23),s=7+n(14);
     oval(r,xx,yy,s,11,'#18355d');oval(r,xx,yy-3,s,9,'#15516a');
     oval(r,xx,yy-5,s-3,7,'#196774');
     for(let f=0;f<8;f++){
      const u=xx+round(sin(f*j+x)*(s-4));
      r(u,yy-10+3*cos(f*2+j),3,2,f%2?'#248384':'#309b91')
     }
     for(let z=0;z<4;z++){
      const v=xx+n(19)-9,f=10+n(28);r(v,yy,1,f,'#18355d');
      for(let i=1;i<f;i+=4)r(v+n(3)-1,yy+i,2,3,n(14)?green:mint)
     }
    }
   }else{
    const v=y-26-n(55);
    r(x-9,v,19,y-v,night);r(x-6,v,4,y-v,blue);r(x+3,v,3,y-v,'#344c70');
    for(let j of [v,v+6,y-8]){r(x-12,j,25,5,ink);r(x-12,j,25,2,teal)}
    for(let j=-7;j<=7;j++){
     const d=4-floor(abs(j)*.63);r(x-d,v+21+j,d*2+1,1,gold);r(x,v+21+j,1,1,white)
    }
    glow(c,x,v+21,20,'#ffb6538a')
   }
   for(let j=0;j<6;j++)r(x-b+n(b),y+2+n(7),5+n(18),1,'#e08bd5a1')
  }
  c=fore.getContext('2d');r=pencil(c);
  for(let x=0;x<fore.width+24;x+=8+n(23)){
   const y=round(h*(.80+n(16)*.01));
   oval(r,x,y,18,5,ink);oval(r,x,y-2,18,4,teal);r(x-11,y-5,14,1,mint);
   if(n(3)===0){
    for(let j=-2;j<=2;j++){
     line(r,x,y-4,x+6*j,y-16+abs(j)*4,4,'#df4599');
     line(r,x+1,y-7,x+6*j,y-18+abs(j)*4,2,'#ffb9dc')
    }
    glow(c,x,y-9,21,'#ff66bca0');r(x-3,y-9,7,3,gold);r(x-2,y-10,5,2,white)
   }else for(let j=0;j<19;j++){
    const a=x+n(28)-14,b=y+h*.1+n(12),u=round(a+rand()*40-20),v=round(b-9-rand()*h*.16);
    line(r,a,b,u,v,3,ink);line(r,a,b,u,v,1,green);
    if(n(7)===0){r(u-1,v-8,5,12,ink);r(u,v-7,2,9,amber);r(u,v-7,2,2,gold)}
   }
  }
  return {frame,back,mid,fore,horizon,hull:tileCanvas(146,72)}
 }
 function skiff(c,r,x,y,t,up){
  c.save();c.translate(x,y);if(!up)c.scale(-1,1);
  oval(r,-4,0,52,5,'#1e1a4eb3');
  for(let i=0;i<60;i++){
   const f=(i*.153+t*.00075)%1;
   r(42-f*144,2+sin(i*871)*(f*14+1),1+i%8,1,i%3?'#9bedff91':white)
  }
  // Reef the blue lotus sail close to the stern in the shallow channel.
  r(-40,-47,4,31,ink);r(-39,-46,2,30,gold);
  line(r,-38,-46,-54,-20,1,amber);line(r,-38,-46,-23,-17,1,amber);
  for(let j=0;j<23;j++){
   const b=round(sin(j*.12)*(12+sin(t/282)));
   for(let s of [-1,1])for(let i=0;i<=b;i++){
    const u=-38+s*(i+1);
    r(u,j-44,1,1,j===22||i===b?ink:i===b-1?gold:i<3?mint:i%5===0?aqua:teal)
   }
  }
  r(-39,-48,3,6,pale);r(-41,-46,7,2,white);
  // Lantern, tall brass prow and two fluttering streamers.
  line(r,34,-12,39,-44,3,ink);line(r,35,-12,40,-43,1,gold);
  for(let j=0;j<26;j++){
   const v=-42+sin(t/132+j*.4)*1.6;
   r(40-j,v,1,j<19?7:4,red);r(40-j,v,1,1,coral);r(40-j,v+6,1,1,gold)
  }
  line(r,37,-41,53,-41,2,ink);r(49,-41,1,10,gold);
  r(44,-35,11,14,ink);r(46,-33,7,10,amber);r(47,-32,5,8,pale);
  r(48,-31,3,6,white);r(43,-35,13,1,gold);r(43,-22,13,1,gold);
  glow(c,49,-28,19,'#ffd04b94');
  for(let j=0;j<6;j++)r(-46+j,-18+j,89-j,2,j?wood:ink);
  drawActor(c,'terra',-18,-11,'right',0,t);drawActor(c,'hero',6,-11,t<1200?'down':'right',0,t);
  for(let j=0;j<12;j++){
   const a=46-floor(j*.95);r(-a,-12+j,2*a+1,1,ink);
   r(2-a,-12+j,2*a-3,1,[gold,amber,'#7d3a40',teal,teal,blue,blue,night,gold,wood,plum,ink][j])
  }
  for(let s of [-1,1]){
   for(let j=0;j<10;j++){
    const u=(s===1?41:-47)+j*s,v=round(-12-j*j*.087);
    r(u,v-4,5,7,ink);r(u,v-3,5,5,amber);r(u,v-3,5,1,gold)
   }
   for(let u of [13,25,35]){r(u*s,-11,2,9,ink);r(u*s,-11,1,8,amber)}
  }
  for(let j=-7;j<=7;j++){
   const a=8-abs(j);r(-a,j-8,2*a+1,1,ink);r(1-a,j-8,2*a-1,1,gold);
   if(a>2)r(3-a,j-8,a*2-5,1,teal);if(a>4)r(5-a,j-8,a*2-9,1,mint)
  }
  const o=sin(t*.004),u=-31+o*15,v=round(4+cos(t*.004)*5);
  line(r,-27+o*4,-26,u,v,4,ink);line(r,-26+o*4,-26,u+1,v,2,amber);
  line(r,-26+o*4,-26,u+1,v,1,pale);
  oval(r,u,v-2,3,6,ink);oval(r,u+1,v-2,2,5,wood);r(u,v-5,2,6,amber);
  r(u-4,v+3,11,1,mint);
  for(let j=0;j<14;j++){
   const m=(j*.212+t*.002)%1;r(44-m*23,-4*sin(m*Math.PI)*(j%4)+1,1+j%4,1,j%3?white:aqua)
  }
  c.restore()
 }
 return function skiffScreen(d){
  const up=!!d.up,t=reduced?0:now-d.started,k=reduced?.5:clamp(t/4300,0,1),p=up?k:1-k;
  const z=min(W/180,H/171),w=round(W/z),h=round(H/z);
  const short=H<460,bw=min(W-30,309),top=short?8:23;
  if(!City3.reedBoat?.(k,up)){
  if(!cache||cache.frame.width!==w||cache.frame.height!==h)cache=prepare(w,h);
  const {frame,back,mid,fore,horizon,hull}=cache,c=frame.getContext('2d'),r=pencil(c);
  for(let layer of [back,mid])c.drawImage(layer,-round((layer.width-w)*p),0);
  for(let j=0;j<34;j++){
   const x=((j*51+(1-p)*131)%(w+115))-63;
   oval(r,x,horizon+9+round(sin(j*62+t/500)*7),38+j%27,1+j%4,'#f6e3ff17')
  }
  const deck=round(h*.59+9+1.5*sin(t*.005)),x=round(w*(.43+.14*p)),boat=hull.getContext('2d');
  boat.clearRect(0,0,146,72);
  skiff(boat,pencil(boat),73,54,t,up);
  // Broken strips reflect the actual pose of the travellers with each swell.
  c.save();
  for(let j=1;j<38;j++){
   c.globalAlpha=.46-j*.012;
   const drift=round(sin(t/167+j*1.6)*(2+j*.16));
   c.drawImage(hull,0,54-j,146,1,x-73+drift,deck+2+j,146,1)
  }
  c.restore();c.drawImage(hull,x-73,deck-54);
  for(let i=0;i<10;i++)r(w*(.43+.14*p)+(up?45:-45)+6*sin(i+t/83),deck+6+3*i,4+i%5,1,'#ffd9618c');
  c.drawImage(fore,-round((fore.width-w)*p),0);
  for(let i=0;i<17;i++){
   const x=round(((1-p)*(i<13?255:560)+i*109)%(w+20)-10),y=round(h*(.23+.049*(i%13))+6*sin(i+t/450)),b=i<13?1:3;
   if(abs(x-w/2)<34&&abs(y-deck+25)<22)continue;
   const v=round(2*sin(t/56+i));
   glow(c,x,y,8+b*5,'#e2f8406b');
   if(b>1){
    oval(r,x-4,y-4+v,3,2,mint);oval(r,x+4,y-4+v,3,2,mint);
    oval(r,x,y-2,b,b,ink)
   }
   oval(r,x,y,b,b,gold);oval(r,x,y,b-1||1,1,pale)
  }
  g.save();g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,W,H);g.restore();
  }
  box((W-bw)/2,top,bw,short?48:65,12,'#141e36f0','#50e4d6',1.6);
  text('REED BOAT   /   10',W/2,top+(short?13:20),short?10:12,mint,'center',900);
  text(up?'Sunken Ruins':'Glassfen',W/2,top+(short?31:45),short?18:22,white,'center',900,bw-22);
  button(W/2-80,H-(short?54:65),160,44,'Arrive',exitSkiff,'subtle')
 }
})();
;

// ── fen-train.js ──
'use strict';
// A narrow-gauge train crosses a viaduct at the edge of the marsh.
const fenTrainScreen=(()=>{
 let cv;
 return function(d){
  const v=reduced?.62:clamp((now-d.started)/4000,0,1),t=reduced?0:now;
  if(City3.marshRide?.(v,d.toFen))return fenTravelBand(d.toFen?'Lantern Marsh':'Ironveil','MARSH RAILWAY',v,'Arrive',stopFenTrain);
  const z=Math.max(1.25,Math.min(W/220,H/183)),w=Math.ceil(W/z),h=Math.ceil(H/z);
  if(!cv||cv.width!==w||cv.height!==h)cv=tileCanvas(w,h);
  const c=cv.getContext('2d'),r=pencil(c),line=Math.round(h*.62),dir=d.toFen?1:-1;
  drawFenArena(c,0,0,w,h,t,true);
  r(0,0,w,h,'#17265259');
  c.save();
  if(dir<0){c.translate(w,0);c.scale(-1,1)}
  const trees=(speed,base,tall,tone,hi)=>{
   const dx=v*speed;
   for(let j=Math.floor(dx/22)-2;j<(w+dx)/22+2;j++){
    const u=Math.round(j*22-dx),a=base-Math.round(tall*(.31+.69*Math.abs(Math.sin(j*7.37+.77))));
    r(u-3,a,6,h-a,tone);
    for(let i=0;i<7;i++){
     const q=i*5; r(u-q*.5,a+q,q+2,8,tone);
     r(u-q*.5,a+q,2,4,hi)
    }
    r(u-4,a+3,2,2,'#e5f4a5')
   }
  };
  trees(94,line+37,67,'#30446a','#5486a0');
  trees(180,line+28,40,'#19355a','#22726b');
  for(let j=-1;j<w/60+3;j++){
   const x=Math.round(j*60-v*312%60);
   r(x-6,line,15,h,'#161b39');r(x-3,line,9,h,'#563753');
   r(x-3,line,2,h,'#bd6763');
   for(let i=0;i<5;i++)r(x-16+2*i,line+7+i*3,34-4*i,3,'#402b48');
   for(let i=0;i<6;i++)r(x+i*10,line,9,4,'#ca7557');
   for(let i=0;i<9;i++)r(x-4,line+15+i*9,5,2,'#855066')
  }
  r(0,line+3,w,6,'#492847');r(0,line+3,w,1,'#ffcd80');r(0,line-1,w,2,'#172039');
  c.save();
  c.translate(Math.round(w*(.64+.45*(v-.5))),line-1);
  for(let i=0;i<21;i++){
   const f=(v*5+i/21)%1;
   const x=4-70*f,y=-35-26*f-5*Math.sin(f*8),k=3+5*f;
   r(x-k,y-k,2*k,k*2,'#daffef45');r(x-k+2,y-k-3,k*1.5,4,'#fff6de68')
  }
  for(const x of [-146,-88,-30]){
   const front=x===-30;
   r(x-5,-8,59,3,'#2a1d36');r(x,-30,53,21,'#291d37');
   r(x+1,-28,51,17,'#ac3943');r(x+2,-28,49,2,'#ff8256');
   r(x+1,-14,51,2,'#ffcb69');
   for(let i=0;i<(front?2:4);i++){
    const a=x+4+i*12;
    r(a,-24,9,9,'#5d2c47');r(a+1,-23,7,7,'#ffc462');r(a+1,-23,7,3,'#fff2ad');
    if(i%2===0){r(a+3,-20,4,4,'#58344c');r(a+2,-18,6,2,'#3b2541')}
   }
   r(x-1,-31,front?28:55,4,'#35203c');r(x+1,-32,front?24:51,2,'#e58255');
   if(front){
    r(x+25,-29,28,15,'#293050');r(x+26,-27,26,4,'#6c6c87');
    for(let i=0;i<4;i++)r(x+26+7*i,-26,2,12,'#dc9158');
    r(2,-36,6,11,'#36223c');r(0,-37,10,3,'#f2a453');
    r(21,-21,6,7,'#f78a39');r(23,-20,5,5,'#fff7ac');
    for(let i=0;i<16;i++)r(28+3*i,-18-i*.45,4,2+i*.9,'#fff38837')
   }
   for(const i of [7,20,42]){
    let u=x+i;r(u-5,-9,10,8,'#1a1b32');r(u-3,-8,6,6,'#b46351');
    r(u+Math.sin(v*60)*2,-6+Math.cos(v*60)*2,2,2,gold)
   }
  }
  c.restore();
  trees(510,h+12,Math.max(32,h-line-13),'#0d1f3b','#195266');
  for(let j=0;j<15;j++){
   const x=(j*57+5-610*v)%(w+12)+(j*57+5<610*v?w+12:0),y=h-j%4*8;
   r(x,y-28,2,36,'#509591');r(x-2,y-33,6,7,'#d39fff');r(x-4,y-30,10,3,'#b567cf')
  }
  c.restore();g.imageSmoothingEnabled=false;g.drawImage(cv,0,0,W,H);
  fenTravelBand(d.toFen?'Lantern Marsh':'Ironveil','MARSH RAILWAY',v,'Arrive',stopFenTrain)
 }
})();
function fenTravelBand(title,route,v,label,fn){
 const mw=Math.min(270,W-38),y=Math.max(12,H*.09);
 box((W-mw)/2,y,mw,68,14,'#101c3bea','#7199ab');
 text(route,W/2,y+18,12,aqua,'center',800,mw-20);
 text(title,W/2,y+43,24,cream,'center',900,mw-20);
 box((W-mw)/2+17,y+59,Math.max(2,(mw-34)*v),3,1,gold);
 button(W/2-69,H-66,138,44,label,fn,'subtle')
}
;

// ── fen-ui.js ──
'use strict';
function drawFenStop(c,t){
 const r=pencil(c),x=px(27)+6,y=py(27);
 r(x-2,y-30,5,30,'#2c2749');r(x-1,y-30,2,29,'#db9861');
 r(x-10,y-34,21,23,'#482a46');r(x-9,y-33,19,21,gold);r(x-8,y-32,17,19,'#154656');
 r(x-5,y-24,11,4,'#faa3ef');r(x-3,y-27,7,5,'#ffccff');r(x-1,y-20,3,5,cream);
 r(x+Math.sin(t/270)*3,y-37,2,2,cream)
}
function fenDetails(c,t){
 const s=progress.fen,r=pencil(c);
 if(scene==='fen'){animateFen(c,t,s);return}
 ruinRipples(c,t,world);
 if(scene==='sanctum'){
  for(let j=0;j<30;j++){
   const a=j*.83+t/1958,rho=48+Math.sin(j*7+t/492)*9;
   r(184+rho*Math.sin(a),83+rho*Math.cos(a),2,j%3?1:3,s.seed?aqua:gold)
  }
  drawScorpionyx(c,px(11),py(8),t);return
 }
 if(s.compass)c.drawImage(world.compassPatch,467,350);
 for(const [i,x,y] of [[0,120,212],[1,504,212],[2,springOpen(2)?272:312,244]]){
  if(!springOpen(i))continue;
  for(let j=0;j<12;j++){
   const a=t/685+j*Math.PI/6;
   r(x+Math.sin(a)*19,y+Math.cos(a)*17,2,2,j%2?aqua:cream)
  }
  r(x-4,y-1,9,3,'#bbffd5');r(x-1,y-5,3,11,'#ffffbf')
 }
}
// The planted flower is a permanent, non-blocking landmark in this slot.
function gardenCentre(id){return id==='fen'?[px(26),py(27)]:[px(23),py(28)]}
function drawFenPlant(c,t,id=scene,f=1){
 const [x,y]=gardenCentre(id),r=pencil(c),k=clamp(f*1.9,0,1),q=clamp((f-.38)/.62,0,1);
 r(x-14,y-2,29,5,'#13294488');
 if(id==='fen'){
  for(let i=0;i<5;i++){
   r(x-13+i,y-3+i,27-2*i,1,i%3?'#89618c':'#382c55');
   r(x-11+i,y-3+i,4,1,i%3?'#c78a9b':'#55385f')
  }
  r(x-14,y-5,29,3,gold);r(x-12,y-7,25,4,'#156162');r(x-8,y-6,16,2,'#369883')
 }
 for(let i=0;i<20*k;i++){r(x-1+Math.sin(i/4),y-i,4,1,'#124c52');r(x+Math.sin(i/4),y-i,2,1,'#95ffc0')}
 for(const d of [-1,1])for(let i=0;i<12*k;i++){
  const a=Math.round(4*Math.sin(i*Math.PI/(12*k)));
  r(x+d*i,y-4-i*.59-a,2,a*2+1,'#1c725c');
  r(x+d*i,y-4-i*.59-a,2,a+1,'#65d489');r(x+d*i,y-4-i*.59,2,1,'#b6ef91')
 }
 const b=y-19*k;
 for(const d of [-1,1])for(let j=0;j<3;j++){
  const w=(13-j*3)*q;
  for(let i=0;i<=10;i++){
   const h=Math.round(Math.sin(i*.314)*3.75);
   r(x+d*i*w/10-h,b-i*(.32+j*.6),h*2+1,3-h*.17,j===0?'#82429a':j===1?'#e378ce':'#8bdbf3');
   r(x+d*i*w/10-h,b-i*(.32+j*.6),h+1,1,j===0?'#ffa2f1':j===1?'#ffd9fb':'#fffbe0')
  }
 }
 r(x-3,b-6,7,6,'#e98b46');r(x-2,b-7,5,6,gold);r(x-1,b-7,3,3,cream);
 for(let j=0;j<q*14;j++){
  const a=(t/2000+j*.17)%1,u=x+Math.sin(j*5+t/700)*20,v=b+3-33*a;
  r(u-1,v,3,1,j%2?cream:aqua);r(u,v-1,1,3,'#fff3c6')
 }
}
function gardenView(id,l,y,w,h,t,f,player=false){
 const [x,b]=gardenCentre(id),z=Math.max(w/156,h/135);
 g.save();g.beginPath();g.rect(l,y,w,h);g.clip();g.imageSmoothingEnabled=false;
 const shift=player?(id==='fen'?1:-1)*Math.min(w*.18,z*15):0;
 g.translate(l+w/2+shift-z*x,y+h*.62-z*b);g.scale(z,z);
 g.drawImage(chart(id).cv,0,0);
 if(id==='fen')animateFen(g,t,progress.fen);
 if(player){
  const d=id==='fen'?-1:1;
  drawActor(g,'terra',x+32*d,b,'down',0,t);
  drawActor(g,'hero',x+17*d,b+17,'up',0,t)
 }
 drawFenPlant(g,t,id,f);g.restore()
}
function growScreen(d){
 const id=progress.fen.plant,t=reduced?0:now,v=reduced?1:clamp((t-d.started)/4000,0,1);
 if(!City3.glassBloom?.(v,id))gardenView(id,0,0,W,H,t,clamp(v*1.7-.1,0,1),true);
 fenTravelBand(areaNames[id],'THE GLASS LILY',v,'Continue',fenSignal)
}
function fenFx(d,v,l,b,w,h){
 const bloom=d.fx==='bloom',flood=d.fx==='tide',s=Math.sin(v*Math.PI);
 g.save();g.beginPath();g.rect(l,b-h,w,h);g.clip();
 if(bloom){
  for(let i=0;i<7;i++){
   const z=clamp(v*1.65-i*.10,0,1),x=l+w*(.24+.52*z),y=b-h*(.23+.47*Math.sin(z*Math.PI))+Math.sin(i*2)*8;
   drawLily(x,y,(7+i%3*3)*Math.sin(z*Math.PI),1,now)
  }
 }else{
  for(let j=0;j<3;j++){
   const pct=(j+1)*.085*s;
   g.beginPath();g.moveTo(l+w,b+2);
   for(let i=100;i>=(flood?0:43);i--){
    g.lineTo(l+w*i/100,b-h*pct*(1+Math.sin(i*.24-j+v*14)*.33))
   }
   g.lineTo(l+w*(flood?0:.43),b+2);
   g.fillStyle=flood?'#b96bfd93':'#713fec7f';g.fill();
   g.lineWidth=2;g.strokeStyle='#f6b8ff';g.stroke()
  }
  if(!flood){
   disk(l+w*.24,b-h*.29,Math.max(4,Math.min(w*.215,h*.48)*s),'#4dfec72e','#baffc2',3);
   for(let j=0;j<7;j++)drawLily(l+w*.43,b-h*(j*.095+v*.17),8*s,1,now)
  }
 }
 g.restore()
}
function fenRewardScreen(d){
 const end=d.type==='fenEnd',seed=d.type==='seed',garden=d.type==='garden',spring=d.type==='springWon';
 const view=City3.active()&&!end&&!garden,vw=Math.min(W-18,458);
 const s=progress.fen,{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(458,garden?440:502),L=x+15,S=w-30,short=h<423,t=reduced?0:now;
 if(view){
  box(x,y,w,short?61:81,15,'#111c39f5','#78edd3',1.5);
  box(x,b-(short?91:119),w,short?91:119,15,'#111c39f5','#78edd3',1.5)
 }
 const A=y+(short?63:82),base=b-(short?91:119),ht=base-A;
 const tag=end?'CHAPTER 10 COMPLETE':seed?'FOUND IN THE SANCTUM':garden?'THE GLASS SEED':spring?'SUNKEN RUINS':'MUSHROOM BELLS    '+s.bells.length+' / 2';
 const title=end?'A light in the fog':seed?'Glass seed':garden?'Where should it grow?':spring?d.opened?'The causeway rises':pools[d.id].title+' restored':d.east?'The east bell sings':'The west bell sings';
 text(tag,cx,y+(short?17:23),12,aqua,'center',800,S);
 text(title,cx,y+(short?41:53),short?20:24,cream,'center',900,S);
 const bh=short?42:49,by=b-(short?56:68);
 if(garden){
  const ww=(S-10)*.5;
  for(const [i,id] of ['fen','wood'].entries()){
   const l=L+(ww+10)*i,active=d.selected===id;
   box(l,A,ww,ht,11,active?'#295853':'#122741',active?gold:border,2);
   const picH=ht-(short?41:55);
   gardenView(id,l+5,A+5,ww-10,picH,t,1);
   text((active?'✓  ':'')+areaNames[id],l+ww*.5,A+picH+(short?21:30),15,active?gold:cream,'center',800,ww-12);
   hit(l,A,ww,ht,areaNames[id],()=>pickGarden(id))
  }
  text('The lily will stay here for this journey.',cx,base+(short?18:25),14,dim,'center',700,S);
  button(L,by,S,bh,'Plant seed',plantSeed,d.selected?'gold':'off');return
 }
 if(!view){
 g.save();g.imageSmoothingEnabled=false;g.beginPath();g.roundRect(L,A,S,ht,11);g.clip();
 if(end)fenBeacon(L,A,S,ht,t);
 else if(seed){
  drawFenArena(g,L,A,S,ht,t,true);
  const cy=A+ht*.46,r=Math.min(ht*.30,S*.20);
  g.save();g.translate(cx,cy+Math.sin(t/322)*4);
  for(let i=3;i>=1;i--)disk(0,0,r*(.84+i*.18),'#86fff432');
  const ring=[[0,-1],[-.64,-.06],[-.61,.48],[-.3,.86],[.27,.86],[.61,.48],[.64,-.06]].map(([x,y])=>[x*r,y*r]);
  const colors=['#bfffff','#63bccd','#844ec2','#e597ff','#bb6fe5','#75ffe4','#c8ffd7'];
  ring.forEach((a,i)=>shape([a,ring[(i+1)%7],[r*.06,r*.3]],colors[i],cream,1.3));
  drawLily(0,r*.33,r*.36,1,t);g.restore()
 }else if(spring){
  const q=d.opened?reduced?1:clamp((t-d.started)/1250,0,1):1;
  const z=Math.max(S/214,ht/234);
  g.translate(cx-z*[120,504,312][d.id],A+ht*.56-z*(d.id===2?161:203));
  g.scale(z,z);
  if(q<1)g.drawImage(d.old.cv,0,0);
  g.globalAlpha=q;g.drawImage(world.cv,0,0);fenDetails(g,t);g.globalAlpha=1;
  for(let i=0;i<23;i++){
   const x=[120,504,312][d.id]+Math.sin(i*3.7+t/801)*49;
   const y=(d.id===2?232:255)-(t/16+i*23)%152;
   g.fillStyle=cream;g.fillRect(x,y,2,2)
  }
 }else{
  const z=Math.max(S/265,ht/210);
  g.save();g.translate(cx+S*(d.east?.19:-.19)-z*(d.east?648:136),A+ht*.44-z*151);
  g.scale(z,z);g.drawImage(world.cv,0,0);animateFen(g,t,s);g.restore();
  drawImageFit(toxicKinds[+d.east],L+S*(d.east?.015:.48),A+ht*.06,S*.505,ht*.88+Math.sin(t/445)*3,d.east)
 }
 g.restore();
 }
 const caption=end?'Next crossing  ·  Beacon Strait':seed?'One seed. Two places it could grow.':spring?(d.count===pools[d.id].par?'Perfect!':'Spring restored!')+'   '+d.count+' turns  ·  Best '+s.best[d.id]:s.bells.length===2?'The reeds part. Your boat is ready.':toxicKinds[+d.east]+' rang the first bell!';
 text(caption,cx,base+(short?17:25),short?14:16,gold,'center',800,S);
 const again=spring&&d.count>pools[d.id].par,offset=again||end?S*.30:0;
 if(end)button(L,by,offset-7,bh,'Stay',closePanel,'subtle');
 if(again)button(L,by,offset-7,bh,'Retry',()=>startPool(d.id),'subtle');
 button(L+offset,by,S-offset,bh,end?'Back to Glassfen':seed?'Choose a garden':fenGoal().title,end?()=>{enterRegion('fen',24,16,'down');toast('Glassfen  ·  Reed landing')}:seed?gardenChoice:()=>go(fenGoal().target))
}
function fenBeacon(l,y,w,h,t){
 const r=pencil(g);
 drawFenArena(g,l,y,w,h,t,true);
 g.save();g.translate(l+w*.55,y+h*.74);const z=Math.min(h/110,w/172);g.scale(z,z);
 r(-w/z,-h/z,2*w/z,2*h/z,'#26234695');
 for(let j=0;j<13;j++){
  const u=j*16-106,v=Math.round(-6-((j*7)%11));
  r(u,v,15,21,'#172038');r(u-1,v-3,17,4,'#313459');
  for(let i=0;i<4;i++)r(u+2+i*3,v+3,1,3,i%3?gold:'#ff9282')
 }
 for(let j=0;j<49;j++){
  const x=-14+j*.138;
  r(x,-j,28-j*.276,1,'#332646');r(x+2,-j,24-j*.276,1,j%16<8?'#b54b66':'#edbb99');
  r(x+3,-j,9,1,j%16<8?'#913c64':'#c08a8e')
 }
 for(let j=0;j<3;j++)r(-2,-10-j*14,4,7,'#282040');
 r(-13,-52,26,4,'#171d3e');r(-9,-65,18,13,'#332246');r(-7,-64,14,10,cream);
 for(let j=0;j<9;j++)r(-12+j,-66-j,25-2*j,1,j<4?'#8c4168':'#502950');
 r(0,-80,2,7,gold);r(-41,-4,84,11,'#0e1a31');
 const dx=190*Math.sin(t/960+.74);
 shape([[0,-59],[dx,-80],[dx,-36]],'#ffefa66c');
 disk(0,-59,8+Math.sin(t/211)*2,'#fff7b6aa');
 for(let j=0;j<11;j++)r(Math.sin(j*2+t/431)*9-11,10+j*2,22-j,1,j%3?'#ffd876':'#e6ffce');
 g.restore()
}
;

// ── mirror-ui.js ──
'use strict';
// Split view keeps the seven-by-seven board and all actions in reach.
function mirrorScreen(d){
 const p=pools[d.id],n=p.n,state=traceFen(p,d.mask),side=W>510&&H<550;
 const {x,y,w,h,cx,b}=centered(side?802:458,side?540:664);
 const tiny=h<490,t=reduced?0:now,busy=d.bloom!==null;
 const size=Math.floor(Math.min(side?w*.50:w-35,side?h-40:h-(tiny?193:254))/n);
 const full=size*n,X=side?x+19:cx-full/2,Y=side?y+(h-full)/2:y+(tiny?68:102)+(h-full-(tiny?193:254))*.41;
 const L=side?X+full+18:x+15,R=x+w-15,S=R-L,C=L+S/2;
 const ky=side?b-121:b-(tiny?100:116),bh=tiny?36:43;
 text(p.title,L,y+26,21,cream,'left',800,S-46);
 if(!busy)closeButton(x+w-29,y+26);
 const status=state.lit.size+' / '+p.lilies.length+' lit     ·     '+d.history.length+' turns     ·     Par '+p.par;
 text(status,C,y+(tiny?48:60),14,state.ok?gold:aqua,'center',800,S);
 if(!tiny||side)text('Tap a mirror to turn the light.',C,y+(tiny?76:82),14,dim,'center',600,S);
 const info=busy?'The spring is flowing!':state.ok?'All lilies lit! Release the water.':d.notice||(p.prisms.length?'Gold diamonds split the light.':'Shine the beam on the lily.');
 if(side){
  const q=(ky+y+91)/2;
  if(q>y+135){
   drawLily(C,q-19,14,state.ok?1:.35,t);
   text(info,C,q+18,14,state.ok||d.notice?gold:cream,'center',700,S)
  }else text(info,C,q,14,state.ok||d.notice?gold:cream,'center',700,S)
 }else text(info,C,ky-(tiny?14:24),14,state.ok||d.notice?gold:cream,'center',700,S);
 box(X-6,Y-6,full+12,full+12,11,'#0a1b33','#328188',2);
 const at=([u,v])=>[X+(u+.5)*size,Y+(v+.5)*size],a=size*.5;
 for(let i=0;i<n*n;i++){
  const [u,v]=at([i%n,Math.floor(i/n)]);
  box(u-a+1,v-a+1,size-2,size-2,5,(i+Math.floor(i/n)*(1-n%2))%2?'#13334b':'#173b53');
  for(let j=0;j<2;j++)box(u+Math.sin(i*12+j*2+t/1900)*a*.56-3,v+Math.cos(i*5+j*4)*a*.63,5,1,0,'#66b1b544')
 }
 g.save();g.lineCap='round';g.lineJoin='round';
 for(const ray of state.rays){
  g.beginPath();ray.forEach((p,i)=>i?g.lineTo(...at(p)):g.moveTo(...at(p)));
  for(const [width,color] of [[.29,'#1dffe72d'],[.148,'#25ddb9'],[.066,'#edffcf']]){
   g.lineWidth=size*width;g.strokeStyle=color;g.stroke()
  }
  for(let j=1;j<ray.length;j++){
   const [u,v]=at(ray[j-1]),[m,k]=at(ray[j]),f=(t/437)%1;
   disk(u+(m-u)*f,v+(k-v)*f,size*.056,'#fff8b6')
  }
 }
 g.restore();
 const [sx,sy]=at(p.start);
 shape([[sx-a*.54,sy-a*.55],[sx+a*.55,sy],[sx-a*.54,sy+a*.55]],'#93ffcf','#fff5d0',1.6);
 for(const i of p.prisms){
  const [u,v]=at([i%n,Math.floor(i/n)]),l=a*.74;
  shape([[u-l,v],[u,v-l],[u+l,v],[u,v+l]],'#ef9034','#fff3ae',2);
  shape([[u-l,v],[u,v-l],[u,v+l]],gold);
  disk(u,v,l*.35,cream)
 }
 for(const i of p.lilies){
  const [u,v]=at([i%n,Math.floor(i/n)]);
  drawLily(u,v,a*.85,state.lit.has(i)?1:.29,t)
 }
 p.mirrors.forEach((i,k)=>{
  const [u,v]=at([i%n,Math.floor(i/n)]),off=a*.52,dy=d.mask&(1<<k)?-off:off,isTip=d.hint===k;
  disk(u,v,a*.89,isTip?'#905129':'#20445a',isTip?'#fffee0':gold,isTip?3:1.4);
  if(isTip)disk(u,v,a*(.97+Math.sin(t/172)*.07),'#ffd47414',gold,2);
  g.save();g.beginPath();g.moveTo(u-off,v-dy);g.lineTo(u+off,v+dy);g.lineCap='round';
  for(const [col,f] of [['#0d2039',.43],['#67d6ff',.31],['#fffff0',.16]]){
   g.strokeStyle=col;g.lineWidth=a*f;g.stroke()
  }g.restore();
  const xx=u-off*.93,yy=v+dy*.93;
  disk(xx,yy,Math.min(12,a*.42),gold);
  text(k+1,xx,yy,Math.min(14,a*.67),ink,'center',900);
  if(!busy)hit(u-a,v-a,size,size,'Mirror '+(k+1),()=>mirrorTurn(k))
 });
 if(busy){
  const v=clamp((now-d.bloom)/1050,0,1);
  g.save();g.beginPath();g.rect(X,Y,full,full);g.clip();
  for(const i of p.lilies){
   const [u,m]=at([i%n,Math.floor(i/n)]);
   for(let j=0;j<4;j++){
    const q=Math.max(0,v-j*.12);g.globalAlpha=(1-v)*.67;
    disk(u,m,full*q,'#39f6ad44','#faffbe',2)
   }
  }
  g.restore()
 }
 const tw=(S-12)/3;
 ['Undo','Reset','Hint'].forEach((label,i)=>button(L+i*(tw+6),ky,tw,bh,label,()=>mirrorTurn(label.toLowerCase()),busy||i<2&&!d.history.length?'off':i===2?'sea':'subtle'));
 button(L,ky+bh+9,S,bh+3,busy?'Continue':'Release water',releaseSpring,state.ok?'gold':'off')
}
// Glass petals open away from a bright pollen cup.
function drawLily(x,y,r,open,t=0){
 g.save();g.translate(x,y);
 if(open>.6)disk(0,0,r*1.12,'#74ffbf30');
 for(let i=0;i<8;i++){
  g.save();g.rotate(i*.785398+Math.sin(t/580)*.04);
  const b=r*(.57+.44*open)*(i%2?.75:1);
  shape([[0,0],[-.28*r,-b*.55],[0,-b],[.28*r,-b*.55]],open>.6?(i%2?'#92ffcd':'#ecfff8'):(i%2?'#d995ed':'#9658c8'),'#42285f',.7);
  g.restore()
 }
 disk(0,0,r*.29,open>.6?gold:'#6b4889',open>.6?'#fffce0':'#efbcff',1);
 g.restore()
}
;

// ── iron-art.js ──
'use strict';
// Furnace arch, moving tourbillon and two falls of molten metal. Sky and
// platforms are cached independently so the cogs can move behind the city.
const drawIronArena=(()=>{
 const {round,max,min,floor,abs,cos,sin,PI,sqrt}=Math,cache=new Map();
 const ink='#100f2a',coal='#241837',steel='#384365',pale='#8490a4',plum='#582448',
  wine='#702738',rust='#a73d2c',coral='#dd4b23',flame='#ff7025',orange='#ff9f31',
  gold='#ffcc59',light='#fff8af',ice='#82ffee',jade='#07a5ad',lapis='#175478';
 function oval(r,x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*sqrt(1-(j/(b+.28))**2));r(x-d,y+j,2*d+1,1,k)
  }
 }
 function glow(c,x,y,a,k){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,k);g.addColorStop(1,'#ffac3500');c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
 }
 function cog(a,teeth){
  const cv=tileCanvas(a*2+2,a*2+2),r=pencil(cv.getContext('2d'));
  for(let i=-a;i<=a;i++)for(let j=-a;j<=a;j++){
   const d=sqrt(i*i+j*j)/a,t=Math.atan2(i,j),tip=cos(t*teeth)>.02?1:.86;
   if(d>tip)continue;
   let k=d>tip-.036?ink:d>tip-.078?gold:d>.78?rust:d>.746?orange:d>.69?wine:d>.65?ink:null;
   if(!k&&abs(sin(4*t))*d<.19)k=abs(sin(4*t))*d<.1?rust:ink;
   if(d<.25)k=d>.2?coal:d>.12?orange:ink;
   if(k)r(i+a+1,j+a+1,1,1,k)
  }
  return cv
 }
 function backdrop(w,h,X,span,base,title){
  const rng=prng(10996),n=k=>floor(k*rng()),sky=tileCanvas(w,h),bg=sky.getContext('2d'),r=pencil(bg);
  const stage=tileCanvas(w,h),front=stage.getContext('2d'),f=pencil(front),gears=[],falls=[];
  const y=round(base*(title?.61:.44)),a=max(11,round(min(base*.28,span*.27)));
  const g=bg.createLinearGradient(0,0,0,h);
  ['#0a1233','#331638','#803250','#ed6030','#69304c'].forEach((k,j)=>g.addColorStop(j/4,k));
  bg.fillStyle=g;bg.fillRect(0,0,w,h);
  // A chain of furnaces and narrow windows recedes into the heat haze.
  for(let i=0;i<3;i++){
   const k=['#633055','#411e46','#271933'][i],v=round(base*(.31+i*.166));
   for(let x=-4;x<w;x+=6+n(12)){
    const u=v+n(max(9,base*.17)),s=8+n(14);
    r(x,u,s,h-u,k);r(x+2,u-2,s-4,2,k);
    for(let j=u+3;j<u+base*.23;j+=6)for(let b=x+2;b<x+s-1;b+=4)if(n(3))r(b,j,2,3,n(4)?coral:gold);
    if(n(2)){const v=n(17)+6;r(x+1,u-v,4,v,k);r(x,u-v,6,1,flame)}
   }
  }
  const ring=round(a*1.48);
  glow(bg,X,y,a*2.6,'#ff8e2699');
  gears.push([X,y,cog(ring,32),15500]);
  for(const s of [-1,1]){
   const q=round(X+s*span*.446),u=round(base*(s<0?.39:.31)),b=max(9,round(.162*span));
   gears.push([q,u,cog(b,18),s*6400]);
   gears.push([q-b*s,u+b,cog(round(b*.54),12),-s*3700]);
   for(let j=0;j<3;j++){
    const x=round(X+span*s*(.29+j*.077)),end=round(base*(.29-.055*j));
    for(let i=0;i<end;i+=6){r(x-1,i,4,5,ink);r(x,i+1,1,3,rust);r(x,i+4,2,3,ink)}
    r(x-4,end,9,13,ink);r(x-3,end+2,7,8,coral);r(x-2,end+3,5,6,gold);
    r(x-1,end+4,3,4,light);glow(bg,x,end+6,16,'#ffbf5292')
   }
  }
  // Copper ring and the white-hot iris of the blast furnace.
  for(const [ratio,col] of [[1.17,ink],[1.11,orange],[1.07,plum],[.99,rust],[.93,ink],[.87,orange],[.83,light],[.765,flame],[.72,coral],[.68,gold],[.6,light]]){
   const b=round(a*ratio);oval(f,X,y,b,b,col)
  }
  for(let j=0;j<24;j++){
   const t=j*PI/12,u=X+cos(t)*a,v=y+sin(t)*a;
   f(u-1,v-1,3,3,ink);f(u-1,v-1,2,2,j%3?orange:ice)
  }
  for(let j=-a;j<a;j++){
   const m=round(.64*sqrt(a*a-j*j));
   f(X+j*.64,y-m,1,round(.43*m),'#fffde4')
  }
  glow(front,X,y,a*1.68,'#ffb93b81');
  // Foundry facade, rail bridges and the lava runouts.
  const floorY=round(base*.815);
  for(let i=0;i<2;i++){
   const v=round(base*(.61+i*.13));
   for(let x=-3;x<w;x+=13+n(6)){
    const top=v+n(13),s=8+n(10),d=title?.03:.075;
    if(abs(x-X)<span*d)continue;
    f(x,top,s,floorY-top,coal);f(x,top,3,floorY-top,steel);f(x-2,top,4+s,2,rust);
    f(x+2,top-6,s-4,6,ink);
    for(let k=top+4;k<floorY-2;k+=6)for(let b=x+3;b<x+s-2;b+=4)f(b,k,2,3,n(4)?orange:ice)
   }
  }
  for(let j=floorY;j<h;j++){
   const v=(j-floorY)/max(1,h-floorY);
   f(0,j,w,1,[light,gold,orange,flame,coral,rust,wine,plum][min(7,floor(v*9))]);
   for(let k=0;k<w/18;k++)f(n(w),j,n(14)+1,1,v<.3?light:v<.65?flame:rust)
  }
  for(const s of [-1,1]){
   const x=round(X+span*s*.374),z=round(base*.425),b=max(4,round(span*.047));
   f(x-b-7,z,2*b+15,floorY-z+3,ink);f(x-b-4,z,b*2+9,floorY-z,steel);
   for(let i=-b;i<=b;i++){
    const k=abs(i)/b;
    f(x+i,z,1,floorY-z+2,k>.9?rust:k>.7?flame:k>.42?orange:k>.34?light:gold);
    f(x+i,z,1,round((floorY-z)*rng()*.35),light)
   }
   for(let j=-1;j<2;j++){f(x-b-7,z+j*3,2*b+15,3,ink);f(x-b-5,z+j*3+1,2*b+11,1,j===1?gold:rust)}
   for(let j=0;j<3;j++){
    const d=j*2;f(x-b-6+d,z-5-j*3,b*2+13-2*d,3,ink);f(x-b-5+d,z-4-j*3,b*2+11-2*d,1,j%2?orange:steel)
   }
   glow(front,x,z+7,4*b,'#ff81299d');glow(front,x,floorY,6*b,'#ff853897');
   falls.push([x,z+6,b,floorY-z-6]);
   const px=round(X+s*span*.47);
   f(px-6,0,13,h,ink);f(px-4,0,5,h,steel);f(px-4,0,1,h,pale);f(px+2,0,2,h,rust);
   for(let j=8;j<h;j+=29){
    f(px-8,j,17,7,ink);f(px-7,j+1,15,3,rust);f(px-5,j+1,10,1,orange)
   }
  }
  // The twin fighting platforms sit just above the lava.
  function dais(x,a){
   const b=max(3,min(round(.21*a),round(base*.066))),l=base+2;
   for(let i=-a;i<=a;i++){
    const q=round(l+b*sqrt(1-i*i/(a*a)));
    f(x+i,q,1,h-q,ink);f(x+i,q,1,6,i%14<4?steel:plum);f(x+i,q,1,2,orange)
   }
   for(const [k,d] of [[ink,0],[gold,2],[rust,4],[ink,6],[lapis,8],[jade,10],[steel,12],[coal,14]])oval(f,x,base,a-d,max(1,b-round(d*.29)),k);
   for(let i=0;i<24;i++){
    const t=PI*i/12;f(x+(a-5)*cos(t),base+(b-1)*sin(t),2,1,i%3?gold:ice)
   }
  }
  if(title)dais(X,round(span*.395));else for(const s of [-1,1])dais(round(X+s*.25*w),round(w*.231));
  return {sky,stage,gears,falls}
 }
 return function drawIronArena(c,x,y,W,H,t,title=false){
  const w=max(158,round(W/2.07)),h=max(66,round(H*w/W)),wide=title&&W>=510&&c.canvas.width>=c.canvas.height*1.08;
  const X=round(w*(wide?.265:.5)),span=round(wide?w*.54:w);
  const base=round((title?.92*max(1,H-(wide?0:95)):H-8)*h/H);
  const key=[w,h,X,span,base,title].join();
  if(!cache.has(key)){
   if(cache.size>=5)cache.delete(cache.keys().next().value);
   cache.set(key,backdrop(w,h,X,span,base,title))
  }
  const {sky,stage,gears,falls}=cache.get(key);
  c.save();c.translate(x,y);c.scale(W/w,H/h);c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(sky,0,0);
  for(const [u,v,d,rate] of gears){
   c.save();c.translate(u,v);c.rotate(t/rate);c.drawImage(d,-d.width/2,-d.height/2);c.restore()
  }
  c.drawImage(stage,0,0);
  const r=pencil(c);
  for(const [u,v,b,d] of falls)for(let i=0;i<b*2;i++){
   const q=(i*37+t*(1+(i%3)*.26)*.043)%d;
   r(u+i-b,v+q,1,min(8,d-q+1),i%3?'#ffe96e':'#fffbc5')
  }
  for(let i=0;i<39;i++){
   const p=(i*.179+t*(1+(i%4)*.29)*.00019)%1;
   const u=(i*37.34+sin(i+t/578)*4)%w,v=base*(1-p*.86);
   r(u,v,1,1+i%3,i%3?'#ffbd5c':'#ffff99');r(u,v+1,1,1,'#eb6445')
  }
  c.restore()
 }
})();
;

// ── minecart.js ──
'use strict';
// Four depths, each baked at the native pixel pitch. The base rail is on
// a gentle gradient. Both axles follow it and turn with the distance run.
const cartScreen=(()=>{
 const {min,max,abs,round,floor,sin,cos,PI}=Math;
 const ink='#120e2e',night='#181335',plum='#42244c',dark='#281a3c',wine='#7e3046',rust='#bd4738',red='#e96334',
  bronze='#c97842',amber='#f7aa40',gold='#ffcd55',pale='#fff6b1',white='#fffdf0',
  slate='#233263',indigo='#404c87',steel='#7a94be',silver='#d9e6ff',
  lake='#15678e',jade='#129399',teal='#2fbfd3',mint='#8bffea',aqua='#41effe',lilac='#c28fff';
 let cache;
 function line(r,x,y,u,v,b,k){
  const len=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=len;j++)r(x+(u-x)*j/len,y+(v-y)*j/len,b,b,k)
 }
 function disc(r,x,y,b,k){
  for(let i=-b;i<=b;i++){const a=round(Math.sqrt(b*b-i*i));r(x-a,y+i,2*a+1,1,k)}
 }
 function glow(c,x,y,b,k){
  const grad=c.createRadialGradient(x,y,0,x,y,b);
  grad.addColorStop(0,k);grad.addColorStop(1,k.slice(0,7)+'00');
  c.fillStyle=grad;c.fillRect(x-b,y-b,2*b,2*b)
 }
 function crystal(r,x,y,a,b,dx,cold){
  const color=cold?[ink,slate,teal,aqua,mint]:[ink,'#422476','#8142d0','#bb84fa','#ebceff'];
  for(let j=0;j<b;j++){
   const l=j/b,v=y-b+j,u=x+dx*(1-l),size=round(a*min(1,l*3));
   r(u-size-1,v,2*size+3,1,color[0]);
   r(u-size,v,size*2+1,1,color[1]);r(u-size,v,size+1,1,color[2]);
   if(l<.35){
    r(u-size,v,size+1,1,color[4]);r(u+1,v,size,1,color[3])
   }else{
    r(u-size,v,round(size*.4),1,color[3]);r(u-2,v,1,1,color[4]);r(u+size,v,1,1,color[2])
   }
  }
 }
 function lamp(c,r,x,y,radius=24,on=true){
  r(x-6,y-9,13,17,ink);r(x-5,y-8,11,13,bronze);
  r(x-4,y-6,9,10,on?gold:aqua);r(x-3,y-5,6,7,on?pale:mint);r(x-2,y-4,4,6,white);
  r(x-7,y-10,15,4,ink);r(x-6,y-9,13,2,amber);r(x-5,y+4,11,1,amber);
  glow(c,x,y,radius,on?'#ff9123ad':'#04effe87')
 }
 function prepare(w,h){
  const rnd=prng(775),n=a=>floor(rnd()*a),B=round(h*.61),width=w+224;
  const frame=tileCanvas(w,h),back=tileCanvas(width,h),deep=back.getContext('2d'),r=pencil(deep);
  // Ironveil's orange windows give way to the glow from the lake.
  const grad=deep.createLinearGradient(0,0,width,0);
  for(const [t,c] of [[0,'#e76342'],[.22,'#b6404c'],[.45,'#5f346c'],[.66,'#32498a'],[1,'#02b5bf']])grad.addColorStop(t,c);
  deep.fillStyle=grad;deep.fillRect(0,0,width,h);
  const sky=deep.createLinearGradient(0,0,0,B);
  sky.addColorStop(0,ink);sky.addColorStop(.6,'#0506283a');sky.addColorStop(1,'#ffda5900');
  deep.fillStyle=sky;deep.fillRect(0,0,width,h);
  for(let i=0;i<72;i++){
   const x=n(width),b=round(B*.18)+n(B*.49),a=2+n(12);
   for(let j=0;j<a;j++)r(x+j,j*3,a*2-j*2,b-j*5,'#26184067')
  }
  for(let i=0;i<480;i++){
   const x=n(width),y=n(B);r(x,y,1,n(3)+1,i%2?steel:gold);
   if(!n(16)){r(x-2,y,5,1,white);r(x,y-2,1,5,white)}
  }
  for(let i=0;i<33;i++){
   const x=n(width*.52),y=B-6-n(B*.37),a=13+n(23);
   r(x,y,a,B-y,plum);r(x+3,y-20,5,28,plum);r(x+2,y-22,7,2,plum);r(x-2,y,a+4,3,dark);
   for(let k=0;k<3;k++)for(let u=0;u<a-6;u+=5)
    if(n(5))r(x+3+u,y+5+k*7,2,4,n(4)?amber:red)
  }
  for(let j=0;j<14;j++){
   const x=width*.54+n(width*.43);crystal(r,x,B,5+n(8),29+n(B*.42),n(40)-20,n(2))
  }
  for(let x=width*.64;x<width;x+=69){
   const y=round(B*.22)+n(B*.16);
   for(let a=-6;a<=30;a++)r(x+a,0,1,y-abs(12-a)*.4+3,slate);
   for(let j=0;j<24;j++){
    r(x+j,y,1,B-y,[jade,lake,teal][n(3)]);r(x+j,y+n(18),1,n(B*.33),n(2)?aqua:mint);
    r(x+j,B-n(35),1,31,aqua)
   }
   r(x-3,y-5,29,6,slate);glow(deep,x+12,B-15,75,'#1cefffc1')
  }
  r(0,B,width,h-B,lake);
  for(let j=0;j<1200;j++){
   const x=n(width),y=B+n(h-B);
   r(x,y,4+n(32),1,[aqua,teal,slate,indigo,jade][n(5)])
  }
  const mid=tileCanvas(w+426,h),c=mid.getContext('2d'),m=pencil(c);
  for(let x=-10;x<mid.width+30;x+=72){
   const y=B-19;
   for(let j=0;j<72;j++){
    const a=(j-36)/36,v=round(y+21-21*Math.sqrt(1-a*a));
    m(x+j,y-11,1,v-y+13,slate);m(x+j,v+1,1,3,indigo)
   }
   m(x-6,y-12,13,66,slate);m(x-8,y+16,17,4,indigo);m(x-8,y+47,17,4,indigo);
   m(x,y-11,72,1,steel);
   for(let a=0;a<6;a++)m(x+12*a,y-18,2,7,slate);m(x,y-18,72,1,slate)
  }
  for(let x=-17;x<mid.width+56;x+=147){
   const l=round(B*.21)+n(24);
   for(let i=0;i<56;i++){
    const b=l+n(46);m(x+i,0,2,b,night);m(x+i,0,2,b-17,dark)
   }
   for(let i=0;i<4;i++){
    const a=x+12*i;crystal(m,a,l,7+l%2,27+n(19),n(21)-10,i%2)
   }
   m(x-3,l,59,3,slate);
   const y=min(l+38+n(18),B-76);
   for(let j=l;j<y-6;j+=5){m(x+22,j,3,4,ink);m(x+23,j,1,6,steel)}
   lamp(c,m,x+23,y,38)
  }
  const fore=tileCanvas(w+1168,h),f=fore.getContext('2d'),q=pencil(f);
  for(let x=-21;x<fore.width+90;x+=86){
   const y=h-n(h*.16);
   for(let j=-32;j<50;j++)q(x+j,y+abs(j)*.41+n(9),1,h,ink);
   for(let j=0;j<5;j++)crystal(q,x+j*12-14,y+24,7+n(9),19+n(39),j*8-15,j%2);
   glow(f,x,y,58,'#3d1fc64f')
  }
  return {frame,back,mid,fore}
 }
 function bridge(c,r,w,h,p){
  const distance=744*p,deck=x=>round(.585*h+8*sin((x+distance)/131));
  for(let x=-round(distance%112);x<w+102;x+=112){
   const y=deck(x);
   r(x-8,y,17,h,ink);r(x-6,y,13,h,plum);r(x-6,y,3,h,bronze);
   for(let s of [-1,1]){
    line(r,x,y+60,x+s*51,y+6,6,ink);line(r,x+1,y+60,x+s*51+1,y+6,2,bronze)
   }
   r(x-12,y+55,25,7,ink);r(x-10,y+56,21,1,gold);
   r(x-4,y-76,8,77,ink);r(x-3,y-76,2,77,bronze);
   r(x-7,y-68,15,3,ink);lamp(c,r,x,y-75,28,p<.54);
   for(let i=0;i<112;i++){
    const a=sin(PI*i/112),v=deck(x+i)-64+15*a;
    r(x+i,v,1,2,ink);r(x+i,v+4,1,1,ink)
   }
  }
  for(let j=0;j<w;j++){
   const y=deck(j),x=(j+round(distance));
   r(j,y,1,13,night);r(j,y,1,1,silver);r(j,y+1,1,2,steel);
   r(j,y+4,1,6,x%13<11?rust:ink);r(j,y+4,1,2,x%13<11?amber:ink);
   if(x%13<3)r(j,y+7,1,2,ink);r(j,y+10,1,2,bronze)
  }
  return deck
 }
 function cart(c,r,x,y,angle,t,up,p){
  c.save();c.translate(x,y);c.rotate(angle);if(!up)c.scale(-1,1);
  const fire=c.createLinearGradient(36,0,137,0);
  fire.addColorStop(0,'#fff6aeae');fire.addColorStop(.93,'#ffd77100');
  c.fillStyle=fire;c.beginPath();c.moveTo(35,-20);c.lineTo(136,-59);c.lineTo(136,5);c.lineTo(35,-10);c.fill();
  for(let j=0;j<18;j++){
   const k=(t*.0017+j*.17)%1,v=k*(1-k);
   r(-20-k*38,-1-v*(11+(j%5)*13),1+j%4,1,j%3?gold:white)
  }
  const roll=p*744/8*(up?1:-1);
  for(let X of [-22,22]){
   disc(r,X,-9,10,ink);disc(r,X,-9,8,steel);disc(r,X,-9,7,night);
   for(let i=0;i<6;i++)line(r,X,-9,X+cos(roll+i*PI/3)*6,-9+sin(roll+i*PI/3)*6,1,steel);
   disc(r,X,-9,4,rust);disc(r,X,-9,2,gold)
  }
  c.translate(0,round(.58*sin(t*.044)));
  for(let j=0;j<14;j++){
   const a=j*1.05;
   r(-21-j*2,-41+3*sin(a+t/89),3,3,j<8?red:rust);
   r(-21-j*2,-40+3*sin(a+t/89),3,1,gold)
  }
  drawActor(c,'sora',-14,-26,'right',0,t);drawActor(c,'hero',8,-26,t<1040?'down':'right',0,t);
  r(24,-46,4,20,ink);r(25,-46,2,20,amber);r(20,-47,12,4,ink);
  for(let j=0;j<5;j++){r(20+j,-52+j,7,4,ink);r(21+j,-51+j,5,2,steel)}
  for(let j=0;j<20;j++){
   const a=36-floor(j/4);
   r(-a,j-34,2*a+1,1,ink);r(-a+2,j-34,2*a-3,1,j<12?red:wine);r(-a+6,j-34,2*a-11,1,j<13?rust:plum)
  }
  for(let j of [-32,-17,15,30]){
   const v=j>0?-3:3;
   line(r,j,-34,j+v,-16,4,ink);line(r,j+1,-34,j+v+1,-16,2,amber);
   r(j,-28,3,2,gold)
  }
  r(-38,-36,77,6,ink);r(-36,-35,73,3,amber);r(-35,-35,71,1,pale);
  r(-33,-16,67,3,ink);r(-31,-16,63,1,gold);
  r(-37,-14,75,4,ink);r(-35,-13,71,1,bronze);
  disc(r,0,-24,10,ink);disc(r,0,-24,9,amber);disc(r,0,-24,7,slate);
  for(let j=-5;j<=5;j++){
   const b=5-abs(j);r(-b,-24+j,2*b+1,1,teal);r(-b,-24+j,b+1,1,mint)
  }
  lamp(c,r,36,-21,27);c.restore()
 }
 return function cartScreen(d){
  const up=!!d.up,t=reduced?0:now-d.started,k=reduced?.5:clamp(t/4300,0,1);
  const p=up?k:1-k,z=min(W/180,H/171),w=round(W/z),h=round(H/z);
  const short=H<460,bw=min(W-30,309),top=short?8:23;
  if(!City3.mineRide?.(k,up)){
  if(!cache||cache.frame.width!==w||cache.frame.height!==h)cache=prepare(w,h);
  const {frame,back,mid,fore}=cache,c=frame.getContext('2d'),r=pencil(c);
  for(let layer of [back,mid])c.drawImage(layer,-round((layer.width-w)*p),0);
  const deck=bridge(c,r,w,h,p),x=round(w*(.43+.14*p)),y=round((deck(x-22)+deck(x+22))/2);
  cart(c,r,x,y,Math.atan2(deck(x+22)-deck(x-22),44),t,up,p);
  c.drawImage(fore,-round((fore.width-w)*p),0);
  g.save();g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,W,H);g.restore();
  }
  box((W-bw)/2,top,bw,short?48:65,12,'#141e36f0','#ffca60',1.6);
  text('MINECART   /   09',W/2,top+(short?13:20),short?10:12,gold,'center',900);
  text(up?'Abandoned railway':'Ironveil',W/2,top+(short?31:45),short?18:22,cream,'center',900,bw-22);
  button(W/2-80,H-(short?54:65),160,44,'Arrive',exitCart,'subtle')
 }
})();
;

// ── shaft.js ──
'use strict';
// A vertical funicular cuts through the clouds to the station below.
const shaftScreen=(()=>{
 const deep='#0c1029',russet='#773048',red='#b53536',tile='#e55f32',brass='#df8b38',light='#fff2aa',slate='#35355e';
 let cache;
 function walls(w,h){
  const wall=tileCanvas(w,h*3),c=wall.getContext('2d'),r=pencil(c);
  const sky=c.createLinearGradient(0,0,0,h*3);
  ['#2663b9','#72d6ea','#fff5bc','#6063a4',deep,'#392953','#110f29','#802448','#ff9c45'].forEach((col,i)=>sky.addColorStop(i/8,col));
  c.fillStyle=sky;c.fillRect(0,0,w,h*3);
  const rng=prng(92741),roll=n=>Math.floor(rng()*n);
  for(let j=0;j<70;j++){
   const x=roll(w),y=roll(h*.61)+h*.22;
   r(x,y,roll(35)+9,2,'#fffae79c');r(x+3,y-2,10,3,'#fffae790')
  }
  const reach=windChart('reach').cv,iron=ironChart('iron').cv;
  c.imageSmoothingEnabled=false;
  const sw=Math.max(h*.9,w);
  c.drawImage(reach,w/2-sw*.5,h*.05,sw,sw*reach.height/reach.width);
  c.drawImage(iron,w/2-sw*.5,h*2.07,sw,sw*iron.height/iron.width);
  r(0,0,w,h*3,'#19163138');
  for(let j=0;j<w;j++){
   const y=h*.79+Math.sin(j*.027)*h*.04+roll(4);
   r(j,y,1,h*1.43,deep);r(j,y-4,1,5,'#c0f3fa');r(j,y+5,1,14,'#584871')
  }
  for(let row=0;row<h*1.28;row+=14)for(let x=-20;x<w;x+=22){
   const l=x+row%4*5,y=h*.9+row;
   r(l,y,21,13,['#232043','#292243','#282547','#211e3d'][roll(4)]);
   r(l,y,16,1,slate)
  }
  for(let i=0;i<55;i++){
   const x=roll(w),y=h*.92+roll(h*1.19);
   const n=roll(12)+5;
   for(let j=0;j<n;j++){
    const a=Math.floor(j*.43);
    r(x-a,y+j,2*a+1,1,'#3c88bd');r(x-a,y+j,a+1,1,'#6ef1df');
    r(x-a,y+j,1,1,'#d4ffed')
   }
  }
  return {wall,w,h}
 }
 return function(d){
  const time=reduced?0:now,u=clamp((now-d.started)/3950,0,1),p=reduced?1:u*u*(3-2*u),v=d.down?p:1-p;
  if(!City3.foundryLift?.(d,reduced?.5:u)){
  const scale=Math.min(3.8,W/159,H/164),w=Math.ceil(W/scale),h=Math.ceil(H/scale),cx=Math.round(w/2),y=Math.round(h*(.45+.1*v));
  if(!cache||cache.w!==w||cache.h!==h)cache=walls(w,h);
  g.save();g.imageSmoothingEnabled=false;g.scale(W/w,H/h);
  const r=pencil(g);
  g.drawImage(cache.wall,0,-Math.round(h*v*2));
  for(const a of [-1,1]){
   const x=cx+a*59;
   r(x-4,0,9,h,deep);r(x-2,0,5,h,slate);r(x-2,0,1,h,'#b47958');
   r(x+7,0,2,h,deep);
   for(let i=-42;i<h;i+=39){
    const cur=i+39-Math.round(h*v*3)%39;
    r(x-7,cur,16,6,deep);r(x-6,cur+1,14,3,brass);
    r(x-4,cur+1,2,2,light);r(x+4,cur+1,2,2,light)
   }
   r(cx+a*15-2,0,4,y,deep);r(cx+a*15,0,1,y,brass)
  }
  g.translate(cx,y);
  r(-49,-23,98,55,deep);r(-46,-21,92,50,russet);
  for(let j=-1;j<=1;j++){
   const x=j*27;
   r(x-12,-20,25,41,brass);r(x-11,-19,23,39,'#28345a');r(x-9,-17,19,36,'#34718e');
   for(let i=0;i<9;i++)r(x-9,-6+i*2,19,1,'#55b4b6');
   r(x-7,-16,4,29,'#83fafa77')
  }
  for(let j=0;j<14;j++){
   const half=49-2*j;
   r(-half,-24-j,2*half,1,j<2?light:j<5?brass:j===12?gold:j%3===0?tile:red)
  }
  r(-17,-40,35,4,deep);r(-13,-39,26,2,brass);
  r(-46,13,92,15,'#63263e');r(-43,13,86,4,'#97453d');
  drawActor(g,'sora',-13,17,'right',0,time);drawActor(g,'hero',10,17,'left',0,time);
  for(const a of [-1,1]){
   const x=a*44;
   r(x-4,-24,9,46,deep);r(x-2,-24,5,46,brass);r(x-1,-24,2,46,light);
   r(x-5,-10,11,15,russet);r(x-4,-9,9,11,brass);r(x-3,-8,7,9,'#ffee86');r(x-1,-7,3,7,'#ffffef');
   r(x-2,30,6,6,deep)
  }
  for(let i=0;i<17;i++)r(-40+i*5,10,2,12,brass);
  r(-47,9,94,3,deep);r(-47,9,94,1,light);
  r(-50,20,100,13,deep);r(-48,21,96,9,red);r(-48,21,96,2,gold);
  for(let j=0;j<8;j++)r(-43+j*12,25,5,2,brass);
  brassCog(0,26,10,time/830,true);g.restore();
  }
  const short=H<430,bw=Math.min(290,W-18);
  box((W-bw)/2,short?9:28,bw,short?43:66,12,'#161c39f2','#f5bc57',1.6);
  text(d.down?'ROUTE 08   /   DESCENT':'SKYREACH   /   ASCENT',W/2,short?20:47,short?10:12,aqua,'center',800);
  text(d.down?'Foundry Run':'Skyreach',W/2,short?38:72,short?17:22,cream,'center',900);
  button(W/2-76,H-(short?50:68),152,short?40:47,'Arrive',leaveShaft,'subtle')
 }
})();
// Iona’s carriage opens while Sora is on the platform. Both figures walk
// independently and stop before their silhouettes overlap.
function coachScreen(d){
 const elapsed=reduced?4450:now-d.started,t=reduced?0:now;
 if(!City3.active()||!City3.draw()){
 const z=Math.min(W/164,H/166,4.2),middle=H*.5;
 drawIronArena(g,0,0,W,H,t,true);
 g.save();g.translate(W/2,middle);g.scale(z,z);
 const r=pencil(g),nav='#19162f',red='#963340',brass='#dd8b43',light='#ffe083';
 const door=clamp((elapsed-500)/780,0,1),walk=clamp((elapsed-1350)/1260,0,1);
 r(-96,-32,192,62,nav);r(-95,-29,190,53,red);r(-96,-26,192,4,brass);
 for(let j=0;j<6;j++)r(-100+j,-34-j,200-j*2,1,j===2?light:'#222547');
 r(-96,5,192,3,brass);r(-96,8,192,1,light);r(-96,16,192,5,'#61273e');
 for(let j=-3;j<=3;j++){
  if(!j)continue;
  const x=24*j+Math.sign(j)*9;
  r(x-10,-19,20,22,nav);r(x-9,-18,18,19,brass);r(x-8,-17,16,17,'#ffba4e');
  r(x-6,-16,12,15,light);r(x-7,-5,15,3,'#ec883d');r(x-2,-17,2,19,red);
  disk(x,23,7,nav);disk(x,23,4,brass);disk(x,23,2,nav)
 }
 r(-19,-27,38,50,nav);r(-16,-23,32,40,'#443764');r(-14,-21,28,38,'#275079');
 r(-8,-14,16,22,'#397879');
 for(let j=0;j<5;j++)r(-18,15+j*3,36,2,'#dc9953');
 for(const a of [-1,1]){
  const x=a*(9+door*15);
  r(x-9,-24,18,40,'#632640');r(x-8,-23,16,38,'#b8453b');r(x-5,-19,10,25,'#ffcc6c');r(x-4,-18,8,23,'#345170');
  r(x-3,-17,2,20,'#7bcccc');r(x-8,10,16,2,light)
 }
 r(-105,30,210,21,'#242039');r(-102,31,204,3,'#ffb759');r(-102,35,204,12,'#5e4852');
 for(let i=-94;i<100;i+=14)r(i,36,2,9,'#473447');
 if(door>=.95)drawActor(g,'iona',-1+walk*8,15+walk*24,walk>.85?'left':'down',walk>0&&walk<1?1+Math.floor(t/155)%2:0,t);
 drawActor(g,'hero',-48,41,'right',0,t);
 drawActor(g,'sora',-29+walk*23,40,'right',walk>0&&walk<1?1+Math.floor(t/140)%2:0,t);
 if(elapsed>2720){
  const y=-3+Math.sin(t/155);
  for(const [j,pattern] of ['0110110','1111111','1111111','0111110','0011100','0001000'].entries())
   for(let i=0;i<7;i++)if(pattern[i]==='1')r(-7+i*2,y+j*2,2,2,j===1&&i===1?'#fffdeb':'#ff5373')
 }
 g.restore();
 }
 const wide=H<450;
 const line=elapsed<1400?'Two short knocks. One long.':elapsed<2720?'“Sora?”':'“You heard me.”';
 box(W/2-139,wide?11:40,278,wide?42:60,11,'#161b39ed',gold,1.4);
 text(line,W/2,wide?32:70,wide?16:19,cream,'center',800,258);
 button(W/2-77,H-(wide?52:76),154,wide?39:49,'Continue',reunion,'subtle')
}
;

// ── iron-ui.js ──
'use strict';
function drawShaftSign(c,t){
 const r=pencil(c),x=px(26)+6,y=py(28);
 r(x-1,y-36,3,34,'#4b2a43');r(x,y-36,1,30,gold);r(x-5,y-6,11,5,'#653249');
 r(x-9,y-32,19,19,'#4d344a');r(x-8,y-31,17,17,gold);r(x-7,y-30,15,15,'#8c2d3b');
 for(let i=0;i<2;i++)for(let j=-4;j<=4;j++)r(x+j,y-23-5*i-Math.abs(j)+Math.sin(t/250),1,3,cream);
 r(x-3,y-36,7,3,'#f49a49')
}
function ironDetails(c,t){
 const s=progress.iron,r=pencil(c);
 if(scene==='iron'){animateIronCity(c,t,s);return}
 for(const [x,y,a] of world.surf){
  const k=Math.cos(t/571+a);
  if(k>.67){r(x-1,y,3,1,cream);if(k>.93)r(x,y-2,1,5,'#ecfffa')}
 }
 if(scene==='foundry'){
  for(let j=0;j<66;j++){
   const k=(j*.167+t*.0007)%1;
   r(j%2?23+j%20:322+j%18,233-116*k,1,1+j%4,j%3?gold:cream)
  }
  drawSteelarchon(c,px(11),py(8),t)
 }else{
  if(s.tool)c.drawImage(world.toolPatch,467,350);
  for(const [i,x,y] of [[0,120,222],[1,504,222],...(lineClear(2)?[[2,278,258],[2,346,258]]:[[2,312,254]])]){
   if(!lineClear(i))continue;
   for(let j=0;j<9;j++){
    const a=t/540+j*Math.PI*2/9;r(x+Math.sin(a)*17,y+Math.cos(a)*17,2,2,j%3?aqua:gold)
   }
   r(x-3,y-1,7,3,'#fff8ad');r(x-1,y-3,3,7,'#fdffff')
  }
  if(lineClear(2))for(let i=0;i<9;i++)for(const x of [303,321])r(x,231-(t/19+i*17)%116,2,4,'#ffe8a0')
 }
}
function ironRewardScreen(d){
 const end=d.type==='forgeEnd',key=d.type==='brassKey',line=d.type==='lineWon';
 const view=City3.active()&&!end,vw=Math.min(W-18,456);
 const s=progress.iron,{x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(455,506),L=x+15,S=w-30,small=h<410;
 if(view){
  box(x,y,w,small?53:78,15,'#152039f5','#ffc573',1.5);
  box(x,b-(small?88:122),w,small?88:122,15,'#152039f5','#ffc573',1.5)
 }
 const A=y+(small?53:78),base=b-(small?88:122),ht=base-A,t=reduced?0:now;
 const title=end?'The last carriage':key?'Brass key':line?railLines[d.id].title+' open!':(d.east?'East':'West')+' wheel turning!';
 const label=end?'CHAPTER 9   /   COMPLETE':key?'OLD FOUNDRY   /   REWARD':line?'TRACK CLEAR   /   '+(d.id+1):'FLYWHEELS   /   '+s.wheels.length+' OF 2';
 text(label,cx,y+(small?15:22),12,aqua,'center',800,S);
 text(title,cx,y+(small?35:50),small?20:24,cream,'center',900,S);
 if(!view){
 g.save();g.beginPath();g.roundRect(L,A,S,ht,11);g.clip();g.imageSmoothingEnabled=false;
 if(end){
  const z=Math.max(S/710,ht/521);
  g.save();g.translate(cx,A+ht*.5);g.scale(z,z);g.translate(-376,-264+Math.sin(t/1050)*5);
  g.drawImage(ironChart('iron').cv,0,0);animateIronCity(g,t,s);
  drawActor(g,'hero',354,324,'down',0,t);drawActor(g,'sora',375,324,'down',0,t);drawActor(g,'iona',394,324,'down',0,t);g.restore()
 }else if(key){
  drawIronArena(g,L,A,S,ht,t,true);
  g.save();g.translate(cx,A+ht*.5+Math.sin(t/332)*3);const z=Math.min(ht/120,S/154);
  g.scale(z,z);g.rotate(-.77);disk(0,0,50,'#221531df','#edba5d',1.3);disk(0,0,46,'#2e2746a0','#b97444',.8);
  const r=pencil(g);r(-8,-6,57,13,'#5a2844');r(-6,-5,54,10,'#e38634');r(-6,-4,52,5,'#fff597');r(4,-3,43,1,'#ffffff');
  for(let j=0;j<3;j++){r(26+8*j,4,6,j===1?7:13,'#c56728');r(26+8*j,3,5,j===1?6:12,gold);r(26+8*j,4,2,5,cream)}
  for(let a of [-1,1])for(let j=0;j<4;j++){
   const l=39-6*j;
   shape([[-34+j*6,a*7],[-44+j*7,l*a],[-34+j*7,(l-5)*a],[-19+j*5,a*11]],j%2?gold:cream,'#91452a',1)
  }
  brassCog(-21,0,21,t/1750,true);disk(-21,0,7,'#1597b7',cream,1.3);disk(-23,-2,2.3,aqua);g.restore()
 }else if(line){
  const center=d.id===2,X=center?312:d.id===0?120:504,Y=center?168:204,ratio=Math.max(S/(center?344:231),ht/(center?292:201));
  const mask=d.bridge&&!reduced?clamp((now-d.started)/1110,0,1):1;
  function paint(land){
   const top=A+ht/2-Y*ratio;
   g.drawImage(land.cv,cx-X*ratio,top,land.cv.width*ratio,land.cv.height*ratio);
   if(s.tool)g.drawImage(land.toolPatch,cx+(467-X)*ratio,top+350*ratio,44*ratio,38*ratio)
  }
  if(d.bridge)paint(d.old);
  g.beginPath();g.rect(L,A+(1-mask)*ht,S,ht*mask);g.clip();paint(world)
 }else{
  const z=Math.max(ht/181,S/339),east=d.east;
  g.save();g.translate(cx+(east?1:-1)*S*.19,A+ht*.474);g.scale(z,z);g.translate(east?-616:-136,-161);
  g.drawImage(world.cv,0,0);animateIronCity(g,t,s);g.restore();
  drawImageFit(metalKinds[+east],cx+S*(east?-.48:-.012),A+ht*.124,S*.49,ht*.794+2*Math.sin(t/350),east)
 }
 for(let j=0;j<23;j++){
  const x=L+S*((j*.489+t*.00005)%1),y=A+ht*(1-((j*.172+t*.000167)%1));
  box(x-1,y,4,1,0,cream);box(x,y-2,1,5,0,gold)
 }
 g.restore();
 }
 const caption=end?'Next signal  ·  Lantern Marsh':key?'The little wings match Sora’s badge.':line?(d.count===railLines[d.id].par?'Perfect route!':'Line restored!')+'   '+d.count+' turns  ·  Best '+s.best[d.id]:s.wheels.length===2?'The minecart is ready to board.':metalKinds[+d.east]+' freed the first wheel!';
 text(caption,cx,base+(small?17:28),small?14:16,gold,'center',800,S);
 const goal=ironGoal(),name=end?'Keep exploring':key?'Unlock the carriage':goal.title;
 const retry=line&&d.count>railLines[d.id].par;
 const by=b-(small?55:70),bh=small?42:50;
 if(end){button(L,by,S*.52-4,bh,'Ironveil Central',()=>{enterRegion('iron',23,24,'up');remember(true);toast('Ironveil  ·  Flight 07 is home')});button(L+S*.52+4,by,S*.48-4,bh,'Keep exploring',closePanel,'subtle');return}
 if(retry)button(L,by,S*.28-5,bh,'Retry',()=>startLine(d.id),'subtle');
 button(L+(retry?S*.28:0),by,retry?S*.72:S,bh,name,end?closePanel:key?unlockCoach:()=>go(goal.target))
}
function magnetFx(d,t,L,base,w,h){
 const answer=d.fx==='repel',guard=d.fx==='catch',s=Math.sin(t*Math.PI),pal=answer||guard?['#47ffec','#e0fff9']:['#ff7146','#ffdf81'];
 g.save();g.beginPath();g.rect(L,base-h,w,h);g.clip();g.globalAlpha=Math.min(1,s*2.5);
 const x=L+w*(answer?.28+.5*t:.76-.505*t),y=base-h*(.34+s*.14);
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const trail=side*h*(.13+j*.094);
   g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(answer?-1:1)*w*.14,y+trail,x+(answer?-1:1)*w*.33,y+trail*.41);
   g.lineWidth=j===0?4:2;g.strokeStyle=pal[j%2];g.stroke()
  }
 }
 if(guard){
  const u=L+w*.27;
  for(let i=0;i<3;i++){
   g.beginPath();g.ellipse(u,base-h*.38,w*.184+i*4,h*.34+i*3,0,0,Math.PI*2);g.strokeStyle=i===1?cream:aqua;g.lineWidth=1.5;g.stroke()
  }
 }
 brassCog(x,y,Math.min(w*.084,h*.23),t*9,true);
 for(let j=0;j<16;j++){const a=j*.393,r=Math.min(h,w)*(.11+.19*s);box(x+Math.cos(a)*r,y+Math.sin(a)*r,3,3,1,pal[j%2])}
 g.restore()
}
;

// ── point-ui.js ──
'use strict';
// Track geometry stays in board coordinates until the last transform, so
// rotating a phone mid-run keeps the cart on the same length of rail.
function brassCog(x,y,r,t,lit){
 const col=lit?'#ffe37b':'#e7904c',edge='#532942';
 g.save();g.translate(x,y);g.rotate(t);
 for(let i=0;i<8;i++){g.rotate(Math.PI*.25);box(-r*.24,-r,r*.48,r*.54,1,col,edge,1.6)}
 disk(0,0,r*.78,col,edge,1.1);disk(0,0,r*.55,lit?'#fff9cf':'#ffcd6b');
 disk(0,0,r*.34,'#1c3651',edge,1.3);g.restore()
}
function pointCart(cx,cy,z,t){
 const r=pencil(g);
 g.save();g.translate(cx,cy);g.scale(z,z);
 r(-10,6,20,3,'#081931');r(-8,-5,16,9,'#50233d');
 for(const x of [-6,0,4]){
  r(x-2,-8,6,6,'#188895');r(x-1,-10,4,6,'#38f5da');r(x,-10,2,4,cream)
 }
 for(let j=0;j<=9;j++){
  const w=10-(j>>2);r(-w,-5+j,2*w,1,'#521f3a');r(1-w,-5+j,2*w-2,1,j<2?'#ffea83':j<6?'#ff7d39':'#c34232')
 }
 r(-2,-3,4,6,'#ffcb52');r(-1,-2,2,3,'#fff8b8');
 for(const x of [-6,6]){
  disk(x,6,3.5,'#10213d');disk(x,6,2.4,'#bce5f6');disk(x+Math.cos(t)*.6,6+Math.sin(t)*.6,1.4,'#274166')
 }
 g.restore()
}
function drawRailBoard(d,p,tr,x,y,w,t){
 const cell=w/5,r=cell*.338;
 const at=v=>[x+(v%5+.5)*cell,y+(Math.floor(v/5)+.5)*cell];
 const enc=d.run?(now-d.run.started)/223:0;
 const step=Math.min(Math.floor(enc),tr.route.length-1),pos=at(tr.route[step]),next=at(tr.route[step+1]??tr.route[step]);
 box(x,y,w,w,10,'#091729','#bb8453',2.3);
 for(let i=0;i<25;i++){
  const [u,v]=at(i);
  box(u-cell*.46,v-cell*.46,cell*.92,cell*.92,5,i%2?'#182c43':'#162940');
  for(let j=0;j<3;j++)disk(u+((j*19+i*23)%30-15)*cell/45,v+((j*13+i*7)%31-15)*cell/42,cell*.019,'#344158')
 }
 function rail(a,b,hot=false){
  const [l,k]=at(a),[m,n]=at(b);
  g.save();g.translate(l,k);g.rotate(Math.atan2(n-k,m-l));g.scale(cell/55,cell/55);
  if(!hot){
   box(-2,-8,59,16,2,'#091425');
   for(let j=4;j<55;j+=9)box(j,-10,5,20,1,'#714646','#472f42',.8);
   for(const j of [-7,5]){box(0,j,55,3,1,'#5d7b8c');box(0,j,55,1,0,'#c7d1cf')}
  }else{
   box(-1,-4,57,8,2,'#d9852a66');box(-1,-2,57,4,2,tr.ok?aqua:gold);
   const dx=21+t/73%17;shape([[dx-3,-5],[dx+4,0],[dx-3,5]],cream,'#875028',.75)
  }
  g.restore()
 }
 for(const [k,options] of Object.entries(p.options))for(const dest of options)rail(+k,dest);
 tr.route.slice(1).forEach((v,i)=>rail(tr.route[i],v,true));
 const [fx,fy]=at(p.goal);
 disk(fx,fy,r,'#26405d',tr.ok?aqua:dim,1.8);
 box(fx-r*.47,fy-r*.58,2,r*1.26,1,cream);
 for(let j=0;j<4;j++)for(let k=0;k<3;k++)box(fx-r*.45+r*.26*j,fy-r*.55+r*.26*k,r*.26+.5,r*.26+.5,0,(j+k)%2?ink:cream);
 for(const id of p.gears){
  const [u,v]=at(id),touch=tr.route.indexOf(id),got=d.run&&touch>=0&&touch<=step;
  disk(u,v,r*.96,'#172438',touch>=0?aqua:'#f8a352',1.4);
  if(got)text('✓',u,v,r*1.2,aqua,'center',900);
  else brassCog(u,v,r*.88,t/1570,touch>=0)
 }
 p.keys.forEach((v,i)=>{
  const [u,k]=at(v),out=p.options[v][(d.mask>>i)&1],on=tr.route.includes(v),hint=d.hint===i;
  const selected=hint?gold:on?'#8cf4ea':'#567590';
  if(hint)disk(u,k,r*1.31,'#ffcc5258','#ffeb88',2.3);
  disk(u,k+2,r,'#081125');disk(u,k,r,hint?'#805027':on?'#10616e':'#293e5f',selected,2);
  const [ox,oy]=at(out);
  g.save();g.translate(u,k);g.rotate(Math.atan2(oy-k,ox-u));g.scale(r/16,r/16);
  shape([[-10,-3],[0,-3],[0,-8],[11,0],[0,8],[0,3],[-10,3]],hint?'#ffdd68':'#f6ffff');g.restore();
  const ax=u-r*.78,ay=k-r*.74;
  disk(ax,ay,Math.max(7,r*.48),hint?gold:ink,selected,1.2);
  text(String(i+1),ax,ay,Math.max(10,r*.58),hint?ink:cream,'center',900);
  if(!d.run)hit(u-cell*.49,k-cell*.49,cell*.98,cell*.98,'Switch '+(i+1),()=>pointMove(i))
 });
 pointCart(pos[0]+(next[0]-pos[0])*(enc-step),pos[1]+(next[1]-pos[1])*(enc-step),cell/32,t/88);
}
function pointScreen(d){
 const side=W>=452&&H<490,{x,y,w,h,b,cx}=centered(side?710:450,side?465:Math.min(W+240,660));
 const p=railLines[d.id],tr=d.run||railTrace(p,d.mask);
 const wideW=side?Math.min(h-28,w*.51):Math.min(w-34,h-227);
 const bx=side?x+14:cx-wideW/2,by=side?y+(h-wideW)*.5:y+87;
 const L=side?bx+wideW+16:x+15,S=x+w-15-L,mid=L+S*.5;
 const col=tr.ok?aqua:gold;
 text(p.title,L,y+27,side?18:21,cream,'left',900,S-36);
 closeButton(x+w-28,y+26,()=>d.run?finishLine(d):closePanel());
 const stat='Turns '+d.history.length+'   /   Target '+p.par;
 text(stat,L,y+57,14,dim,'left',700,S*.64);
 text('Cogs '+tr.found+'/'+p.gears.length,L+S,y+57,14,col,'right',800,S*.34);
 drawRailBoard(d,p,tr,bx,by,wideW,reduced?0:now);
 const bottom=b-(side?56:64),row=bottom-(side?48:53),cy=side?y+78:by+wideW+19;
 const msg=d.run?'Cart in motion…':d.note|| (tr.ok?'All cogs on track. Send the cart!':'Tap arrows. Get every cog, then reach the flag.');
 if(side)para(msg,L,cy+10,S,14,tr.ok||d.note?col:cream,18);
 else text(msg,mid,cy,14,tr.ok||d.note?col:cream,'center',700,S);
 const detail=progress.iron.best[d.id]?'Personal best  ·  '+progress.iron.best[d.id]+' turns':tr.loop?'Loop ahead. Try another switch.':tr.ok?'All signals green': 'The lit rails show your route.';
 if(!side&&row-cy>50)text(detail,mid,cy+28,13,dim,'center',600,S);
 if(side&&row>y+163)text(detail,mid,row-21,13,dim,'center',700,S);
 const tw=(S-14)/3;
 ['Undo','Reset','Hint'].forEach((name,i)=>{
  const disabled=d.run||i!==2&&!d.history.length;
  button(L+(tw+7)*i,row,tw,side?38:42,name,()=>pointMove(name.toLowerCase()),disabled?'off':i===2?'sea':'subtle')
 });
 button(L,bottom,S,side?42:48,d.run?'Skip ride':'Send cart',sendCart,tr.ok&&!d.run?'gold':'subtle')
}
;
