'use strict';
// The original valve chamber and Infernodrake dais stay at their old coordinates.
// New walkways join only the lower gallery, never the far end of the coolant bridge.
function buildGreaterCaves(cooled){return craterWings(buildLavaCave(cooled),false)}
function buildGreaterHeart(){return craterWings(buildCaldera(),true)}
function craterWings(core,heart){
 const W=heart?48:72,H=heart?36:54,w=W*16,h=H*16,cv=tileCanvas(w,h);
 const c=cv.getContext('2d'),r=pencil(c),idx=(i,j)=>i+j*W;
 const blocked=new Set(),floor=new Uint8Array(W*H),surf=core.surf.slice();
 const drops=[],shards=[],smoke=[],lights=[];
 const seed=prng(heart?8819:3245);
 const pick=m=>Math.floor(seed()*m);
 const ink='#1c122b',dark='#31213c',slate='#53425f',pewter='#957d93',rust='#ae4940',
  copper='#bc653b',apricot='#ff9952',gold='#ffcd61',ivory='#fff8bb',
  turquoise='#40ebdd',ice='#c1fff0',teal='#0e8093',navy='#1c3d61';
 function oval(x,y,a,b,col){
  for(let j=-b;j<=b;j++){
   const u=Math.floor(a*Math.sqrt(1-(j/(b+.35))**2));
   r(x-u,y+j,u*2+1,1,col)
  }
 }
 function line(x,y,u,v,col,b=1){
  const d=Math.max(1,Math.abs(u-x),Math.abs(v-y));
  for(let i=0;i<=d;i++)r(x+(u-x)*i/d,y+(v-y)*i/d,b,b,col)
 }
 function rim(x,y,a,b,col,edge=gold){
  r(x-1,y,a+2,b,ink);r(x,y-1,a,b+2,ink);r(x,y,a,b,col);
  r(x,y,a,1,edge);r(x,y,1,b,edge);r(x+1,y+b-2,a-1,2,'#29163379')
 }
 function glow(x,y,a,col){
  const g=c.createRadialGradient(x,y,0,x,y,a);
  g.addColorStop(0,col);g.addColorStop(1,'#00000000');
  c.save();c.globalCompositeOperation='lighter';c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2);c.restore()
 }
 function bolt(x,y){r(x-2,y-2,5,5,ink);r(x-1,y-1,3,3,copper);r(x-1,y-1,2,1,ivory)}
 function column(x,y,a,b){
  const tip=Math.round(a*.55);
  for(let j=0;j<b;j+=2){
   const k=j<tip?Math.round(a*(.36+.64*j/tip)):a-pick(2),u=x-k,v=y-b+j;
   r(u-1,v,2*k+2,2,ink);r(u,v,2*k,2,j<tip?'#aa4853':'#683044');
   r(u,v,Math.floor(k*.32),2,j<tip?apricot:'#8d3b4c');
   r(x,v,k,2,j<tip?'#873447':'#492440');r(x+Math.floor(k*.51),v,Math.floor(k*.45),2,'#301935');
   if(j>b-6)r(u+2,v,2*k-4,2,'#220e2c80')
  }
 }
 // Dark rafts floating on the magma break up the light between the terraces.
 const img=c.createImageData(w,h),data=new Uint32Array(img.data.buffer);
 const colors=['57213c','8c2134','bc2931','ed4323','ff731c','ffae2b','ffdb60']
  .map(v=>parseInt('ff'+v.slice(4)+v.slice(2,4)+v.slice(0,2),16));
 for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=4){
  if(x<core.cv.width&&y<core.cv.height)continue;
  const v=Math.sin(x*.076+Math.sin(y*.072)*2)+Math.sin(y*.154+x*.028)+Math.sin(x*.047-y*.059)+seed()*.7;
  const col=colors[Math.max(0,Math.min(6,Math.floor(3+v)))],a=x+y*w;
  data.fill(col,a,a+4);data.fill(col,a+w,a+w+4)
 }
 c.putImageData(img,0,0);
 for(let i=0;i<w*h/180;i++){
  const x=pick(w),y=pick(h);
  r(x,y,pick(8)+1,1,pick(3)?'#ffcd5359':'#91213471')
 }
 for(let j=0;j<3;j++)for(let x=0;x<w+18;x+=18){
  column(x,92-j*13+pick(22),16+pick(14),88+pick(43));
  column(x,h+j*13,13+pick(10),30+pick(36))
 }
 for(let y=0;y<h+22;y+=17)for(let x of [6,w-6])column(x,y,pick(13)+19,pick(26)+22);
 for(let j=0;j<65;j++){
  const x=pick(w),y=pick(h);
  for(let i=-1;i<=1;i++)column(x+i*12,y+pick(7),7+pick(6),15+pick(28))
 }
 c.drawImage(core.cv,0,0);
 // Merge the old edge into the new cavern wall. Crossings are cut through below.
 for(let y=40;y<core.cv.height;y+=20)column(core.cv.width+pick(12),y,14+pick(16),25+pick(28));
 for(let x=4;x<core.cv.width+12;x+=17)column(x,core.cv.height+16+pick(13),14+pick(12),22+pick(10));
 for(let j=0;j<core.H;j++)for(let i=0;i<core.W;i++)if(!core.blocked.has(i+','+j))floor[idx(i,j)]=1;
 // The collision surface is also the painting mask: 2 stone, 3 timber,
 // 4 steps, 5 vertical planks. Type 1 marks the original floor.
 function pave(l,t,u,v,k=2,clip=0){
  for(let i=l;i<=u;i++)for(let j=t;j<=v;j++){
   if(Math.min(i-l,u-i)+Math.min(j-t,v-j)<clip)continue;
   floor[idx(i,j)]=k===3&&v-t>u-l?5:k
  }
 }
 if(!heart){
  // Two entries on each side of the lower chamber make a circuit below the valves.
  pave(33,11,44,13,3);pave(34,23,40,25,3);
  pave(43,10,54,18,2,2);pave(43,16,45,22);pave(40,20,48,27,2,2);
  pave(54,11,59,13,4);pave(57,6,65,14,2,2);pave(60,15,62,19,3);
  pave(55,20,65,26,2,2);pave(49,22,54,24,3);
  pave(58,27,60,33,4);pave(56,32,64,36,2,1);
  pave(60,37,62,42);pave(53,39,63,45,2,2);
  pave(43,41,52,43,3);pave(35,37,44,46,2,2);
  pave(41,28,43,36,3);pave(29,26,31,37,4);
  pave(20,35,33,47,2,2);pave(31,39,36,42);
  pave(8,26,10,36,3);pave(5,36,14,48,2,2);
  pave(14,41,19,43,3)
 }else{
  // Crown Cloister and Spring of Ash. The east and south return paths
  // meet at the old arch rather than interfering with the exit stairs.
  pave(15,13,21,15,3);pave(21,11,27,19,2,1);
  pave(28,14,31,16,4);pave(31,10,39,19,2,1);pave(38,10,41,14);
  pave(39,6,44,11,2,1);pave(35,20,37,24,4);pave(37,24,39,28,2,1);pave(22,20,24,26,3);
  pave(20,25,26,30,2,1);pave(27,27,29,29,3);pave(29,25,38,31,2,2)
 }
 // Keep hidden pathways readable against the bright sea. The ledge is drawn
 // one cell below its surface, with a narrow molten reflection at its foot.
 const has=(x,y)=>floor[idx(x,y)]>0;
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  if(!has(i,j)){blocked.add(i+','+j);continue}
  if(floor[idx(i,j)]===1)continue;
  const x=i*16,y=j*16;
  if(!has(i,j+1)){
   r(x,y+16,16,14,ink);r(x,y+17,16,9,'#803849');
   for(let a=0;a<16;a+=4){r(x+a,y+16,3,6+pick(6),dark);r(x+a+1,y+19,1,3,slate)}
   r(x,y+28,16,2,apricot);r(x+pick(8),y+29,7,1,ivory)
  }
  if(!has(i-1,j))r(x-2,y,2,16,copper);
  if(!has(i+1,j))r(x+16,y,2,16,copper)
 }
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){
  const vertical=floor[idx(i,j)]===5,kind=vertical?3:floor[idx(i,j)];if(kind<=1)continue;
  const x=i*16,y=j*16;
  r(x,y,16,16,ink);
  if(kind===3){
   for(let k=0;k<16;k+=8){
    const col=pick(3)?'#ae5838':'#c97143';
    if(vertical){r(x,y+k,16,7,col);r(x,y+k,16,1,'#ec9956')}
    else{r(x+k,y,7,16,col);r(x+k,y,1,16,'#ec9956')}
    for(let p=0;p<5;p++){
     const a=k+1+pick(5),b=pick(14);
     r(x+(vertical?b:a),y+(vertical?a:b),vertical?2:1,vertical?1:2,'#64183291')
    }
   }
  }else if(kind===4){
   for(let k=0;k<16;k+=4){
    r(x,y+k,16,3,slate);r(x,y+k,16,1,pewter);r(x+1,y+k+1,14,1,'#76617b')
   }
  }else{
   for(let k=0;k<16;k+=8){
    const shade=heart?['#426379','#405d76','#486b80']:['#765976','#675372','#795e74'];
    r(x,y+k,16,7,shade[pick(3)]);r(x,y+k,16,1,heart?'#7398a7':'#a98a8a');
    r(x+k,y+k,1,8,dark);r(x+k+2,y+k+1,4,1,'#fff7be55');
    for(let a=0;a<4;a++)r(x+pick(15),y+k+2+pick(4),2,1,'#2a1e4266')
   }
  }
  for(const [dx,dy] of [[1,0],[-1,0],[0,-1],[0,1]]){
   if(has(i+dx,j+dy))continue;
   const u=x+(dx===1?13:0),v=y+(dy===1?13:0);
   r(u,v,dx?3:16,dy?3:16,ink);r(u+1,v+1,dx?2:15,dy?2:15,copper);
   r(u,v,dx?1:16,dy?1:16,kind===2?apricot:gold);
   if(kind!==2){bolt(u+(dx?1:7),v+(dy?1:7))}
  }
 }
 function occupy(i,j,a=1,b=1){
  for(let x=i;x<i+a;x++)for(let y=j;y<j+b;y++)blocked.add(x+','+y)
 }
 function crystal(x,y,h,slope,cold=true){
  const a=Math.floor(h*.21),tall=Math.floor(h*.65);
  const [shade,mid,shine,light]=cold?[navy,teal,turquoise,ice]:['#632558','#a84690','#fa87a6','#ffe198'];
  for(let j=0;j<h;j++){
   const d=Math.round(Math.min((h-j)*a/(h-tall),a)),u=x+j*slope;
   r(u-d-1,y-j,2*d+3,1,ink);r(u-d,y-j,d*2+1,1,shade);
   r(u-d,y-j,d+Math.floor(d/2),1,j>tall?shine:mid);
   r(u-d,y-j,Math.ceil(d*.54),1,j>tall?light:shine);
   if(j>tall-2&&j<tall+2)r(u-d,y-j,d+1,1,light);
   if(j>4&&j<tall-4)r(u-1,y-j,1,1,shine)
  }
  shards.push([x+h*slope,y-h+3,pick(1000)])
 }
 function cluster(i,j,a,cold=true){
  const x=px(i),y=py(j);
  occupy(i,j);oval(x,y,12,3,ink);
  glow(x,y-a/2,a*1.1,cold?'#00bed453':'#ce397268');
  crystal(x-4,y,a*.65|0,-.38,cold);crystal(x+3,y,a*.78|0,.37,cold);crystal(x,y+1,a,-.05,cold);
  r(x-9,y,17,1,slate);r(x-5,y-1,8,2,cold?teal:rust)
 }
 function lamp(i,j,cold=false,tall=24){
  const x=px(i),y=py(j),hot=cold?turquoise:gold;
  occupy(i,j);oval(x,y,10,3,ink);
  rim(x-7,y-6,15,6,slate,pewter);rim(x-4,y-tall,9,tall-6,slate,pewter);
  r(x-2,y-tall+2,1,tall-12,hot);r(x+2,y-tall+2,2,tall-9,dark);
  rim(x-7,y-tall-3,15,6,copper);rim(x-5,y-tall-15,11,11,cold?teal:rust);
  rim(x-8,y-tall-17,17,3,slate);r(x-4,y-tall-19,9,2,ink);r(x-1,y-tall-22,3,4,hot);
  r(x-3,y-tall-14,7,9,hot);r(x-1,y-tall-12,3,6,ivory);
  lights.push([x,y-tall-9,cold]);glow(x,y-tall-9,22,cold?'#25bcca6d':'#fe63016d')
 }
 function cascade(x,y,a,h,cold=false){
  const palette=cold?[navy,teal,'#2db7b3',turquoise,ice]:['#ae2a32','#f0481c','#ff8321',gold,ivory];
  glow(x,y+h*.68,h*.58,cold?'#27c9ca88':'#ff611b72');
  for(let u=-a;u<=a;u+=2){
   const warm=Math.abs(u)>a-3?0:1+pick(3);
   r(x+u,y,2,h,palette[warm]);r(x+u,y,1,5+pick(h*.38),palette[warm+1])
  }
  oval(x,y+h,a+6,3,palette[2]);oval(x,y+h-2,a+4,2,palette[4]);
  drops.push([x,y,a,h,cold])
 }
 function dial(x,y,a,cold=false){
  const accent=cold?turquoise:gold;
  for(const [i,col] of [[0,ink],[-2,copper],[-4,gold],[-6,ink],[-8,cold?navy:rust]])oval(x,y,a+i,a+i,col);
  for(let i=0;i<12;i++){
   const u=Math.cos(i*Math.PI/6),v=Math.sin(i*Math.PI/6);
   line(x,y,x+u*(a-8),y+v*(a-8),ink,3);line(x,y,x+u*(a-8),y+v*(a-8),accent);
   bolt(x+u*(a-3),y+v*(a-3))
  }
  oval(x,y,9,9,ink);oval(x,y,7,7,cold?teal:copper);
  for(let j=-5;j<=5;j++){const m=5-Math.abs(j);r(x-m,y+j,m*2+1,1,accent);r(x-m,y+j,m,1,ivory)}
 }
 function arch(x,y,a,b,cold=false){
  const shade=cold?navy:rust,light=cold?turquoise:apricot;
  for(const s of [-1,1]){
   const u=x+s*a;
   rim(u-10,y-b+5,21,b-6,slate,pewter);
   r(u-7,y-b+8,3,b-11,pewter);r(u+5,y-b+9,4,b-10,dark);
   rim(u-13,y-9,27,9,shade);rim(u-14,y-b,29,12,shade);
   r(u-2,y-b+15,5,b-28,ink);r(u-1,y-b+18,3,b-34,light);
   line(u,y-b+25,u-s*25,y-b,ink,6);line(u,y-b+25,u-s*25,y-b,shade,4);
   line(u,y-b+25,u-s*25,y-b,light);
   for(let v of [y-5,y-b+6])bolt(u,v)
  }
  rim(x-a-15,y-b-12,a*2+31,14,slate,pewter);
  rim(x-a-18,y-b-16,a*2+37,5,shade);
  r(x-a-13,y-b-7,a*2+27,2,light);
  for(let s of [-1,1]){
   const u=x+s*(a+11);
   rim(u-10,y-b-20,20,8,shade);rim(u-8,y-b-23,16,3,copper);r(u-2,y-b-27,4,5,gold)
  }
  dial(x,y-b-10,16,cold)
 }
 // Pressed brass emblems identify the sparring circles. The central spiral
 // doubles as the stance marker for trainers on both levels of the mine.
 function seal(i,j,a,b,cold){
  const x=px(i),y=py(j),edge=cold?turquoise:gold,medium=cold?teal:copper;
  for(const [d,col] of [[0,ink],[1,medium],[2,edge],[3,dark],[5,medium],[6,ink],[8,cold?navy:'#853640']]){
   oval(x,y,a-d,b-d,col)
  }
  for(let k=0;k<12;k++){
   const t=k*Math.PI/6;
   const u=Math.round(x+(a-5)*Math.cos(t)),v=Math.round(y+(b-5)*Math.sin(t));
   r(u-2,v-1,5,3,ink);r(u-1,v,3,1,ivory)
  }
  for(const s of [-1,1])for(let u=0;u<3;u++){
   const v=y-7+u*6;
   line(x+s*5,v+3,x+s*(a-15-u*3),v-3,medium,3);
   line(x+s*5,v+3,x+s*(a-15-u*3),v-3,edge)
  }
  for(let d=-11;d<=11;d++){
   const m=Math.floor((11-Math.abs(d))*.7);
   r(x-m-1,y+d,m*2+3,1,ink);r(x-m,y+d,m*2+1,1,edge);r(x-m,y+d,m,1,ivory)
  }
 }
 // Cross-braces and handrails sit entirely outside the walkable planks.
 function rail(i,j,length){
  const x=16*i,y=16*j;
  for(let k=0;k<length;k++){
   const u=x+k*16;
   line(u,y-1,u+15,y+8,dark,2);line(u,y+8,u+15,y-1,copper,2);
   rim(u-2,y-11,4,17,slate,pewter);bolt(u,y-8)
  }
  rim(x-3,y-7,16*length+5,3,copper);rim(x+length*16-2,y-11,4,17,slate,pewter)
 }
 if(!heart){
  seal(49,16,33,21,true);seal(26,43,38,24,false);
  for(const [i,j,a] of [[34,11,9],[35,23,5],[49,22,6],[15,41,5],[45,41,8]])rail(i,j,a);
  // The faceted crystal arch marks the abandoned miners' hall. Its columns
  // and the old crane have solid bases. The galleries on either side stay open.
  for(const x of [694,861,1054])cascade(x,31,8,74);
  const gx=px(49),gy=py(12);
  for(let x=-3;x<=3;x++){
   const a=54-Math.abs(x)*9;
   crystal(gx+15*x,gy-47,a,x*.11,x%2===0)
  }
  arch(gx,gy,54,43,true);occupy(45,10,8,3);
  for(const [i,j,h] of [[44,15,20],[52,17,32],[45,18,17],[58,7,17],[63,12,29],[57,13,23],[44,23,29],[46,26,19],[59,21,32],[63,21,23]])cluster(i,j,h);
  for(const [i,j] of [[53,14],[64,9],[42,25],[56,22],[64,25],[57,34],[63,34]])lamp(i,j,true);
  // Old Quarry. A steam winch lowers a bucket past the end of the dock.
  const qx=px(12),qy=py(38);
  occupy(11,36,3,3);
  rim(qx-21,qy-8,43,8,rust);rim(qx-14,qy-81,28,72,slate,pewter);
  for(let j=0;j<3;j++){
   line(qx-11,qy-78+22*j,qx+9,qy-58+22*j,ink,3);
   line(qx+9,qy-78+22*j,qx-11,qy-58+22*j,apricot,2)
  }
  line(qx,qy-32,qx+53,qy-79,ink,7);line(qx,qy-32,qx+53,qy-79,copper,4);
  rim(qx-21,qy-83,109,10,rust);rim(qx-19,qy-88,104,5,slate,pewter);
  dial(qx,qy-36,18);
  for(const d of [-1,1]){
   line(qx+70,qy-73,qx+70+d*8,qy-34,ink,2);bolt(qx+70+d*8,qy-35)
  }
  for(let j=0;j<5;j++)rim(qx+57+j,qy-33+4*j,27-2*j,4,slate,pewter);
  oval(qx+70,qy-32,12,4,ink);oval(qx+70,qy-32,10,3,apricot);
  smoke.push([qx+70,qy-32]);
  // The twin stacks sit behind the circular blast furnace at the Smelter.
  const fx=px(26),fy=py(38);
  occupy(22,35,9,4);
  for(const s of [-1,1]){
   const u=fx+s*43;
   rim(u-12,fy-100,25,91,rust);
   r(u-9,fy-96,6,83,copper);r(u+6,fy-96,5,83,'#712b40');
   for(let j=0;j<4;j++)rim(u-16,fy-101+j*22,33,7,slate,pewter);
   smoke.push([u,fy-102]);
   for(let j=0;j<3;j++)rim(u-15,fy-22+6*j,31,8,dark,copper)
  }
  rim(fx-67,fy-12,135,11,slate,pewter);
  rim(fx-44,fy-63,89,50,rust);rim(fx-51,fy-62,103,7,slate);
  dial(fx,fy-54,34);glow(fx,fy-44,53,'#f5581850');
  rim(fx-25,fy-21,51,20,slate);rim(fx-21,fy-19,43,14,ink);
  for(let j=-16;j<=16;j+=4){
   const b=5+pick(7);r(fx+j,fy-6-b,3,b,apricot);r(fx+j,fy-10,3,4,gold)
  }
  lights.push([fx,fy-11,false]);
  // Curtains of lava fall through the gap in the southern ring.
  for(let j=0;j<11;j++)column(754+j*12,544+pick(9),15,50+pick(24));
  for(const [x,a,m] of [[769,6,50],[805,15,80],[845,9,61],[864,4,39]])cascade(x,520,a,m);
  for(const [i,j,b] of [[6,40,21],[12,46,27],[21,39,28],[29,45,27],[39,44,19],[43,40,33],[60,44,24],[63,41,25]])cluster(i,j,b,false);
  for(const [i,j] of [[6,46],[13,40],[22,45],[30,40],[36,43],[43,44],[54,41],[61,40]])lamp(i,j)
 }else{
  seal(24,15,25,17,true);
  rail(16,13,5);rail(27,27,2);
  // A pair of charcoal towers frame the spring. Water pours into the
  // centre of a shell-shaped stone basin cut into the eastern wall.
  const x=px(35),y=13*16-16;
  occupy(31,10,9,3);
  for(let i=0;i<7;i++)column(x-69+i*23,135+pick(15),19,112+pick(39));
  for(const s of [-1,1]){
   const u=x+s*46;
   rim(u-12,y-99,25,90,slate,pewter);
   rim(u-16,y-101,33,8,navy);rim(u-16,y-31,33,12,navy);
   for(let j=0;j<3;j++)rim(u-17+j*4,y-107-j*5,35-j*8,5,teal,ice);
   crystal(u,y-115,26,0);
   r(u-4,y-86,9,47,dark);r(u-1,y-84,3,41,turquoise)
  }
  dial(x,y-69,26,true);
  for(const [a,b,col] of [[68,21,ink],[66,18,copper],[64,17,gold],[62,16,slate],[59,15,ink],[57,14,teal],[48,12,turquoise],[39,9,ice]])
   oval(x,y-7,a,b,col);
  for(const s of [-1,1]){
   const u=x+s*30;
   rim(u-14,y-63,29,15,slate);rim(u-10,y-58,21,8,navy,teal);
   cascade(u,y-51,7,40,true)
  }
  for(let j=0;j<5;j++)smoke.push([x-39+j*18,y-4]);
  for(const [i,j,b] of [[21,12,27],[26,18,18],[42,10,26],[34,18,20],[21,27,23],[25,29,24],[37,28,21]])cluster(i,j,b);
  for(const [i,j] of [[22,14],[26,14],[32,14],[38,14],[40,7],[43,7],[30,30],[36,30]])lamp(i,j,true,29);
  // Crown Cloister, Dawn Spire and Echo Shrine.
  arch(px(24),py(11),38,41);
  occupy(21,11,7,1);
  arch(px(33),py(26),40,45,true);occupy(30,25,7,2);
  for(let i=0;i<2;i++)crystal(px(42)+i*14-5,py(5),52-i*13,.22*i,false);
  cascade(px(19),30,5,92)
 }
 // A sparse set of additional motes joins the existing fireDetails layer.
 for(let n=0;n<w*h/3200;n++){
  const x=pick(w),y=pick(h);
  if((x>=core.cv.width||y>=core.cv.height)&&!has(x>>4,y>>4))surf.push([x,y,seed()])
 }
 return {W,H,cv,blocked,decor:[],surf,floor,craterFX:{drops,shards,smoke,lights}}
}
function paintGreaterCrater(c,t){
 if(!world.craterFX)return;
 const r=pencil(c),{drops,shards,smoke,lights}=world.craterFX;
 for(const [x,y,a,h,cold] of drops){
  for(let j=0;j<9;j++){
   const u=x+Math.floor(Math.cos(j*7+x)*a),v=Math.floor((j*37+t/(cold?26:17))%h);
   r(u,y+v,2,Math.min(h-v,4+j%8),cold?'#befff4':'#ffed86');
   if(v<h*.38)r(u,y+h-1-8*Math.sin(v*8/h),2,2,cold?'#e8ffff':'#ffcd5d')
  }
 }
 for(const [x,y,offset] of shards){
  const u=Math.sin((t+offset*8)/500);
  if(u<.62)continue;
  const b=Math.ceil((u-.62)*8);
  r(x-b,y,b*2+1,1,'#faffdf');r(x,y-b,1,b*2+1,'#faffdf')
 }
 for(const [x,y] of smoke){
  for(let j=0;j<5;j++){
   const k=(t/2100+j*.2+y*.29)%1,u=x+Math.sin(k*7+x)*5,v=y-k*29;
   r(u-2,v,5,3,k<.4?'#fffbe485':'#ffefdf4d');
   if(k<.8)r(u+1,v+2,3,3,'#fff6ec80')
  }
 }
 for(const [x,y,cold] of lights){
  const d=Math.sin(t/180+x);
  if(d>.15)r(x-2,y-1,5,2,cold?'#f0fffa':'#ffffbd')
 }
}
