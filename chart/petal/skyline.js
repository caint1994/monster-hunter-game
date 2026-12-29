'use strict';
// Both banks of the Wellspring reflected in the same pool. Redraw on
// room changes and rotation only so a player can pause on any puzzle.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let frame,last;
 function paint(){
  const id=+document.body.dataset.board,night=document.body.dataset.mode==='expert';
  const w=Math.max(120,Math.min(1400,Math.round(352*innerWidth/innerHeight)));
  const scene=[w,id,night].join('/');
  if(last===scene)return;
  last=scene;canvas.width=w;canvas.height=352;
  let seed=2849+id;
  const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  const ink='#141738',blue='#20365c',light='#ffd894',rose='#ff9fbe';
  function box(c,x,y,a=1,b=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))}
  function oval(c,x,y,a,b=a){
   for(let d=-b;d<=b;d++){const u=Math.floor(a*Math.sqrt(1-(d/b)**2));box(c,x-u,y+d,2*u+1)}
  }
  function glow(c,x,y,r){
   const gl=g.createRadialGradient(x,y,0,x,y,r);
   gl.addColorStop(0,c);gl.addColorStop(1,c.slice(0,7)+'00');box(gl,x-r,y-r,r*2,r*2)
  }
  const sky=g.createLinearGradient(0,0,0,352);
  const tones=night?['#100f33','#243674','#7e6dab','#285d8e','#171a45','#132244']:['#181944','#52478c','#ff9bab','#427dac','#204066','#16244b'];
  tones.forEach((c,i)=>sky.addColorStop([0,.31,.53,.54,.77,1][i],c));box(sky,0,0,w,352);
  for(let i=0;i<w*.73;i++){
   const x=pick(w),y=pick(124);
   box('#fff7e4ae',x,y);
   if(!pick(32)){box('#ffe0e4',x,y-2,1,5);box('#ffe0e4',x-1,y,3);glow('#fff5c654',x,y,6)}
  }
  const moon=Math.round(w*(petalHome?.855:.145)),my=night?72:81;
  glow(night?'#77dcff96':'#ffdbcca8',moon,my,69);
  oval(night?'#c8f7ff':'#fff5ce',moon,my,22);
  oval(night?'#9adedf':'#ffe4c7',moon-9,my+5,4);
  oval(night?'#a3e7f2':'#ffe8d1',moon+8,my-11,5);
  for(let i=0;i<w*.12;i++){
   const x=pick(w),y=78+pick(64),a=10+pick(32);
   box('#f5beea54',x,y,a);box('#c6d6ff40',x+5,y-2,a*.65,2);box('#e2d3ff41',x-6,y+3,a*.55)
  }
  for(let layer=0;layer<3;layer++){
   let y=127;
   for(let x=0;x<w;x+=2){
    y=Math.max(115,Math.min(130,y+pick(5)-2));
    const top=y+layer*19+14*Math.sin(x*.045+id+layer*2);
    box(['#675e9b','#3a477d','#202858'][layer],x,top,2,191-top);
    if(layer===2&&!pick(3))box(blue,x,top-5,3,7)
   }
  }
  function lamp(x,y){
   box(ink,x-2,y-4,5,9);box(rose,x-3,y-3,7,7);
   box('#ffe4ab',x-2,y-3,5,6);box('#fffde7',x-1,y-2,2,4);box(rose,x,y+5,1,3);
   glow('#ff985899',x,y,14)
  }
  function roof(x,y,r){
   for(let i=-r;i<=r;i++){
    const rise=Math.floor(10*(1-Math.abs(i)/r)**2+Math.max(0,Math.abs(i)-r+4));
    box(ink,x+i,y-rise,1,rise+3);
    box('#9e7397',x+i,y-rise);box('#b55473',x+i,y+2)
   }
  }
  function tower(x,levels){
   box(ink,x-17,184,35,7);box('#66769c',x-18,184,37,2);
   for(let k=0;k<levels;k++){
    const y=163-k*20;
    box(ink,x-12,y,25,22);box('#854167',x-11,y,23,19);
    for(let j=-1;j<=1;j++){
     const sx=x+j*7;box(ink,sx-3,y,6,20);box(petalLight,sx-2,y+4,4,10);
     box('#d58284',sx-2,y+8,4);box('#c37077',sx,y+4,1,10)
    }
    roof(x,y,19-k);
    if(k===0){lamp(x-15,y+8);lamp(x+15,y+8)}
   }
   const base=173-levels*20;
   box(ink,x,base-11,1,12);box(light,x-1,base-13,3,4)
  }
  const west=Math.round(w*.12),east=w-west;
  tower(west,id===3?3:1);tower(east,id===4?3:2);
  for(let x=0;x<w;x++){
   const h=9+12*Math.sin(x/w*Math.PI);
   box(ink,x,190-h,1,5);box('#fcbdad',x,189-h);box(ink,x,181-h,1,2);
   if(!(x%8))box(ink,x,180-h,2,11);
   if(!(x%32))box(ink,x,190-h,3,h)
  }
  for(let x=18;x<w;x+=72){box(ink,x,151,2,31);lamp(x+1,149)}
  // Take a strip of the actual skyline for each ripple.
  for(let i=0;i<130;i+=2){
   const drift=Math.round(Math.sin(i*.39)*(2+i*.045))+pick(5)-2;
   g.globalAlpha=.52-i*.0034;g.drawImage(canvas,0,189-i,w,1,drift,191+i,w,2)
  }
  g.globalAlpha=1;
  for(let i=0;i<w*.65;i++)box('#dac6fa55',pick(w),191+pick(130),1+pick(11));
  for(let y=194;y<342;y+=3){
   const halo=(y-190)*.15,span=3+pick(10)+halo;
   box(petalLight+'af',moon-span/2+pick(11)-5,y,span)
  }
  // A red paper sail and two brass rings.
  const fx=id%2?east:west,fy=236+pick(23);
  box(ink,fx,fy-30,1,34);
  for(let j=0;j<20;j++)box(j%5?'#fa638a':'#ffb1a2',fx-j,fy-26+j,j+1);
  box('#ffd6a6',fx-22,fy-4,45,2);
  for(let i=0;i<9;i++)box(i<3?'#b44b68':ink,fx-22+i,fy-2+i,45-i*2);
  box('#f6cd9e',fx-16,fy-5,3,2);box('#f6cd9e',fx+14,fy-5,3,2);lamp(fx+7,fy-8);
  function lily(x,y,n){
   oval('#0d3050',x,y+2,n+3,4);oval('#237c84',x,y,n+2,4);box('#67c7ac',x-6,y-3,9);
   oval('#ec79ae',x-4,y-4,4,3);oval('#f584ab',x+4,y-4,4,3);
   oval('#ffbad0',x,y-7,3,5);box('#fff0ce',x-1,y-11,3,7);box(light,x-3,y-4,7,2)
  }
  for(let i=0;i<w/16;i++){
   const x=pick(w),y=272+pick(59);
   if(i%3)oval('#155573',x,y,10+pick(8),3);
   else lily(x,y,8+pick(7))
  }
  for(const dir of [1,-1]){
   const edge=dir>0?0:w-1;
   for(let x=0;x<75;x++){
    const y=41+Math.round(8*Math.cos(x*.07))-x*.13;
    box(ink,edge+dir*x,y,1,Math.max(1,8-x/10));
    if(!pick(5)){
     for(let k=0;k<15;k++)oval(['#672c64','#b74b83','#e888ac','#ffbfd0'][k>>2],edge+dir*(x+pick(19)-9),y+pick(15)-k,3+pick(6),2+pick(4))
    }
   }
   for(let i=0;i<31;i++)box(i%2?rose:'#ffe1ec',edge+dir*pick(72),62+pick(231),2+pick(2),2);
   for(let i=0;i<44;i++){
    const x=edge+dir*pick(53),length=19+pick(56),slope=(pick(13)-6)*.045;
    for(let j=0;j<length;j++)box(i%3?ink:'#19516a',x+slope*j,351-j,2);
    if(!pick(3))oval('#b8688d',x+slope*length,351-length,2,6)
   }
   lily(edge+dir*24,321,13);lily(edge+dir*55,335,11)
  }
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-board','data-mode']});
 window.addEventListener('resize',request);paint()
})();
