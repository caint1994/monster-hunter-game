
// ── reef-land.js ──
'use strict';
// Crescent Reef. The moon road has the same footprint at both tides.
function buildReef(low=false){
 const W=46,H=35,cv=tileCanvas(W*T,H*T),ctx=cv.getContext('2d'),r=pencil(ctx);
 const seed=prng(8576),n=k=>Math.floor(seed()*k),key=(x,y)=>x+','+y,blocked=new Set(),surf=[];
 const grid=Array.from({length:H},()=>new Uint8Array(W));
 const at=(x,y)=>grid[y]?.[x]||0;
 function terrace(a,b,x,y,id=1){for(let j=b;j<=y;j++)for(let i=a;i<=x;i++)grid[j][i]=id}
 // Raised sanctuary, landing, western ring, eastern ring and connecting walls.
 terrace(18,5,28,9);terrace(20,4,26,10);terrace(17,6,29,8);
 terrace(10,14,16,19);terrace(12,13,15,13);terrace(9,15,17,18);
 terrace(10,19,13,26);terrace(9,22,15,26);terrace(10,27,13,27);
 terrace(16,17,30,20);terrace(20,15,26,22);terrace(19,16,27,21);
 terrace(28,16,34,19);terrace(31,17,35,25);terrace(29,21,37,27);terrace(30,20,36,28);terrace(28,23,38,25);
 terrace(23,23,26,26);terrace(23,25,29,27);terrace(14,24,23,26);
 terrace(22,11,24,14,2);terrace(5,23,9,25,3);
 const ink='#1c2450',sea='#13648c',indigo='#4a578f',shadow='#344770',blue='#667bb0',ice='#bce6fc',white='#edfff7',teal='#4dece7',moss='#178d99',sun='#fbbe77',lemon='#fff3c3',slate='#99b8d9';
 const norm=(x,y)=>at(x,y)===1;
 // Offshore light falloff, sampled every four pixels.
 const A=W*4,B=H*4,d=new Uint16Array(A*B).fill(300);
 for(let y=0;y<B;y++)for(let x=0;x<A;x++)if(norm(x>>2,y>>2))d[x+y*A]=0;
 for(const s of [1,-1])for(let i=0;i<d.length;i++){
   const k=s===1?i:d.length-1-i;
   d[k]=Math.min(d[k],(d[k-s]??300)+4,(d[k-s*A]??300)+4,(d[k-s*(A+1)]??300)+6,(d[k-s*(A-1)]??300)+6)
 }
 const lagoon=['#a7fff4','#5ae6e9','#32c9d6','#23a7be','#1887ad','#19689e','#1a548b','#25447e','#22386d','#1b2d5a','#17254c'];
 const delta=Array.from({length:A},(_,x)=>2*Math.sin(x*.64)+Math.sin(x*1.81));
 for(let j=0;j<B;j++){
  let vy=Math.sin(j*.76)*1.6+Math.cos(j*2.73)*1.1;
  for(let i=0;i<A;i++){
   const k=d[i+j*A]+(delta[i]+vy)*(1+d[i+j*A]*.027),v=k<4?0:k<8?1:k<12?2:k<18?3:k<24?4:k<33?5:k<45?6:k<59?7:k<75?8:k<92?9:10;
   const x=i*4,y=j*4;
   r(x,y,4,4,lagoon[v]);
   if(v<6&&n(5)===1)r(x-2,y+1,6,1,lagoon[v+1]);
   if(n(11)===1)r(x,y+n(3),n(6)+2,1,lagoon[Math.max(v-1,0)])
  }
 }
 function oval(x,y,w,h,col){
  for(let j=-h;j<=h;j++){const sz=Math.round(w*Math.sqrt(1-(j/(h+.16))**2));r(x-sz,y+j,sz*2+1,1,col)}
 }
 function glow(x,y,s){
  for(let i=4;i>=1;i--)oval(x,y,Math.floor(s*i/4),Math.floor(s*i/4),i===1?'#7affff59':'#59faff23')
 }
 function sparkle(x,y,k){
  r(x-k,y,2*k+1,1,'#a4faff');r(x,y-k,1,2*k+1,white);r(x-1,y-1,3,3,'#ebffffba')
 }
 function ripple(x,y){
  r(x-6,y,6,1,'#9ef0fa');r(x,y+1,8,1,'#5ddaea');r(x+5,y,5,1,'#e0ffff')
 }
 function bar(x,y,w,h,face,shine){
  r(x,y,w,h,ink);r(x+1,y+1,w-2,h-2,face);r(x+1,y+1,w-3,1,shine);r(x+1,y+1,1,h-2,shine);
  r(x+w-3,y+2,2,h-3,'#242f6250')
 }
 function diamond(x,y,s,a,b=a){
  for(let j=-s;j<=s;j++){
   const t=s-Math.abs(j);
   r(x-t,y+j,t+1,1,a);if(t)r(x+1,y+j,t,1,b)
  }
 }
 function coral(x,y,col){
  const [a,b,e]=[['#683a72','#f27486','#ffc5a9'],['#432f79','#9d87ea','#efd1ff'],['#266990','#25d5b2','#beffcf']][col];
  oval(x,y+1,10,3,'#1524548c');
  for(let i=-2;i<=2;i++){
   const h=n(10)+7,x1=x+i*5;
   let u=x,y1=y;
   for(let j=0;j<h;j++){
    const dx=Math.round((x1-x)*Math.min(1,j/7));
    u=x+dx;y1=y-j;
    r(u-2,y1-1,5,4,a);r(u-1,y1-1,3,3,b);r(u-1,y1,1,2,e);
    if(j===h-3){r(u+i-1,y1-2,4,3,a);r(u+i,y1-2,2,3,b)}
   }
   r(u-1,y1-2,2,2,e)
  }
  for(let i=0;i<6;i++){
   let ax=x+n(17)-8,ay=y+n(3)-1;
   oval(ax,ay,3,2,shadow);oval(ax,ay-1,2,1,n(2)?moss:blue);r(ax-1,ay-2,2,1,teal)
  }
 }
 for(let b=0;b<H;b++)for(let a=0;a<W;a++){
  let x=a*T,y=b*T,id=at(a,b);
  if(!id||id===2&&!low)blocked.add(key(a,b));
  if(!id){
   if(n(9)===1)ripple(x+7,y+n(10)+3);
   if(n(18)===0)sparkle(x+n(10)+3,y+n(10)+3,1+n(3));
   if(n(3)!==1)surf.push([x+n(13),y+n(13),seed()*7]);
   continue
  }
  if(id===3)continue;
  const trail=id===2||a===23||b===18||b===25||(a===11&&b>15)||(a===33&&b>17);
  const bg=trail?['#acd0dc','#bad6d9','#b3cedd']:['#83a1c9','#8aa8d1','#8fafd4'];
  r(x,y,16,16,'#627fae');r(x+1,y+1,15,15,bg[n(3)]);
  r(x+1,y+1,15,1,trail?'#e9faec':'#bed7e9');r(x+1,y+1,1,15,'#dcf2fc77');
  if(!n(3)){r(x+1,y+1,2,2,'#708fbe');r(x+2,y+3,3,1,ice)}
  for(let i=0;i<4;i++)r(x+n(11)+2,y+n(12)+2,n(4)+1,1,n(2)?'#a9aedd93':'#c9e3f699');
  if(id===2){
   if(a===23){diamond(x+8,y+8,6,indigo);diamond(x+8,y+8,4,teal);diamond(x+8,y+8,2,white)}
   else r(x+(a===22?3:11),y,2,16,sun);
   if(!low){r(x,y,16,16,'#146797ad');r(x,y,16,16,'#27a8bf66');ripple(x+4,y+n(13));surf.push([x+2,y+6,seed()*7])}
   if(a!==23){r(x+(a===22?0:15),y,1,16,ink)}
   continue
  }
  const ledge=(i,j)=>!at(a+i,b+j);
  if(ledge(0,-1)){r(x,y,16,5,shadow);r(x,y,16,2,white);r(x,y+3,16,1,slate)}
  for(let side of [-1,1])if(ledge(side,0)){
   const u=x+(side===-1?0:12);r(u,y,4,16,shadow);r(u+(side===-1?1:0),y,2,16,ice);
   r(u+1,y+1,2,3,white);if(n(2))r(u+1,y+9,2,1,teal)
  }
  if(ledge(0,1)){
   let yt=y+16;
   r(x,yt-4,16,15,ink);r(x+1,yt,15,8,indigo);r(x+1,yt,2,8,slate);
   r(x+4,yt+2,8,5,shadow);r(x+5,yt+3,6,3,blue);
   r(x,yt-4,16,1,white);r(x,yt-3,16,2,slate);r(x,yt-1,16,1,blue);
   r(x,yt+9,16,2,'#13638a');r(x,yt+11,16,1,'#28b9cd');
   if(n(4)!==0)ripple(x+3,yt+12)
  }
 }
 // Slivers of moonlight over the southeast tide pool.
 const reefRandom=prng(777),pick=k=>Math.floor(reefRandom()*k);
 for(let i=0;i<160;i++){
  const y=45+pick(160),span=Math.floor(12+Math.abs(125-y)*.3);
  const x=575+pick(2*span)-span;
  const w=3+pick(10);
  r(x,y,w,1,i%4?'#6498d057':'#a8ebf684')
 }
 for(let [a,b] of [[7,12],[8,12],[7,13],[15,11],[12,28],[14,28],[27,11],[35,11],[36,11],[36,12],[25,31],[26,31],[27,31],[40,21],[41,21],[40,22],[21,29],[18,13],[8,20],[8,21]]){
  const x=px(a),y=py(b);
  oval(x,y,17,6,'#20508799');
  for(let i=0;i<14;i++){
   const u=x+pick(25)-12,v=y+pick(7)-3;
   r(u,v,4,2,'#4aaabb');r(u,v-2,2,2,'#6adacc')
  }
  coral(x-3,y-4,pick(3));
  for(let j=0;j<4;j++){
   const t=x+pick(16)-8;
   r(t,y+2-j*4,11,1,'#7feaec95')
  }
  if(a%2===1)sparkle(x+5,y-10,2)
 }
 // Broken joints, inlaid trim and barnacles on the exposed stone.
 for(let b=0;b<H;b++)for(let a=0;a<W;a++){
   if(!norm(a,b))continue;
   const x=a*16,y=b*16;
   if(!at(a,b+1)&&pick(3)!==0){
    let m=x+3+pick(8),hh=pick(6)+5;
    for(let k=0;k<hh;k++){
     r(m,y+12+k,3,2,'#155b7e');r(m,y+11+k,2,2,moss);
     if(k%2)r(m-1,y+12+k,1,1,teal);
     m+=pick(3)-1
    }
    r(m,y+12+hh,2,1,ice)
   }
   if(!at(a,b-1)&&!at(a,b+1))continue;
   if(!pick(8)){
    const j=pick(6);
    for(let k=0;k<7;k++){
     const u=x+2+k+j,v=y+1+Math.round(k/2)+Math.round(Math.sin(k*1.5));
     r(u,v,1,2,'#6c83af');r(u,v+2,1,1,ice)
    }
   }else if((b===18&&a%2===0)||(b===25&&a%2===0)||(a===11&&b===22)){
    diamond(x+8,y+8,5,'#768ebe');diamond(x+8,y+8,4,'#e2eff1');
    diamond(x+8,y+8,2,moss);
   }
 }
 // Concentric compass inlays.
 function rose(a,b){
  const x=px(a),y=b*T+8;
  for(const [s,col] of [[29,indigo],[27,lemon],[25,'#566eaa'],[21,'#9abed1'],[17,'#668eb9']])oval(x,y,s,Math.round(s*.83),col);
  for(let j=-21;j<=21;j++){
   const h=Math.floor((21-Math.abs(j))*.37);
   r(x-h,y+j,h*2+1,1,ice);r(x,y+j,h+1,1,teal);r(x+j,y-h,1,h*2+1,white)
  }
  diamond(x,y,8,indigo);diamond(x,y,6,sun);diamond(x,y,3,lemon)
 }
 rose(14,16);rose(32,24);rose(23,19);
 function post(x,y,h,broken=false){
  oval(x+2,y,13,3,'#15245477');
  bar(x-11,y-6,23,7,blue,white);bar(x-9,y-10,19,6,slate,ice);
  const top=y-h;
  bar(x-7,top,15,h-8,slate,white);
  for(const u of [-4,0,4]){r(x+u,top+3,1,h-14,blue);r(x+u+1,top+3,1,h-14,ice)}
  r(x+5,top,2,h-10,blue);
  if(broken){
   r(x-6,top+2,13,2,ice);r(x-6,top-3,4,5,ink);r(x-5,top-2,3,4,white);r(x+1,top,4,5,blue)
  }else{
   bar(x-9,top,19,6,blue,sun);bar(x-11,top-4,23,6,slate,white);
   r(x-8,top+2,16,2,indigo);r(x-5,top+2,10,1,lemon)
  }
 }
 function lamp(x,y){
  post(x,y,21);
  glow(x,y-34,19);diamond(x,y-33,8,ink);diamond(x,y-33,7,teal,sea);diamond(x,y-34,5,white,teal);
  sparkle(x-2,y-36,3);
 }
 // Partially drowned columns offshore.
 for(const [a,b,h] of [[5,9,25],[8,10,41],[15,7,23],[15,9,31],[31,8,34],[33,9,21],[39,17,31],[41,18,21],[4,28,26],[18,30,32],[20,30,17],[31,32,34],[40,26,29],[2,18,19],[38,6,34]]){
  let x=px(a),y=py(b);oval(x,y,20,5,'#15336699');post(x,y+9,h+9,true);
  oval(x,y+7,17,5,'#2069a4');r(x-11,y+1,25,2,'#36bbc7');ripple(x-3,y);ripple(x+3,y+4);
  if(n(2))coral(x+8,y+4,n(3))
 }
 for(let [a,b] of [[10,14],[12,13],[16,14],[11,21],[9,22],[15,26],[20,16],[26,16],[26,22],[31,17],[36,20],[36,28],[30,28],[17,6],[29,6],[18,9],[28,9]]){
  blocked.add(key(a,b));lamp(px(a),py(b))
 }
 for(let [a,b] of [[12,19],[13,19],[10,26],[15,14],[16,19],[19,16],[19,21],[20,22],[27,21],[30,20],[34,16],[35,17],[28,25],[31,28],[38,23],[37,26],[29,27],[17,8],[18,6],[28,6],[29,8],[19,9],[27,9],[26,10],[20,10],[15,22],[14,22],[34,19]]){
  blocked.add(key(a,b));coral(px(a),py(b),n(3))
 }
 // Dock boards and gold-tipped mooring bollards.
 for(let i=80;i<160;i+=7){
  const z=368;
  r(i,z,7,48,ink);r(i+1,z+2,6,44,n(2)?'#945a5e':'#a97066');r(i+1,z+2,1,44,'#dfa276');
  for(let j=0;j<5;j++)r(i+2+n(3),z+n(33)+3,1,2+n(6),'#70476b')
 }
 for(let y of [368,411]){
  bar(80,y,77,5,'#815266',sun);
  for(let x of [83,112,146]){bar(x,y-7,7,12,'#84546a',sun);bar(x-1,y-9,9,6,sun,lemon)}
 }
 // Dial and handle. The marked floor tile below remains passable.
 const ox=px(23),oy=18*T;
 blocked.add(key(23,17));blocked.add(key(23,16));
 bar(ox-13,oy-8,27,10,blue,white);bar(ox-10,oy-17,21,10,indigo,slate);
 oval(ox,oy-23,14,14,ink);oval(ox,oy-23,12,12,sun);oval(ox,oy-23,10,10,sea);
 glow(ox,oy-23,20);
 for(let j=0;j<10;j++){let x=ox+(low?1:-1)*j;r(x-2,oy-21-j,5,5,ink);r(x-1,oy-21-j,3,4,ice)}
 diamond(ox+(low?9:-9),oy-29,6,ink);diamond(ox+(low?9:-9),oy-29,5,low?teal:sun,low?white:lemon);
 // Sanctuary stairs, dark arch and nested mouldings.
 const gy=8*T;
 for(let j=0;j<3;j++){
  const l=38-j*4;
  bar(ox-l,gy-5-j*5,l*2+1,6,blue,white)
 }
 function arch(a,col){
  const cy=gy-41;
  for(let j=-a;j<0;j++){
   const w=Math.round(Math.sqrt(a*a-j*j));
   r(ox-w,cy+j,w*2+1,1,col)
  }
  r(ox-a,cy,2*a+1,26,col)
 }
 for(let [a,col] of [[37,ink],[35,blue],[33,ice],[30,slate],[26,indigo],[22,sun],[20,lemon],[19,ink],[17,'#27295d'],[14,'#203c77'],[11,'#24689c']])arch(a,col);
 for(let i=0;i<36;i++)r(ox+n(24)-12,gy-50+n(32),n(3)+1,1,n(2)?'#65dfff':'#9eaafd');
 for(let side of [-1,1]){
  for(let j=0;j<6;j++){
   let a=j*.265;
   let x=ox+side*Math.sin(a)*29,y=gy-41-Math.cos(a)*29;
   diamond(x,y,3,shadow);diamond(x,y,2,white,teal)
  }
  const x=ox+side*32;
  post(x,gy-4,47);post(ox+side*50,gy-6,30);
  diamond(x,gy-61,9,ink);diamond(x,gy-61,7,sun,lemon);diamond(x,gy-61,4,teal,white);
  r(x-7,gy-28,14,4,shadow);r(x-6,gy-28,12,2,sun);
  diamond(x,gy-26,4,ink);diamond(x,gy-26,3,teal)
 }
 glow(ox,gy-73,24);oval(ox,gy-74,15,15,ink);oval(ox,gy-74,13,13,sun);oval(ox,gy-74,11,11,indigo);
 oval(ox,gy-74,8,8,white);oval(ox+3,gy-77,7,7,indigo);sparkle(ox+4,gy-78,3);
 diamond(ox,gy-55,7,ink);diamond(ox,gy-55,5,teal,white);
 glow(ox,gy-30,20);sparkle(ox,gy-34,4);
 for(let y=4;y<=7;y++)for(let x=20;x<=26;x++)blocked.add(key(x,y));
 return {W,H,cv,blocked,decor:[],surf};
}
;

// ── shrine.js ──
'use strict';
// The drowned shrine. All vertical faces, water and mosaics are baked once.
// A second view of the same cavern faces the tide during encounters.
const shrineArt=(()=>{
 const navy='#14173b',ink='#181737',spark='#ecffeb',ice='#60fcff',gold='#ffc870',teal='#1eabae';
 const palettes=[
  ['#0c142f','#14214a','#293369','#3f5783','#5b81a0'],
  ['#141838','#22204e','#413069','#574480','#746193'],
  ['#1c2554','#364482','#4e66a0','#6b97b4','#93bec9']
 ];
 function paint(cv,arena){
  const c=cv.getContext('2d'),r=pencil(c),rand=prng(arena?481:453),n=m=>Math.floor(rand()*m);
  const w=cv.width,h=cv.height,X=w/2,Y=arena?Math.round(h*.6):94,surf=[];
  function oval(x,y,a,b,col){
   for(let j=-b;j<=b;j++){
    const u=Math.round(a*Math.sqrt(1-(j/(b+.14))**2));
    r(x-u,y+j,2*u+1,1,col)
   }
  }
  function ring(x,y,a,b,col){
   for(let k=0;k<8*a;k++){const t=k*Math.PI/(4*a);r(x+Math.cos(t)*a,y+Math.sin(t)*b,1,1,col)}
  }
  function glint(x,y,col=spark){r(x-2,y,5,1,col);r(x,y-3,1,7,col);r(x-1,y-1,3,3,'#ffffff80')}
  function halo(x,y,a,b,col='#43fff8'){
   for(let k=5;k>0;k--)oval(x,y,Math.floor(a*k/5),Math.floor(b*k/5),col+'15')
  }
  // Basalt spires grow towards the sky or hang from the ceiling.
  function rock(x,y,a,b,bank=0,down=1){
   const p=palettes[bank],m=n(a)-a*.5;
   for(let j=0;j<=b;j++){
    let s=1-j/b,v=Math.round(a*Math.min(1,1.22*Math.sqrt(s))),u=Math.round(x+m*j/b),yy=y-j*down;
    r(u-v-1,yy,2*v+3,1,p[0]);r(u-v,yy,2*v+1,1,p[1]);
    let l=Math.floor((v*.5+m*.2)*s);
    r(u-l,yy,v+l,1,p[2]);r(u+v-Math.ceil(v*.26),yy,Math.ceil(v*.25)+1,1,p[3]);
    if(j>b*.76)r(u-v,yy,v*2+1,1,p[j>b*.92?4:3]);
    if(n(11)===0)r(u+n(v)-l,yy,n(3)+1,1,p[1]);
   }
  }
  function crystal(x,y,a,b,tilt){
   for(let j=0;j<=b;j++){
    const f=j/b,v=Math.ceil(a*(f<.66?.82+.26*f:2.92*(1-f))),u=Math.round(x+tilt*f);
    const q=Math.floor(v*(.25+.4*f)),z=y-j;
    r(u-v-1,z,2*v+3,1,'#0a264b');r(u-v,z,2*v+1,1,f>.64?'#9affef':'#23cec9');
    r(u-q,z,v+q+1,1,f>.64?'#2bcddd':'#3184d0');
    r(u+q,z,v-q+1,1,f>.64?'#72fff2':'#395aaa');r(u-q,z,1,1,'#88eeff');
    if(j>4)r(u-v,z,1,1,spark);
   }
   glint(x+tilt,y-b)
  }
  function quartz(x,y,a){
   oval(x,y+2,a*3,4,navy);halo(x,y-a*2,a*4,a*5);
   crystal(x+4,y,a,a*4,3);crystal(x-4,y+1,a,a*3,-5);crystal(x+1,y+2,a-1,a*2,0)
  }
  function weed(x,y){
   for(let j=-2;j<=2;j++){
    const ht=8+n(14);
    for(let k=0;k<ht;k++){
     const dx=Math.round(x+j*k*.22+Math.sin(k*.44+j)*2);
     r(dx-1,y-k,3,1,'#174161');r(dx,y-k,2,1,['#17607a','#188792','#50c6b5'][Math.floor(3*k/ht)])
    }
    if(n(3)===0){let tx=x+j*ht*.22;r(tx-1,y-ht-2,3,4,'#d45096');r(tx-1,y-ht-3,2,2,'#ffbea9')}
   }
  }
  function waterfall(x,y,width,height){
   halo(x+width/2,y+height/2,width,Math.floor(height*.65));
   r(x-3,y-2,width+6,5,ink);r(x-1,y,width+2,height,'#2e78ae');
   for(let i=0;i<width;){
    let a=1+n(4),col=['#397bb4','#3ac5d9','#57e4ed','#1c95bb'][n(4)];
    r(x+i,y,a,height,col);r(x+i,y,1,5+n(height-5),'#b6fffeab');
    for(let j=0;j<2;j++)r(x+i,y+n(height-8),1,4+n(5),'#d3fded');
    i+=a
   }
   r(x-1,y,width+2,2,spark);
   for(let j=0;j<width;j++){
    const u=x-4+n(width+8),v=y+height-3+n(6);
    oval(u,v,2+n(4),2+n(3),j%2?'#acf6f0':'#6cd7f2');r(u,v-3,4,2,'#f6ffe6')
   }
   for(let i=0;i<8;i++)r(x-10+n(width+16),y+height+3+n(7),3+n(8),1,'#85f5fd')
  }
  function block(x,y,a,b,col,line){
   r(x+1,y,a-2,b,line||ink);r(x,y+1,a,b-2,line||ink);r(x+1,y+1,a-2,b-2,col);
  }
  function pillar(x,y,size,flame=false){
   oval(x,y+3,15,5,ink);block(x-12,y-5,25,10,'#5a6995');r(x-10,y-1,20,2,'#a5ced0');
   block(x-9,y-8,19,9,'#7796ad');block(x-7,y-size,15,size-4,'#506a99');
   r(x-6,y-size+1,3,size-7,'#a8bfc1');r(x+4,y-size+1,2,size-7,'#343d6c');
   r(x-2,y-size+1,5,size-8,'#2d3960');r(x,y-size+1,1,size-9,ice);
   block(x-10,y-size-3,21,8,'#748bb0');r(x-9,y-size,19,2,gold);
   block(x-11,y-size-6,23,6,'#abbfc4');
   r(x-9,y-size-5,18,1,'#fff8c8');
   if(flame){
    const u=y-size-8;
    halo(x,u-6,20,23,'#ff933e');block(x-7,u-3,15,6,'#b16045');r(x-6,u-2,13,1,gold);
    for(let k=0;k<12;k++){
     let j=Math.floor((12-k)*.48),dx=Math.round(Math.sin(k*.57)*1.4);
     r(x-j+dx,u-3-k,j*2+1,1,'#ff7738');
     if(k<9)r(x-j+1+dx,u-3-k,2*j-1,1,'#ffce52');
     if(k<6)r(x-2+dx,u-3-k,5,1,spark)
    }
    r(x+4,u-14,1,2,gold);r(x-4,u-17,1,2,gold)
   }else crystal(x,y-size-6,5,19,0)
  }
  // Distant pool, upper gallery and cleft in the cavern roof.
  r(0,0,w,h,'#282359');
  for(let j=0;j<Y;j+=4){
   const colors=['#14244b','#1b3562','#176392','#1f91ae','#4ac0cd','#a3eee3'];
   r(0,j,w,4,colors[Math.floor(j/Y*6)])
  }
  for(let i=0;i<100;i++)r(n(w),n(Y),1,1,'#c9eafa99');
  const moon=arena?Math.max(27,Y-37):35;
  halo(X,moon,37,37);oval(X,moon,15,15,'#bffff0');oval(X,moon,12,12,'#ffffe7');
  for(let i=0;i<12;i++)r(X-30+n(44),moon+3+n(19),4+n(19),1,'#f8ffec91');
  for(let i=0;i<w;i+=9){
   const d=Math.abs(i-X);
   rock(i,Y,10,Math.floor(6+Math.min(Y*.59,d*.52)+n(10)),2);
  }
  for(let i=-6;i<=w+6;i+=11){
   let a=Math.abs(i-X),b=Y-9+n(11);
   if(a>39)rock(i,Y,13,Math.floor(Math.min(b,(a-31)*2))+n(18),n(2));
   rock(i,0,10,Math.floor(Math.min(Y*.53,3+a*.37)+n(7)),1,-1)
  }
  for(let i=0;i<w;i+=8)rock(i,0,8,Math.min(Y*.3,2+Math.floor(Math.abs(i-X)*.2))+n(4),0,-1);
  for(let i=0;i<4;i++){
   const x=X-20+i*11,a=arena?Y:140;
   for(let j=0;j<a;j++)r(x+Math.floor((i-2)*j*.12),j,4+Math.floor(j*.036),1,'#8ffffa15')
  }
  // Deep lagoon, current lines and reflected light.
  r(0,Y,w,h-Y,'#195490');
  for(let j=Y;j<h;j+=2){
   let d=j-Y;
   const v=Math.max(0,Math.floor(72-Math.abs(d-19)*1.65));
   r(X-v,j,v*2,2,d<17?'#33b0c6':'#207ca5');
   for(let i=0;i<w/10;i++){
    const x=n(w),hot=Math.abs(x-X)<v;
    r(x,j,2+n(10),1,hot?'#84fff46b':i%3?'#4ccee250':'#16277470');
    if(!arena&&n(30)===0&&j<140)surf.push([x,j,rand()*6])
   }
  }
  for(let j=0;j<24;j++)r(X-20+n(30),Y+n(27),2+n(14),1,'#cafff990');
  for(let s of [-1,1]){
   const a=arena?Math.floor(w*.29):82,b=Math.floor(Y*.45);
   waterfall(X+s*a-14,b,28,Y-b+3);
   waterfall(X+s*(a+20)-4,b+17,7,Y-b-14);
   for(let i=0;i<4;i++)rock(X+s*(a+28+i*9),Y+11+n(9),10,22+n(39),n(2));
   pillar(X+s*(a-29),Y+5,Math.floor(Y*.43));
   quartz(X+s*(a+37),Y+13,5);
  }
  if(arena){
   const floor=h-24;
   for(let i=0;i<w;i+=16){
    r(i,floor,16,24,'#263563');r(i+1,floor+1,15,23,'#495b8c');
    r(i+1,floor+2,15,2,'#65c0da');r(i+2,floor+6,11,1,'#8a91b1');r(i+3,floor+9,8,1,'#394673');
    r(i+8,floor+18,16,1,'#292d59')
   }
   for(let s of [-1,1]){
    const x=X+s*Math.floor(w*.46);
    rock(x,floor,17,38,1);quartz(x,floor,5);weed(x+s*9,floor);
   }
   return
  }
  for(let s of [-1,1]){
   for(let j=105;j<h+12;j+=13){
    let a=135-n(17);
    rock(X+s*a,j,17,17+n(24),n(2));rock(X+s*146,j,11,26+n(25),1);
    if(n(3)===0)weed(X+s*(a-13),j+2)
   }
   for(let j of [142,230,286,329])quartz(X+s*(110+n(15)),j,5+n(3));
   for(let j of [168,210,250,313])weed(X+s*(95+n(15)),j)
  }
  // The guardian's water circle is interrupted by the first stair.
  for(const [a,b,col] of [[63,18,'#288eb7'],[55,15,'#45eeea'],[50,13,'#88ffeb'],[35,10,'#4395ca']])ring(X,132,a,b,col);
  for(let j=0;j<18;j++){
   const a=2*Math.PI*j/18,x=X+58*Math.cos(a),y=132+16*Math.sin(a);
   r(x-1,y-1,3,3,ice);r(x,y,1,1,spark)
  }
  const blocked=new Set(),spans=[1,2,3,4,4,4,3,2,1,1,0];
  function pass(i,j){return j>=9&&j<=19&&Math.abs(i-9)<=spans[j-9]}
  for(let j=0;j<21;j++)for(let i=0;i<19;i++){
   const x=i*16,y=j*16;
   if(!pass(i,j)){blocked.add(i+','+j);continue}
   if(!pass(i,j+1)){
    r(x,y+15,16,13,navy);r(x+1,y+16,15,8,'#3c4c82');r(x+2,y+16,13,5,'#62789d');
    r(x+1,y+18,15,1,'#efb56b');r(x+1,y+28,14,1,'#47aec9')
   }
   r(x,y,16,16,'#556989');r(x+1,y+1,15,14,['#9aafbb','#8ca6be','#99abbd'][n(3)]);
   r(x+1,y+1,15,1,'#dfe8d5');r(x+1,y+2,1,13,'#bed2cd');
   for(let k=0;k<4;k++)r(x+3+n(10),y+3+n(11),2,1,k%2?'#fff9dc57':'#626c9942');
   for(let s of [-1,1])if(!pass(i+s,j)){
    let a=x+(s<0?0:12);
    r(a,y,4,16,'#2b3765');r(a+1,y,2,16,'#efa464');r(a+1,y+1,2,13,'#ffe2a1')
   }
  }
  // Compass mosaic, paired wave motifs and lamp pylons.
  const cy=216;
  for(const [a,col] of [[37,'#414e7c'],[35,'#bfd6c4'],[33,'#eeb46e'],[31,'#275e8a'],[27,'#469cac'],[25,'#265884']])
   oval(X,cy,a,Math.round(a*.7),col);
  for(let i=0;i<12;i++)r(X+29*Math.cos(i*Math.PI/6)-1,cy+20*Math.sin(i*Math.PI/6)-1,3,3,gold);
  for(let j=-15;j<=15;j++){
   let q=Math.floor((15-Math.abs(j))*.72);
   r(X-q,cy+j,2*q+1,1,spark);r(X-q+1,cy+j,q,1,ice);r(X+1,cy+j,q,1,teal)
  }
  for(let s of [-1,1]){
   for(let k=0;k<3;k++)for(let j=0;j<13;j++)
    r(X+s*(10+j),cy-3+Math.floor(2*Math.cos(j*.48))+k*3,1,1,k%2?gold:ice);
   pillar(X+s*54,164,31,true);pillar(X+s*71,284,36,true);
   pillar(X+s*96,208,30);quartz(X+s*91,257,5);
   for(let j=0;j<4;j++)r(X+s*(38+j*6),186,3,2,'#fbe8ab')
  }
  for(const y of [153,264])for(let j=0;j<3;j++){
   r(X-19,y+j*4,39,4,'#627599');r(X-19,y+j*4,39,2,'#d3e2ce')
  }
  // Threshold flanked by cliff faces.
  for(let s of [-1,1]){
   for(let j=0;j<7;j++)rock(X+s*(31+15*j),h+1,15,24+n(19),1);
   pillar(X+s*35,319,20);weed(X+s*44,323);
  }
  r(X-12,303,25,33,navy);
  for(let i=0;i<6;i++){r(X-10,304+5*i,21,4,['#9ca6b7','#7588a7','#5d709a','#545988','#44456d','#272952'][i])}
  return {blocked,surf}
 }
 const arenaViews=new Map();
 function battle(c,x,y,w,h,t){
  // Maintain a stable pixel scale in either orientation. Backdrops are
  // cached by size to avoid rebuilding the cave during a move animation.
  const a=Math.max(246,2*Math.round(w/4)),b=Math.max(114,Math.round(a*h/w)),key=a+','+b;
  if(!arenaViews.has(key)){
   if(arenaViews.size>=3)arenaViews.delete(arenaViews.keys().next().value);
   const cv=tileCanvas(a,b);paint(cv,true);arenaViews.set(key,cv)
  }
  c.save();c.translate(x,y);c.scale(w/a,h/b);c.imageSmoothingEnabled=false;
  c.drawImage(arenaViews.get(key),0,0);
  const r=pencil(c),mid=a/2;
  for(let i=0;i<24;i++){
   const phase=(i*41+(Number(t)||0)/100)%24;
   const xx=mid+(i%2?-1:1)*Math.floor(a*.29)+((i*7)%25)-12;
   const yy=b*.6+6+Math.sin(i*.76+phase/4)*3;
   if(phase<15)r(xx,yy,3,1,'#f0ffee');
   if(i%3===0)r(xx,b*.6-18+phase,1,3,'#c5ffff')
  }
  c.restore()
 }
 return {paint,battle}
})();
function buildShrine(){
 const W=19,H=21,cv=tileCanvas(W*T,H*T);
 return {W,H,cv,decor:[],...shrineArt.paint(cv,false)}
}
function drawShrineArena(c,x,y,w,h,t){shrineArt.battle(c,x,y,w,h,t)}
;

