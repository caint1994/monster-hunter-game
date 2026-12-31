// cloud-land3.js
// The six shelves of Cloudwalk. The bank, tread and deck centres are the
// survey used to draw the chart and to decide where the Seeker can walk.
window.makeCloudLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,bank,tread,stride,bridges,gates,roadY}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.028;
 let seed=703365;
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
 const white=0xfffdf0,straw=0xffda7a,rope=0x4e3040,brass=0xe38832,navy=0x282743;
 const grass=[
  [0x257655,0x55aa4d,0x7dc95b,0x94d363,0xd3ed83],
  [0x418347,0x76b648,0x99cb53,0xb1d65c,0xe3ed79],
  [0x136351,0x339969,0x5ec87c,0x76da83,0xbce990],
  [0x19736d,0x39997a,0x65c497,0x85d5a0,0xc8efa7],
  [0x697541,0x929e55,0xb7c35f,0xcacc70,0xfdec86],
  [0x286743,0x5ba446,0x85ca59,0x9dd365,0xdeea8d]
 ];
 const road=[0xba793e,0xe5ae60,0xf2c472,0xf8d185,0xffeabc];
 const stones=[0x24294f,0x363464,0x574f78,0x756288,0x977387,0xbf908c,0xe1a474];
 const petals=[0xff6b46,white,0xffea56,0xeaa5ff];
 const sample=(field,x,z)=>x<0||z<0||x>=W||z>=H?-80:field[(z*8+6)*stride+x*8+4];
 const biome=x=>min(5,max(0,1+floor((x-18)/24)));
 const pools=[[50,54,2.36,1.28],[37,21.5,1.64,1],[84.2,81.5,1.71,1],[49,11.5,1.46,.92]];
 const spans=[...gates.map(x=>[x,roadY(x),false]),...bridges.map(([x,z])=>[x,z,true])];
 const underDeck=(x,z)=>spans.some(([a,b,v])=>abs(x-a)<(v?1.9:3.54)&&abs(z-b)<(v?3.54:1.9));
 // The same cliff vertex is shared by both adjoining faces. Pull lower
 // layers back towards the island and carve an irregular floating keel.
 function strata(p){
  const [x,z]=p,a=round(x),b=round(z);
  const dx=sample(bank,a+1,b)-sample(bank,a-1,b),dz=sample(bank,a,b+1)-sample(bank,a,b-1);
  const k=max(30,hypot(dx,dz)),f=sin(x*.83+z*.52),q=cos(z*.99-x*.64);
  const u=dx/k,v=dz/k,r=.15*sin(5.19*x-1.56*z),s=.21*cos(3.41*z+.68*x);
  const cut=(d,y)=>[x+d*u,y,z+d*v];
  return [at(p),cut(-.035,-.21+.041*q),cut(.068,-.54+r),cut(.05+s,-1.27+.35*f+.13*q),
    cut(.47+r,-2.75+.43*f+.42*q+s),cut(1.13+s,-4.86+1.27*f+.71*q+3.1*r),cut(2.9,-5.56+.63*f+.78*q)]
 }
 function shore(m,a,b,g){
  const A=strata(a),B=strata(b),shade=floor(2.07*random());
  const colors=[g[2],g[0],stones[4+shade],stones[3+shade],stones[1+shade],stones[0]];
  for(let i=0;i<6;i++)quad(m,colors[i],A[i],A[i+1],B[i+1],B[i]);
  const dx=b[0]-a[0],dz=b[1]-a[1],length=hypot(dx,dz);
  if(length<.34||random()>.41)return;
  const nx=-dz/length,nz=dx/length;
  const x=(a[0]+b[0])*.5+.15*nx,z=(a[1]+b[1])*.5+.15*nz;
  // Hanging ivy catches the sunlight along the leading face of the turf.
  const n=2+floor(6*random());
  for(let j=0;j<n;j++){
   const y=-.12-.245*j,w=(j&1?-.2:.2)*(1-j/n*.56),h=.147+.17*random();
   tri(m,choice([g[1],g[2],g[4]]),[x-.043*dx,y+.07,z-.043*dz],[x+w*dx+.08*nx,y-.095,z+w*dz+.08*nz],[x,y-h,z])
  }
 }
 function patch(m,polygon,g){
  const a=polygon[0],s=clip(polygon,2,true);
  if(s.length<3)return;
  const x=a[0],z=a[1];
  const tint=sin(x*.74+z*.71)+cos(z*.87-x*.53)+.67*random(),shade=tint<-.93?1:tint>1.35?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];if(v[2]===0&&u[2]===0)shore(m,v,u,g)
  }
  surface(m,g[shade],clip(s,3,false));
  const path=clip(s,3,true);
  surface(m,road[shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],k=.097/max(.005,hypot(dx,dz));
   const side=p=>[p[0]+dz*k,Y+.003,p[1]-dx*k];
   quad(m,road[0],at(v,Y+.003),side(v),side(u),at(u,Y+.003))
  }
 }
 function flowers(m,u,v,g){
  const h=.148+random()*.157;
  for(let i=-1;i<=1;i++){
   tri(m,i?g[1]:g[4],[u-.065,.023,v],[u+.07,.023,v+.082],[u+.167*i,h*(i?.72:1),v+.12*i])
  }
  if(random()<.42){
   const c=choice(petals);
   disk(m,c,u,h,v,.137,.118,5);
   tri(m,c,[u-.13,h,v],[u+.04,h-.095,v],[u+.13,h+.075,v+.051]);
   mound(m,straw,u,h,v,.061,.073,.058,4)
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,max(-20,sample(bank,x,z))+2.5,sample(tread,x,z)+1.81]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  if(max(a[2],b[2],c[2],d[2])<0)continue;
  const m=tile(x,z),g=grass[biome(x)];
  // Use triangles inland for dappled grass. At the lip, march the four
  // corners together, except for a saddle where opposite
  // corners have the same sign and the diagonal must resolve connectivity.
  if(min(a[2],b[2],c[2],d[2])>0||
     (a[2]>0)===(c[2]>0)&&(b[2]>0)===(d[2]>0)&&(a[2]>0)!==(b[2]>0)||
     (a[3]>0)===(c[3]>0)&&(b[3]>0)===(d[3]>0)&&(a[3]>0)!==(b[3]>0)){
   if((x+z)&1){patch(m,[a,b,c],g);patch(m,[c,d,a],g)}else{patch(m,[b,c,d],g);patch(m,[d,a,b],g)}
  }else patch(m,[a,b,c,d],g);
  if(c[2]<7||underDeck(x,z)||pools.some(([u,v,w,d])=>abs(x-u)<w&&abs(z-v)<d))continue;
  const u=x+.55*(random()-.5),v=z+.55*(random()-.5);
  if(c[3]>0){
   if(random()<.52){
    const h=.039,w=.073+random()*.174;
    quad(m,random()<.65?road[4]:road[1],[u-w,h,v],[u-w+.027,h,v+.092],[u+w,h,v+.085],[u+w+.047,h,v])
   }
  }else if(random()<.51)flowers(m,u,v,g);
  else if(random()<.62){
    const w=.09+random()*.28;
    tri(m,g[4],[u-w,.037,v+.105],[u+w,.037,v-.06],[u+w*.52,.037,v-.082])
  }
 }
 // Local contact colour holds the groves against the ground. Restrict each
 // patch to the chart's bank, including the narrow lips next to a drop.
 for(const [x,z] of world.trees){
  const m=tile(x,z),g=grass[biome(x)],r=min(1.054,(sample(bank,x,z)+2)/16);
  disk(m,g[1],x+.14*r,.032,z-.137*r,r,r*.716,9);
  disk(m,g[0],x+.048,.037,z-.052,.52*r,.41*r,8)
 }
 // Each span has a three-tile clear width. The chain ends stop short of the
 // approaches, where players can step off the planks to either side.
 for(const [x,z,v] of spans){
  const m=tile(x,z),pt=(a,h,d=0)=>v?[x+d,h,z+a]:[x+a,h,z+d];
  const board=(a,b,c,d,h,col)=>{
   let p=pt(a,h,c),q=pt(a,h,d),r=pt(b,h,d),s=pt(b,h,c);
   if(v)quad(m,col,s,r,q,p);else quad(m,col,p,q,r,s)
  };
  girder(m,pt(-3.48,-.113),pt(3.48,-.113),1.732,rope,rope,.152);
  for(let j=-8;j<=8;j++){
   const a=.41*j;
   board(a-.19,a+.19,-1.74,1.74,.046,choice([0xb46a3b,0xc67b44,0xd5864a,0xd78d4c]));
   board(a-.174,a-.128,-1.74,1.74,.05,straw);
   for(const i of both){
    board(a-.06,a+.06,1.461*i-.056,1.461*i+.056,.052,navy);
    if(random()<.65)board(a+.034,a+.082,.31*i-.17,.31*i+.5,.051,0xffb85d)
   }
  }
  for(const i of both){
   const q=1.686*i,point=n=>pt(n*.462,.529+.0126*n*n,q);
   girder(m,pt(-3.36,-.24,q),pt(3.36,-.24,q),.091,navy,brass);
   for(let k=-6;k<6;k++){
    const a=point(k),b=point(k+1);
    girder(m,a,b,.041,rope,0xf5b253,.049);
    if(k%2)girder(m,a,pt(k*.462,-.16,q),.032,rope,0xae653e)
   }
   for(const sign of both){
    const [u,,w]=point(6*sign);
    rod(m,rope,u,-.86,w,.138,1.83,.125,6);
    rod(m,navy,u,.68,w,.159,.126,.159,6);
    rod(m,brass,u,.948,w,.156,.08,.156,6);
    mound(m,straw,u,1.028,w,.149,.084,.149,6)
   }
  }
 }
 // The spring, lily pond, star pool and the Cloud Well are in the survey's
 // blocked cells. Keep a clear strip in front of each for the interaction.
 for(const [x,z,w,d] of pools){
  const m=tile(x,z),g=grass[biome(x)];
  let j=0;
  for(const col of [g[0],0x2c6678,0x167e9e,0x12b3c5,0x37d4d5,0x8df7df]){
   const f=1.11-j*.102;
   disk(m,col,x,.044+j*.006,z,w*f,d*f,18);j++
  }
  for(let k=0;k<24;k++){
   const a=k*tau/24,u=x+1.009*w*sin(a),v=z+d*cos(a),r=.13+.144*random();
   crown(m,k%4===1?0x657793:0x99a5bd,u,.034,v,r+.045,r*.951,5);
   if(k%3===1)flowers(m,u+.058,v,g);
   if(k%9===3){
    const p=x+w*.701*sin(a),q=z+d*.714*cos(a);
    disk(m,g[1],p,.078,q,.177,.123,7);mound(m,0xff9890,p,.082,q,.087,.113,.08,5)
   }
   const rr=.78*random(),p=x+w*rr*sin(a),q=z+d*rr*cos(a);
   tri(glints,k%3?white:0xc1fff7,[p-.14,.083,q],[p-.1,.083,q+.043],[p+.17,.083,q-.011])
  }
 }
 // Twin channels spill over the cliffs flanking the lens lab. Use the
 // camera's cutaway test for the whole stream including moving glints.
 const streams=[];
 for(const x of [50,58]){
  const z=22,jets=sheet();
  for(let i=-2;i<=2;i++){
   const h=3.22-.54*i+.257*cos(7.72*i);
   rod(jets,stones[2+(i+2)%3],.021*i,-.12,i*.86,.65,h+.12,.535,7);
   rod(jets,0x29766b,.021*i,h-.159,i*.86,.561,.221,.563,7);
   crown(jets,0x71bf58,.021*i,h+.043,i*.86,.581,.277,6);

  }
  for(let j=-4;j<=4;j++){
   const u=.124*j,top=3.741-.106*abs(j),end=2.515+.11*cos(j*4.1);
   const c=choice([0x13b9e1,0x4de0e8,0x1da1dd,0x83f7ee]);
   const point=(v,k,s=0)=>[u+v,top-k*(top-.08),end-.575*(1-k)**2+s];
   for(let k=0;k<4;k++){
    const a=k*.25,b=a+.25;
    quad(jets,c,point(-.092,a),point(-.092,b),point(.092,b),point(.092,a));
    quad(jets,0x9dfff8,point(-.058,a,.015),point(-.058,b,.015),point(-.023,b,.015),point(-.023,a,.015))
   }
   crown(jets,j%2?white:0xabffff,u,.038,end,.224,.236+.182*random(),6);
   const idx=spray.v.length/3;
   tri(spray,white,[0,0,0],[0,0,0],[0,0,0]);
   streams.push({x:x+u,z:z+end,top,idx,phase:random()})
  }
  const obj=landmark(shape([jets]),x,z,1.48,5.06,4.95);
  for(const stream of streams.slice(-9))stream.obj=obj
 }
 // Unreachable satellite isles carry the wind and water out into the blue.
 // Most sit at the horizon. The smaller shards are well below the bridges.
 function islet(m,x,y,z,r,p){
  const g=grass[p],n=r<2?5:7,h=r*(1.1+random()*.92)+1.03;
  const point=(i,d,v)=>[x+r*d*sin(i*tau/n),y+v,z+r*d*cos(i*tau/n)];
  const edge=i=>point(i,.761+.136*cos(i*tau*2/n),-h*(.37+.078*sin(i*tau*3/n)));
  const foot=[x-.203*r,y-h,z+.097*r];
  for(let i=0;i<n;i++){
   tri(m,g[2],point(i,1,0),point(i+1,1,0),[x,y,z]);
   quad(m,g[0],point(i,1,0),point(i,.986,-.32),point(i+1,.986,-.32),point(i+1,1,0));
   quad(m,choice(stones.slice(2,6)),point(i,.986,-.32),edge(i),edge(i+1),point(i+1,.986,-.32));
   tri(m,choice(stones.slice(0,3)),edge(i),foot,edge(i+1))
  }
  if(r<1.16)return;
  // Broken rock, grassy mounds and an occasional grove vary the silhouettes.
  const treeCount=r<2?0:1+floor(random()*3);
  if(!treeCount){
    mound(m,g[3],x,y,z,r*.81,r*.43,r*.82,6,r*.17);
    mound(m,g[1],x-r*.32,y,z+r*.09,r*.43,r*.68,r*.36,5,-r*.16)
  }
  for(let i=0;i<treeCount;i++){
   const u=x+.53*r*(i-(treeCount-1)*.5),v=z+r*.167*sin(i*17),w=r*(.24+.135*random())*(i?.97:1.24);
   const h=w*(.61+.93*random());
   rod(m,rope,u,y,v,.17,h,.097,4);
   crown(m,g[0],u,y+h*.81,v,w,w*.94,5);
   mound(m,g[3],u,y+h*.81+w*.33,v,w*.846,w*.953,w*.852,6,w*.112)
  }
  if(r>3.16&&random()<.52){
   const f=z+r+.14;
   disk(m,0x4cdeeb,x,y+.031,z+r*.716,r*.3,r*.39,8);
   for(let j=-2;j<=2;j++){
    const u=x+.167*j,d=f+.141*cos(j*2.25);
    quad(m,j%2?0x59e5f7:0x99fff4,[u-.087,y+.057,d],[u+.087,y+.057,d],
      [u+.62,-11.6,d+1.07],[u+.39,-11.6,d+1.07])
   }
  }
 }
 for(let k=0;k<13;k++)for(const sign of both){
  const x=k*12-8+random()*5,z=k*8.2-5+random()*5;
  const a=63+sign*(82+random()*21),b=47+sign*(61+random()*19);
  islet(tile(a,z),a,random()*11,z,2.17+random()*4.29,k%6);
  islet(tile(x,b),x,random()*10,b,2.16+random()*4.33,k%6)
 }
 const near=[];
 for(let k=0;k<395;k++){
  const x=floor(random()*132),z=floor(random()*93);
  if(sample(bank,x,z)>-118||near.some(([a,b])=>abs(x-a)<7&&abs(z-b)<7))continue;
  near.push([x,z]);
  islet(tile(x,z),x,-4.57+3.35*random(),z,.67+random()*1.57,biome(x))
 }
 // The lowest layer patches gaps beneath drifting cumulus clusters.
 const haze=sheet(),banks=sheet();
 quad(haze,0x87cbed,[-75,-11.35,-72],[-75,-11.35,166],[193,-11.35,166],[193,-11.35,-72]);
 function puff(m,x,y,z,w,h,d,lo,hi,n=6,round=false){
  const edge=(i,f,s)=>[x+w*f*sin(i*tau/n),y+h*s,z+d*f*cos(i*tau/n)];
  for(let i=0;i<n;i++){
   quad(m,lo,edge(i,1,0),edge(i+1,1,0),edge(i+1,.673,.68),edge(i,.673,.68));
   if(round){
    quad(m,hi,edge(i,.673,.68),edge(i+1,.673,.68),edge(i+1,.352,.91),edge(i,.352,.91));
    tri(m,hi,edge(i,.352,.91),edge(i+1,.352,.91),[x,y+h,z])
   }else tri(m,hi,edge(i,.673,.68),edge(i+1,.673,.68),[x-.118*w,y+h,z+.09*d])
  }
 }
 for(let i=-2;i<=15;i++)for(let j=-2;j<=12;j++){
  const x=i*9.93+random()*6,z=j*9.46+random()*6,y=-11.62+.77*random(),r=4.94+random()*3.41;
  const c=choice([0xc9f3ff,0xd3f9ff,0xeafffb]);
  puff(banks,x,y,z,r,r*.564,r*.805,0x9ad9f3,c,7);
  puff(banks,x+r*.487,y,z+r*.296,r*.744,r*.604,r*.67,0xb7eaff,white,6)
 }
 // Camera-centred sky. Horizon clouds have a bright upper face and a
 // broad blue underside. Colour bands also work on the software renderer.
 const vault=sheet(),stops=[
   [-1,0x8bccef],[-.17,0x92d3fa],[-.03,0xc8f6ff],[.027,0xcef7ff],
   [.105,0x9be3ff],[.23,0x64c7fc],[.39,0x2da3ef],[.72,0x157cd9],[2,0x235bc5]
 ];
 const rim=(a,k)=>[83*sin(a),83*k,83*cos(a)];
 for(let i=0;i<24;i++){
  const a=i*tau/24,b=(i+1)*tau/24;
  for(let j=1;j<stops.length;j++){
   const [v,c]=stops[j-1],[u,d]=stops[j];
   const lo=new T.Color(c),hi=new T.Color(d);
   const n=j<2||j>7?1:8;
   for(let k=0;k<n;k++){
    const l=v+k*(u-v)/n,h=l+(u-v)/n;
    const col=lo.clone().lerp(hi,k/n).toArray(),top=lo.clone().lerp(hi,(k+1)/n).toArray();
    vault.v.push(...rim(a,l),...rim(a,h),...rim(b,h),...rim(a,l),...rim(b,h),...rim(b,l));
    vault.c.push(...col,...top,...top,...col,...top,...col)
   }
  }
 }
 for(let j=0;j<19;j++){
  const a=tau*j/19,t=59+random()*6,y=-4.15+random()*5.91,w=4.2+6.51*random();
  for(let k=-2;k<=2;k++){
   const u=a+k*.071,s=w*(k===0?1:.39+.37*random());
   const x=t*sin(u),z=t*cos(u),v=y+.95*sin(j*k*7.92);
   puff(vault,x,v,z,s,s*.781,s,0xe2faff,0xfffeed,8,true);
   mound(vault,0xaccfe9,x,v,z,s,-s*.227,s,7)
  }
 }
 for(let i=0;i<34;i++){
   const angle=random()*tau,y=4.13+random()*15.6,w=2+random()*9,r=.123+random()*.655;
   const pt=(u,v)=>[64*sin(angle)+u*cos(angle),y+v,64*cos(angle)-u*sin(angle)];
   quad(vault,i%2?0xb8edff:0xd1f1ff,pt(-w,0),pt(-w*.23,r*.886),pt(w,r*.3),pt(w*.12,-r*.53))
 }
 // A warm disc above the west wind.
 const angle=-2.16,cx=45*sin(angle),cz=45*cos(angle);
 for(const [d,c,l] of [[3.58,0xfff4b5,1],[2.82,0xfffdeb,.986]]){
  const p=i=>[l*cx+d*sin(i*tau/24)*cos(angle),9*l+d*cos(i*tau/24),l*cz-d*sin(i*tau/24)*sin(angle)];
  for(let i=1;i<23;i++)tri(vault,c,p(0),p(i),p(i+1))
 }
 const petals3=sheet(),seeds=[];
 for(let i=0;i<158;i++){
  seeds.push([random()*27,random()*8,random()*27,random(),.035+.048*random()]);
  tri(petals3,i%3?white:choice(petals),[0,0,0],[0,0,0],[0,0,0])
 }
 base.add(shape([...pieces.values()]));pieces.clear();
 const sky=shape([vault],true),mist=shape([banks],true),water=shape([glints],true),flow=shape([spray],true),drift=shape([petals3],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(sky,shape([haze],true),mist,water,flow,drift);
 flow.geometry.boundingSphere=new T.Sphere(new T.Vector3(54,2,24),7);
 drift.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),23);
 const stream=flow.geometry.attributes.position,toss=drift.geometry.attributes.position;
 // Flight 07's silhouette is projected onto turf and bridge planks. Divide
 // the envelope, tail fins, cabin and propellers into thin vertical spans.
 // A crossing outside a shelf leaves no floating shadow over open sky.
 const slices=[],pitch=.065;
 for(let k=0;k<124;k++){
  const x=(k-62)*pitch;
  function bar(l,r,top,bottom){
   if(x>=l&&x<r)slices.push([x,top,bottom])
  }
  const u=(x-.44)/3.5;
  if(abs(u)<1){
   const r=1.428*Math.sqrt(1-u*u);
   bar(-4,4,-r,r)
  }
  if(x<-1.6)bar(-3.61,-1.61,-1.548+.618*(x+3.61),1.545-.65*(x+3.61));
  bar(-3.985,-3.81,-.583,.602);bar(-3.886,-2.77,-.101,.098);
  for(const p of [-1.56,-.39,.79,1.96])bar(p,p+.133,1.09,1.889);
  bar(-1.84,2.29,1.831,2.041);
  if(x>=-1.57&&x<2.08){
   bar(-1.57,2.08,2.024,2.306-.32*max(0,abs(x-.25)-1.306))
  }
  bar(-2.22,-1.75,1.85,1.97);bar(-2.29,-2.133,1.57,2.184)
 }
 // Merge spans within each column for even opacity.
 const columns=[];
 slices.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
 for(const [x,u,v] of slices){
  const last=columns[columns.length-1];
  if(last&&last[0]===x&&u<=last[2])last[2]=max(v,last[2]);
  else columns.push([x,u,v])
 }
 // Stay below the fallback renderer's static range-culling threshold
 // (3,200 vertices). Unlike terrain, this mesh crosses the whole chart.
 const ghostGeo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(512*18),3);
 ghostGeo.setAttribute('position',positions);
 const liner=new T.Mesh(ghostGeo,new T.MeshBasicMaterial({color:0x152347,transparent:true,opacity:.453,depthWrite:false,side:T.DoubleSide}));
 ghostGeo.boundingSphere=new T.Sphere(new T.Vector3(64,0,47),90);
 liner.frustumCulled=false;liner.visible=false;dynamic.add(liner);
 function shadow(x,z,partial){
  let n=0;
  const left=x-4.1,right=x+4.1,top=z-1.7,bottom=z+2.42;
  const decks=spans.filter(([a,b])=>a>left-4&&a<right+4&&b>top-4&&b<bottom+4);
  for(const [i,u,v] of columns){
   const a=x+i,b=a+pitch;
   let start=null;
   for(let j=u;j<v+pitch;j+=pitch){
    const q=z+j;
    const ground=j<v&&a>=0&&a<W&&q>=0&&q<H&&(bank[floor(q*8+6)*stride+floor(a*8+4)]>3||
      decks.some(([d,e,k])=>abs(a-d)<(k?1.73:3.47)&&abs(q-e)<(k?3.47:1.73)));
    if(ground&&start===null)start=q;
    if(!ground&&start!==null&&n+6<=positions.count){
     positions.setXYZ(n++,a,.083,start);positions.setXYZ(n++,a,.083,q);positions.setXYZ(n++,b,.083,q);
     positions.setXYZ(n++,a,.083,start);positions.setXYZ(n++,b,.083,q);positions.setXYZ(n++,b,.083,start);
     start=null
    }
   }
  }
  positions.needsUpdate=true;ghostGeo.setDrawRange(0,n);
  // The fallback renderer consumes complete buffers.
  positions.array.fill(0,n*3);
  liner.visible=n>0;liner.material.opacity=partial ? .307 : .492
 }
 const wrap=(x,m)=>((x%m)+m)%m;
 let previous=0,wind=0;
 return function update(t,progress,cam,film){
  const phase=progress.roads.cloud.step||0;
  // A solved mill reverses the wind across the valley. Integrate the drift
  // so the petals do not jump when the player turns the blades.
  wind+=min(.11,max(0,t-previous))*(phase>=2?1:-1);previous=t;
  mist.position.set(2.37*sin(.17*wind),.279*sin(.47*t),1.19*cos(.21*wind));
  water.position.set(.112*sin(1.66*t),.0027*cos(2.1*t),.063*cos(1.51*t));
  for(const {x,z,top,idx:i,phase,obj} of streams){
   const u=(phase+.897*t)%1,f=.021+u*.805;
   const y=obj?.visible===false?-22:top-f*(top-.08),v=z-.575*(1-f)**2+.051;
   stream.setXYZ(i,x-.041,y,v);stream.setXYZ(i+1,x+.041,y,v);stream.setXYZ(i+2,x-.021,y-.463,v+.146*(1-f))
  }
  stream.needsUpdate=true;
  if(!cam?.position)return;
  const {x:cx,y:cy,z:cz}=cam.position;
  liner.visible=false;
  if(film?.page==='shadow'){
   const offset=t===0?0:(wrap((film.age||0)+2,6)-3)*3.5;
   shadow(10+offset,46.51+.113*offset,false)
  }else if(t>0&&phase>0&&phase<8&&!film){
   const f=(t/17.8+.09)%1;
   if(f<.24){
    const x=typeof player!=='undefined'?player.x:cx,z=typeof player!=='undefined'?player.y:cz;
    const d=f/.24-.5;
    shadow(x+32*d,z+5.7*d,true)
   }
  }
  sky.position.copy(cam.position);drift.position.copy(cam.position);
  for(let i=0;i<seeds.length;i++){
   const [a,b,c,s,w]=seeds[i],j=i*3;
   const x=wrap(a+2.13*wind+.411*sin(2.53*t+s*19)-cx,27)-13.5;
   const z=wrap(c+t*.28+.39*cos(1.42*t+s*27)-cz,27)-13.5;
   const y=b+.719*sin(t*1.78+s*31)-cy-.66;
   if(x*x+y*y+z*z<8.2){
    toss.setXYZ(j,0,-20,0);toss.setXYZ(j+1,0,-20,0);toss.setXYZ(j+2,0,-20,0);
    continue
   }
   const d=w*cos(t*4.61+s*23),v=w*sin(t*4.61+s*23);
   toss.setXYZ(j,x-w,y,z-v);toss.setXYZ(j+1,x+w,y+d,z);toss.setXYZ(j+2,x,y-d,z+v)
  }
  toss.needsUpdate=true
 }
};
;

// cloud-props.js
// Cloudwalk · Weather instruments, detection stations and moorings.
// The original survey owns collisions, progression and the positions of trees.
window.makeCloudProps=function(base,helper){
 'use strict';
 const {world,batch,dynamic,landmark}=helper;
 const T=window.THREE,{sin,cos,abs,sqrt,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x253051,slate=0x445881,steel=0x7895ad,pale=0xc9e0e2,ivory=0xfff3d2,white=0xfffefa,
  shade=0x623548,wood=0x964d34,oak=0xc4733c,honey=0xeea056,gold=0xffbf32,sun=0xffed78,red=0xb83043,coral=0xfc5b3a,
  pine=0x146554,leaf=0x4cac55,lime=0xaff075,teal=0x135c70,sea=0x19a9c1,ice=0x83f4e7;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function piece(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),orb=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,cut,c,...args);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function tube(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return piece(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 function disc(g,c,x,y,z,r,h=.05){return tube(g,c,x,y,z,r,h,1,12).rotateX(PI/2)}
 function sail(g,c,...pts){
  const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));mesh.computeVertexNormals();
  return piece(g,mesh,c,0,0,0)
 }
 function animate(g,x,y,z,owner,fn){
  const m=batch(g);m.position.set(x,y,z);dynamic.add(m);
  updates.push((t,p,cam,w,film,roads)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,cam,w,film,roads)
  });
  return m
 }
 function deck(x,z,w,d){
  const g=group(base,x,0,z),n=Math.ceil(d/.47);
  box(g,shade,0,-.125,0,w+.08,.31,d+.08);
  for(let k=0;k<n;k++)box(g,k%3?oak:honey,0,.046,d*((k+.5)/n-.5),w,.032,d/n-.025);
  for(const s of both)box(g,wood,s*(w/2-.13),.055,0,.15,.036,d)
 }
 function rose(x,z,r,h=.079){
  const g=group(base,x,h,z);g.scale.y=.43;
  for(const [s,c,y] of [[1,ink,0],[.92,gold,.013],[.82,wood,.026],[.76,teal,.039]])tube(g,c,0,y,0,r*s,.012,1,16);
  for(let j=0;j<8;j++){
   const f=group(g);f.rotation.y=j*tau/8;
   const a=[-.126*r,.051,0],b=[0,.052,-(j%2?.51:.85)*r],d=[0,.093,0],e=[.126*r,.051,0];
   sail(f,j===0?coral:j%2?honey:white,a,d,b);sail(f,j===0?red:j%2?oak:ivory,d,e,b)
  }
  tube(g,sun,0,.089,0,.14*r,.033)
 }
 function lamp(g,x,y,z,r=.19,c=sun){
  tube(g,ink,x,y-r,z,r*1.35,.58*r);tube(g,c,x,y,z,r,1.66*r);
  tube(g,teal,x,y+1.071*r,z,1.47*r,.95*r,.38);gem(g,gold,x,y+r*1.67,z,r*.42)
 }
 function mast(g,x,y,z,h){
  box(g,wood,x,y+h/2,z,.153,h,.153);
  box(g,shade,x,y+.18,z,.274,.36,.274);box(g,gold,x,y+.34,z,.286,.062,.286);lamp(g,x,y+h,z)
 }
 function crate(g,x,y,z,r=.94){
  box(g,wood,x,y+r*.5,z,r,r,r);
  for(const s of both){
   box(g,oak,x,y+r*.5,z+.5*s*r,r*.85,r*.85,.041);
   for(const q of both)beam(g,honey,x-.4*r,y+r*(.5+.4*q),z+.55*s*r,x+.4*r,y+r*(.5-.4*q),z+.55*s*r,.082,.042);
   box(g,honey,x,y+(.5+s*.421)*r,z,1.04*r,.112,1.06*r)
  }
 }
 function pole(g,x,y,z,h){
  tube(g,ink,x,y+h*.5,z,.063,h,.69,5);gem(g,gold,x,y+h,z,.107,.169,.107)
 }
 function flag(x,y,z,c,owner,s=1){
  const f=group();f.scale.set(s,.91,1);
  sail(f,c,[0,0,0],[0,-.697,0],[.66,-.328,.081],[0,0,0],[.66,-.328,.081],[1.51,-.172,0],[0,-.697,0],[1.29,-.679,0],[.66,-.328,.081]);
  beam(f,white,.17,-.057,.029,.17,-.659,.029,.102,.049);
  animate(f,x,y-.097,z,owner,(m,t)=>{m.rotation.y=.19*sin(t*3.1+x)+.09*sin(5*t+z);m.rotation.z=.071*cos(t*3.7+x)})
 }
 function signal(x,y,z,owner,n,r=.135){
  for(const c of [coral,ice]){
   const g=group();orb(g,c,0,0,0,r);
   animate(g,x,y,z,owner,(m,t,p)=>{m.visible=(p.step>=n)===(c===ice);m.scale.setScalar(c===ice?1:.93+.23*sin(t*5))})
  }
 }
 // Dockside arrivals board. A lit mechanical 07 and a blank slot mark the lost flight.
 {
  deck(10,34.1,7.2,3.1);
  const g=group();
  for(const s of both){
   box(g,wood,2.66*s,2,0,.253,4,.31);box(g,slate,2.66*s,.371,0,.444,.74,.45);
   box(g,gold,2.66*s,.716,0,.45,.102,.458);pole(g,2.66*s,3.9,0,1.35)
  }
  box(g,shade,0,2.096,0,5.64,3.057,.366);
  for(const s of both){
   const face=group(g,0,0,.185*s);if(s<0)face.rotation.y=PI;
   box(face,honey,0,2.1,.03,5.4,2.846,.078);box(face,ink,0,2.1,.067,5.172,2.625,.048);
   box(face,teal,0,3.073,.096,4.97,.507,.029);
   for(const q of both){
    beam(face,ice,.09*q,3.081,.118,1.42*q,3.211,.118,.087);
    beam(face,ice,.09*q,2.971,.118,.89*q,3.023,.118,.068)
   }
   gem(face,gold,0,3.08,.128,.16,.227,.079);
   for(let k=0;k<3;k++){
    const y=2.449-.602*k;
    box(face,slate,0,y-.29,.12,4.887,.032,.043);
    if(k===1){
     for(const v of both){
      box(face,gold,-2.22+v*.113,y,.13,.066,.39,.048);
      box(face,gold,-2.22,y+v*.17,.13,.27,.071,.048)
     }
     box(face,gold,-1.85,y+.17,.13,.275,.074,.05);beam(face,gold,-1.73,y+.191,.13,-1.921,y-.21,.13,.073,.053);
     for(let j=0;j<6;j++)box(face,honey,-1.25+.49*j,y,.13,.254,.057,.07)
    }else{
     for(let j=0;j<16;j++)if(j!==3&&j!==11)box(face,ivory,-2.272+.247*j,y,.129,.143,j%4?.23:.15,.053)
    }
    box(face,k===1?coral:ice,2.07,y,.13,.524,.145,.04)
   }
  }
  box(g,red,0,3.735,0,6.374,.234,1.12);
  for(let j=-5;j<=5;j++)box(g,j%2?coral:ivory,.564*j,3.807,0,.564,.204,1.19);
  const m=landmark(g,10,34.18,6.37,1.12,5.28);
  for(const s of both)flag(10+2.66*s,5.25,34.18,s>0?sea:coral,m);
  signal(12.07,1.847,34.36,m,1);
  const f=group();crate(f,0,.069,0,.837);landmark(f,7,35,.95,.97,.96);
  const a=group();mast(a,0,0,0,2.37);landmark(a,13,35,.46,.46,2.7)
 }
 // Windmill. The rotor catches the wind once the vanes have been aligned.
 {
  const g=group();
  tube(g,slate,0,.25,0,2.38,.5,1,12);tube(g,ivory,0,2.61,0,2.25,4.54,.69,12);
  tube(g,wood,0,3.59,0,2.18,.214,1,12);tube(g,honey,0,3.748,0,2.19,.113,1,12);
  for(let j=0;j<12;j++){
   const f=group(g);f.rotation.y=j*tau/12;
   if(j){
    box(f,teal,0,2.56,1.855,.557,.88,.142);box(f,sea,0,2.567,1.936,.411,.697,.043);
    box(f,ice,0,2.692,1.96,.366,.302,.024);box(f,honey,0,2.048,1.917,.793,.139,.263)
   }
   beam(f,oak,0,3.54,2.051,0,3.013,1.84,.127)
  }
  box(g,wood,0,.954,2.107,1.15,1.886,.236);box(g,oak,0,.923,2.238,.879,1.602,.041);
  box(g,shade,0,.943,2.289,.074,1.731,.05);orb(g,gold,.31,.961,2.321,.091);
  for(let j=0;j<5;j++)tube(g,j%2?red:coral,0,4.938+.399*j,0,2.23-.411*j,.426,.36/(5.63-j)+.68-j*.074,12);
  tube(g,gold,0,6.894,0,.414,.275,.62);pole(g,0,6.95,0,1.46);
  for(const s of both){
   box(g,wood,s*1.485,.282,1.793,.97,.563,.64);
   for(let k=0;k<4;k++){
    orb(g,leaf,s*1.485+(k-1.5)*.225,.652,1.798,.265,.233,.298);
    orb(g,k%2?white:coral,s*1.485+(k-1.5)*.214,.841,1.838,.104)
   }
  }
  disc(g,wood,0,4.65,1.886,.377,.577);
  const body=landmark(g,29,19,4.74,4.74,8.42);flag(29,8.41,19,coral,body);
  const f=group();
  for(let j=0;j<4;j++){
   const vane=group(f);vane.rotation.z=j*PI/2;
   box(vane,shade,0,1.654,0,.144,3.297,.154);
   box(vane,honey,.017,1.737,.079,.081,3.054,.049);
   box(vane,ivory,.371,2.162,-.018,.651,2.245,.095);
   for(let k=0;k<4;k++)box(vane,k===3?coral:oak,.373,1.168+.646*k,.023,.705,k===3?.246:.061,.132);
   box(vane,oak,.696,2.132,.029,.086,2.273,.115)
  }
  disc(f,teal,0,0,0,.451,.296);disc(f,gold,0,0,.165,.325,.149);disc(f,sun,0,0,.253,.155,.088);
  let a=.551,last=0;
  animate(f,29,4.65,21.15,body,(m,t,p)=>{if(t!==0)a+=min(.12,max(0,t-last))*(p.step<2?.19:1.18);last=t;m.rotation.z=a})
 }
 // Paired laboratories. Turquoise glass focuses light, violet glass collects sound.
 function observatory(x,z,lens){
  const g=group(),tint=lens?teal:0x51376f,glow=lens?ice:0xffc7f6,glass=lens?sea:0x965bbf;
  tube(g,slate,0,.271,0,2.53,.554,1,16);tube(g,steel,0,1.74,0,2.411,2.43,1,16);
  for(let k=0;k<16;k++){
   const f=group(g);f.rotation.y=tau*k/16;
   if(k>0){
    box(f,tint,0,1.686,2.37,.784,1.291,.114);
    for(let n=0;n<3;n++)box(f,n===0?glass:glow,0,1.299+.397*n,2.436,.598,.224,.066);
    box(f,white,0,2.41,2.353,.904,.126,.313)
   }
   box(f,slate,.435,1.687,2.32,.101,2.233,.124)
  }
  box(g,pale,0,1.151,2.324,1.435,2.31,.207);box(g,tint,0,1.012,2.445,1.131,2.067,.085);
  for(const s of both){
   box(g,glass,.27*s,1.322,2.501,.48,1.133,.078);box(g,glow,.27*s,1.604,2.551,.48,.349,.026);
   box(g,pale,.139*s,1.013,2.566,.07,.349,.085);
   const a=2.87*s;tube(g,slate,a,1.255,0,.557,2.51);
   for(let j=0;j<4;j++)tube(g,pale,a,.284+.643*j,0,.597,.171);
   tube(g,tint,a,2.537,0,.618,.225,.64);tube(g,glow,a,2.847,0,.308,.451);
   tube(g,steel,a,3.211,0,.415,.277,.692);beam(g,ink,a,3.34,0,s*1.682,4.363,0,.101)
  }
  tube(g,slate,0,2.883,0,2.76,.337,1,16);
  tube(g,white,0,3.08,0,2.764,.153,1,16);
  tube(g,tint,0,3.206,0,2.493,.166,1,16);
  const radius=k=>sqrt(max(.001,1-k*k/36))*2.301;
  for(let k=0;k<6;k++){
   tube(g,k===5?tint:glass,0,3.461+.38*k,0,radius(k),.387,radius(k+1)/radius(k),16);
   for(let j=0;j<8;j++){
    const a=j*tau/8,u=radius(k)*cos(a),v=radius(k)*sin(a);
    beam(g,pale,u,3.271+.38*k,v,radius(k+1)*cos(a),3.651+.38*k,radius(k+1)*sin(a),.082)
   }
  }
  tube(g,tint,0,5.463,0,.648,.253);tube(g,slate,0,5.651,0,.367,.356);
  const m=landmark(g,x,z,6.895,5.23,7.763);
  for(const s of both)signal(x+s*2.865,3.361,z,m,lens?4:6,.155);
  const f=group();
  if(lens){
   const scope=group(f);scope.rotation.z=-.478;
   for(const [c,u,r,l] of [[slate,.03,.413,1.979],[teal,-1.362,.498,1.193],[steel,-2.519,.598,1.2],[ink,-3.069,.735,.341],
    [glass,-3.251,.596,.081],[glow,-3.302,.441,.031],[ink,1.232,.25,.459]]){
    tube(scope,c,u,0,0,r,l,1,12).rotation.z=PI/2
   }
   for(const u of [.837,-.912,-2.01,-2.915])tube(scope,gold,u,0,0,u>0?.481:u> -1?.55:.641,.164,1,12).rotation.z=PI/2;
   orb(f,slate,0,-.214,0,.467);disc(f,gold,0,-.214,.38,.224,.148)
  }else{
   const dish=group(f,.414,.382,0);dish.rotation.z=-.784;
   tube(dish,slate,0,0,0,.328,.672,4.49,16);tube(dish,pale,0,.363,0,1.51,.123,1,16);
   tube(dish,glass,0,.467,0,1.341,.128,.763,16);tube(dish,tint,0,.531,0,.779,.127,1,16);
   for(let j=0;j<6;j++){
    const a=tau*j/6;
    beam(dish,pale,1.398*cos(a),.425,1.398*sin(a),0,.695,0,.062)
   }
   for(const s of both)beam(dish,slate,s*.879,.532,0,0,1.478,0,.061);
   tube(dish,gold,0,1.433,0,.142,.387,1.16);orb(dish,glow,0,1.692,0,.174);
   tube(f,slate,0,.072,0,.226,.952)
  }
  animate(f,x,5.83,z,m,(o,t,p)=>{o.rotation.y=(lens?.483:-.447)+sin(.642*t)*(p.step>=(lens?4:6)?.055:.335)})
 }
 observatory(54,23,true);observatory(79,69,false);
 // Gold Loop and Crosswind. Each training wing has a central keel and split, tensioned sails.
 function flightPad(x,z,side){
  deck(x,z,7.02,4.86);rose(x,z,1.37);
  for(const s of both){
   const g=group();pole(g,0,0,0,2.726);
   const m=landmark(g,x+s*3.394,z-2.22,.421,.421,2.91);flag(x+s*3.394,2.726,z-2.22,s===side?coral:sea,m);
   const f=group();mast(f,0,0,0,1.073);landmark(f,x+s*3.394,z+2.404,.43,.43,1.443);
   for(const q of both)beam(base,ivory,x+s*2.191+.279*side,.095,z,x+s*2.191-.264*side,.095,z+q*.566,.119,.027)
  }
  for(const s of both){
   const rack=group();
   box(rack,shade,0,1.413,0,.15,2.826,.135);box(rack,honey,0,.226,0,.229,.452,.232);
   box(rack,gold,0,2.828,0,.215,.135,.206);
   landmark(rack,x+.5*side+1.5*s,z-1.521,.343,.315,2.923)
  }
  const g=group(),wing=group(g,.5*side);wing.rotation.y=.129*side;wing.rotation.x=.624;
  for(const s of both){
   const a=[0,.326,.81],b=[2.251*s,-.24,-.77],c=[1.404*s,-.079,-.592],d=[1.063*s,-.025,-.676],e=[0,.164,-.46];
   sail(wing,s<0?gold:coral,a,b,c,a,d,e);sail(wing,white,a,c,d);
   beam(wing,ink,...a,...b,.077);beam(wing,honey,...a,...c,.054);
   beam(wing,steel,s*.693,.163,.187,s*.52,-.923,.055,.065)
  }
  beam(wing,ink,-.56,-.919,.053,.56,-.919,.053,.092);
  beam(wing,pale,0,.167,-.929,0,.346,.963,.101);gem(wing,teal,0,.347,.883,.162,.131,.341);
  const m=landmark(g,x,z-1.513,5.731,1.918,3.625);
  m.geometry.translate(-x,0,-z+1.513);m.position.set(x,2.874,z-1.513);
  updates.push((t)=>{m.rotation.z=.031*sin(2.6*t+x);m.position.y=2.876+.036*cos(2*t+.472*x)})
 }
 flightPad(31,66,-1);flightPad(76,33,1);
 for(const [x,z] of [[36,40],[75,72]]){
  tube(base,oak,x,.052,z,1.092,.055,1,16);tube(base,ivory,x,.091,z,.99,.024,1,16);tube(base,0xe5aa54,x,.115,z,.87,.024,1,16);
  for(const k of both)for(const s of both)beam(base,ivory,x+s*.487,.129,z+.306*k+.191,x,.129,z+.306*k-.22,.142,.042)
 }
 // Latticed signal buoys, the cargo crane and East Watch.
 function tower(x,z,h,canopy=false){
  const g=group();
  for(const a of both)for(const b of both){
   box(g,wood,a*.978,h*.5,b*.971,.196,h,.196);box(g,slate,a*.978,.238,b*.971,.397,.476,.396)
  }
  for(const s of both)for(let j=1;j<=h;j++){
   beam(g,oak,-.966*s,j-1,.969,.966*s,j,.969,.121);
   beam(g,honey,.976,j-1,.966*s,.976,j,-.966*s,.11);
   beam(g,oak,-.966*s,j-1,-.969,.966*s,j,-.969,.121);
   beam(g,honey,-.976,j-1,.966*s,-.976,j,-.966*s,.11)
  }
  box(g,shade,0,h,0,2.848,.287,2.845);box(g,honey,0,h+.154,0,2.926,.111,2.913);
  if(canopy){
   box(g,ivory,0,h+1.213,0,2.42,2.08,2.426);
   for(let j=0;j<4;j++){
    const f=group(g);f.rotation.y=PI*.5*j;
    box(f,teal,0,h+1.448,1.218,2.448,1.124,.059);
    for(let k=-1;k<=1;k++){
     box(f,sea,k*.763,h+1.414,1.263,.664,.918,.069);box(f,ice,k*.763-.143,h+1.506,1.308,.266,.703,.031)
    }
   }
   tube(g,red,0,h+2.244,0,2.261,.234,1,4).rotation.y=.785;
   tube(g,coral,0,h+2.922,0,2.276,1.154,.086,4).rotation.y=.785;pole(g,0,h+3.37,0,1.758)
  }else{
   tube(g,steel,0,h+.381,0,.644,.36,.666);lamp(g,0,h+.993,0,.372,gold)
  }
  const owner=landmark(g,x,z,2.89,2.89,h+(canopy?5.223:1.76));
  if(canopy)flag(x,h+5.128,z,coral,owner);
  return owner
 }
 tower(120,31,4,true);tower(83,37,2);tower(108,33,3);
 {
  const g=group();
  for(const d of [0,.52])beam(g,gold,-1.08,3.22+d,0,3.266,6.507+d,0,.236);
  for(let k=0;k<=9;k++)beam(g,ink,-1.08+k*.483,3.22+.365*k,0,-1.08+k*.483,3.74+.365*k,0,.083);
  box(g,slate,3.266,5.235,0,.061,3.065,.061);disc(g,ink,3.266,6.761,0,.308,.301);
  disc(g,gold,3.266,6.761,.164,.215,.042);box(g,wood,3.266,3.651,0,.686,.392,.562);disc(g,honey,3.266,3.651,.303,.126);
  landmark(g,108,33,6.971,1.289,7.17)
 }
 // The empty, ring-bolted cradle and cloth lines give the runway an outline from above.
 {
  deck(101,23.736,12.976,10.673);
  tube(base,ink,101,.077,22.5,3.76,.019,1,24).scale.z=2.683;
  tube(base,steel,101,.092,22.5,3.59,.011,1,24).scale.z=2.498;
  tube(base,teal,101,.105,22.5,3.16,.012,1,24).scale.z=2.067;rose(101,22.5,1.604,.12);
  for(let i=0;i<16;i++){
   const a=tau*i/16;tube(base,pale,101+3.391*cos(a),.105,22.5+2.277*sin(a),.108,.055)
  }
  for(const s of both){
   const x=101+s*5;
   const m=tower(x,23,3);signal(x,4.116,23,m,7,.436);
   for(let k=-2;k<=2;k++)box(base,ivory,101+k*1.752,.094,23.736+4.871*s,.842,.043,.417);
   box(base,honey,101+s*5.83,.103,23.736,.113,.047,10);
   for(let j=0;j<8;j++)box(base,steel,101+s*5.833,.122,19.063+1.359*j,.402,.032,.271);
   const f=group();mast(f,0,0,0,1.94);landmark(f,101+5.659*s,28.516,.5,.5,2.354);
   const q=group();pole(q,0,0,0,3.318);
   const o=landmark(q,x,21.822,.223,.223,3.53);flag(x,3.318,21.822,s<0?sea:coral,o)
  }
  for(let j=0;j<3;j++){
   const f=group();crate(f,0,.07,0,.812);if(j===0)crate(f,0,.883,0,.808);
   landmark(f,96.076+.901*(j%2),23.91-.974*Math.floor(j/2),.92,.92,j?1:1.844)
  }
 }
 // North lookout. The pilot's brass-winged case is revealed by restoring the manifest.
 {
  deck(107,15,5.089,3.931);rose(107,15,.923);
  for(const s of both){
   const g=group();pole(g,0,0,0,2.464);
   const m=landmark(g,107+2.252*s,13.476,.322,.322,2.557);flag(107+2.252*s,2.464,13.476,s>0?coral:sea,m)
  }
  const g=group();
  box(g,shade,0,0,0,1.34,.828,.723);box(g,oak,0,.283,0,1.366,.236,.758);
  box(g,coral,0,.164,0,1.384,.07,.773);
  for(const s of both){
   box(g,gold,.441*s,.004,0,.103,.85,.79);
   box(g,wood,.216*s,.498,0,.069,.202,.129);box(g,ivory,0,.014,.404*s,.229,.261,.063);
   for(let j=0;j<3;j++)beam(g,gold,s*.117,.014-j*.058,.408,s*(.385-j*.082),.148-j*.112,.408,.051,.041)
  }
  box(g,gold,0,.592,0,.508,.069,.104);disc(g,shade,0,.021,.445,.056);
  animate(g,107,.612,15,null,(m,t,p)=>{m.visible=p.step>=7;m.position.y=.637+.042*cos(t*2.84)})
 }
 // Cargo gates at the five check spans. Each arm stows upwards as soon as its own rival yields.
 for(const [n,x] of world.gates.entries())for(const s of both){
  const z=world.roadY(x)+s*1.726,g=group();
  box(g,ink,0,.564,0,.449,1.128,.461);box(g,honey,0,.517,0,.479,.378,.488);
  box(g,teal,0,1.127,0,.562,.366,.527);tube(g,ink,0,1.374,0,.281,.17);
  tube(g,teal,0,1.78,0,.307,.221,.296);
  const owner=landmark(g,x,z,.615,.59,3.103);
  const arm=group();box(arm,ink,0,0,-.962*s,.152,.221,1.552);
  for(let k=0;k<6;k++)box(arm,k%2?ivory:coral,0,0,-s*(.347+.25*k),.18,.18,.251);
  let raised,last;
  animate(arm,x,1.079,z,owner,(m,t,p,cam,w)=>{
   const dest=+(w>n);
   if(raised==null||!t)raised=dest;
   else raised+=Math.sign(dest-raised)*min(abs(dest-raised),max(0,t-last)*1.62);
   m.rotation.x=s*raised*1.568;last=t
  });
  for(const c of [coral,ice]){
   const f=group();tube(f,c,0,0,0,.225,.228);
   animate(f,x,1.563,z,owner,(m,t,p,cam,w)=>m.visible=(w>n)===(c===ice))
  }
 }
 // Chart and travelling signs are two-sided.
 function sign(x,z,d){
  const g=group();
  for(const s of both){
   box(g,wood,.662*s,1,0,.169,2,.157);box(g,slate,.662*s,.17,0,.273,.346,.328)
  }
  box(g,shade,0,1.438,0,2.03,1.121,.18);box(g,d?teal:oak,0,1.437,0,1.863,.951,.243);
  box(g,honey,0,2.044,0,2.19,.122,.416);
  for(const s of both){
   if(d){
    box(g,ivory,0,1.426,.144*s,1.207,.138,.046);
    for(const q of both)beam(g,ivory,d*.619,1.42,.144*s,d*.247,1.42+.322*q,.144*s,.128,.051)
   }else{
    box(g,ivory,0,1.441,.138*s,1.402,.829,.053);
    for(let j=0;j<3;j++)box(g,oak,-.099,1.687-.233*j,.174*s,.9-j*.127,.079,.031);
    disc(g,coral,.473,1.267,.184*s,.121,.055)
   }
  }
  const owner=landmark(g,x,z,2.21,.517,2.116);
  if(!d){
   const h=group();gem(h,gold,0,0,0,.311,.414,.101);gem(h,white,0,0,.069,.156,.256,.087);
   animate(h,x,2.593,z,owner,(m,t,p,cam,w,film,roads)=>{
    m.visible=!roads.notes.includes(6);m.quaternion.copy(cam.quaternion);m.position.y=2.597+.121*sin(3*t)
   })
  }
 }
 sign(9,27.5,0);
 for(const s of both){
  const x=s<0?3:124;
  deck(x+.344*s,47,5.153,3.932);sign(x-.482*s,45.5,s);
  for(const q of both){
   const f=group();box(f,wood,0,1.482,0,.267,2.965,.261);
   box(f,shade,0,.41,0,.44,.81,.446);box(f,honey,0,1.918,0,.388,.251,.39);
   lamp(f,0,2.975,0,.261);pole(f,0,3.24,0,1.098);
   const m=landmark(f,x+.514*s,47+1.556*q,.641,.665,4.512);
   flag(x+.514*s,4.338,47+1.556*q,q>0?sea:coral,m,s);
   for(const k of [0,1]){
    const b=group();tube(b,ink,0,.316,0,.186,.642);
    tube(b,steel,0,.681,0,.246,.112);tube(b,honey,0,.361,0,.223,.144);
    landmark(b,x+(-1.509+k*4.039)*s,47+1.54*q,.511,.502,.748)
   }
  }
 }
 // Cargo labels, wind pennants and trail beacons match the survey.
 const onShelf=(x,z)=>world.bank[(8*z+6)*world.stride+8*x+4]>=13;
 for(const [x,z] of [[5,45],[13,45],[22,44],[34,39],[46,39],[58,44],[70,46],[84,52],[94,51],[108,45],[118,45],[121,56]]){
  if(!onShelf(x,z))continue;
  const f=group();crate(f,0,0,0,.852);pole(f,0,.791,0,1.734);
  const m=landmark(f,x,z,.943,.941,2.691);flag(x,2.525,z,x%3?coral:sea,m)
 }
 for(const [x,z] of [[5,49],[13,49],[22,49],[35,42],[47,44],[59,49],[71,51],[84,56],[95,55],[108,49],[122,50],[119,58],[70.5,63.5],[72.5,63.5],[74.5,63.5],[8.5,77.5]]){
  if(!onShelf(Math.round(x),Math.round(z))&&Number.isInteger(x))continue;
  const f=group();mast(f,0,0,0,1.266+(x%3)*.154);landmark(f,x,z,.501,.5,2.12)
 }
 // The smaller survey sites.
 for(const [x,z,c] of [[46,66.5,coral],[99,77.5,sea]]){
  const g=group();
  for(const s of both){
   beam(g,c,s*1.364,0,0,0,2.02,0,.172,1.925);
   for(const q of both)beam(g,ivory,s*1.364,0,q*.961,0,2.028,q*.961,.115);
   for(const q of both)sail(g,q===1?gold:red,[0,1.981,q*.937],[s*.591,0,q*.937],[s*1.352,0,q*.937])
  }
  sail(g,ink,[0,1.984,.927],[.598,0,.927],[-.598,0,.927]);
  box(g,shade,0,2.091,0,.165,.154,2.221);pole(g,0,2.101,0,.937);
  const m=landmark(g,x,z,2.942,2.105,3.178);flag(x,3.038,z,c,m)
 }
 for(const [x,z] of [[6,21.5],[96,14.5]]){
  deck(x,z,3.406,2.014);const g=group();
  for(const s of both)box(g,wood,1.032*s,1.142,0,.186,2.284,.217);
  box(g,oak,0,2.32,0,2.849,.262,.394);pole(g,0,2.41,0,1.19);
  const m=landmark(g,x,z,2.936,.871,3.744);flag(x,3.6,z,sea,m);
  const f=group();tube(f,shade,0,-.18,0,.089,.51);tube(f,honey,0,-.84,0,.324,1.035,.494);
  tube(f,gold,0,-1.341,0,.388,.216,.822);orb(f,wood,0,-1.537,0,.145);
  f.scale.z=.454;animate(f,x,2.247,z,m,(o,t)=>o.rotation.z=.113*sin(2.88*t+x))
 }
 for(const [x,z,fern] of [[34,77.5,false],[60,32.5,true]]){
  const g=group();
  for(const s of both){
   box(g,fern?steel:wood,s*1.51,.971,0,.292,1.942,.363);
   box(g,fern?slate:oak,s*1.51,.225,0,.548,.486,.53);
   if(!fern)pole(g,s*1.51,1.835,0,1.113)
  }
  for(let j=0;j<14;j++){
   const a=j*PI/14,b=(j+1)*PI/14;
   for(const [r,c,w] of [[1.534,fern?steel:wood,.235],[1.387,fern?pale:gold,.167]]){
    beam(g,c,r*cos(a),1.913+r*sin(a),0,r*cos(b),1.913+r*sin(b),0,w,.35)
   }
   if(fern){
    const u=1.593*cos(a),v=1.913+1.593*sin(a);
    orb(g,leaf,u,v,.132,.259,.235,.221);
    gem(g,lime,u,v-.157,.283,.092,.239+.171*sin(j*14),.088)
   }
  }
  const m=landmark(g,x,z,3.76,.723,3.76);
  if(!fern)for(const s of both)flag(x+s*1.51,2.948,z,sea,m)
 }
 for(const [x,z,c] of [[24,57,coral],[71,15,sea]]){
  const g=group();beam(g,ivory,0,0,0,-1.76,4.376,0,.034);
  for(const s of both)for(const q of both)sail(g,q===s?c:ivory,[-1.76,4.376,0],[-1.76+s*.861,4.376,-.091],[-1.76,4.376+q*1.128,-.091]);
  for(let j=0;j<4;j++)gem(g,c,-1.76+.287*j,3.092-.435*j,0,.277,.174,.079);
  animate(g,x-.411,0,z-.488,null,(m,t)=>{m.rotation.y=.161*sin(t*1.884+x);m.rotation.z=.088*sin(t*1.623+z)})
 }
 {
  const g=group();for(const s of both)beam(g,honey,s*.483,0,0,0,1.91,0,.117);
  beam(g,honey,0,0,-.119,0,1.917,0,.121);
  const f=group(g,0,2.022,0);f.rotation.z=-.37;
  tube(f,steel,0,0,0,.283,2.086,.536).rotation.z=PI/2;
  tube(f,teal,-1.029,0,0,.341,.192).rotation.z=PI/2;tube(f,ice,-1.137,0,0,.273,.058).rotation.z=PI/2;
  landmark(g,58,76.5,2.441,.75,2.49)
 }
 deck(6,77,5.21,2.944);rose(12,65,1.337);rose(24,15,.963);
 // Six distinct groves grow along the surveyed edges.
 const groves=[[0x146554,0x248c58,0x61b54b,0xbcde72],[0xb54931,0xe67730,0xffbb40,0xffeb81],[0x206379,0x258984,0x4dc1aa,0x9af1c4],
  [0x593b86,0x9151ba,0xd878db,0xffcbe9],[0x713f68,0xb14f67,0xe96664,0xffb986],[0x146554,0x248c58,0x61b54b,0xbcde72]];
 for(const [x,z] of world.trees){
  const g=group(),p=groves[world.gates.filter(a=>a<x).length],scale=.78+.34*(.5+.5*sin(8.113*x+41.97*z));
  box(g,wood,0,1.142,0,.262,2.296,.268);
  for(const s of both){
   beam(g,wood,0,1.024,0,s*.736,1.828,0,.122);
   orb(g,s<0?p[0]:p[1],s*.619,2.174+.036*s,0,.862,.695,.797)
  }
  orb(g,p[2],.142,2.78,0,1.129,.893,1.119);orb(g,p[3],.391,3.256,.222,.692,.502,.638);
  const y=1.057+.167*scale;
  g.scale.set(scale,y,scale);
  landmark(g,x,z,2.928*scale,2.133*scale,3.821*y)
 }
 // The survey cache is shown as a glint until approached or marked by the local rival.
 const locations=[[6,23],[12,65],[6,77],[24,15],[37,23],[24,57],[34,79],[49,13],[60,34],[46,68],[58,78],
  [71,15],[83,39],[72,65],[86,80],[96,16],[108,35],[99,79]],zones=['tavi','zee','orris','veda','bryn'];
 for(const [n,[x,z]] of locations.entries()){
  const zone=[3,7,11,15,18].findIndex(k=>k>n);
  const f=group();
  box(f,shade,0,0,0,.791,.632,.381);box(f,red,0,0,0,.709,.516,.421);box(f,coral,0,.214,0,.792,.091,.434);
  for(const s of both)box(f,white,0,-.026,.219,s>0?.324:.093,s>0?.091:.317,.041);
  box(f,gold,0,.401,0,.331,.092,.091);
  function shown(p){
   return p.rivals.includes(zones[zone])||typeof player!=='undefined'&&abs(player.x-x)+abs(player.y-z)<=4
  }
  animate(f,x,.862,z,null,(m,t,p,cam)=>{
   m.visible=!p.found.includes(n)&&shown(p);
   if(m.visible){m.position.y=.862+.113*sin(t*2.882+n);m.quaternion.copy(cam.quaternion);m.rotateY(.425*sin(t*1.673+n))}
  });
  const g=group();gem(g,sun,0,0,0,.113,.421,.098);gem(g,white,0,0,.024,.346,.076,.068);
  animate(g,x,.56,z,null,(m,t,p,cam)=>{
   m.visible=!p.found.includes(n);
   if(m.visible){
    m.position.y=(shown(p)?1.578:.57)+.061*cos(3*t+n);
    m.scale.setScalar(.656+.293*sin(5*t+.726*n));m.quaternion.copy(cam.quaternion)
   }
  })
 }
 return (t,progress,cam,film)=>{
  const {roads}=progress,wins=roadWins(6);
  for(const fn of updates)fn(t,roads.cloud,cam,wins,film,roads)
 }
};
;

// cloud-flight.js
// The mailship, wind lift and five glider courses.
// Camera and scene are independent of the walkable island geometry.
window.makeCloudFlight=function({batch}){
 const T=window.THREE,{abs,sin,cos,PI,atan,tan,max,min}=Math,TAU=PI*2,sides=[-1,1];
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(49,1,.12,165);
 const sun=new T.DirectionalLight(0xfff8de,2.05);sun.position.set(-6,11,7);
 stage.background=new T.Color(0xb2e5ff);stage.fog=new T.FogExp2(0xb2e5ff,.017);
 stage.add(cam,sun,new T.HemisphereLight(0xfffeff,0xf5e0fb,1.93));
 const ink=0x152441,slate=0x344472,oil=0x443145,wood=0x884430,leather=0xb46636,
  red=0xe63129,brick=0xb61e31,flame=0xfe6736,brass=0xe18c26,gold=0xffbe30,sunlit=0xffe66c,
  cream=0xfff1be,white=0xfffdf1,ice=0xeaffff,teal=0x07465e,blue=0x007eab,mint=0x7bffeb;
 const materials=new Map(),cube=new T.BoxGeometry(),cloud=new T.IcosahedronGeometry(1,0),
  cap=new T.IcosahedronGeometry(1,1),point=new T.OctahedronGeometry(1,0),tube=new T.CylinderGeometry(1,1,1,10),
  fir=new T.CylinderGeometry(0,1,1,6),cliff=new T.CylinderGeometry(1,.17,1,8),slab=new T.CylinderGeometry(1,1,1,8);
 const axis=new T.Vector3(0,1,0),vec=new T.Vector3();
 const full=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const bright=g=>{const m=batch(g);m.material=full;return m};
 function solid(g,geo,c,x,y,z,w,h=w,d=w){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 function box(g,c,...args){return solid(g,cube,c,...args)}
 function bar(g,c,r,[x,y,z],[a,b,d]){
  vec.set(a-x,b-y,d-z);const m=box(g,c,(a+x)/2,(b+y)/2,(d+z)/2,r,vec.length(),r);
  m.quaternion.setFromUnitVectors(axis,vec.normalize());return m
 }
 function face(g,c,points){
  const a=[];for(let i=2;i<points.length;i++)a.push(...points[0],...points[i-1],...points[i]);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(a,3));geo.computeVertexNormals();
  return solid(g,geo,c,0,0,0,1)
 }
 function group(parent){
  const o=new T.Group();if(parent)parent.add(o);return o
 }
 let seed=701438;
 const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const smooth=k=>{const t=max(0,min(1,k));return t*t*(3-2*t)};
 // An uninterrupted horizon even when the camera swings around the bow.
 const skyGeo=new T.PlaneGeometry(2,2,1,64),colors=new Float32Array(130*3);
 const skyC=new T.BufferAttribute(colors,3),c1=new T.Color(),c2=new T.Color(),tint=new T.Color();
 skyGeo.setAttribute('color',skyC);const sky=new T.Mesh(skyGeo,full);sky.position.z=-148;cam.add(sky);
 const dawn=[0x334694,0x7796d1,0xffb99d,0xfcdbaf],noon=[0x177dda,0x56c7fa,0xc5f8ff,0xf8ffff],
  sunset=[0x4a41a1,0x8274d1,0xffad8c,0xffeead];
 function light(k,second){
  const stops=second===2?[0x201b5c,0x544da1,0xcb82da,0xffcfab]:second?sunset:noon;
  for(let j=0;j<=64;j++){
   const n=j<19?0:j<35?1:2,u=n===0?j/19:n===1?(j-19)/16:(j-35)/29;
   c1.setHex(dawn[n]).lerp(tint.setHex(stops[n]),k);
   c2.setHex(dawn[n+1]).lerp(tint.setHex(stops[n+1]),k);c1.lerp(c2,u);
   for(let h=0;h<2;h++)skyC.setXYZ(j*2+h,c1.r,c1.g,c1.b)
  }
  skyC.needsUpdate=true;stage.background.setHex(0xc7bfdf).lerp(tint.setHex(second?0xffc6a6:0xb8ebff),k);
  stage.fog.color.copy(stage.background)
 }
 const vessel=group(stage),ship=group(),blades=[];
 // Stitched canvas gas cell. Each panel is lofted between adjacent hoops.
 const rings=[[-3.89,.18],[-3.34,.73],[-2.62,1.09],[-1.75,1.32],[-.86,1.42],[0,1.45],[.86,1.43],[1.75,1.36],[2.57,1.15],[3.14,.84],[3.48,.42],[3.56,.06]];
 const shell=(i,j,r=0)=>{const [x,w]=rings[i],a=(j-.5)*TAU/26;return [x,.92+(w+r)*sin(a),(w+r)*cos(a)]};
 for(let i=1;i<rings.length;i++)for(let j=0;j<26;j++){
  const stripe=[0,13].includes(j),border=[1,12,14,25].includes(j);
  const color=stripe?brick:border?gold:i===1||i>=10?brass:i===2||i===9?red:j%2?cream:white;
  face(ship,color,[shell(i-1,j),shell(i-1,j+1),shell(i,j+1),shell(i,j)]);
  if(i===3||i===7||i===9)bar(ship,j%2?gold:brass,.048,shell(i,j,.01),shell(i,j+1,.01));
 }
 for(const sign of sides){
  const z=sign*1.445;
  // Winged compass on each side of the envelope.
  for(const [r,d,c] of [[.57,.01,oil],[.52,.04,gold],[.43,.08,teal]])
   solid(ship,tube,c,0,.92,z+sign*d,r,.064,r).rotation.x=PI/2;
  for(const side of sides){
   for(let i=0;i<3;i++)
    box(ship,gold,side*(.75-.04*i),1.072-i*.13,z,.68-i*.12,.08,.08);
   solid(ship,point,side>0?cream:gold,0,.92,z+sign*.14,.11,.39,.064).rotation.z=side===1?0:PI/2
  }
  // Vertical and horizontal tail vanes.
  const fin=(x,a,horiz)=>[x,.92+(horiz?0:sign*a),horiz?sign*a:0];
  for(const hz of [true,false]){
   face(ship,brick,[fin(-4.54,1.91,hz),fin(-3.57,1.88,hz),fin(-1.84,.47,hz),fin(-3.24,.24,hz)]);
   face(ship,red,[fin(-4.63,2.02,hz),fin(-3.54,2.02,hz),fin(-3.57,1.88,hz),fin(-4.54,1.91,hz)]);
   bar(ship,gold,.1,fin(-3.54,2,hz),fin(-1.84,.47,hz));
   bar(ship,brass,.05,fin(-4.53,1.9,hz),fin(-3.24,.24,hz))
  }
  for(const x of [-1.96,-.85,.79,2.08]){
   bar(ship,ink,.057,[x,-1.24,sign*.54],[x*1.1,.68,z*.76]);
   bar(ship,brass,.05,[x,-1.15,sign*.54],[x*.72,.61,z*.77])
  }
  // Seven lit windows in the suspended saloon.
  for(let i=0;i<7;i++){
   box(ship,brass,i*.445-1.27,-1.48,sign*.531,.377,.395,.049);
   box(ship,i%3?mint:cream,i*.445-1.27,-1.47,sign*.571,.314,.302,.035)
  }
  for(let i=0;i<3;i++)box(ship,brass,i*.4-1.67,-2.02,sign*.564,.17,.14,.041);
  box(ship,gold,2,-1.33,sign*.585,.69,.41,.08);box(ship,blue,2,-1.31,sign*.632,.58,.26,.044);
  box(ship,brass,.1,-1.78,sign*.68,5.3,.092,.063);
  box(ship,oil,-1.55,-1.85,sign*.84,.26,.22,.85);
  for(const [x,w,r,c] of [[-1.65,.93,.304,red],[-1.68,.46,.327,gold],[-1.72,.39,.33,ink],[-2.24,.29,.103,brass]])
   solid(ship,tube,c,x,-1.89,sign*1.19,r,w,r).rotation.z=PI/2;
  solid(ship,cap,gold,-1.19,-1.89,sign*1.19,.26,.29,.29);
  const prop=group();
  for(let j=0;j<3;j++){
   const a=j*TAU/3;
   for(const [r,h,c] of [[.39,.68,ink],[.736,.1,gold]])
    box(prop,c,0,cos(a)*r,sin(a)*r,.086,h,.153).rotation.x=a
  }
  solid(prop,cloud,gold,0,0,0,.19);
  const spin=batch(prop);spin.position.set(-2.39,-1.89,sign*1.19);vessel.add(spin);blades.push(spin)
 }
 solid(ship,cap,wood,.14,-1.79,0,2.64,.81,.69);
 solid(ship,cap,brick,.06,-1.94,0,2.35,.64,.66);
 box(ship,oil,.14,-1.81,0,5.28,.177,1.32);
 box(ship,ink,.03,-1.48,0,3.36,.6,1.02);
 box(ship,red,.03,-1.14,0,3.74,.14,1.19);box(ship,gold,.03,-1.07,0,3.4,.065,1.13);
 box(ship,oil,2,-1.4,0,.83,.69,1.16);box(ship,red,2,-1.05,0,1,.13,1.29);
 box(ship,mint,2.43,-1.34,0,.05,.32,.9);box(ship,brass,2.47,-1.34,0,.06,.34,.05);
 solid(ship,cap,cream,2.74,-1.72,0,.23);
 solid(ship,cap,brass,3.51,.92,0,.23,.38,.38);
 vessel.add(batch(ship));
 // The same helmet, scarf, blue fuselage and split red canopy as the old
 // course illustration. Roll the glider around the pilot, below the spar.
 const kite=group(stage),glider=group(),scarf=group(kite),stream=[];
 for(const sign of sides){
  const tip=[-.97,.358,sign*1.34],elbow=[.04,.67,sign*.83],nose=[1.02,.68,0],rear=[-.11,.52,0];
  const seam=(u,v,f)=>u.map((x,i)=>x+(v[i]-x)*f);
  const a=seam(nose,elbow,.55),b=seam(rear,tip,.55),c=seam(nose,elbow,.74),d=seam(rear,tip,.74);
  face(glider,red,[nose,a,b,rear]);face(glider,sunlit,[a,c,d,b]);
  face(glider,flame,[c,elbow,tip,d]);
  for(const [from,to] of [[tip,elbow],[elbow,nose],[rear,tip]])bar(glider,ink,.038,from,to);
  bar(glider,cream,.044,[1.03,.702,0],[.04,.684,sign*.83]);
  bar(glider,brass,.027,[-.32,-.41,.14*sign],elbow);
  bar(glider,ink,.035,[-.41,-.47,.1*sign],[-.14,.51,sign*.144]);
  bar(glider,ink,.035,[.49,-.47,.14*sign],[.73,.65,sign*.23]);
  solid(glider,cloud,cream,-.97,.358,sign*1.34,.07);
  // Arms braced against the control bar.
  bar(glider,blue,.103,[.08,-.22,.173*sign],[.27,-.37,.205*sign]);
  bar(glider,ink,.088,[.27,-.37,.205*sign],[.482,-.285,.202*sign]);
  solid(glider,cloud,brass,.49,-.29,.2*sign,.06)
 }
 bar(glider,ink,.04,[1.02,.68,0],[-.11,.52,0]);
 bar(glider,cream,.039,[.51,-.298,.23],[.51,-.298,-.23]);
 solid(glider,cap,ink,-.11,-.46,0,.88,.21,.28);
 solid(glider,cap,blue,.113,-.415,0,.628,.197,.293);
 solid(glider,cap,cream,.64,-.4,0,.16,.124,.194);
 solid(glider,cap,teal,.111,-.244,0,.189,.22,.18);
 solid(glider,cap,red,.116,-.157,0,.212,.084,.186);
 solid(glider,cap,gold,.174,.045,0,.242,.23,.226);
 solid(glider,cap,ink,.269,.045,0,.205,.13,.237);
 solid(glider,cap,mint,.319,.053,0,.19,.071,.237);
 solid(glider,cap,cream,.159,.223,0,.134,.054,.128);
 solid(glider,cloud,gold,-.85,-.46,0,.19,.13,.147);
 solid(glider,cloud,red,-.79,-.336,0,.18,.224,.072).rotation.z=.56;
 kite.add(batch(glider));
 for(let i=0;i<8;i++)stream.push(box(scarf,i===6?sunlit:red,0,0,0,.174,.1,.066));
 // Concentric stripes stay readable against both dawn and daylight.
 const hoops=[],flashes=[];
 function hoop(color,trim,core){
  const arc=group(),insignia=group();
  for(const [z,s,c] of [[0,.116,ink],[.028,.103,trim],[.055,.094,color],[.104,.057,core]]){
   solid(arc,new T.TorusGeometry(.691,s,6,32),c,0,0,z,1)
  }
  for(let j=0;j<4;j++){
   const a=j*PI/2;
   solid(arc,point,ink,.692*cos(a),.692*sin(a),.12,.139,.183,.095).rotation.z=a;
   solid(arc,point,core,.692*cos(a),.692*sin(a),.216,.101,.148,.052).rotation.z=a
  }
  // A diamond at the centre of the gate marks the level to steer to.
  solid(insignia,point,ink,0,0,0,.154,.209,.08);
  solid(insignia,point,core,0,0,.083,.12,.171,.071);
  const ring=group(stage),coin=bright(insignia),rim=bright(arc);
  ring.add(rim,coin);hoops.push({ring,coin,rim})
 }
 hoop(gold,flame,0xffff93);hoop(0x37f9e5,0x069899,white);hoop(0xfc6250,brick,cream);
 for(let i=0;i<14;i++){
  const flare=group();solid(flare,point,i%2?mint:sunlit,0,0,0,.076,.176,.077);
  solid(flare,point,cream,0,0,0,.144,.04,.065);
  const glint=bright(flare);stage.add(glint);flashes.push(glint)
 }
 const breeze=group(stage),puffs=[];
 for(let j=0;j<22;j++){
  const line=group();
  for(let i=0;i<5;i++){
   const x=i*.084;
   bar(line,ice,.023,[x,.047*sin(i*.67),0],[x+.09,.047*sin((i+1)*.67),0])
  }
  const stroke=bright(line);breeze.add(stroke);
  puffs.push([stroke,rand(),rand(),.52+.77*rand()])
 }
 const skyway=group(stage),snowland=group(),valleys=group(),drifts=group(),sails=[];
 function island(parent,x,y,z,r,kind){
  const q=group();
  solid(q,cliff,0x536184,0,-.69,0,1,1.27,.8);
  solid(q,slab,0x654256,0,-.127,0,1.012,.197,.811);
  solid(q,slab,0x70b863,0,-.022,0,1.043,.106,.828);
  for(let n=0;n<9;n++){
   const a=n*TAU/9,l=rand()*.4+.28;
   solid(q,cliff,n%2?0x63526b:0x7f6e7d,.736*cos(a),-.147-l/2,.58*sin(a),.21,l,.18);
   solid(q,cloud,n%2?0x2d7967:0x4a9862,.783*cos(a),.04,.618*sin(a),.246,.145*rand()+.06,.225)
  }
  if(kind==='mill'){
   solid(q,tube,cream,0,.412,0,.26,.8,.26);
   solid(q,fir,red,0,.958,0,.387,.413,.387);
   for(let n=0;n<5;n++){
    const a=TAU*n/5;
    box(q,teal,.255*cos(a),.499,.255*sin(a),.088,.172,.083)
   }
   solid(q,slab,brick,0,.775,0,.306,.08,.306);
   solid(q,slab,leather,0,.272,0,.291,.053,.291);
   const wheel=group();
   for(let j=0;j<4;j++){
    const a=j*PI/2;
    box(wheel,oil,.298*cos(a),.298*sin(a),0,.644,.052,.055).rotation.z=a;
    box(wheel,white,.401*cos(a),.401*sin(a),.037,.396,.126,.022).rotation.z=a;
    box(wheel,red,.591*cos(a),.591*sin(a),.042,.057,.13,.032).rotation.z=a
   }
   solid(wheel,cloud,gold,0,0,.041,.106);
   const blades=batch(wheel);blades.position.set(x,y+.716*r,z+.336*r);blades.scale.setScalar(r);sails.push(blades);
   parent.add(blades)
  }
  if(kind==='spire'){
   solid(q,cliff,0x9793ac,.01,.286,0,.24,.54,.24);
   solid(q,tube,cream,.01,.724,0,.245,.38,.245);solid(q,fir,teal,.01,1.111,0,.278,.476,.278);
   for(let j=0;j<3;j++)solid(q,tube,j===1?gold:ink,.01,.574+.11*j,0,.26,.068,.26)
  }
  for(const i of sides){
   const h=rand()*.62+.23;
   solid(q,fir,0x136964,.48*i,.33*h,0,.176,.62*h,.206);
   solid(q,fir,0x349360,.48*i,.61*h,0,.147,.74*h,.173)
  }
  if(kind==='mill'||kind==='falls'){
   box(q,0x6ce9ff,.3,.038,.586,.175,.045,.475);
   for(let i=0;i<4;i++)box(q,i%2?0x65d4f8:0xabeaff,.232+i*.042,-.81,.825,.043,1.74+sin(i*1.98)*.119,.03);
   for(let i=0;i<4;i++)solid(q,cloud,ice,.29+rand()*.31,-1.7+rand()*.14,.85,.26,.136,.269)
  }
  q.position.set(x,y,z);q.scale.setScalar(r);parent.add(q)
 }
 // A ribbon of tumbling clouds wraps below the course. Distant shelves
 // follow the same period, so the player can take as long as they like.
 function clouds(parent,x,y,z,w,h){
  for(let j=0;j<7;j++){
   const f=(j-3)/3,sz=(1.16-.52*abs(f))*(.66+rand()*.38);
   solid(parent,cloud,j%2?0xfffdfa:0xe9f6ff,x+f*w,y+h*(rand()-.5)*.43,z+rand()*2,w*sz*.51,sz*h,w*.46)
  }
 }
 const islands=group();
 const heights=[[-26,1.63,-21,3.8,'spire'],[-12,-6.1,-8,3.66,'mill'],[0,-12,-18,7,'falls'],
   [11,-3,-19,3.3,'mill'],[16,5.1,-37,5.2,'spire'],[24,-6,-10,4.4,'falls'],[32,-1,-25,3,'mill']];
 for(const row of heights)island(valleys,...row);
 for(let j=0;j<23;j++){
  const x=rand()*70-35,z=-rand()*45-12;
  clouds(islands,x,-13-rand()*5,z,6+rand()*8,3+rand()*3)
 }
 for(let j=0;j<19;j++)clouds(islands,rand()*70-35,-5+rand()*15,-41-rand()*33,9+rand()*8,1+rand()*2);
 for(let j=0;j<15;j++)clouds(drifts,rand()*70-35,-9-rand()*2,-5-rand()*5,3+rand()*4,1.21+rand()*1.8);
 for(let j=0;j<28;j++){
  const x=-36+(rand()-.5)*121,z=-58+rand()*23,h=20+rand()*16,r=8+rand()*15;
  solid(snowland,fir,j%2?0x525784:0x434e77,x,-18+.5*h,z,r,h,r*.79);
  solid(snowland,fir,j%3?0xe9ffff:0xadccf1,x,-18+.848*h,z,r*.315,h*.31,r*.251)
 }
 for(let j=0;j<11;j++){
  const x=-48+j*5,z=-7-rand()*6,y=-13+rand()*1.9;
  solid(snowland,cloud,0x56617e,x,y-6,z,5,7,5);solid(snowland,cloud,ice,x,y+1,z,4.5,1.42,4);
  for(const i of sides){
   for(let k=0;k<3;k++)
    solid(snowland,fir,k===2?white:0x124761,x+i,y+2.76+k*.708,z,1.044-k*.2,2.51,1.01-k*.18)
  }
 }
 // Keep the exposed cliff edges above a second layer of snow.
 for(let j=0;j<11;j++){
  const x=-56+j*7;
  solid(snowland,cloud,0x48568d,x,-22,-15,16,9.14,13.66);
  solid(snowland,cloud,ice,x,-14.48,-15,14,1.82,11)
 }
 for(let j=0;j<13;j++){
  const x=-85+j*9;
  solid(snowland,cloud,0x7c93c4,x,-24,-35,15,14.22,19);
  solid(snowland,cloud,0xcaddf6,x,-12,-35,14,5,18)
 }
 const banks=group(),shelf=batch(valleys),farBank=batch(islands),mists=batch(drifts),mountains=batch(snowland);
 banks.add(shelf,...sails,farBank,mists);
 const rows=[banks,banks.clone(),banks.clone()];skyway.add(...rows);stage.add(mountains);
 const inFlight=group(stage),thin=group();
 for(let j=0;j<12;j++)clouds(thin,rand()*36-13,3.5+rand()*5,-7-rand()*9,1.6+rand()*3,1.1+rand()*1.5);
 inFlight.add(batch(thin));
 // The six birds above the islands bank as the ferry crosses the clouds.
 const flock=group(cam),birds=[];
 for(let i=0;i<6;i++){
  const gull=group(flock),wings=[];
  for(const side of sides){
   const wing=group();
   face(wing,ink,[[0,0,.084],[.235*side,.08,.032],[.426*side,.023,-.057],[.227*side,.029,-.043],[0,-.054,-.1]]);
   const l=bright(wing);gull.add(l);wings.push(l)
  }
  birds.push({gull,wings})
 }
 // Open brass cable car and a pair of counter-rotating wind turbines.
 const car=group(stage),body=group(),rotors=[];
 solid(body,slab,teal,0,-1.28,0,1.81,.43,1.51);
 solid(body,slab,brass,0,-1.51,0,1.68,.1,1.45);
 solid(body,slab,gold,0,-1.05,0,1.91,.1,1.58);
 solid(body,slab,wood,0,-.964,0,1.8,.1,1.48);
 solid(body,slab,red,0,1.24,0,1.92,.15,1.57);
 solid(body,fir,teal,0,1.62,0,1.89,.71,1.55);
 solid(body,slab,gold,0,1.18,0,1.98,.073,1.62);
 solid(body,cap,brass,0,1.94,0,.25,.25,.25);
 for(let i=0;i<8;i++){
  const a=i*PI/4,b=a+PI/4,x=sin(a)*1.68,z=cos(a)*1.35;
  bar(body,teal,.112,[x,-1,z],[x,1.19,z]);
  bar(body,brass,.084,[x,-.29,z],[sin(b)*1.68,-.29,cos(b)*1.35]);
  for(const h of [-.76,.94])box(body,gold,x,h,z,.163,.16,.163);
  solid(body,cap,cream,x,.79,z,.085,.129,.085)
 }
 for(const i of sides){
  const x=i*2.19;
  bar(body,ink,.14,[1.28*i,1.25,0],[x,1.55,0]);
  solid(body,tube,brass,x,1.71,0,.18,.49,.18);
  solid(body,cap,red,x,2.01,0,.138);
  const rotor=group();
  for(let j=0;j<3;j++){
   const r=group(rotor);r.rotation.y=j*TAU/3;
   box(r,cream,.66,0,0,1.32,.054,.239).rotation.x=.2;
   box(r,red,1.19,0,0,.218,.062,.246).rotation.x=.2
  }
  const hub=batch(rotor);hub.position.set(x,1.96,0);car.add(hub);rotors.push(hub);
  bar(body,ink,.033,[i*1.64,-40,0],[i*1.64,40,0]);
  for(let j=-1;j<=1;j++)box(body,leather,.5*j,-.63,i*.89,.469,.571,.39)
 }
 // A courier at the controls.
 solid(body,tube,blue,.13,-.46,0,.286,.87,.286);
 solid(body,cap,0xaa6445,.13,.22,0,.34,.367,.345);
 solid(body,cap,ink,.13,.422,0,.382,.228,.377);
 box(body,ink,.13,.393,.294,.536,.066,.289);
 for(const i of sides){
  solid(body,cap,ink,.13+i*.142,.211,.326,.036,.054,.034);
  bar(body,blue,.159,[.13+i*.206,-.139,0],[.13+i*.315,-.241,.39])
 }
 solid(body,slab,red,.13,-.055,0,.325,.14,.31);
 box(body,teal,.13,-.69,.414,.923,.641,.307);
 box(body,mint,.13,-.329,.414,.69,.106,.236);
 car.add(batch(body));
 function lift(t,back,ratio,h){
  const u=smooth(back?1-t:t),y=-2+u*17,d=max(h<480?11.48:9.32,8.84/ratio),phi=.67*sin(t*PI*1.8-.87);
  car.position.set(0,y,0);car.rotation.z=.033*sin(9*t);
  for(let i=0;i<2;i++)rotors[i].rotation.y=(i?-1:1)*t*65;
  cam.position.set(d*sin(phi),y+d*(.28-.49*u),d*cos(phi));
  cam.lookAt(0,y+.22,0);cam.fov=48;light(.74+u*.26,false);
  skyway.position.set(0,7,0);inFlight.position.x=-5*t;stage.fog.density=.017
 }
 function ferry(t,back,ratio,h,upper){
  const dir=back?-1:1,k=back?1-t:t,u=smooth(k),v=smooth(t),x=(k-.5)*45,y=(upper?8.6+2.4*u:-4.68+u*15.9)+.22*sin(k*PI*3);
  vessel.position.set(x,y,0);
  vessel.rotation.order='YXZ';vessel.rotation.set(.042*sin(k*PI*2),back?PI:0,dir*.105*sin(k*PI)+.025*cos(7*k));
  for(let i=0;i<blades.length;i++)blades[i].rotation.x=t*75*(i?1:-1);
  light(upper?.38+.62*smooth(u):smooth((u-.12)*1.27),false);
  skyway.position.set(0,9.54+2.4*(1-u),0);inFlight.position.x=-7*t;
  const phi=dir*(.71-1.53*v),
   distance=max(h<540?14.81:12.54,12.48/ratio*(1-.034*sin(phi)**2))*(1-.025*sin(PI*t));
  cam.position.set(x+sin(phi)*distance,y+distance*(.055+.19*sin(t*PI*1.46-1.04)),cos(phi)*distance);
  cam.lookAt(x-.345*dir,y+.07,0);
  stage.fog.density=.0156;cam.fov=48;
  const fh=(distance+6)*2*tan(24*PI/180),size=min(1.35,ratio);
  for(const [i,{gull,wings}] of birds.entries()){
   const f=.7*sin(27*t-i*1.08)+.09;
   wings[0].rotation.z=f;wings[1].rotation.z=-f;
   gull.position.set(fh*(ratio*(.148+.45*k-.5)+i*.078*size),fh*(.217+.022*sin(1.37*i+6*t)),-distance-6);
   gull.scale.setScalar(fh*(.047-.0013*i)*size);
   gull.rotation.z=.17*cos(i*.457+8*t);
  }
 }
 function glide(t,info,ratio){
  const {run,leg,lane,from=lane,course,hit}=info,[wind,target]=run[leg];
  const age=leg?max(0,info.age??2):2,p=smooth(age/.343),bank=sin(PI*p);
  // In the glider's plane, twelve world units cover the viewport height.
  const width=12*ratio,X=width*.18,Y=i=>.58+(1-i)*1.70,m=min(1.035,width/7.68);
  const tilt=info.racing?info.alt-lane:(from-lane)*bank;
  cam.position.set(0,0,15);cam.lookAt(0,0,0);cam.fov=360*atan(6/15)/PI;
  stage.fog.density=.0239;light(1,course);
  skyway.position.set(0,.5+.23*sin(t*.44),0);
  const heading=-.47+.126*sin(1.14*t),level=info.racing?info.alt:from+(lane-from)*p,high=max(0,1-level),y=Y(level)+.038*sin(3.2*t)-.146*high;
  kite.position.set(-X,y,0);kite.scale.set(1.24*m,.954*m,1.064*m);
  kite.rotation.order='ZYX';kite.rotation.set(-.393+high*.215+.079*sin(t*2.2)+.14*tilt,heading,.193*tilt+.039*sin(t*2.48));
  for(let i=0;i<stream.length;i++){
   const a=1.06*i-9*t;
   stream[i].position.set(-.03-i*.144,-.146+.079*sin(a)+.044*sin(.66*i-6*t),.083+.023*sin(a));stream[i].rotation.z=-.52*cos(a)
  }
  const passed=age<.62,active=hoops[0],former=hoops[hit?1:2];
  for(const hoop of hoops)hoop.ring.visible=false;
  function gate(hoop,x,height,s){
   hoop.ring.visible=true;hoop.ring.position.set(x,height,0);hoop.ring.scale.setScalar(s);
   hoop.rim.rotation.y=.617-atan(x/15);hoop.rim.rotation.z=sin(t*2.2)*.116;
   hoop.coin.position.set(0,0,.02);hoop.coin.rotation.y=.8*sin(t*2)
  }
  const arrival=smooth(age/.51);
  if(info.racing)gate(active,X-width*.36*info.fraction,Y(target),1+.024*sin(4*t));
  else if(arrival>.002)gate(active,X+width*.424*(1-arrival),Y(target),.59+.41*arrival+.014*sin(3*t));
  if(passed){
   const u=age/.62;
   gate(former,info.racing?-X-width*.33*age/.55:X-width*.36*age/.359,Y(run[leg-1][1]),1-.92*smooth((u-.73)/.27));
   former.coin.visible=age<.28
  }
  const f=(age-(info.racing?0:.293))/.586;
  flashes.forEach((spark,i)=>{
   spark.visible=!!hit&&f>0&&f<1;
   if(!spark.visible)return;
   const a=i*TAU/flashes.length+.34*f,r=.418+1.11*f;
   spark.position.set(-X-.76*f+r*cos(a),y+r*sin(a),.16+.48*cos(i));spark.rotation.z=a;spark.scale.setScalar((1-f)*1.17)
  });
  for(const [stroke,a,b,v] of puffs){
   const k=(a+t*v*.514)%1;
   stroke.position.set((.5-k)*width*1.42,(b-.5)*6.8+1.6*wind*(.5-k),-.7-b);
   stroke.scale.setScalar(v*min(1,m*1.4));stroke.rotation.z=wind*.375
  }
 }
 return (r,w,h,k,back,mode,data)=>{
  const play=mode==='glide'||mode==='course',aspect=w/h,t=play?k:k*5;
  car.visible=mode==='lift';vessel.visible=flock.visible=!play&&!car.visible;
  mountains.visible=mode==='ferry';inFlight.visible=!play;
  kite.visible=breeze.visible=play;
  if(play)glide(k,data,aspect);
  else{
   hoops.forEach(h=>h.ring.visible=false);flashes.forEach(m=>m.visible=false);
   if(car.visible)lift(k,back,aspect,h);else ferry(k,back,aspect,h,mode==='upper')
  }
  // Recycle three identical cloud banks. No discontinuity at the wrap.
  const advance=play?(k*2.76+(data.course?31:10))%70:3*k;
  for(let n=0;n<rows.length;n++){
   const row=rows[n];row.position.x=n*70-advance;
   if(row.position.x>105)row.position.x-=210;
   row.visible=!play||abs(row.position.x)<45+30*min(aspect,1.5);
   for(let j=0;j<sails.length;j++)row.children[j+1].rotation.z=(j+1)*1.23-.644*t;
   row.children[row.children.length-1].position.y=.24*sin(t*.511)+(play?0:4*(1-smooth(back?1-k:k)))
  }
  const hh=150*tan(cam.fov*PI/360);
  sky.scale.set(hh*aspect,hh,1);
  cam.aspect=aspect;cam.updateProjectionMatrix();r.render(stage,cam)
 }
};
;

// cloud-tracks.js
// Wing-shaped grass markers point out the wild training sites.
window.makeCloudTracks=function(base,{batch,dynamic}){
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
 for(const {x,y:z} of cloudTracks){
   const bedG=group();
   for(let i=0;i<11;i++){
     const u=sin(i*2.4),v=cos(i*2.4),h=.26+.073*(i%4);
     dot(bedG,i%2?0x689d47:0x267661,x+u*.4,.138,z+v*.4,.175,.12,.176);
     const f=mesh(bedG,gem,[0xffd452,0x64f9f3,0xffffff][i%3],x+u*.24,.139+h*.38,z+v*.24,.087,h,.117);
     f.rotation.x=.59*v;f.rotation.z=-.61*u
   }
   for(let j=0;j<3;j++)mesh(bedG,cyl,j===1?0x18536d:0xeda72f,x,.27+j*.105,z,.293,.083,.293);
   const b=group();
   for(const [r,c,h] of [[.396,glow,.073],[.356,ink,.1]])mesh(b,cyl,c,0,0,0,r,h,r).rotation.x=PI*.5;
   dot(b,glow,0,-.092,.081,.181,.14,.076);
   for(let j=-1;j<=1;j++)dot(b,glow,j*.171,.152-.055*Math.abs(j),.078,.064,.087,.059);
   wild.push({icon:bake(b,x,1.14,z),bed:bake(bedG,0,0,0)})
 }
 return (t,cam)=>{
  wild.forEach(({icon,bed},i)=>{
   icon.visible=bed.visible=cloudTracks[i].x<nextGate();
   icon.position.y=1.14+.096*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  })
 }
};
;

// sky-harbour.js
'use strict';
// Skyreach Harbour. The chart provides the traversable tiles. The stone
// shelves, deck spans and quays use that same whole-tile coordinate system.
window.makeSkyHarbour=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{PI,sin,cos,abs,min,max,hypot,floor}=Math,tau=2*PI,both=[-1,1];
 const ink=0x252f56,slate=0x485578,stone=0x8f7f93,shadow=0x528346,
  bay=0x145487,blue=0x197ece,teal=0x13a7b2,mint=0x85fbf4,ice=0xe3ffff,
  brown=0x562f35,oak=0x8d4430,copper=0xc06732,honey=0xe69443,gold=0xffbd36,lemon=0xffed89,
  sand=0xd4a06c,butter=0xf1c38c,ivory=0xffedc6,white=0xfffff3,
  sprig=0x287960,jade=0x41a653,leaf=0x79c33d,lime=0xc4e95a,
  red=0xc42a43,scarlet=0xfe4933,rose=0xff7790,petals=[white,lemon,scarlet,rose];
 let seed=8159;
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
 function circle(g,c,x,y,z,r,d=.075,n=10){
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
 // The same triangle lists work on the canvas and WebGL renderers.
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
 const land=plate(),glimmer=plate(),blocked=(x,z)=>world.blocked.has(x+','+z);
 function triangle(a,c,p,q,r){vertex(a,...p,c);vertex(a,...q,c);vertex(a,...r,c)}
 function quad(a,c,p,q,r,s){triangle(a,c,p,q,r);triangle(a,c,p,r,s)}
 function move(g,x,y,z,parent,fn){
  const m=motion(g,x,y,z);
  changes.push((t,s,cam,film)=>{
   m.visible=(!parent||parent.visible)&&abs(x-cam.position.x)<48&&abs(z-cam.position.z)<48;
   if(m.visible)fn(m,t,s,film,cam)
  })
 }
 // Beneath each district an irregular cone of basalt carries a clipped
 // promontory, with the cream stone courses visible on the approach.
 const isles=[[2,11,12,29,1.4],[18,11,28,31,1.3],[35,11,44,29,1.4],
  [50,8,74,26,4],[78,22,86,32,2],[61,34,84,47,4],[63,54,82,65,4],
  [35,47,56,62,4],[21,50,32,67,3],[4,45,18,63,3]];
 function isle(l,t,r,b,u){
  const a=l-.5,c=r+.5,d=t-.5,e=b+.5,x=(l+r)/2,z=(t+b)/2;
  const corner=[[a+u,d],[c-u,d],[c,d+u],[c,e-u],[c-u,e],[a+u,e],[a,e-u],[a,d+u]];
  for(let i=0;i<8;i++){
   const [p,q]=corner[i],[v,w]=corner[(i+1)%8],length=hypot(v-p,w-q);
   triangle(land,0x8ac948,[x,0,z],[v,0,w],[p,0,q]);
   let top=0;
   for(const [y,k] of [[-.17,leaf],[-.35,ivory],[-.76,sand],[-.88,gold],[-1.15,slate]]){
    quad(land,k,[p,top,q],[v,top,w],[v,y,w],[p,y,q]);top=y
   }
   const count=Math.ceil(length/1.52);
   let last=[p,-1.15,q];
   for(let j=1;j<=count;j++){
    const f=j/count,lx=p+(v-p)*f,lz=q+(w-q)*f;
    const low=[x+.68*(lx-x),j===count?-3:-2.09-2.61*rand(),z+.68*(lz-z)];
    const next=[lx,-1.15,lz],foot=j===1?[x+.68*(p-x),-3,z+.68*(q-z)]:last;
    quad(land,pick([slate,0x756e8b,stone]),[p+(v-p)*(j-1)/count,-1.15,q+(w-q)*(j-1)/count],next,low,foot);
    triangle(land,pick([ink,slate]),foot,low,[x,-7,z]);last=low
   }
   for(let j=0;j<length-.74;j+=2.3){
    const f=(j+.58)/length,gx=Math.round(p+(v-p)*f+(w-q)/length*.56),gz=Math.round(q+(w-q)*f-(v-p)/length*.56);
    if(!blocked(gx,gz)||(!blocked(gx,gz+1)&&i===4))continue;
    if(rand()>.2)flowers(gx,gz,1.2)
   }
  }
 }
 function flowers(x,z,w=1){
  mesh(base,gem,sprig,x,.22,z,w*.589,.43,.46);
  const k=pick(petals);
  for(let i=-1;i<=1;i++)mesh(base,gem,k,x+i*.26*w,.56+.14*rand(),z+.16*rand(),.16)
 }
 isles.forEach(a=>isle(...a));
 const spans=[[13,20,5],[13,27,5],[29,20,6],[29,27,6],[44,20,7],[73,23,7],[81,32,3,true],
  [64,26,9,true],[73,47,8,true],[55,58,9],[32,56,4],[18,56,4],[7,29,17,true],[38,29,19,true]];
 const boards=new Set();
 for(const [x,z,n,down] of spans){
  const g=group(base,x+(down?.5:0),0,z+(down?0:.5));if(down)g.rotation.y=-PI/2;
  for(let i=0;i<n;i++)for(let k=0;k<2;k++)boards.add((x+(down?k:i))+','+(z+(down?i:k)));
  box(g,brown,(n-1)/2,-.158,0,n,.33,2.08);
  for(let i=0;i<2*n;i++){
   const u=i*.5-.25;
   patch(land,pick([honey,sand,0xca7844,butter]),x+(down?.5:u),.034,z+(down?u:.5),down?2.12:.477,down?.477:2.12);
   for(const s of both)patch(land,brown,x+(down?.5+.77*s:u),.038,z+(down?u:.5+.77*s),.075,.075)
  }
  const count=Math.ceil(n/3);
  for(const s of both){
   box(g,copper,(n-1)/2,-.15,s*1.026,n,.21,.12);
   for(let i=0;i<=count;i++){
    const a=n*i/count-.38,h=n/count;
    box(g,oak,a,.274,s*1.05,.162,1.124,.162);
    box(g,gold,a,.783,s*1.05,.188,.133,.188);
    if(i===count)break;
    for(let k=0;k<2;k++)beam(g,butter,a+h*.5*k,k?.5:.705,s*1.05,a+h*.5*(k+1),k?.705:.5,s*1.05,.066)
   }
  }
 }
 const routes=[
  [51,20,65,21],[55,13,57,23],[53,12,56,13],[56,15,71,16],[64,12,66,17],[64,18,65,26],[69,15,71,24],[65,23,74,24],
  [78,23,82,24],[81,24,82,32],[81,28,84,29],[64,34,65,42],[64,37,70,38],[69,38,70,42],
  [81,34,82,43],[65,41,81,42],[73,41,74,47],[73,54,74,61],[63,58,76,59],[70,60,76,61],
  [38,47,39,56],[38,55,51,56],[50,53,52,59],[43,58,56,59],[43,55,44,59],[35,56,39,57],
  [21,56,32,57],[26,56,27,65],[24,62,29,63],[7,45,8,51],[8,50,10,51],[9,51,10,58],[10,57,16,58],[17,56,18,57]];
 for(let z=7;z<=68;z++)for(let x=1;x<87;x++){
  if(blocked(x,z)||boards.has(x+','+z)||x>=19&&x<=27&&z>=32&&z<=34)continue;
  const town=x<45&&z<=31;
  if(!town&&!routes.some(([l,t,r,b])=>x>=l&&x<=r&&z>=t&&z<=b)){
   if(rand()<.34){
    patch(land,pick([leaf,lime]),x+.4*rand(),.009,z-.4*rand(),.25,.068);
    patch(land,leaf,x-.28,.009,z+.24,.19,.094)
   }
   continue
  }
  const main=town&&((x===8||x===39)||x>=22&&x<=24||(z===20||z===21||z===27||z===28))||x===65;
  patch(land,sand,x,.013,z,1,1);
  patch(land,pick(main?[0xf6c979,0xe9af6b,0xedbd79]:[0xf7dcac,0xffe2b9,0xf6d4a2]),x,.021,z,.963,.969);
  if(main&&(x+z)%4===0)quad(land,copper,[x-.164,.026,z],[x,.026,z+.164],[x+.164,.026,z],[x,.026,z-.164]);
 }
 // Rose in the central square, inlaid with the four points of the compass.
 function compass(x,z,r){
  const pt=(a,l,y)=>[x+cos(a)*l*r,y,z+sin(a)*l*r];
  for(let i=0;i<24;i++)for(const [q,y,c] of [[1,.03,copper],[.94,.032,gold],[.85,.034,bay],[.74,.036,ivory]]){
   triangle(land,c,pt(0,0,y),pt((i+1)*tau/24,q,y),pt(i*tau/24,q,y))
  }
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   for(let s of both){
    const p=pt(a,i%2?.608:.92,.04),q=pt(a+s*PI/2,.123,.04),o=pt(a,0,.04);
    triangle(land,s>0?blue:ink,o,s>0?q:p,s>0?p:q)
   }
  }
  cyl(base,gold,x,.045,z,r*.119,.03)
 }
 compass(23,26.2,1.95);compass(56,20.5,1.32);compass(73.5,41.5,1.36);
 box(base,brown,23,-.28,33,9,.58,3);
 for(let i=0;i<7;i++){
  const z=31.7143+i*3/7;
  box(base,i%2?0xe79754:0xc47642,23,.014,z,9,.048,.401);
  for(let j=0;j<3;j++){
   const x=19.29+3.035*j+(i%2)*1.344;
   patch(land,oak,x,.043,z,.035,.421);
   for(const s of both)patch(land,brown,x+.13*s,.045,z,.067,.071)
  }
 }
 // Embroidered red landing mat with the little brass pilot wings.
 for(const [w,y,c] of [[3.127,.045,oak],[3.043,.047,gold],[2.86,.05,red],[2.515,.052,0x9f2434]])patch(land,c,23,y,33,w,2.989);
 function pin(x,z,r){
  for(let i=0;i<12;i++){
   const pt=(a,h,y)=>[x+h*r*sin(a*PI/6),y,z+h*r*cos(a*PI/6)];
   for(const [k,l,y] of [[gold,1,.057],[ivory,.792,.059],[bay,.641,.062]])triangle(land,k,pt(0,0,y),pt(i,l,y),pt(i+1,l,y))
  }
  for(const s of both)for(let i=0;i<3;i++){
   const u=r*(2.485-.35*i);
   const v=z+r*(i*.426-.428),x0=x+s*r*.82,h=.059;
   quad(land,i===0?lemon:gold,[x0,h,v],[x+s*u,h,v-.287*r],[x+s*(u-.146*r),h,v+.076*r],[x0,h,v+.331*r])
  }
  quad(land,lemon,[x-r*.322,.066,z],[x,.066,z+.5*r],[x+r*.322,.066,z],[x,.066,z-.5*r])
 }
 pin(23,33.042,.456);
 for(const s of both){
  for(const a of [1.259,1.476])patch(land,gold,23+s*a,.056,33,.034,3);
  for(let i=0;i<7;i++)patch(land,gold,23+s*1.364,.056,31.749+i*.413,.072,.118)
 }
 for(let s of both)for(let i=0;i<3;i++){
  cyl(base,oak,23+s*4.55,.11,31.93+1.24*i,.16,1.55);
  cyl(base,gold,23+s*4.55,.746,31.93+1.24*i,.182,.16)
 }
 function flag(g,x,y,z,d=1){
  box(g,oak,x,y+.82,z,.092,1.86,.092);
  rock(g,gold,x,y+1.8,z,.137);
  const a=plate();
  triangle(a,scarlet,[x,y+1.64,z],[x,y+.94,z],[x+d*1.38,y+1.29,z+.21]);
  triangle(a,gold,[x,y+1.64,z+.02],[x,y+1.51,z+.02],[x+d*1.38,y+1.29,z+.23]);
  g.add(surface(a))
 }
 // Window inlays have a flat back and a projecting sill.
 function windowPane(g,x,y,z,w,h){
  const a=plate();
  function pane(k,x,y,z,w,h){quad(a,k,[x-w/2,y-h/2,z],[x+w/2,y-h/2,z],[x+w/2,y+h/2,z],[x-w/2,y+h/2,z])}
  pane(bay,x,y,z+.051,w,h);pane(mint,x,y,z+.086,w*.68,h*.81);
  pane(teal,x,y+h*.212,z+.097,w*.68,h*.386);
  pane(gold,x,y,z+.108,w,.067);
  pane(butter,x,y-.51*h,z+.093,w+.15,.135);
  g.add(surface(a))
 }
 function arch(g,x,y,z,r,d,c){
  box(g,c,x,y*.5,z,r*2,y,d);
  circle(g,c,x,y,z,r,d,16)
 }
 function door(g,z,r=.54,y=1.32){
  arch(g,0,y,z,r,.22,brown);arch(g,0,y,z+.067,r*.81,.178,oak);
  for(let s of both)box(g,copper,s*.324*r,y*.575,z+.173,r*.475,y*.87,.08);
  rock(g,gold,r*.45,y*.49,z+.213,.102);
  box(g,ivory,0,.086,z+.135,2.3*r,.18,.35)
 }
 function dome(g,x,y,z,r,h,k){
  for(const [a,b,c,d,col] of [[0,.087,1.05,1.04,ink],[.087,.14,1.05,1,gold],[.14,.43,1,.92,k],[.43,.69,.936,.74,k],[.69,.835,.753,.54,k],[.835,1,.54,.075,k]]){
   cyl(g,col,x,y+h*(a+b)/2,z,r*c,h*(b-a),d/c,12)
  }
  rock(g,gold,x,y+h,z,r*.14)
 }
 function clock(g,x,y,z,r){
  for(const [a,b,k] of [[0,1,brown],[.063,.926,gold],[.125,.745,white]])circle(g,k,x,y,z+a,r*b,.14,16);
  for(let s of both)beam(g,brown,x,y,z+.21,x+r*.48*s,y+(s>0?.46:.25)*r,z+.21,r*.1);
  rock(g,copper,x,y,z+.23,r*.131)
 }
 function wings(g,y,z,r){
  for(const s of both)for(let k=0;k<3;k++){
   beam(g,k?ivory:gold,s*.58*r,y+(.23-.26*k)*r,z,s*(2.04-.31*k)*r,y+(.718-.346*k)*r,z-.051,.161*r)
  }
 }
 // The gearing, rotor and status lens share a centre. The first two
 // seconds of the repair shot take each mill from locked to full speed.
 function mill(x,east){
  const g=group(),k=east?teal:blue,z=11;
  const hubY=5.15;
  cyl(g,stone,0,-.69,0,1.73,1.2,1.46,12);
  cyl(g,ivory,0,2.97,0,2.41,5.96,.653,12);
  for(const [h,r,d,c] of [[.172,2.495,.346,copper],[.48,2.43,.27,butter],[2.68,2.132,.42,oak],[2.84,2.178,.092,gold],[5.91,1.85,.261,copper]]){
   cyl(g,c,0,h,0,r,d,1,12)
  }
  for(let i=0;i<12;i++){
   const u=group(g);u.rotation.y=tau*i/12;
   rock(u,gold,0,2.63,2.121,.131);
   if(i!==0)windowPane(u,0,1.52,2.19,.54,1.24);
   if(i>1&&i<11)windowPane(u,0,4.431,1.782,.52,.994)
  }
  dome(g,0,6.02,0,1.907,1.888,k);flag(g,0,7.75,0,east?1:-1);
  door(g,2.35,.68,1.512);
  circle(g,brown,0,hubY,1.93,.879,.641);
  circle(g,gold,0,hubY,2.256,.811,.19);
  const owner=landmark(g,x,z,5.04,4.97,9.72);
  const blades=group(),lit=group();
  for(let i=0;i<4;i++){
   const a=group(blades);a.rotation.z=i*PI/2;
   box(a,brown,0,1.945,0,.161,3.86,.14);
   const cloth=plate();
   quad(cloth,white,[.076,.965,0],[.83,1.443,-.256],[.834,3.654,-.256],[.076,3.654,0]);
   quad(cloth,scarlet,[.067,3.654,0],[.834,3.654,-.256],[.834,3.865,-.256],[.067,3.865,0]);
   a.add(surface(cloth));
   box(a,copper,.83,2.668,-.251,.066,2.453,.07);
   for(let j=0;j<=4;j++){
    const v=1.443+j*.602;
    beam(a,j===4?gold:honey,0,v,.03,.937,v,-.286,.077)
   }
   box(a,k,.117,2.58,.051,.137,2.431,.035)
  }
  for(const [u,r,c] of [[.041,.812,brown],[.142,.684,gold],[.24,.561,bay],[.31,.423,honey]])circle(blades,c,0,0,u,r,.132,12);
  circle(lit,mint,0,0,.393,.442,.061);
  sparkle(lit,0,0,.47,.333,white);
  const on=s=>s.mills?.includes(east?'eastMill':'westMill');
  let phase=0;
  move(blades,x,hubY,z+2.474,owner,(m,t,s,film)=>{
   const dir=east?1:-1,ramp=film?.kind==='rotor'&&film.east===east;
   const speed=east?1.22:1.06;
   if(ramp&&t){
    const a=max(0,film.age-.23);
    phase=speed*(a<=1.84?a*a/3.68:a-.92)-t*speed
   }
   m.rotation.z=dir*(.41+(on(s)&&t?t*speed+phase:0))
  });
  move(lit,x,hubY,z+2.474,owner,(m,t,s,film)=>{
   m.visible=on(s)&&(!(film?.kind==='rotor'&&film.east===east)||film.age>.54)
  })
 }
 mill(8,false);mill(39,true);
 function tower(g,x,z,h,r,k,timed){
  cyl(g,ivory,x,h*.5,z,r,h,1,12);
  for(const [y,d,c] of [[.243,.48,sand],[h*.654,.25,copper],[h-.117,.28,gold]])cyl(g,c,x,y,z,r*1.083,d,1,12);
  for(let j=0;j<4;j++){
   const u=group(g,x,0,z);u.rotation.y=j*PI/2;
   for(let i=1;i<4;i++)windowPane(u,0,h*.167*i,r,r*.589,h*.121);
   if(timed&&j===0)clock(u,0,h*.817,r,r*.899);
   else windowPane(u,0,h*.833,r,r*.589,h*.19)
  }
  dome(g,x,h,z,r*1.19,r*1.94,k);
  flag(g,x,h+r*1.91,z,Math.sign(x))
 }
 // Clock towers on both sides of the wind shaft. When both rotors
 // are live the chevrons light up and a spiral of air rises off the disk.
 function lift(){
  const g=group(),lights=group(),current=group();
  arch(g,0,5.086,0,3.107,4.552,copper);
  for(const [z,r,c] of [[2.27,2.993,gold],[2.39,2.78,oak],[2.502,2.638,blue],[2.613,2.32,ink]]){
   arch(g,0,5.086,z,r,.163,c)
  }
  for(let i=0;i<=14;i++){
   const a=i*PI/14;
   rock(g,ivory,2.899*cos(a),5.086+2.899*sin(a),2.39,.135)
  }
  for(const s of both){
   tower(g,s*3.819,1.2,7.13,1.075,s===1?teal:blue,true);
   box(g,copper,s*2.251,2.715,2.858,.63,5.421,.58);
   box(g,lemon,s*2.251,2.86,3.185,.174,3.919,.127);
   box(lights,mint,s*2.251,2.86,3.247,.228,3.943,.074);
   for(let y of [.668,5.045])box(g,ivory,s*2.251,y,2.878,.861,.374,.821);
   for(let j=0;j<3;j++){
    const v=3.994-j*.871,b=1.03-j*.178;
    beam(g,gold,0,v,2.805,s*b,v-.518,2.805,.229);
    beam(lights,mint,0,v,2.928,s*b,v-.518,2.928,.246)
   }
  }
  wings(g,7.693,2.808,1.13);
  for(const [r,z,k] of [[1.015,2.595,brown],[.92,2.715,gold],[.69,2.805,bay]])circle(g,k,0,7.639,z,r,.166,16);
  for(let s of both)beam(g,lemon,0,7.945,2.982,s*.424,7.479,2.982,.16);
  for(const [r,y,k] of [[2.91,.137,oak],[2.82,.278,gold],[2.636,.412,bay],[2.05,.555,teal]]){
   cyl(g,k,0,y,2.67,r,.17,1,24).scale.z=r*.282
  }
  cyl(lights,mint,0,.638,2.67,1.89,.086,1,24).scale.z=.586;
  // Amber and teal glazing above the lift doors.
  const panes=plate();
  for(let i=0;i<16;i++){
   const p=(j,r)=>[r*cos(j*PI/16),5.121+r*sin(j*PI/16),2.701];
   quad(panes,[bay,blue,teal,bay][i%4],p(i,.719),p(i,2.116),p(i+1,2.116),p(i+1,.719));
   beam(g,butter,...p(i,.719),...p(i,2.116),.042)
  }
  g.add(surface(panes));
  circle(g,copper,0,5.127,2.769,.703,.123);
  circle(g,gold,0,5.127,2.847,.587,.116);
  circle(g,bay,0,5.127,2.912,.439,.068);
  mesh(g,gem,lemon,0,5.127,2.969,.201,.362,.077);
  mesh(lights,gem,mint,0,5.127,3.031,.242,.41,.076);
  for(const s of both){
   box(g,bay,s*1.838,2.571,2.71,.185,4.263,.046);
   for(let j=0;j<5;j++){
    const h=1.211+j*.693;
    mesh(g,gem,copper,s*1.842,h,2.755,.127,.184,.064);
    mesh(lights,gem,mint,s*1.842,h,2.826,.127,.184,.067)
   }
  }
  const owner=landmark(g,23,12,9.96,6.64,10.98);
  move(lights,23,0,12,owner,(m,t,s)=>{m.visible=s.mills?.length===2});
  for(let i=0;i<29;i++){
   const a=i*.53;
   mesh(current,gem,i%3?mint:white,cos(a)*1.84,i*.142+.927,sin(a)*1.84,.192,.066,.062)
  }
  const helix=batch(current),shaft=group(dynamic,23,0,15.014);
  shaft.scale.z=.245;shaft.add(helix);
  changes.push((t,s)=>{
   shaft.visible=(!owner||owner.visible)&&s.mills?.length===2;
   if(shaft.visible){
    helix.rotation.y=-1.457*t;
    helix.position.y=.164*sin(2.35*t)
   }
  })
 }
 lift();
 function plus(g,x,y,z,k){
  box(g,k,x,y,z,.268,.986,.119);box(g,k,x,y,z,.986,.268,.119)
 }
 function cottage(x,z,hot=false,service=0){
  const g=group(),k=hot?red:service?teal:blue;
  if(!service)patch(land,shadow,x+.063,.011,z+.094,2.982,1.836);
  box(g,ivory,0,1.046,0,2.71,2.097,1.682);
  box(g,sand,0,.208,0,2.769,.398,1.786);
  box(g,oak,0,2.039,0,3.094,.215,2.054);
  for(let s of both){
   box(g,copper,1.255*s,1,0,.133,2,1.779);
   windowPane(g,.877*s,1.122,.852,.481,.874);
   const u=group(g,s*1.35,0,0);u.rotation.y=s*PI/2;
   windowPane(u,0,1.139,0,.799,.921)
  }
  door(g,.875,.437,1.18);
  for(let i=0;i<3;i++){
   const r=(1.681-.301*i)*Math.SQRT2;
   const cap=group(g);cap.scale.z=.717;
   const tile=cyl(cap,i%2?k:hot?scarlet:service?0x36c1c9:0x279ad5,0,2.292+i*.386,0,r,.434,(r-.49)/r,4);
   tile.rotation.y=PI/4
  }
  box(g,gold,0,3.313,0,1.683,.129,1.081);
  box(g,butter,.803,3.192,-.378,.44,.962,.431);box(g,oak,.803,3.667,-.378,.569,.246,.558);
  if(service){
   circle(g,gold,0,2.563,1.207,.719,.363);circle(g,white,0,2.563,1.415,.587,.072);
   if(hot)plus(g,0,2.563,1.508,red);
   else{
    box(g,teal,0,2.454,1.503,.72,.522,.119);
    for(let s of both)beam(g,bay,.23*s,2.709,1.503,.085*s,2.942,1.503,.076)
   }
   g.rotation.y=hot?.806:-.821
  }else{
   circle(g,gold,0,2.643,.962,.314,.298);circle(g,mint,0,2.643,1.131,.223)
  }
  landmark(g,x,z,service?2.792:2.981,service?2.78:2.012,3.88)
 }
 for(let [x,z,k] of [[4,18,1],[43,18],[3,24],[44,24,1],[53,16],[60,12],[72,14,1],[60,24,1],[68,41],[80,38],[67,57],[78,60,1],[47,53],[24,55,1],[16,48]])cottage(x,z-.5,k);
 for(let s of both){
  const x=23+s*4.96;
  box(base,stone,x,-.513,30.179,3.125,.927,3.35);
  box(base,butter,x,-.175,30.179,3.253,.358,3.467);
  cottage(x,30.179,s===-1,1)
 }
 function envelope(g,x,y,z,r){
  const a=group(g,x,y,z);a.scale.setScalar(r);
  box(a,gold,0,0,0,1.568,1.021,.137);box(a,white,0,0,.065,1.457,.899,.092);
  for(let s of both){
   beam(a,butter,s*.655,-.383,.124,0,.101,.124,.067);
   beam(a,red,s*.699,.39,.18,0,-.105,.18,.07)
  }
  circle(a,scarlet,0,-.105,.227,.141)
 }
 function sortingOffice(){
  const g=group();
  box(g,butter,0,1.83,0,8.847,3.68,2.471);
  box(g,ivory,0,2.516,0,4.262,5.031,3.177);
  for(let s of both){
   tower(g,3.231*s,0,4.176,1.203,blue,false);
   box(g,copper,1.628*s,1.746,1.588,.599,3.497,.408);
   windowPane(g,1.628*s,1.92,1.806,.521,1.446);
   const u=2.157*s;
   box(g,oak,u,.608,1.603,.177,1.198,.171);
   box(g,red,u,1.282,1.599,.907,1.193,.636);
   box(g,brown,u,1.569,1.922,.691,.147,.098);
   envelope(g,u,1.088,1.92,.306)
  }
  dome(g,0,4.751,0,2.361,2.473,teal);
  mesh(g,gem,gold,0,7.66,0,.155,.637,.155);
  door(g,1.634,1.026,1.889);
  wings(g,4.206,1.966,1.383);
  circle(g,copper,0,4.12,2.121,1.38,.242,16);circle(g,gold,0,4.12,2.239,1.272,.136,16);
  circle(g,bay,0,4.12,2.36,1.141,.176,16);envelope(g,0,4.086,2.492,1.005);
  const main=landmark(g,65,9.6,9.112,4.356,8.42);
  const letters=group();
  for(let i=0;i<5;i++)envelope(letters,(i-2)*.75,sin(i*1.44)*.44,0,.227);
  move(letters,65,2.91,12.761,main,(m,t,s,f)=>{
   const scene=f?.kind==='skyCard'&&f.page==='letter';
   m.visible=scene||!(s.flight?.step>=1);
   m.position.x=65+1.383*cos(.918*t);
   m.position.y=(scene?5.535:3.097)+.492*sin(.918*t);m.rotation.z=.209*sin(t)
  })
 }
 sortingOffice();
 function market(x,z,k){
  const g=group();
  patch(land,shadow,x+.052,.011,z+.126,2.883,1.616);
  box(g,oak,0,.427,0,2.687,.84,1.272);box(g,butter,0,.861,0,2.932,.178,1.438);
  for(let s of both)box(g,copper,1.229*s,1.118,0,.131,2.218,.137);
  for(let j=0;j<7;j++){
   const a=j%2?white:k,v=(j-3)*.411;
   box(g,a,v,2.21,0,.409,.146,1.856).rotation.x=.197;
   box(g,a,v,1.939,.89,.409,.271,.124);
   if(j>0&&j<6)rock(g,k===scarlet?pick([leaf,scarlet,lemon]):pick([mint,teal,blue]),v,1.069,.152,.233)
  }
  landmark(g,x,z,2.819,1.826,2.45)
 }
 for(const a of [[19,23,teal],[27,23,scarlet],[60,13.5,scarlet],[67,18.5,teal],[76,61.5,scarlet],[41,54.5,teal],[28,54.5,teal],[7,55.5,scarlet]])market(...a);
 for(const [x,z] of [[54,22],[62,15],[70,21],[69,19],[52,58]]){
  rock(base,oak,x,.428,z,.571,.628,.517);cyl(base,gold,x,.831,z,.316,.162);
  envelope(base,x,.426,z+.396,.336)
 }
 function pond(x,z,rx,rz,bath){
  for(const [r,h,k] of [[1.09,.144,stone],[1.043,.256,ivory],[.963,.306,teal],[.856,.325,0x43d3e4]]){
   const p=cyl(base,k,x,h*.5,z,rx*r,h,1,16);p.scale.z=rz*r
  }
  for(let j=0;j<12;j++){
   const a=tau*j/12,u=x+cos(a)*rx*.814,v=z+sin(a)*rz*.824;
   rock(base,leaf,u,.334,v,.318,.079,.227);
   if(j%3===0)rock(base,rose,u,.451,v,.157)
  }
  if(!bath)return;
  const g=group();
  for(const s of both){
   for(let i=0;i<4;i++)rock(g,i%2?slate:stone,s*(2.413+i*.114),.396+.439*i,-.317,.84-i*.04,.53,.601);
   box(g,oak,s*2.492,1.818,-.297,.291,2.91,.292);
   box(g,copper,s*1.998,3.155,-.297,1.84,.304,.363);
   box(g,gold,s*1.202,3.155,-.297,.303,.379,.433);
   box(g,0x33bce3,s*1.202,1.664,-.297,.404,2.79,.37);
   box(g,mint,s*1.259,1.664,-.092,.176,2.791,.039);
   rock(g,ice,s*1.202,.423,-.297,.593,.224,.531)
  }
  circle(g,bay,0,3.558,-.274,.738,.196);plus(g,0,3.558,-.138,mint);
  const owner=landmark(g,x,z,6.156,1.44,4.36);
  for(let i=0;i<3;i++){
   const fog=group();
   for(let j=-1;j<=1;j++)rock(fog,ice,.207*j,.082*sin(i*j),0,.277,.162,.221);
   move(fog,x+(i-1)*1.226,.6,z+.071,owner,(m,t,s,f)=>{
    const a=(i*.313+t*.418)%1;
    m.position.y=.55+2.216*a;m.position.x=x+(i-1)*1.216+.123*sin(7*a);
    m.scale.setScalar(sin(a*PI)*(f?.page==='spring'?1.19:.72))
   })
  }
 }
 pond(14,55,2.548,1.294,true);pond(74,37,2.19,1.328);pond(43,51,1.746,1.226);
 // A tethered mail packet sits level with the Frostlock boarding plank.
 // A broad hit box lets the camera hide the canopy after disembarking.
 function sailcloth(g,x,y,z,r,rx,ry,k,zeppelin=false){
  const shell=plate(),segments=zeppelin?16:12;
  function p(i,j){
   const u=PI*(i/8-.5),a=j*tau/segments,f=r*cos(u);
   return zeppelin?[x+rx*sin(u),y+ry*cos(u)*cos(a),z+f*sin(a)]:[x+rx*cos(u)*sin(a),y+ry*sin(u),z+f*cos(a)]
  }
  for(let i=0;i<8;i++)for(let j=0;j<segments;j++){
   const c=i===0||i===7?copper:(i===1||i===6)?gold:j%2===0?k:ivory;
   quad(shell,c,p(i,j),p(i,j+1),p(i+1,j+1),p(i+1,j))
  }
  g.add(surface(shell))
 }
 function ferry(){
  const g=group(),hull=group(base,23,0,36.635);
  for(const [y,k,w,d,h] of [[-1.279,brown,2.955,1.022,.622],[-.782,copper,3.452,1.338,.477],[-.403,oak,3.663,1.57,.344],[-.173,gold,3.721,1.671,.156],[-.072,sand,3.636,1.625,.102]]){
   const o=cyl(hull,k,0,y,0,w,h,1,18);o.scale.z=d
  }
  for(let s of both){
   for(let i=-2;i<=2;i++)circle(hull,mint,i*.836,-.638,s*(1.313-.046*i*i),.148,.254);
   for(let q of both){
    beam(g,brown,s*2.647,0,q*.743,s*3.128,3.91,q*1.285,.066);
    beam(g,ivory,s*2.647,0,q*.743,s*.772,3.064,q*1.684,.054);
    box(g,copper,s*2.632,.349,q*.76,.141,.777,.141);rock(g,gold,s*2.632,.813,q*.76,.17)
   }
   circle(g,blue,0,4.296,s*1.886,.868,.144);
   circle(g,gold,0,4.296,s*1.968,.733,.096);
   mesh(g,gem,blue,0,4.296,s*2.029,.416,.609,.112)
  }
  box(g,bay,-.05,.448,0,2.773,.949,1.332);
  box(g,gold,-.05,.909,0,3.089,.087,1.564);
  for(let s of both)for(let i=-2;i<=2;i++)box(g,mint,i*.512,.532,s*.672,.365,.427,.071);
  sailcloth(g,0,4.295,0,1.89,5.073,1.988,scarlet,true);
  for(let s of both)mesh(g,gem,s<0?scarlet:gold,-4.413,4.296+s*.891,0,1.351,.969,.141).rotation.z=-s*.484;
  const owner=landmark(g,23,36.635,9.687,4.241,6.453);
  box(base,oak,23,-.224,34.874,2.31,.36,.981);
  for(let i=0;i<4;i++)box(base,i%2?copper:honey,23,-.039,34.603+.243*i,2.311,.051,.22);
  for(const s of both){
   box(base,gold,23+1.146*s,-.025,34.866,.066,.073,1.063);
   box(base,bay,23+1.058*s,-.016,34.866,.109,.064,1.063);
  }
  for(let i=-2;i<=2;i++)box(hull,0xc98853,0,-.026,i*.399,5.771-i*i*.348,.019,.023);
  const rotor=group();
  for(let i=0;i<3;i++){
   const a=group(rotor);a.rotation.x=tau*i/3;
   mesh(a,gem,brown,0,.527,0,.085,.621,.143)
  }
  rock(rotor,gold,0,0,0,.216);
  move(rotor,19.354,.146,36.635,owner,(m,t)=>m.rotation.x=t*3.34)
 }
 ferry();
 // The Foundry lift unlocks after the Eye of the Storm.
 {
  const g=group();
  for(const [c,y,r] of [[oak,.034,1.011],[gold,.05,.948],[ink,.063,.829],[slate,.074,.756]])cyl(g,c,0,y,0,r,.018,1,12);
  for(let j=0;j<8;j++)rock(g,lemon,.885*sin(j*PI/4),.067,.885*cos(j*PI/4),.047,.028,.047);
  for(let j=0;j<2;j++)for(const s of both)beam(g,gold,0,.086,.424-.355*j,.43*s,.086,.166-.355*j,.043,.125);
  move(g,26,0,28,null,(m,t,s)=>{m.visible=!!s.read});
  const lamp=group();
  box(lamp,ink,0,.614,0,.105,1.225,.105);
  box(lamp,copper,0,.391,0,.274,.785,.274);
  box(lamp,ink,0,1.471,0,.649,.789,.245);
  for(let j=0;j<2;j++)for(const s of both)beam(lamp,gold,0,1.262+j*.236,.152,.214*s,1.431+j*.236,.152,.078);
  cyl(lamp,gold,0,1.931,0,.28,.122);
  rock(lamp,lemon,0,2.119,0,.214,.235,.214);
  box(lamp,oak,0,.083,0,.379,.166,.379);
  const marker=landmark(lamp,26.972,29.083,.657,.585,2.35);
  // The host refreshes cutaways before running this update.
  changes.push((t,s)=>{if(marker&&!s.read)marker.visible=false})
 }
 // The parcel from the upper launch changes both garden beds.
 {
  const blooms=group();
  for(let s of both){
   const x=23+s*3.243,z=25;
   if(!blocked(Math.round(x),z))continue;
   box(base,oak,x,.294,z,1.638,.567,.619);
   box(base,honey,x,.512,z,1.758,.245,.753);
   for(let i=-2;i<=2;i++){
    const u=x+.296*i,v=.856+.099*cos(i*2.866);
    mesh(base,gem,jade,u,.719,z,.284,.328,.317);
    rock(blooms,i%2?scarlet:rose,u,v+.119,z,.226,.206,.206);
    mesh(blooms,gem,lemon,u,v+.132,z+.199,.096)
   }
  }
  const flowers=motion(blooms);changes.push((t,s)=>{flowers.visible=!!s.delivered})
 }
 const balloons=[[15,5,25,scarlet],[31,4,18,teal],[82,25,22,red],[85,26,16,blue],[79,30,20,teal],[76,15,23,red],[54,41,18,blue],[46,38,21,red],[3,42,17,gold],
   [-4,10,21,red],[18,3,15,blue],[33,5,18,scarlet],[46,6,13,teal],[15,38,18,blue],[60,53,24,red],[34,67,16,teal]];
 for(const [x,z,a,k] of balloons){
  const g=group(),r=a/16,anchored=x>78,y=anchored?0:1.47+rand()*5;
  box(g,oak,0,.436,0,.971,.741,.917);
  box(g,honey,0,.765,0,1.075,.196,1.073);
  for(const s of both)for(const q of both)beam(g,brown,s*.451,.738,q*.419,s*r*.691,2.995,q*r*.461,.041);
  sailcloth(g,0,2.363+r,0,r,r,r*1.23,k);
  box(g,gold,0,2.11,0,.454,.224,.454);
  if(anchored)landmark(g,x,z,1.85*r,1.85*r,2.494+r*2.313);
  else move(g,x,y,z,null,(m,t)=>{m.position.y=y+.47*sin(1.045*t+x);m.rotation.y=.224*sin(t*.5)})
 }
 for(const [x,z,a,k] of [[78,40,14,scarlet],[76,40,21,teal],[81,45,12,red],[80,45,16,teal],[84,30,12,red]]){
  const g=group(),q=a/16,u=-2*q,v=5.34*q;
  beam(g,ivory,0,.13,0,u,v,0,.029);
  const cloth=plate();
  for(const s of both)for(const d of both)triangle(cloth,s===d?k:gold,[u,v,0],[u+s*q*.791,v,.098],[u,v+d*q,.114]);
  g.add(surface(cloth));
  for(let j=0;j<3;j++)mesh(g,gem,j%2?white:k,u+.288*j,v-q-.113-j*.385,.128,.223,.14,.051);
  move(g,x,0,z,null,(m,t)=>{m.rotation.x=.17*sin(.726*t+z);m.rotation.z=.079*sin(1.4*t+x)})
 }
 const groves=[[3,13],[5,14],[11,14],[35,14],[43,13],[2,16],[44,16],[2,21],[44,21],[2,27],[44,27],[18,18],[28,18],
  [55,10],[58,11],[72,13],[51,16],[51,23],[61,19],[67,22],[72,22],
  [85,28],[63,38],[69,36],[78,37],[83,41],[64,44],[82,44],[71,46],
  [69,56],[75,56],[80,59],[79,63],[66,62],[52,49],[49,50],[54,54],
  [36,53],[38,60],[46,61],[54,61],[23,54],[27,52],[30,54],[30,62],
  [23,63],[28,66],[6,49],[12,47],[16,51],[6,54],[7,58],[14,61]];
 for(const [x,z] of groves){
  if(!blocked(x,z))continue;
  const g=group(),s=.69+.406*rand(),flowering=x>=21&&x<=40&&z>=50;
  rock(g,shadow,0,.046,0,.83,.084,.737);
  box(g,oak,0,1,0,.276,2,.273);
  rock(g,flowering?red:sprig,-.347,2.056,.16,.943,.719,.782);
  rock(g,flowering?rose:jade,.439,2.405,-.168,.99,.943,.911);
  rock(g,flowering?0xffbaba:leaf,-.121,3.124,.027,.864,.821,.879);
  rock(g,flowering?white:lime,-.214,3.603,.118,.609,.445,.596);
  g.scale.set(s,1.097+.12*s,s);
  landmark(g,x,z,1.532*s,1.429*s,4.63)
 }
 for(const [x,z] of [[58,25],[72,25],[67,46],[55,56],[31,59],[23,60],[10,47],[16,61],[18,26],[28,26],[5,27],[42,27]]){
  if(!blocked(x,z))continue;
  const g=group();flag(g,0,.916,0);cyl(g,oak,0,.657,0,.079,1.31);cyl(g,gold,0,.182,0,.217,.364,.726);
  landmark(g,x,z,.403,.41,2.925)
 }
 for(const [x,z] of [[52,19],[59,18],[69,14],[69,22],[62,40],[76,44],[66,60],[48,57],[23,58],[11,60],
   [6,16],[10,16],[37,16],[41,16],[6,22],[11,22],[36,22],[41,22],[19,18],[27,18],[21,25],[25,25],[19,28],[27,28],[20,30],[26,30]]){
  if(!blocked(x,z))continue;
  const g=group();
  patch(land,shadow,x,.013,z,.544,.544);
  box(g,brown,0,.893,0,.119,1.783,.119);
  box(g,copper,0,.228,0,.324,.456,.324);
  box(g,gold,0,.477,0,.271,.124,.271);
  box(g,gold,0,1.567,0,.402,.167,.402);
  mesh(g,gem,lemon,0,1.958,0,.359,.536,.359);
  cyl(g,blue,0,2.323,0,.334,.381,.168,6);
  landmark(g,x,z,.647,.647,2.571)
 }
 for(const [x,z,n] of [[52,24,6],[75,45,4],[39,61,7],[6,61,6],[67,64,9]]){
  const g=group(),a=plate();
  for(const s of both)box(g,copper,n*s/2,1.35,0,.11,2.711,.11);
  const h=i=>2.729-.288*sin(i*PI/n);
  for(let j=0;j<n;j++){
   const x=j-n/2,y=h(j),b=h(j+1);
   beam(g,brown,x,y,0,x+1,b,0,.047);
   triangle(a,[teal,scarlet,gold,white][j%4],[x+.089,y,0],[x+.5,y-.568,.162],[x+.917,b,0])
  }
  g.add(surface(a));landmark(g,x+n/2,z,n+.127,.193,2.828)
 }
 for(const [x,z] of [[4,29],[43,29],[53,26],[69,26],[79,47],[66,65],[48,62],[12,63]]){
  const spray=group();
  for(let j=-4;j<=4;j++){
   const w=x+j*.191,d=z+.61+.176*cos(j*.498),y=-6-4*rand();
   quad(glimmer,pick([0x3eceec,0x5addf1,0x8ef4fb,mint]),[w,.175,d],[w,y,d+.603],[w+.193,y,d+.603],[w+.193,.175,d]);
   patch(glimmer,mint,w,.158,z+.421,.204,1.043);
   rock(base,ice,w,.182,d,.247,.242,.232);
   mesh(spray,gem,white,j*.197,-rand()*4.752,.11+.042*rand(),.051,.537,.052)
  }
  move(spray,x,0,z+1.014,null,(m,t)=>{m.position.y=-((t*2.7+x)%2.84);m.position.z=z+1.056-.056*m.position.y})
 }
 // Small gliding silhouettes follow the current above the north ridge.
 {
  const wings=plate();
  for(let i=0;i<5;i++){
   const x=i*1.47,y=-abs(2-i)*.52,z=abs(2-i)*1.17;
   for(const d of both){
    const c=i%2?slate:bay;
    triangle(wings,c,[x,y,z],[x+d*.42,y+.347,z-.098],[x+d*.412,y+.146,z+.162]);
    triangle(wings,c,[x+d*.412,y+.146,z+.162],[x+d*.42,y+.347,z-.098],[x+d*.891,y+.264,z+.117])
   }
  }
  const flock=surface(wings,true);
  dynamic.add(flock);
  changes.push(t=>{
   flock.position.set(27+21.126*sin(.111*t),8.992+.794*sin(.58*t),-6+2.443*cos(.111*t));
   flock.rotation.z=.064*sin(.713*t)
  })
 }
 // A dawn sky around the moving camera. The lower cloud bank is
 // fixed to the chart so its near side moves beneath the crossing.
 const sky=plate(),stops=[
  [-2,0x7ca2d0],[-.479,0x87b9d9],[-.23,0x9eccee],[-.073,0xffcfaf],[.046,0xffebbe],
  [.146,0xafeae5],[.264,0x68d4f9],[.547,0x219be1],[1,0x2067bf],[2,0x2551ba]];
 const rim=(i,h)=>[80*cos(i*PI/12),80*h,80*sin(i*PI/12)];
 for(let i=0;i<24;i++)for(let j=1;j<stops.length;j++){
  const [v,c]=stops[j-1],[u,d]=stops[j];
  const lo=new T.Color(c),hi=new T.Color(d),n=j===1||j>=8?1:5;
  for(let k=0;k<n;k++){
   const l=v+k*(u-v)/n,h=l+(u-v)/n;
   const col=lo.clone().lerp(hi,k/n).toArray(),top=lo.clone().lerp(hi,(k+1)/n).toArray();
   sky.p.push(...rim(i,l),...rim(i,h),...rim(i+1,h),...rim(i,l),...rim(i+1,h),...rim(i+1,l));
   sky.c.push(...col,...top,...top,...col,...top,...col)
  }
 }
 for(const [r,k,h] of [[5.711,0xffdf8b,1],[4.793,0xfff4b5,.983],[4.375,0xffffe1,.97]]){
  const sun=i=>[24*h+r*cos(i*PI/16),11*h+r*sin(i*PI/16),-54*h+.41*r*cos(i*PI/16)];
  for(let i=1;i<31;i++)triangle(sky,k,sun(0),sun(i),sun(i+1))
 }
 function cloud(a,x,y,z,w,d,h,b){
  for(let i=0;i<7;i++){
   const p=(i,f,l)=>[x+w*f*sin(i*tau/7),y+l*h,z+d*f*cos(i*tau/7)];
   triangle(a,b?0xfff9e4:0xeefbff,p(i,.76,.731),p(i+1,.76,.731),p(0,0,1));
   quad(a,b?0xfbe0d2:0xd1e9fc,p(i,1,0),p(i+1,1,0),p(i+1,.76,.731),p(i,.76,.731));
   triangle(a,b?0xcdc7df:0xa9cdec,p(i+1,1,0),p(i,1,0),p(0,0,-.34))
  }
 }
 for(let i=0;i<16;i++){
  const a=i*tau/16,v=rand()*5-5;
  for(let j=-2;j<=2;j++){
   const u=a+.076*j,r=rand()*2+6-1.67*abs(j);
   cloud(sky,67*cos(u),v+rand()*1.36,67*sin(u),r*1.389,r,r*.86,true)
  }
 }
 for(let i=0;i<63;i++){
  const x=rand()*138-22,z=rand()*117-28,y=-9-rand()*6;
  for(let j=-1;j<=1;j++){
   const r=rand()*2.76+4.78-1.287*abs(j);
   cloud(glimmer,x+j*3.78,y+1.63*rand(),z,r*1.313,r*.938,r*.729)
  }
 }
 for(let j=0;j<19;j++){
  const a=j*tau/19,x=44+62.7*cos(a),z=38+52.5*sin(a),r=1.726+2.537*rand(),y=rand()*11-3.842;
  cyl(base,slate,x,y-r,z,r*.038,r*2.277,27,7);
  cyl(base,jade,x,y+.253,z,r*1.072,.691,.963,7);
  for(let s=-1;s<=1;s++)if(j%3!==1){
   const v=1.871+4.012*rand();
   box(base,butter,x+s*r*.5,y+v/2,z,1.25,v,1.25);
   cyl(base,bay,x+s*r*.5,y+v+.732,z,.976,2.31,.058,5)
  }else rock(base,leaf,x+s*r*.5,y+1.015,z,1,1.487,1)
 }
 const vault=surface(sky,true,true);
 base.add(surface(land));dynamic.add(vault,surface(glimmer,true));
 return (t,progress,cam,film)=>{
  vault.position.copy(cam.position);
  for(const update of changes)update(t,progress.wind,cam,film)
 }
};
;

// sky-windway.js
// Windway · Glider regatta and floating relay islands.
window.makeSkyWindway=function(base,helper){
 'use strict';
 const {world,batch,dynamic,landmark}=helper;
 const T=window.THREE,{sin,cos,abs,sqrt,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x253051,slate=0x445881,steel=0x7895ad,pale=0xc9e0e2,ivory=0xfff3d2,white=0xfffefa,
  shade=0x623548,wood=0x964d34,oak=0xc4733c,honey=0xeea056,gold=0xffbf32,sun=0xffed78,red=0xb83043,coral=0xfc5b3a,
  pine=0x146554,leaf=0x4cac55,lime=0xaff075,teal=0x135c70,sea=0x19a9c1,ice=0x83f4e7;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function piece(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),orb=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,cut,c,...args);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function tube(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return piece(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 function disc(g,c,x,y,z,r,h=.05){return tube(g,c,x,y,z,r,h,1,12).rotateX(PI/2)}
 function sail(g,c,...pts){
  const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));mesh.computeVertexNormals();
  return piece(g,mesh,c,0,0,0)
 }
 function rose(x,z,r,h=.079){
  const g=group(base,x,h,z);g.scale.y=.43;
  for(const [s,c,y] of [[1,ink,0],[.92,gold,.013],[.82,wood,.026],[.76,teal,.039]])tube(g,c,0,y,0,r*s,.012,1,16);
  for(let j=0;j<8;j++){
   const f=group(g);f.rotation.y=j*tau/8;
   const a=[-.126*r,.051,0],b=[0,.052,-(j%2?.51:.85)*r],d=[0,.093,0],e=[.126*r,.051,0];
   sail(f,j===0?coral:j%2?honey:white,a,d,b);sail(f,j===0?red:j%2?oak:ivory,d,e,b)
  }
  tube(g,sun,0,.089,0,.14*r,.033)
 }
 let seed=703365;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map();
 const sheet=()=>({v:[],c:[]});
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
 function puff(m,x,y,z,w,h,d,lo,hi,n=6,round=false){
  const edge=(i,f,s)=>[x+w*f*sin(i*tau/n),y+h*s,z+d*f*cos(i*tau/n)];
  for(let i=0;i<n;i++){
   quad(m,lo,edge(i,1,0),edge(i+1,1,0),edge(i+1,.673,.68),edge(i,.673,.68));
   if(round){
    quad(m,hi,edge(i,.673,.68),edge(i+1,.673,.68),edge(i+1,.352,.91),edge(i,.352,.91));
    tri(m,hi,edge(i,.352,.91),edge(i+1,.352,.91),[x,y+h,z])
   }else tri(m,hi,edge(i,.673,.68),edge(i+1,.673,.68),[x-.118*w,y+h,z+.09*d])
  }
 }
 // Camera-centred sky. Horizon clouds have a bright upper face and a
 // broad blue underside. Colour bands also work on the software renderer.
 const vault=sheet(),stops=[
   [-1,0x8bccef],[-.17,0x92d3fa],[-.03,0xc8f6ff],[.027,0xcef7ff],
   [.105,0x9be3ff],[.23,0x64c7fc],[.39,0x2da3ef],[.72,0x157cd9],[2,0x235bc5]
 ];
 const rim=(a,k)=>[83*sin(a),83*k,83*cos(a)];
 for(let i=0;i<24;i++){
  const a=i*tau/24,b=(i+1)*tau/24;
  for(let j=1;j<stops.length;j++){
   const [v,c]=stops[j-1],[u,d]=stops[j];
   const lo=new T.Color(c),hi=new T.Color(d);
   const n=j<2||j>7?1:8;
   for(let k=0;k<n;k++){
    const l=v+k*(u-v)/n,h=l+(u-v)/n;
    const col=lo.clone().lerp(hi,k/n).toArray(),top=lo.clone().lerp(hi,(k+1)/n).toArray();
    vault.v.push(...rim(a,l),...rim(a,h),...rim(b,h),...rim(a,l),...rim(b,h),...rim(b,l));
    vault.c.push(...col,...top,...top,...col,...top,...col)
   }
  }
 }
 for(let j=0;j<19;j++){
  const a=tau*j/19,t=59+random()*6,y=-4.15+random()*5.91,w=4.2+6.51*random();
  for(let k=-2;k<=2;k++){
   const u=a+k*.071,s=w*(k===0?1:.39+.37*random());
   const x=t*sin(u),z=t*cos(u),v=y+.95*sin(j*k*7.92);
   puff(vault,x,v,z,s,s*.781,s,0xe2faff,0xfffeed,8,true);
   mound(vault,0xaccfe9,x,v,z,s,-s*.227,s,7)
  }
 }
 for(let i=0;i<34;i++){
   const angle=random()*tau,y=4.13+random()*15.6,w=2+random()*9,r=.123+random()*.655;
   const pt=(u,v)=>[64*sin(angle)+u*cos(angle),y+v,64*cos(angle)-u*sin(angle)];
   quad(vault,i%2?0xb8edff:0xd1f1ff,pt(-w,0),pt(-w*.23,r*.886),pt(w,r*.3),pt(w*.12,-r*.53))
 }
 // A warm disc above the west wind.
 const angle=-2.16,cx=45*sin(angle),cz=45*cos(angle);
 for(const [d,c,l] of [[3.58,0xfff4b5,1],[2.82,0xfffdeb,.986]]){
  const p=i=>[l*cx+d*sin(i*tau/24)*cos(angle),9*l+d*cos(i*tau/24),l*cz-d*sin(i*tau/24)*sin(angle)];
  for(let i=1;i<23;i++)tri(vault,c,p(0),p(i),p(i+1))
 }
 const choice=a=>a[Math.floor(random()*a.length)];
 const sky=shape([vault],true),land=sheet(),banks=sheet(),paths=new Map();
 lit.fog=false;dynamic.add(sky);
 function move(g,x,y,z,fn,owner){
   const obj=batch(g);dynamic.add(obj);obj.position.set(x,y,z);
   updates.push((t,s,cam,film)=>{
     obj.visible=(!owner||owner.visible)&&abs(cam.position.x-x)<53&&abs(cam.position.z-z)<53;
     if(obj.visible)fn(obj,t,s,film)
   })
 }
 // Whitecaps under the archipelago, with windows down to the blue.
 for(let x=-15;x<=97;x+=9)for(let z=-16;z<=85;z+=9){
  const r=5+random()*4,y=-12+random()*3;
  puff(banks,x,y,z,r,r*.54,r*.84,0x92d7ef,0xccf5ff,7);
  puff(banks,x+4,y-.15,z+random()*4,r*.7,r*.55,r*.7,0xbce8fc,white)
 }
 dynamic.add(shape([banks],true));
 function island(l,t,u,b,bevel){
   const rx=(u-l)/2,mid=l+rx;
   meadow(mid,t,Array.from({length:b-t+1},(_,j)=>rx-max(0,bevel-min(j,b-t-j))))
 }
 function meadow(x,z,rows){
   const last=rows.length-1,h=z+last*.5,rim=[];
   for(const side of both){
    let prev=0;
    for(let j=0;j<=last;j++){
     const i=side===1?j:last-j,r=rows[i]+.61;
     if(!j||j===last||rows[i]*2!==rows[i-1]+rows[i+1]||j-prev>=2){
       rim.push([x+side*r,z+i+(i===0?-.58:i===last?.58:0)]);
       prev=j;
     }
    }
   }
   const cut=rim.map(([u,v])=>{
    const k=.57+random()*.29;
    return [x+(u-x)*k,-2.3-random()*2.65,h+(v-h)*k]
   });
   const grass=choice([0x7cd767,0x96df5c,0x85d668]);
   for(let i=0;i<rim.length;i++){
    const j=(i+1)%rim.length;
    const edge=(id,y,k=1)=>[x+(rim[id][0]-x)*k,y,h+(rim[id][1]-h)*k];
    tri(land,grass,[x,0,h],edge(j,0),edge(i,0));
    const band=(a,b,c,r,s)=>quad(land,c,edge(i,a,r),edge(j,a,r),edge(j,b,s),edge(i,b,s));
    band(0,-.18,0xbbef76,1,1.013);band(-.18,-.46,0x399069,1.013,.98);
    band(-.46,-.83,0xdf9351,.98,1);
    quad(land,choice([0x8f4863,0x965766,0xb4695a]),edge(i,-.83),edge(j,-.83),cut[j],cut[i]);
    tri(land,0x614569,cut[i],cut[j],[x,-6,h]);
    const [a,_,b]=edge(i,0,.94);
    if(i%3===0)gem(base,sea,cut[i][0],cut[i][1],cut[i][2],.39,1.24,.39);
    for(let k=0;k<4;k++){
      const px=a+.61*random()-.28,pz=b+.62*random()-.31;
      mound(land,k===1?coral:k===3?sun:leaf,px,.003,pz,.17,.13+random()*.23,.17,5,.04)
    }
   }
   for(let i=0;i<last*6;i++){
    const r=1+Math.floor(random()*(last-1)),a=x+(2*random()-1)*(rows[r]-.4),b=z+r+random()-.5;
    disk(land,i%3?0x72c360:0xace866,a,.004+random()*.004,b,.11+random()*.4,.13+random()*.16,5)
   }
 }
 function path(l,t,u,b,light=false){
   for(let x=l;x<=u;x++)for(let z=t;z<=b;z++)paths.set(x+','+z,[x,z,light])
 }
 function bridge(x,z,len,down=false){
   const g=group(base,x+(down?.5:(len-1)/2),0,z+(down?(len-1)/2:.5));
   if(!down)g.rotation.y=PI/2;
   box(g,shade,0,-.11,0,2.36,.28,len+.18);
   for(let i=0;i<len*2;i++)box(g,i%3?honey:oak,0,.055,(i+.5-len)/2,2.29,.043,.464);
   for(const s of both){
    const x=s*1.087;
    for(const y of [.15,.68])box(g,y<.6?wood:honey,x,y,0,.11,.11,len);
    let n=Math.ceil(len/2.7);
    for(let i=0;i<=n;i++){
     const z=(i/n-.5)*(len-.26);
     box(g,wood,x,.18,z,.186,1.43,.186);box(g,gold,x,.88,z,.195,.17,.195);
     if(!i||i===n)gem(g,ice,x,1.07,z,.13,.21,.13)
    }
   }
 }
 meadow(19,6,[3,4,3]);meadow(7,15,[2,3,3,4,4,4,4,4,4,3,2]);
 meadow(31,15,[2,3,3,4,4,4,4,4,4,4,3,2]);meadow(19,17,[2,3,3,4,4,4,4,4,4,4,3,2,1]);
 path(7,21,31,22);path(18,17,20,28);path(6,16,8,22);path(30,16,32,22);
 bridge(12,21,3);bridge(24,21,3);
  island(43,14,52,28,3);island(53,6,71,24,3);island(46,29,70,41,4);
  island(56,48,70,57,3);island(38,44,48,54,3);island(26,40,36,58,3);island(4,40,22,55,4);
  for(const a of [
   [43,21,48,22],[47,17,48,28],[48,17,52,18],[55,17,68,18],[56,9,57,18],
   [55,9,57,10],[62,14,63,24],[67,17,68,21],[67,20,70,21],
   [47,33,56,34],[54,31,55,39],[54,38,65,39],[64,33,65,41],[55,33,64,34],[62,29,63,34],
   [64,48,65,53],[56,51,65,52],[38,51,48,52],[42,47,43,52],[38,47,43,48],
   [30,40,31,55],[30,45,36,46],[33,44,34,55],[26,51,34,52],[7,40,8,51],[7,43,15,44],
   [14,44,15,51],[7,51,22,52]
  ])path(...a);
  for(const a of [[47,17,47,27],[57,17,66,17],[55,38,64,38],[64,49,64,52],[30,45,35,45],[8,51,21,51]])path(...a,true);
  for(const b of [[36,21,8],[51,17,4],[47,27,7,true],[62,24,6,true],[64,41,8,true],[48,51,9],[36,47,3],[22,51,5],[7,26,15,true],[30,26,15,true]])bridge(...b);
 const groves=[[4,19],[34,19],
   [45,17],[51,17],[45,24],[51,25],[59,9],[61,8],[69,10],[68,13],[54,16],
   [55,22],[70,19],[50,32],[59,32],[66,31],[69,35],[49,37],[52,40],[67,40],
   [58,51],[62,50],[68,55],[44,46],[40,51],[45,53],[27,45],[35,49],[28,55],
   [36,53],[6,44],[11,42],[16,43],[20,48],[6,51],[16,54]
 ];
 for(const [x,z,light] of paths.values()){
   const flat=(r,y,c)=>quad(land,c,[x-r,y,z-r],[x-r,y,z+r],[x+r,y,z+r],[x+r,y,z-r]);
   flat(.5,.014,0xc49560);flat(.485,.021,choice(light?[0xfcba6a,0xffc96e]:[0xffe1ac,0xffd592,0xf7d4a3]));
   if(light&&(x+z)%3===1)disk(land,ivory,x,.027,z,.31,.31,4)
 }
 for(const [x,z] of groves){
  if(!world.blocked.has(x+','+z))continue;
  const g=group(),pink=random()>.35||x===4||x===34;
  const colors=pink?[0xbf4979,0xff7d91,0xffb8b8]:[0x278d62,0x71ce67,0xb8ed72];
  disk(land,0x5ca654,x,.027,z,1.23,.82,10);
  tube(g,wood,0,1.44,0,.32,2.88,.53,6);
  for(const s of both)beam(g,wood,0,1.63,0,s*.89,2.8,.09,.18);
  for(let j=0;j<7;j++){
   const k=j===6?0:.74+random()*.38,x=k*sin(j*PI/3),z=k*cos(j*PI/3),y=(k?3.03:3.86)+random()*.53,r=k?.93:1.34;
   orb(g,colors[0],x,y-.31,z,r,.72*r,r);orb(g,colors[1],x,y,z,r*1.13,.81*r,r*1.05);
   orb(g,colors[2],x-.11,y+.35,z,r*.96,.54*r,r*.87)
  }
  const scale=.91+random()*.17;g.scale.setScalar(scale);
  landmark(g,x,z,3.7*scale,3.65*scale,5.29*scale)
 }
 for(const [x,z,w] of [[19,44,2.54],[59,21,2.56],[10,48,1.6]]){
   for(const [i,c] of [0x438f65,teal,sea,0x5ae9e2].entries())disk(land,c,x,.022+.009*i,z,w-i*.137,1.59-i*.139,13);
   for(let i=-1;i<=1;i++)disk(land,ivory,x+i*w*.41,.058,z+random()-.48,.18,.035,6)
 }
 for(const [x,z,h] of [[44,25,75],[58,24,65],[51,40,108],[68,41,94],[58,56,67],[12,55,70]]){
   const y=h/10;
   for(let i=-2;i<=2;i++){
     const d=y*(.82+random()*.38);
     box(base,[sea,0x5cf7ff,ice,0x46c6fa,sea][i+2],x+i*.41,-d/2+.063,z+.72,.43,d,1.44-i*.03);
     orb(base,white,x+i*.42,.079,z+.14,.28,.156,.264)
   }
 }
 function hoop(g,x,y,z,r,c,width=.13,n=18){
   const pt=i=>[x+r*sin(i*tau/n),y+r*cos(i*tau/n),z];
   for(let i=0;i<n;i++)beam(g,c,...pt(i),...pt(i+1),width,width*1.42)
 }
 function pole(g,x,z,h){
   box(g,wood,x,h/2,z,.147,h,.147);
   box(g,teal,x,.29,z,.32,.61,.32);box(g,gold,x,.61,z,.35,.08,.35);
   gem(g,gold,x,h+.07,z,.147,.24,.147)
 }
 for(const [x,z,d] of [[55,14,-1],[67,11,1],[51,37,-1],[14,42,-1],[41,47,1]]){
   const g=group();pole(g,0,0,2.3);disc(g,teal,0,2.83,0,.78,.15);hoop(g,0,2.83,0,.81,gold,.126,12);
   sail(g,sun,[-d*.32,3.31,.12],[d*.46,2.83,.12],[-d*.32,2.35,.12]);
   landmark(g,x,z,1.68,.32,3.71)
 }
 for(const [x,z] of [[45,20],[50,26],[57,21],[69,16],[60,32],[66,39],[61,55],[46,50],[28,48],[18,54],[9,47],[11.49,18.54],[26.51,18.54],[16.56,27.78],[21.44,27.78]]){
   const g=group();pole(g,0,0,3.12);
   const m=landmark(g,x,z,.56,.38,3.31),f=group(),c=choice([coral,red,sea]);
   sail(f,c,[0,0,0],[1.31,.11,.19],[0,-.84,0]);
   sail(f,sun,[0,-.22,.026],[.78,-.11,.15],[0,-.52,.023]);
   move(f,x,3.05,z,(m,t)=>m.rotation.y=.35*sin(t*3.2+x+z),m)
 }
 rose(19,22,2.13,.046);
 // Down lift with gold slats and a pair of lanterns straddling the gate.
 box(base,shade,19,-.24,29.12,3.48,.55,1.86);
 for(let i=-2;i<=2;i++)box(base,i===0?gold:honey,19,.055,29.12+i*.345,3.35,.071,.321);
 for(const d of both){
  const g=group();pole(g,0,0,1.23);gem(g,ice,0,1.48,0,.25,.39,.25);
  landmark(g,19+d*1.66,29.72,.65,.6,1.84)
 }
 // The parcel and its bow disappear the instant Pip's packet is retrieved.
 {
  const g=group();box(g,red,0,.52,0,1.85,1.04,.815);box(g,coral,0,1,0,2.04,.31,.95);
  box(g,gold,0,.611,0,.34,1.22,1.03);
  for(const s of both)hoop(g,.24*s,1.34,0,.208,gold,.089,8);
  move(g,30,0,23,(m,t,s)=>m.visible=!s.parcel)
 }
 function glider(x,z,pitch,c){
   const g=group();
   for(const d of both){
     const leading=t=>[d*t,2.4+t*pitch,-1+t*.49],trailing=t=>[d*t,1.44+t*(pitch+.33),.73-.095*t];
     const knots=[0,.57,1.67,2.29,2.86];
     for(let j=0;j<4;j++){
       const a=knots[j],b=knots[j+1],k=[c,ivory,c,ivory][j];
       sail(g,k,leading(a),leading(b),trailing(a),trailing(a),leading(b),trailing(b));
       beam(g,j===3?gold:wood,...leading(a),...trailing(a),.055)
     }
     beam(g,gold,...leading(0),...leading(2.86),.095);
     beam(g,ink,0,.58,0,...trailing(1.67),.057)
   }
   box(g,slate,0,.95,0,.29,1.84,.33);box(g,wood,0,.26,0,2,.4,.52);
   gem(g,gold,0,1.77,.66,.38,.51,.22);gem(g,sea,0,1.77,.78,.22,.32,.16);
   landmark(g,x,z-.31,5.77,1.75,3.5)
 }
 for(const [x,z,s] of [[48,20,-1],[66,23,1],[60,37,-1],[68,51,1],[16,49,1]])glider(x,z,.14*s,s===1?coral:0x2f63d6);
 const blue=0x3366d7;
 const complete=(s,i)=>(s.best?.[i]||0)>=[4,5,7][i];
 // Independent launch crowns. The central one collapses into two uprights
 // when the last successful run opens a through path to the cyclone.
 function launch(x,z,id,c){
   rose(x,z,1.99,.038);
   for(const d of both){
    const p=group();pole(p,0,0,2.56);gem(p,ice,0,1.52,.09,.19,.34,.19);
    const owner=landmark(p,x+d*2.48,z,.58,.5,2.94),g=group();
    const pts=(r,y,t=.13)=>[d*(r-2.48),y-2.52,t];
    for(const [col,a,b,l,h] of [[ivory,1.88,2.38,2.49,2.98],[c,2.38,2.77,2.98,3.43],[white,2.77,3.36,3.43,4.58]]){
      const tip=y=>pts(2.68+.54*(y-2.49)/2.09,y,-.28-.27*(y-2.49)/2.09);
      const A=pts(.49,a,.31),B=pts(.49,b,.31),C=tip(l),D=tip(h);
      sail(g,col,A,B,C,C,B,D)
    }
    beam(g,gold,...pts(.49,3.36,.31),...pts(3.22,4.58,-.55),.106);
    beam(g,shade,...pts(.49,1.88,.31),...pts(2.68,2.49,-.28),.123);
    beam(g,wood,...pts(2.48,1.51),...pts(.57,2.03),.095);
    move(g,x+d*2.48,2.52,z,(m,t,s)=>{
     m.scale.x=id===2&&complete(s,id)?.32:1;
     m.rotation.x=.041*sin(2.64*t+id)
    },owner)
   }
   const g=group();
   for(const d of both)beam(g,gold,d*.57,0,0,d*.24,3.2,0,.15);
   disc(g,ink,0,3,.37,1.04,.19);hoop(g,0,3,.46,1.065,gold,.242);
   hoop(g,0,3,.565,.899,c,.079);
   const m=landmark(g,x,z,2.35,1,4.34);
   updates.push((t,s)=>{if(id===2&&complete(s,id))m.visible=false});
   for(const done of [false,true]){
    const f=group();gem(f,done?ice:gold,0,0,0,.51,.79,.34);
    if(done)hoop(f,0,0,0,.88,ice,.127);
    move(f,x,3,z+.67,(o,t,s)=>{o.visible=done===complete(s,id);o.rotation.y=done?0:sin(t)*.61},m)
   }
 }
 launch(7,15,0,coral);launch(31,15,1,blue);launch(19,17,2,0x9a44d9);
 // A brass iris and the rising, luminous path to the Eye. The causeway
 // appears on High Run clearance, and the iris waits for the tower.
 {
  const g=group(),bridge=group();
  for(const d of both){
    const x=d*2.86;
    box(g,ink,x,1,0,.62,2.16,.69);box(g,wood,x,1,.29,.48,1.83,.22);
    box(g,gold,x,2.08,0,.81,.18,.81);gem(g,ice,x,2.7,0,.29,.62,.31);
    beam(g,honey,x,1.72,0,x+d*.95,.05,0,.27);
    box(bridge,ice,d*1.428,-.074,0,.134,.26,9.17)
  }
  box(bridge,ink,0,-.164,0,2.85,.346,9.29);
  for(let i=-4;i<=4;i++){
    box(bridge,blue,0,.024,i,2.63,.038,.946);
    for(const d of both)beam(bridge,ice,0,.047,i-.28,d*.48,.047,i+.11,.063)
  }
  move(bridge,19,0,13,(m,t,s)=>m.visible=complete(s,2));
  hoop(g,0,3.32,.013,3.02,shade,.52,28);
  hoop(g,0,3.32,.315,3.049,gold,.25,28);
  for(let i=0;i<12;i++){
   const a=i*PI/6;disc(g,honey,3.06*sin(a),3.32+3.06*cos(a),.55,.26,.22)
  }
  const frame=landmark(g,19,4.63,7.8,1.44,6.66);
  for(const open of [false,true]){
   const vortex=group();
   for(let i=0;i<12;i++){
    const pt=(r,da,z)=>[r*sin(i*PI/6+da),r*cos(i*PI/6+da),z];
    const a=pt(3,0,.16),b=pt(3,PI/6,.16),c=pt(.82,1,.16),d=pt(.82,PI/6+1,.16);
    const k=open?[blue,0x42c6fd]:[0x452658,0x232240];
    sail(vortex,k[i%2],a,b,c,c,b,d);
    beam(vortex,open?ice:0x9e6265,...pt(3,0,.21),...pt(.82,1,.21),.05);
    gem(vortex,open?ice:sun,...pt(3.07,0,.73),.166);
   }
   disc(vortex,open?0x56e1ff:teal,0,0,.3,1.22,.08);
   hoop(vortex,0,0,.34,1.25,open?ice:gold,.18);
   hoop(vortex,0,0,.32,2.79,open?ice:honey,.12,26);
   if(open){
    disc(vortex,white,0,0,.41,.83,.09);
    for(let i=0;i<4;i++){
      const pt=n=>[sin(i*PI/2+n*.112)*(.67+n*.112),cos(i*PI/2+n*.112)*(.67+n*.112),.49];
      for(let j=0;j<18;j++)beam(vortex,white,...pt(j),...pt(j+1),.082)
    }
   }else{
     for(let i=0;i<8;i++){
       const f=group(vortex);f.rotation.z=i*PI/4;
       sail(f,i===0?coral:gold,[-.24,0,.445],[0,i%2?.69:1.12,.445],[.24,0,.445])
     }
     gem(vortex,sun,0,0,.5,.33)
   }
   move(vortex,19,3.32,4.63,(m,t,s)=>{
    const lit=complete(s,2)&&(s.flight?.legacy||s.flight?.step>=3||s.won);
    m.visible=Boolean(lit)===open;
    m.rotation.z=open?1.09*t:0
   },frame);
  }
 }
 // Wind signals. Each arrow shares the state of the actual lever.
 {
  const g=group();
  tube(g,slate,0,.43,0,1.61,.86,.91);
  tube(g,ivory,0,1.8,0,1.41,2.36,.67);
  for(const h of [1,2.73])tube(g,red,0,h,0,h===1?1.44:1.17,.31);
  tube(g,teal,0,3.15,0,1.4,.67,.26);
  pole(g,0,0,5.94);
  box(g,wood,0,2.19,.91,5.35,.28,.35);
  box(g,honey,0,2.29,1.15,5.45,.113,.21);
  for(const d of both)beam(g,oak,d*.91,.2,0,d*1.49,2.13,.94,.18);
  const owner=landmark(g,63,11.71,5.35,3.1,6.19);
  for(const d of both){
   const p=group(),r=group();
   pole(p,0,0,1.93);disc(p,teal,0,1.85,.2,.37,.45);
   for(let j=0;j<4;j++){
    const f=group(r);f.rotation.z=j*PI*.5;
    sail(f,ivory,[0,0,0],[.36,1,.09],[-.19,1,-.089]);
    sail(f,coral,[-.19,1,-.089],[.36,1,.09],[.24,1.33,0]);
   }
   gem(r,gold,0,0,.17,.24);
   const m=landmark(p,63+3*d,12,.85,.51,2.46);
   move(r,63+3*d,1.85,12.42,(o,t)=>o.rotation.z=t*3.8,m)
  }
  for(let i=0;i<3;i++){
    const x=63+(i-1)*1.86,g=group(),arrow=group();
    pole(g,(1-i)*.85,0,4.02);disc(g,slate,0,3.42,.09,.87,.26);hoop(g,0,3.42,.26,.84,gold,.098,12);
    box(arrow,sun,-.21,0,0,.76,.277,.136);
    sail(arrow,sun,[.057,-.52,.05],[.68,0,.05],[.057,.52,.05]);
    const m=landmark(g,x,13,1.74,.55,4.24);
    move(arrow,x,3.42,13.39,(o,t,s,film)=>{
     const east=film?.page==='vanes'&&film.flags?film.flags[i]:s.flight?.step>=2||i!==0;
     o.scale.x=east?1:-1
    },m)
  }
  const sock=group();
  for(let i=0;i<6;i++){
    const r=.41-.04*i;
    tube(sock,i%2?ivory:coral,.24+i*.46,-i*.036,0,r,.49,1-.04/r).rotateZ(-1.65)
  }
  move(sock,63,5.35,11.71,(o,t)=>{o.rotation.z=.13*sin(t*4.1);o.rotation.y=.34*sin(t*3.1)},owner)
 }
 // The bell relay. Three chimes hang in front of the receiver.
 {
  const g=group();
  tube(g,slate,0,.36,0,1.66,.72,.92);
  tube(g,ivory,0,2,0,1.48,2.97,.57);
  for(let i=0;i<6;i++)tube(g,i%2?blue:teal,0,3.42+i*.192,0,1.46-.064*i,.21);
  for(const d of both){
    beam(g,slate,d*2.13,.16,.92,d*.58,3.85,.16,.206);
    tube(g,wood,d*2.06,.56,.92,.27,1.1);
    gem(g,ice,d*2.06,1.21,.92,.18,.38,.18)
  }
  box(g,shade,0,3.42,1.37,3.68,.24,.39);box(g,gold,0,3.51,1.55,3.76,.127,.16);
  tube(g,steel,0,4.82,0,.37,1.19);
  const owner=landmark(g,33,41.62,4.76,3.59,7.89),dish=group();
  dish.rotation.z=-.39;dish.rotation.x=.6;
  tube(dish,blue,0,0,0,1.21,.56,1.48,16);
  tube(dish,ivory,0,.31,0,1.79,.12,1.02,16);
  tube(dish,sea,0,.393,0,1.43,.097,1.12,16);
  tube(dish,slate,0,1.15,0,.089,1.49);
  for(const i of [-1,1])beam(dish,ivory,i*1.57,.38,0,0,1.86,0,.071);
  gem(dish,coral,0,1.87,0,.41);
  move(dish,33,5.51,41.62,(o,t,s)=>o.rotation.y=s.flight?.step>=3?.6*sin(t):.041*sin(t),owner);
  for(let i=0;i<3;i++){
    const b=group();
    tube(b,ink,0,-.32,0,.082,.58);gem(b,honey,0,-.56,0,.318);
    tube(b,gold,0,-.8,0,.36,.56,.67);
    tube(b,honey,0,-1.11,0,.48,.15,.78);
    gem(b,shade,0,-1.31,0,.17);
    b.scale.y=1.21-.12*i;
    move(b,33+(i-1)*1.1,3.34,43.07,(o,t,s,film)=>{
     const playing=film?.page==='radio'||s.flight?.step>=3;
     o.rotation.z=playing?.34*sin(7*t+i*1.7):.052*sin(2.7*t+i)
    },owner)
  }
  const pulse=group();hoop(pulse,0,0,0,.87,ice,.064);
  move(pulse,33.69,6.87,42.83,(o,t,s)=>{
    o.visible=s.flight?.step>=3;
    o.scale.setScalar(.34+(t*1.14)%1.62)
  },owner)
 }
 base.add(shape([land]));
 return (t,p,cam,film)=>{
   sky.position.copy(cam.position);
   for(const fn of updates)fn(t,p.wind,cam,film)
 }
}
;

// sky-eye.js
// Eye of the Storm. Six moored skyships, with a brass astrolabe on the
// guardian's prow. All seven gangplanks follow the original walking grid.
window.makeSkyEye=function(base,helper){
 'use strict';
 const {batch,dynamic,landmark}=helper;
 const T=window.THREE,{sin,cos,abs,floor,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x161b40,navy=0x1d3362,blue=0x2e5ea9,bright=0x347fe9,tide=0x238ec2,cyan=0x42ddff,mint=0x55ffe6,
  shade=0x46273a,bark=0x753745,oak=0x9e503c,nut=0xbd6743,
  bronze=0xc07831,amber=0xffab36,gold=0xffca43,honey=0xffe982,snow=0xfcffff,pale=0xffeabd,scarlet=0xd9304c,coral=0xff6750;
 let seq=2087;
 const random=()=>((seq=Math.imul(seq,1664525)+1013904223>>>0)/4294967296),pick=a=>a[floor(a.length*random())],smooth=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function piece(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),orb=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,cut,c,...args);
 // Surface inlays have no exposed sides. A pair of triangles per plank,
 // nail head or tile keeps the phone's static vertex buffer small.
 const face=new T.PlaneGeometry().rotateX(-PI/2);
 const inlay=(g,c,x,y,z,w,d)=>piece(g,face,c,x,y,z,w,1,d);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function tube(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return piece(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 function disc(g,c,x,y,z,r,h=.05){return tube(g,c,x,y,z,r,h,1,12).rotateX(PI/2)}
 function sail(g,c,...pts){
  const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));mesh.computeVertexNormals();
  return piece(g,mesh,c,0,0,0)
 }
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 function move(g,x,y,z,fn,owner=null,basic=false){
  const o=batch(g);o.position.set(x,y,z);dynamic.add(o);if(basic)o.material=lit;
  updates.push((t,w,cam,film)=>{
   o.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<47&&abs(z-cam.position.z)<47;
   if(o.visible)fn(o,t,w,film,cam)
  });
  return o
 }
 function ring(g,c,x,y,z,r,d,n=32){
  return piece(g,new T.TorusGeometry(r,d,5,n),c,x,y,z)
 }
 function cable(g,a,b,d,r=.045,c=amber){
  let p=a;
  for(let i=1;i<=6;i++){
   const f=i/6,q=a.map((v,j)=>v+(b[j]-v)*f-(j===1?4*d*f*(1-f):0));
   beam(g,c,...p,...q,r);p=q
  }
 }
 function jewel(g,x,y,z,d){
  gem(g,blue,x,y,z,d*.69,d*1.26,d*.69);
  gem(g,mint,x,y+.038,z+.024,d*.645,d*1.18,d*.645);
  gem(g,snow,x,y+.11*d,z+.181*d,.56*d,1.108*d,.56*d)
 }
 function pennant(x,z,h,side){
  const g=group();
  for(const [y,r,len,c] of [[.22,.178,.41,ink],[.395,.205,.102,gold],[h/2,.072,h,bronze],[h,.11,.26,ink]])tube(g,c,0,y,0,r,len);
  gem(g,gold,0,h+.18,0,.174,.267,.174);
  for(let j=0;j<3;j++)tube(g,gold,0,h*(.16+j*.392),0,.124,.072);
  const m=landmark(g,x,z,4.753,1.794,h+.43);
  const flag=group();
  for(const [k,y] of [[0,.04],[1,-.398]]){
   const a=[0,y,0],b=[0,y-.374,0],c=[side*.762,y+.059,-.205],d=[side*.762,y-.295,-.205],e=[side*(k?1.893:2.304),y+.132,.111];
   sail(flag,k?scarlet:coral,a,b,c,b,c,d,c,d,e);
   sail(flag,gold,[.11*side,y,.022],[.11*side,y-.36,.022],[.419*side,y-.16,-.066])
  }
  move(flag,x,h-.075,z,(o,t)=>{o.rotation.y=.26*sin(t*1.553+x);o.rotation.z=side*.08*cos(3.6*t+z)},m)
 }
 // Individual deck strakes give way to a continuous keel below the hull.
 function hull(x1,z1,x2,z2,bevel=0){
  const x=(x1+x2)/2,z=(z1+z2)/2,w=x2-x1+1,d=z2-z1+1,hero=!bevel;
  const path=hero?[[2.53,-7.5],[5.58,-4.5],[6.71,-1],[6.7,1.51],[5.35,4.14],[1.52,7.5]]:
    [[w/2-bevel+.4,-d/2],[w/2,-d/2+bevel-.4],[w/2,d/2-bevel+.4],[w/2-bevel+.4,d/2]];
  // Generate a matching shell on both sides of the ship.
  const edge=path.concat(path.slice().reverse().map(([u,v])=>[-u,v]));
  for(let i=0;i<edge.length;i++){
   const a=edge[i],b=edge[(i+1)%edge.length];
   const at=([u,v],h,f=1)=>[x+u*f,h,z+v*f];
   for(const [c,h,k,r,s] of [[amber,0,-.218,1,1],[navy,-.218,-.861,1,.97],[blue,-.861,-2.19,.97,.84],[cyan,-2.19,-2.3,.84,.828],[ink,-2.3,-4.133,.828,.41]]){
    const p=at(a,h,r),q=at(b,h,r),u=at(a,k,s),v=at(b,k,s);
    sail(base,c,p,q,u,u,q,v)
   }
   beam(base,gold,...at(a,.036),...at(b,.036),.116,.158);
   beam(base,amber,...at(a,-.82,.98),...at(b,-.82,.98),.117);
   beam(base,navy,...at(a,-.11),...at(a,-2.66,.734),.25);
   sail(base,shade,at(a,.003),at(b,.003),[x,.003,z])
  }
  for(let i=0;i<2*d;i++){
   const v=-d/2+(i+.5)*.5;
   const k=path.findIndex(p=>p[1]>v),[a,p]=path[k-1],[b,q]=path[k];
   const half=a+(b-a)*(v-p)/(q-p);
   inlay(base,pick([oak,nut,0xb65d40,0xaa5238,0xc67649]),x,.0195,z+v,half*2,.481);
   for(const s of both){
    inlay(base,shade,x+s*(half-.31),.031,z+v,.088,.086);
    if(random()>.31)inlay(base,0xd38554,x+s*random()*half*.74,.0285,z+v-.121,.26+random()*.89,.039)
   }
  }
  for(const i of [-1,0,1]){
   const xx=x+i*1.984;
   gem(base,ink,xx,-4.427,z,1.096,2.351,1.045);gem(base,tide,xx,-5.42,z,.74,2.22,.748);
   gem(base,mint,xx,-6.623,z,.404,1.344,.37)
  }
 }
 hull(5,6,17,20);hull(26,5,39,20,4);hull(42,9,53,23,3);
 hull(38,30,50,41,4);hull(25,33,35,44,3);hull(4,27,20,39,4);
 // The brass port and starboard wings remain beneath the gangplanks.
 function outrigger(x,z,s,r){
  const g=group(base,x,-.34,z);g.scale.set(s*r,r,r);
  for(let i=0;i<3;i++){
   const u=3.75-i*.629,v=i*1.25;
   const a=[0,-.428,v-1],b=[u,.109,v-3.38],c=[u-.673,-.036,v-.931],d=[0,-.517,v+1.07],e=[u-.639,-.21,v-1.61];
   sail(g,bright,a,b,e,a,e,d);sail(g,cyan,b,c,e,c,d,e);
   beam(g,gold,...a,...b,.185);beam(g,blue,...c,...d,.192)
  }
 }
 for(const s of both)outrigger(11+s*6.06,11.48,s,1);
 for(const [x,z,s] of [[26,9,-1],[39,8,1],[52,14,1],[50,34,1],[35,38,1],[25,37,-1],[4,33,-1],[20,29,1]])outrigger(x,z,s,.721);
 const stripes=[[26,13,39,14],[32,7,33,14],[30,14,31,20],[42,13,50,14],[45,12,46,23],[49,14,50,19],[45,18,50,19],[45,30,46,36],[38,35,46,36],[25,35,35,36],[30,33,31,41],[7,27,8,35],[8,34,20,35]];
 const paths=new Set();
 for(const [a,b,u,v] of stripes)for(let x=a;x<=u;x++)for(let z=b;z<=v;z++){
  if(paths.has(x+','+z))continue;paths.add(x+','+z);
  inlay(base,navy,x,.0455,z,1,1);inlay(base,pick([tide,blue,blue,bright]),x,.0645,z,.938,.932);
  inlay(base,cyan,x,.078,z-.386,.858,.047);
  for(const i of both)inlay(base,ink,x+i*.372,.074,z+.377,.065,.065)
 }
 for(const [x,z,n] of [[30,18,6],[45,22,4],[40,33,3],[9,38,7],[28,34,4]]){
  for(let j=0;j<n;j++){
   const u=x+j;
   inlay(base,bark,u,.084,z,.475,.177);
   inlay(base,bronze,u,.091,z,.475,.117);
   for(const s of both)inlay(base,s===1?ink:honey,u+.142*s,.097,z,.067,.067)
  }
 }
 function bridge(x,z,len,down){
  const coord=(i,d,h)=>down?[x+.5+d,h,z+i]:[x+i,h,z+.5+d];
  const slab=(i,d,y,length,width,c)=>inlay(base,c,...coord(i,d,y),down?width:length,down?length:width);
  box(base,ink,...coord((len-1)/2,0,-.112),down?2.15:len+.043,.295,down?len+.043:2.15);
  for(let i=0;i<len*2;i++){
   const q=i*.5-.25;
   slab(q,0,.081,.462,2.144,i%2?blue:navy);
   slab(q-.168,0,.093,.072,2.106,tide);
   for(const s of both)slab(q,s*.794,.093,.208,.09,cyan)
  }
  const p=down?(z===17?1.652:.521):0,end=len-(z===17?.83:1.071);
  for(const s of both){
   const n=max(1,Math.round((end-p)/3.43)),side=s*1.012;
   for(let i=0;i<=n;i++){
    const k=p+(end-p)*i/n;
    const [u,,v]=coord(k,side,0);
    box(base,navy,u,.501,v,.144,.896,.144);
    box(base,amber,u,.776,v,.192,.172,.192);orb(base,mint,u,.934,v,.133,.128,.132);
    if(i<n){
     cable(base,coord(k,side,.79),coord(k+(end-p)/n,side,.79),.159,.055,cyan);
     beam(base,bronze,...coord(k,side,.388),...coord(k+(end-p)/n,side,.388),.067)
    }
   }
  }
 }
 for(const b of [[18,13,9],[39,13,4],[45,23,8,true],[35,35,4],[30,20,14,true],[20,34,6],[7,17,11,true]])bridge(...b);
 function rose(x,z,r,big=false){
  const g=group(base,x,.1,z),n=big?32:16;
  for(const [k,c,h] of [[1,ink,.0],[.964,amber,.006],[.93,blue,.012],[.847,mint,.018],[.802,navy,.024]])tube(g,c,0,h,0,r*k,.026,1,n);
  for(let j=0;j<n;j++){
   const m=group(g);m.rotation.y=j*tau/n;
   if(j%(big?4:2)===0){
    const a=[0,.04,r*(j%(big?8:4)?.568:.803)],b=[.162*r,.04,.122*r],c=[0,.051,0],d=[-.162*r,.04,.122*r];
    sail(m,j===n/2?scarlet:gold,a,b,c);sail(m,j===n/2?coral:pale,c,d,a)
   }
   box(m,j%2?mint:gold,0,.031,r*.87,r*.02,.035,r*(j%2?.057:.121))
  }
  tube(g,gold,0,.064,0,.136*r,.04,1,12);
  for(const s of both)for(let j=0;j<4;j++){
   const h=j*.111*r;
   beam(g,gold,s*(.55*r+h),.027,.525*r,s*(.821*r+h),.027,.279*r,.069);
   beam(g,pale,s*(.535*r+h),.031,.523*r,s*(.667*r+h),.031,.424*r,.037)
  }
 }
 rose(11,13.28,3.92,true);
 for(const a of [[33,13,1.73],[48,16,1.36],[44,36,1.48],[30,37,1.73],[12,34,1.835]])rose(...a);
 // The return platform and bow spires.
 for(const s of both){
  pennant(11+6.68*s,11.76,5.39,s);
  for(let j=0;j<3;j++)beam(base,j===1?amber:pale,11+s*.67,.09,18+j*.445,11,.09,18.33+j*.445,.125);
  const g=group();tube(g,navy,0,.577,0,.142,1.15);tube(g,gold,0,1.06,0,.2,.213);jewel(g,0,1.485,0,.263);
  landmark(g,11+1.69*s,20.22,.522,.522,1.91)
 }
 for(let j=0;j<4;j++)box(base,j%2?gold:bronze,11,.062,19.81+j*.22,3.34,.075,.181);
 for(const [x,z,s] of [[28,16,1],[37,17,-1],[51,16,1],[39,38,1],[26,38,1],[17,32,-1],[6,36,-1]])pennant(x,z,2.94,s);
 for(const [x,z,w] of [[30,6,5],[44,21,5],[40,38,4],[10,38,4],[13,28,3],[28,43,4]]){
  for(const v of [x,x+w]){
   tube(base,navy,v,.446,z,.153,.812);
   box(base,amber,v,.739,z,.358,.216,.367);
   orb(base,mint,v,.921,z,.178,.18,.18)
  }
  cable(base,[x,.736,z],[x+w,.736,z],.37,.063,gold)
 }
 for(const [x,z] of [[28,11],[37,11],[35,18],[43,17],[50,21],[41,34],[48,38],[28,41],[33,41],[11,30],[16,37]]){
  const g=group();
  for(const [h,w,c,l,k] of [[.199,.451,navy,.397,1],[.41,.454,amber,.097,.82],[1.0,.329,blue,1.1,.692],[1.588,.412,navy,.28,1],[1.765,.327,gold,.119,.867]])tube(g,c,0,h,0,w,l,k);
  for(const s of both){beam(g,bronze,.24*s,1.538,0,.53*s,2.437,0,.136);gem(g,gold,.53*s,2.48,0,.115,.202,.121)}
  const m=landmark(g,x,z,1.04,.75,2.989);
  const f=group();jewel(f,0,0,0,.323);
  move(f,x,2.271,z,(o,t)=>{o.rotation.y=t*1.64;o.position.y=2.282+.141*sin(t*2.14+z)},m)
 }
 for(const [x,z] of [[13,29],[32,10],[47,39],[28,38],[51,19]]){
  box(base,oak,x,.312,z,.724,.59,.622);
  for(const s of both){
   box(base,bronze,x+s*.245,.323,z,.053,.616,.673);
   beam(base,honey,x-.297,.331+s*.21,z+.329,x+.297,.331-s*.21,z+.329,.05)
  }
  box(base,pale,x,.617,z,.356,.033,.26);
  box(base,scarlet,x,.639,z,.081,.021,.081).rotation.y=.67
 }
 // A fixed ring of astrolabe markers surrounds a moving eye. The warped bands
 // converge behind the bird, so foreshortening persists when the camera turns.
 const spindle=group();
 for(const [h,r,c] of [[.035,2.683,navy],[.086,2.615,gold],[.123,2.48,blue],[.146,2.325,cyan],[.154,2.224,ink]])tube(spindle,c,0,h,0,r,.034,1,24);
 for(let i=0;i<24;i++){
  const a=i*tau/24;
  box(spindle,i%2?tide:gold,2.437*sin(a),.142,2.437*cos(a),.131,.041,.335).rotation.y=a
 }
 spindle.position.set(11,0,7.365);base.add(spindle);
 function strip(mesh,a,b,c,d,key){
  const color=new T.Color(key);
  for(const p of [a,b,c,c,b,d]){
   mesh.pos.push(...p);mesh.col.push(color.r,color.g,color.b)
  }
 }
 function field({pos,col}){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const mesh=new T.Mesh(geo,lit);dynamic.add(mesh);return mesh
 }
 const dial=group();
 for(const [r,d,c] of [[4.61,.082,cyan],[4.81,.119,bronze],[4.853,.066,gold],[5.33,.03,honey],[5.387,.035,amber]])ring(dial,c,0,0,r===4.853?.13:0,r,d,48);
 for(let i=0;i<32;i++){
  const a=i*tau/32,g=group(dial);
  g.rotation.z=a;
  box(g,i%2?amber:honey,0,5.112,.058,.087,.389,.123);
  if(i%4===0){
   gem(g,bronze,0,5.187,.084,.368,1.16,.166);
   gem(g,gold,0,5.187,.198,.3,1.009,.184);
   gem(g,ink,0,5.133,.296,.242,.554,.111);
   gem(g,mint,0,5.133,.367,.164,.411,.131)
  }
 }
 move(dial,11,3.3,4,(o,t,w,f,cam)=>{o.visible=cam.position.z>4.8;o.rotation.z=t*.047},null,true);
 for(const clear of [0,1]){
  const data={pos:[],col:[]},colors=clear?[0xf39673,0xffaf69,0xffcb87,0xffe9a3,0xfff6c7,0xffd095,0xffbc78,0xfca466,0xee9385,0xe1898e]:[0x1a2455,0x244583,0x287ac6,0x53e9fa,0x88fff5,0x44c2f8,0x5473d6,0x4738a5,0x322286,0x211b63];
  const at=(i,j)=>{
   const a=i*tau/50+.173*j,r=j*.406;return [r*cos(a),r*sin(a),.105*j-1.298]
  };
  for(let i=0;i<50;i++)for(let j=0;j<12;j++){
   const c=j<4?(clear?honey:ink):colors[i%10];
   strip(data,at(i,j),at(i+1,j),at(i,j+1),at(i+1,j+1),c)
  }
  const eye=field(data);eye.position.set(11,3.3,4);
  updates.push((t,w,cam)=>{eye.visible=cam.position.z>4.8&&!!w.read===!!clear;eye.rotation.z=-.124*t})
 }
 // The Flight 07 signal tower and two ceramic signal coils.
 const lantern=group();
 for(const [y,r,h,c,k] of [[.23,1.071,.44,navy,.943],[.488,.98,.163,amber,.968],[.943,.908,.772,pale,.92],[1.68,.837,.707,scarlet,.92],[2.462,.776,.879,pale,.87],[3.28,.68,.785,scarlet,.923],[3.885,.619,.46,pale,.939],[4.036,.87,.16,ink,1],[4.13,.88,.099,amber,1],[4.717,.51,1.108,navy,1],[5.252,.894,.154,bronze,1],[5.647,.931,.694,scarlet,.158],[6.121,.114,.434,gold,.87]])tube(lantern,c,0,y,0,r,h,k,12);
 gem(lantern,gold,0,6.419,0,.2,.356,.2);
 for(let i=0;i<8;i++){
  const a=i*tau/8;
  tube(lantern,gold,.713*sin(a),4.701,.713*cos(a),.044,1.08)
 }
 disc(lantern,amber,0,2.405,.732,.317,.122);disc(lantern,navy,0,2.405,.811,.239);
 for(const s of both){
  const x=1.368*s;
  tube(lantern,ink,x,.609,.417,.352,1.2,.71);tube(lantern,gold,x,.206,.417,.376,.122);
  for(let j=0;j<4;j++)tube(lantern,j%2?bronze:amber,x,.626+.164*j,.417,.323,.091);
  jewel(lantern,x,1.457,.417,.283)
 }
 const beacon=landmark(lantern,46,10.461,3.41,1.944,6.822);
 updates.push((t,w,cam,film)=>{if(beacon&&(film?.page==='beacon'||film?.page==='answer'))beacon.visible=true});
 for(const [k,c] of [[0,coral],[1,mint]]){
  const glow=group();tube(glow,c,0,0,0,.618,.95,1,12);tube(glow,k?snow:honey,0,0,0,.633,.26,1,12);
  if(k){
   ring(glow,honey,0,0,0,1.166,.04,24).rotation.x=1.361;
   for(const s of both)for(let j=0;j<3;j++)gem(glow,honey,s*(.973+.357*j),.205+.45*j,.1,.08,.203,.093)
  }
  move(glow,46,4.695,10.461,(o,t,w,film)=>{
   const done=w.flight?.step>=4;
   o.visible=!!k===done;
   o.rotation.y=t*.887;
   // Two short signals, then a sustained one. Change the aperture of the
   // little lantern, keeping the ambient light level constant.
   const phase=t&&film?.page==='answer'?film.age:4;
   const level=max(0,1-abs(phase-.259)*3.85,1-abs(phase-.828)*3.85,smooth((phase-1.107)/.368));
   o.scale.y=done?.238+.723*smooth(level)+.031*sin(t*2.1):.182
  },beacon,true)
 }
 const wreck=group(),mast=group(wreck,.15,.008,-.38);
 mast.rotation.z=-.192;
 tube(mast,oak,0,3.104,0,.126,6.124,.793);tube(mast,bronze,0,5.921,0,.147,.133);
 for(const s of both)beam(mast,nut,.085*s,6.045,0,.112*s,6.452+s*.136,0,.061);
 beam(wreck,bark,1.863,.596,.011,2.443,3.234,.041,.227);
 cable(wreck,[1.31,6.163,-.433],[2.477,3.104,0],.28,.044,pale);
 for(const s of both){
  const half=group(wreck,s*.136,.482,0);half.rotation.z=s*.146;
  for(const [y,len,c] of [[.014,1.517,bark],[.284,1.746,oak],[.546,1.984,blue],[.787,2.153,pale],[.966,2.291,bronze]]){
   box(half,c,s*len*.5,y,0,len,.273,1.523);
   if(c===bronze)box(half,gold,s*len*.5,y+.119,0,len,.066,1.577)
  }
  for(const u of [.481,1.261]){
   disc(half,amber,s*u,.626,.8,.283,.118);
   disc(half,navy,s*u,.626,.868,.197);disc(half,cyan,s*u-.045,.695,.906,.066)
  }
 }
 const cloth=group(wreck,.338,4.927,.154);cloth.rotation.z=-.101;
 box(cloth,nut,0,.154,0,4.002,.164,.146);
 for(let j=0;j<9;j++){
  const x=(j-4)*.378,b=-2.213-.179*sin(j*2.377),z=.186-abs(x)*.061;
  box(cloth,j%4?0xfff3d3:pale,x,b*.5,z,.379,-b,.072);
  box(cloth,blue,x,-.135,z+.046,.38,.276,.085);
  box(cloth,coral,x,b+.15,z+.046,.38,.134,.085);
  sail(cloth,pale,[x-.19,b,z],[x+.174,b,z],[x-.037,b-random()*.518,z])
 }
 for(const [y,bits] of [119,81,82,82,116].entries()){
  for(let j=0;j<7;j++)if((bits>>(6-j))&1)box(cloth,blue,(j-3)*.23,-.597-y*.229,.281,.237,.237,.081)
 }
 // Twigs support a sheltered nest on the broken bow.
 const nest=group(wreck,-.684,1.196,1.023);
 tube(nest,bronze,0,-.087,0,.554,.253,2.001);
 for(let i=0;i<17;i++){
  const a=i*tau/17;
  const m=group(nest,1.002*cos(a),.074+.072*sin(a*4),.511*sin(a));m.rotation.y=PI/2-a;
  box(m,i%2?nut:bark,0,0,0,.75,.128,.137).rotation.z=.256;box(m,i%2?bronze:amber,0,.124,0,.694,.064,.124).rotation.z=-.191
 }
 const ship=landmark(wreck,49.685,9.908,5.126,3.495,6.73);
 updates.push((t,w,cam,film)=>{if(ship&&(film?.page==='beacon'||film?.page==='answer'))ship.visible=true});
 // A sheltering wing in the colours of Tempestalon. Only the close-up
 // shows the bird guarding the nest. Its wing lifts on the long signal.
 const cover=group(),lightPlume=0xdac8ff,midPlume=0x852db2,darkPlume=0x361052;
 for(let i=0;i<8;i++){
  const u=i/7,len=2.779+1.14*u+.253*sin(PI*u),h=.225+.421*u;
  const stem=[.126,.019,-.113],p=[-len*.614,h+.083,.816*u],tip=[-len,h-.41,1.247*u];
  const low=[p[0],h-.227,p[2]+.169],high=[p[0],h+.238,p[2]-.151];
  sail(cover,darkPlume,stem,p,low,p,tip,low);
  sail(cover,midPlume,stem,high,p,p,high,tip);
  gem(cover,i%2?midPlume:0xb77ae8,-1.893*u,.175+.558*u,.192+.749*u,.509,.244,.263).rotation.z=-.228
 }
 const lightning=[[.021,.073,.536],[-1.247,.639,.876],[-.936,.312,.947],[-1.989,.777,1.158],[-1.632,.395,1.188],[-2.973,.859,1.201]];
 for(let j=1;j<lightning.length;j++)beam(cover,0xffbf35,...lightning[j-1],...lightning[j],.085);
 for(let i=0;i<5;i++)gem(cover,lightPlume,-.55-i*.44,.28+i*.085,.503+i*.17,.278,.091,.172).rotation.z=-.285;
 move(cover,51.536,2.404,10.093,(o,t,w,film)=>{
  const q=film?.page==='answer'?smooth(((t?film.age:3)-1.09)/1.496):0;
  o.visible=q<1&&(film?.page==='beacon'||film?.page==='answer');
  o.position.x=51.536+4.3*q*q;
  o.position.y=2.404+q*1.112+.039*cos(t*2.583);
  o.rotation.z=-1.443*q
 },ship);
 // Three fledglings wake and lift out of the nest, one after another.
 for(let k=-1;k<=1;k++){
  const body=group(),wings=[],coat=k===1?0x9b694c:0xb58b6a;
  orb(body,coat,0,.005,0,.34,.392,.287);
  orb(body,pale,0,.031,.179,.293,.277,.153);
  orb(body,coat,0,.264,.071,.348,.289,.284);
  for(const s of both){
   gem(body,coat,.207*s,.444,.046,.107,.227,.078).rotation.z=-s*.297;
   orb(body,pale,s*.119,.286,.262,.192,.178,.103);
   beam(body,ink,s*.065,.241,.368,s*.168,.27,.375,.042);
   orb(body,amber,s*.107,-.298,.103,.101,.053,.097);
   const wing=group();orb(wing,0x13786e,s*.229,0,0,.271,.124,.196);
   for(let i=0;i<3;i++)gem(wing,i%2?0x0b5756:0x13786e,s*(.395-i*.061),-.005,.132-.122*i,.221,.067,.063);
   const m=batch(wing);wings.push(m);m.position.set(.207*s,.046,.033)
  }
  gem(body,amber,0,.199,.373,.081,.103,.105);
  const bird=move(body,49.001+.608*k,1.552,10.93,(o,t,w,film)=>{
   const flight=film?.page==='answer',age=t?(film?.age||0):2.663;
   o.visible=flight||!(w.flight?.step>=4);
   const q=flight?smooth((age-1.216-.233*(k+1))/2.251):0;
   o.position.set(49.001+.608*k-q*(2.147-k*.53),1.57+q*(2.736+.647*k)+.574*sin(q*PI)+(.035+q*.122)*sin(3.14*t+k),10.981+q*1.205+.56*sin(q*PI));
   o.rotation.y=-.22-k*.14-.61*sin(PI*q);
   o.rotation.z=.089*sin(t*3.18+k);
   for(let i=0;i<2;i++)wings[i].rotation.z=(i*2-1)*(q>0?.977*sin(t*12.63+k):-1.27)
  },ship);
  bird.add(...wings)
 }
 // Sky and sea share a palette but have separate centres of rotation. Wisps
 // high above the horizon follow the camera. The five cloud bands underfoot
 // spiral out from the prow of the guardian's ship.
 function weather(data,storm,clear){
  const mesh=field(data),a=mesh.geometry.attributes.color,arr=new Float32Array(a.array.length);
  const lookup=new Map(storm.map((c,i)=>[new T.Color(c).getHex(),new T.Color(clear[i])]));
  const temp=new T.Color();
  for(let i=0;i<arr.length;i+=3){
   const color=temp.fromArray(a.array,i);(lookup.get(color.getHex())||color).toArray(arr,i)
  }
  const b=new T.BufferAttribute(arr,3);
  updates.push((t,w)=>{
   const color=w.read?b:a;
   if(mesh.geometry.attributes.color!==color)mesh.geometry.setAttribute('color',color)
  });
  return mesh
 }
 const sky={pos:[],col:[]};
 const night=[0x564aa4,0x6c53bb,0x8365cc,0x9a72cd,0xb987d1,0xd79dd9,0xaa8bda,0x816bce,0x7156bd,0x5948aa,0x473a94,0x352c85,0x2d256f,0x251c62,0x201d53,0x161844],
 dawn=[0xe98780,0xef8f7b,0xff996e,0xffae7a,0xffc67f,0xffdf96,0xffecb2,0xffc581,0xffa578,0xf99173,0xe07979,0xd96180,0xb85984,0xa06b96,0x7769a9,0x425899];
 const tiers=[-.444,-.294,-.217,-.166,-.114,-.076,-.05,-.018,.014,.051,.106,.181,.26,.399,.545,.971,1.571];
 function atlas(i,j){
  const a=i*tau/64,e=tiers[j],q=e+(.017*sin(4*a+e*4)+.014*sin(a*8-e*8)+.008*cos(17*a-e*4))*cos(e),r=91*cos(q);
  return [sin(a)*r,91*sin(q),cos(a)*r]
 }
 for(let i=0;i<64;i++)for(let j=0;j<tiers.length-1;j++){
  strip(sky,atlas(i,j),atlas(i+1,j),atlas(i,j+1),atlas(i+1,j+1),night[j])
 }
 const dome=weather(sky,night,dawn);
 updates.push((t,w,cam)=>{dome.position.copy(cam.position);dome.rotation.y=.0127*t});
 const sea={pos:[],col:[]};
 function swell(i,j){
  const r=1.71*j+j*j*.195,a=i*tau/65+r*.0273;
  return [r*sin(a),-10.49+1.859*sin(i*tau/13)+.82*cos(i*tau/5+j*.88),r*cos(a)]
 }
 const low=[0x191751,0x282169,0x37288b,0x4734a4,0x543fb4,0x6349bd,0x7659d4,0x9370e2,0xb198f6,0x8e71d4,0x6243c0,0x463095,0x302369],high=[0xa24b73,0xbe576d,0xe5696c,0xf17a67,0xf99069,0xff9a6a,0xffb882,0xffd492,0xffefc1,0xffdd93,0xf99772,0xed7365,0xda686f];
 for(let i=0;i<65;i++)for(let j=0;j<26;j++)strip(sea,swell(i,j),swell(i+1,j),swell(i,j+1),swell(i+1,j+1),low[i%13]);
 const seaMesh=weather(sea,low,high);
 seaMesh.position.set(11,0,8);
 updates.push((t,w)=>{seaMesh.rotation.y=t*.037});
 const stars=group();
 for(let i=0;i<186;i++){
  const u=random()*tau,v=.49*random()+.041,x=65*sin(u),z=65*cos(u),r=.079+random()*.107;
  const star=group(stars,x,65*v,z);star.rotation.y=u;
  gem(star,i%4?0xfce1fc:honey,0,0,0,r,i%6?r:r*4,.087);
  if(!(i%6))gem(star,pale,0,0,0,r*2.98,r,.106)
 }
 const galaxy=batch(stars);dynamic.add(galaxy);galaxy.material=lit;
 updates.push((t,w,cam)=>{galaxy.visible=!w.read;galaxy.position.copy(cam.position);galaxy.rotation.y=t*.014});
 // Low, wind-swept banks break up the horizon, leaving the gangways in view.
 const mist=group();
 for(let k=0;k<35;k++){
  const a=tau*k/35,r=34+random()*15;
  const b=group(mist,sin(a)*r,-2.891+random()*3.279,cos(a)*r);
  b.rotation.y=a;
  for(let i=-2;i<=2;i++){
   const x=i*1.757,z=random()*2,y=random()*.74,h=.89+1.563*random()*(1-.362*abs(i));
   orb(b,0xdfbcfa,x,y,z,2.627,h,1.681);
   orb(b,0xa090e5,x,y-.547,z-.127,2.813,h*.966,1.738)
  }
 }
 const bank=batch(mist);dynamic.add(bank);
 bank.position.set(28,0,25);
 bank.material=bank.material.clone();
 updates.push((t,w)=>{
  bank.material.color.setHex(w.read?0xffd88a:0xffffff);
  bank.rotation.y=.0149*t
 });
 // A few long ribbons of high cloud catch the last of the light.
 const cirrus={pos:[],col:[]};
 for(let i=0;i<39;i++){
  const a=tau*i/39,r=73,h=2+random()*10,d=2.35+random()*6.12;
  const at=(u,v)=>[r*sin(a)+u*cos(a),h+v+u*.051,r*cos(a)-u*sin(a)];
  strip(cirrus,at(-d,0),at(.1*d,.173),at(.1*d,-.149),at(d,0),i%2?0xb294eb:0x896ccf)
 }
 const vapor=weather(cirrus,[0xb294eb,0x896ccf],[0xffea9b,0xffc177]);
 updates.push((t,w,cam)=>{vapor.position.copy(cam.position);vapor.rotation.y=t*.0286});
 // In the calm Eye, tiny sunlit feathers drift behind the guardian.
 const plume=group();
 for(let i=0;i<42;i++){
  const a=tau*i/42,r=5.71+random()*3.565;
  const g=group(plume,r*sin(a),r*cos(a),random()*1.25);
  g.rotation.z=-a-.21;
  gem(g,i%2?honey:pale,0,0,0,.098+random()*.181,.057,.051);
  if(i%4===0)gem(g,pale,0,0,0,.058,.11,.064)
 }
 move(plume,11,3.3,4.284,(o,t,w,film,cam)=>{
  o.visible=!!w.read&&cam.position.z>6;
  o.rotation.z=t*.109
 },null,true);
 // Motion trails follow the current below the decks.
 const streaks=group();
 for(let i=0;i<109;i++){
  const a=random()*tau,r=6+random()*53,h=-.538-random()*4.413;
  const g=group(streaks,sin(a)*r,h,cos(a)*r);g.rotation.y=a;
  gem(g,pick([pale,mint,cyan,snow]),0,0,0,.149+.011*r,.054,.061);
  if(i%3===0)gem(g,honey,-.234,.249,0,.067,.148,.091)
 }
 const wind=batch(streaks);wind.material=lit;dynamic.add(wind);wind.position.set(11,0,8);
 updates.push((t,w)=>{wind.rotation.y=t*.1231});
 return (t,progress,cam,film)=>{for(const update of updates)update(t,progress.wind,cam,film)}
};
;

// sky-signs.js
// Stars on the ground become brass feathers when the owner has given a clue.
// Paw markers lead to the local repeatable battle pool.
window.makeSkySigns=function(id,base,{batch,landmark,dynamic}){
 const T=window.THREE,{cos,sin,PI}=Math,geo=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1);
 const mats=new Map(),stones=[],tracks=[];
 function part(g,c,x,y,z,w,h,d,round=false){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(round?orb:geo,mats.get(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const staticModel=g=>{const m=batch(g);dynamic.add(m);return m};
 for(const item of skyreach.caches.filter(o=>o.area===id)){
  const g=new T.Group(),s=new T.Group();
  const feather=new T.Group();g.add(feather);feather.rotation.z=-.47;
  part(feather,0x804532,0,-.08,0,.075,1.11,.063);
  part(feather,0xfff5ad,0,-.045,.044,.048,1.054,.046);
  for(let i=0;i<7;i++){
   const span=.094+.126*sin((i+1)*PI/7);
   for(let j of [-1,1])part(feather,j<0?0xffd555:0xe68d20,j*span*.47,-.286+.112*i,0,span*1.23,.099,.055).rotation.z=j*.583
  }
  for(let i=0;i<4;i++){
   part(s,i%2?0xf89c24:0xfffaac,0,0,.015*i,.067,i%2?.307:.566,.072).rotation.z=i*PI*.25
  }
  stones.push({item,gem:staticModel(g),spark:staticModel(s)})
 }
 for(const o of skyTracks.filter(o=>o.area===id)){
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
   const dist=distance(item,player),taken=p.wind.flight.found.includes(item.n);
   const reveal=skyreach.marked(item)||dist<5;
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
;

// foundry-land3.js
// Foundry Run follows the chart's signed bank and trail fields. The rail
// centreline shares survey stakes with the game and runs above six gorges.
window.makeFoundryLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,bank,trail,stride,gates,spine,roadY}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.011;
 let seed=736428;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 const flow=sheet(),falls=sheet();
 function tile(x,z){
  const id=floor(x/7)+128*floor(z/7);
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
 // Rectangular girder spanning any two 3D points. Narrow beams double as
 // trusses and handrails, with one brighter face to catch the sun.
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

 const ivory=0xfff1ce,gold=0xffc753,hot=0xee6533,red=0xcb3840,teal=0x167889,brass=0xdd7c35;
 const ink=0x22203b,iron=0x43415f,slate=0x697491,mist=0xa8bcce,glass=0x99f8f1,oak=0x864037;
 const grass=[
  [0x11513b,0x368f47,0x5cb54b,0x78c94e,0xb6e753],
  [0x82402d,0xb86532,0xd28d39,0xe39c44,0xf7ca66],
  [0x5a2e3c,0x975047,0xb85b38,0xc36a43,0xf59647],
  [0x412a43,0x644469,0x7a5472,0x875878,0xd39068],
  [0x104052,0x23765d,0x419b68,0x5cab6c,0xa5d867],
  [0x2d3652,0x49617b,0x5f7996,0x6e88a0,0xadcccc],
  [0x5c3249,0x994b58,0xb95f58,0xcf715a,0xffbd6d]
 ];
 const road=[0x70393d,0xda894f,0xf2ab5b,0xf9bf72,0xffda99];
 const stones=[0x211d39,0x332745,0x442d4a,0x624359,0x815461,0xa26058,0xc47654];
 const sample=(field,x,z)=>x<0||z<0||x>=W||z>=H?-80:field[(z*8+6)*stride+x*8+4];
 const biome=x=>gates.reduce((k,g)=>k+Number(x>=g),0);
 // Tuff cap, iron seam and deep fluted basalt columns. Adjacent triangles
 // always share the exact same vertex displacement at each layer.
 function strata(p){
  const [x,z]=p,a=round(x),b=round(z);
  const dx=sample(bank,a+1,b)-sample(bank,a-1,b),dz=sample(bank,a,b+1)-sample(bank,a,b-1);
  const k=max(30,hypot(dx,dz)),f=sin(x*.83+z*.52),q=cos(z*.99-x*.64);
  const u=dx/k,v=dz/k,r=.12*sin(5.19*x-1.56*z),s=.24*cos(3.41*z+.68*x);
  const cut=(d,y)=>[x+d*u,y,z+d*v];
  return [at(p),cut(-.025,-.185+.041*q),cut(.068,-.45+r),cut(.05+s,-2.24+.51*f+.31*q),
    cut(-.18,-2.56+.51*f+.31*q),cut(.11+s,-5.2+.62*f+.82*q+3.1*r),cut(-.64+s,-9.62)]
 }
 function shore(m,a,b,g){
  const A=strata(a),B=strata(b),shade=floor(2.29*random());
  const colors=[g[3],g[0],stones[3+shade],random()<.18?brass:stones[5],stones[2+shade],stones[shade]];
  for(let i=0;i<6;i++)quad(m,colors[i],A[i],A[i+1],B[i+1],B[i]);
 }
 function patch(m,polygon,g){
  const a=polygon[0],s=clip(polygon,2,true);
  if(s.length<3)return;
  const x=a[0],z=a[1];
  const tint=sin(x*.74+z*.71)+cos(z*.87-x*.53)+.67*random(),shade=tint<-.93?1:tint>1.35?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];if(v[2]===0&&u[2]===0)shore(m,v,u,g)
  }
  surface(m,g[shade],clip(s,3,false));
  const path=clip(s,3,true);
  surface(m,road[shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],k=.097/max(.005,hypot(dx,dz));
   const side=p=>[p[0]+dz*k,Y+.003,p[1]-dx*k];
   quad(m,road[0],at(v,Y+.003),side(v),side(u),at(u,Y+.003))
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,max(-20,sample(bank,x,z))+4.5,sample(trail,x,z)+1.81]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  if(max(a[2],b[2],c[2],d[2])<0)continue;
  const m=tile(x,z),g=grass[biome(x)];
  // Use triangles inland for dappled grass. At the lip, march the four
  // corners together, except for a saddle where opposite
  // corners have the same sign and the diagonal must resolve connectivity.
  if(
     (a[2]>0)===(c[2]>0)&&(b[2]>0)===(d[2]>0)&&(a[2]>0)!==(b[2]>0)||
     (a[3]>0)===(c[3]>0)&&(b[3]>0)===(d[3]>0)&&(a[3]>0)!==(b[3]>0)){
   if((x+z)&1){patch(m,[a,b,c],g);patch(m,[c,d,a],g)}else{patch(m,[b,c,d],g);patch(m,[d,a,b],g)}
  }else patch(m,[a,b,c,d],g);

  if(c[2]<8||abs(z-roadY(x))<1.9)continue;
  const u=x+.49*(random()-.5),v=z+.49*(random()-.5),w=.11+random()*.24;
  if(c[3]>0){
   if(random()<.52)quad(m,random()<.67?road[4]:road[1],[u-w,.019,v],[u-w+.027,.019,v+.08],[u+w,.019,v+.078],[u+w+.031,.019,v])
  }else if(random()<.72){
   if((g===grass[0]||g===grass[4])&&random()<.48){
    for(let i=-1;i<=1;i++)tri(m,i?g[1]:g[4],[u-.063,.017,v],[u+.076,.017,v+.085],[u+.19*i,w*.93,v+.14*i]);
    if(random()<.32)mound(m,choice([gold,ivory,0xff6b4e]),u,w*.67,v,.12,.113,.112,4)
   }else tri(m,random()<.64?g[4]:g[1],[u-w,.017,v+.105],[u+w,.017,v-.06],[u+w*.52,.017,v-.082])
  }
 }
 // Project the continuous local track across each pair of survey stakes.
 function center(x){
  const k=spine.findIndex(a=>x<=a);
  if(k<=0)return roadY(k<0?139:4);
  const a=spine[k-1],b=spine[k];
  return roadY(a)+(roadY(b)-roadY(a))*(x-a)/(b-a)
 }
 const pt=(x,y,d)=>[x,y,center(x)+d];
 function board(m,x,z,l,r,h,col){
  quad(m,col,pt(x,h,l),pt(x,h,r),pt(z,h,r),pt(z,h,l))
 }
 for(let x=2;x<142;x++){
  const m=tile(x,roadY(x)),bridge=gates.some(g=>abs(x+.5-g)<3.97);
  const l=bridge?1.93:1.41;
  if(bridge){
   board(m,x,x+1,-l,l,.021,iron);
   for(let j=0;j<2;j++)board(m,x+.5*j,x+.5*j+.479,-l,l,.026,choice([slate,0x81839a,0x747a95]));
   for(const dir of both){
    const d=dir*1.62;
    board(m,x,x+1,d-.135,d+.135,.03,ink);
    board(m,x,x+.54,d-.092,d+.092,.033,gold);
    board(m,x+.54,x+1,d-.092,d+.092,.033,hot)
   }
  }else board(m,x,x+1,-l,l,.017,choice([0xb3764b,0xce8851,0xd28951]));
  board(m,x,x+1,-.76,.76,.034,0x5a3443);
  for(let j=0;j<2;j++){
   const a=x+.5*j;
   board(m,a,a+.29,-.856,.856,.039,choice([0x8b4541,0xb05935,0xb86338]));
   board(m,a,a+.049,-.856,.856,.041,0xe48543);
   for(const i of both)board(m,a+.093,a+.193,.655*i-.064,.655*i+.064,.042,ink)
  }
  for(const i of both){
   const d=i*.463;
   board(m,x,x+1,d-.112,d+.112,.046,ink);
   board(m,x,x+1,d-.067,d+.067,.058,mist);
   board(m,x,x+1,d-.063,d-.018,.062,ivory)
  }
 }
 const gates3=[];
 for(let k=0;k<gates.length;k++){
  const a=gates[k],z=roadY(a),m=tile(a,z);
  for(const s of both){
   const q=s*1.871;
   for(let i=-4;i<4;i++){
    const x=a+i;
    quad(m,slate,pt(x,.022,q),pt(x,-.48,q),pt(x+1,-.48,q),pt(x+1,.022,q));
    girder(m,pt(x,-.42,q),pt(x+1,-.42,q),.071,ink,hot,.119);
    if(i%2===0){
     girder(m,pt(x,-.5,q),pt(x+2,-2.58,q),.077,oak,brass,.115);
     girder(m,pt(x,-2.58,q),pt(x+2,-.5,q),.077,oak,brass,.115);
     girder(m,pt(x,-2.58,q),pt(x+2,-2.58,q),.1,iron,slate,.157)
    }
   }
   for(let i=-1;i<=1;i++){
    const x=a+2*i;
    girder(m,pt(x,.073,q),pt(x,-2.63,q),.121,iron,mist);
    if(i){
     girder(m,pt(x,-2.62,q),pt(x,-9.4,q),.217,iron,slate);
     for(let j=0;j<3;j++)girder(m,pt(x,-2.78-2*j,q),pt(x,-3.06-2*j,q),.288,oak,hot);
     rod(m,ink,x,.021,center(x)+q,.114,.815,.094,5);
     rod(m,gold,x,.739,center(x)+q,.127,.133,.117,5)
    }
   }
   for(let i=-2;i<2;i++){
    const x=a+i;
    girder(m,pt(x,.724,q),pt(x+1,.724,q),.049,oak,gold);
    girder(m,pt(x,.239,q),pt(x+1,.239,q),.041,slate,mist)
   }
   // Two-sided traffic lights beside each rival's boundary.
   const fixture=sheet();
   rod(fixture,iron,0,-.35,0,.175,1.68,.112,6);
   for(const y of [.078,.8,1.242,1.987])rod(fixture,brass,0,y,0,.203,.106,.209,6);
   girder(fixture,[0,1.271,0],[0,2.064,0],.214,ink,iron,.237);
   rod(fixture,gold,0,2.056,0,.272,.081,.27,6);
   const pole=landmark(shape([fixture]),a,z+q,.59,.59,2.16);
   const lamps=[];
   for(const on of [false,true]){
    const f=sheet(),col=on?0x81ffe0:0xff4049;
    for(const dir of both)for(const j of [false,true]){
     const y=j?1.485:1.846;
     const p=i=>[a+dir*.252,y+.144*sin(i*PI/4),z+q+.144*cos(i*PI/4)];
     for(let i=1;i<7;i++)tri(f,j===on?col:0x463048,p(0),p(i),p(i+1))
    }
    const lamp=shape([f],true);dynamic.add(lamp);lamps.push(lamp)
   }
   gates3.push({k,pole,lamps})
  }
  // Folding barrier rises when the route rival is defeated.
  const plank=sheet();
  girder(plank,[0,0,.016],[0,0,3.488],.074,ink,iron,.163);
  for(let i=0;i<9;i++)for(const side of both){
   const p=(k,j)=>[side*.081,j*.133,.092+.356*i+.143*k+.052*j];
   quad(plank,i%2?ivory:red,p(-1,-1),p(-1,1),p(1,1),p(1,-1))
  }
  const bar=shape([plank]);bar.position.set(a,.779,z-1.795);
  dynamic.add(bar);gates3.at(-1).bar=bar
 }
 // Twin channels of cold water and slag under the six trestles. Rims,
 // eddies and broken faces share their banks so there are no seams.
 const ash=[0x1b1b39,0x2d243e,0x3f2e45,0x513047,0x6c4549];
 const lava=[0x71314b,0xbb423b,0xfa5d19,0xff8a26,0xffc32b,0xffe159,0xffefa2];
 const river=[0x1e3c60,0x175a79,0x14849c,0x28aab1,0x51c7c4,0x80dcce,0xddffed];
 const gorge=sheet(),currents=[];
 function cutaway(m,x,z,w,d,h){
  const obj=shape([m]);obj.geometry.translate(-x,0,-z);
  return landmark(obj,x,z,w,d,h)
 }
 quad(gorge,ash[0],[-45,-10,-40],[-45,-10,125],[188,-10,125],[188,-10,-40]);
 for(let i=-2;i<=16;i++)for(let j=-1;j<=10;j++){
  const x=i*10,z=j*10;
  const pt=(a,b)=>[a,-9.427+.361*sin(1.37*a+1.09*b),b];
  quad(gorge,choice(ash),pt(x,z),pt(x+10,z),pt(x+10,z+10),pt(x,z+10))
 }
 for(const [k,b] of gates.entries()){
  const isHot=[2,3,5].includes(k),p=isHot?lava:river;
  for(const j of [0,1]){
   const x=b+10.5*j,wide=j?1.16:2.1;
   const mid=z=>x+.43*sin(z*.41+k)+.245*sin(z*.72+b);
   const edge=(z,f)=>[mid(z)+(wide+.23*sin(z*.481+4*k))*f,-8.84+.083*cos(z*.64+k),z];
   for(let z=0;z<102;z+=3){
    const m=tile(x,z),f=[-1.73,-1.38,-1,-.72,.72,1,1.38,1.73];
    for(let i=0;i<7;i++){
     const a=f[i],c=f[i+1],v=p[i===3?3+floor(2*random()):min(i,6-i)];
     quad(m,v,edge(z,a),edge(z,c),edge(z+3,c),edge(z+3,a))
    }
    if(z<87)for(let i=0;i<1;i++){
     const a=x+choice(both)*(wide*1.12+random()*4.13);
     mound(m,choice(ash),a,-9.387,z,1.15+random()*2.3,.73+random()*3.57,1.16+random()*1.81,5,.56)
    }
    const v=mid(z)+wide*(random()*1.28-.64),h=.19+random()*.42;
    tri(flow,p[5+floor(2*random())],[v-h,-8.63,z],[v,-8.63,z+.695],[v+h,-8.63,z-.11])
   }
   // Spillways in the unwalkable mouths of the main and subsidiary gorges.
   const styles=j?[[5,3.1,1]]:[[roadY(b)-10,-.42,1],[roadY(b)+12,-.76,-1],[7,3.76,1]];
   for(const [z,y,s] of styles){
    const m=y>0?sheet():tile(x,z),w=j?1.47:1.26;
    girder(m,[x,-9.43,z],[x,y+.19,z],.51,iron,slate,w);
    for(const a of both){
     girder(m,[x+a*w,-9.12,z],[x+a*w,y+.37,z],.675,slate,mist,.186);
     for(const h of [0,-2,-4,-6])girder(m,[x+a*w,y+h,z],[x+a*w,y+h+.21,z],.742,brass,gold,.252)
    }
    girder(m,[x-w,y,z],[x+w,y,z],.739,slate,brass,.195);
    girder(m,[x-w,y-.52,z+s*.539],[x+w,y-.52,z+s*.539],.14,ink,mist,.309);
    for(let i=-4;i<=4;i++){
     const u=x+i*.211,idx=falls.v.length/3,h=y-.47-.08*sin(i*1.52),d=.95+.046*cos(i*3.17);
     const pos=(a,f)=>[u+a,h-(h+8.81)*f,z+s*(d-.264*(1-f)**4+.32*f)];
     quad(m,p[3+(i&1)],pos(-.128,0),pos(.128,0),pos(.128,1),pos(-.128,1));
     tri(m,p[5],pos(-.102,.68),pos(.062,.98),pos(.098,.89));
     const foamy=.19+random()*.5;
     if(i%2)mound(m,p[6],u,-8.76,z+s*(d+.29),.39,foamy,.42,5,s*.105);
     currents.push({idx,u,z,h,d,s,r:random()});
     tri(falls,p[5+floor(2*random())],[0,0,0],[0,0,0],[0,0,0])
    }
    if(y>0){
     const owner=cutaway(m,x,z,w*2+.5,2.31,y+.38);
     for(const stream of currents.slice(-9))stream.owner=owner
    }
   }
  }
 }
 // A city cooling tower, tiled furnace roof and paired tall chimneys.
 // Keep all industrial sites clear of the lower service line at z=91.
 const lights=sheet(),smokestacks=[],eastLights=[];
 function plant(x,z,y,w,h,c,roof,east=false){
  const m=tile(x,z),l=w*.96;
  girder(m,[x,-9.48,z],[x,y,z],l,c,roof,w);
  girder(m,[x,y-.38,z],[x,y+.085,z],l*1.043,roof,roof,w*1.03);
  const count=max(2,floor(2*w/1.55)),delta=2*w/count;
  for(let i=0;i<count;i++){
   const a=x-w+i*delta,b=a+delta;
   const p=(x,k,d)=>[x,y+k,z+d];
   tri(m,c,p(a,0,l),p(b,0,l),p(b,.84,l));
   quad(m,roof,p(a,0,l),p(a,0,-l),p(b,.84,-l),p(b,.84,l));
   quad(m,ivory,p(b,0,l),p(b,0,-l),p(b,.84,-l),p(b,.84,l));
   for(let j=0;j<3;j++){
    const col=choice([0xffb344,0xf08549,0xffec83,0xffb344,0xffec93]);
    const yy=-1.04-j*.955;
    const side=(f,h)=>p(a+delta*f,yy+h,l+.023);
    const corners=[side(.24,-.26),side(.76,-.26),side(.76,.31),side(.24,.31)];
    if(east)eastLights.push([col,corners]);else if(random()<.62)quad(lights,col,...corners);
    if(!east&&(j+i)%3){
     const depth=z-l+delta*(i+.48)*.947;
     const wall=(f,dy)=>[x+(x>72?-1:1)*(w+.03),y+yy+dy,depth+f*delta];
     quad(lights,col,wall(-.243,-.212),wall(.243,-.212),wall(.243,.265),wall(-.243,.265));
     if(z>90)quad(lights,col,...corners.map(([x,y,z])=>[x,y,z-2*l-.042]))
    }
   }
  }
  for(let j=0;j<(h>7?2:1);j++){
   const a=x+(j?-.41:.39)*w,b=z-.23*w,r=.264+.097*w,u=h*(j?.716:1);
   rod(m,c,a,y,b,r,u,.68*r,7);
   for(let k=0;k<4;k++){
    const v=y+u*(.49+.164*k);
    rod(m,k===3?ink:k===1?roof:brass,a,v,b,r*(.97-.052*k),.283,r*(.97-.052*k),7)
   }
   rod(lights,0xffad56,a,y+u+.181,b,.632*r,.15,.632*r,7);
   smokestacks.push([a,y+u+.22,b,r])
  }
 }
 for(let i=0;i<12;i++){
  const x=4+i*10.55;
  plant(x,-9+4*sin(i),.5+3.27*cos(i*2.24),2.5+random()*2.25,2.3+random()*7.7,choice([0x66364d,0x3e3d65,0x433758]),0xab4d41);
  plant(x,100+4*sin(i),1.12+4.28*sin(i),2.56+random()*3.87,5.62+random()*8,0x533050,0xbb6244)
 }
 for(const s of both)for(let j=0;j<6;j++){
  const x=72+s*(89+5*sin(j*2)),z=4+j*14;
  plant(x,z,.45+2.3*sin(j*1.04),4.63+random(),4+random()*7,0x39425f,0x934741)
 }
 for(let j=0;j<6;j++){
  const x=123+7.6*j,z=-6+3.2*sin(j*4.9);
  plant(x,z,4.75+3.99*cos(j*2.61),3.26,6.52+4.86*cos(j),choice([0x432d54,0x5a3655,0x333852]),0xbc554a,true)
 }
 for(let j=0;j<5;j++){
  const x=126+6.4*j,z=2+1.42*sin(j*4.9);
  plant(x,z,1.16+1.53*sin(j*1.37),2.82,3.13+j%4,0x384865,j%2?hot:teal,true)
 }
 // Western hills carry the observer's eye from smooth grass into the
 // rocky canyon. Furnace towers rise along the two inner basalt banks.
 for(let j=0;j<65;j++){
  const x=-22+cos(j*61)*6,z=-7+j*1.73;
  mound(tile(x,z),choice([0x264155,0x3b6360,0x377361]),x,-9,z,7+random()*5,10+random()*9,6+random()*6,6,3*random())
 }
 for(const [x,z,h] of [[18,20,4.4],[40,55,6.7],[63,25,11],[63,64,3.2],[85,36,5.2],[108,23,6.9],[130,66,4.7]]){
  for(const s of both){
   const m=sheet(),t=z+s*2.31,w=s>0?1.04:1.28,u=s>0?.67*h:h;
   rod(m,0x68405b,x,-9,t,w,u+9,.574*w,8);
   for(let j=0;j<5;j++)rod(m,j%2?iron:0xbf533c,x,u-6+1.43*j,t,.884-.048*j,.398,.86-.048*j,8);
   rod(m,ink,x,u,t,.885,.31,.889,8);rod(m,0xff9b4b,x,u+.31,t,.733,.069,.733,8);
   smokestacks.push([x,u+.4,t,.78,cutaway(m,x,t,2,2,u+.45)])
  }
 }
 const east=sheet();
 for(let i=0;i<eastLights.length;i++){
  const [col,corners]=eastLights[i];eastLights[i].push(east.c.length);
  quad(east,col,...corners)
 }
 const smoke=sheet(),fumes=[];
 for(const [x,y,z,w,owner] of smokestacks){
  for(let i=0;i<4;i++){
   const n=smoke.v.length/3;
   fumes.push({x,y,z,w,i,n,owner});
   for(let k=0;k<3;k++)tri(smoke,[0xc87964,0xeb9980,0xffb58c,0xfed59d][i],[0,0,0],[0,0,0],[0,0,0])
  }
 }
 // Distant sawtooth mountain bands and pale apricot sky. Layer colours
 // are vertex colours, which work both on WebGL and the fallback renderer.
 const vault=sheet(),stops=[
  [-1,0x733455],[-.16,0xf39877],[-.042,0xffb75d],[.023,0xffda7d],
  [.09,0xffbd77],[.19,0xf28171],[.31,0xbd6283],[.54,0x684787],[.9,0x34365c],[2,0x272748]
 ];
 const rim=(a,k,r=88)=>[r*sin(a),r*k,r*cos(a)];
 for(let i=0;i<24;i++){
  const a=i*tau/24,b=(i+1)*tau/24;
  for(let j=1;j<stops.length;j++){
   const [v,c]=stops[j-1],[u,d]=stops[j],lo=new T.Color(c),hi=new T.Color(d),n=j<2||j>7?1:8;
   for(let k=0;k<n;k++){
    const l=v+k*(u-v)/n,h=l+(u-v)/n;
    const col=lo.clone().lerp(hi,k/n).toArray(),top=lo.clone().lerp(hi,(k+1)/n).toArray();
    vault.v.push(...rim(a,l),...rim(a,h),...rim(b,h),...rim(a,l),...rim(b,h),...rim(b,l));
    vault.c.push(...col,...top,...top,...col,...top,...col)
   }
  }
 }
 const bearing=1.965;
 for(const [d,c,r] of [[5.45,0xffcb7a,84],[4.687,0xffec89,83],[4.36,0xfffed3,82]]){
  const p=i=>[r*sin(bearing)+d*sin(i*tau/32)*cos(bearing),.11*r+d*cos(i*tau/32),r*cos(bearing)-d*sin(i*tau/32)*sin(bearing)];
  for(let i=1;i<31;i++)tri(vault,c,p(0),p(i),p(i+1))
 }
 for(let i=0;i<26;i++){
  const a=tau*i/26,y=.146+random()*.334,r=.139+random()*.157;
  const p=(u,v)=>rim(a+u*r,y+r*v,73);
  const c=choice([0xffac75,0xffb870,0xf0a581,0xffc288]);
  tri(vault,c,p(-.99,0),p(-.124,.067),p(.87,-.011));
  for(let j=-1;j<=1;j++){
   const u=.25*j,w=.19+random()*.21,h=.038+random()*.093;
   quad(vault,c,p(u-w*.935,.001),p(u-w*.299,h),p(u+w*.446,h*.6),p(u+w,0))
  }
  tri(vault,0xffde98,p(-.99,0),p(.87,-.011),p(.115,-.088))
 }
 for(let j=0;j<3;j++){
  const r=67-j*5,n=79+j*13;
  const k=Array.from({length:n},(_,i)=>{
   const a=i*tau/n,f=sin(7*a+j*2),d=cos(19*a+j);
   return .047-j*.045+.036*f+.02*d+.044*random()-.072*max(0,cos(a-bearing))**54
  });
  for(let i=0;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n,c=k[i],d=k[(i+1)%n];
   const ridge=choice([[0xde7f61,0xec8f68],[0xb5626b,0xc06a6d],[0x754468,0x874b6a]][j]);
   const point=rim(a,c,r),next=rim(b,d,r);
   quad(vault,ridge,rim(a,-.54,r),point,next,rim(b,-.54,r));
   if(d>c)tri(vault,[0xf69f76,0xde7a69,0xb96a69][j],rim(a,c,r-.12),rim(b,d,r-.12),rim(a+.022,c-.048,r-.12))
  }
 }
 const cinders=sheet(),sparks=[];
 for(let i=0;i<93;i++){
  sparks.push([random()*28,random()*7,random()*28,random(),.026+.042*random()]);
  tri(cinders,choice([0xff922e,0xffd846,0xfff496,0xff7227]),[0,0,0],[0,0,0],[0,0,0])
 }
 const sky=shape([vault],true),steam=shape([smoke],true),jet=shape([falls],true),foam=shape([flow],true),city=shape([east],true),drift=shape([cinders],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(sky,shape([gorge],true),shape([lights],true),steam,jet,foam,city,drift);
 steam.geometry.boundingSphere=jet.geometry.boundingSphere=new T.Sphere(new T.Vector3(72,1,48),143);
 drift.geometry.boundingSphere=new T.Sphere(new T.Vector3(0,0,0),22);
 const fume=steam.geometry.attributes.position,spout=jet.geometry.attributes.position,toss=drift.geometry.attributes.position,twinkle=city.geometry.attributes.color;
 const wrap=(v,m)=>((v%m)+m)%m;
 const draw=(t,cam,film)=>{
  const {x:cx,y:cy,z:cz}=cam.position;
  sky.position.copy(cam.position);drift.position.copy(cam.position);
  if(film?.page==='vista'||!city.userData.lit){
   for(const [col,,offset] of eastLights){
    const lit=film?.page!=='vista'||t===0||film.age>(offset%831)/355;
    const rgb=paint.get(lit?col:ink);
    for(let n=0;n<6;n++)twinkle.array.set(rgb,offset+n*3)
   }
   twinkle.needsUpdate=true;city.userData.lit=film?.page!=='vista'
  }
  foam.position.z=.422*sin(t*1.29);foam.position.x=.111*cos(t*2.78);
  for(const {idx,u,z,h,d,s,r,owner} of currents){
   if(owner&&!owner.visible){
    spout.array.fill(0,idx*3,idx*3+9);continue
   }
   const f=(r+t*.641)%1;
   const y=h-f*(h+8.71),v=z+s*(d+.053+.311*f);
   spout.setXYZ(idx,u-.065,y,v);spout.setXYZ(idx+1,u+.067,y,v);spout.setXYZ(idx+2,u-.047,y-1.46,v+s*.067)
  }
  spout.needsUpdate=true;
  for(const {x,y,z,w,i,n,owner} of fumes){
   if(owner&&!owner.visible){
    fume.array.fill(0,n*3,n*3+27);continue
   }
   const v=((t*.271+sin(x)+2)%1+i)/4,u=v*4;
   const r=w*(.963+v*1.53),a=x+v*v*4.31+.17*sin(u+t),b=y+w*(.24+u*1.49);
   const angle=Math.atan2(cx-x,cz-z),ca=cos(angle),sa=sin(angle);
   for(let j=0;j<3;j++)for(let k=0;k<3;k++){
    const phi=(j+k)*tau/5;
    const j0=k===0?0:sin(phi),j1=k===0?1:cos(phi);
    fume.setXYZ(n+3*j+k,a+r*j0*ca,b+r*j1*.72,z-r*j0*sa)
   }
  }
  fume.needsUpdate=true;
  drift.visible=cx>22;
  if(!drift.visible)return;
  for(let i=0;i<sparks.length;i++){
   const [a,b,c,s,w]=sparks[i],j=i*3;
   const x=wrap(a+.775*t+.531*sin(2.53*t+s*19)-cx,28)-14;
   const z=wrap(c+t*.26+.34*cos(1.42*t+s*27)-cz,28)-14;
   const y=(b+t*(.7+.55*s))%7-cy-.36;
   if(x*x+y*y+z*z<8.2||cx+x<27){
    toss.setXYZ(j,0,-20,0);toss.setXYZ(j+1,0,-20,0);toss.setXYZ(j+2,0,-20,0);
    continue
   }
   const d=w*cos(t*4.61+s*23),v=w*sin(t*4.61+s*23);
   toss.setXYZ(j,x-w,y,z-v);toss.setXYZ(j+1,x+w,y+d,z);toss.setXYZ(j+2,x,y+d+w*2.23,z+v)
  }
  toss.needsUpdate=true
 };
 // The original route is 144 tiles across. Group adjacent seven-tile
 // patches so distant or behind-camera shelves never upload a whole map.
 const cells=new Map(),sections=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 for(const [id,patch] of pieces){
  const j=floor((id+64)/128),i=id-128*j,k=floor(i/3)+64*floor(j/3);
  if(!cells.has(k))cells.set(k,[]);
  cells.get(k).push(patch)
 }
 for(const patches of cells.values()){
  if(!patches.some(q=>q.v.length))continue;
  const chunk=shape(patches);chunk.geometry.computeBoundingSphere();
  chunk.name='Foundry shelf';dynamic.add(chunk);sections.push(chunk)
 }
 pieces.clear();cells.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const chunk of sections)chunk.visible=frustum.intersectsSphere(chunk.geometry.boundingSphere)
  }
  if(cam?.position)draw(t,cam,film);
  const wins=p.roads.won.includes(7)?6:p.roads.beaten?.[7]||0;
  for(const v of gates3){
   const up=wins>v.k;
   v.lamps[0].visible=!up&&v.pole.visible;v.lamps[1].visible=up&&v.pole.visible;
   if(!v.bar)continue;
   if(v.up===undefined){v.up=up;v.changed=-99}
   if(v.up!==up){v.up=up;v.changed=t}
   const f=t===0?1:min(1,max(0,(t-v.changed)*1.367)),s=f*f*(3-2*f);
   v.bar.rotation.x=PI*.49*(up?s:1-s);
   v.bar.visible=!up||f<1
  }
 }
};
;

// foundry-props.js
// Foundry Run · Sidings on the mountain railway.
// The original survey owns collisions, progression and the positions of trees.
window.makeFoundryProps=function(base,helper){
 'use strict';
 const {world,batch,dynamic,landmark}=helper;
 const T=window.THREE,{sin,cos,abs,sqrt,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x211e3a,slate=0x3a3556,steel=0x646380,pale=0xb5d8da,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,oak=0xb95837,honey=0xef8743,gold=0xffbf32,sun=0xffed78,red=0xb83043,coral=0xfc5b3a,
  pine=0x146554,leaf=0x4cac55,lime=0xaff075,teal=0x135c70,sea=0x19a9c1,ice=0x83f4e7;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function piece(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),orb=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,cut,c,...args);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function tube(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return piece(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 function disc(g,c,x,y,z,r,h=.05){return tube(g,c,x,y,z,r,h,1,12).rotateX(PI/2)}
 function sail(g,c,...pts){
  const mesh=new T.BufferGeometry();mesh.setAttribute('position',new T.Float32BufferAttribute(pts.flat(),3));mesh.computeVertexNormals();
  return piece(g,mesh,c,0,0,0)
 }
 function animate(g,x,y,z,owner,fn){
  const m=batch(g);m.position.set(x,y,z);dynamic.add(m);
  updates.push((t,p,cam,film)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film)
  });
  return m
 }
 function lamp(g,x,y,z,r=.19,c=sun){
  tube(g,ink,x,y-r,z,r*1.35,.58*r);tube(g,c,x,y,z,r,1.66*r);
  tube(g,teal,x,y+1.071*r,z,1.47*r,.95*r,.38);gem(g,gold,x,y+r*1.67,z,r*.42)
 }
 function mast(g,x,y,z,h){
  box(g,wood,x,y+h/2,z,.153,h,.153);
  box(g,shade,x,y+.18,z,.274,.36,.274);box(g,gold,x,y+.34,z,.286,.062,.286);lamp(g,x,y+h,z)
 }
 function crate(g,x,y,z,r=.94){
  box(g,wood,x,y+r*.5,z,r,r,r);
  for(const s of both){
   box(g,oak,x,y+r*.5,z+.5*s*r,r*.85,r*.85,.041);
   for(const q of both)beam(g,honey,x-.4*r,y+r*(.5+.4*q),z+.55*s*r,x+.4*r,y+r*(.5-.4*q),z+.55*s*r,.082,.042);
   box(g,honey,x,y+(.5+s*.421)*r,z,1.04*r,.112,1.06*r)
  }
 }
 function pole(g,x,y,z,h){
  tube(g,ink,x,y+h*.5,z,.063,h,.69,5);gem(g,gold,x,y+h,z,.107,.169,.107)
 }
 function flag(x,y,z,c,owner,s=1){
  const f=group();f.scale.set(s,.91,1);
  sail(f,c,[0,0,0],[0,-.697,0],[.66,-.328,.081],[0,0,0],[.66,-.328,.081],[1.51,-.172,0],[0,-.697,0],[1.29,-.679,0],[.66,-.328,.081]);
  beam(f,white,.17,-.057,.029,.17,-.659,.029,.102,.049);
  animate(f,x,y-.097,z,owner,(m,t)=>{m.rotation.y=.19*sin(t*3.1+x)+.09*sin(5*t+z);m.rotation.z=.071*cos(t*3.7+x)})
 }
 function signal(x,y,z,owner,n,r=.135){
  for(const c of [coral,ice]){
   const g=group();orb(g,c,0,0,0,r);
   animate(g,x,y,z,owner,(m,t,p)=>{m.visible=(p.step>=n)===(c===ice);m.scale.setScalar(c===ice?1:.93+.23*sin(t*5))})
  }
 }
 const copper=0xbb4e2e,beige=0xf9c476,rust=0x813635,cream=0xffeda8,blue=0x105786,mint=0x3bf2d7;
 const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
 function ballast(g,w,d){
  box(g,ink,0,-.45,0,w,.99,d);
  box(g,steel,0,.037,0,w+.13,.111,d+.08);
  box(g,slate,0,.098,0,w-.09,.049,d-.09);
  for(const s of both)box(g,honey,0,.06,s*(d/2+.048),w+.09,.093,.025)
 }
 function plate(g,x,y,z,n=7){
  box(g,ink,x,y,z,1.78,1.18,.17);
  for(const side of both){
   box(g,gold,x,y+side*.571,z+.07,1.84,.062,.1);
   box(g,gold,x+side*.881,y,z+.07,.061,1.13,.1);
   for(const h of both)orb(g,honey,x+side*.72,y+.404*h,z+.092,.053)
  }
  for(const side of both){
   const a=x+.31*side;
   for(const k of both)box(g,cream,a+.2*k,y,z+.098,.107,.78,.051);
   if(side>0&&n===7){box(g,ink,a-.2,y,z+.139,.137,.789,.043);box(g,cream,a,y+.35,z+.158,.516,.099,.048)}
   else for(const k of [-1,0,1])if(k||side>0)box(g,cream,a,y+.35*k,z+.124,.492,.095,.053)
  }
 }
 // A stack of riveted firebrick and iron bands, with puffs from a shared mesh.
 function stack(g,x,y,z,r,h){
  tube(g,rust,x,y+h*.5,z,r,h,.805);
  for(let i=0;i<8;i++){
   const a=PI*i*.25;
   beam(g,i%2?copper:oak,x+cos(a)*r,y,z+sin(a)*r,x+cos(a)*r*.8,y+h,z+sin(a)*r*.8,r*.21)
  }
  for(const f of [0,.23,.49,.73,.92,.99]){
   tube(g,slate,x,y+f*h,z,(1.2-.18*f)*r,.157);
   tube(g,steel,x,y+f*h+.074,z,(1.206-.18*f)*r,.043)
  }
  tube(g,ink,x,y+h+.04,z,.82*r,.043)
 }
 function smoke(x,y,z,r,owner,id,steam=false){
  for(let k=0;k<5;k++){
   const p=group();
   orb(p,steam?0xfff6d4:0xbfa99d,0,0,0,1,.77,.971);
   orb(p,steam?white:0xe9d2b7,.285,.277,0,.87,.504,.744);
   animate(p,x,y,z,owner,(o,t,s)=>{
    const u=((steam?.45:.283)*t+k/5)%1;
    o.visible=s.step>=id;
    o.position.set(x+u*u*r*3.76+r*.282*sin(9*u+k+x),y+u*r*6.85,z+.252*sin(u*PI));
    o.scale.setScalar(r*(.4+u*.855)*min(1,(1-u)*4))
   })
  }
 }
 function gear(x,y,z,r,owner,rate=1,start=3){
  const g=group();
  const n=12;
  for(let j=0;j<n;j++){
   const a=j*tau/n,b=(j+1)*tau/n;
   beam(g,gold,r*cos(a),r*sin(a),0,r*cos(b),r*sin(b),0,.154*r,.18*r);
   box(g,honey,1.06*r*cos(a),1.06*r*sin(a),0,.29*r,.224*r,.16*r).rotation.z=a;
   if(j%2)beam(g,copper,0,0,0,r*cos(a),r*sin(a),0,.16*r,.13*r)
  }
  disc(g,gold,0,0,.032,r*.361,.163);disc(g,slate,0,0,.123,.211*r,.07);
  animate(g,x,y,z,owner,(o,t,p)=>o.rotation.z=p.step>=start?rate*t:.087)
 }
 function mailMark(g,x,y,z,k=1){
  const m=group(g,x,y,z);m.scale.setScalar(k);
  box(m,oak,0,0,0,1.16,.72,.068);box(m,white,0,0,.047,1.1,.651,.04);
  for(const d of both)beam(m,honey,.537*d,.308,.084,0,-.082,.084,.053,.034);
  disc(m,red,0,-.053,.131,.115)
 }
 function icon(g,id){
  if(id===0){
   tube(g,copper,0,-.276,0,.434,.118);orb(g,gold,0,-.378,0,.131);
   tube(g,gold,0,-.126,0,.334,.387,.77);orb(g,gold,0,.082,0,.267,.248,.257);
   orb(g,gold,0,.346,0,.088);box(g,white,.136,.014,.224,.049,.191,.039)
  }else if(id===1){
   gem(g,gold,0,-.08,.027,.169,.258,.099);
   for(const d of both)for(let i=0;i<3;i++){
    const y=.232-.15*i,b=.558-.091*i;
    beam(g,i%2?honey:gold,d*b,y,.013,d*.142,y-.129,.013,.116,.098);
    beam(g,cream,d*b,y+.053,.061,d*.142,y-.076,.061,.029,.026)
   }
  }else{
   for(let j=0;j<5;j++){
    const a=group(g);a.rotation.z=j*tau/5;
    sail(a,gold,[-.2,.087,.066],[0,.52,.054],[0,0,.164]);
    sail(a,honey,[.2,.087,.066],[0,.52,.054],[0,0,.164])
   }
  }
 }
 // The left wing has snagged a branch. The spare harness, cut edge and
 // ticket each get a brass glint as the player searches the glider.
 {
  const g=group();ballast(g,4.79,2.51);
  for(const [x,z,h] of [[-1.877,-.711,7.06],[.87,-.972,5.02],[1.967,-.43,6.25]]){
   tube(g,wood,x,h*.24,z,.226,h*.48,.7,7);
   for(let k=0;k<4;k++){
    const y=h*(.423+.145*k),r=1.37-.231*k;
    tube(g,pine,x,y-.112,z,r,.244,.83,7);
    tube(g,k%2?0x248457:0x20875e,x,y+.788,z,r,1.64,.035,7);
    tube(g,k%2?leaf:0x6fcb54,x,y+1.042,z,r*.749,1.134,.014,7)
   }
  }
  beam(g,wood,-1.89,1.22,-.74,-2.81,1.86,.544,.189);
  beam(g,wood,-2.51,1.66,.228,-2.643,2.31,.671,.077);
  for(const d of both){
   const leading=f=>[d*f,3.641-f*(d<0?.622:.51),-.113+f*.241],trailing=f=>[d*f,2.27-f*.36,1.04-.031*f];
   const spans=[0,.484,1.23,2.03,2.47,2.97,3.28];
   for(let j=0;j<spans.length-1;j++){
    const a=spans[j],b=spans[j+1],c=[coral,ivory,white,coral,ivory,red][j];
    sail(g,c,leading(a),trailing(a),leading(b),trailing(a),trailing(b),leading(b));
    beam(g,cream,...leading(a),...leading(b),.087);
    beam(g,j===0?red:beige,...leading(a),...trailing(a),.061)
   }
   beam(g,ink,d*2.25,1.765,1.066,.328*d,.391,1.121,.052);
   disc(g,gold,d*.212,1.139,1.137,.211);
   disc(g,ink,d*.212,1.139,1.19,.157);
   disc(g,ice,d*.212,1.139,1.229,.121);
   beam(g,shade,d*.651,1.131,.845,d*.409,.773,1.102,.17);
   disc(g,cream,d*.206,1.176,1.27,.057)
  }
  beam(g,ink,0,3.741,-.14,0,.45,1.17,.181);
  box(g,wood,0,1.02,.851,1.19,1.16,.196);
  box(g,red,0,.464,.972,1.444,.444,.604);
  box(g,gold,0,.612,1.281,1.44,.071,.05);
  const stub=group(g,.427,.51,1.327);stub.rotation.z=-.211;
  box(stub,cream,0,0,0,.438,.243,.046);
  for(let j=0;j<3;j++)box(stub,wood,(j-1)*.108,0,.031,.045,j===2?.134:.057,.03);
  for(let i=0;i<8;i++)box(g,red,.729+.17*i,.59+.067*cos(i*1.57),1.155,.22,.163,.044).rotation.z=-.47*sin(i*1.57);
  g.scale.x=.811;
  const m=landmark(g,12,13.158,6.73,3.127,7.26);
  for(const [i,[dx,y,dz]] of [[-2.12,2.376,1.22],[0,1.15,1.345],[.46,.49,1.446]].entries()){
   const b=group();gem(b,gold,0,0,0,.062,.232,.065);gem(b,cream,0,0,0,.184,.064,.069);
   animate(b,12+dx*.811,y,13.158+dz,m,(o,t,p,f)=>{
    o.visible=f?.page==='glider'&&!(f.checked&(1<<i));
    o.scale.setScalar(.8+.197*sin(t*5+i))
   })
  }
  for(let i=0;i<7;i++){
   const g=group(base,12+.13*i+.2*(i%2),.074,15+i*.5);g.rotation.y=.25;
   box(g,wood,0,0,0,.142,.031,.21);box(g,wood,0,0,-.169,.116,.031,.073)
  }
 }
 // Wood and iron station houses with striped canvas awnings. Each
 // counter is fitted with its own working mechanism and numbered plaque.
 function depot(x,z,id){
  const g=group(),color=id===4?red:blue,edge=id===4?coral:sea;
  ballast(g,6.57,3.554);
  box(g,shade,0,1.74,0,6.24,3.26,3.1);
  for(let j=0;j<9;j++)box(g,j%2?oak:copper,0,.321+j*.331,0,6.279,.307,3.145);
  for(const d of both){
   for(const e of both){
    box(g,ink,d*3,1.731,e*1.527,.23,3.27,.257);
    box(g,steel,d*3,.372,e*1.527,.351,.528,.331)
   }
   // Pitched gables and ventilators are visible around the back roads.
   const edgeX=d*3.134;
   sail(g,color,[edgeX,3.231,-1.801],[edgeX,4.339,0],[edgeX,3.231,1.801]);
   for(const v of [0,1,2])box(g,ivory,d*3.147,3.421+v*.179,0,.049,.074,1.34-v*.267);
   box(g,ink,d*3.147,2.089,0,.048,1.623,1.69);
   box(g,id===6?ice:cream,d*3.178,2.089,0,.048,1.45,1.546);
   for(const u of [-1,1])box(g,wood,d*3.219,2.078,.284*u,.042,1.541,.092);
   box(g,wood,d*3.221,2.34,0,.042,.087,1.55);
   box(g,honey,d*3.229,1.319,0,.192,.139,1.883);
   const a=d*1.95;
   box(g,shade,a,1.692,1.58,1.483,1.893,.125);
   box(g,id===6?ice:cream,a,1.692,1.645,1.257,1.698,.105);
   box(g,wood,a,1.692,1.722,.081,1.715,.101);
   for(const v of [-1,1])box(g,wood,a,1.692+v*.301,1.724,1.292,.079,.105);
   box(g,honey,a,.81,1.713,1.543,.143,.245);
   box(g,color,a,1.734,-1.59,1.323,1.773,.144);
   lamp(g,2.675*d,2.451,1.781,.138);
   const roof=group(g,0,3.722,d*.994);roof.rotation.x=d*.526;
   box(roof,color,0,0,0,6.902,.242,2.45);
   for(let j=0;j<7;j++)box(roof,edge,(j-3)*.965,.114,0,.048,.098,2.466);
   box(roof,ink,0,0,d*1.214,7,.25,.118);
   box(roof,beige,0,.12,d*1.206,7,.095,.128)
  }
  box(g,honey,0,4.41,0,7,.182,.257);
  for(let j=0;j<15;j++)box(g,j%2?edge:ivory,(j-7)*.424,2.879,1.922,.426,.131,.823).rotation.x=.317;
  for(let j=0;j<15;j++)box(g,j%2?color:beige,(j-7)*.424,2.649,2.288,.426,.241,.083);
  box(g,ink,0,1.405,1.634,1.499,2.62,.106);
  box(g,color,0,1.242,1.7,1.31,2.168,.109);
  for(let i=-2;i<=2;i++)box(g,edge,i*.267,1.242,1.761,.038,2.195,.026);
  orb(g,gold,.381,1.115,1.814,.113);
  plate(g,0,3.59,1.986,id===2?8:7);
  stack(g,2.129,3.22,-.702,.367,2.505);
  if(id===2){
   box(g,teal,-2.745,1.387,1.678,.851,2.341,.515);
   box(g,honey,-2.745,2.508,1.678,1.031,.142,.57);
   box(g,ink,-2.745,1.856,1.974,.709,.862,.113);
   box(g,cream,-2.745,1.856,2.052,.524,.643,.093);
   for(let k=0;k<3;k++)box(g,shade,-2.91+.168*k,1.86,2.111,.078,k===2?.32:.083,.057);
   box(g,ink,-2.745,1.148,1.913,.722,.251,.109);
   crate(g,2.116,.097,1.668,.738)
  }
  if(id===4){
   box(g,ink,0,.786,1.804,4.697,1.035,.528);box(g,honey,0,1.272,1.804,4.893,.114,.672);
   for(const j of [-1,0,1]){
    box(g,copper,1.489*j,.751,2.089,1.417,.815,.077);mailMark(g,1.489*j,.76,2.126,.829)
   }
   for(const d of both){
    const a=2.677*d;
    orb(g,red,a,.64,1.858,.46,.597,.381);
    tube(g,gold,a,1.05,1.856,.184,.163);tube(g,coral,a,1.186,1.856,.207,.166,1.287)
   }
  }
  if(id===6){
   for(const d of both)beam(g,slate,-2.707+d*.556,.161,.472,-2.707+d*.125,8.136,.472,.164);
   for(let j=0;j<7;j++){
    const b=6.943-j*.461,r=.269+j*.041;
    box(g,honey,-2.707,b,.473,r*2+.391,.078,.231);
    beam(g,steel,-2.71-r,b,.444,-2.71+r,b-.486,.444,.082)
   }
   for(const d of both)for(let j=0;j<9;j++){
    const u=i=>[-2.707+d*i*.612,7.944-1.72*sin(i*PI/18)-.583*sin(i*PI/9),.474];
    beam(g,ink,...u(j),...u(j+1),.045)
   }
   box(g,ink,0,1.728,1.843,4.245,1.557,.458);
   for(let j=-1;j<=1;j++){
    disc(g,steel,1.28*j,1.73,2.126,.568,.098);
    disc(g,slate,1.28*j,1.73,2.192,.481,.057)
   }
   box(g,teal,0,.672,1.886,4.178,.555,.451);
   for(let i=0;i<15;i++)box(g,i%2?honey:gold,(i-7)*.239,.677,2.123,.136,.29,.064)
  }
  const m=landmark(g,x,z,7.069,4.127,id===6?8.3:5.9);
  smoke(x+2.129,5.736,z-.702,.329,m,0);
  if(id===4){
   for(const j of [-1,0,1]){
    const a=group();box(a,ink,0,0,0,1.348,1.254,.116);box(a,cream,0,0,.071,1.28,1.189,.089);
    box(a,teal,0,0,.129,1.187,1.067,.044);
    icon(group(a,0,0,.197),j+1);
    a.scale.z=.379;animate(a,x+1.47*j,1.935,z+2.117,m,(o,t,s,f)=>{
     const selected=f?.page==='mail'&&f.last===j+1;
     o.rotation.z=selected?.089*sin(8*t):0;
     o.position.y=1.935+(j===0&&s.step>=4?.21:0)
    })
   }
  }
  if(id===6){
   signal(x-2.707,8.179,z+.472,m,6,.248);
   for(let j=0;j<3;j++)for(let v=0;v<2;v++){
    const b=group();
    if(!v)disc(b,sun,0,0,0,.236);else box(b,mint,0,0,0,.743,.19,.051);
    animate(b,x+1.28*(j-1),1.731,z+2.253,m,(o,t,s,f)=>o.visible=(f?.page==='radio'?f.signal[j]:s.step>=6?+(j===2):-1)===v)
   }
  }
 }
 depot(26,28.311,2);depot(54,15.311,4);depot(95,70.311,6);
 // Three copper boilers on a common supply header. The grating gives
 // a small view of the flames until the pressure has been restored.
 {
  const g=group();ballast(g,8.54,4.511);
  for(const [x,z,h,r,c] of [[-2.71,.45,3.85,1.317,copper],[2.794,.146,4.24,1.324,teal],[0,.339,5.62,1.772,copper]]){
   tube(g,c,x,h*.5,z,r,h,1,14);
   for(const d of [.055,.21,.78,.919]){
    tube(g,slate,x,h*d,z,r+.097,.199,1,14);tube(g,d<.5?honey:pale,x,h*d+.07,z,r+.106,.058,1,14);
    for(let i=0;i<6;i++){
     const a=PI*(i+.5)/6;
     orb(g,beige,x+(r+.092)*cos(a),h*d,z+(r+.092)*sin(a),.077)
    }
   }
   tube(g,c===teal?sea:honey,x,h+.11,z,r,.446,.519,14);
   tube(g,slate,x,h+.383,z,r*.442,.167);tube(g,steel,x,h+.476,z,r*.379,.086);
   tube(g,oak,x,h+.65,z,.221,.463)
  }
  stack(g,-3.491,.096,-1.387,.556,8.272);
  stack(g,-1.861,.096,-1.534,.489,7.317);
  const duct=(x,y,z,u,v,w,r=.132)=>{
   beam(g,honey,x,y,z,u,v,w,r*1.81);
   for(let j=0;j<=3;j++)box(g,j===0||j===3?copper:gold,x+(u-x)*j/3,y+(v-y)*j/3,z+(w-z)*j/3,r*2.4,r*2.4,r*2.4)
  };
  duct(-3.454,6.341,.4,2.797,6.341,.4,.199);
  duct(-3.454,6.34,.393,-3.454,6.34,-1.389,.191);
  duct(-2.71,4.263,.45,-2.71,6.34,.45,.182);
  duct(2.797,4.503,.414,2.797,6.357,.414,.186);
  duct(2.79,6.34,.411,3.1,5.813,.442,.143);
  box(g,ink,0,1.403,1.988,2.138,2.316,.463);
  disc(g,ink,0,2.327,2.011,1.073,.437);
  box(g,rust,0,1.362,2.23,1.837,1.94,.069);
  disc(g,rust,0,2.283,2.23,.92,.075);
  for(let j=-3;j<=3;j++)box(g,steel,j*.282,1.587,2.356,.084,2.399,.109);
  for(const y of [.444,2.603])box(g,ink,0,y,2.384,2.111,.143,.112);
  for(const x of [-1,1])for(const y of [.45,2.618])orb(g,gold,x*.922,y,2.426,.081);
  box(g,slate,0,.267,2.293,2.887,.324,.614);box(g,honey,0,.42,2.503,2.938,.061,.211);
  disc(g,ink,0,4.103,2.055,1.023,.359);disc(g,slate,0,4.103,2.254,.946,.132);
  disc(g,ink,-2.781,2.051,1.79,.844,.393);
  // Pressure dial.
  disc(g,ink,2.675,2.383,1.53,.855,.409);disc(g,gold,2.675,2.383,1.769,.741,.125);
  disc(g,ivory,2.675,2.383,1.849,.662,.081);
  for(let i=-4;i<=4;i++){
   const f=i*.421;box(g,i>2?red:ink,2.675+.523*sin(f),2.383+.523*cos(f),1.91,.061,.157,.025).rotation.z=-f
  }
  const m=landmark(g,48,64,8.697,5.285,8.54);
  const needle=group();box(needle,red,0,.169,0,.09,.751,.055);disc(needle,ink,0,0,.051,.121,.083);
  animate(needle,50.675,2.383,65.955,m,(o,t,p)=>o.rotation.z=p.step>=3?-.753+.164*sin(5*t):1.52);
  gear(48,4.108,66.411,.891,m,-.818);gear(45.219,2.051,66.09,.722,m,1.026);
  smoke(44.509,8.58,62.613,.554,m,3);smoke(46.139,7.573,62.466,.433,m,3);
  for(let j=-4;j<=4;j++){
   const b=group();const h=1-.026*j*j;
   tube(b,coral,0,.511*h,0,.23,1.37*h,.039,6);
   tube(b,gold,0,.291*h,.094,.176,1.055*h,.051,5);
   tube(b,cream,0,.106*h,.158,.139,.715*h,.017,5);
   animate(b,48+j*.187,.76,66.241,m,(o,t,p)=>{
    o.scale.y=(p.step>=3?1.376:.36)*(.954+.212*sin(j*1.749+t*7.94));
    o.scale.z=.318
   })
  }
 }
 // A lever, paired rails and moving semaphore. The yellow trolley only
 // returns to the track when the outer line is open.
 {
  const g=group();ballast(g,6.643,2.788);
  for(let i=-6;i<=6;i++)box(g,wood,i*.529,.197,.021,.267,.179,2.596);
  for(const d of both){
   box(g,ink,0,.291,d*.441,6.682,.151,.137);
   box(g,pale,0,.38,d*.441,6.683,.062,.192);
   for(let j=-3;j<3;j++){
    const spur=k=>[k*1.167,.382,d*.441-.423*(1+sin(.517*k))];
    beam(g,steel,...spur(j),...spur(j+1),.113);
    const a=spur(j),b=spur(j+1);a[1]=b[1]=.442;
    beam(g,pale,...a,...b,.042,.166)
   }
  }
  box(g,slate,0,.822,.541,2.486,.923,1.246);
  box(g,honey,0,1.268,.541,2.675,.147,1.337);
  box(g,ink,0,1.36,.712,1.772,.074,.414);
  tube(g,slate,-2.495,2.954,-.418,.213,5.735);
  for(let j=0;j<10;j++)box(g,steel,-2.733,.571+j*.428,-.34,.838,.074,.127);
  box(g,steel,-3.108,2.552,-.41,.084,4.19,.099);
  disc(g,ink,-2.496,5.441,-.239,.453,.21);
  lamp(g,-2.492,6.038,-.411,.223);
  pole(g,3,0,-.673,4.18);
  const m=landmark(g,74,26,7.91,3.284,6.57);
  const lever=group();
  beam(lever,gold,0,0,0,0,2.542,0,.189);
  box(lever,ink,0,1.703,0,.289,.777,.284);orb(lever,red,0,2.528,0,.416);
  orb(lever,coral,.065,2.634,.139,.301);
  const turn=(p,f)=>p.step<5?0:f?.page==='entry'&&f.n===4?ease(f.age/.59):1;
  animate(lever,74,1.365,26.744,m,(o,t,p,f)=>o.rotation.z=-.627+1.254*turn(p,f));
  const semaphore=group();box(semaphore,red,1.29,0,0,2.76,.521,.189);
  box(semaphore,ivory,2.021,0,0,.481,.552,.201);disc(semaphore,slate,0,0,.089,.354,.151);
  disc(semaphore,gold,0,0,.192,.194,.126);
  animate(semaphore,71.505,5.44,26.081,m,(o,t,p,f)=>o.rotation.z=.718*turn(p,f));
  signal(71.506,5.432,26.392,m,5);
  gear(74,.881,27.244,.498,m,-1.136,5);
  const cart=group();
  box(cart,ink,0,.191,0,1.511,.271,.817);box(cart,gold,0,.51,0,1.413,.55,.811);
  for(const s of both){
   disc(cart,ink,s*.478,.153,.394,.184,.137);
   disc(cart,honey,s*.478,.153,.474,.092,.081);
   box(cart,teal,s*.521,.568,.424,.186,.405,.063)
  }
  box(cart,slate,0,.858,0,.104,.606,.251);box(cart,red,0,1.149,0,.83,.158,.191);
  animate(cart,74,.432,25.398,m,(o,t,p,f)=>{
   o.visible=p.step>=5;
   o.position.x=74+(f?.page==='entry'&&f.n===4?-.931+3.132*ease(f.age/2.1):1.958+.177*sin(t*.613))
  });
  flag(77,4.188,25.33,coral,m,.949)
 }
 // The 5 positions are world-space locations shared by the carriage,
 // hook and suspended mail van, so the controls follow the actual load.
 {
  const g=group(),left=94,right=100.42,rail=19.613,Z=19.555,X=97.8;
  const at=i=>left+(right-left)*i/4;
  const point=(x,z,w,d,c)=>{
   box(g,slate,x-X,-.771,z-Z,w,1.697,d);
   box(g,c,x-X,.092,z-Z,w+.019,.172,d+.028)
  };
  point(94,18.83,2.711,3.656,blue);point(99,19.589,4.767,1.796,slate);point(103,19.297,.767,2.314,steel);
  for(const d of both){
   for(let i=0;i<2;i++){
    const x=(i?right:left)-X,c=i?steel:mint;
    box(g,c,x,.216,rail-Z+d*.365,2.621,.115,.187);
    box(g,i?gold:ice,x,.215,rail-Z+d*.662,2.612,.113,.131);
    for(const side of both)box(g,c,x+side*1.21,.362,rail-Z+d*.168,.191,.376,.215)
   }
  }
  for(const x of [92.883,94.921,103]){
   const u=x-X,v=x<95?-1.22:-.046;
   box(g,copper,u,3.256,v,.296,6.483,.497);
   box(g,honey,u-.078,3.276,v+.25,.086,6.164,.089);
   for(const y of [.47,3.641,5.555,6.013])box(g,slate,u,y,v,.462,.252,.572)
  }
  for(let j=0;j<5;j++){
   const y=.329+j*1.193;
   for(const d of both)beam(g,honey,-3.9+d,y,-1.14,-3.9-d,y+1.183,-1.14,.138)
  }
  for(const d of both){
   for(const j of [-1,1]){
    box(g,ink,0,6.169+d*.523,j*.41,11.273,.241,.219);
    box(g,honey,0,6.195+d*.523,j*.41+.119,11.208,.113,.081)
   }
   for(let j=0;j<10;j++){
    const x=-5.478+j*1.095;
    beam(g,j%2?gold:copper,x,6.179+d*.498,.406,x+1.089,6.179-d*.498,.406,.108);
    orb(g,cream,x,6.192+d*.54,.572,.092)
   }
  }
  box(g,teal,-3.86,4.946,-.521,1.964,1.459,1.74);
  box(g,ink,-3.86,4.361,-.521,2.083,.292,1.835);
  for(const d of both){
   box(g,cream,-3.86+d*.399,5.029,.396,.727,.852,.119);
   box(g,beige,-3.86+d*.399,5.338,.479,.724,.123,.046)
  }
  // Gold sight marks on the rail match the five crane controls.
  for(let i=0;i<5;i++){
   const a=at(i)-X;
   box(g,slate,a,5.638,.608,.531,.429,.131);
   gem(g,i===0?mint:i===4?coral:cream,a,5.624,.711,.157,.189,.049)
  }
  pole(g,5.176,6.61,.121,1.729);
  const m=landmark(g,X,Z,11.5,2.471,8.44);
  flag(102.963,8.331,19.691,coral,m);
  gear(93.795,2.992,18.821,.786,m,.865,0);
  const car=group();
  box(car,slate,0,.42,0,2.197,.261,.979);
  box(car,red,0,1.062,0,2.102,1.129,.904);
  box(car,coral,0,1.486,0,2.147,.198,.932);
  box(car,ink,0,1.671,0,2.309,.189,1.095);
  box(car,honey,0,1.793,0,2.336,.088,1.117);
  for(const d of both){
   for(const side of both){
    disc(car,ink,.679*d,.197,.442*side,.234,.139);
    disc(car,steel,.679*d,.197,.534*side,.156,.068);
    disc(car,gold,.679*d,.197,.583*side,.069,.041);
    box(car,beige,.767*d,1.106,.468*side,.427,.53,.044);
    box(car,cream,.767*d,1.104,.497*side,.36,.438,.038)
   }
   beam(car,ink,.87*d,1.816,0,0,2.424,0,.098)
  }
  mailMark(car,0,1.087,.49,.813);disc(car,slate,0,2.41,0,.144,.14);
  const grip=group();
  box(grip,ink,0,.377,0,1.133,.598,1.4);box(grip,gold,0,.376,.753,1.016,.477,.125);
  for(let j=-1;j<=1;j++)box(grip,slate,j*.309,.375,.833,.141,.431,.069).rotation.z=-.427;
  for(const d of both)disc(grip,honey,d*.346,.119,.823,.166,.098);
  const shoe=group();
  box(shoe,ink,0,0,0,1.084,.632,.325);
  box(shoe,gold,0,0,.083,.998,.52,.295);
  disc(shoe,ink,0,.021,.266,.205,.078);
  gem(shoe,cream,0,.008,.338,.108,.168,.048);
  for(const d of both)beam(shoe,d===1?gold:ink,d*.438,-.112,0,d*.224,-.464,0,.142);
  const cable=group();
  for(const d of both)box(cable,ink,d*.312,.5,0,.105,1,.105);
  const gripper=batch(grip),line=batch(cable),clampShoe=batch(shoe),van=batch(car);
  dynamic.add(gripper,line,clampShoe,van);
  let engaged=false,acquired=0;
  updates.push((t,s,cam,f)=>{
   const visible=m.visible;
   for(const o of [gripper,line,clampShoe,van])o.visible=visible;
   if(!visible)return;
   const active=f?.page==='crane',done=s.step>=7,finish=done&&f?.page==='entry'&&f.n===6;
   const u=active?ease((f.moveAge??1)/.165):1;
   const n=active?f.from+(f.hook-f.from)*u:done?0:2;
   if(active&&f.loaded&&!engaged)acquired=t;
   engaged=active&&f.loaded;
   const boost=finish?1-ease(f.age/.565):engaged?(t===0?1:ease((t-acquired)/.349)):0;
   const park=active?1-ease(n-3):done?1:.921;
   const x=at(n),y=.305+1.279*boost,hookY=y+2.763+(finish?ease((f.age-.565)/.504)*1.289:engaged?0:park*1.176);
   gripper.position.set(x,5.8,rail);van.position.set(engaged?x:done?left:right,y,rail);
   clampShoe.position.set(x,hookY,rail);line.position.set(x,hookY+.114,rail);line.scale.y=5.696-hookY;
   if(active&&f.wrong&&t)clampShoe.rotation.z=.116*sin(t*18);else clampShoe.rotation.z=0
  })
 }
 // A spring comes up through the cooling channel of the ticket hall.
 {
  const g=group();
  const pool=(r,y,c)=>{const a=tube(g,c,0,y,0,r,.16,1,22);a.scale.z*=.58};
  pool(2.32,.122,slate);pool(2.17,.199,sea);pool(2.037,.251,0x34cfda);pool(1.874,.263,0x8affed);
  for(let j=0;j<22;j++){
   const a=j*tau/22,x=2.091*cos(a),z=1.249*sin(a),h=.44+.131*cos(4*a);
   orb(g,j%3?steel:slate,x,h*.66,z,.438,h,.378);
   orb(g,j%3?pale:steel,x-.039,h*.93,z-.081,.356,h*.733,.292)
  }
  box(g,wood,-1.492,1.324,-.717,.445,2.642,.421);
  box(g,honey,-1.492,2.627,-.717,.781,.197,.721);
  box(g,slate,-.917,1.995,-.717,1.675,.329,.364);
  box(g,honey,-.917,2.091,-.717,1.685,.11,.391);
  for(let j=0;j<6;j++)box(g,j%2?ice:0x18c5cc,-.218+.031*cos(j*1.51),1.122,-.914+j*.079,.121,1.572,.105);
  orb(g,white,-.201,.361,-.671,.498,.113,.441);
  mast(g,1.702,0,-.88,2.667);
  const m=landmark(g,32,60,5.036,3.372,3.2);
  smoke(30.99,.473,60.071,.228,m,0,true);smoke(33.147,.497,60.395,.215,m,0,true);
  const ripples=group();
  for(let j=0;j<12;j++){
   const a=j*PI/6;box(ripples,white,.631*cos(a),0,.43*sin(a),.208,.031,.065).rotation.y=PI/2-a
  }
  animate(ripples,31.779,.352,59.392,m,(o,t)=>o.scale.setScalar(.511+.73*((.88*t)%1)))
 }
 // East lookout. The axis of the telescope follows the telegraph wire
 // towards the ironworks visible beyond the last mountain shelf.
 {
  const g=group();ballast(g,4.661,1.691);
  for(let j=0;j<3;j++){
   const a=j*tau/3+PI/6;
   beam(g,copper,1.23*cos(a),.146,.74*sin(a),0,2.412,0,.239);
   beam(g,gold,.51*cos(a),1.414,.312*sin(a),.16*cos(a),2.021,.074*sin(a),.244)
  }
  disc(g,ink,0,2.369,0,.521,.643);disc(g,honey,0,2.369,.364,.373,.117);
  disc(g,teal,0,2.369,.442,.237,.076);
  const scope=group(g,0,2.769,0);
  scope.rotation.order='YXZ';scope.rotation.y=.344;scope.rotation.z=-1.041;
  for(const [k,y,r,h] of [[ink,-1.938,.216,.331],[gold,-1.641,.197,.386],[slate,-1.101,.268,.872],
     [honey,-.682,.315,.177],[teal,.389,.388,2.173],[sea,1.531,.534,.563],[gold,1.817,.61,.199],[ink,1.951,.547,.103],
     [ice,2.017,.426,.069],[blue,-2.123,.172,.051],[gold,.097,.449,.232],[pale,1.018,.445,.11]]){
   tube(scope,k,0,y,0,r,h,1,12)
  }
  box(scope,pale,.263,.391,.247,.116,1.676,.091);
  for(const d of both)mast(g,2.008*d,0,-.493,2.248);
  landmark(g,135,18.449,5.147,2.194,4.467)
 }
 // The scrap shows the branch, the gate and the old timetable.
 {
  const g=group();
  for(const d of both)mast(g,1.174*d,0,0,2.989);
  box(g,shade,0,1.919,0,2.68,1.93,.208);
  box(g,honey,0,1.919,.074,2.541,1.766,.142);
  box(g,cream,0,1.919,.162,2.358,1.56,.051);
  for(let i=0;i<5;i++)box(g,wood,-.412,2.426-.24*i,.206,i%2?.879:1.28,.092,.046);
  box(g,red,.718,2.143,.211,.484,.629,.043);gem(g,gold,.718,2.143,.255,.148,.211,.033);
  for(let i=0;i<3;i++)orb(g,copper,.434+i*.242,1.572,.213,.074);
  box(g,teal,0,2.947,0,2.974,.267,.481);
  const m=landmark(g,8,27.825,3.181,1.004,3.616);
  signal(8.682,2.149,28.184,m,1,.102)
 }
 // The shaft gates extend beyond the ends of the main line. Their legs
 // sit outside the walkable floor so the Seeker can pass underneath.
 for(const [x,z,d] of [[.943,48,-1],[142.013,40,1]]){
  const g=group(),c=d<0?teal:copper;
  g.rotation.y=-d*PI/2;
  for(const s of both){
   const a=s*2.244;
   box(g,slate,a,2.311,0,.481,5.233,.571);
   box(g,c,a,2.667,.29,.324,4.618,.147);
   box(g,steel,a,.611,0,.711,1.493,.818);
   for(const v of [1.13,1.782,4.041,4.816])box(g,gold,a,v,0,.661,.145,.754);
   lamp(g,a,5.416,0,.275);
   beam(g,slate,a,3.442,0,.974*s,4.494,0,.226);
   for(const e of both){
    box(g,ink,a+.194*e,7.14,-1.84,.098,18,.084);
    beam(g,steel,a,4.678,0,a+.194*e,5.278,-1.84,.217)
   }
  }
  box(g,ink,0,4.611,0,4.793,1.049,.821);
  box(g,c,0,4.611,.431,4.359,.892,.066);
  for(const s of both)box(g,honey,0,4.611+s*.58,0,5.311,.214,.948);
  for(let i=-1;i<=1;i++){
   const y=4.631+.327*i;
   beam(g,cream,-.422,y+d*.108,.516,0,y-d*.088,.516,.102);
   beam(g,cream,.422,y+d*.108,.516,0,y-d*.088,.516,.102)
  }
  for(const a of [-1.736,1.736])disc(g,mint,a,4.59,.56,.182,.069);
  for(const j of [-1,1]){
   box(g,slate,j*1.954,1.152,-2.271,.095,2.269,.161);
   box(g,honey,j*1.954,1.619,-2.259,.138,.133,2.344);
   box(g,c,j*1.954,1.017,-2.259,.085,.088,2.344);
   disc(g,ink,j*2.21,4.612,.571,.393,.176);
   disc(g,honey,j*2.21,4.612,.696,.293,.092);
   disc(g,slate,j*2.21,4.612,.753,.166,.087);
  }
  for(let j=0;j<6;j++){
   box(g,j%2?steel:slate,0,-.092,-1.173-j*.417,4.973,.216,.416);
   for(const s of both)box(g,j%2?gold:ink,1.724*s,.027,-1.173-j*.417,.53,.031,.416)
  }
  box(g,slate,0,-.953,-2.187,4.873,1.544,2.487);
  box(g,ink,0,-.357,.171,4.692,.691,2.956);
  for(let j=-2;j<=2;j++)box(g,j%2?steel:slate,0,.002,.177+j*.487,4.67,.061,.472);
  for(const s of both)box(g,honey,s*2.041,.053,.27,.156,.077,2.311);
  landmark(g,x,z,5.636,5.202,16.56);
  const tile=group(base,x-d*2.898,.12,z);tile.rotation.y=-d*PI/2;
  for(let i=-1;i<=1;i++){
   const z=.463*i;
   for(const k of both){
    const mark=box(tile,cream,k*.369,.008,z+.093,.951,.041,.156);
    mark.rotation.y=-k*.572
   }
  }
 }
 return (t,p,cam,film)=>{
  for(const update of updates)update(t,p.roads.foundry,cam,film)
 }
};
;

// foundry-train.js
// Signal bluff, lower freight line and counterweighted cage from Skyreach.
(()=>{
'use strict';
const T=window.THREE,{sin,cos,PI,min,max,abs}=Math,tau=2*PI,sides=[-1,1];
const ink=0x171a34,navy=0x203051,iron=0x384469,slate=0x546384,steel=0x97b1c2,mist=0xcbe4ea,
 black=0x101025,copper=0xb86037,brass=0xf5943b,honey=0xffc85c,wood=0x754041,oak=0xad5734,
 wine=0x711f40,red=0xc22c3c,coral=0xfc5434,orange=0xff7833,white=0xfff8e1,lemon=0xffef87,
 teal=0x135073,blue=0x1481a0,aqua=0x52dbec,ice=0xacfaff;
const cube=new T.BoxGeometry(),cloud=new T.IcosahedronGeometry(1,0),smooth=new T.IcosahedronGeometry(1,1),
 gem=new T.OctahedronGeometry(),axis=new T.Vector3(0,1,0),vec=new T.Vector3(),cyls=new Map(),mats=new Map(),
 bright=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();g.position.set(x,y,z);if(parent)parent.add(g);return g
}
function mesh(g,geo,col,x,y,z,w=1,h=w,d=w){
 if(!mats.has(col))mats.set(col,new T.MeshLambertMaterial({color:col}));
 const m=new T.Mesh(geo,mats.get(col));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
}
const box=(g,...args)=>mesh(g,cube,...args),orb=(g,...args)=>mesh(g,cloud,...args);
function rod(g,c,x,y,z,a,b,d,r,depth=r){
 vec.set(a-x,b-y,d-z);const m=box(g,c,(x+a)*.5,(y+b)*.5,(z+d)*.5,r,vec.length(),depth);
 m.quaternion.setFromUnitVectors(axis,vec.normalize());return m
}
function tube(g,col,x,y,z,r,h,top=1,n=10){
 const id=n+':'+top;
 if(!cyls.has(id))cyls.set(id,new T.CylinderGeometry(top,1,1,n));
 return mesh(g,cyls.get(id),col,x,y,z,r,h,r)
}
function disc(g,col,x,y,z,r,h,n=12){return tube(g,col,x,y,z,r,h,1,n).rotateX(PI/2)}
function attach(parent,batch,g,x,y,z,lit=false){
 const m=batch(g);if(lit)m.material=bright;m.position.set(x,y,z);parent.add(m);return m
}
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}

// Engines point toward positive X. A separate eccentric drives the pistons
// at the same angular speed as the driving wheels.
function locomotive(batch,cold=false){
 const root=group(),body=group(),paint=cold?iron:teal,cap=cold?slate:brass,edge=cold?wood:coral;
 const wheels=[],pistons=[],axles=[-1.61,-.49,.56,1.68];
 box(body,ink,0,.85,0,4.61,.33,1.76);
 box(body,edge,0,1.047,0,4.76,.125,1.9);
 box(body,cap,0,1.124,0,4.74,.053,1.936);
 box(body,navy,-2.37,.82,0,.42,.13,.35);
 box(body,cold?wine:red,-1.471,1.987,0,1.59,1.854,1.73);
 box(body,paint,-1.471,2.915,0,1.77,.155,1.952);
 box(body,cap,-1.471,2.839,0,1.734,.087,1.942);
 box(body,ink,-1.471,3.011,0,1.33,.113,1.742);
 for(const s of sides){
  for(const x of [-1.79,-1.16]){
   box(body,ink,x,2.263,.874*s,.537,.858,.053);
   box(body,cold?navy:aqua,x,2.263,.903*s,.425,.729,.032);
   rod(body,cold?slate:white,x-.168,2.097,s*.93,x+.168,2.428,s*.93,.047)
  }
  box(body,cap,-1.47,1.773,s*.893,1.58,.07,.076);
  box(body,ink,-1.47,1.46,s*.89,.82,.41,.071);
  disc(body,cap,-1.48,1.46,s*.94,.148,.038,8);
  box(body,navy,-1.48,1.46,s*.968,.124,.124,.038).rotation.z=PI*.25;
  rod(body,cap,-.64,1.4,s*.76,1.97,1.4,s*.76,.083);
  rod(body,ink,2.12,.757,s*.66,2.724,.17,s*.86,.148)
 }
 tube(body,paint,.68,1.753,0,.709,2.98,1,16).rotation.z=PI/2;
 for(const x of [-.307,.481,1.519,2.05])tube(body,cap,x,1.753,0,.758,.088,1,16).rotation.z=PI/2;
 for(const [x,r,c] of [[2.155,.707,ink],[2.216,.518,paint],[2.27,.155,cap]])tube(body,c,x,1.753,0,r,.122,1,12).rotation.z=PI/2;
 for(const x of [-.104,.67]){
  tube(body,cap,x,2.407,0,.211,.49);
  mesh(body,smooth,cap,x,2.622,0,.209,.147,.209)
 }
 tube(body,ink,1.705,2.625,0,.237,.625);
 tube(body,navy,1.705,3.075,0,.244,.515,1.68);
 tube(body,cap,1.705,3.314,0,.454,.147);
 tube(body,ink,1.705,3.399,0,.34,.064);
 tube(body,navy,2.124,2.465,0,.234,.316).rotation.z=PI/2;
 tube(body,cold?slate:lemon,2.289,2.465,0,.171,.073).rotation.z=PI/2;
 for(let j=-3;j<=3;j++)rod(body,j%2?ink:edge,2.21,.714,j*.228,2.69,.172,j*.285,.087);
 box(body,edge,2.687,.173,0,.135,.137,1.99);
 const wheel=group();
 for(const s of sides){
  disc(wheel,ink,0,0,s*.657,.476,.208);
  disc(wheel,cap,0,0,s*.762,.414,.086);
  disc(wheel,navy,0,0,s*.816,.338,.055);
  for(let i=0;i<4;i++)box(wheel,cold?slate:edge,0,0,s*.856,.647,.067,.053).rotation.z=i*PI/4;
  disc(wheel,cap,0,0,s*.896,.106,.07,8);
  disc(wheel,steel,.221,0,s*.906,.066,.084,8)
 }
 const pair=batch(wheel);
 for(const x of axles){
  const m=pair.clone();root.add(m);m.position.set(x,.48,0);wheels.push(m)
 }
 for(const s of sides){
  const arm=group();box(arm,cold?slate:steel,0,0,0,3.43,.09,.06);
  for(const x of axles)disc(arm,cap,x,0,s*.044,.067,.093,6);
  pistons.push(attach(root,batch,arm,0,.48,s*.977))
 }
 attach(root,batch,body,0,0,0);
 root.userData.roll=travel=>{
  const a=-travel/.48;
  for(const m of wheels)m.rotation.z=a;
  for(const m of pistons){m.position.x=.221*cos(a);m.position.y=.48+.221*sin(a)}
 };
 root.userData.roll(0);return root
}
function coach(g,c,van=false){
 box(g,ink,0,.755,0,4.27,.253,1.648);
 box(g,wood,0,1.63,0,4.015,1.557,1.62);
 box(g,c,0,1.68,0,3.964,1.491,1.72);
 box(g,copper,0,2.456,0,4.11,.138,1.855);
 box(g,navy,0,2.611,0,4.212,.218,1.96);
 box(g,slate,0,2.763,0,3.987,.112,1.548);
 box(g,iron,0,.677,0,4.88,.138,.284);
 for(const s of sides){
  for(const x of [-1.641,-1.016,1.016,1.641]){
   disc(g,ink,x,.306,s*.66,.307,.193,10);
   disc(g,slate,x,.306,s*.762,.218,.075,8);
   disc(g,copper,x,.306,s*.839,.078,.071,6)
  }
  box(g,brass,0,1.023,s*.88,4.01,.072,.061);
  box(g,ink,0,.716,s*.878,4.09,.19,.07);
  if(van){
   for(const j of sides){
    box(g,wine,j*.696,1.713,s*.895,1.314,1.246,.079);
    rod(g,brass,j*.142,1.208,s*.94,j*1.244,2.242,s*.94,.088)
   }
   box(g,white,0,1.682,s*1.02,.996,.6,.052);
   for(const j of sides)rod(g,red,0,1.625,s*1.063,j*.477,1.95,s*1.063,.046)
  }else for(let j=-2;j<=2;j++){
   const x=j*.72;
   box(g,ink,x,1.886,s*.899,.625,.962,.067);
   box(g,honey,x,1.886,s*.945,.526,.834,.068);
   box(g,lemon,x,1.978,s*.983,.42,.568,.028)
  }
 }
}
function lowerLine(dynamic,batch){
 const railY=-1.62,z=91,span=group(),carriages=group(),train=locomotive(batch),steam=[];
 const track=group();
 for(const s of sides){
  box(track,ink,0,-.39,s*.956,12,.27,.178);
  box(track,steel,0,-.077,s*.653,12,.146,.126);
  box(track,iron,0,-1.41,s*.956,12,.18,.18);
  for(let j=-3;j<3;j++)for(const d of sides)rod(track,copper,2*j,-.967+d*.472,s*.95,2*j+2,-.967-d*.472,s*.95,.124);
  for(const j of [-3,3]){
   box(track,wood,j,-5.25,s*.803,.477,9.49,.445);
   box(track,brass,j,-1.589,s*.87,.62,.241,.57)
  }
 }
 for(let j=0;j<18;j++)box(track,oak,(j+.5)*2/3-6,-.2,0,.255,.161,2.27);
 const truss=batch(track),viaduct=[];
 for(let j=-1;j<13;j++){
  const o=truss.clone();span.add(o);viaduct.push(o);o.position.set(6+j*12,railY,z)
 }
 dynamic.add(span,train);
 for(let i=0;i<3;i++)coach(group(carriages,-4.74-i*4.66,0,0),i===1?red:teal,i===1);
 attach(train,batch,carriages,0,0,0);
 const plume=group();orb(plume,white,0,0,0,.43,.423,.469);
 orb(plume,white,-.316,-.038,.025,.29,.291,.297);
 const puff=batch(plume);
 for(let j=0;j<10;j++){const p=puff.clone();train.add(p);steam.push(p)}
 return (t,cam,film)=>{
  const x=t?-18+(t*3+78.9)%205:56;
  const near=cam.position.z>43&&!(film?.kind==='runCard'&&film.n===7);
  span.visible=near;train.visible=near&&x-cam.position.x<65&&x-cam.position.x>-48;
  if(!near)return;
  for(const o of viaduct)o.visible=abs(o.position.x-cam.position.x)<55;
  if(!train.visible)return;
  train.position.set(x,railY,z);train.userData.roll(x);
  for(let j=0;j<steam.length;j++){
   const f=(t/2.718+j/steam.length)%1,p=steam[j];
   p.position.set(1.66-f*(6.83+f),3.431+3.41*f+.126*sin(4*t+j),.168*cos(t+j));
   p.scale.setScalar((.388+2.531*f)*(1-ease((f-.73)*3.71)));p.rotation.z=f*1.81
  }
 }
}

function signalBluff(dynamic,landmark,batch){
 // The stacked bridge ends, cold engine and suspended carriage live entirely
 // within the two blocked rows immediately north of Signal Bluff.
 const X=118,Z=62.5,Y=1.326,g=group(),lamps=group();
 for(const side of sides){
  const x=side*3.22;
  for(const s of sides){
   box(g,ink,x,.494,.663*s,.443,1.82,.423);
   box(g,brass,x,.235,.663*s,.492,.171,.461);
   box(g,iron,side*2.16,.884,s*.668,2.575,.266,.172);
   box(g,ink,side*2.254,.34,s*.644,2.31,.118,.19);
   box(g,steel,side*2.102,Y-.058,s*.539,2.68,.112,.096);
   for(let j=0;j<3;j++)for(let h of sides)rod(g,copper,side*(1.168+j*.71),.555+h*.213,s*.643,
     side*(1.881+j*.71),.555-h*.213,s*.643,.078);
   rod(g,slate,side*.786,Y-.054,.536*s,side*.532,Y-.215,s*.546,.115);
   rod(g,slate,side*.532,Y-.215,s*.546,side*.355,Y-(side===1?.748:.433),s*.612,.11);
   rod(g,navy,side*1.16,.4,s*.65,side*.74,.154,s*.717,.102)
  }
  for(let i=0;i<7;i++)box(g,oak,side*(1.02+.367*i),Y-.195,0,.186,.211,1.536);
  // Backboard trusses support Number Seven and the inspection cables.
  box(g,ink,x,2.408,-.861,.264,4.86,.234);
  box(g,copper,x,2.435,-.821,.155,4.814,.237);
  rod(g,iron,x,3.355,-.841,side*2.17,4.548,-.832,.135);
  box(g,ink,x,3.822,.726,.399,1.466,.333);
  box(g,slate,x,3.822,.866,.324,1.354,.137);
  box(g,ink,x,4.46,0,.297,.245,1.735);
  box(g,copper,x,2.155,.649,.134,2.165,.156);
  for(let k=-1;k<=1;k++){
   disc(g,ink,x,3.822+.41*k,.903,.185,.112);
   disc(g,k===1?wine:k?teal:slate,x,3.822+.41*k,.972,.134,.068);
   if(k===1)disc(lamps,red,x,4.232,1.012,.104,.028)
  }
  box(g,ink,x,4.631,-.784,.486,.22,.443);
  box(g,brass,x,4.684,-.784,.512,.046,.468);
  orb(g,coral,x,4.804,-.776,.103,.177,.119)
 }
 box(g,navy,0,4.542,-.767,6.541,.357,.267);
 box(g,brass,0,4.54,-.614,6.65,.119,.072);
 for(let i=-12;i<=12;i++)box(g,honey,i*.245,4.54,-.557,.046,.046,.058);
 for(const [z,r,c] of [[-.54,.534,ink],[-.451,.475,brass],[-.365,.407,navy]])disc(g,c,0,4.537,z,r,.126,14);
 box(g,honey,0,4.732,-.287,.381,.081,.039);
 rod(g,honey,.15,4.696,-.286,-.081,4.321,-.286,.085);
 for(const s of sides)for(let k=0;k<3;k++){
  const w=.714-.172*k;
  box(g,honey,s*(.446+w*.48),4.781-k*.087,-.527,w,.057,.055).rotation.z=s*.135
 }
 // A lower sheet of torn decking and dangling electrical leads.
 for(const s of sides){
  rod(g,navy,-.947,.68,s*.642,-.224,.241,s*.733,.038);
  rod(g,navy,-.224,.241,s*.733,.22,.233,s*.733,.038);
  rod(g,navy,.22,.233,s*.733,.95,.626,s*.642,.038);
  for(let i=0;i<3;i++)box(g,i%2?brass:ink,s*(1.166+i*.165),.875,.791,.139,.239,.062).rotation.z=-.322
 }
 const cold=locomotive(batch,true);cold.rotation.y=Math.PI;cold.scale.setScalar(.766);cold.position.set(-1.545,Y,0);g.add(cold);
 const coachY=Y+.259;
 const van=group(g,1.765,coachY,0);
 box(van,ink,0,1.036,0,3.37,1.612,1.305);
 box(van,wine,0,1.086,0,3.266,1.483,1.388);
 box(van,red,0,1.111,0,3.153,1.346,1.413);
 box(van,navy,0,1.916,0,3.411,.217,1.568);
 box(van,ink,0,2.043,0,3.268,.101,1.293);
 box(van,slate,0,2.122,0,3.219,.074,.995);
 box(van,brass,0,1.784,0,3.314,.068,1.476);
 box(van,brass,0,.462,0,3.294,.067,1.433);
 box(van,ink,0,.241,0,3.416,.274,1.491);
 box(van,slate,0,.281,0,3.437,.048,1.524);
 box(van,ink,-1.832,.216,0,.568,.119,.328);
 for(const s of sides){
  for(const k of [-1.396,-.945,.945,1.396]){
   disc(van,ink,k,-.043,s*.526,.221,.168);
   disc(van,slate,k,-.043,s*.623,.15,.085);
   disc(van,copper,k,-.043,s*.673,.06,.034,8)
  }
  for(const k of [-1.334,-.913,1.371]){
   box(van,ink,k,1.161,s*.704,.397,1.072,.112);
   box(van,navy,k,1.161,s*.76,.272,.907,.047);
   rod(van,iron,k-.111,1.164,s*.796,k+.094,1.43,s*.796,.067);
   box(van,copper,k,.79,s*.796,.305,.045,.028)
  }
 }
 // The only lit window has a yellow centre and a cold blue reflection
 // on its edge. A pilot in silhouette raises a hand behind the glass.
 const w=group(g,1.98,2.675,.734);
 box(w,ink,0,0,0,1.776,1.278,.12);
 box(w,copper,0,0,.059,1.696,1.186,.072);
 box(w,orange,0,0,.098,1.603,1.108,.056);
 box(w,honey,0,0,.124,1.509,1.048,.048);
 box(w,lemon,0,.008,.147,1.384,.937,.038);
 box(w,white,-.665,.03,.182,.037,.796,.012);
 box(w,white,-.541,.418,.183,.174,.031,.014);
 box(w,brass,0,-.574,.121,1.813,.078,.149);
 mesh(w,smooth,ink,.294,.154,.226,.207,.225,.055);
 mesh(w,smooth,ink,.474,.113,.22,.129,.153,.066);
 mesh(w,smooth,black,.159,.12,.236,.106,.091,.069);
 mesh(w,smooth,black,.251,.047,.233,.142,.182,.061);
 tube(w,ink,.325,-.308,.225,.339,.467,.467,10).scale.z=.065;
 rod(w,ink,.284,-.18,.234,.294,.059,.234,.141);
 mesh(w,smooth,ink,.173,-.194,.244,.124,.091,.04);
 box(w,ink,.248,-.47,.259,.757,.092,.048);
 // Charred planks and mica shards lead down into the ruptured span.
 const breach=group(g,0,.075,0);
 box(breach,black,0,.01,0,3.117,.088,1.744);
 for(const s of sides){
  for(let i=0;i<3;i++){
   const pillar=orb(breach,i%2?iron:navy,s*(.936+.224*i),.028,.52*(i-1),.429,.23+.12*i,.544);
   pillar.rotation.z=.18*s
  }
  rod(g,ink,s*2.564,1.154,-.782,s*2.19,4.436,-.713,.102);
  rod(g,copper,s*2.022,1.134,-.74,s*1.446,4.412,-.701,.048)
 }
 const owner=landmark(g,X,Z,6.99,1.99,5.12);
 const live=group(dynamic,X,0,Z),light=attach(live,batch,lamps,0,0,0,true);
 const forearm=group(),palm=group(),finger=group();
 box(forearm,ink,0,.482,0,.092,1,.058);
 mesh(palm,smooth,ink,0,-.014,0,.066,.071,.041);
 rod(palm,ink,.024,.014,0,.077,.032,0,.034);
 rod(finger,ink,0,0,0,.008,.084,0,.032);
 const elbow=group(live,1.98,2.675,.983);
 const arm=attach(elbow,batch,forearm,0,0,0),hand=attach(elbow,batch,palm,0,0,0),tip=attach(elbow,batch,finger,0,0,0);
 const shoulder=arm.clone();elbow.add(shoulder);
 const joint=mesh(elbow,smooth,ink,0,0,0,.062,.062,.04);
 const wing=[[-.443,.018],[-.552,.263],[-.294,.151],[-.059,.292],[-.122,.046],[-.29,-.034],[-.443,.018]];
 const mark=[];
 for(let j=1;j<wing.length;j++){
  const [x,y]=wing[j-1],[a,b]=wing[j],line=group();box(line,white,.5,0,0,1,.032,.019);
  const m=attach(live,batch,line,1.98+x,2.675+y,1.036,true);
  m.rotation.z=Math.atan2(b-y,a-x);mark.push([m,Math.hypot(b-y,a-x)])
 }
 // The flash is a slow gain on a distant filament, without a full-screen strobe.
 const squall=group(dynamic,X,0,Z),clouds=group(),strike=group(),drops=group(),rnd=random(1252139);
 // A low rolling bank behind the rain softens the ochre terrain in this shot.
 const haze=group();
 for(let i=0;i<48;i++){
  const x=(i-23)*.987,u=Math.sin(x),v=i%2,
   c=v?0x7f80af:0x546499;
  orb(haze,c,x,.33+u*.33,-5+v*1.3+u*1.35,1.84+2.3*rnd(),.94+rnd(),1.24+u*.59);
  orb(haze,0x506094,x,2.16+u*.52,-10,3.51,2.19+rnd(),3.11)
 }
 const mistBank=attach(squall,batch,haze,0,0,0);
 for(let j=0;j<37;j++){
  const k=j/36,side=j%3?1:-1;
  orb(clouds,j%2?0x404582:0x535996,(k-.5)*42,5+rnd()*6,-8-rnd()*6,2+rnd()*3,1.4+rnd()*1.7,2.7*side+3.6)
 }
 let x=-3.84,y=8.382;
 for(const [a,b] of [[-4.862,6.212],[-4.116,6.42],[-5.31,4.671],[-4.692,4.852],[-5.79,2.17]]){
  rod(strike,ice,x,y,-6.7,a,b,-6.7,.055);x=a;y=b
 }
 attach(squall,batch,clouds,0,0,0);
 const filament=attach(squall,batch,strike,0,0,0,true);filament.material=bright.clone();
 for(let i=0;i<67;i++){
  const x=rnd()*15-7.5,y=rnd()*8,z=rnd()*4-4.75;
  rod(drops,0x839bd7,x,y,z,x+.045,y+.22,z,.017)
 }
 const rain=attach(squall,batch,drops,0,0,0);
 const rain2=rain.clone();squall.add(rain2);
 return (t,cam,film)=>{
  const filmOn=film&&(film.page==='train'||film.page==='entry'&&film.n===7);
  if(filmOn)owner.visible=true;
  live.visible=owner.visible;squall.visible=!!filmOn;
  if(!live.visible)return;
  if(filmOn){
   rain.position.y=-(t*5%8);rain2.position.y=rain.position.y+8;
   mistBank.position.x=sin(.331*t)*2.15;
   filament.material.color.setScalar(.38+.61*(.5+.5*cos(t/.94)))
  }
  const answer=filmOn&&film.page==='entry',k=answer?6*ease((film.age-.28)/2.35):0;
  const f=min(5,Math.floor(k)),a=k-f;
  const tx=wing[f][0]*(1-a)+wing[f+1][0]*a,ty=wing[f][1]*(1-a)+wing[f+1][1]*a;
  for(let i=0;i<mark.length;i++){
   const [m,length]=mark[i];m.visible=k>i;m.scale.x=length*min(1,max(.001,k-i))
  }
  // Two articulated segments reach from the shoulder to the raised hand.
  const sx=.152,sy=-.166,dx=tx-sx,dy=ty-.078-sy,span=Math.hypot(dx,dy);
  const bend=Math.sqrt(max(.001,.421*.421-span*span*.25))/span;
  const ex=sx+.5*dx-dy*bend,ey=sy+.5*dy+dx*bend;
  shoulder.position.set(sx,sy,0);
  shoulder.rotation.z=-Math.atan2(ex-sx,ey-sy);shoulder.scale.y=.432;
  arm.position.set(ex,ey,0);joint.position.copy(arm.position);arm.rotation.z=-Math.atan2(tx-ex,ty-.078-ey);arm.scale.y=.433;
  hand.position.set(tx,ty-.078,0);tip.position.copy(hand.position);
  light.visible=true
 }
}
window.makeFoundryTrain=function(base,{world,batch,dynamic,landmark}){
 const freight=lowerLine(dynamic,batch),signal=signalBluff(dynamic,landmark,batch);
 return (t,p,cam,film)=>{freight(t,cam,film);signal(t,cam,film)}
};

// Machinery shared by the passenger cage and railway.
function wheel(g,x,y,z,r,c=brass){
 disc(g,ink,x,y,z,.798*r,.27*r,16);
 disc(g,c,x,y,z,.687*r,.297*r,16);
 disc(g,navy,x,y,z,.498*r,.317*r,16);
 for(let j=0;j<12;j++){
  const a=j*tau/12;
  box(g,c,x+r*.768*cos(a),y+r*.768*sin(a),z+.059*r,.382*r,.24*r,r*.202).rotation.z=a;
  box(g,c,x+r*.335*cos(a),y+r*.335*sin(a),z+r*.158,.492*r,.089*r,r*.112).rotation.z=a
 }
 disc(g,ink,x,y,z,.27*r,.44*r);
 disc(g,honey,x,y,z,.174*r,.51*r)
}
function passengers(parent,look,x,y,z,scale=1){
 const people=window.GenPeople;
 if(!people)return ()=>{};
 const sora=people.makeNPC('sky_sora');let hero,previous;
 parent.add(sora);sora.scale.multiplyScalar(scale*.89);sora.position.set(-x,y,z);
 return (t,k)=>{
  const outfit=look?.();
  if(!hero||outfit!==previous){
   if(hero){
    parent.remove(hero);
    hero.traverse(m=>m.geometry?.dispose?.())
   }
   previous=outfit;hero=people.makeHero(outfit);parent.add(hero);
   hero.position.set(x,y,z);hero.scale.multiplyScalar(scale*.915)
  }
  const talk=sin(k*PI);
  hero.rotation.y=PI-.25-.54*(1-talk);
  sora.rotation.y=PI+.31+.5*(1-talk);
  sora.userData.animate(t,0,t*1.3);hero.userData.animate(t+.26,0,t)
 }
}
function gradient(cam,hues){
 const n=32,skyGeo=new T.PlaneGeometry(2,2,1,n);
 const buf=new T.BufferAttribute(new Float32Array((n+1)*6),3);
 skyGeo.setAttribute('color',buf);
 const sky=new T.Mesh(skyGeo,bright);sky.position.z=-136;cam.add(sky);
 const dark=new T.Color(),light=new T.Color(),high=new T.Color();
 return (aspect,fov,k=0)=>{
  const h=138*Math.tan(fov*PI/360);
  sky.scale.set(h*aspect,h,1);
  for(let j=0;j<=n;j++){
   const p=j*(hues[0].length-1)/n,a=min(hues[0].length-2,Math.floor(p)),fraction=p-a;
   dark.setHex(hues[0][a]).lerp(light.setHex(hues[1][a]),k);
   high.setHex(hues[0][a+1]).lerp(light.setHex(hues[1][a+1]),k);
   dark.lerp(high,fraction);for(let f=0;f<2;f++)buf.setXYZ(j*2+f,dark.r,dark.g,dark.b)
  }
  buf.needsUpdate=true
 }
}
function theatre(){
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.13,159),sun=new T.DirectionalLight(0xfff2d3,2.17);
 sun.position.set(-6,8,6);
 stage.background=new T.Color(0x90e3ff);stage.fog=new T.FogExp2(0x99e3fe,.0155);
 stage.add(cam,sun,new T.HemisphereLight(0xfffaff,0xffddd6,1.96));
 return {stage,cam,sun}
}
window.makeFoundryLift=function({batch,look}){
 const {stage,cam,sun}=theatre(),rnd=random(4078);
 const sky=gradient(cam,[[0x184ca3,0x47bfea,0xa2faf7,0xfff5e2,0xffdda6],[0x443055,0xba4363,0xff8951,0xffce6f,0xff7b4f]]);
 const cage=group(stage),body=group(),span=group(),wind=group(),bottom=group(),shaft=group();
 const length=43,sz=3.36;
 box(body,ink,0,-1.263,0,4.566,.479,2.34);
 box(body,red,0,-1.251,0,4.63,.334,2.401);
 box(body,brass,0,-1.061,0,4.764,.074,2.47);
 box(body,ink,0,-1.482,0,4.319,.113,2.147);
 box(body,oak,0,-.939,0,4.43,.14,2.266);
 for(let j=-6;j<=6;j++)box(body,honey,.337*j,-1.289,1.219,.127,.064,.052);
 // Three recessed windows are left clear on the near side for the party.
 box(body,wine,0,.317,-.985,4.315,2.515,.162);
 for(let i=-1;i<2;i++){
  const x=i*1.285;
  box(body,brass,x,.372,-.874,1.264,2.195,.112);
  box(body,ink,x,.372,-.802,1.128,2.042,.117);
  box(body,teal,x,.372,-.731,1.052,1.924,.117);
  for(let k=0;k<6;k++)box(body,blue,x,.218+k*.204,-.672,1.003,.176,.059);
  rod(body,aqua,x-.419,.801,-.635,x-.109,1.245,-.635,.059);
  rod(body,aqua,x-.185,.709,-.635,x+.178,1.22,-.635,.038)
 }
 box(body,ink,0,-.465,-.547,4.141,.745,.336);
 box(body,wood,0,-.465,-.338,4.049,.501,.09);
 box(body,brass,0,-.112,-.507,4.131,.037,.386);
 for(const s of sides){
  const x=s*2.036;
  for(const z of [-.879,.92]){
   box(body,ink,x,.337,z,.23,2.499,.227);
   box(body,brass,x,.384,z,.141,2.248,.248);
   for(const y of [-.692,1.276])box(body,copper,x,y,z,.28,.257,.28)
  }
  box(body,ink,x,-.413,0,.147,.894,1.828);
  box(body,wine,2.136*s,-.389,0,.15,.736,1.62);
  box(body,brass,2.169*s,-.006,0,.072,.067,1.834);
  // Side guide rollers and flanking oil lanterns.
  for(const y of [-.686,.936]){
   box(body,iron,s*2.362,y,0,.714,.246,.529);
   disc(body,ink,s*2.668,y,0,.318,.401);
   disc(body,copper,s*2.668,y,0,.203,.468);
   disc(body,steel,s*2.668,y,0,.118,.547)
  }
  tube(body,ink,x,.34,1.181,.234,.789);
  tube(body,brass,x,.34,1.19,.243,.599);
  tube(body,lemon,x,.34,1.205,.263,.391,1,8);
  for(const y of [.066,.608])tube(body,ink,x,y,1.201,.283,.075);
  mesh(body,gem,honey,x,.889,1.164,.135,.193,.111);
  for(const z of [-.775,.775])rod(body,ink,s*1.282,2.117,z,s*.698,2.61,0,.104)
 }
 for(const [y,width,depth,col] of [[1.517,4.677,2.381,ink],[1.624,4.868,2.504,brass],[1.701,4.737,2.452,lemon]]){
  box(body,col,0,y,0,width,.131,depth)
 }
 for(let j=0;j<6;j++)box(body,j%2?red:coral,0,1.797+j*.093,0,4.739-j*.293,.121,2.476-j*.114);
 box(body,ink,0,2.376,0,3.22,.147,1.813);
 box(body,brass,0,2.478,0,2.656,.092,1.4);
 for(const s of sides){
  for(let i=0;i<3;i++){
   const w=.791-.165*i;
   box(body,honey,s*(.299+w*.5),1.967-.126*i,1.243,w,.106,.068).rotation.z=s*.148
  }
  for(let i=0;i<6;i++)box(body,brass,s*(.284+i*.302),-.729,1.116,.045,.501,.048)
 }
 box(body,ink,0,-.468,1.122,4.275,.09,.12);
 box(body,honey,0,-.407,1.12,4.337,.062,.099);
 disc(body,ink,0,1.826,1.236,.379,.134,14);
 disc(body,honey,0,1.826,1.329,.303,.098,12);
 mesh(body,gem,teal,0,1.826,1.423,.17,.276,.075);
 const emblem=group();wheel(emblem,0,0,0,.444);
 const cog=attach(cage,batch,emblem,0,-1.251,1.318);
 attach(cage,batch,body,0,0,0);
 const party=passengers(cage,look,.758,-.855,.281,1);
 for(const s of sides){
  // Fixed structural guides. Rungs sweep past the car at the actual travel rate.
  const x=s*sz;
  box(span,ink,x,-21,0,.727,78,.49);
  box(span,iron,x,-21,.227,.527,78,.212);
  box(span,copper,x-.324*s,-21,.297,.118,78,.16);
  box(span,navy,x+.611*s,-21,-.119,.109,78,.16);
  for(let j=-17;j<=3;j++){
   const y=3.071*j;
   box(span,ink,x+.133*s,y,0,1.069,.406,.88);
   box(span,brass,x+.133*s,y,.467,1.045,.244,.062);
   for(const d of sides)disc(span,lemon,x+.136*s+d*.298,y,.512,.069,.065,6)
  }
  box(cage,ink,s*.676,31.27,0,.087,57.566,.087);
  box(cage,copper,s*.676,31.27,.048,.029,57.566,.039)
 }
 attach(stage,batch,span,0,0,0);
 // Skyreach roofs, clock towers and high trailing cloud banks.
 for(let j=0;j<71;j++){
  const x=rnd()*54-27,y=.61-rnd()*10,z=-12-rnd()*14,w=1.21+rnd()*2.78;
  orb(wind,j%2?0xe4f8ff:0xf7fcff,x,y,z,w*1.47,w*.606,w)
 }
 for(const s of sides){
  const x=s*8.276,z=-12;
  tube(wind,0x385594,x,-3.27,z,5.51,8.1,.673,9);
  tube(wind,0xf1bd75,x,.871,z,3.971,.436,1,9);
  tube(wind,white,x,1.253,z,3.915,.427,1,9);
  for(const [u,h] of [[-1.74,3.62],[.728,5.375],[2.15,3.671]]){
   const a=x+s*u;
   tube(wind,0xffd791,a,1.392+h*.5,z,1.183,h,.878,12);
   tube(wind,honey,a,1.34+h,z,1.232,.264,1,12);
   tube(wind,u<0?red:blue,a,2.352+h,z,1.184,1.956,.105,12);
   tube(wind,brass,a,3.491+h,z,.068,.867);
   mesh(wind,gem,honey,a,3.924+h,z,.159,.376,.159);
   if(h>5){
    disc(wind,ink,a,h,z+1.013,.899,.136);
    disc(wind,white,a,h,z+1.112,.77,.125);
    rod(wind,ink,a,h,z+1.197,a,h+.511,z+1.197,.057);
    rod(wind,ink,a,h,z+1.197,a-.347,h-.066,z+1.197,.057)
   }
  }
 }
 const cloudbank=attach(stage,batch,wind,0,0,0);
 // Crystals in a deep navy masonry shaft. Cross braces use real depth,
 // so it is possible to look up at the previous tier while descending.
 box(shaft,0x151530,0,-22.27,-10.4,81,25.182,2.501);
 for(let row=0;row<9;row++){
  const y=-10.538-row*2.861;
  for(let i=-6;i<=6;i++){
   const x=i*4+(row%2)*2;
   box(shaft,[0x242448,0x282852,0x352b54,0x283460][Math.floor(rnd()*4)],x,y,-9.1,3.878,2.753,1.32);
   if(rnd()<.61){
    const size=.747+rnd()*1.31;
    for(let j=-1;j<2;j++){
     const r=size*(.61+rnd()*.39);
     mesh(shaft,gem,j?blue:aqua,x+j*.547,y+.172,-8.42,.211*r,.881*r,.338*r).rotation.z=-.257*j;
     mesh(shaft,gem,j?teal:ice,x+j*.547-.045,y+.19,-8.307,.143*r,.742*r,.322*r).rotation.z=-.257*j
    }
   }
  }
 }
 for(const y of [-9.486,-21.044,-34.134]){
  for(let i=-6;i<=6;i++){
   for(const s of sides)rod(shaft,iron,4*i-2,y+s*.638,-7.39,4*i+2,y-s*.638,-7.39,.219);
   box(shaft,ink,i*4,y,-7.441,.22,1.501,.243);
   box(shaft,honey,i*4,y,-7.291,.159,.443,.091)
  }
  for(const s of sides){
   box(shaft,ink,0,y+s*.72,-7.435,81,.31,.542);
   box(shaft,copper,0,y+s*.72,-7.115,81,.119,.157)
  }
 }
 for(const s of sides){
  for(let i=0;i<2;i++){
   const x=s*(6.314+i*3.245);
   tube(shaft,i?iron:wood,x,-21.8,-5.593,.665,26.4);
   for(let row=0;row<5;row++){
    const y=-10.983-row*5.537;
    tube(shaft,ink,x,y,-5.593,.826,.759);
    tube(shaft,brass,x,y,-5.593,.844,.187)
   }
  }
 }
 const masonry=attach(stage,batch,shaft,0,0,0);
 // The first pines, forge walls and gallery lights of the outer terraces.
 for(let j=-13;j<=13;j++){
  const x=j*2.293,z=-18-rnd()*11,h=rnd()*9.434;
  tube(bottom,0x6c3f64,x,-53,z,3.37,h*2+15.095,.22,5);
  if(j%3)continue;
  const y=-49+rnd()*6.3;
  box(bottom,wood,x,y-3,-12,7.109,7.727,4.018);
  for(let k=0;k<2;k++)for(let i=-2;i<3;i++){
   box(bottom,k?honey:orange,x+i*1.129,y-1.116-2.05*k,-9.927,.747,1.276,.098);
   box(bottom,ink,x+i*1.129,y-1.115-2.05*k,-9.842,.769,.141,.037)
  }
  tube(bottom,iron,x+1.634,y+2.95,-11.788,.813,6.612,.764,9);
  for(let i=0;i<3;i++)tube(bottom,copper,x+1.634,y+5.58-i*1.247,-11.788,.763,.21,1,9);
  tube(bottom,lemon,x+1.634,y+6.13,-11.788,.746,.185,1,9);
  for(let i=0;i<6;i++)orb(bottom,0x885167,x+1.638+i*.842,y+6.92+i*.468,-11.878,.726+i*.14,.68+i*.101,.799+i*.093)
 }
 for(let i=-11;i<=11;i++){
  const x=i*1.827,y=-48+rnd()*2.026,z=-6.987-rnd()*2;
  tube(bottom,wood,x,y,z,.217,2.4);
  for(let j=0;j<3;j++)tube(bottom,[0x105665,0x16806e,0x57a553][j],x,y+1.523+j*.964,z,1.43-j*.275,2.443,.022,7)
 }
 const town=attach(stage,batch,bottom,0,0,0);
 const color=new T.Color();
 return (r,W,H,k,back)=>{
  const progress=back?1-k:k,u=ease(progress),y=-length*u,aspect=W/H;
  const phi=.365*sin(5.97*progress-.836),distance=max(H<435?11.14:8.78,8.31/aspect)*(1-.092*sin(PI*u));
  const t=3.95*k,warm=ease((u-.498)*2.56),a=cos(phi)*distance;
  cage.position.set(0,y,0);cog.rotation.z=u*10.376;party(t,k);
  cam.position.set(sin(phi)*distance,y+distance*(.19*cos(progress*5.463-.933)),a);
  cam.lookAt(0,y+.327,0);
  sky(aspect,cam.fov,warm);
  stage.fog.color.setHex(0xa8e4fb).lerp(color.setHex(0xffac63),warm);
  stage.fog.density=.023-.014*sin(u*PI);
  sun.color.setHex(0xfff7e8).lerp(color.setHex(0xffce88),warm);
  cloudbank.visible=u<.44;masonry.visible=u>.018&&u<.993;town.visible=u>.47;
  cam.aspect=aspect;cam.updateProjectionMatrix();r.render(stage,cam)
 }
};
})();
;

// foundry-tracks.js
// Foundry Run. Wayside machinery and vegetation follow the blocked cells in
// the original survey. The main line doubles as the fast travel track.
window.makeFoundryTracks=function(base,{world,batch,dynamic,landmark,look}){
 const T=window.THREE,{PI,sin,cos,abs,max,min}=Math,turn=2*PI;
 const ink=0x222039,slate=0x465174,copper=0xba5c30,rust=0xa83c26,brass=0xf89b31,lemon=0xffe667,
  pale=0xfff3bd,red=0xd62c33,mint=0x8dfff0,blue=0x1582a1,teal=0x115664,sea=0x28bca8;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
  orb=new T.IcosahedronGeometry(1),fir=new T.ConeGeometry(1,1,7),tube=new T.CylinderGeometry(1,1,1,9),
  wheel=new T.CylinderGeometry(1,1,1,14),ring=new T.TorusGeometry(.236,.037,4,12);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v);
 const dot=(g,c,...v)=>mesh(g,orb,c,...v),asset=(g,x,y,z)=>{
  const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m
 };
 const wild=[],finds=[],works=[];
 for(const {x,z,zone,kind} of world.clutter){
  const lit=zone===0||zone===4,colors=lit?[0x16464a,0x1f8359,0x84d768]:zone===5?[0x30415e,0x6e9fbb,0xd5e7f3]:[0x802638,0xd14b27,0xffab32];
  const g=group(),u=.62+.37*Math.abs(sin(x*43+z*7));
  if(kind==='pine'){
   box(g,0x733d30,0,.59,0,.28,1.14,.28);
   for(let j=0;j<3;j++)mesh(g,fir,colors[j],0,(1.55+.76*j)*u,0,.99-.185*j,1.97*u,.99-.185*j);
   landmark(g,x,z,1.66,1.66,u*4.2)
  }else if(kind==='bush'){
   for(let j=-1;j<=1;j++)dot(g,colors[j+1],j*.26,j===0?.5:.31,j*.16,.385,.467,.342);
   landmark(g,x,z,.99,.99,1.04)
  }else if(kind==='ore'){
   dot(g,slate,0,.21,0,.54,.34,.57);
   for(let j=-1;j<=1;j++){
    const h=j===0?.694:.39;
    mesh(g,gem,zone===5?[mint,blue,sea][1+j]:[brass,0xff6726,lemon][1+j],.303*j,h+.18,.106*j,.205,h,.214).rotation.z=-j*.315
   }
   landmark(g,x,z,1.07,.96,1.48)
  }else{
   box(g,0x9a4e34,0,.49,0,.823,.83,.81);
   for(let j of [-1,1]){
    box(g,brass,0,.5+j*.34,0,.866,.086,.87);
    box(g,ink,.265*j,.5,0,.064,.864,.86);
    box(g,copper,0,.503,.418*j,.092,.91,.058,).rotation.z=.62*j
   }
   if(kind==='flag'){
    disk(g,slate,0,1.71,0,.043,1.61);
    box(g,red,.357,2.27,0,.69,.39,.055);box(g,lemon,.283,2.27,.034,.174,.173,.033).rotation.z=.785;
    dot(g,brass,0,2.546,0,.096)
   }
   landmark(g,x,z,1,1,kind==='flag'?2.65:1.03)
  }
 }
 // Warm water returns from the high pipes into a tiered stone catchment.
 for(const [x,z] of [[12,41],[28,56],[105,37],[116,53]]){
  const g=group();
  for(let j=-1;j<=1;j++){
   box(g,slate,j,1.28,-.94,.97,2.56,.863);
   box(g,ink,j,2.6,-.94,1,.163,1.128);
   mesh(g,fir,0x246354,j,3.18,-.94,.62,1.72,.62)
  }
  for(let j of [-1,1])box(g,ink,j*1.54,.32,.64,.87,.62,1.51);
  box(g,0x255479,0,.28,.57,2.29,.54,1.285);
  box(g,mint,0,.561,.57,2.24,.052,1.26);
  box(g,teal,0,2.11,-.47,3.05,.515,.53);
  for(const side of [-1,0,1]){
   box(g,brass,side*1.2,2.11,-.47,.291,.59,.643)
  }
  box(g,blue,0,1.196,-.041,1.72,1.909,.21);
  box(g,sea,0,1.196,.097,1.47,1.909,.086);
  for(let i=-3;i<=3;i++)dot(g,pale,i*.275,.622,.19,.195,.112,.168);
  const owner=landmark(g,x,z-1.05,4.2,3.16,4.15),b=group();
  for(let i=-2;i<=2;i++)box(b,i%2?mint:0x67e4ff,i*.277,(i+7)%3*.22,0,.138,.67,.07);
  works.push({o:asset(b,x,1,z-.866),owner,water:true})
 }
 for(const [x,z] of [[95,32],[98,57]]){
  const g=group();
  box(g,teal,0,1,-.73,4.38,2,2.745);
  for(let i=-2;i<=2;i++){
   box(g,sea,i*.853,1.18,.664,.725,1.34,.085);
   box(g,mint,i*.853,1.73,.728,.69,.107,.062);
   for(let j=0;j<2;j++)dot(g,j?0x7dbc49:0x358655,i*.823,.385,1.28+j*.427,.499,.396,.424);
   dot(g,0xff6928,i*.823,.636,1.891,.082)
  }
  for(let side of [-1,1]){
   const roof=box(g,sea,0,2.31,-.73+side*.795,4.81,.13,1.88);roof.rotation.x=side*.434;
   for(let j=-2;j<=2;j++)box(g,teal,j*1.162,2.39,-.73+side*.795,.103,.14,1.94).rotation.x=side*.434
  }
  for(let i of [0,1])box(g,brass,0,.204,1.75-i*.548,4.57,.263,.563);
  box(g,brass,0,2.786,-.73,4.88,.163,.185);landmark(g,x,z-2,4.88,4.9,2.92)
 }
 for(const [x,z] of [[56,37],[68,45],[78,61],[118,27]]){
  const g=group();
  box(g,rust,0,1.155,0,3.82,2.31,1.93);
  box(g,ink,0,2.31,0,4.168,.244,2.19);
  disk(g,teal,1.56,1.57,.22,.687,2.98);
  for(const side of [-1,1]){
   const h=side===1?3.57:4.66;
   disk(g,slate,side*1.39,h/2,-.49,.431,h);
   disk(g,ink,side*1.39,h,-.49,.532,.193);
   for(let i=0;i<2;i++)disk(g,brass,side*1.39,h-.24-i*.46,-.49,.459,.134)
  }
  box(g,brass,0,2.83,-.49,3.39,.279,.354);
  const owner=landmark(g,x,z-1,4.61,2.92,5);
  const cog=group();
  for(let i=0;i<6;i++)box(cog,copper,0,0,0,.17,1.71,.18).rotation.z=PI*i/6;
  mesh(cog,ring,brass,0,0,.063,2.53);dot(cog,ink,0,0,.14,.235);
  works.push({o:asset(cog,x-.45,1.21,z+.08),owner})
 }
 for(const {x,y:z} of foundryTracks){
  const g=group();
  disk(g,ink,0,.168,0,.52,.225);
  for(let i=0;i<8;i++)dot(g,i%2?slate:copper,.496*sin(i*.7854),.221,.496*cos(i*.7854),.166,.194,.166);
  disk(g,teal,0,.263,0,.377,.20);
  disk(g,mint,0,.36,0,.34,.056);
  const b=group();
  for(const [r,c,h] of [[.451,mint,.081],[.391,ink,.106]])disk(b,c,0,0,0,r,h).rotation.x=PI*.5;
  dot(b,mint,0,-.098,.081,.194,.144,.078);
  for(let j=-1;j<=1;j++)dot(b,mint,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
  wild.push({icon:asset(b,x,1.18,z),bed:asset(g,x,0,z)})
 }
 for(const item of foundryRun.caches){
  const g=group(),s=group();
  for(const [color,r,h] of [[copper,.42,.115],[brass,.37,.132],[0xffd040,.334,.147]])mesh(g,wheel,color,0,0,0,r,h).rotation.x=1.571;
  for(let j=0;j<4;j++){
   box(s,j%2?brass:pale,0,0,0,.054,j%2?.327:.617,.05).rotation.z=j*.7854;
   const a=j*1.571;box(g,ink,.115*sin(a),.115*cos(a),.079,.176,.065,.014).rotation.z=-a
  }
  mesh(g,ring,pale,0,0,.081,1.28);
  box(g,ink,0,0,.082,.156,.156,.018);
  finds.push({item,token:asset(g,item.x,1,item.y),spark:asset(s,item.x,.456,item.y)})
 }
 // The trolley rolls on a separate pair of axles. Seats and guardrails
 // are low enough to leave both riders' outfits visible from either side.
 const car=group(),b=group(),axles=[];
 box(b,ink,0,.449,0,2.83,.227,1.576);box(b,red,0,.613,0,2.87,.245,1.61);
 box(b,brass,0,.753,0,2.93,.092,1.66);
 for(let i=-5;i<=5;i++)box(b,i%2?0x9b5233:0xb76d43,.25*i,.828,0,.237,.069,1.481);
 for(const side of [-1,1]){
  for(const d of [-1,1]){
   const x=1.29*d,z=.706*side;
   box(b,ink,x,1.261,z,.08,.93,.08);dot(b,brass,x,1.753,z,.083);
   const axle=group();
   for(const [r,m] of [[.299,ink],[.242,brass],[.183,slate],[.083,copper]])mesh(axle,wheel,m,0,0,0,r,.388-r*.7).rotation.x=PI*.5;
   for(let j=0;j<3;j++)box(axle,brass,0,0,side*.151,.042,.44,.036).rotation.z=j*PI/3;
   const hub=batch(axle);car.add(hub);hub.position.set(.922*d,.356,.48*side);axles.push(hub)
  }
  box(b,brass,1.29*side,1.68,0,.094,.091,1.473);
  box(b,ink,1.321*side,1.039,0,.07,.493,1.45);
  box(b,brass,1.37*side,1.238,0,.103,.109,1.514);
  dot(b,pale,1.42*side,1,0,.174);
  for(let j=-3;j<=3;j++)box(b,lemon,j*.348,.607,.811*side,.132,.184,.026).rotation.z=.49
 }
 car.add(batch(b));dynamic.add(car);car.visible=false;
 let seeker,sora,skin;
 return (t,p,cam,film)=>{
  const gate=nextGate();
  for(const {o,water,owner} of works){
   o.visible=owner.visible;
   if(water)o.position.y=1.36+.192*sin(9*t);else o.rotation.z=-t*.728
  }
  wild.forEach(({icon,bed},i)=>{
   const pos=foundryTracks[i];
   icon.visible=bed.visible=pos.x<gate&&abs(pos.x-cam.position.x)<36&&abs(pos.y-cam.position.z)<36;
   icon.position.y=1.18+.09*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  });
  for(const {item,token,spark} of finds){
   const d=distance(item,player),show=item.x<gate&&!p.roads.foundry.found.includes(item.n)&&d>0&&d<28,
    known=d<=4||foundryRun.marked(item);
   token.visible=show&&known;spark.visible=show&&!known;
   if(!show)continue;
   const m=known?token:spark;
   m.position.y=(known?.99:.544)+.092*sin(t*3+item.n);m.quaternion.copy(cam.quaternion);
   if(known)m.rotateY(.858*sin(t*1.82));else m.scale.setScalar(.749+.258*sin(t*4.26+item.n))
  }
  const ride=film?.ride;
  car.visible=!!ride;if(!ride)return;
  if(!sora){sora=window.GenPeople.makeNPC('sky_sora');car.add(sora);sora.scale.multiplyScalar(.86)}
  if(!seeker||skin!==look()){
   if(seeker)car.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);car.add(seeker);seeker.scale.multiplyScalar(.87)
  }
  car.position.set(ride.x,0,ride.z);car.rotation.y=ride.yaw;
  for(const axle of axles)axle.rotation.z=-ride.x/.299;
  for(const [actor,i] of [[seeker,1],[sora,-1]]){
   actor.position.set(.497*i*ride.dir,.855+.008*sin(21*t),-.17*i);
   actor.rotation.y=-ride.dir*(1.571+.37*i);actor.userData.animate(t,0,t*4)
  }
 }
};
;

// iron-city.js
'use strict';
// Ironveil Central, the wheel houses and the suspended districts.
window.makeIronCity=function(terrain,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,abs,PI,min,max,floor}=Math,twice=PI*2,sides=[-1,1],
  ink=0x211b37,dusk=0x403052,slate=0x4a4b71,steel=0x858daa,pearl=0xd7e2e9,
  mulberry=0x672840,red=0xcb3743,ruby=0xff5440,brown=0x6f3437,brick=0xa7543c,copper=0xdc7637,
  brass=0xffac36,gold=0xffd965,cream=0xfff4bf,white=0xffffea,peach=0xffc57f,
  ocean=0x18486b,jade=0x08606b,sea=0x16a494,mint=0x69ffe3,ice=0xd9fff9;
 let seed=7050;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const group=()=>new T.Group(),mats=new Map(),forms=new Map(),cube=new T.BoxGeometry(),
  plane=new T.PlaneGeometry(),crystal=new T.OctahedronGeometry(1),stone=new T.IcosahedronGeometry(1);
 function make(g,f,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const o=new T.Mesh(f,mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);g.add(o);return o
 }
 const box=(g,c,...a)=>make(g,cube,c,...a),jewel=(g,c,...a)=>make(g,crystal,c,...a),
  panel=(g,c,...a)=>make(g,plane,c,...a),tile=(c,x,y,z,a,b)=>{panel(base,c,x,y+.001,z,a,b,1).rotation.x=-PI/2};
 function tube(g,c,x,y,z,r,h,n=9,tip=1){
  const id=n+'-'+tip;
  if(!forms.has(id))forms.set(id,new T.CylinderGeometry(tip,1,1,n));
  return make(g,forms.get(id),c,x,y,z,r,h,r)
 }
 function dial(g,c,x,y,z,r,h=.12,n=18){const m=tube(g,c,x,y,z,r,h,n);m.rotation.x=PI/2;return m}
 function gear(g,r,c){
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   box(g,c,sin(a)*r,cos(a)*r,0,r*.23,r*.194,.2).rotation.z=-a
  }
  dial(g,c,0,0,0,r,.236,24);
  dial(g,ink,0,0,.091,r*.84,.11,24);
  for(let i=0;i<4;i++)box(g,c,0,0,.174,r*.131,1.78*r,.165).rotation.z=i*PI/4;
  dial(g,brown,0,0,.26,r*.355,.18);dial(g,gold,0,0,.36,r*.264,.13)
 }
 const base=group(),active=[],puffs=[];
 function place(g,x,y,z,owner,fn){
  const o=batch(g);o.position.set(x,y,z);dynamic.add(o);
  active.push((t,s)=>{o.visible=owner?owner.visible:true;if(o.visible)fn(o,t,s)});
  return o
 }
 function chimney(g,x,z,h,r=.46){
  tube(g,dusk,x,h*.48,z,r,h*.96,8,.79);
  for(const y of [h*.74,h*.86,h])tube(g,y===h?ink:copper,x,y,z,r*1.054,.19,8);
  tube(g,brass,x,h-.145,z,r,.105,8)
 }
 // Keep all chart tiles, including the three-tile bridges. Restore the
 // foundations under reserved buildings so paving meets every doorstep.
 const {W,H,blocked}=world,cells=Array.from({length:H},(_,z)=>Array.from({length:W},(_,x)=>!blocked.has(x+','+z)));
 function pad(l,z,r,v,n=0){
  for(let i=l;i<=r;i++)for(let j=z;j<=v;j++)if(min(i-l,r-i)+min(j-z,v-j)>=n)cells[j][i]=true
 }
 for(const a of [[51,10,60,30,2],[61,15,74,25,2],[75,12,87,22,2],[76,29,87,38,3],
  [61,30,68,36,1],[52,42,64,53,2],[69,43,83,52,2],[74,59,87,68,2],[48,55,56,68,1],
  [30,59,47,65,2],[19,50,36,58,1],[19,59,29,66,2],[4,47,13,56,2],[9,57,18,65,2],
  [19,8,27,13],[3,9,12,13],[34,9,43,13],[1,14,4,24],[42,14,45,24],[20,35,26,38],
  [17,22,19,25],[27,22,29,25]])pad(...a);
 for(let x of [5,11,18,28,35,41])for(let z of [18,24,28])cells[z][x]=true;
 for(let x of [20,26])for(let z of [17,23,29])cells[z][x]=true;
 const has=(x,z)=>cells[z]?.[x];
 // Each run of cells shares a basalt slab. Copper pipework and furnace
 // windows continue below the edge down to the smelting river.
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  if(!has(x,z))continue;
  let a=x;while(has(x+1,z))x++;
  const l=x-a+1,cx=(a+x)/2;
  box(base,dusk,cx,-.296,z,l,.56,1);
  box(base,ink,cx,-4.4,z,l,7.65,1);
  for(let i=a;i<=x;i++){
   const outside=!has(i,z-1)||!has(i,z+1)||i===a||i===x;
   const main=z<31&&i<46&&(abs(i-23)<3||abs(i-8)<2||abs(i-38)<2||z>=19&&z<=21||z>=26&&z<=27);
   const shade=outside?[0x716883,0x786b86]:main?[0xe39b66,0xeda969]:[0xa7655c,0xb37162];
   tile(shade[(i+z)%2],i,0,z,.977,.972);
   if((z+i)%4===0)tile(outside?steel:peach,i-.21,.004,z-.415,.43,.051)
  }
 }
 for(const v of [false,true])for(const d of sides){
  const R=v?W:H,L=v?H:W;
  for(let u=0;u<R;u++)for(let i=0;i<L;i++){
   const edge=n=>v?has(u,n)&&!has(u+d,n):has(n,u)&&!has(n,u+d);
   if(!edge(i))continue;
   const start=i;
   while(edge(i+1))i++;
   const len=i+1-start,m=(i+start)/2;
   function bar(k,a,b,y,h,r=.49,t=.095){
    if(v)box(base,k,u+d*r,y,a,t,h,b);else box(base,k,a,y,u+d*r,b,h,t)
   }
   bar(copper,m,len,.019,.134);
   bar(brass,m,len,.091,.041,.49,.126);
   if(len<2)continue;
   bar(brick,m,len,-.43,.17);
   bar(slate,m,len,-1.56,.23);
   if(len>=3){
    bar(ink,m,len,.449,.071);
    bar(brass,m,len,.53,.078);
    for(let n=0;n<=Math.ceil(len/2);n++)bar(dusk,start-.4+n*(len-.2)/Math.ceil(len/2),.123,.27,.55)
   }
   for(let j=start;j<=i;j+=3){
    bar(slate,j,.372,-3.8,7.2,.535,.23);
    if(i>j)bar(brass,j+.85,.685,-2.18,.43,.504,.049)
   }
  }
 }
 function rail(x,z,u,b,w=1,high=.011){
  const vert=x===u,l=max(u-x,b-z)+1;
  const bar=(k,q,r,y,a,h,d)=>tile(k,vert?x+q:x+r,y+h*.5,vert?z+r:z+q,vert?a:d,vert?d:a);
  bar(ink,0,(l-1)/2,high,w*1.64,.009,l);
  for(let i=0;i<l*2;i++)bar(i%2?brick:brown,0,i*.5-.25,high+.011,w*1.53,.011,.404);
  for(const s of sides){
   bar(steel,s*.47*w,(l-1)/2,high+.021,.181,.026,l);
   bar(pearl,s*.47*w,(l-1)/2,high+.044,.094,.015,l)
  }
 }
 for(const a of [[13,20.5,16,20.5],[30,20.5,33,20.5],[13,26.5,16,26.5],[30,26.5,33,26.5],
  [23,13,23,26],[7.5,29,7.5,46],[44,26.5,51,26.5],[51,27,56,27],[56,20,56,48],[57,20,79,20],
  [80,18,80,37],[81,39,81,42],[65,32,68,32],[65,26,65,29],[64,37,64,41],[69,34,78,34],
  [57,48,76,48],[76,49,76,65],[37,50,51,50],[8,47,8,53],[9,53,18,53],[54,53,54,55],[57,62,73,62]])rail(...a);
 for(const [x,z] of [[23,26],[56,27],[66,20],[80,20],[80,34],[56,48],[76,48],[76,62],[8,53],[28,60]]){
  const r=x===23?2.49:1.64;
  for(const [i,c] of [ink,brass,ocean,sea].entries())tube(base,c,x,.066+i*.007,z,r*(1-.114*i),.006,18);
  for(let i=0;i<12;i++)tile(cream,x+sin(i*PI/6)*r*.78,.098,z+cos(i*PI/6)*r*.78,.145,.145);
  tube(base,gold,x,.096,z,.37,.006,10);
  if(x===23){
   tube(base,copper,x,.103,z,.261,.005,8);
   for(let i=0;i<8;i++){
    const a=i*PI*.25;
    panel(base,mint,x+sin(a)*.992,.098,z+cos(a)*.992,.157,.771,1).rotation.set(-PI*.5,0,a)
   }
  }
 }
 // Iron foundries veil the horizon. A commuter train crosses the high viaduct.
 box(base,0xf24528,43,-8.68,34,212,1,198);
 // Across the river, embers drift up past the copper pours.
 const embers=group();
 for(let i=0;i<104;i++){
  const x=(i%2?14.5:31.5)+rand()*2.86-1.43,z=i%3===0?14+rand()*5:i%3===1?22+rand()*3:29+rand()*2;
  jewel(embers,i%3?gold:cream,x,-5.07+rand()*5.17,z,.045,.132,.043)
 }
 place(embers,0,0,0,null,(o,t)=>{o.position.x=.177*sin(t*.903);o.position.y=1.964+1.936*sin(t*.403)})

 for(let i=0;i<450;i++)tile(i%4?0xff8540:gold,rand()*115-11,-8.16,rand()*96-11,.7+rand()*3,.2+rand()*.4);
 for(const sign of sides)for(const side of [false,true])for(let i=-4;i<22;i++){
  const a=i*5.6,b=sign===-1?-16-rand()*13:(side?106:84)+rand()*13;
  const x=side?b:a,z=side?a:b,h=rand()*15+2,w=4+rand()*4;
  box(base,i%2?dusk:mulberry,x,h*.5-4,z,w,h+8,w);
  box(base,slate,x,h,z,w+.4,.46,w+.4);
  for(let k=0;k<3;k++)for(let j=0;j<2;j++){
   const p=side?x-sign*(w*.5+.04):x+j*2-1,q=side?z+j*2-1:z-sign*(w*.5+.04);
   panel(base,j?peach:brass,p,h-1.1-k*1.5,q,1.21,.67,1).rotation.y=side?-sign*PI/2:sign===1?PI:0
  }
  if(i%2){
   box(base,ink,x,h+2.5,z,1.57,5,1.57);
   box(base,copper,x,h+4.51,z,1.72,.58,1.72)
  }
 }
 box(base,dusk,44,4.2,-4,147,.98,2.49);
 box(base,copper,44,4.48,-2.68,147,.18,.17);
 for(let i=-2;i<16;i++){
  box(base,slate,i*7,-2.2,-4,1.24,12,1.89);
  for(const d of sides)box(base,ink,i*7+1.4*d,2.3,-4,.59,4.31,1.07).rotation.z=-d*.78
 }
 function tram(g,x,y,z,k){
  box(g,k,x,y+1.19,z,4.32,1.91,1.77);
  box(g,dusk,x,y+2.15,z,4.59,.25,1.92);
  for(const d of sides){
   box(g,brass,x,y+.844,z+d*.891,4.32,.125,.06);
   for(let j=-1;j<=1;j++)box(g,cream,x+j*1.31,y+1.493,z+.892*d,.91,.791,.054);
   dial(g,ink,x+d*1.49,y+.314,z,.38,1.87,10);dial(g,steel,x+d*1.49,y+.314,z,.219,1.93,8)
  }
 }
 const train=group();
 for(let j=-1;j<=1;j++)tram(train,j*4.79,0,0,j?red:brown);
 box(train,copper,6.29,2.63,0,.7,.9,.7);
 box(train,brass,7.18,1.21,0,.81,.49,1.26);
 place(train,0,4.79,-4,null,(o,t)=>{o.position.x=(t*3.54+26)%152-27});
 // A pair of glowing pours descends between the main platforms.
 for(const x of [14.5,31.5]){
  const g=group();
  box(g,dusk,0,-1,-1,3.41,12,1.83);
  box(g,copper,0,4.203,.149,3.48,.32,.64);
  box(g,ink,0,3.48,.114,3.1,1.2,.54);
  for(let i=-5;i<=5;i++){
   box(g,abs(i)<3?brass:ruby,i*.266,-2.501,.51,.29,11.505,.291);
   box(g,i%2?cream:gold,i*.266,2.63,.69,.235,.75+rand()*1.18,.059)
  }
  const m=landmark(g,x,11,3.54,3,5),sparks=group();
  for(let i=0;i<28;i++)jewel(sparks,i%3?gold:cream,rand()*3-1.5,rand()*9-5.78,1.048,.064,.199,.079);
  place(sparks,x,0,11,m,(o,t)=>{o.position.y=-(t*4)%1.74})
 }
 // Brass-and-glass terminus. The trolley appears in the doorway only when
 // both wheel drives have power. The small station clock moves after Flint.
 function face(g,x,y,z,r){
  for(const [i,c] of [ink,copper,gold,brown,cream].entries())dial(g,c,x,y,z+i*.058,r*[1,.958,.911,.864,.81][i],.123,28);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   box(g,i%3?brown:ink,x+r*.682*sin(a),y+r*.682*cos(a),z+.309,r*.069,r*(i%3?.113:.17),.071).rotation.z=-a
  }
  dial(g,copper,x,y,z+.401,.108*r,.097,10)
 }
 function shoplight(g,x,y,z,h=1.3,c=gold){
  box(g,ink,x,y,z,.64,h,.099);
  box(g,c,x,y,z+.047,.49,h-.17,.083);
  box(g,dusk,x,y+h*.139,z+.097,.56,.083,.055)
 }
 {
  const g=group(),sun=group(),clock=group(),car=group(),lamp=group();
  box(g,slate,0,2.75,-1.64,8.97,5.5,3.43);
  for(const [i,c] of [ink,brick,brass,jade,sea].entries())dial(g,c,0,5.4,-1.8+.052*i,3.62-i*.156,3.72,30);
  for(let i=-7;i<=7;i++){
   const a=i*PI/14,u=sin(a),v=cos(a);
   box(g,brass,u*2.19,v*2.19+5.4,.381,.116,2.3,.114).rotation.z=-a;
   jewel(sun,gold,u*3.35,v*3.35+5.4,.56,.151,.159,.129);
   jewel(lamp,mint,u*3.35,v*3.35+5.4,.649,.162,.188,.157)
  }
  for(const d of sides){
   const u=4.06*d;
   box(g,dusk,u,3.64,-1.122,1.31,7.28,2.38);
   for(let j=0;j<3;j++)shoplight(g,u,1.31+j*2.2,.108,1.84,mint);
   for(let j=0;j<4;j++)box(g,copper,u,.31+2.27*j,-1.103,1.53,.23,2.66);
   tube(g,jade,u,8.27,-1.107,1.189,2.281,7,.07);
   tube(g,gold,u,9.56,-1.107,.079,1.13,6);
   jewel(g,gold,u,10.174,-1.107,.19,.315,.19);
   tube(g,copper,d*2.94,2.71,.478,.361,5.411,10);
   for(let j=0;j<3;j++)tube(g,brass,d*2.94,.377+2.36*j,.478,.406,.199,10);
   shoplight(g,d*2.479,2.145,.485,3.683,mint)
  }
  box(g,steel,0,5.05,.654,7.17,.72,.38);
  box(g,gold,0,5.316,.722,7.511,.174,.474);
  for(const [i,c] of [ink,copper,gold,slate,ink].entries()){
   const r=2.202-i*.146,z=.45+i*.057;
   dial(g,c,0,2.197,z,r,.234,24);box(g,c,0,1.083,z,r*2,2.166,.229)
  }
  for(let i=0;i<3;i++)box(g,brick,0,.043,1.097+i*.71,5,.076,.688);
  for(const d of sides)box(g,brass,d*2.17,.085,1.811,.159,.019,2.12);
  face(g,0,5.83,.948,1.373);
  box(g,ink,-.238,6.068,1.341,.105,.81,.091).rotation.z=PI*.25;
  box(clock,ink,0,.441,0,.087,.917,.081);
  for(const d of sides)dial(car,ink,d*.739,.31,0,.288,.448,10);
  box(car,jade,0,.941,0,2.127,1.067,.749);
  box(car,copper,0,1.502,0,2.41,.193,.947);
  dial(car,ink,0,.939,.421,.417,.159);dial(car,mint,0,.939,.531,.285);
  g.add(sun);
  const m=landmark(g,23,12.248,9.86,7.13,10.56);
  place(lamp,23,0,12.248,m,(o,t,s)=>{o.visible=s.wheels.length===2});
  place(car,23,0,13.038,m,(o,t,s)=>{o.visible=s.wheels.length===2;o.position.y=.152+.012*sin(t*4)});
  place(clock,23,5.83,13.637,m,(o,t,s)=>{o.rotation.z=-.745-(s.delivered?t*.107:0)})
 }
 // Flywheels. The east coupling is wrapped in vines until cleared.
 for(const d of sides){
  const x=23+15*d,g=group(),rotor=group(),lock=group(),lit=group(),z=12.01;
  box(g,slate,0,2.773,-1.124,7.43,5.561,3.268);
  box(g,copper,0,.261,.333,7.863,.46,1.439);
  for(const p of sides){
   const u=3.447*p;
   tube(g,copper,u,3.144,.571,.347,6.282,9);
   for(let j=0;j<4;j++)tube(g,brass,u,.703+j*1.773,.571,.401,.271,9);
   jewel(g,mint,u,6.578,.571,.329,.526,.329);
   shoplight(g,p*2.743,1.241,.55,1.274,mint)
  }
  for(let i=0;i<2;i++)chimney(g,d*(2.959+i*1.547),-1.746,9.387-i*2.021);
  // Guide the player to the two drives with a high-contrast striped toe plate.
  box(g,brown,0,.261,1.123,6.26,.379,.16);
  for(let i=-6;i<=6;i++)box(g,gold,i*.47,.264,1.228,.209,.337,.076).rotation.z=.535;
  for(const [i,c] of [ink,brick,brass,ink].entries())dial(g,c,0,3.73,.404+.128*i,3.41-.126*i,.349,30);
  gear(rotor,2.531,copper);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   jewel(g,steel,3.184*sin(a),3.73+3.184*cos(a),.868,.107,.107,.105);
   if(!(i%2))dial(rotor,gold,1.824*sin(a),1.824*cos(a),.244,.113,.094,8)
  }
  dial(lit,mint,0,0,.537,.531,.112);
  jewel(lit,white,0,0,.609,.225,.334,.151);
  if(d===1){
   for(let i=0;i<23;i++){
    const y=i*.193,x=sin(i*.38)*.659-.617+i*.054;
    box(lock,jade,x,y-2.079,0,.157,.419,.15).rotation.z=-cos(i*.38)*.901;
    if(i%2===0)jewel(lock,i%4?0x73c144:0x3f903a,x+(i%4?.238:-.238),y-1.951,.059,.509,.196,.183).rotation.z=i%4?.614:-.614
   }
  }else{
   for(const k of sides)box(lock,steel,0,0,0,.364,5.736,.233).rotation.z=k*.786;
   dial(lock,brown,0,0,.133,.65,.191,8);dial(lock,red,0,0,.259,.457,.097,8);
   box(lock,cream,0,0,.325,.59,.144,.069)
  }
  const m=landmark(g,x,z,9.978,5.98,9.61);
  puffs.push([m,x+d*2.959,9.53,z-1.746]);
  const on=s=>s.wheels.includes(d===1?'eastWheel':'westWheel');
  place(rotor,x,3.73,z+1.031,m,(o,t,s)=>{o.rotation.z=on(s)?d*t*.73:0});
  place(lock,x,3.73,z+1.536,m,(o,t,s)=>{o.visible=!on(s)});
  place(lit,x,3.73,z+1.036,m,(o,t,s)=>{o.visible=on(s)})
 }
 // Winged ticket clock in the east quarter. Seven o'clock reveals a ticket.
 {
  const g=group(),hand=group(),ticket=group();
  box(g,ocean,0,2.032,-.735,6.687,4.067,1.679);
  box(g,ink,0,.283,-.377,6.974,.541,1.661);
  for(const d of sides){
   box(g,copper,d*2.903,2.412,-.209,.42,4.793,.896);
   jewel(g,mint,d*2.903,4.862,-.168,.324,.605,.324);
   shoplight(g,d*2.176,1.733,.174,1.81,mint);
   for(let j=0;j<4;j++){
    box(g,j%2?gold:copper,d*(1.657+.389*j),4.826+.411*j,.354,.331,1.851,.218).rotation.z=-d*.622;
    box(g,gold,d*(.37+.202*j),6.689+.141*j,.344,.14,.526,.144).rotation.z=-d*.77
   }
  }
  box(g,brass,0,.971,.233,2.351,.792,.464);
  box(g,ink,0,.981,.492,1.996,.218,.189);
  box(ticket,cream,0,0,0,1.58,.68,.095);
  box(ticket,red,-.482,0,.063,.192,.678,.021);
  for(let i=0;i<2;i++)box(ticket,brown,.217,.12-i*.17,.087,.608,.068,.041);
  const frame=group();gear(frame,2.08,brass);frame.position.y=4.18;g.add(frame);
  face(g,0,4.18,.461,2.002);
  box(g,ink,0,4.791,.874,.127,1.282,.087);
  box(hand,brown,0,.428,0,.172,.971,.094);
  const owner=landmark(g,66,15.54,7.46,3.22,7.3);
  place(hand,66,4.18,16.51,owner,(o,t,s)=>{o.rotation.z=s.rescue.step>0?-7*PI/6:-2*PI/6});
  place(ticket,66,.731,16.185,owner,(o,t,s)=>{o.visible=s.rescue.step>0})
 }
 // Bronze south lift.
 {
  const g=group();
  box(g,slate,0,1.575,.227,6.432,3.15,1.938);
  for(let i=-3;i<=3;i++){
   box(g,ink,i*.853,1.739,-.804,.747,1.893,.075);
   box(g,i%2?brass:gold,i*.853,1.739,-.861,.582,1.713,.075);
   box(g,dusk,i*.853,1.955,-.899,.661,.086,.052)
  }
  for(let d of sides){
   tube(g,copper,3.05*d,2.301,0,.373,4.602);
   tube(g,dusk,3.05*d,4.19,0,.159,7.121);
   for(let j=0;j<2;j++)tube(g,brass,3.05*d,.691+j*3,0,.446,.477);
   box(g,cream,d*1.475,3.068,-1.118,2.949,.178,.155);
   for(let i=0;i<4;i++)box(g,brass,d*(.753+.458*i),2.367-.159*i,-.917,.781,.187,.241).rotation.z=-.45*d
  }
  box(g,brick,0,3.537,.052,6.848,.509,2.4);
  dial(g,brown,0,1.79,-.974,1.161,.28);dial(g,brass,0,1.79,-1.188,.924,.178);
  jewel(g,mint,0,1.79,-1.309,.583,.764,.308);
  landmark(g,23,36.016,6.97,2.91,8.09)
 }
 // Lantern Walk. The tea house and merchant stalls use the
 // original chart's reservations, leaving the main lines clear.
 function canopy(g,w,y,h,c,d=1){
  for(const side of sides){
   const roof=box(g,c,0,y+h*.45,d*.5*side,w,.225,Math.hypot(d,h)+.18);
   roof.rotation.x=side*Math.atan2(h,d);
   for(let i=-2;i<=2;i++){
    const rib=box(g,c===red?ruby:sea,i*w*.219,y+h*.45+.091,d*.5*side,.072,.142,Math.hypot(d,h)+.18);
    rib.rotation.x=roof.rotation.x
   }
   box(g,brown,0,y-.091,d*side,w+.088,.236,.176);
   box(g,brass,0,y+.009,d*side,w+.149,.083,.22)
  }
  box(g,copper,0,y+h,0,w+.132,.157,.19)
 }
 function stall(g,w,c,y=2.63){
  for(let j=-3;j<=3;j++){
   const k=j%2?cream:c;
   box(g,k,j*w/7,y,.73,w/7,.153,1.21).rotation.x=.393;
   box(g,k,j*w/7,y-.338,1.27,w/7,.267,.148)
  }
 }
 {
  const g=group();
  box(g,brown,0,1.526,-.03,6.795,3.011,3.074);
  for(const d of sides){
   for(let i=0;i<3;i++)shoplight(g,d*(1.31+i*.661),1.48,1.582,1.812);
   box(g,brick,d*2,2.771,1.615,2.312,.195,.144);
   tube(g,red,d*3.021,2.376,1.739,.206,.544,10);
   tube(g,cream,d*3.021,2.376,1.739,.212,.267,10)
  }
  box(g,ink,0,1.152,1.579,1.467,2.299,.17);
  for(let j=-3;j<=3;j++)box(g,j%2?red:ruby,j*.2,1.891,1.765,.188,.788,.121);
  canopy(g,7.118,3.041,1.33,jade,1.786);
  box(g,brass,0,3.774,1.928,2.747,1.859,.29);
  box(g,red,0,3.774,2.082,2.572,1.673,.155);
  dial(g,cream,.574,3.778,2.175,.352);dial(g,red,.574,3.778,2.248,.186);
  tube(g,cream,-.078,3.767,2.339,.449,.649,14,1.35);tube(g,jade,-.078,4.099,2.339,.523,.037,14);
  tube(g,white,-.078,3.393,2.339,.761,.079,14);
  const m=landmark(g,29,51.605,7.351,5.71,4.89);
  puffs.push([m,28.916,4.139,53.899])
 }
 for(const d of sides){
  const g=group(),c=d===1?jade:red;
  // Access points are occupied by the merchant, so the canopy is suspended
  // over them. The walkway through the middle is open.
  box(g,brown,0,2.652,-.276,2.364,.155,1.562);
  stall(g,2.31,c,2.627);
  box(g,c,0,2.971,.197,1.249,.957,.352);
  if(d<0){
   box(g,white,0,2.971,.389,.788,.245,.123);
   box(g,white,0,2.971,.389,.245,.77,.12)
  }else{
   box(g,cream,0,2.913,.404,.682,.393,.144);
   box(g,brass,0,3.162,.405,.755,.094,.144);
   box(g,brown,0,2.913,.497,.101,.261,.084)
  }
  box(g,ink,d*1.424,.866,-.319,.17,1.72,.171);
  box(g,copper,d*1.424,2.613,-.319,.17,1.989,.171);
  box(g,slate,d*1.152,2.688,-.319,.725,.136,.173);
  landmark(g,23+2*d,30.788,3.078,2.75,3.78)
 }
 {
  const g=group(),arrival=group(),signal=group();
  box(g,ink,0,.183,0,2.976,.292,3.896);
  for(const d of sides){
   box(g,steel,d*.71,.385,0,.211,.18,3.91);
   tube(g,ink,d*1.388,1.13,.011,.156,2.316);
   dial(g,red,d*1.388,2.24,.149,.28);
   dial(signal,mint,d*1.388,2.24,.241,.28)
  }
  const m=landmark(g,27.919,23.521,3.244,4.058,3.366);
  box(arrival,jade,0,1.501,0,2.229,1.912,3.166);
  box(arrival,brass,0,1.121,0,2.318,.14,3.328);
  box(arrival,ink,0,2.452,0,2.393,.335,3.663);
  box(arrival,cream,0,1.881,1.598,1.757,.629,.132);
  dial(arrival,gold,0,.943,1.675,.306);
  place(arrival,27.919,0,23.521,m,(o,t,s)=>{o.visible=s.home});
  place(signal,27.919,0,23.521,m,(o,t,s)=>{o.visible=s.home})
 }
 for(const [x,z] of [[54,14],[59,18],[78,16],[85,33],[56,45],[72,45],[80,46],[11,62],[79,63],[85,65],[2.121,18],[2.121,23],[43.879,18],[43.879,23]]){
  const g=group(),k=(x+z)%2?jade:red;
  box(g,slate,0,1.281,0,2.857,2.554,2.04);
  for(let j=-1;j<=1;j++)shoplight(g,j*.906,1.402,1.051,1.61,k===jade?mint:gold);
  for(const d of sides){
   box(g,brown,d*1.44,1.401,0,.069,1.641,1.493);
   box(g,k===jade?gold:mint,d*1.498,1.401,0,.045,1.405,1.223);
   box(g,dusk,d*1.54,1.401,0,.05,1.432,.113);
   box(g,dusk,d*1.54,1.516,0,.05,.115,1.259)
  }
  box(g,copper,0,.35,1.128,2.978,.196,.236);
  canopy(g,3.167,2.502,.901,k,1.212);
  chimney(g,.847,-.637,4.005,.295);
  const m=landmark(g,x,z-1,3.618,3.001,4.18);
  if(x>47)puffs.push([m,x+.847,4.094,z-1.637])
 }
 for(const [x,z] of [[13,59],[17,64],[32,62],[39,61],[45,64],[62,51],[71,50],[84,37],[18,25]]){
  const g=group();
  box(g,brown,0,1.111,-.483,2.856,2.24,.457);
  box(g,copper,0,.467,.239,2.946,.928,.991);
  stall(g,2.91,x%2?red:jade,2.172);
  for(let i=-2;i<=2;i++)jewel(g,rand()>.5?mint:ruby,i*.548,1.127,.282,.264,.36,.239);
  landmark(g,x,z-.781,3.039,2.36,2.671)
 }
 for(const [x,z] of [[52,60],[60,23]]){
  const g=group();tram(g,0,.129,0,x===60?jade:red);landmark(g,x,z-1,4.961,2.44,2.663)
 }
 for(const [x,z] of [[83,61],[52,66],[11,50]]){
  const g=group();
  chimney(g,0,0,4.084,.71);
  box(g,brick,0,1.057,0,2.78,2.088,2.01);
  dial(g,ink,0,1.032,1.021,.879);
  for(let i=-3;i<=3;i++)jewel(g,i%2?brass:ruby,i*.182,.977,1.178,.221,rand()*.4+.412,.098);
  const m=landmark(g,x,z-1,3.077,2.92,4.312);
  puffs.push([m,x,4.23,z-1])
 }
 for(const [x,z] of [[83,16],[64,31]]){
  const g=group();
  for(let d of sides)box(g,dusk,d*1.203,1.608,0,.331,3.21,1.023);
  canopy(g,3.148,3.247,1.157,red,.915);
  tube(g,copper,0,1.83,0,.862,1.523,11,.71);
  tube(g,brass,0,1.117,0,1.031,.339,11);jewel(g,gold,0,.801,0,.337,.355,.331);
  landmark(g,x,z-.5,3.453,2.196,4.622)
 }
 for(const [x,z] of [[52,22],[58,29],[70,24],[77,17],[85,21],[67,35],[77,36],[63,45],[70,45],[82,51],[76,67],[56,56],[44,60],[21,53],[35,53],[5,55],[17,58]]){
  const g=group();
  for(let j=-2;j<=2;j++)jewel(g,j%2?sea:mint,j*.442,.423,-.178,.416,.878+rand()*.941,.419).rotation.z=-j*.312;
  landmark(g,x,z-.501,3.166,1.976,2.461)
 }
 for(const [x,z] of [[21,56],[23,56],[34,56],[54,19],[67,22],[72,17],[80,32],[58,52],[60,52],[70,51],[74,44],[80,67],[20,60],[21,61],[27,65],[34,65],[40,65],[5,50],[9,56],[16,62]]){
  box(base,brick,x,.232,z,.826,.47,.826);
  make(base,stone,jade,x,.622,z,.572,.422,.553);
  jewel(base,ruby,x+.21,.939,z,.184,.237,.18)
 }
 function lamp(x,z){
  const g=group();
  box(g,ink,0,1.096,0,.163,2.168,.163);
  box(g,brass,0,1.952,0,.428,.51,.431);
  box(g,(x+z)%3?cream:mint,0,1.99,0,.432,.342,.437);
  tube(g,dusk,0,2.353,0,.465,.37,5,.198);
  jewel(g,gold,0,2.582,0,.119,.211,.117);
  landmark(g,x,z,1.059,1.059,2.817)
 }
 for(const x of [5,11,18,28,35,41])for(const z of [18,24,28])if(z!==24||x!==18&&x!==28)lamp(x,z);
 for(const x of [20,26])for(const z of [17,23,29])lamp(x,z);
 for(const [x,z] of [[52,25],[52,29],[58,25],[54,30],[61,18],[67,24],[71,22],[78,22],[86,18],[78,31],[79,38],[62,35],[54,43],[58,43],[53,51],[58,50],[62,47],[70,50],[74,52],[81,48],[78,60],[85,67],[55,65],[49,60],[42,65],[37,63],[28,57],[31,57],[24,53],[20,55],[23,66],[13,63],[13,55],[6,48],[6,55]])lamp(x,z);
 for(const [l,z,r] of [[76,14,86],[69,46,78],[75,61,84],[51,12,59],[17,59,23],[35,62,45]]){
  const g=group(),length=r-l;
  for(const d of sides)box(g,slate,d*length*.5,1.824,0,.162,3.656,.173);
  for(let i=0;i<length;i++){
   const x=i+.5-length*.5,y=2.77+(x/length)**2*3.107;
   box(g,ink,x,y,0,1.106,.062,.068).rotation.z=6.214*x/length/length;
   tube(g,[red,brass,mint][i%3],x,y-.307,0,.314,.514,4,.124).rotation.z=PI
  }
  landmark(g,(r+l)/2,z,length+.48,.615,3.806)
 }
 for(const [m,x,y,z] of puffs){
  const g=group(),tea=x===28.916;
  for(let i=0;i<5;i++){
   const r=(.282+.099*i)*(tea?.412:1);
   make(g,stone,tea?cream:i%2?steel:0x96778b,.119*i,.473*i,0,r,r,r)
  }
  place(g,x,y,z,m,(o,t)=>{
   const f=(t*.857+x)%1;
   o.position.y=y+.203+.479*f;o.position.x=x+.197*sin(.963*t+x);
   o.rotation.z=-.117+.097*cos(.871*t+z)
  })
 }
 // Group static masonry by district. The renderer can then reject whole
 // stretches of the city outside the view. Leave walkable paving in base.
 const blocks=new Map(),parts=base.children.slice(),districts=[];
 base.clear();
 for(const o of parts){
  if((o.geometry===plane&&o.position.y>=0&&o.position.y<.11)||o.scale.x>28||o.scale.z>28){terrain.add(o);continue}
  const key=floor(o.position.x/21)+32*floor(o.position.z/21);
  if(!blocks.has(key))blocks.set(key,group());
  blocks.get(key).add(o)
 }
 for(const block of blocks.values()){
  block.children.sort((a,b)=>a.position.y-b.position.y);
  const city=batch(block);city.name='Ironveil district';dynamic.add(city);districts.push(city)
 }
 const frustum=new T.Frustum(),proj=new T.Matrix4();
 return (t,progress,cam)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const o of districts)o.visible=frustum.intersectsSphere(o.geometry.boundingSphere)
  }
  for(const update of active)update(t,progress.iron)
 }
};
;

// iron-tunnels.js
// Rail tunnels. Walkable pads, low lines and the moving bridge share the
// original tile centres. The two battery signals frame the Midnight line.
window.makeIronTunnels=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{PI,min,max,sin,cos,abs,floor}=Math,S=[-1,1];
 const dark=0x161830,ink=0x232342,grape=0x462a65,blue=0x335298,steel=0x59699b,tin=0x97ade0,
  sea=0x216783,jade=0x1b9388,aqua=0x40daca,ice=0x98ffff,pearl=0xf8fff8,iris=0xb17bea,
  red=0xbd2844,rose=0xff5668,oak=0x92354a,rust=0xc45c36,copper=0xe18644,gold=0xffb224,cream=0xffed94;
 const boxGeo=new T.BoxGeometry(),rockGeo=new T.IcosahedronGeometry(1),gemGeo=new T.OctahedronGeometry(1),
  postGeo=new T.CylinderGeometry(1,1,1,10),spireGeo=new T.ConeGeometry(1,1,6),mats=new Map(),
  group=()=>new T.Group(),updates=[],up=new T.Vector3(0,1,0);
 let seed=44501;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function mesh(g,geo,c,x,y,z,w,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...a)=>mesh(g,boxGeo,c,...a),rock=(g,c,...a)=>mesh(g,rockGeo,c,...a),
  gem=(g,c,...a)=>mesh(g,gemGeo,c,...a),post=(g,c,x,y,z,r,h)=>mesh(g,postGeo,c,x,y,z,r,h,r),
  disc=(g,c,x,y,z,r,d)=>{const o=post(g,c,x,y,z,r,d);o.rotation.x=PI/2;return o},
  fix=(g,x,y,z)=>{const m=batch(g);m.position.set(x,y,z);dynamic.add(m);return m};
 function bar(g,c,x,y,z,a,b,d,w){
  const v=new T.Vector3(a-x,b-y,d-z),m=box(g,c,(x+a)*.5,(y+b)*.5,(z+d)*.5,w,v.length(),w);
  m.quaternion.setFromUnitVectors(up,v.normalize());return m
 }
 function gear(g,x,y,z,r,c=gold){
  disc(g,ink,x,y,z,r,.21);
  for(let i=0;i<6;i++)box(g,c,x,y,z+.021,.26*r,r*2.26,.13).rotation.z=i*PI/6;
  disc(g,c,x,y,z+.09,.914*r,.115);disc(g,oak,x,y,z+.156,.729*r,.086);
  for(let i=0;i<3;i++)box(g,c,x,y,z+.204,.16*r,r*1.52,.065).rotation.z=i*PI/3;
  disc(g,ink,x,y,z+.253,.42*r,.12);gem(g,cream,x,y,z+.327,.24*r,.31*r,.159)
 }
 function crystal(g,x,y,z,h,c){
  for(let i=-1;i<=1;i++){
   const a=h*(1-abs(i)*(.33+rand()*.22));
   gem(g,i?(c===aqua?ice:0xd7a4ff):c,x+i*h*.188,y+a*.41,z+.112*i,h*.149,a*.63,h*.14).rotation.z=-i*.34
  }
 }
 function lamp(g,x,y,z,h=2.2,c=cream){
  box(g,ink,x,y+h*.47,z,.127,h*.94,.127);
  box(g,copper,x,y+.21,z,.31,.42,.31);
  box(g,c,x,y+h,z,.346,.575,.346);
  for(const d of S)box(g,d>0?gold:rust,x,y+h+d*.291,z,.487,.113,.487);
  mesh(g,spireGeo,ink,x,y+h+.503,z,.289,.342,.289)
 }
 function roof(g,x,y,z,w,d,c){
  box(g,ink,x,y-.078,z,w+.126,.206,d+.087);
  for(let j=0;j<3;j++)box(g,j===2?aqua:c,x,y+.104+j*.19,z,w-j*.359,.21,d-j*.41);
  box(g,gold,x,y,z+d/2,.95*w,.093,.127)
 }
 // Suspended steel and timber plates. Short corner cuts mirror the chart.
 const pads=[[3,15,11,25,0],[27,15,35,25,0],[15,16,23,27,0],[17,28,21,29,0],[15,6,23,7,0],
  [42,9,50,24,2],[51,13,62,20,1],[65,9,74,24,2],[59,29,69,38,2],
  [42,33,52,44,2],[62,46,74,56,2],[41,50,52,60,2],[22,40,35,52,2],
  [11,46,21,58,2],[4,49,10,57,1],[24,55,33,60,1]];
 const links=[[12,21,14,21],[24,21,26,21],[36,21,41,21],[6,26,6,48],[63,17,64,17],[68,25,68,28],
  [47,25,47,32],[53,35,58,35],[65,39,65,45],[53,53,61,53],[47,45,47,49],[36,42,41,42],
  [28,53,28,54],[34,57,40,57],[19,38,19,45],[7,39,18,39]];
 function track(g,x,z,u,v,lit=false){
  const h=x!==u,len=abs(x-u)+abs(z-v)+1;
  if(h&&u<x||!h&&v<z)throw Error('Track direction');
  const place=(c,f,k,y,w,a,d)=>box(g,c,x+(h?f:k),y,z+(h?k:f),h?w:d,a,h?d:w);
  for(let i=0;i<len;i++)place(i%3?oak:rust,i,0,.014,.287,.05,2.12);
  for(const side of S){
   place(dark,(len-1)*.5,.659*side,.045,len,.056,.232);
   place(lit?ice:tin,(len-1)*.5,.659*side,.075,len,.033,.115)
  }
 }
 function trestle(g,x,z,u,v,lit=false){
  const h=x!==u,len=abs(x-u)+abs(z-v)+1;
  const place=(c,f,k,y,w,a,d)=>box(g,c,x+(h?f:k),y,z+(h?k:f),h?w:d,a,h?d:w);
  place(ink,(len-1)/2,0,-.24,len,.468,3);
  for(let i=0;i<len;i++){
   place(i%2?copper:rust,i,0,-.103,.955,.192,2.8);
   for(const d of S){
    if(x===6&&d>0&&z+i>=37&&z+i<=41)continue;
    if(x===19&&d<0&&z+i<=41)continue;
    place(i%3===1?dark:lit?aqua:gold,i,1.42*d,-.064,.965,.199,.153);
    if(i%3===0){
     place(steel,i,1.43*d,-1.21,.206,3.21,.154);
     place(lit?ice:cream,i,1.43*d,.452,.26,.161,.222)
    }
   }
  }
  for(const d of S){
   place(lit?jade:oak,(len-1)*.5,d*1.427,-.89,len,.27,.18);
   if(x===6&&d>0){
    place(gold,5,1.427,.267,11,.085,.084);
    place(gold,19,1.427,.267,7,.085,.084)
   }else if(x===19&&d<0&&!lit)place(gold,5.5,-1.427,.267,4,.085,.084);
   else place(lit?aqua:gold,(len-1)*.5,d*1.427,.267,len,.085,.084)
  }
  track(g,x,z,u,v,lit)
 }
 for(const [a,b,u,v,cut] of pads){
  const cx=(a+u)/2,cz=(b+v)/2,w=u-a+1;
  for(let j=b;j<=v;j++){
   const margin=max(0,cut-min(j-b,v-j)),width=w-2*margin;
   box(base,ink,cx,-.801,j,width,1.575,1);
   box(base,j%2?steel:0x52638d,cx,-.061,j,width-.087,.122,.974);
   const border=j===b||j===v;
   if(border)box(base,aqua,cx,.003,j+(j===b?-.427:.427),width-.159,.018,.109);
   for(const d of S){
    const k=cx+d*(width-.258)/2;
    box(base,j%3?jade:aqua,k,-.172,j,.215,.373,.973);
    box(base,sea,k,-.889,j,.354,.183,.995)
   }
   for(let i=a+margin+1;i<u-margin;i+=3)box(base,0x44527e,i,.003,j,.037,.011,.971)
  }
  for(const d of S){
   const z=d===1?v:b;
   box(base,blue,cx,-1.01,z+d*.496,w-2*cut,.21,.112);
   for(let k=a+cut;k<=u-cut;k+=3){
    box(base,steel,k,-3.14,z,.447,5.51,.316);
    box(base,rust,k,-.63,z+d*.503,.644,.603,.154);
    gem(base,gold,k,-.61,z+d*.591,.129,.14,.087)
   }
  }
 }
 for(const a of links)trestle(base,...a);
 for(const a of [[7,21,11,21],[15,21,23,21],[27,21,35,21],[19,17,19,29],[7,15,7,20],[31,15,31,20],
  [42,21,46,21],[47,17,62,17],[65,17,68,17],[47,17,47,24],[68,17,68,24],
  [68,29,68,35],[61,35,67,35],[65,36,65,38],[47,33,47,44],[48,35,52,35],
  [42,42,46,42],[30,42,35,42],[65,46,65,53],[62,53,64,53],[47,50,47,57],
  [48,53,52,53],[41,57,46,57],[25,57,33,57],[28,55,28,57],[28,50,28,52],
  [19,46,19,53],[11,53,18,53],[6,49,6,53],[6,21,6,25]])track(base,...a);
 for(const [x,z] of [[7,21],[19,21],[31,21],[47,21],[57,17],[68,17],[68,35],[47,35],[47,42],[65,53],[47,53],[28,57],[19,53],[6,39],[19,39]]){
  post(base,ink,x,.039,z,1.38,.119);
  post(base,gold,x,.097,z,1.215,.027);
  post(base,blue,x,.121,z,1.023,.034);
  for(const d of S)box(base,ice,x+d*.649,.146,z,.132,.011,1.479)
 }
 // Blade-like basalt, columns of quartz and shallow light below Echo Falls.
 box(base,0x1e5593,39,-5.956,31,130,.239,126);
 const wake=group(),spray=group();
 for(let i=0;i<320;i++){
  const x=rand()*96-7,z=rand()*83-9;
  box(wake,i%3?sea:0x45b9ce,x,-5.77,z,rand()*2.92+.52,.051,.087+rand()*.195)
 }
 const shine=fix(wake,0,0,0);
 updates.push(t=>{shine.position.x=sin(.55*t)*.62;shine.position.z=.46*cos(.48*t)});
 function wall(g,x,z,s){
  const h=10+rand()*14,r=s*(.67+rand()*.31),c=[0x3b386e,0x282958,0x45447b,0x253763][floor(rand()*4)];
  mesh(g,postGeo,c,x,h*.5-6,z,r,h,r);
  rock(g,c,x,h-6,z,r*1.13,r,r*1.13);
  mesh(g,spireGeo,0x393767,x,18,z,r,h*.73,r).rotation.x=PI;
  if(h>13){
   box(g,sea,x,2,z,r*1.97,1.57,r*.988);
   crystal(g,x,2.46,z+r*.51,1.57+2.19*rand(),rand()<.5?iris:aqua)
  }
 }
 for(let j=-16;j<98;j+=4.3){
  wall(base,j,-14.8,6.16);wall(base,j,82,6.3);wall(base,-17.3,j,6);wall(base,95,j,7)
 }
 for(const [x,z,s] of [[6,6,3.49],[31,6,3.51],[68,-2.5,3.67],[34,33,3.26],[56,27,2.36],[32,67,3.71],[50,68,3.72],[82,50,3.41],[2,65,3.84],[-5,28,3.11],[24,34,2.46],[41,70,2.89],[13,66,3.01]]){
  const g=group();
  for(let j=-1;j<=1;j++)wall(g,j*s*.87,0,s);
  landmark(g,x,z,4.1*s,2.37*s,26)
 }
 for(const [x,z] of [[.61,12],[13,13],[25,12],[38,13],[12,28],[26,29],[39,30],[40,6],[51,6],[65,6],[53,26],[76,26],[61,25],[71,40],[54,41],[38,48],[55,61],[20,63],[3,44],[1,33],[12,35]]){
  const h=2.6+rand()*2.4,g=group();
  rock(g,grape,0,-3.55,0,2.2,4.05,2.2);
  rock(g,steel,0,-.56,0,1.46,1.21,1.45);
  crystal(g,0,.44,0,h,rand()<.47?iris:aqua);
  landmark(g,x,z,4.8,4.8,h+1)
 }
 for(const [x,z] of [[13,-7],[25,-7],[71,-5],[55,-6],[53,-8]]){
  for(let j=-2;j<=2;j++){
   box(base,j%2?0x338adc:0x50cade,x+j*.76,2.5,z,.779,16.98,.702);
   rock(base,ice,x+j*.943,-5.591,z+.26,1.41,.771,1.198);
   for(let i=0;i<5;i++)box(spray,i%2?ice:aqua,x+j*.76+rand()*.49-.243,-8+i*4+rand()*2,z+.401,.15,1.71,.072)
  }
  rock(base,blue,x,11.1,z-.31,3.81,1.29,1.75);
  crystal(base,x,11.8,z,3.13,ice)
 }
 const cascade=fix(spray,0,0,0);
 updates.push(t=>cascade.position.y=-((t*3.8)%4));
 // Articulated Midnight bridge, gate and the three switching stations.
 const span=group();trestle(span,19,8,19,15,true);
 for(const side of S){
  const x=19+side*1.55;
  for(let i=0;i<4;i++)bar(span,copper,x,i%2?-.47:-2.03,7.5+i*2,x,i%2?-2.03:-.47,9.5+i*2,.157)
 }
 const bridge=fix(span,0,0,0),gate=group(),shutter=group();
 box(gate,dark,0,1,0,8.631,8.5,1.878);
 for(let i=0;i<11;i++){
  const a=PI*i/10;
  box(gate,i%2?rust:copper,3.382*cos(a),2+sin(a)*3.382,1.27,.814,1.041,1).rotation.z=a;
 }
 for(const d of S){
  box(gate,oak,3.382*d,.985,1.28,.807,2,.946);
  lamp(gate,3.293*d,.711,1.872,2.28,cream)
 }
 // The open portal reveals the orange-lit interior behind the iris.
 for(let k=0;k<3;k++){
  const a=2.535-k*.541;
  for(let j=0;j<=10;j++){
   const u=j*PI/10;
   box(gate,[oak,rust,copper][k],a*cos(u),1.48+a*sin(u),1.257-.073*k,.32,a*.294,.123).rotation.z=u
  }
  for(const d of S)box(gate,[oak,rust,copper][k],a*d,.743,1.257-.073*k,.319,1.51,.124)
 }
 box(gate,gold,0,.754,1.01,2.36,1.51,.127);
 disc(gate,gold,0,1.481,1.018,1.181,.129);
 for(const d of S)box(gate,ink,d*.444,1.387,1.098,.136,2.443,.074);
 for(let i=-3;i<=3;i++)box(shutter,red,i*.628,1.951,0,.599,3.938,.217);
 box(shutter,rust,0,.519,.11,4.668,.327,.23);gear(shutter,0,2,.173,1.14);
 track(base,19,5,19,7);
 const gateway=landmark(gate,19,3.12,9,4.25,6.1),door=fix(shutter,19,0,4.56);
 const houses=[];
 for(const [x,z,n,c] of [[7,14.41,0,aqua],[31,14.41,1,iris],[19,17,2,gold]]){
  const g=group(),mid=n===2;
  if(!mid){
   box(g,blue,0,1.667,-1.21,7.525,3.334,3.58);
   for(let i=-2;i<=2;i++){
    box(g,ink,i*1.249,1.63,.647,1.042,2.31,.164);
    for(let j=0;j<3;j++)box(g,j===0?copper:cream,i*1.249,1.104+j*.52,.761,.676,.408,.119)
   }
   roof(g,0,3.62,-1.14,8.13,4.243,n===0?jade:grape);
   for(const d of S){
    for(let j=0;j<3;j++){
     box(g,j%2?copper:steel,d*3.37,3.87+j*.452,-1.529,.781,.454,.742);
     box(g,dark,d*3.37,4.983,-1.529,.682,.045,.649)
    }
    const b=d*2.63;
    box(g,ink,b,1.697,.95,.246,3.15,.444);
    lamp(g,b,1.126,1.182,1.221,c);
    box(g,rust,b,.277,.974,.612,.534,.569)
   }
   box(g,ink,0,.616,.747,2.738,1.226,.535);
   for(const i of [-1,0,1])box(g,i===0?c:gold,i*.61,.96,1.033,.384,.215,.113)
  }
  for(const d of S){
   const a=d*3.35;
   box(g,mid?copper:rust,a,1.89,0,.437,3.78,.698);
   box(g,tin,a,.288,0,.686,.576,.869);
   if(mid)lamp(g,a,1.36,.59,1.518,c)
  }
  box(g,ink,0,3.986,0,7.85,.673,.711);
  for(const d of S)box(g,gold,0,3.97+d*.298,.38,7.809,.085,.072);
  gear(g,0,4.048,.689,.944,c);
  const owner=landmark(g,x,z,8.122,mid?1.386:5.91,5.2),states=[];
  for(const cleared of [false,true]){
   const a=group();
   for(const d of S){
    box(a,cleared?ice:rose,d*2.045,3.986,.465,1.641,.217,.163);
    gem(a,cleared?aqua:red,d*3.364,4.548,0,.272,.481,.262);
    if(mid&&!cleared){
     // The centre kiosk retracts when the bridge locks into position.
     box(a,blue,d*.571,.62,.074,1.153,1.207,.618);
     box(a,rust,d*.611,.376,.361,1.218,.133,.18);
     box(a,ink,d*.617,1.321,.13,1.237,.356,.827);
     for(let k=0;k<3;k++)box(a,k===1?rose:gold,d*(.223+k*.364),1.367,.561,.218,.164,.119)
    }
   }
   states.push(fix(a,x,0,z))
  }
  houses.push([owner,states])
 }
 let previous,opened;
 updates.push((t,s)=>{
  const active=s.best[2]>0;
  if(active&&!previous)opened=t&&previous===false?t:-20;
  previous=active;
  // A player using the objective shortcut can already be at the threshold.
  const f=active?t?min(1,max(0,(t-opened)/.62)):1:0;
  bridge.position.y=-5.83*(1-f)*(1-f);
  bridge.visible=active;door.visible=!active&&gateway.visible;
  houses.forEach(([owner,states],i)=>{for(let k=0;k<2;k++)states[k].visible=owner.visible&&k===+(s.best[i]>0)})
 });
 // A tapping relay with rising signal bars. The copper aerial blinks the
 // two short knocks and the long reply when the battery has been routed.
 {
  const g=group(),bulbs=[],dial=group();
  box(g,blue,0,.89,.04,5.817,1.78,1.761);
  box(g,tin,0,.274,.24,5.96,.448,1.702);
  box(g,ink,0,1.256,.881,2.367,1.774,.481);
  roof(g,0,2.32,0,6.13,2.06,jade);
  for(const d of S){
   box(g,cream,d*1.825,1.309,.932,.711,.978,.112);
   box(g,rust,d*1.825,1.309,1.015,.089,.978,.129);
   lamp(g,d*2.571,1.84,.076,1.86,ice);
   bar(g,dark,d*2.586,3.907,.08,d*1.19,3.426,.08,.045);
   bar(g,dark,d*1.19,3.426,.08,0,5.318,.08,.045);
   bar(g,copper,d*.84,2.88,0,d*.174,5.241,0,.189);
   for(let k=0;k<4;k++){
    const h=2.878+.584*k,w=.851-.165*k;
    bar(g,gold,d*w,h,0,-d*(w-.165),h+.584,0,.074)
   }
  }
  post(g,rust,0,5.27,0,.141,1.52);disc(g,dark,0,5.636,.083,.627,.228);
  for(let i=-1;i<=1;i++)disc(g,i?gold:rose,i*.531,.728,1.17,.157,.095);
  const m=landmark(g,57,12.499,6.23,2.3,6.41);
  for(let i=-2;i<=2;i++){
   const a=group();box(a,i===2?cream:aqua,0,.5,0,.239,1,.079);
   bulbs.push(fix(a,57+i*.346,.987,13.68))
  }
  gem(dial,ice,0,0,0,.446,.523,.23);
  const ping=fix(dial,57,5.66,12.828);
  updates.push((t,s,film)=>{
   const got=s.rescue?.step>=2,time=film?.page==='entry'&&film.n===1?film.age??t:t,p=(time*1.6)%5;
   const signal=p<.42||p>.82&&p<1.22||p>1.69&&p<3.38;
   ping.visible=m.visible;
   ping.scale.setScalar(!s.best[0] ? .42 : signal?1.35:.79);
   bulbs.forEach((b,i)=>{
    b.visible=m.visible;b.scale.y=.117+(s.best[0]?(got||signal) ? .175+.138*i:.07*(1.15+sin(i+5*t)):0)
   })
  })
 }
 // Hoist the empty rescue frame. A pair of brass aviator goggles is caught
 // on its front rail. Chained drums stop when the frame reaches the deck.
 {
  const g=group(),drums=[],lift=group(),ropes=group();
  box(g,ink,0,1.946,-.98,5.718,3.914,1.28);
  box(g,steel,0,4.081,.018,6.703,.451,2.943);
  box(g,gold,0,4.155,1.487,6.689,.152,.149);
  for(let j=-5;j<=5;j++)box(g,dark,.554*j,4.095,1.594,.238,.321,.07).rotation.z=.453;
  for(const d of S){
   box(g,rust,2.939*d,1.969,.902,.479,3.958,.859);
   lamp(g,2.861*d,3.796,.12,1.029);
   const wheel=group();gear(wheel,0,0,0,.783,copper);
   drums.push(fix(wheel,27+d*2.111,2.019,47.048));
   box(ropes,steel,d*.917,0,0,.108,1,.081);
   box(lift,copper,d*1.071,.571,0,.115,1.185,1.094);
   box(lift,tin,d*1.071,.993,0,.184,.19,1.108);
   bar(lift,ink,d*.898,.465,.61,d*.447,1.019,.61,.117)
  }
  box(lift,blue,0,.078,0,2.437,.212,1.137);
  box(lift,gold,0,.099,.594,2.427,.108,.106);
  box(lift,rust,0,1.133,.493,2.219,.142,.119);
  box(lift,oak,0,1.059,.575,1.31,.216,.122);
  for(const d of S){
   disc(lift,dark,d*.316,1.047,.629,.344,.111);
   disc(lift,gold,d*.316,1.047,.705,.286,.11);
   disc(lift,jade,d*.316,1.047,.787,.218,.099);
   gem(lift,pearl,d*.316-.065,1.109,.854,.062,.124,.026)
  }
  const m=landmark(g,27,45.967,6.881,3.599,5.431),frame=fix(lift,27,0,46.659),lines=fix(ropes,27,0,46.633);
  updates.push((t,s,film)=>{
   const f=s.rescue?.step<3?0:film?.page==='entry'&&film.n===2?min(1,(film.age??2)/1.115):1;
   const rise=f*f*(3-2*f);
   frame.visible=lines.visible=m.visible;frame.position.y=.119+1.374*rise;
   lines.scale.y=3.021-frame.position.y;lines.position.y=4-lines.scale.y/2;
   drums.forEach((o,i)=>{o.visible=m.visible;o.rotation.z=(i?1:-1)*rise*PI*1.13})
  })
 }
 // Service tram and carts on the small ore sidings.
 function minecart(x,z,palette,carry=true){
  const g=group();
  for(const d of S){
   disc(g,dark,d*.698,.287,.557,.302,.338);
   disc(g,tin,d*.698,.287,.747,.155,.095);
   box(g,oak,d*.876,.956,.638,.218,.953,.186)
  }
  box(g,palette,0,.983,0,2.153,.932,1.249);
  box(g,gold,0,1.383,0,2.334,.167,1.424);
  gem(g,ice,0,.953,.723,.223,.286,.111);
  if(carry)crystal(g,0,1.138,0,1.199,x%2?aqua:iris);
  landmark(g,x,z,2.479,1.57,2.565)
 }
 minecart(19,30.547,red,false);
 box(base,ink,19,-.367,30.689,3.17,.691,2.382);
 for(const j of S){
  const g=group();lamp(g,0,0,0,2.368);
  landmark(g,19+2.028*j,30.032,.534,.572,3.06)
 }
 for(const [x,z] of [[45,15],[71,21],[62,33],[51,40],[69,49],[50,57],[24,44],[17,50],[14,57]])minecart(x,z-.991,rust);
 const boxBody=group();
 box(boxBody,gold,0,.633,0,2.083,1.195,.802);
 box(boxBody,copper,0,.679,.033,2.092,.128,.843);
 for(const d of S){
  box(boxBody,oak,d*.751,.633,.061,.167,1.199,.841);
  box(boxBody,ink,d*.304,1.304,0,.119,.327,.119)
 }
 box(boxBody,ink,0,1.458,0,.713,.117,.143);
 box(boxBody,tin,0,.668,.48,.443,.429,.119);gem(boxBody,dark,0,.632,.583,.09,.113,.051);
 const tool=fix(boxBody,30,0,23);
 for(const [x,z] of [[45,10],[49,10],[67,11],[73,11],[64,48],[71,48],[12,47],[20,47]]){
  const g=group();
  box(g,ink,0,1.347,0,.118,2.694,.118);
  gem(g,gold,0,2.742,0,.147,.271,.147);
  for(let j=0;j<3;j++)box(g,[copper,cream,rose][j],.217,2.434-j*.192,0,.495,.188,.075);
  landmark(g,x,z,1.067,.254,3.186)
 }
 updates.push((t,s)=>{tool.visible=!s.tool});
 // Crystals and track lights mark the narrow platforms beside the lake.
 for(const [x,z] of [[44,11],[49,13],[43,18],[44,24],[53,18],[61,14],[66,12],[73,14],[72,23],
   [61,31],[67,32],[63,37],[43,36],[50,34],[45,40],[71,55],[73,49],[63,49],[43,54],
   [51,51],[43,59],[34,45],[31,51],[24,50],[25,59],[20,49],[12,50],[9,56],[6,52],[20,57]]){
  const g=group();rock(g,grape,0,.266,0,.489,.477,.454);
  crystal(g,0,.329,0,1.04,(x+z)%2?iris:aqua);landmark(g,x,z,1.065,.955,1.532)
 }
 for(const [x,z] of [[43,23],[50,20],[52,16],[56,20],[59,20],[63,16],[66,15],[70,19],[66,23],
   [59,34],[65,30],[66,37],[45,34],[49,43],[43,41],[64,54],[68,51],[72,53],[68,47],[45,51],
   [49,58],[33,41],[34,50],[26,52],[25,56],[19,48],[12,54],[9,51],[5,55]]){
  const g=group();lamp(g,0,0,0,1.76,x%2?cream:ice);landmark(g,x,z,.566,.566,2.467)
 }
 const belfry=group();
 for(const d of S)box(belfry,oak,d*1.155,1.543,0,.212,3.086,.361);
 post(belfry,gold,0,1.886,0,.655,1.176);post(belfry,copper,0,1.23,0,.832,.168);
 rock(belfry,cream,0,1.062,0,.261,.267,.259);
 roof(belfry,0,3.211,0,3.113,1.927,red);landmark(belfry,31,57.5,3.23,2.18,4.07);
 const depot=group();box(depot,sea,0,1.41,0,2.86,2.82,2.81);
 for(let j=-1;j<=1;j++)box(depot,cream,j*.763,1.638,1.407,.549,.949,.122);
 roof(depot,0,2.916,0,3.221,2.896,jade);post(depot,steel,.923,3.487,0,.323,2.217);
 landmark(depot,70,14,3.439,3.114,4.721);
 return (t,p,cam,film)=>{for(const step of updates)step(t,p.iron,film)}
};
;

// iron-forge.js
'use strict';
// Old Foundry. The steel walking grid follows the collision survey, including
// its turntables and thin service bridges. The guardian is rigged around the
// same coach before the rescue, after the fight and when the doors unlock.
window.makeIronForge=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,min,max,abs,PI}=Math,both=[-1,1];
 const ink=0x19132d,jet=0x25213b,blue=0x263560,steel=0x495b82,smoke=0x8487a3,
  plate=0xb4bfd6,silver=0xe3eaff,white=0xfffdef,pine=0x156a80,deep=0x154faf,sky=0x00aefa,ice=0x65fff9,
  plum=0x542742,sepia=0x783339,wine=0x98253c,red=0xed4338,copper=0xb45b2b,
  sun=0xe08d27,gold=0xffc337,honey=0xffdf70,cream=0xfff5b2,lava=0xff5622;
 const G=()=>new T.Group(),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(),gem=new T.OctahedronGeometry(),
  face=new T.PlaneGeometry().rotateX(-PI/2),tubes=new Map(),mats=new Map(),up=new T.Vector3(0,1,0);
 const effects=[];
 let seed=3795;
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
 function bar(g,c,x,y,z,a,b,d,w,h=w){
  const v=new T.Vector3(a-x,b-y,d-z);
  const o=box(g,c,(x+a)/2,(y+b)/2,(z+d)/2,w,v.length(),h);
  o.quaternion.setFromUnitVectors(up,v.normalize());return o
 }
 function anim(g,x,y,z,fn,owner){
  const o=batch(g);dynamic.add(o);o.position.set(x,y,z);
  effects.push((v,t,f)=>{
   o.visible=!owner||owner.visible;
   if(o.visible)fn(o,v,t,f)
  });return o
 }
 function wheel(g,x,y,z,r,c=gold){
  for(let j=0;j<5;j++)box(g,c,x,y,z,r*.48,r*2,r*.26).rotation.z=j*PI/5;
  disc(g,c,x,y,z,r*.86,r*.35);disc(g,ink,x,y,z+r*.14,r*.631,r*.15);
  disc(g,copper,x,y,z+r*.21,r*.412,r*.19);disc(g,cream,x,y,z+r*.32,r*.17,r*.05)
 }
 function amberLamp(g,x,y,z,c){
  tube(g,ink,x,y,z,.23,.774);tube(g,c,x,y,z,.253,.5);
  tube(g,copper,x,y+.41,z,.34,.2,.25);cut(g,gold,x,y+.62,z,.088,.22,.088)
 }
 // Molten slag pools have small rafts of black crust with incandescent seams.
 strip(base,lava,30,-4.76,25,122,102);
 for(let i=0;i<275;i++){
  const x=random()*76-8,z=random()*64-7,r=.3+random()*2.7;
  strip(base,[red,sun,gold,cream][i%4],x,-4.73+random()*.03,z,2*r,.22*r);
  if(i%3===0)orb(base,i%2?sepia:ink,x,-4.825,z+.62,r,.53,r*.5)
 }
 // Broken refinery silhouette, chimneys and arched runs of pipe outside the grid.
 for(let side=0;side<4;side++){
  const edge=G(),N=side%2?12:14;
  for(let j=0;j<N;j++){
   const x=(j-N*.5)*5,z=-random()*4,h=4+random()*7;
   box(edge,j%2?jet:plum,x,h/2-4,z-3.2,6.2,h+3,7);
   tube(edge,ink,x,h*.55,z-1,1.33,h*1.41,.7,10);
   for(let k of [.845,1.12,1.22])tube(edge,k===1.12?gold:sepia,x,h*k,z-1,1.13,.34);
   for(let k=-1;k<2;k++)box(edge,k===0?cream:lava,x+k*.67,h*.09,z+.4,.376,h*.354,.14);
   box(edge,copper,x,3.21,z+.8,5.3,.41,.41);
   box(edge,ink,x,h*.92,z-8,3,h*1.88,4)
  }
  edge.rotation.y=-side*PI/2;
  const [x,z]=[[30,-9],[69,25],[30,58],[-9,25]][side];edge.position.set(x,0,z);base.add(edge)
 }
 const solid=(x,z)=>x>=0&&z>=0&&x<world.W&&z<world.H&&!world.blocked.has(x+','+z);
 // Select contiguous spans to avoid thousands of individual floor boxes.
 for(let z=0;z<world.H;z++){
  let j=0;
  while(j<world.W){
   if(!solid(j,z)){j++;continue}
   const start=j;while(solid(j,z))j++;
   const w=j-start,x=start+(w-1)*.5;
   box(base,ink,x,-.38,z,w,.72,1);strip(base,z%3===0?0x66465b:0x51344b,x,.004,z,w-.03,.969);
   strip(base,copper,x,-.045,z,w+.1,1.06);
   if(z%3===1){
    for(let u=start;u<j;u+=5){
     box(base,plum,u,-2.84,z,.73,4.4,.73);
     bar(base,copper,u,-2.7,z,min(j-.4,u+2.5),-.64,z,.26)
    }
   }
   for(let u=start;u<j;u++){
    if(u%2===0){
     strip(base,ink,u-.48,.009,z,.049,.988);
     strip(base,smoke,u-.32,.011,z+.341,.061,.065)
    }
    for(let a of both)if(!solid(u,z+a)){
     strip(base,sun,u,.013,z+a*.393,1,.19);
     strip(base,jet,u,.014,z+a*.396,.33,.159)
    }
    for(let a of both)if(!solid(u+a,z))strip(base,gold,u+a*.398,.016,z,.16,1)
   }
  }
 }
 function track(x,z,x2,z2){
  const horizontal=z===z2,len=1+(horizontal?x2-x:z2-z),mid=len*.5-.5;
  const paint=(u,v,h,w,d,c)=>strip(base,c,x+(horizontal?u:v),h,z+(horizontal?v:u),horizontal?w:d,horizontal?d:w);
  paint(mid,0,.021,len,1.33,ink);
  for(let k=0;k<len*2;k++)paint(k*.5-.25,0,.023,.287,1.2,sepia);
  for(let a of both){
   paint(mid,a*.437,.025,len,.145,steel);
   paint(mid,a*.437-.031,.027,len,.064,plate)
  }
 }
 for(let a of [[11,9,11,20],[4,15,4,33],[4,16,49,16],[50,15,50,37],[34,17,34,21],[46,35,50,35],
  [35,30,35,38],[35,35,40,35],[22,16,22,37],[4,33,20,33]])track(...a);
 for(let [x,z] of [[4,15],[4,33],[22,16],[34,16],[50,16],[50,35],[35,35],[22,36],[11,33],[11,16],[11,20]]){
  tube(base,ink,x,-.45,z,1.335,.969,1,12);
  for(let [c,r,h] of [[gold,1.19,.032],[jet,1.065,.046],[pine,.694,.052],[ice,.524,.059],[blue,.285,.064]])
   tube(base,c,x,h,z,r,.021,1,12)
 }
 // Coupled flywheels below the maintenance catwalk. Falling billets and
 // the slag return pipes frame the gate without crossing the walking map.
 for(let a of both){
  const side=G();
  const adj=a===1?1.14:0;
  box(side,jet,0,-.944,0,2.74,6.317,2.04);
  tube(side,plum,0,3.13,0,1.04,4.82,.836);
  for(let i=0;i<4;i++)tube(side,i===3?gold:copper,0,1.66+i*1.237,0,1.143,.288);
  for(let j=-2;j<=2;j++){
   box(side,j%2?sun:cream,.295*j,4.62,.918,.157,.834,.189);
   box(side,j%2?gold:lava,.241*j,-1.721,1.197, .287+j*.014,6.35, .433)
  }
  const x=11+a*(8.91+adj),z=9.41;
  const owner=landmark(side,x,z,3.65,5.326,5.85);
  const c=G();wheel(c,0,0,0,1.667,copper);
  for(let i=0;i<5;i++)box(c,sun,0,0,.248,.116,2.467,.106).rotation.z=i*PI/5;
  anim(c,x,1.37,z+1.448,(m,v,t)=>m.rotation.z=a*t*.33,owner);
  const sparks=G();
  for(let j=0;j<29;j++)cut(sparks,j%2?gold:cream,(random()-.5)*1.93,random()*3.62,random()-.54,.043,.091*random()+.066,.048);
  anim(sparks,x,0,z+1.941,(m,v,t)=>{m.position.y=.54+.746*sin(t*1.55+a);m.position.x=x+.128*sin(t*2.27)},owner)
 }
 // A cargo cage marks the return lift.
 {
  const g=G();box(g,ink,0,-.38,0,3.51,.73,2.5);
  for(let a of both){
   for(let b of both)box(g,copper,a*1.6,1.85,b*.947,.16,3.8,.16);
   box(g,sun,a*1.58,1.15,0,.135,.156,1.93);
   amberLamp(g,a*1.59,2.61,-1.019,ice)
  }
  box(g,blue,0,3.7,0,3.66,.33,2.4);box(g,gold,0,3.69,-1.22,3.54,.108,.056);
  for(let a of both)bar(g,ice,a*.49,3.24,-1.13,0,2.87,-1.13,.123);
  landmark(g,11,20,3.74,2.61,3.96)
 }
 // Riveted blast furnaces, bronze bells, ore carts and service lamps.
 for(let [x,z] of [[29,11],[35,12],[53,13],[49,31],[33,34],[26,39],[9,37]]){
  const g=G();
  box(g,jet,0,-1.92,-1,2.92,4,3);
  tube(g,plum,0,3.72,-1.38,.78,5.14,.836);
  for(let y of [4.9,5.73,6.12])tube(g,y===5.73?sun:copper,0,y,-1.38,.818,.27);
  box(g,copper,0,1.36,-.94,2.77,2.65,2.39);
  box(g,jet,0,1.17,.315,2.47,2.13,.217);
  box(g,lava,0,.98,.45,1.93,1.48,.114);
  for(let i=-3;i<=3;i++){
   cut(g,i%2?gold:cream,i*.252,.84,.601,.254,.32+random()*.61,.131);
   box(g,ink,i*.31,1.175,.711,.082,1.853,.103)
  }
  box(g,sun,0,.32,.69,2.74,.24,.43);
  const owner=landmark(g,x,z-.36,2.96,4.22,6.37),f=G();
  for(let i=0;i<9;i++)cut(f,i%2?gold:cream,random()-.5,random()*1.82,random()-.5,.05,.14,.05);
  anim(f,x,6.3,z-1.81,(o,v,t)=>{o.rotation.y=t;o.position.y=6.37+.823*sin(1.8*t+x)**2},owner)
 }
 for(let [x,z] of [[29,20],[46,19],[53,37],[29,35],[39,39],[35,26],[20,41],[7,32]]){
  const g=G();box(g,ink,0,-1,-.97,2.9,2.07,2.84);box(g,sepia,0,.91,-.67,2.23,1.21,1.55);
  for(let y of [.57,1.44])box(g,sun,0,y,-.67,2.5,.161,1.748);
  for(let i of both)wheel(g,i*.69,.331,.195,.339,steel);
  for(let j=-2;j<=2;j++)cut(g,j%2?sky:ice,j*.381,1.484,-.5,.378,.332+random()*.82,.379).rotation.z=-.291*j;
  landmark(g,x,z,2.9,2.98,2.71)
 }
 for(let [x,z] of [[28,14],[34,8],[36,19],[38,18],[46,18],[49,13],[54,17],[47,34],[52,29],[50,38],[38,33],[33,40],[21,38],[25,35],[18,36],[12,36],[7,34],[16,34]]){
  const g=G();tube(g,ink,0,.63,0,.124,2.1);tube(g,sun,0,.15,0,.25,.384);
  amberLamp(g,0,1.797,0,(x+z)%3?cream:ice);landmark(g,x,z,.728,.728,2.65)
 }
 for(let [x,z] of [[14,31],[53,33]]){
  const g=G();box(g,ink,0,-1.24,-.55,2.97,2.66,1.959);
  for(let a of both)box(g,sepia,a*1.195,1.72,-.64,.282,3.411,.361);
  box(g,copper,0,3.45,-.64,2.767,.334,.558);
  tube(g,gold,0,2.36,-.64,.838,1.42,.37);tube(g,sun,0,1.65,-.64,.949,.22);orb(g,copper,0,1.42,-.64,.24);
  landmark(g,x,z,3,3.46,3.82)
 }
 // Hydraulic stand and the three pin indicators at the eastern console.
 const cradle=G();
 box(cradle,jet,0,-1.73,0,9,3.56,2.79);
 for(let a of both){
  box(cradle,steel,a*3.754,2.57,0,.827,5.37,.827);
  box(cradle,gold,a*3.754,2.57,.45,.451,5.37,.129);
  box(cradle,jet,a*3.754,4.59,0,1.231,1.217,1.3);
  amberLamp(cradle,a*3.754,3.256,.74,ice);
  box(cradle,ink,a*2.68,3.322,0,.087,3.887,.092)
 }
 box(cradle,ink,0,5.28,0,8.824,.73,.829);
 box(cradle,sun,0,5.32,.435,8.72,.48,.114);
 for(let j=-8;j<=8;j++)box(cradle,jet,j*.479,5.35,.538,.23,.524,.12).rotation.z=.473;
 box(cradle,steel,0,.415,.27,6.29,.832,1.37);
 const station=landmark(cradle,42,14.05,9,2.83,5.7);
 for(let a of both){
  const w=G();wheel(w,0,0,0,.956);
  anim(w,42+a*3.724,1.332,.6+14.05,(m,v,t)=>m.rotation.z=a*(v.ready?.92:.13)*t,station)
 }
 for(let i=-1;i<=1;i++){
  const p=G();
  box(p,copper,0,.39,0,1.354,1.531,.881);
  box(p,jet,0,1.154,0,1.715,.366,1.091);
  box(p,ice,0,1.321,0,1.688,.079,1.078);
  cut(p,cream,0,.742,.448,.206,.274,.094);
  anim(p,42+i*1.966,0,14.166,(m,v)=>m.position.y=v.ready?1.191:.346,station)
 }
 const sling=G();
 box(sling,steel,0,0,0,6,.32,1.42);
 box(sling,gold,0,.072,.735,6,.136,.177);
 for(let a of both)box(sling,blue,2.857*a,.474,0,.317,1.12,1.422);
 anim(sling,42,1.944,14.173,(m,v)=>m.position.y=v.ready?2.833:1.982,station);
 // Steelarchon's planted legs and segmented shoulder armour. The two
 // gauntlets are independent of the body and travel with the coach.
 const back=G(),chest=G(),mask=G();
 box(back,ink,0,-1.45,.17,11.63,3.05,4.48);
 box(back,plum,0,2.47,-3.058,11.5,5.286,1.29);
 for(let a of both){
  const x=5.004*a;
  box(back,jet,x,4.56,-.28,.836,9.287,1.02);
  box(back,copper,x,4.6,.321,.554,9.324,.215);
  for(let i=0;i<5;i++)box(back,sun,x,.27+i*1.88,.296,.908,.303,.524);
  for(let i=0;i<2;i++)bar(back,steel,x+i*a*.19,8.45,-.11,2.415*a+i*a*.19,1.339,1.514,.097);
  for(let i=0;i<7;i++){
   const hf=4.83+random()*3;
   tube(back,i%2?plum:sepia,(1.2+i*.649)*a,hf*.5,-2.5,.291,hf);
   tube(back,sun,(1.2+i*.649)*a,hf,-2.5,.317,.29)
  }
  bar(back,jet,.862*a,2.53,-.816,1.8*a,.383,-.592,.885,.949);
  orb(back,steel,a*1.528,1.013,-.488,.755,1.119,.76);
  orb(back,plate,1.968*a,.48,.177,.95,.548,1.33);
  for(let j=-1;j<=1;j++)cut(back,gold,a*(2.036+j*.42),.322,1.027,.291,.36,.588);
  orb(chest,steel,1.568*a,4.274,-.535,1.609,1.336,1.38);
  orb(chest,silver,1.621*a,4.562,-.311,1.52,1.084,1.306);
  cut(chest,silver,1.71*a,4.78,-.48,1.482,.928,1.632).rotation.z=a*.268;
  bar(chest,gold,.367*a,3.879,.349,2.28*a,4.85,.548,.244,.29);
  disc(chest,jet,2.221*a,4.25,.85,.664,.42);disc(chest,gold,2.221*a,4.26,1.117,.478,.13);
  disc(chest,sky,2.221*a,4.26,1.203,.36,.079);disc(chest,ice,2.221*a,4.26,1.274,.207,.081);
  cut(mask,silver,.745*a,.334,-.145,.676,.291,.78).rotation.z=a*.39;
  bar(mask,gold,.039*a,.202,.648,1.058*a,.517,.461,.179,.186);
  cut(mask,ice,.345*a,.104,.599,.279,.105,.21).rotation.z=a*.334;
  cut(mask,smoke,.604*a,-.245,.274,.236,.561,.534).rotation.z=a*.476;
  cut(mask,plate,.851*a,.123,.357,.181,.396,.297).rotation.z=a*.429;
  cut(mask,white,.56*a,.462,.291,.328,.434,.367).rotation.z=-a*.394
 }
 box(back,ink,0,8.538,-.24,11.7,.572,1.09);
 box(back,copper,0,8.631,.33,11.34,.209,.171);
 for(let j=-4;j<=4;j++)cut(back,cream,j*1.186,8.519,.44,.104,.129,.052);
 orb(chest,jet,0,3.15,-.587,1.842,2.15,1.429);
 for(let i=0;i<3;i++){
  const q=3.671-i*.616;
  orb(chest,steel,0,q,-.099,1.493-i*.18,.74,.93);
  cut(chest,plate,0,q,.137,1.582-i*.24,.674,.904)
 }
 cut(chest,gold,0,3.357,1.018,.548,1.219,.413);
 cut(chest,sky,0,3.42,1.217,.367,.968,.373);
 cut(chest,ice,0,3.477,1.341,.194,.754,.291);
 orb(mask,jet,0,.008,0,.961,.82,.82);
 orb(mask,plate,0,.437,-.057,.988,.712,.743);
 cut(mask,jet,0,-.074,.463,.926,.467,.397);
 cut(mask,gold,0,.597,.599,.38,.996,.298).rotation.x=-.29;
 cut(mask,sky,0,.7,.722,.177,.585,.245).rotation.x=-.29;
 cut(mask,ice,0,.747,.82,.088,.36,.208).rotation.x=-.29;
 cut(mask,silver,0,-.356,.629,.376,.458,.28);
 cut(mask,steel,0,-.409,.833,.174,.295,.181);
 const owner=landmark(back,11,5.736,11.76,5.407,9.21);
 anim(chest,11,0,5.384,(o,v,t)=>o.position.y=.06*sin(1.861*t),owner);
 anim(mask,11,5.495,6.166,(o,v,t)=>{
  o.position.y=5.495+.069*sin(1.861*t);
  o.rotation.x=v.won?.1:.157+.044*sin(t*1.97);o.rotation.y=.14*sin(.87*t)
 },owner);
 for(let a of both){
  const fist=G();
  bar(fist,steel,2.0*a,2.161,-1.18,3.007*a,.925,-.136,.937,1.031);
  orb(fist,jet,3.008*a,1.122,-.32,1.041,1.395,1.14);
  orb(fist,plate,3.237*a,1.106,-.12,.978,1.628,1.084);
  cut(fist,deep,3.352*a,1.284,.675,.984,1.673,.514);
  cut(fist,sky,3.352*a,1.284,.838,.843,1.301,.427);
  for(let j of [-1,1]){
   bar(fist,ice,a*3.33,1.32,1.225,a*(3.33+j*.335),1.806,1.047,.083);
   bar(fist,gold,a*3.33,1.24,1.216,a*(3.33+j*.705),1.047,.967,.127)
  }
  cut(fist,gold,a*3.33,1.346,1.257,.244,1.673,.14);
  cut(fist,ice,a*3.33,1.346,1.367,.138,.319,.126);
  box(fist,jet,2.534*a,.41,.561,.978,.96,.986);
  for(let i=0;i<3;i++){
   box(fist,steel,a*2.451,.143+i*.313,1.031,.772,.278,.423);
   box(fist,silver,a*2.351,.19+i*.313,1.178,.536,.166,.202)
  }
  anim(fist,11,1.384,6.64,(o,v)=>{o.position.y=v.y-.244;o.position.x=11+a*v.lower*.366},owner)
 }
 for(let i=-1;i<=1;i++){
  const g=G();
  box(g,steel,0,-1.16,0,.68,2.184,1.06);
  box(g,ink,0,-.179,0,1.442,.282,1.22);
  box(g,ice,0,-.184,.62,1.227,.071,.067);
  disc(g,copper,0,-.473,.578,.275,.277);disc(g,cream,0,-.473,.732,.121,.071);
  anim(g,11+i*1.79,.016,7.13,(o,v)=>o.position.y=v.y-.196-(1-v.support[i+1])*1.469,owner)
 }
 // The sliding doors reveal the passenger compartment.
 const coach=G();
 box(coach,wine,0,1.182,-.12,5.234,2.15,1.49);
 box(coach,jet,0,2.212,-.074,5.562,.281,1.791);
 box(coach,steel,0,2.379,-.131,5.415,.14,1.523);
 box(coach,gold,0,2.076,.692,5.31,.112,.124);
 box(coach,ink,0,.17,-.036,5.383,.349,1.54);
 box(coach,sun,0,.647,.693,5.195,.109,.126);
 for(let a of both){
  for(let i=0;i<2;i++){
   const u=(1.29+.778*i)*a;
   disc(coach,ink,u,.052,.548,.268,.287);disc(coach,copper,u,.052,.733,.182,.094);disc(coach,cream,u,.052,.806,.088,.083);
   box(coach,ink,u,1.339,.674,.713,1.159,.135);box(coach,copper,u,1.339,.738,.628,1.037,.117);
   box(coach,honey,u,1.349,.795,.535,.948,.095);
   box(coach,cream,u,1.439,.842,.493,.671,.064);
   box(coach,wine,u,1.339,.863,.065,.955,.062)
  }
  const door=G();
  box(door,sepia,0,1.168,0,.822,1.863,.166);
  box(door,red,0,1.16,.109,.758,1.767,.116);
  box(door,cream,0,1.39,.194,.569,1.136,.116);
  box(door,pine,0,1.402,.258,.467,1.023,.094);
  box(door,ice,0,1.512,.315,.383,.673,.043);
  box(door,sun,0,.394,.181,.681,.116,.046);
  disc(door,gold,-a*.239,.698,.227,.074,.085);
  anim(door,11,1,8.059,(o,v)=>{o.position.x=11+a*(.414+v.open*.851);o.position.y=v.y},owner)
 }
 box(coach,ink,0,1.154,.689,1.914,1.987,.219);
 box(coach,blue,0,1.154,.813,1.686,1.926,.071);
 box(coach,pine,0,1.154,.865,1.511,1.874,.083);
 box(coach,sun,0,.224,1.068,1.96,.137,.719);
 box(coach,copper,0,.062,1.313,2.029,.164,.672);
 anim(coach,11,1,7.003,(o,v)=>o.position.y=v.y,owner);
 const key=G();box(key,gold,.212,0,0,1.993,.198,.199);
 box(key,cream,.23,.046,.099,1.963,.047,.057);
 for(let j=0;j<3;j++)box(key,gold,.429+.314*j,-.176,0,.216,j===1?.364:.583,.191);
 for(let a of both)for(let j=0;j<4;j++){
  const h=1.036-j*.142;
  cut(key,j===0?cream:gold,-.987+j*.215,a*.592,-.043,.251,h*.731,.133).rotation.z=.453*a
 }
 wheel(key,-.639,0,0,.486);disc(key,pine,-.639,0,.163,.208,.112);cut(key,ice,-.639,0,.287,.16,.151,.127);
 anim(key,11,2.1,8.907,(o,v,t,f)=>{
  o.visible=!!(v.won&&!v.key||f?.kind==='brassKey');
  if(o.visible){
   o.rotation.z=.583;o.rotation.y=.38*sin(t*1.722);
   o.position.y=2.1+.092*sin(t*2.96);o.scale.setScalar(v.key?.879:.585)
  }
 },owner);
 const sparks=G();
 for(let j=0;j<16;j++){
  const a=j*PI/8,d=1.271+.322*random();
  cut(sparks,j%3?cream:gold,d*cos(a),d*sin(a),.12,.052,.083,.052)
 }
 anim(sparks,11,2.1,8.86,(o,v,t,f)=>{
  o.visible=f?.kind==='brassKey';
  if(o.visible){o.rotation.z=.61*t;o.scale.setScalar(.71+.077*sin(t*3.74)+.236*ease(f.age*1.741))}
 },owner);
 // Iona descends the folding steps as Sora walks into the lamplight.
 const heart=G();
 for(let a of both)orb(heart,red,a*.112,.079,0,.161,.162,.112);
 cut(heart,red,0,-.061,0,.249,.211,.136);orb(heart,cream,-.133,.124,.085,.047);
 anim(heart,11,2.44,9.913,(o,v,t,f)=>{
  o.visible=f?.kind==='coach'&&f.age>2.68;
  if(o.visible){o.position.y=2.4+.086*sin(t*4.8);o.scale.setScalar(.83+.241*ease((f.age-2.69)*3))}
 },owner);
 let iona,sora;
 return (t,p,cam,f)=>{
  const s=p.iron,rescue=s.rescue||{},won=!!s.won,ready=rescue.step===4||rescue.legacy||won;
  const entry=f?.page==='entry'&&f.n===3,film=f?.kind==='coach',age=f?.age||0;
  const lower=won?(f?.kind==='brassKey'?ease(age*1.455):1):0;
  const y=1.664-1.335*lower;
  const open=film?ease((age-.5)/.78):s.home?1:0;
  const support=[0,2,1].map(n=>ready?(entry?ease((age-.28*n)*1.81):1):0);
  const v={ready,won,y,open,support,lower,key:s.key};
  for(const fn of effects)fn(v,t,f);
  if(iona)iona.visible=sora.visible=false;
  if(!film||!window.GenPeople)return;
  if(!iona){
   iona=window.GenPeople.makeNPC('iron_iona');sora=window.GenPeople.makeNPC('sky_sora');
   dynamic.add(iona,sora);iona.scale.multiplyScalar(.87);sora.scale.multiplyScalar(.811)
  }
  const walk=ease((age-1.31)/1.282),turn=ease((age-2.187)/.535),first=age>1.19;
  iona.visible=first;sora.visible=true;
  iona.position.set(11+walk*.465,.624-.536*ease((walk-.219)/.529)+.04*abs(sin(walk*PI*3)),8.251+1.444*walk);
  sora.position.set(9.458+.973*walk,.083,9.954-.136*walk);
  iona.rotation.y=PI-turn*1.422;sora.rotation.y=-1.463;
  for(let actor of [iona,sora])actor.userData.animate(t,walk>0&&walk<1?1:0,walk*PI*5.47)
 }
};
;

// iron-rails.js
// Stars on the ground become little leather cases when the owner has given a clue.
// Paw markers lead to the local repeatable battle pool.
window.makeIronSigns=function(id,base,{batch,landmark,dynamic}){
 const T=window.THREE,{cos,sin,PI}=Math,geo=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1);
 const mats=new Map(),stones=[],tracks=[];
 function part(g,c,x,y,z,w,h,d,round=false){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(round?orb:geo,mats.get(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const staticModel=g=>{const m=batch(g);dynamic.add(m);return m};
 for(const item of ironRail.caches.filter(o=>o.area===id)){
  const g=new T.Group(),s=new T.Group();
  part(g,0x78273b,0,0,0,1.04,.699,.518);
  part(g,0xe95130,0,.105,0,1.075,.335,.554);
  for(let j of [-1,1]){
    part(g,0xffbd3e,.334*j,0,0,.086,.752,.575);
    part(g,0x3d3342,.145*j,.424,0,.073,.18,.138)
  }
  part(g,0xffc551,0,.486,0,.36,.063,.132);
  part(g,0x3e2b40,0,.043,.287,.228,.231,.043);
  part(g,0xffd571,0,.043,.315,.129,.133,.052);
  for(let i=0;i<4;i++){
   part(s,i%2?0xf89c24:0xfffaac,0,0,.015*i,.067,i%2?.307:.566,.072).rotation.z=i*PI*.25
  }
  stones.push({item,gem:staticModel(g),spark:staticModel(s)})
 }
 for(const o of ironTracks.filter(o=>o.area===id)){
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
   const dist=distance(item,player),taken=film?.shot||dist>28||p.iron.rescue.found.includes(item.n);
   const reveal=ironRail.marked(item)||dist<=4;
   gem.visible=!taken&&dist>0&&reveal;spark.visible=!taken&&dist>0&&!reveal;
   if(taken)continue;
   const obj=reveal?gem:spark,a=t*2.52+item.n;
   obj.position.set(item.x,(reveal?.89:.44)+.098*sin(a),item.y);obj.quaternion.copy(cam.quaternion);
   if(reveal)obj.rotateY(.66*sin(a*.54));else obj.scale.setScalar(.816+.214*sin(a*1.42))
  }
  for(const o of tracks){
   if(film?.shot)o.visible=false;
   o.position.y=1.14+.107*sin(t*2.92+o.position.x);
   o.quaternion.copy(cam.quaternion)
  }
 }
};
// Crossing between Ironveil Central and the flooded rail tunnels.
window.makeIronCart=function({batch,look}){
 const T=window.THREE,{sin,cos,PI,min,max}=Math,sky=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.05,102);
 const light=new T.DirectionalLight(0xffeacc,1.94);
 light.position.set(6,10,7);sky.add(light,new T.HemisphereLight(0xffe9d3,0x827acc,1.82));
 const deck=new T.Group(),body=new T.Group(),car=new T.Group(),axles=[];
 const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,7),rock=new T.IcosahedronGeometry(1,0),mats=new Map();
 const brass=0xf8a234,sand=0xffe9a6,red=0xc82b32,ink=0x201b3c,steel=0x626699,ice=0x85fff1;
 function add(g,c,x,y,z,w,h,d,geo=cube){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 for(let x=-32;x<=32;x++){
  add(deck,0x553b4c,x,-.2,0,.39,.225,2.35);
  if(x%4===0){
   for(const j of [-1,1]){
    add(deck,ink,x,-4.73,j*.81,.343,9.2,.27);
    add(deck,steel,x+2,-2,j*.81,.25,5.36,.17).rotation.z=.843
   }
   add(deck,ink,x,.97,-1.52,.135,2.45,.135);add(deck,brass,x,1.911,-1.52,.483,.74,.449);
   add(deck,x>0?ice:sand,x,1.98,-1.52,.509,.524,.454);
   add(deck,ink,x,2.43,-1.52,.517,.556,.517,cone);
   add(deck,ink,x,-.411,0,.43,.286,3.11)
  }
  const y=Math.abs(sin(x*25.26)),z=-7-6*(1+cos(x*21));
  add(deck,x<2?0x462942:0x242451,x*1.22,-4,z,2.6,6+6*y,2.5,rock);
  if(x<0&&!(x%2)){
   const h=6+13*y;
   add(deck,0x8f4241,x*1.5,-5+h*.5,-22,2.82,h,4);
   for(let j=1;j<4;j++)add(deck,0xff983d,x*1.5,h-5-j*.91,-19.98,1.96,.501,.163);
   add(deck,0x633049,x*1.5+.61,h-4,-22,.47,4,.47,pole);
   add(deck,brass,x*1.5+.61,h-2.27,-22,.496,.427,.496,pole)
  }else if(x>=-2){
   add(deck,0x28234a,x,10.8,-7,3,3.9+y*4,3.91,rock);
   for(let j=0;j<2;j++)add(deck,j?ice:0x228dac,x+j*.4,(x%3)-2.5,-4-y,.376,1.91+2*y,.438,cone).rotation.z=.55-j*.8
  }
 }
 for(const j of [-1,1]){
  add(deck,steel,0,-.068,j*.61,66,.134,.171);add(deck,ink,0,-.336,j*.951,66,.41,.24);
  add(deck,brass,0,-.279,j*1.085,66,.091,.037)
 }
 add(deck,0x16609a,0,-5.2,0,98,.24,90);
 for(let i=0;i<85;i++)add(deck,i%2?0x2cccca:0x3186ce,-28+i*.741,-5.059,6*sin(i*7.2),.31+(i%6)*.219,.033,.105);
 sky.add(batch(deck));
 add(body,ink,0,.421,0,3.39,.258,1.86);
 add(body,0x773430,0,.57,0,3.1,.184,1.68);
 for(const j of [-1,1]){
  add(body,red,0,.768,j*.868,3,.515,.128);
  add(body,brass,0,1.046,j*.879,3.22,.11,.167);
  add(body,red,j*1.49,.984,0,.128,.884,1.724);add(body,brass,j*1.49,1.479,0,.174,.104,1.87);
  add(body,sand,j*1.591,1.128,0,.165,.327,.328);
  for(let k=-3;k<=3;k++)add(body,ink,k*.38,.794,j*.94,.155,.353,.023).rotation.z=-.468;
  for(const d of [-1,1]){
   const wheel=new T.Group();
   for(const [r,c,h] of [[.358,ink,.191],[.281,brass,.211],[.209,steel,.235],[.103,ink,.269]])add(wheel,c,0,0,0,r,h,r,pole).rotation.x=PI*.5;
   for(let k=0;k<4;k++)add(wheel,brass,0,0,.131*d,.49,.045,.021).rotation.z=k*PI*.25;
   const m=batch(wheel);m.position.set(j*1.071,.356,d*.621);car.add(m);axles.push(m)
  }
 }
 car.add(batch(body));sky.add(car);
 const sora=window.GenPeople.makeNPC('sky_sora');car.add(sora);sora.scale.multiplyScalar(.93);
 sky.background=new T.Color();sky.fog=new T.FogExp2(0xffb15d,.056);
 let hero,skin;
 const enter=new T.Color(0xfa995c),leave=new T.Color(0x24204f);
 return (r,W,H,k,up)=>{
  if(!hero||look()!==skin){
   if(hero)car.remove(hero);skin=look();hero=window.GenPeople.makeHero(skin);hero.scale.multiplyScalar(.951);car.add(hero)
  }
  const q=k*k*(3-2*k),f=up?q:1-q,dir=up?1:-1,x=35*f-17.5;
  sky.background.copy(enter).lerp(leave,min(1,max(0,2*f-.388)));sky.fog.color.copy(sky.background);
  car.position.set(x,.0065*sin(x*12),0);
  for(const a of axles)a.rotation.z=-x/.357;
  for(const [npc,j] of [[sora,-1],[hero,1]]){
   npc.position.set(j*.604*dir,.65,-.081*j);
   npc.rotation.y=-dir*(1.92+.22*j);npc.userData.animate(k*4.3,0,0)
  }
  const zoom=max(1,.738*H/W),a=dir*(.38+.362*k);
  camera.aspect=W/H;camera.updateProjectionMatrix();
  camera.position.set(x+6.47*zoom*sin(a),1.56+zoom*(1.82-.884*k),6.47*zoom*cos(a));
  camera.lookAt(x,1.37,0);r.render(sky,camera)
 }
};
;

// marsh-land3.js
// Lantern Marsh. Every island, plank and lily crossing follows the chart's
// signed survey. Hit tests and progress remain owned by the journey.
window.makeMarshLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,land,soil,wood,pads,dirs,idx,posts,gates,roadY}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.011;
 let seed=736428;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 function tile(x,z){
  const id=floor(x/7)+128*floor(z/7);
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
 const ink=0x342143,bark=0x66304b,cedar=0x9f4951,peach=0xffbc76,gold=0xffab38;
 const plum=0x722359,pink=0xff579d,mint=0x83efb7,lemon=0xfff7a6,water=-.445,deck=.034;
 const grass=[
 [0x134860,0x167269,0x1f8870,0x3c9f72,0x91dd82],
 [0x154867,0x196274,0x227c87,0x389396,0x7ef5dc],
 [0x0c4d56,0x14716a,0x248b68,0x4bab65,0xb9ea73],
 [0x155365,0x137b75,0x189678,0x3aab79,0x89f692],
 [0x293b64,0x365572,0x456887,0x527f8c,0xd493eb],
 [0x23385a,0x246477,0x257c79,0x498b82,0xff9eaa],
 [0x1a4464,0x1a6975,0x208275,0x359977,0x6cfdc1]
 ];
 const road=[0xa46065,0xd38d72,0xde9978,0xe4a57d,0xffce8a];
 const sample=(field,x,z)=>x<0||z<0||x>=W||z>=H?-80:field[idx(x*16+8,z*16+12)];
 const biome=x=>gates.reduce((k,g)=>k+Number(x>=g),0);
 function shore(m,a,b,g){
  const tier=p=>-.14+.043*sin(p[0]*3+p[1]);
  const A=at(a,tier(a)),B=at(b,tier(b));
  quad(m,g[3],at(a),A,B,at(b));
  quad(m,g[0],A,at(a,-.58),at(b,-.58),B)
 }
 function patch(m,polygon,g){
  const a=polygon[0],s=clip(polygon,2,true);
  if(s.length<3)return;
  const x=a[0],z=a[1];
  const tint=sin(x*.74+z*.71)+cos(z*.87-x*.53)+.67*random(),shade=tint<-.93?1:tint>1.35?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];if(v[2]===0&&u[2]===0)shore(m,v,u,g)
  }
  surface(m,g[shade],clip(s,3,false));
  const path=clip(s,3,true);
  surface(m,road[shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],k=.097/max(.005,hypot(dx,dz));
   const side=p=>[p[0]+dz*k,Y+.003,p[1]-dx*k];
   quad(m,road[0],at(v,Y+.003),side(v),side(u),at(u,Y+.003))
  }
 }
 // Clip both planks and the gaps between them to the same banks. Axis
 // follows the nearest bridge segment, including the small fishing piers.
 const grain=[0xc26c56,0xba6153,0xcd775b,0xb65950,0xda815d,0xd07358];
 function jetty(m,p,axis){
  const a=clip(p,4,true);if(a.length<3)return;
  surface(m,bark,a,deck-.012);
  const side=1-axis;
  for(let i=0;i<a.length;i++){
   const v=a[i],u=a[(i+1)%a.length];
   if(v[4]||u[4])continue;
   const A=at(v,deck+.023),B=at(u,deck+.023);
   quad(m,bark,A,at(v,-.51),at(u,-.51),B);
   const dx=v[0]-u[0],dz=v[1]-u[1],k=.148/max(.01,hypot(dx,dz));
   const lip=p=>[p[0]+dz*k,deck+.023,p[1]-dx*k];
   quad(m,peach,A,lip(v),lip(u),B)
  }
  for(let j=0;j<2;j++){
   const t=p[0][axis]+.5*j;
   const face=clip(clip(a.map(q=>[q[0],q[1],q[axis]-(t+.033),t+.5-q[axis]]),2,true),3,true);
   if(face.length<3)continue;
   const id=2*t+floor(p[0][side]/3)*3;
   surface(m,grain[(59*id+6361)%grain.length],face,deck);
   if(face.length!==4||random()>.49||a.some(q=>q[4]===0))continue;
   const l=t+.12+.28*random(),w=.12+.24*random(),d=p[0][side]+.43+.13*random();
   const knot=(u,v)=>axis?[v,deck+.005,u]:[u,deck+.005,v];
   tri(m,random()>.39?0xe89968:0xa4514f,knot(l,d-w),knot(l+.038,d-.11),knot(l,d+w))
  }
 }
 // Giant lilies sit above the surface in overlapping scales. The bright
 // folded lip and veins distinguish safe footing from low floating leaves.
 function giant(m,x,z){
  const y=.015+.005*((x&1)+2*(z&1)),r=.72+.05*random(),s=random()*tau;
  const leaf=choice([0x25ba81,0x47bd72,0x2bc289,0x62c772]);
  const center=[x,y,z],edge=(i,r,h=y)=>[x+r*sin(s+i*tau/9),h,z+r*cos(s+i*tau/9)];
  for(let i=0;i<9;i++){
   const a=edge(i,r),b=edge(i+1,r);
   tri(m,i?leaf:0x198b78,center,a,b);
   quad(m,0x197271,a,edge(i,r,-.46),edge(i+1,r,-.46),b);
   if(i%2===0)tri(m,mint,[x,y+.002,z],edge(i-.12,r*.92,y+.002),edge(i,r*.92,y+.002))
  }
  disk(m,0xd3f988,x,y+.003,z,.14,.14,6)
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,max(-18,sample(land,x,z))+1.5,max(-18,sample(soil,x,z))+1.81,max(-16,sample(wood,x,z))+4]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  const ground=max(a[2],b[2],c[2],d[2])>0,board=max(a[4],b[4],c[4],d[4])>0;
  const lily=sample(pads,x,z)>3&&c[4]<=6&&c[2]<=10.5;
  if(!(ground||board||lily))continue;
  const m=tile(x,z),g=grass[biome(x)%grass.length];
  if(lily)giant(m,x,z);
  if(board)jetty(m,[a,b,c,d],dirs[idx(x*16,z*16)]);
  if(!ground||min(a[4],b[4],c[4],d[4])>1)continue;
  patch(m,[a,b,c,d],g);
  if(c[2]<10||c[4]>-6)continue;
  const u=x+.49*(random()-.5),v=z+.49*(random()-.5),w=.11+random()*.21;
  if(c[3]>0){
   if(random()<.67)disk(m,choice([road[0],road[4]]),u,.015,v,w,.082,5)
  }else if(random()<.49){
   for(let i=-1;i<=1;i++)tri(m,i?g[1]:g[4],[u-.063,.017,v],[u+.076,.017,v+.085],[u+.19*i,w*.93,v+.14*i])
  }else if(random()<.4){
   mound(m,g[0],u,.008,v,.17,.113,.123,5,.072)
  }
 }
 // Water brightens in bands over the shallows. Break up the reflections
 // with narrow silver crests and clusters of small flowering lilies.
 const waves=[0x193068,0x1a3d75,0x194d81,0x195984,0x196886,0x147c8d];
 const sea=sheet();
 // Short strips keep the distant horizon smooth in the software renderer.
 for(let x=-112;x<W+112;x+=16)for(let z=-112;z<H+112;z+=16){
  quad(sea,waves[0],[x,-.54,z],[x,-.54,z+16],[x+16,-.54,z+16],[x+16,-.54,z])
 }
 base.add(shape([sea]));
 function flower(m,x,y,z){
  const col=random()>.32?pink:0x8defff;
  for(let i=0;i<6;i++){
   const p=i=>[x+.18*sin(i*PI/3),y+.028,z+.18*cos(i*PI/3)];
   tri(m,i%2?col:0xffdbeb,p(i),p(i+1),[x+.28*sin((i+.5)*PI/3),y+.238,z+.28*cos((i+.5)*PI/3)])
  }
  mound(m,lemon,x,y+.014,z,.12,.239,.12,5)
 }
 for(let x=-12;x<W+12;x+=2)for(let z=-12;z<H+12;z+=2){
  const depth=max(sample(land,x,z),sample(wood,x,z),sample(pads,x,z));
  const v=sin(x*.17+z*.24)+cos(z*.54-x*.15);
  const shade=min(4,max(0,floor(2+v*.87+(depth>-21?.95:0)))),m=tile(x,z);
  const a=[x-1,water,z-1],b=[x-1,water,z+1],c=[x+1,water,z+1],d=[x+1,water,z-1];
  tri(m,waves[shade],a,b,c);tri(m,waves[shade+(random()<.32)],a,c,d);
  if(x<0||z<0||x>=W||z>=H||depth>0)continue;
  if(random()<.67){
   const i=x+1.45*random()-.72,j=z+1.45*random()-.72,r=.23+.7*random();
   tri(m,random()<.18?0x54d2cf:waves[5],[i-r,water+.008,j],[i,water+.009,j+.083],[i+r,water+.008,j])
  }
  if(depth>-16||random()>.112)continue;
  for(let k=0;k<4;k++){
   const i=x+random()*1.86-1,j=z+random()*1.73-1,r=.12+random()*.37,y=water+.019+k*.006;
   disk(m,choice([0x11636b,0x158380,0x199983]),i,y,j,r,r*.95,7);
   if(k===0&&random()<.49)flower(m,i,y,j)
  }
 }
 const lamps=[],locks=[];
 const cups=new Map(world.fen.lamps.filter(a=>!a[3]).map(([x,y,k])=>[x+':'+y,k]));
 const lanterns=new Map();
 for(const [u,v] of posts){
  let x=(u-8)/16,z=(v-12)/16;
  // Keep the broad edge tiles clear of the Seeker's shoulders.
  const a=round(x),b=round(z);
  if(hypot(x-a,z-b)<.5&&!world.blocked.has(a+','+b)){
   const dx=wood[idx(u-4,v)]-wood[idx(u+4,v)],dz=wood[idx(u,v-4)]-wood[idx(u,v+4)];
   const f=(.56-hypot(x-a,z-b))/max(1,hypot(dx,dz));
   x+=f*dx;z+=f*dz
  }
  if(gates.some(g=>abs(x-g)<.85))continue;
  const k=cups.get(u+':'+(v-26))??cups.get(u+':'+(v-17))??cups.get(u+':'+(v-25));
  const m=tile(x,z),lamp=k!==undefined;
  rod(m,bark,x,-.535,z,.144,lamp?1.18:.861,.126,5);
  rod(m,lamp?gold:peach,x,.263,z,.152,.092,.152,5);
  if(!lamp)continue;
  rod(m,ink,x,.55,z,.168,.142,.242,6);
  rod(m,gold,x,.687,z,.22,.063,.22,6);
  rod(m,cedar,x,1.19,z,.254,.067,.251,6);
  mound(m,peach,x,1.257,z,.26,.177,.26);
  for(let i=0;i<6;i++){
   const a=i*PI/3,b=a+PI/3;
   tri(m,i%2?plum:pink,[x+.14*sin(a),.643,z+.14*cos(a)],[x+.14*sin(b),.643,z+.14*cos(b)],
    [x+.331*sin(a+.52),.894,z+.331*cos(a+.52)])
  }
  if(!lanterns.has(k))lanterns.set(k,[sheet(),sheet()]);
  for(const on of [0,1]){
   const light=lanterns.get(k)[on];
   rod(light,on?gold:0xb481ff,x,.754,z,.143,.231,.2,6);
   rod(light,on?lemon:0xe2beff,x,.985,z,.2,.208,.143,6);
   if(sample(land,round(x),round(z))<0){
    const sign=z>roadY(round(x))?1:-1;
    for(let j=1;j<=4;j++)disk(light,on?0xf59967:0x9479de,x+.093*sin(j),water+.012,z+sign*j*.261,.29-j*.042,.061,4)
   }
  }
 }
 for(const [k,lights] of lanterns){
  const pair=lights.map(l=>shape([l],true));
  dynamic.add(...pair);lamps.push({k,pair})
 }
 // At each lock the opposing halves retract into the two lacquered posts.
 // The light changes with the rival, independently of the lamp rescue.
 gates.forEach((x,k)=>{
  const z=roadY(x);
  for(const s of both){
   const m=sheet(),a=z+s*2.384;
   rod(m,bark,0,-.6,0,.232,2.095,.168,8);
   for(const h of [.04,.49,1.02,1.37])rod(m,h===.49?cedar:gold,0,h,0,.242,.082,.242,8);
   rod(m,ink,0,1.45,0,.251,.114,.379,6);
   rod(m,peach,0,1.564,0,.38,.068,.319,6);
   rod(m,bark,0,2.166,0,.271,.094,.44,6);
   mound(m,0xea536c,0,2.26,0,.443,.283,.443);
   mound(m,gold,0,2.47,0,.127,.211,.127);
   const obj=landmark(shape([m]),x,a,.83,.83,2.69);
   const pair=[false,true].map(on=>{
    const lamp=sheet();
    rod(lamp,on?0x56ffc2:0xff4975,x,1.62,a,.213,.539,.213,6);
    rod(lamp,on?0xeeffee:0xffdb92,x,1.796,a,.221,.169,.221,6);
    return shape([lamp],true)
   });
   dynamic.add(...pair);
   const leaf=sheet();
   for(const y of [.38,.918])girder(leaf,[0,y,0],[0,y,-s*2.385],.08,bark,peach,.074);
   for(let j=0;j<6;j++){
    const u=-s*(.42+j*.357);
    girder(leaf,[0,.38,u],[0,.919,u],.048,cedar,gold,.069);
    for(const dir of both){
     const pt=(h,v)=>[dir*.089,h,u+v];
     quad(leaf,j%2?peach:pink,pt(.469,0),pt(.638,.138),pt(.819,0),pt(.638,-.138))
    }
   }
   const door=shape([leaf]);door.position.set(x,0,a);dynamic.add(door);
   locks.push({obj,door,pair,k})
  }
 });
 // Fireflies drift in world coordinates. One recycled swarm follows the
 // camera, with a small near exclusion so the motes never fill the view.
 const lights=sheet(),flies=[];
 for(let j=0;j<176;j++){
  const color=choice([lemon,0xffc142,0xdcff77,0x8ffff7]);
  const o=[0,0,0];quad(lights,color,o,o,o,o);
  flies.push([42*random(),42*random(),random()*tau,.019+.038*random()])
 }
 const glow=shape([lights],true),particles=glow.geometry.attributes.position;
 dynamic.add(glow);glow.frustumCulled=false;
 const wrap=u=>((u+21)%42+42)%42-21;
 function draw(t,cam){
  const {x,y,z}=cam.position,c=cam.matrixWorld.elements;
  glow.position.set(x,0,z);
  for(let i=0;i<flies.length;i++){
   const [a,b,s,w]=flies[i];
   const u=wrap(a-x+.72*sin(s+t)),v=wrap(b-z+.49*cos(1.33*t+s)),h=1.24+.71*sin(t*.67+s)+.55*cos(t+s*7);
   const r=(u*u+v*v+(h-y)**2<8?0:w)*(.83+.61*sin(t*2.28+s*4.61));
   const start=i*6;
   particles.setXYZ(start,u-c[0]*r,h,v-c[2]*r);
   particles.setXYZ(start+1,u,h+r*1.54,v);
   particles.setXYZ(start+2,u+c[0]*r,h,v+c[2]*r);
   particles.copyAt(start+3,particles,start);
   particles.copyAt(start+4,particles,start+2);
   particles.setXYZ(start+5,u,h-r*1.54,v)
  }
  particles.needsUpdate=true
 }
 const cells=new Map(),sections=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 for(const [id,patch] of pieces){
  const j=floor((id+64)/128),i=id-128*j,k=floor(i/2)+64*floor(j/2);
  if(!cells.has(k))cells.set(k,[]);
  cells.get(k).push(patch)
 }
 for(const patches of cells.values()){
  if(!patches.some(q=>q.v.length))continue;
  const chunk=shape(patches);chunk.geometry.computeBoundingSphere();
  chunk.name='Marsh';dynamic.add(chunk);sections.push(chunk)
 }
 pieces.clear();cells.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const chunk of sections){
    const s=chunk.geometry.boundingSphere;
    chunk.visible=frustum.intersectsSphere(s)&&cam.position.distanceToSquared(s.center)<(65+s.radius)**2
   }
  }
  if(cam?.matrixWorld)draw(t,cam);
  const wins=p.roads.won.includes(8)?7:p.roads.beaten?.[8]||0,step=p.roads.marsh?.step||0;
  for(const {k,pair} of lamps){
   pair[0].visible=k>step;pair[1].visible=k<=step
  }
  for(const g of locks){
   const open=wins>g.k;
   g.pair[0].visible=g.obj.visible&&!open;g.pair[1].visible=g.obj.visible&&open;
   if(g.open===undefined){g.open=open;g.changed=-99}
   if(g.open!==open){g.open=open;g.changed=t}
   const u=t===0?1:max(0,min(1,(t-g.changed)*1.69)),ease=u*u*(3-2*u);
   g.door.visible=!open||u<1;
   g.door.scale.z=max(.01,open?1-ease:ease)
  }
 }
};
;

// marsh-props.js
// The original survey owns collisions, progression and the positions of trees.
window.makeMarshProps=function(base,helper){
 'use strict';
 const {batch,dynamic,landmark}=helper;
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x211e3a,slate=0x3a3556,steel=0x646380,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,oak=0xb95837,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  pine=0x146554,leaf=0x4cac55,lime=0xaff075,teal=0x135c70,sea=0x19a9c1,ice=0x83f4e7;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function piece(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),orb=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,cut,c,...args);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function tube(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return piece(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 function disc(g,c,x,y,z,r,h=.05){return tube(g,c,x,y,z,r,h,1,12).rotateX(PI/2)}
 function animate(g,x,y,z,owner,fn){
  const m=batch(g);m.position.set(x,y,z);dynamic.add(m);
  updates.push((t,p,cam,film)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film)
  });
  return m
 }
 function lamp(g,x,y,z,r=.19,c=sun){
  tube(g,ink,x,y-r,z,r*1.35,.58*r);tube(g,c,x,y,z,r,1.66*r);
  tube(g,teal,x,y+1.071*r,z,1.47*r,.95*r,.38);gem(g,gold,x,y+r*1.67,z,r*.42)
 }
 const plum=0x382550,rose=0xff65ab,mauve=0x973f80,azure=0x37e6ff,mint=0x72ffb0;
 function rim(g,c,x,y,z,r,s=.09,n=16){
  for(let i=0;i<n;i++){const a=tau*i/n,b=tau*(i+1)/n;
   beam(g,c,x+r*cos(a),y+r*sin(a),z,x+r*cos(b),y+r*sin(b),z,s)}
 }
 function sparkle(g,x,y,z,r,c=sun){
  gem(g,c,x,y,z,r*.35,r,r*.35);gem(g,c,x,y,z,r*.79,r*.23,r*.26)
 }
 function fly(g,x,y,z,r,c=gold){
  orb(g,c,x,y,z,r*.72,r,r*.72);
  for(const k of both)orb(g,ivory,x+k*r*.71,y+r*.66,z,r*.88,r*.47,r*.34).rotateZ(k*.52)
 }
 function pool(g,r=2.38,d=1.57){
  for(const [c,y,w,h] of [[ink,.084,1,.23],[steel,.224,.97,.13],[teal,.301,.897,.058],[sea,.34,.75,.027]]){
   tube(g,c,0,y,0,r*w,h,1,14).scale.z=d*w
  }
  for(let i=0;i<8;i++)box(g,ice,r*.56*cos(i*2.4),.356,d*.56*sin(i*2.4),.28,.013,.048)
 }
 function deck(g,r,d){
  for(let i=-3;i<=3;i++){
   const x=i*r/3.5;
   box(g,i%2?wood:shade,x,.135,0,r*.278,.265,d*2);
   box(g,i%2?oak:wood,x,.274,0,r*.278,.07,d*2)
  }
  for(const k of both)for(const j of both){
   const x=(r-.16)*k,z=(d-.16)*j;
   tube(g,shade,x,.237,z,.16,.55);tube(g,honey,x,.49,z,.168,.084)
  }
 }
 function post(g,x,z,h){
  box(g,shade,x,h/2,z,.38,h,.4);
  box(g,wood,x,h/2,z+.19,.23,h,.043);
  for(const y of [.44,h-.3]){
   box(g,ink,x,y,z,.48,.39,.48);box(g,gold,x,y+.09,z,.52,.08,.52);
   gem(g,honey,x,y-.045,z+.24,.12)
  }
 }
 function canopy(g,y,c=teal){
  for(const k of both){
   const h=group(g,k*.98,y,0);h.rotation.z=-k*.37;
   box(h,plum,0,0,0,2.5,.18,2.71);box(h,gold,0,-.045,0,2.53,.044,2.76);
   for(let j=-2;j<=2;j++)box(h,j%2?c:pine,0,.12,j*.54,2.51,.144,.529);
   box(h,sea,1.14*k,.21,0,.219,.169,2.68);
   gem(h,gold,1.17*k,.36,1.23,.139,.32,.139)
  }
  box(g,plum,0,y+.463,0,.386,.36,2.92);disc(g,gold,0,y+.46,1.47,.162)
 }
 function skiff(g,r){
  box(g,shade,0,.18,0,r*1.6,.42,1.63);
  for(const k of both){
   box(g,wood,0,.32,k*.88,r*1.62,.52,.23);
   box(g,honey,0,.59,k*.88,r*1.66,.111,.25);
   box(g,oak,k*r*.865,.44,0,r*.41,.45,1.89).rotateZ(.58*k)
  }
 }
 const active=(f,n)=>f?.page==='entry'&&f.n===n&&!f.replay;
 // Dusk Post. The last occupant sits behind the bars until the base is examined.
 {
  const x=11,z=17.94,g=group();
  pool(g,2.39,1.45);
  for(const k of both){
   post(g,k*1.61,-.28,4.52);
   beam(g,wood,k*1.62,3.32,-.28,k*.71,4.52,-.28,.216);
   for(let j=0;j<3;j++){
    const a=k*(1.15+.277*j),h=.64+.36*(j%2);
    tube(g,ivory,a,h/2,.72,.073,h);tube(g,j%2?rose:azure,a,h,.72,.25,.28,.28)
   }
  }
  box(g,shade,0,4.51,-.28,4.62,.32,.63);
  box(g,oak,0,4.692,-.28,4.72,.084,.72);
  rim(g,gold,0,4.25,.02,.3,.068,10);
  tube(g,plum,0,3.78,0,1.092,.526,.314);
  tube(g,honey,0,3.53,0,1.18,.113);
  tube(g,ink,0,2.52,-.4,.83,1.96);
  for(const k of both)box(g,gold,.814*k,2.55,.44,.096,2.03,.1);
  tube(g,plum,0,1.53,0,.83,.317,1.22);
  tube(g,honey,0,1.72,0,.98,.109);
  tube(g,gold,0,1.195,0,.125,.5);
  for(let j=0;j<3;j++)beam(g,ivory,.16*j-.24,3.632,.94,.16*j-.13,3.82,.681,.039);
  const m=landmark(g,x,z,4.76,2.93,4.85);
  [3.51,2.67,1.7].forEach((h,j)=>{
   const detail=group();
   if(j===1)rim(detail,ice,0,0,.496,.296,.065,10);
   else tube(detail,ice,0,0,0,j?1.01:1.207,.105);
   animate(detail,x,h,z,m,(o,t,s,f)=>{o.visible=s.step>0||f?.page==='lamp'&&!!(f.checked&1<<j)})
  });
  const insect=group();fly(insect,0,0,0,.24);sparkle(insect,0,-.109,.15,.22);
  animate(insect,x,2,z+.76,m,(o,t,s,f)=>{
   const a=s.step>0?active(f,0)?min(1,f.age*.52):1:0;
   o.visible=a<1;o.position.x=x+.29*sin(t*2)+a**3*5;
   o.position.y=2.095+.125*sin(t*4)+a*1.42;
   o.rotation.z=.2*cos(t*4)
  });
  const glint=group();for(let i=0;i<6;i++)box(glint,i%2?gold:sun,.073*cos(i*4),0,i*.169,1.08-.093*i,.029,.133);
  animate(glint,x,.378,z+.41,m,(o,t)=>{o.position.x=x+.137*sin(t*3);o.scale.x=1+.14*cos(t*3)})
 }
 // The three fluted stems. Only the high central reed has a broken mouth.
 {
  const x=29,z=63.87,g=group();pool(g);
  for(let i=0;i<11;i++){
   const a=i*2.4;
   gem(g,i%2?pine:mint,1.84*cos(a),.49,1.12*sin(a),.25,.57,.196).rotateZ(.56*sin(a))
  }
  const m=landmark(g,x,z,4.7,3.16,4.59);
  [2.43,3.62,2.82].forEach((h,i)=>{
   const b=group(),a=x+(i-1)*1.248;
   tube(b,teal,0,h*.5,0,.42,h,1.13,6);
   tube(b,sea,0,h*.5,.118,.331,h,1.19,6);
   tube(b,ice,0,h,0,.527,.125);
   tube(b,ink,0,h+.072,0,.399,.03);
   for(const k of both)box(b,k<0?azure:mint,k*.256,h/2,.386,.058,h,.076);
   for(let j=1;j<3;j++)tube(b,ice,0,h*j*.32,0,.491,.073);
   if(i===1){
    beam(b,ink,0,h,.5,-.132,h-.53,.49,.074);beam(b,ink,-.13,h-.53,.49,.04,h-.73,.47,.065);
    beam(b,ink,.04,h-.73,.47,-.07,h-1.01,.47,.066);
    fly(b,0,h+.368,0,.202)
   }
   animate(b,a,0,z,m,(o,t,s,f)=>{
    const shake=f?.page==='reed'&&f.last===i?max(0,1-2*f.moveAge):0;
    o.rotation.z=.019*sin(t*1.54+i)+shake*.132*sin(t*28)
   })
  });
  const b=group();for(let i=-3;i<=3;i++)sparkle(b,i*.491,0,1-.052*i*i,.148);
  animate(b,x,.54,z,m,(o,t,s)=>{o.visible=s.step>1;o.position.y=.54+.091*sin(t*3)})
 }
 // Lily Run
 {
  const x=50,z=19.32,g=group();pool(g,2.41,.8);
  for(let i=-2;i<=2;i++){
   const a=.833*i,b=sin(i*2)*.247;
   tube(g,pine,a,.394,b,.395,.07);tube(g,i%2?lime:leaf,a,.45,b,.367,.063);
   if(abs(i)===2){
    for(let j=0;j<6;j++)gem(g,rose,a+cos(j)*.14,.612,b+sin(j)*.14,.113,.23,.11).rotateZ(-cos(j)*.5);
    orb(g,sun,a,.741,b,.123)
   }
  }
  const m=landmark(g,x,z,4.82,1.6,2.04),frog=group();
  orb(frog,leaf,0,.29,0,.421,.39,.364);orb(frog,lime,0,.572,0,.55,.349,.452);
  orb(frog,ivory,0,.315,.216,.32,.21,.156);
  box(frog,pine,0,.498,.411,.232,.027,.032);
  for(const k of both){
   orb(frog,leaf,k*.34,.113,0,.242,.123,.316);orb(frog,rose,k*.324,.547,.314,.105,.061,.054);
   orb(frog,lime,k*.301,.77,.131,.212);orb(frog,ink,k*.305,.786,.288,.116);orb(frog,white,k*.332,.836,.383,.039)
  }
  animate(frog,x,.48,z,m,(o,t,s,f)=>{
   const a=active(f,2)?min(1,f.age*.86):s.step>2?1:0;
   o.position.x=x-1.666*(1-a);o.position.y=.481+abs(sin(a*tau))*.59+max(0,sin(t*2.64))**9*.25;
   o.rotation.y=.238*sin(t)+.75*(1-a)
  });
  const drops=group();
  for(const k of both)for(let i=0;i<3;i++)gem(drops,i===1?white:azure,k*(.58+.187*i),.22+.295*(i%2),.27,.061,.151,.059).rotateZ(-k*.43);
  animate(drops,x,.471,z,m,(o,t,s,f)=>{
   const a=active(f,2)?(f.age-1.118)/.481:1;
   o.visible=a>=0&&a<1;o.scale.x=.68+a;o.position.y=.404+.309*sin(a*PI)
  })
 }
 // Old Sluice
 {
  const x=53,z=77.82,g=group();pool(g,3.4,1.58);
  for(const k of both){
   post(g,2.136*k,-.6,4.077);lamp(g,2.137*k,4.25,-.6,.304);
   for(const y of [1.212,1.628])tube(g,ivory,2.14*k,y,-.6,.334,.072);
   beam(g,wood,2.13*k,2.43,-.624,3.14*k,.24,-.624,.34)
  }
  box(g,wood,0,3.711,-.593,5.41,.48,.58);box(g,honey,0,3.95,-.597,5.57,.127,.66);
  box(g,shade,0,3.16,-.145,.331,1.192,.33);disc(g,ink,0,2.61,-.043,.397,.19);
  const m=landmark(g,x,z,6.81,3.18,4.82),shutter=group();
  for(let j=0;j<8;j++)box(shutter,j%2?pine:teal,j*.46-1.61,0,0,.447,2.8,.18);
  for(const k of both)box(shutter,steel,0,k*1.22,0,3.71,.17,.25);
  const lift=(s,f)=>s.step>3?active(f,3)?min(1,f.age*.85):1:0;
  animate(shutter,x,1.734,z-.57,m,(o,t,s,f)=>{const a=lift(s,f);o.scale.y=1-.77*a;o.position.y=1.734+a*1.074});
  const wheel=group();
  rim(wheel,oak,0,0,0,1.077,.18);rim(wheel,honey,0,0,.106,1.07,.065);
  for(let j=0;j<8;j++)beam(wheel,wood,0,0,0,1.29*cos(j*PI/4),1.29*sin(j*PI/4),0,.13);
  disc(wheel,gold,0,0,.092,.287,.22);disc(wheel,ink,0,0,.212,.146);
  animate(wheel,x,2.61,z+.12,m,(o,t,s,f)=>o.rotation.z=lift(s,f)*-5.65);
  const boat=group();skiff(boat,1.35);lamp(boat,.71,.921,.03,.18);
  for(const k of both)for(let j=0;j<4;j++){
   const r=.244+.141*cos(j*4.35);
   orb(boat,j%2?ice:azure,k*(1.378+.177*j),.091,.539-.263*j,r,.085,r)
  }
  animate(boat,x,.364,z+.65,m,(o,t,s,f)=>{
   const a=lift(s,f);o.visible=a>.52;o.scale.setScalar(min(1,(a-.52)*2.1));
   o.position.z=z+.615-(active(f,3)?1.31*max(0,1.366-f.age*.795):0);
   o.position.y=.373+.044*sin(t*3);o.rotation.z=.041*sin(t*2)
  })
 }
 // Bea's Glow Garden. Lift the corks and release a spiral of fireflies.
 {
  const x=72,z=73.28,g=group();deck(g,2.32,1.727);canopy(g,4.13);
  for(const k of both)post(g,k*1.88,-.54,3.83);
  box(g,wood,0,3.54,0,4.19,.227,.26);
  const bugs=group(),corks=group();
  for(let i=-1;i<=1;i++){
   const a=i*1.211,y=2.17-.42*abs(i);
   beam(g,gold,a,y+.83,0,a,3.56,0,.043);
   tube(g,teal,a,y,0,.487,1.19);
   tube(g,sea,a,y+.684,0,.5,.223,.553);
   for(const k of both){
    tube(g,ice,a,y+k*.55,0,.516,.076);
    box(g,ice,a+.398*k,y,.261,.06,1.081,.06)
   }
   tube(corks,honey,a,y+.87,0,.247,.161);
   for(let j=-1;j<=1;j++)fly(bugs,a+.2*sin(j*2+i),y+j*.32,.562,.109)
  }
  const m=landmark(g,x,z,4.74,3.52,5.18);
  const rise=(s,f)=>s.step>4?active(f,4)?min(1,f.age*.574):1:0;
  animate(corks,x,0,z,m,(o,t,s,f)=>{o.position.y=.37*rise(s,f)});
  animate(bugs,x,0,z,m,(o,t,s,f)=>{
   const a=rise(s,f);o.position.y=.075*sin(t*3)+1.076*a;
   o.position.z=z+a*1.12;o.position.x=x+.12*sin(t*2);o.scale.x=1+.31*a;o.rotation.z=.126*a*sin(t*3)
  })
 }
 // Mirror Pool. The direction is in screen space. Sweep from the last bearing.
 {
  const x=91,z=19.94,y=3.18,g=group();pool(g,2.438,1.47);
  post(g,0,-.43,3.21);
  for(const k of both)beam(g,wood,0,2.41,-.64,k*1.47,.21,-.64,.246);
  disc(g,shade,0,y,-.366,2.143,.466);disc(g,teal,0,y,-.121,1.99,.113);
  disc(g,plum,0,y,-.034,1.62,.085);disc(g,ink,0,y,.033,1.299,.064);
  rim(g,gold,0,y,-.05,2.042,.117,24);rim(g,sea,0,y,.061,1.507,.038,24);
  for(let j=0;j<16;j++){
   const a=j*PI/8,r=j%4?1.834:2.01,b=group(g,r*cos(a),y+r*sin(a),.102);b.rotation.z=a;
   if(j%4)box(b,ice,0,0,0,j%2?.132:.24,.04,.05);
   else{
    gem(b,j?gold:mint,0,0,0,.355,.28,.181);
    gem(b,j?ivory:white,0,0,.114,.229,.18,.105)
   }
  }
  for(const k of both)beam(g,mint,2.561,y+.248*k,.065,2.815,y,.065,.116);
  const m=landmark(g,x,z,5,3,5.47),needle=group(),flash=group(),glow=group();
  // Double arrow has a luminous white core and thick coloured silhouette.
  for(const k of both){
   beam(needle,azure,0,1.671,0,k*.43,1.06,0,.182);
   beam(needle,ice,0,1.678,.121,k*.412,1.084,.121,.067)
  }
  box(needle,azure,0,.811,0,.245,1.602,.216);box(needle,white,0,.842,.12,.083,1.606,.079);
  disc(needle,gold,0,0,.024,.328,.33);disc(needle,ivory,0,0,.222,.191,.1);
  const angle=(s,f)=>{
   if(s.step>5)return -PI/2;
   if(f?.page!=='mirror')return PI/2;
   const prev=f.last===0?1:f.last===2?-1:0;
   return -(f.dir+prev*max(0,1-5*f.moveAge)**2)*PI/2
  };
  animate(needle,x,y,z+.27,m,(o,t,s,f)=>o.rotation.z=angle(s,f));
  for(let i=0;i<3;i++){
   box(flash,i===1?white:sun,.132*(i-1),2.606,0,.062,1.971,.087);
   fly(glow,.274*(i-1),2.299+.436*i,.072,.121)
  }
  animate(flash,x,y,z+.24,m,(o,t,s,f)=>{
   o.rotation.z=angle(s,f);o.visible=active(f,5)||f?.page==='mirror'&&!!f.wrong&&f.moveAge<.44;
   o.scale.x=1.01+.33*sin(t*17)
  });
  animate(glow,x,y,z+.387,m,(o,t,s,f)=>{
   o.rotation.z=angle(s,f);o.visible=s.step>=5;o.scale.y=.923+.091*sin(t*3)
  })
 }
 // Bell caps. A low, wide rose cap and a high turquoise cap carry paired bells.
 {
  const x=113,z=67.49,g=group();pool(g,3.32,1.865);
  for(let i=0;i<9;i++){
   const a=2.59*i,r=.227+.1*sin(i*4.8);
   orb(g,i%2?mauve:teal,2.57*cos(a),.45,1.39*sin(a),r,.36,r)
  }
  const m=landmark(g,x,z,6.63,3.71,5.737);
  for(let j=0;j<=1;j++){
   const a=x+(j?1.331:-1.387),h=j?3.581:2.284,r=j?1.136:1.522,c=j?mint:rose;
   const cap=group();
   tube(cap,ivory,0,h/2,0,.43,h,.655);
   for(const y of [.41,.646,h-.36])tube(cap,j?sea:mauve,0,y,0,y>1?.357:.479,.164);
   tube(cap,j?teal:mauve,0,h,0,r,.33,.94,12);
   tube(cap,c,0,h+.423,0,r*.98,.653,.54,12);tube(cap,c,0,h+.84,0,r*.539,.185,.59,12);
   for(let i=0;i<9;i++){
    const b=i*tau/9;
    orb(cap,ivory,r*.762*cos(b),h+.527+.078*sin(4*b),r*.762*sin(b),.189,.141,.178)
   }
   for(const k of both){
    const u=.65*r*k;
    tube(cap,gold,u,h-.386,.269,.033,.73);
    tube(cap,honey,u,h-.838,.269,.241,.36,.48);tube(cap,sun,u,h-1,.269,.259,.1);
    orb(cap,gold,u,h-1.16,.269,.133)
   }
   const chosen=(s,f)=>f?.page==='chimes'?f.last===j:active(f,6)&&[0,1,1,0][Math.floor(f.age*2)]===j;
   animate(cap,a,0,z,m,(o,t,s,f)=>{
    const b=chosen(s,f)?max(0,1-1.51*(f.page==='entry'?f.age%.5:f.moveAge)):0;
    o.scale.y=1+.01*sin(t*3+j)+b*.096*sin(t*28)
   });
   const note=group();
   orb(note,sun,-.152,0,0,.248,.147,.155).rotateZ(.422);
   box(note,sun,.051,.31,0,.096,.648,.103);
   beam(note,sun,.051,.616,0,.421,.432,0,.143);
   for(const k of both)sparkle(note,.699*k,.153,0,.183,ivory);
   animate(note,a,h+1.273,z,m,(o,t,s,f)=>{
    o.visible=chosen(s,f);o.position.y=h+1.287+.124*sin(t*5);
    o.rotation.z=.18*sin(t*6)
   })
  }
 }
 // East Beacon. The centre vessel is the only one alight when the puzzle starts.
 {
  const x=136,z=16.84,g=group();deck(g,3.189,2.184);
  for(const k of both){
   post(g,k*2.863,-.485,4.219);
   beam(g,wood,k*2.859,3.32,-.485,k*1.404,4.608,-.485,.192);
   tube(g,teal,k*2.863,4.577,-.485,.419,.64,.163);gem(g,gold,k*2.863,4.978,-.485,.139)
  }
  for(let i=-1;i<=1;i++){
   const a=i*1.855,h=3.22-.87*abs(i);
   beam(g,gold,a,h+.841,0,a,h+1.48,-.474,.102);
   tube(g,plum,a,h+.849,0,.864,.392,.342);
   tube(g,plum,a,h,0,.69,1.358);
   box(g,slate,a-.36,h,.55,.082,.839,.059);
   tube(g,ink,a,h-.81,0,.48,.295,1.38);
   for(const k of both){
    tube(g,honey,a,h+.687*k,0,.783,.09);
    box(g,honey,a+.637*k,h,.295,.056,1.333,.048)
   }
   gem(g,gold,a,h-1.16,0,.133,.26,.133)
  }
  for(const k of both){
   beam(g,shade,k*3.215,3.765,-.477,0,4.924,-.477,.329,.468);
   beam(g,honey,k*3.215,3.954,-.477,0,5.12,-.477,.083,.468)
  }
  gem(g,gold,0,5.262,-.465,.251,.366,.26);
  const m=landmark(g,x,z,6.66,4.53,5.694);
  for(const [blue,c,light] of [[false,gold,sun],[true,sea,azure]]){
   const selected=s=>blue===(s.step>7&&s.glow==='blue');
   for(let i=0;i<3;i++){
    const flame=group();
    tube(flame,c,0,0,0,.704,1.243);
    tube(flame,light,0,0,0,.719,.96);
    sparkle(flame,0,0,.736,.496,white);
    animate(flame,x+(i-1)*1.855,i===1?3.22:2.35,z,m,(o,t,s,f)=>{
     o.visible=selected(s)&&(s.step>7||(f?.page==='beacon'?f.lights[i]:i===1));
     const b=f?.page==='beacon'&&(f.last===i||f.last===i-1)&&f.last>=0?max(0,1-3*f.moveAge):0;
     o.scale.y=1+.023*sin(t*4+i)+b*.18
    })
   }
   const swarm=group();
   for(let j=0;j<19;j++){
    const a=j*2.43;
    fly(swarm,2.95*cos(a),.833*sin(a)+.22*sin(3*a),sin(a)*1.77,.087+.029*sin(7*a),light)
   }
   animate(swarm,x,4.11,z,m,(o,t,s,f)=>{
    o.visible=s.step>7&&selected(s);o.rotation.y=t*.417;o.rotation.z=.138*sin(t);
    o.position.y=4.131+.221*sin(t*2)-(active(f,7)?1.61*max(0,1-f.age*.8):0)
   })
  }
 }
 // The Floating Kettle
 {
  const x=31,z=79.49,g=group();pool(g,2.47,1.926);
  const m=landmark(g,x,z,4.98,3.88,4.531);
  const shop=group();skiff(shop,2.26);canopy(shop,3.095,mauve);
  for(const k of both){
   post(shop,k*1.64,-.561,2.867);lamp(shop,k*1.578,2.023,.236,.292)
  }
  rim(shop,honey,.786,1.466,.01,.477,.173,12);
  beam(shop,gold,-.592,1.146,0,-1.077,1.678,0,.37);
  beam(shop,gold,-1.077,1.655,0,-1.367,1.799,0,.269);
  tube(shop,teal,0,.798,0,.579,.667,1.58,12);
  tube(shop,sea,0,1.365,0,.912,.519,.673,12);
  tube(shop,gold,0,1.716,0,.73,.212,.59);
  gem(shop,honey,0,1.943,0,.214);
  sparkle(shop,0,1.243,.884,.315,ivory);
  animate(shop,x,.344,z,m,(o,t)=>{o.position.y=.344+.066*sin(2*t);o.rotation.z=.033*sin(t*2.4)});
  const steam=group();
  for(let j=0;j<3;j++)orb(steam,ivory,j*.15,j*.241,0,.1+j*.042,.146,.122);
  animate(steam,x-1.35,2.445,z,m,(o,t)=>{o.position.y=2.47+.11*sin(3*t);o.rotation.z=.29*cos(t*2)})
 }
 // Glassfen lookout. Its lamps follow the Seeker's choice at the beacon.
 {
  const x=152,z=24.21,g=group();deck(g,2.34,2.09);canopy(g,4.97);
  for(const k of both){
   post(g,k*1.887,-.546,4.82);
   beam(g,wood,k*1.88,3.837,-.539,k*.979,4.641,-.539,.197);
   beam(g,gold,k*1.74,4.426,.713,k*1.74,3.467,.713,.037);
   lamp(g,k*1.74,3.208,.713,.292,slate)
  }
  for(let j=0;j<3;j++)beam(g,wood,0,2.354,.238,1.19*sin(j*tau/3),.304,.238+cos(j*tau/3),.162);
  orb(g,gold,0,2.326,.238,.372);
  const tubeBody=group(g,0,2.579,.272);tubeBody.rotation.order='YXZ';tubeBody.rotation.y=-.411;tubeBody.rotation.z=-1.094;
  tube(tubeBody,plum,0,.046,0,.21,2.856,1.95);
  for(const y of [-1.162,-.331,.067,1.393])tube(tubeBody,gold,0,y,0,.381+.076*y,.18);
  tube(tubeBody,azure,0,1.516,0,.403,.076);
  const m=landmark(g,x,z,4.87,4.21,5.94);
  for(const blue of [false,true]){
   const glow=group();
   for(const k of both)tube(glow,blue?azure:sun,k*1.74,3.208,.713,.31,.478);
   animate(glow,x,0,z,m,(o,t,s)=>{o.visible=s.step>7&&blue===(s.glow==='blue')})
  }
 }
 return (t,p,cam,film)=>{
  for(const update of updates)update(t,p.roads.marsh,cam,film)
 }
};
;

// marsh-train.js
// The same narrow-gauge stock runs across the viaduct and waits at the two jetties.
(()=>{
'use strict';
const T=window.THREE,{sin,cos,PI,max,min}=Math,sides=[-1,1];
const ink=0x201c37,steel=0x424568,slate=0x6e7695,brass=0xffae3d,honey=0xd57437,cream=0xffecae,
 red=0xb41f35,scarlet=0xf54636,wood=0x803743,mint=0x59ffe0,sea=0x13556d,ice=0xfffdda;
function kit(){
 const cube=new T.BoxGeometry(),pole=new T.CylinderGeometry(1,1,1,12),cone=new T.ConeGeometry(1,1,8),
  orb=new T.IcosahedronGeometry(1,0),gem=new T.OctahedronGeometry(),colors=new Map();
 function put(g,c,x,y,z,w,h,d,geo=cube){
  if(!colors.has(c))colors.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,colors.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 function carriage(g,x,engine){
  const cabin=x-1.48;
  put(g,ink,x,.94,0,6.33,.27,2);
  put(g,wood,x,1.08,0,6,.23,2.03);
  put(g,red,x,1.28,0,5.94,.36,2.04);
  put(g,brass,x,1.46,0,6.01,.092,2.09);
  put(g,ink,x-3.2,.87,0,.38,.18,.17);
  for(const s of sides){
   for(const t of sides){
    put(g,ink,x+3.12*s,.91,t*.72,.29,.45,.39,pole).rotation.z=PI/2;
    put(g,slate,x+3.34*s,.91,t*.72,.256,.057,.256,pole).rotation.z=PI/2
   }
   put(g,scarlet,x,1.155,s*1.029,5.84,.087,.045);
   if(engine){
    put(g,brass,cabin,1.816,s,2.98,.075,.09);
    for(let j=-1;j<=1;j++)put(g,honey,cabin+j*.753,1.63,s,.071,.35,.071);
    put(g,red,cabin+s*1.39,2.627,0,.195,2.331,2.04);
    put(g,brass,cabin+s*1.39,2.617,s*1.037,.119,2.111,.053)
   }else{
    put(g,red,x,2.433,0,5.96,1.99,2.036);
    put(g,scarlet,x,3.27,s*1.035,5.94,.11,.046);
    for(let n=0;n<4;n++){
     const a=x+1.412*(n-1.5);
     put(g,wood,a,2.36,s*1.04,1.226,1.42,.095);
     put(g,brass,a,2.36,s*1.1,1.064,1.247,.044);
     put(g,cream,a,2.52,s*1.132,1.055,.874,.038);
     if(!(n%2)){
      put(g,ink,a,2.22,s*1.155,.292,.349,.05,orb);
      put(g,ink,a,1.876,s*1.157,.499,.246,.07,orb)
     }
     put(g,honey,a,1.735,s*1.19,1.243,.096,.192)
    }
   }
   for(const u of sides)put(g,brass,x-2.829*u,1.291,s*1.044,.114,.115,.051,gem)
  }
  const rise=engine?.294:0,top=engine?cabin:x,w=engine?3.35:6.26;
  put(g,ink,top,rise+3.452,0,w,.254,2.379);
  put(g,honey,top,rise+3.607,0,w-.073,.102,2.28);
  put(g,steel,top,rise+3.74,0,w-.23,.206,1.946);
  put(g,slate,top,rise+3.883,0,w-.54,.103,1.267);
  if(!engine)return;
  put(g,steel,1.492,2.141,0,.812,2.901,.812,pole).rotation.z=PI/2;
  for(const x of [.33,1.108,1.916,2.714])put(g,honey,x,2.141,0,.834,.131,.834,pole).rotation.z=PI/2;
  for(const [a,r,c] of [[2.94,.863,ink],[3.045,.696,slate],[3.15,.498,honey],[3.248,.381,ice]])put(g,c,a,2.141,0,r,.164,r,pole).rotation.z=PI/2;
  for(const [x,y,r,h,c] of [[2.08,3.343,.301,1.157,ink],[2.08,3.213,.365,.17,honey],[2.08,3.912,.473,.183,brass],[2.08,4.051,.383,.12,ink],[.746,3.11,.213,.638,honey]])put(g,c,x,y,0,r,h,r,pole);
  put(g,brass,.746,3.392,0,.287,.256,.287,orb);
  for(const s of sides){
   put(g,honey,1.459,1.729,s*.957,2.957,.082,.086);
   put(g,scarlet,3.14,.612,s*.454,.249,.822,1.23).rotation.z=.428
  }
  for(let j=-3;j<=3;j++)put(g,brass,3.284,.621,j*.287,.054,.753,.093).rotation.z=.428
 }
 function wheel(g,x=0,y=0,z=0){
  for(const [c,r,d] of [[ink,.501,.206],[honey,.38,.22],[steel,.284,.236],[brass,.139,.327]])put(g,c,x,y,z,r,d,r,pole).rotation.x=PI/2;
  for(let j=0;j<3;j++)put(g,red,x,y,z,.072,.686,.24).rotation.z=j*PI/3
 }
 function rails(g,x,len){
  put(g,ink,x,-.558,0,len,.585,2.742);
  for(const s of sides){
   put(g,slate,x,-.079,s*.84,len,.158,.137);
   put(g,wood,x,-.605,s*1.38,len,.389,.069);
   put(g,brass,x,-.47,s*1.423,len,.069,.038)
  }
  for(let a=-len/2+.395;a<len/2;a+=.79)put(g,honey,x+a,-.228,0,.533,.149,2.584)
 }
 function cup(g,x,y,z,tint){
  put(g,ink,x,y,z,.331,1.009,.331,pole);
  put(g,brass,x,y,z,.379,.791,.379,pole);
  put(g,tint,x,y,z,.417,.621,.417,pole);
  put(g,ink,x,y+.542,z,.53,.391,.53,cone);
  put(g,brass,x,y+.769,z,.121,.202,.121,gem);
  put(g,scarlet,x,y-.612,z,.096,.26,.096)
 }
 function plume(g){
  const clouds=[];
  for(let j=0;j<12;j++)clouds.push(put(g,j%2?0xfff5cd:0xbce3ec,0,0,0,1,1,1,orb));
  return (x,y,z,dir,t,s,drift)=>{
   for(const [i,m] of clouds.entries()){
    const v=(t+i/12)%1,r=s*(.223+v*.574)*min(.558+v*8,(1-v)*4,1);
    m.position.set(x-dir*drift*v*v,y+s*(.091+v*3.48+.073*sin(11*v)),z+.147*sin(8*v));
    m.rotation.y=v*2;m.scale.set(r*1.22,r,r)
   }
  }
 }
 return {put,cone,gem,pole,orb,carriage,wheel,rails,cup,plume}
}
window.makeMarshDepots=function(base,{world,batch,dynamic,landmark}){
 const {put,pole,orb,gem,carriage,wheel,rails,cup,plume}=kit(),list=[];
 function board(x,z,dir){
  const g=new T.Group();
  put(g,wood,0,.95,0,.334,2.051,.32);put(g,honey,0,.74,.159,.142,1.475,.04);
  put(g,ink,0,.139,0,.602,.411,.621);put(g,brass,0,.38,0,.462,.117,.468);
  put(g,wood,0,1.906,0,2.158,1.313,.234);
  put(g,honey,0,2.604,0,2.32,.127,.49);
  for(const s of sides){
   put(g,cream,0,1.923,.133*s,1.901,1.013,.046);
   for(const j of sides)put(g,brass,j*.967,2.495,s*.148,.072,.072,.053,orb);
   if(dir){
    put(g,sea,0,1.91,.196*s,1.283,.174,.071);
    for(const j of sides)put(g,sea,.453*dir,1.915+.16*j,.197*s,.559,.16,.075).rotation.z=-j*dir*.736
   }else{
    for(let j=0;j<3;j++)put(g,wood,-.275-.073*j,2.183-.251*j,.191*s,1.014-.146*j,.074,.06);
    put(g,red,.553,1.764,s*.191,.263,.096,.263,pole).rotation.x=PI/2;
    put(g,brass,.553,1.764,s*.256,.127,.189,.076,gem)
   }
  }
  if(dir){
   const a=1.2*dir;
   put(g,wood,a,1.526,0,.134,3.187,.14);
   cup(g,a,3.28,0,dir<0?cream:mint)
  }
  landmark(g,x,z,dir?3.36:2.32,.754,dir?4.26:2.74)
 }
 board(world.post.x,world.post.y-1,0);
 for(const side of sides){
  const x=side<0?2.15:157.5,stop=side<0?4:155,z=world.roadY(stop)-4.3;
  board(stop-.169*side,z+1.69,side);
  const g=new T.Group(),deck=new T.Group(),train=new T.Group();
  g.rotation.y=side<0?0:PI;g.add(deck,train);
  train.scale.setScalar(.84);train.position.set(-2.91,.167,0);
  rails(deck,-12.14,30.1);
  for(let j=0;j<9;j++){
   const a=2.32-j*3.46;
   put(deck,wood,a,-.958,0,1.28,1.676,2.31);
   put(deck,ink,a,-.751,0,1.905,.263,2.753)
  }
  put(deck,ink,2.479,.395,0,.249,.604,1.988);
  put(deck,scarlet,2.479,.693,0,.357,.198,2.168);
  for(const s of sides)put(deck,cream,2.479,.693,.688*s,.381,.203,.259);
  put(deck,wood,-3.58,-.087,-side*1.753,12.776,.218,.803);
  for(let j=0;j<=12;j++)put(deck,honey,2.43-j,.039,-side*1.757,.951,.05,.836);
  for(let j=0;j<=2;j++){
   const a=-j*6.51;
   carriage(train,a,!j);
   for(const d of sides)for(const k of [-1,0,1])wheel(train,a+k*1.964,.5,.843*d)
  }
  const trainBody=landmark(g,x,z,5.95,2.88,3.749);
  const cloud=new T.Group();dynamic.add(cloud);const smoke=plume(cloud);
  list.push((t,cam)=>{
   cloud.visible=trainBody?.visible!==false&&(!cam?.position||Math.hypot(cam.position.x-x,cam.position.z-z)<33);
   if(cloud.visible)smoke(x+side*1.163,3.6,z,-side,t*.624,.647,1.343)
  })
 }
 return (t,progress,cam,film)=>{for(const step of list)step(t,cam)}
};
window.makeMarshTrain=function({batch,look}){
 const {put,cone,pole,gem,orb,carriage,wheel,rails,cup,plume}=kit();
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,.08,156),sun=new T.DirectionalLight(0xffebc6,1.88);
 sun.position.set(5,12,8);scene.add(sun,new T.HemisphereLight(0xffedde,0x967fcf,1.888));
 const valley=new T.Group(),car=new T.Group(),hull=new T.Group(),cab=new T.Group(),axles=[],rods=[];
 const redSky=new T.Color(0xff986d),blueSky=new T.Color(0x394b8d);
 scene.background=new T.Color();scene.fog=new T.FogExp2(0x465489,.04);
 // A high brick railway over moonlit shallows. Industrial silhouettes give way
 // to lantern willows as the camera follows the Seeker out of Ironveil.
 put(valley,0x135487,0,-5.223,0,198,.489,173);
 for(let j=0;j<202;j++)put(valley,j%4?0x2c9ba5:mint,59*sin(j*13.13),-4.964,13*cos(j*18.47),.345+.22*(j%7),.036,.158);
 rails(valley,0,122);
 for(let x=-56;x<=56;x+=7){
  put(valley,0x542e50,x,-3,0,1.679,5,2.319);
  for(let j=0;j<4;j++)put(valley,0x7c3b4c,x,-1.001-j*.348,0,4.43-j*.734,.366,2.387);
  put(valley,wood,x,-4.629,0,2.081,.881,2.617);
  for(let j=0;j<4;j++)put(valley,honey,x+(j%2-.5)*.578,-2.462-j*.479,1.175,.416,.118,.054);
  put(valley,ink,x,.968,-1.447,.134,2.674,.127);
  cup(valley,x,2.573,-1.442,x<-3?cream:mint)
 }
 for(let j=-31;j<=31;j++){
  const x=j*3.5,s=sin(j*29.428),q=cos(j*12.343),z=-17+8*s;
  put(valley,0x28346c,x,-5,-37+4*q,8,17+7*s,8,orb);
  if(x<-4){
   const h=10+4*s;
   put(valley,0x612f49,x,h*.5-5,-24,3.59,h,3.912);
   for(let n=0;n<5;n++)put(valley,0xf37947,x,h-5.896-.905*n,-22,2.66,.413,.095);
   if(j%3){
    put(valley,0x442749,x+.946,h-2,-24,.579,6.35,.579,pole);
    put(valley,honey,x+.946,h+.814,-24,.688,.627,.688,pole)
   }
  }
  if(x>-21){
   const y=1.264+3.128*q;
   put(valley,0x13395e,x,-4.816,z,4.465,1.187,3.292,orb);
   for(let n=0;n<3;n++)put(valley,n?0x176a6f:0x1b546a,x-1.052+n,-4.314,z-.334*n,1.633,7.726+1.539*n+s*2,1.428,cone);
   if(!(j%2)){
    put(valley,ink,x,y*.5-2.156,z+1.62,.362,5.712+y,.362,pole);
    for(let n=0;n<=6;n++){
     const r=PI*n/3.5,a=x+2.43*sin(r),b=z+1.61+1.84*cos(r);
     put(valley,n%2?0x15816c:0x134775,a,y,b,2.468,2.041,2.073,orb);
     put(valley,n%2?0x37a577:0x309383,a,y-1.297,b+.96,.536,2.12+sin(r),.521,orb)
    }
    put(valley,ink,x,y-1.937,z+4.929,.043,1.704,.044);
    cup(valley,x,y-2.673,z+4.929,cream)
   }
  }
  // Foreground blooms zip past below the deck.
  for(let n=0;n<2;n++){
   const a=x+n*.762,b=3.3+n*.349+q*.633,y=-3.019+n*.532+q*.833;
   put(valley,0x216266,a,-4,b,.644,2.17,.631,orb);
   put(valley,0x7adec9,a,-4,b,.127,2*(4+y),.136,pole);
   put(valley,0x912cac,a,y,b,.584,.353,.585,orb);
   put(valley,0xf291fa,a,y+.154,b,.532,.296,.474,orb)
  }
 }
 scene.add(batch(valley));
 for(let k=0;k<=2;k++){
  const x=-k*6.512;
  carriage(hull,x,!k);
  const unit=new T.Group();
  for(const s of sides)wheel(unit,0,0,.843*s);
  const prototype=batch(unit);
  for(const n of [-1,0,1]){
   const axle=prototype.clone();axle.position.set(x+n*1.964,.5,0);car.add(axle);axles.push(axle)
  }
 }
 for(const s of sides){
  const g=new T.Group();
  put(g,slate,0,0,0,4.127,.113,.087);
  for(const n of [-1,0,1])put(g,brass,n*1.964,0,s*.052,.112,.134,.112,pole).rotation.x=PI/2;
  const rod=batch(g);rod.position.z=1.067*s;rods.push(rod);car.add(rod)
 }
 car.add(batch(hull),cab);scene.add(car);
 const lining=new T.Group();
 put(lining,ink,-1.48,2.566,0,2.729,2.26,.12);
 for(let n=-2;n<=2;n++)put(lining,steel,-1.48+.481*n,2.642,0,.041,2.026,.137);
 put(lining,honey,-1.48,1.972,0,2.674,.081,.139);
 const backing=batch(lining);car.add(backing);
 const steam=plume(car),iona=window.GenPeople.makeNPC('iron_iona');
 cab.add(iona);iona.scale.multiplyScalar(.946);
 let hero,skin;
 return (renderer,W,H,k,intoMarsh)=>{
  const next=look();
  if(!hero||next!==skin){
   if(hero)cab.remove(hero);
   skin=next;hero=window.GenPeople.makeHero(skin);hero.scale.multiplyScalar(.942);cab.add(hero)
  }
  const phase=k*(1+(.75*(1-k)*(2*k-1))),location=intoMarsh?phase:1-phase,x=52*location-26,dir=intoMarsh?1:-1;
  scene.background.copy(redSky).lerp(blueSky,min(1,max(0,(location-.21)*1.83)));scene.fog.color.copy(scene.background);
  car.position.set(x,.011*sin(x*5.73),0);car.rotation.y=intoMarsh?0:PI;
  backing.position.z=-.987*dir;steam(2.08,4.038,0,1,4.7*k,1.128,8.523);
  const a=-phase*52/.502;
  for(const m of axles)m.rotation.z=a;
  for(const m of rods){m.position.x=.253*cos(a);m.position.y=.501+.253*sin(a)}
  for(const [npc,j] of [[hero,1],[iona,-1]]){
   npc.position.set(-1.48+j*.649,1.47,dir*(.473+j*.023));
   npc.rotation.y=(intoMarsh?PI:0)+dir*(.312-j*.173+.191*sin(k*PI*2));
   npc.userData.animate(k*4,0,0)
  }
  const aspect=W/H,narrow=max(0,min(1,1.83-1.3*aspect)),sweep=.521-.76*phase;
  const zoom=max(1,.704/aspect)*(H<420?1.29:1),f=zoom*(7.88+4.15*sin(phase*PI)+.83*(1-phase));
  const focus=x-dir*(1.306+(1-narrow)*(.865*sin(phase*PI)-.659*(1-phase)));
  camera.aspect=aspect;camera.updateProjectionMatrix();
  camera.position.set(focus+dir*f*sin(sweep),2.509+f*(.135+.09*cos(k*2*PI)),f*cos(sweep));
  camera.lookAt(focus,1.803+(H<420?.433:0),0);renderer.render(scene,camera)
 }
};
})();
;

// marsh-tracks.js
// Paw beacons, moon drops and the reed skiff Iona finds at the sluice.
window.makeMarshTracks=function(base,{batch,dynamic,look}){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x252041,sea=0x058a89,teal=0x0d635d,mint=0x74fff0,rose=0xff6a92,lemon=0xffd857,pale=0xfff9bc,brass=0xe09235;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const wild=[],finds=[];
 for(const {x,y:z} of marshTracks){
  const g=group(),b=group();
  disk(g,teal,0,.078,0,.478,.099);
  for(let j=0;j<8;j++){
   const a=j*PI/4,m=dot(g,j%2?sea:mint,.268*sin(a),.19,.268*cos(a),.128,.322,.139);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.881
  }
  dot(g,lemon,0,.243,0,.233);
  for(const [r,c,h] of [[.451,mint,.081],[.391,ink,.106]])disk(b,c,0,0,0,r,h).rotation.x=PI*.5;
  dot(b,mint,0,-.098,.081,.194,.144,.078);
  for(let j=-1;j<=1;j++)dot(b,mint,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
  wild.push({icon:asset(b,x,1.18,z),bed:asset(g,x,0,z)})
 }
 for(const item of lanternMarsh.caches){
  const g=group(),s=group();
  for(let j=0;j<4;j++)box(s,j%2?lemon:pale,0,0,0,.045,j%2?.287:.561,.045).rotation.z=j*.7854;
  mesh(g,gem,0x67ecfb,0,.096,0,.273,.438,.267);
  dot(g,0x3f83f8,0,-.105,0,.292,.306,.292);
  dot(g,pale,.117,.083,.185,.078,.127,.073);
  for(let j=0;j<7;j++){
   const a=PI*2*j/7,m=dot(g,j%2?rose:lemon,.235*sin(a),-.29,.235*cos(a),.092,.211,.117);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.96
  }
  finds.push({item,token:asset(g,item.x,1,item.y),spark:asset(s,item.x,.456,item.y)})
 }
 const skiff=group(),b=group(),wake=[];
 for(let j=-7;j<=7;j++){
  const x=j*.307,k=(j/7)**2,y=.065+k*k*.341,w=1.554-1.27*k;
  box(b,ink,x,y,0,.335,.274,w);box(b,0xae5141,x,y+.156,0,.3,.117,w+.026);
  for(const sign of [-1,1]){
   box(b,teal,x,y+.244,sign*w*.5,.354,.314,.103);
   box(b,brass,x,y+.414,sign*w*.5,.352,.045,.109)
  }
 }
 for(const i of [-1,1]){
  disk(b,ink,i*1.95,.845,0,.043,.923);
  dot(b,lemon,i*1.95,1.24,0,.156,.196,.154);disk(b,brass,i*1.95,1.428,0,.147,.051)
 }
 for(let j=0;j<16;j++){
  const r=dot(skiff,j%3?mint:pale,0,0,0,.194,.038,.092);wake.push(r)
 }
 skiff.add(batch(b));dynamic.add(skiff);
 let seeker,iona,skin;
 return (t,p,cam,film)=>{
  const gate=nextGate();
  wild.forEach(({icon,bed},i)=>{
   const pos=marshTracks[i];
   icon.visible=bed.visible=!film?.shot&&pos.x<gate&&abs(pos.x-cam.position.x)<32&&abs(pos.y-cam.position.z)<32;
   icon.position.y=1.14+.08*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  });
  for(const {item,token,spark} of finds){
   const d=distance(item,player),show=!film?.shot&&item.x<gate&&!p.roads.marsh.found.includes(item.n)&&d>0&&d<28,
    known=d<=4||lanternMarsh.marked(item);
   token.visible=show&&known;spark.visible=show&&!known;
   if(!show)continue;
   const m=known?token:spark;
   m.position.y=(known?.99:.544)+.092*sin(t*3+item.n);m.quaternion.copy(cam.quaternion);
   if(known)m.rotateY(.858*sin(t*1.82));else m.scale.setScalar(.749+.258*sin(t*4.26+item.n))
  }
  const ride=film?.ride;
  skiff.visible=!!ride;if(!ride)return;
  if(!iona){iona=window.GenPeople.makeNPC('iron_iona');skiff.add(iona);iona.scale.multiplyScalar(.87)}
  if(!seeker||skin!==look()){
   if(seeker)skiff.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);skiff.add(seeker);seeker.scale.multiplyScalar(.87)
  }
  skiff.position.set(ride.x,-.417+.036*sin(t*3),ride.z);skiff.rotation.y=ride.yaw;skiff.rotation.x=.041*sin(t*3.2);
  for(const [actor,i] of [[seeker,1],[iona,-1]]){
   actor.position.set(.619*i*ride.dir,.287,-.12*i);
   actor.rotation.y=-ride.dir*(1.571+.46*i);actor.userData.animate(t,0,t*4)
  }
  wake.forEach((m,i)=>{
   const a=(t*1.93+i*.313)%1;
   m.position.set((.57-a*4.56)*ride.dir,.023+.038*sin(i+t*6),(i%2?1:-1)*(.879+a*.767));
   m.scale.set(.54*(1-a),.064*(1-a),.106*(1-a))
  })
 }
};
;

// marsh-grove.js
// The 2D chart seeds the exact moorings, plant species and colours.
// Tall trees use the game's camera occlusion. Low plants share local meshes.
window.makeMarshGrove=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE;
 const {sin,cos,PI,floor,min,hypot}=Math,tau=PI*2;
 let seed=95127;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});

 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 function tile(x,z){
  const id=floor(x/22)+128*floor(z/22);
  if(!pieces.has(id))pieces.set(id,sheet());
  return pieces.get(id)
 }
 function tri(m,c,p,q,r){
  if(!paint.has(c))paint.set(c,new T.Color(c).toArray());
  const rgb=paint.get(c);
  m.v.push(...p,...q,...r);m.c.push(...rgb,...rgb,...rgb)
 }
 function quad(m,c,p,q,r,s){tri(m,c,p,q,r);tri(m,c,p,r,s)}
 function shape(sheets){
  const geometry=new T.BufferGeometry();
  for(const [attr,key] of [['position','v'],['color','c']]){
   const a=new Float32Array(sheets.reduce((n,s)=>n+s[key].length,0));
   let offset=0;
   for(const s of sheets){a.set(s[key],offset);offset+=s[key].length;s[key].length=0}
   geometry.setAttribute(attr,new T.BufferAttribute(a,3))
  }
  geometry.computeVertexNormals();
  return new T.Mesh(geometry,mat)
 }
 function mound(m,c,x,y,z,w,h,d,n=6,slant=0){
  const point=i=>[x+w*sin(i*tau/n),y,z+d*cos(i*tau/n)];
  const top=[x+slant,y+h,z];
  for(let i=0;i<n;i++)tri(m,c,point(i),point(i+1),top)
 }
 function rod(m,c,x,y,z,w,h,r=w,n=5){
  const end=(i,a)=>[x+(a?r:w)*sin(i*tau/n),y+a*h,z+(a?r:w)*cos(i*tau/n)];
  for(let i=0;i<n;i++)quad(m,c,end(i,0),end(i+1,0),end(i+1,1),end(i,1));
  for(let i=1;i<n-1;i++)tri(m,c,end(0,1),end(i,1),end(i+1,1))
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
 const ink=0x322341,bark=0x65324c,rust=0x9f4452,cedar=0xc66d52,gold=0xffb843,cream=0xfff6ac,peach=0xffbe80;
 const water=-.445,ice=0xaefcff,pink=0xff82b3;
 const swatches=[
  [0x194264,0x115968,0x138074,0x34ac7b,0x72eeaa],
  [0x342758,0x4e377d,0x714a9c,0xa974cd,0xffacdf],
  [0x432953,0x6c346f,0x9b438e,0xd65c98,0xff8bb5],
  [0x203862,0x124c79,0x197397,0x209fba,0x53f2e3]
 ];
 function willow(x,z,r,theme){
  const m=sheet(),p=swatches[theme],h=r*3.14;
  rod(m,bark,0,water-.04,0,r*.227,h*.8,r*.111,6);
  for(let i=0;i<5;i++){
   const a=i*tau/5,u=cos(a),v=sin(a);
   girder(m,[.71*u*r,water-.05,.71*v*r],[0,r*.53,0],.098*r,bark,rust);
   if(i<4)girder(m,[0,r*.86,0],[.79*u*r,h*.69,.79*v*r],.115*r,bark,rust)
  }
  // The crown tiers are offset to form scallops above the hanging leaves.
  function crown(a,b,c,w,k){
   const point=(i,h,q)=>[a+w*q*sin(i*tau/7),b+w*h,c+w*q*cos(i*tau/7)];
   for(let i=0;i<7;i++){
    const A=point(i,-.1,1),B=point(i+1,-.1,1),C=point(i,.39,.67),D=point(i+1,.39,.67);
    tri(m,p[0],B,A,point(0,-.55,0));quad(m,p[k],A,B,D,C);tri(m,p[k+1],C,D,point(0,.61,0))
   }
  }
  for(let j=0;j<4;j++){
   const a=j*PI/2;
   crown(cos(a)*.77*r,h*(.63+.091*random()),sin(a)*.77*r,.79*r,j%2+1)
  }
  crown(0,h*.875,0,1.12*r,2);
  for(let j=0;j<23;j++){
   const a=tau*j/23,u=cos(a),v=sin(a),l=r*(.78+random()*.99),d=r*(1+random()*.295),w=r*(.061+random()*.087);
   const tip=[d*u,h*.68-l,d*v],branch=(f,k)=>[u*d+k*v*w+f*.11,h*.68-f*l,v*d-k*u*w];
   quad(m,p[1+j%2],branch(0,-1),branch(0,1),branch(.51,.71),branch(.51,-.71));
   tri(m,p[2+j%2],branch(.51,-.71),branch(.51,.71),tip);
   if(j%3===1){
    const [a,b,c]=tip;
    mound(m,j%2?gold:p[4],a,b,c,.062,.133,.062,4);
    mound(m,j%2?cream:p[4],a,b,c,.062,-.112,.062,4)
   }
  }
  landmark(shape([m]),x,z,3.11*r,3.11*r,h*1.1)
 }
 function rush(m,x,z,r,k){
  const tip=k%2?pink:peach;
  for(let i=0;i<9;i++){
   const a=tau*i/9,dx=sin(a),dz=cos(a),l=.29+r*.14,tx=x+dx*l,tz=z+dz*l,h=water+(.46+random()*.46)*r;
   const u=x+dx*.17,v=z+dz*.17;
   tri(m,[0x16666d,0x22957a,0x33bf87][i%3],[u-dz*.083,water,v+dx*.083],[u+dz*.083,water,v-dx*.083],[tx,h,tz]);
   if(i===1||i===5){
    mound(m,tip,tx,h-.05,tz,.079,.25,.079,4);
    mound(m,cream,tx,h+.122,tz,.036,.135,.036,3)
   }
  }
 }
 function crystal(m,x,z,r){
  for(let j=-1;j<=1;j++){
   const a=x+j*.263*r,b=z+j*.13*r,h=r*(j?.48:.88),w=r*(j?.128:.188),s=j*r*.183;
   const p=(i,k)=>[a+s*k+w*sin(i*tau/5),water+k*h,b+w*cos(i*tau/5)];
   for(let i=0;i<5;i++){
    quad(m,[0x5b3c94,0x2267b2,0x1dabae,0x32ece0,0x3580b1][i],p(i,0),p(i+1,0),p(i+1,.76),p(i,.76));
    tri(m,i%2?ice:0x59dded,p(i,.76),p(i+1,.76),[a+s,water+h,b])
   }
  }
 }
 function fungus(m,x,z,r,k){
  const h=water+.71*r,w=.482*r,p=k===1||k===4?[0x4835a3,0x1dbaba,ice]:[0x812e75,0xe9458c,pink];
  rod(m,0xd796c3,x,water-.07,z,.161*r,r*.782,.083*r,5);
  const edge=(i,phase)=>[x+w*sin(i*tau/8)*(phase?.64:1),h+phase*r*.235,z+w*cos(i*tau/8)*(phase?.64:1)];
  for(let i=0;i<8;i++){
   tri(m,p[2],edge(i+1,0),edge(i,0),[x,h-r*.089,z]);
   quad(m,p[i%4===0?0:1],edge(i,0),edge(i+1,0),edge(i+1,1),edge(i,1));
   tri(m,p[2],edge(i,1),edge(i+1,1),[x,h+r*.289,z]);
   if(i%2===0){
    const [u,v,b]=edge(i,1);
    mound(m,cream,u,v,b,.055*r,.076*r,.055*r,4)
   }
  }
 }
 const vessels=[],sections=[];
 function boat(x,z){
  const m=sheet(),stripe=choice([0xff6985,0x25c5b4,0xf39149]);
  const line=[[-1.995,0,.73],[-1.28,.473,.454],[0,.525,.423],[1.26,.468,.49],[1.995,0,.807]];
  for(const sign of both){
   for(let i=0;i<4;i++){
    const point=(j,t)=>{const [u,v,h]=line[j];return [u*(.81+.19*t),-.16+(h+.16)*t,v*sign*(.68+.32*t)]};
    const ribbon=(c,a,b)=>quad(m,c,point(i,a),point(i+1,a),point(i+1,b),point(i,b));
    ribbon(rust,0,.41);ribbon(cedar,.41,.72);ribbon(stripe,.72,.87);ribbon(bark,.87,1);
    girder(m,point(i,1),point(i+1,1),.042,bark,peach)
   }
  }
  for(let i=0;i<4;i++){
   const floorPt=(j,k)=>[line[j][0]*.91,.187,line[j][1]*.86*k];
   quad(m,i%2?bark:rust,floorPt(i,-1),floorPt(i,1),floorPt(i+1,1),floorPt(i+1,-1))
  }
  for(const u of [-.93,0,.93])girder(m,[u,.399,-.466],[u,.399,.466],.119,bark,cedar,.051);
  girder(m,[-1.06,.505,-.35],[1.31,.554,.34],.042,cedar,peach);
  girder(m,[1.16,.555,.287],[1.68,.57,.445],.09,bark,rust,.044);
  rod(m,bark,-1.203,.386,0,.056,.531,.051,5);
  rod(m,ink,-1.203,.845,0,.116,.071,.156,6);
  rod(m,cream,-1.203,.911,0,.13,.293,.148,6);
  mound(m,0xed6258,-1.203,1.203,0,.211,.18,.211);
  const obj=shape([m]);obj.position.set(x,water,z);obj.name='Marsh skiff';
  dynamic.add(obj);vessels.push(obj)
 }
 for(const [u,v] of world.boats)boat((u-8)/16,(v-12)/16);
 const reservations=vessels.map(obj=>[obj.position.x,obj.position.z,1.84]);
 const nearTrain=(x,z)=> (x<7.6||x>152.4)&&z>44.4&&z<51.4;
 // Place broad roots first, then leave room between smaller water plants.
 const plants=[...world.foliage].sort((a,b)=>Number(a[2]!==0)-Number(b[2]!==0)||b[3]-a[3]);
 for(const [u,v,k,a,zone] of plants){
  const x=(u-8)/16,z=(v-12)/16;
  if(nearTrain(x,z))continue;
  const willowTree=k===0;
  const radius=willowTree?a/16*1.16:k===2?.48:.643;
  if(reservations.some(([b,c,r])=>(x-b)**2+(z-c)**2<(r+radius)**2))continue;
  if(willowTree){
   const r=a/16;
   if((x<6+r*1.6||x>154-r*1.6)&&z>46-r*1.6&&z<49.8+r*1.6)continue;
   willow(x,z,r,zone)
  }else{
   const m=tile(x,z);
   if(k===2)rush(m,x,z,.54+a/43,zone);
   else if(k===1&&zone===3||k===3&&zone!==5)crystal(m,x,z,min(1.66,(a+(k===1?8:0))/16));
   else fungus(m,x,z,min(1.37,a/16),zone)
  }
  reservations.push([x,z,radius])
 }
 for(const m of pieces.values()){
  const obj=shape([m]);obj.name='Marsh plants';obj.geometry.computeBoundingSphere();
  dynamic.add(obj);sections.push(obj)
 }
 pieces.clear();
 const frustum=new T.Frustum(),projection=new T.Matrix4();
 return (t,p,cam)=>{
  if(!cam?.matrixWorldInverse)return;
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const obj of sections){
   const s=obj.geometry.boundingSphere;
   obj.visible=frustum.intersectsSphere(s)&&cam.position.distanceToSquared(s.center)<(49+s.radius)**2
  }
  for(const obj of vessels){
   obj.visible=cam.position.distanceToSquared(obj.position)<48**2;
   if(!obj.visible)continue;
   const phase=t*1.49+obj.position.x;
   obj.position.y=water+.034*sin(phase);obj.rotation.x=.055*cos(phase);obj.rotation.z=.034*sin(phase*.88)
  }
 }
};
;

// fen-village.js
'use strict';
// The floating houses of Glassfen. Use the chart's walkable cells and
// expansion material map so unlocking the reed landing never shifts the bank.
window.makeGlassVillage=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{W,H,blocked,ground}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.011;
 let seed=56403;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 function tile(x,z){
  const id=floor(x/7)+128*floor(z/7);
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
 const ink=0x342143,bark=0x66304b,cedar=0x9f4951,peach=0xffbc76,gold=0xffab38;
 const pond=0x146b7f,seaFoam=0x47ffd6,pink=0xff6599,lemon=0xfff7a6,water=-.445;
 const moss=0x175c54,green=0x229e64,lime=0xc3fc88,blue=0x39c1e8,indigo=0x3b3172;
 const lilac=0xdb8dff,violet=0x934bd8,ice=0x8affff,light=0xfffbe2,sun=0xffd05c;
 const rose=0xc33569,marine=0x2471a1,wine=0x6f3557;
 const free=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&!blocked.has(x+','+z);
 const far=(x,z,r=1)=>{
  for(let i=floor(x-r);i<=x+r;i++)for(let j=floor(z-r);j<=z+r;j++)if(free(i,j))return false;
  return true
 };
 // Water brightens in bands over the shallows. Break up the reflections
 // with narrow silver crests and clusters of small flowering lilies.
 const waves=[0x17316a,0x124572,0x0a5b82,0x087d92,0x14948f,0x2bb6a8];
 const sea=sheet();
 // Short strips keep the distant horizon smooth in the software renderer.
 for(let x=-112;x<W+112;x+=16)for(let z=-112;z<H+112;z+=16){
  quad(sea,waves[0],[x,-.54,z],[x,-.54,z+16],[x+16,-.54,z+16],[x+16,-.54,z])
 }
 base.add(shape([sea]));
 function flower(m,x,y,z){
  const col=random()>.32?pink:0x8defff;
  for(let i=0;i<6;i++){
   const p=i=>[x+.18*sin(i*PI/3),y+.028,z+.18*cos(i*PI/3)];
   tri(m,i%2?col:0xffdbeb,p(i),p(i+1),[x+.28*sin((i+.5)*PI/3),y+.238,z+.28*cos((i+.5)*PI/3)])
  }
  mound(m,lemon,x,y+.014,z,.12,.239,.12,5)
 }
 for(let x=-12;x<W+12;x+=2)for(let z=-12;z<H+12;z+=2){
  const depth=free(x,z)?1:!far(x,z)?-10:-25;
  const v=sin(x*.17+z*.24)+cos(z*.54-x*.15);
  const shade=min(4,max(0,floor(2+v*.87+(depth>-21?.95:0)))),m=tile(x,z);
  const a=[x-1,water,z-1],b=[x-1,water,z+1],c=[x+1,water,z+1],d=[x+1,water,z-1];
  tri(m,waves[shade],a,b,c);tri(m,waves[shade+(random()<.32)],a,c,d);
  if(x<0||z<0||x>=W||z>=H||depth>0)continue;
  if(random()<.67){
   const i=x+1.45*random()-.72,j=z+1.45*random()-.72,r=.23+.7*random();
   tri(m,random()<.18?0x54d2cf:waves[5],[i-r,water+.008,j],[i,water+.009,j+.083],[i+r,water+.008,j])
  }
  if(depth>-16||random()>.16)continue;
  for(let k=0;k<4;k++){
   const i=x+random()*1.86-1,j=z+random()*1.73-1,r=.12+random()*.37,y=water+.019+k*.006;
   disk(m,choice([0x11636b,0x158380,0x199983]),i,y,j,r,r*.95,7);
   if(k===0&&random()<.49)flower(m,i,y,j)
  }
 }
 const updates=[];
 function animate(m,owner,x,y,z,fn,lit=false){
  const o=shape([m],lit);o.position.set(x,y,z);dynamic.add(o);
  updates.push((t,s,film,c,blue,p)=>{
   o.visible=owner?owner.visible:c.position.distanceToSquared(o.position)<1450;
   if(o.visible)fn(o,t,s,film,blue,p)
  });
  return o
 }
 const site=(m,...args)=>landmark(shape([m]),...args);
 function flat(m,c,x,y,z,w,d){
  const a=w*.5,b=d*.5;
  quad(m,c,[x-a,y,z-b],[x-a,y,z+b],[x+a,y,z+b],[x+a,y,z-b])
 }
 function wall(m,c,x,y,z,w,h){
  const a=w*.5,b=h*.5;
  quad(m,c,[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z])
 }
 function box(m,c,x,y,z,w,h,d,hi=c){girder(m,[x-w*.5,y,z],[x+w*.5,y,z],d*.5,c,hi,h*.5)}
 function dial(m,c,x,y,z,r,n=12){
  const point=i=>[x+r*cos(i*tau/n),y+r*sin(i*tau/n),z];
  for(let j=1;j<n-1;j++)tri(m,c,point(0),point(j),point(j+1))
 }
 function gem(m,c,x,y,z,r,h){
  mound(m,c,x,y,z,r,h*.5,r,5);mound(m,c,x,y,z,r,-h*.5,r,5)
 }
 function lotus(m,c,x,y,z,r,layers=2){
  for(let j=0;j<layers;j++){
   const n=8,ri=r*(1-.29*j),h=r*(.44+.265*j);
   for(let k=0;k<n;k++){
    const a=(k+.5*j)*tau/n,s=sin(a),w=cos(a);
    const at=(u,v,b)=>[x+(s*u+w*v)*ri,y+h*b,z+(w*u-s*v)*ri];
    const o=at(0,0,0),l=at(.55,-.226,.27),v=at(.55,0,.53),q=at(.55,.226,.27),top=at(1,0,1);
    const col=j?c===pink?0xffbae9:c===seaFoam?ice:light:c;
    quad(m,col,o,l,top,v);quad(m,j?col:c===pink?rose:c===seaFoam?blue:lilac,o,v,top,q)
   }
  }
  gem(m,sun,x,y+r*.31,z,r*.291,r*.48);
  gem(m,lemon,x,y+r*.477,z,r*.17,r*.27)
 }
 function lamp(m,x,z,k=lemon){
  rod(m,ink,x,-.56,z,.114,1.38,.105,6);
  rod(m,gold,x,.31,z,.125,.077,.125,6);
  rod(m,bark,x,.81,z,.218,.105,.154,6);
  rod(m,k,x,.908,z,.137,.316,.137,6);
  mound(m,cedar,x,1.213,z,.26,.174,.26);
  mound(m,sun,x,1.334,z,.071,.114,.071)
 }
 // Paired planks on the boardwalks and a carpet of green floating leaves in the garden.
 const wood=[0xb75b48,0xc96d51,0xd17c5c,0xcb6c51,0xd5855b],pads=[0x219678,0x1e8c73,0x26a57b,0x249f70];
 for(let x=0;x<W;x++)for(let z=0;z<H;z++){
  if(!free(x,z))continue;
  const m=tile(x,z),key=ground?.get(x+z*W),leaf=key==='leaf'||key==='garden';
  const vertical=free(x,z+2)&&free(x,z-2)&&!(free(x-2,z)&&free(x+2,z));
  if(leaf){
   flat(m,moss,x,0,z,1,1);
   disk(m,choice(pads),x,.012,z,.553,.514,8);
   flat(m,random()>.5?0x7cd372:0x5eca8a,x-.11,.016,z,.514,.056);
   if(random()>.72)disk(m,lime,x+.15,.019,z+.172,.075,.069,5)
  }else{
   flat(m,bark,x,0,z,1,1);
   for(const s of both){
    function plank(a,b,y,d,e,c){flat(m,c,x+(vertical?b:a),y,z+(vertical?a:b),vertical?e:d,vertical?d:e)}
    plank(.249*s,0,.016,.462,.982,choice(wood));
    if(random()>.42)plank(.249*s-.184,0,.021,.054,.981,peach);
    if(random()>.65)plank(.249*s,.36,.025,.068,.066,bark)
   }
  }
  const rim=leaf?0x68cf79:0xffa866;
  let open=0;
  for(const [u,v] of [[0,1],[0,-1],[1,0],[-1,0]]){
   if(free(x+u,z+v))continue;
   open++;
   const px=x+.5*u,pz=z+.5*v;
   const edge=(s,h)=>[px+v*s,h,pz-u*s];
   quad(m,leaf?moss:bark,edge(-.5,-.6),edge(.5,-.6),edge(.5,.042),edge(-.5,.042));
   flat(m,rim,px,.043,pz,u?.116:1.11,v?.116:1.11);
   if((x+2*z)%4===0){
    if(!leaf&&open===1&&(x+z)%3===1)lamp(m,px+.126*u,pz+.126*v,x%2?lemon:ice);
    else if(!leaf)rod(m,cedar,px,-.534,pz,.114,.761,.112,5);
    else if(random()>.54)flower(m,px+.136*u,.045,pz+.136*v)
   }
  }
 }
 // Brass medallion underneath the Keeper. The seed shares the spot in the chart.
 for(const [k,r,h] of [[ink,2.32,.04],[gold,2.23,.045],[pond,2.03,.05],[marine,1.83,.054]]){
  disk(tile(24,27),k,24,h,27,r,r,25)
 }
 for(let j=0;j<12;j++){
  const a=j*PI/6,u=(s,d)=>[24+sin(a+s)*d,.058,27+cos(a+s)*d];
  quad(tile(24,27),j%2?seaFoam:lime,u(0,.286),u(.193,1.14),u(.094,1.949),u(-.128,1.22))
 }
 disk(tile(24,27),sun,24,.062,27,.535,.535,10);
 // Floating homes have three curved roof courses, window boxes and a brass finial.
 const roofs=[[moss,green,lime],[indigo,violet,lilac],[pond,0x09aab8,ice],[wine,rose,pink]];

 const huts=[];
 function cottage(x,z,style,scale=1,home=false){
  huts.push([x,z]);
  const m=sheet(),[a,b,c]=roofs[style],s=scale;
  rod(m,moss,0,-.54,0,2.92,.233,3.033,12);
  disk(m,green,0,-.29,0,2.98,2.98,12);
  for(const j of both)for(const k of both)rod(m,bark,j*1.83,-.62,k*1.224,.179,1.33,.144,7);
  box(m,bark,0,.399,0,5.37,.384,3.59,0xc76b42);
  box(m,cedar,0,1.88,-.09,4.71,2.61,2.82);
  for(const j of both){
   for(const i of both)box(m,bark,2.31*j,1.88,-.09+i*1.39,.21,2.61,.21,peach);
   for(let i=0;i<2;i++){
    wall(m,bark,j*1.53,1.978,i?-1.51:1.33,1.201,1.612);
    wall(m,i?gold:home?a:sun,j*1.53,1.978,i?-1.53:1.36,1.048,1.38);
    wall(m,bark,j*1.53,1.978,i?-1.59:1.41,.09,1.4);
    wall(m,bark,j*1.53,1.99,i?-1.59:1.41,1.07,.099)
   }
   box(m,gold,j*1.53,1.17,1.464,1.33,.14,.333);
   box(m,lemon,j*2.37,2.02,0,.081,1.131,1.326);
   box(m,bark,j*2.425,2.02,0,.074,1.21,.106);
   box(m,bark,j*2.425,2.02,0,.074,.1,1.413)
  }
  wall(m,ink,0,1.37,1.333,1.26,1.58);dial(m,ink,0,2.14,1.333,.63);
  wall(m,wine,0,1.37,1.353,1.088,1.58);dial(m,wine,0,2.14,1.353,.544);
  wall(m,peach,0,1.622,1.367,.051,1.965);
  gem(m,sun,0,1.975,1.386,.242,.597);
  gem(m,b,.01,1.975,1.553,.113,.334);
  for(let j=0;j<4;j++)box(m,bark,0,.562-j*.131,1.702+j*.155,1.666+j*.193,.132,.214,peach);
  const ring=(y,r,tip,h,col)=>{
   const at=(i,v)=>{
    const angle=i*PI/8,k=cos(angle),q=sin(angle),d=v?tip:r;
    return [d*q,y+v*h-.279*d/3*Math.cos(angle*4),.696*d*k]
   };
   for(let j=0;j<16;j++)quad(m,j%4===2&&col===b?a:col,at(j,0),at(j+1,0),at(j+1,1),at(j,1))
  };
  for(const [r,r2,h,y] of [[3.146,1.88,.874,3.25],[2.078,1.05,.783,4.116],[1.194,.266,.789,4.886]]){
   ring(y-.17,r-.06,r,.17,a);ring(y-.015,r,r+.006,.061,c);ring(y+.045,r,r2,h,b)
  }
  rod(m,bark,0,5.553,0,.283,.217,.312,8);gem(m,sun,0,6.009,0,.266,.662);
  const object=shape([m]);object.scale.setScalar(s);
  const owner=landmark(object,x,z,6.01*s,4.345*s,6.41*s);
  if(!home)return;
  for(let j=0;j<2;j++){
   const side=j?1:-1;
   const glass=sheet();
   wall(glass,light,0,0,0,1.04,1.376);
   animate(glass,owner,x+1.53*side,1.978,z+1.375,(o,t,state,f,blue)=>{
    const game=f?.page==='window',solved=state.heart?.step>0;
    const response=game&&f.moveAge<.448&&f.last!==2;
    const note=response?f.last:(blue?1:0)^(floor(t*1.64)%4===1?1:0);
    const shine=solved||game&&(response||floor(t*1.64)%4!==3)&&note===j;
    const k=response&&f.wrong?pink:shine?blue?0x60fdff:0xffee81:blue?0x3e7ba9:0xd67642;
    if(o.userData.tint!==k){
     const rgb=new T.Color(k),a=o.geometry.attributes.color;
     for(let j=0;j<a.count;j++)a.setXYZ(j,rgb.r,rgb.g,rgb.b);
     a.needsUpdate=true;o.userData.tint=k
    }
   },true);
   const sparkle=sheet();
   for(let k=0;k<7;k++){
    const a=rand(tau);
    gem(sparkle,k%2?lemon:light,.64*sin(a),.81*cos(a),.464*sin(a*.732),.046+.047*random(),.125)
   }
   animate(sparkle,owner,x+side*1.53,1.975,z+2.078,(o,t,state,f,blue)=>{
    o.visible=!blue;o.rotation.z=t*.823*side;o.position.y=1.985+.174*sin(t*2.076+j)
   },true);
   for(let k=0;k<2;k++){
    const ripple=sheet();
    for(let n=0;n<22;n++){
     const at=(j,r)=>[sin(j*tau/22)*r,0,cos(j*tau/22)*r];
     quad(ripple,k?blue:ice,at(n,1),at(n+1,1),at(n+1,1.12),at(n,1.12))
    }
    animate(ripple,owner,x+side*1.67,.609+k*.005,z+1.715,(o,t,state,f,isBlue)=>{
     o.visible=isBlue;const q=(t*.93+j*.325+.5*k)%1;o.scale.set(.076+.83*q,1,.047+.36*q)
    },true)
   }
  }
 }
 function rand(size=1){return random()*size}
 for(const v of [[62,12.5,0,1,true],[54,11.035,1,.79],[76,9.155,2,.812],[86,9.1,3,.93],
   [63.76,41.197,2,.772],[19,49.79,3,.86],[47,51.932,1,.79],[73,65.409,0,.922],
   [18.204,17.86,2,.632],[29.796,17.86,1,.632],[1.961,19.446,1,.732],[46.019,19.028,0,.731],
   [2.249,26.865,2,.677],[45.751,27.016,1,.669],[15.575,33.312,1,.755],[32.425,33.312,0,.743]]){
  cottage(...v)
 }
 // The two bell caps ring independently. A seed pearl swings from the gills.
 function bell(x,east){
  const z=12.21,[shade,col,hi,rim]=east?[0x124e79,0x16a7b9,0x5eeccc,0xd9ffac]:[0x502683,0xbd47ad,0xfa82c9,0xffd0d2],m=sheet();
  rod(m,moss,0,-.524,0,2.577,.327,2.475,14);
  rod(m,green,0,-.312,0,2.482,.28,2.322,14);
  rod(m,shade,0,-.028,0,1.496,.42,1.366,12);
  rod(m,hi,0,.39,0,1.285,.088,1.271,12);
  rod(m,col,0,.475,0,1.274,.928,.541,12);
  rod(m,hi,0,1.4,0,.539,2.711,.47,12);
  for(let j=0;j<10;j++){
   const a=tau*j/10;
   girder(m,[1.605*sin(a),-.05,1.605*cos(a)],[.487*sin(a),1.721,.486*cos(a)],.097,shade,col,.108)
  }
  for(let j=0;j<5;j++){
   const y=[3.33,3.5,3.696,4.654,5.262,5.644][j],r=[2.987,3.114,3.089,2.452,1.351,.023][j];
   const t=[3.5,3.696,4.654,5.262,5.644][j],s=[3.114,3.089,2.452,1.351,.023][j];
   rod(m,[shade,rim,col,hi,rim][j],0,y,0,r,t-y,s,20)
  }
  for(let i=0;i<20;i++){
   const a=i*tau/20,h=2.74-.25*cos(i*2.7),u=sin(a),v=cos(a);
   girder(m,[.476*u,3.23,.476*v],[2.99*u,3.347,2.99*v],.074,col,rim,.091);
   rod(m,hi,u*2.708,h,v*2.708,.032,3.339-h,.032,5);
   gem(m,rim,u*2.708,h,v*2.708,.116,.332);
   const w=i%2===0?4.021:4.44,r=i%2===0?2.868:2.596;
   gem(m,rim,u*r,w,v*r,.142,.292)
  }
  for(const side of both){
   baseCap(m,side*2.689,1.506,1.01,!east);
   baseCap(m,side*3.53,1.585,.621,east)
  }
  const owner=site(m,x,z,7.49,5.51,5.72);
  const clapper=sheet();
  rod(clapper,sun,0,-1.025,0,.078,1.025,.078,7);
  for(const [col,r,d] of [[bark,.657,0],[sun,.604,.021],[pond,.49,.03],[indigo,.428,.04]])dial(clapper,col,0,-1.184,d,r,16);
  gem(clapper,ice,0,-1.184,.097,.213,.662);
  animate(clapper,owner,x,3.352,z+1.658,(o,t,s,f)=>{
   const ringing=f?.kind==='capSong'&&f.east===east;
   o.rotation.z=ringing?.513*sin(f.age*11.16)*max(0,1-f.age*.437):.047*sin(t*1.73)
  });
  const spark=sheet();
  for(let j=0;j<14;j++){
   const a=tau*j/14;gem(spark,j%3?lemon:light,2.532*sin(a),.61*cos(a*6),2.532*cos(a),.066,.247)
  }
  animate(spark,owner,x,2.52,z,(o,t,s,f)=>{
   o.visible=s.bells?.includes(east?'eastCap':'westCap');o.rotation.y=t*.41;
   o.position.y=2.59+.74*sin(t*1.37)
  },true)
 }
 function baseCap(m,x,z,h,cool){
  const r=.747*h;
  rod(m,moss,x,-.558,z,r,.28,r*1.34);
  rod(m,cool?ice:lilac,x,-.29,z,r*.308,h,r*.175);
  rod(m,cool?blue:violet,x,h-.29,z,r,h*.306,r*.768,8);
  mound(m,cool?seaFoam:pink,x,h,z,r*.787,h*.259,r*.787,8)
 }
 bell(8,false);bell(40,true);
 // The northern dock is closed by live glass until both caps have sounded.
 {
  const m=sheet(),z=11.2;
  rod(m,bark,0,-.5,0,1.32,.55,1.321,8);flat(m,gold,0,.056,0,1.9,1.66);
  for(let i=0;i<4;i++)box(m,cedar,0,.166-i*.054,1.037+i*.371,2.383,.134,.38,peach);
  const owner=site(m,24,z,6.51,3.91,4.06);
  const sail=sheet();
  for(let i=-5;i<=5;i++){
   const w=2.2-1.83*(i/5)**2,y=(i/5)**4*.356;
   box(sail,bark,i*.553,y,-.176,.571,.292,w);
   box(sail,0x168170,i*.553,y+.206,-.176,.581,.295,w+.11);
   box(sail,sun,i*.553,y+.36,-.176,.596,.074,w+.14)
  }
  rod(sail,bark,0,.262,-.363,.084,3.481,.073,6);
  gem(sail,sun,0,3.822,-.363,.175,.348);
  for(const side of both){
   const v=(i,j)=>[side*(.092+j*sin(i*PI/9)*1.762),3.715-.377*i,-.278+.743*sin(PI*j)*sin(i*PI/9)];
   for(let j=0;j<4;j++)for(let i=0;i<7;i++)quad(sail,[light,ice,seaFoam,0x12a5ac][j],v(i,j*.25),v(i,(j+1)*.25),v(i+1,(j+1)*.25),v(i+1,j*.25));
   girder(sail,[0,3.81,-.376],[2.648*side,.923,-.376],.038,peach);
   rod(sail,bark,side*2.65,.601,-.376,.049,.348);
   lotus(sail,pink,side*2.65,.876,-.376,.396)
  }
  animate(sail,owner,24,.062,z,(o,t)=>{o.position.y=.059+.043*sin(t*1.9);o.rotation.z=.031*sin(t*1.72)});
  for(const side of both){
   const reeds=sheet();
   for(let i=0;i<6;i++){
    const h=1.66+.624*cos(i*6.023-2.5)+.314*sin(i*1.63);
    mound(reeds,i%2?lilac:ice,(.156+.29*i)*side,0,0,.261,h,.184,6,side*(.218*i-.274))
   }
   animate(reeds,owner,24,-.33,13.192,(o,t,s)=>{
    const open=s.bells?.length===2;
    o.position.x=24+(open?1.986:0)*side;o.rotation.z=side*(open?-.468:.085)+.031*sin(t*.722)
   })
  }
 }
 // Lily Lodge.
 {
  const m=sheet();
  rod(m,moss,0,-.528,0,1.34,.481,1.431,9);disk(m,seaFoam,0,-.041,0,1.331,1.331,9);
  for(const d of both){
   rod(m,bark,d*1.068,-.528,-.214,.147,3.212,.142,8);
   for(let j=0;j<3;j++)rod(m,sun,d*1.068,.268+j,-.214,.176,.13,.176,8);
   flower(m,d*.906,.13,.663)
  }
  for(let j=0;j<4;j++)rod(m,j%2?0x1a8758:0x75da81,0,2.691+j*.203,0,1.858-j*.27,.263,1.503-j*.271,8);
  rod(m,gold,0,2.611,0,1.86,.085,1.856,8);
  for(const [c,r,z] of [[ink,1.05,.134],[gold,.986,.158],[rose,.863,.161]])dial(m,c,0,1.594,z,r,16);
  wall(m,light,0,1.594,.167,.386,1.275);wall(m,light,0,1.594,.172,1.275,.386);
  lotus(m,pink,0,3.479,0,.844);
  site(m,53,39,3.71,3.52,4.13)
 }
 // Unfolding bud and the reversed current in the organ reeds.
 {
  const m=sheet();
  rod(m,moss,0,-.52,0,2.315,.288,2.122,13);
  disk(m,green,0,-.21,0,2.04,2.044,13);rod(m,0x06958c,0,-.246,0,.193,2.921,.117,7);
  for(const s of both){
   lotus(m,seaFoam,s*1.662,-.206,.443,.803);lotus(m,lilac,s*1.188,-.201,-.502,.949);
   girder(m,[0,.848,0],[1.175*s,1.72,-.22],.112,moss,green,.169);
   mound(m,lime,s*1.246,1.732,-.306,.422,.653,.255,6,s*.458)
  }
  const owner=site(m,77,42.9,5.4,3.855,4.902);
  const bud=sheet();lotus(bud,pink,0,0,0,1.873,3);
  animate(bud,owner,77,2.559,42.9,(o,t,s,f)=>{
   const k=s.heart.step<2?0:f?.page==='entry'&&f.n===1?min(1,f.age):1;
   o.rotation.y=t*.139;o.scale.set(.314+.686*k,1.38-.38*k,.314+.686*k)
  });
  const pip=sheet();gem(pip,lime,0,0,0,.324,1.133);
  animate(pip,owner,77,3.666,42.9,(o,t,s,f)=>{
   o.visible=s.heart.step>=2;o.position.y=3.866+.216*sin(t*2.584)
  },true)
 }
 {
  const m=sheet();
  box(m,pond,0,-.283,0,4.883,.514,3.583,0x10aaa8);
  for(let j=-3;j<=3;j++){
   const x=.63*j,h=3.837-.566*abs(j);
   rod(m,0x178770,x,-.24,0,.241,h,.222,7);
   for(const d of [-.36,-.19])rod(m,sun,x,h+d,0,.254,.082,.254,7);
   disk(m,ink,x,h-.235,0,.165,.165,7);
   for(let k=0;k<3;k++)dial(m,moss,x,h-.648-k*.434,.237,.127,8)
  }
  for(const s of both)lotus(m,lilac,s*1.7,0,.95,.728);
  const owner=site(m,21,62,4.86,3.59,3.91);
  for(let j=0;j<3;j++){
   const sample=sheet(),c=[ice,lilac,lemon][j];
   for(let i=-3;i<=3;i++)dial(sample,c,i*.63,3.189-.566*abs(i)-j*.434,.265,.114,7);
   animate(sample,owner,21,0,62,(o,t,s,f)=>{o.visible=s.heart.step>2||!!(f?.checked&1<<j)},true);
   const thread=sheet();
   for(let i=0;i<5;i++)gem(thread,lilac,.073*sin(i*2),i*.26,0,.093,.305);
   animate(thread,owner,21,0,62.454,(o,t,s,f)=>{
    o.visible=s.heart.step>2||!!(f?.checked&2);
    o.position.y=(t*.926+j*.953)%2.914;o.position.x=21+.1*sin(t*3+j)
   },true)
  }
 }
 // Garden planter alongside Terra. Do not hide a Seeker standing on this tile.
 {
  const m=sheet();rod(m,bark,0,.031,0,.554,.185,.743,10);
  rod(m,gold,0,.213,0,.751,.069,.754,10);disk(m,pond,0,.29,0,.678,.678,10);
  rod(m,green,0,.272,0,.089,1.207,.084,6);
  for(const s of both)girder(m,[0,.681,0],[.669*s,1.194,0],.143,green,lime,.084);
  lotus(m,lilac,0,1.467,0,.956,3);
  const plant=shape([m]);plant.position.set(26,.06,27);dynamic.add(plant);
  updates.push((t,s,f,cam)=>{
   const q=f?.kind==='grow'?min(1,f.age*.8):1;
   plant.visible=s.plant==='fen'&&(typeof player==='undefined'||hypot(player.x-26,player.y-27)>.74||f?.shot);
   plant.scale.setScalar(q)
  })
 }
 // South platform. Glassfen's short railway continues on tidal piles.
 {
  const m=sheet();
  for(let i=0;i<13;i++)box(m,bark,0,-.179,.586*i-2.112,3.835,.286,.532,cedar);
  for(const s of both){
   box(m,indigo,s*.904,.017,1.47,.216,.163,7.26,0xbccbe6);
   for(let j=0;j<4;j++)rod(m,bark,1.432*s,-.531,j*1.77-.486,.255,.53);
   lamp(m,s*2.144,-2.238)
  }
  box(m,ink,0,.446,0,3.211,.65,3.76);
  box(m,bark,0,1.403,.056,2.681,1.994,3.216);
  box(m,0xbd343d,0,1.853,.056,2.702,1.203,3.257);
  box(m,sun,0,1.264,.056,2.723,.117,3.303);
  for(const s of both){
   for(let j=-1;j<=1;j++)box(m,lemon,1.357*s,1.991,j*.936,.065,.632,.672);
   box(m,sun,.65*s,1.928,-1.602,.807,.744,.111);
   box(m,lemon,.65*s,1.91,-1.666,.585,.572,.042);
   for(const z of [-1.162,1.065])box(m,ink,1.465*s,.35,z,.229,.714,.887)
  }
  box(m,indigo,0,2.606,0,3.256,.236,3.863);
  box(m,marine,0,2.774,0,2.974,.149,3.589);
  box(m,sun,0,.621,-1.956,3.243,.219,.248);
  box(m,rose,0,.402,-2.017,2.96,.204,.237);
  gem(m,gold,0,1.188,-1.85,.417,.695);
  gem(m,lemon,0,1.188,-2.046,.244,.411);
  site(m,24,37.866,4.23,4.15,2.92)
 }
 // A small lantern jetty points into the fog toward the next crossing.
 {
  const m=sheet();
  for(const s of both){
   rod(m,bark,0,-.537,s*.952,.092,2.389,.092,7);
   rod(m,sun,0,1.75,s*.952,.181,.233,.102);
   gem(m,lemon,0,2.155,s*.952,.13,.335)
  }
  box(m,moss,0,1.672,0,.158,.45,2.011);
  for(const j of [-1,0,1])for(const s of both)
   girder(m,[-.087,1.669,.376*j-.274],[-.087,1.669+.148*s,.376*j-.407],.036,gold,lemon);
  site(m,43.707,27.911,.46,2.33,2.46)
 }
 // Sunken mangroves and smaller cap colonies. Tall scenery always cuts away
 // with the walking camera. Clusters of lilies stay below the sight line.
 const noProps=[[24,12],[8,12],[40,12],[24,37],[53,39],[62,12],[77,43],[21,62]];
 function grove(x,z,height){
  const m=sheet();
  for(let j=0;j<6;j++){
   const a=j*tau/6;girder(m,[1.419*cos(a),-.492,1.419*sin(a)],[.217*cos(a),height*.451,.217*sin(a)],.23,bark,cedar)
  }
  rod(m,bark,0,.537,0,.373,height-.539,.243,7);
  for(let j=0;j<3;j++){
   const x=sin(j*2.11)*1.195,z=cos(j*2.11)*.984,y=height-.791*j,c=j%2?moss:pond;
   girder(m,[0,y*.665,0],[x,y,z],.2,bark);
   rod(m,c,x,y,z,2.079,.508,1.776,7);
   mound(m,j===1?green:0x199e92,x,y+.509,z,1.791,1.266,1.791,7);
   for(let k=0;k<5;k++){
    const a=k*tau/5,u=x+1.799*cos(a),v=z+1.799*sin(a),l=rand(2.11)+.741;
    mound(m,c,u,y,v,.153,-l,.135,4);
    if(!(j+k%2))gem(m,ice,u,y-l,v,.059,.146)
   }
  }
  site(m,x,z,5.7,5.7,height+1.78)
 }
 const places=[];
 for(let j=0;j<346;j++){
  const x=round(rand(W+28))-14,z=round(rand(H+23))-9;
  if(!far(x,z,3)||huts.some(([u,v])=>hypot(u-x,v-z)<4.96)||places.some(([u,v])=>hypot(x-u,z-v)<4.163)||noProps.some(([u,v])=>hypot(u-x,v-z)<6))continue;
  places.push([x,z]);
  if(j%3===0){
   const m=sheet();for(let i=-2;i<=2;i++)baseCap(m,i*.854,rand(1.6),rand(1.947)+.922,i%2===0);
   site(m,x,z,5.63,3.541,3.571)
  }else grove(x,z,4.95+rand(4.126))
 }
 for(let j=0;j<392;j++){
  const x=rand(W),z=rand(H);if(!far(x,z,1.523)||noProps.some(([u,v])=>hypot(u-x,v-z)<3.5))continue;
  const m=tile(x,z);
  for(let i=-2;i<=2;i++){
   if(j%3===0)mound(m,i%2?ice:lilac,x+i*.262,-.51,z,.203,rand(1.482)+.515,.183,4,i*.161);
   else mound(m,i%2?green:0x229f8f,x+i*.145,-.469,z,.106,.5+rand(.824),.102,4,i*.156)
  }
 }
 // Fireflies drift in world coordinates. One recycled swarm follows the
 // camera, with a small near exclusion so the motes never fill the view.
 const lights=sheet(),flies=[];
 for(let j=0;j<176;j++){
  const color=choice([lemon,0xffc142,0xdcff77,0x8ffff7]);
  const o=[0,0,0];quad(lights,color,o,o,o,o);
  flies.push([42*random(),42*random(),random()*tau,.019+.038*random()])
 }
 const glow=shape([lights],true),particles=glow.geometry.attributes.position;
 dynamic.add(glow);glow.frustumCulled=false;
 const wrap=u=>((u+21)%42+42)%42-21;
 function draw(t,cam){
  const {x,y,z}=cam.position,c=cam.matrixWorld.elements;
  glow.position.set(x,0,z);
  for(let i=0;i<flies.length;i++){
   const [a,b,s,w]=flies[i];
   const u=wrap(a-x+.72*sin(s+t)),v=wrap(b-z+.49*cos(1.33*t+s)),h=1.24+.71*sin(t*.67+s)+.55*cos(t+s*7);
   const r=(u*u+v*v+(h-y)**2<8?0:w)*(.83+.61*sin(t*2.28+s*4.61));
   const start=i*6;
   particles.setXYZ(start,u-c[0]*r,h,v-c[2]*r);
   particles.setXYZ(start+1,u,h+r*1.54,v);
   particles.setXYZ(start+2,u+c[0]*r,h,v+c[2]*r);
   particles.copyAt(start+3,particles,start);
   particles.copyAt(start+4,particles,start+2);
   particles.setXYZ(start+5,u,h-r*1.54,v)
  }
  particles.needsUpdate=true
 }
 const cells=new Map(),sections=[],frustum=new T.Frustum(),projection=new T.Matrix4();
 for(const [id,patch] of pieces){
  const j=floor((id+64)/128),i=id-128*j,k=floor(i/2)+64*floor(j/2);
  if(!cells.has(k))cells.set(k,[]);
  cells.get(k).push(patch)
 }
 for(const patches of cells.values()){
  if(!patches.some(q=>q.v.length))continue;
  const chunk=shape(patches);chunk.geometry.computeBoundingSphere();
  chunk.name='Boardwalk';dynamic.add(chunk);sections.push(chunk)
 }
 pieces.clear();cells.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const chunk of sections){
    const s=chunk.geometry.boundingSphere;
    chunk.visible=frustum.intersectsSphere(s)&&cam.position.distanceToSquared(s.center)<(65+s.radius)**2
   }
  }
  if(cam?.matrixWorld)draw(t,cam);

  const isBlue=(p.fen.heart?.glow||p.roads?.marsh?.glow)==='blue';
  for(const update of updates)update(t,p.fen,film,cam,isBlue,p)
 }
};
;

// fen-ruins.js
// Sunken Ruins. The Moon spring raises the causeway and three side crossings.
// The blocked cells in the intact and flooded charts remain authoritative.
window.makeGlassRuins=function(base,helper){
 'use strict';
 const {world,ruinsPair,batch,dynamic,landmark}=helper,[low,high]=ruinsPair,{W,H}=world;
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x211e3a,slate=0x3a3556,steel=0x646380,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,oak=0xb95837,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  pine=0x146554,leaf=0x4cac55,lime=0xaff075,teal=0x135c70,sea=0x19a9c1,ice=0x83f4e7;
 const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),mats=new Map(),tubes=new Map(),up=new T.Vector3(0,1,0);
 function group(p,x=0,y=0,z=0){const g=new T.Group();if(p)p.add(g);g.position.set(x,y,z);return g}
 function piece(g,geometry,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geometry,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...args)=>piece(g,cube,c,...args),orb=(g,c,...args)=>piece(g,ball,c,...args),gem=(g,c,...args)=>piece(g,cut,c,...args);
 function beam(g,c,x,y,z,u,v,w,r,d=r){
  const direction=new T.Vector3(u-x,v-y,w-z);
  const m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,direction.length(),d);
  m.quaternion.setFromUnitVectors(up,direction.normalize());return m
 }
 function tube(g,c,x,y,z,r,h,ratio=1,n=8){
  const k=ratio+'_'+n;if(!tubes.has(k))tubes.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return piece(g,tubes.get(k),c,x,y,z,r,h,r)
 }
 function disc(g,c,x,y,z,r,h=.05){return tube(g,c,x,y,z,r,h,1,12).rotateX(PI/2)}
 function animate(g,x,y,z,owner,fn){
  const m=batch(g);m.position.set(x,y,z);dynamic.add(m);
  updates.push((t,p,cam,film)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film)
  });
  return m
 }
 function lamp(g,x,y,z,r=.19,c=sun){
  tube(g,ink,x,y-r,z,r*1.35,.58*r);tube(g,c,x,y,z,r,1.66*r);
  tube(g,teal,x,y+1.071*r,z,1.47*r,.95*r,.38);gem(g,gold,x,y+r*1.67,z,r*.42)
 }
 const plum=0x382550,rose=0xff65ab,mauve=0x973f80,azure=0x37e6ff,mint=0x72ffb0;
 function rim(g,c,x,y,z,r,s=.09,n=16){
  for(let i=0;i<n;i++){const a=tau*i/n,b=tau*(i+1)/n;
   beam(g,c,x+r*cos(a),y+r*sin(a),z,x+r*cos(b),y+r*sin(b),z,s)}
 }
 function sparkle(g,x,y,z,r,c=sun){
  gem(g,c,x,y,z,r*.35,r,r*.35);gem(g,c,x,y,z,r*.79,r*.23,r*.26)
 }
 const violet=0xa375fc,lav=0xe3c1ff,indigo=0x434777,deep=0x162c50,fern=0x318370,turq=0x22dfc8,
  mal=0x2b726e,grey=0x579790,chalk=0x98c59c,sky=0x75bcfa,grape=0x5b488a;
 let seed=73517;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(random()*a.length)],turn=x=>max(0,min(1,x)),ease=x=>turn(x)**2*(3-2*turn(x));
 const open=(p,f)=>p.best[2]?(f?.kind==='springWon'&&f.opened?ease(f.age*.75):1):0;
 const blocked=(w,x,z)=>x<0||z<0||x>=W||z>=H||w.blocked.has(x+','+z);
 const clear=(x,z,r=.65,d=r)=>{
  for(let j=Math.ceil(z-d-.475);j<=z+d+.475;j++)for(let i=Math.ceil(x-r-.475);i<=x+r+.475;i++)if(!blocked(high,i,j))return false;
  return true
 };
 const floorMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),paints=new Map(),chunks=new Map();
 function loc(x,z){
  const id=Math.floor(x/12)+128*Math.floor(z/12);
  if(!chunks.has(id))chunks.set(id,{v:[],c:[]});
  return chunks.get(id)
 }
 function tri(g,c,a,b,d){
  if(!paints.has(c))paints.set(c,new T.Color(c).toArray());
  const p=paints.get(c);g.v.push(...a,...b,...d);g.c.push(...p,...p,...p)
 }
 function quad(g,c,a,b,d,e){tri(g,c,a,b,d);tri(g,c,a,d,e)}
 function flat(g,c,x,y,z,w,d){
  quad(g,c,[x-w,y,z-d],[x-w,y,z+d],[x+w,y,z+d],[x+w,y,z-d])
 }
 function diamond(g,c,x,y,z,w,d=w){
  quad(g,c,[x,y,z-d],[x-w,y,z],[x,y,z+d],[x+w,y,z])
 }
 function face(g,c,x,y,z,w,d,h){
  for(const s of both){
   quad(g,c,[x+s*w,y,z-d],[x+s*w,y-h,z-d],[x+s*w,y-h,z+d],[x+s*w,y,z+d]);
   quad(g,c,[x-w,y,z+s*d],[x-w,y-h,z+s*d],[x+w,y-h,z+s*d],[x+w,y,z+s*d])
  }
 }
 const palettes=[0x427877,0x417573,0x477c75,0x4d8077,0x548a7b],paving=[0x456178,0x445873,0x495f79,0x4c697e];
 const vertical=(x,z)=>x>=54&&x<=57&&z>=21&&z<=27;
 // Individual tile tops are separate from submerged seams and side facings.
 const rise=Array.from({length:10},()=>({v:[],c:[]}));
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  if(blocked(high,x,z))continue;
  if(blocked(low,x,z)){
   const gap=z<18?turn((17-z)/10):random(),g=rise[Math.floor(gap*9)];
   const w=x===19&&z>=8&&z<=17?.897:.49;
   face(g,teal,x,.01,z,w,.49,.62);flat(g,grey,x,.01,z,w,.49);
   flat(g,mal,x,.014,z,w-.112,.389);diamond(g,ice,x,.022,z,.193);
   if(w>.6)for(const s of both)diamond(g,mint,x+.56*s,.024,z,.115);
   continue
  }
  const g=loc(x,z),kind=low.ground.get(x+W*z),board=kind==='wood'||(!kind&&(z>27||z>19&&z<23&&(x>=12&&x<15||x>=24&&x<27)));
  const c=board?wood:kind==='rock'?indigo:teal;
  flat(g,c,x,-.016,z,.5,.5);
  if(board){
   for(let i=-1;i<2;i++){
    const v=vertical(x,z)||z>27&&x>=17&&x<=21;
    flat(g,pick([0x9c5a4f,0xab6456,0xb07354]),x+(v?0:i/3),.014,z+(v?i/3:0),v?.49:.155,v?.155:.49)
   }
  }else{
   flat(g,pick(kind==='rock'?paving:palettes),x,.011,z,.487,.484);
   if(random()<.24)tri(g,mal,[x-.44,.015,z-.42],[x-.44,.015,z-.144],[x-.1,.015,z-.42])
  }
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   if(!blocked(low,x+a,z+b))continue;
   const u=x+a*.5,v=z+b*.5;
   quad(g,c,[u+b*.5,-.64,v-a*.5],[u-b*.5,-.64,v+a*.5],[u-b*.5,.02,v+a*.5],[u+b*.5,.02,v-a*.5]);
   const lip=(d,y)=>[u+a*.014+b*d,y,v+b*.014-a*d];
   quad(g,board?oak:mal,lip(.5,-.19),lip(-.5,-.19),lip(-.5,-.01),lip(.5,-.01));
   flat(g,board?honey:kind==='rock'?0x81a1ba:chalk,x+a*.402,.031,z+b*.402,a?.098:.489,b?.098:.489);
   if((x+z)%4===0&&blocked(high,x+a,z+b)&&!(x===19&&z===29)&&!(x===68&&z===12)){
    const q=x+a*.61,r=z+b*.61;
    face(g,teal,q,.59,r,.136,.136,1.164);flat(g,ice,q,.605,r,.155,.155);
    flat(g,ink,q,.665,r,.12,.12);diamond(g,sun,q,.68,r,.09)
   }
  }
 }
 // Metallic inlays on the plazas help distinguish the exits from dead ends.
 for(const [x,z] of [[7,21],[31,21],[19,22],[47,19],[73,30],[52,51],[20,49],[34,41],[43,61],[56,11],[64,27],[6,40],[12,58],[73,54],[76,13]]){
  const g=loc(x,z);
  for(let i=0;i<8;i++){
   const a=tau*i/8,point=(r,phi=a)=>[x+cos(phi)*r,.045,z+sin(phi)*r];
   quad(g,teal,point(1.93),point(2.06),point(2.06,a+.786),point(1.93,a+.786));
   quad(g,i%2?gold:ice,point(.4),point(1,a-.2),point(1.718),point(1,a+.2))
  }
  diamond(g,ink,x,.046,z,.49);diamond(g,ice,x,.048,z,.35)
 }
 function finish(g){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.v,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.c,3));
  geo.computeVertexNormals();geo.computeBoundingSphere();
  const m=new T.Mesh(geo,floorMat);dynamic.add(m);return m
 }
 for(const g of chunks.values())finish(g);
 rise.forEach((g,i)=>{
  if(!g.v.length)return;
  const m=finish(g);updates.push((t,p,cam,f)=>{
   const a=ease(1.96*open(p,f)-i*.106);
   m.visible=a>0;m.position.y=(a-1)*.84
  })
 });
 // A two-colour current runs between the islands. The tide cools from violet
 // to cyan when the three springs are linked.
 const water=new T.Mesh(new T.PlaneGeometry(290,280),new T.MeshLambertMaterial({color:0x432772}));
 water.rotation.x=-PI/2;water.position.set(41,-.445,34);dynamic.add(water);
 const dusk=new T.Color(0x412873),day=new T.Color(0x126782);
 updates.push((t,p,cam,f)=>water.material.color.copy(dusk).lerp(day,open(p,f)));
 const glow={v:[],c:[]},colors=[0xa475fe,0x61d2dc,0x849ac4,0x375077,0x6586e1];
 for(let j=0;j<1920;j++){
  const x=random()*106-11,z=random()*94-13,r=random()*.61+.086;
  if(blocked(low,Math.round(x),Math.round(z)))diamond(glow,pick(colors),x,-.428,z,r,.04)
 }
 const glints=finish(glow);
 updates.push(t=>{glints.position.x=.49*sin(.565*t);glints.position.z=.23*cos(.77*t)});
 const reeds={v:[],c:[]};
 for(let j=0;j<630;j++){
  const x=random()*(W+6)-3,z=random()*(H+6)-3,r=.25+random()*.611;
  if(!clear(x,z,r))continue;
  const y=-.406+random()*.027;
  for(let i=0;i<7;i++){
   const edge=i=>[x+r*sin(i*PI/4),y,z+r*cos(i*PI/4)];
   tri(reeds,i%3?0x247b75:0x3c9785,[x,y,z],edge(i),edge(i+1))
  }
  if(j%4)continue;
  for(let i=0;i<7;i++){
   const a=tau*i/7,v=.412;
   tri(reeds,i%2?rose:lav,[x,y,z],[x+r*.45*sin(a-v),y+.27,z+r*.45*cos(a-v)],[x+r*.36*sin(a+v),y+.48,z+r*.36*cos(a+v)])
  }
  diamond(reeds,sun,x,y+.341,z,.105)
 }
 finish(reeds);
 function vine(g,x,y,z,len){
  beam(g,pine,x,y,z,x-.081,y-len,z,.06);
  for(let j=0;j<len/.294;j++){
   const s=j%2?1:-1;
   gem(g,j%3?leaf:lime,x-.035+s*.081,y-.224-j*.294,z+.026,.102,.221,.073).rotation.z=.631*s
  }
 }
 function pillar(g,x,z,h,r=.63,leafy=true){
  box(g,deep,x,h*.5-.26,z,r*1.53,h+.475,r*1.53);
  for(let i=0;i<3;i++)box(g,i===1?slate:mal,x+(i-1)*r*.534,h*.5-.145,z+.09*r,r*.45,h+.183,r*1.565);
  for(const [y,s,c] of [[.16,1.99,teal],[h-.51,1.772,grey],[h-.29,1.905,gold],[h-.12,2.113,mal],[h+.036,1.931,chalk]]){
   box(g,c,x,y,z,r*s,.173,r*s)
  }
  gem(g,ice,x,h-.934,z+.943*r,r*.245,.372,r*.183);
  if(leafy)vine(g,x+r*.63,h+.089,z+r*1.04,min(h-.136,1+random()*1.57))
 }
 function cap(g,x,y,z,r,c){
  tube(g,lav,x,y+r*.56,z,.23*r,1.13*r,.69,6);
  tube(g,ivory,x,y+r*1.08,z,.779*r,r*.25,1.13,7);
  tube(g,c,x,y+r*1.516,z,r,.717*r,.26,7);
  gem(g,ivory,x+r*.346,y+r*1.494,z+r*.517,.126*r,.122*r,.122*r)
 }
 function blossom(g,x,y,z,r,c=rose){
  for(let j=0;j<7;j++){
   const a=tau*j/7;
   const petal=gem(g,j%2?c:lav,x+r*sin(a)*.536,y+.341*r,z+r*cos(a)*.536,r*.253,r*.62,r*.258);
   petal.rotation.order='YXZ';petal.rotation.y=a;petal.rotation.x=.948
  }
  orb(g,sun,x,y+.39*r,z,r*.338,.31*r,.338*r)
 }
 function crystal(g,x,y,z,r,c=ice){
  for(let j=-1;j<=1;j++){
   const h=(j?.416:.702)*r;
   gem(g,j?sky:c,x+.271*j*r,y+h*.747,z+.13*j,.187*r,h,.172*r).rotation.z=-j*.381
  }
 }
 function plinth(g,w,d,y=.27){
  box(g,deep,0,y*.5-.23,0,w,y+.46,d);
  box(g,mal,0,y-.11,0,w+.10,.227,d+.14);
  box(g,chalk,0,y+.014,0,w-.072,.072,d-.053);
  box(g,grey,0,y+.053,0,w-.245,.038,d-.226)
 }
 const runes=(g,x,y,z,k,r,c)=>{
  for(let j=0;j<k;j++){
   const a=tau*j/k;
   gem(g,j%2?c:gold,x+r*cos(a),y+r*sin(a),z,.075,.137,.084).rotation.z=a-PI/2
  }
 };
 // The entry jetty and twin lanterns point back toward Glassfen.
 {
  const x=19,z=30.76;
  const g=group(),skiff=group();
  for(const s of both){
   pillar(g,2.915*s,-1.914,1.86,.455,false);
   lamp(g,2.915*s,2.296,-1.914,.246);
   beam(g,gold,2.851*s,1.291,-1.888,2.159*s,.551,0,.055)
  }
  for(let i=-7;i<=7;i++){
   const a=i*.357,k=(i/7)**2,y=.155+k*k*.24,w=1.519-k*1.24;
   box(skiff,wood,a,y,0,.366,.377,w);
   box(skiff,honey,a,y+.161,0,.33,.131,w);
   for(const s of both){
    box(skiff,teal,a,y+.248,w*s*.49,.373,.381,.13);
    box(skiff,gold,a,y+.422,w*s*.49,.37,.071,.132)
   }
  }
  for(const s of both){
   box(skiff,wood,s*.829,.573,0,.306,.08,1.375);
   gem(skiff,lav,s*2.431,1.041,0,.214,.316,.189)
  }
  const m=landmark(g,x,z,6.8,5.45,2.8);
  // The tether is part of the jetty, even when its lanterns are cut away.
  for(const s of both)beam(base,gold,x+2.26*s,.21,z-.036,x+1.87*s,.086,z-1.232,.063);
  animate(skiff,x,-.325,z,m,(o,t)=>{o.rotation.x=.041*sin(t*2.1);o.position.y=-.325+.063*sin(t*1.78)})
 }
 // The compass occupies a gap in the eastern paving. Retrieving it exposes
 // the water in the same notch, without changing collision.
 {
  const g=group(),needle=group();
  for(const [c,r,z] of [[wood,.754,0],[gold,.687,.09],[ink,.561,.163],[teal,.497,.19]])disc(g,c,0,0,z,r,.117);
  for(let i=0;i<8;i++)box(g,ivory,.433*sin(i*.785),.433*cos(i*.785),.27,.03,i%2?.058:.123,.025).rotation.z=-i*.785;
  for(const s of both)gem(needle,s===1?rose:white,0,s*.205,0,.087,.252,.058);
  orb(needle,sun,0,0,.041,.092);
  rim(g,gold,0,.815,0,.153,.082,10);sparkle(g,.504,.51,.132,.164,white);
  animate(g,30,1.035,23,null,(o,t,p,f)=>{o.visible=!p.compass&&!f?.shot;o.position.y=1.035+.085*sin(2.48*t)});
  animate(needle,30,1.035,23.286,null,(o,t,p,f)=>{o.visible=!p.compass&&!f?.shot;o.position.y=1.035+.085*sin(2.48*t);o.rotation.z=2.7*t})
 }
 // Spring guardians. One carven frog per pool, each with its own seal.
 // As the Moon channel opens, its fountain slides off the new walkway.
 for(const [id,x,z,mark] of [[0,7,13.01,sun],[1,31,13.01,mint],[2,19,14.93,rose]]){
  const moon=id===2,g=group(),jet=group(),pulse=group(),spark=group(),trim=group();
  plinth(g,5.031,3.92);
  for(const s of both){
   orb(g,teal,1.736*s,1.04,-.372,.896,.811,1.135);
   orb(g,grey,1.779*s,1.07,.091,.781,.767,.961);
   orb(g,mal,1.129*s,1.497,.638,.44,1.178,.389).rotation.z=s*.29;
   for(let k=-1;k<=1;k++)orb(g,chalk,s*(1.558+.263*k),.546,1.138-abs(k)*.109,.194,.197,.411)
  }
  orb(g,teal,0,1.649,-.42,1.817,1.599,1.251);
  orb(g,chalk,0,1.241,.461,1.368,.952,.853);
  orb(g,grey,0,2.993,-.114,2.38,1.4,1.681);
  orb(g,mal,0,2.379,.454,1.846,.806,1.151);
  orb(g,chalk,0,2.083,.638,1.501,.53,.926);
  for(const s of both){
   const u=s*1.234;
   orb(g,mal,u,3.906,-.057,.921,.973,.827);
   orb(g,grey,u,3.951,.352,.89,.876,.736);
   for(const [c,r,h] of [[teal,.692,.83],[gold,.577,.905],[deep,.479,.993]])disc(g,c,u,4.007,h,r,.157);
   disc(g,mark,u,4.007,1.104,.361,.11);
   orb(g,ink,u,4.005,1.169,.21,.311,.073);
   orb(g,white,u-.078,4.114,1.22,.076);
   box(g,teal,.352*s,2.996,1.53,.146,.093,.101).rotation.z=-s*.272;
   for(let n=0;n<3;n++)gem(g,mark,s*(1.244+.234*n),2.659+.103*n,1.26-.161*n,.147,.071,.095)
  }
  box(g,teal,0,2.431,1.512,2.16,.393,.256);
  box(g,ink,0,2.438,1.624,1.954,.235,.162);
  box(g,gold,0,2.218,1.682,1.012,.087,.272);
  gem(g,teal,0,3.687,1.374,.434,.683,.278);gem(g,gold,0,3.681,1.464,.341,.596,.231);
  gem(g,mark,0,3.681,1.562,.235,.47,.18);
  tube(g,deep,0,.669,1.575,1.171,.457,1,12).scale.z=.731;
  tube(g,gold,0,.898,1.575,1.216,.154,1,12).scale.z=.732;
  tube(g,0x4e46a4,0,.984,1.575,1.122,.053,1,12).scale.z=.689;
  for(let j=0;j<=id;j++)blossom(g,(j-id/2)*.613,1.031,1.955,.264,mark);
  if(!moon){
   for(const s of both){
    pillar(trim,3.443*s,.37,4.23,.622);cap(trim,3.443*s,4.359,.37,.736,s<0?lav:rose);
    lamp(trim,3.48*s,1.358,1.241,.261)
   }
   landmark(trim,x,z,8.7,3.46,5.83)
  }
  for(const s of both)lamp(g,s*2.163,.942,1.45,.155,mark);
  const m=landmark(g,x,z,5.39,4.86,5.48);
  updates.push((t,p,cam,f)=>{m.position.x=moon?-3.818*open(p,f):0});
  tube(jet,azure,0,1.015,1.575,1.139,.055,1,12).scale.z=.688;
  for(let i=-2;i<=2;i++){
   const u=i*.098;
   beam(jet,i===0?white:i%2?sky:ice,u,2.439,1.706,u,2.153,1.973,.115);
   beam(jet,i%2?turq:ice,u,2.153,1.973,u,1.047,2.108,.109)
  }
  for(const s of both){
   disc(jet,ice,s*1.234,4.007,1.116,.381,.074);
   for(let j=0;j<4;j++)orb(jet,white,s*(.095+.18*j),1.088,2.12-.032*j,.151,.099,.107)
  }
  for(let i=0;i<11;i++)orb(pulse,i%2?white:ice,.099*i-.495,.049*cos(i*3)+.167*sin(2.77*i),.091*sin(i*2),.042,.081,.071);
  sparkle(spark,0,0,0,.386,ivory);rim(spark,gold,0,0,0,.561,.051,10);
  const on=(p,f)=>p.best[id]>0&&(f?.kind!=='springWon'||f.id!==id||f.age>.16);
  animate(jet,x,0,z,m,(q,t,p,f)=>{q.visible=on(p,f);q.position.x=x+m.position.x});
  animate(pulse,x,1.317,z+2.106,m,(q,t,p,f)=>{q.visible=on(p,f);q.position.x=x+m.position.x;q.position.y=1.268+.18*sin(t*6);q.rotation.z=.112*cos(t*5)});
  animate(spark,x,3.69,z+1.82,m,(q,t,p,f)=>{q.visible=on(p,f);q.position.x=x+m.position.x;q.rotation.z=.726*t;q.scale.setScalar(.811+.084*sin(t*4))})
 }
 // The sanctum lintel rises over a submerged staircase.
 {
  const g=group(),shutters=[],shine=group();
  plinth(g,12.944,4);
  for(const s of both){
   for(let j=0;j<3;j++){
    const h=6.672-j*.819,u=3.066+j*1.287;
    pillar(g,s*u,0,h,.747);
    crystal(g,s*u,h+.17,0,1.267,j===1?rose:mint);
    if(j)lamp(g,s*u,1.721,1.008,.277)
   }
   box(g,indigo,s*4.357,2.837,-.413,4.64,5.315,1);
   const door=group();
   box(door,teal,0,2.644,0,2.762,5.332,.58);
   for(let i=-1;i<2;i++)box(door,mal,i*.861,2.568,.291,.798,4.781,.227);
   for(let j=0;j<5;j++)gem(door,j%2?gold:violet,.549*-s,1+j*.88,.45,.132,.238,.104);
   shutters.push([s,door])
  }
  for(let i=0;i<5;i++){
   const y=5.525+i*.442,w=8.44-i*1.147;
   box(g,i%2?mal:grey,0,y,.083,w,.486,2.1);
   box(g,i%2?gold:teal,0,y+.221,.079,w+.29,.105,2.293)
  }
  for(let j=0;j<6;j++)box(g,j%2?mal:grey,0,.312-j*.068,1.47+.221*j,6.104+j*.299,.084,.299);
  for(let j=0;j<5;j++)box(g,j%2?mal:grey,0,-.12-j*.075,.11,14.15+j*.545,.092,3.93+j*.455);
  box(g,ink,0,2.778,-.622,5.312,5.351,.193);
  disc(g,teal,0,6.282,1.187,1.278,.364);rim(g,gold,0,6.282,1.415,1.129,.113);
  blossom(g,0,7.629,0,1.452);gem(g,mint,0,8.481,0,.39,.908,.419);
  const m=landmark(g,19,3.136,16.27,5,9.67);
  for(const [s,door] of shutters)animate(door,19,0,3.16,m,(o,t,p,f)=>{o.position.x=19+s*(1.386+open(p,f)*2.585)});
  for(let i=0;i<3;i++){
   const gemset=group();gem(gemset,[sun,mint,rose][i],0,0,0,.243,.379,.188);
   animate(gemset,19+.625*(i-1),6.337,4.564,m,(o,t,p)=>{o.visible=!!p.best[i];o.position.y=6.337+.061*sin(t*2.41+i)})
  }
  box(shine,teal,0,2.452,-.136,4.959,5.017,.171);
  for(let i=-2;i<=2;i++)for(const sign of both){
   const a=sign*(.849+i*.343);
   beam(shine,i%2?turq:ice,0,5,.052,a,2.465,.052,.058);
   beam(shine,i%2?turq:ice,0,0,.052,a,2.465,.052,.058)
  }
  for(let j=0;j<7;j++){
   const a=tau*j/7;
   gem(shine,j%2?ice:white,.55*sin(a),2.465+.55*cos(a),.145,.119,.584,.074).rotation.z=-a
  }
  disc(shine,gold,0,2.465,.239,.31,.113);disc(shine,sun,0,2.465,.298,.226,.099);
  animate(shine,19,.45,2.86,m,(o,t,p,f)=>{o.visible=open(p,f)>.16;o.scale.x=.966+.032*sin(t*1.77)})
 }
 // Floodgate. Its four physical level marks follow the player's choices.
 // The low notch is white to match the single correct latch position.
 {
  const x=68,z=9.6,g=group(),flow=group(),level=group(),tracks=group();
  plinth(g,4.994,3.52);
  box(g,teal,0,2.469,-.915,3.6,4.602,.817);
  box(g,deep,0,2.39,-.475,2.567,4.29,.107);
  for(const s of both){
   const h=4.846+.222*s;
   pillar(g,1.938*s,0,h,.555);
   crystal(g,1.938*s,h+.142,0,.947,violet);
   lamp(g,1.965*s,1.241,.827,.227);
   for(let j=0;j<4;j++){
    const u=s*(1.886-j*.329),v=4.631+.143*j;
    box(g,mal,u,v,0,.36,.536,1.299);
    box(g,gold,u,v-.219,.039,.392,.093,1.402)
   }
   beam(g,honey,s*1.293,.437,.71,s*1.293,4.615,.71,.079);
   box(g,ink,s*1.526,2.517,.729,.362,3.755,.125)
  }
  for(let j=1;j<=4;j++){
   const h=.612+.857*j;
   for(const s of both)box(g,j===1?white:gold,s*1.422,h,.826,j===1?.79:.395,j===1?.16:.093,.131)
  }
  gem(g,gold,0,4.986,.344,.414,.61,.367);
  gem(g,sun,0,4.986,.574,.188,.352,.198);
  box(g,indigo,0,.433,.54,3.713,.164,2.142);
  box(flow,sea,0,.5,.068,2.414,1,1.034);
  for(let j=-2;j<=2;j++)box(flow,j%2?azure:sky,.413*j,.522,.604,.058,.731,.035);
  box(level,ice,0,.015,.096,2.479,.109,1.076);
  box(level,white,0,.041,.607,2.337,.046,.095);
  for(let j=-2;j<=2;j++)diamondStep(level,j*.423,.081,.072);
  function diamondStep(b,u,v,a){gem(b,sun,u,v,a,.113,.042,.165)}
  for(let j=0;j<3;j++){
   const u=(j%2?.377:-.377)+(j-1)*.153;
   orb(tracks,ink,u,.019,0,.144,.209,.035);
   for(let k=-1;k<=1;k++)orb(tracks,ink,u+.116*k,.294-.044*abs(k),0,.047,.069,.033);
   tracks.children.slice(-4).forEach(o=>o.position.y+=j*.724)
  }
  beam(tracks,wood,.888,-.195,.026,.859,1.737,.026,.093);
  for(let i=-1;i<=1;i++)box(tracks,grey,i*.75,.852,-.092,.733,2.573,.125);
  const m=landmark(g,x,z,5.3,3.85,6.4);
  function waterline(p,f){
   if(p.heart.step>3)return 1;
   if(f?.page!=='flood')return 4;
   if(f.last===1||f.moveAge>.4||!twitch(f))return f.level;
   const last=f.last===0?min(4,f.level+2):max(0,f.level-1);
   return last+(f.level-last)*ease(f.moveAge/.4)
  }
  const twitch=f=>f.last>=0&&f.moveAge>=0;
  animate(flow,x,.483,z,m,(o,t,p,f)=>{o.scale.y=.129+.857*waterline(p,f)});
  animate(level,x,0,z,m,(o,t,p,f)=>{o.position.y=.612+.857*waterline(p,f)+.023*cos(2*t)});
  animate(tracks,x,1.83,z+.226,m,(o,t,p,f)=>{o.visible=p.heart.step>3;o.scale.y=f?.page==='entry'&&f.n===3?max(.01,ease(f.age*1.67)):1})
 }
 // Broken mosaic. The curled tail, split pincers and seed sit in separate
 // slabs. When the puzzle is complete they fit back into a single roundel.
 {
  const g=group(),x=59,z=38,y=3.07,parts=[group(),group(),group()],seed=group();
  plinth(g,6.715,3.15);
  for(const s of both){
   pillar(g,2.859*s,.116,4.897,.516);
   lamp(g,2.843*s,1.093,1.062,.191);
   crystal(g,2.859*s,4.986,.098,.972,lav)
  }
  for(const [c,r,a] of [[teal,2.655,0],[grey,2.552,.165],[gold,2.469,.277],[grape,2.39,.386],[deep,2.116,.488]])disc(g,c,0,y,a,r,.264);
  runes(g,0,y,.602,24,2.211,lav);
  const [tail,core,arms]=parts;
  for(let j=0;j<12;j++){
   const a=j*.307-.97,u=.215+1.083*cos(a),v=.652+.924*sin(a);
   orb(tail,j%2?lav:violet,u,v,0,.189,.175,.113)
  }
  gem(tail,rose,-.855,.634,0,.217,.406,.138).rotation.z=.25;
  for(const s of both){
   for(let j=0;j<3;j++){
    const v=.071-j*.296;
    beam(core,lav,0,v,0,.641*s,v+.086,0,.113);
    beam(core,violet,.641*s,v+.086,0,.817*s,v-.121,0,.108)
   }
   beam(arms,lav,.321*s,-.723,0,1.258*s,-.469,0,.153);
   orb(arms,rose,1.235*s,-.439,0,.396,.356,.183);
   for(const a of both)gem(arms,0xffb591,1.231*s+a*.229,-.829,.076,.128,.361,.094).rotation.z=a*.389;
   gem(core,ivory,.186*s,-.847,.291,.077,.121,.029)
  }
  for(let i=0;i<4;i++)orb(core,i%2?grape:violet,0,.221-i*.305,.084,.295+.053*i,.311,.214);
  gem(seed,mint,0,0,0,.186,.274,.114);
  sparkle(seed,.064,.029,.139,.121,ivory);
  const m=landmark(g,x,z,6.97,3.32,6.31);
  const broken=(p,f)=>p.heart.step<5?1:f?.page==='entry'&&f.n===4?1-ease(f.age*.997):0;
  parts.forEach((part,j)=>animate(part,x,y,z+.769+j*.045,m,(o,t,p,f)=>{
   const b=broken(p,f);
   o.position.y=y+b*[.13,.18,-.412][j];o.rotation.z=b*[-1.727,1.337,.476][j];
   o.position.x=x+b*[.53,-.537,-.321][j]
  }));
  animate(seed,x+1.232,y-.986,z+1.012,m,(o,t,p,f)=>{o.visible=broken(p,f)<.05;o.scale.setScalar(1+.158*sin(3*t));o.rotation.y=.417*sin(t*2)})
 }
 // The five raised stones conduct a spark upstream.
 {
  const x=26,z=55.5,g=group(),spark=group();
  plinth(g,6.931,3.626,.536);
  for(const [c,r,h] of [[teal,1.91,.551],[gold,1.887,.686],[deep,1.782,.714],[sea,1.715,.799]]){
   tube(g,c,0,h,0,r,.134,1,18).scale.x*=1.58
  }
  for(const s of both){
   pillar(g,2.837*s,-.42,2.356,.417,false);
   gem(g,gold,2.837*s,2.883,-.42,.213,.465,.217);
   box(g,ice,2.585*s,1.48,-.103,.39,1.174,.249);
   for(let i=0;i<3;i++)orb(g,white,(2.36-.16*i)*s,.861,-.04+.124*i,.286,.152,.187);
   blossom(g,1.801*s,.889,.711*s,.389)
  }
  const point=i=>[-1.976+i*.988,.598*sin(i*2.29)];
  for(let i=0;i<5;i++){
   const [u,v]=point(i);
   tube(g,teal,u,.959,v,.43,.29);
   tube(g,chalk,u,1.111,v,.457,.097);
   gem(g,violet,u,1.184,v,.256,.101,.268)
  }
  const m=landmark(g,x,z,7.16,3.82,3.32);
  gem(spark,sun,0,0,0,.184,.276,.185);sparkle(spark,0,0,.201,.275,white);
  animate(spark,x,1.68,z,m,(o,t,p,f)=>{
   o.visible=p.heart.step>5;
   const a=f?.page==='entry'&&f.n===5?4*turn(f.age/2.3):4;
   const j=Math.floor(a),h=a-j,[u,v]=point(j),[r,b]=point(j+1);
   o.position.set(x+u+(r-u)*h,1.716+.774*sin(h*PI)+.094*cos(t*3.561),z+v+(b-v)*h);
   o.rotation.y=t*2.346
  })
 }
 // The tent is a lantern-lit diving camp with a small cooking fire.
 {
  const x=43,z=32.516,g=group(),flame=group();
  plinth(g,2.992,3.72);
  box(g,plum,0,1.1,-.1,2.338,1.735,2.32);
  for(const s of both){
   box(g,0xcc544a,.714*s,2.141,-.13,.144,2.875,3.072).rotation.z=.527*s;
   beam(g,gold,1.473*s,.882,1.457,0,3.496,1.457,.106);
   beam(g,oak,1.324*s,.389,1.43,0,3.494,1.43,.114);
   box(g,honey,.741*s,1.096,1.199,.383,1.527,.138);
   lamp(g,1.074*s,1.25,1.663,.186)
  }
  box(g,ink,0,3.447,.056,.19,.181,3.688);
  disc(g,wood,0,2.311,1.394,.576,.15);disc(g,rose,0,2.311,1.513,.489,.133);
  for(const k of both)box(g,ivory,0,2.311,1.607,k<0?.611:.185,k<0?.185:.611,.081);
  tube(g,deep,0,.437,1.395,.493,.173);
  for(let j=-1;j<=1;j++)gem(flame,j?gold:sun,.19*j,j?.271:.334,0,.16,j?.27:.443,.151).rotation.z=-j*.427;
  const m=landmark(g,x,z,3.343,4.076,3.55);
  animate(flame,x,.506,z+1.394,m,(o,t)=>{o.scale.y=.937+.117*cos(8*t);o.rotation.y=.574*sin(t*5)})
 }
 // Overgrown arches and the old spring keepers break up the horizon.
 const used=[];
 const vacant=(x,z,r,d)=>clear(x,z,r,d)&&used.every(([u,v,w,h])=>abs(u-x)>w+r||abs(v-z)>h+d);
 function reserve(x,z,r,d=r){used.push([x,z,r,d])}
 for(const p of [[19,4,8.6,4],[7,13,4.2,2.7],[31,13,4.2,2.7],[18,15,5.95,2.5],[68,9.6,2.86,2.7],[59,38,3.5,2.6],[26,55.5,3.55,2.5],[43,33,1.84,1.92],[19,30.43,3.27,1.73]])reserve(...p);
 function idol(x,z,h){
  if(!vacant(x,z,1.681,1.233))return;
  const g=group();
  box(g,teal,0,h*.5-.35,0,2.86,h+.468,1.67);
  box(g,grey,0,h-.92,.678,2.195,1.922,.68);
  box(g,mal,0,h+.104,0,3.27,.433,2.212);
  box(g,chalk,0,h+.371,0,2.85,.165,1.762);
  gem(g,gold,0,h+.211,1.172,.241,.457,.173);
  box(g,deep,0,h-1.817,.941,.83,.539,.396);
  box(g,ice,0,h-1.967,1.16,.53,.141,.13);
  for(const s of both){
   disc(g,teal,.57*s,h-.722,1.048,.456,.284);
   disc(g,turq,.57*s,h-.722,1.226,.326,.135);
   disc(g,deep,.57*s,h-.722,1.314,.171,.083);
   gem(g,ivory,.57*s-.077,h-.637,1.378,.054);
   vine(g,1.293*s,h+.38,1.086,1.563);
   cap(g,.738*s,h+.455,.13,.588,s<0?rose:azure)
  }
  landmark(g,x,z,3.6,2.77,h+1.669);reserve(x,z,1.796,1.47)
 }
 for(const [x,z,h] of [[3,7,5.826],[35,7,6.446],[11,13,4.256],[15,38,3.76],[27,38,3.51],[54,32,3.955],[66,50,4.102],[28,30,3.867],[37,58,4.116],[70,19,4.365],[16,54,3.137],[40,18,4.741],[36,27,3.157],[10,30,3.395],[40,7,5.712],[57,60,4.763]])idol(x,z,h);
 function arch(x,z,h){
  if(!vacant(x,z,3.327,1))return;
  const g=group();
  for(const s of both){
   pillar(g,s*2.461,0,h,.705);
   for(let i=0;i<4;i++){
    const u=s*(2.376-i*.658),v=h+.163+.16*i;
    box(g,i%2?teal:mal,u,v,0,.673,.74,1.53);
    box(g,gold,u,v-.246,.103,.703,.091,1.497);
    if(i===1||i===3)vine(g,u,v+.351,.853,1.18+random()*1.84)
   }
   crystal(g,s*2.469,h+.13,0,1.246,s===1?ice:lav)
  }
  gem(g,ice,0,h+.664,.062,.397,.88,.824);gem(g,deep,0,h+.666,.568,.183,.483,.571);
  landmark(g,x,z,6.657,2.32,h+1.74);reserve(x,z,3.333,1.054)
 }
 for(const [a,b] of [[12,37],[27,46],[41,48],[41,59],[66,51],[58,60],[68,24],[62,19],[40,31],[79,49],[16,31],[57,18],[13,46],[66,59],[56,58],[28,56],[39,48],[50,45],[78,29],[66,65],[58,5],[69,2],[14,42],[38,27],[71,59],[45,57],[43,7],[3,30],[11,62],[23,64],[1,46],[-3,9],[81,24],[-3,24],[35,66],[2,61],[55,31]])arch(a,b,4.5+random()*3.9);
 // The tree line is reflected in the original chart as a dark rim of
 // flooded forest. Tree bases stay outside every playable cell.
 function willow(x,z,s){
  if(!vacant(x,z,2.124*s,1.798*s))return;
  const g=group(),h=4.951*s;
  tube(g,plum,0,h*.5-.31,0,.42*s,h+.56,.61,6);
  for(let j=0;j<4;j++){
   const a=PI*j/2+.509;
   beam(g,plum,0,1.696*s,0,1.258*s*cos(a),-.431,1.311*s*sin(a),.404*s);
   const u=1.204*s*sin(a),v=.963*s*cos(a);
   orb(g,j%2?teal:0x303f60,u,h,v,1.763*s,1.071*s,1.543*s);
   for(let i=0;i<3;i++){
    const x=(i*.335+1.083)*u,z=(1.093+.247*i)*v;
    gem(g,j%2?0x395668:0x235368,x,h-1.434*s,z,.209*s,2.082*s,.152*s);
    gem(g,j%2?ice:violet,x,h-3.334*s,z,.111*s,.211*s,.08*s)
   }
  }
  orb(g,0x237979,0,h+1.044*s,0,2.335*s,1.527*s,2.161*s);
  landmark(g,x,z,6*s,5.7*s,7.72*s);reserve(x,z,2.068*s,1.74*s)
 }
 for(let x=-6;x<=92;x+=5.8){
  willow(x,random()*4-3,1.367+.64*random());
  willow(x+2,69+random()*4,1.44+.58*random())
 }
 for(let z=3;z<=68;z+=6.15){
  willow(-3+random()*3,z,1.1+random()*.91);willow(85+random()*4,z,1.37+random()*.73)
 }
 for(let j=0;j<66;j++)willow(W*random(),H*random(),.783+random()*.613);
 for(let j=0;j<332;j++){
  const x=random()*W,z=random()*H,h=1.691+random()*3.71;
  if(!vacant(x,z,.93,.861))continue;
  const g=group(),r=.38+random()*.25;
  pillar(g,0,0,h,r,j%4===0);
  if(j%2){
   cap(g,.01,h+.165,0,.636,j%3?lav:azure);
   cap(g,.369,h+.152,.25,.327,rose)
  }else crystal(g,0,h+.156,0,.984,j%3?violet:ice);
  landmark(g,x,z,1.9,1.831,h+1.568);reserve(x,z,.942,.85)
 }
 // Small drifting firefly groups. Cull on the same world radius as foliage.
 const motes=group();
 for(let i=0;i<88;i++)gem(motes,i%2?mint:gold,random()*22-11,2.537+random()*3.38,random()*22-11,.042,.076,.042);
 const stars=batch(motes);
 for(let a=0;a<4;a++)for(let b=0;b<3;b++){
  const q=stars.clone(),x=a*23+9,z=b*23+11;
  dynamic.add(q);q.position.set(x,0,z);
  updates.push((t,p,cam,f)=>{
   const d=cam.position.distanceToSquared(q.position);
   q.visible=d<1346&&d>(f?.shot?314:226);
   if(q.visible){q.rotation.y=.153*sin(.473*t+b);q.position.y=.247*sin(t*1.45+b+a*.97);q.position.x=x+cos(.338*t+a)}
  })
 }
 return (t,progress,cam,film)=>{
  for(const update of updates)update(t,progress.fen,cam,film)
 }
};
;

// fen-sanctum.js
'use strict';
// The Glass Sanctum. Crystal causeways, sanctuary, and the living seed.
window.makeGlassSanctum=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,min,max,abs,PI}=Math,tau=2*PI,both=[-1,1];
 const ink=0x141331,night=0x211e4c,cave=0x313165,slate=0x48488b,iris=0x6f5cb4,
  purple=0x864bcd,orchid=0xd893ff,pink=0xff5a94,rose=0xffb5bd,cyan=0x37efed,
  foam=0x91ffed,white=0xfffcda,blue=0x126198,tide=0x1a9cbd,azure=0x82c5eb,
  wave=0x16879a,deep=0x124361,fern=0x269a83,leaf=0x81d889,
  gold=0xeb9c39,sun=0xffdc68,cream=0xffefa1,red=0xde513d;
 const G=()=>new T.Group(),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(),gem=new T.OctahedronGeometry(),
  face=new T.PlaneGeometry().rotateX(-PI/2),tubes=new Map(),mats=new Map(),up=new T.Vector3(0,1,0);
 const effects=[];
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
 function animate(g,x,y,z,fn,owner){
  const o=batch(g);dynamic.add(o);o.position.set(x,y,z);
  effects.push((t,s,f,blue)=>{
   o.visible=!owner||owner.visible;
   if(o.visible)fn(o,t,s,f,blue)
  });return o
 }
 function lotus(g,x,y,z,r,k=pink){
  for(let j=0;j<7;j++){
   const a=tau*j/7;
   const m=cut(g,j%2?k:rose,x+.55*r*sin(a),y+.3*r,z+.55*r*cos(a),.36*r,.76*r,.215*r);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.96
  }
  orb(g,sun,x,y+.45*r,z,.452*r,.361*r,.452*r)
 }
 function shard(g,x,y,z,h,w,c,accent,angle=0){
  const l=h*.68,X=x+l*sin(angle),Y=y+l*cos(angle);
  rod(g,c,x,y,z,X,Y,z,.65*w,w,5);
  rod(g,accent,X,Y,z,x+h*sin(angle),y+h*cos(angle),z,w,0,5);
  rod(g,accent,x+w*.08,y,z+.53*w,X+w*.08,Y,z+.82*w,.067*w,.12*w,4)
 }
 const solid=(x,z)=>x>=0&&x<world.W&&z>=0&&z<world.H&&!world.blocked.has(x+','+z);
 function clear(x,z,r){
  for(let i=Math.floor(x-r);i<=Math.ceil(x+r);i++)for(let j=Math.floor(z-r);j<=Math.ceil(z+r);j++)
   if(solid(i,j))return false;
  return true
 }
 // A single strip under each uninterrupted row. The narrow gilt lip
 // always follows both sides of the same walkable grid as the Seeker.
 strip(base,deep,32,-.445,27,220,200);
 for(let z=0;z<world.H;z++){
  let x=0;
  while(x<world.W){
   if(!solid(x,z)){x++;continue}
   const start=x;while(solid(x,z))x++;
   const u=(x+start-1)/2,w=x-start;
   box(base,night,u,-.312,z,w,.612,1);box(base,wave,u,-.132,z,w+.012,.122,1.016);
   for(let j=start;j<x;j++){
    const kind=world.ground?.get(j+world.W*z),bridge=kind==='glass',vault=kind==='vault';
    const tone=bridge?[blue,wave]:vault?[slate,0x574b92]:[0x385b89,0x406e93];
    strip(base,tone[(z+j)%2],j,.008,z,.97,.97);
    if((j-z)%3===0)strip(base,bridge?cyan:azure,j,.015,z,.17,.17).rotation.y=.785;
    for(let a of both){
     if(!solid(j+a,z)){
      strip(base,gold,j+.408*a,.019,z,.155,.99);strip(base,cream,j+.354*a,.024,z,.038,.99)
     }
     if(!solid(j,z+a)){
      strip(base,gold,j,.022,z+.408*a,.99,.155);strip(base,cream,j,.025,z+.354*a,.99,.038)
     }
    }
   }
  }
 }
 const inlay=(x,z,r,c)=>{
  for(const [i,k] of [gold,ink,iris,night].entries())tube(base,k,x,.032+i*.004,z,r*(1-.061*i),.011,1,20);
  for(let i=0;i<10;i++){
   const a=i*tau/10;
   cut(base,i%2?c:gold,x+.535*r*sin(a),.059,z+.535*r*cos(a),r*.096,.015,r*.251).rotation.y=a
  }
  tube(base,c,x,.052,z,r*.223,.014,1,10);tube(base,ink,x,.061,z,r*.14,.014)
 };
 inlay(11,12,3.24,cyan);
 for(const [x,z] of [[32,18],[53,31],[22,40],[25,47],[45,37],[6,33],[55,47],[57,14],[40,10]])inlay(x,z,1.91,orchid);
 for(let n=0;n<861;n++){
  const x=random()*68-2,z=random()*58-2;
  if(solid(Math.round(x),Math.round(z)))continue;
  strip(base,n%3?wave:tide,x,-.436+random()*.005,z,.17+random()*1.37,.029+random()*.069);
  if(n%9===0&&clear(x,z,.51)){
   tube(base,fern,x,-.425,z,.513,.065,1,7);
   if(n%27===0)lotus(base,x,-.37,z,.321)
  }
 }
 // The ring of ribbed columns beyond the dais and arch-framed crystal beds.
 function pillar(g,x,z,h,r){
  tube(g,slate,x,h*.5-.32,z,r,h+.6,.82);
  for(let s of both)rod(g,iris,x+s*r*.51,.13,z+r*.74,x+s*r*.424,h-.44,z+r*.644,r*.134);
  for(let y of [0,.52,h-.56,h]){
   tube(g,cave,x,y,z,1.32*r,.35);tube(g,gold,x,y+.201,z,1.28*r,.084)
  }
 }
 function arch(g,w,h){
  for(const a of both){
   pillar(g,a*w,0,h,.54);
   for(let j=0;j<5;j++){
    const p=n=>[w*cos(n*PI/10)*a,h+w*sin(n*PI/10),0];
    rod(g,slate,...p(j),...p(j+1),.523,.523);
    for(const b of both){
     const q=n=>[(w+b*.292)*cos(n*PI/10)*a,h+(w+b*.292)*sin(n*PI/10),.36];
     rod(g,b===1?gold:azure,...q(j),...q(j+1),.086)
    }
   }
  }
  for(let i of both){
   const p=w*.768*i,ly=h+w*.726;
   for(let j=0;j<7;j++){
    const x=p+.108*sin(j*1.3),y=ly-.29*j;
    rod(g,fern,x,y,.517,p+.108*sin((j+1)*1.3),y-.29,.517,.043,.039,5);
    cut(g,j%3?fern:leaf,x+.113*(j%2?1:-1),y-.076,.605,.077,.172,.086).rotation.z=j%2?.792:-.792
   }
   lotus(g,p,ly+.157,.461,.483)
  }
  cut(g,gold,0,h+w,.447,.396,.843,.224);
  cut(g,foam,0,h+w,.61,.217,.561,.132)
 }
 for(let side=0;side<4;side++){
  const g=G(),n=side%2?9:10;
  for(let j=0;j<n;j++){
   const u=(j-(n-1)*.5)*8;
   box(g,cave,u,8,-3.1,8,18,2);box(g,ink,u,4,-1.9,6.61,11,.61);
   pillar(g,u-4,-1,11,.757);
   for(let i=-1;i<=1;i++)shard(g,u+i*1.48,-.49,0,5+random()*10,.87+random()*.62,i===0?slate:purple,i===0?azure:orchid,.155*i);
   for(let i=-2;i<=2;i++)rod(g,night,u+i*1.62,15,1,u+i*1.5,12.36-4*random(),1,.925,0,4)
  }
  g.rotation.y=-side*PI/2;
  const [x,z]=[[32,-8],[75,27],[32,65],[-12,27]][side];g.position.set(x,0,z);base.add(g)
 }
 for(const [x,z] of [[15,34],[26,27],[51,24],[50,43],[38,53],[11,21.38],[57,14],[40,10],[6,33],[55,47]]){
  const g=G(),w=x===11?1.95:2.13;
  arch(g,w,x===11?2.91:3.55);
  if(x===11){
   for(const i of [0,1])for(const a of both)rod(g,foam,0,3.66+.37*i,.384,.43*a,4+.37*i,.384,.052)
  }
  if(x===11||clear(x-w,z,.49)&&clear(x+w,z,.49))landmark(g,x,z,2*w+1.61,1.53,6.34);
  else if(x!==11){
   // The vault chambers surround walkable treasure platforms.
   for(const k of [-4.11,4.15,-5.25,5.357,-6])if(clear(x-2.75,z+k,.62)&&clear(x+2.75,z+k,.62)){
    const vault=G();arch(vault,2.75,4.21);landmark(vault,x,z+k,7.1,1.51,7.48);break
   }
  }
 }
 for(let i=0;i<140;i++){
  const x=random()*64,z=1+random()*52;
  if(!clear(x,z,1.56)||x<19&&z<13||abs(x-49)<5&&z<14)continue;
  const g=G(),h=1.63+random()*4.76;
  orb(g,night,0,-.36,0,1.46,.68,1.016);
  for(let j=-1;j<=1;j++)shard(g,j*.448,-.19,.15*j,h*(1-.476*abs(j)),.38+random()*.184,(i+j)%2?blue:purple,(i+j)%2?cyan:orchid,j*.258);
  landmark(g,x,z,2.96,2.1,h)
 }
 // The cracked rose window stands behind the guardian.
 const windowWall=G();arch(windowWall,6.51,7.91);
 for(const [i,c] of [ink,slate,gold,night].entries())disc(windowWall,c,0,6.54,.063*i,5.41-i*.142,.088,36);
 const glass=[pink,gold,purple,blue,iris,wave],facets=[rose,sun,orchid,cyan,azure,foam];
 for(let j=0;j<24;j++){
  const a=j*tau/24,c=j%6,k=3.17;
  cut(windowWall,glass[c],k*sin(a),6.54+k*cos(a),.289,.64,1.78,.29).rotation.z=-a;
  cut(windowWall,facets[c],3.89*sin(a),6.54+3.89*cos(a),.471,.297,.865,.16).rotation.z=-a;
  cut(windowWall,j%3?sun:cyan,5.109*sin(a),6.54+5.109*cos(a),.237,.112,.204,.124).rotation.z=-a
 }
 for(let j=0;j<4;j++)disc(windowWall,[gold,red,sun,white][j],0,6.54,.309+j*.096,2.13-j*.492,.098,24);
 for(const a of [.15,2.35,3.99,5.15]){
  const p=(r,k)=>[r*sin(k),6.54+r*cos(k),.583];
  rod(windowWall,ink,...p(1.73,a),...p(3.49,a-.045),.031,.141,4);
  rod(windowWall,ink,...p(3.49,a-.045),...p(5.02,a+.125),.141,.07,4)
 }
 landmark(windowWall,11,-.33,14.52,1.67,15.24);
 for(const a of both){
  const g=G();pillar(g,0,0,8.21,1.05);pillar(g,2.12*a,0,8.21,.917);
  for(let j=0;j<5;j++){
   box(g,j%2?tide:wave,.382*(j-2),2.372,1.27,.403,5.58,.347);
   strip(g,cyan,.382*(j-2),-.426,1.55,.28,random()+1.4)
  }
  orb(g,iris,0,5.77,1.027,1.24,1.17,1.11);
  for(const s of both)cut(g,foam,s*.474,5.973,1.912,.327,.162,.137).rotation.z=s*.41;
  box(g,night,0,5.254,1.919,1.69,.39,.213);
  lotus(g,0,6.676,1.04,.991);
  for(let j=-1;j<=1;j++){
   const x=j*1.075;
   tube(g,fern,x,-.405,2.317-abs(j)*.495,.583,.084);
   lotus(g,x,-.301,2.317-abs(j)*.495,.498)
  }
  const owner=landmark(g,11+a*8.67,5.02,6.88,5.54,9.31);
  const flash=G();
  for(let i=0;i<19;i++)box(flash,foam,random()*1.8-.9,random()*2.09,0,.043,random()*.514,.042);
  for(let j=0;j<2;j++)animate(flash,11+8.67*a,0,6.485,(o,t)=>{o.position.y=2.083*j-.37+(2.1-t*4.1%2.1)*.54},owner)
 }
 // Scorpionyx. The lacquered plates and venom channels follow the
 // articulated tail. Two independently jointed pincers guard the seed.
 const carapace=0x34283f,joint=0x211931,armor=0x56445e,ridge=0x947b99,
   under=0xcd8751,claw=0xce642b,amber=0xffaf32,acid=0xc6ef1b;
 const dais=G();
 for(const [i,c] of [ink,gold,cave,slate].entries())tube(dais,c,0,-.249+i*.179,0,3.911-.136*i,.19,1,22);
 for(let i=0;i<26;i++)cut(dais,i%2?gold:cyan,3.617*sin(i*tau/26),.173,3.617*cos(i*tau/26),.132,.118,.131);
 const shadow=tube(dais,night,0,.394,0,3.143,.017,1,17);shadow.scale.z=2.026;
 for(const i of both)tube(dais,cave,i*1.876,.401,1.945,.842,.017,1,9);
 const boss=landmark(dais,11,4.65,8.68,7.676,7.33);
 const body=G(),tail=G();
 for(let j=0;j<4;j++){
  const z=.93-j*.784,y=1.895-.109*j,w=1.153-.145*j;
  orb(body,under,0,y-.365,z,w*.89,.846,w*.78);
  orb(body,joint,0,y,z,w,1.05,1.066);orb(body,armor,0,y+.16,z,w,.973,.939);
  if(j<3)rod(body,carapace,0,y+.714,z,0,y+1.623-j*.123,z-.946,.405,0);
  for(const a of both){
   rod(body,acid,a*w*.944,y+.146,z-.072,a*w*.71,y+.712,z-.209,.087,.052);
   rod(body,acid,a*w*.71,y+.712,z-.209,a*w*.58,y+.808,z+.229,.06,.04)
  }
 }
 for(const a of both){
  for(let j=0;j<3;j++){
   const u=(2.93-j*.422)*a,z=.646-j*.976,k=2.116-j*.162;
   rod(body,joint,.58*a,1.685,z,u,k,z+.225,.341,.243);
   rod(body,armor,1.179*a,1.743,z,u,k,z+.225,.431,.195);
   rod(body,acid,1.532*a,1.937,z+.306,u,k+.108,z+.398,.051,.024);
   rod(body,carapace,u,k,z+.225,u*1.218,.82,z+.448,.257,.148);
   rod(body,armor,u,k-.17,z+.246,u*1.192,.918,z+.415,.31,.194);
   rod(body,ridge,u,k-.17,z+.497,u*1.183,1.085,z+.602,.095,.041);
   rod(body,under,u*1.218,.91,z+.448,u*1.231,.267,z+.62,.206,0);
   rod(body,ridge,1.179*a,1.911,z+.298,u,k+.225,z+.364,.112,.019);
   rod(body,armor,u*.845,k+.083,z+.22,u*1.045,k+.458,z-.14,.227,0);
   orb(body,acid,u*.977,k+.013,z+.452,.087,.109,.073)
  }
  rod(body,joint,a*.61,1.98,1.11,a*1.828,1.71,1.562,.307,.236);
  orb(body,armor,a*1.632,1.951,1.344,.479,.387,.388);
  const x=a*1.872,g=G(),finger=G();
  orb(g,claw,0,0,0,.846,.873,.928);orb(g,amber,0,.05,.174,.856,.724,.824);
  rod(g,amber,0,.238,-.467,0,1.13,-.663,.412,0);
  for(const b of both){
   const jaw=b===1?finger:g;
   rod(jaw,claw,0,.154*b,.39,-.117*a,.672*b,1.129,.557,.388);
   rod(jaw,amber,-.117*a,.672*b,1.129,-.269*a,.592*b,1.733,.409,.24);
   rod(jaw,amber,-.269*a,.592*b,1.733,-.494*a,.212*b,2.17,.259,0);
   for(let i=0;i<3;i++)rod(jaw,cream,-a*(.247+.121*i),b*.486,1.022+.256*i,-a*(.267+.121*i),b*.191,1.072+.264*i,.147,0,5)
  }
  for(const piece of [g,finger])animate(piece,11+x,1.516,6.025,(m,t,s,f)=>{
   const u=s.seed?(f?.kind==='seed'?ease(f.age/.81):1):s.heart.step===8?.21:0;
   m.position.y=1.516+.053*sin(t*1.81+a)+.264*u;
   m.rotation.y=-a*(.157+.04*sin(t+a));
   m.rotation.x=piece===finger?-.079-.041*sin(t*2)-.235*u:.039
  },boss)
 }
 // Head and luminous slanted eyes.
 orb(body,joint,0,2.087,1.629,1.096,.836,.987);
 cut(body,armor,0,2.449,1.717,1.091,.687,1.234);
 for(const a of both){
  rod(body,carapace,a*.488,2.174,2.078,a*1.126,3.083,1.305,.452,0);
  rod(body,ridge,a*.63,2.655,1.976,a*1.125,3.084,1.306,.066,0);
  orb(body,ink,a*.477,2.098,2.398,.494,.291,.217).rotation.z=a*.461;
  orb(body,0xd03984,a*.471,2.068,2.486,.417,.211,.158).rotation.z=a*.461;
  orb(body,acid,a*.422,2.094,2.555,.277,.142,.135).rotation.z=a*.452;
  orb(body,ink,a*.39,2.102,2.682,.045,.101,.034);
  rod(body,armor,0,2.139,2.667,a*.976,2.735,2.248,.095,.15);
  rod(body,under,a*.471,1.694,2.274,a*.368,1.48,2.68,.231,.148);
  rod(body,amber,a*.368,1.48,2.68,a*.185,1.328,2.862,.143,0)
 }
 animate(body,11,0,4.65,(m,t)=>{m.scale.y=1+.021*sin(1.71*t)},boss);
 const links=[[0,1.59,-1.461],[.948,1.963,-2.221],[1.927,2.738,-2.505],[2.169,3.855,-2.455],[2.072,4.946,-1.71],[1.466,5.781,-.945],[.453,5.885,-.243],[-.389,5.441,.503]];
 for(let i=0;i<links.length-1;i++){
  const a=links[i],b=links[i+1],pt=n=>a.map((v,j)=>v+(b[j]-v)*n),r=.51-.011*i;
  rod(tail,acid,...a,...b,r*.879,r*.836);
  rod(tail,carapace,...a,...pt(.841),r*.758,r);
  rod(tail,armor,...pt(.268),...pt(.786),r*.989,r*.876,5);
  orb(tail,under,...pt(.54).map((v,j)=>j===0?v-.289:v),.247,.295,.295)
 }
 rod(tail,acid,...links[7],-.822,4.931,.846,.397,.265);
 rod(tail,acid,-.822,4.931,.846,-.863,4.274,1.076,.277,0);
 rod(tail,white,-.632,5.321,1.011,-.851,4.93,1.112,.072,.019);
 animate(tail,11,0,4.65,(m,t,s)=>{m.rotation.z=.012+.104*sin(t*1.392);m.rotation.x=(s.seed?.183:.066)+.064*sin(t*.947)},boss);
 function glassSeed(g,r){
  const geo=new T.SphereGeometry(1,8,5);
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){
   const h=a.getY(i),w=1-.463*h;
   a.setXYZ(i,a.getX(i)*w,h*1.373,a.getZ(i)*w)
  }
  geo.computeVertexNormals();
  mesh(g,geo,cyan,0,0,0,r*.59,r*.67,r*.59);
  for(let i=0;i<8;i++){
   const a=i*tau/8;
   const q=(w,y)=>[w*r*sin(a),r*y,w*r*cos(a)];
   rod(g,i%2?orchid:foam,...q(.648,-.199),...q(.283,.528),.041*r,.031*r,4);
   rod(g,i%2?foam:azure,...q(.648,-.199),...q(.38,-.721),.041*r,.033*r,4)
  }
  lotus(g,0,-.273*r,.631*r,.38*r);
  orb(g,white,-.213*r,.219*r,.439*r,.072*r,.136*r,.067*r)
 }
 const pearl=G();glassSeed(pearl,.975);
 animate(pearl,9,1.54,7.563,(m,t,s,f)=>{
  const shot=f?.kind==='seed';
  m.visible=shot||!s.seed&&boss.visible;
  const u=shot?ease(f.age/1.08):0;
  m.position.set(9.594+1.406*u,1.525+.61*u+.069*sin(t*2)+.382*sin(u*PI),7.49+.63*u);
  m.scale.setScalar(.246+.754*u);m.rotation.y=t*.913*(1-u)+.284*sin(t)
 });
 // The orbiting facets settle behind the seed as it leaves the pincer.
 const halo=G();
 for(let j=0;j<20;j++){
  const a=j*tau/20;
  cut(halo,j%2?cream:cyan,1.18*sin(a),1.18*cos(a),0,.043,j%2?.083:.131,.052).rotation.z=-a
 }
 animate(halo,11,2.12,8,(m,t,s,f)=>{
  m.visible=f?.kind==='seed';if(!m.visible)return;
  m.rotation.z=.39*t;m.scale.setScalar(max(.001,ease((f.age-.83)/.71)))
 });
 // Prism grotto. A pair of glints split towards the wall lit by the
 // Seeker's signal so the west/east choice is visible on each visit.
 {
  const g=G();
  for(let j=-3;j<=3;j++)shard(g,j*.455,-.368,-.538,3.21-.31*abs(j),.393,j%2?purple:blue,j%2?orchid:cyan,j*.121);
  for(let i=0;i<4;i++)disc(g,[ink,gold,cave,night][i],0,2.935,.091*i,2.264-.131*i,.127,30);
  for(let j=0;j<24;j++){
   const a=j*tau/24;
   cut(g,j%2?cyan:cream,2.074*sin(a),2.935+2.074*cos(a),.26,.072,.143,.092).rotation.z=-a;
   cut(g,j%2?slate:iris,1.373*sin(a),2.935+1.373*cos(a),.303,.139,.352,.111).rotation.z=-a
  }
  for(let a of both){
   rod(g,gold,1.776*a,-.314,-.401,1.776*a,2.725,-.401,.14);
   tube(g,cave,1.976*a,.391,.634,.267,1.71);cut(g,cyan,1.976*a,1.55,.634,.205,.435,.203)
  }
  const owner=landmark(g,49,8.94,5.01,3.3,5.42);
  const stone=G();
  cut(stone,orchid,0,0,0,.753,1.452,.752);
  cut(stone,cyan,0,0,0,.53,.87,1.103);
  cut(stone,white,0,0,0,1.131,.102,.158);
  animate(stone,49,2.93,9.417,(m,t,s,f,blue)=>{
   const u=f?.page==='entry'&&f.n===6?ease(f.age/1.35):1;
   m.rotation.z=(blue?-1:1)*.494*u;m.rotation.y=t*.913;m.position.y=2.93+.088*sin(t*2)
  },owner);
  for(const a of both){
   const b=G();
   rod(b,a<0?cyan:sun,0,0,0,a*3.006,1.21,-.213,.054,.082);
   for(let j=0;j<14;j++)cut(b,a<0?foam:cream,a*(2.79+random()*.721),.29+random()*1.77,random()-.5,.064,.154,.055);
   animate(b,49,2.953,9.817,(m,t,s,f,blue)=>{
    m.visible=s.heart.step>6&&a===(blue?-1:1);
    const u=f?.n===6?ease(f.age/1.19):1;m.scale.setScalar(max(.001,u));
    m.rotation.z=sin(t*2.83)*.038
   },owner)
  }
 }
 // Heart Spring. Four suspended bells visibly echo the player's reply.
 {
  const g=G();
  for(let j=0;j<4;j++)tube(g,[night,gold,iris,tide][j],0,-.13+.171*j,0,1.664-.131*j,.212,1,20);
  for(const sign of both){
   shard(g,sign*2.19,-.289,-.426,3.554,.548,blue,cyan,sign*.189);
   shard(g,sign*2.566,-.217,.835,1.661,.34,purple,orchid,sign*.26);
   lotus(g,sign*.816,.513,.67,.473)
  }
  const owner=landmark(g,34,37.78,6.83,3.52,5.12);
  for(const sign of both){
   const p=G();
   for(let j=0;j<8;j++){
    const q=i=>[sign*(1.093+.768*sin(i*.441)),.437+.469*i,0];
    rod(p,iris,...q(j),...q(j+1),.374-.04*j,.334-.04*j);
    rod(p,orchid,...q(j).map((v,i)=>i===2?v+.29-j*.032:v),...q(j+1).map((v,i)=>i===2?v+.258-j*.032:v),.048,.048,4)
   }
   cut(p,pink,sign*.76,4.19,0,.168,.36,.17);
   animate(p,34,0,37.78,(m,t,s,f)=>{
    const chord=f?.page==='heart'&&f.last===(sign>0?1:0)?max(0,1-(f.moveAge??1)*2):0;
    m.rotation.z=sign*((s.heart.step>7?-.242:.019)+.012*sin(t*13)+.059*chord)
   },owner)
  }
  const jewel=G();glassSeed(jewel,1.14);
  animate(jewel,34,2.584,37.98,(m,t,s,f)=>{
   const u=f?.page==='heart'&&f.last<2&&f.last>=0?max(0,1-2*(f.moveAge??1)):0;
   m.scale.setScalar(1+.063*sin(t*7)+.193*u);
   m.position.y=2.584+.113*sin(2*t)+(f?.last===1?.435:-.215)*u;
   m.rotation.y=.316*sin(t*1.71)
  },owner);
  for(let i=0;i<4;i++){
   const x=34+(i-1.5)*.927;
   const b=G();disc(b,gold,0,0,0,.332,.14);disc(b,night,0,0,.089,.28,.082);
   for(let a of both)rod(b,white,a*.137,.051,.153,0,-.059,.153,.039);
   animate(b,x,.832,39.083,(m,t,s,f)=>{
    const notes=f?.page==='heart'?f.notes:s.heart.step===8?[0,1,1,0]:[];
    m.rotation.z=notes?.[i]===1?PI:0;
    m.position.y=notes?.[i]===1?1.359:.829;
    m.scale.setScalar(notes?.[i]===undefined?.613:1.09)
   },owner)
  }
 }
 {
  const g=G();
  for(const a of both){
   pillar(g,a*1.016,0,2.726,.174);
   lotus(g,a*.968,2.984,.119,.476)
  }
  for(let i=0;i<3;i++)tube(g,[night,gold,tide][i],0,.267*i-.135,0,1.345-i*.118,.312,1,16);
  tube(g,gold,0,2.959,0,1.443,.133);
  tube(g,fern,0,3.416,0,1.411,.811,.247);
  lotus(g,0,3.775,0,.407);
  const owner=landmark(g,33,28,2.985,3.01,4.344);
  const sign=G();disc(sign,gold,0,0,0,.89);disc(sign,red,0,0,.081,.813);
  box(sign,white,0,0,.146,.972,.303,.103);
  box(sign,white,0,0,.158,.303,.972,.113);
  animate(sign,33,1.835,28.419,(o,t)=>{o.position.y=1.835+.077*sin(t*2.76)},owner)
 }
 // Low carpets of corals and star-lilies between the bridges.
 for(let j=0;j<122;j++){
  const x=2+60*random(),z=2+50*random();
  if(!clear(x,z,.532)||x<18&&z<11)continue;
  orb(base,night,x,-.396,z,.77,.274,.653);
  if(j%3===0)lotus(base,x,-.064,z,.574,j%2?pink:orchid);
  else for(let k=-1;k<=1;k++)shard(base,x+k*.284,-.354,z+.139*k,1.252-.352*abs(k),.203,k?iris:wave,k?orchid:cyan,.538*k)
 }
 for(let i=0;i<4;i++){
  const flares=G();
  for(let j=0;j<96;j++){
   const x=31*(random()-.5),z=29*(random()-.5);
   cut(flares,[foam,cream,cyan,orchid][j%4],x,1.31+random()*6.7,z,.044,.108,.044)
  }
  animate(flares,i%2?45:15,0,i>1?40:15,(m,t,s,f)=>{
   m.position.y=.428*sin(1.33*t+i);
   m.rotation.y=.054*sin(t*.72+i)
  })
 }
 return (t,p,cam,f)=>{
  const blue=(p.fen.heart?.glow||p.roads?.marsh?.glow)==='blue';
  for(const effect of effects)effect(t,p.fen,f,blue)
 }
};
;

// fen-waters.js
// Stars on the ground become glass petals when the owner has given a clue.
// Paw markers lead to the local repeatable battle pool.
window.makeGlassSigns=function(id,base,{batch,landmark,dynamic,look}){
 const T=window.THREE,{cos,sin,PI}=Math,geo=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1);
 const mats=new Map(),stones=[],tracks=[];
 function part(g,c,x,y,z,w,h,d,round=false){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(round?orb:geo,mats.get(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const staticModel=g=>{const m=batch(g);dynamic.add(m);return m};
 for(const item of fenHeart.caches.filter(o=>o.area===id)){
  const g=new T.Group(),s=new T.Group();
  for(let j=-1;j<=1;j++){
   part(g,j?0xec62b6:0x92fff4,j*.186,.036,0,.17,.401,.105,true).rotation.z=-j*.637;
   part(g,j?0xffc6ea:0xf3ffff,j*.186,.039,.091,.049,.347,.035,true).rotation.z=-j*.637
  }
  part(g,0xffbb29,0,-.212,.12,.136,.136,.092,true);
  for(let j of [-1,1])part(g,0x26d09c,j*.164,-.272,0,.26,.096,.073,true).rotation.z=j*.421;
  for(let i=0;i<4;i++){
   part(s,i%2?0xf89c24:0xfffaac,0,0,.015*i,.067,i%2?.307:.566,.072).rotation.z=i*PI*.25
  }
  stones.push({item,gem:staticModel(g),spark:staticModel(s)})
 }
 for(const o of fenTracks.filter(o=>o.area===id)){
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
 const ride=new T.Group(),pad=new T.Group();
 part(pad,0x226681,0,0,0,1.16,.138,1.16,true);
 for(let j=0;j<12;j++){
  const a=j*PI/6,m=part(pad,j%2?0xff83ac:0xffe6c0,.812*sin(a),.128,.812*cos(a),.235,.134,.513,true);
  m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=-.337
 }
 part(pad,0x22be87,0,.15,0,.822,.094,.822,true);
 ride.add(batch(pad));dynamic.add(ride);
 let hero,skin;
 return (t,p,cam,film)=>{
  const trip=film?.flight;ride.visible=!!trip;
  if(trip){
   if(!hero||look()!==skin){
    if(hero)ride.remove(hero);
    skin=look();hero=window.GenPeople.makeHero(skin);ride.add(hero)
   }
   ride.position.set(trip.x,trip.y,trip.z);ride.rotation.y=PI-trip.yaw;
   ride.rotation.z=.065*sin(trip.k*PI*2);
   hero.position.y=.237;hero.userData.animate(t,0,t*4)
  }
  for(const {item,gem,spark} of stones){
   const dist=distance(item,player),taken=film?.shot||dist>28||p.fen.heart.found.includes(item.n);
   const reveal=fenHeart.marked(item)||dist<=4;
   gem.visible=!taken&&dist>0&&reveal;spark.visible=!taken&&dist>0&&!reveal;
   if(taken)continue;
   const obj=reveal?gem:spark,a=t*2.52+item.n;
   obj.position.set(item.x,(reveal?.89:.44)+.098*sin(a),item.y);obj.quaternion.copy(cam.quaternion);
   if(reveal)obj.rotateY(.66*sin(a*.54));else obj.scale.setScalar(.816+.214*sin(a*1.42))
  }
  for(const o of tracks){
   if(film?.shot)o.visible=false;
   o.position.y=1.14+.107*sin(t*2.92+o.position.x);
   o.quaternion.copy(cam.quaternion)
  }
 }
};
// The glass lily remembers the chosen garden. The player can watch the seed
// open here, then find the same flower on a later visit to Verdant Hollow.
(()=>{
 const T=window.THREE,{sin,cos,min,max,PI}=Math;
 const stem=new T.CylinderGeometry(1,1,1,9),gem=new T.OctahedronGeometry(1),leaf=new T.IcosahedronGeometry(1),box=new T.BoxGeometry();
 const group=()=>new T.Group(),materials=new Map(),jade=0x189c76;
 function piece(parent,type,c,x,y,z,w,h,d){
  if(!materials.has(c))materials.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(type,materials.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const smooth=n=>{n=min(1,max(0,n));return n*n*(3-2*n)};
 function plant(parent,batch){
  const root=group(),crown=group(),leaves=group(),corolla=[],flame=group();parent.add(root);root.add(crown);
  piece(leaves,stem,jade,0,.931,0,.089,1.902,.089);
  for(const s of [-1,1]){
   piece(leaves,leaf,0x19b98a,s*.432,.674+.107*s,0,.662,.206,.374).rotation.z=s*.59;
   piece(leaves,gem,0xa4ff9a,s*.431,.735+.107*s,.24,.536,.065,.043).rotation.z=s*.59
  }
  const stalk=batch(leaves);root.add(stalk);
  for(let i=0;i<18;i++){
   const j=i%9,r=i<9?1:.72,a=(j+(i<9?0:.5))*2*PI/9,ring=group(),petal=group();
   piece(petal,gem,i<9?0xe958ad:0xffadce,0,.571,0,.353,.731,.242);
   piece(petal,gem,i<9?0xffb9cf:0xffefe6,0,.622,-.136,.206,.592,.121);
   piece(petal,gem,0xffeada,0,1.071,0,.149,.292,.129);
   const p=batch(petal);p.position.z=r*.198;p.scale.setScalar(r);ring.add(p);ring.rotation.y=a;crown.add(ring);
   corolla.push(p)
  }
  for(let j=0;j<7;j++){
   const a=j*PI*2/7;
   piece(flame,gem,0xffbf29,.294*sin(a),.262,.294*cos(a),.123,.295,.119)
  }
  piece(flame,gem,0xaf82fb,0,.372,0,.273,.558,.273);
  piece(flame,gem,0x89fcff,0,.611,0,.187,.334,.187);
  const core=batch(flame);crown.add(core);
  return (k,t)=>{
   const rise=.062+.938*smooth((k-.06)*2.13),u=smooth((k-.387)*2.27);
   stalk.scale.y=rise;stalk.scale.x=stalk.scale.z=.24+.76*rise;
   crown.position.y=rise*1.87;crown.scale.setScalar(.166+.834*smooth((k-.18)*2.72));
   crown.rotation.y=u*.7+sin(t)*.046;core.position.y=.061*sin(t*3);
   corolla.forEach((p,i)=>{p.rotation.x=-.115+(i<9?1.49:1.11)*smooth((k-.366-.122*i/18)*2.55)+.028*sin(t*2+i)})
  }
 }
 window.makeWoodLily=(dynamic,batch)=>{
  const bush=group();bush.position.set(23,.02,28);bush.scale.setScalar(.736);dynamic.add(bush);
  const grow=plant(bush,batch);
  return (t,p)=>{bush.visible=p.fen?.plant==='wood'&&(player.x!==23||player.y!==28);if(bush.visible)grow(1,t)}
 };
 window.makeGlassBloom=({batch})=>{
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.1,88),light=new T.DirectionalLight(0xffefdc,1.91);
  light.position.set(2,8,5);scene.add(light,new T.HemisphereLight(0xffeced,0xaf92ff,1.75));
  const grow=plant(scene,batch),banks=[],fly=[];
  for(const forest of [false,true]){
   const g=group();
   piece(g,box,forest?0x32875d:0x1c728b,0,-.56,0,86,.4,85);
   for(let j=-7;j<=7;j++){
    const x=j*2.34,z=-6.1-4.42*absSin(j*5.712);
    if(forest){
     piece(g,stem,0x804a47,x,3,z,.847,7,.835);
     piece(g,leaf,j%2?0x55b863:0x76c859,x,5.6+sin(j)*.88,z,3.57,2.314,3.734);
     for(let i=-1;i<=1;i++)piece(g,leaf,i?0x257251:0x328e48,x+i,1.07,z+i*.92,1.636,1.608,1.61)
    }else{
     piece(g,stem,0x815157,x,1.69,z,.192,4.25,.192);
     piece(g,leaf,0x683d88,x,3.83,z,2.47,1.83,2.5);
     for(const i of [-1,1])piece(g,gem,j%3?0x63f8ff:0xe2c4fd,x+i*.348,1.23,z+2.26,.406,2.34,.411)
    }
   }
   for(let j=0;j<89;j++){
    const a=j*2.381,b=2.56+(j%23)*.382,x=sin(a)*b,z=cos(a)*b;
    piece(g,leaf,j%3?0x128264:0x46b172,x,-.299,z,.462,.083,.386);
    if(j%3===1)piece(g,gem,j%2?0xf4a6ed:0xffea99,x,-.157,z,.191,.253,.197)
   }
   for(const [c,a,r,h] of [[0x36345c,-.27,1.24,.229],[0xaf6a59,-.116,1.07,.16],[0xffbe46,-.049,1.15,.059],[0x1f725a,.006,1.006,.058]])piece(g,stem,c,0,a,0,r,h,r);
   const env=batch(g);scene.add(env);banks.push(env)
  }
  function absSin(n){return Math.abs(sin(n))}
  for(let i=0;i<48;i++)fly.push(piece(scene,gem,i%3?0xffdd64:0xc0fff6,0,0,0,.039,.092,.039));
  return (renderer,W,H,k,id)=>{
   const wood=id==='wood',t=k*4,u=smooth(k),n=W/H;
   banks[0].visible=!wood;banks[1].visible=wood;
   const color=wood?0xa3d7ca:0x555890;
   scene.background=new T.Color(color);scene.fog=new T.FogExp2(color,.057);
   grow(k,t);
   for(let i=0;i<fly.length;i++){
    const m=fly[i],a=i*2.438+t*.58,r=.64+(i%8)*.386,y=(i*.63+t*.694)%4.28;
    m.position.set(r*sin(a),y,r*cos(a));m.visible=y>.12&&y<4&&r>1.33-u*.63
   }
   const d=(4.37+1.72*u)*max(1,.764/n,H<460?1.44:1),a=.52-.962*u,h=.405+.923*smooth(k*1.75);
   cam.aspect=n;cam.updateProjectionMatrix();cam.position.set(d*sin(a),h+d*.282,d*cos(a));cam.lookAt(0,h,0);renderer.render(scene,cam)
  }
 }
})();
;

// fen-skiff.js
'use strict';
// A folded lotus sail, the village on one bank and the drowned archways
// on the other. The same boat and passengers travel the return crossing.
window.makeGlassBoat=function({batch,look}){
 const T=window.THREE,{sin,cos,PI,min,max,abs}=Math,sides=[-1,1];
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.104,137),sun=new T.DirectionalLight(0xffecd6,1.82);
 sun.position.set(-4,10,9);scene.add(sun,new T.HemisphereLight(0xfff4fd,0xb49ddd,1.807));
 const fen=new T.Color(0x595c9b),ruins=new T.Color(0x34446d);
 scene.background=fen.clone();scene.fog=new T.FogExp2(fen,.028);
 const ink=0x201e42,plum=0x4c2854,bark=0x753644,wood=0xb7523e,copper=0xe77639,
  gold=0xffad3f,yellow=0xffdd65,cream=0xfff9c8,rose=0xdb3461,pink=0xff76ad,
  indigo=0x2e3363,stone=0x535a89,slate=0x7a89ac,violet=0x9147ce,lilac=0xd18afa,
  inkSea=0x133862,blue=0x146d99,pond=0x139496,ocean=0x1d5381,aqua=0x27d9c2,
  cyan=0x6ffbf3,foam=0xccffff,green=0x209364,moss=0x105663;
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),orb=new T.IcosahedronGeometry(1,0),
  spike=new T.ConeGeometry(1,1,6),round=new T.CylinderGeometry(1,1,1,8),dome=new T.CylinderGeometry(.68,1,1,10);
 const mats=new Map(),group=()=>new T.Group(),bank=group(),boat=group(),hull=group();
 const add=(g,c,x,y,z,w,h=w,d=w,geo=cube)=>{
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);
  m.position.set(x,y,z);m.scale.set(w,h,d);return m
 };
 const leafPad=(x,z,s,bloom)=>{
  add(bank,moss,x,.035,z,s,.046,s*.891,round);
  add(bank,green,x,.073,z,s*.893,.038,s*.763,round);
  if(!bloom)return;
  for(let i=0;i<5;i++){
   const a=i*PI/2.5;
   const petal=add(bank,i%2?pink:lilac,x+.26*s*sin(a),s*.294,z+s*.258*cos(a),s*.133,s*.34,s*.218,gem);
   petal.rotation.set(.846,a,0,'YXZ')
  }
  add(bank,yellow,x,s*.29,z,s*.155,s*.219,s*.155,orb)
 };
 const lamp=(g,x,y,z,r)=>{
  add(g,ink,x,y,z,r*.83,r*1.33,r*.83,round);
  add(g,gold,x,y,z,r*.873,r*1.186,r*.873,round);
  add(g,cream,x,y,z,r*.914,r*.826,r*.914,round);
  add(g,wood,x,y+r*.839,z,r*1.154,r*.534,r*1.154,spike);
  add(g,gold,x,y-r*.845,z,r*.33,r*.64,r*.33,gem)
 };
 const rand=(()=>{let n=873095;return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)})();
 function plant(x,z,h,c){
  add(bank,pond,x,h*.47,z,.209,h,.196,round);
  add(bank,cream,x,h,z,1.32,.181,1.32,round);
  add(bank,c,x,h+.366,z,1.38,.637,1.38,dome);
  add(bank,c===violet?pink:cyan,x,h+.842,z,.931,.372,.931,spike);
  for(let k=-2;k<=2;k++)add(bank,cream,x+.504*k,h+.329,z+1.15-.112*k*k,.093,.137,.096,gem)
 }
 function arch(x,z,h){
  for(const side of sides){
   const u=x+side*2.118;
   add(bank,indigo,u,h*.5,z,.981,h,1.237);
   add(bank,stone,u,h*.5,z+.302,.721,h,1.019);
   add(bank,slate,u,h*.51,z+.821,.233,h*.77,.021);
   for(const f of [.273,h-.572,h-.128]){
    add(bank,stone,u,f,z,1.378,.346,1.54);
    add(bank,f<1?ocean:gold,u,f+.151,z,1.399,.069,1.569)
   }
   add(bank,slate,u,h+.291,z,.338,.884,.338,gem);
   add(bank,stone,u-side*.572,h-.523,z,.664,1.79,1.162).rotation.z=side*.796;
   add(bank,green,u+side*.54,h-.235,z+.754,.277,1.056,.188,orb)
  }
  add(bank,stone,x,h-.031,z,4.496,.58,1.47);
  add(bank,slate,x,h+.244,z,4.893,.128,1.51);
  add(bank,indigo,x,h-.075,z+.793,.582,.613,.081).rotation.z=PI/4;
  add(bank,cyan,x,h-.088,z+.85,.206,.261,.074).rotation.z=PI/4
 }
 // Slender rushes in front and mangrove roots behind the captain provide
 // two different rates of parallax without covering the characters.
 for(let j=-28;j<=28;j++){
  const x=2.091*j,z=-17-9*rand();
  add(bank,0x222957,x,1,z-9,3,6+12*rand(),5,orb);
  if(x<2){
   const h=4.238+rand()*5.746;
   for(const s of sides)add(bank,plum,x+s*.454,h*.364,z,.362,h*.81,.312).rotation.z=s*.191;
   add(bank,moss,x,h,z,3.448,3.416,3.481,orb);
   add(bank,0x107779,x,h+1.6,z,2.546,2.167,2.471,orb);
   for(const s of sides)add(bank,green,x+s*1.239,h-2.123,z+2.21,.348,2.526,.38,orb)
  }else{
   const y=rand()*7,z0=-21+rand()*5;
   add(bank,indigo,x,.4,z0,2.182,8.112+y,1.64);
   add(bank,stone,x,4.435+y*.5,z0,2.701,.732,2.141);
   add(bank,violet,x,4.909+y*.5,z0,.566,3.318,.689,gem)
  }
  add(bank,inkSea,x,.195,-9.24,2.47,.927+rand(),2.06,orb);
  if(x<-1)plant(x,-6.89-rand()*2,1.563+rand()*2.49,j%2?pond:violet);
  for(let i=0;i<3;i++){
   const a=x+rand()*1.594,h=.635+rand()*1.652;
   if(x>-.251)add(bank,i%2?cyan:lilac,a,h*.381,-5.953-rand()*1.046,.338,h,.404,spike).rotation.z=rand()-.5;
   if(j%2)add(bank,green,a,.318,3.705+rand()*1.7,.104,.531+rand()*.7,.136,spike).rotation.z=i*.226-.2
  }
  leafPad(x+.681*rand(),3.427+rand()*2.211,.511+.692*rand(),j%3===0);
  leafPad(x-.853,-3.257-rand()*1.186,.762+rand()*.714,j%2===0)
 }
 for(let j=0;j<9;j++)arch(j*5.823+3.584,-7.885-.96*cos(j*2.334),5.962+2.732*sin(j*3.73));
 for(let x=-38;x<0;x+=7.818){
  for(let j of sides)add(bank,bark,x+1.49*j,1.94,-5.961,.204,3.87,.204,round);
  add(bank,bark,x,1.18,-6.066,4.367,2.314,2.176);
  for(const s of sides)add(bank,ink,x+s*2.089,1.28,-4.902,.216,2.316,.213);
  add(bank,wood,x,.885,-4.91,4.561,.174,.33);
  add(bank,gold,x,2.294,-4.815,4.817,.113,.23);
  add(bank,wood,x,2.294,-4.85,4.82,.263,.212);
  for(let j=0;j<3;j++){
   const u=x+(j-1)*1.271;
   add(bank,yellow,u,1.562,-4.964,.624,.846,.135);
   add(bank,bark,u,1.562,-4.897,.063,.877,.054);
   add(bank,bark,u,1.562,-4.895,.675,.076,.054)
  }
  add(bank,pond,x,2.804,-5.795,3.117,1.176,2.316,dome);
  add(bank,rand()>.5?green:violet,x,4.117,-5.795,2.225,1.576,1.714,spike)
 }
 // The channel is a continuous surface. Travelling ripples and a V wake
 // cross its facets, following the hull as it turns in the current.
 const oceanBed=new T.PlaneGeometry(195,168,16,15);
 add(bank,0x14597b,0,-.106,-16,1,1,1,oceanBed).rotation.x=-PI*.5;
 for(let j=0;j<247;j++){
  const x=rand()*90-45,z=rand()*14-8;
  add(bank,j%4?pond:aqua,x,.003,z,.189+rand()*1.063,.008,.029+.079*rand())
 }
 scene.add(batch(bank));scene.add(boat);
 const lightRings=group();
 for(let i=0;i<100;i++){
  const x=rand()*72-36,z=rand()*11-6;
  add(lightRings,i%5?blue:cyan,x,.012,z,.16+rand()*.818,.008,.045)
 }
 const current=batch(lightRings);scene.add(current);
 for(let j=-9;j<=9;j++){
  const x=.301*j,s=j/9,w=1.192-.972*s*s,h=s**6*.582;
  add(hull,ink,x,.072+h,0,.334,.51,w*1.861);
  add(hull,blue,x,.304+h,0,.326,.38,w*1.973);
  add(hull,aqua,x,.468+h,0,.322,.14,w*2.01);
  add(hull,gold,x,.578+h,0,.329,.103,w*2.08);
  add(hull,wood,x,.682+h,0,.295,.123,w*2);
  if(j%3===0&&abs(j)<8)for(const s of sides)add(hull,gold,x,.359+h,s*w,.094,.447,.091)
 }
 for(const j of sides){
  add(hull,ink,0,.423,1.221*j,.273,.273,.051).rotation.z=PI/4;
  add(hull,cream,0,.423,1.254*j,.132,.132,.041).rotation.z=PI/4;
  add(hull,copper,j*2.71,1.416,0,.124,1.212,.14).rotation.z=-.659*j;
  add(hull,yellow,j*3.03,1.887,0,.119,.303,.119,orb)
 }
 // Cotton deck ties and the two contact shadows.
 for(let i of sides){
  add(hull,bark,i*1.513,.503,-.029,.084,.432,1.992);
  add(hull,gold,i*1.514,.742,-.029,.107,.031,1.986);
  add(hull,bark,.041+i*.777,.751,0,.46,.009,.369,round)
 }
 // Stern sail flexes on a gold-tipped mast. The silk is furled during turns.
 const mast=-2.312;
 add(hull,bark,mast,2.426,0,.073,3.229,.073,round);
 add(hull,cream,mast,4.105,0,.148,.277,.148,gem);
 for(const d of sides)add(hull,gold,mast+d*.514,2.347,0,.026,2.939,.026).rotation.z=d*.356;
 const cloth=new T.BufferGeometry(),positions=[],colors=[],uvs=[];
 function leaf(i,j,s){uvs.push([i/10,j/5,s]);positions.push(0,0,0)}
 for(const s of sides)for(let i=0;i<10;i++)for(let j=0;j<5;j++){
  leaf(i,j,s);leaf(i+1,j,s);leaf(i,j+1,s);leaf(i+1,j,s);leaf(i+1,j+1,s);leaf(i,j+1,s);
  const col=new T.Color([foam,cyan,aqua,pond,yellow][j]).toArray();
  for(let n=0;n<6;n++)colors.push(...col)
 }
 const vertices=new T.Float32BufferAttribute(positions,3);
 cloth.setAttribute('position',vertices);cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const clothMesh=new T.Mesh(cloth,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
 clothMesh.frustumCulled=false;boat.add(clothMesh);
 // Prow lantern and the two ribbon tails that signal a ferry to the jetty.
 add(hull,ink,2.23,2.192,0,.066,2.872,.066,round).rotation.z=-.183;
 add(hull,gold,2.265,2.185,0,.036,2.849,.081,round).rotation.z=-.183;
 add(hull,bark,2.817,3.443,0,1.027,.111,.091);
 add(hull,cream,2.518,3.683,0,.126,.297,.126,gem);
 const pennant=[];
 for(let j=0;j<11;j++){
  const shape=group();
  add(shape,rose,0,0,0,.133,j>7?.211:.383,.043);
  add(shape,gold,0,.188,0,.142,.045,.048);
  const tail=batch(shape);boat.add(tail);pennant.push(tail)
 }
 const prow=group(),pendant=group();
 add(pendant,cream,0,-.206,0,.038,.416,.036);
 lamp(pendant,0,-.588,0,.25);
 prow.add(batch(pendant));prow.position.set(3.159,3.419,0);
 boat.add(batch(hull),prow);
 const drops=[];
 for(let j=0;j<44;j++)drops.push(add(scene,j%3?cyan:foam,0,0,0,.126,.077,.057,orb));
 const terra=window.GenPeople.makeNPC('terra');boat.add(terra);terra.scale.multiplyScalar(.938);
 let hero,skin;
 return (renderer,W,H,k,up)=>{
  const next=look();
  if(!hero||skin!==next){
   if(hero)boat.remove(hero);skin=next;hero=window.GenPeople.makeHero(skin);hero.scale.multiplyScalar(.947);boat.add(hero)
  }
  const t=4.3*k,u=.48*k+.52*k*k*(3-2*k),d=up?1:-1,travel=up?u:1-u,x=37*travel-18.5;
  const z=.53*sin(x*.201),yaw=-.104*cos(x*.201),crest=.041*sin(t*5.164);
  boat.position.set(x,crest,z);boat.rotation.set(.054*sin(t*3.949),yaw+(up?0:PI),.034*sin(t*5.173),'YXZ');
  scene.background.copy(fen).lerp(ruins,min(1,max(0,travel*1.95-.462)));scene.fog.color.copy(scene.background);
  current.position.set(-t*.833,.005*sin(2.91*t),.103*cos(t));
  for(let j=0;j<uvs.length;j++){
   const [v,b,side]=uvs[j],width=sin(.921*PI*v)*(.682+.35*sin(k*PI)),fold=sin(v*4-t*3)*.119;
   vertices.setXYZ(j,mast+(.072+width*b)*side,3.996-2.383*v,-d*width*(.16+fold+.876*sin(b*PI)))
  }
  vertices.needsUpdate=true;
  prow.rotation.z=-.102+.164*sin(t*4.268);
  for(let j=0;j<pennant.length;j++){
   const r=pennant[j];
   r.position.set(2.388-j*.121,3.12+sin(j*.514+7.29*t)*(.031+.008*j)-(j>7?.083:0),.043*sin(5.163*t+j*.348));
   r.rotation.z=-.28*cos(j*.514+7.29*t)
  }
  for(let i=0;i<drops.length;i++){
   const a=(i*.2723+t*(i%3?.898:1.422))%1,side=i%2?1:-1;
   const dx=i%3?1.9-a*6.915:2.42-a*1.326;
   const h=i%3?.062+.081*sin(a*PI):.061+(.22+.119*(i%4))*sin(a*PI);
   drops[i].position.set(x+d*dx,h,z+side*(i%3?.937+1.127*a:.434+a*.832)-d*dx*yaw);
   const pulse=sin(a*PI);drops[i].scale.set(.341*pulse,(i%3?.026:.084)*pulse,.082*pulse)
  }
  for(const [actor,j] of [[hero,1],[terra,-1]]){
   actor.position.set(.041+.777*j,.747,d*(.037+.113*j));actor.rotation.y=(up?PI:0)+d*(.899+.086*j+.265*sin(t*1.64-j));
   actor.userData.animate(t,0,0)
  }
  const aspect=W/H,zoom=max(1,.872/aspect)*(H<420?1.333:1),a=.569-.954*k;
  const f=(8.789+1.019*sin(k*PI))*zoom;
  cam.aspect=aspect;cam.updateProjectionMatrix();
  cam.position.set(x+d*f*sin(a),1.677+f*(.18+.092*cos(k*PI*2)),z+f*cos(a));
  cam.lookAt(x,1.853+(H<420?.141:0),z);renderer.render(scene,cam)
 }
};
