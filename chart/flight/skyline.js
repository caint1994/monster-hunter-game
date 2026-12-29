'use strict';
// Draw at the map's pixel resolution. Repaint only when the view changes.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let last='',job;
 function paint(){
  const board=+document.body.dataset.board,night=document.body.dataset.mode==='expert';
  const h=324,w=Math.min(1400,Math.max(120,Math.round(h*innerWidth/innerHeight)));
  const key=[w,board,night].join('.');
  if(last===key)return;
  last=key;canvas.width=w;canvas.height=h;
  let state=board+7;
  const r=n=>Math.floor(((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)*n);
  const box=(color,x,y,a=1,b=1)=>{g.fillStyle=color;g.fillRect(Math.round(x),Math.round(y),a,b)};
  function oval(color,x,y,a,b){
   for(let j=-b;j<=b;j++){
    const t=Math.round(a*Math.sqrt(1-(j/b)**2));
    box(color,x-t,y+j,2*t+1)
   }
  }
  function stroke(color,x,y,X,Y,size=1){
   const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
   for(let i=0;i<=n;i++)box(color,x+(X-x)*i/n,y+(Y-y)*i/n,size,size)
  }
  const colors=night?['#0a183e','#2c4070','#8e68a0','#fb947e','#323a73']:['#104467','#2988b0','#85d7dc','#fff1bc','#72bcca'];
  const grad=g.createLinearGradient(0,0,0,h);
  colors.forEach((color,i)=>grad.addColorStop(i/4,color));box(grad,0,0,w,h);
  if(night)for(let i=0;i<w;i++)box(i%5?'#ddd2ff88':'#fff9dc',r(w),r(138));
  const sun=board<4?w*.42:w*.8;
  for(const rad of [34,26,21,15])oval(rad===15?'#fffad5':'#ffe49123',sun,72,rad,rad);
  if(night)oval('#283e70',sun-6,68,13,14);
  const cloud=(x,y,s,base,rim)=>{
   for(let i=0;i<7;i++){
    const a=3+r(s),X=x+i*s,Y=y-r(Math.ceil(s*.64));
    oval(rim,X,Y,a+2,a);oval(base,X+1,Y+3,a+2,a)
   }
   box(base,x-s,y,s*8,5)
  };
  for(let i=0;i<Math.ceil(w/55);i++)cloud(r(w+80)-80,51+r(110),7+r(8),night?'#70639d':'#a9e3e8',night?'#ad85ad':'#e3fcf6');
  for(let i=0;i<w/35;i++){
   const x=r(w),y=138+r(82),a=r(17)+7;
   for(let j=0;j<a;j++)box(night?'#4c477e':'#4c98af',x-j,y+j,2*j+1,1);
   oval(night?'#57508e':'#6db3c1',x,y,a+3,3)
  }
  function island(x,y,a){
   const edge='#122944';
   for(let i=-a;i<=a;i++){
    const depth=Math.round((1-Math.abs(i/a))*(a*.7+4))+r(8);
    box(edge,x+i,y,1,depth);box(i<0?'#705d63':'#394963',x+i,y,1,depth-3);
    box('#226061',x+i,y-2,1,5+r(5));box('#85c17e',x+i,y-3,1,3)
   }
   box('#cee296',x-a+2,y-4,2*a-4,2);
   for(let i=0;i<4;i++){
    const X=x+r(a*2)-a,Y=y-3;
    box(edge,X,Y-10,2,10);oval('#12606a',X+1,Y-10,5,5);oval('#64b88d',X,Y-13,4,3)
   }
   // Tapered mill, tiled red roof and four linen sails.
   const X=x+a*.15,Y=y-33;
   for(let i=0;i<30;i++){
    const b=6+Math.floor(i/5);
    box(edge,X-b,Y+i,b*2+1);box('#bc8765',X-b+2,Y+i,b*2-3);box('#ffe2a2',X-b+2,Y+i,b)
   }
   for(let i=0;i<13;i++){box(edge,X-i,Y-12+i,2*i+1);if(i>1)box('#cc503c',X-i+2,Y-12+i,2*i-3)}
   box(edge,X-4,y-16,8,12);box('#f6aa46',X-3,y-15,4,5);
   for(let i=0;i<4;i++){
    const angle=i*Math.PI/2+.36+board*.13,u=Math.cos(angle),v=Math.sin(angle);
    stroke(edge,X,Y,X+u*27,Y+v*27,2);
    for(let j=8;j<27;j++){
     stroke(edge,X+j*u,Y+j*v,X+j*u-5*v,Y+j*v+5*u,2);
     if(j%6!==2&&j<26)stroke('#ffedc1',X+j*u-v,Y+j*v+u,X+j*u-4*v,Y+j*v+4*u)
    }
   }
   oval(edge,X+1,Y+1,4,4);oval('#f7a944',X+1,Y+1,2,2)
  }
  island(w*.09,175,31);island(w*.94,213,40);
  for(let x=-30;x<w;x+=60)cloud(x,218+r(28),17,night?'#404277':'#80c9d8',night?'#705f97':'#ebfff4');
  for(let x=-20;x<w;x+=60)cloud(x,258+r(44),23,night?'#283265':'#438dac',night?'#5d588d':'#a7e1e3');
  for(let x=-50;x<w;x+=70)cloud(x,314+r(22),27,night?'#112746':'#226285',night?'#3a426d':'#5594af');
  if(night)box('#17184030',0,0,w,h)
 }
 const redraw=()=>{cancelAnimationFrame(job);job=requestAnimationFrame(paint)};
 new MutationObserver(redraw).observe(document.body,{attributes:true,attributeFilter:['data-mode','data-board']});
 window.addEventListener('resize',redraw);paint()
})();
