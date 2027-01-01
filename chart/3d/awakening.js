
// ── finale-land.js ──
'use strict';
// The Awakening. Basalt terraces and chain viaducts are built on the same
// grid as the collision mask. The seals are animated independently of the sky.
const vaultArtwork=(()=>{
 const {sin,cos,PI,sqrt,abs,floor,round,min,max,pow}=Math,TAU=PI*2;
 const ink='#0d1026',indigo='#211e39',onyx='#191931',plum='#352745',shade='#343357',dusk='#62548a',slate='#50517a',
  pale='#abb7d2',ice='#d6eeff',ivory='#fff5df',white='#fffef5',violet='#8d70c5',
  bronze='#6f3940',amber='#aa5d40',brass='#dc9349',gold='#ffcb65',butter='#ffef9a',
  blue='#152958',bay='#205080',pool='#197da1',aqua='#34d5e2',mint='#87ffeb',foam='#dcffed',
  berry='#923965',rose='#e25365',blush='#ffa2ba',peach='#ffbea2',petal='#ffe2dc';
 const seals={reef:['#38c8ff','#9df9ff','#1c659f'],crater:['#ff6457','#ffcf78','#a82a45'],hollow:['#54f5a5','#daff95','#158679']};
 function canvas(W,H,seed,X){
  const w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),rng=prng(seed),n=m=>floor(m*rng());
  const im=c.createImageData(w,h),pix=new Uint32Array(im.data.buffer),rgba=new Uint8Array(4),value=new Uint32Array(rgba.buffer),palette=Object.create(null);
  const solid=new Set(),blocked=new Set(),lights=[],stars=[],falls=[],torches=[],relics=[];
  function paint(hex){
   if(typeof hex==='number')return hex;
   if(!palette[hex]){
    const k=parseInt(hex.slice(1),16);
    rgba[0]=k>>16;rgba[1]=k>>8;rgba[2]=k;rgba[3]=255;palette[hex]=value[0]
   }
   return palette[hex]
  }
  function tint(a,b,p){
   const q=1-p;
   return (0xff000000|((a&255)*q+(b&255)*p)|(((a>>8&255)*q+(b>>8&255)*p)<<8)|(((a>>16&255)*q+(b>>16&255)*p)<<16))>>>0
  }
  function mix(a,b,p){return tint(paint(a),paint(b),p)}
  function r(x,y,a,b,k){
   const l=max(0,round(x)),u=min(w,round(x+a)),v=max(0,round(y)),d=min(h,round(y+b));
   if(l>=u||v>=d)return;
   const col=paint(k);for(let j=v;j<d;j++)pix.fill(col,j*w+l,j*w+u)
  }
  function rect(x,y,a,b,k,o=ink){r(x-1,y-1,a+2,b+2,o);r(x,y,a,b,k)}
  function disk(x,y,a,b,k){
   b=round(b);
   for(let j=-b;j<=b;j++){const z=round(a*sqrt(1-(j/(b+.35))**2));r(x-z,y+j,z*2+1,1,k)}
  }
  function line(x,y,u,v,k,d=1){
   const m=max(abs(x-u),abs(y-v),1);
   for(let j=0;j<=m;j++)r(x+(u-x)*j/m,y+(v-y)*j/m,d,d,k)
  }
  function arc(x,y,a,b,k,d=1,lo=0,hi=TAU){
   const m=max(12,round(max(a,b)*(hi-lo)*1.25));
   for(let j=0;j<=m;j++){const v=lo+(hi-lo)*j/m;r(x+a*cos(v),y+b*sin(v),d,d,k)}
  }
  function gradient(y0,y1,list){
   for(let y=y0;y<y1;y++){
    const k=(y-y0)/(y1-y0)*(list.length-1),i=floor(k);
    r(0,y,w,1,mix(list[i],list[i+1],k-i))
   }
  }
  function glow(x,y,size,k){lights.push([x,y,size,k])}
  function glint(x,y,a,k){
   r(x,y-a,1,a*2+1,k);r(x-a,y,2*a+1,1,k);if(a>3)r(x-1,y-1,3,3,white)
  }
  function gem(x,y,a,b,k){
   for(let j=-b;j<=b;j++){
    const z=round(a*(1-abs(j)/(b+.2)));
    r(x-z-2,y+j,z*2+5,1,ink);r(x-z-1,y+j,2*z+3,1,gold);
    r(x-z,y+j,2*z+1,1,k);r(x-z,y+j,z,1,j<0?white:mint)
   }
  }
  function bowl(x,y,a,b,k){
   for(let [i,p] of [[3,ink],[2,brass],[1,butter],[0,amber],[-1,indigo],[-2,k]])disk(x,y,a+i,b+i,p)
  }
  function tiles(a,b,u,v,on=true){
   for(let x=a;x<=u;x++)for(let y=b;y<=v;y++){
    const k=x+','+y;if(on)solid.add(k);else solid.delete(k)
   }
  }
  function wall(x,y,a,b){tiles(floor(x/16),floor(y/16),floor((x+a-1)/16),floor((y+b-1)/16),false)}
  function lightBeam(x,y,u,v,a,b,k,alpha){
   const m=paint(k),dx=u-x,dy=v-y;
   const side=abs(dx)>abs(dy),extent=round(side?abs(dx):abs(dy));
   for(let j=0;j<extent;j++){
    const z=j/extent,d=round(a+(b-a)*z),s=round(x+z*dx),t=round(y+z*dy);
    const strength=alpha*(1-z);
    for(let i=-d;i<=d;i++){
     const p=side?s:s+i,q=side?t+i:t;
     if(p<0||p>=w||q<0||q>=h)continue;
     const index=q*w+p;pix[index]=tint(pix[index],m,strength)
    }
   }
  }
  function sky(sun,radius,inner=false){
   const h1=inner?202:525;
   gradient(0,h1,inner?['#111736','#2b245d','#904e99','#ffc399','#fef0a4']:['#18224d','#443d88','#aa69b1','#fc9298','#ffd484','#ffe6be','#ecbbca','#ba88bd']);
   if(!inner)gradient(h1,h,['#b68ac1','#8262a8','#564c8c','#34315e']);
   // Curtains of green and violet light fade towards the zenith.
   for(let j=0;j<3;j++)for(let x=0;x<w;x++){
    const u=(x-X)/X,b=floor(sun*.68+23*j-30*abs(u)+29*sin(u*6+j*.9)+14*sin(x*.031+j));
    const depth=round(38+n(47)+36*sin(u*3)**2);
    const col=paint([mint,aqua,blush][j]);
    for(let y=max(0,b-depth);y<=b;y++){
     const k=(y-b+depth)/depth;
     pix[y*w+x]=tint(pix[y*w+x],col,.5*k*k*(.15+.85*abs(u))*(.75+.25*sin(.1*x+j)))
    }
   }
   for(let j=0;j<w*1.1;j++){
    const x=n(w),y=n(sun*1.22);
    if(!n(22)){glint(x,y,2+n(3),n(3)?ivory:mint);stars.push([x,y,n(2200)])}
    else r(x,y,1+n(2),1,n(2)?ice:peach)
   }
   for(let j=0;j<48;j++){
    const a=j*TAU/48+.03*rng(),len=w*(.39+.17*rng());
    lightBeam(X,sun,X+cos(a)*len,sun+sin(a)*len,1,7+n(22),j%3?butter:peach,.37)
   }
   for(let y=0;y<min(h,sun+radius*3);y++)for(let x=max(0,X-radius*3);x<min(w,X+radius*3);x++){
    const d=sqrt((x-X)**2+(y-sun)**2);
    if(d<3*radius)pix[y*w+x]=mix(pix[y*w+x],gold,.8*(1-d/(3*radius))**2)
   }
   disk(X,sun,radius+2,radius+2,peach);disk(X,sun,radius,radius,butter);
   disk(X,sun,radius-4,radius-4,white);
   for(let j=0;j<4;j++)arc(X,sun,radius+[7,11,23,42][j],radius+[7,11,23,42][j],j%2?butter:gold);
   for(let k=0;k<64;k++){
    const a=k*PI/32,dx=cos(a),dy=sin(a),s=radius+13;
    line(X+s*dx,sun+s*dy,X+dx*(s+(k%4?7:21)),sun+dy*(s+(k%4?7:21)),ivory);
    if(!(k%8))glint(X+dx*(radius+42),sun+dy*(radius+42),7,butter)
   }
   for(let j=0;j<24;j++){
    const x=n(w),y=sun+n(108);
    r(x,y,8+n(81),1,j%3?petal:butter);
    r(x+18,y+4,6+n(23),2,peach)
   }
  }
  function cloud(x,y,a,b,k){
   const p=[
    ['#a65a92','#ef8b99','#ffb595','#ffe3ae','#fff5c1'],
    ['#735c9f','#ad7db7','#e79fc9','#ffded8','#fff8df'],
    ['#504587','#7264ac','#8f8bcb','#d9d7f4','#ffe7e7'],
    ['#2b2c5b','#414483','#625d9a','#a4a2cb','#eed0da']
   ][k];
   const peaks=[];
   for(let j=0;j<14;j++){
    const z=2*rng()-1,f=.4+.6*(1-z*z),h=(.47+rng()*.58)*f;
    peaks.push([x+z*a*.82,y-b*h*.56,(a*.1+rng()*a*.22),b*h*.77])
   }
   disk(x,y,a,b*.49,p[1]);
   for(let [u,v,e,h] of peaks){
    disk(u,v,e,h,p[4]);disk(u,v+2,e,h,p[3]);disk(u,v+h*.24+2,e,h*.91,p[2]);disk(u+e*.16,v+h*.53+3,e*.95,h*.84,p[1])
   }
   for(let j=0;j<29;j++){
    const u=x+(rng()-.5)*a*1.82,v=y+(.56-rng())*b*.75;
    r(u,v,1+n(a*.31),1+n(2),p[1+n(3)])
   }
   for(let j=0;j<8;j++){
    const u=x-a+rng()*a*1.52,v=y+b*.55+n(16);
    r(u,v,11+n(a*.58),1,p[2+n(2)])
   }
  }
  function cascade(x,y,a,b){
   for(let j=0;j<b;j++){
    const q=max(1,round(a*(1-.87*(j/b)**2))),l=x+round((a-q)/2);
    for(let z=0;z<q;z++){
     const idx=(y+j)*w+l+z;
     if(z+l>=w||z+l<0||idx>=pix.length)continue;
     const k=sin(z*.52+x)+sin(z*.19+j*.018);
     pix[idx]=mix(pix[idx],k>1.1?white:k<-.1?aqua:ice,.89*(1-j/b)**.7)
    }
   }
   falls.push([x,y,a,b])
  }
  function farFort(x,y,a,s=1){
   const stone=s===1?shade:'#6b4b80',edge=s===1?dusk:'#995b88';
   for(let i=-a;i<=a;i+=3){
    const l=round((1-abs(i/a))**.62*(a*.54+n(a*.46)));
    r(x+i,y,3,l,stone);if(!n(3))r(x+i,y+1,1,l*.71,edge)
   }
   for(let j=-3;j<=3;j++){
    const h=round((4-abs(j))*a*.35+n(a*.4)),u=round(x+j*a/4),b=round(a/5);
    rect(u-b*.5,y-h,b,h,stone,edge);
    for(let k=0;k<18;k++){
     const d=round(b*(1-k/18)*.58);
     r(u-d,y-h-k,d*2+1,1,edge);r(u,y-h-k,d+1,1,stone)
    }
    r(u,y-h-27,1,12,gold);
    for(let k=0;k<h-10;k+=8)if(n(3))r(u-2,y-h+5+k,2,3,peach)
   }
   r(x-a,y-2,a*2,4,edge);r(x-a,y-3,a*2,1,gold)
  }
  function backdrop(){
   sky(139,57);
   for(let [x,y,a] of [[23,168,31],[233,202,48],[402,206,23],[773,179,31],[916,206,38],[1111,181,52]])farFort(x,y,a,0);
   for(let k=0;k<7;k++){
    const base=[265,423,651,895,1110,1350,1560][k];
    for(let j=0;j<2;j++)for(let x=-32;x<w+67;x+=55+n(103)){
     const y=base+j*77+n(39)+38*sin(.017*x+k);
     cloud(x,y,82+n(86),35+n(45),min(k,3))
    }
   }
   for(let [x,y,a] of [[1270,185,33],[1450,216,41],[1816,188,68],[2060,215,50],[1630,760,58],[2030,929,54],[1310,1255,50],[441,1130,62],[58,1145,49],[1470,1520,42]]){
    farFort(x,y,a,y<240?0:1);cascade(x-9,y+2,17,140+n(55))
   }
   for(let x=0;x<w;x+=20+n(63)){
    const y=331+n(394),a=7+n(34);
    r(x,y,a,1,'#ffd6df');r(x+9,y+3,a*.41,1,peach)
   }
   for(let [x,y,a] of [[84,351,47],[270,326,44],[865,270,26],[1045,328,54],[53,830,34],[1126,830,41]]){
    farFort(x,y,a);cascade(x-16,y+2,15,96+n(70));
    if(a>43)cascade(x+14,y+2,21,105+n(81))
   }
   for(let j=0;j<9;j++){
    const x=n(w),y=n(152),a=22+n(64);
    lightBeam(x,y,x+a,y-a*.36,2,0,ice,.8);glint(x,y,3,white)
   }
  }
  function trim(x,y,a,b=7){
   rect(x,y,a,b,bronze);r(x,y,a,round(b*.57),brass);r(x,y,a,1,butter);r(x+1,y+b-2,a-2,1,amber);
   for(let j=2;j<a-2;j+=10){r(x+j,y+1,3,3,amber);r(x+j,y+1,2,2,gold)}
  }
  function obelisk(x,y,a,b){
   const z=x-a*.5;
   rect(z,y-b,a,b,indigo);r(z+1,y-b,a*.44,b,slate);r(z+3,y-b,a*.24,b,shade);
   r(z+1,y-b,1,b,brass);r(z+a-2,y-b,1,b,amber);
   trim(z-3,y-b-1,a+6,7);trim(z-4,y-9,a+8,8);
   for(let i=0;i<a;i++){
    const d=round((a-i)*.53);
    r(x-d-1,y-b-i,2*d+3,1,ink);r(x-d,y-b-i,d+1,1,brass);r(x,y-b-i,d,1,bronze)
   }
   gem(x,y-b-a,3,6,butter)
  }
  function chain(x,y,u,v,sag=0,large=false){
   const l=Math.hypot(u-x,v-y),step=large?18:10,N=max(2,round(l/step));
   const pt=f=>[x+(u-x)*f,y+(v-y)*f+sin(PI*f)*sag];
   for(let j=0;j<N;j++){
    const [a,b]=pt((j+.5)/N),[i,k]=pt(j/N),[m,z]=pt((j+1)/N),g=Math.atan2(z-k,m-i),dx=cos(g),dy=sin(g);
    const A=Math.hypot(m-i,z-k)*.65,B=j%2?(large?3:2):(large?7:4);
    const ring=(da,db,col)=>{
     for(let p=0;p<52;p++){
      const I=cos(p*TAU/52)*(A+da),J=sin(p*TAU/52)*(B+db);
      r(a+dx*I-dy*J-1,b+dy*I+dx*J-1,2,2,col)
     }
    };
    ring(2,2,ink);ring(1,1,indigo);ring(0,0,j%2?amber:brass);ring(-1,-1,bronze);
    if(large)ring(-2,-2,ink);
    r(a+B*dy-2,b-B*dx-1,4,1,gold)
   }
  }
  let paving;
  function flag(x,y,path=false){
   const p=path?['#3c456b','#3c4164','#404a72','#585b87']:(paving||['#24263f','#292b47','#2e2d4d','#434363']);
   r(x,y,16,16,onyx);r(x+1,y+1,15,15,p[n(3)]);
   r(x+1,y+1,14,1,p[3]);r(x+1,y+2,1,11,p[3]);r(x+2+n(8),y+3+n(10),1+n(5),1,p[1]);
   if(!n(11))for(let j=0;j<4;j++)r(x+11-j*2,y+15-j*2,3,1,shade)
  }
  function island(a,b,u,v,d=3,fang=true){
   const cx=(a+u+1)*8,w=(u-a+1)*16,off=x=>max(0,d-min(x-a,u-x));
   const inside=(x,y)=>x>=a&&x<=u&&y>=b+off(x)&&y<=v-off(x);
   for(let x=a;x<=u;x++){
    const y=(v+1-off(x))*16,k=x*16,p=abs(k+8-cx)/(w/2),z=round(23+(1-p)**.64*(fang?61:19))+n(22);
    r(k,y,16,z,ink);r(k+1,y,6,z,shade);r(k+2,y,3,z,indigo);r(k+8,y,7,z,onyx);
    for(let l=0;l<20;l++){
     const q=round(8*(1-l/20));
     r(k+8-q,y+z+l,2*q+1,1,ink);r(k+8-q,y+z+l,q,1,indigo)
    }
    for(let l=0;l<3;l++)r(k+3+l*4,y+8,2,7,n(4)?amber:butter);
    if(fang&&!n(4)){
     r(k+8,y+z-4,1,23,gold);gem(k+8,y+z+22,3,8,mint)
    }
   }
   for(let x=a;x<=u;x++)for(let y=b;y<=v;y++)if(inside(x,y)){
    const X=x*16,Y=y*16;flag(X,Y);solid.add(x+','+y);
    if(!inside(x,y-1))trim(X,Y,16,5);
    if(!inside(x,y+1)){trim(X,Y+10,16,7);r(X,Y+17,16,2,ink);r(X,Y+19,16,1,brass)}
    if(!inside(x-1,y)||!inside(x+1,y)){
     const z=inside(x-1,y)?X+12:X;
     r(z,Y,4,16,bronze);r(z+1,Y,2,16,gold);r(z+1,Y+3,2,4,butter)
    }
   }
  }
  function walk(a,b,u,v){
   const side=u-a>v-b;
   for(let x=a;x<=u;x++)for(let y=b;y<=v;y++)if(solid.has(x+','+y)){
    flag(x*16,y*16,true);
    if(side&&(y===b||y===v))r(x*16,y*16+(y===b?0:14),16,2,brass);
    if(!side&&(x===a||x===u))r(x*16+(x===a?0:14),y*16,2,16,brass)
   }
  }
  function span(x,y,a,up=false){
   tiles(x,y,x+(up?2:a-1),y+(up?a-1:2));
   const X=16*x,Y=16*y,l=a*16,p=(u,v,w,h,col)=>up?r(X+v,Y+u,h,w,col):r(X+u,Y+v,w,h,col);
   p(0,0,l,48,ink);
   for(let i=0;i<l;i+=8){
    p(i,2,7,44,shade);p(i,3,7,42,slate);p(i,9,7,30,shade);p(i,12,1,24,dusk);
    p(i,9,7,2,brass);p(i,37,7,2,brass);
    if(i%16===0){p(i+2,5,2,2,mint);p(i+2,41,2,2,mint)}
   }
   for(let j of [-4,46]){
    p(0,j,l,6,ink);p(0,j+1,l,3,amber);p(0,j+1,l,1,gold);
    for(let i=6;i<l;i+=16){
     p(i-4,j-3,8,11,ink);p(i-3,j-2,6,8,brass);p(i-2,j-1,2,5,butter)
    }
   }
  }
  function steps(x,y,a,b){
   rect(x-a,y,2*a,b,indigo);
   for(let i=0;i<b;i+=5){
    r(x-a,y+i,2*a,4,shade);r(x-a,y+i,2*a,1,dusk);r(x-a+3,y+i,a*.6,1,pale)
   }
   for(let d of [-1,1]){rect(x+a*d-3,y-2,6,b+4,bronze);r(x+a*d-1,y-1,2,b+1,gold)}
  }
  function torch(x,y,b=21,k=gold){
   wall(x-5,y-5,10,6);disk(x,y,12,4,ink);rect(x-6,y-b,12,b,indigo);
   r(x-5,y-b,4,b,slate);trim(x-9,y-6,19,6);trim(x-8,y-b,17,6);
   bowl(x,y-b-3,9,4,amber);torches.push([x,y-b-5,k]);glow(x,y-b-13,40,k+'87')
  }
  function starSeal(x,y,a,b,k){
   bowl(x,y,a,b,indigo);arc(x,y,a-4,b-3,k);arc(x,y,a-8,b-6,amber);
   for(let i=0;i<64;i++){
    const t=TAU*i/64,u=cos(t),v=sin(t)*b/a,z=i%4?a-10:a-15;
    line(x+u*(a-6),y+v*(a-6),x+u*z,y+v*z,i%4?amber:gold);
    if(i%4===0){
     const l=(a-16)*(i%8?.65:1);
     for(let j=-7;j<=7;j++)line(x+l*u,y+l*v,x+u*13+v*j,y+v*13-u*j,j<0?k:amber);
     const q=t+PI/4;
     if(i%8===0)line(x+u*l,y+v*l,x+cos(q)*l,y+sin(q)*l*b/a,brass)
    }
   }
   bowl(x,y,round(a*.26),round(b*.26),blue);gem(x,y,7,10,k)
  }
  function wing(x,y,s,a,b,pair=true){
   for(let j=0;j<5;j++){
    const dx=a*(1-j*.12),dy=b*(1-j*.25);
    for(let i=0;i<=dx;i++){
     const f=i/dx,v=y+j*b*.13-dy*pow(f,1.7),d=max(0,round((.2-f*f*.2)*b));
     const u=x+i*s;
     r(u,v-1,1,d+2,ink);r(u,v,1,d,amber);r(u,v,1,d*.67,brass);r(u,v,1,d*.4,gold);
     r(u,v,1,1,butter)
    }
   }
   if(pair)wing(x,y,-s,a,b,false)
  }
  // Bridge corners need open rails where one run meets another.
  function joint(a,b){
   const x=a*16+24,y=b*16+24;
   disk(x,y,30,30,ink);disk(x,y,29,29,brass);disk(x,y,27,27,shade);
   for(let i=0;i<8;i++){
    const q=i*PI/4;
    line(x,y,x+23*cos(q),y+23*sin(q),slate,2);disk(x+23*cos(q),y+23*sin(q),1,1,gold)
   }
   arc(x,y,19,19,indigo);arc(x,y,16,16,brass);gem(x,y,4,8,mint)
  }
  // A moored post boat below the archipelago. Its sail carries four stars.
  function skiff(x,y){
   chain(x-78,y-9,x-135,y-117,21);
   chain(x+82,y-12,x+182,y-125,32);
   rect(x-3,y-131,7,134,bronze);r(x-1,y-130,2,132,gold);
   for(let j=0;j<24;j++){
    r(x+4,y-132+j,39-abs(12-j),1,j<4||j>20?gold:berry);
    if(j<18)r(x+11+j,y-132+j,2,1,gold)
   }
   for(let d of [-1,1]){
    for(let j=0;j<83;j++){
     const f=j/82,L=round(53*(.13+.87*f)+10*sin(PI*f));
     const a=d===1?x+5:x-5-L,b=y-109+j;
     r(a-1,b,L+2,1,ink);r(a,b,L,1,d===1?gold:petal);
     r(a+3,b,L-6,1,d===1?rose:ivory);
     r(a+4,b,round(L*.33),1,d===1?berry:peach)
    }
    for(let j=0;j<2;j++)glint(x+d*(17+j*16),y-49-j*7,6,d===1?butter:rose);
    wing(x+d*51,y-8,d,39,26,false)
   }
   for(let i=0;i<28;i++){
    const a=round(74-38*(i/27)**1.6);
    r(x-a-1,y-15+i,2*a+3,1,ink);r(x-a,y-15+i,2*a+1,1,i%8?bronze:amber);
    if(i<5)r(x-a,y-15+i,2*a+1,1,gold)
   }
   for(let i=-4;i<=4;i++){bowl(x+i*13,y-3,3,3,mint);r(x+i*13-1,y+4,2,5,brass)}
   trim(x-26,y+11,52,4);gem(x,y+16,4,10,aqua);
   for(let i=0;i<7;i++)r(x-48+n(16),y+22+n(18),50+n(32),1,ice)
  }
  function orrery(tx,ty){
   const x=tx*16+8,y=ty*16+14;
   tiles(tx-3,ty-2,tx+3,ty,false);
   for(let d of [-1,1]){
    obelisk(x+d*45,y-4,16,47);
    chain(x+d*45,y-48,x+d*18,y-23,11)
   }
   bowl(x,y-4,44,10,indigo);bowl(x,y-12,32,8,bay);
   for(let i=-1;i<=1;i++)gem(x+15*i,y-22,6,11,gold);
   const v=y-72;
   for(let a=43;a>1;a--)disk(x,v,a,a,mix(indigo,bay,1-a/43));
   for(let j=0;j<36;j++)glint(x-24+n(48),v-25+n(49),n(3),ice);
   for(let d of [-1,1])for(let j=0;j<380;j++){
    const t=TAU*j/380;
    const a=x+50*cos(t),b=v+26*sin(t)+d*32*cos(t);
    r(a-2,b-2,4,4,bronze);r(a-1,b-1,3,3,d<0?gold:butter)
   }
   disk(x,v,11,11,brass);disk(x,v,10,10,gold);disk(x-2,v-2,8,8,ivory);
   arc(x,v,48,48,gold,2);
   for(let [a,b,hue] of [[36,32,blush],[-42,-24,aqua],[0,-48,gold]]){
    bowl(x+a,v+b,6,6,hue);glint(x+a-2,v+b-3,2,white)
   }
   glow(x,v,83,'#ffe09877')
  }
  function whirlpool(x,y,a){
   for(let i=a;i>0;i--)disk(x,y,i,round(i*.57),mix(bay,ink,1-i/a));
   for(let j=0;j<6;j++)for(let i=0;i<480;i++){
    const s=i/480,t=j*TAU/6+s*6,radius=8+s*a*.9;
    const u=x+radius*cos(t),v=y+radius*.57*sin(t);
    r(u,v,2,2,j%2?pool:bay);
    if(!n(3))r(u,v,1+n(4),1,n(5)?aqua:white)
   }
   for(let j=0;j<110;j++){
    const t=rng()*TAU,ra=a*(1.08+.25*rng());
    r(x+ra*cos(t),y+ra*.57*sin(t),n(7)+1,1,n(3)?pool:aqua)
   }
  }
  // Each district has its own glazed paving. A strip of brass picks out the
  // continuous path, leaving the inner courts and side balconies to explore.
  function district(theme){
   paving={
    jade:['#163948','#1b4552','#204854','#2a6771'],
    wine:['#3c2848','#4a3051','#523352','#805171'],
    dusk:['#2b2457','#32285e','#3a336a','#67588c'],
    sea:['#152e55','#193769','#19395e','#305d91']
   }[theme]
  }
  function garden(tx,ty,coral=false){
   const x=tx*16+8,y=ty*16+11;
   const pal=coral?['#542558','#9c3767','#d94c6d','#ff986e','#ffe29e']:['#183556','#19615e','#1c9981','#57d897','#deffbc'];
   tiles(tx-1,ty-2,tx+1,ty,false);
   bowl(x,y-3,20,6,indigo);bowl(x,y-8,17,5,pal[0]);
   for(let i=-1;i<2;i++){
    line(x,y-9,x+i*14,y-31,bronze,5);
    line(x,y-10,x+i*14,y-32,brass,2)
   }
   for(let [dx,dy,d] of [[0,36,19],[11,26,15],[-11,25,15],[-5,44,14],[4,31,14]]){
    const a=x+dx+n(5)-2,b=y-dy-n(4);
    disk(a,b,d,d-3,ink);
    for(let i=0;i<4;i++)disk(a-i,b-i*2,d-1-i,d-4-i*2,pal[i]);
    for(let i=0;i<43;i++){
     const u=n(d*2-4)-d+2,v=n(d*2-4)-d+2;
     if(u*u+v*v<d*d*.68)r(a+u,b+v,1+n(3),2,pal[min(4,max(0,2-round(v/5)+n(2)))])
    }
   }
   for(let i=0;i<12;i++)r(x-21+n(40),y-6+n(8),2,1,pal[3])
  }
  function poolCourt(a,b,u,v){
   const x=(a+u+1)*8,y=(b+v+1)*8,w=(u-a+1)*8-4,h=(v-b+1)*8-4;
   tiles(a,b,u,v,false);
   for(let [d,p] of [[3,ink],[2,gold],[1,amber],[-1,indigo],[-3,bay],[-5,pool],[-7,blue]]){
    disk(x,y,w+d,h+d,p)
   }
   for(let j=0;j<230;j++){
    const t=n(1024)*TAU/1024,q=sqrt(rng())*.82;
    r(x+w*q*cos(t),y+h*q*sin(t),2+n(6),1,n(5)?bay:aqua)
   }
   for(let j=-1;j<=1;j++){
    const u=x+j*w*.5,v=y+j*h*.17;
    disk(u,v,8,4,'#208a7d');disk(u-2,v-1,6,2,'#5cd399');
    if(j!==0)for(let i=-2;i<=2;i++){
     line(u,v,u+i*3,v-7+abs(i)*2,i%2?blush:petal,2);r(u,v-4,2,3,butter)
    }
   }
   arc(x,y,w-9,h-9,aqua,1,PI,PI*1.54);glow(x,y,w,'#51cbff44')
  }
  function geode(tx,ty,k=mint){
   const x=tx*16+8,y=ty*16+9;
   tiles(tx-1,ty-1,tx+1,ty,false);
   bowl(x,y-1,18,6,ink);
   for(let j of [-1,1,0]){
    const d=j?10+n(6):24;
    gem(x+j*11,y-d,6,d,k);
    glint(x+j*11-2,y-d-4,3,white)
   }
   glow(x,y-23,44,k+'66')
  }
  function belfry(tx,ty,k=gold){
   const x=tx*16+8,y=ty*16+11;
   tiles(tx-1,ty-4,tx+1,ty,false);
   if(k===mint){
    // A glass hourglass in place of the citadel's stone houses.
    for(let d of [-1,1])obelisk(x+d*15,y,12,55);
    for(let j=0;j<51;j++){
     const a=round(abs(25-j)*.5),v=y-61+j;
     r(x-a-1,v,a*2+3,1,indigo);r(x-a,v,a*2+1,1,ice);
     if(a>1)r(x-a+1,v,a*2-1,1,j>9&&j<24||j>40?gold:pool)
    }
    trim(x-20,y-66,41,5);trim(x-20,y-11,41,6);
    for(let j=0;j<4;j++)r(x,y-34+4*j,1,2,butter);
    gem(x,y-72,6,10,aqua);glow(x,y-38,37,'#6cdcf74d');
    return
   }
   for(let d of [-1,1])obelisk(x+d*15,y,13,45);
   rect(x-13,y-53,26,53,ink);
   for(let j=-1;j<=1;j++)r(x+j*8-2,y-45,5,32,j===0?k:brass);
   for(let j=0;j<4;j++)trim(x-15,y-48+j*12,31,4);
   trim(x-23,y-57,47,6);
   const dome=tx%3===1;
   for(let j=0;j<=36;j++){
    const a=dome?round(20*sqrt(1-(j/36)**2)):round(22*(1-j/36)**1.4);
    r(x-a-1,y-58-j,a*2+3,1,ink);
    r(x-a,y-58-j,a*2+1,1,dome?bay:shade);r(x-a,y-58-j,a,1,dome?pool:slate);
    if(j%10===0)r(x-a,y-58-j,a*2+1,1,brass);
    r(x-a,y-58-j,2,1,gold)
   }
   gem(x,y-92,4,8,k);glow(x,y-92,24,k+'77')
  }
  // The interactable tile is the step below the plinth. All five silhouettes
  // share the same footprint.
  function relic(tx,ty,id){
   const x=tx*16+8,y=ty*16-3,k=[gold,mint,blush,aqua,peach][id];
   tiles(tx-2,ty-5,tx+2,ty-1,false);
   bowl(x,y-6,45,11,indigo);bowl(x,y-11,39,8,bay);
   for(let d of [-1,1])obelisk(x+35*d,y-7,13,42);
   const v=y-50;
   relics.push([x,v,id]);
   if(id===0){
    // Ferry bell with a red cord.
    for(let d of [-1,1]){
     trim(x+d*29-4,y-81,9,74);
     chain(x+d*28,y-74,x+17*d,y-30,10)
    }
    trim(x-39,y-86,79,8);
    for(let i=0;i<42;i++){
     const a=round(12+11*(i/41)**4);
     r(x-a-1,y-75+i,2*a+3,1,ink);r(x-a,y-75+i,2*a+1,1,amber);
     r(x-a,y-75+i,a*1.48,1,brass);r(x-a,y-75+i,a*.62,1,gold);r(x-a+3,y-75+i,2,1,butter)
    }
    trim(x-16,y-67,33,4);trim(x-26,y-37,53,6);
    disk(x,y-31,25,5,ink);disk(x,y-30,5,5,gold);
    line(x,y-28,x-5,y-17,rose,3);gem(x,y-48,6,9,berry)
   }else if(id===4){
    for(let d of [-1,1]){
     chain(x+d*39,y-55,x+d*30,y-36,3,true);
     for(const [radius,col] of [[6,ink],[5,amber],[4,brass],[2,butter]]){
      for(let j=0;j<100;j++){
       const t=(j/99-.5)*PI*1.58;
       const u=x+d*(18+14*cos(t)),b=y-35+11*sin(t);
       disk(round(u),round(b),radius,radius,col)
      }
     }
    }
    for(let j=-1;j<=1;j++)glint(x+j*3,y-35+j*12,3,gold);
    wing(x,v-9,1,29,23);glint(x,y-35,6,white);glow(x,y-35,20,'#ffe28a93')
   }else{
    bowl(x,v,33,33,indigo);bowl(x,v,28,28,blue);
    arc(x,v,24,24,k);
    if(id===1){
     for(let j=0;j<12;j++)disk(x+21*cos(j*PI/6),v+21*sin(j*PI/6),2,2,gold);
     line(x,v,x+14,v-13,mint,3);line(x,v,x-10,v-7,white,3);gem(x,v,4,5,aqua);
     for(let d of [-1,1])chain(x+29*d,v-6,x+33*d,y-11,8)
    }else if(id===2){
     for(let j=0;j<40;j++){
      const t=j*.67,q=n(21);r(x+q*cos(t),v+q*sin(t),1,1,ice)
     }
     const stars=[[-17,-5],[-9,-13],[3,5],[11,-11],[17,12],[-1,16],[-17,-5]];
     for(let j=1;j<stars.length;j++){
      const [a,b]=stars[j-1],[u,d]=stars[j];
      line(x+a,v+b,x+u,v+d,aqua);glint(x+a,v+b,3,butter)
     }
    }else{
     for(let a=21;a>0;a--)disk(x,v,a,a,mix(pool,mint,(21-a)/21));
     for(let j=-1;j<=1;j++)arc(x,v+3*j,26,8,j?ivory:brass,1);
     gem(x,v,8,14,bay);glint(x-8,v-12,5,white)
    }
   }
   steps(x,y-8,17,12);glow(x,v,61,k+'51')
  }
  function finish(){
   c.putImageData(im,0,0);
   for(const q of lights)starHalo(c,...q);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!solid.has(x+','+y))blocked.add(x+','+y);
   return {cv,W,H,decor:[],surf:[],blocked,stars,falls,torches,relics}
  }
  return {w,h,X,r,n,rect,disk,line,arc,gradient,glow,gem,glint,bowl,wall,tiles,sky,cloud,cascade,backdrop,
   trim,obelisk,chain,flag,island,walk,span,steps,torch,starSeal,wing,finish,district,garden,poolCourt,geode,belfry,relic,skiff,joint,orrery,whirlpool}
 }
 function citadel(){
  const {w,h,X,r,n,rect,disk,line,arc,glow,gem,glint,bowl,wall,tiles,cloud,cascade,backdrop,trim,obelisk,chain,island,walk,span,steps,torch,starSeal,wing,finish,district,garden,poolCourt,belfry,relic,skiff,joint,orrery}=canvas(133,101,38273,584);
  backdrop();
  for(let s of [-1,1]){
   // Suspend the older quarters of the citadel beneath the two outer wings.
   for(let j=0;j<8;j++){
    const x=X+s*(102+j*23),y=286+n(76),b=66+n(117);
    rect(x-11,y,22,max(1,357-y),onyx);r(x-8,y,4,max(0,358-y),shade);
    obelisk(x,y,26,b);rect(x-10,y-b+11,21,b-15,ink);
    for(let q=0;q<2;q++)for(let i=0;i<b-32;i+=9)r(x+9*q-6,y-b+14+i,4,5,n(4)?brass:gold)
   }
   for(let j=0;j<3;j++){
    const x=X+s*(110+j*48);
    cascade(x-11,301,22,152+j*15)
   }
   chain(X+s*70,186,X+s*402,-15,87,true);
   chain(X+s*168,198,X+s*525,-35,117);
   chain(X+s*478,309,X+s*415,508,51,true);
   chain(X+s*154,302,X+s*419,529,83,true);
   chain(X+s*350,396,X+s*520,340,81,true);
   chain(X+s*445,629,X+s*294,808,62,true);
   chain(X+s*170,564,X+s*356,790,117);
   chain(X+s*275,804,X+s*540,967,17,true)
  }
  for(let [x,y,a,b] of [[252,683,24,159],[794,422,20,153],[94,654,23,130],[1041,656,33,151],[488,837,18,130],[712,836,22,148]])cascade(x,y,a,b);
  for(let [x,y,u,v] of [[87,434,760,1450],[366,698,-5,1210],[1360,517,2120,112],[792,786,1269,1258],[730,1314,1667,1231],[1361,-20,1351,523],[1737,282,1943,765],[1966,744,1512,1159],[183,1258,742,1353],[201,1310,1299,1317],[732,241,1509,393]])chain(x,y,u,v,148,true);
  for(let [x,y] of [[92,1017],[270,1050],[331,1417],[727,1358],[831,981],[935,1142],[1173,1135],[1437,714],[1607,367],[1792,1149],[2010,791]])cascade(x,y,22,233);
  skiff(1600,844);
  island(23,18,49,24,2);
  island(15,22,20,27,2,false);island(52,22,57,27,2,false);
  island(24,30,48,39,3);
  island(4,33,16,43,3);island(56,33,68,43,3);
  island(30,40,42,44,1,false);island(21,45,51,54,3);
  walk(23,21,49,23);walk(27,22,29,38);walk(43,22,45,38);
  walk(24,35,48,37);walk(35,34,37,39);walk(9,37,11,41);walk(61,37,63,41);
  walk(7,38,16,40);walk(56,38,65,40);
  walk(24,49,48,51);walk(32,41,40,43);walk(35,40,37,53);
  span(19,23,6);span(48,23,6);
  tiles(22,46,23,47,false);span(27,24,8,true);span(43,24,8,true);span(15,36,11);span(47,36,11);
  span(31,39,7,true);span(39,39,7,true);span(35,39,8,true);
  // Twelve descending steps on the lip of the landing terrace.
  steps(584,712,95,37);starSeal(584,796,75,45,gold);starSeal(584,609,45,21,aqua);
  function anchor(x,y,key){
   const [bright,tip,deep]=seals[key];
   wall(x-57,y-72,114,72);
   bowl(x,y-4,62,13,ink);bowl(x,y-10,54,11,slate);bowl(x,y-14,50,9,indigo);
   for(let s of [-1,1]){
    const u=x+s*49;
    obelisk(u,y-11,17,64);
    chain(x,y-108,u,y-82,10);
    const pts=[[0,0],[14,-6],[32,-19],[45,-37],[63,-64]];
    for(let k=0;k<pts.length-1;k++){
     const [a,b]=pts[k],[d,e]=pts[k+1];
     for(let [j,p] of [[6,ink],[5,amber],[4,gold],[3,brass],[2,shade]])line(x+s*a-j,y-19+b-j,x+s*d-j,y-19+e-j,p,2*j+1)
    }
    for(let j=0;j<22;j++){
     const z=round(j*.48),u=x+s*(65-j*.38);
     r(u-z-1,y-95+j,2*z+3,1,ink);r(u-z,y-95+j,z+1,1,gold);r(u,y-95+j,z+1,1,amber)
    }
    trim(u-9,y-51,19);gem(u,y-38,5,8,bright)
   }
   rect(x-10,y-118,20,94,indigo);r(x-8,y-114,5,86,slate);r(x+3,y-114,2,83,brass);
   trim(x-37,y-107,75,10);bowl(x,y-120,17,17,shade);arc(x,y-120,10,10,bright,2);gem(x,y-120,3,6,tip);
   bowl(x,y-66,38,38,deep);bowl(x,y-66,32,32,ink);
   for(let j=0;j<16;j++){
    const a=j*PI/8;
    disk(x+35*cos(a),y-66+35*sin(a),2,2,j%2?gold:tip)
   }
   trim(x-24,y-26,49,7);steps(x,y-11,22,18);
   for(let k=-1;k<=1;k++)gem(x+k*16,y-22,2,4,k===0?tip:bright)
  }
  anchor(168,580,'reef');anchor(584,532,'crater');anchor(1000,580,'hollow');
  function door(x,y){
   wall(x-100,y-79,200,80);
   rect(x-97,y-90,194,89,indigo);trim(x-102,y-14,205,11);
   for(let s of [-1,1]){
    for(let j=0;j<3;j++){
     const u=x+s*(98-j*14),b=82+19*j;
     obelisk(u,y-13,18,b);r(u-4,y-b,8,b-31,ink);
     for(let k=0;k<4;k++)r(u-2,y-b+10+k*12,4,7,k%2?brass:butter);
     trim(u-11,y-32,23,5)
    }
   }
   for(let j=-61;j<=61;j++){
    const a=round(57+62*sqrt(max(0,1-(j/61)**2)));
    r(x+j,y-a,1,a,ink);
    if(abs(j)<54)r(x+j,y-a+6,1,a-10,j%8===0?onyx:shade);
    if(abs(j)<44)r(x+j,y-a+17,1,a-21,j%7?indigo:slate)
   }
   for(let j of [1,-1]){
    obelisk(x+54*j,y-3,16,62);
    gem(x+j*53,y-44,4,9,aqua)
   }
   for(let a=62;a>44;a--)arc(x,y-55,a,a,[ink,gold,butter,brass,bronze,shade,slate,indigo,ink][a%9],2,PI,TAU);
   for(let j=0;j<17;j++){
    const a=PI+j*PI/16;
    gem(x+54*cos(a),y-55+54*sin(a),2,4,j%2?brass:butter)
   }
   for(let d of [-1,1])chain(x-42*d,y-68,x+42*d,y-26,8);
   bowl(x,y-53,22,22,blue);gem(x,y-53,10,17,gold);
   for(let j of [-1,1,0]){
    const u=x+65*j,v=y-(j===0?139:114);
    wing(u,v,1,j===0?52:37,j===0?22:20);
    bowl(u,v,14,14,indigo)
   }
   steps(x,y-13,38,23)
  }
  door(584,329);
  function launch(x,y){
   wall(x-34,y-55,69,59);
   for(let j of [-1,1])obelisk(x+29*j,y,12,59);
   bowl(x,y-3,44,9,slate);bowl(x,y-10,36,8,blue);bowl(x,y-59,31,31,indigo);
   wing(x,y-79,1,40,18);bowl(x,y-55,23,23,bay);
   gem(x,y-54,9,16,mint);glow(x,y-54,51,'#52dfea96');
   trim(x-23,y-23,46);steps(x,y-10,18,12)
  }
  launch(424,794);
  for(let s of [-1,1]){
   const u=584+s*166;
   wall(u-13,343,26,15);obelisk(u,354,24,92);
   const v=584+s*222;
   wall(v-11,771,23,16);obelisk(v,785,21,73);
   for(let x of [584+s*155,584+s*380]){wall(x-8,642,16,17);obelisk(x,660,19,51)}
  }
  for(let [x,y,k] of [[405,575,0],[765,575,0],[490,366,1],[678,366,1],[395,372,1],[773,372,1],[271,418,1],[848,415,1],
    [80,631,0],[1088,631,0],[217,664,1],[950,664,1],[465,614,1],[703,614,1],[537,649,0],[633,649,0],
    [462,774,1],[706,776,1],[510,853,0],[658,853,0],[788,839,1],[377,835,1]])torch(x,y,k?18:30,k?gold:aqua);
  // The three bridges out of the keep make a circuit. Even after collecting
  // the record on the eastern lookout, the upper observatory is accessible.
  district('jade');
  island(2,52,19,66,4);island(7,75,26,89,4);
  district('wine');
  island(29,58,43,65,2,false);island(31,69,49,86,4);
  district('sea');
  island(56,56,77,74,5);island(64,83,87,94,4,false);
  district('dusk');
  island(93,66,112,84,5);island(110,39,129,54,4);
  district('wine');
  island(78,27,96,44,4);island(93,12,111,22,4,false);
  // Balconies for the four outer lookouts, held above the clouds by chains.
  district('jade');island(37,91,45,97,2,false);
  district('sea');island(80,55,87,63,2,false);
  district('dusk');island(117,67,126,76,3,false);island(114,22,123,29,2,false);
  for(const lane of [
   [9,52,11,66],[5,58,17,60],[11,60,19,62],[13,61,15,66],
   [13,75,15,84],[10,82,26,84],[18,79,20,87],[24,77,26,84],
   [29,60,43,62],[35,58,37,65],[34,69,36,80],[31,76,49,78],[39,76,41,86],
   [56,68,77,70],[61,56,63,70],[68,66,70,73],[73,61,75,74],[67,60,77,62],
   [73,83,75,92],[67,87,84,89],[84,83,86,90],
   [93,77,111,79],[101,74,103,84],[107,66,109,79],[93,70,98,72],
   [110,45,129,47],[114,39,116,51],[120,46,122,54],
   [84,27,86,44],[78,36,96,38],[93,31,95,38],[93,16,111,18],[98,16,100,22]
  ])walk(...lane);
  for(const link of [
   [9,43,10,true],[13,66,10,true],[26,77,6],[35,54,5,true],[35,65,5,true],
   [43,60,14],[39,86,6,true],[49,76,16],[62,73,6,true],[61,43,14,true],
   [73,73,11,true],[77,60,4],[77,68,19],[84,78,9,true],[84,78,10],
   [107,56,12,true],[107,56,16],[120,53,14,true],[112,71,6],
   [96,36,21],[114,36,4,true],[68,36,11],[84,44,13,true],
   [93,24,5,true],[93,24,8],[98,22,5,true],[111,16,9],[117,16,7,true]
  ])span(...link);
  for(let [x,y] of [[62,76],[84,78],[107,56],[120,56],[120,71],[114,36],[93,24],[98,24],[117,16]])joint(x,y);
  orrery(102,14);
  // Orchard, lily ponds and the little landing south of the launch.
  for(let [x,y] of [[5,58],[8,56],[14,56],[17,59],[11,65],[17,65],[10,84],[18,79],[21,78],[22,86],[13,87]])garden(x,y);
  poolCourt(5,61,9,63);poolCourt(14,79,16,81);
  for(let [x,y] of [[32,60],[41,60],[33,74],[40,94],[70,87],[79,87],[81,92],[99,69],[105,82],[125,48],[88,31],[81,36]])garden(x,y,true);
  garden(96,16);garden(108,16);
  // Brass-roofed houses line the quieter streets. Towers and trees have
  // the same collision footprint as the bodies of their sprites.
  for(let [x,y] of [[24,84],[32,83],[37,84],[47,84],[47,75],[58,61],[74,67],[82,59],[66,89],[85,92],[95,76],[121,73],[113,51],[124,44],[82,33],[92,34],[122,26]])belfry(x,y);
  poolCourt(38,79,42,81);poolCourt(65,57,70,59);poolCourt(66,70,71,72);
  poolCourt(75,84,77,86);poolCourt(96,81,99,83);poolCourt(118,40,120,43);
  starSeal(584,984,30,18,rose);starSeal(1384,600,53,33,blush);
  starSeal(1624,280,46,21,gold);starSeal(1000,1096,34,23,aqua);
  starSeal(1232,1466,53,25,gold);starSeal(1912,760,36,26,violet);
  for(let [x,y] of [[7,53],[8,66],[16,75],[30,63],[42,63],[38,70],[42,70],[37,77],[43,77],[60,72],[65,73],[67,67],[71,67],[75,59],[72,84],[81,85],[99,75],[105,75],[116,46],[127,46],[81,40],[89,39],[99,20],[106,20]])torch(x*16+8,y*16+11,21,x%3?gold:mint);
  relic(40,76,0);relic(69,66,1);relic(102,74,2);
  return finish()
 }
 function vault(){
  const {r,n,rect,disk,line,arc,gradient,glow,gem,glint,bowl,wall,tiles,sky,cloud,cascade,trim,obelisk,chain,flag,island,steps,torch,starSeal,wing,finish,district,poolCourt,belfry,geode,relic,walk,span,w,h,joint,whirlpool}=canvas(87,63,84189,216);
  sky(97,62,true);
  gradient(170,h,['#7e8fbe','#385b95','#163068','#10153d','#121035']);
  for(let j=0;j<6900;j++){
   const u=n(w),v=172+n(h-172);
   if(u>163&&u<268)r(u,v,n(18)+2,1,n(4)?gold:butter);
   else r(u,v,1+n(12),1,n(4)?bay:aqua)
  }
  whirlpool(132,410,94);whirlpool(929,803,71);whirlpool(1243,478,87);
  for(let [x,y] of [[0,289],[458,233],[896,194],[1210,225],[1386,298],[916,592],[102,596],[390,877],[1209,997],[695,995]]){
   for(let j=-1;j<=1;j++)obelisk(x+j*23,y,17,150-abs(j)*47);
   cascade(x-9,y-144,19,260);glow(x,y-155,54,'#93fcff88')
  }
  for(let [x,y,u,v] of [[500,18,686,160],[838,216,1112,-38],[1210,77,1449,52],[110,508,591,348],[298,691,795,788],[764,323,1106,400],[992,478,1450,648],[1317,765,826,772],[1094,945,606,832]])chain(x,y,u,v,126,true);
  for(let s of [-1,1]){
   const x=216+s*156;
   cascade(x-10,85,24,207);
   chain(216+48*s,53,x+72*s,-24,32,true);chain(x,136,216+s*245,42,73,true);
   obelisk(x,212,23,139);obelisk(x+s*29,237,19,104);
   for(let j=0;j<3;j++)glint(x+16*s,130+j*25,5,ivory)
  }
  bowl(216,107,99,99,indigo);bowl(216,107,88,88,blue);
  for(let j=0;j<28;j++){
   const a=j*PI/14;
   line(216+cos(a)*83,107+sin(a)*83,216+cos(a)*33,107+sin(a)*33,bay,2);
   if(j%2===0)gem(216+93*cos(a),107+93*sin(a),4,6,butter)
  }
  for(let j=0;j<220;j++) {
   const a=n(185)*.1,b=n(83);
   r(216+b*cos(a),107+b*sin(a),2,1,j%2?pool:aqua)
  }
  glow(216,110,89,'#6bf5f4c2');
  island(5,12,21,20,3,false);tiles(5,12,21,12,false);
  tiles(11,20,15,22);steps(216,331,42,40);starSeal(216,262,113,64,mint);
  for(let s of [-1,1]){
   const x=216+s*121;
   torch(s===1?344:x,s===1?237:267,45,mint);torch(216+s*67,321,13,gold);
   chain(x,221,216+s*98,162,27)
  }
  for(let j=0;j<4;j++)bowl(216,203-6*j,78-j*4,9,j%2?shade:indigo);
  bowl(216,183,71,13,blue);arc(216,183,61,9,aqua);
  // Twin transepts give the Seeker a choice of two paths round the lens.
  // Both start beyond the sacred circle, leaving the exit steps untouched.
  district('sea');island(32,9,50,24,4);island(59,11,78,25,5);
  district('dusk');island(64,37,81,53,4);island(36,39,52,55,4);
  district('sea');island(5,35,22,51,4);
  district('jade');island(27,29,34,37,2,false);island(54,27,60,32,2,false);
  for(const lane of [
   [32,16,50,18],[37,12,39,24],[45,13,47,24],[59,18,78,20],[66,18,68,25],
   [64,45,81,47],[69,37,71,50],[75,41,77,49],
   [36,46,52,48],[42,46,44,55],[37,39,39,51],[46,39,48,48],
   [5,43,22,45],[6,35,8,46],[11,44,13,49],[17,35,19,46]
  ])walk(...lane);
  for(const link of [
   [20,16,14],[17,20,17,true],[21,43,17],[50,17,10],[51,45,14],
   [69,25,13,true],[46,24,16,true],[56,19,9,true],
   [30,21,6],[30,21,9,true],[17,33,11],
   [38,24,17,true]
  ])span(...link);
  for(let [x,y] of [[30,21],[17,33],[56,17]])joint(x,y);
  for(const [a,b] of [[34,14],[49,16],[63,15],[76,20],[71,50],[78,51],[50,51],[41,54],[18,43],[10,39],[8,49],[32,35],[58,31]])geode(a,b,a%3?mint:blush);
  for(const [a,b] of [[42,14],[63,22],[74,16],[66,42],[79,48],[50,45],[39,51],[7,43],[11,50]])belfry(a,b,mint);
  poolCourt(40,20,44,22);poolCourt(65,21,69,23);poolCourt(73,40,76,43);
  poolCourt(42,50,46,53);poolCourt(13,39,16,41);
  starSeal(242,734,39,21,mint);starSeal(1176,744,61,29,blush);
  starSeal(648,284,43,22,mint);starSeal(488,516,22,16,aqua);
  for(let [x,y] of [[11,42],[19,49],[34,18],[44,19],[61,19],[69,20],[70,41],[76,47],[40,47],[46,47]])torch(x*16+8,y*16+11,19,x%2?mint:blush);
  relic(67,18,3);relic(43,46,4);
  return finish()
 }
 function mark(c,x,y,k,size,lit){
  const [hi,glint,base]=seals[k],r=pencil(c);
  c.save();c.translate(x,y);c.scale(size,size);
  if(lit)starHalo(c,0,0,43,hi+'d9');
  starDisc(c,0,0,27,27,lit?base:indigo,lit?glint:hi,1.25);
  if(k==='reef'){
   for(let i=-4;i<=4;i++){
    const a=i*.29,u=18*sin(a),v=12-28*cos(a);
    skyLine(c,0,13,u,v,base,7);skyLine(c,0,12,u,v,hi,4);skyLine(c,0,12,u,v,glint,1.5);
    starDisc(c,u,v,2.8,2.8,glint)
   }
   starDisc(c,0,12,7,6,white,base,2);starDisc(c,-2,10,2,2,glint)
  }else if(k==='crater'){
   for(let j=-17;j<=17;j++){
    const u=abs(j),h=round(u<11?22-u*1.6:5+(u-11)*2.2);
    r(j,6-h,1,h,hi);r(j,6-h,1,2,glint)
   }
   r(-13,8,27,5,gold);r(-12,9,25,1,butter);
   for(let i=-1;i<=1;i++)starBurst(c,17*i,i?-14:-18,4,glint);
   starBurst(c,0,0,7,butter)
  }else{
   for(let j of [-1,1]){
    skyLine(c,0,8,11*j,-1,ivory,3);skyLine(c,0,11,9*j,16,ivory,3);
    starDisc(c,10*j,-4,8,7,hi,base);starDisc(c,7*j,-9,7,6,glint)
   }
   r(-2,-9,5,23,ivory);starDisc(c,0,-11,9,8,hi);starBurst(c,0,-11,5,white)
  }
  if(lit){
   starHalo(c,0,-6,39,hi+'43');starDisc(c,0,26,9,9,base,white,1.5);
   skyLine(c,-5,26,-1,30,white,2.7);skyLine(c,-1,30,6,22,white,2.7)
  }
  c.restore()
 }
 function ambient(c,t,m,s){
  const r=pencil(c),q=c.getTransform(),x0=-q.e/q.a-50,y0=-q.f/q.d-48;
  const x1=x0+c.canvas.width/q.a+100,y1=y0+c.canvas.height/q.d+96;
  const visible=(x,y,d=0)=>x>x0-d&&x<x1+d&&y>y0-d&&y<y1+d;
  for(let [x,y,z] of m.stars){
   if(!visible(x,y))continue;
   const a=sin(t/515+z);if(a>.45)starBurst(c,x,y,a*5,white)
  }
  for(let [x,y,a,b] of m.falls){
   if(!visible(x,y,b))continue;
   for(let j=0;j<7;j++){
    const d=(t/2410+j*.14)%1;
    const u=x+a/2+sin(j*4)*a*.43*(1-d);
    r(u,y+d*b,1,3+j%6,d<.52?'#fffbeac3':'#d0f7ff71')
   }
  }
  for(let [x,y,k] of m.torches){
   if(!visible(x,y))continue;
   for(let i=-1;i<=1;i++){
    const b=round((i===0?21:14)+3*sin(t/218+x+i*4));
    for(let j=0;j<b;j++){
     const a=round((1-j/b)*4),u=x+i*4+sin(t/198+j*.24+i)*j*.19;
     r(u-a,y-j,2*a+1,1,j>b*.46?k:k===gold?rose:pool);
     if(j<b*.5)r(u-1,y-j,2,1,white)
    }
   }
   for(let j=0;j<4;j++)r(x+5*sin(x+j+t/613),y-(j*8+t/60)%34,2,2,k)
  }
  // Three taps from the ferry, then a brighter fourth beat in reply.
  // The four lamps stay lit at rest and in reduced motion.
  for(const [x,y,id] of m.relics){
   if(!(s.echoes>id)||!visible(x,y,68))continue;
   const beat=t%3300;
   starHalo(c,x,y,66,'#65fff955');
   for(let j=0;j<4;j++){
    const age=beat-[0,430,860,1660][j],k=j===3?gold:mint;
    const u=x+(j-1.5)*12,v=y-42;
    starBurst(c,u,v,j===3?5:3,k);
    if(age>=0&&age<660){
     const f=age/660;
     c.save();c.globalAlpha=1-f;
     starBurst(c,u,v,5+f*9,white);
     starDisc(c,x,y,22+f*38,22+f*38,null,k,j===3?2:1);
     c.restore()
    }
   }
  }
  return visible
 }
 function firework(c,t,x,y,d,hue){
  const f=(t/2650+d)%1;
  if(f>.85)return;
  c.save();c.globalAlpha=min(1,(.85-f)*2);
  for(let k=0;k<18;k++){
   const a=TAU*k/18,l=(1-(1-f)**3)*(k%2?36:57);
   starBurst(c,x+l*cos(a),y+l*sin(a)+37*f*f,1.7+2*(1-f),k%3?hue:white)
  }
  c.restore()
 }
 function cityLight(c,t,s=progress.finale,m=world){
  const visible=ambient(c,t,m,s),r=pencil(c);
  for(const [x,y,k,side] of [[168,514,'reef',-1],[584,466,'crater',0],[1000,514,'hollow',1]]){
   const lit=s.seals?.includes(k);
   if(visible(x,y,60)){
    mark(c,x,y,k,1,lit);
    if(lit){
     starHalo(c,x,y,75,seals[k][0]+'2c');
     for(let j=0;j<19;j++){
      const a=t/1810+j*TAU/19;
      starBurst(c,x+43*cos(a),y+43*sin(a),1.6+sin(a*3),seals[k][1])
     }
    }
   }
   if(visible(584,207,100))mark(c,584+65*side,329-(side===0?139:114),k,.44,lit)
  }
  if(s.open){
   for(let j=-40;j<=40;j++){
    const h=round(46+47*sqrt(1-(j/40)**2));
    r(584+j,316-h,1,h,abs(j)>36?brass:abs(j)>33?gold:abs(j)>30?amber:indigo)
   }
   starHalo(c,584,271,63,'#ffc465ed');
   starHalo(c,584,266,39,'#fffeb1bf');
   for(let j=0;j<18;j++){
    const f=(j/18+t/2700)%1;
    starBurst(c,584+27*sin(t/640+j*3),310-64*f,2,gold)
   }
   starBurst(c,584,268,19+3*sin(t/335),white)
  }
  if(!s.found){
   const x=888,y=409;
   starHalo(c,x,y,28,'#ffa52abf');
   r(x-11,y-6,23,13,ink);r(x-9,y-5,19,11,amber);r(x-8,y-3,17,5,brass);r(x-8,y-3,17,2,butter);
   for(let i=-1;i<=1;i++)r(x+i*9-1,y-6,3,13,gold);
   starBurst(c,x+6,y-6,5+2*sin(t/250),white)
  }
  if(s.done){
   for(let i=0;i<32;i++){
    const x=(79+i*93)%m.cv.width,y=97+(i*327)%(m.cv.height-128);
    if(visible(x,y,85))firework(c,t,x,y,i*.39,[peach,mint,gold][i%3])
   }
  }
  for(let j=0;j<280;j++){
   const u=(j*547+t/94)%m.cv.width,v=m.cv.height-(j*203+t/(38+j%17))%m.cv.height;
   if(visible(u,v))r(u,v,1+j%2,2,j%3?butter:mint)
  }
 }
 function vaultLight(c,t){
  const state=progress.finale,free=state.won,r=pencil(c);
  const visible=ambient(c,t,world,state);
  for(let j=0;j<168;j++){
   const x=(j*79+t*.008)%world.cv.width,y=180+(j*113)%(world.cv.height-188);
   if(visible(x,y)&&(abs(x-216)>137||y>382))r(x,y,1+round(5+4*sin(t/777+j)),1,j%2?ice:mint)
  }
  if(!visible(216,107,136))return;
  // The ring releases its two golden tethers after the duel.
  for(let d of [-1,1]){
   for(let i=0;i<9;i++){
    const x=216+d*(free?90+i*3:41+i*7),y=147-i*9+(free?10:sin(i*.46)*17);
    starDisc(c,x,y,6,i%2?5:9,null,free?aqua:gold,2)
   }
  }
  for(let j=0;j<30;j++){
   const a=TAU*j/30+t/(free?3040:9190),dist=83-4*sin(2*a);
   starBurst(c,216+dist*sin(a),107+dist*cos(a),2+sin(t/417+j),free?mint:gold)
  }
  for(let j=0;j<3;j++){
   const d=(t/3000+j*.3333)%1;
   starDisc(c,216,183,65*d,12*d,null,'rgba(154,255,245,'+(1-d)+')')
  }
  if(free){
   starHalo(c,216,105,105,'#75ffedbd');
   for(let i=0;i<12;i++){
    const a=i*TAU/12+t/3750;
    skyLine(c,216+cos(a)*18,109+sin(a)*18,216+cos(a)*78,109+sin(a)*78,'#b7ffed56',4)
   }
  }
  const pic=images.Krakenor;
  if(pic?.width){
   const q=min(182/pic.width,154/pic.height),w=pic.width*q,h=pic.height*q;
   const base=free?167+sin(t/666)*6:184+sin(t/879)*2;
   starDisc(c,216,183,49,6,'#050b21a3');
   c.save();c.imageSmoothingEnabled=true;
   c.drawImage(pic,216-w*.5+(free?sin(t/1140)*9:0),base-h,w,h);c.restore()
  }
  if(free)for(let j=0;j<14;j++){
   const f=(j*.134+t/2600)%1;
   starBurst(c,216+sin(j*31+t/1500)*81,180-137*f,2+sin(j+t/300),white)
  }
 }
 return {citadel,vault,cityLight,vaultLight,mark}
})();
function buildAwakening(){return vaultArtwork.citadel()}
function buildSkyVault(){return vaultArtwork.vault()}
function drawAwakening(c,t,s=progress.finale,m=world){vaultArtwork.cityLight(c,t,s,m)}
function drawSkyVault(c,t){vaultArtwork.vaultLight(c,t)}
;

