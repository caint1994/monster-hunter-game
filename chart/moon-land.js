'use strict';
// Moonwake is built twice, once per tide. Both charts use the same seabed,
// coast, and landmarks. The flood layer hides the sandbars and their paths.
function buildMoonReef(low=false){
 const W=84,H=62,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const blocked=new Set(),foam=[],falls=[],lights=[],n=max=>Math.floor(rand()*max);
 let rand=prng(871043);
 const ink='#141940',midnight='#142757',amethyst='#493a85',plum='#ae5798',blush='#ff9eaf',lapis='#415da4',blue='#587ab3',slate='#81a5d8',ice='#bae5fa',pearl='#effff1',mist='#d5fff9',bronze='#995278',ochre='#d99170',gold='#ffc777',cream='#fff5bb',teal='#198f9c',aqua='#42efdf',mint='#88ffea';
 const oval=(x,y,a,b,col)=>{
  for(let j=-b;j<=b;j++){
   const i=Math.round(a*Math.sqrt(1-(j/(b+.3))**2));
   r(x-i,y+j,2*i+1,1,col)
  }
 };
 function box(x,y,a,b,col,top=ice){
  r(x-1,y,a+2,b,ink);r(x,y-1,a,b+2,ink);r(x,y,a,b,col);
  r(x,y,a,1,top);r(x,y,1,b,top);r(x+1,y+b-1,a-1,1,'#1819545c')
 }
 function line(x,y,u,v,col,s=1){
  const d=Math.max(1,Math.ceil(Math.abs(x-u)+Math.abs(y-v)));
  for(let j=0;j<=d;j++)r(x+(u-x)*j/d,y+(v-y)*j/d,s,s,col)
 }
 function gem(x,y,b,col,lit=pearl){
  for(let j=-b;j<=b;j++){
   const k=b-Math.abs(j);
   r(x-k,y+j,2*k+1,1,j<0?lit:col);r(x-k,y+j,k,1,lit)
  }
 }
 function star(x,y,size,col=pearl){
  r(x-size,y,size*2+1,1,col);r(x,y-size-1,1,size*2+3,col);
  if(size>=3)gem(x,y,1,col,col)
 }
 function shine(x,y,a=18,warm=false){
  for(let k=4;k>=1;k--){
   const radius=Math.round(k*a/4);
   oval(x,y,radius,radius,warm?'#ffdb7620':'#5cfff921')
  }
 }
 function block(x,y,a=1,b=1){
  for(let i=0;i<a;i++)for(let j=0;j<b;j++)blocked.add((x+i)+','+(y+j))
 }
 // Distances in logical pixels keep painted banks and collision in agreement.
 const field=()=>new Int16Array(w*h).fill(-128),rock=field(),sand=field(),road=field(),trail=field();
 function islet(layer,X,Y,A,B,cut=false){
  const x=px(X),y=px(Y),a=Math.round(A*16),b=Math.round(B*16),pad=cut?16:90;
  for(let j=Math.max(y-b-pad,0);j<Math.min(y+b+pad,h);j++){
   const y2=((j-y)/b)**2;
   for(let i=Math.max(x-a-pad,0);i<Math.min(x+a+pad,w);i++){
    const k=j*w+i,depth=Math.round((1-Math.sqrt(((i-x)/a)**2+y2))*Math.min(a,b));
    layer[k]=cut?Math.min(layer[k],-depth):Math.max(layer[k],depth)
   }
  }
 }
 function path(layer,points,size){
  for(let m=1;m<points.length;m++){
   const [x,y]=points[m-1].map(px),[X,Y]=points[m].map(px),dx=X-x,dy=Y-y,pad=size+6;
   const u=dx*dx+dy*dy;
   for(let j=Math.min(y,Y)-pad;j<=Math.max(y,Y)+pad;j++){
    for(let i=Math.min(x,X)-pad;i<=Math.max(x,X)+pad;i++){
     const k=i+j*w,d=Math.min(1,Math.max(0,(dx*(i-x)+dy*(j-y))/u));
     layer[k]=Math.max(layer[k],size-Math.round(Math.sqrt((i-x-d*dx)**2+(j-y-d*dy)**2)))
    }
   }
  }
 }
 for(const l of [
  // A crescent of houses around the lagoon.
  [7.8,23,5,8],[13.7,23.7,7,4.6],[19,18,7.7,6.1],[24.2,15,3.6,4],
  [8,30,5.5,5],[13,30.5,7.2,5.1],[20,30.6,8.1,6.3],[24,31.4,5.5,5.3],
  [18,37,3.3,6.5],[16,42,6.4,4.8],[22,43,4.6,5.5],
  // Training island, ring of fountains, sluice island and Moon Gate.
  [31,20.8,5.3,5.2],[32,26.2,4,6.7],[30.9,33.3,4.7,6.9],[31,39,4.3,4.8],
  [44,29.9,6.3,6],[42.4,35.9,5.6,5.1],[44,8.2,6.7,5.5],
  // East gardens, lift terrace, observatory point.
  [59,30.4,6.6,7.6],[62,25.7,4.5,5.8],[65.9,35.4,6.9,4.7],[64,39,4.3,4.7],
  [67,44,6.1,5.2],[73,45,6.3,4.5],[76,44,4,5.5],
  [72,21.5,5.8,5.7],[75,25,4.6,4.9],[60,11.6,6.1,5.6]
 ])islet(rock,...l);
 for(const l of [[17.7,27.5,1.8,2.7],[31,29.6,1.3,1.6],[60.5,27,1.9,1.8],[71.5,44.5,1.1,1.65]])islet(rock,...l,true);
 for(const l of [
  [44,18,2.35,10],[44,20,4.1,3.2],[60,18.5,2.45,7.4],
  [16,49.5,2.5,7],[15.7,53.4,5.1,3.6],[44,43,2.45,7],[45,49,7.5,4.1],
  [37,52,5.5,5.7],[45,55,10.5,3.5],[53,52,5.5,5.7],[45,51.55,5.7,1.92,true]
 ])islet(sand,...l);
 path(road,[[7,43],[13,43],[18,41],[18,37],[16,34],[16,32],[24,32],[28,30],[44,30],[60,30],[62,31]],21);
 for(const list of [
  [[7,20],[7,23],[11,24],[16,24],[19,21],[19,17]],[[7,23],[6,27],[9,31],[13,32],[16,32]],
  [[13,30],[13,32]],[[23,30],[23,32]],[[19,21],[23,21],[25,17],[25,14]],
  [[19,21],[31,21],[34,26],[34,30]],[[13,32],[12,24]],[[23,21],[22,27],[23,30]],
  [[28,21],[29,27],[29,32],[31,36],[31,39]],[[28,30],[27,34],[31,34],[33,31]],
  [[17,42],[22,45],[24,43],[22,40],[18,39]],[[41,30],[41,37],[44,38],[46,35],[46,30]],
  [[44,30],[44,25]],[[60,12],[60,18]],[[55,30],[57,34],[61,34],[65,36],[69,36]],[[60,30],[65,32],[65,36],[64,41],[67,44]],
  [[58,32],[56,28],[60,24],[65,24],[72,24],[72,22]],[[62,32],[64,27],[64,24]],
  [[67,44],[69,42],[73,42],[76,46],[72,47],[67,44]],[[72,24],[75,26]]
 ])path(road,list,13);
 for(const list of [
  [[44,8],[44,26]],[[60,12],[60,25]],[[16,44],[16,53]],[[44,38],[44,47]],
  [[35,54],[36,51],[39,49],[44,47],[51,49],[54,51],[55,54],[45,55],[35,54]]
 ])path(trail,list,20);
 // Short spans between the permanent islands cross deep water.
 const bridges=[[23,27,21],[35,39,30],[49,54,30],[65,69,24]];
 const palette=[
  '101844','14265c','193477','164791','0f609b','0f83ad','18a6bd','28cdc8','6be6d3','c2fff1',
  '151c47','273160','384f88','4c65a2','5b8dc5','6dbbd2','99e4ed','e4fff8',
  '193965','305b86','207087','258290','419693','5596a4','8796c3','acbce1',
  '573369','966080','ffdb91','e6bf99','8296c8','b6c4e5','d2d4ed','d3e5ff','e7f5fc',
  '214476','205888','207c9b','3698ac','41a7b6','62c6ce','f8c997','efb696','cc93a0','c298ae'
 ].map(v=>parseInt('ff'+v.slice(4)+v.slice(2,4)+v.slice(0,2),16));
 const canvasData=c.createImageData(w,h),pix=new Uint32Array(canvasData.data.buffer);
 const wave=Float32Array.from({length:w},(_,i)=>Math.sin(i*.084)*2.5+Math.cos(i*.391)+Math.cos(i*.185)*1.2);
 const cliff=19;
 function row(y){
  const base=y*w,back=base-w*cliff,skew=wave[y]*.6,b=y%10,start=Math.floor(y/10)*9;
  for(let x=0;x<w;x++){
   const k=base+x,d=rock[k],z=back<0?-128:rock[back+x],t=sand[k],p=road[k],q=trail[k],noise=wave[x]+skew;
   const tile=(x+start)%20,col=(x>>4)%3;
   let a;
   if(d<0&&z<0){
    const depth=Math.max(d,z-3,t-24)+noise*1.45;
    if(t+noise>=0){
     if(low)a=q>0?(q<3?29:!b||!tile?30:31+col):t<3?17:t<7?40:t<11?41:42+col;
     else a=q>0?(q<3||!tile||!b?37:39):t<3?38:t<10?37:36+col;
    }else if(low&&t+noise>-7)a=t+noise>-2?17:9;
    else a=depth<-88?0:depth<-70?1:depth<-54?2:depth<-41?3:depth<-31?4:depth<-22?5:depth<-13?6:depth<-6?7:depth<-3?8:9;
   }else if(d<0){
    const u=(x+(y>>3)*11)%18;
    a=z<2?10:z<4?15:z<7||u===0?11:(y%8<1?11:y%8===1||u===1?14:12+((Math.floor(x/17)+(y>>3))%2));
   }else if(d<8)a=d<1?10:d<3?14:d<5?16:d<6?17:15;
   else if(p>=-4||q>0&&(y<16*14||d<21)){
    a=p<=-3&&q<0?18:p===-2?27:p===-1?28:p<=2&&q<0?29:!b||!tile?30:b===1||tile===1?34:31+col;
   }else{
    const f=d+noise;a=f<13?19:f<17?20:21+(((x>>2)+(y>>2)*3+(x>>3))%11)%3
   }
   pix[k]=palette[a]
  }
 }
 for(let y=0;y<h;y++)row(y);
 c.putImageData(canvasData,0,0);
 for(let j=0;j<18900;j++){
  const x=n(w),y=n(h),k=x+w*y,bits=n(4096);
  if(rock[k]<-5&&(rock[k-cliff*w]??-60)<-5&&(!low||sand[k]<-6)){
   const light=bits&7;
   r(x,y,(bits>>3)%11+3,1+(bits>>9)%2,light<2?'#7dbfff36':'#1b86c34e');
   if(light===2){r(x+3,y,6,1,'#84e9f874');r(x+6,y-1,6,1,'#a1fff986')}
   if(!(j%37))foam.push([x,y,bits%746])
  }else if(rock[k]>13&&road[k]<-6&&trail[k]<-2){
   r(x-2,y,5,2,'#196177');r(x-1,y-2,1,3,'#3ebbb1');r(x+1,y-1,1,2,bits%3?'#78d3c9':'#f6b8e8')
  }else if(rock[k]>15&&road[k]>5){
   r(x,y,2+(j%4),1,j%3?'#677dc837':'#ffffffaa')
  }else if(rock[k]<-12&&sand[k]>9&&trail[k]<0&&low){
   r(x,y,bits%4+1,1,bronze);r(x+1,y-1,2,1,cream)
  }
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const k=px(j)*w+px(i),d=rock[k];
  if((d<7&&(!low||sand[k]<7))||(!low&&j<18&&i>=37))block(i,j)
 }
 function post(x,y,tall,fire=false){
  oval(x,y+1,9,4,'#10255473');
  box(x-7,y-5,15,6,blue);
  box(x-5,y-tall,11,tall-4,lapis);
  r(x-4,y-tall,2,tall-5,slate);r(x,y-tall,2,tall-5,blue);
  for(let i of [8,tall-6])r(x-4,y-i,9,2,gold);
  box(x-7,y-tall-1,15,5,amethyst,cream);
  if(fire){
   const v=y-tall-6;
   gem(x,v,7,ink,ink);gem(x,v,5,ochre,cream);gem(x,v-1,3,cream,pearl);
   shine(x,v,16,true);lights.push([x,v,0])
  }
 }
 function span(a,b,j){
  const left=16*a,right=16*(b+1),y=px(j),mid=(left+right)/2;
  for(let x=left;x<right;x++){
   const d=(x-mid)/(mid-left),v=y+Math.round(d*d*5)-4,t=Math.round(20*Math.sqrt(Math.max(0,1-d*d*1.45)));
   r(x,v+20,1,34-t,'#0c255785');r(x,v+19,1,30-t,ink);
   r(x,v+19,1,27-t,amethyst);r(x,v+19,1,23-t,lapis);r(x,v+39-t,1,4,x%10?ice:blue);
   for(let m=-3;m<3;m++){
    const height=v+m*8;
    r(x,height,1,8,(x+(m%2)*8)%16===0?blue:slate);r(x,height,1,2,ice)
   }
   for(const s of [-1,1]){
    const q=v+s*25;
    r(x,q-4,1,9,ink);r(x,q-3,1,6,lapis);r(x,q-3,1,1,pearl);r(x,q,1,2,mint)
   }
  }
  for(let x=left+5;x<=right-5;x+=(right-left-10)/2)for(const s of [-1,1])post(x,y+((x-mid)?0:-4)+s*25,10,x===mid);
  for(let i=a;i<=b;i++)for(let v=j-1;v<=j+1;v++)blocked.delete(i+','+v)
 }
 function jetty(a,b,j){
  const x=16*a,y=(j-1)*16,width=(b-a+1)*16;
  box(x,y,width,55,midnight);
  for(let i=0;i<width;i+=8){
   box(i+x,y,7,48,n(2)?'#a55e60':'#b87061','#e8a672');
   for(let k=0;k<3;k++)r(x+i+n(3)+3,y+3+n(30),1,5+n(9),'#703f60')
  }
  for(let q of [y,y+46]){
   box(x,q,width,4,plum,gold);
   for(let i=x+4;i<x+width;i+=24){
    box(i-4,q-6,9,14,bronze,blush);box(i-5,q-10,11,6,ochre,gold);
    r(i-4,q-1,8,1,cream);r(i-4,q+1,8,1,gold)
   }
  }
  for(let i=a;i<=b;i++)for(let v=j-1;v<=j+1;v++)blocked.delete(i+','+v)
 }
 // Keep house, crystal and tree colours the same across both tides.
 rand=prng(7248);
 for(const bridge of bridges)span(...bridge);
 jetty(4,11,43);jetty(37,40,37);
 // A still reflection ripples beneath the north and south moon roads.
 function reflection(x,y,s){
  for(let j=0;j<120;j++){
   const v=n(s*2)-s,u=Math.round(n(9)+s*Math.sqrt(1-(v/s)**2)*.7);
   r(x-u+n(7),y+v,2*u,1,j%6?'#658ef02b':'#91fff7b5')
  }
  for(let j=0;j<50;j++)r(x+n(s)-s/2,y+s+n(62),n(9)+4,1,'#82e9ec60')
 }
 reflection(px(28),px(8),29);reflection(px(67),px(54),23);
 function column(a,b,size=17,lit=true){
  block(a,b);post(px(a),py(b),size,lit)
 }
 function medallion(x,y,size,main,moon=false){
  for(const [d,col] of [[0,ink],[1,gold],[3,lapis],[5,ice],[6,ink],[8,main]])oval(x,y,size-d,Math.round((size-d)*.70),col);
  for(let j=0;j<12;j++){
   const a=Math.PI*j/6;
   gem(x+Math.cos(a)*(size-5),y+Math.sin(a)*(size-5)*.7,2,j%3?teal:gold)
  }
  if(moon){
   const big=Math.round(size*.53),small=Math.round(big*.88);
   oval(x-3,y,big,Math.ceil(big*.71),cream);oval(x+3,y-3,small,Math.ceil(small*.71),main);
   star(x+Math.round(big*.4),y-3,4)
  }else{
   for(let i=0;i<8;i++){
    const a=i*Math.PI/4,l=i%2?.48:.72;
    line(x,y,x+Math.cos(a)*size*l,y+Math.sin(a)*size*l*.71,gold,2)
   }
   gem(x,y,7,lapis,ink);gem(x,y,5,teal,ice);gem(x,y,2,mint)
  }
 }
 // A physical trace of the old city remains visible under the water.
 for(const [a,b] of [[35,54],[45,55],[55,54],[39,49],[51,49]]){
  const x=px(a),y=px(b);
  if(low)medallion(x,y,26,teal,a===45);
  else{
   oval(x,y,24,17,'#2a6798');oval(x,y,22,15,'#58bfd4');oval(x,y,20,13,'#2889aa');
   gem(x,y,9,'#357fa7','#4ea6c6')
  }
 }
 function ruin(a,b,size){
  const x=px(a),y=py(b);
  if(low){
   block(a,b);post(x,y,size);r(x-8,y-size-2,9,3,slate);
   for(let j=0;j<7;j++){
    r(x-7+n(11),y-size+1,2,n(11)+3,teal);r(x-8+n(13),y,5,3,bronze)
   }
  }else{
   r(x-6,y-size,13,size,'#236997');r(x-5,y-size,3,size,'#479ebe');
   for(let v of [y,y-size]){r(x-10,v-2,21,6,'#23689a');r(x-10,v-2,20,2,'#51c8d6')}
   r(x-14,y-size+5,13,1,'#65dadd');r(x-3,y-size+6,21,1,'#64ede2')
  }
 }
 for(const [x,y,h] of [[33,52,23],[37,51,31],[36,56,14],[38,53,11],[42,54,30],[48,54,26],[54,56,16],[57,52,21],[53,51,33],
  [52,53,12],[42,48,16],[48,48,11],[42,44,20],[46,44,19]])ruin(x,y,h);
 // A stranded catboat, mast sheared off at the spreader.
 const hullX=px(13),hullY=py(53);
 for(const a of [12,13,14])block(a,53);
 for(let i=0;i<7;i++){
  const y=hullY-12+i*3;
  r(hullX-25+i*2,y,51-i*4,4,ink);r(hullX-24+i*2,y,48-i*4,2,i?bronze:gold)
 }
 line(hullX,hullY-12,hullX-10,hullY-44,ink,5);line(hullX+1,hullY-12,hullX-9,hullY-44,ochre,2);
 line(hullX-11,hullY-38,hullX+13,hullY-41,ink,3);
 for(let i=0;i<22;i++)r(hullX-7+i,hullY-37-i/8,1,13+Math.round(Math.sin(i*.91)*3), i%8<3?blush:cream);
 if(!low){
  oval(hullX,hullY,38,11,'#3278a9b0');
  r(hullX-24,hullY,32,1,mint);r(hullX-7,hullY+3,29,1,ice)
 }
 // The high tide road is a broken line of glimmering submerged stones.
 for(const [a,b] of [[44,14],[44,18],[44,22],[60,16],[60,20],[44,43],[16,49]]){
  for(const s of [-1,1])post(px(a)+29*s,py(b),low?18:9,low);
  const v=px(b);
  gem(px(a),v,7,low?blue:teal,low?lapis:teal);gem(px(a),v,4,low?gold:aqua,low?cream:ice)
 }
 rand=prng(914086);
 // Curved quartz fans. Crystals are lit from within at the tip.
 function quartz(x,y,length,color=0){
  const [shade,base,edge]=[[lapis,aqua,pearl],[amethyst,'#ba85ff','#ffd8fb'],['#70387e','#fe77a8','#ffe7bc']][color];
  oval(x,y,14,4,'#0e174e80');
  for(const k of [-2,2,-1,1,0]){
   const l=Math.floor(length*(1-Math.abs(k)*.21)),tip=x+k*l*.57;
   for(let j=0;j<l;j++){
    const u=x+k*2+(tip-x)*j/l,v=y-j,d=Math.min(4,Math.floor((l-j)/2));
    r(u-d-1,v,d*2+3,1,ink);r(u-d,v,2*d+1,1,shade);r(u-d,v,d+1,1,base);
    if(j>l*.64)r(u-d,v,d+1,1,edge);else r(u-d,v,1,1,edge)
   }
   gem(tip,y-l,2,base,edge)
  }
  for(let j=0;j<6;j++)oval(x+n(20)-10,y+n(4)-1,4,2,n(2)?teal:lapis);
  lights.push([x,y-length,1])
 }
 function blossom(x,y,hue){
  oval(x,y,17,5,'#0913417d');
  line(x,y,x+2,y-18,ink,5);line(x,y-7,x-8,y-16,amethyst,4);r(x+1,y-12,2,13,ochre);
  const [shade,base,edge]=[[amethyst,plum,blush],[midnight,teal,'#64e3ce'],['#2f296a','#7060c9','#c3a0ff']][hue];
  for(const [i,j,d] of [[0,-21,17],[10,-18,10],[-11,-18,10],[-5,-26,12],[5,-26,11],[1,-32,9]]){
   oval(x+i,y+j,d,d-2,ink);oval(x+i,y+j-1,d-1,d-3,shade);oval(x+i-1,y+j-3,d-3,d-5,base);
   for(let q=0;q<7;q++){
    const v=x+i+n(d+1)-d*.5,u=y+j-n(d-5)-1;
    r(v,u,4,2,edge);r(v+1,u-1,2,1,n(3)?edge:pearl);r(v+2,u+2,2,1,shade)
   }
  }
  for(const j of [-1,1]){
   line(x+j*15,y-21,x+j*15,y-11,gold);
   gem(x+j*15,y-12,3,ochre,cream)
  }
 }
 for(const [a,b] of [[5,22],[8,26],[10,32],[5,31],[7,34],[10,17],[16,16],[22,15],[23,18],[20,25],[25,26],[21,35],
   [13,40],[21,42],[26,37],[28,37],[33,42],[35,24],[41,27],[47,28],[47,34],[54,32],[56,27],[63,29],[66,34],[61,36],[75,24],[70,26],[68,40],[75,41],[78,45]]){
  block(a,b);blossom(px(a),py(b),n(3))
 }
 for(const [a,b] of [[3,24],[9,29],[10,34],[8,18],[14,22],[23,13],[26,16],[18,22],[25,28],[25,31],[15,44],[23,46],
  [28,18],[29,25],[33,25],[33,36],[29,42],[38,31],[40,33],[44,39],[48,32],[48,27],[41,10],[47,10],[49,8],[39,8],
  [56,12],[64,12],[55,10],[61,8],[56,31],[60,29],[63,22],[69,20],[74,20],[74,28],[71,37],[61,42],[69,47],[77,43]]){
  block(a,b);quartz(px(a),py(b),15+n(15),n(3))
 }
 // Small outer reef heads taper away into the deep blue water.
 for(const [a,b] of [[3,15],[10,10],[17,8],[6,38],[9,36],[3,49],[24,54],[28,49],[31,57],[39,59],[52,60],[59,56],[62,51],[75,53],[80,48],
   [79,34],[76,31],[81,18],[72,12],[78,8],[67,5],[53,7],[51,17],[38,20],[35,12],[52,41],[54,39],[34,45],[21,51]]){
  const x=px(a),y=px(b),radius=12+n(8);
  for(const [d,col] of [[12,'#12639f'],[7,'#229ebe'],[3,'#5ce0d1'],[1,ice],[0,ink]])oval(x,y,radius+d,Math.floor((radius+d)*.61),col);
  oval(x,y-4,radius-1,Math.floor(radius*.60),lapis);oval(x,y-7,radius-3,Math.floor(radius*.42),teal);
  quartz(x,y-5,15+n(22),n(3))
 }
 // Drop stairs meet the sandbars when the flood recedes.
 for(const [a,b] of [[44,13.25],[60,17],[44,40.6],[16,46.4]]){
  const x=px(a),y=px(b);
  for(let j=0;j<7;j++){
   const half=15+j,v=y+j*4-6;
   box(x-half,v,half*2+1,4,!low&&j>2?teal:blue,!low&&j>2?aqua:ice);
   r(x-half+1,v,half*2-2,1,!low&&j>2?mint:pearl);
   for(const s of [-1,1])r(x+half*s-1,v,3,2,gold)
  }
 }
 // Amber signal lamps, rope cages and lobster pots along the quay.
 for(const a of [4,8,11]){
  for(const b of [42,45]){
   const u=px(a),v=b*16;
   post(u,v,17,true)
  }
 }
 for(const [a,b] of [[14,44],[6,42],[39,36],[39,38],[11,44],[5,44],[15,39]]){
  block(a,b);
  const x=px(a)-6,y=py(b)-12;
  box(x,y,14,13,bronze,ochre);r(x+2,y+1,2,11,gold);r(x+10,y+1,2,11,gold);
  for(let i=3;i<11;i+=3)r(x+1,y+i,11,1,ink);
  oval(x+6,y,7,3,ink);oval(x+6,y,5,2,ochre);
  r(x+4,y-1,6,2,cream)
 }
 // The moon road is paved with crescents and brass compass roses.
 for(const [x,y] of [[10,43],[12,24],[18,36],[23,21],[29,30],[60,24],[65,36],[64,41],[72,24]])medallion(px(x),px(y),17,amethyst);
 // Glass-lantern streetlights lead the way from the harbour to the village.
 for(const [i,j] of [[16,38],[20,38],[10,31],[16,31],[20,31],[26,31],[10,21],[17,19],[21,19],[71,25],[73,25]]){
  const x=px(i),y=py(j);
  block(i,j);
  oval(x,y,6,3,'#11174260');
  box(x-2,y-26,5,24,lapis,gold);box(x-5,y-5,11,5,blue);
  gem(x,y-28,9,ink,ink);gem(x,y-28,7,ochre,gold);
  gem(x,y-28,5,cream,pearl);shine(x,y-28,21,true);lights.push([x,y-28,0])
 }
 for(const [x,y] of [[31,21],[60,31],[31,39],[67,44]]){
  const size=x===31&&y===21?61:y===31?46:40;
  medallion(px(x),px(y),size,y===21||y===31?midnight:teal,true);
  const z=Math.round(size/16);
  for(const s of [-1,1]){
   column(x+s*z,y-1,z*5+11);
   column(x+s*(z-1),y+2,11)
  }
 }
 // The arena's brass orrery carries the lunar phases overhead.
 for(const s of [-1,1])line(px(31)+s*64,py(20)-27,px(31)+s*44,py(18)-13,cream,2);
 for(let i=-5;i<=5;i++){
  const x=px(31)+i*9,y=py(18)-26+Math.round(i*i*.42);
  line(x,y,x,y+8,ochre,2);
  if(i%2){
   oval(x,y+9,5,5,ink);oval(x,y+9,4,4,gold);oval(x+(i<0?-2:2),y+8,3,3,amethyst)
  }else gem(x,y+6,3,teal,pearl);
  if(i<5)line(x,y,x+9,py(18)-26+Math.round((i+1)**2*.42),gold,2)
 }
 // Pillared entrance, decorative rills and twin falls.
 function cascade(a,b,size){
  const x=px(a),y=px(b);
  box(x-size-4,y-5,2*size+9,13,lapis);
  for(const s of [-1,1])post(x+(size+6)*s,y+6,12);
  box(x-size-1,y-2,size*2+3,9,ink,gold);
  for(const [d,col] of [[8,teal],[5,aqua],[3,mint],[1,pearl]])oval(x,y+31,size+d,d,col);
  r(x-size,y,size*2+1,30,aqua);
  for(let i=-size;i<=size;i++)r(x+i,y,1,29,[ice,teal,'#07a6ca',mint,pearl][n(5)]);
  r(x-size-1,y,2*size+3,2,pearl);
  falls.push([x,y,size]);block(Math.round(a),Math.round(b))
 }
 for(const [x,y,s] of [[40,31.6,9],[48.2,31.9,9],[10,34.1,9],[62.6,37.1,8],[73.6,48.6,10],[34,40.8,10],[22.8,47.45,9]])cascade(x,y,s);
 function roof(x,y,a,b,hue){
  const [shade,mid,big,lit]=[
   ['#792954','#b63560','#e8506a','#ff9a8a'],
   ['#193668','#206f9c','#1fa9b2','#6ffff3'],
   ['#5b337e','#8f4ea8','#af6dcf','#ffc0d8']
  ][hue];
  for(let j=0;j<b;j++){
   const dx=j-b*.5,half=Math.round(a*Math.sqrt(1-(j-b)**2/(b+1)**2)),u=x-half;
   r(u-2,y+j,half*2+5,1,ink);r(u-1,y+j,half*2+3,1,lit);
   r(u+2,y+j,half*2-4,1,Math.abs(dx)<b*.4?big:mid);
   for(let k=-4;k<=4;k++){
    const X=x+Math.round(half*k/5);
    r(X,y+j,2,1,shade);r(X+2,y+j,1,1,lit)
   }
   if(j%6===4)r(u,y+j,half*2+1,1,shade)
  }
  box(x-a-3,y+b,a*2+7,6,bronze,gold);r(x-a-2,y+b+2,a*2+5,1,cream);
  box(x-6,y-2,13,5,ochre,cream);gem(x,y-8,6,ink,ink);gem(x,y-8,4,teal,mint)
 }
 function arch(x,y,b,h,face,trim){
  r(x-b-1,y-h,2*b+3,h+1,ink);r(x-b,y-h,2*b+1,h,face);
  for(let i=-b-1;i<0;i++){
   const d=Math.round(Math.sqrt((b+1)**2-i*i));
   r(x-d-1,y-h+i,d*2+3,1,ink);r(x-d,y-h+i,2*d+1,1,trim)
  }
 }
 function hall(a,b,kind){
  const x=px(a),y=py(b)-9,z=kind==='lab'?45:kind==='cottage'?31:37;
  block(a-2,b-4,5,4);oval(x,y-1,z+6,9,'#14143670');
  box(x-z,y-38,z*2+1,39,slate);
  r(x-z+2,y-31,z*2-5,22,ice);r(x-z,y-5,z*2+1,3,lapis);
  for(let s of [-1,1]){
   const X=x+s*(z-7),u=x+s*(z-16);
   post(X,y,31);arch(u,y-11,6,12,ochre,cream);
   r(u-5,y-19,11,6,cream);r(u-1,y-26,2,15,bronze);r(u-5,y-20,11,1,bronze);
   box(u-8,y-12,17,4,lapis);shine(u,y-20,14,true)
  }
  arch(x,y,11,16,midnight,ink);
  arch(x,y,8,14,'#234269',lapis);
  r(x-6,y-15,13,14,ink);
  for(const s of [-1,1]){box(x-2+s*10,y-17,5,18,blue);r(x+s*8,y-18,1,15,gold)}
  for(let j=0;j<3;j++)box(x-14-j*2,y+j*3,29+j*4,3,blue,ice);
  if(kind==='lab'){
   for(const s of [-1,1])roof(x+s*29,y-52,16,16,1);
   roof(x,y-71,27,35,1);
   oval(x,y-55,15,15,ink);oval(x,y-55,13,13,gold);oval(x,y-55,11,11,midnight);
   oval(x-2,y-55,8,8,pearl);oval(x+1,y-58,7,7,midnight);star(x+3,y-55,2);
   line(x+11,y-64,x+25,y-82,ink,7);line(x+12,y-64,x+26,y-82,gold,4);
   gem(x+29,y-81,8,ink,ink);gem(x+29,y-81,6,teal,ice);
   box(x-15,y-35,31,7,midnight,mint);r(x-12,y-33,24,2,aqua)
  }else if(kind==='cottage'){
   box(x-20,y-63,9,20,bronze,cream);
   for(let i=0;i<29;i++){
    const half=i+8;
    r(x-half,y-60+i,half*2+1,1,ink);r(x-half+3,y-60+i,half*2-5,1,i%5?plum:amethyst);
    r(x-half+1,y-60+i,2,1,cream);r(x+half-2,y-60+i,2,1,gold)
   }
   oval(x,y-41,10,10,ink);oval(x,y-41,8,8,cream);
   r(x-1,y-49,2,17,bronze);r(x-8,y-42,17,2,bronze)
  }else{
   roof(x,y-62,z+1,24,kind==='heal'?0:1);
   if(kind==='shop')for(let i=-4;i<=4;i++){
    const u=x+i*8;
    box(u-4,y-34,8,9,i%2?plum:ochre,i%2?blush:cream);
    oval(u,y-25,4,3,ink);oval(u,y-26,4,3,i%2?blush:cream)
   }
   oval(x,y-43,15,15,ink);oval(x,y-43,14,14,gold);oval(x,y-43,12,12,midnight);
   if(kind==='heal'){
    r(x-4,y-53,9,21,pearl);r(x-10,y-47,21,9,pearl);r(x-3,y-52,7,19,'#ff4c69');r(x-9,y-46,19,7,'#ff4c69')
   }else{
    oval(x,y-47,5,6,gold);oval(x,y-47,3,4,midnight);
    box(x-7,y-47,15,11,ochre,cream);gem(x,y-42,4,teal,mint)
   }
  }
 }
 block(21,25,2);hall(13,30,'heal');hall(23,30,'shop');hall(7,20,'cottage');hall(19,17,'lab');
 function gate(){
  const x=px(44),y=py(9)-7;
  block(41,4,7,5);
  for(let j=0;j<5;j++)box(x-40+2*j,y-3*j,81-4*j,4,blue);
  for(const [b,col] of [[39,ink],[37,blue],[35,ice],[30,amethyst],[28,lapis],[25,cream],[23,bronze],[22,ink],[19,midnight],[15,low?teal:amethyst]]){
   arch(x,y-13,b,25,col,col)
  }
  for(let j=0;j<15;j++){
   const angle=(j-7)*Math.PI/14;
   const u=x+Math.sin(angle)*32,v=y-38-Math.cos(angle)*32;
   gem(u,v,4,midnight,lapis);gem(u,v,2,teal,pearl)
  }
  for(const s of [-1,1]){
   post(x+s*33,y-3,42);post(x+s*49,y-1,28,true);
   gem(x+s*33,y-51,12,ink,ink);gem(x+s*33,y-51,10,teal,aqua);gem(x+s*33,y-54,5,mint);
   shine(x+s*33,y-53,18)
  }
  for(let j=0;j<26;j++)r(x-13+n(25),y-48+n(30),n(3)+1,1,n(2)?ice:mint);
  oval(x,y-74,18,18,ink);oval(x,y-74,16,16,gold);oval(x,y-74,14,14,midnight);
  oval(x-2,y-74,11,11,cream);oval(x+2,y-77,10,10,midnight);star(x+4,y-73,3);
  shine(x,y-74,31,true);gem(x,y-39,10,ink,ink);gem(x,y-39,8,low?aqua:plum,pearl);
  shine(x,y-39,31);lights.push([x,y-39,1])
 }
 gate();
 const caveX=px(60),caveY=py(12)-8;
 block(57,9,7,3);
 for(const [u,v,radius] of [[-30,-25,30],[0,-45,34],[34,-35,23],[-41,-13,18],[27,-10,17]]){
  for(const [d,col] of [[0,ink],[2,lapis],[5,amethyst],[9,midnight]])oval(caveX+u,caveY+v,radius-d,radius-d,col)
 }
 for(const s of [-1,1]){
  quartz(caveX+s*33,caveY-33,36,s===1?0:1);
  quartz(caveX+s*48,caveY-2,27,1)
 }
 for(const [a,shade] of [[27,lapis],[24,blue],[22,ice],[20,ink],[16,midnight],[12,ink]])arch(caveX,caveY,a,13,shade,shade);
 quartz(caveX,caveY-43,24,0);shine(caveX,caveY-23,26);
 for(let i=0;i<5;i++)gem(caveX-13+i*6,caveY-n(3),2,teal,ice);
 // Tide sluice. The bronze wheel tilts with the tide.
 const x=px(44),y=py(30)-6;
 medallion(x,y,39,midnight);block(43,28,3,2);
 for(const s of [-1,1]){
  box(x+s*18-4,y-32,9,24,lapis);gem(x+s*18,y-35,7,teal,mint);
  box(x+s*18-2,y-26,5,16,midnight);r(x+s*18-1,y-(low?15:25),3,low?4:14,aqua)
 }
 box(x-14,y-12,29,9,amethyst);box(x-11,y-22,23,12,teal);
 oval(x,y-32,17,17,ink);oval(x,y-32,15,15,gold);oval(x,y-32,12,12,teal);
 for(let j=0;j<8;j++){
  const a=(j+.5)*Math.PI/4;
  line(x,y-32,x+17*Math.cos(a),y-32+17*Math.sin(a),cream,2)
 }
 gem(x,y-32,9,ink,ink);gem(x,y-32,6,lapis,ice);
 line(x-1,y-33,x-1+(low?11:-11),y-48,ink,3);gem(x+(low?11:-11),y-48,6,low?mint:gold,pearl);
 shine(x,y-32,21);
 return {W,H,cv,blocked,foam,lights,falls,decor:[],surf:[]}
}

