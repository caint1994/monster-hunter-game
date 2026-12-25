// Sunwake Pier. Static shoreline, trails and buildings are baked into one canvas.
// Only the sea life, sails, lights and power station move each frame.
function buildPier(){
 const W=63,H=56,w=W*16,h=H*16,cv=tileCanvas(w,h),c=cv.getContext('2d'),r=pencil(c);
 const blocked=new Set(),rand=prng(950131),pick=n=>Math.floor(rand()*n);
 const ink='#243754',cream='#fff5ce',red='#e65048',gold='#ffbe4d',wood='#945441';
 function oval(x,y,a,b,col,brush=r){
  for(let j=-b;j<=b;j++){
   const u=Math.round(a*Math.sqrt(1-j*j/(b*b)));brush(x-u,y+j,2*u+1,1,col)
  }
 }
 function box(x,y,a,b,col,border=ink){
  r(x-1,y-1,a+2,b+2,border);r(x,y,a,b,col)
 }
 function block(x,y,a=1,b=1){
  for(let u=x;u<x+a;u++)for(let v=y;v<y+b;v++)blocked.add(u+','+v)
 }
 // A signed distance field shared by foot collision, beaches and depth bands.
 const coast=new Float32Array(w*h).fill(-99);
 function bank(u,v,a,b,cut=false){
  const x=px(u),y=px(v),A=a*16,B=b*16,L=cut?10:54;
  for(let j=Math.max(0,Math.floor(y-B-L));j<Math.min(y+B+L,h);j++){
   for(let i=Math.max(0,Math.floor(x-A-L));i<Math.min(x+A+L,w);i++){
    const d=(1-Math.sqrt(((i-x)/A)**2+((j-y)/B)**2))*Math.min(A,B),k=j*w+i;
    coast[k]=cut?Math.min(coast[k],-d):Math.max(coast[k],d)
   }
  }
 }
 // Each of the three islands has a sheltered cove and two ways round.
 for(const p of [
  [10,27,7,5.4],[10,20,5,7.6],[10,14,5.5,4.1],[11,32,4.7,6.7],[9,37,6,4.4],
  [26.7,27,6.2,5.8],[26,19,5.2,9],[26.6,13,5.1,4.7],[29,22,3.5,5.4],[26.5,32,4.3,5.3],
  [42,27,5.7,6],[42,20,4.8,8.7],[42,14,5.3,4.1],[42,34,4.8,7.4],[42,39,5,4.3],
  [3,19,1.2,1],[16.7,11,1.1,.8],[15,44,1.5,1.1],[34.4,17,1.4,1.1],[19,35,1.6,1.1],
  [32,46,2,1.4],[50.6,35,1.9,1.4],[54,15,2.4,1.8],[40,6,1.2,.8],[5,46,1.1,.9]
 ])bank(...p);
 for(const p of [[10,20,1.65,2.25],[11,33,1.5,1.55],[24.7,19,1.1,1.8],[42,20,1.35,2.4],[42,34,1.5,1.75],[10.3,37.6,1.3,1]])bank(...p,true);
 const data=c.createImageData(w,h),pixels=new Uint32Array(data.data.buffer);
 const shades=['145b9c','1773b0','208bbc','27accc','4ecfce','85e4cf','e7fff0','e8b56c','ffdc8d','fce5a2','dabc68','649547','89c657','91cf5b','7cc55d','4e6374','825a50','b27c59','dbaf73']
 .map(s=>parseInt('ff'+s.slice(4)+s.slice(2,4)+s.slice(0,2),16));
 const wave=Array.from({length:Math.max(w,h)},(_,i)=>1.7*Math.sin(i*.24)+2.2*Math.cos(i*.09));
 function paintDepths(){
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const k=y*w+x,d=coast[k]+wave[x]+wave[y]*.7;
   const cliff=x>574&&x<785&&y<388&&y>150;
   const beach=x<270&&y>483;
   const patch=(y>>2)*11+(x>>3)*3;
   let color=d<-38?0:d<-24?1:d<-13?2:d<-6?3:d<-3?4:d<0?5:d<2?6:
     cliff&&d<14?(d<4?15:d<8?16:d<12?17:18):d<5?7:d<8?8:
     d<(beach?31:12)?9:d<(beach?34:15)?10:d<(beach?37:18)?11:12+patch%7%3;
   pixels[k]=shades[color]
  }
 }
 paintDepths();
 c.putImageData(data,0,0);
 for(let i=0;i<18500;i++){
  const x=pick(w),y=pick(h),d=coast[y*w+x];
  if(d<-6){
   r(x,y,3+pick(14),1+pick(2),i%2?'#69ecd03b':'#0b509b45');
   if(i%7===0){r(x,y,4+pick(5),1,'#a2f7e8a3');r(x-2,y+1,3,1,'#6ee2f599')}
  }else if(d>20&&!(x<270&&y>483&&d<38)){
   r(x,y,4,2,'#67b35b');r(x+1,y-2,1,3,'#c4ea66');r(x+3,y-1,1,2,'#b4e868')
  }else if(d>5&&d<12)r(x,y,1+pick(3),1,'#ac773c56')
 }
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){
  if(coast[px(y)*w+px(x)]<9||x<4||(x>=17&&x<=20)||(x>=33&&x<=36)||x>=48||y<9||y>43)block(x,y)
 }
 // Short, broad switchbacks lead to the optional discoveries.
 const stamps=new Map();
 function trailStamp(a,b,col,x,y){
  const key=a+','+b+col;
  if(!stamps.has(key)){
   const stamp=tileCanvas(a*2+1,b*2+1),brush=pencil(stamp.getContext('2d'));
   oval(a,b,a,b,col,brush);
   stamps.set(key,stamp)
  }
  c.drawImage(stamps.get(key),x-a,y-b)
 }
 function trail(points,size){
  for(const [s,col] of [[size+3,'#6cac4e'],[size+1,'#c2bb5d'],[size,'#f4d683']]){
   for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[u,v]=points[i],n=Math.ceil(Math.hypot(a-u,b-v)*6);
    for(let k=0;k<=n;k++){
     const x=px(a+(u-a)*k/n),y=px(b+(v-b)*k/n);
     trailStamp(s+pick(2),s,col,x,y);
     if(s===size)for(let j=0;j<4;j++)r(x+pick(s*2)-s,y+pick(s*2)-s,2+pick(3),1,j%2?'#dcae67':'#ffe89e')
    }
   }
  }
 }
 for(const path of [
  [[8,26],[7,23],[7,18],[9,15],[12,14],[13,16],[13,22],[11,25],[11,27]],
  [[9,28],[8,32],[8,35],[7,37]],[[12,28],[14,32],[13,36],[12,39],[8,39],[7,37]],
  [[23,26],[23,22],[22.5,18],[24,15],[24,12],[26,12],[27,16],[27,21],[26,26]],
  [[25,28],[24,31],[25,34],[26,35],[28,34],[29,31],[28,28]],
  [[40,26],[39,22],[39,18],[41,15],[43,14],[45,17],[45,22],[44,26]],
  [[40,28],[39,33],[39,37],[41,40],[44,40],[45,36],[45,32],[44,28]]
 ])trail(path,12);
 for(const [a,b] of [[4,16],[21,32],[37,47]])trail([[a,27],[b,27]],24);
 // Copper-edged cedar piers. Ropes and dipped pilings end at each landing.
 function pile(x,y){
  box(x-4,y-11,8,14,wood);r(x-2,y-9,3,10,'#de9556');
  box(x-5,y-12,10,4,'#eead67');r(x-4,y-12,8,1,cream);
  r(x-5,y-6,10,3,ink);r(x-5,y-6,9,2,'#e5b274')
 }
 function rail(a,b,y){
  for(let i=a;i<b;i++){
   const v=y-8+Math.round(4*Math.sin((i-a)*Math.PI/24)**2);
   r(i,v,1,3,ink);r(i,v,1,1,'#ffd888')
  }
  for(let x=a;x<=b-12;x+=24)pile(x,y);
  pile(b,y)
 }
 function deck(a,b,u,v,rails=true){
  const x=a*16,y=b*16,X=(u+1)*16,Y=(v+1)*16;
  r(x+3,y+9,X-x,Y-y,'#0d435f9c');box(x,y,X-x,Y-y+5,wood);
  for(let i=x;i<X;i+=8){
   r(i,y,7,Y-y,['#db8c55','#eea866','#e49959'][pick(3)]);r(i,y,1,Y-y,'#ffc980');
   for(let j=y;j<Y;j+=5){
    r(i+2+pick(3),j+pick(3),1,2+pick(6),'#99473554');
    if((j-y)%30===0)r(i+3,j+2,2,2,'#894a46')
   }
  }
  for(const j of [y,Y-4]){box(x,j,X-x,4,'#a55d42');r(x,j,X-x,1,gold)}
  if(rails){rail(x+4,X-5,y+1);rail(x+4,X-5,Y+5)}
  for(let i=a;i<=u;i++)for(let j=b;j<=v;j++)blocked.delete(i+','+j)
 }
 for(const [a,b] of [[3,5],[16,21],[32,37],[47,59]])deck(a,26,b,28);
 for(let x=3;x<=59;x++)for(let y=26;y<=28;y++)blocked.delete(x+','+y);
 // Small landings beneath the arrival arch and ferry ramp.
 deck(3,25,6,25,false);deck(54,25,59,25,false);
 for(let i=3;i<=6;i++)block(i,25);
 for(let i=54;i<=59;i++)block(i,25);
 for(let j=0;j<12;j++){
  box(891,363+j*4,28,3,j%2?'#a6684b':'#d48b51');
  r(892,363+j*4,26,1,'#f6c671')
 }
 for(let x=893;x<920;x+=24)pile(x,412);
 pile(829,374);
 // Shell grit and broken sandstone in the thoroughfare.
 for(const [a,b] of [[98,251],[358,504],[612,744]]){
  for(let i=0;i<110;i++){
   const x=a+pick(b-a),y=418+pick(45);
   r(x,y,2+pick(5),1,i%2?'#deaf6899':'#ffe7ad');
   if(i%7===0)r(x-1,y+2,3,1,'#fadf9b')
  }
  for(let i=0;i<7;i++){
   const x=a+pick(b-a),y=i%2?415:463;
   r(x,y,4,2,'#7baf48');r(x+1,y-2,1,3,'#527e43');r(x+3,y-1,2,2,'#c9ed6c')
  }
 }
 // Dockside practice ring with compass rose and four corner pennants.
 deck(25,34,28,38,false);deck(21,38,31,44,false);
 rail(339,392,611);rail(463,507,611);rail(339,507,721);
 for(const x of [345,503])for(let y=635;y<=715;y+=26)pile(x,y);
 for(const [a,b,col] of [[50,37,ink],[48,35,gold],[46,33,'#b34d3f'],[41,29,'#853f49'],[39,27,'#da6350'],[24,17,'#ffcc70'],[21,15,'#b44841']])oval(424,664,a,b,col);
 for(let j=-28;j<=28;j++){
  const u=Math.round((28-Math.abs(j))*.24);
  r(424-u,664+j,u*2+1,1,cream);r(424+j,664-u,1,u*2+1,gold)
 }
 for(const x of [22,30])for(const y of [39,44]){
  block(x,y);box(px(x)-1,py(y)-32,2,32,gold);box(px(x)-2,py(y)-34,4,4,cream);
  const dir=x===22?1:-1;
  for(let j=2;j<18;j++)r(px(x)+j*dir,py(y)-31+Math.floor(j/4),1,12-Math.floor(j/2),j<6?cream:y===39?'#1f84bb':red)
 }
 // Lush headlands, offshore skerries and fruit trees.
 for(const [a,b] of [[3,19],[17,11],[15,44],[19,35],[34,17],[32,46],[51,35],[54,15],[40,6],[5,46],
  [6,14],[7,13],[14,14],[14,16],[6,21],[9,24],[14,23],[5,23],[14,25],
  [6,30],[10,31],[12,31],[11,36],[5,36],[8,40],[13,38],
  [22,14],[26,14],[29,15],[28,17],[25,23],[22,30],[27,31],[26,32],[30,33],
  [38,14],[40,13],[45,13],[46,15],[41,17],[42,23],[46,24],[38,30],[43,31],[46,32],[38,39],[44,42],[46,38]]){
  block(a,b);leaves(c,px(a),py(b),13+pick(3),a*111+b,pick(3));
  for(let j=0;j<9;j++)flower(c,px(a)+pick(29)-14,py(b)+pick(8)-3,j%3)
 }
 // Stone steps cut into the eastern bluffs.
 for(const [x,y] of [[39,19],[45,19],[41,15]]){
  for(let i=0;i<5;i++){
   box(px(x)-14,px(y)+i*5,28,4,'#99837c','#735965');
   r(px(x)-14,px(y)+i*5,28,2,'#f7dfa5');r(px(x)+i*4-10,px(y)+i*5,1,4,'#765559')
  }
 }
 rail(641,693,206);
 function parasol(a,b,col){
  const x=px(a),y=py(b);block(a,b);
  oval(x,y,16,5,'#774d476d');box(x-1,y-22,2,23,'#ffcf89');
  for(let j=0;j<13;j++){
   const k=Math.round(Math.sqrt(12**2-(12-j)**2)*1.7);
   r(x-k-1,y-32+j,2*k+3,4,ink);r(x-k,y-32+j,2*k+1,2,col);
   r(x-Math.round(k*.67),y-32+j,Math.round(k*1.34),2,cream);
   r(x-Math.round(k*.25),y-32+j,Math.round(k*.5),2,col)
  }
  for(let j=0;j<5;j++)box(x-20+j*8,y-19,7,4,j%2?cream:col);
  box(x-2,y-35,4,3,gold)
 }
 parasol(30,42,'#38bbbe');parasol(5,38,red);parasol(13,37,'#27b6ae');
 function shell(x,y){
  r(x-4,y,8,3,'#d68e62');r(x-3,y-2,6,4,'#ffece3');r(x-1,y-3,2,6,'#ff9481');
  r(x+2,y-1,1,3,'#e96964');r(x-3,y-1,1,3,'#e96964')
 }
 for(const [x,y] of [[6,36],[8,38],[9,37],[10,39],[12,38],[5,37],[8,35],[12,40],[6,39]])shell(px(x)+3,py(y)-3);
 // Bunting strung over the entrance, and the departure arrow.
 function arrow(a,b){
  const x=px(a),y=py(b);block(a,b);
  box(x-2,y-18,4,18,wood);box(x-12,y-24,23,14,wood);r(x-12,y-24,23,2,gold);r(x-8,y-18,12,3,cream);
  for(let k=0;k<6;k++)r(x+2+k,y-22+k,1,11-2*k,cream)
 }
 arrow(58,25);arrow(7,25);
 for(const x of [51,94]){box(x-3,380,6,34,'#a44740');box(x-5,373,10,9,gold);r(x-2,382,2,31,'#ff8254')}
 box(40,378,65,6,red);r(42,378,61,2,gold);
 for(let j=0;j<7;j++)for(let k=0;k<5;k++)r(47+j*8+k,385+k*2,9-k*2,2,[cream,'#35beba',gold][j%3]);
 // Lantern pier and lighthouse, with striped masonry and a Fresnel lens.
 block(8,11,3,3);
 oval(152,217,31,7,'#34535070');
 for(let i=0;i<58;i++){
  const a=11+Math.floor(i/10),col=Math.floor(i/14)%2;
  r(151-a,156+i,2*a+3,1,ink);r(153-a,156+i,2*a-1,1,col?'#af3d4b':'#85a4b3');
  r(153-a,156+i,2*a-7,1,col?red:cream);r(156-a,156+i,3,1,col?'#ff9b60':'#fff')
 }
 for(let i=0;i<3;i++){box(149,159+i*15,6,9,ink);r(150,160+i*15,3,6,i===0?gold:'#6cdfe1')}
 box(145,201,14,13,wood);box(133,212,38,5,'#526783');
 box(139,131,26,23,'#d67f33');box(142,133,20,18,'#fff6a0');r(147,134,10,16,'#fff');
 box(129,151,46,5,'#395573');
 for(let i=130;i<=174;i+=4)r(i,143,2,10,ink);
 box(129,142,46,1,cream);
 for(let i=0;i<7;i++)box(149-i*2,116+i*2,6+i*4,2,i===6?ink:red);
 box(151,109,2,7,gold);
 // Weathered plaque and knotted rope at the entry arch.
 box(63,370,19,15,ink);box(65,371,15,13,gold);
 r(67,373,11,9,'#1a7185');r(69,375,7,5,cream);r(71,373,3,9,'#ff8b42');
 for(const x of [51,94]){box(x-5,404,10,9,wood);r(x-4,405,8,2,cream);r(x-4,409,8,2,gold)}
 // Folded letter board by the chart scrap.
 box(197,212,5,24,wood);box(186,205,27,19,wood);
 box(185,204,29,3,gold);r(191,210,17,11,'#ffeaba');
 for(let i=0;i<8;i++){r(191+i,210+Math.floor(i*.75),2,1,wood);r(206-i,210+Math.floor(i*.75),2,1,wood)}
 r(198,214,4,4,red);
 // Windmill garden. The sails are animated at runtime.
 block(27,10,3,3);oval(456,202,26,6,'#2e685969');
 box(436,161,40,39,'#d7a377');r(436,162,32,38,'#ffebaf');
 for(let k=0;k<11;k++)box(452-k*2,142+k*2,8+k*4,2,k%3?'#1e9b9f':'#67d9c1');
 box(450,182,12,19,wood);box(454,187,4,6,gold);
 for(let j=0;j<40;j++)flower(c,426+pick(62),202+pick(10),j%3);
 // A row of sunflowers borders both entrances to the garden.
 for(const [a,b] of [[353,221],[427,224],[462,200]]){
  for(let j=0;j<4;j++){
   const x=a+j*7,y=b+pick(5);
   r(x,y-9,2,11,'#317552');r(x-3,y-4,4,2,'#479344');r(x+2,y-2,3,2,'#8dd146');
   r(x-3,y-12,8,4,'#f29536');r(x-2,y-14,6,8,gold);r(x-1,y-12,4,4,'#904c38');r(x-3,y-12,2,2,'#fff2a0')
  }
 }
 // The turbine house. Dark glass is replaced by luminous windows on repair.
 block(28,19,5,5);
 box(450,318,76,60,'#445a7f');box(453,326,70,44,'#253752');
 for(const x of [454,506]){
  box(x,295,16,75,'#42628a');r(x+1,296,4,72,'#98b9c7');
  for(let j=0;j<3;j++)box(x-2,298+j*6,20,3,'#e58a41');
  box(x-4,320,24,9,'#e6a046');r(x-3,321,22,2,'#ffe69c');
  box(x+2,332,12,29,ink);
  box(x-3,364,22,10,'#607996')
 }
 box(473,306,30,67,'#466382');box(469,308,38,8,'#5c89a8');
 box(447,370,82,9,'#758aa2');r(449,370,78,2,'#e4e2bd');
 for(let j=0;j<12;j++)r(450+j*6,374,3,4,j%2?gold:ink);
 // Fisher houses and drying racks in the southern inlet.
 function hut(a,b,color){
  block(a-1,b-1,3,2);
  const x=px(a),y=py(b);
  oval(x,y,24,5,'#20505870');
  box(x-20,y-29,40,29,'#e6a75f');r(x-19,y-28,33,26,'#ffdc91');
  for(let j=-17;j<19;j+=5)r(x+j,y-24,2,23,'#d37846');
  box(x-6,y-16,12,16,wood);r(x-4,y-14,8,5,'#602f42');
  for(const k of [-14,14]){box(x+k-4,y-17,8,9,'#278cb0');r(x+k-3,y-16,5,3,'#9ef2ed')}
  for(let i=0;i<6;i++){
   box(x-15-i*2,y-42+i*4,30+i*4,5,color);r(x-14-i*2,y-42+i*4,27+i*4,1,'#ffea9b93')
  }
  box(x-9,y-47,18,5,gold)
 }
 hut(42,38,'#d05143');hut(12,24,'#258f9f');
 for(const [a,b] of [[6,25],[15,25],[22,25],[31,25],[38,25],[46,25],[54,25],[59,25],[39,39],[44,38],[13,15],[23,15],[23,38],[30,38]]){
  block(a,b);lantern(c,px(a),py(b))
 }
 // Fish drying outside the two cottages.
 for(const [x,y] of [[178,396],[662,620]]){
  box(x-3,y-11,2,13,wood);box(x+18,y-11,2,13,wood);
  r(x-4,y-10,25,2,ink);r(x-4,y-11,25,1,'#f6c177');
  for(let j=0;j<3;j++){
   const a=x+2+j*6,b=y-8+j%2;
   r(a-1,b,4,2,ink);r(a,b,2,8,ink);r(a-1,b+3,4,4,ink);
   r(a,b+2,2,5,j===1?'#fe865b':'#8ad9e7');r(a,b+3,1,3,cream)
  }
 }
 // Small moored sailboats.
 for(const [a,b,col] of [[2,21,red],[17,32,gold],[35,23,'#33b8ce'],[48,21,red],[45,45,gold],[53,32,red]]){
  const x=px(a),y=px(b);
  oval(x,y+2,21,4,'#114881ab');
  for(let k=0;k<8;k++)r(x-20+k,y-8+k,41-2*k,1,k===0||k===7?ink:k<3?cream:wood);
  box(x-1,y-40,2,31,wood);
  for(let j=0;j<26;j++)for(const side of [-1,1]){
   const u=2+Math.floor(j*.53);
   r(x+(side<0?-u-3:3),y-37+j,u,1,j>18&&j<22?col:side===1?'#acebe4':cream)
  }
 }
 // Secluded rock outcrops behind the lighthouse trees are scenery only.
 for(const [x,y] of [[6,13],[7,12],[14,15],[14,24]])block(x,y);
 return {i:0,W,H,cv,blocked,surf:[],glints:[],vents:[],falls:[],post:{x:12,y:14},decor:[]}
}