// ── finale.js ──
'use strict';
// The Lost Chart. The completed flag belongs to the window scene, not the duel.
let finalePreview=false;
const finaleStops={awakening:[36,52],skyvault:[13,19]};
const inFinale=(id=scene)=>id==='awakening'||id==='skyvault';
const anchorIds=['reef','crater','hollow'];
const anchorData={
 reef:{name:'Reef',hue:'#68ecff',lit:'#affbf9',shade:'#087ea5',memory:'The tide slips out of the chain.',echo:'Far below, Marina rings the bell.'},
 crater:{name:'Crater',hue:'#ff916b',lit:'#ffda87',shade:'#a0313b',memory:'The iron runs white hot.',echo:'Cinder lets the furnace go dark.'},
 hollow:{name:'Hollow',hue:'#85f7ba',lit:'#dcffa2',shade:'#077465',memory:'A root winds round a chain.',echo:'Terra holds it still for you.'}
};
// The vault's west landing meets the north road. The coordinate turn keeps
// the entire ring of islands clear of the Citadel, including the south pier.
const lightKeeper={kind:'lightKeeper',skin:'eira',action:'Talk',name:'Keeper Luma',x:31,y:9};
const lightJobs=[
 {token:2,title:'A bell for the crossing',place:'Bellmaker Pip’s district',hint:'“When the fog comes in, I ring the little bell here. Its copper clapper fell near Pip’s workshop.”',reply:'“Hear that? They’ll find their way through the mist now.”'},
 {token:18,title:'First light',place:'The Tide Lens',hint:'“May lost the lens cap. Without it the morning sun burns a hole through her charts.”',reply:'“Perfect fit. I’ll take it up to May before sunrise.”'},
 {token:23,title:'One more place',place:'Captain Etta’s landing',hint:'“Etta’s list is missing the last name. Look for the scrap that blew across the pier.”',reply:'“The ink ran, but I can still read it. I’ll set another place at the table.”'}
];
function lightActive(){return inFinale()&&progress.finale.open}
function lightNearby(){return lightActive()&&(scene==='awakening'?player.y<21&&Math.abs(player.x-36)<9:player.x<=7&&Math.abs(player.y-16)<4)}
function lightTile(x,y){
 return scene==='awakening'?(x>=35&&x<=37&&y>=4&&y<=20||x>=29&&x<=34&&y>=8&&y<=12):
  scene==='skyvault'&&x>=2&&x<=6&&Math.abs(y-16)<=1
}
function lightWalkable(x,y){
 if(!lightActive())return false;
 return scene!=='awakening'||!(x===31&&y===9||x>=29&&x<=33&&y===8)
}
function lightGate(kind){return lightActive()&&kind===(scene==='awakening'?'skyDoor':'vaultExit')}
function toVault(x,y){return loc(7-y,x-20)}
function toCitadel(x,y){return loc(20+y,7-x)}
let lightWalk=null;
function crossLight(after=null){
 if(!lightActive())return;
 if(modal)closePanel();
 const north=scene==='awakening',end=north?loc(36,4):loc(2,16);
 walkTo(end);
 if(!routeTarget||!same(end,routeTarget))return;
 lightWalk={end:routeTarget,after};
 City3.faceLight?.(north)
}
function navigateLight(area,kind){
 if(!lightActive())return;
 if(scene===area)return go(kind);
 crossLight(()=>go(kind))
}
function transferLight(){
 const north=scene==='awakening',next=north?'skyvault':'awakening';
 const auto=!!routeTarget,after=lightWalk?.end===routeTarget?lightWalk.after:null;
 const convert=north?toVault:toCitadel;
 const turn=north?{up:'right',right:'down',down:'left',left:'up'}:{right:'up',up:'left',left:'down',down:'right'};
 for(const o of [player,follower,guideTile])if(o)Object.assign(o,convert(o.x,o.y),{dir:turn[o.dir]});
 clearRoute();scene=next;progress.area=next;world=chart(next);
 City3.shiftLight?.(north,next);
 chartHost.musicLocation?.(next,-1);
 remember(true);toast(north?'Sky Vault':'Last Light  ·  The Citadel',1550);
 if(!auto)return;
 if(after){after();return}
 const end=north?loc(10,16):loc(36,22);
 route=pathTo(player,[end])||[];routeTarget=route.at(-1)||null
}
function tapLight(x,y){
 if(!lightActive())return false;
 if(lightTile(x,y)){walkTo(loc(x,y));return true}
 if(scene==='skyvault'){
  const p=toCitadel(x,y);
  if(p.y>=8&&p.y<=12&&p.x>=29&&p.x<=34){
   if(p.x===31&&p.y<=10)navigateLight('awakening','lightKeeper');
   else crossLight(()=>walkTo(p));
   return true
  }
  if(x<=1&&x>=-15&&Math.abs(y-16)<=1){crossLight();return true}
 }else if(y<4&&y>=-12&&Math.abs(x-36)<=2){crossLight();return true}
 return false
}

