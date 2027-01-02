
// ── origin-land.js ──
'use strict';
// The Wellspring. The island footprint supplies both water reflections and
// collision geometry. Moving light, fish, petals and cascades are drawn later.
const wellArtwork=(()=>{
 const {sin,cos,PI,sqrt,abs,floor,round,min,max,pow}=Math,TAU=PI*2;
 const ink='#181e48',indigo='#273360',shade='#434c85',dusk='#626ca0',mauve='#8f88b0',
  slate='#637d9d',silver='#95b4ca',ice='#c7e8e3',ivory='#fff4da',white='#fffef5',
  oak='#443356',amber='#9b5849',brass='#d9914e',gold='#ffca64',butter='#fff19d',
  blue='#12466b',bay='#096a88',pool='#0a97a1',aqua='#1dcbb9',mint='#86f7d1',foam='#dcffed',
  pine='#184b59',leaf='#277676',jade='#43ae89',grass='#8ad691',lime='#dcf69b',
  berry='#853c75',rose='#d15983',blush='#f894ac',peach='#ffbfbb',petal='#ffe2dc';
 function canvas(W,H,seed){
  const w=W*16,h=H*16,X=w/2,cv=tileCanvas(w,h),c=cv.getContext('2d'),rng=prng(seed),n=m=>floor(m*rng());
  const im=c.createImageData(w,h),pix=new Uint32Array(im.data.buffer),rgba=new Uint8Array(4),value=new Uint32Array(rgba.buffer),palette=Object.create(null);
  const solid=new Set(),blocked=new Set(),lights=[],stars=[],falls=[],flowers=[],blossoms=[],rays=[],waterMask=new Uint8Array(w*h);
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
  function ribbon(x,y,u,v,hue=gold){
   const len=abs(u-x);
   for(let j=0;j<=len;j++){
    const d=j/len,q=x+d*(u-x),s=y+(v-y)*d+sin(d*PI)*len*.21;
    r(q,s,1,2,oak);r(q,s,1,1,hue);
    if(j%9===4){r(q,s,1,5,gold);disk(q,s+6,2,2,amber);r(q-1,s+5,2,2,butter)}
   }
  }
  function sky(level,my,rad){
   gradient(0,level,['#171e4d','#273c77','#5757a0','#987ec0','#ebaac7','#ffd298']);
   for(let i=0;i<18;i++){
    const x=n(w),y=n(level*.66),a=n(117)+42,k=mix('#b0b8ef',i%2?blush:aqua,.37);
    for(let j=0;j<a;j++){
     const u=x+j,v=y+floor(6*sin(j*.021+i)-j*.279);if(v>=0&&u<w)r(u,v,1,2,mix(pix[v*w+u],k,.25))
    }
   }
   for(let i=0;i<w*1.35;i++){
    const x=n(w),y=n(level*.85);
    if(n(15)){r(x,y,n(4)?1:2,1,n(3)?ice:peach);continue}
    glint(x,y,1+n(3),ivory);stars.push([x,y,n(200)])
   }
   for(let j=0;j<5;j++){
    const y=n(level*.43),x=n(w);
    for(let z=0;z<37;z++)if(x-z>=0&&y+z*.4>0){
     const k=floor(y+z*.4);r(x-z,k,1,1,mix(foam,pix[w*k+x-z],z/38))
    }
   }
   // The moon shines through its gilt astrolabe.
   for(let y=0;y<level;y++)for(let x=max(0,X-rad*3);x<min(w,X+rad*3);x++){
    const d=sqrt((x-X)**2+(y-my)**2);
    if(d<rad*3)pix[y*w+x]=mix(pix[y*w+x],butter,.56*(1-d/(rad*3))**2)
   }
   disk(X,my,rad+1,rad+1,peach);disk(X,my,rad,rad,butter);disk(X,my-3,rad-4,rad-3,white);
   for(let j=0;j<29;j++){
    const x=n(rad*2)-rad,y=n(rad*2)-rad;
    if(x*x+y*y<(rad-10)**2)disk(X+x,my+y,n(6)+1,n(3)+1,'#fff9df')
   }
   arc(X,my,rad+9,rad+9,butter);arc(X,my,rad+15,rad+15,peach);
   for(let i=0;i<48;i++){
    const a=i*PI/24,v=i%6?rad+20:rad+28;
    line(X+cos(a)*(rad+15),my+sin(a)*(rad+15),X+cos(a)*v,my+sin(a)*v,gold);
    if(i%6===0)glint(X+cos(a)*(v+4),my+sin(a)*(v+4),4,white)
   }
   for(let i=0;i<w/13;i++){
    const x=n(w),y=round(my*.92+n(level-my)),s=8+n(33);
    if(y<my+rad*.7&&abs(x-X)<rad+43)continue;
    for(let j=0;j<6;j++)disk(x+n(43),y-n(12),s,2+n(5),i%2?'#d398c1':'#eaa6bf');
    for(let j=0;j<5;j++)r(x-s+n(14),y+n(9)-6,2*s+n(30),1,j%2?peach:petal)
   }
  }
  function horizon(){
   sky(221,99,51);
   for(let k=0;k<3;k++){
    const b=[174,195,211][k],p=['#917bab','#655d96','#384678'][k];
    for(let x=0;x<w;x+=2){
     const y=round(b-(.31+min(1,abs(x-X)/147))*(15+11*sin(x/56+k*5)+10*sin(x/14+k*2)+n(6)));
     r(x,y,2,222-y,p);
     if(n(14)===0)r(x,y-8,2,11,p)
    }
   }
   function distant(x,y,s){
    const p=shade;
    r(x-3*s,y-95*s,6*s,91*s,p);r(x-s,y-113*s,2*s,21*s,brass);
    for(let j=0;j<4;j++){
     const a=(24-j*4)*s,v=y-j*19*s;
     r(x-a*.59,v-22*s,a*1.18,s*24,p);
     for(let k=-1;k<=1;k++)r(x+k*6*s-s,v-13*s,2*s,7*s,gold);
     for(let k=-a;k<=a;k++){
      const l=abs(k/a),d=(13*(1-l)+l**6*4)*s;
      r(x+k,v-17*s-d,1,4*s+d*.54,p);r(x+k,v-17*s-d,1,1,peach)
     }
    }
   }
   for(let [x,y,s] of [[50,206,.86],[202,193,1.12],[281,220,.65],[377,184,.45],[734,190,.63],[887,206,1.1],[1038,218,.7]])distant(x,y,s);
   for(let k=0;k<3;k++)for(let x=-6;x<w;){
    const width=6+n(17),v=208+k*11+floor(7*sin(x*.031+k))-n(17),len=22+n(16);
    r(x,v,width,len,k===0?shade:k===1?indigo:blue);r(x+2,v,3,len-4,k===0?dusk:k===1?slate:bay);
    disk(x+width/2,v,width*.85,8,pine);disk(x+width/2,v-4,width*.78,6,leaf);
    r(x,v-9,width,2,jade);x+=width
   }
  }
  function poolFloor(level){
   gradient(level,h,['#1e6185','#108597','#166a93','#1c5282','#203b72','#15274f']);
   const swatches=Array.from({length:64},(_,j)=>mix('#1b3263','#1ddad1',j/63));
   for(let y=level;y<h;y+=3){
    for(let x=0;x<w;x+=4){
     const z=sin(x*.028+y*.044+sin(x*.041)*2)+sin(y*.18-x*.02)*.61+.73*sin(x*.091+sin(y*.13)*2);
     const i=floor(13+6*z+25*(h-y)/(h-level));
     r(x,y,4,3,mix(swatches[max(0,i)],pix[y*w+x],.43))
    }
   }
   for(let j=0;j<w*(h-level)/70;j++){
    const x=n(w),y=level+n(h-level);
    if(abs(x-X)<15+.21*(y-level)&&n(5)===0)r(x,y,3+n(24),1,mix(pix[y*w+x],butter,.64));
    else r(x,y,2+n(16),1,mix(pix[y*w+x],n(4)?aqua:ice,.2+rng()*.15))
   }
  }
  function waterfall(x,y,a,b){
   const p=[bay,pool,'#26bfcb','#64e5df',mint,foam];
   for(let u=0;u<a;u+=2){
    const q=n(4)+1;
    r(x+u,y,2,b,p[q]);r(x+u,y+n(b/2),1,b*.54,p[q+1]);
    for(let j=0;j<8;j++)r(x+u,y+n(b),1,3+n(10),p[q+1])
   }
   disk(x+a/2,y+b,a*.87,10,pool);
   for(let z=0;z<29;z++)disk(x+n(a),y+b-n(10),2+n(9),2+n(6),p[n(3)+3]);
   arc(x+a/2,y+b,a*.95,13,mint);falls.push([x,y,a,b]);
   glow(x+a/2,y+b,a*1.12,'#58fff38a')
  }
  function lily(x,y,a,flower=false){
   disk(x,y+2,a,a*.46,blue);disk(x,y,a,a*.43,pine);disk(x,y-1,a-1,a*.39,leaf);
   arc(x,y-1,a-2,a*.38,grass,1,PI,PI*1.77);
   for(let j=0;j<a;j++)r(x+j,y-1+j*.24,2,1,bay);
   if(!flower)return;
   for(let j=0;j<7;j++){
    const dir=(j-3)/3;
    for(let i=0;i<11;i++){
     const u=x+dir*i*.93,v=y-1-i*(1-.6*abs(dir)),k=sin(i*PI/11)*3;
     r(u-k,v,k*2+1,1,i<3?berry:i<5?rose:i<9?blush:petal)
    }
   }
   glint(x,y-5,3,butter);glow(x,y-7,23,'#ffaacc81');flowers.push([x,y-5,n(500)])
  }
  function grassTuft(x,y,f=false){
   for(let k=-2;k<3;k++){
    const u=x+k*2;r(u,y-5,2,6,leaf);
    line(u,y-3,x+4*k,y-9+n(5),k%2?grass:jade,2)
   }
   if(f){
    for(let s of [-1,1]){disk(x+s*3,y-7,3,3,rose);disk(x+s*4,y-9,2,2,petal)}
    glint(x,y-8,2,butter);flowers.push([x,y-8,n(90)])
   }
  }
  function driftRock(x,y,a){
   const b=a*.83;
   for(let j=0;j<b;j++){
    const z=floor(a*(1-j/b)**.67);
    r(x-z,y+j,z*2+1,1,indigo);r(x-z*.9,y+j,z*1.1,1,slate);r(x-z*.6,y+j,z*.33,1,silver);
    r(x+z*.43,y+j,z*.25,1,shade)
   }
   disk(x,y,a,a*.3,pine);disk(x,y-3,a*.95,a*.25,jade);
   for(let j=0;j<4;j++){
    const u=x+n(a*1.5)-a*.75;
    line(u,y,u,y+n(a),leaf,2);grassTuft(u,y-2,j===0)
   }
   ribbon(x-3,y+b-3,x+5,y+b);
   gem(x,y+b+9,3,6,mint);glow(x,y+b+9,17,'#46ffe76a')
  }
  function tiles(a,b,u,v,on=true){
   for(let x=a;x<=u;x++)for(let y=b;y<=v;y++){
    const k=x+','+y;if(on)solid.add(k);else solid.delete(k)
   }
  }
  function wall(x,y,a,b){tiles(floor(x/16),floor(y/16),floor((x+a-1)/16),floor((y+b-1)/16),false)}
  function flag(x,y,bright=false){
   const p=bright?[silver,ice,'#e4eee4',ivory]:['#598b94','#8cb5b4','#a4c9be','#b7d5c1'];
   r(x,y,16,16,p[0]);r(x+1,y+1,15,15,p[1+n(2)]);r(x+1,y+1,15,1,p[3]);
   r(x+3,y+2,1+n(7),1,p[3]);r(x+1+n(9),y+8+n(5),4,1,p[1]);
   if(n(11)===0)for(let i=0;i<4;i++)r(x+i*2,y+15-i*2,3,1,p[0])
  }
  function track(a,b,u,v){
   const side=u-a>v-b;
   for(let x=a;x<=u;x++)for(let y=b;y<=v;y++)if(solid.has(x+','+y)){
    flag(x*16,y*16,true);
    if(side&&(y===b||y===v)){r(x*16,y*16+(y===b?1:14),16,1,brass);r(x*16+7,y*16+(y===b?0:13),3,3,gold)}
    if(!side&&(x===a||x===u)){r(x*16+(x===a?1:14),y*16,1,16,brass);r(x*16+(x===a?0:13),y*16+7,3,3,gold)}
   }
  }
  function island(a,b,u,v,d=3){
   const X=(u+a+1)*8,Y=(b+v+1)*8,A=(u-a+1)*8,B=(v-b+1)*8;
   const cut=x=>max(0,d-min(x-a,u-x)),inside=(x,y)=>x>=a&&x<=u&&y>=b+cut(x)&&y<=v-cut(x);
   disk(X,Y+23,A+6,B+13,blue);arc(X,Y+23,A+8,B+14,pool,2);
   for(let x=a;x<=u;x++){
    const y=(v+1-cut(x))*16,k=x*16;
    for(let j=0;j<16;j+=4){
     const s=15+n(10);
     r(k+j,y,4,s,blue);r(k+j,y,3,s-3,n(2)?shade:indigo);r(k+j,y,1,s-6,slate);
     r(k+j,y+s,4,1,aqua)
    }
    for(let j=0;j<3;j++){
     const z=k+n(15),s=5+n(20);r(z,y,2,s,pine);
     for(let v=1;v<s;v+=4)r(z+(v%8===1?-1:1),y+v,3,3,v%8===1?leaf:jade)
    }
   }
   for(let x=a;x<=u;x++)for(let y=b;y<=v;y++)if(inside(x,y)){
    const i=x*16,j=y*16;solid.add(x+','+y);
    flag(i,j);
    if(!inside(x,y-1)||!inside(x,y+1)||!inside(x-1,y)||!inside(x+1,y)){
     r(i,j,16,16,leaf);r(i+1,j+2,14,13,jade);
     for(let z=0;z<10;z++)r(i+n(13),j+n(14),3,2,n(4)?grass:lime)
    }
    if(!inside(x,y+1))r(i,j+13,16,3,pine)
   }
   for(let x=a;x<=u;x++)for(let k of [-1,1]){
    const y=k<0?b+cut(x):v-cut(x);
    if(n(4))grassTuft(16*x+8,16*y+12,!n(3))
   }
  }
  function bridge(a,b,len,vertical=false,moon=false){
   const x=16*a,y=16*b,l=len*16;
   tiles(a,b,a+(vertical?2:len-1),b+(vertical?len-1:2));
   const s=(i,j,A,B,k)=>vertical?r(x+j,y+i,B,A,k):r(x+i,y+j,A,B,k);
   s(0,-2,l,53,indigo);s(0,0,l,48,slate);
   for(let i=0;i<l;i+=8){
    s(i,0,7,48,moon?blue:silver);s(i,3,7,42,moon?bay:ice);s(i,9,7,30,moon?pool:ivory);
    s(i,8,7,1,brass);s(i,39,7,1,brass);s(i,17,1,9,moon?aqua:white);
    if(i%16){s(i+2,11,3,3,moon?mint:gold);s(i+2,34,3,3,moon?mint:gold)}
   }
   for(let j of [-4,46]){
    s(0,j,l,6,indigo);s(0,j+1,l,3,brass);s(0,j+1,l,1,butter);
    for(let k=5;k<l-3;k+=16){s(k-1,j-1,7,8,ink);s(k,j,5,6,gold);s(k+1,j+1,3,4,ivory)}
   }
  }
  function trim(x,y,a,b=6){
   rect(x,y,a,b,amber);r(x,y,a,b-2,gold);r(x+1,y,a-2,1,butter);
   r(x+2,y+2,a-4,1,brass);
   for(let j=3;j<a-2;j+=9)r(x+j,y+1,2,2,ivory)
  }
  function column(x,y,a,b){
   rect(x,y,a,b,slate);r(x+1,y,a-3,b,silver);r(x+2,y,a*.59,b,ice);r(x+3,y,a*.34,b,ivory);
   r(x+2,y,1,b,white);r(x+a-4,y,1,b,dusk);
   if(a>=12){r(x+7,y,1,b,silver);r(x+8,y,1,b,ivory)}
   trim(x-3,y+2,a+6);trim(x-2,y+b-7,a+4)
  }
  function stairs(x,y,a,b){
   rect(x-a,y,a*2,b,slate);
   for(let j=0;j<b;j+=5){
    r(x-a,y+j,a*2,4,silver);r(x-a,y+j,a*2,2,ice);r(x-a+1,y+j,a*2-2,1,ivory)
   }
   for(let k of [-a-6,a])column(x+k,y-2,7,b+4)
  }
  function stoneLamp(x,y,tall=false){
   wall(x-5,y-3,10,4);disk(x,y,12,4,pine);disk(x,y-2,9,4,silver);
   const k=tall?33:12;
   column(x-4,y-k-5,9,k+3);y-=k+4;
   trim(x-9,y-4,19);rect(x-7,y-18,15,14,amber);r(x-5,y-17,11,12,gold);
   r(x-4,y-16,8,10,butter);r(x-2,y-15,4,8,white);r(x,y-17,1,11,amber);
   for(let j=0;j<8;j++){
    const z=11-j;r(x-z,y-19-j,z*2+1,1,ink);r(x-z+2,y-19-j,z*2-3,1,j%4===2?jade:bay)
   }
   gem(x,y-28,2,3,gold);glow(x,y-10,29,'#ffc658ad')
  }
  function sakura(x,y,s=1,flip=1){
   const X=u=>x+round(u*s)*flip,Y=v=>y+round(v*s);
   const branch=(u,v,a,b,d,k=oak)=>line(X(u),Y(v),X(a),Y(b),k,max(1,round(d*s)));
   wall(x-12*s,y-12*s,24*s,12*s+1);
   disk(x,y,s*36,s*9,pine);disk(x-2,y-4,32*s,7*s,jade);
   for(let j=0;j<6;j++){
    const dx=round((j-2.5)*10);
    branch(-5,-16,dx,-5+n(5),4,oak);branch(-5,-18,dx,-7+n(5),2,amber)
   }
   const limbs=[[-6,-14,-17,-41,14],[-17,-41,-7,-61,12],[-7,-61,-24,-79,7],[-17,-39,8,-54,10],[8,-54,29,-52,6],
    [29,-52,42,-70,5],[-13,-36,-41,-47,7],[-41,-47,-53,-65,4],[-38,-45,-32,-66,5],[-7,-48,0,-99,6],[13,-51,21,-74,5],[21,-74,39,-81,4]];
   for(let [u,v,a,b,d] of limbs){
    branch(u,v,a,b,d+2,ink);branch(u,v,a,b,d,oak);branch(u+1,v-1,a+1,b-1,d*.3,'#98567c')
   }
   for(let j=0;j<7;j++)grassTuft(X(n(57)-28),Y(-3),j===1||j===4);
   function plume(u,v,w,h){
    const p=['#643361','#af4a83','#e37b9f','#ffafba',petal,white];
    for(let z=0;z<4;z++){
     const m=w*(1-z*.11),a=X(u-2*z),b=Y(v-z*5);
     disk(a,b,round(m*s),round((h-z)*s),p[z]);
     for(let j=0;j<20;j++){
      const dx=rng()*2-1,dy=sqrt(max(0,1-dx**2))*(h-z);
      const x1=a+dx*m*s,y1=b+(j%2?1:-1)*(dy-2)*s;
      disk(x1,y1,(3+n(4))*s,(2+n(3))*s,p[z])
     }
    }
    for(let j=0;j<115;j++){
     const dx=n(w*2)-w,dy=floor((n(h*2+13)-h-15)*sqrt(1-(dx/w)**2));
     const a=X(u+dx-5),b=Y(v+dy-5),z=max(0,min(4,floor(2.8-dy/8+n(3)-1)));
     r(a,b,1+n(4),1+n(3),p[z]);if(!n(7))glint(a,b,1,p[z+1])
    }
    for(let j=0;j<6;j++){
     const a=X(u+(j%2?-1:1)*(w*.81+n(4))),b=Y(v+1),z=round((n(17)+6)*s);
     r(a,b,1,z,berry);
     for(let i=0;i<z;i+=3)disk(a+sin(i)*2,b+i,1+n(3),2,n(3)?blush:peach)
    }
   }
   for(let row of [[-44,-63,23,11],[39,-67,26,15],[12,-78,31,16],[-19,-78,34,16],[-2,-96,36,17],[29,-89,22,12]])plume(...row);
   blossoms.push([x,y,s,n(1000)])
  }
  function arch(x,y,a,b,d){
   const h=round(a*.91),z=y-b+h;
   for(let k of [-1,1]){
    const u=x+a*k;
    column(u-round(d/2),z,d,b-h);
    trim(u-d*.86,z-1,round(d*1.72),7);trim(u-d*.8,y-9,round(d*1.6),8)
   }
   for(let j=0;j<=d;j++){
    const m=a-d/2+j;
    const stone=[ink,brass,gold][j]||(j===d?ink:j<d*.46?slate:j<d*.6?silver:j===d-1?gold:ivory);
    arc(x,z,m,m*.91,stone,2,PI,TAU)
   }
   for(let k=1;k<12;k++){
    const t=PI*(1+k/12);
    line(x+(a-d*.46)*cos(t),z+(h-d*.46)*sin(t),x+(a+d*.4)*cos(t),z+(h+d*.4)*sin(t),brass);
    if(!(k%3))gem(x+a*cos(t),z+h*sin(t),3,5,aqua)
   }
  }
  function roof(x,y,a,b){
   for(let j=-a;j<=a;j++){
    const u=abs(j)/a,top=y-round((1-u)**2*b+b*.21*u**7),bt=y+round(9-10*u**6);
    r(x+j,top-1,1,bt-top+3,ink);r(x+j,top,1,bt-top,blue);
    r(x+j,top,1,round((bt-top)*.6),tealColor(j));
    r(x+j,top,1,1,tideColor(j));r(x+j,bt-4,1,3,j%3?brass:gold);r(x+j,bt-4,1,1,butter)
   }
   function tealColor(k){return k%5?bay:pool}
   function tideColor(k){return k%4?aqua:mint}
   for(let i=-3;i<=3;i++){
    const u=abs(i/3),q=x+i*a/3;
    line(x+i*2,y-b+4,q,y+3-u**6*9,i%2?gold:brass)
   }
   trim(x-a*.74,y+8,round(1.48*a));
   for(let s of [-1,1])gem(x+s*a,y-b*.23,3,6,aqua)
  }
  function dial(x,y,a,b){
   bowl(x,y,a,b,blue);arc(x,y,a-6,b-4,aqua);
   for(let k=0;k<48;k++){
    const t=k*PI/24,u=cos(t),v=sin(t)*b/a;
    if(k%4===0){
     const d=k%8===0?1:.57;
     for(let j=-7;j<=7;j++){
      const v1=sin(t),u1=cos(t),L=round((a-12)*d);
      line(x+L*u,y+L*v,x+u*7+v1*j,y+v*7-u1*j*b/a,j<0?mint:pool)
     }
    }else disk(x+u*(a-11),y+v*(a-11),1,1,gold)
   }
   bowl(x,y,round(a*.23),round(b*.23),pool);gem(x,y,6,7,mint)
  }
  function shrine(x,y){
   wall(x-46,y-66,92,67);
   bowl(x,y-3,55,10,dusk);bowl(x,y-9,51,9,silver);bowl(x,y-14,47,8,ivory);
   arch(x,y-17,36,77,12);
   for(let k of [-1,1]){
    const u=x+k*49;
    ribbon(x+k*25,y-85,u,y-77);line(u,y-83,u,y-53,gold);
    gem(u,y-54,4,8,pool);glow(u,y-54,21,'#71ffe1ad')
   }
   roof(x,y-98,52,24);gem(x,y-126,5,8,butter);
   bowl(x,y-55,28,28,indigo);
   for(let i=0;i<12;i++){const a=PI*i/6;disk(x+25*cos(a),y-55+25*sin(a),1,1,ivory)}
   stairs(x,y-9,21,14)
  }
  function gate(x,y){
   wall(x-93,y-74,186,74);disk(x,y,98,9,indigo);trim(x-94,y-10,189,8);
   for(let s of [-1,1]){
    const u=x+s*69;
    arch(u,y-13,19,76,10);column(u-7,y-62,14,46);trim(u-28,y-90,57);
    gem(u,y-60,7,12,mint);glow(u,y-60,29,'#68ffe176');
    roof(u,y-103,36,19);
    ribbon(u,y-128,x,y-137)
   }
   for(let j=-41;j<=41;j++){
    const d=round(57+35*sqrt(1-(j/41)**2));
    r(x+j,y-d,1,d,indigo);r(x+j,y-d,1,d*.58,shade);r(x+j,y-d,1,d*.26,slate)
   }
   arch(x,y-9,44,97,17);
   roof(x,y-108,64,27);
   gem(x,y-139,6,11,mint);glow(x,y-139,34,'#67fdec81');
   for(let j=-3;j<=3;j++){
    const u=x+j*8,v=y-77+abs(j)*4;
    r(u,v,1,49-abs(j)*6,brass);gem(u,y-31-abs(j)*4,2,4,gold)
   }
   bowl(x,y-49,18,18,indigo);gem(x,y-49,8,13,mint);
   stairs(x,y-10,33,21)
  }
  function waystone(x,y){
   wall(x-32,y-57,65,58);
   for(let j=0;j<3;j++)bowl(x,y-j*6,36-j*5,8,j===2?ivory:silver);
   for(let k of [-1,1]){
    for(let j=0;j<56;j++){
     const u=x+round(k*(13+12*sin(j*PI/46))),v=y-20-j;
     r(u-5,v,11,1,ink);r(u-4,v,9,1,silver);r(u-3,v,5,1,ivory);r(u+1,v,1,1,gold)
    }
    gem(x+k*9,y-73,4,8,aqua)
   }
   bowl(x,y-53,24,24,blue);
   arc(x,y-53,18,18,aqua);gem(x,y-53,8,13,mint);
   gem(x,y-91,5,10,butter);glow(x,y-53,51,'#61ffeb88');
   stairs(x,y-10,19,16)
  }
  // From the letter basin to the flood line. Keep these grounds on the same
  // canvas as the shrines so reflections, pathfinding and foot travel agree.
  function lagoon(){
   const tx=i=>16*i+8,ty=i=>16*i;
   function landing(i,j){
    const x=tx(i),y=ty(j);
    wall(x-32,y-35,64,35);
    disk(x,y-4,36,7,indigo);trim(x-33,y-11,66);
    rect(x-27,y-42,54,31,oak);rect(x-18,y-39,36,27,amber);
    for(let k of [-1,1]){
     column(x+22*k-5,y-43,10,34);
     rect(x+10*k-5,y-35,10,21,pool);r(x+10*k-3,y-34,4,19,mint);
     ribbon(x+37*k,y-54,x+24*k,y-39);
     gem(x+34*k,y-27,4,8,blush)
    }
    roof(x,y-54,39,22);gem(x,y-76,3,7,gold);
    bowl(x,y-49,16,16,'#b54065');
    r(x-3,y-59,7,21,white);r(x-10,y-52,21,7,white);
    r(x-9,y-52,5,1,butter);r(x-3,y-58,1,5,butter);
    glow(x,y-49,27,'#ff91ab68');stairs(x,y-9,11,12)
   }
   function envelope(x,y,a){
    rect(x-a,y-round(a*.6),2*a,round(a*1.2),peach,oak);
    for(let k of [-1,1]){
     line(x,y,x+a*k,y+a*.55,rose,2);line(x,y+3,x+a*k,y-a*.6,brass,2);
     line(x,y+1,x+a*k,y-a*.6,white)
    }
    for(let j=-a+3;j<=a-3;j++)r(x+j,y-round(a*.6)+1,1,round(.6*(a-abs(j))),ivory);
    disk(x,y+1,4,4,berry);disk(x,y,3,3,rose);glint(x-1,y-1,1,butter)
   }
   function postOffice(x,y){
    wall(x-57,y-51,114,51);
    disk(x,y-4,62,7,shade);
    rect(x-55,y-61,110,50,oak);trim(x-60,y-9,120);
    for(let k of [-1,1]){
     const u=x+35*k;
     rect(u-12,y-40,24,25,amber);
     for(let i=-1;i<2;i++)for(let j=0;j<2;j++){
      const a=u+8*i,b=y-38+j*11;
      rect(a-3,b,6,9,brass);r(a-3,b,5,4,peach);r(a-2,b+2,4,1,oak);r(a-1,b+6,2,2,gold)
     }
     column(u-5+17*k,y-55,10,44);
     column(u-4-17*k,y-50,8,39);
     roof(u,y-61,34,21);gem(u,y-83,4,6,gold);
     ribbon(x,y-95,u,y-81)
    }
    rect(x-15,y-43,30,34,berry);rect(x-11,y-37,22,27,rose);
    rect(x-8,y-30,16,4,ink,butter);r(x-1,y-20,3,3,gold);
    roof(x,y-79,46,28);gem(x,y-111,5,10,blush);
    for(let k of [-1,1])for(let i=0;i<4;i++){
     const a=x+k*(47-4*i),b=y-65+6*i;
     for(let j=0;j<5;j++)line(x,y-62+4*i+j,a,b-5+j,([ink,silver,ivory,white,gold])[j]);
    }
    bowl(x,y-57,23,23,berry);envelope(x,y-57,16);
    glow(x,y-57,35,'#ffc87c67');stairs(x,y-10,19,13)
   }
   // Prismatic daylight through an onion dome. Four meridians and the lead
   // seams catch the colour of the furnace, including inside the two wings.
   function glassworks(x,y){
    wall(x-89,y-80,178,80);
    function dome(u,v,a,h){
     for(let j=0;j<h;j++){
      const z=(j/h),d=round(a*sin(PI*(.54*z+.29*z*z))**.87);
      for(let i=-d;i<=d;i++){
       const f=i/max(d,1),t=abs(f);
       let q=t>.88?dusk:t>.53?bay:t>.29?pool:aqua;
       if(abs(f+.47)<.13||f<-.75)q=mint;
       if((i+2*j)%37<3)q=ice;
       r(u+i,v+j,1,1,mix(q,j<h*.43?white:blush,.19+.33*z))
      }
      for(let k of [-1,-.61,-.21,.21,.61,1]){
       r(u+k*d-1,v+j,3,1,indigo);r(u+k*d,v+j,1,1,k<0?butter:gold)
      }
      if(j===round(h*.59))trim(u-d-2,v+j,2*d+4,4)
     }
     trim(u-a*.68,v+h-3,round(1.36*a),5);gem(u,v-1,4,8,peach)
    }
    function furnace(u,v,a){
     rect(u-a,v-44,a*2,39,amber);trim(u-a-3,v-46,2*a+6,7);trim(u-a-4,v-10,2*a+8);
     for(let j=-a+6;j<a-5;j+=8){
      const l=round(10*sqrt(1-(j/a)**2));
      rect(u+j-3,v-24-l,6,l+11,rose);r(u+j-3,v-18-l,6,l+5,peach);r(u+j-2,v-15-l*.43,4,l*.43+2,butter)
     }
     glow(u,v-21,a*1.45,'#ff9268be')
    }
    for(let k of [-1,1]){
     const u=x+60*k;
     dome(u,y-101,29,56);furnace(u,y,26);column(u+25*k-4,y-46,9,39);
     ribbon(x,y-123,u,y-98)
    }
    dome(x,y-129,48,81);furnace(x,y,39);
    for(let k of [-1,1])column(x+k*33-6,y-53,13,46);
    arch(x,y-9,19,46,8);
    bowl(x,y-43,16,16,berry);gem(x,y-43,9,13,mint);
    glow(x,y-43,27,'#bafff3b3');stairs(x,y-10,17,13)
   }
   function choir(x,y){
    wall(x-81,y-80,162,80);
    for(let k of [-1,1])ribbon(x,y-128,x+k*79,y-93);
    for(let k=-5;k<=5;k++){
     const u=x+k*15,b=[113,96,80,64,70,85][abs(k)],v=y-b-9;
     column(u-6,v,12,b);trim(u-7,v+4,14,5);
     rect(u-5,v+13,10,11,bay);r(u-4,v+14,8,5,indigo);r(u-5,v+22,10,2,mint);
     bowl(u,v,6,3,pine);
     for(let i=0;i<4;i++)disk(u,v+30+i*8,2,2,blue);
     gem(u,v-11,3,6,k%2?gold:aqua);glow(u,v+15,19,'#86ffe789')
    }
    rect(x-79,y-30,158,26,pine);trim(x-82,y-33,164,6);
    for(let j=0;j<31;j++){
     const u=x-77+j*5;
     r(u,y-26,4,16,ice);r(u,y-26,4,12,white);
     if([1,2,4,5,6].includes(j%7))r(u-2,y-26,3,9,indigo)
    }
    trim(x-82,y-10,164);bowl(x,y-39,22,22,blue);
    rect(x-6,y-49,3,20,gold);rect(x+8,y-53,3,20,gold);
    for(let i=0;i<5;i++)line(x-6,y-49+i,x+10,y-53+i,butter);
    disk(x-10,y-30,6,4,gold);disk(x+4,y-34,6,4,gold);
    glow(x,y-39,30,'#54eff297');stairs(x,y-10,16,13)
   }
   // A clock face is the only intact part of the submerged terminal.
   function quay(x,y){
    wall(x-73,y-36,146,36);
    for(let k of [-1,1]){
     const u=x+66*k;
     column(u-8,y-60,17,55);roof(u,y-71,23,16);
     ribbon(x,y-86,u,y-73);
     for(let i=0;i<4;i++){
      const a=u-8+n(14),b=y-62+n(28);
      r(a,b,2,14+n(14),pine);r(a,b,2,12,jade)
     }
    }
    trim(x-81,y-19,162);trim(x-79,y-8,158);
    bowl(x,y-48,41,41,shade);bowl(x,y-48,35,35,blue);
    arc(x,y-48,30,30,pool,2);
    for(let j=0;j<60;j++){
     const t=j*PI/30;
     if(j%5===0)line(x+cos(t)*25,y-48+sin(t)*25,x+cos(t)*30,y-48+sin(t)*30,butter,2);
     else r(x+cos(t)*29,y-48+sin(t)*29,1,1,ice)
    }
    for(let u of [-19,19])line(x,y-48,x+u,y-(u>0?58:61),ivory,3);
    gem(x,y-48,4,6,blush);gem(x,y-93,6,10,mint);glow(x,y-48,47,'#7bf7ed86');
    for(let j=0;j<15;j++){
     const u=x+n(135)-67,v=y-n(9)-3;
     if(abs(u-x)>20)lily(u,v,6+n(6),!(j%4))
    }
    stairs(x,y-11,15,15)
   }
   function ferry(x,y){
    // Red-lacquered tile roof, long lantern rail and a spare place at the bow.
    disk(x,y-14,121,13,blue);arc(x,y-14,124,16,aqua,2);
    for(let k of [-1,1]){
     const a=x+k*94;
     column(a-3,y-101,7,69);gem(a,y-106,4,9,gold);
     ribbon(x,y-139,a,y-99);
     for(let i=0;i<3;i++){
      const u=a-k*(i*17+5),v=y-86+(i%2)*8;
      r(u,v-18,1,23,gold);disk(u,v,6,9,berry);disk(u,v-1,5,7,rose);
      r(u-2,v-6,5,11,gold);r(u,v-6,1,10,white);glow(u,v,16,'#ff8364aa');
      for(let q of [-8,6])r(u-3,v+q,7,3,brass)
     }
    }
    rect(x-50,y-86,100,45,oak);
    for(let i=-2;i<=2;i++){
     const u=x+i*20;
     rect(u-8,y-77,16,27,peach);
     r(u-7,y-76,14,20,butter);r(u-1,y-77,2,27,brass);r(u-8,y-63,16,2,brass);
     glow(u,y-60,28,'#ffb8767c')
    }
    trim(x-58,y-48,116,6);roof(x,y-91,67,28);gem(x,y-121,4,9,gold);
    rect(x-1,y-148,3,28,gold);
    for(let i=1;i<30;i++){
     const a=y-149+sin(i*.19)*2;
     r(x+i,a,1,17-i*.29,berry);r(x+i,a+1,1,14-i*.29,rose);r(x+i,a+2,1,1,blush)
    }
    glint(x+12,y-142,4,butter);
    for(let i=-123;i<=123;i++){
     const s=abs(i)/123,a=y-45-round(21*s**6),b=y-6-round(51*s**6);
     r(x+i,a,1,b-a,ink);r(x+i,a+3,1,b-a-6,oak);r(x+i,a+4,1,b-a-15,berry);
     r(x+i,a+2,1,3,gold);r(x+i,a+2,1,1,butter);r(x+i,b-6,1,2,brass)
    }
    for(let j=-5;j<=5;j++){
     const u=x+j*19,v=y-26-11*(j/5)**4;
     bowl(u,v,5,5,blue);glint(u,v,2,foam)
    }
    for(let k of [-1,1])gem(x+121*k,y-66,4,9,mint);
    stairs(x,y-28,14,32);
    for(let i of [-16,16])line(x+i,y-27,x+i*2,y-3,gold,2)
   }
   function mooring(x,y,k){
    const p=k?peach:ice;
    disk(x,y,34,7,blue);arc(x,y,36,9,aqua);
    for(let i=-30;i<31;i++){
     const t=(i/30)**2;
     r(x+i,y-13-t*7,1,15-9*t,ink);r(x+i,y-12-t*7,1,11-7*t,amber);
     r(x+i,y-11-t*7,1,3,gold)
    }
    rect(x-2,y-61,4,47,oak);
    for(let j=0;j<37;j++){
     const a=round(j*.58),v=y-60+j;
     r(x+3,v,a+1,1,j%9?p:brass);r(x+3,v,a*.4+1,1,j%9?ivory:gold);
     r(x-3-a,v,a,1,j%9?p:brass)
    }
    gem(x,y-62,2,4,blush);glow(x,y-28,23,'#ffcd7856')
   }
   function reedBed(x,y,a,b){
    disk(x,y,a,b,pine);disk(x,y-3,a-2,b-2,leaf);arc(x,y-1,a,b,jade);
    for(let j=0;j<a;j++){
     const u=x-a+n(2*a),v=y-4+n(b)-b*.5,z=n(12)+8;
     line(u,v,u+2,v-z,n(2)?lime:grass);
     if(j%4)continue;
     r(u+1,v-z-3,3,8,amber);r(u+1,v-z-3,2,5,brass);r(u+1,v-z-4,1,2,butter)
    }
   }
   function flowerBed(i,j,a){
    const x=tx(i),y=ty(j)+10;
    wall(x-a,y-7,a*2,13);
    rect(x-a,y-6,a*2,12,slate);trim(x-a-2,y-1,2*a+4,4);r(x-a,y-9,2*a,9,pine);
    for(let k=0;k<2*a-4;k+=4){
     const u=x-a+k+2,v=y-6-n(5);
     disk(u,v,5,4,jade);disk(u,v-3,4,4,k%3?rose:blush);glint(u-1,v-4,2,k%3?peach:ivory)
    }
   }
   function gardenPool(i,j,a,b,reeds){
    const x=tx(i),y=ty(j)+8;
    for(let v=-b;v<=b;v++){
     const m=round(a*sqrt(1-(v/(b+.1))**2));
     for(let u=-m;u<=m;u++){
      const p=x+u*16,q=y+v*16;
      tiles(i+u,j+v,i+u,j+v,false);
      r(p-8,q-8,16,16,pool);
      for(let z=0;z<9;z++){
       const l=p+n(12)-7,f=q+n(12)-7;
       r(l,f,4,1,n(2)?aqua:bay)
      }
      if(abs(u)===m||abs(v)===b){
       if(reeds)reedBed(p,q,9,4);
       else lily(p,q,10,n(4)===0)
      }
     }
    }
    if(!reeds)lily(x,y,16,true);
    else lily(x+3,y,11,true)
   }
   function glassSpire(i,j,h){
    const x=tx(i),y=ty(j)+10;
    wall(x-10,y-5,20,5);
    bowl(x,y-3,14,5,pool);
    for(let k=-1;k<=1;k++){
     const u=x+k*9,v=y-(k?14:h);
     for(let z=0;z<y-4-v;z++){
      const d=min(6,round(z*.55));
      r(u-d,v+z,2*d+1,1,shade);r(u-d+1,v+z,2*d-1,1,k?rose:pool);
      r(u-d+2,v+z,d-1,1,k?blush:mint);r(u-d+2,v+z,1,1,white)
     }
    }
    trim(x-14,y-7,28,5);glint(x-2,y-h+10,4,ivory);glow(x,y-14,26,'#6dffff8a')
   }
   function fruitStand(i,j,p){
    const x=tx(i),y=ty(j)+7;
    wall(x-27,y-19,54,24);rect(x-27,y-13,54,17,amber);
    for(let k of [-1,1])column(x+k*24-2,y-36,5,34);
    for(let k=0;k<3;k++){
     const u=x+k*16-24;
     rect(u,y-16,15,11,oak);
     for(let n=0;n<7;n++){
      const v=u+3+(n%4)*3+(n>3?2:0),w=y-9-(n>3?5:1);
      disk(v,w,2,2,[grass,gold,blush][k]);r(v-1,w-1,1,1,white)
     }
    }
    trim(x-28,y-3,56,5);rect(x-30,y-49,60,19,oak);
    for(let k=0;k<10;k++){
     const u=x-30+k*6,b=k%2?p:ivory;
     r(u,y-48,6,19,b);
     r(u,y-47,6,7,k%2?mix(p,white,.38):white);
     disk(u+2,y-29,3,4,ink);disk(u+2,y-30,3,4,b)
    }
    trim(x-31,y-53,62,4)
   }
   // The flood has left the colonnades visible through the water. Bake a
   // translucent copy below the ripples. The dry quays are drawn over it.
   const band=w*16*99,under=pix.slice(band,w*16*138);
   for(let k of [-1,1]){
    const u=X+k*103;arch(u,ty(109),57,109,16);
    for(let z=0;z<5;z++){
     const a=X+k*(47+z*49),v=ty(134)+round(z*7);
     column(a-13,v-85,27,89);trim(a-18,v-87,36,11);disk(a,v,21,5,slate)
    }
   }
   for(let i=0;i<under.length;i++){
    const j=i+band;
    if(under[i]!==pix[j])pix[j]=tint(under[i],pix[j],.28+.1*sin(floor(j/w)*.31))
   }
   for(let [x,y,a,b] of [[44,75,22,4],[42,77,19,6],[25,77,23,6],[9,100,21,5],[46,102,18,4],[1,145,21,5],[65,147,16,5]]){
    reedBed(tx(x),ty(y),a,b)
   }
   for(let [i,j] of [[1,65],[66,65],[17,74],[52,74],[21,98],[47,98],[2,118],[67,118],[7,122],[61,122],[29,158],[39,158]]){
    const x=tx(i),y=ty(j);
    driftRock(x,y,23);waterfall(x-9,y,18,45+n(20))
   }
   for(let [i,j] of [[21,58],[48,59],[4,75],[26,80],[61,74],[25,92],[45,96],[2,102],[21,102],[47,104],
    [18,112],[50,110],[8,123],[61,124],[28,132],[41,132],[22,142],[48,146],[2,155],[65,155]]){
    for(let z=0;z<14;z++)lily(tx(i)+n(95)-47,ty(j)+n(44)-22,6+n(9),z%6===0)
   }
   for(let [i,j,k] of [[20,63,0],[48,72,1],[25,97,1],[44,105,0],[21,132,1],[45,137,1],[16,147,0],[51,147,0]])mooring(tx(i),ty(j),k);

   // Three independent approaches from the northern shrine islands.
   island(3,56,17,70,3);island(22,59,46,74,4);island(50,56,65,71,3);
   island(3,78,22,97,4);island(46,78,65,97,4);island(27,82,41,99,5);
   island(3,104,16,117,3);island(21,109,47,126,4);island(52,104,65,117,3);
   island(5,126,20,141,3);island(48,125,64,141,3);
   island(6,149,17,155,2);island(52,149,62,155,2);island(23,144,45,155,3);
   for(let args of [
    [9,56,11,70],[57,56,59,71],[33,59,35,74],[11,65,58,67],[28,64,30,68],
    [6,66,8,88],[60,66,62,88],[12,85,14,97],[54,85,56,97],[33,82,35,98],[6,87,62,89],[7,88,9,93],[59,88,61,93],
    [12,104,14,117],[54,104,56,117],[9,113,59,115],[33,113,35,124],[24,115,26,120],
    [9,126,11,141],[57,125,59,141],[10,132,16,134],[52,132,58,134],
    [11,151,57,153],[33,144,35,152]
   ])track(...args);
   for(let args of [
    [9,48,9,true],[33,52,9,true],[57,48,9,true],[17,65,6],[46,65,5],
    [6,70,10,true],[33,74,9,true],[60,71,9,true],[22,87,6],[41,87,6],
    [12,97,8,true],[54,97,8,true],[28,97,13,true,true],[38,97,13,true,true],
    [16,113,6],[47,113,6],[9,117,10,true,true],[57,117,9,true,true],
    [9,141,9,true],[57,141,9,true],[17,151,7],[45,151,8]
   ])bridge(...args);
   // Dog-leg boardwalks between the quay and the outlying lighthouse gardens.
   for(let i of [17,48]){
    bridge(i,121,14,true,true);
    bridge(i===17?17:43,121,8,false,true);
    bridge(i===17?12:48,132,i===17?8:9,false,true)
   }
   dial(552,1064,40,24);dial(552,1416,38,22);
   dial(552,1942,57,35);dial(552,2422,47,27);
   for(let [i,j,s,k] of [[5,57,.79,1],[15,59,.78,-1],[24,61,.66,1],[43,60,.82,-1],
    [61,57,.84,-1],[8,68,.53,1],[44,72,.57,-1],[52,69,.63,1],
    [3,81,.61,1],[21,79,.56,-1],[32,84,.59,1],[47,79,.58,1],[65,80,.58,-1],
    [5,104,.55,1],[63,105,.61,-1],
    [22,112,.73,1],[46,112,.69,-1],[13,127,.85,1],[56,126,.74,-1],
    [9,149,.73,1],[60,149,.72,-1],[25,147,.67,1],[44,147,.74,-1]]){
    sakura(tx(i),ty(j)+9,s,k)
   }
   for(let args of [[11,61,33],[40,63,28],[27,72,24],[56,69,25],[13,58,24],[34,92,44],[12,108,31],[57,108,24],[29,119,21],[39,119,21],[14,139,22],[54,139,22],[30,154,28],[38,154,28]])flowerBed(...args);
   for(let [i,j] of [[4,68],[14,61],[23,67],[37,64],[43,71],[61,65],[30,74],[38,74],
    [5,90],[20,90],[48,90],[63,90],[31,86],[37,86],[32,98],[36,98],
    [6,114],[62,114],[26,112],[42,112],[31,123],[37,123],[10,135],[59,133],
    [8,152],[60,152],[29,148],[39,148]]){
    stoneLamp(tx(i),ty(j)+10,j%2===0)
   }
   for(let [i,j] of [[18,63],[48,63],[24,84],[44,84],[18,110],[50,110],[14,145],[54,145]]){
    const x=tx(i),y=ty(j);
    bowl(x,y,17,6,leaf);column(x-7,y-46,14,45);gem(x,y-49,6,10,j%2?blush:mint);
    glow(x,y-51,27,'#81edff97')
   }
   for(let [i,j] of [[1,111],[67,111],[2,138],[66,138]]){
    const x=tx(i),y=ty(j);
    driftRock(x,y-5,21);
    column(x-16,y-69,32,65);trim(x-23,y-72,46);rect(x-14,y-101,28,29,oak);
    for(let k=-1;k<=1;k++){
     const u=x+k*9;
     rect(u-3,y-98,6,22,gold);r(u-2,y-97,4,19,butter)
    }
    roof(x,y-111,26,15);gem(x,y-127,4,8,blush);
    glow(x,y-86,47,'#ffd587b3')
   }
   for(let args of [[7,60,2,1,true],[39,71,2,1,false],[16,93,2,1,false],[51,93,2,1,true],[7,114,2,1,false],[60,114,2,1,true],[13,129,2,1,false],[56,129,2,1,true]])gardenPool(...args);
   for(let args of [[4,84,33],[6,95,38],[18,85,32],[18,96,28],[21,88,42],[11,92,30]])glassSpire(...args);
   for(let [i,j] of [[64,86],[49,84],[48,94],[58,96],[58,85],[64,91],[51,86],[53,96]]){
    wall(tx(i)-7,ty(j)+1,14,14);reedBed(tx(i),ty(j)+9,15,7)
   }
   fruitStand(15,64,rose);fruitStand(39,62,bay);fruitStand(54,64,rose);
   fruitStand(30,93,bay);fruitStand(38,96,rose);fruitStand(14,151,rose);fruitStand(55,151,bay);
   postOffice(tx(29),ty(64));glassworks(tx(13),ty(84));choir(tx(55),ty(84));
   quay(tx(34),ty(113));ferry(tx(34),ty(144));
   for(let args of [[41,46],[55,60],[8,93],[60,93],[25,120],[40,151]])landing(...args)
  }
  function snapshot(){return pix.slice()}
  function finish(base,from){
   // Ripples are applied only to open water below the last stone on each bank.
   for(let i=from*w;i<pix.length;i++)waterMask[i]=pix[i]===base[i]?1:0;
   // The water mask has consumed the snapshot. Reuse it for reflections.
   base.set(pix);
   const dry=base,wave=Array.from({length:1850},(_,i)=>round(sin(i*.11)*2));
   for(let x=0;x<w;x++){
    let start=0;
    for(let y=from;y<h;y++){
     const k=y*w+x;
     if(!waterMask[k]){start=y;continue}
     const d=y-start;
     if(!start||d>72||y<from+4||(x*11+y*19)%17===0)continue;
     const u=x+wave[(y*8+x)%1850]+(x*y)%4-2,v=start-round(d*1.42);
     if(u<0||u>=w||v<from-50||waterMask[v*w+u])continue;
     pix[k]=tint(dry[k],dry[v*w+u],(.4-d*.005)*(.68+rng()*.31))
    }
   }
   c.putImageData(im,0,0);
   for(const a of lights)starHalo(c,...a);
   for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!solid.has(x+','+y))blocked.add(x+','+y);
   for(let i=0;i<w*h/1900;i++){
    const x=n(w-8)+4,y=from+n(h-from);
    if(waterMask[y*w+x])rays.push([x,y,n(491)])
   }
   return {cv,W,H,blocked,decor:[],surf:[],stars,falls,flowers,blossoms,rays}
  }
  return {r,rect,disk,arc,line,glow,glint,gem,bowl,ribbon,sky,horizon,poolFloor,waterfall,lily,grassTuft,driftRock,tiles,wall,flag,track,island,bridge,trim,column,stairs,stoneLamp,sakura,arch,roof,dial,shrine,gate,waystone,lagoon,snapshot,finish,n}
 }
 function landscape(){
  const {r,rect,disk,arc,line,glow,glint,gem,bowl,ribbon,horizon,poolFloor,waterfall,lily,grassTuft,driftRock,tiles,wall,track,island,bridge,trim,column,stairs,stoneLamp,sakura,arch,roof,dial,shrine,gate,waystone,lagoon,snapshot,finish,n}=canvas(69,160,915331);
  horizon();poolFloor(236);
  for(let x of [24,135,248,770,836,1031]){
   const y=211+n(7),a=40+n(27),b=62+n(74);
   waterfall(x,y,a,min(b,x===24||x===1031?46:x===135?79:115))
  }
  const base=snapshot();
  for(let [x,y,a] of [[83,188,26],[316,153,33],[761,124,27],[988,177,32],[43,570,18],[1048,642,24]])driftRock(x,y,a);
  for(let [x,y] of [[317,365],[856,361],[56,653],[1029,771],[337,853],[791,807],[560,893],[362,596],[758,577],[83,886],[971,530],[483,386],[632,401]]){
   for(let j=0;j<10;j++)lily(x+n(87)-43,y+n(58)-29,5+n(10),j===2||j===5)
  }
  for(let j=0;j<84;j++)lily(n(1104),410+n(501),5+n(9),j%7===4);
  island(23,16,45,22,2);
  island(24,28,44,38,3);
  island(4,25,16,35,3);island(52,25,64,35,3);
  island(4,41,16,48,2);island(52,40,64,48,2);
  island(23,43,45,52,3);
  track(27,19,41,21);track(27,20,29,36);track(39,20,41,36);track(24,34,44,36);track(33,33,35,51);
  track(7,31,15,33);track(53,31,61,33);
  track(9,29,11,45);track(57,29,59,45);
  track(7,44,16,46);track(23,45,45,47);track(52,44,61,46);
  track(25,46,27,49);
  bridge(27,22,7,true,true);bridge(39,22,7,true,true);
  bridge(15,31,11);bridge(43,31,11);
  bridge(9,35,7,true);bridge(57,35,6,true);
  bridge(15,44,10);bridge(44,44,10);bridge(33,38,6,true);
  // The moon pools are connected by an inset gold line.
  dial(552,760,66,45);
  dial(552,572,40,23);
  for(let [x,y] of [[65,406],[298,450],[799,398],[1040,471],[298,675],[806,659]]){
   bowl(x,y,13,5,pool);column(x-6,y-58,13,57);gem(x,y-61,5,10,aqua);glow(x,y-61,22,'#adffe989')
  }
  // Flowering trees shelter the foot of each causeway.
  for(let [x,y,s,k] of [[401,282,1.04,1],[701,273,1.16,-1],[98,441,1.01,1],[233,428,.71,-1],
    [993,447,1.06,-1],[881,435,.79,1],[396,485,.63,-1],[708,483,.63,1],
    [84,696,.83,1],[1021,705,1.08,-1],[715,830,.57,-1],[341,647,.69,1],
    [34,890,1.32,1],[1080,896,1.34,-1],[1046,371,.7,-1],[53,370,.8,1]])sakura(x,y,s,k);
  for(let [x,y] of [[29,802],[1001,845],[852,864],[340,457]]){
   driftRock(x,y,24);column(x-7,y-44,15,43);gem(x,y-53,4,7,gold)
  }
  gate(552,296);shrine(168,458);shrine(936,458);shrine(552,522);waystone(424,759);
  for(let [x,y,l] of [[417,331,1],[687,331,1],[487,331],[617,331],[225,493],[878,494],[409,540],[697,540],[510,595],[594,595],
    [68,532],[1018,522],[95,748],[234,700],[867,737],[978,747],[492,803,1],[612,803,1],[483,725],[617,726],[379,785],[638,829]])stoneLamp(x,y,!!l);
  wall(990,409,11,30);
  lagoon();
  return finish(base,236)
 }
 function sanctuary(){
  const {r,rect,disk,arc,line,glow,glint,gem,bowl,ribbon,sky,poolFloor,waterfall,lily,grassTuft,tiles,wall,flag,trim,column,stairs,stoneLamp,sakura,arch,dial,snapshot,finish,n}=canvas(27,26,78203);
  sky(225,100,73);poolFloor(184);
  for(let d of [-1,1]){
   const x=d<0?28:365;
   waterfall(x,96,39,163);waterfall(x+d*33,141,21,145);
   for(let k=0;k<9;k++)lily(x+n(80)-24,n(155)+275,n(8)+6,k%3===0)
  }
  const base=snapshot();
  // A bridge of moving stars, visible under the clear blue floor.
  for(let y=11;y<=22;y++)for(let x=3;x<=23;x++){
   const d=abs(13-x),q=abs(y-16);
   if(d+q>12||d>9||y>20&&d>3)continue;
   const u=x*16,v=y*16;flag(u,v,true);
   if(y<=12)continue;
   tiles(x,y,x,y)
  }
  const X=216,Y=259;
  bowl(X,Y,141,82,blue);
  for(let j=0;j<680;j++){
   const u=n(274)-137,v=n(159)-79;
   if((u/137)**2+(v/79)**2>1)continue;
   if(!n(18))glint(X+u,Y+v,1+n(2),n(2)?rose:mint);
   else r(X+u,Y+v,n(2)+1,1,n(4)?pool:foam)
  }
  for(let j=0;j<5;j++){
   const a=round([133,126,91,47,33][j]);
   arc(X,Y,a,a*.563,[mint,gold,aqua,ice,brass][j])
  }
  for(let i=0;i<96;i++){
   const a=i*PI/48,u=cos(a),v=sin(a)*.565,z=i%4?129:118;
   line(X+132*u,Y+132*v,X+z*u,Y+z*v,i%4?pool:gold);
   if(!(i%12)){
    const q=112,off=i*PI/48+PI*.25;
    line(X+q*u,Y+q*v,X+q*cos(off),Y+q*sin(off)*.565,aqua,2);
    for(let j=-7;j<=7;j++)line(X+u*105,Y+v*105,X+40*u-j*sin(a),Y+40*v+j*cos(a)*.565,j>0?pool:mint)
   }
  }
  dial(X,Y,40,22);stairs(X,338,46,31);
  for(let k of [-1,1]){
   const u=X+k*150;
   arch(u,209,34,129,13);
   for(let j=0;j<3;j++){
    const x=u+(j-1)*17,y=79-14*(1-abs(j-1));
    line(x,0,x,y,gold);gem(x,y,3,7,mint)
   }
   sakura(X+k*201,155,.85,k);
   for(let j=0;j<3;j++){
    const x=X+k*(112+22*j),y=201+j*31;
    column(x-8,y-76,17,79);gem(x,y-82,7,16,tideFor(j));
    wall(x-8,y-12,16,14);glow(x,y-78,34,'#74ffe6b0')
   }
   for(let j=0;j<3;j++){
    const x=X+k*(90+j*22),y=342-j*12;
    disk(x,y,20,8,pine);grassTuft(x,y,true);grassTuft(x+10,y,false)
   }
   stoneLamp(X+84*k,326,true);
   ribbon(u,66,X+64*k,32)
  }
  function tideFor(i){return i===1?peach:aqua}
  for(let j=0;j<4;j++){
   const v=201-6*j;
   bowl(216,v,80-5*j,7,j%2?ivory:shade)
  }
  bowl(216,178,75,16,bay);arc(216,178,61,11,mint);
  for(let k=0;k<22;k++)r(189+n(55),176+n(6),2+n(7),1,mint);
  for(let j=0;j<2;j++)arc(216,111,102-j*6,99-j*6,j?butter:brass,2,PI*.86,PI*2.14);
  for(let j=0;j<=8;j++){
   const a=PI+j*PI/8;
   gem(216+99*cos(a),111+95*sin(a),4,8,j%2?aqua:peach)
  }
  return finish(base,184)
 }
 function view(c){
  const m=c.getTransform(),x0=-m.e/m.a-42,y0=-m.f/m.d-66;
  const x1=x0+c.canvas.width/m.a+84,y1=y0+c.canvas.height/m.d+132;
  return (x,y,r=0)=>x>x0-r&&y>y0-r&&x<x1+r&&y<y1+r
 }
 function livingWater(c,t,map,visible){
  const r=pencil(c);
  for(const [x,y,z] of map.stars){
   if(!visible(x,y))continue;
   const a=sin(t/550+z);
   if(a>.61)starBurst(c,x,y,3+a*2,butter)
  }
  for(const [x,y,z] of map.rays){
   if(!visible(x,y))continue;
   const a=sin(t/628+z);
   if(a<.38)continue;
   r(x+2*a,y,2+round(a*5),1,a>.94?'#effffbde':'#90ffecc2');
   if(a>.96)r(x+4,y-1,1,3,'#d7ffddee')
  }
  for(const [x,y,a,b] of map.falls){
   if(!visible(x,y,b))continue;
   for(let j=0;j<25;j++){
    const d=(j*.231+t/(1050+j*30))%1,u=round(x+(j*13)%(a-1));
    if(d<.87)r(u,y+d*b,1,2+j%9,'#e6ffffc4');
    const s=(j*.17+t/840)%1;
    r(u+sin(j)*s*14,y+b-21*sin(s*PI),2,j%2?2:3,white)
   }
   for(let j=0;j<2;j++){
    const p=(t/2400+j*.5)%1;
    starDisc(c,x+a/2,y+b+1,a*(.65+.5*p),7+10*p,null,'rgba(187,255,246,'+(1-p)*.9+')')
   }
  }
  for(const [x,y,z] of map.flowers){
   if(!visible(x,y))continue;
   const k=sin(t/600+z);if(k>.67)starBurst(c,x,y,3+k*2,butter)
  }
  // Blossom drift is seeded for each tree so a pan never shifts the petals.
  for(const [x,y,a,z] of map.blossoms){
   if(!visible(x,y,115))continue;
   for(let j=0;j<11;j++){
    const p=(t/(5500+j*180)+.177*j+z*.01)%1;
    const u=x+a*(48*sin(j*3.77+z)+18*sin(p*6+j*.6)),v=y+a*(145*p-84);
    const color=p>.9?'#ffc5dc89':j%2?petal:blush;
    r(u,v,2+round(cos(t/390+j)),2,color);r(u+1,v-1,2,1,color)
   }
  }
 }
 function koi(c,t,x,y,k){
  const a=sin(t/3400+x),d=a>0?1:-1,u=x+cos(t/3400+x)*32,v=y+6*sin(t/1700+x);
  c.save();c.translate(round(u),round(v));c.scale(d,1);
  const r=pencil(c);
  const col=k%2?'#fba667':'#e2f7f2';
  for(let i=-5;i<=5;i++){
   const z=round(sqrt(31-i*i)*.52);
   r(i,-z,1,2*z+1,col);if((i===2||i===1||i===-3))r(i,-z,1,2*z,rose)
  }
  r(-8,2*sin(t/245+k)-2,2,5,col);r(-6,0,2,1,col);r(4,-1,1,1,blue);c.restore()
 }
 function lens(c,t,x,y,key,lit){
  const r=pencil(c),colors=lit?['#298ba3','#6cead7','#daffef']:['#293560','#445e88','#92c2cc'];
  starDisc(c,x,y,23,23,colors[0]);starDisc(c,x,y,20,20,indigo,colors[1]);
  for(let j=0;j<6;j++){
   const a=t/4700+j*PI/3;
   r(x+cos(a)*17,y+sin(a)*17,1,1,white)
  }
  if(key==='north'){
   starDisc(c,x,y,13,13,lit?butter:silver);starDisc(c,x+5,y-4,11,11,indigo);
   starBurst(c,x+7,y-4,6,lit?white:ice)
  }else{
   const d=key==='west'?1:-1;
   for(let i=0;i<2;i++){
    const u=x+(i?6:-6)*d,v=y+(i?3:-3);
    if(i){starDisc(c,u,v,7,7,colors[2]);starDisc(c,u+3,v-2,6,6,indigo)}
    else{
     for(let j=0;j<8;j++){const a=j*PI/4;r(u+8*cos(a)-1,v+8*sin(a)-1,2,2,lit?gold:silver)}
     starDisc(c,u,v,6,6,lit?gold:silver)
    }
   }
  }
  if(lit){
   starHalo(c,x,y,50,'#8effecd4');
   for(let j=0;j<8;j++){
    const a=(j*.18+t/3400)%1;
    starBurst(c,x+sin(j*11+t/850)*31,y+14-a*59,1+2*sin(a*PI),white)
   }
   starDisc(c,x,y+32,11,11,pool,white,2);
   for(let j=0;j<5;j++)r(x-6+j,y+31+j,3,3,white);
   for(let j=0;j<9;j++)r(x-2+j,y+35-j,3,3,white)
  }
 }
 // Instruments wake up as the letter crosses each bank. At the flood line
 // the water itself drops, leaving the clock face and the steps accessible.
 function southernLights(c,t,s,visible){
  const r=pencil(c);
  if(visible(472,968,107)){
   const q=t/1030;
   for(const k of [-1,1]){
    const v=965+sin(q)*3;
    for(let i=0;i<4;i++){
     const x=472+k*(22+i*5);
     r(x-1,v-i*4,3,2,ivory)
    }
   }
   if(s.letters)starBurst(c,472,967,5+sin(q)*2,butter)
  }
  if(visible(216,1270,117)){
   for(let j=0;j<19;j++){
    const p=(j*.23+t/(2404+j*68))%1,x=216+sin(j*7.3+p)*80,y=1330-(p*93);
    const z=round(3*sin(p*PI));
    if(z)starBurst(c,x,y,z,j%2?butter:white)
   }
  }
  if(visible(888,1270,128)){
   for(let j=0;j<5;j++){
    const k=j-2,p=(t/2600+.38*j)%1,v=1248+abs(k)*24-p*46;
    const u=888+k*30+6*sin(j+p*6);
    const col=p<.22||p>.91?'#acfff47c':foam;
    r(u,v-5,2,7,col);r(u+2,v-5,2,3,col);r(u-3,v,3,3,col)
   }
  }
  if(visible(552,1760,100)){
   const open=s.letters>=4,level=open?1797:1773;
   for(let k of [-1,1]){
    const edge=k>0?552:474;
    r(edge+(open&&k>0?19:0),level,open?59:78,1808-level,'#096a8899');
    for(let j=0;j<9;j++){
     const x=552+k*((open?34:17)+(j*23)%(open?39:54))+sin(t/780+j)*3,u=level+j*5%(open?9:26);
     r(x-4,u,5+j%7,1,j%3?aqua:mint)
    }
   }
   if(s.letters>=4)starBurst(c,552,1760,6+sin(t/650)*2,white)
  }
  if(visible(552,2200,155)){
   for(const k of [-1,1]){
    for(let i=0;i<3;i++){
     const x=552+k*(89-i*17),y=2218+(i%2)*8;
     if(s.letters>=5?i!==1:i===1)starHalo(c,x,y,23+sin(i+t/443)*4,'#ffdf7696');
     else starDisc(c,x,y,5,8,'#321b4ebd')
    }
    for(let j=0;j<4;j++){
     const f=(j/4+t/5400)%1,u=552+k*(101+f*42),v=2165+j*20-f*15+sin(t/511+j)*2;
     r(u-5,v-6,11,12,oak);r(u-4,v-5,9,10,rose);r(u-2,v-5,5,9,butter);r(u,v-3,1,6,white);
     r(u-2,v+6,5,3,brass);r(u,v+9,1,4,gold);
     starHalo(c,u,v,16,'#ffc75988')
    }
   }
  }
 }
 function landscapeArt(c,t,s={},map=world){
  const visible=view(c),r=pencil(c);
  livingWater(c,t,map,visible);
  southernLights(c,t,s,visible);
  for(const [x,y,key] of [[168,403,'west'],[936,403,'east'],[552,467,'north']]){
   if(visible(x,y))lens(c,t,x,y,key,s.lit?.includes(key))
  }
  for(let [x,y] of [[247,595],[315,801],[794,821],[195,832],[969,315],[744,662]]){
   if(visible(x,y))for(let k=0;k<3;k++)koi(c,t+k*430,x,y+8*k,k)
  }
  if(s.bridge){
   for(let k of [-1,1]){
    const x=552+k*96;
    r(x-23,352,46,112,'#8affee70');
    for(let j=0;j<7;j++){
     const v=451-(j*16+t/47)%99;
     for(let a=0;a<9;a++){
      r(x-a,v+a*.72,2,1,foam);r(x+a,v+a*.72,2,1,foam)
     }
     if(j%2)starBurst(c,x+sin(j*11)*16,v,3,white)
    }
    starHalo(c,x,400,55,'#b5fcf58a')
   }
   for(let j=-34;j<=34;j++){
    const q=54+round(29*sqrt(1-(j/34)**2));
    r(552+j,294-q,1,q,abs(j)>30?pool:abs(j)>25?bay:indigo)
   }
   starHalo(c,552,258,67,'#45f7f2ce');
   for(let j=0;j<25;j++){
    const q=(j*.119+t/3200)%1;
    r(553+sin(j*47)*27,290-58*q,2,2,j%2?white:mint)
   }
   starBurst(c,552,253,13+sin(t/426)*4,foam)
  }
  if(!s.found){
   const x=152,y=714;
   starHalo(c,x,y,23,'#ff96cdad');
   for(let j=0;j<=12;j++){
    const a=round((12-j)*.72);
    r(x-a,y+3-j,2*a+1,1,berry);r(x-a+1,y+3-j,a,1,blush);r(x,y+3-j,a,1,petal)
   }
   for(let j=0;j<7;j++)for(let k of [-1,1]){
    r(x+k*j-1,y-j,3,4,rose);r(x+k*j-1,y-j,2,2,white)
   }
   starBurst(c,x+6,y-9,5+3*sin(t/296),white)
  }
  if(s.done){
   starHalo(c,552,758,65,'#fdf6939e');
   for(let j=0;j<5;j++){
    const a=j*PI*.4+t/1380;
    starBurst(c,552+cos(a)*42,757+sin(a)*27,5,butter)
   }
  }
 }
 function guardian(c,t){
  const s=progress.origin,visible=view(c);
  livingWater(c,t,world,visible);
  for(let j=0;j<24;j++){
   const a=j*PI/12+t/4200;
   starBurst(c,216+88*cos(a),105+83*sin(a),1.5+sin(j+t/690),j%2?white:butter)
  }
  for(let j=0;j<3;j++){
   const u=(t/2400+j/3)%1;
   starDisc(c,216,179,62*u+10,13*u+2,null,'rgba(205,255,255,'+(1-u)*.91+')')
  }
  for(let j=0;j<27;j++){
   const a=t/3900+j*.13;
   starBurst(c,216+cos(a)*(32+j*3),259+sin(a)*(19+j*1.62),1.4+sin(j+t/356),ice)
  }
  if(!s.won){
   const pic=images.Solmystra;
   if(!pic?.width)return;
   const scale=min(190/pic.width,165/pic.height),w=pic.width*scale,h=pic.height*scale;
   starDisc(c,216,178,54,7,'#12355297');
   c.save();c.imageSmoothingEnabled=true;c.drawImage(pic,216-w*.5,184-h+sin(t/690)*3,w,h);c.restore()
  }else{
   // A pearl floats just above the water. The three reflected stars mark
   // the calls repeated by the hatchling behind the glass.
   const y=112+sin(t/590)*4;
   starHalo(c,216,y,93,'#72ecffca');
   starDisc(c,216,y,38,38,pool,butter,3);
   starDisc(c,216,y,35,35,aqua,white,2);
   starDisc(c,213,y-5,30,30,mint);starDisc(c,211,y-8,26,26,foam);
   const p=images.Tideclaw;
   if(p?.width){
    const q=min(56/p.width,55/p.height);
    c.save();c.imageSmoothingEnabled=true;c.drawImage(p,216-q*p.width*.5,y-q*p.height*.5,q*p.width,q*p.height);c.restore()
   }
   starDisc(c,195,y-22,6,4,white);starBurst(c,189,y-26,10,white);
   for(let j=-1;j<=1;j++)starBurst(c,216+17*j,y+46-abs(j)*4,s.knocks>j+1?8:4,s.knocks>j+1?butter:ice)
  }
 }
 return {landscape,sanctuary,landscapeArt,guardian}
})();
function buildWellspring(){return wellArtwork.landscape()}
function drawWellspring(c,t,s,map=world){wellArtwork.landscapeArt(c,t,s,map)}
function buildSourceHall(){return wellArtwork.sanctuary()}
function drawSourceHall(c,t){wellArtwork.guardian(c,t)}
;

