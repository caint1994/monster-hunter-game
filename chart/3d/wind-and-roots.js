
// ── wind-art.js ──
'use strict';
// Inside the eye, bands of cloud travel in opposite directions around the
// sunlit platforms. Cache each depth separately to preserve the pixel grid.
const drawWindArena=(()=>{
 const {min,max,abs,sin,cos,PI,round,floor}=Math,cache=new Map();
 const ink='#172343',navy='#203962',steel='#416297',blue='#2477aa',teal='#22adbd',sky='#81e5e7',
  mint='#acfff3',white='#fffeee',gold='#ffcb64',cream='#fff4c7',terra='#d07840',rust='#883e41';
 function oval(r,x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const d=round(a*Math.sqrt(1-j*j/((b+.22)**2)));r(x-d,y+j,2*d+1,1,k)
  }
 }
 function glow(c,x,y,a,k){
  const grad=c.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,k);grad.addColorStop(1,'#ffdeb000');
  c.fillStyle=grad;c.fillRect(x-a,y-a,2*a,2*a)
 }
 function vista(w,h,title,wide,base){
  const rng=prng(8009),n=m=>floor(rng()*m),layer=()=>tileCanvas(w,h);
  const skyLayer=layer(),c=skyLayer.getContext('2d'),r=pencil(c);
  const X=w*(wide?.265:.5),span=wide?w*.62:w;
  const Y=base*(title?.438:.44),sx=round(X+span*(title?-.101:.03)),sy=round(Y);
  const shades=['#152548','#253c6b','#2b5986','#257ca3','#319dbc','#45b7cd','#67d7db','#97e5d4','#caefd2','#ffecba','#ffd09c','#f5af95','#d48ca2','#9887b4','#646f9e'];
  const band=round(max(4,base*.66/shades.length));
  r(0,0,w,h,'#465c8e');shades.forEach((k,i)=>r(0,i*band,w,band,k));
  const palettes=[
   ['#a281a5','#ed99a1','#ffbb9d','#ffdeac'],
   ['#697da7','#899cc1','#c9c3d6','#ffe5c4'],
   ['#476899','#6283b0','#95b2ce','#d2e8ed'],
   ['#2a4777','#406199','#6594bc','#92d1df'],
   ['#1d3059','#324f81','#557ca6','#64b5ca']
  ];
  function tuft(r,x,y,a,b,p,down=1){
   oval(r,x,y,a,b,p[0]);oval(r,x,y-2*down,a-1,b-1,p[3]);
   oval(r,x-2,y,a-2,b-2,p[2]);oval(r,x-3,y+down*2,a-4,b-3,p[1]);
   if(b>7)oval(r,x+4,y+down*5,a-6,b-6,p[0]);
   for(let i=0;i<3;i++)r(x-n(a),y+n(b),n(a)+5,1,p[1+i%2])
  }
  const s=round(max(9,min(base*.111,w*.097)));
  for(let i=0;i<4;i++){
   const y=round(base*(.625+i*.097));
   r(0,y,w,h,palettes[i][0]);
   for(let x=-s;x<w+s;x+=round(s*.84)+n(s)){
    const v=y+n(s)+round(6*sin(x*.041+i));
    tuft(r,x,v,s+n(s),s,palettes[i])
   }
  }
  // The bright opening is flanked by two curved banks of storm clouds.
  for(let i=0;i<3;i++){
   const a=s+n(8);
   for(let x=-a;x<w+a;x+=a+n(a*.5)){
    const u=abs((x-X)/span);
    const y=round(base*(.13-i*.105+min(.4,u*u*1.39)))+n(5);
    r(x-a,0,a*2,max(0,y),palettes[i+2][0]);
    tuft(r,x,y,a+n(a),a,palettes[i+2],-1)
   }
  }
  const radius=round(min(span*.111,base*.144));
  glow(c,sx,sy,radius*3.7,'#fffbb4d6');
  oval(r,sx,sy,radius+2,radius+2,'#ffe294');
  oval(r,sx,sy,radius,radius,'#fff5c2');oval(r,sx-1,sy-1,radius-2,radius-2,white);
  for(let i=0;i<22;i++){
   const x=n(w),y=round(base*(.38+rng()*.21));
   r(x,y,4+n(24),1,i%2?'#fff7cd':'#a9f3e8')
  }
  function island(x,y,a,city){
   for(let j=-a;j<a;j+=2){
    const d=round((a-abs(j))*.95)+n(5);
    r(x+j,y,2,d,navy);r(x+j,y,1,d-2,j<0?steel:blue)
   }
   for(let j=-3;j<=3;j++){
    const u=x+j*a/4,b=5+n(5);
    if(!city||j===-3||j===3){oval(r,u,y-3,b>>1,b,'#23747c');oval(r,u-1,y-5,b>>1,b-1,'#61aca3');continue}
    const z=round(y-b-a*(j===0?.7:.4));
    r(u-3,z,7,y-z,ink);r(u-2,z,4,y-z,'#ce9b72');r(u-2,z,2,y-z,cream);
    for(let k=0;k<5;k++)r(u-k,z+k*2-10,2*k+1,2,j%2?navy:blue);
    r(u-4,z-1,9,1,gold);r(u,z-12,1,3,gold);
    for(let v=z+3;v<y;v+=6)r(u,v,2,3,navy)
   }
   oval(r,x,y,a,3,ink);oval(r,x,y-2,a-1,3,'#387f73');oval(r,x,y-4,a-2,2,'#c4dd8f');
   for(let j=-4;j<=4;j++)r(x+j,y+a/2,1,a*.78-abs(j)*2.41,j<0?sky:teal);
   glow(c,x,y+a,11,'#7efceb88')
  }
  const d=round(min(18,base*.095));
  island(X-span*.39,base*.56,d,true);island(X+span*.405,base*.64,d+2,true);
  island(X-span*.255,base*.46,round(d*.56),false);island(X+span*.183,base*.56,round(d*.6),false);
  // Thin, tapered shafts of morning light cut across the darker lower banks.
  for(const [a,b] of [[-1.2,.14],[-.85,.055],[-.72,.24],[-.23,.095],[.19,.03],[.46,.11],[1,.16]]){
   for(let j=round(radius/Math.sqrt(1+a*a));j<h-sy;j++){
    const q=j*a,u=round(j*b+1);
    r(sx+q,sy+j,u,1,'#ffecac2a');r(sx+q,sy+j,max(1,u>>2),1,'#ffedaa1b')
   }
  }
  function bank(y,tier){
   const cv=layer(),q=pencil(cv.getContext('2d')),p=palettes[tier];
   q(0,y+3,w,h,p[0]);
   for(let x=0;x<w;x+=s+n(s)){
    const z=y+n(s),a=s+n(s),b=round(s*.82);
    for(let u of [x-w,x,x+w])if(u>=-a&&u<=w+a)tuft(q,u,z,a,b,p)
   }
   return cv
  }
  const far=bank(round(base*.735),2),near=bank(round(base*.83),3);
  const stage=layer(),front=stage.getContext('2d'),f=pencil(front);
  for(const [a,b] of [[-.9,.08],[-.74,.18],[.26,.174],[.55,.06]]){
   const start=round(radius/Math.sqrt(1+a*a));
   for(let j=start;j<h-sy;j++){
    const u=round(j*b+1);
    f(sx+j*a,sy+j,u,1,'#ffecac25')
   }
  }
  function dais(x,y,a){
   const b=max(3,min(round(a*.21),h-y+1));
   for(let j=-a;j<=a;j++){
    const z=round(y+b*Math.sqrt(1-(j/a)**2)),d=max(1,round((a-abs(j))*.43)+n(5));
    f(x+j,z,1,d,ink);f(x+j,z,1,d-2,j%4?blue:teal)
   }
   for(let i=0;i<2;i++){
    const z=y+4-i*4;
    oval(f,x,z,a,b,ink);oval(f,x,z,a-1,b-1,i?gold:terra);
    oval(f,x,z,a-4,b-1,i?cream:rust)
   }
   oval(f,x,y,a-6,b-1,navy);oval(f,x,y,a-8,b-2,blue);
   oval(f,x,y,a-11,b-2,teal);oval(f,x,y,a-14,b-2,blue);
   for(let j=0;j<24;j++){
    const v=PI*j/12;
    f(x+cos(v)*(a-5),y+sin(v)*(b-1),2,1,j%2?gold:mint)
   }
   for(let j=0;j<8;j++){
    const v=PI*j/4;
    for(let k=0;k<13;k++)f(x+cos(v)*k,y+sin(v)*k*.24,1,1,j%2?cream:mint)
   }
   glow(front,x,y,a*.9,'#76fafe75')
  }
  if(title)dais(X,base,round(span*.36));
  else for(let u of [.246,.746])dais(round(w*u),base,round(w*.226));
  return {skyLayer,far,near,stage}
 }
 return function drawWindArena(c,x,y,W,H,t,title=false){
  const w=max(164,round(W/2.16)),h=max(68,round(H*w/W)),wide=title&&W>=510&&c.canvas.width>=c.canvas.height*1.08;
  const base=round((title?.9*max(1,H-(wide?0:95)):H-8)*h/H);
  const key=[w,h,wide,base,title].join();
  if(!cache.has(key)){
   if(cache.size>=5)cache.delete(cache.keys().next().value);
   cache.set(key,vista(w,h,title,wide,base))
  }
  const {skyLayer,far,near,stage}=cache.get(key);
  c.save();c.translate(x,y);c.scale(W/w,H/h);c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,w,h);c.clip();
  c.drawImage(skyLayer,0,0);
  for(const [cv,rate] of [[far,1/166],[near,-1/85]]){
   const u=(round(t*rate)%w+w)%w;c.drawImage(cv,u,0);if(u)c.drawImage(cv,u-w,0)
  }
  c.drawImage(stage,0,0);
  if(t){
   const r=pencil(c);
   for(let i=0;i<19;i++){
    const u=(i*43+t*(i%3+1)*.023)%(w+56)-28,v=h*(.28+(i*17%64)*.01)+5*sin(i+t/586);
    if(i%4===0)for(let j=0;j<24;j++)r(u-j,v+sin(j*.18+i)*2,1,1,'#c6fffb85');
    r(u,v,2,1,i%2?'#faffda':'#ffcb63')
   }
  }
  c.restore()
 }
})();
;