// ── guardian.js ──
// Abyssalord • the anchor's guardian. Rigid plates, articulated fins and lure.
// The point (x,y) is the middle of the lower edge, including idle bob.
const drawGuardian=(()=>{
 const palette={
  '#':'#100f28',N:'#1b1940',B:'#27235b',V:'#403986',v:'#5e51bb',P:'#7642c2',p:'#b45bee',
  m:'#fa86ff',L:'#ffe1ff',W:'#fff4ea',T:'#e4ced3',t:'#b697b1',D:'#47223f',R:'#693868',
  a:'#112854',b:'#19528a',c:'#287fc8',d:'#61c3f4',e:'#9dedff',f:'#eeffff',
  A:'#394478',H:'#4867a6',h:'#739ddd',i:'#98c7f2',
  O:'#4c2e32',G:'#906036',g:'#c68a45',Y:'#eebf6e',y:'#ffe5a5'
 };
 // Build integer pixel runs once per pose, with a bounded animation cache.
 const cache=new Map();
 function pose(s,b,c,l,blink,pulse){
  const grid=new Uint8Array(100*88);
  const keys=Object.keys(palette), at=Object.fromEntries(keys.map((key,i)=>[key,i+1]));
  function dot(k,x,y){grid[(y+4)*100+x+5]=at[k]}
  function line(k,x,y,u,v){
   const dx=Math.abs(u-x),dy=-Math.abs(v-y),ax=x<u?1:-1,ay=y<v?1:-1;
   let error=dx+dy;
   for(;;){dot(k,x,y);if(x===u&&y===v)break;
    const e=2*error;if(e>=dy){error+=dy;x+=ax}if(e<=dx){error+=dx;y+=ay}
   }
  }
  function stroke(k,...a){for(let j=2;j<a.length;j+=2)line(k,a[j-2],a[j-1],a[j],a[j+1])}
  function poly(k,edge,...a){if(a.length%2)throw Error(JSON.stringify(a));
   let top=95,bottom=-5;
   for(let i=1;i<a.length;i+=2){top=Math.min(top,a[i]);bottom=Math.max(bottom,a[i])}
   for(let y=top;y<bottom;y++){
    const xs=[];
    for(let i=0;i<a.length;i+=2){
     const j=(i+2)%a.length,x0=a[i],x1=a[j],y0=a[i+1],y1=a[j+1];
     if((y0>y)===(y1>y))continue;
     xs.push(Math.round(x0+(x1-x0)*(y-y0)/(y1-y0)));
    }
    xs.sort((a,b)=>a-b);
    for(let j=0;j<xs.length;j+=2)for(let x=xs[j];x<=xs[j+1];x++)dot(k,x,y)
   }
   stroke(edge||k,...a,a[0],a[1])
  }
  const fill=(k,...a)=>poly(k,null,...a), rim=(k,...a)=>poly(k,'#',...a);
  function oval(k,x,y,w,h){
   for(let j=-h;j<=h;j++){
    const half=Math.floor(w*Math.sqrt(1-j*j/((h+.28)*(h+.28)))+.3);line(k,x-half,y+j,x+half,y+j)
   }
  }
  function claw(x,y,d=1){
   rim('T',x,y,x-2*d,y+1,x-3*d,y+4,x-4*d,y+6,x-1*d,y+5,x+d,y+5,x+d,y+2);
   stroke('W',x,y+1,x-2*d,y+3);stroke('t',x+d,y+3,x+d,y+4,x-d,y+4)
  }
  // Far limbs lie behind the belly.
  rim('N',17,49,13,56,7,62,2,68,1,71,14,70,15,72,17,69,15,66,21,58,24,55);
  fill('V',15,55,12,61,7,65,6,64);fill('B',20,55,13,66,10,68,15,59);
  rim('P',17,64,21,60,21,66,18,65,16,66);stroke('p',19,64,20,65);
  claw(4,66);claw(8,67);claw(13,67,-1);
  rim('N',40,55,33,62,30,67,44,66,46,60);stroke('t',32,65,31,66);stroke('t',36,65,35,66);
  // Forked tail. Opposite edges fan around the narrower joint.
  const tx=74+s,ty=27+b;
  rim('B',56,39,65,39,69,37,tx-3,ty+6,tx-2,ty+1,tx-6,ty-1,tx-14,ty-3,tx-17,ty-6,tx-17,ty-11,tx-14,ty-14,tx-13,ty-11,tx-9,ty-10,tx-5,ty-14,tx-6,ty-11,tx-4,ty-8,tx-1,ty-13,tx+5,ty-17,tx+9,ty-21,tx+8,ty-10,tx+6,ty-5,tx+9,ty-7,tx+7,ty-3,tx+3,ty,tx+2,ty+3,tx+3,ty+13,tx,ty+20,tx-6,ty+24,62,55);
  fill('N',tx-6,ty-11,tx+1,ty+1,tx+2,ty+11,tx-4,ty+15,tx,ty+8,tx,ty+2,tx-4,ty-6);
  fill('P',tx+8,ty-18,tx+6,ty-9,tx+4,ty-6,tx+5,ty-12,tx-1,ty-7,tx+3,ty-14);
  stroke('p',tx+7,ty-16,tx+6,ty-14,tx+3,ty-11);stroke('d',tx+3,ty,tx+6,ty-3);
  fill('P',tx-16,ty-9,tx-14,ty-6,tx-9,ty-3,tx-13,ty-4,tx-16,ty-6);
  stroke('v',tx-8,ty-10,tx-8,ty-8,tx-6,ty-5);stroke('d',tx-5,ty-5,tx-4,ty-4);dot('e',tx-3,ty-3);
  fill('H',61,51,tx-4,ty+19,tx+2,ty+13,tx-1,ty+19,tx-7,ty+23,64,54);
  stroke('i',66,52,tx-4,ty+20,tx,ty+16);stroke('v',62,42,tx-6,ty+14,tx,ty+8);
  for(let i=0;i<3;i++)stroke('d',tx-i*3,ty+12+i*2,tx-i*3-1,ty+14+i*2);
  rim('P',tx+1,ty+17,tx+3,ty+12,tx+6,ty+16,tx+8,ty+16,tx+5,ty+17,tx+6,ty+21,tx+3,ty+20,tx-2,ty+21);
  stroke('p',tx+2,ty+17,tx,ty+19,tx+4,ty+18);
  // Rear haunch, broad foot and purple web.
  rim('B',52,48,61,46,66,50,69,55,74,57,80,60,77,61,80,69,69,69,66,67,69,63,64,59,58,59,54,57);
  fill('N',59,53,62,57,70,60,74,66,69,66,70,63,64,58,59,58);
  fill('P',69,56,79,60,75,60,77,64,73,59);stroke('p',73,58,77,59);
  stroke('v',61,51,63,54);stroke('v',65,55,66,56);
  claw(70,65);claw(73,66);claw(76,65,-1);
  // Brass handle, back spines, breastplate and belly.
  for(const [k,j] of [['#',0],['G',1],['N',2]])oval(k,45,13,4-j,5-j);
  stroke('Y',42,12,43,10,46,9);rim('g',39,15,42,14,47,16,46,20,40,19);stroke('y',40,15,43,15);
  rim('G',30,22,36,18,45,18,50,20,53,26,50,28,46,23,40,22,36,23);
  stroke('Y',34,20,37,19,43,19,49,21,51,24);
  rim('B',10,28,18,23,25,21,28,17,28,20,36,15,34,20,41,22,39,25,49,23,57,26,62,32,65,43,64,48,61,52,54,56,37,60,30,60,19,55,10,49);
  fill('N',31,24,38,22,51,28,61,40,59,50,45,55,33,51);
  fill('v',20,24,26,22,27,20,28,22,34,18,32,21,35,23,29,22,26,24);
  stroke('p',29,21,33,18);stroke('P',34,21,39,22);
  fill('H',11,41,27,42,39,51,55,52,48,56,37,59,30,59,19,54,12,48);
  fill('h',10,45,24,40,30,44,30,51,36,56,24,54,18,51);
  for(let j=0;j<4;j++)stroke('A',14+j*3,43,16+j*3,48,20+j*3,52,26+j*3,55);
  stroke('i',12,44,16,42,21,41);stroke('O',20,55,28,58,32,59,35,57);
  // Ribbed diving harness and domed portholes.
  function port(x,y,w,h){
   oval('#',x,y,w+1,h+1);oval('G',x,y,w,h);oval('g',x,y-1,w-1,h-1);
   oval('Y',x-1,y-2,w-2,h-2);oval('O',x,y,w-2,h-2);oval('a',x,y,w-3,h-3);
   oval('b',x,y+1,w-4,h-4);oval('c',x,y+2,w-4,h-5);
   stroke('d',x-w+4,y+1,x-1,y+h-4,x+2,y+h-4);
   stroke('G',x,y-h+2,x+1,y,x,y+h-2);stroke('Y',x-1,y-h+3,x,y-1,x-1,y+h-3);
   stroke('O',x-w+3,y,x+1,y,x+w-3,y+1);stroke('Y',x-w+3,y-1,x,y-1,x+w-3,y);
   stroke('W',x-2,y-h+4,x-3,y-h+5);dot('e',x-2,y-h+5);
   for(let z=0;z<8;z++){
    const u=x+Math.round((w-1)*Math.cos(z*Math.PI/4)),v=y+Math.round((h-1)*Math.sin(z*Math.PI/4));
    dot('O',u,v);dot(z<4?'g':'y',u,v-1)
   }
  }
  rim('G',37,22,41,21,46,27,40,30,37,25);stroke('Y',39,22,43,26);
  rim('g',53,29,56,26,61,30,60,34,64,38,61,41);stroke('y',54,29,57,28,60,30);
  rim('G',45,41,49,44,50,51,45,57,42,56);rim('G',55,40,58,44,56,52,51,56,48,56,53,51);
  stroke('Y',49,45,49,50,46,54);stroke('Y',56,45,55,50,52,54);
  port(59,39,5,7);port(47,33,8,9);
  rim('G',52,44,56,45,56,48,54,50,52,48);stroke('Y',53,45,54,48,58,48);
  rim('G',34,48,37,37,41,37,40,40,39,40,39,46);stroke('Y',36,46,38,38,40,38);
  // Head, luminous eye, open jaws and separate ivory fangs.
  rim('B',4,31,7,27,13,24,22,22,30,25,31,33,33,45,25,48,17,41,9,35,5,35);
  stroke('P',5,30,8,27,13,25,20,23);stroke('p',6,29,9,27);
  fill('N',12,28,24,25,30,26,24,29,17,31);
  stroke('v',17,25,19,24);dot('P',22,24);stroke('P',23,25,24,25);
  stroke('v',15,28,20,26,26,26,29,23);stroke('#',14,29,21,27);
  if(!blink){stroke('P',17,29,20,28);stroke('m',18,30,20,29);dot('L',19,29)}
  stroke('v',21,31,26,30,30,27);
  rim('D',5,31,10,29,18,32,22,36,23,42,9,47,10,40,8,36);
  fill('R',10,43,16,39,21,38,19,41,12,45);
  for(let i=0;i<6;i++){
   const x=5+3*i,y=[31,30,30,31,32,34][i],k=[6,5,4,4,3,2][i];
   rim('t',x,y,x+2,y,x+1,y+2,x+1,y+k,x,y+k-1);stroke('W',x,y+1,x,y+k-2)
  }
  for(let i=0;i<6;i++){
   const x=5+i*3,y=[46,45,44,43,42,41][i];
   rim('t',x,y,x,y-3,x+1,y-5,x+2,y);stroke('W',x+1,y-3,x+1,y-1)
  }
  rim('h',5,46,10,45,19,41,23,41,23,42,18,43,10,47,6,48);stroke('i',6,46,12,45,20,42,22,42);
  rim('P',22,36,28,39,33,51,28,47,28,51,25,45,25,49);stroke('m',23,39,26,44,27,43,31,48);
  // Mobile ice-blue cheek fin and tendrils.
  rim('c',24,33,30,29,36+c,25-b,35+c,29-b,41+c,30-b,37,33,36+c,37-b,31,36,29+c,42-b,26,38);
  fill('d',25,33,35+c,27-b,33,30,38+c,30-b,29,33,33,35,29,35,28+c,39-b);
  stroke('b',25,33,33,32,38+c,31-b);stroke('e',29,31,34+c,28-b);
  // Front armour ring and broad webbed paw.
  oval('#',40,49,7,7);oval('G',40,49,6,6);oval('g',39,48,5,5);
  stroke('y',34,48,36,45,40,43,43,44);dot('O',36,47);dot('O',38,45);dot('O',34,50);
  rim('B',37,51,39,47,42,46,45,47,49,53,57,57+c,54,57,59,61+c,53,60,58,68+c,53,66,49,73,36,73,33,71,36,68,37,60,41,54);
  fill('N',39,51,44,48,44,52,47,57,42,59,39,63,40,68,45,66,44,70,47,71,36,72,35,70,39,66,38,62,42,54);
  fill('P',46,52,55,56+c,52,56,57,60+c,52,59,56,66+c,52,64,50,67,50,60);
  stroke('p',46,52,51,54,55,56+c);stroke('p',52,61,56,66+c,53,65,51,67);
  stroke('v',38,59,42,55,44,54);rim('g',35,67,42,63,43,59,46,57,49,58,46,59,44,64,36,68);
  stroke('Y',37,66,43,63,44,59,46,58);dot('O',42,64);
  claw(36,70);claw(42,71);claw(47,71,-1);
  // Bioluminescent lure.
  for(const [k,dy] of [['#',-1],['#',1],['P',0]]){
   stroke(k,20,23+dy,23,20+dy,24,15+dy,22,10+dy,18,6+dy,14,5+dy,10+l,6+dy,6+l,9+dy,5+l,12+b+dy)
  }
  stroke('m',22,10,23,12);stroke('m',11+l,6,13,5);dot('W',14,5);
  const u=5+l,v=12+b;
  rim('P',u,v-2,u+3,v,u+4,v+4,u+2,v+3,u+1,v+7,u,v+6,u-2,v+8,u-3,v+4,u-4,v+5,u-3,v+1);
  fill('p',u,v,u+2,v+3,u,v+5,u-2,v+6,u-2,v+3);
  stroke('m',u,v+1,u-1,v+5);stroke(pulse?'W':'L',u,v+2,u,v+4);dot('m',u+2,v+2);
  const runs=[];
  for(let j=0;j<grid.length;j++){
   let n=grid[j];if(!n)continue;
   const start=j;
   while((j+1)%100&&grid[j+1]===n)j++;
   runs.push([start%100-47,Math.floor(start/100)-81,j-start+1,palette[keys[n-1]]])
  }
  return runs
 }
 return function drawGuardian(ctx,x,y,t=0){
  const wave=t*.0024,dx=Math.round(Math.sin(wave*.8)*2),dy=Math.round(Math.sin(wave)*2);
  const args=[dx,-dy,Math.round(Math.sin(wave*1.25)),Math.round(Math.sin(wave+.8)),t%4900>4720,Math.sin(wave*2)>0],key=args.join('/');
  if(!cache.has(key)){
   if(cache.size>=72)cache.delete(cache.keys().next().value);
   cache.set(key,pose(...args))
  }
  const r=pencil(ctx);
  for(const [u,v,w,col] of cache.get(key))r(x+u,y+v+dy-2,w,1,col)
 }
})();
;

// ── tide.js ──
'use strict';
// The Tide Awakens. All awards live in the offline journey that earned them.
const reefPeople=[
 {x:7,y:24,kind:'skipper',skin:'sailor'},
 {x:14,y:16,kind:'rivenReef',skin:'riven'},
 {x:32,y:24,kind:'nella',skin:'merchant'}
];
const shrinePeople=[{x:6,y:13,kind:'keeper',skin:'marina'}];
const chapters={story:'World journey'};
function thirdMap(){return scene==='reef'||scene==='shrine'}
function thirdSites(){
 if(scene==='reef')return [
  ...(!chartBeta&&progress.message?[liftStop]:[]),
  {type:'site',kind:'altar',name:'Tide sluice',x:23,y:18,action:'Check',w:48,h:43},
  {type:'site',kind:'vault',name:'Moon Gate',x:23,y:8,action:'Enter',w:110,h:92}
 ];
 if(scene==='shrine')return [
  {type:'guardian',kind:'sovereign',name:'Abyssal Sovereign',x:9,y:8,action:'Meet',w:94,h:65},
  {type:'site',kind:'reefExit',name:'To the reef',x:9,y:19,action:'Leave',w:48,h:14}
 ];
 return []
}
function nextReef(){
 if(scene==='shrine'){
  if(!progress.advice)return {title:'Meet Marina',target:'keeper'};
  if(!progress.crest)return {title:'Face the guardian',target:'sovereign'};
  if(!progress.message)return {title:'Claim Tidal Crest',target:'keeper'};
  return {title:'Return to the reef',target:'reefExit'}
 }
 if(!progress.wins.includes('rivenReef'))return {title:'Challenge Riven',target:'rivenReef'};
 if(!progress.wins.includes('nella'))return {title:'Challenge Nella',target:'nella'};
 if(!progress.low)return {title:'Drain the crossing',target:'altar'};
 if(!progress.message)return {title:'Enter Moon Gate',target:'vault'};
 if(!chartBeta&&!progress.fire.crown)return {title:'Ride the crater lift',target:'upLift'};
 return {title:'Boat to Brinebell',target:'skipper'}
}
function reefLog(){
 return [[progress.wins.includes('rivenReef'),'Riven’s challenge'],[progress.wins.includes('nella'),'Nella’s challenge'],[progress.low,'Reveal the causeway'],[progress.crest,'Defeat the Abyssal Sovereign'],[progress.message,'Receive the Tidal Crest']]
}
function tideLanding(id){
 if(id==='cove'){
  enterRegion('cove',27,21,'up');toast('Brinebell Cove  ·  Fishing pier');return
 }
 const first=!progress.visited;progress.visited=true;
 enterRegion('reef',9,24,'right');
 if(first)talk('marina',['Sol’s shell picked up a pulse below this reef. The tide is rising against the moon.','Riven and Nella each hold a key to the sluice. Beat them both to open the path north.'],'Explore Moonwake Reef');
 else toast('Moonwake Reef  ·  '+(progress.low?'Low tide':'High tide'))
}
function reefMeet(o){
 if(o.kind==='fisher'&&progress.rang&&progress.shell){
  talk('fisher',[progress.message?'The sea is quiet again. I still run the boat to Moonwake Reef.':'The pearl shell is glowing! I can take you to the reef where I found it. Marina is waiting.'],'Sail to Moonwake Reef',()=>sail('reef'));return true
 }
 if(!thirdMap())return false;
 switch(o.kind){
  case 'skipper':
   talk('skipper',['Heading back to Brinebell? I’ll keep the route open so you can return.'],'Back to Brinebell',()=>sail('cove'));break;
  case 'rivenReef':case 'nella':{
   const cleared=progress.wins.includes(o.kind);
   const lines=cleared?['Care for a rematch? Your key is safe either way.']:o.kind==='rivenReef'?
     ['Tideclaw and Riptalon know this reef well. Think you can read the current faster than we can?','Guard a heavy hit to build Signal, then put it behind your next attack.']:
     ['Voltrix is quick. Watch its Signal before you choose your move.','Try Guard to soften a hit. Remember, lightning and water are a dangerous mix.'];
   talk(o.kind,lines,cleared?'Rematch':'Start battle',()=>lineup(o.kind));break
  }
  case 'altar':
   if(progress.low){toast('The sluice is open. Head north.');break}
   if(progress.wins.length<2){
    const goal=nextReef();talk('marina',['The sluice needs two keys. Win one from each of the two reef Seekers.'],goal.title,()=>go(goal.target));break
   }
   openSluice();break;
  case 'vault':
   if(!progress.low){toast('The crossing is underwater. Check the sluice.');break}
   enterRegion('shrine',9,18,'up');toast('Anchor Shrine');break;
  case 'reefExit':
   enterRegion('reef',23,8,'down');toast('Moonwake Reef  ·  Moon Gate');break;
  case 'keeper':
   if(progress.crest){showCrest();break}
   talk('marina',['Abyssalord has been holding this anchor together. That’s why we call it the Abyssal Sovereign.','Earn its trust in battle. Once the tide starts to turn, keep a close eye on your health.'],'Meet the guardian',()=>{progress.advice=true;remember();go('sovereign')});break;
  case 'sovereign':
   if(!progress.advice)talk('marina',['Just a moment, Seeker. Come and see me before you approach the guardian.'],'Talk to Marina',()=>go('keeper'));
   else talk('marina',[progress.crest?'The guardian remembers you. You can spar again whenever you like.':'The anchor is shaking. Guard to build Signal, then strike while the water is calm.'],progress.crest?'Rematch':'Start battle',()=>lineup('sovereign'));
   break;
  default:return false
 }
 return true
}
function showCrest(){
 if(!progress.crest)return;
 progress.message=true;remember();openPanel('medal')
}
function cinderCall(){
 if(chartBeta)return;
 talk('cinder',['Marina, your beacon just reached Ember Crater. Our anchor is burning through the rock.','Take your crest to the lift east of the reef sluice. Meet me in Emberfall square.'],'Return to the shrine',closePanel)
}
// A tile stores its open ends in clockwise order. Trace actual connections from the inlet.
const inlet=[3,0,1,2,5,8,7,6]; // west edge of the centre row to the bottom-left drain
const pipeSteps=[[0,-1],[1,0],[0,1],[-1,0]];
function conduit(a,b){
 const dx=b%3-a%3,dy=Math.floor(b/3)-Math.floor(a/3);
 return 1<<pipeSteps.findIndex(v=>v[0]===dx&&v[1]===dy)
}
const pipeAnswer=Array.from({length:9},(_,i)=>{
 const at=inlet.indexOf(i);
 if(at<0)return 0;
 return (at===0?8:conduit(i,inlet[at-1])) | (at===inlet.length-1?4:conduit(i,inlet[at+1]))
});
function rot(m){return (m<<1&15)|(m>>3)}
function openSluice(){
 const tiles=pipeAnswer.map((m,i)=>[1,2,3,6,7].includes(i)?rot(rot(rot(m))):m);
 openPanel('sluice',{tiles,turns:0,hint:-1})
}
function flow(tiles){
 let p=3,entry=3;const wet=[];
 while(p>=0&&p<=8&&!wet.includes(p)){
  let tile=tiles[p];if(!(tile&(1<<entry)))break;
  wet.push(p);
  const out=pipeSteps.findIndex((v,i)=>i!==entry&&tile&(1<<i));
  if(p===6&&out===2)return {wet,done:true};
  const [dx,dy]=pipeSteps[out],x=p%3+dx,y=Math.floor(p/3)+dy;
  if(x<0||x>2||y<0||y>2)break;
  p=y*3+x;entry=(out+2)%4
 }
 return {wet,done:false}
}
function twist(i){
 const d=modal;
 if(!d||d.type!=='sluice'||!d.tiles[i])return;
 d.tiles[i]=rot(d.tiles[i]);d.turns++;d.hint=-1;
 if(!flow(d.tiles).done)return;
 progress.low=true;remember();
 const old=world;world=chart('reef');
 openPanel('ebb',{old,started:now});sayLive('The causeway rises. The Moon Gate is open.')
}
function hintTurn(){
 const i=inlet.find(n=>modal.tiles[n]!==pipeAnswer[n]);if(i==null)return;
 twist(i);if(modal?.type==='sluice')modal.hint=i
}