// ── origin.js ──
'use strict';
// Chapter 15. The order of the two banks comes from the Chapter 14 casting.
// The preview is an independent version of the same journey.
let originPreview=false;
// Both halves of the north walk share the same centreline. In Wellspring
// coordinates the exit arch in the Hall is at (34,0). Change origin only as
// feet reach the other side. A bookmark belongs to exactly one half.
const springSeam={x:21,z:-22};
const postCrew=[
 {kind:'postEda',name:'Eda · Heal',x:30,y:11,skin:'eira',action:'Heal'},
 {kind:'postNeri',name:'Neri · Supplies',x:38,y:11,skin:'merchant',action:'Shop'}
];
const postBox={kind:'postBox',name:'Moonbridge Post',x:36,y:10,type:'site',action:'Read',w:34,h:49};
const postDrops=[
 {kind:'postLetter0',name:'Sorting tray',x:31,y:64,area:'wellspring',title:'The Spare Seat',place:'Post Office',bit:1,
  text:'“Please keep the seat beside me empty. My daughter gets on at the last stop.” A boat is stamped over the address.',
  clue:'The postmaster has three trays. Which one takes a boat stamp?',
  options:['Glassworks','Ferry tickets','Lost property'],answer:1,
  result:'Two tickets slide out, still joined at the edge. The postmaster writes their names together on the same line.'},
 {kind:'postLetter1',name:'Riven’s letter',x:53,y:43,area:'wellspring',title:'Left in the Fold',place:'Riven · East terrace',bit:2,
  text:'Grandad’s handwriting shows through the paper, backwards. Someone has folded the address inside a lily.',
  clue:'“Grandad never used glue,” Riven says. “How can we read it without unfolding his last flower?”',
  options:['Hold it to the light','Peel off the stamp','Dip it in the lake'],answer:0,
  result:'“It’s our old house number.” Riven turns the lily in his fingers. “He was showing me the way back.”'},
 {kind:'postLetter2',name:'Poolside letter',x:10,y:14,area:'sourcehall',title:'The Smallest Reply',place:'Source Hall · Mirror pool',bit:4,
  text:'A tiny wet print covers the address. Underneath, someone drew three circles, the last one empty.',
  clue:'The first circle holds a print. The second holds its reflection. What belongs in the empty one?',
  options:['A postage stamp','A ticket','Your handprint'],answer:2,
  result:'Your palm touches the glass. A small paw presses back for a second. When it lifts, the envelope is dry.'}
].map(o=>({...o,type:'site',action:'Deliver',w:33,h:36}));
function postRecord(v){
 const bits=n=>Number.isInteger(n)&&n>=0&&n<=7?n:0;
 const carried=bits(v?.carried),delivered=bits(v?.delivered)&carried;
 return {carried,delivered,used:Math.min(postCount({delivered}),bits(v?.used))}
}
function postCount(p){return postDrops.filter(o=>p.delivered&o.bit).length}
function postKits(p){return postCount(p)-p.used}
function postActive(){return inOrigin()&&progress.origin.arrived&&progress.origin.bridge}
function postDestinations(){
 if(!postActive())return [];
 const p=progress.origin.mail;
 return postDrops.filter(o=>o.area===scene&&(p.carried&o.bit)&&!(p.delivered&o.bit))
}
function postObjects(){return postActive()?[...(scene==='wellspring'?[postBox]:[]),...postDestinations()]:[]}
function onSpringDeck(x,y){
 return scene==='wellspring'?(y>=9&&y<=18&&Math.abs(x-34)<=1||y>=10&&y<=13&&x>=29&&x<=39):
  scene==='sourcehall'&&y>=23&&y<=32&&Math.abs(x-13)<=1
}
function deckClear(x,y){
 return postActive()&&(scene!=='wellspring'||!(y===10&&x===36||y===11&&(x===30||x===38)))
}
function springPassageHere(kind){
 return postActive()&&(scene==='wellspring'?kind==='sourceGate':kind==='sourceExit')
}
let springWalk=null;
function guideSpring(after=null){
 if(!postActive())return;
 if(modal)closePanel();
 const north=scene==='wellspring';
 const end=north?loc(34,9):loc(13,32);
 walkTo(end);
 if(!routeTarget||!same(routeTarget,end))return;
 springWalk={end:routeTarget,after};
 City3.facePassage?.(north)
}
function springNavigate(area,key){
 if(!postActive())return;
 if(scene===area)return go(key);
 guideSpring(()=>go(key))
}
function springTransfer(){
 const north=scene==='wellspring',job=springWalk;
 const auto=!!routeTarget,after=job?.end===routeTarget?job.after:null;
 const dx=north?-springSeam.x:springSeam.x,dy=north?-springSeam.z:springSeam.z;
 const next=north?'sourcehall':'wellspring';
 for(const o of [player,follower,guideTile])if(o){o.x+=dx;o.y+=dy}
 clearRoute();
 scene=next;progress.area=scene;world=chart(scene);
 City3.shiftCoast?.(dx,dy,next);chartHost.musicLocation?.(scene,-1);
 remember(true);toast(north?'Source Hall':'The Wellspring',1900);
 if(!auto)return;
 // Navigating to the counter from the Hall goes directly to the counter.
 if(after?.post){after();return}
 const end=north?loc(13,19):loc(34,20);
 route=pathTo(player,[end])||[];routeTarget=route.at(-1)||null;
 if(after)arrive=after
}
function walkToPost(kind){
 if(scene==='wellspring')return go(kind);
 const finish=()=>go(kind);finish.post=true;guideSpring(finish)
}
function springDeckClick(x,y){
 if(!postActive())return false;
 const north=scene==='wellspring';
 if(onSpringDeck(x,y)){walkTo(loc(x,y));return true}
 if(!north&&y>=32&&y<=35&&x>=8&&x<=18){
  const u=x+springSeam.x,v=y+springSeam.z;
  const obj=[...postCrew,postBox].find(o=>o.x===u&&o.y===v);
  if(obj)walkToPost(obj.kind);else{const finish=()=>walkTo(loc(u,v));finish.post=true;guideSpring(finish)}
  return true
 }
 if(north&&y<9&&y>=-3&&Math.abs(x-34)<=1||!north&&y>=32&&y<=42&&Math.abs(x-13)<=1){
  guideSpring();return true
 }
 return false
}

