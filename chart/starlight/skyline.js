'use strict';
// Render a still pixel panorama, including the inverted city below the tide.
// Only a change of board, mode or viewport needs another paint.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let frame,last;
 function paint(){
  const id=+document.body.dataset.board,deep=document.body.dataset.mode==='expert';
  const w=Math.max(120,Math.min(1400,Math.round(352*innerWidth/innerHeight)));
  const key=[w,id,deep].join('/');
  if(last===key)return;
  last=key;canvas.width=w;canvas.height=352;
  let seed=4187+id;
  const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  function box(c,x,y,a=1,b=1){
   g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),a,b)
  }
  function oval(c,x,y,a,b){
   for(let j=-b;j<=b;j++){
    const dx=Math.round(a*Math.sqrt(1-(j/b)**2));
    box(c,x-dx,y+j,dx*2+1)
   }
  }
  function glow(c,x,y,r){
   const halo=g.createRadialGradient(x,y,1,x,y,r);
   halo.addColorStop(0,c);halo.addColorStop(1,'#00000000');box(halo,x-r,y-r,2*r,2*r)
  }
  function star(x,y,r,c){
   glow(c+'70',x,y,r*3);box(c,x-r,y,r*2+1);box(c,x,y-r,1,r*2+1);
   if(r>=4){box(c,x-1,y-1,3,3);box('white',x,y)}
  }
  const sky=g.createLinearGradient(0,0,0,352),gold='#ffdf88',mint='#86f4ff',ink='#131536';
  const shades=deep?['#060d29','#242659','#584582','#cf7596','#364780','#0b1f43','#101331']:
   ['#13183f','#5351a5','#c883ba','#ffcd9c','#5f66a1','#194575','#131637'];
  [0,.2,.38,.59,.6,.8,1].forEach((v,i)=>sky.addColorStop(v,shades[i]));
  box(sky,0,0,w,352);
  for(let i=0;i<w;i++){
   const x=pick(w),y=pick(174);
   if(i%22)box(i%2?'#eefcfec4':'#bcbaff7f',x,y);
   else star(x,y,1+pick(3),i%3?mint:gold)
  }
  const moon=Math.round(w*(id%2?.76:.24));
  glow('#ffddd060',moon,71,64);oval(deep?'#d2f7ff':'#ffe9b7',moon,71,21,21);
  oval(deep?'#262959':'#5352a1',moon+7,65,19,19);
  for(let i=0;i<4;i++){
   const x=pick(w),y=32+pick(70);
   for(let j=0;j<39;j++)box('#c7ffff'+(188-4*j).toString(16),x+j,y-j*.44,1,j<9?2:1);
   star(x,y,4,'#fffad9')
  }
  for(let i=0;i<w/10;i++){
   const x=pick(w+24)-24,y=97+pick(77);
   box('#ffe0d338',x,y,pick(41)+8,2);box('#ffe9d647',x+4,y-2,pick(24)+4,2)
  }
  for(let row=0;row<2;row++){
   for(let x=0;x<w;x++){
    const y=175+row*19+6*Math.sin(.09*x+id)+10*Math.cos(x*.048+row)+Math.cos(x*.14)*3;
    box(row?'#333661':'#635087',x,y,1,211-Math.floor(y))
   }
  }
  // A bridge of arches runs between the two crystal headlands.
  for(let x=-8;x<w;x+=24){
   box(ink,x,180,24,7);box('#90689b',x,180,24,2);
   box(ink,x,182,5,29);
   for(let j=0;j<6;j++){box(ink,x+5,187+j,6-j);box(ink,x+18+j,187+j,6-j)}
   box(ink,x+2,175,1,5);box(gold,x+1,173,3,3);glow('#ffd277b5',x+2,174,6)
  }
  function observatory(cx,y,r){
   box(ink,cx-r,y,2*r+1,211-y);
   for(let j=1;j<=r;j++){
    const dx=Math.round(Math.sqrt(r*r-j*j));
    box(ink,cx-dx,y-j,2*dx+1);
    box('#7166ac',cx-dx+2,y-j,Math.max(1,dx));
    box('#a69cda',cx-Math.floor(dx*.71),y-j,2)
   }
   for(let j=0;j<r+13;j++){
    const x=cx+Math.round(j*.77),t=y-4-j;
    box(ink,x-4,t,10);box('#dd9465',x-2,t,5);box('#ffdd8f',x-2,t,2);
    if(j>r+7)box(j===r+12?mint:ink,x-6,t,14)
   }
   box(ink,cx-r-3,y-1,2*r+7,5);box(gold,cx-r-2,y,2*r+5,1);
   for(let j=-r+4;j<r-1;j+=6){
    box('#3c396c',cx+j-2,y+5,5,16);box(j%3?gold:mint,cx+j,y+8,2,7)
   }
  }
  const dome=Math.round(w*(id%2?.12:.88));
  observatory(dome,id>=3?94:115,Math.min(27,Math.round(w*.1)));
  for(let x=6;x<w;x+=44+pick(57)){
   if(Math.abs(x-dome)>42&&pick(3))observatory(x,145+pick(28),8+pick(6));
   oval(ink,x,205,22,7+pick(8))
  }
  box(mint,0,211,w);
  for(let i=0;i<133;i++){
   g.globalAlpha=.76-.004*i;
   g.drawImage(canvas,0,210-i,w,1,pick(3+Math.floor(i/16))-2,212+i,w,1)
  }
  g.globalAlpha=1;
  for(let i=0;i<w;i++)box(i%2?'#69dbff52':'#1a254a94',pick(w),214+pick(138),pick(16)+1);
  for(let i=0;i<16;i++)star(pick(w),275+pick(76),1+pick(4),i%3?mint:gold);
  for(const x of [6,w-8]){
   for(let j=0;j<9;j++){
    const base=x+pick(34)-17,h=12+pick(31);
    for(let a=0;a<h;a++){
     const dx=1+Math.min(4,Math.floor((h-a)/3)),mid=base+(x>10?-1:1)*a*.23;
     box('#231f52',mid-dx,351-a,2*dx+1);box('#695eb2',mid,351-a,dx)
    }
    star(base+(x>10?-1:1)*h*.23,352-h,2,mint)
   }
  }
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-board','data-mode']});
 window.addEventListener('resize',request);paint()
})();