const rivals={
 scorpionyx:{opponent:'Scorpionyx',title:'Glass Sanctum',hp:300,damage:15,heavy:50,move:'Venom Flood',reward:'Glass seed'},
 fenSpar:{opponent:'Virofang',title:'Riven · Glassfen',hp:195,damage:14,heavy:46,move:'Venom Flood',reward:'Reed whistle'},
 archon:{opponent:'Steelarchon',title:'The Old Foundry',hp:350,damage:17,heavy:54,move:'Magnet Slam',reward:'Brass key'},
 ironSpar:{opponent:'Ferravex',title:'Riven · Ironveil',hp:210,damage:15,heavy:42,move:'Magnet Slam',reward:'Pocket watch'},
 tempest:{opponent:'Tempestalon',title:'Eye of the Storm',hp:305,damage:17,heavy:49,move:'Crosswind',reward:'Sky Plume'},
 windSpar:{opponent:'Zephyris',title:'Riven · Skyreach',hp:179,damage:14,heavy:37,move:'Crosswind',reward:'Racing goggles'},
 titan:{opponent:'Frosttitan',title:'Keeper of the Ice',hp:260,damage:17,heavy:48,move:'Whiteout',reward:'Ice Prism'},
 snowSpar:{opponent:'Glacierfang',title:'Riven · Frostlock',hp:156,damage:15,heavy:38,move:'Whiteout',reward:'Silver skate'},
 raptor:{opponent:'Thundoraptor',title:'The Storm Keeper',hp:240,damage:15,heavy:47,move:'Overload',reward:'Storm Lens'},
 sparSky:{opponent:'Thundermaw',title:'Riven · Stormspire',hp:125,damage:13,heavy:36,move:'Overload',reward:'Racing pennant'},
 oak:{opponent:'Oaklord',title:'Keeper of the Roots',hp:211,damage:14,heavy:44,move:'Root Bind',reward:'Verdant Sigil'},
 ranger:{opponent:'Briarhorn',title:'Riven · Highbough',hp:112,damage:13,heavy:36,move:'Root Bind',reward:'Ranger Knot'},
 tyrant:{opponent:'Infernodrake',title:'Crater Tyrant',hp:205,damage:16,heavy:44,move:'Magma Surge',reward:'Ember Crown'},
 rivenReef:{opponent:'Riptalon',title:'Riven',hp:65,damage:13,heavy:31,move:'Riptide',reward:'West key'},
 nella:{opponent:'Voltrix',title:'Nella',hp:78,damage:15,heavy:35,move:'Thunderbolt',reward:'East key'},
 sovereign:{opponent:'Abyssalord',title:'Abyssal Sovereign',hp:175,damage:16,heavy:44,move:'Abyssal Tide',reward:'Tidal Crest'}
};
// Local preview stats are independent of the collection and award no EXP.
const fighterData={Tideclaw:{hp:116,power:18,burst:44,energy:28,guard:4}};
function lineup(id){
 if(chartBeta&&!['rivenReef','nella','sovereign'].includes(id))return;
 if(!Object.hasOwn(rivals,id)||progress.stage!==4)return;
 if(useHostArena())return startDuel(id);
 openPanel('lineup',{id})
}
function startDuel(id){
 if(chartBeta&&!['rivenReef','nella','sovereign'].includes(id))return;
 if(!Object.hasOwn(rivals,id)||progress.stage!==4)return;
 if(id==='scorpionyx'&&!springOpen(2)||id==='fenSpar'&&!progress.fen.arrived)return;
 if(id==='archon'&&!lineClear(2)||id==='ironSpar'&&!progress.iron.arrived)return;
 if(id==='tempest'&&!courseDone(2)||id==='windSpar'&&!progress.wind.arrived)return;
 if(id==='titan'&&!progress.ice.bridge||id==='snowSpar'&&!progress.ice.arrived)return;
 if(id==='raptor'&&!progress.storm.power||id==='sparSky'&&!progress.storm.arrived)return;
 if(id==='oak'&&!progress.wood.open||id==='ranger'&&!progress.wood.arrived)return;
 if(id==='tyrant'&&!progress.fire.bridge)return;
 const foe=rivals[id];
 if(useHostArena())return storyEncounter('duel:'+id,won=>{
  if(!won){closePanel();toast('Check your team’s HP. Return to '+foe.opponent+' to retry.');return}
  const result={id,foe,result:'win'};
  recordDuelVictory(result);
  duelNext(result)
 });
 const units=[{name:'Tideclaw',hp:fighterData.Tideclaw.hp}];
 openPanel('duel',{id,units,foe,idx:0,hp:foe.hp,turn:1,signal:25,dew:0,pending:null,until:0,result:'',log:foe.move==='Venom Flood'?'Attack twice to charge Bloom.':foe.move==='Magnet Slam'?'Guard the slam, then Strike to counter.':foe.move==='Crosswind'?'Dodge Crosswind to use Gale Dive.':foe.move==='Whiteout'?'Guard during Whiteout to heal.':foe.move==='Overload'?'Save 50 Signal to stop Overload.':foe.move==='Root Bind'?'Dodge on a Root Bind warning.':'Strike builds Signal. Guard heavy hits.',fx:null});
 sayLive(foe.title+' challenges you.')
}
function enraged(d){return ['tyrant','sovereign','oak','raptor','titan','tempest','archon'].includes(d.id)&&d.hp<=d.foe.hp/2}
function incoming(d){
 if(d.foe.move==='Venom Flood'){
  const heavy=d.turn%3===0;
  return {heavy,flood:heavy,damage:heavy?d.foe.heavy:d.foe.damage}
 }
 if(d.foe.move==='Magnet Slam'){
  const heavy=enraged(d)?d.turn%2===0:d.turn%3===2;
  return {heavy,magnet:heavy,damage:heavy?d.foe.heavy:d.foe.damage+(enraged(d)?2:0)}
 }
 if(d.foe.move==='Crosswind'){
  const heavy=enraged(d)?d.turn%2===0:d.turn%3===2;
  return {heavy,cross:heavy,damage:heavy?d.foe.heavy:d.foe.damage+(enraged(d)?2:0)}
 }
 if(d.foe.move==='Whiteout'){
  const heavy=enraged(d)?d.turn%2===0:d.turn%3===0;
  return {heavy,blizzard:heavy,damage:heavy?d.foe.heavy:d.foe.damage+(enraged(d)?2:0)}
 }
 if(d.foe.move==='Overload'){
  const heavy=enraged(d)?d.turn%2===0:d.turn%3===0;
  return {heavy,overload:heavy,damage:heavy?d.foe.heavy:d.foe.damage+(enraged(d)?3:0)}
 }
 const heavy=(d.id==='oak'||d.id==='tyrant')&&enraged(d)?d.turn%2===0:d.id==='nella'?d.turn%3===1:d.id==='sovereign'?(enraged(d)?d.turn%2===0:d.turn%3===0):d.turn%3===2;
 return {heavy,roots:heavy&&d.foe.move==='Root Bind',damage:(heavy?d.foe.heavy:d.foe.damage)+(enraged(d)?4:0)}
}
function tip(d){
 const p=fighterData.Tideclaw,danger=incoming(d);
 if(d.foe.move==='Venom Flood')return danger.flood?(d.dew===2?4:1):d.signal>=50?2:0;
 if(d.foe.move==='Magnet Slam'){
  if(d.counter&&d.hp<=p.power+45)return 0;
  if(danger.magnet)return 1;
  if(d.counter)return 0;
  return d.signal>=50?2:0
 }
 if(d.hp<=(d.signal>=50?p.burst:p.power)+(d.heat?12:0))return d.signal>=50?2:0;
 if(danger.cross||danger.roots)return 3;
 if(d.foe.move==='Overload'){
  if(danger.overload)return d.signal>=50?2:1;
  return d.signal>=85?2:0
 }
 if(danger.heavy)return 1;
 return d.signal>=50?2:0
}
function duelMove(i){
 const d=modal;
 if(d?.type!=='duel'||d.result||d.pending||now<d.until)return;
 if(!Number.isInteger(i)||i<0||i>4||i===4&&(d.foe.move!=='Venom Flood'||d.dew!==2)||i===2&&d.signal<50)return;
 const threat=incoming(d);
 if(i===3&&!threat.cross&&!threat.roots)return;
 const a=d.units[d.idx],p=fighterData[a.name];
 let hit=[p.power,0,p.burst,0,42][i];
 const counter=i===0&&d.counter;
 if(counter){hit+=45;d.counter=false}
 if(i===3&&threat.cross)hit=p.power*2;
 if(i===2&&threat.overload)hit+=15;
 if(hit&&d.heat){hit+=12;d.heat=false}
 d.signal=clamp(d.signal+[p.energy,28,-50,30,0][i],0,100);
 d.hp=Math.max(0,d.hp-hit);
 d.log=[a.name+' deals '+hit+' damage.',a.name+' guards.',book[a.name].special+' deals '+hit+' damage.',a.name+' leaps clear.'][i];
 d.fx=['strike','guard','burst','dodge'][i];d.since=now;d.until=now+(reduced?140:i===2?680:475);
 if(i===3&&threat.cross){
  d.fx='dive';d.log='Gale Dive deals '+hit+' damage.';d.until=now+(reduced?140:790)
 }
 if(counter){d.fx='repel';d.log='Rail Counter deals '+hit+' damage!';d.until=now+(reduced?140:790)}
 if(d.foe.move==='Venom Flood'){
  if(i===0||i===2)d.dew=Math.min(d.dew+1,2);
  if(i===4){
   d.dew=0;const healed=Math.min(18,p.hp-a.hp);a.hp+=healed;
   d.log='Bloom deals 42 damage. Tideclaw +'+healed+' HP.';
   d.fx='bloom';d.until=now+(reduced?140:760)
  }
 }
 d.pending={i,threat}
}
function recordDuelVictory(d){
 if(d.id==='scorpionyx')progress.fen.won=true;
 else if(d.id==='fenSpar')progress.fen.spar=true;
 else if(d.id==='archon')progress.iron.won=true;
 else if(d.id==='ironSpar')progress.iron.spar=true;
 else if(d.id==='tempest')progress.wind.won=true;
 else if(d.id==='windSpar')progress.wind.spar=true;
 else if(d.id==='titan')progress.ice.won=true;
 else if(d.id==='snowSpar')progress.ice.spar=true;
 else if(d.id==='raptor')progress.storm.won=true;
 else if(d.id==='sparSky')progress.storm.race=true;
 else if(d.id==='oak')progress.wood.victory=true;
 else if(d.id==='ranger')progress.wood.spar=true;
 else if(d.id==='tyrant')progress.fire.won=true;
 else if(d.id==='sovereign')progress.crest=true;
 else if(!progress.wins.includes(d.id))progress.wins.push(d.id);
 remember();sayLive('Victory. '+d.foe.reward)
}
function duelTick(d){
 if(!d.pending||now<d.until)return;
 const {i,threat}=d.pending;d.pending=null;
 if(!d.hp){
  d.result='win';d.fx=null;d.since=now;
  return recordDuelVictory(d)
 }
 const a=d.units[d.idx];
 const dodged=i===3&&(threat.roots||threat.cross);d.evaded=!!dodged;
 const interrupt=!!threat.overload&&i===2;
 const shelter=threat.blizzard&&i===1;
 const charge=threat.magnet&&i===1;
 const purify=threat.flood&&i===4;
 const cost=purify||charge||shelter||interrupt||dodged?0:i===1?fighterData[a.name].guard:threat.damage;
 a.hp=Math.max(0,a.hp-cost);
 d.turn++;
 d.since=now;d.until=now+(reduced?110:threat.heavy?750:490);
 d.fx=interrupt?'cancel':threat.heavy?'tide':'foe';
 d.log=(threat.heavy?d.foe.move:d.foe.opponent)+' hits for '+cost+'.'+(i===1?' Guarded!':'');
 if(shelter){
  const amount=Math.min(12,fighterData.Tideclaw.hp-a.hp);a.hp+=amount;
  d.fx='shelter';d.log=amount?'Sheltered! Recovered '+amount+' HP.':'Sheltered! No damage taken.'
 }
 if(interrupt)d.log='Overload stopped! No damage taken.';
 if(purify){d.fx='purify';d.log='Bloom stopped the flood! No damage.'}
 if(charge){d.counter=true;d.log='Magnet caught! Strike for +45 damage.';d.fx='catch'}
 if(dodged)d.log=threat.cross?'Gale Dive dodged the wind!':'Root Bind missed! +30 Signal.';
 if(d.id==='tyrant'&&threat.heavy&&i===1){d.heat=true;d.log='Heat stored! Next attack +12.'}
 if(!a.hp){d.result='loss';d.log='Watch the warning before each turn.';d.fx=null}
}
function duelNext(d){
 if(d.result==='loss'){lineup(d.id);return}
 if(['scorpionyx','fenSpar'].includes(d.id)){fenResult(d);return}
 if(['archon','ironSpar'].includes(d.id)){ironResult(d);return}
 if(['tempest','windSpar'].includes(d.id)){windResult(d);return}
 if(['titan','snowSpar'].includes(d.id)){polarResult(d);return}
 if(['raptor','sparSky'].includes(d.id)){skyResult(d);return}
 if(['oak','ranger'].includes(d.id)){treeResult(d);return}
 if(d.id==='tyrant'){
  if(progress.fire.crown){talk('cinder',['The guardian bows. Looks like you still have its trust.']);return}
  talk('cinder',['The lava is receding! Infernodrake has given you a piece of the anchor. Look at the way it catches the light.'],'Take the Ember Crown',rewardCrown);return
 }
 if(d.id==='sovereign'){talk('marina',['Look at the water. It’s following the moon again. The guardian has entrusted you with the Tidal Crest.'],'Take the Tidal Crest',showCrest);return}
 go(nextReef().target)
}
;