function newFinale(){
 return {lights:[],knockVersion:1,echoes:0,rivals:[],tokens:[],used:0,arrived:false,met:false,seals:[],boards:{},open:false,won:false,choice:'',done:false,found:false}
}
function restoreFinale(data,ready){
 const v=data.finale,s=newFinale();
 if(!ready||v?.arrived!==true)return s;
 s.arrived=true;s.met=v.met===true;s.found=v.found===true;
 if(!s.met){lastKnock.restore(s,v);return s}
 for(const k of anchorIds){
  if(Array.isArray(v.seals)&&v.seals.includes(k))s.seals.push(k);
  else if(Number.isInteger(v.boards?.[k])&&v.boards[k]>=0&&v.boards[k]<511)s.boards[k]=v.boards[k]
 }
 // Old saves keep access to every previously unlocked area. Missed scenes
 // can be replayed from the local map without changing the ending.
 const legacy=!Object.hasOwn(v,'knockVersion')&&!Object.hasOwn(v,'echoes');
 const prior=s.seals.length===3&&v.open===true;
 if(legacy&&prior)s.echoes=v.won===true?5:3;
 else if(v.knockVersion===1&&Number.isInteger(v.echoes)&&v.echoes>=0&&v.echoes<=5)s.echoes=Math.min(v.echoes,prior?5:3);
 s.open=prior&&s.echoes>=3;
 s.won=s.open&&s.echoes===5&&v.won===true;
 lastKnock.restore(s,v);
 if(s.won&&['sky','sea'].includes(v.choice))s.choice=v.choice;
 s.done=!!s.choice&&v.done===true;
 return s
}
function finaleChart(id){
 if(id==='skyvault')return maps.skyvault||(maps.skyvault=buildSkyVault());
 return maps.awakening||(maps.awakening=buildAwakening())
}
function finaleBeings(){
 return [...lastKnock.people(),...(scene==='awakening'&&lightActive()&&!previewMode?[lightKeeper]:[]),...(scene==='awakening'?[{kind:'skyLyra',skin:'lyra',x:33,y:43},{kind:'skyRiven',skin:'riven',x:39,y:48}]:[])]
}
function finaleSites(){
 const s=progress.finale,site=(kind,name,x,y,w,h,action)=>({kind,name,x,y,w,h,action,type:'site'});
 if(scene==='skyvault')return [
  ...lastKnock.items(),
  site('vaultExit','The Citadel',5,16,64,61,'Cross'),
  {...site('skyKeeper',s.won?'The open sky':'Krakenor',13,12,168,158,s.done?'Replay':s.won?'Home':'Meet'),type:'guardian'}
 ];
 return [
  ...lastKnock.items(),
  site('skyWay','Route 15',26,50,87,115,'Return'),
  ...anchorIds.map((id,i)=>site(id+'Anchor',anchorData[id].name+' anchor',[10,36,62][i],i===1?34:37,130,148,s.seals.includes(id)?'Replay':'Light')),
  site('skyDoor','Sky Vault',36,21,222,165,s.open?'Cross':'Unlock'),
  ...(s.found?[]:[site('skyLog','A brass cylinder',55,25,22,23,'Open')])
 ]
}
function finaleGoal(){
 const s=progress.finale,goal=(target,title)=>({target,title});
 if(scene==='skyvault'&&s.echoes<5)return lastKnock.goal();
 if(scene==='skyvault')return s.done?goal('vaultExit','Explore the citadel'):goal('skyKeeper',!s.won?'Face Krakenor':s.choice?'Go home':'Choose a way home');
 if(!s.met)return sentHome()?goal('skyLyra','Meet Dr. Lyra'):goal('skyRiven','Meet Riven');
 if(s.echoes<3&&s.echoes<=s.seals.length)return lastKnock.goal();
 if(s.seals.length<3){
  const id=(sentHome()?anchorIds:['hollow','crater','reef']).find(k=>!s.seals.includes(k));
  return goal(id+'Anchor','Light the '+anchorData[id].name+' anchor')
 }
 if(!s.done)return goal('skyDoor',s.open?'Cross to the Sky Vault':'Turn the sky key');
 if(!s.found)return goal('skyLog','Search the east lookout');
 return goal('skyLyra','See the ending')
}
function finaleLog(){
 const s=progress.finale;
 return [[s.met,'Follow the fourth knock  ·  '+s.echoes+'/5'],...anchorIds.map(k=>[s.seals.includes(k),anchorData[k].name+' anchor']),
  [s.open,'Unlock the Sky Vault'],[s.won,'Break the two chains'],[s.done,'Answer Tide'],[s.found,'Extra  ·  Veyr’s last recording']]
}
function finaleRewards(){
 const s=progress.finale;
 return [s.rivals.length+'/12 rivals',s.tokens.length+'/24 keepsakes',s.done?'Story complete':''].filter(Boolean)
}
function previewFinale(){
 if(chartBeta)return;
 previewOrigin();originPreview=false;finalePreview=true;
 progress.roads.won.push(13);progress.roads.notes.push(13);progress.roads.petal={...newPetal(),step:10};
 progress.origin={...newOrigin(),arrived:true,met:true,letters:5,lit:['west','east','north'],bridge:true,won:true,knocks:3,answer:true,done:true};
 progress.area='wellspring';place('wellspring',34,20,'down');
 openPanel('finaleIntro',{call:'home'})
}
function startFinale(direct=false){
 if(!previewMode||!finalePreview||modal?.type!=='finaleIntro')return;
 progress.kiln.call=modal.call;
 progress.origin.lit=shrineOrder(modal.call);
 if(direct)progress.roads.won.push(14);
 takeRoad(14);
 if(direct)crossAscent(true)
}
function crossAscent(east){
 if(!onRoad()||progress.roads.active!==14||!progress.origin.done)return;
 if(!east)return shoreWalk('westRoad');
 if(progress.roads.won.includes(14)){remember(true);dawnAscent.overlook()}
}
function enterCitadel(){
 if(modal?.type!=='dawnCard'||modal.page!=='gate'||!onRoad()||progress.roads.active!==14||
    !progress.origin.done||!progress.roads.won.includes(14))return;
 const p=progress.finale,first=!p.arrived;p.arrived=true;
 enterRegion('awakening',36,52,'up');
 if(first)openPanel('citadelArrival',{started:now})
}
function citadelArrivalCard(d){
 const w=Math.min(W-28,438),x=(W-w)/2,y=H-107;
 box(x,10,w,62,15,'#161634ee','#ffd281',1.5);
 text('CHAPTER 16   /   THE FINAL AWAKENING',W/2,28,12,aqua,'center',800,w-20);
 text('The Citadel',W/2,53,23,cream,'center',900,w-30);
 box(x,y,w,97,15,'#161634f5','#ffd281',1.5);
 text(sentHome()?'A signal from the lab. Lyra is on the steps.':'A signal from below. Riven is by the skiff.',W/2,y+23,15,cream,'center',700,w-25);
 button(x+12,y+42,w-24,44,finaleGoal().title,()=>go(finaleGoal().target))
}
function landAscent(){
 if(modal?.type!=='ascentFilm'||!onRoad()||progress.roads.active!==14||!progress.origin.done||!progress.roads.won.includes(14))return;
 const s=progress.finale,first=!s.arrived;s.arrived=true;
 enterRegion('awakening',36,52,'up');toast(first?'Chapter 16  ·  The Final Awakening':'The Citadel')
}
function finaleGuide(who,lines){
 const q=finaleGoal();talk(who,Array.isArray(lines)?lines:[lines],q.title,()=>go(q.target))
}
function meetFinale(o){
 const s=progress.finale,home=sentHome(),guide=home?'lyra':'riven';
 switch(o.kind){
  case 'skyWay':return takeRoad(14,true);
  case 'skyLyra':case 'skyRiven':{
   const who=o.kind==='skyLyra'?'lyra':'riven';
   if(!s.met){
    if(who!==guide)return finaleGuide(who,home?'Lyra has a recording from the night of the flood. She’s on the steps.':'Riven got through the door under the Hollow. Find him by the landing.');
    s.met=true;remember();
    return finaleGuide(guide,[
     home?'That signal you sent home switched on an old recorder in my lab. Listen. You can hear the sea, then Director Veyr.':'I followed your signal through the door under the tree. This was still turning in the lock. Listen to Veyr.',
     '“The water rose when I chained Krakenor. I thought it was pulling the tide in. All this time it was holding it back.”',
     'The three towers you lit on Dawn Ascent are ringing down here. The first echo came from the Ferry Bell.',
     'There’s a handprint on the bell and a smaller mark beside it. Tide, will you help?',
     'Light all nine stars on each anchor. Touch a star and the ones beside it change too. Diagonals stay put.'
    ])
   }
   if(s.done&&who==='lyra')return openPanel('finaleEnd');
   if(who==='riven'&&s.found)return openPanel('finaleNote');
   return finaleGuide(who,s.seals.length<3?'Each anchor can take its share of the tide. Try the corners first.':s.done?'There’s a glint up on the east lookout. It might be part of Veyr’s recorder.':'The tide is split three ways. The sky key should turn now.')
  }
  case 'skyLog':
   s.found=true;remember();return openPanel('finaleNote');
  case 'reefAnchor':case 'craterAnchor':case 'hollowAnchor':
   if(!s.met)return finaleGuide(guide,'The current is running backwards. Listen to this recording before you touch it.');
   return openLock(o.kind.replace('Anchor',''));
  case 'skyDoor':
   if(!s.met||s.echoes<3)return finaleGuide(guide,'The key needs three replies. Listen for the bell, the clock and the chart.');
   if(s.seals.length!==3)return finaleGuide(guide,'There’s too much strain on the lock. Light the three anchors first.');
   if(s.open)return crossLight();
   return openPanel('openingFilm',{started:now});
  case 'vaultExit':return crossLight();
  case 'skyKeeper':
   if(s.echoes<5)return finaleGuide(guide,'Tide is listening. There’s a reply coming from the other side of the vault.');
   if(s.done)return openPanel('finaleEnd');
   if(s.won)return afterKrakenor();
   return talk(guide,[
    'See those chains in its arms? Krakenor has been holding the sea up for us. It can’t let go until we take the weight.',
    ...(useHostArena()?['If you need a hand, call Tide for one turn. He’ll wait for your signal.']:[]),
    (useHostArena()?'Three knocks, then Abyssal Undertow. Guard on the fourth to break a chain. Do it twice.':'When the chains tighten, use Crossed Guard against Abyssal Undertow. Each block breaks a chain and fills Overload.'),
    (useHostArena()?'Each broken chain fills Overload and gives you an opening. Try Signature Surge.':'Once you’ve braced, use Tidal Vice. Tideclaw only needs a moment to cut through.')
   ],'Face Krakenor',()=>{openPanel('trainingBattle',{finale:true});beginTrainingBattle()})
 }
}
function enterSkyVault(){
 const s=progress.finale;
 if(scene!=='awakening'||modal?.type!=='openingFilm'||s.seals.length!==3||s.echoes<3)return;
 s.open=true;remember(true);crossLight()
}
function endFinaleBattle(won){
 if(scene!=='skyvault'||modal?.type!=='trainingBattle'||!modal.finale)return;
 closePanel();stageFade=now;
 if(won===true&&progress.finale.open){progress.finale.won=true;remember();afterKrakenor()}
 else lastKnock.regroup();
 draw()
}
function afterKrakenor(){
 const s=progress.finale;
 if(!s.won)return;
 if(s.choice)return beginReturn();
 talk(sentHome()?'lyra':'riven',[
  'The last chain falls away. You reach for '+playerPartner()+'. Three knocks travel up through the floor.',
  lyraMoment(16),
  'Krakenor uncurls one arm. A little brass bell drops into your palm. Veyr’s sister scratched four words inside.',
  '“Room for one more.”',
  sentHome()?'Lyra holds the scanner to the window. Every light in Genesis is still burning.':'Riven holds up his scarf. “Grandad, we got the last passenger aboard.”',
  progress.origin.flower?'Tide unfolds the paper lily. Your name is beside his, in the last crease.':'Tide climbs onto your shoulder. For the first time since we left, the scanner is quiet.',
  'Tide untucks the black thread and points towards a bright window in Genesis. Someone promised to mend it.',
  'The ferry is just below us. And Krakenor’s offering you a lift. How are the three of you getting home?'
 ],'Open the bell',lastKnock.reward)
}
function chooseHomeward(choice){
 const s=progress.finale;
 if(modal?.type!=='finaleChoice'||!s.won||s.choice||!['sky','sea'].includes(choice))return;
 s.choice=choice;remember();beginReturn()
}
function beginReturn(){
 const s=progress.finale;
 if(s.won&&s.choice)openPanel('dawnFilm',{started:now,replay:s.done})
}
function finalWindow(){
 if(modal?.type!=='dawnFilm'||!progress.finale.choice)return;
 openPanel('lastWindow',{started:now})
}
function knockBack(){
 const s=progress.finale;
 if(modal?.type!=='lastWindow'||!s.choice||!s.won)return;
 if(!s.done){s.done=true;remember()}
 const credits=()=>{openPanel('finalCredits',{started:performance.now()});sayLive('You answered Tide. The Lost Chart is complete.')};
 // The ending and its rewards are already committed. Playback is optional.
 if(!globalThis.window?.TideCompanion?.epilogue(credits))credits()
}
function finishCredits(){
 if(modal?.type==='finalCredits'&&progress.finale.done)openPanel('finaleEnd')
}
function goHome(){
 if(!progress.finale.done)return;
 enterRegion('city',22,18,'down');
 toast('Genesis City  ·  Welcome home, Seeker.')
}
;