function paintPier(c,t,restored){
 const r=pencil(c),ink='#233551',hot=restored?'#57ffe7':'#ed5e49',light=restored?'#ecffac':'#ffb347';
 // Only issue draw calls for features inside the phone viewport.
 const visible=(x,y,pad)=>typeof cameraX==='undefined'||(
  x+pad>=cameraX&&x-pad<=cameraX+surface.width&&y+pad>=cameraY&&y-pad<=cameraY+surface.height);
 function gear(x,y,angle,garden){
  for(let k=0;k<4;k++){
   c.save();c.translate(x,y);c.rotate(angle+k*Math.PI/2);
   if(garden){
    r(-2,-35,4,36,ink);r(-1,-34,2,33,'#bc7040');r(0,-36,9,24,ink);r(1,-35,7,22,'#fff2c9');
    for(let j=-33;j<-13;j+=5)r(1,j,7,1,'#e1a564');
    r(1,-33,7,3,'#d64847')
   }else{
    r(-3,-16,7,14,ink);r(-2,-14,6,10,hot);r(-1,-14,3,8,light)
   }
   c.restore()
  }
  r(x-5,y-5,10,10,ink);r(x-3,y-3,6,6,'#efa441');r(x-2,y-3,3,3,'#fffbc1')
 }
 if(visible(456,163,40))gear(456,163,t/2700,true);
 const glow=.5+Math.sin(t/310)*.5;
 if(visible(488,320,55)){
  for(let j=-17;j<=17;j++){
   const u=Math.round(Math.sqrt(17**2-j*j));
   r(488-u,342+j,2*u+1,1,ink);
   if(u>2)r(490-u,342+j,2*u-3,1,restored?'#0099a7':'#754054')
  }
  gear(488,342,restored?t/430:.15,false);
  for(const x of [456,508]){
   for(let j=0;j<5;j++)r(x+1,334+j*5,8,3,restored||j===4&&glow>.38?hot:'#394764');
   r(x,290,12,4,hot);r(x+2,289,8,3,light)
  }
  for(let j=0;j<5;j++)r(472+j*7,310,4,4,restored||j===2?hot:ink);
  if(restored){
   for(let j=0;j<12;j++){
    const x=451+j*7,y=312-((t/35+j*31)%36);r(x,y,2,3,'#afffeb');r(x,y+3,2,4,'#61ffee6e')
   }
  }
 }
 if(visible(152,138,78)){
  const sweep=Math.sin(t/1850);
  for(let j=0;j<36;j++){
   const v=Math.ceil(2+j*.21);r(152+j*2*sweep,137-v,3,2*v,'#fffcb82b')
  }
  r(145,134,14,8,glow>.5?'#fffef3':'#fffac5');
 }
 if(visible(900,330,75)){
  c.save();c.translate(-500,-254);c.scale(2,2);drawFerry(c,t);c.restore();
 }
 for(const [u,v] of [[3,17],[18,18],[17,37],[34,33],[36,40],[49,17],[53,38],[51,21]]){
  const x=px(u),y=px(v);
  if(!visible(x,y,36))continue;
  for(let j=0;j<12;j++){
   const a=x+Math.sin(j*13+t/660)*11+Math.sin(j*3)*8,b=y+Math.cos(j*5)*23;
   r(a,b,4+j%6,1,'#a0f9edb0');r(a+1,b-1,2,1,'#fffee3')
  }
  for(let j=0;j<3;j++){
   const a=x+Math.sin(j+t/1500)*12,b=y+Math.cos(j+t/1500)*15;
   r(a,b,7,3,'#175780');r(a-2,b-1,2,5,'#227093');r(a+2,b,4,1,'#6bb7cf')
  }
 }
 for(let j=0;j<6;j++){
  const x=(t/37+j*179)%1030-10,y=px([16,24,33,38,11,30][j])+Math.sin(j+t/740)*6;
  if(!visible(x,y,10))continue;
  for(let k=0;k<5;k++){
   const b=y+Math.sin(t/154+j)*k*.72;
   for(const a of [x-k,x+k]){r(a,b,2,3,ink);r(a,b-1,2,2,'#fffae2')}
  }
 }
}