// ── emberfall.js ──
'use strict';
// Emberfall. The ash caldera, lift and two basalt terraces use a 16-pixel world grid.
function buildEmberfall(){
 const W=48,H=36,cv=tileCanvas(W*T,H*T),c=cv.getContext('2d'),r=pencil(c);
 const blocked=new Set(),surf=[],seed=prng(3442),n=k=>Math.floor(seed()*k),key=(x,y)=>x+','+y;
 const ink='#251f3e',coal='#382c49',lead='#55405a',iron='#755466',rust='#aa5556',gold='#fca746',lemon='#ffe192',cream='#fff8ce',red='#d1373f',flare='#ff6431',slate='#594f67';
 const grid=Array.from({length:H},()=>new Uint8Array(W));
 const at=(x,y)=>grid[y]?.[x]||0;
 function zone(x,y,X,Y,v=1){for(let j=y;j<=Y;j++)for(let i=x;i<=X;i++)grid[j][i]=v}
 function rect(x,y,w,h,col,rim=ink){
  r(x+1,y,w-2,h,rim);r(x,y+1,w,h-2,rim);r(x+1,y+1,w-2,h-2,col)
 }
 function oval(x,y,w,h,col){
  for(let j=-h;j<=h;j++){let a=Math.floor(w*Math.sqrt(1-j*j/(h+.3)**2));r(x-a,y+j,2*a+1,1,col)}
 }
 function glow(x,y,size,color){
  const g=c.createRadialGradient(x,y,0,x,y,size);g.addColorStop(0,color);g.addColorStop(1,'#ff5b2100');c.fillStyle=g;c.fillRect(x-size,y-size,size*2,size*2);
 }
 function basalt(x,y,w,h){
  // Chamfered boulders with reflected lava under their edges.
  oval(x,y,w+1,Math.max(3,h*.44|0),ink);oval(x,y-2,w,Math.max(2,h*.4|0),lead);
  for(let j=0;j<h;j++){
   const a=w-Math.floor(j*w*.28/h)-Math.max(0,j-h+4);
   if(a<2)continue;
   r(x-a,y-3-j,a*2,1,ink);r(x-a+1,y-3-j,a*1.45|0,1,coal);r(x-a+1,y-3-j,Math.max(1,a*.42|0),1,lead);
   if(j<4)r(x+a-2,y-3-j,1,1,rust)
  }
  let a=Math.max(1,(w*.7|0)-2);r(x-a,y-h-3,a*2,2,iron);r(x-a,y-h-3,a,1,'#dc8770');
 }
 function rockwall(x,y,h,wide=16){
  r(x,y,wide,h,ink);
  for(let i=0;i<wide;i+=4){
   const a=Math.max(1,h-3-n(5));r(x+i,y,3,a,seed()>.5?coal:lead);r(x+i,y,1,a-3,iron);
   r(x+i,y+a,3,1,'#c4473e');r(x+i,y+h-1,4,1,'#ff8435')
  }
  r(x,y,wide,4,coal);r(x+1,y,wide-3,3,iron);r(x+1,y,wide-4,1,'#df906d')
 }
 // Terraces, causeways and walkable patches.
 zone(4,12,29,21);zone(3,14,10,18);zone(11,10,27,11);zone(16,9,27,9);
 zone(24,13,30,22);zone(9,21,25,27);zone(7,23,11,27);zone(4,23,8,25);
 zone(7,26,17,29);zone(9,30,15,30);zone(14,28,18,28);zone(23,24,28,29);
 zone(19,27,23,29);zone(20,30,27,30);zone(34,8,38,10);zone(33,10,39,14);
 zone(35,13,41,18);zone(33,17,42,24);zone(34,25,44,28);zone(37,29,43,30);
 zone(39,15,43,22);zone(42,19,44,25);zone(31,19,32,21,2);zone(29,25,33,27,2);
 zone(11,19,30,21,3);zone(33,19,39,21,3);zone(18,17,22,24,3);zone(16,19,23,22,3);
 zone(12,18,16,18,3);zone(27,18,29,18,3);zone(5,23,8,25,3);zone(9,23,20,25,3);
 zone(11,20,13,24,3);zone(12,25,13,27,3);zone(20,23,22,28,3);zone(23,25,28,27,3);
 zone(35,9,37,14,3);zone(36,15,38,18,3);zone(34,25,38,27,3);zone(37,23,39,26,3);
 zone(19,12,21,17,3);zone(17,11,23,12,3);
 // Sky and layered mountain silhouettes.
 const sky=['#36214d','#513062','#77365e','#9e3f61','#d85357','#f37252','#ff914d','#ffad4c','#ffd26d','#ffe49a'];
 r(0,0,768,576,'#52304c');
 for(let i=0;i<10;i++)r(0,i*10,768,11,sky[i]);
 glow(298,62,93,'#ffa63ccc');oval(298,63,39,39,'#ffe99a');oval(298,63,34,34,'#fff9d5');
 for(let i=0;i<67;i++){
  const x=n(780)-38,y=n(74),l=n(61)+11;
  r(x,y,l,2,'#ffbe784d');r(x+6,y-2,l*.67|0,2,'#ff866f44');r(x+13,y-4,l>>2,2,'#d2647144')
 }
 for(let k=0;k<3;k++)for(let x=0;x<768;x+=2){
  const y=68+k*27+Math.sin(x*.044+k)*14+Math.cos(x*.073+k*.4)*6-Math.abs(Math.sin(x*.0192+k))*27+n(3);
  r(x,y,2,160,['#af475a','#753653','#4b274a'][k]);r(x,y,2,2,['#de6c5f','#b1525d','#7a3d53'][k]);
  if(Math.sin(x*.044+k)<.25)r(x,y+3,2,2+n(12),['#c65b5b','#944260','#61324e'][k])
 }
 function volcano(u,v,a){
  for(let i=0;i<160;i+=2){
   const w=Math.floor((25+i*.82+i*i*.003)*a)+n(4);
   r(u-w,v+i,2*w,2,'#47223e');
   for(let s of [-1,1])for(let k=0;k<7;k++){
    const dx=(w-6)*k/7;
    r(u+s*dx,v+i,Math.max(3,w/11|0),2,['#713248','#572443','#903446','#542240','#662446','#733050','#8c3a50'][k])
   }
  }
  glow(u,v,69,'#ff9327ed');
  for(let i=0;i<5;i++) {
   const x0=u+(i-2)*10*a;
   for(let j=0;j<155;j+=2){
    const x=x0+(i-2)*j*.36*a+Math.sin(j*.13+i*4)*a*3+n(3);
    r(x-2,v+j,7,2,'#ad3438');r(x-1,v+j,5,2,flare);r(x,v+j,2,2,j<25?lemon:gold)
   }
  }
  oval(u,v,25*a,4,red);oval(u,v-2,23*a,3,lemon);r(u-14*a,v-3,28*a,2,cream);
  for(let i=0;i<33;i++){const x=u+n(48)-24,y=v-n(v);r(x,y,1+n(2),1+n(4),seed()>.5?gold:flare)}
 }
 volcano(117,55,.68);volcano(419,34,1);volcano(709,71,.75);
 // Churning lava. Keep fire and the walkable path visually distinct.
 for(let y=153;y<576;y+=3)for(let x=0;x<768;x+=6){
  let v=Math.sin(x*.033+y*.087)+Math.cos(x*.024-y*.052)+Math.sin(y*.05)+seed()*.9;
  const co=['#942644','#c32e36','#e34325','#f75a22','#ff8124','#ffb42e','#ffc645'][Math.max(0,Math.min(6,Math.floor(v+3)))];
  r(x,y,6,3,co);if(n(3)===0)r(x,y+1,3+n(8),1,n(3)?'#ffc448':'#ffe378');
  if(!at(x>>4,y>>4)&&y>180&&n(35)===0)surf.push([x,y,seed()*6.28]);
 }
 for(let i=0;i<1100;i++){
  let x=n(770),y=155+n(436);
  if(at(x>>4,y>>4))continue;
  if(n(6)===0&&!at(x>>4,(y-27)>>4)&&!at((x-12)>>4,y>>4)&&!at((x+12)>>4,y>>4))basalt(x,y,n(11)+4,n(21)+6);
  else r(x,y,n(10)+3,2,n(3)?'#ffda4c':'#9e2632');
 }
 for(let i=0;i<48;i++){const x=i*16+6;basalt(x,172+n(10),12+n(7),18+n(23))}
 // Balcony faces and streams at either end.
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(at(i,j)&&!at(i,j+1)){
  rockwall(i*16,(j+1)*16-3,19+n(8));
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const a=at(i,j),x=i*16,y=j*16;
  if(!a){blocked.add(key(i,j));continue}
  if(a===2)continue;
  const paved=a===3;
  r(x,y,16,16,paved?'#8e5960':'#684353');
  if(paved){
   for(let k=0;k<2;k++)for(let l=0;l<2;l++){
    const u=x+l*8,v=y+k*8;r(u+1,v+1,7,7,['#c37e60','#cf8f6e','#d89971','#be7865'][n(4)]);r(u+1,v+1,7,1,'#efaf7a');
    if(n(5)===0)r(u+3,v+4,2,1,'#ac6363')
   }
  }else{
   r(x,y,16,16,['#97625a','#a66659','#99625d','#9c6359'][n(4)]);
   for(let q=0;q<11;q++)r(x+n(14),y+n(15),n(3)+1,1,n(3)?'#87535a':'#bf795f')
  }
  for(let [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const adj=at(i+dx,j+dy);
   if(adj===2||!(adj===0||paved&&adj===1))continue;
   const u=x+(dx===1?13:0),v=y+(dy===1?13:0);
   r(u,v,dx?3:16,dy?3:16,adj?'#945458':ink);r(u+1,v+1,dx?1:14,dy?1:14,adj?'#ecaf78':'#e5784f')
  }
 }

 const block=(x,y,w=1,h=1)=>{for(let i=x;i<x+w;i++)for(let j=y;j<y+h;j++)blocked.add(key(i,j))};
 function pipe(x,y,l){
  r(x,y,l,9,ink);r(x,y+1,l,6,'#af5a3b');r(x,y+1,l,3,gold);r(x,y+2,l,1,lemon);
  for(let i=0;i<l-3;i+=14){rect(x+i,y-2,5,12,iron);r(x+i+1,y,3,3,lemon)}
 }
 function banner(x,y){
  rect(x-2,y-29,5,30,lead);r(x,y-28,1,26,gold);r(x-2,y-30,5,3,lemon);
  for(let j=0;j<15;j++){
   const v=y-26+Math.sin(j*.45),s=j>11?2:0;
   r(x+2+j,v+s,1,12-2*s,ink);r(x+2+j,v+s,1,10-2*s,red);r(x+2+j,v+s+2,1,1,flare);
   if(j>3&&j<10)r(x+2+j,v+5+Math.abs(6-j),1,2,lemon)
  }
 }
 function lamp(x,y){
  rect(x-4,y-3,9,7,lead);rect(x-2,y-17,5,17,iron);r(x,y-16,1,14,gold);
  rect(x-5,y-27,11,14,ink);rect(x-4,y-25,9,11,flare);r(x-2,y-23,5,7,lemon);r(x-1,y-22,2,5,cream);
  r(x-6,y-27,13,3,ink);r(x-4,y-29,9,3,'#396273');r(x-1,y-31,3,3,lemon);glow(x,y-20,18,'#ffaf5277')
 }
 function bridge(x1,x2,y){
  const w=x2-x1;
  for(let i=0;i<w;i+=8){
   r(x1+i,y,8,48,ink);r(x1+i+1,y,7,48,slate);r(x1+i+1,y,1,48,iron);r(x1+i+2,y+2,1,42,'#ad8175');
   for(let v=5;v<43;v+=13)r(x1+i+4,y+v,2,2,ink)
  }
  for(let u of [y-3,y+42]){
   pipe(x1-3,u,w+6);
   for(let a of [x1-2,x2-5]){
    rect(a,u-7,9,15,lead);r(a+2,u-5,5,8,iron);r(a+2,u-4,5,2,lemon)
   }
  }
 }
 bridge(496,528,304);bridge(464,544,400);
 function crest(x,y,l){
  for(let i=-l;i<=l;i++){
   const w=l-Math.abs(i);
   r(x-w,y+i,2*w+1,1,i>0?'#e36834':lemon);
   if(w>=4)r(x-w+3,y+i,2*w-5,1,i<0?'#ea5027':'#b52240')
  }
 }
 // Compass rose in the plaza.
 for(const [w,col] of [[33,ink],[31,gold],[29,coal],[27,'#416371'],[24,ink],[23,'#38415c']])oval(328,330,w,w*.64|0,col);
 for(let j=-18;j<=18;j++){
  const w=Math.floor((18-Math.abs(j))**2/13);
  r(328-w,330+j,w*2+1,1,j<0?lemon:flare)
 }
 crest(328,330,10);
 function house(x,y,w,teal,large){
  const l=x-w/2,p=teal?['#14334c','#235068','#277687','#44adad','#98e0c7']:['#69223e','#ac392c','#e96d29','#f99c35','#ffdc79'];
  const h=large?68:56;
  r(l+2,y-4,w-3,10,'#45254091');rect(l+5,y-h+19,w-10,h-19,lead);
  for(let j=0;j<5;j++){
   r(l+7,y-j*7-7,w-14,1,coal);
   for(let i=0;i<w-18;i+=12)r(l+i+7+(j%2)*5,y-j*7-7,1,6,coal)
  }
  for(let s of [-1,1]){
   let a=x+s*(w/2-10);
   rect(a-4,y-36,8,36,coal);r(a-3,y-34,2,33,iron);
   for(let j=0;j<3;j++)r(a-4,y-9-j*10,8,2,gold);
   a=x+s*(w/2-23);
   rect(a-6,y-26,13,17,ink);r(a-4,y-24,9,13,flare);r(a-3,y-22,7,10,lemon);
   r(a,y-24,1,14,ink);r(a-4,y-19,9,1,ink);r(a-7,y-9,15,2,gold);
   glow(a,y-18,14,'#ffe06155');
  }
  rect(x-11,y-28,23,29,ink);rect(x-9,y-24,19,24,'#7d3938');r(x-7,y-23,15,23,'#31253e');
  r(x-7,y-23,2,23,flare);r(x+6,y-23,2,23,flare);rect(x-13,y-2,27,6,iron);r(x-11,y-1,23,2,lemon);
  rect(x+15,y-h-6,13,24,lead);rect(x+13,y-h-8,17,6,ink);r(x+14,y-h-7,15,2,'#ed9261');
  if(!teal)for(let j=0;j<6;j++){
   oval(x+21+j*2,y-h-12-j*5,4+j,4,'#dca0969f')
  }
  for(let j=0;j<h-33;j++){
   const d=Math.floor((h-34-j)*.49);
   r(l+d,y-h+j,w-d*2,1,ink);r(l+d+2,y-h+j,w-d*2-4,1,p[[1,3,3,2,2,0][j%6]]);
   if(j%6<4)for(let k=d+7;k<w-d-3;k+=7)r(l+k,y-h+j,1,1,p[1]);
   r(l+d+2,y-h+j,2,1,p[4]);r(x+w/2-d-4,y-h+j,2,1,p[4])
  }
  rect(l-1,y-36,w+2,6,ink);r(l+1,y-35,w-2,2,p[3]);
  rect(x-13,y-48,27,22,ink);rect(x-11,y-47,23,20,p[1]);r(x-11,y-28,23,2,lemon);
  for(let j=0;j<=17;j++){
   r(x-j,y-63+j,2*j+1,1,p[0]);if(j>3)r(x-j+3,y-63+j,2*j-5,1,p[2]);
   r(x-j,y-63+j,2,1,gold);r(x+j,y-63+j,2,1,gold)
  }
  if(teal){r(x-6,y-40,13,8,cream);r(x-6,y-34,13,3,gold);r(x-6,y-42,4,4,lemon);r(x-7,y-44,1,14,ink)}
  else {r(x-8,y-42,16,4,cream);r(x-5,y-38,10,3,gold);r(x-3,y-35,6,3,lemon);r(x-7,y-32,14,2,gold)}
  if(!large)r(l+9,y-7,w-18,8,ink)
 }
 function closed(i,j,w,t){
  house(px(i),j*16,w,t,false);block(i-2,j-4,5,5);pipe(px(i)-30,j*16-5,62)
 }
 closed(7,16,64,false);closed(24,13,64,true);closed(41,28,64,true);
 // Ore smelter with an insulated chimney.
 for(let p of [392,414]){
  rect(p-8,351,17,39,lead);r(p-6,352,4,35,iron);r(p+2,353,3,34,coal);
  for(let y of [351,367,381])rect(p-10,y,21,5,gold);
  for(let j=0;j<5;j++)oval(p+2*j,347-j*6,4+j,4,'#dca09699')
 }
 pipe(375,385,63);block(23,22,5,3);
 for(let [i,j,w,teal] of [[14,18,90,true],[28,18,90,false]]){
  house(px(i),j*16,w,teal,true);block(i-3,j-5,7,5)
 }
 // Upper stairways and basalt gate.
 for(const [x,y] of [[35,11],[36,15],[19,14]]){
  for(let j=0;j<8;j++){
   r(x*16,y*16+j*4,48,4,coal);r(x*16+2,y*16+j*4,44,3,iron);r(x*16+2,y*16+j*4,44,1,'#efab78')
  }
  for(let s of [x*16,x*16+45])r(s,y*16,3,32,'#ba5743')
 }
 block(33,4,7,5);
 for(let j=0;j<4;j++)for(let i=-4;i<=4;i++)basalt(584+i*13+n(5),100+j*12,14,27+n(14)-Math.abs(i)*4);
 for(let i=0;i<7;i++){
  const x=584,y=144,u=45-i*5;
  for(let j=0;j<2;j++){
   const v=u-j-1;
   for(let k=-v;k<=v;k++){
    const h=19+Math.floor(.93*Math.sqrt(v*v-k*k));
    r(x+k,y-h,1,h,[ink,gold,ink,iron,ink,flare,ink][i])
   }
  }
 }
 for(let j=0;j<6;j++){const w=14+j*2;r(584-w,134+j*2,2*w,2,j%2?ink:lead)}
 crest(584,86,12);
 for(let x of [541,627]){
  rect(x-6,99,13,45,ink);r(x-3,101,6,42,iron);
  for(let y of [98,111,136])rect(x-8,y,17,6,gold);lamp(x,112)
 }

 // The return gondola. Cables converge at the summit pulley.
 block(4,19,5,5);
 for(let j of [0,9])for(let x=0;x<107;x++){
  const y=277+Math.round(x*.428)+j;
  r(x,y,1,3,ink);r(x,y,1,1,iron)
 }
 for(let q of [-1,1]){
  const x=104+q*29;
  rect(x-4,327,9,59,lead);r(x-2,329,2,55,gold);
  for(let y of [336,361,378])rect(x-6,y,13,5,ink)
 }
 rect(72,323,65,9,iron);r(74,325,61,2,lemon);
 for(let col of [[10,ink],[8,gold],[6,coal],[3,lemon]])oval(104,324,col[0],col[0],col[1]);
 rect(101,332,7,9,ink);
 rect(80,338,49,39,ink);rect(82,340,45,35,red);rect(77,337,55,7,red);r(80,338,49,2,lemon);
 for(let i=0;i<3;i++){
  const x=84+i*14;rect(x,345,12,14,ink);r(x+1,346,10,12,'#247585');r(x+1,346,10,6,'#61bece');r(x+1,346,3,4,cream)
 }
 r(83,362,43,3,gold);r(83,372,43,2,flare);crest(104,365,6);
 rect(73,377,63,8,iron);r(75,378,58,2,lemon);
 // Foliage: copper firethorn, ash grass, abandoned basalt.
 function bush(x,y){
  oval(x,y,10,3,'#4d3046');
  for(let i=0;i<8;i++){
   const dx=n(13)-6,dy=n(8);
   const u=x+dx,v=y-4-dy;
   oval(u,v,5,5,'#772c43');oval(u,v-2,5,4,i%3?red:'#d34a27');oval(u-1,v-4,3,2,i%2?'#fc7c28':gold)
  }
 }
 for(let [i,j] of [[10,12],[9,13],[9,17],[5,18],[11,12],[17,11],[16,12],[18,14],[23,16],[25,18],[29,23],[28,24],[13,22],[15,22],[16,26],[18,26],[8,29],[16,29],[20,29],[22,28],[28,30],[42,18],[39,17],[34,14],[40,13],[39,11],[33,17],[42,23],[41,22],[37,29],[39,30],[34,28],[44,28],[7,22],[4,22],[5,20],[17,29],[34,23],[35,24],[39,23],[20,10],[21,10],[22,10]]){
  if(!at(i,j))continue;
  block(i,j);
  if(seed()>.4)bush(px(i),py(j));else basalt(px(i),py(j),9,9+n(6))
 }
 for(let [i,j] of [[9,22],[5,26],[15,26],[17,18],[18,22],[22,22],[23,18],[28,22],[30,18],[33,18],[40,21],[38,11],[34,11],[39,15],[18,16],[22,16]]){
  if(at(i,j)){block(i,j);lamp(px(i),py(j))}
 }
 for(let [i,j] of [[4,24],[9,26],[11,18],[30,22],[41,19],[36,28]]){
  if(at(i,j)){block(i,j);banner(px(i),py(j))}
 }
 for(let [x,y,w] of [[11,12,5],[22,14,3],[34,29,4],[42,18,2]]){
  pipe(x*16,y*16+4,w*16);
  block(x,y,w,1)
 }
 // Copper duct at the foundry, with two stone cooling towers.
 pipe(431,352,42);
 block(27,22,3);
 for(let u of [392,414]){
  rect(u-10,371,21,14,ink);rect(u-7,373,15,11,rust);
  r(u-5,376,11,7,flare);r(u-4,378,9,5,lemon);
  for(let i=-3;i<5;i+=3)r(u+i,375,1,8,ink);
  glow(u,381,13,'#ff9e395c')
 }
 function crystal(x,y){
  oval(x,y,9,4,ink);
  for(let j=-1;j<=1;j++){
   const a=x+j*5,b=y-14+Math.abs(j)*7;
   for(let k=-5;k<=7+(j===0?6:0);k++){
    const d=k<0?Math.round((5+k)*.66):3;
    r(a-d,b+k,d*2+1,1,'#183452');r(a-d,b+k,d+1,1,'#32969c');
    r(a-d,b+k,1,1,'#8affce')
   }
   r(a-2,b-2,1,6,'#daffdc')
  }
 }
 // The volcanic glass shelf catches the last light.
 for(let [a,b] of [[27,9],[27,10],[27,11],[27,12],[28,12],[29,12]]){
   block(a,b);basalt(px(a),py(b),10,8+n(12))
 }
 for(let [a,b] of [[9,27],[16,28],[28,12],[42,17],[41,19],[41,29],[3,14],[7,17],[13,11],[26,29],[34,13],[18,13],[19,26],[22,29],[40,16]]){
  if(!at(a,b))continue;
  block(a,b);crystal(px(a),py(b))
 }
 function garland(x,y,l){
  for(let k=0;k<=l;k++){
   const v=y+Math.round(9*Math.sin(k/l*Math.PI)),j=k%10;
   r(x+k,v,1,2,ink);
   if(k>1&&k<l-1&&j<9){
    const m=9-Math.round(Math.abs(j-4)*1.65);
    r(x+k,v+1,1,m+1,ink);r(x+k,v+1,1,m,[gold,'#52bca5',red,cream][Math.floor(k/10)%4]);
   }
  }
 }
 garland(296,243,64);garland(552,162,64);
 for(let [a,b] of [[14,23],[15,23],[15,24],[20,26],[21,26],[22,26],[35,20],[38,21],[12,26],[16,19],[27,20]]){
  for(let i=0;i<8;i++)r(a*16+n(15),b*16+n(14),2,1,'#ffdf7799')
 }
 // Brass seam across the stonemasons' plaza.
 for(let [x,y,w] of [[183,327,111],[362,327,134],[182,393,135],[321,423,144],[543,423,63]]){
  r(x,y,w,2,'#97515c');r(x,y+1,w,1,'#ffc47c');
  for(let j=x+8;j<x+w-2;j+=16)r(j,y-1,3,3,'#ffdf98')
 }
 // Distant ash and foreground peaks.
 for(let i=0;i<80;i++){
  const x=n(768),y=n(149);
  if(x>517&&x<650)continue;
  r(x,y,n(2)+1,2,lemon)
 }
 for(let y=538;y<602;y+=19)for(let x=-6;x<790;x+=17){
  basalt(x+n(10),y+n(7),14+n(6),13+n(20))
 }
 return {W,H,cv,blocked,decor:[],surf}
}
;

// ── lava-land.js ──
'use strict';
// Two connected floors of the Ember Crater mine. Stone and bridge cells
// share the same collision mask, including both banks of the molten channel.
function buildLavaCave(cooled=false){return emberDepths(false,cooled)}
function buildCaldera(){return emberDepths(true,false)}
function emberDepths(inner,cooled){
 const W=inner?21:39,H=inner?21:34,w=W*16,h=H*16,X=w/2;
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 let random=prng(inner?490:422);
 const n=a=>Math.floor(random()*a);
 const key=(x,y)=>x+','+y,blocked=new Set(),surf=[],paths=new Map();
 const ink='#1c132a',coal='#302442',slate='#544963',light='#9c8490',warm='#bf7160',
 brass='#bc6328',gold='#ffb54e',cream='#fff5aa',red='#e74520',hot='#ff8623',
 teal='#1789a8',ice='#78ffeb';
 function oval(x,y,a,b,k){
  for(let j=-b;j<=b;j++){
   const u=Math.round(a*Math.sqrt(1-j*j/(b+.2)**2));r(x-u,y+j,2*u+1,1,k)
  }
 }
 function glow(x,y,a,col){
  const grad=c.createRadialGradient(x,y,0,x,y,a);
  grad.addColorStop(0,col);grad.addColorStop(1,'rgba(0,0,0,0)');
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=grad;
  c.fillRect(x-a,y-a,a*2,a*2);c.restore()
 }
 function bolt(x,y){
  r(x-1,y-1,4,4,ink);r(x,y,2,2,brass);r(x,y,2,1,cream)
 }
 function plate(x,y,a,b,k){
  r(x,y,a,b,ink);r(x+1,y+1,a-2,b-2,k);r(x+1,y+1,a-2,1,gold);
  r(x+2,y+b-3,a-4,2,'#371c3c88')
 }
 function rock(x,y,a,b,f){
  // Basalt pillars have faceted edges and a reflected orange rim.
  const cap=f?['#773948','#573244','#371f39','#22172d']:['#534262','#3b304d','#33253e','#24192d'];
  const peak=Math.min(b,5+n(10));
  for(let j=0;j<b;j+=2){
   const m=Math.max(2,Math.round(a*(j<peak?.27+.73*j/peak:1-.14*Math.sin(j*.3))));
   const u=x-m,v=y-b+j;
   r(u-1,v,2*m+2,2,ink);r(u,v,m*2,2,cap[1]);r(u,v,Math.max(2,m*.4|0),2,cap[0]);
   r(x,v,m,2,cap[2]);r(x+(m*.54|0),v,Math.max(1,m*.42|0),2,cap[3]);
   if(j<peak)r(u,v,m+2,2,f?'#db6150':'#6a5973');
   if(j>b-6)r(u,v,m*2,2,'#1d122877');
   if(j>peak&&n(5)===1)r(x-n(m),v,2+n(3),1,cap[2])
  }
 }
 function gem(x,y,scale){
  glow(x,y-9,22,'#04698688');
  for(const [dx,b,s] of [[-6,14,-.36],[5,13,.41],[0,23,.08]]){
   const a=Math.ceil(b*scale);
   for(let j=0;j<a;j++){
    const m=Math.round(Math.min(1,(a-j)/7)*4*scale),u=x+dx+j*s,v=y-j;
    r(u-m-1,v,m*2+3,1,ink);r(u-m,v,m*2+1,1,teal);
    r(u-m,v,m,1,'#23cfcc');r(u-m,v,1,1,ice);
    if(j>a-7)r(u-m,v,m+1,1,'#cdffef');
   }
  }
  oval(x,y+1,12,2,coal);r(x-7,y,9,1,light);
  r(x+5,y-20,1,7,ice);r(x+2,y-17,7,1,cream)
 }
 function flame(x,y){
  glow(x,y-7,27,'#ff6b0e88');
  for(let j=0;j<17;j++){
   let l=6-Math.ceil(j*.32),u=x+2*Math.sin(j*.46);
   r(u-l,y-j,l*2+1,1,red);
   if(j<12)r(u-l+1,y-j,l*2-1,1,gold);
   if(j<9)r(x-1,y-j,3,1,cream)
  }
  plate(x-8,y,17,5,brass);r(x-5,y+5,11,3,ink);r(x-3,y+5,7,2,slate)
 }
 function cascade(x,y,b,a){
  glow(x,y+b*.56,Math.max(a*2,b*.6),'#c6391077');
  for(let dx=-a;dx<a;dx+=2){
   r(x+dx,y,2,b,['#f54720',hot,'#ffb323','#ffcc42'][n(4)]);
   r(x+dx,y+n(b*.54),1,n(b*.38),cream)
  }
  for(let i=0;i<8;i++)oval(x+n(a*2)-a,y+b+n(5),4+n(6),1,gold);
  r(x-a,y+b,2*a,2,cream)
 }
 // An unbroken molten lake lies below both maps. Flow lines follow
 // stepped sinusoids and white-hot seams split dark cooling rafts.
 r(0,0,w,h,'#c42522');
 for(let j=0;j<h;j+=3)for(let i=0;i<w;i+=4){
  const q=Math.sin(j*.19+Math.cos(i*.076)*1.9)+Math.sin(i*.13+j*.034)+Math.sin(i*.042-j*.06)+random()*.55;
  r(i,j,4,3,q<-1.5?'#7c2332':q<-.55?'#ae252c':q<.3?'#d93422':q<1?'#ef4823':q<1.9?'#ff751c':q<2.75?'#ffab28':'#ffda50')
 }
 for(let i=0;i<w*h/160;i++){
  const x=n(w),y=n(h);
  r(x,y,2+n(8),1,n(4)?'#ffdc616c':'#950e224d');
  if(n(5)===0){r(x+4,y-2,3,1,gold);r(x+6,y-3,6,1,gold)}
 }
 if(inner){
  // Light pours through the vent behind the guardian.
  r(0,0,w,116,'#4c1835');glow(X,69,160,'#ff5016');glow(X,76,75,'#ffb323');
  for(let i=0;i<110;i++)r(n(w),n(115),1+n(2),1+n(3),gold);
  for(let s of [-1,1])for(let i=0;i<9;i++){
   rock(X+s*(47+16*i),126+n(12),14+n(6),44+i*12+n(27),true)
  }
  for(const s of [-1,1]){
   cascade(X+s*104,36,109,10);cascade(X+s*128,67,85,4);
   for(let i=0;i<6;i++)rock(X+s*(134+n(38)),177+18*i,12+n(15),34+n(44),true)
  }
 }else{
  r(0,0,w,78,ink);
  for(let i=0;i<w+16;i+=16)rock(i,70+n(26),18+n(10),85+n(30),true);
  for(let i=0;i<w+16;i+=12)rock(i,89+n(14),12+n(9),21+n(27),false);
  for(const x of [82,223,393,532]){
   cascade(x,30,77,10);cascade(x+16,55,48,3);
   for(const s of [-1,1])rock(x+s*17,44,12,31,true)
  }
  for(let i=0;i<9;i++)for(let s of [-1,1]){
   let x=X+s*(116+n(151)),y=132+n(338);
   rock(x,y,12+n(8),18+n(22),true)
  }
 }
 for(let s of [-1,1])for(let j=0;j<h+30;j+=13){
  let x=s===1?w:0;
  rock(x+s*(n(16)-18),j,18+n(9),21+n(41),true)
 }
 for(let j=0;j<2;j++)for(let x=0;x<w+12;x+=14)
  rock(x,h+8*j,14+n(9),inner?18+n(11):24+n(37),true);
 function floor(x1,y1,x2,y2,type=1,bevel=false){
  for(let y=y1;y<=y2;y++)for(let x=x1;x<=x2;x++){
   if(bevel&&(x===x1||x===x2)&&(y===y1||y===y2))continue;
   paths.set(key(x,y),type)
  }
 }
 if(inner){
  floor(8,9,12,13);floor(5,12,15,17,1,true);floor(8,17,12,18);floor(9,19,11,19)
 }else{
  floor(15,4,23,7,1,true);
  floor(16,14,22,21,1,true);floor(17,21,21,29,1);floor(18,30,20,30);
  floor(5,9,11,16,1,true);floor(11,14,15,16,2);floor(16,15,16,16);
  floor(6,17,8,22,1);floor(5,21,11,25,1,true);
  floor(12,23,16,25,2);floor(17,23,18,25);
  floor(28,20,34,26,1,true);floor(22,22,27,24,2);
  floor(29,13,31,19);floor(27,11,33,15,1,true);
  floor(24,13,26,15,1);floor(22,15,24,16,2);
  floor(4,11,5,13);
  if(cooled)floor(18,8,20,13,3)
 }
 const has=(x,y)=>paths.has(key(x,y));
 // Seed each cell separately so cooling the bridge leaves the rest of
 // the masonry and crystals exactly where they were.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!has(x,y)){blocked.add(key(x,y));continue}
  random=prng((1+x+y*W)*6701);
  let u=x*16,v=y*16;
  if(!has(x,y+1)){
   r(u,v+16,16,9,ink);r(u,v+17,16,6,'#822e3e');
   for(let j=0;j<16;j+=4)r(u+j,v+17,2,3+n(5),'#46233c');
   r(u,v+25,16,2,hot);r(u,v+26,n(17),1,cream)
  }
  if(!has(x+1,y))r(u+16,v,2,16,hot);
  if(!has(x-1,y))r(u-2,v,2,16,hot)
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  const u=x*16,v=y*16,t=paths.get(key(x,y));if(!t)continue;
  random=prng((1+x+y*W)*9479);
  if(t===2){
   r(u,v,16,16,ink);
   for(let i=0;i<16;i+=8){
    r(u+i,v,7,16,n(3)?'#b66339':'#cf8350');r(u+i,v,1,16,'#f3ae64');
    for(let j=0;j<5;j++)r(u+i+1+n(5),v+n(12),1,4,'#702f3888')
   }
  }else{
   r(u,v,16,16,'#483547');
   for(let j=0;j<16;j+=8){
    const color=t===3?'#446978':['#766078','#6c596f','#836975'][n(3)];
    r(u,v+j,16,7,color);r(u,v+j,16,1,t===3?'#6faaa5':'#a58588');
    r(u+j,v+j,1,8,'#4a394c');r(u+j+1,v+j+1,5,1,'#ffcc9a57');
    for(let a=0;a<4;a++)r(u+n(14),v+j+2+n(4),2,1,'#30244258')
   }
  }
  for(let [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
   if(has(x+dx,y+dy))continue;
   const sx=u+(dx>0?13:0),sy=v+(dy>0?13:0);
   r(sx,sy,dx?3:16,dy?3:16,ink);r(sx+1,sy+1,dx?2:15,dy?2:15,t===2?brass:warm);
   r(sx,sy,dx?1:16,dy?1:16,t===2?gold:'#f39760');
   if(t===2&&dy!==0){bolt(sx+2,sy-1);bolt(sx+10,sy-1)}
  }
 }
 random=prng(74692);
 for(let i=0;i<Math.floor(w*h/500);i++){
  const x=34+n(w-68),y=(inner?114:110)+n(h-(inner?142:164));
  const a=x>>4,b=y>>4;
  const phase=random()*6.28;
  if(!has(a,b)&&!has(a,b-1)&&!has(a+1,b)&&!has(a-1,b))surf.push([x,y,phase])
 }

 function steps(u,v){
  r(u-21,v,42,18,ink);
  for(let j=0;j<3;j++){r(u-20,v+j*6,40,4,slate);r(u-20,v+j*6,40,2,light)}
 }
 function rune(x,y,a){
  oval(x,y,a,Math.floor(a*.68),ink);oval(x,y,a-2,Math.floor(a*.68)-2,brass);
  oval(x,y,a-4,Math.floor(a*.68)-4,'#34344d');
  for(let j=-a*.43;j<=a*.43;j++){
   const k=Math.floor((a*.43-Math.abs(j))*.83);
   r(x-k,y+j,k*2+1,1,gold);r(x-k,y+j,k,1,cream)
  }
  for(let j=0;j<8;j++)bolt(x+Math.cos(j*.785)*(a-4),y+Math.sin(j*.785)*(a*.68-3))
 }
 function pylon(x,y,tall){
  const a=tall?53:33;
  plate(x-11,y-6,22,8,slate);plate(x-8,y-a,16,a-5,coal);
  r(x-6,y-a+2,3,a-10,light);r(x+4,y-a+2,2,a-10,'#7b4350');
  r(x-1,y-a+7,2,a-20,hot);r(x,y-a+7,1,9,cream);
  plate(x-10,y-a-3,20,7,slate);
  flame(x,y-a-8)
 }
 const hold=(a,b)=>blocked.add(key(a,b));
 if(inner){
  steps(X,154);steps(X,267);rune(X,231,40);
  for(let s of [-1,1]){
   pylon(X+s*53,181,true);pylon(X+s*102,257,true);
   gem(X+s*78,190,1.05);gem(X+s*96,290,.8);
   pylon(X+s*53,305,false);
   for(let j=0;j<6;j++)rock(X+s*(40+j*20),342,17,22+n(21),false)
  }
  steps(X,302);steps(X,320)
 }else{
  function timber(u,v,span){
   for(let s of [-1,1]){
    let a=u+s*(span/2-5);
    plate(a-5,v-47,10,46,'#8d4935');r(a-3,v-45,2,38,'#df8a49');
    for(let j=0;j<17;j++)r(a-s*j-2,v-26-j,5,5,'#6d3730');
    plate(a-7,v-8,14,8,slate);bolt(a-1,v-5)
   }
   plate(u-span/2-4,v-50,span+8,8,'#985436');
   r(u-span/2,v-47,span,1,'#d58c50');
   for(let s of [-1,1])bolt(u+s*(span/2-5),v-47);
   r(u-1,v-42,2,8,ink);plate(u-4,v-35,9,11,brass);r(u-2,v-33,5,7,cream);
   glow(u,v-29,15,'#ee650095')
  }
  function pipe(x,y,end,vertical){
   const a=vertical?8:end,b=vertical?end:8;
   r(x,y,a,b,ink);r(x+1,y+1,a-2,b-2,brass);
   r(x+2,y+2,vertical?2:a-4,vertical?b-4:2,gold);
   for(let j=3;j<end;j+=22)plate(x+(vertical?-2:j),y+(vertical?j:-2),vertical?12:5,vertical?5:12,slate)
  }
  function valve(a,b,main){
   const x=px(a),y=b*16-19;
   for(let i=-1;i<=1;i++)for(let j=1;j<=2;j++)hold(a+i,b-j);
   plate(x-23,y-18,46,37,slate);plate(x-20,y-14,40,30,coal);
   for(let s of [-1,1]){
    bolt(x+s*19,y+14);bolt(x+s*19,y-15);
    r(x+s*19-1,y-7,3,16,ink);r(x+s*19,y-6,1,13,ice);
   }
   oval(x,y,17,17,ink);oval(x,y,15,15,main?teal:brass);
   oval(x,y-1,14,14,main?ice:gold);oval(x,y,12,12,ink);oval(x,y,10,10,coal);
   for(let i=0;i<6;i++){
    let t=i*Math.PI/3+(main?.5:0);
    for(let p=2;p<14;p++)r(x+Math.sin(t)*p-1,y+Math.cos(t)*p-1,3,3,main?teal:hot)
   }
   oval(x,y,7,7,ink);oval(x,y,5,5,main?ice:gold);r(x-2,y-2,5,4,slate);
   r(x-1,y-2,2,3,cream);r(x-22,y+18,44,2,ink);
   plate(x-9,y-24,18,6,slate);r(x-6,y-22,12,2,main?ice:gold)
  }
  pipe(100,167,108,false);pipe(200,167,33,true);pipe(200,194,57,false);
  pipe(371,241,52,false);pipe(415,241,110,true);pipe(415,343,129,false);
  for(const [a,b] of [[204,171],[204,198],[419,245],[419,347]]){
   plate(a-6,b-6,12,12,slate);bolt(a-1,b-1)
  }
  pipe(251,241,126,false);
  for(let x of [250,370])pipe(x,151,95,true);
  for(let x of [252,372]){
   pylon(x,158,false);pylon(x,224,false);
   if(cooled){
    const u=x<X?291:330;
    r(u,128,3,96,coal);r(u+1,128,1,96,teal);
    for(let y=136;y<224;y+=16){
     plate(u-2,y-3,7,8,slate);r(u,y-1,3,3,ice);glow(u,y,10,'#39cfff67')
    }
   }
  }
  for(const [a,b] of [[8,12],[19,17],[31,23]]){
   valve(a,b,a===19);rune(px(a),py(b+1),15)
  }
  for(const [a,b] of [[8,23],[30,13]]){
   timber(px(a),py(b),60);
   for(let i=-1;i<=1;i++)hold(a+i,b);
   gem(px(a)-18,py(b),.88);gem(px(a)+18,py(b),.62)
  }
  for(const [a,b] of [[5,15],[11,10],[8,25],[17,18],[21,19],[28,25],[34,22],[33,14],[27,12],[15,29],[23,29],[13,8],[26,7],[10,19]]){
   hold(a,b);gem(px(a),py(b),.79+n(4)*.13)
  }
  for(let s of [-1,1]){
   pylon(X+s*33,467,false);hold(19+s*2,29);
   pylon(X+s*62,99,true);hold(19+s*4,5)
  }
  for(let j=4;j<=5;j++)for(let a=16;a<=22;a++)hold(a,j)
  // The door is framed in hot brass and reads against cold blue basalt.
  oval(X,58,40,43,ink);r(X-40,58,81,39,ink);
  for(const [a,b,k] of [[35,37,brass],[32,34,gold],[30,32,coal],[27,29,slate],[24,26,ink]]){
   oval(X,58,a,b,k);r(X-a,58,2*a+1,38,k)
  }
  for(let s of [-1,1]){
   plate(X+s*33-8,45,16,51,slate);plate(X+s*33-11,39,22,9,brass);
   plate(X+s*33-11,88,22,8,brass);r(X+s*33-2,51,4,34,ink);r(X+s*33-1,51,2,34,hot);
   flame(X+s*33,32)
  }
  rune(X,25,16);
  for(let j=0;j<6;j++)r(X-22,95-j*6,45,2,['#cf875b','#a45d52','#683d48','#4a2f42','#372137','#2d1b32'][j]);
  steps(X,101);steps(X,324);steps(X,415);steps(X,477);steps(X,495);
 }
 return {W,H,cv,blocked,decor:[],surf}
}
;

// ── pyro.js ──
'use strict';
// Original Ember Crater field sprites. Pixel outlines are rasterised only when
// a new joint pose is used. Feet are the ground anchor of both silhouettes.
const {drawTyrant,drawBlazetail}=(()=>{
 const colors={
  '#':'#110e21',d:'#23192b',n:'#322433',m:'#493242',l:'#6b4b54',s:'#91717a',
  G:'#83442a',g:'#bc6c27',o:'#e59d36',Y:'#ffce67',y:'#ffedab',W:'#fff6cf',
  r:'#782026',R:'#b73324',a:'#ea4620',A:'#ff7b1e',F:'#ffda3d',h:'#fffbc4',
  b:'#542622',B:'#93412d',C:'#c76438',D:'#f18d52',v:'#411e60',p:'#782bac',
  P:'#b647ec',q:'#f58dff',S:'#aa8495',w:'#f0cfba'
 };
 const cache=new Map();
 function make(width,height,cx,cy,paint,args){
  const pixels=Array(width*height);
  let ox=0,oy=0;
  const shift=(x=0,y=0)=>{ox=x;oy=y};
  function dot(k,x,y){x+=ox;y+=oy;if(x>=0&&x<width&&y>=0&&y<height)pixels[y*width+x]=k}
  function line(k,x,y,u,v){
   const dx=Math.abs(u-x),dy=-Math.abs(v-y),ax=x<u?1:-1,ay=y<v?1:-1;
   let error=dx+dy;
   for(;;){dot(k,x,y);if(x===u&&y===v)break;
    const e=2*error;if(e>=dy){error+=dy;x+=ax}if(e<=dx){error+=dx;y+=ay}
   }
  }
  function stroke(k,...a){for(let j=2;j<a.length;j+=2)line(k,a[j-2],a[j-1],a[j],a[j+1])}
  function poly(k,edge,...a){if(a.length%2)throw Error(JSON.stringify(a));
   let top=95,bottom=-5;
   for(let i=1;i<a.length;i+=2){top=Math.min(top,a[i]);bottom=Math.max(bottom,a[i])}
   for(let y=top;y<bottom;y++){
    const xs=[];
    for(let i=0;i<a.length;i+=2){
     const j=(i+2)%a.length,x0=a[i],x1=a[j],y0=a[i+1],y1=a[j+1];
     if((y0>y)===(y1>y))continue;
     xs.push(Math.round(x0+(x1-x0)*(y-y0)/(y1-y0)));
    }
    xs.sort((a,b)=>a-b);
    for(let j=0;j<xs.length;j+=2)for(let x=xs[j];x<=xs[j+1];x++)dot(k,x,y)
   }
   stroke(edge||k,...a,a[0],a[1])
  }
  const fill=(k,...a)=>poly(k,null,...a), rim=(k,...a)=>poly(k,'#',...a);
  function oval(k,x,y,w,h){
   for(let j=-h;j<=h;j++){
    const half=Math.floor(w*Math.sqrt(1-j*j/((h+.28)*(h+.28)))+.3);line(k,x-half,y+j,x+half,y+j)
   }
  }
  paint({dot,line,stroke,rim,fill,oval,shift},...args);
  const list=[];
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   const k=pixels[y*width+x];if(!k)continue;
   const a=x;while(x+1<width&&pixels[y*width+x+1]===k)x++;
   list.push([a-cx,y-cy,x-a+1,colors[k]])
  }
  return list
 }
 function stamp(c,x,y,flip,w,h,key,pose,args){
  const id=key+args.join('/');
  if(!cache.has(id)){
   if(cache.size>=128)cache.delete(cache.keys().next().value);
   cache.set(id,make(w,h,w>>1,h-1,pose,args));
  }
  const col=c.fillStyle;
  x=Math.round(x);y=Math.round(y);
  for(const [dx,dy,span,k] of cache.get(id)){
   c.fillStyle=k;c.fillRect(x+(flip?-dx-span:dx),y+dy,span,1)
  }
  c.fillStyle=col
 }
 function drake({dot,line,stroke,rim,fill,oval,shift},bob,wing,lift,flame,blink){
  const glow=flame===1?'F':'A';
  const seam=(...p)=>{stroke('a',...p);stroke(glow,...p)};
  function fang(x,y,u,v,w=3){
   rim('g',x-w,y,x-w+1,y-2,u,v,x+w-1,y-2,x+w,y);
   fill('o',x-w+1,y-1,u,v+1,x+1,y-2);
   stroke('Y',x-w+1,y-1,u,v+1)
  }
  function talon(x,y,dx=0){
   rim('g',x-2,y,x,y-2,x+2,y,x+dx+1,y+3,x+dx+1,y+5,x+dx-2,y+3);
   fill('Y',x-1,y,x,y-1,x+1,y,x+dx,y+3);dot('y',x,y)
  }
  // Wing membranes articulated at the shoulder, elbow and wingtips.
  const a=8+wing,z=39-wing;
  rim('d',43,33,40,20,34,a+5,26,a+2,32,a-1,40,a+2,52,18,58,36);
  fill('r',35,a+4,42,a+6,53,22,53,34,46,27);
  fill('R',39,a+6,45,a+9,49,25,46,25);
  stroke('m',32,a+1,40,a+3,49,16);
  stroke('#',36,a+4,43,23,44,31);
  fang(30,a+3,34,a-3,4);
  const j=4+wing;
  rim('d',43,36,48,23,51,19,50,j+4,47,j+2,53,j-1,60,j-1,64,j+1,73,j+2,80,j+5,84,j+9,82,j+9,89,19,93,29,94,z+3,90,35,87,32,83,31,81,34,80,z+5,77,37,72,33,69,34,67,z+1,64,37,60,37,56,z+4,51,46);
  fill('r',52,j+4,60,j+3,76,j+7,87,19,91,29,92,36,87,31,82,30,80,34,79,39,74,33,69,32,67,38,63,35,59,36,54,40,48,35,55,23);
  fill('R',58,j+5,74,j+8,84,19,89,28,86,25,81,24,79,31,75,28,69,27,67,30,61,28);
  fill('a',64,j+8,78,16,86,25,83,23,78,21,75,23);
  fill('R',59,18,68,28,61,25,58,28,54,36,56,27);
  fill('a',61,24,68,31,62,29,60,32);
  rim('n',45,33,50,23,54,20,50,j+3,54,j+2,60,17,59,29,56,26,53,29,50,36);
  stroke('l',46,31,51,24,55,21,53,j+4);
  rim('n',55,j+3,72,18,76,19,79,37,79,z+3,74,28,70,22);
  stroke('s',59,j+6,73,18,75,19,78,33);
  stroke('m',54,j+1,66,j+3,75,j+4,82,j+8);
  stroke('s',58,j,63,j+1,67,j+3,75,j+4);
  fang(51,j+3,57,j-4,5);fang(79,z+6,79,z+2,2);dot('Y',79,z+7);
  // Rear limbs and jointed, barbed tail.
  rim('d',37,45,47,49,46,61,42,65,43,68,40,71,28,70,32,66,37,65,38,61,34,56);
  fill('n',36,49,42,51,43,56,39,60,35,56);seam(36,57,38,55,42,54);
  for(let i=0;i<3;i++){let x=29+i*3;rim('g',x,68,x+2,66,x+2,69,x-2,71);dot('Y',x,68)}
  shift(0,lift);
  rim('n',62,47,75,51,83,56,88,55,89,51,86,45,91,47,94,53,93,58,88,63,82,65,73,63,63,57);
  fill('B',70,57,82,61,89,59,85,63,78,63);
  stroke('l',72,51,82,57,88,56);
  seam(72,56,76,57,79,61,86,60,90,57,91,52);seam(86,60,84,56);
  fang(76,54,80,49);fang(83,57,87,51);fang(89,55,94,48,3);fang(89,50,86,43,3);
  shift();
  // Shoulder, chest and throat plates.
  rim('n',25,36,32,26,44,27+bob,52,34+bob,64,40,71,43,76,50,74,59,67,63,58,61,52,59,45,56,35,51,30,46);
  fill('b',28,35,33,32,42,40,51,48,67,58,65,62,56,60,44,55,34,49);
  fill('B',28,35,32,34,40,40,56,55,45,54,34,48);
  fill('C',31,35,38,40,36,45,32,41);fill('D',31,35,37,39,36,41);
  for(let i=0;i<4;i++)stroke('b',31+i*2,38+i*3,36+i*3,41+i*3,41+i*3,38+i*4);
  fill('m',34,29,42,29,50,35,43,38,38,38);
  seam(31,31,36,32,40,31,43,36,39,42,36,47,32,43);
  seam(43,36,48,37,53,40,57,48);stroke('F',39,42,36,47,34,45);
  for(let i=0;i<4;i++){let x=55+i*5,y=38+i*3;fang(x,y,x+5,y-5)}
  fill('G',53,38,57,37,62,40,57,40);
  stroke('l',54,38,60,40,65,41,69,44);
  // Far front leg.
  rim('d',31,38,36,47,33,52,29,55,26,61,26,67,23,71,14,70,12,67,14,61,19,54,23,50,24,44);
  fill('m',23,51,29,50,26,55,23,56,18,63,15,63);
  fill('n',17,63,21,60,25,64,24,68,19,67);
  seam(16,63,19,58,23,57,24,54,21,52);seam(23,57,26,59);
  fill('n',23,51,26,45,31,40,33,45,29,50);
  stroke('l',24,49,27,44,30,42);
  seam(27,44,27,48,30,50);stroke('m',25,56,26,59,24,64);
  fang(21,52,24,47,3);fang(15,60,16,54,2);
  talon(14,68,-1);talon(18,69,0);talon(22,68,1);talon(26,66,1);
  // Near hind leg.
  rim('n',60,45,65,43,71,45,76,51,77,57,79,62,82,66,84,71,69,71,67,68,69,63,65,60,60,58,57,53);
  fill('m',61,47,68,45,72,48,74,55,69,57,64,55);
  fill('d',69,57,75,55,78,63,74,61,71,65);
  stroke('l',64,45,68,45,72,48,75,53);stroke('l',72,64,76,65,80,69);
  seam(64,45,67,50,66,55,62,55);seam(66,55,70,58,72,61);
  talon(70,69,0);talon(75,69,1);talon(80,68,3);
  // Near foreleg. Sharp gold bracers and obsidian plates.
  rim('d',41,36,47,32,54,35,58,42,58,47,62,51,57,62,55,67,56,72,52,74,38,73,37,70,40,65,45,60,47,53,49,49,44,48,40,43);
  fill('m',42,39,46,34,52,35,54,39,50,41,45,40);
  fill('n',43,41,49,41,53,43,51,48,46,46);
  stroke('l',43,38,47,34,52,35,55,39);stroke('#',41,41,49,40,55,45);
  fill('m',47,54,53,49,59,47,56,53,50,58);fill('l',48,54,56,49,51,54);
  stroke('#',46,58,52,56,56,52);
  fill('n',40,67,47,60,54,59,55,69,50,66,47,69,44,66);
  stroke('l',38,70,42,65,46,64);stroke('m',46,68,51,64);
  seam(47,34,51,37,50,41,53,44,51,50,53,55,49,59,46,64);
  seam(53,44,57,43);seam(53,55,56,56,59,53);dot('F',51,50);
  fang(43,36,48,28,4);fang(55,37,59,33,3);fang(58,54,62,46,3);fang(55,61,59,55,3);
  fill('g',54,60,57,58,56,64,54,62);stroke('Y',54,60,56,59);
  stroke('l',45,46,48,47,50,47);
  stroke('l',43,66,47,65,47,67);stroke('m',50,61,53,65);
  stroke('A',46,63,43,64);
  talon(38,71,-2);talon(42,72,-1);talon(48,72,0);talon(53,71,1);
  // Brow, lower jaw and articulated stream of fire.
  shift(0,bob);
  rim('n',12,30,18,25,23,23,31,23,37,27,33,31,28,33,22,38,16,41,17,37,22,33,16,33,13,35);
  fill('R',15,33,23,32,20,36,16,38);
  stroke('C',15,32,23,31,25,32);stroke('m',18,38,24,34,28,33);
  for(const x of [14,17,20]){dot('y',x,33);dot('W',x,34);dot('y',x+2,37-(x-14)/3)}
  fill('l',18,27,22,24,29,24,24,27);
  stroke('s',13,30,18,26,22,25);stroke('G',24,28,32,25,34,26,29,29);
  stroke('Y',25,28,32,25);
  fang(23,25,28,19,2);fang(29,25,36,17,3);fang(35,26,41,21,3);fang(39,30,44,26,3);
  stroke('#',16,31,18,29,23,28,27,26);dot('#',14,30);
  if(!blink){stroke('a',18,30,22,28);stroke('F',19,30,21,29);dot('W',21,29)}
  stroke('y',16,37,17,38);dot('a',21,34);dot('h',20,29);
  const tip=2+flame;
  rim('a',17,35,12,34,8,32,10,35,4,34,0,32,tip,37,0,40,7,38,5,42-flame,12,39,16,37);
  fill('A',16,35,12,35,9,36,4,35,6,37,3,38,10,37,9,40,13,38);
  fill('F',16,35,13,36,9,35,12,37,7,37,12,38,16,36);stroke('h',13,36,16,35);
  dot('A',4,31+flame);dot('F',2,41+flame);dot('Y',1,30+flame);
 }
 function wolf({dot,line,stroke,rim,fill,oval,shift},g,b,f,blink){
  const d=g===0?0:g===1?1:-1;
  rim('v',10,13,11,16,8+d,19,6+d,21,8+d,21,13,17,13,13);
  rim('v',17,13,19,16,16-d,19,15-d,20,18-d,20,21,16,19,12);
  shift(0,b);
  rim('n',5,10,3,8,5,8,6,6,7,9,12,7,17,9,22,12,20,16,17,14,14,13,12,15,9,13,8,16,5,13,1,14,0,13,3,11);
  fill('v',6,10,7,8,10,8,6,12);
  stroke('p',5,10,7,9);dot('R',3,12);if(!blink)dot('Y',4,12);
  fill('S',1,13,8,11,10,14,9,13,8,16,6,13);
  stroke('W',2,13,4,13,6,12);stroke('w',6,12,8,14);
  stroke('R',10,9,13,11,13,13);stroke('A',17,10,19,11,19,13);
  rim('a',7,8,10,5,9,7,13,5,12,7,17,6,16,7,20,9,22,7,21,4,19,5,17,4,15,5,17,2+f,21,1+f,24,4,25,7,23,12,21,12,16,9,12,8);
  fill('A',8,8,12,6,11,8,15,7,17,8,21,10,23,7,21,2+f,17,3+f,21,2+f,24,6,23,10,21,11,16,8);
  stroke('Y',19,3+f,22,4+f,23,8,21,10,18,9);dot('W',22,7);
  stroke('p',5,9,8,6);stroke('a',4,10,6,9);dot('Y',4,12);
  stroke('r',11,10,14,12);dot('a',13,11);stroke('m',15,11,17,12);stroke('w',6,12,9,11);
  stroke('Y',10,8,13,7);dot('F',21,10);dot('W',2,13);
  if(blink)dot('#',4,12);
  shift();
  rim('v',9,12+b,10,15,8,18,4-d,22,1-d,22,3-d,20,6,18,7,15);
  stroke('p',8,16,6,19,3-d,21);dot('q',4-d,21);
  rim('v',18,13+b,21,14+b,22,18,23+d,21,24+d,22,20+d,22,19+d,20,20,18,17,15);
  stroke('p',21,18,21+d,20,23+d,21);dot('q',22+d,21)
 }
 return {
  drawTyrant(c,x,y,t=0){
   const v=t/413;
   stamp(c,x,y,false,96,79,'dragon',drake,[Math.round(Math.sin(v)),Math.round(Math.sin(v*.82)),Math.round(Math.sin(v+1)),Math.floor(t/123)%3,t%3900>3770])
  },
  drawBlazetail(c,x,y,dir='left',walk=0,t=0){
   const gait=walk?1+Math.floor(t/136)%2:0;
   const col=c.fillStyle;c.fillStyle='#170d324a';c.fillRect(Math.round(x)-9,Math.round(y)-2,18,3);c.fillStyle=col;
   stamp(c,x,y,dir==='right',26,24,'wolf',wolf,[gait,Math.floor(t/(walk?136:375))%2,Math.floor(t/149)%2,t%3550>3450])
  }
 }
})();
;