// Live highlights are restricted to the visible part of the cached chart.
// Boats, lanterns and foam share the game clock, including reduced motion.
function paintMoonReef(c,t){
 const r=pencil(c),visible=(x,y,pad=24)=>x>cameraX-pad&&y>cameraY-pad&&x<cameraX+surface.width+pad&&y<cameraY+surface.height+pad;
 const white='#f0fff6',mist='#9fffee',gold='#ffca73',ink='#18183c',dark='#493361';
 for(const [x,y,k] of world.foam){
  if(!visible(x,y,12))continue;
  const f=Math.sin(k+t/725);
  if(f>.2){
   const u=x+f*3;r(u,y,3+k%5,1,'#78f3f7a6');
   if(f>.95){r(u+1,y-1,3,1,white);r(u+2,y-3,1,5,mist)}
  }
 }
 for(const [x,y,s] of world.falls){
  if(!visible(x,y,45))continue;
  for(let i=-s;i<=s;i+=2){
   const v=(t/(24+(i+s)%5)+i*i*2)%26;
   r(x+i,y+v,1,6,white);
   r(x+i,y+27-2*Math.cos(t/140+i),2,3,mist)
  }
  for(let i=0;i<13;i++){
   const u=(t/780+i*.36)%1;
   r(x+Math.sin(i*13)*u*(s+7),y+32-Math.sin(u*Math.PI)*7,2,2,white)
  }
  r(x-s-3,y+32,s*2+7,1,white)
 }
 for(const [x,y,k] of world.lights){
  if(!visible(x,y))continue;
  const f=.5+.5*Math.sin(x+y+t/742);
  if(k){
   const v=y-13*f;
   r(x-2,v,5,1,mist);r(x,v-2,1,5,white);
   if(f>.7)r(x+6,v-5,1,2,white)
  }else if(f>.45){
   r(x-4,y-2,9,5,'#fff4a843');r(x-6,y,13,1,'#fff4a8dd');r(x,y-7,1,14,white)
  }
 }
 // The pearl gate pulses with the same colour as the open sluice.
 if(visible(px(44),py(9),114)){
  for(let j=0;j<30;j++){
   const a=j*Math.PI/15+t/3200;
   const u=px(44)+Math.cos(a)*55,v=py(9)-46+Math.sin(a)*53;
   r(u,v,2,2,progress.low?mist:'#ffbde3');
   if(j%5===0){r(u+1,v-2,1,6,white);r(u-2,v,6,1,white)}
  }
 }
 if(!progress.low){
  // Passing dhows with raised triangular sails and a curling white wake.
  for(const [mx,my,A,B,k] of [[7,49,1.9,.6,0],[25,57,3,.6,3],[28,53,1.5,1,4],[54,44,3.4,.9,1],[32,12.8,1.5,1.3,6],[52,21,.9,1.4,8],[68,14.3,1.7,1,5],[75.6,35.6,1.7,1,2],[69,56,5,1.4,4]]){
   const a=t/(5100+231*k)+k*7,x=px(mx+A*Math.sin(a)),y=py(my+B*Math.sin(a*.65)+.1*Math.sin(t/436+k));
   if(!visible(x,y,62))continue;
   const dir=Math.cos(a)<0?-1:1;
   const q=(u,v,b,h,col)=>r(x+(dir<0?1-u-b:u),y+v,b,h,col);
   for(let j=0;j<14;j++){
    const d=(t/31+j*3.5)%42;
    q(9-d,5+Math.sin(j*7)*(3+d*.11),3,1,d>26?'#5cdae899':mist)
   }
   q(-14,1,28,5,'#05163877');q(-20,0,37,2,mist);
   q(-2,-35,3,30,ink);q(-1,-34,1,29,gold);
   const color=['#ff8d82','#48e0d3','#b991ff'][k%3];
   for(let j=0;j<10;j++)q(-11+j,-34,1,Math.round(j*.5),color);
   for(let j=0;j<23;j++){
    const w=Math.ceil((j+1)*.55),u=Math.round(Math.sin(j*Math.PI/23)*3);
    q(-3-w-u,j-31,w+2,1,ink);q(-2-w-u,j-31,w,1,j%12<3?color:white);
    if(j>4)q(1,j-31,w-1,1,j%12<4?color:'#ffeac8')
   }
   q(-18,-7,37,3,ink);q(-15,-4,32,5,ink);q(-12,1,25,2,ink);
   q(-16,-6,33,2,gold);q(-14,-4,28,2,dark);q(-11,-2,23,2,'#b87075');
   q(-14,-9,3,4,gold);q(-13,-8,1,2,white);q(12,-4,4,1,white)
  }
 }
}