// ── airship.js ──
'use strict';
// The passage above Frostlock. Rear scenery and three banks of clouds
// scroll at different depths. The return flight retraces the same route.
const airshipScreen=(()=>{
 const {sin,cos,round,ceil,max,min,abs,floor,sqrt}=Math;
 const ink='#161738',navy='#22335d',blue='#275994',cyan='#1395ae',sea='#40d9ce',mint='#9effed',
  dark='#49243a',wood='#833434',red='#b63632',silk='#ed5132',orange='#fd8636',
  ochre='#b5642f',brass='#e59933',gold='#ffcc56',light='#fff19d',cream='#fff4d0',white='#fffef5';
 let cache;
 function stroke(r,x,y,u,v,k,b=1){
  const n=max(1,abs(x-u),abs(y-v));
  for(let j=0;j<=n;j++)r(x+(u-x)*j/n,y+(v-y)*j/n,b,b,k)
 }
 function oval(r,x,y,w,h,k){
  for(let i=-h;i<=h;i++){
   const s=round(w*sqrt(1-(i/(h+.22))**2));
   r(x-s,y+i,2*s+1,1,k)
  }
 }
 function glow(c,x,y,d,k){
  const g=c.createRadialGradient(x,y,0,x,y,d);
  g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-d,y-d,d*2,d*2)
 }
 function panorama(w,h){
  const rnd=prng(8127),n=k=>floor(rnd()*k);
  function strip(pan,paint){
   const cv=tileCanvas(w+pan,h),c=cv.getContext('2d');paint(c,pencil(c),cv.width);
   return cv
  }
  const sky=strip(0,(c,r)=>{
   const grad=c.createLinearGradient(0,0,0,h*.79);
   ['#183b88','#216dd0','#29a1e4','#5ad6f3','#a0f1f7','#ffedc7','#ffb776'].forEach((k,i)=>grad.addColorStop(i/6,k));
   c.fillStyle=grad;c.fillRect(0,0,w,h);
   const sx=round(.16*w),sy=round(.217*h),R=round(min(w,h)*.066);
   glow(c,sx,sy,6*R,'#fffabbc2');glow(c,sx,sy,2*R,'#fff8bcd5');
   oval(r,sx,sy,R+1,R+1,'#fff6bd');oval(r,sx,sy,R,R,white);
   for(let j=0;j<12;j++){
    const a=n(w),y=n(h*.35);
    r(a,y,1,1,white);if(j%5===0){r(a-1,y,3,1,white);r(a,y-1,1,3,white)}
   }
   for(let y=0;y<h;y++){
    r(sx-y*.33,y,round(.095*h),1,'#ffeab019');
    r(sx+18-y*.33,y,round(.028*h),1,'#ffeab014');
    r(sx+32-y*.33,y,round(.011*h),1,'#ffeab024')
   }
  });
  const wisps=strip(38,(c,r,width)=>{
   for(let j=0;j<34;j++){
    const x=n(width),y=round(h*.12)+n(.41*h),length=12+n(43);
    r(x,y,length,1,'#e5fffe8f');r(x+8,y-1,round(length*.54),1,'#e5fffe5c');
    if(j%3===0)r(x-5,y+2,n(18),1,'#fffbeea6')
   }
  });
  const peaks=strip(52,(c,r,width)=>{
   const size=round(h*.182);
   for(let x=round(w*.16);x<width+size;x+=round(size*(.76+rnd()*.75))){
    const top=round(h*(x<w*.2 ? .31 : .32))+n(h*.123);
    let jitter=0;
    for(let i=-2*size;i<=2*size;i++){
     jitter=max(-3,min(3,jitter+n(3)-1));
     const y=round(top+abs(i)*.92+sin(i*.19)*2)+jitter;
     r(x+i,y,1,h,i>0?'#638bc3':'#88b5d4');
     r(x+i,y,1,max(1,round(.49*size-.5*abs(i)+3*sin(i))),i>0?'#abdaef':'#fff8da');
     if(i%5===0)r(x+i,y+2,1,n(.32*size),i>0?'#82b2da':'#dfeef4')
    }
   }
  });
  // Floating shelves carry miniature lookout towers and cedar groves.
  // Narrow waterfalls fade into the cloud sea below each shelf.
  function isle(span,x,y,size,castle,tint){
   return strip(span,(c,r)=>{
    const a=size,drop=round(a*1.15);
    for(let j=0;j<drop;j++){
     const u=j/drop;
     const k=max(1,round(a*(1-u)**1.2+sin(j*.8)*2));
     r(x-k,y+j,2*k+1,1,'#3e5071');
     r(x-k,y+j,max(1,k*.67),1,'#726080');
     r(x-k,y+j,max(1,k*.38),1,'#b68684');
     if(k>4)r(x+k*.18,y+j,k*.37,1,'#536994')
    }
    for(let i=-a;i<=a;i+=3){
     const d=round((a-abs(i))*.87);
     r(x+i,y,2,2+n(d+1),i<0?'#715371':'#304369');
     r(x+i,y,2,3+n(7),i<0?'#9b8580':'#575776');
     r(x+i,y-1,1,n(6),gold)
    }
    oval(r,x,y,a+1,4,'#296278');
    oval(r,x,y-2,a,4,'#4eae7c');
    oval(r,x-2,y-3,a-3,3,'#b7d566');
    r(x-a+3,y,round(a*.56),1,'#f9ec91');
    for(let j=0;j<9;j++){
     const u=x-a+n(a*2),v=y-2-n(3);
     oval(r,u,v,3,3,'#166675');oval(r,u-1,v-1,2,2,'#46bc8a');r(u-2,v-3,3,1,'#bfea66')
    }
    for(let j=0;j<4;j++){
     const i=x-a+2+n(a*2-4);
     r(i,y+1,1,5+n(8),'#278272');r(i+1,y+5,1,3,'#aed95b')
    }
    if(castle==='mill'){
     // A stone windmill overlooking two riverside cottages.
     for(let j=0;j<2;j++){
      const roof=x+(j?14:-13);
      r(roof-4,y-10,8,7,ochre);r(roof-4,y-9,6,5,cream);r(roof-2,y-8,2,3,navy);
      for(let q=0;q<5;q++)r(roof-5+q,y-10-q,11-2*q,1,q>2?silk:red)
     }
     for(let j=0;j<19;j++){
      const a=round(7-j*.15);
      r(x-a,y-3-j,2*a+1,1,'#997a96');
      r(x-a,y-3-j,a+2,1,cream);r(x-a+1,y-3-j,1,1,'#ffcb8e')
     }
     r(x-1,y-9,3,7,wood);r(x-8,y-12,16,2,red);
     for(let q=0;q<8;q++)r(x-7+q,y-21-q,15-2*q,1,q>3?silk:red);
     for(let j=0;j<4;j++){
      const a=.54+j*Math.PI/2,u=cos(a),v=sin(a),cy=y-19;
      stroke(r,x,cy,x+round(15*u),cy+round(15*v),dark,2);
      for(let q=5;q<15;q++){
       const b=x+round(q*u),d=cy+round(q*v);
       stroke(r,b,d,b-round(3*v),d+round(3*u),q%5?light:ochre)
      }
     }
     oval(r,x,y-19,2,2,wood);r(x,y-20,1,2,light)
    }else if(castle){
     function turret(u,v,s,t){
      r(u-s,v-t,2*s+1,t,navy);r(u-s+1,v-t,2*s-1,t,'#9696b3');r(u-s+1,v-t,s+1,t,cream);
      r(u-s,v-t+2,2*s+1,2,ochre);r(u-s+1,v-t+2,s+1,1,gold);
      for(let j=v-t+5;j<v-2;j+=5)r(u-1,j,2,3,blue);
      for(let j=0;j<2*s+5;j++){
       const d=round((2*s+4-j)*.5);
       r(u-d,v-t-j,2*d+1,1,red);r(u-d,v-t-j,d+1,1,silk);r(u-d,v-t-j,1,1,orange)
      }
      r(u,v-t-2*s-7,1,4,navy);r(u-3,v-t-2*s-7,4,2,silk)
     }
     turret(x-8,y-4,3,10);turret(x+7,y-4,3,13);
     turret(x,y-3,4,round(a*.83));
     r(x-10,y-5,20,3,cream);r(x-1,y-6,3,4,navy)
    }
    if(a>15){
     const falls=x-round(a*.54);
     for(let j=0;j<2*a;j++){
      const u=j/(2*a);
      c.globalAlpha=.9*(1-u*u);
      const b=round(falls+u*u*6);
      r(b,y+j,4,1,'#45d6ea');r(b,y+j,n(3)+1,1,'#dbffff')
     }
     c.globalAlpha=1
    }
    c.globalCompositeOperation='source-atop';r(0,0,w+span,h,tint);c.globalCompositeOperation='source-over'
   })
  }
  const islands=[
   isle(21,round(w*.815)+12,round(h*.292),round(min(w,h)*.079),true,'#89cdff75'),
   isle(42,round(w*.612)+25,round(h*.217),9,false,'#8addff74'),
   isle(77,round(w*.19)+58,round(h*.65),round(min(w,h)*.128),'mill','#88ccff30'),
   isle(110,round(w*.89)+86,round(h*.702),round(min(w,h)*.098),false,'#6dbeff25')
  ];
  function bank(span,height,radius,colors){
   return strip(span,(c,r,width)=>{
    r(0,height+radius,width,h,colors[0]);
    for(let j=0;j<3;j++){
     const puffs=[];
     for(let x=-radius;x<width+radius;x+=round(radius*.55)+n(radius)){
      const y=round(height+j*.88*radius+sin(x*.051)*radius*.38)+n(radius);
      const a=radius+n(radius),b=round((.51+rnd()*.64)*radius);
      puffs.push([x,y,a,b],[x-round(a*.75),y+round(.3*b),round(a*.59),round(.56*b)])
     }
     for(let k=3;k>=0;k--){
      for(const [x,y,a,b] of puffs){
       const d=3-k,offset=round(b*d*.26);
       oval(r,x+round(.16*a*d),y+offset,a,b,colors[k]);
       if(k===0)r(x-a,y+offset,2*a,2*b,colors[k])
      }
     }
     for(const [x,y,a] of puffs){
      r(x-a,y+n(6),n(a),1,colors[2]);r(x-a+4,y+4,n(a),1,colors[3])
     }
    }
   })
  }
  return {
   w,h,frame:tileCanvas(w,h),sky,wisps,peaks,islands,
   sea:bank(84,h*.67,round(h*.076),['#7cb8df','#a8d4ec','#ffe1cd','#fff6d8']),
   mist:bank(142,h*.574,round(h*.078),['#96c4e1','#b2dbf1','#ddedfc','#fffbe1']),
   near:bank(265,h*.895,round(h*.086),['#4d8aca','#73b0e3','#c6f2ff','#fffbef'])
  }
 }
 // Ribs follow the curve of the air bladder. Solid brass endcaps anchor
 // the tailplanes and the two suspension harnesses.
 function balloon(c,r){
  const cy=-26;
  for(let j=-22;j<=22;j++){
   const radius=round(55*sqrt(1-(j/22.4)**2)),y=cy+j;
   const shade=j<-18?light:j<-14?white:j<-6?cream:j<6?'#ffd993':j<14?'#d89558':'#b65d44';
   r(-radius-2,y,2*radius+5,1,ink);r(-radius,y,2*radius+1,1,shade);
   for(const sign of [-1,1]){
    // Deep blue scallops are picked out in gold.
    const a=round(radius*(.65+.06*sin(j*.48)));
    const left=sign===1?a:-radius;
    r(left,y,radius-a+1,1,j<-9?cyan:j<6?blue:navy);
    r(sign*a,y,2,1,j<-2?light:brass);
    r(sign*(a+3),y,1,1,gold);
    for(const f of [.31,.54,.85]){
     const x=round(sign*f*radius);
     r(x-1,y,3,1,j>8?dark:ochre);r(x-1,y,1,1,j>8?brass:gold);r(x,y,1,1,j<-6?light:brass)
    }
   }
  }
  r(-9,cy-23,19,1,ink);r(-9,cy+23,19,1,ink);
  for(const y of [-12,0,12]){
   const d=y?45:54;
   r(-d,cy+y,d*2+1,2,ochre);r(-d,cy+y,d*2+1,1,y>0?gold:light)
  }
  for(let sign of [-1,1]){
   for(let j=-10;j<=10;j++){
    const a=round(abs(j)*.35);
    r(sign*53-3+a/2,cy+j,7-a,1,ink);
    r(sign*53-2+a/2,cy+j,5-a,1,j<-4?light:j<4?gold:ochre)
   }
   r(sign*57-1,cy-4,3,9,dark);r(sign*57-1,cy-3,2,7,gold);
   r(sign*60-1,cy-1,3,3,brass)
  }
  // Nested compass rose and turquoise sunstone.
  oval(r,0,cy,14,14,ink);oval(r,0,cy,13,13,brass);
  oval(r,0,cy-1,12,12,gold);oval(r,0,cy,11,11,navy);oval(r,0,cy,9,9,blue);
  for(let sign of [-1,1]){
   stroke(r,0,cy,sign*8,cy-8,light);stroke(r,0,cy,sign*8,cy+8,light)
  }
  for(let j=-15;j<=15;j++){
   const a=max(0,round((15-abs(j))*.29));
   r(-a,cy+j,2*a+1,1,gold);r(-a,cy+j,a+1,1,light);
   r(j,cy-a,1,2*a+1,gold);r(j,cy-a,1,a+1,cream)
  }
  oval(r,0,cy,5,5,ink);oval(r,0,cy,4,4,cyan);oval(r,-1,cy-1,3,3,sea);
  r(-2,cy-3,2,2,white);r(1,cy-1,1,2,mint)
 }
 function ship(c,r,x,y,t){
  c.save();c.translate(x,y);
  for(let sign of [-1,1]){
   // The swept fins extend above and below the aft endcap.
   for(let j=0;j<26;j++){
    const b=round(j*.5),v=-26+j*sign;
    r(-48-b,v,20,1,ink);r(-47-b,v,16,1,red);
    r(-46-b,v,4,1,brass);r(-45-b,v,1,1,light);
    r(-40-b,v,5,1,silk)
   }
   stroke(r,-58,-26+24*sign,-39,-26+24*sign,gold);
   // Dual cable stays and brass tensioners.
   for(const [u,v] of [[44,44],[40,21],[21,10],[19,34]]){
    stroke(r,sign*u,-16,sign*v,26,ink,2);stroke(r,sign*u,-16,sign*v,26,brass);
    r(sign*round((u+v)*.5)-1,5,3,4,ink);r(sign*round((u+v)*.5),5,1,3,light)
   }
  }
  balloon(c,r);
  // Tapered wood hull, gunwales, keel, skylights and running trim.
  for(let j=0;j<=22;j++){
   const a=round(53-33*(j/22)**1.72);
   r(-a-1,24+j,2*a+3,1,ink);r(1-a,24+j,2*a-1,1,j<4?red:j<15?wood:dark);
   if(j%4===2)r(2-a,24+j,2*a-3,1,j<14?ochre:wood);
   if(j===1||j===3||j===14||j===20)r(-a,24+j,2*a+1,1,j<5?light:brass);
   for(let sign of [-1,1]){r(sign*(a-2)-1,24+j,3,1,gold);r(sign*(a-5),24+j,1,1,brass)}
  }
  r(-16,47,33,2,ink);r(-14,47,29,1,brass);
  for(let i=-36;i<=36;i+=12){
   oval(r,i,33,4,4,ink);oval(r,i,33,3,3,brass);oval(r,i,33,2,2,navy);
   r(i-1,31,2,3,sea);r(i-1,31,1,1,light)
  }
  // Stern engine and spinning brass propeller.
  stroke(r,-56,22,-47,29,ink,4);
  r(-64,15,19,12,ink);r(-62,16,17,9,blue);r(-61,17,15,2,cyan);
  for(let j=-61;j<=-47;j+=6){r(j,15,2,11,brass);r(j,16,1,5,light)}
  r(-69,19,8,4,ink);
  for(const sign of [-1,1]){
   const u=-67+round(3*sign*sin(t/41)),v=20+round(15*sign*cos(t/41));
   stroke(r,-68,20,u-1,v,ink,3);stroke(r,-67,20,u,v,gold,2);stroke(r,-67,20,u,v,light)
  }
  oval(r,-67,20,3,3,ochre);oval(r,-68,19,2,2,gold);
  // Wheelhouse and pennant.
  r(-42,4,24,21,ink);r(-41,6,22,18,red);
  for(let u=-40;u<-18;u+=7){
   r(u,8,6,10,ink);r(u+1,9,4,8,gold);r(u+1,9,3,6,light);r(u+2,10,2,3,white)
  }
  r(-44,4,28,3,ink);r(-42,2,24,3,navy);r(-40,1,20,2,cyan);r(-43,4,26,1,gold);
  r(-39,-7,2,10,ink);r(-39,-7,1,10,gold);
  for(let j=0;j<29;j++){
   const v=round(2*sin(t/145+j*.42));
   r(-39-j,-6+v,1,j>20?3:5,red);r(-39-j,-6+v,1,j>20?2:4,silk);r(-39-j,-6+v,1,1,gold)
  }
  // A golden bird figurehead looks out beyond the bow.
  for(let j=0;j<16;j++){
   const u=49+round(j*.63),v=24-j;
   r(u-2,v,8,2,ink);r(u-1,v,6,1,ochre);r(u-1,v,3,1,gold);r(u-1,v,1,1,light)
  }
  for(let i=0;i<3;i++){
   stroke(r,57,18+i*3,43-i*3,6+i*4,ink,4);
   stroke(r,57,18+i*3,43-i*3,6+i*4,gold,3);
   stroke(r,57,18+i*3,43-i*3,6+i*4,light)
  }
  oval(r,61,9,5,5,ink);oval(r,61,9,4,4,gold);r(62,7,2,2,ink);
  r(65,9,5,3,ochre);r(65,9,5,1,light);r(69,11,1,3,dark);
  // Carved swept crest, brow and breast feathers.
  for(let j=0;j<3;j++){
   stroke(r,61,6+j*3,53+j,1+j*3,dark,2);
   stroke(r,61,6+j*3,53+j,1+j*3,j===1?brass:gold)
  }
  stroke(r,59,6,65,7,light);r(62,8,3,2,ink);r(63,8,1,1,mint);
  stroke(r,58,11,62,12,brass);stroke(r,57,13,60,14,light);
  // Deck railings partially hide the passengers' feet.
  drawActor(c,'hero',6,24,t>2300?'down':'right',0,t);
  towns.drawLead(c,-17,25,'right',t);
  if(!tideResting())drawActor(c,'labGuide',27,25,'right',0,t);
  r(-43,23,90,2,ink);r(-43,23,90,1,light);
  for(let j=-42;j<=44;j+=14){r(j,19,3,7,dark);r(j,19,2,5,brass);r(j,18,3,2,light)}
  r(-43,20,87,1,ochre);r(-43,19,87,1,light);
  for(const j of [-44,44]){
   r(j-2,10,5,9,ink);r(j-1,11,3,6,orange);r(j-1,11,3,4,light);
   glow(c,j,13,8,'#ffbd407d')
  }
  c.restore()
 }
 return function airshipScreen(d){
  const up=d.to!=='pass'&&!d.back,t=reduced?0:now-d.started;
  const k=reduced ? .5 : clamp(t/4300,0,1),p=up?k:1-k;
  const short=H<460,bw=min(W-30,312),top=short?8:21;
  if(!City3.cloudFlight?.(d,k)){
  const scale=min(W/190,H/192),w=round(W/scale),h=round(H/scale);
  if(!cache||cache.w!==w||cache.h!==h)cache=panorama(w,h);
  const {frame,sky,wisps,peaks,islands,sea,mist,near}=cache;
  const c=frame.getContext('2d'),r=pencil(c);
  function pan(layer,offset=0){c.drawImage(layer,-round((layer.width-w)*p),round(offset))}
  pan(sky);pan(wisps);pan(peaks,p*h*.44);pan(sea);
  islands.forEach((a,i)=>pan(a,(1-p)*h*(i<2 ? .16 : .25)));
  pan(mist,p*h*.34);
  // A flock banks in the light above the islands.
  for(let j=0;j<6;j++){
   const u=round(w*(.12+.36*p)+j*8),v=round(h*.297+5*sin(j*1.1+t/750));
   const f=round(2.4*sin(t/164-j*.8));
   stroke(r,u-3,v-f,u,v,navy);stroke(r,u+3,v-f,u,v,navy)
  }
  const x=round(w*(.44+.12*p)),y=round(h*(.54-.078*p)+2*sin(t/411));
  c.save();c.translate(x,y);if(!up)c.scale(-1,1);ship(c,r,0,0,t);c.restore();
  pan(near,(p-.5)*h*.042);
  g.save();g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,W,H);g.restore();
  }
  box((W-bw)/2,top,bw,short?48:65,12,'#15254bf2','#ffe194',1.6);
  text(d.to==='reach'?'CHAPTER 08   /   EASTERN DOCK':d.to==='cloud'?'ROUTE 07   /   SKY PASSAGE':'SKY PASSAGE   /   FROSTLOCK',W/2,top+(short?13:20),short?10:12,gold,'center',900);
  text(d.to==='reach'?'Skyreach':d.to==='cloud'?'Cloudwalk':'Frostlock Pass',W/2,top+(short?31:45),short?18:22,cream,'center',900);
  button(W/2-80,H-(short?54:65),160,44,'Arrive',dockShip,'subtle')
 }
})();
;

// ── glide-ui.js ──
'use strict';
// Four planes of scrolling scenery. Repeat the cloud strips at their own
// widths so a long pause or a slow flight never exhausts the view.
const flightSky=(()=>{
 let sceneCache;
 function build(w,h,id){
  const rand=prng(551+id),n=a=>Math.floor(rand()*a);
  const [top,mid,light,base,shadow,face]=[
   ['#2457bb','#48bdec','#fff5ca','#9de8f5','#3978ad','#77dfc9'],
   ['#673882','#db6a7c','#fff0a6','#ffcca8','#874e89','#ffbba0'],
   ['#221e53','#43439c','#bc91e9','#8d89d8','#423c88','#85cddc']
  ][id];
  const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
  const grad=c.createLinearGradient(0,0,0,h);
  [top,mid,light,base].forEach((k,j)=>grad.addColorStop([0,.46,.79,1][j],k));c.fillStyle=grad;c.fillRect(0,0,w,h);
  function puff(b,x,y,R,col){
   R=Math.floor(R);
   for(let j=-R;j<=R;j++){const l=Math.round(Math.sqrt(R*R-j*j));b(x-l,y+j,l*2+1,1,col)}
  }
  const X=w*.76,Y=h*.23,R=Math.max(8,Math.min(w,h)*.1);
  for(let i=6;i>0;i--)puff(r,X,Y,R*(1+.33*i),'#fff7d020');
  puff(r,X,Y,R,id===2?'#bdfffb':'#fff9c9');
  if(id===2)puff(r,X-R*.4,Y-R*.35,R*.86,'#5151aa');
  for(let i=0;i<44;i++){
   const x=n(w),y=n(h*.54);r(x,y,1,1,'#fffffeba');if(i%8===0){r(x-1,y,3,1,cream);r(x,y-1,1,3,cream)}
  }
  const layers=[];
  for(let j=0;j<3;j++){
   const width=Math.max(w,266),field=tileCanvas(width,h),f=field.getContext('2d'),a=pencil(f);
   if(j===1){
    for(let m=0;m<2;m++){
     const x=Math.floor(width*(m?.68:.19)),y=Math.floor(h*(m?.67:.48));
     for(let i=0;i<47;i++){
      const dx=i-23,H=Math.round((1-Math.abs(dx)/24)*(20+n(10)));
      a(x+dx,y,1,4+H,shadow);a(x+dx,y,1,3+Math.floor(H*.4),mid);
      a(x+dx,y,1,2,face);a(x+dx,y-1,1,1,light)
     }
     for(let i=0;i<4;i++){
      const l=x-18+i*9,roof=y-5-n(12);
      a(l,roof,7,y-roof,shadow);a(l,roof,3,y-roof,face);
      for(let k=0;k<6;k++)a(l-2+k,roof-k,11-2*k,1,shadow);
      a(l+3,roof-10,1,5,shadow);a(l+4,roof-10,5,2,'#ffce83');
      a(l+4,roof+2,1,2,light)
     }
     for(let i=0;i<43;i++){
      const y1=y+Math.sin(i/43*Math.PI)*6;
      a(x+23+i,y1,1,2,shadow);a(x+23+i,y1-6,1,1,shadow);if(i%6===0)a(x+23+i,y1-6,1,7,shadow)
     }
     a(x+66,y-4,11,10,shadow);a(x+65,y-5,13,3,face);
     a(x-11,y+4,4,33,'#bfffffa1');a(x-10,y+6,1,25,'#fffee9aa')
    }
   }else{
    for(let i=0;i<width/7;i++){
     const x=n(width),y=j?h*.98+n(10):n(h*.69)+h*.12;
     const rad=j?8+n(10):2+n(5);
     for(const dx of [-width,0,width]){
      const l=x+dx;
      if(j){puff(a,l,y,rad,light);puff(a,l+2,y+3,rad,base)}
      else{a(l,y,n(35)+3,1,'#fffcf1b0');if(i%4===0){puff(a,l,y,rad,'#fff7eb9a');a(l-7,y,20,rad,'#fff7eb80')}}
     }
    }
   }
   layers.push(field)
  }
  return {w,h,id,cv,layers}
 }
 return function(x,y,w,h,id,t){
  const z=Math.max(1,Math.min(2.5,w/175,h/112)),a=Math.ceil(w/z),b=Math.ceil(h/z);
  if(!sceneCache||sceneCache.w!==a||sceneCache.h!==b||sceneCache.id!==id)sceneCache=build(a,b,id);
  g.save();g.translate(x,y);g.scale(w/a,h/b);g.imageSmoothingEnabled=false;g.drawImage(sceneCache.cv,0,0);
  sceneCache.layers.forEach((l,j)=>{
   const dx=-Math.floor(t*[.009,.021,.058][j]%l.width);
   g.globalAlpha=[.66,.81,.95][j];g.drawImage(l,dx,0);g.drawImage(l,dx+l.width,0)
  });g.restore()
 }
})();
function gliderSprite(x,y,z,t,bank){
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(z,z);g.rotate(bank);
 const wine='#73294a',nav='#1a2547',r=pencil(g);
 for(let i=0;i<2;i++){
  for(let j=0;j<20;j++)r(-18-j,1+i*5+2*Math.sin(t/100-j/3+i),1,2,i?'#fffbd1':'#f9623d')
 }
 const cord=(a,b,u,v)=>{g.beginPath();g.moveTo(a,b);g.lineTo(u,v);g.strokeStyle=nav;g.lineWidth=1;g.stroke()};
 cord(-19,-6,2,5);cord(22,-10,2,6);cord(-6,-15,0,0);
 drawActor(g,'hero',1,17,'right',0,t);
 shape([[-27,-2],[-18,-13],[6,-22],[28,-11],[16,-7],[-3,-6]],wine,nav,1.8);
 shape([[-24,-5],[-18,-13],[6,-22],[26,-12],[-4,-10]],'#fc6732');
 shape([[5,-21],[24,-12],[16,-12]],'#fff4ac');
 shape([[-4,-10],[6,-21],[-16,-13],[-23,-5]],'#ffc64e');
 shape([[-13,-9],[6,-21],[-3,-10]],'#fff3b3');
 shape([[-21,-5],[-4,-10],[26,-12],[11,-8],[-5,-7]],'#ed8c34');
 r(2,3,6,2,'#ffcb5f');r(-3,15,15,2,nav);r(11,14,3,2,gold);
 g.restore()
}
function skyHoop(x,y,h,t){
 g.save();g.translate(x,y);
 for(const [line,width] of [['#ffcc6030',15],['#633852',8],['#ed8824',6],['#ffd95c',4],['#ffffda',1.8]]){
  g.beginPath();g.ellipse(0,0,h*.39,h,-.08,0,Math.PI*2);g.strokeStyle=line;g.lineWidth=width;g.stroke()
 }
 const r=pencil(g);
 for(let j=0;j<5;j++){
  const a=j*Math.PI*.4+t/530,X=Math.sin(a)*(h*.48+3),Y=Math.cos(a)*(h+5);
  r(X-2,Y,5,1,cream);r(X,Y-2,1,5,'#fff')
 }
 g.restore()
}
function flightWindow(x,y,w,h,d,play){
 const c=courses[d.id],t=reduced||d.stage==='paused'?0:now;
 g.save();g.beginPath();g.roundRect(x,y,w,h,11);g.clip();flightSky(x,y,w,h,d.id,t);
 const row=h/3,U=x+w*.197,at=i=>y+row*(i+.5);
 if(play){
  for(let i=0;i<3;i++){
   box(x,at(i)-row*.5,w,row,0,i===d.lane?'#07375930':'#121a4617');
   for(let j=0;j<w+24;j+=24)box(x+j-t/28%24,at(i),10,1.6,1,'#ffffeda6');
   if(d.stage==='flying')hit(x,at(i)-row*.5,w,row,'Steer '+laneNames[i],()=>setLane(i))
  }
  for(let i=0;i<2&&d.index+i<c.rings.length;i++){
   const left=U+w*.534*(1-d.elapsed/c.period+i);
   skyHoop(left,at(c.rings[d.index+i]),Math.min(38,row*.31),t)
  }
  if(d.flash>now){
   const p=(d.flash-now)/480;
   g.save();g.globalAlpha=p;disk(U,at(d.alt),row*(.75-.38*p),'#ffffff24',d.hit?'#fbffc3':'#ffb8b6',3);
   text(d.hit?'+1':'Miss',U+w*.162,at(d.alt),18,ink,'center',900);g.restore()
  }
 }else skyHoop(x+w*.73,y+h*.48,Math.min(h*.28,42),t);
 const zoom=play?Math.min(2.1,w/202,row/52):Math.min(2.65,h/54,w/145);
 gliderSprite(play?U:x+w*.30,play?at(d.alt):y+h*.51+Math.sin(t/360)*3,zoom,t,play?(d.lane-d.alt)*.16:-.06);
 g.restore()
}