const originStops={wellspring:[34,49],sourcehall:[13,19]};
const inOrigin=(id=scene)=>id==='wellspring'||id==='sourcehall';
const sentHome=()=>progress.kiln.call==='home';
const shrineOrder=call=>call==='home'?['west','east','north']:['east','west','north'];
const mirrorNames={west:'West shrine',east:'East shrine',north:'Moon shrine'};
function newOrigin(){
 return {mail:postRecord(),letterVersion:1,letters:0,stamps:[],rivals:[],landings:[0],used:0,arrived:false,met:false,lit:[],bridge:false,won:false,knocks:0,answer:false,done:false,found:false,flower:false}
}
function restoreOrigin(data,ready,call){
 const s=newOrigin(),v=data.origin;
 if(!ready||v?.arrived!==true||!['home','below'].includes(call))return s;
 s.arrived=true;s.met=v.met===true;
 if(s.met&&Array.isArray(v.lit)){
  // Only a prefix of the correct branch can be active after a reload.
  for(const key of shrineOrder(call)){
   if(v.lit[s.lit.length]!==key)break;
   s.lit.push(key)
  }
 }
 // Returning Seekers who have linked a shrine keep their old checkpoint.
 // The five recovered scenes are available from the Spring map for replay.
 springLetters.restore(s,v);
 if(s.letters<5)s.lit=[];
 s.bridge=s.lit.length===3&&v.bridge===true;s.won=s.bridge&&v.won===true;
 if(s.bridge)s.mail=postRecord(v.mail);
 if(s.won&&Number.isInteger(v.knocks)&&v.knocks>=0&&v.knocks<=3)s.knocks=v.knocks;
 s.answer=s.knocks===3&&v.answer===true;
 s.done=s.answer&&v.done===true;
 s.found=v.found===true;s.flower=s.found&&s.met&&v.flower===true;
 return s
}
function originChart(id){
 if(id==='sourcehall')return maps.sourcehall||(maps.sourcehall=buildSourceHall());
 return maps.wellspring||(maps.wellspring=buildWellspring())
}
function originBeings(){
 return scene==='wellspring'?[...(postActive()?postCrew:[]),...springLetters.people(),{kind:'springLyra',skin:'lyra',x:36,y:44},{kind:'springRiven',skin:'riven',x:54,y:43}]:[]
}
function originSites(){
 const s=progress.origin,site=(kind,name,x,y,w,h,action)=>({kind,name,x,y,w,h,action,type:'site'});
 if(scene==='sourcehall')return [
  site('sourceExit','Wellspring',13,22,92,20,'Walk'),
  {...site('keeperLight',s.won?'Mirror pool':'Solmystra',13,12,165,160,s.won?'Listen':'Meet'),type:'guardian'}];
 return [
  ...springLetters.items(),
  ...(s.done?[site('ascentGate','Skylark Lodge',64,32,65,70,'Walk')]:[]),
  site('moonstone','Route 14',26,48,79,109,'Return'),
  site('westMirror','West shrine',10,29,113,131,'Link'),
  site('eastMirror','East shrine',58,29,113,131,'Link'),
  site('northMirror','Moon shrine',34,33,118,132,s.lit.length===3&&!s.bridge?'Wake':'Link'),
  site('sourceGate','Source Hall',34,19,191,144,s.bridge?'Walk':'Inspect'),
  ...(s.found?[]:[site('petal','A folded petal',9,44,20,22,'Pick up')])
 ]
}
function originGoal(){
 const s=progress.origin,goal=(target,title)=>({target,title});
 if(scene==='sourcehall'){
  if(s.done)return goal('sourceExit','Leave for Dawn Ascent');
  return goal('keeperLight',!s.won?'Face Solmystra':s.answer?'See the sky gate':s.knocks?'Finish the call':'Reach the hatchling')
 }
 if(!s.met)return sentHome()?goal('springLyra','Meet Dr. Lyra'):goal('springRiven','Find Riven');
 if(s.letters<5)return springLetters.next();
 if(s.lit.length<3){
  const next=shrineOrder(progress.kiln.call)[s.lit.length];
  return goal(next+'Mirror','Link the '+mirrorNames[next].toLowerCase())
 }
 if(!s.bridge)return goal('northMirror','Wake the bridge');
 if(!s.done)return goal('sourceGate','Walk into Source Hall');
 return goal('ascentGate','Walk to Skylark Lodge')
}
function originLog(){
 const s=progress.origin;
 return [[s.met,sentHome()?'Meet Lyra at the spring':'Meet Riven by the terrace'],
  [s.letters===5,'The Unsent Letter  ·  '+s.letters+'/5'],
  ...shrineOrder(progress.kiln.call).map(k=>[s.lit.includes(k),mirrorNames[k]+(k==='north'?' and moonbridge':'')]),
  [s.won,'Pass Solmystra’s trial'],[s.done,s.answer?'Follow the fourth knock':'Send the first signal  ·  '+s.knocks+'/3'],
  [s.flower,'Extra  ·  A flower for the ferryman']]
}
function originRewards(){
 const s=progress.origin;
 return ['Shrines '+s.lit.length+'/3',s.flower?'Paper lily':s.found?'Folded petal':'',s.done?'Sky key':''].filter(Boolean)
}
function previewOrigin(){
 if(chartBeta)return;
 previewKiln();kilnPreview=false;originPreview=true;
 progress.roads.won.push(12);progress.roads.notes.push(12);
 progress.kiln={...newKiln(),arrived:true,met:true,supply:['west','east'],tuning:['west','east'],echoes:['west','east'],cooled:['west','east'],rung:true,won:true,done:true,call:'home'};
 progress.area='emberdeep';place('emberdeep',80,17,'down');
 openPanel('originIntro',{call:'home'})
}
function startOrigin(call,direct=false){
 if(!previewMode||!originPreview||modal?.type!=='originIntro'||!['home','below'].includes(call))return;
 progress.kiln.call=call;
 if(direct){progress.roads.won.push(13);progress.roads.petal={...newPetal(),step:10}}
 takeRoad(13);
 if(direct)crossMoonpetal(true)
}
function crossMoonpetal(east){
 if(!onRoad()||progress.roads.active!==13||!progress.kiln.done)return;
 if(!east)return shoreWalk('westRoad');
 if(!moonpetalWay.canCross())return go(roadGoal().target);
 if(progress.roads.won.includes(13)){remember(true);openPanel('moonWay',{started:now})}
}
function arriveAtSpring(){
 if(modal?.type!=='moonWay'||!onRoad()||progress.roads.active!==13||!moonpetalWay.canCross()||!progress.roads.won.includes(13)||!progress.kiln.done)return;
 const s=progress.origin,first=!s.arrived;s.arrived=true;
 enterRegion('wellspring',34,49,'up');toast(first?'Chapter 15  ·  The Origin of the Signal':'The Wellspring')
}
function springGuide(who,lines){
 const q=originGoal();
 talk(who,Array.isArray(lines)?lines:[lines],q.title,()=>go(q.target))
}
function meetOrigin(o){
 const s=progress.origin,home=sentHome(),guide=home?'lyra':'riven';
 switch(o.kind){
  case 'ascentGate':if(s.done)takeRoad(14);return;
  case 'moonstone':return takeRoad(13,true);
  case 'springLyra':case 'springRiven':{
   const lyra=o.kind==='springLyra',who=lyra?'lyra':'riven';
   if(!s.met){
    if(lyra!==home)return springGuide(who,home?'Lyra saw the signal from her lab. She’s waiting just north of the waystone.':'Riven followed the light through a tunnel to the east. He has something to show you.');
    s.met=true;remember();
    return springGuide(who,home?[
     progress.roads.petal?.step===10?'Your paper boat bumped against my lab window. Look down. Through the water I can see the same window, long before I was born.':'That knock on the lab window came from here. Look down. In the water I can see my lab, long before I was born.',
     'A smaller paw pushed a red envelope through the glass. There’s a picture of a boat where the address should be.',
     'The old post office is south of us. Take the envelope there. I’ll keep my light on.'
    ]:[
     progress.roads.petal?.step===10?'There’s your paper boat. Read the name on the hull from this side. Backwards, just like the one under the bell.':'That name you found under the bell? I followed it all the way here. It’s written backwards, like someone wrote it from inside the lake.',
     'That’s Grandad’s writing. He put a red envelope inside the boat. Look at the corner. The stamp is still wet.',
     'He used to sort letters at the post office south of here. Let’s see if we can get this one open.'
    ])
   }
   if(lyra&&s.done)return openPanel('originEnd');
   if(!lyra&&s.flower)return openPanel('originFlower');
   if(!lyra&&s.found){
    return talk('riven',[
     'Grandad used to make these on night crossings. He’d fold a name into every flower. That way he’d know who was still out there.',
     progress.kiln.token?'That little hole lines up with the one in your ferry tag. There’s a name in the crease.':'That crease is just wide enough to hide a name. Hold it up to the light.'
    ],'Open the flower',()=>{s.flower=true;remember();openPanel('originFlower')})
   }
   if(!lyra&&s.done)return springGuide('riven','Look on the lily terrace to the west. One flower over there never opens.');
   if(s.letters<5)return springGuide(who,'The red envelope has a picture of the last ferry. Follow the letter south. You can ride back from any landing.');
   return springGuide(who,s.bridge?'The moonbridge reaches Source Hall. There’s a whole sky under the floor.':'If you get separated, walk against a stone. You’ll stay put while Tide keeps moving.')
  }
  case 'petal':
   if(s.found)return;
   s.found=true;remember();
   if(!s.met)return springGuide('riven','A paper petal, still dry. I can help you unfold it after we check the water.');
   return talk('riven',['That flower is made from a ferry timetable. I know that fold.'],'Find Riven',()=>go('springRiven'));
  case 'westMirror':case 'eastMirror':case 'northMirror':{
   const bank=o.kind.replace('Mirror','');
   if(!s.met)return springGuide(guide,'Two sets of footprints end at the water. Come and see what I’ve found.');
   if(s.letters<5)return springGuide(guide,'The glass is misted over. The last ferry has a lamp bright enough to read these steps.');
   if(bank==='north'&&s.lit.length===3&&!s.bridge)return raiseMoonBridge();
   if(!s.lit.includes(bank)&&bank!==shrineOrder(progress.kiln.call)[s.lit.length])return springGuide(guide,'The light hasn’t reached this shore. Follow the reflection to the first dark shrine.');
   return openReflection(bank)
  }
  case 'sourceGate':
   if(!s.bridge)return springGuide(guide,'Only a reflection. Wake the three shrines and the bridge will carry you across.');
   return guideSpring();
  case 'sourceExit':return guideSpring();
  case 'keeperLight':
   if(s.done)return openPanel('originEnd');
   if(s.answer)return showAwakening();
   if(s.won)return firstKnock();
   return talk('lyra',[
    'Solmystra is guarding the last minute before the ferry leaves. Solar Echo will throw your last hit back at you.',
    'When Solar Echo appears, open Tactics and use Quick Jab. Breaking the mirror charges Overload.',
    useHostArena()?'At half health, watch for Moonwake. Guard the wave, then strike while the mirror is open.':'Watch for the next echo after seven turns.'
   ],'Face Solmystra',()=>{
    if(scene!=='sourcehall'||!s.bridge||s.won)return;
    remember(true);openPanel('trainingBattle',{origin:true});beginTrainingBattle()
   })
 }
}
function raiseMoonBridge(){
 if(scene!=='wellspring'||progress.origin.lit.length!==3)return;
 openPanel('moonBridge',{started:now})
}
function bridgeArrived(){
 if(modal?.type!=='moonBridge'||scene!=='wellspring'||progress.origin.lit.length!==3)return;
 progress.origin.bridge=true;remember();
 // Start loading the guardian during the crossing dialogue on slower phones.
 images.Solmystra?.decode?.().catch(()=>{});
 springGuide(sentHome()?'lyra':'riven',sentHome()?[
  'I recognise those windows. That’s my lab in the water. The other side is the night the ferry turned back.',
  'There’s a hatchling below the hull. It can see us through the glass.'
 ]:[
  'There! Look at the writing from this side. The date belongs to the stone, but the scratches are fresh.',
  'That little one under the ferry is making them right now. It can see Tide.'
 ])
}
function endOriginBattle(won){
 if(scene!=='sourcehall'||modal?.type!=='trainingBattle'||!modal.origin)return;
 closePanel();stageFade=now;
 if(won===true&&progress.origin.bridge){progress.origin.won=true;remember();firstKnock()}
 else springLetters.regroup();
 draw()
}
function firstKnock(){
 const s=progress.origin;
 if(!s.won||scene!=='sourcehall')return;
 const play=()=>openPanel('threeKnocks',{started:now,last:-5000});
 if(s.knocks)return play();
 talk('lyra',[
  'There’s the red thread from the letter, caught on that tiny claw. Look at the notch. It’s Tide on the night of the flood.',
  'The ferry’s leaving. The hatchling is watching you and '+playerPartner()+'. It hasn’t learnt the call yet.',
  lyraMoment(15),
  'Tide remembers. See that claw against the glass? Put your hand beside it. We can still reach the boat.'
 ],'Touch the water',play);modal.pool=true
}
function tapSpring(){
 const s=progress.origin,d=modal;
 if(d?.type!=='threeKnocks'||!s.won||scene!=='sourcehall'||s.knocks>=3)return;
 if(!reduced&&now-d.last<300)return;
 d.last=now;s.knocks++;remember();sayLive('Knock '+s.knocks+' of 3')
}
function hearAnswer(){
 const s=progress.origin,d=modal;
 if(d?.type!=='threeKnocks'||s.knocks!==3||(!reduced&&now-d.last<2450))return;
 s.answer=true;remember();
 talk('lyra',[
  'The hatchling copied you. Three knocks on the hull. And there’s Abyssalord’s answer. The boat is turning!',
  'The ferryman’s wrapping his red scarf around little Tide. Look! That red thread was still on his claw the day I cut him out of the net.',
  'Now I know why he picked you. The day he tapped your scanner, he recognised your hand.',
  'One more light just came on. It’s behind the door Veyr sealed under Verdant Hollow.'
 ],'Follow the light',showAwakening);modal.pool=true
}
function showAwakening(){
 if(progress.origin.answer)openPanel('awakenGate',{started:now})
}
function takeSkyKey(){
 const s=progress.origin;
 if(modal?.type!=='awakenGate'||!s.answer)return;
 if(s.done)return openPanel('originEnd');
 if(globalThis.window?.FirstSignal?.retryVoss())return;
 talk(sentHome()?'lyra':'riven',sentHome()?[
  'The harbour relays are pointing up. The same door is opening in the sky above Genesis.',
  'I’ll warn the city. Take the sky key. This time all three of you can go through together.'
 ]:[
  'Every root in the Hollow is shaking. Something on the other side just knocked back. So loud I felt it in my teeth.',
  'The gate is above Genesis. Take the sky key. I’ll get everyone clear of the harbour.'
 ],'Keep the sky key',()=>{s.done=true;remember();openPanel('originEnd')})
}
;