// ── finale-locks.js ──
'use strict';
// Bits run left to right, one row at a time. Each switch is its own inverse.
// A reverse search gives one shortest next move for every possible layout.
const anchorLights=(()=>{
 const mask=Array.from({length:9},(_,i)=>{
  let bits=1<<i;
  if(i%3!==2)bits|=1<<(i+1);
  if(i%3)bits|=1<<(i-1);
  if(i>=3)bits|=1<<(i-3);
  if(i<6)bits|=1<<(i+3);
  return bits
 });
 const solved=511,queue=[solved],directions=new Int8Array(512).fill(-1);
 for(const board of queue)for(let i=0;i<9;i++){
  const before=board^mask[i];
  if(before===solved||directions[before]>=0)continue;
  directions[before]=i;queue.push(before)
 }
 const seed=(...moves)=>moves.reduce((b,i)=>b^mask[i-1],solved);
 const start={reef:seed(1,6,8),crater:seed(1,3,5,7,9),hollow:seed(1,2,4,5,6,8,9)};
 return {mask,start,solved,next:b=>directions[b]}
})();
function openLock(id){
 const s=progress.finale;
 if(scene!=='awakening'||!s.met||!anchorIds.includes(id))return;
 const board=s.boards[id]??anchorLights.start[id];
 openPanel('starLock',{started:now,id,board,history:[],cursor:-1,hint:-1,at:-10000,changed:0,repeat:s.seals.includes(id),solved:false})
}
function lockMove(act){
 const d=modal,s=progress.finale;
 if(d?.type!=='starLock'||d.solved)return;
 if(act==='hint'){
  d.hint=anchorLights.next(d.board);d.cursor=d.hint;
  sayLive('Tap star '+(d.hint+1));return
 }
 const before=d.board;
 if(act==='reset'){d.history=[];d.board=anchorLights.start[d.id];d.cursor=-1}
 else if(act==='undo'){if(!d.history.length)return;d.board=d.history.pop();d.cursor=-1}
 else if(Number.isInteger(act)&&act>=0&&act<9){
  d.history.push(before);d.board^=anchorLights.mask[act];d.cursor=act
 }else return;
 d.hint=-1;d.at=now;d.changed=before^d.board;
 d.solved=d.board===anchorLights.solved;
 if(!d.repeat){
  if(d.solved){
   if(!s.seals.includes(d.id))s.seals.push(d.id);
   delete s.boards[d.id]
  }else s.boards[d.id]=d.board;
  remember()
 }
 sayLive(d.solved?anchorData[d.id].name+' anchor lit':lockCount(d.board)+' of 9 stars lit')
}
function lockCount(bits){let n=0;while(bits){bits&=bits-1;n++}return n}
function followLock(){if(modal?.type==='starLock'&&modal.solved)go(objective().target)}
function lockKeys(k,dir,enter){
 const d=modal;
 if(k==='escape')return closePanel();
 if(d.solved){if(enter)followLock();return}
 if(dir){
  if(d.cursor<0){d.cursor=4;return}
  const [dx,dy]=dirs[dir];d.cursor=(d.cursor%3+dx+3)%3+3*((Math.floor(d.cursor/3)+dy+3)%3)
 }else if(k==='h')lockMove('hint');
 else if(k==='r')lockMove('reset');
 else if(k==='0')lockMove('undo');
 else if(/^[1-9]$/.test(k))lockMove(+k-1);
 else if(enter)lockMove(d.cursor<0?'hint':d.cursor)
}
function anchorEmblem(id,x,y,k,lit=true){
 const p=anchorData[id],t=lit?p.lit:'#71869f',m=lit?p.shade:'#1b2845';
 g.save();g.translate(x,y);g.scale(k,k);
 if(id==='reef'){
  for(let i=-2;i<=2;i++){
   g.save();g.translate(0,11);g.rotate(i*.40);
   box(-3.7,-23+Math.abs(i)*1.7,7.4,22-Math.abs(i)*1.7,4,t,m,.85);g.restore()
  }
  box(-5,8,10,4,2,t,m,.9)
 }else if(id==='crater'){
  shape([[-14,-9],[-7,-3],[0,-13],[7,-3],[14,-9],[10,7],[-10,7]],t,m);
  shape([[0,-6],[3,0],[0,4],[-3,0]],m);box(-10,8.5,20,3,1,t)
 }else{
  box(-2,1,4,12,1,t);
  for(let j=0;j<3;j++){const r=7+j*2.6;shape([[0,-14+j*5],[r,-4+j*5],[-r,-4+j*5]],t,m,.8)}
 }
 g.restore()
}
function drawStarLock(d,x,y,w,h){
 const t=reduced?0:now,p=anchorData[d.id],xx=x+w/2,yy=y+h/2,S=Math.min(w,h),u=S/3.56;
 g.save();g.beginPath();g.roundRect(x,y,w,h,13);g.clip();g.translate(x,y);
 sourceGradient(w,h,[[0,'#0a1830'],[.5,p.shade],[1,'#0c1b39']]);
 starField(g,0,0,w,h,t,95);
 g.translate(w/2,h/2);
 for(const a of [1.48,1.57,1.65])starDisc(g,0,0,u*a,u*a,null,p.hue+'70',1.3);
 for(let i=0;i<72;i++){
  g.save();g.rotate(i*Math.PI/36+t/23000);
  box(-1.1,-1.64*u,2.2,u*(i%6?.048:.115),.5,i%6?p.hue+'96':gold);g.restore()
 }
 for(let n=-1;n<=1;n++){
  for(const a of [0,1]){
   g.save();g.rotate(a*Math.PI/2);box(-u,n*u-3,u*2,6,3,'#162238',p.hue+'8c');
   for(let j=0;j<4;j++)disk((j/2-.75)*u,n*u,2,p.hue);g.restore()
  }
 }
 for(let i=0;i<9;i++){
  const dx=u*(i%3-1),dy=u*(Math.floor(i/3)-1),lit=!!(d.board&1<<i),hint=i===d.hint,sel=i===d.cursor;
  const age=reduced?1:clamp((now-d.at)/360,0,1),hitStar=d.changed&1<<i;
  const r=u*.382;
  g.save();g.translate(dx,dy);
  if(lit)starHalo(g,0,0,u*.75,p.hue+'b5');
  if(hitStar&&age<1)disk(0,0,r*(1+age*.57),'#0000',p.lit+Math.floor((1-age)*255).toString(16).padStart(2,'0'),2);
  disk(0,0,r,'#0e203d',hint?gold:sel?cream:lit?p.lit:'#526a86',hint?4:sel?2.6:2);
  disk(0,0,r*.82,lit?p.shade:'#142841',lit?p.hue:'#31486c',1.5);
  if(hint){
   disk(0,0,r*1.2,'#0000',gold,2);
   shape([[-6,-r-10],[6,-r-10],[0,-r-3]],gold)
  }
  if(lit){
   starBurst(g,0,0,r*.63,p.lit);
   disk(0,0,r*.13,'#fff');
  }else{
   for(let j=0;j<4;j++){g.rotate(Math.PI/2);shape([[0,-r*.60],[r*.16,0],[0,r*.1],[-r*.16,0]],'#4a6486')}
  }
  if(!d.solved){
   const a=r*.74,b=r*.74;
   disk(a,b,Math.max(8,u*.126),hint?gold:'#10203d',lit?p.hue:'#49617e',1);
   text(String(i+1),a,b,clamp(u*.17,11,15),hint?ink:cream,'center',800);
   hit(xx+dx-u*.48,yy+dy-u*.48,u*.96,u*.96,'Star '+(i+1),()=>lockMove(i))
  }
  g.restore()
 }
 if(d.solved){
  const k=Math.min(1.25,u/70);
  starHalo(g,0,0,1.1*u,p.hue+'c0');disk(0,0,u*.53,p.shade,gold,3);anchorEmblem(d.id,0,0,k*2.2)
 }
 g.restore()
}
function lockPanel(d){
 if(d.solved&&City3.active()){
  const a=Math.min(462,W-22),l=(W-a)/2,h=H<440?136:157,y=H-h-10,p=anchorData[d.id],c=W/2;
  box(l,10,a,58,15,'#171936f1',gold,1.4);
  text('SKY VAULT  /  '+progress.finale.seals.length+' OF 3',c,26,12,aqua,'center',800,a-55);
  text(p.name+' anchor lit',c,48,21,cream,'center',850,a-55);closeButton(l+a-23,33);
  box(l,y,a,h,14,'#171936f5',gold,1.3);
  text(p.memory,c,y+19,15,gold,'center',800,a-18);text(p.echo,c,y+42,14,cream,'center',640,a-18);
  text(objective().target==='escapee'?'Stop Tempestalon at the landing.':progress.finale.seals.length===3?'The sky key is ready.':'The tide is easing.',c,y+65,14,aqua,'center',760,a-18);
  button(l+10,H-65,a*.32-10,44,'Explore',closePanel,'subtle');
  button(l+a*.32+7,H-65,a*.68-17,44,objective().title,followLock);return
 }
 const wide=H<503&&W>=477,{x,y,w,h,b}=centered(wide?828:474,wide?472:706);
 const l=wide?x+w*.51+10:x+16,a=x+w-l-16,c=l+a*.5;
 const bh=wide?41:46,by=b-bh-17,ay=wide?y+16:y+87,ax=wide?x+15:l,aw=wide?l-ax-17:a;
 const ah=wide?h-32:Math.min(aw,by-ay-108),ty=wide?y+108+(h-300)*.22:ay+ah+(by-ay-ah-71)*.5+3;
 const p=anchorData[d.id],n=progress.finale.seals.length;
 text('SKY VAULT   /   '+n+' OF 3 ANCHORS',l,y+25,12,aqua,'left',800,a-42);closeButton(x+w-26,y+26);
 anchorEmblem(d.id,l+15,y+56,1.05);
 text(p.name+' anchor'+(d.solved?' lit':''),l+39,y+56,22,cream,'left',900,a-39);
 drawStarLock(d,ax,ay,aw,ah);
 if(d.solved){
  text(p.memory,c,ty,16,gold,'center',800,a);text(p.echo,c,ty+24,14,cream,'center',600,a);
  text(n===3&&progress.finale.echoes===3?(objective().target==='escapee'?'Stop Tempestalon at the landing.':'The sky key is ready.'):'The tide is easing.',c,ty+51,14,aqua,'center',700,a);
  button(l,by,a*.34-4,bh,'Explore',closePanel,'subtle');button(l+a*.34+4,by,a*.66-4,bh,objective().title,followLock)
 }else{
  text(d.hint>=0?'Tap star '+(d.hint+1):'Light all nine stars   ·   '+lockCount(d.board)+'/9',c,ty,16,gold,'center',800,a);
  text('Tap a star to switch it and its neighbours',c,ty+26,14,cream,'center',600,a);
  text('above, below, left and right.',c,ty+46,14,cream,'center',600,a);
  const sw=(a-14)/3;
  for(const [i,label] of ['Undo','Reset','Hint'].entries())button(l+i*(sw+7),by,sw,bh,label,()=>lockMove(label.toLowerCase()),i===2?'sea':i===0&&!d.history.length?'off':'subtle')
 }
}
;