function flightScreen(d){
 const play=d.stage==='flying',score=d.stage==='score',pause=d.stage==='paused',c=courses[d.id],s=progress.wind;
 if(play&&City3.skyFlight?.(d)){
  const w=Math.min(W-16,508),x=(W-w)/2,l=x+12,cx=W/2,n=c.rings.length,small=H<485,
    b=H-8,bh=small?42:48,row=b-bh-10,extra=d.calm&&!small?bh+8:0,y=row-extra-(small?34:58),
    head=small?56:76,aim=laneNames[c.rings[d.index]],sw=w-24,gap=7;
  box(x,8,w,head,15,'#10203cf5','#94deee',1.5);
  text(c.name.toUpperCase()+'   /   RING '+(d.index+1)+' OF '+n,l,small?24:29,12,gold,'left',840,w-115);
  text('Aim '+aim+'   ·   '+d.caught+' / '+c.need+' caught'+(d.caught>=c.need?' ✓':''),l,small?46:57,small?16:18,cream,'left',820,w-115);
  button(x+w-89,8+(head-40)/2,78,40,'Pause',pauseRun,'subtle');
  if(!d.calm){box(l,head,sw,4,2,'#355075');box(l,head,sw*(1-d.elapsed/c.period),4,2,gold)}
  box(x,y,w,b-y,15,'#10203cf5','#94deee',1.5);
  text((d.index?(d.hit?'Ring caught':'Missed ring')+'   ·   ':'')+'Flying '+laneNames[d.lane],cx,y+(small?17:19),15,aqua,'center',800,sw);
  if(!small)text(d.calm?'Choose a height, then fly through.':'Pick a height before the ring reaches you.',cx,y+41,13,cream,'center',670,sw);
  const tw=(sw-gap*(d.calm&&small?3:2))/(d.calm&&small?4:3);
  for(const [i,name] of laneNames.entries())button(l+i*(tw+gap),row-extra,tw,bh,name,()=>setLane(i),i===d.lane?'sea':'subtle');
  if(d.calm)button(small?l+sw-tw:l,row,small?tw:sw,bh,'Fly through',()=>passRing(d),'gold');
  return
 }
 const view=City3.active()&&(d.stage==='brief'||score&&d.newBridge),vw=Math.min(460,W-18);
 const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(play?640:460,play?624:497),L=x+15,S=w-30,short=h<402;
 const n=c.rings.length,best=s.best[d.id],gap=9,bh=short?40:49;
 if(play){
  const A=y+(short?48:65),Y=b-bh-15-(d.calm&&!short?bh+10:0),height=Y-A-(short?38:68);
  text(c.name,L,y+(short?24:21),short?16:19,cream,'left',900,S*.34);
  text(d.caught+' / '+c.need+' caught',short?cx:L,y+(short?24:45),short?13:14,aqua,short?'center':'left',800,S*.31);
  button(L+S-78,y+8,78,short?33:42,'Pause',pauseRun,'subtle');
  flightWindow(L,A,S,height,d,true);
  const track=A+height+4;
  box(L,track,S,4,2,'#395971');
  box(L,track,S*(d.calm?1:1-d.elapsed/c.period),4,2,d.calm?aqua:gold);
  text('Ring '+(d.index+1)+' / '+n,L,track+(short?15:23),14,dim,'left',800,S*.43);
  text('Aim '+laneNames[c.rings[d.index]],L+S,track+(short?15:23),16,gold,'right',900,S*.53);
  if(!short)text(d.calm?'Choose a height, then fly through.':'Tap a height before the ring reaches you.',cx,Y-17,13,cream,'center',600,S);
  const tw=(S-2*gap-(d.calm&&short?S*.29+gap:0))/3;
  laneNames.forEach((name,i)=>button(L+(tw+gap)*i,Y,tw,bh,name,()=>setLane(i),i===d.lane?'sea':'subtle'));
  if(d.calm)button(short?L+S*.71:L,short?Y:Y+bh+10,short?S*.29:S,bh,'Fly through',()=>passRing(d));
  return
 }
 if(view){
  const foot=b-(short?167:220);
  box(x,y,w,short?49:61,15,'#10203cf2','#94deee',1.5);
  box(x,foot,w,b-foot,15,'#10203cf2','#94deee',1.5)
 }
 const title=pause?'Flight paused':!score?c.name:!d.win?'Try again':d.caught===n?'Perfect flight!':'Course cleared!';
 text(title,L,y+(short?25:30),short?20:23,cream,'left',900,S-40);closeButton(x+w-28,y+(short?24:28));
 const top=y+(short?49:61),row=b-bh-15,cap=row-(short?9:13)-bh;
 const picture=cap-top-(short?63:91);
 if(!view&&picture>=44){
  if(score&&d.newBridge){
   const stage=reduced?1:clamp((now-d.started)/1100,0,1);
   g.save();g.beginPath();g.roundRect(L,top,S,picture,10);g.clip();
   for(const a of [d.old,world]){
    const z=Math.max(S/280,picture/300);
    g.imageSmoothingEnabled=false;g.drawImage(a.cv,cx-312*z,top+picture*.5-167*z,a.cv.width*z,a.cv.height*z);
    g.beginPath();g.rect(L,top+picture*(1-stage),S,picture);g.clip()
   }
   g.restore()
  }else flightWindow(L,top,S,picture,d,pause)
 }
 const line=cap-(short?42:62),hint=cap-(short?17:30);
 const note=score?d.newBridge?'The bridge to the storm gate is open.':!d.win?'Catch '+c.need+' rings. Try without a timer.':perfectWing()&&!s.pin?'Sora has Gold Wings for you.':best===n?'Every ring collected on this route.':'Catch every ring to earn Gold Wings.':pause?'Your rings are safe while paused.':'Match your height to the gold rings.';
 text(score?d.caught+' / '+n+' rings    ·    Best  '+best+' / '+n:pause?c.name+'    ·    '+d.caught+' caught':'Catch '+c.need+' of '+n+' rings    ·    Best  '+best,cx,line,short?15:17,gold,'center',800,S);
 text(note,cx,hint,short?13:14,cream,'center',600,S);
 if(score){
  button(L,cap,S,bh,d.win?(s.read?'Back to dock':windGoal().title):'Retry',flightNext);
  button(L,row,S,bh,d.win?'Retry':'Back to dock',d.win?()=>beginFlight(d.id):closePanel,'subtle')
 }else if(pause){
  button(L,cap,S,bh,'Resume',pauseRun);
  button(L,row,S,bh,d.calm?'Leave flight':'Continue without timer',d.calm?closePanel:()=>{d.calm=true;d.elapsed=0;pauseRun()},'subtle')
 }else{
  button(L,cap,S,bh,'Start flight',()=>flyMode(false),reduced?'subtle':'gold');
  button(L,row,S,bh,'Fly without timer',()=>flyMode(true),reduced?'gold':'sea')
 }
}
;

// ── wind-ui.js ──
'use strict';
// The sails share a small native-resolution stamp, so turning them never
// changes the hit boxes of the doors underneath.
const windBlade=(()=>{
 const tile=tileCanvas(19,51),r=pencil(tile.getContext('2d'));
 for(let j=1;j<49;j++){
  const n=j>38?2:Math.round(6+j*.24);
  r(2,j,n+2,1,'#482744');
  if(j>1&&j<38){
   r(3,j,n,1,'#cc6638');r(4,j,n-1,1,j<6||j>32?'#ffbf45':'#ffefc4');
   if(j===6||j===30||j===31)r(4,j,n-1,1,'#f76636');
   if(j>8&&j<29)r(4,j,Math.round(n*.55),1,'#86dfde');
   if(j%6===0)r(4,j,n-1,1,'#ba6843')
  }
  r(3,j,1,1,'#ffba50')
 }
 return tile
})();
function windRotor(c,x,y,t,active,side=1){
 const r=pencil(c);
 c.save();c.translate(x,y);
 c.rotate(side*(.68+(active?t/880:0)));
 for(let j=0;j<4;j++){c.rotate(Math.PI*.5);c.drawImage(windBlade,-4,-49)}
 c.restore();
 for(let i=-7;i<=7;i++){
  const n=Math.round(Math.sqrt(53-i*i));r(x-n,y+i,2*n+1,1,'#4b2542');
  if(n>1)r(x-n+1,y+i,2*n-1,1,i>2?'#bf5a34':'#ffbd45');
  if(n>4)r(x-n+3,y+i,2*n-5,1,active?'#1cc7c7':'#704447')
 }
 r(x-2,y-3,3,3,active?'#e2ffff':'#ffdf8f');
 if(active)for(let j=0;j<8;j++){
  const a=t/456+j*.785;r(x+Math.cos(a)*51,y+Math.sin(a)*51,2,2,'#fff8bd')
 }
}
function windDetails(c,t){
 const s=progress.wind,r=pencil(c);
 for(const [x,y,phase] of world.surf){
  const k=Math.sin(t/540+phase);
  if(k>.54){r(x-1,y,3,1,'#fff1b5');if(k>.82)r(x,y-2,1,5,'#fffde5')}
 }
 if(scene==='eye')drawTempest(c,px(11),py(8),t);
 if(scene==='aerie'){
  if(s.parcel)c.drawImage(world.parcelPatch,467,350);
  for(const [j,x] of [120,504,312].entries()){
   if(!courseDone(j))continue;
   for(let i=0;i<12;i++){
    const a=t/622+i*.524;
    r(x+Math.cos(a)*22,(j===2?234:202)+Math.sin(a)*22,2,2,i%3?'#fffed0':'#ffce41')
   }
  }
 }
 if(scene==='reach'){
  windRotor(c,136,158,t,s.mills.includes('westMill'));
  windRotor(c,632,158,t,s.mills.includes('eastMill'),-1);
  if(s.mills.length===2)for(let j=0;j<42;j++){
   const a=j*.15+t/720,p=(t/1700+j*.21)%1;
   r(376+Math.cos(a)*(39-10*p),239+Math.sin(a)*11-p*64,2,3,j%4?'#ffefac':'#defff7')
  }
  // Pip plants the seeds from the recovered parcel along the quay.
  if(s.delivered)for(const x of [320,327,333,417,425,431]){
   const y=501+x%5;r(x,y-2,1,5,'#157660');r(x-1,y-4,3,5,cream);r(x-2,y-3,5,3,'#ff9669');r(x,y-2,1,1,gold)
  }
 }
 const w=world.cv.width,h=world.cv.height;
 for(let i=0;i<(scene==='eye'?18:39);i++){
  const v=(i*614+t*(.047+i%5*.012))%(w+70)-38,y=i*73%h+Math.sin(t/533+i)*3;
  r(v,y,i%4?13:33,1,'#fffdf67a');r(v+10,y-1,7,1,'#fffcf466');
  if(i%3===0){r(v+34,y-1,3,2,'#ffdc6c');r(v+36,y-2,3,1,'#fff5a3')}
 }
}
function landingPost(c,t){
 const r=pencil(c),x=px(30)+10,y=py(19);
 r(x-1,y-29,3,28,'#502a3c');r(x,y-29,1,28,gold);r(x-3,y-4,7,3,'#733545');
 const dy=Math.sin(t/350)*1.5;
 for(let i=-9;i<=9;i++){
  const w=Math.round(Math.sqrt(84-i*i));
  r(x-w,y-34+i+dy,2*w+1,1,'#2a274a');r(x-w+1,y-34+i+dy,2*w-1,1,'#d05c34');
  if(w>4){r(x-w+2,y-34+i+dy,w-3,1,'#ffcb51');r(x+1,y-34+i+dy,3,1,'#fff2bc')}
 }
 r(x-4,y-23+dy,9,6,'#623247');r(x-3,y-22+dy,7,3,'#37c9c4')
}
function windRideScreen(d){
 const t=reduced?0:now,f=reduced?1:clamp((now-d.started)/2750,0,1),p=d.up?f:1-f;
 if(City3.skyLift?.(d,f)){
  sign(W/2,Math.min(61,H*.1),d.up?'The Windway':'Skyreach',1);
  button(W/2-80,H-58,160,44,'Arrive',exitWindLift,'subtle');return
 }
 const z=Math.min(3.4,H/150,W/158),cx=W*.5,cy=H*(.56-.12*p),r=pencil(g);
 flightSky(0,0,W,H,0,t*.55);
 g.save();g.translate(cx,cy);g.scale(z,z);
 for(const side of [-1,1]){
  const x=side*33;
  r(x-3,-33,7,58,'#4a2a48');r(x-2,-32,4,55,'#de8334');r(x,-32,2,56,'#fff28e');
  for(const y of [-36,17]){
   r(x-6,y,13,7,'#6a3344');r(x-5,y+1,11,3,'#ffdb68');r(x-3,y+4,7,2,'#36d7cd')
  }
  const a=t/69;
  for(let j=0;j<45;j++){
   const i=j-22;r(x+i*Math.cos(a)-3,-39+i*Math.sin(a)*.28,6,2,j<5||j>39?'#ffcf6e':'#204466')
  }
  r(x-2,-43,5,6,'#d34e35');r(x-1,-43,2,3,cream)
 }
 for(let i=-31;i<=31;i++){
  const q=i*i/70;r(i,-40+q,1,4,'#512441');r(i,-39+q,1,2,'#ffd656');
  r(i,-34+q,1,3,'#187388');r(i,-34+q,1,1,'#adffdf')
 }
 r(-30,5,61,11,'#8a492d');r(-30,5,61,3,'#f5b86a');
 drawActor(g,'hero',-9,12,'down',0,t);drawZephyris(g,12,12,'left',0,t);
 for(let i=-40;i<=40;i++){
  const n=Math.round(8-i*i/200);
  r(i,14+n,1,7,'#502c43');r(i,15+n,1,3,'#ffcb54');r(i,18+n,1,2,'#178b9e')
 }
 for(let j=0;j<6;j++)r(j*11-29,21,4,2,'#a3ffe3');
 g.restore();
 for(let i=0;i<32;i++){
  const x=(i*127)%W,k=(i*.08+p*2)%1,y=k*H;
  if(Math.abs(x-cx)>z*44)box(x,y,2,9+i%17,1,'#fff8c38c')
 }
 sign(cx,Math.min(61,H*.1),d.up?'The Windway':'Skyreach',1);
 button(cx-80,H-58,160,44,'Arrive',exitWindLift,'subtle')
}