// ── origin-paths.js ──
'use strict';
// Three paired 3 × 5 paths. The lower tunnel reflects the banks east to west.
// A step applies to both travellers, except where a stone stops one of them.
const pairedGardens=[
 {walls:[[0,13,14],[1,8,13]],goals:[1,0]},
 {walls:[[8,10,13],[9,10,12]],goals:[0,0]},
 {walls:[[3,5,8,14],[4,5,10,13]],goals:[2,1]}
];
const gardenDirections=['left','up','down','right'];
const gardenSymbol={left:'←',right:'→',up:'↑',down:'↓'};
function gardenConfig(key,call){
 const number=shrineOrder(call).indexOf(key);
 if(number<0)return null;
 const plan=pairedGardens[number],reflect=n=>call==='below'?n+2-2*(n%3):n;
 return {number,walls:plan.walls.map(arr=>arr.map(reflect)),goals:plan.goals.map(reflect),start:[12,14].map(reflect)}
}
function gardenStep(cfg,pair,dir){
 const [dx,dy]=dirs[dir];
 return pair.map((cell,i)=>{
  const col=cell%3+(i?-dx:dx),row=Math.floor(cell/3)+dy,dest=row*3+col;
  return col<0||col>2||row<0||row>4||cfg.walls[i].includes(dest)?cell:dest
 })
}
function atMoon(cfg,pair){return pair[0]===cfg.goals[0]&&pair[1]===cfg.goals[1]}
function gardenHint(cfg,pos){
 const key=p=>p[0]*15+p[1],queue=[[pos,null]],seen=new Set([key(pos)]);
 for(const [pair,first] of queue){
  if(atMoon(cfg,pair))return first;
  for(const dir of gardenDirections){
   const dest=gardenStep(cfg,pair,dir);
   if(!seen.has(key(dest))){queue.push([dest,first||dir]);seen.add(key(dest))}
  }
 }
 return null
}
function openReflection(bank){
 const s=progress.origin,cfg=gardenConfig(bank,progress.kiln.call);
 if(scene!=='wellspring'||!s.met||s.letters!==5||!cfg||cfg.number>s.lit.length)return;
 openPanel('mirrorWalk',{bank,cfg,pos:cfg.start,history:[],hint:'',msg:'',motion:null,solved:false,repeat:s.lit.includes(bank)})
}
function reflectMove(act){
 const d=modal;if(d?.type!=='mirrorWalk'||d.solved)return;
 const {cfg,pos,history}=d;
 d.msg='';
 if(act==='reset')return openReflection(d.bank);
 if(act==='hint'){
  d.hint=gardenHint(cfg,pos);
  sayLive('Move '+d.hint);return
 }
 d.hint='';
 if(act==='undo'){
  if(history.length){d.motion={from:pos,at:now};d.pos=history.pop()}
  return
 }
 if(!gardenDirections.includes(act))return;
 const next=gardenStep(cfg,pos,act);
 if(pos[0]===next[0]&&pos[1]===next[1]){
  d.msg='Both paths are blocked.';sayLive(d.msg);return
 }
 history.push(pos);d.pos=next;d.motion={at:now,from:pos,dir:act};
 if(!atMoon(cfg,next))return;
 d.solved=true;
 const s=progress.origin;
 if(!d.repeat&&cfg.number===s.lit.length){s.lit.push(d.bank);remember()}
 sayLive(mirrorNames[d.bank]+' linked in '+history.length+' moves.')
}
function nextReflection(){
 const d=modal;if(d?.type!=='mirrorWalk'||!d.solved)return;
 if(!progress.origin.bridge&&progress.origin.lit.length===3)return raiseMoonBridge();
 go(originGoal().target)
}
function gardenKeys(k,dir){
 if(k==='escape'){closePanel();return}
 const d=modal,enter=['enter','e',' '].includes(k);
 if(d.solved){if(enter)nextReflection();return}
 if(dir)reflectMove(dir);
 else if(k==='h')reflectMove('hint');
 else if(k==='r')reflectMove('reset');
 else if(k==='0')reflectMove('undo');
 else if(enter)reflectMove(d.hint||'hint')
}
function gardenSun(x,y,r){
 for(let i=0;i<8;i++){
  g.save();g.translate(x,y);g.rotate(i*Math.PI/4);
  shape([[0,-r*1.19],[-r*.21,-r*.71],[r*.21,-r*.71]],'#ffdb6e');g.restore()
 }
 disk(x,y,r*.64,'#ffad53','#fff09f',1.6);
 disk(x-r*.16,y-r*.2,r*.26,'#ffeb9b')
}
function gardenMoon(x,y,r){
 disk(x,y,r*.92,'#e6ffff','#8ae5ff',1.1);
 disk(x+r*.34,y-r*.32,r*.8,'#234a70');
 starBurst(g,x+r*.56,y-r*.53,r*.35,'#fffbd7')
}
function floatingPetal(c,x,y,k,angle,col){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);
 c.fillStyle=col;c.beginPath();c.moveTo(0,6);c.bezierCurveTo(-6,1,-4,-8,0,-4);
 c.bezierCurveTo(4,-8,6,1,0,6);c.fill();c.restore()
}
function gardenBoard(d,x,y,w,h,t){
 const sp=Math.floor(Math.min((w-15)/6.46,(h-18)/5)),gx=x+(w-6.46*sp)/2,gy=y+(h-sp*5)/2;
 const col=(i,n)=>gx+(n%3+.5+3.46*i)*sp,row=n=>gy+(Math.floor(n/3)+.5)*sp;
 const sea=g.createLinearGradient(0,y,0,y+h);
 sea.addColorStop(0,'#164466');sea.addColorStop(1,'#0b263e');
 box(x,y,w,h,11,sea,'#6291ac',1.5);
 const f=d.motion&&!reduced?starEase((t-d.motion.at)/128):1;
 for(let j=0;j<21;j++){
  const a=x+w/2+Math.sin(j*1.2+t/860)*sp*.116,b=y+6+((j*41+t/39)%(h-12));
  if(j%3===0)floatingPetal(g,a,b,sp/75,t/1100+j,'#ffbdd2');
  else starDisc(g,a,b,sp*.072,1,null,j%2?'#7be9ed94':'#63b5d9',.8)
 }
 for(let i=0;i<2;i++){
  const goal=d.cfg.goals[i],hue=i?aqua:gold;
  for(let j=0;j<15;j++){
   const a=col(i,j),b=row(j),m=sp*.46,u=a-m,v=b-m;
   if(d.cfg.walls[i].includes(j)){
    starDisc(g,a,b+sp*.206,m*.89,m*.29,'#0d1b34');
    g.save();g.translate(a,b);g.scale(sp/46,sp/46);
    shape([[-14,10],[-15,1],[-7,-13],[5,-16],[15,-5],[16,8],[10,14],[-6,15]],'#536183','#142741',2);
    shape([[-15,1],[-7,-13],[5,-16],[8,-10],[0,-6],[-7,4]],'#a598b4');
    shape([[-7,4],[0,-6],[8,-10],[15,-5],[6,5]],'#81779d');
    shape([[6,5],[15,-5],[16,8],[10,14],[-6,15]],'#3e466b');
    for(let z=0;z<5;z++)floatingPetal(g,9+Math.sin(z*1.257)*3,-8-Math.cos(z*1.257)*3,.55,z*1.257,'#ffbed3');
    disk(9,-8,1.8,'#ffe08c');g.restore()
   }else{
    box(u,v+2,2*m,2*m,sp*.13,'#0c2138');
    box(u,v,2*m,2*m,sp*.13,j===goal?(i?'#234a70':'#773f4b'):i?'#307376':'#48688a',j===goal?hue:i?'#62a6a5':'#7094b3',j===goal?2.2:1);
    box(a-m*.64,b-m*.73,m*1.26,1.4,1,'#d8fffd65');
    if(j===goal){
     starHalo(g,a,b,sp*.6,i?'#8be8ff4e':'#ffaf4845');
     (i?gardenMoon:gardenSun)(a,b,sp*.285)
    }else{
     const q=sp*.07;
     shape([[a,b-q],[a+q,b],[a,b+q],[a-q,b]],'#ddfffa56')
    }
   }
  }
  const cell=d.pos[i],start=f<1?d.motion.from[i]:cell;
  const a=col(i,start)*(1-f)+col(i,cell)*f,b=row(start)*(1-f)+row(cell)*f;
  const z=sp/40,face=d.motion?.dir;
  const dir=i&&face==='left'?'right':i&&face==='right'?'left':face;
  starDisc(g,a,b+sp*.289,sp*.31,sp*.099,'#0b1d3599');
  g.save();g.translate(a,b+sp*.34-Math.sin(f*Math.PI)*sp*.085);
  g.scale(z,z);g.imageSmoothingEnabled=false;
  drawActor(g,i?'labGuide':'hero',0,0,f===1?'down':dir||'down',f===1?0:1,t);g.restore();
  if(cell===goal){
   disk(a+sp*.265,b-sp*.28,sp*.18,hue,ink,1.2);text('✓',a+sp*.265,b-sp*.28,sp*.25,ink,'center',900)
  }
 }
}
function reflectionPanel(d){
 const wide=H<500&&W>=477,{x,y,w,h,b}=centered(wide?850:486,wide?452:655);
 const l=wide?x+w*.515+12:x+16,a=x+w-l-16,mid=l+a*.5;
 const bh=wide?41:46,by=b-bh-16,ay=wide?y+16:y+99,ax=wide?x+14:l,aw=wide?l-ax-21:a;
 const ah=wide?h-32:Math.min(aw*.8+8,by-ay-121);
 const top=wide?y+106+(h-300)*.27:ay+ah+(by-ay-ah-105)*.45+13;
 const cap=d.cfg.number+1;
 text('THE WELLSPRING    /    '+cap+' OF 3',l,y+24,12,aqua,'left',800,a-38);
 closeButton(x+w-27,y+26);
 text(mirrorNames[d.bank]+(d.solved?' linked':''),l,y+51,22,cream,'left',900,a-6);
 const tw=a*.5;
 gardenSun(l+11,y+79,9);text('Seeker',l+27,y+79,14,gold,'left',800,tw-29);
 gardenMoon(l+tw+9,y+79,9);text('Tide',l+tw+25,y+79,14,aqua,'left',800,a-tw-25);
 gardenBoard(d,ax,ay,aw,ah,reduced?0:now);
 if(d.solved){
  const q=originGoal();
  const memories={
   west:['A lab window shines in the water.','On the other side, a ferry is leaving.'],
   east:['A tiny claw scratches the date.','The marks are still forming.'],
   north:['Both paths lead to the same night.','The light reaches the far bank.']
  };
  const [line,detail]=memories[d.bank],after=progress.origin.lit.length===3&&!progress.origin.bridge;
  text(line,mid,top+6,15,gold,'center',800,a);
  text(detail,mid,top+30,14,cream,'center',600,a);
  text(d.history.length+' moves   ·   '+progress.origin.lit.length+' of 3 shrines linked',mid,top+58,14,aqua,'center',700,a);
  button(l,by,a*.32-4,bh,'Explore',closePanel,'subtle');
  button(l+a*.32+4,by,a*.68-4,bh,after?'Wake the bridge':q.title,nextReflection)
 }else{
  text(d.msg||(d.hint?'Move '+d.hint:'Reach the sun and moon together.'),mid,top,15,d.msg?'#ffae92':d.hint?gold:cream,'center',800,a);
  text('Tide mirrors left and right.',mid,top+22,14,aqua,'center',600,a);
  const bw=(a-18)/4;
  for(const [i,dir] of gardenDirections.entries()){
   const dx=l+(bw+6)*i,dy=by-bh-8,hot=dir===d.hint;
   button(dx,dy,bw,bh,'',null,hot?'gold':'subtle');
   const u=dx+bw/2,v=dy+bh/2;
   g.save();g.translate(u,v);g.rotate(Math.atan2(dirs[dir][1],dirs[dir][0]));
   shape([[-12,-2.5],[2,-2.5],[2,-9],[13,0],[2,9],[2,2.5],[-12,2.5]],hot?ink:cream);
   g.restore();hit(dx,dy,bw,bh,'Step '+dir,()=>reflectMove(dir))
  }
  const sw=(a-12)/3;
  for(const [i,name] of ['Undo','Reset','Hint'].entries())button(l+(sw+6)*i,by,sw,bh,name,()=>reflectMove(name.toLowerCase()),i===2?'sea':d.history.length?'subtle':'off')
 }
}
;

