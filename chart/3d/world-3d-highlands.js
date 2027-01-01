// cut-land3.js
// Route 03. Sample the same distance fields as the walking grid and chart.
// Keep triangles from the same neighbourhood together for software culling.
window.makeCutLand3=function(base,helper){
 'use strict';
 const {world,dynamic}=helper,T=window.THREE,{sin,cos,PI,abs,min,max,floor}=Math;
 const {W,H,land,trail,blocked}=world,w=W*16,top=.058,pool=-2.08;
 const bridges=[[14,22],[47,54],[66,71],[79,85]];
 const center=x=>36-min(7,max(0,(x-21)*.5))+min(10,max(0,(x-51)*.5));
 const span=(x,z)=>bridges.some(([a,b])=>x>=a-.5&&x<=b+.5&&abs(z-center(x))<2);
 const sample=(field,x,z)=>x<0||z<0||x>=W||z>=H?-127:field[(z*16+8)*w+x*16+8];
 let seed=381524;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[floor(rand()*a.length)];
 const ink=0x2a203d,steel=0x455374,brass=0xdc7138,gold=0xffb448,ice=0x69f7ed,sun=0xffdf86;
 const chunks=new Map(),colors=new Map(),materials=new Map(),cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1,0),shard=new T.OctahedronGeometry(1);
 function mat(c){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
  return materials.get(c)
 }
 function make(geo,c,x,y,z,sx,sy,sz){
  const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.scale.set(sx,sy,sz);base.add(m);return m
 }
 const box=(c,...a)=>make(cube,c,...a),boulder=(c,...a)=>make(rock,c,...a);
 function beam(c,x,y,z,u,h,v,s,d=s){
  const dir=new T.Vector3(u-x,h-y,v-z),bar=box(c,(x+u)*.5,(y+h)*.5,(z+v)*.5,s,dir.length(),d);
  bar.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 }
 function patch(){return {p:[],rgb:[]}}
 const molten=patch(),sparks=patch(),glints=patch(),drops=patch();
 function tile(x,z){
  const id=floor(x/8)+64*floor(z/8);
  if(!chunks.has(id))chunks.set(id,patch());
  return chunks.get(id)
 }
 function tri(b,c,a,d,e){
  if(!colors.has(c))colors.set(c,new T.Color(c).toArray());
  const rgb=colors.get(c);
  b.p.push(...a,...d,...e);b.rgb.push(...rgb,...rgb,...rgb)
 }
 function quad(b,c,a,d,e,f){tri(b,c,a,d,e);tri(b,c,a,e,f)}
 function finish(set,lit){
  const geom=new T.BufferGeometry();
  for(const [attr,key] of [['position','p'],['color','rgb']]){
   const values=new Float32Array(set.reduce((s,b)=>s+b[key].length,0));
   let i=0;for(const b of set){values.set(b[key],i);i+=b[key].length}
   geom.setAttribute(attr,new T.BufferAttribute(values,3))
  }
  if(lit)geom.computeVertexNormals();
  for(const b of set){b.p.length=0;b.rgb.length=0}
  const m=new T.Mesh(geom,lit?mat(0xffffff):new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  (lit?base:dynamic).add(m);return m
 }
 function oval(b,c,x,y,z,a,d,n=7){
  const edge=i=>[x+a*sin(i*2*PI/n),y,z+d*cos(i*2*PI/n)];
  for(let i=0;i<n;i++)tri(b,c,[x,y,z],edge(i),edge(i+1))
 }
 // Clip each triangle at the precipice and again at the paving edge.
 // The first two coordinates are x and z, then shore and road distance.
 function clip(poly,k,inside){
  const result=[];
  let a=poly[poly.length-1];
  for(const v of poly){
   if((a[k]>0)!==(v[k]>0)){
    const t=a[k]/(a[k]-v[k]),p=a.map((n,i)=>n+(v[i]-n)*t);
    p[k]=0;result.push(p)
   }
   if((v[k]>0)===inside)result.push(v);
   a=v
  }
  return result
 }
 const point=(v,h=top)=>[v[0],h,v[1]];
 function face(b,c,poly){
  for(let i=2;i<poly.length;i++)tri(b,c,point(poly[0]),point(poly[i-1]),point(poly[i]))
 }
 const escarp=[0x503654,0x52334a,0x704153,0x42304b,0x452c42,0x654052];
 function cliff(b,a,d){
  const hot=sin(a[0]*3.5+a[1]*1.7),seam=-.54+.14*hot;
  const side=(c,h,k)=>quad(b,c,point(a,h),point(a,k),point(d,k),point(d,h));
  side(0xe7804e,top,-.111);side(pick(escarp),-.111,seam);
  side(hot>.7?0xee6744:ink,seam,seam-.087);
  side(pick(escarp),seam-.087,-1.859);
  side(0xff652a,-1.859,pool-.14);

 }
 const ash=[0x9d4e43,0xa15347,0xa65142,0xa35649,0xab5946],pave=[0xf4ad6a,0xeb9860,0xe59a5d,0xe7985e,0xf1a56a];
 function cell(b,one,two,three){
  if(one[2]<0&&two[2]<0&&three[2]<0)return;
  const poly=clip([one,two,three],2,true);
  if(poly.length<3)return;
  for(let i=0;i<poly.length;i++){
   const a=poly[i],v=poly[(i+1)%poly.length];
   if(a[2]===0&&v[2]===0)cliff(b,a,v)
  }
  face(b,pick(ash),clip(poly,3,false));
  const road=clip(poly,3,true);face(b,pick(pave),road);
  for(let i=0;i<road.length;i++){
   const a=road[i],v=road[(i+1)%road.length];
   if(a[3]!==0||v[3]!==0)continue;
   const x=a[0]-v[0],z=a[1]-v[1],q=.075/max(.001,Math.hypot(x,z));
   const n=p=>[p[0]+z*q,top+.008,p[1]-x*q];
   quad(b,pick([0xffce79,0xc77b49]),point(a,top+.008),n(a),n(v),point(v,top+.008))
  }
 }
 const grid=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,sample(land,x,z)-2.25,sample(trail,x,z)+.5]
 }));
 for(let i=0;i<=W;i++)for(let j=0;j<=H;j++){
  const b=tile(i,j),v=grid[j][i],u=grid[j+1][i],p=grid[j+1][i+1],q=grid[j][i+1];
  if(i+j&1){cell(b,v,u,p);cell(b,p,q,v)}else{cell(b,u,p,q);cell(b,q,v,u)}
  const [x,z,d,s]=p;
  if(d<8||span(x,z))continue;
  if(s>3){
   // Small chisel marks catch light on the ochre paving.
   if(rand()<.52){
    const X=x+rand()*.44-.22,Z=z+rand()*.44-.22,Y=top+.009;
    quad(b,pick([0xffbe7a,0xd9894b]),[X-.14,Y,Z],[X-.087,Y,Z+.071],[X+.15,Y,Z+.071],[X+.17,Y,Z])
   }
  }else if(s< -5){
   const cx=x+.36*rand()-.18,cz=z+.36*rand()-.18;
   if(rand()<.32)oval(b,pick([0x894048,0xbd6849,0xdb854f]),cx,.066,cz,.26,.13,5);
   if(d<29&&s< -17&&rand()<.21){
    boulder(pick(escarp),cx,.091,cz,.24,.165,.18);
    make(shard,0xdd835b,cx-.17,.084,cz-.11,.103,.099,.083)
   }
  }
 }
 // Large, angled crystalline outcrops in the blocked rim cells only.
 const busy=[[5,32,4,4],[91,35,4,4],[27,11,4,3],[59,46,4,3],[32,48,5,3],[36,43,4,3],[61,29,4,4],[78,15,4,3]];
 const lamps=' 6,28 14,31 12,43 22,31 26,23 34,17 41,26 37,36 34,51 27,56 44,30 55,21 63,21 55,36 64,47 57,55 73,30 78,36 87,41 92,47 ';
 function spire(x,z,y,h,r){
  const b=tile(x,z),u=x+r*.38,v=z-r*.16;
  for(let i=0;i<5;i++){
   const a=i*PI*.4,d=a+PI*.4;
   const ring=(q,t,f)=>[x+f*r*sin(q)+t*r*.38,y+t*h,z+f*r*cos(q)-t*r*.16];
   quad(b,pick(escarp),ring(a,0,1),ring(d,0,1),ring(d,.7,.71),ring(a,.7,.71));
   tri(b,pick([0xa96b78,0x684a6b,0x86607a]),ring(a,.7,.71),ring(d,.7,.71),[u,y+h,v])
  }
 }
 for(let x=0;x<W;x++)for(let z=0;z<H;z++){
  const d=sample(land,x,z),key=x+','+z;
  if(!blocked.has(key)||d<13||d>31||sample(trail,x,z)>-19||abs(z-center(x))<2.8||lamps.includes(' '+key+' ')||busy.some(([u,v,w,h])=>abs(u-x)<w&&abs(v-z)<h))continue;
  spire(x-.095,z,top,.77+rand()*.57,.355);spire(x+.218,z+.12,top,.488,.207)
 }
 // Four metal suspension spans. Interpolate the original odd-tile
 // road heights so the diagonal decks cover the outside walking lanes.
 for(const [a,b] of bridges){
  const left=a-.5,right=b+.5,n=(b-a+1)*2;
  const coord=(x,y,z)=>[x,y,center(x)+z];
  for(let i=0;i<n;i++){
   const x=left+i*.5,u=x+.5,chunk=tile(x,center(x));
   const plank=(c,l,r,k,d,h)=>quad(chunk,c,coord(l,h,d),coord(r,h,d),coord(r,h,k),coord(l,h,k));
   plank(ink,x,u,-1.85,1.85,.062);
   plank(i%2?0xc1623c:0xb75532,x+.025,u-.025,-1.793,1.793,.071);
   plank(0xeb8e45,x+.037,x+.124,-1.79,1.79,.075);
   for(const s of [-1,1]){
    const side=1.808*s;
    plank(0x7f4232,x,u,s*.63,s*.65,.076);
    plank(sun,x+.218,x+.307,s*1.56,s*1.659,.077);
    quad(chunk,steel,coord(x,.08,side),coord(u,.08,side),coord(u,-.37,side),coord(x,-.37,side));
    quad(chunk,brass,coord(x,-.31,side+s*.008),coord(u,-.31,side+s*.008),coord(u,-.41,side+s*.008),coord(x,-.41,side+s*.008));
   }
   if(i%4===1)box(ink,x,-.21,center(x),.247,.236,3.975)
  }
  for(const s of [-1,1]){
   const rail=1.816*s;
   const cable=i=>.864+.653*(i/4-1)**2;
   const p=(i,y)=>coord(left+.147+(right-left-.294)*i/8,y,rail);
   for(let i=0;i<=8;i++){
    const [x,,z]=p(i,0),h=cable(i);
    if(i){
     beam(steel,...p(i-1,.55),...p(i,.55),.094);
     beam(gold,...p(i-1,cable(i-1)),...p(i,h),.074);
     if(i===8||i===1)beam(steel,...p(i===8?8:0,1.111),...p(i===8?7:1,.15),.102)
    }
    if(i%2){box(brass,x,h*.5,z,.041,h,.041);continue}
    box(ink,x,(h-.46)*.5,z,.158,h+.46,.158);
    box(brass,x,h,z,.259,.125,.257);
    box(steel,x,.178,z,.222,.17,.222);
    box(ice,x,h+.119,z,.14,.122,.14)
   }
  }
 }
 // A lava lake below the escarpment. Broken, darker skin floats over the
 // longer tide lines. Only the thin hot streaks move across the current.
 const lava=[0xa52940,0xd52e31,0xed3324,0xff4a12,0xff7811,0xffa61a,0xffcb39];
 const warp=(x,z)=>[x+.32*sin(z*2.314+x),z+.57*sin(x*.58+z*.321)+.19*sin(z*1.93+x*.724)];
 const temp=(x,z)=>sin(x*.32+z*1.74)+sin(x*.76+z*3.72)*.67+sin(z*.62-x*.16)*.62;
 const vertex=([x,z])=>[x,pool,z];
 for(let i=-6;i<18;i++)for(let j=-5;j<14;j++){
  const x=i*8,z=j*8;
  if(x< -8||x>104||z< -8||z>72){
   quad(molten,0xc84436,[x,pool-.12,z],[x,pool-.12,z+8],[x+8,pool-.12,z+8],[x+8,pool-.12,z]);
   continue
  }
  // A shelf under the ragged perimeter seals the lake to the horizon.
  if(x===-8||x===104||z===-8||z===72)
   quad(molten,0xc84436,[x-1,pool-.1,z-1],[x-1,pool-.1,z+9],[x+9,pool-.1,z+9],[x+9,pool-.1,z-1]);
  for(let a=x;a<x+8;a+=2)for(let b=z;b<z+8;b++){
   const [u,v]=warp(a,b),p=vertex([u,v]),q=vertex(warp(a,b+1)),r=vertex(warp(a+2,b+1)),s=vertex(warp(a+2,b));
   const k=min(5,max(0,Math.round(2.72+temp(a,b)*1.41)));
   tri(molten,lava[k],p,q,r);tri(molten,lava[k+floor(rand()*2)],p,r,s);
   if(a<0||a>=W||b<0||b>=H||sample(land,a,b)>1)continue;
   if(k>2&&rand()<.43){
    const e=.23+rand()*.965;
    quad(glints,k>4?0xffef94:0xffbb36,[u-e,pool+.043,v],[u,pool+.043,v+.084],
        [u+e,pool+.043,v-.105],[u+e*.45,pool+.043,v-.114])
   }
   if(k<2&&rand()<.37){
    const e=.41+rand()*.84;

    oval(molten,pick([0x803347,0x722f44,0x8d3744]),u,pool+.023,v,e*.94,.291,6)
   }
  }
 }
 // Broken ribbons of yellow under the plates of cooler rock.
 for(let z=1;z<H;z+=3.8){
  const channel=(x,u)=>[x,pool+.058,z+.71*sin(x*.856+z)+.344*cos(x*.38-z)+u];
  for(let x=0;x<W;x+=1.18){
   const width=.057+.076*rand();
   if(rand()<.33||sample(land,floor(x),floor(z))>9)continue;
   const end=x+.8+.38*rand();
   quad(molten,0xffdb5b,channel(x,0),channel(x+.08,width),channel(end-.06,width*.61),channel(end,0))
  }
 }
 for(let i=0;i<129;i++){
  const x=floor(rand()*W),z=floor(rand()*H);
  if(sample(land,x,z)>-41||abs(z-center(x))<4)continue;
  const h=1.02+rand()*2.84;
  spire(x,z,pool-.04,h,.57+rand()*.54);
  spire(x+.631,z+.19,pool-.04,h*.61,.55);
  spire(x-.61,z+.42,pool-.04,h*.48,.415);
  oval(molten,0xffa335,x,pool+.019,z,1.41,.919,8)
 }
 // Continue the six spillways from the chart over the exact cliff edge.
 const streaks=[];
 for(const [x,from] of [[10,49],[34,57],[44,44],[62,53],[78,40],[91,56]]){
  let z=from;
  while(z<H&&sample(land,x,z)>2)z++;
  if(z>=H||sample(land,x,z+2)>0)continue;
  const a=sample(land,x,z-1),v=sample(land,x,z),edge=z-1+(a-2.25)/(a-v);
  const w=.665;
  for(let i=-4;i<=4;i++){
   const r=i*w/4.5,u=abs(i),h=.069+rand()*.009;
   const roll=(d,t)=>[x+r+d*w/9,[h,h,h-.102,pool][t],edge+[-.67,.087,.327,.669][t]+r*.19];
   for(let j=0;j<3;j++)quad(molten,[sun,0xff9b1e,0xffcb43,0xff7321,0xb63733][u],roll(-1,j),roll(-1,j+1),roll(1,j+1),roll(1,j));
   const y=-rand()*1.98,offset=drops.p.length;
   quad(drops,u>2?0xffbb2e:0xffee89,[0,0,0],[0,-.33,0],[.061,-.29,0],[.061,0,0]);
   streaks.push({x:x+r,z:edge+r*.19,offset,start:y})
  }
  for(const [s,k,c] of [[1.27,.054,0xff7831],[1,.065,0xffb332],[.73,.078,0xffdf72]])
   oval(molten,c,x,pool+k,edge+.583,s,s*.572,8);
  for(const n of [-1,1])boulder(0x753348,x+.84*n,-.048,edge-.29,.216,.292,.51)
 }
 // Low-poly volcanic cones with lava pouring from their craters.
 function volcano(x,z,h,r,n){
  const b=tile(x,z),at=(j,t)=>j*2*PI/n+t;
  const rim=Array.from({length:n},(_,i)=>({
   a:at(i,0),lift:1+rand()*.137,foot:.9+rand()*.184,mid:.418+rand()*.116
  }));
  const row=(j,k)=>{
   const p=rim[j%n],q=p.a,rad=r*[p.foot,p.mid,.23,.193,.149][k];
   return [x+rad*sin(q),pool+h*[0,.441,p.lift-.054,p.lift,p.lift-.094][k],z+rad*cos(q)]
  };
  for(let i=0;i<n;i++){
   for(let k=0;k<4;k++)quad(b,[pick([0x3a2945,0x473252,0x58344a]),pick(escarp),0x933d4c,0xf55b2d][k],
     row(i,k),row(i+1,k),row(i+1,k+1),row(i,k+1));
   tri(molten,0xffc13b,row(i,4),row(i+1,4),[x,pool+h*.97,z]);
   if(i%3===1){
    const p=row(i,3),u=row(i,1),v=row(i,0),q=at(i,.12);
    const bank=(v,d)=>[v[0]+sin(q)*.11+cos(q)*d,v[1]+.12,v[2]+cos(q)*.11-sin(q)*d];
    for(const [p1,p2,w] of [[p,u,r*.039],[u,v,r*.022]])
     quad(molten,0xff7532,bank(p1,-w),bank(p2,-w),bank(p2,w),bank(p1,w))
   }
  }
  for(let j=0;j<6;j++){
   const s=r*(.24+j*.028);
   boulder(j<2?0xc26a5a:0x965c65,x-j*r*.171,pool+h*1.14+j*h*.089,z+sin(j)*.59,s,s*.53,s*.823)
  }
 }
 for(const [x,z,h,r] of [[7,-6,11,11],[34,-15,16,17],[50,-6,8,8],[72,-8,14,14],[98,-11,17,18],
   [113,25,12,14],[110,58,15,13],[72,81,13,16],[31,82,16,17],[-9,69,11,11],[-16,31,16,16],[5,8,6.5,8],[79,65,6.4,5.5]])
   volcano(x,z,h,r,11);
 // A single triangle stream makes cinders drift up past the path even
 // on devices that use the software renderer.
 const motes=[];
 for(let i=0;i<594;i++){
  const x=rand()*W,z=rand()*H;
  const offset=sparks.p.length,r=.016+rand()*.031;
  tri(sparks,pick([0xffd061,0xfff5bf,0xff8c39]),[0,0,0],[0,0,0],[0,0,0]);
  motes.push({x,z,r,offset,phase:rand(),speed:.17+rand()*.23})
 }
 finish(Array.from(chunks.values()),true);chunks.clear();
 finish([molten],false);
 const glow=finish([glints],false),waterfall=finish([drops],false),dust=finish([sparks],false);
 dust.frustumCulled=waterfall.frustumCulled=false;
 const particles=dust.geometry.attributes.position,lines=waterfall.geometry.attributes.position;
 const source=new Float32Array(lines.array);
 let last=-1;
 return function(t){
  if(t===last)return;last=t;
  glow.position.set(.54*sin(.67*t),.011*sin(t*2.67),.19*cos(.89*t));
  for(const {x,z,start,offset} of streaks){
   const f=(t*1.254-start)%1;
   for(let i=offset;i<offset+18;i+=3){
    const y=-.121-f*1.62+source[i+1];
    lines.array[i]=x+source[i];lines.array[i+1]=y;lines.array[i+2]=z+.371-y*.171
   }
  }
  lines.needsUpdate=true;
  for(const {x,z,r,offset,phase,speed} of motes){
   const f=(t*speed+phase)%1,a=r*sin(PI*f),u=x+.52*sin(f*5+z)+f*.773,y=f*5.15-1.56,v=z-.541*cos(x+f*2.3);
   const i=offset/3;
   particles.setXYZ(i,u-a,y,v-a);particles.setXYZ(i+1,u+a,y,v-.27*a);particles.setXYZ(i+2,u+a*.27,y+3.2*a,v+a)
  }
  particles.needsUpdate=true
 }
};
;

// cut-props.js
// The copperworks. All coordinates follow the collision footprints in buildCinderCut.
window.makeCutProps=function(base,{world,landmark,dynamic,batch}){
 const T=window.THREE,{PI,sin,cos}=Math,half=PI/2,tau=2*PI,both=[-1,1];
 const soot=0x1e1933,steel=0x43506c,rim=0x8798b2,basalt=0x4f3c56,ash=0x745368;
 const red=0x9b3930,rust=0xb95a34,copper=0xe7863b,brass=0xffba44,sun=0xffea96,ivory=0xfff3d2;
 const teal=0x18516c,blue=0x2185a3,aqua=0x34d4d4,ice=0xa4ffff,coral=0xf25336;
 const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0),up=new T.Vector3(0,1,0);
 const mats=new Map(),cyls=new Map(),motions=[];
 function group(parent,x=0,y=0,z=0){
  const o=new T.Group();if(parent)parent.add(o);o.position.set(x,y,z);return o
 }
 function put(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...p)=>put(g,cube,c,...p),gem=(g,c,...p)=>put(g,stone,c,...p);
 function tube(g,c,x,y,z,r,h,n=8,ratio=1,d=r){
  const k=n+':'+ratio;
  if(!cyls.has(k))cyls.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return put(g,cyls.get(k),c,x,y,z,r,h,d)
 }
 function beam(g,c,x,y,z,a,b,d,w,h=w){
  const axis=new T.Vector3(a-x,b-y,d-z);
  const obj=box(g,c,(x+a)/2,(y+b)/2,(z+d)/2,w,axis.length(),h);
  obj.quaternion.setFromUnitVectors(up,axis.normalize());return obj
 }
 function disc(g,c,x,y,z,r,t,n=10){
  const o=tube(g,c,x,y,z,r,t,n);o.rotation.x=half;return o
 }
 function attach(parent,child,x,y,z){
  const o=batch(child);(parent||dynamic).add(o);o.position.set(x,y,z);return o
 }
 function moving(owner,update){motions.push({owner,update})}
 function footing(x,z,w,d){
  box(base,basalt,x,.018,z,w,.066,d);
  box(base,steel,x,.071,z,w-.18,.069,d-.18)
 }
 // Spoked bronze sprockets. All teeth and spokes rotate around one axis.
 function gear(g,x,y,z,k){
  const o=group(g,x,y,z);o.scale.setScalar(k);
  for(let i=0;i<10;i++){
   const a=i*tau/10;
   box(o,copper,.9*cos(a),.9*sin(a),0,.31,.28,.23).rotation.z=a
  }
  disc(o,red,0,0,0,.92,.28,12);disc(o,brass,0,0,.1,.83,.16,12);
  disc(o,soot,0,0,.15,.69,.1,12);
  for(let i=0;i<3;i++)box(o,copper,0,0,.214,1.53,.129,.08).rotation.z=i*PI/3;
  disc(o,sun,0,0,.25,.32,.18);disc(o,steel,0,0,.36,.17,.13,6);
  return o
 }
 function girder(g,x,y,z,h){
  box(g,steel,x,y+h*.5,z,.38,h,.38);
  box(g,copper,x,y+h*.5,z+.195,.16,h,.04);
  for(const t of [.12,h-.12]){
   box(g,soot,x,y+t,z,.5,.24,.45);
   box(g,brass,x,y+t,z+.23,.1,.1,.06).rotation.z=PI/4
  }
  box(g,basalt,x,y+.14,z,.65,.29,.63)
 }
 function signalLamp(g,x,y,z){
  box(g,rust,x,y,z,.34,.76,.31);
  box(g,brass,x,y,z+.135,.27,.57,.16);
  box(g,sun,x,y,z+.225,.15,.4,.075)
 }
 function sign(x,z,dir){
  const g=group(base,x,0,z);
  box(g,soot,0,.72,0,.24,1.44,.24);
  box(g,copper,0,.41,.13,.11,.82,.055);
  box(g,steel,0,.15,0,.49,.29,.45);
  box(g,soot,0,1.42,0,1.56,.84,.23);
  box(g,teal,0,1.42,0,1.49,.75,.26);
  box(g,aqua,0,1.8,0,1.6,.085,.29);
  for(const f of both){
   box(g,sun,0,1.42,.15*f,.91,.103,.04);
   for(const s of both)box(g,sun,.33*dir,1.42+s*.119,.15*f,.38,.1,.04).rotation.z=-dir*s*.74
  }
 }
 function station(x,z,s){
  const g=group();
  footing(x,z,4.94,3.84);
  for(let i=0;i<3;i++){
   box(base,steel,x,.135-i*.045,z+1.78+i*.19,3.48+i*.18,.27-i*.09,.21);
   box(base,brass,x,.273-i*.09,z+1.87+i*.19,3.47+i*.18,.031,.055)
  }
  for(const side of both){
   const a=side*1.97;
   for(const b of [1.19,-1.28])girder(g,a,0,b,4.3);
   beam(g,rim,a,.4,-1.27,a,3.86,1.2,.17);beam(g,rust,a,.4,1.2,a,3.86,-1.27,.17);
   beam(g,steel,a-.07*side,3.13,1.21,a-side*.79,3.97,1.21,.25);
   box(g,soot,a,4.11,0,.46,.33,3);
   signalLamp(g,a,1.61,1.46)
  }
  box(g,soot,0,4.14,0,4.72,.31,3.02);
  box(g,copper,0,4.36,0,4.9,.19,3.1);
  box(g,teal,0,4.58,0,4.51,.28,2.78);
  box(g,blue,0,4.77,0,4.07,.16,2.47);
  for(let j=-3;j<=3;j++)box(g,aqua,j*.56,4.859,0,.068,.04,2.44);
  box(g,rust,0,4.26,1.6,4.75,.44,.17);
  box(g,sun,0,4.44,1.71,4.67,.056,.045);
  for(const side of both){
   const q=1.65*side;
   box(g,steel,q,4.95,-.26,.28,.59,.68);
   disc(g,brass,q,5.19,-.22,.29,.29);
   beam(g,soot,q,5.4,-.38,q+s*11,7.76,-10,.087);
   beam(g,soot,q+s*11,7.76,-10,q+s*49,16,-49,.074)
  }
  const owner=landmark(g,x,z,4.82,3.69,5.32);
  const wheels=[];
  for(const side of [-1,0,1]){
   const gearGroup=group();gear(gearGroup,0,0,0,side?.465:.678);
   const wheel=attach(owner,gearGroup,x+side*1.95,4.22,z+1.83);wheels.push(wheel)
  }
  const cabin=group();
  box(cabin,teal,0,1.42,0,2.89,2.44,2.18);
  box(cabin,soot,0,.17,0,3.01,.28,2.3);
  box(cabin,copper,0,.37,0,3.02,.14,2.3);
  box(cabin,rust,0,2.71,0,3.13,.26,2.4);
  box(cabin,brass,0,2.86,0,3.33,.115,2.53);
  box(cabin,steel,0,3.2,0,.31,.66,.41);
  for(const side of both){
   const a=side*.695;
   box(cabin,soot,a,1.72,1.11,1.27,1.57,.09);
   box(cabin,blue,a,1.72,1.16,1.16,1.47,.075);
   box(cabin,aqua,a,1.84,1.21,1.13,1.16,.05);
   box(cabin,ice,a-.2,2.02,1.246,.112,.72,.028).rotation.z=-.61;
   box(cabin,brass,a,.75,1.101,1.2,.35,.075);
   box(cabin,rim,side*1.43,1.72,0,.1,1.58,1.91);
   box(cabin,aqua,side*1.49,1.72,0,.08,1.42,1.76);
   box(cabin,steel,side*1.54,1.72,0,.06,1.52,.13)
  }
  box(cabin,soot,0,1.5,1.165,.126,2.16,.109);
  const car=attach(owner,cabin,x,.31,z+.06);
  // The ore gondola rides both cables. Its load hangs below the crosshead
  // and sways slightly as the carriage eases into each end of its run.
  const cargo=group();
  box(cargo,steel,0,0,0,3.6,.134,.165);
  for(const side of both){
   box(cargo,brass,side*1.65,0,0,.255,.266,.193);
   beam(cargo,soot,.86*side,0,0,.677*side,-1.087,0,.113)
  }
  box(cargo,red,0,-1.352,0,1.671,.777,1.142);
  box(cargo,copper,0,-1.062,0,1.933,.233,1.257);
  box(cargo,steel,0,-1.78,0,1.603,.13,1.207);
  for(let i=-2;i<=2;i++){
   box(cargo,brass,i*.315,-1.486,0,.112,.452,1.206).rotation.z=-.388;
   gem(cargo,i%2?basalt:soot,i*.306,-.873,.162*sin(i*3),.317,.237+.092*cos(i*4),.424)
  }
  const skip=attach(owner,cargo,x,5.4,z-.38);
  moving(owner,t=>{
   car.position.y=.38+.12*sin(1.43*t+x);
   const phase=t*.351+s,at=.59+.392*sin(phase);
   skip.position.set(x+11*s*at,5.4+2.36*at,z-.38-9.62*at);
   skip.rotation.z=.019*cos(phase)*sin(t*2.3);
   for(let k=0;k<3;k++)wheels[k].rotation.z=(k===1?-.6:.9)*s*t
  })
 }
 station(5,31.5,-1);sign(3,35,-1);station(91,33.5,1);sign(93,38,1);
 // A white envelope with a sealing-wax stamp at the chart scrap.
 {
  const g=group(base,world.post.x,0,world.post.y);
  box(g,steel,0,.63,0,.29,1.27,.24);
  box(g,copper,0,.39,.13,.13,.78,.05);
  box(g,red,0,1.41,0,1.65,1.02,.31);
  box(g,brass,0,1.98,0,1.83,.14,.44);
  for(const f of both){
   box(g,ivory,0,1.41,.163*f,1.26,.71,.056);
   for(const s of both)box(g,rust,.295*s,1.5,.205*f,.736,.052,.028).rotation.z=.57*s;
   disc(g,0xf13431,0,1.3,.23*f,.149,.069,8)
  }
 }
 // Ore sidings. Rail sleepers sit just above the terrain under the player's feet.
 function mine(x,z,end,carts){
  const g=group();
  for(let i=-3;i<=3;i++){
   const h=4.17-.49*Math.abs(i)+(i%2)*.24;
   const b=i*.61;
   tube(g,i&1?basalt:ash,b,h*.49,-.45,.845,h,6,.84,.989);
   tube(g,soot,b,h-.22,-.45,.756,.46,6,.85,.875)
  }
  box(g,soot,0,.89,.51,3.47,1.78,1.45);
  disc(g,soot,0,1.36,.74,1.6,.99,14);
  // The segmented copper collar frames the black opening.
  for(let i=0;i<9;i++){
   const a=(i+.5)*PI/9;
   box(g,i%2?steel:rim,1.42*cos(a),1.31+1.42*sin(a),1.251,.284,.484,.199).rotation.z=a
  }
  for(const s of both){
   girder(g,1.79*s,0,1.06,2.91);
   signalLamp(g,1.79*s,1.44,1.31);
   beam(g,rust,1.77*s,2.01,1.21,.92*s,2.92,1.21,.173);
   box(g,brass,1.42*s,.66,1.299,.125,1.34,.11);
   box(g,steel,1.229*s,.31,1.309,.19,.63,.19)
  }
  box(g,steel,0,2.97,1.154,4.46,.485,.465);
  box(g,brass,0,3.2,1.165,4.58,.1,.51);
  gear(g,0,3.01,1.507,.703);
  landmark(g,x,z-1,4.88,3,4.38);
  const l=end-z;
  for(let i=0;i<=l*2;i++)box(base,rust,x,.028,z+i*.5,1.57,.1,.204);
  for(const s of both){
   box(base,steel,x+s*.457,.094,z+l*.5,.145,.098,l+.28);
   box(base,rim,x+s*.457,.148,z+l*.5,.104,.028,l+.285)
  }
  for(const b of carts){
   const skip=group(base,x,0,b);
   box(skip,soot,0,.434,0,1.1,.262,.932);
   box(skip,steel,0,.815,0,1.31,.646,.949);
   box(skip,copper,0,1.044,0,1.469,.188,1.062);
   for(const s of both){
    for(const side of both){
     tube(skip,soot,.527*s,.338,side*.324,.218,.213).rotation.z=half;
     tube(skip,rim,.646*s,.338,side*.324,.107,.061).rotation.z=half
    }
    for(let j=-1;j<=1;j++)box(skip,brass,j*.395,.75,.483*s,.071,.255,.048)
   }
   for(let i=0;i<7;i++){
    const x1=.433*sin(i*2.41),z1=.236*cos(i*2.41);
    gem(skip,i%3?basalt:soot,x1,1.13+.113*sin(i*3),z1,.277,.295,.25).rotation.x=i;
    if(i%2)gem(skip,copper,x1-.08,1.32+.113*sin(i*3),z1,.123,.122,.123)
   }
  }
 }
 mine(27,11,19,[18]);mine(59,46,57,[48,56]);
 for(const [x,z] of [[32,12],[33,12],[25,21],[61,45],[62,46],[55,58],[60,54],[43,41],[57,14]]){
  const g=group(base,x,0,z);g.rotation.y=.08*cos(x*4+z);
  box(g,rust,0,.458,0,.837,.92,.84);
  for(let i=-1;i<=1;i++)box(g,i?rust:copper,i*.255,.935,0,.225,.046,.744);
  for(const s of both){
   box(g,copper,0,.456,.438*s,1.04,.095,.075).rotation.z=s*.75;
   box(g,brass,0,.456,-.438*s,1.04,.095,.075).rotation.z=s*.75;
   box(g,red,s*.33,.456,0,.12,.918,.952);
   box(g,brass,0,.456+s*.391,0,.926,.116,.93)
  }
 }
 // Rising wisps shrink to a point, avoiding alpha and depth sorting in software.
 function vapour(owner,x,y,z,smoke){
  const puff=group();
  gem(puff,smoke?ash:0xc5ffff,0,0,0,1,.805,.717);
  gem(puff,smoke?basalt:0x86e2e5,.64,-.04,-.08,.728,.616,.563);
  const prototype=batch(puff),count=smoke?4:3,drops=[];
  for(let i=0;i<count;i++){
   const p=i?prototype.clone():prototype;
   (owner||dynamic).add(p);drops.push(p)
  }
  moving(owner,t=>{
   for(let i=0;i<count;i++){
    const v=(t*(smoke?.374:.59)+i/count+x*.05)%1;
    const p=drops[i],size=sin(PI*v)*(smoke?.38:.154);
    p.position.set(x+(smoke?1.03:.17)*v+sin(v*4+i)*.115,y+v*(smoke?2.28:1.65),z+.135*cos(v*5));
    p.scale.set(size,size*(smoke?.98:1.48),size)
   }
  })
 }
 function pool(x,z,r){
  const g=group(base,x,0,z),d=1.667;
  tube(g,soot,0,.021,0,r,.23,20,1,d);
  tube(g,teal,0,.139,0,r*.95,.091,20,1,d*.9);
  tube(g,blue,0,.173,0,r*.869,.071,20,1,d*.813);
  tube(g,aqua,0,.196,0,r*.768,.061,20,1,d*.71);
  for(let j=0;j<22;j++){
   const angle=j*tau/22,height=.285+.119*sin(j*73);
   gem(g,j%3?steel:rim,cos(angle)*r,.188,sin(angle)*d,.477,height,.343).rotation.y=-angle-half
  }
  for(let j=0;j<11;j++){
   const angle=j*2.4;
   box(g,ice,sin(angle)*r*(.278+.032*j),.238,.887*cos(angle),.23+.085*sin(j),.015,.046)
  }
  // Copper elbow above a foaming cold-blue spillway.
  tube(g,rust,0,.93,-1.73,.247,1.86);
  for(const h of [.31,1.35,1.755])tube(g,brass,0,h,-1.73,.305,.14);
  tube(g,copper,0,1.72,-1.195,.261,1.099).rotation.x=half;
  tube(g,rust,0,1.571,-.654,.276,.57);
  tube(g,brass,0,1.299,-.654,.345,.185);
  tube(g,aqua,0,.733,-.654,.231,1.046,8,.796);
  box(g,ice,-.05,.721,-.45,.083,.965,.049);
  for(let i=-2;i<=2;i++)gem(g,ice,.141*i,.255,-.615+.16*sin(i*4),.196,.128,.159);
  const ripple=group();
  put(ripple,new T.TorusGeometry(.36,.034,4,14),ice,0,0,0,1).rotation.x=half;
  const wave=attach(dynamic,ripple,x,.252,z-.629);
  moving(null,t=>{const q=(t*.77+x)%1;wave.scale.set(.85+q*1.94,sin(q*PI),.8+q*1.24)});
  for(const v of [-1,0,1])vapour(null,x+v*r*.398,.227,z+.366*cos(v),false)
 }
 pool(32,48,51/16);pool(36,43,38/16);
 // A hot-spring placard at the entrance to the bathing area, on the rim.
 {
  const g=group(base,30.12,0,49.255);
  box(g,steel,0,.753,0,.149,1.512,.146);
  box(g,red,0,1.435,0,1.233,.916,.163);
  box(g,brass,0,1.885,0,1.342,.089,.203);
  box(g,sun,0,1.217,.091,.857,.082,.042);
  for(let i=-1;i<=1;i++){
   box(g,ivory,i*.24-.031,1.391,.092,.074,.197,.038).rotation.z=.395;
   box(g,ivory,i*.24-.031,1.545,.092,.074,.198,.037).rotation.z=-.395
  }
 }
 // The foundry, twin stacks and an arched furnace behind a grate.
 {
  const x=61,z=27.5,g=group();
  footing(x,z,4.955,3.99);
  box(g,basalt,0,1.217,0,4.55,2.43,3.25);
  for(let i=0;i<6;i++){
   const h=.39*i+.19;
   box(g,soot,0,h,0,4.592,.052,3.281);
   for(const s of both)for(let k=0;k<3;k++)box(g,soot,s*2.282,h+.195,k-1.213+(i%2)*.459,.03,.39,.044)
  }
  for(const s of both){
   for(const v of both)girder(g,s*1.942,0,v*1.536,2.594);
   signalLamp(g,1.942*s,1.412,1.828);
   for(let i=-1;i<=1;i++){
    box(g,soot,s*2.301,1.512,i*.779,.121,1.06,.616);
    box(g,coral,s*2.377,1.509,i*.779,.053,.858,.485);
    box(g,brass,s*2.417,1.365,i*.779,.03,.546,.467);
    box(g,steel,s*2.437,1.472,i*.779,.041,.078,.56)
   }
  }
  box(g,soot,0,2.56,0,4.961,.18,3.851);
  box(g,copper,0,2.688,0,4.94,.129,3.82);
  for(let j=0;j<5;j++){
   box(g,j%2?blue:teal,0,2.826+.152*j,0,4.816-.21*j,.196,3.659-.394*j);
   box(g,aqua,0,2.89+.152*j,0,4.832-.21*j,.04,3.683-.394*j)
  }
  box(g,teal,0,3.599,0,3.96,.177,1.782);
  const chimneys=[];
  for(const s of both){
   const a=1.452*s,h=s>0?6.35:5.404;
   tube(g,red,a,(h+2.9)/2,-.623,.524,h-2.9,10,.713);
   for(let i=0;i<5;i++)tube(g,i%2?rust:copper,a,3.684+(h-3.877)*i/4,-.623,.521-.027*i,.121,10);
   tube(g,steel,a,h-.143,-.623,.584,.347,10);
   tube(g,brass,a,h-.011,-.623,.601,.097,10);
   tube(g,soot,a,h+.043,-.623,.414,.027,10);
   chimneys.push([x+a,h,z-.623])
  }
  for(const [j,c] of [soot,copper,red,soot,coral,brass,sun].entries()){
   const r=1.353-j*.148,v=1.675+.044*j;
   disc(g,c,0,.815,v,r,.11,16);
   box(g,c,0,.423,v,r*2,.808,.111)
  }
  for(let j=-2;j<=2;j++)box(g,soot,j*.304,.898,2.044,.094,1.501,.1);
  box(g,rim,0,.206,2.021,2.83,.24,.198);
  box(g,brass,0,.272,2.13,2.779,.066,.051);
  gear(g,0,2.977,1.963,.667);
  const owner=landmark(g,x,z,5.06,4.061,6.44);
  for(const src of chimneys)vapour(owner,...src,true);
  const coals=group();
  for(let j=0;j<5;j++)gem(coals,ivory,.212*(j-2),.27+.05*sin(j),0,.138,.412-.05*Math.abs(j-2),.046);
  const flames=attach(owner,coals,x,.445,z+2.009);
  moving(owner,t=>{flames.scale.y=1+.17*sin(6*t)+.13*sin(11*t)})
 }
 // Obsidian Observatory. Its brass refractor sweeps the eastern horizon.
 {
  const x=78,z=14,g=group();
  footing(x,z,4.96,3.1);
  box(g,steel,0,1.05,0,4.52,2.053,2.761);
  for(const s of both){
   for(let j=-2;j<=2;j++){
    const a=.856*j;
    box(g,soot,a,1.049,1.397*s,.731,1.528,.213);
    box(g,teal,a,1.067,1.515*s,.609,1.313,.081);
    box(g,aqua,a,1.153,1.571*s,.51,1.018,.058);
    box(g,ice,a-.15,1.229,1.605*s,.074,.693,.029);
    box(g,brass,a,.51,1.616*s,.59,.103,.088)
   }
   for(let j=-1;j<=1;j++){
    box(g,soot,2.258*s,1.071,j*.829,.132,1.42,.694);
    box(g,blue,2.321*s,1.071,j*.829,.092,1.17,.508)
   }
  }
  for(const h of [.291,1.919]){
   box(g,soot,0,h,0,4.912,.256,3.388);
   box(g,copper,0,h+.138,0,4.893,.086,3.379)
  }
  const dome=new T.SphereGeometry(1,16,6,0,tau,0,half);
  put(g,dome,teal,0,2.031,0,2.395,2.302,1.709);
  for(let i=0;i<5;i++){
   const a=i*PI/10;
   tube(g,i%2?blue:steel,0,2.044+2.303*sin(a),0,2.417*cos(a),.093,16,1,1.725*cos(a));
   for(let j=0;j<10;j++){
    const b=j*tau/10;
    const u=q=>[2.397*cos(q)*sin(b),2.049+2.304*sin(q),1.716*cos(q)*cos(b)];
    beam(g,j%2?blue:aqua,...u(a),...u(a+PI/10),.082)
   }
  }
  disc(g,soot,0,3.096,1.333,.817,.331);
  disc(g,brass,0,3.096,1.535,.713,.188);
  disc(g,steel,0,3.096,1.654,.616,.112);
  for(let j=0;j<4;j++)box(g,sun,0,3.096,1.727,j%2?.84:1.052,.083,.081).rotation.z=j*PI/4;
  disc(g,ivory,0,3.096,1.796,.248,.107);
  tube(g,steel,.395,4.173,.179,.519,.624,12);
  tube(g,brass,.395,4.461,.179,.539,.107,12);
  const owner=landmark(g,x,z,5,3.42,5.982);
  const telescope=group(),barrel=group(telescope);
  barrel.rotation.z=-1.004;
  tube(barrel,steel,0,-.483,0,.321,1.094,12);
  tube(barrel,rust,0,-.989,0,.413,.203,12);
  tube(barrel,copper,0,1.061,0,.368,2.172,12,1.677);
  for(let j=0;j<4;j++){
   tube(barrel,j%2?brass:rust,0,j*.612,0,.433+.071*j,.16,12)
  }
  tube(barrel,brass,0,2.133,0,.731,.298,14);
  tube(barrel,soot,0,2.281,0,.618,.096,14);
  tube(barrel,blue,0,2.333,0,.544,.069,14);
  tube(barrel,aqua,0,2.365,0,.454,.07,14);
  tube(barrel,ice,-.12,2.415,.151,.143,.032,8);
  disc(telescope,steel,0,0,0,.393,.989);
  disc(telescope,brass,0,0,.534,.269,.125);
  const tubeGroup=attach(owner,telescope,x+.395,4.585,z+.179);
  moving(owner,t=>{tubeGroup.rotation.y=-.68+.264*sin(t*.36)})
 }
 // Warm oil lamps mark the loop past each side trail.
 for(const [x,z] of [[6,28],[14,31],[12,43],[22,31],[26,23],[34,17],[41,26],[37,36],[34,51],[27,56],
  [44,30],[55,21],[63,21],[55,36],[64,47],[57,55],[73,30],[78,36],[87,41],[92,47]]){
  const g=group(base,x,0,z);
  box(g,basalt,0,.172,0,.589,.355,.589);
  box(g,steel,0,.861,0,.205,1.477,.205);
  box(g,copper,0,.875,.108,.086,1.106,.038);
  for(const h of [.429,1.483,2.077])box(g,h>1.5?teal:rust,0,h,0,.54,.146,.54);
  box(g,brass,0,1.765,0,.375,.492,.375);
  box(g,sun,0,1.781,0,.335,.364,.39);
  tube(g,blue,0,2.22,0,.433,.222,4,.266).rotation.y=PI/4;
  gem(g,brass,0,2.359,0,.1,.168,.1)
 }
 return function updateCutProps(t,cam,progress){
  for(const item of motions)if(item.owner?.visible!==false)item.update(t)
 }
};
;

// cut-actors.js
// Cinder Cut. Only the chart's saved flags own the collectibles and bridge.
(function(T){
'use strict';
window.makeCutActors=function(base,{dynamic,batch}){
 const {sin,cos,PI}=Math,up=new T.Vector3(0,1,0),group=()=>new T.Group(),
  ink=0x1d132e,iron=0x503958,steel=0x9c88ab,chrome=0xede4ee,cedar=0x762937,
  copper=0xba4828,brass=0xef842d,gold=0xffbd32,cream=0xfff1b7,mint=0x65ffcd,
  red=0xd5252c,hot=0xff4b18,orange=0xff9516,yellow=0xffec53,white=0xfffcd9;
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),rock=new T.IcosahedronGeometry(),
  materials=new Map(),tubes=new Map(),light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function part(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
  const o=new T.Mesh(geo,materials.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
 }
 const box=(g,c,...a)=>part(g,cube,c,...a),stone=(g,c,...a)=>part(g,rock,c,...a),
  cut=(g,c,...a)=>part(g,gem,c,...a);
 function tube(g,c,x,y,z,r,h,t=1,n=8){
  const key=n+':'+t;
  if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(t,1,1,n));
  return part(g,tubes.get(key),c,x,y,z,r,h,r)
 }
 function limb(g,c,a,b,r,t=0,n=6){
  const d=new T.Vector3(...b).sub(new T.Vector3(...a));
  const o=tube(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,d.length(),t,n);
  o.quaternion.setFromUnitVectors(up,d.normalize());return o
 }
 function bake(g,parent,x=0,y=0,z=0,lit=false){
  const o=batch(g);if(lit)o.material=light;
  o.position.set(x,y,z);parent.add(o);return o
 }
 function pivot(parent,x,y,z,angle=0){
  const o=group();o.position.set(x,y,z);o.rotation.y=angle;parent.add(o);return o
 }
 function star(g,x,y,z,r){
  cut(g,white,x,y,z,r,.18*r,.18*r);
  cut(g,white,x,y,z,.17*r,r*1.35,.17*r);
  cut(g,cream,x,y,z,.15*r,.15*r,r)
 }
 // The rocks persist under the seven stops even after the ore has been taken.
 const minerals=[
  [7,49,0xffad4a],[37,10,0x61e6b8],[24,59,0x94dfff],[45,20,0xff6a8b],
  [62,9,0xcba0ff],[73,11,0x849aff],[90,56,0xff7556]
 ].map(([x,z,tint],i)=>{
  const rocks=pivot(base,x,0,z),crystals=group(),sparks=group();
  tube(rocks,ink,0,.059,0,.55,.112,.84,9);
  for(let j=0;j<7;j++){
   const a=j*PI*2/7,r=.161+.065*sin(2.74*j+i);
   stone(rocks,j%2?0x36223e:iron,.343*sin(a),.108,.343*cos(a),r*1.23,r,r)
  }
  for(let j=-1;j<2;j++){
   const scale=j?j===-1?.52:.71:1,shard=pivot(crystals,.221*j,.11,j===0?-.05:.12);
   shard.rotation.z=-.614*j;shard.scale.setScalar(scale);
   tube(shard,tint,0,.39,0,.183,.78,1.52,5);
   tube(shard,tint,0,.955,0,.278,.35,0,5);
   for(let k=0;k<5;k++){
    const a=k*PI*.4;
    limb(shard,cream,[sin(a)*.28,.78,cos(a)*.28],[0,1.13,0],.012)
   }
  }
  star(sparks,.239,.948,.158,.122);star(sparks,-.376,.688,-.21,.092);star(sparks,.12,1.313,.034,.083);
  const node=pivot(dynamic,x,.023,z);node.name='cutOre'+i;
  bake(crystals,node);return {node,shine:bake(sparks,node,0,0,0,true)}
 });
 function socket(x,z){
  const s=pivot(base,x,0,z);
  for(const [r,y,c] of [[1,.057,ink],[.946,.12,brass],[.833,.157,iron],[.743,.173,0x2c5572]])
   tube(s,c,0,y,0,r,.069,1,12);
  for(let i=0;i<12;i++){
   const a=i*PI/6;stone(s,cream,.89*cos(a),.167,.89*sin(a),.041)
  }
 }
 const signals=[[42,43],[58,16]].map(([x,z],n)=>{
  socket(x,z);
  const post=pivot(dynamic,x,.201,z,n?-.651:1.958),stem=group(),lever=group();
  box(stem,ink,0,.123,0,1.233,.24,.733);
  box(stem,steel,0,.232,0,1.171,.103,.661);
  tube(stem,copper,0,.821,-.112,.144,1.55,.815,10);
  for(let i=0;i<4;i++)tube(stem,i%2?gold:iron,0,.702+i*.237,-.112,.154,.119);
  box(stem,iron,0,1.638,-.115,.814,.894,.347);
  box(stem,brass,0,2.081,-.115,.957,.103,.521);
  for(const s of [-1,1]){
   for(const u of [-1,1]){
    stone(stem,gold,.492*u,.124,s*.373,.049);
    stone(stem,steel,.34*u,1.287,s*.16-.115,.044)
   }
   const barrel=(c,y,z,r,w)=>tube(stem,c,0,y,s*z-.115,r,w,1,12).rotation.x=PI/2;
   barrel(ink,1.68,.198,.36,.121);barrel(brass,1.68,.274,.311,.058);
   barrel(iron,.414,.375,.203,.214);barrel(gold,.414,.482,.118,.041)
  }
  tube(lever,chrome,0,.416,0,.061,.836);
  stone(lever,copper,0,.901,0,.189);stone(lever,gold,0,.963,0,.167,.139,.17);
  stone(lever,white,-.081,1.03,.1,.047);
  bake(stem,post);
  const lenses=[0xff4227,mint].map(c=>{
   const lamp=group();
   for(let s of [-1,1]){
    stone(lamp,c,0,0,s*.313,.271,.271,.151);
    stone(lamp,white,-.089,.106,s*.427,.062,.044,.026)
   }
   return bake(lamp,post,0,1.68,-.115,true)
  });
  return {lenses,handle:bake(lever,post,0,.413,.219)}
 });
 // The south vault opens on a real hinge so the inside and lock read from
 // either side when the camera turns.
 socket(54,60);
 const vault=pivot(dynamic,54,.205,60,-2.42),chest=group(),lid=group(),lock=group();
 box(chest,ink,0,.315,0,1.431,.621,.913);
 box(chest,copper,0,.33,0,1.461,.502,.944);
 box(chest,cedar,0,.328,0,1.471,.127,.951);
 box(chest,gold,0,.617,0,1.513,.057,.971);
 box(chest,ink,0,.653,0,1.298,.021,.783);
 box(lid,ink,0,.038,.466,1.492,.128,.979);
 box(lid,copper,0,.23,.463,1.449,.348,.92);
 box(lid,brass,0,.392,.463,1.447,.135,.67);
 box(lid,iron,0,-.034,.475,1.268,.028,.751);
 // A brass rail motif appears inside the lid after earning the pass.
 for(let s of [-1,1]){
  box(lid,brass,s*.163,-.051,.462,.052,.019,.497).rotation.y=s*.201;
  for(let j=0;j<2;j++)stone(lid,brass,s*.528,-.051,.204+.471*j,.036)
 }
 for(let j=0;j<4;j++)box(lid,gold,0,-.066,.293+.118*j,.374+j*.055,.018,.043);

 for(let s of [-1,1]){
  box(chest,brass,.516*s,.339,0,.16,.628,.973);
  box(lid,gold,.516*s,.23,.46,.16,.414,.955);
  box(lid,gold,.516*s,.42,.463,.16,.116,.728);
  for(const y of [.136,.496])stone(chest,cream,.516*s,y,.488,.038)
 }
 box(lock,ink,0,-.057,.964,.473,.414,.124);box(lock,gold,0,-.057,1.032,.389,.347,.061);
 stone(lock,ink,0,-.037,1.07,.075,.075,.015);box(lock,ink,0,-.1,1.067,.059,.111,.023);
 bake(chest,vault);
 const cover=pivot(vault,0,.676,-.464);bake(lid,cover);
 const clasp=bake(lock,cover),glint=group();star(glint,-.164,.743,.634,.139);
 const vaultStar=bake(glint,vault,0,0,0,true);
 // The torn label sits on the side facing Mina. A second half has slipped
 // down a plank, leaving six scorched paw marks toward the bridge.
 const boxSite=pivot(dynamic,60,.018,35,-1.029),crate=group(),label=group();
 box(crate,cedar,0,.546,0,1.125,1.112,1.112);
 for(let i=0;i<5;i++){
  const x=(i-2)*.222;
  box(crate,i%2?copper:0xcb6331,x,.553,0,.209,1.121,1.152);
  if(i!==3)box(crate,brass,x,1.143+.041*cos(11*i),.028,.197,.068,1.1).rotation.x=.16*sin(8*i)
 }
 for(let y of [.122,.961]){
  box(crate,iron,0,y,0,1.209,.193,1.196);
  box(crate,steel,0,y+.064,0,1.222,.036,1.205);
  for(let s of [-1,1])stone(crate,chrome,s*.485,y,.599,.042)
 }
 for(let j=0;j<2;j++){
  const g=pivot(label,.268*(2*j-1),j?.529:.574,.59);
  g.rotation.z=j?-.123:.069;
  box(g,white,0,0,0,.43,.417,.034);
  for(let i=0;i<6;i++)box(g,ink,(i-2.5)*.063,.02,.022,i%3===1?.051:.026,.287,.012)
 }
 for(let j=0;j<3;j++)limb(label,orange,[.13+.141*j,.742,.636],[.246+.13*j,1.12,.636],.036);
 bake(crate,boxSite);bake(label,boxSite,0,0,0,true);
 const prints=group();
 for(let i=0;i<6;i++){
  const x=.825+.39*i,z=.369+.101*i+.207*(i%2);
  stone(prints,cedar,x,.034,z,.119,.029,.134);stone(prints,gold,x,.062,z,.059,.015,.077);
  for(let j=-1;j<=1;j++)stone(prints,hot,x+.146-.041*j*j,.055,z+.103*j,.045,.021,.043)
 }
 const trail=bake(prints,dynamic,60,.036,35);
 // Blazetail holds a low defensive stance. Separate shoulder, muzzle, ears,
 // flame tips and tail pivots let the body breathe without sliding the paws.
 const fur=0x312240,rim=0x563764,violet=0x893ec2,lilac=0xd78aff,ruff=0xffead3,ash=0xc8b3ba;
 const beast=pivot(dynamic,64,.023,36,.985),feet=group(),chestFur=group(),mane=group(),
  face=group(),glare=group(),jaw=group(),tail=group(),tailTips=group();
 beast.name='cutBeast';beast.scale.setScalar(.88);
 stone(feet,0x532739,0,.029,0,1.396,.037,.583);
 for(let s of [-1,1]){
  const z=s*.382;
  // Front wrists lean under the shoulders, with the far paw braced forward.
  const arm=[-.522,1.189,z],elbow=[-.418,.786,z*1.13],
   wrist=[-.906+s*.213,.224,z*1.52],paw=[wrist[0]-.119,.107,wrist[2]];
  limb(feet,fur,arm,elbow,.247,.727);stone(feet,fur,...elbow,.189);
  limb(feet,fur,elbow,wrist,.163,.652);
  limb(feet,rim,[elbow[0],.801,z*1.31],[-.18,.922,z*1.23],.129);
  limb(feet,violet,wrist,[elbow[0],.697,z*1.181],.139);
  limb(feet,lilac,[wrist[0],.248,wrist[2]+s*.103],[wrist[0]+.178,.479,wrist[2]+s*.07],.062);
  // Bent hind legs and high hocks.
  const hip=[.742,1.162,z*.793],knee=[.563,.764,z],hock=[1.132+s*.317,.531,z*1.243],
   heel=[hock[0]-.157,.175,z*1.43],back=[heel[0]-.098,.108,heel[2]];
  limb(feet,fur,hip,knee,.287,.648);stone(feet,fur,...knee,.192);
  limb(feet,fur,knee,hock,.184,.721);stone(feet,rim,...hock,.142);
  limb(feet,ink,hock,heel,.128,.724);
  limb(feet,violet,heel,[hock[0]+.064,.603,hock[2]],.145);
  limb(feet,rim,[hock[0]-.118,.59,hock[2]],[hock[0]+.151,.79,hock[2]],.108);
  for(let [x,y,p] of [paw,back]){
   stone(feet,ink,x,.049,p,.261,.055,.191);
   stone(feet,violet,x+.028,.153,p,.21,.139,.173);
   for(let j=-1;j<=1;j++){
    const toeX=x-.139+.04*j*j;
    stone(feet,j?0x893bc3:0xb26bff,toeX,y,p+j*.13,.134,.111,.079);
    limb(feet,0x322339,[toeX-.072,.125,p+j*.13],[toeX-.234,.019,p+j*.161],.067);
    limb(feet,steel,[toeX-.098,.15,p+j*.13],[toeX-.194,.063,p+j*.146],.026)
   }
  }
  stone(chestFur,fur,-.504,1.184,z,.288,.383,.213);
  stone(chestFur,fur,.733,1.126,z*.798,.362,.317,.222);
  for(const x of [-.535,.791]){
   const w=x>0?.493:.565;
   limb(chestFur,hot,[x-.068,1.268,s*w],[x+.186,.998,s*w],.079);
   limb(chestFur,orange,[x-.081,1.218,s*w],[x-.109,1.427,s*(w-.071)],.071);
   limb(chestFur,hot,[x+.013,1.256,s*w],[x+.111,1.379,s*(w-.066)],.053)
  }
  for(let j=0;j<3;j++){
   const p=[-.657+j*.16,1.175-j*.068,.317*s],tip=[-.447+j*.185,.688+.071*j,.439*s];
   limb(chestFur,j?ash:ruff,p,tip,.152)
  }
 }
 stone(chestFur,ink,.117,1.126,0,.921,.328,.348);
 stone(chestFur,fur,.035,1.318,0,1.015,.339,.394);
 stone(chestFur,fur,-.568,1.318,0,.467,.475,.484);
 stone(chestFur,fur,.734,1.194,0,.397,.376,.402);
 stone(chestFur,ash,-.829,1.17,0,.343,.374,.317);
 for(let s of [-1,1]){
  limb(chestFur,ruff,[-.889,1.134,.136*s],[-.835,.642,.197*s],.198);
  limb(chestFur,ruff,[-.848,1.18,.292*s],[-.796,.826,.468*s],.162);
  for(let i=0;i<4;i++){
   const x=-.951+.253*i,y=1.519-.056*i;
   limb(chestFur,i%2?fur:rim,[x,y,.275*s],[x+.598,y+.251,.441*s],.164)
  }
 }
 for(let j=0;j<9;j++){
  const x=-.826+.184*j,h=1.589-.046*j,a=j%3;
  limb(mane,red,[x,h-.112,0],[x+.441,h+.316+.118*a,-.048],.203);
  limb(mane,hot,[x,h-.026,0],[x+.327,h+.41+.153*a,.057],.171);
  for(let s of [-1,1])limb(mane,a?orange:yellow,[x,h,.103*s],[x+.264,h+.282+.114*a,.14*s],.109)
 }
 const body=pivot(beast,0,0,0),neck=pivot(body,-1.012,1.435,0,-.237);
 bake(feet,beast);bake(chestFur,body);
 const blaze=bake(mane,body,0,0,0,true);
 stone(face,fur,0,0,0,.456,.399,.377);
 stone(face,ash,-.198,-.128,0,.342,.234,.338);
 stone(face,ruff,-.423,-.121,0,.284,.113,.216);
 stone(face,ink,-.657,-.085,0,.113,.068,.14);
 stone(face,steel,-.694,-.041,.044,.026,.013,.046);
 stone(jaw,ash,-.191,0,0,.224,.074,.167);
 stone(jaw,ink,-.185,.035,0,.236,.045,.165);
 stone(jaw,red,-.196,.054,0,.192,.032,.129);
 for(let s of [-1,1]){
  const a=[.021,.229,s*.192],b=[.214,.773,s*.428];
  limb(face,ink,a,b,.185,0,5);
  limb(face,violet,[-.094,.278,s*.19],[.139,.65,s*.395],.102,0,5);
  limb(face,rim,[-.259,.201,s*.206],[.369,.458,s*.359],.121);
  limb(face,ruff,[-.273,-.133,s*.234],[.226,.021,s*.492],.112);
  limb(face,ruff,[-.17,-.134,s*.219],[.199,-.291,s*.465],.162);
  for(let i=0;i<3;i++){
   limb(face,i%2?rim:fur,[.042,.155-i*.109,s*.285],[.497,.34-i*.169,s*(.389+.065*i)],.141)
  }
  // The slanted gold eye fits between the dark brow and white cheek.
  const mask=pivot(face,-.329,.045,s*.267,-.623*s),
   eye=pivot(glare,-.329,.045,s*.267,-.623*s);
  mask.rotation.z=eye.rotation.z=.451;
  stone(mask,ink,0,0,0,.193,.103,.071);
  stone(eye,orange,-.005,0,s*.043,.151,.073,.041);
  stone(eye,yellow,-.011,0,s*.065,.073,.068,.036);
  stone(eye,ink,-.023,0,s*.099,.017,.057,.015);
  stone(eye,white,-.055,.031,s*.103,.022);
  limb(mask,hot,[.013,.085,s*.031],[.214,.117,s*.047],.038);
  limb(face,white,[-.549,-.166,s*.139],[-.528,-.324,s*.146],.047)
 }
 limb(face,orange,[-.288,.236,0],[-.131,.495,0],.065);
 bake(face,neck);const eyes=bake(glare,neck,0,0,0,true),mouth=bake(jaw,neck,-.228,-.309,0);
 // Sweep a banded flame around a curved spine. Soft joint overlaps hide the
 // seams where the tail curls over its back. Broad side flares color the tip.
 const spine=[[0,0,.18],[.478,.099,.284],[.746,.447,.385],[.786,.824,.396],
  [.511,1.164,.327],[.12,1.287,.202],[-.189,1.215,.116],[-.494,1.062,.008]];
 for(let j=1;j<spine.length;j++){
  const [x,y,r]=spine[j-1],[u,v,h]=spine[j];
  limb(tail,red,[x,y,0],[u,v,0],r,h/r,8);stone(tail,hot,x,y,0,r*1.13,r*1.13,r*1.13);
  for(let s of [-1,1]){
   for(let i=0;i<3;i++){
    const d=[.61,1.061,1.383][i],m=[.776,.492,.292][i];
    limb(tail,[hot,orange,yellow][i],[x,y,s*r*d],[u,v,s*h*d],r*m,h/r);
    stone(tail,[hot,orange,yellow][i],x,y,s*r*d,r*m*1.21)
   }
  }
 }
 for(let s of [-1,1]){
  limb(tail,yellow,[.632,.477,s*.46],[1.033,.987,s*.28],.086);
  limb(tail,cream,[.409,.301,s*.327],[.767,.608,s*.506],.054);
  limb(tail,orange,[.591,.847,s*.431],[.041,1.08,s*.139],.134);
  limb(tail,yellow,[.587,1.181,s*.403],[.308,1.614,s*.171],.097)
 }
 for(let [x,y,u,v,r] of [[.673,.277,1.279,.661,.19],[.793,.724,1.041,1.543,.239],
  [.646,1.041,.309,1.862,.277],[.242,1.248,-.153,1.625,.162],[.111,1.233,-.374,.963,.099],
  [.577,.817,.187,1.006,.153],[.392,.193,.819,-.192,.172]]){
  limb(tailTips,hot,[x,y,0],[u,v,0],r);
  for(let s of [-1,1])limb(tailTips,orange,[x,y,r*s*.817],[u*.86+x*.14,v*.86+y*.14,.035*s],r*.479)
 }
 const curl=pivot(body,.79,1.195,0);
 bake(tail,curl,0,0,0,true);const tips=bake(tailTips,curl,0,0,0,true);
 function motes(n,r){
  const g=group();
  for(let j=0;j<n;j++){
   const a=2.39996*j;
   cut(g,j%2?yellow:orange,r*sin(a),.466*sin(4.174*j),r*cos(a),.036,.096,.036).rotation.z=-.244
  }
  return g
 }
 const cinders=bake(motes(9,.588),beast,.572,2.407,0,true),ashes=bake(motes(6,.361),boxSite,0,1.407,0,true);
 function breathe(t){
  const a=sin(4.522*t),f=sin(11.631*t);
  body.position.y=.029*a;neck.rotation.y=-.297+.062*sin(t*1.7);neck.rotation.z=.052*a;
  mouth.rotation.z=.127+.1*sin(t*4.522+.51);
  eyes.visible=t%3.9<3.775;blaze.scale.y=.999+.043*f;
  curl.rotation.z=.074*sin(2.882*t);curl.rotation.y=-.19+.168*sin(2.041*t);
  tips.scale.y=1+.055*sin(12.4*t);tips.rotation.x=.132*f;
  cinders.position.y=2.403+.602*(t*1.22%1);cinders.rotation.y=t*.992
 }
 // All five columns of the fire front share the crossing's original beat.
 // The leading edge burns away first. Sparks stop before steam dissipates.
 const wall=pivot(dynamic,68,.082,37.5);wall.name='cutFire';
 const fronts=Array.from({length:5},(_,j)=>{
  const side=j%2?1:-1,x=.127*side,z=.693*(j-2),height=2.592-.259*Math.abs(j-2);
  const root=pivot(wall,x,0,z),flame=group(),plume=group();
  for(const [r,h,c] of [[.633,.109,red],[.548,.211,hot],[.447,.282,yellow]])
   stone(flame,c,0,.027,0,r,h,.888*r);
  // Layer curved tongues facing both walks along the Cut. The white-hot
  // cores sit in front of the taller red edges.
  for(const [k,c,r,h,depth] of [[0,red,.415,1,0],[1,hot,.377,.855,.107],[2,orange,.305,.714,.237],
   [3,yellow,.223,.529,.364],[4,white,.137,.281,.494]]){
   for(let e of k?[-1,1]:[1]){
    const a=[depth*e,.147,0],b=[depth*e,h*.315*height,-side*.058],
     m=[depth*e*.895,h*.624*height,side*.119],v=[depth*e*.834,h*height,-side*(.224-.029*k)];
    limb(flame,c,a,b,r,.91);limb(flame,c,b,m,r*.91,.728);limb(flame,c,m,v,r*.668);
    stone(flame,c,...b,r*.964,r*.977,r*.921);
    if(k<3)limb(flame,c,[depth*e,.554,side*.267],[depth*e,1.653-.274*k,side*.546],r*.511)
   }
  }
  for(let i=0;i<7;i++){
   const a=i*2.399+1.9*j;
   stone(plume,i%2?0xc5c2d8:0xffefd6,.346*cos(a),.582*sin(3.812*i+j),.479*sin(a),.186+i*.021)
  }
  return {root,body:bake(flame,root,0,0,0,true),sparks:bake(motes(5,.373),root,0,0,0,true),
   steam:bake(plume,wall,x,0,z),x,z,height}
 });
 function bridge(t,age){
  for(let j=0;j<fronts.length;j++){
   const {root,body,sparks,steam,x,z,height}=fronts[j],d=age-.55-.17*j;
   const s=1-Math.min(1,Math.max(0,d/.63));
   root.visible=s>0;
   if(root.visible){
    root.scale.setScalar(s);body.rotation.set(.108*sin(t*8.73+j),0,.072*cos(t*9.532+j));
    body.scale.y=1+.12*sin(t*10.8+j*1.586)+.074*sin(t*7.79+j);
    sparks.position.y=height*(.712+.579*((t*1.079+j*.443)%1));
    sparks.rotation.y=j+t*1.629
   }
   const u=d/1.74;
   steam.visible=u>0&&u<1;
   if(steam.visible){
    steam.position.set(x+u*(.38+.64*sin(j*1.927)),.274+3.17*u,z+.44*u*cos(j*4.14));
    steam.rotation.y=u*3+j;steam.scale.setScalar(1.382*sin(PI*u))
   }
  }
 }
 return function update(t,progress,clearAge=-1,burning=false){
  const s=progress.roads.cut;
  for(let j=0;j<minerals.length;j++){
   const {node,shine}=minerals[j];
   node.visible=!s.found.includes(j);
   if(node.visible){
    node.rotation.y=j*2.194+.223*sin(t+j);shine.rotation.y=t*1.612+j;
    shine.scale.y=1+.119*sin(4.126*t+j);shine.position.y=.034*sin(t*2+j)
   }
  }
  for(let j=0;j<signals.length;j++){
   const on=s.levers.includes(j),{lenses,handle}=signals[j];
   handle.rotation.z=on?-.777:.777;
   lenses[0].visible=!on;lenses[1].visible=on;
   lenses[+on].scale.y=.96+.073*sin(4.82*t)
  }
  cover.rotation.x=s.vault?-1.869:0;clasp.visible=vaultStar.visible=!s.vault;
  vaultStar.scale.setScalar(.711+.413*sin(t*4.737));
  boxSite.visible=burning;beast.visible=trail.visible=burning&&s.trace===2;
  if(beast.visible)breathe(t);
  if(burning){ashes.rotation.y=t*1.661;ashes.position.y=1.427+.488*(t*.906%1)}
  wall.visible=burning||clearAge>=0&&clearAge<3;
  if(wall.visible)bridge(t,burning?-1:clearAge)
 }
};
})(window.THREE);
;

// cut-tracks.js
// Mineral-rich seams mark repeatable volcanic encounters.
window.makeCutTracks=function(base,{batch,dynamic}){
 const T=window.THREE,{sin,cos,PI}=Math, group=()=>new T.Group();
 const gem=new T.OctahedronGeometry(1),rock=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,12);
 const ink=0x142b47,glow=0x5cffe8;
 const mats=new Map(),wild=[];
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const dot=(g,c,...a)=>mesh(g,rock,c,...a);
 const bake=(g,x,y,z)=>{const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o};
 for(const {x,y:z} of cutTracks){
   const bedG=group();
   for(let i=0;i<11;i++){
     const u=sin(i*2.4),v=cos(i*2.4),h=.26+.073*(i%4);
     dot(bedG,i%2?0x58425e:0x826475,x+u*.4,.138,z+v*.4,.175,.12,.176);
     const f=mesh(bedG,gem,[0x157880,0x67edbe,0x13aa9a][i%3],x+u*.24,.139+h*.38,z+v*.24,.087,h,.117);
     f.rotation.x=.59*v;f.rotation.z=-.61*u
   }
   const b=group();
   for(const [r,c,h] of [[.396,glow,.073],[.356,ink,.1]])mesh(b,cyl,c,0,0,0,r,h,r).rotation.x=PI*.5;
   dot(b,glow,0,-.092,.081,.181,.14,.076);
   for(let j=-1;j<=1;j++)dot(b,glow,j*.171,.152-.055*Math.abs(j),.078,.064,.087,.059);
   wild.push({icon:bake(b,x,1.14,z),bed:bake(bedG,0,0,0)})
 }
 return (t,cam)=>{
  wild.forEach(({icon,bed},i)=>{
   icon.visible=bed.visible=cutTracks[i].x<nextGate();
   icon.position.y=1.14+.096*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  })
 }
};
;

// cut-lift.js
// The return journey follows the same suspended cable in reverse.
window.makeCutLift=function({batch,makeHero}){
 const T=window.THREE,{sin,cos,PI}=Math;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.12,126),car=new T.Group();
 const land=new T.Group(),shell=new T.Group(),mat=new Map(),cube=new T.BoxGeometry(),
       cone=new T.CylinderGeometry(.49,1,1,9),sphere=new T.IcosahedronGeometry(1,0);
 const brass=0xffb643,brine=0x027679,dark=0x26213a,red=0xbc472a;
 const sun=new T.DirectionalLight(0xffede2,2);sun.position.set(-4,8,3);
 scene.background=new T.Color(0xffb687);scene.fog=new T.FogExp2(0xffab76,.023);
 scene.add(sun,new T.HemisphereLight(0xfff6f1,0xffb282,1.68),car);
 const put=(group,geo,tint,x,y,z,w=1,h=w,d=w)=>{
   if(!mat.has(tint))mat.set(tint,new T.MeshLambertMaterial({color:tint}));
   const m=new T.Mesh(geo,mat.get(tint));m.position.set(x,y,z);m.scale.set(w,h,d);group.add(m);return m
 };
 const box=(g,...a)=>put(g,cube,...a);
 const strand=(z,y,width)=>box(land,dark,0,y,z,64,width,width).rotation.z=Math.atan(.28);
 strand(0,3.42,.079);strand(-.06,3.86,.052);
 box(land,0x229bb1,-29,-10,-16,61,.44,73);
 box(land,0xfc6638,32,-10,-16,61,.44,73);
 for(let i=0;i<85;i++){
  const x=i%17*5-40+1.6*sin(i),z=-8-Math.floor(i/17)*8+2*cos(i);
  const h=4+3.2*sin(i*1.49)+(.24*x)+2.7*Math.floor(i/17);
  const tall=Math.max(1,h);
  put(land,cone,[0x503454,0x5e3648,0x42283d][i%3],x,-10+tall*.5,z,5,tall,4.1);
  put(land,cone,x<0?0x265059:0xad5033,x,tall-9.88,z,2.6,.4,2.22);
 }
 for(let i=0;i<4;i++){
  const x=-25+i*17,h=13+(i%2)*4.7;
  put(land,cone,0x5a3451,x,-7+h*.5,-28,10,h,10);
  put(land,cone,0xdc5131,x,h-6.08,-28,5.2,2.3,5.2);
  put(land,cone,0xffdc52,x,h-4.91,-28,2.61,.22,2.61);
  for(let j=0;j<7;j++)put(land,sphere,0x9e6672,x+.46*j,h-4+j*1.24,-28+cos(j),1.02+j*.36,1.82,1.15+j*.3)
 }
 for(const x of [-16,17])for(const z of [-1.65,1.65]){
  const high=4.74+.28*x;
  box(land,dark,x,high*.5-5,z,.54,high+10,.57);
  box(land,brass,x,high,z*.5,1.08,.41,2.3);
  for(let j=0;j<4;j++)box(land,red,x,high-j*2,z,.69,.29,.72);
 }
 // An open-sided teal cabin with safety rails and the player's actual Seeker.
 for(const [y,w,h,d,c] of [[.09,3.42,.27,2.27,dark],[.32,3.3,.23,2.19,brine],[.45,3.32,.07,2.21,brass],[2.44,3.53,.17,2.41,red],[2.57,3.29,.11,2.19,brass],[2.97,.18,.83,.25,dark],[3.29,1.45,.18,.37,dark]])box(shell,c,0,y,0,w,h,d);
 for(const sign of [-1,1]){
  for(const side of [-1,1]){
   box(shell,brine,sign*1.47,1.42,side, .141,2.09,.137);
   box(shell,brass,sign*1.47,1.16,side,.193,.31,.191)
  }
  box(shell,brine,0,.59,sign,3.1,.46,.128);
  box(shell,brass,0,.83,sign,3.13,.087,.143);
  box(shell,brine,sign*1.46,.632,0,.12,.43,2);
  box(shell,brass,sign*1.47,.86,0,.15,.079,2);
  const wheel=put(shell,new T.CylinderGeometry(.196,.196,.16,12),dark,sign*.53,3.48+.145*sign,0);
  wheel.rotation.x=PI/2;
  put(shell,sphere,brass,sign*.53,3.48+.145*sign,.098,.116,.116,.044);
  put(shell,sphere,0xffee8c,sign*1.48,2.31,1.1,.117,.141,.119)
 }
 box(shell,dark,0,.63,1.096,.43,.43,.098).rotation.z=PI/4;
 box(shell,brass,0,.63,1.154,.294,.294,.082).rotation.z=PI/4;
 box(shell,dark,0,.63,1.215,.151,.151,.06).rotation.z=PI/4;
 car.add(batch(shell));scene.add(batch(land));
 let hero,last;
 return (r,w,h,f,look)=>{
  if(look!==last){
   if(hero)car.remove(hero);
   hero=makeHero(look);last=look;car.add(hero);hero.position.set(.027,.494,.18);
   hero.rotation.y=-2.63;hero.scale.setScalar(.92)
  }
  const x=(f-.5)*25,y=.28*x;
  car.position.set(x,y,0);car.rotation.z=.014*sin(PI*f*3);
  hero.userData.animate?.(2.7*f,0,0,0);
  const u=f*.69-.43,l=Math.max(6.83,5.3/(w/h));
  cam.position.set(x+sin(u)*l,y+2.56,cos(u)*l);
  cam.lookAt(x,y+1.55,0);cam.aspect=w/h;cam.updateProjectionMatrix();
  r.render(scene,cam)
 }
};
;

// fall-town.js
// Emberfall. Terrain follows the original town and the expanded ward footprints.
window.makeFallTown=function(base,{world,landmark,dynamic,batch}){
 const T=window.THREE,{PI,sin,cos}=Math,half=PI/2,tau=2*PI,both=[-1,1];
 const soot=0x1e1933,steel=0x43506c,rim=0x8798b2,basalt=0x4f3c56,ash=0x745368;
 const red=0x9b3930,rust=0xb95a34,copper=0xe7863b,brass=0xffba44,sun=0xffea96,ivory=0xfff3d2;
 const teal=0x18516c,blue=0x2185a3,aqua=0x34d4d4,ice=0xa4ffff,coral=0xf25336;
 const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0),up=new T.Vector3(0,1,0);
 const mats=new Map(),cyls=new Map(),motions=[];
 function group(parent,x=0,y=0,z=0){
  const o=new T.Group();if(parent)parent.add(o);o.position.set(x,y,z);return o
 }
 function put(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...p)=>put(g,cube,c,...p),gem=(g,c,...p)=>put(g,stone,c,...p);
 function tube(g,c,x,y,z,r,h,n=8,ratio=1,d=r){
  const k=n+':'+ratio;
  if(!cyls.has(k))cyls.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return put(g,cyls.get(k),c,x,y,z,r,h,d)
 }
 function beam(g,c,x,y,z,a,b,d,w,h=w){
  const axis=new T.Vector3(a-x,b-y,d-z);
  const obj=box(g,c,(x+a)/2,(y+b)/2,(z+d)/2,w,axis.length(),h);
  obj.quaternion.setFromUnitVectors(up,axis.normalize());return obj
 }
 function disc(g,c,x,y,z,r,t,n=10){
  const o=tube(g,c,x,y,z,r,t,n);o.rotation.x=half;return o
 }
 function attach(parent,child,x,y,z){
  const o=batch(child);(parent||dynamic).add(o);o.position.set(x,y,z);return o
 }
 function moving(owner,update){motions.push({owner,update})}
 let seed=2213;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const hot=0xff7631,gold=0xffd458,wood=0x612f36,clay=0xc5694a;
 const {land,coreGrid,blocked}=world;
 function at(x,z){
  if(x<0||x>=84||z<0||z>=62)return 0;
  const l=land[x+z*84],c=coreGrid[z]?.[x]||0;
  return l>=2?l:c===2?4:c===3?3:l||c?2:0
 }
 // Build the paving and lava in contiguous strips, with only exposed cliff walls.
 function sheet(parent,lit=false){
  const p=[],c=[],color=new T.Color();
  function face(col,a,b,d,e){
   color.setHex(col);
   for(let v of [a,b,d,a,d,e]){p.push(...v);c.push(color.r,color.g,color.b)}
  }
  function slab(col,x,y,z,w,d){
   const l=x-w/2,r=x+w/2,f=z+d/2,b=z-d/2;
   face(col,[l,y,b],[l,y,f],[r,y,f],[r,y,b])
  }
  function finish(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.computeVertexNormals();
   const M=lit?T.MeshBasicMaterial:T.MeshLambertMaterial;
   const mesh=new T.Mesh(geo,new M({vertexColors:true,side:T.DoubleSide}));parent.add(mesh);return mesh
  }
  return {face,slab,finish}
 }
 const shadows=sheet(dynamic,true);
 const ground=sheet(base),melt=sheet(dynamic,true),rivers=sheet(dynamic,true);
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
 for(let z=-12;z<74;z+=2)for(let x=-12;x<98;x+=2){
  // Suppress hidden parts of the lake beneath the solid platforms.
  let covered=true;
  for(let k=-1;k<=1;k++)for(let j=-1;j<=1;j++){
   const a=at(x+k,z+j);if(!a||a>3)covered=false
  }
  if(covered)continue;
  melt.slab(pick([0xe72a21,0xf44120,0xf33824,0xff5121]),x,-2,z,2.01,2.01);
  for(let i=0;i<((x<1||z<1||x>83||z>60)?1:2);i++)rivers.slab(i?hot:gold,x+rnd()*2,-1.97,z+rnd()*2,.4+rnd()*1.25,.05+.19*rnd())
 }
 melt.finish();const flow=rivers.finish();
 for(let z=0;z<62;z++)for(let x=0;x<84;x++){
  const k=at(x,z);if(!k)continue;
  const road=k===3,span=k>=4,horiz=k===4;
  ground.slab(span?soot:road?0x99524b:0x54374b,x,.035,z,1,1);
  if(span){
   for(const s of both)ground.slab(pick([rust,clay,0xc17b61]),x+(horiz?s*.25:0),.05,z+(horiz?0:s*.25),horiz?.465:.99,horiz?.99:.465)
  }else{
   const col=road?pick([0xe49a65,0xebaa75,0xdf9166,0xe99669]):pick([0x81566a,0x75556a,0x845b6d,0x745167]);
   ground.slab(col,x,.05,z,.977,.977);
   if(!road&&rnd()<.29)ground.slab(ash,x-.18,.053,z+.27,.34,.058)
  }
  for(const [a,b] of dirs){
   const s=at(x+a,z+b),u=x+a*.49,v=z+b*.49;
   if(s){
    if(road&&s===2)ground.slab(brass,u,.056,v,a?.072:1,b?.072:1);
    continue
   }
   const wall=(col,lo,hi)=>ground.face(col,[u+b*.5,lo,v-a*.5],[u-b*.5,lo,v+a*.5],[u-b*.5,hi,v+a*.5],[u+b*.5,hi,v-a*.5]);
   wall(span?steel:basalt,-.41,.045);
   if(!span){
    const h=-1-rnd()*.56;wall(soot,h,-.41);wall(red,-1.86,h);wall(hot,-2,-1.85);
    ground.slab(copper,u,.059,v,a?.12:1,b?.12:1)
   }else{
    box(base,wood,u,.34,v,a?.095:1,.12,b?.095:1);
    if((x+z)%2===0){box(base,steel,u,-.79,v,.2,2.8,.2);box(base,brass,u,.63,v,.23,.085,.23)}
   }
  }
 }
 ground.finish();
 // Basalt teeth along the molten channels.
 for(let i=0;i<224;i++){
  const x=Math.floor(rnd()*86),z=Math.floor(rnd()*62);
  if(at(x,z)||dirs.some(([a,b])=>at(x+a,z+b)))continue;
  const h=.5+1.9*rnd(),r=.27+.48*rnd();
  tube(base,basalt,x,h/2-2.1,z,r,h,6,.68);
  tube(base,red,x,-1.91,z,r+.02,.18,6,.96)
 }
 const vents=[];
 function smoke(x,y,z,steam=false){vents.push([x,y,z,steam])}
 function peak(x,z,r,h){
  tube(base,pick([basalt,0x66344a,0x55334e]),x,h/2-3,z,r,h,7,.27);
  tube(base,red,x,h-3,z,r*.31,.79,7,.86);
  tube(base,hot,x,h-2.56,z,r*.25,.2,7);
  const a=Math.atan2(42-x,30-z);
  for(let j=-1;j<=1;j++){
   const b=a+j*.43;
   beam(base,j?coral:hot,x+sin(b)*r*.28,h-2.53,z+cos(b)*r*.28,x+sin(b)*r,-2,z+cos(b)*r,j?.32:.62)
  }
  smoke(x,h-2.4,z)
 }
 for(let i=-1;i<=6;i++){peak(15*i,-11-rnd()*4,12,7+10*rnd());peak(15*i,75,12,8+10*rnd())}
 for(const x of [-12,97])for(let z=3;z<=67;z+=14)peak(x,z,11,7+rnd()*11);
 // Overflow channel above the glassworks.
 for(let x=46;x<=88;x+=6){
  box(base,basalt,x,.6,2,1.5,6,1.9);
  for(let s of both)beam(base,steel,x,1,2,x+s*2.5,3.5,2,.59,1.7)
 }
 box(base,soot,67,3.8,2,48,.9,2);box(base,hot,67,4.26,2,48,.38,2);
 for(const x of [48,66,82]){
  box(base,coral,x,1.12,3.2,2,6.62,.84);
  for(let i=-1;i<=1;i++)box(base,i?hot:gold,x+i*.58,1.12,3.65,i?.57:.27,6.65,.1)
 }
 function lantern(g,x,y,z,r=.2){
  tube(g,brass,x,y,z,r*.82,2.8*r,6);
  tube(g,hot,x,y,z,r,2.2*r,6);tube(g,sun,x,y,z,r*1.01,1.28*r,6)
 }
 function string(a,b,z){
  for(let x of [a,b])box(base,wood,x,1.85,z,.11,3.7,.11);
  for(let i=0;i<8;i++){
   const x=a+(b-a)*i/8,v=3.64-.52*sin(i*PI/8);
   beam(base,soot,x,v,z,x+(b-a)/8,3.64-.52*sin((i+1)*PI/8),z,.026);
   if(i)lantern(base,x,v-.22,z,.135)
  }
 }
 function roof(g,y,w,d,col){
  for(let i=0;i<2;i++){
   const l=w-i*.83,b=d-i*.85;
   box(g,i?copper:wood,0,y+i*.41,0,l+.1,.13,b+.09);
   tube(g,i?(col===teal?0x146981:col===red?0xc74432:col):col,0,y+.29+i*.41,0,l*.707,.44,4,.77,b*.707).rotation.y=PI/4
  }
  box(g,copper,0,y+.95,0,w*.7,.11,.23);
  for(let s of both)box(g,gold,s*w*.35,y+1.03,0,.23,.32,.27)
 }
 function chimney(g,x,z,y,h,r){
  tube(g,steel,x,y+h/2,z,r,h,8,.78);
  for(let j of [.2,.8,1])tube(g,j===.8?copper:soot,x,y+h*j,z,r*(j===.2?1.05:.94),r*.42);
  tube(g,hot,x,y+h+r*.23,z,r*.68,.08)
 }
 function house(x,z,col,type){
  const g=group(),w=type?6.45:4.48,d=4.46,h=type?2.95:2.18,f=d/2;
  box(g,basalt,0,.32,0,w+.19,.62,d+.13);
  box(g,type?0xd67c54:clay,0,h*.5+.22,0,w,h-.44,d);
  for(let s of both){
   for(let j of both)box(g,wood,s*(w/2-.1),h/2,j*f,.23,h,.21);
   for(let a of [-1,0,1]){
    box(g,wood,s*w/2,1.42,a*1.21,.13,1.2,1.05);
    box(g,brass,s*(w/2+.07),1.42,a*1.21,.041,.86,.78)
   }
   const u=s*w*.325;
   box(g,wood,u,1.39,f,w*.23,1.35,.12);
   box(g,gold,u,1.39,f+.06,w*.21,1.05,.04);
   box(g,wood,u,1.39,f+.1,.072,1.07,.06);box(g,wood,u,1.5,f+.1,w*.21,.06,.06);
   box(g,wood,s*.85,1.19,f+.09,.21,2.45,.19);
   lantern(g,s*1.12,2.02,f+.25,.21)
  }
  box(g,type?soot:wood,0,1.09,f,1.6,2.14,.09);
  box(g,brass,0,2.18,f+.14,2,.145,.2);
  if(type){
   box(g,copper,0,.087,f+.22,1.85,.12,.48);
   box(g,wood,0,2.72,f+.25,1.03,1.03,.15).rotation.z=PI/4;
   box(g,col,0,2.72,f+.345,.88,.88,.08).rotation.z=PI/4;
   if(type==='inn'){
    box(g,ivory,0,2.69,f+.4,.8,.14,.05);
    box(g,ivory,-.32,2.76,f+.4,.11,.37,.05);
    box(g,ivory,.33,2.6,f+.4,.11,.2,.05)
   }else{
    tube(g,ivory,0,2.8,f+.42,.2,.21,5,2,.06);
    tube(g,ivory,0,2.61,f+.42,.27,.21,5,.5,.06);
    chimney(g,1.91,-.53,2.7,2.53,.58);smoke(x+1.91,5.34,z-.53)
   }
  }else for(let y of [.51,1.15])box(g,copper,0,y,f+.19,1.8,.115,.13);
  roof(g,h+.1,w+.7,d+.69,col);
  if(type)roof(g,h+.91,w*.7,d*.72,col);
  landmark(g,x,z,w,d,type?5.2:3.4)
 }
 house(14,15,teal,'inn');house(28,15,red,'forge');
 for(let [x,z,c] of [[7,14,rust],[24,11,blue],[41,26,teal]])house(x,z,c);
 function footing(x,z,w,d){
  box(base,basalt,x,-1.2,z,w,2.4,d);box(base,steel,x,-.1,z,w+.08,.25,d+.08)
 }
 function pillar(g,x,z,h){
  box(g,steel,x,h*.5,z,.29,h,.29);
  for(let y of [.24,h*.76,h-.13])box(g,copper,x,y,z,.39,.16,.39);
  box(g,soot,x,.32,z,.48,.54,.48);box(g,brass,x,.57,z,.52,.1,.52)
 }
 function crest(g,x,y,z,k){
  for(const [r,c] of [[1,wood],[.84,gold],[.65,coral],[.33,sun]]){
   box(g,c,x,y,z-k*r*.13,k*r,k*r,.09*k).rotation.z=PI/4
  }
 }
 function wheel(g,r){
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   box(g,copper,sin(a)*r,cos(a)*r,0,.22*r,.26*r,.29*r).rotation.z=-a;
   if(i%2===0)box(g,brass,sin(a)*r*.46,cos(a)*r*.46,r*.14,r*.11,r*.88,r*.11).rotation.z=-a
  }
  disc(g,brass,0,0,0,r,r*.27,12);disc(g,steel,0,0,.09*r,.84*r,r*.15,12);
  disc(g,soot,0,0,.17*r,.34*r,r*.19);disc(g,gold,0,0,.26*r,.2*r,r*.09)
 }
 // Cable station and insulated cabin.
 {
  footing(6,21,5,5);const g=group();
  for(let s of both){
   pillar(g,s*1.93,.9,4.25);pillar(g,s*1.93,-1.3,4.25);
   beam(g,steel,0,4.5,s*.48,-24,10,s*.48,.065);
   box(g,steel,s*1.93,4.02,-.22,.45,.4,2.71)
  }
  box(g,soot,0,4.07,0,4.5,.36,2.23);box(g,brass,0,4.12,1.12,4.47,.091,.07);
  box(g,soot,0,3.53,.22,.26,1.26,.36);box(g,steel,0,.21,.52,4.54,.34,3.8);
  box(g,brass,0,.29,2.44,4.5,.096,.045);
  const c=group(g,0,0,.55);
  box(c,red,0,1.81,0,3.04,2.35,2.29);
  for(let s of both){
   for(let i=-1;i<=1;i++){
    const x=i*.933;
    box(c,soot,x,2.2,s*1.15,.89,1.16,.075);
    box(c,blue,x,2.2,s*1.2,.765,.98,.06);
    box(c,aqua,x,2.41,s*1.24,.765,.56,.08);
    box(c,ice,x-.24,2.52,s*1.29,.12,.25,.04)
   }
   box(c,soot,s*1.51,2.16,0,.08,1.2,1.85);
   box(c,blue,s*1.55,2.16,0,.09,1.01,1.66);
   box(c,aqua,s*1.6,2.36,0,.09,.62,1.66);
   box(c,soot,s*1.66,2.16,0,.07,1.15,.08)
  }
  for(let y of [.8,1.48,2.9])box(c,brass,0,y,0,3.18,.09,2.38);
  box(c,coral,0,3.07,0,3.33,.26,2.62);box(c,soot,0,.61,0,3.25,.16,2.5);
  crest(c,0,1.26,1.34,.65);
  const station=landmark(g,6,21,4.8,4.8,4.8),hub=group();wheel(hub,.62);
  const gear=attach(station,hub,6,4.19,22.35);
  moving(station,t=>gear.rotation.z=.35*t)
 }
 // Brass inlay at Cinder's compass and shallow steps cut into each approach.
 {
  for(let [i,c] of [soot,gold,steel,teal,soot,blue].entries())
   tube(base,c,20,.056+i*.0019,20,2.06-i*.11,.006,24);
  for(let i=0;i<8;i++){
   const a=i*PI/4,r=i%2?.83:1.31;
   tube(base,i%2?copper:gold,20+sin(a)*r*.64,.07,20+cos(a)*r*.64,.29,r,4,.01,.008)
    .rotation.set(half,a,0,'YXZ')
  }
  tube(base,red,20,.076,20,.51,.007,4);tube(base,gold,20,.081,20,.28,.005,4);
  for(let [x,z] of [[36,11],[37,15],[20,14]]){
   for(let j=0;j<8;j++){
    box(base,steel,x,.056,z-.375+j*.25,3,.012,.23);
    box(base,copper,x,.067,z-.27+j*.25,2.95,.015,.044)
   }
   for(let s of both)box(base,brass,x+1.45*s,.064,z+.5,.09,.042,2)
  }
  for(let [x,z,w] of [[14.5,20,7],[26.5,20,8],[15,24,8],[24,26,9],[35.5,26,4]]){
   box(base,brass,x,.057,z,w,.007,.069);
   for(let i=0;i<w;i++)box(base,sun,x-w*.5+i+.5,.062,z,.15,.007,.15).rotation.y=PI/4
  }
 }
 // The mine's stacked basalt columns shelter an inset arch.
 {
  const g=group();
  footing(36,6,7,5);
  for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
   const h=4.6+rnd()*2.2-Math.abs(i)*.62-j*.38;
   tube(g,j%2?basalt:steel,i,h*.5,j-1.5,.86,h,6,.85);
   tube(g,ash,i,h,j-1.5,.74,.16,6,.87)
  }
  for(const [i,c] of [soot,brass,basalt,steel,soot,hot,0x171428].entries()){
   const r=[2.75,2.59,2.49,2.31,2.02,1.79,1.66][i],u=1.12+i*.185;
   disc(g,c,0,1.22,u,r,.21,16);
   box(g,c,0,.61,u,r*2,1.22,.213)
  }
  for(let s of both){
   pillar(g,s*2.7,1.73,3.15);lantern(g,s*2.7,2.18,2.1,.27)
  }
  crest(g,0,3.6,2.07,1.18);
  for(let i=0;i<5;i++)box(g,i%2?steel:soot,0,.065,2.14+.155*i,2+i*.18,.029,.15);
  landmark(g,36,6,7,5,5.6)
 }
 function grate(g,x,z,r){
  box(g,soot,x,r*.76,z,2*r,r*1.4,.23);
  box(g,coral,x,r*.76,z+.115,1.78*r,r*1.25,.05);
  box(g,gold,x,r*.69,z+.16,1.66*r,.81*r,.04);
  for(let i=-2;i<=2;i++)box(g,soot,x+i*.32*r,r*.77,z+.24,.1*r,1.37*r,.08)
 }
 footing(25,23,5,3);footing(28,15,7,5);
 {
  const g=group();
  box(g,steel,0,.86,0,4.6,1.65,2.46);
  for(let s of both){
   chimney(g,s,0,1.54,2.14,.79);smoke(25+s,3.87,23);grate(g,s,1.19,.89)
  }
  landmark(g,25,23,5,3,4)
 }
 for(let [x,z,w] of [[11,12,5],[22,14,3],[34,29,4],[42,18,2],[27,22,3]]){
  tube(base,copper,x+w/2-.5,.42,z,.23,w).rotation.z=half;
  for(let i=0;i<w;i++){tube(base,steel,x+i,.42,z,.32,.14).rotation.z=half;box(base,soot,x+i,.2,z,.19,.3,.55)}
 }
 string(18,22,16);string(34,38,11);
 for(let [x,z] of [[4,24],[9,26],[11,18],[30,22],[41,19],[36,28]]){
  if(!at(x,z))continue;
  const g=group();box(g,wood,0,1.36,0,.1,2.67,.1);
  box(g,brass,0,2.53,0,1.14,.1,.1);box(g,red,0,1.83,.07,.89,1.31,.064);
  box(g,brass,0,1.26,.118,.89,.09,.04);crest(g,0,1.89,.19,.52);
  landmark(g,x,z,1,1,2.79)
 }
 for(let [x,z] of [[9,22],[5,26],[15,26],[17,18],[18,22],[22,22],[23,18],[28,22],[30,18],[33,18],[40,21],[38,11],[34,11],[39,15],[18,16],[22,16],[20,37],[24,37],[9,43],[20,48],[24,48],[29,47],[13,55],[32,43],[31,50],[43,47],[52,45],[56,45],[63,45],[64,41],[68,41],[74,48],[68,55],[51,19],[51,24],[57,19],[65,17],[72,14],[59,26],[65,26],[74,26],[59,32],[64,33],[75,33]]){
  if(!at(x,z))continue;
  const g=group();
  box(g,steel,0,.85,0,.15,1.65,.15);box(g,soot,0,.23,0,.4,.4,.4);box(g,copper,0,.46,0,.42,.084,.42);
  lantern(g,0,1.81,0,.238);tube(g,steel,0,2.16,0,.39,.22,4,.2).rotation.y=PI/4;
  shadow(x+.09,z-.15,.47,.68,-.44);landmark(g,x,z,.66,.66,2.28)
 }
 // A single layer of ground shadows keeps the GPU shadow map switched off.

 function shadow(x,z,w,d,reach=0){
  const y=.064,a=.39*reach;
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
  shadows.face(0x301932,[x0,y,z0],[x0+a,y,z1],[x1+a,y,z1],[x1,y,z0])
 }
 for(let [x,z,w,d] of [[14,15,6.87,4.82],[28,15,6.87,4.82],[7,14,4.88,4.91],[24,11,4.88,4.91],[41,26,4.88,4.91],[6,21,4.85,4.98],[25,23,4.96,2.96],[70,41.5,6.95,5.96],[55,11,4.8,4.91],[62,11,4.8,4.91],[58,24,2.99,2.98],[76,24,2.99,2.98],[66,20,4.88,3],[51,26,3,3],[59,19,3,3]]){
  shadow(x,z,w,d)
 }
 // Market stalls. Each striped valance matches its seller's wares.
 for(let [x,z,type] of [[13,42,0],[23,42,1],[30,42,2],[16,49,1],[27,49,0]]){
  const g=group(),c=[teal,red,0x644377][type],trim=[blue,coral,0xbb5f92][type];
  box(g,wood,0,.16,0,4.54,.3,3.59);
  box(g,c,0,1.33,-1.58,4.15,2.31,.2);
  // The bridge reaches the reverse side of the awnings first.
  for(let y of [.62,2.32])box(g,brass,0,y,-1.73,4.03,.088,.09);
  for(let s of both){
   box(g,trim,s*1.24,1.48,-1.72,.59,1.59,.087);
   lantern(g,s*1.24,1.64,-1.95,.18)
  }
  const sign=group(g,0,1.46,-1.82);sign.rotation.y=PI;crest(sign,0,0,.1,1.04);
  for(let s of both){pillar(g,s*2,1.25,2.53);pillar(g,s*2,-1.51,3.18)}
  box(g,c,0,.54,1.31,4.18,.83,.82);box(g,copper,0,.94,1.31,4.39,.14,.99);
  box(g,wood,0,3.22,-1.72,4.55,.17,.21);
  for(let i=-4;i<=4;i++){
   box(g,i%2?gold:c,i*.51,2.84,.12,.512,.11,3.93).rotation.x=.211;
   box(g,i%2?ivory:trim,i*.51,2.31,1.99,.511,.37,.085);
   gem(g,i%2?ivory:trim,i*.51,2.15,1.98,.28,.17,.053)
  }
  for(let i=-3;i<=3;i++){
   const u=i*.49;
   if(type===1){
    lantern(g,u,1.35,1.48,.19);box(g,wood,u,1.6,1.48,.034,.91,.034)
   }else if(type===2){
    gem(g,i%2?blue:aqua,u,1.28,1.53,.249,.32,.22);
    tube(g,brass,u,1.57,1.53,.125,.09,6,1.5)
   }else{
    for(let j=0;j<2;j++)gem(g,(i+j)%2?hot:coral,u,1.17,1.48-.34*j,.21);
    gem(g,0x86bd67,u+.07,1.37,1.42,.127,.066,.06)
   }
  }
  shadow(x,z-1.5,4.71,3.93);landmark(g,x,z-1.5,5,4,3.36)
 }
 string(13,23,39);string(23,30,39);
 {
  const g=group();pillar(g,0,0,4.46);
  box(g,steel,0,.46,0,1.39,.84,1.95);
  beam(g,gold,-.69,3.86,0,3.65,4.51,0,.28,.31);
  beam(g,steel,0,1.63,0,2.69,4.31,0,.2,.22);disc(g,soot,3.56,4.52,0,.33,.31);
  box(g,wood,3.56,2.95,0,.05,3.1,.05);
  const crane=landmark(g,34.5,53,2,3,4.65),basket=group();
  tube(basket,wood,0,0,0,.49,.63,8,1.26);
  for(let s of both){
   tube(basket,brass,0,s*.24,0,.59+s*.05,.097,8);
   beam(basket,wood,s*.58,.27,0,0,.97,0,.064)
  }
  for(let i=0;i<6;i++)gem(basket,i%2?soot:copper,rnd()*.5-.25,.27,rnd()*.49-.25,.24);
  const load=attach(crane,basket,38.06,1,53);moving(crane,t=>load.position.y=.72+.23*sin(t*.74))
 }
 // Blown glass, hot kilns and the pane rack.
 for(const x of [55,62]){
  const g=group();footing(x,11,5,5);
  tube(g,soot,0,.34,0,2.33,.67,10);
  tube(g,steel,0,1.38,0,2.25,1.41,10,.94);
  tube(g,basalt,0,2.64,0,2.13,1.28,10,.5);
  for(let [y,r] of [[.41,2.34],[1.9,2.23],[3.14,1.29]])tube(g,copper,0,y,0,r,.22,10);
  chimney(g,0,0,3.22,1.8,1.03);smoke(x,5.35,11);
  for(let s of both){
   tube(g,wood,s*1.74,1.3,1,.22,2.59);lantern(g,s*1.74,2.67,1,.24)
  }
  disc(g,copper,0,1.05,1.97,1.34,.35);disc(g,hot,0,1.03,2.12,1.14,.21);
  grate(g,0,2.19,1);landmark(g,x,11,5,5,5.36)
 }
 {
  const g=group();roof(g,2.64,5.5,3.54,teal);
  for(let s of both)for(let a of both)pillar(g,s*2.14,a,2.82);
  box(g,steel,0,.26,0,4.46,.48,2.36);box(g,soot,0,1.51,.84,4.3,2.24,.16);
  for(let i=0;i<6;i++){
   const u=(i-2.5)*.654;
   box(g,i%2?blue:0xc34463,u,1.5,.95,.59,1.96,.12);
   box(g,i%2?aqua:0xfd7882,u,1.5,1.02,.5,1.81,.05);
   for(let y of [1.31,1.58])box(g,i%2?ice:gold,u,y,1.07,.06,.69,.034).rotation.z=-.67;
   box(g,ivory,u-.17,2.13,1.07,.044,.35,.025)
  }
  landmark(g,66,20,5,3,3.6)
 }
 // Track is flush with the original walkable crossing. The quest owns the cart.
 for(let x=55;x<=79;x+=.5)box(base,wood,x,.05,27,.225,.04,1.17);
 for(let s of both){
  box(base,soot,67,.066,27+s*.336,24.27,.044,.13);
  box(base,rim,67,.087,27+s*.336,24.27,.019,.089)
 }
 for(let x of [55,79]){
  box(base,steel,x,.71,27,.24,1.38,.25);
  box(base,red,x,.99,27,.21,.42,1.31);
  for(let i=-1;i<=1;i++)box(base,ivory,x,.99,27+i*.39,.232,.45,.14).rotation.x=.46;
  lantern(base,x,1.49,27,.16)
 }
 for(const x of [58,76]){
  const g=group();roof(g,2.21,3.45,3.6,teal);
  box(g,steel,0,1.09,-.39,2.84,2.16,1.99);
  for(let s of both)pillar(g,s*1.16,1.04,2.29);
  box(g,soot,0,.93,.65,1.86,1.83,.24);
  box(g,hot,0,1.72,.81,1.74,.23,.1);
  for(let i=0;i<12;i++)gem(g,i%2?basalt:soot,-.67+rnd()*1.29,.29+rnd()*.58,1,.36);
  for(let i=-2;i<=2;i++)box(g,steel,i*.39,1.08,1.34,.083,2.12,.07);
  box(g,copper,0,.38,1.37,2,.13,.11);
  landmark(g,x,24,3,3,3.28)
 }
 for(let [x,z] of [[59,19],[51,26]]){
  const g=group(),hub=group();wheel(hub,1.29);
  box(g,steel,0,.51,0,2.94,.94,2.73);
  for(let s of both)pillar(g,s*1.07,.32,2.96);
  box(g,soot,0,1.54,0,2.57,1.39,1.64);
  disc(g,copper,0,1.93,.94,.62,.22);
  disc(g,brass,0,1.93,1.07,.34,.15);
  for(let s of both){
   box(g,wood,s*1.09,1.35,-.47,.21,2.09,.31);
   beam(g,copper,s*1.09,2.76,.32,s*1.09,.56,-.97,.19)
  }
  const press=landmark(g,x,z,3,3,3.42),gear=attach(press,hub,x,1.89,z+1.13);
  moving(press,t=>gear.rotation.z=t*(x===59?-.38:.46))
 }
 // Four shallow pools, clipped to the single blocked row.
 for(let [x,z,r] of [[48,44,2.25],[52,48,2],[47,52,1.56],[56,49,1.31]]){
  for(let [i,c] of [soot,clay,gold,teal,blue,aqua].entries())
   tube(base,c,x,.087+.012*i,z,r-.076*i,.092,14,1,.623-i*.064);
  tube(base,ice,x,.199,z,.42,.018,8,1,.071);smoke(x,.21,z,true)
 }
 // High plaza and hanging bell.
 {
  const g=group();
  box(g,steel,0,.27,0,6.44,.51,5.4);box(g,brass,0,.54,0,6.54,.12,5.46);
  box(g,basalt,0,.65,0,6.3,.18,5.2);
  for(let s of both)for(let d of both){
   pillar(g,s*2.46,d*1.97,5.21);
   beam(g,red,s*2.46,3.61,d*1.97,s*1.11,5,d*1.97,.24);
   lantern(g,s*2.99,4.47,d*2.17,.32)
  }
  roof(g,5.05,7.36,6.22,teal);roof(g,6.05,5.54,4.73,blue);
  tube(g,wood,0,7.25,0,.16,1.21);gem(g,brass,0,7.95,0,.45);
  const tower=landmark(g,70,41.5,7,6,8.42),bell=group();
  tube(bell,soot,0,-.37,0,.22,.94);
  tube(bell,brass,0,-1.28,0,1.08,1.1,12,.67);
  tube(bell,copper,0,-2.16,0,1.14,.71,12,.943);
  tube(bell,brass,0,-2.78,0,1.51,.61,12,.75);
  for(let [y,r] of [[-1.71,1.1],[-2.96,1.54],[-3.16,1.59]])tube(bell,gold,0,y,0,r,.16,12);
  crest(bell,0,-2.13,1.26,.73);
  tube(bell,wood,0,-3.47,0,.109,.68);gem(bell,brass,0,-3.83,0,.28);
  const hanging=attach(tower,bell,70,5.35,42.41);moving(tower,t=>hanging.rotation.z=.066*sin(t*1.28))
 }
 function shade(x,z,r,d=r){
  const a=x+.1,b=z-.08,y=.062;
  for(let i=0;i<4;i++){
   const v=i*PI/2;
   const point=t=>[a+r*sin(t),y,b+d*cos(t)];
   shadows.face(0x301932,[a,y,b],point(v),point(v+PI/4),point(v+PI/2))
  }
 }
 for(let [x,z] of [[7,43],[8,44],[6,46],[10,48],[5,50],[9,51],[6,53],[10,54],[12,53],[12,55],[15,52],[17,43],[19,41],[26,44],[30,52],[21,55],[64,44],[75,45],[71,51],[64,51],[74,53],[44,49],[54,51],[53,44],[41,43],[46,40]]){
  const g=group(),k=.85+rnd()*.4;
  shade(x,z,.66,.48);
  tube(g,wood,0,.76,0,.19,1.45,5,.63);
  for(let s of both)beam(g,wood,0,.69,0,s*.72,1.59,0,.14);
  for(let i=0;i<7;i++){
   const a=i*PI/3,dx=i?sin(a)*.64:0,dz=i?cos(a)*.56:0,h=i?1.69+rnd()*.43:2.34;
   gem(g,i%2?red:0xdb442a,dx,h,dz,.675,.58,.63);
   gem(g,i%2?coral:hot,dx-.08,h+.22,dz+.028,.59,.47,.59);
   gem(g,gold,dx-.15,h+.61,dz+.16,.18,.1,.2)
  }
  g.scale.setScalar(k);landmark(g,x,z,2.34*k,2.22*k,3.1*k)
 }
 for(let [x,z] of [[9,27],[16,28],[28,12],[42,17],[41,29],[3,14],[7,17],[13,11],[26,29],[34,13],[18,13],[19,26],[22,29],[40,16],[51,17],[58,12],[67,13],[69,15],[73,10],[77,13],[75,16],[73,20],[54,25],[58,30],[64,29],[72,29],[79,31],[68,33],[49,39],[56,47],[76,51],[68,52],[31,53],[12,48]]){
  if(!at(x,z)||!blocked.has(x+','+z))continue;
  const g=group();shade(x,z,.51,.38);
  for(let i=-1;i<=1;i++){
   const h=i?.55+rnd()*.21:1.07+rnd()*.43;
   const c=group(g,i*.215,0,i?.14:0);c.rotation.z=-i*.36;
   tube(c,i?blue:aqua,0,h/2,0,.19,h,5,1.17);
   tube(c,i?aqua:ice,0,h+.155,0,.222,.31,5,.01);
   box(c,ice,-.06,h-.18,.17,.055,.29,.04)
  }
  landmark(g,x,z,1,.88,1.8)
 }
 for(let [x,z] of [[10,12],[9,13],[9,17],[5,18],[11,12],[17,11],[16,12],[18,14],[23,16],[25,18],[29,23],[28,24],[13,22],[15,22],[16,26],[18,26],[8,29],[16,29],[20,29],[22,28],[28,30],[42,18],[39,17],[34,14],[40,13],[39,11],[33,17],[42,23],[41,22],[37,29],[39,30],[34,28],[44,28],[17,29],[34,23],[35,24],[39,23],[20,10],[21,10],[22,10],[27,9],[27,10],[27,11],[27,12],[29,12]]){
  if(!at(x,z)||!blocked.has(x+','+z))continue;
  shade(x,z,.48,.38);
  if(rnd()<.38||x===27){
   tube(base,basalt,x,.32,z,.55,.51+rnd()*.38,6,.71);
   gem(base,steel,x-.27,.2,z+.21,.261);continue
  }
  gem(base,red,x,.31,z,.57,.39,.49);
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   gem(base,i%2?coral:hot,x+cos(a)*.32,.39+rnd()*.16,z+sin(a)*.31,.257,.33,.24)
  }
 }
 const dark=shadows.finish();
 dark.material.transparent=true;dark.material.opacity=.31;dark.material.depthWrite=false;
 // Rising sparks and drifting smoke in shared layers keep the draw count low.
 const ashClouds=[],sparks=[],sparkGeom=new T.OctahedronGeometry(1);
 for(let i=0;i<3;i++){
  const g=group(),e=group();
  for(const [x,y,z,steam] of vents){
   const r=steam?.122:y>8?.77:.27;
   gem(g,steam?ice:pick([0xc18079,0xcf9080,0xd89686]),x+.11*i,y+.17,z+.14*rnd(),r,r*.72,r)
  }
  for(let j=0;j<154;j++){
   const x=rnd()*84,z=rnd()*62;
   if(!at(Math.round(x),Math.round(z)))put(e,sparkGeom,j%2?gold:sun,x,rnd()*2-2,z,.041,.087,.041)
  }
  ashClouds.push(attach(null,g,0,0,0));
  const ember=attach(null,e,0,0,0);ember.material=flow.material;sparks.push(ember)
 }
 return function update(t,progress,cam){
  flow.position.set(.83*sin(.41*t),.012*sin(.91*t),.37*sin(.73*t));
  for(let i=0;i<3;i++){
   const f=(t*.31+i/3)%1;
   ashClouds[i].position.set(.69*f*f+.083*sin(t+2*i),1.79*f,.11*cos(1.2*t+i));
   sparks[i].position.set(.35*sin(t+i),1.16+1.11*sin(1.42*t+2*i),.17*sin(t*1.3+i))
  }
  for(let m of motions)if(m.owner.visible)m.update(t)
 }
};
;

// fall-rooms.js
// Emberfall interiors share the original chart's 15 × 13 grid. The chart
// owns the host at (7,5), the door at (7,11), and all encounter state.
(function(T){
'use strict';
window.makeFallRoom=function(id,base,{batch,dynamic}){
 const inn=id==='lodge',tick=[],mats=new Map(),cyls=new Map();
 const {cos,sin,PI}=Math,quad=PI/4,boxGeo=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(),facet=new T.OctahedronGeometry();
 const ink=0x30233e,coal=0x49344b,slate=0x655974,steel=0xa2b7c6,silver=0xc9dcdb,oak=0x683143,cedar=0x975043,
   amber=0xca7747,tan=0xf0ab65,honey=0xffbf4f,gold=0xffdc76,white=0xfff4d6,red=0xab3548,heat=0xf36632,
   pine=0x23634f,leaf=0x47ad68,lime=0x9ad352,ice=0x83f6ed,teal=0x147c84,mint=0x42bfb0,lagoon=0x144f68;
 const shade=inn?lagoon:coal,dye=inn?teal:red,thread=inn?mint:heat;
 function mesh(g,c,x,y,z,w,h,d,o=base){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c,flatShading:true}));
  const m=new T.Mesh(g,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);o.add(m);return m
 }
 function box(c,...a){return mesh(boxGeo,c,...a)}
 function rock(c,...a){return mesh(stone,c,...a)}
 function gem(c,...a){return mesh(facet,c,...a)}
 function cyl(c,x,y,z,r,h,top=1,n=12,o=base){
  const k=n+'/'+top;
  if(!cyls.has(k))cyls.set(k,new T.CylinderGeometry(top,1,1,n));
  return mesh(cyls.get(k),c,x,y,z,r,h,r,o)
 }
 function mover(x,y,z,create,animate){
  const g=new T.Group();create(g);const m=batch(g);dynamic.add(m);
  m.position.set(x,y,z);tick.push((t,p)=>animate(m,t,p))
 }
 function star(x,y,z,r){
  for(let i=0;i<2;i++)gem(white,x,y,z,r*.35,.037,r).rotation.y=i*PI/2
 }
 function mat(z,w,d){
  for(const [n,col] of [shade,honey,thread,dye].entries())box(col,7,.051+.005*n,z,w-.137*n,.011,d-.137*n);
  for(let s of [-1,1]){
   for(let i=-6;i<=6;i++)box(i%2?gold:thread,7+i*.243,.06,z+s*(d*.5+.056),.14,.019,.133);
   for(let i=-2;i<=2;i++)box(gold,7+s*(w*.5-.283),.075,z+i*d*.16,.102,.012,.102).rotation.y=quad
  }
 }
 function lantern(x,y,z){
  box(ink,x,y+.62,z,.044,1.06,.045);
  cyl(honey,x,y,z,.215,.455,1,8);
  for(const s of [-1,1]){
   cyl(s<0?cedar:oak,x,y+s*.257,z,.266,.093,s<0?1.2:.74,8);
   box(amber,x+.162*s,y,z+.121,.033,.468,.033)
  }
  box(white,x,y,z+.204,.105,.31,.036);
  gem(gold,x,y-.364,z,.081,.152,.081)
 }
 function shell(){
  // Wainscot with a cutaway at the camera side, and an open stair.
  box(ink,7,-.294,6.349,14.73,.558,10.401);
  const rows=inn?17:11,step=10.4/rows;
  for(let i=0;i<rows;i++){
   let p=-.35;
   const size=inn?3.06:1.487;
   while(p<14.34){
    const len=Math.min(14.35-p,p===-.35?size*(.41+.24*(i%3)):size);
    const col=inn?[0xb96b49,0xc8764e,0xae5f45,0xbf704c]:[0x6b5464,0x765765,0x795c6c,0x715167];
    box(col[(i+Math.floor(p*3)+7)%4],p+len*.5,.016,1.15+(i+.5)*step,len-.021,.062,step-.018);p+=len
   }
  }
  box(inn?tan:slate,7,1.758,.879,14.76,3.6,.826);
  for(const y of [.117,.837,3.467])box(inn?oak:coal,7,y,1.386,14.77,.202,.275);
  for(const x of [.052,4.663,9.337,13.948]){
   box(inn?cedar:coal,x,1.761,1.386,.36,3.684,.45);
   for(const y of [.145,3.275])box(amber,x,y,1.4,.472,.21,.497);
   lantern(x,2.397,1.877)
  }
  for(const s of [-1,1]){
   const x=7+s*6.927;
   box(inn?cedar:slate,x,.395,6.54,.767,.875,10.31);
   box(inn?oak:coal,x,.858,6.54,.84,.161,10.333);
   for(const z of [2.231,5.305,8.364,11.474]){
    box(ink,x,.554,z,.87,1.244,.487);
    box(amber,x,1.179,z,.923,.134,.551);
    box(gold,x,1.255,z,.31,.04,.31).rotation.y=quad
   }
   box(inn?oak:coal,7+s*3.926,.111,11.787,6.031,.333,.5);
   box(inn?amber:slate,7+s*3.926,.278,11.787,6.031,.11,.55);
   box(cedar,7+s,.327,11.769,.26,.705,.582);
   box(honey,7+s,.718,11.769,.305,.117,.606)
  }
  for(let i=0;i<5;i++)box(i===0?honey:inn?oak:slate,7,-.039-.112*i,11.634+.258*i,1.824,.17,.247);
  box(shade,7,.054,10.96,1.782,.012,.998);
  for(let i=0;i<2;i++)for(const s of [-1,1])box(i?gold:white,7+.151*s,.067,10.731+i*.297,.376,.019,.087).rotation.y=s*.53
 }
 function plant(x,z){
  cyl(oak,x,.088,z,.465,.079);cyl(red,x,.365,z,.282,.565,1.397);
  cyl(tan,x,.605,z,.424,.134);cyl(ink,x,.685,z,.357,.051);
  for(let n=0;n<8;n++){
   const a=PI*n/4;
   const m=gem([leaf,pine,lime][n%3],x+.236*sin(a),.946+n%2*.172,z+.236*cos(a),.156,.534,.157);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=n%2?.458:1.034
  }
  for(const s of [-1,1])rock(heat,x+s*.127,1.269,z+s*.083,.138,.168,.138)
 }
 function bed(x){
  box(oak,x,.064,5.5,3,.038,4);
  box(cedar,x,.314,5.5,2.916,.417,3.927);
  box(oak,x,.839,3.701,2.871,1.567,.302);
  box(tan,x,1.335,3.856,2.491,.288,.049);
  box(teal,x,1.335,3.901,.283,.283,.045).rotation.z=quad;
  box(honey,x,1.335,3.938,.154,.154,.04).rotation.z=quad;
  for(const s of [-1,1])for(const d of [-1,1]){
   const h=d<0?1.704:.856,u=x+s*1.379,z=5.499+d*1.697;
   box(oak,u,h/2,z,.213,h,.221);cyl(amber,u,h,z,.175,.163,1,8);rock(honey,u,h+.129,z,.157,.155,.157)
  }
  box(white,x,.619,5.536,2.534,.291,3.445);
  box(silver,x,.82,4.452,1.935,.191,.822);
  box(0xe4f4ec,x,.89,4.452,1.881,.173,.767);
  box(teal,x,.742,6.24,2.606,.236,2.258);
  for(const [z,c] of [[5.174,gold],[5.293,mint],[7.206,mint]])box(c,x,.777,z,2.628,.201,.108);
  for(const s of [-1,0,1])star(x+s*.661,.879,6.229,s?.206:.285);
  box(cedar,x,.507,7.296,2.61,.156,.194)
 }
 function windowBay(x){
  box(oak,x,2.274,1.369,3.516,2.145,.249);
  for(const [i,c] of [0x735f9c,0xc57288,0xff9d73,0xffc079,0xffe697].entries())box(c,x,3.02-i*.37,1.508,3.182,.376,.053);
  cyl(gold,x+.481,2.191,1.539,.346,.034).rotation.x=PI/2;
  for(let i=-2;i<=2;i++)gem(i%2?0x914558:0x713f5f,x+i*.574,1.514,1.621,.46,.393+.212*cos(i*1.921),.069);
  for(const s of [-1,1]){
   box(cedar,x+s*.542,2.269,1.695,.078,1.982,.091);
   box(teal,x+s*1.438,2.683,1.726,.533,1.285,.244).rotation.z=s*.238;
   box(teal,x+s*1.517,1.782,1.726,.41,.863,.242).rotation.z=-s*.127;
   box(honey,x+s*1.531,2.159,1.726,.457,.13,.283)
  }
  box(cedar,x,1.28,1.706,3.671,.159,.39)
 }
 function stove(){
  box(coal,7,.605,1.93,1.627,1.17,.928);
  box(ink,7,1.18,1.94,1.795,.145,1.049);
  box(heat,7,.581,2.407,1.276,.587,.039);
  for(let i=-3;i<=3;i++)box(ink,7+.17*i,.581,2.441,.046,.621,.046);
  cyl(cedar,7,1.464,1.972,.359,.422,1.234);cyl(honey,7,1.677,1.972,.448,.079);
  cyl(heat,7,1.723,1.972,.403,.021);
  mover(7,1.728,1.97,g=>{
   for(let i=-1;i<=1;i++)rock(white,.127*i,.267+.101*i,.09*i,.107,.126,.081,g)
  },(m,t)=>{const p=(t*.616)%1;m.position.y=1.628+p*.627;m.position.x=7+sin(t*4)*.086;m.scale.setScalar(sin(p*PI))})
 }
 function smelter(){
  box(ink,7,1.62,1.649,4.154,3.452,.571);
  box(0x7e2f40,7,1.24,1.95,3.835,2.378,.104);
  for(const s of [-1,1])for(let i=0;i<5;i++)box(i%2?slate:coal,7+s*1.929,i*.503+.225,1.914,.528,.484,.861);
  for(let i=-3;i<=3;i++)box(i%2?slate:coal,7+i*.61,2.623,1.953,.596,.498,.8);
  box(amber,7,3.064,1.941,4.354,.131,.776);
  box(heat,7,2.708,2.402,.602,.602,.111).rotation.z=quad;
  box(gold,7,2.708,2.467,.311,.311,.041).rotation.z=quad;
  box(ink,7,.239,2.117,4.376,.414,.676);
  box(heat,7,.466,2.098,3.437,.098,.661);
  for(let i=-5;i<=5;i++){
   const h=1.02+.281*sin(i*4.58);
   mover(7+i*.283,.456,2.107,g=>{
    gem(heat,0,.432,0,.351,1.025,.231,g);gem(honey,.014,.317,.128,.244,.782,.178,g);gem(gold,0,.21,.224,.144,.512,.122,g)
   },(m,t)=>{m.scale.y=h*(.843+.143*sin(t*6+i)+.068*sin(t*11-i));m.rotation.z=.108*sin(t*4-i)});
   rock(i%2?coal:ink,7+i*.301,.46,2.449,.234,.195,.166)
  }
  for(let i=0;i<4;i++)mover(7,0,2.37,g=>{
   for(let j=-2;j<=2;j++)gem(j%2?gold:heat,j*.554+.103*sin(i*3+j),0,0,.033,.079,.033,g)
  },(m,t)=>{const u=(t*.562+i*.25)%1;m.position.y=.771+1.526*u;m.position.x=7+.167*sin(5*u+i);m.scale.y=sin(u*PI)})
 }
 function rack(x){
  box(coal,x,1.733,1.607,3.57,2.947,.498);
  for(const s of [-1,1])box(cedar,x+s*1.735,1.733,1.875,.132,2.947,.772);
  for(let i=0;i<4;i++){
   const y=.239+i*.934;
   box(amber,x,y,1.895,3.671,.109,.891);
   if(i===3)break;
   for(let j=-2;j<=2;j++){
    const c=[heat,teal,steel,honey,mint][(j+i*3+2)%5],u=x+j*.622;
    if(i===1){
     box(cedar,u,y+.382,2.057,.093,.684,.102);
     box(steel,u,y+.637,2.057,.476,.262,.252);
     box(ink,u,y+.637,2.057,.154,.279,.289)
    }else{
     cyl(c,u,y+.302,2.054,.213,.487,.817,7);
     cyl(c,u,y+.563,2.054,.177,.112,.544,7);
     cyl(tan,u,y+.663,2.054,.103,.101,1,7)
    }
   }
  }
 }
 function bench(x){
  for(const z of [6.5,9]){
   const d=z===9?.914:1.886;
   box(ink,x,.067,z,2.987,.039,d+.069);
   box(cedar,x,.45,z,2.732,.756,d*.838);
   for(const s of [-1,1])box(coal,x+s*1.239,.459,z,.196,.816,d*.968);
   box(coal,x,.815,z,2.95,.154,d);
   box(z===9?steel:slate,x,.919,z,2.975,.103,d)
  }
  for(let n=0;n<4;n++){
   const u=x+(n-1.5)*.703;
   cyl(amber,u,1.039,6.478,.064,1.328,1,7).rotation.x=PI/2;
   box(ink,u,1.163,6.094,.535,.29,.372);
   box(steel,u,1.235,6.094,.546,.185,.324);
   box(honey,u,1.254,6.094,.131,.196,.337)
  }
  for(let i=-1;i<=1;i++){
   const u=x+i*.92,c=i?honey:ice;
   cyl(ink,u,1.043,9,.349,.164,1.2);
   cyl(i?amber:teal,u,1.151,9,.351,.085);
   gem(c,u,1.37,9,.225,.427,.208);
   for(const s of [-1,1])gem(i?gold:mint,u+s*.174,1.285,9.061,.168,.29,.173).rotation.z=-s*.457
  }
 }
 shell();
 if(inn){
  for(const x of [2.532,7,11.468])windowBay(x);
  stove();mat(6.463,3.856,5.934);
  for(let i=0;i<3;i++)cyl([lagoon,honey,mint][i],7,.083+i*.006,7.146,1.166-i*.096,.011,1,28);
  for(let i=-5;i<=5;i++)box(white,7+i*.142,.106,7.146+.164*sin(i*.663),.173,.016,.133).rotation.y=-.535*cos(i*.663);
  bed(3);bed(11);plant(2,10);plant(12,10)
 }else{
  rack(2.488);rack(11.512);smelter();bench(3);bench(11);mat(7.394,3.706,3.273);
  for(const [i,c] of [honey,thread,shade].entries())box(c,7,.08+.006*i,7.237,1.632-.221*i,.012,1.632-.221*i).rotation.y=quad;
  gem(honey,7,.105,7.233,.432,.015,.666);gem(gold,7,.117,7.432,.268,.016,.414)
 }
 return (t,p)=>{for(const step of tick)step(t,p)}
};
})(window.THREE);
;

// fall-caves.js
/* Ember Depths. The collision mask in craterWings is the source of both
   the coastline and the orientation of the suspended crossings. */
window.makeFallCaves=function(id,base,{world,batch,dynamic,landmark}){
 const T=window.THREE,heart=id==='heart',W=heart?48:72,H=heart?36:54;
 const pi=Math.PI,cos=Math.cos,sin=Math.sin,grp=()=>new T.Group(),tick=[];
 let seed=heart?59237:132039;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(random()*a.length)];
 const night=0x23182e,iron=0x40334b,slate=0x64556e,steel=0x938799,brass=0xc37941,
       bark=0x794039,gold=0xffc260,cream=0xfff4ae,ice=0xbffff5,aqua=0x3eeadf,
       teal=0x1884a1,red=0xfb4724,orange=0xff972b,ash=0x452741;
 const cube=new T.BoxGeometry(),geoCache=new Map(),matCache=new Map();
 function piece(g,geo,c,x,y,z,w=1,h=1,d=1){
  if(!matCache.has(c))matCache.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,matCache.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 function box(g,c,x,y,z,w,h,d){return piece(g,cube,c,x,y,z,w,h,d)}
 function col(g,c,x,y,z,r,h,k=1,n=8){
  const key=k+','+n;
  if(!geoCache.has(key))geoCache.set(key,new T.CylinderGeometry(k,1,1,n));
  return piece(g,geoCache.get(key),c,x,y,z,r,h,r)
 }
 function rod(g,c,a,b,r){
  const v=new T.Vector3().fromArray(b).sub(new T.Vector3().fromArray(a));
  const m=col(g,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,v.length(),1,6);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
 }
 function hoop(g,c,x,y,z,r,t,flat=false,n=16){
  const key='r'+n+','+t/r;
  if(!geoCache.has(key))geoCache.set(key,new T.TorusGeometry(1,t/r,4,n));
  const m=piece(g,geoCache.get(key),c,x,y,z,r,r,r);
  if(flat)m.rotation.x=pi/2;return m
 }
 function animate(g,x,y,z,parent=dynamic){
  const m=batch(g);m.position.set(x,y,z);parent.add(m);return m
 }
 // Streams, sparks, steam and ripples share a single unlit mesh.
 const particles=[];
 function spark(x,y,z,c,w,h,dx,dy,speed,kind=0){
  particles.push({x,y,z,c,w,h,dx,dy,speed,kind,phase:random()})
 }
 function steam(x,y,z){
  for(let i=0;i<8;i++)spark(x+random()*.5-.25,y,z,0xc3c2d5,.09,.13,.35,1.8,.3+random()*.24,1)
 }
 function sheet(){
  const pos=[],cols=[],color=new T.Color();
  return {
   tri(c,a,b,d){
    pos.push(...a,...b,...d);color.set(c);
    for(let i=0;i<3;i++)cols.push(color.r,color.g,color.b)
   },
   quad(c,a,b,d,e){this.tri(c,a,b,d);this.tri(c,d,e,a)},
   tile(c,x,y,z,w,d){
    w/=2;d/=2;this.quad(c,[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d])
   },
   draw(g,bright=false){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
    geo.computeVertexNormals();
    const m=new T.Mesh(geo,new (bright?T.MeshBasicMaterial:T.MeshLambertMaterial)({vertexColors:true,side:T.DoubleSide}));
    g.add(m);return m
   }
  }
 }
 const heat=sheet(),land=sheet(),floor=world.floor.slice();
 const set=(x,z,k)=>{floor[z*W+x]=k};
 const fill=(x,z,w,h,k=2)=>{for(let j=z;j<z+h;j++)for(let i=x;i<x+w;i++)set(i,j,k)};
 const ground=(x,z)=>floor[x+W*z];
 const gems=[[5,15],[11,10],[8,25],[17,18],[21,19],[28,25],[34,22],[33,14],[27,12],[15,29],[23,29],[13,8],[26,7],[10,19]];
 const stations=[[8,12,'westVent'],[31,23,'eastVent'],[19,17,'tank']];
 if(!heart){
  fill(18,8,3,6,0);fill(16,4,7,2);
  for(const [x,z] of stations)fill(x-1,z-2,3,2);
  for(const [x,z] of [[8,23],[30,13]])fill(x-1,z,3,1);
  for(const [x,z] of gems.concat([[17,29],[21,29],[15,5],[23,5]]))set(x,z,1);
  for(const a of [[11,14,5,3],[12,23,5,3],[22,22,6,3],[22,15,3,2]])fill(...a,3)
 }
 // Tessellate the lava into a warped triangular stream, with broken clinker
 // rafts floating just above the brighter seams.
 function point(x,z){return [x+.28*sin(z*5+x*2),-1.63,z+.36*cos(x*3-z*4)]}
 for(let z=-6;z<H+7;z+=1.42)for(let x=-6;x<W+7;x+=1.82){
  const a=point(x,z),b=point(x,z+1.42),c=point(x+1.82,z+1.42),d=point(x+1.82,z);
  const hot=.46+.2*sin(z*1.9+sin(x*.94)*3)+.23*sin(x*.85+z*.43);
  const tint=()=>[0x7b2037,0xac2630,0xd53620,0xf8511d,0xff7620,0xffa329,0xffce47][Math.floor((hot+random()*.35)*5)];
  heat.tri(tint(),a,b,c);heat.tri(tint(),a,c,d);
  if(random()<.34)heat.tile(0xffd650,x,-1.60,z,.24+random()*.94,.063);
  if(hot>.65){
   const v=[x-.89,-1.57,z+.09],w=[x+.26,-1.57,z-.32],u=[x+.53,-1.57,z+.1];
   heat.tri(0xffdb65,v,w,[x+.07,-1.57,z-.06]);heat.tri(0xffdb65,w,[x+.07,-1.57,z-.06],u)
  }
  if(random()<.2)heat.tri(0x752239,[x-.5,-1.58,z],[x,-1.58,z+.39],[x+.6,-1.58,z-.12]);
  if(!ground(Math.round(x),Math.round(z))&&random()<.6){
   spark(x,-1.53,z,random()<.6?cream:orange,.14+random()*.35,.045,1.3,0,.18,2);
   spark(x,-1.45,z,pick([gold,cream,orange]),.032,.07,.56,1.6+random()*3,.17+random()*.21)
  }
 }
 const directions=[[0,-1],[1,0],[0,1],[-1,0]];
 const stones=[0x726176,0x78657b,0x816c80,0x725e73,0x786575],woodTint=[0x955047,0xbb7153,0xb96441,0xcf8359];
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const k=ground(x,z);if(!k)continue;
  const wood=k===3||k===5,vertical=k===5||(k===4&&(heart?z>=20:z>=26));
  land.tile(wood?bark:iron,x,.029,z,1.003,1.003);
  if(wood||k===4){
   for(let i=-1;i<=1;i++){
    const u=x+(vertical?0:i/3),v=z+(vertical?i/3:0);
    land.tile(wood?pick(woodTint):steel,u,.053,v,vertical?1:.305,vertical?.305:1)
   }
  }else{
   const c=pick(stones);
   land.tile(c,x,.053,z,.978,.978);
   if(random()<.28){
    const u=x+random()*.55-.3,v=z+random()*.53-.25;
    const fleck=pick([0x63516a,0x967e8b]);
    land.tri(fleck,[u,.057,v],[u+.073,.057,v+.08],[u+.21,.057,v]);
    land.tri(fleck,[u-.11,.057,v-.11],[u-.07,.057,v-.03],[u+.05,.057,v-.08])
   }
  }
  for(const [dx,dz] of directions){
   if(ground(x+dx,z+dz))continue;
   const u=x+.5*dx,v=z+.5*dz;
   const side=(y,t)=>[u+dz*t,y,v-dx*t];
   const panel=(c,top,bottom)=>land.quad(c,side(top,-.5),side(top,.5),side(bottom,.5),side(bottom,-.5));
   panel(wood?bark:pick([0x43334b,0x55435c,0x49364f]),.055,wood?-.26:-1.28);
   if(wood){
    if((x+z)%2===0){
     box(base,bark,u,-.38,v,.19,2,.19);
     box(base,gold,u,.6,v,.22,.10,.22)
    }
    box(base,0x552e3c,u,.41,v,dx?.095:1,.10,dx?1:.095)
   }else{
    panel(0xb74c3d,-1.28,-1.52);panel(0xff9934,-1.52,-1.69);
    land.tile(k===4?gold:0xd49977,u-.046*dx,.06,v-.046*dz,dx?.09:1,dz?.09:1)
   }
  }
 }
 // Inlaid thresholds between galleries. All the treads stay flush with
 // the shared walking plane, just below the Seekers' foot shadows.
 function threshold(x,z,w){
  land.tile(night,x,.061,z,w,1.42);
  for(let k=-2;k<=2;k++){
   land.tile(k%2?0x786279:0x977884,x,.064,z+.27*k,w-.16,.244);
   land.tile(0xe3b291,x,.067,z+.27*k+.094,w-.16,.042)
  }
  for(const side of [-1,1]){
   const u=x+side*(w/2-.12);
   land.tile(brass,u,.069,z,.19,1.43);
   for(let i=-1;i<=1;i++)land.tile(gold,u,.071,z+.52*i,.11,.11)
  }
 }
 if(heart)threshold(10,17.92,2.97);
 else{
  threshold(19,6.59,3.23);threshold(19,20.24,4.58);
  threshold(19,25.82,4.58);threshold(19,28.53,2.92);
  for(const side of [-1,1]){
   const u=19+side*1.7;
   land.tile(iron,u,.06,23.02,.18,4.04);
   land.tile(brass,u,.065,23.02,.083,4.04);
   for(const zz of [21.21,24.86])land.tile(gold,u,.069,zz,.19,.19)
  }
 }
 land.draw(base);
 function spire(x,z,h,r){
  col(base,pick([ash,iron,0x522f44,0x392640]),x,h/2-1.68,z,r,h,.77,6);
  col(base,pick([0x744054,0x66415a]),x,h-1.68+h*.055,z,r*.77,h*.11,.56,6)
 }
 for(let i=-3;i<W+6;i+=1.74){
  spire(i,-1.7,10+random()*7,2.8);spire(i,.42,4+random()*6,1.55);
  spire(i,H+1,2+random()*2,1.8)
 }
 for(let i=1;i<H;i+=2.04){
  spire(-1,i,5+random()*4,2.4);spire(W+.2,i,4+random()*5,2.5)
 }
 function cascade(x,z,h,w,y=-1.58,cold=false){
  for(let i=-2;i<=2;i++){
   const u=x+i*w*.2,v=z-Math.abs(i)*.074,d=w*.101;
   heat.quad((cold?[teal,aqua,ice,aqua,teal]:[red,orange,gold,orange,red])[i+2],[u-d,y,v],[u+d,y,v],[u+d,y+h,v],[u-d,y+h,v]);
   for(let j=0;j<2;j++)spark(u,y+h,v+.047,cold?0xf2fffa:cream,d*.38,.25,0,-h,4.6/h,3);
   spark(u,y,v+.12,cold?ice:gold,.068,.12,.35,.53,1.49)
  }
 }
 for(const x of heart?[3,6,14,17,20,27,39,45]:[4,12,26,33,43,55,66])cascade(x,2.15,9+random()*3,1+random()*1.7);
 function crystals(g,x,z,h,cold=true,y=.05){
  for(let i=-1;i<=1;i++){
   const q=grp(),a=i?h*.63:h;
   col(q,cold?0x20bfd0:0xf46731,0,a*.36,0,a*.188,a*.72,.85,5);
   col(q,cold?ice:cream,0,a*.86,0,a*.16,a*.28,0,5);
   q.rotation.z=-i*.42-.08;q.position.set(x+i*h*.19,y,z+(i?.11:-.11));g.add(q)
  }
 }
 function scatter(list,cold=true){
  for(const [x,z] of list){
   const h=.8+random()*.75;
   col(base,iron,x,-.66,z,.63,1.56,.74,6);
   crystals(base,x,z,h,cold,.12);
   spark(x,h+.04,z+.06,cold?ice:cream,.07,.12,0,.28,.55)
  }
 }
 function seal(x,z,r,cold=false){
  const tone=cold?aqua:gold;
  col(base,iron,x,.059,z,r,.009,1,16);
  for(const n of [.62,.93])hoop(base,tone,x,.068,z,r*n,.024,true);
  for(let i=0;i<8;i++){
   const a=i*pi/4,u=x+cos(a)*r*.77,v=z+sin(a)*r*.77,d=i%2?.083:.134;
   box(base,tone,u,.072,v,d,.01,d).rotation.y=pi/4+a
  }
  box(base,tone,x,.075,z,.54*r,.011,.54*r).rotation.y=.785;
  box(base,iron,x,.082,z,.36*r,.011,.36*r).rotation.y=.785
 }
 function beacon(x,z,h=1.38,cold=false){
  const c=cold?aqua:orange;
  col(base,iron,x,h/2-.78,z,.43,h+1.66,.68);
  for(const y of [.18,h-.2,h])col(base,brass,x,y,z,.37,.12);
  col(base,c,x,h+.23,z,.28,.39,.66,6);
  col(base,cold?teal:gold,x,h+.54,z,.23,.33,0,6);
  for(let i=0;i<4;i++)spark(x,h+.43,z+.1,cold?ice:gold,.043,.106,.18,.89,.8+random()*.7)
 }
 function exit(x,z){
  for(let j=0;j<7;j++){
   box(base,j%2?slate:iron,x,-.11-j*.18,z+.64+j*.36,3,.29,.37);
   box(base,brass,x,.041-j*.18,z+.77+j*.36,3,.04,.068)
  }
  for(const i of [-1,1]){
   for(let n=0;n<2;n++)box(base,cream,x+i*.26,.069,z-.55+n*.45,.70,.02,.12).rotation.y=i*.56;
   beacon(x+i*2,z-1,.92,true)
  }
 }
 function gate(x,z,cold=false,door=false){
  const g=grp(),tone=cold?aqua:gold,metal=cold?teal:brass;
  if(door){
   box(g,night,0,1.61,-.33,6.9,3.22,1.1);
   box(g,ash,0,3.62,-.33,4.49,.82,1.1);
   for(let j=0;j<5;j++)box(g,[brass,bark,ash,iron,night][j],0,j*.12+.08,.68-j*.15,2.85,.134,.18)
  }
  for(let s of [-1,1]){
   const u=s*2.24;
   box(g,iron,u,1.61,0,.89,3.22,.83);
   box(g,slate,u,1.61,.4,.56,3.22,.19);
   box(g,tone,u,1.58,.51,.12,2.29,.15);
   for(let y of [.23,2.88,3.19]){
    box(g,metal,u,y,0,1.16,.27,1.08);box(g,tone,u,y+.15,0,1.2,.067,1.1)
   }
   box(g,iron,s*1.59,3.71,0,2.7,.75,.79).rotation.z=-s*.47;
   box(g,tone,s*1.56,3.71,.41,2.68,.14,.12).rotation.z=-s*.47;
   box(g,metal,s*.98,3.3,.18,2.26,.29,.4).rotation.z=-s*.47;
   crystals(g,u,0,.92,cold,3.38)
  }
  box(g,metal,0,4,.3,1.39,1.39,.93).rotation.z=pi/4;
  box(g,night,0,4,.8,1.08,1.08,.15).rotation.z=pi/4;
  box(g,tone,0,4,.91,.72,.72,.13).rotation.z=pi/4;
  box(g,cold?ice:cream,0,4,1,.33,.33,.13).rotation.z=pi/4;
  const obj=landmark(g,x,z,6.5,1.46,5.13)||dynamic;
  if(door){
   const trim=grp();
   for(const s of [-1,1]){
    box(trim,aqua,s*2.24,1.58,.59,.13,2.29,.074);
    box(trim,aqua,s*1.56,3.71,.49,2.68,.146,.06).rotation.z=-s*.47
   }
   box(trim,ice,0,4,1.08,.6,.6,.08).rotation.z=pi/4;
   const glow=animate(trim,x,0,z,obj);
   tick.push((t,f,film)=>glow.visible=!!f.bridge&&(film?.kind!=='bridge'||film.age>1.45))
  }
 }
 function pipe(route,key){
  const water=grp();
  for(let j=1;j<route.length;j++){
   const [x,z]=route[j-1],[u,v]=route[j],a=[x,-.17,z],b=[u,-.17,v];
   rod(base,brass,a,b,.268);rod(water,aqua,[x,.1,z],[u,.1,v],.047);
   const n=Math.ceil(Math.hypot(x-u,z-v)/1.64);
   for(let i=0;i<n;i++){
    const p=x+(u-x)*i/n,q=z+(v-z)*i/n;
    box(base,iron,p,-.12,q,x===u||i===0?.65:.18,.5,z===v||i===0?.65:.18);
    box(base,gold,p,.134,q,x===u?.42:.076,.025,z===v?.42:.076)
   }
  }
  const m=animate(water,0,0,0);tick.push((t,f)=>{m.visible=f.vents.includes(key)})
 }
 function wheel(c){
  const g=grp();hoop(g,c,0,0,0,.76,.117);
  for(let i=0;i<3;i++)box(g,c,0,0,0,1.54,.11,.154).rotation.z=i*pi/3;
  col(g,brass,0,0,.07,.305,.29).rotation.x=pi/2;
  col(g,cream,0,0,.24,.179,.08,1,6).rotation.x=pi/2;
  col(g,iron,0,.76,.15,.106,.35).rotation.x=pi/2;return g
 }
 function station(x,z,key){
  const tank=key==='tank',g=grp();
  seal(x,z+.63,.89,tank);
  box(g,iron,0,.18,0,3,.35,1.94);
  box(g,slate,0,.43,0,2.8,.18,1.79);
  col(g,tank?teal:0x864336,0,1.42,-.18,1.28,2.08,1,12).scale.z=.84;
  for(const y of [.52,2.37]){
   col(g,iron,0,y,-.18,1.38,.27,1,12).scale.z=.92;
   col(g,brass,0,y+.13,-.18,1.4,.079,1,12).scale.z=.94
  }
  col(g,night,0,2.53,-.18,1.16,.04,1,12).scale.z=.76;
  col(g,tank?aqua:brass,0,2.59,-.18,.92,.1,1,12).scale.z=.66;
  for(const s of [-1,1]){
   rod(g,brass,[s*1.24,.24,.31],[s*1.24,2.31,.31],.211);
   for(const y of [.56,2.18])col(g,gold,s*1.24,y,.31,.26,.14);
   box(g,night,s*1.17,1.38,.58,.32,1.65,.21);
   box(g,tank?teal:red,s*1.17,1.38,.7,.17,1.42,.05)
  }
  col(g,night,0,1.41,.71,1.045,.5,1,16).rotation.x=pi/2;
  hoop(g,tank?ice:gold,0,1.41,.97,.98,.059);
  const obj=landmark(g,x,z-1.61,3,2.42,2.7)||dynamic;
  const spin=animate(wheel(tank?aqua:orange),x,1.41,z-.54,obj),on=grp();
  for(const s of [-1,1])box(on,ice,s*1.17,1.38,.77,.18,1.42,.08);
  hoop(on,aqua,0,1.41,1.04,.99,.083);col(on,ice,0,2.66,-.18,.93,.052,1,12).scale.z=.67;
  const lit=animate(on,x,0,z-1.61,obj);
  let started,done;
  tick.push((t,f)=>{
   const state=tank?f.bridge:f.vents.includes(key);
   if(state&&!done)started=done==null?t-1:t;
   done=lit.visible=state;spin.rotation.z=state?-Math.min(1,Math.max(0,(t-started)*1.4))*4.5:0
  })
 }
 function crossedBridge(){
  const puff=new T.IcosahedronGeometry(1);
  for(let j=0;j<6;j++){
   const g=grp(),z=13-j;
   box(g,iron,0,-.57,0,3,1.2,1);
   for(let i=-1;i<=1;i++){
    box(g,i?0x44839a:0x65a5ac,i,-.104,0,.962,.31,.947);
    box(g,i?teal:aqua,i,.062,0,.26,.018,.26).rotation.y=pi/4
   }
   for(const s of [-1,1]){
    box(g,night,s*1.34,.09,0,.22,.16,1);
    box(g,aqua,s*1.34,.18,0,.108,.04,.99);
    box(g,ice,s*1.34,.232,0,.2,.091,.21)
   }
   const bridge=animate(g,19,0,z),puffs=grp();
   for(let i=0;i<11;i++){
    const r=.18+random()*.21;
    piece(puffs,puff,pick([0xb5e0df,ice,0x8fbbcc]),random()*3-1.5,random()*.56,random()-.5,r,r,r)
   }
   const cloud=animate(puffs,19,0,z);
   tick.push((t,f,film)=>{
    const age=film?.kind==='bridge'?film.age:3;
    const k=(age-j*.214)/.53,p=Math.max(0,Math.min(1,k));
    bridge.visible=!!f.bridge&&k>0;bridge.position.y=-1.85*(1-p)**2;
    cloud.visible=bridge.visible&&k<1&&k>.01;
    if(cloud.visible){cloud.position.y=-1.39+3.41*p;cloud.scale.set(1+.56*p,sin(p*pi),sin(p*pi))}
   })
  }
 }
 function timber(x,z){
  const g=grp();
  for(const s of [-1,1]){
   box(g,bark,s*1.16,1.48,0,.32,2.96,.36);
   box(g,brass,s*1.16,2.2,.08,.19,1.68,.23).rotation.z=-s*.69;
   box(g,slate,s*1.16,.29,0,.55,.51,.51);
   crystals(g,s*1.15,.31,.91)
  }
  box(g,bark,0,2.9,0,3.32,.38,.41);
  box(g,brass,0,2.91,.21,3.19,.09,.054);
  box(g,iron,0,2.43,0,.07,.79,.07);box(g,gold,0,2.08,0,.41,.57,.37);
  box(g,cream,0,2.08,.18,.3,.39,.08);
  landmark(g,x,z,3.2,.69,3.24)
 }
 function quarry(){
  const g=grp();
  box(g,iron,0,.29,0,2.9,.57,2.8);
  for(const s of [-1,1]){
   box(g,steel,s*.83,2.54,0,.29,4.92,.64);
   for(let k=0;k<3;k++)box(g,s>0?brass:iron,0,1.18+1.39*k,s*.09,.18,2.22,.18).rotation.z=s*.89
  }
  rod(g,brass,[.79,1.5,0],[3.82,4.88,0],.19);
  box(g,brass,1.82,4.85,0,6.66,.45,.68);
  box(g,slate,1.82,5.13,0,6.79,.12,.79);
  const obj=landmark(g,12,37,3,2.6,5.39)||dynamic;
  const bucket=grp();
  col(bucket,slate,0,.59,0,.63,1.02,1.3);
  for(const y of [.23,.53,.83,1.04])col(bucket,iron,0,y,0,.69+y*.18,.1);
  col(bucket,orange,0,1.11,0,.69,.06);
  for(const s of [-1,1])rod(bucket,brass,[0,2,0],[s*.73,1,0],.052);
  const lift=animate(bucket,16.4,0,37,obj),rope=box(obj,iron,16.4,3,37,.08,3,.08);
  const dial=animate(wheel(gold),12,2.15,37.74,obj);
  tick.push(t=>{
   const h=.2+1.24*sin(.91*t);
   lift.position.y=h;rope.position.y=3.42+h*.5;rope.scale.y=2.84-h;dial.rotation.z=h*1.8
  })
 }
 function smelter(){
  const g=grp();
  box(g,slate,0,.24,0,8.75,.46,3.5);
  for(const s of [-1,1]){
   const x=s*2.9;
   col(g,0xbb5139,x,3.35,-.46,1.13,6.63,.77);
   for(const y of [.56,1.66,3.32,4.9,6.53])col(g,iron,x,y,-.46,1.27-.039*y,.33);
   col(g,orange,x,6.74,-.46,.82,.12);
   steam(26+x,6.81,36.54)
  }
  box(g,bark,0,1.98,.29,5.62,3.52,2.43);
  box(g,iron,0,3.93,.29,6.2,.45,2.86);
  col(g,night,0,2,1.52,1.69,.4,1,16).rotation.x=pi/2;
  col(g,red,0,2,1.76,1.4,.12,1,16).rotation.x=pi/2;
  col(g,orange,0,2,1.86,1.13,.09,1,16).rotation.x=pi/2;
  for(let i=-3;i<=3;i++)box(g,iron,i*.37,2,1.95,.16,2.86-i*i*.106,.13);
  hoop(g,gold,0,2,1.96,1.47,.129);
  landmark(g,26,37,8.61,4,6.9)
 }
 function spring(){
  const g=grp();
  for(let i=-3;i<=3;i++){
   const h=4.8-Math.abs(i)*.78;
   col(g,iron,i*1.2,h*.5,-1,.98,h,.83,6);
   crystals(g,i*1.2,-1,1.03,true,h)
  }
  for(const s of [-1,1]){
   const u=s*2.96;
   col(g,slate,u,2,-.49,.91,4);
   for(const y of [.32,1.52,3.72,4.08])col(g,teal,u,y,-.49,1.12,.25);
   box(g,aqua,u,2.73,.41,.12,1.92,.1);
   crystals(g,u,-.49,1.2,true,4.22);
   box(g,slate,s*1.73,2.47,0,1.62,.77,1.13);
   box(g,teal,s*1.73,2.48,.58,1.32,.41,.23);
   cascade(35+s*1.73,11.74,1.73,1.21,.76,true);
   for(let i=0;i<3;i++)hoop(g,ice,s*1.73,.79,.89,.26+i*.16,.024,true,12).scale.y*=.43
  }
  for(const [r,y,c] of [[4.31,.15,iron],[4.12,.33,brass],[4,.52,slate],[4.07,.67,gold],[3.86,.72,teal],[3.48,.748,aqua],[2.68,.763,ice]]){
   col(g,c,0,y,.43,r,y>.7?.02:.18,1,20).scale.z=r*.27
  }
  hoop(g,aqua,0,3.44,.25,1.12,.093);
  hoop(g,gold,0,3.44,.24,.93,.065);
  box(g,ice,0,3.44,.33,.92,.92,.18).rotation.z=.785;
  box(g,teal,0,3.44,.46,.54,.54,.12).rotation.z=.785;
  for(let i=-2;i<=2;i++)steam(35+i,.79,11.89);
  landmark(g,35,11,8.69,3.06,5.8);
  seal(35,13.57,.82,true)
 }
 function dais(){
  // Keep the guardian and the active party readable against a stepped,
  // dark silhouette. Broken concentric brass rings frame the guardian.
  for(let i=-4;i<=4;i++){
   const x=10+i*1.28,h=6.2-Math.abs(i)*.74;
   spire(x,3.87,h+1.71,1.27);
   crystals(base,x,3.87,1.7,false,h+.19)
  }
  for(let i=0;i<3;i++){
   const m=hoop(base,[brass,orange,gold][i],10,2.44,5.16,3.82-i*.4,.098,false,32);
   m.rotation.x=-.14
  }
  for(let i=-4;i<=4;i++){
   const a=i*.344;
   box(base,cream,10+sin(a)*3.4,2.44+cos(a)*3.4,5.29-.47*cos(a),.34,.34,.28).rotation.z=.785-a
  }
  for(const [y,r,c] of [[-1.39,4.02,red],[-.93,3.93,ash],[-.51,3.78,iron],[-.19,3.88,brass],[-.095,3.75,slate]]){
   col(base,c,10,y,8,r,y>-.3?.294:.573,1,16)
  }
  col(base,iron,10,.055,8,3.26,.01,1,16);
  for(const r of [2.35,2.71,3.35])hoop(base,r===2.71?orange:gold,10,.069,8,r,.039,true,24);
  for(const s of [-1,1]){
   const u=10+s*3.91;
   beacon(u,7.55,2.13);beacon(10+s*3.29,10.81,1.48);
   beacon(10+s*6.39,16,1.46);crystals(base,u,8.32,1.32,false);
   col(base,iron,10+s*5.34,-.7,11.43,.93,1.62);
   crystals(base,10+s*5.34,11.43,1.47,true)
  }
  seal(10,14.45,2.47)
 }
 if(!heart){
  exit(19,30);
  scatter(gems);gate(19,4.63,false,true);
  for(const x of [15,23]){
   beacon(x,5,2.27);beacon(x,9,1.11,true);beacon(x,13,1.11,true);
   rod(base,brass,[x,-.13,9],[x,-.13,14.8],.22)
  }
  pipe([[6,10],[12.25,10],[12.25,12],[15,12],[15,14.8],[19,14.8]],'westVent');
  pipe([[33,21],[25.7,21],[25.7,14.8],[19,14.8]],'eastVent');
  for(const a of stations)station(...a);
  timber(8,23);timber(30,13);crossedBridge();
  seal(49,16,1.57,true);seal(26,43,1.66);
  gate(49,11,true);
  for(let i=-3;i<=3;i++)crystals(base,49+i,10,6.3-Math.abs(i)*1.09,i%2===0);
  scatter([[44,15],[52,17],[45,18],[58,7],[63,12],[57,13],[44,23],[46,26],[59,21],[63,21]]);
  for(const [x,z] of [[53,14],[64,9],[42,25],[56,22],[64,25],[57,34],[63,34]])beacon(x,z,1.16,true);
  quarry();smelter();
  for(let i=0;i<8;i++)spire(47+i,31.24,5.62+sin(i*.95)*1.29,1.38);
  for(const x of [48,50,51.5,53])cascade(x,32.63,5.23+sin((x-47)*.95)*1.16,1.39);
  scatter([[6,40],[12,46],[21,39],[29,45],[39,44],[43,40],[60,44],[63,41]],false);
  for(const [x,z] of [[6,46],[13,40],[22,45],[30,40],[36,43],[43,44],[54,41],[61,40]])beacon(x,z,1.14)
 }else{
  dais();exit(10,19);seal(24,15,1.53,true);spring();
  gate(24,11,false);gate(33,25.6,true);
  scatter([[21,12],[26,18],[42,10],[34,18],[21,27],[25,29],[37,28]]);
  for(const [x,z] of [[22,14],[26,14],[32,14],[38,14],[40,7],[43,7],[30,30],[36,30]])beacon(x,z,1.27,true);
  spire(42,5,1.79,1.82);crystals(base,42,5,4.51,false,.13)
 }
 heat.draw(dynamic,true);
 const fx=sheet();
 for(const {c} of particles)fx.tri(c,[0,0,0],[0,0,0],[0,0,0]);
 const m=fx.draw(dynamic,true),attr=m.geometry.attributes.position;
 m.frustumCulled=false;attr.setUsage(T.DynamicDrawUsage);
 return function(t,progress,film){
  const f=progress.fire;
  for(const step of tick)step(t,f,film);
  let n=0;
  for(const p of particles){
   const a=(t*p.speed+p.phase)%1,b=sin(pi*a),s=p.kind===3?0:b;
   const x=p.x+p.dx*(p.kind===2?a-.5:sin(2*pi*a)),y=p.y+a*p.dy,z=p.z;
   const r=p.w*b,h=p.h*b;
   attr.setXYZ(n++,x-r,y-h,z);
   attr.setXYZ(n++,x+r,y-h*.3,z+r*.36);
   attr.setXYZ(n++,x,y+h,z-.04*s)
  }
  attr.needsUpdate=true
 }
};
;

// fall-props.js
// Mineral-rich seams mark repeatable volcanic encounters.
window.makeFallProps=function(id,base,{batch,dynamic}){
 const T=window.THREE,{sin,cos,PI}=Math, group=()=>new T.Group();
 const gem=new T.OctahedronGeometry(1),rock=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,12);
 const ink=0x142b47,glow=0x5cffe8;
 const mats=new Map(),wild=[];
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const dot=(g,c,...a)=>mesh(g,rock,c,...a);
 const bake=(g,x,y,z)=>{const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o};
 for(const {x,y:z} of fallTracks.filter(a=>a.area===id)){
   const bedG=group();
   for(let i=0;i<11;i++){
     const u=sin(i*2.4),v=cos(i*2.4),h=.26+.073*(i%4);
     dot(bedG,i%2?0x58425e:0x826475,x+u*.4,.138,z+v*.4,.175,.12,.176);
     const f=mesh(bedG,gem,[0x157880,0x67edbe,0x13aa9a][i%3],x+u*.24,.139+h*.38,z+v*.24,.087,h,.117);
     f.rotation.x=.59*v;f.rotation.z=-.61*u
   }
   const b=group();
   for(const [r,c,h] of [[.396,glow,.073],[.356,ink,.1]])mesh(b,cyl,c,0,0,0,r,h,r).rotation.x=PI*.5;
   dot(b,glow,0,-.092,.081,.181,.14,.076);
   for(let j=-1;j<=1;j++)dot(b,glow,j*.171,.152-.055*Math.abs(j),.078,.064,.087,.059);
   wild.push({icon:bake(b,x,1.14,z),bed:bake(bedG,0,0,0)})
 }

 const cube=new T.BoxGeometry(),copper=0xe58239,gold=0xffcd5f,iron=0x3f344b,hot=0xff4236;
 const box=(g,c,...a)=>mesh(g,cube,c,...a);
 // Uncollected caches remain visible as glints until Lumi identifies them.
 const glass=fall.items().filter(o=>o.kind.startsWith('glass')).map(({x,y:z,n})=>{
   const g=group();
   for(let i=0;i<5;i++)dot(base,i%2?0x66435f:0x80545c,x+cos(i*1.25)*.33,.135,z+sin(i*1.25)*.33,.2,.128,.212);
   for(let i=-1;i<=1;i++){
    const h=i?.35:.51;
    mesh(g,gem,i===0?0xe6fffd:0x59eaff,i*.18,h*.44,0,.125,h,.148).rotation.z=-.36*i
   }
   return {n,g:bake(g,x,.25,z)}
 });
 let cart,handle,lamp,lantern;
 if(id==='ember'){
  const g=group();
  box(g,iron,0,.54,0,1.96,.29,1.01);
  box(g,copper,0,.939,0,1.82,.68,.943);
  for(const side of [-1,1]){
   box(g,gold,0,1.27,.493*side,1.89,.087,.064);
   for(let x of [-.63,.63]){
    box(g,iron,x,.96,.493*side,.135,.73,.09);
    mesh(g,cyl,iron,x,.352,.369*side,.258,.19,.258).rotation.x=PI/2;
    mesh(g,cyl,gold,x,.352,.469*side,.117,.1,.117).rotation.x=PI/2
   }
   for(let i=-1;i<=1;i++)box(g,0xffefba,i*.23,.94,.5*side,.119,.39,.04).rotation.z=-.48;
   dot(g,hot,.93*side,.985,0,.096,.15,.19)
  }
  for(let i=0;i<16;i++)dot(g,i%4?0x4a3550:0xfc6139,.19*(i%8)-.682,1.29+.16*cos(i*4),i<8?-.19:.19,.24,.21,.217);
  cart=bake(g,75,.018,27);
  const b=group();
  box(b,iron,0,.49,0,.94,.86,.79);
  box(b,copper,0,.82,0,1.05,.17,.91);
  for(let i=-2;i<=2;i++)box(b,gold,i*.156,.51,.405,.074,.364,.058).rotation.z=-.42;
  bake(b,60,.03,31);
  const lever=group();
  box(lever,iron,0,.36,0,.127,.75,.135);
  mesh(lever,cyl,hot,0,.751,0,.137,.61,.137).rotation.x=PI/2;
  handle=bake(lever,60,.94,31);
  const l=group();dot(l,hot,0,0,0,.17,.136,.19);lamp=bake(l,60,1.04,31.34);
  const a=group();
  for(let i=0;i<10;i++)mesh(a,gem,[0xff666f,0xffae32,0x38e2b4,0x53c9ff,0xf492fc][i%5],.275*cos(.628*i),0,.275*sin(.628*i),.136,.61,.14);
  for(let j of [-1,1])mesh(a,cyl,gold,0,.498*j,0,.29,.1,.29);
  lantern=bake(a,24.4,2.39,43)
 }
 return (t,progress,cam)=>{
   const f=progress.fire.fall;
   if(cart){
    cart.position.x=progress.field.cleared.includes(3)?76.9:f.brake?69.84:72.06+2.23*cos(t*2.89);
    handle.rotation.z=f.brake?-.78:.72;
    lamp.visible=!f.brake&&cos(t*6.8)>.05;
    lantern.visible=f.found.length===10;lantern.rotation.y=t*.79
   }
   for(const {n,g} of glass){
    g.visible=!f.found.includes(n);
    g.position.y=.339+.12*sin(t*2.47+n);g.rotation.y=t+n;
    g.scale.setScalar((f.lens?1.19:.72)+.109*cos(n+t*3.3))
   }
   wild.forEach(({icon},i)=>{
    icon.position.y=1.14+.096*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
   })
 }
};
;

// fern-land3.js
// Fernway. The contour samples and tree positions come from the original walking map.
window.makeFernLand3=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,bank,trail,stride,crossings,fernTrees,falls}=world;
 const {sin,cos,PI,abs,floor,min,max,round}=Math,tau=PI*2,Y=.04,water=-1.60;
 let seed=872349;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 const glints=sheet(),spray=sheet(),motes=sheet();
 function tile(x,z){
  const id=floor(x/6)+128*floor(z/6);
  if(!pieces.has(id))pieces.set(id,sheet());
  return pieces.get(id)
 }
 function tri(m,c,p,q,r){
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
 function crown(m,c,x,y,z,w,h,n=6){
  const ring=(i,s)=>[x+w*(s?.68:1)*sin(i*tau/n),y+h*.56*s,z+w*(s?.64:.955)*cos(i*tau/n)];
  for(let i=0;i<n;i++){
   quad(m,c,ring(i,0),ring(i+1,0),ring(i+1,1),ring(i,1));
   tri(m,c,ring(i,1),ring(i+1,1),[x-.085,y+h,z+.143])
  }
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  disk(m,c,x,y+h,z,r,r,n)
 }
 const basalt=[0x234359,0x314655,0x394958,0x315864,0x50545a];
 const amber=0xffb743,honey=0xffed97,bark=0x773f36,oak=0x492639,teal=0x31cfb7,ice=0xd9fff0;
 const grass=[
  [0x884339,0xa95231,0xb96335,0xc2743d,0xea8d37],
  [0x47673b,0x678c3c,0x79a244,0x90ae48,0xbcd15e],
  [0x1a6041,0x2a8649,0x359250,0x4eaa55,0x92d65b],
  [0x154841,0x1d6a50,0x217853,0x288957,0x60bb65]
 ];
 const clay=[
  [0xc97540,0xdb8c44,0xe4994b,0xf0a854,0xffc165],
  [0xbe874c,0xda9c56,0xe2a85b,0xeaae62,0xffcf7f],
  [0xa97946,0xc58b4c,0xd49656,0xd79f55,0xf3be74],
  [0x956849,0xb78353,0xc18c56,0xc99358,0xebbb74]
 ];
 const leaves=[
  [0x812533,0xc04224,0xf0691f,0xff9837,0xffbe49],
  [0x905232,0xba7721,0xe6a11a,0xf7c522,0xffda42],
  [0x1b5937,0x287438,0x488d2a,0x72ad36,0xa3c939],
  [0x0a463c,0x09664d,0x15834c,0x24a557,0x55c767],
  [0x143647,0x0c4b50,0x0f6159,0x137870,0x29916d]
 ];
 const biome=(x,z)=>x+1.7*sin(z*.432)<18.9?0:x+2.8*sin(z*.272)<35?1:x+3.4*sin(z*.19)<62?2:3;
 const read=(field,x,z)=>x<0||z<0||x>=W||z>=H?-126:field[(z*8+6)*stride+x*8+4];
 const axis=x=>40-min(7,max(0,(x-20)/2))+min(7,max(0,(x-42)/2))-min(7,max(0,(x-64)/2));
 const bridge=(x,z)=>abs(axis(x)-z)<2&&crossings.some(c=>abs(x-c)<3.1);
 const ponds=[[30,48,2.5,1.81],[50,55,2.44,2],[52,62,3.06,1.88]];
 const pond=(x,z)=>ponds.some(([a,b,r,d])=>((x-a)/r)**2+((z-b)/d)**2<1.14);
 // Clip the two polygons per map cell to the stream bank and then to the trail.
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
 function surface(m,col,a){
  for(let i=2;i<a.length;i++)tri(m,col,at(a[0]),at(a[i-1]),at(a[i]))
 }
 function shore(m,a,b,c){
  const seam=-.27+.073*sin(2*a[0]+a[1]);
  const ribbon=(color,h,d)=>quad(m,color,at(a,h),at(a,d),at(b,d),at(b,h));
  ribbon(c,Y,-.087);ribbon(0x254838,-.087,seam);ribbon(choice(basalt),seam,water-.08);
  const u=b[0]-a[0],v=b[1]-a[1],q=.197/max(.003,Math.hypot(u,v));
  const l=p=>[p[0]+q*v,water+.038,p[1]-q*u];
  quad(m,0x48c8b7,at(a,water+.038),l(a),l(b),at(b,water+.038))
 }
 function patch(m,p,a,b,c){
  if(a[2]<=0&&b[2]<=0&&c[2]<=0)return;
  const s=clip([a,b,c],2,true),x=a[0],z=a[1];
  if(s.length<3)return;
  const g=grass[p],r=clay[p];
  const sun=sin(x*.76+z*.35)+cos(z*.82-x*.26)+.87*random();
  const shade=sun<-.76?1:sun>1.32?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];
   if(v[2]===0&&u[2]===0)shore(m,v,u,g[3])
  }
  surface(m,g[shade],clip(s,3,false));
  const path=clip(s,3,true);
  surface(m,r[shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],q=.092/max(.005,Math.hypot(dx,dz));
   const side=p=>[p[0]+dz*q,Y+.004,p[1]-dx*q];
   quad(m,r[0],at(v,Y+.004),side(v),side(u),at(u,Y+.004))
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,read(bank,x,z)-.5,read(trail,x,z)+1.65]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const m=tile(x,z),p=biome(x,z),g=grass[p],r=clay[p];
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  if((x+z)%2){patch(m,p,a,b,c);patch(m,p,c,d,a)}else{patch(m,p,b,c,d);patch(m,p,d,a,b)}
  if(c[2]<7||bridge(x,z)||pond(x,z))continue;
  const u=x+.38*(random()-.5),v=z+.38*(random()-.5);
  if(c[3]>0){
   if(random()<.59){
    const h=Y+.006,w=.06+random()*.155;
    quad(m,random()<.51?r[4]:r[0],[u-w,h,v],[u-w+.05,h,v+.075],[u+w,h,v+.076],[u+w+.055,h,v])
   }
   if(random()<.18)tri(m,choice([amber,leaves[p][2],g[4]]),[u+.21,.052,v-.16],[u+.28,.054,v-.05],[u+.36,.061,v-.11]);
   continue
  }
  // Fan-shaped ferns and meadow blossoms on the shoulder of each path.
  if(random()<.76){
   const t=random()*tau,s=.16+random()*(c[3]<-12?.31:.19);
   if(random()<.36)disk(m,g[0],u,Y+.007,v,s*.72,s*.41,5);
   for(let k=0;k<5;k++){
    const a=t+1.26*k,dx=s*sin(a),dz=s*cos(a);
    const tip=[u+dx,Y+s*(.32+random()*.76),v+dz];
    tri(m,k%2?g[4]:k?g[0]:g[3],[u-.12*dz,Y,v+.12*dx],[u+.26*dz,Y,v-.26*dx],tip)
   }
   if(random()<.18){
    const h=s+.13;
    tri(m,g[0],[u-.031,Y,v],[u+.031,Y,v],[u,h,v]);
    mound(m,choice([0xffec99,0xff7163,0xeeeaff,0xffad3e,0xcc96ff]),u,h-.035,v,.114,.113,.137,5);
    mound(m,honey,u,h+.044,v,.054,.068,.051,4)
   }
  }
 }
 // Trees are rooted at cells blocked by the same trunks in the 2D map.
 const reserve=[
  [6,33.5,3,2.4],[27,46.5,3,2.6],[52,33.5,3,2.5],[89,27.5,3,2.5],
  [68,8.5,2.3,1.6],[65,61.5,2.3,1.6],[91,44.5,2.3,1.6],
  [54,49,3.5,2.3],[30,13,2.4,2],[11.5,19,1.7,1.3],[11,23,1.5,1.3],
  ...[[32,57],[48,17],[68,53],[78,14],[79,59],[91,21]].map(([x,z])=>[x,z-1,3.7,2.7]),
  ...[[53,8],[57,9],[58,11],[55,13],[51,12],[48,12],[58,30],[51,62],[76,20],[81,42]].map(([x,z])=>[x,z,1.5,1.5])
 ];
 for(const [x,z,p,s] of fernTrees){
  if(bridge(x,z)||pond(x,z)||reserve.some(([a,b,w,d])=>abs(x-a)<w&&abs(z-b)<d))continue;
  const b=sheet(),g=leaves[p],m=tile(x,z),h=(3.45+random()*1.92)*s;
  const pine=p>=2&&random()<.42;
  rod(b,choice([bark,0x6b3939,0x703543]),0,0,0,.34*s,h*.81,.15*s,6);
  for(let i=0;i<5;i++){
   const a=tau*i/5;
   mound(b,bark,.285*sin(a),.022,.285*cos(a),.2,.676,.215,4,-.18*sin(a))
  }
  if(pine){
   for(let j=0;j<3;j++)mound(b,g[j+1],0,h*(.38+.199*j),0,s*(1.65-.35*j),h*.549,s*(1.65-.35*j),8)
  }else{
   for(let i=0;i<5;i++){
    const a=tau*i/5,u=.85*s*sin(a),v=.85*s*cos(a),y=h*(.69+.13*random());
    mound(b,g[0],u,y,v,.99*s,-.55*s,.935*s,6);
    crown(b,g[1+i%3],u,y,v,.99*s,1.19*s)
   }
   crown(b,g[3],0,h*.836,0,1.395*s,1.48*s,8);
   crown(b,g[4],-.235*s,h*.99,0,.91*s,1.085*s,7)
  }
  disk(m,grass[biome(x,z)][0],x,.054,z,.65,.45);
  landmark(shape([b]),x,z,s*3.44,s*3.42,h*1.36)
 }
 // Thin timber planks follow the long grade, including the oblique briar span.
 function log(m,c,a,b,r){
  const x=a[0]-b[0],z=a[2]-b[2],norm=r/Math.hypot(x,z);
  const step=(p,s,h)=>[p[0]+s*norm*z,p[1]+h*r,p[2]-s*norm*x];
  for(const s of both)quad(m,c,step(a,s,1),step(b,s,1),step(b,s,-1),step(a,s,-1));
  quad(m,c,step(a,-1,1),step(b,-1,1),step(b,1,1),step(a,1,1))
 }
 for(const bridgeX of crossings){
  const m=tile(bridgeX,axis(bridgeX)),N=20,dx=6/N;
  const point=(i,h,s)=>{const x=bridgeX-3+dx*i;return [x,h,axis(x)+s]};
  for(let i=0;i<N;i++){
   const plank=(c,a,b,d,h)=>quad(m,c,point(a,h,-d),point(a,h,d),point(b,h,d),point(b,h,-d));
   plank(oak,i,i+1,1.989,.056);
   plank(choice([0xb85f37,0xb8673b,0xc77238,0xc7753d]),i+.039,i+.97,1.933,.069);
   plank(0xe69746,i+.041,i+.143,1.933,.076);
   for(const side of both){
    const z=1.945*side;
    quad(m,bark,point(i,.063,z),point(i,-.204,z),point(i+1,-.204,z),point(i+1,.063,z));
    if(i%2===1)quad(m,honey,point(i+.3,.078,side*1.561),point(i+.3,.078,side*1.685),point(i+.62,.078,side*1.685),point(i+.62,.078,side*1.561))
   }
  }
  for(const side of both){
   const rope=(i,h)=>point(i*2.4+.4,h,1.842*side);
   const bow=i=>.794+.545*((i-4)/4)**2;
   for(let i=0;i<=8;i++){
    const [x,,z]=rope(i,0),h=bow(i);
    if(i){
     log(m,0x824028,rope(i-1,.345),rope(i,.345),.086);
     log(m,0xf1a04e,rope(i-1,bow(i-1)),rope(i,h),.051)
    }
    if(i%2){rod(m,amber,x,.31,z,.034,h-.27,.034,4);continue}
    const pole=i===0||i===8;
    rod(m,bark,x,-.37,z,pole?.166:.131,h+.49,.132,6);
    rod(m,amber,x,h-.066,z,.16,.119,.151);
    if(!pole)continue;
    rod(m,oak,x,h+.078,z,.227,.103,.208);
    rod(m,honey,x,h+.18,z,.151,.27,.191);
    mound(m,teal,x,h+.435,z,.265,.237,.261)
   }
  }
 }
 // Reed beds, lilies, stepping planks and shallow wetland basins.
 const plant=(m,x,y,z,s)=>{
  disk(m,0x266944,x,y,z,s,s*.689);
  disk(m,0x5fab5c,x,y+.011,z,s*.97,s*.648);
  if(random()>.25)return;
  mound(m,0xff7a96,x,y+.022,z,.137,.126,.158);
  mound(m,0xffdca6,x,y+.099,z,.086,.095,.08)
 };
 for(const [x,z,w,d] of ponds){
  const m=tile(x,z);
  const lip=i=>[x+(w+.12)*sin(i*tau/19),.045,z+(d+.13)*cos(i*tau/19)];
  for(let i=0;i<19;i++){
   const a=lip(i),b=lip(i+1);
   quad(m,choice(basalt),a,[a[0],water-.02,a[2]],[b[0],water-.02,b[2]],b)
  }
  disk(m,0x243f42,x,.045,z,w+.12,d+.13,19);
  disk(m,0x3bcbb4,x,.051,z,w,d,19);
  disk(m,0x158f91,x,.059,z,w-.23,d-.234,18);
  disk(m,0x167b84,x,.064,z,w-.47,d-.57,17);
  for(let i=0;i<23;i++){
   const a=i*2.399,dx=sin(a),dz=cos(a),r=random()*.73;
   if(i%3===0)plant(m,x+dx*r*w,.079,z+dz*r*d,.149+.178*random());
   else{
    const v=x+dx*r*w,u=z+dz*r*d;
    tri(glints,0x66d7c4,[v-.197,.072,u+.023],[v-.23,.072,u-.031],[v+.259,.072,u])
   }
   mound(m,choice(basalt),x+dx*w,.036,z+dz*d,.162+.216*random(),.134+.251*random(),.21,5)
  }
 }
 for(const [x,z] of [[49,57],[51,56],[55,58],[48,61],[49,63],[54,63],[57,60],[45,65],[52,69],[22,53],[31,48],[38,53]]){
  const m=tile(x,z);
  for(let j=0;j<26;j++){
   const u=x+3*random()-1.5,v=z+1.6*random()-.8;
   if(read(trail,round(u),round(v))>-8)continue;
   const h=.45+random()*.84,r=sin(j)*.154;
   tri(m,0x6da845,[u-.071,.028,v-.056],[u+.071,.028,v+.096],[u+r,h,v]);
   tri(m,0x9dc83e,[u,.028,v+.085],[u,.028,v-.05],[u-r,h*.756,v]);
   if(random()<.44)rod(m,bark,u+r*.95,h-.124,v,.047,.292,.041,4)
  }
 }
 for(const [x,z] of [[45,51],[57,59]]){
  const m=tile(x,z),v=x===45?-1:1;
  for(let j=-4;j<=4;j++){
   const l=x+v*j*.0625,k=z+j*.369;
   quad(m,oak,[l-1.1,.06,k-.19],[l-1.1,.06,k+.19],[l+1.1,.06,k+.19],[l+1.1,.06,k-.19]);
   quad(m,j%2?0xb96834:0xc6773f,[l-1.07,.073,k-.169],[l-1.07,.073,k+.169],[l+1.07,.073,k+.169],[l+1.07,.073,k-.169])
  }
  for(const a of both)for(const b of both)rod(m,bark,x+a*1.03+v*b*.25,-.04,z+1.5*b,.147,.598,.137)
 }
 // River whirlpools, teal backwaters and isolated rock shelves beneath the canopy.
 const river=[0x113652,0x0f4961,0x115b69,0x186b79,0x168888,0x219c99];
 for(let x=-26;x<126;x+=2)for(let z=-26;z<104;z+=2){
  const m=tile(x,z),d=read(bank,x+1,z+1),edge=min(4,max(0,round((d+99)/23)));
  const waterline=(x,z)=>[x+.297*sin(z*1.079+x*.293),water,z+.404*cos(x*2.028+z*.478)];
  const p=waterline(x,z),q=waterline(x+2,z),u=waterline(x,z+2),v=waterline(x+2,z+2);
  tri(m,river[edge],p,u,v);tri(m,river[edge+(random()<.59?1:0)],p,v,q);
  if(d>=0||x<0||z<0||x>=W||z>=H)continue;
  const k=x+random()*1.8,j=z+random()*1.74;
  tri(glints,edge>2?0x6cd1bb:0x297587,[k-.45,water+.028,j-.053],[k-.17,water+.028,j+.055],[k+.55,water+.028,j-.011]);
  if(random()<.12&&!bridge(k,j))plant(m,k,water+.046,j,.287+.31*random())
 }
 function pine(x,z,h,r){
  const m=tile(x,z);
  mound(m,choice([0x103c4a,0x0e4553,0x194b4d]),x,water-.024,z,r,h*.729,r,6);
  mound(m,choice([0x0f5951,0x165656,0x216454]),x,water+h*.207,z,r*.812,h*.793,r*.751,6);
  mound(m,choice([0x175d51,0x176457,0x2c7756]),x,water+h*.49,z,r*.576,h*.735,r*.548,6)
 }
 // Trees around the outside edge are backdrops. Limit crowns in the camera
 // orbit, including the lower tilt while looking back toward Emberfall.
 const occupied=new Uint8Array(W*H);
 for(let i=0;i<W*H;i++)occupied[i]=Number(world.blocked.has((i%W)+','+floor(i/W)));
 for(let x=-16;x<=W+16;x+=3.45)for(let z=-16;z<=H+16;z+=3.23){
  const a=x+random()*1.11,b=z+random()*1.24;
  if(read(bank,round(a),round(b))> -64||crossings.some(k=>abs(a-k)<2.74&&abs(b-axis(k))<12))continue;
  let range=196;
  for(let u=max(0,round(a)-13);u<min(W,round(a)+14);u++){
   for(let v=max(0,round(b)-13);v<min(H,round(b)+14);v++){
    const d=(u-a)**2+(v-b)**2;
    if(d<range&&!occupied[u+v*W])range=d
   }
  }
  range=Math.sqrt(range);
  const far=range>12.9;
  const h=far?7+8*random():1.3+.167*range+.426*random();
  pine(a,b,h,far?3+1.47*random():1.59+random()*.66)
 }
 // Waterfall strands follow the lip of each of the nine original cascades.
 const streaks=[];
 for(const [px,py,n] of falls){
  const x=(px-8)/16;
  if(x===54)continue;
  // At Amber Falls the chart draws its waterfall above the bank. Put the
  // physical column in the ravine below it to keep the high walk open.
  const z=x===31?22.96:(py-12)/16,r=min(.81,n/16);
  const m=sheet(),h=2.24+random()*.95,y=water;
  for(const s of both){
   for(let j=0;j<4;j++){
    const w=.31+random()*.128,v=h*(1.03-.18*j),u=x+s*(r+.204+random()*.123);
    rod(m,choice(basalt),u,y-.11,z-.7+j*.59,w,v-y,.74*w,6);
    rod(m,0x449653,u,v-.12,z-.7+j*.59,.768*w,.128,.779*w,6)
   }
  }
  rod(m,0x25495a,x,water-.16,z-.54,r*1.46,h-water+.094,r*1.34,7);
  disk(m,teal,x,h-.014,z-.71,r*1.31,r*1.28,8);
  // The back and sides stay in sight on the westbound walk.
  for(let j=0;j<11;j++){
   const a=(.29+.043*j)*tau,u=x+r*1.39*sin(a),v=z-.54+r*1.33*cos(a);
   const length=.61+random()*1.77;
   rod(m,j%3?0x368554:0x57a135,u,h-length,v,.053,length+.07,.14,4);
   mound(m,0xa2cc57,u,h+.055,v,.158,.186,.169,5)
  }
  const hit=z+1.24,spread=1.386*r;
  disk(m,0x38bfb9,x,y+.04,hit,spread,.961,12);
  disk(m,ice,x,y+.076,hit,spread*.791,.551,10);
  const group={};
  for(let i=-5;i<=5;i++){
   const v=i*r/5.4,band=r/10.65;
   const channel=(s,k)=>[x+v+band*s,[h,h,h-.29,y][k],z+[-.69,.58,.787,1.264][k]-.29*v*v];
   const hue=choice([0x2bafb3,0x4cc9c0,0x5cdcd0,0x8ee6d9]);
   for(let j=0;j<3;j++)quad(m,j===1?0xb9faef:hue,channel(-1,j),channel(-1,j+1),channel(1,j+1),channel(1,j));
   const idx=spray.v.length/3;
   for(let j=0;j<2;j++)tri(spray,j?0x82f5e9:ice,[0,0,0],[0,0,0],[0,0,0]);
   streaks.push({x:x+v,z:z-.29*v*v,y,h,idx,start:random(),group})
  }
  const body=shape([m]);body.geometry.translate(-x,0,-z);
  group.body=landmark(body,x,z,3.26,3.38,h+.22)
 }
 // Group the geometry by neighbourhood for the mobile software renderer.
 const insects=[];
 for(const [px,py,delay] of world.motes){
  const x=(px-8)/16,z=(py-12)/16,i=motes.v.length/3;
  tri(motes,choice([honey,0xc1ff5e,ice,0x81ffdc]),[0,0,0],[0,0,0],[0,0,0]);
  insects.push({x,z,i,phase:delay/3900,speed:.16+.22*random()})
 }
 base.add(shape(Array.from(pieces.values())));pieces.clear();
 const shine=shape([glints],true),foam=shape([spray],true),dust=shape([motes],true);
 dynamic.add(shine,foam,dust);
 foam.frustumCulled=dust.frustumCulled=false;
 const flow=foam.geometry.attributes.position,light=dust.geometry.attributes.position;
 let last=-1;
 return function(t,progress){
  if(t===last)return;last=t;
  const direction=progress.roads.fern.clear?1:-1;
  shine.position.set(.161*sin(2*t),.002*sin(3*t),.26*sin(direction*t*1.8));
  for(const p of streaks){
   if(p.group.body?.visible===false){
    for(let j=0;j<6;j++)flow.setXYZ(p.idx+j,p.x,water-.17,p.z);
    continue
   }
   const f=(t*1.36+p.start)%1,q=f*f;
   const y=p.h-.274-q*(p.h-p.y-.54),z=p.z+.839+.485*q;
   flow.setXYZ(p.idx,p.x-.045,y,z);flow.setXYZ(p.idx+1,p.x+.05,y,z);flow.setXYZ(p.idx+2,p.x-.031,y-.279,z+.043);
   const u=p.x+.39*sin(p.start*26)*f,w=p.z+1.37+.62*f,h=p.y+.165+1.637*f*(1-f);
   flow.setXYZ(p.idx+3,u-.062,h,w);flow.setXYZ(p.idx+4,u+.061,h,w);flow.setXYZ(p.idx+5,u+.018,h+.142,w+.083)
  }
  flow.needsUpdate=true;
  for(const p of insects){
   const a=t*p.speed+p.phase,f=a%1,r=.047*sin(PI*f);
   const v=p.x+.55*cos(a*3.14),u=p.z+.54*sin(a*6.28),y=.61+.64*f+.31*cos(v+2*a);
   light.setXYZ(p.i,v-r,y,u-r);light.setXYZ(p.i+1,v+r,y,u);light.setXYZ(p.i+2,v,y+2.3*r,u+r)
  }
  light.needsUpdate=true
 }
};
;

// fern-props.js
// Fernway's inhabited clearings. Mesh centres follow the walk mask in buildFernway.
window.makeFernProps=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,PI}=Math,tau=PI*2,both=[-1,1],up=new T.Vector3(0,1,0);
 const ink=0x182b35,soot=0x343143,slate=0x485664,stone=0x738486,light=0xacb398;
 const cedar=0x653337,wood=0x995339,bark=0xc6753e,grain=0xe9a656,cream=0xffedbf,honey=0xffb42b,sun=0xffed7f;
 const sea=0x166679,fern=0x195041,ivy=0x21875d,moss=0x50ac56,lime=0xbad957,mint=0x62ffe2,ice=0xdafff6;
 const cube=new T.BoxGeometry(),point=new T.OctahedronGeometry(),ball=new T.IcosahedronGeometry(),tubes=new Map(),mats=new Map();
 function group(parent,x=0,y=0,z=0){
  const q=new T.Group();if(parent)parent.add(q);q.position.set(x,y,z);return q
 }
 function piece(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m
 }
 const box=(g,c,...p)=>piece(g,cube,c,...p);
 const lump=(g,c,...p)=>piece(g,ball,c,...p);
 const gem=(g,c,...p)=>piece(g,point,c,...p);
 function column(g,c,x,y,z,r,h,n=8,k=1,d=r){
  const key=n+'/'+k;
  if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(k,1,1,n));
  return piece(g,tubes.get(key),c,x,y,z,r,h,d)
 }
 function bar(g,c,x,y,z,u,v,w,a,b=a){
  const vec=new T.Vector3(u-x,v-y,w-z);
  const q=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,a,vec.length(),b);
  q.quaternion.setFromUnitVectors(up,vec.normalize());return q
 }
 function attach(g,x,y,z,parent=dynamic){
  const obj=batch(g);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 function lantern(g,x,y,z){
  column(g,honey,x,y,z,.157,.395,6);
  box(g,sun,x,y,z+.12,.173,.29,.08);
  for(const d of both)column(g,cedar,x,y+.211*d,z,.209,.083,6);
  gem(g,honey,x,y-.33,z,.086,.11,.086)
 }
 function leaf(g,c,x,y,z,a,h){
  const m=gem(g,c,x+h*.43*cos(a),y+h*.24,z+h*.43*sin(a),h*.57,h*.126,h*.251);
  m.rotation.order='YXZ';m.rotation.y=-a;m.rotation.z=.5
 }
 function windowPane(g,x,y,z){
  box(g,cedar,x,y,z,.85,1.09,.08);
  box(g,honey,x,y,z+.06,.68,.93,.088);
  box(g,sun,x,y+.11,z+.09,.59,.59,.073);
  box(g,wood,x,y,z+.124,.071,.96,.067);
  box(g,wood,x,y,z+.124,.709,.069,.066);
  box(g,grain,x,y-.57,z+.102,.973,.129,.25)
 }
 // Four different roof colours echo the change from ash to cool woodland.
 function house(x,z,roof,mill=false){
  const g=group();
  box(g,slate,0,.21,0,4.69,.54,3.58);
  // The old foundations straddle the cut banks and the ledges of the mill pond.
  for(const d of both){
   box(g,cedar,d*1.94,-.142,0,.331,.286,3.34);
   for(const u of both){
    box(g,wood,d*1.94,-.925,u*1.376,.364,1.927,.381);
    box(g,slate,d*1.94,-1.39,u*1.376,.593,.783,.616);
    bar(g,cedar,d*1.94,-.933,u*1.376,d*1.94,-.222,0,.179)
   }
  }
  box(g,bark,0,1.52,0,4.47,2.37,3.26);
  for(const d of both){
   const f=group(g,0,0,1.63*d);if(d<0)f.rotation.y=PI;
   for(let i=0;i<8;i++)box(f,i%2?wood:0xb45c34,0,.5+.302*i,0,4.44,.267,.077);
   for(const u of both){
    box(f,cedar,u*2.14,1.5,0,.237,2.67,.26);
    windowPane(f,1.42*u,1.51,.095);
    bar(f,wood,u*2.09,2.22,.154,u*1.6,2.75,.33,.114);
    box(f,cedar,u*.658,1.5,0,.148,2.41,.22)
   }
   box(f,cedar,0,2.746,.081,4.82,.187,.234);
   if(d<0){windowPane(f,0,1.56,.08);continue}
   box(f,ink,0,1.26,.055,1.27,2.13,.111);
   box(f,cedar,0,1.22,.1,1.08,2.03,.162);
   for(let i=-2;i<=2;i++)box(f,wood,i*.198,.793,.189,.167,.94,.038);
   box(f,sea,0,1.756,.194,.725,.715,.043);
   box(f,mint,0,1.775,.234,.436,.436,.046).rotation.z=PI/4;
   lump(f,honey,.309,1.1,.295,.087);
   box(f,wood,0,.217,.297,1.66,.247,.461);
   box(f,grain,0,.125,.57,1.83,.19,.25);
   for(const u of both){
    bar(f,cedar,0,3.47,.5,u*1.39,2.595,.5,.16,.935);
    bar(f,grain,0,3.5,.913,u*1.39,2.615,.913,.126,.164)
   }
   lantern(f,0,2.685,.679)
  }
  // Sloping shingle courses over a solid loft, with a clipped gable on each side.
  for(let i=0;i<6;i++)box(g,i%2?0xaf5932:wood,0,2.865+i*.234,0,4.41,.25,3.21-i*.53);
  for(const u of both){
   for(let i=0;i<6;i++){
    const z=u*(1.817-i*.337),y=2.678+i*.281;
    box(g,roof[i%2],0,y,z,5.27,.186,.521).rotation.x=u*.689;
    box(g,roof[2],0,y-.107,z+.174*u,5.28,.107,.089);
    for(let k=-2;k<=2;k++)box(g,roof[0],k*1.01+.198*(i%2),y+.071,z, .047,.063,.429).rotation.x=u*.689
   }
   const side=group(g,2.245*u,0,0);side.rotation.y=u*PI/2;
   windowPane(side,0,1.633,.012);
   box(side,cedar,0,2.616,.026,3.42,.125,.143);
   for(const d of both){
    bar(side,cedar,d*1.95,2.55,.28,0,4.177,.28,.212,.175);
    bar(side,grain,d*1.95,2.64,.363,0,4.213,.363,.096,.078)
   }
   gem(side,honey,0,3.28,.091,.32,.371,.091);
   box(side,cedar,0,2.82,.143,.098,1.45,.169)
  }
  box(g,cedar,0,4.24,0,5.431,.239,.257);
  box(g,grain,0,4.327,0,5.413,.111,.214);
  box(g,slate,1.433,3.995,-.727,.52,1.55,.521);
  box(g,stone,1.433,4.67,-.727,.656,.257,.664);
  box(g,ink,1.433,4.8,-.727,.424,.066,.431);
  if(!mill){
   for(const s of both){
    const boxX=s*1.465;
    box(g,wood,boxX,.73,1.855,.987,.351,.42);
    for(let j=0;j<5;j++)lump(g,[moss,lime,ivy,moss,lime][j],boxX-.41+j*.209,.913,1.875,.168,.151,.201);
    for(let j=0;j<3;j++)gem(g,j===1?sun:0xff8d73,boxX-.359+j*.366,1.062,1.956,.099)
   }
  }
  landmark(g,x,z-1.525,4.62,3.695,4.75)
 }
 house(6,35,[0x913338,0xbf4531,0xf2833f]);
 house(27,48,[0x97343c,0xae413f,0xf06c3e],true);
 house(52,35,[0x114761,0x1b6371,0x30a890]);
 house(89,29,[0x1e594e,0x2a8760,0x70b858]);
 // The wheel's axle runs from the mill into the backwater. Buckets dip at the waterline.
 const mill=group(),rotor=group(),mx=world.wheel[0]/16-.5,mz=world.wheel[1]/16-.75;
 column(mill,cedar,0,1.38,-.37,.18,1.37,8).rotation.x=PI/2;
 for(const u of both){
  box(mill,wood,u*.783,1.07,-.631,.182,2.14,.184);
  box(mill,grain,u*.783,2.11,-.631,.25,.118,.267);
  bar(mill,cedar,u*.857,.09,-.557,0,1.42,-.622,.174)
 }
 box(mill,cedar,0,1.369,-.653,1.884,.166,.177);
 box(mill,wood,-1.143,1.369,-.766,1.01,.237,.228);
 bar(mill,cedar,-.775,1.249,-.709,-1.567,.491,-.714,.153);
 for(const u of both)box(mill,wood,u*.783,-.884,-.631,.195,2,.204);
 const millStand=landmark(mill,mx,mz,3,1.095,2.88);
 for(let j=0;j<12;j++){
  const s=group(rotor);s.rotation.z=tau*j/12;
  for(const u of both){
   box(s,cedar,0,1.191,.243*u,.697,.229,.122);
   box(s,grain,0,1.211,.31*u,.665,.073,.038)
  }
  box(s,bark,0,1.335,0,.353,.102,.698).rotation.z=.248;
  box(s,honey,0,1.12,.35,.106,.105,.068).rotation.z=PI/4;
  if(j%2===0)box(s,wood,0,.59,0,.116,1.13,.349)
 }
 for(const [r,c,z] of [[.345,cedar,0],[.255,grain,.201],[.135,soot,.301]]){
  column(rotor,c,0,0,z,r,.455,8).rotation.x=PI/2
 }
 const wheel=attach(rotor,mx,1.369,mz,millStand);
 const foam=group();
 for(let i=0;i<8;i++){
  const x=.829*cos(i*1.34),z=.437*sin(i*1.34);
  gem(foam,ice,x,.026,z,.233,.054,.071);
  gem(foam,mint,x*.663,.126+.133*sin(i),z,.04,.07,.055)
 }
 const sprayAtWheel=attach(foam,mx,.097,mz,millStand);
 // Gold-capped ash rails. Avoid laying a barrier across any path centreline.
 for(const [a,b,n] of [[7,28,3],[7,48,2],[10,43,4],[20,32,2],[29,29,2],[46,39,2],[55,43,2],[89,36,4]]){
  const verge=(x,z)=>world.trail[((x*16+8)>>1)+((z*16+12)>>1)*world.stride]<-6;
  for(let i=0;i<n;i++){
   if(!verge(a+i,b)||!verge(a+i+1,b))continue;
   for(const y of [.272,.579])box(base,bark,a+i+.5,y,b,1,.117,.09);
   for(let k=0;k<=1;k++){
    if(!k&&i&&verge(a+i-1,b))continue;
    box(base,wood,a+i+k,.401,b,.133,.794,.135);
    box(base,honey,a+i+k,.773,b,.151,.106,.155)
   }
  }
 }
 for(const [x,z] of [[29,13],[30,13],[31,12],[11,19],[12,19]]){
  box(base,wood,x,.264,z,.91,.176,.907);
  for(const d of both)box(base,cedar,x+d*.311,.161,z,.15,.251,.605);
  for(let j=0;j<5;j++){
   const r=[.416,.456,.41,.34,.226][j];
   column(base,j%2?0xffc540:0xe08a22,x,.445+j*.188,z,r,.2,8,j>1?.8:1)
  }
  box(base,ink,x,.546,z+.422,.196,.219,.046);
  column(base,sun,x,1.288,z,.131,.083,6)
 }
 // Moss Tower, the root cellar and Hollow Watch.
 function tower(x,z,ruin){
  const g=group(),rows=ruin?5:10,h=rows*.45+.16;
  column(g,ink,0,h/2,0,1.193,h,10);
  column(g,slate,0,-.895,0,1.389,1.836,10,.906);
  for(let j=0;j<rows;j++){
   const r=group(g,0,.306+j*.45,0);r.rotation.y=j%2?PI/10:0;
   for(let i=0;i<10;i++){
    const a=tau*i/10,b=group(r);b.rotation.y=a;
    box(b,[slate,0x596762,0x647270,0x576260][(j*13+i*7)%4],0,0,1.159,.796,.425,.231)
   }
  }
  box(g,ink,0,.658,1.28,.99,1.32,.138);
  column(g,ink,0,1.27,1.28,.5,.123,10).rotation.x=PI/2;
  for(const d of both){
   box(g,stone,d*.569,.661,1.326,.162,1.24,.155);
   lantern(g,d*.907,1.223,1.195)
  }
  for(let j=-3;j<=3;j++){
   const a=j*.456;
   box(g,light,.578*sin(a),1.287+.578*cos(a),1.339,.237,.167,.184).rotation.z=-a
  }
  column(g,stone,0,h,0,1.435,.176,10);
  column(g,ivy,0,h+.136,0,1.443,.188,10);
  for(let j=0;j<17;j++){
   const a=j*tau/17,u=1.394*sin(a),v=1.394*cos(a),k=.267+.775*(j*7%17)/17;
   if(ruin&&cos(a)>.87)continue;
   lump(g,moss,u,h+.179,v,.288,.159,.268);
   gem(g,j%2?ivy:moss,u,h-k*.44,v,.124,k*.74,.125);
   gem(g,lime,u,h+.161,v,.197,.153,.206)
  }
  if(!ruin){
   for(let j=0;j<8;j++){
    const q=group(g);q.rotation.y=j*PI/4;
    box(q,ink,0,h-.921,1.296,.416,.977,.134);
    box(q,mint,0,h-.921,1.372,.254,.707,.066)
   }
   for(let i=0;i<4;i++){
    const r=1.92-.465*i;
    column(g,i%2?0x23815a:0x2d9358,0,h+.472+.47*i,0,r,.623,10,i===3?0:.64);
    column(g,i?moss:lime,0,h+.201+.47*i,0,r+.026,.144,10,.934)
   }
   lantern(g,0,h+2.28,0)
  }else{
   for(let k=0;k<6;k++){
    const a=(k+1)*.856;
    box(g,slate,1.04*sin(a),h+.292,-1.04*cos(a),.552,.411+(k%3)*.156,.32).rotation.y=-a
   }
   column(g,sea,0,.087,1.414,.527,.046,10,1,.269)
  }
  landmark(g,x,z-.54,2.85,2.55,h+(ruin?.62:2.61))
 }
 tower(68,9,false);tower(65,62,true);tower(91,45,false);
 for(const [x,z,n] of [[53,8,27],[57,9,21],[58,11,14],[55,13,20],[51,12,16],[48,12,21],[58,30,21],[51,62,28],[76,20,21],[81,42,19]]){
  const g=group(),s=n/16;
  column(g,cream,0,s*.499,0,.319,s,7,.7);
  column(g,0xe0b184,0,s*.727,0,.427,.332,7,.48);
  column(g,0xffce83,0,s,0,s*.753,s*.22,10,1.25);
  column(g,x%2?0xbd3949:0x8b459f,0,s*1.28,0,s*.967,s*.436,10,.73);
  column(g,x%2?0xf95443:0xd567c4,0,s*1.61,0,s*.714,s*.26,10,.49);
  column(g,x%2?0xff7c52:0xf28dd5,0,s*1.744,0,s*.35,s*.081,10,.561);
  for(let i=0;i<6;i++){
   const a=i*tau/6,r=(i%2?.56:.715)*s;
   lump(g,sun,sin(a)*r,(i%2?1.633:1.427)*s,cos(a)*r,.153*s,.102*s,.151*s)
  }
  landmark(g,x,z,2*s,2*s,1.82*s)
 }
 // Glowwood trunks carry vertical sap windows facing the altar path.
 const willow=[0x1b713e,0x419a43,0x7fba44,0xb8d546],birch=[0x196557,0x239674,0x40c982,0xb2e869];
 const pine=[0x11423f,0x125b50,0x247c62,0x45b585],night=[0x103f4b,0x146156,0x13766b,0x36a782];
 function ancient(x,z,p){
  const g=group(),isWhite=p===birch,isPine=p===pine,isWillow=p===willow;
  const dark=isWhite?0x9d9a89:isPine?0x824139:cedar,mid=isWhite?0xf5e8c7:isPine?0xbb5531:wood;
  column(g,dark,0,3.631,0,1.492,7.15,10,.725);
  for(let k=0;k<9;k++){
   const a=k*tau/9,s=sin(a),c=cos(a);
   column(g,k%4===2&&!isWhite?bark:mid,s*.984,3.625,c*.984,.555,7.18,6,.584);
   bar(g,mid,s*.65,3.81,c*.65,s*1.962,.368,c*1.373,.517,.472);
   bar(g,k%2===0?dark:mid,s*1.783,.516,c*1.28,s*2.56,.124,c*1.47,.336,.306);
   if(isWhite)for(let j=0;j<5;j++){
    const y=j*1.219+.7+(k*3%7)*.069,d=1.55-y*.035;
    box(g,slate,s*d,y,c*d,.541,.114,.176).rotation.y=a
   }
  }
  gem(g,ink,0,2.692,1.461,.753,1.37,.38);
  gem(g,sea,0,2.694,1.587,.564,1.169,.382);
  gem(g,mint,0,2.67,1.777,.4,.91,.261);
  gem(g,sun,0,2.695,1.941,.16,.577,.145);
  if(isPine){
   for(let i=0;i<5;i++){
    const r=3.45-.471*i,y=4.496+1.164*i;
    column(g,p[1+i%2],0,y+.876,0,r,3.465,11,.136);
    column(g,p[2],0,y-.721,0,r+.054,.307,11,.893);
    for(let j=0;j<11;j++){
     const a=j*tau/11+i*.572,m=group(g,0,y-.558,0);
     m.rotation.y=a;
     gem(m,j%2?p[0]:p[2],0,.354,r*.823,r*.249,1.132,.563).rotation.x=-.405;
     gem(m,p[3],0,-.51,r*.97,.23,.416,.211)
    }
   }
  }else{
   for(let j=0;j<7;j++){
    const a=tau*j/7,r=3.087,c=cos(a),s=sin(a),h=6.427+j%2*.96;
    bar(g,mid,c*.372,3.002,s*.372,c*r,h,s*r,.778,.792);
    bar(g,dark,c*1.55,4.587,s*1.55,c*3.991,h-.392,s*3.991,.374,.372);
    lump(g,p[0],c*r,h+.458,s*r,2.004,1.312,2.023);
    lump(g,p[1],c*r,h+1.058,s*r,2.022,1.423,1.952);
    lump(g,p[2],c*r,h+1.524,s*r,1.761,1.241,1.698);
    lump(g,p[3],c*r,h+2.251,s*r,1.083,.603,1.321);
    for(let i=0;i<(isWillow?5:2);i++){
     const ang=a+.196*(i-1),u=cos(ang)*(r+.476*i),v=sin(ang)*(r+.476*i);
     const len=(isWillow?3.28:1.495)+sin(i+j*2)*.591;
     if(v>2.5&&Math.abs(u)<1.35)continue;
     bar(g,p[1],u,h+.64,v,u,h-len,v,.078,.071);
     for(let n=1;n<5;n++){
      const leafY=h-len*n/4;
      gem(g,n===4?mint:p[n%2+1],u+.112*(n%2?1:-1),leafY,v,.138,.321,.127).rotation.z=n%2?.506:-.506
     }
    }
   }
   for(let i=0;i<3;i++)lump(g,p[i+1],0,8.35+.723*i,0,3.48-i*.519,1.884-i*.261,3.171-i*.384)
  }
  landmark(g,x,z-1,4.973,3.189,11.79)
 }
 ancient(32,57,willow);ancient(48,17,birch);ancient(68,53,pine);
 ancient(78,14,night);ancient(79,59,night);ancient(91,21,night);
 // Three tuning shrines. A fluted basin catches the sap when a puzzle is solved.
 const altarStates=[];
 function altar(x,z,n){
  const g=group(base,x,0,z),mid=[0xad6334,0xf5debc,0xcd5433][n],dark=[0x663339,0x7e7465,0x822d32][n];
  column(g,ink,0,.165,0,.938,.204,9,1,.724);
  column(g,stone,0,.309,0,.872,.151,9,.89,.68);
  column(g,sea,0,.398,.046,.647,.046,9,1,.491);
  for(let i=0;i<=n;i++)gem(g,sun,(i-n/2)*.203,.271,.674,.08,.103,.045);
  column(g,dark,0,1.27,-.254,.462,1.913,8,.625);
  column(g,mid,0,2.25,-.258,.358,.172,8,.846);
  for(let i=0;i<5;i++)leaf(g,i%2?lime:ivy,0,2.31,-.252,tau*i/5,.511);
  for(const u of both){
   bar(g,dark,.984*u,.107,0,.524*u,.637,0,.282);
   bar(g,mid,.553*u,.563,0,.48*u,1.468,0,.277);
   bar(g,mid,.451*u,1.366,0,.778*u,1.938,-.09,.243);
   column(g,honey,u*.789,1.927,-.09,.181,.107,8);
   if(n===0){
    for(let i=0;i<2;i++){
     const xx=u*(.84+i*.142),yy=.96+.451*i;
     bar(g,ivy,u*.795,2.051,-.058,xx,yy,-.058,.052);
     gem(g,lime,xx,yy,-.056,.089,.21,.086)
    }
   }else if(n===1){
    for(let i=0;i<3;i++)box(g,ink,.537*u,.754+i*.267,.145,.159,.078,.061)
   }else{
    for(let i=0;i<3;i++)column(g,i===2?moss:ivy,.811*u,2.104+i*.154,-.08,.331-.052*i,.386,6,0)
   }
   for(let j=0;j<3;j++)leaf(g,j===1?ivy:lime,u*.827,.227,.092,j*.989+(u<0?PI/2:0),.429);
   bar(g,mid,0,1.292,-.039,.713*u,1.792,-.058,.244)
  }
  column(g,ink,0,1.326,.034,.607,.222,8).rotation.x=PI/2;
  column(g,honey,0,1.326,.178,.54,.104,8).rotation.x=PI/2;
  column(g,soot,0,1.326,.229,.467,.132,8).rotation.x=PI/2;
  gem(g,bark,0,1.326,.311,.208,.347,.114);
  const awake=group(),sparks=group();
  column(awake,mint,0,.424,.046,.641,.039,9,1,.489);
  box(awake,mint,0,.64,.266,.132,.446,.07);
  gem(awake,0xffdd3d,0,1.326,.335,.238,.359,.158);
  gem(awake,ice,0,1.32,.465,.111,.194,.071);
  for(const u of both){
   bar(awake,mint,.481*u,.581,.164,.466*u,1.111,.164,.064);
   bar(awake,mint,.546*u,1.594,.163,.733*u,1.896,.04,.071);
   gem(awake,sun,u*.811,2.021,.046,.092,.149,.091)
  }
  for(let i=0;i<9;i++){
   const a=tau*i/9;
   gem(sparks,i%2?mint:sun,cos(a)*.932,.626+(i*5%9)*.222,sin(a)*.888,.051,.109,.053)
  }
  altarStates.push([attach(awake,x,0,z),attach(sparks,x,0,z)])
 }
 altar(32,59,0);altar(48,19,1);altar(68,55,2);
 // Behind Dewspring the five standing stones form a sheltered waterfall.
 const spring=group(),spray=group();
 column(spring,ink,0,.123,0,2.646,.189,16,1,1.342);
 column(spring,0x209197,0,.218,0,2.483,.059,16,1,1.248);
 column(spring,0x71eddb,0,.26,0,2.244,.044,16,1,1.062);
 for(let i=0;i<20;i++){
  const a=i*tau/20,x=cos(a)*2.467,z=sin(a)*1.188;
  lump(spring,[slate,stone,light][i%3],x,.268,z,.494,.336,.341);
  if(i%3!==0)lump(spring,i%2?ivy:moss,x,.486,z,.431,.168,.326);
  if(i%4===1)gem(spring,sun,x,.705,z,.092,.172,.092)
 }
 for(let j=-2;j<=2;j++){
  const h=3.74-Math.abs(j)*.829;
  column(spring,j%2?stone:slate,j*.962,h/2,-1.063,.619,h,7,.845);
  column(spring,moss,j*.962,h,-1.066,.58,.155,7);
  column(spring,lime,j*.962,h+.075,-1.067,.529,.071,7);
  if(Math.abs(j)===2)lantern(spring,j*.844,1.703,-.51)
 }
 for(let i=0;i<7;i++){
  const x=(i-3)*.19,y=3.24+.125*cos(i);
  bar(spring,i%2?0x34c8c5:mint,x,y,-.474,x,.272,-.224,.194,.172);
  lump(spring,ice,x,.373,-.121,.287,.14+.055*sin(i),.23);
  box(spray,ice,x,1.411+.547*sin(i*4),-.184,.061,.492+.223*cos(i*2.163),.047);
  gem(spray,ice,x*1.53,.639+.174*cos(i),.041,.054,.106,.058)
 }
 for(const u of both){
  for(let j=0;j<5;j++)leaf(spring,j%2?moss:ivy,u*2.284,.483,-.491,j*.97,.632);
  lump(spring,0x239e76,u*1.403,.306,.263,.39,.049,.296);
  for(let j=0;j<5;j++)leaf(spring,j%2?0xff8a99:0xffb7b5,u*1.403,.371,.262,tau*j/5,.284);
  gem(spring,sun,u*1.403,.425,.262,.106)
 }
 const springBase=landmark(spring,54,49.405,4.86,2.64,3.78);
 const drops=attach(spray,54,0,49.405,springBase);
 // A hovering golden seed becomes a low blossom, leaving the root-ride tile clear.
 const seeds=[];
 for(const [x,z] of [[7,56],[34,9],[23,52],[55,10],[53,66],[68,11],[65,64],[78,16],[79,61],[91,47]]){
  const i=seeds.length,seed=group(),flower=group(),petal=[0xffcb49,0xff777c,0xd1a7ff,0x69daff,cream][i%5];
  column(base,fern,x,.121,z,.443,.086,8);
  for(let j=0;j<5;j++){
   const a=tau*j/5;
   leaf(base,j%2?lime:ivy,x,.159,z,a,.449);
   const p=gem(flower,petal,.213*cos(a),.564,.213*sin(a),.16,.091,.201);p.rotation.y=PI/2-a
  }
  column(flower,ivy,0,.367,0,.057,.401,5);
  lump(flower,sun,0,.613,0,.166,.136,.166);
  gem(seed,0xff9b14,0,0,0,.303,.48,.303);
  for(const j of both){
   gem(seed,sun,j*.125,0,0,.227,.39,.175);gem(seed,honey,0,0,j*.128,.178,.382,.205);
   gem(seed,ice,0,.061,j*.284,.085,.174,.088);
   gem(seed,sun,.403*j,.243*j,0,.058,.167,.058);
   gem(seed,cream,.403*j,.243*j,0,.145,.054,.049)
  }
  seeds.push([attach(seed,x,.852,z),attach(flower,x,0,z)])
 }
 return function update(t,progress,cam,age){
  const p=progress.roads.fern;
  wheel.rotation.z=p.clear?t*.497:0;
  sprayAtWheel.visible=p.clear;
  sprayAtWheel.position.y=.097+.055*sin(6*t);
  sprayAtWheel.scale.x=1+.11*sin(6*t);
  drops.position.y=.207*sin(5.581*t);
  for(let i=0;i<seeds.length;i++){
   const [seed,flower]=seeds[i],found=p.found.includes(i);
   flower.visible=found;seed.visible=!found;
   if(!found){seed.position.y=.861+.107*sin(t*2.62+i);seed.rotation.y=t*1.943+i*.591}
  }
  for(let i=0;i<altarStates.length;i++){
   const [water,sparks]=altarStates[i];
   water.visible=sparks.visible=p.lit.includes(i);
   if(water.visible){sparks.rotation.y=t*.882;sparks.position.y=.147*cos(i+3.23*t)}
  }
 }
};
;

// fern-actors.js
// Fernway's guarded bridges and Briarhorn's thorn snare. The story owns the
// gate positions, the tracking sequence and every transition.
(function(T){
'use strict';
window.makeFernActors=function(base,{batch,dynamic}){
 const {sin,cos,PI,min,max}=Math,up=new T.Vector3(0,1,0),cube=new T.BoxGeometry(),
  stone=new T.IcosahedronGeometry(1,0),diamond=new T.OctahedronGeometry(1),
  light=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),
  colors=new Map(),cones=new Map(),both=[-1,1],group=()=>new T.Group();
 const plum=0x331735,bark=0x5b2538,twig=0x933635,wood=0x9b5137,oak=0x76382f,copper=0xdf713b,
  ink=0x142439,green=0x18593f,leaf=0x389553,lime=0xadce38,mint=0x67f5bc,
  scarlet=0xbe2340,hot=0xf44748,gold=0xffba3c,cream=0xffefb9,white=0xfff9dc;
 function pivot(g,x,y,z){
  const n=group();n.position.set(x,y,z);g.add(n);return n
 }
 function shape(g,geo,c,x,y,z,w,h=w,d=w){
  if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,colors.get(c));m.scale.set(w,h,d);m.position.set(x,y,z);g.add(m);return m
 }
 const box=(g,c,...p)=>shape(g,cube,c,...p),gem=(g,c,...p)=>shape(g,diamond,c,...p),dot=(g,c,...p)=>shape(g,stone,c,...p);
 function limb(g,c,a,b,r,k=1,n=6){
  const id=k+'_'+n;
  if(!cones.has(id))cones.set(id,new T.CylinderGeometry(k,1,1,n,1));
  const p=new T.Vector3(...a),v=new T.Vector3(...b).sub(p);
  p.addScaledVector(v,.5);
  const m=shape(g,cones.get(id),c,p.x,p.y,p.z,r,v.length(),r);
  m.quaternion.setFromUnitVectors(up,v.normalize());return m
 }
 function bake(s,parent,x=0,y=0,z=0,lit=false){
  const o=batch(s);if(lit)o.material=light;
  o.position.set(x,y,z);parent.add(o);return o
 }
 function blade(g,x,y,z,dx,dy,dz,w,c){
  const m=gem(g,c,x+dx*.5,y+dy*.5,z+dz*.5,w,Math.hypot(dx,dy,dz)*.55,w*.52);
  m.quaternion.setFromUnitVectors(up,new T.Vector3(dx,dy,dz).normalize());
  return m
 }
 function flare(g,x,y,z,r){
  gem(g,cream,x,y,z,r,.17*r,.21*r);
  gem(g,white,x,y,z,.16*r,r*1.31,.15*r);
  gem(g,cream,x,y,z,.2*r,.17*r,r)
 }
 // One pair of guard lanterns moves with the active rival. The broad cedar
 // rail and red tie match the lanterns on the two ends of each bridge.
 const stop=pivot(dynamic,0,.046,0),rail=group(),beacons=group();
 stop.name='fernGate';
 for(const s of both){
  const z=1.476*s;
  box(rail,oak,0,.646,z,.258,1.282,.258);
  for(const y of [.135,.71,1.09,1.283])box(rail,y===.71?scarlet:gold,0,y,z,.297,.08,.297);
  box(rail,green,0,1.349,z,.486,.097,.482);
  box(rail,green,0,1.768,z,.546,.081,.544);
  limb(rail,leaf,[0,1.809,z],[0,2.001,z],.351,.21,4).rotation.y=PI/4;
  dot(rail,gold,0,2.022,z,.082);
  for(const dx of both)for(const dz of both)box(rail,oak,.141*dx,1.56,z+.141*dz,.04,.35,.04);
  box(beacons,gold,0,1.566,z,.286,.337,.286);
  box(beacons,cream,0,1.566,z,.295,.168,.295);
  for(let j=0;j<3;j++)blade(rail,.016,.131,z,-.38+.35*j,.47+.2*(j%2),s*.31,.125,j===1?lime:leaf)
 }
 box(rail,oak,0,.858,0,.168,.309,2.83);
 box(rail,scarlet,0,.864,0,.181,.208,2.83);
 for(const s of both){
  for(let j=0;j<4;j++)box(rail,cream,0,.864,(.414+.224*j)*s,.188,.261,.083).rotation.x=.61;
  // The central badge is legible from either side.
  box(rail,gold,0,.846,0,.211,.593,.593).rotation.x=PI/4;
  box(rail,green,0,.846,0,.227,.474,.474).rotation.x=PI/4;
  box(rail,cream,.125*s,.852,0,.041,.078,.369);
  for(let i=0;i<3;i++)gem(rail,i===1?gold:hot,0,.566,(.58+.264*i)*s,.043,.188,.122)
 }
 bake(rail,stop);const lanterns=bake(beacons,stop,0,0,0,true);
 // The two pieces of the barcode lie against a frayed red harness. Their
 // uneven edges and opposite tilts are visible on both approaches.
 const tag=pivot(dynamic,67,.078,44),sack=group(),twinkle=group();
 tag.name='fernTag';tag.rotation.y=.31;
 dot(sack,oak,0,.103,0,.847,.23,.539);
 dot(sack,copper,0,.323,.094,.724,.336,.43);
 for(const s of both){
  const strip=[[-.69,.129,.12],[-.654,.471,.191],[-.526,.729,.117],[-.275,.918,0],[-.051,.96,0]];
  strip.forEach(p=>p[0]*=s);
  for(let j=1;j<strip.length;j++){
   limb(sack,scarlet,strip[j-1],strip[j],.081);dot(sack,hot,...strip[j],.079)
  }
  const paper=pivot(sack,.326*s,.496-.044*s,-.346);
  paper.rotation.set(.582,s*.121,.143*s);
  box(paper,ink,0,0,0,.505,.591,.068);
  box(paper,white,0,0,0,.474,.556,.082);
  for(let j=0;j<5;j++){
   box(paper,white,-s*(.235+.025*(j%2)),.215-.108*j,0,.054+.055*(j%2),.106,.077);
   box(paper,ink,-.17+.084*j,.038,0,j===1||j===3?.048:.024,.339,.092)
  }
  box(paper,hot,0,-.198,0,.401,.043,.092);
  blade(sack,.536*s,.092,-.192,.302*s,.143,-.135,.121,lime)
 }
 box(sack,gold,0,.96,0,.254,.19,.118);box(sack,plum,0,.96,0,.163,.105,.12);
 flare(twinkle,.399,.847,-.335,.134);flare(twinkle,-.21,1.16,.016,.108);
 bake(sack,tag);const glint=bake(twinkle,tag,0,0,0,true);
 const footprints=group();
 for(let j=0;j<8;j++){
  const f=j/7,side=j%2?1:-1,a=pivot(footprints,67+1.87*f+.141*side,.097,43.113-5.079*f);
  a.rotation.y=-.35-.149*side;
  dot(a,plum,0,0,.058,.142,.031,.129);
  dot(a,gold,0,.007,.059,.104,.037,.089);
  for(let n=-1;n<=1;n++)dot(a,gold,n*.117,.012,-.086-.074*(1-Math.abs(n)),.05,.028,.087)
 }
 const trail=bake(footprints,dynamic);
 // Each side grows out of a rail. Interlaced stems lean over one another
 // so that, when they recoil, the camera can see through the growing gap.
 const wall=pivot(dynamic,73,.069,35.264);wall.name='fernThorns';
 function thorn(g,p,s,q){
  const [x,y,z]=p,elbow=[x+s*.304,y+.066,z+q*.067],tip=[x+s*.459,y+.36,z+q*.156];
  limb(g,scarlet,p,elbow,.147,.7);dot(g,hot,...elbow,.1);
  limb(g,hot,elbow,tip,.096,0);limb(g,cream,[x+s*.419,y+.282,z+q*.133],tip,.034,0)
 }
 const banks=both.map((s,k)=>{
  const root=pivot(wall,0,0,1.69*s),vine=group(),buds=group();
  const a=(i,j)=>{
   const p=i/8,angle=j*PI*.75+i*1.057+k*PI;
   return [.261*sin(angle),.127+(.69+j*.749)*Math.sin(p*1.839)+.204*cos(angle),-s*p*(1.922+.192*sin(2*j+k))]
  };
  for(let j=0;j<4;j++){
   const c=[bark,wood,twig,bark][j];
   for(let i=1;i<=8;i++){
    const p=a(i-1,j),v=a(i,j),r=.197-.0092*i;
    limb(vine,c,p,v,r,.94,7);dot(vine,c,...v,r*1.04);
    const d=v[0]>.01?1:-1;
    if(i>1&&i<8&&(j+i)%3===0)thorn(vine,v,d,s);
    if(i===4||i===7||i===8){
     blade(vine,...v,d*.33,.419,-s*.33,.173,(i+j)%2?leaf:lime);
     blade(vine,...v,d*.43,.069,s*.29,.148,green)
    }
    if(i===6&&(j===1||j===3)){
     const x=v[0]+d*.13;
     dot(vine,scarlet,x,v[1],v[2],.255,.236,.222);
     dot(buds,hot,x+d*.133,v[1]+.044,v[2],.137,.173,.145);
     flare(buds,x+d*.247,v[1]+.095,v[2],.077)
    }
   }
  }
  for(let i=0;i<2;i++){
   const pt=j=>[.282*cos(j*1.29+i*PI),.096+.343*j,-s*(.332+.089*sin(j*2.211))];
   for(let j=1;j<=8;j++){
    const u=pt(j-1),v=pt(j);limb(vine,copper,u,v,.104,.86);dot(vine,wood,...v,.103);
    if(j%3===0)thorn(vine,v,v[0]<0?-1:1,-s)
   }
  }
  // Small gold-orange pods dangling from the knot.
  for(let i=0;i<4;i++){
   const h=2.572+.087*i,z=-s*(.343+.263*i);
   limb(vine,i%2?green:leaf,[0,h-.233,z],[0,h+.18,z],.039);
   dot(vine,scarlet,0,h+.135,z,.159,.222,.159);
   dot(buds,gold,0,h+.251,z,.158,.116,.149);
   blade(vine,0,h+.203,z,.173,.243,s*.216,.102,lime)
  }
  bake(vine,root);
  return {root,glow:bake(buds,root,0,0,0,true),s}
 });
 // Seed sparks use six staggered waves instead of one draw call per mote.
 const bursts=Array.from({length:6},(_,i)=>{
  const pieces=group();
  for(let j=0;j<9;j++){
   const a=j*2.39996+i,r=.529+.479*sin(j*3.156+i*2);
   if(j%3===0)flare(pieces,cos(a)*r,.61*cos(i+j),sin(a)*r,.098);
   else gem(pieces,[gold,cream,mint,lime][j%4],cos(a)*r,.77*cos(i+j),sin(a)*r,.077,.163,.036).rotation.z=a
  }
  return bake(pieces,wall,0,0,0,true)
 });
 const smooth=p=>{p=min(1,max(0,p));return p*p*(3-2*p)};
 return function update(t,progress,age=-1,tangled=false){
  const gate=nextGate(3),trace=progress.roads.fern.trace;
  stop.visible=!tangled&&Number.isFinite(gate)&&!(age>=0&&age<1.98);
  if(stop.visible){
   stop.position.set(gate,.046,roadY(3,gate));
   lanterns.scale.x=1+.059*sin(t*3.48)
  }
  tag.visible=tangled;trail.visible=tangled&&trace===2;
  if(tangled){
   glint.position.y=.104*sin(t*3.14);glint.rotation.y=.158*sin(t*2.41);
   glint.scale.x=1+.121*sin(t*5)
  }
  wall.visible=tangled||age>=0&&age<2.84;
  if(!wall.visible)return;
  const dt=tangled?-1:age;
  for(const {root,glow,s} of banks){
   const f=smooth((dt-.305-.067*s)/1.52);
   root.visible=f<1;
   if(!root.visible)continue;
   root.scale.set(1-.56*f,(1-.88*f)*(1+.015*sin(t*3.421+s)),1-.993*f);
   root.rotation.x=s*.469*f;root.rotation.z=.014*sin(t*1.765+s)+s*.077*sin(f*PI*4);
   root.position.y=-.42*f*f;
   glow.scale.x=1+.115*sin(t*3.35+s)
  }
  bursts.forEach((o,i)=>{
   const p=(dt-.246-.247*i)/1.23;
   o.visible=p>0&&p<1;if(!o.visible)return;
   const a=sin(PI*p),s=i%2?1:-1;
   o.position.set(-1.181*p,1.37+1.612*a-p*.839,s*(.306*i+.8*p));
   o.rotation.set(s*.716*p,s*2.371*p,.551*sin(i+3*p));
   o.scale.setScalar(a*(1+.59*p))
  })
 }
};
})(window.THREE);
;

// fern-tracks.js
// Fernway's paw markers, chart station, trail heads and thorn snare.
window.makeFernTracks=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,PI}=Math, group=()=>new T.Group();
 const gem=new T.OctahedronGeometry(1),rock=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,12),cube=new T.BoxGeometry();
 const ink=0x12353c,glow=0x82ffcd,green=0x00735a,limeGreen=0x53bb60,leaf=0xb8e34b;
 const gold=0xffbc3e,cream=0xfff7b4,cedar=0x63352d,bark=0x9f5236,bronze=0xd98336;
 const mats=new Map(),wild=[];
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const dot=(g,c,...a)=>mesh(g,rock,c,...a),box=(g,c,...a)=>mesh(g,cube,c,...a);
 const bake=(g,x,y,z)=>{const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o};
 function span(g,c,v,w,r){
   const a=new T.Vector3(...v),b=new T.Vector3(...w),m=a.clone().lerp(b,.5);
   const o=mesh(g,cyl,c,m.x,m.y,m.z,r,a.distanceTo(b),r);
   o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
 }
 const paw=group();
 for(const [r,c,h] of [[.396,glow,.073],[.356,ink,.1]])mesh(paw,cyl,c,0,0,0,r,h,r).rotation.x=PI*.5;
 dot(paw,glow,0,-.092,.081,.181,.14,.076);
 for(let j=-1;j<=1;j++)dot(paw,glow,j*.171,.152-.055*Math.abs(j),.078,.064,.087,.059);
 for(const {x,y:z} of fernTracks){
   const bed=group();
   for(let i=0;i<14;i++){
     const u=sin(i*2.4),v=cos(i*2.4),h=.29+.079*(i%4);
     dot(bed,i%2?0x416146:0x30906e,x+u*.4,.098,z+v*.4,.185,.119,.199);
     const f=mesh(bed,gem,[green,limeGreen,leaf,glow][i%4],x+u*.307,.126+h*.36,z+v*.307,.071,h,.112);
     f.rotation.x=.63*v;f.rotation.z=-.63*u
   }
   wild.push({icon:bake(paw,x,1.12,z),bed:bake(bed,0,0,0)})
 }
 for(const east of [false,true]){
  const x=east?93:4,z=east?33:40,g=group(),paint=east?green:0xad472d;
  for(const s of [-1,1]){
   box(g,cedar,0,1.62,s*1.88,.41,3.14,.44);
   for(const y of [.32,2.46,2.95])box(g,y===2.46?bronze:ink,0,y,s*1.88,.57,.29,.54);
   span(g,bark,[0,2.17,s*1.9],[0,3.19,s*.86],.135);
   box(g,gold,0,.49,s*1.88,.62,.115,.588);
   box(g,ink,0,3.26,s*1.03,.91,.26,2.88).rotation.x=s*.25;
   box(g,paint,0,3.38,s*1.03,1.09,.15,2.93).rotation.x=s*.25;
   span(g,green,[0,2.17,s*2.37],[0,3.07,s*2.37],.048);
   for(const h of [2.16,2.8])box(g,ink,0,h,s*2.37,.418,.14,.41);
   mesh(g,gem,cream,0,2.49,s*2.37,.31,.41,.31);
   for(let k=0;k<10;k++)dot(g,k%2?limeGreen:leaf,.26*sin(k),3.58-k*.047,s*(.48+k*.18),.31,.23,.28)
  }
  box(g,cedar,0,3.076,0,.58,.281,4.54);
  for(const s of [-1,1]){
   box(g,ink,.4*s,3.37,0,.15,.86,.86).rotation.x=.785;
   box(g,gold,.49*s,3.37,0,.11,.719,.719).rotation.x=.785;
   mesh(g,gem,east?green:paint,.565*s,3.37,0,.124,.396,.253)
  }
  landmark(g,x,z,1.04,4.91,4.02)
 }
 const board=group();
 for(const s of [-1,1]){
  box(board,cedar,s*.55,.994,0,.163,1.97,.19);
  box(board,bronze,s*.55,.19,0,.25,.29,.25)
 }
 box(board,bark,0,1.283,0,1.6,1.12,.188);
 box(board,cream,0,1.314,.116,1.32,.873,.064);
 for(let i=0;i<5;i++)box(board,green,-.434+i*.193,1.435-.058*i,.173,.253,.071,.037).rotation.z=.527*(i%2?-1:1);
 for(const [h,c,w] of [[1.87,cedar,1.93],[2.01,green,1.73],[2.155,limeGreen,1.1]])box(board,c,0,h,0,w,.165,.654);
 const station=bake(board,world.post.x,0,world.post.y);
 const note=group();mesh(note,gem,gold,0,0,0,.121,.237,.117);
 const clue=bake(note,world.post.x,2.509,world.post.y);
 // Curl a shoot round the fork of each antler and release it with the wall.
 const brambles=[];
 for(const s of [-1,1]){
  const root=group(),hook=t=>[s*(.23+.177*cos(8.3*t)),.13+t*2.11,-.83-1.03*t+.21*sin(t*8)];
  let a=[s*1.15,.08,-.55];
  for(let j=0;j<=24;j++){
   const q=j/24,v=hook(q),e=j<15?Math.pow(1-q/.625,2):0;
   v[0]+=s*.8*e;v[1]+=.12*cos(q*14);v[2]-=.114*e;
   span(root,j%3?green:cedar,a,v,.065);
   if(j%3===0){
    mesh(root,gem,j%2?0xf47849:leaf,v[0]+.092*s,v[1]+.086,v[2],.062,.181,.069).rotation.z=-s*.68
   }
   a=v
  }
  const b=bake(root,69,0,37);b.rotation.y=2.11;brambles.push(b)
 }
 return (t,cam,progress,age)=>{
  const gate=nextGate(),p=progress.roads.fern;
  wild.forEach(({icon,bed},i)=>{
   icon.visible=bed.visible=fernTracks[i].x<gate;
   icon.position.y=1.14+.096*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  });
  clue.visible=!progress.roads.notes.includes(3);clue.position.y=2.51+.08*sin(2.3*t);
  station.rotation.y=.17;
  for(const b of brambles){
   b.visible=fern.tangled()&&p.trace===2||age>=0&&age<.76;
   b.scale.y=Math.max(.013,1-Math.max(0,age)*1.31)
  }
 }
};
;

// fern-pass.js
// The Ash Trail is a short walk from the warm ridge into Fernway.
window.makeAshTrail=function({batch,makeHero,partner,hollow=false}){
 const T=window.THREE,{PI,cos,sin}=Math;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(43,1,.14,95),land=new T.Group(),moving=new T.Group();
 const light=new T.DirectionalLight(0xfff4df,1.9);light.position.set(-6,11,5);
 scene.add(light,new T.HemisphereLight(0xfffee5,0xefdbc4,1.89),moving);
 const dusk=new T.Color(hollow?0xb2e6ca:0xffb377),dawn=new T.Color(hollow?0xfce9af:0xa7e6dc);
 scene.background=dusk.clone();scene.fog=new T.FogExp2(0xf5c078,.037);
 const block=new T.BoxGeometry(),cone=new T.CylinderGeometry(.084,1,1,7),chip=new T.IcosahedronGeometry(1,0);
 const mats=new Map();
 function put(geo,c,x,y,z,w,h,d){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);land.add(o);return o
 }
 const cube=(...a)=>put(block,...a),node=(...a)=>put(chip,...a),spire=(...a)=>put(cone,...a);
 let seed=hollow?91731:43213;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 cube(0x266e7b,0,-2.09,-3,80,.4,64);
 for(let i=-12;i<=12;i++){
  const x=i*1.58,forest=hollow||i>0,side=forest?0x347145:0xa44e32,shade=forest?0x194c49:0x653748;
  cube(shade,x,-1.37,0,1.64,2.27,4.8);cube(side,x,-.16,0,1.59,.24,5.36);
  cube(hollow?0xc89958:i<0?0xc97746:0xcfa365,x,-.041,0,1.59,.09,3.1+.4*cos(i));
  if(i%3===0){
   const z=-1.82;
   cube(0x343439,x,.604,z,.195,1.2,.195);
   cube(0x124b4a,x,1.17,z,.474,.171,.474);
   node(0x8cff9e,x,1.468,z,.222,.29,.222);
   cube(0x1b5852,x,1.784,z,.56,.12,.56);
   spire(0x167256,x,1.94,z,.44,.314,.44);
  }
  for(let j=0;j<15;j++){
   const s=j%2?1:-1,u=x+random()*1.52-.76,z=s*(1.45+random()*1.16);
   const r=.086+random()*.21;
   if(forest)spire(j%3?0x60ad56:0xbed748,u,.154,z,.14,.32+r,.098).rotation.z=(random()-.5)*.95;
   else node(j%3?0x633346:0x963a29,u,.027,z,r,r*.8,r*.8);
   if(j%3===1)node(i>0?0xffd762:0xe59454,u,.014,z*.48,r*.62,.021,r*.32)
  }
  const j=i*2.04;
  if(!forest&&i<0){
   const h=6+5*random();
   spire(i%2?0x803d51:0xa14d45,j,h*.5-3,-15+random()*4,4,h,5);
   node(0x783348,j*.96,-1,-7.1+random()*2,2.5,2.66,2.37)
  }else{
   const h=6+6*random(),z=-13+random()*7;
   spire(i%2?0x1b6360:0x338559,j,h*.5-3,z,3.46,h,4);
   node(0x236151,j,-1,-6,3.3,2.4,2.7);
   if(i%2){
    cube(0x724436,j,2,-5.1,.49,5,.48);
    for(let k=0;k<7;k++)node([0x298659,0x54a746,0x9dc843][k%3],j+sin(2.4*k)*1.46,3.7+.36*k,-5.7+cos(k),1.97,1.48,2.05)
   }
  }
 }
 // Green lanterns on the carved timber arch lead the Seeker out of the ash.
 for(const side of [-1,1]){
  cube(0x713930,0,1.8,2.12*side,.404,3.57,.388);
  for(let y of [.24,2.74,3.51])cube(0x164940,0,y,side*2.12,.509,.31,.51);
  cube(0xd89b40,0,.46,side*2.12,.562,.098,.528);
  cube(0x6f392a,0,3.2,1.54*side,.275,1.67,.255).rotation.x=side*.955;
  cube(0x087058,0,3.97,1.31*side,1.41,.292,3.22).rotation.x=.244*side;
  cube(0xffb232,.39*side,3.81,0,.227,.82,.82).rotation.x=.785;
  node(0x91ffbb,.593*side,3.81,0,.12,.464,.336)
 }
 cube(0x5a3428,0,3.52,0,.66,.39,5.14);
 if(hollow){
  // In the east woods the last watchtower gives way to vine arches and a stream.
  for(let i=-9;i<=9;i++){
   const x=i*1.47;
   cube(0x36afb5,x,-.39,-3.91,1.57,.17,2.64);
   node(0xa8edda,x,-.28,-3.21-random(),.59,.024,.063);
   for(const side of [-1,1]){
    const u=x+random()*.49,v=side*(1.72+random()*.73);
    spire(0x128172,u,.136,v,.234,.44,.129).rotation.z=side*.78;
    if(i%3!==0){
     cube(0xffefb6,u,.215,v,.07,.3,.076);
     node(i%2?0xe97559:0xffc455,u,.364,v,.246,.18,.239)
    }
   }
  }
  for(const x of [-4,0,4])for(let j=-7;j<=7;j++){
   const z=j*.37,y=4.23+.14*cos(j)+random()*.27;
   node(j%2?0x4c9e48:0x9ac746,x,y,z,.69,.51,.64);
   if(j%3===0&&j){
    const h=.72+random()*1.4;
    cube(0x298047,x,y-h*.52,z,.036,h,.035);
    node(0xffe47d,x,y-h,z,.114,.175,.11)
   }
  }
 }
 scene.add(batch(land));
 const shade=new T.MeshBasicMaterial({color:0x463638,transparent:true,opacity:.31}),disk=new T.CircleGeometry(.55,16);
 const shadows=[0,1,2].map(()=>{const obj=new T.Mesh(disk,shade);obj.rotation.x=-PI/2;moving.add(obj);return obj});
 let last,hero,buddy,companionKey;
 const guide=window.GenPartners.guide();guide.scale.multiplyScalar(.67);moving.add(guide);
 return (r,w,h,p,back,look,lead)=>{
  if(look!==last){
   if(hero)moving.remove(hero);
   hero=makeHero(look);hero.scale.multiplyScalar(.94);last=look;moving.add(hero)
  }
  const key=lead?.name+':'+!!lead?.radiant;
  if(key!==companionKey){
   if(buddy){moving.remove(buddy);buddy.traverse(o=>o.geometry?.dispose())}
   companionKey=key;buddy=lead?partner(lead.name,!!lead.radiant):null;
   if(buddy){buddy.scale.multiplyScalar(.73);moving.add(buddy)}
  }
  const sign=back?-1:1,f=back?1-p:p,t=p*2.9,x=(f-.5)*12.91;
  scene.background.copy(dusk).lerp(dawn,f);scene.fog.color.copy(scene.background);
  moving.position.x=x;
  guide.visible=!tideResting();
  for(const [i,o] of [hero,buddy,guide].entries()){
   const shadow=shadows[i];shadow.visible=!!o&&o.visible;if(!shadow.visible)continue;
   const dx=[.31,-.914,-1.53][i]*sign,z=[.09,-.61,.69][i];
   o.position.set(dx,.047,z);o.rotation.y=-sign*PI*.5;o.userData.animate?.(t,1,t*(14.3+i)+i);
   shadow.position.set(dx,.027,z);shadow.scale.set(i?.94:.79,i?.55:.47,1)
  }
  const yaw=sign*(p-.39)*1.46,narrow=w<h,L=narrow?8.81:6.3;
  cam.position.set(x+L*sin(yaw),2.53+.551*cos(PI*p),L*cos(yaw));
  cam.lookAt(x-.24*sign,1.18,0);cam.aspect=w/h;cam.updateProjectionMatrix();
  r.render(scene,cam)
 }
};
;

// hollow-land3.js
// Verdant Hollow • the trails and collision mask come from the playable chart.
window.makeHollow3=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,PI,abs,min,max,floor,round}=Math,tau=PI*2,both=[-1,1];
 const {W,H,water,crossings,blocked,route,trail}=world;
 const night=0x123336,slate=0x39535d,rock=0x65887e,sage=0xa6c294,ivory=0xfff7bb;
 const bark=0x4e2730,rust=0x9d4d33,wood=0xbd693a,oak=0xe2994f,gold=0xffbc45,sun=0xffed89;
 const teal=0x136659,fern=0x34a15d,lime=0xb5e655,aqua=0x62ffdf,foam=0xc6fff1,pink=0xff8896;
 const wet=-.48;
 let seed=8641;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296),pick=a=>a[floor(rnd()*a.length)];
 const group=()=>new T.Group(),cube=new T.BoxGeometry(),ico=new T.IcosahedronGeometry(1,0),cyls=new Map(),mats=new Map();
 const up=new T.Vector3(0,1,0);
 function put(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const mesh=new T.Mesh(geo,mats.get(c));g.add(mesh);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);return mesh
 }
 const box=(g,c,...a)=>put(g,cube,c,...a),gem=(g,c,...a)=>put(g,ico,c,...a);
 function tube(g,c,x,y,z,r,h,top=1,n=8,d=r){
  const id=top+':'+n;
  if(!cyls.has(id))cyls.set(id,new T.CylinderGeometry(top,1,1,n));
  return put(g,cyls.get(id),c,x,y,z,r,h,d)
 }
 function beam(g,c,x,y,z,a,b,d,w,h=w){
  const v=new T.Vector3(a-x,b-y,d-z),m=box(g,c,(x+a)/2,(y+b)/2,(z+d)/2,w,v.length(),h);
  m.quaternion.setFromUnitVectors(up,v.normalize());return m
 }
 function medallion(g,c,x,y,z,r,h=.09){tube(g,c,x,y,z,r,h,1,16).rotation.x=PI/2}
 function moving(g,x=0,y=0,z=0){
  const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o
 }
 function crystal(g,c,x,y,z,r){
  tube(g,c,x,y+r*.98,z,r,r*2,0,5);
  tube(g,c,x,y-r*.8,z,r,r*1.65,0,5).rotation.x=PI
 }
 function lantern(g,x,z,y=0,h=1){
  box(g,bark,x,y+h*.5,z,.14,h,.14);
  box(g,oak,x,y+h-.08,z,.23,.1,.23);
  box(g,sun,x,y+h+.12,z,.27,.31,.27);
  tube(g,rust,x,y+h+.355,z,.29,.18,.28,4).rotation.y=PI*.25
 }
 function vine(g,x,y,z,h){
  beam(g,teal,x,y,z,x+.066,y-h,z,.05);
  for(let i=0;i<h;i+=.29)gem(g,i+.29>h?gold:0x74bd48,x+.05+sin(i*9+.9)*.106,y-i,z+.012,.134,.22,.076).rotation.z=sin(i*9+.9)
 }
 // Contiguous low-poly terrain patches keep the depth-buffered fallback inexpensive.
 const colors=new Map(),sheet=()=>({v:[],c:[]}),shimmer=sheet(),motes=sheet(),mist=sheet();
 function tri(g,c,p,q,r){
  if(!colors.has(c))colors.set(c,new T.Color(c).toArray());
  const rgb=colors.get(c);g.v.push(...p,...q,...r);g.c.push(...rgb,...rgb,...rgb)
 }
 function quad(g,c,a,b,d,e){tri(g,c,a,b,d);tri(g,c,a,d,e)}
 function slab(g,c,x,y,z,w,d){
  const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2;
  quad(g,c,[a,y,u],[a,y,v],[b,y,v],[b,y,u])
 }
 function disc(g,c,x,y,z,w,d,n=6){
  const p=i=>[x+sin(i*tau/n)*w,y,z+cos(i*tau/n)*d];
  for(let j=1;j<n-1;j++)tri(g,c,p(0),p(j),p(j+1))
 }
 function bush(g,c,x,y,z,w,h,d=w,n=6){
  const p=(i,k)=>[x+w*(k?.67:1)*sin(i*tau/n),y+k*h*.62,z+d*(k?.68:1)*cos(i*tau/n)];
  for(let i=0;i<n;i++){
   quad(g,c,p(i,0),p(i+1,0),p(i+1,1),p(i,1));tri(g,c,p(i,1),p(i+1,1),[x+w*.1,y+h,z+d*.12])
  }
 }
 function mesh(s,lit=false){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(s.v,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(s.c,3));
  if(!lit)geo.computeVertexNormals();
  const M=lit?T.MeshBasicMaterial:T.MeshLambertMaterial;
  return new T.Mesh(geo,new M({vertexColors:true,side:T.DoubleSide}))
 }
 const reserved=[
  [7,13,13,18],[9,7,13,9],[39,11,41,13],[31,27,33,29],[23,35,27,36],
  [24,49,28,54],[29,39,34,44],[45,47,51,50],[50,23,54,26],[51,27,53,29],
  [57,25,60,26],[57,31,59,32],[48,43,52,43],[72,7,76,12],[69,46,73,52],
  [68,33,74,33],[75,29,77,29],[17,3,33,6],[60,4,68,9],[48,31,50,32]
 ];
 const lock=(x,z)=>reserved.some(([a,b,c,d])=>x>=a&&x<=c&&z>=b&&z<=d);
 const key=(x,z)=>x+','+z,rootSpan=(x,z)=>abs(x-25)<=1&&z>=10&&z<=18;
 const river=(x,z)=>water.has(key(x,z))||rootSpan(x,z)||z<40&&(
  ((x-25)/10.45)**2+((z-10.35)/7.75)**2<1&&!(z>=7&&z<=9&&abs(x-25)<=min(3,11-z))||
  (z>=14&&abs(x-(19.5+.67*sin(z*.53)))<=1.98)
 );
 const spans=[[19.5,22,6],[19.5,31,6],...crossings.map(([x,z])=>[x,z,7])];
 const span=(x,z)=>spans.some(([a,b,w])=>abs(x-a)<w/2&&abs(z-b)<=1);
 const free=(x,z)=>x>=0&&z>=0&&x<W&&z<H&&!blocked.has(key(x,z));
 const road=(x,z)=>free(x,z)&&((x<52&&z<40&&trail.has(x+z*52))||route[x+z*W]<1.23);
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]],sparks=[];
 function flower(g,x,z,c){
  for(let j=0;j<3;j++){
   const a=x+rnd()*.52-.26,b=z+rnd()*.48-.24,h=.155+rnd()*.22;
   tri(g,teal,[a-.061,.035,b],[a+.042,.035,b],[a,h,b+.02]);
   disc(g,c,a,h,b,.127,.139,5);
   tri(g,gold,[a-.06,h+.006,b],[a+.06,h+.006,b],[a,h+.074,b-.03])
  }
 }
 function rush(g,x,z,h){
  for(let i=-2;i<3;i++){
   const a=x+i*.18,b=z+i*.057;
   tri(g,i%2?0x80bc47:lime,[x-.1,.03,z-.047],[x+.099,.03,z+.011],[a,h-abs(i)*.1,b])
  }
 }
 const meadows=[[0x6ab653,0x79bb4f,0x81bf52,0x98cd56],[0x409a63,0x4aa766,0x5cb56b,0x72bf70]];
 const scrub=[[0x136650,0x21834d,0x409c44,0x63b343],[0x155954,0x156e60,0x268561,0x369364]];
 for(let j=-6;j<H+6;j+=6)for(let i=-6;i<W+6;i+=6){
  const g=sheet();
  for(let z=j;z<j+6;z++)for(let x=i;x<i+6;x++){
   const walk=free(x,z),edge=dirs.some(([u,v])=>free(x+u,z+v)!==walk),lily=+(x<20&&z>=40);
   if(river(x,z)||span(x,z)){
    const shore=dirs.some(([u,v])=>!river(x+u,z+v));
    const hue=shore?0x27b6a9:pick([0x158993,0x168d90,0x179295,0x199795]);
    slab(g,hue,x,wet,z,1.004,1.004);
    if(span(x,z))continue;
    slab(shimmer,pick([0x68edce,0x48d2bb,0x65e2df]),x+rnd()*.58-.29,wet+.022,z+rnd()*.65-.32,.19+rnd()*.47,.04+rnd()*.04);
    if(!rootSpan(x,z)&&rnd()<(lily?.54:.126)){
     disc(g,teal,x,wet+.042,z,.4,.37,8);disc(g,0x89cd58,x,wet+.066,z,.38,.32,8);
     if(rnd()<.38){
      bush(g,pink,x,wet+.058,z,.19,.2,.212,5);disc(g,sun,x,wet+.24,z,.08,.09,5)
     }
    }
    continue
   }
   const path=road(x,z),canopy=sin(x*.9+z*.57)+cos(x*.25-z*.77)+rnd()*.75;
   const tint=path?(canopy<-.74?0xdcb364:canopy>1.45?0xf5cc76:0xecc170):
    walk?(edge?0x46994e:meadows[lily][min(3,max(0,floor(canopy+1.45)))]):0x185644;
   slab(g,tint,x,.04,z,1.001,1.001);
   // Dapple under the crowns, with pooled light in the clearings.
   if(path&&canopy<.03){
    const u=x+.36*sin(x*12+z),v=z+.21*cos(z*9+x);
    disc(g,0xdfb468,u,.043,v,.49,.35,7);
    disc(g,0xe5ba6b,u-.28,.044,v+.26,.27,.18,6)
   }
   if(path&&canopy>1.43)disc(g,0xf8d27b,x-.18,.044,z+.14,.5,.36,7);
   for(const [u,v] of dirs){
    const a=x+.5*u,b=z+.5*v;
    if(river(x+u,z+v)||span(x+u,z+v)){
     const cut=(h,d)=>[a+d*v,h,b-d*u];
     quad(g,slate,cut(-.62,-.5),cut(-.62,.5),cut(.04,.5),cut(.04,-.5));
     slab(g,0x95f7cc,a+u*.07,wet+.035,b+v*.07,u?.13:1,v?.13:1)
    }else if(path&&!road(x+u,z+v)){
     disc(g,0xbaca62,a,.047,b,.22+rnd()*.21,.22+rnd()*.18,6);
     disc(g,0x9ac958,a+v*.28,.048,b+u*.28,.207,.196,5)
    }
   }
   if(walk){
    for(let k=0;k<2;k++)disc(g,path?pick([0xfbd88a,0xd6aa61]):pick([0x64a449,0xa4d959]),x+rnd()-.5,.05,z+rnd()-.5,.085+rnd()*.12,.064,4);
    if(!path&&!(z<10&&abs(x-25)<=3)){
     if(rnd()<.14)flower(g,x,z,pick([pink,sun,ivory,0xf9abce]));
     else if(edge&&rnd()<.59)rush(g,x,z,.45+rnd()*.27)
    }
    if(rnd()<.23)sparks.push([x,z,rnd()]);
   }else if(!lock(x,z)){
    if(edge||x%2===0&&z%2===0){
     const r=edge?.63:1.54,h=edge?.4+rnd()*.44:.45+rnd()*.94;
     bush(g,edge?pick(scrub[lily]):pick([0x124a47,0x16564b,0x145b47]),x,.025,z,r,h,r,5);
     if(edge){
      bush(g,pick(scrub[lily]),x+.23,h*.37,z+.1,.33,h*.64,.33,4);
      if(rnd()<.24){
       const c=pick([ivory,pink,sun]);
       for(let k=0;k<3;k++)disc(g,c,x+rnd()*.42-.21,h+.026,z+rnd()*.32-.16,.083,.104,5)
      }
     }
    }
   }
  }
  base.add(mesh(g))
 }
 const gleam=mesh(shimmer,true);dynamic.add(gleam);
 // The great trees are separate occluders. Low ferns stay in place when a
 // giant between the player and the camera is hidden.
 function tree(x,z,h,r,large){
  const a=sheet(),hue=z>56&&x>29&&x<57?[0xad405b,0xf9647b,0xff9c89]:
   z>38&&x<20?[0x10584f,0x227e70,0x51b486]:
   rnd()<.36?[0x276443,0x6a9c36,0x9fc943]:[0x105141,0x22814c,0x6bb841];
  const p=(i,k)=>[r*(k?.62:1.06)*sin(i*tau/8),k*h*.92,r*(k?.62:1.06)*cos(i*tau/8)];
  const b=(i,k)=>[r*1.83*sin(i*tau/8),.043,r*1.83*cos(i*tau/8)];
  for(let i=0;i<8;i++){
   quad(a,i%2?0x6d3d34:0x814936,p(i,0),p(i+1,0),p(i+1,1),p(i,1));
   if(large){
    tri(a,0x854637,b(i),p(i+.71,0),[p(i,0)[0]*.71,h*.28,p(i,0)[2]*.71]);
    tri(a,bark,p(i-.71,0),b(i),[p(i,0)[0]*.71,h*.28,p(i,0)[2]*.71])
   }
  }
  function crown(u,y,v,w,c){
   bush(a,c,u,y,v,w,w*.91,w,7);
   for(let i=0;i<7;i++)tri(a,hue[0],[u,y-w*.46,v],[u+sin(i*tau/7)*w,y,v+cos(i*tau/7)*w],[u+sin((i+1)*tau/7)*w,y,v+cos((i+1)*tau/7)*w])
  }
  for(const s of both){
   const y=(.57+s*.065)*h;
   const tip=s*r*1.87;
   quad(a,bark,[0,y-r*1.63,0],[tip,y,0],[tip,y+r*.36,0],[0,y-r*.81,0]);
   crown(tip,y+.17,0,r*1.38,hue[1]);
   if(large){
    for(let i=0;i<3;i++){
     const u=tip+i*.35-.35,v=.73*r,l=.67+rnd()*1.67;
     quad(a,0x469540,[u,y-l,v],[u+.091,y-l,v],[u+.126,y+.25,v],[u-.08,y+.25,v]);
     for(let j=0;j<l;j+=.31)tri(a,j===0?gold:lime,[u,y-j,v],[u+sin(j*8+1)*.24,y-j-.08,v],[u,y-j-.22,v])
    }
   }
  }
  crown(0,h*.77,0,r*2.21,hue[1]);crown(.28,h*.89,r*.35,r*1.72,hue[2]);
  landmark(mesh(a),x,z,5.7*r,4.2*r,h+r*1.6)
 }
 const giants=[];
 function clear(x,z,r){
  for(let j=z-r;j<=z+r;j++)for(let i=x-r;i<=x+r;i++)if(free(i,j)||river(i,j)||lock(i,j))return false;
  return true
 }
 for(const [x,z] of [[1,15],[3,9],[12,5],[39,9],[49,15],[48,25],[1,28],[14,17],[31,17],[3,34],
 [28,39],[8,38],[51,6],[60,5],[69,9],[79,11],[80,32],[49,31],[60,40],[79,46],
 [2,39],[15,43],[25,43],[40,37],[1,57],[14,63],[37,61],[54,60],[45,59],[78,62],[28,26],[21,3],[27,2]]){
  if(!clear(x,z,1))continue;
  tree(x,z,6.9+rnd()*3.18,1.04+rnd()*.53,true);giants.push([x,z])
 }
 for(let j=-8;j<H+9;j+=4)for(let i=-8;i<W+9;i+=4){
  const x=i+floor(3*rnd()),z=j+floor(3*rnd());
  if((x< -2||x>W+1||z< -2||z>H+1)&&rnd()<.517)continue;
  if(!clear(x,z,1)||giants.some(([a,b])=>(x-a)**2+(z-b)**2<10))continue;
  const far=clear(x,z,3);tree(x,z,far?7+rnd()*7:2.5+rnd()*2.41,far?1.55+rnd()*.5:.6+rnd()*.27,false)
 }
 // Planks, pegged rails and lamps above the six crossings.
 for(const [x,z,w] of spans){
  const g=group();
  box(g,bark,x,-.153,z,w,.31,3);
  for(let k=0;k<w*2;k++)box(g,pick([wood,oak,0xcb8046]),x-w*.5+.25+k*.5,-.016,z,.479,.154,2.99);
  for(const s of both){
   const v=z+s*1.485;
   for(let i=0;i<=3;i++){
    const a=x-w/2+i*w/3;
    box(g,bark,a,.123,v,.17,1.213,.193);
    box(g,oak,a,.73,v,.2,.114,.21);
    if(i===0||i===3)lantern(g,a,v,.68,.22);
    if(i){
     beam(g,oak,a,.63,v,a-w/6,.45,v,.069);
     beam(g,oak,a-w/6,.45,v,a-w/3,.63,v,.069)
    }
   }
  }
  base.add(g)
 }
 for(const x of [4,12])for(let i=0;i<18;i++){
  const z=46+i*.49,u=x+(x===12?max(0,i-6):max(0,6-i))*.074;
  box(base,i%3?wood:oak,u,.051,z,1.95,.024,.46)
 }
 // The brass leaf set into Terra's clearing.
 for(const [x,z,r] of [[25,28,1.66],[25,19,1.32]]){
  for(const [i,c] of [slate,gold,ivory,teal].entries())tube(base,c,x,.046+.004*i,z,r*(1-.075*i),.012,1,18);
  for(let i=-1;i<=1;i++)gem(base,i?lime:sun,x+i*r*.35,.065,z+.02,r*.147,.011,r*(i?.38:.55)).rotation.y=i*.52
 }
 // Fernway threshold at the south end of the trail.
 {
  const g=group();
  for(const s of both){
   box(g,bark,1.88*s,1.73,0,.34,3.48,.4);
   box(g,rock,1.88*s,.4,0,.62,.83,.71);
   beam(g,rust,s*1.89,2.12,0,s*.86,3.28,0,.23);
   lantern(g,1.45*s,0,1.92,.26);
   box(g,oak,1.88*s,2.83,0,.51,.114,.56);
   vine(g,2.09*s,3.52,-.21,1.94);
   beam(g,rust,s*2.54,3.35,0,0,3.95,0,.28,.78);
   for(let i=0;i<4;i++)gem(g,i%2?0x728d31:0xbb7130,s*(i*.54+.32),4.12-i*.14,0,.69,.4,.63)
  }
  box(g,bark,0,3.11,0,4.86,.29,.49);crystal(g,sun,0,3.41,-.31,.3);
  landmark(g,25,35.68,4.67,.7,4.46)
 }
 // Highbough's stair curls out of the living trunk into a double tiered lodge.
 function panes(g,x,y,z){
  box(g,bark,x,y,z,.92,1.23,.22);box(g,gold,x,y,z+.112,.74,1.03,.075);
  box(g,sun,x-.16,y+.13,z+.154,.29,.73,.04);
  box(g,rust,x,y,z+.182,.068,1.05,.07);box(g,rust,x,y,z+.18,.74,.07,.07)
 }
 {
  const g=group();
  tube(g,0x643333,0,3.87,-.41,2.21,8,.67,10);
  for(let i=-3;i<=3;i++)box(g,i%2?rust:wood,i*.594,3.51,1,.603,2.74,1.03);
  for(let j=0;j<9;j++){
   const z=2.93-.155*j;
   box(g,bark,0,.107+j*.226,z,1.84,.264,.41);
   box(g,oak,0,.234+j*.226,z+.051,1.89,.083,.367)
  }
  for(const s of both){
   beam(g,wood,s*.98,.44,3.05,s*.98,2.43,1.7,.154);
   beam(g,rust,s*1.26,2.63,.41,s*2.32,.13,1.27,.56);
   box(g,rust,s*1.44,1.39,1.77,.205,2.74,.19);
   panes(g,s*1.31,3.46,1.57);lantern(g,s*1.44,1.77,2.67,.23);
   lantern(g,s*1.2,2.75,0,.73);vine(g,s*2.07,4.5,1.91,1.72);
   gem(g,0x1f844d,s*2.03,1.24,1.1,.89,.65,.87);
   gem(g,0x329453,s*2.1,5.87,-.46,2.11,1.18,1.69)
  }
  box(g,bark,0,2.06,1.46,5,.29,1.54);box(g,oak,0,2.21,1.47,5.08,.1,1.58);
  box(g,night,0,3.16,1.54,1.47,2.04,.145);medallion(g,night,0,4.1,1.55,.73,.14);
  for(let j=0;j<4;j++)tube(g,[0x114957,0x117678,0x219c83,0x56c698][j],0,4.82+j*.3,.06,3.06-j*.43,.53,.75,8);
  crystal(g,sun,0,5.19,2.62,.344);gem(g,0x378d40,0,7.51,-.38,3.65,1.91,2.98);
  landmark(g,10,15.42,5.3,5.48,8.83)
 }
 // Each carved glyph lights a floating gem and its matching lamp on the seal.
 const glyphs=[];
 for(const [i,[id,x,z,hue]] of [['dew',11,10,aqua],['fern',32,30,lime],['sun',40,14,gold]].entries()){
  const g=group(),h=1.4;
  box(g,slate,0,1.24,0,1.91,2.46,1.22);box(g,rock,0,1.25,.04,1.76,2.22,1.35);
  for(const y of [.23,2.51]){
   box(g,rock,0,y,0,2.27,.38,1.74);box(g,sage,0,y+.163,0,2.32,.112,1.77)
  }
  medallion(g,sage,0,h,.741,.85);medallion(g,night,0,h,.816,.747);
  if(id==='dew'){
   tube(g,aqua,0,h+.157,.902,.362,.782,0);gem(g,aqua,0,h-.142,.91,.362,.361,.284);
   gem(g,foam,-.132,h-.081,1.148,.078,.105,.062)
  }else if(id==='sun'){
   medallion(g,gold,0,h,.93,.36);medallion(g,sun,0,h,.99,.272);
   for(let j=0;j<8;j++)box(g,sun,.536*sin(j*PI/4),h+.536*cos(j*PI/4),.93,.091,.226,.119).rotation.z=-j*PI/4
  }else{
   beam(g,lime,-.4,h-.41,.94,.38,h+.41,.94,.066);
   for(let j=-1;j<=1;j++)for(const s of both)gem(g,s>0?fern:lime,.204*j+.146*s,h+.204*j-.146*s,.934,s>0?.173:.097,s>0?.093:.185,.067)
  }
  vine(g,.956,2.71,.89,1.24);gem(g,fern,-.73,2.72,.22,.51,.21,.5);
  gem(g,lime,-.95,.31,.69,.33,.28,.28);
  tube(g,ivory,1,.34,.96,.062,.53);gem(g,0xff6243,1,.64,.95,.245,.154,.224);
  const body=landmark(g,x,z-1.5,2.35,1.85,3.15);
  const light=group(),lamp=group();
  crystal(light,hue,0,0,0,.235);crystal(lamp,hue,0,0,0,.144);
  glyphs.push({id,body,crown:moving(light,x,3.24,z-1.5),lamp:moving(lamp,24.25+i*.75,.22,19.74)})
 }
 // An ancient gate cut into the island. The stone arch encloses a dark
 // portal while floating seeds sweep upwards through its centre.
 {
  const g=group();
  box(g,slate,0,1.46,0,5.7,3.33,2.62);
  medallion(g,slate,0,2.84,0,2.92,2.57);
  box(g,0x0e2033,0,1.48,1.362,3.41,3.05,.19);
  medallion(g,0x0e2033,0,2.97,1.36,1.71,.21);
  for(let i=-5;i<=5;i++){
   const a=i*PI/10;
   box(g,i%2?sage:rock,2.14*sin(a),3+2.14*cos(a),1.39,.63,.856,.68).rotation.z=-a;
   gem(g,pick([teal,fern,0x89bb39]),2.75*sin(a),3.12+2.64*cos(a),1.03,.779,.616,.921)
  }
  for(const s of both){
   for(let j=0;j<5;j++)box(g,j%2?rock:slate,s*2.38,j*.682+.21,1.21,1.278,.649,1.44);
   for(const y of [.29,3.64])box(g,sage,s*2.38,y,1.22,1.68,.442,1.56);
   crystal(g,aqua,s*2.38,2,1.99,.346);vine(g,2.84*s,4.03,2.06,2.03)
  }
  crystal(g,sun,0,5,1.87,.503);
  landmark(g,25,4.79,6.4,3.19,6.21);
  for(let j=0;j<3;j++){
   const width=7-j;
   box(base,j%2?sage:rock,25,-.35,7+j,width,.81,1.01);
   for(let k=-2;k<=2;k++)box(base,k%2?0x96b498:0x84a58c,25+k*width/5,.061,7+j,width/5-.041,.017,.94)
  }
 }
 const seal=group(),halo=group();
 for(const s of both)lantern(base,25+s*1.48,18.94,0,1.34);
 crystal(seal,sun,0,0,0,.328);const lockstone=moving(seal,25,.91,18.61);
 crystal(halo,aqua,0,0,0,.166);const awakened=moving(halo,25,.116,19);
 // Nine separately animated lengths share the same root profile at their
 // ends. The growth starts at the player's feet and finishes at the gate.
 const roots=[];
 for(let j=0;j<9;j++){
  const g=group();box(g,bark,0,-.181,-.5,2.89,.416,1.028);
  for(let i=-2;i<=2;i++){
   const p=(t)=>i*.56+.197*sin(t*1.63+i*1.84);
   for(let k=0;k<2;k++){
    const a=j+k*.5,u=p(a),v=p(a+.5),h=.014*cos(j+i*2),angle=Math.atan2(u-v,.52),length=Math.hypot(v-u,.52);
    box(g,(i+4)%2?wood:rust,(u+v)/2,h-.108,-k*.5-.25,.419,.309,length).rotation.y=angle;
    box(g,oak,(u+v)/2,h+.052,-k*.5-.25,.097,.034,length).rotation.y=angle
   }
  }
  for(const s of both){
   gem(g,teal,s*1.42,.103,-.5,.39,.264,.64);
   gem(g,j%2?0x74bf43:fern,s*1.465,.225,-.53,.37,.231,.56);
   if(j%3===0)crystal(g,sun,s*1.452,.569,-.48,.14)
  }
  roots.push(moving(g,25,0,18.5-j))
 }
 // Waterfalls feeding the hidden lake, Lotus spring and eastern nursery.
 const drops=[];
 function falls(x,z,w,h,pond=false){
  const g=group(),streams=[];
  for(let i=-3;i<=3;i++){
   const a=i*w*.54,v=h+(abs(i)>1?rnd()*.91:rnd()*.16);
   tube(g,pick([slate,rock,0x40626a]),a,v*.5-.34,-.44,w*.55,v+.49,.86,6);
   gem(g,pick([fern,0x65ad49,teal]),a,v+.05,-.46,w*.59,.53,.62);
   if(abs(i)>1)vine(g,a,v,.12,1+rnd()*1.79)
  }
  if(pond){
   tube(g,0x107d88,0,.044,1.38,2.26,.045,1,16,1.64);
   tube(g,0x56e2c6,0,.075,1.38,1.98,.044,1,16,1.42);
   for(let j=0;j<12;j++){
    const a=j*tau/12;gem(g,j%2?rock:sage,sin(a)*2.44,.15,1.51+cos(a)*1.66,.63,.412,.55)
   }
   for(const s of both){
    tube(g,slate,s*2.25,.79,1.89,.48,1.67,.81);crystal(g,aqua,s*2.25,2.08,1.89,.29)
   }
  }
  const bottom=pond?.101:wet;
  for(let i=-5;i<=5;i++){
   const a=i*w*.182,y=h-bottom,u=.59+.127*cos(i);
   const c=pick([0x1fb6b5,0x29acb6,0x4edfc9,0x91f8d9]);
   box(g,c,a,(bottom+h)*.5,u,w*.192,y,.34).rotation.x=-.096;
   gem(g,foam,a,h,u-.21,.21,.136,.26);
   gem(g,i%3?foam:aqua,a,bottom+.036,u+.391,.323,.31,.427);
   streams.push({x:x+a,z:z+u,bottom,h,start:rnd(),idx:mist.v.length/3});
   for(let j=0;j<2;j++)tri(mist,j?aqua:foam,[0,0,0],[0,0,0],[0,0,0])
  }
  const body=landmark(g,x,z,4*w,pond?4.8:2.23,h+.66);
  drops.push({body,streams})
 }
 for(const s of both){falls(25+s*6.19,6.42,1.48,5.8);falls(64+s*1.89,7.12,1.04,4.79)}
 falls(32,40.72,1.02,3.62,true);
 // The Reed Shrine.
 {
  const g=group();
  for(let j=0;j<3;j++)box(g,j===1?sage:rock,0,.17+j*.255,.16,4.94-j*.44,.261,3.78-j*.35);
  for(const s of both){
   box(g,rock,s*1.58,2.31,0,.89,3.42,.94);
   box(g,sage,s*1.56,2.4,.475,.133,3.32,.117);
   for(const y of [.85,4.1])box(g,slate,s*1.56,y,0,1.14,.44,1.33);
   lantern(g,s*2.08,1.63,.14,.88);vine(g,s*1.97,4.51,.836,2.62)
  }
  box(g,sage,0,4.52,0,4.96,.51,1.69);
  for(let j=-3;j<=3;j++)gem(g,pick([fern,lime,0x549847]),j*.72,4.94,0,.81,.46,.756);
  for(let [c,z,r] of [[slate,.051,1.397],[sage,.12,1.22],[teal,.2,1]])medallion(g,c,0,2.48,z,r,.15);
  crystal(g,aqua,0,2.48,.57,.438);landmark(g,26,52.42,4.95,4.2,5.54)
 }
 // Glass gardens, with copper ribs over the curved panes.
 function glasshouse(x,z,w,d){
  const g=group();
  box(g,bark,0,.57,0,w,1.21,d);box(g,teal,0,.88,0,w+.03,1.19,d+.03);
  for(const y of [.19,1.43])box(g,oak,0,y,0,w+.182,.187,d+.17);
  for(let j=-4;j<=4;j++){
   const a=j*PI/9,u=sin(a)*w*.494,h=cos(a)*w*.363;
   box(g,[0x147866,0x209d83,0x31bf98,0x48d8a6,0x86ecca,0x65dfb0,0x48d8a6,0x31bf98,0x209d83][j+4],
    u,1.4+h,0,w*.184,.173,d+.21).rotation.z=-a;
   box(g,j%2?0x20a78f:0x218878,u,1.37+h*.5,0,w*.17,h+.05,d);
   for(let s of both){
    const v=d*.51*s;
    box(g,oak,u,(1.4+h)*.5,v,.072,1.4+h,.065);
    if(j%2)box(g,0xc2ffe0,u-.154,1.21+h*.61,v+.08*s,.066,.63,.059).rotation.z=-.31
   }
  }
  for(let s of both){
   box(g,bark,0,.86,d*.53*s,1.18,1.75,.21);box(g,teal,0,.79,(d*.53+.12)*s,.78,1.58,.131);
   vine(g,s*w*.456,1.86,.51*d,1.26)
  }
  crystal(g,sun,0,1.87+w*.363,0,.244);
  landmark(g,x,z,w,d,2.2+w*.38)
 }
 glasshouse(48,48.83,5.84,3.18);glasshouse(52,24.68,4.61,3.47);
 function planter(x,z,w,c){
  const g=group();
  box(g,wood,0,.391,0,w,.75,.73);box(g,bark,0,.721,0,w+.073,.123,.827);
  for(let i=-1;i<=1;i++){
   const u=i*w*.32;
   tube(g,rust,u,.936,0,.242,.32,1.2,5);
   for(const s of both)gem(g,s>0?fern:lime,u+s*.107,1.16,0,.127,.245,.153).rotation.z=-s*.72;
   gem(g,c,u,1.34,0,.183,.148,.191)
  }
  landmark(g,x,z,w,.81,1.5)
 }
 for(const [x,z,w] of [[52,27.35,2.52],[52,28.78,2.52],[58.5,25.57,3.4],[58.5,31.64,3.4],[49,31.5,2.7],
 [49.34,43,2.66],[51.82,43,1.27],[69.5,33,3.58],[73,33,2.75],[76,29,2.73]])planter(x,z,w,pick([ivory,pink,gold]));
 // Sunspire, with three gold bands and a crystal compass.
 {
  const g=group();
  for(let j=0;j<4;j++)box(g,j%2?rock:slate,0,j*.35+.19,0,4.95-j*.59,.35,4.84-j*.41);
  tube(g,rock,0,3.88,0,.93,5.82,.67,8);
  for(const y of [2.2,4.16,6.11])tube(g,gold,0,y,0,1.094,.29);
  medallion(g,gold,0,4.16,1,1.37,.28);medallion(g,bark,0,4.16,1.19,1.061,.16);
  for(let i=0;i<12;i++)box(g,sun,1.59*sin(i*PI/6),4.16+1.59*cos(i*PI/6),1,.169,.57,.154).rotation.z=-i*PI/6;
  crystal(g,sun,0,4.16,1.47,.441);crystal(g,gold,0,7.37,0,.49);
  for(const s of both){
   box(g,rock,2*s,1.97,.9,.684,2.62,.76);crystal(g,sun,s*2,3.68,.9,.29);
   vine(g,2*s,3.24,1.32,1.73)
  }
  landmark(g,74,10,4.95,5,8.34)
 }
 // Amber Mill. The wheel and canal resume together when the sluice opens.
 let wheel,mill,dam,gate,falling;
 {
  const g=group();
  box(g,bark,0,1.77,0,4.41,3.51,5.56);
  for(let j=0;j<8;j++)box(g,j%2?0x925137:0xb05e37,0,.222+j*.425,0,4.51,.402,5.66);
  for(let j=0;j<=5;j++)box(g,j%2?rust:wood,0,3.57+j*.341,0,5.15-j*.781,.37,6.24);
  box(g,bark,0,1.14,2.87,1.36,2.38,.29);box(g,rust,0,1.051,3.04,1.04,2.09,.08);
  gem(g,gold,.32,1.1,3.16,.102);
  for(const s of both){panes(g,s*1.49,1.77,2.91);vine(g,2.27*s,3.67,3.21,1.59);lantern(g,s*1.96,3.129,0,.86)}
  crystal(g,sun,0,4.21,3.18,.41);box(g,bark,-2.12,1.19,1.79,3.07,.21,.28);
  mill=landmark(g,71,49.23,4.7,6.2,5.61);
  const k=group();
  for(let j=0;j<12;j++){
   const a=j*PI/6,p=r=>[r*sin(a),r*cos(a)];
   box(k,j%2?wood:oak,...p(.62),0,.117,1.25,.15).rotation.z=-a;
   box(k,bark,...p(1.213),0,.681,.19,.28).rotation.z=-a;
   box(k,oak,...p(1.28),0,.414,.24,.651).rotation.z=-a
  }
  medallion(k,bark,0,0,0,.315,.61);medallion(k,gold,0,0,0,.242,.672);
  wheel=moving(k,67.44,1.19,51.23)
 }
 {
  const g=group(),l=group(),f=group();
  for(const s of both){
   box(g,rock,2.58*s,1.56,0,1.14,4.18,1.36);
   for(const y of [.21,3.53])box(g,sage,2.58*s,y,0,1.56,.473,1.62);
   crystal(g,aqua,2.58*s,4.39,0,.383);vine(g,2.86*s,3.75,.837,2.18)
  }
  box(g,bark,0,3.1,0,5.8,.71,1.14);box(g,oak,0,3.24,.533,5.5,.29,.21);
  for(let i=0;i<6;i++)box(l,i%2?rust:wood,0,i*.444,0,4.42,.437,.29);
  for(let i=-7;i<=7;i++)box(f,pick([0x279ba7,0x3dc8c5,0x94f9dd]),i*.27,1.09,0,.289,3.24,.32);
  dam=landmark(g,64,16,6.48,1.81,5.21);
  gate=moving(l,64,.01,16.14);falling=moving(f,64,0,16.32)
 }
 const channel=group();
 for(let j=0;j<16;j++){
  const x=66.72+j*.5,z=31.23+.238*sin(j*.46);
  box(base,0x916037,x,.05,z,.53,.021,.51);
  box(channel,j%3?0x25adae:0x83ebdd,x,.066,z,.52,.012,.34)
 }
 const irrigation=moving(channel),smoke=[];
 for(let i=0;i<6;i++){
  const g=group();gem(g,i%3?0x6c565b:0x574443,0,0,0,.56,.47,.44);
  smoke.push(moving(g,73,.84,33))
 }
 // Fireflies, drifting seeds and falling spray use shared vertex buffers.
 for(let i=0;i<18;i++)sparks.push([23.55+rnd()*2.9,6.51+rnd()*.21,rnd(),true]);
 for(const p of sparks)for(let j=0;j<2;j++)tri(motes,p[3]?aqua:pick([sun,ivory,0xf6ff80]),[0,0,0],[0,0,0],[0,0,0]);
 const dust=mesh(motes,true),spray=mesh(mist,true);
 dynamic.add(dust,spray);dust.frustumCulled=spray.frustumCulled=false;
 const light=dust.geometry.attributes.position,streak=spray.geometry.attributes.position;
 return function update(t,progress,cam,film){
  const state=progress.wood,safe=!progress.field||progress.field.cleared.includes(4),flow=safe||state.hollow.water;
  wheel.visible=mill?.visible!==false;wheel.rotation.z=flow?-t*.69:0;
  gate.visible=dam?.visible!==false&&!flow;falling.visible=dam?.visible!==false&&flow;
  falling.position.z=16.34+.047*sin(4*t);irrigation.visible=!!flow;
  for(let i=0;i<smoke.length;i++){
   const m=smoke[i],u=(t*.362+i/smoke.length)%1;
   m.visible=!safe&&!flow;m.position.set(73+.54*sin(i+u*4),1.14+u*2.68,33+.5*cos(i+u*2));m.scale.setScalar(.22+sin(PI*u))
  }
  for(const {id,crown,lamp,body} of glyphs){
   lamp.visible=state.runes.includes(id);crown.visible=lamp.visible&&body?.visible!==false;
   crown.position.y=3.36+.121*sin(t*2.6);crown.rotation.y=t
  }
  const growth=film?.kind==='grow'?max(0,min(1,film.age/2)):state.open?1:0;
  for(let i=0;i<roots.length;i++){
   const b=roots[i],f=max(0,min(1,growth*9-i));b.visible=f>0;
   b.scale.z=max(.003,f);b.position.y=sin(PI*f)*.26-.47*(1-f)
  }
  awakened.visible=growth>=.36;lockstone.visible=growth<.36;lockstone.position.y=.91+.07*sin(t*2)+growth*3;lockstone.rotation.y=t*1.4;
  gleam.position.set(.144*sin(t),.003*cos(t*2),.17*sin(t*1.77));
  for(const {body,streams} of drops)for(const {x,z,h,bottom,start,idx:i} of streams){
   if(body?.visible===false){
    for(let j=0;j<6;j++)streak.setXYZ(i+j,x,-.74,z);
    continue
   }
   const u=(start+t*1.52)%1,y=h-(h-bottom)*u*u,a=z+.228-(y-(h+bottom)/2)*.096;
   streak.setXYZ(i,x-.064,y,a);streak.setXYZ(i+1,x+.065,y,a);streak.setXYZ(i+2,x-.043,y-.42,a+.051);
   const b=x+.24*sin(start*9)*u,c=bottom+.21+1.79*u*(1-u),d=z+.41+.61*u;
   streak.setXYZ(i+3,b-.091,c,d);streak.setXYZ(i+4,b+.091,c,d);streak.setXYZ(i+5,b,c+.182,d+.072)
  }
  streak.needsUpdate=true;
  for(let j=0;j<sparks.length;j++){
   const [x,z,phase,portal]=sparks[j],u=(phase+t*.27)%1;
   const a=x+.31*cos(phase*11+t),b=portal?.31+u*3.7:.3+1.87*u,c=z+.28*sin(t+phase*13),r=sin(u*PI)*(portal?.087:.053),i=j*6;
   light.setXYZ(i,a-r,b,c);light.setXYZ(i+1,a+r,b,c);light.setXYZ(i+2,a,b+2*r,c);
   light.setXYZ(i+3,a,b,c-r);light.setXYZ(i+4,a,b,c+r);light.setXYZ(i+5,a,b-2*r,c)
  }
  light.needsUpdate=true
 }
};
;

// hollow-bough.js
// Highbough and Rootheart. Tile centres and exits are shared with the original map.
window.makeHollowBough=function(id,base,{world,batch,dynamic,landmark}){
 const T=window.THREE,deep=id==='root',{PI,cos,sin,abs,hypot,round}=Math,tau=2*PI;
 const signs=[-1,1],walk=(x,z)=>world.walk[z]?.[x],anim=[];
 let seed=deep?884122:41831;
 function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
 const pick=arr=>arr[Math.floor(rnd()*arr.length)],group=()=>new T.Group(),V=(...args)=>new T.Vector3(...args);
 const bark=0x673345,cedar=0xb25a3a,ink=0x372034,sun=0xffbe4f,honey=0xe99442,cream=0xffef9e,red=0xe34043,
   pine=0x116354,teal=0x0d9395,mint=0x9ffff0,aqua=0x26ebcd,stone=0x33495a;
 // Share primitive buffers while constructing the static layer. Only baked geometry survives.
 const meshes=new Map(),paints=new Map(),cube=new T.BoxGeometry(),fruit=new T.IcosahedronGeometry(),gem=new T.OctahedronGeometry(),up=V(0,1,0);
 function part(g,geo,c,x,y,z,w=1,h=1,d=1){
   if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}));
   const o=new T.Mesh(geo,paints.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
 }
 const rectangle=new T.PlaneGeometry();
 function box(g,c,x,y,z,w,h,d){
   if(h<=.02){
     const o=part(g,rectangle,c,x,y,z,w,d,1);o.rotation.x=-PI/2;return o
   }
   return part(g,cube,c,x,y,z,w,h,d)
 }
 const blob=(g,c,x,y,z,w,h,d)=>part(g,fruit,c,x,y,z,w,h,d);
 const jewel=(g,c,x,y,z,w,h=w,d=w)=>part(g,gem,c,x,y,z,w,h,d);
 function pipe(g,c,x,y,z,top,bottom,h,n=8,open=false){
   const key=[top/bottom,n,open].join();
   if(!meshes.has(key))meshes.set(key,new T.CylinderGeometry(top/bottom,1,1,n,1,open));
   return part(g,meshes.get(key),c,x,y,z,bottom,h,bottom)
 }
 function rod(g,c,p,q,r,R=r,n=5,open=true){
   const [x,y,z]=p,[a,b,d]=q,v=V(a-x,b-y,d-z);
   const o=pipe(g,c,(x+a)/2,(y+b)/2,(z+d)/2,R,r,v.length(),n,open);
   o.quaternion.setFromUnitVectors(up,v.normalize());return o
 }
 function disc(g,c,x,y,z,r,b=r,n=24){
   if(!meshes.has(n))meshes.set(n,new T.CircleGeometry(1,n));
   const o=part(g,meshes.get(n),c,x,y,z,r,b,1);o.rotation.x=-PI/2;return o
 }
 function tri(g,c,p,q,r){
   const a=new T.BufferGeometry().setFromPoints([V(...p),V(...q),V(...r)]);a.computeVertexNormals();part(g,a,c,0,0,0)
 }
 function moving(g,fn){const o=batch(g);dynamic.add(o);anim.push(t=>fn(o,t));return o}
 function garland(g,x,y,z,w,h=0,dip=.42){
   const N=Math.ceil(w/.62),point=i=>[x+w*i/N,y+h*i/N-dip*sin(i*PI/N),z];
   for(let i=0;i<N;i++){
     rod(g,bark,point(i),point(i+1),.035,.035,4);
     const [u,v]=point(i+.5);
     tri(g,[sun,red,teal,cream][i%4],point(i+.09),point(i+.91),[u+.075,v-.56,z+.12])
   }
 }
 function cluster(g,x,y,z,r,dark=false){
   const cols=dark?[0x164553,0x187468,0x239877,0x7bc267]:[0x197654,0x28a057,0x64c14c,0xb9e554];
   blob(g,cols[0],x,y,z,r*1.28,r*.76,r);
   for(let i=0;i<6;i++){
     const a=i*2.4,f=i/6;
     blob(g,cols[i<3?1:i<5?2:3],x+r*(1-f)*cos(a),y+r*(.19+.55*f),z+r*(1-f)*sin(a),r*.85,r*.47,r*.69)
   }
 }
 function vine(g,x,y,z,n){
   box(g,pine,x,y-n*.5,z,.042,n,.042);
   for(let i=.1;i<n;i+=.36){
     const s=sin(i*9)>.1?1:-1;
     jewel(g,pick(deep?[pine,0x2a9975,0x69c680]:[pine,0x4ca641,0xb1d849]),x+s*.1,y-i,z,.112,.235,.071).rotation.z=s*.64
   }
 }
 function lantern(g,x,y,z){
   pipe(g,ink,x,y+.37,z,.07,.26,.17,6);
   pipe(g,red,x,y-.32,z,.19,.12,.12,6);
   pipe(g,sun,x,y,z,.165,.18,.54,6,true);
   pipe(g,cream,x,y,z,.197,.2,.26,6,true);
   jewel(g,red,x,y-.5,z,.055,.22)
 }
 function planter(x,z,w){
   z=round(z)+Math.sign(z-round(z))*.427;
   box(base,bark,x,.15,z,w,.37,.37);box(base,honey,x,.32,z,w+.1,.11,.408);
   for(let i=-w/2+.16;i<w/2;i+=.27){
     const u=x+i,v=z+rnd()*.16-.08,k=.58+rnd()*.23;
     jewel(base,pick([0x439e4c,0x7fc94c,0xa7da3b]),u,.45,v,.2,.31,.19).rotation.z=rnd()-.5;
     jewel(base,pick([0xff7697,cream,red,0xff9326]),u,k,v,.135,.12,.13)
   }
 }
 // Floors and rail openings are generated from the walk mask, including the junctions
 // at Ivy's archive and Bellmaker Nora's two approach bridges.
 const decks=deep?world.decks:[[5,10,10,12],[4,17,10,21],[14,16,21,20],[24,11,30,14],[25,18,29,20],[15,23,21,26],...world.decks];
 const bridges=deep?world.bridges:[[7,13,8,16],[11,18,13,19],[22,18,24,19],[26,15,27,17],[17,21,19,22],...world.bridges];
 function deck(a,b,l,m){
   const x=(a+l)/2,z=(b+m)/2,w=l-a+1,d=m-b+1;
   if(!deep){
     pipe(base,ink,x,-1.13,z,w*.235,w*.32,1.84,9);
     pipe(base,bark,x,-6.8,z,w*.29,w*.42,10,9);
     for(const s of signs)for(const t of signs){
       rod(base,bark,[x,-3.9,z],[x+s*w*.43,-.3,z+t*d*.42],.73,.29,6);
       if(rnd()<.54)cluster(base,x+s*w*.49,-2.4,z+t*d*.37,1.4,true);
       vine(base,x+s*(w*.5-.09),-.32,z+t*(d*.5-.09),1.7+rnd()*3)
     }
     box(base,ink,x,-.34,z,w,.51,d);
     for(let j=0;j<d*2;j++){
       const i=z-d/2+.25+j*.5;
       box(base,pick([0xbd6940,0xd0854d,0xd99153,0xc5784c]),x,-.061,i,w,.185,.48);
       for(let u=a+.47+(j%2);u<l;u+=2.1){
         box(base,0x8c4938,u,.033,i,.026,.005,.46);
         box(base,0xe9a45f,u-.52,.034,i+.1,rnd()*.63+.16,.005,.033)
       }
     }
   }else{
     box(base,stone,x,-.69,z,w,1.25,d);
     for(let j=b;j<=m;j++)for(let i=a;i<=l;i++){
       box(base,pick([0x688678,0x649387,0x578580,0x81a086]),i,-.113,j,.975,.28,.975);
       if(rnd()<.32)disc(base,0x80b070,i-.22,.031,j+.19,.19,.106,5)
     }
   }
   for(const s of signs){
     for(const axis of [0,1]){
       const L=axis?d:w,at=(f,y,inset=0)=>axis?[x+s*(w*.5-inset),y,z+f-L/2]:[x+f-L/2,y,z+s*(d*.5-inset)];
       for(let i=0;i<L;){
         const boundary=f=>{
           if(f>=L)return false;
           const [u,,v]=at(f+.5,0,-.5);
           return !walk(u,v)&&!(deep?false:(v===27&&u===18))
         };
         if(!boundary(i)){i++;continue}
         let end=i+1;while(boundary(end))end++;
         const rim=(y,w,h,c)=>box(base,c,...at((i+end)/2,y,w*.36),axis?w:end-i,h,axis?end-i:w);
         if(deep){
           rim(-.38,.21,.87,0x2a6164);rim(-.42,.24,.061,teal);rim(.039,.24,.049,0xa1cc90);
           for(let j=i;j<end;j++){
             if(rnd()<.63)vine(base,...at(j+.36,-.01,-.09),1);
             if(rnd()<.5)blob(base,0x358f64,...at(j+.51,.041),.33,.107,.26)
           }
         }else{
           rim(-.16,.165,.42,bark);rim(.048,.165,.055,honey);
           rim(.55,.105,.095,cedar);rim(.605,.1,.04,sun);
           for(let j=i;j<=end;j+=2){
             const [u,,v]=at(j,0,.04);
             box(base,bark,u,.18,v,.18,1.11,.18);box(base,honey,u,.72,v,.24,.11,.24)
           }
         }
         i=end
       }
     }
     if(!deep){
       const u=x+s*(w*.5-.22),v=z+d*.5-.23;
       if(!walk(round(u),m+1)&&!walk(s<0?a-1:l+1,m)){
         box(base,bark,u,.5,v,.112,1.5,.112);lantern(base,u,1.37,v)
       }
     }
   }
 }
 function span(a,b,l,m){
   // A bridge only two cells long can be square. Determine its axis from its openings.
   const along=(walk(a-1,b)&&walk(l+1,m))||(!walk(a,b-1)&&l-a>=m-b);
   const L=along?l-a+1:m-b+1,w=along?m-b+1:l-a+1;
   const p=(i,y,f=0)=>along?[a-.5+i,y,(b+m)*.5+f]:[(a+l)*.5+f,y,b-.5+i];
   const n=deep?L:2*L+1;
   for(let i=0;i<n;i++){
     const j=(i+.5)*L/n,k=L/n-.039;
     box(base,deep?pick([0x79a996,0x608c87,0x70a498]):pick([0xcc7842,0xe19b59,0xd78a4c]),...p(j,-.094),along?k:w,.24,along?w:k);
     for(const s of signs){
       box(base,deep?0x93efbf:bark,...p(j,.031,s*(w/2-.175)),along?k*.92:.099,.014,along?.099:k*.92)
     }
   }
   for(const s of signs){
     if(deep){
       box(base,stone,...p(L/2,-.395,s*(w/2-.21)),along?L:.31,.39,along?.31:L);
       box(base,aqua,...p(L/2,-.307,s*(w/2-.019)),along?L:.084,.081,along?.084:L)
     }else{
       const rail=i=>p(i,1.07-.48*sin(i*PI/L),s*(w/2-.049));
       rod(base,bark,p(0,-.29,s*.61),p(L,-.29,s*.61),.1,.1);
       for(let i=0;i<=L;i++){
         const end=i===0||i===L;
         if(i<L)rod(base,0xffbd66,rail(i),rail(i+1),.061);
         rod(base,end?bark:cedar,p(i,-.16,s*(w/2-.049)),rail(i),end?.119:.045);
         if(end)jewel(base,sun,...rail(i),.146,.168)
       }
     }
   }
 }
 function scope(g,x,y,z,direction,tilt,k){
   const point=l=>[x+cos(direction)*l*k,y+tilt*l*k,z+sin(direction)*l*k];
   for(const [a,b,r,c] of [[-.8,-.49,.116,ink],[-.52,.7,.20,cedar],[-.08,.05,.238,sun],[.29,.91,.255,honey],[.82,1.22,.328,sun],[1.21,1.235,.271,ink],[1.236,1.25,.206,aqua]]){
     rod(g,c,point(a),point(b),r*k,r*k,10,false)
   }
 }
 const roofs=[[0x134664,0x06747b,0x199e8c,0x60d183],[0x7d2742,0xbc3045,0xe85449,0xff9552],[0x513b79,0x704da2,0x9468c2,0xd29bd9]];
 function house(x,z,r,p,dome=false){
   const g=group(),roof=roofs[p],n=12;
   // Petal-shaped eaves over carved timber and a freestanding porch.
   pipe(g,bark,0,-.36,0,r*1.16,r*.76,.76,n);
   pipe(g,ink,0,-2.64,0,r*.68,r*.87,4.1,8);
   pipe(g,honey,0,-.06,0,r*1.17,r*1.17,.124,n);
   pipe(g,0xb5613f,0,1.03,0,r*.96,r,2.06,n);
   for(const y of [.18,1.94])pipe(g,bark,0,y,0,r*1.04,r*1.03,.21,n,true);
   for(let j=0;j<n;j++){
     const a=j*tau/n;
     box(g,bark,sin(a)*r,.99,cos(a)*r,.15,1.89,.15).rotation.y=a;
     if(j===0)continue;
     if(j%2===0||j===1||j===11){
       const pane=(at,radius,c)=>rod(g,c,[sin(a)*r*.92,1.1,cos(a)*r*.92],[sin(a)*at,1.1,cos(a)*at],radius,radius,10,false);
       pane(r+.04,.398,bark);pane(r+.072,.326,sun);pane(r+.093,.257,cream);
       for(const [w,h] of [[.055,.54],[.54,.054]])box(g,bark,sin(a)*(r+.11),1.1,cos(a)*(r+.11),w,h,.053).rotation.y=a
     }
   }
   for(const [at,w,c] of [[0,1.26,sun],[.06,1.14,ink],[.097,.98,roof[0]]]){
     box(g,c,0,.632,r+at,w,1.29,.19);
     rod(g,c,[0,1.26,r-.1],[0,1.26,r+at+.097],w/2,w/2,12,false)
   }
   jewel(g,sun,0,1.28,r+.205,.203,.308,.087);jewel(g,mint,0,1.28,r+.275,.114,.198,.06);
   jewel(g,honey,.327,.63,r+.214,.08);box(g,bark,0,.011,r+.26,1.33,.046,.455);
   pipe(g,ink,0,2.06,0,r*1.28,r*1.12,.265,n);pipe(g,sun,0,2.194,0,r*1.28,r*1.29,.082,n,true);
   if(dome){
     for(let j=0;j<5;j++){
       const a=j*PI/10,b=a+PI/10;
       pipe(g,roof[j>2?3:j],0,2.24+r*(sin(a)+sin(b))*.5,0,r*cos(b),r*cos(a),r*(sin(b)-sin(a)),n);
       for(let i=0;i<8;i++){
         const u=i*PI/4,v=f=>[sin(u)*cos(f)*r,2.24+sin(f)*r,cos(u)*cos(f)*r];
         rod(g,honey,v(a),v(b),.051)
       }
     }
     scope(g,1.11,2.24+r*.84,0,.16,.51,2.26)
   }else{
     for(let i=0;i<4;i++){
       const rad=r*(1.29-.259*i),y=2.3+i*.46;
       pipe(g,roof[i],0,y+.24,0,rad-.36*r,rad,.583,n);
       pipe(g,i===3?cream:roof[i+1],0,y-.011,0,rad*.978,rad*1.012,.093,n,true);
       for(let j=0;j<n;j++){
         const a=(j+.5)*tau/n;
         jewel(g,i===3?sun:roof[i+1],sin(a)*rad*.91,y,cos(a)*rad*.91,.13,.22,.13)
       }
     }
     rod(g,honey,[0,4.06,0],[0,4.79,0],r*.19,.031,9);
     jewel(g,sun,0,4.76,0,.157,.285)
   }
   for(const s of signs)lantern(g,s*r*.638,1.59,r*.92);
   landmark(g,x,z,r*2.46,r*2.46,4.8)
 }
 function highSky(){
   // Hills and the floor of the forest, far beneath the rope bridges.
   box(base,0x246273,32,-16,24,172,1,168);
   const mist=group();
   for(let i=-25;i<96;i+=8)for(let j=-25;j<81;j+=8){
     const x=i+rnd()*5,z=j+rnd()*5,h=rnd()*4-13;
     blob(base,pick([0x19736f,0x298769,0x3ba767,0x68b954]),x,h,z,7+rnd()*2,2+rnd()*3,8);
     if(rnd()<.24)blob(mist,0xd8f7dc,x,h+5.71,z,3+rnd()*6,.49,.96)
   }
   moving(mist,(o,t)=>{o.position.x=3.32*sin(t*.135);o.position.z=.96*sin(t*.31)});
   // The perimeter stays outside the maximum orbit, including the four corner decks.
   for(let j=0;j<28;j++){
     const a=j*2.4,x=32+cos(a)*(57+rnd()*8),z=25+sin(a)*(50+rnd()*8),h=-2+rnd()*8;
     pipe(base,0x6a8e81,x,h*.5-7.5,z,2,8.5,h+15,7);
     blob(base,0x35a776,x,h,z,4+rnd()*2,3.2,4.95);
     for(let i=0;i<3;i++)blob(base,0xfffcdd,x+3*i,5+sin(a*2)*2+i%2,z+2,5,1.05+i%2,2)
   }
   const trees=[[1,12],[14,6],[21,8],[31,4],[34,20],[45,4],[35,27],[47,28],[56,11],[64,26],[60,44],[47,47],[32,47],[17,36],[1,35],[18,30],[22.73,31],[1,23]];
   for(const [x,z] of trees){
     const g=group(),h=rnd()*2+3,r=1+rnd();
     pipe(g,0x673341,0,h/2-5,0,r*.72,r*1.15,h+10,7);
     for(const s of signs){
       rod(g,bark,[0,h-3,0],[s*1.74,h-.08,.1],.77,.36,7);
       cluster(g,s*1.76,h-.03,0,1.8,true);vine(g,s*2.5,h,.8,rnd()*3+1)
     }
     cluster(g,0,h+.93,0,2.8);cluster(g,1,h-3,-.95,1.7);
     landmark(g,x,z,6,5,h+3.6)
   }
 }
 function kite(){
   const g=group();
   for(const [x,y] of [[55.6,2.65],[61,3.65]]){
     pipe(base,bark,x,y*.5,17.65,.088,.163,y,7);jewel(base,sun,x,y+.14,17.65,.159,.36)
   }
   garland(base,55.6,2.65,17.65,5.4,1,.59);
   // The kite pivots about its tether at the dock.
   rod(g,bark,[0,0,0],[1.83,2.14,-2.3],.028);
   for(const s of signs){
     const a=[1.83,3.85,-2.56],b=[1.83+s*1.026,2.65,-2.57],c=[1.83,1.37,-2.13],d=[1.83,2.66,-2.16];
     tri(g,s===1?red:sun,a,b,d);tri(g,s===1?teal:red,b,c,d);
     rod(g,cream,a,d,.03);rod(g,cream,d,b,.03)
   }
   const tail=i=>[1.83-sin(i*.75)*.24-i*.11,1.4-i*.315,-2.13-i*.2];
   for(let i=0;i<8;i++){
     rod(g,sun,tail(i),tail(i+1),.027);
     if(i%2)for(const s of signs)jewel(g,i%3?red:cream,...tail(i),.25,.1,.07).rotation.z=.6*s
   }
   moving(g,(o,t)=>{o.rotation.z=.093*sin(t*1.67);o.rotation.y=.19*sin(t)}).position.set(55.6,2.65,17.65)
 }
 function village(){
   highSky();
   house(17.59,13.41,1.92,0);house(27,8.44,1.83,1);house(4.3,15.19,1.31,2);
   house(41,6.62,1.76,0,true);house(10.14,36.75,1.63,1);house(22.54,34.71,1.59,2);
   // Telescope and twin ladder stiles.
   for(let j=0;j<3;j++){
     const a=j*tau/3;
     rod(base,bark,[8+.59*cos(a),.04,10+.59*sin(a)],[8,1.1,10],.065,.093)
   }
   jewel(base,sun,8,1.13,10,.19);
   scope(base,8,1.324,10,-2.27,.457,1.07);
   for(const s of signs){
     box(base,bark,18+s*.52,-2.25,26.53,.16,6.97,.17);
     box(base,honey,18+s*.52,1.24,26.53,.24,.136,.26);
     for(let j=0;j<2;j++)rod(base,cream,[18+s*.33,.054,25.62+j*.31],[18,.054,25.84+j*.31],.051)
   }
   for(let j=0;j<14;j++)box(base,honey,18,-.19-.38*j,26.55,1.12,.096,.176);
   for(const [x,z,w] of [[5.34,9.69,1.39],[9.88,9.69,1.48],[15.29,15.69,2.07],[20.4,15.7,1.8],[28.89,10.7,2.4],[4.72,21.25,1.82],[9.95,16.69,1.58],[15.91,26.28,2.27],[20.21,26.28,2.13],[44.19,13.24,1.72],[38.2,22.28,1.95],[43.61,22.28,2.57],[59.27,37.18,3.33],[41.03,35.25,2.61],[39,44.22,3.44],[25.45,27.23,2.1],[7.06,44.23,2.6],[55.62,44.2,1.51]])planter(x,z,w);
   // Herb stall above the landing.
   const stall=group();
   for(const s of signs)box(stall,bark,s*1.74,.69,0,.14,3.2,.14);
   for(let i=-4;i<=4;i++){
     const col=i%2===0?0x81cb49:teal;
     box(stall,col,i*.42,2.17,0,.412,.124,1.49).rotation.x=.237;
     jewel(stall,col,i*.42,1.961,.72,.27,.23,.115)
   }
   box(stall,cedar,0,.19,0,3.75,1.04,.95);box(stall,sun,0,.75,0,3.89,.11,1.11);
   for(let j=0;j<8;j++)for(let i=-1;i<=1;i++)blob(stall,[red,cream,0x83db40,honey][j%4],j*.443-1.55,.933+rnd()*.124,i*.244,.198,.235,.21);
   landmark(stall,43,16.97,4,1.66,2.4);
   // Nest under the eaves.
   pipe(base,cedar,8,1,38.06,.79,.53,.31,10);
   for(let i=0;i<12;i++){
     const a=i*tau/12;
     box(base,i%2?honey:sun,8+sin(a)*.701,1.18,38.06+cos(a)*.701,.52,.107,.097).rotation.y=a
   }
   for(const s of [-1,0,1])blob(base,s?mint:cream,8+s*.38,1.32,38.13-.29*abs(s),.23,.36,.23);
   // Cedar frames mark the two ends of Nora's chime garden.
   for(const x of [50.89,58.38]){
     const g=group();
     for(const s of signs){
       box(g,bark,s*1.13,1.32,0,.197,3.17,.188);
       box(g,honey,s*1.13,.49,0,.237,.573,.247)
     }
     box(g,cedar,0,2.79,0,2.92,.23,.239);box(g,sun,0,2.948,0,3.14,.089,.33);jewel(g,teal,0,3.077,0,.19,.32);
     for(let j=-2;j<=2;j++){
       const y=2.078+j*.094;
       box(g,bark,j*.413,2.42,0,.031,.623,.031);
       pipe(g,[sun,teal,red][(j+2)%3],j*.413,y,0,.084,.142,1.07-j*.17,7);
       jewel(g,cream,j*.413,y-.555+j*.085,0,.091,.17)
     }
     landmark(g,x,31.37,3,.45,3.4);planter(x+.22,31.71,2.74)
   }
   kite()
 }
 function medallion(x,z,r){
   for(const [i,c] of [0x244257,0xf1c566,0x2c5360,0x358d7a,0x294961].entries()){
     const f=[1,.97,.935,.873,.813][i]*r;
     disc(base,c,x,.036+.003*i,z,f,f,32)
   }
   for(let j=0;j<8;j++){
     const a=j*PI/4;
     const point=(f,off)=>[x+r*(f*sin(a)+off*cos(a)),.054,z+r*(f*cos(a)-off*sin(a))];
     const l=point(.429,-.127),h=point(.429,.127),v=point(.773,0),p=point(.107,0);
     tri(base,j%2?0x8dd977:0x43c69f,l,v,p);tri(base,j%2?0xd6e784:mint,p,v,h);
     const [u,,b]=point(.9,0);disc(base,cream,u,.056,b,.021*r,.021*r,5)
   }
   disc(base,honey,x,.059,z,r*.154,r*.154,8);
   disc(base,aqua,x,.062,z,r*.105,r*.105,8)
 }
 function rune(x,z,h){
   const g=group();
   box(g,stone,0,(h-1.3)/2,0,.71,h+1.3,.76);
   for(const f of [.18,.238,.856,.932]){
     box(g,f>.92||f<.22?0x93bd8d:0x26646a,0,h*f,0,.85,h*.071,.88)
   }
   for(const s of signs){
     box(g,0x143651,0,h*.55,s*.397,.429,h*.5,.072);
     jewel(g,aqua,0,h*.547,s*.463,.138,h*.18,.104);
     jewel(g,cream,0,h*.567,s*.532,.053,h*.106,.049)
   }
   jewel(g,mint,0,h*1.12,0,.221,h*.21,.221);
   landmark(g,x,z,1.2,1.3,h*1.36)
 }
 function guardian(){
   // Inset guardian ring, with the original elliptical walkable footprint.
   for(const [y,rx,rz,h,col] of [[-.74,6.6,4.97,1.41,stone],[-.45,6.74,5.036,.116,teal],[-.291,6.82,5.08,.127,0x558a79],[-.131,6.73,5.043,.187,0x39535c]]){
     const o=pipe(base,col,11,y,13,rx,rx,h,40);o.scale.z=rz
   }
   for(const [i,k] of [0x9cb78b,0x295966,0x4dc8a8,0x356879,0x618b7d,0x829f7b].entries()){
     const delta=[0,.124,.28,.377,.543,.721][i];
     disc(base,k,11,.0035*i,13,6.7-delta,5-delta,40)
   }
   for(let i=0;i<44;i++){
     const a=i*tau/44;
     box(base,i%4?0x32606b:0xffd773,11+sin(a)*6.26,.026,13+cos(a)*4.57,i%4?.069:.22,.018,.917).rotation.y=a
   }
   medallion(11,13.18,3.31);
   // Oaklord's raised stone is out of the walking mask.
   for(const [y,r,c] of [[-.81,2.59,0x2c4858],[-.347,2.44,0x67a087],[-.15,2.21,0x284956],[-.091,2.069,0x8ed6a0]]){
     const o=pipe(base,c,11,y,7.825,r,r,.262,20);o.scale.z=r*.57
   }
   for(const s of signs){
     rune(11+s*5.95,10.47,2.2);rune(11+s*6.52,16.57,2.05);rune(11+s*2.37,20.09,1.91);
     for(let i=0;i<4;i++)blob(base,0x1f885f,11+s*(2.17+rnd()*.39),-.156,19.1+rnd()*2,.534,.43,.63)
   }
   for(let j=0;j<6;j++){
     box(base,j%2?0x547c71:0x77a389,11,-.49,17.76+.5*j,3,1.044,.48);
     for(const s of signs)box(base,j%2?mint:teal,11+s*1.43,.035,17.76+.5*j,.156,.09,.471)
   }
   for(const s of signs)for(let j=0;j<3;j++)rod(base,cream,[11+s*.45,.057,19.05+.402*j],[11,.057,19.355+.402*j],.047);
   for(let j=0;j<6;j++)box(base,0x437075,11,-.169-.238*j,20.75+.47*j,3,.31,.45)
 }
 // Twisted taproots with a narrow mineral vein on the face of the bark.
 function taproot(g,points,r,R,glowing=true){
   const n=points.length-1;
   const size=i=>r+(R-r)*i/n;
   const seam=(p,i)=>[p[0]+.14*sin(2*i),p[1],p[2]+size(i)*.94];
   for(let i=0;i<n;i++){
     const a=points[i],b=points[i+1];
     rod(g,i%2?0x594052:0x523a4b,a,b,size(i),size(i+1),8,false);
     if(i)blob(g,0x594052,...a,size(i)*1.089,size(i)*1.08,size(i)*1.08);
     if(glowing)rod(g,i%2?0x26c7b4:0x6cecd1,seam(a,i),seam(b,i+1),.081*size(i),.08*size(i+1))
   }
 }
 function arch(x,z,r,heart){
   const g=group();
   for(const s of signs){
     const pt=(u,v,w)=>[u*r*s,v*r,w*r];
     taproot(g,[pt(1.1,-.39,0),pt(.9,.4,-.17),pt(.932,.95,.03),pt(.533,1.422,.012),pt(.016,1.653,0),pt(-.86,2.07,-.15)],r*.321,r*.103);
     taproot(g,[pt(1.01,.43,-.1),pt(.675,.669,.169),pt(.593,1.03,.202),pt(.842,1.46,-.091),pt(1.54,1.73,-.2)],r*.164,r*.062,false);
     taproot(g,[pt(.94,.42,0),pt(1.29,.2,.42),pt(1.56,.004,.33),pt(1.95,-.26,.62)],r*.233,r*.027);
     for(let i=0;i<4;i++){
       const [u,v,w]=pt(.119+i*.409,1.819-i*.071,.004);
       cluster(g,u,v,w,r*(.299+.124*rnd()),i>1);
       vine(g,u,v-.38,w+.13,r*(.24+rnd()*.47))
     }
   }
   const y=r*(heart?.796:1.107);
   // Fine brass rings behind the amber heart and the guardian's crown.
   for(let j=0;j<2;j++){
     const N=32,pt=i=>[sin(i*tau/N)*r*(.42+.062*j),y+cos(i*tau/N)*r*(.42+.062*j),-.39];
     for(let i=0;i<N;i++){
       rod(g,j?0xe0a84e:cream,pt(i),pt(i+1),j?.021:.051);
       if(j&&i%4===0)jewel(g,sun,...pt(i),r*.027,r*.074,.11).rotation.z=-i*tau/N
     }
   }
   if(heart){
     jewel(g,0xff7c31,0,y,.11,.884,1.54,.743);
     jewel(g,sun,0,y,.689,.475,.921,.442);jewel(g,cream,0,y,1.004,.225,.59,.182);
     pipe(g,stone,0,-.45,0,1.27,1.6,1.43,14);
     pipe(g,sun,0,.291,0,1.206,1.11,.104,14)
   }else{
     for(const s of signs){
       jewel(g,sun,s*.35,y+.082,.11,.214,.68,.19).rotation.z=s*-.69
     }
     jewel(g,cream,0,y-.14,.3,.13,.61,.19)
   }
   landmark(g,x,z,3*r,r*.723,r*2.32)
 }
 function crystals(x,z,k=1){
   const g=group(),violet=rnd()<.36;
   blob(g,stone,0,-.652,0,k,k*.91,k*.89);
   for(let j=-1;j<=1;j++){
     const h=k*(j?1.263:2.008)*(.8+rnd()*.46);
     const p=v=>[j*(.32+v*.247)*k,v*h-.238,(.1-j*v*.17)*k];
     rod(g,violet?0x704abb:0x0c85a1,p(0),p(.61),.22*k,.208*k,5);
     rod(g,violet?0xc782f8:0x41e3e2,p(.61),p(.99),.208*k,.011*k,5);
     jewel(g,violet?0xf9c0ff:mint,...p(.915),.068*k,.147*k,.07*k)
   }
   for(let j=0;j<5;j++)blob(g,0x218c78,j*k*.26-k*.535,-.174,.163+rnd()*.33,.301,.258,.238);
   landmark(g,x,z,2*k,1.67*k,2.2*k)
 }
 function falls(x,z,w,h){
   const g=group();
   for(let j=-3;j<=3;j++){
     const u=j*w*.232;
     pipe(g,pick([0x21314b,0x394462,0x265060]),u,(h-1.8)*.5-.203,-w*.439,w*.33,w*.421,h+1.65+rnd()*.509,7);
     if(abs(j)>1)cluster(g,u,h,-.89,1.29,true)
   }
   const flow=group();
   for(let j=0;j<14;j++){
     const u=w*((j+.5)/14-.5);
     box(g,pick([0x49c7d5,0x65e3d8,0x1b95af,0x237fac]),u,(h-1.2)*.5,.092,w/14+.024,h+1.25,.354+rnd()*.26);
     box(g,cream,u,h-.021,.37,w/14,.064+rnd()*.16,.125);
     box(flow,mint,u,h-.41-rnd()*(h-.73),.421,.029,.267+rnd()*.539,.044);
     blob(g,j%2?mint:0x53c9cb,u,-1.01,.54,.57,.325+rnd()*.51,.58)
   }
   const ground=landmark(g,x,z,w*1.776,3,h+1.33);
   moving(flow,(o,t)=>{o.visible=ground?.visible!==false;o.position.set(x,-(t*1.71%1),z)})
 }
 function basin(){
   // Dark pool, bright submerged channel and three cataracts.
   box(base,0x12394f,24,-1.39,16,151,.38,157);
   for(let i=0;i<28;i++){
     const z=i*1.838-4,x=35+3.64*cos(z*.215);
     disc(base,i%2?0x146086:0x175b80,x,-1.196+i*.00043,z,4+rnd()*.63,2.66,15);
     disc(base,0x167796,x,-1.18+i*.00043,z,2.52,2.43,13)
   }
   for(const [x,z,r] of [[11,13,10],[11,28,5],[39,5,4],[34,23,5],[6,26,3]]){
     for(let j=0;j<3;j++)disc(base,[0x115776,0x117689,0x199893][j],x,-1.16+.008*j,z,r-j*.623,r-j*.584,32);
   }
   const ripple=group();
   for(let i=0;i<510;i++){
     const x=rnd()*54-4,z=rnd()*43-2;
     if(walk(round(x),round(z)))continue;
     disc(ripple,pick([0x26b8c2,0x468fa9,0x0a697f,mint]),x,-1.096+rnd()*.012,z,.093+rnd()*.49,.017+rnd()*.034,5)
   }
   moving(ripple,(o,t)=>{o.position.x=.235*sin(t);o.position.z=.117*cos(t*.61)});
   for(let i=0;i<56;i++){
     const a=i*2.4,x=24+cos(a)*(43+rnd()*7),z=20+sin(a)*(38+rnd()*7),h=11+rnd()*10;
     pipe(base,pick([0x1d2440,0x223d53,0x262641]),x,h/2-1,z,2.5,4.2,h,7);
     if(i%2)cluster(base,x,h*.617,z,3.1,true)
   }
   for(let i=0;i<327;i++){
     const x=rnd()*50-1,z=rnd()*40;
     if(walk(round(x),round(z))||hypot(x-11,z-13)<8.4||abs(x-(35+3*cos(z*.215)))<3.52)continue;
     const r=.328+rnd()*.734;
     blob(base,pick([stone,0x275567,0x1d3c59,0x224458]),x,-.953,z,r,rnd()*.63+.203,r*.89);
     if(rnd()<.184)blob(base,0x308065,x,-.61,z,r*.74,.23,r*.85)
   }
   for(const [x,z] of [[2,7],[21,4],[26,2],[43,3],[46,19],[21,18],[1,28],[25,37],[37,38]]){
     const g=group(),h=5+rnd()*4;
     pipe(g,0x382a41,0,h/2-1,0,1.023,1.764,h+2,8);
     for(const s of signs){
       taproot(g,[[0,h*.78,0],[s*.795,h*.38,.72],[1.98*s,.613,.79],[3.71*s,-1.323,1.29]],1.049,.309);
       cluster(g,1.68*s,h*.59,0,2.11,true);vine(g,1.91*s,h*.52,.56,2.567)
     }
     cluster(g,0,h,0,3.25,true);
     landmark(g,x,z,6,4,h+3)
   }
   for(const [x,z] of [[24,10],[27,9],[32,10],[35,8],[45,16],[35,18],[24,20],[44,24],[43,6],[22,28],[26,32],[16,28],[4,32],[41,26],[30,27],[9,35],[28,36],[44,32],[35,35],[35,16],[24,26],[35,26],[19,36],[4,11],[4,16],[18.8,11],[15,6],[7,6]])crystals(x,z,.68+rnd()*.764);
   falls(39.58,4.98,3.64,3.33);falls(34.49,22.47,2.44,4.118);falls(5.87,25.43,1.917,2.73);
   arch(11,4.37,4.72,false);arch(11.52,28.26,3.18,true);
   for(const [x,z,r] of [[29,14,1.55],[40,16,1.92],[40,30,1.726],[30,30,1.31],[12,31,1.137],[40,9,1.146]])medallion(x,z,r);
   guardian()
 }
 for(const deckRect of decks)deck(...deckRect);
 for(const bridgeRect of bridges)span(...bridgeRect);
 if(deep)basin();else village();
 // Separate groups drift out of phase, with one draw each.
 for(let j=0;j<4;j++){
   const flakes=group();
   for(let i=0;i<76;i++){
     const x=rnd()*world.W,z=rnd()*world.H,y=rnd()*5.25-.561;
     const o=jewel(flakes,deep?pick([aqua,mint,cream]):pick([cream,sun,0xf4fb87]),x,y,z,.056,.107,.036);o.rotation.z=rnd()*PI
   }
   moving(flakes,(o,t)=>{o.position.set(.89*sin(t*.54+j*2),.446*sin(t*1.093+j*2),.69*cos(t*.653+j*2))})
 }
 for(const fn of anim)fn(0);
 return function update(t,progress,cam,film){for(const fn of anim)fn(t)}
};
;

// hollow-props.js
'use strict';
// Bring chart objects into the scene. All unlocks come from the guest save.
window.makeHollowProps=function(id,base,{batch,dynamic}){
 const T=window.THREE,{PI,cos,sin,abs}=Math,tau=2*PI,group=()=>new T.Group();
 const petal=new T.IcosahedronGeometry(1,0),cube=new T.BoxGeometry(1,1,1),crystal=new T.OctahedronGeometry(1),rod=new T.CylinderGeometry(1,1,1,10);
 const mats=new Map(),frames=[];
 const bark=0x634038,wood=0xb47745,brass=0xffba44,sun=0xfff3a4,leaf=0x13916a,mint=0x61ffce,navy=0x133348;
 function shape(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const obj=new T.Mesh(geo,mats.get(c));obj.position.set(x,y,z);obj.scale.set(w,h,d);g.add(obj);return obj
 }
 const dot=(g,c,...a)=>shape(g,petal,c,...a);
 const bar=(g,c,...a)=>shape(g,cube,c,...a);
 const tube=(g,c,...a)=>shape(g,rod,c,...a);
 function bake(g,x,y,z){
  const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o
 }
 const here=hollow.items();
 for(const o of here.filter(o=>o.kind.startsWith('amber'))){
  const s=group(),a=group();
  for(let i=0;i<7;i++){
   const u=sin(i*tau/7),v=cos(i*tau/7);
   dot(s,i%2?0xa3d74c:leaf,u*.21,.22,v*.21,.11,.29,.09).rotation.set(v*.95,0,-u*.95);
   dot(s,brass,.26*u,.22,v*.22,.06)
  }
  shape(a,crystal,0xff8a20,0,0,0,.216,.291,.214);
  shape(a,crystal,sun,-.086,.031,.104,.082,.163,.058);
  for(let i=0;i<3;i++)shape(a,crystal,0xffed6e,cos(i*2.1)*.29,sin(i*3.4)*.39+.17,sin(i*2.1)*.29,.038,.094,.038);
  const bed=bake(s,o.x,0,o.y),gem=bake(a,o.x,.33,o.y);
  frames.push((t,p,f)=>{
   const seen=f.found.includes(o.n);
   bed.visible=gem.visible=!seen;
   gem.position.y=(f.chimes?.94:.38)+.079*sin(t*3+o.n);
   gem.rotation.y=t*1.8+o.n;gem.scale.setScalar(f.chimes?1.23:.77)
  })
 }
 for(const {x,y:z} of hollowTracks.filter(o=>o.area===id)){
  for(let i=0;i<8;i++){
   const u=sin(i*tau/8),v=cos(i*tau/8);
   dot(base,i%2?0x6fc44c:leaf,x+u*.32,.24,z+v*.32,.104,.26+(i%3)*.07,.122).rotation.set(.71*v,0,-.71*u);
  }
  const c=group();
  tube(c,mint,0,0,0,.39,.084,.39).rotation.x=PI/2;
  tube(c,navy,0,0,0,.346,.103,.346).rotation.x=PI/2;
  dot(c,mint,0,-.108,.08,.178,.125,.052);
  for(let i=-1;i<=1;i++)dot(c,mint,i*.164,.147-abs(i)*.069,.08,.064,.091,.052);
  const rack=bake(c,x,1,z);
  frames.push((t,p,f,cam)=>{rack.quaternion.copy(cam.quaternion);rack.position.y=1.066+.083*sin(x+t*3)})
 }
 const post=here.find(o=>o.kind.startsWith('post'));
 if(post){
  const {x,y:z}=post;
  tube(base,bark,x,.82,z,.128,1.51,.128);
  for(const y of [.22,1.34,2.06])tube(base,y===1.34?brass:wood,x,y,z,.29,.14,.29);
  for(const s of [-1,1])bar(base,leaf,x+s*.211,2.27,z,.625,.122,.73).rotation.z=-.45*s;
  const c=group(),m=group();
  shape(base,crystal,0x345568,x,1.72,z,.249,.457,.25);
  shape(c,crystal,mint,0,0,0,.314,.516,.314);
  for(const s of [-1,1]){
   dot(m,sun,s*.185,.076,0,.177,.246,.045).rotation.z=-.59*s;
   dot(m,brass,s*.12,-.119,0,.128,.13,.049).rotation.z=.27*s
  }
  dot(m,bark,0,0,0,.06,.182,.076);
  const light=bake(c,x,1.72,z),moth=bake(m,x,1.96,z);
  frames.push((t,p,f,cam)=>{
   light.visible=f.posts.includes(id);light.rotation.y=t;
   moth.quaternion.copy(cam.quaternion);
   moth.position.set(x+.618*sin(2*t),1.84+.24*cos(3.54*t),z+.58*cos(t*2));moth.scale.x=.62+.38*cos(16*t)
  })
 }
 if(id==='canopy'){
  for(const s of [-1,1])bar(base,bark,54+s*1.16,1.22,34,.135,2.58,.152);
  bar(base,wood,54,2.55,34,2.82,.16,.24);
  for(let i=-2;i<=2;i++){
   const c=group(),l=.968-.123*abs(i);
   tube(c,navy,0,-.24,0,.02,.44,.02);tube(c,brass,0,-.43-l*.5,0,.101,l,.101);
   tube(c,sun,0,-.46-l,0,.126,.094,.126);
   shape(c,crystal,mint,0,-.7-l,0,.084,.17,.084);
   const chime=bake(c,54+i*.384,2.53,34);
   frames.push((t,p,f)=>{chime.rotation.z=(f.chimes?.17:.055)*sin(t*3.2+i*.92)})
  }
 }
 if(id==='wood'){
  const bag=group();
  dot(bag,0xf1bc75,0,.51,0,.416,.532,.376);tube(bag,0xdd9754,0,.919,0,.223,.285,.225);
  tube(bag,bark,0,.849,0,.25,.063,.25);bar(bag,0xffeedc,0,.514,.355,.43,.287,.055);
  for(let i=-3;i<=3;i++)bar(bag,navy,.052*i,.52,.392,i%2?.015:.026,.192,.018);
  const sack=bake(bag,61,0,32);
  bar(base,wood,59,.67,15.89,.26,1.41,.28);
  const wheel=group();
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   bar(wheel,brass,.605*sin(a),.605*cos(a),0,.344,.11,.169).rotation.z=-a;
   if(i%2===0)bar(wheel,0x974832,.3*sin(a),.3*cos(a),0,.09,.59,.13).rotation.z=-a
  }
  tube(wheel,mint,0,0,0,.143,.29,.143).rotation.x=PI*.5;
  const turn=bake(wheel,59,1.122,16.1);
  for(const [r,y,c] of [[1.22,.12,0x597671],[1.028,.21,0x22b6b0],[.8,.22,0x85f1e4]])tube(base,c,32,y,46,r,.115,r);
  const flower=group();
  for(let i=0;i<12;i++){
   const a=i*tau/12,r=i%2?.14:.27;
   dot(flower,i%2?0xffc7d7:0xf174a9,sin(a)*r,.064,cos(a)*r,.131,.37,.14).rotation.set(cos(a)*r*3.36,0,-sin(a)*r*3.36)
  }
  dot(flower,sun,0,.32,0,.147);const lily=bake(flower,32,.47,46);
  frames.push((t,p,f)=>{
   sack.visible=f.trace!==2&&!p.field.cleared.includes(4);
   turn.rotation.z=f.water?-PI*.76:0;lily.position.y=.436+.049*sin(t*3.4);lily.rotation.y=t*.31
  })
 }
 return (t,p,cam)=>{for(const run of frames)run(t,p,p.wood.hollow,cam)}
};

// Extend the walking Oaklord rig at the shrine. The extra roots, leaf mantle
// and branching antlers follow their original joints through the encounter.
window.makeOakGuardian3=function(batch){
 const T=window.THREE,oak=window.makeWild3('Oaklord',false),body=oak.children[0],head=body.children[0];
 const fac=new T.IcosahedronGeometry(1),rod=new T.CylinderGeometry(.49,1,1,7),bud=new T.OctahedronGeometry(1);
 const up=new T.Vector3(0,1,0),colors=new Map(),{sin,cos,PI}=Math;
 const bark=0xa7622c,dark=0x60311f,straw=0xe19d47,lime=0xb9db43,fern=0x328935,deep=0x186442;
 function mesh(g,geo,c,x,y,z,w,h,d){
  if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,colors.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 function shoot(g,c,a,b,r){
  const A=new T.Vector3(...a),B=new T.Vector3(...b),v=B.clone().sub(A);
  const mid=A.lerp(B,.5);
  mesh(g,rod,c,mid.x,mid.y,mid.z,r,v.length(),r).quaternion.setFromUnitVectors(up,v.normalize())
 }
 const canopy=new T.Group(),roots=new T.Group();
 for(let i=0;i<15;i++){
  const a=i*PI*2/15,x=sin(a),z=cos(a),h=.31+.19*cos(3*a);
  mesh(canopy,fac,[deep,fern,lime,0x81b934][i%4],x*.581,h+.05,z*.514,.205,.132,.173);
  if(i%3===1)mesh(canopy,bud,0xf8c551,x*.67,h-.092,z*.553,.035,.074,.039);
  const u=[x*.288,-.434,z*.288],v=[x*.515,-.533,z*.515],w=[x*.711,-.713,z*.711];
  if(i%2){
   shoot(roots,dark,[x*.174,.12,z*.174],u,.085);
   shoot(roots,bark,u,v,.081);shoot(roots,straw,v,w,.042)
  }
 }
 for(const k of [-1,1]){
  const arm=body.children[k<0?1:2],m=new T.Group();
  if(arm?.isGroup){
   shoot(m,bark,[.112*k,-.08,-.061],[.33*k,-.155,-.028],.074);
   shoot(m,bark,[.33*k,-.155,-.028],[.54*k,.132,-.081],.064);
   for(let j=0;j<5;j++){
    mesh(m,fac,[deep,fern,lime,fern,0x8cbd32][j],k*(.206+j*.071),-.037+j*.034,.068*sin(j*4),.087,.103,.088)
   }
   arm.add(batch(m))
  }
  shoot(canopy,straw,[.046*k,.036,-.253],[.203*k,.105,-.197],.035);
  shoot(canopy,bark,[.172*k,.07,-.154],[.35*k,.18,-.277],.045);
  shoot(canopy,bark,[.35*k,.18,-.277],[.507*k,.347,-.365],.038);
  for(let i=0;i<4;i++){
   const x=.043+i*.049;
   shoot(canopy,i%2?bark:straw,[k*x,-.087,-.214+i*.009],[k*(x+.084),-.497+i*.095,-.31+i*.033],.047)
  }
  shoot(canopy,bark,[.431*k,.313,0],[.72*k,.554,0],.08);
  shoot(canopy,straw,[.705*k,.54,0],[.76*k,.765,-.072],.044);
  shoot(canopy,straw,[.705*k,.54,0],[.881*k,.663,0],.037);
  mesh(canopy,fac,lime,.786*k,.719,.015,.091,.064,.065)
 }
 mesh(canopy,bud,0xffcf63,0,.127,-.263,.046,.091,.026);
 mesh(roots,bud,0xffbb56,0,-.112,-.322,.118,.174,.064);
 mesh(roots,bud,0x61faca,0,-.112,-.356,.071,.123,.056);
 head.add(batch(canopy));body.add(batch(roots));return oak
};
;

// copper-land3.js
// Copper Heights. Clip the hiking lanes to their signed distances in the original
// chart. Rails cross the gaps at the same grade as the movement and gate logic.
window.makeCopper3=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,bank,tread,stride,bridges,pines,heights}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.028;
 let seed=147010;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 const spray=sheet(),glints=sheet(),clouds=sheet(),vapor=sheet(),sparks=sheet();
 function tile(x,z){
  const id=floor(x/6)+128*floor(z/6);
  if(!pieces.has(id))pieces.set(id,sheet());
  return pieces.get(id)
 }
 function tri(m,c,p,q,r){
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
 function crown(m,c,x,y,z,w,h,n=6){
  const ring=(i,s)=>[x+w*(s?.68:1)*sin(i*tau/n),y+h*.56*s,z+w*(s?.64:.955)*cos(i*tau/n)];
  for(let i=0;i<n;i++){
   quad(m,c,ring(i,0),ring(i+1,0),ring(i+1,1),ring(i,1));
   tri(m,c,ring(i,1),ring(i+1,1),[x-.085,y+h,z+.143])
  }
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  disk(m,c,x,y+h,z,r,r,n)
 }
 const grass=[
  [0x184d45,0x398958,0x4d9e53,0x6fb851,0xbada53],
  [0x703539,0xac492d,0xc55a32,0xda7133,0xffcb5b],
  [0x225653,0x298c68,0x399e70,0x4bad79,0x92df88],
  [0x303559,0x445187,0x4e6294,0x537cad,0x72c6cb]
 ];
 const clay=[0x874736,0xd38549,0xe19855,0xe8a961,0xffc86f];
 const stone=[0x453758,0x523f64,0x654667,0x774866,0x8b5153,0x995552,0xc3774b];
 const leaves=[
  [0x083e40,0x115747,0x147853,0x2da75a,0x84cd5b],
  [0x692c32,0x98382b,0xc44922,0xe75c26,0xffa347],
  [0x103550,0x125368,0x11756f,0x1a936f,0x6ac77a],
  [0x252953,0x293870,0x2c5c88,0x1d8298,0x73c5c0]
 ];
 const bark=0x6c3630,berry=0xe86239,amber=0xffb244,honey=0xffeb85,copper=0xb85834,
 steel=0x39435c,slate=0x262844,mint=0x62f9db,plank=0xc77a44;
 const biome=x=>x<18?0:x<40?1:x<63?2:3;
 const sample=(field,x,z)=>x<0||z<0||x>=W||z>=H?-20:field[(z*8+6)*stride+x*8+4];
 const grade=x=>49-(min(16,max(0,x-20))-min(12,max(0,x-43))+min(20,max(0,x-64)))*.5;
 const onRail=(x,z)=>x>=1&&x<=97&&abs(grade(x)-z)<2.35;
 const ponds=[[47,57,34/16,20/16,true],[51,71,43/16,31/16,true],[68,71,37/16,26/16,false]];
 const pond=(x,z)=>ponds.some(([a,b,w,d])=>((x-a)/w)**2+((z-b)/d)**2<1.26);
 // Rectangular girder spanning any two 3D points. Narrow beams double as
 // suspension cables and handrails, with one brighter face to catch the sun.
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
 function surface(m,col,a){
  for(let i=2;i<a.length;i++)tri(m,col,at(a[0]),at(a[i-1]),at(a[i]))
 }
 // The lip and lower layers share endpoints across adjacent triangles.
 // A thin copper seam folds around the cliffs along two undulating heights.
 function strata(p){
  const [x,z]=p,f=sin(x*.68+z*.52),q=cos(z*.91-x*.57),d=.38*f+.17*q;
  const u=.11*sin(x*2.11+z*.81),v=.12*cos(x*.63-z*1.56);
  return [at(p),at(p,-.138),at(p,-.34+.055*q),
    [x+u,-1.58+d,z+v],[x+u,-1.76+d-.043*f,z+v],
    [x+u*2,-3.62+d*.72,z+v*2],[x-u,-5.72+1.19*d,z-v],
    [x,-11.6,z]]
 }
 function shore(m,a,b,g){
  const u=strata(a),v=strata(b),n=1+floor(random()*3);
  const colors=[g[3],g[0],stone[n+2],n===1?0xce6144:0xe68446,stone[n+1],stone[n-1],0x31335c];
  for(let i=0;i<colors.length;i++)quad(m,colors[i],u[i],v[i],v[i+1],u[i+1])
 }
 function patch(m,p,a,b,c){
  if(a[2]<=0&&b[2]<=0&&c[2]<=0)return;
  const s=clip([a,b,c],2,true),x=a[0],z=a[1],g=grass[p];
  if(s.length<3)return;
  const sun=sin(x*.832+z*.42)+cos(z*.76-x*.32)+.66*random();
  const shade=sun<-.785?1:sun>1.36?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];
   if(!v[2]&&!u[2])shore(m,v,u,g)
  }
  surface(m,g[shade],clip(s,3,false));
  const path=clip(s,3,true);
  surface(m,clay[p===1?min(shade+1,4):shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],q=.109/max(.005,hypot(dx,dz));
   const side=p=>[p[0]+dz*q,Y+.003,p[1]-dx*q];
   quad(m,clay[0],at(v,Y+.003),side(v),side(u),at(u,Y+.003))
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,sample(bank,x,z)+.5,sample(tread,x,z)+1.45]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const m=tile(x,z),p=biome(x),g=grass[p];
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  if((x+z)%2){patch(m,p,a,b,c);patch(m,p,c,d,a)}else{patch(m,p,b,c,d);patch(m,p,d,a,b)}
  if(c[2]<5||onRail(x,z)||pond(x,z))continue;
  const u=x+.41*(random()-.5),v=z+.41*(random()-.5);
  if(c[3]>0){
   if(random()<.58){
    const h=Y+.006,w=.082+random()*.153;
    quad(m,random()<.59?clay[4]:clay[1],[u-w,h,v],[u-w+.047,h,v+.09],[u+w,h,v+.08],[u+w+.043,h,v])
   }
   if(random()<.29)tri(m,choice([amber,g[2],g[4]]),[u+.21,.039,v-.16],[u+.28,.041,v-.05],[u+.36,.043,v-.11]);
   continue
  }
  if(random()<.66){
   const t=random()*tau,s=.14+random()*(c[3]<-12?.37:.16);
   for(let k=0;k<4;k++){
    const a=t+1.57*k,dx=s*sin(a),dz=s*cos(a);
    tri(m,k%2?g[4]:k?g[0]:g[3],[u-.19*dz,Y,v+.19*dx],[u+.24*dz,Y,v-.24*dx],
        [u+dx,Y+s*(.47+random()*.71),v+dz])
   }
   if(random()<.14){
    const h=s+.12;
    tri(m,g[0],[u-.031,Y,v],[u+.031,Y,v],[u,h,v]);
    mound(m,choice([0xffec98,0xff7053,0xc3f5ff,0xffa53a,0xee91d3]),u,h-.056,v,.137,.132,.127,5);
    mound(m,honey,u,h+.055,v,.054,.068,.051,4)
   }
  }else if(c[2]<12&&random()<.34)mound(m,choice(stone),u,.012,v,.25,.23,.28,5)
 }
 // Conifers respect the original blocked tiles. Leave room around buildings
 // and avoid placing foliage in the path of the moving cables or turbines.
 const oreBeds=[[46,12],[49,16],[43,20],[56,18],[61,28],[49,37],[36,52],[26,78],[43,61]];
 const glassBeds=[[66,10],[69,14],[72,24],[65,30],[81,26],[71,35],[76,51],[82,58],[89,29],[93,45]];
 const reserve=[
  ...[[9,35],[28,73],[57,32],[88,51]].map(([x,z])=>[x,z-1,3.4,2.15]),
  ...[[25,15],[30,8],[34,16],[83,19],[78,11],[94,19]].map(([x,z])=>[x,z-.5,1.95,1.68]),
  ...[[4,16],[21,66],[80,72],[89,24]].map(([x,z])=>[x,z-1,2.42,2.1]),
  ...oreBeds.concat(glassBeds).map(([x,z])=>[x,z,1.86,1.19]),
  [5,45,4.85,1.92],[92,33,4.85,1.92],[11,25,1.62,1.65]
 ];
 for(const [x,z,s] of pines){
  if(onRail(x,z)||pond(x,z)||reserve.some(([a,b,w,d])=>abs(x-a)<w&&abs(z-b)<d))continue;
  const b=sheet(),p=biome(x),g=leaves[p],m=tile(x,z),h=s*(3.45+.78*random());
  disk(m,grass[p][0],x,.039,z,s*.577,s*.453,7);
  rod(b,bark,0,0,0,.22*s,h*.694,.126*s);
  for(let i=0;i<3;i++){
   const r=s*(1.03-i*.184),y=h*(.184+i*.199);
   mound(b,g[i],0,y,0,r,-.103*h,r,7);
   mound(b,g[i+1],0,y,0,r,.46*h,r,7);
   if(i===2)mound(b,g[4],0,y+.17*h,0,r*.662,.31*h,r*.662,7)
  }
  landmark(shape([b]),x,z,s*2.14,s*2.14,h*1.07)
 }
 for(const group of [oreBeds,glassBeds])for(const [x,z] of group){
  const b=sheet(),ore=group===oreBeds;
  const col=ore?[0x733744,0xbb613c,0xec7841,0xffc554]:[0x383268,0x6153aa,0x8278ec,0x92ecff];
  for(let i=0;i<5;i++){
   const k=i-2,dx=.458*k,dz=.19*sin(i*2),h=(2.17-.49*abs(k))*(.91+.2*random()),r=.265+.084*random();
   const end=(j,t)=>[dx+k*t*.15+r*sin(j*1.047),.72*h*t,dz+r*cos(j*1.047)];
   for(let j=0;j<6;j++){
    quad(b,col[j===0?3:j%3],end(j,0),end(j+1,0),end(j+1,1),end(j,1));
    tri(b,col[j%2?2:3],end(j,1),end(j+1,1),[dx+k*.206,h,dz])
   }
   mound(b,col[0],dx,.01,dz,.534,.51,.459,6)
  }
  landmark(shape([b]),x,z,3.04,1.26,2.5)
 }
 // A continuous brass-capped track with wooden sleepers. The steel starts
 // flush with each timber platform so feet and shadows stay at rail level.
 const rail=(x,y,z)=>[x,y,grade(x)+z];
 function strip(m,c,x,u,z,d,h){
  quad(m,c,rail(x,h,z),rail(x,h,d),rail(u,h,d),rail(u,h,z))
 }
 for(const center of bridges){
  const z=grade(center),m=tile(center,z);
  for(let i=0;i<24;i++){
   const x=center-3+i/4;
   strip(m,0x543443,x,x+.25,-2.05,2.05,.033);
   strip(m,choice([0xa84e33,0xb65c34,0xc0653c,0xd77339]),x+.015,x+.238,-2,2,.045);
   strip(m,0xe7914c,x+.017,x+.061,-2,2,.048);
   for(const s of both){
    const d=s*1.991;
    quad(m,0x784243,rail(x,.049,d),rail(x,-.24,d),rail(x+.25,-.24,d),rail(x+.25,.049,d));
    if(!(i%2))strip(m,0xffd469,x+.095,x+.172,s*1.47,s*1.59,.051)
   }
  }
  // Exposed girders, truss braces and lantern posts below and above deck.
  for(const s of both){
   const point=(x,h,d=1.84)=>rail(center+x,h,d*s);
   for(let i=0;i<6;i++){
    const x=i-3;
    girder(m,point(x,-.174),point(x+1,-1.284),.091,steel,copper);
    girder(m,point(x,-1.284),point(x+1,-.174),.091,steel,berry);
    girder(m,point(x,-1.31),point(x+1,-1.31),.128,steel,copper,.117);
    if(i>0&&i<5){
     girder(m,point(x,.721),point(x+1,.721),.067,0x743944,amber,.061);
     girder(m,point(x,.388),point(x+1,.388),.034,copper,0xffb266,.045)
    }
   }
   for(let i=-2;i<=2;i++){
    const end=abs(i)===2,x=center+(end?.798*i:i),b=grade(x)+s*1.84;
    rod(m,steel,x,-1.336,b,end?.127:.073,end?2.068:2.138,end?.124:.061,5);
    rod(m,plank,x,.095,b,end?.154:.094,.434,end?.137:.091,5);
    if(!end)continue;
    rod(m,copper,x,-7.5,b,.336,6.12,.237,6);
    rod(m,slate,x,.65,b,.19,.09,.20,6);
    rod(m,0xffea9b,x,.74,b,.143,.221,.156,6);
    rod(m,slate,x,.961,b,.172,.077,.186,6);
    mound(m,0xcc6839,x,1.038,b,.205,.089,.207,6)
   }
  }
 }
 for(let x=2;x<96;x++){
  const m=tile(x,grade(x));
  strip(m,0x68454c,x,x+1,-.868,.868,.052);
  for(let i=0;i<3;i++){
   const p=x+i/3;
   strip(m,0x442f3f,p+.039,p+.297,-.908,.908,.056);
   strip(m,choice([0x985039,0xac5a3d,0xb66643]),p+.051,p+.274,-.854,.854,.061);
   strip(m,plank,p+.055,p+.09,-.854,.854,.063);
   for(const s of both){
    if(i%2===0)strip(m,amber,p+.132,p+.226,s*.653,s*.749,.071);
    if(random()<.5&&abs(grade(p)-round(grade(p)))<.42){
     strip(m,0x8a5d57,p+.06,p+.194,s*.872,s*.96,.055)
    }
   }
  }
  for(const s of both){
   strip(m,0x30354c,x,x+1,s*.46,s*.676,.072);
   strip(m,0x7e94ac,x,x+1,s*.498,s*.625,.079);
   strip(m,0xe8eddf,x,x+1,s*.512,s*.566,.083)
  }
 }
 // Electrical transmission wires. Each light follows a catenary span.
 const wires=[];
 for(const [u,,v] of heights.wires){
  const x=max(11,(u-8)/16),end=min(87,(v-8)/16);
  if(end<=x)continue;
  const wire=(f,i)=>[x+(end-x)*f,4.44+.267*i-(end-x)*.203*f*(1-f),grade(x)+(grade(end)-grade(x))*f-2.43];
  const m=sheet();
  const mast=(p)=>{
   const t=sheet();
   rod(t,slate,0,0,0,.164,4.73,.106,5);
   rod(t,copper,0,.14,0,.205,1.15,.177,6);
   for(const h of [.12,1.26,3.8])rod(t,amber,0,h,0,.211,.136,.208,6);
   girder(t,[0,4.18,-.52],[0,4.18,.52],.086,steel,berry,.084);
   for(let i=0;i<3;i++)rod(t,i%2?mint:0x138b85,0,4.29+i*.127,0,.177,.097,.184,6);
   rod(t,honey,0,4.733,0,.164,.272,.1,6);
   mound(t,steel,0,5,0,.129,.109,.129);
   landmark(shape([t]),p,grade(p)-2.43,.54,1.01,5.19)
  };
  mast(x);if(end===87)mast(end);
  for(const s of [0,1])for(let j=0;j<7;j++){
   const a=wire(j/7,s),z=wire((j+1)/7,s);
   girder(m,a,z,s?.025:.021,s?slate:0xb65a39,s?steel:amber);
   if(!s&&j%2)girder(m,a,wire(j/7,1),.017,slate)
  }
  const idx=sparks.v.length/3;
  for(let i=0;i<4;i++)tri(sparks,i===0?0xfaffc4:0x63ffdd,[0,0,0],[0,0,0],[0,0,0]);
  const span=shape([m]),samples=[];
  for(let j=0;j<=24;j++)samples.push(new T.Vector3(...wire(j/24,.5)));
  dynamic.add(span);
  wires.push({wire,idx,span,samples,delay:random(),speed:2.45/(end-x)})
 }
 // Storm glass and copper springs share the positions of their chart pools.
 for(const [x,z,w,d,hot] of ponds){
  const m=tile(x,z);
  disk(m,steel,x,.046,z,w+.138,d+.148,18);
  disk(m,0x2ea7af,x,.062,z,w,d,18);
  disk(m,hot?0x65e6d7:0x56d1e3,x,.072,z,w-.212,d-.132,18);
  disk(m,hot?0x2ebbb2:0x258eb5,x,.078,z,w-.392,d-.336,18);
  for(let i=0;i<26;i++){
   const a=i*tau/26,u=x+w*sin(a),v=z+d*cos(a),r=.139+.179*random();
   crown(m,choice([0x514667,0x706184,0x5b7396,0x586996]),u,.045,v,r+.053,r+.083,5);
   if(i%2){
    const f=random()*.637,p=x+sin(a)*w*f,q=z+cos(a)*d*f;
    tri(glints,0xc4fff2,[p-.24,.09,q],[p-.24,.09,q+.066],[p+.239,.09,q+.013])
   }
  }
 }
 const streams=[],steam=[];
 for(const [a,b,v] of heights.falls){
  const x=(a-8)/16,z=(b-12)/16,ledge=x===51,h=ledge?2.9+v/29:1.8+v/43,low=ledge?.09:-9.5;
  const t=sheet();
  // Tall, tapering stone outcrops at the fault lines feed the cloud falls.
  for(let i=-4;i<=4;i++){
   const dx=.41*i,k=h-.015-.192*abs(i)+random()*.32;
   const y=ledge?0:-11;
   rod(t,choice(stone.slice(0,4)),dx,y,-.11,.61,k-y,.483,5);
   rod(t,choice([0x187062,0x23947a,0x148785]),dx,k,-.11,.481,.21,.512,5);
   if(abs(i)===4){
    mound(t,0x115e56,dx,k+.137,-.13,.523,1.392,.549,6);
    mound(t,0x27955a,dx,k+.681,-.126,.414,1.18,.415,6)
   }
  }
  for(let j=-6;j<=6;j++){
   const top=h+.21-.019*abs(j),u=.163*j,d=.54+.087*sin(j*1.18);
   const bottom=ledge?1.286:.76;
   const c=choice([0x299eaa,0x31b6c5,0x20aabc,0x53d7d9]);
   quad(t,c,[u-.117,top,-.27],[u-.116,top,d],[u+.111,top,d],[u+.11,top,-.27]);
   quad(t,c,[u-.116,top,d],[u-.117,low,bottom],[u+.11,low,bottom],[u+.111,top,d]);
   quad(t,0x91fff4,[u-.027,top,d+.029],[u-.027,low,bottom+.033],[u+.023,low,bottom+.033],[u+.021,top,d+.029]);
   if(ledge)mound(t,0xbcfff7,u,.079,bottom,.236,.255,.387,5);
   const idx=spray.v.length/3;
   tri(spray,mint,[0,0,0],[0,0,0],[0,0,0]);
   tri(spray,0xf4ffe7,[0,0,0],[0,0,0],[0,0,0]);
   streams.push({x:x+u,z:z+d,top,low,delta:bottom-d,idx,seed:random()})
  }
  const body=landmark(shape([t]),x,z,3.83,2.054,h+1.42);
  for(const a of streams.slice(-13))a.body=body
 }
 for(const [x,z,w,d,hot] of ponds)if(hot)for(let i=0;i<14;i++){
  const idx=vapor.v.length/3;
  for(let j=0;j<2;j++)tri(vapor,j?0xedfaff:0xc8fff2,[0,0,0],[0,0,0],[0,0,0]);
  steam.push({x:x+(random()-.5)*w*1.3,z:z+(random()-.5)*d,idx,seed:random()})
 }
 // Cloud deck and the ridges on the horizon. Towers under the cloud deck
 // descend farther than the visible canyon floor, even at steep camera angles.
 const horizon=sheet(),haze=sheet();
 quad(haze,0x638cca,[-76,-10.87,-74],[-76,-10.87,164],[183,-10.87,164],[183,-10.87,-74]);
 function peak(x,z,width,height){
  const y=-11.3,n=8;
  const tip=[x+random()*width*.493,y+height,z+random()*width*.47];
  const pt=i=>[x+width*sin(i*tau/n),y,z+width*.93*cos(i*tau/n)];
  const ice=i=>pt(i).map((v,k)=>v+(tip[k]-v)*(.74+.044*sin(i*PI*.75)));
  for(let i=0;i<n;i++){
   quad(horizon,choice([0x4565a3,0x5b82b5,0x4588a4,0x567aae]),pt(i),pt(i+1),ice(i+1),ice(i));
   tri(horizon,i%2?0xc5eafa:0xa1d2f0,tip,ice(i),ice(i+1))
  }
 }
 for(let i=0;i<14;i++)for(const s of both){
  const q=i*9.214-7,sx=s*(64+random()*11),sz=s*(58+random()*9);
  peak(q,43+sz,9+random()*6,16+17*random());
  peak(49+sx,q,8+random()*6,17+16*random())
 }
 for(let i=0;i<42;i++){
  const x=1+random()*97,z=1+random()*84;
  if(sample(bank,round(x),round(z))<-76)peak(x,z,3.2+random()*3.25,7.85+3*random())
 }
 for(let i=0;i<296;i++){
  const x=random()*136-19,z=random()*116-14,y=-10.22+random()*1.97;
  const r=2.6+random()*4.8;
  crown(clouds,choice([0x8bcbea,0x99ceec,0xb7e2f5]),x,y,z,r,r*.45,7);
  if(i%2===0)crown(clouds,0xd9eff8,x+.4*r,y+.074*r,z-.07*r,r*.588,r*.473,6)
 }
 for(const [a,b] of heights.mist){
  const x=(a-8)/16,z=(b-12)/16;
  const r=random()*2.5+1.18;
  crown(clouds,0xe2f8fb,x,-6.3+random()*2.19,z,r,r*.52,7)
 }
 // The kite posts mark the exposed southern ledges in the original map.
 const kites=[];
 for(const [x,z] of [[65,68],[73,73],[72,59],[10,69],[94,55]]){
  const m=sheet(),b=sheet(),s=x<70?-1:1;
  const direction=x===10?1:-1,offset=.385;
  const u=x+offset*s,w=z+offset*direction;
  rod(m,bark,0,-.64,0,.102,2.12,.094);
  rod(m,amber,0,1.42,0,.137,.238,.116);
  const post=landmark(shape([m]),u,w,.25,.25,1.692);
  girder(b,[0,0,0],[.39*s,2.24,.648],.018,steel);
  girder(b,[.39*s,2.24,.648],[1.67*s,4.49,1.243],.018,steel);
  const center=[1.67*s,4.49,1.243],points=[[1.67*s,5.63,1.21],[2.47*s,4.75,1.13],[1.67*s,3.51,1.05],[.89*s,4.75,1.13]];
  for(let j=0;j<4;j++)tri(b,[0xffca47,0x0e958f,0xef475b,0xfff593][j],center,points[j],points[(j+1)%4]);
  for(let j=0;j<5;j++){
   const k=1.67*s-.29*s*j-.061;
   tri(b,j%2?amber:berry,[k,3.51-.177*j,1.05],[k-.42*s,3.231-.177*j,1.05],[k-.364*s,3.69-.177*j,1.12])
  }
  const kite=shape([b],true);
  kite.position.set(u,1.597,w);dynamic.add(kite);
  kites.push({kite,post,mid:new T.Vector3(...center),testPoint:new T.Vector3()})
 }
 base.add(shape([...pieces.values(),horizon]));pieces.clear();
 const sky=shape([haze],true),mist=shape([clouds],true),shine=shape([glints],true);
 const plume=shape([vapor],true),foam=shape([spray],true),electric=shape([sparks],true);
 dynamic.add(sky,mist,shine,plume,foam,electric);
 plume.frustumCulled=foam.frustumCulled=electric.frustumCulled=false;
 const flow=foam.geometry.attributes.position,air=plume.geometry.attributes.position,light=electric.geometry.attributes.position;
 // A camera orbit may pass between a pair of overhead wires. Cull only
 // the individual crossing span when it would mask the Seeker.
 const test=new T.Vector3();
 function obscures(cam,samples){
  if(!cam?.matrixWorldInverse)return false;
  for(const v of samples){
   test.copy(v).applyMatrix4(cam.matrixWorldInverse);
   if(test.z<.6&&test.z>-7.2&&abs(test.x)<.41&&abs(test.y-test.z*.078)<.54)return true
  }
  return false
 }
 return function update(t,progress,cam,film){
  const state=progress.roads.copper,fault=state.trace===2&&!state.clear||film?.kind==='copperClear'&&film.age<1.58;
  mist.position.set(1.45*sin(.287*t),.1*sin(.59*t),.51*cos(.347*t));
  shine.position.set(.236*sin(1.13*t),.002*sin(2*t),.14*cos(1.87*t));
  for(const {kite:k,post,mid,testPoint} of kites){
   k.rotation.y=.59*sin(t*.881+k.position.z)+.19;
   k.rotation.z=.165*sin(t*1.91+k.position.x);
   k.rotation.x=.12*cos(t*1.62+k.position.x);
   k.updateMatrix();
   testPoint.copy(mid).applyMatrix4(k.matrix);
   k.visible=post?.visible!==false&&(!cam?.position||testPoint.distanceToSquared(cam.position)>3.56)
  }
  for(const {idx:i,wire,span,samples,delay,speed} of wires){
   span.visible=!obscures(cam,samples);
   const f=(t*speed+delay)%1;
   const [x,y,z]=wire(f,0),r=.099*(.66+.34*sin(PI*f));
   if(!span.visible||fault&&x>75){
    for(let j=0;j<12;j++)light.setXYZ(i+j,x,-17,z);continue
   }
   for(let j=0;j<4;j++){
    const a=j*PI*.5,k=i+j*3;
    light.setXYZ(k,x-.237,y,z);
    light.setXYZ(k+1,x+r,y+r*sin(a),z+r*cos(a));
    light.setXYZ(k+2,x+r,y+r*cos(a),z-r*sin(a))
   }
  }
  light.needsUpdate=true;
  for(const {x,z,top,low,delta,idx:i,seed,body} of streams){
   if(body?.visible===false){
    for(let j=0;j<6;j++)flow.setXYZ(i+j,x,-19,z);
    continue
   }
   const f=(t*(low>0?.912:.655)+seed)%1,a=f*f;
   const y=top-.107-a*(top-low-.53),d=z+.05+delta*a;
   flow.setXYZ(i,x-.066,y,d);flow.setXYZ(i+1,x+.076,y,d);flow.setXYZ(i+2,x-.03,y-.48,d+.064);
   const e=x+.415*sin(seed*18)*f,g=z+delta+.29*f,v=low+.136+1.7*f*(1-f);
   flow.setXYZ(i+3,e-.089,v,g);flow.setXYZ(i+4,e+.097,v,g);flow.setXYZ(i+5,e,v+.151,g+.064)
  }
  flow.needsUpdate=true;
  for(const {x,z,idx:i,seed} of steam){
   const f=(t*.594+seed)%1,y=.118+1.69*f,r=.138*sin(f*PI),v=x+.278*sin(f*4.16+z),u=z+.165*cos(1.71*t+seed);
   air.setXYZ(i,v-r,y,u);air.setXYZ(i+1,v+r,y,u);air.setXYZ(i+2,v,y+2*r,u);
   air.setXYZ(i+3,v,y,u-r);air.setXYZ(i+4,v,y,u+r);air.setXYZ(i+5,v,y+2*r,u)
  }
  air.needsUpdate=true
 }
};
;

// copper-props.js
// Copper Heights. All objects are placed in the same tile coordinates as the rail map.
window.makeCopperProps=function(base,{world,batch,dynamic,landmark,engine}){
 const T=window.THREE,{sin,cos,PI,abs,max,min,floor}=Math,tau=PI*2,both=[-1,1];
 const ink=0x212035,coal=0x293149,iron=0x394c69,slate=0x66809c,steel=0xc4d9dc,white=0xfff7dc,
    wine=0x653043,rust=0x904336,cu=0xc0693c,penny=0xe48949,apricot=0xffac64,brass=0xffb634,sun=0xffea7b,
    pine=0x124a56,sea=0x127780,jade=0x19b0a0,mint=0x61ffe0,frost=0xbcfffd,red=0xe83540;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),point=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map();
 const up=new T.Vector3(0,1,0),anim=[],steam=[];
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
 }
 function piece(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),knob=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,point,c,...args);
 function tube(g,c,x,y,z,r,h,top=1,n=8){
  const key=top+'_'+n;
  if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(top,1,1,n));
  return piece(g,tubes.get(key),c,x,y,z,r,h,r)
 }
 function beam(g,c,x,y,z,u,v,w,d,e=d){
  const a=new T.Vector3(u-x,v-y,w-z),o=box(g,c,.5*(x+u),.5*(y+v),.5*(w+z),d,a.length(),e);
  o.quaternion.setFromUnitVectors(up,a.normalize());return o
 }
 function move(g,x,y,z){const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m}
 function disc(g,c,x,y,z,r,h=.055,n=12){tube(g,c,x,y,z,r,h,1,n).rotation.x=PI*.5}
 function shaft(g,c,x,y,z,r,h,n=12){tube(g,c,x,y,z,r,h,1,n).rotation.z=PI*.5}
 function lamp(g,x,y,z,col=sun,r=.17){
  tube(g,iron,x,y-r*.83,z,r*1.16,r*.34);
  tube(g,col,x,y,z,r,r*1.48);
  tube(g,pine,x,y+r*.98,z,r*1.4,r*.53,.42);
  tube(g,brass,x,y+1.32*r,z,.32*r,.39*r)
 }
 function shutter(g,x,y,z,r){
  box(g,ink,x,y,z,r*1.96,r*2.14,.099);
  box(g,brass,x,y,z+.054,r*1.62,r*1.92,.044);
  box(g,sun,x,y+.108,z+.079,r*1.52,r*1.32,.017);
  box(g,white,x-r*.43,y+r*.41,z+.092,r*.46,r*.65,.025);
  box(g,rust,x,y,z+.102,.078,r*1.93,.03);
  box(g,rust,x,y+r*.04,z+.102,r*1.72,.064,.037);
  box(g,penny,x,y-r*1.1,z+.019,2.22*r,.114,.27)
 }
 // Station decking, with open edges for the hiking trails that flank the tracks.
 function platform(a,b,z){
  const x=(a+b)*.5,w=b-a+1,n=Math.round(w*2.5);
  box(base,wine,x,-.192,z,w,.346,4.48);
  for(let i=0;i<n;i++)box(base,i%3?penny:cu,a-.5+(i+.5)*w/n,-.062,z,w/n-.012,.204,4.38);
  for(const s of both){
   box(base,rust,x,-.12,z+2.18*s,w,.267,.154);
   box(base,brass,x,.023,z+2.18*s,w,.045,.17);
   for(let k=0;k<5;k++)box(base,iron,x+w*(k-2)*.223,-.532,z+1.93*s,.34,1.02,.35);
   // The boarding stripe is flush with the sleepers.
   for(let i=0;i<w;i++)box(base,sun,a+i,.046,z+s*1.445,.72,.01,.097)
  }
 }
 if(!engine){platform(2,9,49);platform(88,96,37)}
 // Opposing engines are parked on a siding behind each platform.
 function locomotive(x,z,dir){
  const g=group();if(dir<0)g.rotation.y=PI;
  if(!engine){
   box(base,coal,x,-.215,z,8.94,.502,2.34);
  for(let i=-8;i<=8;i++)box(base,rust,x+i*.507,.049,z,.218,.035,1.98);
  for(const s of both)box(base,slate,x,.083,z+s*.723,8.96,.097,.107);
  }
  const crank=[];
  box(g,ink,0,.647,0,7.76,.498,1.309);
  box(g,sea,-.05,1.161,0,7.559,.379,1.745);
  box(g,brass,-.05,1.344,0,7.64,.082,1.815);
  // Driver, coupling rod and hubs.
  for(const s of both){
   const v=group(g);if(s<0)v.rotation.y=PI;
   const link=engine?group():v;
   for(const u of [-2.935,-1.467,0,1.467,2.935]){
    const v=group();
    disc(v,coal,u,.728,.707,.673,.246,14);
    disc(v,cu,u,.728,.834,.562,.051);
    disc(v,iron,u,.728,.867,.461,.031);
    for(let i=0;i<4;i++)box(v,penny,u,.728,.892,.106,.947,.034).rotation.z=i*PI*.25;
    disc(v,brass,u,.728,.927,.161,.099,8);
    disc(v,steel,u,.728,.983,.073,.036,6);
    if(engine){
     for(const obj of v.children){obj.position.x-=u;obj.position.y-=.728}
     const tire=batch(v);tire.position.set(u*s,.728,0);tire.rotation.y=s<0?PI:0;
     crank.push(tire);engine.add(tire)
    }else{v.rotation.y=s<0?PI:0;g.add(v)}
   }
   box(link,rust,0,.576,1.016,5.902,.152,.061);
   box(link,apricot,0,.579,1.054,5.818,.053,.034);
   if(engine){
    const bar=batch(link);bar.rotation.y=s<0?PI:0;bar.userData.rod=true;
    crank.push(bar);engine.add(bar)
   }
   box(v,steel,0,1.102,.881,7.687,.046,.081)
  }
  // Copper-banded boiler.
  shaft(g,iron,1.128,1.989,0,.769,4.223);
  for(const u of [-.797,.292,1.659,2.945]){
   shaft(g,rust,u,1.989,0,.803,.228);shaft(g,penny,u+.02,1.989,0,.838,.133)
  }
  for(const s of both){
   shaft(g,brass,1.117,2.079,s*.87,.041,4.137,6);
   for(const u of [-.797,.292,1.659,2.945])box(g,cu,u,2.069,s*.83,.079,.083,.11)
  }
  shaft(g,coal,3.316,2,0,.794,.292);shaft(g,cu,3.505,2,0,.66,.135);
  shaft(g,ink,3.593,2,0,.53,.109);shaft(g,brass,3.669,2,0,.259,.162);
  shaft(g,white,3.772,2,0,.204,.057);
  for(let i=0;i<8;i++)knob(g,brass,3.591,2+sin(i*.7854)*.592,cos(i*.7854)*.592,.066);
  tube(g,coal,2.091,3.009,0,.287,.761,1.21);
  tube(g,rust,2.091,3.379,0,.409,.216,1.31);
  tube(g,penny,2.091,3.491,0,.565,.136);
  tube(g,brass,2.091,3.588,0,.595,.084);
  tube(g,ink,2.091,3.644,0,.471,.031);
  tube(g,cu,-.114,2.826,0,.282,.36);
  knob(g,brass,-.114,2.987,0,.311,.237,.311);
  for(let i=-4;i<=4;i++)beam(g,i%2?cu:brass,3.408,1.249,.178*i,4.094,.275,.24*i,.094);
  box(g,iron,4.087,.273,0,.178,.109,2.023);
  for(const s of both)lamp(g,3.595,1.538,.706*s,0xffc744,.146);
  // Enclosed cab with a curved mint roof and a lit compartment.
  box(g,pine,-2.371,2.252,0,2.743,1.897,1.78);
  for(const s of both){
   const v=group(g,-2.371,0,s*.905);if(s<0)v.rotation.y=PI;
   box(v,sea,0,2.393,0,2.611,1.438,.085);
   box(v,penny,0,1.596,0,2.751,.17,.117);
   for(const u of [-.609,.609])shutter(v,u,2.397,.074,.473);
   for(const u of [-1.273,1.273])box(v,cu,u,2.434,.075,.124,1.723,.123)
  }
  const v=group(g,-3.746,0,0);v.rotation.y=-PI*.5;shutter(v,0,2.448,.027,.533);
  box(g,jade,-2.395,3.229,0,3.13,.222,2.164);
  box(g,mint,-2.395,3.303,0,3.14,.049,2.172);
  for(const s of both)box(g,sea,-2.395,3.459,.461*s,3.075,.119,1.131).rotation.x=s*.245;
  if(engine){
   engine.add(batch(g));engine.userData.roll=distance=>{
    const a=-distance/.673;
    for(const m of crank){
     if(m.userData.rod)m.position.set(.22*sin(a),.152-.22*cos(a),0);
     else m.rotation.z=m.rotation.y===0?a:-a
    }
   };return
  }
  const train=landmark(g,x,z,8.23,2.03,3.749);
  steam.push([x+dir*2.091,3.703,z,train,.454])
 }
 if(engine)return locomotive(0,0,1);
 locomotive(5,45.849,1);locomotive(92,33.849,-1);
 // Fully rigged, counterbraced towers. Moving rotors obey landmark clipping.
 function tower(x,z,wind){
  const g=group();
  box(g,iron,0,.135,0,2.513,.407,1.686);
  for(let i=0;i<5;i++){
   const a=1-.137*i,b=a-.137,y=.29+i*1.028;
   box(g,cu,0,y,0,2*a+.242,.148,a*1.24+.233);
   for(const s of both){
    const l=a*.62*s,d=b*.62*s;
    beam(g,brass,s*a,y,l,s*b,y+1.028,d,.154);
    beam(g,penny,-s*a,y,l,-s*b,y+1.028,d,.151);
    beam(g,cu,-a,y,l,b,y+1.028,d,.109);
    beam(g,cu,a,y,l,-b,y+1.028,d,.109);
    beam(g,pine,a*s,y,l,b*s,y+1.028,-d,.083)
   }
  }
  box(g,iron,0,5.45,0,1.136,.233,1.065);
  if(wind){
   disc(g,sea,0,5.788,0,.49,1.38);
   const blade=group();
   for(let i=0;i<3;i++){
    const wing=group(blade);wing.rotation.z=tau*i/3;
    box(wing,iron,0,.388,0,.198,.782,.164);
    beam(wing,white,0,.542,0,.363,2.323,0,.307,.108);
    beam(wing,penny,.349,2.29,0,.403,2.612,0,.302,.108);
    beam(wing,steel,.4,2.596,0,.44,2.87,0,.242,.09)
   }
   disc(blade,cu,0,0,.041,.415,.304);disc(blade,brass,0,0,.202,.267,.159);
   const hub=landmark(g,x,z-.484,2.277,1.735,7.99),rotor=move(blade,x,5.788,z+.344);
   anim.push(t=>{rotor.visible=hub?.visible!==false;rotor.rotation.z=.34*x-t*1.737})
  }else{
   box(g,cu,0,6.41,0,.206,1.912,.199);
   for(let i=0;i<3;i++){
    const y=5.714+i*.525,r=1.394-i*.35;
    box(g,iron,0,y,0,2*r,.169,.324);
    for(const s of both){
     for(let j=0;j<3;j++)tube(g,j===2?mint:jade,r*s,y+.103+j*.11,0,.213,.069)
    }
   }
   lamp(g,0,7.361,0);landmark(g,x,z-.484,2.343,1.735,7.83)
  }
 }
 for(const [x,z] of [[25,15],[30,8],[34,16],[94,19]])tower(x,z,true);
 for(const [x,z] of [[83,19],[78,11]])tower(x,z,false);
 // Service houses and the foundry share the same copper framework.
 function workshop(x,z,bell){
  const g=group();
  box(g,iron,0,.03,0,5.008,.591,3.048);
  box(g,cu,0,1.456,0,4.759,2.315,2.731);
  for(const s of both){
   const f=group(g,0,0,s*1.361);if(s<0)f.rotation.y=PI;
   for(let i=0;i<7;i++)box(f,i%2?0xb96138:cu,0,.46+.312*i,0,4.674,.265,.082);
   for(const u of both){
    box(f,wine,u*2.176,1.419,0,.238,2.441,.308);
    box(f,penny,u*2.176,1.419,.16,.142,2.443,.042);
    shutter(f,u*1.416,1.435,.09,.482)
   }
   box(f,ink,0,1.19,.056,1.199,1.87,.134);
   box(f,pine,0,1.179,.12,1.009,1.756,.092);
   box(f,sea,0,1.524,.184,.817,.765,.073);
   gem(f,mint,0,1.524,.238,.25,.268,.046);
   knob(f,brass,.348,1.072,.196,.093);
   box(f,steel,0,.176,.158,1.651,.3,.429);
   box(f,brass,0,2.403,.163,4.668,.08,.099);
   const v=group(g,s*2.387,0,0);v.rotation.y=s*PI*.5;
   shutter(v,0,1.468,0,.536);
   box(v,cu,0,.416,0,1.412,.289,.095);
   for(const d of both)beam(v,rust,1.255*d,.321,0,.76*d,2.521,0,.132)
  }
  box(g,wine,0,2.559,0,5.136,.258,3.376);
  for(let i=0;i<6;i++){
   const u=5.375-.328*i,d=3.701-.529*i,y=2.79+.268*i;
   box(g,i%2?sea:pine,0,y,0,u,.362,d);
   box(g,i%2?0x139593:sea,0,y-.132,0,u+.044,.092,d+.033)
  }
  box(g,penny,0,4.292,0,3.811,.182,.774);
  box(g,rust,-1.519,4.109,-.208,.455,1.541,.511);
  box(g,ink,-1.519,4.798,-.208,.638,.231,.694);
  box(g,cu,-1.519,4.938,-.208,.659,.066,.705);
  if(bell){
   for(const s of both){
    box(g,rust,.929*s,5.146,0,.212,1.726,.36);
    box(g,brass,.929*s,5.146,.192,.11,1.626,.062)
   }
   box(g,penny,0,6.018,0,2.31,.259,.707);
   box(g,pine,0,6.261,0,2.553,.22,.932);
   lamp(g,0,6.596,0);
   tube(g,brass,0,5.3,0,.466,.789,.644);
   knob(g,sun,0,5.622,0,.339,.236,.325);
   tube(g,cu,0,4.895,0,.62,.199,.73);
   tube(g,brass,0,4.788,0,.653,.081);
   knob(g,wine,0,4.662,0,.151)
  }else lamp(g,0,4.551,0);
  const home=landmark(g,x,z-1,4.998,3.148,bell?6.96:5.112);
  steam.push([x-1.519,5.032,z-1.208,home,.26])
 }
 workshop(9,35);workshop(28,73);workshop(57,32,true);workshop(88,51);
 // A swaying observation car or a slung freight crate hangs from each jib.
 function crane(x,z,car){
  const g=group(),c=group();
  box(g,iron,0,.112,0,2.721,.442,1.985);
  for(const s of both){
   const d=.809*s;
   for(const q of both){
    const f=q*.548;
    box(g,cu,d,2.723,f,.236,5.047,.238);
    box(g,iron,d,.561,f,.489,.771,.454);
    for(let j=0;j<4;j++){
     const y=.921+j*1.039;
     beam(g,brass,d,y,f,-d,y+1.039,f,.09)
    }
   }
   for(let i=0;i<4;i++)beam(g,rust,d,.614+i*1.074,.549,d,1.679+i*1.074,-.549,.106)
  }
  box(g,iron,1.174,5.081,0,5.492,.224,1.434);
  box(g,penny,1.174,5.399,0,5.514,.412,.768);
  box(g,brass,1.174,5.628,0,5.571,.054,.873);
  box(g,cu,0,6.188,0,.333,1.581,.32);
  for(const s of both){
   beam(g,ink,0,6.871,.129*s,-1.458,5.632,.32*s,.064);
   beam(g,ink,0,6.871,.129*s,3.653,5.632,.32*s,.064)
  }
  for(const v of [0,3.286]){
   disc(g,coal,v,5.045,0,.421,1.54);
   for(const d of both){disc(g,brass,v,5.045,.783*d,.335,.064);disc(g,rust,v,5.045,.838*d,.165,.105)}
  }
  lamp(g,0,7.14,0);
  // Leave room to walk below the load on the freight loop.
  const h=1.311;
  for(const s of both)box(c,ink,s*.176,-h*.5,0,.052,h,.054);
  box(c,iron,0,-h,0,.868,.203,.712);
  const cabin=group(c,0,-h-.69,0);
  if(car){
   box(cabin,wine,0,0,0,2.014,1.248,1.233);
   box(cabin,cu,0,-.352,0,2.058,.513,1.291);
   box(cabin,brass,0,-.218,0,2.081,.108,1.316);
   box(cabin,penny,0,.618,0,2.174,.242,1.431);
   box(cabin,iron,0,-.611,0,2.134,.111,1.302);
   for(const s of both){
    for(const u of [-.633,0,.633]){
     box(cabin,jade,u,.183,.631*s,.54,.513,.076);
     box(cabin,frost,u-.121,.267,.684*s,.221,.362,.051)
    }
    box(cabin,mint,1.013*s,.194,0,.09,.498,1.066)
   }
  }else{
   box(cabin,rust,0,0,0,1.326,1.245,1.22);
   for(const s of both){
    box(cabin,penny,0,s*.561,0,1.42,.14,1.313);
    for(const d of both)beam(cabin,brass,-.586*d,-.517,s*.643,.586*d,.517,s*.643,.088)
   }
  }
  const mast=landmark(g,x,z-1,2.775,2.011,7.622);
  const weight=move(c,x+3.286,4.934,z-1);
  anim.push(t=>{
   weight.visible=mast?.visible!==false;
   weight.rotation.z=.073*sin(t*1.18+x);weight.rotation.x=.036*sin(t*1.747+z)
  })
 }
 crane(4,16,true);crane(21,66,true);crane(80,72,false);crane(89,24,false);
 // Terminus signs are slightly behind the exit tile to keep the platform traversable.
 for(const [x,z,d] of [[3,49,-1],[95,37,1]]){
  const g=group();
  box(g,iron,0,.123,0,.678,.243,.701);
  box(g,cu,0,1.067,0,.193,1.966,.22);
  box(g,pine,0,1.77,0,.36,1.011,1.84);
  box(g,cu,0,1.771,0,.375,.849,1.609);
  for(const s of both){
   box(g,white,s*.212,1.771,0,.075,.171,.789);
   // Brass chevrons mark both ends of the line.
   for(const j of both){
    beam(g,sun,s*.227,1.771,.51*d*s,s*.227,1.771+.29*j,.181*d*s,.103);
   }
  }
  box(g,pine,0,2.321,0,.436,.11,1.956);lamp(g,0,2.521,0);
  landmark(g,x,z,.434,1.89,2.857)
 }
 {
  const {x,y:z}=world.post,g=group();
  for(const d of both){
   box(g,rust,d*.759,1.141,0,.192,2.283,.192);
   box(g,brass,d*.759,.336,0,.221,.166,.22)
  }
  box(g,iron,0,1.54,0,2.021,1.369,.186);
  box(g,sea,0,2.332,0,2.358,.239,.445);
  box(g,mint,0,2.425,0,2.427,.064,.453);
  for(const d of both){
   box(g,white,0,1.535,.109*d,1.663,1.084,.041);
   for(let i=0;i<3;i++)box(g,cu,-.161,1.813-i*.236,.137*d,.988-.137*i,.071,.024);
   disc(g,red,.517,1.374,.143*d,.183,.036,7);
   box(g,brass,0,1.535,.189*d,.028,.955,.048).rotation.z=.978
  }
  lamp(g,1.019,2.657,0);landmark(g,x,z-.328,1.973,.414,3.003)
 }
 // Each of the four regular crossings has a striped drop arm.
 // The broken points at the fifth ravine use twin coils instead.
 function crossing(x){
  const faultSite=x===75,z=roadY(4,x)+(faultSite?.5:0),g=group(base,x,0,z),gate=group(),dark=group(),lit=group();
  for(const d of both){
   const w=(faultSite?1.8:1.66)*d;
   box(g,iron,0,.278,w,.478,.612,.479);
   box(g,cu,0,.804,w,.232,.916,.241);
   box(g,brass,0,.417,w,.499,.066,.497);
   if(faultSite){
    for(let j=0;j<4;j++)tube(g,j%2?sea:jade,0,.737+j*.18,w,.279,.118);
    tube(g,ink,0,1.476,w,.15,.646);
    tube(g,penny,0,1.66,w,.269,.177);
    knob(dark,mint,0,1.835,w,.215);knob(lit,jade,0,1.827,w,.147)
   }else{
    box(g,ink,0,1.394,w,.335,.725,.498);
    for(const s of both){
     shaft(g,wine,.171*s,1.505,w,.157,.033,8);
     shaft(g,pine,.171*s,1.224,w,.13,.033,8);
     shaft(dark,red,.219*s,1.505,w,.13,.089,8);
     shaft(lit,mint,.212*s,1.224,w,.101,.081,8)
    }
    box(g,brass,0,1.769,w,.423,.081,.562);
    const rod=group(gate,0,.96,d*1.485);
    box(rod,ink,0,0,-d*.749,.108,.232,1.528);
    for(let j=0;j<6;j++)box(rod,j%2?white:red,0,0,-d*(.122+j*.248),.132,.19,.248)
   }
  }
  const go=move(lit,x,0,z),stop=move(dark,x,0,z),arm=!faultSite?move(gate,x,0,z):null;
  if(!faultSite){
   anim.push((t,p,cam,f,gateX)=>{
    go.visible=x<gateX;arm.visible=stop.visible=!go.visible
   });return
  }
  const arcs=[];
  for(let i=0;i<3;i++){
   const arc=group();
   for(let k=0;k<2;k++){
    let sx=0,sy=1.821,sz=-1.8;
    for(let j=1;j<=12;j++){
     const end=j===12,u=end?0:.18*cos(j*4.61+i*2.24+k*6.92);
     const v=end?1.828:1.807-.035*j*(12-j)*(.443+.436*k)+.226*sin(i*8.1+j*2.82+k*1.23);
     const w=-1.8+3.6*j/12;
     beam(arc,j%3?frost:0x3abbff,sx,sy,sz,u,v,w,.052);
     beam(arc,0x18bfff,sx-.041,sy-.043,sz,u-.041,v-.043,w,.034);
     sx=u;sy=v;sz=w
    }
   }
   arcs.push(move(arc,x,0,z))
  }
  const sparks=group();
  for(let i=0;i<16;i++)gem(sparks,i%3?mint:sun,sin(i*3.31)*.784,cos(i*1.921)*.706,sin(i*1.843)*1.343,.056,.134,.062);
  const dust=move(sparks,x,1.236,z);
  anim.push((t,p,cam,f)=>{
   const cut=f?.kind==='copperClear',k=cut?min(1,max(0,(f.age-.36)/1.25)):p.clear?1:0;
   const live=(cut||copper.fault())&&k<1;
   go.visible=k>.811;stop.visible=live;
   for(let i=0;i<arcs.length;i++){
    arcs[i].visible=live&&i===floor(t*6.9)%3;
    arcs[i].scale.z=max(.002,1-k);arcs[i].position.y=k*1.312
   }
   dust.visible=live;dust.position.y=1.292+.213*cos(4*t)+k*1.333;dust.rotation.y=.096*sin(t*3.61);
   dust.scale.setScalar(max(.012,(1-k)*(.858+.135*cos(t*4.11))))
  })
 }
 for(const x of [18,40,63,75,85])crossing(x);
 // Valley bell, quarry fork and lake crown. A raised semaphore lets
 // the player see which repair is complete even without colour cues.
 function relay(x,z,n){
  const body=group(),accent=[penny,jade,brass][n];
  tube(body,iron,0,.154,0,.659,.288,.876);
  tube(body,cu,0,.329,0,.532,.131);
  tube(body,brass,0,.401,0,.506,.048);
  box(body,wine,0,1.369,0,.35,1.994,.372);
  box(body,accent,0,1.369,0,.232,2.087,.426);
  for(const s of both){
   beam(body,penny,.43*s,.331,0,.102*s,1.229,0,.119);
   box(body,pine,0,.497,s*.265,.562,.249,.162);
   for(let i=0;i<=n;i++)knob(body,sun,.144*(i-n*.5),.497,s*.37,.054);
   disc(body,accent,0,1.443,s*.147,.411,.225);
   disc(body,ink,0,1.443,s*.284,.33,.19)
  }
  if(n===0){
   tube(body,penny,0,2.107,0,.474,.162,.67);
   tube(body,cu,0,2.311,0,.325,.314,.62);
   knob(body,sun,0,2.523,0,.14)
  }else if(n===1){
   for(let i=-1;i<=1;i++){
    const h=i?2.331:2.59;
    beam(body,sea,0,1.896,0,.366*i,2.142,0,.098);
    box(body,jade,.366*i,(2.142+h)*.5,0,.092,h-2.142,.114);
    knob(body,mint,.366*i,h,0,.129)
   }
  }else{
   tube(body,rust,0,2.114,0,.419,.278,1.015,6);
   for(let i=-1;i<=1;i++)gem(body,brass,i*.339,2.35-.12*abs(i),0,.171,.344,.167).rotation.z=-.337*i
  }
  const model=landmark(body,x,z,1.144,.953,2.734);
  const flags=[];
  for(const ready of [false,true]){
   const g=group();
   for(const d of both){
    const y=ready?.617:0;
    beam(g,ready?jade:red,0,0,0,.897*d,y,0,.149);
    box(g,white,.871*d,y,0,.162,.184,.192);
    disc(g,ready?mint:red,0,0,.414*d,.255,.103);
    disc(g,ready?white:apricot,-.087,.091,.491*d,.071,.043,7)
   }
   flags.push(move(g,x,1.443,z))
  }
  anim.push((t,p,cam,f,gateX)=>{
   const active=p.lit.includes(n),show=x<gateX&&model?.visible!==false;
   flags[0].visible=show&&!active;flags[1].visible=show&&active
  })
 }
 relay(30,55,0);relay(53,21,1);relay(69,66,2);
 // Gold tickets are punched and printed on both faces.
 const ticket=group();
 box(ticket,rust,0,0,0,.902,.489,.053);
 box(ticket,brass,0,0,0,.856,.454,.067);
 box(ticket,sun,-.112,0,0,.556,.38,.073);
 for(const d of both){
  for(let i=0;i<4;i++)box(ticket,ink,.221,.15-.102*i,.042*d,.025,.047,.015);
  disc(ticket,rust,.316,.077,.041*d,.056,.016,7);
  disc(ticket,penny,-.181,.047,.043*d,.112,.015);
  for(const [u,v,r] of [[-.266,-.054,.716],[-.082,-.019,.912],[.064,-.049,-.752]]){
   box(ticket,cu,u,v,d*.048,.082,.166,.022).rotation.z=-r
  }
 }
 const paper=batch(ticket),twinkle=group();
 gem(twinkle,sun,.485,.222,0,.068,.153,.053);
 gem(twinkle,white,-.466,-.079,0,.041,.122,.032);
 gem(twinkle,white,.471,.227,0,.14,.034,.022);
 const flash=batch(twinkle);
 const ticketSpots=[[7,68],[15,13],[34,10],[23,74],[46,15],[58,71],[55,34],[66,13],[70,74],[79,15],[80,75],[92,53]];
 ticketSpots.forEach(([x,z],n)=>{
  const card=paper.clone(),star=flash.clone();
  card.rotation.z=.323;card.add(star);dynamic.add(card);
  anim.push((t,p,cam,f,gateX)=>{
   card.visible=x<gateX&&!p.found.includes(n);if(!card.visible)return;
   const a=t*2.49+n*.655;
   card.position.set(x,.87+.107*sin(a),z);
   card.quaternion.copy(cam.quaternion);
   card.rotateY(.38*sin(a*.574));card.rotateZ(.295+.106*cos(a));
   star.visible=sin(a*1.75)>.12
  })
 });
 // The little red freight line leads back from the torn barcode to the damaged points.
 {
  const q=group();
  for(const s of both){
   const f=group(q,s*.228,.01,-.047*s);f.rotation.z=.268*s;f.rotation.y=.183*s;
   box(f,steel,0,0,0,.423,.559,.034);
   box(f,white,0,.011,0,.407,.537,.042);
   box(f,cu,0,-.177,0,.347,.052,.068);
   for(let i=0;i<6;i++)box(f,ink,-.132+.055*i,.038,0,i%3?.023:.044,.248,.059);
   gem(f,sun,.208*s,.296,0,.067,.113,.039)
  }
  const scraps=move(q,68,.833,55),wire=group(),trail=group();
  beam(wire,slate,-.757,.123,.252,.665,.148,-.156,.165);
  beam(wire,steel,.568,.148,-.15,.8,.418,-.331,.172);
  beam(wire,penny,-.653,.231,-.235,-.179,.435,-.193,.072);
  beam(wire,brass,-.179,.435,-.193,.375,.231,.11,.071);
  const torn=move(wire,68,0,55);
  for(let j=0;j<8;j++){
   const x=68+j*.316,z=55-j*1.375;
   box(trail,cu,x,.096,z,.157,.077,.235);
   gem(trail,sun,x,.26,z,.077,.145,.082)
  }
  const clues=move(trail,0,0,0);
  anim.push((t,p,cam)=>{
   const live=copper.fault();
   scraps.visible=torn.visible=live&&p.trace<2;clues.visible=live&&p.trace===2;
   scraps.position.y=.908+.047*cos(t*3.102);scraps.quaternion.copy(cam.quaternion);
   clues.position.y=.09+.074*cos(t*5)
  })
 }
 // Spring marker on the south side of the hot pool. The three steam curls
 // remain readable from the rail line, including in reduced motion.
 {
  const g=group();
  for(const s of both){
   box(g,rust,.469*s,.462,0,.117,.822,.131);
   tube(g,brass,.469*s,.776,0,.118,.187)
  }
  box(g,cu,0,.907,0,1.358,.838,.149);
  box(g,sea,0,.914,0,1.252,.742,.181);
  for(const s of both){
   for(let i=-1;i<=1;i++){
    const x=i*.272,z=s*.109;
    beam(g,white,x-.042,.794,z,x+.063,.97,z,.061);
    beam(g,white,x+.063,.97,z,x-.03,1.125,z,.061)
   }
   beam(g,mint,-.393,.701,.107*s,.393,.701,.107*s,.064)
  }
  landmark(g,47,58.639,1.251,.291,1.336);

 }
 // All locomotive and chimney steam in a single moving vertex buffer.
 const geo=new T.BufferGeometry(),pos=ball.attributes.position,num=pos.count,walks=5;
 const xyz=new T.BufferAttribute(new Float32Array(steam.length*walks*num*3),3);
 xyz.setUsage(T.DynamicDrawUsage);
 geo.setAttribute('position',xyz);
 const cloud=new T.Mesh(geo,new T.MeshBasicMaterial({color:0xd5f8f9,transparent:true,opacity:.319,depthWrite:false}));
 cloud.frustumCulled=false;dynamic.add(cloud);
 return function update(t,progress,cam,film){
  const p=progress.roads.copper,gateX=nextGate();
  for(const f of anim)f(t,p,cam,film,gateX);
  let k=0;
  for(const [x,y,z,m,s] of steam){
   const show=m?.visible!==false&&Math.abs(cam.position.x-x)<37&&Math.abs(cam.position.z-z)<37;
   if(!show){
    xyz.array.fill(0,3*k,3*(k+walks*num));k+=walks*num;
    continue
   }
   for(let j=0;j<walks;j++){
    const phase=(x*.12+z*.142+j/walks+t*.536)%1;
    const r=s*(.301+sin(PI*phase));
    const u=x+phase*phase*s*2.784+.102*cos(t*3+j),w=z+.218*phase*sin(t+j);
    const v=y+phase*s*7.031;
    for(let i=0;i<num;i++)xyz.setXYZ(k++,u+r*pos.getX(i),v+.794*r*pos.getY(i),w+r*pos.getZ(i))
   }
  }
  xyz.needsUpdate=true
 }
};
;

// copper-tracks.js
// Insulated copper coils mark wild encounters beside the rail line.
window.makeCopperTracks=function(base,{batch,dynamic}){
 const T=window.THREE,{sin,cos,PI}=Math, group=()=>new T.Group();
 const gem=new T.OctahedronGeometry(1),rock=new T.IcosahedronGeometry(1,0),cyl=new T.CylinderGeometry(1,1,1,12);
 const ink=0x142b47,glow=0x5cffe8;
 const mats=new Map(),wild=[];
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
   if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
   const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const dot=(g,c,...a)=>mesh(g,rock,c,...a);
 const bake=(g,x,y,z)=>{const o=batch(g);dynamic.add(o);o.position.set(x,y,z);return o};
 for(const {x,y:z} of copperTracks){
   const bedG=group();
   for(let i=0;i<11;i++){
     const u=sin(i*2.4),v=cos(i*2.4),h=.26+.073*(i%4);
     dot(bedG,i%2?0xbf713d:0x675873,x+u*.4,.138,z+v*.4,.175,.12,.176);
     const f=mesh(bedG,gem,[0xd17932,0x64f9f3,0xe4b648][i%3],x+u*.24,.139+h*.38,z+v*.24,.087,h,.117);
     f.rotation.x=.59*v;f.rotation.z=-.61*u
   }
   for(let j=0;j<3;j++)mesh(bedG,cyl,j===1?0x18536d:0xd48434,x,.27+j*.105,z,.293,.083,.293);
   const b=group();
   for(const [r,c,h] of [[.396,glow,.073],[.356,ink,.1]])mesh(b,cyl,c,0,0,0,r,h,r).rotation.x=PI*.5;
   dot(b,glow,0,-.092,.081,.181,.14,.076);
   for(let j=-1;j<=1;j++)dot(b,glow,j*.171,.152-.055*Math.abs(j),.078,.064,.087,.059);
   wild.push({icon:bake(b,x,1.14,z),bed:bake(bedG,0,0,0)})
 }
 return (t,cam)=>{
  wild.forEach(({icon,bed},i)=>{
   icon.visible=bed.visible=copperTracks[i].x<nextGate();
   icon.position.y=1.14+.096*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  })
 }
};
;

// copper-rail.js
// Skyrail crossing. The carriage and engine travel with the camera above
// the exposed span. Cranks turn one revolution per wheel circumference.
window.makeCopperRail=function({batch}){
 const T=window.THREE,{PI,sin,cos}=Math,sky=new T.Scene(),cam=new T.PerspectiveCamera(45,1,.15,145);
 const a=new T.Color(0xffd49e),b=new T.Color(0x9fdcf4);
 sky.background=a.clone();sky.fog=new T.FogExp2(0xa0dcea,.023);
 const sun=new T.DirectionalLight(0xffefdb,2.13);sun.position.set(8,12,4);
 sky.add(sun,new T.HemisphereLight(0xf3ffff,0xfcd7c3,1.84));
 const land=new T.Group(),train=new T.Group(),coach=new T.Group();
 const ink=0x212a46,brass=0xed9d3b,beam=0xb84c29,iron=0x3e5369,mint=0x14a8a0,slate=0x266171,cream=0xffefb6;
 const mats=new Map(),block=new T.BoxGeometry(),round=new T.IcosahedronGeometry(1,0),top=new T.CylinderGeometry(.054,1,1,7),wheel=new T.CylinderGeometry(1,1,1,14);
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,...args)=>mesh(g,block,...args);
 let seed=832;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<86;i++){
  const x=rand()*158-79,z=-28-rand()*43,r=rand()*13+6,h=21+rand()*28;
  mesh(land,top,i%2?0x507ea0:0x4d6b96,x,-25+h/2,z,r,h,r*.81);
  mesh(land,top,0xd9f9f8,x,-25+h*.89,z,r*.263,h*.249,r*.216)
 }
 for(let i=0;i<50;i++){
  const x=rand()*111-55,z=-12-rand()*16,h=13+rand()*19;
  mesh(land,top,i%2?0x26666e:0x3c8277,x,-22+h*.5,z,6,h,6);
  for(let j=0;j<4;j++)mesh(land,round,i%3?0xe5f8ff:0xfff2da,x+j*2,-6+rand()*2,z+8,4,rand()*2+1.8,2.65)
 }
 for(const x of [-32,-27,-23,23,27,32]){
  for(let j=-6;j<=6;j++){
   const z=j*2.6,h=10+rand()*2;
   mesh(land,round,x>0?0x763e3b:0x34554c,x,-h,z,5,h-.28,4.3);
   mesh(land,round,x>0?0xa96541:0x699440,x,-.66,z,4,.52,3.78);
   if(j< -1||j>2)for(let k=0;k<3;k++)mesh(land,top,[0x155248,0x298054,0x69a134][k],x,1.5+k*1.38,z,1.86-.36*k,4.7-k*.66,1.86-.36*k)
  }
 }
 box(land,iron,0,-.28,0,105,.49,3.25);
 for(let i=-80;i<=80;i++)box(land,0x743c2a,i*.63,.002,0,.314,.11,2.85);
 for(const s of [-1,1]){
  box(land,0xa5c4d2,0,.1,s*.735,105,.123,.14);
  for(const h of [-.31,-2.46])box(land,beam,0,h,1.51*s,105,.28,.36);
  for(let i=-23;i<=23;i++)box(land,i%2?0x8f4135:0xe3793d,i*2,-1.36,s*1.49,.22,3.07,.226).rotation.z=(i%2?1:-1)*.75;
  for(const x of [-36,-24,-12,0,12,24,36]){
   box(land,ink,x,-10.97,1.13*s,1.16,17.13,1.04);
   for(let j=0;j<6;j++)box(land,iron,x,-3.26-j*2.63,1.13*s,1.51,.42,1.38)
  }
 }
 for(const x of [-17,-5,7,19]){
  box(land,slate,x,3.1,-1.62,.21,6.37,.24);box(land,iron,x,5.9,-.56,.28,.26,3.09);
  box(land,brass,x,6.3,-1.62,.39,.31,.39);box(land,cream,x,6.66,-1.62,.26,.41,.26)
 }
 box(land,ink,0,5.85,-.79,76,.052,.052);
 box(land,ink,0,5.85,.56,76,.052,.052);
 sky.add(batch(land),train);
 window.makeCopperProps(new T.Group(),{batch,engine:train});
 box(coach,slate,0,1.88,0,7.96,2.16,1.93);
 box(coach,ink,0,.81,0,8.82,.39,1.66);
 for(const s of [-1,1]){
  box(coach,brass,0,1.57,s*.994,8,.159,.088);
  for(let i=-3;i<4;i++){
   box(coach,ink,i*1.08,2.27,s*.972,.962,1.07,.1);
   box(coach,cream,i*1.08,2.27,s*1.038,.805,.888,.045);
   box(coach,0x6eddda,i*1.08,2.57,s*1.063,.756,.222,.013);
   box(coach,beam,i*1.08,2.25,s*1.087,.048,.86,.031)
  }
  box(coach,mint,0,3.069,.55*s,8.24,.154,1.25).rotation.x=s*.24;
  for(const x of [-3,-1.77,1.77,3]){
   mesh(coach,wheel,ink,x,.604,s*.745,.551,.209,.551).rotation.x=PI/2;
   mesh(coach,wheel,brass,x,.604,s*.871,.261,.12,.261).rotation.x=PI/2
  }
 }
 const car=batch(coach);
 for(const x of [-8.43,-16.84]){const o=car.clone();o.position.x=x;train.add(o)}
 const steam=[];
 for(let i=0;i<13;i++)steam.push(mesh(train,round,i%2?0xf3f9f5:0xffefd9,0,0,0,1));
 const dusk=new T.Color(0x554281);
 return (r,w,h,k,west,night=false)=>{
  const dir=west?-1:1,u=k*k*(3-2*k),x=(k-.5)*36*dir;
  if(night)sky.background.copy(b).lerp(dusk,west?1-u:u);else sky.background.copy(a).lerp(b,west?1-u:u);sun.intensity=2.13-(night?(west?1-u:u)*1.38:0);sky.fog.color.copy(sky.background);
  train.position.set(x,.112,0);train.rotation.y=west?PI:0;
  train.userData.roll(36*k);
  steam.forEach((m,i)=>{
   const t=(k*3.41+i/steam.length)%1;
   m.position.set(2.12-t*11.36,3.81+4.45*t+.19*sin(7*t+i),.3*sin(7*t+i*2));
   m.scale.setScalar((.18+1.19*t)*(1-t**8))
  });
  const tall=w<h,l=tall?13.2:11.6,phi=.18+.74*u;
  cam.position.set(x+dir*l*sin(phi),3.26+2.28*u,l*cos(phi));
  cam.lookAt(x-dir*(tall?.31:1.57),1.73,0);
  cam.fov=tall?57:44;cam.aspect=w/h;cam.updateProjectionMatrix();r.render(sky,cam)
 }
};
;

// spire-land3.js
// Stormspire. Warm emergency lights on the terraces switch to grid power in place.
window.makeSpireLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper;
 const T=window.THREE,{sin,cos,PI,abs,min,max,floor:int}=Math,both=[-1,1],tau=PI*2;
 const navy=0x171c39,iron=0x353756,slate=0x555c81,steel=0x9ba4c2,ink=0x101731,
       plum=0x682f48,red=0xc75449,copper=0xde7946,gold=0xffbf56,sun=0xffed95,
       teal=0x12527e,blue=0x24849f,cyan=0x42e0ec,ice=0xccffff,pink=0xf77b99,
       glass=0x253b61,strip=0xab5142;
 let seed=57411;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),pick=a=>a[int(rnd()*a.length)];
 const sheet=()=>({v:[],c:[]}),colours=new Map(),rotors=[],updates=[];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lampMat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 function rgb(c){
  if(!colours.has(c))colours.set(c,new T.Color(c).toArray());
  return colours.get(c)
 }
 function tri(g,c,a,b,d){
  const v=rgb(c);g.v.push(...a,...b,...d);g.c.push(...v,...v,...v)
 }
 function quad(g,c,a,b,d,e){tri(g,c,a,b,d);tri(g,c,d,e,a)}
 function mesh(g,lit=false){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.v,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));
  if(!lit)geo.computeVertexNormals();
  return new T.Mesh(geo,lit?lampMat:mat)
 }
 function slab(g,c,x,y,z,w,d){
  const a=x-w/2,b=x+w/2,u=z-d/2,v=z+d/2;
  quad(g,c,[a,y,u],[a,y,v],[b,y,v],[b,y,u])
 }
 function box(g,c,x,y,z,w,h=w,d=w,k=1){
  const p=(i,j,s)=>[x+i*w*.5*(s?k:1),y+(s-.5)*h,z+j*d*.5*(s?k:1)];
  for(const i of both){
   quad(g,c,p(-i,i,0),p(i,i,0),p(i,i,1),p(-i,i,1));
   quad(g,c,p(i,i,0),p(i,-i,0),p(i,-i,1),p(i,i,1))
  }
  slab(g,c,x,y+h*.5,z,w*k,d*k)
 }
 function disc(g,c,x,y,z,w,d=w,n=10){
  const p=i=>[x+sin(i*tau/n)*w,y,z+cos(i*tau/n)*d];
  for(let j=1;j<n-1;j++)tri(g,c,p(0),p(j),p(j+1))
 }
 function tower(g,c,x,y,z,r,h,k=1,n=8,d=r){
  const p=(i,s)=>[x+sin(i*tau/n)*r*(s?k:1),y+h*s,z+cos(i*tau/n)*d*(s?k:1)];
  for(let i=0;i<n;i++){
   if(k)quad(g,c,p(i,0),p(i+1,0),p(i+1,1),p(i,1));
   else tri(g,c,p(i,0),p(i+1,0),[x,y+h,z])
  }
  if(k)disc(g,c,x,y+h,z,r*k,d*k,n)
 }
 function tank(g,c,x,y,z,w,h,d=w){
  tower(g,c,x,y-h,z,w*.6,h,1/.6,7,d*.6);tower(g,c,x,y,z,w,h,.43,7,d)
 }
 function pane(g,c,x,y,z,w,h){
  quad(g,c,[x-w*.5,y,z],[x+w*.5,y,z],[x+w*.5,y+h,z],[x-w*.5,y+h,z])
 }
 // Powered windows and conductors share colour buffers on WebGL and software.
 const reactive=[glass,strip],on=[0x93faff,0x3ce7ff];
 function wire(o){
  const a=o.geometry.attributes.color,v=a.array;
  for(let k=0;k<reactive.length;k++){
   const ref=rgb(reactive[k]),list=[];
   for(let i=0;i<v.length;i+=3)if(abs(v[i]-ref[0])+abs(v[i+1]-ref[1])+abs(v[i+2]-ref[2])<.00001)list.push(i);
   if(list.length)updates.push(power=>{const col=rgb(power?on[k]:reactive[k]);for(const i of list)v.set(col,i);a.needsUpdate=true})
  }
  return o
 }
 function stand(g,x,z,w,d,h){return wire(landmark(mesh(g),x,z,w,d,h))}
 function add(g,lit=false){const m=mesh(g,lit);dynamic.add(m);return m}
 // Recreate the terrace outlines before solid houses and planters are stamped.
 const {W,H,blocked}=world,deck=Array.from({length:H},()=>new Uint8Array(W));
 const spans=[[14,14,17,15],[29,14,33,15],[16,20,17,21],[29,20,31,21],[16,27,17,28],[29,27,31,28],
  [45,14,50,15],[63,14,66,15],[45,20,54,21],[60,32,67,33],[43,28,47,29],[68,23,72,24],[54,41,60,42],[19,47,22,48],
  [36,47,39,48],[18,58,24,59],[34,55,42,56],[52,55,64,56]];
 const stairs=[[7,16,9,18],[22,16,24,18],[38,16,40,18],[7,22,9,24],[22,22,24,24],[38,22,40,24],[14,31,16,33],[30,31,32,33],
  [53,17,55,19],[53,22,55,25],[63,26,65,31],[63,34,65,38],[75,26,77,27],[63,44,65,47],[72,38,74,47],[16,36,18,43],[27,36,29,43]];
 const stone=[[3,11,13,15],[18,11,28,15],[34,11,44,15],[3,18,15,21],[18,18,28,21],[32,18,44,21],[5,25,15,30],[18,25,28,30],[32,25,42,30],
  [14,34,32,35],[17,31,29,31],[51,10,62,16],[53,7,60,9],[69,12,79,18],[67,14,81,16],[75,19,79,21],[73,22,81,25],
  [61,21,67,25],[61,39,67,43],[50,26,59,35],[48,28,49,31],[68,29,79,36],[70,28,77,37],[40,40,53,50],[43,51,51,57],
  [5,44,18,52],[8,53,15,55],[4,56,17,60],[23,44,35,54],[25,55,33,61],[65,48,77,58],[70,52,81,57],[68,59,74,60],[53,20,55,21],[63,48,64,50]];
 for(const [i,list] of [stone,spans,stairs].entries())for(const [a,b,c,d] of list)for(let z=b;z<=d;z++)deck[z].fill(i+1,a,c+1);
 const floor=sheet(),power=sheet(),pool=sheet(),blink=sheet();
 const area=(x,z)=>deck[z]?.[x];
 const tones=[[0x84748c,0x8c798e,0x927e90,0x84788d],[0x495d76,0x546980,0x586784],[0x78647e,0x816981,0x917884],[0x4f6772,0x537476,0x4e7473]];
 function rail(x,z,i,j,k){
  const t=k===1,dock=(z===31&&j===1||z===34&&j===-1)&&x>=17&&x<=29;
  const same=n=>{
   const u=x+n*abs(j),v=z+n*abs(i);
   return area(u,v)===k&&!area(u+i,v+j)&&dock===((v===31&&j===1||v===34&&j===-1)&&u>=17&&u<=29)
  };
  if(same(-1))return;
  let len=1;while(same(len))len++;
  const a=x+i*.451,b=z+j*.451,x0=a+abs(j)*(len-1)*.5,z0=b+abs(i)*(len-1)*.5;
  const girder=(c,y,h,w)=>box(floor,c,x0,y,z0,j?len:w,h,i?len:w);
  girder(navy,-.158,.54,.14);girder(t?copper:steel,.125,.08,.14);
  const h=k===1?3.5:.66;
  box(floor,k===1?iron:plum,x0-i*.21,-h*.5,z0-j*.21,j?len:.47,h,i?len:.47);
  if(k===1)for(let n=0;n<len;n+=3){
   const u=a+n*abs(j),v=b+n*abs(i);
   box(floor,plum,u,-2.83,v,.244,5,.244);
   box(floor,copper,u,-.88,v,.266,.31,.266)
  }
  if(dock)return;
  const y=t?.53:.69,count=1+int(len/1.75);
  for(let n=0;n<count;n++){
   const p=(n+.5)*len/count-.5,u=a+abs(j)*p,v=b+abs(i)*p;
   box(floor,iron,u,y*.5,v,.133,y,.133);
   box(floor,gold,u,y+.07,v,.17,.11,.17)
  }
  girder(t?plum:iron,y,.095,.115);
  slab(power,strip,x0,y+.052,z0,j?len:.081,i?len:.081)
 }
 for(let z=1;z<H-1;z++)for(let x=1;x<W-1;x++){
  if(!blocked.has(x+','+z)&&!area(x,z))deck[z][x]=1
 }
 for(let q=0;q<H;q+=6)for(let r=0;r<W;r+=6){
  for(let z=q;z<q+6;z++)for(let x=r;x<r+6;x++){
   const k=area(x,z);if(!k)continue;
   const g=floor,region=z>42&&x<19?3:z>42&&x<37?2:x>=45||z>37?1:0;
   slab(g,k===1?iron:navy,x,.001,z,1,1);
   if(k===1){
    slab(g,pick(tones[region]),x,.009,z,.973,.973);
    if((x+z*3)%7===1)slab(g,steel,x-.18,.011,z-.378,.401,.045)
   }else{
    const a=k===2;
    for(const s of both){
     slab(g,s>0?0x566784:0x62718d,x+(a?.25*s:0),.011,z+(a?0:.25*s),a?.459:.982,a?.982:.459);
     slab(g,a?steel:0xc79979,x+(a?.25*s-.18:0),.015,z+(a?0:.25*s-.18),a?.058:.982,a?.982:.058)
    }
   }
   for(const i of both)for(const [u,v] of [[i,0],[0,i]])if(!area(x+u,z+v)){
    rail(x,z,u,v,k);
   }
  }
 }
 // Copper bus bars run out of the power station, crossing the main squares.
 function line(x,z,a,b){
  const w=abs(x-a),d=abs(b-z),u=(x+a)/2,v=(z+b)/2;
  for(const [thick,c,y] of [[.332,iron,.018],[.257,copper,.021],[.162,navy,.024],[.106,strip,.026]]){
   slab(c===strip?power:floor,c,u,y,v,w+thick,d+thick)
  }
  const len=w+d;
  for(let i=1;i<len;i+=2){
   const e=x+(a-x)*i/len,f=z+(b-z)*i/len;
   slab(floor,gold,e,.03,f,w?.071:.36,w?.36:.071)
  }
 }
 for(const [x,z,a,b] of [[8,14.5,39,14.5],[8,20.5,39,20.5],[8,27.5,39,27.5],[21.7,12,21.7,31],[24.3,12,24.3,31],[8,13,8,27.5],[39,13,39,27.5],
  [51,14,62,14],[67,15,77,15],[77,15,77,23],[64,22,64,41],[48,29,54,29],[54,29,54,32],[54,32,77,32],[73,32,73,55],[40,48,47,48],[47,41,47,55],[47,41,53,41],[43,55,51,55],[65,55,73,55],[15,49,15,47],[15,47,18,47],[23,48,35,48]])line(x,z,a,b);
 for(const [x,z,r] of [[23,26.5,1.81],[23,20.5,1.43],[15,49,1.29],[49,55,1.29],[73,16,1.29]]){
  for(const [j,c] of [navy,copper,gold,plum,strip,navy].entries())disc(c===strip?power:floor,c,x,.034+j*.004,z,r*(1-j*.072),r*(1-j*.072),16);
  for(let j=0;j<8;j++){
   const a=j*PI/4;disc(floor,sun,x+.86*r*sin(a),.06,z+.86*r*cos(a),.062)
  }
  const p=(a,b)=>[x+a*r,.059,z+b*r];
  quad(floor,gold,p(-.35,.07),p(.03,-.51),p(.22,-.51),p(0,.07));
  quad(floor,gold,p(.35,-.07),p(-.03,.51),p(-.22,.51),p(0,-.07))
 }
 // Boxed cypresses and street lamps. Their bases sit only on blocked tiles.
 function planter(x,z,bloom=false){
  box(floor,plum,x,.19,z,.85,.39,.85);
  box(floor,copper,x,.38,z,.945,.13,.945);
  box(floor,teal,x,.48,z,.774,.136,.774);
  if(!bloom){
   for(const s of both)tank(floor,s<0?0x228d87:0x48bda3,x+.19*s,.58,z,.243,.22,.29);
   for(let i=-1;i<=1;i++)disc(floor,i?pink:sun,x+i*.23,.782,z+.1*i,.088,.099,5)
  }
 }
 function tree(x,z,bloom=false){
  planter(x,z,true);
  const g=sheet();
  tower(g,plum,0,.5,0,.13,1.27,.77,6);
  if(!bloom){
   tower(g,teal,0,.86,0,.632,1.45,0,7);
   tower(g,0x1d898b,0,1.38,0,.55,1.32,0,7);
   tower(g,0x38b7a1,0,1.98,0,.42,1.11,0,7)
  }else{
   tank(g,0xc64b6d,0,1.84,0,.84,.57,.67);
   for(let j=0;j<5;j++)tank(g,j%2?pink:0xff987e,.62*sin(j*1.26),2.05+j*.09,.41*cos(j*1.26),.53,.43,.47);
   tank(g,0xffbc95,.066,2.66,0,.67,.46);
  }
  stand(g,x,z,bloom?2.18:1.22,bloom?1.67:1.19,3.19)
 }
 function lamp(x,z,signal=false){
  const g=sheet();
  tower(g,navy,0,.01,0,.227,.46,.73,6);
  box(g,copper,0,.98,0,.128,1.45,.128);
  box(g,iron,0,1.56,0,.382,.151,.382);
  box(g,signal?strip:sun,0,1.911,0,.323,.59,.323);
  box(g,gold,0,2.229,0,.452,.079,.452);
  tower(g,teal,0,2.27,0,.384,.37,0,4);
  stand(g,x,z,.57,.57,2.65)
 }
 function crate(x,z){
  box(floor,plum,x,.42,z,.82,.84,.82);
  box(floor,copper,x,.434,z,.847,.672,.847);
  for(const s of both)box(floor,iron,x+.254*s,.448,z,.104,.845,.87);
  box(floor,gold,x,.471,z+.43,.21,.194,.032)
 }
 function sign(x,z,shop){
  const g=sheet();
  box(g,iron,0,1.021,0,.146,2.018,.146);
  box(g,copper,0,.37,0,.48,.74,.48);
  box(g,navy,0,2.08,0,1.095,1.12,.22,.91);
  for(const i of both){
   box(g,shop?teal:red,0,2.08,.115*i,.926,.949,.045);
   if(shop){
    box(g,sun,0,2.009,.151*i,.535,.437,.032,.812);
    for(const s of both)box(g,sun,.128*s,2.26,.154*i,.063,.172,.035);
    box(g,sun,0,2.34,.157*i,.31,.05,.035)
   }else{
    box(g,ice,0,2.06,.153*i,.651,.217,.029);
    box(g,ice,0,2.06,.155*i,.214,.647,.03)
   }
  }
  stand(g,x,z,1.1,.49,2.68)
 }
 sign(19,28,false);sign(27,28,true);
 for(const p of [[4,13],[12,13],[34,13],[43,13],[4,20],[15,20],[33,20],[43,20],[5,29],[14,29],[33,29],[41,29],[18,29],[28,29]])tree(...p);
 for(const p of [[15,35],[31,35],[41,40],[53,40],[40,49],[53,49],[43,52],[51,52],[43,57],[51,57],[23,44],[35,44],[23,54],[35,54],[25,61],[33,61],[15,44],[5,51],[18,52],[8,54],[15,54],[4,58],[17,60]])lamp(...p);
 for(const [x,z] of [[54,10],[61,16],[73,12],[70,18],[80,25],[61,21],[67,25],[61,39],[67,43],[51,26],[59,35],[68,35],[79,36],[63,48],[65,51],[65,57],[71,49],[75,48],[81,52],[81,57],[74,60],[68,60]])lamp(x,z,true);
 for(const p of [[53,7],[60,7],[51,16],[62,10],[69,18],[79,18],[73,22],[73,25],[81,25],[50,26],[50,35],[56,35],[79,35],
  [40,40],[53,50],[43,51],[51,51],[45,57],[49,57],[23,45],[35,45],[28,54],[30,54],[25,56],[26,61],[32,61],
  [6,44],[8,44],[9,44],[11,44],[14,44],[5,45],[5,49],[5,50],[5,52],[8,52],[10,52],[13,52],[15,52],[8,55],[15,55],[5,56],[6,56],[5,60],[7,60],[13,60],
  [64,48],[65,52],[68,52],[77,48],[76,57],[80,57]])planter(...p);
 for(const p of [[58,34],[59,34],[50,34],[51,35],[69,35],[70,35],[78,35],[79,34],[78,36],[76,28],
  [42,46],[41,46],[41,45],[52,45],[52,46],[53,46],[49,50],[50,50],[45,53],[26,54],[31,50],[32,54],[33,54],[31,56],
  [65,48],[66,52],[67,52],[67,51],[68,53],[66,57],[69,60],[70,59],[70,60],[74,59],[75,57],[76,50],[77,50],[77,51],[80,53],[81,53],[81,54]])crate(...p);
 // Copper rooftops flanking the station avenue. North walls hang over the cliff.
 function windowRow(g,w,y,z,n,h=.63){
  for(let i=0;i<n;i++){
   const x=w*((i+.5)/n-.5),d=w/n*.77,c=rnd()<.26?sun:glass,side=z<0?-1:1;
   pane(g,navy,x,y-.064,z,d,h+.128);
   for(const s of both)pane(g,c,x+s*d*.2,y,z+.012*side,d*.31,h*.96);
   pane(g,iron,x,y+h*.54,z+.023*side,d,.056)
  }
 }
 function awning(g,c,x,y,z,w){
  for(let j=0;j<7;j++){
   const a=x+w*(j/7-.5),b=a+w/7,col=j%2?0xffdfad:c;
   quad(g,col,[a,y,z],[a,y-.315,z+.55],[b,y-.315,z+.55],[b,y,z]);
   pane(g,col,(a+b)*.5,y-.485,z+.55,w/7,.17)
  }
 }
 function house(x,z,floors,main,awningCol,width=2.9){
  const g=sheet(),h=2.41+(floors-1)*1.11;
  box(g,navy,0,-1.24,0,width-.1,2.62,2.22);
  box(g,main===blue?teal:plum,0,h*.5,0,width,h,2.31);
  box(g,iron,0,.19,0,width+.11,.33,2.41);
  for(const s of both){
   box(g,copper,s*(width*.5-.093),h*.5,1.15,.17,h,.162);
   pane(g,navy,s*.803,.483,1.168,.611,.96);
   pane(g,s>0?glass:sun,s*.803,.545,1.189,.49,.794);
   pane(g,plum,s*.803,.937,1.21,.54,.063);
   for(let k=0;k<floors;k++){
    const side=s*width*.5,y=1.055+1.14*k;
    box(g,navy,side,y,.08,.034,.819,1.598);
    for(const j of [-1,0,1]){
     const a=.08+j*.484,x=side+.021*s;
     quad(g,glass,[x,y-.316,a-.188],[x,y+.316,a-.188],[x,y+.316,a+.188],[x,y-.316,a+.188])
    }
    box(g,copper,side,y-.405,.08,.109,.08,1.664)
   }
  }
  box(g,navy,0,.924,1.18,.74,1.848,.072);
  pane(g,strip,0,1.32,1.224,.453,.32);
  pane(g,gold,.21,.73,1.225,.081,.078);
  if(awningCol)awning(g,awningCol,0,2.17,1.145,width-.16);
  for(let k=1;k<floors;k++){
   box(g,copper,0,1.97+(k-1)*1.11,0,width+.113,.147,2.385);
   windowRow(g,width-.48,2.21+(k-1)*1.11,1.17,3,.716)
  }
  // The market can be approached from both sides of the viaduct.
  for(let i=0;i<floors;i++)windowRow(g,width-.17,.61+i*1.13,-1.192,3,.692);
  box(g,copper,0,h,0,width+.26,.21,2.536);
  box(g,main,0,h+.595,0,width+.255,1.057,2.524,.54);
  for(const i of [-2,-1,0,1,2]){
   const a=(width+.255)*i*.188,b=a*.54,y=h+.073,z=1.27;
   quad(g,i%2===0?gold:copper,[a-.043,y,z],[a+.043,y,z],[b+.033,y+1.05,z*.54],[b-.033,y+1.05,z*.54])
  }
  box(g,navy,0,h+1.127,0,width*.59,.15,1.44);
  box(g,strip,0,h+1.16,.737,width*.49,.093,.044);
  tower(g,plum,-.47,h+1.11,0,.212,.701,.894);
  tower(g,copper,-.47,h+1.76,0,.26,.16);
  stand(g,x,z,width+.24,3.43,h+1.97)
 }
 for(const [x,n,c,a] of [[4,2,red,red],[12,3,blue,null],[19,2,blue,blue],[27,2,red,red],[35,3,blue,null],[43,2,red,red]])house(x,17.04,n,c,a);
 for(const [x,n,c,a] of [[11.93,3,blue,red],[14.64,2,red,null],[18.96,2,blue,null],[27.02,2,blue,null],[32.98,2,red,null],[35.8,3,blue,red]])house(x,23.18,n,c,a,2.25);
 // Copper tram shed, inspection carriage and market stalls.
 {
  const g=sheet();
  box(g,navy,0,.5,0,10.78,5,3.53);
  box(g,teal,0,3.75,0,11.095,1.61,3.83,.69);
  box(g,copper,0,3.01,0,11.18,.206,3.9);
  windowRow(g,10.67,.52,1.787,13,1.77);
  box(g,plum,0,3,1.1,2.67,6,1.43);
  box(g,blue,0,6.54,1.1,3.1,1.36,1.99,.34);
  box(g,gold,0,7.41,1.1,.16,.53,.16);
  for(const s of both){
   box(g,copper,1.265*s,2.82,1.82,.165,5.62,.26);
   box(g,iron,4.51*s,4.16,.28,.66,1.92,.67);
   box(g,strip,4.51*s,4.705,.28,.744,.283,.731)
  }
  pane(g,navy,0,.16,1.862,1.91,2.85);
  pane(g,glass,0,2.35,1.89,1.53,.41);
  for(const [i,c] of [gold,navy,sun].entries()){
   const p=j=>[sin(j*tau/16)*(1.024-i*.092),4.62+cos(j*tau/16)*(1.024-i*.092),1.88+.015*i];
   for(let j=1;j<15;j++)tri(g,c,p(0),p(j),p(j+1))
  }
  pane(g,plum,0,4.55,1.935,.12,.712);pane(g,plum,.21,4.575,1.94,.482,.116);
  stand(g,47,38.47,11.23,3.91,7.72)
 }
 {
  const g=sheet();
  box(g,iron,0,.226,0,4.84,.427,1.89);
  box(g,red,0,1.17,0,4.542,1.593,1.74);
  box(g,gold,0,.59,0,4.63,.173,1.78);
  windowRow(g,4.44,1.033,.88,6,.707);
  box(g,teal,0,2.15,0,4.927,.55,1.966,.83);
  for(const i of both){
   box(g,navy,i*2.282,1.38,0,.078,.836,1.32);
   box(g,sun,i*2.338,.75,0,.091,.17,.26)
  }
  stand(g,50,44.5,4.95,1.98,2.49)
 }
 for(const [x,z,k] of [[25,45,0],[33,45,1],[25,52,2],[33,52,0],[27,57,1],[32,59,2]]){
  const g=sheet(),tone=[red,blue,pink][k];
  box(g,plum,0,.421,0,2.66,.834,1.681);
  box(g,copper,0,.891,0,2.848,.158,1.871);
  box(g,teal,0,2.66,-.347,2.89,.743,1.341,.611);
  awning(g,tone,0,2.801,.349,2.889);
  for(const i of both){
   box(g,copper,i*1.23,1.688,-.035,.137,1.751,.149);
   tower(g,k===0?gold:k===1?strip:pink,i*.945,1.732,.355,.207,.414);
   tower(g,plum,i*.945,2.124,.355,.122,.195)
  }
  for(let j=-3;j<=3;j++)tank(g,pick([[gold,red,0xff824f],[cyan,blue,ice],[pink,sun,red]][k]),j*.29,1.072,.54,.146,.155);
  stand(g,x,z-.51,2.957,2.02,3.06)
 }
 // Garden pools and paired spillways between the flowering maples.
 for(const p of [[5,44],[7,44,true],[10,44],[13,44,true],[5,48],[18,51,true],[6,52,true],[9,52],[12,52,true],[17,52],[4,56],[7,56,true],[4,60],[16,60,true]])tree(...p);
 for(const [x,z] of [[10,47],[12,58]]){
  tower(floor,iron,x,.041,z,2.38,.34,1.04,14,1.422);
  tower(floor,copper,x,.38,z,2.464,.09,.98,14,1.472);
  disc(floor,navy,x,.481,z,2.254,1.296,14);
  disc(floor,blue,x,.49,z,2.11,1.209,14);
  for(const s of both){
   box(floor,teal,x+1.4*s,.71,z-.52,.61,.5,.43);
   box(floor,steel,x+1.4*s,.99,z-.45,.699,.121,.617);
   box(floor,cyan,x+1.4*s,.77,z-.121,.464,.52,.156);
   disc(floor,ice,x+1.4*s,.502,z+.02,.509,.29)
  }
  for(let i=0;i<13;i++)slab(pool,i%2?cyan:ice,x+rnd()*2.8-1.4,.519,z+rnd()*1.28-.61,.08+.21*rnd(),.041)
 }
 // Beacon point, storm collectors and distribution cabinets.
 {
  const g=sheet();
  tower(g,navy,0,.035,0,1.38,1,.89,8,.946);
  tower(g,red,0,1,0,1.077,4.77,.612);
  for(let k=0;k<4;k++)tower(g,copper,0,1.54+k*1.1,0,1.1-k*.097,.24);
  tower(g,iron,0,5.61,0,.74,.51,1.75);
  tower(g,gold,0,6.12,0,1.307,.129);
  tower(g,glass,0,6.25,0,.718,1.64);
  for(let k=0;k<5;k++)tower(g,strip,0,6.33+k*.347,0,.773,.12);
  for(const i of both)for(const j of both)box(g,navy,i*.531,7.08,j*.531,.115,1.64,.115);
  tower(g,blue,0,7.786,0,1.041,1.066,.09);
  tower(g,sun,0,8.791,0,.138,.634,0,6);
  stand(g,58,7.5,2.73,2.616,9.46)
 }
 for(const [x,z] of [[70,13],[78,13],[58,27],[78,30]]){
  const g=sheet(),r=sheet();
  box(g,navy,0,.429,0,2.831,.829,1.858);
  box(g,blue,0,.871,0,2.949,.209,1.858);
  tower(g,teal,0,.975,0,.436,1.43,.68);
  for(const s of both){
   tower(g,iron,s*1.12,.966,-.214,.194,1.586);
   for(let k=0;k<4;k++)tower(g,k===3?strip:copper,s*1.12,1.26+.354*k,-.214,.27,.166)
  }
  for(let i=0;i<6;i++){
   const p=(a,b)=>[sin(a+i*tau/6)*b,cos(a+i*tau/6)*b,0];
   quad(r,i%2?blue:teal,p(0,.082),p(.28,1.27),p(.69,1.227),p(.66,.25));
   tri(r,strip,p(.33,1.24),p(.66,1.22),p(.55,.816))
  }
  box(g,gold,0,2.51,.55,.362,.361,.24);
  box(g,navy,0,2.51,.24,.221,.217,.61);
  const m=stand(g,x,z-.5,2.96,1.93,3.87),rotor=wire(mesh(r));
  rotor.position.set(0,2.51,.384);rotor.rotation.z=rnd()*tau;
  m.add(rotor);rotors.push(rotor)
 }
 for(const [x,z] of [[64,21],[66,39],[56,31]]){
  const g=sheet();
  box(g,navy,0,.757,0,2.835,1.512,.868);
  box(g,teal,0,.708,0,2.914,1.027,.933);
  for(let i=-2;i<=2;i++){
   box(g,steel,.521*i,.681,.463,.264,.971,.117);
   tower(g,plum,.521*i,1.51,0,.142,.644);
   for(let j=0;j<3;j++)tower(g,j===2?strip:copper,.521*i,1.629+.19*j,0,.189,.126)
  }
  stand(g,x,z,2.94,1.084,2.215)
 }
 for(const [x,z] of [[80,22],[51,10],[80,52],[16,56]]){
  const g=sheet();
  tower(g,copper,0,.046,0,.131,3.244,.59,6);
  box(g,navy,0,.346,0,.553,.667,.553);
  for(let j=0;j<3;j++){
   const k=2.8-j*.108-.066*j*j;
   quad(g,j%2?sun:red,[.49*j,k+.32,0],[.49*j,k-.31+.087*j,0],[.49*j+.49,k-.35+.032*j,0],[.49*j+.49,k+.213-.11*j,0])
  }
  stand(g,x+.024,z,2.97,.58,3.36)
 }
 // A mail packet moored just above the northern bollards at Cloud Docks.
 {
  const g=sheet();
  // Sweep octagonal ribs along the gas envelope and strap it to the gondola.
  const ring=(j,k)=>{
   const a=tau*j/20,b=tau*k/12;
   return [3.38*sin(a),4.677+1.677*cos(b)*cos(a),-2.67+1.59*sin(b)*cos(a)]
  };
  for(let j=-5;j<5;j++)for(let k=0;k<12;k++){
   const band=j===-3||j===2;
   const c=band?gold:j===-1||j===0?teal:k%2?red:0xea8243;
   quad(g,c,ring(j,k),ring(j+1,k),ring(j+1,k+1),ring(j,k+1));
  }
  for(const i of both){
   for(const z of [-1,1]){
    const x=i*1.49,m=-2.67+z*.717;
    quad(g,plum,[x,2.31,m],[x+.062,2.31,m],[x*1.665+.062,4.17,m],[x*1.665,4.17,m])
   }
   const x=i*3.02;
   quad(g,blue,[x,4.901,-2.67],[x+i*1.327,5.428,-2.67],[x+i*1.236,4.412,-2.67],[x,4.507,-2.67]);
   box(g,strip,x+i*.99,4.755,-2.668,.141,.61,.126)
  }
  box(g,plum,0,1.929,-2.6,3.68,1.106,1.52);
  box(g,copper,0,1.435,-2.6,3.87,.693,1.639);
  windowRow(g,3.52,1.859,-1.81,5,.429);
  tower(g,gold,0,6.289,-2.67,.176,.374,0);
  for(const i of both){
   box(g,copper,i*1.29,.332,0,.448,.681,.542);
   box(g,gold,i*1.29,.687,0,.559,.103,.63);
   const x=i*1.3;
   quad(g,ink,[x,.698,.06],[x,.608,.06],[x,2.541,-2.196],[x,2.631,-2.196]);
   box(g,teal,x,2.25,-2.52,.087,.77,1.745)
  }
  stand(g,68.5,48,8.74,8.735,6.72)
 }
 // The city sits on piers above the cloud layer. Snow lines and skyline windows
 // make distinct silhouettes at a distance without additional texture loads.
 const skyline=sheet(),cloud=sheet();
 function highrise(px,pz,h,w,d,baseY=-20){
  const close=px>-8&&px<92&&pz>0&&pz<71;
  const g=close?sheet():skyline,x=close?0:px,z=close?0:pz;
  const c=pick([0x332f5c,0x433f72,0x28325b,0x363464]);
  box(g,c,x,(baseY+h)/2,z,w,h-baseY,d);
  box(g,iron,x,h+.704,z,w*.79,1.41,d*.81,.826);
  box(g,navy,x,h+2.5,z,.177,2.276,.177);
  box(close?g:blink,rnd()<.5?gold:strip,x,h+3.649,z,.234,.222,.235);
  const levels=min(6,int((h-baseY)/1.23));
  for(let j=0;j<levels;j++){
   const y=h-.86-j*1.18;
   for(let i=-1;i<=1;i+=2){
    for(const s of both){
     const col=rnd()<.22?0xffab73:rnd()<.69?glass:0x656797;
     pane(g,col,x+w*i*.209,y,z+s*(d/2+.045),w*.225,.366);
     const u=x+s*(w/2+.045),v=z+d*i*.201,a=d*.089;
     quad(g,col,[u,y,v-a],[u,y,v+a],[u,y+.377,v+a],[u,y+.377,v-a])
    }
   }
  }
  if(close)stand(g,px,pz,w+.16,d+.16,h+3.91)
 }
 function peak(x,z,w,y){
  tower(skyline,0x332d5b,x,-20,z,w,20+y,0,6,w*.92);
  tower(skyline,0x977fae,x,y-.32*(20+y),z,w*.332,.32*(20+y)+.073,0,6,w*.311);
  tower(skyline,0xf4bed2,x,y-.19*(20+y),z,w*.207,.19*(20+y)+.16,0,6,w*.193)
 }
 for(let i=-27;i<115;i+=10){
  peak(i,-17-rnd()*8,11+rnd()*8,13+rnd()*19);
  peak(i,80+rnd()*9,12+rnd()*8,11+rnd()*15);
  if(i<78){
   peak(-20-rnd()*8,i,12+rnd()*8,16+rnd()*17);
   peak(102+rnd()*9,i,12+rnd()*8,14+rnd()*17)
  }
 }
 for(let i=-9;i<98;i+=6.25){
  highrise(i,-4+rnd()*5,-1+rnd()*12,2.1+rnd()*2,3);
  highrise(i,67+rnd()*4,-1+rnd()*8,2.5+rnd()*1.73,4);
  if(i<68){
   highrise(-9+rnd()*5,i,-1+rnd()*12,3,2.72+rnd()*1.43);
   highrise(90+rnd()*4,i,-1+rnd()*9,3,2.72+rnd()*1.43)
  }
 }
 for(const [x,z] of [[1,27],[8,36],[12,37],[6,40],[34,37],[38,37],[60,60],[39,60],[58,49],[46,9],[45,5],[15,6],[10,4],[32,4],[68,7],[41,5],[83,32],[82,44]]){
  highrise(x,z,-1+rnd()*6,2.7,2.576)
 }
 for(let z=-4;z<79;z+=7)for(let x=-8;x<99;x+=7){
  const u=x+rnd()*3,v=z+rnd()*4;
  tower(cloud,pick([0x46467d,0x54467f,0x716290,0x71698f]),u,-16,v,8+rnd()*6,4+rnd()*5,.36,7);
 }
 slab(cloud,0x26284a,41,-18,33,209,203);
 base.add(mesh(floor),mesh(cloud));
 wire(add(power,true));wire(add(skyline));const bulbs=wire(add(blink,true)),ripples=add(pool,true);
 // Sparse rain across the outer ridge, easing after the power returns.
 const showers=[sheet(),sheet()];
 for(let i=0;i<316;i++){
  const x=rnd()*84,z=rnd()*67;
  if(x<47&&z<37)continue;
  const y=rnd()*8.5,h=.165+.268*rnd(),u=x+h*.323;
  for(const j of [0,1]){
   const a=x+j*2.7455,v=y+j*8.5,b=u+j*2.7455;
   quad(showers[i%2],0x95b3da,[a,v,z],[a+.013,v,z-.017],[b+.013,v+h,z-.017],[b,v+h,z])
  }
 }
 const drops=showers.map(m=>add(m,true));
 let last;
 return function update(t,p){
  const up=!!p.storm.power;
  if(up!==last){for(const fn of updates)fn(up);last=up}
  for(let i=0;i<2;i++){
   const m=drops[i];
   m.visible=t!==0&&(!up||!i);m.position.y=-((t*9.74)%8.5);
   m.position.x=.323*m.position.y
  }
  for(let i=0;i<rotors.length;i++)rotors[i].rotation.z=i*.754+(up?t*2.536:0);
  bulbs.visible=sin(t*3.82)<.762;
  ripples.position.x=sin(t*1.915)*.285;
  ripples.position.z=cos(t*2.866)*.165
 }
};
;

// spire-works.js
// The switchyard and the High Array share Stormspire's elevated steelwork.
// Build against the story's blocked mask. The six retractable sections
// are independent so the grid can come alive without changing scenes.
window.makeSpireWorks=function(id,base,{world,batch,dynamic,landmark}){
 const T=window.THREE,peak=id==='summit',{PI,cos,sin,min,max,abs}=Math,tau=2*PI,signs=[-1,1];
 const navy=0x121a34,iron=0x29314e,tin=0x545d83,steel=0x8da2c9,silver=0xc9e4f8,
  rust=0x793849,brass=0xb45d3e,copper=0xf58f42,gold=0xffca55,lemon=0xfff4b5,
  blue=0x2173a8,sky=0x37b6db,ice=0x60f6ff,pale=0xe9ffff,orchid=0xc699ef;
 let seed=peak?731887:731888;
 function rand(){return (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296}
 const pick=a=>a[Math.floor(rand()*a.length)],clamp=v=>max(0,min(1,v)),ease=k=>k*k*(3-2*k);
 const group=()=>new T.Group(),V=(...args)=>new T.Vector3(...args),up=V(0,1,0);
 const paints=new Map(),forms=new Map(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),
  gem=new T.OctahedronGeometry(),rock=new T.IcosahedronGeometry(),anim=[],lights=group(),standby=group();
 function piece(g,a,c,x,y,z,w,h,d){
  if(!paints.has(c))paints.set(c,new T.MeshLambertMaterial({color:c}));
  const o=new T.Mesh(a,paints.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
 }
 const box=(g,c,x,y,z,w,h,d)=>piece(g,cube,c,x,y,z,w,h,d);
 const jewel=(g,c,x,y,z,r,h=r,b=r)=>piece(g,gem,c,x,y,z,r,h,b);
 const blob=(g,c,x,y,z,r,h,b)=>piece(g,rock,c,x,y,z,r,h,b);
 function plate(g,c,x,y,z,w,d,a=0){
  const o=piece(g,plane,c,x,y,z,w,d,1);
  o.rotation.order='YXZ';o.rotation.x=-PI/2;o.rotation.y=a;return o
 }
 function pipe(g,c,x,y,z,r,h,n=10,t=r,open=false){
  const k=[n,t/r,open].join();
  if(!forms.has(k))forms.set(k,new T.CylinderGeometry(t/r,1,1,n,1,open));
  return piece(g,forms.get(k),c,x,y,z,r,h,r)
 }
 function beam(g,c,p,q,r,n=5,cap=false){
  const [x,y,z]=p,[a,b,d]=q,u=V(a-x,b-y,d-z);
  const o=pipe(g,c,(a+x)/2,(b+y)/2,(d+z)/2,r,u.length(),n,r,!cap);
  o.quaternion.setFromUnitVectors(up,u.normalize());return o
 }
 function disc(g,c,x,y,z,r,d=r,n=24){
  if(!forms.has(n))forms.set(n,new T.CircleGeometry(1,n));
  const o=piece(g,forms.get(n),c,x,y,z,r,d,1);o.rotation.x=-PI/2;return o
 }
 function moving(g,fn){const o=batch(g);dynamic.add(o);anim.push((t,p,f,cam)=>fn(o,t,p,f,cam));return o}
 function lead(g,a,b,dip,r=.065,c=navy){
  const p=k=>[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k-dip*4*k*(1-k),a[2]+(b[2]-a[2])*k];
  for(let i=0;i<7;i++)beam(g,c,p(i/7),p((i+1)/7),r,4)
 }
 // A rectangular machine housing fills each non-walkable patch in the main hall.
 const {W,H}=world;
 const deck=Array.from({length:H},(_,z)=>Array.from({length:W},(_,x)=>+!world.blocked.has(x+','+z)));
 const cell=(x,z)=>deck[z]?.[x];
 const bridge=(x,z)=>!peak&&x>=17&&x<=19&&z>=9&&z<=14;
 for(const [l,t,r,b] of peak?[[8,7,14,8]]:[[14,5,22,6],[4,14,10,16],[26,14,32,16],[16,17,20,19],[7,21,9,23],[28,24,30,24],[17,9,19,14]]){
  for(let z=t;z<=b;z++)deck[z].fill(1,l,r+1)
 }
 // Paint narrow connecting spans in ridged tread. Lights and edge rails
 // follow the walk mask, including the crossings at the tram and recorder.
 const spans=peak?[[17,17,23,18],[6,18,7,24],[29,10,30,10],[35,8,39,9],[31,13,37,14],
   [44,16,45,19],[25,19,26,21],[28,23,42,24],[13,25,20,26],[7,29,8,31],[12,34,20,35],
   [19,36,20,36],[24,27,25,34],[28,35,36,36],[39,25,40,29]]:
  [[11,17,13,19],[23,17,25,19],[11,23,13,24],[23,23,25,24],
   [33,18,41,19],[5,25,6,31],[26,26,27,30],[42,11,43,13],[50,15,57,16],[62,15,63,23],
   [44,21,45,24],[41,25,55,26],[41,27,42,30],[44,33,59,34],[60,29,61,41],[50,35,51,41],
   [52,44,59,45],[35,44,44,45],[33,32,37,33],[26,35,27,39],[29,42,31,43],[30,44,31,45],
   [13,42,21,43],[8,36,9,40],[12,33,24,34]];
 for(const [l,t,r,b] of spans)for(let z=t;z<=b;z++)for(let x=l;x<=r;x++)if(cell(x,z))deck[z][x]=r-l>=b-t?2:3;
 function floor(){
  for(let z=0;z<H;z++)for(let x=0;x<W;){
   if(!cell(x,z)||bridge(x,z)){x++;continue}
   const start=x;
   do{
    const k=cell(x,z);
    if(k>1){
     for(let j=0;j<3;j++){
      const u=x+(k===2?j-1:0)/3,v=z+(k===3?j-1:0)/3;
      plate(base,peak?0x47659a:0x9a543f,u,.012,v,k===2?.296:1,k===3?.296:1);
      plate(base,peak?0x95c8ea:0xdf945e,u-(k===2?.107:0),.015,v-(k===3?.107:0),k===2?.063:1,k===3?.063:1)
     }
    }else{
     plate(base,pick(peak?[0x797eaa,0x858bb4,0x76749e,0x8185ad]:[0x576080,0x656987,0x555775,0x615d7b]),x,.012,z,.966,.966);
     plate(base,peak?0xaebbe1:0x818bad,x,.015,z-.453,.91,.034);
     for(const s of signs)plate(base,iron,x+s*.369,.017,z+s*.366,.067,.064);
     if(rand()<.3)plate(base,peak?0x686d97:0x414762,x+rand()*.43-.2,.017,z+rand()*.49-.27,.09+rand()*.17,.03)
    }
    x++
   }while(cell(x,z)&&!bridge(x,z));
   box(base,iron,(x+start-1)/2,-.254,z,x-start,.504,1);
  }
  // Extend the lift threshold past the boundary without fencing off its doors.
  const exitX=peak?11:18,exitZ=peak?20:29;
  box(base,iron,exitX,-.24,exitZ+1.117,3.069,.46,1.426);
  box(base,navy,exitX,-1.067,exitZ+1.589,2.68,1.78,1.398);
  if(peak){
   box(base,iron,17.599,-.204,14,.282,.378,2.682);
   box(base,navy,19.115,-.589,14,3.071,.839,2.657)
  }
  // Rounded deck ends are already trimmed in the original mask.
  for(const vertical of [false,true])for(const s of signs){
   for(let b=0;b<(vertical?W:H);b++){
    const edge=a=>{
     if(s===1&&(!vertical&&b===exitZ&&abs(a-exitX)<2||vertical&&peak&&b===17&&abs(a-14)<2))return false;
     return vertical?cell(b,a)&&!bridge(b,a)&&!cell(b+s,a):cell(a,b)&&!bridge(a,b)&&!cell(a,b+s)
    };
    for(let a=0;a<(vertical?H:W);){
     if(!edge(a)){a++;continue}
     const start=a;do{a++}while(edge(a));
     const len=a-start,mid=(start+a-1)/2;
     const pos=(i,y,offset)=>vertical?[b+s*offset,y,i]:[i,y,b+s*offset];
     const strip=(g,c,y,h,d,offset=.445)=>box(g,c,...pos(mid,y,offset),vertical?d:len,h,vertical?len:d);
     strip(base,navy,-.237,.574,.163);
     strip(base,peak?blue:brass,-.37,.089,.187);
     strip(base,peak?steel:0xd88143,.05,.053,.2,.396);
     strip(base,iron,.549,.092,.082);
     strip(lights,ice,.606,.049,.087);
     if(!peak)strip(standby,0xffb442,.606,.033,.087);
     const n=Math.ceil(len/2.2);
     for(let i=0;i<=n;i++) {
      const k=start-.5+len*i/n;
      box(base,iron,...pos(k,.15,.445),.113,.991,.113);
      box(base,peak?silver:copper,...pos(k,.663,.445),.169,.093,.169)
     }
    }
   }
  }
 }
 function footing(x,z,r){
  pipe(base,navy,x,-4.94,z,r*.529,8.95,8,r*.47);
  pipe(base,iron,x,-1.01,z,r*.57,1.11,8,r);
  pipe(base,peak?steel:brass,x,-.93,z,r*.805,.113,8,r*.858,true);
  pipe(lights,ice,x,-.743,z,r*.89,.078,8,r*.927,true)
 }
 function stairs(x,z,n){
  for(let i=0;i<n;i++){
   plate(base,navy,x,.024,z+.25*i,2.7,.224);
   plate(base,steel,x,.027,z+.25*i-.071,2.6,.057);
   plate(lights,ice,x,.03,z+.25*i-.071,1.41,.057);
   if(!peak)plate(standby,gold,x,.03,z+.25*i-.071,1.41,.057)
  }
 }
 function drawbridge(){
  for(let i=0;i<6;i++){
   const g=group();
   box(g,navy,0,-.217,0,3,.44,.99);
   for(let j=0;j<4;j++){
    box(g,blue,0,-.029,j*.25-.375,2.94,.088,.207);
    plate(g,sky,0,.018,j*.25-.45,2.97,.047)
   }
   for(const s of signs){
    for(const z of [-.17,.27])plate(g,pale,s*.25,.026,z,.62,.099,s*-.54);
    box(g,iron,s*1.43,.081,0,.164,.67,.953);
    box(g,ice,s*1.43,.44,0,.169,.061,.983);
    box(g,brass,s*1.49,-.131,0,.18,.16,.785)
   }
   moving(g,(o,t,p,f)=>{
    const k=f?.kind==='reboot'?ease(clamp((f.age-.18-.24*i)/.396)):1;
    o.visible=p.power&&k>0;
    o.position.set(18,-2.65*(1-k),14-i+1.3*(1-k));
    o.rotation.x=(1-k)*.64
   })
  }
  for(const s of signs){
   box(base,iron,18+s*1.38,-2.23,11.5,.34,.516,6.33);
   box(base,brass,18+s*1.38,-1.96,11.5,.29,.048,6.33)
  }
  for(const z of [8.49,14.51]){
   for(const s of signs)box(standby,rust,18+s*1.353,.284,z,.17,.73,.191);
   box(standby,navy,18,.486,z,2.79,.238,.109);
   for(let i=-4;i<=4;i++)box(standby,gold,18+i*.284,.49,z,.144,.229,.124).rotation.z=-.4
  }
 }
 // Banks of insulated copper windings. All tall pieces use the normal
 // camera occlusion test, including their powered inserts and moving parts.
 function tower(x,z,h){
  const g=group(),electro=group();
  pipe(g,navy,0,h*.38-2,0,.519,h*.8+4,8,.381);
  for(const f of [.06,.27,.58,.69])pipe(g,tin,0,h*f,0,.624,.24,8,.602);
  for(let i=0;i<6;i++)pipe(g,i%2?brass:copper,0,h*(.307+.042*i),0,.594,h*.04,10,.548,true);
  for(let i=0;i<3;i++){
   pipe(g,iron,0,h*(.727+.064*i),0,.745,h*.054,10,.39);
   pipe(electro,ice,0,h*(.705+.064*i),0,.753,.063,10,.734,true)
  }
  pipe(g,steel,0,h*.904,0,.19,h*.178,8,.154);
  blob(g,gold,0,h,0,.398,.398,.398);blob(electro,pale,0,h,0,.447,.447,.447);
  const mast=landmark(g,x,z,1.64,1.64,h+.64);
  moving(electro,(o,t,p)=>{o.visible=(peak||p.power)&&mast.visible;o.position.set(x,0,z)})
 }
 function bolt(g,a,b,n,c,w=.061){
  const p=(i,d)=>a.map((v,j)=>v+(b[j]-v)*i/n+(i===0||i===n?0:d[j]));
  let prev=a;
  for(let i=1;i<=n;i++){
   const next=p(i,[.47*sin(i*3.7),.57*sin(i*2.29),.13*cos(i)]);
   beam(g,c,prev,next,w,4);prev=next
  }
 }
 function crank(x,z,r,baseY=0,dir=1){
  const frame=group(),wheel=group(),p=(u,v,w)=>[u*r,v*r+baseY,w*r],y=baseY+2.6*r;
  box(frame,navy,0,y*.5-3,0,3.11*r,y+6,1.96*r);
  for(const side of signs){
   box(frame,tin,side*r*1.24,y*.5,0,.314*r,y+1,2*r);
   for(let i=0;i<5;i++)box(frame,i%2?copper:brass,...p(1.24*side,.53*i,0),.42*r,.18*r,r*2.13)
  }
  const axle=(g,c,z0,z1,a)=>beam(g,c,p(0,1.33,z0),p(0,1.33,z1),r*a,20,true);
  axle(frame,tin,.96,1.04,1.206);axle(frame,brass,1.03,1.115,1.115);axle(frame,navy,1.1,1.15,1.03);
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   box(wheel,i%2?steel:tin,.653*r*sin(a),.653*r*cos(a),0,.241*r,.595*r,.145*r).rotation.z=.245-a;
   box(wheel,gold,.933*r*sin(a),.933*r*cos(a),.078*r,.123*r,.069*r,.073*r).rotation.z=-a
  }
  for(const [c,b,d] of [[copper,.367,.136],[iron,.274,.17],[ice,.146,.19]])beam(wheel,c,[0,0,0],[0,0,d*r],b*r,10,true);
  const fixed=landmark(frame,x,z,3.24*r,2.95*r,y+.56);
  moving(wheel,(o,t,p)=>{o.visible=fixed.visible;o.position.set(x,baseY+1.33*r,z+1.275*r);o.rotation.z=p.power?dir*t*1.8:0})
 }
 function trough(x,z,w,d,cold=false){
  const ripples=group(),steam=group();
  box(base,iron,x,-3,z,w,1,d);
  for(const s of signs){
   box(base,tin,x+s*w*.5,-2.387,z,.279,.434,d);
   box(base,tin,x,-2.353,z+s*d*.5,w,.406,.362);
   for(let i=0;i<d;i+=1.67)box(base,navy,x+s*w*.5,-2.132,z+i-d/2,.193,.097,.164)
  }
  for(const [i,c] of (cold?[0x14638c,0x2286a8,0x2fb9d0]:[0x912638,0xcb4336,0xf67832]).entries()){
   plate(base,c,x,-2.403+i*.018,z,w-.25-i*.66,d-.38-i*.52)
  }
  for(let i=0;i<d*2;i++){
   const u=x+(rand()-.5)*(w-1.6),v=z+(rand()-.5)*(d-1.8);
   plate(ripples,pick(cold?[ice,0x177ba7,pale]:[0xb54e40,lemon,gold]),u,-2.323+rand()*.042,v,.18+rand(),.068+rand()*.189);
   if(i%2)jewel(steam,cold?ice:gold,u,-.51-rand()*1.46,v,.054,.113,.045)
  }
  moving(ripples,(o,t)=>{o.position.set(.23*sin(t),0,.61*cos(t*.71))});
  moving(steam,(o,t)=>{o.position.set(.34*cos(t*2),.61*sin(t*1.58),.49*sin(t*2))})
 }
 function pressure(x,z,needle){
  const g=group();
  pipe(g,copper,0,-1.6,0,.646,7.2,9);
  for(let i=-1;i<4;i++)pipe(g,brass,0,i*.67-.38,0,.736,.21,9);
  for(const [d,r,c] of [[.25,1.23,navy],[.397,1.146,brass],[.429,1.035,copper],[.51,.948,iron],[.55,.856,lemon]]){
   beam(g,c,[0,2.26,0],[0,2.26,d],r,18,true)
  }
  const point=(r,a,d)=>[r*sin(a),2.26+r*cos(a),d];
  for(let j=-5;j<6;j++){
   const a=j*.364;
   beam(g,j>2?0xbf343a:iron,point(.551,a,.583),point(.742,a,.583),.035,4)
  }
  beam(g,rust,point(.64,needle,.63),point(-.219,needle,.63),.069);
  jewel(g,tin,0,2.26,.64,.152);
  landmark(g,x,z,2.57,1.62,3.53)
 }
 function fuses(x,z,n){
  const g=group(),lamps=group();
  box(g,iron,0,-.51,0,n*1.076,5.4,1.047);
  box(g,steel,0,2.239,0,n*1.108,.179,1.166);
  for(let k=0;k<n;k++){
   const u=(k-(n-1)*.5)*1.074;
   pipe(g,navy,u,1.11,.416,.367,1.96,9);
   for(const y of [.219,1.958])pipe(g,copper,u,y,.414,.463,.314,9,.437);
   for(let i=0;i<5;i++){
    box(g,i===0?gold:rust,u,.55+i*.261,.762,.481,.172,.125);
    box(lamps,ice,u,.55+i*.261,.838,.475,.175,.04)
   }
  }
  const body=landmark(g,x,z,n*1.13,2.06,2.65);
  moving(lamps,(o,t,p)=>{o.position.set(x,0,z);o.visible=body.visible&&p.power})
 }
 function coalLift(){
  const g=group(),bucket=group();
  for(const s of signs){
   box(g,tin,s*1.933,.674,0,.178,12.7,.312);
   beam(g,iron,[s*1.437,-4,0],[s*1.437,6.71,0],.071);
   for(let i=0;i<6;i++)box(g,brass,s*1.933,1.514*i-3,0,.331,.257,.521)
  }
  box(g,iron,0,6.79,0,4.39,.417,.576);
  box(g,copper,0,6.98,0,4.507,.164,.633);
  box(bucket,iron,0,0,0,3.4,1.72,1.86);
  box(bucket,brass,0,.556,0,3.48,.266,1.942);
  for(let i=0;i<27;i++)blob(bucket,pick([0x161630,iron,0x242841]),(rand()-.5)*2.84,.858+rand()*.341,rand()*1.29-.58,.37,.374,.42);
  for(let i=-5;i<=5;i++)box(bucket,gold,i*.287,-.348,.942,.123,.428,.068).rotation.z=-.56;
  const poles=landmark(g,64.227,36.8,4.59,2.304,7.22);
  moving(bucket,(o,t,p)=>{
   o.visible=poles.visible;o.position.set(64.227,p.power?1.14+sin(t*.714)*2.74:.69,36.8)
  })
 }
 function grid(){
  // Service pipes criss-cross the machine pit below the cooling pond and smelter.
  box(base,navy,35,-7,27,132,.3,132);
  for(const vertical of [true,false]){
   for(let i=-3;i<(vertical?79:60);i+=3.63){
    const y=vertical?-4.52:-5.61;
    const p=n=>vertical?[i,y,n]:[n,y,i],col=rand()>.52?brass:tin;
    beam(base,col,p(-12),p(84),.337,7);
    for(let j=-2;j<72;j+=6.39)beam(base,col===brass?copper:iron,p(j),p(j+.419),.421,7,true)
   }
  }
  for(const vertical of [true,false])for(const s of signs){
   const point=(n,y,offset=0)=>vertical?[35+s*(45+offset),y,n]:[n,y,27+s*(38+offset)];
   const size=(w,d)=>vertical?[d,w]:[w,d];
   for(let i=-16;i<(vertical?74:89);i+=7){
    const span=(k,y,w,h,c,delta=0)=>{
     const [a,b]=size(w,.41);box(base,c,...point(i+k,y,delta),a,h,b)
    };
    span(0,4,7,21,iron);span(0,2.5,6.1,10,navy,-.41);span(-3.226,4,.628,21,tin,-.68);
    for(let m=0;m<9;m++)span(0,m*.862-1.24,5.32,.44,m===5?brass:0x353758,-.614);
    for(const y of [-1.683,6.952,8.282])beam(base,y>8?copper:tin,point(i-3.5,y,-1.12),point(i+3.5,y,-1.12),.303,7);
    box(lights,ice,...point(i,3.09,-.936),vertical?.239:4,.166,vertical?4:.239)
   }
  }
  trough(8.114,42.38,8.3,15.83,true);trough(17.82,43.54,4.528,16.51);
  trough(48.079,32.54,4.882,30.37);trough(65.58,21.02,4.11,17.28);
  for(const f of [[18,6,4.2],[7,19,4.2],[29,19,4.2],[18,21,5],[41,8,2],[46,16,3],[60,12,3],[60,26,3],[40,33,3],[48,44,3],[63,44,3],[33,47,3],[25,42,3],[8,43,3],[8,34,2.7],[28,33,2.7]])footing(...f);
  stairs(18,26.98,10);
  for(const s of signs){
   tower(18+s*5.29,7.82,5.67);tower(18+s*15.78,16.81,7.33);
   tower(18+s*6.44,27.67,5.69);tower(18+s*2.77,29.04,3.31);
   // Braided cathode feeds are safe below every crossing.
   lead(base,[18+s*5.29,-.55,7.82],[18+s*15.78,-.55,16.81],2.057,.179,brass);
   lead(base,[18+s*5.29,-.77,7.82],[18+s*15.78,-.76,16.81],3.39,.114,navy);
   const arc=group();
   bolt(arc,[18+s*5.29,5.67,7.82],[18+s*15.78,7.33,16.81],13,ice,.071);
   moving(arc,(o,t,p,_,cam)=>{
    const u=cam?.position;
    o.visible=p.power&&sin(t*3.17+s)>-.18&&(!u||abs(u.x-18-s*10.51)>7.5||u.z>18.6||u.z<5.12);
   });
   for(const x of [18+s*4.12,18+s*8.49]){
    for(const z of [17.54,19.23,23.18,24.245]){
     plate(base,navy,x,.023,z,.563,.335);
     plate(standby,gold,x,.026,z,.449,.191);plate(lights,ice,x,.026,z,.449,.191)
    }
   }
  }
  for(let j=0;j<3;j++){
   const g=group();
   box(g,brass,0,.435,0,.957,.966,.937);
   for(const s of signs)box(g,copper,0,.448,.482,.094,1.185,.06).rotation.z=s*.789;
   box(g,copper,0,.932,0,.969,.068,.954);
   landmark(g,28+j,24,1,1,1.12)
  }
  // Recessed generators are separate from the two player-operated turbines.
  crank(59.8,6.063,2.24,-.61);crank(53.89,20.47,2.301,-.485,-1);
  crank(55.92,39.02,1.995,-.22);crank(6.976,7.452,1.87,-.45,-1);
  crank(28.947,7.73,2.019,-.11);crank(20.147,37.98,1.352,-.84);
  fuses(40.26,5.03,3);fuses(46.61,12.26,3);fuses(37.074,29.04,3);fuses(56.79,30.42,2);
  for(let i=0;i<3;i++)pressure(32.94+i*3.491,39.12+i%2*1.428,(i-1)*.829);
  coalLift();drawbridge()
 }
 function skyline(){
  box(base,0x695ea9,26,-17.4,21,178,1,166);
  const mist=group(),stars=group();
  for(let x=-29;x<84;x+=7)for(let z=-28;z<76;z+=7){
   const u=x+rand()*4,v=z+rand()*3,y=-10+rand()*4.1,k=rand()*2;
   blob(base,0x8378bc,u,y-1.2,v,7.8,2.3,7.5);
   blob(base,0xcab4e5,u-1,y+.14,v,5.8,1.53,5.1);
   blob(base,pick([0xbbabe7,0xebc9df,0xd4bce9]),u+.44,y+.74,v+k,3.41,1.04+k*.71,3.5);
   if(rand()<.49)blob(mist,0xfbdeda,u,y+2.65,v,4.6,.383,.712)
  }
  moving(mist,(o,t)=>{o.position.set(3.17*sin(t*.158),0,1.124*cos(t*.131))});
  // A ring of snowbound peaks and weather fronts below the upper dishes.
  for(let i=0;i<59;i++){
   const a=i*2.39996,x=26+cos(a)*(46+rand()*12),z=21+sin(a)*(42+rand()*11);
   const h=12.8+rand()*11,r=5.5+rand()*7;
   pipe(base,pick([0x504e97,0x7263a2,0x444283]),x,h*.5-15,z,r,h,7,0);
   pipe(base,pick([0xf1dcff,0xcacaf9,0xebc5eb]),x,h*.906-15,z,r*.207,h*.194,7,0);
   if(i%2)blob(base,0xffbfc7,x,-2+rand()*3,z,7,1.01,4.72)
  }
  for(let i=0;i<420;i++){
   const x=-5+rand()*62,z=-6+rand()*55,y=6+rand()*17;
   jewel(stars,pick([ice,silver,lemon,pale]),x,y,z,.034+rand()*.052,.097,.058)
  }
  moving(stars,(o,t)=>{o.position.set(.14*sin(.21*t),.427*cos(t*.59),0)});
  // Two-tone ribbons over the peaks, curved to meet at their edges.
  for(const j of [0,1,2]){
   const ribbon=group();
   const profile=i=>{
    const u=-13+i*1.87,h=3+1.3*sin(i*.389)+rand()*.92;
    const y=5.5+.48*j+sin(i*.233)*1.74;
    const z=-11-.5*j+2.71*cos(i*.421);
    const pt=(v)=>j===1?[58-z*.71,v,u]:[u,v,j===2?43-z:z];
    return [pt(y),pt(y+.33),pt(y+h*.52),pt(y+h)]
   };
   let prev=profile(0);
   const shades=[[0x9ffff0,0x69cdde,0x8999da],[0xc8e3ff,0x80b0ed,0x8177c8],[0xe2b0ff,0xae85f4,0x977ecf]][j];
   for(let i=1;i<=42;i++){
    const next=profile(i);
    for(let k=0;k<3;k++){
     const [a,b,c,d]=[prev[k],next[k],next[k+1],prev[k+1]];
     const geo=new T.BufferGeometry().setFromPoints([a,b,c,a,c,d].map(p=>V(...p)));
     geo.computeVertexNormals();piece(ribbon,geo,shades[k],0,0,0,1,1,1)
    }
    prev=next
   }
   moving(ribbon,(o,t)=>{o.position.y=.24*sin(j+1.15*t)})
  }
  // Constellation cable below the Moon Platform.
  const chain=[[1,38],[3,38.82],[6.78,40.37],[9.724,39.5],[11,40.19],[14,39.11],[18,40.76]];
  for(let i=0;i<chain.length;i++){
   const pt=j=>[chain[j][0],-1.27,chain[j][1]];
   if(i)beam(base,silver,pt(i-1),pt(i),.036);
   for(let j=0;j<2;j++)jewel(base,j?lemon:gold,...pt(i),.542-j*.134,.143,.159).rotation.y=j*PI*.5
  }
 }
 function dish(x,z,angle,r){
  const g=group();
  // A receiver at the focus and three spars sit above each parabolic shell.
  const y=1.87*r;
  pipe(g,navy,0,-1.942,0,.362*r,4+2*y,9,.516*r);
  pipe(g,tin,0,.289*r,0,.713*r,1.374*r,9,.63*r);
  for(let j=0;j<3;j++)pipe(g,ice,0,j*.193*r,0,.718*r,.077*r,9,.696*r,true);
  for(const s of signs)beam(g,steel,[s*.818*r,-1.94,0],[s*.281*r,y,0],r*.072);
  beam(g,copper,[0,y,-.518*r],[0,y,.519*r],r*.418,10,true);
  beam(g,navy,[0,y,-.56*r],[0,y,.558*r],r*.269,10,true);
  const bowl=group(),R=1.89*r;
  for(let i=0;i<4;i++){
   const a=i*.25,b=a+.25;
   pipe(bowl,[iron,tin,steel,silver][i],0,.27*r+.401*r*(a*a+b*b),0,max(.078,a)*R,.802*r*(b*b-a*a),20,R*b,true)
  }
  pipe(bowl,copper,0,1.081*r,0,1.91*r,.123*r,20,1.934*r,true);
  pipe(bowl,lemon,0,1.174*r,0,1.934*r,.083*r,20,1.941*r,true);
  pipe(bowl,blue,0,.336*r,0,.334*r,.264*r,8,.262*r);
  for(let i=0;i<3;i++){
   const a=tau*i/3;
   beam(bowl,iron,[R*.94*sin(a),r,R*.94*cos(a)],[0,2.523*r,0],.065*r)
  }
  blob(bowl,brass,0,2.46*r,0,.32*r,.35*r,.332*r);
  blob(bowl,gold,0,2.571*r,0,.27*r,.28*r,.27*r);
  jewel(bowl,pale,0,2.808*r,0,.108*r,.275*r,.108*r);
  bowl.rotation.order='YXZ';bowl.rotation.z=angle;bowl.rotation.y=.24*sin(x);
  bowl.position.y=y;g.add(bowl);
  landmark(g,x,z,5.89*r,4.56*r,4.91*r)
 }
 function ring(){
  // Bright radar marks and a brass lightning bolt in the central arena.
  for(const [j,c] of [navy,steel,iron,copper,gold,navy,blue,0x32436e].entries()){
   const radius=5.206-j*.137;
   disc(base,c,11,.023+j*.003,13.06,radius,radius*.697,48)
  }
  for(let j=0;j<36;j++){
   const a=j*tau/36;
   plate(base,j%3?steel:lemon,11+sin(a)*4.818,.046,13.06+cos(a)*3.331,j%3?.062:.148,j%3?.251:.51,a)
  }
  for(const [j,c] of [blue,ice,0x1d3a63].entries())disc(base,c,11,.047+.003*j,13.06,2.55-j*.144,1.85-j*.103,42);
  function mark(points,c){
   const geo=new T.BufferGeometry().setFromPoints(points.map(([x,z])=>V(11+x,.061,13.06+z)));
   geo.computeVertexNormals();piece(base,geo,c,0,0,0,1,1,1)
  }
  const tip=[-.734,1.452],mid=[.223,-.193],inner=[-.092,.187],left=[-1.286,.187];
  mark([[1.032,-1.328],[-.225,-1.328],mid],lemon);
  mark([[-.225,-1.328],left,mid],gold);
  mark([left,inner,mid],gold);mark([mid,inner,tip],gold);
  mark([mid,tip,[1.277,-.193]],copper);
  // The guardian's platform lies just beyond the travel mask.
  for(const [j,c] of [iron,blue,ice,0x3d4564].entries())disc(base,c,11,.031+j*.004,7.96,3.27-j*.164,1.39-j*.084,36);
  stairs(11,18.183,9);
  for(const s of signs){
   tower(11+s*5.263,8.21,5.746);
   tower(11+s*7.316,15.34,5.908);
   tower(11+s*2.876,19.76,3.411);
   lead(base,[11+s*5.263,-.163,8.21],[11+s*7.316,-.186,15.34],3.6,.177);
   const arcs=group();
   bolt(arcs,[11+s*5.26,5.73,8.21],[11+s*7.314,5.928,15.346],10,pale);
   bolt(arcs,[11+s*5.26,5.73,8.21],[11+s*8.704,9.83,-2.711],13,ice);
   moving(arcs,(o,t,p,_,cam)=>{
    const pos=cam?.position;
    o.visible=(!pos||abs(pos.x-11-s*6.24)>2.41||pos.z>17.628||pos.z<5.04)&&sin(t*3.109+s)>.04
   })
  }
 }
 function bell(){
  const frame=group(),bell=group();
  for(const s of signs){
   box(frame,iron,s*1.781,1.437,0,.243,5.783,.318);
   box(frame,copper,s*1.781,.08,0,.484,.706,.587);
   for(let i=0;i<2;i++)box(frame,gold,s*1.783,3.618+.27*i,0,.396,.108,.455)
  }
  box(frame,brass,0,4.285,0,4.48,.443,.647);
  box(frame,gold,0,4.576,0,4.654,.149,.705);
  pipe(bell,iron,0,-.427,0,.149,1.137,7);
  for(const [y,r,a,h,c] of [[-.611,.586,.12,.376,gold],[-1.029,.768,.587,.53,copper],[-1.589,.792,.769,.594,brass],
    [-1.916,1.31,.79,.346,copper],[-2.141,1.362,1.348,.178,gold],[-.923,.798,.752,.096,gold],[-1.63,.845,.839,.128,gold]]){
   pipe(bell,c,0,y,0,r,h,16,a)
  }
  jewel(bell,copper,0,-2.326,0,.323,.373,.323);
  for(const s of signs)jewel(bell,lemon,0,-1.281,s*.796,.173,.302,.136);
  const fixed=landmark(frame,24,40.367,4.719,3.774,4.79);
  moving(bell,(o,t)=>{o.position.set(24,4.374,40.367);o.rotation.z=.139*sin(t*1.72);o.visible=fixed.visible})
 }
 function auroraGate(){
  const g=group();
  for(let j=0;j<24;j++){
   const a=-PI/2+j*PI/24,b=a+PI/24,p=(q,r)=>[r*sin(q),2.25+r*.679*cos(q),0];
   for(const [r,c,w] of [[3.06,iron,.155],[3.221,steel,.112],[2.94,ice,.086]]){
    beam(g,c,p(a,r),p(b,r),w)
   }
   const [x,y]=p(a,3.24);
   jewel(g,j%3?ice:pale,x,y+.129,0,.052,.189+rand()*.901,.037)
  }
  for(const s of signs){
   box(g,iron,3.054*s,.744,0,.383,3.438,.392);
   box(g,sky,3.049*s,1.483,.181,.125,1.24,.121);
   for(let j=0;j<3;j++)pipe(g,copper,3.054*s,.355+j*.164,0,.429,.114,8,.399);
   blob(g,ice,3.054*s,2.254,0,.393,.393,.393)
  }
  landmark(g,45.64,20.653,7.032,.948,5.74)
 }
 function moon(){
  // Form an actual crescent out of a tapering curved band rather than an opaque cutout.
  const g=group(),r=1.998;
  for(let j=0;j<19;j++){
   const point=(i,outer)=>{
    const a=-1.21+i*2.29/19,k=r*(outer?1:.971-.45*sin(PI*i/19));
    return [-k*cos(a)+.287,2.186+r*sin(a),0]
   };
   const a=point(j,true),b=point(j+1,true),c=point(j+1,false),d=point(j,false);
   const geo=new T.BufferGeometry().setFromPoints([a,b,c,a,c,d].map(p=>V(...p)));
   geo.computeVertexNormals();piece(g,geo,j%2?lemon:0xffe697,0,0,0,1,1,1);
   beam(g,gold,a,b,.064,4)
  }
  for(let j=0;j<3;j++){
   const v=j?1.838+j*.361:2.244;
   jewel(g,pale,.387+j*.449,v,0,.113,j===1?.47:.253,.076);
   jewel(g,lemon,.389+j*.449,v,0,j===1?.346:.212,.058,.077)
  }
  g.rotation.y=.769;
  landmark(g,3.117,30.57,5.082,4.126,4.32)
 }
 function summit(){
  skyline();
  for(const f of [[11,13,6],[27,14,3.2],[31,8,1.98],[42,12,3.194],[46,22,2.53],[24,24,2.79],[37,32,2.66],[24,37,3.021],[8,34,2.712],[8,27,2.17]])footing(...f);
  ring();bell();auroraGate();moon();
  for(const [x,z,a,r] of [[31,4.99,-.743,1.361],[41,7.337,.863,1.181],[31.433,31.118,-.744,1.203],[14.652,31.188,.798,1.22],[20.881,6.073,.54,1.411],[.443,11.427,-.665,1.322]]){
   dish(x,z,a,r)
  }
  for(const [x,z,h] of [[23.075,10.218,4.6],[31.481,21.737,4.49],[18.162,32.808,3.073],[44.476,35.312,7.192],[35.111,16.97,3.579]])tower(x,z,h);
  for(const [x,z,u,v] of [[11,13,27,14],[27,14,41,12],[41,12,46,22],[24,24,46,22],[8,27,24,24],[8,27,8,34],[24,37,37,32],[37,32,46,22],[24,37,8,34],[31,8,41,12]]){
   for(const k of [0,1])lead(base,[x,-.631-k*.23,z],[u,-.614-k*.237,v],1.584+1.29*k,k?.074:.115,k?brass:navy)
  }
  // A distant storm cell behind the north side of the guardian dais.
  for(let i=0;i<12;i++){
   const x=11+rand()*26-13,z=-6-rand()*6,y=.5+rand()*2;
   blob(base,0x8e7cc2,x,y,z,4.41,2.137,3.39);
   blob(base,0xcbb2e6,x,y+1.287,z,3.292,1.816,2.267)
  }
 }
 floor();
 if(peak)summit();else grid();
 if(!peak)moving(standby,(o,t,p)=>{o.visible=!p.power});
 moving(lights,(o,t,p)=>{o.visible=peak||p.power});
 return function update(t,progress,cam,film){
  for(const fn of anim)fn(t,progress.storm,film,cam)
 }
};
;

// spire-props.js
'use strict';
// Stormspire. Machines share the story's actual cells, breakers and radio state.
// Animated parts are separate batches. Large objects inherit the camera cutaway.
window.makeSpireProps=function(id,base,{batch,dynamic,landmark}){
 const T=window.THREE,{cos,sin,PI,abs}=Math,tau=2*PI,sides=[-1,1];
 const ink=0x141933,coal=0x262643,iron=0x3e4967,slate=0x657a97,tin=0xacc5d7,white=0xf9ffeb,
    wine=0x813847,cu=0xb25a40,penny=0xf58537,brass=0xffbb37,gold=0xffe865,pearl=0xfff3ce,
    navy=0x143556,marine=0x195a81,blue=0x2f96b5,teal=0x167e87,mint=0x46ffff,ice=0xbaffff,red=0xef3745;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),point=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map();
 const occupied=(x,z)=>typeof player!=='undefined'&&player&&player.x===x&&player.y===z;
 const up=new T.Vector3(0,1,0),anim=[];
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
 }
 function piece(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),knob=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,point,c,...args);
 function tube(g,c,x,y,z,r,h,top=1,n=8){
  const key=top+'_'+n;
  if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(top,1,1,n));
  return piece(g,tubes.get(key),c,x,y,z,r,h,r)
 }
 function beam(g,c,x,y,z,u,v,w,d,e=d){
  const a=new T.Vector3(u-x,v-y,w-z),o=box(g,c,.5*(x+u),.5*(y+v),.5*(w+z),d,a.length(),e);
  o.quaternion.setFromUnitVectors(up,a.normalize());return o
 }
 function move(g,x,y,z){const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m}
 function disc(g,c,x,y,z,r,h=.055,n=12){tube(g,c,x,y,z,r,h,1,n).rotation.x=PI*.5}
 function bolt(g,x,y,z,r,c){
  const b=group(g,x,y,z);b.scale.setScalar(r);
  beam(b,c,.18,.42,0,-.165,.015,0,.19,.064);
  box(b,c,0,0,0,.478,.134,.067);
  beam(b,c,.16,-.018,0,-.14,-.42,0,.16,.064)
 }
 function vane(g,r,n){
  for(let i=0;i<n;i++){
   const v=group(g);v.rotation.z=i*tau/n;
   box(v,i%2?slate:tin,0,r*.562,0,r*.243,r*.67,r*.08).rotation.set(.28,0,-.36);
   box(v,i%2?brass:penny,.103*r,r*.834,0,.21*r,.131*r,.114*r).rotation.z=-.36
  }
  disc(g,cu,0,0,.037*r,.26*r,.204*r);
  disc(g,brass,0,0,.146*r,.177*r,.074*r,8)
 }
 function doors(parent,x,y,z,w,h,c){
  box(parent,ink,x,y,z,w+.18,h+.16,.14);
  for(const k of sides){
   box(parent,iron,x+k*w*.25,y,z+.085,w*.476,h,.082);
   box(parent,c,x+k*w*.414,y,z+.135,.072,h,.055);
   box(parent,tin,x+k*w*.16,y+.246*h,z+.132,w*.17,.16*h,.077)
  }
 }
 // Bright pads use a pair of pulsing chevrons instead of a solid column.
 function pad(x,z){
  for(const [r,h,c] of [[1.07,.093,ink],[.962,.123,slate],[.76,.14,navy],[.46,.15,blue]])tube(base,c,x,h*.5,z,r,h,1,12);
  const g=group(),halo=group();
  for(const s of sides){
   tube(base,iron,x+.515*s,.51,z-.508,.12,1);
   tube(base,white,x+.515*s,1.028,z-.508,.128,.131);
   tube(halo,mint,.515*s,.568,-.508,.14,.635);
   for(let j=0;j<2;j++)beam(g,j?mint:ice,0,j*.37+.21,0,s*.325,j*.37,0,.088);
   for(let j=0;j<4;j++)box(base,brass,x+.7*s,.127,z+(j-1.5)*.27,.098,.04,.153)
  }
  const glow=move(halo,x,0,z),arrow=move(g,x,1,z);
  anim.push((t,s,f,cam)=>{
   const live=f.posts.includes(id);
   arrow.visible=!occupied(x,z);arrow.position.y=(live?.749:.5)+.138*sin(t*3.3);
   arrow.quaternion.copy(cam.quaternion);glow.visible=live
  })
 }
 function aerial(x,z){
  const g=group(),d=group(),a=group(),b=group();
  tube(g,ink,0,.124,0,.527,.238);
  tube(g,cu,0,.322,0,.39,.245,.8);
  tube(g,slate,0,.931,0,.144,1.11);
  tube(g,brass,0,1.455,0,.217,.158);
  const bowl=group(d);bowl.rotation.x=.9;
  tube(bowl,iron,0,0,0,.212,.3,3.24,12);tube(bowl,tin,0,.15,0,.691,.05,1,12);
  tube(bowl,blue,0,.18,0,.477,.037);
  tube(bowl,slate,0,.429,0,.047,.52);
  for(let j=0;j<3;j++){
   const phi=tau*j/3;
   beam(bowl,pearl,.632*sin(phi),.196,.632*cos(phi),0,.65,0,.033)
  }
  for(let i=0;i<12;i++){
   const phi=tau*i/12;
   box(bowl,i%3?mint:gold,.68*sin(phi),.189,.68*cos(phi),.26,.05,.075).rotation.y=phi
  }
  knob(bowl,gold,0,.681,0,.136);
  for(let j=0;j<2;j++)for(let i=0;i<7;i++){
   const phi=(i-3)*.218,r=.32+j*.24;
   box(j?a:b,j?mint:gold,r*sin(phi),r*cos(phi)*.74+.5,r*cos(phi)*.72+.5,.095+j*.053,.053,.048).rotation.z=-phi
  }
  const foot=landmark(g,x,z,1.285,1.285,2.347),dish=move(d,x,1.615,z),r1=move(a,x,1.615,z),r2=move(b,x,1.615,z);
  anim.push((t,s,f)=>{
   const lit=f.lit.includes(id);
   dish.visible=foot.visible;r1.visible=lit&&foot.visible;r2.visible=foot.visible;
   r1.rotation.y=r2.rotation.y=dish.rotation.y=lit?.55:.91*sin(t*.83+x);
   r1.scale.setScalar(1+.069*sin(t*3));r2.scale.setScalar(1+.055*cos(t*3))
  })
 }
 function shard(o){
  const g=group(),{x,y:z,n}=o;
  gem(g,0x489af5,0,0,0,.233,.395,.214);
  gem(g,ice,-.071,.093,.071,.161,.287,.134);
  gem(g,mint,.168,-.093,.052,.097,.24,.098).rotation.z=-.49;
  gem(g,0xb493fc,-.176,-.079,-.038,.108,.212,.102).rotation.z=.43;
  for(let i=0;i<4;i++)gem(g,i%2?gold:ice,sin(i*1.57)*.34,.293*sin(i*4.55)+.136,cos(i*1.57)*.34,.042,.118,.045);
  const jewel=move(g,x,0,z);
  anim.push((t,s,f)=>{
   jewel.visible=!f.found.includes(n)&&!occupied(x,z);
   const lit=f.lit.includes(id);jewel.scale.setScalar(lit?1:.65);
   jewel.position.y=(lit?.828:.445)+.083*sin(t*3.1+n);jewel.rotation.y=t*1.83+n
  })
 }
 // Cutout on both faces keeps a switch legible from either approach.
 function device(x,z,n){
  const heal=n<0,g=group(),h=group();
  box(g,ink,0,.72,0,.95,1.4,.588);
  box(g,iron,0,.78,0,.904,1.183,.676);
  box(g,slate,0,1.452,0,.967,.196,.679);
  const side=heal?mint:brass;
  for(const k of sides){
   box(g,ink,0,.83,.36*k,.704,.851,.064);
   box(g,side,0,.266,.37*k,.74,.094,.103);
   if(heal){
    box(g,mint,0,.83,.435*k,.173,.551,.097);box(g,mint,0,.83,.434*k,.55,.181,.096);
    box(g,white,0,.83,.495*k,.101,.432,.044);box(g,white,0,.83,.497*k,.433,.104,.044);
    box(g,ink,.453*k,.83,0,.044,.791,.52);
    box(g,mint,.491*k,.83,0,.045,.538,.134);box(g,mint,.49*k,.83,0,.045,.142,.452);
    for(let j=0;j<4;j++)gem(h,j%2?mint:white,k*(.096+j*.083),.5*sin(4*j+k),.12*cos(j),.041,.103,.041)
   }else{
    box(g,tin,0,.827,.419*k,.129,.66,.092);
    box(h,red,0,0,.502*k,.541,.166,.15);
    box(h,pearl,0,.055,.582*k,.462,.026,.026)
   }
  }
  const unit=landmark(g,x,z,.988,.928,heal?2.01:1.54),handle=move(h,x,1.11,z);
  anim.push((t,s,f,cam,safe)=>{
   handle.visible=unit.visible;handle.position.y=heal?2.135+.215*cos(3.65*t):safe||f.breakers.includes(n)?.566:1.091
  })
 }
 for(const o of spire.items()){
  if(o.kind==='skyPad')pad(o.x,o.y);
  if(o.kind==='aerial')aerial(o.x,o.y);
  if(o.kind.startsWith('shard'))shard(o)
 }
 function depot(){
  device(64,24,0);device(64,41,1);
  const tag=group();
  box(tag,cu,0,.393,0,.838,.775,.841);
  for(const k of sides){
   box(tag,penny,.389*k,.419,0,.093,.81,.88);
   box(tag,brass,0,.429,.412*k,.768,.117,.048)
  }
  const label=group(tag,0,.855,.147);label.rotation.x=-.89;label.rotation.z=-.13;
  box(label,white,0,0,0,.65,.443,.044);
  for(let i=-5;i<=5;i++)box(label,ink,i*.049,0,.028,i%3?.017:.036,i>2?.193:.275,.017);
  const crate=move(tag,57,0,34);
  anim.push((t,s,f,cam,safe)=>{crate.visible=!safe&&f.trace<2&&!occupied(57,34)});
  for(const side of sides){
   const g=group(),z=30.5,x=72+side*1.5;
   tube(g,ink,0,.174,0,.455,.347);
   tube(g,slate,0,1.111,0,.156,1.682);
   for(let j=0;j<5;j++)tube(g,j%2?cu:penny,0,.588+.264*j,0,.391,.159);
   knob(g,tin,0,2.116,0,.31);
   const post=landmark(g,x,z,.843,.846,2.397);
   const wave=group();
   for(let j=0;j<5;j++)tube(wave,brass,0,.656+.264*j,0,.398,.068);
   const cable=[[0,2.126,0],[-.365,2.55,.11],[-.583,2.372,.186],[-.674,2.752,.29],[-1.131,2.951,.379],[-1.052,2.707,.472],[-1.5,2.897,.713]];
   for(let i=1;i<cable.length;i++){
    const [a,b,c]=cable[i-1],[u,v,w]=cable[i];
    beam(wave,i%2?mint:ice,a*side,b,c,u*side,v,w,.072)
   }
   const flash=move(wave,x,0,z);
   anim.push((t,s,f,cam,safe)=>{
    flash.visible=post.visible&&!safe&&!f.breakers.includes(side<0?0:1);
    flash.rotation.x=.071*sin(8*t);flash.scale.y=1+.024*sin(t*14)
   })
  }
 }
 // An old clock unwinds again as current returns to the city.
 function station(){
  const g=group(),lit=group(),hand=group(),door=group();
  const x=23,z=9.035;
  box(g,coal,0,2.387,0,10.27,4.81,3.649);
  box(g,wine,0,2.67,.226,10.005,4.804,3.47);
  for(const [y,c,w,h,d] of [[.22,ink,10.73,.427,4.07],[.539,cu,10.47,.243,4.09],[4.626,penny,10.599,.137,4.116],[4.84,iron,10.661,.23,4.177],[5.024,slate,10.413,.185,4.054]])box(g,c,0,y,0,w,h,d);
  box(g,marine,0,3.113,.174,3.88,6.169,3.861);
  box(g,navy,0,5.629,.121,4.16,.398,4.024);
  box(g,brass,0,5.793,.131,4.241,.123,4.185);
  box(g,ink,0,6.17,.076,4.515,.252,4.307);
  tube(g,blue,0,6.931,.05,2.788,1.376,.261,4).rotation.y=PI*.25;
  tube(g,brass,0,7.488,.05,.651,.242);
  tube(g,iron,0,8.06,.05,.092,1.055);
  gem(g,gold,0,8.581,.05,.217,.371,.217);
  gem(lit,mint,0,8.581,.05,.239,.393,.239);
  doors(g,0,1.322,2.128,2.226,2.592,penny);
  box(door,ink,0,1.321,2.337,1.972,2.644,.092);
  box(door,slate,0,.156,2.397,1.971,.19,.124);
  box(g,brass,0,2.953,2.011,3.919,.138,.65);
  box(g,ink,0,2.757,2.045,3.891,.23,.603);
  disc(g,ink,0,4.323,2.067,1.351,.23,24);
  disc(g,brass,0,4.323,2.181,1.209,.126,24);
  disc(g,pearl,0,4.323,2.254,1.031,.07,24);
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   box(g,iron,.885*sin(a),4.323+.885*cos(a),2.298,i%3?.054:.105,i%3?.138:.201,.056).rotation.z=-a
  }
  beam(g,ink,-.051,4.25,2.326,.462,4.608,2.326,.113,.06);
  box(hand,ink,0,.302,0,.081,.946,.069);
  disc(hand,cu,0,0,.062,.148,.117);
  for(const k of sides){
   box(g,tin,1.673*k,1.297,2.143,.368,2.673,.23);
   box(lit,mint,1.673*k,1.428,2.271,.152,2.025,.072);
   box(door,brass,.989*k,1.306,2.395,.093,2.531,.072);
   beam(door,mint,0,1.964,2.409,.468*k,1.545,2.409,.148);
   box(g,ink,3.51*k,2.456,2.012,2.782,3.638,.105);
   for(let i=0;i<5;i++){
    const u=3.51*k+(i-2)*.476;
    box(g,cu,u,1.252,2.076,.255,1.123,.158);
    box(g,penny,u,1.479,2.166,.119,.715,.055);
    box(lit,mint,u,1.35,2.201,.154,1.002,.056)
   }
   for(const [u,r,h] of [[3.097,.459,2.591],[4.294,.521,3.319]]){
    const a=u*k;
    tube(g,coal,a,5+h*.5,-.417,r,h,1.1,10);
    for(let i=0;i<5;i++){
     const b=5.158+.517*i;
     tube(g,cu,a,b,-.417,r*1.292,.302,1,10);
     tube(g,penny,a,b+.121,-.417,r*1.317,.091,1,10);
     tube(lit,ice,a,b+.246,-.417,r*1.119,.13,1,10)
    }
    tube(g,slate,a,5+h,-.417,r*1.489,.306,.74);
    knob(g,gold,a,5.16+h,-.417,.186);knob(lit,mint,a,5.16+h,-.417,.213)
   }
   disc(g,slate,3.541*k,3.012,2.097,1.224,.171,16);
   disc(g,ink,3.541*k,3.012,2.216,1.055,.126,16)
  }
  const shell=landmark(g,x,z,10.66,4.959,8.962),entrance=move(door,x,0,z),glow=move(lit,x,0,z),clock=move(hand,x,4.323,z+2.431);
  const rotors=sides.map(k=>{const v=group();vane(v,1,9);return move(v,x+k*3.541,3.012,z+2.354)});
  anim.push((t,s)=>{
   clock.visible=shell.visible;clock.rotation.z=s.power?-t*.105:2.536;
   entrance.visible=shell.visible&&s.rods.length===2;glow.visible=shell.visible&&s.power;
   rotors.forEach((o,i)=>{o.visible=shell.visible;o.rotation.z=s.power?t*sides[i]*1.691:0})
  })
 }
 function rod(x,side){
  const z=11.673,g=group(),lit=group(),crown=group();
  for(const [r,y,h,c] of [[1.155,.216,.428,ink],[.952,.489,.186,penny],[.836,.85,.571,slate],[.626,1.126,.237,ink],[.251,2.611,3.311,tin],[.349,4.173,.274,cu],[.492,4.397,.175,brass]]){
   tube(g,c,0,y,0,r,h,1,12)
  }
  for(let i=0;i<6;i++){
   const a=i*tau/6,u=.72*sin(a),v=.72*cos(a);
   box(g,ink,u,.81,v,.297,.385,.339).rotation.y=a;
   box(lit,mint,u*1.02,.81,v*1.02,.174,.244,.357).rotation.y=a
  }
  for(let i=0;i<5;i++){
   const y=1.413+.555*i,r=.626+i*.06;
   tube(g,cu,0,y,0,r,.221,1,12);tube(g,penny,0,y+.061,0,r*1.022,.082,1,12);
   tube(g,brass,0,y+.246,0,.336,.183);tube(lit,ice,0,y+.246,0,.428,.273)
  }
  gem(g,brass,0,4.952,0,.345,.598,.345);
  gem(crown,mint,0,0,0,.418,.713,.418);
  for(let i=0;i<3;i++){
   const a=group(crown);a.rotation.y=i*tau/3;
   gem(a,ice,.605,0,0,.091,.168,.102);gem(a,gold,.74,.275,.2,.061,.113,.06)
  }
  // During the charging shot, lightning meets the terminal and arcs
  // down to the conductors. The shot's clock also respects reduced motion.
  const current=group(),cascade=group();
  const path=[[0,0,0],[.355,.734,.146],[-.483,1.097,0],[-.319,1.802,.196],
    [.515,2.51,.284],[.148,2.597,.145],[.626,3.286,.023],[-.155,4.93,.038]];
  for(let j=1;j<path.length;j++)beam(current,j%2?ice:mint,...path[j-1],...path[j],.127);
  for(let j=0;j<5;j++){
   const a=group(cascade);a.rotation.y=tau*j/5;
   const arc=[[0,0,0],[.364,-.314,.445],[.871,-.612,.36],[.669,-.733,.449],
     [1.135,-1.296,.212],[.827,-1.616,0],[1.166,-2.13,-.283],[.751,-2.463,-.188]];
   for(let k=1;k<arc.length;k++)beam(a,k%2?mint:white,...arc[k-1],...arc[k],.059);
   gem(a,pearl,1.341,-.763,.113,.071,.179,.071)
  }
  const strike=move(current,x,5.325,z),arc=move(cascade,x,5.078,z);
  const mast=landmark(g,x,z,1.84,1.6,5.6),coil=move(lit,x,0,z),star=move(crown,x,4.952,z);
  anim.push((t,s,f,cam,safe,film)=>{
   const age=film?.kind==='rod'&&film.side===side?film.age:4;
   strike.visible=mast.visible&&age<1.25;
   arc.visible=mast.visible&&age<1.93;
   if(strike.visible){strike.rotation.y=age*3.7;strike.scale.y=sin(PI*age/1.25)}
   if(arc.visible){arc.rotation.y=age*2.77;arc.scale.setScalar(.106+sin(PI*age/1.93)*1.227)}
   coil.visible=star.visible=mast.visible&&s.rods.includes(side);
   star.rotation.y=t*1.95;star.position.y=4.969+.058*sin(3*t)
  })
 }
 function skyrail(){
  const z=32.506;
  for(const [a,b] of [[-8,13.5],[16.5,29.5],[32.5,46]]){
   const x=.5*(a+b),w=b-a;
   box(base,iron,x,-.261,z,w,.324,2);
   for(let i=a+.25;i<b;i+=.54)box(base,cu,i,-.052,z,.256,.106,1.814);
   for(const k of sides){
    box(base,tin,x,.039,z+k*.568,w,.095,.105);
    box(base,wine,x,-.411,z+k*.945,w,.379,.143);
    box(base,penny,x,-.275,z+k*.975,w,.051,.151)
   }
  }
  for(let j=-4;j<=4;j++)box(base,gold,23+.286*j,.03,33.817,.184,.041,.134);
  const engine=group();
  window.makeCopperProps(group(),{engine,batch});
  engine.scale.setScalar(.739);engine.rotation.y=PI;
  const loco=landmark(engine,19.666,z,5.936,1.619,5.58);
  const car=group(),lit=group();
  box(car,ink,0,.501,0,6.4,.326,1.292);
  box(car,navy,0,1.448,0,6.273,1.743,1.417);
  for(const k of sides){
   box(car,brass,0,1.15,k*.725,6.356,.128,.051);
   box(car,penny,0,2.289,k*.367,6.48,.163,.831).rotation.x=k*.222;
   for(const i of [-2,-1,1,2,3]){
    const x=i*.839;
    box(car,ink,x,1.754,k*.731,.726,.804,.064);
    box(car,gold,x,1.754,k*.764,.613,.661,.033);
    box(lit,ice,x,1.754,k*.781,.613,.661,.044);
    box(car,cu,x,1.754,k*.816,.04,.723,.043)
   }
   box(car,cu,0,1.384,k*.72,.833,1.635,.105);
   box(car,tin,0,1.716,k*.797,.51,.679,.069);
   for(const u of [-2.52,-1.534,1.534,2.52]){
    disc(car,ink,u,.451,k*.57,.446,.18);disc(car,penny,u,.451,k*.681,.259,.066)
   }
  }
  const coach=landmark(car,26,z,6.467,1.663,2.511),light=move(lit,26,0,z);
  const steam=Array.from({length:5},()=>{const g=group();knob(g,pearl,0,0,0,1);return move(g,0,0,0)});
  anim.push((t,s)=>{
   light.visible=s.power&&coach.visible;
   steam.forEach((p,i)=>{
    const q=(t*.39+i*.2)%1;
    p.visible=loco.visible&&q<.94;
    p.position.set(18.118+q*q*1.784,q*2.69+2.679,z+.188*q*sin(t+i));p.scale.setScalar((.234+.432*q)*(1-q*q))
   })
  })
 }
 if(id==='spire'){skyrail();station();rod(8,'west');rod(39,'east');depot()}
 function turbine(x,side){
  const z=15,g=group(),glow=group(),fan=group();
  box(g,coal,0,1.886,-.144,6.316,3.909,2.019);
  box(g,ink,0,.191,-.02,6.745,.424,2.566);
  for(const k of sides){
   const v=k*2.573;
   tube(g,iron,v,2.414,.273,.683,4.688,1,10);
   for(let i=0;i<7;i++){
    tube(g,i%2?penny:cu,v,i*.636+.47,.273,.756,.259,1,10);
    tube(glow,ice,v,i*.636+.754,.273,.699,.216,1,10)
   }
   tube(g,tin,v,4.798,.273,.77,.374,.594);
   tube(g,ink,v,5.059,.273,.452,.207);
   beam(g,slate,v,4.439,.271,k*1.137,4.95,.257,.317);
   beam(g,penny,k*1.137,4.95,.257,0,4.95,.257,.294)
  }
  disc(g,iron,0,2.237,.418,2.144,1.047,20);
  disc(g,cu,0,2.237,.919,2.044,.305,20);
  disc(g,brass,0,2.237,1.026,1.883,.153,20);
  disc(g,ink,0,2.237,1.131,1.716,.093,20);
  for(let i=0;i<16;i++){
   const a=i*tau/16,u=1.954*sin(a),v=2.237+1.954*cos(a);
   disc(g,tin,u,v,1.098,.077,.08,6);
   box(glow,mint,1.822*sin(a),2.237+1.822*cos(a),1.138,.545,.107,.064).rotation.z=-a
  }
  vane(fan,1.697,11);
  disc(glow,ice,0,2.237,1.519,.224,.063,10);
  const shell=landmark(g,x,z,6.633,2.892,5.226),turn=move(fan,x,2.237,z+1.254),live=move(glow,x,0,z);
  anim.push((t,s)=>{
   const fit=s.cells.includes(side);
   turn.visible=shell.visible;live.visible=fit&&shell.visible;
   turn.rotation.z=fit?t*(side==='west'?1:-1)*(s.power?2.773:1.391):0
  })
 }
 function board(){
  const g=group(),flow=group(),cells=[];
  box(g,ink,0,.163,0,4.831,.361,2.063);
  box(g,iron,0,.96,0,4.629,1.594,1.734);
  box(g,navy,0,1.941,-.37,4.772,1.927,1.133);
  box(g,slate,0,2.969,-.327,4.93,.197,1.23);
  box(g,brass,0,2.816,-.257,4.77,.098,1.04);
  box(g,ink,0,1.188,.86,4.371,.425,.104);
  box(g,ink,0,2.159,.231,4.334,1.024,.115);
  for(const k of sides){
   const side=k===-1?'west':'east',cell=group();
   for(let j=0;j<5;j++){
    const x=k*(.653+j*.285);
    box(g,slate,x,2.153,.345,.226,.624,.108);
    box(cell,mint,x,2.153,.417,.199,.515,.086);
    box(g,red,x,1.201,.953,.188,.173,.115);
    box(cell,ice,x,1.201,1.012,.196,.18,.115)
   }
   for(let j=0;j<3;j++)box(g,tin,k*1.283,.581+j*.129,.886,1.433,.056,.061);
   cells.push([side,move(cell,18,0,18.36)])
  }
  bolt(g,0,2.167,.369,.788,gold);bolt(flow,0,2.167,.408,.797,mint);
  for(let i=0;i<5;i++)box(flow,(i%2?mint:ice),(i-2)*.886,2.945,.346,.737,.11,.045);
  const shell=landmark(g,18,18.36,4.934,2.112,3.08),current=move(flow,18,0,18.36);
  anim.push((t,s)=>{
   current.visible=shell.visible&&s.power;
   for(const [side,o] of cells)o.visible=shell.visible&&s.cells.includes(side)
  })
 }
 function recorder(){
  const g=group(),reels=[],cue=group();
  box(g,iron,0,.719,0,2.374,1.557,1.446);
  box(g,slate,0,1.666,0,2.484,.431,1.499);
  box(g,ink,0,1.221,.748,2.127,1.065,.138);
  box(g,ink,0,.411,.738,2.096,.369,.123);
  box(g,penny,0,.411,.841,.851,.138,.121);
  for(let j=0;j<6;j++)box(g,j%2?brass:tin,(j-2.5)*.335,1.699,.81,.234,.128,.093);
  for(const k of sides){
   const g2=group();
   disc(g2,brass,0,0,0,.391,.079,12);
   disc(g2,ink,0,0,.056,.292,.051,12);
   for(let i=0;i<3;i++)box(g2,tin,0,0,.114,.099,.631,.048).rotation.z=i*PI/3;
   disc(g2,cu,0,0,.161,.082,.036,8);
   reels.push(move(g2,8+k*.507,1.213,23.157))
  }
  for(let j=-3;j<=3;j++)box(cue,mint,j*.142,0,0,.086,.109+.413*abs(sin(j*2.514+.87)),.096);
  const shell=landmark(g,8,22.278,2.477,1.937,1.892),wave=move(cue,8,2.282,22.279);
  anim.push((t,s,f,cam)=>{
   wave.visible=shell.visible&&!s.record;wave.quaternion.copy(cam.quaternion);
   wave.scale.y=.921+.144*cos(t*8);
   for(const reel of reels){reel.visible=shell.visible;reel.rotation.z=s.record?0:-t*1.775}
  })
 }
 // Gated routes stand on the far side of their entry tiles. The player can
 // stand right on the interaction tile without walking into the machinery.
 function lift(x,z,sign){
  const g=group(),live=group(),rise=sign===1;
  g.rotation.y=live.rotation.y=rise?0:PI;
  const w=rise?2.915:2.113,h=rise?3.359:2.786;
  box(g,iron,0,h*.54,0,w+.548,h*1.08,1.208);
  doors(g,0,h*.511,.616,w,h,penny);
  for(const k of sides){
   const post=(w*.5+.156)*k;
   box(g,ink,post,h*.5,.699,.267,h,.408);
   box(g,cu,post,h*.52,.91,.19,h*.864,.109);
   box(live,ice,post,h*.52,.984,.12,h*.817,.08);
   for(let i=0;i<4;i++)box(g,brass,post,.33+i*.7,.997,.329,.13,.105);
   beam(g,brass,0,h+.274+sign*.207,.826,k*.312,h+.274-sign*.054,.826,.108);
   beam(live,mint,0,h+.274+sign*.207,.852,k*.312,h+.274-sign*.054,.852,.14)
  }
  box(g,navy,0,h+.264,.144,w+1.034,.689,1.327);
  box(g,brass,0,h+.654,.144,w+1.021,.127,1.335);
  if(rise){
   for(const k of sides){
    box(g,ink,k*1.831,4.361,.041,.154,8.617,.217);
    box(g,iron,k*1.443,3.927,-.431,.288,7.879,.317)
   }
   for(let j=0;j<4;j++)box(g,cu,0,4.536+j*1.17,-.427,3.422,.153,.232)
  }
  const shell=landmark(g,x,z,w+1.04,1.86,rise?8.717:3.645),glow=move(live,x,0,z);
  anim.push((t,s)=>{glow.visible=shell.visible&&(!rise||s.power)})
 }
 function summit(){
  const g=group(),car=group(),cable=group(),lens=group();
  const x=19.149,z=14;
  box(g,ink,0,-.029,0,3.872,.278,2.963);
  box(g,brass,-1.483,.148,0,.113,.116,2.918);
  box(g,tin,.866,5.064,0,.313,.118,2.618);
  for(const k of sides){
   box(g,marine,.866,2.51,1.34*k,.329,5.428,.272);
   beam(g,cu,.866,4.187,1.34*k,.866,5.051,.659*k,.162);
   beam(g,slate,.864,5.07,k*.387,0,4.141,k*.387,.108)
  }
  // The mountain line rises north-east, well clear of the side galleries.
  const mast=group();
  cable.rotation.y=mast.rotation.y=.907;
  for(const k of sides){
   beam(cable,ink,0,4.147,k*.413,11,8.415,k*.413,.056);
   beam(cable,ink,11,8.415,k*.413,27,13.493,k*.413,.056);
   beam(mast,cu,0,7.8,k*.314,0,-9.5,k*1.293,.246);
   beam(mast,iron,0,7.15,0,0,8.261,k*.993,.157)
  }
  box(mast,slate,0,8.223,0,.342,.265,2.018);
  box(mast,gold,0,8.535,0,.196,.217,.207);
  for(let j=0;j<8;j++)beam(mast,iron,0,7-j*1.8,.32+j*.115,0,5.2-j*1.8,-.43-j*.115,.132);
  landmark(mast,x+11*cos(.907),z-11*sin(.907),1.882,1.742,8.698);
  box(car,navy,0,1.602,0,2.633,2.623,2.061);
  box(car,brass,0,1.322,0,2.729,.128,2.132);
  box(car,ink,0,3.021,0,2.921,.252,2.357);
  box(car,blue,0,3.163,0,2.783,.185,2.219);
  for(const k of sides){
   for(let i=-1;i<=1;i++){
    box(car,ink,i*.841,2.136,k*1.029,.763,1.184,.082);
    box(car,ice,i*.841,2.136,k*1.083,.613,1.029,.082);
    box(car,mint,i*.841,1.996,k*1.129,.601,.561,.053)
   }
   box(car,penny,0,3.676,k*.381,.224,1.032,.171);
   disc(car,ink,0,4.092,.376*k,.22,.206,10)
  }
  const end=group(car);end.rotation.y=-PI*.5;
  doors(end,0,1.597,1.32,1.313,2.311,brass);
  for(const [r,c,d] of [[.593,brass,.188],[.423,mint,.222],[.331,ice,.248]])disc(lens,c,0,0,0,r,d,16);
  bolt(lens,0,0,.156,.574,blue);
  const terminal=landmark(g,x,z,3.238,2.744,5.291),tram=move(car,x,0,z),line=move(cable,x,0,z);
  const prize=move(lens,11,3.573,8);
  anim.push((t,s,f,cam)=>{
   const u=cam.position.x-x,v=cam.position.z-z;
   const q=u*cos(.907)-v*sin(.907),gap=u*sin(.907)+v*cos(.907);
   line.visible=terminal.visible&&!(q>=0&&q<11&&abs(gap)<1.2&&abs(cam.position.y-4.147-q*.388)<1.2);
   tram.visible=terminal.visible&&!!s.reply;
   tram.rotation.x=.026*sin(t*1.93);
   prize.visible=s.won&&!s.lens;prize.position.y=3.892+.131*sin(t*3);prize.quaternion.copy(cam.quaternion)
  })
 }
 if(id==='grid'){
  turbine(7,'west');turbine(29,'east');device(48,44,-1);board();recorder();
  lift(18,5.373,1);lift(18,30.66,-1)
 }
 if(id==='summit'){summit();lift(11,21.661,-1)}
 for(const {x,y:z} of spireTracks.filter(o=>o.area===id)){
  const d=group();
  for(let i=0;i<7;i++){
   const dir=i*tau/7,u=sin(dir),v=cos(dir);
   gem(base,i%2?blue:mint,x+.294*u,.185,z+.294*v,.084,.196+i%3*.076,.117).rotation.set(.47*v,0,-.47*u)
  }
  disc(d,mint,0,0,0,.404,.083);disc(d,ink,0,0,.012,.354,.11);
  knob(d,mint,0,-.105,.103,.172,.122,.059);
  for(let j=-1;j<=1;j++)knob(d,mint,j*.161,.164-abs(j)*.068,.091,.061,.093,.05);
  const icon=move(d,x,1,z);
  anim.push((t,s,f,cam)=>{icon.visible=!occupied(x,z);icon.quaternion.copy(cam.quaternion);icon.position.y=1.036+.081*sin(3*t+x)})
 }
 return (t,p,cam,film)=>{
  const s=p.storm,safe=!p.field||p.field.cleared.includes(5);
  for(const run of anim)run(t,s,s.array,cam,safe,film)
 }
};
;

// aurora-land3.js
// Aurora Spine. Sample the six ridges and their paths from the same fields
// that set the chart's walkable tiles. The five passes are lantern bridges.
window.makeAuroraLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,bank,tread,stride,bridges,pines,spine}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.028;
 let seed=691147;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 const glints=sheet(),clouds=sheet(),spray=sheet();
 function tile(x,z){
  const id=floor(x/6)+128*floor(z/6);
  if(!pieces.has(id))pieces.set(id,sheet());
  return pieces.get(id)
 }
 function tri(m,c,p,q,r){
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
 function crown(m,c,x,y,z,w,h,n=6){
  const ring=(i,s)=>[x+w*(s?.68:1)*sin(i*tau/n),y+h*.56*s,z+w*(s?.64:.955)*cos(i*tau/n)];
  for(let i=0;i<n;i++){
   quad(m,c,ring(i,0),ring(i+1,0),ring(i+1,1),ring(i,1));
   tri(m,c,ring(i,1),ring(i+1,1),[x-.085,y+h,z+.143])
  }
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  disk(m,c,x,y+h,z,r,r,n)
 }
 const snow=[
  [0x5176ba,0x9abfed,0xb4daef,0xc8ecfa,0xfbffff],
  [0x5f61a2,0xa0b8ec,0xa9c8f3,0xc6d7fa,0xfff8ff],
  [0x3c7ba6,0x76c8db,0x88d7e9,0xabeef5,0xebffff],
  [0x5769a0,0xabb2df,0xbdbede,0xd7e6fa,0xfffcf4],
  [0x343c82,0x808bd2,0x9496e6,0xb4b9f3,0xf2eeff],
  [0x336583,0x87cbcf,0x92d8da,0xbfefe9,0xf8ffff]
 ];
 const trail=[0x455582,0x5c73a6,0x6a81b1,0x758bbe,0x8baee0];
 const stone=[0x131438,0x201e4b,0x2a285d,0x353972,0x49568b,0x596daf];
 const bark=0x503249,amber=0xffb849,honey=0xfff698,copper=0xef713d,
 steel=0x34447c,slate=0x181739,mint=0x75fee9,white=0xf3ffff;
 const biome=x=>min(5,max(0,1+floor((x-18)/22)));
 const sample=(field,x,z)=>x<0||z<0||x>=W||z>=H?-20:field[(z*8+6)*stride+x*8+4];
 const rise=x=>round(min(16,max(0,x))/2);
 const grade=x=>51-rise(x-19)+rise(x-42)-rise(x-64)+rise(x-86);
 const ponds=[[54,12],[47,71],[87,83],[33,53]];
 const pond=(x,z)=>ponds.some(([a,b])=>((x-a)/1.99)**2+((z-b)/1.25)**2<1.26);
 const inside=(x,z)=>x>=85&&x<=104&&z>=59&&z<=77;
 // Rectangular girder spanning any two 3D points. Narrow beams double as
 // suspension cables and handrails, with one brighter face to catch the sun.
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
 function surface(m,col,a){
  for(let i=2;i<a.length;i++)tri(m,col,at(a[0]),at(a[i-1]),at(a[i]))
 }
 // The lip and lower layers share endpoints across adjacent triangles.
 // A layer of blue ice caps the rock. Icicles break up the lower edge.
 function strata(p){
  const [x,z]=p,f=sin(x*.68+z*.52),q=cos(z*.91-x*.57),d=.38*f+.17*q;
  const u=.11*sin(x*2.11+z*.81),v=.12*cos(x*.63-z*1.56);
  return [at(p),at(p,-.19+.075*q),
    [x+u,-1.15+d,z+v],
    [x+u*2,-3.62+d*.72,z+v*2],[x-u,-5.54+1.79*d,z-v],
    [x,-11.6,z]]
 }
 function shore(m,a,b,g){
  const u=strata(a),v=strata(b),n=1+floor(random()*3);
  const colors=[g[4],choice([0x66bade,0x55a3d9,0x6adaeb]),stone[n+2],stone[n],stone[n-1]];
  for(let i=0;i<colors.length;i++)quad(m,colors[i],u[i],v[i],v[i+1],u[i+1]);
  if(random()<.37){
   const k=u[2],l=v[2];
   tri(m,0x82effd,u[1],v[1],[(k[0]+l[0])*.5,-1.75-1.05*random(),(k[2]+l[2])*.5])
  }
 }
 function patch(m,p,a,b,c){
  if(a[2]<=0&&b[2]<=0&&c[2]<=0)return;
  const s=clip([a,b,c],2,true),x=a[0],z=a[1],g=snow[p];
  if(s.length<3)return;
  const sun=sin(x*.832+z*.42)+cos(z*.76-x*.32)+.66*random();
  const shade=sun<-.785?1:sun>1.36?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];
   if(!v[2]&&!u[2])shore(m,v,u,g)
  }
  surface(m,g[shade],clip(s,3,false));
  const path=clip(s,3,true);
  surface(m,trail[shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],q=.109/max(.005,hypot(dx,dz));
   const side=p=>[p[0]+dz*q,Y+.003,p[1]-dx*q];
   quad(m,trail[0],at(v,Y+.003),side(v),side(u),at(u,Y+.003))
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  // The Icewell landing is explicitly opened by the chart after carving the bank.
  const pier=x>=87&&x<=90&&z>=77&&z<=81;
  return [x,z,max(sample(bank,x,z)+.5,pier?13:-142),sample(tread,x,z)+1.85]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const m=tile(x,z),p=biome(x),g=snow[p];
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  if((x+z)%2){patch(m,p,a,b,c);patch(m,p,c,d,a)}else{patch(m,p,b,c,d);patch(m,p,d,a,b)}
  if(c[2]<6||pond(x,z)||inside(x,z)||bridges.some(a=>abs(a-x)<3&&abs(z-grade(a))<=2))continue;
  const u=x+.5*(random()-.5),v=z+.5*(random()-.5);
  if(c[3]>0){
   if(random()<.57){
    const h=Y+.006,w=.085+random()*.178;
    quad(m,random()<.76?trail[4]:trail[1],[u-w,h,v],[u-w+.047,h,v+.082],[u+w,h,v+.07],[u+w+.043,h,v])
   }
  }else if(random()<.43){
   const w=.09+random()*.295,h=.034+random()*.148;
   mound(m,choice([g[4],g[3],g[1]]),u,Y,v,w,h,w*.64,4,-w*.37);
   if(c[3]<-10&&random()<.26)mound(m,g[4],u+w*.4,Y,v-.19,w*.43,h*1.23,w*.27,4)
  }else if(random()<.44){
   const w=.19+random()*.36;
   tri(m,g[4],[u-w,.035,v+.076],[u+w,.035,v],[u+w*.42,.035,v-.056])
  }
 }
 // Preserve open views through the hull, radio and lifts. All trees are put
 // through the camera's landmark test, including the taller violet crystals.
 const reserve=[
  [9,46,3,2.28],[28,76,3,2.32],[51,59,3,2.32],[114,46,3,2.32],[28,20.5,3.85,2.5],
  [72,24.6,6.21,3.87],[74,69,2.86,2.5],[34,11,2.2,1.64],[98,14,2.1,1.56],
  [7,45,2.17,1.34],[14,12,2.17,1.34],[114,22,2.17,1.34],[45,72,3.04,1.18],
  [35.6,68,2.2,1.55],[46,18,2.3,1.6],[26,59,2.1,1.7],
  [23,74,2.55,1.42],[78,37,1.66,1.92]
 ];
 for(const [x,z,s,frozen] of pines){
  if(pond(x,z)||inside(x,z)||reserve.some(([a,b,w,d])=>abs(a-x)<w&&abs(b-z)<d))continue;
  const b=sheet(),p=biome(x),g=snow[p],m=tile(x,z);
  disk(m,g[0],x,.039,z,s*.638,s*.48,7);
  if(frozen||p===4){
   const t=p===4?[0x533581,0x9466ef,0xcb93ff,0xffd8ff]:[0x19548e,0x24a5dc,0x6aeffc,0xecffff];
   for(const i of [0,-1,1]){
    const h=s*(i===0?2.67:i===1?1.87:1.54),r=s*(i?.247:.34);
    const pt=(k,a)=>[i*s*(.38+.396*a)+r*cos(k*tau/5),a*h*.723,r*sin(k*tau/5)];
    for(let j=0;j<5;j++){
     quad(b,t[j%3],pt(j,0),pt(j,1),pt(j+1,1),pt(j+1,0));
     tri(b,t[2+j%2],pt(j,1),[i*s*.938,h,0],pt(j+1,1))
    }
   }
   mound(b,g[4],0,.022,0,s*.81,s*.318,s*.577,6);
   landmark(shape([b]),x,z,s*1.98,s,2.7*s)
  }else{
   const needles=p===1?[0x273155,0x35506e,0x447996]:[0x102645,0x134664,0x11797b];
   const h=s*(3.08+.683*random());
   rod(b,bark,0,0,0,.158*s,h*.66,.094*s);
   for(let i=0;i<3;i++){
    const r=s*(1.02-i*.178),y=h*(.149+i*.211);
    mound(b,needles[0],0,y,0,r,-.072*h,r,6);
    mound(b,needles[1+i%2],0,y,0,r,.447*h,r,6);
    const tip=[.053*s,y+.461*h,.064*s];
    const rim=k=>{
     const a=tau*k/6,q=(k+i)%2?.118:.19,l=r*(1.095-2.13*q);
     return [l*sin(a),y+h*q,l*cos(a)]
    };
    for(let k=0;k<6;k++)tri(b,i===2?g[4]:g[3],rim(k),rim(k+1),tip)
   }
   landmark(shape([b]),x,z,s*2.09,s*2.09,h*1.07)
  }
 }
 function lamp(x,z,high){
  const m=tile(x,z),h=high?.624:.53;
  rod(m,bark,x,-.14,z,.096,h+.14,.077);
  rod(m,copper,x,h-.291,z,.105,.15,.109);
  rod(m,slate,x,h,z,.157,.075,.192);
  rod(m,honey,x,h+.075,z,.144,.211,.124);
  rod(m,amber,x,h+.286,z,.19,.054,.15);
  mound(m,white,x,h+.34,z,.175,.142,.175);
 }
 function plate(m,c,x,z,w,d,y){
  quad(m,c,[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d])
 }
 // The centre of each deck is reserved for its retractable checkpoint.
 for(const x of bridges){
  const z=grade(x),m=tile(x,z);
  girder(m,[x-3.362,-.084,z],[x+3.362,-.084,z],1.879,bark,slate,.125);
  for(let i=-8;i<=8;i++){
   const u=x+.396*i;
   plate(m,choice([0xb85434,0xc75835,0xdf6d3d]),u,z,.182,1.88,.045);
   plate(m,0xfc9a59,u-.14,z,.032,1.881,.049);
   for(const s of both){
    plate(m,slate,u,z+s*1.426,.05,.047,.052);
    plate(m,0xc7edff,u,z+s*1.81,.181,.079+random()*.1,.054)
   }
  }
  for(const s of both){
   const v=z+s*1.784,pt=q=>[x+q,.454+.023*q*q,v];
   girder(m,[x-3.35,-.23,v],[x+3.35,-.23,v],.12,steel,copper);
   for(let i=-5;i<5;i++){
    const a=pt(i*.61);
    girder(m,a,pt((i+1)*.61),.043,bark,amber,.053);
    if(i)rod(m,bark,a[0],-.032,v,.034,a[1]+.04,.026,4)
   }
   for(const d of both){
    const u=x+d*3.05;
    rod(m,bark,u,-1.22,v,.131,1.87,.118);
    lamp(u,v,true)
   }
  }
 }
 for(let x=8;x<115;x+=9){
  if(bridges.some(b=>abs(b-x)<4))continue;
  const z=grade(x)-2;
  if(world.blocked.has(x+','+z)&&sample(tread,x,z)<0&&!reserve.some(([a,b,w,d])=>abs(a-x)<w&&abs(b-z)<d))lamp(x,z,true)
 }
 // Icewell catwalk, access stair and bunker. The floor stays at actor level.
 {
  const m=tile(86,68);
  girder(m,[86,-.3,59.5],[86,-.3,78.5],.656,bark,slate,.346);
  for(let i=0;i<50;i++)plate(m,i%2?copper:0xb15436,86,59.681+i*.38,.653,.17,.054);
  girder(m,[86.62,-.19,60],[90.61,-.19,60],.569,bark,slate,.233);
  for(let i=0;i<10;i++)plate(m,i%2?copper:0xb15436,86.835+i*.396,60,.176,.557,.057);
  for(const s of both){
   const x=86+s*.654;
   girder(m,[x,.105,s===1?60.6:59.49],[x,.105,78.51],.071,steel,0x98cdeb,.079);
   for(let j=0;j<=6;j++)if(s===-1||j!==0){
    rod(m,steel,x,-.84,60+j*3,.094,1.22,.111);
    mound(m,white,x,.38,60+j*3,.119,.102,.12,5)
   }
  }
  girder(m,[90,-.28,60.55],[90,-.28,65.59],.766,steel,slate,.326);
  for(let j=0;j<14;j++){
   const z=60.74+j*.36;
   plate(m,0x5168a4,90,z,.738,.157,.05);
   plate(m,0x9accf8,90,z-.13,.736,.034,.056);
   for(const s of both)plate(m,j%2?amber:slate,90+s*.761,z,.095,.171,.067)
  }
  const room=tile(94,70);
  girder(room,[87.44,-.57,70],[101.56,-.57,70],4.546,slate,slate,.614);
  for(let i=88;i<=101;i++)for(let j=66;j<=74;j++){
   plate(room,(i+j)%3?0x424a77:0x525a89,i,j,.483,.483,.048);
   plate(room,0x6b8bb6,i,j-.446,.475,.028,.051);
   plate(room,0x242c50,i+.315,j+.343,.053,.051,.054)
  }
  for(const s of both){
   girder(room,[87.45,-1.12,70+s*4.54],[101.55,-1.12,70+s*4.54],.07,steel,0x89a3d0,.088);
   for(let i=0;i<=4;i++){
    const x=87.73+i*3.39;
    rod(room,steel,x,-11.3,70+s*4.12,.407,10.4,.29,6)
   }
  }
 }
 // Melt pools also mark four dead ends on the paper chart.
 for(const [x,z] of ponds){
  const m=tile(x,z),g=snow[biome(x)];
  let j=0;
  for(const c of [slate,0x6578bd,g[4],0x11608b,0x1899bb,0x62f8e7]){
   disk(m,c,x,.042+.006*j,z,1.93-j*.167,1.058-j*.087,16);j++
  }
  for(let i=0;i<16;i++){
   const a=i*tau/16,u=x+1.7*sin(a),v=z+cos(a),r=.139+.207*random();
   crown(m,i%3===1?0x6c91ba:g[3],u,.039,v,r+.035,r*.897,5);
   const k=.79*random(),p=x+sin(a)*k*1.42,q=z+cos(a)*k*.83;
   tri(glints,i%3?white:0xbefbe6,[p-.12,.088,q],[p-.113,.088,q+.065],[p+.19,.088,q+.012])
  }
 }
 // The Frost Arch is built as a single occludable landmark.
 {
  const m=sheet(),curve=a=>[2.29*cos(a),3.55*sin(a)-.036,0];
  for(let i=0;i<16;i++){
   const a=PI/16*i,p=curve(a),q=curve(a+PI/16),r=.34+.07*random();
   girder(m,p,q,r,choice([0x389fc3,0x2476b8,0x3bc4dc]),0x83edfc,.36);
   for(const s of both)girder(m,[p[0],p[1],(r+.014)*s],[q[0],q[1],(r+.014)*s],.029,0xc5fdff,white,.074);
   if(i>=4&&i<=12){
    crown(m,white,p[0],p[1]+.173,0,.513,.47,6);
    if(i!==8)mound(m,0xb8f9ff,p[0],p[1]-.194,.09,.098,-.311-random()*.35,.11,5)
   }
  }
  landmark(shape([m]),44.75,71.16,5.4,1.07,4.3)
 }
 const streams=[];
 for(const [a,b,v] of spine.falls){
  const x=(a-8)/16,z=(b-12)/16,h=1.8+v/44,low=-9.32,t=sheet();
  // Frozen cascades occupy the non-traversable cuts between the six ridges.
  for(let i=-3;i<=3;i++){
   const dx=.379*i,k=h+.083-.094*abs(i)+random()*.315;
   rod(t,choice(stone.slice(2)),dx,-11,-.13,.6,k+11,.43,5);
   if(abs(i)>1){
    const r=.57+.22*cos(i*17),s=1.47+r*cos(i*51);
    mound(t,0x464580,dx,k,-.35,r,s,r,5,i*.061);
    mound(t,0xc3f9ff,dx+i*.022,k+.567*s,-.35,.506*r,.453*s,.506*r,5,i*.039)
   }
   rod(t,0x3f8bbc,dx,k,-.13,.438,.219,.449,5);
   crown(t,white,dx,k+.213,-.13,.474,.198,5)
  }
  for(let j=-5;j<=5;j++){
   const top=h+.27-.042*abs(j),u=.196*j,d=.47+.092*sin(j*1.18);
   const bottom=.732+.092*cos(j*1.18);
   const c=choice([0x2180b9,0x38bee6,0x2398d4,0x579fe0]);
   quad(t,c,[u-.116,top,-.267],[u-.115,top,d],[u+.117,top,d],[u+.114,top,-.267]);
   quad(t,c,[u-.116,top,d],[u-.117,low,bottom],[u+.117,low,bottom],[u+.117,top,d]);
   quad(t,0x88efff,[u-.047,top,d+.029],[u-.047,low,bottom+.033],[u+.007,low,bottom+.033],[u+.01,top,d+.029]);
   mound(t,j%2?0xb3fbff:0x86dff6,u,top,d+.05,.138,-2.87-random()*4,.151,5);
   crown(t,white,u,top-.062,d,.202,.197,6);
   const idx=spray.v.length/3;
   tri(spray,white,[0,0,0],[0,0,0],[0,0,0]);
   streams.push({x:x+u,z:z+d+.134,top,low,delta:bottom-d,idx,seed:random()})
  }
  for(const side of both){
   for(let k=0;k<3;k++){
    const dx=side*(1.13+.082*k),q=(1-k)*.42,r=.235+.066*k;
    const y=h*(.824-.193*k);
    rod(t,k===1?0x3088d1:0x4c699c,dx,-10,q,r+.051,10+y,r,5);
    crown(t,0xc3faff,dx,y,q,r*1.1,r*.63,5)
   }
  }
  const body=landmark(shape([t]),x,z,3.9,2.38,h+2.5);
  for(const a of streams.slice(-11))a.body=body
 }
 // Cloud deck and the ridges on the horizon. Towers under the cloud deck
 // descend farther than the visible canyon floor, even at steep camera angles.
 const horizon=sheet(),haze=sheet();
 quad(haze,0x272859,[-76,-10.87,-74],[-76,-10.87,164],[183,-10.87,164],[183,-10.87,-74]);
 function peak(x,z,width,height){
  const y=-11.3,n=8;
  const tip=[x+random()*width*.493,y+height,z+random()*width*.47];
  const pt=i=>[x+width*sin(i*tau/n),y,z+width*.93*cos(i*tau/n)];
  const ice=i=>pt(i).map((v,k)=>v+(tip[k]-v)*(.654+.086*sin(i*PI*.75)));
  for(let i=0;i<n;i++){
   quad(horizon,choice([0x292865,0x354599,0x354882,0x3c347e]),pt(i),pt(i+1),ice(i+1),ice(i));
   tri(horizon,i%2?0xb5d8ef:0x829fda,tip,ice(i),ice(i+1))
  }
 }
 for(let i=0;i<17;i++)for(const s of both){
  const q=i*9.214-7,sx=s*(73+random()*11),sz=s*(59+random()*9);
  peak(q,47+sz,9+random()*6,13+12*random());
  peak(60+sx,q,8+random()*6,11+16*random())
 }
 for(let i=0;i<42;i++){
  const x=1+random()*118,z=1+random()*91;
  if(sample(bank,round(x),round(z))<-76)peak(x,z,3.2+random()*3.25,7.85+3*random())
 }
 for(let i=0;i<296;i++){
  const x=random()*154-19,z=random()*131-14,y=-10.22+random()*1.97;
  const r=2.6+random()*4.8;
  crown(clouds,choice([0x454597,0x4b61ac,0x748ed3]),x,y,z,r,r*.45,7);
  if(i%2===0)crown(clouds,0x94c1ef,x+.4*r,y+.074*r,z-.07*r,r*.588,r*.473,6)
 }
 // An unlit, camera-centred cylinder blends the green and violet ribbons
 // into the sky. Adjacent columns share fold heights for a continuous veil.
 const veil=sheet(),bands=[0x7193c4,0x7b85bb,0x626bad,0x415896,0x315494,0x60ebd5,0xb1ffda,
  0x4cd9bc,0x22649c,0x253475,0x9651cb,0xedafff,0x6e45bc,0x27275f,0x11143e];
 function fold(a){
  const low=.024+.022*sin(a*7)+.016*cos(a*17)-.007*sin(a*41);
  const high=.122+.023*sin(a*4)+.019*cos(a*13)+.008*sin(a*31);
  const gap=high-low;
  return [-.6,-.121,low-.071,low-.032,low-.009,low,low+.004,low+gap*.119,low+gap*.409,
   low+gap*.772,high-.004,high,high+.009,high+.068,1.7].map((y,i)=>{
    const u=a+.044*y*(1.3+sin(a*5)),p=[73*sin(u),73*y,73*cos(u)];
    const c=new T.Color(bands[i]);
    if(i>=5&&i<=12)c.multiplyScalar(.91+.14*cos(a*51)+.177*sin(a*83-.21*i));
    return [p,c.toArray()]
   })
 }
 const first=fold(0),count=212;
 let prev=first;
 for(let i=1;i<=count;i++){
  const next=i===count?first:fold(tau*i/count);
  for(let j=1;j<bands.length;j++){
   for(const [v,c] of [prev[j-1],prev[j],next[j],prev[j-1],next[j],next[j-1]]){
    veil.v.push(...v);veil.c.push(...c)
   }
  }
  prev=next
 }
 for(let j=0;j<560;j++){
  const a=random()*tau,x=71*sin(a),z=71*cos(a),y=-4+random()*26,r=.045+.171*random()**3;
  const p=(u,v)=>[x+u*cos(a),y+v,z-u*sin(a)];
  quad(veil,j%2?0xfff9df:0xabddff,p(0,-r*1.42),p(-r,0),p(0,r*1.42),p(r,0))
 }
 const sky=shape([veil],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const flakes=sheet(),seeds=[];
 for(let i=0;i<514;i++){
  seeds.push([random()*26,random()*12,random()*26,random(),.021+.052*random()]);
  tri(flakes,i%3?white:0xc5ecff,[0,0,0],[0,0,0],[0,0,0])
 }
 base.add(shape([...pieces.values(),horizon]));pieces.clear();
 const ice=shape([haze],true),mist=shape([clouds],true),shine=shape([glints],true);
 const crystals=shape([spray],true),storm=shape([flakes],true);
 dynamic.add(sky,ice,mist,shine,crystals,storm);
 crystals.frustumCulled=storm.frustumCulled=false;
 crystals.geometry.boundingSphere=new T.Sphere(new T.Vector3(60,0,47),88);
 storm.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),24);
 const flow=crystals.geometry.attributes.position,drift=storm.geometry.attributes.position;
 const right=new T.Vector3(),up=new T.Vector3(),focus=new T.Vector3();
 const wrap=(a,b)=>(a%b+b)%b;
 let wind=0,previous=null;
 return function update(t,progress,cam){
  mist.position.set(1.45*sin(.287*t),.1*sin(.59*t),.51*cos(.347*t));
  shine.position.set(.17*sin(1.13*t),.002*sin(2*t),.118*cos(1.87*t));
  for(const {x,z,top,low,delta,idx:i,seed,body} of streams){
   const f=(t*.207+seed)%1;
   const y=body?.visible===false?-19:top-.207-f*(top-low-.53),v=z+delta*f;
   flow.setXYZ(i,x-.046,y,v);flow.setXYZ(i+1,x+.053,y,v);flow.setXYZ(i+2,x-.036,y-.64,v+.057)
  }
  flow.needsUpdate=true;
  if(!cam?.position)return;
  sky.position.copy(cam.position);
  sky.rotation.set(.017*sin(t*.322),.021*t+.042*sin(.4*t),.029*cos(.26*t));
  const step=progress.roads.aurora.step;
  focus.set(0,0,-9.44).applyMatrix4(cam.matrixWorld);
  const shelter=step>=7&&focus.x>=89.5&&focus.x<=103&&focus.z>62;
  const weather=typeof aurora!=='undefined'&&aurora.weather?aurora.weather():shelter?0:step>=5?.26:.85;
  const gust=weather>.5,span=gust?seeds.length:137;
  wind+=previous===null?0:min(.12,max(0,t-previous))*(gust?4.69:.79);previous=t;
  storm.visible=weather>0;
  if(!storm.visible)return;
  const {x:cx,y:cy,z:cz}=cam.position;
  storm.position.set(cx,cy,cz);
  right.setFromMatrixColumn(cam.matrixWorld,0);
  up.setFromMatrixColumn(cam.matrixWorld,1);
  for(let i=0;i<seeds.length;i++){
   const [a,b,c,k,r]=seeds[i],j=i*3;
   const x=wrap(a+wind+sin(k*13+t)-cx,26)-13;
   const z=wrap(c+wind*.33+.4*cos(k*27+t)-cz,26)-13;
   const y=wrap(b-(1.35+k*1.05)*t,12)-cy;
   if(i>=span||x*x+y*y+z*z<5.5){
    drift.setXYZ(j,0,-20,0);drift.setXYZ(j+1,0,-20,0);drift.setXYZ(j+2,0,-20,0);
    continue
   }
   const u=gust?.102:.014,h=gust?.056:.022;
   drift.setXYZ(j,x-r*right.x,y,z-r*right.z);
   drift.setXYZ(j+1,x+r*right.x,y,z+r*right.z);
   drift.setXYZ(j+2,x-u+r*up.x,y+h+r*up.y,z-u*.33+r*up.z)
  }
  drift.needsUpdate=true
 }
};
;

// aurora-props.js
// Aurora Spine • brushwork shared by the trail and the cable crossing.
(()=>{
 const T=window.THREE,{PI,sin,cos,abs,sqrt}=Math,tau=PI*2,both=[-1,1];
 const ink=0x192445,night=0x2a3960,iron=0x48618c,steel=0x809ecd,frost=0xbfe6ff,white=0xf6ffff,
 teal=0x145474,sea=0x1b96ad,aqua=0x65fff4,cyan=0xb9fff9,
 dark=0x532941,brick=0x91403e,oak=0xbd5c3a,wood=0xe48143,red=0xe6394a,orange=0xff7145,gold=0xffb938,sun=0xfff68a;
 if(!T)return;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),point=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map();
 const up=new T.Vector3(0,1,0);
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
 }
 function piece(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),knob=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,point,c,...args);
 function tube(g,c,x,y,z,r,h,top=1,n=8){
  const key=top+'_'+n;
  if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(top,1,1,n));
  return piece(g,tubes.get(key),c,x,y,z,r,h,r)
 }
 function beam(g,c,x,y,z,u,v,w,d,e=d){
  const a=new T.Vector3(u-x,v-y,w-z),o=box(g,c,.5*(x+u),.5*(y+v),.5*(w+z),d,a.length(),e);
  o.quaternion.setFromUnitVectors(up,a.normalize());return o
 }
 function disc(g,c,x,y,z,r,h=.055,n=12){tube(g,c,x,y,z,r,h,1,n).rotation.x=PI*.5}
 function lamp(g,x,y,z,col=sun,r=.17){
  tube(g,ink,x,y-r,z,1.2*r,.6*r);
  tube(g,col,x,y,z,r,1.62*r);
  tube(g,teal,x,y+r,z,1.35*r,.64*r,.45)
 }
 function star(g,x,y,z,r,col=sun){
  const f=group(g,x,y,z);
  for(let j=0;j<5;j++){
   const a=j*tau/5;
   gem(f,col,sin(a)*r*.42,cos(a)*r*.42,0,.28*r,.58*r,.16*r).rotation.z=-a
  }
  disc(f,col,0,0,0,r*.39,r*.24,10);return f
 }
 window.makeSpineCar=function(batch){
  const g=group();
  box(g,ink,0,-.06,0,1.3,.27,.4);
  for(const d of both){
   disc(g,iron,.47*d,0,0,.195,.45);
   disc(g,steel,.47*d,0,0,.09,.47);
   beam(g,night,.15*d,-.08,0,.74*d,-1.1,0,.135);
   beam(g,steel,0,-.48,0,0,-1.1,d*.8,.084)
  }
  box(g,ink,0,-1.2,0,3.2,.23,2.26);
  box(g,frost,0,-1.07,0,3.1,.16,2.21);
  box(g,red,0,-2.3,0,2.99,2.1,2.04);
  box(g,brick,0,-3.37,0,2.9,.2,1.96);
  box(g,ink,0,-3.5,0,2.55,.12,1.82);
  box(g,gold,0,-2.88,0,3.02,.18,2.08);
  for(const d of both){
   for(let j=-1;j<=1;j++){
    const x=j*.95;
    box(g,teal,x,-2,1.035*d,.85,1.04,.06);
    box(g,sea,x,-1.96,1.069*d,.737,.87,.02);
    box(g,aqua,x,-1.82,1.085*d,.73,.53,.02);
    box(g,white,x-.19,-1.84,1.1*d,.105,.52,.015).rotation.z=-.27
   }
   box(g,ink,1.5*d,-2.27,0,.03,1.92,1.63);
   for(const q of both){
    box(g,red,1.524*d,-2.27,.404*q,.02,1.84,.74);
    box(g,teal,1.543*d,-2,.404*q,.03,1.05,.65);
    box(g,aqua,1.565*d,-1.92,.404*q,.02,.77,.53);
    box(g,sun,1.564*d,-2.66,.16*q,.06,.19,.08)
   }
   disc(g,teal,0,-2.91,1.062*d,.307,.06);star(g,0,-2.91,1.11*d,.25)
  }
  return batch(g)
 };
 window.makeAuroraProps=function(base,{world,batch,dynamic,landmark}){
  const anim=[];
  // Batch local geometry once while keeping a conservative footprint for camera occlusion.
  function tracked(g,x,z,w,d,h){
   const m=landmark(g,x,z,w,d,h);
   m.geometry.translate(-x,0,-z);m.position.set(x,0,z);
   return m
  }
  function move(g,x,y,z){const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m}
  // Small moving details follow the visibility of their parent landmark.
  function smoke(x,y,z,r,owner,c=frost){
   for(let j=0;j<3;j++){
    const g=group();knob(g,c,0,0,0,r,.78*r,r);
    const m=move(g,x,y,z);
    anim.push((t,p,cam)=>{
     m.visible=owner.visible&&abs(cam.position.x-x)<32&&abs(cam.position.z-z)<32;
     if(!m.visible)return;
     const a=(t*.43+j/3+x*.11)%1;
     m.position.set(x+1.16*a*a,y+a*2.7,z+.17*sin(t*2+j));
     m.scale.setScalar(.06+sin(a*PI))
    })
   }
  }
  // Lattice radio aerials and rescue beacons.
  function mast(x,z,n,y=0){
   const g=group();
   box(g,iron,0,y+.13,0,1.78,.26,.85);
   for(let i=0;i<n;i++){
    const h=y+.23+i,a=.72-.4*i/n,b=.72-.4*(i+1)/n;
    for(const d of both){
     beam(g,i%2?red:frost,d*a,h,0,d*b,h+1,0,.125);
     beam(g,steel,-d*a,h,0,d*b,h+1,0,.066)
    }
    box(g,night,0,h,0,2*a+.31,.13,.36)
   }
   const h=n+y+.23;box(g,iron,0,h+.68,0,.12,1.52,.12);
   for(let j=0;j<3;j++)box(g,j===0?white:steel,0,h+.44*j,0,1.93-j*.32,.1,.13);
   lamp(g,0,h+1.53,0,red);
   const owner=landmark(g,x,z,1.56,.71,h+1.8),b=group();
   knob(b,orange,0,0,0,.22);const flash=move(b,x,h+1.53,z);
   anim.push(t=>flash.visible=owner.visible&&sin(5*t+x)>.2)
  }
  mast(34,10.5,5);mast(98,13.5,6);mast(25.27,20,5,2.74);
  function lodge(x,z,station=false){
   const g=group(),w=station?3.4:2.42,d=station?1.87:1.38,h=2.86,rise=station?2.05:1.67;
   box(g,iron,0,.164,0,w*2,.33,d*2);
   box(g,brick,0,h/2,0,w*1.99,h,d*1.99);
   for(let j=1;j<8;j++)box(g,j%2?oak:0xad503b,0,.18+.348*j,0,w*2,.308,d*2);
   for(const s of both){
    for(const q of both)box(g,dark,s*(w-.1),1.56,q*(d-.07),.21,2.72,.22);
    const u=s*w*.655;
    for(const q of both){
     const f=group(g,u,1.63,q*d);if(q===-1)f.rotation.y=PI;
     box(f,night,0,0,.056,1.16,1.29,.13);
     box(f,station?steel:gold,0,0,.13,.95,1.08,.065);
     box(f,station?frost:sun,-.22,.06,.164,.45,.95,.025);
     box(f,dark,0,0,.19,.073,1.08,.05);box(f,dark,0,0,.19,1.04,.07,.05);
     box(f,frost,0,-.65,.11,1.42,.16,.34);
     if(station)box(f,wood,0,0,.24,1.58,.19,.09).rotation.z=-s*.58
    }
    // Packed snow between the standing seams of the roof.
    const roof=group(g,0,h+rise,0);roof.rotation.z=-s*Math.atan(rise/w);
    const len=Math.hypot(w,rise)+.34,D=2*d+.69;
    box(roof,station?brick:teal,s*len/2,0,0,len,.22,D);
    box(roof,station?red:sea,s*len/2,.116,0,len,.08,D-.12);
    for(let j=-3;j<=3;j++)box(roof,station?orange:teal,s*len/2,.172,j*D/7,len,.095,.067);
    box(roof,white,s*len*.224,.214,0,len*.452,.194,D);
    box(roof,frost,s*len*.944,.236,0,len*.118,.18,D);
    for(let j=0;j<7;j++){
     const t=(j+.44)/7-.5;
     box(roof,white,s*len*(.48+.06*sin(x+j*3)),.202,D*t,len*(.16+.11*sin(x+j*3)),.154,D*.143)
    }
   }
   // Fill both gables with horizontal planks.
   for(let j=0;j<8;j++)box(g,j%2?oak:brick,0,h+rise*(j+.5)/8,0,2*w*(1-j/8),rise/8+.01,d*2);
   box(g,white,0,h+rise+.22,0,.56,.24,d*2+.84);
   box(g,ink,0,1.07,d+.04,1.3,2.14,.21);box(g,teal,0,1.04,d+.16,1.02,2.04,.1);
   box(g,sea,0,1.52,d+.22,.74,.66,.04);knob(g,gold,.32,.88,d+.26,.09);
   if(station){
    box(g,night,0,3.24,d+.12,1.82,1.82,.27);box(g,red,0,3.24,d+.27,1.6,1.6,.12);
    for(const s of both){box(g,white,0,3.24,d+.34,s>0?1.17:.41,s>0?.41:1.17,.04);lamp(g,s*1.04,2.34,d+.23)}
   }else lamp(g,0,2.49,d+.22);
   const H=h+rise+.56;
   box(g,dark,1.21,H-1,-.53,.58,2,.64);box(g,iron,1.21,H,-.53,.84,.25,.84);
   box(g,frost,1.21,H+.146,-.53,.79,.09,.82);box(g,ink,1.21,H+.2,-.53,.47,.03,.49);
   const owner=landmark(g,x,z,2*w+.72,2*d+.93,H+.26);
   if(!station)smoke(x+1.21,H+.25,z-.53,.318,owner)
  }
  lodge(28,20.5,true);lodge(9,46);lodge(28,76);lodge(51,59);lodge(114,46);
  // Suspended cabins share the crossing model. Short sagging spans terminate off the cliff.
  const car=window.makeSpineCar(batch);
  function lift(x,z,d){
   const g=group(),h=5.8;
   for(const s of both){
    box(g,night,s*.67,h*.5,0,.21,h,.27);box(g,steel,s*.67,.28,0,.45,.56,.66);
    for(let j=0;j<4;j++)beam(g,iron,s*.67,.4+1.3*j,0,-s*.67,1.7+1.3*j,0,.09)
   }
   box(g,teal,0,h-.17,0,2.52,.31,.66);box(g,frost,0,h+.04,0,2.65,.12,.72);
   lamp(g,0,h+.39,0,gold,.24);
   const support=landmark(g,x,z,1.85,.87,h+.8);
   const line=group(),height=u=>h-.57*sin(u/8*PI);
   for(let i=0;i<8;i++)beam(line,ink,d*i,height(i),0,d*(i+1),height(i+1),0,.077);
   for(let i=8;i<24;i+=4)beam(line,ink,d*i,h+.197*(i-8),0,d*(i+4),h+.197*(i-4),0,.077);
   line.children.forEach(m=>m.position.x-=d*12);
   const cables=landmark(line,x+12*d,z,24.1,.26,h+3.33);
   const cabin=tracked(car.clone(),x+d*3.93,z,4.63,2.69,h+.22);
   anim.push(t=>{
    const u=3.93+.64*sin(t*.431+x);
    cabin.position.set(x+d*u,height(u),z);cabin.rotation.x=.054*sin(1.42*t+z);
    cables.visible=cables.visible&&support.visible;cabin.visible=cabin.visible&&cables.visible
   })
  }
  lift(14,11.5,1);lift(6.46,44.04,-1);lift(114,21.5,1);lift(118,48.5,1);
  function board(x,z,d){
   const g=group();
   for(const s of both){
    box(g,brick,.68*s,1,0,.15,2,.17);box(g,steel,.68*s,.26,0,.22,.48,.26)
   }
   box(g,dark,0,1.37,0,1.96,1.23,.22);
   box(g,d?teal:oak,0,1.37,0,1.84,1.1,.26);
   for(const s of both){
    const k=.162*s;
    if(d){
     box(g,sun,0,1.37,k,1.19,.16,.034);
     for(const j of both)beam(g,sun,d*.59,1.37,k,d*.19,1.37+.36*j,k,.15,.042)
    }else{
     box(g,0xffebbd,0,1.37,k,1.46,.89,.035);
     for(let j=0;j<3;j++)box(g,brick,-.104,1.61-j*.21,k*1.18,.91-j*.145,.078,.03);
     disc(g,red,.47,1.21,k*1.25,.156,.055,8)
    }
   }
   box(g,iron,0,2.038,0,2.15,.16,.43);box(g,white,0,2.155,0,2.22,.13,.49);
   const owner=landmark(g,x,z-.5,2.13,.55,d?2.34:3.32);
   if(!d){
    const f=group();star(f,0,0,0,.36);const m=move(f,x,2.73,z-.5);
    anim.push((t,p,cam,roads)=>{m.visible=owner.visible&&!roads.notes.includes(5);m.position.y=2.79+.09*sin(t*3);m.quaternion.copy(cam.quaternion)})
   }
  }
  board(3,51,-1);board(116,51,1);board(world.post.x,world.post.y,0);
  for(const [i,x] of [18,40,62,84,106].entries()){
   const z=roadY(5,x);
   for(const s of both){
    const g=group(),u=z+s*1.75;
    box(g,night,0,.576,0,.355,1.2,.4);box(g,steel,0,.27,0,.43,.52,.47);
    box(g,gold,0,.55,0,.46,.085,.489);box(g,iron,0,1.122,0,.48,.491,.511);
    tube(g,teal,0,1.414,0,.239,.116);tube(g,frost,0,1.655,0,.246,.147,.61);
    const owner=landmark(g,x,u,.56,.56,2.97);
    const arm=group();box(arm,ink,0,0,-.95*s,.147,.22,1.59);
    for(let j=0;j<6;j++)box(arm,j%2?white:red,0,0,-s*(.292+j*.26),.17,.181,.26);
    const bar=move(arm,x,1.12,u);
    const signals=[red,aqua].map(c=>{const f=group();tube(f,c,0,0,0,.183,.21);return move(f,x,1.518,u)});
    let raised,last;
    anim.push((t,p,cam,roads,wins)=>{
     const target=+(wins>i);
     if(raised==null||t===0)raised=target;
     else raised+=Math.sign(target-raised)*Math.min(abs(target-raised),Math.max(0,t-last)*1.5);
     last=t;
     bar.rotation.x=1.569*s*raised;bar.visible=owner.visible;
     signals[0].visible=owner.visible&&!target;signals[1].visible=owner.visible&&!!target
    })
   }
  }
  function signal(x,y,z,step,owner,r=.134){
   const lights=[orange,aqua].map(c=>{const g=group();knob(g,c,0,0,0,r);return move(g,x,y,z)});
   anim.push((t,p)=>{
    lights[0].visible=owner.visible&&p.step<step;
    lights[0].scale.setScalar(.95+.25*sin(5*t+x));
    lights[1].visible=owner.visible&&p.step>=step
   })
  }
  // The radio sits on a plank stand directly outside the boarded rescue station.
  {
   const g=group();
   for(const s of both)box(g,brick,s*.553,.33,0,.112,.66,.56);
   box(g,wood,0,.66,0,1.77,.12,.79);
   box(g,teal,0,1.055,0,1.465,.69,.58);
   box(g,ink,0,1.066,.306,1.302,.529,.063);
   for(let i=0;i<7;i++)box(g,iron,-.555+.062*i,1.058,.347,.03,.34,.036);
   box(g,sea,.26,1.177,.346,.588,.16,.02);
   for(let i=0;i<8;i++)box(g,aqua,.032+i*.065,1.19,.374,.022,i%2?.065:.12,.027);
   for(let j=0;j<2;j++)disc(g,j?gold:steel,.12+.285*j,.948,.379,.091,.087);
   beam(g,ink,-.56,1.37,0,-.9,2.455,0,.062);knob(g,gold,-.9,2.455,0,.079);
   for(const d of both)box(g,iron,d*.28,1.47,0,.076,.17,.085);
   box(g,night,0,1.55,0,.63,.08,.09);
   const owner=landmark(g,28,23.275,1.86,1.42,2.5);
   signal(28.615,1.458,23.47,2,owner,.094);
   const f=group();box(f,sun,0,0,0,.033,.142,.025);
   const dial=move(f,28.24,1.18,23.67);
   anim.push((t,p)=>{dial.visible=owner.visible;dial.position.x=28.26+(p.step>=2?.08:.227*sin(t*4))})
  }
  // Circles, ski tracks and alternating heel prints lead into the snow.
  {
   const f=group(base,26,.088,59);
   for(let i=-3;i<=4;i++){
    const z=i*.529;
    tube(f,iron,-1.24-z*.28,0,z,.146,.017);
    for(const s of both)box(f,iron,.162*s,0,z,.051,.02,.534);
    const x=1.04+z*.42+.144*(i%2?1:-1);
    box(f,night,x,0,z,.165,.02,.241).rotation.y=.39;
    box(f,iron,x-.084,0,z-.183,.162,.02,.08).rotation.y=.39;
    star(f,x+.46,.013,z,.142,teal).rotation.x=-PI/2
   }
  }
  function sled(x,z,angle){
   const g=group(),deck=group(g);deck.rotation.y=angle;
   for(const s of both){
    const u=s*.523;
    box(deck,brick,u,.144,0,.117,.184,2.11);
    beam(deck,oak,u,.149,1.014,u,.437,1.314,.116);
    beam(deck,ink,u,.22,-.74,u,.858,-1.065,.076);
    for(const j of both)box(deck,iron,u,.259,j*.653,.115,.294,.106)
   }
   box(deck,oak,0,.875,-1.05,1.174,.12,.108);
   for(let j=0;j<5;j++)box(deck,wood,0,.368,-.72+j*.354,1.234,.108,.297);
   box(deck,red,0,.666,-.26,.92,.47,.994);
   box(deck,gold,0,.678,-.26,.13,.49,1.01);box(deck,gold,0,.68,-.26,.94,.504,.128);
   tube(deck,teal,0,.61,.562,.182,.94).rotation.z=PI/2;
   for(const s of both)tube(deck,frost,s*.27,.61,.562,.19,.051).rotation.z=PI/2;
   landmark(g,x,z,1.68,2.39,1)
  }
  sled(22,74,.18);sled(24,74,-.28);sled(35.45,68,-.38);sled(45.92,18,.29);
  for(const [x,z] of [[33,68],[48,18]]){
   const g=group();box(g,brick,0,.46,0,.13,.82,.132);tube(g,red,0,.92,0,.156,.36);
   for(let j=0;j<3;j++)gem(g,j===1?sun:orange,(j-1)*.092,1.174+.098*(j%2),0,.13,.3,.132);
   const flare=tracked(g,x+.717,z-.34,.612,.53,1.61);
   anim.push((t,p)=>{flare.visible=flare.visible&&p.step<4;flare.scale.y=1+.062*sin(t*12+x)})
  }
  for(const [x,z] of [[27,57],[29,60],[30,61],[32,64],[48,22],[50,25]]){
   const g=group();tube(g,teal,0,.24,0,.126,.43,.78);
   gem(g,aqua,0,.618,0,.143,.274,.143);tube(g,white,0,.631,0,.162,.058);
   const b=move(g,x,0,z);anim.push((t,p)=>{b.visible=p.step<4;b.scale.y=1+.15*sin(x+t*3.85)})
  }
  // The damaged airship is built panel by panel around elliptical ribs.
  {
   const g=group(),shell=group(g,0,3.89,0);shell.rotation.z=-.218;
   const rings=[-5.96,-5.29,-4.05,-2.63,-1.31,0,1.58,2.28,3.18,4.1,5.15,5.87];
   const radius=x=>2.32*sqrt(1-(x/6)**2);
   function hoop(x,r,c,h){tube(shell,c,x,0,0,r,h,1,14).rotation.z=-PI/2}
   for(let j=1;j<rings.length;j++){
    const u=rings[j-1],v=rings[j],r=radius(u),s=radius(v);
    if(j!==7&&j!==8)tube(shell,j<2||j>10?steel:frost,(u+v)/2,0,0,r,v-u,s/r,14).rotation.z=-PI/2;
    if(j===7||j===8){
     for(let k=0;k<10;k++){
      const a=k*tau/10;
      beam(shell,k%2?iron:night,u,r*sin(a),r*cos(a),v,s*sin(a),s*cos(a),.082)
     }
    }else{
     for(const d of both){
      beam(shell,j<3||j>9?gold:red,u,0,(r-.029)*d,v,0,(s-.029)*d,.52,.09);
      beam(shell,teal,u,-.45*r,r*.88*d,v,-.45*s,s*.88*d,.284,.093)
     }
    }
    hoop(v,s+.048,night,.157);hoop(v,s+.076,gold,.088)
   }
   hoop(-5.96,.36,iron,.412);hoop(5.937,.36,teal,.293);
   for(const d of both){
    box(shell,teal,-5.45,d*1.29,0,1.56,1.76,.13).rotation.z=d*.48;
    box(shell,gold,-5.68,d*1.715,0,1.65,.21,.155).rotation.z=d*.48;
    box(shell,red,-5.48,0,d*1.341,1.56,.135,1.63).rotation.y=-d*.41;
    disc(shell,ink,-.57,0,d*2.384,.89,.15);
    disc(shell,teal,-.57,0,d*2.476,.782,.08);star(shell,-.57,0,d*2.533,.742);
    for(const u of [-3.35,-1.42,1.03,2.67])beam(g,iron,u,1.043,d*.84,u*1.13,3.7-u*.224,1.55*d,.086)
   }
   const car=group(g,-.48,.795,.54);car.rotation.z=-.117;
   box(car,night,0,0,0,6.043,1.429,1.78);
   box(car,steel,0,.687,0,6.21,.21,1.92);
   for(const d of both){
    for(let j=-3;j<=3;j++)box(car,j%3?aqua:gold,j*.808,.121,.9*d,.592,.52,.055);
    box(car,oak,0,-.304,.913*d,6,.123,.067)
   }
   for(let j=0;j<11;j++)knob(g,j%2?white:frost,j-5,.08,1.86+.29*sin(j*3.1),.99,.424+.267*sin(j*1.1),.71);
   const owner=landmark(g,72,24.5,13.75,5.51,7.2);
   smoke(74.07,5.05,24.57,.467,owner,iron);
   // Flight recorder recovered from the broken gondola.
   const boxG=group();box(boxG,ink,0,.177,0,1.32,.261,.786);box(boxG,orange,0,.485,0,1.158,.485,.715);
   for(const s of both)box(boxG,night,.391*s,.48,0,.12,.517,.754);
   box(boxG,ink,0,.492,.364,.574,.212,.054);box(boxG,sun,0,.515,.401,.333,.064,.023);
   const recorder=landmark(boxG,72,28.39,1.32,.79,.84);signal(72,.77,28.39,6,recorder);
   const anchor=group();
   box(anchor,iron,0,1.09,0,.164,2.17,.16);box(anchor,night,0,1.521,0,1.576,.171,.152);
   for(const s of both){
    beam(anchor,night,0,.185,0,.952*s,.552,0,.184);
    beam(anchor,iron,.9*s,.521,0,1.139*s,.972,0,.224);
    gem(anchor,steel,1.032*s,1.009,0,.244,.384,.165).rotation.z=.29*s
   }
   disc(anchor,night,0,1.62,0,.423,.23);star(anchor,0,1.62,.148,.359);
   anchor.rotation.z=-.296;landmark(anchor,78,36,3.41,.71,2.32)
  }
  // Mineral shelf. Three vents bubble beneath staggered banks of steam.
  {
   const g=group();
   tube(g,teal,0,.097,0,1.54,.178,1,15).scale.z=1.119;
   tube(g,aqua,0,.198,0,1.37,.042,1,15).scale.z=.951;
   for(let j=0;j<14;j++){
    const a=j*tau/14,x=1.512*cos(a),z=1.016*sin(a),r=.21+.084*cos(j*7);
    knob(g,iron,x,.17,z,.439,r+.145,.363);knob(g,frost,x,.245+r*.73,z,.344,.159,.257)
   }
   const owner=landmark(g,74,67.864,3.8,2.71,.54);
   for(let i=-1;i<=1;i++){
    smoke(74+i*.716,.26,67.831,.259,owner,white);
    const f=group();tube(f,white,0,0,0,.122,.021);
    const dot=move(f,74+i*.71,.23,67.894);
    anim.push(t=>dot.scale.setScalar(1+.514*sin(t*4+i)))
   }
  }
  // Snow-set bulkhead and a cutaway archive. Every wall is culled separately.
  {
   for(const s of both){
    const g=group();
    box(g,night,0,1.54,0,.64,3.096,.92);box(g,iron,0,1.521,0,.483,2.86,1.027);
    for(let j=0;j<5;j++)box(g,j%2?gold:ink,0,.38+j*.331,0,.507,.287,1.066);
    box(g,steel,0,2.94,0,.82,.31,1.228);box(g,white,0,3.18,0,.91,.183,1.27);
    const jamb=landmark(g,90+s*1.055,62,.88,1.25,3.31);
    for(const d of both)signal(90+s*1.055,2.43,62+d*.536,7,jamb,.18)
   }
   const top=group();
   box(top,night,0,2.93,0,2.25,.313,.823);box(top,frost,0,3.15,0,2.29,.129,.893);
   const lintel=landmark(top,90,62,2.24,.92,3.21);
   const panels=[];
   for(const s of both){
    const g=group();
    box(g,teal,.39*s,1.404,0,.779,2.761,.274);
    box(g,iron,.086*s,1.387,0,.113,2.729,.314);
    for(let j=0;j<5;j++)box(g,night,.454*s,.336+j*.518,0,.562,.066,.295);
    for(const d of both){
     disc(g,ink,.277*s,1.576,d*.18,.278,.087);
     disc(g,gold,.277*s,1.576,d*.229,.193,.03,8)
    }
    panels.push([s,move(g,90,0,62)])
   }
   let open,last;
   anim.push((t,p)=>{
    const to=+(p.step>=7);
    open=open==null||t===0?to:open+Math.sign(to-open)*Math.min(abs(to-open),Math.max(0,t-last)*1.75);last=t;
    for(const [s,m] of panels){m.visible=lintel.visible&&open<1;m.position.x=90+.79*s*open}
   });
   for(const s of both){
    const f=group();
    box(f,night,0,.408,0,.184,.824,3.182);
    box(f,steel,0,.857,0,.213,.079,3.199);
    for(let j=0;j<5;j++)box(f,j%2?gold:teal,0,.557,-1.272+j*.63,.202,.195,.483);
    landmark(f,90+.914*s,64.054,.23,3.205,.893)
   }
   function wall(x,z,width,height,angle=0){
    const g=group();g.rotation.y=angle;
    box(g,ink,0,height/2-.24,0,width,height+.48,.6);
    box(g,iron,0,height/2,0,width-.133,height-.09,.67);
    box(g,steel,0,height,0,width+.075,.142,.762);
    box(g,frost,0,height+.122,0,width+.111,.125,.799);
    for(const s of both)box(g,night,s*(width/2-.108),height/2,0,.165,height,.765);
    return [g,()=>landmark(g,x,z,angle?.883:width+.129,angle?width+.129:.883,height+.196)]
   }
   for(const s of both)for(let i=0;i<3;i++){
    const [g,place]=wall(s===1?101.971:87.029,66.887+i*3.113,3.157,1.487,s*PI/2);
    box(g,oak,0,.875,0,1.366,.267,.749);for(const q of both)lamp(g,q*.69,1.912,0,gold,.134);
    place()
   }
   wall(88.44,65,1.798,2.81)[1]();

   for(let i=0;i<3;i++){
    const x=92.598+3.577*i,[g,place]=wall(x,65,3.58,2.81);
    box(g,teal,0,1.53,.316,3.012,2.273,.306);
    box(g,ink,0,1.766,.486,2.789,1.583,.083);box(g,0x145880,0,1.787,.534,2.603,1.363,.02);
    for(let j=0;j<23;j++){
     const h=.325*sin(.52*j+2*i)*(.5+.65*cos(.28*j+i));
     box(g,aqua,(j-11)*.107,1.788+h,.565,.101,.102+abs(h)*.3,.041)
    }
    for(let j=0;j<9;j++)box(g,j%3?steel:gold,.295*(j-4),.725,.479,.201,.142,.149);
    const owner=place(),f=group();
    box(f,cyan,0,0,0,.049,1.22,.022);const line=move(f,x,1.777,65.599);
    anim.push((t,p)=>{line.visible=owner.visible&&p.step>=7;line.position.x=x-1.281+((t*.648+i/3)%1)*2.562})
   }
   for(let j=0;j<6;j++){
    const [g,place]=wall(88.66+2.333*j,75,2.33,1.696);
    for(let k=0;k<2;k++)for(let n=0;n<5;n++){
     const x=.37*(n-2),y=.469+k*.725;
     box(g,[brick,sea,red,teal,night][(n+j+3*k)%5],x,y,-.386,.326,.633,.246);
     box(g,frost,x,y+.078,-.522,.224,.126,.042)
    }
    box(g,steel,0,.831,-.414,2.17,.097,.308);place()
   }
   const floor=group(base,94,.073,70);
   for(const [r,c,y] of [[2.014,ink,0],[1.924,steel,.008],[1.801,night,.017]])tube(floor,c,0,y,0,r,.011,1,24);
   for(let i=0;i<5;i++){
    const a=i*tau/5,b=a+tau*.4;
    beam(floor,frost,1.476*sin(a),.031,-1.476*cos(a),1.476*sin(b),.031,-1.476*cos(b),.081,.033)
   }
   for(const d of both)for(let j=0;j<15;j++)box(floor,gold,(j-7)*.856+.418,0,3.55*d,.353,.019,.209);
   // Reel to reel machine. A metering needle and both reels run during playback.
   const f=group();
   box(f,ink,0,.577,0,1.824,1.15,.744);box(f,teal,0,1.187,0,1.931,1.399,.773);
   for(const d of both){
    box(f,iron,0,1.211,.4*d,1.735,1.216,.041);
    box(f,night,0,1.303,.431*d,1.601,.927,.048);
    for(let j=0;j<6;j++)box(f,j===5?orange:frost,.246*(j-2.5),.704,.448*d,.139,.114,.058)
   }
   const deck=landmark(f,100,73.91,1.948,1.083,2.01);
   signal(100,1.89,73.91,9,deck,.111);
   for(const d of both)for(const s of both){
    const b=group();
    disc(b,steel,0,0,0,.34,.098,12);disc(b,ink,0,0,0,.271,.114,12);
    for(let j=0;j<3;j++){
     const a=tau*j/3;beam(b,gold,0,0,0,.316*cos(a),.316*sin(a),0,.059,.124)
    }
    disc(b,frost,0,0,0,.066,.139,8);
    const reel=move(b,100+.387*s,1.372,73.91+.518*d);
    anim.push((t,p)=>{reel.visible=deck.visible&&p.step>=8;if(p.step>=9)reel.rotation.z=-t*2.36})
   }
  }
  // An undiscovered star twinkles, then opens fully as the matching clue is won.
  const reveal=['fen','mari','kit','orin','vale'];
  const caches=aurora.caches||aurora.objects().filter(o=>o.kind.startsWith('iceStar'));
  for(const {x,y:z,n} of caches){
   const f=group();star(f,0,0,0,.46);disc(f,gold,0,0,0,.147,.197,8);
   const full=move(f,x,.93,z),b=group();
   gem(b,gold,0,0,0,.105,.343,.089);gem(b,sun,0,0,0,.26,.077,.089);
   const glint=move(b,x,.51,z);
   anim.push((t,p,cam)=>{
    const phase=t*2.6+n,found=p.found.includes(n);
    const near=typeof player!=='undefined'?abs(player.x-x)+abs(player.y-z):Infinity;
    const show=p.rivals.includes(reveal[Math.floor(n/3)])||near<=3;
    full.visible=show&&!found&&near>0;glint.visible=!show&&!found;
    if(found)return;
    const m=show?full:glint;
    m.position.y=(show?.973:.51)+.105*sin(phase);
    m.quaternion.copy(cam.quaternion);
    if(show)m.rotateY(sin(phase*.47)*.63);
    else m.scale.setScalar(.83+.27*sin(phase*2))
   })
  }
  for(const [i,{x,y:z}] of auroraTracks.entries()){
   const g=group(),f=group();
   for(let j=0;j<8;j++){
    const a=tau*j/8;
    knob(g,j%2?steel:sea,.419*cos(a),.144,.419*sin(a),.182,.122,.183);
    const crystal=gem(g,j%2?aqua:cyan,.328*cos(a),.237,.328*sin(a),.086,.224+.102*sin(i+j*2.44),.129);
    crystal.rotation.x=.482*sin(a);crystal.rotation.z=-.48*cos(a)
   }
   tube(g,teal,0,.242,0,.297,.191);tube(g,white,0,.34,0,.261,.055);
   disc(f,aqua,0,0,0,.421,.081,12);disc(f,ink,0,0,.032,.376,.101,12);
   knob(f,aqua,0,-.096,.09,.194,.151,.066);
   for(let j=-1;j<=1;j++)knob(f,aqua,.167*j,.181-.056*abs(j),.096,.071,.093,.064);
   const icon=tracked(f,x,z,1.04,1.04,1.65),bed=move(g,x,0,z);
   anim.push((t,p,cam,roads,wins)=>{
    bed.visible=wins>=5||x<18+22*wins;icon.visible=icon.visible&&bed.visible;
    icon.position.y=1.124+.106*sin(2.79*t+i);icon.quaternion.copy(cam.quaternion)
   })
  }
  return (t,progress,cam,film)=>{
   const {roads}=progress,wins=roadWins(5);
   for(const update of anim)update(t,roads.aurora,cam,roads,wins,film)
  }
 }
})();
;

// aurora-cable.js
// Paired gondolas on a suspended cable. The car stays level as its trolley
// follows the slope of the cable. Each direction has its own camera arc.
window.makeAuroraCable=function({batch}){
 const T=window.THREE,{sin,cos,PI,sqrt}=Math,stage=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.1,152);
 const dusk=new T.Color(0x7d93c3),cold=new T.Color(0x36619e);
 stage.background=dusk.clone();stage.fog=new T.FogExp2(0x4971a5,.019);
 const sun=new T.DirectionalLight(0xfff4de,2.04);sun.position.set(-7,10,7);
 stage.add(sun,new T.HemisphereLight(0xdaedff,0xcec2dd,1.81));
 const land=new T.Group(),car=window.makeSpineCar(batch),other=car.clone();
 const mats=new Map(),box=new T.BoxGeometry(),snow=new T.IcosahedronGeometry(1,0),peak=new T.CylinderGeometry(.028,1,1,7);
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.scale.set(w,h,d);m.position.set(x,y,z);return m
 }
 let seed=684;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const height=x=>.0038*x*x+.073*x;
 for(let i=0;i<84;i++){
  const x=rand()*188-94,z=-24-rand()*42,r=rand()*11+5,h=10+rand()*19;
  mesh(land,peak,i%2?0x2c4377:0x456599,x,-19+h/2,z,r,h,r*.81);
  mesh(land,peak,i%3?0xf0faff:0xa3cefa,x,-19+h*.852,z,r*.352,h*.33,r*.29)
 }
 for(let j=0;j<66;j++){
  const x=rand()*110-55,z=-6-rand()*17,y=-9-rand()*6;
  mesh(land,snow,0x4b629a,x,y-6,z,7,10,5);
  mesh(land,snow,0xcceeff,x,y+2.4,z,6,2.22,4);
  if(j%2)for(let k=0;k<3;k++)mesh(land,peak,k===2?0xe1f7ff:0x194f6b,x,y+5.2+k*.92,z,1.41-k*.27,2.91,1.41-k*.27)
 }
 for(const z of [0,-5.6]){
  for(let i=-38;i<38;i++){
   const y=height(i),h=height(i+1)-y;
   mesh(land,box,0x172039,i+.5,y+h*.5,z,sqrt(1+h*h)+.008,.061,.064).rotation.z=Math.atan2(h,1)
  }
 }
 for(const x of [-23,24]){
  const y=height(x);
  for(const u of [-1,1]){
   mesh(land,box,0x364d76,x+.62*u,y-7,-2.8,.29,14,.49);
   for(let i=0;i<8;i++)mesh(land,box,0x516987,x,y-.77-i*1.5,-2.8,.12,1.97,.14).rotation.z=.699*u;
   mesh(land,box,0xffb540,x,y+.29,-2.8+u*2.8,.42,.55,.57)
  }
  mesh(land,box,0x243457,x,y-.18,-2.8,2.24,.33,6.18)
 }
 const sky=new T.Group(),geo=new T.BufferGeometry(),verts=[],cols=[];
 for(let i=0;i<124;i++){
  for(const [k,h] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const x=i+k-62,a=sin(.14*x)*3+sin(x*.32)*.64;
   verts.push(x,7+a+h*(14+3*sin(.19*x)),-39+sin(.21*x)*4);
   const c=new T.Color(h?0x544f97:0x53f9d6).lerp(new T.Color(h?0x253c8a:0x3d80ba),.22+.18*cos(.76*x));
   cols.push(c.r,c.g,c.b)
  }
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 sky.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide})));
 for(let i=0;i<122;i++)mesh(sky,snow,0xc5ffff,rand()*119-60,rand()*32+2,-32-rand()*2,.034+.052*rand());
 const flakes=new T.Group();
 for(let j=0;j<345;j++)mesh(flakes,snow,0xe0ffff,rand()*66-33,rand()*18-10,rand()*10-6,.018+rand()*.039);
 const storm=batch(flakes);
 stage.add(sky,storm,batch(land),car,other);
 const haze=new T.Color(0xb597ba),sunrise=new T.Color(0x93c7ea);
 return (r,w,h,k,west,dest)=>{
  const lift=dest==='village'||dest==='basin',last=dest==='pass'||dest==='spine'&&west;
  const dir=west?-1:1,u=k*k*(3-2*k),x=(k-.5)*37*dir,y=height(x);
  const weight=west?1-u:u;
  if(lift)stage.background.copy(haze).lerp(sunrise,weight);
  else if(last)stage.background.copy(cold).lerp(haze,weight);
  else stage.background.copy(dusk).lerp(cold,weight);
  stage.fog.color.copy(stage.background);
  sky.visible=!lift;sun.color.setHex(lift?0xffe1be:0xfff4de);
  car.position.set(x,y,0);other.position.set(-x,height(-x),-5.6);
  car.rotation.x=.049*sin(k*10.4);other.rotation.x=-.04*sin(k*10);
  storm.position.set(-6*k,2-4.2*k,0);sky.position.set(x,1.41*sin(3*k)-1.4,0);
  const tall=w<h,l=tall?8.94:7.51,phi=dir*(lift?-.23+.88*u:last?-.62+1.06*u:.78-1.31*u);
  cam.position.set(x+l*sin(phi),lift?y+1.51-2.62*u:last?y-1.44+.77*sin(k*PI):y-2.53+2.39*u,l*cos(phi));cam.lookAt(x,y-2.15,0);
  cam.fov=tall?56:44;cam.aspect=w/h;cam.updateProjectionMatrix();r.render(stage,cam)
 }
};
;

// frost-village.js
"use strict";
// The three shelves of Frostlock Pass and their seven crossings. The routes
// match buildFrostlock's survey. Only the chimes and the ice seal change.
window.makeFrostVillage=function(base,{world,batch,landmark,dynamic}){
 const T=window.THREE,{PI,sin,cos,abs,sqrt,min,max,hypot,floor}=Math,tau=2*PI,both=[-1,1];
 const ink=0x121d42,navy=0x293358,slate=0x3d568d,steel=0x718abe,mauve=0x8485bc,indigo=0x484a89,
  shadow=0x81a7cf,powder=0xb5d9ef,frost=0xd7f2fc,white=0xf9ffff,
  pine=0x1c455f,fir=0x175d67,green=0x217574,teal=0x2795a7,sky=0x5ce2ef,mint=0x78ffef,
  brown=0x522d40,dark=0x723542,oak=0x965345,honey=0xb7653e,copper=0xdf8251,red=0xd8323d,
  orange=0xfa8832,gold=0xffba43,yellow=0xffeb82,bright=0xfff7c5;
 let seed=7103;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296),pick=a=>a[floor(a.length*rand())];
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),gem=new T.OctahedronGeometry(),tubes=new Map(),palette=new Map(),up=new T.Vector3(0,1,0);
 const changes=[];
 function group(parent,x=0,y=0,z=0){
  const o=new T.Group();if(parent)parent.add(o);o.position.set(x,y,z);return o
 }
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
  if(!palette.has(c))palette.set(c,new T.MeshLambertMaterial({color:c}));
  const o=new T.Mesh(geo,palette.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
 }
 const box=(g,c,...a)=>mesh(g,cube,c,...a),rock=(g,c,...a)=>mesh(g,ball,c,...a);
 function cyl(g,c,x,y,z,r,h,top=1,n=8){
  const k=top+'_'+n;
  if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(top,1,1,n));
  return mesh(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 function circle(g,c,x,y,z,r,d=.075,n=12){
  const o=cyl(g,c,x,y,z,r,d,1,n);o.rotation.x=PI/2;return o
 }
 function beam(g,c,x,y,z,u,v,w,d,h=d){
  const axis=new T.Vector3(u-x,v-y,w-z);
  const o=box(g,c,(x+u)*.5,(y+v)*.5,(z+w)*.5,d,axis.length(),h);
  o.quaternion.setFromUnitVectors(up,axis.normalize());return o
 }
 function motion(g,x=0,y=0,z=0){
  const o=batch(g);o.position.set(x,y,z);dynamic.add(o);return o
 }
 function sparkle(g,x,y,z,r,c){
  for(let i=0;i<3;i++)mesh(g,gem,c,x,y,z,.137*r,r,.137*r).rotation.z=PI*i/3
 }
 // Geometry for water streaks, snow paths and sky curtains.
 const plate=()=>({p:[],c:[]}),rgb=new Map();
 function vertex(a,x,y,z,k){
  if(!rgb.has(k))rgb.set(k,new T.Color(k).toArray());
  a.p.push(x,y,z);a.c.push(...rgb.get(k))
 }
 function patch(a,c,x,y,z,w,d){
  for(const [i,j] of [[-1,-1],[-1,1],[1,1],[-1,-1],[1,1],[1,-1]])vertex(a,x+i*w*.5,y,z+j*d*.5,c)
 }
 function surface(a,lit=false,clear=false){
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(a.p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(a.c,3));
  if(!lit)g.computeVertexNormals();
  const opt={side:T.DoubleSide,vertexColors:true,fog:!clear};
  return new T.Mesh(g,lit?new T.MeshBasicMaterial(opt):new T.MeshLambertMaterial(opt))
 }
 const road=plate(),ripple=plate();
 box(base,0x3964a6,22,-1.24,20,108,.8,100);
 const shelves=[[7.41,12.54],[16.46,21.54],[24.46,31.63]];
 for(const [a,b] of shelves){
  const z=(a+b)/2;
  box(base,slate,22,-1.6,z,48,2.92,b-a);
  box(base,powder,22,-.123,z,48,.249,b-a);
  for(const side of both){
   const v=side===1?b:a;
   for(let j=-2;j<46;j++){
    const x=j+rand()*.21;
    const w=.5+.38*rand();
    const lower=v>20&&v<26;
    if(v>11.9&&v<26&&(lower?[11,22,33]:[8,17,27,36]).some(j=>abs(j-x)<2.02))continue;
    if(v>30&&abs(x-22)<5.01)continue;
    rock(base,shadow,x,-.41,v,w,.51,.17+rand()*.19);
    rock(base,rand()>.34?frost:white,x,-.103,v,w*1.12,.154+rand()*.071,.24+rand()*.18)
   }
  }
 }
 // Packed lanes and a few distinct strata under the pines.
 for(let x=-2;x<46;x++)for(let z=8;z<32;z++){
  if(z>=13&&z<=16||z>=22&&z<=24)continue;
  const clear=!world.blocked.has(x+','+z);
  const way=clear&&(z===11||z===12||z===10||z===19||z===20||z>=26&&z<=28||
    z===25&&[10,11,12,21,22,23,32,33,34].includes(x)||z>28&&abs(x-22)<2||
    (z===17||z===18)&&[8,17,27,36].some(a=>abs(x-a)<2));
  const c=way?pick([0x7998c9,0x819fca,0x849fcb,0x87a6d0]):pick([powder,0xc2e0f7,0xc9e6f5]);
  patch(road,c,x,.01,z,1,1);
  if(rand()<.59)patch(road,way?0x98b1d2:frost,x+rand()*.53-.265,.013,z+rand()*.73-.365,.12+.23*rand(),.044+.065*rand())
 }
 // One rushing stream and one frozen skating pond.
 box(base,0x59a6d7,22,-.45,23,48,.37,3.4);
 for(let i=0;i<11;i++)for(let j=0;j<10;j++){
  const v=i*.284;
  patch(road,pick([0x59a9e2,0x88dcec,0x6cb7de,0x97e2f9]),-1+5*j+2.5,-.255,21.61+v,5,.289);
  patch(road,pick([0x307ac2,0x307ec7,0x2b64bb,0x3e8bd2]),-1+5*j+2.5,-.825,12.6+i*.37,5,.384)
 }
 for(let i=0;i<208;i++){
  const x=rand()*44,z=12.94+rand()*3.2;
  patch(ripple,rand()<.12?white:sky,x,-.813,z,.137+rand()*.73,.02+.04*rand());
  if(i%2)patch(road,rand()<.3?0x9ef6fd:white,x,-.248,21.88+rand()*2.27,.117+rand()*.47,.028)
 }
 for(const x of [16.61,27.89])for(let j=0;j<91;j++){
  const a=tau*j/91;patch(road,frost,x+1.73*sin(2*a),-.24,23+.666*sin(a),.179,.052)
 }
 for(let j=0;j<15;j++){
  const z=25.11+j*.39,x=21.65+(j%2?.177:-.178)+.18*sin(j*.48);
  patch(road,0x55749f,x,.022,z,.123,.21)
 }
 base.add(surface(road));
 const moving=surface(ripple,true);dynamic.add(moving);
 changes.push(t=>{moving.position.x=.57*sin(t*.864);moving.position.y=.022+.008*sin(t*1.67)});
 function bridge(x,a,b){
  const span=b-a,z=(a+b)*.5;
  box(base,brown,x,-.176,z,3.03,.354,span);
  for(let i=0;i<span*2;i++){
   const u=a+.25+i*.5;
   box(base,i%3?oak:honey,x,-.036,u,3,.137,.472);
   box(base,copper,x,.036,u-.192,2.84,.009,.029);
   for(const s of both)box(base,brown,x+s*1.19,.036,u,.085,.009,.085)
  }
  for(const s of both){
   const u=x+1.521*s;
   box(base,dark,u,.381,z,.114,.107,span);box(base,oak,u,.671,z,.131,.134,span);
   box(base,frost,u,.758,z,.147,.055,span);
   for(let i=0;i<=2;i++){
    const v=a+i*span*.5;
    box(base,brown,u,.348,v,.205,1.016,.206);
    box(base,gold,u,.695,v,.231,.095,.231);
    box(base,white,u,.891,v,.284,.112,.289)
   }
  }
 }
 for(const x of [8,17,27,36])bridge(x,12.5,16.5);
 for(const x of [11,22,33])bridge(x,21.5,24.5);
 // The three landing decks are open at their boarding ends.
 function deck(x,z,w,d){
  box(base,brown,x,-.326,z,w,.66,d);
  for(let j=0;j<w*2;j++){
   const u=x-w*.5+.25+j*.5;
   box(base,j%3?oak:honey,u,-.062,z,.467,.186,d)
  }
 }
 deck(22,33,9,3.95);deck(39.91,26.56,3.34,3.955);
 function post(g,x,z,h=1){
  box(g,brown,x,h*.4,z,.198,h*1.16,.195);
  box(g,oak,x,h*.7,z,.22,.108,.22);box(g,frost,x,h,z,.277,.108,.27)
 }
 for(const s of both){
  const x=22+s*4.51;
  for(let i=0;i<4;i++)post(base,x,31.27+i);
  box(base,oak,x,.732,32.69,.143,.161,3.37);
  box(base,frost,x,.843,32.69,.155,.064,3.41)
 }
 for(const [a,b,z] of [[10.43,16.6,10.46],[27.38,33.65,10.46],[3.64,6.82,21.58],[37.69,41.56,21.58],[6.91,13.24,30.62],[30.61,37.91,30.62]]){
  box(base,oak,(a+b)/2,.531,z,b-a,.15,.152);box(base,frost,(a+b)/2,.632,z,b-a,.06,.179);
  for(let i=a;i<=b;i+=1.24)post(base,i,z,.832)
 }
 // Snowburdened firs. The near trees stay as individual cutaways.
 function tree(x,z,s,far=false){
  if(far){
   // Keep the tree line beyond every orbit of the player camera.
   cyl(base,pine,x,1.41*s,z,1.062*s,3.125*s,0,5);
   cyl(base,shadow,x,1.835*s,z,.944*s,2.614*s,0,5);
   cyl(base,fir,x,2.453*s,z,.89*s,1.942*s,0,5);
   cyl(base,frost,x,2.861*s,z,.719*s,1.488*s,0,5);
   return
  }
  const g=group();
  cyl(g,brown,0,.43*s,0,.154*s,1.26*s,.82,5);
  for(let i=0;i<3;i++){
   const r=(1.09-i*.223)*s,y=(1.36+i*.869)*s,h=(1.93-i*.121)*s;
   cyl(g,[pine,fir,green][i],0,y,0,r,h,0,7);
   cyl(g,i===0?powder:i===1?frost:white,0,y+h*.153,0,r*.904,h*.8,0,7)
  }
  landmark(g,x,z,s*2.29,s*2.29,s*4.19)
 }
 for(const z of [9.5,11.8,17,19.5,21.53,25.49,27.48,29.56,31]){
  for(const s of both){
   const bound=z<13?3:z<22?1.9:5.04;
   for(let i=0;i<bound;i+=1.57)tree(22+s*(23.27-i),z+rand()*.61,.76+rand()*.66)
  }
 }
 for(const [a,z,s] of [[[5,11,14,31,34,39],9.12,1.16],[[6,19,25,38],17.06,.74],[[8,19,25,36],24.38,.71],[[6,38],30.94,.84]]){
  for(const x of a)tree(x,z,s)
 }
 for(const side of both){
  box(base,slate,22+41*side,-1.92,20,37,3.36,66);
  box(base,powder,22+41*side,-.271,20,37,.431,66);
  for(let i=0;i<42;i++)tree(22+side*(30.6+rand()*8),rand()*52-6,.88+rand()*1.08,true)
 }
 box(base,shadow,22,-1.85,-8.78,63,3.43,32.5);box(base,frost,22,-.233,-8.78,63,.31,32.5);
 for(const s of both){
  box(base,shadow,22+s*17.66,-1.94,40,25,3.37,17);
  box(base,powder,22+s*17.66,-.271,40,25,.41,17)
 }
 for(let i=0;i<106;i++){
  const north=i<75;
  const x=north?-7+rand()*60:22+pick(both)*(5.5+rand()*23);
  tree(x,north?-1.78-rand()*14:46.41+rand()*7,.79+rand()*1.09,true)
 }
 // Two-sided chalet roofs with timber end trusses and projecting eaves.
 function roof(g,x,y,z,w,h,d,colour){
  const ang=Math.atan2(h,w),len=hypot(w,h);
  for(const s of both){
   const u=x+s*w*.5,v=y+h*.5;
   box(g,colour,u,v,z,len+.068,.227,d).rotation.z=-ang*s;
   box(g,s<0?frost:white,u,v+.145,z,len+.102,.184,d+.16).rotation.z=-ang*s;
   for(const p of both){
    const a=z+d*p*.5;
    beam(g,brown,x,y+h-.09,a,x+s*w,y-.09,a,.135,.183);
    beam(g,frost,x,y+h+.164,a,x+s*w,y+.164,a,.08,.23)
   }
   for(let k=0;k<3;k++){
    const a=.2+rand()*.72;
    cyl(g,powder,x+w*a*s,y+h*(1-a)-.159,z+d*.5+.09,.062,.29+rand()*.36,.05,5).rotation.x=PI
   }
  }
  box(g,white,x,y+h+.169,z,.336,.234,d+.25)
 }
 function windowpane(g,x,y,z,w,h){
  box(g,ink,x,y,z,w+.13,h+.13,.118);
  box(g,orange,x,y,z+.061,w,h,.033);
  box(g,yellow,x,y+.04,z+.082,w-.076,h*.8,.04);
  box(g,bright,x,y+h*.226,z+.108,w-.085,h*.32,.031);
  box(g,brown,x,y,z+.128,.061,h+.06,.086);
  box(g,brown,x,y+.09,z+.131,w+.05,.067,.086);
  box(g,frost,x,y-h*.5-.048,z+.093,w+.257,.126,.297)
 }
 function house(x,z,j){
  const g=group(),h=2.48,w=1.96,dep=1.31,d=j%2?1:-1;
  const wall=j%3===0?oak:dark,beamcol=j%3===0?fir:brown;
  box(g,wall,0,1.23,0,w*2,2.46,dep*2);
  // The back entrance faces the lower square on the station side.
  for(let i=0;i<7;i++){
   box(g,i%2?wall:beamcol,0,.13+i*.333,0,w*2+.11,.092,dep*2+.093);
   box(g,j%3?honey:fir,0,h+.11+i*.234,0,(w-.29*i)*2,.264,dep*2-.014)
  }
  for(const s of both){
   for(const k of both)box(g,beamcol,w*s,1.16,dep*k,.197,2.45,.185);
   const a=group(g);
   a.rotation.y=s===1?0:PI;
   box(a,ink,0,.932,dep+.053,.955,1.86,.134);
   box(a,oak,0,.896,dep+.119,.777,1.69,.1);
   box(a,brown,0,.757,dep+.175,.599,1.389,.06);
   box(a,gold,0,1.29,dep+.219,.429,.354,.062);
   rock(a,yellow,.264,.797,dep+.256,.083);
   box(a,shadow,0,.055,dep+.156,1.16,.139,.49);
   for(const m of both)windowpane(a,m*1.187,1.152,dep+.069,.819,.879);
   circle(a,ink,0,2.91,dep+.05,.408);
   circle(a,gold,0,2.909,dep+.113,.324);
   for(const u of [0,1])box(a,brown,0,2.909,dep+.143,.696,.06,.065).rotation.z=u*PI/2;
   box(a,brown,0,2.297,dep+.138,w*2+.45,.18,.393);
   for(let k=-4;k<=4;k++){
    const yy=2.12-(16-k*k)*.0179;
    box(a,ink,k*.421,yy,dep+.25,.11,.125,.099);
    rock(a,(k+7+j)%3?gold:mint,k*.421,yy-.093,dep+.269,.093,.107,.096)
   }
   const wing=group(g);
   wing.rotation.y=s*1.57;
   windowpane(wing,0,1.35,w+.062,1.08,.899)
  }
  box(g,brown,d*1.31,3.524,.344,.614,1.64,.548);box(g,copper,d*1.31,3.623,.344,.533,1.39,.57);
  box(g,frost,d*1.31,4.376,.344,.742,.215,.694);box(g,ink,d*1.31,4.473,.344,.461,.084,.381);
  roof(g,0,h,0,w+.345,1.858,3.61,j%3?dark:fir);
  for(const k of both)box(g,powder,k*1.9,.106,0,.581,.283,2.83);
  const obj=landmark(g,x,z,4.87,3.85,4.78);
  // A light, low-poly plume moves downwind as it rises.
  for(let k=0;k<3;k++){
   const f=group();rock(f,k?powder:white,0,0,0,1,.84,.843);
   const p=motion(f);changes.push((t,s,cam)=>{
    p.visible=obj.visible&&abs(cam.position.x-x)<26&&abs(cam.position.z-z)<26;
    if(!p.visible)return;
    const v=(t*.332+k/3+x*.5694)%1;
    p.position.set(x+d*1.31+v*v*1.63,4.59+v*2.41,z+.34+.22*sin(x+t+4*v));
    p.scale.setScalar(.352*sin(PI*v)**.53)
   })
  }
 }
 for(const [x,z,n] of [[3,15.91,2],[12,15.91,3],[32,15.91,4],[41,15.91,5],[7,33.85,2],[11.45,34.35,1],[15.94,33.78,3],[29.21,33.88,1],[34,34.46,3],[39,33.9,2]])house(x,z,n);
 // The warm lanterns are deliberately close to the ground to light the path.
 function lantern(x,z){
  const g=group();
  box(g,brown,0,.91,0,.158,1.82,.16);box(g,dark,0,.295,0,.276,.582,.276);
  box(g,honey,0,1.5,0,.523,.106,.523);
  box(g,gold,0,1.803,0,.367,.576,.366);box(g,yellow,0,1.83,0,.311,.428,.398);
  box(g,bright,0,1.81,0,.388,.346,.288);
  for(const s of both)for(const k of both)box(g,ink,s*.188,1.806,k*.188,.052,.573,.052);
  box(g,brown,0,2.148,0,.564,.122,.564);
  cyl(g,frost,0,2.28,0,.433,.244,.224,4).rotation.y=PI/4;
  landmark(g,x,z,.659,.66,2.42)
 }
 for(const [xs,z] of [[[5,11,19,25,33,39],11],[[6,10,15,29,34,38],17],[[9,13,20,24,31,35],21],[[8,14,20,24,30,36],25],[[7,15,18,26,29,37],29],[[18,26],31]]){
  for(const x of xs)lantern(x,z)
 }
 // At the tram landing, colour code the healing and supply stalls.
 for(const s of both){
  const g=group();
  box(g,brown,0,.809,0,.112,1.619,.112);
  box(g,ink,0,1.619,0,1.02,.852,.211);
  box(g,s<0?0x148883:0xa3532f,0,1.619,0,.926,.757,.235);
  box(g,white,0,2.072,0,1.076,.107,.298);
  if(s<0){
   box(g,white,0,1.619,0,.211,.587,.26);box(g,white,0,1.619,0,.587,.211,.26)
  }else{
   box(g,gold,0,1.587,0,.531,.36,.26);
   box(g,yellow,0,1.758,0,.597,.114,.27);
   box(g,bright,0,1.83,0,.241,.118,.252);
   box(g,ink,0,1.637,0,.08,.145,.271)
  }
  landmark(g,22+4.53*s,30.05,1.13,.35,2.18)
 }
 for(const [x,z] of [[6,21],[39,20],[17,29],[28,29]]){
  const g=group(),s=x<22?1:-1;
  g.rotation.y=s*.644;
  rock(g,frost,0,.574,0,.656,.67,.673);rock(g,white,0,1.409,0,.548,.55,.574);
  cyl(g,red,0,1.039,0,.471,.197);box(g,red,.246,.847,.484,.211,.59,.13).rotation.z=.33;
  cyl(g,ink,0,1.82,0,.64,.081);cyl(g,navy,0,2.072,0,.412,.46);cyl(g,orange,0,1.96,0,.423,.099);
  cyl(g,white,0,2.31,0,.431,.087);
  cyl(g,orange,0,1.357,.694,.09,.5,0,8).rotation.x=PI/2;
  for(const k of both){
   rock(g,ink,k*.173,1.539,.439,.076);rock(g,brown,0,.593+k*.127,.615,.066);
   beam(g,brown,.4*k,.737,0,.925*k,1.177,0,.073);
   beam(g,brown,.745*k,1.013,0,.72*k,1.279,0,.064)
  }
  landmark(g,x,z,1.88,1.82,2.45)
 }
 // Three playable chimes, one in the clock chapel. Each bell swings on
 // its own yoke. The matching socket wakes over the entrance to the caves.
 function chime(x,z,i){
  const clock=i===1,g=group(),h=2.89,d=clock?.977:.651;
  for(const s of both){
   for(const a of both){
    const u=s*1.194,v=a*d;
    box(g,brown,u,1.49,v,.328,2.981,.327);box(g,honey,u,1.539,v,.27,2.882,.359);
    for(const y of [.36,2.554])box(g,gold,u,y,v,.366,.168,.41);
    beam(g,dark,s*1.198,2.067,v,s*.45,2.885,v,.156,.25)
   }
   box(g,brown,s*1.193,h,0,.353,.292,2*d+.51);
   box(g,oak,0,h,s*d,2.975,.354,.412);box(g,gold,0,h,s*(d+.192),2.961,.07,.061);
   if(clock){
    const wing=group(g,s*1.943,0,0);
    box(wing,brown,0,1.062,0,1.237,2.125,d*2);
    for(const k of both){
     const a=group(wing);a.rotation.y=k===1?0:PI;
     windowpane(a,0,1.169,d,.638,1.207)
    }
    roof(wing,0,2.19,0,.799,1.311,2.316,fir)
   }
  }
  box(g,navy,0,.12,0,3.147,.26,(d+.273)*2);
  box(g,steel,0,.26,0,2.907,.128,(d+.211)*2);
  if(clock){
   box(g,brown,0,4.313,0,2.616,2.641,2.357);
   box(g,fir,0,4.413,0,2.424,2.382,2.431);
   for(const s of both){
    const a=group(g);a.rotation.y=s===1?0:PI;
    for(const [c,r,v] of [[ink,1.213,1.241],[gold,1.092,1.31],[brown,.969,1.353],[yellow,.87,1.408],[bright,.769,1.45]])circle(a,c,0,4.332,v,r,.099,20);
    for(let k=0;k<12;k++){
     const u=k*PI/6;
     box(a,brown,.739*sin(u),4.332+.739*cos(u),1.52,.081,k%3?.119:.187,.055).rotation.z=-u
    }
    beam(a,brown,0,4.332,1.551,-.36,4.699,1.551,.082);
    beam(a,ink,0,4.332,1.563,.332,4.919,1.563,.066);
    circle(a,orange,0,4.332,1.614,.097,.054,8);
    box(a,white,0,3.114,1.313,3.08,.159,.377)
   }
   for(const s of both)box(g,oak,s*1.242,4.358,0,.128,2.465,2.498);
   roof(g,0,5.608,0,1.697,1.28,3.527,fir);
   cyl(g,ink,0,7.345,0,.073,.627);sparkle(g,0,7.698,0,.341,gold)
  }else{
   for(let k=0;k<5;k++)box(g,k%2?green:fir,0,h+.205+k*.278,0,3.08-k*.553,.297,1.596);
   roof(g,0,h+.05,0,1.817,1.593,2.34,teal);
   cyl(g,brown,0,4.925,0,.08,.761);rock(g,gold,0,5.239,0,.211)
  }
  const obj=landmark(g,x,z,clock?5.51:3.972,clock?3.44:2.612,clock?8.14:5.527);
  const bell=group();
  cyl(bell,brown,0,-.227,0,.116,.553);
  rock(bell,gold,0,-.714,0,.577,.478,.58);
  cyl(bell,yellow,0,-.94,0,.608,.616,.763,12);
  cyl(bell,gold,0,-1.326,0,.789,.357,.752,12);
  cyl(bell,honey,0,-1.49,0,.833,.131,1,12);
  cyl(bell,bright,0,-1.556,0,.832,.047,1,12);
  cyl(bell,brown,0,-1.593,0,.676,.029,1,12);
  rock(bell,orange,0,-1.693,0,.179);
  const a=motion(bell,x,h-.069,z);
  const sign=group();
  for(const s of both) {
   cyl(sign,mint,0,-1.293+s*.034,0,.771,.072,.956,12);
   sparkle(sign,0,-.899,.565*s,.245,mint)
  }
  const on=motion(sign,x,h-.069,z);
  const frostG=group();
  for(let j=-2;j<=2;j++){
   const u=j*.309,len=.43+.277*rand();
   cyl(frostG,powder,u,-1.48-len*.23,.664-.138*j*j,.129,len,.056,5).rotation.x=PI;
   rock(frostG,frost,u,-1.417,.654-.139*j*j,.271,.217,.173)
  }
  const crust=motion(frostG,x,h-.069,z);
  const iceRing=group();
  for(let j=0;j<12;j++){
   const u=j*PI/6;
   sparkle(iceRing,1.2*cos(u),1.2*sin(u),.88,.126,j%2?yellow:mint)
  }
  const wave=motion(iceRing,x,1.609,z);
  const name=['westBell','midBell','eastBell'][i];
  changes.push((t,s,cam,film)=>{
   const active=s.bells.includes(name),ring=active&&film?.kind==='chime'&&film.which===i;
   const elapsed=ring?film.age:9,u=ring&&t>0&&elapsed<2.53?sin(elapsed*10)*Math.exp(-elapsed*1.31):0;
   a.visible=obj.visible;on.visible=active&&obj.visible;crust.visible=!active&&obj.visible;
   wave.visible=obj.visible&&!!u&&elapsed<1.82;
   a.rotation.z=on.rotation.z=.684*u;
   if(wave.visible){wave.rotation.z=elapsed;wave.scale.setScalar(.22+elapsed*.978)}
  })
 }
 chime(8,9.899,0);chime(22,17.153,1);chime(36,9.899,2);
 for(let j=0;j<24;j++){
  const a=j*PI/12;
  box(base,j%2?teal:gold,22+3.107*cos(a),.035,19+1.45*sin(a),.208,.06,.208).rotation.y=-a
 }
 function crystal(g,x,y,z,r,h,a=0){
  const pile=group(g,x,y,z);pile.rotation.z=a;
  cyl(pile,teal,0,.303*h,0,r,h*.737,.989,6);
  cyl(pile,sky,0,.817*h,0,r,h*.331,.018,6);
  box(pile,powder,-.285*r,.326*h,.845*r,r*.143,.619*h,r*.094)
 }
 {
  // Compose a steel arch inside a wall of split crystals.
  const g=group();
  for(const s of both){
   for(const [u,v,w,h] of [[1.699,-.704,.971,6.086],[2.467,-.52,1.049,5.029],[3.012,.114,.875,3.981],[3.499,.525,.689,2.329]]){
    crystal(g,s*u,0,v,w,h,-s*u*.0845)
   }
   for(let i=0;i<4;i++)crystal(g,(2.435+rand())*s,0,.928,.193+.184*rand(),.795+1.035*rand(),-.087*(i+1)*s)
  }
  box(g,ink,0,.908,-.384,4.197,1.895,.653);
  circle(g,ink,0,1.79,-.369,2.057,.691,24);
  for(let i=0;i<15;i++){
   const a=PI*(i+.5)/15;
   for(const [r,c,d] of [[2.103,slate,.581],[1.78,shadow,.088],[1.633,sky,.093]]){
    box(g,c,r*cos(a),1.796+r*sin(a),.168,.451,d,.835).rotation.z=a-PI/2
   }
   const x=2.394*cos(a),y=1.873+2.334*sin(a);
   rock(g,white,x,y,.094,.393,.187,.687);
   if(i%2)cyl(g,frost,x,y-.256,.675,.12,.382+rand()*.554,.022,5).rotation.x=PI
  }
  for(const s of both){
   box(g,slate,s*2.1,.908,.169,.58,1.811,.817);
   box(g,sky,s*1.632,.913,.17,.095,1.843,.85)
  }
  for(let i=0;i<3;i++)box(g,i%2?shadow:steel,0,i*.121,.945-.243*i,3.267,.166,.477);
  const obj=landmark(g,22,8.283,8.56,3.56,6.18);
  const ice=group();
  for(let k=-2;k<=2;k++)crystal(ice,k*.594,.269,.087,.384,2.079+.501*rand(),k*-.048);
  const seal=motion(ice,22,0,8.887);
  const lights=group();
  for(let j=0;j<17;j++)sparkle(lights,(rand()-.5)*2.664,.368+rand()*2.19,rand()*.39,.05+rand()*.084,j%2?mint:white);
  const haze=motion(lights,22,0,8.869);
  changes.push((t,s,cam,film)=>{
   const unlocked=s.bells.length===3,a=film?.kind==='chime'&&t>0?min(1,max(0,(film.age-.59)*1.16)):1;
   seal.visible=obj.visible&&(!unlocked||a<1);
   seal.scale.y=unlocked?1-a:1;haze.visible=obj.visible&&unlocked;
   haze.position.y=.157+.165*sin(t*1.83);haze.position.x=22+.117*sin(1.21*t)
  });
  const panel=group();
  box(panel,ink,0,0,0,2.076,.89,.165);box(panel,slate,0,0,.085,1.899,.752,.101);
  for(let i=-1;i<=1;i++)circle(panel,ink,i*.598,0,.159,.244,.065);
  const m=motion(panel,22,1.862,9.493);changes.push((t,s)=>{m.visible=obj.visible&&s.bells.length<3});
  for(const [i,name] of ['westBell','midBell','eastBell'].entries()){
   const light=group();sparkle(light,0,0,0,.214,mint);
   const m=motion(light,22+(i-1)*.598,1.862,9.73);
   changes.push((t,s)=>{m.visible=obj.visible&&s.bells.length<3&&s.bells.includes(name)})
  }
 }
 // The two suspended cabins both use the route's original model.
 function gondola(x,z,east){
  const g=group(),h=4.22;
  for(const d of both){
   const x=d*2.247;
   box(g,navy,x,2.134,0,.317,4.314,.357);
   box(g,steel,x,.332,0,.515,.664,.487);
   box(g,gold,x,2.388,0,.369,.251,.39);
   beam(g,slate,x,3.103,0,d*1.014,h,0,.191)
  }
  box(g,ink,0,h-.069,0,5.172,.332,.588);
  box(g,frost,0,h+.165,0,5.243,.18,.63);
  for(let i=-3;i<=3;i++)box(g,gold,i*.684,h-.074,.298,.283,.237,.07).rotation.z=.312;
  const beam1=landmark(g,x,z,5.263,1.073,4.598);
  const h0=t=>h-.415*sin(t*.254)+t*.088;
  const wire=group();
  for(let i=0;i<28;i++){
   const a=i,b=i+1;
   beam(wire,ink,a-14,h0(a),0,b-14,h0(b),0,.082)
  }
  const line=landmark(wire,x+14,z,28.11,.175,7.45);
  const car=window.makeSpineCar(batch);
  const train=landmark(car,x,z,4.403,2.41,h+.356);
  train.geometry.translate(-x,0,-z);
  changes.push(t=>{
   const a=east?.411+.32*sin(t*.414):.23+.212*sin(t*.471);
   train.position.set(x+a,h0(a),z);train.rotation.x=.037*sin(1.202*t+x);
   train.visible=beam1.visible&&train.visible;
   line.visible=line.visible&&beam1.visible
  })
 }
 gondola(22,35.903,false);gondola(40.028,24.124,true);
 // The small airship marks the landing only once the capsule is decoded.
 {
  const g=group();
  for(let i=0;i<19;i++){
   const a=i*tau/19;
   box(g,i%3?yellow:mint,1.223*sin(a),.074,1.223*cos(a),.267,.072,.253).rotation.y=a
  }
  for(const s of both)beam(g,mint,0,.086,-.572,.717*s,.086,.446,.182,.056);
  const pad=motion(g,30,0,19);
  const ship=group();
  const balloon=group(ship,0,4.037,0);
  for(const [k,r,c] of [[0,1.087,frost],[.527,.982,honey],[1.168,.816,fir],[1.67,.481,gold]]){
   for(const s of k===0?[1]:both)cyl(balloon,c,k*s,0,0,r,k===0?.998:k<1?.653:.55,k<=.527?1:.771,10).rotation.z=-s*PI/2
  }
  for(const s of both){
   circle(balloon,gold,0,0,1.043*s,.501,.111);
   circle(balloon,pine,0,0,1.132*s,.406,.11);
   sparkle(balloon,0,0,1.232*s,.371,yellow);
   for(const v of both)beam(ship,brown,s*.63,2.06,v*.279,s*.914,3.418,v*.527,.052)
  }
  box(ship,oak,0,2.056,0,1.99,.625,.753);
  box(ship,gold,0,2.312,0,2.167,.166,.894);
  for(const s of both)for(let j=-2;j<=2;j++)box(ship,sky,j*.348,2.007,s*.379,.257,.229,.056);
  const craft=landmark(ship,30,17.839,4.24,2.555,5.59);
  changes.push((t,s)=>{
   pad.visible=!!s.decoded;
   craft.visible=craft.visible&&pad.visible;
   craft.position.y=.122+.156*sin(1.89*t)
  })
 }
 // Sunset lingers on the tops of the mountains. A warm band over the
 // horizon turns cold blue once the three chimes have sounded.
 for(let i=0;i<75;i++){
  const a=i*tau/75,r=(i%3?46:58)+7*rand(),x=22+r*sin(a),z=19+r*cos(a);
  const h=7+rand()*13,w=5+rand()*8;
  cyl(base,pick([slate,indigo,steel,navy]),x,-6+.43*h,z,w,h,.038,7);
  cyl(base,pick([mauve,shadow,powder,frost]),x,-6+.813*h,z,w*.374,h*.327,.003,7)
 }
 const skySheet=plate(),cols=[0x967fa9,0xf598a1,0xfead96,0xb874ab,0x5d559c,0x2e4c86,0x234478,0x88ffec,0x2ae6af,0x2a928f,0x252f69,0x9068cd,0x252154,0x101541];
 const n=192;
 function ribbon(i){
  const a=i*tau/n;
  const y=.094+.024*sin(a*8)+.013*sin(a*18)+.007*sin(a*53);
  return [-1,-.062,-.033,.008,.018,.033,y-.014,y,y+.009,y+.054,y+.087,y+.121,y+.187,1.82].map((h,j)=>{
   const u=a+.07*h,c=new T.Color(cols[j]);
   if(j>5&&j<12)c.multiplyScalar(1+.13*sin(a*64)+.18*cos(a*137));
   return [[72*sin(u),h*72,72*cos(u)],c.toArray()]
  })
 }
 let left=ribbon(0);
 for(let i=1;i<=n;i++){
  const right=ribbon(i);
  for(let j=1;j<cols.length;j++){
   for(const [v,c] of [left[j-1],left[j],right[j],left[j-1],right[j],right[j-1]]){skySheet.p.push(...v);skySheet.c.push(...c)}
  }
  left=right
 }
 for(let j=0;j<283;j++){
  const a=rand()*tau,y=5+rand()*26,r=.061+.119*rand(),x=71*sin(a),z=71*cos(a);
  for(const [p,q] of [[0,-1],[-1,0],[0,1],[0,-1],[0,1],[1,0]])vertex(skySheet,x+p*r*cos(a),y+q*r*1.41,z-p*r*sin(a),j%2?white:powder)
 }
 const dome=surface(skySheet,true,true);dynamic.add(dome);
 const moon=new T.Mesh(new T.SphereGeometry(2.98,18,12),new T.MeshBasicMaterial({color:bright,fog:false}));
 const veil=new T.Mesh(new T.SphereGeometry(3.127,18,12),new T.MeshBasicMaterial({color:0x28255f,fog:false}));
 dynamic.add(moon,veil);
 const flecks=plate(),seeds=[];
 for(let j=0;j<429;j++){
  seeds.push([rand()*25,rand()*13,rand()*25,.019+.049*rand(),1.26+rand()*.656]);
  for(let i=0;i<3;i++)vertex(flecks,0,0,0,j%4?white:powder)
 }
 const flurry=surface(flecks,true),v=flurry.geometry.attributes.position;
 dynamic.add(flurry);flurry.frustumCulled=false;flurry.geometry.boundingSphere=new T.Sphere(new T.Vector3(),24);
 const wrap=(a,b)=>((a%b)+b)%b;
 return function update(t,progress,cam,film){
  const s=progress.ice,awake=s.bells.length===3;
  for(const step of changes)step(t,s,cam,film);
  const {x,y,z}=cam.position;
  dome.position.copy(cam.position);dome.rotation.y=.016*t+.082*sin(t*.124);
  dome.rotation.z=.014*cos(t*.476);
  dome.material.color.setHex(awake?0xbffeff:0xffd8ed);
  moon.position.set(x+14,y+12.9,z-58);veil.position.set(x+15.74,y+13.58,z-55.56);
  flurry.position.copy(cam.position);const e=cam.matrixWorld.elements;
  for(let i=0;i<seeds.length;i++){
   const [a,b,c,r,w]=seeds[i],j=i*3;
   const u=wrap(a+t*.748+.274*sin(w*t+i)-x,25)-12.5,h=wrap(b-t*w,13)-y,d=wrap(c+t*.152-z,25)-12.5;
   if((awake&&i>172)||u*u+d*d+h*h<7){
    for(let k=0;k<3;k++)v.setXYZ(j+k,0,-19,0);
   }else{
    v.setXYZ(j,u-e[0]*r,h,d-e[2]*r);v.setXYZ(j+1,u+e[0]*r,h,d+e[2]*r);
    v.setXYZ(j+2,u+e[4]*r-.026,h+e[5]*r+.034,d+e[6]*r)
   }
  }
  v.needsUpdate=true
 }
};
;

// frost-basin.js
// Icefall Basin. The trail and the edge of the glacier follow the original
// survey fields used for walking, including the cut below the suspension span.
window.makeFrostBasin=function(base,helper){
 'use strict';
 const {world,batch,landmark,dynamic}=helper,T=window.THREE,{W,H,bank,trail:tread,stride,pines=[]}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.028;
 let seed=745903;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 const glints=sheet(),spray=sheet();
 function tile(x,z){
  const id=floor(x/6)+128*floor(z/6);
  if(!pieces.has(id))pieces.set(id,sheet());
  return pieces.get(id)
 }
 function tri(m,c,p,q,r){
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
 const snow=[
  [0x5176ba,0x9abfed,0xb4daef,0xc8ecfa,0xfbffff],
  [0x5f61a2,0xa0b8ec,0xa9c8f3,0xc6d7fa,0xfff8ff],
  [0x3c7ba6,0x76c8db,0x88d7e9,0xabeef5,0xebffff]
 ];
 const trail=[0x303565,0x53538d,0x6a71ac,0x828cc3,0xa3bceb];
 const stone=[0x131438,0x201e4b,0x2a285d,0x353972,0x49568b,0x596daf];
 const bark=0x593148,mint=0x7dfde3;
 const biome=x=>x<33?0:x<51?2:1;
 const sample=(field,x,z)=>x<0||z<0||x>=W||z>=H?-20:field[(z*8+6)*stride+x*8+4];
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
 function surface(m,col,a){
  for(let i=2;i<a.length;i++)tri(m,col,at(a[0]),at(a[i-1]),at(a[i]))
 }
 // The lip and lower layers share endpoints across adjacent triangles.
 // A layer of blue ice caps the rock. Icicles break up the lower edge.
 function strata(p){
  const [x,z]=p,f=sin(x*.68+z*.52),q=cos(z*.91-x*.57),d=.38*f+.17*q;
  const u=.11*sin(x*2.11+z*.81),v=.12*cos(x*.63-z*1.56);
  return [at(p),at(p,-.19+.075*q),
    [x+u,-1.15+d,z+v],
    [x+u*2,-3.62+d*.72,z+v*2],[x-u,-5.54+1.79*d,z-v],
    [x,-11.6,z]]
 }
 function shore(m,a,b,g){
  const u=strata(a),v=strata(b),n=1+floor(random()*3);
  const colors=[g[4],choice([0x66bade,0x55a3d9,0x6adaeb]),stone[n+2],stone[n],stone[n-1]];
  for(let i=0;i<colors.length;i++)quad(m,colors[i],u[i],v[i],v[i+1],u[i+1]);
  if(random()<.37){
   const k=u[2],l=v[2];
   tri(m,0x82effd,u[1],v[1],[(k[0]+l[0])*.5,-1.75-1.05*random(),(k[2]+l[2])*.5])
  }
 }
 function patch(m,p,a,b,c){
  if(a[2]<=0&&b[2]<=0&&c[2]<=0)return;
  const s=clip([a,b,c],2,true),x=a[0],z=a[1],g=snow[p];
  if(s.length<3)return;
  const sun=sin(x*.832+z*.42)+cos(z*.76-x*.32)+.66*random();
  const shade=sun<-.785?1:sun>1.36?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];
   if(!v[2]&&!u[2])shore(m,v,u,g)
  }
  surface(m,g[shade],clip(s,3,false));
  const path=clip(s,3,true);
  surface(m,trail[shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],q=.109/max(.005,hypot(dx,dz));
   const side=p=>[p[0]+dz*q,Y+.003,p[1]-dx*q];
   quad(m,trail[0],at(v,Y+.003),side(v),side(u),at(u,Y+.003))
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  const pier=x>=74&&x<=76&&z===55;
  return [x,z,max(sample(bank,x,z)+.5,pier?13:-142),sample(tread,x,z)+1.85]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const m=tile(x,z),p=biome(x),g=snow[p];
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  if((x+z)%2){patch(m,p,a,b,c);patch(m,p,c,d,a)}else{patch(m,p,b,c,d);patch(m,p,d,a,b)}
  if(c[2]<6||abs(x-41)<2&&abs(z-42)<5)continue;
  const u=x+.5*(random()-.5),v=z+.5*(random()-.5);
  if(c[3]>0){
   if(random()<.57){
    const h=Y+.006,w=.085+random()*.178;
    quad(m,random()<.76?trail[4]:trail[1],[u-w,h,v],[u-w+.047,h,v+.082],[u+w,h,v+.07],[u+w+.043,h,v])
   }
  }else if(random()<.43){
   const w=.09+random()*.295,h=.034+random()*.148;
   mound(m,choice([g[4],g[3],g[1]]),u,Y,v,w,h,w*.64,4,-w*.37);
   if(c[3]<-10&&random()<.26)mound(m,g[4],u+w*.4,Y,v-.19,w*.43,h*1.23,w*.27,4)
  }else if(random()<.44){
   const w=.19+random()*.36;
   tri(m,g[4],[u-w,.035,v+.076],[u+w,.035,v],[u+w*.42,.035,v-.056])
  }
 }
 // Tall objects are registered with the same visibility test as buildings.
 const reserve=[[14,21.7,5,4],[41,13,9,4.3],[69,17,5,6],[66,44.6,6,3],[41,56,5,4],
 [8,51,1.6,1.6],[21.5,41.5,1.5,1.5],[55,42,2.5,.95],[75.8,55,2.5,2.2]];
 for(const [x,z,s,frozen] of pines){
  if(reserve.some(([a,b,w,d])=>abs(a-x)<w&&abs(b-z)<d))continue;
  const b=sheet(),p=biome(x),g=snow[p],m=tile(x,z);
  const lane=both.some(a=>!world.blocked.has((x+a)+','+z)||!world.blocked.has(x+','+(z+a)));
  const spread=lane?min(.737/s,1):1;
  disk(m,g[0],x,.039,z,s*.638*spread,s*.48*spread,7);
  if(frozen){
   const t=x>45?[0x533581,0x9466ef,0xcb93ff,0xffd8ff]:[0x19548e,0x24a5dc,0x6aeffc,0xecffff];
   for(const i of [0,-1,1]){
    const h=s*(i===0?2.67:i===1?1.87:1.54),r=s*(i?.247:.34);
    const pt=(k,a)=>[i*s*(.38+.396*a)+r*cos(k*tau/5),a*h*.723,r*sin(k*tau/5)];
    for(let j=0;j<5;j++){
     quad(b,t[j%3],pt(j,0),pt(j,1),pt(j+1,1),pt(j+1,0));
     tri(b,t[2+j%2],pt(j,1),[i*s*.938,h,0],pt(j+1,1))
    }
   }
   mound(b,g[4],0,.022,0,s*.81,s*.318,s*.577,6);
   const cluster=shape([b]);cluster.scale.set(spread,1,spread);
   landmark(cluster,x,z,s*2.095*spread,s*spread,2.7*s)
  }else{
   const needles=p===1?[0x273155,0x35506e,0x447996]:[0x102645,0x134664,0x11797b];
   const h=s*(3.08+.683*random());
   rod(b,bark,0,0,0,.158*s,h*.66,.094*s);
   for(let i=0;i<3;i++){
    const r=s*(1.02-i*.178),y=h*(.149+i*.211);
    mound(b,needles[0],0,y,0,r,-.072*h,r,6);
    mound(b,needles[1+i%2],0,y,0,r,.447*h,r,6);
    const tip=[.053*s,y+.461*h,.064*s];
    const rim=k=>{
     const a=tau*k/6,q=(k+i)%2?.118:.19,l=r*(1.095-2.13*q);
     return [l*sin(a),y+h*q,l*cos(a)]
    };
    for(let k=0;k<6;k++)tri(b,i===2?g[4]:g[3],rim(k),rim(k+1),tip)
   }
   const tree=shape([b]);tree.scale.set(spread,1,spread);
   landmark(tree,x,z,s*2.09*spread,s*2.09*spread,h*1.07)
  }
 }
 const ink=0x192445,night=0x2a3960,iron=0x48618c,steel=0x809ecd,frost=0xbfe6ff,white=0xf6ffff,
 teal=0x145474,sea=0x1b96ad,aqua=0x65fff4,cyan=0xb9fff9,
 dark=0x532941,brick=0x91403e,oak=0xbd5c3a,wood=0xe48143,red=0xe6394a,orange=0xff7145,gold=0xffb938,sun=0xfff68a;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),point=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map();
 const up=new T.Vector3(0,1,0);
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
 }
 function piece(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),knob=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,point,c,...args);
 function tube(g,c,x,y,z,r,h,top=1,n=8){
  const key=top+'_'+n;
  if(!tubes.has(key))tubes.set(key,new T.CylinderGeometry(top,1,1,n));
  return piece(g,tubes.get(key),c,x,y,z,r,h,r)
 }
 function beam(g,c,x,y,z,u,v,w,d,e=d){
  const a=new T.Vector3(u-x,v-y,w-z),o=box(g,c,.5*(x+u),.5*(y+v),.5*(w+z),d,a.length(),e);
  o.quaternion.setFromUnitVectors(up,a.normalize());return o
 }
 function disc(g,c,x,y,z,r,h=.055,n=12){tube(g,c,x,y,z,r,h,1,n).rotation.x=PI*.5}
 function lamp(g,x,y,z,col=sun,r=.17){
  tube(g,ink,x,y-r,z,1.2*r,.6*r);
  tube(g,col,x,y,z,r,1.62*r);
  tube(g,teal,x,y+r,z,1.35*r,.64*r,.45)
 }

 const updates=[],shots=new Map(),streams=[];
 function moving(g,x,y,z){
  const obj=batch(g);obj.position.set(x,y,z);dynamic.add(obj);return obj
 }
 function panel(g,c,x,y,z,w,h,d){box(g,c,x,y,z,w,h,d);box(g,white,x,y+h*.5+.03,z,w+.08,.086,d+.08)}
 function post(g,x,z,h=1.28){
  tube(g,night,x,h*.48,z,.114,h,.81);
  tube(g,steel,x,.16,z,.184,.29,.89);
  tube(g,gold,x,h-.22,z,.14,.118);
  lamp(g,x,h+.13,z)
 }
 function steam(x,z,y,s,owner){
  const plume=group();
  for(let j=0;j<4;j++)knob(plume,j%2?frost:white,s*(random()-.5),s*random()*.52,s*(random()-.5),s*.62,s*.43,s*.56);
  const puff=batch(plume);
  for(let i=0;i<3;i++){
   const m=puff.clone();dynamic.add(m);
   updates.push((t,p,cam)=>{
    m.visible=owner.visible&&abs(cam.position.x-x)<28&&abs(cam.position.z-z)<28;
    if(!m.visible)return;
    const f=(.368*t+i/3+x*.327)%1;
    m.position.set(x+1.08*f*f+.13*sin(t*2.2+i),y+2.39*f,z+.33*sin(5*f+i));m.scale.setScalar(.96*sin(f*PI))
   })
  }
 }
 function stream(x,z,top,low,breadth,size,owner){
  for(let i=0;i<size;i++){
   const idx=spray.v.length/3;
   tri(spray,i%3?white:cyan,[0,0,0],[0,0,0],[0,0,0]);
   streams.push({idx,x:x+breadth*(random()-.5),z:z+.09*random(),top,low,phase:random(),owner})
  }
 }
 // Outflow bridge. Lanterns at each end, snow on the timber rails and
 // two shallow catenaries, each with five vertical steel suspenders.
 for(let j=0;j<24;j++){
  const z=37.4+.4*j;
  box(base,j%3?oak:brick,41,-.081,z,3.61,.245,.403);
  box(base,wood,41,.046,z-.163,3.51,.015,.043);
  for(const s of both){
   box(base,white,41+1.626*s,.067,z,.285,.057,.391);
   box(base,iron,41+1.367*s,.063,z,.094,.029,.093)
  }
 }
 for(const s of both){
  const x=41+1.803*s;
  box(base,dark,x,-.228,42,.253,.54,9.49);
  panel(base,brick,x,.674,42,.135,.125,9.24);
  const arch=group(),height=u=>1.06+.058*u*u;
  for(let i=-6;i<=6;i++){
   const u=.77*i;
   if(i<6)beam(arch,teal,0,height(u),u,0,height(u+.77),u+.77,.09);
   if(i%2===0)beam(arch,iron,0,0,u,0,height(u),u,.075);
   if(abs(i)===6)post(arch,0,u,2.55)
  }
  landmark(arch,x,42,.52,9.81,3.07)
 }
 for(const [x,z] of [[18,27],[9,31],[23,25],[26,33],[23,46],[28,52],[35,37],[39,32],[44,22],[45,37],[49,48],[60,24],[72,25],[59,38],[62,48],[68,51],[50,56],[33,50],[52,20]]){
  if(sample(bank,x,z)>7){
   const g=group();post(g,0,0);landmark(g,x,z,.56,.56,1.71)
  }
 }
 for(const [x,z] of [[41,50],[41,35],[41,19],[25,29],[57,26],[69,23],[29,48],[59,47]]){
  const m=tile(x,z);
  disk(m,gold,x,.053,z,.73,.73,12);disk(m,night,x,.061,z,.643,.643,12);
  for(let i=0;i<4;i++){
   const a=tau*i/4,dx=sin(a),dz=cos(a);
   tri(m,i===2?orange:sun,[x-.156*dz,.068,z+.156*dx],[x+.156*dz,.068,z-.156*dx],[x+.569*dx,.068,z+.569*dz])
  }
  disk(m,red,x,.077,z,.14,.14,6)
 }
 // The listening lodge, with a gimballed dish and a five-channel meter.
 {
  const g=group();
  box(g,brick,0,1.43,.47,7.84,2.86,4.08);
  for(let i=0;i<7;i++){
   box(g,i%2?oak:0xc56945,0,.287+i*.382,.47,7.94,.345,4.18)
  }
  for(const s of both){
   for(const d of both)box(g,dark,s*3.82,1.44,d*2.03+.48,.33,2.85,.349);
   for(let k=-1;k<=1;k++){
    const x=s*2.475+1.2*k,z=2.584;
    if(!k){
     box(g,night,x,1.39,z,1.63,1.51,.144);
     for(const d of both)for(const e of both)box(g,e>0?gold:sun,x+d*.364,1.39+e*.313,z+.117,.647,.535,.092);
     panel(g,dark,x,.623,z+.16,1.83,.117,.31);
     box(g,iron,x,2.189,z+.08,1.95,.136,.35)
    }else box(g,dark,x,1.43,z,.16,2.84,.16)
   }
   box(g,night,s*4.015,1.468,.47,.123,1.51,2.158);
   for(const d of both)for(const e of both)
    box(g,e>0?gold:sun,s*4.1,1.468+e*.31,.49+d*.496,.107,.518,.898);
   panel(g,dark,s*4.083,.678,.47,.25,.105,2.367);
   lamp(g,s*1.135,2.02,2.847,gold,.209)
  }
  box(g,ink,0,1.091,2.637,1.741,2.3,.23);
  box(g,teal,0,1.075,2.758,1.411,2.141,.071);
  box(g,sea,0,1.553,2.809,1.147,.893,.054);
  box(g,aqua,-.063,1.675,2.843,.973,.504,.028);
  knob(g,gold,.51,.88,2.841,.095);
  box(g,night,0,.086,2.895,2.273,.17,.623);
  for(let i=0;i<5;i++){
   const y=2.814+i*.274;
   box(g,i%2?orange:red,0,y,.47,8.773-.5*i,.343,5.229-.516*i);
   if(i===4||!i)box(g,i?white:frost,0,y+.186,.47,8.84-.5*i,.108,5.29-.516*i)
  }
  box(g,night,0,2.951,3.178,2.132,1.276,.23);
  box(g,teal,0,2.951,3.301,1.979,1.082,.115);
  tube(g,steel,0,4.182,.31,1.213,.22,.85,10);
  tube(g,night,0,4.919,.31,.29,1.57,.9);
  for(const s of both)beam(g,iron,s*.879,4.196,.31,0,5.41,.31,.169);
  const owner=landmark(g,14,21.7,8.91,6.884,9.66);
  shots.set('pair',owner);
  const dish=group(),cap=sheet(),n=24;
  const ring=(i,r,y)=>[2.41*r*cos(i*tau/n),y,2.41*r*sin(i*tau/n)];
  for(let i=0;i<n;i++){
   const a=i+1;
   for(const [r,y,v,w,c] of [[.003,0,.53,.221,steel],[.53,.221,.93,1.025,i%2?frost:0x9dbfe1],[.93,1.025,1,1.06,white],[1,1.06,1,.883,iron],[1,.883,.53,.106,i%2?steel:0x6e8ac1],[.53,.106,.002,-.115,teal]])
    quad(cap,c,ring(i,r,y),ring(a,r,y),ring(a,v,w),ring(i,v,w));
   if(i%6===0)beam(dish,iron,...ring(i,.91,1.01),0,2.36,0,.059)
  }
  dish.add(shape([cap]));
  tube(dish,teal,0,1.16,0,.105,2.47);
  tube(dish,iron,0,2.19,0,.313,.257,.76);
  lamp(dish,0,2.49,0,orange,.233);
  const head=moving(dish,14,5.76,22.01);
  const bars=[];
  for(let i=-2;i<=2;i++){
   const a=group();box(a,i===0?sun:gold,0,0,0,.206,1,.051);bars.push(moving(a,14+i*.342,2.951,25.098))
  }
  updates.push((t,p)=>{
   head.visible=owner.visible;
   head.rotation.set(.779,p.step>1?.51+.166*sin(.481*t):.895*sin(.713*t),0,'YXZ');
   bars.forEach((m,i)=>{m.visible=owner.visible;m.scale.y=.175+(.769-.126*abs(i-2))*(.6+.391*sin(t*6+i*1.62))})
  })
 }
 // Four cascades and the three knocks behind the frozen arch.
 {
  const g=group(),colors=[0x294786,0x375f9c,0x2d548d,0x4d81c9,0x3291b7];
  for(let i=-8;i<=8;i++){
   const h=9.5-.085*i*i+.55*cos(1.28*i)+.57*random(),z=-1.026-.025*i*i;
   const depth=4.29+.51*random();
   box(g,choice(colors),i,h*.5-1.05,z-.43,1.15,h+2.31,depth);
   const lip=z+depth*.5-.31;
   box(g,0x4db1db,i,h-.235,z-.36,1.167,1.266,depth+.11);
   box(g,frost,i,h+.091,z-.275,1.175,.78,depth+.178);
   box(g,white,i,h+.391,z-.25,1.182,.252,depth+.23);
   for(let j=0;j<3;j++){
    const s=.7+1.969*random();
    tube(g,j%2?0x86ddfa:0x55b7e5,i-.364+.357*j,h-s*.49,lip+.18,.034,s,6,5)
   }
  }
  for(const d of both){
   for(let j=0;j<3;j++){
    const a=d*(5.067+j*1.38),h=(j===1?2.11:3.28)*(.8+.2*random());
    tube(g,j===2?0x9e86fc:0x4793d7,a,h*.31,.56,.526,h*.741,.773,5).rotation.z=-d*.143;
    tube(g,j===2?0xdcc2ff:0x73dced,a+d*.24,h*.879,.56,.429,h*.478,.01,5).rotation.z=-d*.143
   }
  }
  // Rounded, recessed entrance under the cornice.
  for(const [z,r,c] of [[.911,2.669,night],[1.091,2.434,steel],[1.214,2.216,frost],[1.324,2.057,sea],[1.432,1.896,ink],[1.514,1.706,0x101437]]){
   box(g,c,0,.943,z,2*r,1.892,.169);
   disc(g,c,0,1.862,z,r,.185,22)
  }
  for(let i=-6;i<=6;i++){
   const a=i*.25,r=2.587;
   box(g,i%2?0x95d9f4:frost,sin(a)*r,1.91+cos(a)*r,1.096,.626,.282,.69).rotation.z=-a;
   if(abs(i)<5){
    const h=.621+.536*random();
    tube(g,cyan,sin(a)*r,1.91+cos(a)*r-h*.5,1.511,.023,h,9,5)
   }
  }
  for(const s of both){
   box(g,steel,s*2.54,.949,1.099,.39,2.012,.82);
   post(g,s*1.894,1.986,1.58)
  }
  for(let i=0;i<3;i++)box(g,i===2?teal:0x7ab7dd,0,.411-.164*i,1.709+i*.343,2.188+.373*i,.191,.465);
  for(let i=-1;i<=1;i++)disc(g,teal,.774*i,2.136,1.645,.281,.11,10);
  for(const s of both)for(let k=0;k<2;k++){
   const x=(k?6.395:3.569)*s,z=k?.12:1.359,H=k?5.45:8.42,w=k?1.47:2.021;
   for(let j=0;j<10;j++){
    const u=x+(j-4.5)*w/10,h=H+.136*sin(j*2.134)+.257*random();
    const tint=[0x8dfeff,0x25bdd4,0x58e4eb,0x158cc2,0x14aad0][j%5];
    box(g,tint,u,h*.5,z,w/9,h,.46);
    box(g,j%2?white:cyan,u,h-.142,z+.087,w/9,.35+.31*random(),.397);
    knob(g,j%2?white:cyan,u,.29,z+.204,.28,.197+.39*random(),.327)
   }
  }
  const owner=landmark(g,41,13.7,17.33,10.04,10.98);shots.set('voices',owner);
  const lights=[];
  for(let i=-1;i<=1;i++){
   const a=group();disc(a,mint,0,0,0,.196,.117,10);
   lights.push(moving(a,41+i*.774,2.136,15.476))
  }
  updates.push((t,p,cam,film)=>{
   const phase=film?.page==='voices'?film.age:t;
   lights.forEach((m,i)=>{m.visible=owner.visible;m.scale.setScalar(t===0?1:.655+.58*max(0,cos((phase-i*.347)*tau/2.71))**7)})
  });
  for(const s of both){
   stream(41+3.57*s,15.323,8.421,.079,2.11,38,owner);
   stream(41+6.39*s,14.109,5.45,.014,1.49,21,owner)
  }
 }
 // Stone clock beacon. When the warning is sent the lantern repeats two
 // quick red flashes, a pause, then one more. The paired tracks lead inland.
 {
  const g=group(),frames=group();
  for(let j=0;j<12;j++){
   const r=2.384-j*.059,y=.302+j*.572;
   tube(g,j%2?0x5b79af:0x486598,0,y,0,r,.575,1-.06/r,14).rotation.y=j%2?PI/14:0;
   tube(g,night,0,y+.271,0,r-.039,.045,1,14);
   if(j%4===3){
    tube(g,iron,0,y+.217,0,r+.13,.247,1,14);
    tube(g,frost,0,y+.342,0,r+.142,.066,1,14)
   }
  }
  for(const s of both){
   for(let j=0;j<5;j++)panel(g,j%2?steel:iron,s*(2.302-.102*j),.31+j*.492,0,1.31-.109*j,.468,2.41-.135*j);
   post(g,s*3.099,0,5.54);
   for(let j=0;j<7;j++){
    const x=s*(3.24+j*.174),y=4.031+.116*sin(j*.894);
    box(g,j%3?red:0xb7334e,x,y,.086*cos(j*.92),.192,1.962-.048*j,.087);
    box(g,gold,x,y+.43,.086*cos(j*.92),.196,.16,.099)
   }
   lamp(g,s*1.371,1.704,1.927,gold,.224)
  }
  for(const [r,c,z] of [[.869,night,2.238],[.688,oak,2.316]]){
   box(g,c,0,.658,z,r*2,1.32,.239);disc(g,c,0,1.27,z,r,.246,16)
  }
  box(g,dark,0,.912,2.48,.089,1.892,.056);
  for(const s of both)knob(g,gold,s*.29,1.03,2.47,.093);
  for(const [r,c,z] of [[1.618,ink,1.85],[1.476,oak,1.959],[1.349,gold,2.03],[1.216,night,2.114],[1.079,teal,2.182]])disc(g,c,0,4.381,z,r,.225,24);
  for(let j=0;j<12;j++){
   const a=tau*j/12;
   box(g,sun,.933*sin(a),4.381+.933*cos(a),2.309,.11,j%3?.169:.261,.046).rotation.z=-a
  }
  beam(g,white,0,4.381,2.355,.594,4.876,2.355,.093);
  beam(g,mint,0,4.381,2.368,-.472,4.749,2.368,.137);
  disc(g,gold,0,4.381,2.419,.156,.09);
  tube(g,dark,0,7.012,0,2.257,.385,1.128,12);
  tube(g,frost,0,7.248,0,2.549,.117,1,12);
  tube(g,brick,0,7.361,0,2.184,.199,1,12);
  for(let i=0;i<10;i++){
   const a=tau*i/10;
   box(g,dark,1.612*sin(a),8.579,1.612*cos(a),.158,2.346,.141).rotation.y=a;
   const b=a+PI/10;
   box(frames,red,1.562*sin(b),0,1.562*cos(b),.885,2.073,.068).rotation.y=b;
   box(frames,0xff8271,1.601*sin(b),0,1.601*cos(b),.642,1.665,.068).rotation.y=b
  }
  tube(g,sun,0,8.571,0,1.55,2.16,1,10);
  tube(g,red,0,8.56,0,1.716,.105,1,10);
  tube(g,night,0,9.593,0,2.06,.266,1.08,10);
  tube(g,white,0,9.779,0,2.306,.18,1,10);
  tube(g,red,0,10.514,0,2.226,1.341,.066,10);
  tube(g,ink,0,11.369,0,.107,.814);
  lamp(g,0,11.827,0,sun,.241);
  const owner=landmark(g,69,17,9.43,5.139,12.45);
  shots.set('send',owner);shots.set('sent',owner);shots.set('after',owner);
  const warning=moving(frames,69,8.574,17);warning.material=lit;
  const flares=[];
  for(let j=0;j<3;j++){
   const f=group();
   knob(f,0xff273f,0,0,0,.444);
   for(let i=0;i<8;i++){
    const a=i*tau/8;
    gem(f,orange,.61*sin(a),.61*cos(a),0,.127,.551,.098).rotation.z=-a
   }
   disc(f,sun,0,0,.39,.187,.052);
   const flash=moving(f,69,8.6,17);flash.material=lit;flares.push(flash)
  }
  const footsteps=group();
  for(const s of both)for(let i=0;i<17;i++){
   const x=.514*s+.263*sin(i*.66)+(i%2?.156:-.156);
   box(footsteps,night,x,.081,.404*i,.174,.017,.245).rotation.y=i%2?.159:-.159;
   box(footsteps,teal,x,.081,.404*i-.21,.157,.021,.087)
  }
  const pairs=moving(footsteps,69,0,20.34);pairs.rotation.y=-.703;
  updates.push((t,p,cam,film)=>{
   const age=film?.page==='sent'?film.age:t,step=age%4.1,lit=p.step>=4;
   warning.visible=owner.visible&&lit&&(t===0||step<.25||abs(step-.61)<.13||abs(step-1.82)<.13);
   pairs.visible=lit;
   flares.forEach((o,i)=>{
    const k=(step-[0,.51,1.69][i])/1.36;
    o.visible=lit&&owner.visible&&k>0&&k<1;
    if(o.visible){
     o.position.set(69+(i===1?1:-1)*(1.58+4.53*k),8.47+5.31*k-7*k*k,17+3.116*k);
     o.scale.setScalar((.54+.16*sin(k*41))*(1-k**4));o.quaternion.copy(cam.quaternion)
    }
   })
  })
 }
 // Steam bath with a cedar spillway, warm stone rim, and frothing inlet.
 {
  const g=group(),x=66,z=44.6;
  for(const [r,h,c] of [[4.71,.15,night],[4.46,.232,sea],[4.26,.291,aqua],[3.94,.305,0x4dcddd]]){
   tube(g,c,0,h*.5,0,r,h,1,28).scale.z=.462*r
  }
  for(let i=0;i<38;i++){
   const a=i*tau/38,u=4.491*cos(a),v=1.996*sin(a),b=.279+.236*random();
   knob(g,i%2?iron:steel,u,.234,v,.54,b,.438);
   knob(g,i%2?frost:white,u,.163+b*.796,v,.47,.18,.358)
  }
  for(const d of both)post(g,4.869*d,0,1.68);
  panel(g,brick,-2.801,1.167,-.996,.644,2.147,.597);
  panel(g,wood,-2.127,2.219,-.996,2.246,.434,.562);
  box(g,aqua,-1.152,1.177,-.996,.307,1.903,.369);
  for(let j=0;j<9;j++)knob(g,white,-1.152+.47*sin(j*2),.348,-.996+.35*cos(j*2),.236,.079+.12*random(),.171);
  const owner=landmark(g,x,z,10.233,4.987,2.684);shots.set('spring',owner);
  stream(64.848,43.841,2.172,.061,.368,10,owner);
  for(const u of [-2.71,-.704,1.523,2.963])steam(x+u,z+.39*sin(u),.366,.523,owner);
  const foam=group();
  for(let i=0;i<42;i++){
   const a=random()*tau,r=random();
   box(foam,i%4?mint:white,3.51*r*sin(a),.33,1.45*r*cos(a),.091+.5*random(),.012,.047)
  }
  const foamLayer=moving(foam,x,0,z);
  updates.push(t=>{foamLayer.visible=owner.visible;foamLayer.position.x=x+.17*sin(.91*t)})
 }
 // Downhill cable platform at the southern railhead. Both cabins share
 // the same drive cable, with one moving up as the other descends.
 {
  const deck=group();
  for(let j=0;j<17;j++){
   const x=(j-8)*.37;
   box(deck,j%2?oak:wood,x,0,0,.352,.132,2.914);
   for(const s of both)box(deck,ink,x,.074,s*1.196,.085,.021,.079)
  }
  for(let j=0;j<3;j++)for(const s of both)
   beam(deck,sun,s*.443,.095,j*.268,0,.095,j*.268+.219,.116);
  deck.position.set(41,0,55.51);base.add(deck);
  const car=window.makeSpineCar(batch);
  for(const d of both){
   const g=group(),x=41+3*d;
   panel(g,brick,0,2.327,0,.39,4.698,.42);lamp(g,0,4.97,0,gold,.227);
   for(let j=0;j<2;j++){
    const y=3.566+j*.677;
    for(const s of both){
     disc(g,ink,0,y,.247*s,.334,.151);
     disc(g,gold,0,y,.335*s,.204,.077);
     disc(g,night,0,y,.404*s,.107,.071)
    }
   }
   const support=landmark(g,x,55.743,1.032,.966,5.36);
   const cable=group(),v=i=>[d*i*.681,4.327-.487*i,i*1.465];
   for(let j=0;j<11;j++)beam(cable,ink,...v(j),...v(j+1),.088);
   const line=group(),offset=2.53*d;line.add(cable);cable.position.set(-offset,0,-5.78);
   const wire=landmark(line,x+offset,61.523,6.44,11.821,4.44),cab=car.clone();dynamic.add(cab);
   updates.push(t=>{
    const [u,y,z]=v(4.277-d*2.643*cos(t*.333));
    cab.position.set(x+u,y,z+55.743);cab.rotation.x=.036*sin(t*1.44+d);cab.rotation.y=d*.42;
    cab.visible=wire.visible=wire.visible&&support.visible
   })
  }
 }
 // The nine sunstone detours remain identifiable after their rewards are gone.
 {
  const den=group();
  knob(den,iron,0,.23,0,1.526,.983,.818);
  knob(den,white,0,.44,-.05,1.471,.934,.796);
  for(const s of both)for(let j=0;j<3;j++)
   beam(den,bark,s*(1.176-.27*j),.451+.114*j,-.164,1.33*s-.54,.974+.319*j,-.126,.179);
  knob(den,teal,0,.128,.469,.806,.715,.414);
  knob(den,ink,0,.127,.606,.664,.591,.372);
  for(const s of both)knob(den,gold,s*.196,.386,.889,.078);
  landmark(den,8,51,3.34,2.062,1.936);
  for(let i=0;i<7;i++){
   const x=7.91-i*.351,z=51.917+.112*i+(i%2?.131:-.091),m=tile(x,z);
   disk(m,night,x,.072,z,.106,.083,6);
   for(const j of [-1,0,1])disk(m,night,x+.108,.072,z+j*.071,.034,.04,4)
  }
  const cairn=group();
  for(let i=0;i<5;i++){
   const x=.113*sin(i*5),y=.242+.31*i,r=.949-.112*i;
   knob(cairn,i%2?iron:steel,x,y,0,r,.29,r*.734);
   box(cairn,mint,x,y+.01,r*.655,.184,.085,.069)
  }
  gem(cairn,mint,0,1.91,0,.189,.37,.189);
  landmark(cairn,21.5,41.5,2.1,1.68,2.41);
  const f=group();
  for(const d of both)post(f,2*d,0,2.884);
  for(let i=-6;i<=6;i++){
   const a=i*.311,v=2.471+.071*a*a;
   beam(f,night,a-.158,v-.021*a,0,a+.158,v+.021*a,0,.053);
   if(i%2===0)tube(f,i%4?gold:red,a,v-.193,0,.013,.402,16,4)
  }
  landmark(f,6,33,4.73,.669,3.44);
  for(const [x,z,d] of [[12,12,-1],[77,31,1]]){
   const g=group();
   post(g,0,0,3.708);
   for(let j=0;j<4;j++)box(g,iron,0,2.133+.308*j,0,1.733-j*.375,.111,.072);
   for(let j=0;j<7;j++)box(g,j%2?orange:red,d*j*.18,2.019+.124*sin(.96*j),.184,.192,.735,.046);
   landmark(g,x,z,2.74,.661,4.153)
  }
  const pond=group();
  for(const [i,c] of [night,frost,sea,teal,aqua].entries()){
   const r=1.301-i*.093;
   tube(pond,c,0,.074+.017*i,0,r,.11,1,12).scale.z=r*.808
  }
  for(let j=0;j<6;j++)box(pond,white,.513*sin(j*5),.212,.352*cos(j*2),.235,.02,.051);
  landmark(pond,28.5,13.5,2.692,2.166,.234);
  const arch=group();
  for(const d of both){
   panel(arch,iron,1.99*d,.793,0,.541,1.562,.72);
   lamp(arch,1.666*d,1.516,.382)
  }
  for(let i=-7;i<=7;i++){
   const a=i*.215;
   const block=group(arch,1.982*sin(a),1.452+1.99*cos(a),0);block.rotation.z=-a;
   panel(block,i%2?iron:steel,0,0,0,.421,.522,.684)
  }
  gem(arch,mint,0,3.483,.377,.257,.478,.122);
  const bridge=landmark(arch,55,42,4.65,1.069,4.077);
  for(const d of both)steam(55+d*2,42,.211,.342,bridge);
  for(let i=0;i<11;i++){
   const x=73.257+i*.398;
   box(base,i%2?oak:wood,x,.031,55,.401,.109,2.94);
   for(const d of both)box(base,white,x,.084,55+1.287*d,.401,.104,.337)
  }
  const dock=group();
  for(const d of both)post(dock,.532,1.152*d,1.466);
  const sign=group(dock,0,0,-1.142);sign.rotation.y=-1.035;
  box(sign,bark,0,1.726,0,.167,3.413,.163);
  panel(sign,night,0,2.767,0,1.441,1.43,.147);
  for(const d of both){
   disc(sign,sun,0,2.767,.112*d,.474,.062,16);
   disc(sign,night,.152,2.939,.175*d,.418,.069,16)
  }
  landmark(dock,76.329,54.82,1.74,3.62,3.737)
 }
 // Snow shelves and distant peaks are reflected by the midnight lake.
 const horizon=sheet(),haze=sheet();
 quad(haze,0x175680,[-76,-7.37,-74],[-76,-7.37,164],[183,-7.37,164],[183,-7.37,-74]);
 function peak(x,z,width,height){
  const y=-7.94,n=8;
  const tip=[x+random()*width*.493,y+height,z+random()*width*.47];
  const pt=i=>[x+width*sin(i*tau/n),y,z+width*.93*cos(i*tau/n)];
  const ice=i=>pt(i).map((v,k)=>v+(tip[k]-v)*(.654+.086*sin(i*PI*.75)));
  for(let i=0;i<n;i++){
   quad(horizon,choice([0x292865,0x354599,0x354882,0x3c347e]),pt(i),pt(i+1),ice(i+1),ice(i));
   tri(horizon,i%2?0xb5d8ef:0x829fda,tip,ice(i),ice(i+1))
  }
 }
 for(let i=0;i<13;i++)for(const s of both){
  const q=i*9.214-7,sx=s*(55+random()*12),sz=s*(46+random()*12);
  peak(q,32+sz,9+random()*6,13+12*random());
  peak(42+sx,q,8+random()*6,11+16*random())
 }

 for(let i=0;i<1780;i++){
  const x=random()*116-16,z=random()*98-16;
  if(sample(bank,round(x),round(z))>0)continue;
  const v=random()*.88+.239,w=.048+.079*random();
  quad(glints,i%6?0x388abb:0x64d2da,[x-v,-7.29,z],[x-v*.47,-7.29,z+w],[x+v,-7.29,z],[x+v*.45,-7.29,z-w])
 }
 // An unlit cylindrical sky brings the northern lights down to the peaks.
 const veil=sheet(),bands=[0x729bd3,0x8e92cc,0xf0a9c8,0x936fb0,0x585d99,0x69eae3,0xcaffee,
  0x3ccebd,0x3261b3,0x263377,0xce6ace,0xffbede,0xb45cb9,0x2c3267,0x141644];
 function fold(a){
  const low=.055+.03*sin(a*7)+.016*cos(a*17)-.007*sin(a*41);
  const high=.151+.049*sin(a*4)+.019*cos(a*13)+.008*sin(a*31);
  const gap=high-low;
  return [-.6,-.121,low-.071,low-.032,low-.009,low,low+.004,low+gap*.119,low+gap*.409,
   low+gap*.772,high-.004,high,high+.009,high+.068,1.7].map((y,i)=>{
    const u=a+.044*y*(1.3+sin(a*5)),p=[73*sin(u),73*y,73*cos(u)];
    const c=new T.Color(bands[i]);
    if(i>=5&&i<=12)c.multiplyScalar(.91+.14*cos(a*51)+.177*sin(a*83-.21*i));
    return [p,c.toArray()]
   })
 }
 const first=fold(0),count=212;
 let prev=first;
 for(let i=1;i<=count;i++){
  const next=i===count?first:fold(tau*i/count);
  for(let j=1;j<bands.length;j++){
   for(const [v,c] of [prev[j-1],prev[j],next[j],prev[j-1],next[j],next[j-1]]){
    veil.v.push(...v);veil.c.push(...c)
   }
  }
  prev=next
 }
 for(let j=0;j<560;j++){
  const a=random()*tau,x=71*sin(a),z=71*cos(a),y=-4+random()*26,r=.045+.171*random()**3;
  const p=(u,v)=>[x+u*cos(a),y+v,z-u*sin(a)];
  quad(veil,j%2?0xfff9df:0xabddff,p(0,-r*1.42),p(-r,0),p(0,r*1.42),p(r,0))
 }
 const sky=shape([veil],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const flakes=sheet(),seeds=[];
 for(let i=0;i<338;i++){
  seeds.push([random()*26,random()*12,random()*26,random(),.021+.052*random()]);
  tri(flakes,i%3?white:0xc5ecff,[0,0,0],[0,0,0],[0,0,0])
 }
 base.add(shape([...pieces.values(),horizon]));pieces.clear();

 const lake=shape([haze],true),shine=shape([glints],true);
 const crystals=shape([spray],true),storm=shape([flakes],true);
 dynamic.add(sky,lake,shine,crystals,storm);
 crystals.frustumCulled=storm.frustumCulled=false;
 crystals.geometry.boundingSphere=new T.Sphere(new T.Vector3(51,0,28),39);
 storm.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),24);
 const flow=crystals.geometry.attributes.position,drift=storm.geometry.attributes.position;
 const right=new T.Vector3(),upAxis=new T.Vector3();
 const wrap=(a,b)=>(a%b+b)%b;
 return function update(t,progress,cam,film){
  const p=progress.ice.echo;
  if(film?.kind==='frostCard'&&shots.has(film.page))shots.get(film.page).visible=true;
  for(const fn of updates)fn(t,p,cam,film);
  shine.position.set(.447*sin(.94*t),.009*sin(2*t),.278*cos(.723*t));
  for(const {x,z,top,low,phase,idx:i,owner} of streams){
   const f=(t*(top<3?.77:.537)+phase)%1,off=owner.visible?0:-22;
   const y=off+top-.048-f*f*(top-low-.214),v=z+.142*f*f;
   flow.setXYZ(i,x-.026,y,v);flow.setXYZ(i+1,x+.035,y,v);flow.setXYZ(i+2,x-.018,y-.2-.284*f,v+.016)
  }
  flow.needsUpdate=true;
  sky.position.copy(cam.position);
  sky.rotation.set(.017*sin(t*.322),.015*t+.042*sin(.4*t),.024*cos(.26*t));
  const wind=.813*t;
  const {x:cx,y:cy,z:cz}=cam.position;
  storm.position.set(cx,cy,cz);
  right.setFromMatrixColumn(cam.matrixWorld,0);
  upAxis.setFromMatrixColumn(cam.matrixWorld,1);
  for(let i=0;i<seeds.length;i++){
   const [a,b,c,k,r]=seeds[i],j=i*3;
   const x=wrap(a+wind+sin(k*13+t)-cx,26)-13;
   const z=wrap(c+wind*.33+.4*cos(k*27+t)-cz,26)-13;
   const y=wrap(b-(1.35+k*1.05)*t,12)-cy;
   if(x*x+y*y+z*z<5.5){
    drift.setXYZ(j,0,-20,0);drift.setXYZ(j+1,0,-20,0);drift.setXYZ(j+2,0,-20,0);
    continue
   }
   const u=.019,h=.038;
   drift.setXYZ(j,x-r*right.x,y,z-r*right.z);
   drift.setXYZ(j+1,x+r*right.x,y,z+r*right.z);
   drift.setXYZ(j+2,x-u+r*upAxis.x,y+h+r*upAxis.y,z-u*.33+r*upAxis.z)
  }
  drift.needsUpdate=true
 }
};
;

// frost-caves.js
// The Crystal Caves and Aurora Vault share an ice shelf. Both the sealed and
// raised versions use the same body of ice, so the bridge can rise in place.
window.makeFrostCaves=function(id,base,helper){
 'use strict';
 const {world,batch,landmark,dynamic}=helper;
 const T=window.THREE,{PI,sin,cos,min,max,floor,abs}=Math,tau=2*PI,sides=[-1,1];
 const vault=id==='icevault',X=vault?11:18,{W,H}=world;
 const ink=0x111937,navy=0x22254b,iris=0x332d79,steel=0x49588a,tin=0x89a4cd,pearl=0xe4f7fe,
  night=0x192764,deep=0x194984,blue=0x2076b7,ice=0x55c6ee,foam=0x96e4ff,teal=0x155c76,aqua=0x38fbdc,
  white=0xf2ffff,lemon=0xfffabe,amber=0xfcb84c,brass=0xda7a42,rust=0x9b4641,wine=0x7a294f,
  rose=0xff5d96,orchid=0xbc78fc,lilac=0xd1bfff;
 let seed=vault?877:2861;
 function random(){return (seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296}
 const pick=a=>a[floor(a.length*random())],ease=k=>{const v=min(1,max(0,k));return v*v*(3-2*v)};
 const vec=(...a)=>new T.Vector3(...a),up=vec(0,1,0),colors=new Map(),shapes=new Map(),motions=[];
 const block=new T.BoxGeometry(),plane=new T.PlaneGeometry(),jewel=new T.OctahedronGeometry(),stone=new T.IcosahedronGeometry();
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();if(parent)parent.add(g);g.position.set(x,y,z);return g
 }
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
  if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,colors.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,...args)=>mesh(g,block,...args);
 const gem=(g,...args)=>mesh(g,jewel,...args);
 const rock=(g,...args)=>mesh(g,stone,...args);
 function plate(g,c,x,y,z,w,d,a=0){
  const m=mesh(g,plane,c,x,y,z,w,d,1);
  m.rotation.order='YXZ';m.rotation.x=-PI/2;m.rotation.y=a;return m
 }
 function tube(g,c,x,y,z,r,h,n=12,t=r,hollow=false){
  const key=n+':'+t/r+':'+hollow;
  if(!shapes.has(key))shapes.set(key,new T.CylinderGeometry(t/r,1,1,n,1,hollow));
  return mesh(g,shapes.get(key),c,x,y,z,r,h,r)
 }
 function disc(g,c,x,y,z,r,h,n=16){
  const o=tube(g,c,x,y,z,r,h,n);o.rotation.x=PI/2;return o
 }
 function beam(g,c,a,b,r,n=5){
  const [x,y,z]=a,[u,v,w]=b,d=vec(u-x,v-y,w-z);
  const m=tube(g,c,x+d.x*.5,y+d.y*.5,z+d.z*.5,r,d.length(),n,r,true);
  m.quaternion.setFromUnitVectors(up,d.normalize());return m
 }
 function animate(g,x,y,z,fn){
  const m=batch(g);m.position.set(x,y,z);dynamic.add(m);
  motions.push((t,s,cam,film)=>fn(m,t,s,cam,film));return m
 }
 function sheet(){return {v:[],c:[]}}
 const shades=new Map();
 function facet(m,c,a,b,d){
  if(!shades.has(c))shades.set(c,new T.Color(c).toArray());
  const rgb=shades.get(c);m.v.push(...a,...b,...d);m.c.push(...rgb,...rgb,...rgb)
 }
 function panel(m,c,a,b,d,e){facet(m,c,a,b,d);facet(m,c,a,d,e)}
 function surface(s,g,unlit=false){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(s.v,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(s.c,3));geo.computeVertexNormals();
  const opt={vertexColors:true,side:T.DoubleSide};
  const m=new T.Mesh(geo,unlit?new T.MeshBasicMaterial({...opt,fog:false}):new T.MeshLambertMaterial(opt));
  g.add(m);return m
 }
 // Long, asymmetrically split faces catch the cold edge of a crystal.
 function shard(f,x,y,z,r,h,dx=0,dz=0,hue=0){
  const palette=[[deep,blue,ice,foam,white],[iris,0x734caa,orchid,0xf19ddb,pearl],[night,deep,blue,0x4896c6,ice],
    [0x135890,teal,0x28bcd5,aqua,pearl],[0x191b4f,0x253471,0x395690,0x507cb8,0x77a9cc]][hue];
  const ring=[],a=random()*tau,k=random()*.13+.64,tip=[x+dx,y+h,z+dz];
  for(let j=0;j<5;j++){
   const q=a+j*tau/5,u=r*cos(q),w=r*sin(q),v=k+random()*.18-.08;
   ring.push([[x+u,y,z+w],[x+dx*v+u*.83,y+h*v,z+dz*v+w*.83]])
  }
  for(let j=0;j<5;j++){
   const [a,b]=ring[j],[c,d]=ring[(j+1)%5],m=[a[0]*.59+b[0]*.41,a[1]*.59+b[1]*.41,a[2]*.59+b[2]*.41];
   const q=[0,1,2,1,0][j];
   facet(f,palette[q],a,c,m);facet(f,palette[q+1],m,c,d);facet(f,palette[q],m,d,b);
   facet(f,palette[q+2],b,d,tip)
  }
 }
 function cluster(x,z,r,h,hue=0){
  const f=sheet(),g=group();
  shard(f,0,-.75,0,r,h,.23*r,0,hue);
  for(const side of sides){
   shard(f,side*.84*r,-.92,-r*.25,r*.61,h*(.64+random()*.22),side*r*.55,0,side<0?hue:0);
   shard(f,side*.49*r,-.8,r*.64,r*.39,h*.47,side*.23*r,.37*r,0)
  }
  surface(f,g);
  const outcrop=landmark(g,x,z,r*3.87,r*2.65,h);
  if(vault)motions.push((t,s,cam,f)=>{
   if((f?.kind==='capsule'&&x>16&&z>=9)||(f?.kind==='aurora'&&x<7&&z>10))outcrop.visible=false
  })
 }
 const shelf=sheet(),back=sheet();
 const cells=Array.from({length:H},(_,z)=>Array.from({length:W},(_,x)=>!world.blocked.has(x+','+z)));
 // Restore the solid ice underneath the non-walkable sites, then reserve
 // the whole rising span (including the two rows under the lock).
 if(vault){cells[7].fill(true,9,14);cells[8].fill(true,7,16)}
 else{
  cells[15].fill(true,5,8);cells[15].fill(true,29,32);cells[23][7]=true;
  cells[17].fill(true,15,22);cells[18].fill(true,14,23);
  for(let z=9;z<=18;z++)cells[z].fill(false,17,20)
 }
 const cell=(x,z)=>cells[z]?.[x];
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  if(!cell(x,z))continue;
  const low=vault?0x78bae8:0x508cc7,high=vault?0xa3e0ff:0x73b0e0;
  const span=!vault&&((x>=11&&x<=13)||(x>=23&&x<=25))&&[18,19,23,24].includes(z);
  const a=x-.5,b=x+.5,c=z-.5,d=z+.5;
  panel(shelf,span?blue:low,[a,0,c],[a,0,d],[b,0,d],[b,0,c]);
  if(random()>.28){
   const p=.27+random()*.46,e=random()*.25;
   panel(shelf,span?ice:high,[a,.004,c+p],[a,.004,c+p+e],[x+.38,.004,c+p*.37+e],[x+.38,.004,c+p*.37])
  }
  if(random()>.73){
   const u=random()*.19;
   facet(shelf,vault?foam:blue,[x-.28,.008,z+.3],[x-u,.008,z-.21],[x-u+.061,.008,z-.21]);
   facet(shelf,high,[x-u,.008,z-.21],[x+.33,.008,z-.34],[x-u+.061,.008,z-.21])
  }
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
   if(cell(x+dx,z+dz))continue;
   const P=(u,y,v=0)=>[x+dx*(.5+v)-dz*u,y,z+dz*(.5+v)+dx*u];
   panel(shelf,deep,P(-.5,0),P(.5,0),P(.5,-4.88),P(-.5,-4.88));
   panel(shelf,ice,P(-.5,-.03,.01),P(.5,-.03,.01),P(.42,-1.22,.01),P(-.45,-1.51,.01));
   for(let i=-1;i<=1;i++){
    const l=i/3-.13,h=random()*2;
    facet(shelf,i?blue:ice,P(l,-.41,.02),P(l+.28,-.45,.02),P(l+.13,-2.7-h,.02))
   }
   panel(shelf,foam,P(-.5,.014,-.153),P(.5,.014,-.153),P(.5,.014,.02),P(-.5,.014,.02));
   panel(shelf,white,P(-.5,.018,-.061),P(.5,.018,-.061),P(.5,.018,.02),P(-.5,.018,.02));
   panel(shelf,foam,P(-.5,.018,.025),P(.5,.018,.025),P(.5,-.231,.025),P(-.5,-.231,.025));
   const [u,,w]=P(.16,-.15,.076);
   shard(shelf,u,-.14,w,.205,-1.32-random()*1.6,.02,.02,0)
  }
 }
 surface(shelf,base);
 // Deep water, broken floes, and the reflected traces of the sky.
 plate(base,0x153675,X,-4.38,14,167,165);
 const glints=sheet(),wake=sheet();
 for(let i=0;i<510;i++){
  const x=X+random()*76-38,z=14+random()*68-34,w=.45+random()*3.6,v=random()*.21+.033;
  panel(i%3?glints:wake,pick([0x244c91,0x22619f,0x156592,0x3876a7]),[x,-4.36,z],[x+.11,-4.36,z+v],[x+w,-4.36,z+v],[x+w+.24,-4.36,z])
 }
 for(let i=0;i<47;i++){
  const x=X+random()*51-25.5,z=14+random()*45-22.5;
  rock(base,blue,x,-4.36,z,.58+random(),.32,.51+random()*.42);
  rock(base,foam,x,-4.28,z,.92,.27,.62)
 }
 const glitter=surface(glints,dynamic),current=surface(wake,dynamic);
 motions.push(t=>{glitter.position.set(.38*sin(t*.71),.011,0);current.position.set(-.54*cos(t*.62),.022,.172*sin(t*.52))});
 // Beyond the floor edge the caves close into jagged walls. In the vault
 // the ceiling opens up over a second ring of snow-covered peaks.
 for(let i=0;i<103;i++){
  const a=i*tau/103,r=vault?28+random()*17:33+random()*11,x=X+r*sin(a),z=15+r*cos(a);
  if(vault){
   const h=1.43+random()*3.91,s=3.63+random()*4.17;
   const top=[x+random()*3.2,h,z],rim=[];
   for(let k=0;k<6;k++)rim.push([x+s*sin(a+k*tau/6),-7,z+s*cos(a+k*tau/6)]);

   for(let k=0;k<6;k++){
    const p=rim[k],q=rim[(k+1)%6];
    const A=(v,u)=>v.map((n,j)=>n+(top[j]-n)*u);

    const mid=p.map((v,j)=>(v+q[j])/2);
    const left=A(p,.718),right=A(q,.718),ridge=A(mid,.617);
    const rockColor=k%2?0x7661a7:0x524891;
    facet(back,rockColor,p,q,ridge);facet(back,rockColor,p,ridge,left);facet(back,rockColor,q,right,ridge);
    facet(back,k%2?lilac:pearl,left,ridge,right);
    facet(back,k%2?lilac:pearl,left,right,top)
   }
  }else{
   shard(back,x,-6,z,2+random()*3,17+random()*15,random()*4-2,random()*3,i%5?4:2);
   const u=x-(6+random()*3)*sin(a),v=z-(6+random()*3)*cos(a);
   shard(back,u,-5.4,v,1+random()*1.82,6+random()*9,random()*1.5,random()*1.5,i%9===0?1:2);
   shard(back,u,18,v,1.43+random(),-5-random()*8,.18,.17,i%2?4:2)
  }
 }
 surface(back,base);
 // Unlit folded curtains sit beyond the peaks. Slow parallax resolves
 // multiple layers even on the software renderer.
 if(vault){
  const sky=sheet(),rows=[0x9b81cc,0xef9cb9,0x6e53a1,0x6444a7,0x34a4c7,0x68edda,0xc0ffff,0x47debd,0x256a9c,0x374496,0xa964cb,0xff9edd,0x5b45a6,0x222064,0x11133b];
  function fold(a){
   const lo=.062+.037*sin(6*a)+.021*cos(17*a),hi=.194+.035*sin(4*a)+.027*sin(9*a);
   return [-.92,-.062,lo-.042,lo-.023,lo-.009,lo,lo+.003,lo+.021,(lo+hi)*.51,hi-.028,hi-.008,hi,hi+.022,hi+.09,1.77].map(h=>{
    const k=a+.064*h*(1+cos(a*8));
    return [64*sin(k),64*h,64*cos(k)]
   })
  }
  let prev=fold(0);
  for(let i=1;i<=176;i++){
   const a=tau*i/176,next=fold(a);
   for(let j=1;j<rows.length;j++){
    const v=new T.Color(rows[j-1]).lerp(new T.Color(rows[j]),.28);
    if(j>4&&j<13)v.multiplyScalar(.96+.142*cos(66*a-.35*j));
    panel(sky,v.getHex(),prev[j-1],prev[j],next[j],next[j-1])
   }
   prev=next
  }
  for(let i=0;i<415;i++){
   const a=tau*random(),x=61*sin(a),z=61*cos(a),y=random()*29+1,r=.038+.116*random()**3;
   const P=(u,v)=>[x+u*cos(a),y+v,z-u*sin(a)];
   panel(sky,i%2?pearl:lemon,P(0,-r*1.4),P(-r,0),P(0,r*1.4),P(r,0))
  }
  const veil=surface(sky,dynamic,true);
  motions.push((t,s,cam)=>{
   veil.position.copy(cam.position);veil.rotation.set(.023*sin(t*.45),.027*t,.021*cos(t*.38))
  })
 }
 // Brass and indigo are shared by the old lock, mirror frames and vault.
 function pedestal(g,x,z,r,y=0){
  tube(g,ink,x,y+.094,z,r,.186,12);
  tube(g,steel,x,y+.26,z,r*.923,.22,12);
  tube(g,brass,x,y+.35,z,r*.95,.093,12);
  tube(g,navy,x,y+.46,z,r*.87,.14,12);
  tube(g,tin,x,y+.542,z,r*.923,.086,12)
 }
 function pylon(x,z,h){
  const g=group();
  pedestal(g,0,0,.64);
  tube(g,navy,0,h*.5+.18,0,.38,h-.38,8,.291);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   beam(g,i%2?tin:aqua,[sin(a)*.372,.55,cos(a)*.372],[sin(a)*.281,h-.1,cos(a)*.281],.048,4)
  }
  for(const y of [.75,h-.38,h]){
   tube(g,ink,0,y,0,.459,.166,8);
   tube(g,brass,0,y+.074,0,.483,.075,8);
   tube(g,amber,0,y+.131,0,.439,.046,8)
  }
  for(let i=0;i<4;i++)gem(g,steel,.289*sin(i*PI*.5),h+.335,.289*cos(i*PI*.5),.098,.371);
  gem(g,teal,0,h+.593,0,.373,.62);gem(g,aqua,0,h+.666,0,.356,.61);
  gem(g,lemon,0,h+1.303,0,.099,.179);
  const pillar=landmark(g,x,z,1.32,1.32,h+1.52);
  if(vault)motions.push((t,s,cam,f)=>{
   if((f?.kind==='capsule'&&x>16)||(f?.kind==='aurora'&&x<9&&z>10))pillar.visible=false
  })
 }
 function portal(x,z){
  const arch=group();
  for(const s of sides){
   box(arch,ink,s*2.36,1.24,0,.79,2.48,.88);
   box(arch,steel,s*2.33,1.29,0,.573,2.52,.926);
   box(arch,amber,s*2.27,1.31,.481,.088,2.49,.074);
   pylon(x+s*2.78,z+.49,2.64)
  }
  for(let j=0;j<17;j++){
   const a=(j+.5)*PI/17,x=2.35*cos(a),y=2.45+2.35*sin(a);
   box(arch,j%2?steel:navy,x,y,0,.88,.53,.95).rotation.z=a;
   box(arch,j%2?tin:steel,x,y,.487,.529,.461,.093).rotation.z=a;
   if(j%2===0)gem(arch,white,x,y,.55,.09,.115)
  }
  for(const s of sides)for(let j=0;j<3;j++){
   const r=2.01+j*.07;
   for(let k=0;k<14;k++){
    const a=k*PI/14,b=(k+1)*PI/14;
    beam(arch,[ink,brass,amber][j],[r*cos(a),2.48+r*sin(a),s*.48],[r*cos(b),2.48+r*sin(b),s*.48],.053)
   }
  }
  gem(arch,ink,0,4.87,.44,.78,1.037,.45);
  gem(arch,brass,0,4.87,.66,.68,.96,.42);
  const owner=landmark(arch,x,z,5.65,1.47,5.93);
  for(const on of [false,true]){
   const g=group(),f=sheet();
   if(on){
    for(let k=0;k<8;k++)box(g,[pearl,aqua,foam,ice,blue,deep,night,ink][k],0,.155+.306*k,0,4.07,.32,.26);
    disc(g,ink,0,2.39,-.135,2.04,.24,26);
    for(let i=0;i<18;i++)gem(g,pearl,(random()-.5)*3.14,.7+random()*1.94,.175,.024,.16)
   }else{
    disc(g,night,0,2.42,0,2.04,.37,22);
    for(let k=-6;k<=6;k++){
     const u=.303*k;
     box(g,[iris,steel,night,deep][(k+6)%4],u,1.89,0,.275,3.78-.021*k*k,.452);
     shard(f,u,-.14,.34,.25+random()*.18,1.27+random()*1.41,.105*k,0,k%3?2:1)
    }
    gem(g,ink,0,2.69,.286,1.057,1.23,.201);gem(g,rose,0,2.69,.402,.861,1.051,.231);
    gem(g,lilac,0,2.69,.47,.579,.76,.24);surface(f,g)
   }
   gem(g,on?aqua:rose,0,4.87,.84,.492,.746,.37);
   animate(g,x,0,z,(m,t,s,cam,film)=>{
    const clear=s.bridge&&!(film?.kind==='cleared'&&film.id==='seal'&&film.age<1.81);
    m.visible=owner.visible&&clear===on
   })
  }
 }
 function snowflake(g,y,r,c){
  for(let j=0;j<6;j++){
   const h=group(g,0,y,0);h.rotation.y=j*PI/3;
   plate(h,c,0,0,r*.5,r*.072,r);
   for(const s of sides){
    plate(h,c,s*r*.102,.001,r*.687,r*.056,r*.36,s*.694);
    plate(h,c,s*r*.054,.002,r*.873,r*.036,r*.194,s*.69)
   }
  }
  gem(g,c,0,y+.003,0,.241*r,.036)
 }
 function mirror(x,z,side){
  const key=side<0?'west':'east',g=group();
  pedestal(g,0,0,1.16);
  tube(g,steel,0,.883,0,.281,.737);
  for(const s of sides){
   const m=s*1.336;
   beam(g,navy,[.54*s,.41,0],[m,1.51,0],.144);
   beam(g,brass,[.63*s,.5,.09],[m,1.51,.09],.082);
   tube(g,ink,m,1.88,0,.164,.883);
   for(const y of [1.49,2.14])tube(g,amber,m,y,0,.189,.127);
   gem(g,rose,m,2.41,0,.194,.421);
   gem(g,pearl,m,2.449,.081,.15,.27);
   beam(g,tin,[m,2.284,0],[m*.72,2.284,0],.089)
  }
  const owner=landmark(g,x,z,3.19,2.24,4.34);
  motions.push((t,s,cam,film)=>{if(film?.kind==='cleared'&&film.id===key)owner.visible=true});
  const disk=group();
  disk.scale.y=1.192;
  for(const [c,r,d] of [[navy,1.23,.21],[amber,1.17,.231],[lemon,1.128,.244],[brass,1.07,.258],[ink,1.016,.283],[blue,.935,.307],[ice,.86,.329]]){
   disc(disk,c,0,0,0,r,d,28)
  }
  for(const s of sides){
   for(const [u,v,len,width] of [[-.401,.27,.781,.096],[-.241,.169,1.39,.05],[.19,.02,1.49,.129],[.484,-.114,.69,.054]]){
    box(disk,foam,u,v,s*.174,width,len,.021).rotation.z=-.575
   }
   for(let j=0;j<12;j++){
    const a=j*PI/6;gem(disk,j%3===0?rose:lemon,1.112*sin(a),1.112*cos(a),s*.143,.079,.075,.044)
   }
  }
  gem(disk,brass,0,1.201,0,.29,.4,.16);
  gem(disk,rose,0,1.25,0,.177,.259,.198);
  // The bearings catch, then turn the whole mirror toward the centre.
  const face=group();face.add(disk);
  const axle=animate(face,x,2.26,z,(m,t,s,cam,film)=>{
   const reveal=s.mirrors.includes(key)?film?.kind==='cleared'&&film.id===key?ease(film.age/1.35):1:0;
   m.visible=owner.visible;
   m.rotation.order='YXZ';m.rotation.y=-side*(.057+.412*reveal);m.rotation.x=.096-.184*reveal
  });
  const shine=group();
  for(const d of sides){
   const mark=group(shine,0,0,d*.189);mark.rotation.x=PI/2;
   snowflake(mark,0,.71,white)
  }
  gem(shine,aqua,0,1.488,0,.176,.288,.221);
  animate(shine,x,2.26,z,(m,t,s)=>{
   m.visible=s.mirrors.includes(key)&&owner.visible;
   m.quaternion.copy(axle.quaternion)
  });
  const run=group();
  const points=[[x,16.03],[x-side*1.59,18.54],[18+side*2.18,18.54]];
  for(let k=1;k<points.length;k++){
   const [a,b]=points[k-1],[u,v]=points[k],h=Math.hypot(u-a,v-b),angle=Math.atan2(u-a,v-b);
   for(const [y,width,c] of [[.021,.31,deep],[.023,.231,tin],[.025,.129,lilac]])plate(base,c,(a+u)/2,y,(b+v)/2,width,h+.034,angle);
   plate(run,aqua,(a+u)/2,.028,(b+v)/2,.158,h+.034,angle)
  }
  for(const d of [4.4,6.91,9.56]){
   const x=X+side*d;
   gem(base,navy,x,.046,18.54,.281,.035);gem(run,aqua,x,.072,18.54,.215,.031)
  }
  animate(run,0,0,0,(m,t,s)=>{m.visible=s.mirrors.includes(key)});
  const light=group();gem(light,white,0,0,0,.212,.114,.099);
  animate(light,0,0,0,(m,t,s)=>{
   m.visible=s.mirrors.includes(key);
   const d=(t*.774)%1;
   m.position.set(18+side*(10.49-d*8.43),.155,18.54)
  })
 }
 function seal(){
  const g=group();
  box(g,ink,0,1.84,0,3.26,3.68,.84);
  for(let k=-4;k<=4;k++)box(g,k%2?deep:night,k*.353,1.82,0,.318,3.61,.951);
  disc(g,navy,0,2.054,0,2.13,1.013,26);
  for(const s of sides){
   for(const [i,c] of [tin,pearl,steel,iris,rose,night].entries())disc(g,c,0,2.054,s*(.52+.038*i),2.043-.085*i,.1,26);
   for(let i=0;i<12;i++){
    const u=i*PI/6;gem(g,foam,1.919*cos(u),2.054+1.919*sin(u),s*.624,.091,.103,.087)
   }
   const f=group(g,0,2.054,s*.798);f.rotation.x=s*PI/2;
   snowflake(f,0,1.409,foam);
   gem(g,rose,0,2.054,s*.857,.372,.509,.247);
   gem(g,lemon,0,2.054,s*1.006,.231,.284,.219)
  }
  const lock=landmark(g,18,17.76,4.24,2.26,4.28);
  motions.push((t,s,cam,f)=>{
   const clear=s.bridge?f?.kind==='cleared'&&f.id==='seal'?ease(f.age/.62):1:0;
   lock.visible=(lock.visible||f?.kind==='cleared'&&f.id==='seal')&&clear<1;
   lock.position.y=-4.36*clear
  });
  for(const side of sides)pylon(18+side*2.168,17.72,2.66);
  for(let k=0;k<10;k++){
   const g=group();
   box(g,teal,0,-.287,0,2.994,.587,1);
   plate(g,ice,0,.012,0,2.84,.951);
   plate(g,foam,0,.019,-.377,2.43,.081);
   plate(g,foam,-.28,.022,0,.057,1.38,1.129);
   for(const s of sides){
    box(g,aqua,s*1.421,.012,0,.115,.084,.999);
    box(g,white,s*1.269,.007,0,.047,.063,.994);
    for(const j of [-1,1])gem(g,blue,s*1.31,-.68,j*.221,.165,.73+random()*.45)
   }
   animate(g,18,0,18-k,(m,t,s,cam,film)=>{
    const a=s.bridge?film?.kind==='cleared'&&film.id==='seal'?ease((film.age-.35-k*.145)/.506):1:0;
    m.visible=a>0;
    m.position.y=-4.51*(1-a)
   })
  }
 }
 function rig(){
  const g=group();
  // Long-idle tracked borer on the far bank, matching the half-buried rig
  // from the northern cave wall. A dropped drill trails into the frost.
  box(g,navy,0,.724,0,7.32,1.23,2.19);
  for(const s of sides){
   box(g,ink,0,.72,1.32*s,7.46,1.427,.735);
   for(let x=-3;x<=3;x++){
    disc(g,tin,x,.742,1.706*s,.521,.168);
    disc(g,steel,x,.742,1.817*s,.394,.148);
    disc(g,ink,x,.742,1.917*s,.222,.16)
   }
   for(let i=0;i<19;i++)box(g,steel,i*.38-3.42,1.386,1.32*s,.285,.225,.797)
  }
  box(g,rust,0,1.966,0,7.122,1.34,2.67);
  box(g,brass,0,2.218,0,7.291,.726,2.733);
  box(g,amber,0,2.64,0,7.14,.105,2.762);
  box(g,navy,-.42,3.31,0,3.18,2.26,2.61);
  box(g,amber,-.42,3.31,0,3.012,2.038,2.72);
  for(const s of sides){
   for(const u of [-1.104,.222]){
    box(g,ink,u,3.602,s*1.42,1.201,1.314,.165);
    box(g,deep,u,3.602,s*1.506,1.018,1.137,.07);
    box(g,teal,u,3.773,s*1.544,.972,.694,.032);
    box(g,ice,u-.114,3.651,s*1.573,.082,1.01,.039).rotation.z=-.577
   }
   for(let i=0;i<5;i++)box(g,navy,-3.237+i*.231,1.97,s*1.384,.109,.71,.083);
   box(g,navy,2.285,1.975,s*1.416,1.49,.519,.11);
   box(g,rose,2.285,1.975,s*1.507,1.126,.283,.094)
  }
  box(g,foam,-.416,4.491,0,3.33,.216,2.966);
  box(g,white,-.38,4.656,0,2.47,.151,2.38);
  tube(g,steel,-2.874,3.27,0,.227,1.471);
  tube(g,ink,-2.874,4.031,0,.28,.18);
  const nodes=[[-1.74,2.34,-.81],[1.65,6.49,-.81],[5.42,5.14,-.81],[5.89,2.38,-.81]];
  for(let j=1;j<nodes.length;j++){
   const a=nodes[j-1],b=nodes[j];
   beam(g,night,a,b,.527,6);
   beam(g,brass,[a[0],a[1],-.431],[b[0],b[1],-.431],.298,6);
   beam(g,amber,[a[0],a[1]+.202,-.31],[b[0],b[1]+.202,-.31],.105,4);
   beam(g,ink,[a[0]-.589,a[1]+.433,-.74],[b[0]-.589,b[1]+.433,-.74],.058,4);
   if(j>1){
    disc(g,ink,...a,.617,1.677);disc(g,brass,a[0],a[1],.122,.465,.17);disc(g,tin,a[0],a[1],.211,.21,.123)
   }
  }
  tube(g,ink,5.891,2.26,-.81,.748,.51);
  for(let i=0;i<7;i++){
   tube(g,i%2?steel:tin,5.944,2-i*.29,-.81,.88-i*.104,.31,8,.77-i*.104).rotation.z=-.109
  }
  const f=sheet();
  for(let i=0;i<11;i++)shard(f,i*.913-4.617,-.79,1.96,.525,1.36+random()*1.44,.497,0,i%2?0:2);
  surface(f,g);
  rock(g,deep,.6,-2.98,0,8.03,3.13,5.24);rock(g,foam,.6,-.665,.23,7.15,.69,4.669);
  landmark(g,6,6.48,14.43,6.88,6.94)
 }
 function capsule(){
  const g=group(),caseBody=group(g,0,1.838,0);
  caseBody.rotation.z=.495;
  const barrel=(x,r,h,color,top=r)=>{
   const o=tube(caseBody,color,x,0,0,r,h,12,top);o.rotation.z=-PI*.5
  };
  barrel(.58,1.156,3.66,brass);
  barrel(-1.745,.541,1.055,steel,1.16);
  barrel(-2.3,.529,.221,navy);
  for(const i of [-1.284,.73,1.233,2.014]){
   barrel(i,1.204,.219,i<2?wine:ink);
   barrel(i,1.22,.091,i<2?pearl:tin)
  }
  for(let i=0;i<4;i++)barrel(2.36+i*.17,1.175+.024*i,.111,tin);
  for(const s of sides){
   disc(caseBody,ink,-.525,0,s*1.045,.804,.286);
   disc(caseBody,foam,-.525,0,s*1.204,.696,.085);
   disc(caseBody,navy,-.525,0,s*1.273,.578,.063);
   disc(caseBody,blue,-.525,0,s*1.31,.477,.05);
   box(caseBody,ice,-.687,.066,s*1.344,.092,.625,.035).rotation.z=-.814;
   box(caseBody,amber,.52,.681,s*.897,3.203,.259,.193)
  }
  box(caseBody,ink,.617,.176,1.232,1.081,.409,.101);
  for(let j=0;j<3;j++)disc(caseBody,rose,.305+j*.311,.176,1.293,.132,.031,7);
  const f=sheet();
  for(let i=0;i<8;i++){
   const r=random();
   shard(f,-2.86+i*.848,-1.523,1.63,.648,1.688+2.419*r-(i===3?.931:0),.497,.158,i%4?0:1)
  }
  for(const d of sides)shard(f,d*2.461,-1.3,-.87,1.087,d<0?4.627:5.891,.773,0,2);
  surface(f,g);
  rock(g,deep,0,-2.677,0,5.427,3.147,3.773);
  rock(g,foam,.385,-.391,.276,4.733,.776,2.926);
  const owner=landmark(g,18.25,5,8.53,5.494,4.816);
  motions.push((t,s,cam,f)=>{if(f?.kind==='capsule')owner.visible=true});
  for(let i=0;i<3;i++){
   const h=group();disc(h,lemon,0,0,0,.118,.052,7);
   const u=.305+i*.311,a=caseBody.rotation.z;
   animate(h,18.25+u*cos(a)-.176*sin(a),1.838+u*sin(a)+.176*cos(a),6.328,(m,t,s)=>{
    m.visible=owner.visible&&(s.decoded||(t%2.18)>.16+i*.39)
   })
  }
 }
 function vaultFloor(){
  // Twelve edge jewels sit around the inlaid flake on the duelling floor.
  const g=group(base,11,0,12.99);
  for(const [i,c] of [navy,steel,ink,amber,night,iris,aqua,deep,blue].entries()){
   const r=5.38-i*.111;
   tube(g,c,0,.019+i*.003,0,r,.006,52).scale.z=r*.737
  }
  const detail=sheet();
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   for(const [c,r,h] of [[navy,.299,.045],[rose,.22,.056],[pearl,.14,.065]]){
    gem(g,c,5.034*cos(a),h,3.726*sin(a),r,.017,r)
   }
   for(let j=0;j<7;j++){
    const q=a+.066*j;
    const P=(a,r)=>[cos(a)*r,.052,sin(a)*r*.734];
    panel(detail,ice,P(q,3.286),P(q+.066,3.286),P(q+.066,3.414),P(q,3.414))
   }
  }
  surface(detail,g);
  snowflake(g,.063,2.33,foam);
  gem(g,aqua,0,.089,0,.476,.04);
  for(let j=0;j<7;j++)plate(base,j%2?foam:blue,11,.031,19.126+.193*j,2.428,.16);
  const plinth=group(base,11,0,7.61);
  for(const [i,c] of [navy,tin,brass,iris,deep,aqua,night].entries()){
   const r=3.088-i*.112;
   tube(plinth,c,0,.049+i*.012,0,r,.03,24).scale.z=r*.43
  }
  for(const s of sides){
   pylon(11+s*5.42,8.6,3.761);
   pylon(11+s*6.76,16.867,3.38);
   pylon(11+s*3.291,19.19,2.51)
  }
  const p=group();
  for(const s of sides){
   tube(p,s>0?aqua:ice,0,.442*s,0,s>0?.493:.082,.881,6,s>0?.077:.485);
   for(let i=0;i<6;i++){
    const a=i*PI/3;
    beam(p,pearl,[.47*sin(a),0,.47*cos(a)],[.089*sin(a),s*.871,.089*cos(a)],.022,4)
   }
  }
  tube(p,amber,0,0,0,.515,.062,6);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   gem(p,lemon,1.065*sin(a),.22*cos(a*2),1.065*cos(a),.062,.113)
  }
  animate(p,11,1.65,8,(m,t,s,cam,f)=>{
   m.visible=s.won&&(!s.prism||f?.kind==='prism')&&f?.page!=='titan';
   m.position.y=1.65+.114*sin(t*2.73);m.rotation.y=t*1.044
  })
 }
 if(vault){
  for(const s of sides){
   for(let i=0;i<4;i++)cluster(X+s*(6.84+1.593*i),10.16+.659*i,1.02,5.31+random()*2,i===3?1:2);
   cluster(X+s*9.976,16.58,.89,4.33);
   cluster(X+s*7.189,19.64,1.04,5.47,1)
  }
  cluster(3.307,6.86,1.062,5.19,1);
  capsule();vaultFloor()
 }else{
  for(const s of sides){
   for(let j=0;j<6;j++)cluster(X+s*(18.196+random()),11.46+3.644*j,1.131,5.71+random()*4,j===3?1:2);
   cluster(X+s*10.348,12.812,.871,4.367);
   cluster(X+s*6.293,16.331,.799,4.318,1);
   cluster(X+s*6.946,21.297,.733,3.338);
   cluster(X+s*7.541,28.891,1.337,6.072);
   cluster(X+s*4.997,31.22,1.082,5.379,1);
   pylon(X+s*2.577,28.89,2.47);
   mirror(X+s*12,15,s)
  }
  for(let j=0;j<7;j++)cluster(23.75+2.44*j,4.585+random()*3.319,1.71,6+random()*5,j%3?2:1);
  for(let j=0;j<7;j++)plate(base,j%2?foam:blue,18,.024,28.069+.193*j,2.431,.165);
  rig();portal(18,5.516);seal();
  // A fringe tipped in ivory lies across Pippa's scarf.
  const scarf=group();
  rock(scarf,foam,0,.27,0,.949,.541,.586);rock(scarf,white,0,.458,0,.678,.41,.427);
  const path=[[-.985,.244,.091],[-.436,.813,.177],[.185,.851,.19],[.721,.622,.074],[.953,.034,.238]];
  for(let j=1;j<path.length;j++){
   const [x,y,z]=path[j-1],[a,b,d]=path[j],q=Math.atan2(b-y,a-x);
   const k=group(scarf,(x+a)*.5,(y+b)*.5,(z+d)*.5);k.rotation.z=q;
   const w=Math.hypot(a-x,b-y)+.071;
   box(k,0xf1234d,0,0,0,w,.159,.43);
   box(k,0xff6b6b,0,.083,.077,w,.052,.101);
   if(j===1||j===4)for(const v of [-1,1])box(k,lemon,(j===1?-1:1)*(w*.29+.058*v),.013,0,.058,.189,.452)
  }
  const m=landmark(scarf,7,23,2.136,1.32,1.028);
  motions.push((t,s)=>{m.visible=m.visible&&!s.scarf})
 }
 const bits=sheet();
 for(let i=0;i<318;i++){
  const x=X+random()*34-17,y=random()*8-.72,z=5+random()*25,r=.012+.035*random();
  panel(bits,i%3?white:lemon,[x,y+r,z],[x-r,y,z],[x,y-r,z],[x+r,y,z])
 }
 const sparks=surface(bits,dynamic);
 motions.push(t=>{sparks.position.set(.248*sin(t*.741),.347*sin(t*.571),.108*cos(t*.753))});
 return (t,progress,cam,film)=>{
  for(const motion of motions)motion(t,progress.ice,cam,film)
 }
};
;

// frost-seekers.js
// Stars on the ground become sunstone cases when the owner has given a clue.
// Paw markers lead to the local repeatable battle pool.
window.makeFrostSigns=function(id,base,{batch,landmark,dynamic}){
 const T=window.THREE,{cos,sin,PI}=Math,geo=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1);
 const mats=new Map(),stones=[],tracks=[];
 function part(g,c,x,y,z,w,h,d,round=false){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(round?orb:geo,mats.get(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const staticModel=g=>{const m=batch(g);dynamic.add(m);return m};
 for(const item of frostlock.caches.filter(o=>o.area===id)){
  const g=new T.Group(),s=new T.Group();
  part(g,0x5f3046,0,0,0,.67,.67,.23).rotation.z=PI*.25;
  part(g,0xffb438,0,0,.045,.593,.593,.25).rotation.z=PI*.25;
  part(g,0xec6027,0,-.03,.087,.438,.439,.215).rotation.z=PI*.25;
  for(let i=0;i<4;i++){
   part(g,0xffffb9,0,.012,.21,.086,.547,.043).rotation.z=i*PI*.25;
   part(s,i%2?0xf89c24:0xfffaac,0,0,.015*i,.067,i%2?.307:.566,.072).rotation.z=i*PI*.25
  }
  stones.push({item,gem:staticModel(g),spark:staticModel(s)})
 }
 for(const o of frostTracks.filter(o=>o.area===id)){
  const {x,y:z}=o,g=new T.Group();
  for(let j=0;j<7;j++){
   const a=j*PI*2/7;
   part(base,j%2?0x306894:0x68cad8,x+.39*cos(a),.127,z+.39*sin(a),.226,.15,.197,true)
  }
  part(base,0x0c364f,x,.183,z,.46,.18,.435,true);
  part(g,0x7cfff4,0,0,0,.462,.462,.094,true);
  part(g,0x153656,0,0,.024,.406,.406,.102,true);
  part(g,0x81fffa,0,-.099,.135,.201,.151,.037,true);
  for(let j=-1;j<=1;j++)part(g,0x81fffa,.177*j,.20-.07*j*j,.132,.069,.092,.033,true);
  const obj=landmark(g,x,z,.96,.96,1.76);obj.geometry.translate(-x,0,-z);
  obj.position.set(x,1.16,z);tracks.push(obj)
 }
 return (t,p,cam,film)=>{
  for(const {item,gem,spark} of stones){
   const dist=distance(item,player),taken=p.ice.echo.found.includes(item.n);
   const reveal=frostlock.marked(item)||dist<5;
   gem.visible=!taken&&dist>0&&reveal;spark.visible=!taken&&dist>0&&!reveal;
   if(taken)continue;
   const obj=reveal?gem:spark,a=t*2.52+item.n;
   obj.position.set(item.x,(reveal?.89:.44)+.098*sin(a),item.y);obj.quaternion.copy(cam.quaternion);
   if(reveal)obj.rotateY(.66*sin(a*.54));else obj.scale.setScalar(.816+.214*sin(a*1.42))
  }
  for(const o of tracks){
   o.position.y=1.14+.107*sin(t*2.92+o.position.x);
   o.quaternion.copy(cam.quaternion)
  }
 }
};