function windRewardScreen(d){
 const end=d.type==='horizon',relic=d.type==='plume',s=progress.wind;
 const view=City3.active()&&!relic,vw=Math.min(466,W-18);
 const {x,y,w,h,b,cx}=view?{x:(W-vw)/2,y:9,w:vw,h:H-18,cx:W/2,b:H-9}:centered(466,506),time=reduced?0:now,short=h<390,L=x+15,S=w-30;
 const A=y+(short?55:79),bottom=b-(short?90:124),dh=bottom-A;
 if(view){
  box(x,y,w,A-y,15,'#10203cf2','#94deee',1.5);
  box(x,bottom,w,b-bottom,15,'#10203cf2','#94deee',1.5)
 }
 const name=d.east?'Gustrel':'Zephyris';
 text(end?'CHAPTER  8   /   COMPLETE':relic?'FLIGHT LOG   /   KEY':'WINDMILLS     '+s.mills.length+' / 2',cx,y+(short?15:21),12,aqua,'center',800);
 text(end?'Above the clouds':relic?'Sky Plume':(d.east?'East':'West')+' mill turning!',cx,y+(short?36:51),short?21:25,cream,'center',900,S);
 if(!view){
 g.save();g.beginPath();g.roundRect(L,A,S,dh,12);g.clip();g.imageSmoothingEnabled=false;
 if(end){
  const z=Math.max(S/736,dh/560),pan=(s.mills.length===2?maps.windCity:null)||windChart('reach');
  g.save();g.translate(cx,A+dh*.5);g.scale(z,z);g.translate(-384,-283+6*Math.sin(time/1210));
  g.drawImage(pan.cv,0,0);windRotor(g,136,158,time,true);windRotor(g,632,158,time,true,-1);
  drawActor(g,'sora',363,382,'up',0,time);drawActor(g,'hero',389,382,'up',0,time);
  drawZephyris(g,432,334,'left',0,time);g.restore()
 }else if(relic){
  drawWindArena(g,L,A,S,dh,time,true);
  const cy=A+dh*.5+Math.sin(time/390)*4,z=Math.min(S/102,dh/112);
  g.save();g.translate(cx,cy);g.scale(z,z);g.rotate(.54);
  const r=pencil(g);disk(0,0,44,'#10194499','#ffd772d5',.8);
  disk(0,0,40,'#10264a80','#ffd77284',.5);
  for(let i=0;i<79;i++){
   const y=i-43,l=Math.ceil(Math.sin(i*Math.PI/79)*14),x=Math.round(2*Math.sin(i*.072));
   const m=Math.max(0,l-(i%16<2&&i>12?6:0));
   r(x-m-1,y,m+l+3,1,'#823946');
   r(x-m,y,m,1,i%8===0?'#ffb02a':'#fff199');r(x,y,l+1,1,i%8===0?'#d77c32':'#ffbb35');
   if(i>19&&i<59){r(x-m,y,Math.ceil(m*.42),1,i%8===1?'#57b1c2':'#99fff4');r(x+l*.78,y,Math.ceil(l*.25),1,'#249da2')}
   r(x,y,2,1,'#fffde3')
  }
  r(-3,30,3,16,'#fff4a4');r(-5,34,7,3,'#f6b53e');g.restore()
 }else{
  const z=Math.max(dh/189,S/320),reverse=d.east&&z*136<S*.68,hub=cx+S*(reverse?.18:-.18),mid=A+dh*.47;
  g.save();g.translate(hub,mid);g.scale(z,z);g.translate(d.east?-632:-136,-158);
  g.drawImage(world.cv,0,0);windRotor(g,d.east?632:136,158,time,true,d.east?-1:1);g.restore();
  drawImageFit(name,cx-S*(reverse?.48:.03),A+dh*.12,S*.51,dh*.79+3*Math.sin(time/318),reverse)
 }
 for(let i=0;i<24;i++){
  const x=L+S*((i*.437+time*.000055)%1),y=A+dh*(1-((i*.389+time*.000139)%1));
  box(x-2,y,5,1,.5,'#fffcd5');box(x,y-2,1,5,.5,gold)
 }
 g.restore();
 }
 const txt=end?'Next route  ·  Foundry Run':relic?'The tip fits the lock on Sora’s tube.':s.mills.length===2?'Both mills are turning. The lift is ready!':name+' has started the first mill.';
 text(txt,cx,bottom+(short?17:28),short?14:16,gold,'center',800,S);
 const goal=windGoal();
 if(end){
  button(cx+4,b-(short?56:71),S/2-4,short?42:51,'Back to Windway',()=>go('toAerie'));
  button(L,b-(short?56:71),S/2-4,short?42:51,'Keep exploring',closePanel,'subtle')
 }else button(L,b-(short?56:71),S,short?42:51,relic?'Read the log':goal.title,relic?openLog:()=>go(goal.target))
}
function crossFx(d,t,L,base,w,h){
 const dive=d.fx==='dive',peak=Math.sin(t*Math.PI),a=d.evaded?.2:.52;
 g.save();g.beginPath();g.rect(L,base-h,w,h);g.clip();
 const tipX=L+(dive?.14+peak*.58:.97-t*.94)*w,Y=base-h*(dive?.88-peak*.57:a);
 for(const dir of [-1,1]){
  const stripe=dir===1?'#7afff7':'#ffe070';
  for(let j=0;j<3;j++){
   g.globalAlpha=peak*(1-j*.22);
   g.lineWidth=Math.max(1,(4-j)*w/394);
   g.strokeStyle=j===2?cream:stripe;
   const sx=tipX+w*(dive?-.54:.52),sy=Y+h*dir*(.53-j*.057);
   g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo((sx+tipX)*.5,Y+dir*h*.12,tipX,Y+dir*(j*4-7));g.stroke()
  }
 }
 if(dive){
  g.globalAlpha=Math.min(1,peak*3);
  // Tideclaw cuts through the wind. The wake marks its diving path.
  disk(tipX,Y,Math.max(1,peak*9),'#bbfffc99','#ebfffe',1);
  if(peak>.84)for(let i=0;i<13;i++){
   const a=i*.483,r=Math.min(w,h)*(.11+(1-peak)*.54);
   const x=L+w*.76+Math.cos(a)*r,y=base-h*.36+Math.sin(a)*r;
   box(x-3,y,7,2,1,gold);box(x,y-3,2,7,1,cream)
  }
 }
 g.restore()
}
;

// ── aurora-art.js ──
'use strict';
// Frostlock at the blue hour. The aurora, village and ice shelf are painted
// once per viewport. Falling snow is a separate, optional layer.
const drawPolar=(()=>{
 const cache=new Map(),{sin,cos,round,abs,min,max,floor,PI}=Math;
 function vista(w,h,title,wide,foot){
  const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c),rng=prng(7122),n=m=>floor(m*rng());
  const ink='#101a3b',indigo='#1b2957',slate='#3c5389',blue='#5781ba',teal='#267fa4',sky='#68cced',
   lilac='#a697d0',snow='#a3dbec',white='#f9fffb',mint='#80ffed',amber='#ffb253',flame='#ffd78e';
  const X=round(w*(wide?.265:.5)),lake=round(h*(title&&!wide?.63:.74));
  function lens(x,y,a,b,k){
   for(let j=-b;j<=b;j++){
    const z=round(a*Math.sqrt(1-(j/(b+.2))**2));
    r(x-z,y+j,2*z+1,1,k)
   }
  }
  function glow(x,y,d,k){
   const grad=c.createRadialGradient(x,y,0,x,y,d);
   grad.addColorStop(0,k);grad.addColorStop(1,'#7aebff00');c.fillStyle=grad;c.fillRect(x-d,y-d,d*2,d*2)
  }
  const dusk=['#080e2a','#0c143a','#101d4b','#18275d','#1a386a','#234679','#31568b','#495f9d','#6468ab','#8e73b9','#ac83c0','#d593bd','#f0a5b2','#ffc3ae'];
  dusk.forEach((k,i)=>r(0,i*lake/19,w,Math.ceil(lake/19)+1,k));
  r(0,14*lake/19,w,h,'#e4a8bc');
  // Twisting curtains of light, with a fine, bright lower rim.
  for(let i=0;i<3;i++){
   const tints=i===2?['#94ffef','#47f4cd','#139eca','#7e72ef']:i===1?
    ['#77eaff','#31c2f2','#7b78f2','#8262de']:['#c1afff','#7e84ff','#967def','#766add'];
   for(let x=0;x<w;x++){
    const a=(x-X)/(wide?w*.63:w)*PI*2+2.2*i;
    const v=round(lake*(.21+.091*i+.11*sin(a)+.052*cos(2*a+.5)+.037*sin(a*3+.3)));
    const d=round(lake*(.25+.065*sin(3*a)+.06*rng()));
    const light=(.71+.22*sin(a*2.72))*(i===2?.95:.55);
    const ray=(x%3===0?.89:1)*light;
    for(let j=0;j<d&&v>=j;j++){
     const f=j/d;
     c.globalAlpha=ray*(1-f)**1.55;
     r(x,v-j,1,1,tints[f<.084?0:f<.34?1:f<.61?2:3])
    }
    c.globalAlpha=light*.2;r(x,v+1,1,2,tints[1])
   }
  }
  c.globalAlpha=1;
  for(let i=0;i<w*lake/154;i++){
   const x=n(w),y=n(lake*.59);
   r(x,y,1,1,i%3?snow:white);
   if(i%13===0){
    r(x-1,y,3,1,white);r(x,y-1,1,3,white);glow(x,y,6,'#8beaff9c')
   }
  }
  const mx=round(X+w*(title?(wide?.177:.31):0)),my=round(lake*(title?.55:.56)),radius=max(5,round(min(lake*.139,w*.084)));
  glow(mx,my,radius*2.8,'#c7f9ffbd');lens(mx,my,radius,radius,snow);lens(mx-1,my-1,radius-1,radius-1,white);
  lens(mx+radius*.36,my+radius*.36,round(radius*.25),round(radius*.18),'#d8fbff');
  for(let j=0;j<18;j++){
   const x=n(w),y=round(lake*.57+n(lake*.16));r(x,y,5+n(18),1,'#ffc0bc')
  }
  // The skyline runs from the snowy continental divide to a dark pine ridge.
  function ridge(tall,span,colors){
   let start=-span,bottom=round(lake*(tall+.21));
   while(start<w){
    const a=span+n(span*.9),summit=round(lake*(tall+rng()*.13)),low=round(lake*(tall+.24+rng()*.08));
    for(let u=-a;u<a;u++){
     const x=start+u+a,f=abs(u)/a;
     const y=round(summit+f*((u<0?bottom:low)-summit)+sin(u*.42)*1.3)+n(3);
     const lit=u<.5*(y-summit)+sin(u*.44)*2;
     const deep=round((1-f)*span*.58+sin(u*.66)*2)+n(3);
     r(x,y,1,h,colors[lit?0:1]);
     if(deep>0)r(x,y,1,deep,colors[lit?2:3]);
     if(n(4)===0)r(x,y+5,1,n(span),colors[1]);
     if(lit)r(x,y,1,1,colors[4])
    }
    start+=a*2;bottom=low
   }
  }
  const span=max(8,round(lake*.17));
  ridge(.57,span,['#8a6aa1','#67568f','#ffd2ce','#b48dbb','#fff2da']);
  ridge(.67,round(span*.81),['#48588d','#36447a','#b3b4df','#727bb0','#f4ceeb']);
  function fir(x,y,a,near){
   r(x-1,y-a*2,3,a*2,near?ink:indigo);
   for(let k=0;k<3;k++){
    const d=round(a*(1-k*.22)),z=round(y-k*a*.75);
    for(let i=-d;i<=d;i++){
     const top=round((d-abs(i))*1.45)+3+n(2);
     r(x+i,z-top,1,top,near?ink:indigo);
     r(x+i,z-top,1,round(top*.57),i<0?slate:indigo);
     if(near){
      r(x+i,z-top,1,2+n(2),i<0?snow:blue);
      if(top>7){
       const b=z-4+round(1.4*sin(i*.54));
       r(x+i,b,1,3,slate);r(x+i,b,1,1,i<0?snow:blue)
      }
      if(i<1)r(x+i,z-top,1,1,white)
     }
    }
   }
  }
  for(let x=0;x<w;x+=5+n(5))fir(x,lake+2,3+n(4),false);
  // Chalet windows mirrored in thin breaks between the ice floes.
  r(0,lake,w,h,indigo);r(0,lake+2,w,h,slate);
  for(let j=0;j<w;j++)r(n(w),lake+2+n(h-lake),3+n(11),1,[teal,blue,indigo][n(3)]);
  for(let x=4;x<w;x+=10+n(12)){
   const y=lake-n(3),a=4+n(4),b=n(5)+4;
   r(x-a,y-b,a*2,b,ink);
   for(let j=-a-1;j<=a+1;j++){
    const top=y-b-(a+1-abs(j));
    r(x+j,top,1,y-b-top+2,indigo);r(x+j,top,1,2,j<0?snow:blue)
   }
   for(let i=x-a+1;i<x+a-1;i+=3){
    r(i,y-b+2,2,2,amber);
    if(b>6)r(i,y-2,2,1,flame)
   }
   glow(x,y-3,12,'#ff8b4057');
   for(let j=0;j<5;j++)r(x+n(4)-2,lake+1+2*j,2+n(5-j),1,j<2?amber:'#d3948b')
  }
  // Timber arcade crossing the glacial lake.
  const deck=round(h*(title&&!wide?.794:.91)),arc=round(max(20,min(38,w/6)));
  for(let x=X-arc*Math.ceil(X/arc);x<w;x+=arc){
   for(let j=0;j<arc;j++){
    const v=round(arc*.44*(1-Math.sqrt(1-(2*j/arc-1)**2)));
    r(x+j,deck,1,5+v,ink);r(x+j,deck+v+3,1,1,slate)
   }
   r(x-2,deck-8,5,h,ink);r(x-1,deck-8,1,h,slate);
   r(x-2,deck-10,5,3,snow);r(x-1,deck-7,3,3,amber);glow(x,deck-6,7,'#ffd36c7c')
  }
  r(0,deck-4,w,1,ink);r(0,deck-1,w,2,blue);r(0,deck-2,w,1,snow);
  const extent=round(min(25,h*.113));
  for(const side of [-1,1]){
   for(let i=3;i>=0;i--){
    const a=round(extent*(1-i*.18));
    fir((side<0?0:w)-side*(i*extent*.56),deck+n(8),a,true)
   }
  }
  function dais(x,y,a){
   const b=round(min(a*.25,title?max(5,h*.054):max(3,foot+1)));
   for(let j=-a;j<=a;j++){
    const z=round(y+b*Math.sqrt(1-(j/a)**2));
    const d=n(8)+5+(j%5===0?8:0);
    r(x+j,z,1,d,indigo);r(x+j,z,1,d-2,j%3?teal:blue);r(x+j,z,1,n(5)+2,sky)
   }
   lens(x,y,a,b,indigo);lens(x,y,a-2,b-1,white);lens(x,y,a-4,b-1,sky);
   lens(x,y,a-7,b-2,blue);lens(x,y,a-10,b-2,teal);
   if(b>=5){
    lens(x,y,a-17,b-3,blue);lens(x,y,a-20,b-3,teal);
    for(let i=0;i<6;i++){
     const p=i*PI/3;
     for(let j=0;j<14;j++)r(x+j*cos(p),y+j*.23*sin(p),1,1,sky)
    }
   }
   for(let j=0;j<16;j++){
    const angle=j*PI/8;
    r(x+(a-5)*cos(angle),y+(b-1)*sin(angle),2,1,j%2?white:mint)
   }
   glow(x,y,a,'#72fff46e')
  }
  if(title)dais(X,h-foot,round(w*(wide?.223:.367)));
  else for(const side of [.246,.746])dais(round(w*side),h-foot,round(w*.22));
  return cv
 }
 return function drawPolar(c,x,y,W,H,t,title=false){
  // Portrait titles extend 95 CSS pixels beneath the menu. Use the full
  // viewport ratio when choosing a side-by-side layout on short tablets.
  const w=max(164,round(W/2.2)),h=max(68,round(H*w/W));
  const wide=title&&W>=510&&c.canvas.width>=c.canvas.height*1.08;
  const floor=title?.9*max(1,H-(wide?0:95)):H-8;
  const foot=round((H-floor)*h/H),key=[w,h,wide,title,foot].join();
  if(!cache.has(key)){
   if(cache.size>=6)cache.delete(cache.keys().next().value);
   cache.set(key,vista(w,h,title,wide,foot))
  }
  c.save();c.translate(x,y);c.scale(W/w,H/h);c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(cache.get(key),0,0);
  if(t){
   const r=pencil(c);
   for(let j=0;j<26;j++){
    const u=(j*29+t/150+4*sin(t/740+j)+w)%w,v=(j*97+t/62)%h;
    r(u,v,j%5?1:2,1,'#f7ffff');
    if(j%5===0)r(u,v-1,1,3,'#deffff99')
   }
  }
  c.restore()
 }
})();
;

