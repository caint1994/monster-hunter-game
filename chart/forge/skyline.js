'use strict';
// The viaduct above Ironveil. Keep the scene still while the player thinks.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let frame,lastKey;
 function paint(){
  const board=+document.body.dataset.board,night=document.body.dataset.mode==='expert';
  const h=336,w=Math.min(1400,Math.max(120,Math.round(h*innerWidth/innerHeight)));
  const key=[board,w,night].join('/');
  if(lastKey===key)return;
  lastKey=key;canvas.width=w;canvas.height=h;
  let seed=board+83;
  const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  const box=(color,x,y,width=1,height=1)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),width,height)};
  function oval(c,x,y,rx,ry){
   for(let dy=-ry;dy<=ry;dy++){
    const a=Math.round(Math.sqrt(1-dy*dy/(ry*ry))*rx);
    box(c,x-a,y+dy,2*a+1)
   }
  }
  const shades=night?['#091629','#35415c','#995d63','#ff9762','#643c45']:['#145576','#5e9ca0','#ffcd90','#f58556','#86454b'];
  const sky=g.createLinearGradient(0,0,0,h);
  shades.forEach((v,i)=>sky.addColorStop(i/4,v));box(sky,0,0,w,h);
  if(night)for(let j=0;j<w;j++)box(j%7?'#d9f9ff77':'#fff8ce',pick(w),pick(127));
  const sun=w*(board<3?.22:.8);
  for(const rad of [42,34,27,21])oval(rad===21?'#fff4c9':'#fff1ad24',sun,68,rad,rad);
  if(night)oval('#313d58',sun+7,62,18,18);
  for(let j=0;j<w/12;j++){
   const x=pick(w),y=42+pick(97);
   box(night?'#f5b19622':'#fff2ba60',x,y,14+pick(55),2);
   box('#fff5d12e',x-14,y+3,35,1)
  }
  for(let i=0;i<3;i++){
   const c=(night?['#565063','#414159','#30354b']:['#bf7861','#93585a','#584052'])[i];
   for(let x=0;x<w;x++){
    const y=Math.round(139+31*i+18*Math.sin((x+27*i)/25)+9*Math.sin(x/11+i*5)+pick(3));
    box(c,x,y,1,h-y)
   }
  }
  const ink='#102231',edge='#242c39',glow='#ffcc77',lit='#ffe4a0';
  function chimney(x,y){
   for(let j=0;j<9;j++){
    const a=5+j*2,b=x+6+j*j*.95,t=y-j*6;
    oval(night?'#515169':'#b37b70',b,t,a,6+j);oval(night?'#42465d':'#c69275',b-1,t-3,a-2,5+j)
   }
   box(ink,x,y,12,142);box('#aa5b44',x+1,y+1,6,142);box('#e28351',x+1,y+1,2,142);
   for(let i=0;i<7;i++){box(ink,x-1,y+i*14,14,4);box('#ce7351',x,y+i*14,11);box('#ffc077',x,y+i*14,3)}
   box(ink,x-2,y-2,16,6);box(glow,x-1,y-2,14,2)
  }
  chimney(6,112-board*4);chimney(w-31,91+board*4);
  for(let x=12;x<w;x+=85+pick(60))chimney(x+18,132+pick(50));
  for(let x=-20;x<w;){
   const y=178+pick(55),a=30+pick(36);
   box(edge,x,y,a,101);
   for(let j=0;j<a;j++)box(ink,x+j,y-13+Math.floor((j%20)*.55),1,15);
   for(let i=4;i<a-4;i+=7)for(let j=5;j<60;j+=13){
    box(ink,x+i-1,y+j-1,6,10);
    box(pick(3)?'#e07446':'#425263',x+i,y+j,4,8);
    box(pick(3)?glow:'#6d6463',x+i,y+j,4,3)
   }
   x+=a
  }
  // Riveted trusses and a train carrying the mail.
  box('#192d3b',0,238,w,98);
  for(let x=-16;x<w;x+=48){
   for(let i=0;i<43;i++){
    const s=Math.floor(1.4*Math.sqrt(21*21-(i-21)**2));
    box('#784549',x+i,278-s,1,82);
    box('#dc7046',x+i,278-s,1,2);
    box('#f69856',x+i,320+pick(4),1,16)
   }
   box('#0d1d2c',x-4,249,8,87);box('#526075',x-3,249,2,87)
  }
  box(ink,0,232,w,12);box('#b76047',0,233,w,3);box(glow,0,233,w);
  for(let x=0;x<w;x+=6)box('#ba7352',x,239,2,2);
  for(let x=-47+board*8;x<w;x+=56){
   for(const d of [8,41]){oval(ink,x+d,229,4,4);oval('#a99074',x+d,229,2,2)}
   box(ink,x,205,54,22);box('#bd4b37',x+2,207,50,17);box(ink,x-1,204,56,3);
   box(glow,x+2,220,50);
   for(let i=5;i<50;i+=8){box(ink,x+i-1,209,7,9);box(lit,x+i,210,5,7);box('#f19c56',x+i,215,5,2)}
  }
  for(const x of [9,w-14]){
   box(ink,x,185,4,68);box('#b57251',x+1,187,1,50);box(ink,x-3,178,10,21);
   for(const y of [183,193])oval((y===183)===(board%2===0)?'#ff6953':'#68ffcc',x+1,y,2,2)
  }
  for(let i=0;i<w/2;i++)box(i%3?glow:'#ff985d',pick(w),288+pick(48),1,1+pick(2));
  if(night)box('#10193226',0,0,w,h)
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-board','data-mode']});
 window.addEventListener('resize',request);paint()
})();
