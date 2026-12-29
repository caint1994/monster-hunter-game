'use strict';
// Refresh the pixel scenery only when a player switches rooms, changes
// difficulty or rotates the screen. Nothing ticks while a move is planned.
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
  let seed=771+id;
  const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  const ink='#1c102a',iron='#3b1d36',brass='#ffa455',hot='#ffeb91';
  function box(c,x,y,a=1,b=1){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))}
  function disc(c,x,y,r){
   for(let d=-r;d<=r;d++){const a=Math.floor(Math.sqrt(r*r-d*d));box(c,x-a,y+d,2*a+1)}
  }
  function glow(c,x,y,r){
   const light=g.createRadialGradient(x,y,0,x,y,r);
   light.addColorStop(0,c);light.addColorStop(1,c.slice(0,7)+'00');
   box(light,x-r,y-r,r*2,r*2)
  }
  const sky=g.createLinearGradient(0,0,0,352);
  const tones=night?['#1b103d','#45367a','#ba4565','#eb6842','#3a1833']:['#391938','#933554','#ed6844','#ffa447','#590f32'];
  tones.forEach((c,i)=>sky.addColorStop(i*.25,c));box(sky,0,0,w,352);
  for(let i=0;i<w*.55;i++)box('#ffe1c7aa',pick(w),pick(119));
  const sun=Math.round(w*(id%2?.865:.135));
  glow(night?'#c1acff88':'#ffa753b0',sun,87,64);disc(night?'#ded0ff':'#ffdc83',sun,87,20);
  if(night)disc('#453573',sun-8,83,16);
  for(let i=0;i<w*.15;i++){
   const x=pick(w),y=40+pick(96),a=pick(42)+6;
   box('#ffbc9528',x,y,a,2);box('#ffac9050',x+5,y-1,a*.65);box('#ffad9b40',x-6,y+3,a*.55)
  }
  // Jagged basalt ridges, the crater and its stream of molten glass.
  for(let layer=0;layer<3;layer++){
   let y=121+layer*25;
   for(let x=0;x<w;x+=2){
    y=Math.max(97+layer*25,Math.min(146+layer*27,y+pick(9)-4));
    const top=y+8*Math.sin(x*.08);
    box(['#a74256','#74304c','#482240'][layer],x,top,2,280-top);
    if(!pick(4))box('#ec7660a0',x,top,2,2+pick(9))
   }
  }
  const vent=w-sun;
  for(let dx=-80;dx<=80;dx++){
   const drop=Math.max(0,Math.abs(dx)-13),y=110+drop*1.07+pick(3);
   box('#51203c',vent+dx,y,1,232-y);
   box('#a83b3c',vent+dx,y,1,3+pick(8));
   if(drop<3)box(hot,vent+dx,y,1,3)
  }
  for(let y=0;y<114;y++){
   const x=vent+Math.sin(y*.15)*4+Math.cos(y*.22)*2;
   box('#e94b2d',x-3,111+y,9);box(brass,x,111+y,2+pick(4))
  }
  glow('#ff7331cc',vent,109,38);
  for(let i=0;i<45;i++)box(i%4?brass:hot,vent-24+pick(48),107-pick(31),1,pick(2)+1);
  for(let x=-8;x<w;x+=8+pick(9)){
   const y=156+pick(48);
   box(iron,x,y,17,250-y);box(iron,x+4,y-6,7,7);
   for(let j=0;j<8;j++)if(pick(3))box(pick(3)?brass:hot,x+2+j%3*4,y+3+Math.floor(j/3)*9,2,4)
  }
  box('#d14432',0,230,w,122);
  for(let y=230;y<352;y+=2)for(let j=0;j<w/7;j++)box(['#ffde71','#ff973b','#fe6b28','#a63b30'][pick(4)],pick(w),y,1+pick(13),1+pick(2));
  function belfry(x,y){
   box(ink,x-17,y,35,246-y);box(iron,x-14,y,29,241-y);
   for(let j=0;j<20;j++)box(ink,x-j,y-19+j,2*j+1);
   box(brass,x,y-25,1,9);box(brass,x-2,y-26,5,3);
   box(ink,x-21,y,43,5);box(brass,x-19,y,39);
   box(ink,x-19,y+34,39,5);box(brass,x-18,y+34,37);
   box(ink,x-11,y+8,23,24);disc(ink,x,y+13,11);
   box(brass,x-1,y+5,3,7);disc(brass,x,y+16,7);box(brass,x-7,y+16,15,8);box(hot,x-9,y+23,19,3);disc(hot,x,y+28,2);
   box(hot,x-4,y+13,2,8);glow('#ff8c3170',x,y+22,23);
   for(let j=y+42;j<222;j+=12)for(let dx=-10;dx<12;dx+=10)box(brass,x+dx-1,j,3,6)
  }
  if(id>=3){
   belfry(Math.round(w*.115),id===3?104:122);belfry(Math.round(w*.885),id===4?104:122)
  }
  // Steel viaduct with suspended carriages and red-thread signal pennants.
  for(let x=0;x<w;x+=50){
   box(ink,x,227,6,76);
   for(let k=0;k<26;k++){box(ink,x+k,252-k,4,2);box(ink,x+50-k,252-k,4,2)}
  }
  box(ink,0,221,w,8);box(brass,0,222,w);
  for(let x=13;x<w;x+=50){
   box(ink,x,191,2,30);box(ink,x-2,190,6,8);box(bellLight,x-1,191,4,4);
   glow(bellLight+'77',x,193,10);
   for(let j=0;j<9;j++)box('#ec3c38',x+2+j,199,1,8-j*.7)
  }
  if(id<3){
   for(let x=w*.87+20;x>w*.87-76;x-=31){
    box(ink,x,204,30,14);box(ink,x-1,202,32,3);box('#ba4c31',x+2,205,26,10);
    for(let j=0;j<4;j++)box(hot,x+4+j*6,206,4,5);
    disc(ink,x+6,218,3);disc(ink,x+24,218,3)
   }
  }
  for(const d of [-1,1])for(let i=0;i<64;i++){
   const x=d<0?i:w-1-i,y=196+i*1.75+pick(8);
   box(ink,x,y,1,352-y);box('#85314a',x,y,1,2+pick(8))
  }
  for(let x=0;x<w;x+=3){
   const y=320+Math.sin(x*.06)*6+pick(5);
   box(ink,x,y,3,352-y);box('#783049',x,y,3,2);
   if(!pick(3)){box(iron,x,y+9,7,4);box(brass,x,y-8-pick(34),1,2)}
  }
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-board','data-mode']});
 window.addEventListener('resize',request);paint()
})();
