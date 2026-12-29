'use strict';
// Silt, glass domes and hydrophones. A still background keeps the reef
// inexpensive on phones and stable while players trace a route.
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
  let seed=1159+id;
  const pick=n=>Math.floor(((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)*n);
  const ink='#061733',brass='#faca85',foam='#a5fff8',teal='#2da9ad',light=pearlMap?brass:foam;
  function box(c,x,y,a=1,b=1){
   g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(a),Math.round(b))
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
  const sea=g.createLinearGradient(0,0,0,352);
  const shades=night?['#144269','#1a6187','#183c68','#12264f','#050f2d']:['#0c5c7d','#218da6','#115676','#0c4058','#061931'];
  [0,.12,.36,.65,1].forEach((p,i)=>sea.addColorStop(p,shades[i]));
  box(sea,0,0,w,352);
  // Shafts break up where the old harbour meets the deep.
  for(let x=10;x<w+136;x+=16+pick(56)){
   const a=3+pick(18);
   for(let y=0;y<196;y++){
    g.globalAlpha=(1-y/196)*.13;
    box(foam,x-y*.45,y,a+y*.05);box(foam,x-y*.45-4,y,2)
   }
  }
  g.globalAlpha=1;
  for(let i=0;i<w*.8;i++)box('#d7ffff28',pick(w),pick(38),3+pick(15));
  for(let i=0;i<w;i++)box(i%3?'#d5fcff84':'#9bfdd85c',pick(w),pick(320));
  function fish(x,y,n,left){
   const side=left?1:-1;
   oval('#09314b',x,y,n+1,n-1);
   for(let j=0;j<n;j++)box('#09314b',x+side*(n+j),y-j,1,2*j+1);
   box('#73d3dc',x-side*(n-1),y);box('#36b6bd',x-1,y+n-2,3)
  }
  for(let i=0;i<5;i++){
   const x=pick(w),y=46+pick(108);
   for(let j=0;j<8;j++)fish(x+pick(71)-35,y+pick(21)-10,2+pick(2),i%2)
  }
  function bubble(x,y,r){
   oval('#7cfff761',x,y,r,r);oval('#06457573',x,y,r-1,r-1);
   box('#d6faff',x-1,y-r,2);box('#84edee',x-r,y-1)
  }
  function dome(cx,y,r){
   const glass=night?'#143561':'#18536a';
   box(ink,cx-r,y,r*2,301-y);
   oval(ink,cx,y,r,r);oval(glass,cx,y,r-2,r-2);
   for(let j=2;j<r-1;j++){
    const a=Math.sqrt((r-2)**2-j*j);
    box('#45b6bd',cx-a,y-j,2);box('#429ba6',cx-a*.4,y-j,2);
    box('#0a2846',cx+a*.5,y-j,2)
   }
   box('#de9263',cx-r-2,y,r*2+4,5);box(brass,cx-r-2,y,2*r+4);
   box(ink,cx-3,y-r-10,6,12);box(brass,cx-2,y-r-8,4,4);glow('#ffbf61b8',cx,y-r-6,11);
   for(let x=cx-r+3;x<cx+r-3;x+=6){
    box('#0f3652',x,y+6,5,56);
    for(let j=0;j<4;j++)box(pick(3)?light:'#55789a',x+1,y+9+j*11,3,5)
   }
  }
  for(let x=-4;x<w;x+=9+pick(21)){
   const top=166+pick(68);
   box('#0d2f4a',x,top,15,317-top);box('#163c53',x+2,top-5,11,7);
   for(let j=0;j<5;j++)box('#7ec7cb99',x+pick(10),top+pick(44),3,2)
  }
  for(let x=15;x<w;x+=75+pick(67))dome(x,174+pick(41),11+pick(17));
  const high=Math.round(w*(id%2?.12:.88));
  if(id>=3)dome(high,131,Math.min(42,Math.round(w*.14)));
  // Signal lamp of the bell and the service pod.
  const cx=Math.round(w*(id%2?.8:.2)),y=56+pick(32);
  box(ink,cx,0,1,y);
  oval(ink,cx,y,10,9);oval(pearlMap?'#bf7a41':'#3689a2',cx,y,8,8);
  if(pearlMap){box('#bf7a41',cx-8,y,17,9);box(ink,cx-11,y+8,23,4);box(brass,cx-10,y+8,21)}
  else{box(ink,cx-14,y,28,6);box(teal,cx-13,y+1,26,2)}
  oval(ink,cx,y,6,6);oval(light,cx,y,4,4);glow(light+'7f',cx,y,20);box('#fffdec',cx-2,y-2,2,2);
  for(let x=0;x<w;x+=9){
   const cy=293+Math.round(Math.sin(x*.03)*10)+pick(9);
   oval('#092039',x,cy,27,15);box('#081c35',x,cy,10,352-cy)
  }
  for(let x=3;x<w;x+=3+pick(6)){
   const n=19+pick(39),phase=pick(23),c=pick(2)?'#135868':'#137979';
   for(let j=0;j<n;j++){
    const dx=3*Math.sin(j/6+phase);
    box(c,x+dx,351-j,3);if(j%8===0)box(c,x+dx-2,351-j,7,3)
   }
  }
  for(const side of [1,-1]){
   const edge=side>0?9:w-9;
   for(let i=0;i<19;i++)bubble(edge+side*pick(29),56+pick(242),2+pick(3));
   for(let k=0;k<4;k++){
    const x=edge+side*(k*12+pick(4)),base=352-pick(10),n=24+pick(33),c=k%2?'#e26776':'#b34469';
    for(let j=0;j<n;j++){
     const mid=x+3*Math.sin(j/10+k);
     box(c,mid,base-j,4);
     if(j%14===5){
      const dir=j%28===5?1:-1;
      for(let d=0;d<10;d++)box(c,mid+d*dir,base-j-d*.8,4,3);
      box(c,mid+dir*9,base-j-13,4,7);box('#ffab89',mid+dir*9,base-j-13,4,2)
     }
    }
    oval('#ffae87',x+2+3*Math.sin(n/10+k),base-n,2,2)
   }
  }
  for(let i=0;i<w/5;i++)oval(ink,pick(w),350,7+pick(14),3+pick(7));
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-board','data-mode']});
 window.addEventListener('resize',request);paint()
})();