// ── crater.js ──
'use strict';
// Chapter 4 advances through the same world as the other journeys.
const fireSpecies=['Emberfang','Blazetail'];
const roamers=fireSpecies.map((kind,i)=>{
 const [x,y]=i?[36,21]:[12,28];
 return {x,y,kind,i,type:'wild',action:'Meet',home:{x,y},dir:'left',t:0,phase:0,next:i*350}
});
const emberDoors=[
 {x:14,y:18,kind:'lodge',w:90,h:78,name:'Ash Inn'},
 {x:28,y:18,kind:'smithy',w:90,h:78,name:'Forge'}
];
const fireNPC=[{x:20,y:20,kind:'cinder',skin:'cinder'}];
const emberStops={ember:[8,24],mine:[19,28],heart:[10,17]};
const liftStop={type:'site',kind:'upLift',name:'Crater lift',x:29,y:16,action:'Ride',w:56,h:42};
function flameMap(id=region()){return Object.hasOwn(emberStops,id)}
function wanderers(){return roamingHerd().filter(o=>!progress.field?.wild.includes(o.kind))}
function roamingHerd(){return scene==='fen'?fenHerd:scene==='iron'?ironHerd:scene==='reach'?windHerd:scene==='pass'?snowHerd:scene==='spire'?flashHerd:scene==='wood'?leafHerd:scene==='ember'?roamers:scene==='coast'?shoal:[]}
function hasPyro(){return fireSpecies.some(k=>progress.sightings.includes(k))}
function teamNames(){return progress.stage>0?['Tideclaw']:[]}
function newExpedition(){
 return {arrived:false,briefed:false,gloves:false,vents:[],bridge:false,won:false,crown:false,helped:false}
}
function restoreExpedition(data,eligible){
 const f=newExpedition(),v=data?.fire;
 if(!eligible||!v||v.arrived!==true)return f;
 f.arrived=true;f.briefed=v.briefed===true;
 f.gloves=f.briefed&&v.gloves===true&&Array.isArray(data.sightings)&&fireSpecies.some(k=>data.sightings.includes(k));
 f.vents=['westVent','eastVent'].filter(k=>f.gloves&&Array.isArray(v.vents)&&v.vents.includes(k));
 f.bridge=f.vents.length===2&&v.bridge===true;
 f.won=f.bridge&&v.won===true;f.crown=f.won&&v.crown===true;f.helped=v.helped===true;
 return f
}
function emberChart(id){
 if(id==='ember')return maps.ember||(maps.ember=buildEmberfall());
 if(id==='heart')return maps.heart||(maps.heart=buildCaldera());
 const k=progress.fire.bridge?'cooled':'molten';
 return maps[k]||(maps[k]=buildLavaCave(progress.fire.bridge))
}
function fireSites(){
 const s=(kind,name,x,y,w,h,action='Check')=>({kind,name,x,y,w,h,type:'site',action});
 if(scene==='ember')return [...roamers,s('downLift','Reef lift',6,24,66,65,'Ride'),s('shaft','Lava caves',36,9,100,80,'Enter')];
 if(scene==='mine')return [
  s('outMine','Emberfall',19,30,52,16,'Leave'),s('westVent','West valve',8,12,45,38,'Turn'),
  s('eastVent','East valve',31,23,45,38,'Turn'),s('cooler','Cooling tank',19,17,54,44,'Fill'),
  s('sanctum','Caldera',19,6,96,75,'Enter')
 ];
 if(scene==='heart')return [
  s('outHeart','Lava caves',10,19,50,17,'Leave'),
  {x:10,y:8,kind:'tyrant',name:'Crater Tyrant',w:99,h:79,type:'guardian',action:'Meet'}
 ];
 return []
}
function emberPins(){
 const v=region()==='ember'?[...emberDoors,...fireNPC,...roamers,{x:6,y:24,kind:'downLift'},{x:36,y:9,kind:'shaft'}]:fireSites();
 const labels={downLift:'Reef lift',shaft:'Lava caves',cinder:'Cinder'};
 return v.map(o=>[labels[o.kind]||o.name||o.kind,o.kind,o])
}
function craterGoal(){
 const f=progress.fire;
 if(region()==='ember'){
  if(!f.briefed)return {target:'cinder',title:'Find Warden Cinder'};
  if(!hasPyro())return {target:'Emberfang',title:'Study a Pyro signal'};
  if(!f.gloves)return {target:'smithy',title:'Visit the forge'};
  if(!f.crown)return {target:'shaft',title:'Enter the caves'};
  if(!progress.wood.read)return {target:'cinder',title:'Forest trail · Cinder'};
  if(fireSpecies.some(k=>!progress.sightings.includes(k)))return {target:fireSpecies.find(k=>!progress.sightings.includes(k)),title:'Find the other Pyro'};
  if(!f.helped)return {target:'lodge',title:'Visit the inn'};
  return {target:'downLift',title:'Return to the reef'}
 }
 if(scene==='mine'){
  if(f.crown)return {target:'outMine',title:'Back to Emberfall'};
  if(!f.vents.includes('eastVent'))return {target:'eastVent',title:'Open east valve'};
  if(!f.vents.includes('westVent'))return {target:'westVent',title:'Open west valve'};
  if(!f.bridge)return {target:'cooler',title:'Cool the crossing'};
  return {target:'sanctum',title:'Enter the caldera'}
 }
 if(f.crown)return {target:'outHeart',title:'Leave the caldera'};
 return {target:'tyrant',title:f.won?'Take Ember Crown':'Face the Tyrant'}
}
function craterSteps(){
 const f=progress.fire;
 return [[f.briefed,'Speak with Warden Cinder'],[hasPyro(),'Study a Pyro signal'],[f.gloves,'Collect the forge gloves'],[f.vents.length===2,'Open both valves  ·  '+f.vents.length+'/2'],[f.bridge,'Cool the lava crossing'],[f.crown,'Receive the Ember Crown']]
}
function rideLift(to){
 if(chartBeta||!progress.message||!['ember','reef'].includes(to))return;
 openPanel('lift',{to,started:now})
}
function alight(){
 if(chartBeta||modal?.type!=='lift')return;
 if(modal.to==='reef'){
  enterRegion('reef',29,16,'down');toast('Moonwake Reef  ·  Lift station');return
 }
 progress.fire.arrived=true;
 enterRegion('ember',8,24,'right');toast('Emberfall  ·  Mountain station')
}
function fireMeet(o){
 const f=progress.fire;
 if(o.kind==='upLift'&&progress.message){rideLift('ember');return true}
 if(!flameMap())return false;
 switch(o.kind){
  case 'downLift':rideLift('reef');break;
  case 'cinder':
   if(f.crown)talk('cinder',['The mountain has settled. Terra will need your help in Verdant Hollow.']);
   else if(!f.briefed)talk('cinder',['Someone is drawing power from our anchor. Infernodrake is holding back the lava alone.','Study Emberfang by the inn or Blazetail near the caves. Their tracks show where the lava cools.','Then visit the forge for gloves. You’ll need them to turn the two hot valves.'],'I’m ready',()=>{f.briefed=true;remember();toast('Tap the goal to follow the trail.')});
   else talk('cinder',[f.gloves?'Follow the cooling pipes. Open both valves before you try the tank.':'Show your Pyro sighting at the forge. The smith will get you ready for the climb.'],craterGoal().title,()=>go(craterGoal().target));break;
  case 'anvil':
   if(!f.briefed)talk('anvil',['The warden is waiting in the square. She’ll explain why the mountain is shaking.'],'Find Cinder',()=>go('cinder'));
   else if(!hasPyro())talk('anvil',['Study a Pyro signal to locate the cooler rock. Try the path below the inn, or east of my forge.'],'Look for Emberfang',()=>go('Emberfang'));
   else if(!f.gloves)talk('anvil',['Here are my heatproof gloves. Follow the tracks in your notes to the valves.','Once both valves are open, pour exactly four units of water into the big cooling tank.'],'Take the gloves',()=>{f.gloves=true;remember();toast('Forge gloves collected.')});
   else talk('anvil',[f.crown?'We can finally fire up the forge again. Thank you!':'Put four units in the big tank. If you get stuck, ask for a hint on the panel.']);break;
  case 'lodgeHost':
   if(fireSpecies.every(k=>progress.sightings.includes(k))&&!f.helped)talk('lodgeHost',['You found both of them! Those two used to curl up beside the kitchen stove.','Take this little obsidian carving. It’s a thank you from everyone at the inn.'],'Take the carving',()=>{f.helped=true;remember();toast('Obsidian carving added to the guide.')});
   else talk('lodgeHost',[f.helped?'There’s always a seat by the fire for you.':'Emberfang and Blazetail fled when the mountain shook. Show me both sightings for a keepsake.']);break;
  case 'shaft':
   if(!f.gloves){const g=craterGoal();talk('cinder',['Those valves are red hot. Get the forge gloves before entering the caves.'],g.title,()=>go(g.target));break}
   enterRegion('mine',19,28,'up');toast('Lava caves  ·  Lower gallery');break;
  case 'outMine':enterRegion('ember',36,9,'down');toast('Emberfall');break;
  case 'westVent':case 'eastVent':
   if(!f.vents.includes(o.kind)){
    f.vents.push(o.kind);remember();toast(f.vents.length===2?'Both valves open. Fill the cooling tank.':o.name+' open  ·  1/2')
   }else toast(o.name+' already open.');break;
  case 'cooler':
   if(f.bridge){toast('The basalt crossing is solid.');break}
   if(f.vents.length<2){const g=craterGoal();talk('cinder',['No water yet. Follow the pipes and turn both valves.'],g.title,()=>go(g.target));break}
   openPanel('coolant',{v:[0,0],history:[],note:'Fill, empty or pour between tanks.',hint:-1});break;
  case 'sanctum':
   if(!f.bridge){toast('Lava blocks the way. Cool the crossing.');break}
   enterRegion('heart',10,17,'up');toast('Heart of the Crater');break;
  case 'outHeart':enterRegion('mine',19,6,'down');toast('Lava caves  ·  Upper gallery');break;
  case 'tyrant':
   if(f.won&&!f.crown){rewardCrown();break}
   talk('cinder',f.crown?['Infernodrake wants another sparring match. Your crown is safe.']:['The Crater Tyrant has been protecting us. Show it we can share the burden.','Use the water to your advantage. Even the hottest lava cools when the tide comes in.'],f.crown?'Rematch':'Start battle',()=>lineup('tyrant'));break;
  default:return false
 }
 return true
}
function rewardCrown(){
 if(!progress.fire.won)return;
 progress.fire.crown=true;remember();openPanel('crown')
}
function terraCall(){
 talk('lyra',['The heat has dropped. I traced the power drain to an old research file signed by Director Veyr.'],'Listen to Terra',()=>talk('terra',['Seeker, I’m Guardian Terra. The ground beneath Verdant Hollow is shifting.','The roots show the anchors linked together. Ask Cinder in Emberfall to show you the forest trail.'],'Keep exploring',closePanel))
}
// Two unmarked tanks, 5 and 3 units. The hint searches from the actual board.
const jugMoves=['Fill A','Fill B','Empty A','Empty B','A to B','B to A'];
function pour([a,b],i){
 const ab=Math.min(a,3-b),ba=Math.min(b,5-a);
 return [[5,b],[a,3],[0,b],[a,0],[a-ab,b+ab],[a+ba,b-ba]][i]
}
function nextPour(v){
 const q=[[v,-1]],seen=new Set([v.join()]);
 for(const [state,first] of q){
  if(state[0]===4)return first;
  for(let i=0;i<6;i++){
   const dest=pour(state,i);if(seen.has(dest.join()))continue;
   seen.add(dest.join());q.push([dest,first===-1?i:first])
  }
 }
 return -1
}
function coolant(i){
 const d=modal;
 if(d?.type!=='coolant')return;
 if(i===6){if(d.history.length)d.v=d.history.pop();d.hint=-1;d.note='Last move undone.';return}
 if(i===7){d.hint=nextPour(d.v);d.note='Try the gold button next.';return}
 const next=pour(d.v,i);
 if(!next||next.join()===d.v.join())return;
 d.history.push(d.v);d.v=next;d.hint=-1;
 d.note=next[0]===4?'Cooling the crossing…':'Tank A needs exactly 4 units.';
 if(next[0]===4){
  progress.fire.bridge=true;remember();
  const old=world;world=chart('mine');openPanel('bridge',{started:now,old})
 }
}
;