// ── tram.js ──
'use strict';
// Frostlock aerial tram. The painted strips are wider than the viewport so
// pulling the same route backwards also reverses the parallax on the descent.
const cableScreen=(()=>{
 const {round,floor,min,max,sin,cos,abs}=Math;
 const ink='#14132f',iron='#34335a',steel='#666a94',ice='#a8e4ff',white='#f2ffff',
  blue='#4980b3',shade='#591e35',red='#ad2935',fire='#f05130',orange='#ff8b32',
  brass='#c67523',gold='#ffbf33',light='#ffe686',warm='#fff6c9';
 let cached;
 function glow(c,x,y,r,color){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function circle(r,x,y,size,k){
  for(let j=-size;j<=size;j++){
   const u=round(Math.sqrt((size+.15)**2-j*j));
   r(x-u,y+j,2*u+1,1,k)
  }
 }
 function stroke(r,x,y,u,v,k,size=1){
  const n=max(abs(u-x),abs(v-y),1);
  for(let i=0;i<=n;i++)r(x+i*(u-x)/n,y+i*(v-y)/n,size,size,k)
 }
 function background(w,h){
  const rnd=prng(7412),n=k=>floor(rnd()*k),frame=tileCanvas(w,h);
  function strip(pan,paint){
   const width=w+pan,cv=tileCanvas(width,h),ctx=cv.getContext('2d');
   paint(ctx,pencil(ctx),width);return cv
  }
  const sky=strip(6,(c,r,width)=>{
   const shade=c.createLinearGradient(0,0,0,h*.57);
   ['#101337','#1a2053','#232f6f','#425091','#88619e','#ef87a1','#ffbf89'].forEach((v,i)=>shade.addColorStop(i/6,v));
   c.fillStyle=shade;c.fillRect(0,0,width,h);
   for(let i=0;i<w*h/285;i++){
    const x=n(width),y=n(.39*h);
    r(x,y,1,1,i%4?'#92b8ff':'#ffeed1');
    if(i%23===0){r(x-1,y,3,1,white);r(x,y-1,1,3,white)}
   }
   // Backlit moon with a cool rim.
   const x=round(w*.81),y=round(h*.218),R=max(9,round(min(h*.050,w*.075)));
   glow(c,x,y,R*3.65,'#9ef7ff81');
   circle(r,x,y,R+1,'#8cd7fc');circle(r,x,y,R,'#ecffff');
   circle(r,x-2,y-R*.12,R-2,'#fffcee');
   circle(r,x+R*.38,y+R*.34,round(R*.22),'#c6ebff');
   circle(r,x+R*.52,y,round(R*.1),'#c6ebff');
   for(let i=0;i<20;i++){
    const a=n(width),b=round(.31*h)+n(.17*h);
    r(a,b,17+n(60),1,'#fbc0c749');r(a+5,b+2,9+n(12),1,'#ffd1bb5e')
   }
  });
  // Two folds of the aurora slide in front of the stars at different speeds.
  function ribbon(layer){
   return strip(layer?16:28,(c,r,width)=>{
    for(let x=0;x<width;x++){
     const s=x/w,phase=layer*2.7;
     const bottom=round(h*(.223+layer*.052+.061*sin(s*7+phase)+.044*cos(11*s+phase)+.012*sin(s*29)));
     const length=round(h*(.137+.045*cos(s*22+phase)))+n(9);
     const alpha=(.65+rnd()*.30)*min(1,max(.07,(.87-s)*4));
     const g=c.createLinearGradient(x,bottom-length,x,bottom+1);
     g.addColorStop(0,layer?'#9b48fd00':'#317fd000');
     g.addColorStop(.53,layer?'#688bff42':'#32e1b75e');
     g.addColorStop(.94,layer?'#72bcffc2':'#64ffd9df');
     g.addColorStop(1,layer?'#b56afe30':'#62faff5b');
     c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x,bottom-length,1,length+1);
     if(n(4)!==0)r(x,bottom-2,1,1,layer?'#c8c4ff':'#96ffcd')
    }
    c.globalAlpha=1
   })
  }
  function range(pan,base,size,pal){
   return strip(pan,(c,r,width)=>{
    // Build craggy ridges one sliver at a time. The right faces catch
    // moonlight, the left break up into long purple shadow gullies.
    for(let x=-size;x<width+size;x+=size+n(size*.55)){
     const y=round(base)+n(size*.46),slope=.67+rnd()*.49;
     let jitter=0;
     for(let i=-size*2;i<=size*2;i++){
      jitter=clamp(jitter+n(3)-1,-3,3);
      const v=round(y+abs(i)*slope+sin(i*.29)*1.4+jitter);
      const ridge=max(0,round(size*.48-abs(i)*.48+sin(i*.65)*4+n(4)));
      if(v>h)continue;
      r(x+i,v,1,h,pal[i>0?1:0]);
      if(i%5===0||sin(i*.24)>.34)r(x+i,v+1,1,n(size*.67),pal[i>0?0:1]);
      if(ridge>0){
       r(x+i,v,1,ridge,pal[i>0?3:2]);
       if((i+size*2)%3)r(x+i,v,1,max(1,ridge*.4),pal[i>0?4:3])
      }
     }
    }
   })
  }
  function fir(r,x,y,size,palette){
   const [lo,mid,top,cap]=palette;
   r(x-1,y-size,3,size,lo);
   for(let k=4;k>=0;k--){
    const level=round(y-size+k*size*.148),length=round(size*(.232+.028*k));
    for(let j=0;j<=length;j++){
     const a=round((.46+k*.044)*j),shadow=round(a*.61);
     r(x-a,level+j,2*a+1,2,lo);
     if(j<length*.88)r(x-a,level+j,a+shadow+1,1,mid);
     if(j<length*.7){
      r(x-a,level+j,a+1,1,top);
      if(j<length*.55)r(x-a,level+j,round(a*.62)+1,1,cap)
     }
    }
    if(length>12){
     for(const dir of [-1,1]){
      const y0=level+round(length*.49);
      for(let a=0;a<length*.6;a++){
       const b=round(a*.45+2*cos(a*.33));
       r(x+a*dir,y0+b,2,4,lo);
       r(x+a*dir,y0+b,2,2,dir<0?top:mid);
       if(dir<0)r(x+a*dir,y0+b-1,1,2,cap)
      }
     }
    }
   }
  }
  const far=range(16,h*.328,round(h*.156),['#7769a8','#867fc0','#a599ce','#c2c4f1','#fff0ed']);
  const peaks=range(49,h*.416,round(h*.184),['#3a477f','#50649e','#678bc5','#97d2f0','#d8faff']);
  const valley=strip(89,(c,r,width)=>{
   const surface=round(h*.76);
   function ground(x){return round(h*(.66+.045*sin(x/39)-.028*cos(x/29)))}
   for(let x=0;x<width;x++){
    const y=ground(x);
    r(x,y,1,h,'#36467a');r(x,y+6+n(8),1,h,'#485992');
    r(x,y+10+n(7),1,h,'#6b7ab3');
    if(x%2===0)r(x,y-n(6),1,8,'#344578')
   }
   r(0,surface,width,h,'#5067a4');
   for(let i=0;i<width*.6;i++)r(n(width),surface+n(h*.11),3+n(14),1,i%3?'#6f91c4':'#375788');
   // Tiny chalets sit in ribbons around the edge of the lake.
   for(let i=1;i>=0;i--)for(let x=n(7);x<width;x+=10+n(13)){
    const y=surface-2-i*10-n(6),size=4+n(5),church=n(11)===0;
    if(y<ground(x)+2)continue;
    r(x-size-2,y-1,2*size+3,3,'#888dc5');
    r(x-size,y-6,size*2,7,'#312d58');
    r(x-size,y-6,size,7,'#5e3c64');
    if(church){
     r(x-3,y-17,7,17,iron);r(x-1,y-15,3,3,light);
     for(let a=0;a<4;a++)r(x-a,y-26+a*2,2*a+1,3,ink);
     r(x,y-28,1,2,gold);glow(c,x,y-14,6,'#ffa9496b')
    }else{
     r(x-3,y-10-size*.3,2,6,iron);
     r(x-4,y-10-size*.3,3,1,'#bdd7f2')
    }
    for(let j=0;j<size;j++){
     r(x-size-1+j,y-6-j,size*2+2-2*j,1,j<2?'#6478ab':'#a2bfe8');
     r(x-size-1+j,y-6-j,2,1,j<1?'#7785bf':'#d5e8fc')
    }
    r(x-size-1,y-6,size*2+2,1,iron);
    for(let a=x-size+1;a<x+size-1;a+=3)r(a,y-4,2,n(2)?2:3,n(3)?gold:warm);
    glow(c,x,y-3,size*2,'#f8873568');
    if(!i)for(let j=0;j<4;j++)r(x-2+n(3),surface+j*2,2+n(3),1,j%2?'#e5947f':'#ffd282')
   }
  });
  const pines=strip(167,(c,r,width)=>{
   for(let x=0;x<width;x++){
    const y=round(h*(.84+.037*cos(x/29)));
    r(x,y,1,h,'#273466');r(x,y,1,6,'#405b96')
   }
   for(let x=0;x<width;x+=5+n(4)){
    const y=round(h*(.874+.037*cos(x/29)));
    fir(r,x,y,11+n(h*.084),['#1c2a58','#263974','#4d69a4','#5c8ec7'])
   }
  });
  const close=strip(376,(c,r,width)=>{
   for(let x=0;x<width;x++){
    const y=round(h*(.953+.041*sin(x/43)));
    r(x,y,1,h,'#111b42');r(x,y,1,4,'#20315e')
   }
   for(let x=0;x<width;x+=13+n(12)){
    const y=h+6;
    const high=n(6)===0;
    fir(r,x,y,round(h*(high ? .26 : .13))+n(h*.107),['#0c1432','#142851','#295188','#4575a4'])
   }
  });
  const snow=Array.from({length:round(w*h/790)},()=>({x:n(w),y:n(h),s:n(4)}));
  return {w,h,frame,sky,high:ribbon(0),low:ribbon(1),far,peaks,valley,pines,close,snow}
 }
 function gondola(c,r,x,wire,t,up){
  // Articulated steel hanger, rollers and car. The hanger pivots while
  // the cabin stays level under gravity.
  const swing=round(1.7*sin(t/480)),cx=x+swing,y=wire+22;
  for(const d of [-11,11]){
   const a=x+d,b=wire-round(d*.09);
   circle(r,a,b-2,5,ink);circle(r,a,b-2,3,steel);circle(r,a,b-2,2,iron);
   r(a+round(2*cos(t/75)),b-2+round(2*sin(t/75)),1,1,ice);
   stroke(r,a-2,b,cx-2,y,ink,5);stroke(r,a-1,b,cx-1,y,steel,2);
   stroke(r,a,b,cx,y,ice)
  }
  stroke(r,x-15,wire+2,x+14,wire-1,ink,4);
  stroke(r,x-14,wire+3,x+13,wire,steel,1);
  circle(r,cx,y-3,5,ink);circle(r,cx,y-3,3,steel);circle(r,cx,y-3,1,gold);
  c.save();c.translate(cx,y);
  // Undercarriage and rounded enamel body.
  r(-33,49,66,5,ink);r(-31,51,62,1,steel);
  r(-38,2,76,48,ink);r(-41,6,82,41,ink);r(-36,47,72,5,ink);
  r(-39,7,78,38,shade);r(-37,6,74,43,red);r(-35,8,70,42,shade);
  r(-39,10,78,32,fire);r(-39,6,78,28,gold);
  r(-38,9,76,1,light);r(-38,35,76,1,brass);r(-38,37,76,1,light);
  r(-38,38,76,3,gold);r(-36,42,72,6,red);r(-34,48,68,1,fire);
  for(const edge of [-36,35]){
   r(edge,10,2,25,orange);r(edge,33,2,12,brass);
   r(edge,39,2,2,light);r(edge,44,2,2,shade)
  }
  // Large lit windows, lit bench seats and open curtains.
  for(const [a,width] of [[-34,19],[-13,27],[16,18]]){
   r(a,10,width,25,shade);r(a+1,11,width-2,23,ink);
   r(a+2,12,width-4,20,orange);r(a+2,13,width-4,17,light);r(a+2,15,width-4,11,warm);
   r(a+2,30,width-4,3,brass);r(a+2,29,width-4,1,red)
  }
  r(-34,12,3,20,red);r(30,12,2,20,red);
  for(let i=0;i<6;i++){r(-32,12+i,6-i,1,fire);r(25+i,12+i,6-i,1,fire)}
  // Reuse the same actors the player saw on the platform.
  c.save();c.beginPath();c.rect(-34,11,68,22);c.clip();
  drawActor(c,'hero',0,37,t>2300?'down':up?'right':'left',0,t);
  towns.drawLead(c,up?22:-22,37,up?'right':'left',t);
  if(!tideResting())drawActor(c,'labGuide',up?-24:24,36,up?'right':'left',0,t);
  c.restore();
  for(const [a,width] of [[-34,19],[-13,27],[16,18]]){
   for(let j=0;j<min(width-5,13);j++)r(a+width-5-j,12+j,2,1,'#ffffff61');
   r(a+1,33,width-2,2,shade);r(a,35,width,1,light)
  }
  for(const d of [-15,14]){
   r(d,8,2,40,shade);r(d,9,1,38,brass);r(d,12,1,22,light);
   r(d,37,2,5,ink);r(d,38,1,3,white)
  }
  // A four-point ice emblem on the door.
  r(-12,36,25,12,red);r(-12,37,25,1,fire);
  for(let j=-5;j<=5;j++){
   const a=5-abs(j);
   r(-a,42+j,2*a+1,1,light);
   if(a>1)r(2-a,42+j,2*a-3,1,shade)
  }
  r(0,40,1,5,white);r(-2,42,5,1,white);
  for(const edge of [-38,38]){
   r(edge-2,37,5,6,ink);r(edge-1,38,3,4,gold);r(edge-1,38,3,2,warm);
   glow(c,edge,39,10,'#ffae3788')
  }
  // Snow settles in small clumps on the ribbed roof.
  r(-42,2,84,6,ink);r(-40,0,80,7,shade);r(-35,-2,70,3,iron);
  r(-40,3,80,2,red);r(-40,3,80,1,fire);r(-41,6,82,1,brass);
  for(let j=-39;j<40;j++){
   const a=round(sin(j*.28)+cos(j*.46));
   r(j,a-1,1,3,blue);r(j,a-2,1,3,ice);r(j,a-2,1,1,white)
  }
  for(let j=-33;j<=33;j+=6)r(j,5,2,1,light);
  r(-39,1,3,3,ice);r(29,1,2,4,ice);r(32,0,1,3,white);
  c.restore()
 }
 return function cableScreen(d){
  const up=d.to!=='summit'&&!d.back&&d.to!=='village',t=reduced?0:now-d.started;
  const k=reduced ? .5 : clamp(t/3800,0,1),p=up?k:1-k;
  if(!City3.cableRide?.(d,k)){
  const scale=min(W/196,H/180),w=round(W/scale),h=round(H/scale);
  if(!cached||cached.w!==w||cached.h!==h)cached=background(w,h);
  const {frame,sky,high,low,far,peaks,valley,pines,close,snow}=cached;
  const c=frame.getContext('2d'),r=pencil(c);
  function pan(layer){c.drawImage(layer,-round((layer.width-w)*p),0)}
  pan(sky);c.globalAlpha=.88+.1*sin(t/750);pan(high);
  c.globalAlpha=.75+.14*cos(t/811);pan(low);c.globalAlpha=1;
  for(const layer of [far,peaks,valley,pines])pan(layer);
  const x=round(w*(.39+.22*p)),wire=round(h*.517-45-(p-.5)*min(26,.09*h));
  for(let j=0;j<w;j++){
   const dy=round((x-j)*.09);
   r(j,wire+dy-1,1,3,ink);r(j,wire+dy-1,1,1,steel);
   r(j,wire+dy+6,1,1,iron)
  }
  gondola(c,r,x,wire,t,up);
  pan(close);
  for(const f of snow){
   const x=(f.x+w*2+sin(t/600+f.y)*4-p*(48+46*f.s))%w,y=(f.y+t*(.014+f.s*.008))%h;
   r(x,y,f.s===3?2:1,1,f.s>1?'#f7ffffde':'#d5ffff95');
   if(f.s===3&&f.x%4===0){r(x+1,y-1,1,3,'#d9ffffca');r(x+2,y,1,1,'#e3ffffce')}
  }
  g.save();g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,W,H);g.restore();
  }
  const short=H<460,bw=min(W-30,312),top=short?8:21;
  box((W-bw)/2,top,bw,short?48:65,12,'#121934ed','#70dfec',1.6);
  const dest={summit:'High Array',pass:'Frostlock Pass',spine:'Aurora Spine',basin:'Icefall Basin',village:'Frostlock Pass'};
  text(d.to==='pass'?'CHAPTER 07   /   LAST GONDOLA':d.to==='basin'||d.to==='village'?'FROSTLOCK   /   EAST LIFT':d.to==='spine'?'ROUTE 06   /   SKY TRAM':'SKY TRAM   /   STORMSPIRE',W/2,top+(short?13:20),short?10:12,'#8cf7ed','center',900);
  text(dest[d.to],W/2,top+(short?31:45),short?18:22,warm,'center',900);
  button(W/2-80,H-(short?54:65),160,44,'Arrive',disembark,'subtle')
 }
})();
;

