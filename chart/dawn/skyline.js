'use strict';
// Dawn over the floating relay islands. One low-resolution still per
// location and difficulty, with no animation loop on a resting board.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let frame,last;
 function paint(){
  const page=+document.body.dataset.board,night=document.body.dataset.mode==='expert',vault=page>=5;
  const w=Math.max(120,Math.min(1400,Math.round(352*innerWidth/innerHeight)));
  const key=[page,night,w].join('/');
  if(key===last)return;
  last=key;canvas.width=w;canvas.height=352;
  const pick=randomSource(page+756);
  function rect(col,x,y,a=1,b=1){g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))}
  function oval(col,x,y,a,b=a){
   for(let k=-b;k<=b;k++){const n=Math.round(a*Math.sqrt(1-(k/b)**2));rect(col,x-n,y+k,n*2+1)}
  }
  function glow(col,x,y,r){
   const light=g.createRadialGradient(x,y,0,x,y,r);
   light.addColorStop(0,col);light.addColorStop(1,col.slice(0,7)+'00');rect(light,x-r,y-r,r*2,r*2)
  }
  const ink='#0e1e40',slate='#223e64',brass='#eda74a',ice='#84ffeb';
  const sky=g.createLinearGradient(0,0,0,352);
  const tones=vault?['#0c1237','#244e83','#57bec1','#153e74','#102245']:
   night?['#101235','#3c4289','#fc979c','#866399','#3d437b']:
   ['#132357','#387fba','#ffd998','#e68483','#566aa4'];
  tones.forEach((c,i)=>sky.addColorStop([0,.29,.51,.69,1][i],c));rect(sky,0,0,w,352);
  for(let i=0;i<w*.53;i++){
   const x=pick(w),y=pick(130);
   rect('#c1ffffa2',x,y);
   if(!pick(21)){rect('#fff6c9',x,y-2,1,5);rect('#ffffcf',x-1,y,3);glow('#ffeeac78',x,y,6)}
  }
  const sx=Math.round(w*(dawnHome?.18:.82)),sy=w<270?64:112;
  glow(vault?'#8fffee95':'#ffb84c9a',sx,sy,94);
  oval(vault?'#defffc':night?'#ffdda0':'#fff9ca',sx,sy,22);
  for(let d=0;d<5;d++)rect(vault?'#68dfd9':'#ffc477',sx-24,sy+5+d*4,48,d<2?1:2);
  for(let i=0;i<30;i++){
   const x=pick(w),y=sy+8+pick(73);
   rect('#fff8d269',x,y,6+pick(34));rect('#fff8e949',x-10,y+2,14+pick(19))
  }
  function cloud(x,y,r,light,shade){
   for(let i=0;i<8;i++){
    const h=4+pick(r),u=x+pick(r*6)-r*3;
    oval(light,u,y-h*.6,h*2,h);oval(shade,u-3,y-h*.35,h*2,h)
   }
  }
  for(let i=-30;i<w+35;i+=55)cloud(i,195+pick(31),16,vault?'#7adce0':'#ffe3be',night?'#986e9b':vault?'#4578ae':'#d99795');
  function spire(x,y,h,lit){
   const t=y-h;
   rect(ink,x-5,t,11,h);rect(slate,x-3,t+2,7,h-2);rect('#39638a',x-3,t+3,2,h-3);
   for(let i=0;i<11;i++)rect(i===10?brass:ink,x-i*.68,t-11+i,1+i*1.36);
   rect(ink,x,t-17,1,7);rect(brass,x-2,t-18,5);rect('#ffe797',x,t-21,1,6);
   for(let j=t+4;j<y-6;j+=11){
    rect(ink,x-6,j+6,13,2);rect(lit?'#ffe794':'#6598b2',x-2,j,2,4);
    rect(lit?'#ffbf68':'#5684a4',x+1,j,2,4)
   }
   if(lit){glow('#fff47e91',x,t-18,13);rect('#fff8c4',x-1,t-19,3,3)}
  }
  function island(x,y,size,n){
   for(let i=0;i<size;i++){
    const k=size-i+pick(3);
    rect(ink,x-k,y+i,2*k,2);rect(slate,x-k+2,y+i,k*.73);rect('#33638a',x-k+2,y+i,2)
   }
   if(size>=18){
    for(const dir of [-1,1])spire(x+dir*14,y,18+pick(13),n<=page);
    if(!vault)for(let i=0;i<4;i++){
     const u=x+size-7+i;
     rect(['#5fd8e7','#a3f9fb','#5ac2dc','#4c91b9'][i],u,y,1,89+pick(27))
    }
   }
   spire(x,y,size>18?47:21,n<=page);
   rect('#112447',x-size-2,y-2,size*2+5,5);rect(brass,x-size-2,y-2,size*2+5);
   rect(ice,x-size+5,y+2,size*2-9)
  }
  for(let i=0;i<w;i+=123)island(i+pick(38),184+pick(28),10+pick(8),i%3);
  island(Math.round(w*(w<280?.5:.48)),w<280?142:178,26,2);
  for(let i=-20;i<w+39;i+=49)cloud(i,260+pick(32),27,vault?'#52b5c7':'#f7ab9c',night?'#534580':vault?'#27547e':'#7279ad');
  for(let x=0;x<w;x++){
   const y=253+Math.round(19*Math.sin(Math.PI*x/w));
   rect(ink,x,y,1,2);rect(ink,x,y+29,1,4);
   if(x%10===0)rect(ink,x,y+1,2,30);
   if(x%41===7){rect(ink,x-3,y-8,7,8);rect('#ffcd73',x-2,y-6,5,5);glow('#ffb75478',x,y-4,11)}
  }
  for(let i=-4;i<w+40;i+=45)cloud(i,352+pick(11),28,'#45658a',ink);
  for(const dir of [1,-1]){
   const edge=dir>0?0:w-1;
   if(!vault){
    island(edge+dir*8,243,19,0);
    for(let i=0;i<12;i++){
     const x=edge+dir*(16+pick(50)),y=66+pick(71);
     rect(ink,x-2,y-1,2);rect(ink,x,y,2);rect(ink,x+2,y-1,2)
    }
   }else{
    for(let i=0;i<26;i++){
     const x=edge+dir*(i<10?i*1.9:19+Math.sin(i*.4)*4);
     const y=i*14-6,r=i%2?3:6;
     oval(ink,x,y,r,9);oval('#356081',x,y,r-2,6);rect(brass,x-1,y-8,3,2)
    }
    const x=edge+dir*18;
    oval(ink,x,169,14);oval(brass,x,169,11);oval(slate,x,169,9);oval(ice,x,169,5);glow('#6dffee9c',x,169,27)
   }
  }
 }
 const request=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(paint)};
 new MutationObserver(request).observe(document.body,{attributes:true,attributeFilter:['data-board','data-mode']});
 window.addEventListener('resize',request);paint()
})();
