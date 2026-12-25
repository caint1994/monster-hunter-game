'use strict';
// Brinebell is built on three limestone terraces. Each retaining wall and
// walkway is cut from the same shoreline used for the walking grid.
function buildBrineCove(){
 const W=78,H=56,w=16*W,h=16*H,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const blocked=new Set(),rand=prng(89305),pick=n=>Math.floor(n*rand());
 const ink='#35304c',ochre='#b4653b',oak='#89413e',cream='#fff1c4',gold='#ffbd43',pink='#fa614d',jade='#24afa6';
 const block=(x,y,a=1,b=1)=>{for(let i=x;i<x+a;i++)for(let j=y;j<y+b;j++)blocked.add(i+','+j)};
 function stroke(x,y,a,b,col,line=ink){
  r(x-1,y,a+2,b,line);r(x,y-1,a,b+2,line);r(x,y,a,b,col)
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const L=Math.round(a*Math.sqrt(1-(j/b)**2));r(x-L,y+j,2*L+1,1,col)
  }
 }
 const bed=new Int16Array(w*h).fill(-128),walk=new Int16Array(w*h).fill(-128);
 // Rounded limestone headlands and paths. Coordinates include both end tiles.
 function slab(grid,a,b,u,v,s=16){
  const x=a*16+s,y=b*16+s,X=(u+1)*16-s,Y=(v+1)*16-s,pad=grid===bed?90:6;
  for(let j=Math.max(0,y-s-pad);j<Math.min(h,Y+s+pad);j++){
   const dy=Math.max(y-j,j-Y);
   for(let i=Math.max(0,x-s-pad);i<Math.min(w,X+s+pad);i++){
    const dx=Math.max(x-i,i-X),A=Math.max(dx,0),B=Math.max(dy,0),k=j*w+i;
    const d=s-Math.sqrt(A*A+B*B)-Math.min(Math.max(dx,dy),0);
    if(d>grid[k])grid[k]=d
   }
  }
 }
 for(const a of [
  [6,3,28,28,64],[8,15,28,36,51],[15,26,27,39,61],[31,2,44,36,48],
  [47,2,70,29,69],[48,9,66,37,51],[56,18,71,35,59],[59,26,65,40,44],
  [19,37,22,41,28],[36,33,47,37,32],[48,30,63,38,37],[47,7,57,27,32]
 ])slab(bed,...a);
 for(const a of [
  [5,23,53,25],[11,19,27,21],[13,17,15,25],[24,14,26,21],[20,11,21,23,12],[18,10,21,11,12],
  [8,15,10,24],[12,24,14,33],[13,32,25,34],[23,30,25,34],[18,25,19,34,10],[10,33,16,35],
  [20,33,21,40,10],[26,19,27,32,10],[26,32,33,34],
  [31,22,43,30,48],[35,26,39,37],[31,10,33,33],[42,11,44,36],[32,11,44,13],
  [37,35,51,37],[49,21,51,37],[50,18,52,23],[44,21,58,23],[56,13,58,29],
  [54,10,57,12],[58,12,64,14],[62,12,64,17],[67,15,68,31,14],
  [50,27,69,29],[62,24,64,28],[55,35,57,37],[61,34,63,39],[61,30,68,32]
 ])slab(walk,...a);
 const image=c.createImageData(w,h),pixels=new Uint32Array(image.data.buffer);
 const P=[
  '123967','114d87','116c9f','1189b0','18a8bf','27bec7','4bd2c9','8ef0db','e8fff5',
  '253854','486079','8c8690','c6b2a3','f8daae','fff3cf',
  '65ae58','8dcc60','99d463','a2d665','3b8e61',
  'd79471','eeb783','f6c48b','facf98','ffe2ad','ce8762','7b7865'
 ].map(s=>parseInt('ff'+s.slice(4)+s.slice(2,4)+s.slice(0,2),16));
 const wave=Float32Array.from({length:w},(_,i)=>Math.sin(i*.073)*3+Math.cos(i*.31));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const k=y*w+x,d=bed[k],a=walk[k],e=y<17?-128:bed[k-w*17],p=(x+(y&8))%16,q=y%8;
  let color;
  if(d<0&&e>=0){
   const g=bed[k-3*w];
   color=g>=0?9:e<=1?9:e<=3?10:q===0||p===0?10:q===1?12:11
  }else if(d<0){
   const z=Math.max(d,e-2)+wave[x]+.65*wave[y];
   color=z< -87?0:z< -68?1:z< -52?2:z< -34?3:z< -21?4:z< -13?5:z< -7?6:z< -3?7:8
  }else if(d<7){
   color=d<2?9:d===2?11:d===3?12:d===4?14:d===5&&p===1?11:13
  }else if(a>=-3){
   if(a<0)color=a===-1?25:26;
   else color=p===0||!q?20:q===1||p===1?24:21+((y>>3)+((x+(y&8))>>4)*5)%7%3
  }else color=d<10?19:d<13?15:16+((x>>3)+(y>>3)+(x>>2)*11)%5%3;
  pixels[k]=P[color]
 }
 c.putImageData(image,0,0);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(bed[px(y)*w+px(x)]<6||y<8)block(x,y);
 for(let i=0;i<16500;i++){
  const x=pick(w),y=pick(h),k=y*w+x;
  if(bed[k]<-8&&bed[k-w*17]<-3){
   r(x,y,4+pick(14),1+pick(2),i%2?'#73dfec45':'#0f458851');
   if(i%8===0){r(x+1,y-1,6,1,'#e2ffffa8');r(x+4,y-2,4,1,'#aeffff99')}
  }else if(bed[k]>14&&walk[k]<-6){
   r(x-1,y+1,4,1,'#639747');r(x+2,y-1,2,2,'#dded78');r(x-1,y-2,1,3,'#c4ec82')
  }
 }
 // The springs descend a wooded gorge at the upper edge of the cove.
 for(let x=0;x<w;x+=2){
  const edges=1-Math.max(0,Math.min(1,Math.max((110-x)/90,(x-1128)/85)));
  const base=Math.round((106+Math.sin(x/53)*6+5*Math.cos(x/26)+2*Math.sin(x/6))*edges);
  if(!base)continue;
  r(x,0,2,base+9,'#18425765');
  for(let i=0;i<base;i++){
   const band=(base-i)%39,a=(x+4*Math.floor(i/39))%28;
   const light=band<5?0:band<10?1:a<4?0:a<8?1:a>19||band<21?2:a<13?4:3;
   r(x,i,2,1,['#393753','#605472','#936b7b','#ca886e','#e4a478'][light])
  }
 }
 for(let j=0;j<3;j++)for(let x=20;x<w-20;x+=17+pick(12)){
  const y=17+j*28+pick(13);
  if((x<64||x>w-74)&&j>0)continue;
  leaves(c,x,y,14+pick(10),x*31+y,j===0?1:pick(3));
  if(j===2)for(let i=0;i<5;i++)flower(c,x-12+pick(26),y+pick(5),pick(3))
 }
 for(const x of [480,736])for(let j=0;j<129;j++){
  const a=Math.round(11+Math.sin(j/23)*1.3);
  r(x-a,j,2*a,1,'#0a78bb');r(x-a+3,j,2*a-6,1,'#42d5f4');r(x-a+5,j,6,1,'#abfbfc')
 }
 // Arched canal crossings. Deep arch and reflection appear below the parapet.
 function bridge(x,y,a=80){
  const left=x-a/2,right=x+a/2;
  for(let i=left;i<right;i++){
   const f=2*(i-x)/a,v=Math.round(10*f*f),u=Math.round(17*Math.sqrt(1-Math.min(1,f*f*1.6)));
   const b=y+24+v;
   r(i,b-3,1,25,'#18446483');r(i,b-3,1,23-u,ink);r(i,b-3,1,21-u,'#826574');
   r(i,b+5,1,14-u>0?14-u:0,'#ae8280');r(i,b+14-u,1,3,i%10?'#ffdfae':oak);
   r(i,b-58,1,58,'#634055');r(i,b-56,1,54,'#cf9474');
   for(let j=0;j<7;j++){
    const Y=b-51+j*7;
    r(i,Y,1,6,(i+(j%2)*8)%16===0?'#a97561':'#f3c290');r(i,Y,1,1,cream)
   }
   for(const j of [-61,-8]){
    r(i,b+j,1,8,ink);r(i,b+j+1,1,5,'#bc7c58');r(i,b+j+1,1,2,cream)
   }
  }
  for(let i=0;i<=4;i++){
   const X=left+i*a/4,Y=y+Math.round(10*((i-2)/2)**2);
   for(const j of [-37,16]){
    stroke(X-3,Y+j-7,6,12,'#cf9877');stroke(X-4,Y+j-9,8,4,'#ffda94');r(X-3,Y+j-9,5,2,cream)
   }
  }
  for(let j=(y-8)/16-1;j<=(y-8)/16+1;j++)for(let i=Math.round(left/16);i<Math.round(right/16);i++)blocked.delete(i+','+j)
 }
 bridge(480,px(11),64);bridge(480,px(24),96);bridge(480,px(33),96);
 for(const b of [12,22,29])bridge(736,px(b),96);
 // Plank jetties. A drifting centreline keeps the walkable grid aligned with the ramp.
 function deck(a,b,u,v,horizontal=false,lean=0){
  const x=a*16,y=b*16,L=16*(horizontal?u-a+1:v-b+1),B=16*(horizontal?v-b+1:u-a+1);
  c.save();c.translate(x,y);if(horizontal)c.transform(0,1,1,0,0,0);
  for(let i=0;i<L;i++){
   const dx=Math.round(lean*i/L),j=i%7;
   r(dx-2,i+7,B+8,1,'#0d325d72');r(dx-1,i,B+2,1,ink);
   r(dx,i,B,1,j===0?oak:j===1?'#ffc680':['#d6804a','#d58c57','#e09758'][Math.floor(i/7)%3]);
   if(j===4){r(dx+6,i,2,2,ink);r(dx+B-8,i,2,2,ink);r(dx+9+pick(B-24),i,pick(8)+3,1,'#81304b55')}
   for(const X of [dx,dx+B-4]){r(X,i,4,1,oak);r(X+1,i,2,1,'#ffbd69')}
  }
  c.restore();
  for(let i=8;i<L;i+=16){
   const offset=Math.round(lean*i/L/16);
   for(let j=0;j<B/16;j++){
    const u=a+(horizontal?(i-8)/16:offset+j),v=b+(horizontal?offset+j:(i-8)/16);
    blocked.delete(u+','+v)
   }
  }
  const n=Math.ceil(L/32);
  for(let i=0;i<=n;i++)for(const k of [0,B]){
   const A=4+Math.round((L-8)*i/n),D=k+Math.round(lean*i/n);
   const X=x+(horizontal?A:D),Y=y+(horizontal?D:A);
   stroke(X-4,Y-9,8,12,oak);r(X-3,Y-8,4,11,'#d59259');stroke(X-5,Y-11,10,4,'#e6aa69');
   r(X-4,Y-11,8,1,cream);r(X-4,Y-4,8,2,gold)
  }
 }
 deck(2,23,8,25,true);deck(26,36,31,38,true);deck(26,38,28,44,false,-32);
 deck(47,37,49,43);deck(45,42,51,44,true);
 deck(13,36,15,40,false,-28);deck(62,39,64,44,false,32);
 // Central sunburst. The smaller suns mirror the gold on the bell itself.
 const X=px(37),Y=py(27);
 for(const [d,col] of [[46,oak],[44,cream],[42,'#ad7761'],[39,'#33787f'],[36,'#65b6b0'],[33,'#34888d']])oval(X,Y,d,Math.round(d*.71),col);
 for(let i=0;i<16;i++)for(let j=0;j<15;j++){
  const a=i*Math.PI/8,v=14+j;
  r(X+Math.sin(a)*v,Y+Math.cos(a)*v*.72,3,2,i%2===0?gold:cream)
 }
 for(const [a,b,col] of [[15,11,oak],[13,10,gold],[10,8,'#ffe379'],[6,5,cream]])oval(X,Y,a,b,col);
 for(const s of [-1,1]){
  for(let j=0;j<107;j+=8){
   r(X+s*27-3,486+j,6,8,oak);r(X+s*27-2,486+j,4,7,cream);r(X+s*27-1,487+j,2,4,'#3f8f91')
  }
 }
 function strand(a,b,v){
  const x=px(a),y=py(v)-45,X=px(b);
  for(const [A,B] of [[x,a],[X,b]]){
   stroke(A-2,y-4,4,49,oak);r(A-2,y-3,2,44,'#e8ad69');stroke(A-3,y-7,6,5,gold);block(B,v)
  }
  const cord=k=>y+Math.round(Math.sin(Math.PI*k/(X-x))*11);
  for(let k=0;k<X-x;k++)r(x+k,cord(k),1,2,ink);
  for(let i=12,j=0;i<X-x-5;i+=15,j++){
   const u=x+i,z=cord(i),col=[pink,gold,jade][j%3];
   stroke(u-3,z+2,7,10,col);r(u-2,z+3,3,7,cream);r(u-2,z+13,5,2,ink);r(u,z+15,1,3,pink);
   for(const k of [4,8])r(u-3,z+k,7,1,oak)
  }
 }

 // Cypress spires and drifts of flowers.
 function cypress(a,b){
  const x=px(a),y=py(b),H=31+pick(14);
  oval(x,y,12,4,'#21442d66');block(a,b);
  stroke(x-3,y-10,6,11,oak);r(x-2,y-8,3,8,'#e89d5a');
  for(let j=0;j<H;j++){
   const R=Math.round(10*Math.sin(j/H*Math.PI)**.45*(.52+j/H*.59))+pick(2);
   const u=y-H-5+j;
   r(x-R-1,u,2*R+3,1,'#293d53');r(x-R,u,2*R+1,1,'#16605a');
   r(x-R,u,Math.round(R*1.23),1,j>H*.65?'#258063':'#3cab68');
   r(x-R+1,u,pick(4),1,j>H*.7?'#40af5f':'#9ddd60')
  }
 }
 for(const [a,b] of [[8,12],[10,19],[17,19],[9,30],[16,32],[21,33],[27,36],[33,16],[41,16],[33,21],[41,21],
  [34,32],[40,32],[31,35],[48,19],[54,19],[52,26],[59,24],[66,25],[65,35],[60,37],[52,35],[68,15],[69,33]])cypress(a,b);
 for(const [a,b] of [[7,15],[7,19],[12,10],[14,10],[16,10],[19,17],[22,15],[27,15],[9,22],[12,22],[17,22],
  [10,28],[9,32],[15,36],[17,36],[19,37],[22,36],[25,36],[21,30],[21,28],[25,26],[22,26],[32,15],[43,17],[43,19],
  [34,26],[40,26],[32,31],[42,31],[33,35],[41,35],[35,14],[39,14],[37,14],[48,11],[50,10],[53,11],[59,16],[64,16],[68,20],
  [70,26],[65,26],[61,26],[57,25],[53,25],[49,31],[52,32],[60,34],[66,34],[64,38],[68,34],[58,37],[53,37]]){
  leaves(c,px(a),py(b),10+pick(4),a*70+b,pick(3));block(a,b);
  for(let i=0;i<9;i++)flower(c,px(a)+pick(24)-12,py(b)-pick(7)+3,pick(3))
 }
 for(const [a,b] of [[7,22],[7,26],[16,22],[21,22],[28,22],[28,26],[28,31],[32,22],[41,22],[34,30],[40,30],[35,36],[39,35],[47,20],[47,27],[47,35],[51,20],[55,15],[58,22],[60,29],[14,35],[24,35],[18,31],[20,12],[27,16],[67,28],[59,38]]){
  lantern(c,px(a),py(b));block(a,b)
 }
 // Garden walks above the village and scored stone treads.
 function garden(a,b,n){
  const x=16*a,y=py(b);
  block(a,b,n,1);
  stroke(x,y-10,n*16,11,'#a76257','#574258');
  for(let i=0;i<n*16;i+=8){
   r(x+i,y-9,7,7,'#edb382');r(x+i,y-9,7,2,cream);
   oval(x+i+4,y-12,6,5,'#175455');oval(x+i+4,y-14,5,4,'#51ae5e');
   for(let j=0;j<3;j++)flower(c,x+i+pick(8),y-12-pick(6),pick(3))
  }
 }
 for(const [a,b,n] of [[9,9,5],[21,9,4],[34,9,7],[48,8,6],[59,10,4],[66,10,3],
  [41,33,2],[8,26,3],[18,16,2],[60,18,4],[61,33,3],[69,18,2]])garden(a,b,n);
 function steps(a,b,n){
  const x=a*16,y=b*16;
  for(let j=0;j<6;j++){
   const Y=y+4*j;
   stroke(x-1,Y,n*16+2,3,'#d59169','#985858');
   r(x,Y,n*16,1,'#fff8d9');r(x,Y+1,n*16,1,'#ffd796');
   for(let i=0;i<n;i++)r(x+16*i+4+j%2*8,Y,1,3,'#b67553')
  }
  for(const u of [x-4,x+n*16+1]){
   stroke(u,y,4,24,ochre);r(u+1,y,2,24,cream);
   for(const v of [y-2,y+19]){stroke(u-2,v,8,6,'#d08762');r(u-1,v,6,3,cream)}
  }
 }
 steps(13,21,3);steps(24,16,2);steps(36,33,3);steps(56,16,3);steps(49,31,2);steps(67,19,2);
 strand(8,13,22);strand(20,25,18);strand(48,54,21);strand(59,66,27);
 // Orange trees edging the hillside.
 for(const [a,b] of [[7,13],[9,11],[15,9],[22,11],[26,10],[42,9],[48,14],[54,13],[58,10],[66,12],[70,22],[16,27],[9,34],[52,27],[65,36]]){
  const x=px(a),y=py(b);block(a,b);leaves(c,x,y,15,a*123+b,1);
  for(let j=0;j<11;j++){
   const u=x+pick(24)-12,v=y-pick(13)-14;
   oval(u,v,3,3,'#a14c37');oval(u,v-1,2,2,'#ff8b29');r(u-1,v-3,2,2,'#ffec85')
  }
 }
 // Small canopied vendor carts.
 function cart(a,b,color){
  const x=px(a),y=py(b);block(a-1,b-1,3,2);
  oval(x,y+1,27,6,'#69454159');
  for(const s of [-1,1]){stroke(x+s*15,y-28,3,27,oak);oval(x+s*16,y-3,5,5,ink);oval(x+s*16,y-3,2,2,gold)}
  stroke(x-19,y-11,41,7,oak);r(x-18,y-10,39,4,'#e49752');
  for(let j=0;j<7;j++){
   const u=x-15+j*5;
   r(u,y-10,1,5,oak);
   oval(u,y-13,3,4,ink);oval(u,y-14,3,3,[gold,pink,'#abe45b'][j%3]);r(u-1,y-17,2,2,cream);
   for(let k=0;k<13;k++)r(u-3-Math.floor(k/2),y-36+k,6,1,j%2?cream:color);
   stroke(u-9,y-23,6,5,j%2?cream:color)
  }
 }
 cart(18,28,'#e84b4d');cart(23,23,'#268fad');cart(55,26,'#ffa527');cart(68,24,'#e74578');
 function cask(a,b){
  const x=px(a),y=py(b);block(a,b);
  oval(x+2,y,10,4,'#722d3b65');
  stroke(x-6,y-15,13,15,'#ad5437');
  for(let i=0;i<3;i++)r(x-5+4*i,y-14,3,14,i===0?'#ffc06b':'#d38343');
  for(const j of [4,12]){r(x-7,y-j,15,3,ink);r(x-5,y-j,8,1,'#97bfc1')}
  oval(x,y-15,7,4,ink);oval(x,y-16,6,3,'#fec876');r(x-4,y-16,9,1,oak)
 }
 for(const [a,b] of [[3,23],[8,25],[15,35],[18,35],[14,38],[24,37],[25,37],[27,42],[47,41],[45,43],
  [50,44],[51,44],[52,37],[53,37],[58,36],[63,42],[65,43],[48,25],[27,27],[55,18]])cask(a,b);
 // Bright skiffs and their oars in the side channels.
 for(const [x,y,col] of [[63,302,pink],[114,559,jade],[201,678,pink],[334,701,gold],[447,757,jade],[981,708,pink],[1148,559,gold],[1190,270,jade]]){
  oval(x,y+2,26,8,'#09254b77');
  for(let j=-10;j<=10;j++){
   const a=24-Math.floor(j*j*.19);
   r(x-a,y-8+j,2*a,1,ink);r(x-a+2,y-8+j,2*a-4,1,j<-8||j===5?cream:j>5?col:'#b86138')
  }
  for(const d of [-1,1]){
   stroke(x+10*d-2,y-15,4,9,gold);
   for(let k=-11;k<11;k++)r(x+k,y-11+d*k,2,2,cream);
   stroke(x+11,y-13+d*11,5,5,'#d38849')
  }
 }
 const u=px(5),v=py(23);
 block(5,23);stroke(u-1,v-21,3,20,oak);
 stroke(u-13,v-25,25,14,oak);r(u-11,v-24,21,2,gold);
 for(let j=0;j<6;j++)r(u-7+j,v-18-j,1,1+2*j,cream);
 r(u-2,v-19,10,3,cream);
 for(const b of coveDoors){
  const i=Math.floor((b.w-2)/32),j=Math.floor(b.h/16);
  block(b.x-i,b.y-j,2*i+1,j);
  oval(px(b.x)+4,b.y*16-2,b.w/2+4,9,'#79464b4a');
  brineFacade(c,b)
 }
 block(34,16,7,8);
 return {W,H,cv,blocked,decor:[],surf:[]}
}
function paintBrineHarbour(c,t,ring){
 const r=pencil(c),ink='#28304c',white='#fff9de',gold='#ffcb56';
 const visible=(x,y,pad=40)=>typeof cameraX==='undefined'||(
  x+pad>=cameraX&&x-pad<=cameraX+surface.width&&y+pad>=cameraY&&y-pad<=cameraY+surface.height);
 // Twin falls pour through the cliffs. The courses are animated at the same
 // world positions as the two static sluices at the heads of the canals.
 for(const x of [480,736]){
  if(!visible(x,63,92))continue;
  for(let i=-11;i<=11;i++){
   const u=x+i,v=((t/10+i*i*9+x)%34);
   for(let j=-1;j<4;j++){
    const a=Math.max(0,v+j*34),b=Math.min(125,v+j*34+5+(i*i%13));
    if(b>a)r(u,a,1,Math.ceil(b-a),i%3?'#a8f8ff':'#fff')
   }
  }
  for(let j=0;j<22;j++){
   const f=((t/560+j*.09)%1),u=x+(j*13%24)-12;
   r(u,124-38*f*(1-f),2,3,j%3?'#b8fbff':white);
   r(u,124+Math.sin(j+t/165)*4,3,5,white)
  }
  for(let i=0;i<3;i++)r(x-9+i*2,130+(i*11+t/120)%21,18-i*3,1,'#c1ffff')
 }
 // Rolling surface highlights, glints on the arches and shoals in the bay.
 for(const [x,y,d] of [[480,290,9],[480,475,9],[736,287,10],[736,416,9],[736,524,8],
  [94,483,38],[249,718,24],[387,750,41],[528,672,35],[657,793,58],
  [837,649,18],[951,689,22],[1154,618,41],[1181,372,26],[63,292,23]]){
  if(!visible(x,y,d+12))continue;
  for(let i=0;i<8;i++){
   const u=x+Math.sin(t/660+i*8)*d*.65,v=y+Math.cos(i*11)*d;
   r(u-2,v,4+i%5,1,'#b0fff3');r(u,v+2,3,1,'#57ede8');
   if((i*270+t)%3900<490)r(u+1,v-2,1,4,white)
  }
  if(d<18)continue;
  for(let i=0;i<5;i++){
   const a=t/1360+i*.5+y,u=x+Math.sin(a)*d*.75,v=y+Math.cos(a)*d*.61,s=Math.cos(a)>0?1:-1;
   r(u-4,v-2,9,4,'#0e4376');r(u-6*s,v-3,3,6,'#0e4376');
   r(u-3,v-1,7,2,i%2?'#ff994e':'#41bdd9');r(u+3*s,v-1,1,1,white)
  }
 }
 // Sol's two-masted packet and the smaller fishing craft arrive at staggered
 // intervals. Keep each hull well inside its berth as the tide carries it in.
 function ship(X,Y,s,col,delay){
  const f=Math.max(0,Math.min(1,(ring-delay)/(1-delay))),a=1-f;
  const x=Math.round(X+37*a+Math.sin(t/1120+X)),y=Math.round(Y+208*a+Math.sin(t/473+X)*2);
  if(!visible(x,y-33,106))return;
  c.save();c.translate(x,y);c.scale(s,s);
  for(let j=0;j<15;j++){
   const d=41-j*2+Math.round(Math.sin(t/283+j)*3);
   r(-d,j*2,d*2,2,'#0c274d66');r(-d+j*2,j*2+1,d-j,1,'#daa98462')
  }
  for(let j=0;j<23;j++){
   const p=33+j*3+Math.round((t/33)%3),v=Math.round(.26*(p-33));
   r(p-3,v,4+Math.floor((1-f)*2),1+Math.round(j/16),j%4?'#42c9ea85':'#aefcf7b5');
   if(j<8)r(-p+7,v-2,3,1,'#d1fffb')
  }
  const line=(x0,y0,x1,y1,k)=>{
   const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));
   for(let j=0;j<=n;j++)r(x0+(x1-x0)*j/n,y0+(y1-y0)*j/n,1,1,k)
  };
  for(const [u,v,p] of [[-11,-91,33],[21,-70,20]]){
   line(u,v+7,u-p-5,-30,ink);line(u,v+8,u+p,-21,'#854440');
   r(u-2,v,5,-v-12,ink);r(u-1,v+2,2,-v-18,'#e39756');
   r(u-3,v-2,7,5,ink);r(u-2,v-2,5,4,gold);
   for(let i=1;i<23;i++){
    const d=v+5+Math.sin(i*.36-t/226)*1.7;
    r(u+i,d,1,9,ink);r(u+i,d+1,1,7,col);r(u+i,d+2,1,2,white);
    if(i>16)r(u+i,d+4,i-16,1,'#156b9f')
   }
   const len=-v-43;
   for(let j=0;j<len;j++){
    const a=j/len,wide=Math.floor(p*Math.pow(a,.75)+Math.sin(a*Math.PI)*6);
    const z=v+15+j,shade=wide>7?3:0;
    r(u-wide-2,z,wide+2,1,ink);
    r(u-wide-1,z,wide,1,j>len-3||j===1?gold:a>.63&&a<.79?col:j<2?ink:white);
    if(shade)r(u-wide-1,z,3,1,a>.63&&a<.79?'#cf6451':'#ffc982')
   }
   r(u-p-4,-29,p+9,3,ink);r(u-p-3,-29,p+5,1,gold)
  }
  // A bell emblazoned on the forward sail, house colours on the smaller one.
  for(let j=0;j<11;j++){
   const d=j===0?1:j===1?2:j<7?4:j<9?5:7;
   r(-22-d,-54+j,2*d+1,1,ink);
   if(j>0&&j<10)r(-22-d+1,-54+j,2*d-1,1,j===8?'#f08939':gold)
  }
  r(-24,-43,5,2,'#b97737');
  r(12,-30,28,13,ink);r(13,-29,26,11,'#ae5b3c');r(10,-33,32,5,ink);r(11,-32,30,3,col);
  for(let j=0;j<3;j++){r(15+j*8,-27,7,7,ink);r(16+j*8,-26,5,5,gold);r(16+j*8,-26,2,3,white)}
  for(let i=-47;i<=42;i++){
   const k=(i+4)/44,up=Math.round(5*k*k),v=-18-up,a=Math.floor(20*Math.pow(Math.max(0,1-k*k),.42));
   r(i,v,1,a+1,ink);
   if(a>4)r(i,v+2,1,a-4,a>9?'#ba5638':'#814044');
   if(a>7){r(i,v+1,1,2,gold);r(i,v+4,1,3,col)}
   if(a>11)r(i,v+a-6,1,3,'#703449');
   if(a>16)r(i,v+7,1,1,white)
  }
  for(let i=-3;i<=3;i++){
   const u=9*i-4,v=-10-Math.round(i*i/4);
   r(u-3,v-1,6,6,ink);r(u-2,v,4,4,gold);r(u-2,v,2,2,white)
  }
  for(let j=0;j<12;j++){
   const X=j*6-34+Math.sin(j+t/331)*4,Y=-2-j%4;
   r(X,Y,4+j%3,1,'#aae9ee');r(X+3,Y+2,3,1,white)
  }
  c.restore()
 }
 ship(665,728,1,'#11b5ac',0);ship(537,743,.74,'#e9444c',.2);ship(875,751,.68,'#fc843f',.3);
 // Gulls wheel over the sea and the quieter streets between the rooftops.
 for(let i=0;i<8;i++){
  const x=(t/46+i*173)%1280-16,y=px([10,21,15,38,46,33,44,28][i])+Math.sin(i*5+t/970)*12;
  if(!visible(x,y,12))continue;
  for(let j=0;j<7;j++){
   const Y=y+Math.sin(i+t/174)*j*.76-j*(7-j)*.18;
   for(const u of [x-j,x+j]){r(u,Y,2,3,ink);r(u,Y-1,2,2,white)}
  }
  r(x+1,y,3,2,gold)
 }
}