// ── snow-ui.js ──
'use strict';
// Frostlock Pass. All effects run from the game clock. The ice, actors and
// cable station are drawn on the same 16-pixel grid as the other regions.
function snowDetails(c,t){
 const s=progress.ice,r=pencil(c);
 for(const [x,y,a] of world.surf){
  const p=Math.sin(a+t/675);
  if(p>.63){r(x-1,y,3,1,'#ddfffb');r(x,y-1,1,3,'#fdffff')}
 }
 if(scene==='icevault')drawTitan(c,px(11),py(8),t);
 if(scene==='glacier'){
  for(const side of s.mirrors){
   const x=side==='west'?104:488;
   for(let i=0;i<18;i++){
    const a=i*Math.PI/9+t/1000;
    r(x+Math.cos(a)*25-1,213+Math.sin(a)*28-1,3,3,i%3?'#fcffb2':'#ffbd52')
   }
  }
  if(s.scarf){
   c.drawImage(world.ledge,95,350);
   for(let j=0;j<4;j++){r(108+j*8,366+j%2*5,3,4,'#426ba9');r(108+j*8,366+j%2*5,3,1,'#c0f0ff')}
  }
 }
 if(scene==='pass'){
  for(const key of s.bells){
   const i=chimeNames.indexOf(key),x=[136,360,584][i],y=[143,279,143][i];
   for(let j=0;j<9;j++){
    const a=j*.698+t/1280;
    r(x+Math.sin(a)*17,y+Math.cos(a)*16,2,2,j%2?'#fff9ca':'#8ffffd')
   }
   r(x-5,y-2,11,3,'#fff6c4');r(x-3,y-8,7,8,'#ffdc81');r(x-2,y-7,2,6,'#ffffff')
  }
 }
 if(scene!=='glacier'){
  const w=world.cv.width,h=world.cv.height;
  for(let j=0;j<(scene==='pass'?222:50);j++){
   const k=1+j%3,dx=(j*317+t*(.009+k*.002)+4*Math.sin(t/750+j))%w,dy=(j*47+t*(.014+k*.005))%h;
   r(dx,dy,k===3?2:1,k>1?2:1,'#ffffffdb')
  }
 }
}
function tramDock(c,t){
 const r=pencil(c),x=px(16),y=py(14);
 for(let i=0;i<88;i++){
  r(x+i,y-39-i*.46,1,2,'#142844');r(x+i,y-37-i*.46,1,1,'#a4faeb')
 }
 r(x-3,y-43,7,14,'#1c2841');r(x-8,y-42,16,5,'#ffbc5b');
 r(x-19,y-32,39,26,'#142340');r(x-17,y-30,35,22,'#c4463b');
 r(x-17,y-30,35,3,'#ffbc51');r(x-21,y-34,43,4,'#edffff');
 for(let i=-1;i<2;i++){
  r(x-5+11*i,y-26,10,12,'#28375c');r(x-4+11*i,y-25,8,9,'#8ee6ed');r(x-4+11*i,y-25,3,9,'#c0fcff')
 }
 r(x-15,y-12,31,2,'#ffc356');r(x-12,y-6,25,3,'#203957')
}
function whiteoutFx(t,L,base,w,h,safe){
 const u=L+w*.245,cy=base-h*.33;
 g.save();g.globalAlpha=Math.sin(t*Math.PI);
 if(safe){
  const s=Math.min(w*.22,h*.45)*(1-.24*t);
  disk(u,cy,s,'#54ffeb32','#c1ffed',2);
  for(let j=0;j<7;j++){
   const x=u+Math.cos(j*4)*s*.8,y=base-s*(.28+j%3*.42+1.2*t);
   box(x-2,y-7,4,14,1,aqua);box(x-7,y-2,14,4,1,aqua)
  }
 }else{
  for(let j=0;j<74;j++){
   const x=L+w*((j*.237+1-t*1.3+3)%1),y=base-h*((j*.318+1.5-t*.65)%1);
   shape([[x,y],[x+7,y-6],[x+20,y-10],[x+11,y-3]],j%3?'#c6efff':'#78c4ff')
  }
 }
 g.restore()
}
function frostStar(cx,cy,r,fill,line){
 const a=[];
 for(let j=0;j<10;j++){
  const theta=j*Math.PI/5,d=j%2?r*.49:r;
  a.push([cx+Math.sin(theta)*d,cy-Math.cos(theta)*d])
 }
 shape(a,fill,line,Math.max(1,r*.11))
}
function winterGem(cx,cy,r){
 const top=[cx,cy-r],bt=[cx,cy+r],a=[cx-r*.65,cy-r*.04],b=[cx+r*.65,cy-r*.04],m=[cx-r*.16,cy+r*.18];
 shape([a,top,b,bt],'#277bbb','#efffff',2);
 shape([top,m,a],'#acfaff');shape([a,m,bt],'#53c9fa');shape([m,b,top],'#e9ffff');shape([m,b,bt],'#6387f0');
 shape([top,[cx+r*.14,cy-r*.44],b],'#7ee4f8')
}
function rinkMark(x,y,s){
 disk(x,y,s*.36,'#243454','#ffe19c',s*.075);
 disk(x,y,s*.22,'#ce8129','#fbc24f',s*.05);
 disk(x,y,s*.12,'#fff5ac')
}
// On the ice either swipe from any square, tap in a direction, or use
// the four buttons. The key and touch actions all share skateMove().
let glideTouch=null;
function startGlideTouch(p,id){
 const d=modal;if(d?.type!=='skate')return false;
 const a=d.rect;
 if(!a||p.x<a.x||p.x>a.x+a.w||p.y<a.y||p.y>a.y+a.w)return false;
 if(!glideTouch&&now>=d.until&&!d.solved)glideTouch={...p,id,d};
 return true
}
function endGlideTouch(e){
 const q=glideTouch;if(!q||q.id!==e.pointerId)return;
 glideTouch=null;
 if(e.type!=='pointerup'||modal!==q.d)return;
 const p=point(e),{x,y,s}=modal.rect,{n}=rinks[modal.id],pos=modal.state.pos;
 let dx=p.x-q.x,dy=p.y-q.y;
 if(Math.hypot(dx,dy)<14){
  dx=p.x-(x+s*(pos%n+.5));dy=p.y-(y+s*(Math.floor(pos/n)+.5));
  if(Math.hypot(dx,dy)<s*.42)return
 }
 skateMove(Math.abs(dx)>Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down');draw()
}
function skateScreen(d){
 const wide=H<506&&W>=480;
 const {x,y,w,h,cx,b}=centered(wide?682:443,613);
 const board=rinks[d.id],{n,stars,rocks}=board;
 const side=wide?x+w*.515:x+15,bw=wide?w*.455:w-30,mid=side+bw/2;
 const s=Math.floor(Math.min(65,(wide?w*.46:w-42)/n,(h-(wide?63:237))/n));
 const size=s*n,l=(wide?x+w*.255:cx)-size/2,top=wide?y+49+(h-57-size)/2:y+96+(h-237-size)/2;
 d.rect={x:l,y:top,s,w:size};
 const tally=stars.filter((v,i)=>d.state.mask&1<<i).length;
 text(board.title,x+17,y+28,21,cream,'left',900,w-122);closeButton(x+w-27,y+26,()=>{
  if(!d.solved)closePanel();
  else {d.until=now;landSlide(d)}
 });
 text(tally+' / '+stars.length+' stars',x+w-57,y+27,14,gold,'right',800,w*.30);
 text('Collect the stars, then reach the gold gate.',mid,y+(wide?59:54),14,aqua,'center',800,bw);
 text('Slide until a rock or the edge stops you.',mid,y+(wide?82:75),13,cream,'center',600,bw);
 if(wide&&h>336)text('Swipe on the ice or use the arrows.',mid,y+106,13,dim,'center',600,bw);
 box(l-5,top-4,size+10,size+11,10,'#0e274b','#6bc9ed',2);
 const moving=now<d.until&&!reduced;
 const prev=moving?d.history.at(-1):d.state;
 const frac=moving?clamp((now-d.started)/(d.until-d.started),0,1):1;
 const ease=frac*(1.22-.22*frac);
 const cur=d.state.pos,q=prev.pos;
 const ax=l+(q%n+.5+(cur%n-q%n)*ease)*s,ay=top+(Math.floor(q/n)+.5+(Math.floor(cur/n)-Math.floor(q/n))*ease)*s;
 for(let i=0;i<n*n;i++){
  const u=l+(i%n)*s,v=top+Math.floor(i/n)*s,xx=u+s/2,yy=v+s/2;
  const wall=rocks.includes(i),k=stars.indexOf(i);
  box(u+.5,v+.5,s-1,s-1,3,wall?'#294c76':i%2===(n%2?0:Math.floor(i/n)%2)?'#7dc9ec':'#9ddff6');
  if(wall){
   const a=s*.35;
   shape([[xx-a,yy-a*.55],[xx-a*.3,yy-a],[xx+a*.8,yy-a*.7],[xx+a,yy+a*.6],[xx+a*.33,yy+a],[xx-a,yy+a*.72]],'#455384','#21385c',1.4);
   shape([[xx-a,yy-a*.55],[xx-a*.3,yy-a],[xx+a*.8,yy-a*.7],[xx+a*.9,yy],[xx,yy+a*.16],[xx-a,yy-a*.09]],'#e5f8ff')
  }else{
   box(u+s*.11,v+s*.11,s*.42,2,1,'#d5ffffa0');
   if(i===n-1)rinkMark(xx,yy,s);
   if(k!==-1&&!(d.state.mask&1<<k))frostStar(xx,yy,s*.34,'#ffe381','#9a5826')
  }
 }
 if(moving){
  g.beginPath();g.moveTo(l+(q%n+.5)*s,top+(Math.floor(q/n)+.5)*s);g.lineTo(ax,ay);
  g.strokeStyle='#f2fbffbc';g.lineWidth=s*.22;g.stroke()
 }
 const face=d.hint||d.dir;
 g.save();g.translate(Math.round(ax),Math.round(ay+s*.42));g.scale(s/30,s/30);
 drawActor(g,'hero',0,0,face,moving?1+Math.floor(frac*4)%2:0,reduced?0:now);g.restore();
 if(d.hint){
  const [dx,dy]=dirs[d.hint],x1=ax+dx*s,y1=ay+dy*s;
  disk(x1,y1,s*.30,gold,ink,1.2);text(({up:'↑',down:'↓',left:'←',right:'→'})[d.hint],x1,y1,s*.44,ink,'center',900)
 }
 const hint=d.hint?'Slide '+d.hint+' next.':d.warning||(tally===stars.length?'All stars! Reach the gold gate.':'Swipe the ice or tap an arrow.');
 text(hint,mid,b-116,14,d.warning||d.hint?gold:dim,'center',700,bw);
 const dw=(bw-18)/4;
 ['left','up','down','right'].forEach((dir,i)=>{
  const tx=side+i*(dw+6),ty=b-98;
  box(tx,ty,dw,40,9,d.hint===dir?gold:'#345777',d.hint===dir?'#ffe499':'#668ca8',1.5);
  const [a,bv]=dirs[dir],dx=tx+dw/2,dy=ty+20,col=d.hint===dir?ink:cream;
  g.save();g.translate(dx,dy);g.rotate(Math.atan2(bv,a));
  shape([[-11,-2],[3,-2],[3,-9],[12,0],[3,9],[3,2],[-11,2]],col);g.restore();
  hit(tx,ty,dw,40,'Slide '+dir,()=>skateMove(dir))
 });
 const sw=(bw-14)/3;
 button(side,b-49,sw,36,'Undo',()=>skateMove('undo'),d.history.length&&!d.solved?'subtle':'off');
 button(side+sw+7,b-49,sw,36,'Reset',()=>skateMove('reset'),'subtle');
 button(side+sw*2+14,b-49,sw,36,'Hint',()=>skateMove('hint'),'sea')
}

// The chimes and bridge show their changes on the actual area maps.
function snowRewardScreen(d){
 const view=City3.active(),vw=Math.min(454,W-18);
 const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:10,w:vw,h:H-20,cx:W/2,b:H-10}:centered(450,493);
 if(view){
  box(x,y,w,74,15,'#101c3cf2','#96e8ff',1.5);
  box(x,b-109,w,109,15,'#101c3cf2','#96e8ff',1.5)
 }
 const end=d.type==='aurora',bell=d.type==='chime',bridge=d.id==='seal',s=progress.ice;
 const all=bell&&s.bells.length===3,goal=snowGoal();
 const title=end?'Frostlock Pass':all?'The caves are open':bell?chimeLabels[d.which]+' awake':bridge?'A path across the ice':rinks[d.id].title+' cleared';
 const line=end?'CHAPTER 7 COMPLETE':bell?'VILLAGE CHIMES    '+s.bells.length+' / 3':('ICE CROSSING    ·    '+d.moves+' SLIDES');
 text(line,cx,y+26,13,aqua,'center',900,w-30);
 text(title,cx,y+56,22,cream,'center',900,w-25);
 if(!view){
 const [sx,sy,sw,sh]=end||all?[12,0,712,553]:bell?[[15,42,242,181],[229,176,262,199],[460,42,242,181]][d.which]:bridge?[146,8,300,314]:[d.id==='west'?10:394,121,188,161];
 const scale=Math.min((w-34)/sw,(h-187)/sh);
 const ww=sw*scale,hh=sh*scale,u=cx-ww/2,v=y+77+(h-187-hh)/2;
 const image=end?polarMap('pass'):world,t=reduced?2300:now-d.started;
 const k=clamp((t-190)/1260,0,1);
 box(u-2,v-2,ww+4,hh+4,12,ink,border,2);
 g.save();g.beginPath();g.roundRect(u,v,ww,hh,10);g.clip();g.imageSmoothingEnabled=false;
 if(bridge||all||end){
  const before=end?(maps.snowDusk=maps.snowDusk??buildFrostlock(false)):d.old;
  g.drawImage(before.cv,sx,sy,sw,sh,u,v,ww,hh);
  if(k)g.drawImage(image.cv,sx,sy+sh*(1-k),sw,sh*k,u,v+hh*(1-k),ww,hh*k);
  if(k>0&&k<1)box(u,v+hh*(1-k),ww,2,1,'#c6ffea')
 }else{
  g.drawImage(image.cv,sx,sy,sw,sh,u,v,ww,hh);
  const yy=v+hh*.54;
  for(let j=0;j<3;j++){
   const wave=(t/1820+j/3)%1;
   disk(cx,yy,(.10+.44*wave)*hh,'#00000000','rgba(195,255,250,'+(.81-.8*wave)+')',2.5)
  }
  for(let j=0;j<8;j++){
   const a=j*Math.PI/4+t/1380;
   frostStar(cx+Math.cos(a)*hh*.35,yy+Math.sin(a)*hh*.35,hh*.032,gold,'#fffcbb')
  }
 }
 g.restore();
 }
 const name=frostSignal();
 const sub=end?'Next route  ·  Cloudwalk':all?'The northern gate is clear.':bell?name+' broke through the frost.':bridge?'Frosttitan is waiting in the vault.':s.mirrors.length===2?'The two beams meet at the seal.':'A beam of light travels across the ice.';
 text(sub,cx,b-84,15,cream,'center',600,w-33);
 if(end){
  button(cx+3,b-61,w/2-19,45,'Return to caves',()=>go('toCaves'));
  button(x+16,b-61,w/2-19,45,'Keep exploring',closePanel,'subtle')
 }
 else button(x+16,b-61,w-32,45,goal.title,()=>go(goal.target))
}
function relicScreen(d){
 const view=d.type==='capsule'&&City3.active(),vw=Math.min(439,W-18);
 const {x,y,w,h,cx,b}=view?{x:(W-vw)/2,y:10,w:vw,h:H-20,cx:W/2,b:H-10}:centered(425,490);
 if(view){
  box(x,y,w,74,15,'#101c3cf2','#96e8ff',1.5);
  box(x,b-133,w,133,15,'#101c3cf2','#96e8ff',1.5)
 }
 const prism=d.type==='prism',who=progress.storm.reply;
 const cy=y+78+(h-209)*.5,r=Math.min(w*.28,(h-209)*.414),t=reduced?0:now-d.started;
 text(prism?'AURORA VAULT':'CAPSULE    /    01',cx,y+27,13,aqua,'center',900);
 text(prism?'The Ice Prism':'The other scanner',cx,y+56,23,cream,'center',900,w-30);
 if(!view){
 disk(cx,cy,r,'#102140','#7192be',2);
 for(let i=0;i<28;i++){
  const a=i*.2244+t/4000;
  disk(cx+Math.sin(a)*r*.92,cy+Math.cos(a)*r*.92,i%4?1.7:3,i%4?aqua:gold)
 }
 if(prism){
  for(let j=0;j<6;j++){
   const a=j*Math.PI/3+t/3500;
   frostStar(cx+Math.sin(a)*r*.67,cy+Math.cos(a)*r*.67,r*.085,'#ddfcff','#92c3fc')
  }
  winterGem(cx,cy+Math.sin(t/420)*r*.04,r*.62)
 }else{
  const u=r*.53;
  box(cx-u,cy-r*.72,2*u,r*1.5,r*.14,'#325a80','#81eff0',2);
  box(cx-u*.81,cy-r*.60,1.62*u,r*.81,r*.08,'#122541','#75add0',1.5);
  drawImageFit(lyraPortrait(),cx-u*.73,cy-r*.56,u*1.46,r*.66);
  const d=cy-r*.5+((1+Math.sin(t/318))/2)*r*.59;
  box(cx-u*.8,d,u*1.6,2,1,'#83ffe6');
  for(let j=0;j<3;j++)disk(cx+(j-1)*r*.23,cy+r*.49,r*.068,t===0||t%2100>230+j*358?gold:'#113350',ink,1.1)
 }
 }
 text(prism?'The prism fits a slot in the ice.':who==='lyra'?'A picture of Tide appears.':'Its serial number matches yours.',cx,b-107,15,aqua,'center',800,w-24);
 text(prism?'Three lights flicker beneath your gloves.':'Three knocks. Your scanner answers.',cx,b-83,14,cream,'center',600,w-27);
 button(x+16,b-62,w-32,46,prism?'Open the capsule':'Call '+names[who],prism?openCapsule:readCapsule)
}
;

