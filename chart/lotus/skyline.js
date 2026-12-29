'use strict';
// The lost lights. Draw once per scene or orientation, even during long attempts.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let pending,key;
 function paint(){
  const scene=+document.body.dataset.board,night=document.body.dataset.mode==='expert';
  const w=Math.max(120,Math.min(1320,Math.round(320*innerWidth/innerHeight)));
  const next=[w,night,scene].join('/');
  if(next===key)return;
  key=next;canvas.width=w;canvas.height=320;
  let seed=2026+scene;
  const rand=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  function box(c,x,y,a=1,b=1){
   g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),a,b)
  }
  function oval(c,x,y,a,b){
   for(let j=-b;j<=b;j++){
    const dx=Math.round(a*Math.sqrt(1-(j/b)**2));
    box(c,x-dx,y+j,2*dx+1)
   }
  }
  function glow(x,y,r,c){
   const light=g.createRadialGradient(x,y,0,x,y,r);
   light.addColorStop(0,c);light.addColorStop(1,'#00000000');
   box(light,x-r,y-r,r*2,r*2)
  }
  const sky=g.createLinearGradient(0,0,0,320);
  const colors=night?['#0a122d','#373071','#9d6c9f','#544681','#17305a','#0e1637']:
   ['#10374c','#348997','#ffc994','#519893','#186371','#0b2846'];
  [0,.31,.56,.57,.77,1].forEach((p,i)=>sky.addColorStop(p,colors[i]));box(sky,0,0,w,320);
  const xMoon=Math.round(w*(scene%2?.79:.21)),blue=scene>=3&&lotusBlue;
  const light=blue?'#76eeff':'#ffe999',ink=night?'#0d122f':'#072530',deep=night?'#1a2251':'#114250';
  for(let i=0;i<w/2;i++)box('#d5feff99',rand(w),rand(144));
  glow(xMoon,65,62,night?'#b2a3ff83':'#ffe2a888');
  oval(night?'#ffebf0':'#fff1c2',xMoon,65,19,19);
  if(night)oval('#292960',xMoon+8,59,18,18);
  for(let i=0;i<w/8;i++)box('#fff3d41c',rand(w)-20,55+rand(100),10+rand(60),1+rand(3));
  // Staggered karst cliffs and the glass arches of the sanctum.
  for(let i=0;i<2;i++){
   const c=i?deep:night?'#474376':'#39727c';
   for(let x=-5;x<w+25;x+=16+rand(21)){
    const y=100+rand(54)+i*20,r=9+rand(21);
    oval(c,x,y,r,15);box(c,x-r,y,r*2,183-y);
    for(let j=0;j<7;j++)box(c,x-r+rand(2*r),y-16-rand(6),3,10)
   }
  }
  const y=scene>=4?80:127;
  for(let x=scene%2?14:w-59;x<w;x+=90){
   for(const d of [0,33]){
    box(ink,x+d,y,9,182-y);box('#356074',x+d+6,y,2,182-y);
    for(let h=0;h<4;h++)box(ink,x+d-h,y+7-2*h,10+2*h,3);
    box(ink,x+d-3,y-3,15,7);
    box('#89b9a7',x+d-2,y-3,13)
   }
   box(ink,x-6,y-5,54,5);box('#44747c',x-4,y-5,51);
   if(scene>=4)for(let j=0;j<12;j++)box(ink,x+2*j-5,y-5-j,51-4*j);
   box(ink,x+20,y,1,17);glow(x+20,y+17,16,light+'bd');oval(light,x+20,y+18,3,5)
  }
  for(let x=0;x<w;x+=7)oval(ink,x,179-rand(6),9,8);
  // Reflect the shore in broken horizontal bands.
  for(let i=0;i<81;i++){
   g.globalAlpha=.61-i*.006;
   g.drawImage(canvas,0,181-i,w,1,rand(5)-2,185+i,w,1)
  }
  g.globalAlpha=1;
  for(let i=0;i<w*2;i++){
   const y=184+rand(136);
   box(i%3?'#92e6dc39':'#03173d55',rand(w),y,rand(14)+1);
   if(i%4===0)box('#ffdfb44c',xMoon+rand(46)-23,y,2+rand(8))
  }
  // Overhanging willow fronds and paired paper lanterns.
  for(const edge of [0,w]){
   const side=edge? -1:1;
   for(let i=0;i<42;i++){
    const x=edge+side*i,len=rand(48)+54-i;
    box(ink,x,0,1,Math.max(1,31-i));
    if(i%3)continue;
    for(let j=0;j<len;j++)box(j<len*.7?ink:deep,x+Math.round(Math.sin(j*.12)*2),j,1+rand(2),1)
   }
   const x=edge+side*13,h=55+rand(14);
   box(ink,x,0,1,h);
   glow(x,h,22,light+'88');oval(ink,x,h,6,9);oval(blue?'#599af5':'#ff864f',x,h,5,7);
   oval(light,x,h,3,7);box(ink,x-4,h-8,9,2);box(ink,x-4,h+6,9,2);
   box(light,x,h+8,1,4)
  }
  function flower(x,y,r){
   oval('#081a39',x,y+2,r,4);oval('#247970',x,y,r,4);
   box('#67c79c',x-r+4,y-3,r+2);
   for(let i=0;i<7;i++){
    const d=Math.abs(i-3);
    oval(d===3?'#cb517b':d===0?'#ffd9d9':'#ff90b6',x+(i-3)*3,y-8+d*2,3,6-d)
   }
   oval('#ffdc77',x,y-2,4,2);box('#fffccb',x-2,y-3,4)
  }
  for(let x=-5;x<w+32;x+=22+rand(31)){
   const h=265+rand(51);
   oval('#10243e',x,h+1,12,3);oval('#288172',x,h,12,3);
   if(rand(3)===0)flower(x,h,14)
  }
  for(let x=0;x<w;x++){
   const spread=1-Math.min(1,Math.min(x,w-x)/58);
   const h=rand(7)+Math.round(spread*rand(45));
   box(ink,x,320-h,1,h);
   if(rand(5)===0)box('#367866',x,320-h,1,4)
  }
  flower(19,304,18);flower(w-26,299,20);flower(w-54,309,15);
  for(let i=0;i<w/3;i++){
   const x=rand(w),y=55+rand(254);
   glow(x,y,3+rand(6),light+'71');box(light,x,y,i%4?1:2,i%4?1:2)
  }
 }
 const request=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-mode','data-board']});
 window.addEventListener('resize',request);paint()
})();