// ── finale-scenes.js ──
'use strict';
// Finale controls stay outside the framed art so lettering never covers a character.
function finalePanel(d){
 const intro=d.type==='finaleIntro',choice=d.type==='finaleChoice',log=d.type==='finaleNote',end=d.type==='finaleEnd';
 const wide=H<505&&W>=478,{x,y,w,h,b}=centered(wide?824:488,wide?467:713);
 const l=wide?x+Math.floor(w*.46):x+16,a=x+w-l-16,c=l+a*.5,t=reduced?0:now;
 const bh=wide?40:46,gap=bh+8,last=b-bh-17,top=last-(intro?2:log?0:1)*gap;
 const yy=top-(intro?55:log?100:78),ax=wide?x+15:l,ay=wide?y+15:y+77,aw=wide?l-ax-16:a,ah=wide?h-30:yy-ay-12;
 const s=progress.finale,sea=s.choice==='sea';
 text(intro?'CHAPTER 16   /   PREVIEW':choice?'THE LAST CROSSING':log?'EAST LOOKOUT   /   RECORDING':'THE LOST CHART   /   16 OF 16',l,y+24,12,aqua,'left',800,a-40);
 text(intro?'The Final Awakening':choice?'A lift home':log?'Veyr’s last words':'Journey complete',l,y+53,22,cream,'left',900,a-9);
 closeButton(x+w-27,y+26,intro?()=>openPanel('title'):closePanel);
 if(ah>18){
  g.save();g.beginPath();g.roundRect(ax,ay,aw,ah,11);g.clip();g.translate(ax,ay);
  if(intro)citadelScene(aw,ah,5300+t%5000,true);
  if(choice)homewardScene(aw,ah,3900+t%5200,false,true);
  if(log)recorderScene(aw,ah,t);
  if(end)festivalScene(aw,ah,t+5300,false);
  g.restore()
 }
 if(intro){
  text('Where did you send the signal?',c,yy+4,15,gold,'center',800,a);
  const split=(a-8)*.5;
  for(const [i,call] of ['home','below'].entries()){
   const active=call===d.call,lab=(active?'✓  ':'')+(i?'Below':'Home');
   button(l+(split+8)*i,top-23,split,bh,lab,()=>{d.call=call;sayLive('Selected '+call)},active?'sea':'subtle')
  }
  text('Preview only  ·  Your save stays separate',c,top+bh-8,13,aqua,'center',600,a);
  button(l,top+gap,a,bh,'Start Route 15',()=>startFinale());
  button(l,last,a,bh,'Go straight to the citadel',()=>startFinale(true),'subtle')
 }else if(log){
  text('“If someone finds this, tell my sister',c,yy+6,15,cream,'center',600,a);
  text('she was right about the fourth knock.',c,yy+29,15,cream,'center',600,a);
  text('It meant there was room for one more.”',c,yy+52,15,cream,'center',600,a);
  text(progress.roads.notes.includes(14)?'The two children on the chart were siblings.':'Riven can play the recording again.',c,yy+77,13,aqua,'center',700,a);
  button(l,last,a*.34-4,bh,'Explore',closePanel,'subtle');button(l+a*.34+4,last,a*.66-4,bh,finaleGoal().title,()=>go(finaleGoal().target))
 }else if(choice){
  text('Two ways back to Genesis.',c,yy+7,16,gold,'center',800,a);
  text('Tide wants the window seat.',c,yy+29,14,cream,'center',600,a);
  text(previewMode?'Try either ending in this preview.':'Your journey keeps this choice.',c,yy+53,13,aqua,'center',600,a);
  button(l,top,a,bh,'Fly with Krakenor',()=>chooseHomeward('sky'));
  button(l,last,a,bh,'Take the midnight ferry',()=>chooseHomeward('sea'),'sea')
 }else{
  const count=progress.roads.notes.length;
  text(sea?'Home on the midnight ferry':'Home on Krakenor’s back',c,yy+6,16,gold,'center',800,a);
  text('16 regions   ·   15 routes   ·   '+count+'/15 scraps',c,yy+29,14,cream,'center',600,a);
  text(s.found?'Veyr’s recording   ·   Recovered':'Look for a glint on the east lookout.',c,yy+52,13,aqua,'center',600,a);
  const half=(a-8)/2;
  button(l,top,half,bh,'Return to Genesis',goHome);
  button(l+half+8,top,half,bh,'Replay ending',beginReturn,'sea');
  button(l,last,half,bh,'World map',openAtlas,'subtle');
  button(l+half+8,last,half,bh,previewMode?'Exit preview':'Title screen',()=>openPanel('title'),'subtle')
 }
}
const finalCuts={
 ascentFilm:['ROUTE 15     /     DAWN ASCENT',4550,'Enter the citadel',landAscent],
 openingFilm:['THE AWAKENING     /     SKY KEY',4120,'Enter the Sky Vault',enterSkyVault],
 dawnFilm:['GENESIS CITY     /     SUNRISE',5670,'Visit the lab',finalWindow],
 lastWindow:['GENESIS LAB     /     THE NEXT MORNING',2290,'Knock back',knockBack],
 finalCredits:['SCANBORN     /     THE LOST CHART',7700,'Finish the story',finishCredits]
};
function finishSignalFlight(){
 if(modal?.type==='citadelGlide')lastKnock.land(modal.target,modal.rest)
}
function citadelBand(d){
 const elapsed=reduced?10000:Math.max(0,now-d.started);
 if(d.type==='citadelGlide')return fenTravelBand(d.target.name,'THE FOURTH KNOCK',clamp(elapsed/2450,0,1),'Arrive',finishSignalFlight);
 const [heading,duration,action,fn]=finalCuts[d.type],sea=progress.finale.choice==='sea';
 const title=d.type==='openingFilm'?(elapsed<2170?'The anchors take the tide':'The Sky Vault opens'):
   sea?(elapsed<3200?'The midnight ferry':'Right on time'):(elapsed<3200?'On Krakenor’s back':'The lights of Genesis');
 if(W<=H)return fenTravelBand(title,heading,clamp(elapsed/duration,0,1),elapsed>=duration?action:'Skip scene',fn);
 const wide=W>760,w=Math.min(285,W*.415),y=12;
 box(12,y,w,59,13,'#111835ee','#efb968',1.3);
 text(heading,25,y+16,12,aqua,'left',800,w-27);
 text(title,25,y+37,wide?19:16,cream,'left',850,w-27);
 box(25,y+50,Math.max(2,(w-26)*clamp(elapsed/duration,0,1)),3,1,gold);
 button(W-180,H-59,166,46,elapsed>=duration?action:'Skip scene',fn,elapsed>=duration?'gold':'sea')
}
function finaleFilm(d){
 const t=reduced?9400:Math.max(0,now-d.started),sea=progress.finale.choice==='sea';
 const h=Math.min(H-145,W*1.32,732),w=Math.min(W-16,h*1.94),x=(W-w)/2,y=(H-h)/2-20;
 const [heading,duration,action,fn]=finalCuts[d.type];
 const credits=d.type==='finalCredits',windowScene=d.type==='lastWindow';
 const line={
  ascentFilm:t<2100?'The last road leaves the earth.':'The Awakening',
  openingFilm:t<2370?'Three anchors take the strain.':'The Sky Vault opens.',
  dawnFilm:sea?(t<3180?'The captain waves you aboard.':'This time, the ferry is on time.'):(t<3180?'Krakenor catches the rising tide.':'Every window in Genesis lights up.'),
  lastWindow:t<2100?'Three taps on the glass.':'Tide waits for your answer.',
  finalCredits:t<2200?'A gold scarf in the morning light.':t<5150?'Discover the unseen.':'Thank you for playing Scanborn.'
 }[d.type];
 g.fillStyle='#07142d';g.fillRect(0,0,W,H);text(heading,W/2,y/2,14,aqua,'center',800,w-7);
 g.save();g.beginPath();g.roundRect(x,y,w,h,12);g.clip();g.translate(x,y);
 if(d.type==='ascentFilm')citadelScene(w,h,t,false);
 else if(d.type==='openingFilm')vaultScene(w,h,t);
 else if(d.type==='dawnFilm')homewardScene(w,h,t,sea);
 else if(windowScene)windowView(w,h,t);
 else if(credits&&t<1700)windowView(w,h,t+3000,t);
 else festivalScene(w,h,t-1700,true);
 g.restore();
 text(line,W/2,y+h+(H-y-h-51)*.45,Math.min(20,w*.062),cream,'center',800,w);
 const label=t>=duration||windowScene?action:'Skip scene';
 if(windowScene)hit(x,y,w,h,'Lab window',fn);
 button(W/2-120,H-59,240,43,label,fn,t>=duration||windowScene?'gold':'subtle')
}
function finaleKeys(k,dir){
 const t=modal?.type,enter=['e','enter',' '].includes(k),esc=k==='escape';
 if(t==='starLock'){lockKeys(k,dir,enter);return true}
 if(t==='finaleIntro'){
  if(esc)openPanel('title');
  else if(k==='1'||k==='2'||dir)modal.call=k==='1'||dir==='left'||dir==='up'?'home':'below';
  else if(enter||k==='3')startFinale(k==='3');
  return true
 }
 if(t==='finaleChoice'){
  if(esc)closePanel();else if(k==='1'||k==='2')chooseHomeward(k==='1'?'sky':'sea');
  return true
 }
 if(t==='finaleNote'){
  if(esc)closePanel();else if(enter)go(finaleGoal().target);return true
 }
 if(t==='finaleEnd'){
  if(enter)goHome();else if(esc)closePanel();else if(k==='m')openAtlas();else if(k==='t')openPanel('title');else if(k==='r')beginReturn();return true
 }
 if(Object.hasOwn(finalCuts,t)){
  if(esc&&t==='lastWindow')closePanel();
  else if(enter||esc)finalCuts[t][3]();
  return true
 }
 return false
}
function citadelView(w,h,t,k,cy,opened){
 const m=finaleChart('awakening'),scale=Math.max(w/m.cv.width,h/m.cv.height,k);
 g.save();g.imageSmoothingEnabled=false;
 g.translate(w/2-584*scale,clamp(h*.5-cy*scale,h-m.cv.height*scale,0));g.scale(scale,scale);
 g.drawImage(m.cv,0,0);drawAwakening(g,t,{...progress.finale,open:opened},m);g.restore()
}
function citadelScene(w,h,t,still){
 const rise=starEase(t/4330),s=Math.min(w/382,h/333);
 citadelView(w,h,t,Math.max(w/710,h/630)*(.8+rise*.2),still?348:699-rise*386,false);
 if(still){
  sourceGradient(w,h,[[0,'#13113a00'],[.42,'#0e063529'],[1,'#120c38bd']]);
  skyKeyShape(g,w*.5,h*.67,Math.min(h,w)*.0037,t);
  return
 }
 const v=h*(.9-.2*rise),u=w*(.5+.18*Math.sin(2*Math.PI*rise));
 sourceGradient(w,h,[[0,'#17154c09'],[.46,'#170c4825'],[1,'#2e215bce']]);
 g.save();g.translate(u,v);g.scale(s,s);
 for(let j=0;j<11;j++){
  const f=(j/11+t/1480)%1;
  g.save();g.globalAlpha=.66*(1-f);
  starDisc(g,0,20+f*156,36+60*f,8+18*f,null,j%2?gold:aqua,2);g.restore()
 }
 starHalo(g,0,0,130,'#fff9b6c9');
 for(let j of [-1,1]){
  g.save();g.scale(j,1);g.rotate(.14*Math.sin(t/333));
  for(let i=0;i<5;i++){
   const x=117-i*10,y=-71+i*19;
   shape([[16,15],[44,y+21],[x,y],[x-13,y+24],[42,22],[16,22]],i%2?'#f7b85c':'#ffdf98','#994350',2);
   shape([[36,12],[x-8,y+4],[x-19,y+16],[54,10]],'#fff9da')
  }
  g.restore()
 }
 starDisc(g,0,15,55,13,'#362457',gold,4);starDisc(g,0,12,44,9,'#34789f',cream,2);
 g.scale(1.8,1.8);towns.drawLead(g,-20,7,'right',t);
 drawActor(g,'hero',0,6,'up',0,t);if(!tideResting())drawActor(g,'labGuide',18,7,'left',0,t);
 g.restore()
}
function vaultScene(w,h,t){
 const turn=starEase((t-1360)/1550),p=starEase((t-2650)/1350),s=Math.min(w/345,h/348);
 citadelView(w,h,t,Math.max(w/488,h/358)*(1+.19*turn),274,p>.25);
 g.fillStyle='rgba(14,10,46,'+(.3+.37*turn)*(1-p)+')';g.fillRect(0,0,w,h);
 g.save();g.translate(w/2,h*.51);g.scale(s,s);
 g.globalAlpha=1-p;
 for(let i=0;i<3;i++){
  const a=i*Math.PI*2/3-Math.PI/2+turn*Math.PI*2/3,r=131-85*turn;
  const x=r*Math.cos(a),y=r*Math.sin(a),id=anchorIds[i],col=anchorData[id].hue;
  skyLine(g,x,y,0,0,col,2);starHalo(g,x,y,53,col+'d0');disk(x,y,24,'#171535',col,3);
  anchorEmblem(id,x,y,1.24)
 }
 disk(0,0,92,'#1e1545cc',gold,2);
 for(let i=0;i<36;i++){
  const a=(i/18+turn)*Math.PI;
  disk(Math.cos(a)*84,Math.sin(a)*84,i%3?1.5:3.4,i%3?gold:aqua)
 }
 g.rotate(Math.PI*turn);
 skyKeyShape(g,0,0,1.02+.12*Math.sin(t/240),t);g.restore();
 starHalo(g,w*.5,h*.51,w*(.12+p),p>.15?'#fff7a0ac':'#ffe3932c');
 for(let i=0;i<52;i++){
  const a=2.4*i,r=(p*s)*(40+(i*7)%239);
  if(p>.13)starBurst(g,w/2+Math.cos(a)*r,h*.51+Math.sin(a)*r,3+3*Math.sin(i+t*.005),i%2?'#fff':'#ffdc88')
 }
}
function recorderScene(w,h,t){
 const k=Math.min(w/275,h/162);
 sourceGradient(w,h,[[0,'#313062'],[1,'#10152f']]);starField(g,0,0,w,h,t,44);
 g.save();g.translate(w/2,h/2);g.scale(k,k);starHalo(g,0,0,143,'#ffa64791');
 g.rotate(-.14);box(-97,-35,194,70,14,'#743a3b',gold,4);
 box(-93,-31,186,59,11,'#c76b41');box(-89,-28,178,11,6,cream);
 box(-69,-23,138,46,5,'#101d35',gold,2);
 for(let j=-15;j<=15;j++){const r=2+14*(1-Math.abs(j)/24)*(.5+.5*Math.cos(j*8+t/180));box(4*j,-r,2.25,2*r,1,aqua)}
 for(const i of [-1,1])for(let j=0;j<3;j++)box(i*(74+8*j)-3,-40,7,80,3,'#ffbd4c','#874447',1.3);
 g.restore()
}
// A different silhouette and wake for each homecoming. The original Duskport
// ferry and Krakenor portrait share the same horizon and the harbour lights.
function dawnBay(w,h,t,night=false){
 const water=.68*h,u=w*.68,v=h*.41,k=Math.min(w,h);
 sourceGradient(w,h,night?[[0,'#070f32'],[.48,'#49357b'],[.68,'#ff8778'],[.681,'#d57488'],[.82,'#343879'],[1,'#151737']]:
 [[0,'#151b56'],[.31,'#855caf'],[.54,'#fea080'],[.68,'#ffe2a7'],[.681,'#f5b586'],[.85,'#387eae'],[1,'#173559']]);
 starField(g,0,0,w,water*.84,t,41);
 const rad=k*(night?.066:.119),r=pencil(g),rand=prng(654);
 starHalo(g,u,v,rad*3.8,night?'#ffdb95ac':'#ffcb7aaa');
 disk(u,v,rad,'#fff7cd');
 for(let j=0;j<22;j++){
  const a=(rand()*w*1.5+t/(102+j))%(w*1.5)-w*.28,b=h*(.15+rand()*.46);
  for(let i=0;i<5;i++)r(a-i*4,b+3*i,18+10*i+rand()*13,4,'#ffe2dd27')
 }
 for(let layer=0;layer<3;layer++){
  const base=water-h*(.05-.025*layer);
  for(let x=-6;x<w;){
   const bw=8+Math.floor(rand()*18),bh=(11+rand()*h*.11)*(.55+.84*Math.abs(2*x/w-1)),y=base-bh;
   const col=['#a76087','#50376d','#242753'][layer];
   r(x,y,bw,bh+4,col);
   if(rand()<.3)shape([[x-2,y],[x+bw*.5,y-9],[x+bw+2,y]],col);
   for(let i=2;i<bw-2;i+=5)for(let j=3;j<bh-3;j+=7)if(rand()<.44)r(x+i,y+j,2,4,layer?'#ffd279':'#ffc78a97');
   x+=bw
  }
 }
 for(let j=0;j<173;j++){
  const x=(rand()*w+t/58*(1+j%2))%(w+20)-18,y=water+3+rand()*(h-water);
  const light=Math.abs(x-u)<14+rand()*44;
  r(x,y,3+rand()*(light?30:16),1+rand()*2,light?'#fff1b698':j%3?'#77d4fe4a':'#ffc7947c')
 }
}
function homewardScene(w,h,t,sea,still=false){
 dawnBay(w,h,t);
 const k=Math.min(w/357,h/345),ride=starEase(t/4950),bob=Math.sin(t*.005)*4;
 const ship=maps.starShip||(maps.starShip=buildDuskport(true,'ferry'));
 const boatK=k*(sea?.94:.33),X=w*(sea?.27+.23*ride:.78),Y=h*(sea?.85:.78);
 g.save();g.translate(X,Y+bob*.47);g.scale(boatK,boatK);g.imageSmoothingEnabled=false;
 g.drawImage(ship,-155,-140);
 if(sea){
  towns.drawLead(g,-30,-67,'left',t);
  drawActor(g,'hero',-52,-68,'left',0,t);drawActor(g,'labGuide',-69,-65,'right',0,t)
 }
 for(let j=0;j<17;j++)starDisc(g,120-((j*17+t/24)%249),Math.sin(j*2)*3,10,2,'#fff8cac7');
 g.restore();
 const z=k*(sea?.48:still?.88:.54+.46*ride);
 g.save();g.translate(w*(still?.5:sea?.17+.49*ride:.9-.42*ride),h*(sea?.264:still?.44:.32+.073*ride)+bob);
 g.scale(z,z);starHalo(g,0,0,165,'#ffe88b94');
 for(let i=0;i<19;i++){
  const f=(i/19+t/1160)%1;
  starBurst(g,61+f*214,67*Math.sin(i)+24*f,4*(1-f),'#fffbd5')
 }
 drawImageFit('Krakenor',-116,-108,232,232);
 if(!sea&&!still){
  g.scale(1.47,1.47);towns.drawLead(g,20,-27,'left',t);
  drawActor(g,'hero',0,-25,'left',0,t);drawActor(g,'labGuide',-18,-29,'right',0,t)
 }
 g.restore()
}
function windowView(w,h,t,answer=-1){
 const k=Math.min(w/350,h/324),l=w*.066,a=w-2*l,b=h*.86,r=pencil(g);
 sourceGradient(w,h,[[0,'#162251'],[.55,'#818dca'],[.8,'#ffd1a1'],[1,'#fee3a7']]);
 starHalo(g,w*.26,h*.21,w*.34,'#ffdf97ce');disk(w*.26,h*.21,30*k,'#fff8cf');
 for(let i=0;i<55;i++){
  const x=(i*69+t*.015)%(w+70)-51,y=h*(.18+.22*Math.sin(i*257));
  r(x,y,24+i%21,3,'#fff6dd3f')
 }
 const scale=Math.max(w/town.cv.width,h*.55/town.cv.height);
 g.save();g.imageSmoothingEnabled=false;g.drawImage(town.cv,(w-town.cv.width*scale)/2,h*.34,town.cv.width*scale,town.cv.height*scale);
 sourceGradient(w,h,[[0,'#efb6d800'],[.32,'#cca2cc00'],[.34,'#ffdab2'],[.57,'#4c458033'],[1,'#1b39619f']]);g.restore();
 const u=w*.273,v=h*.56;
 const leap=answer<0?0:Math.sin(Math.min(Math.PI,answer*.0049))*16;
 const tap=answer<0&&t<2260?Math.max(0,Math.sin((t-190)*Math.PI/341)):0;
 starHalo(g,w*.54,b-h*.26,h*.43,'#ffe8a6b7');
 drawImageFit(lyraPortrait(),w*.07-6*tap,w*.01+h*.13-4*tap-leap,w*.86,h*.73);
 g.fillStyle='#8befff1b';g.fillRect(l,0,a,b);
 for(let x of [0,w*.08,w*.82]){
  const v=x===0?13:29;
  shape([[x+91,0],[x+v+91,0],[x-135,b],[x-135-v,b]],'#ffffff18')
 }
 for(const dir of [-1,1]){
  g.save();g.translate(dir<0?0:w,0);g.scale(dir<0?1:-1,1);
  r(0,0,l,b,'#112449');r(l-9,0,6,b,'#4286a2');r(l-5,0,3,b,'#79d2dc');
  for(let j=0;j<3;j++)box(2,b*(.12+j*.33),l-3,19,4,'#133052','#4084ad',1.5);
  g.restore()
 }
 box(0,-8,w,h*.081,5,'#183258','#70a1bf',3);r(0,b,w,h-b,'#15304d');r(0,b,w,9,'#ffd68c');r(0,b+9,w,11,'#ae6251');
 for(let j=0;j<4;j++){
  const age=j===3?answer:t-205-j*682,xx=w*.5+(j-1.5)*32*k;
  disk(xx,b+(h-b+14)*.5,8*k,age>0?(j===3?aqua:gold):'#122440',j===3?aqua:cream,1.5);
  if(age>=0&&age<1080){
   g.save();g.globalAlpha=1-age/1080;
   const cx=j===3?w*.53:u,cy=j===3?h*.43:v;
   for(let q=1;q<=3;q++)disk(cx,cy,(age*.08+q*8)*k,'#0000',j===3?gold:aqua,2);
   starBurst(g,cx,cy,19*k,'#fffac9');g.restore()
  }
 }
 if(answer>=0){
  g.fillStyle='rgba(255,233,171,'+starEase((answer-940)/770)+')';g.fillRect(0,0,w,h)
 }
}
function closingFireworks(w,h,t){
 const k=Math.min(w,h)/344;
 for(let j=0;j<8;j++){
  const life=(t+j*830)%3260;
  const x=w*(.09+.83*((j*39)%79)/79),y=h*(.09+(j*17%53)*.009);
  const col=[aqua,'#ff96aa','#ffe689','#c2b6ff'][j%4];
  if(life<600){
   const y0=h*.64-(h*.64-y)*starEase(life/600);
   skyLine(g,x,y0,x,y0+10,col,1.2);
   starBurst(g,x,y0,3,col);continue
  }
  const f=(life-600)/1570;
  if(f>=1)continue;
  g.save();g.translate(x,y);g.scale(k,k);g.globalAlpha=1-f*f;
  starHalo(g,0,0,58*(.42+f),col+'65');
  for(let i=0;i<27;i++){
   const a=i*2.4+j,r=(35+16*Math.sin(i*31))*(1-Math.pow(1-f,4)),dx=r*Math.cos(a),dy=r*Math.sin(a);
   skyLine(g,dx*.84,dy*.84+32*f*f*.82,dx,dy+32*f*f,col,1.6);
   disk(dx,dy+32*f*f,i%3?1.4:2,'#fffed3')
  }
  g.restore()
 }
}
function festivalScene(w,h,t,titles){
 dawnBay(w,h,t,true);closingFireworks(w,h,t);
 const k=Math.min(w/330,h/281),r=pencil(g),y=h*.83;
 r(0,y-3,w,h*.19,'#482f54');
 for(let i=0;i<8;i++){
  r(0,y+i*9,w,7,i%2?'#985450':'#844853');r(0,y+i*9,w,1,'#efad73');
  for(let j=0;j<5;j++)r(j*112+(i%2)*47,y+i*9,2,7,'#40283d')
 }
 for(let i=0;i<2;i++){
  const x=w*(i?.925:.075);
  box(x-6,y-37*k,12,49*k,3,'#372540',gold,1.5);
  box(x-7,y-44*k,14,19,3,'#ffc14d',cream,2);starHalo(g,x,y-39*k,42*k,'#ffd36abc')
 }
 g.save();g.translate(w/2,y+7*k);g.scale(k*1.83,k*1.83);g.imageSmoothingEnabled=false;
 const a=starEase(t/2300);
 towns.drawLead(g,25,4,'left',t);
 for(let [name,x,dir] of [['lyra',-56,'right'],['riven',57,'left'],['hero',0,'down'],['labGuide',-23,'right']]){
  const moving=Math.abs(x)>40&&a<1;
  drawActor(g,name,x*(moving?1.89-.89*a:1),name==='labGuide'?4:0,t<3450?dir:'down',moving?1+Math.floor(t/160)%2:0,t)
 }
 g.restore();
 if(titles){
  const fade=starEase((t-2200)/1250);
  g.save();g.globalAlpha=fade;
  sourceGradient(w,h,[[0,'#10123e77'],[.3,'#100f3982'],[.68,'#110c3800']]);
  const z=Math.min(w/357,h/306);
  g.translate(w/2,h*.326);g.scale(z,z);
  for(let s of [-1,1]){
   skyLine(g,s*49,-44,s*108,-44,gold,1.5);starBurst(g,s*108,-44,5,gold)
  }
  text('SCANBORN',0,-44,14,gold,'center',900);
  text('The Lost Chart',0,1,36,'#251937','center',900);
  text('The Lost Chart',0,-3,36,'#fff5d4','center',900);
  text('T H E    E N D',0,37,16,aqua,'center',900);
  g.restore();
  if(t<860){g.fillStyle='rgba(255,233,171,'+(1-starEase(t/860))+')';g.fillRect(0,0,w,h)}
 }
}
;