// ── sky-art.js ──
'use strict';
// The Stormspire skyline is static. Only wind-blown sparks move across it.
const drawSky=(()=>{
 const cache=new Map(),{min,max,round,abs,sin,cos}=Math;
 function build(w,h,title,wide,foot){
  const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c),rng=prng(7603),n=k=>Math.floor(rng()*k);
  const ink='#121730',indigo='#222448',violet='#433d66',rust='#9d433c',bronze='#e67c40',
   gold='#ffc660',ivory='#fff3bd',blue='#23799c',cyan='#6df9ff';
  function oval(x,y,a,b,k){
   for(let j=-b;j<=b;j++){
    const d=round(Math.sqrt(1-(j/(b+.25))**2)*a);
    r(x-d,y+j,2*d+1,1,k)
   }
  }
  function glow(x,y,s,col){
   const g=c.createRadialGradient(x,y,0,x,y,s);
   g.addColorStop(0,col);g.addColorStop(1,'#ffeba900');c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s)
  }
  const X=w*(wide?.265:.5),Y=h*(wide?.54:title?.455:.5),R=round(min(h*.161,w*(wide?.089:.16)));
  const colors=['#15173c','#212054','#372b72','#573e8b','#814e9b','#ae5a9c','#d57099','#f78681','#ffa559','#ffd362','#ffe58b','#eba16d','#ad6187'];
  const step=Y/10;
  r(0,0,w,h,'#603e72');
  colors.forEach((k,i)=>r(0,step*i,w,Math.ceil(step)+1,k));
  for(let i=0;i<w/2;i++)r(n(w),n(Y*.72),1,1,i%2?'#ceafd7':ivory);
  glow(X,Y,3*R,'#ffaf46e8');oval(X,Y,R,R,'#fff19a');oval(X,Y,R-3,R-3,'#fff8ca');
  for(let i=0;i<30;i++){
   const x=n(w),y=Y*.59+n(Y*.57);
   r(x,y,n(w*.16)+3,1,'#ffb190');r(x+4,y-1,n(10),1,'#ffd995')
  }
  // Undersides of the thunderheads catch the last light.
  for(let i=0;i<2;i++){
   for(let u=-20;u<w+30;u+=10+n(11)){
    const y=Y*(.1+.57*min(1,abs(X-u)/(.4*w)))+n(Y*.16)-i*h*.145;
    const a=n(22)+14,b=round(a*.52);
    r(u-a,0,a*2,round(max(0,y)),i?indigo:'#584580');
    oval(u,y,a,b,i?'#64609a':'#ffb28d');oval(u,y-2,a,b,i?'#352f62':'#9864a5');
    oval(u-4,y-5,a,b,i?indigo:'#584580')
   }
  }
  for(let i=0;i<2;i++){
   const size=round(min(32,h*.16));
   for(let x=-size;x<w+size;x+=size+n(size)){
    const y=Y+(i?.24:.03)*Y+n(size*.65);
    for(let j=-size;j<size;j++){
     const d=abs(j),v=y+d*.88+n(4);
     r(x+j,v,1,h,i?(j>0?'#4a386a':'#604380'):(j>0?'#8e5281':'#b0628b'));
     r(x+j,v,1,n(6)+1,i?'#a36393':'#ef9993');
     if((x<X)===(j<0))r(x+j,v,1,1,gold)
    }
   }
  }
  // Narrow towers, bridges, and lit service windows punctuate the ridgeline.
  for(let i=0;i<2;i++)for(let x=-4;x<w;x+=6+n(8)){
   const y=h*(.66+i*.12)+n(h*.14),a=6+n(8),k=i?indigo:'#453362';
   r(x,y,a,h,k);r(x+1,y-2,a-2,3,k);r(x+2,y-3-n(6),2,7,k);
   if(i&&n(3)===1){
    r(x-2,y-1,a+4,2,ink);r(x,y-4,a,3,blue);r(x+2,y-6,a-4,2,rust)
   }
   for(let j=1;j<6;j++)if(n(3)){
    r(x+2,y+j*4,1,2,i?gold:'#f79178');r(x+4,y+j*4,1,2,i?bronze:'#bc76a0')
   }
  }
  function spire(x,y,side){
   const b=round(h*.19);
   r(x-1,y,3,h,ink);r(x,y,1,b,gold);r(x-7,y+b,15,h,ink);
   r(x-6,y+b+2,2,h,rust);r(x+4,y+b+2,2,h,rust);
   for(let j=0;j<6;j++){
    r(x-1-j,y+b-12+2*j,3+2*j,2,blue);r(x-j,y+b-12+2*j,1,2,cyan)
   }
   for(let j=0;j<3;j++){
    r(x-8,y+b+j*5,17,3,ink);r(x-7,y+b+j*5,15,1,bronze);
    r(x-2,y+b+j*5+1,5,2,cyan)
   }
   for(let j=0;j<3;j++){r(x-4,y+j*3,9,2,ink);r(x-3,y+j*3,7,1,gold)}
   const end=round(X-x)*side;
   for(let j=0;j<=end;j++){
    const v=y+b+6+round((h*.65-y)*j/end)+8*sin(j*Math.PI/end);
    r(x+j*side,v,1,1,ink);r(x+j*side,v+2,1,1,ink)
   }
   let u=x;
   for(let j=0;j<y+1;j++){
    const t=round(x+side*(sin(j*.24)*3+sin(j*.44)*2+j*.17)),v=y-j;
    r(min(u,t)-2,v-2,abs(t-u)+5,4,'#83dfff36');r(min(u,t),v,abs(t-u)+1,1,'#e1ffff');
    u=t
   }
   glow(x,y,14,'#81fbffb8');oval(x,y-1,2,3,cyan);r(x-1,y-2,3,2,'#ffffff')
  }
  const spread=w*(wide?.2:title?.395:.442);
  spire(round(X-spread),h*.52,1);spire(round(X+spread),h*.49,-1);
  function platform(x,y,a){
   const b=round(min(8,h*.047));
   for(let i=0;i<=9;i++)oval(x,y+9-i,a,b,i===0?ink:i<4?rust:i<6?gold:ink);
   oval(x,y,a,b,gold);oval(x,y,a-2,b-1,rust);oval(x,y,a-5,b-1,indigo);
   oval(x,y,a-8,b-2,blue);oval(x,y,a-10,b-2,violet);
   for(let j=-3;j<=3;j++)r(x+j*(a/4),y+b+3-j*j*.24,3,2,j?bronze:cyan);
   glow(x,y+b+4,9,'#49f6ff88')
  }
  if(!title){
   platform(w*.24,h-foot,round(w*.22));platform(w*.76,h-foot,round(w*.22))
  }
  return cv
 }
 return function drawSky(c,x,y,W,H,t,title=false){
  const w=max(158,round(W/2.25)),h=max(62,round(H*w/W)),wide=title&&W>=510&&W>=H*1.08;
  const foot=round(8*h/H),key=[w,h,wide,title,foot].join();
  if(!cache.has(key)){
   if(cache.size>=6)cache.delete(cache.keys().next().value);
   cache.set(key,build(w,h,title,wide,foot))
  }
  c.save();c.translate(x,y);c.scale(W/w,H/h);c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,w,h);c.clip();c.drawImage(cache.get(key),0,0);
  const r=pencil(c);
  for(let j=0;j<26;j++){
   const u=(j*29+t/112+6*sin(t/820+j)+w)%w,v=h-((j*97+t/78)%h)+cos(j+t/461);
   r(u-1,v-1,4,3,'#ffe58440');r(u,v,j%3?1:2,1,j%2?'#ffdf88':'#a5fcff')
  }
  c.restore()
 }
})();
;

// ── sky-ui.js ──
'use strict';
// Add movement in world coordinates. World canvases and collision maps stay static.
function stormDetails(c,t){
 const r=pencil(c),s=progress.storm;
 for(const [x,y,a] of world.surf){
  const u=Math.sin(t/680+a);
  if(u>.62){r(x-1,y,3,1,'#aeffff');r(x,y-1,1,3,'#fffac3')}
 }
 if(scene==='summit'){
  drawRaptor(c,px(11),py(8),t);
  if(progress.storm.reply)tramDock(c,t)
 }
 if(scene==='spire'){
  for(const side of s.rods){
   const x=side==='west'?136:632;
   for(let i=0;i<5;i++){
    const y=164-i*7;
    r(x-10+i,y,21-2*i,2,'#44eef9');r(x-7+i,y,8,1,'#f3ffff')
   }
   for(let i=0;i<9;i++){
    const a=i*2.09+t/460,v=i*6+t/76;
    r(x+Math.sin(a)*14,164-v%54,2,2,'#a7ffff')
   }
  }
 }
 if(scene==='grid')for(const side of s.cells){
  const x=side==='west'?120:472;
  for(let i=0;i<10;i++){
   const a=t/530+i*.628;
   r(x+Math.cos(a)*19-1,232+Math.sin(a)*19-1,3,3,'#8bfffd')
  }
  r(x-8,266,16,2,'#8bfffd')
 }
}
function overloadFx(t,L,base,w,h,stop){
 const x=L+w*.752,y=base-h*.36;
 g.save();g.globalAlpha=Math.sin(Math.PI*t);
 if(stop){
  for(let i=0;i<10;i++){
   const a=i*.628+.1*t,k=(.6+.64*t)*Math.min(w*.20,h*.42);
   const u=x+Math.cos(a)*k,v=y+Math.sin(a)*k;
   shape([[u-4,v-5],[u+5,v-11],[u+1,v+4],[u-6,v+8]],i%2?gold:'#9cffff')
  }
 }else{
  const target=L+w*.24;
  for(const [weight,col] of [[10,'#5373e88a'],[4,'#97e2ff'],[1.7,cream]]){
   g.beginPath();g.moveTo(x,y);
   for(let i=1;i<13;i++){
    const u=x+(target-x)*i/12;
    g.lineTo(u+(i%2===1?-5:2),y-h*.3*Math.sin(Math.PI*i/12)+Math.sin(i*14+t*7)*h*.09)
   }
   g.lineTo(target,base-8);g.strokeStyle=col;g.lineWidth=weight;g.stroke()
  }
 }
 g.restore()
}
function skyBolt(x,y,r,col=gold){
 shape([[x+r*.08,y-r],[x-r*.56,y+r*.1],[x-r*.06,y+r*.1],[x-r*.26,y+r],[x+r*.61,y-r*.19],[x+r*.12,y-r*.19],[x+r*.39,y-r]],col)
}
function platformScreen(){
 const {x,y,w,h,cx,b}=centered(420,466);
 text('The mountain line',x+18,y+29,20,cream,'left',900,w-68);closeButton(x+w-27,y+27);
 const room=h-232;
 drawImageFit('terra',x+20,y+49,w-40,room);
 text('Terra  ·  Verdant Hollow',cx,b-164,15,aqua,'center',800,w-32);
 text('The line to Stormspire climbs through Copper Heights.',cx,b-140,14,cream,'center',600,w-30);
 button(x+16,b-115,w-32,43,'Read the roots',readRoots,'subtle');
 button(x+16,b-62,w-32,46,'Board for Copper Heights',()=>skyrail('spire'))
}
function spireView(title,caption,line,action,next,two=false){
 const w=Math.min(W-22,418),x=W*.5-w*.5,short=H<430;
 const header=short?47:63,h=short?86:101,y=H-h-10;
 box(x,10,w,header,14,'#111933ee','#8098c6',1.4);
 text(caption,W/2,short?23:29,12,gold,'center',800,w-22);
 text(title,W/2,short?42:52,short?18:21,cream,'center',900,w-20);
 box(x,y,w,h,16,'#101939ee','#5edddd',1.4);
 text(line,W/2,y+(short?16:22),15,aqua,'center',750,w-26);
 if(two)button(x+10,H-64,w*.44-13,44,'Keep exploring',closePanel,'subtle');
 button(x+(two?w*.44+3:10),H-64,two?w*.56-13:w-20,44,action,next)
}
function rodScreen(d){
 if(City3.active()){
  const q=skyGoal(),ally=sparks.find(k=>progress.sightings.includes(k));
  return spireView((d.side==='west'?'West':'East')+' rod charged','CHARGED CELLS   /   '+progress.storm.rods.length+' OF 2',ally+' filled a power cell.',q.title,()=>go(q.target))
 }
 const {x,y,w,h,cx,b}=centered(420,472);
 const ally=sparks.find(k=>progress.sightings.includes(k));
 const count=progress.storm.rods.length,west=d.side==='west';
 const goal=skyGoal();
 text('CHARGED CELLS    '+count+' / 2',cx,y+28,13,aqua,'center',800);
 text((west?'West':'East')+' rod charged',cx,y+58,23,cream,'center',900,w-30);
 const sz=Math.min(w*.66,h-202),cy=y+84+sz/2,k=reduced?1:clamp((now-d.started)/850,0,1);
 disk(cx,cy,sz*.50,'#162543','#536482',2);
 for(let i=0;i<12;i++){
  const a=i*.524+(reduced?0:now/2200);
  skyBolt(cx+Math.cos(a)*sz*.55,cy+Math.sin(a)*sz*.48,sz*.047,i<k*12?gold:border)
 }
 drawImageFit(ally,cx-sz*.485,cy-sz*.45,sz*.97,sz*.90);
 text(ally+' filled a power cell.',cx,b-88,15,aqua,'center',700,w-34);
 button(x+16,b-62,w-32,46,goal.title,()=>go(goal.target))
}
function powerScene(d){
 const end=d.type==='skyEnd';
 if(City3.active()){
  if(end)return spireView('Stormspire shines again','CHAPTER 06   /   COMPLETE','Next signal  ·  Route 06, Aurora Spine','Visit the tram',()=>go('tram'),true);
  return spireView('Power restored','POWER STATION   /   ONLINE','The bridge to the summit lift is open.','Ride to the summit',()=>go('elevator'))
 }
 const {x,y,w,h,cx,b}=centered(462,506);
 text(end?'CHAPTER 6 COMPLETE':'STATION ONLINE',cx,y+25,13,aqua,'center',800);
 text(end?'Stormspire shines again':'Power restored',cx,y+55,22,cream,'center',900,w-28);
 const boxW=w-30,boxH=h-182;
 const prev=end?(maps.spireOff=maps.spireOff??expandStormspire(buildStormspire(false),false)):d.old;
 const next=end?stormMap('spire'):world;
 const [sx,sy,sw,sh]=end?[45,13,672,542]:[46,11,500,357];
 const scale=Math.min(boxW/sw,boxH/sh);
 const ww=sw*scale,hh=sh*scale,u=cx-ww/2,v=y+75+(boxH-hh)/2;
 const k=reduced?1:clamp((now-d.started-350)/1350,0,1);
 box(u-2,v-2,ww+4,hh+4,10,ink,border,1.5);
 g.save();g.imageSmoothingEnabled=false;g.beginPath();g.roundRect(u,v,ww,hh,9);g.clip();
 g.drawImage(prev.cv,sx,sy,sw,sh,u,v,ww,hh);
 if(k>0)g.drawImage(next.cv,sx,sy+sh*(1-k),sw,sh*k,u,v+hh*(1-k),ww,hh*k);
 if(k>0&&k<1){g.fillStyle='#8ffff1';g.fillRect(u,v+hh*(1-k)-1,ww,2)}
 g.restore();
 text(end?'Next signal  ·  Frostlock Pass':'The bridge to the summit lift is open.',cx,b-84,15,aqua,'center',700,w-34);
 if(end){
  button(cx+3,b-61,w/2-19,45,'Visit the tram',()=>go('tram'));
  button(x+16,b-61,w/2-19,45,'Keep exploring',closePanel,'subtle')
 }
 else button(x+16,b-61,w-32,45,'Ride to the summit',()=>go('elevator'))
}
function lensScreen(d){
 const {x,y,w,h,cx,b}=centered(414,451);
 text('SUMMIT RELIC',cx,y+29,13,aqua,'center',800);
 text('The Storm Lens',cx,y+61,24,cream,'center',900,w-34);
 const r=Math.min((h-212)*.4,w*.24),cy=y+80+(h-212)*.5;
 const time=reduced?0:now-d.started;
 disk(cx,cy,r,'#825036',gold,3);
 disk(cx,cy,r*.91,'#24547a','#ffae41',3);
 disk(cx,cy,r*.70,'#183559','#88fff7',2);
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8+time/3500,s=Math.sin(a),c=Math.cos(a);
  disk(cx+c*.82*r,cy+s*.82*r,r*.036,i%2?gold:aqua);
  if(i%2)continue;
  const u=cx+c*r*1.15,v=cy+s*r*1.15;
  shape([[u-c*6,v-s*6],[u-s*3,v+c*3],[u+c*8,v+s*8],[u+s*3,v-c*3]],i%4?cream:gold)
 }
 skyBolt(cx,cy,r*.61);
 text('The scanner picks up three knocks.',cx,b-105,15,cream,'center',700,w-26);
 text('Someone is waiting for an answer.',cx,b-82,14,aqua,'center',600,w-28);
 button(x+16,b-62,w-32,46,'Open the radio',tuneStormRadio)
}
function radioScreen(){
 const {x,y,w,h,cx,b}=centered(436,460);
 text('Three knocks from the ice',cx,y+33,20,cream,'center',900,w-32);
 text('Choose one person to trace the signal.',cx,y+64,15,dim,'center',700,w-24);
 const sz=Math.min(w*.45,h-206);
 for(let i=0;i<2;i++){
  const who=i?'terra':'lyra',u=cx+(i?1:-1)*w*.225;
  drawImageFit(who,u-sz/2,y+77+(h-206-sz)*.5,sz,sz);
  hit(u-sz/2,y+77,sz,h-206,names[who],()=>radioReply(who))
 }
 button(x+16,b-116,w-32,44,'1  ·  Lyra   /   Check the lab records',()=>radioReply('lyra'),'sea');
 button(x+16,b-62,w-32,44,'2  ·  Terra   /   Follow the roots',()=>radioReply('terra'))
}
;

