// petal-land3.js
// Moonpetal Way · A causeway through the flowering reservoir.
window.makePetalLand=function(base,helper){
 'use strict';
 const {world,dynamic}=helper,T=window.THREE,{W,H,bank,walk,spine,blocked,at:field,sites,inns,roadY:route}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.009,water=-.68;
 let seed=146139;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 // Store each static triangle once with one packed colour. Build lighting
 // normals and per-vertex colours only for patches near the camera.
 function tile(x,z){
  const id=floor(x/12)+64*floor(z/12);
  if(!pieces.has(id))pieces.set(id,{blocks:[],length:0,offset:null,
    lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]});
  return pieces.get(id)
 }
 const blockSize=1920;
 function tri(m,c,p,q,r){
  if(m.blocks){
   let n=m.length%blockSize;
   if(!n)m.blocks.push(new Float32Array(blockSize));
   const a=m.blocks[m.blocks.length-1];
   a[n++]=c;
   for(const v of [p,q,r]){
    for(let i=0;i<3;i++){
     const f=v[i]+(m.offset?m.offset[i]:0);
     a[n++]=f;m.lo[i]=min(m.lo[i],f);m.hi[i]=max(m.hi[i],f)
    }
   }
   m.length+=10;return
  }
  if(!paint.has(c))paint.set(c,new T.Color(c).toArray());
  const rgb=paint.get(c);
  m.v.push(...p,...q,...r);m.c.push(...rgb,...rgb,...rgb)
 }
 function quad(m,c,p,q,r,s){tri(m,c,p,q,r);tri(m,c,p,r,s)}
 function shape(sheets,basic=false){
  const geometry=new T.BufferGeometry();
  for(const [attr,key] of [['position','v'],['color','c']]){
   const a=new Float32Array(sheets.reduce((n,s)=>n+s[key].length,0));
   let offset=0;
   for(const s of sheets){a.set(s[key],offset);offset+=s[key].length;s[key].length=0}
   geometry.setAttribute(attr,new T.BufferAttribute(a,3))
  }
  if(!basic)geometry.computeVertexNormals();
  return new T.Mesh(geometry,basic?lit:mat)
 }
 function disk(m,c,x,y,z,w,d,n=8){
  const edge=i=>[x+sin(i*tau/n)*w,y,z+cos(i*tau/n)*d];
  for(let i=1;i<n-1;i++)tri(m,c,edge(0),edge(i),edge(i+1))
 }
 function mound(m,c,x,y,z,w,h,d,n=6,slant=0){
  const point=i=>[x+w*sin(i*tau/n),y,z+d*cos(i*tau/n)];
  const top=[x+slant,y+h,z];
  for(let i=0;i<n;i++)tri(m,c,point(i),point(i+1),top)
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  disk(m,c,x,y+h,z,r,r,n)
 }
 function girder(m,a,b,r,c,top=c,h=r){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=hypot(x,z),d=hypot(x,y,z);
  const s=l<1e-6?1:x/l,u=l<1e-6?0:z/l,w=h*y/d,v=h*l/d;
  const corner=(p,i,j)=>[p[0]+u*i*r-s*w*j,p[1]+v*j,p[2]-s*i*r-u*w*j];
  for(const i of both){
   quad(m,c,corner(a,i,-1),corner(b,i,-1),corner(b,i,1),corner(a,i,1));
   quad(m,i===1?top:c,corner(a,-1,i),corner(b,-1,i),corner(b,1,i),corner(a,1,i))
  }
  for(const p of [a,b])quad(m,c,corner(p,1,1),corner(p,-1,1),corner(p,-1,-1),corner(p,1,-1))
 }
 function clip(points,k,keep){
  const a=[];
  let p=points[points.length-1];
  for(const q of points){
   if((p[k]>0)!==(q[k]>0)){
    const f=p[k]/(p[k]-q[k]),v=p.map((x,i)=>x+(q[i]-x)*f);
    v[k]=0;a.push(v)
   }
   if((q[k]>0)===keep)a.push(q);
   p=q
  }
  return a
 }
 const at=(p,h=Y)=>[p[0],h,p[1]];
 function surface(m,col,a,h=Y){
  for(let i=2;i<a.length;i++)tri(m,col,at(a[0],h),at(a[i-1],h),at(a[i],h))
 }
 const night=0x191942,ink=0x30204b,berry=0x8e3461,brick=0xb64056,bark=0x693552,oak=0xa05246,
  tea=0xe28d4f,gold=0xffba4b,hot=0xffee8f,cream=0xfff4df,blush=0xffa5c1,pearl=0xffe1e7,
  mint=0x73efcd,foam=0xb9ffef,jade=0x19aa98,blue=0x275787,slate=0x545580,
  ice=0x9ee4fc,stone=0xbabfe2,ivory=0xf0e4ec,velvet=0x625a93;
 const safe=(x,z,r)=>{
  for(let a=floor(x-r);a<=x+r;a++)for(let b=floor(z-r);b<=z+r;b++)
   if(!blocked.has(a+','+b)&&hypot(a-x,b-z)<r)return false;
  return true
 };
 const centre=x=>58+5*sin((x-6)*PI/52);
 const reserved=(x,z)=>sites.some(([a,b])=>abs(a-x)<5.5&&abs(b-z-2)<6)||
  inns.some(([a,b])=>abs(a-x)<4.3&&abs(b-z-1)<4.5)||
  ((x<9||x>242)&&abs(z-centre(x))<12)||abs(x-238)<3.6&&abs(z-40)<4;
 const tide=(x,z)=>max(field(bank,x,z),field(walk,x,z),field(spine,x,z));
 // The sky reflected in shallow channels shifts from coral sunset to a
 // moonlit blue. The brightest water traces both sides of each landing.
 const colors=[
  [0x254584,0x255492,0x1e6b9f,0x1385a7,0x229fa9,0x32b9b0,0x40d1c3,0x7ce5ce],
  [0x292466,0x263378,0x244a89,0x176198,0x197aab,0x2494ba,0x29b5bf,0x59d8ce]
 ];
 const colAt=(x,z)=>{
  const d=x<1||x>W-1||z<1||z>H-1?-50:tide(x,z);
  const i=floor(2.2+sin(x*.73+z*.57)+.75*sin(z*1.7-x*.38)+.68*sin(x*2+z*.72)+max(0,1+d/35)*3.7);
  return colors[x+12*sin(z*.34+x*.23)<120?0:1][min(7,max(0,i))]
 };
 for(let x=-61;x<318;x+=3)for(let z=-31;z<149;z+=3){
  const m=tile(x,z),point=(u,v)=>[u,water+.016*sin(v*.7+u*1.9),v];
  const a=point(x,z),b=point(x,z+3),c=point(x+3,z+3),d=point(x+3,z),e=point(x+1.5,z+1.5);
  tri(m,colAt(x,z+1),a,b,e);tri(m,colAt(x+1,z+2),b,c,e);
  tri(m,colAt(x+2,z+1),c,d,e);tri(m,colAt(x+1,z),d,a,e);
  const shine=abs(x+3*sin(z)-18)<6||abs(x+4*sin(z)-242)<6;
  if(!shine&&random()>.38)continue;
  const light=shine?(x<50?choice([0xffabc1,0xffad84,gold]):choice([ice,pearl,0xc9bfff])):choice([0x58cbcd,0x48b7c6,0x4395bb]);
  for(let i=0;i<(shine?4:1);i++){
   const u=x+2.5*random(),v=z+3*random();
   disk(m,light,u,water+.024+i*.003,v,.31+random()*.58,.04+.058*random(),4)
  }
 }
 const turf=[0x299d80,0x289678,0x359e77,0x41ad81,0x46ae79,0x62bf81];
 const sand=[0xf5d59c,0xeccc91,0xf7e1ac,0xf0d8a2];
 const planks=[0xc36b4d,0xcc7452,0xd57e50,0xe38958];
 // Clip the boards and turf to the signed distances used by the
 // movement grid. A single plank can cross several sampling triangles.
 function shore(m,poly){
  if(!poly.some(p=>p[2]>0))return;
  const land=poly.every(p=>p[2]>0)?poly:clip(poly,2,true);
  const edge=land.filter(p=>!p[2]);
  surface(m,edge.length?0x7acb84:choice(turf),land);
  if(edge.length===2){
   const [a,b]=edge;
   const wall=(c,y,h)=>quad(m,c,at(a,y),at(b,y),at(b,h),at(a,h));
   wall(0x157073,Y,-.15);wall(0x88b7bc,-.15,-.34);wall(0x385378,-.34,-.73);
   const outer=p=>[p[0]-.23,water+.036,p[1]+.18];
   quad(m,0x9bf3d9,at(a,water+.036),at(b,water+.036),outer(b),outer(a))
  }
  if(land.some(p=>p[3]>0))surface(m,choice(sand),clip(land,3,true),.027)
 }
 function deck(m,poly){
  if(!poly.some(p=>p[3]>0)||poly.every(p=>p[2]>0))return;
  let a=poly.every(p=>p[3]>0)?poly:clip(poly,3,true);
  const edge=a.filter(p=>!p[3]);
  if(edge.length===2){
   const [u,v]=edge;
   const side=(k,y,h)=>quad(m,k,at(u,y),at(v,y),at(v,h),at(u,h));
   side(bark,.024,-.136);side(tea,-.136,-.182);side(ink,-.182,-.294)
  }
  a=clip(a,2,false);if(a.length<3)return;
  surface(m,bark,a,.018);
  const row=floor(a.reduce((s,p)=>s+p[1],0)/a.length);
  const id=floor(a[0][0]/4),cz=row+.5;
  for(const sign of both){
   const pts=a.map(p=>[p[0],p[1],p[2],p[3],(p[1]-cz)*sign]);
   const side=clip(pts,4,true);
   if(side.length<3)continue;
   const shift=cz+sign*.25;
   const board=side.map(p=>[p[0],shift+(p[1]-shift)*.932]);
   surface(m,planks[(row*2+(sign+1)/2+id)&3],board,.023)
  }
  const cx=a.reduce((s,p)=>s+p[0],0)/a.length;
  const rim=a.filter(p=>p[3]===0);
  if(rim.length===2){
   const inset=p=>[.72*p[0]+.28*cx,.027,.72*p[1]+.28*cz];
   quad(m,0xffb260,at(rim[0],.027),at(rim[1],.027),inset(rim[1]),inset(rim[0]))
  }
 }
 const point=(x,z)=>[x,z,field(bank,x,z)+.001,field(walk,x,z)+.001];
 for(let z=0;z<H-1;z++)for(let x=0;x<W-1;x++){
  const a=point(x,z),b=point(x,z+1),c=point(x+1,z+1),d=point(x+1,z);
  if(max(a[2],a[3],b[2],b[3],c[2],c[3],d[2],d[3])<0)continue;
  const m=tile(x,z),cell=[a,b,c,d];
  const saddle=k=>(a[k]>0)===(c[k]>0)&&(b[k]>0)===(d[k]>0)&&(a[k]>0)!==(b[k]>0);
  if(saddle(2)||saddle(3)){
   const e=point(x+.5,z+.5);
   for(const patch of [[a,b,e],[b,c,e],[c,d,e],[d,a,e]]){
    shore(m,patch);deck(m,patch)
   }
  }else{shore(m,cell);deck(m,cell)}
  if(a[2]>1&&a[3]<-1&&random()<.61){
   const u=x+random()*.39,v=z+.37*random();
   for(let k=-1;k<2;k++)tri(m,k?0x67d584:0xb1eb96,[u-.073,.012,v],[u+k*.2,.103+.194*random(),v+.08],[u+.089,.012,v]);
   if(random()<.42)disk(m,choice([hot,blush,cream]),u,.154,v+.061,.119,.095,5)
  }else if(a[3]>3&&random()<.23)disk(m,choice([blush,pearl,0xf58cad]),x,.033,z,.08,.042,4)
 }
 function lamp(m,x,z,y,s=1){
  rod(m,ink,x,y-.09,z,.181,.28);
  rod(m,gold,x,y+.174,z,.198,.056);
  rod(m,s>0?0xff7288:0xff9b42,x,y+.23,z,.187,.344,.19,6);
  rod(m,s>0?0xffdfbb:hot,x,y+.308,z,.199,.16,.205,6);
  mound(m,berry,x,y+.574,z,.27,.17,.27)
 }
 // Edge flowers stay ankle-high so the map's unblocked flats remain clear.
 for(let x=1;x<W-1;x++)for(let z=1;z<H-1;z++){
  const b=field(bank,x,z);
  if(b<1||b>16||field(walk,x,z)>-2||field(spine,x,z)>-3||reserved(x,z)||(x*5+z*3)%7>=2)continue;
  const m=tile(x,z),k=(x+2*z)%4,c=[0xffa0ba,0xffd6d7,0xfff8ce,0xff879f][k];
  for(let j=0;j<5;j++){
   const t=tau*j/5,u=sin(t),v=cos(t);
   tri(m,0xa2da87,[x,.02,z],[x+.34*u,.181,z+.34*v],[x+.144*v,.066,z-.144*u]);
   tri(m,c,[x-.086*v,.118,z+.086*u],[x+.175*u,.207,z+.175*v],[x+.086*v,.118,z-.086*u])
  }
  disk(m,hot,x,.169,z,.069,.069,5)
 }
 // Low amber lanterns stand only on the outer margins of the woodwork.
 for(let z=3;z<H-3;z+=2)for(let x=2;x<W-2;x++){
  const w=field(walk,x,z);
  if(w>4||w<-4||field(bank,x,z)>-4||abs(centre(x)-z)<4||reserved(x,z)||!safe(x,z,.87))continue;
  if((floor(z/2)+x)%3!==1)continue;
  const m=tile(x,z);
  rod(m,ink,x,-.74,z,.145,1.14,.122);
  rod(m,tea,x,.089,z,.156,.114);lamp(m,x,z,.421,z>58?1:-1);
  disk(m,0x87cad0,x,water+.039,z,.423,.42,6)
 }
 // Limestone slabs, lapis borders, and paired lamps mark the through
 // road. Its arches do not close over the paths into the gardens.
 const p=(x,d,y=.038)=>[x,y,centre(x)+d];
 const rail=(x,s)=>{
  const v=centre(x)+s*2.665,w=centre(x+1)+s*2.665;
  const n=(x-7)%26;
  return x>=10&&x<=244&&n!==7&&n!==18&&(n<10||n>16)&&
   safe(x,v,.7)&&safe(x+1,w,.7)&&safe(x+.5,(v+w)*.5,.62)&&field(walk,x,v)<-9&&field(walk,x+1,w)<-9
 };
 const post=(m,x,z)=>{
   rod(m,bark,x,-.08,z,.097,.606,.092,4);
   mound(m,gold,x,.524,z,.122,.124,.122,4)
 };
 for(let x=2;x<253;x++){
  const m=tile(x,centre(x));
  const slab=(a,b,k,h=.04,l=0,r=1)=>quad(m,k,p(x+l,a,h),p(x+l,b,h),p(x+r,b,h),p(x+r,a,h));
  slab(-2.75,2.75,slate,.038);
  for(let k=-2;k<=2;k++)slab(.884*k-.43,.884*k+.43,choice([0xf1dfd9,ivory,0xf5e8e4,0xe5dcee]),.041,.013,.987);
  for(const s of both){
   slab(s*2.19,s*2.76,ink,.043);slab(s*2.214,s*2.718,gold,.044);
   slab(s*2.275,s*2.664,velvet,.045);slab(s*2.343,s*2.59,slate,.046,.04,.96);
   if(x%2===1)disk(m,hot,...p(x+.5,s*2.47,.051),.145,.1,4);
   const wall=(k,y,h)=>quad(m,k,p(x,s*2.75,y),p(x+1,s*2.75,y),p(x+1,s*2.75,h),p(x,s*2.75,h));
   wall(ivory,.043,-.105);wall(velvet,-.105,-.35);wall(gold,-.35,-.45);wall(ink,-.45,-.8);
   const [u,,v]=p(x,s*2.665);
   if(x<10||x>245||!safe(u,v,.7)||field(walk,x,v)>-9)continue;
   if((x-7)%26===7||(x-7)%26===18){
    rod(m,slate,u,-.66,v,.231,1.67,.159,6);rod(m,stone,u,.21,v,.221,.668,.16,6);
    lamp(m,u,v,1,s);
    const z=v+s*.81;
    disk(m,s>0?0xff9caa:gold,u,water+.03,z,.36,.16,5);
    disk(m,s>0?0xffb9b7:hot,u,water+.032,z+s*.37,.217,.107,5)
   }else if(rail(x,s)){
    const [a,,b]=p(x+1,s*2.665);
    girder(m,[u,.482,v],[a,.482,b],.068,berry,brick);
    post(m,u,v);if(!rail(x+1,s)&&(x-6)%26!==7&&(x-6)%26!==18)post(m,a,b)
   }
  }
 }
 // Tree canopies are shared geometry, so even the dense far bank needs
 // only a few meshes in memory. Hide any bough between camera and subject.
 const trees=[],orchard=[],bloom=[
  [0x942e61,0xe65e8c,0xff8ebb,0xffc4d2,0xffede3],
  [0xa43958,0xe96267,0xff8d77,0xffb590,0xffe1b6],
  [0x5d3c89,0x935ac0,0xc385e9,0xf1b9ff,0xffe9ff]
 ];
 function bouquet(m,p,x,y,z,w,h,d,phase){
  const n=6;
  const v=(j,r,u)=>[x+r*w*sin(j*tau/n+phase),y+u*h,z+r*d*cos(j*tau/n+phase)];
  const top=[x-.147*w,y+h,z-.095*d],bottom=[x+.135*w,y-.608*h,z];
  for(let j=0;j<n;j++){
   const a=v(j,1,-.092),b=v(j+1,1,-.092),c=v(j+1,.73,.54),e=v(j,.73,.54);
   tri(m,p[random()>.8?1:0],a,b,bottom);
   quad(m,p[sin(j*tau/n+phase)>.15?1:2],a,b,c,e);
   tri(m,p[sin(j*tau/n+phase)>.15?2:3],e,c,top)
  }
 }
 for(let i=0;i<6;i++){
  const m=sheet(),p=bloom[i%3],a=(i%2?.38:-.38),slant=i*1.67;
  girder(m,[0,-.23,0],[a,1.29,.073],.212,ink,bark);
  girder(m,[a,1.16,.073],[-a*.61,2.71,-.07],.148,bark,berry);
  for(let j=0;j<5;j++){
   const angle=j*tau/5+slant,v=cos(angle),u=sin(angle),r=1.21+.57*random();
   const h=2.44+.53*random(),tip=[u*r,h,v*r];
   girder(m,[a,.94+j*.146,.07],[u*r*.74,h-.72,v*r*.74],.123,bark,berry);
   girder(m,[u*r*.74,h-.72,v*r*.74],tip,.081,ink,bark);
   bouquet(m,p,...tip,1.13,.937,1.06,slant+j);
   for(let k=0;k<4;k++){
    const q=angle+(k-1.5)*.31,dx=sin(q),dz=cos(q),hang=.5+random()*1.04;
    for(let f=0;f<3;f++){
     const x=u*r+dx*(.918+.064*f),z=v*r+dz*(.894+.054*f),y=h+.004-f*hang*.33;
     const s=.207-f*.033;
     tri(m,p[f+1],[x-s*dz,y,z+s*dx],[x+s*dz,y,z-s*dx],[x+.055*dx,y-hang*.477,z+.046*dz])
    }
   }
  }
  bouquet(m,p,-.41,3.16,.19,1.55,1.21,1.21,slant);
  bouquet(m,p,.38,3.45,-.28,1.11,1.29,1.31,slant+2.4);
  for(let j=0;j<24;j++){
   const angle=j*2.39996,r=.67+1.36*random(),x=r*sin(angle),z=r*cos(angle),y=4.77-r*.68+.18*random();
   tri(m,p[4],[x-.17,y,z+.159],[x+.19,y,z+.114],[x+.08,y+.159,z-.106])
  }
  orchard.push(shape([m]))
 }
 function plant(x,z,s){
  const m=tile(x,z),index=(x<78&&random()>.5?1:x>146&&random()>.45?2:0)+(random()>.5?3:0);
  const obj=orchard[index].clone();
  obj.position.set(x,0,z);obj.scale.setScalar(s);obj.rotation.y=random()*tau;
  dynamic.add(obj);trees.push({obj,x,z,s});
  disk(m,0x35b8b3,x,water+.033,z,1.827*s,1.68*s,7);
  rod(m,0x36456d,x,-.768,z,1.526*s,.60,s,7);
  rod(m,0x368f7c,x,-.21,z,1.128*s,.224,.937*s,7);
  disk(m,0x3fa27d,x,.017,z,.946*s,.946*s,7);
  const tint=bloom[index%3][1];
  for(let j=0;j<7;j++){
   const angle=j*tau/7,R=s*(.78+random()*.44),d=.25*s;
   mound(m,j%3?slate:0x4cb989,x+sin(angle)*R,-.397,z+cos(angle)*R,d,.492+random()*.14,d,4);
   const k=1.43+j*.162,c=j%2===1?tint:0x3c598e;
   disk(m,c,x+.497*cos(angle)*s,water+.037,z+k*s,(.4+.563*random())*s,.083*s,4);
   disk(m,c,x+.497*sin(angle)*s,water+.037,z-k*s,(.4+.532*random())*s,.063*s,4)
  }
 }
 for(let k=0;k<1600;k++){
  const x=1+random()*(W-2),z=10.1+random()*(H-10.2),s=.87+random()*.68;
  if(abs(z-centre(x))<6.4||reserved(x,z)||!safe(x,z,s*2.16+.67)||tide(x,z)>-25)continue;
  if(trees.some(a=>(x-a.x)**2+(z-a.z)**2<((s+a.s)*3.09)**2))continue;
  plant(x,z,s)
 }
 for(let x=-9;x<W+12;x+=7+3*random())plant(x,119+5*random(),1.6+.75*random());
 // Water gardens mark the quiet pools between two landings.
 const ponds=[],quiet=(x,z,d)=>tide(x,z)<-d&&!reserved(x,z)&&!trees.some(a=>(x-a.x)**2+(z-a.z)**2<(d/16+1.4*a.s)**2);
 for(let n=0;n<1500;n++){
  const x=2+random()*(W-4),z=8+random()*(H-10);
  if(!quiet(x,z,19)||ponds.some(a=>(x-a.x)**2+(z-a.z)**2<16))continue;
  ponds.push({x,z});
  const m=tile(x,z),size=.34+.298*random();
  for(let j=0;j<3;j++){
   const a=x+size*[0,1.43,-1.06][j],b=z+size*[0,.96,1.29][j];
   const r=size*(j?.563:1);
   disk(m,0x15787d,a,water+.03,b,r*1.12,r*1.12,7);
   disk(m,j?0x41b07d:0x39c299,a,water+.047,b,r,r,7)
  }
  const p=choice(bloom);
  for(let j=0;j<8;j++){
   const a=j*tau/8,u=sin(a)*size,v=cos(a)*size;
   const h=water+.078+size*(j%2?.601:.903),o=j%2?.78:.492;
   const A=[x-.234*v,water+.06,z+.234*u],B=[x+.234*v,water+.06,z-.234*u],C=[x+o*u,h,z+o*v];
   const D=[x+.216*u,water+.116+size*.247,z+.216*v];
   tri(m,p[2],A,C,D);tri(m,p[3],D,C,B)
  }
  mound(m,hot,x,water+.14,z,.13,.146,.13,5)
 }
 // The northern aqueduct is a continuous arcade. Several broken upper
 // courses spill waterfalls, each with its own band of rising spray.
 const falls=[];
 for(let x=-48;x<304;x+=8){
  const m=tile(x,1),z=.71;
  const column=(d,y,h,k)=>rod(m,k,x,y,z,d,h,d,6);
  column(.92,-.84,4.69,slate);column(.97,2.59,.294,stone);
  column(.746,2.87,2.98,velvet);column(.887,5.41,.27,gold);
  girder(m,[x,5.79,z],[x+8,5.79,z],.847,slate,stone,.38);
  girder(m,[x,6.014,z],[x+8,6.014,z],.91,stone,ivory,.11);
  girder(m,[x,6.198,z],[x+8,6.198,z],.547,jade,mint,.093);
  for(const s of both){
   const arc=(j,r)=>[x+4+r*cos(j*.1*PI),2.18+r*.876*sin(j*.1*PI),z+s*.55];
   const band=(k,l,r,j)=>quad(m,k,arc(j,l),arc(j+1,l),arc(j+1,r),arc(j,r));
   for(let j=0;j<10;j++){
    band(j%2?slate:velvet,3.3,4.19,j);band(stone,3.17,3.3,j);band(gold,3.09,3.17,j);
    const a=arc(j,4.1),b=arc(j+1,4.1);
    quad(m,velvet,a,b,[b[0],5.49,b[2]],[a[0],5.49,a[2]])
   }
  }
  if(x%24!==0&&x%40!==0)continue;
  for(let j=0;j<10;j++){
   const a=x+2.8+j*.24,b=a+.25,v=z+1.04+.21*random(),col=choice([0x39b7ce,0x70dfea,0x8cf9e6,0xd6ffff]);
   quad(m,col,[a,6.309,z],[b,6.309,z],[b,6.309,v],[a,6.309,v]);
   quad(m,col,[a,6.309,v],[b,6.309,v],[b,water,v+.77],[a,water,v+.77]);
   disk(m,foam,a,water+.061,v+.82,.453,.36,5);
   mound(m,j%2?mint:foam,a,water+.064,v+.82,.26,.137+.23*random(),.284,5,.048)
  }
  disk(m,mint,x+4,water+.05,z+1.84,2.27,1.43,8);
  falls.push({x:x+4,z:z+1.31})
 }
 // The first bell sets behind the west bank. The moon has already
 // risen across the water, casting a path towards the far shore.
 const vault=sheet(),skyTones=[0x7063a9,0x7063a9,0x967aba,0xc68bb7,0xfb99ac,0xffb2a7,0xf99cb6,0xe787b8,0xbe78bc,0x965eb5,0x734eab,0x56458f,0x353972,0x27295d];
 const rim=(a,y,r=76)=>[r*sin(a),y,r*cos(a)];
 const ys=[-99,-15,-8,-5,-2,0,1.1,2.3,4.1,6.2,9.6,14,21,36,105];
 for(let j=0;j<72;j++){
  const a=j*tau/72,b=(j+1)*tau/72;
  for(let k=0;k<skyTones.length;k++){
   const place=(i,v)=>rim(v,ys[i]+.94*cos(v*3)+.41*sin(v*9)-1.56*sin(v));
   quad(vault,skyTones[k],place(k,a),place(k,b),place(k+1,b),place(k+1,a))
  }
 }
 for(let j=0;j<144;j++){
  const a=tau*random(),h=4.2+random()**2*35,d=.022+random()**3*.14;
  const v=(x,y)=>rim(a+x*d/68,h+y*d,68);
  quad(vault,j%2?0xfffbf2:0xffe6fb,v(-1,0),v(0,1.34),v(1,0),v(0,-1.34))
 }
 for(const s of both){
  const a=s>0?1.345:-1.35;
  const y=s>0?6.02:4.64;
  for(let j=0;j<3;j++){
   const d=[5.03,4.64,4.29][j],r=65-j*.13;
   const edge=k=>rim(a+cos(k*tau/36)*d/r,y+d*sin(k*tau/36),r);
   const color=(s>0?[0xc297d0,0xe3c9ee,0xfff3f3]:[0xffb5a9,0xffcf91,0xfff2b4])[j];
   for(let k=1;k<35;k++)tri(vault,color,edge(0),edge(k),edge(k+1))
  }
  for(let j=0;j<8;j++){
   const x=a-.121+random()*.225,h=y-4+random()*5.2,r=62-j*.1,len=.027+.068*random();
   const v=(u,z)=>rim(x+u*len,h+.185*z,r);
   quad(vault,s>0?0xf6c7df:0xffc2a2,v(-1,0),v(-.2,1),v(1,0),v(.6,-.77))
  }
 }
 for(let layer=0;layer<2;layer++){
  const c=layer?0x705599:0x9f6eaa;
  const peak=j=>{
   const a=j*tau/156;
   const y=layer?-.37+.81*sin(19*a)+1.17*cos(8*a)+.47*sin(a*48):
    1.68+1.48*sin(a*11)+.96*cos(a*6)+.63*sin(a*53)+.49*cos(32*a);
   return [rim(a,y,58-4*layer),rim(a,-6,58-4*layer)]
  };
  for(let j=0;j<156;j++){
   const [a,u]=peak(j),[b,v]=peak(j+1);
   quad(vault,c,a,b,v,u);
   if(!layer&&a[1]>3.57&&a[1]>b[1]&&a[1]>peak(j-1)[0][1]){
    const x=j*tau/156;
    tri(vault,0xf4a5c5,rim(x,a[1]-.19,57.7),rim(x+.019,a[1]-1.62,57.7),rim(x-.014,a[1]-.88,57.7))
   }
  }
 }
 const sky=shape([vault],true);sky.material.fog=false;dynamic.add(sky);
 // Small groups of red-and-white koi occupy pools isolated from the
 // paths. They move on tangent headings with a separate fin joint.
 const pools=[];
 for(let n=0;n<900;n++){
  const x=2+random()*(W-5),z=8+random()*(H-12);
  if(!quiet(x,z,31)||ponds.some(a=>(x-a.x)**2+(z-a.z)**2<8)||pools.some(a=>(x-a.x)**2+(z-a.z)**2<65))continue;
  pools.push({x,z,phase:random()*tau,speed:(random()>.5?1:-1)*(.42+.27*random())})
 }
 const school=[];
 for(let j=0;j<16;j++){
  const p=sheet(),q=sheet(),red=j%3===1?0xffaf34:0xff5233;
  const nose=[0,.088,.32],tail=[0,.05,-.39],back=[0,.151,.024];
  for(const s of both){
   const a=[.106*s,.054,.208],b=[.124*s,.044,-.014];
   tri(p,red,nose,a,back);tri(p,cream,a,b,back);tri(p,red,back,b,tail);
   tri(p,pearl,a,[s*.26,.071,-.124],b);
   disk(p,ink,.081*s,.088,.194,.031,.04,4);
   tri(q,cream,[0,.048,-.097],[-.13*s,.066,-.219],[.041*s,.038,.023])
  }
  disk(p,0x256e90,0,.028,.023,.151,.436,7);
  const fish=shape([p]),fin=shape([q]);fin.position.set(0,0,-.389);
  fish.add(fin);dynamic.add(fish);school.push({fish,fin})
 }
 const wind=sheet(),petals=[],mist=[],wakes=[],origin=[0,0,0];
 const slot=k=>{
  const n=wind.v.length;quad(wind,k,origin,origin,origin,origin);return n
 };
 for(let j=0;j<238;j++)petals.push({offset:slot(choice([pearl,blush,cream,0xff82b3,0xffd5e4])),
  x:random()*34,z:random()*34,y:random()*12,r:.023+random()**2*.052});
 for(const fall of falls)for(let j=0;j<5;j++)mist.push({fall,offset:slot(j%2?mint:foam),d:2.19*(random()-.5),phase:random()});
 for(let j=0;j<136;j++)wakes.push({offset:slot(choice([foam,mint,ice,0x71d6e7])),x:random()*33,z:random()*33,a:random()*tau});
 const motes=shape([wind],true),pos=motes.geometry.attributes.position,v=pos.array;
 motes.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 motes.geometry.boundingSphere=new T.Sphere(new T.Vector3(128,3,58),204);
 motes.frustumCulled=false;dynamic.add(motes);
 function blade(i,x,y,z,w,h,u,f,tilt=0,dz=0){
  function vertex(a,b){
   v[i++]=x+a*w*u+b*tilt;v[i++]=y+h*b;v[i++]=z+a*w*f+b*dz
  }
  vertex(-1,0);vertex(-.16,-1);vertex(1,0);
  vertex(-1,0);vertex(-.12,1);vertex(1,0)
 }
 const repeat=(v,n)=>v-round(v/n)*n;
 function animate(t,cam,p,film){
  const eye=cam.position,m=cam.matrixWorld.elements;
  sky.visible=scene==='trail'&&(player.x>1||film?.shot);sky.position.copy(eye);sky.rotation.y=.013*sin(eye.x*.017)+.019*sin(eye.z*.06);
  const shot=!!film?.shot||film?.ride;
  for(const {obj,x,z,s} of trees){
   const dx=x-eye.x,dz=z-eye.z,dy=3*s-eye.y,depth=-(dx*m[8]+dy*m[9]+dz*m[10]);
   const width=abs(dx*m[0]+dz*m[2]);
   const height=abs(dx*m[4]+dy*m[5]+dz*m[6]);
   const block=depth<(shot?17:10)&&width<3.15*s+(shot?1.36:.33)&&height<2.43*s+(shot?2.22:1.48);
   obj.visible=!block&&dx*dx+dz*dz<43**2&&depth>-3.3*s
  }
  let n=0;
  for(const pool of pools){
   if((pool.x-eye.x)**2+(pool.z-eye.z)**2>16**2)continue;
   for(let j=0;j<2&&n<school.length;j++){
    const {fish,fin}=school[n++],a=t*pool.speed+pool.phase+j*1.16,r=j?.942:1.35;
    fish.position.set(pool.x+r*sin(a),water,pool.z+.83*r*cos(a));
    fish.rotation.y=Math.atan2(pool.speed*cos(a),-.83*pool.speed*sin(a));
    fish.visible=true;fish.scale.setScalar(j?.771:1.092);fin.rotation.y=.476*sin(t*9.25+pool.phase+j)
   }
  }
  for(;n<school.length;n++)school[n].fish.visible=false;
  for(const f of petals){
   const a=f.x+1.71*t;
   const x=repeat(f.x+.61*t+.51*sin(a)-eye.x,34),z=repeat(f.z+.74*cos(.78*a)-eye.z,34);
   const y=repeat(f.y-t*(.46+f.r*5)-eye.y,12);
   const k=max(0,min(1,(x*x+z*z-6)*.076,(17-max(abs(x),abs(z)))*.48,(6-abs(y))*.7));
   const w=f.r*k;
   blade(f.offset,eye.x+x,eye.y+y,eye.z+z,w,w*.648*sin(a*2),m[0],m[2],w*cos(a)*.72,.31*w*cos(a))
  }
  for(const {fall,offset,d,phase} of mist){
   const k=(t*.72+phase)%1;
   blade(offset,fall.x+d,6.15-k*6.61,fall.z+.22+.82*k,.034,.47,1,0)
  }
  for(const f of wakes){
   const x=repeat(f.x-eye.x,33),z=repeat(f.z-eye.z,33);
   const w=.34*max(0,sin(t*1.79+f.a))*min(1,(16.5-max(abs(x),abs(z)))*.82);
   blade(f.offset,eye.x+x,water+.041,eye.z+z,w,.004,.97,sin(f.a)*.23,0,.061)
  }
  pos.needsUpdate=true
 }
 const sections=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 function buildSection(part){
  const size=part.length/10*9,vertices=new Float32Array(size),colors=new Float32Array(size);
  let n=0;
  for(const a of part.blocks){
   for(let i=0;i<a.length&&n<size;i+=10){
    const k=a[i];
    if(!paint.has(k))paint.set(k,new T.Color(k).toArray());
    const rgb=paint.get(k);
    for(let j=0;j<9;j++){vertices[n]=a[i+1+j];colors[n++]=rgb[j%3]}
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.computeVertexNormals();geo.boundingSphere=part.sphere;
  const chunk=new T.Mesh(geo,mat);chunk.name='Moonpetal Way';dynamic.add(chunk);return chunk
 }
 for(const part of pieces.values()){
  if(!part.length)continue;
  const bounds=new T.Box3(new T.Vector3(...part.lo),new T.Vector3(...part.hi));
  part.sphere=bounds.getBoundingSphere(new T.Sphere());sections.push(part)
 }
 pieces.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const part of sections){
    const s=part.sphere,d=cam.position.distanceToSquared(s.center);
    const show=d<(44+s.radius)**2&&frustum.intersectsSphere(s);
    if(show&&!part.mesh)part.mesh=buildSection(part);
    if(!part.mesh)continue;
    part.mesh.visible=show;
    if(d>(66+s.radius)**2){
     dynamic.remove(part.mesh);part.mesh.geometry.dispose();part.mesh=null
    }
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film)
 }
};
;

// petal-props.js
// The Waiting Shore. Ten ferry workshops and the open-sided rest pavilions.
// All moving parts read the puzzle state directly, including a replay from the log.
window.makePetalProps=function(base,helper){
 'use strict';
 const {batch,dynamic,world}=helper,anchors=new Map();
 function landmark(g,x,z,w,d,h){
  const own=helper.landmark(g,x,z,w,d,h);
  anchors.set(own,{x,z});return own
 }
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x152044,night=0x292653,slate=0x5a5b8b,stone=0x989ace,pearl=0xebe8ff,
  cherry=0xbd3856,coral=0xf36468,wine=0x65314e,wood=0x934451,amber=0xdc723d,gold=0xffba53,
  lemon=0xffea88,ivory=0xffefd8,white=0xfffffb,rose=0xef508e,pink=0xff99bf,blush=0xffddea,
  navy=0x174574,blue=0x2680b3,sky=0x57befa,deep=0x115463,jade=0x149686,mint=0x55f6cc,ice=0xceffff,
  iris=0x6954a7,lilac=0xbf93ff,plum=0x5a3378;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function mesh(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>mesh(g,cube,c,...args),orb=(g,c,...args)=>mesh(g,ball,c,...args),gem=(g,c,...args)=>mesh(g,cut,c,...args);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function pipe(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return mesh(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,h=.05,n=12)=>pipe(g,c,x,y,z,r,h,1,n).rotateX(PI/2);
 function hoop(g,c,x,y,z,r,d=.068,n=16){
  const k='ring'+n+'_'+d/r;
  if(!tubes.has(k))tubes.set(k,new T.TorusGeometry(1,d/r,4,n));
  return mesh(g,tubes.get(k),c,x,y,z,r,r,r)
 }
 const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
 const took=(f,i)=>f?.n===i&&f.page==='entry';
 const progress=(p,f,i,d=1)=>p.step>i?took(f,i)?ease(f.age/d):1:0;
 const press=(f,i,j)=>f?.n===i&&f.last===j?1-ease(f.moveAge/.63):0;
 function animate(g,own,x,y,z,fn){
  const m=batch(g);dynamic.add(m);
  x+=anchors.get(own).x;z+=anchors.get(own).z;
  m.position.set(x,y,z);
  updates.push((t,p,cam,film,save)=>{
   m.visible=own.visible&&abs(x-cam.position.x)<45&&abs(z-cam.position.z)<45;
   if(m.visible)fn(m,t,p,film,x,y,z,save)
  })
 }
 function paw(g,x,y,z,r,c){
  orb(g,c,x,y-r*.18,z,.48*r,.36*r,.102*r);
  for(const d of both){
   orb(g,c,x+d*r*.274,y-r*.29,z,.322*r,.314*r,.1*r);
   orb(g,c,x+d*r*.242,y+r*.472,z,.185*r,.247*r,.082*r);
   orb(g,c,x+d*r*.635,y+r*.257,z,.149*r,.212*r,.074*r).rotateZ(-.37*d)
  }
 }
 const phase=(p,f,i,n)=>f?.n===i&&f.page!=='entry'?f.notes?.length||0:p.step>i?n:0;
 function bloom(g,x,y,z,r,c=pink){
  for(let i=0;i<5;i++){
   const a=tau*.2*i;
   orb(g,c,x+r*.55*sin(a),y+r*.55*cos(a),z,r*.34,r*.494,r*.215).rotateZ(-a)
  }
  orb(g,lemon,x,y,z+r*.15,r*.292)
 }
 function lantern(g,x,y,z,r,c){
  pipe(g,c,x,y,z,r,r*1.39,1,8);
  for(const k of both){
   pipe(g,c,x,y+k*r*.81,z,r*(k>0?1:.62),.29*r,k>0?.62:1/.62);
   pipe(g,wine,x,y+k*r,z,r*.65,.194*r);pipe(g,gold,x,y+k*r*.62,z,r*1.016,.067*r)
  }
  pipe(g,coral,x,y-r*1.426,z,.092*r,.714*r);
  gem(g,gold,x,y-r*1.833,z,.16*r,.299*r,.16*r)
 }
 function post(g,x,z,h,c=cherry){
  pipe(g,c,x,h/2,z,.154,h);
  for(const v of [.58,.88,h-.277])pipe(g,v===.58?wine:gold,x,v,z,.204,v===.58?.38:.105);
  pipe(g,wood,x,h-.023,z,.255,.183)
 }
 function pool(g){
  box(g,blue,0,.464,0,4.174,.088,3.628);
  for(let j=0;j<14;j++)box(g,j%3?sky:mint,1.638*cos(2.457*j),.512,1.48*sin(j*4.26),.29+.157*sin(j),.013,.046)
 }
 function mount(i,g,h){
  const [x,z]=world.sites[i],mark=group();
  box(g,slate,0,.164,0,4.953,.317,4.181);
  box(g,pearl,0,.337,0,4.806,.202,4.084);
  for(const k of both){
   box(g,stone,k*2.292,.493,0,.318,.164,3.99);
   box(g,ivory,0,.466,k*1.938,4.732,.118,.203);
   bloom(g,k*2.013,.664,1.94,.319,i%2?lilac:pink)
  }
  box(g,stone,0,.21,2.192,2.394,.27,.36);
  box(g,ivory,0,.347,2.194,2.431,.097,.384);
  box(g,navy,0,.542,1.997,1.532,.293,.203);
  for(let j=-2;j<=2;j++){
   gem(g,deep,j*.266,.548,2.106,.126,.118,.045);
   gem(mark,j?mint:lemon,j*.266,0,0,.122,.119,.071)
  }
  const own=landmark(g,x,z-3,4.964,4.62,h);
  animate(mark,own,0,.55,2.136,(m,t,p)=>{m.visible=p.step>=i;m.scale.y=p.step===i?.68+.31*cos(t*4):1});
  return own
 }
 function cap(g,y,r,c){
  // Tapered ceramic tiles, with a ridge on each corner and swept tips.
  const slope=(h,size,thick,ratio,col)=>pipe(g,col,0,h,0,size*r*1.414,thick*r,ratio,4).rotateY(PI/4);
  slope(y,.92,.091,.96,wine);slope(y+.068*r,.982,.063,.974,gold);
  slope(y+.157*r,1,.136,.635,c);slope(y+.333*r,.635,.222,.151,c);
  slope(y+.455*r,.147,.091,.694,gold);
  for(const k of both)for(const j of both){
   beam(g,deep,j*r*.109,y+.437*r,k*r*.109,j*r*.648,y+.221*r,k*r*.648,r*.047);
   beam(g,c,j*r*.64,y+.205*r,k*r*.64,j*r*.994,y+.213*r,k*r*.994,r*.067);
   gem(g,gold,j*r*.977,y+.258*r,k*r*.977,r*.046,r*.142,r*.046)
  }
  gem(g,gold,0,y+r*.545,0,.081*r,.15*r,.081*r)
 }
 function chime(g,y,r,c,hollow=false){
  hoop(g,gold,0,y+r*1.112,0,.264*r,r*.091,10);
  orb(g,gold,0,y+.264*r,0,.884*r,.788*r,.884*r);
  pipe(g,gold,0,y-r*.214,0,r,.952*r,.874,12);
  pipe(g,amber,0,y+r*.163,0,.948*r,.124*r,1,12);
  pipe(g,lemon,0,y+.239*r,0,.942*r,.065*r,1,12);
  pipe(g,amber,0,y-r*.693,0,r*1.193,.301*r,.84,12);
  pipe(g,gold,0,y-r*.856,0,r*1.243,.178*r,1,12);
  pipe(g,wine,0,y-r*.97,0,r*1.133,.071*r,1,12);
  if(!hollow)orb(g,lemon,0,y-1.13*r,0,.296*r);
  disc(g,wine,0,y-.23*r,.984*r,.358*r,.126*r);
  orb(g,c,0,y-.23*r,1.068*r,.281*r,.276*r,.129*r);
  gem(g,white,-.083*r,y-.151*r,1.18*r,.072*r,.147*r,.076*r)
 }
 // Bell landing. The last bell is the echo from the far bank.
 {
  const g=group();
  for(const k of both){
   post(g,2.176*k,0,4.153);
   beam(g,cherry,0,4.229,0,2.422*k,4.545,0,.245,.469);
   beam(g,gold,2.411*k,4.566,0,2.527*k,4.896,0,.108);
   lantern(g,k*2.184,3.31,.427,.209,lemon)
  }
  box(g,wine,0,3.974,0,4.806,.297,.453);
  box(g,gold,0,4.133,0,4.888,.108,.515);
  bloom(g,0,4.261,.304,.433);
  pool(g);
  const own=mount(0,g,4.98);
  for(let i=0;i<3;i++){
   const bell=group(),r=.543-.092*i,x=[-1.308,.114,1.359][i],ring=group();
   pipe(bell,wood,0,-.456,0,.039,.912);chime(bell,-1.42,r,[pink,ivory,mint][i]);
   hoop(ring,ivory,0,0,0,1,.025);
   const strike=f=>took(f,0)&&i===(f.home?2:0)?f.age:f?.n===0&&f.last===i?f.moveAge:9;
   animate(bell,own,x,3.836,.056,(m,t,p,f)=>{
    const q=strike(f);m.rotation.z=.021*sin(t*1.79+i)+.247*sin(14*q)*(1-ease(q/.86))
   });
   animate(ring,own,x,2.456,.713,(m,t,p,f)=>{
    const q=strike(f);m.visible=q<.677;m.scale.setScalar(r*1.23+.604*ease(q/.677))
   })
  }
  for(let j=0;j<4;j++){
   const petal=group();bloom(petal,0,0,0,.253,blush);
   animate(petal,own,(j-1.5)*.679,.794,1.195,(m,t,p,f)=>{m.visible=phase(p,f,0,4)>j;m.rotation.z=.23*sin(t*2+j)})
  }
 }
 // The paired tracks advance independently. The smaller prints are on the far bank.
 {
  const g=group();pool(g);
  for(const k of both){
   post(g,k*1.994,-1.513,3.238);
   lantern(g,k*1.994,3.174,-1.513,.268,k>0?lemon:pink);
   for(let j=0;j<5;j++)pipe(g,j%2?slate:iris,(j-2)*.792,.573,k*(.829+.111*(j%2)),.403,.262,1,10)
  }
  const own=mount(1,g,3.631);
  for(const k of both){
   const r=k<0?.225:.329;
   for(let j=0;j<5;j++){
    const tile=group(),print=group(tile);
    pipe(tile,k<0?blush:ice,0,0,0,.394,.118,1,10);
    paw(print,0,0,.092,r,k<0?wine:navy);print.rotation.x=-PI/2;
    animate(tile,own,(j-2)*.792,.703,k*(.829+.111*(j%2)),(m,t,p,f,x,y,z,save)=>{
     const n=f?.n===1?(k<0?f.a:f.b):p.step>1?4:Number((k>0)===(save.kiln.call==='home'));
     m.visible=j<=n;m.position.y=y+(j===n?.133+.049*sin(t*4):0)
    })
   }
  }
  const fish=group();
  orb(fish,ice,0,0,0,.488,.149,.201);orb(fish,sky,.141,.102,0,.129,.104,.139);
  for(const k of both)gem(fish,mint,-.453,0,k*.087,.209,.054,.113).rotateY(.567*k);
  animate(fish,own,0,.624,0,(m,t,p,f,x,y,z)=>{m.position.x=x+1.334*sin(t);m.rotation.y=cos(t)>0?.12*sin(t*6):PI+.12*sin(t*6)})
 }
 // The three sluices lift in sequence to let the silver koi return with the paper.
 {
  const g=group();pool(g);
  for(let j=0;j<4;j++)post(g,(j-1.5)*1.431,-.571,3.875,stone);
  box(g,wood,0,3.796,-.565,4.776,.246,.58);box(g,gold,0,3.964,-.565,4.854,.099,.616);
  const own=mount(2,g,4.484);
  for(let j=-1;j<=1;j++){
   const gate=group(),foam=group(),x=j*1.431;
   for(let i=-2;i<=2;i++)box(gate,i%2?amber:wood,0,i*.268,0,1.174,.26,.327);
   for(const k of both)box(gate,gold,k*.48,0,.182,.097,1.383,.089);
   disc(gate,ink,0,0,.173,.406,.127);disc(gate,gold,0,0,.255,.329,.117);
   bloom(gate,0,0,.344,.225,blush);
   box(foam,sky,0,.766,0,1.06,1.593,.138);
   for(let i=-2;i<=2;i++){
    box(foam,i%2?mint:ice,i*.206,.75,.09,i%2?.159:.066,1.5,.039);
    orb(foam,ice,i*.214,.055,.16,.213,.176,.301)
   }
   const flow=(p,f)=>p.step<=2?0:took(f,2)?ease((f.age-.213*(j+1))/.887):1;
   animate(gate,own,x,1.351,-.47,(m,t,p,f,x,y)=>{m.position.y=y+flow(p,f)*1.613});
   animate(foam,own,x,.557,-.658,(m,t,p,f)=>{const a=flow(p,f);m.visible=a>0;m.scale.y=.002+a*(1.018+.069*sin(t*6+j))})
  }
  const fish=group(),tail=group();
  orb(fish,white,0,0,0,.669,.322,.277);orb(fish,ice,.308,.094,0,.297,.279,.269);
  orb(fish,navy,.378,.085,.236,.058);orb(fish,sky,-.149,.173,.111,.205,.156,.172);
  for(const k of both)gem(fish,mint,-.67,k*.148,0,.328,.144,.134).rotateZ(-k*.563);
  box(tail,blush,-.5,0,0,.941,.113,.078);
  for(const item of [fish,tail])animate(item,own,0,1.045,1.07,(m,t,p,f,x,y,z)=>{
   const k=progress(p,f,2,2.56),a=2.5*PI*k+t*.873;
   m.position.set(x+1.083*sin(a),y+.114*cos(a*2)+.972*sin(PI*k),z+.138*cos(a));
   m.rotation.y=cos(a)>0?0:PI;m.rotation.z=.133*sin(a*3);
   if(item===tail){m.visible=p.step>2;m.translateX(-.655)}
  })
 }
 // A folded timetable blooms into a paper lily. Six pointed petals open away from the stem.
 {
  const g=group();pool(g);
  for(const k of both){
   post(g,k*2.096,-.867,3.469,deep);lantern(g,k*2.096,3.581,-.867,.314,pink);
   orb(g,jade,k*1.304,.591,.752,.759,.119,.536);
   bloom(g,k*1.304,.789,.768,.322,blush)
  }
  pipe(g,jade,0,1.357,0,.179,1.91);
  for(const k of both)gem(g,mint,k*.562,1.223,0,.833,.264,.321).rotateZ(.407*k);
  const own=mount(3,g,4.34);
  for(let i=0;i<6;i++){
   const petal=group(),a=i*PI/3+.089;
   gem(petal,i%2?ivory:pink,0,.906,0,.593,1.097,.273);
   gem(petal,i%2?blush:rose,0,.907,.133,.417,1.081,.173);
   animate(petal,own,0,2.086,0,(m,t,p,f)=>{
    const u=progress(p,f,3,1.72);
    m.rotation.set(.281+u*(1.694+.125*cos(i*2.45)),a+.059*sin(t),0,'YXZ')
   })
  }
  const heart=group();disc(heart,gold,0,0,0,.47,.189);disc(heart,ivory,0,0,.107,.388,.075);paw(heart,0,.013,.174,.319,wine);
  animate(heart,own,0,2.083,.327,(m,t,p,f,x,y,z)=>{
   const u=progress(p,f,3,1.72);
   m.position.set(x,y+.636*u,z+1.243*u);m.rotation.x=-.133*u;m.scale.setScalar(.231+.769*u)
  })
 }
 // The hollow bell. The target ring answers the first bell's chosen destination.
 {
  const g=group(),bell=group(),target=group(),tone=group(),pulse=group();
  for(const k of both){
   post(g,k*1.821,0,3.968);
   lantern(g,k*1.827,2.485,.436,.256,mint);
   beam(g,wood,k*1.793,3.037,0,k*.847,3.889,0,.176)
  }
  cap(g,3.906,2.367,blue);box(g,wine,0,1.023,.791,3.568,.668,.512);
  for(const k of both)box(g,wood,k*1.312,.616,.794,.228,.354,.367);
  for(let i=-2;i<=2;i++)disc(g,navy,i*.661,1.032,1.063,.258,.116);
  hoop(target,gold,0,0,0,.275,.054);gem(target,lemon,0,.442,0,.087,.113,.076);
  orb(tone,mint,0,0,0,.201,.201,.095);orb(tone,white,-.061,.057,.079,.064);
  hoop(pulse,ice,0,0,0,1,.018);
  chime(bell,-1.366,.823,mint,true);
  beam(bell,amber,0,0,0,0,-.433,0,.079);
  const own=mount(4,g,5.625);
  const ping=f=>took(f,4)?f.age:f?.n===4&&f.last===1?f.moveAge:8;
  animate(bell,own,0,3.843,.007,(m,t,p,f)=>{
   const q=ping(f);m.rotation.z=.041*sin(1.6*t)+.196*sin(q*13)*(1-ease(q/.93))
  });
  animate(pulse,own,0,2.462,.986,(m,t,p,f)=>{const q=ping(f);m.visible=q<.799;m.scale.setScalar(.716+ease(q/.799)*1.046)});
  animate(target,own,0,1.032,1.161,(m,t,p,f,x,y,z,save)=>{m.position.x=x+(save.kiln.call==='home'?.661:-.661)});
  animate(tone,own,0,1.032,1.157,(m,t,p,f,x,y,z,save)=>{
   const a=f?.n===4?f.pitch:p.step>4?save.kiln.call==='home'?4:2:3;
   m.position.x=x+(a-3)*.661
  })
 }
 // The shutters reveal the old ferry, then two rings, a mooring rope and red thread.
 {
  const g=group();
  for(const k of both){
   beam(g,wood,k*2.028,.413,.617,k*1.118,2.717,.047,.232);
   beam(g,gold,k*2.028,.413,.681,k*1.118,2.717,.141,.143);
   lantern(g,k*2.038,3.83,-.379,.315,coral)
  }
  box(g,wine,0,2.524,-.14,4.319,2.841,1.126);
  box(g,amber,0,2.524,.441,4.063,2.617,.183);
  box(g,navy,0,2.524,.526,3.866,2.427,.108);
  box(g,ink,0,4.111,-.134,1.398,.445,.719);
  box(g,coral,0,4.138,.234,1.012,.216,.032);
  for(let i=0;i<12;i++){
   const h=.613+.273*sin(i*2.34);
   box(g,blue,.313*(i-5.5),2.183+h*.5,.59,.309,h,.058)
  }
  disc(g,ivory,1.217,3.207,.623,.371,.074);
  box(g,sky,0,1.746,.626,3.703,.721,.095);
  const own=mount(5,g,4.372);
  const shutter=group(),boat=group(),rings=group(),cord=group();
  for(let j=-4;j<=4;j++)box(shutter,j%2?cherry:wine,0,j*.253,0,3.733,.251,.061);
  for(let i=0;i<4;i++)disc(shutter,[ivory,slate,navy,sky][i],0,0,.079+i*.049,1.027-.181*i,.088,16);
  disc(shutter,white,-.175,.207,.293,.13);
  box(boat,wood,0,0,0,2.017,.543,.123);
  for(const k of both){
   beam(boat,wood,k*.902,-.123,0,k*1.377,.433,0,.352,.126);
   beam(boat,gold,k*.983,.271,.073,k*1.462,.532,.073,.07);
   hoop(rings,gold,k*.567,0,0,.214,.059)
  }
  box(boat,gold,0,.243,.065,2.036,.088,.083);
  box(cord,ivory,-.567,-.321,0,.081,.692,.057);
  beam(cord,cherry,.567,.019,0,.723,-.597,0,.073);
  beam(cord,cherry,.723,-.597,0,.917,-.791,0,.073);
  animate(shutter,own,0,2.526,.974,(m,t,p,f,x,y)=>{
   const u=phase(p,f,5,3)?f?.n===5&&f.notes?.length===1?ease(f.moveAge/.58):1:0;
   m.scale.y=1-.998*u;m.position.y=y+1.118*u;m.visible=u<1
  });
  for(const [j,item] of [boat,rings,cord].entries()){
   animate(item,own,0,j?2.67:2.331,.722+j*.113,(m,t,p,f)=>{m.visible=phase(p,f,5,3)>j})
  }
 }
 // Tie the reed cradle. Each row is threaded over and under alternating ribs.
 {
  const g=group();pool(g);
  for(const k of both){
   for(let i=0;i<8;i++){
    const x=k*(1.164+.981*sin(i*2.247)**2),h=3.11+.631*cos(i*5.334),z=-1.38+i*.28;
    beam(g,jade,k*1.641,.421,z,x,h,z,.067);
    orb(g,i%2?amber:wood,x,h,z,.115,.373,.123);
    gem(g,lemon,x,h+.388,z,.041,.14,.052)
   }
  }
  hoop(g,gold,0,2.233,-.427,1.432,.103);
  bloom(g,0,3.665,-.33,.313);
  for(let i=-4;i<=4;i++)beam(g,amber,i*.268,.849,.762,i*.35,2.352,1.021,.11,.144);
  box(g,wood,0,.875,.344,2.207,.272,1.186);
  orb(g,jade,0,.621,.344,1.571,.224,1.192);
  box(g,wood,0,2.333,.978,2.981,.179,.246);
  for(const k of both)box(g,wood,k*1.367,1.679,.334,.198,1.423,1.416).rotateZ(-k*.198);
  const own=mount(6,g,4.291);
  for(let j=0;j<5;j++){
   const row=group(),w=2.184+.157*j;
   box(row,gold,0,0,0,w,.211,.091);
   for(let i=-4;i<=4;i++)if((i+j)%2===0)box(row,amber,i*(w-.069)/8,0,.088,.172,.219,.117);
   animate(row,own,0,1.081+j*.258,.838+j*.052,(m,t,p,f,x,y)=>{
    const a=phase(p,f,6,5);
    m.visible=a>j;m.scale.x=.001+.999*(a===j+1&&f?.page==='weave'?ease(f.moveAge/.432):1)
   })
  }
  const pillow=group(),knot=group();
  orb(pillow,blush,0,0,0,1.416,.333,.858);
  orb(pillow,ivory,0,.092,0,1.241,.281,.777);
  for(const k of both)hoop(knot,cherry,k*.186,0,0,.187,.051);
  for(const k of both)beam(knot,coral,k*.303,-.489,0,0,0,0,.092);
  bloom(knot,0,0,.057,.171);
  animate(pillow,own,0,2.327,.24,(m,t,p,f)=>{m.visible=phase(p,f,6,5)>=3});
  animate(knot,own,0,2.407,1.165,(m,t,p,f)=>{m.visible=phase(p,f,6,5)===5;m.scale.setScalar(.213+.787*progress(p,f,6,.571))})
 }
 // Lantern bend. Each lantern shares its wick with its neighbour on the chosen bank.
 {
  const g=group();pool(g);
  for(const k of both){
   post(g,k*2.143,0,4.357,wood);lantern(g,k*2.143,4.597,0,.286,lemon);
   beam(g,amber,k*2.146,4.292,0,0,3.853,0,.091)
  }
  disc(g,ink,0,4.307,0,.683,.26);disc(g,gold,0,4.307,.151,.597,.117);
  disc(g,ivory,0,4.307,.223,.493,.053);
  for(let i=0;i<12;i++){
   const a=i*PI/6;box(g,wood,.41*sin(a),4.307+.41*cos(a),.267,.029,.073,.036).rotateZ(-a)
  }
  beam(g,navy,0,4.307,.288,-.042,4.69,.288,.042);
  beam(g,ink,0,4.307,.299,-.023,4.559,.299,.074);
  const own=mount(7,g,5.025);
  for(let j=-1;j<=1;j++){
   const x=j*1.326,r=j?.439:.623,y=j?2.761:2.397;
   pipe(g,gold,x,3.546,0,.041,1.299);
   for(const lit of [false,true]){
    const lamp=group();
    lantern(lamp,0,0,0,r,lit?(j?lemon:ivory):plum);
    bloom(lamp,0,0,r,r*.447,lit?rose:lilac);
    animate(lamp,own,x,y,0,(m,t,p,f,x,y)=>{
     const on=f?.n===7?f.lights[j+1]:p.step>7;
     m.visible=on===lit;m.position.y=y+.046*sin(t*2+j);m.rotation.z=.067*sin(t*2+j)+.113*press(f,7,j+1)
    })
   }
  }
  const shadow=group();
  box(shadow,night,0,0,0,1.836,.298,.447);
  for(const k of both)beam(shadow,night,k*.776,-.04,0,k*1.398,.345,0,.258,.412);
  animate(shadow,own,0,.908,.876,(m,t,p,f,x,y)=>{
   m.visible=f?.n===7?f.lights.every(Boolean):p.step>7;
   m.position.y=y+.053*sin(t*2);m.rotation.z=.077*sin(t*1.895)
  })
 }
 // The paired piers meet beneath a silver crescent.
 {
  const g=group();pool(g);
  for(const k of both)post(g,k*2.092,-.671,3.229,stone);
  disc(g,ink,0,2.86,-.829,1.914,.461,32);
  disc(g,gold,0,2.86,-.556,1.82,.127,32);
  disc(g,blue,0,2.86,-.439,1.73,.146,32);
  disc(g,navy,0,2.86,-.347,1.591,.091,32);
  disc(g,ice,0,2.86,-.26,1.113,.103,24);
  disc(g,navy,.383,3.105,-.191,1.038,.073,24);
  for(let j=0;j<11;j++)gem(g,j%2?lemon:mint,1.326*cos(2.691*j),2.86+1.326*sin(2.691*j),-.102,.061,.119,.055);
  const own=mount(8,g,4.814);
  for(const k of both){
   const pier=group();
   for(let i=0;i<7;i++)box(pier,i%2?wood:amber,.23*k*(i-3),0,0,.216,.231,1.611);
   for(const d of both){
    box(pier,k<0?gold:mint,0,.165,d*.756,1.61,.093,.119);
    pipe(pier,wood,k*.729,-.172,d*.751,.138,.987)
   }
   animate(pier,own,0,1.114,.901,(m,t,p,f,x)=>{m.position.x=x+k*(1.592-.787*progress(p,f,8,1.704))})
  }
  const seal=group();bloom(seal,0,0,0,.409,blush);
  animate(seal,own,0,1.237,1.712,(m,t,p,f)=>{const u=progress(p,f,8,1.704);m.visible=u>.807;m.scale.setScalar(.016+.984*ease((u-.807)/.193))})
 }
 // A timetable folded into a little ferry. Each push rocks the hull in the requested direction.
 {
  const g=group();pool(g);
  for(const k of both){
   post(g,k*2.106,-1.071,3.709,wood);lantern(g,k*2.106,3.999,-1.071,.329,k>0?blush:lemon)
  }
  const boat=group(),own=mount(9,g,4.457);
  function fold(c,a,b,d){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...a,...d,...b],3));geo.computeVertexNormals();
   mesh(boat,geo,c,0,0,0)
  }
  for(const k of both){
   const tip=[k*1.956,.871,0],base=[k*1.181,0,.547],stern=[k*1.181,0,-.547],bow=[0,.468,.706];
   fold(k>0?ivory:blush,base,bow,tip);fold(k>0?pearl:pink,stern,[0,.468,-.706],tip);
   fold(k>0?blush:coral,base,stern,tip);fold(k>0?pink:lilac,[0,0,.615],bow,base);
   fold(k>0?blush:pearl,[0,0,-.615],[0,.468,-.706],stern);
   fold(k>0?white:blush,[.071*k,2.504,0],[.071*k,.716,0],[1.411*k,.764,0]);
   fold(k>0?ice:pink,[.074*k,2.504,.014],[.513*k,.746,.014],[.074*k,.714,.014]);
   paw(boat,.407*k,1.156,.045,k>0?.227:.287,k>0?iris:wine);
   beam(boat,gold,0,.466,.72,...tip,.042)
  }
  pipe(boat,wood,0,1.517,0,.048,2.334);
  bloom(boat,0,2.646,.074,.325,pink);
  animate(boat,own,0,.819,.57,(m,t,p,f,x,y,z)=>{
   const q=progress(p,f,9,2.563),a=f?.n===9&&f.last>=0?f.last-1:0;
   m.rotation.z=.033*sin(t*2.318)-a*.249*(f?.n===9?1-ease(f.moveAge/.723):0);
   m.rotation.y=q*.403+.082*cos(t*1.82);
   m.position.set(x+.467*q,y+.073*cos(t*2.231)+.507*sin(q*PI),z-1.477*q);
   m.scale.setScalar(1-.372*q)
  })
 }
 // The roof colour follows the old ferry landing. A warm cup awaits on the bench.
 for(const [i,[x,z]] of world.inns.entries()){
  const g=group(),steam=group(),light=group();
  box(g,slate,0,.136,0,2.849,.248,2.736);
  box(g,pearl,0,.269,0,2.763,.156,2.633);
  for(const k of both){
   for(const d of both)post(g,k*1.046,d*.851,2.531,wood);
   box(g,wood,k*.643,.597,.149,.157,.517,.536);
   pipe(g,wood,k*.707,2.244,.851,.031,.371);lantern(g,k*.707,1.929,.851,.189,lemon);
   beam(g,cherry,k*1.033,1.909,.868,k*.507,2.448,.868,.119)
  }
  box(g,wood,0,.892,.148,1.902,.177,.669);
  pipe(g,rose,0,1.113,.126,.157,.279,1.124);pipe(g,ivory,0,1.248,.126,.181,.067);
  box(g,wine,0,2.437,0,2.639,.195,2.413);
  cap(g,2.562,1.432,[jade,iris,rose][i%3]);
  disc(g,navy,0,2.496,1.263,.612,.192);disc(g,gold,0,2.496,1.399,.562,.119);
  disc(g,white,0,2.496,1.48,.474,.071);
  for(const k of both)box(g,deep,0,2.496,1.536,k<0?.721:.209,k<0?.209:.721,.078);
  for(const k of both)box(light,mint,0,0,0,k<0?.644:.132,k<0?.132:.644,.057);
  const own=landmark(g,x,z-2,2.972,2.981,3.631);
  for(let j=0;j<3;j++)orb(steam,white,.067*sin(2.64*j),j*.119,0,.051+j*.017,.083,.076);
  animate(steam,own,0,1.292,.111,(m,t,p,f,x,y)=>{const u=(t*.773+i*.19)%1;m.position.x=x+.074*sin(t*4);m.position.y=y+.437*u;m.scale.setScalar(.01+.99*sin(u*PI))});
  animate(light,own,0,2.496,1.582,(m,t,p)=>{m.visible=p.halts.includes(i)})
 }
 return (t,p,cam,film)=>{for(const fn of updates)fn(t,p.roads.petal,cam,film,p)}
};
;

// petal-travel.js
// The two shores. The answer in the glass changes with the bell's destination.
// Each view uses local +Z toward the quay and +X across the water.
window.makePetalTravel=function(base,helper){
 'use strict';
 const {batch,landmark,world,dynamic,marked}=helper,T=window.THREE,{sin,cos,PI,abs,min,max}=Math;
 const tau=PI*2,side=[-1,1],inks=new Map(),shapes=new Map(),river=-.68;
 const ink=0x1b234b,indigo=0x333469,shade=0x56518a,blue=0x287cac,turq=0x1dcbb9,pool=0x0a97a1,
  pine=0x124661,jade=0x1f806e,mint=0x7bffe3,foam=0xe1fff6,silver=0xb9d8e7,white=0xfffef4,ivory=0xfff2ca,
  wood=0x572849,copper=0xa04c47,bronze=0xd47b46,gold=0xffbd4c,amber=0xff9747,yellow=0xffea82,
  berry=0x9c2f73,red=0xe8284a,pink=0xff78b3,salmon=0xf35480,blush=0xffbdcc,shell=0xffe2dc;
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),sphere=new T.IcosahedronGeometry(1),up=new T.Vector3(0,1,0);
 const ease=u=>{u=min(1,max(0,u));return u*u*(3-2*u)};
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
 }
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!inks.has(c))inks.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,inks.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),jewel=(g,c,...v)=>mesh(g,gem,c,...v),dot=(g,c,...v)=>mesh(g,sphere,c,...v);
 function drum(g,c,x,y,z,r,h,ratio=1,n=10){
  const key=ratio+'_'+n;
  if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(ratio,1,1,n));
  return mesh(g,shapes.get(key),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,d,n=16)=>drum(g,c,x,y,z,r,d,1,n).rotateX(PI/2);
 function beam(g,c,x,y,z,u,v,w,d,h=d){
  const a=new T.Vector3(u-x,v-y,w-z),m=box(g,c,(x+u)*.5,(y+v)*.5,(z+w)*.5,d,a.length(),h);
  m.quaternion.setFromUnitVectors(up,a.normalize());return m
 }
 function face(g,c,...pts){
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.computeVertexNormals();return mesh(g,geo,c,0,0,0)
 }
 function placed(m,parent,x=0,y=0,z=0){parent.add(m);m.position.set(x,y,z);return m}
 const pack=(g,...v)=>placed(batch(g),...v);
 function paw(g,x,y,z,r,c){
  dot(g,c,x,y-.206*r,z,.583*r,.503*r,.108*r);
  for(const b of side){
   dot(g,c,x+b*.64*r,y+.171*r,z,.208*r,.29*r,.095*r).rotateZ(-b*.532);
   dot(g,c,x+b*.236*r,y+.58*r,z,.206*r,.317*r,.095*r).rotateZ(-b*.123)
  }
 }
 function lotus(g,x,y,z,k,n=7){
  for(let i=0;i<n;i++){
   const a=tau*i/n,petal=jewel(g,i%2?pink:salmon,x+.42*k*sin(a),y+.182*k,z+.42*k*cos(a),.286*k,.177*k,.613*k);
   petal.rotation.set(-.39,a,0,'YXZ');
   if(i%2)continue;
   const b=a+.43;
   jewel(g,blush,x+.267*k*sin(b),y+.324*k,z+.267*k*cos(b),.268*k,.136*k,.469*k).rotation.set(-.791,b,0,'YXZ')
  }
  dot(g,yellow,x,y+.445*k,z,.267*k,.238*k,.267*k)
 }
 function lamp(g,x,y,z,k){
  drum(g,bronze,x,y,z,.186*k,1.171*k);
  drum(g,berry,x,y,z,.288*k,.931*k);
  drum(g,salmon,x,y+.251*k,z,.446*k,.42*k,.64);
  drum(g,amber,x,y-.151*k,z,.308*k,.38*k,1.451);
  dot(g,ivory,x,y+.024*k,z,.467*k,.176*k,.467*k);
  for(const s of side)drum(g,gold,x,y+.449*s*k,z,.31*k,.108*k);
  jewel(g,red,x,y-.778*k,z,.11*k,.321*k,.11*k)
 }
 // Pearls that haven't been spotted only show a small glint at a distance.
 const gleam=group(),dew=group(),items=[];
 for(const a of [0,PI*.5])jewel(gleam,a?mint:ivory,0,0,0,.064,.238,.056).rotation.z=a;
 drum(dew,jade,0,-.631,0,.412,.097);
 lotus(dew,0,-.583,0,.576);
 dot(dew,0x8396fb,0,0,0,.388);
 dot(dew,turq,0,.084,0,.367,.31,.369);
 dot(dew,mint,0,.181,0,.329,.237,.328);
 dot(dew,foam,-.091,.218,.282,.107,.076,.079);
 jewel(dew,white,.087,.486,.109,.061,.127,.052);
 const pearl=batch(dew),spark=batch(gleam);
 for(const o of world.pearls)items.push({o,pearl:placed(pearl.clone(),dynamic,o.x,.826,o.y),spark:placed(spark.clone(),dynamic,o.x,.453,o.y)});
 const note=group();
 drum(note,ink,0,.208,0,.441,.314);drum(note,bronze,0,.949,0,.121,1.64);
 box(note,wood,0,1.606,0,1.39,1.053,.229);
 for(const s of side){
  box(note,gold,0,1.607,.135*s,1.273,.945,.063);
  box(note,ivory,0,1.607,.17*s,1.138,.829,.06);
  for(let j=0;j<3;j++)box(note,copper,-.098*s,1.821-.152*j,.206*s,.673-.134*j,.058,.041);
  dot(note,salmon,.284*s,1.39,.214*s,.127,.128,.041)
 }
 lotus(note,0,2.129,0,.648);landmark(note,world.post.x,world.post.y,1.39,.56,2.65);
 const west=group(dynamic,0,0,world.roadY(4)),east=group(dynamic,261,0,world.roadY(251));
 west.rotation.y=PI/2;east.rotation.y=-PI/2;
 function quay(parent,z){
  const g=group();
  box(g,ink,0,-.404,z,5.525,.799,2.515);
  for(let j=0;j<7;j++)box(g,j%2?copper:wood,0,-.056,z+(j-3)*.347,5.46,.162,.321);
  for(const s of side){
   const x=s*2.588;
   box(g,bronze,x,.071,z,.183,.169,2.49);
   drum(g,wood,x,1.111,z-.78,.163,4.429);
   for(const y of [.07,.359,2.9,3.147])drum(g,gold,x,y,z-.78,.214,.1);
   beam(g,wood,x-s*.736,2.94,z-.781,x+s*.245,2.94,z-.781,.136);
   lamp(g,x-s*.598,2.457,z-.781,.712);
   lotus(g,x,3.192,z-.78,.563);
   for(let j=0;j<2;j++)beam(g,ivory,s*.45,.069,z+.602-j*.546,0,.069,z+.198-j*.546,.134,.068)
  }
  return pack(g,parent)
 }
 const westPier=quay(west,1.403),eastPier=quay(east,7.703);
 // The paired moons are visible above the water at both ends of the route.
 function sky(parent,opening){
  const g=group(),k=opening?-8:0,y=opening?7.66:9.35,z=-35;
  disc(g,blush,k,y,z,6.913,.23,48);disc(g,yellow,k,y,z+.161,6.642,.238,48);disc(g,white,k,y+.202,z+.326,6.396,.221,48);
  for(let j=0;j<10;j++){
   const a=2.397*j;
   disc(g,j%3?shell:ivory,k+4.61*sin(a),y+4.61*cos(a),z+.472,.569+.471*sin(j*3.5),.076)
  }
  if(!opening){
   for(let j=0;j<48;j++){
    const a=tau*j/48,b=a+tau/48,s=sin(a),c=cos(a);
    for(const r of [7.79,8.603])beam(g,r<8?white:gold,r*s,y+r*c,z,r*sin(b),y+r*cos(b),z,.116);
    box(g,gold,8.98*s,y+8.98*c,z,.133,j%6?.674:1.658,.132).rotateZ(-a);
    if(j%6===0)jewel(g,ivory,10.036*s,y+10.036*c,z,.532,.812,.183).rotateZ(-a)
   }
  }
  for(let j=0;j<22;j++){
   const x=sin(j*5.957)*33,u=7.33+6.54*cos(j*7.231+.1);
   if((k-x)**2+(y-u)**2<57)continue;
   dot(g,0xd684b0,x,u,-34,4.112,.459,.267);
   dot(g,blush,x-1.646,u-.442,-33.64,4.18,.123,.251)
  }
  for(let j=0;j<46;j++){
   const x=sin(j*73.213)*38,h=15+9.433*cos(j*8.714);
   if((k-x)**2+(y-h)**2>85)jewel(g,j%3?ivory:mint,x,h,-33.484,.09,.25,.115)
  }
  for(let i=-11;i<=11;i++){
   const x=i*3.413,z=-27+2.445*sin(i*6);
   const h=1.335+min(1,abs(x)/16)*(3.943+2.571*sin(i*1.952));
   drum(g,shade,x,(h-2)*.5,z,3.854,h+2,.077,7);
   if(abs(i)>1&&i%2){
    for(let j=0;j<3;j++){
     const a=2.645-j*.514,t=h-1.956+j*1.97;
     box(g,indigo,x,t,z+2,a,1.957,a);
     box(g,gold,x,t+.263,z+2.075,a*1.032,.568,a*1.012);
     drum(g,pine,x,t+1.242,z+2,a*1.224,1.02,.311,4)
    }
    jewel(g,yellow,x,h+4.025,z+2,.131,1.018,.151)
   }
  }
  pack(g,parent)
 }
 sky(west,true);sky(east,false);
 // Ripples and reflected light. Subtle changes of width break up the reflection.
 const ripples=[];
 function reflections(parent,n,x,z){
  const g=group();
  for(let j=0;j<n;j++){
   const f=j/n;
   box(g,j%3?0xffcad3:yellow,x+sin(j*1.332)*(1.2+f),river+.061+.018*sin(j),z+f*14,1.188+.869*cos(j*4.742),.032,.214)
  }
  ripples.push(pack(g,parent))
 }
 reflections(west,20,-3.6,-13);reflections(east,25,0,-15);
 function cherry(g,x,y,z,s,k){
  beam(g,wood,x,y,z,x+s*.41*k,y+2.851*k,z,.423*k);
  beam(g,wood,x+s*.221*k,y+1.423*k,z,x-s*1.689*k,y+3.131*k,z,.28*k);
  for(let j=-2;j<=2;j++){
   const a=x+j*1.145*k,h=y+(3.765-.31*abs(j)+.431*sin(j*3.62))*k;
   beam(g,wood,x+s*.197*k,y+1.77*k,z,a,h,z,.166*k);
   for(let i=0;i<3;i++)dot(g,[berry,salmon,blush][i],a-.2*i*k,h+.431*i*k,z+.537*cos(j*2.48)*k,(1.86-.249*i)*k,(1.204-.211*i)*k,(1.671-.224*i)*k)
  }
 }
 const arch=group(),pane=group(),fault=group(),track=group(),smallPaw=group(),petals=[];
 const pz=-3.65;
 for(const s of side){
  const x=s*2.155;
  drum(arch,indigo,s*6.736,-1.42,-5.991,4.491,3.62,.857);
  drum(arch,jade,s*6.736,.381,-5.991,3.914,.226,.958);
  cherry(arch,s*5.482,.487,-5.121,s,s<0?.844:1.07);
  drum(arch,wood,x,1.453,pz,.22,5.122);
  for(const y of [.09,.521,3.422,3.846])drum(arch,bronze,x,y,pz,.337,.159);
  jewel(arch,yellow,x,4.316,pz,.196,.518,.197);
  beam(arch,gold,x,.232,pz,x*.561,.958,pz,.126);
  for(let j=0;j<3;j++)lotus(arch,s*(2.768+j*1.488),river+.052,pz+1.872*cos(j*3.26),.745+.261*sin(j))
 }
 box(arch,wood,0,3.808,pz,5.429,.275,.632);box(arch,gold,0,3.965,pz,5.536,.066,.653);
 box(arch,pine,0,4.102,pz,5.618,.178,.868);
 for(const s of side)beam(arch,turq,2.84*s,4.127,pz,3.476*s,4.527,pz,.165,.788);
 box(arch,wood,0,.253,pz,4.732,.354,.527);
 for(const y of [.441,3.628])box(arch,gold,0,y,pz,4.035,.093,.368);
 box(pane,blue,0,1.962,pz,4.086,3.226,.167);
 box(pane,pool,0,1.37,pz+.107,4.045,1.839,.069);
 for(const s of side){
  box(pane,wood,s*1.23,1.977,pz+.163,.133,3.182,.113);
  box(pane,bronze,s*1.23,1.977,pz+.238,.066,3.182,.066);
  for(let j=0;j<2;j++)beam(pane,mint,s*1.545-.147,1.819+j*.454,pz+.242,s*1.545+.241,2.551+j*.454,pz+.242,.086,.057)
 }
 box(pane,wood,0,3.022,pz+.196,4.224,.133,.155);
 for(let j=-3;j<=3;j++){
  const h=2.909+.313*cos(j*3.723);
  box(fault,abs(j)%2?shade:indigo,j*.594,.43+h/2,pz,.631,h,.379);
  if(j===3)continue;
  const x=(j+.5)*.594,y=1.13+.336*sin(j*3.1);
  beam(fault,salmon,x,.445,pz+.238,x+.213,y,pz+.238,.091);
  beam(fault,amber,x+.213,y,pz+.246,x-.128,1.878,pz+.246,.072);
  if(!j||j===-1)continue;
  beam(fault,amber,x-.128,1.878,pz+.246,x,2.598,pz+.246,.053)
 }
 paw(track,0,0,0,.99,ivory);paw(smallPaw,0,0,0,.506,mint);
 pack(arch,west);
 const glass=pack(pane,west),slate=pack(fault,west),
  answer=pack(track,west,-.211,1.924,pz+.347),echo=pack(smallPaw,west,.918,1.061,pz+.364);
 for(let j=0;j<15;j++)petals.push(jewel(west,j%3?blush:mint,0,0,0,.074,.151,.092));
 // Flooded steps, turquoise eaves and the gilt astrolabe beyond the eastern pier.
 const spring=group(),water=[];
 function roof(x,y,z,r){
  box(spring,bronze,x,y,z,r*1.92,.24,r*1.44);
  for(let j=0;j<3;j++){
   const k=1-j*.193;
   box(spring,[pine,pool,jade][j],x,y+.13+j*.278,z,r*k*2,.336,r*k*1.553);
   box(spring,j%2?gold:mint,x,y+.269+j*.284,z,r*k*2.039,.074,r*k*1.578)
  }
  for(const s of side){
   beam(spring,pine,x+r*s*.961,y+.218,z,x+r*s*1.166,y+.68,z,.31,r*1.514);
   beam(spring,gold,x+r*s*.963,y+.331,z+r*.766,x+r*s*1.186,y+.778,z+r*.766,.091)
  }
  jewel(spring,gold,x,y+1.197,z,.279,.674,.277)
 }
 for(const b of side){
  const x=b*7.213,z=-16.26;
  box(spring,indigo,x,.279,z,8.11,3.743,6.718);
  box(spring,silver,x,2.165,z,8.387,.346,6.896);
  for(let j=0;j<3;j++){
   const h=2.22+j*2.592,u=x+b*1.073;
   box(spring,wood,u,h+1.009,z,3.542,2.613,3.126);
   box(spring,amber,u,h+1.147,z+1.617,2.81,1.524,.173);
   for(let l=-2;l<=2;l++)box(spring,l%2?ink:bronze,u+l*.749,h+1.21,z+1.773,.144,2.536,.194);
   box(spring,gold,u,h+1.431,z+1.832,3.801,.09,.154);
   roof(u,h+2.258,z,2.934-j*.241);
   for(const s of side)lamp(spring,u+s*2,h+1.674,z+1.719,.731)
  }
  const a=b*4.869;
  for(let i=-2;i<=2;i++){
   const u=a+i*.586;
   box(spring,i%2?mint:turq,u,.811,z+3.558,.615,3.25,.344);
   dot(spring,foam,u,river+.069,z+3.908,.872,.34,.66);
   water.push(jewel(east,foam,u,1,z+3.777,.084,.53,.109))
  }
  for(let j=0;j<3;j++){
   const u=b*(8.244+j*5.849),v=-5.995-j*3.881;
   drum(spring,shade,u,-.761,v,3.133,1.986,.81,8);drum(spring,jade,u,.189,v,2.621,.25,.87);
   cherry(spring,u,.279,v,b,.942+.313*j);
   for(let i=0;i<4;i++)lotus(spring,u-2.344*b,river+.02,v-1.215+i,1-.33*cos(i*3.421))
  }
  for(let j=0;j<4;j++){
   const u=b*(3.213+j*.802),v=-12.056+j*4.354;
   drum(spring,indigo,u,.387,v,.208,2.489);
   for(const h of [-.468,.161,.947,1.592])drum(spring,gold,u,h,v,.284,.123);
   lamp(spring,u,2.012,v,.763);lotus(spring,u,2.362,v,.391)
  }
  box(spring,copper,b*2.196,3.744,-16.446,.43,6.124,.671);
  box(spring,gold,b*2.196,3.469,-16.031,.09,5.541,.258)
 }
 for(let j=0;j<8;j++){
  box(spring,j%2?silver:shade,0,river+.084+j*.244,-14.927-.382*j,6.883,.287,.494);
  box(spring,gold,0,river+.215+j*.244,-14.865-.382*j,1.063,.09,.418)
 }
 roof(0,6.749,-16.446,3.626);
 disc(spring,bronze,0,4.141,-16.199,1.662,.455,26);
 disc(spring,ivory,0,4.141,-15.899,1.505,.203,26);
 for(let j=0;j<12;j++){
  const a=tau*j/12;
  box(spring,wood,1.237*sin(a),4.141+1.237*cos(a),-15.728,.118,.308,.149).rotateZ(-a)
 }
 beam(spring,ink,0,4.141,-15.586,-.136,5.316,-15.586,.104);
 beam(spring,ink,0,4.141,-15.587,-.443,4.889,-15.587,.158);
 dot(spring,red,0,4.141,-15.459,.166);
 pack(spring,east);
 // The folded ferry has a ridge, a double paper hull and a red-thread seam.
 const ferry=group(east),paper=group(),flag=group(),wake=[],flowers=[],glints=[],halo=group(),lily=group();
 for(const b of side){
  const x=b*2.098,u=b*1.369;
  for(const s of side){
   const z=.622*s;
   face(paper,b===s?mint:foam,0,2.031,0,b*1.343,.679,0,0,.969,z);
   face(paper,b===s?blush:shell,0,.826,z,u,0,.329*s,x,1.158,0);
   face(paper,b===s?salmon:ivory,0,.826,z,0,0,.369*s,u,0,.329*s);
   beam(paper,b===s?ivory:gold,0,.826,z,x,1.158,0,.063);
   beam(paper,b===s?red:salmon,0,.824,z,u,.006,.329*s,.049);
   beam(paper,berry,x,1.145,0,u,.019,.329*s,.037)
  }
  beam(paper,gold,0,2.037,0,u,.676,0,.049);
  beam(paper,copper,u,0,-.336,u,0,.336,.044);
  for(let i=0;i<4;i++){
   const v=i*.259+.207;
   jewel(paper,i%2?gold:salmon,v*b,.312,.563-v*.147,.067,.126,.033)
  }
 }
 pack(paper,ferry);
 box(flag,bronze,0,.377,0,.064,.94,.066);
 face(flag,red,.014,.822,0,1.146,.697,0,.014,.033,0);
 face(flag,red,.014,.033,0,1.146,.697,0,1.16,.064,0);
 paw(flag,.51,.402,.034,.344,ivory);dot(flag,yellow,0,.9,0,.107);
 const pennant=pack(flag,ferry,0,1.969,0);
 for(let i=0;i<32;i++){
  const a=tau*i/32;
  dot(halo,i%4?mint:pink,2.567*sin(a),2.126*cos(a),0,i%4?.085:.117)
 }
 const ring=pack(halo,ferry,0,1.32,-.61);
 lotus(lily,0,0,0,.725);
 const bloom=batch(lily);
 for(let j=0;j<20;j++){
  flowers.push(placed(bloom.clone(),east));
  glints.push(jewel(east,j%3?white:gold,0,0,0,.054,.224,.084))
 }
 for(let j=0;j<8;j++)wake.push(box(east,j%2?foam:mint,0,0,0,.571,.028,.097));
 return (t,p,cam,film)=>{
  const gate=nextGate(13),here=film?.page==='arrival',launch=film?.page==='gate',secret=film?.page==='secret';
  const {x,z}=cam.position,home=film?.home??p.kiln.call==='home',way=p.roads.petal;
  for(const item of items){
   const {o,pearl,spark}=item,d=distance(o,player);
   const show=!film?.shot&&d>0&&d<29&&o.x<gate&&!way.found.includes(o.n),known=show&&(d<=4||marked(o));
   pearl.visible=known;spark.visible=show&&!known;
   if(!show)continue;
   const m=known?pearl:spark;
   m.position.y=(known?.798:.459)+.068*sin(2.89*t+o.n);
   m.quaternion.copy(cam.quaternion);
   if(known)m.rotateY(.224*sin(1.71*t+o.n));else m.scale.setScalar(.924+.223*sin(t*4.24+o.n))
  }
  // The glass pane belongs to the arrival shot. Keep the quay open for walkers.
  west.visible=here||!film?.shot&&abs(x)<42&&abs(z-west.position.z)<43;
  if(west.visible)for(const child of west.children)child.visible=child===westPier||here;
  east.visible=secret||launch||!film?.shot&&x>206&&x<259&&abs(z-east.position.z)<45;
  if(here){
   glass.visible=home;slate.visible=!home;
   const a=here?film.age:6;
   answer.scale.setScalar(.001+.99*ease((a-.342)/.714)+.064*sin(8*a)*ease(a/.417)*(1-ease(a/3.289)));
   echo.scale.setScalar(.001+ease((a-1.991)/.691));
   for(let j=0;j<petals.length;j++){
    const m=petals[j],f=(.184*t+j*.274)%1;
    m.position.set(sin(j*6.747)*3.972+.713*sin(j+f*tau),4.56-f*5.19,pz+.711+sin(j*2.418)*.931);
    m.rotation.z=t+j
   }
  }
  for(const m of ripples)m.scale.x=1+.053*sin(2.34*t);
  if(!east.visible)return;
  const a=launch?film.age:0,f=launch?ease((a-.236)/4.586):0,s=home?-1:1;
  const bend=u=>s*(1.223*cos(PI*u)-1.141*sin(tau*u)-.263*u);
  eastPier.visible=!secret&&!launch;
  ferry.visible=launch||secret||way.step===10||way.found.length===32;
  ferry.position.set(launch?bend(f):.116*sin(t*1.447),river+.071+.061*sin(t*2.15),launch?.107-13.416*f:3);
  const steering=1.36*ease(f*4)*(1-ease((f-.762)/.238));
  ferry.rotation.set(.044*sin(t*2.11),secret?.429:launch?steering*s-.232*s:-.244,.027*sin(t*2.604),'YXZ');
  pennant.visible=secret||way.found.length===32;
  pennant.scale.x=secret?.001+ease(film.age/1.086):1;
  pennant.rotation.y=.27*sin(3.941*t);
  ring.visible=secret;ring.rotation.z=t*.246;
  for(let j=0;j<water.length;j++)water[j].position.y=2.396-3.284*((t*.841+j*.276)%1);
  for(let j=0;j<flowers.length;j++){
   const m=flowers[j],spark=glints[j],u=(j>>1)/9,b=j%2?1:-1;
   const q=launch?ease((f+.226-u)*4.6):1;
   m.visible=q>.001;spark.visible=m.visible;
   if(!m.visible)continue;
   const v=launch?bend(u):0;
   m.position.set(v+b*(2.006+.207*sin(j+t)),river+.082+.034*cos(t+j*3.12),2.461-16.36*u+.417*sin(j*.731));
   m.scale.setScalar((.864+.126*sin(j*3.456))*q);
   m.rotation.y=t*.37+j;
   const h=(.753*t+j*.491)%1;
   spark.position.set(m.position.x+.191*sin(j+t),river+.527+h*1.259,m.position.z);
   spark.scale.set(.095,.213,.086).multiplyScalar(q*sin(PI*h))
  }
  for(let j=0;j<wake.length;j++){
   const m=wake[j],k=(t*.912+.239*(j>>1))%1,b=j%2?1:-1;
   m.visible=ferry.visible;
   m.position.set(ferry.position.x+b*(.51+k*1.372),river+.063,ferry.position.z+.465+k*1.596);
   m.rotation.y=-.474*b;m.scale.x=.992-.816*k
  }
 }
};
;

// petal-tracks.js
// The same flower opens over the exit from Emberdeep, above each checkpoint
// and under the Seeker during a pavilion ride.
(function(){
 'use strict';
 function make({batch,dynamic,world,landmark,look},town){
  const T=window.THREE,{PI,sin,cos,abs}=Math;
  const ink=0x292047,plum=0x772964,jade=0x0c6669,mint=0x64f9dc,pink=0xff6aa8,cream=0xffe4d4,gold=0xffb945,white=0xfffffb;
  const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),orb=new T.IcosahedronGeometry(1),
   tube=new T.CylinderGeometry(1,1,1,12),mats=new Map(),group=()=>new T.Group();
  function put(g,geo,c,x,y,z,w=1,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
  }
  function flower(g,x,y,z,r){
   for(let j=0;j<7;j++){
    const a=j*PI*2/7;
    put(g,orb,j%2?pink:cream,x+r*.496*sin(a),y+r*.496*cos(a),z,.221*r,.489*r,.135*r).rotation.z=-a
   }
   put(g,orb,gold,x,y,z,.337*r,.337*r,.228*r)
  }
  function arch(g,w){
   for(const k of [-1,1]){
    const x=w*k;
    put(g,cube,ink,x,1.62,0,.192,3.24,.23);
    for(const h of [.18,.46,2.66,3.08])put(g,cube,gold,x,h,0,.28,.115,.3);
    put(g,cube,jade,x,.18,0,.431,.342,.45);
    put(g,cube,gold,x+k*.34,2.771,0,.041,.687,.041);
    put(g,orb,pink,x+k*.34,2.481,0,.202,.289,.206);
    put(g,cube,cream,x+k*.34,2.479,0,.37,.072,.343);
    put(g,cube,plum,x+k*.34,2.104,0,.072,.231,.065);
    put(g,cube,ink,x*.77,3.15,0,w*.48+1.49,.14,.44).rotation.z=k*.122
   }
   put(g,cube,plum,0,2.81,0,2*w+.33,.117,.213);
   put(g,cube,ink,0,3.07,0,2*w+.1,.168,.44);
   put(g,cube,gold,0,3.16,0,1.534*w,.063,.453);
   flower(g,0,3.138,.206,.585);flower(g,0,3.138,-.206,.585)
  }
  if(town){
   const g=group();arch(g,1.94);
   const arc=landmark(g,85,45,3.98,.55,3.76);
   return (t,p)=>{arc.visible=arc.visible&&p.kiln.done}
  }
  const wild=[],barriers=[],mount=group(),flight=group();
  for(const {x,y:z} of petalTracks){
   const bed=group(),icon=group();
   for(let i=0;i<6;i++){
    const a=i*PI/3;
    const m=put(bed,gem,i%2?pink:cream,.361*sin(a),.189,.361*cos(a),.197,.312,.14);
    m.rotation.set(1.1,a,0,'YXZ')
   }
   put(bed,tube,jade,0,.091,0,.438,.128);
   put(bed,orb,gold,0,.21,0,.249,.134,.249);
   for(const [r,c,h] of [[.454,gold,.081],[.396,ink,.103]])put(icon,tube,c,0,0,0,r,h).rotation.x=PI*.5;
   put(icon,orb,cream,0,-.098,.081,.194,.144,.078);
   for(let j=-1;j<=1;j++)put(icon,orb,cream,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
   const pot=batch(bed),mark=batch(icon);
   dynamic.add(pot,mark);pot.position.set(x,0,z);mark.position.set(x,1.2,z);
   wild.push({pot,mark,x,z})
  }
  for(let i=0;i<9;i++){
   const x=22+26*i,z=world.roadY(x),g=group(),rope=group(),light=group();
   arch(g,2.43);g.rotation.y=-PI/2;
   const archway=landmark(g,x,z,.52,5.85,3.8);
   put(rope,cube,plum,0,.673,0,.106,.106,4.85);
   for(let j=-3;j<=3;j++)put(rope,gem,j%2?gold:pink,0,.511,j*.675,.103,.226,.157);
   for(const k of [-1,1])put(light,orb,mint,0,2.275,k*2.43,.18,.262,.186);
   const block=batch(rope),done=batch(light);dynamic.add(block,done);
   for(const item of [block,done])item.position.set(x,0,z);
   barriers.push({x,z,block,done,archway})
  }
  // Lift the outer petals around the rider, with the ribbon trailing behind.
  put(mount,tube,plum,0,.071,0,.813,.149);
  put(mount,tube,gold,0,.157,0,.729,.053);
  for(let i=0;i<12;i++){
   const a=i*PI/6,r=i%2?1.03:.768;
   const petal=put(mount,orb,i%2?pink:cream,r*sin(a),i%2?.182:.293,r*cos(a),.396,.12,.778);
   petal.rotation.set(i%2?-.283:-.452,a,0,'YXZ')
  }
  flight.add(batch(mount));dynamic.add(flight);
  const trail=Array.from({length:30},(_,n)=>put(flight,gem,n%3?pink:mint,0,0,0,.062,.162,.052));
  let seeker,skin;
  return (t,p,cam,film)=>{
   const gate=nextGate(13),ride=film?.ride;
   const local=(x,z)=>!film?.shot&&abs(x-cam.position.x)<36&&abs(z-cam.position.z)<36;
   wild.forEach(({pot,mark,x,z},i)=>{
    pot.visible=mark.visible=x<gate&&local(x,z);
    if(!mark.visible)return;
    // Let the Seeker pass in front of the wild marker at a junction.
    const near=Math.min(1,Math.hypot(x-player.x,z-player.y)*.5);
    mark.scale.setScalar(.5+.5*near);
    mark.position.y=.39+.821*near+.084*sin(i+t*3.06);
    mark.quaternion.copy(cam.quaternion)
   });
   for(const {x,z,block,done,archway} of barriers){
    archway.visible=archway.visible&&!film?.shot;
    block.visible=local(x,z)&&x>=gate;done.visible=local(x,z)&&x<gate
   }
   flight.visible=!!ride;
   if(!ride)return;
   if(!seeker||skin!==look()){
    if(seeker)flight.remove(seeker);
    skin=look();seeker=window.GenPeople.makeHero(skin);seeker.scale.multiplyScalar(.957);
    seeker.position.set(0,.192,0);flight.add(seeker)
   }
   seeker.userData.animate?.(t,0,t*4);
   flight.position.set(ride.x,ride.y,ride.z);flight.rotation.set(.072*sin(ride.k*PI*2),-ride.yaw,.087*sin(t*3.4),'YXZ');
   trail.forEach((m,j)=>{
    const k=(j*.2517+t*.939)%1;
    m.position.set((j%2?1:-1)*(.606+.72*k+.334*sin(j+k)),.1-.629*k+.341*sin(j-k*7),1+4.8*k);
    m.rotation.set(j+5*k,j*2,k*9);m.scale.set(.081,.19,.062).multiplyScalar(sin(k*PI))
   })
  }
 }
 window.makePetalGate=(base,h)=>make(h,true);
 window.makePetalTracks=(base,h)=>make(h,false)
})();
;

// spring-town.js
// The Wellspring · the six districts, their causeways and the last ferry.
window.makeSpringTown=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,blocked}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.009,water=-.65;
 let seed=146139;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 // Store each static triangle once with one packed colour. Build lighting
 // normals and per-vertex colours only for patches near the camera.
 function tile(x,z){
  const id=floor(x/12)+64*floor(z/12);
  if(!pieces.has(id))pieces.set(id,{blocks:[],length:0,offset:null,
    lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]});
  return pieces.get(id)
 }
 const blockSize=1920;
 function tri(m,c,p,q,r){
  if(m.blocks){
   let n=m.length%blockSize;
   if(!n)m.blocks.push(new Float32Array(blockSize));
   const a=m.blocks[m.blocks.length-1];
   a[n++]=c;
   for(const v of [p,q,r]){
    for(let i=0;i<3;i++){
     const f=v[i]+(m.offset?m.offset[i]:0);
     a[n++]=f;m.lo[i]=min(m.lo[i],f);m.hi[i]=max(m.hi[i],f)
    }
   }
   m.length+=10;return
  }
  if(!paint.has(c))paint.set(c,new T.Color(c).toArray());
  const rgb=paint.get(c);
  m.v.push(...p,...q,...r);m.c.push(...rgb,...rgb,...rgb)
 }
 function quad(m,c,p,q,r,s){tri(m,c,p,q,r);tri(m,c,p,r,s)}
 function shape(sheets,basic=false){
  const geometry=new T.BufferGeometry();
  for(const [attr,key] of [['position','v'],['color','c']]){
   const a=new Float32Array(sheets.reduce((n,s)=>n+s[key].length,0));
   let offset=0;
   for(const s of sheets){a.set(s[key],offset);offset+=s[key].length;s[key].length=0}
   geometry.setAttribute(attr,new T.BufferAttribute(a,3))
  }
  if(!basic)geometry.computeVertexNormals();
  return new T.Mesh(geometry,basic?lit:mat)
 }
 function disk(m,c,x,y,z,w,d,n=8){
  const edge=i=>[x+sin(i*tau/n)*w,y,z+cos(i*tau/n)*d];
  for(let i=1;i<n-1;i++)tri(m,c,edge(0),edge(i),edge(i+1))
 }
 function mound(m,c,x,y,z,w,h,d,n=6,slant=0){
  const point=i=>[x+w*sin(i*tau/n),y,z+d*cos(i*tau/n)];
  const top=[x+slant,y+h,z];
  for(let i=0;i<n;i++)tri(m,c,point(i),point(i+1),top)
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  disk(m,c,x,y+h,z,r,r,n)
 }
 function girder(m,a,b,r,c,top=c,h=r){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=hypot(x,z),d=hypot(x,y,z);
  const s=l<1e-6?1:x/l,u=l<1e-6?0:z/l,w=h*y/d,v=h*l/d;
  const corner=(p,i,j)=>[p[0]+u*i*r-s*w*j,p[1]+v*j,p[2]-s*i*r-u*w*j];
  for(const i of both){
   quad(m,c,corner(a,i,-1),corner(b,i,-1),corner(b,i,1),corner(a,i,1));
   quad(m,i===1?top:c,corner(a,-1,i),corner(b,-1,i),corner(b,1,i),corner(a,1,i))
  }
  for(const p of [a,b])quad(m,c,corner(p,1,1),corner(p,-1,1),corner(p,-1,-1),corner(p,1,-1))
 }
 const night=0x191942,ink=0x30204b,berry=0x8e3461,brick=0xb64056,bark=0x693552,oak=0xa05246,
  tea=0xe28d4f,gold=0xffba4b,hot=0xffee8f,cream=0xfff4df,blush=0xffa5c1,pearl=0xffe1e7,
  mint=0x73efcd,foam=0xb9ffef,jade=0x19aa98,blue=0x275787,slate=0x545580,
  ice=0x9ee4fc,stone=0xbabfe2,ivory=0xf0e4ec,velvet=0x625a93;
 const safe=(x,z,r)=>{
  for(let a=floor(x-r);a<=x+r;a++)for(let b=floor(z-r);b<=z+r;b++)
   if(!blocked.has(a+','+b)&&hypot(a-x,b-z)<r)return false;
  return true
 };

 const ground=new Uint8Array(W*H),levels=(x,z)=>ground[x+W*z]||0;
 function island(a,b,u,v,d){
  for(let x=a;x<=u;x++){
   const cut=max(0,d-min(x-a,u-x));
   for(let z=b+cut;z<=v-cut;z++)ground[x+z*W]=1
  }
 }
 function track(a,b,u,v){
  for(let x=a;x<=u;x++)for(let z=b;z<=v;z++)if(levels(x,z))ground[x+z*W]=2
 }
 function bridge(a,b,len,vertical=false,moon=false){
  for(let j=0;j<len;j++)for(let k=0;k<3;k++)ground[a+(vertical?k:j)+(b+(vertical?j:k))*W]=vertical?(moon?5:3):(moon?6:4)
 }
  island(23,16,45,22,2);
  island(24,28,44,38,3);
  island(4,25,16,35,3);island(52,25,64,35,3);
  island(4,41,16,48,2);island(52,40,64,48,2);
  island(23,43,45,52,3);
  track(27,19,41,21);track(27,20,29,36);track(39,20,41,36);track(24,34,44,36);track(33,33,35,51);
  track(7,31,15,33);track(53,31,64,33);
  track(9,29,11,45);track(57,29,59,45);
  track(7,44,16,46);track(23,45,45,47);track(52,44,61,46);
  track(25,46,27,49);
  bridge(27,22,7,true,true);bridge(39,22,7,true,true);
  bridge(15,31,11);bridge(43,31,11);
  bridge(9,35,7,true);bridge(57,35,6,true);
  bridge(15,44,10);bridge(44,44,10);bridge(33,38,6,true);
   island(3,56,17,70,3);island(22,59,46,74,4);island(50,56,65,71,3);
   island(3,78,22,97,4);island(46,78,65,97,4);island(27,82,41,99,5);
   island(3,104,16,117,3);island(21,109,47,126,4);island(52,104,65,117,3);
   island(5,126,20,141,3);island(48,125,64,141,3);
   island(6,149,17,155,2);island(52,149,62,155,2);island(23,144,45,155,3);
   for(let args of [
    [9,56,11,70],[57,56,59,71],[33,59,35,74],[11,65,58,67],[28,64,30,68],
    [6,66,8,88],[60,66,62,88],[12,85,14,97],[54,85,56,97],[33,82,35,98],[6,87,62,89],[7,88,9,93],[59,88,61,93],
    [12,104,14,117],[54,104,56,117],[9,113,59,115],[33,113,35,124],[24,115,26,120],
    [9,126,11,141],[57,125,59,141],[10,132,16,134],[52,132,58,134],
    [11,151,57,153],[33,144,35,152]
   ])track(...args);
   for(let args of [
    [9,48,9,true],[33,52,9,true],[57,48,9,true],[17,65,6],[46,65,5],
    [6,70,10,true],[33,74,9,true],[60,71,9,true],[22,87,6],[41,87,6],
    [12,97,8,true],[54,97,8,true],[28,97,13,true,true],[38,97,13,true,true],
    [16,113,6],[47,113,6],[9,117,10,true,true],[57,117,9,true,true],
    [9,141,9,true],[57,141,9,true],[17,151,7],[45,151,8]
   ])bridge(...args);
   // Dog-leg boardwalks between the quay and the outlying lighthouse gardens.
   for(let i of [17,48]){
    bridge(i,121,14,true,true);
    bridge(i===17?17:43,121,8,false,true);
    bridge(i===17?12:48,132,i===17?8:9,false,true)
   }
 // Tree canopies are shared geometry, so even the dense far bank needs
 // only a few meshes in memory. Hide any bough between camera and subject.
 const trees=[],orchard=[],bloom=[
  [0x942e61,0xe65e8c,0xff8ebb,0xffc4d2,0xffede3],
  [0xa43958,0xe96267,0xff8d77,0xffb590,0xffe1b6],
  [0x5d3c89,0x935ac0,0xc385e9,0xf1b9ff,0xffe9ff]
 ];
 function bouquet(m,p,x,y,z,w,h,d,phase){
  const n=6;
  const v=(j,r,u)=>[x+r*w*sin(j*tau/n+phase),y+u*h,z+r*d*cos(j*tau/n+phase)];
  const top=[x-.147*w,y+h,z-.095*d],bottom=[x+.135*w,y-.608*h,z];
  for(let j=0;j<n;j++){
   const a=v(j,1,-.092),b=v(j+1,1,-.092),c=v(j+1,.73,.54),e=v(j,.73,.54);
   tri(m,p[random()>.8?1:0],a,b,bottom);
   quad(m,p[sin(j*tau/n+phase)>.15?1:2],a,b,c,e);
   tri(m,p[sin(j*tau/n+phase)>.15?2:3],e,c,top)
  }
 }
 for(let i=0;i<6;i++){
  const m=sheet(),p=bloom[i%3],a=(i%2?.38:-.38),slant=i*1.67;
  girder(m,[0,-.23,0],[a,1.29,.073],.212,ink,bark);
  girder(m,[a,1.16,.073],[-a*.61,2.71,-.07],.148,bark,berry);
  for(let j=0;j<5;j++){
   const angle=j*tau/5+slant,v=cos(angle),u=sin(angle),r=1.21+.57*random();
   const h=2.44+.53*random(),tip=[u*r,h,v*r];
   girder(m,[a,.94+j*.146,.07],[u*r*.74,h-.72,v*r*.74],.123,bark,berry);
   girder(m,[u*r*.74,h-.72,v*r*.74],tip,.081,ink,bark);
   bouquet(m,p,...tip,1.13,.937,1.06,slant+j);
   for(let k=0;k<4;k++){
    const q=angle+(k-1.5)*.31,dx=sin(q),dz=cos(q),hang=.5+random()*1.04;
    for(let f=0;f<3;f++){
     const x=u*r+dx*(.918+.064*f),z=v*r+dz*(.894+.054*f),y=h+.004-f*hang*.33;
     const s=.207-f*.033;
     tri(m,p[f+1],[x-s*dz,y,z+s*dx],[x+s*dz,y,z-s*dx],[x+.055*dx,y-hang*.477,z+.046*dz])
    }
   }
  }
  bouquet(m,p,-.41,3.16,.19,1.55,1.21,1.21,slant);
  bouquet(m,p,.38,3.45,-.28,1.11,1.29,1.31,slant+2.4);
  for(let j=0;j<24;j++){
   const angle=j*2.39996,r=.67+1.36*random(),x=r*sin(angle),z=r*cos(angle),y=4.77-r*.68+.18*random();
   tri(m,p[4],[x-.17,y,z+.159],[x+.19,y,z+.114],[x+.08,y+.159,z-.106])
  }
  orchard.push(shape([m]))
 }
 function plant(x,z,s){
  const m=tile(x,z),index=(x<25&&random()>.5?1:x>42&&random()>.45?2:0)+(random()>.5?3:0);
  const obj=orchard[index].clone();
  obj.position.set(x,0,z);obj.scale.setScalar(s);obj.rotation.y=random()*tau;
  dynamic.add(obj);trees.push({obj,x,z,s});
  disk(m,0x35b8b3,x,water+.033,z,1.827*s,1.68*s,7);
  rod(m,0x36456d,x,-.768,z,1.526*s,.60,s,7);
  rod(m,0x368f7c,x,-.21,z,1.128*s,.224,.937*s,7);
  disk(m,0x3fa27d,x,.017,z,.946*s,.946*s,7);
  const tint=bloom[index%3][1];
  for(let j=0;j<7;j++){
   const angle=j*tau/7,R=s*(.78+random()*.44),d=.25*s;
   mound(m,j%3?slate:0x4cb989,x+sin(angle)*R,-.397,z+cos(angle)*R,d,.492+random()*.14,d,4);
   const k=1.43+j*.162,c=j%2===1?tint:0x3c598e;
   disk(m,c,x+.497*cos(angle)*s,water+.037,z+k*s,(.4+.563*random())*s,.083*s,4);
   disk(m,c,x+.497*sin(angle)*s,water+.037,z-k*s,(.4+.532*random())*s,.063*s,4)
  }
 }
 const updates=[],falls=[],red=0xed344a,tomato=0xff6b4c,shadow=0x211f48,copper=0xc5784a,fern=0x24867b;
 const quadXZ=(m,c,x,y,z,w,d)=>quad(m,c,[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d]);
 const box=(m,c,x,y,z,w,h,d,top=c)=>girder(m,[x-w*.5,y,z],[x+w*.5,y,z],d*.5,c,top,h*.5);
 function jewel(m,c,x,y,z,w,h,d=w,n=5){
  mound(m,c,x,y,z,w,h,d,n);mound(m,c,x,y,z,w,-h,d,n)
 }
 function lantern(m,x,y,z,s=1,c=hot){
  rod(m,ink,x,y-.49*s,z,.22*s,.98*s,.22*s,6);
  rod(m,c,x,y-.37*s,z,.31*s,.73*s,.31*s,7);
  rod(m,gold,x,y-.43*s,z,.273*s,.06*s,.273*s,6);
  rod(m,gold,x,y+.36*s,z,.273*s,.06*s,.273*s,6);
  jewel(m,red,x,y-.55*s,z,.085*s,.21*s)
 }
 function lamp(m,x,z,s=1){
  rod(m,ink,x,-.15,z,.28*s,1.19*s,.16*s,6);
  rod(m,stone,x,.12,z,.236*s,.61*s,.164*s,6);
  lantern(m,x,1.38*s,z,.87*s);
  mound(m,blue,x,1.72*s,z,.5*s,.31*s,.5*s,6);
  jewel(m,gold,x,2.081*s,z,.124*s,.185*s)
 }
 function lily(m,x,z,s,bud){
  disk(m,0x237392,x,water+.014,z,.5*s,.453*s,7);
  disk(m,choice([fern,jade,0x39c88f]),x,water+.023,z,.423*s,.415*s,7);
  if(!bud)return;
  for(let i=0;i<6;i++){
   const a=i*tau/6;
   tri(m,i%2?blush:pearl,[x-.12,water+.028,z],[x+.12,water+.028,z],[x+.36*sin(a),water+.245,z+.35*cos(a)])
  }
  jewel(m,gold,x,water+.12,z,.108,.137)
 }
 function dial(m,x,z,w,y=.044,cu=gold,ci=ice){
  for(let j=0;j<32;j++){
   const V=(i,r)=>[x+r*w*sin(i*PI/16),y,z+r*w*cos(i*PI/16)];
   quad(m,j%4===1?hot:cu,V(j,1),V(j+1,1),V(j+1,.951),V(j,.951));
   if(j%2===0)tri(m,j%4===0?ci:cu,V(j-.6,.92),V(j+.6,.92),V(j,j%4?.728:.367))
  }
  disk(m,cu,x,y,z,.251*w,.251*w,8);disk(m,ci,x,y+.002,z,.166*w,.166*w,8)
 }
 // Faceted blue water under the entire level, lightening into jade at the banks.
 for(let x=-42;x<W+42;x+=2)for(let z=-30;z<H+42;z+=2){
  const m=tile(x,z);
  const lake=[0x233776,0x224786,0x205598,0x2164a5,0x2274a9,0x2083ae,0x2094b9,0x229fc0];
  const i=min(6,max(0,floor(3.5+1.17*sin(z*.16)+1.16*cos(x*.18-z*.092)+.8*random())));
  tri(m,lake[i],[x,water,z],[x,water,z+2],[x+2,water,z+2]);
  tri(m,lake[i+1],[x,water,z],[x+2,water,z+2],[x+2,water,z]);
  if(x<0||x>W||z<12||z>H||levels(x,z))continue;
  if(random()<.38)disk(m,0x329ecb,x,water+.015,z,random()+.3,.089,4);
  if(random()<.215)for(let k=0;k<4;k++)lily(m,x+.64*sin(k*1.93),z+.77*cos(k*1.93),.53+.52*random(),k===1)
 }
 const waterline=[0x139aac,0x2ab8b9,0x42c8c1,0x86e9db];
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const n=levels(x,z);if(!n)continue;
  const m=tile(x,z),walk=n>2,path=n===2,vertical=n%2,moon=n>=5;
  const paving=path?[0xe8d3bd,0xf0dac2,0xf7e2c5,0xedd5c1]:z<53?[0xa7b6cb,0x95adc7,0x9cb2ca]:
   z<77?[0xbaa9b6,0xc1b1bb,0xcbadb9]:z<103?(x<34?[0x87bfc1,0x92c8bf,0x80bcc2]:[0x94b7a2,0x9fc4a5,0xabc1ac]):
   z<128?[0xafabb4,0xb2b1bd,0xc1b7b5]:[0xb99d9f,0xc7a29e,0xd1a69c];
  quadXZ(m,walk?shadow:path?0xb7958f:0x64748f,x,0,z,.5,.5);
  if(walk){
   const woods=moon?[0x338eb2,0x4b9bb5,0x3984a8]:[0xb77457,0xcc8763,0xd7946c];
   for(const s of both){
    quadXZ(m,choice(woods),x+(vertical?0:s*.25),Y,z+(vertical?s*.25:0),vertical?.5:.231,vertical?.231:.5)
   }
  }else{
   quadXZ(m,choice(paving),x,Y,z,.49,.49);
   if(random()<.051)disk(m,path?cream:stone,x,.015,z,.249,.146,4)
  }
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const adj=levels(x+u,z+v),cx=x+u*.5,cz=z+v*.5;
   const edge=(h,r,dx=0)=>[cx+r*v+dx*u,h,cz-r*u+dx*v];
   if(path&&adj===1)quad(m,copper,edge(.02,.5,-.015),edge(.02,-.5,-.015),edge(.02,-.5,-.085),edge(.02,.5,-.085));
   if(adj)continue;
   quad(m,walk?bark:blue,edge(0,.5),edge(0,-.5),edge(water,-.5),edge(water,.5));
   quad(m,walk?tea:slate,edge(0,.5),edge(0,-.5),edge(-.22,-.5),edge(-.22,.5));
   quad(m,walk?gold:stone,edge(.021,.5),edge(.021,-.5),edge(.021,-.5,-.123),edge(.021,.5,-.123));
   disk(m,choice(waterline),cx,water+.024,cz,.991,.89,7);
   disk(m,foam,cx,water+.029,cz,.71,.283,7);
   if(walk){
    girder(m,edge(.435,-.5),edge(.435,.5),.049,moon?gold:brick,gold);
    if((x*v+z*u)%2===0){
     rod(m,ink,cx,water,cz,.136,1.265,.101,5);jewel(m,moon?mint:gold,cx,.682,cz,.139,.174)
    }
   }else if(random()<.179){
    const [a,,b]=edge(0,0,.21);
    for(let k=0;k<4;k++){
     const d=.075+.16*random(),an=k*1.6;
     mound(m,k%2?fern:jade,a+.236*sin(an),-.175,b+.236*cos(an),d,.45+random()*.31,d,4,d*sin(an))
    }
    if(random()<.6)jewel(m,choice([blush,cream,red]),a,.332,b,.154,.192)
   }
  }
 }
 for(const [x,z,s] of [[34,47,3.32],[34,35,1.62],[34,66,2.53],[34,88,2.43],[34,121,2.83],[34,151,2.41]])dial(tile(x,z),x,z,s);
 for(const [x,z,s] of [[24,16,1.1],[44,16,1.17],[6,27,1],[14,26,.76],[62,27,1],[55,26,.74],[24,30,.72],[44,30,.72],[5,43,.91],[63,44,1.1],[44,51,.7],[21,40,1.2],[2,55,1.3],[67,56,1.3],[5,57,.79],[15,59,.78],[24,61,.66],[43,60,.82],[61,57,.84],[8,68,.53],[44,72,.57],[52,69,.63],[3,81,.61],[21,79,.56],[32,84,.59],[47,79,.58],[65,80,.58],[5,104,.55],[63,105,.61],[22,112,.73],[46,112,.69],[13,127,.85],[56,126,.74],[9,149,.73],[60,149,.72],[25,147,.67],[44,147,.74]])plant(x,z,s);
 for(const [x,z] of [[26,20],[42,20],[30,20],[38,20],[13,30],[54,30],[25,33],[43,33],[31,37],[37,37],[4,33],[5,46],[14,43],[54,46],[61,46],[30,50],[38,50],[30,45],[38,45],[23,49],[39,51],[4,68],[14,61],[23,67],[37,64],[43,71],[61,65],[30,74],[38,74],[5,90],[20,90],[48,90],[63,90],[31,86],[37,86],[32,98],[36,98],[6,114],[62,114],[26,112],[42,112],[31,123],[37,123],[10,135],[59,133],[8,152],[60,152],[29,148],[39,148]])lamp(tile(x,z),x,z,.85);
 // Cascades and wooded banks frame the six islands without adding obstructions.
 for(let n=-5;n<52;n++){
  const row=n<=18;
  for(const side of both){
   const x=row?34+side*(n+5)*2.2:34+side*(40+3*sin(n)),z=row?7+sin(n*1.22)*2:8+(n-18)*4.45;
   if(!row&&side===1&&abs(z-32)<8.2)continue;
   const m=row&&abs(x-34)>16?tile(x,z):sheet(),h=4.36+random()*6.92;
   rod(m,0x35446f,x,-1,z,4.22,h,2.9,7);
   rod(m,0x257677,x,h-1,z,2.94,.49,2.793,7);
   mound(m,0x404575,x,h-.53,z,2.31,2+random()*7,2.12,6,.61);
   for(let j=-1;j<2;j++)mound(m,0x286273,x+j*1.63,h-.65,z+1.51,.85,1.7+random()*2,.85,5);
   if(!row){
    const cliff=shape([m]);cliff.geometry.translate(-x,0,-z);
    landmark(cliff,x,z,8.3,8.3,h+7);
    if(n%2===0)plant(x-side*3,z,1.34)
   }
  }
 }
 for(const [x,z] of [[1,16],[8,16],[15,15],[48,15],[52,16],[64,16],[-2,65],[70,65],[20,76],[48,76],[23,104],[45,104],[-2,118],[70,118],[1,142],[68,142],[24,165],[44,165]]){
  const m=sheet();
  rod(m,slate,x,water,z-2.5,3,6.81,2.59,7);
  rod(m,fern,x,6.13,z-2.5,2.81,.241,2.76,7);
  for(let j=-6;j<=6;j++){
   const a=x+j*.229,b=z+.1*random();
   quad(m,choice([ice,mint,0x49bace,0x77e1e6]),[a,6.4,b],[a+.239,6.4,b],[a+.339,water,b+1],[a-.1,water,b+1]);
   mound(m,foam,a,water,b+1,.4,.29+.316*random(),.5,6);
   disk(m,ice,a,water+.032,b+1,.69,.82,7)
  }
  const rock=shape([m]);rock.geometry.translate(-x,0,2.5-z);
  const obj=landmark(rock,x,z-2.5,5.91,5.98,6.4);
  falls.push({x,z,obj})
 }
 // House geometry is batched into one object apiece so that the game can
 // cut away any roof standing between the camera and the player.
 function build(m,x,z,w,d,h){
  return landmark(shape([m]),x,z,w,d,h)
 }
 function moving(parent,m,x,y,z,basic=true){
  const obj=shape([m],basic);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 function ring(m,c,x,y,z,r,w,n=28,a=0,b=tau){
  const pos=(i,s)=>[x+s*cos(a+(b-a)*i/n),y+s*sin(a+(b-a)*i/n),z];
  for(let i=0;i<n;i++)quad(m,c,pos(i,r),pos(i+1,r),pos(i+1,max(.001,r-w)),pos(i,max(.001,r-w)))
 }
 function pillar(m,x,z,h,r=.33,col=cream){
  rod(m,ink,x,0,z,r*1.32,h,r*1.28,8);
  rod(m,col,x,.371,z,r*1.46,h-.739,r*1.423,8);
  for(const i of [.293,.511,h-.521,h-.291])rod(m,gold,x,i,z,r*1.59,.116,r*1.59,8);
  box(m,ice,x,h*.49,z+r*1.43,r*.34,h*.38,.031)
 }
 function windowPane(m,x,y,z,w,h,c=hot){
  box(m,shadow,x,y,z,w+.183,h+.19,.17);
  box(m,c,x,y,z+.09,w,h,.04);
  box(m,copper,x,y,z+.122,.08,h,.05);
  box(m,copper,x,y+.14*h,z+.122,w,.071,.05);
  for(const s of both)box(m,gold,x,y+s*h*.545,z+.105,w+.235,.102,.122)
 }
 // Swept tiled hip roofs have a raised ridge, upturned corner tips and
 // bright gold rails. One continuous skirt keeps them legible from behind.
 function roof(m,x,y,z,w,d,h,c=blue,edge=gold){
  const at=(s,u,i,j)=>[x+(j===0?1:j===1?.764:.523)*w*.5*u,y+h*(j===0?.219*u**4:j===1?.293+.096*u**4:1),z+s*d*.5*(j===0?1:j===1?.682:.043)];
  const N=max(6,round(w*1.62));
  for(const s of both){
   for(let i=0;i<N;i++){
    const a=2*i/N-1,b=2*(i+1)/N-1,p=j=>at(s,a,i,j),q=j=>at(s,b,i,j);
    quad(m,c,p(0),q(0),q(1),p(1));quad(m,c,p(1),q(1),q(2),p(2));
    girder(m,p(0),q(0),.085,edge,hot);
    if(i%2===0)for(let k=0;k<2;k++)girder(m,p(k),p(k+1),.044,shadow,copper)
   }
   for(const k of [0,1]){
    const q=(j,i)=>at(j,s,0,i);
    quad(m,c,q(-1,k),q(1,k),q(1,k+1),q(-1,k+1));
    if(!k)girder(m,q(-1,0),q(1,0),.085,edge);
    for(const j of both)girder(m,q(j,k),q(j,k+1),.067,edge)
   }
   jewel(m,edge,x+s*.299*w,y+h+.129,z,.131,.341)
  }
  box(m,ink,x,y-.089,z,w*.901,.18,d*.9);
  box(m,edge,x,y+h,z,w*.624,.135,.179,hot)
 }
 function platform(m,w,d,c=slate){
  box(m,shadow,0,-.103,0,w,.757,d,stone);
  box(m,c,0,.282,0,w-.24,.215,d-.21,ivory);
  box(m,gold,0,.176,d*.5,w-.14,.081,.062);
  for(let i=0;i<3;i++)box(m,i===2?cream:stone,0,.051+i*.092,d*.5+.24-.18*i,min(2.36,w*.53)-.18*i,.11,.301)
 }
 function pennant(m,x,y,z,s,c=red){
  const at=(i,j)=>[x+i*.36*s,y-.134*i+.138*sin(i*1.25)+j*.38,z+.21*sin(i*1.3)];
  for(let i=0;i<6;i++)quad(m,c,at(i,-1),at(i+1,-1),at(i+1,1),at(i,1))
 }
 const cap=n=>min(1,max(n,0)),ease=n=>cap(n)**2*(3-2*cap(n));
 function emblem(parent,x,y,z,on,col=mint,r=.33){
  const m=sheet();jewel(m,col,0,0,0,r*.576,r,r*.54,6);
  ring(m,hot,0,0,0,r*1.27,r*.111,16);
  const ob=moving(parent,m,x,y,z);
  updates.push((t,p,f)=>{
   ob.visible=!!on(p,f);
   if(ob.visible){ob.position.y=y+.109*sin(2.877*t+x);ob.rotation.y=.49*sin(2*t+x)}
  })
 }
 // A beat from each letter plays in the town itself. All pieces are tied
 // to the card age, so closing or replaying it cannot leave a prop behind.
 function memory(parent,i,m,x,y,z,delay,duration,play){
  const item=moving(parent,m,x,y,z);
  item.visible=false;
  updates.push((t,p,f)=>{
   item.visible=f?.kind==='letterCard'&&f.page==='entry'&&f.n===i&&f.age>=delay;
   if(item.visible)play(item,ease((f.age-delay)/duration),f.age)
  })
 }
 function ribbon(m,points,c){
  for(let j=1;j<points.length;j++)girder(m,points[j-1],points[j],.051,c)
 }
 const stops=[[29,61.5,9,4,6.1],[13,81,11,5,6.72],[55,81,11,5,6.81],[34,111,9,3,6.774],[34,140.5,15,5,6.934]];
 function stop(m,i){
  const [x,z,w,d,h]=stops[i],p=build(m,x,z,w,d,h);
  emblem(p,x,h+.089,z+.41,progress=>(progress.kiln?.call==='home'?[0,1,2,3,4]:[0,2,1,3,4]).indexOf(i)<progress.origin.letters,hot,.412);
  return p
 }
 for(const [i,[x,l]] of [[41,46],[55,60],[8,93],[60,93],[25,120],[40,151]].entries()){
  const m=sheet(),z=l-2;
  platform(m,4.593,2.637);
  box(m,bark,0,1.32,0,3.692,2.22,2.07);
  box(m,tea,0,1.393,1.051,1.139,1.99,.102);
  box(m,shadow,0,1.326,1.122,.05,1.905,.053);
  for(const s of both){
   windowPane(m,s*.963,1.423,1.039,.536,1.209,mint);
   pillar(m,s*1.579,1.051,2.47,.157);
   lantern(m,s*2.173,1.782,.92,.673,blush)
  }
  roof(m,0,2.48,0,4.934,3.36,1.012,0x963756);
  ring(m,gold,0,2.761,1.87,.827,.83);
  ring(m,red,0,2.761,1.89,.721,.73);
  box(m,cream,0,2.761,1.923,1.045,.286,.064);
  box(m,cream,0,2.761,1.923,.286,1.045,.064);
  const own=build(m,x,z,4.86,3.012,4.1);
  emblem(own,x,3.94,z,p=>p.origin.landings.includes(i),mint,.279)
 }
 // Moonstone return marker, with its two curved ivory ribs.
 {
  const m=sheet();platform(m,4.549,3.753);
  for(const side of both){
   const p=j=>[side*(.96+.672*sin(j*.427)),.472+j*.416,.661];
   for(let j=0;j<8;j++)girder(m,p(j),p(j+1),.213,cream,gold);
   jewel(m,mint,...p(8),.216,.442)
  }
  ring(m,blue,0,2.27,.577,1.366,1.368);
  ring(m,gold,0,2.27,.601,1.299,.081);
  ring(m,mint,0,2.27,.626,1.059,.091);
  jewel(m,gold,0,4.029,.723,.252,.512);
  const own=build(m,26,45.5,4.532,3.96,4.493);
  emblem(own,26,2.23,46.43,()=>true,mint,.661)
 }
 // Post office. The three brass buttons light in the direction of the call.
 {
  const m=sheet();platform(m,8.667,3.831);
  box(m,brick,0,1.887,-.321,7.721,3.271,2.893);
  for(const s of both){
   for(const k of [1.63,3.71])pillar(m,s*k,1.312,3.701,.197);
   windowPane(m,s*2.68,1.964,1.183,1.144,1.901);
   lantern(m,s*4.061,2.589,1.642,.846);
   box(m,bark,s*1.156,1.71,1.353,.627,2.71,.41);
   box(m,gold,s*1.156,2.461,1.59,.651,.067,.058)
  }
  roof(m,0,3.579,-.24,9.111,4.41,1.691,red);
  box(m,red,0,1.336,1.647,1.81,2.023,.387);
  box(m,gold,0,1.901,1.861,1.55,.369,.14);
  box(m,ink,0,1.901,1.949,1.377,.191,.092);
  box(m,copper,0,3.78,2.126,3.21,2.033,.192);
  box(m,cream,0,3.78,2.233,3.004,1.838,.058);
  for(const s of both){
   for(const j of both)girder(m,[0,3.627,2.282],[s*1.475,3.78+j*.89,2.282],.058,j>0?tea:blush)
  }
  ring(m,brick,0,3.625,2.362,.343,.345);ring(m,red,0,3.655,2.388,.272,.274);
  jewel(m,hot,0,3.662,2.397,.107,.181,.032);
  for(const x of [-.55,0,.55])ring(m,shadow,x,1.083,1.862,.194,.195,12);
  const own=stop(m,0);
  const thread=sheet(),line=[];
  for(let j=0;j<=24;j++)line.push([j*.133,-.082*j+.392*sin(.425*j),.077*sin(.7*j)]);
  ribbon(thread,line,red);
  jewel(thread,hot,...line[24],.143,.206);
  memory(own,0,thread,29,3.625,64.012,.12,1.97,(o,k)=>{
   o.scale.set(max(.001,k),max(.001,k),1)
  });
  for(let i=0;i<3;i++){
   const k=sheet();ring(k,mint,0,0,0,.157,.163,12);
   const dot=moving(own,k,29+(i-1)*.55,1.083,63.389);
   updates.push((t,p,f)=>dot.visible=p.origin.letters>0||(f?.kind==='letterCard'&&f.notes?.includes(i)))
  }
 }
 // Glassworks. Ribbed blown-glass vaults above the red furnace.
 {
  const m=sheet();platform(m,10.982,4.898);
  for(let j=-1;j<=1;j++){
   const x=j*3.37,y=j?2.517:3.113,r=j?1.428:1.896;
   rod(m,blue,x,.32,0,r+.216,y-.31,r+.096,12);
   rod(m,gold,x,y-.19,0,r+.219,.248,r+.208,12);
   const p=(u,v)=>[x+r*sin(u*PI/6)*cos(v*PI/12),y+(j?2.134:2.81)*sin(v*PI/12),r*cos(u*PI/6)*cos(v*PI/12)];
   for(let b=0;b<6;b++)for(let k=0;k<12;k++){
    quad(m,choice([0x3dd5cc,0x68e7e7,0x38afcf,0x82f6e7]),p(k,b),p(k+1,b),p(k+1,b+1),p(k,b+1));
    if(k%2===0)girder(m,p(k,b),p(k,b+1),.047,gold);
    if(b===2)girder(m,p(k,b),p(k+1,b),.032,cream)
   }
   jewel(m,gold,...p(0,6),.179,.45);
   for(const s of both){
    pillar(m,x+s*(j?1.23:1.566),1.38,y,.151);
    windowPane(m,x+s*(j?.48:.76),y*.557+.121,j?1.521:1.993,j?.741:.899,y*.49,j?tomato:ice)
   }
  }
  ring(m,shadow,0,2.327,2.343,1.144,1.147);
  ring(m,gold,0,2.327,2.352,1.159,.081);
  const own=stop(m,1),k=sheet();
  for(let j=0;j<3;j++){
   const a=j*tau/3;
   girder(k,[.232*sin(a),.232*cos(a),0],[.985*sin(a),.985*cos(a),0],.06,[ice,hot,blush][j])
  }
  jewel(k,mint,0,0,.134,.448,.593,.345,6);
  for(let j=-1;j<=1;j++){
   const m=sheet();
   girder(m,[0,0,0],[-j*3.37,j?-2.341:-3.673,2.411],.056,[blush,hot,mint][j+1]);
   memory(own,1,m,13+j*3.37,j?4.668:6,81.137,.114+.228*(j+1),.829,(o,k)=>o.scale.setScalar(max(.001,k)))
  }
  const crystal=moving(own,k,13,2.327,83.439);
  updates.push((t,p)=>crystal.rotation.z=t*(p.origin.letters>=3?.584:.191))
 }
 // Eleven tuned pipes above the thirty-one ivory keys of Reed Choir.
 {
  const m=sheet();platform(m,10.92,4.858);
  box(m,fern,0,.941,0,10.429,1.343,3.986);
  box(m,gold,0,1.593,0,10.672,.144,4.019);
  for(let j=-5;j<=5;j++){
   const h=[6.424,5.709,4.914,4.26,4.592,5.239][abs(j)],x=j*.919,z=-1+.055*j*j;
   rod(m,j%2===0?0x65b876:0x9dcb65,x,1.49,z,.374,h-1.49,.363,9);
   for(const y of [2.421,3.661,h-.26])rod(m,gold,x,y,z,.408,.171,.41,9);
   disk(m,ink,x,h+.024,z,.293,.293,9);
   box(m,ink,x,h-.598,z+.363,.375,.28,.062)
  }
  for(let j=0;j<31;j++){
   const x=(j-15)*.319;
   box(m,cream,x,.953,2.087,.292,1.052,.155);
   if(![2,6].includes(j%7)&&j!==30)box(m,shadow,x+.16,1.183,2.162,.156,.661,.118)
  }
  ring(m,gold,0,3.57,1.31,1.543,1.554);ring(m,fern,0,3.57,1.337,1.422,1.426);
  girder(m,[-.338,4.265,1.442],[.801,4.578,1.442],.125,hot);
  for(const s of both){
   box(m,hot,.225+s*.566,3.695+s*.156,1.433,.144,1.234,.145);
   ring(m,hot,s*.566,3.042+s*.156,1.525,.304,.31,16)
  }
  const own=stop(m,2);
  for(let j=0;j<3;j++){
   const note=sheet();
   ring(note,hot,0,0,0,.182,.187,8);
   box(note,hot,.142,.295,0,.081,.635,.07);
   tri(note,hot,[.142,.611,0],[.484,.39,0],[.142,.391,0]);
   memory(own,2,note,55,4.31,83.216,.24+j*.41,1.71,(o,k)=>{
    o.position.x=55+[-1,1,-1][j]*k*(j===2?4.23:3);
    o.position.y=4.31+k*(j===2?1.255:1.818)+.593*sin(PI*k);
    o.scale.setScalar(max(.001,k*2.01))
   })
  }
  for(let j=0;j<4;j++){
   const k=sheet();jewel(k,j%2?hot:mint,0,0,0,.118,.219);
   const mote=moving(own,k,55+(j%2?1:-1)*(2+(j>>1)*1.86),5,81);
   updates.push(t=>{const f=(t*.687+j*.321)%1;mote.position.y=4.798+1.51*f;mote.scale.setScalar(sin(f*PI))})
  }
 }
 // Old Quay. There is still one minute to go on the great station clock.
 {
  const m=sheet();platform(m,9,2.93,blue);
  box(m,fern,0,1.89,-.241,7.869,3.079,1.881);
  for(const s of both){
   for(const j of [2.541,3.923])pillar(m,s*j,.889,3.767,.192,stone);
   windowPane(m,s*3.274,1.883,.744,.935,1.511,ice);
   roof(m,s*3.227,3.747,-.14,2.877,3.141,1.421,fern);
   lantern(m,s*4.28,2.48,1.047,.89,gold);
   for(let j=0;j<6;j++){
    const x=s*(2.009+j*.411),h=random()*1.34;
    for(let k=0;k<4;k++)mound(m,k%2?jade:fern,x+.134*sin(k),3.758-k*h*.25,1.491,.226,-.373,.178)
   }
  }
  rod(m,blue,0,.22,0,2.072,4.511,2.038,12);
  roof(m,0,4.76,0,5.1,3.215,1.173,0x377a89);
  for(const [z,c,r] of [[2.11,ink,2.382],[2.13,gold,2.265],[2.151,copper,2.104],[2.17,cream,2.006]])ring(m,c,0,3.092,z,r,r,36);
  for(let j=0;j<60;j++){
   const p=r=>[r*sin(tau*j/60),3.092+r*cos(tau*j/60),2.207];
   girder(m,p(j%5===0?1.523:1.743),p(1.884),j%5===0?.057:.015,ink)
  }
  girder(m,[0,3.091,2.254],[0,4.293,2.254],.084,ink);
  girder(m,[0,3.091,2.319],[-.172,4.746,2.319],.051,red);
  ring(m,gold,0,3.092,2.371,.162,.164,16);
  pennant(m,-1.469,1.354,2.228,-1);
  jewel(m,red,-1.49,1.354,2.248,.28,.397);
  const own=stop(m,3),thread=sheet();
  ribbon(thread,[[0,0,0],[.451,.293,.057],[.799,.734,.058],[1.198,.632,.049],[1.414,.432,.103],[1.449,0,.064],[1.783,-.126,.065],[1.976,.113,.039]],red);
  jewel(thread,hot,1.976,.113,.039,.138,.16);
  memory(own,3,thread,32.51,1.354,113.49,.15,1.819,(o,k)=>o.scale.set(max(.001,k),max(.001,k),1))
 }
 // Waiting Ferry. Broadside to the pier, red-lacquered hull and a single
 // empty seat under the awning. The ferry floats independently of the dock.
 {
  const m=sheet();
  const hull=(i,j)=>[i*1.059*(1+.051*j),-.681+.789*j+.97*(i/6)**6,(2.347+.203*j)*(1-.645*(i/6)**4)];
  for(let i=-6;i<6;i++)for(const s of both){
   const p=(k,j)=>{const q=hull(k,j);q[2]*=s;return q};
   for(let j=0;j<2;j++){
    quad(m,j?red:brick,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1));
    girder(m,p(i,j+1),p(i+1,j+1),.081,j?gold:cream)
   }
   const a=p(i,2),b=p(i+1,2);
   quad(m,oak,a,b,[b[0],b[1],0],[a[0],a[1],0]);
   if(abs(i)>1){
    const above=q=>[q[0],q[1]+.552,q[2]];
    girder(m,a,above(a),.069,ink);
    girder(m,above(a),above(b),.056,copper,gold)
   }
  }
  for(const s of both){
   for(let j=0;j<2;j++){
    const a=hull(6,j),b=hull(6,j+1);
    quad(m,red,[s*a[0],a[1],a[2]],[s*a[0],a[1],-a[2]],[s*b[0],b[1],-b[2]],[s*b[0],b[1],b[2]])
   }
   box(m,shadow,s*5.99,2.454,0,.113,3.192,.137);
   jewel(m,gold,s*5.99,4.128,0,.172,.359);
   lantern(m,s*5.99,3.382,.357,.912);
   for(const j of [1,2,3])lantern(m,s*j*1.412,3.229-.57*sin(j*.87),1.947,.587,j===2?blush:hot)
  }
  box(m,bark,0,2.063,-.474,8.322,2.182,2.737);
  for(let i=-2;i<=2;i++)windowPane(m,i*1.524,2.218,.914,1.314,1.429,i===0?0xffb958:hot);
  for(const s of both)for(const i of [2.207,4.103])pillar(m,i*s,1.397,3.65,.139,brick);
  roof(m,0,3.409,-.164,10.529,4.477,1.408,red);
  roof(m,0,4.636,-.164,6.188,2.701,.793,brick);
  box(m,shadow,-2.922,4.88,0,.096,3.778,.112);
  pennant(m,-2.921,6.509,0,1);
  box(m,ink,0,1.383,1.856,1.843,.185,.814,tea);
  box(m,tea,0,1.706,1.476,1.707,.541,.128);
  for(const s of both)box(m,copper,s*.726,1.081,1.937,.127,.588,.126);
  box(m,red,.463,1.771,1.636,.388,.699,.241);
  box(m,red,.463,1.483,2.079,.388,.077,.832);
  box(m,red,.463,1.271,2.471,.388,.502,.081);
  const own=stop(m,4);
  for(let i=-1;i<=1;i++){
   const light=sheet();lantern(light,0,0,0,1.091,[hot,blush,mint][1+i]);
   memory(own,4,light,34,2,143.655,.688+.449*i,1.899,(o,k)=>{
    o.position.x=34+3.416*i*k;o.position.y=1.713+k*(i?3.323:4.217);
    o.scale.setScalar(max(.001,k))
   })
  }
  updates.push(t=>own.position.y=.046*sin(1.788*t));
  for(const x of [27,41]){
   const m=tile(x,143);
   rod(m,bark,x,water,143,.211,1.93,.202,8);
   for(const y of [.153,.264,1.09])rod(m,gold,x,y,143,.246,.087,.237,8)
  }
 }
 // Mirror housings. The polished face reveals a sun, a crescent and a
 // lotus respectively, each with its own orbit of twelve minute marks.
 const mirrors=[[10,26,'west',hot],[58,26,'east',mint],[34,30,'north',blush]];
 for(const [x,z,key,c] of mirrors){
  const m=sheet();platform(m,6.45,4.791);
  for(const s of both){
   for(const j of both)pillar(m,s*2.016,j*1.331,4.415,.337);
   girder(m,[s*1.96,3.959,1.412],[s*3.081,3.813,1.514],.081,red);
   rod(m,gold,s*3.069,2.597,1.525,.032,1.178);
   jewel(m,c,s*3.069,2.521,1.525,.186,.441);
   lantern(m,s*2.003,3.529,1.948,.531,hot)
  }
  roof(m,0,4.34,0,6.871,4.863,1.257,key==='north'?velvet:blue);
  ring(m,copper,0,2.577,1.342,1.842,1.851);
  ring(m,ink,0,2.577,1.353,1.74,1.744);
  ring(m,blue,0,2.577,1.386,1.293,1.31);
  ring(m,gold,0,2.577,1.401,1.336,.058);
  for(let i=0;i<12;i++)jewel(m,cream,1.519*sin(i*PI/6),2.577+1.519*cos(i*PI/6),1.442,.073,.123);
  if(key==='west'){
   ring(m,c,0,2.577,1.469,.612,.615);
   for(let i=0;i<8;i++)jewel(m,c,.877*sin(i*PI/4),2.577+.877*cos(i*PI/4),1.471,.106,.169)
  }else if(key==='east'){
   ring(m,c,0,2.577,1.469,.933,.939);
   ring(m,blue,.339,2.881,1.487,.872,.877);
   jewel(m,hot,.45,2.934,1.503,.168,.328)
  }else{
   for(let i=-2;i<=2;i++)jewel(m,i%2?pearl:blush,i*.357,2.66-.136*abs(i),1.56-.02*abs(i),.241,.82-.153*abs(i),.132);
   ring(m,hot,0,2.221,1.727,.271,.278)
  }
  const own=build(m,x,z,6.249,4.911,6.113);
  const act=sheet();
  ring(act,c,0,0,0,1.816,.111);
  for(let i=0;i<12;i++)jewel(act,c,1.531*sin(i*PI/6),1.531*cos(i*PI/6),0,.097,.174);
  const glow=moving(own,act,x,2.577,z+1.887);
  updates.push((t,p)=>{glow.visible=p.origin.lit.includes(key);glow.rotation.z=t*.417});
  emblem(own,x,5.88,z,p=>p.origin.lit.includes(key),c,.398)
 }
 // Source Hall. The portcullis retracts, revealing a luminous opening.
 const bridgeAge=(p,f)=>f?.kind==='moonBridge'?f.age:p.origin.bridge?12:-1;
 {
  const m=sheet();
  // Two plinths frame the level three-tile walk under the gate.
  for(const k of both){
   box(m,slate,k*4.12,.065,0,3.806,.425,4.756);
   box(m,gold,k*4.12,.323,0,3.842,.092,4.811)
  }
  for(const s of both){
   box(m,slate,s*4.212,2.84,-.33,2.95,5.47,3.451);
   for(const j of [3.313,5.394])pillar(m,s*j,1.536,5.503,.31);
   ring(m,blue,s*4.367,3.059,1.597,.969,.98);
   jewel(m,mint,s*4.367,3.069,1.791,.513,.878);
   roof(m,s*4.328,5.463,-.171,4.248,4.231,1.402,blue);
   lantern(m,s*5.968,4.399,1.906,1.051);
   pillar(m,2.646*s,1.782,6.878,.36);
   pillar(m,2.646*s,-1.712,6.878,.36)
  }

  ring(m,gold,0,3.922,1.876,2.651,.411,24,0,PI);
  ring(m,stone,0,3.922,1.917,2.571,.193,24,0,PI);
  roof(m,0,6.563,0,8.932,5.636,1.679,velvet);
  roof(m,0,8.07,0,5.355,3.893,1.075,blue);
  jewel(m,mint,0,9.395,0,.351,.635);
  const own=build(m,34,16,12.443,4.89,9.92);
  const grille=sheet(),portal=sheet();
  box(grille,shadow,0,3.476,-2.944,5.516,6.431,1.164);
  for(let i=-3;i<=3;i++){
   const y=5.978-.18*i*i;
   rod(grille,gold,i*.655,1.265+.331*abs(i),0,.054,y-1.265-.331*abs(i));
   jewel(grille,hot,i*.655,1.265+.331*abs(i),0,.139,.366)
  }
  ring(grille,blue,0,3.016,.122,1.221,1.222);
  ring(grille,gold,0,3.016,.188,1.197,.085);
  jewel(grille,mint,0,3.016,.304,.531,.889);
  for(let j=0;j<3;j++){
   const c=[jade,mint,cream][j],r=2.204-.411*j;
   box(portal,c,0,1.92,j*.061,2*r,3.82,.04);
   ring(portal,c,0,3.812,j*.061,r,r,20,0,PI)
  }
  const gate=moving(own,grille,34,0,17.811,false),open=moving(own,portal,34,0,16.128);
  updates.push((t,p,f)=>{
   const a=ease((bridgeAge(p,f)-2.35)/1.23);
   gate.visible=a<1;gate.scale.y=max(.001,1-a);gate.position.y=6*a;
   open.visible=a>.13&&!p.origin.bridge;open.scale.x=(.971+.029*sin(2*t))*a
  })
 }
 // The three shrine colours meet in the channel, then ripple north along
 // both walkable crossings. Leaving the cutscene settles to the saved state.
 for(const [i,[x,z,key,c]] of mirrors.entries()){
  const m=sheet();
  jewel(m,c,0,0,0,.496,.793);
  ring(m,c,0,0,0,.731,.08);
  const mote=moving(dynamic,m,34,0,22);
  updates.push((t,p,f)=>{
   const a=bridgeAge(p,f);
   mote.visible=a>0&&a<3.223;
   if(!mote.visible)return;
   const u=ease(a/1.831),r=(1-u)*6.51+.63*sin(PI*cap((a-1.831)/1.34)),v=ease((a-1.81)/1.412);
   mote.position.set(34+sin(i*tau/3+u*4.41)*r,3.681+sin(u*PI)*2.54+v*.34,23+cos(i*tau/3+u*4.41)*r*.42-v*5);
   mote.scale.setScalar(.69+.412*sin(PI*u)-.683*v)
  })
 }
 for(let j=0;j<7;j++){
  const m=sheet();
  for(const s of both){
   for(const k of both)quadXZ(m,mint,s*6+k*1.164,0,0,.107,.486);
   quadXZ(m,ice,s*6,0,0,1.057,.391);
   disk(m,hot,s*6,.011,0,.501,.373,4)
  }
  const q=moving(dynamic,m,34,.047,28-j);
  updates.push((t,p,f)=>{
   const u=ease((bridgeAge(p,f)-1.155-j*.197)/.528);
   q.visible=u>0;q.position.y=.041+.652*sin(PI*u);q.scale.z=.002+.998*u
  })
 }
 // Letter Basin market, moored skiffs and planters. These follow the
 // blocked footprints from the original town, including the dog-leg piers.
 for(const [i,[x,z]] of [[15,64],[39,62],[54,64],[30,93],[38,96],[14,151],[55,151]].entries()){
  const m=sheet(),cloth=i===1||i===3||i===6?jade:red;
  box(m,bark,0,.467,.281,4.43,.927,1.221,tea);
  box(m,gold,0,.761,.928,4.4,.096,.034);
  for(const s of both){
   box(m,copper,s*2.091,1.284,0,.139,2.575,.164);
   jewel(m,gold,s*2.091,2.983,-.39,.151,.268)
  }
  for(let j=0;j<9;j++){
   const a=j*.497-2.236,b=a+.497,c=j%2?cream:cloth;
   quad(m,c,[a,2.936,-.672],[b,2.936,-.672],[b,2.231,1.037],[a,2.231,1.037]);
   quad(m,c,[a,2.936,-.672],[b,2.936,-.672],[b,2.415,-1.227],[a,2.415,-1.227]);
   tri(m,c,[a,2.231,1.037],[b,2.231,1.037],[(a+b)*.5,1.933,1.051])
  }
  for(let j=-1;j<=1;j++){
   const u=j*1.296;
   box(m,oak,u,1.001,.275,1.248,.147,1.074);
   for(let n=0;n<9;n++)jewel(m,[tomato,hot,0x87dd66][j+1],u+.383*(n%3-1),1.146+random()*.113,.291+.307*(floor(n/3)-1),.207,.223)
  }
  build(m,x,z-.5,4.84,2,3.134)
 }
 for(const [x,z,w] of [[11,61,5],[40,63,5],[27,72,3],[56,69,5],[13,58,5],[34,92,7],[12,108,5],[57,108,3],[29,119,3],[39,119,3],[14,139,3],[54,139,3],[30,154,5],[38,154,5]]){
  const m=tile(x,z);
  box(m,blue,x,.131,z,w-.081,.268,.835);
  box(m,cream,x,.273,z,w,.118,.936,fern);
  for(let j=0;j<w*3;j++){
   const u=x-w*.5+.182+j/3,v=z+.186*sin(j*1.79);
   mound(m,j%2?fern:jade,u,.321,v,.247,.341,.216,5);
   jewel(m,[blush,red,pearl,hot][j%4],u,.553+.107*cos(j*2.397),v,.155,.185)
  }
 }
 for(const [x,z] of [[7,60],[39,71],[16,93],[51,93],[7,114],[60,114],[13,129],[56,129]]){
  const m=tile(x,z);
  disk(m,blue,x,.029,z,2.61,1.526,12);disk(m,ice,x,.031,z,2.49,1.414,12);
  disk(m,0x2cacbf,x,.032,z,2.286,1.274,12);
  for(let i=0;i<13;i++){
   const a=tau*i/13,u=x+1.779*sin(a),v=z+.923*cos(a);
   disk(m,i%2?jade:fern,u,.037,v,.396,.327,6);
   if(i%3===0)jewel(m,i%2?pearl:blush,u,.181,v,.153,.197);
   if(x===51||x===7||x===56)mound(m,jade,u,.051,v,.076,.626*random()+.158,.079,4,.216)
  }
  for(let j=0;j<8;j++)jewel(m,j%2?blush:pearl,x+.322*sin(j*PI/4),.19,z+.312*cos(j*PI/4),.17,.299);
  jewel(m,hot,x,.213,z,.211,.209)
 }
 for(const [x,z,h] of [[4,84,2.25],[6,95,2.31],[18,85,2.08],[18,96,1.83],[21,88,2.482],[11,92,1.813]]){
  const m=sheet();
  box(m,slate,0,.125,0,2.83,.25,.755,gold);
  for(let j=-1;j<=1;j++){
   const v=j?.956:h;
   rod(m,blue,j*.762,.212,0,.358,.254,.33,6);
   jewel(m,j?mint:ice,.762*j,.251+.5*v,0,.349,.531*v);
   jewel(m,foam,.762*j,.281+.51*v,.288,.086,.269*v,.088)
  }
  build(m,x,z,2.968,1,h+.29)
 }
 for(const [x,z] of [[64,86],[49,84],[48,94],[58,96],[58,85],[64,91],[51,86],[53,96]]){
  const m=tile(x,z);disk(m,fern,x,.032,z,.576,.533,6);
  for(let i=0;i<7;i++){
   const u=x+.347*sin(i),v=z+.342*cos(i),h=.82+random()*.842;
   girder(m,[u,.027,v],[u+.154,h,v],.036,fern);
   jewel(m,i%3?gold:cream,u+.154,h,v,.074,.223);
   mound(m,jade,u,.041,v,.122,.759,.081,4,.44*sin(i))
  }
 }
 for(const [x,z] of [[1,111],[67,111],[2,138],[66,138]]){
  const m=sheet();
  rod(m,slate,0,-1,0,1.941,1.341,1.651,7);
  rod(m,cream,0,.34,0,1.193,4.561,.808,10);
  for(let j=0;j<3;j++)rod(m,red,0,.962+j*1.373,0,1.197-j*.118,.652,1.104-j*.117,10);
  rod(m,ink,0,4.891,0,1.25,.228,1.25,10);
  rod(m,hot,0,5.115,0,.822,1.673,.808,10);
  for(let j=0;j<8;j++)rod(m,copper,.836*sin(j*PI/4),5.124,.836*cos(j*PI/4),.071,1.672);
  mound(m,red,0,6.767,0,1.4,1.134,1.4,8);
  jewel(m,blush,0,7.987,0,.196,.345);
  const own=build(m,x,z,2.983,2.983,8.267),beam=sheet();
  jewel(beam,cream,0,0,1.152,.319,.62,.231);
  const ray=moving(own,beam,x,5.938,z);
  updates.push(t=>ray.rotation.y=t*1.764+x)
 }
 for(const [x,z] of [[20,63],[48,72],[25,97],[44,105],[21,132],[45,137],[16,147],[51,147]]){
  const m=sheet();
  for(const s of both){
   const edge=(i,a)=>[s*(.669+.221*a)*(1-.863*(i/2)**2),-.806+.643*a+.295*(i/2)**2,i*1.161];
   for(let j=-2;j<2;j++){
    quad(m,brick,edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1));
    girder(m,edge(j,1),edge(j+1,1),.062,gold)
   }
  }
  for(const j of [-1,0,1])box(m,tea,0,-.133,j*.953,1.649-.281*abs(j),.128,.401);
  rod(m,bark,0,-.371,.391,.059,3.224);
  tri(m,red,[0,2.674,.391],[0,.559,.391],[0,.791,-1.542]);
  lantern(m,0,.491,1.767,.653);
  const boat=build(m,x,z,1.851,4.68,2.955);
  updates.push(t=>boat.position.y=.056*sin(1.527*t+z))
 }
 // Star field and moon rising above the wing of Source Hall.
 const vault=sheet(),skyTones=[0x34436f,0x34436f,0x595395,0x8263ae,0xb281c3,0xdc9ec4,0xba90c8,0x9582c9,0x836ec0,0x6262ab,0x484e95,0x333779,0x262560,0x161638];
 const rim=(a,y,r=76)=>[r*sin(a),y,r*cos(a)];
 const ys=[-99,-15,-8,-5,-2,0,1.1,2.3,4.1,6.2,9.6,14,21,36,105];
 for(let j=0;j<72;j++){
  const a=j*tau/72,b=(j+1)*tau/72;
  for(let k=0;k<skyTones.length;k++){
   const place=(i,v)=>rim(v,ys[i]+.94*cos(v*3)+.41*sin(v*9)-1.56*sin(v));
   quad(vault,skyTones[k],place(k,a),place(k,b),place(k+1,b),place(k+1,a))
  }
 }
 for(let j=0;j<144;j++){
  const a=tau*random(),h=4.2+random()**2*35,d=.022+random()**3*.14;
  const v=(x,y)=>rim(a+x*d/68,h+y*d,68);
  quad(vault,j%2?0xfffbf2:0xffe6fb,v(-1,0),v(0,1.34),v(1,0),v(0,-1.34))
 }
 for(const s of [1]){
  const a=2.86,y=12;
  for(let j=0;j<3;j++){
   const d=[7.25,6.68,6.01][j],r=65-j*.13;
   const edge=k=>rim(a+cos(k*tau/36)*d/r,y+d*sin(k*tau/36),r);
   const color=(s>0?[0x9b9ddb,0xcce2ff,0xfffdeb]:[0xffb5a9,0xffcf91,0xfff2b4])[j];
   for(let k=1;k<35;k++)tri(vault,color,edge(0),edge(k),edge(k+1))
  }
  for(let j=0;j<8;j++){
   const x=a-.121+random()*.225,h=y-4+random()*5.2,r=62-j*.1,len=.027+.068*random();
   const v=(u,z)=>rim(x+u*len,h+.185*z,r);
   quad(vault,s>0?0xf6c7df:0xffc2a2,v(-1,0),v(-.2,1),v(1,0),v(.6,-.77))
  }
 }
 for(let layer=0;layer<2;layer++){
  const c=layer?0x4f508c:0x7773ae;
  const peak=j=>{
   const a=j*tau/156;
   const y=layer?-.37+.81*sin(19*a)+1.17*cos(8*a)+.47*sin(a*48):
    1.68+1.48*sin(a*11)+.96*cos(a*6)+.63*sin(a*53)+.49*cos(32*a);
   return [rim(a,y,58-4*layer),rim(a,-6,58-4*layer)]
  };
  for(let j=0;j<156;j++){
   const [a,u]=peak(j),[b,v]=peak(j+1);
   quad(vault,c,a,b,v,u);
   if(!layer&&a[1]>3.57&&a[1]>b[1]&&a[1]>peak(j-1)[0][1]){
    const x=j*tau/156;
    tri(vault,0xf4a5c5,rim(x,a[1]-.19,57.7),rim(x+.019,a[1]-1.62,57.7),rim(x-.014,a[1]-.88,57.7))
   }
  }
 }
 const sky=shape([vault],true);sky.material.fog=false;dynamic.add(sky);
 // Small groups of red-and-white koi occupy pools isolated from the
 // paths. They move on tangent headings with a separate fin joint.
 const pools=[];
 for(let n=0;n<900;n++){
  const x=2+random()*(W-5),z=8+random()*(H-12);
  if(z<19&&abs(x-34)<8)continue;
  if(!safe(x,z,3.5)||levels(round(x),round(z))||pools.some(a=>(x-a.x)**2+(z-a.z)**2<65))continue;
  pools.push({x,z,phase:random()*tau,speed:(random()>.5?1:-1)*(.42+.27*random())})
 }
 const school=[];
 for(let j=0;j<16;j++){
  const p=sheet(),q=sheet(),red=j%3===1?0xffaf34:0xff5233;
  const nose=[0,.088,.32],tail=[0,.05,-.39],back=[0,.151,.024];
  for(const s of both){
   const a=[.106*s,.054,.208],b=[.124*s,.044,-.014];
   tri(p,red,nose,a,back);tri(p,cream,a,b,back);tri(p,red,back,b,tail);
   tri(p,pearl,a,[s*.26,.071,-.124],b);
   disk(p,ink,.081*s,.088,.194,.031,.04,4);
   tri(q,cream,[0,.048,-.097],[-.13*s,.066,-.219],[.041*s,.038,.023])
  }
  disk(p,0x256e90,0,.028,.023,.151,.436,7);
  const fish=shape([p]),fin=shape([q]);fin.position.set(0,0,-.389);
  fish.add(fin);dynamic.add(fish);school.push({fish,fin})
 }
 const wind=sheet(),petals=[],mist=[],wakes=[],origin=[0,0,0];
 const slot=k=>{
  const n=wind.v.length;quad(wind,k,origin,origin,origin,origin);return n
 };
 for(let j=0;j<238;j++)petals.push({offset:slot(choice([pearl,blush,cream,0xff82b3,0xffd5e4])),
  x:random()*34,z:random()*34,y:random()*12,r:.023+random()**2*.052});
 for(const fall of falls)for(let j=0;j<5;j++)mist.push({fall,offset:slot(j%2?mint:foam),d:2.19*(random()-.5),phase:random()});
 for(let j=0;j<136;j++)wakes.push({offset:slot(choice([foam,mint,ice,0x71d6e7])),x:random()*33,z:random()*33,a:random()*tau});
 const motes=shape([wind],true),pos=motes.geometry.attributes.position,v=pos.array;
 motes.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 motes.geometry.boundingSphere=new T.Sphere(new T.Vector3(128,3,58),204);
 motes.frustumCulled=false;dynamic.add(motes);
 function blade(i,x,y,z,w,h,u,f,tilt=0,dz=0){
  function vertex(a,b){
   v[i++]=x+a*w*u+b*tilt;v[i++]=y+h*b;v[i++]=z+a*w*f+b*dz
  }
  vertex(-1,0);vertex(-.16,-1);vertex(1,0);
  vertex(-1,0);vertex(-.12,1);vertex(1,0)
 }
 const repeat=(v,n)=>v-round(v/n)*n;
 function animate(t,cam,p,film){
  const eye=cam.position,m=cam.matrixWorld.elements;
  sky.visible=!film?.nearLodge;sky.position.copy(eye);sky.rotation.y=.013*sin(eye.x*.017)+.019*sin(eye.z*.06);
  const shot=!!film?.shot||film?.ride;
  for(const {obj,x,z,s} of trees){
   const dx=x-eye.x,dz=z-eye.z,dy=3*s-eye.y,depth=-(dx*m[8]+dy*m[9]+dz*m[10]);
   const width=abs(dx*m[0]+dz*m[2]);
   const height=abs(dx*m[4]+dy*m[5]+dz*m[6]);
   const block=depth<(shot?17:10)&&width<3.15*s+(shot?1.36:.33)&&height<2.43*s+(shot?2.22:1.48);
   obj.visible=!block&&dx*dx+dz*dz<43**2&&depth>-3.3*s
  }
  let n=0;
  for(const pool of pools){
   if((pool.x-eye.x)**2+(pool.z-eye.z)**2>16**2)continue;
   for(let j=0;j<2&&n<school.length;j++){
    const {fish,fin}=school[n++],a=t*pool.speed+pool.phase+j*1.16,r=j?.942:1.35;
    fish.position.set(pool.x+r*sin(a),water,pool.z+.83*r*cos(a));
    fish.rotation.y=Math.atan2(pool.speed*cos(a),-.83*pool.speed*sin(a));
    fish.visible=true;fish.scale.setScalar(j?.771:1.092);fin.rotation.y=.476*sin(t*9.25+pool.phase+j)
   }
  }
  for(;n<school.length;n++)school[n].fish.visible=false;
  for(const f of petals){
   const a=f.x+1.71*t;
   const x=repeat(f.x+.61*t+.51*sin(a)-eye.x,34),z=repeat(f.z+.74*cos(.78*a)-eye.z,34);
   const y=repeat(f.y-t*(.46+f.r*5)-eye.y,12);
   const k=max(0,min(1,(x*x+z*z-6)*.076,(17-max(abs(x),abs(z)))*.48,(6-abs(y))*.7));
   const w=f.r*k;
   blade(f.offset,eye.x+x,eye.y+y,eye.z+z,w,w*.648*sin(a*2),m[0],m[2],w*cos(a)*.72,.31*w*cos(a))
  }
  for(const {fall,offset,d,phase} of mist){
   const k=(t*.72+phase)%1;
   blade(offset,fall.x+d,6.15-k*6.61,fall.z+.22+.82*k,fall.obj.visible?.034:0,.47,1,0)
  }
  for(const f of wakes){
   const x=repeat(f.x-eye.x,33),z=repeat(f.z-eye.z,33);
   const w=.34*max(0,sin(t*1.79+f.a))*min(1,(16.5-max(abs(x),abs(z)))*.82);
   blade(f.offset,eye.x+x,water+.041,eye.z+z,w,.004,.97,sin(f.a)*.23,0,.061)
  }
  pos.needsUpdate=true
 }
 const sections=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 function buildSection(part){
  const size=part.length/10*9,vertices=new Float32Array(size),colors=new Float32Array(size);
  let n=0;
  for(const a of part.blocks){
   for(let i=0;i<a.length&&n<size;i+=10){
    const k=a[i];
    if(!paint.has(k))paint.set(k,new T.Color(k).toArray());
    const rgb=paint.get(k);
    for(let j=0;j<9;j++){vertices[n]=a[i+1+j];colors[n++]=rgb[j%3]}
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.computeVertexNormals();geo.boundingSphere=part.sphere;
  const chunk=new T.Mesh(geo,mat);chunk.name='The Wellspring';dynamic.add(chunk);return chunk
 }
 for(const part of pieces.values()){
  if(!part.length)continue;
  const bounds=new T.Box3(new T.Vector3(...part.lo),new T.Vector3(...part.hi));
  part.sphere=bounds.getBoundingSphere(new T.Sphere());sections.push(part)
 }
 pieces.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const part of sections){
    const s=part.sphere,d=cam.position.distanceToSquared(s.center);
    const show=d<(44+s.radius)**2&&frustum.intersectsSphere(s);
    if(show&&!part.mesh)part.mesh=buildSection(part);
    if(!part.mesh)continue;
    part.mesh.visible=show;
    if(d>(66+s.radius)**2){
     dynamic.remove(part.mesh);part.mesh.geometry.dispose();part.mesh=null
    }
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film);
  for(const fn of updates)fn(t,p,film)
 }
};
;

// spring-hall.js
'use strict';
// The Source Hall and its two reflected memories.
window.makeSpringHall=function(base,{batch,dynamic,landmark,world}){
 const T=window.THREE,{sin,cos,min,max,abs,PI}=Math,tau=2*PI,both=[-1,1],
 ink=0x151332,night=0x242456,plum=0x513368,blue=0x2053aa,deep=0x153973,sky=0x689eea,
 bay=0x177ca8,aqua=0x42e5ed,mint=0x94ffe5,ice=0xe2ffff,ivory=0xfff4ce,marble=0x9dbfdc,
 brass=0xb26936,gold=0xffbd52,cream=0xffed8f,pine=0x097577,rose=0xff7499,peach=0xffad91;
 const G=()=>new T.Group(),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(),gem=new T.OctahedronGeometry(),
  face=new T.PlaneGeometry().rotateX(-PI/2),tubes=new Map(),mats=new Map(),up=new T.Vector3(0,1,0);

 let seed=4970004;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ease=n=>{n=min(1,max(0,n));return n*n*(3-2*n)};
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...a)=>mesh(g,cube,c,...a),orb=(g,c,...a)=>mesh(g,ball,c,...a),cut=(g,c,...a)=>mesh(g,gem,c,...a);
 const strip=(g,c,x,y,z,w,d)=>mesh(g,face,c,x,y,z,w,1,d);
 function tube(g,c,x,y,z,r,h,k=1,n=8){
  const id=k+'-'+n;if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(k,1,1,n));
  return mesh(g,tubes.get(id),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,w=.1,n=12)=>tube(g,c,x,y,z,r,w,1,n).rotateX(PI/2);
 function rod(g,c,x,y,z,a,b,d,r,q=r,n=7){
  const v=new T.Vector3(a-x,b-y,d-z);
  const m=tube(g,c,(x+a)/2,(y+b)/2,(z+d)/2,r,v.length(),q/r,n);
  m.quaternion.setFromUnitVectors(up,v.normalize());return m
 }
 const disks=new Map();
 function floor(g,col,x,y,z,r,rz=r,n=32){
  if(!disks.has(n))disks.set(n,new T.CircleGeometry(1,n).rotateX(-PI/2));
  return mesh(g,disks.get(n),col,x,y,z,r,1,rz)
 }
 function plank(g,c,x,y,z,a,b,d,r,h=r){
  const v=new T.Vector3(a-x,b-y,d-z);
  const m=box(g,c,(x+a)/2,(y+b)/2,(z+d)/2,r,v.length(),h);
  m.quaternion.setFromUnitVectors(up,v.normalize());return m
 }
 function rim(g,c,x,y,z,r,b,a,flat=false,start=0,end=tau,n=36){
  const pt=t=>flat?[x+r*cos(t),y,z+b*sin(t)]:[x+r*cos(t),y+b*sin(t),z];
  for(let i=0;i<n;i++)plank(g,c,...pt(start+(end-start)*i/n),...pt(start+(end-start)*(i+1)/n),a)
 }
 function fork(g,x,y,z,r,c=cream){
  cut(g,c,x,y,z,r*.21,r,r*.24);cut(g,c,x,y,z,r*.8,r*.223,r*.29)
 }
 function part(parent,g,x=0,y=0,z=0){
  const o=batch(g);parent.add(o);o.position.set(x,y,z);return o
 }
 function actor(parent,name,s){
  const o=window.GenPartners.make(name,false);parent.add(o);o.scale.setScalar(s);o.rotation.y=PI;return o
 }
 const hall=G(),gaze=new T.Vector3(),pane=new T.PlaneGeometry();dynamic.add(hall);
 // Inlaid stone follows the exact edge of the collision grid.
 strip(base,deep,13,-.57,0,66,45);
 for(let z=11;z<=22;z++)for(let x=4;x<=22;x++){
  const d=abs(13-x);
  if(d+abs(z-16)>12||z>20&&d>3)continue;
  box(base,brass,x,-.43,z,1,.58,1);
  box(base,random()<.4?marble:ivory,x,-.078,z,.986,.14,.986)
 }
 for(let n=0;n<5;n++)floor(base,[brass,gold,night,blue,deep][n],13,n*.004,16,8.55-n*.105,4.89-n*.063,64);
 [8.28,7.87,5.69,2.94,2.06].forEach((r,j)=>rim(base,[mint,gold,aqua,ice,gold][j],13,.033,16,r,.56*r,.05,true,0,tau,64));
 for(let j=0;j<96;j++){
  const a=j*PI/48,u=cos(a),v=.56*sin(a),at=r=>[13+r*u,.034,16+r*v];
  plank(base,j%4?bay:gold,...at(8.2),...at(j%4?8.02:7.4),.055);
  if(j%12)continue;
  const b=a+PI*.25;
  plank(base,aqua,...at(7),13+7*cos(b),.034,16+3.92*sin(b),.055);
  for(const k of both)plank(base,k<0?gold:mint,...at(6.62),13+2*u-k*.49*sin(a),.04,16+v*2+k*.26*u,.085)
 }
 for(let n=0;n<3;n++)floor(base,[gold,night,bay][n],13,.045+n*.004,16,2-n*.18,1.12-n*.1);
 for(let j=0;j<8;j++)plank(base,j%2?gold:ice,13,.065,16,13+1.48*cos(j*PI/4),.065,16+.81*sin(j*PI/4),.12,.035);
 const shimmer=G(),foam=G(),petals=G();
 for(let i=0;i<300;i++){
  const a=random()*tau,r=Math.sqrt(random());
  strip(shimmer,i%5?sky:ivory,7.7*cos(a)*r,0,4.2*sin(a)*r,.026+random()*.112,.04);
  strip(foam,i%4?bay:aqua,random()*53-26,0,random()*56-28,.14+random()*1.1,.09);
  if(i<92)cut(petals,[rose,peach,cream][i%3],random()*28-14,random()*9,random()*17-8,.099,.046,.045).rotateZ(i)
 }
 const lights=part(hall,shimmer,13,.026,16),wake=part(hall,foam,13,-.535,16),drift=part(hall,petals,13,0,15);
 // Fade through the open colonnade to a predawn horizon.
 washSky(base,[0xd084a4,0x98518b,0x534888,0x242456,0x383b7d],-1,21,-18);
 for(let n=-12;n<=12;n++){
  const x=13+2.34*n,h=4+2.7*cos(n*1.22)+random()*1.6;
  box(base,night,x,h*.5,-14,1.3,h,1.46);
  tube(base,plum,x,h+.71,-14,1.81,1.52,.03,4).rotateY(PI/4);
  cut(base,peach,x,h+1.76,-14,.09,.28,.09);
  for(let j=0;j<3;j++)mesh(base,pane,j%2?rose:peach,x+.33*(j-1),h-.66,-13.22,.114,.38,1)
 }

 for(let j=0;j<72;j++){
  const a=j*tau/72,r=24+random()*8,x=13+cos(a)*r,z=16+sin(a)*r;
  if(z>17&&abs(x-13)<23)continue;
  tube(base,j%2?night:plum,x,-2,z,4+random()*4,5+random()*15,.12,5);
  for(let n=0;n<3;n++)fork(base,n+x,2+random()*18,z,random()*.32+.08,n%2?ice:cream)
 }
 const sluice=G();
 for(const k of both){
  const shore=13+12*k;
  for(let i=0;i<2;i++){
   const h=8.4-2.8*i,x=shore+i*3*k,z=5+6*i,w=3.56-i;
   box(base,night,x,h*.45-1,z-1,w+.8,h*1.1,2.3);
   box(base,bay,x,(h-1)*.5,z,w,h+1,.6);
   for(let j=0;j<16;j++){
    const u=x+(j/16-.47)*w;
    box(base,[sky,aqua,blue,bay][j%4],(u),h*.5-.46,z+.33,w/16,h+.9,.21);
    box(sluice,j%3?mint:ice,u,random()*(h-2.5)+.86,z+.45,.074,random()*1.66+.22,.06);
    orb(base,j%4?mint:ice,u,-.37,z+random(),.45,random()*.74,.4)
   }
  }
  for(let i=0;i<24;i++){
   const x=shore+random()*5-2.5,z=12+random()*11;
   floor(base,i%2?pine:bay,x,-.45,z,.3+random()*.5,.42,8);
   if(i%3===0){
    for(let j=0;j<6;j++)cut(base,i%2?rose:peach,x+.19*sin(j),-.37,z+.19*cos(j),.14,.24,.14).rotateZ(sin(j)*.86);
    orb(base,cream,x,-.25,z,.12)
   }
  }
  // Blossom boughs, stone lamps and the hanging stones at the side arches.
  for(let j=0;j<2;j++){
   const g=G();
   rod(g,plum,0,-1,0,.76*k,4.8,.2,.47,.17);
   for(let n=0;n<6;n++){
    const x=1.8*cos(n)+k,z=1.8*sin(n),h=4+random()*2;
    rod(g,plum,.36*k,2.13,0,x,h,z,.22,.09);
    for(let v=0;v<4;v++)orb(g,[0xbc466e,rose,peach,0xffc2cb][v],x+random()-.5,h+v*.32,z+random()-.5,1.56-v*.14,.87,1.32-v*.12)
   }
   landmark(g,13+(j?10:12.8)*k,j?23:8,5,5,7)
  }
  for(let j=0;j<4;j++){
   const g=G(),h=j===3?2.13:4.81-j*.62,x=13+k*[7.82,9.43,10.33,5.32][j],z=[11.15,13,15.2,21.36][j];
   tube(g,night,0,h*.5-.5,0,.47,h+1,.78);
   tube(g,marble,0,h*.5+.11,0,.422,h-.49,.81);
   for(const a of [0,h-.4,h]){
    tube(g,brass,0,a,0,.65,.22,.91);tube(g,gold,0,a+.105,0,.6,.068)
   }
   cut(g,j%2?peach:aqua,0,h+.72,0,.382,.78,.382);
   fork(g,0,h+.73,.341,.26,ice);
   landmark(g,x,z,1.14,1.14,h+1.52)
  }
  const arch=G();
  for(const s of both){
   box(arch,night,s*1.56,3,0,.68,8,.74);
   box(arch,gold,s*1.56,3,.39,.21,8,.08);
   for(const y of [.6,5.92,6.86])box(arch,ivory,s*1.56,y,0,1,.23,1)
  }
  rim(arch,ivory,0,7,0,1.56,2.21,.63,false,0,PI,16);
  rim(arch,gold,0,7,.31,1.58,2.22,.11,false,0,PI,16);
  for(let s=-1;s<=1;s++){
   rod(arch,gold,s,12,0,s,7.38-s*s*.65,0,.03);
   cut(arch,mint,s,7.16-s*s*.65,0,.21,.57,.2)
  }
  landmark(arch,13+k*9.37,8.4,4,1,9.4);
  for(const [u,z] of [[5,20],[6,20],[9,14],[9,16],[8,14]]){
   const x=13+k*u;
   tube(base,pine,x,.09,z,.54,.18,.92);
   for(let n=0;n<8;n++){
    const a=n*PI*.25,v=random()*.4+.24;
    cut(base,n%2?0x23bda3:pine,x+.31*sin(a),.14+v*.48,z+.31*cos(a),.16,v*.65,.14).rotateZ(-sin(a)*.83)
   }
   for(let n=0;n<5;n++)orb(base,n%2?peach:rose,x+.19*cos(n),.51,z+.19*sin(n),.177,.13,.17);
   cut(base,cream,x,.61,z,.136,.108,.136)
  }
  const e=G();
  tube(e,deep,0,1.16,0,.42,3.3,.76);
  for(const y of [.05,2.58,2.95])tube(e,gold,0,y,0,.52,.16);
  cut(e,mint,0,3.37,0,.24,.47,.24);
  landmark(e,13+3.35*k,22.71,.91,.91,3.76)
 }
 // South stairs recede towards the Wellspring.
 for(let n=0;n<5;n++){
  box(base,n%2?ivory:marble,13,-.104-n*.095,22.66+n*.317,5.8,.17,.32);
  box(base,gold,13,-.03-n*.095,22.78+n*.317,5.8,.054,.067)
 }
 const doorway=G();
 for(const [r,c] of [[3.31,brass],[3.21,gold],[3,mint]])rim(doorway,c,0,2.32,0,r,2.89,.103,false,0,PI,28);
 for(let n=-3;n<=3;n++){
  const a=n*PI/8;
  cut(doorway,n%2?peach:aqua,3.17*sin(a),2.32+2.89*cos(a),0,.22,.39,.22).rotateZ(-a);
 }
 landmark(doorway,13,22.72,6.81,.74,5.47);
 const streaks=part(hall,sluice);
 for(let j=0;j<5;j++){
  const r=5-j*.18;
  tube(base,[deep,ivory,brass,gold,bay][j],13,-.396+j*.213,8.96,r,.22,1,40).scale.z=r*.338
 }
 rim(base,mint,13,.58,8.96,3.75,1.21,.066,true);
 const arc=G();
 for(const [r,c,w] of [[6.19,brass,.25],[6.13,gold,.11],[5.79,cream,.069]])rim(arc,c,0,1.02,6.54-r,r,r,w,false,-.21,PI+.21,46);
 for(let j=0;j<9;j++){
  const u=cos(j*PI/8),v=sin(j*PI/8);
  cut(arc,gold,6.16*u,1.02+6.16*v,.67,.42,.83,.37).rotateZ(j*PI/8-PI*.5);
  cut(arc,j%2?mint:peach,6.16*u,1.02+6.16*v,.92,.24,.62,.29).rotateZ(j*PI/8-PI*.5)
 }
 landmark(arc,13,6.7,12.9,1,8);
 // Keeper and the gilded reflection.
 const aura=G();
 for(const v of [2.7,2.91])rim(aura,v<2.8?gold:mint,0,0,0,v,v,.038);
 for(let n=0;n<24;n++){
  const a=n*PI/12;
  cut(aura,n%3?cream:mint,2.84*cos(a),2.84*sin(a),0,.13,n%3?.27:.64,.13).rotateZ(a-PI*.5)
 }
 const halo=part(hall,aura,13,3.08,7.71),keeper=actor(hall,'Solmystra',2.85);
 const mirror=G();
 disc(mirror,deep,0,0,0,2.72,.12,48);
 for(let j=1;j<=6;j++)rim(mirror,j%2?blue:bay,0,0,.09,j*.425,j*.425,.045);
 fork(mirror,0,0,.16,.93,ivory);
 for(let j=0;j<40;j++)fork(mirror,cos(j)*2.5,sin(j)*2.5,.15,.071+random()*.122,j%2?mint:cream);
 const glass=part(hall,mirror,13,3.08,7.63);
 // Each cutaway is built on first use and lives beyond the playable map.
 function washSky(g,palette,y0,y1,z){
  const n=(palette.length-1)*12,step=(y1-y0)/n;
  for(let j=0;j<n;j++){
   const idx=Math.floor(j/12),c=new T.Color(palette[idx]).lerp(new T.Color(palette[idx+1]),j%12/12);
   mesh(g,pane,c.getHex(),0,y0+step*(j+.5),z,84,step*1.006,1)
  }
 }
 function skyDome(g,water){
  const palette=water?[ink,night,blue,deep,bay,0x37abc6,0xffbf95,0xc9688e,0x885791,plum,night,ink]:
   [ink,night,plum,peach,0xf3979d,0xd67da2,0xaa6fa6,0x754e95,0x4f438b,night,ink,ink];
  washSky(g,palette,-10.8,16.8,-12);
  for(const s of both)box(g,ink,0,3+s*25,-12,84,23,.11);
  for(let i=0;i<131;i++)fork(g,random()*48-24,3+random()*16,-11,random()*.154+.04,i%2?cream:ice);
  if(water){
   // Carve out the crescent so the sky can still show through.
   for(let i=0;i<76;i++){
    const y=(i-37.5)*.052,w=Math.sqrt(4-y*y);
    const end=-.74+Math.sqrt(max(0,3.17-(y-.69)**2));
    const left=y<-.99?-w:max(-w,end);
    if(w>left)mesh(g,pane,cream,-5.9+(w+left)*.5,6.11+y,-10,w-left,.053,1)
   }
  }
  for(let j=0;j<52;j++){
   const x=(random()-.5)*38,h=random()*(water?2:4),z=-5-random()*3,y=water?3.11:-.75;
   box(g,j%2?night:plum,x,y+h*.5-3,z,1.32,h+6,1.3);
   tube(g,j%2?ink:night,x,y+h+.41,z,1.,.88,.05,4).rotateY(.785);
   rod(g,night,x,y+h+.8,z,x,y+h+1.44,z,.053);
   for(let j=0;j<(water?5:21);j++)mesh(g,pane,j%2?peach:cream,x+(j%3-1)*.33,y+h-.36-.54*Math.floor(j/3),z+.67,.14,.245,1)
  }
 }
 function memory(){
  const set=G(),bg=G(),ferry=G(),water=G(),fish=G(),spray=G();
  dynamic.add(set);set.position.set(113,0,10);
  skyDome(bg,true);
  box(bg,bay,0,3.13,-5,54,.14,8.1);
  washSky(bg,[ink,night,deep,0x1d619a,0x159bb1],-7.49,3.103,-4.18);
  for(let j=0;j<23;j++){
   const x=j*1.36-15;
   plank(bg,j%2?0x2171a1:0x328bb5,x,3.07,-4.08,x-1.4,-1.04,-4.08,random()*.14+.07,.077)
  }
  for(let n=0;n<190;n++){
   const x=random()*33-16.5;
   cut(water,n%3?mint:cream,x,3.16+random()*.22,random()*1.35-1.43,random()*.55+.074,.023,.046);
   if(n<57)orb(spray,n%3?aqua:ice,x*.434,random()*5-1.75,random()*2.73-2.22,random()*.045+.016);
   if(n<32){
    const y=random()*6-3.4,z=-1.63-random()*2.31;
    orb(fish,n%2?blue:deep,x,y,z,.27,.091,.096);
    cut(fish,n%2?deep:blue,x+.225,y,z,.091,.144,.051)
   }
  }
  part(set,bg);
  const wash=part(set,water),school=part(set,fish),bubbles=part(set,spray);
  // Slatted hull, red canvas, central bench and a lantern at each end.
  for(let i=0;i<4;i++){
   box(ferry,[ink,brass,0x9e4433,gold][i],0,i*.22-.22,0,4.48+i*.655,.234,1.1+i*.16);
   if(i<3)box(ferry,ink,0,i*.22-.11,0,4.64+i*.65,.054,1.17+i*.16)
  }
  for(let j=-2;j<=2;j++){
   box(ferry,brass,j*1.03,.54,0,.51,.133,1.35);
   disc(ferry,cream,j*1.03,.167,.76,.136,.072);
   disc(ferry,deep,j*1.03,.167,.804,.095,.039)
  }
  for(const s of both){
   rod(ferry,brass,s*1.98,.52,-.46,s*1.98,2.09,-.46,.084);
   rod(ferry,ink,s*2.76,.49,0,s*2.76,1.26,0,.051);
   cut(ferry,cream,s*2.76,1.25,0,.18,.324,.18);
   tube(ferry,brass,s*2.76,1.57,0,.225,.15,.19)
  }
  for(let n=0;n<9;n++)box(ferry,n%2?0xc53949:ivory,(n-4)*.49,2.09,-.24,.5,.146,1.69).rotateX(.14);
  const boat=part(set,ferry);
  const man=window.GenPeople?.makeNPC?.('sailor');
  if(man){
   man.scale.setScalar(.77);boat.add(man);man.position.set(-.878,.53,-.13);man.rotation.y=PI-.49
  }
  const red=0xff163a,pup=actor(set,'Tideclaw',1.67),whale=actor(set,'Abyssalord',2.15);
  const body=pup.children[0].children[0],arm=body.children.find(m=>m.isGroup&&abs(m.position.x-.177)<.001);
  if(arm){
   const thread=G();
   orb(thread,red,.16,-.303,-.105,.112,.048,.106);
   rod(thread,red,.166,-.296,-.198,.34,-.54,-.261,.029);
   rod(thread,red,.34,-.54,-.261,.3,-.672,-.229,.023);part(arm,thread)
  }
  const wrap=G();orb(wrap,red,0,.37,-.045,.352,.108,.322);
  rod(wrap,red,.21,.401,-.157,.423,.037,-.274,.094);
  const scarf=part(body,wrap);
  const waves=[];
  for(let i=0;i<7;i++){
   const g=G();rim(g,i<3?cream:mint,0,0,0,1,.68,.022,false,0,tau,30);
   waves.push(part(set,g))
  }
  return {set,update(t,s,f){
   const n=s.knocks||0,dt=f.moveAge??6,beat=n&&dt<.39?sin(PI*dt/.39):0;
   const reply=n===3?ease((dt-.49)/1.75):0,rescue=ease((reply-.68)/.32);
   wash.position.x=.83*sin(t*.74);school.position.x=2*cos(t*.77);
   bubbles.position.y=.27*sin(t*2);
   boat.position.set(.14+.56*(n-beat*.46)-1.97*reply,3.21+.065*sin(t*2.44),-1.48);
   // The returning vessel pivots broadside to take the hatchling aboard.
   boat.rotation.set(.035*cos(t),.109+.55*sin(PI*reply)-.41*reply,.035*sin(t*1.72));
   if(man){
    man.userData.animate?.(t,0,0);
    man.rotation.y=PI+.15+.77*rescue;
    man.rotation.z=-.192*rescue
   }
   pup.position.set(-.63+.76*rescue,.21+.112*sin(2.43*t)+.16*beat+.83*reply+2.8*rescue+.54*sin(PI*rescue),.67-1.84*rescue);
   pup.scale.setScalar(1.67-.84*rescue);
   pup.rotation.y=PI-.17+.67*reply-.98*rescue;
   pup.userData.animate?.(t,.39*(1-rescue),t*5,beat);
   if(arm)arm.rotation.x=(1.31+.56*beat)*(1-rescue);
   scarf.visible=rescue>.72;scarf.scale.setScalar(max(.001,ease((rescue-.72)*3.59)));
   whale.visible=reply>0;
   if(whale.visible){
    whale.position.set(1.53-.83*reply,-3.97+3.75*reply+.09*cos(2.2*t),-.35);
    whale.rotation.y=PI-.91;whale.userData.animate?.(t,.66,t*5,.8)
   }
   waves.forEach((m,i)=>{
    const pulse=i<3,v=pulse?(dt+.369*i)/1.38:(dt-1.02-.24*(i-3))/1.53;
    m.visible=v>0&&v<1&&(pulse?i<n:n===3);
    if(m.visible){
     m.position.set(pulse?-.92:.45,pulse?1.64:1.13,1.55);
     m.scale.setScalar(.146+v*(pulse?3.5:6.48))
    }
   })
  }}
 }
 function vision(){
  const set=G(),bg=G(),ring=G(),vortex=G(),key=G(),leaves=[],stars=[];
  dynamic.add(set);set.position.set(213,0,10);
  skyDome(bg,false);part(set,bg);
  disc(ring,night,0,0,-.31,3.39,.24,64);
  disc(ring,deep,0,0,-.11,2.99,.106,64);
  for(const [r,c] of [[3.4,gold],[3.29,brass],[3.03,peach],[2.94,cream]])rim(ring,c,0,0,.26,r,r,.083,false,0,tau,64);
  for(let i=0;i<32;i++){
   const a=i*PI/16;
   cut(ring,0xbb7b79,3.62*sin(a),3.62*cos(a),.24,.23,i%4?.36:.75,.11).rotateZ(-a);
   if(i%2===0)disc(ring,plum,3.17*sin(a),3.17*cos(a),.25,.113,.061)
  }
  part(set,ring,0,3.55,0);
  for(let i=0;i<16;i++){
   const a=i*PI/8,g=G();
   for(const b of [a,a+PI/16])cut(g,gold,3.62*sin(b),3.62*cos(b),.41,.233,b===a&&i%2===0?.753:.363,.112).rotateZ(-b);
   disc(g,aqua,3.17*sin(a),3.17*cos(a),.41,.113,.061);
   if(i%2===0)fork(g,4*sin(a),4*cos(a),.539,.17,ice);
   stars.push(part(set,g,0,3.55,0))
  }
  for(let j=0;j<6;j++)for(let i=0;i<25;i++){
   const a=j*PI/3+i*.069,r=i*.111;
   fork(vortex,r*cos(a),r*sin(a),0,i%4?.044:.115,j%2?mint:0xbf98ff);
   if(i<12)orb(vortex,ice,random()*3.87-1.92,random()*3.87-1.92,0,random()*.057)
  }
  const swirl=part(set,vortex,0,3.55,.015);
  for(const k of both){
   const leaf=G();
   for(let i=0;i<21;i++){
    const x=.071+i*.14,h=Math.sqrt(2.927**2-x*x);
    box(leaf,i%4===1?plum:night,k*x,0,0,.15,2*h,.095)
   }
   box(leaf,gold,k*.061,0,.066,.118,5.84,.09);
   for(const u of both)plank(leaf,gold,k*.07,u*1.85,.17,k*1.19,0,.17,.094);
   cut(leaf,peach,k*.36,0,.151,.32,.83,.11);
   leaves.push(part(set,leaf,0,3.55,.11))
  }
  box(key,brass,0,-.6,0,.47,2.65,.35);
  box(key,gold,0,-.6,.18,.365,2.63,.205);
  box(key,ivory,-.067,-.6,.293,.084,2.62,.07);
  for(let i=0;i<2;i++){
   box(key,gold,.46,-1.67+i*.57,.05,.74,.34,.373);
   box(key,ivory,.52,-1.59+i*.57,.255,.58,.079,.061)
  }
  disc(key,ink,0,.89,.15,1.11,.31,40);
  for(const [r,c,d] of [[1.14,brass,.245],[1.1,gold,.18],[.861,cream,.044]])rim(key,c,0,.89,c===brass?.24:.42,r,r,d);
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   cut(key,i?cream:aqua,.606*sin(a),.89+.606*cos(a),.46,.231,.39,.16).rotateZ(-a)
  }
  fork(key,0,.89,.59,.57,mint);
  const token=part(set,key,0,3.55,.81);
  return {set,update(t,s,f){
   const phase=ease(f.age/3.18),reveal=ease((phase-.55)/.45);
   swirl.rotation.z=t*.683;
   stars.forEach((m,i)=>m.visible=i<=phase*16);
   leaves.forEach((m,i)=>{
    m.visible=phase<.998;m.scale.x=max(.001,1-phase);m.position.x=both[i]*phase*2.92
   });
   token.visible=reveal>0;
   token.scale.setScalar(reveal);token.position.y=3.55+.123*sin(t*2.45);
   token.rotation.set(.085*sin(t*1.34),.275*cos(t*1.57),-.751+.055*cos(t*1.91))
  }}
 }
 let ferry,gate;
 return function(t,p,cam,film){
  const s=p.origin||{},old=film?.kind==='threeKnocks',skyGate=film?.kind==='awakenGate';
  hall.visible=!old&&!skyGate;
  if(old&&!ferry)ferry=memory();
  if(skyGate&&!gate)gate=vision();
  if(ferry)ferry.set.visible=old;
  if(gate)gate.set.visible=skyGate;
  if(old)return ferry.update(t,s,film);
  if(skyGate)return gate.update(t,s,film);
  lights.position.x=13+.26*sin(.45*t);wake.position.x=13+.49*sin(.78*t);
  drift.position.set(13+sin(t),.47*sin(t*.67),15+.56*cos(t));
  streaks.position.y=.811-(t*2.3)%1.72;
  halo.rotation.z=.083*t;glass.rotation.z=-.11*t;
  // Swinging the camera behind the dais should never hide the Seeker.
  cam.getWorldDirection(gaze);
  const dx=13-cam.position.x,dz=9.31-cam.position.z;
  const show=!(gaze.z>.06&&dz>-1.65&&abs(dx*gaze.z-dz*gaze.x)<3.3);
  halo.visible=show;glass.visible=show&&!!s.won;keeper.visible=show&&!s.won;
  if(keeper.visible){
   keeper.position.set(13,.674+sin(t*1.82)*.084,9.31);
   keeper.rotation.y=PI+.097*sin(.73*t);
   keeper.userData.animate?.(t,0,0,.22)
  }
 }
};
;

// spring-tracks.js
// Mooring flowers, the stamp collection and a paper skiff.
window.makeSpringTracks=function(base,{batch,dynamic,look,world,landmark},id){
 if(id!=='wellspring')return ()=>{};
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x151d43,sea=0xe95393,teal=0x226976,mint=0x75f4ee,rose=0xffb1c7,lemon=0xffe184,pale=0xfffae2,brass=0xc4eaff;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const tracks=springTracks,wild=[];
 for(const {x,y:z} of tracks){
  const g=group(),b=group();
  disk(g,teal,0,.078,0,.478,.099);
  for(let j=0;j<8;j++){
   const a=j*PI/4,m=mesh(g,gem,j%2?sea:rose,.262*sin(a),.188,.262*cos(a),.126,.344,.142);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.881
  }
  dot(g,lemon,0,.243,0,.233);
  for(const [r,c,h] of [[.451,mint,.081],[.391,ink,.106]])disk(b,c,0,0,0,r,h).rotation.x=PI*.5;
  dot(b,mint,0,-.098,.081,.194,.144,.078);
  for(let j=-1;j<=1;j++)dot(b,mint,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
  wild.push({icon:asset(b,x,1.18,z),bed:asset(g,x,0,z)})
 }
 const salvage=springLetters.stamps.map(drop=>{
  const g=group();
  box(g,lemon,0,0,0,.452,.546,.073);box(g,0xd27832,0,0,0,.373,.47,.112);
  box(g,lemon,0,0,0,.326,.419,.125);
  for(const k of [-1,1]){
   for(let i=-2;i<=2;i++)box(g,lemon,k*.225,i*.108,0,.061,.067,.079);
   for(let i=-2;i<=2;i++)box(g,lemon,i*.089,k*.269,0,.052,.057,.079);
   dot(g,0xb84652,0,-.051,k*.067,.117,.088,.023);
   for(let i=-1;i<=1;i++)dot(g,0xb84652,i*.094,.101-.028*abs(i),k*.069,.041,.054,.024)
  }
  mesh(g,gem,pale,.221,.28,0,.061,.13,.052);
  return {drop,m:asset(g,drop.x,.61,drop.y)}
 });
 const lily=group();
 for(let i=0;i<8;i++){
  const a=i*PI/4,m=mesh(lily,gem,i%2?pale:rose,.16*sin(a),.03,.16*cos(a),.15,.35,.116);
  m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.91
 }
 dot(lily,lemon,0,.13,0,.14);
 const key=asset(lily,9,.81,44),sled=group(),deck=group(),tails=[];
 box(deck,sea,0,.069,0,1.16,.221,1.59);
 box(deck,lemon,0,.201,0,1.17,.067,1.64);
 for(const k of [-1,1]){
  const m=mesh(deck,gem,pale,0,.21,k*.68,.79,.39,1.14);
  m.rotation.x=-.33*k;
  box(deck,pale,k*.636,.271,0,.128,.529,1.67).rotation.z=-k*.34;
  box(deck,rose,k*.641,.304,0,.18,.086,1.74).rotation.z=-k*.34;
  mesh(deck,gem,rose,k*.42,.514,.854,.176,.232,.253)
 }
 const body=batch(deck);sled.add(body);
 for(let i=0;i<16;i++)tails.push(mesh(sled,gem,[mint,pale,rose,lemon][i%4],0,0,0,.079));
 dynamic.add(sled);
 let skin,seeker;
 return (t,p,cam,film)=>{
  wild.forEach(({icon,bed},i)=>{
   const o=tracks[i];
   icon.visible=bed.visible=!film?.shot&&abs(o.x-cam.position.x)<29&&abs(o.y-cam.position.z)<29;
   icon.position.y=1.17+.078*sin(i+t*2.6);icon.quaternion.copy(cam.quaternion)
  });
  if(key){key.visible=!p.origin.found&&!film?.shot;key.rotation.y=t*1.7;key.position.y=.84+.1*sin(t*2.5)}
  for(const {drop,m} of salvage){
   m.visible=!film?.shot&&!p.origin.stamps.includes(drop.n)&&(distance(drop,player)<=4||springLetters.known(drop));
   if(m.visible){m.quaternion.copy(cam.quaternion);m.rotateY(.51*sin(t*1.76+drop.n));m.position.y=.63+.05*sin(t*2.3+drop.n)}
  }
  const ride=film?.ride;
  sled.visible=!!ride;if(!ride)return;
  if(!seeker||skin!==look()){
   if(seeker)sled.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);sled.add(seeker);seeker.scale.multiplyScalar(.92)
  }
  sled.position.set(ride.x,ride.y+.196,ride.z);sled.rotation.order='YXZ';sled.rotation.y=-ride.yaw;
  sled.rotation.z=.196*sin(ride.k*2*PI);sled.rotation.x=.125*cos(ride.k*PI);
  seeker.position.set(0,.423,0);seeker.userData.animate?.(t,0,t*3);
  tails.forEach((m,i)=>{
   const f=(ride.k*4.23+i*.31)%1;
   m.position.set((i%2?1:-1)*(.254+f*.57),.24*sin(t*4+i)+.137*f,.71+f*4.6);
   m.scale.set(.075,.086,.78*(1-f))
  })
 }
};
;

// ascent-land3.js
// Dawn Ascent. Watch the light change from the Wellspring to the final span.
(()=>{
'use strict';
function ascentMix(a,b,f){
 const c=i=>Math.round(((a>>i)&255)*(1-f)+((b>>i)&255)*f);
 return (c(16)<<16)+(c(8)<<8)+c(0)
}
function ascentGradient(colors,x){
 const t=Math.max(0,Math.min(1,x/304))*(colors.length-1),i=Math.min(colors.length-2,Math.floor(t));
 return ascentMix(colors[i],colors[i+1],t-i)
}
window.ascentSky=x=>ascentGradient([0x464281,0x8076bd,0xc48ebf,0xffaa8d,0xffcd85],x);
window.makeAscentLand=function(base,helper){
 'use strict';
 const {world,dynamic}=helper,T=window.THREE,{W,H,lawn:bank,deck:walk,main:spine,at:field,roadY:route}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.01;
 let seed=150427;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 // Store each static triangle once with one packed colour. Build lighting
 // normals and per-vertex colours only for patches near the camera.
 function tile(x,z){
  const id=floor(x/12)+64*floor(z/12);
  if(!pieces.has(id))pieces.set(id,{blocks:[],length:0,offset:null,
    lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]});
  return pieces.get(id)
 }
 const blockSize=640;
 function tri(m,c,p,q,r){
  if(m.blocks){
   let n=m.length%blockSize;
   if(!n)m.blocks.push(new Float32Array(blockSize));
   const a=m.blocks[m.blocks.length-1];
   a[n++]=c;
   for(const v of [p,q,r]){
    for(let i=0;i<3;i++){
     const f=v[i]+(m.offset?m.offset[i]:0);
     a[n++]=f;m.lo[i]=min(m.lo[i],f);m.hi[i]=max(m.hi[i],f)
    }
   }
   m.length+=10;return
  }
  if(!paint.has(c))paint.set(c,new T.Color(c).toArray());
  const rgb=paint.get(c);
  m.v.push(...p,...q,...r);m.c.push(...rgb,...rgb,...rgb)
 }
 function quad(m,c,p,q,r,s){tri(m,c,p,q,r);tri(m,c,p,r,s)}
 function shape(sheets,basic=false){
  const geometry=new T.BufferGeometry();
  for(const [attr,key] of [['position','v'],['color','c']]){
   const a=new Float32Array(sheets.reduce((n,s)=>n+s[key].length,0));
   let offset=0;
   for(const s of sheets){a.set(s[key],offset);offset+=s[key].length;s[key].length=0}
   geometry.setAttribute(attr,new T.BufferAttribute(a,3))
  }
  if(!basic)geometry.computeVertexNormals();
  return new T.Mesh(geometry,basic?lit:mat)
 }
 function disk(m,c,x,y,z,w,d,n=8){
  const edge=i=>[x+sin(i*tau/n)*w,y,z+cos(i*tau/n)*d];
  for(let i=1;i<n-1;i++)tri(m,c,edge(0),edge(i),edge(i+1))
 }
 function mound(m,c,x,y,z,w,h,d,n=6,slant=0){
  const point=i=>[x+w*sin(i*tau/n),y,z+d*cos(i*tau/n)];
  const top=[x+slant,y+h,z];
  for(let i=0;i<n;i++)tri(m,c,point(i),point(i+1),top)
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  disk(m,c,x,y+h,z,r,r,n)
 }
 function girder(m,a,b,r,c,top=c,h=r){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=hypot(x,z),d=hypot(x,y,z);
  const s=l<1e-6?1:x/l,u=l<1e-6?0:z/l,w=h*y/d,v=h*l/d;
  const corner=(p,i,j)=>[p[0]+u*i*r-s*w*j,p[1]+v*j,p[2]-s*i*r-u*w*j];
  for(const i of both){
   quad(m,c,corner(a,i,-1),corner(b,i,-1),corner(b,i,1),corner(a,i,1));
   quad(m,i===1?top:c,corner(a,-1,i),corner(b,-1,i),corner(b,1,i),corner(a,1,i))
  }
  for(const p of [a,b])quad(m,c,corner(p,1,1),corner(p,-1,1),corner(p,-1,-1),corner(p,1,-1))
 }
 function clip(points,k,keep){
  const a=[];
  let p=points[points.length-1];
  for(const q of points){
   if((p[k]>0)!==(q[k]>0)){
    const f=p[k]/(p[k]-q[k]),v=p.map((x,i)=>x+(q[i]-x)*f);
    v[k]=0;a.push(v)
   }
   if((q[k]>0)===keep)a.push(q);
   p=q
  }
  return a
 }
 const at=(p,h=Y)=>[p[0],h,p[1]];
 function surface(m,col,a,h=Y){
  for(let i=2;i<a.length;i++)tri(m,col,at(a[0],h),at(a[i-1],h),at(a[i],h))
 }
 const night=0x191942,ink=0x30204b,berry=0x8e3461,brick=0xb64056,bark=0x693552,oak=0xa05246,
  tea=0xe28d4f,gold=0xffba4b,hot=0xffee8f,cream=0xfff4df,blush=0xffa5c1,pearl=0xffe1e7,
  mint=0x73efcd,foam=0xb9ffef,jade=0x19aa98,blue=0x275787,slate=0x545580,
  ice=0x9ee4fc,stone=0xbabfe2,ivory=0xf0e4ec,velvet=0x625a93;
 const centre=x=>76-(x-4)*.08+4*sin((x-4)*PI/56);
 const nZone=x=>min(10,max(0,floor(x/28)));
 const green=[0x25977e,0x23a38d,0x39af8a,0x3faa8d,0x55b58c];
 const goldTurf=[0x94b44f,0xb9ce54,0xb6cb60,0x89b453,0xd1d761];
 const rose=[0x8c3063,0xce3755,0xff674f,0xff9471,0xffd3a2];
 const lilac=[0x433075,0x614599,0x9854da,0xc68ff7,0xfdd6ff];
 const spring=[0x144971,0x196983,0x0da796,0x39d18c,0xc4ffb2];
 const sun=[0x9d393a,0xce4f31,0xf79a24,0xffdf34,0xfff395];
 const plume=[spring,lilac,spring,lilac,rose,spring,rose,sun,rose,sun,sun];
 const sand=[0xe5bc78,0xe3bc73,0xffe1ac,0xe9ce8d];
 const planks=[0xd56a4e,0xd77e53,0xd6824e,0xe68e4f];
 const ridge=(x,z)=>max(field(bank,x,z),field(walk,x,z),field(spine,x,z));
 const turf=x=>ascentMix(choice(green),choice(goldTurf),min(1,round(x*.027)/8));
 // A tapered basalt shelf at every exposed edge. The lip, dark columns
 // and occasional suspended veins of ore share the exact grass boundary.
 function shore(m,poly){
  if(!poly.some(p=>p[2]>0))return;
  const land=poly.every(p=>p[2]>0)?poly:clip(poly,2,true);
  const edge=land.filter(p=>!p[2]),x=poly[0][0];
  if(!poly.every(p=>p[3]>0))surface(m,edge.length?x<160?0x8de595:0xede978:turf(x),land);
  if(edge.length===2){
   const [a,b]=edge;
   const wall=(c,y,h)=>quad(m,c,at(a,y),at(b,y),at(b,h),at(a,h));
   wall(x<160?0x116d6b:0x4d7b59,Y,-.264);
   const depth=p=>-3.56+1.22*sin(p[0]*1.951+p[1]*.501)+.88*cos(p[1]*.88-p[0]*.46);
   const A=at(a,-.264),B=at(b,-.264),C=at(b,depth(b)),D=at(a,depth(a));
   tri(m,choice([0x543777,0x6b4888,0x856299,0x916693,0x9c728f]),A,B,D);
   tri(m,choice([0x37295a,0x51427f,0x47365b]),B,C,D);
   if(random()<.34){
    const point=f=>[a[0]+f*(b[0]-a[0]),-.262,a[1]+f*(b[1]-a[1])];
    const v=point(.4),u=point(.7);
    const t=[v[0]+.19,-1.28-random()*1.6,v[2]+.17],bump=[v[0]-.08,-.31,v[2]-.1];
    tri(m,0xc9773b,v,bump,t);tri(m,0xffc667,bump,u,t);tri(m,0x68cca2,v,u,t)
   }
  }
  if(land.some(p=>p[3]>0))surface(m,choice(sand),clip(land,3,true),.027)
 }
 function deck(m,poly){
  if(!poly.some(p=>p[3]>0)||poly.every(p=>p[2]>0))return;
  let a=poly.every(p=>p[3]>0)?poly:clip(poly,3,true);
  const edge=a.filter(p=>!p[3]);
  if(edge.length===2){
   const [u,v]=edge;
   const side=(k,y,h)=>quad(m,k,at(u,y),at(v,y),at(v,h),at(u,h));
   side(bark,.024,-.136);side(tea,-.136,-.182);side(ink,-.182,-.294)
  }
  a=clip(a,2,false);if(a.length<3)return;
  surface(m,bark,a,.018);
  const row=floor(a.reduce((s,p)=>s+p[1],0)/a.length);
  const id=floor(a[0][0]/4),cz=row+.5;
  for(const sign of both){
   const pts=a.map(p=>[p[0],p[1],p[2],p[3],(p[1]-cz)*sign]);
   const side=clip(pts,4,true);
   if(side.length<3)continue;
   const shift=cz+sign*.25;
   const board=side.map(p=>[p[0],shift+(p[1]-shift)*.932]);
   surface(m,planks[(row*2+(sign+1)/2+id)&3],board,.023)
  }
  const cx=a.reduce((s,p)=>s+p[0],0)/a.length;
  const rim=a.filter(p=>p[3]===0);
  if(rim.length===2){
   const inset=p=>[.72*p[0]+.28*cx,.027,.72*p[1]+.28*cz];
   quad(m,0xffb260,at(rim[0],.027),at(rim[1],.027),inset(rim[1]),inset(rim[0]))
  }
 }
 const point=(x,z)=>[x,z,field(bank,x,z)+.001,field(walk,x,z)+.001];
 for(let z=0;z<H-1;z++)for(let x=0;x<W-1;x++){
  const a=point(x,z),b=point(x,z+1),c=point(x+1,z+1),d=point(x+1,z);
  if(max(a[2],a[3],b[2],b[3],c[2],c[3],d[2],d[3])<0)continue;
  const m=tile(x,z),cell=[a,b,c,d];
  const saddle=k=>(a[k]>0)===(c[k]>0)&&(b[k]>0)===(d[k]>0)&&(a[k]>0)!==(b[k]>0);
  if(saddle(2)||saddle(3)){
   const e=point(x+.5,z+.5);
   for(const patch of [[a,b,e],[b,c,e],[c,d,e],[d,a,e]]){
    shore(m,patch);deck(m,patch)
   }
  }else{shore(m,cell);deck(m,cell)}
  if(a[2]>1&&a[3]<-1&&random()<.61){
   const u=x+random()*.39,v=z+.37*random();
   for(let k=-1;k<2;k++)tri(m,k?0x67d584:0xb1eb96,[u-.073,.012,v],[u+k*.2,.103+.194*random(),v+.08],[u+.089,.012,v]);
   if(random()<.42)disk(m,choice([hot,blush,cream]),u,.154,v+.061,.119,.095,5)
  }else if(a[3]>3&&random()<.23)disk(m,choice([blush,pearl,0xffd88b]),x,.033,z,.08,.042,4)
 }
 function lamp(m,x,z,y,s=1){
  rod(m,ink,x,y-.09,z,.181,.28);
  rod(m,gold,x,y+.174,z,.198,.056);
  rod(m,s>0?0xff7288:0xff9b42,x,y+.23,z,.187,.344,.19,6);
  rod(m,s>0?0xffdfbb:hot,x,y+.308,z,.199,.16,.205,6);
  mound(m,berry,x,y+.574,z,.27,.17,.27)
 }
 // Loose tufts and windflowers sit at the outside rim, leaving each
 // stepping point clear even on a narrow zigzag.
 for(let x=1;x<W-1;x++)for(let z=1;z<H-1;z++){
  const b=field(bank,x,z);
  if(b<1||b>15||field(walk,x,z)>-2||field(spine,x,z)>-3||(x*5+z*3)%7>=2)continue;
  const m=tile(x,z),k=(x+2*z)%4,c=k%2?plume[nZone(x)][3]:0xffefba;
  for(let j=0;j<5;j++){
   const t=tau*j/5,u=sin(t),v=cos(t);
   tri(m,0xa2da87,[x,.02,z],[x+.34*u,.181,z+.34*v],[x+.144*v,.066,z-.144*u]);
   tri(m,c,[x-.086*v,.118,z+.086*u],[x+.175*u,.207,z+.175*v],[x+.086*v,.118,z-.086*u])
  }
  disk(m,hot,x,.163,z,.069,.069,5)
 }
 // A luminous line from the Wellspring to the last gate. Ivory panels
 // follow the continuous curve rather than stair-stepping at each tile.
 const p=(x,d,y=.038)=>[x,y,centre(x)+d];
 const slabTone=[0xe0d9f2,0xf8e9db,0xf6e1e5,0xffe8d9,0xe4e0ec,0xefdeee];
 for(let x=2;x<302;x++){
  const m=tile(x,centre(x));
  const slab=(a,b,k,h=.04,l=0,r=1)=>quad(m,k,p(x+l,a,h),p(x+l,b,h),p(x+r,b,h),p(x+r,a,h));
  slab(-2.717,2.717,slate,.037);
  for(let k=-2;k<=2;k++)slab(.889*k-.427,.889*k+.427,choice(slabTone),.041,.022,.978);
  for(const s of both){
   const v=centre(x)+s*2.665;
   const crossing=field(walk,x+.5,v)>-8;
   slab(s*2.193,s*2.72,crossing?ivory:ink,.043);
   slab(s*2.237,s*2.682,crossing?stone:gold,.044);
   slab(s*2.313,s*2.61,crossing?cream:velvet,.045,.013,.986);
   if(x%2===1)disk(m,hot,...p(x+.5,s*2.47,.049),.145,.1,4);
   const wall=(k,y,h)=>quad(m,k,p(x,s*2.71,y),p(x+1,s*2.71,y),p(x+1,s*2.71,h),p(x,s*2.71,h));
   wall(ivory,.043,-.117);wall(velvet,-.117,-.386);wall(gold,-.386,-.511);wall(ink,-.511,-.848)
  }
  slab(-.173,.173,bark,.044);slab(-.122,.122,gold,.047);slab(-.054,.054,hot,.051);
  if(x%3===0){
   disk(m,bark,...p(x,0,.053),.46,.378,4);
   disk(m,gold,...p(x,0,.056),.384,.318,4);
   disk(m,cream,...p(x,0,.059),.222,.171,4)
  }
 }
 const jewel=(m,k,x,y,z,r,h)=>{
  mound(m,k,x,y,z,r,h,r,4);mound(m,k,x,y,z,r,-h,r,4)
 };
 const spans=[];
 // Each of the ten rivals stands inside a separate cable suspension.
 for(let i=0;i<10;i++){
  const a=22+28*i,b=i===9?287:31+28*i;
  const x=24+28*i,z=route(x),m=tile(x,z);
  for(const [j,r,c] of [[0,1.506,ink],[1,1.407,gold],[2,1.28,oak],[3,1.136,slate],[4,.975,ink],[5,.433,gold],[6,.258,cream]])
   disk(m,c,x,.062+j*.0018,z,r,r,j<5?16:4);
  for(let j=0;j<8;j++)disk(m,hot,x+.871*sin(j*PI/4),.073,z+.871*cos(j*PI/4),.073,.073,4);
  for(const s of both){
   const arch=sheet(),metal=i===9?gold:stone;
   for(const x of [a,b]){
    const z=centre(x)+s*2.651;
    rod(arch,ink,x,-.93,z,.377,1.21,.315,6);
    rod(arch,slate,x,.237,z,.311,2.534,.223,6);
    rod(arch,metal,x,.336,z,.262,2.401,.23,6);
    for(const y of [.138,.51,2.416,2.687])rod(arch,gold,x,y,z,.352,.153,.369,6);
    jewel(arch,i<9?mint:hot,x,3.193,z,.359,.465)
   }
   const cable=x=>{
    const u=(x-a)/(b-a);
    return p(x,s*2.651,2.459-5.327*u*(1-u))
   };
   for(let x=a;x<b;x++){
    const l=cable(x),r=cable(x+1);
    girder(arch,l,r,.071,ink,metal);
    if(x!==a)girder(arch,p(x,s*2.651,.305),l,.024,tea);
    girder(arch,p(x,s*2.651,.294),p(x+1,s*2.651,.294),.058,bark,gold);
    if(x%2===1){
     const z=centre(x)+s*2.643;
     rod(m,oak,x,-1.36,z,.044,.67);
     jewel(m,hot,x,-1.57,z,.157,.254)
    }
   }
   const obj=shape([arch]);dynamic.add(obj);spans.push({a,b,s,obj})
  }
 }
 // Riven's optional duel takes place on an eight-point rose.
 {
  const x=294,z=33,m=tile(x,z);
  const point=(a,r,h)=>[x+sin(a)*r,h,z+cos(a)*r];
  for(const [j,r,c] of [[0,5.67,ink],[1,5.499,gold],[2,5.299,cream],[3,5.21,ink],[4,4.618,gold],[5,4.221,slate],[6,3.997,0x126772]])
   disk(m,c,x,.035+j*.003,z,r,r,32);
  for(let j=0;j<32;j++){
   const a=PI*j/16;
   disk(m,j%4?cream:gold,...point(a,4.915,.065),j%4?.079:.249,j%4?.079:.249,4);
   if(j%4)continue;
   const tip=point(a,j%8?3.015:3.942,.065),root=point(a,.35,.059);
   for(const s of both)tri(m,s===1?hot:tea,root,point(a+s*.386,1.422,.064),tip)
  }
  disk(m,ink,x,.068,z,.721,.721,12);disk(m,gold,x,.071,z,.545,.545,12);disk(m,cream,x,.073,z,.374,.374,12)
 }
 function bouquet(m,p,x,y,z,w,h,d,phase){
  const n=6;
  const v=(j,r,u)=>[x+r*w*sin(j*tau/n+phase),y+u*h,z+r*d*cos(j*tau/n+phase)];
  const top=[x-.147*w,y+h,z-.095*d],bottom=[x+.135*w,y-.608*h,z];
  for(let j=0;j<n;j++){
   const a=v(j,1,-.092),b=v(j+1,1,-.092),c=v(j+1,.73,.54),e=v(j,.73,.54);
   tri(m,p[random()>.8?1:0],a,b,bottom);
   quad(m,p[sin(j*tau/n+phase)>.15?1:2],a,b,c,e);
   tri(m,p[sin(j*tau/n+phase)>.15?2:3],e,c,top)
  }
 }
 // Separate decorative islets carry cisterns, wind-sculpted crowns or
 // lantern spires. Instances share geometry and disappear during closeups.
 const islets=[],falls=[],models=new Map(),clouds=[];
 function islet(x,z,y,s,kind){
  const n=nZone(x),palette=plume[n],index=kind*4+[spring,lilac,rose,sun].indexOf(palette);
  if(!models.has(index)){
   const m=sheet(),column=[0x28204a,0x403368,0x604782,0x805991,0xb77c9c],height=kind===1?8:0;
   for(let j=0;j<13;j++){
    const a=j*tau/13,u=1.738*sin(a),v=1.738*cos(a),h=.95+2.68*random();
    rod(m,choice(column),u,-h,v,.226,h,.562,4);
    if(j%4===0){
     girder(m,[1.29*u,-.38,1.29*v],[1.135*u,-h*.766,1.135*v],.034,gold);
     jewel(m,mint,1.135*u,-h*.811,1.135*v,.119,.206)
    }else if(j%3===0){
     const w=.841+random()*1.227;
     tri(m,0x277e6e,[1.252*u,0,1.252*v],[1.343*u,-w,1.343*v],[1.252*u+.167,0,1.252*v+.167])
    }
   }
   rod(m,0x372551,0,-4.271,0,.239,3.928,2,8);
   rod(m,0x105263,0,-.321,0,2.29,.342,2.312,10);
   rod(m,0x49bf83,0,.017,0,2.36,.151,2.211,10);
   disk(m,0x32a679,0,.187,0,2.133,2.133,10);
   for(let j=0;j<16;j++){
    const a=j*tau/16,u=1.846*sin(a),v=1.846*cos(a);
    if(kind===1&&v>.871)continue;
    mound(m,palette[3],u,.184,v,.19,.249+random()*.306,.21,4)
   }
   if(kind===0){
    girder(m,[0,.081,0],[.313,2.381,.086],.273,ink,bark);
    girder(m,[.313,2.27,.086],[-.382,3.34,0],.209,bark,berry);
    for(let j=0;j<7;j++){
     const a=tau*j/7,r=1.18+.561*random(),u=sin(a)*r,v=cos(a)*r,h=3.046+sin(a)*.789;
     girder(m,[.21,1.249,.031],[u,h,v],.121,bark,oak);
     bouquet(m,palette,u,h,v,1.3,1.073,1.27,a);
     for(let f=0;f<3;f++){
      const k=a+f*.37-.33,u=sin(k),v=cos(k),L=r+.99;
      tri(m,palette[3],[u*L-.189*v,h,v*L+.189*u],[u*L+.189*v,h,v*L-.189*u],[u*L,h-.468-random()*.59,v*L])
     }
    }
    bouquet(m,palette,-.391,4.339,.146,2.016,1.603,2.036,.412);
    bouquet(m,palette,.349,4.771,-.079,1.526,1.386,1.502,2.237);
    for(let j=0;j<14;j++){
     const a=j*2.39,r=.739+random()*.99,h=6.154-r*.464;
     tri(m,palette[4],[r*sin(a),h,r*cos(a)],[r*sin(a)+.167,h-.116,r*cos(a)],[r*sin(a)+.136,h+.133,r*cos(a)+.064])
    }
   }else if(kind===1){
    disk(m,mint,0,.195,0,1.68,1.68,10);disk(m,0x35bacb,0,.207,0,1.51,1.51,10);
    for(let j=0;j<7;j++){
     const u=(j-3)*.246,k=[0x94f8f6,0x33c9e2,0x2a94bf,0x1ba6c6,0x2476a7,0x42b5d4,0xb7fff5][j];
     const v=2.483+.066*sin(.816*j),d=.133;
     const edge=(i,y,z)=>[u+i*d,y,z];
     quad(m,k,edge(-1,.23,.76),edge(1,.23,.76),edge(1,.217,v),edge(-1,.217,v));
     quad(m,k,edge(-1,.217,v),edge(1,.217,v),edge(1,-.153,v+.547),edge(-1,-.153,v+.547));
     quad(m,k,edge(-1,-.153,v+.547),edge(1,-.153,v+.547),edge(1,-height,v+1.426),edge(-1,-height,v+1.426));
     const r=random()*.381+.219;
     mound(m,j%2?mint:cream,u,.236,v,r,.437*random(),r,6);
     mound(m,j%2?foam:ice,u,-height-.42,v+1.39,r*1.61,.986,r*1.828,6)
    }
    for(const side of both)girder(m,[side*.87,.218,2.339],[side*.87,-8.11,3.922],.064,mint)
   }else{
    rod(m,ink,0,.16,0,1.36,.491,1.403,8);
    rod(m,gold,0,.59,0,1.466,.126,1.466,8);
    rod(m,stone,0,.71,0,1.216,2.13,1.216,8);
    for(let j=0;j<8;j++){
     const u=sin(j*tau/8),v=cos(j*tau/8);
     girder(m,[u*1.21,.691,v*1.21],[u*1.21,2.79,v*1.21],.093,gold);
     const x=1.182*sin((j+.5)*tau/8),z=1.182*cos((j+.5)*tau/8);
     rod(m,ink,x,1.126,z,.222,1.18,.222,5);
     rod(m,hot,x*1.069,1.24,z*1.069,.184,.939,.184,5);
     mound(m,ink,x,2.299,z,.221,.252,.221,5)
    }
    rod(m,ink,0,2.737,0,1.56,.315,1.723,8);
    for(let j=0;j<4;j++){
     const r=[1.63,1.46,1.078,.729,.127];
     rod(m,palette[min(3,j+1)],0,3.05+.418*j,0,r[j],.427,r[j+1],8);
     rod(m,gold,0,3.057+.418*j,0,r[j]+.041,.046,r[j],8)
    }
    rod(m,ink,0,4.701,0,.093,.841);jewel(m,gold,0,5.4,0,.346,.53)
   }
   models.set(index,shape([m]))
  }
  const obj=models.get(index).clone();
  obj.position.set(x,y,z);obj.scale.setScalar(s);
  obj.rotation.y=kind===1?(x%28>14?.631:-.658):random()*tau;
  obj.visible=false;dynamic.add(obj);
  const item={x,z,y,s,kind,obj};
  islets.push(item);if(kind===1)falls.push(item)
 }
 for(let n=0;n<10;n++){
  const x=26+28*n;
  for(const v of [15,38,54,83,102,118]){
   const u=x+random()*1.93-.955,z=v+random()*6.639-3.31,s=.72+random()*.75;
   if(abs(z-centre(u))<10.8||ridge(u,z)>-44||(n===9&&z<78))continue;
   const type=v===38||v===102&&n%2===1?1:v===83||v===15&&n%2===0?2:0;
   islet(u,z,random()*4.914-.682,s,type)
  }
  for(const v of [-5,128.5]){
   const u=x-14+random()*11,z=v+random()*3,s=1.112+random()*.82;
   if(n!==9||z>0)islet(u,z,random()*6.124-.159,s,n%3)
  }
  if(n===9)continue;
  for(const v of [-17,143]){
   const m=tile(x,v),q=5+random()*7.2,y=4+random()*6;
   rod(m,ink,x,y-q,v,1.338,q,q*.769,8);
   rod(m,velvet,x,y-.256,v,q*.766,.741,q*.73,8);
   for(let j=-3;j<=3;j++){
    const u=x+.149*j*q,z=v+2*cos(j*2.34),h=1.2+q*(1-.26*abs(j)),r=.15*(7-abs(j));
    rod(m,0x503b70,u,y,z,r,h,r,5);
    mound(m,0x363558,u,y+h,z,r*1.317,r*3,r*1.317,5);
    rod(m,gold,u,y+h-1.167,z,r+.025,.233,r+.025,5)
   }
  }
 }
 // Beyond the compass rose, the spires of the Citadel break the bank
 // of cloud. It sits well off the walkable route, due north of Riven.
 {
  const x=294,z=-5,m=tile(x,z);
  rod(m,0x7d4163,x,-9,z,.618,10,8.61,12);
  rod(m,0x9c4660,x,.986,z,8.64,.542,8.898,12);
  rod(m,0xee9960,x,1.514,z,8.897,.295,8.693,12);
  rod(m,0x774364,x,1.801,z,8.631,.734,7.615,12);
  for(let i=-3;i<=3;i++){
   const u=x+i*2.064,v=z+1.177*abs(i),h=10.61-abs(i)*2.556,r=i?.926:1.956;
   rod(m,0x663551,u,2.402,v,r,h,r,6);
   rod(m,gold,u,h+2.106,v,r+.178,.264,r+.224,6);
   mound(m,0xa3485c,u,h+2.37,v,r+.272,2.29*r,r+.272,6);
   rod(m,0x914761,u,h+1.983+r*2.269,v,.111,.966);
   jewel(m,hot,u,h+2.916+r*2.27,v,.186,.333);
   for(let j=0;j<h-.66;j+=1.479){
    const y=3.069+j;
    for(const s of both)quad(m,cream,[u+.367*s-.142,y,v+r],[u+.367*s+.142,y,v+r],[u+.367*s+.142,y+.779,v+r],[u+.367*s-.142,y+.779,v+r])
   }
  }
  for(let j=0;j<22;j++){
   const a=j*tau/22,v=z+6.7;
   const arc=k=>[x+3.116*sin(k*tau/22),5.274+3.116*cos(k*tau/22),v];
   girder(m,arc(j),arc(j+1),.171,tea,gold);
   if(!(j%2))jewel(m,cream,x+3.55*sin(a),5.274+3.55*cos(a),v,.119,.269)
  }
  jewel(m,hot,x,5.274,z+7.261,.783,1.94)
 }
 // The atmospheric layers change with longitude. Wide colour bands,
 // clouds and the sun use the same triangles on WebGL and the CPU.
 const sky=new T.Group(),skyMaterial=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(sky);
 const skyLow=[0x16183d,0x292363,0x534580,0xa16e97,0xb87581];
 const skyPink=[0x62579b,0x9490da,0xdba8d7,0xffc8a8,0xffde9d];
 const skyWhite=[0xbbb5ed,0xded8ff,0xffe9ff,0xffedce,0xfffac4];
 const skyDeep=[0x121638,0x2c3575,0x4f51a1,0x905b93,0xe47774];
 const skyTint=[0x464281,0x8076bd,0xc48ebf,0xffaa8d,0xffcd85];
 const skyBands=sheet(),shades=[];
 function band(y,h,from,to,g){
  const a=83,step=24;
  const point=(i,v)=>[a*sin(i*tau/step),v,a*cos(i*tau/step)];
  const start=skyBands.v.length;
  for(let i=0;i<step;i++)quad(skyBands,cream,point(i,y),point(i,h),point(i+1,h),point(i+1,y));
  shades.push({start,end:skyBands.v.length,from,to,g})
 }
 band(-73,-27,skyLow,skyTint,.74);band(-27,-14,skyTint,skyPink,.38);band(-14,-8,skyTint,skyPink,.61);
 band(-8,-4,skyTint,skyPink,.8);band(-4,1,skyPink,skyWhite,.091);
 for(let j=0;j<9;j++)band(1+j*3,4+j*3,skyPink,skyDeep,.121+j*.092);
 band(28,82,skyDeep,skyLow,.11);
 const dome=shape([skyBands],true);dome.material=skyMaterial;sky.add(dome);
 const astral=sheet();
 // The solar disc glints through the gaps near the east end.
 for(const [k,r,d] of [[0xff9f78,13.68,72],[0xffbd77,11.391,71.87],[0xffdb82,9.552,71.74],[0xffffdc,8.13,71.59]]){
  const rim=j=>[d,7+r*cos(tau*j/40),-19+r*sin(tau*j/40)];
  for(let i=1;i<39;i++)tri(astral,k,rim(0),rim(i),rim(i+1))
 }
 for(let i=0;i<116;i++){
  const a=random()*tau,y=5+random()*26,r=.063+random()**3*.31;
  const x=68*sin(a),z=68*cos(a);
  if(x>58&&abs(z+18)<13)continue;
  const u=r*cos(a),v=r*sin(a);
  quad(astral,cream,[x,y+r*1.5,z],[x-u,y,z+v],[x,y-r*1.5,z],[x+u,y,z-v])
 }
 const sunMesh=shape([astral],true);sunMesh.material=skyMaterial;sky.add(sunMesh);
 // Cumulus wraps right around the lower hemisphere, including under
 // the causeways. Small movements give the clouds depth in flight.
 for(let layer=0;layer<3;layer++){
  const m=sheet(),r=[67,56,43][layer],y=[-6,-16,-27][layer];
  for(let j=0;j<15;j++){
   const a=tau*(j/15+layer*.07),h=y+random()*6.188,d=r+random()*5.889;
   const u=sin(a),v=cos(a),radius=9+random()*7.123;
   const point=(x,y,z)=>[(d+z)*u+x*v,y,(d+z)*v-x*u];
   for(let k=-2;k<=2;k++){
    const w=radius*(.32+random()*.39),off=k*radius*.49,t=h+(2-abs(k))*.76+random()*1.473;
    const edge=i=>point(off+w*sin(i*tau/6),t,w*cos(i*tau/6));
    const upper=i=>point(off+w*.707*sin(i*tau/6),t+w*.409,w*.707*cos(i*tau/6));
    const lower=i=>point(off+w*.61*sin(i*tau/6),t-4.4,w*.59*cos(i*tau/6));
    for(let j=0;j<6;j++){
     const p=edge(j),q=edge(j+1);
     tri(m,0xfefbf4,upper(j),upper(j+1),point(off-.114*w,t+w*.553,0));
     quad(m,0xefc3d8,p,q,upper(j+1),upper(j));
     quad(m,0xe5dafa,p,q,lower(j+1),lower(j));
     tri(m,0xbcabe6,lower(j),lower(j+1),point(off,t-6.282,0))
    }
   }
  }
  const o=shape([m],true);
  sky.add(o);
  const attr=o.geometry.attributes.color,regions=[[],[],[],[]];
  for(let j=0;j<attr.count;j++){
   const r=attr.getX(j);
   regions[r>.96?0:r>.84?1:r>.697?2:3].push(3*j)
  }
  clouds.push({o,regions,attr})
 }
 let lastSky=-200;
 const tint=new T.Color();
 function lightSky(x,t){
  const eye=min(304,max(0,x));
  for(let i=0;i<clouds.length;i++)clouds[i].o.rotation.y=.008*t*(i%2?-.4:1)+.0011*x*(i+1);
  if(abs(eye-lastSky)<.6)return;
  lastSky=eye;
  const attr=dome.geometry.attributes.color;
  for(const {start,end,from,to,g} of shades){
   const k=ascentMix(ascentGradient(from,eye),ascentGradient(to,eye),g);
   tint.setHex(k);
   for(let j=start;j<end;j+=3)tint.toArray(attr.array,j)
  }
  attr.needsUpdate=true;
  const horizon=ascentGradient(skyPink,eye),shade=ascentGradient(skyLow,eye),glint=ascentGradient(skyWhite,eye);
  sunMesh.position.y=-11.72+eye*.039;
  for(let i=0;i<3;i++){
   const {attr,regions}=clouds[i],day=eye/304;
   const tones=[ascentMix(horizon,glint,.61+day*.25),ascentMix(horizon,glint,.118+day*.321),ascentMix(shade,horizon,.577+day*.14),ascentMix(shade,horizon,.207+day*.186)];
   for(let j=0;j<4;j++){
    tint.setHex(tones[j]);
    for(const k of regions[j])tint.toArray(attr.array,k)
   }
   attr.needsUpdate=true
  }
 }

 for(let x=-64;x<=364;x+=5)for(let z=-64;z<=194;z+=5){
  const p=(x,z)=>[x,-18+2.71*sin(x*.189)*cos(z*.297)+1.72*cos(z*.736+x*.67),z];
  const k=ascentGradient(skyPink,x),t=ascentGradient(skyLow,x),h=ascentGradient(skyWhite,x);
  const tone=.2+.4*cos(x*.331+z*.45)+.26*sin(x*.268-z*.42);
  const m=tile(x,z);
  const c=ascentMix(t,k,min(.96,max(0,.434+.743*tone))),l=ascentMix(c,h,.193+.194*random());
  const a=p(x,z),b=p(x,z+5),u=p(x+5,z+5),v=p(x+5,z);
  tri(m,c,a,b,u);tri(m,l,u,v,a)
 }
 // Forked strikes beyond the western islets. The light cycles slowly,
 // with no camera flash and no flicker when motion is disabled.
 const lightning=[];
 for(const x of [7,37,65])for(const sign of both){
  const m=sheet();
  let a=[0,0,0];
  for(let j=0;j<7;j++){
   const b=[a[0]+(j%2?-2:1.9)*random(),a[1]-.457-random()*1.446,a[2]+.29];
   const p=[a[0]+.13,a[1],a[2]],q=[b[0]+.14,b[1],b[2]];
   quad(m,ice,a,p,q,b);tri(m,cream,b,q,[b[0]-.372,b[1]-.979,b[2]]);
   if(j===3)tri(m,foam,a,p,[a[0]+1.414,a[1]-1.739,a[2]-.49]);
   a=b
  }
  const bolt=shape([m],true);bolt.position.set(x,9.553+random()*4.218,centre(x)+sign*(19.582+4.168*random()));bolt.rotation.y=sign*.714;
  lightning.push(bolt);dynamic.add(bolt)
 }
 const wind=sheet(),petals=[],mist=[],origin=[0,0,0];
 const slot=k=>{
  const n=wind.v.length;quad(wind,k,origin,origin,origin,origin);return n
 };
 for(let j=0;j<153;j++)petals.push({offset:slot(choice([pearl,hot,cream,mint,0xffd5ad])),
  x:random()*34,z:random()*34,y:random()*12,r:.022+random()**2*.049});
 for(const fall of falls)for(let j=0;j<16;j++)mist.push({fall,offset:slot(j%2?mint:foam),d:1.39*(random()-.5),phase:random()});
 const motes=shape([wind],true),pos=motes.geometry.attributes.position,v=pos.array;
 motes.geometry.boundingSphere=new T.Sphere(new T.Vector3(153,3,61),208);
 motes.frustumCulled=false;dynamic.add(motes);
 function blade(i,x,y,z,w,h,u,f,tilt=0,dz=0){
  function vertex(a,b){
   v[i++]=x+a*w*u+b*tilt;v[i++]=y+h*b;v[i++]=z+a*w*f+b*dz
  }
  vertex(-1,0);vertex(-.16,-1);vertex(1,0);
  vertex(-1,0);vertex(-.12,1);vertex(1,0)
 }
 const repeat=(v,n)=>v-round(v/n)*n;
 function animate(t,cam,p,film,active){
  const eye=cam.position,m=cam.matrixWorld.elements;
  sky.visible=active&&!film?.nearLodge;motes.visible=active;
  const shot=!!film?.shot||film?.ride;
  for(const {obj,x,z,y,s,kind} of islets){
   const dx=x-eye.x,dz=z-eye.z,dy=y+(kind===1?-2:1.68)*s-eye.y,depth=-(dx*m[8]+dy*m[9]+dz*m[10]);
   const width=abs(dx*m[0]+dz*m[2]);
   const block=depth<(shot?21:11)&&width<3.39*s+(shot?1.44:.643);
   obj.visible=active&&!block&&dx*dx+dz*dz<54**2&&depth>-3.1*s
  }
  for(const {obj,a,b,s} of spans){
   const dx=eye.x-(a+b)*.5,dz=eye.z-centre(eye.x)-s*2.645;
   obj.visible=active&&dx*dx+dz*dz<43**2&&!(abs(dx)<(b-a)/2+8.9&&abs(dz)<4.33&&dz*s>-.6)
  }
  for(let i=0;i<lightning.length;i++){
   const bolt=lightning[i],f=sin(.751*t+i*1.49);
   bolt.visible=active&&eye.x<81&&bolt.position.distanceToSquared(eye)>15*15&&f>.5;
   if(bolt.visible)bolt.scale.x=(f-.5)*2
  }
  if(!active)return;
  sky.position.copy(eye);lightSky(eye.x,t);
  for(const f of petals){
   const a=f.x+1.71*t;
   const x=repeat(f.x+1.42*t+.51*sin(a)-eye.x,34),z=repeat(f.z+.74*cos(.78*a)-eye.z,34);
   const y=repeat(f.y-t*(.46+f.r*5)-eye.y,12);
   const k=max(0,min(1,(x*x+z*z-6)*.076,(17-max(abs(x),abs(z)))*.48,(6-abs(y))*.7));
   const w=f.r*k;
   blade(f.offset,eye.x+x,eye.y+y,eye.z+z,w,w*.648*sin(a*2),m[0],m[2],w*cos(a)*.72,.31*w*cos(a))
  }
  for(const {fall,offset,d,phase} of mist){
   const k=(t*.845+phase)%1,u=sin(fall.obj.rotation.y),v=cos(fall.obj.rotation.y);
   const a=(3.126+k*.935)*fall.s,b=fall.s*d;
   blade(offset,fall.x+u*a+v*b,fall.y+fall.s*(.021-k*7.987),fall.z+v*a-u*b,fall.obj.visible?.056*fall.s:0,.439*fall.s,v,-u)
  }
  pos.needsUpdate=true
 }
 const sections=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 function buildSection(part){
  const size=part.length/10*9,vertices=new Float32Array(size),colors=new Float32Array(size);
  let n=0;
  for(const a of part.blocks){
   for(let i=0;i<a.length&&n<size;i+=10){
    const k=a[i];
    if(!paint.has(k))paint.set(k,new T.Color(k).toArray());
    const rgb=paint.get(k);
    for(let j=0;j<9;j++){vertices[n]=a[i+1+j];colors[n++]=rgb[j%3]}
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.computeVertexNormals();geo.boundingSphere=part.sphere;
  const chunk=new T.Mesh(geo,mat);chunk.name='Dawn Ascent';dynamic.add(chunk);return chunk
 }
 for(const part of pieces.values()){
  if(!part.length)continue;
  const bounds=new T.Box3(new T.Vector3(...part.lo),new T.Vector3(...part.hi));
  part.sphere=bounds.getBoundingSphere(new T.Sphere());sections.push(part)
 }
 pieces.clear();
 return (t,p,cam,film)=>{
  const active=film?.page!=='arrival'&&film?.page!=='gate';
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const part of sections){
    const s=part.sphere,d=cam.position.distanceToSquared(s.center);
    const show=active&&d<(44+s.radius)**2&&frustum.intersectsSphere(s);
    if(show&&!part.mesh)part.mesh=buildSection(part);
    if(!part.mesh)continue;
    part.mesh.visible=show;
    if(d>(66+s.radius)**2){
     dynamic.remove(part.mesh);part.mesh.geometry.dispose();part.mesh=null
    }
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film,active)
 }
};
})();
;

// ascent-props.js
// The Fourth Knock. Each ridge holds its own memory, with the sky docks
// below it. Puzzle progress drives the models through the same card state.
window.makeAscentProps=function(base,helper){
 'use strict';
 const {batch,dynamic,world}=helper,anchors=new Map();
 function landmark(g,x,z,w,d,h){
  const own=helper.landmark(g,x,z,w,d,h);
  anchors.set(own,{x,z});return own
 }
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x152044,night=0x292653,slate=0x5a5b8b,stone=0x989ace,pearl=0xebe8ff,
  coral=0xf36468,wine=0x65314e,wood=0x934451,amber=0xdc723d,gold=0xffba53,
  lemon=0xffea88,ivory=0xffefd8,white=0xfffffb,pink=0xff99bf,blush=0xffddea,
  navy=0x174574,blue=0x2680b3,sky=0x57befa,deep=0x115463,jade=0x149686,mint=0x55f6cc,ice=0xceffff,
  iris=0x6954a7,lilac=0xbf93ff;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function mesh(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>mesh(g,cube,c,...args),orb=(g,c,...args)=>mesh(g,ball,c,...args),gem=(g,c,...args)=>mesh(g,cut,c,...args);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function pipe(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return mesh(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,h=.05,n=12)=>pipe(g,c,x,y,z,r,h,1,n).rotateX(PI/2);
 function hoop(g,c,x,y,z,r,d=.068,n=16){
  const k='ring'+n+'_'+d/r;
  if(!tubes.has(k))tubes.set(k,new T.TorusGeometry(1,d/r,4,n));
  return mesh(g,tubes.get(k),c,x,y,z,r,r,r)
 }
 const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
 const took=(f,i)=>f?.n===i&&f.page==='entry';
 const progress=(p,f,i,d=1)=>p.step>i?took(f,i)?ease(f.age/d):1:0;
 const press=(f,i,j)=>f?.n===i&&f.last===j?1-ease(f.moveAge/.63):0;
 function animate(g,own,x,y,z,fn){
  const m=batch(g);dynamic.add(m);
  x+=anchors.get(own).x;z+=anchors.get(own).z;
  m.position.set(x,y,z);
  updates.push((t,p,cam,film,save)=>{
   m.visible=own.visible&&abs(x-cam.position.x)<45&&abs(z-cam.position.z)<45;
   if(m.visible)fn(m,t,p,film,x,y,z,save)
  })
 }
 function paw(g,x,y,z,r,c){
  orb(g,c,x,y-r*.18,z,.48*r,.36*r,.102*r);
  for(const d of both){
   orb(g,c,x+d*r*.274,y-r*.29,z,.322*r,.314*r,.1*r);
   orb(g,c,x+d*r*.242,y+r*.472,z,.185*r,.247*r,.082*r);
   orb(g,c,x+d*r*.635,y+r*.257,z,.149*r,.212*r,.074*r).rotateZ(-.37*d)
  }
 }
 const phase=(p,f,i,n)=>f?.n===i&&f.page!=='entry'?f.notes?.length||0:p.step>i?n:0;
 const bronze=0xae572c,teal=0x065b77,rust=0x943652,ruby=0xd7264b,skin=0xffba88;
 const signal=[mint,lilac,jade,coral,sky,ruby,gold,mint,lemon,gold];
 const point=o=>Array.isArray(o)?o:[o.x,o.y];
 function tri(g,c,a,b,d){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...a,...d,...b],3));
  geo.computeVertexNormals();mesh(g,geo,c,0,0,0)
 }
 function star(g,x,y,z,r,c=lemon){
  for(let i=0;i<4;i++)gem(g,c,x,y,z,.21*r,(i%2?.72:1)*r,.16*r).rotateZ(i*PI*.25);
  orb(g,white,x,y,z+.12*r,.18*r)
 }
 function coin(g,x,y,z,r,c){
  disc(g,ink,x,y,z,r,.151);
  disc(g,gold,x,y,z+.083,r*.879,.074);
  disc(g,c,x,y,z+.13,r*.706,.062)
 }
 function frame(g,x,z,h,c){
  pipe(g,night,x,h*.5,z,.217,h,.86);
  for(const y of [.641,.864,h-.231,h])pipe(g,y===h?gold:amber,x,y,z,.271,.121);
  box(g,c,x,h*.5+.27,z+.193,.079,h-.86,.031);
  gem(g,c,x,h+.297,z,.184,.356,.184)
 }
 function mount(i,g,h){
  const [x,z]=point(world.stops[i]);
  box(g,ink,0,.128,0,4.887,.208,4.719);
  box(g,gold,0,.238,0,4.823,.07,4.651);
  box(g,slate,0,.337,0,4.701,.143,4.576);
  box(g,night,0,.414,0,4.571,.058,4.443);
  for(const side of both){
   for(const d of both){
    pipe(g,bronze,side*2.12,.401,d*2.072,.263,.222);
    pipe(g,gold,side*2.12,.549,d*2.072,.245,.108,.67);
    gem(g,signal[i],side*2.12,.714,d*2.072,.131,.211,.131)
   }
   box(g,pearl,side*2.199,.482,0,.067,.069,4.14);
   beam(g,amber,0,.468,.397,side*2.168,.468,2.101,.055)
  }
  box(g,stone,0,.169,2.298,2.821,.294,.378);
  box(g,pearl,0,.322,2.304,2.839,.086,.391);
  box(g,gold,0,.195,2.515,2.093,.122,.041);
  const own=landmark(g,x,z-3,4.91,4.923,h);
  const icon=group();
  for(let j=-2;j<=2;j++)gem(icon,j?signal[i]:white,.272*j,0,0,.091,.138,.074);
  animate(icon,own,0,.54,2.336,(m,t,p)=>{m.visible=p.step>=i;m.scale.y=p.step===i?.821+.241*sin(t*4):1});
  return own
 }
 function notes(g,n,count,y,z,spacing){
  for(let j=0;j<count;j++)coin(g,(j-(count-1)/2)*spacing,y,z,.173,ink);
  return own=>{
   for(let j=0;j<count;j++){
    const a=group();
    star(a,0,0,0,.145,j===count-1?lemon:mint);
    animate(a,own,(j-(count-1)/2)*spacing,y,z+.175,(m,t,p,f)=>{
     m.visible=phase(p,f,n,count)>j;
     m.rotation.z=t*.66+j
    })
   }
  }
 }
 function key(g){
  for(const side of both){
   for(let i=0;i<3;i++){
    const x=side*(2.001-i*.211),y=.91-i*.47;
    tri(g,gold,[.428*side,.254,0],[x,y,0],[x*.854,y-.434,.034]);
    tri(g,amber,[.428*side,.254,0],[x*.854,y-.434,.034],[.438*side,-.523,.002]);
    beam(g,lemon,side*.454,.235,.049,x,y,.043,.043)
   }
  }
  pipe(g,gold,0,-1.202,0,.139,1.539);
  box(g,lemon,.038,-1.205,.127,.052,1.513,.03);
  for(let i=0;i<2;i++)box(g,gold,.219,-1.741+i*.317,0,.59-i*.151,.198,.182);
  coin(g,0,0,0,.958,navy);
  hoop(g,lemon,0,0,.15,.692,.039);
  for(let j=0;j<8;j++)gem(g,amber,.796*sin(j*PI/4),.796*cos(j*PI/4),.142,.066,.092,.065).rotateZ(-j*PI/4)
 }
 // Key cradle. The last beat turns towards the shore the player remembers.
 {
  const g=group(),k=group(),flare=group(),sunlit=group(),ring=group();
  for(const side of both)frame(g,side*2.014,-1.071,2.822,gold);
  for(const [j,c] of [ink,bronze,gold,navy,mint,deep].entries())pipe(g,c,0,.491+j*.081,0,1.947-.124*j,.101,1,20);
  const lights=notes(g,0,4,.771,1.587,.518),own=mount(0,g,5.112);lights(own);
  key(k);star(flare,0,0,0,.53,mint);star(sunlit,0,0,0,.53,lemon);hoop(ring,ice,0,0,0,1,.02,24);
  const action=(t,f)=>f?.n===0&&f.page!=='arrival'?f.page==='entry'?f.age:f.moveAge:t%3.65;
  for(const [model,z] of [[k,.023],[flare,.239],[sunlit,.239]])animate(model,own,0,3.526,z,(m,t,p,f,x,y,w,save)=>{
   const home=f?.home??save.kiln.call==='home';
   m.visible=model===k||model===(home?sunlit:flare);
   const u=action(t,f),tap=1-ease(u/.481);
   m.position.y=y+.096*sin(t*2.39)-.374*sin(PI*tap)-.23*(1-progress(p,f,0));
   m.rotation.z=(home?-1:1)*.139*sin(PI*tap)+.043*cos(1.56*t)
  });
  animate(ring,own,0,3.42,.169,(m,t,p,f)=>{
   const q=action(t,f);m.visible=q<.617;m.scale.setScalar(.982+.974*ease(q/.617))
  })
 }
 // The three relay towers share a sun dial but each has its own signal.
 function crest(g,i,c){
  if(i===1){
   for(const b of both)tri(g,c,[b*.419,.056*b,0],[-b*.407,-b*.832,0],[-b*.091,.066*b,0]);
   box(g,c,0,0,0,.772,.117,.055)
  }else if(i===4){
   tri(g,c,[0,.891,0],[-.478,-.033,0],[.478,-.033,0]);
   disc(g,c,0,-.187,0,.501,.099);
   orb(g,sky,.162,-.281,.067,.192,.216,.061);
   star(g,-.214,.097,.09,.16,white)
  }else{
   star(g,0,0,0,.921,c);
   coin(g,0,0,.106,.42,gold);disc(g,ivory,0,0,.291,.221)
  }
 }
 for(const [i,c] of [[1,lilac],[4,mint],[8,lemon]]){
  const g=group(),halo=group(),ray=group(),flame=group(),lift=group();
  const wall=i===1?iris:i===4?teal:rust;
  for(const side of both){
   frame(g,side*1.417,-.333,3.857,c);
   frame(g,side*2.191,-.346,2.374,gold);
   beam(g,bronze,side*1.347,3.079,-.351,side*2.466,4.657,-.351,.221);
   beam(g,gold,side*2.466,4.657,-.351,side*2.172,5.469,-.351,.176);
   orb(g,c,side*2.172,5.452,-.351,.223);
   coin(g,side*2.198,2.318,-.114,.329,c)
  }
  pipe(g,wall,0,2.012,-.131,1.548,3.288,.839,12);
  for(const [y,r,k] of [[.583,1.76,bronze],[.819,1.689,gold],[3.081,1.401,bronze],[3.288,1.772,gold],[3.524,1.533,night]])pipe(g,k,0,y,-.131,r,.233,.97,12);
  for(let j=-2;j<=2;j++){
   const z=1.368-.099*j*j;
   box(g,navy,j*.421,1.998,z,.291,1.842,.176);
   box(g,c,j*.421,1.982,z+.091,.137,1.731,.046);
   gem(g,white,j*.421,2.786,z+.118,.081,.161,.055)
  }
  coin(g,0,4.678,.155,1.499,ink);
  hoop(g,lemon,0,4.678,.338,1.088,.053,28);
  for(let j=0;j<16;j++){
   const a=j*PI/8;
   const len=j%4?.433:.637;
   gem(halo,i===4?mint:j%2?gold:lemon,1.614*sin(a),1.614*cos(a),0,.221,len,.132).rotateZ(-a);
   orb(g,j%4?bronze:c,1.253*sin(a),4.678+1.253*cos(a),.329,.087)
  }
  const symbol=group();crest(symbol,i,c);g.add(symbol);symbol.position.set(0,4.678,.393);
  crest(flame,i,white);
  pipe(ray,c,0,.5,0,.164,1,.438,8);pipe(ray,ivory,0,.5,.087,.083,1,.644,8);
  star(lift,0,0,0,.416,c);
  const own=mount(i,g,7.343);
  animate(halo,own,0,4.678,.111,(m,t,p,f)=>m.rotation.z=.095*sin(t*.928)+progress(p,f,i,1.7)*PI*.5);
  animate(flame,own,0,4.678,.48,(m,t,p,f)=>{
   const q=progress(p,f,i);m.visible=q>0;m.scale.setScalar(.843*q)
  });
  animate(ray,own,0,6.189,-.252,(m,t,p,f)=>{
   const q=progress(p,f,i,1.53);m.visible=q>.007;m.scale.y=.01+q*12.2
  });
  animate(lift,own,0,4.678,.49,(m,t,p,f,x,y)=>{
   const q=progress(p,f,i);m.visible=q>.012;
   m.position.x=x+1.27*cos(t*1.57);m.position.y=y+1.27*sin(t*1.57);m.rotation.z=t
  });
  if(i===4)for(const side of both){
   const mist=group(),cascade=group();
   for(let j=0;j<4;j++){
    box(cascade,j%2?sky:blue,.109*j,-1.19,0,.128,2.491,.158);
    orb(mist,j%2?ice:mint,.143*j,-.124*sin(j),0,.232,.152,.193)
   }
   animate(cascade,own,side*1.854-.164,3.019,.688,(m,t,p,f)=>{
    const k=progress(p,f,i,.923);m.scale.y=.103+.897*k;m.rotation.x=-.134
   });
   animate(mist,own,side*1.854-.207,.572,1.051,(m,t,p,f,x,y)=>{
    m.visible=p.step>i;m.scale.y=.694+.322*sin(t*7);m.position.y=y+.076*sin(t*4.6+side)
   })
  }
 }
 // Roof garden. A lens runs on six notches. The image inside the reticle
 // is a miniature roof, including the children's shared scanner.
 {
  const g=group(),lens=group(),scan=group(),garden=group();
  box(g,teal,0,1.454,-.22,3.664,2.18,2.006);
  box(g,gold,0,2.44,-.22,3.953,.152,2.231);
  box(g,pearl,0,2.539,-.22,4.022,.095,2.312);
  for(let i=-3;i<=3;i++){
   box(g,navy,i*.476,1.546,.842,.365,1.239,.098);
   box(g,i?sky:mint,i*.476,1.555,.904,.251,1.114,.07);
   gem(g,i===0?lemon:stone,i*.476,.761,1.26,.159,.146,.05)
  }
  for(const side of both){
   frame(g,2.057*side,-.882,3.32,jade);
   for(let i=0;i<4;i++){
    const x=side*(1.906+.264*cos(i*PI*.5)),z=.728+.368*sin(i*PI*.5);
    pipe(g,jade,x,1.494,z,.088,2.085);
    orb(g,i%2?jade:mint,x,2.493,z,.288,.336,.254);gem(g,i%2?pink:coral,x,2.793,z,.179,.251,.138)
   }
   const kid=group(garden,.68*side,2.562,0),dark=side<0?teal:rust,color=side<0?mint:amber;
   kid.rotation.y=-side*.439;
   for(const j of both){
    box(kid,ink,j*.148,.236,0,.181,.468,.211);
    box(kid,pearl,j*.151,.086,.052,.221,.139,.346);
    beam(kid,dark,j*.23,.829,0,j*.254,.574,.225,.18);
    orb(kid,skin,j*.248,.572,.212,.101)
   }
   box(kid,color,0,.691,0,.462,.526,.334);box(kid,ruby,0,.964,0,.56,.138,.419);
   beam(kid,ruby,0,.97,0,side*.747,.821,-.18,.151,.084);
   beam(kid,ruby,side*.721,.821,-.18,side*1.043,.989,-.291,.13,.082);
   orb(kid,skin,0,1.27,0,.418,.448,.376);
   orb(kid,dark,0,1.422,-.064,.496,.444,.402);
   for(let j=-1;j<=1;j++)gem(kid,j?dark:color,j*.257,1.638,.216,.237,.312,.172).rotateZ(.338*side);
   for(const j of both){
    orb(kid,ink,j*.151,1.246,.34,.038,.077,.029);
    orb(kid,white,j*.151,1.269,.366,.019)
   }
  }
  box(garden,ink,0,3.19,.239,.397,.481,.336);box(garden,mint,0,3.22,.412,.331,.294,.054);
  star(scan,0,0,0,.29,white);
  hoop(lens,bronze,0,0,0,1.627,.114,32);hoop(lens,gold,0,0,.071,1.609,.071,32);
  for(const s of both)for(const d of both){
   box(lens,mint,1.282*s,.879*d,.141,.37,.072,.072);
   box(lens,mint,1.432*s,.755*d,.141,.072,.295,.072)
  }
  beam(lens,amber,0,-1.611,0,0,-2.39,0,.118);
  gem(lens,lemon,0,-2.514,0,.143,.169,.128);
  const own=mount(2,g,5.077);
  animate(lens,own,0,3.226,1.291,(m,t,p,f,x)=>{
   const correct=f?.home?3:4,pos=f?.page==='focus'?f.level:p.step>2?correct:1;
   m.position.x=x+(pos-correct)*.386
  });
  animate(garden,own,0,0,0,(m,t,p,f)=>{
   const k=progress(p,f,2);
   m.position.y=-.183*(1-k);m.rotation.y=.05*sin(2.7*t)
  });
  animate(scan,own,0,3.544,.514,(m,t,p,f)=>{
   const a=f?.page==='focus'?f.level===(f.home?3:4):p.step>2;
   m.visible=a;m.scale.setScalar(.954+.265*sin(3.1*t));m.rotation.z=t
  })
 }
 // Counterweighted rescue car on two rails.
 {
  const g=group(),car=group(),catcher=group();
  for(const side of both){
   frame(g,side*2.139,0,4.913,gold);
   box(g,slate,side*1.789,2.807,-.3,.192,4.491,.166);
   for(let i=0;i<7;i++)box(g,i===4?mint:ivory,side*1.939,1.549+i*.374,.274,i===4?.704:.342,.078,.176);
   pipe(car,amber,side*.526,1.174,0,.066,.673);
   coin(car,side*.526,1.57,0,.24,navy);
   coin(g,side*2.084,4.797,.134,.22,bronze)
  }
  box(g,bronze,0,4.738,-.104,4.312,.194,.275);
  box(g,gold,0,4.856,-.104,4.463,.082,.271);
  box(car,ruby,0,0,0,2.938,1.796,1.232);
  box(car,gold,0,.832,0,3.146,.121,1.424);
  box(car,ink,0,-.911,0,2.768,.193,1.103);
  for(let j=-1;j<=1;j++){
   const x=j*.912;
   box(car,navy,x,.197,.627,.862,.99,.112);
   box(car,j?sky:mint,x,.221,.691,.726,.82,.046);
   beam(car,ice,x-.266,.08,.721,x+.243,.53,.721,.053);
   box(car,wine,x,-.437,.632,.678,.072,.043)
  }
  coin(car,0,-.59,.662,.366,ruby);star(car,0,-.59,.85,.209,white);
  pipe(catcher,amber,0,0,0,.047,.696);hoop(catcher,gold,0,-.458,0,.172,.048);
  const own=mount(3,g,5.768);
  const carPose={x:0,y:0,a:0};
  animate(car,own,0,1.923,0,(m,t,p,f,x,y)=>{
   const q=progress(p,f,3,.896),level=f?.page==='cable'?f.level:p.step>3?4:1;
   m.position.y=y+.372*(level-1)+.065*sin(2*t)*(1-q);
   m.rotation.z=.073*sin(t*2.97)*(1-q);
   m.position.x=x+.187*sin(t*2.97)*(1-q);
   carPose.x=m.position.x-x;carPose.y=m.position.y;carPose.a=m.rotation.z
  });
  for(const side of both){
   const cable=group();
   box(cable,ink,0,.5,0,.095,1,.078);box(cable,gold,0,.5,.056,.048,1,.032);
   animate(cable,own,0,0,.115,(m,t,p,f,x)=>{
    const {x:u,y:v,a}=carPose;
    const left=u+.526*side*cos(a)-1.57*sin(a),low=v+.526*side*sin(a)+1.57*cos(a);
    const dx=2.084*side-left,dy=4.797-low;
    m.position.x=x+left;m.position.y=low;m.rotation.z=-Math.atan2(dx,dy);m.scale.y=Math.hypot(dx,dy)
   })
  }
  animate(catcher,own,1.156,1.721,.173,(m,t,p,f,x,y)=>{
   const q=progress(p,f,3);
   m.visible=q>0;m.position.y=y-.323*q;m.rotation.z=.315*sin(t*3.04)*(1-q*.786)
  })
 }
 // Folded paper fleet. The red sail climbs as each wing catches a breeze.
 {
  const g=group(),boat=group();
  for(const side of both){
   frame(g,side*2.159,-.662,1.971,mint);
   for(let j=0;j<4;j++)beam(g,j%2?ice:sky,side*(.126+j*.064),.832+j*.122,.716,side*(1.53+j*.12),1.012+.248*j,.716,.084);
   const bow=[side*1.686,.675,0],keel=[side*.766,-.32,0],mast=[0,0,.537];
   tri(boat,side<0?ivory:blush,bow,keel,mast);
   tri(boat,pearl,bow,keel,[0,0,-.533]);
   tri(boat,white,bow,mast,[0,.393,0]);
   beam(boat,gold,...bow,...mast,.049)
  }
  tri(boat,lemon,[-.764,-.32,0],[.764,-.32,0],[0,0,.537]);
  pipe(boat,wood,0,1.362,0,.062,2.657);orb(boat,gold,0,2.724,0,.117);
  tri(boat,ruby,[.067,2.501,0],[1.217,.873,.192],[.068,.379,0]);
  tri(boat,coral,[.067,2.501,0],[1.217,.873,.192],[1.062,1.447,.134]);
  tri(boat,ivory,[-.071,2.108,0],[-1.269,.674,.152],[-.074,.456,0]);
  paw(boat,.433,1.081,.183,.319,ivory);
  const lights=notes(g,5,4,.689,1.881,.465),own=mount(5,g,5.293);lights(own);
  animate(boat,own,0,1.56,.11,(m,t,p,f,x,y,z)=>{
   const q=progress(p,f,5,1.783),n=phase(p,f,5,4),tilt=press(f,5,0)-press(f,5,2);
   m.position.set(x+q*.476,y+q*.754+.091*sin(t*2.441)+n*.071,z-q*1.1);
   m.rotation.z=.309*tilt+.059*sin(2.792*t);m.rotation.y=q*.533+.119*cos(t*1.501);
   m.scale.setScalar(1-.186*q)
  })
 }
 // Sound archive. A movable needle reads the wax cylinder above its tag.
 {
  const g=group(),roll=group(),needle=group(),song=group();
  box(g,wood,0,1.067,0,4.497,1.107,2.401);
  box(g,gold,0,1.544,0,4.652,.162,2.498);
  for(const side of both){
   frame(g,side*2.026,-.197,2.926,bronze);
   coin(g,side*2.022,2.65,.064,.287,ink);
   coin(g,side*1.873,.997,1.202,.197,amber)
  }
  for(let i=-6;i<=6;i++){
   box(g,i===3?lemon:pearl,i*.21,3.658,-.454,.061,i===3?.574:.313,.121);
   if(!(i%3))gem(g,i===3?mint:lemon,i*.21,3.946,-.454,.061,.117,.061)
  }
  beam(g,wood,-1.794,3.522,-.463,1.813,3.522,-.463,.141);
  pipe(roll,amber,0,0,0,.767,3.294,1,16).rotateZ(PI*.5);
  for(let i=-12;i<=12;i++)pipe(roll,i%2?bronze:gold,i*.124,0,0,.779,.033,1,16).rotateZ(PI*.5);
  for(const k of both){
   pipe(roll,bronze,k*1.642,0,0,.882,.157,1,16).rotateZ(PI*.5);
   pipe(roll,gold,k*1.756,0,0,.682,.126,1,16).rotateZ(PI*.5);
   pipe(roll,ink,k*1.889,0,0,.166,.425).rotateZ(PI*.5)
  }
  for(let i=0;i<9;i++){
   const a=tau*i/9;
   beam(roll,i%2?gold:lemon,-1.482,.771*sin(a),.771*cos(a),1.48,.771*sin(a),.771*cos(a),.031)
  }
  // Inset brass lettering, matching the handwritten "VEYR 9" label.
  box(g,bronze,0,1.031,1.226,2.433,.812,.119);box(g,ivory,0,1.031,1.292,2.32,.693,.054);
  ['101101101101010','111100110100111','101101010010010','110101110101101','111101111001111'].forEach((glyph,i)=>{
   for(let j=0;j<15;j++)if(glyph[j]==='1')box(g,wine,(i-2)*.407+(j%3-1)*.103+(i===4?.087:0),1.031+(2-Math.floor(j/3))*.106,1.339,.108,.109,.043)
  });
  beam(needle,gold,0,0,0,0,.107,1.339,.091);
  beam(needle,lemon,0,.107,1.339,0,-.623,1.542,.088);
  coin(needle,0,-.622,1.583,.169,ruby);
  gem(needle,mint,0,.188,.052,.171,.347,.118);
  const horn=group(g,-1.681,3.152,-.416);horn.rotation.z=.612;horn.rotation.x=.386;
  pipe(horn,gold,0,.477,0,.189,1.091,3.475,12);
  pipe(horn,bronze,0,1.031,0,.702,.087,1,12);
  pipe(horn,wine,0,1.082,0,.604,.043,1,12);
  pipe(horn,ink,0,1.105,0,.352,.031,1,12);
  for(let j=0;j<4;j++)gem(song,j%2?ice:mint,j*.271,0,.092,.056,.211+.076*cos(j),.081);
  const own=mount(6,g,4.859);
  animate(roll,own,0,2.585,0,(m,t,p,f)=>{m.rotation.x=p.step>6?t*2.34:(f?.page==='voice'?f.level:6)*.464});
  animate(needle,own,0,3.586,-.435,(m,t,p,f,x)=>{m.position.x=x+((f?.page==='voice'?f.level:p.step>6?9:6)-6)*.21});
  animate(song,own,-2.647,4.202,.441,(m,t,p,f,x,y)=>{
   m.visible=p.step>6;m.scale.y=.765+.614*sin(t*5.6);
   m.position.y=y+.457*((t*.934)%1)
  })
 }
 // Mist on the glass. The paw, hand and miniature key respond separately.
 {
  const g=group(),hand=group(),claw=group(),token=group();
  for(const side of both){
   frame(g,side*2.225,0,4.526,gold);
   beam(g,gold,side*2.154,4.398,0,0,4.832,0,.166)
  }
  box(g,navy,0,2.563,0,4.337,3.793,.481);
  box(g,teal,0,2.56,.248,4.107,3.594,.042);
  for(let j=-2;j<=2;j++)beam(g,blue,j*.736-.47,.796,.285,j*.736+.468,4.341,.285,.097,.028);
  for(const side of both)box(g,gold,0,2.579+1.846*side,.287,4.441,.093,.088);
  orb(hand,skin,0,0,0,.506,.654,.221);
  beam(hand,skin,0,-.109,0,-.233,-.973,0,.581,.249);
  for(const [x,y,u,v] of [[-.337,.32,-.671,.863],[-.181,.456,-.358,1.182],[.037,.514,.062,1.308],[.239,.354,.419,1.162],[.266,-.076,.781,.488]]){
   beam(hand,skin,x,y,0,u,v,0,.175,.144);
   orb(hand,skin,u,v,0,.107,.117,.092)
  }
  beam(hand,ruby,-.212,-.801,.059,-.344,-1.412,.063,.744,.271);
  beam(hand,gold,-.164,-.664,.062,-.192,-.811,.068,.753,.276);
  orb(claw,jade,0,0,0,.656,.706,.228);
  for(const [x,y] of [[-.684,.313],[-.304,.898],[.269,.956],[.707,.508]]){
   beam(claw,mint,0,-.211,0,x,y,0,.281,.162);
   orb(claw,navy,x,y,0,.198,.212,.138);
   gem(claw,ink,x+.036,y+.215,0,.116,.231,.101).rotateZ(-.322);
   orb(claw,ice,x-.037,y+.044,.135,.049)
  }
  beam(claw,teal,.04,-.305,.041,.593,-1.461,.043,.844,.343);
  beam(claw,gold,.189,-.565,.058,.293,-.832,.042,.911,.452);
  coin(claw,.276,-.746,.304,.191,sky);
  key(token);
  const light=notes(g,7,4,.713,1.643,.525),own=mount(7,g,5.226);light(own);
  for(const [i,model,x,y] of [[0,hand,-.946,2.549],[1,claw,.893,2.32]])animate(model,own,x,y,.554,(m,t,p,f,u,v,w)=>{
   const k=press(f,7,i),q=progress(p,f,7);
   m.position.set(u-.166*q*x,v+.043*cos(t*2.59+i)+k*.072,w+.408*k);
   m.rotation.z=i?-.043:.059
  });
  animate(token,own,0,1.253,1.246,(m,t,p,f,x,y)=>{
   const k=press(f,7,2),q=progress(p,f,7,1.543);
   m.position.y=y+.079*sin(3*t)+.226*k+.119*q;m.scale.setScalar(.31+.068*k+.072*q)
  })
 }
 // Sky span. Deck sections lift and align in a travelling wave. Riven's
 // red scarf appears over the last handrail when the towers have answered.
 {
  const g=group(),scarf=group(),portal=group();
  for(const k of both)for(let j=0;j<2;j++){
   const x=k*(1.293+j*.687),z=-1.437+j*.694,h=4.517-j*.863;
   pipe(g,j?slate:pearl,x,h/2,z,.437,h,.847);
   for(const y of [.744,h-.283,h])pipe(g,gold,x,y,z,.485,.129);
   pipe(g,j?jade:teal,x,h+.423,z,.55,.871,.053);
   gem(g,lemon,x,h+1.024,z,.097,.229,.111);
   box(g,navy,x,h-1.193,z+.366,.295,.668,.164);
   box(g,lemon,x,h-1.192,z+.449,.131,.55,.069)
  }
  disc(g,navy,0,2.998,-1.371,1.422,.297,24);
  box(g,navy,0,2.358,-1.371,2.407,1.354,.293);
  hoop(g,gold,0,2.981,-1.161,1.369,.138,32);
  hoop(g,lemon,0,2.974,-1.102,1.136,.049,28);
  for(let j=0;j<16;j++)orb(g,ice,.92*cos(j*6.137),2.839+.827*sin(j*2.381),-1.203,.047);
  for(const side of both){
   frame(g,side*1.603,1.742,1.807,lemon);
   beam(g,gold,side*1.603,1.721,1.742,side*1.088,2.698,-1.027,.057);
   box(g,coral,side*1.271,1.967,-.926,.148,.639,.133)
  }
  for(let j=0;j<3;j++)coin(g,(j-1)*.61,.644,2.155,.201,signal[[1,4,8][j]]);
  star(portal,0,0,0,.674,mint);
  const own=mount(9,g,5.93);
  function ratio(p,f){return p.step>9?progress(p,f,9,1.861):.217*phase(p,f,9,3)}
  for(let j=0;j<9;j++){
   const deck=group(),a=j/8,r=1.474-.405*a;
   box(deck,j%2?wood:bronze,0,0,0,r*2,.158,.326);
   box(deck,gold,0,.084,.126,2*r,.032,.056);
   box(deck,amber,0,.087,0,.826,.033,.263);
   for(const k of both){
    pipe(deck,navy,k*r,.208,0,.08,.599);
    orb(deck,lemon,k*r,.552,0,.107)
   }
   animate(deck,own,0,.873+a*1.228,1.828-a*2.782,(m,t,p,f,x,y)=>{
    const k=ease(ratio(p,f)*1.783-a*.783);
    m.position.y=y-(1-k)*2.167;m.rotation.x=(1-k)*1.44;m.visible=m.position.y>.293
   })
  }
  beam(scarf,ruby,0,0,0,.708,.331,0,.243,.108);
  beam(scarf,coral,.664,.33,0,1.081,.123,.054,.246,.121);
  for(const side of both)beam(scarf,ruby,1.03,.115,.052,1.654,.271+side*.141,-.065,.137,.109);
  animate(scarf,own,1.012,2.682,-.756,(m,t,p,f)=>{
   const q=progress(p,f,9,1.861);m.visible=q>.868;m.rotation.z=.174*sin(4.222*t)
  });
  animate(portal,own,0,3.099,-.962,(m,t,p,f)=>{
   const q=ratio(p,f);m.scale.setScalar(.274+.688*q);m.rotation.z=t*.328
  })
 }
 // Lifted infirmaries. Each clinic is tethered to its dock, with a small
 // open basket and its own balloon in the colour of the local relay.
 for(const [i,st] of world.halts.entries()){
  const [x,z]=point(st),g=group(),ship=group(),cross=group(),c=signal[i];
  box(g,slate,0,.134,0,2.813,.222,2.652);
  box(g,gold,0,.264,0,2.741,.07,2.557);
  box(g,night,0,.34,0,2.677,.091,2.482);
  for(const side of both){
   frame(g,side*1.161,-.103,1.492,lemon);
   beam(g,amber,side*1.13,1.27,-.15,side*.949,2.495,-.13,.047);
   tri(g,ruby,[1.187*side,2.223,-.156],[1.967*side,2.552,-.129],[1.763*side,1.859,-.181]);
   pipe(g,gold,side*1.187,1.987,-.188,.047,1.154);
   orb(g,lemon,side*1.184,2.543,-.188,.104);
   for(const j of both)beam(ship,gold,side*.763,-1.243,j*.416,side*.954,-.136,j*.423,.045)
  }
  orb(ship,gold,0,0,0,1.718,.904,.966);
  for(let j=-2;j<=2;j++){
   const a=j*.548,h=1-(j*j*.067);
   orb(ship,j%2?c:ivory,a,.048,0,.563,.916*h,.916*h);
   hoop(ship,bronze,a,.046,0,.953*h,.031,16).rotateY(PI/2)
  }
  box(ship,bronze,0,-.016,0,3.408,.084,1.382);
  coin(ship,0,.013,.886,.584,ruby);
  for(const s of both){
   box(ship,white,0,.014,1.068,s<0?.689:.207,s<0?.207:.689,.045);
   box(cross,mint,0,0,0,s<0?.621:.152,s<0?.152:.621,.063)
  }
  box(ship,wood,0,-1.446,0,1.817,.739,1.142);
  for(let j=-2;j<=2;j++)box(ship,j%2?mint:ice,j*.323,-1.407,.591,.24,.273,.056);
  for(const y of [-1.076,-1.696])box(ship,gold,0,y,0,1.974,.096,1.24);
  coin(ship,0,-1.714,.584,.164,teal);
  const own=landmark(g,x,z-2,3.216,2.793,3.728);
  for(const [part,d] of [[ship,.011],[cross,1.124]]){
   animate(part,own,0,2.759,d,(m,t,p,f,x,y)=>{
    if(part===cross)m.visible=p.halts.includes(i);
    m.position.y=y+.094*sin(t*1.507+i);m.rotation.z=.033*sin(t*1.69+i)
   })
  }
 }
 return (t,p,cam,film)=>{for(const fn of updates)fn(t,p.roads.dawn,cam,film,p)}
};
;

// ascent-flight.js
// Dawn Ascent. The four strokes of the Sky Key and the ascent to the sealed gate.
window.makeAscentFlight=function(base,helper){
 'use strict';
 const {batch,dynamic,look,lead}=helper;
 const T=window.THREE,{min,max,sin,cos,PI}=Math,tau=PI*2,sides=[-1,1];
 const night=0x181739,navy=0x292858,iris=0x575196,blue=0x244687,sea=0x217d9b,teal=0x2ecbd3,
  mint=0x81fff0,ice=0xe5ffff,pink=0xffa6ae,coral=0xd35f7c,lavender=0xa594db,bronze=0x9a474c,
  copper=0xe57939,amber=0xfaa72f,gold=0xffd55c,sun=0xffef99,cream=0xfff6d7;
 const mats=new Map(),tubes=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),
  orb=new T.IcosahedronGeometry(1),up=new T.Vector3(0,1,0),ringGeom=new T.TorusGeometry(1,.023,4,36);
 const ease=k=>{k=max(0,min(1,k));return k*k*(3-2*k)};
 let sequence=151589;
 const rand=()=>((sequence=Math.imul(sequence,1664525)+1013904223>>>0)/4294967296);
 function place(g,m,x=0,y=0,z=0){g.add(m);m.position.set(x,y,z);return m}
 const G=(g,...p)=>g?place(g,new T.Group(),...p):new T.Group();
 const pack=(g,b,...p)=>place(g,batch(b),...p);
 function part(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=place(g,new T.Mesh(geo,mats.get(c)),x,y,z);
  m.scale.set(w,h,d);return m
 }
 const box=(g,c,...p)=>part(g,cube,c,...p),cut=(g,c,...p)=>part(g,gem,c,...p),blob=(g,c,...p)=>part(g,orb,c,...p);
 function drum(g,c,x,y,z,r,h,ratio=1,n=10){
  const id=ratio+'-'+n;
  if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(ratio,1,1,n));
  return part(g,tubes.get(id),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,d,n=24)=>drum(g,c,x,y,z,r,d,1,n).rotateX(PI/2);
 function strut(g,c,x,y,z,u,v,w,r,d=r){
  const dir=new T.Vector3(u-x,v-y,w-z),o=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,dir.length(),d);
  o.quaternion.setFromUnitVectors(up,dir.normalize());return o
 }
 function star(g,c,x,y,z,r){
  cut(g,c,x,y,z,r*.278,r,.152*r);cut(g,c,x,y,z,r*.889,r*.222,.152*r);
  for(const b of sides)cut(g,c,x,y,z,.134*r,.611*r,.119*r).rotateZ(b*.784)
 }
 function pinion(g,k){
  for(let i=0;i<5;i++){
   const x=(3.198-.366*i)*k,y=(1.611-.559*i)*k,z=(.083*i)*k;
   const feather=G(g,.028*k,-.097*i*k,z);
   feather.rotation.z=Math.atan2(y+.097*i*k,x);
   const l=Math.hypot(x,y+.097*i*k);
   cut(feather,i%2?copper:bronze,l*.494,0,0,l*.577,.283*k,.181*k);
   cut(feather,i%2?gold:sun,l*.487,.08*k,.088*k,l*.53,.246*k,.149*k);
   cut(feather,cream,l*.572,.132*k,.194*k,l*.386,.082*k,.062*k)
  }
 }
 // Layered rose sunrise, drifting fog banks and towers suspended beyond the bridge.
 function horizon(g,isGate){
  const sky=G(),cloud=G(),haze=[];
  const tones=[0x443977,0x625897,0x7f71b8,0x9279bb,0xaa7eba,0xc485ac,0xee96a1,0xffad92,0xffc48e,0xffdb92,0xffcf9f,0xf1adc3,0xb68bc7,0x7162a4,0x443876];
  tones.forEach((c,i)=>box(sky,c,0,39-i*4.5,-48,156,4.53,.063));
  box(sky,tones[14],0,-44,-48,156,43,.063);
  box(sky,tones[0],0,55,-48,156,29,.063);
  const sx=isGate?0:-6,sy=isGate?7:3;
  for(const [c,r,z] of [[0xffbf78,16,-47],[0xffda74,13.8,-46.9],[sun,13,-46.8],[cream,12.6,-46.7]])disc(sky,c,sx,sy,z,r,.042,40);
  for(let i=0;i<55;i++){
   const x=(rand()-.5)*91,y=5+rand()*19;
   if(Math.hypot(x-sx,y-sy)>16.3)star(sky,i%2?cream:pink,x,y,-46,.079+rand()*.26)
  }
  for(let i=-13;i<=13;i++){
   const r=1.8+rand()*3;
   blob(cloud,i%2?0xed9cb4:0xe89aaa,i*3.42,-r*.64,rand()*2,r*1.89,r*.87,r);
   blob(cloud,i%2?cream:0xffd891,i*3.42,.1,rand()*2,r*1.63,r*.514,r);
  }
  const p=batch(cloud);
  for(let i=0;i<3;i++)haze.push(place(g,i===0?p:p.clone(),0,-4-i*3,-31+12*i));
  for(const b of sides)for(let j=0;j<6;j++){
   const x=b*((isGate?16:7)+j*6.43),y=-3+rand()*3,z=-17-rand()*16;
   const k=.57+rand()*.72;
   drum(sky,0x655386,x,y-1.34*k,z,.23*k,3.8*k,13,7);
   drum(sky,0x39305e,x,y+.49*k,z,3.23*k,.29*k,1,7);
   drum(sky,amber,x,y+.73*k,z,3.236*k,.175*k,1,7);
   for(let i=-1;i<=1;i++){
    const h=(i?2.83:5.07)*k;
    const tx=x+i*1.38*k;
    box(sky,i?iris:navy,tx,y+h*.5+.76*k,z,1.12*k,h,1.2*k);
    for(let j=0;j<3;j++)box(sky,cream,tx,y+h+.331*k-j*.662*k,z+.642*k,.151*k,.353*k,.088*k);
    drum(sky,bronze,tx,y+h+1.694*k,z,.91*k,1.916*k,.01,5);
    drum(sky,sun,tx,y+h+.72*k,z,.927*k,.22*k,1,5);
    cut(sky,gold,tx,y+h+2.782*k,z,.134*k,.46*k,.175*k)
   }
  }
  pack(g,sky);
  return t=>haze.forEach((m,i)=>{m.position.x=(i%2?1:-1)*2.07*sin(t*.16+i);m.position.y=-4-i*3+.67*sin(t*.31+i)})
 }
 function keyScene(){
  const set=G(dynamic,-100,0,0),sky=horizon(set,false),platform=G(),key=G(),wings=[],lights=[],rings=[],sparks=[];
  for(const [r,y,h,c] of [[3.46,-.46,.69,night],[3.52,-.127,.15,amber],[3.27,.036,.177,bronze],[3.14,.16,.193,gold],[3.01,.247,.201,navy],[2.6,.353,.076,mint],[2.47,.44,.113,blue],[1.08,.501,.12,teal],[.98,.584,.057,cream]])drum(platform,c,0,y,0,r,h,1,32);
  for(const b of sides)for(let j=0;j<3;j++){
   const x=(3.79+j*.817)*b,y=1.21+j*.663,z=-.82-j*1.517;
   drum(platform,navy,x,y*.5-1,z,.327,y+2,1,6);
   for(const dy of [-.525,0])drum(platform,gold,x,y+dy,z,.413,.112,1,6);
   cut(platform,bronze,x,y+.562,z,.294,.649,.294);
   cut(platform,j%2?mint:cream,x,y+.578,z+.093,.261,.562,.26);
   if(j<2)strut(platform,amber,x,y-.062,z,x+.817*b,y+.62,z-1.517,.079)
  }
  for(let i=0;i<4;i++){
   const x=(i-1.5)*.974,z=Math.sqrt(2.733**2-x*x);
   disc(platform,gold,x,.458,z,.347,.145);disc(platform,night,x,.458,z+.098,.276,.088);
   lights.push(disc(set,i===3?sun:mint,x,.458,z+.167,.205,.054,8));
   const ring=part(set,ringGeom,i===3?gold:ice,0,.59,0);ring.rotation.x=PI*.5;rings.push(ring)
  }
  drum(platform,bronze,0,-.951,0,2.543,.749,1.33,20);
  drum(platform,gold,0,-1.345,0,2.548,.148,1,20);
  drum(platform,navy,0,-1.612,0,1.778,.412,1.36,20);
  cut(platform,mint,0,-1.867,0,.658,1.656,.678);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   cut(platform,i%2?gold:cream,3.113*sin(a),-.838,3.113*cos(a),.118,.478,.118)
  }
  for(const b of sides)for(let j=0;j<3;j++){
   const x=(3.79+j*.817)*b,y=1.21+j*.663,z=-.82-j*1.517;
   cut(platform,navy,x,-2.721,z,.364,1.654,.364);
   strut(platform,copper,x,-1.633,z,2.75*b,-.408,0,.134)
  }
  pack(set,platform);
  const token=G(set,0,3.756,0); // ring centre
  box(key,bronze,0,-1.85,0,.411,2.79,.377);
  box(key,gold,0,-1.85,.202,.289,2.766,.166);
  box(key,cream,-.057,-1.85,.302,.057,2.589,.044);
  for(let j=0;j<2;j++){
   box(key,copper,.389,-2.811+j*.507,0,.973-j*.291,.393,.344);
   box(key,sun,.389,-2.739+j*.507,.2,.93-j*.29,.201,.117)
  }
  for(const b of sides){
   const wing=G();pinion(wing,.779);
   const m=pack(token,wing,b*.817,.113,0);m.scale.x=b;wings.push(m)
  }
  for(const [c,r,z] of [[night,1.282,0],[bronze,1.244,.095],[gold,1.148,.184],[cream,1.017,.249],[copper,.94,.293],[navy,.822,.335]])disc(key,c,0,0,z,r,.116,32);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   cut(key,i%2?bronze:gold,1.088*sin(a),1.088*cos(a),.282,.133,i%2?.144:.348,.161).rotateZ(-a);
   cut(key,i%2?mint:cream,1.088*sin(a),1.088*cos(a),.435,.071,i%2?.08:.217,.055).rotateZ(-a)
  }
  star(key,cream,0,0,.486,.457);pack(token,key);
  const cores=[mint,gold].map(c=>{const m=G();star(m,c,0,0,.413,.778);return pack(token,m)});
  for(let i=0;i<22;i++)sparks.push(cut(set,i%2?cream:mint,0,0,0,.07,.17,.07));
  return {set,update(t,f){
   const a=f.age;
   let beat=0;
   sky(t);
   for(let i=0;i<4;i++){
    const dt=a-[.375,.987,1.61,2.858][i];
    const k=i===3?1.249:1;
    beat+=k*Math.exp(-dt*dt*171);
    lights[i].visible=dt>=0;rings[i].visible=dt>0&&dt<1.12;
    if(rings[i].visible){
     const r=.412+k*dt*3;
     rings[i].scale.set(r,r,.24);rings[i].position.y=.624+.11*dt
    }
   }
   token.position.y=4.022+.100*sin(t*2.2)-.427*beat+.276*ease((a-2.9)*2);
   token.rotation.set(.035*sin(t*1.4),.257*sin(t*1.513),-.171*cos(t*.891));
   cores[0].visible=!f.home;cores[1].visible=!cores[0].visible;
   wings.forEach((m,i)=>m.rotation.z=sides[i]*(-.122+.22*sin(t*2.833)+.318*beat));
   sparks.forEach((m,i)=>{
    const k=(.366*t+.349*i)%1;
    m.position.set((1.4+randRadius(i))*sin(5*i+t*.23),.54+k*4.6,1.63*cos(3*i+t*.23));
    m.scale.set(.048,.143,.058).multiplyScalar(sin(k*PI))
   })
  }}
 }
 function randRadius(i){return 1.15+.891*cos(i*18.19)}
 function citadelScene(){
  const set=G(dynamic,420,0,0),sky=horizon(set,true),city=G(set),wall=G(),flow=[],pennants=[],choir=[],first=G();
  function spire(x,y,z,h,r){
   const a=y+h;
   drum(wall,night,x,y+h*.5,z,r,h,1,7);
   for(let j=-1;j<=1;j++){
    const u=x+r*.539*j,v=z+r*(j?.82:1);
    box(wall,iris,u,a-.43*h,v,.208*r,h*.857,.206*r);
    for(let m=0;m<4;m++)box(wall,(j+m)%3?sun:amber,u,a-(m+.85)*.173*h,v+.117*r,.145*r,.099*h,.075*r)
   }
   for(const b of [-.073,-.25,-.69])drum(wall,b===-.073?gold:copper,x,a+b*h,z,r*1.181,r*.188,1,8);
   drum(wall,bronze,x,a+r*1.05,z,r*1.2,2.62*r,.07,7);
   drum(wall,gold,x,a+r*1.637,z,r*.664,1.545*r,.0,7);
   cut(wall,cream,x,a+r*2.424,z,r*.156,r*.54,r*.163)
  }
  function chain(x,y,z,u,v,w,sag,r,n){
   let px=x,py=y,pz=z;
   for(let j=1;j<=n;j++){
    const f=j/n,nx=x+f*(u-x),ny=y+(v-y)*f-4*sag*f*(1-f),nz=z+(w-z)*f;
    strut(wall,night,px,py,pz,nx,ny,nz,r,r);
    strut(wall,gold,px,py+r*.44,pz+r*.41,nx,ny+r*.44,nz+r*.41,r*.344);
    box(wall,j%2?amber:bronze,nx,ny,nz,r*1.53,r*1.69,r*1.7).rotation.z=.77;
    px=nx;py=ny;pz=nz
   }
  }
  // A four-tier landing island with the silver seal facing the final span.
  drum(wall,night,0,-5.933,0,1.55,11.84,5.85,10);
  for(const [y,r,h,c] of [[-.712,8.9,.39,copper],[-.257,9.5,.74,navy],[.138,9.62,.205,gold],[.332,9.306,.222,iris],[.496,8.93,.136,night]])drum(wall,c,0,y,0,r,h,1,12);
  for(let j=0;j<11;j++){
   const z=8.91-j*.588,y=.376+j*.187,w=6.456-.189*j;
   box(wall,night,0,y*.5,z,w,y,.735);
   box(wall,j%2?iris:blue,0,y+.06,z,w,.111,.658);
   box(wall,sun,0,y+.069,z+.34,w,.051,.051);
   box(wall,copper,0,y+.122,z,1.15,.031,.556)
  }
  // The inverted belfry wraps a hanging orrery beneath the final landing.
  for(let j=0;j<4;j++){
   const y=-2.06-j*2.24,r=8.26-1.404*j;
   drum(wall,navy,0,y,0,r,.711,1.047,10);
   drum(wall,j%2?copper:bronze,0,y+.346,0,r*1.071,.137,1,10)
  }
  for(let b of sides){
   for(let i=0;i<4;i++){
    const x=b*(1.392+i*1.669),z=8.941-.194*x*x*.391;
    const h=8.716-i*1.463;
    box(wall,night,x,-.62-h*.5,z,1.226,h,1.526);
    box(wall,iris,x,-.62-h*.5,z+.781,.626,h,.129);
    for(let m=0;m<4;m++){
     box(wall,(i+m)%3?amber:gold,x,-1.28-h*.24*m,z+.874,.317,.447,.084)
    }
    box(wall,bronze,x,-.33-h,z,1.66,.39,1.672);
    box(wall,gold,x,-.145-h,z,1.637,.089,1.69);
    cut(wall,navy,x,-.48-h,z,.829,2.237,.902);
    cut(wall,mint,x,-2.18-h,z,.234,.914,.23)
   }
   chain(b*7.81,-1.838,4.12,b*14.536,-11.482,7.491,1.838,.203,15);
   chain(b*7.81,-2.046,4.12,b*2.61,-7.3,9.47,.716,.093,13);
  }
  disc(wall,bronze,0,-4.271,9.776,2.181,.429,24);
  disc(wall,amber,0,-4.271,10.022,1.992,.132,24);
  disc(wall,navy,0,-4.271,10.121,1.77,.163,24);
  for(let j=0;j<12;j++){
   const a=PI*j/6;
   cut(wall,mint,1.645*sin(a),-4.271+1.645*cos(a),10.206,.106,.253,.164).rotateZ(-a)
  }
  star(wall,sun,0,-4.271,10.269,1.365);
  cut(wall,ice,0,-4.271,10.552,.297,.521,.072);
  const dy=5.113;
  box(wall,navy,0,4,-2,12.44,7.38,3.44);
  for(let j=-24;j<=24;j++){
   const x=j*.161,h=dy+Math.sqrt(3.944**2-x*x);
   box(wall,night,x,h*.5,.26,.188,h,.91);
   if(Math.abs(j)<20)box(wall,j%4?blue:navy,x,(h+1)*.5,.76,.168,h-2.021,.226)
  }
  function arch(r,c,d,z){
   for(let i=0;i<24;i++){
    const a=PI*i/24,b=PI*(i+1)/24;
    strut(wall,c,r*cos(a),dy+r*sin(a),z,r*cos(b),dy+r*sin(b),z,d)
   }
   for(const b of sides)box(wall,c,b*r,(2.05+dy)*.5,z,d,dy-2.05,d)
  }
  arch(3.939,bronze,.366,.892);arch(3.87,gold,.171,1.12);arch(3.671,night,.243,1.026);arch(3.482,sun,.11,1.082);arch(3.282,iris,.212,.977);
  for(let j=0;j<=16;j++){
   const a=PI*j/16;
   cut(wall,j%2?copper:cream,3.67*cos(a),dy+3.67*sin(a),1.241,.151,j%2?.196:.391,.167).rotateZ(a-PI/2)
  }
  box(wall,sun,0,5.098,.876,.112,6.347,.12);
  for(const b of sides){
   for(let j=0;j<3;j++)spire(b*(4.784+j*1.348),.557,-.7-j*.41,7.76-1.42*j,.78);
   for(let j=0;j<6;j++){
    const h=6.68+3.04*cos(j*2.738);
    spire(b*(8.31+j*1.26),-.97,-3.11-j*.33,h,.82)
   }
   chain(b*5.21,7.618,-.1,b*25.1,15.2,-7,3.62,.23,25);
   chain(b*5.06,7.618,-.3,b*20,8.03,-1,3.2,.16,24);
   chain(b*3.17,6.552,1.34,-b*3.17,3.65,1.34,.378,.157,14);
   for(let j=0;j<2;j++){
    const x=b*(6.01+j*2.232),z=6.94-j*2.39;
    box(wall,blue,x,-5.175,z,1.07,11.48,.43);
    for(let i=0;i<6;i++){
     const u=x+(i*.175-.431);
     box(wall,[sea,teal,mint][i%3],u,-5.12,z+.211,.171,11.37,.081);
     flow.push({m:box(city,ice,u,-1.75,z+.281,.082,1.43,.056),n:i*.326+j*.633})
    }
   }
   for(let i=0;i<3;i++){
    const k=1.925*i,z=7.98-k,x=b*(3.925-.253*i),y=.52+i*.623;
    drum(wall,bronze,x,y,z,.323,y*1.65,1,8);drum(wall,gold,x,y*1.82,z,.41,.17,1,8);
    cut(wall,i%2?sun:mint,x,y*1.82+.524,z,.227,.516,.227);
    if(i)chain(x+b*.253,1.83*(y-.623),z+1.925,x,1.82*y,z,.398,.062,5)
   }
   const x=b*7.432;
   box(wall,amber,x,4.64,3,.105,8.32,.104);
   cut(wall,cream,x,8.83,3,.173,.441,.173);
   for(let i=0;i<11;i++){
    const h=i>8?.215:.615;
    const m=box(city,i%4===0?gold:coral,x+b*(i+.51)*.212,8.44,3,.242,h,.051);
    pennants.push({m,i,b})
   }
  }
  for(const [r,z,c] of [[1.551,1.45,night],[1.413,1.589,gold],[1.326,1.697,blue],[1.19,1.796,night]])disc(wall,c,0,4.985,z,r,.176,32);
  cut(wall,amber,0,4.985,2.089,.624,.986,.433);cut(wall,cream,0,4.985,2.408,.301,.68,.193);
  for(let i=0;i<12;i++){
   const a=PI*i/6;
   choir.push(disc(city,i%2?mint:sun,1.293*sin(a),4.985+1.293*cos(a),1.911,.104,.157,7))
  }
  for(const b of sides){
   const wing=G();pinion(wing,.927);
   pack(city,wing,b*.494,9.582,.036).scale.x=b
  }
  disc(wall,bronze,0,9.66,.171,.829,.489);
  star(wall,sun,0,9.66,.542,.737);
  pack(city,wall);
  for(let b of sides){
   drum(first,night,b*3.372,-1.4,0,.277,3.24,1,6);
   drum(first,gold,b*3.372,.23,0,.348,.267,1,6);
   cut(first,mint,b*3.372,.757,0,.246,.641,.246)
  }
  for(const b of sides){
   strut(first,amber,b*3.369,.123,0,b*3.369,.123,6.6,.118);
   strut(first,copper,b*3.369,-.176,0,b*3.369,-.176,6.6,.192);
   for(let j=1;j<=5;j++){
    box(first,night,b*3.369,-.179,j*1.238,.188,.826,.187);
    cut(first,amber,b*3.369,.343,j*1.238,.114,.242,.114)
   }
  }
  for(let j=0;j<12;j++){
   box(first,j%2?iris:navy,0,-.58,j*.591,6.87,.59,.577);
   box(first,gold,0,-.265,j*.59,.754,.05,.58)
  }
  const terrace=pack(set,first);
  return {set,update(t,f){
   const k=ease(f.age/4.55),h=sin(k*PI),a=h*cos(k*PI),b=f.home?1:-1;
   sky(t);
   city.position.set(-3.39*b*a,8.88*(1-k),-10.53-14.61*(1-k));
   city.rotation.y=.117*b*a;
   terrace.position.set(0,.306-19.77*k,1.78+20*k);terrace.visible=k<.59;
   for(const {m,n} of flow)m.position.y=-.322-10.48*((t*.773+n)%1);
   for(const {m,i,b} of pennants){
    m.position.z=3+.318*sin(t*4.37-i*.43);
    m.rotation.y=-b*.507*cos(t*4.37-i*.43)
   }
   choir.forEach((m,i)=>m.visible=f.age>1.881+.174*i);
   return {x:420+2.387*b*a,y:.231+.973*k+.19*sin(t*2.2),z:2.23-2.72*k,
    yaw:b*.267*cos(k*tau)*h,bank:-b*.21*a,pitch:.111*h,k}
  }}
 }
 // The skiff carries the Seeker, their chosen lead and Lyra's Tideclaw.
 function skiff(){
  const set=G(dynamic),g=G(),wings=[],wake=[];
  for(const [c,r,y,h] of [[bronze,1.129,-.325,.356],[night,1.761,-.071,.286],[gold,1.92,.068,.159],[sea,1.809,.167,.099],[navy,1.694,.24,.082]])drum(g,c,0,y,0,r,h,1,20).scale.z*=.632;
  for(const b of sides){
   const wing=G();pinion(wing,.935);
   wings.push(pack(set,wing,b*1.517,.142,.071));
   box(g,bronze,1.568*b,.261,0,.643,.431,.443);
   disc(g,gold,1.566*b,.261,.256,.318,.176,10);
   cut(g,mint,1.566*b,.261,.398,.144,.21,.139);
   box(g,gold,b*1.107,-.109,.738,.885,.151,.222).rotateZ(b*.29)
  }
  cut(g,mint,0,-.306,.682,.324,.331,.268);
  pack(set,g);
  for(let i=0;i<22;i++)wake.push(cut(set,i%2?mint:sun,0,0,0,.026,.047,.788));
  let skin,hero,pet,chosen;
  const guide=place(set,window.GenPartners.make('Tideclaw',false),.981,.295,-.087);
  guide.scale.multiplyScalar(.685);guide.rotation.y=.349;
  return {set,update(t,r){
   const k=r.k,choice=lead?.()||window.GenPartners.choice||{name:'Emberfang'},identity=choice.name+!!choice.radiant;
   if(!hero||look()!==skin){
    if(hero)set.remove(hero);
    skin=look();hero=place(set,window.GenPeople.makeHero(skin),0,.269,.167);hero.scale.multiplyScalar(.874)
   }
   if(identity!==chosen){
    if(pet){set.remove(pet);window.GenPartners.drop?.(pet)}
    chosen=identity;pet=place(set,window.GenPartners.make(choice.name,!!choice.radiant),-.942,.259,-.133);
    pet.scale.multiplyScalar(.688);pet.rotation.y=-.39
   }
   hero.userData.animate?.(t,0,t*4);pet.userData.animate?.(t,0,t*4.3);guide.userData.animate?.(t,0,t*4.1);
   set.position.set(r.x,r.y,r.z);
   set.rotation.set(r.pitch??(.089*sin(k*tau)),-r.yaw,r.bank??(.135*sin(k*tau)),'YXZ');
   for(let i=0;i<2;i++){
    wings[i].scale.x=sides[i];
    wings[i].rotation.z=sides[i]*(.116*sin(t*5.82)-.1)
   }
   wake.forEach((m,i)=>{
    const u=(i*.377+t*.981)%1;
    m.position.set((i%2?1:-1)*(.716+1.036*u+.229*cos(i+u*PI)),-.218-.576*u+.097*sin(i+u*PI),.669+u*4.192);
    m.scale.set(.045,.036,.568).multiplyScalar(sin(PI*u));
    m.rotation.y=(i%2?1:-1)*.188
   })
  }}
 }
 let key,gate,ship;
 return function(t,p,cam,f){
  const arrival=f?.page==='arrival',summit=f?.page==='gate',ride=f?.ride;
  if(arrival&&!key)key=keyScene();
  if(summit&&!gate)gate=citadelScene();
  if((summit||ride)&&!ship)ship=skiff();
  if(key)key.set.visible=arrival;
  if(gate)gate.set.visible=summit;
  if(ship)ship.set.visible=!!ride||summit;
  if(arrival)key.update(t,f);
  if(summit)ship.update(t,gate.update(t,f));
  else if(ride)ship.update(t,ride)
 }
};
;

// ascent-tracks.js
// Sky key gate, checkpoint beacons and Wind Feathers.
(function(){
 'use strict';
 function make({batch,dynamic,world,landmark,look},town){
  const T=window.THREE,{PI,sin,cos,abs}=Math;
  const ink=0x1e2148,plum=0x4b3980,jade=0x276687,mint=0x68ffed,pink=0xff7047,cream=0xfff1bb,gold=0xffbc54,white=0xfffffb;
  const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),orb=new T.IcosahedronGeometry(1),
   tube=new T.CylinderGeometry(1,1,1,12),mats=new Map(),group=()=>new T.Group();
  function put(g,geo,c,x,y,z,w=1,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
  }

  function crest(g,x,y,z,r){
   for(let k of [-1,1]){
    for(let j=0;j<3;j++){
     const m=put(g,gem,j===1?gold:cream,x+k*r*(.74-.094*j),y+(.22-j*.248)*r,z,.777*r,.184*r,.142*r);
     m.rotation.z=k*(.481-j*.083)
    }
   }
   put(g,gem,ink,x,y,z,.501*r,.669*r,.212*r);
   put(g,gem,gold,x,y,z,.399*r,.55*r,.272*r);
   put(g,gem,mint,x,y,z,.253*r,.318*r,.309*r)
  }
  function arch(g,w){
   for(const k of [-1,1]){
    const x=w*k;
    put(g,cube,ink,x,1.627,0,.209,3.24,.232);
    for(const h of [.18,.46,2.66,3.1])put(g,cube,gold,x,h,0,.327,.126,.33);
    put(g,cube,jade,x,.18,0,.482,.36,.476);
    put(g,gem,cream,x,3.42,0,.232,.562,.22);
    put(g,cube,plum,k*w*.5,3.281,0,w+.084,.22,.233).rotation.z=-k*.35/w;
    put(g,cube,gold,k*w*.5,3.4,0,w+.094,.066,.259).rotation.z=-k*.35/w;
    for(let h of [1.42,1.86,2.3])put(g,gem,mint,x,h,0,.153,.177,.151)
   }
   crest(g,0,3.463,0,.763)
  }
  if(town){
   const g=group();arch(g,1.804);g.rotation.y=-PI/2;
   const arc=landmark(g,64,32,.54,4.45,4.01);
   return (t,p)=>{arc.visible=arc.visible&&p.origin.done}
  }
  const wild=[],barriers=[];
  for(const {x,y:z} of ascentTracks){
   const bed=group(),icon=group();
   for(let i=0;i<6;i++){
    const a=i*PI/3;
    const m=put(bed,gem,i%2?mint:cream,.361*sin(a),.189,.361*cos(a),.197,.312,.14);
    m.rotation.set(1.1,a,0,'YXZ')
   }
   put(bed,tube,plum,0,.091,0,.438,.128);
   put(bed,orb,gold,0,.21,0,.249,.134,.249);
   for(const [r,c,h] of [[.454,gold,.081],[.396,ink,.103]])put(icon,tube,c,0,0,0,r,h).rotation.x=PI*.5;
   put(icon,orb,cream,0,-.098,.081,.194,.144,.078);
   for(let j=-1;j<=1;j++)put(icon,orb,cream,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
   const pot=batch(bed),mark=batch(icon);
   dynamic.add(pot,mark);pot.position.set(x,0,z);mark.position.set(x,1.2,z);
   wild.push({pot,mark,x,z})
  }
  for(let i=0;i<10;i++){
   const x=26+28*i,z=world.roadY(x),g=group(),rope=group(),light=group();
   arch(g,2.43);g.rotation.y=-PI/2;
   const archway=landmark(g,x,z,.52,5.85,4.22);
   put(rope,cube,plum,0,.673,0,.106,.106,4.85);
   for(let j=-3;j<=3;j++)put(rope,gem,j%2?gold:pink,0,.511,j*.675,.103,.226,.157);
   for(const k of [-1,1])put(light,orb,mint,0,2.275,k*2.43,.18,.262,.186);
   const block=batch(rope),done=batch(light);dynamic.add(block,done);
   for(const item of [block,done])item.position.set(x,0,z);
   barriers.push({x,z,block,done,archway})
  }

  for(const x of [4,299]){
   const g=group();arch(g,2.377);g.rotation.y=PI*.5;
   landmark(g,x,world.roadY(x),.54,5.91,4.1)
  }
  const post=group();
  put(post,tube,ink,0,.94,0,.103,1.88);
  put(post,cube,plum,0,1.46,0,1.42,1.047,.13);
  for(const k of [-1,1]){
   put(post,cube,cream,0,1.46,k*.071,1.29,.93,.02);
   for(let i=0;i<3;i++)put(post,cube,jade,0,1.66-i*.19,k*.099,.886-i*.142,.064,.028)
  }
  crest(post,0,2.017,0,.388);landmark(post,world.post.x,world.post.y,1.51,.26,2.32);
  const pickups=world.feathers.map(o=>{
   const g=group();
   put(g,cube,cream,0,0,0,.052,1.156,.057).rotation.z=-.48;
   for(let j=0;j<7;j++){
    const h=j*.118-.29;
    for(const k of [-1,1]){
     if((j===1&&k===1)||(j===3&&k===-1))continue;
     const len=.194*Math.sin((j+1)*.41);
     put(g,gem,k===1?mint:gold,.52*h+k*len*.55,h,.0,len,.119,.067).rotation.z=k*.514
    }
   }
   put(g,gem,white,.292,.613,0,.078,.178,.066);
   const drop=batch(g),spark=group();
   put(spark,gem,cream,0,0,0,.079,.166,.061);
   put(spark,gem,gold,0,0,0,.153,.041,.069);
   const glint=batch(spark);dynamic.add(drop,glint);
   return {o,drop,glint}
  });
  return (t,p,cam,film)=>{
   const gate=nextGate(14);
   const local=(x,z)=>!film?.shot&&abs(x-cam.position.x)<36&&abs(z-cam.position.z)<36;
   wild.forEach(({pot,mark,x,z},i)=>{
    pot.visible=mark.visible=x<gate&&local(x,z);
    if(!mark.visible)return;
    // Let the Seeker pass in front of the wild marker at a junction.
    const near=Math.min(1,Math.hypot(x-player.x,z-player.y)*.5);
    mark.scale.setScalar(.5+.5*near);
    mark.position.y=.39+.821*near+.084*sin(i+t*3.06);
    mark.quaternion.copy(cam.quaternion)
   });
   for(const {x,z,block,done,archway} of barriers){
    archway.visible=archway.visible&&!film?.shot;
    block.visible=local(x,z)&&x>=gate;done.visible=local(x,z)&&x<gate
   }

   for(const {o,drop,glint} of pickups){
    const on=local(o.x,o.y)&&o.x<gate&&!p.roads.dawn.found.includes(o.n);
    drop.visible=on&&(distance(o,player)<=4||dawnAscent.marked(o));glint.visible=on&&!drop.visible;
    if(!on)continue;
    const m=drop.visible?drop:glint;
    m.position.set(o.x,(drop.visible?.91:.49)+.093*sin(t*2.61+o.n),o.y);
    m.quaternion.copy(cam.quaternion);m.rotateY(.519*sin(t*2.034+o.n));m.rotateZ(.123*cos(t*3.167+o.n))
   }
  }
 }
 window.makeAscentGate=(base,h)=>make(h,true);
 window.makeAscentTracks=(base,h)=>make(h,false)
})();
;

// citadel-town.js
// The Citadel. Chain viaducts and the basalt districts above Genesis.
window.makeCitadelTown=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,blocked}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.009;
 let seed=38273;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 // Store each static triangle once with one packed colour. Build lighting
 // normals and per-vertex colours only for patches near the camera.
 function tile(x,z){
  const id=floor(x/12)+64*floor(z/12);
  if(!pieces.has(id))pieces.set(id,{blocks:[],length:0,offset:null,
    lo:[Infinity,Infinity,Infinity],hi:[-Infinity,-Infinity,-Infinity]});
  return pieces.get(id)
 }
 const blockSize=960;
 function tri(m,c,p,q,r){
  if(m.blocks){
   let n=m.length%blockSize;
   if(!n)m.blocks.push(new Float32Array(blockSize));
   const a=m.blocks[m.blocks.length-1];
   a[n++]=c;
   for(const v of [p,q,r]){
    for(let i=0;i<3;i++){
     const f=v[i]+(m.offset?m.offset[i]:0);
     a[n++]=f;m.lo[i]=min(m.lo[i],f);m.hi[i]=max(m.hi[i],f)
    }
   }
   m.length+=10;return
  }
  if(!paint.has(c))paint.set(c,new T.Color(c).toArray());
  const rgb=paint.get(c);
  m.v.push(...p,...q,...r);m.c.push(...rgb,...rgb,...rgb)
 }
 function quad(m,c,p,q,r,s){tri(m,c,p,q,r);tri(m,c,p,r,s)}
 function shape(sheets,basic=false){
  const geometry=new T.BufferGeometry();
  for(const [attr,key] of [['position','v'],['color','c']]){
   const a=new Float32Array(sheets.reduce((n,s)=>n+s[key].length,0));
   let offset=0;
   for(const s of sheets){a.set(s[key],offset);offset+=s[key].length;s[key].length=0}
   geometry.setAttribute(attr,new T.BufferAttribute(a,3))
  }
  if(!basic)geometry.computeVertexNormals();
  return new T.Mesh(geometry,basic?lit:mat)
 }
 function disk(m,c,x,y,z,w,d,n=8){
  const edge=i=>[x+sin(i*tau/n)*w,y,z+cos(i*tau/n)*d];
  for(let i=1;i<n-1;i++)tri(m,c,edge(0),edge(i),edge(i+1))
 }
 function mound(m,c,x,y,z,w,h,d,n=6,slant=0){
  const point=i=>[x+w*sin(i*tau/n),y,z+d*cos(i*tau/n)];
  const top=[x+slant,y+h,z];
  for(let i=0;i<n;i++)tri(m,c,point(i),point(i+1),top)
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  disk(m,c,x,y+h,z,r,r,n)
 }
 function girder(m,a,b,r,c,top=c,h=r){
  const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2],l=hypot(x,z),d=hypot(x,y,z);
  const s=l<1e-6?1:x/l,u=l<1e-6?0:z/l,w=h*y/d,v=h*l/d;
  const corner=(p,i,j)=>[p[0]+u*i*r-s*w*j,p[1]+v*j,p[2]-s*i*r-u*w*j];
  for(const i of both){
   quad(m,c,corner(a,i,-1),corner(b,i,-1),corner(b,i,1),corner(a,i,1));
   quad(m,i===1?top:c,corner(a,-1,i),corner(b,-1,i),corner(b,1,i),corner(a,1,i))
  }
  for(const p of [a,b])quad(m,c,corner(p,1,1),corner(p,-1,1),corner(p,-1,-1),corner(p,1,-1))
 }
 const night=0x191936,ink=0x272245,shadow=0x343059,plum=0x532b57,rose=0xdf3666,
  amber=0xb35435,brass=0xde8646,gold=0xffbc52,hot=0xffec89,cream=0xfff6d9,peach=0xffbc9d,
  mint=0x80f9db,foam=0xe1ffff,jade=0x188980,blue=0x265591,slate=0x50558c,
  aqua=0x27c9df,ice=0x8ee5ff,stone=0xbabfe2,velvet=0x785299;
 function pad(m,c,x,y,z,w,d){
  quad(m,c,[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d])
 }
 function jewel(m,c,x,y,z,w,h){
  mound(m,c,x,y,z,w,h,w,4);mound(m,c,x,y,z,w,-h,w,4)
 }
 function seal(m,x,z,w,d,c){
  for(const [i,k] of [brass,hot,ink,c,night].entries()){
   const r=[1,.965,.932,.83,.806][i];
   disk(m,k,x,.043+i*.002,z,w*r,d*r,24)
  }
  for(let i=0;i<8;i++){
   const a=i*PI/4,p=(r,b)=>[x+w*r*sin(b),.056,z+d*r*cos(b)];
   const tip=p(i%2?.507:.741,a);
   tri(m,i%2?brass:c,p(.142,a-.819),tip,[x,.056,z]);
   tri(m,i%2?gold:cream,tip,p(.142,a+.819),[x,.056,z]);
   disk(m,cream,x+.887*w*sin(a),.052,z+.887*d*cos(a),w*.032,d*.032,4)
  }
  disk(m,c,x,.058,z,.153*w,.153*d,8)
 }
 const pavement=[
  [0x444578,0x494979,0x3f436e,0x666794],
  [0x19536a,0x216678,0x205c6f,0x358b92],
  [0x5a355f,0x614068,0x683d62,0x9d5770],
  [0x234476,0x295485,0x234e83,0x3872a7],
  [0x463e82,0x514584,0x433975,0x7263a5]
 ];
 // Footprints of the original platforms, with their chamfered corners.
 const ground=new Uint8Array(W*H),road=new Uint8Array(W*H);
 const level=(x,z)=>x>=0&&z>=0&&x<W&&z<H?ground[x+W*z]:0;
 let hue=1;
 function district(name){hue={jade:2,wine:3,sea:4,dusk:5}[name]}
 function island(a,b,u,v,d){
  for(let x=a;x<=u;x++){
   const cut=max(0,d-min(x-a,u-x));
   for(let z=b+cut;z<=v-cut;z++)ground[x+z*W]=hue
  }
 }
 function walk(a,b,u,v){
  for(let x=a;x<=u;x++)for(let z=b;z<=v;z++)if(level(x,z))road[x+W*z]=1
 }
 function span(a,b,n,up=false){
  for(let j=0;j<n;j++)for(let k=0;k<3;k++){
   const i=a+(up?k:j)+(b+(up?j:k))*W;
   ground[i]=up?6:7;road[i]=2
  }
 }
 island(23,18,49,24,2);
 island(15,22,20,27,2,false);island(52,22,57,27,2,false);
 island(24,30,48,39,3);
 island(4,33,16,43,3);island(56,33,68,43,3);
 island(30,40,42,44,1,false);island(21,45,51,54,3);
 walk(23,21,49,23);walk(27,22,29,38);walk(43,22,45,38);
 walk(24,35,48,37);walk(35,34,37,39);walk(9,37,11,41);walk(61,37,63,41);
 walk(7,38,16,40);walk(56,38,65,40);
 walk(24,49,48,51);walk(32,41,40,43);walk(35,40,37,53);
 span(19,23,6);span(48,23,6);
 span(27,24,8,true);span(43,24,8,true);span(15,36,11);span(47,36,11);
 span(31,39,7,true);span(39,39,7,true);span(35,39,8,true);
 district('jade');
 island(2,52,19,66,4);island(7,75,26,89,4);
 district('wine');
 island(29,58,43,65,2,false);island(31,69,49,86,4);
 district('sea');
 island(56,56,77,74,5);island(64,83,87,94,4,false);
 district('dusk');
 island(93,66,112,84,5);island(110,39,129,54,4);
 district('wine');
 island(78,27,96,44,4);island(93,12,111,22,4,false);
 // Balconies for the four outer lookouts, held above the clouds by chains.
 district('jade');island(37,91,45,97,2,false);
 district('sea');island(80,55,87,63,2,false);
 district('dusk');island(117,67,126,76,3,false);island(114,22,123,29,2,false);
 for(const lane of [
  [9,52,11,66],[5,58,17,60],[11,60,19,62],[13,61,15,66],
  [13,75,15,84],[10,82,26,84],[18,79,20,87],[24,77,26,84],
  [29,60,43,62],[35,58,37,65],[34,69,36,80],[31,76,49,78],[39,76,41,86],
  [56,68,77,70],[61,56,63,70],[68,66,70,73],[73,61,75,74],[67,60,77,62],
  [73,83,75,92],[67,87,84,89],[84,83,86,90],
  [93,77,111,79],[101,74,103,84],[107,66,109,79],[93,70,98,72],
  [110,45,129,47],[114,39,116,51],[120,46,122,54],
  [84,27,86,44],[78,36,96,38],[93,31,95,38],[93,16,111,18],[98,16,100,22]
 ])walk(...lane);
 for(const link of [
  [9,43,10,true],[13,66,10,true],[26,77,6],[35,54,5,true],[35,65,5,true],
  [43,60,14],[39,86,6,true],[49,76,16],[62,73,6,true],[61,43,14,true],
  [73,73,11,true],[77,60,4],[77,68,19],[84,78,9,true],[84,78,10],
  [107,56,12,true],[107,56,16],[120,53,14,true],[112,71,6],
  [96,36,21],[114,36,4,true],[68,36,11],[84,44,13,true],
  [93,24,5,true],[93,24,8],[98,22,5,true],[111,16,9],[117,16,7,true]
 ])span(...link);
 const falls=[];
 function cascade(m,x,z,u,v,w,h=13){
  const p=(a,y,d)=>[x+a*v+u*d,y,z-a*u+v*d];
  for(let i=0;i<6;i++){
   const l=w*(i/3-1),r=l+w/3,k=[blue,aqua,mint,ice,0x3abce0,blue][i];
   quad(m,k,p(l,-.31,0),p(r,-.31,0),p(r,-1.12,.49),p(l,-1.12,.49));
   quad(m,k,p(l,-1.12,.49),p(r,-1.12,.49),p(r*1.49,-h,1.22),p(l*1.49,-h,1.22))
  }
  falls.push({x,z,u,v,w,h})
 }
 const dirs=[[0,1],[1,0],[0,-1],[-1,0]];
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const g=level(x,z);
  if(!g)continue;
  const m=tile(x,z),way=road[x+W*z],bridge=g>=6;
  if(bridge){
   const up=g===6,strip=(k,y,d,a)=>up?pad(m,k,x,y,z+d,.5,a):pad(m,k,x+d,y,z,a,.5);
   for(const s of both){
    strip(s>0?0x6973a5:0x535580,Y,s*.25,.25);
    strip(shadow,.014,s*.479,.019)
   }
  }else{
   const row=way?[0x9499c8,0x9ba8cc,0xa8abce,0xcbd5f2]:pavement[g-1];
   pad(m,row[floor(random()*3)],x,Y,z,.5,.5);
   pad(m,row[3],x,.014,z+.472,.499,.025);
   pad(m,row[3],x-.47,.014,z,.024,.447);
   if(random()<.081)disk(m,way?cream:row[3],x,.017,z,.116,.116,4)
  }
  for(const [u,v] of dirs){
   const i=x+u,j=z+v,a=level(i,j);
   const off=(s,y,w)=>[x+u*w+s*v,y,z+v*w-s*u];
   function band(c,y,h,s=.5,w=.5,d=w){
    quad(m,c,off(-s,y,w),off(s,y,w),off(s,h,d),off(-s,h,d))
   }
   if(!a){
    const drop=bridge?.662:3.72+random()*3.104;
    band(bridge?ink:choice([ink,shadow,night]),-drop,Y);
    band(amber,-.34,-.076,.5,.524);
    band(gold,-.108,.012,.5,.53);
    band(gold,.012,.025,.5,.53,.346);
    band(hot,.021,.025,.5,.467,.411);
    band(night,.024,.025,.5,.341,.274);
    disk(m,night,x+.39*u,.031,z+.39*v,.089,.089,4);
    if(bridge){
     band((x+z)%2?gold:brass,.017,.024,.5,.155,.084);
     if((i+j)%2===0){
      const p=off(0,0,.412);
      rod(m,ink,p[0],0,p[2],.147,.369,.118,4);
      jewel(m,mint,p[0],.41,p[2],.101,.156)
     }
    }else{
     const pt=off(0,-drop-1.08,-.02);
     tri(m,shadow,off(-.5,-drop,.5),off(.5,-drop,.5),pt);
     band(brass,-1.45,-.36,.109,.506);
     band((i+j)%3===0?hot:brass,-1.32,-.47,.071,.511);
     if(random()<.096)jewel(m,mint,pt[0],pt[1],pt[2],.159,.69);
     if(random()<.016&&level(i+u,j+v)===0)cascade(m,x+.501*u,z+.501*v,u,v,.482)
    }
   }else if(way&&!road[i+W*j]){
    band(brass,.017,.021,.5,.5,.385);
    band(hot,.021,.023,.5,.47,.415);
    band(shadow,.02,.022,.5,.35,.292);
    disk(m,mint,x+.235*u,.026,z+.235*v,.063,.063,4)
   }
  }
 }
 for(const [x,z] of [[62,76],[84,78],[107,56],[120,56],[120,71],[114,36],[93,24],[98,24],[117,16]])
  seal(tile(x,z),x+1,z+1,1.393,1.393,mint);
 for(const [x,z,w,d,c] of [[36,49.25,4.64,2.96,gold],[36,37.57,2.82,1.38,aqua],[36,61,1.89,1.19,rose],
  [86,37,3.4,2.17,peach],[101,17,2.89,1.48,gold],[62,68,2.31,1.56,aqua],[76.5,91.12,3.22,1.6,gold],[119,47,2.32,1.74,0xbb9cff]])
  seal(tile(x,z),x,z,w,d,c);
 // The staircase crosses three spans at the landing.
 for(let j=0;j<12;j++){
  pad(tile(36,45),j%3?0x70739f:slate,36,.034,43.97+.2*j,5.891,.103);
  pad(tile(36,45),j===0||j===11?gold:stone,36,.037,44.02+.2*j,5.891,.036)
 }
 for(const s of both)pad(tile(36,45),gold,36+s*5.88,.04,45.09,.097,1.233);
 function mount(m,x,z,w,d,h){
  return landmark(shape([m]),x,z,w,d,h)
 }
 // Shrines and bell towers frame the paths. Use the original collision
 // footprints for camera cutaway, while keeping the lamps along each path.
 function obelisk(m,x,y,z,w,h){
  rod(m,ink,x,y,z,w,h,w*.721,6);
  for(const f of [.02,.107,.888,.98])rod(m,f<.1||f>.91?brass:gold,x,y+h*f,z,w*(1.168-.187*f),w*.21,w*(1.168-.187*f),6);
  mound(m,amber,x,y+h,z,w*.96,w*1.99,w*.96);
  mound(m,gold,x,y+h+w*.68,z,w*.701,w*1.334,w*.701);
  jewel(m,hot,x,y+h+w*2,z,.214*w,.53*w)
 }
 for(const s of both)for(const [x,z,w,h] of [[10.43,21.43,.674,5.32],[13.85,48.04,.651,4.34],[9.716,40.13,.47,3.18],[23.743,40.13,.47,3.18]]){
  const m=sheet();obelisk(m,0,0,0,w,h);
  jewel(m,mint,0,h*.518,w*.77,.157,h*.269);
  mount(m,36+x*s,z,w*2,w*2,h+w*2.67)
 }
 for(const [x,y,c] of world.torches||[]){
  // Coordinates in the 2D light table describe the tip of the flame.
  const high=c==='#34d5e2',height=high?1.845:1.227;
  const u=x/16-.5,z=(y+5)/16-.5+height;
  const snap=v=>round(v);
  const a=snap(u),b=snap(z),m=sheet();
  if(!blocked.has(a+','+b))continue;
  rod(m,ink,0,0,0,.268,height,.143);
  rod(m,brass,0,.08,0,.307,.13,.303);
  rod(m,gold,0,height-.28,0,.15,.278,.354,6);
  jewel(m,high?aqua:0xff782a,0,height+.256,0,.226,.427);
  jewel(m,high?foam:hot,0,height+.472,0,.15,.364);
  mount(m,a,b,.65,.65,height+.84)
 }
 function dome(m,x,z,y,r,h,p,phase=0){
  const point=(j,R,f)=>[x+r*R*sin(j*tau/7+phase),y+h*f,z+r*R*cos(j*tau/7+phase)];
  for(let j=0;j<7;j++){
   const a=point(j,1,0),b=point(j+1,1,0),c=point(j+1,.72,.63),d=point(j,.72,.63);
   tri(m,p[0],a,b,point(0,0,-.63));
   quad(m,p[j<3?1:2],a,b,c,d);
   tri(m,p[j<3?2:3],d,c,point(0,0,1))
  }
 }
 function garden(x,z,coral=false){
  const m=sheet(),p=coral?[plum,rose,0xff6982,0xffb278]:[0x144951,0x22806d,0x3eb88e,0x9cea8f];
  rod(m,night,0,0,0,1.39,.31,1.234,8);
  rod(m,brass,0,.245,0,1.258,.103,1.27,8);
  disk(m,p[0],0,.354,0,1.18,1.18);
  girder(m,[0,.31,0],[.09,2.28,0],.203,ink,amber);
  for(let j=0;j<5;j++){
   const a=1.51*j+x+z,h=1.951+j*.251,r=1.41-j*.26,u=sin(a)*r,v=cos(a)*r;
   girder(m,[0,1.07+j*.158,0],[u,h,v],.117,amber,brass);
   dome(m,u,v,h,.904,1.275,p,a);
   for(let i=0;i<5;i++){
    const s=i*1.25;
    jewel(m,i%2?cream:p[3],u+.833*sin(s),h+.224,v+.833*cos(s),.064,.129)
   }
  }
  mount(m,x,z-1,3.48,3.48,4.26)
 }
 function poolCourt(a,b,u,v){
  const x=(a+u)/2,z=(b+v)/2,w=(u-a+1)*.5,d=(v-b+1)*.5,m=tile(x,z);
  for(const [j,k] of [ink,gold,shadow,jade,aqua,blue].entries()){
   const r=1-j*.062;
   disk(m,k,x,.019+j*.009,z,w*r,d*r,16)
  }
  for(let i=-1;i<=1;i++){
   const A=x+w*i*.409,B=z+d*i*.128;
   disk(m,0x5dce97,A,.07,B,.318,.227,7);
   if(i)for(let j=0;j<6;j++){
    const a=j*tau/6;
    tri(m,j%2?peach:cream,[A,.07,B],[A+.244*sin(a),.304,B+.244*cos(a)],[A+.194*sin(a+.99),.142,B+.194*cos(a+.99)])
   }
  }
 }
 function belfry(x,z){
  const m=sheet(),pillars=[0,1,2,3,4,5,6,7],p=x%3===1;
  rod(m,night,0,0,0,1.534,3.193,1.356,8);
  for(const j of pillars){
   const a=(j+.5)*tau/8,u=sin(a),v=cos(a);
   for(let i=0;i<3;i++){
    const s=1.401-i*.049;
    const q=(w,h,r)=>[u*r+v*w,h+i*.933,v*r-u*w];
    quad(m,j%3===0?gold:brass,q(-.175,.384,s),q(.175,.384,s),q(.175,1.037,s-.028),q(-.175,1.037,s-.028));
    tri(m,hot,q(-.175,1.037,s-.028),q(.175,1.037,s-.028),q(0,1.157,s-.031))
   }
  }
  for(let i=0;i<4;i++)rod(m,i===3?gold:slate,0,.227+.955*i,0,1.581,.156,1.507,8);
  for(const s of both)for(const e of both)obelisk(m,s,0,e*1.581,.371,2.654);
  if(p)dome(m,0,0,3.396,1.579,1.893,[blue,blue,jade,aqua],0);
  else{
   mound(m,velvet,0,3.197,0,1.728,2.346,1.728,8);
   for(let j=0;j<3;j++){
    const k=1.79-j*.486;
    rod(m,j===0?brass:gold,0,3.238+j*.63,0,k,.106,k-.09,8)
   }
  }
  rod(m,brass,0,4.779,0,.189,1.014,.129,6);
  jewel(m,hot,0,5.87,0,.237,.572);
  mount(m,x,z-2,3.28,4.82,6.57)
 }
 for(let [x,y] of [[5,58],[8,56],[14,56],[17,59],[11,65],[17,65],[10,84],[18,79],[21,78],[22,86],[13,87]])garden(x,y);
 poolCourt(5,61,9,63);poolCourt(14,79,16,81);
 for(let [x,y] of [[32,60],[41,60],[33,74],[40,94],[70,87],[79,87],[81,92],[99,69],[105,82],[125,48],[88,31],[81,36]])garden(x,y,true);
 garden(96,16);garden(108,16);
 // Brass-roofed houses line the quieter streets. Towers and trees have
 // the same collision footprint as the bodies of their sprites.
 for(let [x,y] of [[24,84],[32,83],[37,84],[47,84],[47,75],[58,61],[74,67],[82,59],[66,89],[85,92],[95,76],[121,73],[113,51],[124,44],[82,33],[92,34],[122,26]])belfry(x,y);
 poolCourt(38,79,42,81);poolCourt(65,57,70,59);poolCourt(66,70,71,72);
 poolCourt(75,84,77,86);poolCourt(96,81,99,83);poolCourt(118,40,120,43);
 {
  const m=sheet();
  for(const s of both)obelisk(m,2.824*s,0,0,.483,3.221);
  rod(m,ink,0,0,0,2.57,.63,2.284,12);
  rod(m,gold,0,.61,0,2.304,.202,2.126,12);
  for(const s of [-1,0,1])jewel(m,mint,s,.92,0,.318,.637);
  dome(m,0,0,4.728,2.191,2.238,[ink,shadow,blue,slate],0);
  mound(m,blue,0,4.728,0,2.184,-2.169,2.184,7);
  for(const s of both){
   const p=a=>[2.978*sin(a),4.728+1.721*cos(a)+s*1.608*sin(a),2.595*cos(a)];
   for(let j=0;j<24;j++){
    girder(m,p(tau*j/24),p(tau*(j+1)/24),.069,brass,hot);
    if(!(j%6))jewel(m,s>0?gold:mint,...p(j*PI/12),.211,.335)
   }
  }
  jewel(m,hot,0,4.728,2.686,.599,1.056);
  for(let i=2;i<m.v.length;i+=3)if(m.v[i-1]<1.6)m.v[i]*=.54;
  mount(m,102,13,6.83,5.3,7.11)
 }
 // Suspended stone wings behind the three seals. The opposite islands
 // are joined by alternating open links, suspended over the cloud layer.
 function chain(a,b,sag,scale=1){
  const [x,y,z]=a,u=b[0]-x,v=b[1]-y,w=b[2]-z,d=hypot(u,w),n=max(3,round(hypot(d,v)/(1.49*scale)));
  const at=f=>[x+u*f,y+v*f-sag*sin(f*PI),z+w*f];
  for(let i=0;i<n;i++){
   const c=at((i+.5)/n),m=tile(c[0],c[2]),f=(v-sag*PI*cos(PI*(i+.5)/n))/n;
   if(i%2===0){
    girder(m,at((i-.19)/n),at((i+1.19)/n),.122*scale,amber,gold);continue
   }
   const v0=i%4===1?.176:.407;
   const p=(j,r)=>{
    const a=j*tau/8,offset=(v0-r)*scale*sin(a),q=(.674-r*.477)*cos(a);
    return [c[0]+q*u/n+offset*w/d,c[1]+q*f+(.427-r)*scale*sin(a),c[2]+q*w/n-offset*u/d]
   };
   for(let j=0;j<8;j++)quad(m,j<4?gold:amber,p(j,0),p(j+1,0),p(j+1,.179),p(j,.179))
  }
 }
 function bastion(x,z,y,r){
  const m=tile(x,z);
  mound(m,night,x,y,z,r,-r*2.4,r,7);
  rod(m,ink,x,y,z,r,.836,r,8);
  rod(m,brass,x,y+.742,z,r*1.04,.22,r*1.017,8);
  for(const j of [-1,0,1]){
   const a=x+j*r*.526,b=z+(j?.19:-.37)*r,w=r*(j?.214:.382),h=r*(j?1.39+random():2.74+random());
   rod(m,shadow,a,y+.952,b,w,h,w*.976,6);
   for(const s of both)for(let i=0;i<4;i++){
    const k=y+1.199+h*(.142+i*.181);
    quad(m,i%2?brass:hot,[a-.144*w,k,b+w*s],[a+.144*w,k,b+w*s],[a+.144*w,k+h*.116,b+w*s],[a-.144*w,k+h*.116,b+w*s])
   }
   rod(m,gold,a,y+h+.88,b,w*1.23,.26,w*1.19,6);
   mound(m,amber,a,y+h+1.1,b,w*1.31,w*2.63,w*1.31,6);
   mound(m,gold,a,y+h+1.1+w*1.06,b,w*.84,w*1.63,w*.84,6);
   jewel(m,hot,a,y+h+1.34+w*2.63,b,.17*w,.76*w)
  }
  cascade(m,x,z+r,0,1,.192*r,17)
 }
 for(const s of both){
  for(const [a,z,y,r] of [[20,9,2,3.5],[21,3,.3,2.614],[27,2,-2,4.78],[38,19,2,3.52],[38,48,1,2.784],[29,7,2,2.1]])
   bastion(36+s*a,z,y,r);
  chain([36+s*19,4,9],[36+s*37,9,19],5.18);
  chain([36+s*3,10.4,14],[36+s*23,16,3],4);
  chain([36+s*9,-.81,23],[36+s*28,-.85,37],6.618);
  chain([36+s*13,-.61,51],[36+s*28,-.71,40],5.56)
 }
 for(const [x,z,y,r] of [[-10,64,3,4.22],[11,102,2,3.78],[44,109,3,4.34],[73,111,6,3.02],[108,102,4,5.15],[136,94,-3,4],[142,52,1,4.85],[133,17,3,4.11],[93,-1,3,4.6],[71,12,1,3.03]])
  bastion(x,z,y,r);
 for(const [x,z,a,b] of [[8,59,30,61],[16,86,40,81],[32,46,8,81],[53,33,68,72],[99,67,70,84],[86,40,117,43],[120,42,124,75],[104,22,89,36],[50,24,89,33]])
  chain([x,-.964,z],[a,-.82,b],6.592,1.162);
 // The four stars on a moored postal sail, below the eastern outlook.
 const ferry=sheet();
 for(const s of both){
  const l=s>0?gold:brass;
  for(let i=0;i<8;i++){
   const q=(k,r)=>[s*r*(.787+.228*sin(k*PI/8))*k*.516,1.45+k*.704,1.07*sin(k*PI/8)*r];
   quad(ferry,s>0?(i%3?rose:0xbc315b):cream,q(i,.055),q(i+1,.055),q(i+1,1),q(i,1));
   girder(ferry,q(i,1),q(i+1,1),.062,l,hot)
  }
  for(let j=0;j<2;j++){
   const x=s*(.954+.934*j),k=s>0?cream:rose;
   jewel(ferry,k,x,4.89+j*.51,.759,.176,.586);
   girder(ferry,[x-.43,4.89+j*.51,.771],[x+.43,4.89+j*.51,.771],.05,k)
  }
  for(let i=0;i<10;i++){
   const p=(a,h)=>[4.63*cos(a*PI/10)*(1-.252*h),1.292-1.647*h,s*(1-.372*h)*sin(a*PI/10)*1.42];
   quad(ferry,i%2?amber:0x9f5038,p(i,0),p(i+1,0),p(i+1,1),p(i,1));
   girder(ferry,p(i,0),p(i+1,0),.107,brass,gold);
   if(i)jewel(ferry,mint,...p(i,.336),.11,.193)
  }
 }
 rod(ferry,brass,0,.73,0,.13,7.77,.065,6);
 tri(ferry,rose,[0,8.51,0],[2.18,8.03,.21],[0,7.491,0]);
 const postal=shape([ferry]);dynamic.add(postal);
 postal.position.set(99.5,-1.21,52.27);
 chain([95,0,52.27],[88,-.24,43],2.76);
 chain([104,0,52.27],[116,-.24,48],3.85);

 const sky=new T.Group(),atmosphere=sheet();
 const skyMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 function layer(m){
  const o=shape([m],true);o.material=skyMat;sky.add(o);return o
 }
 const bands=[[-82,0x45316c],[-37,0x82538d],[-18,0xbb6b8d],[-10,0xe8888b],[-5,0xffaf8d],[0,0xffc587],
  [4,0xffcb93],[7,0xffbf8b],[10,0xffaa8c],[13,0xff9a8d],[16,0xee8c9a],[19,0xd77ea1],[23,0xad74af],
  [28,0x855eab],[34,0x67589d],[46,0x44447c],[82,0x313562]];
 for(let i=0;i<24;i++)for(let j=0;j<bands.length-1;j++){
  const p=(k,b)=>[85*sin(k*tau/24),bands[b][0],85*cos(k*tau/24)];
  quad(atmosphere,bands[j][1],p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1))
 }
 const a=-.465;
 for(const [r,h,c] of [[15.2,78,0xffad76],[12.11,77,0xffcd75],[10.1,76,0xffe48a],[8.32,75,0xfffbd4]]){
  const p=i=>[h*sin(a)+r*sin(i*tau/42)*cos(a),9.892+r*cos(i*tau/42),-h*cos(a)+r*sin(i*tau/42)*sin(a)];
  for(let i=1;i<41;i++)tri(atmosphere,c,p(0),p(i),p(i+1))
 }
 for(let i=0;i<139;i++){
  const a=random()*tau,x=71*sin(a),z=71*cos(a),h=11+random()*32,r=.083+random()**3*.164;
  const u=r*cos(a),v=-r*sin(a);
  quad(atmosphere,cream,[x,h-1.43*r,z],[x+u,h,z+v],[x,h+1.43*r,z],[x-u,h,z-v])
 }
 layer(atmosphere);
 const clouds=[];
 for(let i=0;i<3;i++){
  const m=sheet();
  for(let j=0;j<18;j++){
   const a=j*tau/18+i*.632,d=65-i*10+random()*6;
   const x=d*sin(a),z=d*cos(a),y=4+random()*6-i*9.76;
   for(let k=-1;k<=1;k++){
    const r=6.6+random()*4.21-abs(k)*2.65;
    dome(m,x+cos(a)*k*7,z-sin(a)*k*7,y-abs(k)*2.38-7.116,r,r*.447,i===0?
      [0xe98d97,0xffad94,0xffdca6,0xffefba]:[0x9c618c,0xd583a1,0xffbcad,0xffd796],k*.33)
   }
  }
  clouds.push(layer(m))
 }
 // A second bank drifts under the whole city to fill the gaps below
 // the swaying links, even when looking nearly straight down.
 const sea=sheet();
 for(let x=-60;x<60;x+=6)for(let z=-60;z<60;z+=6){
  const p=(x,z)=>[x,-21+2.633*sin(x*.44)*cos(z*.134)+1.764*cos(x*.157+z*.493),z];
  const c=choice([0xd383a4,0xd77790,0xcb7ea0,0xb777a5]);
  tri(sea,c,p(x,z),p(x+6,z),p(x,z+6));
  tri(sea,choice([0xf2a494,0xe597a3,0xe8a1ac]),p(x+6,z+6),p(x,z+6),p(x+6,z))
 }
 const depths=layer(sea);
 dynamic.add(sky);

 const sparks=sheet(),sunDust=[],drops=[],firework=[],origin=[0,0,0];
 function slot(c){
  const k=sparks.v.length;
  quad(sparks,c,origin,origin,origin,origin);return k
 }
 for(let i=0;i<146;i++)sunDust.push({k:slot(choice([cream,gold,mint,hot])),x:random()*28,y:random()*10,z:random()*28,r:.017+.046*random()**2});
 for(const f of falls)for(let i=0;i<9;i++)drops.push({k:slot(i%2?ice:foam),f,a:random(),d:(random()*2-1)*f.w});
 for(let i=0;i<7;i++)for(let j=0;j<24;j++)firework.push({k:slot([hot,mint,cream,peach][i%4]),i,a:tau*j/24,r:(j%2?.55:.788)+random()*.232});
 const glow=shape([sparks],true),pos=glow.geometry.attributes.position,B=pos.array;
 glow.geometry.boundingSphere=new T.Sphere(new T.Vector3(W*.5,6,H*.5),171);
 glow.frustumCulled=false;dynamic.add(glow);
 function glint(k,x,y,z,u,v,h){
  function p(i,j){B[k++]=x+i*u;B[k++]=y+j*h;B[k++]=z+i*v}
  p(0,-1);p(1,0);p(0,1);p(0,-1);p(0,1);p(-1,0)
 }
 const wrap=(x,n)=>x-round(x/n)*n;
 function animate(t,cam,p,film){
  const eye=cam.position,m=cam.matrixWorld.elements;
  sky.visible=scene==='awakening'&&(!p.finale.open||player.y>11||Math.abs(player.x-36)>19||!!film?.shot);
  sky.position.copy(eye);
  depths.position.set(-.17*eye.x,-eye.y,-.209*eye.z);
  clouds.forEach((o,i)=>o.rotation.y=t*.0043*(1+i)*(i===1?-1:1));
  postal.position.y=-1.22+.209*sin(t*.869);
  postal.rotation.z=.041*sin(t*1.2);
  for(const q of sunDust){
   const a=q.x+t*.716,x=wrap(q.x-eye.x+t*.69,28),z=wrap(q.z-eye.z+.67*cos(a),28),y=wrap(q.y-eye.y+t*(.522+q.r),10);
   const w=q.r*min(1,max(0,x*x+z*z-7),14-abs(x),14-abs(z),5-abs(y));
   glint(q.k,eye.x+x,eye.y+y,eye.z+z,m[0]*w,m[2]*w,w*(1.5+.53*sin(a*4)))
  }
  for(const {k,f,a,d} of drops){
   const h=(t*.614+a)%1,r=.52+h*.754;
   glint(k,f.x+d*f.v+r*f.u,-1-h*(f.h-1),f.z-d*f.u+r*f.v,m[0]*.038,m[2]*.038,.541)
  }
  if(p.finale?.done)for(const {k,i,a,r} of firework){
   const s=(t*.243+i*.637)%1,g=(s*.965**s)**.549*5.21*r,u=i*tau/7,
    x=eye.x+36*sin(u)+g*cos(u)*sin(a),z=eye.z+36*cos(u)-g*sin(u)*sin(a),y=eye.y+4.53+(i%3)*1.167+g*cos(a)-s*s*3.087;
   const w=s<.71?.138:.138*max(0,1-(s-.71)*4.66);
   glint(k,x,y,z,m[0]*w,m[2]*w,w*1.367)
  }
  pos.needsUpdate=true
 }
 const sections=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 function buildSection(part){
  const size=part.length/10*9,vertices=new Float32Array(size),colors=new Float32Array(size);
  let n=0;
  for(const a of part.blocks){
   for(let i=0;i<a.length&&n<size;i+=10){
    const k=a[i];
    if(!paint.has(k))paint.set(k,new T.Color(k).toArray());
    const rgb=paint.get(k);
    for(let j=0;j<9;j++){vertices[n]=a[i+1+j];colors[n++]=rgb[j%3]}
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  geo.computeVertexNormals();geo.boundingSphere=part.sphere;
  const chunk=new T.Mesh(geo,mat);chunk.name='The Citadel';dynamic.add(chunk);return chunk
 }
 for(const part of pieces.values()){
  if(!part.length)continue;
  const bounds=new T.Box3(new T.Vector3(...part.lo),new T.Vector3(...part.hi));
  part.sphere=bounds.getBoundingSphere(new T.Sphere());sections.push(part)
 }
 pieces.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const part of sections){
    const s=part.sphere,d=cam.position.distanceToSquared(s.center);
    const show=d<(44+s.radius)**2&&frustum.intersectsSphere(s);
    if(show&&!part.mesh)part.mesh=buildSection(part);
    if(!part.mesh)continue;
    part.mesh.visible=show;
    if(d>(66+s.radius)**2){
     dynamic.remove(part.mesh);part.mesh.geometry.dispose();part.mesh=null
    }
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film);
 }
};
;

// citadel-vault.js
'use strict';
// The sea suspended above Genesis. All walks, piers and side courts use
// the same integer tile centres as the original Sky Vault collision map.
window.makeCitadelVault=function(base,{batch,dynamic,landmark,world}){
 const T=window.THREE,{sin,cos,abs,PI,max,min,floor,hypot,sqrt}=Math,tau=2*PI,sides=[-1,1];
 const ink=0x12162e,indigo=0x1d2053,dusk=0x514076,lilac=0x9983c7,
  navy=0x122b58,blue=0x204b86,bay=0x2279a1,deep=0x183458,glaze=0x26b4d5,
  aqua=0x58e9ff,ice=0xcffffb,mint=0x60ffce,jade=0x167486,
  shadow=0x5a3554,bronze=0x9d5046,brass=0xd5883c,gold=0xffbe50,butter=0xffea89,
  cream=0xfff5d8,blush=0xff92aa,coral=0xeb537c,peach=0xffbca0;
 const G=()=>new T.Group(),V=T.Vector3,cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),
  stone=new T.IcosahedronGeometry(),flat=new T.PlaneGeometry().rotateX(-PI/2),up=new V(0,1,0),
  tubes=new Map(),circles=new Map(),rings=new Map(),mats=new Map(),lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 let seed=684189;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(rand()*a.length)];
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...a)=>mesh(g,cube,c,...a),cut=(g,c,...a)=>mesh(g,gem,c,...a),
  tile=(g,c,x,y,z,w,d)=>mesh(g,flat,c,x,y,z,w,1,d);
 function drum(g,c,x,y,z,r,h,k=1,n=8){
  const id=n+'/'+k;
  if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(k,1,1,n,1,true));
  return mesh(g,tubes.get(id),c,x,y,z,r,h,r)
 }
 function disk(g,c,x,y,z,r,b=r,n=24,wall=false){
  const id=n+'/'+wall;
  if(!circles.has(id))circles.set(id,new T.CircleGeometry(1,n).rotateX(wall?0:-PI/2));
  return mesh(g,circles.get(id),c,x,y,z,r,wall?b:1,wall?1:b)
 }
 function ring(g,c,x,y,z,r,b,w,wall=false,n=48){
  const id=w/r+'/'+wall+'/'+n;
  if(!rings.has(id))rings.set(id,new T.RingGeometry(1-w/r,1,n).rotateX(wall?0:-PI/2));
  return mesh(g,rings.get(id),c,x,y,z,r,wall?b:1,wall?1:b)
 }
 function beam(g,c,x,y,z,a,b,d,w,h=w){
  const v=new V(a-x,b-y,d-z);
  const o=box(g,c,(x+a)*.5,(y+b)*.5,(z+d)*.5,w,v.length(),h);
  o.quaternion.setFromUnitVectors(up,v.normalize());return o
 }
 function star(g,c,x,y,z,r){
  cut(g,c,x,y,z,r*.18,r,r*.19);cut(g,c,x,y,z,r*.76,r*.18,r*.19)
 }
 function part(parent,group,x=0,y=0,z=0,material){
  const o=batch(group);parent.add(o);o.position.set(x,y,z);if(material)o.material=material;return o
 }
 const vault=G(),tiles=new Map(),isle=(a,b,u,v,d,pal)=>{
  for(let x=a;x<=u;x++){
   const step=max(0,d-min(x-a,u-x));
   for(let z=b+step;z<=v-step;z++)tiles.set(x+z*world.W,{pal})
  }
 };
 const lapis=[0x16355c,0x163762,0x1f487b,0x20416d,0x3476aa],
  plum=[0x33285f,0x342b62,0x402e6a,0x3d3470,0x8464a2],
  teal=[0x153d51,0x194859,0x1b5260,0x174058,0x297c80];
 dynamic.add(vault);
 isle(5,12,21,20,3,lapis);isle(11,20,15,22,0,lapis);
 isle(32,9,50,24,4,lapis);isle(59,11,78,25,5,lapis);
 isle(64,37,81,53,4,plum);isle(36,39,52,55,4,plum);
 isle(5,35,22,51,4,lapis);isle(27,29,34,37,2,teal);isle(54,27,60,32,2,teal);
 for(const [a,b,u,v] of [
  [32,16,50,18],[37,12,39,24],[45,13,47,24],[59,18,78,20],[66,18,68,25],
  [64,45,81,47],[69,37,71,50],[75,41,77,49],
  [36,46,52,48],[42,46,44,55],[37,39,39,51],[46,39,48,48],
  [5,43,22,45],[6,35,8,46],[11,44,13,49],[17,35,19,46]
 ])for(let x=a;x<=u;x++)for(let z=b;z<=v;z++){
  const q=tiles.get(x+z*world.W);if(q)q.lane=true
 }
 for(const [x,z,len,ns] of [
  [20,16,14],[17,20,17,1],[21,43,17],[50,17,10],[51,45,14],
  [69,25,13,1],[46,24,16,1],[56,19,9,1],[30,21,6],[30,21,9,1],[17,33,11],[38,24,17,1]
 ])for(let j=0;j<len;j++)for(let k=0;k<3;k++){
  const key=x+(ns?k:j)+(z+(ns?j:k))*world.W;
  if(!tiles.has(key))tiles.set(key,{span:true,ns:!!ns,lane:true})
 }
 // Grouping by floor section lets the renderer discard the rear half
 // of the walk, even in software mode. Gold inlays connect the exits.
 const sections=new Map();
 function group(x,z){
  const key=floor(x/12)+floor(z/12)*10;
  if(!sections.has(key))sections.set(key,G());
  return sections.get(key)
 }
 for(const [key,q] of tiles){
  const x=key%world.W,z=floor(key/world.W),g=group(x,z);
  if(q.span){
   tile(g,ink,x,-.014,z,1,1);
   for(const k of sides){
    tile(g,pick([0x575886,0x434e82,0x53537f]),q.ns?x:x+k*.251,0,q.ns?z+k*.251:z,q.ns?1:.481,q.ns?.481:1);
    tile(g,lilac,q.ns?x:x+k*.251+.208,.004,q.ns?z+k*.251+.208:z,q.ns?1:.029,q.ns?.029:1)
   }
  }else{
   tile(g,ink,x,-.013,z,1,1);
   tile(g,q.lane?q.pal[4]:pick(q.pal.slice(0,4)),x,0,z,.983,.983);
   if((x+z)%3===0)tile(g,q.lane?ice:blue,x+.405,.004,z+.405,.046,.046).rotation.y=.7854
  }
  for(const [u,v] of [[-1,0],[1,0],[0,-1],[0,1]]){
   const near=tiles.get(key+u+v*world.W);
   if(near){
    if(q.lane&&!near.lane)tile(g,brass,x+u*.454,.008,z+v*.454,u?.079:1,u?1:.079);
    continue
   }
   const edge=(c,y,b,w,l=1)=>tile(g,c,x+u*b,y,z+v*b,u?w:l,u?l:w);
   const side=(c,y,b,h,l=1)=>mesh(g,flat,c,x+u*b,y,z+v*b,u?h:l,1,u?l:h).rotation.set(v*PI/2,0,-u*PI/2);
   const tall=q.span?.69:2.42+rand()*2.13,ang=x*19+z*28;
   side(q.span?indigo:pick([0x1f2047,0x2d2959,0x162748]),-tall*.5,.5,tall);
   side(rand()>.4?brass:bronze,-.18,.505,.093);side(gold,-.107,.507,.034);
   if(!q.span){
    const shard=cut(g,ang%3?indigo:navy,x+u*.215,.11-tall,z+v*.215,.74,1.21+rand()*1.38,.74);
    shard.rotation.y=.785;
    side(ang%3?blue:brass,-1,.51,1.38,.18);
    side(ang%3?glaze:butter,-.65,.515,.44,.08)
   }
   edge(bronze,.009,.385,.23);edge(gold,.012,.4,.109);edge(butter,.014,.475,.044);
   if(q.span){
    edge(brass,.018,.91,.102);edge(butter,.022,.89,.054);
    edge(ink,.024,.65,.166,.2);edge(mint,.025,.65,.105,.121)
   }else if(!(ang%2))edge(cream,.015,.378,.2,.08)
  }
 }
 for(const g of sections.values())part(vault,g);
 // Star maps in the paving.
 function compass(g,x,z,r,rz,tint){
  disk(g,navy,x,.021,z,r,rz,56);
  for(const [q,col,w] of [[1,brass,.035],[.96,tint,.018],[.83,gold,.009],[.58,blue,.012],[.28,glaze,.023]])
   ring(g,col,x,.025,z,r*q,rz*q,r*w,false,56);
  for(let i=0;i<16;i++){
   const a=tau*i/16,u=cos(a)*r,v=sin(a)*rz;
   tile(g,i%2?gold:tint,x+u*.887,.029,z+v*.887,r*.043,rz*.043).rotation.y=.785;
   if(!(i%2)){
    const m=i%4?.5:.78;
    cut(g,i%4?brass:tint,x+u*m*.5,.031,z+v*m*.5,hypot(u,v)*m*.5,.008,rz*.14).rotation.y=-Math.atan2(v,u)
   }
  }
  disk(g,butter,x,.041,z,.097*r,.097*rz,8)
 }
 for(const [x,z,a,b,c] of [[13,16,6.99,3.84,mint],[14.65,45.38,2.42,1.32,mint],[73,46,3.81,1.8,blush],[40,17.25,2.68,1.34,mint],[30,31.75,1.39,1.09,aqua]])
  compass(base,x,z,a,b,c);
 for(const [x,z] of [[31,22],[18,34],[57,18]])compass(base,x,z,1.31,1.31,butter);
 for(let j=0;j<9;j++)tile(base,j%3?lilac:gold,13,.028,20.73+.24*j,4.95,.045);
 // Pools, bell glasses and lamp stands occupy the non-walkable
 // portions of the five island courts. Wide plinths read from behind.
 function plinth(g,x,z,r,b){
  for(const [y,h,c,k] of [[.083,.166,ink,1],[.18,.054,gold,.985],[.252,.09,blue,.94],[.326,.058,brass,.92]]){
   box(g,c,x,y,z,r*k,h,b*k)
  }
 }
 for(const [a,b,u,v] of [[40,20,44,22],[65,21,69,23],[73,40,76,43],[42,50,46,53],[13,39,16,41]]){
  const x=(a+u)*.5,z=(b+v)*.5,w=u-a+.98,r=v-b+.98;
  plinth(base,x,z,w,r);
  tile(base,bay,x,.36,z,w*.88,r*.88);tile(base,deep,x,.363,z,w*.795,r*.795);
  for(let i=0;i<24;i++){
   tile(base,pick([bay,jade,glaze,aqua]),x+(rand()-.5)*w*.69,.37,z+(rand()-.5)*r*.71,.13+.2*rand(),.025)
  }
  for(let i=-1;i<=1;i++){
   const px=x+i*w*.24,pz=z+i*i*.45-.35;
   mesh(base,stone,jade,px,.4,pz,.54,.114,.5);
   disk(base,0x4ecd9c,px,.519,pz,.342,.327,10);
   if(i===0)continue;
   for(let n=0;n<7;n++){
    const t=n*tau/7;
    cut(base,n%2?peach:blush,px+.154*cos(t),.626,pz+.154*sin(t),.132,.238,.122).rotation.set(.79*sin(t),0,-.79*cos(t))
   }
   cut(base,butter,px,.739,pz,.17,.172,.17)
  }
 }
 for(const [x,z] of [[34,14],[49,16],[63,15],[76,20],[71,50],[78,51],[50,51],[41,54],[18,43],[10,39],[8,49],[32,35],[58,31]]){
  const g=G(),c=x%3?mint:blush;
  plinth(g,0,0,2.93,1.93);
  for(let j=-1;j<=1;j++){
   const h=j?1+rand()*.34:2.32,a=j*.763;
   mesh(g,stone,indigo,a,.413,0,.61,.36,.73);
   cut(g,c,a,.644+h*.317,0,.35,h*.64,.49).rotation.z=-.211*j;
   cut(g,ice,a-.141,.974+h*.234,.21,.088,h*.37,.148).rotation.z=-.246*j
  }
  landmark(g,x,z-.5,2.93,1.93,2.97)
 }
 const sand=G();
 for(const [x,z] of [[42,14],[63,22],[74,16],[66,42],[79,48],[50,45],[39,51],[7,43],[11,50]]){
  const g=G();
  plinth(g,0,0,2.95,4.95);
  for(const k of sides){
   box(g,indigo,1.124*k,2.53,0,.38,4.65,.48);
   box(g,gold,1.127*k,2.53,0,.17,4.95,.52);
   cut(g,ice,1.12*k,4.86,0,.227,.586,.27)
  }
  for(let j of sides){
   for(const [dist,c,r,h] of [[1.65,gold,1.09,.16],[1.91,navy,1.31,.38],[2.13,brass,1.35,.1],[2.22,butter,1.35,.08]]){
    drum(g,c,0,2.61+j*dist,0,r,h,1,10);
    disk(g,c,0,2.61+j*dist+h*.5,0,r,r,10)
   }
  }
  for(const [y,c,r,k,h] of [
   [1.91,bay,.94,.111,1.47],[3.3,glaze,.11,8.5,1.47],[3.54,gold,.366,2.52,.884],[1.341,gold,.95,.14,.53]
  ])drum(g,c,0,y,0,r,h,k,10);
  for(const k of sides){
   const u=k*.635,v=k*.697;
   for(const d of sides)beam(g,ice,u,2.61+1.5*d,v,0,2.61,0,.047);
   for(const d of sides)beam(g,aqua,-u,2.61+1.5*d,v,0,2.61,0,.037)
  }
  cut(g,aqua,0,5.16,0,.413,.64,.413);star(g,cream,0,5.17,.36,.27);
  for(const k of sides)for(let j=0;j<3;j++)cut(sand,butter,x+j*.012,2.624-.183*j,z-2+k*(.15+.09*j),.046,.08,.046);
  landmark(g,x,z-2,3,4.96,5.8)
 }
 const grains=part(vault,sand);
 const flames=[];
 function torch(x,z,h,c){
  const g=G();
  box(g,ink,0,h*.46,0,.556,h*.92,.56);
  for(const k of sides)box(g,brass,k*.252,h*.46,0,.081,h*.97,.601);
  for(const [y,k,r,w] of [[.18,gold,.55,.16],[h-.15,brass,.483,.22],[h,gold,.587,.095]]){
   drum(g,k,0,y,0,r,w,1,8);disk(g,k,0,y+w*.5,0,r,r,8)
  }
  star(g,ice,0,h*.54,.298,h*.167);
  const obj=landmark(g,x,z,1.12,1.12,h+1.09),f=G();
  for(const s of sides)cut(f,c,s*.188,.34,0,.157,.36,.259).rotation.z=-.41*s;
  cut(f,c,0,.537,0,.261,.524,.302);cut(f,cream,0,.34,.103,.177,.323,.259);
  flames.push({obj,m:part(vault,f,x,h+.05,z,lit),x,z})
 }
 for(const [x,z] of [[11,42],[19,49],[34,18],[44,19],[61,19],[69,20],[70,41],[76,47],[40,47],[46,47]])torch(x,z,1.37,x%2?mint:blush);
 torch(8,12.6,2.81,mint);torch(21,14,2.81,mint);torch(9,19.5,.92,gold);torch(17,19,.92,gold);
 // Arch back to the Citadel. A winged star is visible from either side.
 const gate=G();
 for(const s of sides){
  box(gate,navy,2.48*s,1.45,0,.621,2.91,.68);
  for(const [y,c,w,h] of [[.196,bronze,.96,.392],[.45,gold,.89,.16],[1.363,bay,.656,1.66],[2.282,gold,.85,.22],[2.59,indigo,.974,.34],[2.81,butter,1.05,.131]])box(gate,c,2.48*s,y,0,w,h,w);
  for(const d of sides)star(gate,mint,2.48*s,1.47,d*.368,.425);
  for(let i=0;i<4;i++){
   const x=s*(.71+i*.348);
   cut(gate,gold,x,4.87-i*.091,0,.19,.773-i*.156,.19).rotation.z=-.96*s;
   cut(gate,butter,x,4.87-i*.091,.14,.115,.695-i*.156,.071).rotation.z=-.96*s
  }
 }
 for(let j=0;j<16;j++){
  const a=j*PI/16,b=(j+1)*PI/16;
  for(const [r,k,w] of [[2.71,gold,.153],[2.467,blue,.37],[2.238,mint,.131]])
   beam(gate,k,r*cos(a),2.76+r*.78*sin(a),0,r*cos(b),2.76+r*.78*sin(b),0,w,.535)
 }
 for(const s of sides){
  disk(gate,gold,0,4.79,s*.321,.702,.702,16,true);disk(gate,indigo,0,4.79,s*.341,.62,.62,16,true);star(gate,cream,0,4.79,s*.379,.57)
 }
 gate.rotation.y=-PI/2;
 landmark(gate,4.66,16,1.025,6.16,5.51);
 // Krakenor's stage. The bands carry a rotating tide dial and two chains
 // fixed to the guardian's outer arms. After the duel they hang free.
 const dais=G(),wheel=G(),wake=G(),spark=G(),anchors=G();
 for(const [y,k,r] of [[-.69,ink,4.67],[-.37,brass,4.57],[-.13,indigo,4.42],[.09,gold,4.29],[.207,bay,4.09]]){
  drum(dais,k,0,y,0,r,.34,1,40);
  disk(dais,k,0,y+.17,0,r,r,40)
 }
 disk(dais,navy,0,.385,0,3.82,3.82,48);
 ring(dais,mint,0,.39,0,3.83,3.83,.07);
 for(let j=0;j<64;j++){
  const a=j*2.4,r=2.1+rand()*1.64;
  tile(dais,j%3?glaze:mint,r*cos(a),.4,r*sin(a),.145+rand()*.566,.041).rotation.y=-a+PI/2
 }
 part(vault,dais,13,0,8.6);
 for(let j=0;j<3;j++){
  const a=tau*j/3;
  for(let k=0;k<14;k++){
   const q=a+.112*k,r=.37+.225*k;
   cut(wake,k%3?aqua:ice,r*cos(q),0,r*sin(q),.07,.03,.091+.012*k).rotation.y=-q
  }
 }
 const ripples=part(vault,wake,13,.418,8.6,lit);
 for(const k of sides){
  const tower=G();
  for(const d of [-1,1,0]){
   const x=1.176*d,h=7.6-abs(d)*1.9;
   box(tower,d?indigo:blue,x,h*.5-5,0,d?1.08:1.29,h+10,1.37);
   box(tower,brass,x,h*.5-5,0,.49,h+10,1.49);
   box(tower,glaze,x,h*.5-5,0,.354,h+10,1.56);
   box(tower,mint,x,h*.5-5,0,.099,h+10,1.62);
   for(const [y,c,w] of [[h-1.18,gold,1.24],[h-.94,navy,1.39],[h-.71,brass,1.41],[h-.55,butter,1.54]])box(tower,c,x,y,0,w,.212,w+.186);
   cut(tower,d?gold:mint,x,h+.187,0,.55,1.261,.55);
   star(tower,ice,x,h+.231,.498,.36)
  }
  disk(tower,brass,0,5.53,.89,.82,.82,14,true);
  disk(tower,navy,0,5.53,.917,.685,.685,14,true);
  ring(tower,gold,0,5.53,.975,.531,.531,.106,true,24);
  part(anchors,tower,8.32*k,0,0)
 }
 vault.add(anchors);anchors.position.set(13,0,7.46);
 const clock=G();
 disk(clock,navy,0,0,0,6.42,6.42,64,true);
 disk(clock,blue,0,0,.018,5.92,5.92,64,true);
 disk(clock,indigo,0,0,.032,4.66,4.66,64,true);
 for(let j=0;j<48;j++){
  const a=tau*j/48,u=cos(a),v=sin(a),length=!(j%4)?1.52:.62;
  beam(clock,j%4?bay:glaze,2.59*u,2.59*v,.074,4.638*u,4.638*v,.074,.056,.063);
  beam(clock,j%4?gold:butter,(5.86-length)*u,(5.86-length)*v,.128,5.86*u,5.86*v,.128,.124,.11);
  if(!(j%4)){
   cut(clock,mint,u*6.228,v*6.228,.186,.641,.179,.225).rotation.z=a;
   cut(clock,ice,u*6.203,v*6.203,.286,.336,.096,.147).rotation.z=a
  }
 }
 for(const [r,c,w] of [[6.51,brass,.195],[6.36,butter,.094],[5.97,gold,.138],[5.12,navy,.12],[4.86,aqua,.127],[4.57,ice,.043],[2.23,glaze,.073]])
  ring(clock,c,0,0,.149,r,r,w,true,64);
 for(let j=0;j<30;j++){
  const a=tau*j/30;
  star(wheel,j%3?cream:ice,4.88*cos(a),4.88*sin(a),0,j%3?.173:.396);
  for(const k of sides)cut(wheel,butter,4.88*cos(a+k*.058),4.88*sin(a+k*.058),0,.071,.071,.07)
 }
 const dial=part(vault,clock,13,4.27,3.87),hands=part(vault,wheel,13,4.27,4.18,lit);
 const chains=[],VEC=new V(),X=new V(1,0,0),linkGeo=new T.TorusGeometry(.303,.085,5,10);
 for(const side of sides)for(let i=0;i<12;i++){
  const m=mesh(vault,linkGeo,gold,0,0,0,1.278,.86,1);
  chains.push({side,i,m})
 }
 const amberMetal=new T.MeshLambertMaterial({color:gold,emissive:0x63350d,side:T.DoubleSide}),
  greenMetal=new T.MeshLambertMaterial({color:aqua,emissive:0x144755,side:T.DoubleSide});
 const drop=new V(),reach=new V();
 function link(v,k,s,u,t){
  const a=sin(u*PI);
  if(s){
   v.set(13+k*(8.32+u*.97*sin(.83*t+k)),5.53-7.77*u,8.45+u*.66*cos(.715*t));
   return
  }
  // Follow the two outer tentacles as the body bobs above the pool.
  const x=2.772+.139*sin(3*t+.348)+.071*cos(t*2.4),
   y=2.103+.407*sin(3*t+.13)+.23*sin(3.69*t),
   z=9.409+.27*sin(2.4*t+2.68);
  v.set(13+k*(8.32+u*(x-8.32)),5.53+u*(y-5.53)-.916*a,8.45+u*(z-8.45)+.116*a*sin(t))
 }
 for(let j=0;j<73;j++){
  const u=rand()*tau,v=rand()*PI;
  star(spark,j%2?mint:ice,cos(u)*4.62,2.45*cos(v),sin(u)*4.62,.029+rand()*.074)
 }
 const spray=part(vault,spark,13,3.29,8.51,lit);
 // Beyond the cliff edges the sea is nine levels below the island steps.
 // The ring of spillways feeds it through a network of hanging viaducts.
 const falls=G(),glints=G(),coast=G();
 const spires=[[1,-2],[26,4],[55,1],[80,4],[90,26],[90,53],[74,64],[43,65],
  [22,61],[0,53],[-9,29],[24,27],[52,34],[61,53],[83,33],[13,-13]];
 for(const [x,z] of spires){
  const h=rand()*6.6+5.37;
  for(const d of [1,-1,0]){
   const w=d?1.08:1.62,u=x+d*2.28,y=h-abs(d)*3.26;
   box(coast,indigo,u,y*.5-5,z,w*1.65,y+10,w*1.7);
   box(coast,blue,u,y*.5-5,z,w*1.27,y+10,w*1.88);
   box(coast,brass,u,y*.5-5,z,w*.287,y+10,w*1.95);
   box(coast,brass,u,y-.51,z,w*1.91,.58,w*1.96);
   box(coast,gold,u,y-.22,z,w*2.01,.13,w*2.07);
   cut(coast,d?deep:blue,u,y+.38,z,w*1.048,1.64*w,w*1.049).rotation.y=PI*.25;
   cut(coast,d?butter:mint,u,y+1.72*w,z,w*.27,.67*w,w*.29)
  }
  for(const d of sides){
   for(const [c,w,e] of [[bay,1.946,1.745],[glaze,1.51,1.803],[aqua,.752,1.88]]){
    box(coast,c,x,(h-9)*.5-.45,z+e*d,w,h+8,.13)
   }
   for(let i=0;i<13;i++){
    const k=(h+7.6)/13;
    box(falls,i%3?ice:mint,x+.419*sin(i*3.7),h-.986-rand()*.213-i*k,z+d*1.985,.088,k*rand()*.61,.093);
    cut(coast,aqua,x+rand()*3-1.5,-8.82,z+d*1.912+rand()*1.97-1,.55,.72,.63)
   }
  }
 }
 const loops=new T.TorusGeometry(1,.224,4,8);
 for(const [i,j,y,h,sag] of [
  [0,15,6,16,3.2],[15,1,16,7,3.92],[1,2,6,5,4.2],[2,3,5,7,3.4],[3,4,7,7,5.8],
  [4,14,6,3,1.63],[5,6,5,6,3.22],[6,7,5,6,3.84],[7,8,4,5,3.81],[8,9,5,5,5.1],
  [9,10,6,5,4.12],[10,0,12,12,1.34],[11,12,-2,-4,2.14],[12,13,-2,-2,3.61]
 ]){
  const [x,z]=spires[i],[a,b]=spires[j],n=Math.ceil(hypot(a-x,b-z)/1.343);
  for(let k=0;k<n;k++){
   const u=(k+.5)/n;
   const m=mesh(coast,loops,k%2?brass:bronze,x+(a-x)*u,y+u*(h-y)-sag*sin(u*PI),z+(b-z)*u,.88,.52,.6);
   VEC.set(a-x,h-y-sag*PI*cos(u*PI),b-z);
   m.quaternion.setFromUnitVectors(X,VEC.normalize());m.rotateX(k%2?1.118:-.17)
  }
 }
 part(vault,coast);
 const sprayFalls=part(vault,falls,0,0,0,lit);
 const water=G();
 tile(water,deep,43,-9.02,31,252,244);
 for(let i=0;i<1600;i++){
  const x=rand()*144-29,z=rand()*132-34;
  tile(water,pick([navy,blue,bay,glaze]),x,-9,z,.45+rand()*3,.104+rand()*.22);
  if(i%4===0)tile(glints,i%3?aqua:butter,x,-8.91,z,.27+rand()*.99,.059)
 }
 for(const [x,z,r] of [[7,25,6],[57,49,5],[77,29,6],[40,30,4.3]]){
  for(let i=0;i<14;i++){
   const q=r*(1-i/15),u=x+sin(i*.64),v=z+cos(i*.64);
   disk(water,[bay,blue,deep,navy,indigo][floor(i/3)],u,-8.87+i*.023,v,q,q,32);
   ring(water,i%4?glaze:aqua,u,-8.862+i*.023,v,q,q,.051+i%3*.044,false,32)
  }
 }
 part(vault,water);
 const flecks=part(vault,glints,0,0,0,lit);
 // A dark indigo zenith, the pink reflection of the dawn just past
 // the horizon and stars on the daylight side of the vault.
 const sky=G(),palette=[0x273264,0x4766a3,0xffbf9d,0xffc59f,0xc28ab0,0x876cb0,0x56549b,0x353581,0x252762,0x151b50,0x101748];
 const fade=new T.Color();
 for(let j=0;j<80;j++){
  const i=floor(j/8),c=fade.setHex(palette[i]).lerp(new T.Color(palette[i+1]),j%8/8).getHex();
  drum(sky,c,0,.5+j-12,0,71,1.02,1,24)
 }
 disk(sky,0x101748,0,67.5,0,71,71,24);
 for(let i=0;i<176;i++){
  const a=tau*rand();
  star(sky,i%3?ice:butter,65*sin(a),5+rand()*43,65*cos(a),.067+rand()*.317)
 }
 for(let i=0;i<88;i++){
  const a=tau*rand(),r=60+rand()*6;
  const x=r*cos(a),z=r*sin(a),y=rand()*3.1-1.87;
  mesh(sky,stone,pick([0x997aaa,0xd793ad,0xf7a895]),x,y,z,4.4+rand()*8,1+rand()*1.43,5);
  mesh(sky,stone,peach,x*.993,y+.86,z*.993,5.86,1.08,4.83)
 }
 const horizon=part(vault,sky,0,0,0,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false}));
 return (t,p,cam,film)=>{
  const free=!!p.finale?.won,eye=cam.position;
  horizon.visible=scene==='skyvault'||player.y<=11&&Math.abs(player.x-36)<=19;
  horizon.position.set(eye.x,0,eye.z);
  sprayFalls.position.y=-t*1.95%1.15;
  grains.position.y=-(t*.723%.183);
  flecks.position.x=sin(t*.54)*1.65;
  for(const {obj,m,x,z} of flames){
   m.visible=obj.visible;
   m.scale.set(1,.89+.139*sin(x+t*5.71),1);
   m.rotation.z=.122*sin(z+t*4.62)
  }
  const show=!(eye.z<11.9&&abs(eye.x-13)<4.2&&eye.z>-.86);
  dial.visible=hands.visible=show;
  anchors.visible=!(eye.z<10&&eye.z>2.32&&abs(abs(eye.x-13)-8.32)<4.04);
  spray.visible=show&&free;spray.rotation.y=.29*t;spray.position.y=3.27+.496*sin(t*.593);
  hands.rotation.z=t*(free?.329:.104);
  ripples.rotation.y=.647*t;
  for(const {side,i,m} of chains){
   m.visible=show&&anchors.visible;
   if(!m.visible)continue;
   m.material=free?greenMetal:amberMetal;
   link(drop,side,free,i/12,t);link(reach,side,free,(i+1)/12,t);
   m.position.lerpVectors(drop,reach,.5);VEC.subVectors(reach,drop);
   m.scale.x=max(1.15,VEC.length()*2.034);
   m.quaternion.setFromUnitVectors(X,VEC.normalize());
   m.rotateX((i%2?1.09:-.107)+.08*sin(t*1.23+i))
  }
 }
};
;

// citadel-props.js
// The Final Awakening · the Sky Key, anchors and five replies.
window.makeCitadelProps=function(base,helper,id){
 'use strict';
 id??=helper.id;
 const {batch,landmark}=helper,updates=[];
 const T=window.THREE,{min,max,sin,cos,PI}=Math,tau=PI*2,sides=[-1,1];
 const night=0x181739,navy=0x292858,iris=0x575196,blue=0x244687,sea=0x217d9b,teal=0x2ecbd3,
  mint=0x81fff0,ice=0xe5ffff,pink=0xffa6ae,bronze=0x9a474c,
  copper=0xe57939,amber=0xfaa72f,gold=0xffd55c,sun=0xffef99,cream=0xfff6d7;
 const mats=new Map(),tubes=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),
  orb=new T.IcosahedronGeometry(1),up=new T.Vector3(0,1,0);
 const ease=k=>{k=max(0,min(1,k));return k*k*(3-2*k)};
 function place(g,m,x=0,y=0,z=0){g.add(m);m.position.set(x,y,z);return m}
 const G=(g,...p)=>g?place(g,new T.Group(),...p):new T.Group();
 const pack=(g,b,...p)=>place(g,batch(b),...p);
 function part(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=place(g,new T.Mesh(geo,mats.get(c)),x,y,z);
  m.scale.set(w,h,d);return m
 }
 const box=(g,c,...p)=>part(g,cube,c,...p),cut=(g,c,...p)=>part(g,gem,c,...p),blob=(g,c,...p)=>part(g,orb,c,...p);
 function drum(g,c,x,y,z,r,h,ratio=1,n=10){
  const id=ratio+'-'+n;
  if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(ratio,1,1,n));
  return part(g,tubes.get(id),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,d,n=24)=>drum(g,c,x,y,z,r,d,1,n).rotateX(PI/2);
 function strut(g,c,x,y,z,u,v,w,r,d=r){
  const dir=new T.Vector3(u-x,v-y,w-z),o=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,dir.length(),d);
  o.quaternion.setFromUnitVectors(up,dir.normalize());return o
 }
 function star(g,c,x,y,z,r){
  cut(g,c,x,y,z,r*.278,r,.152*r);cut(g,c,x,y,z,r*.889,r*.222,.152*r);
  for(const b of sides)cut(g,c,x,y,z,.134*r,.611*r,.119*r).rotateZ(b*.784)
 }
 function pinion(g,k){
  for(let i=0;i<5;i++){
   const x=(3.198-.366*i)*k,y=(1.611-.559*i)*k,z=(.083*i)*k;
   const feather=G(g,.028*k,-.097*i*k,z);
   feather.rotation.z=Math.atan2(y+.097*i*k,x);
   const l=Math.hypot(x,y+.097*i*k);
   cut(feather,i%2?copper:bronze,l*.494,0,0,l*.577,.283*k,.181*k);
   cut(feather,i%2?gold:sun,l*.487,.08*k,.088*k,l*.53,.246*k,.149*k);
   cut(feather,cream,l*.572,.132*k,.194*k,l*.386,.082*k,.062*k)
  }
 }
 const rise=0xe35c62,berry=0xad3258,white=0xfffeff,indigo=0x343773,lapis=0x194497;
 const crests=[
  {id:'reef',bright:0x47c9ff,tip:0xaffbf9,deep:0x146ca6},
  {id:'crater',bright:0xff6954,tip:0xffda87,deep:0xae303c},
  {id:'hollow',bright:0x57f5a5,tip:0xdcffa2,deep:0x078271}
 ];
 const mix=(x,y,a)=>x+(y-x)*a;
 function hoop(g,c,x,y,z,r,w=.05,n=24,a=tau){
  const k='r'+[w/r,n,a].join(',');
  if(!tubes.has(k))tubes.set(k,new T.TorusGeometry(1,w/r,5,n,a));
  return part(g,tubes.get(k),c,x,y,z,r)
 }
 function mount(g,x,z,w,d,h,move){
  // Landmark culling must apply to the animated pieces as well as the base.
  const obj=landmark(g,x,z,w,d,h);
  const active=G(obj,x,0,z),update=move(active);
  updates.push((t,s,f)=>{if(obj.visible)update(t,s,f)})
 }
 function spire(g,x,z,h,r,c=sun){
  drum(g,navy,x,h*.46,z,r,h*.92,.73,8);
  drum(g,iris,x,.249,z,r*1.16,.436,.895,8);
  for(const b of sides){
   box(g,bronze,x+b*.4*r,h*.48,z+.704*r,.17*r,h*.832,.207*r);
   box(g,amber,x+b*.4*r,h*.48,z+.833*r,.103*r,h*.832,.09*r)
  }
  for(let i=0;i<3;i++)box(g,i%2?amber:c,x,h*(.302+.181*i),z+r*(.95-i*.046),.291*r,h*.097,.171*r);
  for(const f of [.177,.789,.892])drum(g,f===.789?copper:gold,x,h*f,z,(1.04-f*.095)*r,.19*r,1,8);
  drum(g,bronze,x,h+.35*r,z,r*.927,h*.22+.7*r,.09,8);
  cut(g,gold,x,h+.817*r,z+.008,r*.582,1.28*r,r*.602);
  cut(g,c,x,h+2.02*r,z,r*.185,.484*r,r*.169)
 }
 function stairs(g,z,w,n,h=.155,d=.25){
  for(let i=0;i<n;i++){
   const b=h*(i+1),u=z-i*d,l=w-i*.116;
   box(g,i%2?navy:indigo,0,b/2,u,l,b,d+.059);
   box(g,gold,0,b-.016,u+d*.5,l,.043,.062);
   box(g,berry,0,b+.009,u,l*.36,.024,d);
   for(const side of sides)box(g,sun,side*l*.15,b+.026,u,.043,.018,d)
  }
 }
 function chain(g,x,y,z,u,v,w,dip,r,n,c=gold){
  let a=x,b=y,d=z;
  for(let j=1;j<=n;j++){
   const q=j/n,xx=mix(x,u,q),yy=mix(y,v,q)-4*dip*q*(1-q),zz=mix(z,w,q);
   strut(g,j%2?bronze:night,a,b,d,xx,yy,zz,r*1.18);
   strut(g,j%2?c:amber,a,b+r*.25,d+r*.535,xx,yy+r*.25,zz+r*.535,r*.45);
   if(j<n)box(g,j%2?copper:c,xx,yy,zz,1.309*r,r*1.495,r*1.432).rotateZ(.75);
   a=xx;b=yy;d=zz
  }
 }
 function medallion(g,i,lit){
  const {bright,tip,deep}=crests[i];
  for(const [r,c,z] of [[1.077,bronze,0],[1.026,lit?tip:gold,.072],[.938,night,.139],[.856,lit?deep:navy,.176]])disc(g,c,0,0,z,r,.105,20);
  if(i===0){
   for(let k=-4;k<=4;k++){
    const a=k*.286,x=.637*sin(a),y=.912*cos(a)-.36;
    strut(g,deep,0,-.39,.255,x,y,.255,.188,.1);
    strut(g,bright,0,-.38,.326,x,y,.326,.125,.066);
    strut(g,tip,0,-.38,.375,x,y,.375,.047,.032);
    blob(g,tip,x,y,.338,.09,.09,.061)
   }
   blob(g,ice,0,-.373,.439,.24,.212,.164);
   cut(g,white,-.078,-.315,.575,.046,.076,.029)
  }else if(i===1){
   for(const s of sides){
    cut(g,bright,.424*s,.024,.274,.183,.437,.081).rotateZ(-s*.68);
    strut(g,tip,.326*s,-.08,.346,.655*s,.359,.346,.064)
   }
   cut(g,bright,0,-.204,.371,.535,.766,.091);
   // The burning ridge sits behind the brass base of the crown.
   box(g,lit?deep:navy,0,-.568,.447,.942,.546,.074);
   box(g,gold,0,-.332,.503,.986,.173,.115);
   box(g,sun,0,-.312,.579,.86,.047,.048);
   star(g,sun,0,.03,.498,.223);
   for(let a=-1;a<=1;a++)star(g,tip,.422*a,a?.477:.63,.36,.098)
  }else{
   for(const s of sides){
    strut(g,cream,0,-.153,.32,.42*s,.183,.32,.114);
    strut(g,cream,0,-.337,.32,.35*s,-.556,.32,.095);
    blob(g,bright,.344*s,.158,.336,.267,.233,.079);
    blob(g,tip,.235*s,.313,.358,.229,.196,.082)
   }
   box(g,cream,0,-.057,.405,.135,.824,.117);
   blob(g,bright,0,.391,.401,.3,.259,.106);
   star(g,white,0,.397,.526,.163)
  }
 }
 function pin(g,c,x,y,z,s){
  for(const side of sides){
   const wing=G(g,x+side*s*.3,y,z);
   pinion(wing,s);wing.scale.x=side
  }
  disc(g,bronze,x,y,z+.067,s*.93,.232,12);
  disc(g,navy,x,y,z+.205,s*.79,.094,12);
  cut(g,c,x,y,z+.292,.353*s,s*.657,.195)
 }
 function anchor(n,x,z){
  const g=G(),{id:key,bright,tip,deep}=crests[n];
  for(const [c,y,r,h] of [[night,.147,3.37,.309],[bronze,.322,3.314,.152],[gold,.453,3.289,.138],[navy,.626,3.109,.274],[indigo,.802,2.94,.119]]){
   drum(g,c,0,y,-.24,r,h,1,16).scale.z*=.668
  }
  for(const b of sides){
   spire(g,b*2.65,-.84,4.411,.44,tip);
   chain(g,0,6.329,-.706,b*2.66,5.016,-.844,.823,.124,9);
   const hook=[[0,1.19],[1.11,1.5],[2.03,2.04],[2.77,2.93],[3.16,3.942]];
   for(let j=1;j<hook.length;j++){
    const [a,h]=hook[j-1],[u,v]=hook[j];
    strut(g,bronze,b*a,h,.434,b*u,v,.434,.416,.41);
    strut(g,gold,b*a,h,.645,b*u,v,.645,.234,.137);
    strut(g,sun,b*a,h+.022,.72,b*u,v+.022,.72,.067,.048)
   }
   cut(g,gold,b*3.149,4.268,.469,.365,.79,.29).rotateZ(-b*.174);
   cut(g,tip,b*3.263,4.907,.469,.186,.41,.151).rotateZ(-b*.174);
   cut(g,bright,b*2.708,2.929,.77,.132,.267,.078);
   for(let j=0;j<3;j++)cut(g,j===1?tip:gold,b*(1.664+j*.556),.643,1.505-j*.353,.131,.199,.089)
  }
  box(g,navy,0,3.85,-.653,1.145,6.18,.866);
  for(const b of sides){
   box(g,copper,.485*b,3.982,-.18,.115,5.985,.114);
   box(g,bright,.377*b,3.942,-.154,.054,5.991,.114)
  }
  for(const [c,y,l] of [[bronze,6.072,3.95],[gold,6.246,3.97],[sun,6.396,3.54]])box(g,c,0,y,-.483,l,.187,.562);
  for(const b of sides)cut(g,tip,1.937*b,6.189,-.446,.161,.366,.183);
  disc(g,bronze,0,7.021,-.545,.87,.593);
  disc(g,night,0,7.021,-.228,.721,.104);
  hoop(g,tip,0,7.021,-.147,.523,.079);
  cut(g,bright,0,7.021,-.07,.188,.417,.179);
  cut(g,tip,0,7.88,-.55,.149,.278,.155);
  const y=3.798;
  disc(g,night,0,y,.093,2.219,.518);
  disc(g,deep,0,y,.353,2.056,.21);
  hoop(g,copper,0,y,.415,2.119,.119,24);
  for(let i=0;i<16;i++){
   const a=PI*i/8;
   cut(g,i%2?gold:tip,1.91*sin(a),y+1.91*cos(a),.51,.105,.158,.093).rotateZ(-a)
  }
  stairs(g,2.279,2.18,5,.176,.249);
  box(g,night,0,1.158,.441,3.31,.688,.799);
  for(const k of [.87,1.49])box(g,gold,0,k,.441,3.442,.136,.94);
  for(let i=0;i<9;i++)cut(g,iris,(i-4)*.356,1.168,.869,.112,.206,.081);
  mount(g,x,z,7,5,8.21,set=>{
   const options=[false,true].map(on=>{
    const b=G();medallion(b,n,on);return pack(set,b,0,y,.464)
   });
   const lights=Array.from({length:9},(_,i)=>cut(set,tip,(i-4)*.356,1.168,.934,.108,.185,.059));
   const group=G();
   for(let i=0;i<8;i++){
    const a=i*PI/4;star(group,i%2?tip:white,1.928*sin(a),1.928*cos(a),0,i%2?.129:.211)
   }
   const ring=pack(set,group,0,y,.803);
   return (t,s,f)=>{
    const lit=s.seals.includes(key),current=f?.kind==='starLock'&&f.id===key;
    const mask=current?f.board:lit?511:(s.boards?.[key]??(typeof anchorLights==='undefined'?0:anchorLights.start[key]));
    lights.forEach((m,i)=>m.visible=!!(mask&1<<i));
    options[0].visible=!lit;options[1].visible=lit;
    options[+lit].scale.setScalar(1.577+(lit?.028*sin(t*2):0));
    ring.visible=lit;ring.rotation.z=.27*t
   }
  })
 }
 function skyDoor(){
  const g=G(),mask=G(),y=4.35,doors=[],yz=[8.032,9.498,8.032];
  box(mask,navy,0,3.124,-.961,11.428,6.216,1.87);
  for(const s of sides){
   for(let i=0;i<3;i++){
    const x=(4.024+.889*i)*s;
    spire(g,x,.286-i*.556,7.336-i*1.27,.626-i*.032,i%2?mint:sun)
   }
   spire(g,3.422*s,.612,4.961,.383,mint);
   cut(g,ice,s*3.39,3.842,1.139,.225,.56,.194);
   for(let i=0;i<3;i++){
    const x=(4.011+i*.847)*s;
    box(g,indigo,x,1.021,.473,.926,2.051,1.765);
    box(g,bronze,x,2.052,.47,1.01,.181,1.89);
    box(g,gold,x,1.884,1.342,.917,.083,.078);
    cut(g,gold,x,1.051,1.423,.251,.53,.089);
    cut(g,teal,x,1.051,1.509,.162,.352,.069)
   }
   for(const [c,h,w] of [[night,.182,3.57],[bronze,.426,3.488],[gold,.545,3.462],[iris,.706,3.347]])box(g,c,s*4.47,h,0,w,h<.4?.4:.157,3.24)
  }
  stairs(mask,2.221,5.51,7,.146,.237);
  function arch(c,r,z,w){
   hoop(g,c,0,y,z,r,w,28,PI);
   for(const s of sides)box(g,c,s*r,y/2,z,w*1.812,y,w*1.896)
  }
  disc(mask,navy,0,y,-.376,3.562,.94,32);
  for(const p of [[night,3.527,.127,.416],[bronze,3.604,.519,.278],[gold,3.632,.764,.12],[navy,3.292,.552,.308],[sun,3.062,.719,.116],[iris,2.961,.362,.128]])arch(...p);
  for(let j=0;j<=16;j++){
   const a=PI*j/16;
   cut(g,j%2?copper:sun,3.318*cos(a),y+3.318*sin(a),.914,.142,j%2?.173:.278,.162).rotateZ(a-PI/2)
  }
  for(const [n,h] of yz.entries()){
   const x=(n-1)*3.94;
   if(n===1)for(const side of sides){
    strut(g,bronze,0,h,-.451,side*1.07,7.621,-.451,.332);
    strut(g,amber,0,h,-.206,side*1.07,7.621,-.206,.134)
   }
   pin(g,crests[n].bright,x,h,-.041,n===1?.844:.598)
  }
  // Bright opening behind the sliding pair. Keep the arch filled as keys retract.
  disc(mask,gold,0,y,.216,2.914,.147,28);
  box(mask,gold,0,2.681,.214,5.762,3.36,.147);
  disc(mask,sun,0,y,.306,2.654,.051,28);
  box(mask,sun,0,2.681,.297,5.286,3.36,.051);
  disc(mask,cream,0,y,.368,2.312,.061,28);
  box(mask,cream,0,2.681,.356,4.622,3.36,.061);
  mount(g,36,18,12.91,4.9,10.97,set=>{
   const fill=pack(set,mask);
   const badges=crests.map(({id},n)=>{
    const opts=[false,true].map(on=>{
     const coin=G();medallion(coin,n,on);return pack(set,coin,(n-1)*3.94,yz[n],.612)
    });
    return {id,opts}
   });
   for(const s of sides){
    const door=G(),links=G();
    for(let i=0;i<16;i++){
     const u=(i+.5)*.185,h=y+Math.sqrt(max(0,2.919**2-u**2));
     box(door,i%5?blue:indigo,s*u,(1+h)*.5,.518,.192,h-1,.166);
     if(!(i%4))box(door,navy,s*u,(1+h)*.5,.62,.043,h-1,.05)
    }
    for(const h of [1.221,1.62,4.88])box(door,navy,s*1.47,h,.664,2.94,.131,.073);
    box(door,gold,s*.029,4.082,.687,.063,6.083,.074);
    chain(links,s*2.915,.988,0,-s*2.915,-.991,0,.148,.174,15);
    doors.push({s,door:pack(set,door),links:pack(set,links,0,y,.956+(s===1?.117:0))})
   }
   const seal=G(),key=G(),rays=G(),glint=G(),traces=G();
   for(const [c,r,z] of [[bronze,1.282,0],[gold,1.154,.118],[night,1.053,.229],[blue,.965,.294]])disc(seal,c,0,0,z,r,.157);
   cut(seal,amber,0,0,.442,.488,.816,.28);cut(seal,sun,0,0,.636,.297,.642,.204);
   for(let i=0;i<12;i++){
    const a=PI*i/6;
    cut(seal,i%2?mint:sun,1.049*sin(a),1.049*cos(a),.356,.086,.125,.094).rotateZ(-a)
   }
   const lock=pack(set,seal,0,y,1.241);
   for(const [c,r,z] of [[bronze,.849,.008],[gold,.782,.122],[cream,.638,.196],[navy,.557,.226]])disc(key,c,0,.608,z,r,.105);
   for(let i=0;i<4;i++){
    const a=i*PI*.5;
    cut(key,i?sun:mint,.723*sin(a),.608+.723*cos(a),.233,.126,.284,.151).rotateZ(-a)
   }
   star(key,ice,0,.608,.36,.397);
   box(key,bronze,0,-.93,0,.349,1.75,.231);
   box(key,gold,0,-.93,.154,.229,1.738,.13);
   box(key,cream,-.059,-.93,.247,.068,1.666,.058);
   for(let i=0;i<2;i++){
    box(key,bronze,.252,-1.509+i*.429,0,.718-.115*i,.343,.287);
    box(key,sun,.253,-1.475+i*.429,.185,.702-.115*i,.189,.142)
   }
   const turn=pack(set,key,0,y,3.89);
   for(let i=0;i<32;i++){
    const a=i*PI/16;
    cut(rays,i%2?gold:white,sin(a)*1.76,cos(a)*1.76,.123,.084,i%2?.124:.322,.076).rotateZ(-a);
    cut(glint,i%2?ice:sun,sin(a)*2.3,cos(a)*2.3,.006,.045,i%2?.741:1.028,.023).rotateZ(-a);
    const h=(i*.647)%1;
    cut(traces,i%3?white:gold,1.991*sin(a*5),h*4.66-2.94,h*.916,.063,.173,.056)
   }
   hoop(rays,amber,0,0,0,1.791,.049);
   const halo=pack(set,rays,0,y,2.168),flash=pack(set,glint,0,y,2.191),dust=pack(set,traces,0,y,1.156);
   const beacon=G();star(beacon,gold,0,0,0,1.568);star(beacon,white,0,0,.167,1.257);
   const light=pack(set,beacon,0,y-.48,.781);
   return (t,s,f)=>{
    const opening=f?.kind==='openingFilm',age=opening?f.age:s.open?5:0;
    const lift=ease((age-.135)/1.152),twist=ease((age-1.348)/1.482),release=ease((age-2.297)/.49),open=ease((age-2.638)/1.262);
    const v=lift*(1-release);
    badges.forEach(({id,opts},i)=>{
     const lit=s.seals.includes(id),m=opts[+lit];
     opts[0].visible=!lit;opts[1].visible=lit;
     const a=tau*(i-1+twist)/3,r=3.006-1.681*twist;
     m.position.set(mix((i-1)*3.94,r*sin(a),v),mix(yz[i],y+r*cos(a),v),.615+v*1.844);
     m.scale.setScalar(.703-.125*v)
    });
    turn.visible=halo.visible=opening&&age>.094&&release<1;
    halo.rotation.z=t*.356+twist*PI*1.5;
    halo.scale.setScalar(ease((age-.09)/.846)*(1-release));
    turn.rotation.z=(1-lift)*.61-PI*twist;
    turn.scale.setScalar(ease((age-.09)/.894)*(1-release));
    turn.position.z=4.791-1.971*lift-.878*twist;
    lock.visible=release<1;lock.scale.setScalar(1-release);lock.rotation.z=-twist*PI;
    for(const {s:b,door,links} of doors){
     links.visible=release<1;links.scale.x=1-release;
     links.position.x=b*2.915*release;links.position.y=y-release*.941;
     door.visible=open<1;door.position.x=b*2.959*open;door.scale.x=1-open
    }
    const flare=sin(PI*ease((age-2.308)/1.591));
    flash.visible=flare>.002;flash.scale.setScalar(1.49*flare);flash.rotation.z=t*.659;
    fill.visible=opening||!s.open;
    dust.visible=light.visible=opening&&open>.002;
    dust.position.y=y+.44*sin(t*.91);dust.scale.x=open;
    light.scale.setScalar(open*(1+.051*sin(t*3.4)));light.rotation.z=.125*sin(t)
   }
  })
 }
 function skyWay(){
  const g=G(),b=G();
  for(const [c,r,h,y] of [[night,2.361,.244,.129],[copper,2.218,.189,.314],[gold,2.222,.082,.456],[navy,2.049,.108,.55],[teal,1.516,.054,.623],[blue,1.356,.044,.666]])drum(g,c,0,y,0,r,h,1,18).scale.z*=.768;
  for(const s of sides)spire(g,1.714*s,-.875,3.494,.329,mint);
  stairs(g,1.847,1.618,4,.148,.183);
  for(const [c,r,y,h] of [[bronze,1.129,-.325,.356],[night,1.761,-.071,.286],[gold,1.92,.068,.159],[sea,1.809,.167,.099],[navy,1.694,.24,.082]])drum(b,c,0,y,0,r,h,1,20).scale.z*=.632;
  for(const s of sides){
   const wing=G(b,1.517*s,.142,.071);pinion(wing,.836);
   wing.scale.x=s;
   box(b,bronze,1.568*s,.261,0,.643,.431,.443);
   disc(b,gold,1.566*s,.261,.256,.318,.176,10);
   cut(b,mint,1.566*s,.261,.398,.144,.21,.139);
   box(b,gold,s*1.107,-.109,.738,.885,.151,.222).rotateZ(s*.29)
  }
  cut(b,mint,0,-.306,.682,.324,.331,.268);
  disc(g,bronze,0,2.438,-1.022,1.479,.188);
  disc(g,gold,0,2.438,-.918,1.404,.114);
  disc(g,navy,0,2.438,-.829,1.288,.133);
  disc(g,sea,0,2.438,-.741,1.117,.118);
  cut(g,mint,0,2.738,-.603,.426,.69,.189);
  cut(g,white,0,2.738,-.445,.216,.447,.064);
  for(let j=-2;j<=2;j++)cut(g,j%2?gold:sun,j*.422,3.618-j*j*.077,-.787,.068,.138,.088);
  mount(g,26,47.5,4.9,4.01,4.35,set=>{
   const boat=pack(set,b,0,1.562,.594),plume=G();
   for(let j=0;j<6;j++)cut(plume,j%2?ice:mint,.735*sin(j*PI/3),0,.735*cos(j*PI/3),.057,.302,.072);
   const lights=pack(set,plume,0,1.099,.594);
   return t=>{
    boat.position.y=1.562+.103*sin(t*2.064);boat.rotation.z=.041*sin(t*2.064);
    boat.scale.setScalar(.612);lights.rotation.y=t*.787;lights.position.y=boat.position.y-.536
   }
  })
 }
 // Each reply is a different instrument. The lamps along its base keep count.
 function bell(g){
  for(const s of sides){
   box(g,bronze,s*1.774,3.041,-.267,.301,4.619,.372);
   box(g,gold,s*1.774,3.041,-.052,.153,4.619,.104);
   for(let j=0;j<4;j++)box(g,j%2?iris:berry,s*1.774,1.557+j*1.059,-.262,.367,.23,.477);
   chain(g,1.786*s,4.96,-.309,s*2.077,2.586,.808,.244,.103,9)
  }
  for(const [h,w,c] of [[5.167,4.34,bronze],[5.374,4.574,berry],[5.638,4.743,gold],[5.828,4.516,navy]])box(g,c,0,h,-.27,w,.232,.721);
  for(let j=-2;j<=2;j++)cut(g,sun,.792*j,5.39,.139,.093,.19,.071);
  cut(g,cream,0,5.865,-.283,.193,.245,.239);
  return set=>{
   const shell=G(),hammer=G();
   hoop(shell,gold,0,-.114,0,.269,.096,12);
   for(const [c,r,y,h,q] of [[bronze,.823,-.603,.512,.51],[gold,.872,-.872,.114,.97],[amber,1.008,-1.413,1.031,.817],[copper,1.318,-2.111,.398,.756],[sun,1.349,-2.306,.136,1],[gold,1.439,-2.422,.124,.953],[bronze,1.366,-2.537,.113,1],[night,1.232,-2.608,.051,1]]){
    drum(shell,c,0,y,0,r,h,q,20)
   }
   for(let i=0;i<8;i++){
    const a=i*PI/4;
    const plaque=G(shell,.961*sin(a),-1.514,.961*cos(a));plaque.rotation.y=a;
    cut(plaque,sun,0,0,0,.244,.442,.204);
    cut(plaque,berry,0,0,.143,.156,.287,.169)
   }
   drum(hammer,copper,0,-1.306,0,.079,2.68);
   blob(hammer,gold,0,-2.668,0,.324,.321,.326);
   strut(hammer,rise,0,-2.718,0,-.182,-3.404,.181,.111);
   cut(hammer,berry,-.185,-3.51,.181,.118,.27,.116);
   const body=pack(set,shell,0,5.017,0),strike=pack(set,hammer,0,5.017,0),pulses=[];
   for(let i=0;i<2;i++)pulses.push(hoop(set,i?sun:ice,0,3.381,0,1,.027));
   return (t,lit,active,f)=>{
    const on=lit||active,a=.029*sin(2*t)+(on?.202*sin(4.37*t):0);
    body.rotation.z=a;strike.rotation.z=-a*.833;
    pulses.forEach((m,i)=>{
     const k=(t*.6955+i*.5)%1;
     m.visible=on&&k<.872&&k>.05;m.scale.setScalar(1.06+k*1.621);m.scale.z*=1-k;
     m.position.y=3.301+k*.35;m.position.z=-.323+.93*k
    })
   }
  }
 }
 function clock(g){
  for(let i=0;i<60;i++){
   const a=i*PI/30,s=i%5===0;
   cut(g,s?sun:teal,1.563*sin(a),3.424+1.563*cos(a),.439,s?.086:.033,s?.186:.083,.071).rotateZ(-a)
  }
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   cut(g,i?gold:ice,1.237*sin(a),3.424+1.237*cos(a),.46,.081,.119,.109).rotateZ(-a)
  }
  for(let i=-2;i<=2;i++){
   const x=.24*i,y=2.552+sin(i*1.047)*.062;
   blob(g,i%2?teal:mint,x,y,.466,.154,.047,.05)
  }
  return set=>{
   const hands=[];
   for(const i of [0,1,2]){
    const b=G(),c=[gold,mint,rise][i],r=[.852,1.284,1.543][i];
    box(b,c,0,r*.36,0,i===2?.034:.101,r*1.168,.078);
    cut(b,i===2?pink:cream,0,r*.844,.043,i===2?.042:.117,.224,.049);
    hands.push(pack(set,b,0,3.424,.582+i*.086))
   }
   disc(set,gold,0,3.424,.816,.149,.116,12);
   cut(set,mint,0,3.424,.939,.083,.122,.096);
   return (t,lit)=>{
    const minute=lit?59:42+4.38*sin(t*.471);
    hands[0].rotation.z=(60-minute)*PI/360;
    hands[1].rotation.z=-minute*PI/30;
    hands[2].rotation.z=lit?PI/30:-t*.71
   }
  }
 }
 function starChart(g){
  for(let i=0;i<34;i++){
   const a=i*2.39,r=1.514*Math.sqrt((i+.5)/34);
   cut(g,i%3?teal:cream,sin(a)*r,3.424+cos(a)*r,.449,.027,.043,.028)
  }
  const points=[[-1.071,.323],[-.607,.919],[.21,-.261],[.745,.697],[1.073,-.764],[-.114,-.988]];
  for(let j=0;j<points.length;j++){
   const [x,y]=points[j],[u,v]=points[(j+1)%points.length];
   strut(g,ice,x,3.424+y,.495,u,3.424+v,.495,.039)
  }
  return set=>{
   const lights=points.map(([x,y],i)=>{
    const a=G();star(a,i%2===0?sun:ice,0,0,0,.177);
    return pack(set,a,x,3.424+y,.58)
   });
   const orbit=G();
   for(let n=0;n<3;n++){
    const a=n*tau/3;
    const badge=G(orbit,1.761*sin(a),1.761*cos(a),.644);badge.scale.setScalar(.363);medallion(badge,n,true)
   }
   const compass=pack(set,orbit,0,3.424,0);
   return (t,lit)=>{
    lights.forEach((m,i)=>m.scale.setScalar(.884+sin(t*3.488+i)*.23));
    compass.rotation.z=lit?0:.227*sin(t*.831)
   }
  }
 }
 function tideLens(g){
  for(let j=0;j<6;j++){
   const c=[sea,teal,0x44e2d6,0x77fbee,0x98ffed,ice][j];
   disc(g,c,0,3.424,.444+j*.024,1.551-.169*j,.028,24)
  }
  for(let j=-3;j<=3;j++)cut(g,j%2?mint:sun,j*.292,2.088,.651,.063,.089,.094);
  for(let j=-1;j<=1;j++){
   const o=hoop(g,j?cream:gold,0,3.424+j*.153,.599,1.713,j?.03:.049);o.scale.y*=.418
  }
  return set=>{
   const eye=G(),jewel=G();
   cut(eye,lapis,0,0,0,.568,.983,.261);
   cut(eye,night,0,0,.204,.268,.699,.169);
   star(eye,ice,-.163,.377,.363,.253);
   star(jewel,cream,0,0,0,.255);
   const pupil=pack(set,eye,0,3.424,.715),spark=pack(set,jewel,-.942,4.375,.839);
   return (t,lit)=>{
    pupil.position.x=lit?0:.526*sin(t*1.438);
    spark.scale.setScalar(.893+.211*cos(t*3.91));spark.rotation.z=t*.54
   }
  }
 }
 function brokenChain(g){
  // A dark escutcheon separates the broken link from the far lanterns.
  box(g,navy,0,1.32,-.828,.884,1.64,.501);
  for(const [c,r,z] of [[bronze,1.946,-.956],[gold,1.838,-.837],[night,1.748,-.699]]){
   disc(g,c,0,2.8,z,r,.152,20).scale.x*=1.112
  }
  for(let i=-3;i<=3;i++){
   const a=i*.306;
   cut(g,i%2?teal:ice,1.66*sin(a),2.8-1.503*cos(a),-.567,.062,.145,.059).rotateZ(a)
  }
  pin(g,sun,0,4.864,-.414,.522);
  for(const s of sides){
   chain(g,s*2.118,3.155,.757,s*1.792,2.628,.125,.339,.179,5);
   spire(g,s*1.987,-.529,3.66,.347,sun)
  }
  return set=>{
   const links=sides.map(s=>{
    const b=G();
    for(const [c,z,w] of [[bronze,0,.276],[amber,.094,.233],[sun,.236,.101]]){
     const m=hoop(b,c,0,0,z,.776,w,23,PI*1.614);m.scale.y*=.841;m.rotation.z=-PI*.807
    }
    for(const j of sides)cut(b,cream,-.627,.368*j,.251,.092,.138,.075);
    const m=pack(set,b,0,2.837,0);m.scale.x=s;return m
   });
   const rays=G();
   for(let j=-1;j<=1;j++)star(rays,j?sun:white,.158*j,.719*j,.449,j?.177:.441);
   const flare=pack(set,rays,0,2.837,0);
   return (t,lit)=>{
    const f=lit?.367+.044*cos(t*1.964):.109+.076*sin(t*4.71);
    links.forEach((m,i)=>{
     m.position.x=sides[i]*(.762+f);
     m.rotation.z=sides[i]*(.173+f*.34)
    });
    flare.scale.setScalar(.54+f*1.377)
   }
  }
 }
 function reply(n,x,z){
  const g=G(),color=[gold,mint,pink,teal,0xffb488][n];
  for(const [c,y,r,h] of [[night,.173,2.421,.321],[bronze,.376,2.323,.154],[gold,.482,2.293,.083],[indigo,.618,2.163,.22],[blue,.779,1.961,.106]]){
   drum(g,c,0,y,-.181,r,h,1,16).scale.z*=.856
  }
  for(const b of sides)spire(g,b*2.07,.695,2.549,.327,color);
  if(n>0&&n<4){
   box(g,bronze,0,1.436,-.399,1.575,1.764,.794);
   disc(g,night,0,3.424,-.095,2.093,.666);
   disc(g,gold,0,3.424,.22,2.048,.16);
   disc(g,blue,0,3.424,.313,1.901,.101);
   disc(g,night,0,3.424,.37,1.722,.081);
   hoop(g,color,0,3.424,.397,1.753,.062);
   for(const b of sides){
    cut(g,color,b*1.787,3.424,.499,.249,.126,.144);
    chain(g,b*1.915,3.274,-.111,b*2.07,1.746,.733,.22,.088,7)
   }
   cut(g,gold,0,5.388,.12,.333,.511,.25);
   cut(g,color,0,5.401,.383,.164,.304,.171)
  }
  stairs(g,2.172,1.836,5,.168,.192);
  box(g,night,0,.792,1.031,2.283,.437,.43);
  box(g,gold,0,1.03,1.036,2.311,.084,.461);
  const build=[bell,clock,starChart,tideLens,brokenChain][n](g);
  for(let i=0;i<4;i++)disc(g,iris,(i-1.5)*.484,.851,1.285,.182,.101,8);
  mount(g,x,z,4.92,4.93,[6.12,5.918,5.918,5.918,5.78][n],set=>{
   const lamps=Array.from({length:4},(_,i)=>disc(set,i===3?sun:mint,(i-1.5)*.484,.851,1.358,.118,.061,8));
   const motes=G();
   for(let i=0;i<10;i++){
    const a=i*PI/5;
    cut(motes,i%2?cream:color,2.194*sin(a),1.114+3.754*((i*.671)%1),2.013*cos(a),.055,.188,.061)
   }
   const sparks=pack(set,motes),animate=build(set);
   return (t,s,f)=>{
    const lit=s.echoes>n,active=f?.kind==='knockCard'&&f.o?.n===n;
    const count=active&&f.page==='puzzle'?f.notes.length:lit?4:0;
    lamps.forEach((m,i)=>m.visible=i<count);
    sparks.visible=lit;sparks.rotation.y=t*.59;sparks.position.y=.38*sin(t*1.661);
    animate(t,lit,active,f)
   }
  })
 }
 if(id==='awakening'){
  skyDoor();skyWay();anchor(0,10,34);anchor(1,36,31);anchor(2,62,34);
  reply(0,40,73);reply(1,69,63);reply(2,102,71)
 }else if(id==='skyvault'){
  reply(3,67,15);reply(4,43,43)
 }
 return (t,p,cam,f)=>{for(const update of updates)update(t,p.finale,f)}
};
;

// citadel-tracks.js
// Brass keepsakes, tide markers and the winged skiff between restored signals.
window.makeCitadelTracks=function(base,{batch,dynamic,look,world,landmark},id){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x151d43,sea=0x4384cb,teal=0x226976,mint=0x75f4ee,rose=0xd1faff,lemon=0xffe184,pale=0xfffae2,brass=0xc4eaff;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const tracks=citadelTracks.filter(o=>o.area===id),wild=[];
 for(const {x,y:z} of tracks){
  const g=group(),b=group();
  disk(g,teal,0,.078,0,.478,.099);
  for(let j=0;j<8;j++){
   const a=j*PI/4,m=mesh(g,gem,j%2?sea:rose,.262*sin(a),.188,.262*cos(a),.126,.344,.142);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.881
  }
  dot(g,lemon,0,.243,0,.233);
  for(const [r,c,h] of [[.451,mint,.081],[.391,ink,.106]])disk(b,c,0,0,0,r,h).rotation.x=PI*.5;
  dot(b,mint,0,-.098,.081,.194,.144,.078);
  for(let j=-1;j<=1;j++)dot(b,mint,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
  wild.push({icon:asset(b,x,1.18,z),bed:asset(g,x,0,z)})
 }

 const salvage=lastKnock.tokens.filter(o=>o.area===id).map(drop=>{
  const g=group();
  for(const [c,r,l] of [[0x632e38,.367,.098],[lemon,.327,.122],[0x273572,.265,.165]]){
   disk(g,c,0,0,0,r,l).rotation.x=PI*.5
  }
  for(const k of [-1,1]){
   for(let j=0;j<3;j++)mesh(g,gem,lemon,k*(.377-j*.041),.057-.094*j,0,.23-j*.031,.074,.039).rotation.z=k*(.603-.11*j);
   mesh(g,gem,pale,0,0,.091*k,.069,.26,.064);
   mesh(g,gem,pale,0,0,.091*k,.203,.067,.064);
   mesh(g,gem,mint,0,0,.138*k,.122,.145,.064)
  }
  const glint=mesh(dynamic,gem,pale,drop.x,.33,drop.y,.05,.13,.05);
  return {drop,glint,m:asset(g,drop.x,.68,drop.y)}
 });
 let key;
 if(id==='awakening'){
  const f=group();
  for(const [r,c,h] of [[.156,0xaa5b25,.619],[.109,0x5e3950,.68],[.067,lemon,.736]])disk(f,c,0,0,0,r,h).rotation.z=PI*.5;
  for(const j of [-1,1])disk(f,lemon,j*.239,0,0,.181,.066).rotation.z=PI*.5;
  mesh(f,gem,pale,0,.272,0,.068,.213,.071);
  key=asset(f,55,.62,25)
 }
 const sled=group(),deck=group(),tails=[];
 box(deck,ink,0,.123,0,1.291,.239,1.91);box(deck,lemon,0,.26,0,1.307,.111,1.941);
 box(deck,teal,0,.337,0,1.062,.088,1.786);
 for(const k of [-1,1]){
  for(let i=0;i<5;i++){
   const m=mesh(deck,gem,i%2?lemon:pale,k*(1.741-i*.117),.245+i*.03,.562-i*.281,1.39-.12*i,.148,.246);
   m.rotation.y=.51*k;m.rotation.z=.16*k
  }
  for(let i=-1;i<=1;i++)mesh(deck,gem,mint,.613*k,.388,.612*i,.144,.201,.141)
 }
 const body=batch(deck);sled.add(body);
 for(let i=0;i<16;i++)tails.push(mesh(sled,gem,[mint,pale,rose,lemon][i%4],0,0,0,.079));
 dynamic.add(sled);
 let skin,seeker;
 return (t,p,cam,film)=>{
  wild.forEach(({icon,bed},i)=>{
   const o=tracks[i];
   icon.visible=bed.visible=!film?.shot&&abs(o.x-cam.position.x)<29&&abs(o.y-cam.position.z)<29;
   icon.position.y=1.17+.078*sin(i+t*2.6);icon.quaternion.copy(cam.quaternion)
  });

  if(key){key.visible=!p.finale.found&&!film?.shot;key.rotation.y=t*1.7;key.position.y=.61+.113*sin(t*2.5)}
  for(const {drop,m,glint} of salvage){
   const seen=distance(drop,player)<=4||lastKnock.known(drop),here=!film?.shot&&!p.finale.tokens.includes(drop.n);
   glint.visible=here&&!seen;glint.position.y=.413+.12*sin(3*t+drop.n);
   m.visible=here&&seen;
   if(m.visible){m.quaternion.copy(cam.quaternion);m.rotateY(.55*sin(t*1.71+drop.n));m.position.y=.727+.11*sin(t*2.31+drop.n)}
  }
  const ride=film?.ride;
  sled.visible=!!ride;if(!ride)return;
  if(!seeker||skin!==look()){
   if(seeker)sled.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);sled.add(seeker);seeker.scale.multiplyScalar(.92)
  }
  sled.position.set(ride.x,ride.y+.196,ride.z);sled.rotation.order='YXZ';sled.rotation.y=-ride.yaw;
  sled.rotation.z=.196*sin(ride.k*2*PI);sled.rotation.x=.125*cos(ride.k*PI);
  seeker.position.set(0,.423,0);seeker.userData.animate?.(t,0,t*3);
  tails.forEach((m,i)=>{
   const f=(ride.k*4.23+i*.31)%1;
   m.position.set((i%2?1:-1)*(.254+f*.57),.24*sin(t*4+i)+.137*f,.71+f*4.6);
   m.scale.set(.075,.086,.78*(1-f))
  })
 }
};
;

// citadel-home.js
'use strict';
// The last crossing. Both travellers go past the same pier at sunrise.
window.makeCitadelHome=function({batch,partner,people3}){
 const T=window.THREE,{PI,sin,cos,abs,min,max}=Math,tau=PI*2;
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(48,1,.085,174);
 scene.background=new T.Color(0xffb092);scene.fog=new T.FogExp2(0xffbdab,.013);
 const sun=new T.DirectionalLight(0xffe6c5,2.1);sun.position.set(16,30,3);
 scene.add(sun,new T.HemisphereLight(0xfff4f4,0xeeb8cb,1.63));
 const G=()=>new T.Group(),cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1),stone=new T.IcosahedronGeometry(),
 cyl=new T.CylinderGeometry(1,1,1,12),diamond=new T.OctahedronGeometry(),wheel=new T.TorusGeometry(.338,.085,5,20),mats=new Map();
 const chalk=0xfff8e0,foam=0x97fff4,ink=0x152349,blue=0x244684,brass=0xd58228,gold=0xffc451,cream=0xffe9a2,
 red=0xdf3b41,ochre=0xa4452a,teal=0x0d929c,sea=0x176c9d,rose=0xffbea1,glass=0x47e7fa;
 let seed=12700;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function mesh(g,shape,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
  const o=new T.Mesh(shape,mats.get(c));o.scale.set(w,h,d);o.position.set(x,y,z);g.add(o);return o
 }
 const box=(g,c,...args)=>mesh(g,cube,c,...args),tube=(g,c,...args)=>mesh(g,cyl,c,...args);
 function mount(g,parent=scene,lit=false){
  const o=batch(g);parent.add(o);
  if(lit)o.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
  return o
 }
 const sky=G(),bay=G(),docks=G(),boat=G(),ship=G(),party=G();
 const colors=[0xffd292,0xffbd92,0xffa495,0xeb8597,0xbe739a,0x8664a0,0x514d84,0x45447a];
 for(let i=0;i<8;i++){
  const band=new T.CylinderGeometry(99,99,8.15,36,1,true);
  mesh(sky,band,colors[i],0,-4+i*8,0)
 }
 for(let i=0;i<3;i++)mesh(sky,orb,[0xffb47e,0xffdc82,0xffffcf][i],-81+i,16,13,1,13-i*2,13-i*2);
 for(let i=0;i<64;i++){
  const x=-65+random()*16,z=random()*179-94,y=7+random()*33;
  mesh(sky,stone,i%3?0xffc599:0xffddaf,x,y,z,2,.2+random()*.72,2+random()*7);
 }
 for(let i=0;i<44;i++){
  const y=3+random()*10;
  mesh(sky,stone,0x99658a,-61,y-12,i*3-75,7,7+y*.51,5)
 }
 mount(sky,scene,true);
 box(bay,sea,0,-.7,0,184,1,234);
 for(let x=-56;x<29;x+=4)for(let z=-75;z<68;z+=3){
  const col=[0x267ea9,0x2994ae,0x2a90bd,0x2d79a2,0x29699e][Math.floor(random()*5)];
  mesh(bay,stone,col,x,-.51,z+random(),3,.49+random()*.12,3);
  if(random()<.61)box(bay,random()<.54?0x63d4d9:0x95fef7,x,.12,z,1+random()*2,.027,.03+random()*.13)
 }
 for(let i=0;i<160;i++){
  const x=random()*51-49;
  box(bay,i%2?gold:chalk,x,.141,12+x*.14+(random()-.5)*7,.36+random()*2,.025,.04+random()*.11)
 }
 mount(bay);
 // The outer harbour, lamp piers and the striped entrance light.
 for(let n=-10;n<=10;n++){
  const z=4.95*n,x=-38+4*sin(n*.44),h=4+random()*9;
  box(docks,0x3d426d,x,1,z,10,2.31,5);
  box(docks,0x6a5382,x,2+h*.5,z,5,h,4.26);
  box(docks,0x433771,x,2+h,z,5.68,.55,4.71);
  for(let j=3;j<2+h;j+=1.12)for(let k=-1;k<=1;k++)box(docks,(j+n)%4<1?cream:gold,x+2.53,j,z+1.14*k,.09,.44,.55);
  if(n%2===0){
   const a=mesh(docks,diamond,0x53345b,x,h+2,z,3.95,4.5,3.3);a.rotation.y=PI*.25;
   tube(docks,gold,x,h+6.42,z,.059,1.68);
   box(docks,red,x,h+7.11,z-.69,.102,.622,1.439)
  }
 }
 for(const z of [-22,-8,13,31,45]){
  box(docks,ochre,-22.5,1,z,18,.56,3.9);
  for(let n=0;n<7;n++)for(const s of [-1,1]){
   tube(docks,ink,-28+n*2.3,.675,z+1.92*s,.22,3.69);
   tube(docks,gold,-28+n*2.3,2.55,z+1.92*s,.23,.29)
  }
 }
 for(const [x,z,h] of [[-24,-19,8],[-18,24,14],[-23,43,9]]){
  tube(docks,ink,x,1,z,3.95,2.27);
  for(let j=0;j<5;j++)tube(docks,j%2?red:chalk,x,2+h*(.1+j/5),z,2.44-j*.17,h/5);
  for(const [y,c,r,b] of [[0,ink,2.61,.47],[.5,gold,2.43,.25],[1.64,cream,1.38,2.04],[2.78,red,2.29,.4],[3.15,ink,1.31,.43]])tube(docks,c,x,2+h+y,z,r,b);
  for(let j=0;j<6;j++)tube(docks,ink,x+1.45*sin(j*tau/6),h+3.6,z+1.45*cos(j*tau/6),.11,2.2);
  mesh(docks,diamond,gold,x,h+5.6,z,.44,1.06,.44)
 }
 mount(docks);
 // Raised bow, brass rubbing strake, cabin, twin funnels and a life ring.
 for(const [c,y,w,h,d] of [[ink,.361,3.5,1,7.6],[red,.66,3.76,.5,7.87],[chalk,1,3.88,.32,7.98],[gold,1.214,3.97,.16,8.14],[ochre,1.33,3.87,.13,7.99]]){
  box(boat,c,0,y,-.52,w,h,d);
  const tip=box(boat,c,0,y,3.04,w*.693,h,w*.693);tip.rotation.y=PI*.25
 }
 box(boat,chalk,0,2.21,-2.29,3.34,1.79,3.73);
 box(boat,teal,0,3.15,-2.29,3.77,.264,4.02);
 box(boat,gold,0,3.296,-2.29,3.7,.1,3.96);
 box(boat,blue,0,3.89,-1.97,2.9,1.14,1.66);box(boat,red,0,4.53,-1.97,3.31,.207,2.14);
 for(const i of [-1,1]){
  for(let n=0;n<4;n++){
   const z=-3.61+n*.83;
   box(boat,ink,i*1.682,2.42,z,.043,.673,.674);box(boat,cream,i*1.716,2.42,z,.035,.517,.514);
   tube(boat,brass,i*1.95,1.716,n*1.05-.21,.047,.72);
  }
  box(boat,gold,i*1.953,2.075,1.396,.093,.093,3.397);
  box(boat,glass,i*1.465,3.945,-1.97,.03,.68,1.382);
  box(boat,cream,i*.672,3.944,-1.132,1.177,.682,.052);
  box(boat,ink,i*.658,2.26,-.396,1.048,1.3,.09);
  box(boat,glass,i*.658,2.443,-.328,.827,.808,.059);
  mesh(boat,wheel,red,i*1.76,1.94,-1.104).rotation.y=PI/2;
  for(const [c,y,r,h] of [[ink,4.3,.32,2.09],[red,4.76,.347,.824],[cream,5.04,.36,.21],[ink,5.368,.39,.185]])tube(boat,c,.79*i,y,-3.438,r,h)
 }
 tube(boat,ink,0,2.256,4.698,.047,2.1);box(boat,red,0,3.09,4.352,.065,.482,.79);
 mount(boat,ship);
 const seat=G();
 mesh(seat,orb,ink,.0,-.146,0,1.111,.281,1.472);
 mesh(seat,orb,gold,.0,-.057,0,1.072,.223,1.467);
 mesh(seat,orb,red,.0,.022,0,1.031,.167,1.386);
 for(const k of [-1,1]){
  for(let j=-2;j<=2;j++){
   mesh(seat,diamond,ink,k*1.06,-.33,j*.422,.106,.42,.264);
   mesh(seat,diamond,gold,k*1.125,-.33,j*.422,.099,.278,.166)
  }
 }
 const saddle=mount(seat,party);saddle.position.y=-.139;
 const whale=partner('Krakenor',false),guide=partner('Tideclaw',false);
 guide.scale.multiplyScalar(.77);party.add(guide);scene.add(ship,whale,party);
 const spray=[],stars=[],smoke=[];
 for(let i=0;i<36;i++)spray.push(mesh(ship,stone,i%2?foam:chalk,0,0,0));
 for(let i=0;i<24;i++)stars.push(mesh(whale,diamond,i%2?cream:gold,0,0,0));
 for(let i=0;i<12;i++)smoke.push(mesh(ship,stone,i%4?0xffeee1:0xffc5b3,0,0,0));
 let hero,lookKey,buddy,buddyKey;
 return (r,unused,t,W,H,seaRoute,look,lead)=>{
  const tag=JSON.stringify(look);
  if(!hero||lookKey!==tag){
   if(hero)party.remove(hero);hero=people3.makeHero(look);lookKey=tag;
   hero.scale.multiplyScalar(.91);party.add(hero)
  }
  const key=lead?.name+':'+lead?.radiant;
  if(key!==buddyKey){
   if(buddy)party.remove(buddy);
   buddyKey=key;buddy=lead?partner(lead.name,lead.radiant):null;
   if(buddy){party.add(buddy);buddy.scale.multiplyScalar(.66)}
  }
  const u=min(1,t/5.67),v=u*u*(3-2*u),z=-11.3+24.6*v,sway=.056*sin(t*3.7);
  ship.position.set(seaRoute?0:-9.8,.034+sway,z+(seaRoute?0:-12+24*v));ship.rotation.z=.034*sin(t*3.1);
  whale.scale.setScalar(seaRoute?2.91:4.07);
  whale.rotation.y=PI;whale.rotation.z=.047*sin(t*2.3);
  whale.position.set(seaRoute?-13:0,(seaRoute?4.36:3.92)+.53*sin(t*2.09),z+(seaRoute?-8+14*v:0));
  whale.userData.animate?.(t,0,t*5);
  saddle.visible=!seaRoute;
  if(seaRoute){party.position.copy(ship.position);party.position.y+=1.39;party.position.z+=1.31;party.rotation.z=ship.rotation.z}
  else{
   party.position.copy(whale.position);party.position.y+=5.73+.257*sin(t*3.69);party.position.z-=.216;
   party.position.x-=.24*sin(t*2.3);
   party.rotation.z=whale.rotation.z-.019*sin(2.2*t);
  }
  hero.rotation.y=PI+.26;hero.userData.animate?.(t,0,t*3);
  guide.position.set(.51,.004,seaRoute?1.01:.762);guide.rotation.y=PI+.29;guide.userData.animate?.(t,0,t*4);
  if(buddy){buddy.position.set(.586,.003,seaRoute?-.94:-.733);buddy.rotation.y=PI+.51;buddy.userData.animate?.(t,0,t*4)}
  spray.forEach((m,i)=>{
   const k=(t*.566+i*.207)%1;
   m.position.set((i%2?1:-1)*(1.42+k*2.12),.073+sin(k*PI)*.228,4-k*12.8);
   m.scale.set(.18+.261*k,.077+.111*sin(k*PI),.33+k*.593)
  });
  smoke.forEach((m,i)=>{
   const k=(t*.68+i*.188)%1;
   m.position.set(i%2?.79:-.79,5.56+1.412*k,-3.44-k*3.842);m.scale.setScalar(.43*(1-k**2))
  });
  stars.forEach((m,i)=>{
   const k=(i/24+t*.412)%1;
   m.position.set((i%2?1:-1)*(.62+.539*k),.608+.367*cos(i*12.61+k*3),.21+k*2.57);
   m.scale.set(.031*(1-k),.082*(1-k),.029*(1-k))
  });
  const dist=(seaRoute?13.87:14.46)*max(1,.852*H/W),angle=.57-.91*v,h=seaRoute?3.55:7.7;
  camera.position.set(dist*cos(angle),h+dist*(.188+.098*v),z+dist*sin(angle));camera.lookAt(0,h,z);
  camera.aspect=W/H;camera.fov=W<H?58:48;camera.updateProjectionMatrix();camera.updateMatrixWorld();
  r.render(scene,camera)
 }
};
;

// beach-cafe3.js
// Brinebell's café is an open, single-storey rest stop on a sandbar.
// Walk east or west down the centre lane. The chart owns all interactions.
(function(T){
'use strict';
window.makeBeachCafe3 = function(base,{batch,dynamic}) {
 const {sin,cos,PI,sqrt}=Math, tau=2*PI;
 const ink=0x173d51, shadow=0x164757, teal=0x007c84, lagoon=0x17bcae, ice=0xa1f5df,
       gold=0xffb833, brass=0xd88528, honey=0xffdf78, coral=0xf55c51, apricot=0xff8a67,
       milk=0xfff5dc, white=0xfffcf2, cedar=0xa65434, walnut=0x683d37, oak=0xe29154,
       indigo=0x2f6071, lime=0x9ed648, leaf=0x42ab73, seaweed=0x187665;
 const cube=new T.BoxGeometry(), jewel=new T.IcosahedronGeometry(1), oct=new T.OctahedronGeometry(1);
 const colors=new Map(),shapes=new Map();
 const material=c=>{
  if(!colors.has(c)) colors.set(c,new T.MeshLambertMaterial({color:c}));
  return colors.get(c)
 };
 const group=()=>new T.Group();
 const add=(a,geo,c,x,y,z,w=1,h=1,d=1)=>{
  const m=new T.Mesh(geo,material(c));m.position.set(x,y,z);m.scale.set(w,h,d);a.add(m);return m
 };
 const box=(a,c,x,y,z,w,h,d)=>add(a,cube,c,x,y,z,w,h,d);
 const gem=(a,c,x,y,z,w,h=w,d=w)=>add(a,jewel,c,x,y,z,w,h,d);
 const barrel=(a,c,x,y,z,r,h,ratio=1,n=8,d=r)=>{
  const id=ratio+'_'+n;
  if(!shapes.has(id))shapes.set(id,new T.CylinderGeometry(ratio,1,1,n));
  return add(a,shapes.get(id),c,x,y,z,r,h,d)
 };
 function beam(a,c,p,q,w,d=w){
  const v=new T.Vector3(...p),b=new T.Vector3(...q),u=v.clone().lerp(b,.5);
  const m=box(a,c,u.x,u.y,u.z,w,v.distanceTo(b),d);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(v).normalize());return m
 }
 // Ground and lettering share simple coloured faces, including in the software renderer.
 function faces(a){
  const verts=[],rgb=[];
  const tri=(c,A,B,C)=>{
   const {r,g,b}=material(c).color;
   verts.push(...A,...B,...C);rgb.push(r,g,b,r,g,b,r,g,b)
  };
  const quad=(c,A,B,C,D)=>{tri(c,A,B,C);tri(c,A,C,D)};
  function rect(c,x,y,z,w,d){
   const l=x-w*.5,r=x+w*.5,b=z+d*.5,t=z-d*.5;
   quad(c,[l,y,b],[r,y,b],[r,y,t],[l,y,t])
  }
  function oval(c,x,y,z,rx,rz,n=12){
   const pt=i=>[x+rx*sin(tau*i/n),y,z+rz*cos(tau*i/n)];
   for(let i=0;i<n;i++)tri(c,[x,y,z],pt(i),pt(i+1))
  }
  function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
   geo.computeVertexNormals();add(a,geo,white,0,0,0)
  }
  return {tri,quad,rect,oval,finish}
 }
 const floor=faces(base),{rect,oval}=floor;
 let seed=7231;
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 // A shallow turquoise rim, wavelets and two level sand ramps meeting the boardwalks.
 for(let s of [-1,1]){
  const edge=i=>{
   const x=i/2-.5,z=10+s*(1.86+5.78*sqrt(1-((x-11.5)/12)**2)+.28*sin(x*2)+.21*sin(x*4.6));
   return [[x,.035,10],[x,.035,z],[x,-.105,z+s*.41],[x,-.33,z+s*.64],
           [x,-.385,z+s*.83],[x,-.407,z+s*1.22],[x,-.436,z+s*(1.81+.26*cos(x*3))]]
  };
  for(let i=0;i<48;i++){
   const a=edge(i),b=edge(i+1);
   [0xffdd99,0xffc077,0xe6914d,0xfff9dc,0x86eed7,0x45d9d6].forEach((c,j)=>{
    if(s>0)floor.quad(c,a[j+1],b[j+1],b[j],a[j]);else floor.quad(c,a[j],b[j],b[j+1],a[j+1])
   });
   const x=a[0][0],z=a[1][2];
   rect(i%2?honey:milk,x,.039,z-.23*s,.12+rand()*.18,.051);
   if(i%4===1)rect(0xd1fff8,x,-.393,z+1.58*s,.31,.058);
   if(i%3===1)rect(ice,x,-.40,z+2.66*s,.17,.052)
  }
 }
 for(let side of [-1,1]){
  const x=11.5+10*side;
  rect(0xffedbd,x,.04,10,4,2.87);
  for(let i=0;i<37;i++)rect(i%3?0xfdd492:milk,x+rand()*3.61-1.8,.043+rand()*.001,8.68+rand()*2.6,.07+rand()*.22,.058+rand()*.044);
  for(let z of [8.54,11.46]){
   for(let i=0;i<4;i++){
    const p=x+i-1.5;
    barrel(base,cedar,p,.23,z,.077,.44);
    barrel(base,milk,p,.41,z,.091,.084);
    if(i<3)beam(base,brass,[p,.285,z],[p+1,.285,z],.042)
   }
  }
 }
 // The café deck and its woven runner. Keep all walking surfaces below y=.078.
 box(base,walnut,11.5,-.11,9.5,16.08,.32,10.1);
 for(let i=0;i<32;i++){
  const x=3.75+i*.5;
  for(let k=0;k<3;k++){
   const z=4.5+(k+.5)*10/3;
   rect([0xe59c64,0xe8a46d,0xf2b177,0xeeab71][Math.floor(rand()*4)],x,.056,z,.49,3.308);
   rect(0xffcd88,x-.206,.057,z,.032,3.308);
   rect(0xd58a52,x+.11,.058,z-.88+rand()*1.76,.035,.21+rand()*.34)
  }
  for(let z of [8.64,11.36,14.32])rect(cedar,x,.06,z,.051,.051)
 }
 rect(ink,11.5,.061,10,15.8,2.54);
 rect(lagoon,11.5,.062,10,15.75,2.42);
 rect(teal,11.5,.063,10,15.56,1.9);
 for(let z of [9.02,10.98])rect(honey,11.5,.065,z,15.62,.065);
 for(let i=0;i<27;i++){
  const x=3.92+i*.583;
  for(let z of [8.87,11.13])floor.quad(i%2?milk:ice,[x,.066,z+.069],[x+.15,.066,z],[x,.066,z-.069],[x-.15,.066,z])
 }
 for(let s of [-1,1])for(let i of [0,.65]){
  const q=11.5+s*(6.08+i);
  for(let j of [-1,1])floor.quad(honey,[q,.067,10],[q-.39*s,.067,10+.39*j],[q-.15*s,.067,10+.39*j],[q+.24*s,.067,10])
 }
 // Backbar, striped shade and the raised marquee cut away on reverse camera angles.
 const back=group(),letter=faces(back);
 const font={
  A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],C:[15,16,16,16,16,16,15],
  E:[31,16,16,30,16,16,31],F:[31,16,16,30,16,16,16],H:[17,17,17,31,17,17,17],
  I:[31,4,4,4,4,4,31],L:[16,16,16,16,16,16,31],N:[17,25,25,21,19,19,17],
  R:[30,17,17,30,20,18,17],É:[31,16,16,30,16,16,31]
 };
 function lettering(str,x,y,z,h,c){
  const b=h/7;
  let l=x-(str.length*6-1)*b*.5;
  const bar=(start,end,row)=>{
   const a=l+b*start,f=l+b*end,t=y+h*.5-b*row,d=t-b*1.018;
   letter.quad(c,[a,d,z],[f,d,z],[f,t,z],[a,t,z])
  };
  for(const ch of str){
   if(ch==='É'){bar(2,3,-1.37);bar(3,4,-1.78)}
   if(font[ch])font[ch].forEach((bits,r)=>{
    for(let i=0;i<5;){
     if(!(bits&16>>i)){i++;continue}
     const start=i;while(i<5&&(bits&16>>i))i++;bar(start,i,r)
    }
   });
   l+=b*6
  }
 }
 box(back,teal,11.5,1.41,4.72,15.66,2.74,.27);
 box(back,indigo,11.5,1.61,4.92,15.62,2.16,.15);
 for(let i=0;i<6;i++){
  const x=5.25+i*2.5;
  box(back,lagoon,x,1.78,5.02,2.38,1.62,.10);
  box(back,0x71d7e8,x,1.98,5.08,2.22,1.04,.045);
  box(back,ice,x,1.53,5.11,2.22,.12,.02);
  box(back,milk,x,1.18,5.14,2.37,.12,.22);
  for(let j of [-.57,-.29])box(back,0xaff3ec,x+j,2.02,5.114,.103,.83,.02).rotation.z=-.48;
  box(back,oak,x,1.97,5.16,.078,1.01,.07)
 }
 for(let x of [3.86,6.5,9,14,16.5,19.14]){
  box(back,cedar,x,1.45,5.19,.19,2.78,.21);
  box(back,oak,x+.017,1.45,5.31,.095,2.7,.032);
  for(let y of [.27,2.37])box(back,honey,x,y,5.19,.24,.12,.29)
 }
 box(back,ink,11.5,2.82,5.64,16.32,.21,2.61);
 for(let i=0;i<25;i++){
  const x=3.7+i*.65,c=i%2?milk:coral;
  box(back,c,x,3.03,5.59,.652,.105,2.92).rotation.x=.211;
  box(back,c,x,2.58,7.014,.651,.34,.084);
  barrel(back,c,x,2.43,7.014,.319,.083,1,10,.19).rotation.x=PI/2
 }
 box(back,ink,11.5,3.66,6.19,11.18,1.48,.35);
 box(back,brass,11.5,3.68,6.39,11.08,1.41,.087);
 box(back,teal,11.5,3.69,6.44,10.91,1.26,.063);
 box(back,shadow,11.5,3.69,6.49,10.76,1.11,.064);
 lettering('BRINEBELL',9.16,3.66,6.53,.514,milk);
 lettering('BEACH CAFÉ',13.62,3.66,6.53,.514,honey);
 for(let s of [-1,1]){
  const x=11.5+4.87*s;
  for(let i=-2;i<=2;i++)gem(back,i%2?apricot:coral,x+i*.107,3.70-Math.abs(i)*.035,6.567,.11,.315,.093).rotation.z=-i*.35;
  box(back,honey,x,3.42,6.59,.33,.063,.082);
  for(let i=0;i<3;i++)gem(back,milk,11.5+s*(5.88+i*.72),2.26,6.73,.105,.135,.11)
 }
 letter.finish();
 // Separate, labelled service bays for the medic, provisions trader and chef.
 box(base,cedar,11.91,.53,6.89,12.52,.95,.96);
 box(base,walnut,11.91,1.01,6.89,12.84,.112,1.12);
 box(base,oak,11.91,1.09,6.89,12.81,.086,1.099);
 for(let x of [8,12,16]){
  const paint=x===8?teal:x===12?0xd96130:indigo;
  box(base,paint,x,.51,7.39,3.91,.81,.053);
  for(let i of [1,-1]){
   box(base,honey,x+i*1.49,.55,7.425,.054,.69,.032);
   box(base,milk,x+i*1.05,.51,7.43,.33,.069,.041)
  }
  // Signs are high enough to read above the hosts.
  barrel(back,ink,x,2.31,7.112,.477,.13,1,12).rotation.x=PI/2;
  barrel(back,honey,x,2.31,7.19,.434,.065,1,12).rotation.x=PI/2;
  barrel(back,paint,x,2.31,7.23,.385,.05,1,12).rotation.x=PI/2
 }
 for(let v of [0,1])box(back,white,8,2.31,7.27,v?.524:.155,v?.155:.524,.034);
 box(back,white,12,2.235,7.275,.435,.32,.025);
 for(let s of [1,-1])box(back,white,12+s*.114,2.464,7.27,.058,.166,.027);
 box(back,white,12,2.54,7.27,.27,.055,.027);
 for(let i=-1;i<=1;i++)gem(back,white,16+i*.135,2.38+(i===0?.09:0),7.27,.16,.153,.051);
 box(back,white,16,2.21,7.27,.402,.22,.024);
 const backdrop=batch(back);dynamic.add(backdrop);
 function cup(x,y,z,c){
  barrel(base,milk,x,y+.031,z,.186,.042,1,8);
  barrel(base,c,x,y+.128,z,.094,.168,1.35);
  barrel(base,walnut,x,y+.214,z,.11,.014);
  box(base,c,x+.123,y+.14,z,.095,.106,.062)
 }
 function juice(x,y,z,c){
  barrel(base,c,x,y+.165,z,.108,.325,1.23);
  barrel(base,milk,x,y+.316,z,.14,.052);
  beam(base,coral,[x,y+.32,z],[x+.079,y+.54,z],.033);
  gem(base,lime,x-.09,y+.343,z,.077,.062,.055)
 }
 // Medicine, fruit crates, an espresso machine, cups and slices of fruit tart.
 box(base,milk,6.53,1.36,6.86,.73,.462,.414);
 box(base,teal,6.53,1.602,6.86,.75,.091,.439);
 for(let k of [-1,1])box(base,teal,6.53+k*.15,1.693,6.86,.049,.16,.052);
 box(base,teal,6.53,1.765,6.86,.34,.048,.052);
 for(let i=0;i<2;i++)box(base,coral,6.53,1.366,7.078,i?.071:.288,i?.29:.071,.03);
 for(let i=0;i<4;i++){
  const x=8.82+i*.225;
  barrel(base,i%2?lagoon:ice,x,1.276,7,.097,.274,1,6);
  barrel(base,milk,x,1.454,7,.079,.087)
 }
 for(let x of [10.92,13.05]){
  box(base,cedar,x,1.229,6.88,1.12,.207,.72);
  box(base,oak,x,1.283,6.88,1.173,.092,.774);
  for(let k=0;k<6;k++)gem(base,[coral,lime,gold][k%3],x+(k%3-1)*.325,1.378+(k%2)*.052,6.71+.298*Math.floor(k/3),.18)
 }
 box(base,ink,17.38,1.448,6.81,.792,.626,.559);
 box(base,coral,17.38,1.687,6.932,.821,.259,.598);
 box(base,brass,17.38,1.168,6.943,.85,.1,.592);
 for(let s of [-1,1]){
  const x=17.38+s*.186;
  barrel(base,honey,x,1.493,7.1,.068,.223);
  barrel(base,milk,x,1.694,7.234,.088,.049,1,8).rotation.x=PI/2;
  cup(x,1.17,7.085,milk)
 }
 barrel(base,milk,15.02,1.185,6.918,.469,.068);
 barrel(base,brass,15.02,1.263,6.918,.385,.124,1.08,10);
 barrel(base,milk,15.02,1.341,6.918,.436,.079,1,10);
 for(let i=0;i<6;i++)gem(base,coral,15.02+sin(i*PI/3)*.303,1.423,6.918+cos(i*PI/3)*.303,.079);
 // Three pinned, colour-coded request cards. The hosts stand one step east.
 const board=group();
 for(let s of [-1,1]){
  box(board,walnut,5+s*.48,.83,7.91,.121,1.585,.14);
  box(board,brass,5+s*.48,.231,7.91,.15,.182,.163)
 }
 box(board,cedar,5,1.208,7.949,1.48,1.086,.147);
 box(board,shadow,5,1.208,8.028,1.352,.947,.037);
 box(board,teal,5,1.787,7.958,1.604,.146,.474);
 box(board,honey,5,1.684,7.958,1.543,.038,.33);
 for(let i=-1;i<2;i++){
  const x=5+i*.422,y=1.185+(i===0?.092:0),c=[gold,coral,lagoon][i+1];
  box(board,milk,x,y,8.066,.353,.571,.024);
  box(board,c,x,y+.265,8.099,.174,.084,.027);
  box(board,c,x,y+.103,8.103,.078,.169,.024);
  box(board,c,x,y-.062,8.103,.074,.063,.024);
  box(board,brass,x,y-.166,8.103,.215,.041,.024)
 }
 const notes=batch(board);dynamic.add(notes);
 oval(cedar,5,.063,7.96,.759,.26);
 // Low patio, open sight lines. No props or gates intersect the central path.
 for(let x of [7,16]){
  const color=x===7?coral:teal;
  oval(cedar,x,.064,13,.77,.598);
  barrel(base,ink,x,.47,13,.132,.792);
  barrel(base,indigo,x,.138,13,.364,.1);
  barrel(base,cedar,x,.846,13,.638,.128,1,12);
  barrel(base,milk,x,.919,13,.645,.049,1,12);
  juice(x-.155,.94,12.815,x===7?gold:lagoon);
  cup(x+.197,.94,13.155,color);
  for(let s of [1,-1]){
   const u=x+s;
   oval(cedar,u,.065,13,.365,.325,8);
   for(let a of [1,-1])box(base,walnut,u,.32,13+a*.195,.365,.478,.064);
   box(base,oak,u,.562,13,.519,.091,.596);
   box(base,color,u,.633,13,.488,.093,.537);
   box(base,cedar,u+s*.228,.845,13,.092,.629,.501);
   box(base,color,u+s*.228,1.078,13,.128,.241,.558)
  }
 }
 for(let x of [5,11,12,18]){
  barrel(base,coral,x,.301,14,.258,.478,1.295,9);
  barrel(base,milk,x,.48,14,.339,.094,1,9);
  for(let j=0;j<6;j++){
   const a=PI*j/3,v=x+.252*sin(a),w=14+.251*cos(a);
   add(base,oct,j%2?leaf:lime,v,.648,w,.161,.379,.134).quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(sin(a),.6,cos(a)).normalize())
  }
  gem(base,gold,x,.808,14,.129,.158,.13)
 }
 for(let x of [3.803,19.197]){
  for(let z of [8.258,11.742,14.286]){
   box(base,cedar,x,.519,z,.237,.944,.244);
   box(base,teal,x,.905,z,.272,.218,.27);
   box(base,honey,x,1.038,z,.274,.073,.275)
  }
  box(base,oak,x,.724,13,.125,.125,2.5);
  box(base,oak,x,.724,6.692,.125,.125,3.06);
  box(base,milk,x,.59,13,.056,.091,2.5)
 }
 for(let i=0;i<5;i++){
  const x=5.34+i*3.08;
  if(i<4)box(base,cedar,x+1.54,.398,14.406,.112,.641,.144);
  box(base,teal,x,.694,14.406,3.088,.128,.187);
  box(base,honey,x,.782,14.406,3.088,.057,.157)
 }
 // Palm silhouettes on the quiet shore and matching beach umbrellas on the sand.
 const umbrellas=[];
 for(let s of [-1,1]){
  const x=11.5+s*9.063,z=6.406,a=x+s*.65;
  oval(0xeaa461,x,.046,z,.733,.492);
  beam(base,cedar,[x,.056,z],[a,2.364,z],.264);
  for(let i=0;i<7;i++){
   const t=tau*i/7;
   const dir=new T.Vector3(sin(t),-.291,cos(t)).normalize();
   const m=add(base,oct,[leaf,seaweed,lime][i%3],a+.633*sin(t),2.414-i%2*.226,z+cos(t)*.633,.379,.93,.209);
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir)
  }
  for(let k=0;k<3;k++)gem(base,walnut,a+sin(k*2)*.191,2.042,z+.171*k,.146);
  const parasol=group(),cloth=faces(parasol);
  const centre=[x,2.416,13.024];
  const pt=i=>[x+sin(i*tau/10)*1.237,1.973,13.024+cos(i*tau/10)*1.237];
  for(let i=0;i<10;i++){
   const c=i%2?milk:s===1?coral:lagoon;
   const p=pt(i),q=pt(i+1);
   cloth.tri(c,centre,p,q);
   cloth.tri(c,p,[(p[0]+q[0])/2,1.784,(p[2]+q[2])/2],q)
  }
  cloth.finish();barrel(parasol,gold,x,2.45,13.024,.077,.132);
  barrel(parasol,cedar,x,1.233,13.024,.064,2.41);
  const top=batch(parasol);dynamic.add(top);umbrellas.push({x,top});
  oval(0xe9ad66,x,.047,13.04,1.122,.99);
  rect(milk,x,.049,13.19,1.447,1.192);
  for(let i of [-1,-.5,0,.5,1])rect(s===1?coral:lagoon,x+i*.605,.05,13.19,.132,1.19)
 }
 // Gentle steam from two cups and a third at the espresso bar.
 const steam=[];
 for(let [x,y,z] of [[7.197,1.17,13.155],[16.197,1.17,13.155],[17.55,1.4,7.085]]){
  const v=group();
  for(let j=0;j<3;j++)add(v,oct,milk,(j%2-.5)*.054,j*.098,0,.052-j*.007,.064,.038);
  const puff=batch(v);dynamic.add(puff);steam.push({puff,x,y,z})
 }
 floor.finish();
 return function update(t,cam){
  if(cam){
   const {x,y,z}=cam.position;
   backdrop.visible=z>6.52||y>9;
   notes.visible=z>8.03||y>6.8||Math.abs(x-5)>6;
   for(const q of umbrellas)q.top.visible=y>5.1||z<11.8||Math.abs(q.x-x)>2.54
  }
  for(const q of steam){
   const w=t*2.37+q.x;
   q.puff.position.set(q.x+sin(w)*.043,q.y+.133+.096*sin(w*1.365),q.z);
   q.puff.scale.set(.78+.25*cos(w),.82+.255*sin(w),1)
  }
 }
}
})(window.THREE);
;

// lantern-house.js
// Lantern House, on the water between the furnace wall and Moonpetal Way.
// The route owns the walkers, interactions and collision map.
window.makeLanternHouse=function(base,helpers){
 'use strict';
 const {batch,dynamic}=helpers;
 const T=window.THREE,{sin,cos,PI,abs}=Math,both=[-1,1],tau=2*PI;
 const ink=0x1c163a,navy=0x292454,slate=0x49447b,plum=0x722c57,lacquer=0xab3851,
       auburn=0x752f32,cedar=0x964043,clay=0xc7603c,brass=0xe08038,gold=0xffbc53,
       sun=0xffe681,cream=0xfff3d8,flame=0xff743e,coral=0xff6562,pink=0xff91bb,
       blush=0xffd9e3,lilac=0xbf8fff,violet=0x885ac5,berry=0xcf4784,mint=0x80ffdc;
 const colors=new Map(),cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1),cut=new T.OctahedronGeometry(1),
       cylinders=new Map(),up=new T.Vector3(0,1,0);
 let seed=1427;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function paint(c){
  if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}));
  return colors.get(c)
 }
 function part(g,shape,c,x,y,z,w=1,h=w,d=w){
  const m=new T.Mesh(shape,paint(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>part(g,cube,c,...v),orb=(g,c,...v)=>part(g,rock,c,...v),gem=(g,c,...v)=>part(g,cut,c,...v);
 function tub(g,c,x,y,z,r,h,n=8,ratio=1){
  const k=n+'_'+ratio;
  if(!cylinders.has(k))cylinders.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return part(g,cylinders.get(k),c,x,y,z,r,h,r)
 }
 function beam(g,c,p,q,w,d=w){
  const dir=new T.Vector3(...q).sub(new T.Vector3(...p));
  const m=box(g,c,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,w,dir.length(),d);
  m.quaternion.setFromUnitVectors(up,dir.normalize());return m
 }
 function attach(g){const mesh=batch(g);dynamic.add(mesh);return mesh}
 // Flat cuts for the paving, marquetry, rolled eaves and sign lettering.
 function sheet(g){
  const pos=[],col=[];
  function tri(c,a,b,d){
   pos.push(...a,...b,...d);
   const {r,g,b:blue}=paint(c).color;col.push(r,g,blue,r,g,blue,r,g,blue)
  }
  function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
  function rect(c,x,y,z,w,d){quad(c,[x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2])}
  function oval(c,x,y,z,w,d,n=8){
   const pt=i=>[x+w*sin(i*tau/n),y,z+d*cos(i*tau/n)];
   for(let i=1;i<n-1;i++)tri(c,pt(0),pt(i),pt(i+1))
  }
  function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   geo.computeVertexNormals();part(g,geo,cream,0,0,0)
  }
  return {tri,quad,rect,oval,finish}
 }
 const deck=sheet(base),{rect,oval}=deck,house=new T.Group(),wall=sheet(house);
 // The west landing is kiln brick. The east side turns to pale reservoir slate.
 box(base,ink,11.5,-.4,10,24,.872,3);
 box(base,plum,11.5,-.43,9.5,14.34,.93,10.22);
 for(let side of both){
  const x=11.5+9.5*side,tiles=side<0?[0xbd573b,0xc8734d,0xd8844c]:[0x827ab0,0x9c94c2,0xb8aadc];
  for(let j=0;j<5;j++)for(let i=0;i<6;i++){
   rect(tiles[(i+j)%3],x-2+i*.8,.055,8.8+.6*j,.777,.579)
  }
  for(let s of both){
   const z=10+s*1.54;
   box(base,slate,x,-.145,z,5,.43,.26);
   box(base,side<0?brass:lilac,x,.48,z,5,.085,.09);
   for(let i=-2;i<=2;i+=2){
    box(base,navy,x+i,.39,z,.18,.77,.226);
    box(base,side<0?gold:pink,x+i,.74,z,.218,.136,.259);
    gem(base,side<0?sun:blush,x+i,.878,z,.147,.167,.147)
   }
   // Chipped stone shoulders, steam-dark edges and reflected light.
   for(let i=0;i<6;i++){
    const u=x-1.67+i*.69,v=z+s*(.32+random()*.28);
    gem(base,tiles[i%3],u,-.519,v,.67,.55+random()*.37,.58+random()*.68);
    oval(i%2?0x76dbdb:side<0?gold:pink,u,-.642,v+s*1.23,.18+random()*.27,.046,4)
   }
  }
 }
 for(let i=0;i<28;i++)for(let j=0;j<4;j++){
  const x=4.75+i*.5,z=5.75+j*2.5;
  rect([0xc76a52,0xd07953,0xdb855c,0xbf634f][Math.floor(random()*4)],x,.055,z,.489,2.478);
  rect(0xea9666,x-.22,.057,z,.025,2.47)
 }
 // A continuous indigo lane. The inlaid centre flower is visible from either approach.
 rect(ink,11.5,.059,10,14.04,2.8);
 rect(gold,11.5,.061,10,13.92,2.63);
 rect(navy,11.5,.063,10,13.81,2.54);
 for(let s of both){
  rect(s<0?0x574686:0x473d77,11.5,.064,10+s*.428,13.78,.854);
  rect(gold,11.5,.065,10+s*.86,13.76,.035);
  for(let j=0;j<25;j++)oval(j%2?gold:j<12?coral:pink,4.96+j*.545,.067,10+s*1.053,.139,.106,4);
  for(let i=0;i<2;i++)for(let a of both){
   const x=11.5+s*(5.56+i*.46);
   deck.quad(s<0?sun:blush,[x,.068,10],[x-.32*s,.068,10+a*.338],[x-.117*s,.068,10+a*.338],[x+.198*s,.068,10])
  }
 }
 oval(gold,11.5,.068,10,1,1,20);
 oval(plum,11.5,.069,10,.94,.94,20);
 for(let j=0;j<8;j++){
  const p=(r,d)=>[11.5+r*sin(j*PI/4+d),.071,10+r*cos(j*PI/4+d)];
  deck.quad(j%2?pink:blush,p(.1,0),p(.57,-.298),p(.87,0),p(.57,.298))
 }
 oval(sun,11.5,.073,10,.21,.21);
 // Warm lattice windows and red posts below a two-sided upswept tiled roof.
 box(house,ink,11.5,1.72,5.12,14.1,3.4,.28);
 for(let j=0;j<7;j++){
  const x=5.5+j*2;
  box(house,cedar,x,1.76,5.35,1.964,2.68,.25);
  box(house,[0xff9e54,0xffc569,0xffce84,0xffbb75,0xffb498,0xffa7b8,0xeb98db][j],x,1.934,5.505,1.797,1.844,.079);
  for(let k of [-1,0,1])box(house,auburn,x+k*.437,1.938,5.581,.045,1.88,.058);
  for(let y of [1.36,2.4,2.606])box(house,auburn,x,y,5.58,1.82,.054,.063);
  box(house,clay,x,.967,5.56,1.99,.129,.33)
 }
 for(let x of [4.594,6,10,14,18.349]){
  box(house,cedar,x,1.61,6.148,.299,3.19,.334);
  box(house,clay,x-.07,1.62,6.331,.069,3.18,.036);
  for(let y of [.881,2.762,3.064])box(house,gold,x,y,6.14,.375,.102,.407)
 }
 for(let s of both){
  const eave=(i,k)=>{
   const t=i/14-1,wing=t**6;
   return [11.5+t*(7.94-1.82*k),3.235+.749*wing+1.371*k*k,5.33+s*(2.139*(1-k))]
  };
  for(let i=0;i<28;i++){
   for(let j=0;j<4;j++){
    const p=eave(i,j/4),q=eave(i+1,j/4),r=eave(i+1,(j+1)/4),v=eave(i,(j+1)/4);
    wall.quad(i%2?0x493f79:0x3a3363,p,q,r,v);
    wall.quad(0x7764a0,p,[p[0]+.048,p[1]+.008,p[2]],[v[0]+.048,v[1]+.008,v[2]],v)
   }
   const p=eave(i,0),q=eave(i+1,0);
   const edge=(a,y)=>[a[0],a[1]+y,a[2]];
   wall.quad(ink,p,edge(p,-.238),edge(q,-.238),q);
   wall.quad(gold,p,edge(p,.088),edge(q,.088),q);
   if(i%2===0)gem(house,brass,p[0],p[1]-.112,p[2]+s*.044,.085,.087,.043)
  }
  for(let i of [0,28])for(let j=0;j<4;j++)beam(house,brass,eave(i,j/4),eave(i,(j+1)/4),.116)
 }
 for(let s of both){
  const x=11.5+s*7.182;
  beam(house,cedar,[x,2.443,6.128],[x+s*.922,3.753,6.128],.159);
  beam(house,cedar,[x,2.322,6.188],[x-s*.945,3.151,6.188],.159);
  beam(house,brass,[x-s*1.062,5.291,5.33],[x,4.281,5.33],.115);
  gem(house,gold,x,4.303,5.33,.176,.506,.176)
 }
 // Backlit inn sign, lettered in faces so the software renderer sees the same sign.
 const letters={L:[16,16,16,16,16,16,31],A:[14,17,17,31,17,17,17],N:[17,25,25,21,19,19,17],
  T:[31,4,4,4,4,4,4],E:[31,16,16,30,16,16,31],R:[30,17,17,30,20,18,17],H:[17,17,17,31,17,17,17],
  O:[14,17,17,17,17,17,14],U:[17,17,17,17,17,17,14],S:[15,16,16,14,1,1,30]};
 const text='LANTERN HOUSE',cell=.081;
 for(let [w,h,z,c] of [[8.271,1.123,7.354,ink],[8.185,1.022,7.451,gold],[8.04,.908,7.519,plum]]){
  box(house,c,11.5,3.615,z,w,h,.128)
 }
 for(let i=0;i<text.length;i++)letters[text[i]]?.forEach((bits,row)=>{
  for(let j=0;j<5;){
   if(!(bits&16>>j)){j++;continue}
   const start=j;while(j<5&&(bits&16>>j))j++;
   const x=11.5+((i-6)*6+start-2.5)*cell,y=3.615+(2.5-row)*cell,u=x+(j-start)*cell,v=y+cell*1.018;
   wall.quad(i<7?sun:cream,[x,y,7.59],[u,y,7.59],[u,v,7.59],[x,v,7.59])
  }
 });
 function flower(g,x,y,z,r,c){
  for(let j=0;j<5;j++){
   const a=tau*j/5;
   gem(g,c,x+sin(a)*r*.55,y+cos(a)*r*.55,z,.345*r,.563*r,.196*r).rotation.z=-a
  }
  gem(g,sun,x,y,z+.147*r,.267*r)
 }
 for(let s of both)flower(house,11.5+s*3.595,3.615,7.593,.305,s<0?coral:pink);
 // Folded silk lanterns shade from ember through rose to violet. Brass finials
 // and a clear gap under the tassels keep the three hosts visible.
 function lamp(g,x,y,z,r,c,light){
  const ring=(i,k,h)=>[x+sin(tau*i/8)*r*k,y+h*r,z+cos(tau*i/8)*r*k];
  const bands=[[-1,.48],[-.69,.914],[-.333,1],[.333,1],[.69,.914],[1,.48]];
  for(let i=0;i<8;i++)for(let j=0;j<5;j++){
   const point=(u,v)=>ring(i+u,bands[j+v][1],bands[j+v][0]);
   wall.quad(j===2?light:c,point(0,0),point(1,0),point(1,1),point(0,1))
  }
  for(let s of both)box(g,ink,x,y+s*r,z,r*1.17,r*.17,r*1.12);
  box(g,brass,x,y-r*1.328,z,.053,r*.596,.053);
  gem(g,gold,x,y-r*1.712,z,.073,r*.344,.073)
 }
 for(let [i,x] of [4.61,5.69,6.794,9.584,10.464,13.537,14.425,17.168,18.306].entries()){
  const c=[flame,coral,flame,flame,coral,berry,pink,violet,berry][i],h=x<5||x>18?2.824:2.584;
  box(house,gold,x,(h+3.31)/2,7.32,.041,3.31-h,.048);
  lamp(house,x,h,7.32,.307,c,x<11?sun:x<16?blush:lilac)
 }
 for(let x of [8,12,16]){
  const color=x===8?0x08797d:x===12?0xad3b40:0x70419a;
  box(house,ink,x,2.443,7.245,.939,1.136,.157);
  box(house,gold,x,2.443,7.34,.904,1.078,.055);
  box(house,color,x,2.443,7.388,.814,.98,.054);
  box(base,plum,x,.504,6.913,3.973,.923,.961);
  box(base,color,x,.511,7.407,3.671,.713,.066);
  for(let s of both){
   box(base,gold,x+s*1.631,.499,7.449,.056,.67,.027);
   box(base,brass,x+s*1.292,.488,7.46,.25,.253,.02).rotation.z=PI/4
  }
 }
 for(let i of [0,1])box(house,mint,8,2.46,7.439,i?.54:.184,i?.184:.54,.044);
 box(house,cream,12,2.365,7.438,.511,.358,.044);
 for(let s of both)box(house,cream,12+s*.11,2.602,7.436,.066,.158,.044);
 box(house,cream,12,2.683,7.436,.284,.057,.044);
 flower(house,16,2.46,7.442,.334,blush);
 wall.finish();
 const backdrop=attach(house);
 box(base,ink,11.99,.99,6.905,12.352,.126,1.104);
 box(base,brass,11.99,1.06,6.905,12.319,.077,1.097);
 // Bottled salve, medicine case, provisions, rolls of paper and folded boats.
 for(let i=0;i<4;i++){
  const x=8.86+i*.243;
  tub(base,i%2?mint:0x36acb1,x,1.27,6.987,.108,.34,6);
  tub(base,cream,x,1.486,6.987,.079,.097,6)
 }
 box(base,cream,6.692,1.332,6.874,.721,.468,.42);
 box(base,0x169b90,6.692,1.576,6.874,.76,.094,.462);
 for(let i of [0,1])box(base,coral,6.692,1.344,7.096,i?.287:.085,i?.085:.287,.033);
 for(let x of [10.734,13.346]){
  box(base,cedar,x,1.224,6.905,1.193,.25,.754);
  box(base,clay,x,1.347,6.905,1.224,.111,.793);
  for(let i=0;i<6;i++)orb(base,[flame,gold,coral][i%3],x+(i%3-1)*.326,1.435,6.763+.287*(i%2),.197)
 }
 for(let i=0;i<4;i++){
  const x=17.035+i*.209;
  tub(base,i%2?blush:cream,x,1.237,6.93,.112,.651,6).rotation.x=PI/2;
  box(base,berry,x,1.24,6.935,.224,.224,.1)
 }
 function boat(sheet,x,y,z,r,c){
  const p=(u,v,w)=>[x+r*u,y+r*v,z+r*w];
  const peak=p(-.035,1.044,0);
  for(let s of both){
   const l=p(-1,.52,0),u=p(1,.52,0),mid=p(0,.363,.296*s);
   const a=p(-.61,0,.197*s),b=p(.61,0,.197*s);
   sheet.tri(c,l,a,mid);
   sheet.tri(c,a,b,mid);
   sheet.tri(c,b,u,mid);
   sheet.tri(blush,p(-.53,.375,0),mid,peak);
   sheet.tri(cream,mid,p(.496,.375,0),peak)
  }
 }
 boat(deck,14.795,1.109,6.935,.532,cream);
 // Request board at (5,8), under a curved lintel.
 const board=new T.Group();
 for(let s of both){
  box(board,cedar,5+s*.489,.834,7.91,.124,1.558,.187);
  box(board,brass,5+s*.489,.199,7.91,.184,.21,.23);
  beam(board,brass,[5,1.937,7.989],[5+s*.831,1.764,7.989],.143,.478)
 }
 box(board,auburn,5,1.193,7.956,1.46,1.11,.162);
 box(board,navy,5,1.196,8.056,1.33,.929,.054);
 for(let i=-1;i<=1;i++){
  const x=5+i*.41,y=1.166+.062*(i===0),c=[clay,berry,violet][i+1];
  box(board,cream,x,y,8.096,.34,.597,.031);
  box(board,c,x,y+.288,8.122,.153,.101,.029);
  box(board,c,x,y+.065,8.124,.074,.187,.029);
  box(board,c,x,y-.112,8.124,.074,.071,.029);
  box(board,gold,x,y-.21,8.124,.205,.036,.028)
 }
 const notes=attach(board);
 oval(auburn,5,.06,7.98,.687,.275);
 // Low, open patio. Players can pass on either side of both worktables.
 for(let s of both){
  const x=11.5+s*4.5;
  oval(auburn,x,.06,13,.716,.506);
  tub(base,plum,x,.391,13,.227,.617);
  tub(base,ink,x,.731,13,.644,.109,10);
  tub(base,brass,x,.815,13,.653,.077,10);
  boat(deck,x+.096,.867,13,.414,s<0?cream:blush);
  for(let d of both){
   const u=x+d;
   oval(auburn,u,.06,13,.362,.303);
   box(base,auburn,u,.272,13,.449,.415,.411);
   box(base,slate,u,.507,13,.602,.11,.604);
   box(base,s<0?coral:lilac,u,.583,13,.558,.112,.573);
   box(base,gold,u,.583,13,.562,.038,.575)
  }
 }
 for(let x of [5,11,12,18]){
  tub(base,x<11.5?lacquer:plum,x,.289,14,.286,.443,7,1.127);
  tub(base,gold,x,.495,14,.341,.065,7);
  for(let j=0;j<5;j++){
   const a=j*tau/5;
   gem(base,j%2?mint:0x329485,x+.184*sin(a),.658,14+.184*cos(a),.129,.335,.135)
    .quaternion.setFromUnitVectors(up,new T.Vector3(sin(a),.739,cos(a)).normalize())
  }
  flower(base,x,.858,14.063,.24,x<11.5?coral:pink)
 }
 for(let i=0;i<=7;i++){
  const x=4.5+2*i;
  box(base,cedar,x,.071,14.555,.171,1.365,.18);
  box(base,gold,x,.764,14.555,.21,.066,.231);
  if(i<7){
   box(base,plum,x+1,.636,14.555,2.021,.127,.144);
   box(base,clay,x+1,.696,14.555,2.021,.079,.162)
  }
 }
 for(let x of [4.44,18.56]){
  box(base,cedar,x,.589,13.084,.134,.109,2.977);
  box(base,brass,x,.656,13.084,.14,.039,2.98);
  box(base,ink,x,.31,11.572,.182,.64,.189)
 }
 // The banks flank the approach, leaving a straight three-tile walk across.
 const groves=[];
 for(let s of both){
  const x=11.5+9.791*s,z=5.21,tree=new T.Group();
  for(let i=0;i<6;i++){
   const a=tau*i/6;
   orb(base,i%2?slate:navy,x+cos(a),-.596,z+sin(a),1.09,.721+random()*.487,.891)
  }
  beam(tree,auburn,[x,0,z],[x+s*.388,2.751,z],.368);
  for(let i=0;i<7;i++){
   const a=tau*i/7,u=x+1.59*sin(a),v=z+1.484*cos(a),h=2.662+.391*sin(4*a);
   beam(tree,cedar,[x+s*.225,1.693,z],[u,h,v],.163);
   orb(tree,s<0?(i%2?clay:lacquer):(i%2?plum:berry),u,h,v,1.175,.956,1.193);
   orb(tree,s<0?(i%2?flame:coral):(i%2?lilac:pink),u,h+.451,v,1.165,.827,1.08)
  }
  orb(tree,s<0?flame:pink,x,3.862,z,1.694,1.271,1.533);
  orb(tree,s<0?gold:blush,x+.124,4.417,z,1.176,.902,1.115);
  groves.push({x,tree:attach(tree)})
 }
 const flotilla=[];
 for(let i=0;i<8;i++){
  const x=1.702+i*2.785,z=15.827+sin(i*2.083)*1.217+(i%3)*.456;
  const g=new T.Group(),paper=sheet(g);
  boat(paper,0,0,0,.435+.178*(i%2),[cream,sun,blush][i%3]);
  paper.finish();flotilla.push({x,z,o:attach(g)});
  for(let j=0;j<7;j++)oval(j%3?0x6be4da:i%2?pink:sun,x+random()*2-1,-.641+j*.001,z+.32+random()*.836,.11+.226*random(),.044,4)
 }
 deck.finish();
 return function tick(t,cam){
  if(cam){
   const {x,y,z}=cam.position;
   backdrop.visible=z>7.455||y>9;
   notes.visible=z>8.11||y>6.8||abs(x-5)>6;
   for(const q of groves)q.tree.visible=z>7.385||y>8.78||abs(x-q.x)>5.327
  }
  for(const {x,z,o} of flotilla){
   const a=t*.736+x*3.65;
   o.position.set(x+.217*sin(a),-.611+.045*cos(2*a),z+.204*cos(a));
   o.rotation.set(.05*cos(a),.35*sin(x)+.147*sin(a),.067*sin(2*a))
  }
 }
};
;

// moonbridge-post.js
// Moonbridge Post. All positions stay in the Wellspring's frame, including
// when the north end of the bridge is being drawn from inside Source Hall.
window.makeSpringPost=function(base,helper){
 'use strict';
 const {batch,dynamic}=helper;
 const T=window.THREE,{sin,cos,PI,abs,hypot}=Math,tau=2*PI,both=[-1,1];
 const plum=0x342252,night=0x222456,blue=0x324c98,pond=0x137c90,jade=0x27b699,
  mint=0x8bf6dd,ice=0xdcffff,gold=0xf9c35f,cream=0xffedba,brass=0xb57239,
  wood=0x7f3f54,rose=0xd33f68,peach=0xff94a2,blush=0xffbdc9,ivory=0xfff9dc;
 const cube=new T.BoxGeometry(),oct=new T.OctahedronGeometry(),tube=new T.CylinderGeometry(1,1,1,8),
  ball=new T.IcosahedronGeometry(),disc=new T.CircleGeometry(1,24),materials=new Map();
 function part(g,geo,c,x,y,z,w,h=w,d=w){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
  const a=new T.Mesh(geo,materials.get(c));a.position.set(x,y,z);a.scale.set(w,h,d);g.add(a);return a
 }
 const box=(g,c,...v)=>part(g,cube,c,...v),gem=(g,c,...v)=>part(g,oct,c,...v),
       jar=(g,c,x,y,z,r,h)=>part(g,tube,c,x,y,z,r,h,r);
 function flat(g,c,x,y,z,w,d=w){return part(g,disc,c,x,y,z,w,d,1).rotateX(-PI/2)}
 function beam(g,c,a,b,w,d=w){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),p=v.clone().multiplyScalar(.5).add(new T.Vector3(...a));
  const m=box(g,c,p.x,p.y,p.z,w,v.length(),d);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize())
 }
 function panel(g,c,a,b,d,e){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d,...a,...d,...e],3));
  geo.computeVertexNormals();part(g,geo,c,0,0,0,1)
 }
 function lamp(g,x,y,z,r){
  const s=r/.2;
  part(g,ball,rose,x,y,z,r,r*1.44,r);
  jar(g,peach,x,y,z,r*.912,r*1.64);
  jar(g,cream,x,y,z,r*.976,.058*s);
  for(const side of both)jar(g,plum,x,y+side*1.21*r,z,r*.65,.082*s);
  jar(g,gold,x,y-1.57*r,z,.032*s,.064*s);
  gem(g,rose,x,y-2.026*r,z,.061*s,.14*s,.061*s)
 }
 function pier(x,z,s=1){
  box(base,plum,x,-.148,z,.244*s,1.738,.244*s);
  for(const y of [-.28,.384,.734])box(base,gold,x,y,z,.309*s,.063,.309*s);
  box(base,blue,x,.825,z,.329*s,.143,.33*s);
  gem(base,mint,x,1,z,.133*s,.179,.133*s)
 }
 function balustrade(x,z,a,b){
  for(const [c,y,w] of [[blue,.551,.135],[gold,.638,.043],[brass,.251,.049]]){
   beam(base,c,[x,y,z],[a,y,b],w)
  }
 }
 // A continuous three-wide line of moonstone, with no rail across either
 // landing or the entrances to the two side decks.
 box(base,plum,34,-.197,9.5,3.143,.403,18);
 for(let z=1;z<=18;z++){
  box(base,z%2?0xc2dfeb:0xd6eaf0,34,.026,z,2.576,.047,.974);
  for(const s of both){
   box(base,blue,34+s*1.404,.026,z,.216,.054,.985);
   box(base,gold,34+s*1.26,.054,z,.053,.016,1);
   box(base,z%4?ivory:mint,34+s*1.405,.062,z,.103,.019,.103).rotateY(.785)
  }
  if(z>1&&z<17&&abs(z-11)>1){
   box(base,0x7895c3,34,.056,z,.24,.014,.24).rotateY(.785);
   box(base,cream,34,.065,z,.139,.013,.139).rotateY(.785)
  }
 }
 // A large wax-seal inlay between the two desks.
 for(const [i,c] of [brass,gold,night,pond].entries())flat(base,c,34,.056+i*.004,11.5,1.074-i*.085);
 for(let n=0;n<8;n++){
  const a=n*tau/8;
  gem(base,n%2?mint:gold,34+.63*sin(a),.074,11.5+.63*cos(a),.111,.017,.194).rotateY(a)
 }
 flat(base,ivory,34,.075,11.5,.413);
 flat(base,pond,34.15,.079,11.39,.351);
 for(const k of both){
  const edge=34+1.56*k,x=34+3.5*k,outer=34+5.53*k;
  balustrade(edge,1.2,edge,9.46);
  balustrade(edge,13.54,edge,14.59);
  for(const z of [1.32,4.12,6.84,9.46,13.54]){
   pier(edge,z);
   if(z>2)lamp(base,edge,1.225,z,.218)
  }
  box(base,plum,x,-.211,11.5,4.055,.392,4.11);
  for(let j=0;j<12;j++){
   const z=9.5+(j+.5)/3;
   box(base,[0xc87d62,0xd08a67,0xdb996f,0xd3946f][j%4],x,.018,z,3.99,.065,.314)
  }
  for(const s of both){
   const z=11.5+s*2.035;
   box(base,brass,x,-.125,z,4,.118,.052);
   box(base,cream,x,.052,11.5+s*1.831,3.91,.015,.036);
   balustrade(edge,z,outer,z);pier(outer,z,1.34)
  }
  balustrade(outer,9.46,outer,13.54);
  box(base,gold,x+k*1.872,.053,11.5,.04,.018,3.67);
  // Platform edging marks the open four-tile gap. The decks stay level.
  for(const c of [10,11,12,13]){
   box(base,cream,x-1.768*k,.06,c,.119,.018,.119).rotateY(.785)
  }
 }

 // The stalls are built in two parts. Only the canopy and tall supports
 // can occlude a moving player; low counters stay in place while turning.
 const roofs=[];
 function stall(side){
  const x=34+4*side,medic=side<0,frame=new T.Group(),accent=medic?jade:rose,deep=medic?pond:wood,
        pale=medic?mint:blush;
  const low=(g,c,i,y,z,...size)=>box(g,c,x+i,y,z,...size);
  // The little writing ledge and drawers lie on the attendant's own tile.
  flat(base,wood,x,.055,11,.499,.431);
  low(base,wood,0,.348,11.394,.956,.585,.188);
  low(base,accent,0,.374,11.501,.83,.383,.032);
  low(base,cream,0,.674,11.39,1.014,.087,.266);
  low(base,brass,0,.617,11.503,1.018,.055,.039);
  low(base,gold,0,.38,11.541,.183,.182,.053).rotateZ(.785);
  // A shallow merchandise shelf hangs over the north railing.
  low(base,deep,0,.474,9.365,2.916,1.1,.276);
  low(base,gold,0,.973,9.48,2.984,.078,.094);
  low(base,wood,0,1.066,9.402,3.1,.115,.473);
  for(const s of both){
   const j=s*1.29;
   low(frame,plum,j,1.997,9.412,.166,2.671,.177);
   for(const y of [1.231,2.555,2.836])low(frame,gold,j,y,9.412,.223,.162,.22);
   beam(frame,brass,[x+j,2.113,9.412],[x+j,3.021,10.78],.108);
   low(frame,night,j,3.016,10.526,.167,.156,2.484);
   low(frame,gold,j,2.816,11.611,.043,.42,.043);
   lamp(frame,x+j,2.49,11.611,.175)
  }
  if(medic){
   for(let j=-3;j<=3;j++){
    const u=x+j*.298,h=.27+.107*cos(j*2);
    jar(base,ivory,u,1.141+h/2,9.45,.119,h);
    jar(base,j%2?jade:rose,u,1.119+h/2,9.45,.123,.108);
    jar(base,brass,u,1.181+h,9.45,.078,.091)
   }
  }else{
   for(let j=-2;j<=2;j++){
    const h=.348+.09*sin(j*3.21+1);
    low(base,j%2?0xec9c59:cream,.421*j,1.135+h/2,9.438,.381,h,.285);
    low(base,rose,.421*j,1.135+h/2,9.438,.069,h+.033,.302);
    low(base,wood,.421*j,1.136+h/2,9.587,.379,.053,.022)
   }
  }
  // Two swooping roof slopes, a tiled cobalt ridge and a scalloped awning.
  const slope=(u,s,i)=>[x+u*[1.673,1.501,1.154][i],3.023+[.2,.096,0][i]*u**4+[0,.172,.711][i],10.46+s*[1.29,.764,.022][i]];
  for(const s of both)for(let k=-4;k<4;k++){
   const a=k/4,b=a+.25,A=i=>slope(a,s,i),B=i=>slope(b,s,i);
   for(let j=0;j<2;j++){
    panel(frame,(k+j)%2?blue:0x223772,A(j),A(j+1),B(j+1),B(j));
    if(!(k%2))beam(frame,night,A(j),A(j+1),.061)
   }
   const [u,y,z]=A(0),[v,h,w]=B(0);
   beam(frame,gold,A(0),B(0),.093);
   const d=(k%2?.25:.18);
   panel(frame,k%2?accent:pale,[u,y,z],[v,h,w],[v,h-.148,w],[u,y-.148,z]);
   panel(frame,k%2?accent:pale,[u,y-.146,z],[v,h-.146,w],[v-.095,h-d,w],[u+.095,y-d,z])
  }
  low(frame,night,0,3.182,10.46,2.501,.196,1.264);
  low(frame,gold,0,3.753,10.46,2.624,.111,.151);
  for(const s of both){
   gem(frame,pale,x+1.283*s,3.884,10.46,.115,.253,.115);
   for(let j=0;j<2;j++)panel(frame,blue,slope(s,-1,j),slope(s,-1,j+1),slope(s,1,j+1),slope(s,1,j));
   // Back and front plaques remain legible on both journeys.
   const z=10.46+s*1.327;
   for(const [i,c] of [night,gold,deep].entries()){
    part(frame,disc,c,x,3.183,z+s*.021*i,.585-.067*i,.585-.067*i,1)
   }
   const sign=(u,y,w,h,c=ivory)=>low(frame,c,u,3.183+y,z+s*.085,w,h,.048);
   if(medic){sign(0,0,.566,.182);sign(0,0,.182,.566)}
   else{
    sign(0,-.062,.531,.367);sign(0,.215,.264,.061);
    for(const k of both)sign(k*.103,.125,.064,.181);
    sign(0,-.066,.415,.053,gold);sign(0,-.066,.091,.111,deep)
   }
  }
  const canopy=batch(frame);dynamic.add(canopy);roofs.push({x,canopy})
 }
 stall(-1);stall(1);

 // Raised red postbox with a sealed letter on each face and a hinged flag.
 const post=new T.Group(),shiny=new T.Group();
 jar(base,night,36,.294,10,.162,.524);jar(base,brass,36,.118,10,.291,.135);
 box(base,wood,36,.924,10,.762,.98,.617);box(base,rose,36,1.044,10,.711,.87,.665);
 box(base,gold,36,.51,10,.826,.098,.754);
 // The gold shell is a visual receipt. All progress lives with the mail.
 box(shiny,gold,36,1.044,10,.788,.892,.674);
 box(shiny,cream,36,.594,10,.806,.044,.708);
 for(const k of both){
  box(shiny,brass,36+.345*k,1.019,10,.044,.82,.689);
  box(shiny,gold,36+k*.22,1.557,10,.552,.109,.856).rotateZ(-k*.337)
 }
 const receipt=batch(shiny);dynamic.add(receipt);receipt.visible=false;
 for(const s of both){
  box(base,plum,36,1.308,10+s*.342,.539,.106,.029);
  box(base,gold,36,1.251,10+s*.363,.596,.036,.11);
  const z=10+s*.356;
  box(base,ivory,36,.91,z,.55,.364,.04);
  for(const k of both)beam(base,brass,[36+.239*k,1.061,z+.03*s],[36,.889,z+.03*s],.036);
  gem(base,rose,36,.899,z+.057*s,.073,.077,.028);
  box(base,night,36+s*.22,1.545,10,.536,.094,.827).rotateZ(-s*.337)
 }
 box(base,gold,36,1.676,10,.114,.078,.883);
 box(base,brass,36.39,1.785,10,.046,1.064,.05);
 gem(base,gold,36.39,2.338,10,.088,.103,.088);
 box(post,rose,36.571,2.115,10,.356,.277,.07);
 box(post,ivory,36.571,2.115,10,.113,.113,.082).rotateZ(.785);
 const flag=batch(post);dynamic.add(flag);

 // Ripples of light travel north along the gold stitching.
 const sparkles=[];
 for(const k of both){
  const group=new T.Group();
  for(const z of [2,4,6,8,10,12,14,16]){
   const x=34+1.262*k;
   gem(group,ivory,x,.106,z,.051,.105,.051);
   gem(group,cream,x,.106,z,.094,.036,.094)
  }
  const obj=batch(group);dynamic.add(obj);sparkles.push(obj)
 }
 return function tick(t,cam,progress){
  receipt.visible=progress?.origin?.mail?.delivered===7;
  flag.position.y=receipt.visible?-.216:.043*sin(2.516*t);
  for(const [i,o] of sparkles.entries()){
   o.position.z=(t*.736+i)%2;o.position.y=.01+.022*cos(t*3.73+i*2)
  }
  for(const {x,canopy} of roofs){
   const a=cam?.position;
   if(!a||a.y>8.1){canopy.visible=true;continue}
   // A tall roof in front of the lens should roll away from the view of
   // the bridge. Pens, potions, parcels, the postbox and both NPCs remain.
   const m=cam.matrixWorld?.elements;
   const dx=x-a.x,dz=10.46-a.z;
   if(!m){canopy.visible=abs(dx)>2.43||abs(dz)>6.15;continue}
   const depth=-dx*m[8]-dz*m[10],across=abs(dx*m[0]+dz*m[2]);
   canopy.visible=depth>9.08||depth< -1.8||across>2.216+.058*Math.max(0,depth)
  }
 }
};
;

// skylark-lodge.js
// Skylark Lodge. The flight deck and shops leave a level three-lane through walk.
window.makeSkylarkLodge=function(base,helpers){
 'use strict';
 const {batch,dynamic}=helpers;
 const T=window.THREE,{sin,cos,PI,abs}=Math,tau=2*PI,sides=[-1,1];
 const ink=0x222147,night=0x323365,slate=0x6769a1,lilac=0xb19acd,pearl=0xe6dff1,
       chalk=0xfaebdc,cream=0xfff7dc,white=0xfffef4,sky=0x7ecfec,lapis=0x295285,
       sea=0x277fa3,blue=0x4ca8c3,aqua=0x58f5dd,mint=0xd2ffeb,rose=0xaf3557,
       coral=0xff605e,red=0xed4050,peach=0xffae84,brass=0xc47038,gold=0xffca46,
       sun=0xffee99,oak=0x995449,umber=0x6a3941;
 const hues=[coral,gold,aqua],jobs=['chimes','cable','flight'];
 const materials=new Map(),tube=new Map(),cube=new T.BoxGeometry(),oct=new T.OctahedronGeometry(),
       puff=new T.IcosahedronGeometry(1),up=new T.Vector3(0,1,0),group=()=>new T.Group();
 function paint(c){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
  return materials.get(c)
 }
 function part(g,geo,c,x,y,z,w,h=w,d=w){
  const m=new T.Mesh(geo,paint(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...v)=>part(g,cube,c,...v),gem=(g,c,...v)=>part(g,oct,c,...v);
 function drum(g,c,x,y,z,r,h,k=1,n=8){
  const key=n+'_'+k;
  if(!tube.has(key))tube.set(key,new T.CylinderGeometry(k,1,1,n));
  return part(g,tube.get(key),c,x,y,z,r,h,r)
 }
 function beam(g,c,a,b,w,d=w){
  const v=new T.Vector3(...b).sub(new T.Vector3(...a));
  const m=box(g,c,(a[0]+b[0])*.5,(a[1]+b[1])*.5,(a[2]+b[2])*.5,w,v.length(),d);
  m.quaternion.setFromUnitVectors(up,v.normalize());return m
 }
 function pack(raw,parent=dynamic,x=0,y=0,z=0){
  const m=batch(raw);m.position.set(x,y,z);parent.add(m);return m
 }
 function sheet(g){
  const pos=[],col=[];
  function tri(c,a,b,d){
   const rgb=paint(c).color.toArray();pos.push(...a,...b,...d);col.push(...rgb,...rgb,...rgb)
  }
  function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,a,d,e)}
  function rect(c,x,y,z,w,d){
   quad(c,[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d],[x-w,y,z-d])
  }
  function disk(c,x,y,z,w,d,n=12){
   const p=i=>[x+sin(tau*i/n)*w,y,z+cos(tau*i/n)*d];
   for(let i=1;i<n-1;i++)tri(c,p(0),p(i),p(i+1))
  }
  function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
   geo.computeVertexNormals();part(g,geo,white,0,0,0,1)
  }
  return {tri,quad,rect,disk,finish}
 }
 // A rosette with eight independent points, borrowed from a flight compass.
 function compass(s,c,x,y,z,r,flat){
  function p(i,d){
   const a=i*tau/16;return [x+sin(a)*r*d,y+(flat?0:cos(a)*r*d),z+(flat?cos(a)*r*d:0)]
  }
  for(let i=0;i<16;i+=2){
   const tip=p(i,i%4?.67:1);
   s.tri(c,p(i-1,.29),p(0,0),tip);s.tri(i%4?brass:gold,tip,p(0,0),p(i+1,.29))
  }
 }
 const floor=sheet(base);
 box(base,ink,11.5,-.43,10,24,.91,3.08);
 for(const [c,y,h,w,d] of [[night,-.79,1,15.85,12.02],[gold,-.74,.1,16.14,12.24],[sea,-.47,.33,16.2,12.3],[chalk,-.2,.172,16.29,12.4],[slate,-.051,.181,16.22,12.31]])
  box(base,c,11.5,y,8.45,w,h,d);
 for(let i=0;i<7;i++){
  const x=4.89+i*2.24;
  gem(base,i%2?slate:night,x,-2.926,8.61,2.23,1.42+(i%3)*.701,5.82)
 }
 for(let i=0;i<16;i++)for(let j=0;j<5;j++){
  floor.rect([chalk,pearl,0xe9d2bc,0xfae5d4][(i*7+j)%4],4+i,.048,5.65+j*1.96,.485,.965)
 }
 // Continuous wayline ties the two approaches together. Gold stripes stop
 // short of the central compass, preserving the distinct room silhouette.
 floor.rect(lapis,11.5,.051,10,12,1.46);
 floor.rect(gold,11.5,.054,10,12,1.345);
 floor.rect(night,11.5,.057,10,12,1.289);
 for(let i=0;i<24;i++){
  for(const k of sides){
   floor.rect([chalk,cream,pearl][(i+1+k)%3],i,.06,10+.542*k,.488,.516);
   floor.disk(i<10?lilac:gold,i,.064,10+1.179*k,.189,.088,4)
  }
 }
 for(const k of sides){
  const x=11.5+6.9*k;
  floor.rect(gold,x,.065,10,5.1,.098);
  for(let j=0;j<2;j++){
   const u=11.5+k*(4.56+j*.578);
   for(const h of sides)floor.quad(brass,[u,.067,10],[u-k*.489,.067,10+h*.505],[u-k*.226,.067,10+h*.505],[u+k*.267,.067,10])
  }
  for(const h of sides){
   const z=10+h*1.55;
   box(base,lapis,11.5+10*k,-.122,z,4,.349,.185);
   box(base,gold,11.5+10*k,.58,z,4,.084,.087);
   for(let i=0;i<3;i++){
    const a=11.5+k*(8.05+i*1.936);
    box(base,night,a,.315,z,.154,.653,.161);
    box(base,gold,a,.666,z,.25,.093,.233);
    gem(base,k<0?pearl:sun,a,.831,z,.148,.218,.139)
   }
  }
  box(base,sea,11.5+k*8.061,.523,13.04,.103,.147,3);
  box(base,brass,11.5+k*8.061,.622,13.04,.117,.044,3.04)
 }
 for(let i=0;i<=8;i++){
  const x=3.44+2.015*i;
  box(base,night,x,.266,14.556,.158,.869,.174);
  box(base,gold,x,.726,14.556,.225,.108,.22);
  if(i===8)continue;
  box(base,sea,x+1,.526,14.556,2,.145,.1);
  box(base,gold,x+1,.617,14.556,2,.047,.122);
  beam(base,brass,[x,.58,14.556],[x+.389,.061,14.556],.064)
 }
 for(const [i,c,r] of [[0,brass,1.93],[1,gold,1.843],[2,ink,1.754],[3,blue,1.578],[4,lapis,1.497]])
  floor.disk(c,11.5,.068+.002*i,10,r,r,32);
 for(let j=0;j<16;j++)floor.disk(j%4?sky:sun,11.5+sin(tau*j/16)*1.65,.078,10+cos(tau*j/16)*1.65,.052,.052,4);
 compass(floor,cream,11.5,.081,10,1.46,true);
 floor.disk(gold,11.5,.084,10,.23,.23);floor.disk(aqua,11.5,.086,10,.164,.164);
 // Mark the apron for the pilot. No props intrude onto walkable cells.
 for(const k of sides){
  floor.rect(brass,16+k*1.691,.052,13.258,.042,1.082);
  for(let i=0;i<3;i++)floor.rect(lapis,16+k*(1.151-i*.396),.052,13.897,.112,.398)
 }
 floor.rect(lapis,16,.052,12.554,.086,.449);
 floor.rect(lapis,16,.052,12.457,.658,.081);
 floor.rect(lapis,16,.052,12.867,.265,.049);
 floor.finish();
 // Arcaded hangar, open above eye level. Each service has a distinct badge
 // and recognizable equipment behind the attendant.
 const shed=group(),frame=group(),walls=sheet(shed),cover=sheet(frame);
 box(shed,night,11.5,1.254,4.811,16,2.492,.32);
 for(let j=0;j<8;j++){
  const x=4.5+2*j;
  box(shed,[sky,pearl,peach][j%3],x,1.369,5.008,1.888,1.889,.133);
  for(let k=0;k<2;k++)box(shed,lapis,x+.61*k-.31,1.357,5.089,.072,1.87,.071);
  box(shed,lapis,x,1.435,5.122,1.929,.08,.081)
 }
 const arc=i=>[11.5-8.61*cos(PI*i/12),3.411+4.461*sin(PI*i/12)];
 for(let i=0;i<12;i++){
  const [x,y]=arc(i),[u,v]=arc(i+1);
  for(const [z,w,c] of [[2,2.36,gold],[2.36,3,sea],[3,5.56,i%2?cream:chalk],[5.56,6.42,blue],[6.42,6.7,gold],[6.7,7.11,cream]]){
   cover.quad(c,[x,y,z],[x,y,w],[u,v,w],[u,v,z])
  }
  beam(frame,night,[x,y-.096,7.1],[u,v-.096,7.1],.24,.29);
  beam(frame,gold,[x,y-.039,7.255],[u,v-.039,7.255],.101,.047);
  beam(frame,lapis,[x,y-.09,2.034],[u,v-.09,2.034],.169,.17);
  if(i%2===0)beam(frame,brass,[x,y,2.01],[x,y,7.16],.087)
 }
 for(const k of sides){
  const x=11.5+8.52*k;
  for(const z of [2.664,6.652]){
   box(shed,sea,x,1.697,z,.354,3.355,.36);
   box(shed,gold,x,.428,z,.514,.727,.476);
   beam(frame,brass,[x,2.281,z],[x-k*1.472,5.717,z],.224)
  }
  for(let i=0;i<3;i++){
   const y=7.26+.148*i;
   gem(frame,i===1?gold:cream,11.5+k*(1.29+.181*i),y,7.211,.91-.044*i,.112,.073).rotation.z=k*.245
  }
 }
 function medallion(g,x,y,z,c,r){
  for(const [tone,f,d] of [[brass,1,0],[gold,.945,.039],[c,.813,.08]])
   drum(g,tone,x,y,z+d,f*r,.087,1,16).rotateX(PI/2)
 }
 medallion(frame,11.5,7.463,7.189,night,.779);
 compass(cover,sun,11.5,7.463,7.329,.561,false);
 cover.finish();
 for(const [i,x] of [8,12,16].entries()){
  const c=[sea,rose,lapis][i],trim=[aqua,peach,gold][i];
  box(shed,oak,x,.577,6.54,3.852,1.045,1.169);
  box(shed,c,x,.596,7.141,3.638,.759,.042);
  box(shed,gold,x,.9,7.187,3.728,.067,.051);
  box(shed,umber,x,1.07,6.57,3.956,.127,1.283);
  box(shed,chalk,x,1.148,6.57,3.95,.073,1.288);
  for(const k of sides){
   box(shed,night,x+1.968*k,1.724,5.747,.114,3.353,.135);
   beam(shed,brass,[x+k*1.969,2.375,5.744],[x+k*1.27,3.224,5.744],.128)
  }
  box(shed,c,x,3.181,6.12,3.953,.211,2.09);
  box(shed,trim,x,3.26,7.154,3.91,.098,.09);
  for(let k=0;k<6;k++)box(shed,k%2?cream:trim,x+(k-2.5)*.653,3.013,7.103,.648,.166,.106);
  medallion(shed,x,2.775,7.208,c,.502);
  if(i===0){
   box(shed,cream,x,2.775,7.344,.578,.17,.067);
   box(shed,cream,x,2.775,7.344,.17,.578,.067);
   box(shed,mint,x-1.224,1.478,6.634,.885,.587,.443);
   box(shed,sea,x-1.224,1.71,6.634,.91,.156,.474);
   for(let j=0;j<3;j++){
    const u=x+.692+.253*j;
    drum(shed,j===1?peach:aqua,u,1.35,6.774,.108,.358,1,6);
    drum(shed,cream,u,1.561,6.774,.066,.129,1,6)
   }
  }else if(i===1){
   box(shed,cream,x,2.676,7.347,.464,.329,.061);
   for(const s of sides)box(shed,cream,x+s*.116,2.915,7.347,.059,.187,.051);
   box(shed,cream,x,3.003,7.347,.275,.064,.051);
   for(const s of sides){
    const u=x+s*1.136;
    box(shed,oak,u,1.295,6.689,1.113,.214,.668);
    box(shed,brass,u,1.395,6.689,1.182,.101,.731);
    for(let j=0;j<5;j++)part(shed,puff,[red,gold,coral][j%3],u+((j%3)-1)*.316,1.508,6.5+(j%2)*.337,.189)
   }
  }else{
   walls.tri(white,[x-.32,2.951,7.355],[x+.326,2.951,7.355],[x+.034,2.771,7.355]);
   walls.tri(sun,[x-.144,2.523,7.355],[x+.326,2.951,7.355],[x-.064,2.795,7.355]);
   for(let j=0;j<3;j++){
    const u=x-1.484+j*.284;
    drum(shed,j?cream:pearl,u,1.32,6.677,.141,.788,1,7).rotateX(PI/2);
    box(shed,coral,u,1.32,6.674,.309,.291,.108)
   }
  }
 }
 walls.finish();
 const booth=pack(shed),canopy=pack(frame);
 // The sailplane hangs above the flight counter. Folded facets run from
 // the brass nose to the swept wingtips, with the spars exposed below.
 const airframe=group(),sail=sheet(airframe);
 for(const k of sides){
  const at=(x,y,z)=>[k*x,y,z],nose=at(0,.008,1.991),tail=at(.115,.124,-1.473),
        tip=at(5.36,1.117,-1.627),root=at(.271,.023,1.438),joint=at(3.786,.763,.055);
  sail.tri(sun,nose,joint,root);
  sail.tri(gold,nose,tip,joint);
  sail.tri(coral,root,joint,at(3.156,.486,-.641));
  sail.quad(chalk,root,at(3.156,.486,-.641),at(2.286,.246,-.903),tail);
  sail.tri(cream,joint,tip,at(3.156,.486,-.641));
  sail.tri(red,at(3.156,.486,-.641),tip,at(3.291,.633,-1.577));
  sail.tri(lapis,at(3.156,.486,-.641),at(3.291,.633,-1.577),at(2.286,.246,-.903));
  sail.tri(blue,tail,at(2.286,.246,-.903),at(1.893,.042,-1.374));
  sail.tri(cream,tail,at(.117,.221,-1.974),at(1.64,.671,-2.717));
  beam(airframe,brass,nose,joint,.105);beam(airframe,gold,joint,tip,.095);
  beam(airframe,sea,at(.049,-.539,.852),at(2.364,.417,.448),.075);
  beam(airframe,lapis,at(.12,-.476,-.36),at(2.276,.245,-.861),.066);
  beam(airframe,cream,at(3.089,.633,.171),at(3.089,2.958,.171),.04)
 }
 gem(airframe,night,0,-.132,.221,.484,.51,2.15);
 gem(airframe,sky,0,.067,.857,.37,.411,1.21);
 gem(airframe,cream,0,.164,.944,.268,.316,1.098);
 gem(airframe,sea,0,.214,-1.69,.092,.675,.711);
 medallion(airframe,0,-.087,1.963,lapis,.373);
 compass(sail,cream,0,-.087,2.098,.245,false);
 sail.finish();
 const glider=pack(airframe,dynamic,11.5,4.635,5.38);
 // Three separately suspended chimes read coral, gold and aqua, left to right.
 const chimes=[];
 for(let i=0;i<3;i++){
  const g=group(),h=.382+(2-i)*.087,c=hues[i];
  box(g,night,0,-.151,0,.027,.302,.026);
  drum(g,c,0,-.307-h*.5,0,.12,h,.727,7);
  drum(g,sun,0,-.307-h,0,.137,.056,1,7);
  gem(g,c,0,-.451-h,0,.065,.121,.062);
  chimes.push(pack(g,dynamic,16.771+i*.389,2.928,7.016))
 }
 // Request board. The little checkmarks appear as each commission is returned.
 const rack=group(),seals=[];
 box(rack,brass,5,.62,7.966,.21,1.143,.213);
 box(rack,night,5,.184,7.966,.66,.247,.505);
 box(rack,gold,5,1.274,7.976,1.113,1.232,.159);
 box(rack,lapis,5,1.274,8.07,1.021,1.131,.071);
 for(const k of sides)beam(rack,night,[5,2.009,8],[5+k*.591,1.828,8],.14,.426);
 gem(rack,gold,5,2.021,8.183,.172,.224,.089);
 for(let i=0;i<3;i++){
  const x=5+(i-1)*.304,note=group();
  box(rack,cream,x,1.255,8.123,.273,.626,.032);
  box(rack,hues[i],x,1.555,8.164,.131,.086,.062);
  box(rack,ink,x,1.307,8.157,.055,.195,.023);
  box(rack,ink,x,1.132,8.157,.064,.065,.023);
  gem(note,aqua,x,1.266,8.191,.147,.258,.052);
  for(const s of sides)beam(note,night,[x-.02,1.19,8.251],[x+s*.074,s<0?1.261:1.373,8.251],.03);
  seals.push(pack(note))
 }
 const board=pack(rack);
 // The sock swivels with the gusts. Alternating tapers leave an open mouth.
 const mast=group(),sock=group();
 box(base,lapis,3.014,-.244,5.398,1.959,.538,1.267);
 drum(base,gold,2.435,.085,5.398,.391,.154,.775,8);
 drum(mast,night,2.435,2.857,5.398,.071,5.624,.808,7);
 gem(mast,gold,2.435,5.981,5.398,.179,.299,.173);
 for(const s of sides)beam(sock,gold,[0,0,0],[-.494,s*.354,0],.041);
 for(let i=0;i<5;i++){
  const r=.395-i*.048;
  drum(sock,i%2?cream:red,-.719-i*.458,0,0,r,.461,1-.048/r,8).rotateZ(PI/2)
 }
 drum(sock,rose,-.479,0,0,.321,.034,1,8).rotateZ(PI/2);
 const pole=pack(mast),vane=pack(sock,dynamic,2.435,5.57,5.398);
 // Peach light on the cloud tops, with the cooler undersides below the deck.
 const fog=[];
 for(const k of sides){
  const low=group();
  for(let i=0;i<12;i++){
   const x=-5+i*3.1,y=-2.51+.41*sin(i*3+k),z=9.5+k*(10.17+1.411*cos(i*1.62));
   part(low,puff,i%2?lilac:slate,x,y-.992,z,4.96,1.359,4.233);
   part(low,puff,i%2?peach:pearl,x,y-.121,z,3.526,1.186,3.056);
   part(low,puff,i%3?chalk:cream,x+.39,y+.202,z,2.737,.811,2.713)
  }
  fog.push(pack(low))
 }
 return function tick(t,cam,progress){
  const eye=cam?.position;
  const show=!eye||eye.z>7.297||eye.y>10;
  booth.visible=show;
  canopy.visible=glider.visible=show;
  board.visible=!eye||eye.z>8.151||eye.y>6.6||abs(eye.x-5)>6.96;
  pole.visible=vane.visible=show;
  const status=progress?.skyLodge;
  glider.rotation.z=.025*sin(t*.92);
  vane.rotation.y=.265+.188*sin(t*1.3);
  vane.rotation.z=.207+.087*cos(t*2.13)+.024*sin(t*5.1);
  for(let i=0;i<3;i++){
   const done=status?.[jobs[i]]===3;
   chimes[i].visible=show;
   chimes[i].rotation.z=(status?.chimes===3 ? .224 : .126)*sin(t*2.6+i*.42);
   seals[i].visible=done&&board.visible
  }
  for(let i=0;i<2;i++)fog[i].position.x=1.427*sin(t*.18+i*1.913)
 }
};
;

// last-light.js
// Last Light. The bridge, its western landing and their moving lights all
// live in the Citadel's frame, including when seen through the Vault arch.
window.makeLastLight=function(base,helper){
 'use strict';
 const {batch,dynamic}=helper;
 const T=window.THREE,{sin,cos,PI,abs}=Math,both=[-1,1];
 const ink=0x192242,indigo=0x313061,blue=0x324885,navy=0x203361,deep=0x124c6c,
  brass=0xbd6644,copper=0x813d47,gold=0xffbf55,sun=0xffdf81,ivory=0xfff6ce,
  aqua=0x42d6d4,ice=0xb0ffef,jade=0x0f827b,wood=0x633247,plum=0x712b50,
  red=0xc23757,rose=0xf45a61,peach=0xff9272;
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),
  flat=new T.PlaneGeometry().rotateX(-PI/2),disk=new T.CircleGeometry(1,16),
  jar=new T.CylinderGeometry(.83,1,1,6),mats=new Map();
 function piece(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const o=new T.Mesh(geo,mats.get(c));g.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
 }
 const box=(g,...v)=>piece(g,cube,...v),cut=(g,...v)=>piece(g,gem,...v);
 const tile=(c,x,y,z,w,d=w)=>piece(base,flat,c,x,y,z,w,1,d);
 const pack=group=>{const mesh=batch(group);dynamic.add(mesh);return mesh};
 function star(g,c,x,y,z,r){
  cut(g,c,x,y,z,r*.25,r,r*.25);
  cut(g,c,x,y,z,r*.79,r*.24,r*.24)
 }
 function rail(a,b,u,v){
  const x=(a+u)/2,z=(b+v)/2;
  for(const [c,y,h,w] of [[brass,.25,.054,.057],[copper,.518,.103,.12],[gold,.589,.056,.147]]){
   box(base,c,x,y,z,abs(a-u)||w,h,abs(b-v)||w)
  }
 }
 function beacon(x,z,bright){
  box(base,ink,x,.003,z,.204,1.43,.204);
  for(const y of [-.32,.62])box(base,gold,x,y,z,.285,.079,.285);
  box(base,indigo,x,.732,z,.316,.127,.316);
  cut(base,bright?aqua:gold,x,.878,z,.144,.145,.144);
  cut(base,bright?ice:ivory,x,.936,z,.097,.145,.108);
  cut(base,brass,x,-.784,z,.184,.315,.184)
 }

 // An unbroken ribbon of paving from beneath the double doors to the
 // north arch. Pale bands change from brushed copper to sea glass.
 box(base,ink,36,-.236,11.5,3.069,.541,18);
 const palettes=[[0x407498,0x41618e],[0x686fa2,0x595598],[0x8b6785,0x865475]];
 for(let z=3;z<=20;z++){
  const c=palettes[z<8?0:z<14?1:2][z%2];
  tile(c,36,.04,z,2.952,.974);
  for(const s of both){
   tile(z<8?deep:indigo,36+1.29*s,.045,z,.322,.976);
   tile(gold,36+1.11*s,.049,z,.057,1);
   tile(z<8?ice:sun,36+1.29*s,.052,z,.127).rotation.y=PI/4
  }
  if(abs(z-10)>1){
   tile(ink,36,.046,z,.326).rotation.y=PI/4;
   tile(z<8?aqua:gold,36,.051,z,.218).rotation.y=PI/4;
   tile(ivory,36,.057,z,.103).rotation.y=PI/4
  }
 }
 for(const s of both){
  const x=36+s*1.53;
  box(base,brass,x,-.16,10,.071,.187,15);
  box(base,sun,x,-.053,10,.086,.056,15);
  if(s>0)rail(x,3.29,x,16.84);
  else{rail(x,3.29,x,7.47);rail(x,12.53,x,16.84)}
  for(const z of [3.29,5.4,7.47,10,12.53,14.6,16.84])if(s>0||z!==10)beacon(x,z,z<10)
 }
 // The fourth ray of the compass points west, towards the medicine stall.
 for(const [i,c] of [brass,sun,ink,deep].entries())
  piece(base,disk,c,36,.049+i*.004,10,1.052-i*.079,1.052-i*.079,1).rotateX(-PI/2);
 for(let i=0;i<8;i++){
  const a=i*PI/4,r=i===6?.583:i%2?.28:.392;
  cut(base,i===6?gold:i%2?aqua:ice,36+r*sin(a),.071,10+r*cos(a),.138,.014,r).rotation.y=a
 }
 tile(sun,36,.086,10,.323).rotation.y=PI/4;

 // The entire six-by-five turnout is open, with the dispensary stocked
 // along its back edge. Only the attendant occupies an interior square.
 box(base,wood,31.5,-.321,10,6,.711,5);
 for(let z=0;z<15;z++)tile([0x954858,0xa95550,0xb15d53][z%3],31.5,.044,7.67+z/3,6,.313);
 for(const z of [7.47,12.53]){
  rail(28.47,z,34.47,z);
  box(base,brass,31.5,-.214,z,5.97,.146,.096);
  box(base,gold,31.5,-.103,z,5.97,.063,.117);
  for(const x of [28.47,31.47])beacon(x,z,false)
 }
 rail(28.47,7.47,28.47,12.53);beacon(28.47,10,false);
 for(const [i,c] of [plum,gold,red,plum].entries())tile(c,31,.048+i*.004,9.614,4.14-i*.213,3.24-i*.19);
 for(const s of both){
  for(const j of [-1,0,1]){
   const x=31+s*1.52,z=9.614+j*.711;
   tile(gold,x,.064,z,.274).rotation.y=PI/4;
   tile(rose,x,.069,z,.152).rotation.y=PI/4
  }
  tile(peach,31+s*1.278,.066,9.614,.043,2.31)
 }
 for(const x of [33.499,34.248]){
  for(const s of both)tile(ivory,x,.076,10+.124*s,.087,.362).rotation.y=s*.775
 }

 // Gilded striped awning, stocked shelves and double-sided apothecary sign.
 // The rear set rolls out of the way when the camera is behind the stall.
 const shop=new T.Group(),roof=new T.Group();
 box(shop,ink,31,1.277,7.248,4.14,2.57,.203);
 for(const s of both){
  const x=31+2.021*s;
  box(shop,copper,x,1.282,7.38,.155,2.64,.156);
  for(const y of [.29,1.159,2.184])box(shop,gold,x,y,7.38,.218,.089,.221);
  box(roof,brass,x,2.165,7.953,.156,1.66,.156).rotation.x=.922;
  box(shop,deep,31+s*.99,1.622,7.37,1.82,1.593,.061)
 }
 for(const [i,y] of [.819,1.47].entries()){
  box(shop,brass,31,y,7.498,4.149,.109,.332);
  box(shop,sun,31,y+.027,7.651,4.127,.037,.041);
  for(let j=0;j<8;j++){
   const h=(i+j)%3===1?.237:.319,x=29.279+j*.487,z=7.512;
   const c=[aqua,rose,gold,jade,peach][(i*3+j)%5];
   piece(shop,jar,c,x,y+.052+h/2,z,.137,h,.137);
   box(shop,ivory,x,y+.066+h/2,z+.111,.146,.088,.035);
   box(shop,sun,x,y+.115+h,z,.098,.124,.104)
  }
 }
 for(let i=0;i<9;i++){
  const x=31+(i-4)*.534,c=i%2?ivory:red;
  box(roof,c,x,2.934,8.089,.536,.125,2.628).rotation.x=.304;
  box(roof,c,x,2.444,9.319,.536,.232,.095);
  cut(roof,i%2?sun:rose,x,2.34,9.312,.265,.119,.05)
 }
 box(roof,copper,31,3.319,6.828,4.92,.142,.166);
 box(roof,gold,31,2.549,9.371,4.961,.085,.096);
 for(const s of both){
  const x=31+2.152*s;
  box(roof,wood,x,2.18,9.241,.053,.691,.05);
  piece(roof,jar,gold,x,1.89,9.241,.185,.433,.185);
  for(const y of [1.647,2.139])box(roof,copper,x,y,9.24,.324,.094,.324);
  star(roof,ivory,x,1.896,9.425,.175);
  cut(roof,rose,x,1.502,9.24,.075,.157,.075);
  for(let j=0;j<3;j++){
   const wing=cut(roof,j%2?gold:sun,31+s*(.866-.11*j),3.27-j*.18,9.319,.551-.086*j,.124,.085);
   wing.rotation.z=s*(.349-.187*j)
  }
  for(const [j,c] of [brass,sun,deep].entries()){
   const r=.679-j*.071;
   piece(roof,disk,c,31,3.279,9.31+s*(.061+j*.026),r,r,1).rotation.y=s>0?0:PI
  }
  for(const [w,h] of [[.675,.218],[.218,.675]])
   box(roof,ivory,31,3.279,9.31+s*.153,w,h,.069)
 }
 const store=pack(shop),canopy=pack(roof);
 // Two tiny trains of light lead north until the story sends you home.
 const streak=new T.Group();
 for(const s of both)for(const z of [4,7,10,13,16]){
  star(streak,z<10?ice:ivory,36+s*1.11,.127,z,.117)
 }
 const signal=pack(streak);
 // Test the viewing segment down to the party, in this layer's local
 // coordinates. The camera sights a little farther ahead than the Seeker.
 const bounds=(x,y,z,u,v,w)=>new T.Box3(new T.Vector3(x,y,z),new T.Vector3(u,v,w));
 const cans=bounds(28.61,.13,6.98,33.39,2.82,7.76),shade=bounds(28.21,1.31,6.51,33.79,4.14,9.78);
 const ray=new T.Ray(),hit=new T.Vector3();
 return (t,eye,p)=>{
  const home=!!p?.finale?.done;
  signal.position.z=((t*.893)%3-1.5)*(home?1:-1);
  signal.position.y=.018*sin(t*4);
  const a=eye?.position,m=eye?.matrixWorld?.elements;
  if(!a||!m){canopy.visible=store.visible=true;return}
  ray.origin.copy(a);
  const h=a.y-1.03,d=eye.aspect<1?9.45:9.23;
  const f=Math.sqrt(Math.max(.01,d*d-h*h))/Math.max(.01,Math.hypot(m[8],m[10]));
  ray.direction.set(-m[8]*f,-h,-m[10]*f).normalize();
  const clear=b=>!b.containsPoint(a)&&(!ray.intersectBox(b,hit)||hit.distanceToSquared(a)>d*d);
  store.visible=clear(cans);
  canopy.visible=store.visible&&clear(shade)
 }
};
;

// city3.js
// Genesis City. The original Quest, Party, Puzzle and battle code owns every outcome.
window.City3=(()=>{
'use strict';
const T=window.THREE,{sin,cos,abs,hypot,min,max,atan2,PI}=Math;
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),mix=(a,b,u)=>a+(b-a)*u, diff=(a,b)=>atan2(sin(b-a),cos(b-a));
const dirsR={up:0,down:PI,left:PI/2,right:-PI/2};
const display=document.getElementById('genCity'), trees=[], layerMap=new Map(), actors=new Map();
const people3=window.GenPeople;
let r,cam,stage,sky,sea,activeScene='',townRoot,home,prevW=0,prevH=0,hero,live=false,wardrobe=false,stick=null,orbit=null;
let angle=-.46,aim=-.46,pitch=.465,tilt=.465,focusX=22,focusZ=18,settle=true,lastPlace='',time=0,cycle=0,moveStrength=0;
let mat,disc,dark,plane,ray,focus,beacons=[],flames=[],loot=[],frontTap=[],pointer=0,halo,localLook,manual=false;
const skyCol=0xb7e7f9;
const ids=new Set(['skyLodge','wickHouse','beachCafe','city','home','lab','clinic','shop','arena','lighthouse','museum','cafe','postoffice']);
const atPier=()=>scene==='trail'&&progress.roads.active===0;
const atSteps=()=>scene==='trail'&&progress.roads.active===1;
const atCut=()=>scene==='trail'&&progress.roads.active===2;
const atFern=()=>scene==='trail'&&progress.roads.active===3;
const atCopper=()=>scene==='trail'&&progress.roads.active===4;
const atAurora=()=>scene==='trail'&&progress.roads.active===5;
const atCloud=()=>scene==='trail'&&progress.roads.active===6;
const onFoundry=()=>scene==='trail'&&progress.roads.active===7;
const onMarsh=()=>scene==='trail'&&progress.roads.active===8;
const onStrait=()=>scene==='trail'&&progress.roads.active===9;
const onShoals=()=>scene==='trail'&&progress.roads.active===10;
const onTrench=()=>scene==='trail'&&progress.roads.active===11;
const onRift=()=>scene==='trail'&&progress.roads.active===12;
const onPetal=()=>scene==='trail'&&progress.roads.active===13;
const onAscent=()=>scene==='trail'&&progress.roads.active===14;
const onRoute=()=>onAscent()||onPetal()||onRift()||onTrench()||onShoals()||onStrait()||onMarsh()||onFoundry()||atCloud()||atAurora()||atPier()||atSteps()||atCut()||atFern()||atCopper();
// All routes use the chart's trail scene but have different render layers.
const layerId=()=>atSteps()?'coralSteps':atCut()?'cinderCut':atFern()?'fernway':atCopper()?'copperHeights':atAurora()?'auroraSpine':atCloud()?'cloudwalk':onFoundry()?'foundryRun':onMarsh()?'lanternMarsh':onStrait()?'beaconStrait':onAscent()?'dawnAscent':onPetal()?(world.departing?'paperFerry':'moonpetalWay'):onRift()?'cinderfallRift':onTrench()?'pearlTrench':onShoals()?'mirrorShoals':scene;
const onBay=()=>scene==='coast'||scene==='cove'||scene==='reef';
const moonRoom=id=>id==='shrine'||typeof reefRooms!=='undefined'&&reefRooms.includes(id);
const moonUpdates=new Map();
function makeMoon(id,grid=world){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world:grid,batch,dynamic,landmark};
 if(id==='reef'){
  const land=window.makeMoonLand3(base,helper);
  const items=window.makeMoonProps(base,helper);
  const tracks=window.makeMoonTracks(base,helper);
  moonUpdates.set(id,(t,p,f)=>{land(t,p,f);items(t,p,f,cam);tracks(t,p,f,cam)})
 }else moonUpdates.set(id,window.makeMoonRoom3D(id,base,helper));
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const onFall=()=>scene==='ember'||scene==='mine'||scene==='heart';
const fallRoom=id=>id==='smithy'||id==='lodge';
const fallSky=()=>scene==='ember'?0xffac79:scene==='heart'?0x842e39:0x38233f;
const fallUpdates=new Map();
function makeFall(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark};
 if(fallRoom(id))fallUpdates.set(id,window.makeFallRoom(id,base,helper));
 else{
  const town=id==='ember';
  const land=town?window.makeFallTown(base,helper):window.makeFallCaves(id,base,helper);
  const props=window.makeFallProps(id,base,helper);
  fallUpdates.set(id,(t,p,f)=>{land(t,p,town?cam:f);props(t,p,cam)})
 }
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const inHollow=()=>scene==='wood'||scene==='canopy'||scene==='root';
const hollowSky=()=>scene==='canopy'?0xffefc0:scene==='root'?0x123047:0xb9e3ca;
const forestUpdates=new Map();
function makeHollow(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark};
 const land=id==='wood'?window.makeHollow3(base,helper):window.makeHollowBough(id,base,helper);
 const props=window.makeHollowProps(id,base,helper);
 const lily=id==='wood'?window.makeWoodLily(dynamic,batch):null;
 forestUpdates.set(id,(t,p,f)=>{land(t,p,cam,f);props(t,p,cam,f);if(lily)lily(t,p)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const spireUpdates=new Map();
const stormSky=()=>scene==='summit'?0x756aa9:scene==='grid'?(progress.storm.power?0x273f5b:0x282944):(progress.storm.power?0x517bb1:0x65568e);
function makeStormWorld(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark};
 const land=id==='spire'?window.makeSpireLand(base,helper):window.makeSpireWorks(id,base,helper);
 const props=window.makeSpireProps(id,base,helper);
 spireUpdates.set(id,(t,p,film)=>{land(t,p,cam,film);props(t,p,cam,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const frostLayers=new Map();
const snowSky=()=>scene==='icefall'?0x729bd3:scene==='glacier'?0x284783:scene==='icevault'?0x9b81cc:progress.ice.bells.length===3?0x739bc3:0x927da9;
function makePolarWorld(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark};
 const land=id==='pass'?window.makeFrostVillage(base,helper):id==='icefall'?window.makeFrostBasin(base,helper):window.makeFrostCaves(id,base,helper);
 const signs=window.makeFrostSigns(id,base,helper);
 frostLayers.set(id,(t,p,film)=>{land(t,p,cam,film);signs(t,p,cam,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
// The gate is part of the town layer. Both banks and the bridge share a
// camera. The other bank gets a translated camera only for local culling.
let springCam;
function facePassage(north){aim=north?0:PI;tilt=.37}
function springView(x,z,t,film,vision){
 const hall=scene==='sourcehall',other=hall?'wellspring':'sourcehall';
 const north=-springSeam.z,west=springSeam.x;
 const localZ=hall?z-north:z;
 const ready=progress.origin.bridge&&!vision;
 const visible=ready&&(hall||z<=43&&abs(x-34)<27);
 if(!visible){
  const layer=layerMap.get(other);if(layer)layer.visible=false;
  return null
 }
 if(!layerMap.has(other)){
  visitBellLayer(other);makeDeepWorld(other,chart(other));
  // Both layers fit the existing two-region cache. Keep the occupied
  // one most recent for the return journey or a jump to the next route.
  visitBellLayer(scene)
 }
 const offsetX=hall?-west:west,offsetZ=hall?north:-north;
 const layer=layerMap.get(other);
 layer.position.set(offsetX,0,offsetZ);layer.visible=true;
 const eye=springCam??=new T.PerspectiveCamera();
 eye.copy(cam,false);eye.position.x-=offsetX;eye.position.z-=offsetZ;eye.updateMatrixWorld();
 if(!film?.shot){
  const edge=clamp((19-localZ)/20,0,1);
  stage.background.setHex(0x5d61a3).lerp(new T.Color(0x383b7d),edge);
  stage.fog.color.copy(stage.background);stage.fog.density=.021+edge*.002
 }
 return {other,offsetX,offsetZ,eye}
}
// Both islands are visible from the viaduct. Transform the remote camera
// into the other map's coordinates so streamed tiles and occlusion agree.
let lightCam;
function faceLight(north){aim=north?0:-PI/2;tilt=.38}
function shiftLight(north,next){
 const a=north?PI/2:-PI/2;
 const point=(north?toVault:toCitadel)(focusX,focusZ);
 focusX=point.x;focusZ=point.y;
 angle+=a;aim+=a;
 for(const entry of actors.values())if(entry.obj.visible)entry.obj.rotation.y-=a;
 shiftCoast(0,0,next)
}
function lightView(x,z,film){
 const vault=scene==='skyvault',other=vault?'awakening':'skyvault';
 const distance=vault?hypot(x-5,z-16):hypot(x-36,z-3);
 if(!lightActive()||film?.shot||distance>38){
  const layer=layerMap.get(other);if(layer)layer.visible=false;
  return null
 }
 if(!layerMap.has(other)){
  visitBellLayer(other);makeDeepWorld(other,chart(other));visitBellLayer(scene)
 }
 const layer=layerMap.get(other);
 const project=vault?toVault:toCitadel,inverse=vault?toCitadel:toVault;
 const a=vault?-PI/2:PI/2,offset=project(0,0);
 layer.rotation.y=a;layer.position.set(offset.x,0,offset.y);layer.visible=true;
 const eye=lightCam??=new T.PerspectiveCamera(),v=inverse(cam.position.x,cam.position.z);
 eye.copy(cam,false);eye.position.set(v.x,cam.position.y,v.y);
 eye.rotateOnWorldAxis(T.Object3D.DEFAULT_UP,-a);eye.updateMatrixWorld();
 const shade=clamp((21-(vault?7-x:z))/22,0,1);
 stage.background.setHex(0xc891a6).lerp(new T.Color(0x495897),shade);
 stage.fog.color.copy(stage.background);stage.fog.density=.0165+.0015*shade;
 return {other,project,eye}
}
function makeLightExtras(base,helper){
 const stand=new T.Group(),parts=new T.Group();
 const update=window.makeLastLight(parts,{batch,dynamic:stand});
 stand.add(batch(parts));helper.dynamic.add(stand);
 return (t,p,eye,film)=>{
  stand.visible=p.finale.open&&!['citadelArrival','openingFilm'].includes(film?.kind);
  if(stand.visible)update(t,eye,p)
 }
}

function makeSpringExtras(base,helpers,id){
 const {dynamic}=helpers;
 const stand=new T.Group();let update;
 if(id==='wellspring'){
  const parts=new T.Group();
  update=window.makeSpringPost(parts,{batch,dynamic:stand});
  stand.add(batch(parts));dynamic.add(stand)
 }
 // Mark only carried letters. They sit off the main story triggers.
 const parcels=postDrops.filter(d=>d.area===id).map(d=>{
  const box=new T.Group();
  const rect=(c,x,y,z,w,h,depth)=>piece(box,new T.BoxGeometry(w,h,depth),c,x,y,z);
  rect(0x7e3451,0,0,0,.81,.55,.089);
  rect(0xffefcb,0,0,.051,.76,.494,.037);
  for(const k of [-1,1])rect(0xb66c47,k*.177,.114,.089,.041,.431,.038).rotation.z=-k*.948;
  piece(box,new T.CylinderGeometry(.093,.093,.059,8),0xb83658,0,-.028,.121).rotation.x=PI/2;
  piece(box,new T.ConeGeometry(.129,.212,4),0xffc05f,0,-.511,0).rotation.z=PI;
  const m=batch(box);dynamic.add(m);return {m,d}
 });
 return (t,p,eye,film)=>{
  const mail=p.origin.mail;
  if(update){
   stand.visible=p.origin.bridge&&!['threeKnocks','awakenGate'].includes(film?.kind);
   if(stand.visible)update(t,eye,p)
  }
  for(const {m,d} of parcels){
   m.visible=!film?.shot&&!!(mail?.carried&d.bit)&&!(mail?.delivered&d.bit);
   if(m.visible){m.position.set(d.x,1.15+.072*sin(3*t),d.y);m.quaternion.copy(eye.quaternion)}
  }
 }
}

const deepLayers=new Map(),abyssSky=()=>scene==='undersea'?0x14537a:scene==='oldtown'?0xca7896:0x125583;
function makeDeepWorld(id,grid=world){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world:grid,batch,dynamic,landmark,look:()=>localLook,id,camera:cam};
 const build=({awakening:window.makeCitadelTown,skyvault:window.makeCitadelVault,wellspring:window.makeSpringTown,sourcehall:window.makeSpringHall,emberdeep:window.makeKilnTown,crucible:window.makeKilnChamber,undersea:window.makeDeepCity,oldtown:window.makeDeepOld,archive:window.makeDeepArchive})[id];
 const updates=[build,...(inFinale(id)?[window.makeCitadelProps,window.makeCitadelTracks]:[inOrigin(id)?window.makeSpringTracks:inKiln(id)?window.makeKilnTracks:window.makeDeepTracks]),...(id==='wellspring'?[window.makeAscentGate]:id==='emberdeep'?[window.makePetalGate]:[])].map(fn=>fn(base,helper,id));
 if(id==='awakening')updates.push(makeLightExtras(base,helper));
 if(inOrigin(id))updates.push(makeSpringExtras(base,helper,id));
 deepLayers.set(id,(t,p,film,eye=cam)=>{for(const update of updates)update(t,p,eye,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const vaultSky=()=>scene==='skyvault'?0x495897:0xc891a6;
function citadelLanding(){
 if(!inFinale())return;
 settle=true;aim=angle=0;tilt=pitch=.336
}
const vaultHeight={skyDoor:11,reefAnchor:8.2,craterAnchor:8.2,hollowAnchor:8.2,skyWay:4.3,
 skyKeeper:6.52,lightKeeper:2.25,vaultExit:5.15,skyLog:1.5,escapee:3.67,knockSite0:6.1,knockSite1:5.9,knockSite2:5.9,knockSite3:5.9,knockSite4:5.8};
const echoViews=[[40,73,2.88,.083,.14,10.42],[69,63,2.86,-.067,.135,10.11],[102,71,2.86,.064,.135,10.11],[67,15,2.86,.06,.124,10.11],[43,43,2.66,-.04,.131,9.7]];
const sealViews={reef:[10,34,3.93,.064,.14,13.2],crater:[36,31,3.93,-.07,.14,13.2],hollow:[62,34,3.93,.065,.14,13.2]};
let homeward;
const springSky=()=>scene==='sourcehall'?0x383b7d:0x5d61a3;
function springLanding(){
 if(!inOrigin())return;
 settle=true;aim=angle=0;tilt=pitch=.32
}
const springHeights={postBox:2.27,postLetter0:1.88,postLetter1:1.88,postLetter2:1.88,ascentGate:4.42,letterStop0:6.8,letterStop1:7.1,letterStop2:7.4,letterStop3:7.3,letterStop4:7.52,
 moonstone:4.9,westMirror:6.4,eastMirror:6.4,northMirror:6.4,sourceGate:10.4,keeperLight:5.62,sourceExit:3.61,petal:1.66,escapee:3.13};
const letterViews=[[29,62,2.94,.074,.141,10.12],[13,81,3.11,-.142,.18,11.81],[55,81,3.26,.126,.197,11.75],[34,110.5,3.21,.124,.187,12.11],[34,140.5,3.08,-.113,.195,14.41]];
const kilnSky=()=>scene==='crucible'?0x402039:0xb55564;
function kilnLanding(){
 if(!inKiln())return;
 settle=true;aim=angle=player.x===80&&scene==='emberdeep'?0:atan2(world.W*.5-player.x,player.y-world.H*.47);tilt=pitch=.304
}
const kilnHeights={petalGate:4.05,
 glassBench:5.67,cableBench:5.67,tuningFork:5.95,testHammer:5.95,glassInn:5.12,coilInn:5.12,firstBell:10.9,kilnDoor:10.3,westTank:9.15,eastTank:9.15,riftLift:9.1,
 hullPrint:6.17,echoForge:6.17,copperRest:4.16,keeperRest:4.16,outKiln:3.53,bastion:5.88,escapee:3.13,tin:1.66
};
const kilnShots={
 glassBench:[12,15.64,2.45,.105,.158,9.86],cableBench:[148,15.64,2.45,-.132,.158,9.86],tuningFork:[34,33.53,2.68,.13,.156,9.66],testHammer:[126,33.53,2.68,-.12,.156,9.66],
 glassInn:[10,37.7,2.1,-.18,.13,8.7],coilInn:[150,37.7,2.1,.18,.13,8.7],firstBell:[80,26.76,4.78,.064,.093,16.88],kilnDoor:[80,12.61,4.51,.085,.118,15.86],
 westTank:[57,21.32,4.1,.077,.135,14.72],eastTank:[103,21.32,4.1,-.077,.135,14.72],riftLift:[91,42,4.09,.18,.136,14.3],
 hullPrint:[11,10.5,2.87,.083,.158,10.4],echoForge:[79,10.5,2.87,-.083,.158,10.4],copperRest:[23,18.52,1.82,.107,.148,7.45],keeperRest:[67,18.52,1.82,-.107,.148,7.45],
 bastion:[45,9.38,2.97,-.085,.117,10.76],casting:[45,9.38,3.22,.068,.123,11.89]
};
function deepLanding(){
 if(!inDeep())return;
 settle=true;aim=angle=(scene==='undersea'&&player.x===67||scene==='oldtown'&&player.x===44)?0:atan2(world.W*.5-player.x,player.y-world.H*.47);
 tilt=pitch=scene==='oldtown'?.326:.292
}
const quietHeights={riftLine:3.97,launchSlip:4.94,gridCabin:5.21,diveInn:5.13,westPump:5.12,eastPump:5.12,timeBell:8.54,signalLab:6.95,returnPod:5.11,clinic:3.7,supplies:3.7,oldKey:1.44,aidDesk:5.61,soupHouse:5.61,lastFerry:5.02,oldBeacon:10.45,oldArena:7.45,oldHome:4.9,oldMarket:4.76,goBack:4.25,abyss:5.72,tapeWest:4.73,tapeEast:4.73,recordNook:4.38,sealExit:3.22,escapee:3.1};
const quietShots={
 launchSlip:[13,14.25,2.17,-.106,.165,9.2],gridCabin:[120,14.25,2.22,.091,.182,8.8],diveInn:[23,34.5,2.32,-.124,.172,8.75],
 westPump:[44,22.82,2.27,.083,.163,9.23],eastPump:[90,22.82,2.27,-.083,.163,9.23],timeBell:[67,26.4,3.85,.113,.147,13.4],
 signalLab:[60,14.11,2.92,-.1,.136,11.54],returnPod:[82,40,2.47,.124,.14,8.4],
 aidDesk:[10,12,2.2,-.117,.169,9.4],lastFerry:[108,12,2.14,.185,.161,9.4],oldBeacon:[55,12,5.14,.22,.101,15],
 oldArena:[49,12,3.45,-.14,.154,12.25],soupHouse:[10,29,2.25,.12,.173,9.6],goBack:[44,15.5,1.75,.14,.14,7.5],
 oldHome:[38,24.5,2.13,-.195,.145,8.2],oldMarket:[49,24.5,2.19,.18,.154,8.6],
 abyss:[37,9.86,3.36,.058,.099,12.47],tapeWest:[10,8.8,2.18,.108,.108,8.66],tapeEast:[64,8.8,2.18,-.108,.108,8.66],recordNook:[19,17,1.94,-.164,.133,7.75]
};
const isleLayers=new Map(),isleSky=()=>scene==='starfall'?0xe9adad:0x292051;
function makeStarWorld(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark,look:()=>localLook};
 const updates=(id==='starfall'?[window.makeStarLand,window.makeStarProps]:[window.makeStarInside])
  .concat(window.makeStarTracks).map(build=>build(base,helper,id));
 isleLayers.set(id,(t,p,film)=>{for(const update of updates)update(t,p,cam,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
function isleLanding(){
 if(!inStar())return;
 settle=true;aim=angle=scene==='starfall'&&player.y===46&&player.x===67?0:atan2(world.W*.5-player.x,player.y-world.H*.47);
 tilt=pitch=scene==='starGallery'?.382:.276
}
const isleHeights={postBench:4.3,skyKite:7.6,tideLens:5.2,moonCafe:5.7,dawnLook:5.1,dome:7.6,sun:5.5,moon:5.5,star:5.5,starBoat:3.5,clinic:3.7,supplies:3.7,brass:1.3,skyPlate:6.2,skyProjector:6.2,skyStairs:6.5,skyLounge:3.65,skyExit:2.4,lens:7.5,exitDome:2.4,escapee:3.3};
const isleShots={
 postBench:[67,63.5,1.94,-.101,.224,7.65],skyKite:[20,23.5,3.48,.067,.122,12.43],tideLens:[114,24,2.42,-.29,.159,9.81],
 moonCafe:[36,64.5,2.69,-.095,.162,10.66],dawnLook:[103,70,2.72,.68,.14,10.14],dome:[67,13.5,5.35,.114,.14,19.15],
 skyPlate:[12,15,3.2,.02,.135,11.6],skyProjector:[56,15,3.2,-.10,.165,11.6],skyLounge:[34,37.5,1.75,.04,.23,10.2],
 lens:[13,10,4.1,.28,.136,11.5]
};
const portLayers=new Map();
const portSky=()=>scene==='dusk'||scene==='nightferry'?0x383874:0x221f49;
function portLanding(){
 if(!inDusk())return;
 settle=true;aim=angle=atan2(world.W*.5-player.x,player.y-world.H*.45);tilt=pitch=.375
}
function makePortWorld(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark,look:()=>localLook};
 const land=({dusk:window.makeDuskTown,clockworks:window.makeDuskWorks,beacon:window.makeDuskLight,nightferry:window.makeDuskShip})[id](base,helper);
 const signs=window.makeDuskSigns(id,base,helper);
 portLayers.set(id,(t,p,film)=>{land(t,p,cam,film);signs(t,p,cam,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const glassLayers=new Map();
const glassSky=()=>scene==='fen'?0x595c9b:scene==='ruins'?0x464583:0x373570;
let reedView,lilyView;
function reedBoat(k,up){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  reedView??=window.makeGlassBoat({batch,look:()=>localLook});reedView(r,W,H,k,up);return true
 }catch(err){console.error('Reed boat',err);return false}
}
function glassBloom(k,id){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  lilyView??=window.makeGlassBloom({batch});lilyView(r,W,H,k,id);return true
 }catch(err){console.error('Glass lily',err);return false}
}
function lilyLanding(){
 if(!inFen())return;
 settle=true;aim=angle=atan2(world.W*.45-player.x,player.y-world.H*.5);tilt=pitch=.377
}
function makeGlassWorld(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const ruinsPair=id==='ruins'?[maps.ruinsFlooded??=expandGlassfen(buildRuins(false),'ruins'),maps.ruinsOpen??=expandGlassfen(buildRuins(true),'ruins')]:null;
 const helper={world,batch,dynamic,landmark,ruinsPair,look:()=>localLook};
 const land=({fen:window.makeGlassVillage,ruins:window.makeGlassRuins,sanctum:window.makeGlassSanctum})[id](base,helper);
 const signs=window.makeGlassSigns(id,base,helper);
 glassLayers.set(id,(t,p,film)=>{land(t,p,cam,film);signs(t,p,cam,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const ironLayers=new Map();
const ironSky=()=>scene==='iron'?0xed8a68:scene==='tunnels'?0x343169:0x612942;
let cartView;
function mineRide(k,up){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  cartView??=window.makeIronCart({batch,look:()=>localLook});cartView(r,W,H,k,up);return true
 }catch(err){console.error('Ironveil Central',err);return false}
}
function makeIronWorld(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark};
 const land=({iron:window.makeIronCity,tunnels:window.makeIronTunnels,foundry:window.makeIronForge})[id](base,helper);
 const signs=window.makeIronSigns(id,base,helper);
 ironLayers.set(id,(t,p,film)=>{land(t,p,cam,film);signs(t,p,cam,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const skyLayers=new Map();
const highSky=()=>scene==='eye'?(progress.wind.read?0xea926e:0x534d99):scene==='aerie'?0x9adefc:0xaddff0;
function makeSkyWorld(id){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={world,batch,dynamic,landmark};
 const land=({reach:window.makeSkyHarbour,aerie:window.makeSkyWindway,eye:window.makeSkyEye})[id](base,helper);
 const signs=window.makeSkySigns(id,base,helper);
 skyLayers.set(id,(t,p,film)=>{land(t,p,cam,film);signs(t,p,cam,film)});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
const outdoors=()=>atLodge()||atWick()||onBeachCafe()||inFinale()||inOrigin()||inKiln()||inDeep()||inStar()||inDusk()||inFen()||inIron()||inWind()||inSnow()||onMountain()||scene==='city'||onRoute()||onBay()||onFall()||inHollow();
const inBayRoom=()=>typeof tidalRooms!=='undefined'&&(tidalRooms.includes(scene)||brineRooms.includes(scene));
const fine=typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)');
const desktop=()=>W>=940&&H>=465&&fine?.matches;
const motionRooms=new Map(),bayUpdates=new Map();
let crossing;
function createBay(id,grid=world){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id});return obj
 };
 const helper={landmark,world:grid,dynamic,batch};
 const build=id==='coast'?window.makeCoastLand3:window.makeBrineLand3;
 const run=build(base,helper),props=window.Coastal3.scenery(id,base,helper);
 bayUpdates.set(id,(t,film)=>{
   run(t,id==='coast'?tidal.storm():progress.rang,progress,film);props(t,film,cam)
 });
 root.add(batch(base),dynamic);stage.add(root);layerMap.set(id,root)
}
function voyage(d){
 if(!supports()||!W||!H||reduced)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  crossing??=window.Coastal3.crossing({batch,sea,makeHero:people3.makeHero});
  crossing(r,W,H,clamp((now-d.started)/3400,0,1),localLook,d.to==='steps'?!!d.back:d.to!=='coast'&&d.to!=='reef',['reef','steps','cove'].includes(d.to));
  return true
 }catch(error){console.warn('Sailing view',error);return false}
}
function supports(){return live&&(inFinale()||inOrigin()||inKiln()||inDeep()||inStar()||ids.has(scene)||onRoute()||onBay()||inBayRoom()||moonRoom(scene)||onFall()||fallRoom(scene)||inHollow()||onMountain()||inSnow()||inWind()||inIron()||inFen()||inDusk())}
let updatePier,updateProps,updateSteps;
let updateAscent;
function ascentGrid(){return onAscent()?world:buildRoad(14)}
function createAscent(world=ascentGrid()){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'dawnAscent'});return obj
 };
 const helper={landmark,world,dynamic,batch,look:()=>localLook,lead:()=>pals.choice||activeLead(),marked:dawnAscent.marked};
 const updates=[window.makeAscentLand,window.makeAscentProps,window.makeAscentFlight,window.makeAscentTracks].map(build=>build(base,helper));
 updateAscent=(t,film,eye=cam)=>{for(const update of updates)update(t,progress,eye,film)};
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('dawnAscent',root)
}
function ascentLanding(){
 if(!onAscent())return;
 settle=true;aim=angle=0;tilt=pitch=.345
}
const ascentHeights=[5.86,8.37,5.8,6.34,8.37,5.54,5.49,5.98,8.37,6.63];
const ascentViews=[2.54,3.74,2.49,2.87,3.74,2.45,2.45,2.68,3.74,2.91].map((h,n)=>
 [13+n*28,25,h,[2,6,7].includes(n)?.035:n%2?-.09:.09,n===9?.261:.17,[9.42,13.64,9.67,10.72,13.64,9.38,9.31,9.96,13.64,10.71][n]]);
let updatePetal;
const petalSky=0x7063a9;
function createPaperFerry(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 // Only the two-shores set and the water under the moving boat are needed.
 const colors=[0x254278,0x234780,0x265391,0x275d9b,0x2465a3];
 const surface=new T.BoxGeometry(1,1,1);
 const paints=colors.map(color=>new T.MeshLambertMaterial({color}));
 for(let i=-10;i<=14;i++)for(let j=-16;j<=16;j++){
  const m=new T.Mesh(surface,paints[(i*i+3*j*j+i*j+200)%5]);
  m.position.set(261+i*2,-.761,world.roadY(251)+j*2);
  m.scale.set(2.001,.16,2.001);base.add(m)
 }
 const update=window.makePetalTravel(base,{world,dynamic,batch,landmark:()=>{},marked:moonpetalWay.marked});
 updatePetal=(t,film)=>update(t,progress,cam,film);
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('paperFerry',root)
}
function createPetal(grid=world){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'moonpetalWay'});return obj
 };
 const helper={landmark,world:grid,dynamic,batch,look:()=>localLook,marked:moonpetalWay.marked};
 const updates=[window.makePetalLand,window.makePetalProps,window.makePetalTravel,window.makePetalTracks].map(build=>build(base,helper));
 updatePetal=(t,film,eye=cam)=>{for(const update of updates)update(t,progress,eye,film)};
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('moonpetalWay',root)
}
function petalLanding(){
 if(!onPetal())return;
 settle=true;aim=angle=atan2(player.x<220?12:-12,player.y-58);tilt=pitch=.334
}
const petalHeights=[5.69,4.32,5.12,5.02,6.22,5.31,4.97,5.78,5.46,5.37];
const petalViews=[
 [11,22,2.65,.076,.141,8.98],[37,86,1.66,-.051,.681,7.75],[63,22,2.37,.163,.227,8.8],[89,86,2.29,-.212,.227,8.53],
 [115,22,2.72,.085,.159,9.45],[141,86,2.36,-.087,.183,8.63],[167,22,2.1,.199,.412,8.59],[193,86,2.56,-.105,.168,9.11],
 [219,22,2.56,.112,.234,8.82],[245,86,2.37,-.155,.217,8.56]
];
let updateRift;
const riftSky=0xb35458;
function createRift(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'cinderfallRift'});return obj
 };
 const helper={landmark,world,dynamic,batch,look:()=>localLook};
 const updates=[window.makeRiftLand,window.makeRiftProps,window.makeRiftTrain,window.makeRiftTracks].map(build=>build(base,helper));
 updateRift=(t,film)=>{for(const update of updates)update(t,progress,cam,film)};
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('cinderfallRift',root)
}
function riftLanding(){
 if(!onRift())return;
 settle=true;aim=angle=atan2(player.x<218?13:-13,player.y-56);tilt=pitch=.321
}
const riftHeights=[5.24,5.19,5.41,4.98,5.81,6.02,4.64,5.8,7.19,6.16];
const riftViews=[
 [10,21,2.42,.061,.129,8.52],[34,83,2.4,-.127,.163,8.71],[58,21,2.49,.086,.164,8.94],[82,83,2.21,-.12,.18,8.49],
 [106,21,2.66,.094,.161,9.31],[130,83,2.77,.066,.143,9.58],[154,21,2.17,-.163,.131,8.45],
 [178,83,2.66,.113,.135,9.35],[202,21,3.25,-.114,.129,11.33],[226,83,2.76,.096,.14,9.48]
];
let updateTrench,pressureBell;
function createTrench(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'pearlTrench'});return obj
 };
 const helper={landmark,world,dynamic,batch,look:()=>localLook};
 const updates=[window.makeTrenchLand,window.makeTrenchProps,window.makeTrenchTracks].map(build=>build(base,helper));
 updateTrench=(t,film)=>{for(const update of updates)update(t,progress,cam,film)};
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('pearlTrench',root)
}
function sizeCanvas(){
   prevW=W;prevH=H;
   r.setPixelRatio(min(devicePixelRatio||1,1.65,Math.sqrt(1550000/(W*H))));r.setSize(W,H,false);
   display.style.width=W+'px';display.style.height=H+'px';display.style.left=screenEl.offsetLeft+'px';display.style.top=screenEl.offsetTop+'px';
}
function trenchDive(k,down,bell){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)sizeCanvas();
  pressureBell??=window.makeTrenchDive({batch,look:()=>localLook});pressureBell(r,W,H,k,down,bell);return true
 }catch(e){console.error('Pearl Trench dive',e);return false}
}
function trenchLanding(){
 if(!onTrench())return;
 settle=true;aim=angle=atan2(player.x<198?12:-12,player.y-55);tilt=pitch=.316
}
let updateShoals,shoalsFerry;
function createShoals(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'mirrorShoals'});return obj
 };
 const helper={landmark,world,dynamic,batch,look:()=>localLook};
 const updates=[window.makeShoalsLand,window.makeShoalsProps,window.makeShoalsTracks].map(build=>build(base,helper));
 updateShoals=(t,film)=>{for(const update of updates)update(t,progress,cam,film)};
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('mirrorShoals',root)
}
function shoalsRide(k,east){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  shoalsFerry??=window.makeShoalsFerry({batch,look:()=>localLook});shoalsFerry(r,W,H,k,east);return true
 }catch(e){console.error('Mirror Shoals ferry',e);return false}
}
function starLanding(){
 if(!onShoals())return;
 settle=true;aim=angle=atan2(96-player.x,player.y-56);tilt=pitch=.402
}
let updateStrait,straitFerry;
function createStrait(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'beaconStrait'});return obj
 };
 const helper={landmark,world,dynamic,batch,look:()=>localLook};
 const updates=[window.makeStraitLand,window.makeStraitProps,window.makeStraitTracks].map(build=>build(base,helper));
 updateStrait=(t,film)=>{for(const update of updates)update(t,progress,cam,film)};
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('beaconStrait',root)
}
function straitRide(k,east){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  straitFerry??=window.makeStraitFerry({batch,look:()=>localLook});straitFerry(r,W,H,k,east);return true
 }catch(e){console.error('Beacon Strait ferry',e);return false}
}
function lifeLanding(){
 if(!onStrait())return;
 settle=true;aim=angle=atan2(88-player.x,player.y-56);tilt=pitch=.414
}
let updateMarsh,marshRail;
function createMarsh(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'lanternMarsh'});return obj
 };
 const helper={landmark,world,dynamic,batch,look:()=>localLook};
 const updates=[window.makeMarshLand,window.makeMarshProps,window.makeMarshDepots,
   window.makeMarshTracks,window.makeMarshGrove].map(build=>build(base,helper));
 updateMarsh=(t,film)=>{for(const update of updates)update(t,progress,cam,film)};
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('lanternMarsh',root)
}
function marshRide(k,east){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  marshRail??=window.makeMarshTrain({batch,look:()=>localLook});marshRail(r,W,H,k,east);return true
 }catch(e){console.error('Marsh railway',e);return false}
}
function skiffLanding(){
 if(!onMarsh())return;
 settle=true;aim=angle=atan2(80-player.x,player.y-52);tilt=pitch=.414
}
let updateFoundry,shaftView;
function createFoundry(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'foundryRun'});return obj
 };
 const helper={landmark,world,dynamic,batch,look:()=>localLook};
 const land=window.makeFoundryLand(base,helper);
 const props=window.makeFoundryProps(base,helper);
 const train=window.makeFoundryTrain(base,helper);
 const tracks=window.makeFoundryTracks(base,helper);
 updateFoundry=(t,film)=>{
   land(t,progress,cam,film);props(t,progress,cam,film);train(t,progress,cam,film);tracks(t,progress,cam,film)
 };
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('foundryRun',root)
}
function foundryLift(d,k){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  shaftView??=window.makeFoundryLift({batch,look:()=>localLook});shaftView(r,W,H,k,!d.down);return true
 }catch(e){console.error('Foundry lift',e);return false}
}
function cartLanding(){
 if(!onFoundry())return;
 settle=true;aim=angle=atan2(72-player.x,player.y-47);tilt=pitch=.414
}
let updateCloud,airView;
function createCloud(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'cloudwalk'});return obj
 };
 const helper={landmark,world,dynamic,batch};
 const land=window.makeCloudLand(base,helper);
 const props=window.makeCloudProps(base,helper);
 const tracks=window.makeCloudTracks(base,helper);
 updateCloud=(t,film)=>{
   land(t,progress,cam,film);props(t,progress,cam,film);tracks(t,cam,film)
 };
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('cloudwalk',root)
}
// A successful flight changes the player position within the same 3D layer.
// Snap to the landing pad before the first frame after touchdown.
function gliderLanding(){
 if(!atCloud())return;
 settle=true;aim=angle=1.39;tilt=pitch=.46
}
function cloudFlight(d,k,run){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  airView??=window.makeCloudFlight({batch});
  const data=run?{...d,age:reduced||!d.leg?2:max(0,now-d.started)/1000,run}:null;
  airView(r,W,H,k,d.to==='pass'||!!d.back,run?'glide':d.to==='reach'||d.to==='cloud'&&d.back?'upper':'ferry',data);
  return true
 }catch(error){console.warn('Cloudwalk flight',error);return false}
}
function skyRide(mode,k,back,data){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  airView??=window.makeCloudFlight({batch});airView(r,W,H,k,back,mode,data);return true
 }catch(error){console.warn('Windway',error);return false}
}
function skyLift(d,k){return skyRide('lift',k,!d.up)}
function skyFlight(d){
 const c=courses[d.id];
 return skyRide('course',reduced?0:now*.001,false,{...d,leg:d.index,course:d.id,run:c.rings.map(n=>[0,n]),
  age:reduced?2:(d.index?max(0,(now-d.flash+480)/1000):2),fraction:d.calm?0:d.elapsed/c.period,racing:true})
}
let updateAurora,spineView;
function createAurora(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'auroraSpine'});return obj
 };
 const helper={landmark,world,dynamic,batch};
 const land=window.makeAuroraLand(base,helper);
 const props=window.makeAuroraProps(base,helper);
 updateAurora=(t,film)=>{
   land(t,progress,cam,film);props(t,progress,cam,film)
 };
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('auroraSpine',root)
}
function cableRide(d,k){
 if(!supports()||!W||!H)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  spineView??=window.makeAuroraCable({batch});
  spineView(r,W,H,k,d.to==='summit'||d.to==='village'||!!d.back,d.to);return true
 }catch(error){console.warn('Sky tram view',error);return false}
}
let updateCopper,skyrailView;
function createCopper(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'copperHeights'});return obj
 };
 const helper={landmark,world,dynamic,batch};
 const land=window.makeCopper3(base,helper);
 const props=window.makeCopperProps(base,helper);
 const tracks=window.makeCopperTracks(base,helper);
 updateCopper=(t,film)=>{
   land(t,progress,cam,film);props(t,progress,cam,film);tracks(t,cam,film)
 };
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('copperHeights',root)
}
function railRide(d,k){
 if(!supports()||!W||!H||reduced)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  skyrailView??=window.makeCopperRail({batch});
  skyrailView(r,W,H,k,d.to==='wood'||!!d.back,d.to==='spire'||!!d.back);return true
 }catch(error){console.warn('Skyrail view',error);return false}
}
let updateFern,ashView,groveView;
function createFern(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'fernway'});return obj
 };
 const helper={landmark,world,dynamic,batch};
 const land=window.makeFernLand3(base,helper);
 const props=window.makeFernProps(base,helper);
 const actors=window.makeFernActors(base,helper);
 const tracks=window.makeFernTracks(base,helper);
 updateFern=(t,age)=>{
   land(t,progress,cam);props(t,progress,cam,age);
   actors(t,progress,age,fern.tangled());tracks(t,cam,progress,age)
 };
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('fernway',root)
}
function ashWalk(d,f){
 if(!supports()||!W||!H||reduced)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  const options={batch,makeHero:people3.makeHero,partner};
  const render=d.to==='wood'||d.back?(groveView??=window.makeAshTrail({...options,hollow:true})):(ashView??=window.makeAshTrail(options));
  render(r,W,H,f,d.to==='ember'||!!d.back,localLook,pals.choice||activeLead());return true
 }catch(err){console.warn('Forest trail',err);return false}
}
let updateCut,ride;
function createCut(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'cinderCut'});return obj
 };
 const helper={landmark,world,dynamic,batch};
 const land=window.makeCutLand3(base,helper);
 const props=window.makeCutProps(base,helper);
 const actors=window.makeCutActors(base,helper);
 const tracks=window.makeCutTracks(base,helper);
 updateCut=(t,age)=>{
   land(t,progress,age);props(t,cam,progress);actors(t,progress,age,cut.fire());tracks(t,cam)
 };
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('cinderCut',root)
}
function lift(d){
 if(!supports()||!W||!H||reduced)return false;
 try{
  if(prevW!==W||prevH!==H)render3();
  ride??=window.makeCutLift({batch,makeHero:people3.makeHero});
  const f=clamp((now-d.started)/2700,0,1);
  ride(r,W,H,d.to==='reef'||d.back?1-f:f,localLook);return true
 }catch(err){console.warn('Crater lift',err);return false}
}
function createSteps(grid=world){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 const landmark=(o,x,z,w,d,h)=>{
   o.position.set(x,0,z);const obj=batch(o);root.add(obj);
   trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,id:'coralSteps'});return obj
 };
 const helper={landmark,world:grid,dynamic,batch};
 const land=window.makeStepsLand3(base,helper);
 const interact=window.makeStepsActors(base,helper);
 const props=window.makeStepsProps(base,helper);
 updateSteps=(t,film)=>{
   land(t,steps.surge(),progress,film);interact(t,progress,film);props(t,cam)
 };
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('coralSteps',root)
}
function createPier(grid=world){
 const base=new T.Group(),root=new T.Group(),dynamic=new T.Group();
 const obstacle=(o,x,z,w,d,h)=>{
  o.position.set(x,0,z);const obj=batch(o);root.add(obj);
  trees.push({obj,x,z,dx:w*.5,dz:d*.5,h,route:true});return obj
 };
 const helper={landmark:obstacle,world:grid,dynamic,batch};
 updatePier=window.makePierLand3(base,helper);
 updateProps=window.makePierProps3(dynamic,helper);
 root.add(batch(base),dynamic);
 stage.add(root);layerMap.set('trail',root)
}
function projectPier(x,z){
 const m=new T.Vector3(x,1.3,z).project(cam);
 if(m.z<0||m.z>1||abs(m.x)>.88||abs(m.y)>.88)return {x:W*.5,y:H*.5};
 return {x:(1+m.x)*W*.5,y:(1-m.y)*H*.5}
}
function batch(root){
 root.updateMatrixWorld(true);
 let count=0;root.traverse(m=>{if(m.isMesh)count+=m.geometry.index?.count||m.geometry.attributes.position.count});
 const pos=new Float32Array(count*3),norm=new Float32Array(count*3),cols=new Float32Array(count*3);
 let i=0; const v=new T.Vector3(),N=new T.Matrix3();
 root.traverse(m=>{
  if(!m.isMesh)return;
  const geo=m.geometry, idx=geo.index, a=geo.attributes, M=m.matrixWorld;
  N.getNormalMatrix(M);
  const c=(Array.isArray(m.material)?m.material[0]:m.material).color;
  for(let j=0,n=idx?idx.count:a.position.count;j<n;j++){
   const k=idx?idx.getX(j):j;
   v.fromBufferAttribute(a.position,k).applyMatrix4(M).toArray(pos,i);
   if(a.normal)v.fromBufferAttribute(a.normal,k).applyNormalMatrix(N);else v.set(0,1,0);
   v.toArray(norm,i);
   if(a.color)v.fromBufferAttribute(a.color,k).toArray(cols,i);else c.toArray(cols,i);
   i+=3;
  }
 });
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(norm,3));geo.setAttribute('color',new T.BufferAttribute(cols,3));
 geo.computeBoundingSphere();
 return new T.Mesh(geo,mat)
}
function landmark(o,x,z,w,d,h){
 o.position.set(x,0,z);const obj=batch(o);townRoot.add(obj);trees.push({obj,x,z,dx:w*.5,dz:d*.5,h})
}
function piece(parent,geometry,color,x,y,z,basic=false){
 const o=new T.Mesh(geometry,basic?new T.MeshBasicMaterial({color}):new T.MeshLambertMaterial({color,flatShading:true}));
 o.position.set(x,y,z);parent.add(o);return o
}
function coast(){
 const base=new T.Group();
 window.makeOutdoor3D(base,{landmark});
 const rng=i=>(sin(i*1613.57)+1)*.5;
 for(let i=0;i<46;i++){
   const x=35+cos(i*2.4)*(51+rng(i)*9),z=18+sin(i*2.4)*(34+rng(i+77)*13),k=5+rng(i+42)*9;
   if(x>62&&abs(z-18)<26)continue;
   piece(base,new T.CylinderGeometry(k*.35,k*.83,k*.84,7),0x73988a,x,k*.25-1,z);
   piece(base,new T.CylinderGeometry(.6,k*.43,k*.37,7),i%2?0x84bc6d:0x6aab6a,x,k*.75,z);
   for(let n=0;n<3;n++){const cloud=piece(base,new T.IcosahedronGeometry(1,0),0xf8ffff,x*1.25+n*2,12+rng(i+11)*9+n%2,z*1.5);cloud.scale.set(3.45,1.3+n%2,2.4)}
 }
 for(let [i,o] of towers.entries()){
   for(const [y,c,a,b,h] of [[.15,0x3b5060,.44,.51,.29],[.42,0xdba857,.31,.41,.26],[.65,0x275063,.42,.31,.23]])piece(base,new T.CylinderGeometry(a,b,h,8),c,o.x,y,o.y);
   const gem=piece(townRoot,new T.OctahedronGeometry(.395),0xffbd32,o.x,1.41,o.y,true);
   gem.scale.set(.86,1.36,.86);beacons.push(gem);
   const plate=piece(base,new T.BoxGeometry(.55,.28,.024),0xfff2c9,o.x,.43,o.y+.415);
   for(let j=0;j<7;j++)piece(base,new T.BoxGeometry(j%2?.021:.048,.2,.02),0x14243c,o.x+(j-3)*.065,.43,o.y+.44);
 }
 for(const a of quay.stashes){
   const k=new T.Group();piece(k,new T.BoxGeometry(.77,.45,.53),0x97461d,0,.3,0);piece(k,new T.BoxGeometry(.8,.13,.58),0xffb426,0,.52,0);
   for(let s of [-1,1])piece(k,new T.BoxGeometry(.08,.55,.57),0xe8b74a,.25*s,.32,0);
   piece(k,new T.BoxGeometry(.14,.17,.07),0xffffbb,0,.39,.303);
   const b=batch(k);b.position.set(a.x,0,a.y);townRoot.add(b);loot.push([a.id,b]);
 }
 for(const [x,z,b] of [[52,19,2.2],[60,19,2.2],[54,22,.88],[58,22,.88]]){
  for(let i=0;i<5;i++){
   const m=piece(townRoot,new T.ConeGeometry(.41,1.14,6),[0xff5713,0xffb811,0xff7e05,0xffd137,0xf4541b][i],x+.24*(i-2),b+.34,z+(i%2)*.21,true);
   flames.push(m)
  }
 }
 townRoot.add(batch(base))
}
function makeSea(){
 sea=new T.Mesh(new T.PlaneGeometry(220,200),new T.ShaderMaterial({uniforms:{sec:{value:0},dusk:{value:0},bank:{value:new T.Vector3()}},
 vertexShader:'varying vec3 p;uniform vec3 bank;void main(){p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);p+=bank;}',
 fragmentShader:'varying vec3 p;uniform float sec;uniform float dusk;void main(){float v=sin(p.x+.58*sec)+sin(p.z*2.+sec*.81)+sin(p.z*3.25-p.x*1.37-sec*.78);vec3 rgb=mix(vec3(.02,.52,.75),vec3(.15,.84,.83),.51+.24*cos(p.x*.32+p.z*.27)+v*.091);rgb=mix(rgb,vec3(.037,.085,.29)+vec3(.085,.46,.405)*(.49+.28*cos(p.x*.32+p.z*.27)+v*.083),dusk);rgb+=.33*smoothstep(2.54,2.88,v);gl_FragColor=vec4(mix(rgb,mix(vec3(.76,.94,.99),vec3(.275,.35,.569),dusk),smoothstep(24.,51.,length(cameraPosition-p))),1.);}' }));
 sea.position.set(30,-.46,15);sea.rotation.x=-PI*.5;stage.add(sea)
}
// A continuous climb can visit dozens of maps before the credits.
const earlierTrails={auroraSpine:5,cloudwalk:6,foundryRun:7,lanternMarsh:8,beaconStrait:9,mirrorShoals:10,pearlTrench:11};
const chartLayers={pass:['snowDay','snowDusk'],glacier:['iceOpen','iceClosed'],reach:['windCity','stillCity'],
 aerie:['aerieOpen','aerieClosed'],iron:['ironOpen','ironIdle'],tunnels:['tunnelOpen','tunnelIdle'],
 fen:['fenGlow','fenDim'],ruins:['ruinsOpen','ruinsFlooded'],dusk:['port'],starfall:['isles']};
function earlierRegion(id){
 return inSnow(id)||inWind(id)||inIron(id)||inFen(id)||inDusk(id)||inStar(id)
}
function releaseEarlier(id){
 if(Object.hasOwn(earlierTrails,id)){
  switch(id){
   case 'auroraSpine':updateAurora=null;break;
   case 'cloudwalk':updateCloud=null;break;
   case 'foundryRun':updateFoundry=null;break;
   case 'lanternMarsh':updateMarsh=null;break;
   case 'beaconStrait':updateStrait=null;break;
   case 'mirrorShoals':updateShoals=null;break;
   case 'pearlTrench':updateTrench=null;break
  }
  if(lastTrail?.i===earlierTrails[id])lastTrail=null
 }else{
  for(const layers of [frostLayers,skyLayers,ironLayers,glassLayers,portLayers,isleLayers])layers.delete(id);
  for(const name of chartLayers[id]||[id])delete maps[name]
 }
}
// Retain the immediate return trip. Rebuild older meshes from saved state.
const bellLayers=[];
function visitBellLayer(key){
 if(!earlierRegion(key)&&!Object.hasOwn(earlierTrails,key)&&!inFinale(key)&&key!=='dawnAscent'&&key!=='paperFerry'&&!inOrigin(key)&&key!=='moonpetalWay'&&key!=='cinderfallRift'&&!inKiln(key)&&!inDeep(key))return;
 const recent=bellLayers.indexOf(key);
 if(recent>=0)bellLayers.splice(recent,1);
 bellLayers.push(key);
 while(bellLayers.length>2){
  const old=bellLayers.shift(),root=layerMap.get(old);
  if(!root)continue;
  const buffers=new Set(),paints=new Set();
  root.traverse(m=>{
   if(m.geometry?.type==='BufferGeometry')buffers.add(m.geometry);
   if(m.material&&m.material!==mat&&!Array.isArray(m.material))paints.add(m.material)
  });
  stage.remove(root);
  for(const geometry of buffers)geometry.dispose();
  for(const paint of paints)paint.dispose();
  layerMap.delete(old);deepLayers.delete(old);
  for(let i=trees.length-1;i>=0;i--)if(trees[i].id===old)trees.splice(i,1);
  if(earlierRegion(old)||Object.hasOwn(earlierTrails,old))releaseEarlier(old);
  else if(old==='dawnAscent'){
   updateAscent=null;
   if(lastTrail?.i===14)lastTrail=null
  }else if(old==='paperFerry'){if(!layerMap.has('moonpetalWay'))updatePetal=null}
  else if(old==='moonpetalWay'){
   updatePetal=null;
   if(lastTrail?.i===13)lastTrail=null
  }else if(old==='cinderfallRift'){
   updateRift=null;
   if(lastTrail?.i===12)lastTrail=null
  }else if(old==='undersea'){
   delete maps.deepOn;delete maps.deepOff
  }else delete maps[old]
 }
}
// One deck object per crossing, shared by both banks. Only the view origin moves.
const spans=new Map(),coastOffsets=new Map();
let cafeTick,following=null;
function shiftCoast(x,z,next){following={x,z,next}}
// The south arch opens over the lava lake. The wooden walk turns east at
// the last pillar so the player, both companions and the camera stay upright.
let lampTick,approachCam;
// A tap on a crossing may guide the view. Walking by hand or dragging the
// camera always wins, even when it interrupts the second half of the walk.
let guidedDeck=null;
function guideLamp(p,after=false){
 if(p.link.i<5||!routeTarget)return;
 if(after&&guidedDeck?.p!==p)return;
 guidedDeck={p,end:routeTarget};
 if(!after)tilt=.395
}
function turnLamp(x,z){
 if(!guidedDeck)return;
 if(guidedDeck.end!==routeTarget||orbit?.drag||stick){guidedDeck=null;return}
 const {p}=guidedDeck;
 if(p.link.i>=7){
  // Ease round to the counter on guided walks. Leave a held stick alone.
  const f=atLodge()&&p.to==='skyLodge'?clamp((p.sign>0?x-1:22-x)/7,0,1):0;
  const turn=f*f*(3-2*f);
  let a=p.sign*1.48;
  if(scene==='wellspring'&&p.sign>0&&x<57&&route.length){
   const ahead=route[min(3,route.length-1)];
   a=atan2(ahead.x-x,z-ahead.y)
  }
  aim=a*(1-turn);tilt=.347+.137*turn;return
 }
 if(p.to==='wickHouse'){
  if(activeScene==='emberdeep')aim=mix(PI,1.48,clamp((z-52)/7,0,1));
  else if(atWick()){
   const turn=clamp((p.sign>0?x-1:22-x)/6,0,1);
   aim=p.sign*1.48*(1-turn);tilt=.395+.098*turn
  }else aim=-1.48
 }else if(p.to==='emberdeep'){
  aim=activeScene==='emberdeep'?-1.48*clamp((z-52)/7,0,1):-1.48
 }else aim=1.43
}
function lampLayer(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 lampTick=window.makeLanternHouse(base,{batch,dynamic});
 // Leave the existing animated pools on the east bank above this deeper channel.
 // The cooled runoff becomes a wide channel under the paper boats.
 const deep=0x235781;
 boxLake(-.5,-.885,43,194,192,deep);
 function boxLake(x,y,z,w,d,c){piece(base,new T.BoxGeometry(w,.16,d),c,x,y,z)}
 const Tones=[0xd85844,0xb14b49,0x85405b,0x69395e,0x53406c,0x443e72,0x314a7b,deep];
 for(let k=0;k<8;k++){
  const c=Tones[k],x=-26+k*1.75;
  boxLake(x,-.796,37,1.76,76,c);
  for(let i=0;i<12;i++)boxLake(x+.64,-.791,3*i+.6*cos(k+i),1.7,.87,c)
 }
 for(let i=0;i<147;i++){
  const x=11+35*sin(i*34.3),z=10+31*cos(41.31*i);
  piece(base,new T.BoxGeometry(.34+.34*(1+sin(i)),.015,.075),i%3?0x49859c:0xf7a8a6,x,-.69,z+.1)
 }
 for(let i=0;i<42;i++){
  const x=-40+i*2.3,z=31+3.7*sin(i*4.23),r=3.2+1.33*sin(i*3.66);
  const hill=piece(base,new T.DodecahedronGeometry(r),i%2?0x67457a:0x51426d,x,-1,z);
  hill.scale.y=.85+.675*sin(i*7.22);
  if(i%3)continue;
  const stem=piece(base,new T.CylinderGeometry(.18,.37,3.34,5),0x463256,x,1.4,z-2);
  stem.rotation.z=sin(i)*.24;
  for(let k=-1;k<=1;k++)piece(base,new T.DodecahedronGeometry(1.37),k===0?0xffa4b5:0xdb708c,x+k,3.58-k*k,z-2)
 }
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('wickHouse',root)
}
function bellWalk(planks,lock){
 // Relative to the east-facing bridge at (87,60).
 const box=(c,x,y,z,w,h,d)=>piece(planks,new T.BoxGeometry(w,h,d),c,x,y,z);
 const ink=0x352849,gold=0xffc355,rose=0xff859b,cream=0xffedb9;
 box(ink,-2,-.16,-5.5,3.12,.34,14);
 box(ink,0,-.16,0,1,.34,3.12);
 for(let i=0;i<28;i++){
  const z=i*.5-12.25;
  box(i%3===0?0xbb6861:0xdb8862,-2,.039,z,3.08,.054,.472);
  if(i>21)box(0xd58064,0,.039,z,1.02,.054,.472);
  for(const k of [-1,1])if(k<0||i<22)box(gold,-2+1.447*k,.078,z,.069,.014,.49)
 }
 for(const side of [-1,1]){
  const x=-2+1.61*side,n=side>0?11:14,z=n*.5-12.5;
  box(ink,x,.68,z,.13,.128,n);box(gold,x,.35,z,.07,.049,n);
  for(const a of [-12,-9,-6,-3,side>0?-1.61:1.61]){
   box(ink,x,-1.98,a,.24,5.921,.24);
   box(gold,x,.899,a,.37,.18,.37);
   piece(planks,new T.OctahedronGeometry(.304),rose,x,1.198,a);
   box(cream,x,1.198,a,.454,.068,.454)
  }
  const length=side>0?4.11:.91;
  box(ink,.5-length/2,.68,side*1.61,length,.128,.13);
  box(gold,.5-length/2,.35,side*1.61,length,.049,.07)
 }
 // Brass chevrons point around the corner.
 for(const k of [-1,1])for(const u of [0,.75])box(cream,-2+u,.081,k*.244,.166,.023,.693).rotation.y=-k*.78;
 // Close the actual approach at the town lip, before the bend.
 piece(lock,new T.BoxGeometry(3.15,.31,.187),0xa9463e,-2,.764,-12.29);
 for(let i=-3;i<=3;i++)piece(lock,new T.BoxGeometry(.18,.33,.20),cream,-2+i*.43,.764,-12.29)
}
function lampNeighbour(p){
 // Use a local camera to keep the region's own culling and animation
 // valid on approach. Never move the live camera during a draw.
 const eye=approachCam??=new T.PerspectiveCamera();
 eye.copy(cam,false);eye.position.x-=p.offsetX;eye.position.z-=p.offsetZ;eye.updateMatrixWorld();
 const t=reduced?0:time;
 if(p.to==='skyLodge'){
  lodgeSky.visible=false;lodgeTick(t,eye,progress)
 }else if(p.to==='wellspring')deepLayers.get(p.to)(t,progress,{nearLodge:true},eye);
 else if(p.to==='dawnAscent')updateAscent(t,{nearLodge:true},eye);
 else if(p.to==='emberdeep')deepLayers.get(p.to)(t,progress,null,eye);
 else if(p.to==='moonpetalWay')updatePetal(t,null,eye);
 else lampTick(t,eye)
}
let lodgeTick,lodgeSky;
function buildLodge(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 lodgeTick=window.makeSkylarkLodge(base,{batch,dynamic});
 const geo=new T.SphereGeometry(78,32,26);
 const pos=geo.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)/78;
  const tone=y<-.06?new T.Color(0x544783).lerp(new T.Color(0xe0a2c2),clamp(1.17+y*2.1,0,1)):
   y<.004?new T.Color(0xe0a2c2).lerp(new T.Color(0xffdaa9),(y+.06)/.064):
   new T.Color(0xffdaa9).lerp(new T.Color(0x49468e),clamp(y*2.4,0,1)**.56);
  colors.push(tone.r,tone.g,tone.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 lodgeSky=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false}));
 root.add(batch(base),dynamic,lodgeSky);stage.add(root);layerMap.set('skyLodge',root)
}
function boardwalk(link){
 const planks=new T.Group(),lock=new T.Group(),n=link.len;
 const dawn=link.i>=7,lamp=link.i>=5,reef=link.i===4,teal=dawn?0x27355d:lamp?0x3d2648:reef?0x514b93:0x166b76,trim=lamp?0xffc258:reef?0x9adade:0xffcb69,
       cream=reef?0xefdfed:0xffeed0,base=reef?0x64669b:0x874d3d;
 const block=(group,c,x,y,z,w,h,d)=>piece(group,new T.BoxGeometry(w,h,d),c,x,y,z);
 const bar=(...v)=>block(planks,...v);
 bar(base,(n+1)*.5,-.147,0,n,.32,3.17);
 for(let i=1;i<=n;i++){
  for(const k of [-1,1]){
   const timber=dawn?[0xffefcd,0xf6e1e5,0xf2d8d8]:lamp?[0xe39477,0xcc766b,0xebac83]:reef?[0xf6ab95,0xffcead,0xe79592]:[0xd49159,0xe8ab69,0xd99358];
   bar(timber[(i+(k+1))%3],i+k*.245,.042,0,.475,.047,3.08);
   bar(trim,i,.074,k*1.435,1,.013,.081);
   if(i%4===2)bar(cream,i-.17,.073,k*.15,.113,.016,.49).rotation.y=k*.77;
   if(i%4===0||i===1||i===n){
    const z=k*1.593;
    bar(base,i,.097,z,.192,1.564,.195);
    bar(teal,i,.743,z,.255,.37,.251);
    bar(trim,i,.91,z,.29,.109,.295);
    bar(cream,i,1.088,z,.225,.279,.219);
    piece(planks,new T.ConeGeometry(.23,.251,4),teal,i,1.337,z).rotation.y=PI*.25
   }
  }
  if(reef&&i%3===1)for(const k of [-1,1]){
   const z=k*(2.8+.4*cos(i));
   piece(planks,new T.DodecahedronGeometry(.68),0x73719b,i,-.534,z);
   for(let j=-1;j<=1;j++){
    const coral=piece(planks,new T.OctahedronGeometry(.29),j===0?0xff8b87:0xffbf9e,i+.28*j,.05,z);
    coral.scale.set(.74,1.6+.45*cos(i+j),.78);coral.rotation.z=-j*.34
   }
  }
 }
 for(const k of [-1,1]){
  bar(teal,(n+1)*.5,.648,k*1.592,n-.78,.114,.12);
  bar(trim,(n+1)*.5,.353,k*1.592,n-.78,.04,.038)
 }
 block(lock,0xa9463e,.71,.764,0,.134,.249,3.15);
 for(let i=-3;i<=3;i++)block(lock,cream,.71,.764,i*.437,.148,.257,.193);
 if(link.i===5)bellWalk(planks,lock);
 if(dawn){
  bar(0x915776,(n+1)/2,.068,0,n,.012,.189);
  bar(trim,(n+1)/2,.079,0,n,.009,.082);
  for(let i=2;i<=n;i+=3){
   bar(0x2b456c,i,-.52,0,.38,.72,3.43);
   for(const side of [-1,1]){
    const crystal=piece(planks,new T.OctahedronGeometry(.199),0x60ebeb,i,-1,side*1.48,true);
    crystal.scale.y=1.82
   }
  }
  if(link.i===7){
   bar(0x334269,-.55,-.172,0,2.24,.42,3.09);
   bar(0xffedcf,-.55,.048,0,2.24,.028,3.09)
  }else{
   bar(0x334269,n+.79,-.16,0,.61,.384,3.06);
   bar(cream,n+.79,.045,0,.61,.023,3.06)
  }
 }
 if(link.i===6){
  // Finish the three lanes under the west landing, including the corner tiles.
  bar(0x9d5264,n+2,-.11,0,3.06,.275,3.12);
  for(let j=0;j<6;j++)bar(j%2?0xebac83:0xe39477,n+.75+j*.5,.037,0,.49,.035,3.08)
 }
 const root=new T.Group(),rail=batch(lock);root.add(batch(planks),rail);stage.add(root);
 const span={root,rail};spans.set(link,span);return span
}
function makeCafeLayer(){
 const root=new T.Group(),base=new T.Group(),dynamic=new T.Group();
 cafeTick=window.makeBeachCafe3(base,{batch,dynamic});
 root.add(batch(base),dynamic);stage.add(root);layerMap.set('beachCafe',root)
}
function shoreBuild(id){
 if(id==='city'){if(!townRoot.children.length)coast();return}
 if(layerMap.has(id))return;
 if(id==='skyLodge')buildLodge();
 else if(id==='wellspring'){visitBellLayer(id);makeDeepWorld(id,chart(id))}
 else if(id==='dawnAscent'){visitBellLayer(id);createAscent()}
 else if(id==='wickHouse')lampLayer();
 else if(id==='emberdeep'){visitBellLayer(id);makeDeepWorld(id,chart(id))}
 else if(id==='moonpetalWay'){visitBellLayer(id);createPetal(buildRoad(13))}
 else if(id==='beachCafe')makeCafeLayer();
 else if(id==='trail')createPier(buildRoad(0));
 else if(id==='coralSteps')createSteps(buildRoad(1));
 else if(id==='coast'||id==='cove')createBay(id,chart(id));
 else if(id==='reef')makeMoon('reef',chart(id));
 layerMap.get(id).visible=false
}
function retireBank(id){
 const root=layerMap.get(id);if(!root)return;
 root.traverse(m=>{m.geometry?.dispose();if(m.material&&m.material!==mat&&!Array.isArray(m.material))m.material.dispose()});
 for(let i=trees.length-1;i>=0;i--)if((trees[i].id||(trees[i].route?'trail':'city'))===id)trees.splice(i,1);
 if(id==='city'){townRoot.clear();beacons=[];flames=[];loot=[];return}
 stage.remove(root);layerMap.delete(id);bayUpdates.delete(id);moonUpdates.delete(id);
 if(id==='trail')updatePier=updateProps=null;
 if(id==='coralSteps')updateSteps=null;
 if(id==='beachCafe')cafeTick=null;
 if(id==='trail'&&lastTrail?.i===0||id==='coralSteps'&&lastTrail?.i===1)lastTrail=null
}
function shoreReset(key){
 for(const s of spans.values())s.root.visible=false;
 const keep=new Set([key,...(shoreEdges[key]||[]).map(p=>p.to)]);
 if(!keep.has('skyLodge')&&layerMap.has('skyLodge')){retireBank('skyLodge');lodgeTick=lodgeSky=null}
 if(!keep.has('wickHouse')&&layerMap.has('wickHouse')){retireBank('wickHouse');lampTick=null}
 const away=!shoreEdges[key]&&['cinderCut','ember','fernway','wood','copperHeights'].includes(key);
 if(shoreEdges[key]||away)for(const id of Object.keys(shoreEdges)){
  // The large story maps are owned by the two-map cache.
  if(id==='emberdeep'||id==='moonpetalWay'||id==='wickHouse'||id==='wellspring'||id==='dawnAscent'||id==='skyLodge')continue;
  if(!keep.has(id)&&layerMap.get(id)?.children.length)retireBank(id)
 }
}
function shoreView(x,z,cutaway=false){
 const paths=shoreEdges[activeScene];
 if(!paths)return;
 coastOffsets.clear();
 for(const p of paths){
  const d=hypot(p.x-x,p.y-z),link=p.link;
  // The far coast is behind the camera or outside the service counter view.
  // Keep it out of the draw list until the player turns or nears the shore.
  const along=(x-p.x)*p.sign,forward=p.sign*sin(angle);
  const sky=link.i>=7;
  const crossing=sky&&!cutaway&&(link.i!==7||progress.origin.done);
  const near=sky?crossing&&(atLodge()?along>-4||along>-34&&forward>.31:d<29&&(along>-6||forward>.26)):link.i>=5?(atWick()?along>-5||along>-11&&forward>.46:d<28&&(along>-7||forward>.24||link.i===5&&z>=47)):d<29&&(along>-4.5||forward>.36||!onBeachCafe()&&forward>-.44&&d<18);
  let span=spans.get(link)||boardwalk(link);
  span.root.visible=sky?crossing&&d<45:link.i===5?d<56:link.i===6&&modal?.page==='arrival'?false:d<42;
  if(span.root.visible){
   span.root.position.set(p.sign>0?p.x:p.x-link.len-1,0,p.y);
   span.rail.visible=!!shoreLock(p)
  }
  if(near)shoreBuild(p.to);
  const root=layerMap.get(p.to);
  if(!root)continue;
  root.visible=near;
  if(near){
   root.position.set(p.offsetX,0,p.offsetZ);coastOffsets.set(p.to,p);
   if(link.i>=5)lampNeighbour(p);
   if(p.to==='beachCafe')cafeTick?.(reduced?0:time,{position:{x:cam.position.x-p.offsetX,y:cam.position.y,z:cam.position.z-p.offsetZ}})
  }
 }
}
function shoreLight(x){
 if(atLodge()){
  stage.background.setHex(0x7a72af);stage.fog.color.setHex(0xc8a1c2);stage.fog.density=.025;
  return
 }
 if(onAscent()||inOrigin())return;
 if(activeScene==='wickHouse'||activeScene==='emberdeep'||activeScene==='moonpetalWay'){
  if(!atWick()&&(activeScene!=='emberdeep'||player.y<47)&&(activeScene!=='moonpetalWay'||x>6))return;
  const u=activeScene==='emberdeep'?x-100:activeScene==='moonpetalWay'?x+34:x;
  const k=clamp((u+15)/48,0,1);
  stage.background.setHex(0xb55564).lerp(new T.Color(petalSky),k);
  stage.fog.color.copy(stage.background);
  if(!modal)stage.fog.density=.026;
  return
 }
 if(!shoreEdges[activeScene])return;
 // The last walk gradually becomes moonlit on the way out and warm on return.
 const link=shoreLinks[4],moon=activeScene==='reef'?x+link.dx:activeScene==='coralSteps'?x:0;
 const v=clamp((moon-link.x+3)/(link.len+7),0,1),night=v*v*(3-2*v);
 const hue=0x465991;
 if(activeScene==='reef'||activeScene==='coralSteps'){
  stage.background.setHex(skyCol).lerp(new T.Color(hue),night)
 }else if(activeScene==='coast'||activeScene==='cove'){
  const k=activeScene==='coast'?x:x+shoreLinks[1].dx;
  const a=tidal.storm()?0x9fc3e3:skyCol,b=progress.rang?skyCol:0xb9dbe4;
  stage.background.setHex(a).lerp(new T.Color(b),clamp((k-78)/10,0,1));
  if(activeScene==='cove')stage.background.lerp(new T.Color(skyCol),clamp((x-61)/11,0,1))
 }
 sea.material.uniforms.dusk.value=night;
 stage.fog.color.copy(stage.background)
}

function setWorld(){
 if(scene==='city'&&!townRoot.children.length)coast();
 const outdoor=outdoors();sea.visible=outdoor&&!atLodge()&&!atWick()&&!inFinale()&&!onAscent()&&!inOrigin()&&!onPetal()&&!inKiln()&&!onRift()&&!inDeep()&&!onTrench()&&!inStar()&&!onShoals()&&!onStrait()&&!onMarsh()&&!onFoundry()&&!atCloud()&&!atAurora()&&!atCut()&&!onFall()&&!atFern()&&!inHollow()&&!atCopper()&&!onMountain()&&!inSnow()&&!inWind()&&!inIron()&&!inFen()&&!inDusk();
 for(const entry of actors.values()){entry.obj.visible=false;entry.shadow.visible=false}
 const key=layerId();visitBellLayer(key);shoreReset(key);
 const bank=sea.material.uniforms.bank.value;
 if(following?.next===key){bank.x-=following.x;bank.z-=following.z}
 else bank.set(0,0,0);
 const carry=following?.next===key?following:null;following=null;
 if(key==='skyLodge'&&!layerMap.has(key))buildLodge();
 if(key==='wickHouse'&&!layerMap.has(key))lampLayer();
 if(key==='beachCafe'&&!layerMap.has(key))makeCafeLayer();
 if((inFinale()||inOrigin()||inKiln()||inDeep())&&!layerMap.has(key))makeDeepWorld(scene);
 if(inStar()&&!layerMap.has(key))makeStarWorld(scene);
 if(inDusk()&&!layerMap.has(key))makePortWorld(scene);
 if(inFen()&&!layerMap.has(key))makeGlassWorld(scene);
 if(inIron()&&!layerMap.has(key))makeIronWorld(scene);
 if(inWind()&&!layerMap.has(key))makeSkyWorld(scene);
 if(inSnow()&&!layerMap.has(key))makePolarWorld(scene);
 if(onMountain()&&!layerMap.has(key))makeStormWorld(scene);
 if(inHollow()&&!layerMap.has(key))makeHollow(scene);
 if((onFall()||fallRoom(scene))&&!layerMap.has(key))makeFall(scene);
 if(onAscent()&&!layerMap.has(key))createAscent();
 if(onPetal()&&!layerMap.has(key))world.departing?createPaperFerry():createPetal();
 if(onRift()&&!layerMap.has(key))createRift();
 if(onTrench()&&!layerMap.has(key))createTrench();
 if(onShoals()&&!layerMap.has(key))createShoals();
 if(onStrait()&&!layerMap.has(key))createStrait();
 if(onMarsh()&&!layerMap.has(key))createMarsh();
 if(onFoundry()&&!layerMap.has(key))createFoundry();
 if(atCloud()&&!layerMap.has(key))createCloud();
 if(atAurora()&&!layerMap.has(key))createAurora();
 if(atCopper()&&!layerMap.has(key))createCopper();
 if(atFern()&&!layerMap.has(key))createFern();
 if(atCut()&&!layerMap.has(key))createCut();
 if(atSteps()&&!layerMap.has(key))createSteps();
 if(atPier()&&!layerMap.has(scene))createPier();
 if((moonRoom(scene)||scene==='reef')&&!layerMap.has(scene))makeMoon(scene);
 if(onBay()&&!layerMap.has(scene))createBay(scene);
 if(!layerMap.has(key)){
  const model=new T.Group();window.makeRoom3D(scene,model,{});const result=batch(model);stage.add(result);layerMap.set(scene,result);
  if(inBayRoom()&&window.makeRoomMotion3D){
    const liveProps=new T.Group();result.add(liveProps);
    motionRooms.set(scene,window.makeRoomMotion3D(scene,liveProps))
  }
 }
 for(const [id,o] of layerMap){o.visible=id===key;if(o.visible&&(shoreEdges[key]||inOrigin(key)||inFinale(key))){o.position.set(0,0,0);o.rotation.y=0}}
 if(carry){
  activeScene=key;lastPlace=scene;focusX+=carry.x;focusZ+=carry.z;settle=false;return
 }
 activeScene=key;settle=true;
 sea.material.uniforms.dusk.value=scene==='reef'?1:0;
 if(inFinale()){
   aim=angle=dirsR[player.dir]===undefined?0:-dirsR[player.dir];tilt=pitch=scene==='skyvault'?.12:.322;stage.background=new T.Color(vaultSky())
 }else if(inOrigin()){
   const eastWalk=scene==='wellspring'&&player.x>=54&&abs(player.y-32)<=4&&progress.origin.done;
   aim=angle=eastWalk&&player.dir==='right'?1.49:eastWalk&&player.dir==='left'?-1.49:player.dir==='down'?PI:0;tilt=pitch=.32;
   stage.background=new T.Color(springSky())
 }else if(inKiln()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=.304;
   stage.background=new T.Color(kilnSky())
 }else if(inDeep()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=scene==='oldtown'?.326:.292;
   stage.background=new T.Color(abyssSky())
 }else if(inStar()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=scene==='starfall'?.276:scene==='orrery'?.22:.355;
   stage.background=new T.Color(isleSky())
 }else if(inDusk()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=scene==='dusk'?.282:scene==='clockworks'?.366:scene==='beacon'?.31:.324;
   stage.background=new T.Color(portSky())
 }else if(inFen()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=scene==='fen'?.294:scene==='ruins'?.356:.302;
   stage.background=new T.Color(glassSky())
 }else if(inIron()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=scene==='iron'?.27:scene==='tunnels'?.378:.333;
   stage.background=new T.Color(ironSky())
 }else if(inWind()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=scene==='eye'?.335:scene==='reach'?.298:.366;
   stage.background=new T.Color(highSky())
 }else if(inSnow()){
   aim=angle=player.dir==='down'?PI:0;tilt=pitch=scene==='glacier'?.455:scene==='icevault'?.353:.388;
   stage.background=new T.Color(snowSky())
 }else if(onMountain()){
   aim=angle=0;tilt=pitch=scene==='spire'?.512:scene==='grid'?.545:.475;
   stage.background=new T.Color(stormSky())
 }else if(inHollow()){
   aim=angle=0;tilt=pitch=scene==='wood'?.5:scene==='canopy'?.57:.505;
   stage.background=new T.Color(hollowSky())
 }else if(onFall()||fallRoom(scene)){
   const station=scene==='ember'&&player.x<12&&player.y>=22;
   aim=angle=station?.87:0;tilt=pitch=station?.465:fallRoom(scene)?.73:.557;
   stage.background=new T.Color(fallRoom(scene)?0x231931:fallSky())
 }else if(scene==='reef'){
   const landing=player.x<11&&player.y>=40;
   aim=angle=landing?.84:0;tilt=pitch=landing?.407:.565;
   stage.background=new T.Color(0x465991)
 }else if(moonRoom(scene)){
   aim=angle=0;tilt=pitch=scene==='shrine'?.55:scene==='moonCave'?.77:.73;
   stage.background=new T.Color(0x111835)
 }else if(atLodge()){
   aim=angle=player.dir==='left'?-1.48:player.dir==='right'?1.48:player.dir==='down'?PI:0;
   tilt=pitch=.46;stage.background=new T.Color(0x7a72af)
 }else if(atWick()||onBeachCafe()){
   aim=angle=0;tilt=pitch=.46;stage.background=new T.Color(skyCol)
 }else if(onBay()){
   const back=scene==='coast'&&(lastPlace==='cove'||player.dir==='left');
   const fromRoom=typeof tidalRooms!=='undefined'&&(tidalRooms.includes(lastPlace)||brineRooms.includes(lastPlace));
   aim=angle=fromRoom?0:back?-1.18:scene==='cove'?1.27:1.115;
   tilt=pitch=fromRoom?.627:.481;
   stage.background=new T.Color(skyCol)
 }else if(onAscent()){
   aim=angle=player.dir==='left'?-1.47:player.dir==='up'?0:player.dir==='down'?PI:1.47;
   tilt=pitch=.318;stage.background=new T.Color(window.ascentSky(player.x))
 }else if(onPetal()){
   aim=angle=player.dir==='left'?-1.41:player.dir==='up'?0:player.dir==='down'?PI:1.41;
   tilt=pitch=.285;stage.background=new T.Color(petalSky)
 }else if(onRift()){
   aim=angle=player.dir==='left'?-1.41:player.dir==='up'?0:player.dir==='down'?PI:1.41;
   tilt=pitch=.321;stage.background=new T.Color(riftSky)
 }else if(onTrench()){
   aim=angle=player.dir==='left'?-1.41:player.dir==='up'?0:player.dir==='down'?PI:1.41;
   tilt=pitch=.316;stage.background=new T.Color(0x134877)
 }else if(onShoals()){
   aim=angle=player.dir==='left'?-1.41:player.dir==='up'?0:player.dir==='down'?PI:1.41;
   tilt=pitch=.309;stage.background=new T.Color(0x544b92)
 }else if(onStrait()){
   aim=angle=player.dir==='left'?-1.41:player.dir==='up'?0:player.dir==='down'?PI:1.41;
   tilt=pitch=.308;stage.background=new T.Color(0x967598)
 }else if(onMarsh()){
   aim=angle=player.dir==='left'?-1.41:player.dir==='up'?0:player.dir==='down'?PI:1.41;
   tilt=pitch=.315;stage.background=new T.Color(0x595696)
 }else if(onFoundry()){
   aim=angle=player.dir==='left'?-1.41:player.dir==='up'?0:player.dir==='down'?PI:1.41;
   tilt=pitch=.344;stage.background=new T.Color(0xf6ac83)
 }else if(atCloud()){
   aim=angle=player.dir==='left'?-1.43:player.dir==='up'?0:player.dir==='down'?PI:1.37;
   tilt=pitch=.37;stage.background=new T.Color(0x9fdcf9)
 }else if(atAurora()){
   aim=angle=player.dir==='left'?-1.34:player.dir==='up'?0:player.dir==='down'?PI:1.39;
   tilt=pitch=.382;stage.background=new T.Color(0x7193c4)
 }else if(atCopper()){
   aim=angle=player.dir==='left'?-1.36:player.dir==='up'?0:player.dir==='down'?PI:1.39;
   tilt=pitch=.456;stage.background=new T.Color(0xb9e7fa)
 }else if(atFern()){
   aim=angle=player.dir==='left'?-1.23:player.dir==='up'?0:1.14;
   tilt=pitch=.45;stage.background=new T.Color(0xb9e5d1)
 }else if(atCut()){
   aim=angle=player.dir==='left'?-1.32:1.31;tilt=pitch=.505;
   stage.background=new T.Color(0xffb379)
 }else if(atSteps()){
   aim=angle=player.dir==='left'?-1.38:1.39;tilt=pitch=.47;stage.background=new T.Color(skyCol)
 }else if(atPier()){
   aim=angle=progress.roads.back?-1.405:PI*.5-.19;tilt=pitch=.475;stage.background=new T.Color(skyCol)
 }else if(outdoor){aim=angle=lastPlace?0:-.46;tilt=pitch=lastPlace?.58:.465;stage.background=new T.Color(skyCol)}
 else{aim=angle=0;tilt=pitch=.73;stage.background=new T.Color(0x17324a)}
 lastPlace=scene;stopGesture()
}
function appearance(){return people3.normalize({...chartHost.appearance(),name:chartHost.details()?.name||'Seeker'})}
function init(){
 try{
  if(!T||!people3)throw Error('Missing 3D module');
  try{r=new T.WebGLRenderer({canvas:display,antialias:true,alpha:false,powerPreference:'default'})}catch{r=window.Cpu3(display)}
  stage=new T.Scene();cam=new T.PerspectiveCamera(52,1,.14,105);stage.fog=new T.FogExp2(skyCol,.0227);
  stage.add(new T.HemisphereLight(0xfffdfe,0xffe2d1,1.72));
  const sun=new T.DirectionalLight(0xfff3d7,1.94);sun.position.set(-32,54,29);stage.add(sun);
  mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  plane=new T.Plane(new T.Vector3(0,1,0),0);ray=new T.Raycaster();focus=new T.Vector3();
  townRoot=new T.Group();stage.add(townRoot);layerMap.set('city',townRoot);
  disc=new T.CircleGeometry(1,14);dark=new T.MeshBasicMaterial({color:0x253046,transparent:true,opacity:.22,depthWrite:false});
  halo=piece(stage,new T.TorusGeometry(.565,.043,5,28),0xffd348,0,.11,0,true);halo.rotation.x=-PI/2;
  const diving=modal?.type==='trenchDive';
  if(scene==='city'&&!diving&&!inFinale()&&!onAscent()&&!inOrigin()&&!onPetal()&&!inKiln()&&!onRift()&&!onTrench()&&!inDeep())coast();
  makeSea();localLook=appearance();live=true;
  if(!diving)setWorld();
  if(desktop())screenEl.focus({preventScroll:true});
  display.addEventListener('webglcontextlost',e=>{e.preventDefault();live=false;display.style.visibility='hidden';stopGesture();toast('3D paused. Using the city map.')});
  display.addEventListener('webglcontextrestored',()=>{live=true;prevW=0;settle=true;display.style.visibility='visible'});
 }catch(e){console.error('City view',e);live=false;display.style.visibility='hidden';toast('3D unavailable. Using the city map.')}
 window.addEventListener('blur',stopGesture);
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&!chartHost.paused&&!step&&!modal)remember(true)});
}
const pals=window.GenPartners;
let currentBuddy='',buddyHit=null,callTime=-10;
function activeLead(){
 if(!progress.stage)return null;
 const name=towns.lead();
 // A new species can arrive before its 3D model is released.
 return name&&pals.supports(name)?{name,radiant:towns.leadRadiant()}:null
}
function companions(){
 if(wardrobe)return;
 if(modal)closePanel();
 pause();stopGesture();wardrobe=true;
 function done(selected){
  wardrobe=false;
  if(selected!==undefined){
   resetFollowers();if(step&&guideTile)step.guideTo={...follower};
   callTime=time;
   toast(selected?'Walking with '+(selected.radiant?'Radiant ':'')+selected.name:'Following your story team')
  }
  screenEl.focus({preventScroll:true});draw()
 }
 try{pals.open(activeLead(),done)}catch(e){
  console.error(e);document.querySelector('dialog.compass')?.remove();done();toast('Companion view unavailable')
 }
}
function callBuddy(){
 const chosen=pals.choice||activeLead();
 if(!chosen||time-callTime<.65)return;
 callTime=time;
 pals.cry(chosen.name,chosen.radiant);
 toast((chosen.radiant?'Radiant ':'')+chosen.name+' · '+(pals.choice?'Walking companion':'Team lead'),1250)
}
function partner(name,rad){return pals.make(name,rad)}
function put(id,maker,x,z,dir,v,ph,size=1){
 let a=actors.get(id);
 if(!a){
   const obj=maker(),shadow=new T.Mesh(disc,dark);
   shadow.rotation.x=-PI/2;shadow.scale.set(.405*size,.31*size,1);obj.scale.multiplyScalar(size);stage.add(obj,shadow);a={obj,shadow,first:true};actors.set(id,a)
 }
 const obj=a.obj;
 const turn=typeof dir==='number'?dir:(dirsR[dir]??PI);
 obj.rotation.y+=diff(obj.rotation.y,turn)*(a.first||reduced?1:.32);a.first=false;
 obj.visible=a.shadow.visible=true;
 a.shadow.position.set(x,.116,z);obj.position.set(x,.078,z);
 const pulse=(time-callTime)/.72;
 const call=id===currentBuddy&&pulse>=0&&pulse<1&&!reduced?sin(PI*pulse):0;
 obj.userData.animate?.(reduced?0:time,v,ph,call);
 return obj
}
function hitScene(){
 const dt=step?min(1,step.f):0;
 const interpolate=(a,b)=>[mix(a.x,b.x,dt),mix(a.y,b.y,dt)];
 const [x,z]=interpolate(player,step?.to||player);
 const outside=outdoors(),t=reduced?0:time;
 const film=!reduced&&scene==='cove'&&modal?.type==='brineFilm'?max(0,(now-modal.started)*.001):-1;
 const burst=!reduced&&atSteps()&&modal?.type==='stepsClear'?max(0,(now-modal.started)*.001):-1;
 const smooth=f=>{f=clamp(f,0,1);return f*f*(3-2*f)};
 const finalShot=inFinale()&&modal?{...modal,kind:modal.type,
   age:reduced?8:max(0,(now-(modal.started??now))*.001),moveAge:reduced||!modal.moved?8:max(0,(now-modal.moved)*.001)}:null;
 const fc=finalShot?.kind,atVault=scene==='skyvault',unlock=fc==='openingFilm',arrival16=fc==='citadelArrival',flying16=fc==='citadelGlide';
 const finalTalk=fc==='dialogue'&&scene==='awakening'?finaleBeings().find(a=>a.skin===modal.who&&distance(player,a)<=1):null;
 const keeper16=atVault&&(fc==='dialogue'||fc==='finaleChoice'||fc==='knockCard'&&finalShot.page==='stone');
 const entryTime=arrival16?smooth(finalShot.age/4.45):0;
 let vaultShot=finalTalk?[finalTalk.x,finalTalk.y,1.13,.184,.113,5.08]:
  keeper16?[13,8.6,3.46,.031,.105,12.4]:unlock?[36,18.7,4.87,.025,.09,16.6-4.1*smooth(finalShot.age/3.85)]:
  arrival16?[36,24,4.81,-.35+.43*entryTime,.33-.105*entryTime,29-6*entryTime]:
  fc==='starLock'?sealViews[finalShot.id]:
  fc==='knockCard'&&!finalShot.replay&&['puzzle','memory'].includes(finalShot.page)?echoViews[finalShot.o.n]:null;
 if(flying16){
  const {x:from,z:start,target}=finalShot,k=clamp(finalShot.age/2.45,0,1),u=smooth(k);
  const dx=target.x-from,dz=target.y-start;
  const ride=finalShot.ride={x:from+dx*u,z:start+dz*u,y:.18+sin(k*PI)*min(12,5.85+hypot(dx,dz)*.066),yaw:atan2(dx,-dz),k};
  vaultShot=[ride.x,ride.z,ride.y+1.19,ride.yaw-.82,.316,8.85]
 }
 if(finalShot)finalShot.shot=!!vaultShot;
 const atPool=scene==='sourcehall'&&modal?.type==='dialogue'&&modal.pool;
 const springFilm=inOrigin()&&modal&&!modal.replay?{...modal,kind:atPool?'threeKnocks':modal.type,
   age:reduced?6:max(0,(now-(modal.started??now))*.001),
   moveAge:reduced||atPool?6:max(0,(now-(modal.type==='threeKnocks'?modal.last:modal.moved??-6000))*.001)}:null;
 const sType=springFilm?.kind,byLanding=sType==='springRide',vision=sType==='threeKnocks'||sType==='awakenGate';
 const springTalk=sType==='dialogue'?originBeings().find(a=>a.skin===modal.who&&distance(player,a)<=1):null;
 let springShot=springTalk?[springTalk.x,springTalk.y,1.21,.174,.095,5.12]:
  sType==='threeKnocks'?[113,10,1.8,.055,.101,9.1]:sType==='awakenGate'?[213,10,3.35,-.053,.053,10.55]:
  sType==='dialogue'&&scene==='sourcehall'?[13,9.8,2.6,.125,.155,9.75]:
  sType==='letterCard'&&springFilm.halt?[springFilm.halt.x,springFilm.halt.y-1.58,2,.145,.179,7.73]:
  sType==='letterCard'?letterViews[springFilm.n]:null;
 if(sType==='moonBridge'){
  const k=smooth(springFilm.age/4);
  springShot=[34,24-7*k,3.5,.15-.3*k,.395,20-4*k]
 }else if(sType==='dialogue'&&!springTalk&&scene==='wellspring'){
  const spot=originSites().find(a=>a.kind.endsWith('Mirror')&&distance(player,a)<=1);
  if(spot)springShot=[spot.x,spot.y-2.66,2.84,.091,.138,10.56]
 }else if(byLanding){
  const {target,x,z}=springFilm,dx=target.x-x,dz=target.y-z,k=clamp(springFilm.age/2.15,0,1),f=smooth(k);
  const ride=springFilm.ride={x:x+dx*f,z:z+dz*f,y:.104+sin(k*PI)*min(16,7.1+hypot(dx,dz)*.19),yaw:atan2(dx,-dz),k};
  springShot=[ride.x,ride.z,ride.y+1.03,ride.yaw-.61,.342,7.7]
 }
 if(springFilm)springFilm.shot=!!springShot;
 const kilnFilm3=inKiln()&&modal&&!modal.replay?{...modal,kind:modal.type==='kilnArrival'?'riftLift':modal.type,
   age:reduced?6:max(0,(now-(modal.started??now))*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const kType=kilnFilm3?.kind,byBell=kType==='bellRide14',descending=kType==='riftLift';
 const kilnTalk=kType==='dialogue'?kilnBeings().find(a=>a.skin===modal.who&&distance(player,a)<=1):kType==='bellCard'&&kilnFilm3.page==='duel'?kilnFilm3.rival:null;
 const kKey=kType==='bellCard'?kilnFilm3.place?.kind||['glassBench','cableBench','tuningFork','testHammer','hullPrint','echoForge'][kilnFilm3.n]:
   kType==='quench'?kilnFilm3.side+'Tank':kType==='kilnEcho'?'casting':kType==='bellWake'?'firstBell':
   descending?'riftLift':kType==='dialogue'?kilnSites().find(a=>kilnShots[a.kind]&&distance(player,a)<=1)?.kind:'';
 let kilnShot=kilnTalk?[kilnTalk.x,kilnTalk.y,1.21,.174,.095,5.12]:kilnShots[kKey==='bastion'&&progress.kiln.won?'casting':kKey];
 if(byBell){
  const {target,x,z}=kilnFilm3,dx=target.x-x,dz=target.y-z,k=clamp(kilnFilm3.age/1.95,0,1),f=smooth(k);
  const ride=kilnFilm3.ride={x:x+dx*f,z:z+dz*f,y:.104+sin(k*PI)*min(14,6.7+hypot(dx,dz)*.158),yaw:atan2(dx,-dz),k};
  kilnShot=[ride.x,ride.z,ride.y+1.03,ride.yaw-.66,.312,7.6]
 }
 if(kilnFilm3)kilnFilm3.shot=!!kilnShot;
 const quietFilm=inDeep()&&modal&&!modal.replay?{...modal,kind:modal.type,age:reduced?6:max(0,(now-(modal.started??now))*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const qk=quietFilm?.kind,arriving=qk==='deepArrival',byGlass=qk==='glassRide',clockFilm=qk==='timeJump'||qk==='clockArrival';
 const deepTalk=qk==='dialogue'?deepBeings().find(a=>a.skin===modal.who&&distance(player,a)<=1):qk==='quietCard'&&quietFilm.page==='duel'?quietFilm.rival:null;
 const qKey=qk==='quietCard'?quietFilm.place?.kind||['launchSlip','gridCabin','aidDesk','lastFerry','tapeWest','tapeEast','oldBeacon','oldArena'][quietFilm.n]:
   qk==='pump'||qk==='pumped'?quietFilm.side+'Pump':qk==='resonance'?'abyss':
   qk==='dialogue'?deepSites().find(a=>quietShots[a.kind]&&distance(player,a)<=1)?.kind:'';
 let quietShot=deepTalk?[deepTalk.x,deepTalk.y,1.21,.165,.096,5.38]:quietShots[qKey];
 if(byGlass){
  const {target,x,z}=quietFilm,dx=target.x-x,dz=target.y-z,k=clamp(quietFilm.age/2.15,0,1),f=k*k*(3-2*k);
  const ride=quietFilm.ride={x:x+dx*f,z:z+dz*f,y:.102+sin(k*PI)*min(13,5.7+hypot(dx,dz)*.14),yaw:atan2(dx,-dz),k};
  quietShot=[ride.x,ride.z,ride.y+.84,ride.yaw-.49,.338,7.6]
 }
 if(arriving){
  const k=smooth(quietFilm.age/5.1);
  quietShot=[mix(82,67,k),mix(40,43.3,k),mix(10.44,1.12,k),mix(.59,0,k),mix(.16,.286,k),mix(21.6,10,k)]
 }
 if(clockFilm){
  const a=quietShots[scene==='undersea'?'timeBell':'goBack'],end=[player.x,player.y,1.08,0,scene==='oldtown'?.326:.292,10];
  if(qk==='timeJump'){
   const k=smooth(quietFilm.age/1.82);
   quietShot=[a[0],a[1],a[2]+k*1.29,a[3]-.69*k,a[4]-.079*k,a[5]*(1-.56*k)]
  }else quietShot=a.map((v,i)=>mix(v,end[i],smooth(quietFilm.age/1.77)))
 }
 if(quietFilm)quietFilm.shot=!!quietShot;
 const isleFilm=inStar()&&modal&&!modal.replay?{...modal,kind:modal.type,age:reduced?6:max(0,(now-(modal.started??now))*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const dawn=isleFilm?.kind==='dawnArrival',gliding=isleFilm?.kind==='starGlide',ip=isleFilm?.kind==='islesCard'?isleFilm.page:'';
 const isleTalk=isleFilm?.kind==='dialogue'&&scene==='starfall'&&starPeople.find(a=>a.skin===modal.who&&distance(player,a)<=1);
 const siteKey=ip==='letter'?'postBench':ip==='entry'?['postBench','skyKite','tideLens','skyPlate','skyProjector'][isleFilm.n]:ip==='guardian'?'lens':ip==='rest'?isleFilm.place.kind:ip==='view'?'dawnLook':'';
 let islandShot=isleTalk?[isleTalk.x,isleTalk.y,1.21,.187,.088,5.37]:isleShots[siteKey];
 if(gliding){
  const {target,x,z}=isleFilm,dx=target.x-x,dz=target.y-z,k=clamp(isleFilm.age/2.3,0,1),f=k*k*(3-2*k);
  const ride=isleFilm.ride={x:x+dx*f,z:z+dz*f,y:.102+sin(k*PI)*min(17,6.7+hypot(dx,dz)*.16),yaw:atan2(dx,-dz),k};
  islandShot=[ride.x,ride.z,ride.y+.84,ride.yaw-.54,.342,7.68]
 }
 if(dawn){
  const k=clamp(isleFilm.age/5.4,0,1),v=k*k*(3-2*k);
  islandShot=[67+6.2*(1-v),mix(18,43.6,v),mix(4.4,1.03,v),-.49*(1-v),mix(.42,.214,v),mix(32,10.8,v)]
 }
 if(isleFilm)isleFilm.shot=!!islandShot;
 const portFilm=inDusk()&&modal&&!modal.replay?{...modal,kind:modal.type,age:reduced?6:max(0,(now-(modal.started??now))*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const portType=portFilm?.kind,portPage=portType==='portCard'?portFilm.page:null,byFloat=portType==='portHop';
 const portTalk=portType==='dialogue'&&scene==='dusk'&&portFolk.find(a=>a.skin===modal.who&&distance(player,a)<=1);
 const portClock=portType==='dialogue'&&scene==='dusk'&&hypot(player.x-52,player.y-17)<=1.1;
 const docking=portType==='homecoming';
 if(docking)portFilm.k=clamp(portFilm.age/5.6,0,1);
 if(byFloat){
  const {target,x,z}=portFilm,k=clamp(portFilm.age/2.1,0,1),u=k*k*(3-2*k),dx=target.x-x,dz=target.y-z;
  portFilm.flight={x:x+dx*u,z:z+dz*u,y:.09+sin(PI*k)*min(13.2,6+.14*hypot(dx,dz)),yaw:atan2(dx,-dz),k}
 }
 const portViews=[[14,15,2.86,-.13,.17,10.95],[120,16,3.21,.08,.175,12.4],[7.77,17.55,3.31,-.09,.14,11.87],[38.23,17.55,3.31,.09,.14,11.87],[14.62,17.29,1.44,-.064,.098,4.12],[39,17.18,1.41,.101,.155,4.65]];
 const portShot=byFloat?[portFilm.flight.x,portFilm.flight.z,portFilm.flight.y+1,portFilm.flight.yaw-.56,.384,7.32]:
  docking?(portFilm.k<.3?[52,14.42,6.5,.08,.025,7.48]:portFilm.k<.6?[68,10.29,8.78,-.33,.03,13.2]:[84,14.1,3.86,-.24,.171,18]):
  portTalk?[portTalk.x,portTalk.y,1.18,.08,.095,6.4]:portClock?[52,14.42,4.18,.148,.144,14.1]:
  portPage==='guardian'?[12,8.96,3.14,.48,.164,11.91]:portPage==='rest'?[111,34.5,1.97,.16,.196,8.3]:
  portPage==='board'?[84,14.1,3.51,-.082,.178,16.9]:portPage&&portViews[portFilm.n];
 if(portFilm)portFilm.shot=!!portShot;
 const fenFilm=inFen()&&modal&&!modal.replay?{...modal,kind:modal.type,age:reduced?6:max(0,(now-(modal.started??now))*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const terraTalk=fenFilm?.kind==='dialogue'&&scene==='fen'&&modal.who==='terra'&&hypot(player.x-24,player.y-27)<=1.2;
 const fenType=fenFilm?.kind,fenPage=fenType==='heartCard'?fenFilm.page:null;
 const byLily=fenType==='lilyRide';
 if(byLily){
  const {target,x,z}=fenFilm,k=clamp(fenFilm.age/2.25,0,1),u=k*k*(3-2*k),dx=target.x-x,dz=target.y-z;
  fenFilm.flight={x:x+dx*u,z:z+dz*u,y:.09+sin(PI*k)*min(12,6+.132*hypot(dx,dz)),yaw:atan2(dx,-dz),k}
 }
 const fenViews=[[62,12.5,3.2,.01,.096,11.65],[77,42.9,2.47,.046,.155,9.94],[21,62,2.13,.05,.187,9.16],
  [68,9.6,2.92,0,.147,10.1],[59,38,3.01,0,.132,10.76],[26,55.5,1.65,.06,.401,9.4],
  [49,8.94,2.92,.054,.115,10.92],[34,37.78,2.67,0,.109,11.34]];
 const fenShot=byLily?[fenFilm.flight.x,fenFilm.flight.z,fenFilm.flight.y+1,fenFilm.flight.yaw-.54,.396,7.2]:
   terraTalk?[24,27,1.18,.09,.128,6.4]:fenType==='capSong'?[fenFilm.east?40:8,12.21,3,.034,.13,11.09]:
   fenType==='springWon'?[[7,13.52,2.82,-.1,.175,11.35],[31,13.52,2.82,.1,.175,11.35],[18.25,14.99,3.23,.059,.251,13.01]][fenFilm.id]:
   fenType==='seed'?[11,8.12,2.12,0,.064,4.34]:fenPage==='guardian'?[11,4.65,3.47,-.13,.131,13.51]:
   fenPage==='rest'?({fen:[53,39,2.15,-.049,.17,8.61],ruins:[43,32.9,2.09,.061,.147,8.4],sanctum:[33,28,2.15,0,.12,8.73]})[scene]:
   fenPage&&fenViews[fenFilm.n];
 if(fenFilm)fenFilm.shot=!!fenShot;
 const ironFilm=inIron()&&modal&&!modal.replay?{kind:modal.type,page:modal.page,id:modal.id,n:modal.n,east:modal.east,age:reduced?7:max(0,(now-(modal.started??now))*.001)}:null;
 if(ironFilm?.kind==='dialogue'&&scene==='foundry'&&modal.who==='iona'){
  ironFilm.kind='coach';ironFilm.age=5
 }
 const stationTalk=ironFilm?.kind==='dialogue'&&scene==='iron'&&modal.who==='sora'&&hypot(player.x-23,player.y-26)<=1.1;
 const ironType=ironFilm?.kind;
 const ironView=ironType==='ironCard'?ironFilm.page:null;
 const archonView=[11,6.6,3.3,.04,.09,12.7];
 const ironShot=stationTalk?[23,26,1.01,-.18,.117,4.6]:ironView==='entry'?[[66,16.28,3.71,0,.065,12.3],[57,12.56,3.1,.03,.126,11.9],[27,46.4,2.58,-.04,.141,10.2],archonView][ironFilm.n]:
  ironView==='guardian'?archonView:ironView==='spring'?[29,53.24,2.44,0,.18,9.55]:
  ironType==='wheel'?[ironFilm.east?38:8,12.97,3.78,0,.08,12.5]:
  ironType==='lineWon'?(ironFilm.id===2?[19,11,2.1,.02,.28,14.3]:[ironFilm.id?31:7,14.41,2.4,.03,.161,10.4]):
  ironType==='brassKey'?[11,8.6,2.1,0,.04,4.4]:
  ironType==='coach'?[11,8.1,1.67,0,.03,5.8]:null;
 if(ironFilm)ironFilm.shot=!!ironShot;
 const ascentFilm3=onAscent()&&['dawnCard','ascentGlide'].includes(modal?.type)&&!modal.replay?{
   ...modal,kind:modal.type,age:reduced?6:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const bySkiff15=ascentFilm3?.kind==='ascentGlide',ap=ascentFilm3?.page,seeCitadel=ap==='gate',firstKnocks=ap==='arrival',vista15=firstKnocks||seeCitadel;
 let ascentShot=firstKnocks?[-100,0,2.95,.012,.077,10.9]:seeCitadel?[420,0,3.22,.016,.103,14.6]:
   ap==='halt'?[ascentFilm3.halt.x,ascentFilm3.halt.y-1.87,1.89,.16,.156,7.51]:ascentViews[ascentFilm3?.n];
 if(bySkiff15){
  const {x:from,z:start,target}=ascentFilm3;
  const k=clamp(ascentFilm3.age/2.7,0,1),u=smooth(k),dx=target.x-from,dz=target.y-start;
  const ride=ascentFilm3.ride={x:from+dx*u,z:start+dz*u,y:.24+sin(k*PI)*min(14,7.2+hypot(dx,dz)*.084),yaw:atan2(dx,-dz),k};
  ascentShot=[ride.x,ride.z,ride.y+1.23,ride.yaw-.86,.31,8.4]
 }
 if(ascentFilm3)ascentFilm3.shot=!!ascentShot;
 const petalFilm=onPetal()&&modal?.type==='moonWay'?{page:'gate',home:sentHome(),age:reduced?6:max(0,(now-modal.started)*.001)}:
   onPetal()&&['petalCard','petalRide'].includes(modal?.type)&&!modal.replay?{
   ...modal,kind:modal.type,age:reduced?6:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const byPetal=petalFilm?.kind==='petalRide',pp=petalFilm?.page,seeSpring=pp==='gate',firstFlower=pp==='arrival',tinyFlag=pp==='secret';
 let petalShot=firstFlower?[0,57,1.81,-1.54,.155,9.75]:seeSpring?[261,62,2.41,1.555,.145,13]:tinyFlag?[258,62,1.01,1.013,.204,6.35]:
   pp==='halt'?[petalFilm.halt.x,petalFilm.halt.y-2,1.82,.167,.173,7.33]:petalViews[petalFilm?.n];
 if(byPetal){
  const {x:from,z:start,target}=petalFilm;
  const k=clamp(petalFilm.age/2.7,0,1),u=smooth(k),dx=target.x-from,dz=target.y-start;
  const ride=petalFilm.ride={x:from+dx*u,z:start+dz*u,y:.24+sin(k*PI)*min(11,6.7+hypot(dx,dz)*.081),yaw:atan2(dx,-dz),k};
  petalShot=[ride.x,ride.z,ride.y+1.46,ride.yaw-1.08,.295,7.2]
 }
 if(petalFilm)petalFilm.shot=!!petalShot;
 const riftFilm=onRift()&&['riftCard','railRide13'].includes(modal?.type)&&!modal.replay?{
   ...modal,kind:modal.type,age:reduced?6:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const byRail13=riftFilm?.kind==='railRide13',rp=riftFilm?.page,seeLift=rp==='gate',firstCar=rp==='arrival';
 let riftShot=firstCar?[0,55,2.41,-1.469,.157,9.74]:seeLift?[253,59,7.4,1.534,.143,29.7]:
   rp==='halt'?[riftFilm.halt.x,riftFilm.halt.y-2,1.84,.14,.145,7.36]:riftViews[riftFilm?.n];
 if(byRail13){
  const {x:from,z:start,target}=riftFilm;
  const k=clamp(riftFilm.age/2.7,0,1),u=smooth(k),dx=target.x-from,dz=target.y-start;
  const ride=riftFilm.ride={x:from+dx*u,z:start+dz*u,y:.12+sin(k*PI)*min(10,5.3+hypot(dx,dz)*.092),yaw:atan2(dx,-dz),k};
  riftShot=[ride.x,ride.z,ride.y+1.71,ride.yaw-1.12,.217,7.9]
 }
 if(riftFilm)riftFilm.shot=!!riftShot;
 const trenchFilm=onTrench()&&['trenchCard','tubeRide'].includes(modal?.type)&&!modal.replay?{
    ...modal,kind:modal.type,age:reduced?6:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const byTube=trenchFilm?.kind==='tubeRide';
 if(byTube){
  const {x:from,z:start,target}=trenchFilm;
  const k=clamp(trenchFilm.age/2.3,0,1),u=k*k*(3-2*k),dx=target.x-from,dz=target.y-start;
  trenchFilm.ride={x:from+dx*u,z:start+dz*u,y:.14+sin(k*PI)*min(15,6.2+hypot(dx,dz)*.142),yaw:atan2(dx,-dz),k}
 }
 const trenchIndex=trenchFilm?.n,trPage=trenchFilm?.page;
 const trenchViews=[[10,21,2.1,.09,.146,8.33],[34,83,2.12,-.075,.18,8.42],[58,21,2.72,.135,.157,10.16],[82,83,2.61,.09,.17,9.56],[106,21,2.71,-.12,.134,10.3],[130,83,2.23,.04,.145,8.79],[154,21,2.69,-.09,.137,10.27],[178,83,3.17,.123,.13,11.15],[202,21,3.06,.14,.119,11.3]];
 const seeCity=trPage==='gate'||trPage==='secret';
 const trenchShot=byTube?[trenchFilm.ride.x,trenchFilm.ride.z,trenchFilm.ride.y+.89,trenchFilm.ride.yaw-.678,.352,7.76]:
  trPage==='arrival'?[-2,55,2.38,-1.66,.091,10.39]:trPage==='dock'?[trenchFilm.dock.x,trenchFilm.dock.y-2,1.92,-.16,.121,7.55]:
  seeCity?[242,55,9.61,1.571,.093,32]:trenchViews[trenchIndex];
 if(trenchFilm)trenchFilm.shot=!!trenchShot;
 const shoalFilm=onShoals()&&['shoalCard','starPath'].includes(modal?.type)&&!modal.replay?{
    ...modal,kind:modal.type,age:reduced?6:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?6:max(0,(now-modal.moved)*.001)}:null;
 const byStar=shoalFilm?.kind==='starPath';
 if(byStar){
  const {x:from,z:start,target}=shoalFilm;
  const k=clamp(shoalFilm.age/2.5,0,1),u=k*k*(3-2*k),dx=target.x-from,dz=target.y-start;
  shoalFilm.ride={x:from+dx*u,z:start+dz*u,y:.14+sin(k*PI)*min(15,6.2+hypot(dx,dz)*.142),yaw:atan2(dx,-dz),k}
 }
 const shoalIndex=shoalFilm?.n,shPage=shoalFilm?.page;
 const shoalViews=[[9,20,2.03,-.092,.315,8.39],[30,85,3.15,-.12,.149,11.31],[52,21.5,1.93,.068,.296,8.76],[74,80.5,2.3,-.095,.157,8.58],[96,15,2.25,.042,.466,9.31],[118,83.5,3.73,-.067,.153,13.29],[140,20.5,3.35,.12,.103,11.30],[162,81.5,3.54,.045,.119,12.47],[182,18.5,3.87,.15,.102,13.25]];
 const shoalShot=byStar?[shoalFilm.ride.x,shoalFilm.ride.z,shoalFilm.ride.y+.88,shoalFilm.ride.yaw-.59,.352,7.76]:
  shPage==='arrival'?[-9,55,.58,-1.58,.30,18.5]:shPage==='rest'?[99,85,2.52,.128,.148,9.92]:
  shPage==='vista'?[187.23,69.1,3.02,1.57,.055,7.56]:shoalViews[shoalIndex];
 if(shoalFilm)shoalFilm.shot=!!shoalShot;
 const straitFilm=onStrait()&&['straitCard','lifeRide'].includes(modal?.type)&&!modal.replay?{
    ...modal,kind:modal.type,age:reduced?5:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?5:max(0,(now-modal.moved)*.001)}:null;
 const byLife=straitFilm?.kind==='lifeRide';
 if(byLife){
  const a=straitFilm.from,b=straitFilm.target.x,dir=b>=a?1:-1;
  const k=clamp(straitFilm.age/2.4,0,1),u=k*(1.45-.45*k);
  const x=b-dir*(1-u)*min(21,max(9,abs(b-a)));
  straitFilm.ride={x,z:world.H+1.6+.64*sin(x*.21),dir,yaw:-.132*cos(x*.21),u}
 }
 const straitIndex=straitFilm?.n,sp=straitFilm?.page;
 const straitViews=[[10,15.5,2.58,-.17,.175,9.78],[30,82.5,3.05,-.191,.145,11.06],[53,22,2.85,.04,.143,10.67],[54,81.5,2.99,.146,.162,10.69],[76,14.5,3.49,-.101,.125,12.41],[100,86,1.74,-.144,.396,9.18],[122,18,3.66,.055,.176,12.1],[146,88,2.18,.161,.27,9.1],[153,17,4.97,-.178,.118,16.07]];
 const straitShot=byLife?[straitFilm.ride.x,straitFilm.ride.z,1.03,-straitFilm.ride.dir*.52,.185,6.1]:
  sp==='arrival'?[10,15.5,2.59,-.293,.19,12]:sp==='rest'?[80,84.5,2.56,-.086,.199,10.46]:
  sp==='vista'?[180,32.12,5,1.79,.025,5.65]:straitViews[straitIndex];
 if(straitFilm)straitFilm.shot=!!straitShot;
 const marshFilm=onMarsh()&&['marshCard','marshSkiff'].includes(modal?.type)&&!modal.replay?{
    ...modal,kind:modal.type,age:reduced?5:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?5:max(0,(now-modal.moved)*.001)}:null;
 const byReed=marshFilm?.kind==='marshSkiff';
 if(byReed){
  // Follow the last stretch of the channel along the southern bank.
  const a=marshFilm.from,b=marshFilm.target.x,dir=b>=a?1:-1;
  const k=clamp(marshFilm.age/2.4,0,1),u=k*(1.45-.45*k);
  const x=b-dir*(1-u)*min(19,max(8,abs(b-a)));
  marshFilm.ride={x,z:world.H+1.8+.65*sin(x*.21),dir,yaw:-.136*cos(x*.21),u}
 }
 const marshIndex=marshFilm?.n,marshPage=marshFilm?.page;
 const marshViews=[[11,17.94,3.14,.01,.123,10.6],[29,63.87,2.71,0,.178,9.84],[50,19.32,1.29,.07,.484,7.49],[53,77.82,2.73,.052,.192,10.92],[72,73.28,2.96,-.025,.183,10.77],[91,19.94,3.38,0,.073,11.67],[113,67.49,3.2,0,.117,11.33],[136,16.84,3.02,0,.092,11.22]];
 const marshShot=byReed?[marshFilm.ride.x,marshFilm.ride.z,1.03,-marshFilm.ride.dir*.52,.185,6.1]:
  marshPage==='arrival'?[11,17.7,2.81,-.27,.178,12.42]:marshPage==='spring'?[31,79.49,2.39,.044,.193,9.5]:
  marshPage==='vista'?[152,24.21,3.09,-.166,.158,11.06]:marshViews[marshIndex];
 if(marshFilm)marshFilm.shot=!!marshShot;
 const runFilm=onFoundry()&&['runCard','runCart'].includes(modal?.type)&&!modal.replay?{
    ...modal,kind:modal.type,age:reduced?4:max(0,(now-modal.started)*.001),moveAge:reduced||!modal.moved?4:max(0,(now-modal.moved)*.001)}:null;
 const byCart=runFilm?.kind==='runCart';
 if(byCart){
  const a=runFilm.from,b=runFilm.target.x,dir=b>=a?1:-1;
  const frac=clamp(runFilm.age/2.4,0,1),u=frac*frac*(3-2*frac),length=min(18,max(5,abs(b-a)));
  const near=max(5,min(nextGate()-1,dir===1?b-length:b+length));
  const spot=mix(near,b,u),zAt=q=>(world.center(q*16+8)-12)/16;
  runFilm.ride={x:spot,z:zAt(spot),dir,yaw:-Math.atan2(zAt(spot+.5)-zAt(spot-.5),1),u}
 }
 const runIndex=runFilm?.n,runPage=runFilm?.page;
 const runViews=[[12,13.4,2.16,.1,.212,8.3],[26,29,2.84,.23,.164,10.1],[48,64.8,3.82,-.21,.19,13],[54,16.9,2.25,0,.13,8.6],[74,26,2.46,.24,.213,9.8],[95,71.5,3.21,.08,.146,11],[97.8,19.64,3.15,0,.087,12.2],[118,62.5,2.3,-.058,.075,W<H?17.75:9.6]];
 const runShot=byCart?[runFilm.ride.x,runFilm.ride.z,1.46,runFilm.ride.yaw+runFilm.ride.dir*.63,.208,6.76]:
  runPage==='arrival'?[12,13.5,3.1,-.34,.25,12]:
  runPage==='entry'&&runIndex===7?[119.98,63.24,2.67,.083,.04,W<H?4.42:3.57]:
  runPage==='spring'?[32,60,1.02,.45,.43,7.66]:runPage==='vista'?[135,18.6,2.49,.31,.165,9.1]:
  ['entry','glider','mail','radio','crane','train'].includes(runPage)&&runViews[runIndex];
 const airFilm=atCloud()&&modal?.type==='flightCard'?{kind:modal.type,page:modal.page,age:reduced?4:max(0,now-modal.started)*.001,course:modal.course}:null;
 const airPage=airFilm?.page;
 const airShot=airPage&&({
   arrival:[10,39,1.45,.94,.325,11.45],board:[10,34.25,1.97,0,.122,9.2],
   shadow:[10,46.96,.08,.03,1.15,11.8],wind:[29,21.1,4.49,-.219,.138,11.53],
   launch:airFilm.course?[76.44,31.42,2.51,-.27,.217,9.37]:[30.56,64.42,2.51,.27,.217,9.37],
   lens:[54,23,3.2,.324,.204,13.4],signal:[79,69,3.2,-.38,.208,13.1],
   tower:[120,31,4.4,.61,.157,13.8],spring:[50,54,.84,.53,.538,7.1],
   voice:[107,15,.69,-.39,.227,3.08],home:[107,15,.72,.217,.293,3.15]
 })[airPage];
 const iceFilm=atAurora()&&modal?{kind:modal.type,page:modal.page,age:reduced?4:max(0,(now-(modal.started??now))*.001)}:null;
 const icePage=iceFilm?.kind==='ghostCard'?iceFilm.page:null;
 const iceShot=icePage&&({
   call:[9,51,1.09,1.39,.307,10.46],answer:[11,50,.96,-.43,.16,4.31],aftermath:[11,50,.96,-.43,.16,4.31],
   tali:[33.67,68,1.02,.33,.19,5.23],wes:[47.29,18,1.03,-.24,.185,5.46],
   mask:[97,67,1.02,-2.89,.148,4.34],box:[72,25.8,2.76,-.17,.304,12.61],open:[90,62,1.55,PI,.09,6.87],spring:[74,67.94,.62,.55,.441,6.51]
 })[icePage];
 const railFilm=atCopper()&&modal?{kind:modal.type,page:modal.page,age:reduced?4:max(0,(now-(modal.started??now))*.001)}:null;
 const sparkAge=railFilm?.kind==='copperClear'?railFilm.age:-1;
 const wedged=railFilm?.kind==='copperCard'&&railFilm.page==='alert';
 const fernAge=!reduced&&atFern()&&modal?.type==='fernClear'?max(0,(now-modal.started)*.001):-1;
 const caught=atFern()&&modal?.type==='fernCard'&&modal.page==='alert';
 const clearAge=!reduced&&atCut()&&modal?.type==='cutClear'?max(0,(now-modal.started)*.001):-1;
 const ebb=!reduced&&scene==='reef'&&modal?.type==='ebb'?max(0,(now-modal.started)*.001):-1;
 const filmPart=modal?.type==='moonFilm'?modal.part:null;
 const cinema=filmPart?(reduced?5:max(0,(now-modal.started)*.001)):0;
 const rescue=!reduced&&scene==='coast'&&modal?.type==='tideClear'?max(0,(now-modal.started)*.001):-1;
 const craterFilm=onFall()&&modal?{kind:modal.type,page:modal.page,age:reduced?3:max(0,(now-(modal.started??now))*.001)}:null;
 const skyFilm=inWind()&&modal&&!modal.replay?{kind:modal.type,page:modal.page,id:modal.id,flags:modal.flags,east:modal.east,age:reduced?6:max(0,(now-(modal.started??now))*.001)}:null;
 const skyPage=skyFilm?.kind==='skyCard'?skyFilm.page:null;
 const skyShot=skyFilm?.kind==='rotor'?[skyFilm.east?39:8,11,5.1,.15,.14,13]:
   skyFilm?.kind==='horizon'?[11,6.9,3.4,.31,.05,16]:
   skyFilm?.kind==='glider'&&modal.stage==='brief'?[[7,15,2.55,.2,.19,10.1],[31,15,2.55,-.2,.19,10.1],[19,17,2.55,.1,.19,10.1]][skyFilm.id]:
   skyFilm?.kind==='glider'&&modal.stage==='score'&&modal.newBridge?[19,5,3.45,.15,.12,12.4]:
   skyPage&&({letter:[65,9.6,3.95,.2,.16,13],spring:[14,55,1.19,.47,.37,7.6],
    vanes:[63,12,3.4,0,.13,12.6],code:[63,12,3.4,0,.13,12.6],radio:[33,42,4.3,.25,.16,14.4],
    guardian:[11,7.55,2.2,.038,.093,11.85],beacon:[47.5,10.6,2.85,.225,.201,12.6],answer:[47.5,10.6,2.85,.225,.201,12.6]})[skyPage];
 const frostFilm=inSnow()&&modal&&!modal.replay?{kind:modal.type,page:modal.page,id:modal.id,which:modal.which,age:reduced?6:max(0,(now-(modal.started??now))*.001)}:null;
 const frostPage=frostFilm?.kind==='frostCard'?frostFilm.page:null;
 const bell=frostFilm?.kind==='chime'?frostFilm.which:null;
 const clearing=frostFilm?.kind==='cleared'?frostFilm.id:null;
 const trophy=frostFilm?.kind==='capsule';
 const snowyEnd=frostFilm?.kind==='aurora';
 const focusOnRival=frostPage==='duel'&&modal.rival;
 const frostShot=focusOnRival?[focusOnRival.x,focusOnRival.y,.79,-.15,.166,4.99]:
  bell!==null?[[8,10.74,2.26,.19,.195,10.75],[22,18.74,2.84,-.19,.166,13.29],[36,10.74,2.26,-.17,.195,10.75]][bell]:
  clearing?clearing==='seal'?[18,12.7,1.1,-.036,.478,13.62]:[clearing==='west'?6:30,15.82,2.15,.136,.234,8.59]:
  trophy?[18.25,5.58,1.86,.19,.158,9.41]:
  snowyEnd?[11,9.21,2.23,.64,.113,15.81]:
  frostPage&&({pair:[14,21.7,4.7,.154,.239,14.51],voices:[41,13.7,5,-.165,.173,18.06],
   send:[69,17,6.1,.219,.232,19.1],sent:[69,17,6.1,-.144,.108,19.75],
   spring:[66,44.6,1.01,.165,.423,10.7],titan:[11,8,1.74,.162,.134,10.65],
   after:[11,8.2,2.19,-.32,.223,12.45]})[frostPage];
 const stormFilm=onMountain()&&modal?{kind:modal.type,page:modal.page,side:modal.side,age:reduced?4:max(0,(now-(modal.started??now))*.001)}:null;
 const raptorIntro=scene==='summit'&&stormFilm?.kind==='spireCard'&&stormFilm.page==='boss';
 const releaseAge=stormFilm?.kind==='spireClear'&&!reduced?stormFilm.age:-1;
 const rodView=scene==='spire'&&stormFilm?.kind==='rod';
 const rodX=rodView&&stormFilm.side==='west'?8:39;
 const powerView=scene==='grid'&&stormFilm?.kind==='reboot';
 const summitView=scene==='summit'&&stormFilm?.kind==='skyEnd';
 const groveFilm=inHollow()&&modal?{kind:modal.type==='sprout'?'grow':modal.type,page:modal.page,age:reduced?3:max(0,(now-(modal.started??now))*.001)}:null;
 const oakIntro=scene==='root'&&groveFilm?.kind==='hollowCard'&&groveFilm.page==='boss';

 if(motionRooms.has(scene))motionRooms.get(scene)?.(t,!tidal.storm(),progress.rang);
 const narrow=W<H;
 turnLamp(x,z);
 let newYaw=aim;
 if(!outside)newYaw=0;
 const u=settle||reduced?1:.18;
 angle+=diff(angle,newYaw)*u;pitch=mix(pitch,tilt,u);
 if(settle){focusX=x;focusZ=z;settle=false}
 focusX=mix(focusX,x,reduced?1:.43);focusZ=mix(focusZ,z,reduced?1:.43);
 if(shoreEdges[activeScene]||inOrigin()&&progress.origin.bridge||lightActive()){
  // Keep the party inside even a portrait viewport after fast movement on a slow frame.
  const lag=narrow?.42:.8;
  focusX=clamp(focusX,x-lag,x+lag);focusZ=clamp(focusZ,z-lag,z+lag)
 }
 let dist=outside?(narrow?9.45:9.23):(narrow?(inBayRoom()?9.45:7.45):6.95);
 let cameraYaw=angle,cameraPitch=pitch,focusHeight=outside?1.03:.89,lookAhead=outside?1.86:.96;
 // Original cinematic timings drive actual camera and boat movement.
 if(fallRoom(scene))dist=narrow?9.45:7.75;
 else if(vaultShot){
   const [fx,fz,fy,yaw,slant,radius]=vaultShot,pan=smooth(finalShot.age/(flying16?2.45:2.78));
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;settle=true;
   cameraYaw=yaw+(pan-.5)*(flying16?.53:arrival16||unlock?0:.102);
   const fit=flying16?max(1,.67*H/W):arrival16?max(1,H/W*.66):unlock?max(1,H/W*.78):max(1,.746*H/W,H<360?2.14:H<448?1.81:H<530?1.57:H<649?1.27:H<780?1.15:1);
   dist=radius*fit*(flying16||unlock||arrival16?1:1.04-.04*pan);
   focusHeight=fy-dist*(flying16||arrival16||unlock?0:finalTalk?.11:H<448?.121:H<580?.093:H<760?.072:.052)
 }else if(springShot){
   const [fx,fz,fy,yaw,slant,radius]=springShot,pan=smooth(springFilm.age/2.7);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byLanding?.65:vision||sType==='moonBridge'?0:.105);
   const fit=vision?max(1,.80*H/W,H<445?1.33:1):byLanding?max(1,.67*H/W):max(1,.74*H/W,H<360?2.1:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*fit*(byLanding||vision?1:1.06-.06*pan);
   focusHeight=fy-dist*(byLanding?0:vision?.03:springTalk?.104:H<448?.116:H<580?.093:H<760?.072:.05)
 }else if(kilnShot){
   const [fx,fz,fy,yaw,slant,radius]=kilnShot,pan=smooth(kilnFilm3.age/(descending?4.36:2.64));
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byBell?.65:descending?.37:.107);
   const fit=byBell?max(1,.67*H/W):max(1,.74*H/W,H<360?2.1:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*fit*(byBell?1:descending?1.33-.33*pan:1.06-.06*pan);
   if(scene==='crucible'&&!byBell)dist=min(dist,['bastion','casting'].includes(kKey)?19.9:20.8);
   focusHeight=fy-dist*(byBell?0:kilnTalk?.104:H<448?.116:H<580?.093:H<760?.072:.05)+(descending?1.69*(1-pan):0)
 }else if(quietShot){
   const [fx,fz,fy,yaw,slant,radius]=quietShot,pan=smooth(quietFilm.age/2.43),travel=arriving||clockFilm;
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byGlass?.61:travel?0:.11);
   const fit=travel?1:byGlass?max(1,.67*H/W):max(1,(qKey==='abyss'?.86:.754)*H/W,H<360?2.1:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*fit*(byGlass||travel?1:1.06-.06*pan);
   // Stay in front of the southern archive windows even in very tall viewports.
   if(scene==='archive'&&!byGlass)dist=min(dist,qKey==='abyss'?17.5:31.5-fz);
   focusHeight=fy-dist*(byGlass||travel?0:deepTalk?.104:H<448?.117:H<580?.093:H<760?.072:.05)
 }else if(islandShot){
   const [fx,fz,fy,yaw,slant,radius]=islandShot,pan=smooth(isleFilm.age/2.43);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(gliding?.61:dawn?0:.11);
   const fit=dawn?1:gliding?max(1,.67*H/W):max(1,(siteKey==='lens'?.859:.754)*H/W,H<360?2.1:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*fit*(gliding||dawn?1:1.06-.06*pan);
   focusHeight=fy-dist*(gliding||dawn?0:isleTalk?.104:H<448?.117:H<580?.093:H<760?.072:.05)
 }else if(scene==='orrery'){
   focusHeight=1.38;dist=10
 }else if(portShot){
   const [fx,fz,fy,yaw,slant,radius]=portShot,pan=smooth(portFilm.age/(docking?5.6:2.45));
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byFloat?.55:docking?.21:.098);
   const fit=max(1,(byFloat?.55:docking?.66:portPage==='guardian'?.84:.765)*H/W);
   const short=H<355?2.23:H<442?1.79:H<535?1.58:H<656?1.25:H<800?1.14:1;
   dist=radius*max(fit,byFloat||docking?1:short)*(byFloat?1:1.056-.056*pan);
   focusHeight=fy-dist*(portTalk||byFloat||docking?0:H<450?.12:H<590?.094:H<800?.066:.048);
   if(portTalk||portClock){
    const cover=dialogueLayout(modal.lines[modal.i],min(570,W-22),H).h+(H<440?9:24);
    portFilm.shift=cover/2;
    if(portTalk){focusHeight=1.02;dist=max(4.39,3.31*H/max(80,H-cover))}
    else {focusHeight=fy;dist=radius*max(fit,.85*H/max(80,H-cover))}
   }
 }else if(fenShot){
   const [fx,fz,fy,yaw,slant,radius]=fenShot,pan=smooth(fenFilm.age/2.37),reward=fenType!=='heartCard';
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byLily?.494:fenType==='seed'?.28:.117);
   const fit=max(1,(byLily?.55:fenPage==='guardian'?.836:.762)*H/W);
   const short=H<355?(reward?1.53:2.08):H<442?(reward?1.41:1.74):H<535?(reward?1.34:1.54):H<656?1.25:H<800?1.14:1;
   dist=radius*max(fit,short)*(byLily?1:1.056-.056*pan);
   focusHeight=fy-dist*(terraTalk||byLily?0:(reward?H<440?.044:.032:H<450?.115:H<590?.089:H<800?.066:.048));
   if(terraTalk){
    const cover=dialogueLayout(modal.lines[modal.i],min(570,W-22),H).h+(H<440?9:24);
    fenFilm.shift=cover/2;focusHeight=1.02;dist=max(4.39,3.31*H/max(80,H-cover))
   }
 }else if(ascentShot){
   // The opening and summit play on remote sets. Cut straight back to the Seeker.
   if(vista15)settle=true;
   const [fx,fz,fy,yaw,slant,radius]=ascentShot,pan=smooth(ascentFilm3.age/(vista15?4.55:2.3));
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=seeCitadel&&H<448?.108:slant;
   cameraYaw=yaw+(pan-.5)*(bySkiff15?.59:vista15?.033:.112);
   const zoom=bySkiff15?max(1,.718*H/W):vista15?max(1,.73*H/W,H<448?2.23:H<550?1.66:H<675?1.26:1):max(1,.752*H/W,H<360?2.06:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*zoom*(bySkiff15||vista15?1:1.06-.06*pan);
   focusHeight=fy-dist*(bySkiff15?0:H<448&&seeCitadel?.133:H<448?.122:H<580?.093:H<760?.072:.05)
 }else if(petalShot){
   const [fx,fz,fy,yaw,slant,radius]=petalShot,pan=smooth(petalFilm.age/(firstFlower||seeSpring?4.8:2.3));
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byPetal?.59:seeSpring?.066:firstFlower?.09:.12);
   const zoom=byPetal?max(1,.718*H/W):max(1,.752*H/W,H<360?2.06:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*(H<448&&seeSpring?2.47:(firstFlower||seeSpring)?min(zoom,1.48):zoom)*(byPetal?1:1.06-.06*pan);
   focusHeight=fy-dist*(byPetal?0:H<448&&seeSpring?.135:H<448?.112:H<580?.093:H<760?.072:.05)
 }else if(riftShot){
   const [fx,fz,fy,yaw,slant,radius]=riftShot,pan=smooth(riftFilm.age/(firstCar||seeLift?4.6:2.3));
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byRail13?.58:seeLift?.064:firstCar?.09:.12);
   const zoom=byRail13?max(1,.718*H/W):max(1,.752*H/W,H<360?2.06:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*(seeLift?min(zoom,1.41):zoom)*(byRail13?1:1.06-.06*pan);
   focusHeight=fy-dist*(byRail13?0:H<448?.115:H<580?.093:H<760?.072:.05)
 }else if(trenchShot){
   const [fx,fz,fy,yaw,slant,radius]=trenchShot,pan=smooth(trenchFilm.age/2.3);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byTube?.63:seeCity?.052:.12);
   const zoom=byTube?max(1,.673*H/W):max(1,.752*H/W,H<360?2.06:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*(seeCity?min(zoom,1.35):zoom)*(byTube?1:1.06-.06*pan);
   focusHeight=fy-dist*(byTube?0:H<448?.115:H<580?.093:H<760?.072:.05)
 }else if(shoalShot){
   const [fx,fz,fy,yaw,slant,radius]=shoalShot,pan=smooth(shoalFilm.age/2.5);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byStar?.63:shPage==='vista'?.052:.12);
   const zoom=byStar?max(1,.673*H/W):max(1,.752*H/W,H<360?2.06:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*zoom*(byStar?1:1.06-.06*pan);
   focusHeight=fy-dist*(byStar?0:H<448?.115:H<580?.093:H<760?.072:.05)
 }else if(straitShot){
   const [fx,fz,fy,yaw,slant,radius]=straitShot,pan=smooth(straitFilm.age/2.4);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byLife?.39:sp==='vista'?.052:.12);
   const zoom=byLife?max(1,.72*H/W):max(1,.752*H/W,H<360?2.06:H<448?1.76:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*zoom*(byLife?1:1.06-.06*pan);
   focusHeight=sp==='vista'?fy-(H<448?1.6:1.25):fy-dist*(byLife?0:H<448?.115:H<580?.093:H<760?.072:.05)
 }else if(marshShot){
   const [fx,fz,fy,yaw,slant,radius]=marshShot,pan=smooth(marshFilm.age/2.4);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(byReed?.39:.123);
   const zoom=byReed?max(1,.72*H/W):max(1,.752*H/W,H<360?2.04:H<448?1.72:H<530?1.59:H<649?1.29:H<780?1.15:1);
   dist=radius*zoom*(byReed?1:1.06-.06*pan);
   focusHeight=fy-dist*(byReed?0:H<448?.115:H<580?.093:H<760?.072:.05)
 }else if(ironShot){
   const [fx,fz,fy,yaw,slant,radius]=ironShot,pan=smooth(ironFilm.age/2.52),coach=ironType==='coach',reward=ironType!=='ironCard';
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(scene==='foundry'?0:(pan-.5)*.12);
   const fit=max(1,(coach?.71:ironType==='wheel'?.78:.73)*H/W);
   const short=coach?1:H<355?(reward?1.49:1.94):H<430?(reward?1.33:1.65):H<530?1.47:H<659?1.24:H<800?1.13:1;
   dist=radius*max(fit,short)*(coach?1:1.064-.064*pan);
   focusHeight=fy-dist*(stationTalk||coach?0:(reward?H<440?.058:.034:H<430?.122:H<590?.089:H<800?.066:.048))
   if(modal.type==='dialogue'){
    const cover=dialogueLayout(modal.lines[modal.i],min(570,W-22),H).h+(H<440?9:24);
    // Keep the speaking characters in the portion of the screen above the text.
    ironFilm.shift=cover/2;focusHeight=stationTalk?1.02:1.29;
    dist=max(dist,(stationTalk?0:1.69)+(stationTalk?2.98:3.24)*H/max(84,H-cover))
   }
 }else if(runShot){
   const [fx,fz,fy,yaw,slant,radius]=runShot,pan=smooth(runFilm.age/2.6);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(runIndex===6||runIndex===7?0:byCart?.42:.225);
   const zoom=byCart?max(1,.54*H/W):runIndex===7?1:max(1,([0,3,5].includes(runIndex)?.762:.868)*H/W);
   const controls=!narrow&&[0,3,5,6].includes(runIndex);
   const fit=controls?max(zoom,H<360?1.97:H<448?1.51:H<530?1.54:H<650?1.31:1.13):
     H<440?runIndex===7?1.32:byCart?1.25:1.65:!narrow&&H<=600&&!byCart?1.47:!narrow&&H<800&&!byCart?1.18:zoom;
   dist=radius*fit*(runIndex===6||byCart?1:1.08-.08*pan);
   focusHeight=fy-dist*(byCart?0:controls?(H<360?.131:H<448?.112:H<530?.11:H<650?.085:.066):
     H<440?.098:!narrow&&H<=600?.086:H<800?.066:.046)
 }else if(airShot){
   const [fx,fz,fy,yaw,slant,radius]=airShot,pan=smooth(airFilm.age/2.8);
   focusX=fx;focusZ=fz;lookAhead=0;cameraPitch=slant;
   cameraYaw=yaw+(pan-.5)*(airPage==='shadow'?.62:airPage==='board'?0:.256);
   dist=radius*(H<425?1.64:narrow&&['lens','signal','wind','board','shadow'].includes(airPage)?1.29:1)*(1.076-.076*pan);
   focusHeight=fy-dist*(H<425?.084:.049)
 }else if(skyShot){
   const [fx,fz,fy,yaw,slant,radius]=skyShot,u=smooth(skyFilm.age/2.38);
   focusX=fx;focusZ=fz;focusHeight=fy;
   cameraYaw=yaw+(u-.5)*(skyFilm.kind==='horizon'?1.13:skyPage==='vanes'?.07:.225);
   cameraPitch=slant+(1-u)*.062;lookAhead=0;
   dist=radius*(H<425?1.46:narrow&&skyFilm.kind==='glider'?1.22:1)*(1.125-.125*u);
   if(H<425)focusHeight-=dist*(skyFilm.kind==='glider'?.085:skyFilm.kind==='horizon'||skyFilm.kind==='rotor'?.035:.068);
   else if(skyFilm.kind==='glider')focusHeight-=dist*.056
 }else if(frostShot){
   const [fx,fz,fy,yaw,slant,radius]=frostShot,u=smooth(frostFilm.age/2.36);
   focusX=fx;focusZ=fz;focusHeight=fy;
   cameraYaw=yaw+(u-.5)*(clearing==='seal'?.135:snowyEnd?1.21:.273);
   cameraPitch=slant+(1-u)*.08;lookAhead=0;
   dist=radius*(H<424?1.31:1)*(1.136-.136*u);
   if(bell!==null&&progress.ice.bells.length===3){
    const open=smooth((frostFilm.age-1.49)/1.09);
    focusX=mix(fx,22,open);focusZ=mix(fz,10.28,open);focusHeight=mix(fy,2.66,open);
    cameraYaw=mix(cameraYaw,0,open);dist=mix(dist,H<425?14.03:10.28,open)
   }
 }else if(iceShot){
   const [fx,fz,fy,yaw,slant,radius]=iceShot,pan=smooth(iceFilm.age/2.37);
   focusX=fx;focusZ=fz;focusHeight=fy-(icePage==='call'?0:icePage==='box'?.43:narrow?.114:.21);
   cameraYaw=yaw+(pan-.5)*(icePage==='open'?.102:.24);cameraPitch=slant;
   lookAhead=0;dist=radius*(narrow&&icePage==='box'?1.45:H<425&&icePage!=='call'?1.32:1)*(1.13-pan*.13)
 }else if(rodView){
   const glide=smooth(stormFilm.age/1.93);
   focusX=rodX;focusZ=12.84;focusHeight=2.17;cameraYaw=-.49+glide*.6;cameraPitch=.218-.127*glide;
   dist=(narrow?10:11.5)+1.72*(1-glide);lookAhead=0
 }else if(powerView){
   const glide=smooth(stormFilm.age/2.12);
   cameraYaw=-.59+glide*.27;cameraPitch=.712-.168*glide;
   focusX=18;focusZ=12.65-2.21*glide;focusHeight=.47;lookAhead=0;dist=narrow?13.5:15.3
 }else if(releaseAge>=0){
   const k=smooth(releaseAge/.65)*smooth((3.66-releaseAge)/.71);
   focusX=mix(x,72+.58*releaseAge,k);focusZ=mix(z,32.4,k);
   cameraYaw=angle+diff(angle,-.42+.191*releaseAge)*k;cameraPitch=mix(pitch,.258,k);
   focusHeight+=k*(.19+releaseAge*.44);lookAhead=1.86*(1-k);dist+=2.36*k
 }else if(scene==='summit'){
   dist=narrow?10.66:10.09;
   if(raptorIntro){
    const glide=smooth(stormFilm.age/2.16);
    cameraYaw=.53-.61*glide;cameraPitch=.326-.19*glide;
    focusX=11;focusZ=8;focusHeight=1.99;lookAhead=0;
    dist=(narrow?11.9:12.87)+1.76*(1-glide)
   }else if(summitView){
    const glide=smooth(stormFilm.age/4);
    cameraYaw=-1.54+glide*.91;cameraPitch=.37;lookAhead=0;
    focusX=12+glide*1.9;focusZ=12;focusHeight=1.27;dist=(narrow?17:21)+glide*4.4
   }
 }else if(scene==='mine'&&craterFilm?.kind==='bridge'){
   const glide=smooth(craterFilm.age/1.65);
   cameraYaw=0;cameraPitch=.83;lookAhead=0;focusHeight=.27;
   focusX=19;focusZ=12.3-glide*2.5;dist=narrow?14:15.8
 }else if(scene==='wood'&&groveFilm?.kind==='grow'){
   const glide=smooth(groveFilm.age/2.17);
   cameraYaw=.19-.19*glide;cameraPitch=.84-.12*glide;lookAhead=0;
   focusX=25;focusZ=15.4-3.5*glide;focusHeight=.62;
   dist=narrow?13.9:16
 }else if(scene==='wood'&&groveFilm?.kind==='hollowClear'&&!reduced){
   const k=smooth(groveFilm.age/.81)*smooth((3.69-groveFilm.age)/.86);
   focusX=mix(x,72,k);focusZ=mix(z,31.8,k);
   cameraYaw=angle+diff(angle,.78)*k;cameraPitch=mix(pitch,.52,k);
   dist+=2*k;lookAhead=1.86*(1-k)
 }else if(scene==='canopy'&&groveFilm?.kind==='panorama'){
   const glide=smooth(groveFilm.age/3.5);
   cameraYaw=2.67-.51*glide;cameraPitch=.46;lookAhead=0;
   focusX=17+glide*4;focusZ=17;focusHeight=2.1;dist=narrow?17:20
 }else if(scene==='root'){
   dist=narrow?11.5:10.75;
   if(oakIntro){
    const glide=smooth(groveFilm.age/1.93);
    cameraYaw=-.46+.51*glide;cameraPitch=.306-.12*glide;
    focusX=11;focusZ=8;focusHeight=narrow?1.32:1.86;lookAhead=0;
    dist=(narrow?11.15:11.34)+1.49*(1-glide)
   }
 }else if(scene==='heart'){
   dist=narrow?11.65:10.65;
   if(craterFilm?.kind==='fallCard'&&craterFilm.page==='boss'){
    const glide=smooth(craterFilm.age/1.9);
    cameraYaw=-.61+.68*glide;cameraPitch=.26-.095*glide;
    lookAhead=0;focusX=10;focusZ=8;focusHeight=1.06;
    dist=(narrow?10.95:10.25)+1.65*(1-glide)
   }
 }else if(scene==='shrine'){
   dist=narrow?11.6:10.6;lookAhead=1.95;
   if(filmPart){
    const u=smooth(cinema/2.6);
    focusX=9;focusZ=8;focusHeight=1.68;lookAhead=0;
    cameraYaw=filmPart==='rise'?.55-.85*u:-.39+.65*u;
    cameraPitch=.3-.091*u;dist=(narrow?12.2:10.85)+(filmPart==='rise'?1-u:u)*2;
   }
 }else if(scene==='moonCave')dist=narrow?11.5:10;
 else if(moonRoom(scene))dist=narrow?9.45:7.35;
 else if(modal?.type==='ebb'&&scene==='reef'){
   const u=ebb<0?1:smooth(ebb/2.5);
   focusX=44;focusZ=23-u*4;focusHeight=.25;lookAhead=0;
   cameraYaw=.17*(1-u);cameraPitch=.61;dist=narrow?19.2:21.4;
 }else if(filmPart==='repair'){
   focusX=41;focusZ=37;focusHeight=1.1;lookAhead=0;
   cameraYaw=.28-.5*smooth(cinema/2.5);cameraPitch=.49;dist=8
 }else if(film>=0){
   const u=smooth((film-3.1)/2.54);
   focusX=mix(37,41,u);focusZ=mix(20.4,45.87,u);focusHeight=mix(4.51,2.1,u);
   cameraYaw=-.285+.58*u;cameraPitch=.236+.127*u;lookAhead=0;dist=narrow?15.25:13.8
 }else if(wedged){
   const u=smooth(railFilm.age/1.57);
   focusX=71;focusZ=43;cameraYaw=.85+.43*u;cameraPitch=.405-.124*u;
   focusHeight=1.12;lookAhead=0;dist=(narrow?8.76:8.17)+1.71*(1-u)
 }else if(sparkAge>=0&&!reduced){
   const a=smooth(sparkAge/.63)*smooth((3.58-sparkAge)/.79);
   focusX=mix(x,72.81+smooth((sparkAge-.63)/2.51)*2.55,a);
   focusZ=mix(z,42.18-smooth((sparkAge-.59)/2.74)*1.95,a);
   cameraYaw=angle+diff(angle,.732)*a;cameraPitch=mix(pitch,.435,a);
   focusHeight=mix(focusHeight,.87,a);lookAhead=1.86*(1-a);dist+=a*(narrow?4.34:2.79)
 }else if(caught){
   const u=reduced?1:smooth((now-modal.started)/1410);
   focusX=69;focusZ=37;cameraYaw=1.18+.42*u;cameraPitch=.31-.112*u;
   focusHeight=1.02;lookAhead=0;dist=(narrow?9.15:7.6)+1.22*(1-u)
 }else if(fernAge>=0){
   const a=smooth(fernAge/.7)*smooth((3.9-fernAge)/.88);
   focusX=mix(x,70.68+smooth(fernAge/2.51)*2.76,a);focusZ=mix(z,35.47,a);
   cameraYaw=angle+diff(angle,1.19)*a;cameraPitch=mix(pitch,.361,a);
   focusHeight=mix(focusHeight,1.19,a);lookAhead=1.86*(1-a);dist+=a*(narrow?4.34:2.27)
 }else if(clearAge>=0){
   const a=smooth(clearAge/.67)*smooth((3.9-clearAge)/1.03);
   focusX=mix(x,67.45,a);focusZ=mix(z,37.55,a);
   cameraYaw=angle+diff(angle,1.14)*a;cameraPitch=mix(pitch,.48,a);
   lookAhead=1.86*(1-a);dist+=a*(narrow?3.2:1.6)
 }else if(burst>=0){
   const a=smooth(burst/.76)*smooth((4.26-burst)/1.08);
   focusX=mix(x,64.37+burst*.365,a);focusZ=mix(z,29.72,a);focusHeight=mix(focusHeight,.88,a);
   cameraYaw=angle+diff(angle,.675)*a;cameraPitch=mix(pitch,.542,a);
   lookAhead=1.86*(1-a);dist+=a*(narrow?5.38:1.96)
 }else if(rescue>=0){
   const pan=smooth(rescue/.89)*smooth((3.79-rescue)/.93);
   focusX=mix(x,71.25+rescue*.92,pan);focusZ=mix(z,21.55,pan);
   cameraYaw=angle+diff(angle,.512)*pan;cameraPitch=mix(pitch,.424,pan);
   lookAhead=1.86*(1-pan);dist+=pan*(narrow?4.65:2.27)
 }
 const stormy=scene==='coast'&&tidal.storm();
 const seaMist=scene==='cove'&&!progress.rang;
 const density=inFinale()?(arrival16?.011:atVault?.018:.0165):onAscent()?(vista15?.008:.018):inOrigin()?(vision?.010:sType==='moonBridge'?.011:scene==='sourcehall'?.023:.021):onPetal()?(seeSpring?.0088:firstFlower||tinyFlag?.012:.022):inKiln()?(scene==='crucible'?.023:.022):onRift()?(seeLift?.011:firstCar?.023:byRail13?.02:.029):inDeep()?(arriving?.012:scene==='undersea'?.023:scene==='oldtown'?.027:.024):onTrench()?(seeCity?.010:trPage==='arrival'?.016:byTube?.023:.0315):inStar()?(dawn?.011:scene==='starfall'?.0168:.014):onShoals()?(shPage==='vista'?.009:shPage==='arrival'?.011:.0165):inDusk()?(scene==="dusk"?.020:scene==="nightferry"?.018:.024):onStrait()?(sp==='vista'?.011:.019):inFen()?(scene==="fen"?.024:scene==="ruins"?.0235:.023):onMarsh()?.023:inIron()?(scene==="iron"?.019:.029):onFoundry()?.021:inWind()?(scene==='reach'?.022:scene==='eye'&&!progress.wind.read?.023:.020):atCloud()?.022:inSnow()?(scene==='pass'?.023:scene==='icefall'?.021:scene==='glacier'?.026:.019):atAurora()?(progress.roads.aurora.step>=5?.019:.024):onMountain()?(scene==='spire'?.024:scene==='grid'?.033:.026):atCopper()?.025:inHollow()?(scene==='root'?.044:scene==='canopy'?.032:.028):atFern()?.0265:onFall()?(scene==='ember'?.026:.035):stormy?.034:seaMist?.031:.0227;
 stage.fog.density=density;
 if(outside){stage.background.setHex(inFinale()?vaultSky():onAscent()?(vista15?0xdf90a7:window.ascentSky(focusX)):inOrigin()?springSky():onPetal()?petalSky:inKiln()?kilnSky():onRift()?riftSky:inDeep()?abyssSky():onTrench()?0x134877:inStar()?isleSky():onShoals()?0x544b92:inDusk()?portSky():onStrait()?0x967598:inFen()?glassSky():onMarsh()?0x595696:inIron()?ironSky():onFoundry()?0xf6ac83:inWind()?highSky():atCloud()?0x9fdcf9:inSnow()?snowSky():atAurora()?0x7193c4:onMountain()?stormSky():atCopper()?0xb9e7fa:inHollow()?hollowSky():atFern()?0xb9e5d1:onFall()?fallSky():atCut()?0xffb379:scene==='reef'?0x465991:stormy?0x9fc3e3:seaMist?0xb9dbe4:skyCol);stage.fog.color.copy(stage.background)}
 else stage.fog.color.setHex(fallRoom(scene)?0x321e3a:moonRoom(scene)?0x1c214d:skyCol);
 const sy=sin(cameraYaw),cy=cos(cameraYaw),l=cos(cameraPitch)*dist;
 const floorY=focusHeight;
 cam.position.set(focusX-sy*l,floorY+dist*sin(cameraPitch),focusZ+cy*l);
 cam.lookAt(focusX+sy*lookAhead,floorY,focusZ-cy*lookAhead);
 if(prevW!==W||prevH!==H||cam.userData.out!==outside){
   cam.userData.out=outside;
   cam.aspect=W/H;cam.fov=outside?(narrow?63:53):(narrow?66:58);cam.updateProjectionMatrix();
   sizeCanvas()
 }
 if(portFilm?.shift)cam.setViewOffset(W,H,0,portFilm.shift,W,H);
 else if(fenFilm?.shift)cam.setViewOffset(W,H,0,fenFilm.shift,W,H);
 else if(ironFilm?.shift)cam.setViewOffset(W,H,0,ironFilm.shift,W,H);
 else if(cam.view?.enabled)cam.clearViewOffset();
 cam.updateMatrixWorld();
 if(outside){
   sea.material.uniforms.sec.value=reduced?0:time;
   shoreView(x,z,!!vision||!!springShot||!!ascentShot);shoreLight(x);
   const beyond=inOrigin()?springView(x,z,t,springFilm,vision):inFinale()?lightView(x,z,finalShot):null;
   for(let i=0;i<trees.length;i++){
    const b=trees[i],bank=b.id||(b.route?'trail':'city'),extra=beyond?.other===bank?beyond:shoreEdges[activeScene]&&coastOffsets.get(bank);
    if(bank!==activeScene&&!extra)continue;
    const turned=extra?.project?.(b.x,b.z);
    const ox=(turned?turned.x:b.x+(extra?.offsetX||0))-focusX,oz=(turned?turned.y:b.z+(extra?.offsetZ||0))-focusZ;
    const dx=turned?b.dz:b.dx,dz=turned?b.dx:b.dz;
    let show=ox*ox+oz*oz<1750;
    if(show&&abs(ox)<l+dx+1&&abs(oz)<l+dz+1){
     for(let j=1;j<=16;j++){
       const q=j/16;if(abs(ox+q*sy*l)<dx+.18&&abs(oz-q*cy*l)<dz+.18&&floorY+q*(cam.position.y-floorY)<b.h+.35){show=false;break}
     }
    }
    // The normal walking camera cuts away large foreground objects.
    // Keep the set piece in view when it is the subject of the shot.
    if(vaultShot&&!flying16){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(arrival16&&b.x===36&&b.z===31)show=false;else if(!finalTalk&&abs(ox)<2.2&&abs(oz)<2.7)show=true;
     else if(along>.17&&along<l+depth&&abs(cross)<width+5.9*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(springShot&&!byLanding){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(sType==='moonBridge'&&abs(b.x-34)<2&&b.z>27&&b.z<34)show=false;
     else if(!springTalk&&abs(ox)<2.2&&abs(oz)<2.75)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+5.9*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(kilnShot&&!byBell){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(!kilnTalk&&abs(ox)<2.2&&abs(oz)<2.55)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+5.9*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(quietShot&&!byGlass&&!arriving){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(!deepTalk&&abs(ox)<2.1&&abs(oz)<2.5)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+5.9*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(islandShot&&!gliding&&!dawn){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(!isleTalk&&abs(ox)<2.06&&abs(oz)<2.32)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+5.9*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(portShot&&!byFloat){
     if(abs(ox)<1.9&&abs(oz)<2.5)show=true;
     else if(oz>.18&&oz<l+b.dz&&abs(ox+sy*oz)<b.dx+6.24*clamp(1-(oz-b.dz)/l,0,1))show=false
    }
    if(fenShot&&!byLily){
     if(abs(ox)<1.9&&abs(oz)<1.5)show=true;
     else if(oz>.18&&oz<l+b.dz&&abs(ox+sy*oz)<b.dx+6.24*clamp(1-(oz-b.dz)/l,0,1))show=false
    }
    if(ascentShot&&!bySkiff15){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(abs(ox)<1.66&&abs(oz)<1.58)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+6.1*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(petalShot&&!byPetal){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(abs(ox)<1.66&&abs(oz)<1.58)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+6.1*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(riftShot&&!byRail13){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(abs(ox)<1.66&&abs(oz)<1.58)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+6.1*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(trenchShot&&!byTube){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(abs(ox)<1.55&&abs(oz)<1.4)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+6.1*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(shoalShot&&!byStar){
     const cross=ox*cy+oz*sy,along=oz*cy-ox*sy;
     const width=abs(cy)*b.dx+abs(sy)*b.dz,depth=abs(cy)*b.dz+abs(sy)*b.dx;
     if(abs(ox)<1.55&&abs(oz)<1.4)show=true;
     else if(along>.16&&along<l+depth&&abs(cross)<width+6.1*clamp(1-(along-depth)/l,0,1))show=false
    }
    if(straitShot&&!byLife&&sp!=='vista'){
     if(abs(ox)<.84&&abs(oz)<.84)show=true;
     else if(oz>.18&&oz<l+b.dz&&abs(ox+sy*oz)<b.dx+6.1*clamp(1-(oz-b.dz)/l,0,1))show=false
    }
    if(marshShot){
     if(abs(ox)<.84&&abs(oz)<.84)show=true;
     else if(oz>.18&&oz<l+b.dz&&abs(ox+sy*oz)<b.dx+6.1*clamp(1-(oz-b.dz)/l,0,1))show=false
    }
    if(ironShot){
     if(abs(ox)<.85&&abs(oz)<3.12)show=true;
     else if(oz>.2&&oz<l+b.dz&&abs(ox)<b.dx+6.34*clamp(1-(oz-b.dz)/l,0,1))show=false;
    }
    if(runShot&&!byCart&&abs(b.x-focusX)<3.9&&abs(b.z-focusZ)<3.9)show=true;
    // Keep the entire path of the load clear, from the van to the far siding.
    if(runShot&&runIndex===6&&oz>.2&&oz<l+b.dz&&
       abs(ox)<b.dx+6*clamp(1-(oz-b.dz)/l,0,1))show=false;
    if(airShot&&abs(b.x-focusX)<.61&&abs(b.z-focusZ)<2.51)show=true;
    if(iceShot&&((icePage==='box'&&b.x===72&&b.z===24.5)||
       (icePage==='open'&&b.z===62&&abs(b.x-90)<1.2)))show=true;
    if(frostShot){
     if(trophy&&b.x===18.25&&b.z===5)show=true;
     if(clearing&&clearing!=='seal'&&b.x===focusX&&abs(b.z-15)<2.1)show=true;
     if(bell!==null&&b.x===focusX&&abs(b.z-focusZ)<2.26)show=true
    }
    if(skyFilm?.kind==='glider'&&skyFilm.id!==2&&b.z===19&&(b.x===4||b.x===34))show=false;
    if(skyShot&&abs(b.x-focusX)<4&&abs(b.z-focusZ)<2.21)show=true;
    b.obj.visible=show
   }
   if(inFinale()){
    deepLayers.get(scene)(t,progress,finalShot);
    if(beyond)deepLayers.get(beyond.other)(t,progress,null,beyond.eye)
   }
   else if(inOrigin()){
    deepLayers.get(scene)(t,progress,springFilm);
    if(beyond)deepLayers.get(beyond.other)(t,progress,null,beyond.eye)
   }
   else if(inKiln())deepLayers.get(scene)(t,progress,kilnFilm3);
   else if(inDeep())deepLayers.get(scene)(t,progress,quietFilm);
   else if(inStar())isleLayers.get(scene)(t,progress,isleFilm);
   else if(inDusk())portLayers.get(scene)(t,progress,portFilm);
   else if(inFen())glassLayers.get(scene)(t,progress,fenFilm);
   else if(inIron())ironLayers.get(scene)(t,progress,ironFilm);
   else if(inWind())skyLayers.get(scene)(t,progress,skyFilm);
   else if(inSnow())frostLayers.get(scene)(t,progress,frostFilm);
   else if(onMountain())spireUpdates.get(scene)(t,progress,stormFilm);
   else if(inHollow())forestUpdates.get(scene)(t,progress,groveFilm);
   else if(onFall())fallUpdates.get(scene)(t,progress,craterFilm);
   else if(scene==='reef')moonUpdates.get(scene)(t,progress,ebb);
   else if(onBay())bayUpdates.get(scene)(t,film);
   else if(atLodge()){lodgeSky.visible=true;lodgeSky.position.copy(cam.position);lodgeTick(t,cam,progress)}
   else if(atWick())lampTick(t,cam);
   else if(onBeachCafe())cafeTick?.(t,cam);
   else if(onAscent())updateAscent(t,ascentFilm3);
   else if(onPetal())updatePetal(t,petalFilm);
   else if(onRift())updateRift(t,riftFilm);
   else if(onTrench())updateTrench(t,trenchFilm);
   else if(onShoals())updateShoals(t,shoalFilm);
   else if(onStrait())updateStrait(t,straitFilm);
   else if(onMarsh())updateMarsh(t,marshFilm);
   else if(onFoundry())updateFoundry(t,runFilm);
   else if(atCloud())updateCloud(t,airFilm);
   else if(atAurora())updateAurora(t,iceFilm);
   else if(atCopper())updateCopper(t,railFilm);
   else if(atFern())updateFern(t,fernAge);
   else if(atCut())updateCut(t,clearAge);
   else if(atSteps())updateSteps(t,burst);
   else if(atPier()){
    const t=reduced?0:time,s=progress.roads.pier,gate=nextGate();
    updatePier(t,!!s.power,pier.outage(),gate,pier.jammed());
    updateProps(t,gate,pier.hidden(),s,cam)
   }else{
   beacons.forEach((a,i)=>{a.material.color.setHex(progress.lit.includes(i)?0x27f6c8:0xffbb18);if(!reduced){a.position.y=1.4+.12*sin(time*3+i);a.rotation.y=time*1.45}});
   for(const [id,m] of loot)m.visible=!progress.field.stamps.includes(id);
   const burning=quay.burning(),out=modal?.type==='quayClear';
   flames.forEach((f,i)=>{f.visible=burning||out;if(f.visible){const a=out?max(0,1-(now-modal.started)/1600):1;f.scale.set(a,a*(reduced?1:1+.28*sin(time*9+i*5.7)),a)}})
 }
 }
 if(fallRoom(scene))fallUpdates.get(scene)(t,progress,cam);
 if(moonRoom(scene))moonUpdates.get(scene)(t,progress,filmPart?cinema:-1);
 for(const a of actors.values())a.obj.visible=a.shadow.visible=false;
 hero=put('me',()=>people3.makeHero(localLook),x,z,player.dir,moveStrength,cycle,.92);
 hero.userData.setDiveGear?.(onTrench());
 const chosen=pals.choice||activeLead(),lead=chosen?.name,rad=!!chosen?.radiant;
 const buddy=lead?'buddy-'+lead+rad:'';
 if(currentBuddy!==buddy){
   const old=actors.get(currentBuddy);
   if(old){stage.remove(old.obj,old.shadow);actors.delete(currentBuddy);pals.drop(old.obj)}
   currentBuddy=buddy
 }
 buddyHit=null;
 let [fx,fz]=interpolate(follower,player);
 if(lead&&hypot(fx-x,fz-z)>.23){
   const idleDir=atan2(fx-x,fz-z);
   const greeting=!step&&time-callTime<.8;
   put(buddy,()=>partner(lead,rad),fx,fz,step?facing(follower,player):greeting?idleDir:follower.dir,moveStrength,cycle*1.07,rad?.82:.767);
   const mid=new T.Vector3(fx,.664,fz).project(cam),foot=new T.Vector3(fx,.082,fz).project(cam);
   if(mid.z<1)buddyHit={x:(1+mid.x)*W*.5,y:(1-mid.y)*H*.5,r:clamp(abs(mid.y-foot.y)*H*.58,23,62)}
 }
 if(progress.stage&&guideTile){
  const dest=step?.guideTo||guideTile,[gx,gz]=lead?interpolate(guideTile,dest):[fx,fz];
  if(hypot(gx-x,gz-z)>.23&&(!lead||hypot(gx-fx,gz-fz)>.24))put('guidepet',()=>partner('Tideclaw',false),gx,gz,dest.dir,moveStrength,cycle*1.12,.646)
 }
 if(scene==='coast'||scene==='ember'||scene==='wood'||scene==='spire'||scene==='pass'||scene==='reach'||scene==='iron'&&!ironShot||scene==='fen'&&!fenShot||scene==='dusk'&&!portShot)for(const p of visibleHerd()){
  if(hypot(p.x-x,p.y-z)>23)continue;
  const pt=wildPoint(p),wx=(pt.x-8)/16,wz=(pt.y-12)/16;
  put('wild-'+p.kind,()=>partner(p.kind,false),wx,wz,hypot(wx-x,wz-z)<2.4?atan2(wx-x,wz-z):p.dir,pt.walk?1:0,time*7.89,1.14)
 }
 if(scene==='shrine'&&(progress.crest||filmPart)){
  const u=filmPart==='rise'?smooth(cinema/1.76):1;
  const guardian=put('anchorKeeper',()=>partner('Abyssalord',false),9,8,PI,0,0,2.47);
  guardian.position.y=.22+sin(t*2)*.105-3.25*(1-u);
  actors.get('anchorKeeper').shadow.visible=false
 }
 if(scene==='heart'){
  const intro=craterFilm?.kind==='fallCard'&&craterFilm.page==='boss';
  const g=put('tyrant',()=>partner('Infernodrake',false),10,8,PI,0,0,2.72);
  g.position.y=.109+.06*sin(t*2)+(intro&&!reduced?.43*sin(PI*clamp(craterFilm.age/1.68,0,1)):0);
  if(intro){
   for(const id of ['me',buddy,'guidepet']){
    const a=actors.get(id);if(a)a.obj.visible=a.shadow.visible=false
   }
  }
 }
 // The snared creature turns towards the open path as the roots recede.
 if(atFern()&&((fern.tangled()&&progress.roads.fern.trace===2)||fernAge>=0&&fernAge<3.72)){
  const k=clamp((fernAge-.64)/2.98,0,1),run=k*k*(2-k),turn=smooth(fernAge/1.18);
  const beast=put('briarRescue',()=>partner('Briarhorn',false),69+run*12.2,37-3.49*smooth(k/.83),2.11+3.0*turn,min(1,k*7),t*14,1.78);
  beast.position.y+=k>0?.117*abs(sin(t*14)):.018*abs(sin(t*2.5));
  if(caught){
   for(const id of ['me',buddy,'guidepet']){
    const a=actors.get(id);if(a)a.obj.visible=a.shadow.visible=false
   }
  }
 }
 if(scene==='root'){
  const g=put('oakGuardian',()=>window.makeOakGuardian3(batch),11,8,PI,0,0,2.79);
  g.position.y=.084+.012*sin(t*2)+(oakIntro&&!reduced?.23*sin(PI*clamp(groveFilm.age/1.4,0,1)):0);
  if(oakIntro){
   for(const id of ['me',buddy,'guidepet']){
    const a=actors.get(id);if(a)a.obj.visible=a.shadow.visible=false
   }
  }
 }
 if(atCopper()&&((copper.fault()&&progress.roads.copper.trace===2)||sparkAge>=0&&sparkAge<3.49)){
  // From the switch to the fourth bridge, tracing the grade of the rails.
  const k=clamp((sparkAge-1.04)/2.44,0,1),u=k*k*(2-k),turn=smooth((sparkAge-.25)/1.09);
  const beast=put('ferravexRescue',()=>partner('Ferravex',false),71+u*10.95,43-u*5.48,1.97+3.83*turn,min(1,k*7),t*14,1.98);
  beast.position.y+=(k>0?.099*abs(sin(t*14)):0);
  if(wedged)for(const id of ['me',buddy,'guidepet']){
    const a=actors.get(id);if(a)a.obj.visible=a.shadow.visible=false
  }
 }
 if(scene==='summit'){
  const k=raptorIntro&&!reduced?1-smooth(stormFilm.age/1.42):0;
  const g=put('summitKeeper',()=>partner('Thundoraptor',false),11,8+.73*k,PI-.12,0,0,2.82);
  g.position.y=.42+sin(t*2.25)*.137+1.89*k
 }
 if(rodView){
  const ally=sparks.find(k=>progress.sightings.includes(k));
  if(ally){
   const pet=put('charge'+ally,()=>partner(ally,false),rodX,13.73,PI-.32,0,0,1.55);
   pet.position.y+=reduced?0:.41*sin(PI*clamp(stormFilm.age/1.04,0,1))
  }
 }
 if(scene==='spire'&&(!spire.safe()||releaseAge>=0)){
  const k=smooth((releaseAge-.81)/2.46);
  const bug=put('depotMantis',()=>partner('Gearmantis',false),72+4.52*k,32+1.51*k,PI+.95*k,0,0,1.63);
  bug.position.y=.14+.09*abs(sin(t*4))+k*6.24;
  if(k>.32)actors.get('depotMantis').shadow.visible=false
 }
 if(scene==='icevault'){
  const won=progress.ice.won,awake=frostPage==='titan',rest=won&&!awake;
  const rouse=awake?1-smooth(frostFilm.age/1.34):0;
  const keeper=put('keeperIce',()=>partner('Frosttitan',false),rest?6.77:11,rest?8.81:8-1.31*rouse,rest?PI+.63:PI-.13,rouse,t*10,rest?2.19:2.79);
  keeper.position.y+=.18
 }
 if(bell!==null){
  const m=frostSignal();
  if(m&&frostFilm.age<2.34)put('chime'+m,()=>partner(m,false),[8,22,36][bell]-1.16,[11,19,11][bell]+.44,0,0,t*7,1.43)
 }
 if(scene==='eye'){
  const rising=skyPage==='guardian'?1-smooth(skyFilm.age/1.33):0;
  const keeper=put('stormKeeper',()=>partner('Tempestalon',false),11,7.45-rising*.87,PI-.093,rising,t*7,2.87);
  keeper.position.y+=.17+rising*.62
 }
 if(fenType==='capSong'){
  const s=fenFilm.east?1:-1,k=smooth(fenFilm.age/.78);
  const pet=put('cap-bell-'+s,()=>partner(toxicKinds[+fenFilm.east],false),24+s*(16-(3.1-.53*k)),14.57,-s*1.156,.42*(1-k),t*8,1.76);
  pet.position.y=.06+.52*sin(PI*k)
 }
 if(vaultShot||springShot||kilnShot||quietShot&&!arriving&&qk!=='clockArrival'||ascentShot||petalShot||riftShot||trenchShot||islandShot&&!dawn||shoalShot||portShot||straitShot||fenShot||marshShot||ironShot||runShot||skyShot||airShot||frostShot||rodView||raptorIntro||powerView||iceShot&&icePage!=='call'){
  for(const id of ['me',buddy,'guidepet']){
   const a=actors.get(id);if(a)a.obj.visible=a.shadow.visible=false
  }
 }
 if(scene==='archive'&&!progress.deep.won&&(!quietShot||qKey==='abyss')){
   const keeper=put('abyss-guardian',()=>{
     const obj=partner('Abyssalord',false);
     const ext=new T.Box3().setFromObject(obj).getSize(new T.Vector3());
     obj.scale.multiplyScalar(min(6.6/ext.x,4.45/ext.y)/3);
     return obj
   },37,10,PI+.22*sin(t*.64),.18,t*4,3);
   keeper.position.y=.38+.09*sin(t*1.7)
 }
 if(kType==='bellWake'){
  const u=kilnFilm3.age,v=u>1.08&&u<2.84?Math.sin((u-1.08)*PI/.59)**2:0;
  const m=put('bell-knocker',()=>partner('Tideclaw',false),78.67+v*.32,29.6,1.23,v,t*7,1.34);
  m.position.y=.02+.43*v
 }
 if((atVault||scene==='awakening'&&lightActive()&&z<22&&abs(x-36)<15)&&(!vaultShot||keeper16)&&!(atVault&&cam.position.z<11.9&&abs(cam.position.x-13)<4.2&&player.y>=13)){
   const center=atVault?{x:13,y:8.6}:toCitadel(13,8.6);
   const freed=progress.finale.won;
   const kraken=put('skyKrakenor',()=>partner('Krakenor',false),center.x,center.y,atVault?PI:PI*1.5,0,t*5,3.65);
   kraken.position.y=freed?1+.15*sin(t*1.6):.38;
   actors.get('skyKrakenor').shadow.visible=false
 }
 // Keep the café team in sight from either boardwalk.
 const lodgeBank=shoreEdges[activeScene]&&coastOffsets.get('skyLodge');
 if(lodgeBank)for(const v of lodgeCrew)if(v.type==='person'){
  put('person-'+v.kind,()=>people3.makeNPC(v.skin),v.x+lodgeBank.offsetX,v.y+lodgeBank.offsetZ,'down',0,time*8,.92)
 }
 const counter=shoreEdges[activeScene]&&coastOffsets.get('wickHouse');
 if(counter)for(const v of lampCast)if(v.type==='person'){
  put('person-'+v.kind,()=>people3.makeNPC(v.skin),v.x+counter.offsetX,v.y+counter.offsetZ,'down',0,time*8,.92)
 }
 const terrace=shoreEdges[activeScene]&&coastOffsets.get('beachCafe');
 if(terrace)for(const v of cafeObjects())if(v.type==='person'){
  put('person-'+v.kind,()=>people3.makeNPC(v.skin),v.x+terrace.offsetX,v.y+terrace.offsetZ,'down',0,time*8,.92)
 }
 const pcs=beings().concat(localPeople());
 if(atVault&&lightActive()&&!vaultShot&&!previewMode)pcs.push({...lightKeeper,...toVault(lightKeeper.x,lightKeeper.y),dir:'left'});
 if(scene==='sourcehall'&&postActive()&&!vision){
  for(const o of postCrew)pcs.push({...o,x:o.x-springSeam.x,y:o.y-springSeam.z})
 }
 for(const p of pcs){
  const dist=hypot(p.x-x,p.y-z);if(dist>19)continue;
  const pos=p.walker?quay.pose(p):null;
  const nx=pos?(pos.x-8)/16:p.x,nz=pos?(pos.y-12)/16:p.y;
  const dir=dist<3.25?atan2(nx-x,nz-z):p.dir||'down';
  if(atLodge()||atWick()||onBeachCafe()){
   put('person-'+p.kind,()=>people3.makeNPC(p.skin),nx,nz,dir,0,time*8,.92);continue
  }
  if(p.wildPier||p.kind==='fisher'&&(!progress.rang||film>=0))continue;
  if(inFinale()){
   if(vaultShot&&p.kind!==finalTalk?.kind)continue;
   if(p.kind==='escapee'){put('last-tempestalon',()=>partner('Tempestalon',false),nx,nz,atan2(nx-x,nz-z),0,t*5,1.62);continue}
   const key=({lightKeeper:'eira',skyLyra:'lyra',skyRiven:'riven',clinic:'sky_medic',supplies:'sky_merchant',residentA:'port_nico',residentB:'port_ves'})[p.kind]||p.kind;
   put('citadel-'+key,()=>people3.makeNPC(key),nx,nz,finalTalk?PI:dir,0,t*8,.98);continue
  }
  if(inOrigin()){
   if(springShot&&p.kind!==springTalk?.kind)continue;
   if(p.kind==='escapee'){put('spring-scorpionyx',()=>partner('Scorpionyx',false),nx,nz,atan2(nx-x,nz-z),0,t*5,1.58);continue}
   const key=({postEda:'eira',postNeri:'merchant',springLyra:'lyra',springRiven:'riven',clinic:'sky_medic',supplies:'sky_merchant',residentA:'port_nico',residentB:'port_ves'})[p.kind]||p.kind;
   put('spring-'+key,()=>people3.makeNPC(key),nx,nz,springTalk?PI:dir,0,t*8,.98);continue
  }
  if(inKiln()){
   if(kilnShot&&p.kind!==kilnTalk?.kind)continue;
   if(p.kind==='escapee'){put('kiln-bouldrake',()=>partner('Bouldrake',false),nx,nz,atan2(nx-x,nz-z),0,t*5,1.58);continue}
   const key=({kilnCinder:'cinder',kilnRiven:'riven',clinic:'sky_medic',supplies:'sky_merchant',residentA:'port_nico',residentB:'port_ves'})[p.kind]||p.kind;
   put('kiln-'+key,()=>people3.makeNPC(key),nx,nz,kilnTalk?PI:dir,0,t*8,.98);continue
  }
  if(inDeep()){
   if(quietShot&&!arriving&&qk!=='clockArrival'&&p.kind!==deepTalk?.kind)continue;
   if(p.kind==='escapee'){put('deep-riptalon',()=>partner('Riptalon',false),nx,nz,atan2(nx-x,nz-z),0,t*5,1.6);continue}
   const key=({deepMarina:'marina',deepRiven:'riven',memoryLyra:'lyra',clinic:'sky_medic',supplies:'sky_merchant',residentA:'port_nico',residentB:'port_ves'})[p.kind]||p.kind;
   put('quiet-'+key,()=>people3.makeNPC(key),nx,nz,deepTalk?PI:dir,0,t*8,.98);continue
  }
  if(inStar()){
   if(islandShot&&!dawn&&p.kind!==isleTalk?.kind)continue;
   if(p.kind==='escapee'){put('isles-nebuloom',()=>partner('Nebuloom',false),nx,nz,atan2(nx-x,nz-z),0,t*5,1.63);continue}
   const key=({starIona:'iron_iona',starRiven:'riven',clinic:'sky_medic',supplies:'sky_merchant',residentA:'port_nico',residentB:'port_ves'})[p.kind]||p.kind;
   put('isle-'+key,()=>people3.makeNPC(key),nx,nz,isleTalk?PI:dir,0,t*8,.98);continue
  }
  if(inDusk()){
   if(portShot&&(!portTalk||p.kind!==portTalk.kind))continue;
   if(p.kind==='escapee'){put('port-escape',()=>partner('Smokewraith',false),nx,nz,atan2(nx-x,nz-z),0,0,1.56);continue}
   const key=({portMarina:'marina',portIona:'iron_iona',clinic:'sky_medic',supplies:'sky_merchant',residentA:'strait_ada',residentB:'strait_faye'})[p.kind]||p.kind;
   put('harbour-'+key,()=>people3.makeNPC(key),nx,nz,portTalk?PI:dir,0,t*8,.986);continue
  }
  if(inFen()){
   if(fenShot&&(!terraTalk||p.kind!=='fenTerra'))continue;
   if(p.kind==='escapee'){put('fen-escape',()=>partner('Mourveil',false),nx,nz,atan2(nx-x,nz-z),0,0,1.52);continue}
   const key=({fenTerra:'terra',fenRiven:'riven',fenIona:'iron_iona',clinic:'sky_medic',supplies:'sky_merchant',residentA:'fenDiver',residentB:'fenPorter'})[p.kind]||p.kind;
   put('fen-'+key,()=>people3.makeNPC(key),nx,nz,terraTalk?PI:dir,0,t*8,.982);continue
  }
  if(inIron()){
   if(ironShot&&(!stationTalk||p.kind!=='railSora'))continue;
   if(p.kind==='escapee'){put('iron-escape',()=>partner('Venomcoil',false),nx,nz,atan2(nx-x,nz-z),0,0,1.42);continue}
   const key=({railSora:'sky_sora',ironRiven:'riven',clinic:'sky_medic',supplies:'sky_merchant',residentA:'iron_baker',residentB:'iron_clerk'})[p.kind]||p.kind;
   put('rails-'+key,()=>people3.makeNPC(key),nx,nz,stationTalk?PI:dir,0,t*8,.97);continue
  }
  if(inWind()){
   if(p.kind==='escapee'){
    put('stormBeast',()=>partner('Thundermaw',false),nx,nz,atan2(nx-x,nz-z),0,0,1.48);continue
   }
   const key=({sora:'sky_sora',windRiven:'riven',clinic:'sky_medic',supplies:'sky_merchant',residentA:'sky_dockhand',residentB:'sky_pilot'})[p.kind]||p.kind;
   put('wind-'+key,()=>people3.makeNPC(key),nx,nz,dir,0,t*8,.97);continue
  }
  if(inSnow()){
   if(p.kind==='escapee'){
    put('freightBeast',()=>partner('Tremormaw',false),nx,nz,atan2(nx-x,nz-z),0,0,1.55);continue
   }
   const key=({snowRiven:'ghostRiven',clinic:'polarClinic',supplies:'polarVendor',residentA:'polarWest',residentB:'polarEast'})[p.kind]||p.kind;
   const gaze=focusOnRival?.kind===p.kind?atan2(nx-cam.position.x,nz-cam.position.z):dir;
   put('polar-'+key,()=>people3.makeNPC(key),nx,nz,gaze,0,t*8,.97);continue
  }
  if(scene==='spire'&&p.local){
   if(p.kind!=='escapee'){
    const key=({clinic:'stormMedic',supplies:'stormVendor',residentA:'stormPassenger',residentB:'stormKeeper'})[p.kind];
    if(key)put(key,()=>people3.makeNPC(key),nx,nz,dir,0,time*8,.93)
   }
   continue
  }
  if(scene==='wood'&&p.kind==='escapee'){
   put('nurseryBlaze',()=>partner('Blazetail',false),nx,nz,atan2(nx-x,nz-z),0,0,1.51);continue
  }
  if(scene==='wood'&&p.local){
   const key=({clinic:'hollowMedic',supplies:'hollowVendor',residentA:'hollowResidentA',residentB:'hollowResidentB'})[p.kind]||p.kind;
   put(key,()=>people3.makeNPC(key),nx,nz,dir,p.to?1:0,time*8,.92);continue
  }
  if(scene==='ember'&&p.kind==='escapee'){
   put('railClaw',()=>partner('Cragclaw',false),nx,nz,atan2(nx-x,nz-z),0,0,1.55);continue
  }
  if((scene==='ember'&&p.local)||(scene==='smithy'&&p.kind==='anvil')){
   const key=({clinic:'fallMedic',supplies:'fallVendor',residentA:'fallResidentA',residentB:'fallResidentB',anvil:'fallSmith'})[p.kind]||p.kind;
   put(key,()=>people3.makeNPC(key),nx,nz,dir,p.to?1:0,time*8,.92);continue
  }
  if(scene==='reef'&&p.kind==='escapee'){
   put('reefFin',()=>partner('Reefrazor',false),nx,nz,atan2(nx-x,nz-z),0,0,1.63);
   continue
  }
  if(scene==='reef'&&p.kind.startsWith('resident')){
   const key='moonResident'+p.kind.slice(-1);
   put(key,()=>people3.makeNPC(key),nx,nz,dir,p.to?1:0,time*8,.92);continue
  }
  if(scene==='coast'&&p.kind==='escapee'){
   put('towerStormvex',()=>partner('Stormvex',false),nx,nz,atan2(nx-x,nz-z),0,0,1.52);
   continue
  }
  if(scene==='coast'&&p.kind.startsWith('resident')){
   const key='coastResident'+p.kind.slice(-1);
   put(key,()=>people3.makeNPC(key),nx,nz,dir,0,0,.92);continue
  }
  if(onAscent()){
   if(ascentShot||p.x>=nextGate())continue;
   const key=p.kind.startsWith('roadRival')?'ascentGuard'+p.n:p.kind==='dawn_riven'?'riven':p.kind;
   put('ascent-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':p.y>58?'up':'down',0,t*8,.983);continue
  }
  if(onPetal()){
   if(petalShot||p.x>=nextGate())continue;
   const key=p.kind.startsWith('roadRival')?'petalGuard'+p.n:p.kind;
   put('petal-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':p.y>58?'up':'down',0,t*8,.977);continue
  }
  if(onRift()){
   if(riftShot||p.x>=nextGate())continue;
   const key=p.kind.startsWith('roadRival')?'riftGuard'+p.n:p.kind;
   put('rift-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':p.y>55?'up':'down',0,t*8,.977);continue
  }
  if(onTrench()){
   if(trenchShot||p.x>=nextGate())continue;
   const key=p.kind.startsWith('roadRival')?'trenchGuard'+p.n:p.kind;
   put('trench-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':p.y>55?'up':'down',0,t*8,.976);continue
  }
  if(onShoals()){
   if(shoalShot||p.x>=nextGate())continue;
   const key=p.kind.startsWith('roadRival')?'shoalGuard'+p.n:p.kind;
   put('shoal-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':p.y>56?'up':'down',0,t*8,.976);continue
  }
  if(onStrait()){
   if(straitShot)continue;
   const key=p.kind.startsWith('roadRival')?'straitGuard'+p.n:p.kind;
   put('strait-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':'down',0,t*8,.972);continue
  }
  if(onMarsh()){
   if(marshShot)continue;
   const key=p.kind.startsWith('roadRival')?'marshGuard'+p.n:p.kind;
   put('marsh-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':'down',0,t*8,.972);continue
  }
  if(onFoundry()){
   if(runShot)continue;
   const key=p.kind.startsWith('roadRival')?'runGuard'+p.n:p.kind;
   put('foundry-'+key,()=>people3.makeNPC(key),nx,nz,dist<3.25?dir:p.kind.startsWith('roadRival')?'left':'down',0,t*8,.972);continue
  }
  if(atCloud()){
   const key=p.kind.startsWith('roadRival')?'cloudRival'+p.n:p.kind;
   put('sky-'+key,()=>people3.makeNPC(key),nx,nz,dir,0,t*8,.972);continue
  }
  if(atAurora()){
   const key=p.kind.startsWith('roadRival')?'auroraRival'+p.n:p.kind;
   const close=iceShot&&icePage!=='call'&&dist<3;
   const facing=close?atan2(nx-cam.position.x,nz-cam.position.z):dir;
   put('spine-'+key,()=>people3.makeNPC(key),nx,nz,facing,0,time*8,.96);continue
  }
  if(atCopper()){
   if(p.kind==='copperBeast')continue;
   if(p.kind.startsWith('roadRival')){
    const key='copperRival'+p.n;
    put(key,()=>people3.makeNPC(key),nx,nz,dir,0,0,.96);continue
   }
   if(p.kind==='copperEngineer'&&sparkAge>=0){
    const u=smooth(sparkAge/1.31)*smooth((3.56-sparkAge)/1.21);
    put('person-copperEngineer',()=>people3.makeNPC('copperEngineer'),nx+3.64*u,nz-1.13*u,-1.21,abs(sparkAge-1.83)>.55?1:0,t*12,.94);continue
   }
  }
  if(atFern()){
   if(p.kind==='fernBeast')continue;
   if(p.kind.startsWith('roadRival')){
    const key='fernRival'+p.n;
    put(key,()=>people3.makeNPC(key),nx,nz,dir,0,0,.96);continue
   }
   if(p.kind==='fernGuide'&&fernAge>=0){
    const u=smooth(fernAge/1.37)*smooth((3.88-fernAge)/1.39);
    put('person-fernGuide',()=>people3.makeNPC('fernGuide'),nx+3.54*u,nz-1.79*u,fernAge>2.53?1.97:-1.28,abs(fernAge-1.94)>.61?1:0,t*11,.92);continue
   }
  }
  if(atCut()){
   if(p.kind==='cutBeast')continue;
   if(p.kind.startsWith('roadRival')){
    const key='cutRival'+p.n;
    put(key,()=>people3.makeNPC(key),nx,nz,dir,0,0,.96);continue
   }
  }
  if(atSteps()){
   if(p.kind==='stepsBeast'){
    put('stepsBeast',()=>partner('Coralith',false),nx,nz,atan2(nx-x,nz-z),0,0,1.58);
    continue
   }
   if(p.kind.startsWith('roadRival')){
    const key='stepsRival'+p.n;
    put(key,()=>people3.makeNPC(key),nx,nz,dir,0,0,.96);
    continue
   }
  }
  if(p.kind==='pierVolt'){
   if(!pier.hidden())put('pierVolt',()=>partner('Voltrix',false),nx,nz,atan2(nx-x,nz-z),0,0,1.235);
   continue
  }
  if(p.kind==='labGuide')put('guidepet',()=>partner('Tideclaw',false),nx,nz,dir,0,0,.79);
  else if(p.kind==='escapee')put('cub',()=>partner('Cindercub',false),nx,nz,dir,0,0,1.15);
  else put('person-'+p.kind,()=>people3.makeNPC(p.kind),nx,nz,dir,p.to?1:0,time*8,.92)
 }
 const next=objectFor(objective().target);
 let target=routeTarget||next;
 if(!routeTarget&&next?.kind==='sourceGate'&&postActive()&&player.y<19)target={x:34,y:8};
 halo.visible=!!target&&!modal;
 if(target){halo.position.set(target.x,.124,target.y);halo.scale.setScalar(reduced?1:.96+.085*sin(time*4))}
 r.render(stage,cam);
}
function render3(){
 if(!supports()||!W||!H)return false;
 if(wardrobe)return true;
 try{
  if(layerId()!==activeScene)setWorld();
  if(inFinale()&&modal?.type==='dawnFilm'){
   if(prevW!==W||prevH!==H)sizeCanvas();
   if(!homeward)homeward=window.makeCitadelHome({batch,partner,people3});
   homeward(r,cam,reduced?8:max(0,(now-modal.started)/1000),W,H,progress.finale.choice==='sea',localLook,activeLead());
   settle=true;return true
  }
  hitScene();return true
 }catch(err){
  console.error('Genesis City',err);live=false;display.style.visibility='hidden';stopGesture();toast('Switched to city map');return false
 }
}
function stopGesture(){orbit=stick=null;padDir=''}
function tick(dt){
 if(modal||wardrobe)stopGesture();
 time=now/1000;
 moveStrength=mix(moveStrength,step?1:0,min(1,dt/92));
 cycle+=moveStrength*dt*.018;
}
function direction(key){
 if(!supports())return key;
 if(wardrobe)return '';
 if(!key)return '';
 const [sx,sz]=stick&&padDir?[stick.dx,stick.dz]:dirs[key]||[0,0];
 const dx=cos(angle)*sx-sin(angle)*sz,dz=sin(angle)*sx+cos(angle)*sz;
 if(!dx&&!dz)return '';
 const u=abs(dx),v=abs(dz),alongX=dx<0?'left':'right',alongZ=dz<0?'up':'down';
 if(min(u,v)<max(u,v)*.31)return u>v?alongX:alongZ;
 const okX=walkable(player.x+Math.sign(dx),player.y),okZ=walkable(player.x,player.y+Math.sign(dz));
 if(okX!==okZ)return okX?alongX:alongZ;
 pointer+=u/(u+v);if(pointer>=1){pointer-=1;return alongX}return alongZ
}
function joystick(x,y){
 const pad=padInfo(),dx=x-pad.x,dz=y-pad.y,len=hypot(dx,dz);
 const r=min(pad.r*.66,len);
 stick.dx=len>9?r*dx/len:0;stick.dz=len>9?r*dz/len:0;
 padDir=len>9?'up':''
}
function click(x,y,id){
 if(wardrobe)return;
 const action=buttons.slice().reverse().find(q=>x>=q.x&&x<=q.x+q.w&&y>=q.y&&y<=q.y+q.h);
 if(action){action.fn(x,y);draw();return}
 const pad=padInfo();
 if(!desktop()&&!stick&&hypot(x-pad.x,y-pad.y)<pad.r+12){
  stick={id};clearRoute();joystick(x,y);if(!step&&padDir)moveFrame(1);return
 }
 if(!orbit)orbit={id,x,y,a:aim,b:tilt,drag:false}
}
function motion(p,id){
 if(stick?.id===id){joystick(p.x,p.y);return true}
 if(orbit?.id!==id)return false;
 const dx=p.x-orbit.x,dy=p.y-orbit.y;
 if(hypot(dx,dy)>7||orbit.drag){
   orbit.drag=true;guidedDeck=null;
   if(outdoors())aim=orbit.a-dx*4.28/min(660,W);
   tilt=clamp(orbit.b+dy*1.72/H,outdoors()?.22:.55,1.22)
 }
 return true
}
function up(e){
 if(stick?.id===e.pointerId){stick=null;padDir=''}
 if(orbit?.id===e.pointerId){
  const q=orbit;orbit=null;
  if(e.type==='pointerup'&&!modal&&!q.drag&&!wardrobe&&!chartHost.paused)select(q.x,q.y)
 }
}
function key(e){
 if(wardrobe)return true;
 if(!supports()||modal||e.ctrlKey||e.metaKey||e.altKey||chartHost.paused)return false;
 if(outdoors()&&['z','x'].includes(e.key.toLowerCase())){
  aim+=(e.key.toLowerCase()==='x'?1:-1)*PI/12;return true
 }
 if(e.key.toLowerCase()==='b'&&!e.repeat){companions();return true}
 if(e.key.toLowerCase()==='c'){centre();return true}
 return false
}
function centre(){aim=0;tilt=outdoors()?.56:.73}
function questCamera(q){
 const link=shorePath(q.target);
 if(link){aim=link.kind==='petalGate'&&player.y<56?PI:link.sign*1.38;tilt=.455;return}
 if(!onRoute()&&!onBay()&&!onFall()&&!inHollow()&&!onMountain()&&!inSnow()&&!inWind()&&!inIron()&&!inFen()&&!inDusk()&&!inStar()&&!inDeep()&&!inKiln()&&!inOrigin()&&!inFinale())return centre();
 const o=objectFor(q.target);
 if(o)aim=atan2(o.x-player.x,player.y-o.y);
 tilt=.48
}
function select(x,y){
 if(modal||!supports())return;
 if(buddyHit&&hypot(x-buddyHit.x,y-buddyHit.y)<buddyHit.r)return callBuddy();
 const hitObj=frontTap.find(a=>abs(x-a.x)<a.w&&y<a.y+12&&y>a.y-a.h);
 if(hitObj)return walkTo(hitObj.o,hitObj.o);
 ray.setFromCamera({x:2*x/W-1,y:1-2*y/H},cam);
 if(!ray.ray.intersectPlane(plane,focus))return;
 let a=Math.round(focus.x),b=Math.round(focus.z);
 let o=objects().find(v=>v.x===a&&v.y===b);
 if(o)return walkTo(o,o);
 if(inFinale()&&tapLight(a,b))return;
 if(inOrigin()&&springDeckClick(a,b))return;
 if(shoreClick(a,b))return;
 if(lampBend(a,b))return lampLock()?toast(lampLock(),3000):walkTo(loc(a,b));
 if(a>=0&&b>=0&&a<world.W&&b<world.H)walkTo(loc(a,b))
}
// Re-read the saved profile after a menu visit, including edits made
// through the main profile screen. Drop the old actor's GPU buffers.
function refreshLook(){
 if(!localLook||!stage)return;
 const next=appearance();
 if(Object.keys(next).every(k=>next[k]===localLook[k]))return;
 localLook=next;
 const a=actors.get('me');
 if(a){stage.remove(a.obj,a.shadow);actors.delete('me');pals.drop(a.obj)}
}
function edit(){
 if(wardrobe)return;
 if(modal)closePanel();
 pause();stopGesture();wardrobe=true;
 function done(){wardrobe=false;screenEl.focus({preventScroll:true});draw()}
 try{
  people3.edit(localLook||appearance(),look=>{
   try{
    if(chartHost.saveLook?.(people3.toProfile(look))){
     refreshLook();drawActor.refreshHero?.();toast(localLook.name+' · Seeker saved')
    }else toast('Outfit could not be saved. Check your profile and try again.')
   }finally{done()}
  },done)
 }catch(e){console.error(e);toast('Wardrobe unavailable');done()}
}

const navy='#10233df0',line='#88c5daaa',sunny='#ffda76',teal='#8af5db';
function markers(q){
 const next=objectFor(q.target);
 const items=objects().map(o=>({o,d:hypot(o.x-player.x,o.y-player.y),main:next&&next.x===o.x&&next.y===o.y&&next.type===o.type}));
 items.sort((a,b)=>Number(!!b.main)-Number(!!a.main)||a.d-b.d);
 const labels=[];frontTap=[];
 for(const {o,d,main} of items){
  const building=o.type==='building',person=o.type==='person'||o.walker,portal=o.type==='exit';
  if(portal||onRoute()&&o.x>=nextGate())continue;
  // Keep an exit behind the camera's subject from labelling the guardian ahead.
  if((o.kind==='ascentGate'||atLodge()||onAscent()&&o.kind==='westRoad')&&
     (o.x-player.x)*sin(angle)-(o.y-player.y)*cos(angle)<-.27)continue;
  if(lightGate(o.kind)&&((o.x-player.x)*sin(angle)-(o.y-player.y)*cos(angle)<.1||o.kind==='vaultExit'&&player.x<5||o.kind==='skyDoor'&&player.y<21))continue;
  if((o.kind==='sourceExit'||o.kind==='sourceGate')&&postActive()&&
     (o.x-player.x)*sin(angle)-(o.y-player.y)*cos(angle)<.1)continue;
  if(inDusk()&&!main&&d>1.3&&['straitBack','gangway','stairs','portDown','portUp'].includes(o.kind)&&
     (o.x-player.x)*sin(angle)-(o.y-player.y)*cos(angle)<-.31)continue;
  if(o.vaultSite&&o.guide&&!lastKnock.known(o)&&distance(player,o)>4)continue;
  if(o.letterSite&&o.guide&&!springLetters.known(o)&&distance(player,o)>4)continue;
  if(o.bellSite&&o.guide&&!firstBell.known(o)&&distance(player,o)>4)continue;
  if(o.quietSite&&o.guide&&!quietMinute.known(o)&&distance(player,o)>4)continue;
  if(o.skySite&&o.guide&&!skyBelow.known(o)&&distance(player,o)>4)continue;
  if(o.port&&o.guide&&!lastFerry.known(o)&&distance(player,o)>4)continue;
  if(inFen()&&!main&&d>1.3&&['fenRail','skiffBack','toRuins'].includes(o.kind)&&
     (o.x-player.x)*sin(angle)-(o.y-player.y)*cos(angle)<-.31)continue;
  if(o.fenHeart&&Number.isInteger(o.n)&&!fenHeart.marked(o)&&distance(player,o)>4)continue;
  if(inIron()&&!main&&d>1.3&&['toTunnel','upShaft','cartBack'].includes(o.kind)&&
     (o.x-player.x)*sin(angle)-(o.y-player.y)*cos(angle)<-.31)continue;
  if(o.dawnWay&&o.kind.startsWith('dawnFeather')&&distance(o,player)>4&&!dawnAscent.marked(o))continue;
  if(o.petalWay&&o.kind.startsWith('petalPearl')&&distance(o,player)>4&&!moonpetalWay.marked(o))continue;
  if(o.rift&&o.kind.startsWith('riftStamp')&&distance(o,player)>4&&!cinderfallRift.marked(o))continue;
  if(o.trench&&o.kind.startsWith('trenchPearl')&&distance(o,player)>4&&!pearlTrench.marked(o))continue;
  if(o.shoal&&o.kind.startsWith('shoalStar')&&distance(o,player)>4&&!mirrorShoals.marked(o))continue;
  if(o.strait&&o.kind.startsWith('straitToken')&&distance(o,player)>4&&!beaconStrait.marked(o))continue;
  if(o.marsh&&Number.isInteger(o.n)&&distance(o,player)>4&&!lanternMarsh.marked(o))continue;
  if(o.foundry&&Number.isInteger(o.n)&&distance(o,player)>4&&!foundryRun.marked(o))continue;
  if(o.cloud&&o.kind.startsWith('skyKit')&&abs(o.x-player.x)+abs(o.y-player.y)>4&&!cloudwalk.visible(o))continue;
  if(o.aurora&&o.kind.startsWith('iceStar')&&abs(o.x-player.x)+abs(o.y-player.y)>3&&
    !progress.roads.aurora.rivals.includes(['fen','mari','kit','orin','vale'][Math.floor(o.n/3)]))continue;
  if(o.ironRail&&Number.isInteger(o.n)&&!ironRail.marked(o)&&distance(player,o)>4)continue;
  if(o.skyreach&&Number.isInteger(o.n)&&!skyreach.marked(o)&&distance(player,o)>=5)continue;
  if(o.frost&&Number.isInteger(o.n)&&!frostlock.marked(o)&&distance(player,o)>=5)continue;
  if(o.spire&&o.kind.startsWith('shard')&&!progress.storm.array.lit.includes(scene)&&d>2.5)continue;
  if(o.hollow&&o.kind.startsWith('amber')&&!progress.wood.hollow.chimes&&d>2.45)continue;
  if(o.fall&&o.kind.startsWith('glass')&&!progress.fire.fall.lens&&d>2.4)continue;
  if(d>22||!main&&d>(building?13:o.type==='wild'?11:onRoute()||onBay()?8:person?5.2:7))continue;
  const name=o.kind==='fisher'&&!progress.rang?'Mooring note':o.kind==='tideKite'?'Lost kite':o.type==='wild'?o.kind:o.kind?.startsWith('tideBuoy')?'Signal buoy':o.name||names[o.kind]||({beacon:'Relay',treasure:'Search',fountain:'Fountain'})[o.type]||o.action;
  if(!name)continue;
  const h=(inFinale()?vaultHeight[o.kind]||(o.guide?1.65:0):0)||(onAscent()?({westRoad:4.41,eastRoad:4.41,roadNote:2.74})[o.kind]||(o.kind?.startsWith('dawnFeather')?1.81:o.kind?.startsWith('dawnHalt')?4.54:o.kind?.startsWith('dawnStop')?ascentHeights[o.n]:0):0)||(inOrigin()?springHeights[o.kind]||(o.kind?.startsWith('landing')?4.62:o.guide?1.6:0):0)||(onPetal()?({westRoad:3.82,eastRoad:3.82,roadNote:2.91})[o.kind]||(o.kind?.startsWith('petalPearl')?1.65:o.kind?.startsWith('petalHalt')?4.36:o.kind?.startsWith('petalStop')?petalHeights[o.n]:0):0)||(inKiln()?kilnHeights[o.kind]||(o.guide?1.6:0):0)||(onRift()?({westRoad:3.9,eastRoad:4.26,roadNote:3.05})[o.kind]||(o.kind?.startsWith('riftStamp')?1.53:o.kind?.startsWith('riftHalt')?4.16:o.kind?.startsWith('riftStop')?riftHeights[o.n]:0):0)||(inDeep()?quietHeights[o.kind]||(o.guide?1.6:0):0)||(onTrench()?({trenchStop0:4.32,trenchStop1:4.31,trenchStop2:5.51,trenchStop3:5.26,trenchStop4:5.76,trenchStop5:4.73,trenchStop6:5.43,trenchStop7:6.49,trenchStop8:6.36,westRoad:3.31,eastRoad:3.31,roadNote:3.54})[o.kind]||(o.kind?.startsWith('trenchPearl')?1.55:o.kind?.startsWith('trenchDock')?3.94:0):0)||(inStar()?isleHeights[o.kind]||(o.guide?1.6:0):0)||(onShoals()?({shoalStop0:4.26,shoalStop1:6.32,shoalStop2:3.814,shoalStop3:4.332,shoalStop4:4.97,shoalStop5:7.44,shoalStop6:5.82,shoalStop7:7.31,shoalStop8:7.63,shoalTea:5.81,shoalVista:3.82,westRoad:3.39,eastRoad:3.39,roadNote:2.34})[o.kind]||(o.kind?.startsWith('shoalStar')?1.55:0):0)||(inDusk()?({portBell:5.98,portFlags:6.8,portSoup:4.06,clock:8.91,ferryPier:7.41,tower:12.97,west:3.71,east:3.71,straitBack:3.4,portWeight:6.74,portPrism:6.74,portUp:5.72,portDown:1.42,stairs:1.44,duel:6.95,portLantern:5.2,portTicket:5.2,gangway:1.86,bottle:1.36,clinic:3.66,supplies:3.66})[o.kind]||(o.kind?.startsWith('portFloat')?1.55:0):0)||(onStrait()?({straitStop0:5.35,straitStop1:6.33,straitStop2:5.87,straitStop3:5.63,straitStop4:6.97,straitStop5:3.76,straitStop6:7.15,straitStop7:4.65,straitStop8:9.88,straitGalley:5.72,straitVista:4.06,westRoad:3.12,eastRoad:3.12,roadNote:2.34})[o.kind]||(o.kind?.startsWith('straitToken')?1.55:0):0)||(inFen()?({fenWindow:6.52,fenBud:4.82,fenReeds:4.2,fenRest:4.12,westCap:5.78,eastCap:5.78,skiff:3.8,fenRail:3.4,strait:2.92,dewPool:5.85,twinPool:5.85,moonPool:5.55,glassGate:9.81,skiffBack:2.25,compass:2.37,fenFlood:6.28,fenMural:6.27,fenCurrent:3.13,ruinRest:4.3,scorpion:6.64,fenPrism:5.64,fenHeart:4.96,crystalRest:4.03,toRuins:3.61})[o.kind]||(o.kind?.startsWith('fenPetal')?1.59:0):0)||(onMarsh()?({marshLamp:5.9,marshReed:5.3,marshLilies:2.54,marshSluice:5.21,marshNursery:5.77,marshMirror:5.33,marshChimes:5.76,marshBeacon:5.98,marshTea:4.79,marshVista:6.32,westRoad:3.12,eastRoad:3.12,roadNote:2.34})[o.kind]||(o.kind?.startsWith('marshKit')?1.55:0):0)||(inIron()?({railStation:5.3,upShaft:4.32,westWheel:4.68,eastWheel:4.68,ironClock:4.93,ironTea:3.43,fenPlatform:2.96,cartBack:2.3,railWest:5.38,railEast:5.38,railMid:4.1,ironRelay:5.5,ironWinch:5.4,toolbox:1.96,forgeGate:5.48,ironCradle:3.4,steelBoss:4.24,toTunnel:3.77})[o.kind]||(o.kind?.startsWith('ironKit')?1.64:0):0)||(onFoundry()?({runGlider:3.34,runTicket:3.36,runBoiler:4.1,runMail:3.26,runSwitch:2.85,runRadio:3.22,runCrane:4.12,runTrain:3.46,runSpring:1.68,runVista:2.85,westRoad:2.67,eastRoad:2.63,roadNote:2.19})[o.kind]||(o.kind?.startsWith('runKit')?1.55:0):0)||(inWind()?({wingPost:3.22,wingVanes:3.6,wingTower:4.25,wingBeacon:3.17,wingSpring:1.56,tempest:4.33,airHome:2.24,windLift:2.97,downWind:2.52,ironDock:2.63,westMill:4.43,eastMill:4.43,eyeGate:3.93,runWest:2.88,runEast:2.88,runHigh:2.88,packet:1.62})[o.kind]||(o.kind?.startsWith('wingKit')?1.64:0):0)||(atCloud()?({flightBoard:3.23,flightMill:3.41,flightLoop:2.54,flightDive:2.54,flightLens:3.7,flightEcho:3.7,flightPort:2.79,flightCase:1.73,flightSpring:1.41,flightTower:4.32,westRoad:2.3,eastRoad:2.48,roadNote:2.23})[o.kind]||(o.kind?.startsWith('skyKit')?1.53:0):0)||(inSnow()?({titan:4.94,escapee:2.71,skyDock:3.41,westBell:3.51,eastBell:3.51,midBell:4.32,cavern:3.14,basinLift:3.13,cableHome:2.83,snowLift:3.52,echoPost:3.69,echoFalls:3.82,echoBeacon:4.25,echoSpring:1.66,snowTown:2.48,northGate:3.76,iceDoor:2.31,west:3.19,east:3.19,toCaves:2.36})[o.kind]||(o.frost&&Number.isInteger(o.n)?1.75:0):0)||(atAurora()?({ghostDoor:3.45,ghostWreck:1.92,ghostStation:2.49,ghostSpring:1.35,ghostTape:2.22,westRoad:2.14,eastRoad:2.19,roadNote:2.88})[o.kind]||(o.kind?.startsWith('iceStar')?1.82:0):0)||(onMountain()?({raptor:4.8,station:4.15,train:2.71,westRod:3.4,eastRod:3.4,escapee:2.93,aerial:3.1,coilBox:1.84,northCut:2.6,southCut:2.6,healCoil:2.48,skyPad:2.21,westCell:3.21,eastCell:3.21,elevator:3.48,panel:2.51,tram:2.73,descend:2.41,leaveGrid:2.41,recorder:1.9})[o.kind]:0)||(inHollow()?({oak:4,grove:4.05,climb:3.6,escapee:2.73,dew:2.81,fern:2.81,sun:2.81,seal:2.31,postWood:2.69,postCanopy:2.69,postRoot:2.69,gardenGate:2.21,windChimes:2.81,lookout:2.4,seedBag:1.46,lower:2.9,trail:3.38,rootExit:3.32})[o.kind]:0)||(
   o.kind==='copperBeast'?3.12:o.kind?.startsWith('copperRelay')?2.95:o.kind==='copperTag'||o.kind?.startsWith('copperTicket')||o.kind==='copperSpring'?1.82:atCopper()&&(o.kind==='westRoad'||o.kind==='eastRoad')?2.68:atCopper()&&o.kind==='roadNote'?2.95:
   o.kind==='fernBeast'?2.97:o.kind?.startsWith('fernAltar')?2.88:o.kind==='fernTag'||o.kind?.startsWith('fernSeed')?1.65:o.kind==='fernSpring'?1.45:atFern()&&(o.kind==='westRoad'||o.kind==='eastRoad')?3.91:atFern()&&o.kind==='roadNote'?2.42:(onFall()?({tyrant:3.92,sanctum:5.1,escapee:2.72,fallSpring:2.4,westVent:2.8,eastVent:2.8,cooler:2.83,downLift:3.18,shaft:3.3,fallBrake:2.1})[o.kind]:0)||(
   o.kind==='cutBeast'?2.88:o.kind?.startsWith('cutOre')||o.kind==='cutTag'?1.65:o.kind==='cutWest'||o.kind==='cutEast'?2.63:o.kind==='cutVault'?1.91:o.kind?.startsWith('moonShard')?2.05:o.kind==='moonScope'?2.25:o.kind==='moonLog'||o.kind==='moonCaveChest'?1.66:o.kind==='sovereign'?(progress.crest?3.9:1.45):scene==='reef'&&o.kind==='escapee'?2.85:o.kind==='altar'||o.kind==='vault'?3.05:o.kind?.startsWith('moonSeal')||o.kind==='moonVault'?1.95:o.kind==='stepsBeast'?2.95:o.kind?.startsWith('stepsBell')?3.14:o.kind?.startsWith('stepsChest')?1.87:building?2.66:o.type==='bell'?3.85:o.kind?.startsWith('echo')?2.67:o.type==='wild'||o.kind?.startsWith('lamp')||o.kind==='tideKite'?2.11:o.wildPier?1.69:person?2.04:o.type==='beacon'||o.type==='site'?2.08:1.27));
  let px=o.x,pz=o.y;
  if(atPier()&&(o.kind==='westRoad'||o.kind==='eastRoad'))pz+=.98;
  if(o.type==='wild'&&(scene==='coast'||scene==='ember'||scene==='wood'||scene==='spire'||scene==='pass'||scene==='reach'||scene==='iron'||scene==='fen'||scene==='dusk')){const a=wildPoint(o);px=(a.x-8)/16;pz=(a.y-12)/16}
  if(o.walker){const t=quay.pose(o);px=(t.x-8)/16;pz=(t.y-12)/16}
  const head=new T.Vector3(px,h,pz).project(cam),foot=new T.Vector3(px,.1,pz).project(cam);
  if(head.z>1||head.z<0||abs(head.x)>1.04)continue;
  const x=(1+head.x)*W*.5,y=(1-head.y)*H*.5,p=(1-foot.y)*H*.5;
  if(p<60||y>H)continue;
  frontTap.push({x,y:p,w:clamp((p-y)*.29,18,42),h:p-y+6,o});
  if(onRoute()&&!main&&o.kind==='westRoad'&&d>1.25&&sin(angle)>.3)continue;
  if(labels.length>=(W<540?4:7)||(!main&&d>8&&person))continue;
  const w=clamp(name.length*7.25+(main?36:20),58,158),left=clamp(x-w/2,8,W-w-8);
  const top=max(76,y-28);
  if(!atPier()&&progress.stage===4&&top<121&&left<274)continue;
  if((onRoute()||onBay()||onFall()||inHollow()||onMountain()||inSnow()||inWind()||inIron()||inFen()||inDusk()||inStar()||inDeep()||inKiln()||inOrigin()||inFinale())&&!main&&top>H*.405&&top<H*.75&&left<W*.5+37&&left+w>W*.5-37)continue;
  if(top<124&&left<168||top>H-136||top<121&&left+w>W-(outdoors()?61:94)||!main&&labels.some(b=>abs(top-b.y)<34&&left+w>b.x-4&&left<b.x+b.w+4))continue;
  labels.push({x:left,y:top,w});
  const fill=main?sunny:o.wildPier||o.type==='wild'?'#064f58f0':'#11233edb';
  box(left,top,w,25,9,fill,main?'#fff2bf':o.wildPier?teal:line,1);
  shape([[x-4,top+24],[x+4,top+24],[x,top+30]],fill);
  if(main)shape([[left+10,top+12],[left+14,top+6],[left+18,top+12],[left+14,top+18]],'#ab5719');
  text(name,left+w*.5+(main?6:0),top+13,13,main?'#13263b':'#ffffff','center',820,w-(main?26:12));
  hit(left,top-7,w,40,name,()=>walkTo(o,o))
 }
}
function hud(){
 if(!supports())return false;
 const q=objective(),short=H<490,sy=short?8:13,sx=W<360?9:13,w=min(W-sx*2-108,252);
 markers(q);
 const near=nearObject(),inside=!outdoors();
 box(sx,sy+3,w,55,16,'#08173548');
 box(sx,sy,w,55,16,navy,line,1.5);
 const heading=lightNearby()&&!previewMode?'Last Light':scene==='wellspring'&&postActive()&&player.y<16?'Moonbridge Post':inFinale()?(scene==='skyvault'?'Sky Vault':'The Citadel'):onAscent()?'Route 15  ·  Dawn Ascent':inOrigin()?(scene==='sourcehall'?'Source Hall':'The Wellspring'):onPetal()?'Route 14  ·  Moonpetal Way':inKiln()?(scene==='crucible'?'The Crucible':abs(player.x-80)<12&&abs(player.y-30)<9?'Bell Court':'Emberdeep'):onRift()?'Route 13  ·  Cinderfall Rift':inDeep()?areaNames[scene]:onTrench()?'Route 12  ·  Pearl Trench':inStar()?({starfall:'Starfall Isles',starGallery:'Star Gallery',orrery:'Observatory'})[scene]:onShoals()?'Route 11  ·  Mirror Shoals':onStrait()?'Route 10  ·  Beacon Strait':onMarsh()?'Route 09  ·  Lantern Marsh':onFoundry()?'Route 08  ·  Foundry Run':atCloud()?'Route 07  ·  Cloudwalk':atAurora()?'Route 06  ·  Aurora Spine':atCopper()?'Route 05  ·  Copper Heights':atFern()?'Route 04  ·  Fernway':atCut()?'Route 03  ·  Cinder Cut':atSteps()?'Route 02  ·  Coral Steps':atPier()?'Route 01  ·  Sunwake Pier':scene==='city'&&player.x>=46?'Sunwake Quay':areaNames[scene];
 text(heading,sx+14,sy+17,15,'#fffdf6','left',850,w-36);
 shape([[sx+14,sy+37],[sx+19,sy+31],[sx+24,sy+37],[sx+19,sy+43]],sunny);
 text(q.title,sx+31,sy+38,13,teal,'left',740,w-52);
 text('›',sx+w-14,sy+36,22,sunny,'center');
 hit(sx,sy,w,55,'Quest',()=>{questCamera(q);go(q.target)});
 const tint=pals.choice?.radiant?sunny:teal,ax=sx+20,ay=sy+85;
 const labelPal=pals.choice?.name||'Companions',bw=139;
 box(sx,ay-18,bw,36,15,navy,line,1.3);
 disk(ax,ay+3,5.2,tint);
 for(const [dx,dy] of [[-7,-1],[-3.4,-6],[3.4,-6],[7,-1]])disk(ax+dx,ay+dy,2.23,tint);
 text(labelPal,sx+36,ay,13.5,'#fff','left',780,bw-50);text('›',sx+bw-11,ay-1,18,tint,'center');
 hit(sx,ay-22,bw,44,'Companions',companions);
 if(progress.stage===4&&region()==='city'&&W>305){
  const px=sx+bw+6,bWidth=min(113,W-sx-px-(inside?85:51));
  if(bWidth>=68){
   box(px,ay-18,bWidth,36,14,navy,teal,1.3);
   text('Route 01 ›',px+bWidth*.5,ay,13,teal,'center',790,bWidth-8);
   hit(px,ay-22,bWidth,44,'Route 01',()=>go('sunwalk'))
  }
 }
 icon(W-sx-74,sy+22,'map');buttons[buttons.length-1].fn=()=>openPanel('map');
 icon(W-sx-22,sy+22,'menu');
 const rx=W-sx-22,ry=sy+78;
 if(inside){
  box(W-sx-76,ry-19,76,38,14,navy,line);
  text('Leave ↗',W-sx-38,ry+1,13,'#fff','center');
  hit(W-sx-80,ry-21,82,44,'Leave',()=>{const exit=scene==='shrine'?objectFor('reefExit'):findObj('exit');if(exit)walkTo(exit,exit)})
 }else{
  disk(rx,ry,21,navy,line,1.5);
  const u=-sin(angle),v=-cos(angle);
  shape([[rx+14*u,ry+14*v],[rx-5*v,ry+5*u],[rx+5*v,ry-5*u]],sunny);
  shape([[rx-12*u,ry-12*v],[rx-5*v,ry+5*u],[rx+5*v,ry-5*u]],'#7eb0cb');
  disk(rx,ry,2,'#fff');
  hit(rx-22,ry-22,44,44,'North',centre)
 }
 if(inDusk()){
   const p=progress.dusk,ix=sx+bw+6,w2=min(186,W-sx-ix-52);
   if(w2>=72){
    const n=p.found.length,color=n===20?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,line,1.3);
    text('Floats '+n+'/20'+(w2<124?'':'  ·  Kits '+(n-p.used)),ix+w2*.5,ay,14,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Floats',()=>openPanel('map',{tab:2}))
   }
 }
 if(inFen()){
   const p=progress.fen.heart,ix=sx+bw+6,w2=min(186,W-sx-ix-52);
   if(w2>=72){
    const n=p.found.length,color=n===24?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,line,1.3);
    text('Petals '+n+'/24'+(w2<124?'':'  ·  Kits '+(n-p.used)),ix+w2*.5,ay,14,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Petals',()=>openPanel('map',{tab:2}))
   }
 }
 if(inIron()){
   const p=progress.iron.rescue,ix=sx+bw+6,w2=min(186,W-sx-ix-52);
   if(w2>=72){
    const n=p.found.length,color=n===20?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,line,1.3);
    text('Tags '+n+'/20'+(w2<124?'':'  ·  Kits '+(n-p.used)),ix+w2*.5,ay,14,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Luggage',()=>openPanel('map',{tab:2}))
   }
 }
 if(inWind()){
   const f=progress.wind.flight,ix=sx+bw+6,w2=min(185,W-sx-ix-52);
   if(w2>=72){
    const n=f.found.length,color=n===20?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,n===20?color:line,1.3);
    text('Feathers '+n+'/20'+(w2<147?'':'  ·  Kits '+(n-f.used)),ix+w2*.5,ay,13,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Feathers',()=>openPanel('map',{tab:2}))
   }
 }
 if(inSnow()){
   const f=progress.ice.echo,ix=sx+bw+6,w2=min(181,W-sx-ix-52);
   if(w2>=72){
    const n=f.found.length,color=n===18?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,n===18?color:line,1.3);
    text('Stones '+n+'/18'+(w2<131?'':'  ·  Kits '+(n-f.used)),ix+w2*.5,ay,13,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Sunstones',()=>openPanel('map',{tab:2}))
   }
 }
 if(onMountain()){
   const f=progress.storm.array,ix=sx+bw+6,w2=min(169,W-sx-ix-52);
   if(w2>=72){
    const n=f.found.length,color=n===15?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,f.lit.includes(scene)?color:line,1.3);
    text('Shards '+n+'/15'+(w2<126?'':'  ·  Kits '+(n-f.used)),ix+w2*.5,ay,13,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Shards',()=>openPanel('map',{tab:2}))
   }
 }
 if(inHollow()){
   const f=progress.wood.hollow,ix=sx+bw+6,w2=min(165,W-sx-ix-52);
   if(w2>=72){
    const n=f.found.length,color=n===12?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,f.chimes?color:line,1.3);
    text('Amber '+n+'/12'+(w2<123?'':'  ·  Kits '+(n-f.used)),ix+w2*.5,ay,13,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Amber',()=>openPanel('map',{tab:2}))
   }
 }
 if(onFall()){
   const f=progress.fire.fall,ix=sx+bw+6,w2=min(154,W-sx-ix-52);
   if(w2>=72){
    const n=f.found.length,color=n===10?sunny:teal;
    box(ix,ay-18,w2,36,14,navy,f.lens?color:line,1.3);
    text('Glass '+n+'/10'+(w2<116?'':'  ·  Kits '+(n-f.used)),ix+w2*.5,ay,13,color,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Fireglass',()=>openPanel('map',{tab:2}))
   }
 }
 if(inFinale()){
   const p=progress.finale,ix=sx+bw+6,w2=min(194,W-sx-ix-52);
   if(w2>=72){
    const kiosk=lightNearby()&&!previewMode;
    const main=kiosk?'Rest  ·  '+p.lights.length+'/3':p.done?'Complete':scene==='skyvault'&&p.echoes===5?(p.won?'Homeward':'Krakenor'):p.met&&p.echoes>p.seals.length&&p.seals.length<3?'Anchors '+p.seals.length+'/3':'Echoes '+p.echoes+'/5';
    box(ix,ay-18,w2,36,14,navy,p.done?sunny:line,1.3);
    text(main+(w2<134||kiosk?'':'  ·  Finds '+p.tokens.length),ix+w2*.5,ay,14,p.done?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,kiosk?'Last Light':'Citadel log',()=>kiosk?towns.lastLight():openPanel('map',{tab:3}))
   }
 }
 if(inOrigin()){
   const p=progress.origin,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    const atPost=p.bridge&&!previewMode&&(scene==='wellspring'?player.y<=19:player.y>=24);
    const main=atPost?'Post  '+postCount(p.mail)+'/3':p.done?'Sky key':scene==='sourcehall'?(p.won?'Knocks '+p.knocks+'/3':'Solmystra'):p.bridge?'Source Hall':p.letters===5?'Shrines '+p.lit.length+'/3':'Letter '+p.letters+'/5';
    box(ix,ay-18,w2,36,14,navy,p.done?sunny:line,1.3);
    text(main+(w2<123?'':'  ·  Kits '+(p.stamps.length-p.used+postKits(p.mail))),ix+w2*.5,ay,14,p.done?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,atPost?'Moonbridge Post':'Spring log',()=>atPost?towns.post():openPanel('map',{tab:3}))
   }
 }
 if(inKiln()){
   const p=progress.kiln,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    const main=p.done?'First cast':scene==='crucible'?(p.won?'Listen':p.echoes.length===2?'Lavabastion':'Echoes '+p.echoes.length+'/2'):p.rung?'Bell awake':p.cooled.length===2?'Tuned '+p.tuning.length+'/2':'Towers '+p.cooled.length+'/2';
    box(ix,ay-18,w2,36,14,navy,p.done?sunny:line,1.3);
    text(main+(w2<123?'':'  ·  Kits '+(p.chips.length-p.used)),ix+w2*.5,ay,14,p.done?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Bell log',()=>openPanel('map',{tab:3}))
   }
 }
 if(inDeep()){
   const p=progress.deep,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    const main=p.done?'Heartstone':scene==='archive'?(p.won?'Listen':p.seals.length===2?'Abyssalord':'Reels '+p.seals.length+'/2'):scene==='oldtown'?'Rescue '+(+p.aid + +p.ferry + +p.record)+'/3':'Pumps '+p.pumps.length+'/2';
    box(ix,ay-18,w2,36,14,navy,p.done?sunny:line,1.3);
    text(main+(w2<123?'':'  ·  Kits '+(p.drops.length-p.used)),ix+w2*.5,ay,14,p.done?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Log',()=>openPanel('map',{tab:3}))
   }
 }
 if(inStar()){
   const p=progress.star,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    const main=p.done?'Sent':p.won?'Echo':scene==='orrery'?'Prismwing':scene==='starGallery'?'Film '+(+p.plate + +p.projected)+'/2':'Dials '+p.tuned.length+'/3';
    box(ix,ay-18,w2,36,14,navy,p.done?sunny:line,1.3);
    text(main+(w2<123?'':'  ·  Kits '+(p.stones.length-p.used)),ix+w2*.5,ay,14,p.done?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Log',()=>openPanel('map',{tab:3}))
   }
 }
 if(onAscent()){
   const p=progress.roads.dawn,ix=sx+bw+6,w2=min(191,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===10?sunny:line,1.3);
    text('Towers '+[1,4,8].filter(i=>i<p.step).length+'/3'+(w2<123?'':'  ·  Feathers '+p.found.length),ix+w2*.5,ay,14,sunny,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Dawn log',()=>openPanel('map',{tab:3}))
   }
 }
 if(onPetal()){
   const p=progress.roads.petal,ix=sx+bw+6,w2=min(184,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===10?sunny:line,1.3);
    text('Stops '+p.step+'/10'+(w2<123?'':'  ·  Pearls '+p.found.length),ix+w2*.5,ay,14,sunny,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Shore log',()=>openPanel('map',{tab:3}))
   }
 }
 if(onRift()){
   const p=progress.roads.rift,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===10?sunny:line,1.3);
    text('Stops '+p.step+'/10'+(w2<123?'':'  ·  Kits '+(p.found.length-p.used)),ix+w2*.5,ay,14,sunny,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Railway log',()=>openPanel('map',{tab:3}))
   }
 }
 if(onTrench()){
   const p=progress.roads.trench,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===9?sunny:line,1.3);
    text('Signals '+p.step+'/9'+(w2<123?'':'  ·  Kits '+(p.found.length-p.used)),ix+w2*.5,ay,14,p.step===9?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Signals',()=>openPanel('map',{tab:3}))
   }
 }
 if(onShoals()){
   const p=progress.roads.shoals,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===9?sunny:line,1.3);
    text('Clues '+p.step+'/9'+(w2<123?'':'  ·  Kits '+(p.found.length-p.used)),ix+w2*.5,ay,14,p.step===9?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Clues',()=>openPanel('map',{tab:3}))
   }
 }
 if(onStrait()){
   const p=progress.roads.strait,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===9?sunny:line,1.3);
    text('Clues '+p.step+'/9'+(w2<123?'':'  ·  Kits '+(p.found.length-p.used)),ix+w2*.5,ay,14,p.step===9?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Clues',()=>openPanel('map',{tab:3}))
   }
 }
 if(onMarsh()){
   const p=progress.roads.marsh,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===8?sunny:line,1.3);
    text('Lights '+p.step+'/8'+(w2<123?'':'  ·  Kits '+(p.found.length-p.used)),ix+w2*.5,ay,14,p.step===8?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Lights',()=>openPanel('map',{tab:3}))
   }
 }
 if(onFoundry()){
   const p=progress.roads.foundry,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===8?sunny:line,1.3);
    text('Clues '+p.step+'/8'+(w2<123?'':'  ·  Kits '+(p.found.length-p.used)),ix+w2*.5,ay,14,p.step===8?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Flight 07',()=>openPanel('map',{tab:3}))
   }
 }
 if(atCloud()){
   const p=progress.roads.cloud,ix=sx+bw+6,w2=min(180,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.step===8?sunny:line,1.3);
    text('Clues '+p.step+'/8'+(w2<123?'':'  ·  Kits '+(p.found.length-p.used)),ix+w2*.5,ay,14,p.step===8?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Flight 07',()=>openPanel('map',{tab:3}))
   }
 }
 if(atAurora()){
   const p=progress.roads.aurora,ix=sx+bw+6,w2=min(174,W-sx-ix-52);
   if(w2>=72){
    const n=p.found.length,active=n===15;
    box(ix,ay-18,w2,36,14,navy,active?sunny:line,1.3);
    text('Stars '+n+'/15'+(w2<123?'':'  ·  Kits '+(n-p.used)),ix+w2*.5,ay,14,active?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Ice stars',()=>openPanel('map',{tab:2,group:Math.floor((p.found.at(-1)||0)/3)}))
   }
 }
 if(atCopper()){
   const p=progress.roads.copper,ix=sx+bw+6,w2=min(174,W-sx-ix-52);
   if(w2>=72){
    const active=p.lit.length===3,n=p.found.length;
    box(ix,ay-18,w2,36,14,navy,active?sunny:line,1.3);
    text('Tickets '+n+'/12'+(w2<129?'':'  ·  Kits '+copper.kits()),ix+w2*.5,ay,14,active?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Rail map',()=>openPanel('map',{tab:2,half:player.x>59?1:0}))
   }
 }
 if(atFern()){
   const p=progress.roads.fern,ix=sx+bw+6,w2=min(165,W-sx-ix-52);
   if(w2>=72){
    const active=p.lit.length===3,n=p.found.length;
    box(ix,ay-18,w2,36,14,navy,active?sunny:line,1.3);
    text('Seeds '+n+'/10'+(w2<128?'':'  ·  Kits '+fern.kits()),ix+w2*.5,ay,13,active?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Fern map',()=>openPanel('map',{tab:active?2:3}))
   }
 }
 if(atCut()){
   const p=progress.roads.cut,ix=sx+bw+6,w2=min(154,W-sx-ix-52);
   if(w2>=72){
    box(ix,ay-18,w2,36,14,navy,p.vault?sunny:line,1.3);
    const label='Ore '+p.found.length+'/7';
    text(w2<117?label:label+'  ·  Kits '+cut.kits(),ix+w2*.5,ay,13,p.vault?sunny:teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Cut map',()=>openPanel('map',{tab:0}))
   }
 }
 if(atSteps()){
   const p=progress.roads.steps,ix=sx+bw+6,w2=min(146,W-sx-ix-52);
   if(w2>=78){
    box(ix,ay-18,w2,36,14,navy,line,1.3);
    const label='Pearls '+p.found.length+'/6';
    text(w2<131?label:label+'  ·  Kits '+(p.found.length-p.used),ix+w2*.5,ay,13,teal,'center',800,w2-8);
    hit(ix,ay-22,w2,44,'Steps map',()=>openPanel('map'))
   }
 }
 if(scene==='reef'||moonRoom(scene)){
   const ix=sx+bw+6,bw2=min(155,W-ix-sx-(inside?83:49));
   if(bw2>=65){
    const detail=scene==='moonCave'?progress.moon.shards.length+'/5 shards':progress.message?'Tidal Crest':progress.moon.unlocked?'Kits '+moon.kits():progress.wins.length+'/2 keys';
    const status=progress.low?'Low tide':'High tide';
    box(ix,ay-18,bw2,36,14,navy,0===progress.wins.length?line:teal,1.3);
    text(bw2>=123&&scene!=='moonCave'?status+'  ·  '+detail:detail,ix+bw2*.5,ay,13,teal,'center',800,bw2-9);
    hit(ix,ay-22,bw2,44,'Reef map',()=>openPanel('map',{tab:0}))
   }
 }else if(atLodge()){
   const ix=sx+bw+6,bw2=min(157,W-2*sx-bw-58);
   if(bw2>=73){
    box(ix,ay-18,bw2,36,14,navy,teal,1.3);
    text((bw2>=128?'Lodge  ·  ':'')+'Jobs '+lodgeCount(lodgeState())+'/3',ix+bw2*.5,ay,14,teal,'center',800,bw2-8);
    hit(ix,ay-22,bw2,44,'Lodge menu',()=>towns.lodge())
   }
 }else if(atWick()||onBeachCafe()){
   const ix=sx+bw+6,bw2=min(124,W-2*sx-bw-58);
   if(bw2>=73){
    box(ix,ay-18,bw2,36,14,navy,teal,1.3);
    text(atWick()?'House menu  ›':'Café menu  ›',ix+bw2*.5,ay,13,teal,'center',800,bw2-8);
    hit(ix,ay-22,bw2,44,atWick()?'House menu':'Café menu',atWick()?()=>towns.lantern('directory'):cafeDirectory)
   }
 }else if(onBay()||inBayRoom()){
   const coast=region()==='coast',p=coast?coastalBonds():progress.field.brine.lit.length;
   const bw2=min(115,W-2*sx-bw-6-(inside?83:49));
   if(bw2>=72){
    const ix=sx+bw+6;
    box(ix,ay-18,bw2,36,14,navy,line,1.3);
    text((coast?'Marks ':'Chimes ')+p+'/3',ix+bw2*.5,ay,13,teal,'center',800,bw2-9);
    hit(ix,ay-22,bw2,44,coast?'Field guide':'Chimes',()=>openPanel(coast?'guide':'map',{tab:coast?0:1}))
   }
 }
 const p=padInfo(),a=actionInfo(),rad=a.r+3;
 if(desktop()){
   const y=H-49,entries=[['WASD','Move',118],['Drag','Look',105],['E',near?.action||'Interact',115],['Q','Quest',98],['M','Map',87],['B','Companions',151],['Esc','Menu',101]];
   const w=entries.reduce((n,row)=>n+row[2],0);
   let dx=(W-w)*.5;
   box(dx-7,y-9,w+14,46,17,navy,line);
   for(const [key,name,width] of entries){
    const r=max(25,9*key.length+14);
    box(dx+6,y+1,r,26,7,key==='E'&&near?sunny:'#2a516b');
    text(key,dx+6+r*.5,y+14,13,key==='E'&&near?'#163552':teal,'center',850);
    text(name,dx+r+14,y+14,14,'#fff','left',690,width-r-19);
    if(key==='E')hit(dx,y-7,width,42,name,useAction);
    if(key==='Q')hit(dx,y-7,width,42,name,()=>{questCamera(q);go(q.target)});
    if(key==='M')hit(dx,y-7,width,42,name,()=>openPanel('map'));
    if(key==='B')hit(dx,y-7,width,42,name,companions);
    if(key==='Esc')hit(dx,y-7,width,42,name,openSeekerMenu);
    dx+=width
   }
 }else{
 disk(p.x,p.y,p.r,'#0d203e68','#efffffbb',1.6);
 disk(p.x,p.y,p.r*.75,'#10294238','#fffdff60',1);
 for(let n=0;n<4;n++){
  g.save();g.translate(p.x,p.y);g.rotate(n*PI/2);
  shape([[-6,-p.r+13],[0,-p.r+6],[6,-p.r+13]],'#fffef4db');g.restore();
 }
 disk(p.x+(stick?.dx||0),p.y+(stick?.dz||0),p.r*.4,'#f5ffffc8','#fff',1.5);
 const label=near?.action||(inside&&player.y===10&&player.dir==='up'?'Talk':'Guide');
 disk(a.x,a.y+3,rad+4,'#08193670');disk(a.x,a.y,rad+4,navy,line,1.5);
 disk(a.x,a.y,rad-2,near?teal:sunny,'#fff4c9',1.75);
 text(label,a.x,a.y+1,14,'#12243b','center',900,rad*2-9);
 hit(a.x-rad-8,a.y-rad-8,2*rad+16,2*rad+16,label,()=>useAction());
 }
 const msg=dawnSignal()||lampSignal()||(scene==='reef'&&now<reefSignalUntil&&now>=until?
   (now<reefSignalUntil-4800?'Marina  ·  Sol’s shell picked up a pulse below us.':'Marina  ·  Check the torn nets after both battles.'):
   now<until?notice:!hasMoved&&!inside?(desktop()?'Drag to look  ·  Click a path to walk':'Drag to look  ·  Tap a path to walk'):route.length>1?'Following route…':'');
 if(msg){
  const mw=min(W-30,msg.length*6.8+28),tx=(W-mw)/2,ty=desktop()?H-106:short?H-37:H-163;
  if(!short||now<until||W>550){box(tx,ty,mw,30,14,'#0f203de8');text(msg,W*.5,ty+15,12.5,'#fffcf2','center',700,mw-15)}
 }
 return true
}
// Software rasterisation shares the main thread with touch and keyboard input.
function trenchFrameDelay(){
 if(!r?.isCPU||!live||document.hidden||chartHost.paused)return 0;
 if(modal?.type==='trenchDive')return 16;
 if(!onTrench()&&!inDeep()&&!onRift()&&!inKiln()&&!onPetal()&&!inOrigin()&&!onAscent()&&!inFinale())return 0;
 if(['citadelGlide','openingFilm','dawnFilm'].includes(modal?.type))return 16;
 if(['citadelArrival','knockCard','starLock'].includes(modal?.type)&&now-(modal.moved||modal.started)<5600)return 22;
 if(modal?.type==='ascentGlide')return 16;
 if(modal?.type==='dawnCard'&&now-(modal.moved||modal.started)<5300)return 22;
 if(['moonWay','moonBridge','threeKnocks','awakenGate','springRide'].includes(modal?.type))return 16;
 if(['originIntro','letterCard'].includes(modal?.type)&&now-(modal.moved||modal.started)<5100)return 22;
 if(modal?.type==='petalRide')return 16;
 if(modal?.type==='petalCard'&&now-(modal.moved||modal.started)<5300)return 22;
 if(['kilnArrival','bellRide14','bellWake','kilnEcho'].includes(modal?.type))return 16;
 if(['kilnIntro','bellCard'].includes(modal?.type)&&now-(modal.moved||modal.started)<4200)return 22;
 if(modal?.type==='railRide13')return 16;
 if(modal?.type==='riftCard'&&now-(modal.moved||modal.started)<4600)return 22;
 if(['deepArrival','timeJump','clockArrival','glassRide','resonance'].includes(modal?.type))return 16;
 if(modal?.type==='quietCard'&&now-(modal.moved||modal.started)<2300)return 22;
 if(step||route.length||stick||orbit||modal?.type==='tubeRide')return 16;
 if(modal?.type==='trenchCard'&&now-(modal.moved||modal.started)<2300)return 22;
 return 65
}
return {init,refreshLook,faceLight,shiftLight,facePassage,guideLamp,shiftCoast,citadelLanding,ascentLanding,springLanding,petalLanding,kilnLanding,riftLanding,deepLanding,trenchFrameDelay,trenchDive,trenchLanding,isleLanding,shoalsRide,starLanding,portLanding,straitRide,lifeLanding,reedBoat,glassBloom,lilyLanding,marshRide,skiffLanding,mineRide,draw:render3,hud,active:supports,click,select,motion,up,key,direction,tick,projectPier,edit,companions,voyage,lift,ashWalk,railRide,cableRide,foundryLift,cartLanding,cloudFlight,skyLift,skyFlight,gliderLanding,questCamera}
})();
