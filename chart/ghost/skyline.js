// Paint the pass once per scene, at pixel-art resolution.
(()=>{
 const canvas=document.getElementById('skyline'),g=canvas.getContext('2d',{alpha:false});
 if(!g)return;
 let last='',job;
 function paint(){
  const winter=+document.body.dataset.board>=4,night=document.body.dataset.mode==='expert',
   h=340,w=Math.max(130,Math.min(1110,Math.round(h*innerWidth/innerHeight))),
   key=[w,winter,night].join('-');
  if(key===last)return;last=key;
  canvas.width=w;canvas.height=h;
  g.imageSmoothingEnabled=false;
  let seed=winter?3215:812;
  const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296),r=n=>Math.floor(n*rand()),pick=a=>a[r(a.length)];
  const rect=(c,x,y,a=1,b=1)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))};
  const line=(c,x,y,X,Y,t=1)=>{let n=Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y)));for(let i=0;i<=n;i++)rect(c,x+(X-x)*i/n,y+(Y-y)*i/n,t,t)};
  const disc=(x,y,rad,c)=>{for(let i=-rad;i<=rad;i++){let a=Math.floor(Math.sqrt(rad*rad-i*i));rect(c,x-a,y+i,2*a+1)}};
  const shade=(x,y,a,b,colors)=>{let grad=g.createLinearGradient(x,y,a,b);colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));return grad};
  const glow=(x,y,r,c)=>{const p=g.createRadialGradient(x,y,0,x,y,r);p.addColorStop(0,c);p.addColorStop(1,c.slice(0,7)+'00');rect(p,x-r,y-r,r*2,r*2)};
  rect(shade(0,0,0,195,night?['#090e35','#262561','#674f9c','#d583ad','#e6ab9f']:['#091938','#12356b','#326a99','#829cce','#f8bfd1']),0,0,w,h);
  for(let i=0;i<w*.75;i++)rect(pick(['#fff8da','#afffee','#73a8e6','#c8deff']),r(w),r(127));
  const moon=w*(winter?.12:.478);glow(moon,70,47,'#f2fbff67');disc(moon,70,13,'#e0fdff');disc(moon-4,67,10,'#f8fff6');
  for(let i=0;i<7;i++)disc(moon-5+r(15),64+r(13),r(3),'#95caff48');
  // Vary the folds by longitude. Rays trail away above the bottom edge.
  g.globalCompositeOperation='screen';
  for(let j=0;j<3;j++){
   let col=(night?['#745aff','#fb70c9','#2be9fb']:['#3478ff','#30ece0','#43ffac'])[j];
   for(let x=0;x<w;x++){
    const a=x/Math.max(w,395),q=a*8+j*.3+Number(winter)*2;
    const base=53+j*10+24*Math.sin(q)+14*Math.cos(q*1.7)+3.8*Math.sin(3.25*q);
    const height=46+16*Math.sin(q*2)+r(10),end=x+height*(.38-.74*a);
    const band=g.createLinearGradient(x,base+6,end,base-height);
    [[0,'00'],[.09,'1c'],[.14,'c0'],[.26,'78'],[.43,'48'],[1,'00']].forEach(([v,k])=>band.addColorStop(v,col+k));
    g.globalAlpha=.27+rand()*.31+.22*Math.sin(q*2);
    line(band,x,base+6,end,base-height)
   }
  }
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  for(let i=0;i<40;i++){
   let x=r(w),y=100+r(59),n=r(44)+9;
   rect('#ffe6f54c',x,y,n,1);rect('#cde9ff2b',x+8,y-2,n*.45,3)
  }
  const distant=night?['#705994','#9272b6','#c890c0','#f5bed4']:['#5778ae','#849cce','#b2c8ec','#f7e2ed'];
  const close=night?['#232b59','#424984','#796fb1','#c9ade2']:['#1a3760','#305687','#6790bf','#c9edff'];
  function peak(x,y,width,depth,p){
   let k=0,l=0;
   for(let h=0;h<=depth;h++){
    k=k*.86+(rand()-.5)*2.4;l=l*.84+(rand()-.5)*3;
    const span=Math.ceil(h*width/depth),edge=x-span-Math.round(k),right=x+span+Math.round(l),a=Math.round(x+h*.26+Math.sin(h*.19)*2);
    rect(p[0],edge,y+h,right-edge+1);
    rect(p[1],a,y+h,right-a+1);
    const d=h/depth;
    if(d<.55){
     rect(p[2],edge,y+h,Math.max(1,span*(.58-d)+r(3)));
     rect(p[2],a,y+h,Math.max(1,(right-a)*Math.min(1,1.8-3*d)+r(4)));
     if(d<.28)rect(p[2],edge,y+h,a-edge+1);
     rect(p[3],a+Math.floor(l),y+h,Math.max(1,(right-a)*(1-d*2.2)+r(2)));
     if(d<.22)rect(p[3],edge,y+h,Math.max(1,span*(1.6-6*d)))
    }
    for(let i=0;i<3;i++){
     let xx=x+(i-1.7)*span*.54+Math.sin(h/3+i)*1.2;
     if(d>.075&&d<.8)rect(d<.24+Math.sin(i)*.14?p[3]:p[1],xx,y+h,Math.max(1,span*.085+r(2)))
    }
   }
  }
  for(let i=-25;i<w+95;i+=33+r(19)){let y=91+r(52);peak(i,y,99+r(27),211-y,distant)}
  for(let i=-20;i<w+84;i+=66+r(42)){let y=110+r(45);peak(i,y,97+r(63),223-y,close)}
  function fir(x,y,size,far=0){
   let colors=far===2?['#142046','#23406a','#7191bf','#bddcfc']:far===1?['#18345b','#215079','#4e79a5','#a3c7ec']:['#101a35','#183455','#326392','#acd9fa'];
   if(night&&far!==0)colors=['#201f48','#313864','#534d86','#ada5df'];
   const t=Math.max(1,size*.04);
   rect(colors[0],x-t/2,y-size,t,size);
   for(let i=0;i<6;i++){
    const n=(i+2)*size*.032,Q=Math.floor(y-size+size*(i+1)*.138);
    for(let j=-Math.ceil(n);j<=Math.ceil(n);j++){
     const b=Math.round(Math.abs(j)*.78),delta=r(Math.ceil(n/6)+1);
     const yy=Q+b+delta;
     rect(colors[0],x+j,yy,1,Math.max(1,n*.37));
     rect(colors[1],x+j,yy-1,1,Math.max(1,n*.16));
     if(size>13&&r(11)>0)rect(colors[2],x+j,yy-2,1,Math.max(1,n*.12));
     if(size>20&&j>=0&&r(8)>1)rect(colors[3],x+j,yy-2,1,Math.ceil(n*.08))
    }
   }
  }
  for(let i=0;i<w;i+=2+r(4)){
   let y=193+Math.sin(i*.021)*7+7*Math.cos(i*.044);
   rect('#153561',i,y,8,50);fir(i,y+3,9+r(24),1);
  }
  function building(x,y,size){
   rect('#121e42',x,y-size*.6,size*1.7,size*.65);
   rect('#5a3858',x+1,y-size*.55,size*1.65,size*.53);
   rect('#152342',x+size*1.2,y-size*1.18,size*.2,size*.55);
   for(let j=-2;j<=1.7*size+2;j++){
    const z=y-size*.96+Math.abs(j-size*.85)*.53;
    rect('#242546',x+j,z,1,y-size*.45-z+2);
    rect('#7995c4',x+j,z-1,1,3);rect('#e0f7ff',x+j,z-2,1,2)
   }
   for(let k=0;k<3;k++){const a=x+size*(.23+k*.51);rect('#ffb45b',a,y-size*.37,2,3);glow(a+1,y-size*.25,6,'#ffb14999')}
  }
  const tower=Math.round(w*(winter?.916:.068));
  const y0=winter?125:109;
  for(const q of [-1,1]){
   line('#141e44',tower,y0,tower+q*10,205,2);
   line('#8ca5d488',tower,y0+12,tower+q*35,207)
  }
  for(let i=y0+8;i<201;i+=9){
   let z=Math.floor((i-y0)/10);
   line('#102346',tower-z,i,tower+z,i);line('#192749',tower+z,i,tower-z,i+9)
  }
  for(const dx of [-5,-4,4,5])rect('#0c2043',tower+dx,y0+2,1,11);
  rect('#0b1936',tower-7,y0+13,15,2);rect('#151741',tower,y0-8,2,12);
  disc(tower+1,y0-8,2,'#ff546a');glow(tower+1,y0-8,10,'#ff244e9c');rect('#fffab3',tower+1,y0-9);
  for(let i=0;i<w;i+=16+r(38)){const y=201+r(7);building(i,y,5+r(winter?15:7))}
  building(tower-12,208,15);
  for(let x=0;x<w;x++){
   const y=208+Math.sin(x*.033)*3;
   rect('#9ec9ec',x,y,1,7);rect('#e0f6ff',x,y,1,3)
  }
  // Broken reflections in the dark lake.
  rect(shade(0,213,0,320,night?['#494784','#151a43']:['#376399','#0b2143']),0,213,w,128);
  g.globalAlpha=.5;
  for(let i=0;i<104;i++)g.drawImage(canvas,0,211-i*1.4,w,1,r(7)-3,213+i,w,1);
  g.globalAlpha=1;
  for(let i=0;i<w*1.6;i++)rect(pick(['#98f7ff74','#3c7aae85','#7dc5ff42','#00183a4d']),r(w),213+r(93),1+r(24));
  for(let x=0;x<w;x++){
   const d=Math.min(x,w-x),y=228+Math.min(69,d*.64)+Math.sin(x*.040)*6;
   rect('#26497b',x,y,1,140);rect('#85b2de',x,y,1,17);rect('#d2eeff',x,y,1,4+r(3))
  }
  for(let x=0;x<w;x+=5+r(11)){
   const d=Math.min(x,w-x);
   if(d<87)fir(x,243+Math.min(70,d*.75)+r(10),22+Math.round((1-d/87)*(60+r(62))),2)
  }
  for(let x=0;x<w;x++){
   const d=Math.min(x,w-x),y=279+Math.min(36,d*.31)+Math.sin(x*.023)*9;
   rect('#345584',x,y,1,99);rect('#8bb9e4',x,y,1,13+Math.sin(x*.065)*6);rect('#bbdef7',x,y,1,5)
  }
  for(let j=0;j<7;j++)for(const side of [0,1])fir(side?w-4-r(44):r(44),341+r(10),32+r(95));
  rect(shade(0,240,0,h,['#07183400','#08193647','#060f27c0']),0,240,w,110);
  for(let j=0;j<w*.49;j++)rect('#dbfaffad',r(w),70+r(270),1+(j%17===0),1+(j%17===0));
 }
 function schedule(){cancelAnimationFrame(job);job=requestAnimationFrame(paint)}
 window.addEventListener('resize',schedule);
 new MutationObserver(schedule).observe(document.body,{attributes:true,attributeFilter:['data-mode','data-board']});
 paint()
})();