// ── hollow-land.js ──
'use strict';
// Verdant Hollow. Both states of the forest use the same seed and shorelines.
function buildHollow(revealed=false){
 const {floor,round,sqrt,min,max}=Math;
 const W=52,H=40,w=W*T,h=H*T,cv=tileCanvas(w,h),c=cv.getContext('2d');
 // Batch opaque pixel strokes into one canvas update, then paint the soft light.
 const page=c.createImageData(w,h),pixels=new Uint32Array(page.data.buffer),colors=Object.create(null),lights=[];
 const rgba=new Uint8Array(4),word=new Uint32Array(rgba.buffer);
 function tone(col){
  const code=parseInt(col.slice(1),16);
  rgba[0]=code>>>16;rgba[1]=code>>>8;rgba[2]=code;rgba[3]=255;
  return colors[col]=word[0]
 }
 let r=(x,y,a,b,col)=>{
  const l=round(x),v=round(y),u=max(0,l),end=min(w,l+a);
  if(u>=end)return;
  const paint=colors[col]??tone(col);
  for(let j=max(0,v);j<min(h,v+b);j++)pixels.fill(paint,j*w+u,j*w+end)
 };
 const blocked=new Set(),surf=[],random=prng(1759),n=m=>floor(random()*m);
 const night='#12263c',dark='#153d46',shade='#1c5955',teal='#207756',leaf='#409554',
  green='#6eba52',lime='#abdb57',chartreuse='#dbed68',sun='#fff19b',white='#fffee3',
  bark='#473341',rust='#7f4842',wood='#b26746',oak='#de9c59',tan='#f3c776',amber='#ff9e3c',
  slate='#3e5060',marl='#608080',silver='#98baa0',celadon='#c7d7a0',aqua='#5cfcc6';
 const stone=[night,slate,marl,silver,celadon];
 function oval(x,y,a,b,col){
  for(let i=-b;i<=b;i++){
   const dx=round(a*sqrt(1-(i/(b+.3))**2));r(x-dx,y+i,dx*2+1,1,col)
  }
 }
 function orb(x,y,s,tint){lights.push([x,y,s,tint])}
 function glow(x,y,s,tint){
  const g=c.createRadialGradient(x,y,0,x,y,s);g.addColorStop(0,tint);g.addColorStop(1,'#e7ff8e00');
  c.fillStyle=g;c.fillRect(x-s,y-s,2*s,2*s)
 }
 function line(x,y,u,v,size,col){
  const a=Math.ceil(max(Math.abs(u-x),Math.abs(v-y)))||1;
  for(let i=0;i<=a;i++)r(x+(u-x)*i/a,y+(v-y)*i/a,size,size,col)
 }
 function slab(x,y,a,b,p=stone){
  r(x+1,y,a-2,b,p[0]);r(x,y+1,a,b-2,p[0]);r(x+1,y+1,a-2,b-2,p[1]);
  r(x+1,y+1,a-3,b-4,p[2]);r(x+2,y+1,a-4,2,p[3]);r(x+2,y+1,a>>1,1,p[4]);
 }
 const sand=[bark,rust,wood,oak,tan];
 const land=new Set(),trail=new Set(),key=(x,y)=>x+y*W;
 const ok=(x,y)=>x>=0&&x<W&&y>=0&&y<H&&land.has(key(x,y));
 function disk(x,y,a,b=a,path=false){
  for(let j=floor(y-b);j<=y+b;j++)for(let i=floor(x-a);i<=x+a;i++){
   if(((x-i)/a)**2+((y-j)/b)**2>1)continue;
   land.add(key(i,j));if(path)trail.add(key(i,j))
  }
 }
 // The inner bends of every trail are walkable, even where the packed dirt narrows.
 function lane(...points){
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[u,v]=points[i],len=2*max(Math.abs(x-u),Math.abs(y-v));
   for(let j=0;j<=len;j++){
    const a=x+(u-x)*j/len,b=y+(v-y)*j/len;
    disk(a,b,2.28);disk(a,b,1.04,1.04,true)
   }
  }
 }
 lane([25,35],[25,32],[25,28],[25,22],[25,19]);
 lane([25,22],[15,22],[13,21],[10,21],[10,19]);
 lane([10,20],[6,20],[5,16],[6,12],[11,11],[11,10]);
 lane([10,21],[8,24],[9,28],[14,30],[16,31],[22,31],[25,32]);
 lane([14,22],[14,26],[15,30]);
 lane([25,22],[29,21],[34,21],[39,19],[43,19],[44,15],[42,14],[40,14]);
 lane([41,19],[43,22],[42,26],[38,28],[36,31],[32,31],[32,30]);
 lane([34,21],[35,24],[37,26],[38,28]);
 lane([25,32],[28,33],[32,32]);
 disk(25,28,4.1,4.6);disk(25,20,3.4,2.2);disk(15,27,3.9,3.2);
 disk(11,11,3.5,2);disk(10,20,3.5,2);disk(40,15,3.8,2.2);disk(38,24,4.5,3.4);
 disk(32,31,3.1,2.3);
 // Marks for an isolated sanctuary and a south-flowing river.
 const water=(x,y)=>{
  const dx=(x-25)/10.45,dy=(y-10.35)/7.75;
  return dx*dx+dy*dy<1||(y>=14&&Math.abs(x-(19.5+.67*Math.sin(y*.53)))<=1.98)
 };
 const isBridge=(x,y)=>x>=17&&x<=22&&(Math.abs(y-22)<=1||Math.abs(y-31)<=1);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(water(x,y)&&!isBridge(x,y))land.delete(key(x,y));
 for(let x=17;x<=22;x++)for(let y=21;y<=32;y++)if(isBridge(x,y))land.add(key(x,y));
 for(let x=22;x<=28;x++)for(let y=7;y<=9;y++)if(Math.abs(x-25)+y<=11)land.add(key(x,y));
 for(let x=23;x<=27;x++)for(let y=36;y<=37;y++)land.delete(key(x,y));
 for(let x=8;x<=11;x++)for(let y=10;y<=11;y++)trail.add(key(x,y));
 for(let x=8;x<=12;x++)land.delete(key(x,12));
 for(let [x,y,wid,hei] of [[10,19,2,6],[40,14,1,3],[11,10,1,3],[32,30,1,3]]){
  for(let i=x-wid;i<=x+wid;i++)for(let j=y-hei;j<y;j++)land.delete(key(i,j))
 }
 // Ground palette shifts under the canopy.
 r(0,0,w,h,dark);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(water(x,y)&&!ok(x,y))continue;
  const u=x*T,v=y*T,p=ok(x,y),road=trail.has(key(x,y));
  const edge=!ok(x-1,y)||!ok(x+1,y)||!ok(x,y-1)||!ok(x,y+1);
  const a=road?'#d49d53':edge?'#479355':'#76b958',b=road?'#edc575':edge?'#61b05b':'#94ca5b';
  r(u,v,16,16,p?a:dark);
  if(!p)continue;
  r(u,v+1,16,14,b);r(u+1,v,14,16,b);
  if(road){
   for(const [i,j] of [[-1,0],[1,0],[0,-1],[0,1]]){
    if(trail.has(key(x+i,y+j))){r(u+3*i+1,v+3*j+1,14,14,b);continue}
    for(let k=-7;k<8;k+=2){
     const nudge=7-n(3);r(u+7+i*nudge+j*k,v+7+j*nudge+i*k,3,3,n(2)?'#8aba51':'#aec856')
    }
   }
  }
  for(let k=0;k<(road?5:11);k++){
   const l=u+n(15),t=v+n(15);
   const col=road?n(2)?'#f8db8d':'#d7ac61':n(2)?'#609f50':'#bbd85e';
   r(l,t,n(3)+1,1,col);if(!road&&n(4)===0){r(l,t-2,1,2,col);r(l+2,t-1,1,1,col)}
  }
 }
 // Pool edges and water in clusters of pixels.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!water(x,y)||ok(x,y)&&!isBridge(x,y))continue;
  const u=x*T,v=y*T;
  for(let j=0;j<16;j+=2)for(let i=0;i<16;i+=4){
   const z=Math.sin(.064*(u+i)+.082*(v+j))+Math.cos(.024*(u+i)-.031*(v+j))+random();
   const k=max(0,min(4,floor(2+z)));
   r(u+i,v+j,4,2,['#10656e','#107078','#138586','#16958d','#21a597'][k]);
   if(!n(7))r(u+i,v+j,3+n(6),1,n(6)?'#4ecdb0':'#98fed8');
  }
  if(!water(x,y-1)||ok(x,y-1)&&!isBridge(x,y-1)){
   r(u,v,16,7,night);r(u,v,15,6,slate);r(u,v,14,3,teal);r(u,v,13,1,green);
   r(u,v+7,16,2,'#07536d');r(u+n(6),v+9,7,1,aqua)
  }
  if(!water(x,y+1)){r(u,v+13,16,3,dark);r(u,v+13,16,1,'#70e5bb')}
  for(const i of [-1,1])if(!water(x+i,y)){
   const b=u+(i<0?0:13);r(b,v,3,16,shade);r(b-i,v,2,16,'#69dfae')
  }
  if(!n(6)&&Math.abs(x-25)>2){
   const l=u+7,t=v+9;oval(l,t,5,3,shade);oval(l,t-2,5,3,green);r(l-3,t-4,5,1,lime);
   r(l+1,t-2,4,1,shade);if(!n(3))r(l-2,t-6,4,3,'#ffd1b1')
  }
 }
 function cluster(x,y,a,b,p=0){
  const m=p===2?[night,dark,shade,teal,green]:p?[dark,shade,teal,leaf,lime]:[shade,teal,leaf,green,chartreuse];
  oval(x,y+3,a,b,m[0]);oval(x,y,a,b,m[1]);oval(x-1,y-3,a-1,b-1,m[2]);
  for(let i=0;i<a*1.15;i++){
   const dx=n(2*a)-a,v=sqrt(1-dx*dx/(a*a));
   const yy=y-round(b*v*random()),u=x+dx;
   const k=yy<y-3?3:2;
   r(u-2,yy,5,2,m[k]);r(u-1,yy-1,3,1,m[k]);if(!n(3))r(u-1,yy-2,3,1,m[k+1])
  }
 }
 function crown(x,y,a,p){
  oval(x,y+4,a+3,round(a*.58),night);
  for(let i=-2;i<=2;i++)cluster(x+i*a*.39,y+Math.sin(i)*4,floor(a*.33),a/4|0,p);
  for(let i=-1;i<=1;i++)cluster(x+i*a*.62,y-a*.30+Math.abs(i)*5,a*.41|0,a/4|0,max(0,p-1));
  cluster(x-3,y-a*.54,a*.46|0,a/4|0,max(0,p-1))
 }
 // Use the same dense thickets as the outer limits of each walkable glade.
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(water(x,y)||ok(x,y))continue;
  if(y<7&&x>21&&x<29)continue;
  const edge=ok(x+1,y)||ok(x-1,y)||ok(x,y+1)||ok(x,y-1);
  cluster(x*T+8,y*T+7,9+n(3),8,edge?n(2):2);
  if(!edge&&!n(5)&&!ok(x,y-2))crown(x*T+10,y*T+8,17+n(9),2)
 }
 function vine(x,y,l){
  for(let i=0;i<l;i++){
   const d=x+round(Math.sin(i*.28)*2);
   r(d,y+i,2,1,shade);r(d,y+i,1,1,green);
   if(i%5===0){const s=i%10?1:-1;r(d+2*s-2,y+i,4,2,leaf);r(d+3*s-1,y+i-1,3,1,lime)}
  }
 }
 function mushroom(x,y,big){
  const a=big?5:3;
  oval(x,y,a,2,shade);r(x-1,y-5,3,5,tan);r(x-1,y-3,2,3,white);
  oval(x,y-5,a,big?4:2,'#a3374b');oval(x,y-6,a-1,big?3:2,'#ff6950');
  r(x-1,y-8,2,2,sun);r(x+2,y-6,1,1,white)
 }
 function fern(x,y,size){
  for(let i=-2;i<=2;i++){
   const a=i*size/2,b=size-Math.abs(i)*2;
   line(x,y,x+a,y-b,2,teal);line(x,y-1,x+a,y-b-1,1,lime);
   for(let j=1;j<4;j++){
    const u=round(x+a*j/4),v=round(y-b*j/4);
    for(let k of [-1,1]){r(u+k*2-1,v-1,3,2,leaf);r(u+k*2,v-2,2,1,green)}
   }
  }
 }
 function bloom(x,y,color){
  r(x-1,y,2,4,teal);r(x-2,y+2,4,1,green);
  r(x-2,y-1,5,3,color);r(x-1,y-2,3,5,color);r(x,y,2,1,amber)
 }
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){
  if(!ok(x,y)||isBridge(x,y)||trail.has(key(x,y))||y<10)continue;
  const u=x*T+8,v=y*T+9;
  if(!ok(x,y-1)&&n(4))fern(u,v,6+n(4));
  else if(!ok(x-1,y)&&!n(2)){mushroom(u-2,v,true);mushroom(u+4,v+3,false)}
  else if(n(4)===0){
   const col=[white,'#ffaba7',sun,'#ffabda'][n(4)];
   for(let s=0;s<4;s++)bloom(u+n(13)-6,v+n(12)-6,col)
  }
 }
 function giant(x,y,a,b){
  oval(x,y-2,a+15,8,dark);
  for(let side of [-1,1])for(let j=0;j<3;j++){
   const x1=x+side*n(a),y1=y-19+n(9),x2=x+side*(a+n(20)),y2=y-4+n(8);
   line(x1,y1,x2,y2,5,bark);line(x1,y1,x2,y2-1,3,rust);line(x1,y1,x2,y2-1,1,oak)
  }
  for(let i=0;i<b;i++){
   const s=x+Math.sin(i/48)*4,d=a+floor(a*.5*Math.exp(-i*.14));
   r(s-d,y-6-i,2*d,1,night);r(s-d+3,y-6-i,2*d-7,1,bark);
   r(s-d+4,y-6-i,floor(1.23*d),1,rust);
   for(let k=-3;k<=3;k++){
    const u=s+k*d*.235+Math.sin(i/16+k)*2;
    r(u,y-6-i,2,1,k<2?wood:rust);r(u-2,y-6-i,2,1,k<=0?bark:night);
    if(k<0&&i%27<12)r(u,y-6-i,1,1,oak)
   }
  }
  for(let s of [-1,1]){
   line(x,y-b*.57,x+s*a*2,y-b*.87,a*.54|0,bark);
   line(x,y-b*.57,x+s*a*2,y-b*.87,4,wood);
   vine(x+s*a*1.7,y-b*.83,24+n(24))
  }
  for(let j=0;j<3;j++){
   const u=x-a*.55+j*a*.53,v=y-b*.61+j*6;
   vine(u,v,round(b*.18)+j*5)
  }
  for(let j=0;j<5;j++)cluster(x-a+n(2*a),y-4-n(7),9,5,1);
  crown(x-a*1.48,y-b*.79,a+8,2);crown(x+a*1.48,y-b*.86,a+4,1);
  crown(x,y-b,a*2,1);fern(x-a,y+3,11);mushroom(x+a,y,true)
 }
 for(const [x,y,a,b] of [[2,16,25,136],[4,10,23,118],[12,7,33,127],[16,7,20,124],
  [35,11,19,118],[40,11,36,156],[48,16,23,168],[50,24,20,144],
  [1,28,18,123],[14,19,17,92],[31,19,23,109],[3,34,22,108],
  [8,39,24,60],[15,40,18,62],[24,41,22,38],[30,41,28,55],[39,39,25,69],[49,33,23,146]])
  giant(px(x),py(y)-4,a,b);
 // Falls descending between the dark basalt shelves around the grove.
 for(const s of [-1,1]){
  const x=px(25)+s*97;
  for(let i=-3;i<=3;i++){
   const a=x+i*15,b=126+n(13);
   slab(a-7,28,16,b-28);r(a-6,32,12,b-34,slate);
   r(a-6,32,3,b-34,marl);cluster(a,b-48,10,7,2)
  }
  for(let i=-20;i<=20;i++){
   const col=['#1895a2','#249fa6','#5ae4ca','#8af9de'][n(4)];
   r(x+i,54,1,98,col);r(x+i,76+n(55),1,5+n(16),white)
  }
  for(let i=0;i<15;i++)oval(x+n(55)-27,147+n(8),6+n(6),2+n(4),n(3)?'#79efd6':white);
  for(let i=0;i<9;i++)r(x-29+n(51),158+n(7),4+n(12),1,'#c6fff0');
  crown(x,47,48,2);
  for(let j=-31;j<38;j+=8)vine(x+j,51,11+n(28))
 }
 function crystal(x,y,s,col){
  for(let i=-s;i<=s;i++){
   const u=floor((s-Math.abs(i))*.68);
   r(x-u-1,y+i,2*u+3,1,dark);r(x-u,y+i,u*2+1,1,col);r(x-u,y+i,u,1,white)
  }
  orb(x,y,17,col+'55')
 }
 function lantern(x,y){
  r(x-4,y-7,9,9,bark);r(x-3,y-7,7,7,amber);r(x-2,y-6,4,5,sun);r(x-1,y-6,2,4,white);
  r(x-5,y-9,11,2,bark);r(x-3,y-10,7,2,oak);orb(x,y-4,18,'#fbc34477')
 }
 // Two plank bridges with rope rails.
 for(const y of [22,31]){
  const x=17*T,v=y*T+8;
  r(x-1,v-25,98,53,bark);
  for(let j=0;j<12;j++){
   const l=x+j*8;
   slab(l,v-24,8,49,sand);r(l+2,v-n(19),1,n(9)+7,oak);
   r(l+4,v+4,1,n(12)+4,rust)
  }
  for(const s of [-1,1]){
   const t=v+s*23;
   for(let j=0;j<96;j++){
    const u=t-7+round(4*Math.abs(Math.sin(j*Math.PI/32)));
    r(x+j,u,1,3,bark);r(x+j,u,1,1,tan)
   }
   for(let j=0;j<=96;j+=32){
    slab(x+j-3,t-10,7,14,sand);if(j%96===0)lantern(x+j,t-11)
   }
  }
 }
 // Round-capped waystones at junctions. A leaf emblem marks Terra's glade.
 for(const [x,y] of [[14,22],[25,22],[35,21],[42,19],[32,32],[25,32],[12,29]]){
  const u=px(x),v=py(y)-4;
  for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){
   const l=u+14*i-6+j*2,t=v+j*7-4;
   r(l-1,t+2,14,4,'#b18854');r(l+1,t+1,10,6,'#bd945c');
   r(l,t+1,12,4,'#dbb779');r(l+1,t,10,5,'#eccd90');r(l+1,t,7,1,'#f8e0a8')
  }
 }
 {
  const x=px(25),y=py(28);
  oval(x,y+2,29,17,'#af7e46');oval(x,y,29,17,'#ffeaac');oval(x,y,26,15,'#c69852');
  oval(x,y,23,13,teal);oval(x,y,19,10,leaf);
  for(let i=-1;i<=1;i++){
   for(let j=0;j<9;j++)r(x+i*11-j/2,y+j*1.6-7,1+floor(6*Math.sin(j*.38)),2,i===0?sun:lime)
  }
 }
 // A stair winding up the living trunk to the canopy.
 {
  const x=px(10),y=19*T;
  // A lookout hut nestled in a living fork. The crest points up into Highbough.
  oval(x,y-4,43,9,dark);
  for(let i=-3;i<=3;i++){
   slab(x+i*10-5,y-83,11,81,sand);
   r(x+i*10-2,y-78,2,60,rust)
  }
  for(let side of [-1,1]){
   line(x+side*30,y-30,x+side*39,y-5,6,bark);
   line(x+side*30,y-30,x+side*39,y-5,3,wood);
   cluster(x+side*28,y-36,13,10,1);cluster(x+side*34,y-67,15,12,1);
   cluster(x+side*37,y-89,9,5,1)
  }
  r(x-15,y-88,31,38,bark);r(x-12,y-88,25,36,night);
  for(let s of [-1,1]){
   slab(x+s*23-6,y-83,13,22,sand);
   r(x+s*23-4,y-79,9,15,amber);r(x+s*23-4,y-79,4,14,sun);
   r(x+s*23,y-80,1,15,bark);r(x+s*23-4,y-73,9,1,bark);
   vine(x+s*31,y-73,21)
  }
  for(let i=0;i<=19;i++){
   const a=10+floor(i*1.56);
   r(x-a,y-104+i,2*a+1,1,night);
   r(x-a+3,y-104+i,2*a-5,1,['#64c4a5','#3bafa0','#219187','#15656c','#0a4a60'][i%5]);
   for(let j=0;j<a-8;j+=10){r(x-j,y-104+i,1,1,shade);r(x+j,y-104+i,1,1,shade)}
  }
  slab(x-41,y-85,83,7,sand);slab(x-42,y-59,85,10,sand);
  crystal(x,y-91,12,sun);
  for(let j=0;j<8;j++){
   slab(x-14,y-53+j*7,29,8,sand);
   for(let s of [-1,1]){r(x+14*s-2,y-53+j*7,5,7,bark);r(x+14*s-1,y-51+j*7,2,7,tan)}
  }
  for(const s of [-1,1]){
   slab(x+s*21-4,y-71,9,72,sand);
   slab(x+(s<0?-41:20),y-66,23,7,sand);
   vine(x+s*36,y-56,21);lantern(x+s*21,y-68);cluster(x+s*28,y-14,12,8,1);lantern(x+s*22,y-6)
  }
 }
 // The sanctuary rises from its own island.
 const cx=px(25);
 for(let j=0;j<5;j++)slab(cx-53-j,116+j*8,107+j*2,9);
 for(let j=0;j<=67;j++){
  const a=round(49*sqrt(1-(j/67)**2));
  r(cx-a,86-j,2*a+1,1,slate);if(a>5)r(cx-a+5,86-j,2*a-9,1,marl)
 }
 oval(cx,81,32,36,night);r(cx-32,80,65,37,night);
 for(const s of [-1,1]){
  const x=cx+41*s;
  for(let j=0;j<5;j++)slab(x-10,54+j*13,21,14);
  slab(x-14,49,29,10);slab(x-14,111,29,10);
  crystal(x,87,12,aqua);
  for(let j=0;j<5;j++)cluster(x-10+n(23),113+n(7),10,5,n(2))
 }
 for(let i=-3;i<=3;i++)slab(cx+i*13-7,29+Math.abs(i)*5,15,21);
 for(let i=-4;i<=4;i++){
  cluster(cx+i*12,26+Math.abs(i)*4,15,7,n(2));
  if(Math.abs(i)>1)vine(cx+i*12,31+Math.abs(i)*4,21+n(19))
 }
 crystal(cx,43,17,sun);orb(cx,87,43,'#4cff984d');
 for(let i=-2;i<=2;i++){
  const x=cx+i*19;
  slab(x-8,119,17,8);slab(x-8,135,17,8);
  r(x-4,137,8,1,celadon)
 }
 for(let j=0;j<13;j++)r(cx-21+n(45),65+n(43),2,2,aqua);
 // Braided roots over the lake, only solid after solving the seal.
 if(revealed){
  for(let y=157;y<299;y++){
   const d=Math.sin((y-161)*.108),z=round(d*4);
   r(cx-26+z,y,53,1,bark);r(cx-23+z,y,47,1,rust);
   for(let j=-2;j<=2;j++){
    const x=cx+j*9+Math.sin(j*2+y*.087)*3;
    r(x-4,y,8,1,bark);r(x-3,y,6,1,wood);r(x-2,y,2,1,oak)
   }
  }
  for(let j=0;j<10;j++)for(let s of [-1,1]){
   const x=cx+s*(23+round(Math.sin(j*1.78)*4)),y=162+j*14;
   oval(x,y,7,6,shade);oval(x,y-3,6,5,green);r(x-3,y-7,6,2,lime);
   if(j%3===0)crystal(x,y-2,5,sun)
  }
  for(let j=10;j<=18;j++)for(let x=24;x<=26;x++)land.add(key(x,j))
 }
 // Sun, Dew and Fern stones.
 for(const [a,b,k] of [[40,14,0],[11,10,1],[32,30,2]]){
  const x=px(a),y=b*T;
  oval(x,y,26,6,shade);slab(x-20,y-7,41,10);slab(x-17,y-39,35,34);
  slab(x-20,y-42,41,7);cluster(x-10,y-40,10,4,1);vine(x+17,y-42,19);
  oval(x,y-22,14,14,silver);oval(x,y-22,12,12,dark);
  if(k===0){
   for(let i=0;i<8;i++)r(x+9*Math.sin(i*Math.PI/4)-1,y-23+9*Math.cos(i*Math.PI/4),3,3,sun);
   oval(x,y-22,6,6,amber);oval(x,y-23,4,4,sun)
  }else if(k===1){
   for(let j=0;j<12;j++)r(x-(j>>1),y-32+j,1+(j>>1)*2,1,aqua);
   oval(x,y-19,6,5,aqua);r(x-4,y-21,2,4,white)
  }else{
   line(x-7,y-15,x+7,y-29,2,chartreuse);
   for(let j=0;j<3;j++){
    const u=x-4+j*4,v=y-17-j*4;
    r(u-4,v-5,4,5,lime);r(u+1,v+1,5,3,green)
   }
  }
  orb(x,y-21,27,[sun,aqua,chartreuse][k]+'55');
  fern(x-20,y,9);mushroom(x+20,y,false)
 }
 const sealY=19*16;
 oval(cx,sealY,24,13,slate);oval(cx,sealY-4,23,13,celadon);oval(cx,sealY-4,20,11,dark);
 for(let s of [-1,1]){slab(cx+s*20-5,sealY-23,11,26);lantern(cx+s*20,sealY-24)}
 crystal(cx,sealY-11,13,revealed?aqua:sun);
 for(let j=0;j<4;j++)slab(cx-23,35*16-8+j*5,47,7,sand);
 for(let s of [-1,1]){slab(cx+s*26-4,35*16-13,9,23,sand);lantern(cx+s*26,35*16-13)}

 // Cool flecks of canopy shade give the warmer paths a mottled edge.
 const dapple=prng(8627);
 for(let j=0;j<270;j++){
  const u=floor(dapple()*w),v=floor(dapple()*h);
  const X=u>>4,Y=v>>4;
  if(!ok(X,Y)||ok(X-2,Y)&&ok(X+2,Y)&&ok(X,Y-2)&&ok(X,Y+2))continue;
  for(let g=0;g<8;g++){
   const x=u+floor(dapple()*27)-14,y=v+floor(dapple()*17)-8,a=6+floor(dapple()*10);
   for(let z=0;z<6;z++){
    const l=z===0||z===5?3:z===1||z===4?1:0;
    for(let i=x+l;i<x+a-l;i++){
     const q=4*(i+(y+z)*w);
     page.data[q]=page.data[q]*.84;
     page.data[q+1]=page.data[q+1]*.90;
     page.data[q+2]=page.data[q+2]*.95+5
    }
   }
  }
 }
 c.putImageData(page,0,0);r=pencil(c);
 for(const v of lights)glow(...v);
 // Sun shafts fall through breaks in the canopy, catching suspended pollen.
 for(const [x,y] of [[227,508],[427,577],[636,407],[483,255],[116,270],[684,280],[367,182]]){
  for(const [u,a] of [[0,23],[29,6],[-18,11]]){
   for(let i=0;i<232;i++){
    const l=round(i*.36),t=i/232;
    r(x+u+l,y-i,floor(a*(1.5-t)),1,'rgba(255,255,170,'+(.22*Math.sin(t*Math.PI))+')')
   }
  }
  glow(x,y-40,82,'#ffef7740')
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(!ok(x,y))blocked.add(x+','+y);
  if(n(11)===0)surf.push([px(x)+n(14)-7,py(y)+n(14)-7,random()*Math.PI*2])
 }
 return {W,H,cv,blocked,surf,decor:[]}
}
;