// ── origin-scenes.js ──
'use strict';
function sourceGradient(w,h,stops){
 const bg=g.createLinearGradient(0,0,0,h);
 for(const [n,col] of stops)bg.addColorStop(n,col);
 g.fillStyle=bg;g.fillRect(0,0,w,h)
}
function springView(w,h,t,x=552,y=327,zoom=1,s=progress.origin){
 const m=originChart('wellspring'),cv=m.cv;
 const scale=Math.max(w/cv.width,h/cv.height,Math.min(w/490,h/449)*zoom);
 g.save();g.imageSmoothingEnabled=false;
 g.translate(clamp(w/2-x*scale,w-cv.width*scale,0),clamp(h/2-y*scale,h-cv.height*scale,0));g.scale(scale,scale);
 g.drawImage(cv,0,0);drawWellspring(g,t,s,m);g.restore()
}
function springScatter(w,h,t,n=33){
 for(let j=0;j<n;j++){
  const dz=1+(j*7%5)*.23;
  const u=((w+45)*3+j*89+t/(43*dz)+13*Math.sin(t/879+j))%(w+45)-18;
  const v=(j*47+t/(32*dz))%(h+42)-21;
  floatingPetal(g,u,v,.64*dz,t/(400*dz)+j,['#ffc6c7','#fff4de','#fa95b0','#ffe1f1'][j%4])
 }
}
function lotusPaper(u,v,k,t,open=1){
 g.save();g.translate(u,v);g.scale(k,k);
 const set=[['#c94987','#ff7caa','#ffbcb9'],['#ff99af','#ffbdbd','#fff0d8'],['#fff3db','#ffdcc7','#fffef3']];
 for(let r=0;r<3;r++){
  const length=1-r*.245;
  for(let j=0;j<8;j++){
   g.save();g.rotate(j*Math.PI/4+.39*(r%2)+.09*Math.sin(t/1930));
   g.scale(length,length*(.47+.53*open));
   const [a,b,c]=set[r];
   shape([[0,0],[-22,-30],[-20,-57],[0,-97],[20,-57],[22,-30]],a,'#b14578',1.5);
   shape([[0,0],[-19,-34],[0,-94],[4,-43]],c);
   shape([[0,-95],[19,-55],[3,-43],[0,0]],b);
   g.restore()
  }
 }
 disk(0,0,22,'#d66c47','#fff2ab',3);disk(0,0,16,'#ffc258');
 for(let j=0;j<9;j++)disk(15*Math.cos(j*.698),15*Math.sin(j*.698),3,'#fffbc2');
 starBurst(g,0,0,10,'#ffffdc');g.restore()
}
function petalCrossing(w,h,t){
 const f=starEase(t/4560),k=Math.min(w/355,h/370);
 springView(w,h,t,sentHome()?415+137*f:689-137*f,769-480*f,.83+f*.23);
 const shade=g.createLinearGradient(0,0,0,h);
 shade.addColorStop(0,'#0a2c4d26');shade.addColorStop(.54,'#0a4f7099');shade.addColorStop(1,'#102952bf');
 g.fillStyle=shade;g.fillRect(0,0,w,h);
 // The same petal carries both travellers. The steering changes with the casting.
 const u=w*(.5+(sentHome()?-1:1)*(.23*(1-f)-Math.sin(Math.PI*f)*.17)),v=h*(.78-.26*f)+Math.sin(t/310)*2;
 g.save();g.translate(u,v);g.scale(k,k);
 for(let i=0;i<5;i++){
  const p=(i*.2+t/1670)%1;
  g.save();g.globalAlpha=.72*(1-p);
  starDisc(g,0,20+80*p,70+57*p,20+24*p,null,aqua,2);
  g.restore()
 }
 starHalo(g,0,10,142,'#77ffeece');
 starDisc(g,0,26,91,34,'#0b405a9e');
 g.save();g.translate(0,9);g.scale(1.13,.53);lotusPaper(0,0,1,t,starEase(t/820));g.restore();
 for(let j=0;j<3;j++){
  const x=(j-1)*41;starBurst(g,x,18+Math.cos(j)*18,3+2*Math.sin(t/193+j),cream)
 }
 g.save();g.scale(2,2);g.imageSmoothingEnabled=false;
 towns.drawLead(g,-21,4,'right',t);
 drawActor(g,'hero',0,1,'down',0,t);if(!tideResting())drawActor(g,'labGuide',18,4,'left',0,t);g.restore();
 g.restore();springScatter(w,h,t,48)
}
function spanMovie(w,h,t){
 const phase=starEase(t/3830),cx=w/2,cy=h*.52,r=Math.min(w,h)*.3;
 springView(w,h,t,552,470-206*phase,1.45,{...progress.origin,bridge:t>2170});
 sourceGradient(w,h,[[0,'#17163563'],[.5,'#071d49ae'],[1,'#09314b77']]);
 const q=starEase((t-200)/2000);
 for(let j=0;j<3;j++){
  const a=Math.PI*2*(j/3+q)-Math.PI*.5;
  const b=r*(.94-.88*q);
  const x=cx+b*Math.cos(a),y=cy+b*Math.sin(a);
  for(let n=0;n<18;n++){
   const p=n*.055,angle=a-p*.86,dist=b+p*16;
   starDisc(g,cx+dist*Math.cos(angle),cy+dist*Math.sin(angle),3*(1-p),3*(1-p),['#fff599','#88f5ff','#ff9fb5'][j])
  }
  starHalo(g,x,y,r*.65,['#ffe187a6','#66fbffbe','#ffabcac2'][j]);
  if(j===0)gardenSun(x,y,r*.166);else if(j===1)gardenMoon(x,y,r*.183);else lotusPaper(x,y,r/472,t)
 }
 for(let j=0;j<4;j++){
  const k=clamp((t-1850-j*174)/1890,0,1);
  if(!k||k>=1)continue;
  g.save();g.globalAlpha=1-k;starDisc(g,cx,cy,k*r*2.2,k*r*1.8,null,j%2?gold:cream,3);g.restore()
 }
 starBurst(g,cx,cy,Math.max(0,1-Math.abs(t-2240)/450)*r*1.7,'#fff6c8');
 springScatter(w,h,t)
}
function oldBoat(w,h,t,d){
 const n=progress.origin.knocks,after=reduced?9000:now-d.last,reply=n===3?starEase((after-510)/1800):0;
 const water=h*.36,centre=w*.5,k=Math.min(w/350,h/345),r=pencil(g);
 sourceGradient(w,h,[[0,'#151b46'],[.19,'#6e6cab'],[.355,'#ffbb9b'],[.36,'#82f9e2'],[.45,'#217e99'],[.76,'#114572'],[1,'#071932']]);
 starField(g,0,0,w,h*.25,t,35);
 const moon=w*.19,rad=Math.min(w,h)*.067;
 starHalo(g,moon,water*.49,rad*2.44,'#ffdf93aa');
 disk(moon,water*.49,rad,'#fff2cb');
 // The stern drifts away between taps, then reverses as a fourth wave rises.
 const ship=maps.starShip||(maps.starShip=buildDuskport(true,'ferry'));
 const dx=w*(.52+.064*n-.27*reply);
 g.save();g.translate(dx,water+Math.sin(t/353)*1.4);
 g.scale(k*.78,k*.78);g.imageSmoothingEnabled=false;g.drawImage(ship,-155,-140);g.restore();
 for(let j=0;j<9;j++){
  const u=(w*(j+.26)/9);
  shape([[u-7,water],[u+10,water],[u+w*.07,water+h*.51],[u-w*.12,water+h*.57]],'#baffed0d')
 }
 for(let j=0;j<85;j++){
  const u=(j*89+t/35)%(w+30)-20,v=water+Math.sin(t/319+j)*1.52+(j*13)%23;
  r(u,v,5+j%18,j%3===1?2:1,j%4?'#c5fff875':'#fff5c4')
 }
 for(let j=0;j<17;j++){
  const s=j%3?1:-1,xx=((w*3+55*j+t*s/42)%(w+85))-21;
  glassFish(g,xx,water+h*(.05+(j*5%17)*.023),s,.58+(j%5)*.12,j%4?'#082a5377':'#5ae2df7a',700*j+t)
 }
 // The hatchling is Tideclaw's own walking sprite, shown in the reflected minute.
 const x=w*(.426+.073*reply),y=water+h*(.207-.128*reply)+Math.cos(t/389)*4;
 for(let i=0;i<19;i++){
  const s=(t/1160+i*.313)%1;
  starDisc(g,x+(8*Math.sin(i)+i-10)*k,y-60*k*s,1+i%3,1+i%3,null,'#b4ffffa8',.9)
 }
 for(let j=0;j<n;j++){
  const v=clamp((after+j*454)/1420,0,1);
  if(v>0&&v<1){g.save();g.globalAlpha=1-v;starDisc(g,x,y,v*145*k,v*94*k,null,gold,3);g.restore()}
 }
 starHalo(g,x,y,77*k,'#6af3ffaa');
 g.save();g.translate(x,y);g.scale(k*2.34,k*2.34);g.imageSmoothingEnabled=false;
 drawActor(g,'tideclaw',0,10,'right',after<350?1:0,t);g.restore();
 if(reply>0){
  g.save();g.globalAlpha=Math.min(1,reply*3);
  const a=Math.min(w*.78,h*.57),u=w*.54-a*.5,v=h*(1.1-.15*reply)-a*.75;
  starHalo(g,centre,v+a*.46,k*186,'#49e3ffa0');
  drawImageFit('Abyssalord',u,v,a,a*.75);
  for(let j=0;j<4;j++){
   const f=clamp((after-1020-240*j)/1630,0,1);
   if(f>0&&f<1)starDisc(g,centre,h*.84,w*.73*f,h*.39*f,null,'#89fff6',2.4)
  }
  g.restore()
 }
 for(let j=0;j<4;j++){
  const on=j<n||j===3&&reply>.36,u=centre+(j-1.5)*31;
  disk(u,h-21,9,on?j===3?aqua:gold:'#152643',j<3?cream:aqua,1.4);
  if(on)starBurst(g,u,h-21,5,ink)
 }
}
function skyKeyShape(c,x,y,k,t){
 c.save();c.translate(x,y);c.rotate(Math.PI*.24+.07*Math.cos(t/561));c.scale(k,k);
 const r=pencil(c);
 starHalo(c,0,6,93,'#fff4a3cf');
 r(-9,2,18,78,'#733d53');r(-6,2,12,75,'#ffc359');r(-4,0,4,76,'#fff5b9');
 for(let j=0;j<2;j++){
  r(5,54+15*j,18,12,'#943449');r(3,55+15*j,17,8,'#ffd169');r(4,55+15*j,14,3,'#fff3be')
 }
 starDisc(c,0,-17,30,30,'#162857','#a95746',10);starDisc(c,0,-17,30,30,null,gold,6);
 starDisc(c,0,-17,23,23,null,cream,1);
 for(let j=0;j<4;j++){
  c.save();c.translate(0,-17);c.rotate(j*Math.PI/2);
  c.beginPath();c.moveTo(0,-43);c.lineTo(-7,-29);c.lineTo(0,-21);c.lineTo(7,-29);c.closePath();
  c.fillStyle=j===0?aqua:cream;c.fill();c.strokeStyle='#995657';c.lineWidth=2;c.stroke();c.restore()
 }
 starBurst(c,0,-17,14+2*Math.sin(t/189),'#a4fff5');c.restore()
}
function gateVision(w,h,t,token=false){
 const a=Math.min(w,h),u=w*.5,v=h*.424,z=a/347,phase=starEase(t/3180),cx=w/2;
 sourceGradient(w,h,[[0,'#090f39'],[.37,'#393475'],[.66,'#b46596'],[.82,'#ffb797'],[1,'#ffe8bc']]);
 starField(g,0,0,w,h*.68,t,95);
 const r=pencil(g),rng=prng(445);
 for(let j=0;j<22;j++){
  const b=(rng()*w*1.5+t/105)%(w*1.5)-w*.31,level=(.51+rng()*.38)*h;
  for(let q=0;q<6;q++)r(b-q*7,level+q*4,22+q*12+18*rng(),5,'#ffdbd331')
 }
 const edge=h*.865;
 // The skyline below the portal uses the same town seen at the start of the game.
 const m=town.cv,wh=Math.max(w/m.width,h*.31/m.height),sub=(w-wh*m.width)/2;
 g.save();g.imageSmoothingEnabled=false;g.drawImage(m,sub,edge,wh*m.width,wh*m.height);
 sourceGradient(w,h,[[0,'#13153c00'],[.795,'#e79cb300'],[.865,'#ffc8a7'],[1,'#1e215d4a']]);g.restore();
 g.save();g.translate(u,v);g.scale(z,z);g.rotate(Math.sin(t/830)*.012);
 starHalo(g,0,0,185,'#fcb4cf8f');
 const r0=116;
 for(let j=0;j<32;j++){
  g.save();g.rotate(j*Math.PI/16);
  const active=phase*34>=j;
  shape([[-8,-r0-8],[0,-r0-(j%4===0?35:17)],[8,-r0-8],[0,-r0+1]],active?gold:'#b48584','#382344',2);
  if(j%4===0)starBurst(g,0,-r0-20,5,aqua);g.restore()
 }
 disk(0,0,116,'#372354',gold,5);disk(0,0,104,'#101b3a','#dc7877',2.5);
 for(let j=0;j<16;j++){
  const angle=j*Math.PI/8,q=phase*17>j;
  const x=110*Math.cos(angle),y=110*Math.sin(angle);
  if(q)starHalo(g,x,y,17,'#50fff38c');
  disk(x,y,3.5,q?aqua:'#aa7b9d')
 }
 g.save();g.beginPath();g.arc(0,0,98,0,Math.PI*2);g.clip();
 starHalo(g,0,0,130,'#48c3fdcb');starField(g,-110,-110,220,220,t,71);
 for(let j=0;j<6;j++){
  const angle=j*Math.PI/3+t/1380;
  for(let q=0;q<25;q++){
   const a=angle+q*.061,l=q*3.65;
   starDisc(g,l*Math.cos(a),l*Math.sin(a),q%4===0?2:1,q%4===0?2:1,j%2?'#c0fff9':'#a67aee')
  }
 }
 for(let s of [-1,1]){
  g.save();g.scale(s,1);g.translate(99*phase,0);
  box(0,-115,113,230,0,'#4b4275','#f7c171',5);
  for(let j=0;j<5;j++)box(9+20*j,-109,12,222,4,'#2c3062','#786399',1.5);
  shape([[0,-65],[46,0],[0,65]],'#763968',gold,3);g.restore()
 }
 g.restore();
 if(phase>.55){
  g.save();g.globalAlpha=starEase((phase-.55)/.45);
  skyKeyShape(g,0,-6+Math.cos(t/321)*4,token?1.12:1,t);g.restore()
 }
 g.restore();springScatter(w,h,t,25)
}
function finishSpringRide(){
 if(modal?.type==='springRide')springLetters.land(modal.target,modal.returnToShrines)
}
function springBand(d){
 const t=reduced?6500:Math.max(0,now-d.started);
 if(d.type==='springRide')return fenTravelBand(d.target.name,'THE WELLSPRING    /    LANDINGS',Math.min(1,t/2150),'Arrive',finishSpringRide);
 const travel=d.type==='moonWay',bridge=d.type==='moonBridge',pool=d.type==='threeKnocks',n=progress.origin.knocks;
 const ready=pool?n===3&&(reduced||now-d.last>=2450):t>=(travel?4850:bridge?3650:3350);
 const caption=travel?'ROUTE 14    /    PAPER FERRY':bridge?'THE WELLSPRING    /    MOONBRIDGE':pool?'OLD GENESIS    /    THE LAST FERRY':'GENESIS CITY    /    TODAY';
 const title=travel?(t>2730?'The Wellspring':sentHome()?'A light from Dr. Lyra':'The current runs uphill'):
  bridge?(t<2050?'Three reflections':'One crossing'):
  pool?(n<3?'Teach Tide the call':ready?'A fourth knock from below':'The hatchling taps the hull…'):
  t<1850?'The roots begin to shake':'A door above Genesis';
 if(!pool)return fenTravelBand(title,caption,Math.min(1,t/(travel?4850:bridge?3650:3350)),
  ready?(travel?'Step ashore':bridge?'Cross the bridge':'Take the key'):'Skip scene',travel?arriveAtSpring:bridge?bridgeArrived:takeSkyKey);
 const w=Math.min(328,W-24),x=(W-w)/2;
 box(x,10,w,64,15,'#15183bf5','#ffadc6',1.5);
 text(caption,W/2,28,12,gold,'center',850,w-16);
 text(title,W/2,52,19,cream,'center',850,w-16);
 if(n<3){
  hit(0,76,W,H-150,'Touch glass',tapSpring);
  button(W/2-116,H-62,232,46,'Knock   ·   '+n+' / 3',tapSpring)
 }else button(W/2-116,H-62,232,46,ready?'Listen to Dr. Lyra':'Listening…',hearAnswer,ready?'gold':'off')
}
function originFilm(d){
 const travel=d.type==='moonWay',bridge=d.type==='moonBridge',pool=d.type==='threeKnocks';
 const t=reduced?6400:Math.max(0,now-d.started);
 const h=Math.min(H-145,W*1.355,736),w=Math.min(W-16,h*1.94),x=(W-w)/2,y=(H-h)/2-20;
 const caption=travel?'ROUTE 14     /     MOONPETAL WAY':bridge?'THE WELLSPRING     /     MOONBRIDGE':pool?'OLD GENESIS     /     THE LAST FERRY':'GENESIS CITY     /     TODAY';
 g.fillStyle='#08142e';g.fillRect(0,0,W,H);
 text(caption,W/2,y/2,14,aqua,'center',800,w-9);
 g.save();g.beginPath();g.roundRect(x,y,w,h,12);g.clip();g.translate(x,y);
 if(travel)petalCrossing(w,h,t);
 else if(bridge)spanMovie(w,h,t);
 else if(pool)oldBoat(w,h,t,d);
 else gateVision(w,h,t);
 g.restore();
 const n=progress.origin.knocks,ready=pool?n===3&&(reduced||now-d.last>=2450):t>=(travel?4600:bridge?3650:3350);
 const title=travel?(t>2730?'The Wellspring':sentHome()?'A light from Dr. Lyra':'The current runs uphill'):
  bridge?(t<2050?'Three reflections.':'One crossing.'):
  pool?(n<3?'Show Tide the ferry call.':ready?'A fourth knock from below.':'The hatchling taps the hull…'):
  t<1850?'The roots begin to shake.':'A door opens above Genesis.';
 text(title,W/2,y+h+(H-y-h-51)*.45,Math.min(20,w*.063),cream,'center',800,w);
 if(pool){
  if(n<3){
   hit(x,y,w,h,'Touch glass',tapSpring);
   button(W/2-121,H-59,242,43,'Knock   ·   '+n+' / 3',tapSpring)
  }else button(W/2-121,H-59,242,43,ready?'Listen to Dr. Lyra':'Listening…',hearAnswer,ready?'gold':'off')
 }else button(W/2-111,H-59,222,43,ready?(travel?'Step ashore':bridge?'Cross the bridge':'Take the key'):'Skip scene',travel?arriveAtSpring:bridge?bridgeArrived:takeSkyKey,ready?'gold':'subtle')
}
function originPanel(d){
 const intro=d.type==='originIntro',flower=d.type==='originFlower',wide=H<498&&W>=480;
 const {x,y,w,h,b}=centered(wide?804:486,wide?446:683);
 const l=x+16+(wide?Math.floor(w*.437):0),a=x+w-l-16,mid=l+a/2,t=reduced?0:now;
 const bh=wide?41:46,by=b-bh-17,top=by-bh-8;
 const sy=flower?by-78:intro?top-bh-71:top-bh-(wide&&h<340?61:91);
 const ax=wide?x+15:l,ay=wide?y+15:y+76,aw=wide?l-ax-16:a,ah=wide?h-30:sy-ay-14;
 const badge=intro?'CHAPTER 15   /   PREVIEW':flower?'THE WELLSPRING   /   KEEPSAKE':'CHAPTER 15 COMPLETE';
 const title=intro?'The Origin of the Signal':flower?'A flower for the ferryman':'The sky key';
 text(badge,l,y+24,13,aqua,'left',800,a-32);
 text(title,l,y+52,22,cream,'left',900,a-9);
 closeButton(x+w-27,y+26,intro?()=>openPanel('title'):closePanel);
 if(ah>10){
  g.save();g.beginPath();g.roundRect(ax,ay,aw,ah,11);g.clip();g.translate(ax,ay);
  if(intro){
   springView(aw,ah,t,552,332,1.02);
   springScatter(aw,ah,t,18)
  }else if(flower){
   springView(aw,ah,t,224,624,1.58);g.fillStyle='#080f3866';g.fillRect(0,0,aw,ah);
   const scale=Math.min(aw,ah)/240;
   starHalo(g,aw/2,ah/2,120*scale,'#fdb9b8e0');
   lotusPaper(aw/2,ah*.48,scale,t);
   box(aw*.5-62*scale,ah*.5-14*scale,124*scale,28*scale,4,'#fffad9','#e09368',1);
   text('TIDECLAW',aw/2,ah/2,15*scale,'#7c405b','center',900)
  }else gateVision(aw,ah,4700+t%10000,true);
  g.restore()
 }
 if(intro){
  text('Where did you send the signal?',mid,sy+6,15,gold,'center',800,a);
  const split=(a-8)*.5;
  for(const [i,call] of ['home','below'].entries()){
   const active=call===d.call,lab=(active?'✓  ':'')+(i?'Below':'Home');
   button(l+(split+8)*i,top-bh-33,split,bh,lab,()=>{d.call=call;sayLive('Selected '+call)},active?'sea':'subtle')
  }
  text('Preview only  ·  Your save stays separate',mid,top-16,13,aqua,'center',600,a);
  button(l,top,a,bh,'Start Route 14',()=>startOrigin(d.call));
  button(l,by,a,bh,'Go straight to the spring',()=>startOrigin(d.call,true),'subtle')
 }else if(flower){
  text('One name in a fold of paper.',mid,sy+8,16,gold,'center',800,a);
  text('He kept a place on the boat for you.',mid,sy+32,14,cream,'center',600,a);
  text('Ask Riven to see the lily again.',mid,sy+53,13,aqua,'center',600,a);
  const goal=originGoal();
  button(l,by,a*.34-4,bh,'Explore',closePanel,'subtle');
  button(l+a*.34+4,by,a*.66-4,bh,goal.title,()=>go(goal.target))
 }else{
  text('A hand, a claw and three knocks.',mid,sy+9,16,gold,'center',800,a);
  text('Next  ·  Route 15  /  Dawn Ascent',mid,sy+32,14,cream,'center',600,a);
  if(!wide||h>=340)text(progress.field.cleared.includes(14)?'The sky key opens the way.':'Defeat Scorpionyx to open the way.',mid,sy+55,15,aqua,'center',800,a);
  button(l,top-bh-8,a,bh,progress.field.cleared.includes(14)?'Climb Dawn Ascent':'Find Scorpionyx',beginAscent);
  button(l,top,a*.52-4,bh,'Explore spring',()=>scene==='sourcehall'?guideSpring():closePanel(),'subtle');
  button(l+a*.52+4,top,a*.48-4,bh,'Replay gate',showAwakening,'sea');
  button(l,by,a*.48-4,bh,'World map',openAtlas,'subtle');
  button(l+a*.48+4,by,a*.52-4,bh,'Keep exploring',closePanel,'subtle')
 }
}
function originKeys(k,dir){
 const t=modal?.type,enter=['e','enter',' '].includes(k),esc=k==='escape';
 if(t==='mirrorWalk'){gardenKeys(k,dir);return true}
 if(t==='springRide'){if(esc||enter)finishSpringRide();return true}
 if(t==='originIntro'){
  if(esc)openPanel('title');
  else if(k==='1'||k==='2'||dir)modal.call=(k==='1'||dir==='left'||dir==='up')?'home':'below';
  else if(enter||k==='3')startOrigin(modal.call,k==='3');
  return true
 }
 if(t==='originEnd'){
  if(enter)beginAscent();
  else if(esc)closePanel();else if(k==='m')openAtlas();else if(k==='t')openPanel('title');else if(k==='r')showAwakening();
  return true
 }
 if(t==='threeKnocks'){
  if(esc)closePanel();
  else if(enter)(progress.origin.knocks<3?tapSpring:hearAnswer)();
  return true
 }
 if(t==='moonWay'||t==='moonBridge'||t==='awakenGate'){
  if(esc||enter)(t==='moonWay'?arriveAtSpring:t==='moonBridge'?bridgeArrived:takeSkyKey)();
  return true
 }
 return false
}
;