// ── grove-art.js ──
'use strict';
// Layered forest. Only motes, the Seeker and the near verge move during travel.
const drawGrove=(()=>{
 const cache=new Map();
 function draw(c,w,h,mode){
  const r=pencil(c),rnd=prng(765),n=m=>Math.floor(rnd()*m),line=Math.floor(h*.76);
  const oval=(x,y,a,b,col)=>{
   for(let j=-b;j<=b;j++){
    const u=Math.round(Math.sqrt(1-(j/(b+.2))**2)*a);
    r(x-u,y+j,1+2*u,1,col)
   }
  };
  const sky=['#133448','#1a5256','#23746a','#3f9474','#61ac78','#92ce81','#c8e38c','#fff3a9'];
  for(let j=0;j<8;j++)r(0,h*j/10,w,Math.ceil(h/10)+2,sky[j]);
  const light=w*(mode==='pass'?.68:.54);
  for(const rad of [71,57,46,36,27,20,13])oval(light,h*.4,rad,rad,rad===13?'#fffdda':'#fff78e33');
  for(let k=0;k<3;k++){
   for(let x=-6;x<w;x+=2){
    const m=line-h*(.25-.07*k+.066*Math.sin(.078*x+k*2)+.035*Math.sin(.2*x+k*.5))+n(4);
    r(x,m,3,Math.ceil(h-m),['#77b888','#468f79','#256865'][k])
   }
   for(let i=0;i<w/6;i++){
    const x=n(w),u=line-h*(.29-.079*k+.066*Math.sin(.078*x+k*2)+.05*rnd()),a=2+n(4);
    for(let j=1;j<=a;j++)r(x-j,u+j*2,2*j,2*j+2,['#77b888','#468f79','#256865'][k])
   }
  }
  const high=mode==='view';
  for(let k=0;k<3;k++)for(let x=-5;x<w+12;x+=12+n(26)){
   const a=Math.abs(x-light)/w;
   if(a<.10+k*.098||high&&a<.41)continue;
   let width=Math.floor(3+k*4+n(7)),lean=(x-light)*.13;
   for(let y=0;y<line+8;y++){
    const at=x+lean*(y/line-.5)+Math.sin(x+y*.045)*2;
    const v=width+Math.floor(Math.max(0,y-line+11)*.62);
    r(at,y,v,1,['#366962','#204550','#1a2839'][k]);
    r(at+(x<light?v-3:0),y,3,1,['#638866','#54734f','#82593e'][k]);
    if(n(20)===1)r(at+n(width),y,1,3,'#14273e77')
   }
   for(let i=0;i<6;i++){
    const l=x+n(24)-10,b=n(h*.38),f=5+n(10);
    oval(l,b,f,Math.ceil(f*.6),['#2c675d','#21534f','#163a40'][k]);
    for(let j=0;j<5;j++)r(l+n(f)-f/2,b+n(f)-f*.65,4,2,'#578f594b')
   }
  }
  if(high){
   for(let j=0;j<4;j++)for(let x=-10;x<w+12;x+=9+n(5)){
    const y=line-h*.11+j*11+Math.sin(x*.09)*4+n(4);
    leaves(c,x,y+6,7+n(5),x+200*j,j%3)
   }
   for(let j=0;j<3;j++){
    const x=w*(.27+j*.22),y=h*(.61-.12*(j===1));
    r(x-2,y,5,28,'#315449');r(x-6,y+1,13,10,'#814a32');r(x-3,y+3,3,5,'#ffdb74');r(x+2,y+3,3,5,'#fffccd');
    for(let v=0;v<9;v++)r(x-v,y-7+v,v*2+1,2,v===8?'#422939':v<5?'#ffae40':'#b94234')
   }
  }
  for(let i=0;i<w/7;i++){
   const x=n(w),d=Math.abs(x-light)/w,y=8+n(15)+h*.25*d;
   for(let j=0;j<3;j++){
    let z=y-j*8;
    oval(x,z,18,10,['#103444','#124643','#186149'][j]);
    for(let k=0;k<8;k++)r(x+n(30)-15,z+n(13)-5,3+n(4),2,'#8bbb572f')
   }
   if(n(3)===0){
    const m=y+14+n(h*.21);
    for(let v=y+5;v<m;v++){
     let u=x+Math.sin(v*.14)*2;r(u,v,1,1,'#2c5340');
     if(n(4)===0)r(u-n(4),v,4,2,n(2)?'#3b9255':'#84ae47')
    }
    oval(x+Math.sin(m*.14)*2,m,2,3,'#ffb844');r(x+Math.sin(m*.14)*2,m,1,2,'#ffffbd')
   }
  }
  r(0,line,w,h-line,'#256c69');
  for(let i=0;i<w*.62;i++)r(n(w),line+n(h-line),4+n(13),1,n(2)?'#6bc692':'#95e9b3');
  if(mode==='pass'){
   r(0,line,w,h-line,'#609644');r(0,line+6,w,19,'#d99d54');
   for(let i=0;i<w*1.5;i++)r(n(w),line+7+n(17),1+n(6),1,n(3)?'#f1c572':'#b77b45');
   for(let i=0;i<w*1.7;i++){
    const x=n(w),y=line+27+n(Math.max(1,h-line-26));
    r(x,y,2+n(4),1,n(3)?'#80b443':'#3f7b43');
    if(i%13===0)flower(c,x,y,n(3))
   }
  }else if(!high){
   for(const mid of mode==='title'?[w*.5]:[w*.24,w*.76]){
    const y=h-(mode==='title'?Math.round(h*.23):5);
    const z=Math.round(w*(mode==='title'?.38:.226));
    for(let k=3;k>=0;k--)oval(mid,y+k*2,z+k,Math.ceil(h*.057),['#acd25d','#638c46','#81503f','#302d42'][k]);
    for(let i=0;i<z*1.3;i++)r(mid+n(2*z)-z,y-n(h*.04),3,1,rnd()<.5?'#f6f789':'#75ae4a');
   }
  }
  for(let j=0;j<3;j++){
   const s=(light-w*.06+j*12);
   for(let i=0;i<line+4;i++)r(s-i*.44,i,3+j*4+Math.floor(i/14),1,'#fffdb022')
  }
  for(let x=0;x<w;x+=3+n(4)){
   if(mode==='pass'||mode==='title'||high||x<w*.09||x>w*.91){
    const y=h-1-n(5);
    oval(x,y,8,5,'#163d40');oval(x-2,y-3,5,3,'#257553');
    r(x-1,y-7,2,5,'#75bd4f');r(x-3,y-7,2,2,'#9fe968');
    if(n(3)===0)flower(c,x,y-6,n(3))
   }
  }
 }
 return function render(c,x,y,W,H,t,mode='battle',travel=.5){
  if(mode===true)mode='title';
  const w=mode==='pass'?Math.max(164,Math.round(W/2.55)):Math.max(155,Math.round(W/2.3)),h=Math.max(73,Math.round(H*w/W)),sw=mode==='pass'?w*2:w,k=mode+w+'/'+h;
  if(!cache.has(k)){
   if(cache.size>6)cache.delete(cache.keys().next().value);
   const a=tileCanvas(sw,h);draw(a.getContext('2d'),sw,h,mode);cache.set(k,a)
  }
  c.save();c.translate(x,y);c.scale(W/w,H/h);c.imageSmoothingEnabled=false;
  c.beginPath();c.rect(0,0,w,h);c.clip();
  c.drawImage(cache.get(k),-Math.round((sw-w)*travel),0);
  const r=pencil(c);
  for(let j=0;j<37;j++){
   const u=(j*53+t/130+Math.sin(t/850+j)*6+w)%w,v=(h*2-((j*91+t/88)%h))%h;
   r(u,v,2,1,'#fffa96');if(Math.sin(t/360+j)>.34){r(u-1,v-1,4,3,'#fff28948');r(u,v-1,1,3,'#fffed7')}
  }
  if(mode==='pass'){
   const u=Math.round(w*(.27+travel*.48)),v=Math.floor(h*.76)+17,dir=modal.to==='wood'?'right':'left';
   drawActor(c,'hero',u,v,dir,1+Math.floor(t/160)%2,t);
   const lead=towns.lead(),offset=dir==='right'?-20:20,walk=1+Math.floor(t/140)%2;
   if(lead)towns.creature(c,{kind:lead,x:u+offset,y:v,dir,walk},t);
   if(guideTile)drawActor(c,'labGuide',u+offset*(lead?2:1),v,dir,walk,t);
   for(let i=0;i<13;i++)leaves(c,Math.round(i*w*.18-w*travel),h+10,9,12+i,1)
  }
  c.restore()
 }
})();
function passScreen(d){
 const p=reduced?.5:clamp((now-d.started)/2900,0,1),into=d.to!=='ember';
 if(!City3.ashWalk?.(d,p))drawGrove(g,0,0,W,H,reduced?0:now,'pass',into?p:1-p);
 const w=Math.min(W-30,352),x=(W-w)/2;
 box(x,18,w,65,12,'#122f39ec','#bcda83',1.6);
 text(d.to==='wood'||d.back?'ROUTE 04   /   HOLLOW WATCH':into?'ROUTE 04   /   THE ASH TRAIL':'THE ASH TRAIL   /   EMBERFALL',W/2,38,12,gold,'center',900);
 text(d.to==='fern'?'Fernway':into?'Verdant Hollow':'Emberfall',W/2,63,22,cream,'center',900);
 button(W/2-80,H-65,160,44,'Arrive',passEnd,'subtle')
}
function woodDetails(c,t){
 const r=pencil(c);
 for(const [x,y,phase] of world.surf){
  const k=(t/2400+phase)%1,u=x+Math.sin(phase*19+t/730)*4,v=y-k*14;
  r(u,v,1,1,'#fff9a6');
  if(k<.34)r(u-1,v-1,3,3,'#e6ff7666')
 }
 if(scene==='root')drawOaklord(c,px(11),py(8),t);
 if(scene==='wood')for(const site of woodSites()){
  if(!progress.wood.runes.includes(site.kind))continue;
  const u=px(site.x),v=py(site.y)-45;
  r(u-6,v-3,13,7,'#103b3b');r(u-5,v-2,11,5,'#92ef85');r(u-2,v-1,5,3,'#f5ffcb')
 }
}
function rootFx(t,l,b,w,h){
 const a=Math.sin(Math.PI*t);
 for(let j=-2;j<=2;j++){
  const x=l+w*(.24+j*.07);
  for(let k=0;k<20;k++){
   const f=k/20;
   const u=x+Math.sin(f*6+j+t*4)*w*.034,v=b-h*(.39+.09*Math.cos(j))*a*f;
   box(u-4,v-3,8,7,2,k%3?'#985736':'#c4863c');
   if(k%4===1){const z=k%8===1?1:-1;shape([[u,v],[u+z*5,v-8],[u+z*15,v-10],[u+z*9,v-1]],'#a6e34f','#377240',1)}
  }
 }
}
;

// ── grove-ui.js ──
'use strict';
// Stones, living bridge and the hidden machine.
function woodMark(k,x,y,r){
 g.save();g.translate(x,y);g.scale(r/20,r/20);
 if(k==='dew'){
  shape([[0,-19],[11,-4],[13,4],[10,11],[4,15],[-4,15],[-11,10],[-13,3],[-10,-5]],'#5ee3ed','#cdfaff',2);
  shape([[-8,1],[-5,-4],[-5,5],[2,11],[-5,9]],'#fffedc')
 }else if(k==='sun'){
  for(let i=0;i<8;i++){
   g.rotate(Math.PI/4);shape([[-3,-12],[0,-20],[3,-12]],'#ffe46c')
  }
  disk(0,0,9,'#ffb948','#fff59d',2)
 }else if(k==='fern'){
  shape([[-13,14],[-14,1],[-5,-10],[16,-17],[13,0],[3,12]],'#90dc60','#d7ff89',2);
  shape([[-18,18],[-3,-2],[11,-11],[1,1]],'#37845a');
  shape([[-4,1],[-8,-7],[1,-2],[10,3]],'#37845a')
 }else{
  for(let j=0;j<6;j++){
   g.rotate(Math.PI/3);
   shape([[0,0],[-6,-10],[0,-19],[6,-10]],j%2?'#ffc8dd':'#f97fa8','#ffeaf1',1)
  }
  disk(0,0,5,'#ffcf59','#fffcce',2)
 }
 g.restore()
}
function lookoutScreen(){
 if(City3.active()){
  const w=Math.min(470,W-24),l=(W-w)*.5,s=(w-32)/3,f=progress.wood;
  box(l,14,w,50,16,'#102c3cef','#b2eab8',1.5);
  text('Highbough lookout',l+18,39,20,cream,'left',800,w-76);closeButton(l+w-28,39);
  box(l,H-110,w,98,16,'#102c3cef','#b2eab8',1.5);
  text(f.rubbing?'Choose a stone on the forest floor.':'Ask Ivy for a copy of the carvings.',W/2,H-87,15,aqua,'center',700,w-24);
  if(!f.rubbing)button(l+10,H-67,w-20,45,'Find Ivy',()=>go('ivy'));
  else runes.forEach((k,i)=>{
   const known=f.runes.includes(k);
   button(l+10+(s+6)*i,H-67,s,45,glyphs[k]+(known?' ✓':''),()=>fromBranch(k),known?'subtle':'gold')
  });
  return
 }
 const {x,y,w,h,b,cx}=centered(547,446),top=y+54;
 text('Highbough lookout',x+18,y+27,20,cream,'left',800,w-76);closeButton(x+w-28,y+26);
 const a=h-171;
 g.save();g.beginPath();g.roundRect(x+14,top,w-28,a,10);g.clip();
 drawGrove(g,x+14,top,w-28,a,reduced?0:now,'view');g.restore();
 const f=progress.wood;
 text(f.rubbing?'Pick a stone to climb down and walk there.':'Ask Ivy for a copy of the carvings.',cx,b-86,15,aqua,'center',700,w-34);
 if(!f.rubbing){button(x+16,b-62,w-32,45,'Find Ivy',()=>go('ivy'));return}
 const s=(w-44)/3;
 for(const [i,k] of ['dew','fern','sun'].entries()){
  const u=x+16+i*(s+6),known=f.runes.includes(k);
  disk(u+s/2,top+a*.44,19,'#123c36dc',known?aqua:gold,2);woodMark(k,u+s/2,top+a*.44,13);
  button(u,b-61,s,44,glyphs[k]+(known?' ✓':''),()=>fromBranch(k),known?'subtle':'gold')
 }
}
function imprintScreen(d){
 const {x,y,w,h,b,cx}=centered(386,385),count=progress.wood.runes.length;
 const cy=y+76+(h-210)/2,sz=Math.min(64,(h-209)*.39);
 text('RUBBING   ·   '+count+' OF 3',cx,y+29,14,aqua,'center',800);
 text(glyphs[d.kind]+' stone',cx,y+59,23,cream,'center',900);
 disk(cx,cy,sz+6,'#1e5e50','#d5e783',2);disk(cx,cy,sz-2,'#183a3c','#428574',2);
 woodMark(d.kind,cx,cy,sz*(reduced?.8:.75+Math.sin((now-d.started)/410)*.04));
 const clue={dew:'A drop falls on a sleeping seed.',fern:'A fern uncurls to catch the light.',sun:'The sun opens the first flower.'};
 text(clue[d.kind],cx,b-108,15,cream,'center',700,w-33);
 text(count===3?'All three marks are ready.':'The ink sinks into the paper.',cx,b-84,14,dim,'center',600,w-28);
 button(x+16,b-63,w-32,46,count===3?'Go to the seal':'Find next stone',()=>go(treeGoal().target))
}
function sproutScreen(d){
 if(City3.active()){
  const w=Math.min(408,W-24),l=(W-w)*.5;
  box(l,14,w,50,16,'#103435e9','#b8f293',1.5);
  text('The living bridge',W*.5,39,21,cream,'center',900,w-20);
  box(l,H-108,w,96,16,'#103435e9','#93dcac',1.5);
  text('The path to Rootheart is open.',W*.5,H-86,15,aqua,'center',800,w-23);
  button(l+10,H-67,w-20,45,'Cross the bridge',()=>go('grove'));return
 }
 const {x,y,w,h,cx,b}=centered(430,525);
 const ratio=Math.min((w-32)/206,(h-160)/305),ww=206*ratio,hh=305*ratio;
 const l=cx-ww/2,t=y+55,k=reduced?1:clamp((now-d.started)/1880,0,1);
 text('The living bridge',cx,y+29,22,cream,'center',900,w-35);
 g.save();g.beginPath();g.roundRect(l,t,ww,hh,12);g.clip();g.imageSmoothingEnabled=false;
 g.drawImage(d.old.cv,305,21,206,305,l,t,ww,hh);
 if(k>0)g.drawImage(world.cv,305,21+305*(1-k),206,305*k,l,t+hh*(1-k),ww,hh*k);
 if(k<1)for(let j=0;j<13;j++){
  const u=cx+Math.sin(j*3+k*6)*ww*.13,v=t+hh*(1-k)+Math.cos(j+k*10)*13;
  disk(u,v,1+j%4,j%2?'#d3ff7b':'#fffeac')
 }
 g.restore();text('The path to Rootheart is open.',cx,b-81,15,aqua,'center',800,w-35);
 button(x+16,b-61,w-32,45,'Cross the bridge',()=>go('grove'))
}
function sigilScreen(d){
 const {x,y,w,h,cx,b}=centered(427,457);
 const cy=y+79+(h-206)*.50,r=Math.min((h-206)*.4,w*.25);
 text('ROOTHEART   /   05',cx,y+28,13,aqua,'center',900);
 text('The Verdant Sigil',cx,y+59,24,cream,'center',900);
 disk(cx,cy,r,'#175942','#ffdd87',4);disk(cx,cy,r*.87,'#10363d','#7ecc6d',2);
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4+(reduced?0:now/6200);
  g.save();g.translate(cx,cy);g.rotate(a);g.translate(0,r*.63);g.rotate(-Math.PI*.73);woodMark('fern',0,0,r*.265);g.restore();
  disk(cx+Math.sin(a)*r*1.1,cy+Math.cos(a)*r*1.1,3,gold)
 }
 woodMark('bloom',cx,cy,r*.46);
 text('Something moves beneath the roots.',cx,b-91,16,cream,'center',700,w-28);
 button(x+15,b-63,w-30,46,'Read the carving',readRoots)
}
function rootsScreen(d){
 const {x,y,w,h,cx,b}=centered(490,536),p=d.page;
 const t=reduced?0:now/1100,hh=h-(h<404?224:245),top=y+54;
 const captions=['The hollow beneath','Director Veyr’s relay','Beyond the forest'];
 const lines=['The first tree lifts its roots. Terra brushes the soil from a steel door. Three locks pulse in time with the ground.','Veyr wired the anchors together. The power he drew from the reef and the crater is holding this door shut.','A fourth light flashes far to the north. “Stormspire,” Terra whispers. Then something knocks from the other side.'];
 text(captions[p],cx,y+28,21,cream,'center',900,w-36);
 const radius=Math.min(hh*.36,(w-64)*.29),cy=top+hh*.5;
 g.save();g.beginPath();g.roundRect(x+16,top,w-32,hh,10);g.clip();
 drawGrove(g,x+16,top,w-32,hh,reduced?0:now,'view');
 g.fillStyle='#071631cf';g.fillRect(x+16,top,w-32,hh);
 for(let j=0;j<3;j++){
  const a=(j/3)*Math.PI*2+Math.PI/2,u=cx+radius*1.48*Math.cos(a),v=cy+radius*.84*Math.sin(a),col=['#92eb82','#70eafa','#ff925c'][j];

  g.beginPath();g.moveTo(cx,cy);g.lineTo(u,cy);g.lineTo(u,v);g.strokeStyle=p?col:'#53707d';g.lineWidth=3;g.stroke();
  const k=reduced?.55:(t+.21*j)%1;
  if(p>0)disk(k<.6?cx+(u-cx)*k/.6:u,k<.6?cy:cy+(v-cy)*(k-.6)/.4,3,cream);
  disk(u,v,radius*.26,'#14263b',col,2);
  woodMark(['fern','dew','sun'][j],u,v,radius*.18)
 }
 const ring=radius*.54;
 disk(cx,cy,ring,'#162133','#ba9663',3);
 disk(cx,cy,ring*.77,'#253b51','#7d97a5',2);
 for(let j=0;j<8;j++)disk(cx+Math.cos(j*.7854)*ring*.87,cy+Math.sin(j*.7854)*ring*.87,2,gold);
 box(cx-2,cy-.68*ring,4,ring*1.36,2,'#0a1627');
 disk(cx,cy,ring*.34,'#121a31',gold,1.8);
 text('V',cx,cy,Math.max(10,.4*ring),gold,'center',900);
 if(p===2){
  const v=cy-radius*.94;
  disk(cx,v,radius*(.24+Math.sin(t*6)*.06),'#ba9fff42');
  shape([[cx,v-radius*.23],[cx+radius*.16,v],[cx,v+radius*.23],[cx-radius*.16,v]],'#ecdaff','#b788ff',2)
 }
 g.restore();
 const yy=top+hh+21;
 text(p===2?'CHAPTER 5 COMPLETE':'GUARDIAN TERRA   ·   '+(p+1)+' / 3',cx,yy,13,p===2?gold:aqua,'center',900);
 para(lines[p],x+20,yy+25,w-40,h<404?13:15,cream,h<404?17:20);
 button(x+16,b-60,w-32,44,['Trace the cables','Follow the signal','Keep exploring'][p],rootsNext)
}
;
