'use strict';
// Genesis City • Sunwake Quay. The original mainland keeps its coordinates.
// Everything in this file is local to the journey. Battle settlement stays in the host.
const quay=(()=>{
 const line='#292741',cream='#fff3cf',light='#fffcdf',slate='#564660',wood='#944d3e',amber='#f3a54c',lemon='#ffda68',foam='#9af6db';
 const colours={
  clinic:['#155069','#168b93','#50d3bc','#d3ffed'],
  postoffice:['#873853','#cb4650','#ff7b55','#ffdb8b'],
  cafe:['#5a385e','#a74771','#ed7690','#ffe597'],
  museum:['#34366c','#515898','#749fd9','#f6cb78'],
  lighthouse:['#0c506d','#18809e','#60cecc','#fff5ad']
 };
 const palette=k=>colours[k];
 const hostSkin=k=>({clinic:'eira',postoffice:'sora',cafe:'pippa',museum:'juno',lighthouse:'sailor'})[k];
 function land(x,y){
  if(y<4||y>36||x<47||x>71)return false;
  const inset=Math.max(0,9-y,y-31);
  return x>=47+Math.floor(inset*.88)+Number(y>22&&y<26)&&x<=71-inset-Number(y>17&&y<23)
    &&!((x-51)**2+(y-23)**2*1.5<4)
    &&!(y>30&&x>=55&&x<59)
 }
 const square=(x,y)=>x>=49&&x<=66&&y>=14&&y<=20||x>=60&&x<=68&&y>=28&&y<=30;
 function paved(x,y){
  return (x>=33&&x<=68&&y>=14&&y<=16)||(x>=32&&x<=67&&y>=26&&y<=28)
   ||(x>=55&&x<=57&&y>=7&&y<=30)||(x>=67&&x<=68&&y>=12&&y<=29)
   ||(x>=50&&x<=52&&y>=13&&y<=14)||(x>=61&&x<=63&&y>=13&&y<=14)
   ||(x>=49&&x<=51&&y>=27&&y<=32)||(x>=10&&x<=12&&y===16)||square(x,y)
 }
 function tools(c){
  const r=pencil(c);
  function box(x,y,w,h,fill,edge=line){
   r(x,y+1,w,h-2,edge);r(x+1,y,w-2,h,edge);r(x+1,y+1,w-2,h-2,fill)
  }
  function oval(x,y,w,h,col){
   for(let i=-h;i<=h;i++){
    const d=Math.round(w*Math.sqrt(1-(i/(h+.2))**2));r(x-d,y+i,2*d+1,1,col)
   }
  }
  function star(x,y,col){
   r(x-3,y,7,1,col);r(x,y-3,1,7,col);r(x-1,y-1,3,3,col);r(x,y,1,1,light)
  }
  return {r,box,oval,star}
 }
 function icon(c,k,x,y,dark,accent){
  const {r,box,oval}=tools(c);
  if(k==='lily'){
   oval(x,y+3,8,4,'#408868');oval(x-3,y,4,3,'#fb88a3');oval(x+3,y,4,3,'#fb88a3');
   oval(x,y-2,3,5,'#ffb9bb');oval(x,y,2,2,lemon)
  }else if(k==='lighthouse'){
   box(x-4,y-3,9,11,cream,dark);r(x-3,y+1,7,3,'#e15545');
   box(x-6,y-7,13,6,lemon,dark);r(x-2,y-9,5,2,dark)
  }else if(k==='clinic'){r(x-3,y-8,6,16,dark);r(x-8,y-3,16,6,dark);r(x-2,y-7,1,5,foam)}
  else if(k==='postoffice'){
   box(x-10,y-6,21,13,cream,dark);
   for(let i=0;i<10;i++){r(x-9+i,y-5+Math.floor(i*.65),1,2,dark);r(x+9-i,y-5+Math.floor(i*.65),1,2,dark)}
   oval(x,y+1,2,2,'#e14649')
  }else if(k==='cafe'){
   box(x+2,y-3,9,8,cream,dark);box(x-7,y-4,14,11,dark,dark);r(x-5,y-3,10,2,'#9d5438');
   r(x-9,y+7,18,2,dark);for(let i=0;i<3;i++)r(x-5+4*i,y-8-i%2,1,3,dark)
  }else{
   for(let i=0;i<9;i++){r(x-i,y-8+i,2*i+1,1,dark);r(x-i,y+8-i,2*i+1,1,dark)}
   for(let i=-5;i<=5;i++)r(x-5+Math.abs(i),y+i,11-2*Math.abs(i),1,accent);
   r(x-1,y-4,2,7,light)
  }
 }
 function facade(c,k,x,y,w,h){
  c.save();c.translate(x,y);
  const {r,box,oval,star}=tools(c),[low,mid,top,lit]=palette(k),m=w/2,base=h-38;
  const hall=k==='museum';
  // Limestone shopfronts with cornices, recessed windows and individual roof signs.
  box(5,base,w-10,34,'#d69761');r(7,base+4,w-14,24,cream);
  for(const u of [7,w-12,m-14,m+9]){
   box(u,base,5,34,low);r(u+1,base+2,2,30,top);
   for(let j of [base+5,h-10])box(u-2,j,9,5,lit)
  }
  for(const a of [14,m+17]){
   const s=m-31;
   box(a,base+9,s,15,low);r(a+2,base+11,s-4,11,'#2395ae');
   for(let i=0;i<s-4;i++){
    r(a+2+i,base+11,1,3+Math.floor((s-5-i)*.22),'#8de5db');
    if(i%7===5)r(a+2+i,base+10,1,13,cream)
   }
   r(a,base+16,s,1,cream);box(a-1,base+23,s+2,4,mid);
   for(let j=0;j<s;j+=4){r(a+j,base+21,4,3,'#358758');r(a+j,base+20+j%3,2,2,j%3?lemon:'#ff7258')}
  }
  box(m-9,h-28,18,25,low);box(m-7,h-26,14,21,mid);
  for(const u of [m-6,m+1]){r(u,h-24,5,11,'#8cdada');r(u,h-24,5,3,light);r(u+2,h-20,3,7,'#45aac2')}
  r(m-2,h-13,4,2,lemon);box(m-13,h-6,26,5,'#a58074');r(m-11,h-5,22,2,cream);r(m-14,h-2,28,2,'#fedc9c');
  // Tiled slope and roof ridge.
  for(let j=0;j<7;j++){
   const a=11-Math.floor(j*1.5),v=base-18+j*3;
   r(a-1,v,w-a*2+2,6,line);r(a,v+1,w-a*2,4,mid);r(a,v+1,w-a*2,1,top);
   for(let u=a+3+j%2*4;u<w-a-1;u+=8){r(u,v+1,1,3,low);r(u+1,v+1,2,1,lit)}
  }
  box(1,base+4,w-2,5,low);r(3,base+5,w-6,1,lit);
  if(hall){
   for(let j=0;j<18;j++){r(m-2*j-1,4+j,4*j+2,1,line);if(j>1)r(m-2*j+2,5+j,4*j-4,1,j%3?mid:top)}
   box(m-38,23,76,5,amber);r(m-37,24,74,1,cream);
   for(const a of [15,w-24]){box(a,base+6,10,29,'#c2a57b');r(a+2,base+7,4,27,cream);box(a-2,h-12,14,6,'#deae71')}
  }else if(k==='cafe'||k==='postoffice'){
   for(let a=4;a<w-4;a+=6){box(a,base+4,7,9,(a-4)%12?cream:mid);r(a+1,base+5,5,3,(a-4)%12?light:top)}
  }
  box(m-14,base-24,28,26,low);box(m-12,base-22,24,22,cream);
  icon(c,k,m,base-11,mid,top);star(m+12,base-21,lemon);
  for(const a of [7,w-8]){
   box(a-5,h-10,11,8,wood);oval(a,h-11,6,5,line);oval(a,h-12,5,5,'#267554');oval(a-1,h-13,4,3,'#93cc5e');r(a-2,h-14,2,2,lemon)
  }
  c.restore()
 }
 function paintCity(c,blocked,water,road){
  const {r,box,oval}=tools(c),rand=prng(531);
  const stop=(x,y)=>blocked.add(x+','+y);
  // The old ferry stays between the spans. Both crossings have a clear three-tile lane.
  for(const row of [15,27]){
   const left=row===15?35:34;
   for(let i=left;i<=47;i++){
    const x=i*16,y=row*16-16;
    for(let v=row-1;v<=row+1;v++)blocked.delete(i+','+v);
    r(x,y+47,16,8,'#174868');r(x,y+48,16,2,'#212944');r(x,y+50,16,2,'#85505a');
    for(let j=0;j<16;j+=4){
     const u=x+j;r(u,y,4,48,'#8d5140');r(u+1,y,3,47,rand()<.5?'#d99054':'#e5a660');
     r(u+1,y+1,1,45,'#ffd486');r(u+2,y+rand()*30,1,8,'#b6744a')
    }
    for(let v of [y,y+44]){
     r(x,v,16,4,line);r(x,v+1,16,2,'#bd5744');r(x,v,16,1,'#ffcc69');
     if(i%2){box(x+4,v-8,8,13,'#9d4943');box(x+3,v-9,10,5,amber);r(x+4,v-8,8,1,light)}
    }
    if(i===37||i===45){lantern(c,x+8,y);lantern(c,x+8,y+44)}
   }
   // Make the bridge ends meet the existing streets.
   for(let i=left-1;i>=left-2;i--)blocked.delete(i+','+row)
  }
  function blossom(i,j,s=12){
   stop(i,j);
   const x=px(i),y=py(j);
   oval(x,y,s,3,'#39745499');box(x-3,y-22,7,23,'#97534c');r(x-1,y-18,2,16,'#dd8866');
   for(let [a,b,k] of [[-6,-13,7],[7,-14,7],[0,-20,10],[-5,-22,6],[5,-23,6],[0,-27,6]]){
    oval(x+a,y+b,k+1,k+1,'#6e4059');oval(x+a,y+b,k,k,'#d95278');oval(x+a-1,y+b-2,k-1,k-2,'#fa8d9a');
    oval(x+a-2,y+b-3,k-3,k-4,'#ffc7b2')
   }
   for(let n=0;n<17;n++)r(x-10+rand()*19,y-26+rand()*14,2,1,rand()>.5?'#ffebcb':'#ee718b')
  }
  for(let j=5;j<=35;j++)for(let i=48;i<71;i++){
   if(water(i,j)||road(i,j))continue;
   if(j<=7||i===70||j>=34||i===69&&j%3===0||j===31&&i<54&&i!==50||i===58&&j>=23&&j<=25){
    if((i+2*j)%6===0)blossom(i,j);
    else{stop(i,j);leaves(c,px(i),py(j),12,322+i+j*32,(i+j)%3)}
   }else if(rand()<.23)flower(c,px(i),py(j),i%3)
  }
  for(const [x,y] of [[48,12],[54,13],[58,13],[65,12],[50,25],[54,25],[60,28],[68,28],[59,8],[51,32],[63,33],[16,9],[28,9]])blossom(x,y);
  for(const [x,y] of [[49,13],[66,13],[54,17],[58,17],[49,27],[59,27],[61,30],[67,30],[55,9],[57,9]]){
   stop(x,y);lantern(c,px(x),py(y))
  }
  for(const [x,y,n] of [[49,21,4],[54,21,1],[61,21,5],[59,31,4],[65,31,3],[49,8,5],[60,8,7]]){
   for(let i=x;i<x+n;i++){stop(i,y);fence(c,i*16,py(y));flower(c,px(i)-3,py(y)+1,i%3)}
  }
  // Carts full of citrus and berries.
  for(const i of [52,60]){
   let x=px(i),y=py(19);
   for(let a=i-1;a<=i+1;a++)stop(a,19);
   oval(x,y,25,4,'#3127475c');
   for(const a of [-19,16])box(x+a,y-29,4,29,wood);
   box(x-21,y-15,43,14,'#994e3b');r(x-19,y-8,39,3,'#db844b');
   for(let n=0;n<9;n++){
    const a=x-17+n*4;oval(a,y-12-n%2,3,3,line);oval(a,y-13-n%2,2,2,i===52?amber:'#db4566');r(a,y-15-n%2,2,1,lemon)
   }
   for(let n=-4;n<=4;n++){
    const a=x-2+n*5;
    box(a,y-32,6,13,n%2?cream:i===52?'#ef5f38':'#199898');
    r(a+1,y-31,4,3,n%2?light:i===52?'#fe9a47':'#6ae6c0')
   }
  }
  // A pair of picnic tables beneath the canopy.
  for(const i of [62,65]){
   stop(i,18);const x=px(i),y=py(18);oval(x,y,10,4,'#88553d88');
   box(x-2,y-20,5,21,wood);oval(x,y-7,10,4,line);oval(x,y-8,10,4,'#eca559');
   oval(x,y-20,14,7,line);oval(x,y-21,13,6,'#dd4866');oval(x,y-22,7,5,cream);r(x-2,y-27,4,3,lemon)
  }
  // Cargo beside the mooring ropes.
  for(const [i,j] of [[54,22],[55,22],[58,22],[59,22],[49,19],[50,19],[60,24],[67,25]]){
   const x=i*16,y=j*16;stop(i,j);box(x,y-3,16,16,wood);box(x+2,y-1,12,12,'#d57a48','#ffc576');
   for(let k=0;k<10;k++){r(x+3+k,y+k,2,1,'#ffcb6d');r(x+3+k,y+9-k,2,1,'#ffcb6d')}
  }
  for(let i=0;i<16;i++){let x=px(50)+rand()*30,y=py(22)+rand()*17;oval(x,y,4,2,'#14775a');r(x-2,y-2,4,2,'#90d677');if(i%5===0)flower(c,x,y-2,2)}
  // Hanging pennants over the east and west approaches.
  for(const i of [37,45,56]){
   const x=px(i),y=py(i===56?11:14)-30;
   for(let d=-30;d<=30;d++){
    const h=y+5-Math.round(d*d/175);r(x+d,h,1,1,slate);
    if(d%10===0)for(let n=0;n<6;n++)r(x+d-3+Math.floor(n/2),h+1+n,7-2*Math.floor(n/2),1,['#e54e4c','#ffcf58','#138588'][(d/10+3)%3])
   }
  }
 }
 function interior(c,k,{block,station,shelves,windowBay,panel,rug,plant}){
  const {r,box,oval,star}=tools(c),[lo,mid,hi,lit]=palette(k);
  const heal=k==='clinic',mail=k==='postoffice',coffee=k==='cafe',art=k==='museum';
  if(heal||art){
   for(let i=1;i<=13;i++)for(let j=3;j<=11;j++){
    let x=i*16,y=j*16;
    r(x,y,16,16,heal?'#80bac2':'#8e7c89');
    r(x+1,y+1,15,15,(i+j)%2?heal?'#b2dfdd':'#bd9f90':heal?'#d7ede1':'#d3b89e');
    r(x+2,y+2,13,1,'#fff7d999')
   }
  }
  rug(87,96,66,69);
  if(!art)icon(c,k,120,130,cream,hi);
  else for(let j=0;j<3;j++)star(106+j*14,130-j%2*8,lemon);
  if(k==='lighthouse'){
   // Panoramic glass, a rotating lens housing and a brass telescope.
   box(19,5,202,39,'#5388b7');r(22,8,196,16,'#79cff2');r(22,25,196,16,'#3ab6c8');
   oval(83,19,5,5,lemon);
   for(let j=0;j<24;j++)r(24+j*8,27+j*13%12,5,1,foam);
   for(let x=24;x<220;x+=32){r(x,6,4,36,lo);r(x,6,1,36,lemon)}
   box(97,4,46,40,lo);oval(120,24,17,17,amber);oval(120,24,14,14,lemon);oval(120,24,8,8,light);
   for(let i of [107,131])r(i,8,2,33,wood);
   station(2,5,3,2);panel(33,69,45,27,cream);
   for(let j=0;j<25;j++)r(43+j,74+(j%6)+Math.floor(j*.42),3,4,'#31a5bc');
   block(10,4,3,4);
   for(let i=0;i<30;i++){r(181-Math.floor(i*.5),92+i,3,2,wood);r(181+Math.floor(i*.5),92+i,3,2,wood)}
   for(let i=0;i<12;i++)box(158+i*3,95-i*2,9,11,i%4===0?amber:lo);
   oval(199,78,6,8,line);oval(199,78,4,6,foam)
  }else{
   if(heal||mail)for(const x of [18,161])shelves(x,8,61,heal);
   else for(const x of [24,169])windowBay(x,10,45);
   panel(89,5,62,38,lo);panel(92,8,56,32,hi);panel(95,10,50,27,cream);
   icon(c,k,120,23,mid,hi)
  }
  for(const a of [2,10]){
   const x=a*16;
   if(heal){
    block(a,4,3,4);box(x,63,47,62,lo);box(x+2,65,43,55,'#85b4c9');
    box(x+6,70,35,43,cream);box(x+9,73,29,12,'#fffde6','#adcecb');
    r(x+7,87,33,24,mid);r(x+7,88,33,4,hi);r(x+8,88,31,1,foam);
    r(x+21,94,5,13,light);r(x+17,98,13,5,light);
    box(x+3,44,41,20,line);r(x+5,46,37,15,'#184363');
    for(let j=0;j<33;j++)r(x+7+j,54+([0,-2,-6,2,4,-1,0][j-11]||0),2,2,foam)
   }else if(mail){
    station(a,5,3,3);block(a,4,3);
    for(let j=0;j<2;j++)for(let n=0;n<2;n++){
     let u=x+2+22*j,v=69+n*22;box(u,v,21,20,wood);box(u+1,v+1,19,14,'#db864b');
     r(u+8,v+2,4,16,lemon);r(u+2,v+6,17,3,lemon);r(u+12,v+10,5,3,cream)
    }
    box(x,132,45,16,mid);box(x+5,134,35,6,lo);r(x+10,137,25,5,cream);block(a,8,3)
   }else if(coffee){
    for(let j of [5,8]){
     let y=j*16;
     block(a,j,3,2);box(x,y,47,24,wood);r(x+2,y+2,43,17,'#e78b58');
     for(let u of [x+11,x+34]){
      oval(u,y+10,8,6,line);oval(u,y+9,7,5,cream);
      oval(u,y+9,5,3,amber);r(u-3,y+7,7,2,lemon);r(u,y+6,3,2,'#da475e');
      box(u-6,y+20,13,9,lo);r(u-4,y+21,9,4,hi)
     }
    }
   }else if(art){
    station(a,6,3,2,lit,lo);block(a,4,3,2);box(x+1,57,46,48,mid);box(x+3,59,42,42,'#1f466c');
    for(let j=0;j<10;j++)r(x+5+j,71-j,2,1,'#bceffe');
    if(a===2){
     for(let i=-13;i<=13;i++){
      const b=13-Math.abs(i);r(x+24-b,80+i,1+b*2,1,hi);r(x+24-b,80+i,b,1,foam)
     }
     star(x+19,77,cream)
    }else{
     for(let j=0;j<7;j++){
      const v=83-Math.round(5*Math.sin(j*.64));r(x+10+j*4,v,5,3,cream);
      r(x+11+j*4,v-4,j<5?2:1,6+(7-j),lit)
     }
     oval(x+10,81,6,5,cream);r(x+7,80,3,2,line)
    }
    box(x+14,110,21,8,amber);r(x+17,113,15,1,lo)
   }
   plant(a===2?2:12,10)
  }
  if(heal||mail||coffee){
   station(5,3,5,1,lit,lo);box(88,36,24,14,lo);r(91,39,18,8,hi);r(93,41,9,2,light);
   if(coffee)for(let i=0;i<4;i++)oval(117+9*i,51,4,3,amber);
   if(mail)icon(c,'postoffice',136,50,mid,hi);
   if(heal)for(let i=0;i<4;i++){box(119+8*i,45,7,10,mid);r(121+8*i,44,3,4,light)}
  }
 }
 // Pick a walker by identity. While approached, the NPC finishes no more steps.
 // Other residents yield to the player's route and leave the doorways clear.
 const walkers=[
  ['quayKit','sailor',12,18,8,0],['quayBo','terra',21,9,0,4],
  ['quayMia','nova',25,18,5,0],['quayTom','anvil',36,27,9,0],
  ['quayAda','sora',49,15,6,0],['quayLin','rowan',56,23,0,5],
  ['quayFin','merchant',23,29,7,0],['quayEve','mira',58,16,7,0]
 ].map(([kind,skin,x,y,dx,dy],i)=>({kind,skin,x,y,dx,dy,start:{x,y},walker:true,
   dir:'down',delta:1,delay:i*91,duration:330+i%3*47,walk:0}));
 const burning=()=>!previewMode&&progress.stage>=2&&!progress.field.cleared.includes(0);
 const safe=()=>progress.field.cleared.includes(0);
 function tick(dt,residents=walkers){
  if(modal?.type==='quayClear'){
   if(now-modal.started>=1850)talk('marina',[modal.message],'Visit the museum',()=>go('museum'));
   return
  }
  if(reduced||modal)return;
  for(const a of residents){
   if(walkTarget===a.kind){a.to=null;continue}
   if(a.to){
    if(same(a.to,player)||step&&same(a.to,step.to)||route.some(o=>same(o,a.to))){a.to=null;a.delta*=-1;continue}
    a.f+=dt/a.duration;
    if(a.f<1)continue;
    a.x=a.to.x;a.y=a.to.y;a.to=null;a.walk=1-a.walk;
    if(same(a,a.start)||(a.x===a.start.x+a.dx&&a.y===a.start.y+a.dy)){
     a.delta*=-1;a.delay=1250;a.dir='down'
    }
    continue
   }
   a.delay-=dt;
   if(a.delay>0)continue;
   const t={x:a.x+Math.sign(a.dx)*a.delta,y:a.y+Math.sign(a.dy)*a.delta};
   if(distance(t,a.start)>a.dx+a.dy||t.x<a.start.x||t.y<a.start.y||!walkable(t.x,t.y)||
      same(player,t)||same(follower,t)||guideTile&&same(guideTile,t)||step&&same(step.to,t)||route.some(o=>same(o,t))){
    a.delay=560;a.delta*=-1;a.dir='down';continue
   }
   a.dir=facing(a,t);a.to=t;a.f=0
  }
 }
 function pose(a){
  const f=a.to?a.f:0;
  return {...a,x:px(a.x+f*((a.to?.x??a.x)-a.x)),y:py(a.y+f*((a.to?.y??a.y)-a.y)),walk:f>.1&&f<.8?a.walk+1:0}
 }
 function tapped(a,x,y){const p=pose(a);return Math.abs(x-p.x)<13&&y>=p.y-30&&y<=p.y+4}
 function chat(o){
  const a=walkers.find(a=>a.kind===o.kind);a.to=null;a.dir=facing(a,player);a.delay=1500;
  const line={
   quayKit:'The clinic is just west of the lab. They can even get a fainted partner back on its feet.',
   quayBo:'I saw a glint south of the lily pond. Someone left a little blue box in the grass.',
   quayMia:'The post office stamps used to be ferry tickets. Find one and you can come straight back here from the town guide.',
   quayTom:'Walk across either bridge and you’ll reach Sunwake Quay. I like this one. I can see the fish.',
   quayAda:'If you want to see the old ferry stamp, try looking near the lighthouse.',
   quayLin:'The museum has a glass case with a piece of the very first barcode. Its numbers keep changing.',
   quayFin:'Pip sells potions in the market. I carry a spare whenever I travel past the pier.',
   quayEve:'Poppy bakes a honey bun shaped like a ferry. The funnel is always the first bite.'
  };
  if(burning())return talk(o.kind,[o.x>=46?'The fire is jumping from stall to stall. If you stop Cindercub, we can get water to the ropes!':'Smoke on the far bank! I saw a Scanborn jump right out of a parcel. Hurry across the bridge!'],'Find Cindercub',()=>go('escapee'));
  talk(o.kind,[safe()&&o.x>=46?'You saved our market! I thought we’d lose every stall. '+line[o.kind]:line[o.kind]])
 }
 function closed(){
  talk('curator',['I’ve closed the museum. We can’t get visitors past the burning ropes. Please stop Cindercub by the stalls!'],'Find Cindercub',()=>go('escapee'))
 }
 function counter(k){
  if(k==='clinic')return previewMode?toast('Treatment is available on your own journey.'):towns.clinic();
  if(k==='lighthouse')return talk('lightkeeper',[burning()?'I can see the smoke rising above the post office. Look for the red awning just across the bridge.':'The first ferry sailed from this very pier. Look for a blue box in the shadow of my tower.']);
  if(k==='postoffice')return talk('postmaster',[safe()?'A black star turned up on that scorched barcode. I’ve seen the same mark on parcels for Brinebell Cove.':burning()?'A parcel tore itself apart. A little flaming cub leapt out, and now the market ropes are alight!':'I hid four old ferry stamps across Genesis. Each one opens a shortcut in the town guide.'],'Open guide',()=>previewMode?closePanel():towns.cityGuide());
  if(k==='cafe')return talk('baker',[burning()?'I’ve got the bucket brigade ready. Get Cindercub away from our stalls and we’ll put the fire out!':'When I was little I hid a stamp near the lily pool behind the stalls. I wonder if it’s still there.']);
  talk('curator',[safe()?'We found a black star under the ink of the burnt barcode. It matches the mark on this fragment.':'See the glass on the left? That blue shard was found where the very first barcode opened.','The last harbour stamp is tucked away behind our east wall. It opens a shortcut back here.'])
 }
 function service(k){
  if(scene===k)return go(k);
  if(scene!=='city')travelKnown(0);
  const door=objectFor(k);
  if(door)walkTo(door,door,()=>go(k))
 }
 const stashes=[
  {id:'lily',name:'Lily Pond',x:8,y:19,landAt:[8,18],hint:'A glint below the western lily pond.'},
  {id:'light',name:'Beacon Point',x:31,y:14,landAt:[33,15],hint:'In the shadow of the lighthouse.'},
  {id:'letter',name:'Sunwake Quay',x:49,y:23,landAt:[51,15],hint:'By the little pool behind the fruit stalls.'},
  {id:'tide',name:'Tide Museum',x:68,y:24,landAt:[64,29],hint:'Look along the museum’s east wall.'}
 ];
 function treasures(){
  if(previewMode)return [];
  return stashes.filter(s=>!progress.field.stamps.includes(s.id))
   .map(s=>({...s,type:'treasure',kind:'stamp-'+s.id,action:'Search'}))
 }
 function collect(o){
  if(previewMode||!treasures().some(s=>s.id===o.id&&distance(player,s)<=1))return;
  progress.field.stamps.push(o.id);remember(true);
  openPanel('stamp',{item:o,started:now});
  sayLive(o.name+' stamp found. Shortcut unlocked.')
 }
 function warp(s){
  if(previewMode||!progress.field.stamps.includes(s.id)||districtIndex()!==0)return;
  let [x,y]=s.landAt;
  const arrival=[[0,0],[0,1],[1,0],[-1,0],[0,-1]].find(([u,v])=>{
   const a=x+u,b=y+v;
   return !town.blocked.has(a+','+b)&&![...outside,...walkers].some(p=>p.x===a&&p.y===b||p.to?.x===a&&p.to?.y===b)
  });
  if(!arrival)return toast('The landing is busy. Try again in a moment.');
  enterRegion('city',x+arrival[0],y+arrival[1],'down');remember(true);toast(s.name+'  ·  Harbour shortcut')
 }
 function stampCard(d){
  const {x,y,w,h,cx,b}=centered(362,329),index=stashes.findIndex(s=>s.id===d.item.id);
  const tone=['#2b997b','#cf5255','#cd673e','#5578bf'][index];
  text('HARBOUR STAMP    '+progress.field.stamps.length+' / 4',cx,y+25,13,aqua,'center',850);
  const cy=y+94-Math.max(0,329-h)/3;
  for(let j=0;j<16;j++){
   const a=j*Math.PI/8,bump=reduced?0:Math.sin(now/300+j)*3;
   disk(cx+(66+bump)*Math.cos(a),cy+(42+bump)*Math.sin(a),j%2?1.5:3,j%3?gold:aqua)
  }
  g.save();g.translate(cx,cy);g.rotate(-.12);
  for(let j=-35;j<=35;j+=10){disk(j,39,5,cream);disk(j,-39,5,cream);disk(39,j,5,cream);disk(-39,j,5,cream)}
  box(-39,-39,78,78,1,cream);box(-35,-35,70,70,2,tone);disk(0,-3,26,cream);
  g.scale(2,2);icon(g,['lily','lighthouse','postoffice','museum'][index],0,-2,tone,amber);g.restore();
  text(d.item.name,cx,b-163,25,cream,'center',900,w-26);
  text('Shortcut unlocked',cx,b-135,16,gold,'center',800);
  text('Travel here from Town  ›  Explore Genesis City.',cx,b-110,14,dim,'center',650,w-36);
  button(x+16,b-61,w-32,44,'Keep exploring',closePanel)
 }
 function putOut(message){
  if(reduced){talk('marina',[message],'Visit the museum',()=>go('museum'));return}
  openPanel('quayClear',{started:now,message})
 }
 function flame(c,x,y,t,scale=1){
  if(scale<.05)return;
  const {r,oval}=tools(c),beat=t/105+x,wind=Math.sin(t/220+x*.5);
  c.save();c.translate(x,y);c.scale(scale,scale);
  oval(0,-5,15,8,'#ff9f3e45');oval(0,0,11,3,'#a34228');
  for(let n=-1;n<=1;n++){
   const h=Math.round((n?12:19)+4*Math.sin(beat*.69+n*2));
   for(let j=0;j<h;j++){
    const f=j/h,a=n*6+f*(wind*3+Math.sin(beat*.79+f*6+n)*2),b=Math.round(5*(1-f));
    r(a-b,-j,b*2+1,1,f>.94?'#e94625':'#ff6025');
    if(b>=1)r(a-b+1,-j,b*2-1,1,f>.55?'#ffaf24':'#ffd637');
    if(b>=3)r(a-b+2,-j,b*2-3,1,'#fff8ab')
   }
  }
  for(let i=0;i<6;i++){
   const f=(t/890+i*.17+x)%1;
   r(Math.sin(i+t/220)*6+f*6,-15-f*18,2,2,i%2?'#ffae33':'#fff196')
  }
  c.restore()
 }
 function paintLive(c,t){
  const {box,r,oval,star}=tools(c);
  const visible=(x,y)=>x>cameraX-75&&x<cameraX+surface.width+75&&y>cameraY-120&&y<cameraY+surface.height+120;
  for(const s of treasures()){
   const x=px(s.x),y=py(s.y);
   if(!visible(x,y))continue;
   oval(x,y,8,2,'#37486780');box(x-7,y-11,15,12,'#19658b');
   box(x-7,y-12,15,7,'#34b7c5');r(x-5,y-11,11,1,foam);r(x-6,y-6,13,2,amber);
   box(x-2,y-8,5,6,lemon);r(x,y-6,1,2,line);
   star(x+4,y-16+Math.sin(t/300)*2,lemon);
   if(t%1600<700)star(x-7,y-10,light)
  }
  // Wind over the trees and a few ripples below the walking bridges.
  for(let i=0;i<25;i++){
   const x=px(47)+(i*63+t/49)%365,y=py(6)+(i*107+t/63)%425;
   if(visible(x,y)){r(x,y,3,2,'#f69e95');r(x+2,y-1,2,1,'#fff1bd')}
  }
  if(!visible(px(56),py(19))&&!visible(px(64),py(28)))return;
  const clearing=modal?.type==='quayClear',p=clearing?clamp((now-modal.started)/1850,0,1):1;
  if(burning()||clearing){
   const scale=clearing?Math.max(0,1-p*1.75):1;
   for(let i of [52,60]){
    let x=px(i),y=py(19);
    if(scale){
     c.save();c.globalAlpha=scale;
     for(let j=0;j<7;j++){
      const f=(j/7+t/2200)%1,u=x+Math.round(f*16+Math.sin(j*2+t/580)*6),v=y-39-f*46;
      oval(u,v,Math.round(6+6*f),Math.round(6+4*f),'#64455775');
      oval(u-3,v-2,Math.round(3+5*f),5,'#a7858166')
     }
     c.restore()
    }
    for(let d of [-12,0,12])flame(c,x+d,y-24+Math.sin(d)*2,t,scale*(d?.74:1.18));
    const u=px(i===52?54:58),v=py(22);flame(c,u,v-6,t,scale*.94);
    if(clearing)for(let j=0;j<35;j++){
     const f=(p*1.45+j/38)%1;
     const xx=x+(i===52?-48:48)*(1-f),yy=y+12-38*f-38*Math.sin(f*Math.PI)+Math.sin(j*7)*4;
     if(p<.68){r(xx,yy,4,3,'#3497bd');r(xx,yy,3,2,'#baffff')}
     if(p>.5&&p<.94)r(x+22*Math.cos(j*5),y-24-(p-.5)*(20+j),3,2,j%2?light:foam)
    }
   }
   if(scale>0){
    const x=px(64),y=py(28);
    box(x-28,y-13,56,9,'#ee7840');
    for(let j=0;j<7;j++)for(let n=0;n<6;n++)r(x-27+j*7+n,y-6-n,3,1,cream);
    for(const j of [-26,22])box(x+j,y-16,5,18,wood)
   }
  }
  if(safe()&&(!clearing||p>.63)){
   for(let j=0;j<44;j++){
    const x=px(50)+j*4,y=py(18)-32+Math.sin(j*Math.PI/22)*5;
    r(x,y,5,1,wood);
    if(j%2===0)for(let k=0;k<5;k++)r(x-2+Math.floor(k/2),y+1+k,6-k,1,['#e74853',lemon,'#31beac'][j%3])
   }
   if(clearing)for(let i=0;i<29;i++)star(px(56)+Math.sin(i*33)*i*3,py(20)-70+(p-.6)*(100+i*3),i%2?lemon:foam)
  }
 }
 // Frame rooms with their actual exterior and leave the walkable floor unobstructed.
 function backdrop(c,buildings=cityBuildings,exterior=town){
  const d=buildings.find(b=>b.kind===scene);
  if(!d)return;
  const w=surface.width,h=surface.height;
  c.save();c.globalAlpha=.21;c.drawImage(exterior.cv,Math.round(w/2-px(d.x)),Math.round(h/2-py(d.y)));
  c.globalAlpha=1;c.fillStyle='#10233c66';c.fillRect(0,0,w,h);
  const r=pencil(c),x=-cameraX,y=-cameraY;
  r(x-3,y-3,246,218,'#07192e');r(x-2,y-2,244,212,'#e9c587');
  c.restore()
 }
 function roomButtons(regionTitle=''){
  const top=worldPoint(0,0).y,bottom=worldPoint(0,208).y;
  const cx=W/2,w=Math.min(365,W-30);
  if(top>163){
   const y=top-85;
   box(cx-w/2,y,w,68,12,'#102439f5','#496980',1.5);
   text(regionTitle||(['cafe','museum','postoffice'].includes(scene)?'SUNWAKE QUAY':'GENESIS CITY'),cx,y+17,11,aqua,'center',900);
   text(areaNames[scene],cx,y+43,23,cream,'center',850,w-20);
   for(const s of [-1,1])disk(cx+s*(w/2-18),y+34,3,gold)
  }
  if(bottom<H-204){
   const x=cx-w/2,y=bottom+19;
   const what=scene==='clinic'?'Speak to Medic Iris':scene==='shop'?'Shop with Pip':'Talk to '+names[people[scene]];
   button(x,y,w-103,46,what,()=>go(scene),'sea');
   button(x+w-94,y,94,46,'Leave',()=>walkTo(findObj('exit'),findObj('exit')),'subtle')
  }
 }
 return {backdrop,roomButtons,palette,hostSkin,land,paved,square,facade,paintCity,interior,walkers,burning,pose,tapped,tick,chat,
  closed,counter,service,treasures,stashes,collect,warp,stampCard,paintLive,putOut}
})();