// ── boughs.js ──
'use strict';
// Highbough and the chamber beneath its roots. The passable cells are marked
// as the platforms are built, leaving the gorges and deep pools inaccessible.
function buildCanopy(){return boughWorld(false)}
function buildRootheart(){return boughWorld(true)}
function boughWorld(deep){
 const W=deep?23:36,H=deep?22:30,w=W*16,h=H*16,X=w/2;
 const cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const random=prng(deep?5112:5102),n=m=>Math.floor(random()*m);
 const blocked=new Set(),surf=[],pass=Array.from({length:H},()=>new Uint8Array(W));
 const ink='#17243b',dark='#33243c',bark='#573549',plum='#754050',rose='#b95b55',
  clay='#bc734c',pine='#18524d',cyan='#5defce',mint='#b9ffd2',
  honey='#edaa58',gold='#ffcf69',butter='#fff0a6',white='#fff9db';
 function floor(x,y,a,b){
  for(let j=y;j<=b;j++)for(let i=x;i<=a;i++)pass[j][i]=1
 }
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const k=Math.round(a*Math.sqrt(1-j*j/((b+.22)**2)));
   r(x-k,y+j,2*k+1,1,col)
  }
 }
 function bar(x,y,a,b,col,hi,edge=ink){
  r(x,y,a,b,edge);r(x+1,y+1,a-2,b-2,col);r(x+1,y+1,a-2,1,hi)
 }
 function glow(x,y,a,col){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,col);g.addColorStop(1,'#01333300');
  c.fillStyle=g;c.fillRect(x-a,y-a,2*a,2*a)
 }
 function gem(x,y,a,b,col,light){
  for(let j=-b;j<=b;j++){
   const m=Math.round((b-Math.abs(j))*a/b);
   r(x-m-1,y+j,2*m+3,1,ink);r(x-m,y+j,2*m+1,1,col);r(x-m,y+j,m,1,light)
  }
  r(x-1,y-b+1,2,b-1,white)
 }
 const palettes=[
  ['#17384a','#165054','#1a7260','#258b62','#48af60','#92d75b','#ddf584'],
  ['#192d47','#184c57','#135f60','#187d64','#319f73','#5cc772','#a2df70'],
  ['#111e35','#142f43','#153d49','#145856','#156d63','#298a68','#65c675'],
  ['#253442','#425644','#557b42','#7d9c37','#9abd3e','#c0d953','#fbf697']
 ];
 // Layer each cluster once. Individual branches reuse the baked leaf clusters.
 const stamps=new Map();
 function crown(x,y,scale,variant=0){
  const key=variant*10+scale;
  if(!stamps.has(key)){
   const p=palettes[variant],b=tileCanvas(88,68),dot=pencil(b.getContext('2d'));
   const rng=prng(key*13+411),rand=m=>Math.floor(rng()*m);
   function bunch(u,v,s,z){
    for(let j=-s;j<=s;j+=2){
     let m=Math.round(Math.sqrt(s*s-j*j)*1.36)+rand(3);
     const d=z+(j<-s*.62?3:j<-s*.19?2:j<s*.44?1:0);
     dot(u-m,v+j,2*m+2,2,p[d]);if(j<0)dot(u-m,v+j,Math.floor(m*.37),2,p[Math.min(6,d+1)])
    }
    for(let i=0;i<s*1.4;i++){
     const l=u-s+rand(s*2),t=v+rand(s)-s;
     const k=Math.min(6,z+2+rand(3));
     dot(l,t,4,2,p[k-1]);dot(l+1,t-1,2,2,p[k]);dot(l-2,t+1,2,2,p[k-2])
    }
   }
   bunch(44,37,21,0);
   for(let k=0;k<11;k++){
    const a=2*k*Math.PI/11;
    bunch(44+24*Math.cos(a),35+15*Math.sin(a),9+rand(5),Math.sin(a)<0?1:0)
   }
   for(const [u,v] of [[43,37],[28,29],[56,27],[41,20]])bunch(u,v,11+rand(3),v>35?1:2);
   stamps.set(key,b)
  }
  c.drawImage(stamps.get(key),Math.round(x-44*scale),Math.round(y-34*scale),Math.round(88*scale),Math.round(68*scale))
 }
 function tuft(x,y,a,col='#549748'){
  for(let i=0;i<9;i++){
   const l=x+n(a*2)-a,v=y-n(5);
   r(l,v,2,5,pine);r(l-1,v,3,3,col);r(l-2,v-1,3,2,'#b7dc64')
  }
 }
 function vine(x,y,l,col='#11635a'){
  for(let i=0;i<l;i++){
   const u=x+Math.round(Math.sin(i*.18)*1.5);
   r(u,y+i,2,1,col);
   if(i%7===2){
    const f=i%2?1:-1;
    r(u+f*2-1,y+i,4,2,col);r(u+f*3-1,y+i+1,3,2,'#46a066')
   }
  }
 }
 function trunk(x,y,b,rad,sway){
  const pal=deep?['#101c32','#182339','#292b40','#3f3446','#533948','#785451']:
   [ink,'#342942','#503146','#734152','#93544d','#bd784e'];
  for(let j=y;j<=b;j+=2){
   const a=rad+Math.round(Math.sin(j*.065)*3+Math.pow((j-y)/(b-y),5)*14);
   const u=x+Math.sin((j-y)*.024)*sway;
   r(u-a-2,j,a*2+4,2,pal[0]);
   for(let i=0;i<9;i++){
    const l=Math.floor(a*(i/4.5-1)),m=Math.floor(a*((i+1)/4.5-1))-l,k=4-Math.floor(i/3);
    r(u+l,j,m,2,pal[k]);r(u+l,j,2,2,pal[k+1]);r(u+l+m-1,j,1,2,pal[k-1]);
    if(n(6)===0)r(u+l+2,j,2,2,pal[k-1])
   }
  }
 }
 function pollen(x,y){
  surf.push([x,y,random()*6.283])
 }
 c.imageSmoothingEnabled=false;
 if(!deep){
  // Bands of distant ridges, clouds and a blue-green forest far below.
  const sky=['#53b3c6','#67cad1','#94dfd8','#b8ebd4','#dbf4c5','#fff3b7','#ffdf9c'];
  for(let i=0;i<7;i++)r(0,i*16,w,16,sky[i]);
  glow(211,55,69,'#fff5b5');oval(211,55,24,24,'#fff9cd');
  for(let i=0;i<40;i++){
   const x=n(w+75)-42,y=12+n(80),len=22+n(67);
   r(x,y,len,2,'#ffffcead');r(x+7,y-3,len>>1,3,'#fffee0b3');r(x+18,y-5,len>>2,2,'#ffffebb3')
  }
  for(let t=0;t<4;t++)for(let u=0;u<w;u+=2){
   const v=96+32*t+13*Math.sin(u*.047+t)-44*Math.abs(Math.sin(u*.015+t))**3+n(4);
   const col=['#80c1b8','#5baba6','#3e8e90','#347880'][t];
   r(u,v,2,h-v,col);r(u,v,2,2+n(9),['#a2d6be','#79c2ad','#5da999','#45958b'][t]);
   if(t>0&&n(6)===2){r(u,v-6,2,18,col);r(u-2,v+1,6,4,col)}
  }
  for(let j=166;j<h+35;j+=19)for(let i=-10;i<w+30;i+=33)
   crown(i+n(13),j+n(13),.48+n(13)*.01,2);
  for(let j=140;j<h;j+=20)r(0,j,w,20,'rgba(95,196,195,'+Math.max(.1,.45-(j-140)/830)+')');
  for(let i=0;i<80;i++)r(n(w)-21,146+n(202),16+n(80),2,'#a8efe73b');
  // Branches beneath the decks.
  for(const [x,y,a] of [[118,194,25],[295,148,47],[440,170,26],[97,289,33],[456,317,21],[290,427,28]]){
   trunk(x,y-(x===118?65:0),h,a,6);
   for(let j=3;j>=0;j--)for(let s of [-1,1])crown(x+s*(j*17+n(22)),y+14+n(54),.91,j%2)
  }
  for(let s of [0,1]){
   const x=s?w-5:8;
   trunk(x,94,h,26,7);
   for(let i=76;i<h;i+=57)crown(x+n(47)-22,i,1.44,i%3?1:0);
   for(let i=0;i<7;i++)vine(x+(s?-1:1)*(36+n(28)),109+n(314),14+n(48));
  }
  for(let i=0;i<8;i++){
   const x=247+n(101),y=105+n(54);
   crown(x,y,.98,i%2);
   if(i%2)vine(x+11,y,54+n(45))
  }
  for(let i=0;i<3;i++)for(const x of [112,454])crown(x+n(67)-37,112+n(38),.84,i%2);
  function lamp(x,y){
   r(x,y-9,1,9,ink);
   bar(x-4,y,9,12,'#ed6855',gold);r(x-2,y+1,5,9,gold);r(x-1,y+2,3,7,white);
   bar(x-5,y-1,11,3,bark,honey);r(x-3,y+10,7,2,dark);r(x,y+12,1,5,rose);
   glow(x,y+5,19,'#ffb33370')
  }
  function post(x,y){
   bar(x-3,y-13,7,17,bark,clay);r(x-1,y-12,2,14,clay);
   bar(x-4,y-15,9,5,honey,butter);r(x-3,y-5,7,2,gold)
  }
  function planter(x,y,length){
   bar(x,y-6,length,9,clay,honey);bar(x-1,y-8,length+2,5,bark,honey);
   for(let i=3;i<length-1;i+=5){
    tuft(x+i,y-11,3);flower(c,x+i,y-15-n(4),n(3))
   }
  }
  // The rope bridges line up with each island's openings in the railing.
  const decks=[[5,10,10,12],[4,17,10,21],[14,16,21,20],[24,11,30,14],[25,18,29,20],[15,23,21,26]];
  const bridges=[[7,13,8,16],[11,18,13,19],[22,18,24,19],[26,15,27,17],[17,21,19,22]];
  for(let [a,b,l,m] of [...decks,...bridges])floor(a,b,l,m);
  for(let [a,b,l,m] of decks){
   const x=a*16,y=b*16,u=(l+1)*16,v=(m+1)*16;
   bar(x+3,v-6,u-x-6,19,bark,rose);
   for(let i=x+8;i<=u-8;i+=16)bar(i-3,v,7,14,clay,honey);
   bar(x+2,v+3,u-x-4,5,bark,clay);
   for(let i=x+3;i<u;i+=14)if(!pass[m+1][i>>4])vine(i,v+5,6+n(30))
   r(x,y,u-x,v-y,bark);
   for(let j=y;j<v;j+=8)for(let i=x;i<u;i+=16){
    const tint=['#b57056','#c17c54','#b8714f','#cc8259'][n(4)];
    r(i,j,16,7,tint);r(i+1,j,15,1,'#e99f64');
    r(i+n(8),j+3,2+n(6),1,'#945350');if(n(3)===0)r(i,j,1,7,plum)
   }
   for(let i=x;i<u;i+=16){
    if(!pass[b-1][i>>4])bar(i,y-4,17,6,bark,honey);
    if(!pass[m+1][i>>4])bar(i,v-4,17,6,bark,honey);
   }
   for(let j=y;j<v;j+=16){
    if(!pass[j>>4][a-1])bar(x-2,j,5,17,bark,honey);
    if(!pass[j>>4][l+1])bar(u-3,j,5,17,bark,honey)
   }
   for(let i of [x,u])for(let j of [y,v])post(i,j);
  }
  for(let [a,b,l,m] of bridges){
   const wide=b===18,x=a*16,y=b*16,u=(l+1)*16,v=(m+1)*16;
   const length=wide?u-x:v-y,breadth=wide?v-y:u-x;
   function mark(i,j,p,q,col){if(wide)r(x+i,y+j,p,q,col);else r(x+j,y+i,q,p,col)}
   for(let i=0;i<length;i+=8){
    const h0=n(3);mark(i,h0,8,breadth-2,ink);mark(i+1,h0,6,breadth-4,clay);
    mark(i+1,h0,2,breadth-6,honey);mark(i+1,breadth-7,6,3,bark)
   }
   for(const side of [0,breadth])for(let i=0;i<length;i+=2){
    const dip=5*Math.sin(i*Math.PI/length);
    if(wide){
     if(i%8===0)mark(i,side-9+dip,2,10-dip,bark);
     mark(i,side-11+dip,2,3,ink);mark(i,side-11+dip,2,1,gold)
    }else{
     mark(i,side-1,2,4,ink);mark(i,side,2,2,honey)
    }
   }
   for(let i of [x,u])for(let j of [y,v])post(i,j)
  }
  function house(x,y,a,p){
   // Timber frame, thick shingle ridges, carved door and round glass.
   bar(x-a,y-47,2*a+1,48,bark,clay);
   for(let j=0;j<5;j++)bar(x-a+2,y-43+8*j,2*a-3,9,j%2?clay:'#a35a48',honey,bark);
   for(const s of [-1,1]){
    const u=x+s*(a-5);
    bar(u-3,y-40,7,40,bark,clay);r(u-2,y-37,2,34,clay);bar(u-4,y-8,9,9,plum,gold);
    if(a>26){
     const k=x+s*(a-16);
     bar(k-7,y-29,15,20,dark,honey);r(k-4,y-26,9,13,butter);
     r(k-4,y-25,9,6,gold);r(k-4,y-21,9,1,plum);r(k,y-26,1,13,plum);
     planter(k-9,y-1,18)
    }
   }
   oval(x,y-22,12,11,ink);oval(x,y-22,10,9,honey);bar(x-12,y-22,25,23,bark,honey);
   oval(x,y-22,8,7,dark);r(x-8,y-22,17,21,dark);
   for(let i=-7;i<8;i+=4)r(x+i,y-21,3,20,p[1]);
   gem(x,y-23,4,5,p[3],mint);r(x+4,y-10,2,2,gold);
   for(let j=0;j<2;j++){
    const length=2*a+18-j*12;
    bar(x-(length>>1),y-46-j*4,length,8,bark,honey)
   }
   // A bell-shaped roof made of staggered green, vermilion or violet scales.
   for(let k=0;k<7;k++){
    const v=y-80+k*5,l=6+Math.round((a+5)*(k/6)**1.3);
    for(let j=0;j<6;j++){
     const m=l+Math.floor(j*(k+1)/6);
     r(x-m-1,v+j,m*2+3,2,ink);r(x-m,v+j,m*2+1,1,p[j===0?3:1]);r(x-m,v+j,m,1,p[j===0?3:2]);
     if(j===5)r(x-m,v+j,2*m+1,1,p[0]);
     if(j===3)for(let i=-m+2;i<m-2;i+=6)r(x+i,v+j,1,3,p[0]);
     r(x-m,v+j,2,1,honey);r(x+m-1,v+j,2,1,clay)
    }
   }
   r(x-1,y-87,3,9,ink);gem(x,y-87,3,5,p[3],butter);
   oval(x,y-51,11,11,ink);oval(x,y-51,9,9,honey);oval(x,y-51,7,7,dark);oval(x,y-51,6,6,butter);
   r(x-1,y-58,2,14,bark);r(x-7,y-52,14,2,bark);
   for(const s of [-1,1])lamp(x+s*(a+4),y-32);
  }
  house(289,256,41,['#193849','#17666e','#1f9691','#86d77e']);
  house(436,176,39,['#452649','#843952','#ce5159','#ff9a55']);
  house(80,272,24,['#303854','#505287','#8376ae','#d6b7ee']);
  // A lookout telescope and the twin ladders back to the forest.
  function telescope(x,y){
   for(let i=0;i<16;i++){
    const j=i>>1;
    for(let s of [-1,1]){r(x+s*j-2,y-15+i,4,1,ink);r(x+s*j-1,y-15+i,2,1,honey)}
   }
   for(let i=-12;i<14;i++){
    const a=i<-3?6:4,v=y-21+(i>>1);
    r(x+i,v-a,1,a*2,ink);r(x+i,v-a+1,1,2*a-2,i%7===0?clay:honey);r(x+i,v-a+2,1,2,butter)
   }
   oval(x-12,y-27,4,7,ink);oval(x-12,y-27,2,5,cyan);r(x-13,y-31,2,3,white)
  }
  telescope(px(8),160);
  for(let i=0;i<7;i++){
   const y=414+i*7;
   bar(279,y,34,6,clay,butter);r(277,y,4,7,bark);r(313,y,4,7,bark);
  }
  for(let i=0;i<3;i++){r(290+2*i,414+i*2,12-4*i,2,white)}
  for(const [x,y,len] of [[65,307,21],[133,273,30],[229,259,16],[343,259,22],[390,178,18],[453,225,29],[407,295,21],[444,295,29],[256,373,18],[320,373,24],[91,159,23],[144,160,24]])planter(x,y,len);
  for(const [x,y] of [[66,330],[461,335],[336,412],[255,412],[335,302],[115,206],[465,231]]){
   bar(x-2,y-27,5,29,bark,honey);bar(x-3,y-29,15,4,clay,butter);lamp(x+9,y-20)
  }
  for(const [x,y] of [[176,187],[181,293],[356,211],[372,318],[98,354],[440,365],[221,399],[445,124]]){
   for(let i=0;i<7;i++)pollen(x+n(50)-25,y+n(35)-10)
  }
  for(let i=0;i<6;i++){
   const a=n(580);
   for(let s of [-1,1])r(a+3*s,36+i*7,4,1,'#3f6371');
   r(a+1,37+i*7,4,1,'#3f6371')
  }
  for(let x=0;x<w;x+=48)crown(x,h-4+n(29),1.1,n(2));
 }else{
  // The ancient roots twist around an open shaft. Cool gold sunlight falls on
  // the guardian, and the outer pool reflects the turquoise marks in the bark.
  r(0,0,w,h,'#0d263d');
  for(let x=-8;x<w+10;x+=18){
   const y=n(129);
   r(x,0,9+n(9),h,'#194350');r(x,0,3+n(4),h,'#21535a');
   for(let i=0;i<8;i++)r(x+n(16),y+n(92),2,2,'#7fa968');
  }
  glow(X,83,171,'#47aa85');glow(X,77,102,'#f8e995');glow(X,65,52,'#ffface');
  for(let x=0;x<w;x+=7){
   const near=Math.abs(X-x)<65;
   if(near&&n(3))continue;
   const y=125+n(43);
   r(x,y,7,h-y,'#235555');r(x,y,7,2,'#5d956d')
  }
  for(let y=146;y<h;y+=2){
   r(0,y,w,2,['#174556','#1a505c','#215965','#17605e'][n(4)]);
   for(let i=0;i<9;i++){
    const u=n(w),m=3+n(26);
    r(u,y,m,1,n(3)?'#1f7273':'#56b999');
    if(!n(4))r(u+2,y+2,m>>1,1,mint)
   }
  }
  for(const s of [-1,1]){
   const a=X+s*139;
   trunk(a,-32,208,39,12);
   for(let i=0;i<4;i++)crown(X+s*(139+n(50)),125+i*49,1.3,2);
  }
  function root(ax,ay,bx,by,cx,cy,size){
   // Quadratic taproots with a bright cambium seam that narrows at the tip.
   const colors=[ink,'#3d3946','#66504a'];
   for(let k=0;k<3;k++)for(let j=0;j<=82;j++){
    const u=j/82,f=1-u,x=f*f*ax+2*u*f*bx+u*u*cx,y=f*f*ay+2*u*f*by+u*u*cy;
    const z=Math.max(2,Math.round(size*(1-u*.91)));
    oval(x,y-k*z*.14,Math.max(1,z-k),Math.max(1,z*(.79-k*.23)|0),colors[k])
   }
   for(let j=0;j<=82;j++){
    const k=j/82,f=1-k,x=f*f*ax+2*k*f*bx+k*k*cx,y=f*f*ay+2*k*f*by+k*k*cy;
    const z=Math.max(2,Math.round(size*(1-k*.91)));
    r(x-1,y-z*.41,3,Math.max(1,z*.14|0),j%15<3?mint:'#42ac83')
   }
  }
  for(const s of [-1,1]){
   root(X+s*146,148,X+s*105,29,X+s*19,-3,25);
   root(X+s*160,98,X+s*70,69,X+s*59,143,18);
   root(X+s*140,140,X+s*121,167,X+s*26,150,21);
   root(X+s*143,160,X+s*88,193,X+s*143,236,21);
   root(X+s*158,168,X+s*185,215,X+s*139,267,18);
   root(X+s*160,200,X+s*121,265,X+s*42,314,14);
   for(let i=0;i<6;i++){
    let x=X+s*(83+n(56)),y=69+n(39);vine(x,y,12+n(43));
   }
   for(let i=0;i<5;i++)crown(X+s*(62+i*28),n(46),.84+.19*i,2);
   for(let i=0;i<3;i++)crown(X+s*(138+n(40)),291+n(45),.82+.15*i,2);
  }
  for(let i=0;i<64;i++){
   const x=X+n(154)-77,y=n(90);r(x,y,1,2+n(16),'#fff7ab47');
  }
  for(let i=0;i<24;i++)vine(X+n(215)-108,n(12)-23,20+n(54));
  for(let i=0;i<7;i++)crown(X-99+i*34,n(15)-15,.75,1);
  function dais(x,y,a,b){
   for(let k=14;k>=0;k--){
    const color=k>11?ink:k>8?'#274251':k>6?'#406065':k>3?'#263345':k>1?'#63766e':'#9ca781';
    oval(x,y+k,a,b,color)
   }
   oval(x,y,a-3,b-2,'#39495b');oval(x,y,a-8,b-5,'#617477');
   for(let i=-b+9;i<b-9;i+=7){
    const d=Math.floor((a-11)*Math.sqrt(1-i*i/(b-8)**2));
    for(let j=-d;j<d;j+=16)r(x+j,y+i,Math.min(15,d-j),6,['#7f8c7b','#86957d','#718478','#8d967e'][n(4)])
   }
   function ring(p,q,width,col){
    oval(x,y,p,q,ink);oval(x,y,p-1,q-1,col);oval(x,y,p-width,q-width,'#415760');
   }
   ring(Math.floor(a*.65),Math.floor(b*.65),3,'#dad783');
   ring(Math.floor(a*.59),Math.floor(b*.59),2,'#49bea9');
   oval(x,y,Math.floor(a*.55),Math.floor(b*.52),'#566e68');
   for(let i=0;i<16;i++){
    const angle=i*Math.PI/8,u=x+Math.cos(angle)*a*.78,v=y+Math.sin(angle)*b*.78;
    if(i%2===0)gem(u,v,4,5,'#1c8984',mint);
    else oval(u,v,2,1,butter)
   }
   for(let layer=0;layer<2;layer++)for(let j=0;j<8;j++){
    const q=j*Math.PI/4;
    for(let k=0;k<29;k++){
     const u=x+Math.cos(q)*(k+4),v=y+Math.sin(q)*(k+4)*.68;
     const m=Math.max(1,Math.round(5*Math.sin(k*Math.PI/28)));
     oval(u,v,m+1-layer,m-layer,layer?(j%2?'#b8d68d':'#56cca9'):ink)
    }
   }
   gem(x,y,6,8,'#168777',mint)
  }
  // Lower landing, guardian ring, and the inset stair leading to the surface.
  floor(10,16,12,20);
  for(let j=0;j<6;j++){
   let y=267+j*11;
   bar(X-27,y,54,12,'#475b61','#8cb2a0');
   r(X-24,y+2,48,4,'#819681');r(X-14,y+2,18,1,'#c9cf85');
   for(let s of [-1,1])bar(X+s*27-3,y-1,7,12,'#234d59','#53c3a3')
  }
  dais(X,216,116,67);
  floor(9,9,13,9);floor(7,10,15,10);floor(6,11,16,11);floor(5,12,17,14);
  floor(6,15,16,15);floor(7,16,15,16);floor(9,17,13,17);
  oval(X,142,49,11,ink);oval(X,139,49,11,'#779f83');oval(X,139,45,9,'#284655');oval(X,139,39,7,'#99eeae');
  for(let k=0;k<9;k++)r(X-34+k*8,144,2,3,'#42c6a7');
  function marker(x,y){
   oval(x,y,14,6,'#0d2234');bar(x-10,y-9,21,9,'#36495b','#8da389');
   bar(x-7,y-35,15,27,'#3b5762','#b5d9a1');bar(x-5,y-31,11,21,'#163445','#739380');
   gem(x,y-20,3,7,'#21bbba',mint);
   bar(x-9,y-39,19,6,'#32525c','#bdce8d');gem(x,y-44,4,8,'#5ac69c',butter);
   glow(x,y-41,21,'#73ffaf66');tuft(x,y-1,11)
  }
  for(let s of [-1,1]){
   marker(X+s*93,176);marker(X+s*109,270);marker(X+s*40,334);
   for(let i=0;i<5;i++)crown(X+s*(69+i*30),352-n(11),.76+i*.06,i%2?2:1);
  }
  for(let i=0;i<3;i++)r(X-6+i*2,326+i*2,12-i*4,2,white);
  for(let i=0;i<160;i++){
   const x=n(w),y=n(h);
   if(!pass[y>>4][x>>4]){r(x,y,1+n(2),1,n(2)?mint:gold);if(n(2))pollen(x,y)}
  }
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++)if(!pass[j][i])blocked.add(i+','+j);
 return {W,H,cv,blocked,decor:[],surf}
}
;

