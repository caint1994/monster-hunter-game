'use strict';
// The old bell court and guardian dais keep their local coordinates. Each
// new wing is built in its own foundry and shares the original pixel kit.
function widenBellCity(id,base){
 const town=id==='emberdeep',shift=town?48:32,W=base.W+shift*2,H=base.H;
 const cv=tileCanvas(W*16,H*16),c=cv.getContext('2d'),blocked=new Set(),bell=[];
 const {sin,cos,PI,floor,round,sqrt,abs,min,max}=Math;
 const ink='#170f28',night='#251735',plum='#422342',smoke='#623648',slate='#514165',lilac='#806080',
  wine='#772d42',rust='#ab4435',copper='#dd6434',amber='#ff9855',gold='#ffca62',cream='#fff49a',white='#fffada',
  sea='#174259',teal='#116879',patina='#1c9995',tide='#31ccae',foam='#8effdf',ice='#e6fffc',
  ruby='#be1e32',fire='#fc4727',red='#ff593b',orange='#ffa131';
 const brass=[wine,rust,copper,amber,gold,cream],blue=[night,sea,teal,patina,tide,foam];
 c.drawImage(base.cv,shift*16,0);
 for(const key of base.blocked){
  const [u,v]=key.split(',');blocked.add((Number(u)+shift)+','+v)
 }
 for(const east of [false,true]){
  const start=east?shift+base.W:0,offset=start*16;
  const X=q=>east?shift-1-q:q,U=q=>X(q)*16+8;
  const m=kilnTerrain.make(shift,H,30923+shift*22+Number(east));
  const {r,n,ellipse,line,halo,ring,beam,pillar,rivet,jewel,rock,lake,falls,wall,island,path,bridge,step,lamp,window,chimney,roof,hut,ore,medallion,finish}=m;
  const detail={offset,width:shift*16,bells:[],rotors:[],glass:[],hammers:[],chains:[],pulses:[]};
  const deck=(x,y,a,b,d)=>island(X(east?a:x),y,X(east?x:a),b,d);
  const pave=(x,y,a,b)=>path(X(east?a:x),y,X(east?x:a),b);
  const way=(x,y,u)=>bridge(X(east?u:x),y-1,u-x+1);
  const ladder=(x,y,v)=>bridge(X(x)-1,y,v-y+1,true);
  const links=town?[[40,27,4],[40,east?37:40,east?5:4]]:[[26,17,6]];
  const primary=east?brass:blue,secondary=east?blue:brass, hot=east?'#ffc45d':'#53ffea';
  function chain(x,a,b){
   r(x-2,a,5,b-a,ink);
   for(let y=a;y<b-4;y+=9){
    r(x-1,y,3,7,rust);r(x,y,1,7,gold);r(x-3,y+4,7,6,ink);
    r(x-2,y+5,5,4,copper);r(x-1,y+6,3,2,night);r(x-2,y+5,2,1,cream)
   }
  }
  function gantry(x,y,w,p=brass){
   beam(x,y,w,6,p);beam(x,y+17,w,5,p);
   for(let k=0;k<=w-15;k+=15){
    const u=x+k,f=k%2;
    for(const [a,col] of [[4,ink],[2,p[1]],[1,p[4]]])line(u,y+4+12*f,u+13,y+16-12*f,col,a);
    rivet(u,y+4+13*f,4,p[2])
   }
  }
  // A wedge of sky beyond the glass district. Steam stacks and lift cables
  // sit behind the rock so no columns hide a walkable tile.
  function foundations(){
   lake();
   const w=shift*16,h=H*16;
   const sky=east?['#312050','#683361','#b64958','#fe6c4a','#ffa459','#ffe090']:
    ['#144361','#17647c','#199998','#57cbbb','#a3eee0','#ffe998'];
   for(let j=0;j<6;j++){
    const y=j*14;
    r(0,y,w,175-y,town?sky[j]:night);
    if(town)for(let k=0;k<25;k++)r(n(w),y-3+n(9),3+n(42),1+n(2),sky[j])
   }
   for(let z=0;z<3;z++)for(let x=-12;x<w;x+=6+n(9)){
    const y=round((town?60:44)+z*19-9*sin(x*.04+z)-n(22));
    const col=(town?['#674572','#492b59',night]:[ink,night,plum])[z];
    r(x,y,29,169-y,col);
    if(!n(4)){
     r(x+6,y-21,14,28,col);r(x+4,y-19,18,2,col);
     for(let j=0;j<6;j++)r(x+10+4*(j%2),y-13+4*floor(j/2),2,2,j%3?rust:amber)
    }
   }
   for(let z=0;z<2;z++){
    for(let x=-26;x<w;x+=21+n(23)){
     const y=(town?152:129)-n(z?59:105),k=24+n(39);
     rock(x,y,k,(town?218:137)-y,z===1);
     for(let j=0;j<4;j++)r(x+7,y+20+7*j,3,2,j%2?orange:rust)
    }
   }
   if(town){
    for(let z=0;z<2;z++)for(let x=-8;x<w;x+=9+n(14)){
     const h=6+n(24)+(z?0:14)+round(20*abs(cos(x*.009))),a=n(24)+10;
     r(x,0,a,h,z?night:plum);
     for(let j=0;j<a;j++){
      const y=h+floor(min(j,a-j)*.67);
      r(x+j,h,1,y-h,z?night:plum);r(x+j,y,1,1,z?smoke:lilac)
     }
     if(z===1&&!n(3))jewel(x+5,h,3+n(3),9+n(14),blue)
    }
    for(const [k,y,a,d,cold] of [[1,102,25,241,east],[18.8,73,22,236,!east],[27,70,34,208,east],[45.6,81,24,281,!east]]){
     const x=U(k)-a*.5;
     falls(x,y,a,d-y,cold);beam(x-7,y-4,a+14,5,cold?blue:brass);
     for(let i=0;i<2;i++)rock(x-5+i*a,y-10-n(18),13,21,true)
    }
    // A spillway falls from the upper sluice, visible through the ironwork.
    const x=U(22);
    for(let q of [-1,1]){
     pillar(x+q*45-5,446,11,201,blue);
     for(let j=0;j<7;j++)beam(x+q*45-8,449+j*29,17,5)
    }
    falls(x-31,460,62,167,!east);
    for(let k=0;k<3;k++)beam(x-41,463+k*8,82,5,k===1?brass:blue);
    for(const k of [0,7,16,26,34,43]){
     const x=U(k);
     rock(x-17,783+n(30),38,50,true)
    }
   }else{
    // Inside the vault, long columns and cross-bracing carry the galleries.
    for(let x=8;x<w;x+=49){
     pillar(x-7,0,15,125,blue);
     for(let i=0;i<3;i++)beam(x-12,12+39*i,25,5)
    }
    for(const [k,a,b] of [[1.25,19,251],[19.5,20,207],[30.4,13,210]]){
     const x=U(k)-a*.5;falls(x,23,a,b-23,k===1.25?!east:east);
     for(const s of [-7,a+2]){
      pillar(x+s,13,5,96,blue);
      for(let i=0;i<3;i++)beam(x+s-2,34+29*i,10,4)
     }
    }
    gantry(0,4,w,blue);
    for(let i=0;i<9;i++){
     const x=i*62+7,y=44+n(37);
     chain(x,24,y);jewel(x,y,6,13,primary);halo(x,y,26,hot+'55')
    }
   }
   // Columnar basalt and ore at the southern lip of the chamber.
   for(let x=-16;x<w;x+=11+n(21)){
    const a=town?8+n(39):4+n(12);
    rock(x,h-a,32,a,true);
    if(!n(4))ore(x+9,h-a+12,8+n(town?14:8),n(2)?brass:blue)
   }
   for(let s=0;s<2;s++)for(let y=194;y<h-53;y+=20+n(24)){
    const x=s?w-6-n(9):-14+n(3);
    rock(x,y,17+n(6),30+n(25),true)
   }
  }
  function terraces(){
   deck(2,8,17,25,3);deck(20,9,25,28,1);deck(29,8,44,24,3);
   deck(2,29,18,46,3);deck(26,29,43,47,3);deck(37,22,44,33,1);
   pave(4,17,16,19);pave(5,19,7,25);pave(21,10,23,27);
   pave(30,14,43,16);pave(38,16,40,24);pave(38,24,43,28);
   pave(5,30,7,40);pave(5,40,17,42);pave(11,31,13,39);
   pave(26,40,42,42);pave(38,30,40,40);pave(33,36,35,40);
   way(16,18,21);way(24,15,30);way(24,23,31);
   ladder(6,24,30);way(16,41,27);way(17,34,27);
   ladder(33,23,30);
  }
  function galleries(){
   deck(2,6,18,16,2);deck(3,18,15,23,2);
   deck(18,15,29,23,2);deck(21,5,29,13,2);
   pave(3,13,17,15);pave(5,19,14,21);
   pave(19,16,29,18);pave(24,6,26,13);
   way(17,10,22);ladder(6,15,19);ladder(13,16,18);
   way(13,19,20);ladder(26,12,16);way(16,15,20)
  }
  const site=(x,y,w,h)=>wall(U(x)-w*16-7,y*16-h*16,14+32*w,h*16);
  function lens(x,y,a,p){
   ring(x,y,a,a,p[0]);
   for(let i=0;i<4;i++)ellipse(x-i,y-i,round(a*(.86-.17*i)),round(a*(.86-.17*i)),p[1+i]);
   ellipse(x-.2*a,y-.2*a,round(a*.52),round(a*.52),p[3]);
   ellipse(x-a*.37,y-a*.49,round(a*.27),round(a*.15),white);
   ellipse(x-a*.58,y-a*.2,round(a*.09),round(a*.09),white);
   ellipse(x+.36*a,y+.33*a,round(a*.14),round(a*.14),p[5]);
   halo(x,y,a*1.8,p[4]+'77')
  }
  function axle(x,y,a,dir,p=primary){
   for(let i=0;i<a;i++){
    const d=2*PI*i/a;
    r(x+cos(d)*a-3,y+sin(d)*a-3,6,6,ink);
    r(x+cos(d)*a-2,y+sin(d)*a-2,4,4,copper)
   }
   ring(x,y,a-1,a-1,p[0]);ellipse(x,y,a-5,a-5,p[1]);
   ring(x,y,5,5,p[3]);detail.rotors.push([x,y,a,dir,p])
  }
  function plinth(x,y){
   ellipse(x,y,58,6,plum);
   for(const [dy,w,p] of [[22,48,blue],[14,51,brass],[6,54,blue]])beam(x-w,y-dy,2*w,7,p);
   step(x,y-14,22,16);
   for(let k of [-1,1]){
    const u=x+k*42;
    pillar(u-7,y-26,15,25);beam(u-10,y-4,21,4,blue);beam(u-10,y-28,21,5);
    jewel(u,y-14,5,7,blue)
   }
  }
  // Separate cutout, suspended at the pin above the crown. All the ribs,
  // repoussé and the clapper swing together instead of sliding sideways.
  function cityChime(x,y,scale,p){
   const b=kilnTerrain.make(6,6,698);
   b.ring(48,10,7,7,p[1]);b.pillar(44,59,9,26);b.rivet(48,85,7,p[4]);
   for(let j=0;j<57;j++){
    const w=round(13+11*min(1,sqrt(j*.087))+11*(j/56)**5);
    b.r(46-w,14+j,w*2+5,1,ink);
    for(let [q,k] of [[-1,0],[-.94,2],[-.8,3],[-.62,4],[-.46,5],[-.4,4],[-.23,3],[.23,2],[.6,1],[.81,0],[.91,3]]){
     b.r(48+w*q,14+j,w*(1-q),1,brass[k])
    }
    if([9,11,42,46,51].includes(j))b.r(48-w,14+j,w*2+1,1,j%2?cream:wine)
   }
   b.beam(32,11,33,8,p);b.ring(48,73,36,8,night);
   b.ellipse(48,75,25,3,plum);b.rivet(48,42,14,p[0]);b.jewel(48,42,7,10,p);
   b.jewel(29,42,2,5,p);b.jewel(67,42,2,5,p);
   detail.bells.push([x,y,scale,b.finish().cv])
  }
  function chimeTower(){
   const x=U(33),y=13*16;
   site(33,13,4,5);
   for(const k of [-1,1]){
    const u=x+k*58;
    chain(u,0,y-88);pillar(u-6,y-108,13,105,blue);pillar(u-3,y-99,6,86);
    for(let i=0;i<=4;i++)beam(u-10,y-8-23*i,21,6,i%2?blue:brass);
    jewel(u,y-57,6,12,primary);jewel(u,y-120,5,15,secondary)
   }
   beam(x-73,y-4,147,6);gantry(x-72,y-115,144,primary);
   for(let k of [-1,1]){
    const u=x+k*33;
    for(const [q,col] of [[6,ink],[4,copper],[2,gold]])line(u,y-95,x+k*54,y-67,col,q);
    rivet(u,y-94,6,cream);rivet(x+k*54,y-67,6,cream)
   }
   cityChime(x,y-99,1,primary);halo(x,y-49,64,hot+'88');
   rivet(x,y-104,12,primary[1]);jewel(x,y-104,5,8,primary)
  }
  function foundry(){
   site(12,18,3,5);
   const x=U(12),y=18*16;
   ellipse(x,y,58,7,plum);
   // Slatted furnace doors with striped awnings, paired chimneys and a
   // glass drum or a counter-rotating cable spool on each side.
   for(const k of [-1,1]){
    const u=x+k*42;
    chimney(u,y-36,67);pillar(u-9,y-69,19,62,primary);
    window(u-7,y-42,14,29);beam(u-12,y-11,25,9)
   }
   r(x-34,y-68,68,62,ink);r(x-31,y-61,62,55,smoke);
   for(let j=0;j<7;j++)r(x-30+j*9,y-59,2,43,plum);
   for(let k of [-1,1])pillar(x+k*27-5,y-65,11,62,secondary);
   window(x-17,y-38,34,32);beam(x-55,y-6,111,6);step(x,y-7,16,9);
   if(east){
    roof(x,y-92,33,25,brass);
    for(let j=0;j<2;j++){
     const u=x-31+j*62;
     axle(u,y-64,17,j?-1:1,blue)
    }
    for(let j=0;j<9;j++){
     const v=y-80+j*3;
     if(j<2||j>6)r(x-27,v,55,2,j%2?amber:cream)
    }
    axle(x,y-66,10,1,brass)
   }else{
    ring(x,y-55,35,35,night);
    for(let j=0;j<9;j++){
     const a=PI+(PI*j/8);jewel(x+cos(a)*32,y-55+sin(a)*32,2,5,blue)
    }
    lens(x,y-57,24,blue);jewel(x,y-94,6,14,blue);
    for(const k of [-1,1])lens(x+k*42,y-62,11,blue);
    detail.glass.push([x,y-6])
   }
   beam(x-52,y-45,105,6);
   for(let j=0;j<13;j++){
    const u=x-52+j*8;
    r(u,y-39,8,8,j%2?secondary[3]:primary[2]);ellipse(u+4,y-31,4,3,j%2?cream:primary[4])
   }
   for(let k of [-1,1])rivet(x+k*49,y-42,5,tide)
  }
  function tuning(){
   site(34,36,3,5);
   const x=U(34),y=36*16;
   for(const k of [-1,1]){
    const u=x+43*k;
    pillar(u-4,y-65,8,54,blue);
    for(let i=0;i<5;i++)beam(u-7,y-64+i*10,14,5);
    jewel(u,y-72,5,11,primary);halo(u,y-72,22,hot+'99')
   }
   plinth(x,y);
   if(east){
    r(x-14,y-38,28,14,ink);r(x-11,y-40,22,14,slate);
    for(let i=0;i<7;i++)r(x-26+i*2,y-44+i,54-4*i,1,i<2?cream:lilac);
    pillar(x+31,y-102,11,67);beam(x-14,y-103,62,8);
    axle(x+35,y-95,15,1,blue);
    detail.hammers.push([x,y-44]);halo(x,y-44,35,'#ff6b3388')
   }else{
    pillar(x-5,y-58,11,34);
    for(let k of [-1,1]){
     const u=x+k*19;
     for(let [a,col] of [[16,ink],[13,copper],[9,gold],[4,cream]])line(u-a*.5,y-67-a*.5,x-a*.5,y-48-a*.5,col,a);
     pillar(u-6,y-100,13,37);beam(u-8,y-77,17,5,blue);beam(u-8,y-97,17,5,blue)
    }
    rivet(x,y-48,10,night);jewel(x,y-48,5,8,blue);
    halo(x,y-78,42,'#32fce28a');detail.pulses.push([x,y-85])
   }
  }
  function archive(){
   const x=U(11),y=13*16;
   site(11,13,3,5);
   // A cross-section of the original ferry with its hull line and mast.
   for(let k of [-1,1]){
    chain(x+k*43,0,y-83);pillar(x+k*43-4,y-84,9,64,blue);
    lens(x+k*43,y-78,9,primary)
   }
   gantry(x-51,y-99,102,primary);
   if(east){
    for(let i=0;i<5;i++)ellipse(x,y-31,34-i*4,26-i*3,[ink,wine,ruby,orange,cream][i]);
    for(let j=0;j<7;j++)r(x-24+j*8,y-39,3,19,wine);
    halo(x,y-40,55,'#ff6213cc');cityChime(x,y-86,.58,blue)
   }else{
    ellipse(x,y-48,36,24,sea);
    pillar(x-2,y-93,5,51);
    for(let i=0;i<31;i++){
     r(x-34+i,y-48-i,30-i,1,i%8<2?teal:foam);
     r(x+4,y-48-i,round((30-i)*.65),1,i%7<2?amber:cream)
    }
    for(let i=0;i<24;i++){
     const a=round(40-21*(i/23)**2);
     r(x-a-2,y-47+i,2*a+4,1,ink);r(x-a,y-47+i,2*a,1,i%6===0?amber:rust)
    }
    beam(x-42,y-49,84,4);
    for(let i=-2;i<=2;i++)rivet(x+i*12,y-36,5,foam);
    halo(x,y-58,38,'#3bffd966')
   }
   plinth(x,y)
  }
  function inn(a,b){
   const x=U(a),y=16*b-2;
   site(a,b,2,town?4:3);hut(x,y,primary,true);
   rivet(x,y-52,13,teal);
   r(x-7,y-54,15,5,ice);r(x-2,y-59,5,15,ice);halo(x,y-52,21,'#2effb99c')
  }
  function windlass(a,b){
   const x=U(a),y=b*16,s=east?-1:1;
   site(a,b,1,3);
   pillar(x-6,y-71,13,70,blue);beam(x-20,y-9,41,8);
   for(const [q,col] of [[8,ink],[6,copper],[2,cream]])line(x,y-23,x+32*s,y-73,col,q);
   gantry(x-(east?68:10),y-84,79);
   axle(x,y-28,17,s,primary);rivet(x,y-70,8,tide);
   detail.chains.push([x+59*s,y-62,s])
  }
  function market(a,b){
   const x=U(a),y=b*16-1;
   site(a,b,1,2);
   for(const k of [-1,1]){
    pillar(x+19*k-2,y-41,5,40,primary);
    rivet(x+19*k,y-42,5,cream)
   }
   beam(x-25,y-12,51,10);
   for(let i=0;i<7;i++){
    const u=x-24+i*7;
    r(u,y-39,7,10,i%2?primary[2]:gold);ellipse(u+3,y-29,3,3,i%2?primary[3]:cream);
    r(u+1,y-17,5,5,secondary[2]);r(u+2,y-19,3,6,secondary[4]);r(u+2,y-19,1,4,cream)
   }
  }
  function drum(a,b){
   const x=U(a),y=16*b+10;
   wall(x-7,y-10,14,14);ellipse(x,y,11,4,plum);
   pillar(x-6,y-13,13,12,blue);
   for(let j of [-2,-9,-15])beam(x-9,y+j,18,3);
   ellipse(x,y-14,9,3,ink);ellipse(x,y-14,6,2,primary[2])
  }
  function streets(){
   const posts=[[3,17],[4,23],[16,20],[21,12],[24,19],[21,26],[31,17],[36,23],[43,15],[43,24],
    [4,32],[17,33],[4,41],[14,42],[27,39],[30,30],[39,38],[41,44],[43,32]];
   for(const [a,b] of posts)lamp(U(a),b*16+12,25);
   for(const [a,b,k] of [[3,12,16],[9,9,19],[16,10,13],[9,25,13],[23,9,17],[23,24,9],
    [42,12,19],[31,23,12],[44,20,14],[4,38,13],[10,46,18],[13,46,10],[18,37,14],[27,31,12],
    [28,44,19],[36,47,12],[41,46,16],[42,30,12]]){
    ore(U(a),b*16+11,k,n(3)?primary:secondary)
   }
   for(const [a,b] of [[8,12],[3,20],[9,22],[10,22],[23,17],[38,12],[30,20],[43,19],[39,29],
    [14,36],[15,36],[5,45],[15,45],[30,37],[41,35],[42,35],[39,45]])drum(a,b);
   windlass(14,24);market(6,13);market(16,39);market(41,33);
   hut(U(east?13:12),32*16-1,secondary,true);
   hut(U(39),20*16-1,primary);
   hut(U(34),22*16-1,secondary);
   medallion(U(33),44*16,45,30);
   axle(U(22),38*16,22,east?1:-1,blue);
   for(const k of [0,1]){
    const x=U(8+8*k);
    for(let i=0;i<3;i++)chimney(x+(i-1)*13,10*16,49-i*13);
    wall(x-19,9*16,39,16);
    beam(x-21,10*16-8,43,6,primary)
   }
  }
  function vault(){
   const y=10*16,x=U(25);
   site(25,10,1,4);
   chain(x,0,72);pillar(x-6,69,13,78);
   for(let i=0;i<3;i++)beam(x-14,128+i*9,28,7,i%2?brass:blue);
   lens(x,99,22,primary);jewel(x,99,8,14,secondary);
   detail.pulses.push([x,99]);
   for(let [a,b] of [[4,13],[16,13],[22,12],[9,19],[20,22],[28,20]])lamp(U(a),16*b+10,20);
   for(let [a,b,k] of [[3,9,15],[7,8,17],[17,9,12],[28,8,15],[4,21,11],[14,23,14],[24,23,11]]){
    ore(U(a),16*b+10,k,n(2)?primary:secondary)
   }
   for(let [a,b] of [[6,12],[15,10],[15,11],[19,18],[26,11],[10,23],[27,19]])drum(a,b);
   medallion(U(8),22*16,21,15);
   for(let k=0;k<3;k++){
    const u=U(16)+(k-1)*11;
    pillar(u-4,64+k*9,9,69-k*9,primary);beam(u-6,61+k*9,13,5);beam(u-7,125,15,7);
    wall(u-5,114,10,20)
   }
  }
  function sights(){
   if(town){
    streets();foundry();tuning();chimeTower();inn(10,40)
   }else{
    vault();archive();inn(23,20)
   }
  }
  foundations();
  if(town)terraces();else galleries();
  sights();
  for(const [x,y] of links)way(x,y,shift-1);
  const wing=finish();
  for(const key of wing.blocked){
   const [u,v]=key.split(',');blocked.add((Number(u)+start)+','+v)
  }
  c.drawImage(wing.cv,offset,0);
  // Extend each iron bridge across the basalt lip and onto the old paving.
  for(const [x,y,len] of links){
   const to=(east?start-len:shift)*16;
   c.drawImage(wing.cv,east?0:(shift-len)*16,y*16-20,len*16,57,to,y*16-20,len*16,57);
   for(let i=0;i<len;i++)for(let j=-1;j<=1;j++)blocked.delete((to/16+i)+','+(y+j))
  }
  const {flows,shoals,sparks,vents,gems}=wing;
  bell.push({...detail,flows,shoals,sparks,vents,gems})
 }
 return {...base,core:base,W,H,cv,blocked,bell}
}
function drawBellLand(c,t){
 const {sin,cos,PI,round,max}=Math,{r,line,oval,ring,shine,glow}=skyPixels(c,world.H*16);
 const ink='#170f28',plum='#422342',copper='#dd6434',gold='#ffca62',cream='#fff49a',white='#fffada',
  teal='#116879',tide='#31ccae',foam='#8effdf',ice='#e6fffc';
 const matrix=c.getTransform(),left=-matrix.e/matrix.a,top=-matrix.f/matrix.d;
 const right=left+c.canvas.width/matrix.a,bottom=top+c.canvas.height/matrix.d;
 for(const m of world.bell){
  const visible=(x,y)=>x+m.offset>left-96&&x+m.offset<right+96&&y>top-116&&y<bottom+116;
  if(m.offset>right||m.offset+m.width<left)continue;
  c.save();c.translate(m.offset,0);
  kilnTerrain.ambient(c,t,m);
  for(const [x,y,s,cv] of m.bells){
   if(!visible(x,y))continue;
   c.save();c.translate(x,y);c.rotate(.185*sin(t/735+x));c.scale(s,s);
   c.imageSmoothingEnabled=false;c.drawImage(cv,-48,-4);c.restore()
  }
  for(const [x,y,a,d,p] of m.rotors){
   if(!visible(x,y))continue;
   for(let i=0;i<8;i++){
    const v=t/1830*d+i*PI/4,u=cos(v),w=sin(v);
    line(p[3],x+7*u,y+7*w,x+u*(a-4),y+w*(a-4));
    r(x+(a-5)*u-1,y+(a-5)*w-1,3,3,p[4]);r(x+(a-5)*u,y+(a-5)*w,1,1,white)
   }
  }
  for(const [x,y,s] of m.chains){
   if(!visible(x,y))continue;
   const h=round(31+15*sin(t/896+x)),v=x+s*round(3*sin(t/693));
   for(let j=0;j<h;j++)r(x+(v-x)*j/h-1,y+j,3,1,j%4===1?gold:plum);
   ring(v,y+h,6,ink,4,copper,2,gold);r(v-6,y+h+4,13,8,ink);
   r(v-5,y+h+5,11,6,teal);r(v-3,y+h+5,2,6,foam);r(v-7,y+h+10,15,2,gold)
  }
  for(const [x,y] of m.glass){
   if(!visible(x,y))continue;
   const pulse=(1+sin(t/598))/2,a=round(3+5*pulse);
   // A glazier blowing a glowing bubble at a lampworker's bench.
   r(x-13,y-14,10,13,ink);r(x-12,y-12,8,9,teal);r(x-12,y-11,3,8,tide);
   ring(x-8,y-17,6,ink,5,copper,4,gold);r(x-4,y-18,2,2,ink);
   r(x-13,y-22,10,4,teal);r(x-15,y-19,15,2,tide);r(x-13,y-21,6,1,foam);
   line(ink,x-4,y-14,x+11,y-8);line(cream,x-4,y-15,x+11,y-9);
   ring(x+11,y-9,a+1,ink,a,tide,a-2,foam);
   glow(x+11,y-9,a*2,'#57fff8','90');shine(x+9,y-11,2,ice)
  }
  for(const [x,y] of m.hammers){
   if(!visible(x,y))continue;
   const beat=(t%1990)/1990,fall=max(0,sin(beat*PI))**.45,h=round(30*fall);
   r(x-6,y-53,13,38-h,ink);r(x-4,y-53,9,38-h,copper);r(x-2,y-53,3,38-h,gold);
   r(x-18,y-h-17,37,17,ink);r(x-16,y-h-16,33,14,teal);
   r(x-13,y-h-15,27,4,tide);r(x-10,y-h-15,8,4,foam);
   r(x-17,y-h-6,35,4,copper);r(x-16,y-h-5,33,2,gold);
   if(beat<.25){
    const u=4*beat;glow(x,y,44,'#ff7722','a0');
    for(let j=0;j<11;j++)shine(x+u*43*sin(j*8),y-(8+j*1.7)*sin(u*PI),u>.6?1:2,j%2?cream:gold)
   }
  }
  for(const [x,y] of m.pulses){
   if(!visible(x,y))continue;
   const s=round(4+3*sin(t/190));glow(x,y,20+s,'#66fff7','99');shine(x,y,s,ice)
  }
  c.restore()
 }
}