// The tipped tail counterbalances the saw when the jaws snap shut. Assemble
// each pose once on an integer grid so the tiny armour edges stay sharp.
const drawReefrazor=(()=>{
 const poses=[];
 function stamp(phase){
  const sprite=tileCanvas(60,48),c=sprite.getContext('2d'),r=pencil(c);
  c.translate(3,5);
  const ink='#09102c',navy='#102864',blue='#1553b4',cyan='#20bcd2',surf='#65ffed';
  const steel='#555778',tin='#979ebd',silver='#cfd8ec',glint='#faffff',sand='#edba84',bone='#fff5cf';
  // Spans are snapped to the pixel centre and the edge is a one-pixel line.
  function line(a,b,x,y,col){
   const len=Math.max(1,Math.abs(x-a),Math.abs(y-b));
   for(let j=0;j<=len;j++)r(a+(x-a)*j/len,b+(y-b)*j/len,1,1,col)
  }
  function plate(col,...points){
   const spans=[];
   for(let j=0;j<points.length;j+=2){
    const a=points[j],b=points[j+1],x=points[(j+2)%points.length],y=points[(j+3)%points.length];
    const len=Math.max(1,Math.abs(a-x),Math.abs(b-y));
    for(let i=0;i<=len;i++){
     const u=Math.round(a+(x-a)*i/len),v=Math.round(b+(y-b)*i/len);
     if(!spans[v])spans[v]=[u,u];
     else{spans[v][0]=Math.min(u,spans[v][0]);spans[v][1]=Math.max(u,spans[v][1])}
    }
   }
   for(let i=0;i<spans.length;i++)if(spans[i])r(spans[i][0],i,1+spans[i][1]-spans[i][0],1,col);
   for(let j=0;j<points.length;j+=2)line(points[j],points[j+1],points[(j+2)%points.length],points[(j+3)%points.length],ink)
  }
  const turn=phase*Math.PI/12,rise=Math.round(Math.sin(turn)),sweep=Math.round(2.5*Math.sin(turn+.67));
  const jaw=phase<4?0:phase<8?1:phase<13?2:phase<21?3:phase===21?2:0;
  // Far limbs and splayed claws.
  plate(navy,18,24,23,26,19,33,15,35,10,35,15,31);
  plate(navy,27,27,32,28,29,34,24,34);
  line(16,31,19,28,cyan);line(17,31,20,28,surf);
  plate(tin,13,33,17,29,16,33);r(15,31,1,1,glint);
  function paw(x,y,w){
   plate(blue,x+2,y-1,x+w-2,y-1,x+w+1,y+2,x,y+2);
   for(const v of [x,x+Math.round(w/2),x+w]){
    const a=v===x?-1:v===x+w?1:0;
    plate(tin,v-1,y+3,v,y+1,v+1,y+2,v+a,y+4);
    r(v,y+2,1,2,glint);r(v-a,y+3,1,1,tin)
   }
  }
  paw(11,33,6);paw(25,31,5);
  // Tail segments turn successively from the hip into the double blade.
  const bend=Math.round(sweep/2);
  plate(blue,37,20,46+bend,18,50+bend,20,47,25,39,27);
  line(41,25,48,22,cyan);line(42,25,46,24,surf);
  c.save();c.translate(bend,0);
  plate(tin,45,12,49,13,51,18,49,22,47,19,44,19,47,16);
  line(47,13,50,16,glint);line(47,16,50,18,steel);
  plate(steel,44,18,48,18,50,21,47,25,46,21,43,20);
  line(45,19,48,19,silver);r(48,21,1,1,glint);
  c.restore();c.save();c.translate(sweep,rise);
  plate(blue,37,13,39,10,43,9,46,4,51,0,49,6,48,9,50,13,52,15,47,14,44,12,40,12);
  line(42,10,49,3,blue);line(46,9,50,2,surf);line(47,8,49,4,cyan);line(45,10,50,14,cyan);
  line(46,8,45,10,blue);line(43,10,47,10,blue);
  plate(silver,40,11,42,9,46,8,45,11);line(42,10,45,9,glint);
  line(45,12,47-bend,15-rise,silver);line(46,12,48-bend,15-rise,tin);c.restore();
  // Braced hind foot and curved greave.
  plate(navy,38,22,44,22,46,28,50,33,48,35,44,35,42,30,37,28);
  line(40,27,44,29,blue);line(40,26,43,27,cyan);
  plate(tin,44,29,47,30,49,33,46,32);line(45,30,47,31,glint);
  paw(45,32,6);
  c.save();c.translate(0,rise);
  // Dorsal sail, striped flank and plated belly.
  plate(blue,22,17,26,11,31,7,37,5,34,11,33,15,30,18);
  line(27,11,34,7,cyan);line(30,12,35,7,surf);line(31,12,34,9,cyan);line(32,11,32,14,cyan);
  plate(blue,15,22,20,16,28,13,38,16,44,21,43,26,38,27,31,30,23,29,18,26);
  plate(sand,18,23,25,24,31,28,38,25,34,29,29,31,24,29);
  line(20,24,26,28,bone);line(23,26,26,27,bone);line(26,27,28,25,steel);
  for(const i of [23,34,39]){
   line(i,19,i+2,23,cyan);line(i+1,19,i+3,23,surf);line(i+1,23,i+4,25,cyan)
  }
  // Backward spines, overlapping silver scales and shoulder rivets.
  for(const [x,y] of [[37,18],[34,15],[30,13],[24,13]]){
   plate(tin,x-3,y+1,x+4,y-2,x+3,y+2);
   line(x,y,x+2,y-1,glint);
   plate(steel,x-4,y+2,x-1,y,x+3,y+1,x+5,y+4,x+3,y+8,x,y+5,x-4,y+4);
   line(x-3,y+2,x,y+1,glint);line(x,y+1,x+3,y+2,silver);
   line(x-2,y+3,x+2,y+4,tin);line(x,y+2,x+3,y+3,silver);r(x+3,y+5,1,1,glint);
   line(x-1,y+2,x+3,y+3,tin);line(x+2,y+5,x+3,y+4,silver);r(x+3,y+4,1,1,glint)
  }
  plate(tin,40,22,42,21,46,23,45,27,41,25);line(41,22,45,23,glint);r(44,24,1,1,steel);
  // Bill and skull are rigid, the lower jaw opens around the cheek hinge.
  plate('#91143f',14,24,21,21,19,25,14,26+jaw);line(15,25+jaw,18,24,'#ff7590');
  line(13,28+jaw,21,24,ink);line(13,27+jaw,20,24,bone);r(14,26+jaw,1,1,glint);
  plate(blue,12,23,17,18,22,17,26,19,23,22,20,25,18,23,15,24);
  line(20,22,23,20,surf);line(20,23,23,21,cyan);
  plate(steel,11,22,15,19,17,17,19,17,23,13,22,17,24,19,19,20,15,23);
  line(14,21,21,16,glint);line(17,20,21,17,silver);r(21,18,1,1,glint);
  line(14,23,19,21,ink);r(16,22,4,2,ink);r(17,22,2,1,'#ffbc27');r(18,21,1,1,glint);
  plate(tin,0,25,5,23,12,22,15,23,14,25,2,26);line(2,25,13,23,glint);
  for(let j=0;j<5;j++){
   const a=2+3*j,b=24-Math.floor(j/2);
   line(a-1,b,a+1,b-3,ink);line(a+1,b-3,a+1,b-1,ink);r(a,b-1,1,1,glint);
   line(a-1,b+2,a+1,b+4,ink);line(a+1,b+4,a+1,b+2,ink);r(a,b+2,1,1,silver);r(a,b,1,1,glint)
  }
  line(1,25,13,23,glint);line(3,25,13,24,tin);
  r(16,22,3,2,'#ffae20');r(17,22,1,1,bone);r(18,22,1,1,ink);
  if(jaw>0){
   line(15,25+jaw,20,24,'#db345c');line(15,26+jaw,20,25,bone);
   r(16,24,1,2,glint);r(18,24,1,1,glint)
  }
  c.restore();
  plate(blue,29,22+rise,34,24+rise,36,30,35,35,31,35,30,28,27,27);
  line(31,26+rise,32,31,surf);line(32,26+rise,33,30,cyan);
  plate(tin,26,27+rise,27,22+rise,30,19+rise,31,21+rise,35,22+rise,35,25+rise,31,23+rise,28,28+rise);
  line(27,26+rise,29,21+rise,glint);line(31,22+rise,34,23+rise,glint);
  plate(steel,29,32,32,29,37,27,36,31,38,35,33,34,30,35);
  line(30,32,35,29,glint);line(31,32,36,30,silver);r(35,32,1,1,glint);
  paw(30,34,8);
  return sprite
 }
 return function drawReefrazor(c,x,y,t){
  const phase=Math.floor(t/108)%24;
  c.drawImage(poses[phase]||(poses[phase]=stamp(phase)),Math.round(x)-29,Math.round(y)-43)
 }
})();