// ── leaf.js ──
'use strict';
// Verdant Hollow. Branch tips, hands, the beard and the acorn lights all have
// their own motion. Quantised sprite poses are drawn once into a small atlas.
const {drawOaklord,drawLeaf}=(()=>{
 const cache=new Map();
 const ink={
  k:'19172a',s:'321f2a',b:'572f2a',c:'85412c',d:'b96337',e:'de9351',f:'ffca70',g:'ffed9f',h:'ffffe3',
  K:'142833',M:'164034',P:'215633',S:'387034',G:'58932b',L:'90bd26',Y:'c4df37',H:'f7f465',J:'e1ffa6',
  q:'0c6044',t:'35ce69',u:'a9ff5d',v:'e9ff94',w:'fffbe7',m:'563941',n:'805858',p:'b98771',
  a:'e4bc95',i:'fff1ca',r:'a43532',R:'e86232',O:'ff944b',A:'ffc37d',E:'ed5879'
 };
 function build(w,h,draw,...params){
  const canvas=tileCanvas(w,h),ctx=canvas.getContext('2d');
  const rows=Array.from({length:h},()=>Array(w));
  let mirror=false,dy=0,dx=0;
  function move(x=0,y=0,flip=false){dx=x;dy=y;mirror=flip}
  function at(k,x,y){
   x=Math.round((mirror?w-1-x:x)+dx);y=Math.round(y+dy);
   if(x>=0&&x<w&&y>=0&&y<h)rows[y][x]=k
  }
  function line(k,...a){
   for(let j=2;j<a.length;j+=2){
    const x=a[j-2],y=a[j-1],u=a[j],v=a[j+1],n=Math.max(1,Math.abs(u-x),Math.abs(v-y));
    for(let i=0;i<=n;i++)at(k,x+(u-x)*i/n,y+(v-y)*i/n)
   }
  }
  function poly(k,edge,...a){
   const yy=a.filter((_,i)=>i%2),end=Math.max(...yy);
   for(let y=Math.min(...yy);y<end;y++){
    const cut=[];
    for(let j=0;j<a.length;j+=2){
     const p=(j+2)%a.length;
     if((a[j+1]>y)===(a[p+1]>y))continue;
     cut.push(Math.round(a[j]+(y-a[j+1])*(a[p]-a[j])/(a[p+1]-a[j+1])))
    }
    cut.sort((x,y)=>x-y);
    for(let j=0;j<cut.length;j+=2)for(let x=cut[j];x<=cut[j+1];x++)at(k,x,y)
   }
   line(edge||k,...a,a[0],a[1])
  }
  const fill=(k,...a)=>poly(k,null,...a),rim=(k,...a)=>poly(k,'k',...a);
  function oval(k,x,y,rx,ry){
   for(let j=-ry;j<=ry;j++){
    const hw=Math.floor(rx*Math.sqrt(1-Math.pow(j/(ry+.31),2))+.18);
    for(let i=-hw;i<=hw;i++)at(k,x+i,y+j)
   }
  }
  function art(x,y,...pattern){
   pattern.forEach((row,j)=>{for(let i=0;i<row.length;i++)if(row[i]!=='.')at(row[i],x+i,y+j)})
  }
  draw({at,line,fill,rim,oval,art,move},...params);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const color=rows[y][x]||((rows[y-1]?.[x]||rows[y+1]?.[x]||rows[y][x-1]||rows[y][x+1])?'k':null);
   if(!color)continue;
   const start=x;
   while(x+1<w&&rows[y][x+1]===color)x++;
   ctx.fillStyle='#'+ink[color];ctx.fillRect(start,y,x-start+1,1)
  }
  return canvas
 }
 function stamp(c,x,y,w,h,flip,id,painter,...params){
  const tag=id+params.join(':');
  if(!cache.has(tag))cache.set(tag,build(w,h,painter,...params));
  c.save();c.imageSmoothingEnabled=false;c.translate(Math.round(x),Math.round(y));
  if(flip)c.scale(-1,1);
  c.drawImage(cache.get(tag),-(w>>1),1-h);c.restore()
 }
 function oak({at,line,fill,rim,oval,art,move},frame){
  const t=frame*Math.PI/12,sway=Math.round(Math.sin(t)),breath=Math.round(Math.cos(t));
  const wind=Math.round(Math.cos(t+.9));
  const leaf=(x,y)=>art(x,y,'....k','..kLLk','.kYGSk','kHYGk','kYLk','kGk');
  function sprig(x,y,l=0){
   art(x,y,'..kkk','kPYHYLk','kLYLSGGLk','kYLPLPLGLk','GGPGLkSGGk','SPkGGk..Sk','P.kGSk','..kSk');
   if(l)leaf(x-3,y+1);
   at('H',x+3,y+1);line('Y',x+2,y+2,x+1,y+4);at('Y',x+5,y+3)
  }
  // Layered canopy. Each branch has its own lobed crown and hanging fruit.
  function tuft(x,y,size,shade){
   const ramp=shade?'KMPSGL':'MPSGLYH';
   const r=size;
   const lobe=(u,v,rx,ry)=>{
    oval('K',u,v,rx+1,ry+1);
    oval(ramp[1],u,v,rx,ry);
    oval(ramp[2],u,v-1,rx,ry-1);
    oval(ramp[3],u,v-2,rx-1,Math.max(1,ry-2));
    oval(ramp[4],u-1,v-3,rx-2,Math.max(1,ry-3));
    oval(ramp[5],u-1,v-4,Math.max(1,rx-4),1);
    line(ramp[shade?4:6],u-rx+2,v-3,u-2,v-ry+1,u+1,v-ry+1);
   };
   lobe(x,y,r,7);
   lobe(x-r+4,y+2,6,4);lobe(x+r-4,y+2,6,4);
   for(const d of [-1,1]){
    const u=x+d*(r-4);
    line(ramp[4],u,y-2,u+d*4,y-1,u+d*6,y+1);
    line(ramp[5],u,y-2,u+d*3,y-1);
    at(ramp[4],u+d*5,y);
    line(ramp[shade?5:6],x+d*2,y-6,x+d*5,y-5);
    at(ramp[5],x+d*3,y-4)
   }
   for(let j=-r;j<=r;j+=3){
    const u=x+j,v=y+(Math.abs(j)*4+7)%3;
    const z=(j+3*r)%5;
    line(ramp[2],u-1,v+3,u,v+6,u+1,v+4);
    line(ramp[3],u-1,v+2,u,v+4,u+2,v+2);
    line(ramp[4],u-1,v-1,u,v+1,u+1,v-1);
    at(ramp[5],u,v-1-z%3);
    if(z%2===0)line(ramp[5],u-1,v-4,u+1,v-3)
   }
  }
  let lamp=0;
  function acorn(x,y){
   const on=Math.sin(t+lamp++*1.8)>-.25;
   art(x-3,y,'...b','..SGLk','.kbecdk','kdefedb','kbcccbb','.kqtqk','..kuk','...v');
   if(on){
    art(x-2,y+4,'Stuvt','.uwv.','..v');
    at('Y',x-4,y+5);at('J',x+3,y+6)
   }
  }
  move(sway,0);
  oval('K',51,26,39,15);
  for(const [x,y,r] of [[39,16,17],[62,14,17],[23,24,13],[79,23,15],[18,31,11],[85,31,12],[33,32,15],[67,32,15],[51,29,16]])tuft(x,y,r,1);
  for(const mirror of [false,true]){
   move(sway,breath,mirror);
   rim('c',53,38,43,26,35,25,30,23,28,19,22,16,18,13,27,13,33,20,42,21,36,12,32,9,38,9,44,13,51,24,54,17,59,20);
   fill('d',46,24,42,16,46,19,51,28,51,34,44,26,33,24,30,20,40,23);
   line('e',36,12,42,15,46,23,50,29);line('f',23,14,29,17,34,22,43,23);
   rim('c',47,33,39,29,33,28,21,31,12,28,15,25,21,28,30,26,34,22,38,23,36,26,42,27);
   line('e',16,26,22,29,30,27,34,24);line('d',36,27,41,29,45,32)
  }
  move(sway,0);
  for(const [x,y,r] of [[15,26,10],[85,26,11],[28,15,11],[76,16,11],[45,10,12],[62,10,11]])tuft(x,y,r,0);
  for(const [x,y] of [[21,21],[32,16],[68,15],[88,28],[61,14],[37,12],[28,30]]){
   art(x-2,y-1,'....L','..GLY','.GYLG','.GLS','GS')
  }
  for(const [x,y] of [[17,27],[26,31],[29,17],[38,10],[47,15],[62,11],[70,19],[79,16],[79,31],[88,25]])acorn(x,y);
  move();
  // Split roots behind the torso. Thick winding ridges taper at the ground.
  for(const m of [false,true]){
   move(0,0,m);
   rim('b',51,54,41,54,32,62,22,64,17,68,15,75,9,78,6,82,2,84,10,84,16,80,24,77,24,80,20,85,28,84,30,80,29,76,31,71,42,70,47,64);
   fill('c',45,57,39,61,35,69,30,68,26,71,23,76,14,79,19,74,20,69,23,66,35,64,41,57);
   fill('d',37,64,32,67,26,66,21,68,17,75,12,78,10,82,17,78,22,76,25,70,34,69);
   line('e',35,64,32,65,24,65,19,69,17,75,12,78,9,82);
   line('f',20,69,18,74,14,77);
   line('k',31,68,27,68,24,72,25,75,27,78,26,81,23,84);
   line('d',31,69,28,69,25,72,28,77,28,81,25,83);
   line('e',19,79,20,76,22,75,24,76);
   line('c',32,71,34,77,31,81);line('k',35,71,37,76,34,79);
   line('d',14,80,8,83,4,83);line('e',9,82,6,83);at('f',4,83);
   line('e',25,80,22,83);line('f',24,81,22,83);
   line('d',30,75,32,77,30,81);line('e',31,77,30,79);
   sprig(22,62);leaf(11,75)
  }
  move();
  // Branch hands flex at the elbow. Gold cuffs each carry a bright emerald.
  function gem(x,y){
   art(x-3,y-5,'...g','..gfg','.fgqgf','fgqtqgf','ggtvufg','fgvhtgf','.futqg','.fgqff','..fgf','...f')
  }
  for(const m of [false,true]){
   const lift=Math.round(Math.sin(t+(m?1.6:0))*2);
   move(0,0,m);
   rim('b',43,36+breath,34,37+breath,29,42,27,48,22,50,17,48+lift,13,54+lift,18,60+lift,25,61+lift,31,57,37,49,42,48);
   fill('c',40,38+breath,33,40,28,50,24,53,18,52,16,54,22,59+lift,28,57,36,46);
   fill('d',37,41,34,44,29,53,23,56+lift,19,54+lift,23,53+lift,27,51,32,43);
   line('e',32,43,28,50,22,53+lift,18,51+lift);
   line('c',34,47,33,51,28,57,21,59+lift);
   sprig(28,40+breath,1);
   move(0,lift,m);
   rim('c',21,57,16,57,10,52,6,49,4,43,5,39,8,36,10,37,8,42,10,43,9,39,12,35,15,34,17,35,13,38,13,41,16,39,19,39,20,41,17,42,16,46,18,47,20,44,19,42,23,43,24,47,22,51,25,55,23,58);
   fill('d',7,38,7,44,13,48,17,52,21,54,19,56,12,51,6,46);
   line('f',8,38,6,41,7,45,12,48);line('e',13,49,17,53,20,54);
   line('b',7,47,10,48,14,52,16,55);
   line('b',10,43,13,46,16,47,18,50,21,51);
   line('e',16,35,12,37,11,40,13,44,16,43,17,41,19,40);
   line('f',11,40,12,37,15,35);at('h',15,35);
   line('d',11,43,14,45,18,48,20,47,21,44);
   line('e',21,44,22,47,19,49,17,49);
   line('b',16,46,14,45,13,42,15,40);
   line('g',15,41,17,40,19,40);
   line('e',12,49,17,50,21,53,22,55);
   line('g',16,55,15,50,23,51,25,56);line('f',17,56,24,58);
   gem(20,54);sprig(11,56,1);leaf(23,56)
  }
  move();
  // Trunk and foreground roots. The illuminated grain winds down around the core.
  rim('b',39,36,50,31,61,32,66,38,64,45,59,52,60,59,67,67,62,72,62,78,68,84,75,86,65,86,57,84,61,88,51,86,48,83,46,87,40,87,37,85,34,87,28,87,35,82,37,73,33,69,33,65,39,60,42,54,38,48,36,43);
  fill('c',53,34,62,35,64,41,55,51,56,57,62,65,59,72,60,78,56,81,50,79,45,84,44,79,41,81,41,75,36,68,41,60,44,53,40,44);
  fill('d',56,38,62,41,54,48,52,56,55,61,57,69,55,73,58,78,54,77,51,73,52,67,47,61,48,53,45,48);
  line('s',61,43,56,49,55,57,61,64,62,69,60,73,61,79,66,84);
  line('d',58,52,57,57,63,64,63,68,61,75,64,82,69,85);
  line('e',59,53,59,58,65,65,64,69,61,74,63,80,67,84,72,85);
  line('b',42,61,40,68,44,73,43,79,37,84);
  line('d',42,59,41,67,45,73,44,78,42,80,38,80,34,85);
  line('e',44,57,42,62,43,67,48,74,46,78,40,82,37,82,34,85);
  line('f',36,83,40,82,46,78,47,74,43,68);
  fill('s',51,68,50,74,48,78,43,81,43,85,47,82,50,82,54,85,58,86,55,83,54,79);
  line('d',49,72,48,77,44,80,42,84,40,86);
  line('f',50,69,51,74,48,79,45,80,43,84,42,85);
  line('e',52,74,51,80,54,84,58,87);
  line('e',56,79,60,82,64,83);
  line('f',60,80,63,82,68,82);
  fill('e',60,37,61,41,52,48,51,55,56,63,53,65,49,58,50,49);
  line('f',62,37,62,40,54,46,51,50,51,55,56,63,57,67);
  line('g',61,41,55,45,52,48);
  line('e',41,44,45,53,44,59,39,63,40,66);
  line('f',45,50,46,57,42,62,41,64);
  sprig(34,56,1);sprig(58,57);leaf(57,76);leaf(35,70);
  fill('c',41,61,48,57,56,58,59,62,54,61,50,68,46,62);
  line('f',37,65,41,61,46,61,51,56,55,59,59,59,64,62);
  gem(50,62);gem(53,49);
  // Head, antler-shaped diadem and a flowing cream beard.
  move(sway,breath);
  rim('b',39,24,51,21,59,25,66,34,61,33,66,40,61,39,60,45,55,40,49,44,46,42,41,44,38,39,35,36,36,32,32,30,37,29);
  fill('d',42,27,53,24,58,26,62,31,54,29,59,33,62,38,54,35,56,39,48,36,39,37,37,32);
  fill('e',49,25,55,25,60,29,55,28,49,30);
  line('f',48,29,53,28,56,28,59,30);
  line('f',49,33,55,32,60,34);line('e',53,35,58,38,59,41);
  sprig(60,31);leaf(33,29);
  fill('c',37,31,45,30,51,32,52,37,48,40,45,41,38,38);
  fill('s',36,31,43,34,51,30,54,30,51,34,47,36,42,35,38,35);
  if(frame!==17){
   line('u',37,32,40,34,41,34);line('h',38,33,39,33);
   line('t',45,34,49,32,51,32,48,34);
   line('v',46,34,50,32);line('w',47,33,49,33)
  }
  rim('e',44,31,46,30,44,35,46,37,43,38,40,36);
  line('g',44,32,42,36,44,36);
  rim('e',32,24,40,28,45,30,54,25,66,24,58,27,50,30,44,33,40,31,36,30);
  line('g',34,26,39,29,45,31,54,26,62,25);line('h',50,28,55,26);
  rim('e',37,27,36,20,42,25,45,18,48,25,56,19,53,25,45,31);
  line('g',38,23,42,28,45,21,47,28,53,23);
  gem(45,26);
  rim('e',41,37,45,36,50,37,54,40,56,45,53,44,54,49,51,47,50,52,46,48,45+wind,54,39+wind,57,41,52,35+wind,55,33+wind,54,38,49,32,51,37,45,34,45,37,40);
  fill('f',43,39,47,38,51,41,52,46,48,43,49,48,45,44,43,52,39,55,42,49,37,53,39,48,36,48);
  line('c',43,40,40,40,37,44,41,42,46,42,49,44);
  line('g',43,38,48,38,53,41,55,44);
  line('h',45,38,48,39,52,42);
  line('g',41,38,38,39,35,43);
  line('g',42,43,39,47,35,49);
  line('g',43,43,43,46,40,50,35+wind,54);
  line('g',44,44,45,48,44+wind,52,41+wind,55);
  line('g',46,43,48,46,49,50);
  line('d',45,39,49,41,51,44);
  line('h',43,37,47,37,51,39);
  at('h',37,41);at('h',43,46);at('h',45,48);
  line('g',49,37,53,38,54,40);
  line('f',57,36,59,39,59,43);line('d',60,37,61,40);
  at('Y',57,28);at('g',61,26)
 }
 function small({at,art,move,line},horn,gait,frame){
  const pulse=frame===1||frame===2?1:0,lift=gait?gait-1:pulse;
  const stride=gait===1?-1:gait===2?1:0,blink=frame===6;
  // Opposite fore and hind legs advance in pairs.
  function foot(x,y,v,front,near){
   const step=v<0?2:0;
   const top=front?x:x-1;
   line(near?'n':'m',top+1,y-5,top+2,y-3,x+v+1,y-step);
   const u=x+v;
   if(horn){
    art(top,y-6,near?'napn':'mnnm',near?'aaapn':'mnnnm',near?'aapn':'mnm');
    art(u,y-4-step,...(near?['.eORR','OARrR','pnmn','aiain','iiaip']:['.mdc','mdcm','.nm','pann','aapn']))
   }else{
    art(top,y-6,near?'mnnm':'ssmm',near?'annm':'smm',near?'nmms':'mms');
    art(u,y-4-step,...(near?['.nmnm','.nnnm','pnpmn','aiain','i.i.i']:['.sms','msm','nmn','apan','a.a']))
   }
  }
  foot(3,21,-stride,true,false);foot(13,21,stride,false,false);
  move(0,lift);
  if(!horn){
   art(19,9+pulse,'....i','...ai','..iap','niian','nnpm','mms');
   art(4,8,'....nppppppppn','..mnaiiiiiaaaann','mnppiiinnnnnnnmnn','nnpnapiappnnnmmnnm','mmnnaapnnnnniimmmn','mmmaiiappnmmiaimmn','.mmaiiaapnmmaianm','..mmmaappnmmmnmm','....mmaaannmmmm','......mmmmsss');
   art(6,4,'.......LL','...LGLYYLGLG','..LYYYLLLLLGGPL','.GYLLGGLYLLLPPG','GLGGSSGGLSGGSLGS','GSSPSGLLYSGGGLLLG','SPMSGLGLGPPSSGLSG','PMPSGSSGPMPPSSPGGP','..MPPSPP..PMPSPGSP','...PMMP....M.PPP','....M.........M');
   art(12,1-pulse,'.YL.....LL','..GL.GLGLY','..LLYLGGL','...LLGLL','....SG');
   art(1,5,'......pppp','...aiiiiaai','.aiiiiaimma','iiiiaapnmmi','aiiappppai','nnnnnnnpn','smnmmmnm','nnnmmnm','..mmsmi','.....nai');
   art(0,8,'......LYL','...GLYLG','..LGGLG','..mkukk','nkmkhi','kpnmm','..mm');
   at(blink?'k':'u',4,11);at(blink?'m':'h',4,12);at(blink?'m':'k',5,12);at('a',0,12);at('n',7,11);
   move();
   foot(18,22,-stride,false,true);foot(8,22,stride,true,true);
   art(8,12+lift,'..GLLGS','GLYLGGP','GSPSPSP','P.miian','..apnm')
  }else{
   art(19,7+pulse,'...GL','...YLG','....LG','....Sn','...pn','nnnn');
   art(6,7,'....rrccccc','..mnnpppppncc','mppaaappppnnnmc','pnaapppppppnmmmc','naapnnnppapppnmn','nnpmmnnppnnpnppnm','nppmnnnmmmmmnapnm','pmnmnnmmmsmmnppnm','mnpmnnmmssmsnmnn','.mmmnnmsssssmmn','.....mms');
   art(7,4,'......LL','....rOGLGLL','..rOORRRSOrO','.OARROORRrROO','OORrOAOrRRrArRO','RrAOORRLOrRrRrRO','rROORRGLGRRRrRRR','rOAORrARRrr.rORO','OAORr.RRr...mROAr','RRr.........mRRO','r............cR');
   art(12,2,'.LYL','LGGL','SGG');
   art(5,4,'.....p','....ap','...pnm','p.nam','npRROO','nRAOrn','RROrnpp','ppnpppn','pnmnppm','apmnnm','pnmmm','mkkm','mEr');
   art(2,10,'......OAR','..nrOORp','..nOORkni','.npnmkhpm','napnnpn','nknnkk','mm.kEr','...pp');
   at(blink?'k':'h',8,13);
   art(0,2-windShift(frame),'..L','.Ld','.Gd','.dG','cec','bceG','bedc','bcdeL','.bcdG','..cecb','...bcde','....b');
   line('d',1,6,3,8,2,10,5,12);
   at('Y',4,9);at('Y',1,4);at('G',6,11);at('R',9,15);
   move();foot(19,22,-stride,false,true);foot(9,22,stride,true,true);
   art(11,10+lift,'...nrr','..rOOOR','.rOARrO','rAOrrr','nRrpa','mnapn','nppn','naap')
  }
 }
 function windShift(frame){return frame===3?1:0}
 return {
  drawOaklord(c,x,y,t=0){
   stamp(c,x,y,104,90,false,'oak',oak,Math.floor(t/116)%24)
  },
  drawLeaf(c,kind,x,y,dir='left',walk=0,t=0){
   const gait=walk?1+Math.floor(t/130)%2:0;
   const color=c.fillStyle;
   c.fillStyle='#130d2d64';c.fillRect(Math.round(x)-10,Math.round(y)-2,20,3);c.fillStyle=color;
   stamp(c,x,y,26,24,dir==='right','leaf',small,kind==='Briarhorn',gait,Math.floor(t/322)%8)
  }
 }
})();
;

// ── hollow.js ──
'use strict';
// Verdant Hollow. All permanent milestones are scoped to the chosen offline journey.
const leafKinds=['Mossback','Briarhorn'];
const forestStops={wood:[25,32],canopy:[18,23],root:[11,17]};
const woodNPC=[{kind:'terra',skin:'terra',x:25,y:28}];
const treeNPC=[
 {kind:'rivenTree',skin:'riven',x:16,y:17},
 {kind:'ivy',skin:'lyra',x:26,y:12},
 {kind:'seedKeeper',skin:'neighbour',x:8,y:19}
];
const leafHerd=leafKinds.map((kind,i)=>{
 const [x,y]=i?[38,24]:[15,27];
 return {kind,i,type:'wild',action:'Meet',x,y,home:{x,y},dir:'left',t:0,phase:0,next:400*i}
});
const runes=['dew','fern','sun'];
const glyphs={dew:'Dew',fern:'Fern',sun:'Sun'};
function inWood(id=scene){return Object.hasOwn(forestStops,id)}
function hasLeaf(){return leafKinds.some(k=>progress.sightings.includes(k))}
function newWood(){return {arrived:false,met:false,rubbing:false,runes:[],open:false,victory:false,sigil:false,read:false,pin:false,spar:false}}
function restoreWood(data,crown,sightings){
 const f=newWood(),v=data.wood;
 if(!crown||v?.arrived!==true)return f;
 f.arrived=true;f.met=v.met===true;
 const found=leafKinds.filter(k=>Array.isArray(data.sightings)&&data.sightings.includes(k));
 sightings.push(...found);
 f.rubbing=f.met&&found.length>0&&v.rubbing===true;
 if(f.rubbing&&Array.isArray(v.runes))f.runes=runes.filter(k=>v.runes.includes(k));
 f.open=f.runes.length===3&&v.open===true;
 f.victory=f.open&&v.victory===true;f.sigil=f.victory&&v.sigil===true;f.read=f.sigil&&v.read===true;
 f.pin=found.length===2&&v.pin===true;f.spar=v.spar===true;
 return f
}
function woodChart(id){
 if(id==='root')return maps.root=maps.root??buildRootheart();
 if(id==='canopy')return maps.canopy=maps.canopy??buildCanopy();
 const k=progress.wood.open?'livingBridge':'sealedWood';
 return maps[k]=maps[k]??buildHollow(progress.wood.open)
}
function woodSites(){
 const make=(kind,name,x,y,w,h,action='Read')=>({type:'site',kind,name,x,y,w,h,action});
 if(scene==='canopy')return [make('lower','Forest floor',18,26,57,20,'Climb'),make('lookout','Lookout',8,10,34,54,'Look')];
 if(scene==='root')return [make('rootExit','Hollow',11,20,50,19,'Leave'),
  {...make('oak','Oaklord',11,8,104,89,'Meet'),type:'guardian'}];
 return [...leafHerd,make('trail','Emberfall',25,35,48,17,'Leave'),make('climb','Highbough',10,19,87,103,'Climb'),
  make('dew','Dew stone',11,10,42,46),make('fern','Fern stone',32,30,42,46),make('sun','Sun stone',40,14,42,46),
  make('seal','Root seal',25,19,43,31,'Grow'),make('grove','Rootheart',25,7,101,94,'Enter')]
}
function woodPins(){
 return objects().map(o=>[o.name||({terra:'Terra',ivy:'Archivist Ivy',seedKeeper:'Seed keeper',rivenTree:'Riven'})[o.kind]||o.kind,o.kind,o])
}
function treeGoal(){
 const f=progress.wood;
 const goal=(target,title)=>({target,title});
 if(scene==='root'){
  if(!f.victory)return goal('oak','Face Oaklord');
  if(!f.sigil)return goal('oak','Claim the sigil');
  if(!f.read)return goal('oak','Read the roots');
  return goal('rootExit','Leave Rootheart')
 }
 if(scene==='canopy'){
  if(f.met&&hasLeaf()&&!f.rubbing)return goal('ivy','Find Archivist Ivy');
  if(f.rubbing&&f.runes.length===0)return goal('lookout','Visit the lookout');
  if(f.sigil&&leafKinds.every(k=>progress.sightings.includes(k))&&!f.pin)return goal('seedKeeper','Meet the seed keeper');
  if(f.sigil&&!f.spar)return goal('rivenTree','Spar with Riven');
  return goal('lower','Back to the forest')
 }
 if(!f.met)return goal('terra','Meet Guardian Terra');
 if(!hasLeaf())return goal('Mossback','Study a Leaf signal');
 if(!f.rubbing)return goal('climb','Climb to Highbough');
 const next=runes.filter(k=>!f.runes.includes(k)).map(k=>objectFor(k)).sort((a,b)=>distance(player,a)-distance(player,b))[0];
 if(next)return goal(next.kind,next.name+'  ·  '+f.runes.length+'/3');
 if(!f.open)return goal('seal','Unseal the roots');
 if(!f.read)return goal('grove','Enter Rootheart');
 if(!progress.storm.reply)return goal('terra','Skyrail · Stormspire');
 const missing=leafKinds.find(k=>!progress.sightings.includes(k));
 if(missing)return goal(missing,'Find '+missing);
 if(!f.spar||!f.pin)return goal('climb','Return to Highbough');
 return goal('trail','Back to Emberfall')
}
function treeSteps(){
 const f=progress.wood;
 return [[f.met,'Meet Guardian Terra'],[hasLeaf(),'Study a Leaf signal'],[f.rubbing,'Get Ivy’s rubbing'],[f.runes.length===3,'Trace the stones  ·  '+f.runes.length+'/3'],[f.open,'Grow the hidden bridge'],[f.read,'Uncover Oaklord’s secret']]
}
function crossPass(to){
 if(!progress.fire.crown||!['wood','ember'].includes(to))return;
 openPanel('pass',{to,started:now})
}
function passEnd(){
 if(modal?.type!=='pass')return;
 if(modal.to==='ember'){enterRegion('ember',20,21,'up');toast('Emberfall  ·  Ash trail');return}
 const first=!progress.wood.arrived;progress.wood.arrived=true;
 enterRegion('wood',25,32,'up');if(first)toast('Tap the goal at the top left to walk.',3400)
}
function fromBranch(dest){
 enterRegion('wood',10,19,'down');
 if(dest)go(dest);else toast('Verdant Hollow  ·  Forest floor')
}
function woodMeet(o){
 const f=progress.wood;
 if(o.kind==='cinder'&&progress.fire.crown){
  talk('cinder',['The ash has cleared. Follow the green lights from here and you’ll reach Terra’s camp.'],'Take the forest trail',()=>crossPass('wood'));return true
 }
 if(!inWood())return false;
 const guide=(who,line)=>{const q=treeGoal();talk(who,[line],q.title,()=>go(q.target))};
 switch(o.kind){
  case 'trail':crossPass('ember');break;
  case 'terra':
   if(!f.met)talk('terra',['Put your hand on the ground. Feel that? Three beats, then a pause. The whole forest is answering something.','Mossback and Briarhorn can hear it. Record either signal, then climb to Highbough.','Look for Ivy in the eastern treehouse. She keeps copies of the carvings beneath these roots.'],'Follow the tracks',()=>{f.met=true;remember();toast('Tap the goal to follow the trail.')});
   else if(f.sigil)talk('terra',['Want to see what lies beneath the forest again?'],'Read the roots',readRoots);
   else guide('terra',!hasLeaf()?'Look for Mossback to the west. Briarhorn likes the eastern trail.':!f.rubbing?'Climb the western tree to Highbough. Ivy is waiting above.':!f.open?'The three stones are linked. Take their marks to the seal at the river.':'Oaklord is waiting through the arch.');break;
  case 'climb':enterRegion('canopy',18,23,'up');toast('Highbough  ·  Treetop village');break;
  case 'lower':fromBranch();break;
  case 'ivy':
   if(!f.met||!hasLeaf())guide('ivy',f.met?'I need a Leaf signal to make the ink shine. Try the forest floor.':'Find Terra on the forest floor. She knows how to wake the ink.');
   else if(!f.rubbing)talk('ivy',['There! See how the ink follows the signal in your notes? This rubbing came from the tree at the heart of the forest.','Take it to all three stones. Trace their marks in any order, then bring them to the seal by the river.'],'Take the rubbing',()=>{f.rubbing=true;remember();toast('Visit the lookout or climb down.')});
   else talk('ivy',[f.open?'The oldest bridge in the valley has grown again.':'I can make out three words. Dew. Fern. Sun. Keep them in that order at the seal.'],'Visit the lookout',()=>go('lookout'));break;
  case 'lookout':openPanel('panorama');break;
  case 'seedKeeper':
   if(f.pin)talk('seedKeeper',['That little pin will stay green for as long as you travel together.']);
   else if(leafKinds.every(k=>progress.sightings.includes(k)))talk('seedKeeper',['Both are still here! One guards the seedlings and one clears the trail. I made you a pin from their first two leaves.'],'Take the Twinleaf pin',()=>{f.pin=true;remember();toast('Twinleaf pin added to the field guide.')});
   else talk('seedKeeper',['Find both Mossback and Briarhorn on the forest floor. I have a present for anyone who can record both signals.'],'Follow Leaf tracks',()=>fromBranch(leafKinds.find(k=>!progress.sightings.includes(k))));break;
  case 'rivenTree':
   talk('riven',[f.spar?'Another round? My Briarhorn has been practising.':'A little warning before we start. My Briarhorn loves a fight near water.'],f.spar?'Rematch':'Spar with Riven',()=>lineup('ranger'));break;
  case 'dew':case 'fern':case 'sun':
   if(!f.rubbing){guide('terra','You need the rubbing from Archivist Ivy to read this stone.');break}
   if(!f.runes.includes(o.kind)){
    f.runes.push(o.kind);remember();openPanel('imprint',{kind:o.kind,started:now})
   }else toast(o.name+' traced  ·  '+f.runes.length+'/3');break;
  case 'seal':
   if(f.open){toast('The root bridge is open.');break}
   if(f.runes.length<3){guide('terra','The seal needs all three marks. Use Ivy’s rubbing at each stone.');break}
   startVine();break;
  case 'grove':
   if(!f.open){toast('Grow the root bridge first.');break}
   enterRegion('root',11,17,'up');toast('Rootheart  ·  The first tree');break;
  case 'rootExit':enterRegion('wood',25,7,'down');toast('Verdant Hollow  ·  Root bridge');break;
  case 'oak':
   if(f.victory&&!f.sigil){giveSigil();break}
   if(f.sigil&&!f.read){readRoots();break}
   talk('terra',f.sigil?['The roots are still. Oaklord will spar with you again.']:['Oaklord is guarding the heartwood. Show it you and your partner can move as one.','Those roots drink up water. Keep your guard up until you have enough Signal to hit back.'],f.sigil?'Rematch':'Start battle',()=>lineup('oak'));break;
  default:return false
 }
 return true
}
function giveSigil(){
 if(!progress.wood.victory)return;
 progress.wood.sigil=true;remember();openPanel('sigil',{started:now})
}
function readRoots(){
 if(!progress.wood.sigil)return;
 openPanel('roots',{started:now,page:0})
}
function rootsNext(){
 if(modal?.type!=='roots')return;
 if(modal.page<2){modal.page++;modal.started=now;return}
 progress.wood.read=true;remember();closePanel();toast('Meet Terra for the skyrail to Stormspire.')
}
function treeResult(d){
 if(d.id==='ranger'){talk('riven',['You read the branches perfectly. The Ranger Knot is yours. Oaklord uses the same trick, only faster.']);return}
 if(progress.wood.sigil){talk('terra',['Look at that canopy. Thousands of leaves, moving in time.']);return}
 talk('terra',['Oaklord is lifting its roots. That green light is the Verdant Sigil. Press it into the carving and see what wakes up.'],'Take the Verdant Sigil',giveSigil)
}

// The vine can turn but cannot cross itself. Search the remaining legal routes
// before suggesting a square. If trapped, backtrack to a branch with a way out.
const vineGoal=[18,10,8,2],vineRocks=[0,4,11,13,20,24];
function vineChoices(path){
 const last=path.at(-1),goal=vineGoal.find(n=>!path.includes(n));
 if(goal===undefined)return [];
 return [last-5,last+1,last+5,last-1].filter(n=>n>=0&&n<25&&
  Math.abs(last%5-n%5)+Math.abs(Math.floor(last/5)-Math.floor(n/5))===1&&
  !path.includes(n)&&!vineRocks.includes(n)&&(!vineGoal.includes(n)||n===goal))
}
function vineHint(path){
 const q=[path];
 for(const p of q){
  if(p.at(-1)===2)return p[path.length];
  for(const n of vineChoices(p))q.push([...p,n])
 }
 return -1
}
function startVine(){
 openPanel('vine',{path:[22],hint:null,note:'Tap a neighbouring square to grow.'})
}
function vineStep(n){
 const d=modal;
 if(d?.type!=='vine')return;
 if(n==='hint'){
  d.hint=vineHint(d.path);d.note=d.hint===-1?'Dead end. Undo one step.':'Follow the gold square.';return
 }
 if(n===-1||d.path.length>1&&n===d.path.at(-2)){
  if(d.path.length>1)d.path.pop();
  d.hint=null;d.note='Choose a new direction.';return
 }
 if(!vineChoices(d.path).includes(n)){d.note='Move one square. Follow the symbols.';return}
 d.path.push(n);d.hint=null;
 d.note=vineChoices(d.path).length?'Dew, then Fern, then Sun, then Bloom.':'Dead end. Use Undo or Hint.';
 if(n===2){
  const old=world;progress.wood.open=true;remember();world=chart('wood');
  openPanel('sprout',{started:now,old});sayLive('The bridge has grown. Rootheart is open.')
 }
}
;
