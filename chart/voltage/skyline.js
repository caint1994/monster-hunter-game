// Copper Heights and Stormspire. Paint a low resolution panorama once per
// aspect ratio and weather change. Battery use is independent of pixel density.
(() => {
 'use strict';
 const canvas=document.getElementById('skyline');
 if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:false});
 if(!ctx)return;
 canvas.style.imageRendering='pixelated';
 let lastW=0,twilight=false,city=false;
 function paint(){
   const h=320,w=Math.min(1024,Math.max(100,Math.round(h*innerWidth/Math.max(1,innerHeight))));
   const expert=document.body.dataset.mode==='expert';
   const spire=+document.body.dataset.board>=4;
   if(lastW===w&&twilight===expert&&city===spire)return;
   city=spire;
   twilight=expert;
   lastW=w;
   canvas.width=w;canvas.height=h;
   let seed=317;
   function random(n){
     seed=(Math.imul(1664525,seed)+1013904223)>>>0;
     return Math.floor(seed/4294967296*n)
   }
   const pick=a=>a[random(a.length)],sin=Math.sin;
   // Rasterise into one small buffer. The whole scene only needs one
   // canvas upload even on a high-density screen.
   const frame=ctx.createImageData(w,h),pixels=frame.data,inks=new Map();
   let mirror=false;
   function ink(c){
     let a=inks.get(c);
     if(!a){
       const n=parseInt(c.slice(1,7),16);
       a=[n>>16,n>>8&255,n&255,c.length===9?parseInt(c.slice(7),16)/255:1];
       inks.set(c,a)
     }
     return a
   }
   function span(x,y,b,color){
     if(y<0||y>=h)return;
     const alpha=color[3],end=(y*w+Math.min(w,x+b))*4;
     for(let j=(y*w+Math.max(0,x))*4;j<end;j+=4){
       if(alpha===1){pixels[j]=color[0];pixels[j+1]=color[1];pixels[j+2]=color[2]}
       else for(let k=0;k<3;k++)pixels[j+k]+=(color[k]-pixels[j+k])*alpha;
       pixels[j+3]=255
     }
   }
   function box(x,y,b,d,c){
     const color=ink(c);
     x=Math.floor(x);y=Math.floor(y);b=Math.ceil(b);
     if(b<0){x+=b;b=-b}
     if(mirror)x=w-x-b;
     for(let i=0;i<d;i++)span(x,y+i,b,color)
   }
   function oval(x,y,rx,ry,c){
     x=Math.round(x);y=Math.round(y);ry=Math.max(1,Math.round(ry));
     for(let i=-ry;i<=ry;i++){
       const r=Math.round(rx*Math.sqrt(1-i*i/(ry*ry)));
       box(x-r,y+i,2*r+1,1,c)
     }
   }
   function line(x,y,a,b,c,size=1){
     const n=Math.max(1,Math.ceil(Math.max(Math.abs(x-a),Math.abs(y-b))));
     for(let i=0;i<=n;i++)box(x+(a-x)*i/n,y+(b-y)*i/n,size,size,c)
   }
   function fade(x,y,b,d,...stops){
     const colors=stops.map(ink);
     for(let i=0;i<d;i++){
       const p=i/d*(colors.length-1),j=Math.floor(p);
       const c=colors[j].map((a,k)=>a+(colors[j+1][k]-a)*(p-j));
       span(mirror?w-x-b:x,y+i,b,c)
     }
   }
   function glow(x,y,r,c){
     const color=ink(c).slice(),a=color[3];
     if(mirror)x=w-x-1;
     for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){
       const q=i*i+j*j;
       if(q<r*r){color[3]=a*(1-Math.sqrt(q)/r);span(x+i,y+j,1,color)}
     }
   }
   const night=expert,storm=spire||night;
   const sunX=Math.round(w*.31),sunY=116;
   const dusk=night?['#09102a','#1d2052','#493b91','#9458ac','#e88ba7']:
     spire?['#071638','#184481','#337cc4','#64cfde','#f6e9bd']:
      ['#121e49','#35427d','#ae5f98','#ff9967','#ffda81'];
   fade(0,0,w,178,...dusk);
   const ice=night?'#85deff':'#fff8bb',light=night?'#bdaafa':'#ffdd8b';
   glow(sunX,sunY,101,night?'#6ad2ff5c':'#ffdd7db5');
   oval(sunX,sunY,33,33,night?'#d7f3ff':'#fffbc0');
   if(night){
    oval(sunX-12,sunY-7,31,31,'#4a4394');
    for(let i=0;i<w*.29;i++)box(random(w),random(84),1,1,ice)
   }else{
    for(let i=0;i<7;i++)box(sunX-34,sunY+i*4,68,i<4?1:2,'#ffaf693b')
   }
   const clouds=night?['#262558','#4c4588','#7455ad','#c18ac6']:spire?['#243065','#32578c','#718cca','#c2f8ff']:['#5a4275','#aa597c','#f58970','#ffc27a'];
   function cloud(x,y,r){
    const puffs=[];
    for(let j=-5;j<=5;j++){
     const z=(1-Math.abs(j)/6)*(r*.3+random(r*.5))+1;
     puffs.push([x+Math.round(r*j*.37),y-Math.round(z*.25),Math.round(z)])
    }
    for(let k=3;k>=0;k--){
     const shift=3-k;
     for(const [u,v,b] of puffs){
      if(b<shift*2)continue;
      oval(u-shift*2,v+shift*2,b+shift,Math.max(1,b*.84-shift*2),clouds[k])
     }
    }
    for(let j=0;j<8;j++)box(x-r+random(r*2),y+random(5),random(r)+3,1,pick(clouds))
   }
   for(let i=0;i<w/15;i++){
    let y=33+random(85),x=random(w);
    if(Math.abs(x-sunX)>55)cloud(x,y,6+random(23))
   }
   for(let i=0;i<9;i++){
    cloud(random(w*.23),52+random(53),10+random(24));
    cloud(w-random(w*.28),56+random(53),16+random(28))
   }
   for(let i=0;i<w*.085;i++)box(random(w),68+random(86),3+random(43),1+random(2),night?'#edc3fd48':'#ffe49580')
   function flash(x,y,base,breadth){
    let a=x,b=y;
    for(let j=0;b<base;j++){
     const u=a+(j%2?-1:1)*(3+random(breadth)),v=b+4+random(12);
     line(a-1,b-1,u-1,v-1,'#69deff26',3);line(a,b,u,v,'#c5feff');
     if(!random(3))line(u,v,u+random(23)-11,v+11,'#97e6ffc4');
     a=u;b=v
    }
    glow(x,y,17,'#8cf1ffb0')
   }
   if(storm){flash(~~(w*.13),72,175,12);flash(~~(w*.92),55,166,12)}
   // Layers of fractured copper cliffs, with a bright edge facing the valley.
   function ridge(base,amp,scale,p){
    let rough=0;
    const profile=[];
    for(let x=0;x<w;x++){
     rough=Math.min(5,Math.max(-5,rough+random(5)-2));
     const strength=Math.abs(sin(x/scale+.8*base)+.46*sin(x/(scale*.34))+.26*sin(x/8));
     const y=~~(base-amp*strength+rough*.6);
     profile.push(y);
     box(x,y,1,202-y,p[0]);
     const face=(profile[x-1]-y)*(x>sunX?-1:1);
     if(face>0)box(x,y,1,2+random(amp*.7),p[1]);
     if(face>1)box(x,y,1,1+random(4),p[2])
    }
    return profile
   }
   ridge(170,22,37,night?['#5c4e96','#7761ac','#b383cd']:spire?['#4978a3','#6fa6bb','#abd9d2']:['#bc6366','#d78166','#fcc784']);
   ridge(186,19,27,night?['#423974','#53468b','#926db5']:spire?['#29567d','#47779e','#77b3bf']:['#864569','#aa5663','#e99568']);
   const far=night?'#292c64':'#4e3962',beam=night?'#9170be':'#d37e6e',deep='#181e42',inkBlue='#101635';
   function tower(x,top,bottom,r,bold){
    const wall=bold?deep:far;
    box(x-r,top,2*r,bottom-top,wall);box(x-r,top,2, bottom-top,beam);
    box(x-r+3,top+1,r*.66,bottom-top-1,bold?'#344677':'#644673');
    box(x-r-2,top+4,2*r+4,3,wall);box(x-r-2,top+4,r+3,1,light);
    box(x-1,top-16,2,20,wall);
    box(x-~~(r*.52),top-5,r,7,wall);
    for(let j=top+9;j<bottom-2;j+=6){
     box(x-r,j,2*r,1,inkBlue);
     for(let b=x-r+2;b<x+r-2;b+=3)if(random(3))box(b,j+2,1,2,random(3)?light:'#7ae4f4')
    }
    for(let j=0;j<3;j++)box(x-3,top-8-3*j,6,1,ice);
    glow(x,top-16,bold?14:6,'#60faffb4');box(x-1,top-17,2,2,'#fffddc')
   }
   for(let x=0;x<w;){
    const r=3+random(7),y=175-random(spire?34:17);
    box(x,y,r*2,192-y,far);box(x,y,1,190-y,beam);
    for(let a=x+2;a<x+r*2;a+=3)for(let b=y+3;b<185;b+=3)if(!random(3))box(a,b,1,1,ice);
    x+=r*2-1
   }
   for(let i=0;i<(spire?12:4);i++)tower(random(w),122+random(44),186,4+random(5),false);
   if(spire){
    for(const a of [.065,.46,.96]){
     const x=~~(w*a);
     tower(x-13,113,185,6,true);tower(x+14,131,185,7,true);tower(x,83,185,10,true);
     box(x-14,103,28,4,'#5c80b0');box(x-14,103,28,1,'#7ff6ff')
    }
   }
   // Glints and reflections in the reservoir.
   fade(0,185,w,135,...(night?['#67549a','#3c3977','#101a38']:spire?['#5997b3','#344977','#0b1c36']:['#ff9766','#874461','#1c2450']));
   for(let j=0;j<w*3;j++){
    const x=random(w),y=185+random(131);
    box(x,y,2+random(12),1,Math.abs(sunX-x)<15+random(37)?'#fff4a886':random(2)?'#191f4d52':'#ffa99332')
   }
   function girder(x,y,u,v,metal){
    line(x-1,y,u-1,v,metal,3);
    line(x-1,y,u-1,v,'#87506a')
   }
   // Railway bridge. A row of trestles goes all the way across the valley.
   const level=209;
   for(let i=-1;i<w/52;i++){
    let x=12+i*52;
    box(x-6,level+8,12,130,deep);
    box(x-5,level+10,3,110,'#634461');
    box(x+4,level+10,3,118,inkBlue);
    for(let j=0;j<6;j++)box(x-7,level+20+j*16,15,2,inkBlue);
    girder(x,level+42,x+25,level+8,deep);girder(x,level+42,x-25,level+8,deep);
    for(let j=0;j<2;j++){
     girder(x+26*j,level,x+13+26*j,level+10,inkBlue);girder(x+13+26*j,level+10,x+26+26*j,level,inkBlue)
    }
   }
   box(0,level,w,3,inkBlue);box(0,level,w,1,light);box(0,level+10,w,3,inkBlue);box(0,level+11,w,1,'#633c56');
   for(let x=0;x<w;x+=5)box(x,level-2,2,2,deep);
   box(0,level-3,w,1,deep);
   for(let x=15;x<w+90;x+=73){
    box(x,level-32,2,32,deep);box(x-2,level-28,9,2,deep);line(x,level-14,x+7,level-27,deep);
    for(let j=0;j<73;j++)box(x-j,level-28+sin(Math.PI*j/73)*4,1,1,deep);
    glow(x,level-32,7,'#fda94da6');box(x,level-32,2,2,'#fff896')
   }
   // A skyrail train with lit windows passes below the conductor towers.
   function train(x,y){
    for(let i=0;i<4;i++){
     const z=x-32*i;
     box(z,y+2,31,8,inkBlue);box(z+1,y,27,7,'#c44d37');box(z+2,y,26,2,'#ffe195');
     if(!i){line(z+27,y+1,z+31,y+6,'#f18643',2);glow(z+32,y+6,10,'#ffc972aa');box(z+31,y+5,2,2,ice)}
     for(let j=0;j<5;j++)box(z+2+j*5,y+3,4,3,j===3?'#79e3fe':'#ffdf8a');
     box(z+1,y+7,29,1,'#ff9951');box(z+4,y+10,4,1,deep);box(z+24,y+10,4,1,deep)
    }
   }
   train(~~(w*.205),level-14);train(w+55,level-14);
   // Near cliffs, twisted electric cables and illuminated copper pylons.
   function pylon(x,y,r){
    for(let i=0;i<3;i++){
     const z=y+i*21;
     for(let j=0;j<85;j++)box(x-j+3,z-3+Math.sin(j*Math.PI/85)*9,1,1,inkBlue);
     for(let j=0;j<155;j++)box(x+j,z+Math.sin(j*Math.PI/155)*25,1,1,inkBlue);
     box(x-r-4,z,r*2+8,3,inkBlue);box(x-r-4,z,r*2+8,1,'#d48265');
     for(const e of [-1,1]){
      for(let a=0;a<3;a++)box(x+r*e-2,z-2-a*2,5,1,'#142444');
      box(x+r*e-1,z-6,2,6,'#547899');box(x+r*e,z-6,1,1,ice);
      line(x+r*e,z,x,z+12,inkBlue,2)
     }
    }
    girder(x-2,y-17,x-22,304,inkBlue);girder(x+1,y-17,x+22,304,inkBlue);
    for(let j=y+8;j<292;j+=17){
     const d=~~(3+19*(j-y+16)/(320-y));
     line(x-d,j,x+d+1,j+17,inkBlue,2);line(x+d,j,x-d-1,j+17,inkBlue,2);box(x-d,j,d*2,2,inkBlue)
    }
    box(x-1,y-24,2,22,deep);glow(x,y-23,13,'#ff9166c0');box(x-1,y-24,3,3,'#fffec7')
   }
   for(let i=0;i<2;i++){
    mirror=!!i;
    const edge=Math.round(w*(i?.082:.065));
    pylon(Math.max(4,edge-15),spire?157:i?103:136,16);
    for(let x=0;x<w;x++){
     const z=~~(225+Math.min(77,x*.9)+sin(x*.08)*5+random(6));
     box(x,z,1,h-z,inkBlue);box(x,z,1,random(12)+3,'#433458');
     if(random(3))box(x,z,1,random(5),'#974e52')
    }
    for(let j=0;j<w*.4;j++){
     const x=random(w),y=~~(234+Math.min(78,x*.9)+random(42));
     box(x,y,random(8)+2,1,'#543354')
    }
   }
   mirror=false;
   for(let j=0;j<w*.15;j++){
    const x=random(w),y=87+random(219);
    glow(x,y,5,'#ffb86666');box(x,y,1,1,ice)
   }


   ctx.putImageData(frame,0,0)
 }
 paint();
 new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:['data-mode','data-board']});
 let resizeTimer;
 window.addEventListener('resize',()=>{
   clearTimeout(resizeTimer);
   resizeTimer=setTimeout(paint,140)
 },{passive:true})
})();
