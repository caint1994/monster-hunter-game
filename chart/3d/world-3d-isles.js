// strait-land3.js
// Beacon Strait. The same shoreline survey drives the map, footpaths and
// collision checks. Cut each plank and grass border at the water's edge.
window.makeStraitLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE;
 const {W,H,land,trail:soil,pier:wood,dir:dirs,idx,posts,fleet,roadY,strait}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.011;
 let seed=1052;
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
 const ink=0x172244,bark=0x5a3444,cedar=0xa2483e,peach=0xffc077,gold=0xffb433;
 const red=0xe43645,pink=0xff6e83,mint=0x7ff8d7,lemon=0xffec8c,water=-.515,deck=.034;
 const gates=[18,42,66,90,114,138,162];
 const grass=[
  [0x343359,0x108477,0x26a677,0x63be73,0xb5eb78],
  [0x463663,0x1e7875,0x259977,0x47b88a,0x6ceda3],
  [0x403260,0x127372,0x178471,0x39b592,0xb2e87c],
  [0x40305b,0x16716e,0x309979,0x57ac7e,0xbde97c]
 ];
 const road=[0x9c6972,0xd2896c,0xe4a477,0xf8c886,0xffda99];
 const sample=(field,x,z)=>x<-.5||z<-.7||x>=W-.5||z>=H-.7?-80:field[idx(x*16+8,z*16+12)];
 const biome=x=>gates.reduce((k,g)=>k+Number(x>=g),0);
 function shore(m,a,b,g){
  const tier=p=>-.14+.043*sin(p[0]*3+p[1]);
  const A=at(a,tier(a)),B=at(b,tier(b));
  quad(m,g[3],at(a),A,B,at(b));
  quad(m,g[0],A,at(a,-.58),at(b,-.58),B);
  const dx=b[0]-a[0],dz=b[1]-a[1],k=(.26+.12*sin(a[1]*2.1+a[0]))/max(.01,hypot(dx,dz));
  const curl=(p,r)=>[p[0]-dz*r*k,water+.016,p[1]+dx*r*k];
  quad(m,0x2098ac,at(a,water+.016),at(b,water+.016),curl(b,1.26),curl(a,1.26));
  if(random()<.63)quad(m,0x85eddf,curl(a,1.26),curl(b,1.26),curl(b,1.64),curl(a,1.55))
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
 const grain=[0xb5684b,0xc47950,0xd78051,0xb25f49,0xe19154,0xd5774d];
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
   tri(m,random()>.39?0xffba69:0x98403f,knot(l,d-w),knot(l+.038,d-.11),knot(l,d+w))
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,max(-18,sample(land,x,z))+1.5,max(-18,sample(soil,x,z))+1.81,max(-16,sample(wood,x,z))+4]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  const ground=max(a[2],b[2],c[2],d[2])>0,board=max(a[4],b[4],c[4],d[4])>0;
  if(!(ground||board))continue;
  const m=tile(x,z),g=grass[biome(x)%grass.length];
  if(board)jetty(m,[a,b,c,d],dirs[idx(x*16,z*16)]);
  if(!ground||min(a[4],b[4],c[4],d[4])>1)continue;
  patch(m,[a,b,c,d],g);
  if(c[2]<10||c[4]>-6)continue;
  const u=x+.49*(random()-.5),v=z+.49*(random()-.5),w=.11+random()*.21;
  if(c[3]>0){
   if(random()<.67)disk(m,choice([road[0],road[4]]),u,.015,v,w,.082,5)
  }else if(random()<.57){
   for(let i=-1;i<=1;i++)tri(m,i?g[1]:g[4],[u-.063,.017,v],[u+.076,.017,v+.085],[u+.19*i,w*.93,v+.14*i])
   if(random()<.49){
    const col=choice([0xfa658e,0xffcdc4,0xffee84,0xeba1ed,0xc682e6]);
    for(let i=-1;i<=1;i++){
     const h=.113+random()*.17,y=v+i*.074;
     mound(m,col,u+i*.09,h*.62,y,.091,h*.68,.1,4,.034)
    }
   }
  }else if(random()<.4){
   mound(m,g[0],u,.008,v,.17,.113,.123,5,.072)
  }
 }
 // Eight channels cut through the archipelago. The shelves brighten
 // where the water meets land and around the iron feet of the causeway.
 const waves=[0x173467,0x163d73,0x144f84,0x165f90,0x136d96,0x1289a0,0x1e9fa8];
 const sea=sheet();
 for(let x=-112;x<W+112;x+=16)for(let z=-112;z<H+112;z+=16){
  quad(sea,waves[1],[x,-.6,z],[x,-.6,z+16],[x+16,-.6,z+16],[x+16,-.6,z])
 }
 base.add(shape([sea]));
 const free=(x,z)=>max(sample(land,x,z),sample(wood,x,z));
 const separation=(x,z)=>min(...fleet.map(([u,v])=>hypot(x-(u-8)/16,z-(v-12)/16)));
 for(let x=-12;x<W+12;x+=2)for(let z=-12;z<H+12;z+=2){
  const depth=free(x,z);
  const v=sin(x*.132+z*.215)+cos(z*.624-x*.152)+sin(.233*x+.913*z)*.33;
  const shade=min(5,max(0,floor(2.9+v*.991+(depth>-22?1.46:0)))),m=tile(x,z);
  const a=[x-1,water,z-1],b=[x-1,water,z+1],c=[x+1,water,z+1],d=[x+1,water,z-1];
  tri(m,waves[shade],a,b,c);tri(m,waves[shade+(random()<.31)],a,c,d);
  if(depth>0)continue;
  if(random()<.67){
   const i=x+1.45*random()-.72,j=z+1.45*random()-.72,r=.23+.7*random();
   tri(m,random()<.18?0x54d2cf:waves[5],[i-r,water+.008,j],[i,water+.009,j+.083],[i+r,water+.008,j])
  }
  // Keep the rescue boat channel clear beyond the southern shore.
  if(depth>-21||random()>.087||z>=110||x>174||separation(x,z)<3.5)continue;
  const w=.44+random()*.67,h=.224+random()*.707,tall=depth<-57&&random()<.42&&abs(roadY(x)-z)>4;
  disk(m,0x2ac0c9,x,water+.014,z,w*1.46,w*.84,7);
  disk(m,0x153665,x,water+.018,z,w*1.24,w*.7,6);
  if(!tall){
   mound(m,0x454769,x,water,z,w,h,w*.68,6,.171);
   mound(m,0x727597,x-.214,water,z+.187,w*.61,h*.82,w*.455,5,-.16);
   if(random()<.38)mound(m,0xff9362,x,water+h*.74,z,.134,.22,.162,4,.074)
  }else{
   const b=sheet();
   rod(b,0x343159,0,-.59,0,w,h,w*.743,7);
   rod(b,0x2e9f79,0,h-.628,0,w*.77,.14,w*.62,7);
   const ht=1.44+random()*2.12;
   rod(b,bark,0,h-.5,0,.163,1,.127,5);
   for(let j=0;j<3;j++){
    const r=(.69-.121*j)*ht*.57;
    mound(b,[0x133b4c,0x145662,0x20826e][j],0,h-.247+ht*.217*j,0,r,.51*ht,r,6,.23)
   }
   landmark(shape([b]),x,z,ht*.73,ht*.73,h+ht)
  }
 }
 // Navigation lamps and cleats along the bridges. Keep every avatar
 // approach clear, even where the two-pixel survey rounds across a tile.
 const lamps=new Set(strait.lights.filter(l=>!l[3]).map(([u,v])=>u+','+(v+25)));
 function clear(x,z,r){
  for(let i=round(x)-1;i<=round(x)+1;i++)for(let j=round(z)-1;j<=round(z)+1;j++){
   if(hypot(x-i,z-j)<r&&!world.blocked.has(i+','+j))return false
  }
  return true
 }
 for(const [u,v] of posts){
  let x=(u-8)/16,z=(v-12)/16;
  if(gates.some(g=>abs(x-g)<1.11&&abs(z-roadY(g))<3.3))continue;
  if(!clear(x,z,.61)){
   const dx=wood[idx(u-4,v)]-wood[idx(u+4,v)],dz=wood[idx(u,v-4)]-wood[idx(u,v+4)];
   const f=.35/max(1,hypot(dx,dz));x+=f*dx;z+=f*dz;
   if(!clear(x,z,.561))continue
  }
  const m=tile(x,z),lamp=lamps.has(u+','+v);
  rod(m,bark,x,-.584,z,.155,.93,.142,5);
  rod(m,ink,x,.294,z,.196,.117,.2,5);
  rod(m,gold,x,.376,z,.207,.051,.2,5);
  if(!lamp)continue;
  rod(m,cedar,x,.42,z,.14,.134,.24,6);
  rod(m,ink,x,.554,z,.243,.09,.193,6);
  rod(m,random()>.3?lemon:mint,x,.641,z,.164,.34,.181,6);
  rod(m,red,x,.981,z,.247,.058,.233,6);
  mound(m,ink,x,1.036,z,.238,.155,.238);
  if(sample(land,x,z)>-4)continue;
  const side=z>roadY(x)?1:-1;
  for(let j=0;j<4;j++)disk(m,j===1?lemon:0xf5a567,x+.12*sin(j),water+.025,z+side*(.25+j*.31),.31-j*.054,.081,4)
 }
 // Each of the old cutters has a coloured pennant and two striped sails,
 // or a small lit wheelhouse. The hull rocks about its own waterline.
 const boats=[];
 for(const [u,v] of fleet){
  const x=(u-8)/16,z=(v-12)/16,s=sheet(),col=choice([red,0xff7251,0x37cdd8,0xfda547,pink]);
  const hull=(y,r,j)=>[sin(tau*j/8)*r*2.49,y+abs(sin(tau*j/8))**6*.2,cos(tau*j/8)*r*.731];
  const bands=[[-.81,.68],[-.27,.82],[.062,.948],[.135,.968],[.282,1]];
  for(let j=0;j<8;j++){
   for(let k=0;k<bands.length-1;k++){
    const lo=i=>hull(...bands[k],i),hi=i=>hull(...bands[k+1],i);
    quad(s,[0x78253d,col,0xffedb6,ink][k],lo(j),lo(j+1),hi(j+1),hi(j))
   }
   tri(s,0xae5e37,[0,.228,0],hull(.282,1,j),hull(.282,1,j+1))
  }
  rod(s,bark,0,.22,0,.071,3.694,.049,6);
  rod(s,gold,0,3.835,0,.118,.113,.118,6);
  tri(s,col,[0,3.849,0],[1.01,3.74,.092],[0,3.51,0]);
  tri(s,lemon,[.24,3.821,.022],[.463,3.8,.035],[.24,3.561,.018]);
  if(random()<.74){
   for(const d of both){
    const edge=(i,j)=>{
     const t=i/7;
     return [d*(.13+(1-t)*1.793*j),.63+t*(d<0?2.959:2.701),d*.128*j+.304*sin(j*PI)*(1-t)]
    };
    for(let k=0;k<7;k++)for(const j of [0,.5]){
     const tone=(k+(d<0?2:0))%4===0?col:j?0xffe7b6:0xfffbe3;
     quad(s,tone,edge(k,j),edge(k+1,j),edge(k+1,j+.5),edge(k,j+.5))
    }
   }
  }else{
   girder(s,[-1.31,.729,0],[.44,.729,0],.519,0xffc582,0xfef6cb,.431);
   girder(s,[-1.45,1.182,0],[.558,1.182,0],.625,col,col,.104);
   for(let j=0;j<3;j++)girder(s,[-1.157+.514*j,.773,-.564],[-1.157+.514*j,.773,.564],.189,ink,0x254a70,.188);
   for(let j=0;j<3;j++)girder(s,[-1.157+.514*j,.773,-.569],[-1.157+.514*j,.773,.569],.141,gold,gold,.14);
   girder(s,[.94,.303,-.29],[.94,.303,.29],.257,0xa75242,0xd3824b,.22)
  }
  const q=landmark(shape([s]),x,z,5.1,2.16,4.074);
  boats.push([q,x,random()*tau]);
  for(let j=0;j<7;j++)disk(tile(x,z),j===0?ink:j%2?0x206488:col,x+.123*sin(j),water+.025,z+j*.247,2.544/(1+.57*j),j===0?1.02:.066,6)
 }
 // The channel floats mark deep water. The paired bars are visible even
 // with reduced motion, when the sea and birds pause.
 for(const [u,v,c] of strait.buoys){
  const x=(u-8)/16,z=(v-12)/16,m=tile(x,z),col=Number('0x'+c.slice(1));
  disk(m,0x52dfdf,x,water+.027,z,.646,.397,8);
  rod(m,ink,x,-.6,z,.43,.311,.43,6);
  rod(m,col,x,-.296,z,.402,.24,.185,6);
  rod(m,ink,x,-.064,z,.092,.288,.077,6);
  rod(m,col,x,.206,z,.123,.201,.123,6);
  mound(m,lemon,x,.407,z,.131,.093,.131,6)
 }
 // The old regatta rigging survives in the middle of each reach. The
 // cords hang well above the Seeker and the main navigation line.
 for(const x of [11,31,54,78,101,127,152]){
  const z=roadY(x),b=sheet(),span=3.053,h=4.867;
  for(const d of both){
   const u=d*span;
   rod(b,ink,0,-.6,u,.221,1.323,.196,6);
   rod(b,cedar,0,.713,u,.132,4.331,.101,6);
   rod(b,gold,0,.503,u,.23,.17,.21,6);
   for(let j=0;j<4;j++)rod(b,j%2?gold:ink,0,h-.29-j*.138,u,.143,.147,.143,6);
   rod(b,ink,0,4.98,u,.192,.088,.19,6);
   rod(b,lemon,0,5.062,u,.153,.383,.166,6);
   mound(b,red,0,5.444,u,.221,.219,.221,6);
   girder(b,[0,.019,u],[0,-.079,u-d*1.289],.191,bark,peach,.079)
  }
  const P=(i,j=0)=>[j*.258,h-.617*sin(i*PI/12)-j,(i/6-1)*span];
  for(let i=0;i<12;i++){
   quad(b,ink,P(i),P(i+1),P(i+1,.051),P(i,.051));
   const col=[0xffefb9,0xfc4c55,0xffc24d,0x45cbd0][(x+i)%4];
   tri(b,col,P(i+.097,.041),P(i+.881,.041),P(i+.467,.476));
   if(i%3===0)tri(b,lemon,P(i+.261,.09),P(i+.637,.09),P(i+.47,.31))
  }
  landmark(shape([b]),x,z,.66,span*2+.41,5.672)
 }
 // Wind-pruned maritime pines on the unwalkable shore. A pale cap on
 // the windward face and stepped canopies keep the silhouettes distinct.
 const planted=[];
 for(let i=0;i<14000&&planted.length<101;i++){
  const x=round(random()*(W-2)),z=round(random()*(H-2));
  const depth=sample(land,x,z);
  if(depth>6||depth<-8||sample(wood,x,z)>-21||!clear(x,z,1.02))continue;
  if(world.sites.some(([u,v,a,b])=>abs(x-u)<a+1.8&&z<v+1.72&&z>v-b-1.71))continue;
  if(planted.some(([u,v])=>hypot(x-u,z-v)<2.35))continue;
  planted.push([x,z]);
  const m=sheet(),h=1.533+random()*2.89,g=grass[biome(x)%grass.length];
  rod(m,g[0],0,-.598,0,.712,.561,.54,6);rod(m,g[2],0,-.037,0,.547,.117,.437,6);
  rod(m,bark,0,.028,0,.157,h*.665,.104,5);
  for(let k=0;k<3;k++){
   const w=h*(.302-.054*k),y=h*(.166+.225*k);
   const point=(a,r,j,s=0)=>[sin(a*PI/3)*w*r+h*.05*k+s,y+j*h,cos(a*PI/3)*w*r];
   for(let j=0;j<6;j++){
    const a=point(j,1,0),b=point(j+1,1,0),c=point(j+1,.52,.22,.11),d=point(j,.52,.22,.11);
    quad(m,j>3?g[k]:[0x174961,0x0f716c,0x259172][k],a,b,c,d);
    tri(m,k===2&&j>3?g[4]:g[k+1],c,d,point(0,0,.438,.28))
   }
  }
  landmark(shape([m]),x,z,h*.77,h*.69,h*1.09)
 }
 // Duskport across the shipping lane. The clock remains a minute short
 // of midnight. The glass colour chosen on the route lights the quay.
 const port=sheet(),windows=sheet(),blueWindows=sheet();
 const dock=(x,z,w,d,h,col)=>girder(port,[x,(-.6+h)*.5,z-d/2],[x,(-.6+h)*.5,z+d/2],w*.5,col,col,(h+.6)*.5);
 const pane=(x,y,z,w,h)=>{
  const a=[x,y,z-w],b=[x,y+h,z-w],c=[x,y+h,z+w],d=[x,y,z+w];
  quad(windows,lemon,a,b,c,d);quad(blueWindows,0x7bf3ff,a,b,c,d)
 };
 for(let i=0;i<44;i++){
  const z=i*3.49-18,x=213+4.7*sin(i*.73),h=1.74+random()*4.73;
  dock(x,z,6.3,3.64,h,choice([0x372851,0x343664,0x4a3057]));
  const tint=choice([0x90335a,0x67355f,0x8a4651]);
  for(const s of both){
   const a=[x-3.48,h,z+s*1.921],b=[x+3.48,h,z+s*1.921];
   quad(port,tint,a,b,[x+3.31,h+1.672,z],[x-3.31,h+1.672,z]);
   tri(port,0x7a4775,a,[x-3.31,h+1.672,z],[x-3.47,h,z]);
   for(let j=1;j<h-.68;j+=1.33)if(random()<.72)pane(x-3.18,h-j,z+s*.831,.287,.59)
  }
  dock(x+1,z-.983,.61,.749,h+1.641,ink)
 }
 for(let i=0;i<18;i++){
  const z=i*5.6-9,x=204.9+1.7*cos(.68*i),h=.282+random()*.28;
  dock(x,z,6.9,5.73,h,ink);
  for(let k=-2;k<3;k+=2){
   rod(port,ink,x-3.17,h,z+k,.13,1.12,.13,5);
   pane(x-3.185,h+.974,z+k,.249,.44);
   for(let j=0;j<3;j++)disk(port,j===0?0xffda92:0xaa656b,x-4.61-j*.94,water+.042,z+k,.291,.32-j*.042,5)
  }
 }
 for(let i=0;i<10;i++)mound(port,choice([0x27234b,0x34214a,0x342957]),200+random()*2,-.7,31+8.2*sin(i*2.3),2.22,1.51+1.34*random(),2.47,6);
 for(let j=0;j<5;j++)rod(port,j%2?0xffdaae:0xcb2946,201,.892+j*1.121,31,1.52-.161*j,1.121,1.52-.161*(j+1),10);
 for(let j=0;j<3;j++)rod(port,ink,201,6.47+j*.182,31,1.146+j*.096,.185,1.241+j*.096,10);
 rod(port,ink,201,7,31,.985,1.47,.9,10);
 for(const light of [windows,blueWindows]){
  rod(light,light===windows?gold:mint,201,7.085,31,1,1.197,1,10);
  rod(light,0xfffefe,201,7.501,31,1.017,.432,1.017,10)
 }
 mound(port,red,201,8.41,31,1.321,1.19,1.321,10);
 rod(port,ink,201,9.52,31,.06,.863,.06);
 tri(port,red,[201,10.33,31],[201,9.74,31],[201,10.12,32.42]);
 dock(205,43,3.74,3.61,7.361,0x393360);
 mound(port,0xbd4358,205,7.245,43,2.831,3.092,2.83,4);
 const clock=(x,r,c)=>{
  const P=i=>[x,5.74+r*sin(i*PI/8),43+r*cos(i*PI/8)];
  for(let i=1;i<15;i++)tri(port,c,P(0),P(i),P(i+1))
 };
 clock(203.11,1.549,ink);clock(203.094,1.406,0xffcc73);
 for(let n=0;n<12;n++){
  const t=n*PI/6,k=n%3?.043:.074;
  const mark=r=>[203.062,5.74+cos(t)*r,43+sin(t)*r];
  girder(port,mark(n%3?1.255:1.153),mark(1.358),k,ink)
 }
 girder(port,[203.034,5.59,43],[203.034,6.902,42.881],.046,ink);
 girder(port,[203.01,5.621,43],[203.01,6.556,43],.067,ink);
 girder(port,[202.89,5.74,43],[203.11,5.74,43],.143,ink);
 // One skyline, two separate lamp palettes. Only the light layer changes.
 const town=shape([port]),goldLit=shape([windows],true),blueLit=shape([blueWindows],true);
 dynamic.add(town,goldLit,blueLit);
 // Moonrise through a band of apricot clouds. The vault is centered on
 // the lens so the moon stays at the same bearing along the whole route.
 const vault=sheet(),stops=[
  [-1,0x594067],[-.16,0x9f7198],[-.035,0xff947b],[.016,0xffb37e],
  [.081,0xf78881],[.182,0xb96087],[.303,0x724682],[.58,0x393462],[.9,0x212449],[2,0x181d3a]
 ];
 const rim=(a,k,r=91)=>[r*sin(a),r*k,r*cos(a)];
 for(let i=0;i<22;i++){
  const a=i*tau/22,b=(i+1)*tau/22;
  for(let j=1;j<stops.length;j++){
   const [v,c]=stops[j-1],[u,d]=stops[j],lo=new T.Color(c),hi=new T.Color(d),n=j<2||j>7?1:6;
   for(let k=0;k<n;k++){
    const l=v+k*(u-v)/n,h=l+(u-v)/n;
    const col=lo.clone().lerp(hi,k/n).toArray(),top=lo.clone().lerp(hi,(k+1)/n).toArray();
    vault.v.push(...rim(a,l),...rim(a,h),...rim(b,h),...rim(a,l),...rim(b,h),...rim(b,l));
    vault.c.push(...col,...top,...top,...col,...top,...col)
   }
  }
 }
 const bearing=PI-1.6;
 for(const [d,c,r] of [[5.743,0xff9484,88],[5.091,0xffc68a,87],[4.737,0xffe391,86],[4.298,0xfff6d5,85]]){
  const p=i=>[r*sin(bearing)+d*sin(i*tau/32)*cos(bearing),.126*r+d*cos(i*tau/32),r*cos(bearing)-d*sin(i*tau/32)*sin(bearing)];
  for(let i=1;i<31;i++)tri(vault,c,p(0),p(i),p(i+1))
 }
 for(let i=0;i<155;i++){
  const a=random()*tau,b=.173+random()*.521,k=.00094+random()*.00174;
  quad(vault,i%5?0xffc49a:0xffecbc,rim(a-k,b,83),rim(a,b+k*1.76,83),rim(a+k,b,83),rim(a,b-k*1.76,83));
  if(i%11===0)quad(vault,0xffefb1,rim(a-k*2.86,b,83),rim(a,b+k*.56,83),rim(a+k*2.86,b,83),rim(a,b-k*.56,83))
 }
 for(let i=0;i<44;i++){
  const a=i*tau/44,y=.066+random()*.343,r=.069+random()*.163;
  if(abs(a-bearing)<.19&&y<.191)continue;
  const p=(u,v)=>rim(a+u*r,y+r*v,76);
  const c=y<.19?0xee8c88:y<.32?0x96558b:0x754786;
  tri(vault,c,p(-.99,0),p(-.124,.067),p(.87,-.011));
  for(let j=-1;j<=1;j++){
   const u=.24*j,w=.18+random()*.17,h=.039+random()*.106;
   quad(vault,c,p(u-w,.001),p(u-w*.363,h),p(u+w*.527,h*.725),p(u+w,0))
  }
  tri(vault,y<.19?0xffc193:0xef818f,p(-.99,0),p(.87,-.011),p(.115,-.068))
 }
 for(let j=0;j<2;j++){
  const r=82-j*2,n=103+j*9;
  const k=Array.from({length:n},(_,i)=>{
   const a=i*tau/n,f=sin(7*a+j*2),d=cos(19*a+j);
   return .009-j*.037+.023*f+.012*d+.026*random()-.053*max(0,cos(a-bearing))**7
  });
  for(let i=0;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n,c=k[i],d=k[(i+1)%n];
   const ridge=choice([[0xc16b7b,0xd2737d],[0x864e77,0x935a79]][j]);
   const point=rim(a,c,r),next=rim(b,d,r);
   quad(vault,ridge,rim(a,-.54,r),point,next,rim(b,-.54,r));
   if(d>c)tri(vault,[0xeb8f7c,0xb46879][j],rim(a,c,r-.12),rim(b,d,r-.12),rim(a+.022,c-.048,r-.12))
  }
 }
 const sky=shape([vault],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(sky);
 // Ripples move through a sparse mesh. The warm path follows the moon,
 // with short, offset ribbons disturbed by each wave, never a static stripe.
 const shine=sheet(),lights=[],O=[0,0,0];
 for(let i=0;i<136;i++){
  lights.push([1.19+random()*40,(random()-.5)*1.882,random()*tau,.16+random()*.961]);
  quad(shine,choice([0xffd687,0xf1907d,0xf38378,0xffe4ac]),O,O,O,O)
 }
 const shoal=sheet(),gulls=sheet(),birds=[];
 for(const [u,v,p] of strait.shoals){
  const x=(u-8)/16,z=(v-12)/16;
  for(let j=0;j<3;j++)disk(shoal,j%2?0x143e68:0x189fa9,x-.319*j,water+.023,z+j%2*.224,.187,.094,4)
 }
 for(const [u,v,p] of strait.birds){
  const x=(u-8)/16,z=(v-12)/16;
  for(let j=0;j<3;j++){
   birds.push([x+j*.791,z+(j===1?1:-1)*j,4.731+.73*j+random()*2,p+.691*j]);
   for(const dir of both){
    tri(gulls,0xfff6d4,O,O,O);tri(gulls,ink,O,O,O)
   }
  }
 }
 const moonlight=shape([shine],true),school=shape([shoal],true),flock=shape([gulls],true);
 const birdsPos=flock.geometry.attributes.position,crests=moonlight.geometry.attributes.position;
 flock.geometry.boundingSphere=new T.Sphere(new T.Vector3(W/2,5,H/2),125);
 moonlight.geometry.boundingSphere=new T.Sphere(new T.Vector3(21,water,0),24);
 dynamic.add(moonlight,school,flock);
 function draw(t,cam){
  const {x:cx,z:cz}=cam.position;
  // Hold the distant roofline in front of the sky dome while its
  // silhouette emerges from the mist beyond the last shipping lane.
  const edge=max(0,min(1,(cx-123)/27)),haze=edge*edge*(3-2*edge);
  const scale=60/max(60,215-cx);
  for(const row of [town,goldLit,blueLit]){
   row.visible=haze>0;
   row.scale.set(scale,scale*haze,scale);
   row.position.set(cx*(1-scale),water*(1-scale*haze),cz*(1-scale))
  }
  sky.position.copy(cam.position);moonlight.position.set(cx,0,cz);
  school.position.x=.58*sin(1.2*t);school.position.z=.24*cos(1.766*t);
  for(let i=0;i<lights.length;i++){
   const [a,b,p,w]=lights[i],x=a+.766*sin(t*.719+p),z=.029*x+b*(.34+x*.186)+.12*cos(p+t*1.08);
   const j=i*6,r=w*(.71+.52*cos(t*1.39+p*2))*(.18+a*.051),d=.058+.003*a,y=water+.026+i*.00004;
   crests.setXYZ(j,x-d,y,z);crests.setXYZ(j+1,x,y,z+r);
   crests.setXYZ(j+2,x+d,y,z);crests.copyAt(j+3,crests,j);
   crests.copyAt(j+4,crests,j+2);crests.setXYZ(j+5,x,y,z-r)
  }
  crests.needsUpdate=true;
  for(let i=0;i<birds.length;i++){
   const [a,b,h,p]=birds[i],s=t*.341+p*.171,flap=.117*sin(t*5+p);
   const x=a+cos(s)*7,z=b+sin(s)*6,y=h+.612*sin(t*.512+p);
   for(const dir of both){
    const j=i*12+(dir===1?6:0),dx=cos(s)*.307*dir,dz=sin(s)*.307*dir;
    birdsPos.setXYZ(j,x+.091*sin(s),y,z-.091*cos(s));
    birdsPos.setXYZ(j+1,x+dx,y+flap+.086,z+dz);
    birdsPos.setXYZ(j+2,x-.081*sin(s),y,z+.081*cos(s));
    birdsPos.copyAt(j+3,birdsPos,j+1);
    birdsPos.setXYZ(j+4,x+1.61*dx+.074*sin(s),y+flap*1.95,z+1.61*dz-.074*cos(s));
    birdsPos.setXYZ(j+5,x+.61*dx,y+flap+.052,z+.61*dz)
   }
  }
  birdsPos.needsUpdate=true;
  for(const [obj,x,p] of boats){
   if(!obj.visible)continue;
   // Landmark geometry is batched into world space. Rotate about the
   // centre of the hull, correcting the offset around the world origin.
   const roll=.042*sin(t*1.28+p);
   obj.rotation.z=roll;
   obj.position.set(x*(1-cos(roll)),.084*sin(t*1.76+p)-x*sin(roll),.063*cos(t*.9+p))
  }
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
  chunk.name='Strait';dynamic.add(chunk);sections.push(chunk)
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
  blueLit.visible=town.visible&&p?.roads?.strait?.beam==='blue';goldLit.visible=town.visible&&!blueLit.visible
 }
};
;

// strait-props.js
window.makeStraitProps=function(base,helper){
 'use strict';
 const {batch,dynamic,landmark}=helper;
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x151831,slate=0x303967,steel=0x5e759c,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,oak=0xb95837,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  pine=0x146554,red=0xe33543,coral=0xff7750,teal=0x135c70,sea=0x19a9c1,ice=0x83f4e7;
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
  updates.push((t,p,cam,film,world)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film,world)
  });
  return m
 }
 function lamp(g,x,y,z,r=.19,c=sun){
  tube(g,ink,x,y-r,z,r*1.35,.58*r);tube(g,c,x,y,z,r,1.66*r);
  tube(g,teal,x,y+1.071*r,z,1.47*r,.95*r,.38);gem(g,gold,x,y+r*1.67,z,r*.42)
 }
 const wine=0x802542,azure=0x37e6ff,navy=0x1a3157;
 function rim(g,c,x,y,z,r,s=.09,n=16){
  for(let i=0;i<n;i++){const a=tau*i/n,b=tau*(i+1)/n;
   beam(g,c,x+r*cos(a),y+r*sin(a),z,x+r*cos(b),y+r*sin(b),z,s)}
 }
 function sparkle(g,x,y,z,r,c=sun){
  gem(g,c,x,y,z,r*.35,r,r*.35);gem(g,c,x,y,z,r*.79,r*.23,r*.26)
 }
 // Keep the deck inside each blocked rectangle. The row in front stays walkable.
 function deck(g,w,d){
  box(g,navy,0,.124,0,w,.26,d);
  box(g,honey,0,.238,0,w+.03,.063,d+.03);
  for(let j=-3;j<=3;j++)box(g,j%2?wood:oak,j*w/7,.289,0,w/7-.023,.048,d);
  for(const a of both)for(const b of both){
   const x=(w/2-.18)*a,z=(d/2-.18)*b;
   tube(g,navy,x,.221,z,.186,.493);tube(g,gold,x,.464,z,.188,.072)
  }
 }
 function dial(g,x,y,z,r){
  for(const [i,c] of [ink,honey,gold,navy,teal].entries())disc(g,c,x,y,z+i*.054,r*(1-.059*i),i?.065:.25);
  for(let i=0;i<16;i++){
   const a=i*PI/8;
   box(g,i%4?ivory:gold,x+r*.676*sin(a),y+r*.676*cos(a),z+.286,.043,r*(i%4?.087:.21),.047).rotateZ(-a)
  }
 }
 function arrow(g,c,h,w){
  box(g,c,0,h/2,0,w,h,.111);
  for(const k of both)beam(g,c,k*w*1.77,h-w*1.87,0,0,h+.02,0,w);
  disc(g,ink,0,0,0,w*1.57,.173);disc(g,gold,0,0,.111,w)
 }
 const entry=(f,i)=>f?.page==='entry'&&f.n===i&&!f.replay;
 const solved=(p,f,i,speed=1)=>p.step>i?entry(f,i)?min(1,f.age*speed):1:0;
 function pane(g,x,y,z,w,h){
  box(g,shade,x,y,z,w+.123,h+.123,.112);box(g,gold,x,y,z+.05,w,h,.083);
  box(g,sun,x,y+.082,z+.095,w-.09,h-.202,.038);
  box(g,wood,x,y,z+.117,.066,h,.069);box(g,wood,x,y+.082,z+.117,w,.064,.069)
 }
 function hut(g,w,c,trim){
  deck(g,w,3.66);
  box(g,honey,0,1.6,-.21,w-.69,2.52,2.31);
  for(let i=-4;i<=4;i++)box(g,oak,i*(w-.77)/8,1.6,.973,.065,2.544,.08);
  for(const k of both){
   const a=(w/2-.442)*k;
   box(g,wood,a,1.587,.967,.238,2.57,.207);pane(g,a*.666,1.847,1.039,.845,1.088);
   lamp(g,a,2.07,1.27,.185);
   const b=group(g,a+k*.14,1.73,-.19);b.rotation.y=k*PI/2;pane(b,0,0,0,1.19,1.064)
  }
  box(g,shade,0,1.377,1.045,1.26,2.153,.256);
  box(g,oak,0,1.34,1.196,1.061,2.049,.121);pane(g,0,1.847,1.289,.854,.911);
  disc(g,gold,.347,.984,1.309,.097);
  box(g,navy,0,2.861,-.076,w,.237,3.306);
  box(g,gold,0,3.016,-.076,w,.066,3.396);
  const roof=group(g,0,3.646,-.076);
  roof.scale.set(w*.704,1.181,2.373);tube(roof,c,0,0,0,1,1,.592,4).rotateY(PI/4);
  box(g,shade,0,4.251,-.076,w*.643,.151,2.056);
  box(g,trim,0,4.353,-.076,w*.651,.098,2.094);
  for(let i=-4;i<=4;i++){
   const a=i*w/9;
   box(g,i%2?ivory:trim,a,2.772,1.356,w/9-.013,.206,.873).rotateX(.331);
   box(g,i%2?ivory:trim,a,2.496,1.719,w/9-.013,.273,.113)
  }
 }
 // The two tickets are printed a day apart but show the same departure time.
 {
  const x=10,z=15.5,g=group();hut(g,4.66,wine,red);
  box(g,navy,0,1.034,1.319,1.23,.568,.229);
  box(g,ink,0,1.139,1.448,1.051,.133,.065);
  box(g,gold,0,.839,1.547,1.363,.079,.493);
  box(g,gold,0,3.791,1.529,2.688,1.249,.239);
  box(g,ink,0,3.791,1.678,2.511,1.093,.102);
  // Seven segment clock.
  for(const k of both)disc(g,sun,0,3.791+.184*k,1.765,.062);
  for(const [u,n] of [[-1.014,1],[-.556,1],[.438,5],[.918,9]]){
   for(const k of both)box(g,sun,u+(n===5&&k>0?-.149:.149),3.791+.175*k,1.765,.077,.317,.063);
   if(n!==1){
    for(let i=-1;i<=1;i++)box(g,sun,u,3.791+i*.352,1.764,.32,.075,.063);
    if(n===9)box(g,sun,u-.149,3.966,1.765,.077,.317,.063)
   }
  }
  const m=landmark(g,x,z,4.81,3.79,4.54);
  for(let j=0;j<2;j++){
   const stub=group();box(stub,ivory,0,0,0,.895,.434,.063);
   box(stub,sea,-.299,0,.044,.19,.419,.039);
   for(let i=0;i<5;i++)box(stub,shade,-.11+i*.081,0,.044,i%2?.038:.056,.234,.039);
   disc(stub,red,.317,-.057,.056,.096);
   animate(stub,x,1.13,z+1.506,m,(o,t,p,f)=>{
    const a=solved(p,f,0,.944);
    o.visible=!j||a>0;o.position.x=x+(j?-.22:.22)*a;
    o.position.y=1.21+.368*a+(j?-.16:0)+.04*sin(3*t);
    o.position.z=z+1.561+a*(j?.217:.363);o.rotation.z=(j?.296:-.124)*a
   })
  }
 }
 // Fog station. The four pips echo the call as it is played.
 {
  const x=30,z=82.5,g=group();deck(g,4.61,4.07);
  for(const k of both){
   for(const b of both)beam(g,navy,k*1.93,.31,b*1.193,k*1.536,4.88,b*.461,.268);
   beam(g,honey,k*1.71,3.284,.659,k*.738,4.583,.078,.22);
   lamp(g,k*1.87,.943,1.34,.26)
  }
  box(g,wood,0,4.656,0,4.327,.31,1.97);
  box(g,gold,0,4.861,0,4.433,.109,2.124);
  const roof=group(g,0,5.266,0);
  roof.scale.set(3.152,.766,1.867);tube(roof,red,0,0,0,1,1,.466,4).rotateY(PI/4);
  box(g,wine,0,5.714,0,2.231,.16,1.384);
  for(let i=0;i<4;i++)disc(g,ink,(i-1.5)*.51,4.676,1.016,.186);
  const horn=group(g,1.478,3.779,.517);horn.rotation.order='YXZ';horn.rotation.y=-.727;horn.rotation.z=-PI/2;
  tube(horn,honey,0,0,0,.15,1.361,3.45);tube(horn,gold,0,.719,0,.55,.14);tube(horn,navy,0,.798,0,.435,.042);
  const m=landmark(g,x,z,4.79,4.11,5.88),bell=group();
  tube(bell,ink,0,-.265,0,.144,.53);tube(bell,honey,0,-.654,0,.802,.556,.464);
  tube(bell,gold,0,-1.306,0,1.027,.841,.773);tube(bell,honey,0,-1.844,0,1.277,.26,.799);
  tube(bell,sun,0,-2.014,0,1.307,.162);tube(bell,shade,0,-2.128,0,1.133,.086);
  orb(bell,honey,0,-2.273,0,.333);
  animate(bell,x,4.506,z,m,(o,t,p,f)=>{
   const a=entry(f,1)?Math.max(0,1-.416*f.age):f?.page==='horn'&&f.notes?.length?max(0,1-(f.moveAge??0)):0;
   o.rotation.z=(.026+.42*a)*sin(t*7.5)
  });
  for(let i=0;i<4;i++){
   const light=group();disc(light,i?azure:sun,0,0,0,.141);
   animate(light,x+(i-1.5)*.51,4.676,z+1.07,m,(o,t,p,f)=>o.visible=p.step>1||f?.page==='horn'&&f.notes?.length>i)
  }
 }
 // Tide gauge. Match the white marks on both cylinders to the notch on the dial.
 {
  const x=53,z=22,g=group();deck(g,4.72,3.851);
  box(g,navy,0,1.37,0,2.4,2.15,1.111);box(g,gold,0,.636,0,2.571,.17,1.214);
  for(const k of both){
   const a=k*1.88;
   tube(g,navy,a,1.828,.316,.425,2.935);
   for(const y of [.46,3.264])tube(g,honey,a,y,.316,.504,.25);
   for(let j=0;j<6;j++)box(g,j===2?white:gold,a-.104*k,.801+j*.421,.804,j===2?.68:.265,.067,.079)
  }
  dial(g,0,3.612,.307,1.674);
  const m=landmark(g,x,z,4.82,3.91,5.411);
  const level=(p,f)=>p.step>2?2:f?.page==='tide'?f.level??5:5;
  const water=group(),needle=group();
  for(const k of both)tube(water,azure,k*1.88,.5,.316,.438,1);
  animate(water,x,.611,z,m,(o,t,p,f)=>o.scale.y=.22+.421*level(p,f));
  arrow(needle,coral,1.237,.145);
  animate(needle,x,3.612,z+.754,m,(o,t,p,f)=>o.rotation.z=(2-level(p,f))*PI/4)
 }
 // The mail bag rises out of the salvage pool.
 {
  const x=54,z=81.5,g=group();deck(g,4.786,3.631);
  box(g,teal,1.353,.342,0,1.939,.083,2.996);
  for(const k of both){
   beam(g,steel,-1.05+1.07*k,.38,0,-1.21,4.589,0,.313,.435);
   beam(g,navy,-1.241,3.219,0,1.782,4.561,0,.174);
   box(g,navy,-1.05+k*1.041,.482,0,.561,.388,.748)
  }
  box(g,honey,0,4.671,0,4.68,.488,.586);box(g,gold,0,4.94,0,4.731,.091,.606);
  for(let i=0;i<8;i++)box(g,ink,-1.853+i*.486,4.673,.311,.125,.452,.071).rotateZ(-.505);
  disc(g,ink,1.373,4.699,.363,.436,.281);disc(g,gold,1.373,4.699,.521,.263);
  disc(g,navy,-.976,2.099,.274,1.19,.379);
  const m=landmark(g,x,z,4.87,3.811,5.198),wheel=group(),cable=group(),bag=group();
  rim(wheel,honey,0,0,0,1.069,.19);disc(wheel,gold,0,0,.155,.309,.292);
  for(let j=0;j<8;j++)beam(wheel,gold,0,0,0,1.138*cos(j*PI/4),1.138*sin(j*PI/4),0,.133);
  const lift=(p,f)=>solved(p,f,3,.615);
  animate(wheel,x-.976,2.099,z+.651,m,(o,t,p,f)=>o.rotation.z=lift(p,f)*tau);
  box(cable,ink,0,-.5,0,.082,1,.081);
  animate(cable,x+1.373,4.623,z+.295,m,(o,t,p,f)=>o.scale.y=3.064-1.593*lift(p,f));
  rim(bag,steel,0,0,0,.154,.1,9);orb(bag,red,0,-.561,0,.698,.585,.473);
  tube(bag,wine,0,-.174,0,.301,.198,1.27);tube(bag,gold,0,-.247,0,.312,.071);
  box(bag,ivory,0,-.636,.435,.722,.463,.045);
  for(const k of both)beam(bag,oak,0,-.691,.465,k*.327,-.447,.465,.055);
  animate(bag,x+1.373,1.131,z+.295,m,(o,t,p,f)=>{
   o.position.y=1.559+1.593*lift(p,f);o.rotation.z=.124*sin(2.34*t)
  })
 }
 // Nell's drawing. A pair of high pennants straddle a single low one.
 {
  const x=76,z=14.5,g=group();deck(g,4.67,3.587);
  for(const k of both)beam(g,steel,2.032*k,.381,-.46,0,3.42,-.46,.213);
  for(const y of [2.716,5.716])box(g,oak,0,y,-.443,4.752,.158,.209);
  tube(g,navy,0,3.298,-.501,.176,6.127,.56);
  gem(g,gold,0,6.426,-.501,.249,.308,.249);
  for(let i=0;i<3;i++){
   const a=-2.151+1.564*i;
   tube(g,honey,a,3.119,-.219,.085,5.612);orb(g,gold,a,5.955,-.219,.158);
   for(let j=0;j<3;j++)tube(g,ivory,a,.646+.17*j,-.219,.107,.064)
  }
  const m=landmark(g,x,z,4.817,3.71,6.762);
  for(let i=0;i<3;i++){
   const f=group();
   box(f,[red,sea,gold][i],.715,0,0,1.252,1.467,.074);
   box(f,ivory,.107,0,0,.071,1.446,.103);
   for(const k of both){
    if(i===0){
     box(f,white,.717,0,.054*k,1.24,.241,.045);
     box(f,white,.651,0,.053*k,.258,1.462,.045)
    }else if(i===1)box(f,ivory,.693,0,.051*k,.233,1.539,.039).rotateZ(-.633);
    else{
     box(f,red,.721,0,.063*k,.702,.702,.053).rotateZ(.785);
     disc(f,ivory,.721,0,.096*k,.168)
    }
   }
   animate(f,x-2.151+1.564*i,1.777,z-.219,m,(o,t,p,f)=>{
    o.position.y=1.777+(i===1?0:3.108*solved(p,f,4,.923));
    o.rotation.y=-.15+.213*sin(t*3.91+i);o.rotation.z=.056*cos(4.41*t+i)
   })
  }
 }
 // An empty launch. Glints mark the bow, seat and compass as they're checked.
 {
  const x=100,z=86,g=group();deck(g,6.712,2.851);
  for(const k of both){
   box(g,navy,0,1.056,k*.878,4.047,1.065,.159);
   box(g,red,0,1.301,k*.946,4.081,.602,.108);
   box(g,ivory,0,1.642,k*.933,4.167,.143,.159);
   box(g,gold,0,1.482,k*1.004,4.083,.046,.04);
   for(const j of both){
    const b=group(g,k*2.549,0,j*.533);
    b.rotation.y=-k*j*.639;
    box(b,wine,0,1.056,0,1.353,1.107,.177);
    box(b,red,0,1.314,j*.04,1.406,.613,.153);
    box(b,ivory,0,1.668,0,1.378,.152,.201)
   }
   const u=1.601*k;
   for(let i=0;i<12;i++){
    const a=i*PI/6;
    box(g,i%3?ivory:red,u+.348*cos(a),1.248+.348*sin(a),1.134,.204,.251,.225).rotateZ(a)
   }
  }
  box(g,shade,0,.65,0,4.201,.307,1.77);
  for(const i of [-1,0,1])box(g,honey,i*1.475,1.513,0,.386,.163,1.795);
  tube(g,navy,-2.194,2.098,0,.057,1.345);
  box(g,gold,-1.946,2.755,0,.603,.106,.112);lamp(g,-1.715,2.41,0,.234);
  dial(g,2.055,2.178,.309,.942);
  const m=landmark(g,x,z,6.82,2.92,3.219),needle=group();
  arrow(needle,red,.545,.104);gem(needle,ice,0,-.272,0,.147,.349,.093);
  animate(needle,x+2.055,2.178,z+.692,m,(o,t,p,f)=>{
   const a=entry(f,5)?Math.floor(min(60,f.age*25))/60:0;
   o.rotation.z=-.614-a*tau+.055*sin(t*9)
  });
  for(let i=0;i<3;i++){
   const glint=group();sparkle(glint,0,0,0,.272,white);sparkle(glint,.241,-.134,0,.126,azure);
   animate(glint,x+[ -2.62,0,2.735][i],2,z+.808,m,(o,t,p,f)=>{
    o.visible=p.step>5||f?.page==='boat'&&!!(f.checked&1<<i);
    o.position.y=[2.137,1.801,2.908][i]+.124*sin(t*2+i)
   })
  }
 }
 // The lens turns in compass quarter-steps. The correct side comes from the garden choice.
 {
  const x=122,z=18,g=group();hut(g,6.217,navy,sea);
  for(const k of both){
   tube(g,steel,k*1.759,4.105,0,.16,1.997);
   box(g,gold,1.712*k,5.013,.613,.599,.182,1.39)
  }
  const face=group(g,0,0,1.083);dial(face,0,5.072,.161,1.617);
  disc(face,sea,0,5.072,.515,.896,.076);
  disc(face,azure,0,5.072,.572,.696,.068);
  disc(face,teal,0,5.072,.604,.543);disc(face,ice,0,5.072,.632,.401);
  sparkle(face,-.565,5.582,.636,.26,white);
  const m=landmark(g,x,z,6.42,3.858,6.755),needle=group(),ray=group();
  arrow(needle,ivory,1.418,.13);
  const angle=(p,f,world)=>{
   if(p.step>6)return world.fen?.plant==='fen'?PI/2:-PI/2;
   if(f?.page!=='lens')return 0;
   const delta=f.last===0?1:f.last===2?-1:0;
   return -((f.dir||0)+delta*max(0,1-5*(f.moveAge??1))**2)*PI/2
  };
  animate(needle,x,5.072,z+1.919,m,(o,t,p,f,world)=>o.rotation.z=angle(p,f,world));
  for(let i=-1;i<=1;i++)box(ray,i?ice:white,i*.103,2.605,0,.064,1.962,.081);
  sparkle(ray,0,3.517,0,.411);
  animate(ray,x,5.072,z+1.81,m,(o,t,p,f,world)=>{
   o.rotation.z=angle(p,f,world);o.visible=p.step>6;o.scale.x=.784+.176*sin(6*t)
  })
 }
 // The three channel markers come on in sequence.
 {
  const x=146,z=88,g=group();deck(g,4.81,2.907);
  tube(g,teal,0,.344,0,2.294,.085,1,12).scale.z=1.256;
  const m=landmark(g,x,z,4.89,2.954,4.269);
  for(let i=0;i<3;i++){
   const buoy=group(),glow=group(),a=x+1.543*(i-1),b=z+(i===1?-.464:.241),c=[coral,gold,ice][i];
   tube(buoy,navy,0,.355,0,.451,.562,1.525);
   tube(buoy,c,0,.677,0,.694,.239,.932);
   tube(buoy,ivory,0,.825,0,.624,.084);
   for(const k of both){
    for(const j of both)beam(buoy,steel,k*.376,.82,.328*j,k*.175,2.264,j*.172,.103);
    beam(buoy,navy,.368*k,.811,.36,-.181*k,2.177,.19,.056)
   }
   tube(buoy,honey,0,2.24,0,.537,.164);tube(buoy,slate,0,2.652,0,.327,.678);
   tube(buoy,c,0,3.138,0,.504,.359,.334);orb(buoy,gold,0,3.366,0,.121);
   tube(glow,c,0,2.664,0,.364,.612);sparkle(glow,0,2.677,.387,.265,white);
   const place=(o,t)=>{
    o.position.y=.364+(i===1?.366:0)+.078*sin(t*2+i);
    o.rotation.z=.056*sin(t*2.42+i)
   };
   animate(buoy,a,.396,b,m,place);
   animate(glow,a,.396,b,m,(o,t,p,f)=>{place(o,t);o.visible=solved(p,f,7,.645)>(.12+.32*i)})
  }
 }
 // The watch light remembers the colour sent to Marina.
 {
  const x=153,z=17,g=group();
  tube(g,navy,0,.235,0,2.327,.484,.92,14);tube(g,honey,0,.515,0,2.164,.138,1,14);
  for(let i=0;i<5;i++){
   const r=1.99-.14*i;
   tube(g,i%2?red:ivory,0,1.119+1.104*i,0,r,1.11,(r-.14)/r,14);
   if(i===2||i===4){
    disc(g,navy,0,1.119+1.104*i,r-.033,.352,.123);
    disc(g,sun,0,1.119+1.104*i,r+.049,.229)
   }
  }
  box(g,navy,0,1.421,1.819,1.132,1.686,.342);pane(g,0,1.59,2.004,.691,.752);
  for(const k of both)lamp(g,.855*k,1.726,1.656,.225);
  tube(g,ink,0,6.114,0,1.379,.402,1.407,14);
  tube(g,honey,0,6.391,0,1.994,.173,1,14);
  tube(g,navy,0,7.308,0,1.053,1.682,1,12);
  for(let j=0;j<12;j++){
   const a=(j+.5)*tau/12,b=a+tau/12;
   beam(g,navy,1.822*sin(a),6.992,1.822*cos(a),1.822*sin(b),6.992,1.822*cos(b),.089);
   tube(g,navy,1.822*sin(a),6.678,1.822*cos(a),.041,.602);
   tube(g,ink,1.129*sin(a),7.397,1.129*cos(a),.062,1.721)
  }
  tube(g,gold,0,8.162,0,1.41,.179,1,12);
  tube(g,red,0,8.692,0,1.552,.903,.273,12);
  tube(g,wine,0,9.148,0,.466,.139);gem(g,gold,0,9.391,0,.156,.345,.154);
  for(let i=0;i<4;i++)disc(g,ink,-.974+i*.643,6.158,1.654,.197);
  const m=landmark(g,x,z,4.737,4.737,9.783);
  for(let i=0;i<4;i++){
   const pip=group();disc(pip,i?white:sun,0,0,0,.122);
   animate(pip,x-.974+i*.643,6.158,z+1.736,m,(o,t,p,f)=>{
    o.visible=p.step>8||f?.page==='signal'&&f.flashes?.length>(i?1:0)&&(f.moveAge??4)>=.388*max(0,i-1)
   })
  }
  for(const blue of [true,false]){
   const lens=group(),light=group(),c=blue?azure:sun;
   tube(lens,c,0,0,0,1.113,1.414,1,12);
   tube(lens,blue?ice:ivory,0,.081,0,1.142,.451,1,12);
   sparkle(light,0,0,1.296,.737,white);
   for(let i=0;i<5;i++)box(light,i===2?white:c,0,0,2.089+i*.995,.193,.161,.803);
   const active=(p,f)=>(p.beam==='blue')===blue&&(p.step>8||f?.page==='signal'&&f.flashes?.length);
   animate(lens,x,7.361,z,m,(o,t,p,f)=>o.visible=!!active(p,f));
   animate(light,x,7.435,z,m,(o,t,p,f)=>{
    o.visible=!!active(p,f);
    const count=f?.flashes?.length>1?3:1;
    const age=f?.moveAge??4;
    o.rotation.y=p.step>8?.66*t:1.095;
    // Send one pulse and then a group of three. Keep the answer visible after it fades.
    o.scale.z=p.step>8 ? 1 : age<count*.388&&age%.388<.24 ? .91 : .247
   })
  }
 }
 // Green galley, red cross and a smoking chimney.
 {
  const x=80,z=84.5,g=group();hut(g,6.197,pine,teal);
  tube(g,steel,1.803,4.413,-.467,.381,1.497);tube(g,navy,1.803,5.217,-.467,.474,.2);
  disc(g,ivory,0,3.873,1.58,.878,.181);disc(g,red,0,3.873,1.705,.762);
  for(const k of both)box(g,white,0,3.873,1.749,k===1?.333:1.058,k===1?1.058:.333,.084);
  const m=landmark(g,x,z,6.349,3.785,5.41),steam=group();
  for(let j=0;j<4;j++)orb(steam,ivory,j*.192,j*.305,0,.113+j*.042,.174,.167);
  animate(steam,x+1.801,5.525,z-.467,m,(o,t)=>{o.position.y=5.584+.117*sin(2*t);o.rotation.z=.163*cos(t*3)})
 }
 {
  const x=168,z=23,g=group();deck(g,2.828,2.741);
  for(let j=0;j<3;j++){
   const a=tau*j/3;
   beam(g,navy,1.163*cos(a),.322,1.163*sin(a),0,1.983,0,.154);
   tube(g,honey,1.163*cos(a),.386,1.163*sin(a),.162,.196)
  }
  orb(g,gold,0,2.046,0,.387);
  const scope=group(g,0,2.381,0);scope.rotation.order='YXZ';scope.rotation.y=-.28;scope.rotation.z=-1.136;
  tube(scope,navy,0,0,0,.181,2.538,2.237);
  for(const y of [-1.096,-.528,.477,1.198])tube(scope,honey,0,y,0,.327+.102*y,.165);
  tube(scope,azure,0,1.324,0,.367,.101);sparkle(g,1.197,2.955,.572,.212,white);
  const m=landmark(g,x,z,2.921,2.839,3.491);
  for(const blue of both){
   const glow=group();
   for(const k of both)lamp(glow,k*.938,.901,.897,.216,blue>0?azure:sun);
   animate(glow,x,0,z,m,(o,t,p)=>o.visible=(p.beam==='blue')===(blue>0))
  }
 }
 return (t,p,cam,film)=>{
  for(const update of updates)update(t,p.roads.strait,cam,film,p)
 }
};
;

// strait-tracks.js
// Paw beacons, stamped ferry tokens, channel gates and the recovered lifeboat.
window.makeStraitTracks=function(base,{batch,dynamic,look,world,landmark}){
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
 for(const {x,y:z} of straitTracks){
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
 for(const item of beaconStrait.caches){
  const g=group(),s=group();
  for(let j=0;j<4;j++)box(s,j%2?lemon:pale,0,0,0,.045,j%2?.287:.561,.045).rotation.z=j*.7854;
  disk(g,brass,0,0,0,.44,.116).rotation.x=PI/2;
  disk(g,lemon,0,0,.061,.384,.038).rotation.x=PI/2;
  disk(g,ink,0,0,.084,.301,.019).rotation.x=PI/2;
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   const ray=mesh(g,gem,i%2?lemon:pale,.112*sin(a),.112*cos(a),.117,.052,i%2?.089:.177,.034);
   ray.rotation.z=-a
  }
  dot(g,pale,0,0,.117,.083,.079,.044);
  finds.push({item,token:asset(g,item.x,1,item.y),spark:asset(s,item.x,.456,item.y)})
 }
 const red=0xef4935,brick=0x8a293f,salt=0xfff8db,navy=0x253352,blue=0x247baf;
 const signals=[];
 for(let n=0;n<7;n++){
  const x=18+24*n,z=world.roadY(x),g=group();
  for(const side of [-1,1]){
   const a=side*2.62;
   disk(g,navy,0,.623,a,.277,2.5);
   for(let k=0;k<5;k++)disk(g,k%2?salt:red,0,.22+.289*k,a,.287,.29);
   disk(g,ink,0,1.63,a,.366,.145);
   disk(g,brass,0,2.17,a,.347,.09);
   dot(g,navy,0,2.27,a,.32,.22,.32)
  }
  const ref=landmark(g,x,z,.59,.42,2.58);
  const gate=group(),open=group();
  for(const side of [-1,1]){
   const a=side*2.62;
   disk(gate,red,0,1.917,a,.292,.44);disk(open,mint,0,1.917,a,.292,.44)
  }
  for(let i=0;i<13;i++)box(gate,i%2?red:salt,0,.887,.378*(i-6),.091,.246,.38);
  disk(gate,brick,0,.855,0,.412,.158).rotation.z=PI/2;
  box(gate,salt,0,.855,0,.169,.151,.56);
  signals.push({ref,x,z,closed:asset(gate,x,0,z),open:asset(open,x,0,z)})
 }
 for(const side of [-1,1]){
  const x=side>0?171:4,z=world.roadY(x);
  const dock=group();
  for(const k of [-1,1]){
   const a=2.54*k;
   disk(dock,ink,0,1.18,a,.18,3.598);
   for(const y of [.23,.587,2.06,2.86])disk(dock,brass,0,y,a,.24,.117);
   disk(dock,lemon,0,2.495,a,.214,.579);
   dot(dock,red,0,2.99,a,.294,.221,.294);
   for(let i=-2;i<=2;i++)box(dock,i%2?red:salt,.59*side,2.17+i*.118,a,1.004,.12,.047);
   box(dock,blue,.351*side,2.17,a,.295,.589,.071);
  }
  landmark(dock,x,z,.6,.4,3.08)
 }
 const letter=group();
 disk(letter,navy,0,.559,0,.103,1.1);
 disk(letter,brass,0,.07,0,.42,.12);
 box(letter,brick,0,1.146,0,1.33,.96,.18);
 box(letter,salt,0,1.13,0,1.138,.793,.216);
 for(const k of [-1,1]){
  box(letter,brass,0,1.715,0,1.425,.118,.27);
  box(letter,red,k*.232,1.24,0,.639,.056,.247).rotation.z=k*.57;
 }
 dot(letter,brick,0,1.072,0,.135,.135,.168);
 landmark(letter,world.post.x,world.post.y-.81,1.348,.264,1.87);
 const skiff=group(),b=group(),wake=[];
 for(let j=-7;j<=7;j++){
  const x=j*.307,k=(j/7)**2,y=.065+k*k*.341,w=1.554-1.27*k;
  box(b,ink,x,y,0,.335,.274,w);box(b,0xff702a,x,y+.156,0,.3,.117,w+.026);
  for(const sign of [-1,1]){
   box(b,j%4?salt:red,x,y+.244,sign*w*.5,.354,.314,.103);
   box(b,red,x,y+.414,sign*w*.5,.352,.045,.109)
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
  for(const {ref,x,z,open,closed} of signals){
   const near=ref.visible&&abs(cam.position.x-x)<42&&abs(cam.position.z-z)<42;
   open.visible=near&&x<gate;closed.visible=near&&x>=gate
  }
  wild.forEach(({icon,bed},i)=>{
   const pos=straitTracks[i];
   icon.visible=bed.visible=!film?.shot&&pos.x<gate&&abs(pos.x-cam.position.x)<32&&abs(pos.y-cam.position.z)<32;
   icon.position.y=1.14+.08*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  });
  for(const {item,token,spark} of finds){
   const d=distance(item,player),show=!film?.shot&&item.x<gate&&!p.roads.strait.found.includes(item.n)&&d>0&&d<28,
    known=d<=4||beaconStrait.marked(item);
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
  skiff.position.set(ride.x,-.407+.036*sin(t*3),ride.z);skiff.rotation.y=ride.yaw;skiff.rotation.x=.041*sin(t*3.2);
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

// strait-ferry.js
'use strict';
// The Missing Minute. The launch, the smoke and the bow wave all slip back
// together at the stroke of midnight. Only the two travellers keep moving.
window.makeStraitFerry=function({batch,look}){
 const T=window.THREE,{PI,sin,cos,min,max,abs}=Math,TAU=2*PI,sides=[-1,1];
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.075,205),sun=new T.DirectionalLight(0xffecc9,1.81);
 sun.position.set(4,10,9);scene.add(sun,new T.HemisphereLight(0xffeee4,0xb299ef,1.93));
 scene.background=new T.Color(0xff9673);scene.fog=new T.FogExp2(0xea957b,.018);
 const ink=0x201936,navy=0x142d55,blue=0x205378,teal=0x117894,aqua=0x66f7ea,
  foam=0xf0ffea,red=0xae2340,scarlet=0xf64240,rose=0xff8562,cream=0xffefca,
  white=0xffffdd,gold=0xffbf46,brass=0xdb7832,lemon=0xffeb79,wood=0x854145,
  bark=0x482742,wine=0x652848,mint=0x49cc9f,pine=0x135861;
 const cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,0),cut=new T.OctahedronGeometry(),
  tube=new T.CylinderGeometry(1,1,1,12),cap=new T.CylinderGeometry(.379,1,1,8),cone=new T.ConeGeometry(1,1,8);
 const group=()=>new T.Group(),mats=new Map(),hull=group(),boat=group(),land=group(),sky=group();
 let seed=45217;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function put(g,c,x,y,z,w,h=w,d=w,geo=cube){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const stem=(g,c,x,y,z,r,h)=>put(g,c,x,y,z,r,h,r,tube);
 const disc=(g,c,x,y,z,r,h)=>stem(g,c,x,y,z,r,h).rotateX(PI/2);
 function lamp(g,x,y,z,r){
  stem(g,ink,x,y,z,r*.97,r*2.05);
  stem(g,lemon,x,y,z,r,r*1.33);
  put(g,scarlet,x,y+.99*r,z,r*1.32,r*.81,r*1.32,cap);
  put(g,gold,x,y+r*1.45,z,r*.23,r*.5,r*.23,orb)
 }
 // A tapered, faceted hull with a raised prow and a continuous painted sheer.
 const stations=[[-4.37,1.13,.14],[-3.77,1.54,.06],[-2.71,1.616,0],[2.57,1.616,0],[3.58,1.36,.082],[4.68,.554,.294],[5.1,.05,.516]];
 const seams=[[-.277,.765,navy],[.23,.89,scarlet],[.345,.916,navy],[.972,1,blue],[1.072,1.01,gold],[1.175,1.014,wood],[1.28,1.014,brass]];
 const vertices=[],rgb=[];
 function vertex([x,z,b],[y,r],s,c){
   vertices.push(x*(.92+.062*y),y+b,s*r*z);rgb.push(...c)
 }
 for(let i=1;i<stations.length;i++){
  const a=stations[i-1],b=stations[i];
  for(let j=1;j<seams.length;j++){
   const low=seams[j-1],high=seams[j],c=new T.Color(low[2]).toArray();
   for(const s of sides){
    const l=s<0?b:a,r=s<0?a:b;
    vertex(l,low,s,c);vertex(r,low,s,c);vertex(l,high,s,c);
    vertex(r,low,s,c);vertex(r,high,s,c);vertex(l,high,s,c)
   }
   for(const [end,side] of [[a,1],[b,-1]])if(end===stations[0]||end===stations[stations.length-1]){
    vertex(end,low,-side,c);vertex(end,low,side,c);vertex(end,high,side,c);
    vertex(end,low,-side,c);vertex(end,high,side,c);vertex(end,high,-side,c)
   }
  }
  const top=seams[seams.length-1],c=new T.Color(0xd58b58).toArray();
  vertex(a,top,1,c);vertex(b,top,1,c);vertex(a,top,-1,c);
  vertex(b,top,1,c);vertex(b,top,-1,c);vertex(a,top,-1,c)
 }
 const shell=new T.BufferGeometry();
 shell.setAttribute('position',new T.Float32BufferAttribute(vertices,3));shell.setAttribute('color',new T.Float32BufferAttribute(rgb,3));shell.computeVertexNormals();
 hull.add(new T.Mesh(shell,mats.get(navy)||new T.MeshLambertMaterial()));
 // Passenger cabin, brass-rimmed lights, lifebelts and fluted smoke stack.
 put(hull,cream,-1.538,2.214,0,4.26,1.91,2.63);
 put(hull,red,-1.538,1.506,0,4.368,.429,2.678);
 put(hull,navy,-1.538,3.112,0,4.581,.211,2.938);
 put(hull,scarlet,-1.538,3.261,0,4.41,.099,2.83);
 put(hull,red,-.5,3.644,0,2.011,.73,2.589);
 put(hull,ink,-.5,3.94,0,2.301,.126,2.767);
 put(hull,scarlet,-.5,4.08,0,2.087,.192,2.611);
 for(const s of sides){
  for(let j=0;j<3;j++){
   const x=-3.249+.742*j;
   put(hull,navy,x,2.431,1.33*s,.655,.861,.052);
   put(hull,lemon,x,2.433,1.36*s,.492,.666,.038);
   put(hull,brass,x,2.515,1.399*s,.53,.073,.056)
  }
  for(let i=-5;i<=5;i++){
   const x=.611*i;
   disc(hull,brass,x,.682,s*(abs(i)===5?1.43:1.54),.168,.097);
   disc(hull,cream,x,.682,s*(abs(i)===5?1.49:1.591),.097,.068)
  }
  put(hull,cream,2.122,1.831,s*1.516,2.856,.061,.069);
  put(hull,gold,2.122,1.597,s*1.516,2.856,.037,.045);
  for(let i=0;i<=4;i++)put(hull,navy,.694+.688*i,1.547,s*1.512,.057,.572,.06);
  for(const x of [-2.417,2.038]){
   disc(hull,ink,x,1.605,s*1.546,.423,.118);
   disc(hull,scarlet,x,1.605,s*1.617,.381,.065);
   for(const a of [-1,1])put(hull,cream,x,1.605,s*1.654,.148,.747,.033).rotation.z=a*PI/4;
   disc(hull,navy,x,1.605,s*1.68,.209,.051)
  }
  put(hull,cream,3.993,1.921,s*1.058,1.473,.071,.078).rotation.set(0,.737*s,.145);
  stem(hull,ink,4.531,1.73,s*.572,.05,.679);lamp(hull,4.531,2.173,s*.572,.16)
 }
 for(const [c,h,r,y] of [[ink,1.982,.452,4.213],[scarlet,.994,.461,4.424],[cream,.225,.473,4.428],[gold,.132,.515,4.99],[ink,.206,.54,5.157]])stem(hull,c,-2.728,y,0,r,h);
 stem(hull,navy,-3.926,2.942,0,.042,3.134);put(hull,lemon,-3.926,4.557,0,.102,.183,.102,cut);
 stem(hull,navy,3.791,1.57,0,.254,.394);stem(hull,gold,3.791,1.796,0,.305,.064);
 const clockX=-.39,clockY=3.054;
 for(const s of sides){
  for(const [c,r,z] of [[ink,1.013,1.41],[brass,.959,1.527],[gold,.894,1.625],[white,.81,1.703]])disc(hull,c,clockX,clockY,z*s,r,.141);
  for(let j=0;j<12;j++){
   const a=TAU*j/12;
   put(hull,ink,clockX+.679*sin(a),clockY+.679*cos(a),s*1.783,.058,j%3?.111:.212,.038).rotation.z=-a
  }
  put(hull,navy,clockX+.02,clockY+.183,1.821*s,.122,.55,.037).rotation.z=-.033;
  put(hull,red,clockX-.032*s,clockY+.266,1.856*s,.072,.679,.032).rotation.z=.106*s;
  disc(hull,brass,clockX,clockY,s*1.913,.092,.086)
 }
 boat.add(batch(hull));scene.add(boat);
 const needle=group();put(needle,red,0,.232,0,.044,.832,.037);
 const hand=batch(needle);boat.add(hand);
 const smoke=[],flag=[],wash=[];
 for(let j=0;j<11;j++){
  smoke.push(put(boat,j%2?0xffe2c2:0xf6c7c1,0,0,0,1,1,1,orb));
  flag.push(put(boat,j<3?lemon:scarlet,0,0,0,.156,.562-.029*j,.052))
 }
 for(let i=0;i<46;i++)wash.push(put(boat,i%3?foam:aqua,0,0,0,1,1,1,orb));
 const iona=window.GenPeople.makeNPC('iron_iona');boat.add(iona);iona.scale.multiplyScalar(.852);
 let hero,skin;
 // A continuous twilight behind both banks. The far shore moves slowly,
 // while the nearer village lamps and channel markers run past the camera.
 const bands=[0xffbb75,0xff9674,0xe27382,0xbe638a,0x82518b,0x554281,0x39366e,0x23274e];
 for(let j=0;j<bands.length;j++){
  put(sky,bands[j],0,j*6.23+1,-90,195,6.29,1);
  for(const side of sides)put(sky,bands[j],95*side,j*6.23+1,-25,1,6.29,129)
 }
 put(sky,bands[7],0,85,-90,195,79,1);
 for(const side of sides)put(sky,bands[7],95*side,85,-25,1,79,129);
 for(let j=0;j<65;j++){
  const x=random()*177-84,y=5+random()*30;
  put(sky,j%3?0xffb579:0xffde91,x,y,-85,3+random()*13,.126+random()*.66,.177,orb)
 }
 for(let j=0;j<96;j++)put(sky,cream,random()*166-83,23+random()*31,-87,.084,.159,.084,cut);
 disc(sky,0xffdd83,6,9,-87,8.72,.42);disc(sky,white,6,9,-86,7.843,.42);
 const horizon=batch(sky);horizon.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});scene.add(horizon);
 const sea=new T.PlaneGeometry(246,128,24,16);
 put(land,0x126482,0,-.072,-29,1,1,1,sea).rotation.x=-PI/2;
 for(let j=0;j<59;j++){
  const x=j*3.41-99;
  put(land,0x71446e,x,.231,-56-random()*6,4.156,2.16+random()*8,3.999,orb)
 }
 for(let i=0;i<540;i++){
  const x=101*random()-50,z=15-42*random();
  put(land,abs(x-5)<4&&z<-4?i%2?gold:rose:i%4?0x17979d:0x73ddd1,x,-.018,z,.381+random()*2.41,.038,.047+.121*random())
 }
 for(let j=-9;j<0;j++){
  const x=j*5.836-8,z=-13.422+1.798*sin(j),h=1.781+1.12*random();
  put(land,pine,x,-.183,z-2,5.282,1.546,3.98,orb);
  for(const s of sides){
   put(land,bark,x+s*1.239,1.114,z-5,.574,7.93,.527).rotation.z=.243*s;
   put(land,pine,x+s*1.869,6.102+random()*5,z-6,3.389,4.26,3.073,orb);
   for(let a=0;a<3;a++)put(land,0x20876c,x+s*(1+a*.514),5.493,z-3,.39,1.986+random()*1.871,.373,orb)
  }
  put(land,bark,x,h*.5,z,3.781,h,2.192);
  put(land,wood,x,.642,z,4.131,.129,2.521);
  for(let a=-1;a<=1;a++){
   put(land,lemon,x+1.047*a,1.352,z+1.109,.641,.834,.071);
   put(land,bark,x+1.047*a,1.352,z+1.161,.062,.837,.042)
  }
  put(land,j%2?0x077e81:0x9050bd,x,h+.827,z,2.893,1.792,2.318,cap);
  put(land,mint,x,h+2.041,z,1.085,.776,.881,cone);
  for(let i=0;i<8;i++){
   const u=x+3.513*random(),v=-4.639-random()*6;
   stem(land,pine,u,.002,v,.771,.073);
   if(i%3===0)for(let n=-1;n<=1;n++)put(land,n?0xff72bd:cream,u+n*.152,.284,v,.157,.352,.164,cut).rotation.z=-n*.593
  }
 }
 // The striped watch light on the headland answers once, then three times.
 const bx=28.521,bz=-14.73,by=8.451;
 for(let j=0;j<13;j++){
  const x=bx-6.139+j*1.79,z=bz+sin(j)*1.25;
  put(land,navy,x,-.14,z,2.37,1.221+1.764*random(),2.43,orb);
  if(j>5){
   put(land,pine,x,1.604,z-1,.736,4.555+random()*4,1.058,cone);
   put(land,0x126f6d,x-.62,1.114,z-.661,.971,5.694,.96,cone)
  }
 }
 for(let i=0;i<6;i++)stem(land,i%2?cream:scarlet,bx,1.861+.98*i,bz,1.639-.108*i,1.1);
 stem(land,ink,bx,by-1.187,bz,1.68,.373);stem(land,brass,bx,by-.944,bz,1.683,.123);
 stem(land,white,bx,by,bz,.928,1.861);
 for(const s of sides)put(land,ink,bx+.879*s,by,bz+.514,.143,1.97,.137);
 put(land,red,bx,by+1.615,bz,1.573,1.814,1.573,cone);
 stem(land,ink,bx,by+2.73,bz,.103,1.39);
 put(land,lemon,bx,by+3.385,bz,.198,.41,.198,cut);
 const beacon=group();put(beacon,white,0,0,0,4.32,.114,.124,cut);put(beacon,lemon,0,0,0,.174,2.875,.119,cut);
 const glint=batch(beacon);glint.material=horizon.material;glint.position.set(bx,by,bz+1.12);scene.add(glint);
 for(let j=-4;j<6;j++){
  const x=j*9.264+.395,z=-6.98;
  stem(land,navy,x,.092,z,.712,.358);put(land,scarlet,x,.624,z,.592,.873,.592,cap);
  lamp(land,x,1.27,z,.196)
 }
 scene.add(batch(land));
 const clamp=v=>max(0,min(1,v)),ease=v=>clamp(v)**2*(3-2*clamp(v));
 return (renderer,W,H,k,east)=>{
  const next=look();
  if(!hero||skin!==next){
   if(hero)boat.remove(hero);
   skin=next;hero=window.GenPeople.makeHero(skin);hero.scale.multiplyScalar(.878);boat.add(hero)
  }
  const d=east?1:-1,t=6.79*k,loop=east?ease((k-.451)/.104):0;
  const l=east?1.115*k-.115*loop:k,u=.637*l+.363*ease(l),s=6.79*l;
  const x=(u-.5)*46*d,z=.415*sin(x*.178);
  boat.position.set(x,.047*sin(4.79*s),z);
  boat.rotation.set(.034*cos(3.23*s),(east?0:PI)-.074*cos(x*.178),.024*sin(4.73*s),'YXZ');
  hand.position.set(clockX,clockY,d*1.899);
  hand.rotation.z=-d*TAU*(east?.511+k*1.09-loop*.612:.117+k*.717);
  for(let i=0;i<smoke.length;i++){
   const p=(i/11+s*.65)%1,r=(.136+.588*p)*min(1,(1-p)*4);
   smoke[i].position.set(-2.727-p*p*6.94,5.189+2.063*p+.093*sin(p*8),.163*cos(p*8));
   smoke[i].scale.set(1.414*r,r,r);smoke[i].rotation.y=p*4;
   flag[i].position.set(-3.996-.131*i,4.169+.079*sin(.515*i+9*s),.079*cos(.55*i+7*s));
   flag[i].rotation.z=-.284*cos(.515*i+9*s)
  }
  for(let i=0;i<wash.length;i++){
   const side=i%2?1:-1,bow=i%4<2,p=(i*.28841+s*(bow?1.278:.717))%1,w=sin(p*PI);
   const dx=bow?4.246-1.367*p:3.421-10.443*p;
   wash[i].position.set(dx,.033+(bow?.229+(i%5)*.071:.082)*w,side*(bow?.563+1.281*p:1.261+1.636*p));
   wash[i].scale.set((bow?.13:.73)*w,(bow?.115:.046)*w,.128*w)
  }
  const flare=east?max(...[.668,.819,.873,.927].map((a,i)=>clamp(1-abs(k-a)*(i?39:16)))):0;
  glint.scale.setScalar(flare);glint.visible=flare>0;
  for(const [m,side] of [[hero,1],[iona,-1]]){
   m.position.set(2.182+.615*side,1.281,d*(1.016+side*.046));
   m.rotation.y=(east?PI:0)+d*(.786+.121*side+.372*cos(t*1.481));m.userData.animate(t,0,0)
  }
  const aspect=W/H,short=H<425;
  const mid=ease((k-.165)/.247)*(1-ease((k-.55)/.275)),angle=.584-1.022*ease(k);
  const zoom=max(1,(.897+.106*mid)/aspect)*(short?1.26:1);
  const f=(12.756-7.007*mid+2.674*ease(k))*zoom,focus=x+d*(.49+mid*.586);
  cam.aspect=aspect;cam.updateProjectionMatrix();
  cam.position.set(focus+d*f*sin(angle),2.534+f*(.138+.069*cos(k*TAU)),z+f*cos(angle));
  cam.lookAt(focus,2.386+.21*mid+(short?.128:0),z+.518*mid);renderer.render(scene,cam)
 }
};
;

// dusk-town.js
'use strict';
window.makeDuskTown=function(base,{world,batch,dynamic,landmark}){
 // The chart remains authoritative for all walkable pier and stone tiles.
 const T=window.THREE,{W,H,blocked}=world;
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
 const ink=0x1c1b40,navy=0x252751,sapphire=0x374d8a,teal=0x1b7982,foam=0x60eee8,skyblue=0x349bdf,red=0xef3e51,wine=0x8a284b,cream=0xffedd0,sun=0xfff99b,gold=0xffb840,orange=0xff7837,oak=0x603153,rust=0xb45947,sand=0xe69362;
 const free=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&!blocked.has(x+','+z);
 const fit=u=>max(0,min(1,u));
 const home=(s,f)=>f?.kind==='homecoming'?fit(f.k):s.lit?1:0;
 const deck=new Set(),land=new Set();
 function area(a,b,c,d,timber=false){for(let x=a;x<=c;x++)for(let z=b;z<=d;z++){land.add(x+','+z);if(timber)deck.add(x+','+z)}}
 const quay=area,pier=(...v)=>area(...v,true);
 quay(3,13,20,20);quay(26,11,35,16);
 quay(3,28,16,33);quay(21,23,33,31);
 quay(4,38,15,43);quay(22,35,34,41);quay(17,49,28,53);
 pier(21,15,25,16);pier(7,21,9,27,true);pier(26,17,28,22,true);
 pier(17,29,20,31);pier(9,34,11,37);pier(26,32,28,34);
 pier(16,39,21,41);pier(23,42,25,48,true);
 pier(8,44,10,51);pier(11,49,16,51);pier(29,50,36,52);
 pier(34,24,43,26);pier(35,36,43,37);
 quay(102,12,110,17);quay(115,12,133,21);quay(101,23,109,30);
 quay(114,27,126,31);quay(127,25,133,33);
 quay(105,34,114,40);quay(115,37,127,43);quay(107,48,119,53);
 pier(111,15,114,17);pier(104,18,106,22,true);pier(119,22,121,26);
 pier(110,27,113,29);pier(106,31,108,33);pier(119,32,121,36,true);
 pier(128,34,130,39);pier(111,41,113,47,true);pier(124,44,126,51);
 pier(120,49,123,51);pier(99,49,106,51);
 pier(93,24,100,26);pier(93,36,104,37);
 quay(45,14,58,20);quay(60,11,76,17);quay(44,24,56,26);quay(80,24,92,26);quay(61,22,75,33);
 quay(44,33,60,37);quay(76,33,92,37);quay(61,34,64,37);quay(72,34,75,37);
 pier(43,20,48,21);pier(77,18,91,20);pier(57,24,60,26);pier(76,24,79,26);
 pier(65,34,71,40);pier(67,18,69,21);
 for(const x of [52,84])pier(x-1,21,x+1,23);
 for(const x of [55,81])pier(x-1,30,x+1,35);
 for(const x of [48,88])quay(x-2,30,x+2,32);
 for(const x of [50,83])quay(x,27,x+3,32);
 for(let x=0;x<W;x++)for(let z=0;z<H;z++)if(free(x,z))land.add(x+','+z);
 const onLand=(x,z)=>land.has(x+','+z);
 for(const k of land){
  const [x,z]=k.split(',').map(Number),m=tile(x,z),d=deck.has(k),l=x-.5,r=x+.5,u=z-.5,v=z+.5;
  const edge=!onLand(x-1,z)||!onLand(x+1,z)||!onLand(x,z-1)||!onLand(x,z+1);
  if(d){
   flat(m,oak,x,0,z,1,1);
   for(const j of [-1,0,1])flat(m,choice([0x99495d,0xb65b5a,0xc67356,0xd3825d]),x,Y,z+j/3,.99,.304)
  }else{
   flat(m,edge?0xa57b87:choice([0x67527b,0x634f79,0x685680,0x71577c]),x,Y,z,1,1);
   if(random()<.26)flat(m,0x88709c,x-.16,Y+.002,z+.22,.48,.085)
  }
  if(!edge)continue;
  const lip=(a,b,c,e)=>{
   const A=y=>[a,y,b],B=y=>[c,y,e];
   quad(m,navy,A(-.56),B(-.56),B(-.07),A(-.07));quad(m,d?sand:cream,A(-.07),B(-.07),B(Y),A(Y));
   if(a===c)flat(m,d?sand:0xeac1ac,a+(x-a)*.28,.016,z,.127,.97);
   else flat(m,d?sand:0xeac1ac,x,.016,b+(z-b)*.28,.97,.127);
   if((x+z)%3===0)rod(m,oak,(a+c)/2,-.52,(b+e)/2,.116,.66,.11,4)
  };
  if(!onLand(x-1,z))lip(l,u,l,v);if(!onLand(x+1,z))lip(r,v,r,u);
  if(!onLand(x,z-1))lip(r,u,l,u);if(!onLand(x,z+1))lip(l,v,r,v)
 }
 for(const [x,z,r] of [[26,28,1.89],[26,38,1.91],[120,29,1.94],[111,38,1.87],[68,29,3.89]]){
  const m=tile(x,z);
  [navy,gold,ink,sapphire,teal].forEach((c,i)=>disk(m,c,x,.023+i*.004,z,r*(1-i*.055),r*(1-i*.055),32));
  for(let i=0;i<8;i++){
   const a=i*PI/4,b=(d,k=0)=>[x+r*d*sin(a+k),.046,z+r*d*cos(a+k)];
   for(const sign of both)tri(m,sign===1?gold:sun,b(.01),b(i%2?.55:.86),b(.23,sign*.68))
  }
  disk(m,gold,x,.05,z,r*.13,r*.13,12)
 }
 const sea=sheet();flat(sea,0x083e5c,68,-.51,30,350,255);base.add(shape([sea]));
 for(let x=-26;x<168;x+=2)for(let z=-24;z<84;z+=2){
  if(onLand(x,z))continue;
  const m=tile(x,z);
  if(random()<.7)flat(m,choice([0x0c5871,0x125477,0x11737f,0x095271,0x3893a5]),x+random(),-.479,z+random(),.18+random()*1.61,.051+random()*.136)
 }
 for(const [x,z] of [[14,21],[52,21],[84,21],[68,18],[120,22],[55,38],[81,38],[29,42],[117,44],[4,21],[109,18]]){
  for(let i=0;i<41;i++)flat(tile(x,z),choice([0xa76774,0xe7895c,0x4eb2b3,0x755f80]),x+random()*2-1,-.457+random()*.035,z+random()*8,.17+random(),.102)
 }
 const vault=sheet(),stops=[
  [-1,0x594067],[-.16,0x9f7198],[-.035,0xc86882],[.016,0xf48b88],
  [.081,0xae5486],[.182,0x754180],[.303,0x39306c],[.58,0x251f4c],[.9,0x212449],[2,0x181d3a]
 ];
 const rim=(a,k,r=91)=>[r*sin(a),r*k,r*cos(a)];
 for(let i=0;i<22;i++){
  const a=i*tau/22,b=(i+1)*tau/22;
  for(let j=1;j<stops.length;j++){
   const [v,c]=stops[j-1],[u,d]=stops[j],lo=new T.Color(c),hi=new T.Color(d),n=j<2||j>7?1:6;
   for(let k=0;k<n;k++){
    const l=v+k*(u-v)/n,h=l+(u-v)/n;
    const col=lo.clone().lerp(hi,k/n).toArray(),top=lo.clone().lerp(hi,(k+1)/n).toArray();
    vault.v.push(...rim(a,l),...rim(a,h),...rim(b,h),...rim(a,l),...rim(b,h),...rim(b,l));
    vault.c.push(...col,...top,...top,...col,...top,...col)
   }
  }
 }
 const bearing=PI-.379;
 for(const [d,c,r] of [[5.743,0xff9484,88],[5.091,0xffc68a,87],[4.737,0xffe391,86],[4.298,0xfff6d5,85]]){
  const p=i=>[r*sin(bearing)+d*sin(i*tau/32)*cos(bearing),.219*r+d*cos(i*tau/32),r*cos(bearing)-d*sin(i*tau/32)*sin(bearing)];
  for(let i=1;i<31;i++)tri(vault,c,p(0),p(i),p(i+1))
 }
 for(let i=0;i<155;i++){
  const a=random()*tau,b=.098+random()*.521,k=.00094+random()*.00174;
  quad(vault,i%5?0xffc49a:0xffecbc,rim(a-k,b,83),rim(a,b+k*1.76,83),rim(a+k,b,83),rim(a,b-k*1.76,83));
  if(i%11===0)quad(vault,0xffefb1,rim(a-k*2.86,b,83),rim(a,b+k*.56,83),rim(a+k*2.86,b,83),rim(a,b-k*.56,83))
 }
 // Fix the moon and stars in the sky so crossing the harbour never shifts them.
 const sky=shape([vault],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(sky);
 for(let x=-31;x<170;x+=4){
  const z=-21+random()*12,h=1+random()*7,m=tile(x,z);
  box(m,navy,x,h*.5-1,z,4.3,h+1,4);
  mound(m,ink,x,h-.55,z,3,1+random()*3,3,4);
  for(let j=0;j<h-1;j++)wall(m,choice([gold,orange,skyblue]),x+random()*3-1.5,j+.37,z+2.02,.26,.37)
 }
 function post(x,z){
  const m=sheet();
  rod(m,ink,0,0,0,.135,2.15,.079);rod(m,gold,0,2.1,0,.29,.16);
  rod(m,sun,0,2.26,0,.218,.47,.29);mound(m,red,0,2.74,0,.39,.38,.39);
  site(m,x,z,.36,.36,3.12)
 }
 function bunting(x,z,w,y=3.4,extra=false){
  const m=sheet(),n=round(w/.68),p=(i,d)=>[x+i*w/n,y-sin(PI*i/n)*.52-d,z];
  for(let i=0;i<n;i++){
   quad(m,sand,p(i,0),p(i+1,0),p(i+1,.04),p(i,.04));
   tri(m,[red,sun,foam,orange][i%4],p(i+.15,0),p(i+.87,0),p(i+.51,.35))
  }
  const b=shape([m],true);dynamic.add(b);
  updates.push((t,s,f,cam)=>{
   const dx=cam.position.x-x,dist=hypot(cam.position.z-z,max(-dx,0,dx-w));
   b.visible=(!extra||home(s,f)>.92)&&dist>13.24&&dist<39&&(!f||dist>19)
  })
 }
 function windowAt(m,x,y,z,w=.62,h=.82){
  wall(m,ink,x,y,z,w+.17,h+.21);wall(m,choice([gold,sun,orange]),x,y,z+.012,w,h);
  wall(m,oak,x,y,z+.022,.063,h);wall(m,oak,x,y+.08,z+.024,w,.063)
 }
 function shed(x,z,i,w=2,d=2.93){
  const m=sheet(),c=[sapphire,wine,teal,0x7e447b][i],roof=[0x3a3978,red,0x158585,0x8659b6][i],a=w+.45,b=d*.5,h=2.41+random()*.84;
  box(m,ink,0,-.058,0,2*a+.06,.88,d+.08);
  box(m,c,0,h*.51,0,2*a,h,d);box(m,oak,0,h,0,2*a+.18,.19,d+.27);
  for(const s of both){
   const e=b*s;
   quad(m,roof,[-a-.21,h,e*1.18],[a+.21,h,e*1.18],[a+.21,h+1.43,0],[-a-.21,h+1.43,0]);
   tri(m,c,[a*s,h,b],[a*s,h,-b],[a*s,h+1.43,0]);
   girder(m,[a*s,h,b*1.18],[a*s,h+1.43,0],.078,sand);
   box(m,sand,a*s*.91,h*.5,b,.125,h,.15);
   windowAt(m,s*a*.56,h*.55,b+.012,.77,.92);
   for(let j=1;j<=3;j++)girder(m,[-a-.2,h+j*.37,e*1.18*(1-j*.25)],[a+.2,h+j*.37,e*1.18*(1-j*.25)],.024,j===2?rust:oak)
  }
  box(m,oak,-a*.63,h+.97,0,.49,1.91,.52);box(m,sand,-a*.63,h+1.9,0,.59,.14,.62);
  box(m,gold,0,h+1.42,0,2*a+.46,.096,.14);
  wall(m,ink,0,1.05,b+.059,1.25,2.14);wall(m,oak,0,.97,b+.071,1,1.94);dial(m,gold,0,1.48,b+.081,.24);
  site(m,x,z,2*a,d,h+1.76)
 }
 for(const [x,z,i,w] of [[7,16,0,3],[18,15,2],[6,40,2],[31,38,0],[106,14,2],[126,16,1],[131,15,0]])
  shed(x,z-2,i,w);
 for(const [x,z,i,w] of [[47,15,1,1.8],[57,15,2,1.8],[62,12.85,3],[74,12.85,2],[46,34,2],[51,34,1,1.67],[58.75,34,3,1.39],[77.25,34,3,1.39],[85,34,1,1.67],[90,34,2]])shed(x,z,i,w);
 function stall(x,j,i){
  const z=j-1.5,m=sheet(),c=[red,skyblue,teal,0xb252a2][i];
  box(m,oak,0,.43,0,4.8,1.15,1.88);box(m,sand,0,1,0,4.91,.17,1.99);
  for(const s of both)box(m,oak,2.21*s,1.62,0,.15,3.18,.19);
  for(let k=-5;k<=5;k++){
   const u=k*.45,color=k%2?cream:c;
   for(const s of both)girder(m,[u,3.58,0],[u,2.94,s*1.3],.225,color,color,.07);
   wall(m,color,u,2.83,1.32,.45,.34)
  }
  for(let k=-3;k<=3;k++)if(i||abs(k)>1){
   rod(m,oak,k*.55,1.06,.35,.261,.31,.33);gem(m,[gold,foam,red,orange][(k+7)%4],k*.55,1.42,.35,.29,.45)
  }
  if(!i){
   rod(m,ink,0,1.07,.21,.53,.72,.86,10);rod(m,gold,0,1.74,.21,.89,.15,.89,10);
   disk(m,orange,0,1.9,.21,.78,.78,12);dial(m,sun,0,.55,1.02,.397);dial(m,red,0,.55,1.04,.31)
  }
  const owner=site(m,x,z,4.85,2,3.75);
  if(!i)for(let k=0;k<6;k++){
   const vapor=sheet();gem(vapor,cream,0,0,0,.103,.231);
   animate(vapor,owner,x,2,z+.61,(o,t)=>{
    const a=(t*.8+k/6)%1;
    o.position.set(x+sin(a*7+k)*.33,1.9+.87*a,z+.61+a*.4);o.scale.setScalar(sin(a*PI))
   })
  }
 }
 function crate(x,z,tall=false){
  const m=sheet(),h=tall?1.21:.84;
  box(m,rust,0,h*.5,0,.89,h,.85,sand);
  for(const s of both)girder(m,[.36*s,.08,.442],[-.36*s,h-.08,.442],.054,sand);
  site(m,x,z,.9,.9,h)
 }
 function cask(x,z){
  const m=sheet();rod(m,rust,0,0,0,.443,.97,.44,7);
  for(const y of [.19,.74])rod(m,ink,0,y,0,.477,.116,.477,7);
  site(m,x,z,.95,.95,1)
 }
 function flowers(x,z){
  const m=sheet();rod(m,oak,0,0,0,.304,.36,.462);
  for(let i=0;i<5;i++)gem(m,[gold,red,foam,sun,red][i],.293*sin(i*2.45),.535+.12*cos(i),.292*cos(i*2.45),.192,.48);
  site(m,x,z,.92,.92,.9)
 }
 function lattice(x,j){
  const z=j-1,m=sheet();
  for(const s of both){
   box(m,ink,s*1.43,2.1,0,.28,4.28,.39);
   girder(m,[s*1.43,2.83,0],[s*.04,4.2,0],.077,orange)
  }
  box(m,rust,0,4.31,0,4.91,.31,.61,sand);box(m,cream,0,3,0,.034,2.6,.034);
  box(m,oak,0,1.26,0,1.39,1.24,.96,rust);site(m,x,z,4.87,.98,4.67)
 }
 function beacon(x,j){
  const m=sheet();
  rod(m,ink,0,-.58,0,1.08,1.53,.83,8);rod(m,red,0,.95,0,.72,1.23,.47,8);
  rod(m,cream,0,1.37,0,.674,.36,.59,8);rod(m,sun,0,2.18,0,.46,.7,.46,8);
  mound(m,orange,0,2.88,0,.72,.77,.72,8);site(m,x,j-.5,2,2,3.65)
 }

 post(3,13);flowers(3,17);flowers(10,16);post(20,17,true);lattice(30,13);flowers(27,14);cask(26,11);cask(34,12);crate(35,14,true);
 crate(3,20);crate(4,20,true);cask(16,19);cask(17,19);
 post(4,28,true);flowers(3,33);crate(14,32);post(15,30);lattice(12,29);crate(6,32);crate(13,33,true);
 post(22,25);post(32,25);
 crate(23,28,true);crate(23,29);cask(30,28);cask(30,29);cask(32,31);
 post(14,39,true);flowers(8,41);cask(15,42);crate(4,43,true);
 flowers(33,38);post(22,36);post(34,40);cask(30,40);crate(31,41,true);
 post(18,50,true);flowers(17,53);crate(20,49,true);crate(21,50);cask(27,52);beacon(35,51);
 post(102,16,true);flowers(110,13);post(110,16);
 flowers(128,16);flowers(133,16);
 crate(116,13,true);post(116,19);post(132,20);cask(133,19);cask(127,19);crate(130,20);
 post(103,24);flowers(101,29);post(108,24);
 crate(102,28);cask(103,28);crate(107,30,true);post(115,28,true);post(125,28);
 stall(130,27,3);post(132,32,true);flowers(128,28);flowers(133,28);crate(127,31,true);
 stall(111,36,0);flowers(108,36);post(105,35);post(114,39);crate(114,34,true);cask(114,35);cask(105,39);
 stall(124,38,2);stall(116,37,1);flowers(127,38);cask(126,42);crate(116,42,true);
 post(119,42);post(125,42);
 stall(116,50,3);post(108,49,true);flowers(117,53);post(119,52);crate(108,53,true);beacon(100,50);
 for(const [x,z] of [[45,19],[57,19],[61,17],[66,17],[71,17],[75,17],[77,19],[82,19],[86,19],[91,19],[50,26],[63,26],[73,26],[86,26],[62,33],[74,33],[45,37],[60,37],[76,37],[92,37],[65,35],[71,35],[65,39],[71,39]])post(x,z);
 for(const [x,z] of [[43,20],[46,20],[77,18],[78,18],[80,18],[89,18],[90,18],[91,18],[61,23],[62,23],[63,23],[73,23],[74,23],[75,23]])cask(x,z);
 for(const [x,z,w] of [[22,25,10],[103,24,5],[115,28,10],[119,42,6],[65,35,6],[65,39,6]])bunting(x,z,w,3.09);
 for(const [x,z,w] of [[45,19,12],[77,19,14],[62,33,12],[116,19,16],[18,50,9]])bunting(x,z,w,3.68,true);
 // Small local boats idle in the sheltered channels, clear of the ferry's path.
 for(const [x,z,color,a] of [[8,9,red,-.26],[18,24,teal,.63],[15,46,red,1],[29,45,teal,.42],[42,16,red,.31],[58,22,teal,-.21],[54,42,wine,.117],[82,42,teal,-.21],[96,19,wine,.21],[101,40,sapphire,-.56],[113,23,red,.45],[120,46,red,.31],[130,9,teal,-.37]]){
  const m=sheet();
  const edge=(i,r,y)=>[2.13*sin(i*PI/6)*r,y,.86*cos(i*PI/6)*r];
  for(let i=0;i<12;i++){
   quad(m,color,edge(i,.67,-.13),edge(i+1,.67,-.13),edge(i+1,1,.57),edge(i,1,.57));
   quad(m,cream,edge(i,1,.57),edge(i+1,1,.57),edge(i+1,1,.66),edge(i,1,.66))
  }
  disk(m,oak,0,.66,0,2.13,.86,12);
  for(const j of [-1,0,1])box(m,sand,j*.88,.752,0,.31,.14,1.34);
  rod(m,ink,.29,.72,0,.044,2.51,.043);
  tri(m,cream,[.221,3.05,0],[-1.35,1.22,.16],[.219,1.18,.05]);
  tri(m,color,[.36,2.74,0],[.37,1.2,0],[1.51,1.2,.12]);
  tri(m,red,[.25,3.29,0],[.25,2.94,0],[-.48,3.14,0]);
  gem(m,sun,-1.61,.93,0,.15,.37);
  for(let i=0;i<10;i++)flat(m,i%2?foam:0x3897af,random()*3.6-1.8,.037,random()*1.2+.36,.25+random()*.54,.067);
  animate(m,null,x,-.46,z,(o,t)=>{o.position.y=-.464+sin(x+t*2.31)*.046;o.rotation.set(.053*sin(t*2+x),a,.039*cos(t*1.57+z))})
 }
 // Causeway gate. The harbour remains open to the south even after midnight.
 {
  const m=sheet();
  for(const s of both){
   box(m,ink,s*3.68,1.65,0,.32,4.3,.43);
   rod(m,gold,s*3.68,3.45,0,.34,.27);gem(m,sun,s*3.68,3.98,0,.31,.48)
  }
  box(m,oak,0,3.44,0,7.94,.29,.42,gold);box(m,wine,0,3.16,0,3.72,.52,.23);
  for(const s of both)for(let i=-1;i<=1;i++){
   const x=i*.62;
   tri(m,sun,[x-.246,3.32,s*.128],[x+.246,3.32,s*.128],[x,3,s*.128])
  }
  site(m,68,40.87,7.78,.44,4.26);
  for(let x=67;x<=69;x++)tri(tile(x,40),cream,[x-.29,.063,39.83],[x+.29,.063,39.83],[x,.063,40.29])
 }
 function ring(m,x,y,z,r,c=red){
  for(let j=0;j<12;j++){
   const end=(k,a)=>[x+r*a*cos(k*PI/6),y+r*a*sin(k*PI/6),z];
   quad(m,j%3?c:cream,end(j,.56),end(j,1),end(j+1,1),end(j+1,.56))
  }
 }
 // Salvage winch, with a working cable that takes up slack as the diver surfaces.
 {
  const m=sheet(),x=14,z=15;
  box(m,oak,0,.06,0,6.8,.62,4.52,sand);
  disk(m,ink,0,.38,0,2.31,2.11,16);disk(m,teal,0,.39,0,2.11,1.92,16);
  for(const s of both){
   box(m,oak,s*2.78,2.75,0,.42,4.91,.52);
   girder(m,[s*2.78,3.49,0],[s*1.18,5.28,0],.186,rust,sand);
   box(m,gold,s*2.78,3.55,0,.54,.24,.58);rod(m,sun,s*2.78,5.53,0,.216,.34)
  }
  box(m,oak,0,5.28,0,6.56,.52,.69,sand);dial(m,ink,0,5.13,.37,.57);dial(m,gold,0,5.13,.38,.419);
  dial(m,ink,-2.78,1.92,.32,.74);ring(m,-2.78,1.92,.34,.63,gold);
  ring(m,2.78,1.94,.37,.58);
  const owner=site(m,x,z,6.74,4.45,5.86);
  const u=sheet();
  rod(u,rust,0,0,0,1.52,.29,1.52,16);rod(u,gold,0,.15,0,1.56,.084,1.56,16);
  rod(u,0xde7942,0,.29,0,1.39,1.5,1.18,16);rod(u,orange,0,1.79,0,1.18,.59,.84,16);
  rod(u,sand,0,2.38,0,.84,.28,.32,16);
  for(const y of [.47,1.87])rod(u,gold,0,y,0,y<1?1.42:1.22,.12,y<1?1.42:1.16,16);
  for(const [i,c] of [ink,gold,navy,skyblue,foam].entries())dial(u,c,0,1.19,1.411+.011*i,.709-i*.098,16);
  dial(u,cream,-.127,1.34,1.481,.112);
  for(const s of both)for(const y of [.5,1.91])for(let j=1;j<5;j++){
   const d=y<1?1.43:1.215;gem(u,oak,d*sin(j*.37)*s,y,d*cos(j*.37),.055,.114)
  }
  const lift=(s,f)=>s.rescue>0?(f?.kind==='portCard'&&f.page==='entry'&&f.n===0?fit((f.age??1)/.98):1):0;
  animate(u,owner,x,0,z,(o,t,s,f)=>{const a=lift(s,f);o.position.y=-.64+a*2+.052*sin(t*3.4);o.rotation.z=sin(t*2)*.033*a});
  const cable=sheet();rod(cable,cream,0,0,0,.061,1);
  animate(cable,owner,x,2,z,(o,t,s,f)=>{o.position.y=1.96+lift(s,f)*2+.052*sin(t*3.4);o.scale.y=5.12-o.position.y});
  const handle=sheet();girder(handle,[0,0,0],[-.5,-.41,0],.084,gold);gem(handle,red,-.5,-.41,0,.175,.34);
  animate(handle,owner,x-2.78,1.92,z+.53,(o,t,s,f)=>o.rotation.z=lift(s,f)*tau*2.4)
 }
 // Hoist one pennant per signal, from left to right.
 {
  const m=sheet(),x=120,z=16;
  box(m,navy,0,.12,0,4.79,.7,2.83,sapphire);
  for(let i=0;i<12;i++)rod(m,i%2?cream:red,0,.42+i*.48,0,.163,.48,.163,8);
  for(const s of both){
   girder(m,[s*2.13,.45,0],[0,5.27,0],.044,sand);
   rod(m,oak,s*2.13,.43,0,.142,.74);gem(m,sun,s*2.13,1.36,0,.174,.48)
  }
  box(m,rust,0,5.61,0,4.83,.27,.27,gold);
  box(m,teal,0,.8,1,2.61,.88,.51,skyblue);ring(m,0,.95,1.31,.49);
  gem(m,sun,0,6.37,0,.31,.64);
  for(let j=-1;j<=1;j++)rod(m,cream,j*1.51,1.09,.29,.027,4.52);
  const owner=site(m,x,z,4.81,2.77,6.74);
  for(let id=0;id<3;id++){
   const q=sheet(),c=[sapphire,red,teal][id];
   wall(q,ink,0,0,0,1.38,1.53);wall(q,c,0,.012,.016,1.28,1.44);
   if(id===2){
    const edge=j=>[sin(j*PI/5)*(j%2?.221:.526),cos(j*PI/5)*(j%2?.221:.526),.035];
    for(let j=0;j<10;j++)tri(q,sun,[0,0,.035],edge(j),edge(j+1))
   }else{
    dial(q,sun,0,0,.035,id?.314:.42,18);
    if(!id)dial(q,c,.162,.119,.049,.359,18);
    else for(let j=0;j<8;j++){
     const ray=(a,r)=>[r*sin(a*PI/4),r*cos(a*PI/4),.036];tri(q,gold,ray(j,.53),ray(j-.29,.35),ray(j+.29,.35))
    }
   }
   animate(q,owner,x,2,z+.419,(o,t,s,f,blue)=>{
    const order=s.rescue>=2?(blue?[2,0,1]:[1,0,2]):f?.page==='flags'?f.seq||[]:[];
    const slot=order.indexOf(id);
    o.position.x=x+1.51*((slot===-1?[1,0,2].indexOf(id):slot)-1);
    o.position.y=(slot===-1?2.38:4.72)+.059*sin(t*4+id);o.rotation.y=.155*sin(t*4+id)
   })
  }
 }
 // The tide clock. Set the minute hand one division shy of twelve.
 {
  const m=sheet(),x=52,z=14.42;
  box(m,ink,0,2.27,0,3.94,5.92,2.91);
  box(m,wine,0,3.35,0,3.3,6.72,3.07);
  for(const s of both){
   box(m,rust,1.53*s,2.36,1.49,.36,4.91,.39,sand);
   for(const y of [.27,2.99,4.13])box(m,gold,s*1.53,y,1.5,.48,.19,.48)
  }
  box(m,oak,0,.24,0,4.16,.57,3.4,sand);
  box(m,ink,0,4.31,0,4.68,.46,3.61,gold);
  const rim=(i,d)=>[2.265*sin(i*PI/24),6.36+2.265*cos(i*PI/24),d];
  for(let j=0;j<48;j++)quad(m,j%4?oak:rust,rim(j,1.61),rim(j+1,1.61),rim(j+1,.36),rim(j,.36));
  dial(m,oak,0,6.36,.36,2.265,48);
  for(const [i,c] of [ink,rust,gold,navy,cream,sun].entries())dial(m,c,0,6.36,1.62+i*.056,[2.28,2.13,2,1.85,1.75,1.47][i],48);
  for(let j=0;j<60;j++){
   const point=r=>[r*sin(j*PI/30),6.36+r*cos(j*PI/30),1.94];
   girder(m,point(j%5?1.59:1.32),point(1.693),j%5?.021:.062,j%5?rust:ink)
  }
  dial(m,ink,0,2.27,1.567,1.12);ring(m,0,2.27,1.609,.91,gold);
  for(let i=0;i<12;i++)gem(m,sand,1.001*sin(i*PI/6),2.27+1.001*cos(i*PI/6),1.61,.139,.275);
  dial(m,navy,0,6.36,2.144,.179);dial(m,gold,0,6.36,2.154,.102);
  const owner=site(m,x,z,4.54,3.58,8.68);
  for(const i of [0,1]){
   const q=sheet(),h=i?1.45:.941,c=i?wine:ink;
   box(q,c,0,h*.36,0,.082,h*1.15,.061);
   tri(q,c,[0,h,.043],[-.151,h*.68,.041],[.151,h*.68,.041]);
   animate(q,owner,x,6.36,z+2.069-.078*i,(o,t,s,f)=>{
    const a=fit((home(s,f)-.12)*12);
    o.rotation.z=(1-a)*((i?PI/30:PI/360)+(i&&s.clock ? .014*sin(t*10) : 0))
   })
  }
  const key=sheet();box(key,gold,0,.04,0,.127,1.34,.11);
  for(const d of both)ring(key,.24*d,.36,.08,.276,gold);
  animate(key,owner,x,2.27,z+1.75,(o,t,s)=>o.rotation.z=s.clock?-t*1.37:0)
 }
 // Flames over the channels, one lit by the lily or the root.
 for(const [x,side] of [[48,'west'],[88,'east']]){
  const m=sheet(),z=28.4;
  rod(m,navy,0,-.59,0,1.31,1.03,1.1,8);rod(m,oak,0,.44,0,.84,.74,.43,8);
  rod(m,gold,0,1.09,0,.68,.17,.68,8);rod(m,ink,0,1.26,0,.42,.55,1.08,10);
  rod(m,sand,0,1.81,0,1.16,.14,1.18,10);disk(m,ink,0,1.965,0,1.061,1.061,10);
  const owner=site(m,x,z,2.59,2.31,3.62);
  const q=sheet();
  for(let i=0;i<7;i++)mound(q,i%2?orange:gold,.613*sin(i),0,.613*cos(i),.483,.74+.57*random(),.456,6,.162);
  mound(q,sun,0,0,0,.73,1.72,.7,8,-.24);
  animate(q,owner,x,1.976,z,(o,t,s)=>{o.visible=!!s[side];o.scale.y=.84+.13*sin(t*5)+.081*sin(t*9);o.rotation.y=t*1.71},true)
 }
 // Lighthouse above the Clockworks. A lit lamp casts a rotating fan of rays.
 {
  const m=sheet(),x=68,z=10.29;
  rod(m,navy,0,-.59,0,3.42,1.15,3.21,16);
  rod(m,sand,0,.56,0,3.32,.18,3.24,16);
  for(let j=0;j<5;j++)rod(m,j%2?red:cream,0,.74+j*1.58,0,2.93-j*.255,1.58,2.93-(j+1)*.255,20);
  for(let j=0;j<3;j++){
   const y=3.56+j*1.76,d=2.56-.282*j;
   windowAt(m,0,y,d,.48,.79)
  }
  box(m,ink,0,1.28,2.6,2.37,2.64,.81);
  dial(m,ink,0,2.42,3.061,1.214,20);dial(m,oak,0,2.42,3.08,1.067,20);
  wall(m,oak,0,1.26,3.09,2.09,2.48);
  for(const s of both){
   wall(m,wine,.49*s,1.31,3.102,.92,2.33);dial(m,gold,.211*s,1.17,3.141,.085);
   dial(m,ink,.5*s,2.18,3.132,.362);
   const q=sheet();tri(q,sun,[-.213,-.171,0],[.212,-.171,0],[.065,.283,0]);
   dial(q,gold,0,-.067,-.01,.241);
   const token=shape([q],true);token.position.set(x+.5*s,2.18,z+3.15);dynamic.add(token);
   updates.push((t,d)=>token.visible=owner.visible&&d[s<0?'west':'east'])
  }
  rod(m,navy,0,8.53,0,1.68,.36,2.33,16);rod(m,gold,0,8.89,0,2.35,.15,2.35,16);
  for(let i=0;i<16;i++){
   const rail=(j,y,r)=>[sin(j*PI/8)*r,y,cos(j*PI/8)*r];
   girder(m,rail(i,9,2.25),rail(i,9.67,2.25),.049,ink);
   girder(m,rail(i,9.67,2.25),rail(i+1,9.67,2.25),.061,ink);
   if(i%2)girder(m,rail(i,9,1.38),rail(i,11.28,1.38),.108,navy)
  }
  rod(m,navy,0,9.02,0,1.47,.43,1.43,12);
  rod(m,sapphire,0,9.44,0,.82,1.67,.82,12);
  rod(m,wine,0,11.11,0,1.82,.21,1.91,16);mound(m,red,0,11.32,0,1.95,1.09,1.95,16);
  rod(m,gold,0,12.2,0,.194,.48,.128);gem(m,sun,0,12.76,0,.211,.51);
  const owner=site(m,x,z,6.31,6.13,13.04),lamp=sheet(),beam=sheet();
  rod(lamp,gold,0,-.85,0,1.18,1.7,1.14,12);rod(lamp,sun,0,-.44,0,1.24,.87,1.22,12);
  for(const d of [-1,1])for(let i=0;i<5;i++){
   const a=(i-2)*.41;tri(beam,i%2?gold:sun,[1.05*d,a*.37,0],[17*d,a*2-.81,.15*i],[1.05*d,a*.37+.228,.23])
  }
  animate(lamp,owner,x,10.27,z,(o,t,s,f)=>o.visible=home(s,f)>.38,true);
  animate(beam,owner,x,10.27,z,(o,t,s,f)=>{o.visible=home(s,f)>.387;o.rotation.y=t*.73},true)
 }
 // Steamer on the east berth. Its bow eases toward the pier before the ramp opens.
 {
  const x=84,z=14.1,m=sheet(),q=sheet(),rail=sheet(),ramp=sheet();
  box(m,oak,0,-.28,2.98,3.9,.25,.62,sand);
  for(const d of both){
   rod(m,ink,2.12*d,-.56,2.79,.164,1.91);rod(m,gold,2.12*d,1.35,2.79,.239,.12);
   gem(m,sun,2.12*d,1.65,2.79,.166,.35)
  }
  const owner=site(m,x,z,13.91,5.84,7.34);
  const side=(i,r,y)=>[r*7.39*cos(i*PI/12),y,r*2.02*sin(i*PI/12)];
  for(let j=0;j<24;j++)for(const [c,r,y,s,h] of [[red,.83,-.59,.9,.11],[ink,.9,.11,1,1.52],[gold,1,1.52,1.01,1.64],[wine,1.01,1.64,1,1.85]])
   quad(q,c,side(j,r,y),side(j+1,r,y),side(j+1,s,h),side(j,s,h));
  disk(q,sand,0,1.85,0,7.39,2.02,24);
  for(let j=-5;j<=5;j++){
   const a=1.98*Math.sqrt(1-(j/7)**2);
   dial(q,gold,j,.878,a,.178);dial(q,sun,j,.878,a+.021,.128)
  }
  for(let j=0;j<2;j++){
   const y=1.86+j*1.39,w=10.3-j*2.92,d=2.69-j*.61;
   box(q,cream,0,y+.59,0,w,1.18,d);
   for(let k=-floor(w/1.88);k<=floor(w/1.88);k++){
    wall(q,ink,k*.85,y+.62,d*.5+.011,.633,.69);
    wall(q,abs(k)%2?sun:gold,k*.85,y+.63,d*.5+.022,.501,.55)
   }
   box(q,navy,0,y+1.225,0,w+.71,.22,d+.59,rust);
   box(q,gold,0,y+1.36,0,w+.68,.087,d+.57)
  }
  for(const d of both){
   rod(q,wine,d*1.64,4.55,0,.55,1.61,.49,10);rod(q,gold,d*1.64,5.23,0,.544,.28,.524,10);
   rod(q,ink,d*1.64,6.09,0,.54,.37,.53,10);
   ring(q,3.57*d,2.22,1.66,.41);
   rod(q,oak,d*5.89,1.86,0,.077,3.21,.066);
   tri(q,red,[d*5.91,5,0],[d*5.91,4.37,0],[d*6.94,4.78,.049]);
   for(let j=0;j<6;j++){
    const point=(i,h)=>[i*d,1.91+h,1.99*Math.sqrt(1-(i/7.27)**2)];
    girder(q,point(j,0),point(j,.47),.036,cream);
    girder(q,point(j,.47),point(j+1,.47),.043,cream)
   }
  }
  rod(q,oak,0,4.53,0,.095,2.57,.062);gem(q,sun,0,7.19,0,.191,.39);
  tri(q,red,[0,7,.084],[0,6.24,.085],[1.31,6.58,.061]);
  for(let j=0;j<32;j++)flat(q,j%3?foam:cream,(random()-.5)*13,.026-.45,random()*.55+2.03,.152+random()*.38,.067);
  box(rail,red,0,0,0,4.19,.37,.19);
  for(let j=-4;j<=4;j++)girder(rail,[j*.456-.091,-.16,.106],[j*.456+.091,.16,.106],.078,cream);
  for(let j=0;j<9;j++)box(ramp,j%2?rust:sand,0,.215*j,-.241*j,2.38,.178,.24);
  for(const d of both){
   girder(ramp,[d*1.11,.84,0],[d*1.11,2.56,-1.92],.059,gold);
   for(const a of [0,.5,1])girder(ramp,[d*1.11,1.72*a,-1.92*a],[d*1.11,.84+1.72*a,-1.92*a],.052,cream)
  }
  animate(q,owner,x,0,z,(o,t,s,f)=>{
   const k=home(s,f),a=fit((k-.554)/.394);
   o.visible=k>.546;o.position.z=z-26*(1-a)**2;o.position.y=.07*sin(t*2.27);
   o.rotation.z=.012*cos(t*1.67)
  });
  animate(rail,owner,x,.91,z+2.85,(o,t,s,f)=>o.visible=home(s,f)<.923);
  animate(ramp,owner,x,.025,17.61,(o,t,s,f)=>{
   const k=home(s,f);o.visible=k>.925;o.scale.z=max(.01,fit((k-.925)/.061))
  })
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
  if(cam?.position)sky.position.copy(cam.position);

  const isBlue=p.roads?.strait?.beam==='blue';
  for(const update of updates)update(t,p.dusk,film,cam,isBlue,p)
 }
};
;

// dusk-works.js
'use strict';
// The clock tower shares its brasswork and midnight skyline between floors.
(function(){
function build(light,base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1];
 const ink=0x121835,deep=0x222452,slate=0x303467,steel=0x485985,edge=0x5b84ae,
  plum=0x522e51,rust=0x963e40,oak=0x8e4c40,red=0xd33340,coral=0xff8a63,
  brass=0xcf7230,gold=0xf7ac3e,straw=0xffdb65,warm=0xfff7bb,white=0xfffef2,
  aqua=0x73fff6,cyan=0x1ac9e1,blue=0x106fa8,teal=0x148399,navy=0x153863,
  kelly=0x23af93,gem=0x183b79;
 const G=()=>new T.Group(),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(),dia=new T.OctahedronGeometry(),
   sheet=new T.PlaneGeometry().rotateX(-PI/2),tubes=new Map(),mats=new Map(),up=new T.Vector3(0,1,0),motions=[];
 let seed=588031;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),orb=(g,c,...v)=>mesh(g,ball,c,...v),cut=(g,c,...v)=>mesh(g,dia,c,...v),
  strip=(g,c,x,y,z,w,d)=>mesh(g,sheet,c,x,y,z,w,1,d);
 function tube(g,c,x,y,z,r,h,k=1,n=8){
  const id=k+'-'+n;if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(k,1,1,n));
  return mesh(g,tubes.get(id),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,w=.1,n=16)=>tube(g,c,x,y,z,r,w,1,n).rotateX(PI/2);
 function rod(g,c,x,y,z,a,b,d,r,q=r,n=6){
  const v=new T.Vector3(a-x,b-y,d-z),m=tube(g,c,(x+a)/2,(y+b)/2,(z+d)/2,r,v.length(),q/r,n);
  m.quaternion.setFromUnitVectors(up,v.normalize());return m
 }
 function ring(g,c,x,y,z,r,w,n=18){
  for(let k=0;k<n;k++){
   const a=(k+.5)*tau/n;
   box(g,c,x+r*sin(a),y+r*cos(a),z,r*tau/n*1.04,w,w).rotation.z=-a
  }
 }
 function animate(g,x,y,z,fn,owner){
  const m=batch(g);dynamic.add(m);m.position.set(x,y,z);
  motions.push((t,s,f,blue)=>{
   m.visible=!owner||owner.visible;
   if(m.visible)fn(m,t,s,f,blue)
  });return m
 }
 function lamp(g,x,y,z,c=warm,r=.25){
  tube(g,ink,x,y-r,z,1.24*r,.55*r);tube(g,c,x,y,z,r,1.72*r);
  tube(g,brass,x,y+1.29*r,z,1.42*r,1.12*r,.265);orb(g,gold,x,y+1.923*r,z,.385*r)
 }
 function pole(g,x,z,h,w){
  tube(g,oak,x,h/2,z,w,h);
  for(const y of [h-.44,h-.17,.15,.44])tube(g,y<.3?brass:gold,x,y,z,w*1.32,.117)
 }
 function cog(g,r,n,c){
  ring(g,c,0,0,0,r*.84,r*.196,n);
  for(let j=0;j<n;j++){
   const a=tau*j/n;
   box(g,c,r*.94*sin(a),r*.94*cos(a),0,r*2.14/n,r*.234,r*.146).rotation.z=-a;
   if(!(j%3))box(g,c,r*.44*sin(a),r*.44*cos(a),0,.118*r,.726*r,.129*r).rotation.z=-a
  }
  disc(g,brass,0,0,0,.244*r,.286*r,8);disc(g,gold,0,0,.17*r,.153*r,.126*r,8)
 }
 const solid=(x,z)=>x>=0&&x<world.W&&z>=0&&z<world.H&&!world.blocked.has(x+','+z);
 const cx=(world.W-1)*.5,cz=light?14:21;
 // Slotted stone walkways are generated from the collision map. Gaps show
 // the wheels, chains and brass service conduits below the bridge.
 strip(base,ink,cx,-7,cz,175,160);
 for(let z=0;z<world.H;z++){
  let x=0;
  while(x<world.W){
   if(!solid(x,z)){x++;continue}
   const first=x;while(solid(x,z))x++;
   const u=(first+x-1)/2,w=x-first;
   box(base,deep,u,-.502,z,w,.994,1);box(base,oak,u,-.324,z,w+.027,.148,1.025);
   for(let j=first;j<x;j++){
    const tread=world.tiles?.[j+z*world.W]===2;
    strip(base,tread?oak:(j+z)%2?slate:steel,j,.007,z,.974,.974);
    if(tread)for(const k of [-.25,.25])strip(base,gold,j,.016,z+k,.97,.063);
    for(const s of both){
     if(!solid(j+s,z)){strip(base,brass,j+.406*s,.019,z,.192,1);strip(base,straw,j+.345*s,.021,z,.042,1)}
     if(!solid(j,z+s)){strip(base,brass,j,.019,z+.406*s,1,.192);strip(base,straw,j,.021,z+.345*s,1,.042)}
    }
   }
  }
 }
 function carpet(x,z,dir,len=4){
  strip(base,straw,x,.031,z,2.38,len);strip(base,red,x,.035,z,2.14,len);
  for(const s of both)for(const d of [-.54,.24])strip(base,warm,x+.25*s,.041,z+d+dir*.13,.694,.131).rotation.y=s*dir*.562
 }
 function stairsDown(z){
  const g=G();carpet(cx,z-1.58,1);
  for(let i=0;i<9;i++){
   box(g,i%2?edge:steel,0,-.141-i*.219,.72+i*.435,4.818,.259,.442);
   box(g,red,0,-.007-i*.219,.72+i*.435,2.118,.023,.446)
  }
  for(const s of both){
   pole(g,s*2.717,0,1.14,.173);lamp(g,s*2.717,1.433,0);
   rod(g,brass,s*2.717,1,0,s*2.717,-1.281,4.417,.087)
  }
  landmark(g,cx,z,5.911,.674,1.99)
 }
 // Windows look out over a staggered row of rooftops beyond the tower.
 const far=light?-.8:1,span=light?3.9:5.33,wide=light?4:6;
 for(let i=-wide;i<=wide;i++){
  const x=cx+span*i,g=G();
  box(g,deep,0,4.75,0,span,26,.77);
  for(let n=0;n<9;n++)box(g,[navy,teal,coral,0xc66982,0x8b5185,0x623e80,0x3d376f,slate,deep][n],0,.54+n*1.18,.41,span,1.197,.15);
  if(i===1){disc(g,warm,.226,7.33,.537,.966);disc(g,0x4c3779,.51,7.627,.641,.873)}
  for(let n=0;n<12;n++)cut(g,white,(rand()-.5)*(span-.21),4.57+4.95*rand(),.515,.053,.093,.039);
  for(let n=-2;n<3;n++){
   const h=rand()*1.97+.26,u=n*span/5;
   box(g,deep,u,h*.5,.545,span*.2,h,.118);
   tube(g,plum,u,h+.345,.543,span*.157,.73,.038,4);
   if(h>1.01)box(g,gold,u,h-.43,.632,.273,.334,.087)
  }
  for(const y of [-.3,3.19,8.49,10])box(g,y<0?gold:oak,0,y,.72,span,.127,.145);
  pole(g,span/2,.666,10.02,.244);
  for(const y of [1,3.19,8.49])tube(g,brass,span/2,y,.666,.313,.159);
  for(const s of both)rod(g,brass,s*(span/2-.1),8.57,.789,s*.22,10.15,.789,.112);
  landmark(g,x,far,span+.46,2.08,12)
 }
 function works(){
  stairsDown(34);carpet(23,10.5,-1);
  for(const s of both){
   for(let j=0;j<4;j++){
    const x=cx+s*(4+j*5.1);
    tube(base,oak,x,-3.65,20,.18,6.7);
    rod(base,brass,x,-3.2,3,x,-3.2,41,.183);
    rod(base,navy,x+.5,-3.2,3,x+.5,-3.2,41,.235)
   }
   for(const [x,z,r] of [[5.85,18.22,2.49],[10.11,21,2.96],[15.5,23,2.49],[20,29.21,3.43],[8.333,32.046,3.39],[14.18,34.14,2.433]]){
    const gear=G();cog(gear,r,18,brass);
    animate(gear,cx+s*x,-1.366,z,(m,t,p)=>{m.rotation.order='YXZ';m.rotation.x=-PI/2;m.rotation.y=s*t*(p.gears?.29:.074)})
   }
   for(const [x,z] of [[2,25],[8,25],[15,27],[12,13],[20,13],[3,34],[17,23],[10,32],[6,12]]){
    const g=G();pole(g,0,0,1.131,.164);lamp(g,0,1.375,0,x%2?aqua:warm);
    // Use only blocked sockets for raised lamps.
    if(!solid(cx+s*x,z))landmark(g,cx+s*x,z,.58,.58,2.01)
   }
  }
  // A tide clock fills the common shaft. Both sets of gears drive its hands.
  {
   const g=G(),x=23,z=20.1,y=4.31;
   for(const [j,c] of [ink,brass,gold,oak,ink,teal,deep].entries())disc(g,c,0,y,.14*j,4.855-j*.206,.185,36);
   for(let j=0;j<60;j++){
    const a=tau*j/60,r=j%5?3.347:3.142;
    box(g,j%5?cyan:warm,r*sin(a),y+r*cos(a),.999,j%5?.042:.142,j%5?.18:.49,.122).rotation.z=-a;
    if(!(j%5))cut(g,aqua,4.149*sin(a),y+4.149*cos(a),.661,.186,.237,.136).rotation.z=-a
   }
   disc(g,warm,1.58,y+.81,1.045,.579);disc(g,deep,1.79,y+.958,1.127,.548);
   disc(g,gold,-1.62,y-.315,1.066,.46);
   for(let i=0;i<8;i++){const a=tau*i/8;cut(g,straw,-1.62+.659*sin(a),y-.315+.659*cos(a),1.079,.114,.271,.09).rotation.z=-a}
   for(let i=0;i<33;i++)orb(g,white,(rand()-.5)*4.089,y+.39+rand()*1.89,1.088,.061);
   for(let j=-10;j<=10;j++)box(g,j%2?blue:teal,j*.235,y-1.62+.169*cos(j*.612),1.028,.239,.61,.122);
   for(const s of both){
    pole(g,s*3.08,0,7.397,.38);
    rod(g,brass,s*3.08,1,0,s*3.08,-6.471,0,.421);
    tube(g,brass,s*3.08,7.423,0,.461,.296)
   }
   disc(g,brass,0,y,1.488,.383,.18,8);disc(g,warm,0,y,1.627,.185);
   const owner=landmark(g,x,z,9.94,3.38,9.36);
   const back=G();cog(back,4.204,24,brass);
   disc(back,gold,0,0,-.614,.879,.128);
   disc(back,teal,0,0,-.742,.519,.147);
   cut(back,aqua,0,0,-.844,.201,.389,.113);
   animate(back,x,y,z-.636,(m,t,p)=>m.rotation.z=t*(p.gears===2?.256:.06),owner);
   for(const n of [0,1]){
    const hand=G();box(hand,n?straw:aqua,0,n?.934:.635,0,n?.132:.23,n?3.449:2.331,.137);
    cut(hand,n?warm:cyan,0,n?2.811:1.943,0,.218,.361,.116);
    animate(hand,x,y,z+1.233+n*.144,(m,t,p)=>m.rotation.z=p.lit?0:n?.106+.014*sin(t*2):.006,owner)
   }
  }
  // The two brass service frames share mountings and turquoise supports.
  for(const s of both){
   const x=23+s*15.23,z=17.55,g=G(),jewel=s>0?aqua:straw;
   box(g,ink,0,-.613,0,4.56,1.35,3.42);
   box(g,brass,0,-.102,0,4.696,.21,3.518);
   for(const i of both){
    pole(g,2.122*i,0,5.595,.204);lamp(g,2.122*i,5.97,0,jewel,.309);
    rod(g,brass,2.12*i,.747,0,i*1.137,.196,1.272,.122)
   }
   for(const y of [.312,5.47]){box(g,oak,0,y,0,4.57,.528,.424);box(g,gold,0,y,.188,4.667,.22,.22)}
   disc(g,brass,0,5.52,.373,.56,.197,10);disc(g,jewel,0,5.52,.52,.283);
   const owner=landmark(g,x,z,4.988,3.544,6.625);
   if(s<0){
    for(const k of both){
     const gear=G();cog(gear,.755,12,brass);
     animate(gear,x+k*1.051,4.738,z+.087,(m,t,p,f)=>{
      m.rotation.z=k*(p.gears===0?.14*sin(t):f?.n===2?ease(f.age??1)*2.6:2.6)
     },owner);
     const weight=G(),chain=G();
     for(let j=0;j<8;j++){
      const Y=.174+j*.348;
      box(chain,j%2?oak:brass,0,Y,-.05,j%2?.094:.253,.329,.107)
     }
     tube(weight,plum,0,0,0,.539,1.29);tube(weight,brass,0,0,0,.578,.902);
     tube(weight,gold,0,.62,0,.622,.196,.719);
     tube(weight,gold,0,-.69,0,.522,.193,1.121);
     cut(weight,aqua,0,.01,.567,.314,.387,.091);
     const w=animate(weight,x+k*1.048,2.672,z+.216,(m,t,p,f)=>{
      const a=p.gears===0?1:f?.n===2?1-ease((f.age??1)/.997):0;
      m.position.y=2.677+.872*k*a+.046*sin(t*1.32)
     },owner);
     animate(chain,x+k*1.048,2.677,z+.186,(m)=>{
      m.position.y=w.position.y+.648;m.scale.y=(4.965-m.position.y)/2.784
     },owner)
    }
   }else{
    const glass=G(),needle=G();
    ring(glass,gold,0,0,0,1.765,.167,24);ring(glass,oak,0,0,-.178,1.815,.208,24);
    for(const k of both)disc(glass,aqua,k*1.809,0,.08,.178);
    cut(glass,teal,0,0,0,1.282,1.605,.65);cut(glass,cyan,0,0,.111,1.218,1.518,.669);
    cut(glass,aqua,-.28,.265,.342,.728,1.097,.439);cut(glass,white,-.403,.366,.697,.151,.457,.121).rotation.z=-.286;
    animate(glass,x,2.983,z,(m,t)=>{m.position.y=2.993+.061*sin(t*1.86);m.rotation.y=.154*sin(.998*t)},owner);
    rod(needle,ink,0,.04,0,0,1.29,0,.18,.16);rod(needle,warm,0,.026,.16,0,1.24,.16,.097);
    rod(needle,straw,0,1.079,.093,0,1.53,.093,.324,0,5);disc(needle,warm,0,0,0,.229,.24);
    animate(needle,x,3,z+1.061,(m,t,p,f,isBlue)=>{
     const d=f?.page==='prism'?(f.dir??0):p.gears>=2?(isBlue?3:1):0;
     m.rotation.z=-d*PI/2
    },owner)
   }
  }
  const gate=G();
  for(const s of both){
   pole(gate,s*2.789,0,3.075,.267);lamp(gate,s*2.789,3.527,.293,aqua);
   for(let i=0;i<9;i++){
    const a=i*PI/18;
    box(gate,i%2?brass:gold,s*2.789*cos(a),3.024+2.207*sin(a),0,.527,.491,.523).rotation.z=a*s
   }
  }
  box(gate,gold,0,5.223,0,.697,.663,.581);cut(gate,aqua,0,5.232,.314,.244,.274,.119);
  const upper=landmark(gate,23,8.889,6.568,1.16,5.67);
  for(let i=0;i<11;i++){
   const stair=G();
   box(stair,steel,0,0,0,3.778,.303,.541);box(stair,gold,0,.107,.25,3.9,.087,.09);
   box(stair,red,0,.148,0,1.88,.031,.53);
   animate(stair,23,0,8.05-i*.497,(o,t,p)=>{
    o.visible=p.gears>0;o.position.y=-.096+i*.259;o.rotation.y=p.gears===1?.684*i:0
   },upper)
  }
 }
 // Riptalon. Lofted plates retain a sharp leading edge, with streaks of
 // turquoise between the three overlapping silver crests.
 function riptalon(owner){
  const silver=0xd8e2ff,snow=0xf7faff,cool=0x899fc9,shadow=0x4f6ba7,sky=0x58faff,
   body=0x1857b4,mid=0x2375dc,dark=0x0e265b;
  const g=G();
  function sail(group,profile,colors,sign=1){
   const geo=new T.BufferGeometry(),pos=[],cols=[];
   const tri=(a,b,c,k)=>{
    const col=new T.Color(k).toArray();
    pos.push(...a,...b,...c);cols.push(...col,...col,...col)
   };
   for(const side of both){
    let last;
    for(const [x,y,dy,z,depth,skew=0] of profile){
     const row=[0,.26,.66,1].map((k,j)=>[x+skew*k,y+dy*k,sign*(z+[0,.98,.68,0][j]*side*depth)]);
     if(last)for(let i=0;i<3;i++){
      const a=last[i],b=row[i],c=row[i+1],d=last[i+1];
      if(sign*side*dy>0){tri(a,b,c,colors[i]);tri(c,d,a,colors[i])}
      else{tri(c,b,a,colors[i]);tri(a,d,c,colors[i])}
     }
     last=row
    }
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.computeVertexNormals();
   mesh(group,geo,white,0,0,0)
  }
  const plate=[cool,silver,snow],water=[navy,cyan,sky];
  sail(g,[[-2.28,2.71,.1,0,.104],[-1.8,2.35,1.145,0,.69],[-1.18,2.17,1.738,0,.902],[-.24,2.016,1.8,0,.942],[.73,2.212,1.145,0,.637],[1.82,2.184,.347,0,.246],[2.06,2.156,.184,0,.104]],[silver,body,dark]);
  // Fused, recurved crest and leading lance.
  sail(g,[[-2.31,3,.081,0,.111],[-1.885,3.174,.88,0,.47],[-1.325,3.41,1.37,0,.582],[-.489,3.362,2.16,0,.647],[.233,3.162,2.46,0,.772],[1.19,3.3,1.918,0,.635],[2.063,3.173,1.383,0,.391],[2.931,2.865,.097,0,.059]],[dark,mid,cyan]);
  sail(g,[[-2.38,2.976,.081,.121,.078],[-1.822,3.411,.948,.16,.447],[-1.04,4.008,1.185,.146,.56],[-.31,4.368,1.144,.135,.442],[.594,4.72,1.048,.13,.372],[1.241,5.188,.677,.133,.262],[1.727,5.569,.213,.157,.136],[2.18,5.822,.013,.161,.012]],plate);
  sail(g,[[-2.028,3.357,.02,-.315,.05],[-1.72,3.831,.8,-.25,.2],[-1.21,4.558,.624,-.23,.245],[-.62,5.167,.496,-.21,.17],[.061,5.937,.009,-.275,.027]],plate);
  const head=G();
  sail(head,[[-3.126,2.921,.049,.037,.048],[-2.644,2.733,.539,.058,.354],[-2.094,2.614,.935,.043,.688],[-1.737,2.634,.818,.021,.716],[-1.302,2.806,.389,.024,.489]],[snow,silver,mid]);
  sail(head,[[-3.062,2.732,.073,0,.051],[-2.799,2.447,.413,0,.296],[-2.273,2.608,.292,0,.47],[-1.676,2.697,.048,0,.189]],[silver,ink,ink]);
  sail(head,[[-2.745,2.31,.01,0,.064],[-2.56,2.35,.193,0,.232],[-2.19,2.475,.213,0,.36],[-1.832,2.6,.166,0,.436]],[cool,snow,coral]);
  for(const s of both){
   const m=orb(head,ink,-2.364,3.084,s*.549,.358,.192,.184);m.rotation.z=.382;
   orb(head,sky,-2.453,3.053,s*.674,.142,.16,.081);
   orb(head,dark,-2.491,3.053,s*.737,.054,.106,.035);
   orb(head,white,-2.535,3.114,s*.766,.041);
   sail(head,[[-2.802,3,.018,.417,.034],[-2.433,3.217,.134,.736,.097],[-2.04,3.343,.205,.749,.113],[-1.493,3.792,.021,.806,.038]],plate,s);
   sail(head,[[-2.166,2.955,.04,.741,.067],[-1.796,2.676,.432,.786,.142],[-1.269,2.974,.098,.934,.095]],water,s);
   // Silver sickles rising from the back above the gill pair.
   sail(g,[[-1.322,3.65,.055,.6,.04],[-.733,3.839,.651,.702,.182],[.187,3.96,.991,.849,.208],[1.142,4.167,.858,.785,.243],[1.868,4.41,.565,.539,.157],[2.611,4.523,.015,.247,.043]],plate,s);
   sail(g,[[-.54,3.675,.05,.823,.063],[.224,3.31,.645,.97,.157],[1.07,3.077,.914,.846,.198],[2.079,3.178,.491,.532,.146],[2.509,3.016,.342,.395,.139],[3.011,2.537,.022,.215,.011]],plate,s);
   sail(g,[[-.959,3.12,.041,.797,.04],[-.262,2.998,.42,1.027,.194],[.526,2.875,.517,1.127,.199],[1.472,2.51,.123,1.239,.051]],plate,s);
   // Outstretched swimming fins.
   const wing=G();
   sail(wing,[[-1.095,2.774,-.108,.709,.031],[-.901,2.769,-.501,1.112,.126],[-.685,2.569,-.886,1.437,.115],[-.292,2.37,-.913,1.614,.173],[.258,1.992,-.854,1.817,.116],[.83,.785,-.06,2.003,.036]],[snow,cyan,mid],s);
   rod(wing,cool,-1,2.758,s*.737,-.644,2.016,s*1.485,.171,.112);
   rod(wing,snow,-.644,2.016,s*1.485,.833,.746,s*2.007,.122,0);
   rod(wing,blue,-.788,2.363,s*1.29,.293,1.692,s*1.953,.101,.032);
   animate(wing,12,.305,8.96,(m,t,p,f)=>{
    m.scale.z=.806;m.visible=!p.won||f?.page==='guardian';m.rotation.x=.043*s*sin(t*2.932);m.position.y=.305+.056*sin(t*2.172)
   },owner)
  }
  const tail=G();
  // Fork the tail around its centre line. Its trailing edges are free.

  sail(tail,[[1.337,2.157,.452,.038,.163],[1.889,2.117,.429,.072,.272],[2.174,2.078,.613,.03,.245],[2.597,2.658,.31,.01,.128],[3.333,2.855,.017,0,.032]],water);
  sail(tail,[[1.905,2.332,-.184,.085,.178],[2.148,2.084,-.32,.065,.205],[2.513,1.832,-.525,.06,.185],[2.917,1.343,-.343,.041,.132],[3.446,.866,-.052,.012,.023]],[dark,cyan,sky]);
  for(const s of both){
   const footX=s>0?.526:-.851,z=.521*s;
   // Angular hock, blue greaves and three pale hooked claws.
   rod(g,body,.228,2.505,z,footX,1.807,z,.472,.31,7);
   orb(g,mid,footX,1.811,z,.388,.38,.356);
   rod(g,silver,.221,2.428,z*1.365,footX+.092,1.823,z*1.42,.347,.174,6);
   rod(g,navy,footX,1.767,z,footX+.399,1.179,z,.23,.175);
   cut(g,white,footX+.488,1.269,z,.189,.23,.227);
   rod(g,body,footX+.406,1.228,z,footX-.253,.383,z*1.658,.178,.139,7);
   orb(g,mid,footX-.271,.337,z*1.658,.324,.206,.269);
   for(const j of [-1,0,1]){
    const u=footX-.76+.163*abs(j),v=z*1.658+j*.499;
    rod(g,mid,footX-.241,.313,z*1.658,u,.246,v,.141,.099);
    rod(g,silver,u,.246,v,u-.222,.169,v+j*.09,.118,.087);
    rod(g,snow,u-.222,.169,v+j*.09,u-.299,.014,v+j*.139,.098,0)
   }
  }
  for(const [i,part] of [g,head,tail].entries()){
   animate(part,12,.311,8.96,(m,t,p,f)=>{
    m.scale.z=.806;m.visible=!p.won||f?.page==='guardian';
    const a=sin(t*2.172);
    m.rotation.z=i===1?.024*a:0;m.rotation.y=i===2?.135*sin(t*2.145):0;
    m.position.y=.311+(i?.052*a:0);m.scale.y=1+.012*sin(t*2.172)
   },owner)
  }
 }
 function beacon(){
  stairsDown(20);
  // Inlaid compass beneath the lens marks the centre of the lantern room.
  for(const [i,c] of [ink,brass,straw,teal,navy,ink].entries())tube(base,c,12,.019+i*.008,14,4.549-.161*i,.008,1,32);
  for(let j=0;j<16;j++){
   const a=tau*j/16,r=j%2?2.027:3.417;
   cut(base,j%2?gold:warm,12+.516*r*sin(a),.066,14+.516*r*cos(a),.37,.019,.514*r).rotation.y=a;
   cut(base,j%2?cyan:gold,12+4.103*sin(a),.051,14+4.103*cos(a),.156,.021,.226).rotation.y=a
  }
  tube(base,brass,12,.088,14,.514,.041);tube(base,aqua,12,.122,14,.362,.046);
  for(const k of both){
   for(const [x,z] of [[3,20],[8,18],[9,14],[8,9],[4,7]]){
    const g=G();pole(g,0,0,1.41,.214);lamp(g,0,1.805,0,z===14?aqua:warm,.341);
    landmark(g,12+k*x,z,.997,.997,2.621)
   }
  }
  const g=G();
  for(const [i,c] of [ink,gold,oak,blue].entries())tube(g,c,0,-.314+.172*i,0,3.098-.121*i,.178,1,24).scale.z*=.456;
  for(const k of both){
   pole(g,k*2.696,-1.254,4.681,.25);lamp(g,k*2.696,5.109,-1.254,warm,.373);
   rod(g,brass,k*2.693,.364,-1.254,k*1.569,2.349,-1.379,.174,.273)
  }
  const owner=landmark(g,12,8.96,6.84,3.18,6.85);
  const lens=G(),spin=G(),glints=G();
  // Fresnel steps and optical axis set just behind the guardian's fins.
  for(let i=0;i<10;i++)disc(lens,[gold,ink,straw,teal,cyan,teal,aqua,cyan,aqua,white][i],0,0,i*.085,3.217-i*.323,.095,32);
  for(let i=0;i<12;i++){
   const a=i*tau/12;
   cut(spin,i%3?white:straw,3.077*sin(a),3.077*cos(a),0,.119,.146,.172);
   if(i!==11)orb(glints,warm,2.423*sin(a),2.423*cos(a),0,.098)
  }
  animate(lens,12,3.277,7.332,(m,t,p)=>m.scale.setScalar(p.won?1:.932+.016*sin(1.88*t)),owner);
  animate(spin,12,3.277,7.647,(m,t)=>m.rotation.z=-.221*t,owner);
  animate(glints,12,3.277,7.917,(m,t,p)=>{m.visible=p.won;m.rotation.z=.308*t},owner);
  const ship=G();
  for(let i=0;i<4;i++)box(ship,i===3?straw:red,0,i*.153-.384,0,1.527+.311*i,.164,.391);
  tube(ship,oak,0,.967,0,.045,1.782);
  for(let i=0;i<11;i++)box(ship,white,-.421+i*.033,.331+i*.123,0,.908-i*.076,.127,.196);
  box(ship,red,.267,1.746,0,.526,.215,.119);
  animate(ship,12,3.009,8.778,(m,t,p,f)=>{
   m.visible=p.won&&f?.page!=='guardian';m.position.y=3.003+.088*sin(t*2.537);m.rotation.z=.079*sin(t*2.273)
  },owner);
  riptalon(owner)
 }
 if(light)beacon();else works();
 return (t,p,cam,f)=>{
  for(const fn of motions)fn(t,p.dusk,f,p.roads?.strait?.beam==='blue')
 }
}
window.makeDuskWorks=(base,helper)=>build(false,base,helper);
window.makeDuskLight=(base,helper)=>build(true,base,helper)
})();
;

// dusk-ship.js
'use strict';
// Midnight Ferry. The floating timber deck, both private cabins and the pilot house.
window.makeDuskShip=function(base,{world,batch,dynamic,landmark}){
 const T=window.THREE,{sin,cos,min,max,abs,PI,floor}=Math,tau=2*PI,both=[-1,1];
 const ink=0x101434,night=0x222349,violet=0x40366d,slate=0x3e4982,navy=0x192f5a,
  brass=0xdb7134,gold=0xffbe44,sun=0xffeb70,cream=0xffedb3,white=0xfffbe0,
  wood=0xb35643,teak=0xdb8050,bark=0x743545,oak=0x50243a,rose=0xff7461,
  red=0xe3383a,wine=0x87223d,mint=0x74f3da,blue=0x1e6b95,lagoon=0x128fa4,sea=0x0d4d69;
 const group=()=>new T.Group(),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry().rotateX(-PI/2),
  gem=new T.OctahedronGeometry(),ball=new T.IcosahedronGeometry(),up=new T.Vector3(0,1,0),
  tubes=new Map(),mats=new Map(),effects=[];
 let seed=505711;
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const ease=x=>{x=min(1,max(0,x));return x*x*(3-2*x)};
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));g.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(g,c,...p)=>mesh(g,cube,c,...p),orb=(g,c,...p)=>mesh(g,ball,c,...p),
  cut=(g,c,...p)=>mesh(g,gem,c,...p),rect=(g,c,x,y,z,w,d)=>mesh(g,plane,c,x,y,z,w,1,d);
 function tube(g,c,x,y,z,r,h,k=1,n=8){
  const id=k+'_'+n;
  if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(k,1,1,n));
  return mesh(g,tubes.get(id),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,d=.09,n=12)=>tube(g,c,x,y,z,r,d,1,n).rotateX(PI/2);
 function rod(g,c,x,y,z,u,v,w,r,d=r){
  const vec=new T.Vector3(u-x,v-y,w-z),m=box(g,c,(x+u)/2,(y+v)/2,(z+w)/2,r,vec.length(),d);
  m.quaternion.setFromUnitVectors(up,vec.normalize());return m
 }
 function anim(g,x,y,z,owner,fn){
  const m=batch(g);dynamic.add(m);m.position.set(x,y,z);
  effects.push((t,p,f)=>{m.visible=!owner||owner.visible;if(m.visible)fn(m,t,p,f)});
  return m
 }
 function lamp(g,x,y,z,r=.218,c=sun){
  tube(g,navy,x,y-r,z,r*1.21,r*.47,1,6);
  tube(g,c,x,y,z,r,r*1.762,1,6);
  tube(g,red,x,y+1.213*r,z,1.41*r,.79*r,.31,6);
  cut(g,gold,x,y+1.891*r,z,.364*r,.65*r,.364*r)
 }
 function sparkle(g,x,y,z,r,c=white){
  cut(g,c,x,y,z,r*.205,r,r*.227);cut(g,c,x,y,z,r*.695,r*.189,r*.185)
 }
 function valise(g,x,y,z,c,r){
  box(g,c,x,y+.289*r,z,r,.578*r,.448*r);
  box(g,oak,x,y+.331*r,z,1.032*r,.053*r,.477*r);
  for(const i of both){
   box(g,brass,x+.323*r*i,y+.305*r,z,.083*r,.607*r,.491*r);
   box(g,gold,x+.323*r*i,y+.331*r,z+.251*r,.101*r,.115*r,.034*r)
  }
  box(g,oak,x,y+.641*r,z,.262*r,.12*r,.075*r)
 }
 // Swept bow and stern. Deck edges coincide with the survey in buildPortRoom.
 const span=z=>[1.85+((z-20)/8)**4*4.15,54-(abs(z-20)/8)**(z<20?2:2.64)*7];
 let strips=[],colours=[];
 const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 function quad(c,a,b,d,e){
  const rgb=new T.Color(c).toArray();
  for(const v of [a,b,d,a,d,e]){strips.push(...v);colours.push(...rgb)}
 }
 function finish(g){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(strips,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colours,3));geom.computeVertexNormals();
  g.add(new T.Mesh(geom,material));strips=[];colours=[]
 }
 const tones=[0xb66351,0xc97754,0xd27d55,0xd5875b,0xbc6950];
 for(let i=0;i<32;i++){
  const z=12+i*.5,[a,b]=span(z),[u,v]=span(z+.5);
  quad(bark,[a,.006,z],[u,.006,z+.5],[v,.006,z+.5],[b,.006,z]);
  quad(tones[floor(rand()*5)],[a,.014,z],[u,.014,z+.462],[v,.014,z+.462],[b,.014,z]);
  for(let x=max(a,u)+rand()*4;x<min(b,v)-1;x+=4+2.7*rand()){
   rect(base,bark,x,.023,z+.234,.047,.469);
   rect(base,0xffb668,x+.45,.021,z+.079,.826,.032);
   rect(base,wood,x+.322,.024,z+.348,.546,.028)
  }
 }
 const edge=(a,b,u,v,i)=>{
  for(const [y,h,c] of [[0,-.15,brass],[-.15,-.55,red],[-.55,-.84,white],[-.84,-1.09,blue],[-1.09,-2.22,navy],[-2.22,-2.39,gold],[-2.39,-3.08,wine]])
   quad(c,[a,y,b],[u,y,v],[u,h,v],[a,h,b]);
  for(const [y,r,c] of [[0,.128,oak],[.555,.055,cream],[.984,.109,brass]])rod(base,c,a,y,b,u,y,v,r);
  if(!(i%2))box(base,cream,a,.477,b,.105,1.013,.105)
 };
 for(const j of [0,1]){
  for(let i=0;i<32;i++){
   const z=12+i*.5;
   edge(span(z)[j],z,span(z+.5)[j],z+.5,i)
  }
  const z=12+16*j;
  for(let x=6;x<47;x++){
   if(j&&x>=24&&x<30)continue;
   edge(x,z,x+1,z,2*x);
   if((x+1)%3===0){
    disc(base,gold,x+.368,-1.545,z+.047,.396,.128,8);
    disc(base,lagoon,x+.368,-1.545,z+.135,.301,.062,8)
   }
  }
 }
 finish(base);
 // Gangplank carpet, dock lights and braided rail.
 box(base,oak,27,-.188,31.88,5.283,.376,8.182);
 for(let j=0;j<17;j++)rect(base,j%2?teak:wood,27,.024,28+j*.464,5.178,.426);
 rect(base,wine,27,.03,31.64,2.402,8.155);
 rect(base,red,27,.039,31.64,1.981,8.155);
 for(const k of both){
  rect(base,gold,27+k*1.047,.046,31.64,.096,8.155);
  const x=27+2.718*k;
  for(const z of [27.889,30.426,32.962,35.498]){
   const post=group();
   tube(post,navy,0,.265,0,.16,1.926);tube(post,brass,0,.945,0,.187,.16);
   lamp(post,0,1.31,0,.234);
   landmark(post,x,z,.52,.52,1.965)
  }
  box(base,gold,x,.828,31.694,.08,.098,7.718);
  rod(base,cream,27,.05,35.15,27+k*.482,.05,34.736,.105,.02)
 }
 // Compass inlay and painted anchor.
 for(const [r,c,y] of [[3.096,oak,.032],[2.946,gold,.036],[2.833,sea,.04],[2.372,ink,.045],[2.244,blue,.049]])
  tube(base,c,27,y,22.41,r,.004,1,24);
 for(let j=0;j<16;j++){
  const a=tau*j/16,b=(r,t=0)=>[27+r*sin(a+t),.061,22.41-r*cos(a+t)];
  quad(j%2?mint:cream,b(.15),b(.824,.229),b(j%2?1.665:2.802),b(.873,-.217))
 }
 finish(base);tube(base,gold,27,.067,22.41,.56,.006,1,16);tube(base,red,27,.073,22.41,.33,.006);
 rect(base,cream,48.51,.043,23.63,.172,2.138);rect(base,cream,48.51,.044,23.094,1.235,.146);
 for(const k of both)rod(base,cream,48.51,.047,24.68,48.51+1.08*k,.047,23.978,.161,.02);
 for(const x of [15,39])for(const z of [23,26]){
  const g=group();
  for(const s of both){
   box(g,navy,2.057*s,.316,0,.156,.558,.868);
   box(g,brass,2.057*s,.613,-.346,.151,1.17,.167)
  }
  for(const y of [.514,.779,1.045])box(g,y===.514?teak:wood,0,y,y===.514?0:-.354,4.827,.224,y===.514?.82:.126);
  landmark(g,x,z,4.884,.93,1.217)
 }
 for(const [x,z] of [[7.5,21.5],[8.5,15.5],[46.5,21.5],[47.5,15.5],[22.5,24.5],[31.5,24.5]]){
  const g=group();
  box(g,wood,0,.624,0,1.67,1.241,1.594);
  for(const k of both){
   box(g,brass,0,.624+k*.531,0,1.735,.152,1.641);
   rod(g,k>0?teak:oak,-.77,.624+.531*k,.813,.77,.624-.531*k,.813,.109)
  }
  valise(g,0,1.282,0,x>27?blue:wine,1.019);
  landmark(g,x,z,1.84,1.844,2.044)
 }
 for(const x of [4.5,50.5]){
  for(let i=0;i<3;i++)tube(base,i===1?bark:cream,x,.064+i*.097,21,.43+i*.159,.092,1,12);
  tube(base,navy,x,.481,21,.212,.426);tube(base,slate,x,.713,21,.29,.139)
 }
 for(const x of [21.5,32.5]){
  const g=group();
  tube(g,navy,0,1,0,.13,2);tube(g,brass,0,.375,0,.292,.752);
  lamp(g,0,2.231,0,.308);
  landmark(g,x,21,.819,.822,2.995)
 }
 // The bridge above the two cabins has seven wheelhouse windows.
 {
  const g=group();
  box(g,navy,0,2.963,0,8.829,5.853,4.693);
  for(let j=0;j<3;j++){
   const y=1.098+1.866*j;
   box(g,j?cream:red,0,y,0,8.691,1.75,4.742);
   box(g,brass,0,y+.875,0,9.079,.195,5.023);
   for(let i=-3;i<=3;i++){
    const x=i*1.17;
    if(!j){disc(g,navy,x,y,2.419,.375);disc(g,mint,x,y,2.482,.289);continue}
    box(g,navy,x,y,2.41,1.042,1.331,.091);
    box(g,j===1?blue:lagoon,x,y,2.467,.865,1.1,.092);
    box(g,mint,x,y+.382,2.532,.845,.173,.042)
   }
  }
  for(const [r,c,z] of [[1.299,navy,2.532],[1.193,gold,2.641],[1.062,wine,2.711],[.89,sea,2.817]])
   disc(g,c,0,1.754,z,r,.117,16);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   cut(g,i%2?sun:cream,.469*sin(a),1.754+.469*cos(a),2.98,.179,i%2?.34:.53,.086).rotation.z=-a
  }
  disc(g,gold,0,1.754,3.044,.252);
  for(const k of both){
   const x=2.826*k;
   tube(g,red,x,7.441,0,1.06,3.31,.953,12);
   tube(g,white,x,8.312,0,1.095,.754,1,12);
   for(const y of [8.909,9.265])tube(g,y>9?ink:gold,x,y,0,1.161,.296,1,12);
   for(const j of both)rod(g,red,x,8.119,1.123,x+.382*j,8.462,1.123,.13);
   rod(g,oak,0,11.748,0,k*4.088,6.428,1.797,.068)
  }
  tube(g,gold,0,8.842,0,.135,6.192);cut(g,sun,0,12.073,0,.299,.518,.293);
  const ref=landmark(g,27,14.55,9.233,5.97,12.61);
  for(const k of both)for(let j=0;j<5;j++){
   const smoke=group();orb(smoke,j%2?0xad849b:0xd4a7a1,0,0,0,1.036,.848,.894);
   anim(smoke,27+2.826*k,9.433,15,ref,(o,t)=>{
    const p=(j/5+t*.26)%1;
    o.position.set(27+2.826*k+2.684*p*p,9.597+p*5.219,14.55+.368*sin(t+p*6));
    o.scale.setScalar(.533*(1.321+p)*min(1,6*(1-p)));o.rotation.z=p*3
   })
  }
  for(let j=0;j<12;j++){
   const flag=group();
   box(flag,j%3===2?rose:red,0,0,0,.237,1.182-j*.089,.111);
   anim(flag,27.14+j*.206,11.185,15,ref,(o,t)=>{
    o.position.z=14.55+.271*sin(j*.42-3.158*t);o.position.y=11.185+.079*sin(j*.629-3.158*t)
   })
  }
 }
 // Cabins. The same deck spaces remain open before and after the two reveals.
 for(const first of [false,true]){
  const x=first?39:15,shade=first?sea:wine,tint=first?lagoon:red,
   pale=first?mint:rose,g=group();
  box(g,oak,0,2.067,-.567,10.768,4.16,3.546);
  box(g,cream,0,2.149,1.215,10.629,3.799,.121);
  for(const y of [.175,.633,3.371])box(g,y===.175?shade:brass,0,y,1.292,10.754,.221,.124);
  for(const j of both){
   box(g,shade,j*5.198,2.07,1.394,.309,4.007,.364);
   lamp(g,j*5.215,2.324,1.725,.248);
   for(let i=1;i<4;i++){
    const u=j*(i*1.337+.515);
    box(g,shade,u,1.93,1.308,1.19,2.101,.142);
    box(g,gold,u,1.93,1.395,1.002,1.88,.061);
    box(g,sun,u,2.101,1.436,.906,1.425,.058);
    box(g,white,u,2.67,1.471,.864,.284,.025);
    box(g,oak,u,1.93,1.499,.068,1.88,.036);
    box(g,oak,u,2.137,1.505,1.025,.075,.036);
    box(g,brass,u,.967,1.525,1.248,.175,.44)
   }
   // Portholes under the cabin eaves.
   for(let i=0;i<3;i++){
    const z=.726-i*1.221;
    disc(g,shade,5.402*j,2,z,.437).rotateX(-PI/2).rotateZ(PI/2);
    disc(g,sun,5.471*j,2,z,.342).rotateX(-PI/2).rotateZ(PI/2)
   }
  }
  // Striped cornice and a brass inset crest over each entrance.
  for(let i=0;i<4;i++){
   const w=5.76-i*.191;
   box(g,tint,0,3.642+.26*i,0,2*w,.348,4.899-.403*i);
   box(g,shade,0,3.533+.26*i,0,2*w+.087,.068,4.959-.403*i)
  }
  box(g,gold,0,4.667,0,10.702,.175,3.891);
  for(let i=-8;i<=8;i++){
   box(g,i%2?cream:pale,.669*i,3.244,2.02,.667,.146,1.161).rotation.x=.332;
   box(g,i%2?cream:tint,.669*i,2.982,2.509,.663,.222,.141)
  }
  for(const [r,col,z] of [[.907,shade,2.57],[.814,gold,2.623],[.695,tint,2.682]])
   disc(g,col,0,3.949,z,r,.069,16);
  if(!first){
   // Cabin 7, a punched numeral set into a round lamp.
   box(g,white,0,4.344,2.754,.688,.161,.066);
   rod(g,white,.27,4.333,2.76,-.124,3.531,2.76,.165,.069)
  }else{
   box(g,cream,0,3.949,2.754,.923,.565,.067);
   for(const k of both)disc(g,lagoon,k*.463,3.949,2.816,.114,.062,8);
   box(g,red,0,3.993,2.82,.508,.093,.048);
   box(g,brass,0,3.863,2.82,.39,.047,.048)
  }
  box(g,shade,0,1.516,1.339,2.291,3.058,.161);
  box(g,night,0,1.398,1.432,1.967,2.801,.096);
  for(let j=0;j<3;j++)box(g,j%2?gold:teak,0,.063+j*.104,2.282-.201*j,2.476-j*.155,.116,.319);
  for(const k of both)box(g,gold,k*1.066,1.587,1.56,.082,2.891,.142);
  if(first){
   // Empty first-class seat, with Dr Lyra's discarded luggage.
   box(g,wine,0,1.35,1.537,1.436,1.97,.099);
   box(g,red,0,1.474,1.612,1.225,1.532,.118);
   for(let j=-1;j<2;j++)for(const v of [1.35,1.76])disc(g,rose,j*.312,v,1.705,.048,.038,6);
   box(g,oak,0,.528,1.817,1.48,.414,.66);
   box(g,rose,0,.791,1.847,1.451,.172,.709);
   for(const k of both)box(g,brass,k*.731,.782,1.842,.112,.624,.609);
   valise(g,1.719,.025,1.984,shade,1.05);valise(g,1.695,.755,1.937,red,.633);
   valise(g,-1.687,.028,1.942,oak,.899)
  }else{
   box(g,wood,0,1.498,1.535,1.808,2.671,.087);
   box(g,gold,0,1.997,1.594,1.481,1.278,.062);
   box(g,sun,0,2.087,1.63,1.288,.964,.052);
   box(g,oak,0,2,1.676,.123,1.288,.062);
   box(g,oak,0,1.925,1.682,1.429,.093,.072);
   orb(g,gold,.764,1.237,1.668,.111);
   lamp(g,1.796,1.477,1.891,.361)
  }
  const ref=landmark(g,x,15,11.721,5.566,5.049);
  if(first){
   // Reveal the gilt ticket after its frost has been peeled away.
   const ticket=group();
   box(ticket,brass,0,0,0,1.029,.621,.055);
   box(ticket,cream,0,0,.041,.982,.566,.043);
   box(ticket,red,-.339,0,.072,.164,.548,.035);
   for(const k of both)disc(ticket,wine,k*.502,.001,.079,.073,.025,8);
   // Seat 01 and the perforations along the stub.
   for(const k of both){
    box(ticket,ink,-.023+k*.082,0,.089,.043,.255,.033);
    box(ticket,ink,-.023,k*.124,.089,.169,.039,.033);
    box(ticket,brass,.293,k*.087,.087,.026,.074,.031)
   }
   box(ticket,ink,.184,0,.089,.054,.283,.033);
   box(ticket,ink,.149,.1,.089,.082,.042,.033);
   sparkle(ticket,.46,.258,.112,.141);sparkle(ticket,-.414,-.297,.101,.112);
   anim(ticket,x,.967,17.053,ref,(m,t,p,f)=>{
    const seen=f?.page==='entry'&&f.n===5||f?.kind==='duskEnd';
    m.visible=p.done;
    const lift=seen?ease(f.age*1.175):0;
    m.position.y=.938+lift*(.577+.057*sin(t*2.465));
    m.position.z=17.042+lift*.366;m.rotation.order='YXZ';
    m.rotation.set(-1.134+lift*1.016,.122*cos(t*1.46),-.114+lift*.203);
    m.scale.setScalar(.846+.376*lift)
   });
   const door=group();box(door,wood,0,1.487,0,1.837,2.776,.108);
   box(door,brass,0,1.979,.075,1.567,1.279,.059);box(door,sea,0,2.019,.119,1.373,1.104,.044);
   box(door,oak,0,2.017,.18,1.373,.077,.039);box(door,oak,0,2.017,.18,.072,1.087,.039);
   disc(door,navy,.528,1.181,.117,.152);orb(door,gold,.528,1.181,.203,.089);
   anim(door,x,0,17.271,ref,(m,t,p,f)=>{
    const reveal=p.done?f?.page==='entry'&&f.n===5?ease(f.age*2.13):1:0;
    m.visible=reveal<.999;m.position.x=x+reveal*1.954;
    m.position.z=17.282-.461*reveal
   })
  }else{
   // Nell waits at the window. One hand waves and the other passes the key.
   const auburn=0x64273d,light=0x9c3e41,skin=0xffb47d,dress=0x205d91;
   const child=group(),wave=group(),key=group(),blink=group();
   const at=x-.528;
   for(const k of both){
    box(child,navy,.105*k,.191,0,.159,.343,.165);
    box(child,brass,.105*k,.076,.028,.168,.145,.221)
   }
   tube(child,dress,0,.58,0,.281,.526,.767,8);
   tube(child,white,0,.356,0,.291,.059,.966,8);
   tube(child,red,0,.841,0,.239,.137,1.157);
   rod(child,red,.067,.832,.183,.138,.568,.226,.092);
   orb(child,gold,.057,.81,.227,.065);
   // Rounded fringe and side bunches.
   orb(child,auburn,0,1.202,-.048,.412,.434,.359);
   orb(child,skin,0,1.156,.027,.351,.36,.341);
   for(const k of both){
    orb(child,auburn,k*.291,1.309,.142,.118,.231,.129);
    orb(child,light,k*.365,1.041,-.02,.141,.207,.155).rotation.z=k*.315;
    orb(child,gold,k*.357,1.188,-.002,.113,.061,.14);
    orb(child,rose,k*.199,1.074,.272,.077,.033,.044);
    orb(blink,ink,k*.139,.004,.329,.046,.064,.045);
    orb(blink,white,k*.139-.009,.025,.373,.018)
   }
   for(let j=-1;j<=1;j++)orb(child,j?auburn:light,j*.171,1.432+.046*j,.196,.152,.171,.134).rotation.z=-.277;
   rod(child,wine,-.055,1.034,.317,0,1.008,.321,.022);
   rod(child,wine,.055,1.034,.317,0,1.008,.321,.022);
   rod(child,dress,.165,.782,.038,.356,.819,.233,.132);
   orb(child,skin,.365,.842,.25,.095,.104,.096);
   for(const k of both)orb(child,red,.227+.071*k,1.506,.188,.099,.102,.072).rotation.z=k*.14;
   orb(child,gold,.227,1.504,.238,.048);
   rod(wave,dress,0,0,0,-.129,.238,0,.147);rod(wave,cream,-.116,.194,0,-.131,.234,0,.146);
   orb(wave,skin,-.151,.301,0,.091,.117,.069);
   orb(wave,skin,-.078,.288,.045,.039,.057,.037);
   for(let i=0;i<8;i++){
    const a=i*PI/4,b=a+PI/4;
    rod(key,gold,.117*cos(a),.175+.117*sin(a),0,.117*cos(b),.175+.117*sin(b),0,.047)
   }
   box(key,gold,0,-.09,0,.057,.339,.061);
   box(key,gold,.062,-.223,0,.147,.063,.061);box(key,gold,.051,-.117,0,.078,.047,.061);
   box(key,brass,0,.015,0,.153,.145,.055);
   box(key,white,-.019,.023,.041,.028,.094,.026);box(key,white,.005,-.018,.041,.075,.023,.026);
   sparkle(key,.127,.267,.019,.084);sparkle(key,-.127,-.101,.018,.041);
   const pose=(o,t,p,f)=>{
    const event=f?.page==='entry'&&f.n===4;
    const v=event?ease(f.age*1.49):0;
    o.position.set(at+.193*v,.294+.022*sin(3.1*t),17.096+.088*v);return v
   };
   anim(child,at,0,17,ref,pose);
   anim(blink,at,0,17,ref,(o,t,p,f)=>{
    pose(o,t,p,f);o.position.y+=1.163;o.scale.y=Math.pow(max(0,cos(t*1.856)),242)>.37?.148:1
   });
   anim(wave,at,0,17,ref,(o,t,p,f)=>{
    pose(o,t,p,f);o.position.x-=.205;o.position.y+=.775;o.position.z+=.17;
    o.rotation.z=.426+.617*sin(5.294*t)
   });
   anim(key,at,0,17,ref,(o,t,p,f)=>{
    const v=pose(o,t,p,f);
    o.visible=p.lantern&&f?.page==='entry'&&f.n===4;
    o.position.x+=.412+.161*v;o.position.y+=.913+.343*v;o.position.z+=.363+.182*v;
    o.rotation.y=.321*sin(2.814*t);o.rotation.z=-.323*v;o.scale.setScalar(.688+v*.819)
   })
  }
 }
 // Wires between the wheelhouse and cabin roofs.
 for(const k of both){
  const wire=group();
  const path=i=>[27+k*16*i/12,10.68-5.764*i/12-1.851*sin(i*PI/12),14.592+.511*i/12];
  for(let i=0;i<12;i++){
   rod(wire,night,...path(i),...path(i+1),.054);
   const [x,y,z]=path(i+1);cut(wire,i%3===0?mint:i%3===1?rose:sun,x,y-.141,z,.125,.213,.125)
  }
  box(wire,gold,27+k*16,4.85,15,.11,.521,.11);
  for (const piece of wire.children){piece.position.x-=27+k*8;piece.position.z-=15}
  landmark(wire,27+k*8,15,16.5,1,11)
 }
 // Duskport lies astern.
 box(base,night,27,-1.504,42.096,38,2.994,12.551);
 box(base,oak,27,-.115,42.096,38,.221,12.551);
 for(let j=0;j<26;j++)rect(base,j%2?wood:teak,27,.009,36.061+j*.467,38,.423);
 for(const k of both)for(let j=0;j<5;j++){
  const x=27+k*(3.951+3.386*j);
  tube(base,oak,x,-1.14,35.82,.327,3.941);
  tube(base,gold,x,.695,35.82,.356,.222)
 }
 rect(base,0x0b526d,27,-2.686,21,222,222);
 for(let j=0;j<3;j++){
  const waves=group();
  for(let i=0;i<232;i++){
   const x=rand()*118-32,z=rand()*102-30;
   if(z>12&&z<28&&x>=span(z)[0]&&x<=span(z)[1])continue;
   rect(waves,i%7===0?mint:i%3===0?lagoon:blue,x,0,z,.458+rand()*3.197,.069+rand()*.161)
  }
  for(const k of both){
   for(let i=0;i<27;i++)rect(waves,i%3?gold:rose,27+18*k+(rand()-.5)*3.71,0,-1+rand()*12.923,.229+rand()*2,.09)
  }
  anim(waves,0,-2.63+j*.016,0,null,(m,t)=>{m.position.x=.52*sin(t*1.42+2.09*j);m.position.z=.09*cos(t*2.239+2.09*j)})
 }
 for(let j=0;j<36;j++){
  const a=j*tau/36;
  cut(base,j%3?navy:violet,27+61*sin(a),-2,20+50*cos(a),18,8+rand()*11,15)
 }
 for(let j=-11;j<=11;j++){
  const x=27+j*4.294,z=-10-rand()*6.99,h=rand()*7;
  box(base,j%2?navy:night,x,h*.5-1.542,z,4.28,h+3,4.347);
  tube(base,j%3?wine:slate,x,h+1.332,z,3.388,2.894,.16,4).rotation.y=PI/4;
  for(let k=0;k<=h-1;k+=1.385){
   for(const i of both)box(base,rand()<.5?gold:rose,x+i*.95,k,z+2.196,.73,.898,.151)
  }
 }
 // Beacon and Clockworks, across the narrow stretch of water.
 for(const k of both){
  const x=27+k*18,z=-6.748;
  box(base,navy,x,-1.037,z,10,3.456,7.18);
  if(k===1){
   for(let j=0;j<6;j++)tube(base,j%2?red:cream,x,1.593+1.986*j,z,2.21-.133*j,1.986,.942,10);
   tube(base,ink,x,12.364,z,2.163,.436,1,10);
   tube(base,sun,x,13.677,z,1.314,2.469,1,10);
   tube(base,red,x,15.498,z,2.042,1.805,.124,10);
   cut(base,gold,x,16.626,z,.261,.535,.261)
  }else{
   box(base,oak,x,5.688,z,4.435,10.268,4.434);
   tube(base,navy,x,13.035,z,3.725,4.599,.041,4).rotation.y=PI/4;
   for(const [r,c,d] of [[2.009,brass,2.251],[1.817,cream,2.331]])
    disc(base,c,x,8.483,z+d,r);
   for(const m of both)rod(base,ink,x,8.483,z+2.409,x+m*1.101,9.312,z+2.409,.154)
  }
 }
 disc(base,cream,40,17.974,-28,4.414,.518,24);
 const stars=group();
 for(let i=0;i<96;i++){
  const a=i*tau/96;
  cut(stars,i%3?white:mint,27+46*sin(a),9.289+rand()*21,20+46*cos(a),.109,.27,.117)
 }
 anim(stars,0,0,0,null,(m,t)=>{m.position.y=.2*sin(t*.709)});
 return (t,progress,cam,film)=>{for(const effect of effects)effect(t,progress.dusk,film)}
};
;

// dusk-signs.js
window.makeDuskSigns=function(id,base,{batch,landmark,dynamic,look}){
 const T=window.THREE,{cos,sin,PI}=Math,geo=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,1);
 const mats=new Map(),stones=[],tracks=[];
 function part(g,c,x,y,z,w,h,d,round=false){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(round?orb:geo,mats.get(c));
  m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const staticModel=g=>{const m=batch(g);dynamic.add(m);return m};
 for(const item of lastFerry.floats.filter(o=>o.area===id)){
  const g=new T.Group(),s=new T.Group();
  part(g,0x24bdbf,0,0,0,.39,.39,.39,true);
  part(g,0x82fffb,.072,.039,.228,.268,.272,.163,true);
  part(g,0xf9ffff,.165,.182,.36,.09,.116,.065,true);
  part(g,0xfec66b,0,0,0,.408,.039,.41,true);
  part(g,0xffcd70,0,0,0,.029,.416,.406,true);
  part(g,0x603448,0,.411,0,.197,.162,.184);
  part(g,0xffc268,0,.497,0,.237,.045,.191);
  for(let i=0;i<4;i++){
   part(s,i%2?0xf89c24:0xfffaac,0,0,.015*i,.067,i%2?.307:.566,.072).rotation.z=i*PI*.25
  }
  stones.push({item,gem:staticModel(g),spark:staticModel(s)})
 }
 for(const o of duskTracks.filter(o=>o.area===id)){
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
 // Ride the glass float along a foaming arc over the quay.
 part(pad,0x138a9f,0,0,0,.989,.282,.989,true);
 part(pad,0x8cffff,0,.125,0,.89,.138,.89,true);
 for(let j=0;j<16;j++){
  const a=j*PI/8,m=part(pad,j%4?0xfb992e:0xfff3ce,.882*sin(a),.069,.882*cos(a),.195,.157,.288,true);
  m.rotation.y=a+PI/2
 }
 let bottle;
 if(id==='dusk'){
  const jar=new T.Group();
  part(jar,0x21e5b7,0,0,0,.227,.38,.227,true);part(jar,0x95ffe5,0,.339,0,.18,.246,.181);
  part(jar,0xffab56,0,.49,0,.15,.072,.149);part(jar,0xffefae,0,-.044,0,.233,.122,.236,true);
  bottle=staticModel(jar);bottle.rotation.z=-.41;
  for(const x of [65,71]){
   const booth=new T.Group(),tint=x===65?0xce3859:0x1a9298;
   for(const j of [-1,1])part(booth,0x58394c,j*.86,1.41,-.25,.108,2.82,.108);
   for(let j=-3;j<=3;j++)part(booth,j%2?tint:0xffe8c4,j*.32,2.69,0,.32,.19,1.67).rotation.x=.144;
   part(booth,0x233560,0,3.054,0,1.22,.663,.138);
   part(booth,0xffeccb,0,3.054,.081,1.098,.571,.042);
   if(x===65)for(const side of [0,1])part(booth,tint,0,3.055,.127,.461,.157,.05).rotation.z=side*PI/2;
   else {part(booth,tint,0,3.029,.123,.489,.323,.055);part(booth,tint,0,3.182,.128,.238,.106,.042)}
   landmark(booth,x,37,2.22,1.63,3.414)
  }
 }
 ride.add(batch(pad));dynamic.add(ride);
 let hero,skin;
 return (t,p,cam,film)=>{
  if(bottle){
   bottle.visible=!film?.shot&&!p.dusk.bottle;
   bottle.position.set(44,.625+.087*sin(t*2.1),21);bottle.rotation.y=t*.89
  }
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
   const dist=distance(item,player),taken=film?.shot||dist>28||p.dusk.found.includes(item.n);
   const reveal=lastFerry.known(item)||dist<=4;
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
;

// shoals-land3.js
// Mirror Shoals, the road above the sky. Sample the original causeway
// and island profiles so shorelines and traversable ground stay in sync.
window.makeShoalsLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,bank,way,deck:wood,dir:dirs,at:idx,trees,anchors,sites,roadY,shoals}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.011;
 let seed=110615;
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
 const ink=0x171542,navy=0x252657,plum=0x642b69,blue=0x4154ab,lilac=0x9190ee,pearl=0xfaf5ff;
 const rose=0xd1427b,pink=0xff76ae,gold=0xe99536,lemon=0xffee99,honey=0x935242,ice=0xbcfffc;
 const jade=0x189fa8,cyan=0x48e7f3,water=-.515,deck=.039;
 const point=(x,y)=>[(x-8)/16,(y-12)/16];
 const sample=(a,x,z)=>x<-.5||z<-.7||x>=W-.5||z>=H-.7?-80:a[idx(x*16+8,z*16+12)];

 const beach=[0x384687,0x22708d,0x247999,0x2b8191,0x77c8b6];
 const wayTint=[0xbe4b8a,0xea888e,0xffac94,0xffc8a8,0xffefd0];
 const stone=[0x485195,0x6269b3,0x5458a5,0x4a67ad,0x556cb8,0x595aa5];
 function shore(m,a,b){
  const lip=p=>at(p,-.143+.047*sin(p[0]*2+p[1]*1.8));
  const dx=b[0]-a[0],dz=b[1]-a[1],k=.225/max(.001,hypot(dx,dz));
  const curl=(p,r,h)=>[p[0]-dz*r*k,h,p[1]+dx*r*k];
  quad(m,0xbc6b9a,at(a),lip(a),lip(b),at(b));
  quad(m,0x663a86,lip(a),at(a,-.674),at(b,-.674),lip(b));
  quad(m,0xfabbd3,at(a,Y+.001),at(b,Y+.001),curl(b,-.62,Y+.001),curl(a,-.62,Y+.001));
  const f=.88+.34*sin(a[1]*1.9+a[0]);
  quad(m,0x2cbebf,at(a,water+.014),at(b,water+.014),curl(b,f,water+.014),curl(a,f,water+.014));
  if(random()<.76)quad(m,ice,curl(a,f,water+.014),curl(b,f,water+.014),curl(b,f+.39,water+.016),curl(a,f+.27,water+.016))
 }
 function patch(m,polygon){
  const a=polygon[0],s=clip(polygon,2,true);
  if(s.length<3)return;
  const x=a[0],z=a[1];
  const tint=sin(x*.74+z*.71)+cos(z*.87-x*.53)+.67*random(),shade=tint<-.93?1:tint>1.35?3:2;
  for(let i=0;i<s.length;i++){
   const v=s[i],u=s[(i+1)%s.length];if(v[2]===0&&u[2]===0)shore(m,v,u)
  }
  const sides=clip(s,3,false);
  const middle=clip(sides.map(p=>[p[0],p[1],p[2]-19-2*tint]),2,true);
  surface(m,[0x914480,0xc56099,0xd476a3][shade-1],sides);
  surface(m,beach[shade],middle,Y+.002);
  const path=clip(s,3,true);
  surface(m,wayTint[shade],path);
  for(let i=0;i<path.length;i++){
   const v=path[i],u=path[(i+1)%path.length];
   if(v[3]!==0||u[3]!==0)continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],k=.097/max(.005,hypot(dx,dz));
   const side=p=>[p[0]+dz*k,Y+.005,p[1]-dx*k];
   quad(m,wayTint[0],at(v,Y+.005),side(v),side(u),at(u,Y+.005))
  }
 }
 // Abalone inlay. Bevels and brass edges follow the direction of each
 // bridge segment all the way down to the rose-sand foreshore.
 function causeway(m,p,axis){
  const a=clip(p,4,true);if(a.length<3)return;
  surface(m,navy,a,deck-.014);
  for(let i=0;i<a.length;i++){
   const v=a[i],u=a[(i+1)%a.length];
   if(v[4]||u[4])continue;
   const dx=v[0]-u[0],dz=v[1]-u[1],k=.125/max(.001,hypot(dx,dz));
   const lip=(v,d,h)=>[v[0]+dz*k*d,h,v[1]-dx*k*d];
   const boundary=(d,h,e,l,col)=>quad(m,col,lip(v,d,h),lip(u,d,h),lip(u,e,l),lip(v,e,l));
   boundary(-.6,water+.015,-2.79,water+.015,0x111338);
   boundary(0,-.61,0,-.11,0x37316b);
   boundary(-.34,-.11,-.34,.031,honey);
   boundary(-.34,.031,.06,.061,0xffc263);
   boundary(.06,.061,1.25,.061,gold);
   boundary(1.25,.061,1.25,.015,ink)
  }
  const x=p[0][0],z=p[0][1];
  const fill=a.map(r=>[r[0],r[1],r[0]-x-.018,x+.982-r[0],r[1]-z-.018,z+.982-r[1],r[4]-3.33]);
  const s=clip(clip(clip(clip(clip(fill,2,true),3,true),4,true),5,true),6,true);
  if(s.length<3)return;
  const k=(floor(x/4)*37+floor(z/4)*11+axis*2+252)%6;
  surface(m,stone[(k+((x+z)&1))%6],s,deck);
  if(s.length!==4||min(...a.map(q=>q[4]))<5)return;
  const hi=(u,v)=>axis?[x+u,deck+.003,z+v]:[x+v,deck+.003,z+u];
  tri(m,0x8990d7,hi(.02,.055),hi(.817,.044),hi(.022,.098));
  if((x&1)&&(z&1)&&random()<.51){
   const d=.22+random()*.074;
   quad(m,lilac,hi(.5-d,.5),hi(.5,.5-.072),hi(.5+d,.5),hi(.5,.5+.072));
   quad(m,ice,hi(.5-.055,.5),hi(.5,.5-d*.66),hi(.5+.055,.5),hi(.5,.5+d*.66))
  }
 }
 const samples=Array.from({length:H+2},(_,j)=>Array.from({length:W+2},(_,i)=>{
  const x=i-1,z=j-1;
  return [x,z,max(-18,sample(bank,x,z))+1.5,max(-18,sample(way,x,z))+1.76,max(-16,sample(wood,x,z))+3]
 }));
 for(let x=0;x<=W;x++)for(let z=0;z<=H;z++){
  const a=samples[z][x],b=samples[z+1][x],c=samples[z+1][x+1],d=samples[z][x+1];
  const ground=max(a[2],b[2],c[2],d[2])>0,board=max(a[4],b[4],c[4],d[4])>0;
  if(!(ground||board))continue;
  const m=tile(x,z);
  if(board)causeway(m,[a,b,c,d],dirs[idx(x*16,z*16)]);
  if(!ground||min(a[4],b[4],c[4],d[4])>1)continue;
  patch(m,[a,b,c,d]);
  if(c[2]<10||c[4]>-6)continue;
  const u=x+.42*(random()-.5),v=z+.42*(random()-.5),w=.102+random()*.129;
  if(c[3]>0){
   if(random()<.43)disk(m,choice([0xdd7299,0xffeaca]),u,.017,v,w,.059,4)
  }else if(random()<.52){
   for(let i=-1;i<=1;i++)tri(m,i?jade:0x82d8c8,[u-.063,.017,v],[u+.076,.017,v+.085],[u+.19*i,w*.93,v+.14*i]);
   if(random()<.54){
    const col=choice([0xfa658e,0xffcdc4,0xffee84,0xeba1ed,0xc682e6]);
    for(let i=-1;i<=1;i++)mound(m,col,u+i*.127,.074,v+i*.06,.11,.143-.048*i*i,.109,4,.034)
   }
  }else if(random()<.29){
   // Folded shells on the sand.
   for(let i=-2;i<=2;i++){
    const a=j=>[u+.326*sin(j*.501),.032+.168*cos(j*.523),v-.193*cos(j*.5)];
    tri(m,i%2?lemon:pink,[u,.026,v+.143],a(i-.5),a(i+.5))
   }
  }
 }
 // Nine lagoons share the reflected aurora, broken up by the tide.
 const sea=sheet(),waves=[0x161944,0x22205c,0x272766,0x323180,0x374796,0x4363ad,0x3789bf,0x54bec8];
 for(let x=-112;x<W+112;x+=16)for(let z=-112;z<H+112;z+=16){
  quad(sea,waves[1],[x,-.576,z],[x,-.576,z+16],[x+16,-.576,z+16],[x+16,-.576,z])
 }
 base.add(shape([sea]));
 for(let x=-18;x<W+18;x+=2)for(let z=-16;z<H+16;z+=2){
  const depth=max(sample(bank,x,z),sample(wood,x,z));
  const v=sin(x*.109+z*.173+.7*sin(z*.434))+cos(z*.318-x*.126)+sin(.233*x+.913*z)*.33;
  const shade=min(6,max(0,floor(2.77+v*1.421+(depth>-22?1.23:0)))),m=tile(x,z);
  const a=[x-1,water,z-1],b=[x-1,water,z+1],c=[x+1,water,z+1],d=[x+1,water,z-1];
  tri(m,waves[shade],a,b,c);tri(m,waves[shade+Number(random()<.52)],a,c,d);
  if(depth>0)continue;
  if(random()<.56){
   const i=x+1.45*random()-.72,j=z+1.45*random()-.72,r=.23+.6*random();
   tri(m,random()<.21?0x67cde1:waves[5],[i-r,water+.009,j],[i,water+.009,j+.073],[i+r,water+.009,j])
  }
 }
 const petals=[],skiffs=[],rays=[],O=[0,0,0];
 function crystal(m,x,y,z,r,h,k,pale,tilt){
  const vertex=(i,a,f)=>[x+tilt*a+r*f*sin(i*tau/5),y+a*h,z+r*f*cos(i*tau/5)];
  for(let i=0;i<5;i++){
   const a=vertex(i,.682,1),b=vertex(i+1,.682,1);
   quad(m,i===4?lilac:i%2?k:blue,vertex(i,0,.57),vertex(i+1,0,.57),b,a);
   tri(m,i===0?pearl:i===1?k:pale,a,b,vertex(0,1,0))
  }
 }
 function twin(m,x,y,z,s){
  crystal(m,x-s*.36,y,z,s*.33,s*1.27,rose,pink,s*-.41);
  crystal(m,x+s*.291,y,z+.134,s*.32,s*1.57,blue,lilac,.389*s);
  crystal(m,x,y,z-.242,s*.381,s*2.11,jade,ice,.004)
 }
 function blossom(m,x,y,z,w,h,d,palette){
  const point=(i,k,r)=>[x+sin(i*PI/3)*w*r,y+h*k,z+cos(i*PI/3)*d*r];
  for(let i=0;i<6;i++){
   const a=point(i,0,1),b=point(i+1,0,1),c=point(i+1,.653,.731),d=point(i,.653,.731);
   tri(m,palette[0],a,b,point(i,-.71,0));
   quad(m,palette[i>2?2:1],a,b,c,d);
   tri(m,palette[i>2?4:3],d,c,point(0,1,0))
  }
 }
 // Use the actual garden plots on the map. Root crowns are centred on
 // the blocked square so the viewer can brush past every weeping branch.
 trees.forEach(([u,v],i)=>{
  const x=floor(u/16),z=floor(v/16),m=sheet();
  const shade=tile(x,z);
  disk(shade,0x263865,x,Y+.007,z,.962,.783);
  if(i%3===2){
   twin(m,0,.017,0,.638);
   landmark(shape([m]),x,z,1.49,.957,1.91);return
  }
  const col=i%4===0?[0x21466e,0x147c9f,0x31bcd2,0x66e9e4,0xcbfff7]:[0x972765,0xe34882,0xfa719d,0xffa2bd,0xffdaac];
  const h=4.59+random()*.98;
  rod(m,plum,0,.016,0,.21,h*.71,.109,6);
  for(const d of both)girder(m,[0,.92,0],[d*.49,h*.654,d*.151],.077,plum,rose);
  for(let j=0;j<5;j++){
   const p=j*tau/5,r=.653+random()*.211;
   const X=r*sin(p),Z=r*cos(p),Y=h*.718+.201*cos(2*p);
   blossom(m,X,Y,Z,.806,.754,.771,col);
   const u=X*1.25,v=Z*1.25,l=.24*random()+.274;
   rod(m,col[2],u,Y-l,v,.067,l,.129,4);
   mound(m,col[4],u,Y-l,v,.093,.111,.094,4)
  }
  blossom(m,0,h*.911,0,.991,.654,.921,col);
  const obj=landmark(shape([m]),x,z,3.39,3.34,h+.54);
  petals.push([obj,x,z,h,random()*tau,col[4]])
 });
 function boat(m,col,d){
  const hull=(a,k,y)=>[sin(a*PI/4)*1.679*k,y+.145*sin(a*PI/4)**4,cos(a*PI/4)*.654*k];
  for(let i=0;i<8;i++){
   const band=(y,z,r,w,c)=>quad(m,c,hull(i,r,y),hull(i+1,r,y),hull(i+1,w,z),hull(i,w,z));
   band(-.656,-.29,.763,.971,col);band(-.29,-.213,.971,1,gold);band(-.213,-.166,1,1,ink);
   tri(m,honey,[0,-.166,0],hull(i,1,-.166),hull(i+1,1,-.166))
  }
  rod(m,ink,0,-.19,0,.066,3.314,.035,5);
  tri(m,col,[0,3.128,0],[d*.721,3.06,0],[0,2.799,0]);
  for(const k of both){
   const v=(r,u)=>[k*(.09+1.281*r*u),.13+(k===d?2.504:2.078)*(1-r),.231*sin(u*PI)*r];
   for(let i=0;i<6;i++)for(const j of [0,.5])
    quad(m,i===4?gold:i<3&&k===d?pearl:i>4?pearl:col,v(i/6,j),v((i+1)/6,j),v((i+1)/6,j+.5),v(i/6,j+.5))
  }
 }
 const rayLoc=new Set(shoals.rays.map(([x,y])=>x+','+y)),spireLoc=new Set(shoals.ripples.map(([x,y])=>x+','+y));
 for(const [index,[u,v]] of anchors.entries()){
  const [x,z]=point(u,v);
  if(x<18&&abs(z-55)<6||x>179&&z>47&&z<79)continue;
  const m=tile(x,z),id=u+','+v;
  if(rayLoc.has(id)){rays.push([x,z,random()*tau]);continue}
  if(spireLoc.has(id)||index%3===0){
   const g=sheet(),s=1+random()*.463;
   twin(g,0,-.71,0,s);
   landmark(shape([g]),x,z,2.22*s,1.66,2.21*s);
   disk(m,0x61e7ee,x,water+.012,z,1.234*s,.71*s);
   disk(m,0x262457,x,water+.014,z,1.167*s,.643*s);
   for(let j=1;j<6;j++)disk(m,j===2?cyan:0x726ab4,x+.152*sin(j),water+.021,z+.391+.319*j,.863-j*.119,.077,4)
  }else if(index%3===1){
   const g=sheet(),col=choice([0x30b1bc,0xfb6a99,0xf38a69,0x9857bd]);
   boat(g,col,choice(both));
   const obj=landmark(shape([g]),x,z,3.44,1.45,3.201);
   skiffs.push([obj,x,random()*tau]);
   disk(m,0x182454,x,water+.018,z,1.81,.723);
   for(let j=0;j<7;j++)disk(m,j===1?ice:j%2?0x3866a2:col,x+.123*sin(j),water+.025,z+.633+j*.247,1.844/(1+.71*j),.05,4)
  }else{
   let p=[x-.85,water+.022,z-.741];
   for(let j=0;j<5;j++){
    const q=[p[0]+.293+random()*.3,p[1],z+random()*2.51-1.255];
    const offset=p=>[p[0]+.03,p[1],p[2]+.024];
    quad(m,0x829ada,p,offset(p),offset(q),q);
    disk(m,j===4?lemon:ice,p[0],water+.026,p[2],.131,.131,4);
    p=q
   }
  }
 }
 function clear(x,z,r){
  for(let i=round(x)-1;i<=round(x)+1;i++)for(let j=round(z)-1;j<=round(z)+1;j++){
   if(hypot(x-i,z-j)<r&&!world.blocked.has(i+','+j))return false
  }
  return true
 }
 // Pair the cyan and rose mirrors across each cut. Short gilded posts
 // guide the player back from the more intricate island footpaths.
 function lantern(x,z,tall,col){
  if(!clear(x,z,.755)||sample(bank,x,z)>-1)return;
  const m=tile(x,z),h=tall?1.39:.626;
  rod(m,navy,x,-.638,z,.218,h+.558,.171,4);
  rod(m,gold,x,h-.118,z,.238,.111,.246,4);
  if(!tall){rod(m,0xffedb5,x,h,z,.149,.061,.112,4);return}
  rod(m,ink,x,h-.017,z,.249,.078,.311,6);
  rod(m,col,x,h+.06,z,.246,.469,.287,6);
  rod(m,pearl,x,h+.221,z,.262,.088,.287,6);
  rod(m,ink,x,h+.527,z,.395,.099,.331,6);
  mound(m,blue,x,h+.626,z,.341,.228,.341);
  mound(m,gold,x,h+.831,z,.134,.221,.134);
  for(const d of both)for(let j=1;j<6;j++)disk(m,j%2?col:lilac,x+.081*sin(j),water+.026,z+d*(.175+.242*j),.307-.031*j,.074,4)
 }
 for(let j=0;j<8;j++)for(const d of both)for(const k of both){
  const x=16+22*j+d*3.33;
  lantern(x,roadY(round(x))+k*2.88,true,(j%2===0)===(k===1)?pink:cyan)
 }
 const pegs=[];
 for(let z=3;z<H-2;z++)for(let x=2;x<W-2;x++){
  const d=sample(wood,x,z);
  if(d>0||d<-7||sample(bank,x,z)>-4||!clear(x,z,.811))continue;
  const spine=abs(z-roadY(x))<4;
  if(spine||sites.some(([u,v,a,b])=>abs(u-x)<a+1.7&&abs(v-z)<b+1.66))continue;
  if(pegs.some(([u,v])=>hypot(x-u,z-v)<3.94))continue;
  pegs.push([x,z]);lantern(x,z,z%9===1,x%2?pink:cyan)
 }
 // Starfall, seen from Dawn Watch. The observatory lamp ignites when
 // the orrery finds its missing star, before the final letter is sent.
 const isle=sheet(),lens=sheet(),glints=sheet();
 for(let j=0;j<20;j++){
  const x=224+sin(j*2.288)*4,z=j*6.34-12;
  const h=3.62+1.521*sin(j*3.76)+2.16*random(),r=3.23+random()*3.71;
  rod(isle,0x29245b,x,-.86,z,r,h,r*.633,6);
  mound(isle,0x503e86,x,h-.935,z,r*.689,h*.43,r*.738,7,.419);
  if(abs(z-75)<6)continue;
  for(let i=0;i<3;i++){
   const u=x-4.739+random(),v=z+1.38*i,t=2.113+random()*2.316;
   rod(isle,0x564a92,u,-.91,v,1.043,t,.913,6);
   mound(isle,0xcc548b,u,t-.934,v,1.305,1.874,1.305,6);
   rod(glints,lemon,u,t-1.738,v,.937,.293,.936,6)
  }
 }
 for(let j=0;j<7;j++){
  const x=212.71+7.26*cos(j*2.399),z=75+9.13*sin(j*2.399),h=2.598+1.241*sin(j*1.627);
  rod(isle,0x342965,x,-.99,z,4.629,h,3.237,7);rod(isle,0x2c828c,x,h-.991,z,3.335,.332,3.311,7)
 }
 rod(isle,0x242451,214,-1,75,7.119,4.3,5.725,10);
 rod(isle,0x377b8e,214,3.3,75,5.994,.353,5.782,10);
 for(const d of both){
  rod(isle,blue,212,1.211,75+5.29*d,1.263,4.38,1.21,8);
  mound(isle,gold,212,5.59,75+5.29*d,1.632,2.761,1.632,8);
  rod(glints,lemon,212,4.58,75+5.29*d,1.264,.449,1.283,8)
 }
 rod(isle,0xb497b6,214,3.561,75,3.664,2.736,3.664,12);
 rod(isle,navy,214,4.135,75,3.737,1.631,3.737,12);
 rod(lens,ice,214,4.391,75,3.778,.995,3.778,12);
 for(let i=0;i<12;i++)rod(isle,0xffbd64,214+3.736*cos(i*PI/6),4.073,75+3.736*sin(i*PI/6),.235,1.691,.231,5);
 rod(isle,0x7d4367,214,6.212,75,4.266,.422,4.261,12);
 for(let j=0;j<6;j++){
  const r=i=>4.101*cos(i*PI/12),h=i=>6.61+3.652*sin(i*PI/12);
  rod(isle,j===0?lemon:0xdf9346,214,h(j),75,r(j),h(j+1)-h(j),r(j+1),16)
 }
 rod(isle,navy,214,10.19,75,.364,1.548,.141,6);
 mound(lens,lemon,214,11.691,75,.371,.876,.371);
 const islands=shape([isle]),lamp=shape([lens],true),cottages=shape([glints],true);
 dynamic.add(islands,lamp,cottages);
 // Northern lights. The layered curtain bends across the entire sky
 // and casts broken bands of violet and cyan around the lagoons.
 const vault=sheet(),bearing=1.518;
 const rim=(a,k,r=91)=>[r*sin(a),r*k,r*cos(a)];
 const layers=[[-1,0x453968],[-.09,0x72588e],[-.02,0xff90af],[.043,0xd36fb0],[.154,0x7154a4],[.298,0x313576],[.632,0x142155],[1.8,0x120f32]];
 const gradient=(a,b,c,d,u,v)=>{
  const lo=new T.Color(u).toArray(),hi=new T.Color(v).toArray();
  vault.v.push(...a,...b,...c,...a,...c,...d);
  vault.c.push(...lo,...hi,...hi,...lo,...hi,...lo)
 };
 for(let i=0;i<26;i++){
  const a=i*tau/26,b=(i+1)*tau/26;
  for(let j=1;j<layers.length;j++){
   const [l,c]=layers[j-1],[h,d]=layers[j],n=j===1?1:6;
   for(let k=0;k<n;k++){
    const low=l+(h-l)*k/n,high=low+(h-l)/n;
    const shade=u=>new T.Color(c).lerp(new T.Color(d),u).getHex();
    gradient(rim(a,low),rim(a,high),rim(b,high),rim(b,low),shade(k/n),shade((k+1)/n))
   }
  }
 }
 for(let i=0;i<173;i++){
  const a=i*tau/173,b=(i+1)*tau/173,f=u=>.272+.092*sin(5*u)+.039*sin(9*u)+.017*cos(17*u);
  const k=.137+.026*cos(a*8)+.007*random(),col=sin(a*4)>.1?0x4faaa7:0x517ec2;
  const bands=[[-.051,0x585299],[-.022,0x4969ac],[0,col],[.024,0x4296b9],[.049,0x3176a4],[.081,0x3c558a],[k,0x33397a]];
  for(let j=1;j<bands.length;j++){
   const [d,low]=bands[j-1],[e,high]=bands[j];
   gradient(rim(a,f(a)+d,87),rim(a,f(a)+e,87),rim(b,f(b)+e,87),rim(b,f(b)+d,87),low,high)
  }
 }
 for(let i=0;i<577;i++){
  const a=random()*tau,b=.039+random()*.631,k=.00104+random()*.00237;
  quad(vault,i%5?0xfff6b6:0xcffeff,rim(a-k,b,83),rim(a,b+k*1.7,83),rim(a+k,b,83),rim(a,b-k*1.7,83))
 }
 for(const [d,c,r] of [[5.18,0xea829e,82],[4.74,0xffb68d,81],[4.317,0xffdf94,80],[3.876,0xfff8d5,79]]){
  const p=i=>[r*sin(bearing)+d*sin(i*tau/32)*cos(bearing),.163*r+d*cos(i*tau/32),r*cos(bearing)-d*sin(i*tau/32)*sin(bearing)];
  for(let i=1;i<31;i++)tri(vault,c,p(0),p(i),p(i+1))
 }
 for(let j=0;j<2;j++){
  const r=78-j*2,n=99+j*9;
  const k=Array.from({length:n},(_,i)=>{
   const a=i*tau/n;
   return .018-j*.029+.017*sin(7*a+j*2)+.009*cos(19*a+j)+.037*random()
  });
  for(let i=0;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n,c=k[i],d=k[(i+1)%n];
   const ridge=choice([[0x914994,0x9f5695],[0x523b88,0x593e8d]][j]);
   quad(vault,ridge,rim(a,-.54,r),rim(a,c,r),rim(b,d,r),rim(b,-.54,r))
  }
 }
 // A narrow band of bright stars is visible above each station.
 for(let i=0;i<89;i++){
  const a=tau*random(),b=.096+random()*.277,k=.00217+random()*.0019;
  quad(vault,i%2?lemon:ice,rim(a-k,b,76),rim(a,b+k*1.47,76),rim(a+k,b,76),rim(a,b-k*1.47,76))
 }
 const sky=shape([vault],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(sky);
 const canvas=(count,colors)=>{
  const m=sheet();
  for(let i=0;i<count;i++)quad(m,colors[i%colors.length],O,O,O,O);
  const o=shape([m],true);o.frustumCulled=false;dynamic.add(o);
  const pos=o.geometry.attributes.position;
  pos.setUsage(T.DynamicDrawUsage);
  return pos
 };
 const stars=shoals.stars.map(([x,y,t])=>[...point(x,y),t]);
 const wake=Array.from({length:102},()=>[1.217+random()*41,(random()-.5)*1.85,random()*tau,.16+random()*.74]);
 const crests=canvas(wake.length,[0xffd19c,0xf18fc1,0xc69be3,0xffeda4]);
 const gems=canvas(stars.length,[ice,pearl,0x98cfff,lemon]);
 const reflection=canvas(76,[0xffcb82,0xffecb5,0xcb89be,0x60bed6]);
 const leaves=canvas(petals.length*2,petals.flatMap(p=>[p[5],p[5]]));
 const fish=sheet();
 for(const r of rays){
  for(const d of both)for(const c of [ink,jade,ice])tri(fish,c,O,O,O);
  for(let i=0;i<4;i++)tri(fish,ink,O,O,O)
 }
 const school=shape([fish],true),wings=school.geometry.attributes.position;
 school.frustumCulled=false;dynamic.add(school);
 function fleck(field,j,x,y,z,r,d,dy=0){
  const i=j*6;
  field.setXYZ(i,x-d,y,z);field.setXYZ(i+1,x,y+dy,z+r);field.setXYZ(i+2,x+d,y,z);
  field.copyAt(i+3,field,i);field.copyAt(i+4,field,i+2);field.setXYZ(i+5,x,y-dy,z-r)
 }
 function animate(t,cam,p,film){
  const {x:cx,z:cz}=cam.position;
  const edge=max(0,min(1,(cx-134)/18)),haze=edge*edge*(3-2*edge);
  for(const row of [islands,lamp,cottages]){
   row.visible=haze>0&&(row!==lamp||p?.roads?.shoals?.step>=8);
   row.scale.y=haze;row.position.y=water*(1-haze)
  }
  sky.position.copy(cam.position);
  for(let i=0;i<wake.length;i++){
   const [a,b,s,w]=wake[i],x=a+.713*sin(t*.718+s),z=.053*x+b*(.31+x*.163)+.147*cos(s+t*1.08);
   const r=w*(.71+.52*cos(t*1.39+s*2))*(.18+a*.043);
   fleck(crests,i,cx+x,water+.021+i*.00004,cz+z,r,.054+.003*a)
  }
  // The lamp reflects off the water beneath the observatory. Project
  // its virtual position into horizontal ripples, broken by the wind.
  const eye=max(.01,cam.position.y-water);
  for(let j=0;j<76;j++){
   const level=.677+j*.121;
   const u=eye/(eye+level),d=sin(2.451*j+t*.953),col=j%4;
   const X=cx+(214-cx)*u+.264*sin(t*.743+j*3.071);
   const Z=cz+(75-cz)*u+u*d*2.778;
   const active=haze>.83&&X>192&&X<206&&(col!==3||lamp.visible);
   fleck(reflection,j,X,active?water+.031:-1,Z,(1.632+cos(t*1.381+j*1.926))*u,.057+.171*u)
  }
  for(let j=0;j<stars.length;j++){
   const [x,z,s]=stars[j],r=.107+.189*max(0,sin(t*1.57+s));
   fleck(gems,j,x+.156*sin(s+t),water+.031,z,r*.84,r*1.35)
  }
  for(let j=0;j<petals.length;j++){
   const [obj,x,z,h,s]=petals[j];
   for(let i=0;i<2;i++){
    const k=(t*.31+.5*i+s)%1;
    fleck(leaves,2*j+i,x+.474*sin(6*k+s),obj.visible&&!film?.shot?h*.766*(1-k)+.06:-1.22,z+.498*cos(8*k+s),.058,.106,.044*cos(19*k))
   }
  }
  for(let i=0;i<rays.length;i++){
   const [x,z,s]=rays[i],a=s+t*.51,X=x+.85*cos(a),Z=z+1.092*sin(a),c=cos(a),k=sin(a);
   const vertex=(j,u,v,h=0)=>wings.setXYZ(i*30+j,X+c*u-k*v,water+.036+h,Z+k*u+c*v);
   const flap=sin(t*2.94+s);
   for(const d of both){
    const j=d>0?9:0;
    vertex(j,0,-.51);vertex(j+1,d*(1.065+flap*.113),-.093);vertex(j+2,0,.57);
    vertex(j+3,0,-.511,.003);vertex(j+4,d*(1.065+flap*.113),-.092,.003);vertex(j+5,d*.413,-.21,.003);
    vertex(j+6,d*.115,-.4,.004);vertex(j+7,d*.214,-.313,.004);vertex(j+8,d*.091,-.311,.004)
   }
   for(let j=0;j<4;j++){
    const offset=i=>.131*sin(1.131*i+s+t*2.22);
    vertex(18+j*3,offset(j)-.049,.371+j*.232);
    vertex(19+j*3,offset(j)+.049,.371+j*.232);
    vertex(20+j*3,offset(j+1),.621+j*.232)
   }
  }
  for(const attr of [crests,gems,leaves,wings,reflection])attr.needsUpdate=true;
  for(const [obj,x,s] of skiffs){
   if(!obj.visible)continue;
   const roll=.051*sin(t*1.28+s);
   obj.rotation.z=roll;
   obj.position.set(x*(1-cos(roll)),.056*sin(t*1.76+s)-x*sin(roll),.064*cos(t*.9+s))
  }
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
  chunk.name='Shoals';dynamic.add(chunk);sections.push(chunk)
 }
 pieces.clear();cells.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const chunk of sections){
    const s=chunk.geometry.boundingSphere;
    chunk.visible=frustum.intersectsSphere(s)&&cam.position.distanceToSquared(s.center)<(53+s.radius)**2
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film)
 }
};
;

// shoals-props.js
window.makeShoalsProps=function(base,helper){
 'use strict';
 const {batch,dynamic,landmark,world}=helper;
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x151831,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  ice=0x83f4e7;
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
  updates.push((t,p,cam,film,world)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film,world)
  });
  return m
 }
 const rose=0xc73267,blush=0xff9db3,pink=0xff5f97,navy=0x272452,blue=0x414d9d,amethyst=0x815cb1,iris=0x8b96e9,opal=0xdedaff,
  aqua=0x4afffb,grape=0x552e6e,marine=0x147692;
 const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 const result=(f,i)=>f?.page==='entry'&&f.n===i;
 const after=(p,f,i,d=1)=>p.step>i?result(f,i)?ease(f.age/d):1:0;
 function star(g,x,y,z,r,c=gold){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   gem(g,c,x+.4*r*sin(a),y+.4*r*cos(a),z,r*.325,r*.66,r*.33).rotateZ(-a)
  }
  orb(g,sun,x,y,z+.07*r,.359*r)
 }
 function hoop(g,c,x,y,z,r,d=.068,b=1,n=24){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const ring=new T.Mesh(new T.TorusGeometry(r,d,5,n),mats.get(c));
  ring.position.set(x,y,z);ring.scale.y=b;g.add(ring);return ring
 }
 function desk(g,w,d){
  const lip=(y,c,f,h)=>tube(g,c,0,y,0,w*f/2,h,1,14).scale.z=d*f/2;
  lip(.047,navy,.97,.27);lip(.24,honey,1,.144);lip(.321,gold,.984,.058);
  lip(.363,blue,.95,.083);lip(.41,navy,.878,.07);
  for(const k of both)gem(g,aqua,w*.434*k,.491,0,.116,.174,.116)
 }
 function post(g,x,h,z){
  tube(g,opal,x,h*.5,z,.244,h,.83);tube(g,white,x-.056,h*.5,z+.12,.145,h*.98,.82);
  for(const y of [.59,h-.14]){
   tube(g,honey,x,y,z,.329,.248);
   for(const s of both)tube(g,gold,x,y+s*.142,z,.382,.058)
  }
  gem(g,aqua,x,h+.404,z,.29,.491,.293)
 }
 function mail(g,x,y,z,w){
  box(g,ivory,x,y,z,w,.676*w,.131);
  for(const k of both)beam(g,rose,x,y-.042*w,z+.077,x+.495*w*k,y+.29*w,z+.077,.058*w);
  disc(g,gold,x,y-.063*w,z+.112,.089*w)
 }
 function windowAt(g,x,y,z,w,h){
  box(g,grape,x,y,z,w+.16,h+.15,.19);
  box(g,gold,x,y,z+.094,w,h,.078);
  box(g,sun,x,y+.09,z+.142,w-.098,h-.243,.032);
  box(g,rose,x,y,z+.183,.061,h,.051);box(g,rose,x,y+.109,z+.184,w,.062,.05)
 }
 function roof(g,y,w,d,c){
  const tile=(a,k,p,h,r)=>{
   const m=group(g,0,y+a,0);m.scale.set(w*p,.99,d*p);tube(m,k,0,0,0,.707,h,r,4).rotateY(PI/4)
  };
  tile(0,gold,1,.127,1);tile(.225,c,1,.35,.78);tile(.449,navy,.79,.107,1);
  tile(.703,c,.78,.436,.79);tile(.956,honey,.622,.122,1)
 }
 function house(g,w,c){
  box(g,navy,0,.215,0,w+.194,.534,3.551);
  box(g,blush,0,1.702,0,w,2.46,3.398);
  box(g,c,0,.653,0,w+.054,.426,3.458);
  for(const s of both){
   box(g,c,s*(w*.5-.09),1.782,1.683,.236,2.679,.314);
   windowAt(g,s*w*.292,1.785,1.744,.848,1.24);
   const wing=group(g,s*w*.5,1.672,0);wing.rotation.y=s*PI/2;
   windowAt(wing,0,0,0,1.173,1.342)
  }
  box(g,grape,0,1.538,1.699,1.376,2.352,.217);
  box(g,c,0,1.494,1.828,1.089,2.137,.096);
  box(g,gold,0,.344,1.986,1.692,.268,.627);
  box(g,navy,0,.158,2.171,2.077,.197,.568);
  disc(g,gold,.373,1.428,1.931,.081);
  roof(g,2.997,w+.48,4.151,c)
 }
 // The backwards type floats above the basin. Its reflection faces the reader.
 {
  const x=9,z=20,g=group();desk(g,4.77,2.835);
  for(let i=-7;i<=7;i++){
   const a=i*.177,u=2.16*sin(a),y=1.582+2.13*cos(a);
   beam(g,i%2?pink:blush,.15*sin(a),.688,-.828,u,y,-.882,.441,.352);
   beam(g,opal,.15*sin(a),.728,-.617,u,y,-.675,.086,.112);
   orb(g,i%2?pink:blush,u,y,-.892,.251)
  }
  for(const [y,c,r,h,d] of [[.576,iris,1.512,.434,.92],[.791,opal,2.042,.293,1.141],[.983,white,2.196,.174,1.219],[1.097,marine,2.01,.072,1.083]]){
   tube(g,c,0,y,.08,r,h,1,24).scale.z=d
  }
  hoop(g,ice,0,1.132,.119,1.795,.049,.512).rotateX(-PI/2);
  const owner=landmark(g,x,z,4.8,2.86,4.26),pass=group(),reflection=group();
  box(pass,gold,0,0,0,3.146,1.301,.096);box(pass,ivory,0,0,.079,3.039,1.193,.065);
  for(const s of both){
   disc(pass,navy,1.545*s,0,.111,.152);box(pass,honey,.168,.488*s,.113,2.081,.033,.033)
  }
  box(pass,rose,-1.028,0,.122,.51,1.161,.039);star(pass,-1.028,.124,.152,.225);
  // DR. LYRA in 3 x 5 glyphs on the ticket and on the pool.
  const bits=['65556','65655','00002','44447','55222','65655','25575'];
  for(const [i,font] of bits.entries())for(let j=0;j<5;j++)for(let k=0;k<3;k++){
   if(!(font[j]&(4>>k)))continue;
   const u=((i-3)*4+k-1)*.072;
   box(pass,ink,.286-u,.184+(1-j)*.093,.16,.073,.094,.043);
   box(reflection,white,u*1.278,0,(j-2)*.196,.093,.026,.196)
  }
  const pose=(o,t)=>{o.position.y=2.432+.043*sin(t*2);o.rotation.x=-.14+.037*cos(t)};
  animate(pass,x,2.432,z+.118,owner,pose);
  animate(reflection,x,1.177,z+.17,owner,(o,t)=>o.scale.x=.983+.035*sin(t*3));
  for(let i=0;i<3;i++){
   const punch=group();disc(punch,honey,.04+i*.334,-.313,.169,.096);disc(punch,navy,.04+i*.334,-.313,.23,.075);
   animate(punch,x,2.432,z+.118,owner,(o,t,p,f)=>{
    pose(o,t);o.visible=after(p,f,0,1.443)>(.133+i*.334)
   })
  }
 }
 // Each bell swings on its own hinge.
 {
  const x=30,z=85,g=group();desk(g,4.723,4.59);
  for(const s of both){
   post(g,s*2.032,4.623,0);
   beam(g,honey,s*2.045,3.55,0,1.046*s,4.273,0,.142)
  }
  box(g,blue,0,4.224,0,4.427,.374,.749);
  for(const s of both)box(g,gold,0,4.238+s*.168,0,4.76,.091,.853);
  for(let i=0;i<14;i++){
   const a=i*PI/14,b=a+PI/14;
   for(const [col,w,d] of [[blue,.28,0],[ice,.074,.149]])
    beam(g,col,2.026*cos(a),4.286+1.538*sin(a),d,2.026*cos(b),4.286+1.538*sin(b),d,w)
  }
  disc(g,gold,0,5.797,.1,.481);disc(g,grape,0,5.797,.155,.398);star(g,0,5.797,.213,.335,sun);
  const owner=landmark(g,x,z,4.81,4.7,6.32);
  for(let j=-1;j<=1;j++){
   const bell=group(),c=[aqua,gold,pink][j+1],r=abs(j)*.43,metal=j===1?rose:j?marine:honey;
   tube(bell,honey,0,-.349-r*.5,0,.061,.679+r);
   tube(bell,metal,0,-.679-r,0,.455,.342,.471);
   tube(bell,c,0,-1.297-r,0,.512,.91,.891);
   tube(bell,metal,0,-1.852-r,0,.644,.218,.766);
   tube(bell,c,0,-2.012-r,0,.632,.116);
   tube(bell,navy,0,-2.092-r,0,.591,.058);
   orb(bell,gold,0,-2.189-r,0,.181);
   star(bell,0,-1.234-r,.486,.291,white);
   const u=x+j*1.196;
   animate(bell,u,4.1,z,owner,(o,t,p,f)=>{
    const k=result(f,1)?sat(1-abs(f.age-.469*(j+1))*.52):0;
    o.rotation.x=(.032+.418*k)*sin(6*t+j);o.rotation.z=.019*cos(4*t+j)
   });
   const echo=group();hoop(echo,c,0,0,0,.585,.046,.67).rotateX(PI/2);
   animate(echo,u,1,z,owner,(o,t,p,f)=>{
    const k=result(f,1)?sat((f.age-.32*(j+1))*.763):0;
    o.visible=k>0&&k<1;o.position.y=1.569-r-.671*k;o.scale.set(1+k,1-k,1+k)
   })
  }
 }
 // Two identical steamers, but only one leaves a trail of stars.
 function steamer(g,detail=false){
  const hull=(c,y,w,h,d,r=1)=>{const s=tube(g,c,0,y,0,w,h,r,20);s.scale.z=d};
  hull(rose,.126,1.251,.261,.424,1.131);hull(ink,.474,1.416,.471,.49,1.118);
  hull(gold,.739,1.603,.088,.548);
  for(let i=0;i<2;i++){
   const a=.831+i*.466,w=2.178-i*.596;
   box(g,ivory,0,a+.131,0,w,.443,.795-i*.152);
   box(g,navy,0,a+.363,0,w+.198,.085,.904-i*.154);
   box(g,gold,0,a+.432,0,w+.198,.052,.904-i*.154);
   const count=detail?4-i:2-i;
   for(let j=-count;j<=count;j++){
    const u=j*w/(2*count+1),d=.4-i*.076,b=w*.761/(2*count+1);
    box(g,navy,u,a+.177,d,b,.261,.021);
    box(g,j===1&&i===0?rose:sun,u,a+.186,d+.014,b*.734,.196,.012)
   }
  }
  for(const s of both){
   tube(g,rose,.422*s,1.924,0,.126,.415);
   tube(g,navy,.422*s,2.133,0,.15,.116);
   tube(g,blush,.422*s,2.002,0,.131,.038)
  }
  tube(g,ink,0,2.107,0,.019,.749);
  box(g,rose,.168,2.363,0,.341,.213,.06);
  for(let j=-3;j<=3;j++)disc(g,sun,j*.315,.461,.521*Math.sqrt(1-(j*.212)**2),.042,.023)
 }
 {
  const x=52,z=21.5,g=group();desk(g,6.739,3.741);
  tube(g,marine,0,.495,0,3.316,.132,1,24).scale.z=1.873;
  const owner=landmark(g,x,z,6.861,3.826,3.814);
  for(const s of both){
   const ferry=group();steamer(ferry);
   animate(ferry,x+s*1.614,.627,z-.4,owner,(o,t,p,f)=>{
    const k=after(p,f,2,2.34);
    o.position.y=.631+.064*sin(t*2+s);o.rotation.z=.028*sin(1.85*t+s);
    o.position.z=z-.25-(s>0?.484:1.05)*k;
    o.position.x=x+s*(1.618-.139*k);
    o.rotation.y=s*.208*k
   })
  }
  for(let j=-1;j<=1;j++){
   const light=group();star(light,0,0,0,.256,sun);
   animate(light,x+1.535+j*.662,.86,z+.838,owner,(o,t,p,f)=>{
    const big=p.step>2||f?.page==='boats'&&(f.checked||f.wrong);
    o.scale.setScalar((big?1.41:1)+.067*sin(3*t+j));
    o.position.y=.911+(big?.169:0)+.053*cos(3*t+2*j);o.rotation.x=-.331
   })
  }
 }
 // The tide line is a working rotary telephone made from a shell.
 {
  const x=74,z=80.5,g=group();desk(g,4.786,3.827);
  box(g,rose,0,.926,.067,3.451,1.019,1.472);
  box(g,gold,0,1.385,.067,3.672,.207,1.463);
  for(const s of both)tube(g,honey,s*1.379,1.846,0,.135,1.192);
  const horn=group(g,1.23,2.974,0);horn.rotation.y=-.489;horn.rotation.z=-1.432;
  tube(horn,pink,0,-1.231,0,.982,2.544,.184).rotation.z=PI;
  tube(horn,blush,0,.033,0,1.076,.184);tube(horn,rose,0,.113,0,.933,.105);tube(horn,grape,0,.166,0,.783,.059);
  orb(g,blush,-.602,2.889,0,1.438,1.296,1.067);
  disc(g,rose,-.62,2.828,.75,1.069,.441);
  disc(g,pink,-.62,2.828,.951,.976,.156);
  const spiral=i=>[-.62+(.049+i*.017)*cos(.286*i),2.828+(.049+i*.017)*sin(.286*i),1.102];
  for(let j=0;j<51;j++)beam(g,ivory,...spiral(j),...spiral(j+1),.073);
  for(let j=0;j<11;j++)hoop(g,gold,-1.92+.103*cos(.58*j),1.058+.165*j,.125,.157,.039,.56,9).rotateX(.561);
  for(const [i,c] of [navy,honey,gold,grape].entries())disc(g,c,0,1.219,.973+i*.087,.989-.054*i,.114);
  for(let i=0;i<10;i++)disc(g,ivory,.657*sin(i*PI/5),1.219+.657*cos(i*PI/5),1.289,.093);
  const owner=landmark(g,x,z,4.85,3.916,4.332),needle=group();
  box(needle,aqua,0,.383,0,.123,.784,.075);disc(needle,gold,0,0,0,.207,.136);
  animate(needle,x,1.219,z+1.414,owner,(o,t,p,f)=>{
   o.rotation.z=-(p.step>3?1:f?.page==='shell'?f.channel:0)*tau/5
  });
  for(let j=0;j<3;j++){
   const wave=group();
   box(wave,sun,0,0,0,.091,.584,.091);
   animate(wave,x+1.062+j*.235,2.987,z+1.193,owner,(o,t,p,f)=>{
    o.visible=p.step>3||f?.page==='shell'&&f.channel===1;
    o.scale.y=1.033+.674*cos(t*7+j)
   })
  }
 }
 {
  const x=96,z=15,g=group();desk(g,6.636,4.738);
  const dial=group(g,0,2.249,-.287);dial.rotation.x=-.769;
  for(const [i,c] of [ink,honey,gold,navy,opal,marine].entries())
   disc(dial,c,0,0,i*.093,2.672-i*.108,i?.132:.4);
  for(let i=0;i<60;i++){
   const a=i*PI/30;
   box(dial,i%5?ice:sun,1.909*sin(a),1.909*cos(a),.583,i%5?.031:.101,i%5?.174:.337,.054).rotateZ(-a)
  }

  box(g,navy,0,1.101,1.896,2.672,1.087,.192);
  box(g,gold,0,.581,1.899,2.794,.09,.207);
  const owner=landmark(g,x,z,6.837,4.878,4.966);
  for(const [n,code] of ['11:59','12:00'].entries()){
   const text=group(),nums=['75557','26227','71747','','','74717','','','','75717'];
   for(const [j,k] of [...code].entries())for(let i=0;i<5;i++)for(let u=0;u<3;u++){
    if((k===':'?'02020':nums[k])[i]&(4>>u))box(text,n?aqua:sun,(j-2)*.488+.124*(u-1),(2-i)*.153,0,.128,.16,.069)
   }
   animate(text,x,1.1,z+2.028,owner,(o,t,p,f)=>o.visible=(after(p,f,4,1.18)>.72)===!!n)
  }
  const hand=group(),arm=group(hand,0,0,0);
  box(arm,grape,-.123,.851,0,.164,1.689,.127);box(arm,gold,0,.851,.127,.164,1.689,.128);
  star(arm,0,1.654,.209,.307,sun);
  disc(arm,rose,0,0,.229,.232);
  animate(hand,x,2.757,z+.238,owner,(o,t,p,f)=>{
   o.rotation.x=-.769;o.rotation.z=.105*(1-after(p,f,4,1.29))
  })
 }
 // Nell opens the lit window after the one-three signal.
 {
  const x=118,z=83.5,g=group();house(g,5.816,rose);
  tube(g,grape,-2.26,3.663,-.421,.328,2.619);
  tube(g,gold,-2.26,5.082,-.421,.418,.241);
  box(g,amethyst,0,4.829,0,2.741,1.733,2.039);
  roof(g,5.747,3.381,2.74,blue);star(g,0,6.966,.268,.43);
  for(const [c,w,h,d] of [[gold,2.46,1.712,1.02],[ink,2.248,1.54,1.12]])box(g,c,0,4.841,d,w,h,.128);
  const owner=landmark(g,x,z,6.511,5.79,7.44);
  const lit=(p,f)=>p.step>5||f?.page==='lamp'&&f.lit;
  const girl=group(),skin=0xffb47d;
  tube(girl,blue,0,.17,0,.318,.644,.716);
  tube(girl,rose,0,.477,0,.267,.101);
  orb(girl,shade,0,.837,-.036,.481,.481,.364);
  orb(girl,skin,0,.76,.034,.397,.395,.331);
  for(const s of both){
   orb(girl,wood,s*.448,.813,-.053,.168,.223,.177);
   orb(girl,shade,s*.269,.993,.134,.157,.204,.167);
   orb(girl,gold,s*.389,.948,0,.069,.058,.171);
   orb(girl,ink,s*.146,.788,.358,.054,.073,.047);
   orb(girl,white,s*.145-.008,.819,.393,.021)
  }
  for(const s of both)beam(girl,rose,0,.603,.344,.061*s,.632,.343,.031);
  for(let j=-1;j<=1;j++)orb(girl,shade,j*.159,1.082,.222,.144,.121,.121);
  const wave=group();beam(wave,blue,0,0,0,.279,.122,0,.177);beam(wave,skin,.279,.122,0,.288,.409,0,.108);
  orb(wave,skin,.29,.445,0,.125,.161,.112);
  for(const [actor,u,v,w] of [[girl,.159,4.126,1.419],[wave,.367,4.476,1.589]])
   animate(actor,x+u,v,z+w,owner,(o,t,p,f)=>{
    o.visible=lit(p,f);if(actor===wave)o.rotation.z=.153+.409*sin(5.78*t)
   });
  for(const blueLight of [true,false]){
   const glow=group(),signal=group(),c=blueLight?aqua:sun;
   box(glow,c,0,0,0,2.196,1.49,.034);
   tube(glow,gold,-.713,-.496,.639,.269,.164);
   tube(glow,c,-.713,-.225,.639,.192,.406);
   tube(glow,honey,-.713,.034,.639,.267,.152,.4);
   star(signal,0,0,0,.33,white);
   const right=(p,f,w)=>lit(p,f)&&(w.roads.strait?.beam==='blue')===blueLight;
   animate(glow,x,4.84,z+1.252,owner,(o,t,p,f,w)=>o.visible=right(p,f,w));
   animate(signal,x-.713,4.621,z+2.128,owner,(o,t,p,f,w)=>{
    const k=result(f,5)?f.age:f?.notes?.length?f.moveAge??4:5;
    const pulses=result(f,5)?3:1;
    o.visible=right(p,f,w);o.scale.setScalar(k<.459*pulses&&k%.459<.258?2.681:.62+.15*sin(3*t))
   })
  }
 }
 // The whale's vertebrae carry the wave along its back and into the fluke.
 {
  const x=140,z=20.5,g=group();desk(g,8.711,3.925);
  for(const s of both)post(g,s*3.18,1.467,0);
  const owner=landmark(g,x,z,8.91,3.942,5.812);
  const head=group(),fluke=group();
  const shell=(c,x,y,z,w,h,d)=>piece(head,new T.IcosahedronGeometry(1,1),c,x,y,z,w,h,d);
  shell(marine,-2.292,.052,0,1.79,1.179,1.04);
  shell(ice,-2.726,.302,0,1.363,.897,.99);
  shell(opal,-2.767,-.486,0,1.32,.603,.878);
  shell(blue,-2.292,.412,0,1.363,.803,.941);
  for(const s of both){
   const a=group(head,0,0,0);a.scale.z=s;
   disc(a,navy,-2.048,.122,1.048,.331,.126);
   disc(a,aqua,-2.048,.122,1.129,.249);disc(a,ink,-2.048,.122,1.171,.167);
   orb(a,white,-2.12,.17,1.201,.068);
   for(let j=0;j<7;j++){
    const u=-3.821+j*.179,d=Math.sqrt(max(0,1-((u+2.767)/1.32)**2));
    beam(a,marine,u,-.396,.918*d,u+.064,-.801,.781*d,.051)
   }
   beam(a,navy,-3.873,-.268,.49,-3.269,-.339,.966,.091);
   beam(a,navy,-3.269,-.339,.966,-2.437,-.299,1.017,.091);
   gem(a,ice,-1.273,-.879,.616,.335,.991,.119).rotateZ(.454);
   gem(fluke,ice,s*.379,.842,0,.385,1.074,.187).rotateZ(-s*.587);
   gem(fluke,blue,s*.479,1.107,.075,.171,.926,.142).rotateZ(-s*.715)
  }
  const pulse=(f,j)=>result(f,6)?sat(1-abs(f.age-.128*j-.215)*2.39):0;
  const shift=(t,f,j)=>.218*sin(1.96*t-j*.391)+.16*pulse(f,j);
  animate(head,x,3.377,z,owner,(o,t,p,f)=>{
   o.rotation.z=-.036*cos(t*2);o.position.y=3.377+shift(t,f,0)
  });
  for(let i=0;i<11;i++){
   const bone=group(),u=-1.113+i*.396,v=3.826+.46*cos(i*.453);
   const r=1.043-.073*i;
   orb(bone,blue,0,-r*.72,0,.432,r*.894,r*.758);
   box(bone,opal,0,.032,0,.416,.253,.424);
   gem(bone,aqua,0,.201,0,.147,.311,.17);
   for(const s of both)for(let j=0;j<6;j++){
    const point=k=>[.18*sin(PI*k/6),r*(cos(k*.438)-1),s*r*.864*sin(k*.438)];
    beam(bone,j%2?ice:aqua,...point(j),...point(j+1),.132)
   }
   animate(bone,x+u,v,z,owner,(o,t,p,f)=>{
    o.position.y=v+shift(t,f,i);o.rotation.x=.133*sin(t*1.8-i*.548);
    o.scale.z=1+.251*pulse(f,i)
   })
  }
  gem(fluke,marine,-.195,-.016,0,.282,.683,.29).rotateZ(-1.024);
  animate(fluke,x+3.088,3.926,z,owner,(o,t,p,f)=>{
   o.position.y=3.926+shift(t,f,11);o.rotation.z=-.33+.218*sin(t*1.966-3.812)
  });
  for(let i=0;i<3;i++){
   const echo=group();hoop(echo,i===1?ice:sun,0,0,0,.753,.041);
   animate(echo,x-3.154,3.317,z+1.388,owner,(o,t,p,f)=>{
    const a=result(f,6)?sat((f.age-i*.237)*.928):0;
    o.visible=a>0&&a<.9;o.scale.setScalar(.384+1.461*a);
    o.position.z=z+1.38+.6*a;o.position.x=x-3.154-1.441*a
   })
  }
 }
 // Star wheel. The moving star always travels in a quarter circle.
 {
  const x=162,z=81.5,g=group();desk(g,6.676,5.511);
  for(const s of both)beam(g,honey,s*2.3,.406,0,s*.946,3.214,0,.23);
  hoop(g,gold,0,3.674,0,2.694,.134,1,42);
  for(const [i,c] of [aqua,pink,iris].entries()){
   const track=group(g,0,3.674,0);track.rotation.z=[.431,-.694,1.12][i];
   hoop(track,c,0,0,0,2.593,.069,1,34).rotateX(1.191);
   orb(track,c,2.56,0,0,.252)
  }
  orb(g,honey,0,3.674,0,.981);orb(g,gold,0,3.73,.129,.87);
  star(g,0,3.683,1.014,.621,sun);
  for(let i=0;i<4;i++){
   const u=2.373*sin(i*PI/2),v=3.674+2.373*cos(i*PI/2);
   disc(g,honey,u,v,1.532,.462,.162);disc(g,i===2?marine:navy,u,v,1.637,.38)
  }
  const owner=landmark(g,x,z,6.831,5.746,7.21);
  const needle=group();star(needle,0,2.371,0,.628,sun);
  animate(needle,x,3.674,z+1.904,owner,(o,t,p,f)=>{
   const dir=p.step>7?2:f?.page==='orrery'?f.dir:0;
   const delta=f?.last===0?1:f?.last===2?-1:0;
   o.rotation.z=-(dir+delta*(1-ease((f?.moveAge??1)*4)))*PI/2
  });
  const lit=group();hoop(lit,ice,0,0,0,.666,.086);
  animate(lit,x,1.302,z+1.912,owner,(o,t,p,f)=>o.visible=after(p,f,7,.56)>.25)
 }
 // Paper forms. Two wings unfold from a triangular crease.
 function paper(bird){
  const g=group();
  if(bird){
   gem(g,opal,0,0,0,.213,.276,.725);
   beam(g,ivory,-.014,.08,.241,-.293,.429,.396,.133);
   gem(g,gold,-.411,.418,.467,.101,.212,.073).rotateZ(1.07);
   for(const s of both){
    gem(g,s<0?white:blush,s*.437,.288,0,.255,.834,.253).rotateZ(-s*.866);
    gem(g,rose,s*.523,.31,.099,.124,.742,.129).rotateZ(-s*.919)
   }
  }else{
   for(const s of both)gem(g,ivory,s*.38,0,0,.261,.733,.422).rotateZ(-s*1.154);
   gem(g,blush,0,.244,0,.377,.493,.266);box(g,rose,0,-.097,.229,1.24,.077,.05)
  }
  return g
 }
 {
  const x=182,z=18.5,g=group();house(g,5.042,blue);
  box(g,iris,0,4.417,0,3.012,1.17,2.074);
  for(let j=-1;j<=1;j++)windowAt(g,j*.911,4.4,1.07,.541,.733);
  tube(g,gold,0,5.073,0,1.932,.194,1,16);
  piece(g,new T.SphereGeometry(1,16,8,0,tau,0,PI/2),blue,0,5.133,0,1.814,1.709,1.814);
  for(let i=0;i<12;i++){
   const a=i*PI/6,point=j=>[1.825*sin(j*PI/16)*cos(a),5.132+1.713*cos(j*PI/16),1.825*sin(j*PI/16)*sin(a)];
   for(let j=0;j<8;j++)beam(g,i%3?iris:ice,...point(j),...point(j+1),.061)
  }
  star(g,0,7.018,.263,.444);mail(g,0,3.02,2.078,1.566);
  box(g,shade,2.501,.921,1.877,.524,1.418,.564);
  box(g,rose,2.501,1.798,1.877,1.331,1.385,.846);
  box(g,pink,2.501,2.501,1.877,1.442,.211,1.036);
  box(g,navy,2.501,2.147,2.302,.983,.149,.125);
  mail(g,2.501,1.622,2.31,.721);
  const owner=landmark(g,x,z,6.589,5.732,7.618);
  const seal=group();
  disc(seal,rose,0,0,0,.339,.086);disc(seal,grape,0,0,.055,.271);
  star(seal,0,0,.135,.216,sun);
  animate(seal,x,2.901,z+2.314,owner,(o,t,p,f)=>{
   const k=after(p,f,8,2.724);
   o.visible=k>.64;o.scale.setScalar(ease((k-.64)/.26)+.29*sin(PI*sat((k-.86)/.14)));
   o.rotation.z=1.527*(1-k)
  });
  for(const bird of [true,false]){
   animate(paper(bird),x,2,z+2.661,owner,(o,t,p,f)=>{
    const fold=f?.page==='post'?f.fold:p.letter;
    o.visible=!!fold&&bird===(fold==='sky');if(!o.visible)return;
    const k=p.letter?(result(f,8)?ease(f.age/3.512):1):0;
    const folded=f?.page==='post'?ease((f.moveAge??1)*2.631):1;
    o.visible=k<1;
    o.position.x=x-.391+6.172*k;
    o.position.y=1.872+.114*sin(t*2.6)+(bird?3.88*k+1.08*sin(k*PI):-.71*sin(k*PI));
    o.position.z=z+2.678+.679*k;o.rotation.z=.131*sin(t*3.81);
    o.rotation.y=bird?.224+.353*cos(t*2.6)+.969*k:-.225-.42*k;
    o.scale.set(1,.176+.824*folded,1).multiplyScalar(1-.91*ease((k-.63)/.37))
   })
  }
 }
 {
  const x=99,z=85,g=group();house(g,4.165,rose);
  disc(g,navy,0,3.799,1.529,1.217,.356);disc(g,gold,0,3.799,1.743,1.131);disc(g,rose,0,3.799,1.814,1.046);
  hoop(g,ivory,.443,3.807,1.929,.25);
  tube(g,ivory,-.073,3.783,1.93,.354,.596,1.381);
  tube(g,honey,-.073,4.082,1.931,.417,.044);
  box(g,sun,0,3.442,1.956,1.191,.075,.387);
  const owner=landmark(g,x,z,4.762,4.964,5.81);
  for(let j=0;j<3;j++){
   const steam=group();orb(steam,ivory,0,0,0,.097,.229,.102);
   animate(steam,x,4.4,z+2.031,owner,(o,t)=>{
    const k=(t*.617+j/3)%1;o.position.y=4.137+1.511*k;
    o.position.x=x-.099+.189*sin(k*5+j);o.scale.setScalar(sin(k*PI))
   })
  }
 }
 {
  const x=186,z=69,g=group();desk(g,2.837,2.842);
  for(let j=0;j<3;j++){
   const a=tau*j/3;beam(g,honey,1.211*cos(a),.392,1.211*sin(a),0,2.048,0,.163)
  }
  const scope=group(g,0,2.411,0);scope.rotation.order='YXZ';scope.rotation.y=.403;scope.rotation.z=-1.073;
  tube(scope,blue,0,0,0,.211,2.388,1.773);
  for(const y of [-1.181,-.449,.579,1.173])tube(scope,gold,0,y,0,.349+.081*y,.151);
  tube(scope,aqua,0,1.294,0,.374,.118);
  const owner=landmark(g,x,z,2.984,2.98,3.81);
  for(const bird of [true,false]){
   animate(paper(bird),x,2,z,owner,(o,t,p,f)=>{
    o.visible=p.letter===(bird?'sky':'sea');
    o.position.set(x+(bird?1.194*cos(t):5.775),bird?3.724+.196*cos(t*3):-.168+.048*sin(t*2),z+(bird?1.643*sin(t):.308));
    o.rotation.y=bird?t+.438:PI/2;o.rotation.z=.109*cos(4*t);o.scale.setScalar(.655)
   })
  }
 }
 for(const s of both){
  const x=s<0?1:190,z=world.roadY(s<0?4:187),g=group();
  tube(g,navy,0,.922,0,.212,2.948);tube(g,gold,0,2.353,0,.217,.151);
  box(g,blue,0,2.071,0,2.184,1.236,.331);
  for(const j of both){
   box(g,gold,0,2.071+j*.579,0,2.243,.121,.374);
   beam(g,ice,.271*s,2.071+j*.288,0,.739*s,2.071,0,.168,.412)
  }
  box(g,ivory,0,2.071,0,1.278,.171,.391);star(g,0,3.018,0,.355);
  g.rotation.y=-s*.821;landmark(g,x,z,2.07,1.968,3.39)
 }
 // The phantom ferry follows its own tide.
 {
  const x=-9,z=55,g=group();steamer(g,true);
  for(const s of both){
   box(g,honey,s*.916,1.771,0,.081,.369,.093);
   box(g,rose,s*.923,1.922,0,.213,.071,.142);
   hoop(g,rose,s*.83,.844,.469,.114,.031,1,12);
  }
  for(let j=-6;j<=6;j++)tube(g,ivory,j*.187,.888,.492,.011,.245,1,4);
  box(g,honey,0,.991,.491,2.273,.034,.027);
  const ferry=batch(g);dynamic.add(ferry);ferry.rotation.y=PI/2;ferry.scale.set(4.36,2.938,4.36);
  const geo=ferry.geometry.clone(),echo=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  dynamic.add(echo);echo.frustumCulled=false;
  const cols=geo.attributes.color,src=ferry.geometry.attributes.position,out=geo.attributes.position;
  for(let i=0;i<cols.count;i++)cols.setXYZ(i,.045+.247*cols.getX(i),.054+.441*cols.getY(i),.167+.785*cols.getZ(i));
  const A=new T.Vector3();
  updates.push((t,p,cam,f)=>{
   const here=f?.page==='arrival';
   ferry.visible=here||!f?.shot&&cam.position.x<31&&abs(cam.position.z-z)<35;
   echo.visible=here;
   if(!ferry.visible)return;
   ferry.position.set(x,-.492+.085*sin(t*1.638),z+.131*cos(t*1.123));
   ferry.rotation.x=.013*sin(t*1.242);
   if(!here)return;
   ferry.updateMatrixWorld(true);
   // Project the mirrored ship onto the water plane, offset by the tide.
   const eye=cam.position,water=-.413;
   for(let i=0;i<out.count;i++){
    A.fromBufferAttribute(src,i).applyMatrix4(ferry.matrixWorld);
    const u=(eye.y-water)/(eye.y-water+max(.01,A.y-water));
    out.setXYZ(i,eye.x+(A.x-eye.x)*u,water+.032*u,eye.z+(A.z-eye.z)*u+.561*sin(t*1.312)+.119*sin(43*u+t*2.573))
   }
   out.needsUpdate=true;geo.computeBoundingSphere()
  })
 }
 return (t,p,cam,film)=>{
  for(const update of updates)update(t,p.roads.shoals,cam,film,p)
 }
};
;

// shoals-tracks.js
// Moon flowers, star shards, observatory gates and the ride along a star path.
window.makeShoalsTracks=function(base,{batch,dynamic,look,world,landmark}){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x262351,sea=0x8261c6,teal=0x403a90,mint=0x72f7ff,rose=0xfa83c6,lemon=0xffd857,pale=0xfff9bc,brass=0xe09235;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const wild=[],finds=[];
 for(const {x,y:z} of shoalsTracks){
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
 for(const item of mirrorShoals.caches){
  const g=group(),s=group();
  for(let j=0;j<4;j++)box(s,j%2?lemon:pale,0,0,0,.045,j%2?.287:.561,.045).rotation.z=j*.7854;
  mesh(g,gem,0x553589,0,0,0,.4,.55,.34);
  mesh(g,gem,0xb290ff,0,.016,.037,.369,.532,.381);
  mesh(g,gem,0x88f8fd,.01,.04,.068,.318,.491,.399);
  for(let i=0;i<5;i++){
   const a=i*PI*.4,ray=mesh(g,gem,i%2?pale:lemon,.097*sin(a),.097*cos(a),.373,.088,.158,.078);
   ray.rotation.z=-a
  }
  dot(g,pale,0,0,.427,.097,.094,.051);
  finds.push({item,token:asset(g,item.x,1,item.y),spark:asset(s,item.x,.456,item.y)})
 }
 const red=0xee5e91,brick=0x972f66,salt=0xfff8db,navy=0x35346c,blue=0x247baf;
 const signals=[];
 for(let n=0;n<8;n++){
  const x=18+22*n,z=world.roadY(x),g=group(),gate=group(),open=group();
  for(const side of [-1,1]){
   const a=side*2.72;
   disk(g,navy,0,.84,a,.23,2.88);
   for(const y of [.21,.46,1.44,1.76,2.24])disk(g,brass,0,y,a,.287,.092);
   disk(g,ink,0,2.18,a,.385,.123);
   mesh(gate,gem,red,0,2.645,a,.32,.494,.32);
   mesh(open,gem,mint,0,2.645,a,.32,.494,.32);
   for(const o of [open,gate]){
    for(let j=0;j<12;j++){
     const h=j*PI/6;
     dot(o,j%3?lemon:pale,0,2.651+.48*sin(h),a+.48*cos(h),.064)
    }
   }
   for(let j=0;j<7;j++){
    const off=.371*(j+.5)*side;
    box(gate,j%2?brick:red,0,.886,off,.092,.197,.378);
    mesh(gate,gem,pale,0,.886,off,.106,.165,.09)
   }
  }
  disk(gate,navy,0,.896,0,.446,.184).rotation.z=PI/2;
  box(gate,rose,0,.896,0,.209,.137,.536);
  const ref=landmark(g,x,z,.63,.42,3.07);
  const rx=rivalX(10,n),rz=world.roadY(rx),floor=group();
  for(let i=0;i<8;i++){
   const a=i*PI*.25;
   mesh(floor,gem,i%2?lemon:pale,.788*cos(a),.081,.788*sin(a),.118,.061,.118)
  }
  const ring=batch(floor);ring.position.set(rx,0,rz);dynamic.add(ring);
  signals.push({ref,x,z,ring,closed:asset(gate,x,0,z),open:asset(open,x,0,z)})
 }
 const letter=group();
 disk(letter,navy,0,.559,0,.103,1.1);
 disk(letter,brass,0,.07,0,.42,.12);
 box(letter,brick,0,1.146,0,1.33,.96,.18);
 box(letter,salt,0,1.13,0,1.138,.793,.216);
 for(const k of [-1,1]){
  box(letter,brass,0,1.715,0,1.425,.118,.27);
  box(letter,red,k*.232,1.24,0,.639,.056,.247).rotation.z=k*.57;
 }
 dot(letter,brick,0,1.072,0,.135,.135,.168);
 landmark(letter,world.post.x,world.post.y-.81,1.348,.264,1.87);
 // A glass ray unfolds at a collected shard, then banks above the route.
 const ray=group(),body=group(),fins=[],streaks=[],tail=[];
 dot(body,navy,0,-.094,0,.798,.278,1.167);
 dot(body,mint,0,-.045,-.064,.761,.269,1.173);
 dot(body,sea,0,.025,0,.65,.228,1.025);
 for(const k of [-1,1]){
  dot(body,pale,k*.305,.083,-.94,.076,.076,.115);
  dot(body,ink,k*.305,.088,-1,.049,.042,.062);
  const fin=group();
  for(let i=0;i<8;i++){
   const x=.182*i,off=.043*i*i/3;
   dot(fin,i===7?lemon:i%3?blue:teal,k*x,0,off,.262,.092,1.01-.117*i);
   dot(fin,i%2?mint:pale,k*x,.051,off-.48+.056*i,.061,.069,.127);
   dot(fin,rose,k*x,.034,off+.574-.068*i,.099,.084,.094)
  }
  const wing=asset(fin,k*.514,0,0);ray.add(wing);fins.push([k,wing])
 }
 for(let i=0;i<7;i++){
  const m=dot(ray,i===6?pale:mint,0,-.08,1+.197*i,i===6?.153:.102-.006*i,.075,.163);tail.push(m)
 }
 for(let j=0;j<15;j++)streaks.push(dot(ray,j%3?mint:pale,0,0,0,.043));
 ray.add(batch(body));dynamic.add(ray);
 let seeker,skin;
 return (t,p,cam,film)=>{
  const gate=nextGate();
  for(const {ref,x,z,ring,open,closed} of signals){
   const near=ref.visible&&abs(cam.position.x-x)<42&&abs(cam.position.z-z)<42;
   open.visible=near&&x<gate;closed.visible=near&&x>=gate;ring.visible=near&&x===gate&&!film?.shot
  }
  wild.forEach(({icon,bed},i)=>{
   const pos=shoalsTracks[i];
   icon.visible=bed.visible=!film?.shot&&pos.x<gate&&abs(pos.x-cam.position.x)<32&&abs(pos.y-cam.position.z)<32;
   icon.position.y=1.14+.08*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  });
  for(const {item,token,spark} of finds){
   const d=distance(item,player),show=!film?.shot&&item.x<gate&&!p.roads.shoals.found.includes(item.n)&&d>0&&d<28,
    known=d<=4||mirrorShoals.marked(item);
   token.visible=show&&known;spark.visible=show&&!known;
   if(!show)continue;
   const m=known?token:spark;
   m.position.y=(known?.99:.544)+.092*sin(t*3+item.n);m.quaternion.copy(cam.quaternion);
   if(known)m.rotateY(.858*sin(t*1.82));else m.scale.setScalar(.749+.258*sin(t*4.26+item.n))
  }
  const ride=film?.ride;
  ray.visible=!!ride;if(!ride)return;
  if(!seeker||skin!==look()){
   if(seeker)ray.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);ray.add(seeker);seeker.scale.multiplyScalar(.87)
  }
  ray.position.set(ride.x,ride.y+.242,ride.z);ray.rotation.order='YXZ';ray.rotation.y=-ride.yaw;
  ray.rotation.z=.128*sin(ride.k*2*PI);ray.rotation.x=.139*cos(ride.k*PI);
  seeker.position.set(0,.218,.065);seeker.userData.animate(t,0,t*4);
  for(const [side,wing] of fins)wing.rotation.z=side*.383*sin(ride.k*PI*6);
  tail.forEach((m,i)=>{m.position.y=-.067+.213*sin(t*5.6-i*.56);m.position.x=.204*cos(t*3.1+i*.4)});
  streaks.forEach((m,i)=>{
   const h=(ride.k*5.4+i*.377)%1;
   m.position.set((i%2?1:-1)*(1.41+h*.638),-.07+.235*sin(i+t*6),.965+h*4.83);
   m.scale.set(.04,.054,.463*(1-h))
  })
 }
};
;

// shoals-ferry.js
'use strict';
// The second passenger. Looking past the silver waterline reveals a
// second vessel, a little out of step with the one carrying the Seeker.
window.makeShoalsFerry=function({batch,look}){
 const T=window.THREE,{PI,sin,cos,abs,sqrt,min,max}=Math,tau=PI*2,both=[-1,1];
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.065,488);
 const sun=new T.DirectionalLight(0xfff0c9,1.86);
 sun.position.set(4,9,8);scene.add(sun,new T.HemisphereLight(0xffeddc,0x9898fe,1.79));
 scene.background=new T.Color(0x171634);
 scene.fog=new T.FogExp2(0x6457a4,.009);
 const ink=0x161535,night=0x121638,navy=0x21325c,azure=0x31549f,indigo=0x443785,
  plum=0x70346a,rose=0xff6fa5,blush=0xffb7bd,violet=0x8b6cd9,
  teal=0x0083a8,sea=0x2267a6,ice=0x95eeff,foam=0xcafff9,aqua=0x48f9df,
  red=0xce3246,scarlet=0xff5558,wine=0x872340,sunlit=0xffffd0,gold=0xffc54e,brass=0xdb722a,
  cream=0xffefd8,white=0xfffddd,oak=0x73344a,sand=0xffb86b;
 let seed=11411;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const flow=k=>{const u=min(1,max(0,k));return u*u*(3-2*u)};
 const group=(g,x=0,y=0,z=0)=>{const m=new T.Group();m.position.set(x,y,z);if(g)g.add(m);return m};
 const flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 const cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(1,0),gem=new T.OctahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,12),cap=new T.ConeGeometry(1,1,12);
 const mats=new Map();
 function put(g,c,x,y,z,w,h=w,d=w,geo=cube){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const stem=(g,c,x,y,z,r,h)=>put(g,c,x,y,z,r,h,r,tube);
 const disc=(g,c,x,y,z,r,h=.047)=>stem(g,c,x,y,z,r,h).rotateX(PI/2);
 const beam=(g,c,a,b,r)=>{
   const u=new T.Vector3(...a),v=new T.Vector3(...b),p=u.clone().lerp(v,.5);
   const m=put(g,c,p.x,p.y,p.z,r,v.distanceTo(u),r);
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.sub(u).normalize());return m
 };
 const sheet=()=>({a:[],c:[]}),rgb=new Map();
 function tri(q,c,a,b,d){
  if(!rgb.has(c))rgb.set(c,new T.Color(c).toArray());
  const k=rgb.get(c);
  q.a.push(...a,...b,...d);q.c.push(...k,...k,...k)
 }
 function quad(q,c,a,b,d,f){tri(q,c,a,b,d);tri(q,c,d,f,a)}
 function panel(q,c,x,y,z,w,h){
  const a=w*.5,b=h*.5;
  quad(q,c,[x-a,y-b,z],[x+a,y-b,z],[x+a,y+b,z],[x-a,y+b,z])
 }
 function facet(q,c,x,y,z,w,h){
  quad(q,c,[x-w,y,z],[x,y+h,z],[x+w,y,z],[x,y-h,z])
 }
 function mesh(g,q){
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(q.a,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(q.c,3));
  const m=new T.Mesh(geom,flat);g.add(m);return m
 }
 function twin(g,m,s=.4){
  const old=m.geometry,a=old.attributes.color.array,colors=new Float32Array(a.length);
  const depth=new T.Color(0x232979);
  for(let i=0;i<a.length;i+=3){
   colors[i]=s*a[i]+depth.r;colors[i+1]=s*a[i+1]+depth.g;colors[i+2]=min(1,s*a[i+2]+depth.b)
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',old.attributes.position);geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const copy=new T.Mesh(geo,flat);g.add(copy);copy.scale.y=-1;return copy
 }
 // Reflect the sky by sharing its original geometry and fading the colours
 // below the horizon. The moving ribbons of water cross both reflections.
 const sky=sheet(),skybox=group(scene);
 const bands=[0xffc89d,0xffb097,0xef849c,0xc9699d,0x9452a0,0x76489e,0x564093,0x443487,0x382d76,0x29245c,0x211d4f,0x191742,0x121432];
 for(let j=0;j<bands.length;j++)panel(sky,bands[j],0,j*4.68+2.3,-95,1280,4.76);
 panel(sky,night,0,90,-95,1280,60);
 for(let i=0;i<126;i++){
  const x=rnd()*250-125,y=4.1+rnd()*14,w=1+rnd()*15;
  facet(sky,i%2?0xffb299:0xffa9bf,x,y,-90,w,.13+rnd()*.37)
 }
 for(let j=0;j<52;j++){
  const x=j*4.96-121,h=3.71+2.72*sin(x*.16)+rnd()*4.29;
  const z=-82+j*.037;
  tri(sky,indigo,[x-11,-.09,z],[x,h,z],[x+16,-.09,z]);
  tri(sky,0x87539a,[x-10.87,-.09,z+.012],[x,h,z+.012],[x-3.21,h*.22,z+.012])
 }
 for(let i=0;i<523;i++){
  const x=rnd()*205-103,y=12+43*rnd();
  const r=i%5?.116+rnd()*.094:.133+rnd()*.197;
  facet(sky,i%3?white:ice,x,y,-88,r,1.35*r)
 }
 // Match the endpoints of the two circles at the tips of the crescent.
 const tilt=PI*.75,radius=7.62,offset=3.686;
 const arc=Math.acos(offset*sqrt(2)/(2*radius));
 function moon(i,inside=false){
  const p=inside?offset:0;
  const a=tilt-PI+(inside?arc:PI-arc)*(1-2*i/46);
  return [13.5+radius*cos(a)-p,19.2+radius*sin(a)+p,-84]
 }
 for(let j=0;j<46;j++)quad(sky,j<7||j>39?gold:sunlit,moon(j),moon(j+1),moon(j+1,true),moon(j,true));
 facet(sky,white,11.1,21.29,-84,.782,1.162);
 const horizon=mesh(skybox,sky);twin(skybox,horizon,.38);
 const surface=sheet();
 for(let j=0;j<1850;j++){
  const x=rnd()*133-66,z=21-71*rnd(),w=.17+1.385*rnd(),h=.059+rnd()*.24;
  const tone=[0x5a65c2,0x474297,0x7775c9,0x333b88,0x7a61b5,0xf693aa,0x8ba9ef,0x252464][j%8];
  quad(surface,tone,[x-w,0,z],[x,.004,z-h],[x+w,0,z],[x,.004,z+h])
 }
 mesh(scene,surface);
 const sheen=sheet();
 for(let j=0;j<458;j++){
  const x=rnd()*94-47,z=16-35*rnd(),w=.12+.77*rnd();
  facet(sheen,j%5?ice:sunlit,x,.017,z,w,.02+rnd()*.015)
 }
 const ripples=mesh(scene,sheen);
 const meteors=[];
 for(let j=0;j<3;j++){
  const g=group(scene),q=sheet();
  tri(q,ice,[0,.102,0],[0,-.102,0],[-5.48,.026,0]);
  facet(q,white,0,0,.021,.174,.318);
  mesh(g,q);meteors.push(g)
 }

 // The clocktower harbour and the curved coral stacks at the opposite berth.
 const shores=group(),port=sheet();
 for(const side of both){
  for(let j=0;j<18;j++){
   const x=side*(18+j*1.959),z=-14-rnd()*8,h=.4+rnd()*1.74;
   put(shores,navy,x,.26,z,3.467,h,3.262,orb);
   if(side<0&&j!==2){
    put(shores,j%2?indigo:plum,x,h+.615,z,2.85,h*1.72,2.18);
    put(shores,red,x,h*1.8+.84,z,2.64,1.598,1.83,cap);
    for(let k=-1;k<=1;k++)panel(port,k?gold:sunlit,x+.72*k,h+.27,z+1.186,.387,.713)
   }else if(side>0){
    for(let i=-1;i<=1;i++){
     const a=rnd()*2.7;
     put(shores,i?teal:violet,x+.58*i,h+.52,z,1.03,a+.88,1.14,gem).rotation.z=-i*.348;
     put(shores,i?ice:rose,x+.58*i,h+.68+a*.59,z+.576,.214,.882,.195,gem).rotation.z=-i*.348
    }
   }
  }
 }
 const bx=-24,bz=-13;
 put(shores,navy,bx,.18,bz,4.72,1.22,2.55,orb);
 for(let i=0;i<6;i++)stem(shores,i%2?red:cream,bx,1.53+i*1.21,bz,2.07-i*.146,1.23);
 stem(shores,ink,bx,8.41,bz,1.97,.427);stem(shores,gold,bx,8.687,bz,2.011,.116);
 stem(shores,sunlit,bx,9.717,bz,1.136,1.926);
 for(const a of both)put(shores,ink,bx+a*1.12,9.714,bz+.311,.133,2.119,.133);
 put(shores,red,bx,11.61,bz,1.96,2.157,1.964,cap);
 put(shores,sunlit,bx,12.96,bz,.18,.53,.18,gem);
 for(let i=0;i<7;i++){
  const x=23.8+i*1.26,y=5+3.14*sin(PI*i/6),z=-13;
  put(shores,i%2?violet:indigo,x,y,z,1.081,1.114,1.97,gem);
  put(shores,i%3?ice:gold,x,y+.091,z+.997,.213,.444,.177,gem);
  if(!i||i===6){stem(shores,azure,x,2.269,z,.682,4.47);stem(shores,gold,x,4.33,z,.79,.21)}
 }
 const quay=batch(shores);scene.add(quay);twin(scene,quay,.284);twin(scene,mesh(scene,port),.463);
 const flash=group(scene,bx,9.735,bz+1.384);
 put(flash,white,0,0,0,4.067,.185,.084,gem);put(flash,white,0,0,0,.137,1.328,.086,gem);
 // Three painted decks, twin funnels and pennant from the Duskport berth.
 const vessel=group(scene),mirror=group(scene),hull=group(),q=sheet();
 const point=(i,r,y)=>[r*7.39*cos(i*PI/16),y,r*2.02*sin(i*PI/16)];
 for(let j=0;j<32;j++){
  for(const [color,r,y,s,h] of [[red,.882,0,.91,.215],[j%3===0?0x262046:ink,.91,.215,1,1.535],[gold,1,1.535,1.01,1.65],[wine,1.01,1.65,1,1.857]])
   quad(q,color,point(j,r,y),point(j+1,r,y),point(j+1,s,h),point(j,s,h));
  tri(q,sand,point(j,1,1.857),point(j+1,1,1.857),[0,1.857,0])
 }
 for(let j=-5;j<6;j++){
  const a=1.996*sqrt(1-(j/7.08)**2);
  disc(hull,gold,j,.881,a,.194);disc(hull,sunlit,j,.881,a+.03,.136)
 }
 for(let j=0;j<2;j++){
  const x=-.69,y=1.86+j*1.392,w=9.112-j*2.581,d=2.681-j*.613;
  put(hull,cream,x,y+.593,0,w,1.181,d);
  const m=j?3:4;
  for(let i=-m;i<=m;i++){
   const u=x+i*.923;
   for(const s of both){
    panel(q,ink,u,y+.62,s*(d*.5+.014),.718,.817);
    panel(q,i%2?gold:sunlit,u,y+.626,s*(d*.5+.03),.574,.645)
   }
  }
  for(const s of both)for(let i=-1;i<2;i++)
   put(hull,ink,x+s*(w*.5+.008),y+.59,i*.746,.041,.836,.554);
  put(hull,navy,x,y+1.235,0,w+.658,.239,d+.564);
  put(hull,gold,x,y+1.371,0,w+.675,.097,d+.58)
 }
 for(const d of both){
  const x=d*1.583-.571;
  stem(hull,wine,x,5.414,0,.538,1.67);stem(hull,gold,x,5.34,0,.563,.286);stem(hull,ink,x,6.192,0,.579,.34);
  const a=d*2.719-.33;
  disc(hull,navy,a,2.361,1.997,.463);
  disc(hull,red,a,2.361,2.065,.424);
  for(const s of both)put(hull,cream,a,2.361,2.114,.149,.823,.041).rotation.z=s*PI*.25;
  disc(hull,ink,a,2.361,2.158,.247);
  for(let j=-7;j<8;j++){
   const r=i=>[i*.856,2.371,d*2*sqrt(1-(i*.856/7.286)**2)];
   const p=r(j),b=r(j+1);beam(hull,cream,p,b,.053);beam(hull,brass,[p[0],1.865,p[2]],p,.041)
  }
 }
 stem(hull,oak,-5.841,3.451,0,.048,3.205);
 stem(hull,oak,0,5.992,0,.062,2.399);put(hull,sunlit,0,7.217,0,.206,.39,.206,gem);
 stem(hull,ink,6.328,2.491,0,.093,1.269);stem(hull,gold,6.328,3.229,0,.211,.452);
 put(hull,red,6.328,3.577,0,.332,.372,.332,cap);
 const body=batch(hull);vessel.add(body);
 twin(mirror,body,.46);twin(mirror,mesh(vessel,q),.429);
 const exhaust=[],bow=[],flag=[];
 for(let j=0;j<18;j++)exhaust.push(put(vessel,j%3?0xbd9ec3:0xe9c1ce,0,0,0,1,1,1,orb));
 for(let i=0;i<36;i++)bow.push(put(vessel,i%4?foam:aqua,0,0,0,1,1,1,orb));
 for(let j=0;j<12;j++)flag.push(put(vessel,j%4?red:scarlet,0,0,0,.142,.793-.053*j,.046));
 let hero,skin;
 const iona=window.GenPeople.makeNPC('iron_iona');vessel.add(iona);
 // Lyra appears to be travelling in the reflection alone.
 const lyra=window.GenPeople.makeNPC('lyra');mirror.add(lyra);
 lyra.position.set(4.64,-1.86,.745);lyra.scale.multiplyScalar(.974);lyra.scale.y*=-1;lyra.rotation.y=PI-.213;
 const letter=put(mirror,cream,4.16,-2.947,1.141,.674,.391,.043);
 letter.rotation.z=.229;
 put(mirror,red,4.07,-2.913,1.183,.193,.165,.032);
 // The glass whale is a school of articulated crystal vertebrae. The leading
 // joint breaks the surface first, then the ribs, and finally the forked fluke.
 const spines=[],spray=[],whale=group(scene),echo=group(scene);
 for(let i=0;i<15;i++){
  const part=group();
  if(i===0){
   put(part,teal,-.64,0,0,2.52,1.782,1.27,orb);
   put(part,aqua,-1.495,.14,.27,1.679,1.413,1.05,orb);
   put(part,ice,-1.424,-.626,.821,1.553,.457,.336,orb);
   disc(part,navy,-.772,.123,1.267,.355);
   disc(part,foam,-.803,.194,1.314,.158)
  }else if(i===14){
   for(const side of both){
    put(part,aqua,.851,side*.874,0,1.916,.54,.527,gem).rotation.z=side*.64;
    put(part,foam,.717,side*.881,.316,1.73,.13,.176,gem).rotation.z=side*.64
   }
  }else{
   const r=1-i/17;
   put(part,i%2?aqua:ice,0,.09,0,.549,1.651*r,.948*r,gem);
   put(part,teal,0,0,0,.363,.358,.456,orb);
   if(i===2)put(part,azure,0,-.883,.91,.619,2.172,.379,gem).rotation.z=.636
  }
  const m=batch(part);m.material=flat;whale.add(m);const copy=twin(echo,m,.42);
  spines.push([m,copy])
 }
 for(let j=0;j<24;j++)spray.push(put(whale,j%3?ice:white,0,0,0,.106,.175,.109,gem));
 return (renderer,W,H,k,east)=>{
  const next=look();
  if(!hero||skin!==next){
   if(hero)vessel.remove(hero);
   skin=next;hero=window.GenPeople.makeHero(skin);vessel.add(hero)
  }
  const d=east?1:-1,t=k*6.4,u=.573*k+.427*flow(k),x=d*(u-.5)*49,z=.44*sin(x*.213);
  vessel.position.set(x,.056+.05*sin(t*3.62),z);vessel.scale.x=d;
  vessel.rotation.set(.022*cos(t*3.139),.068*cos(x*.213),d*.018*sin(t*3.741),'YXZ');
  const shift=flow((k-.49)/.35);
  mirror.position.set(x-1.648*d*shift,-.075-.091*sin(t*3.11),z);mirror.scale.x=d;
  mirror.rotation.set(-vessel.rotation.x,vessel.rotation.y,-vessel.rotation.z,'YXZ');
  for(const [actor,s] of [[hero,1],[iona,-1]]){
   actor.position.set(4.924+.652*s,1.86,.607-.086*s);
   actor.rotation.y=PI+.446+.422*sin(t*1.213+s*.867)+.657*flow((k-.51)/.128);actor.userData.animate(t,0,t*4)
  }
  lyra.userData.animate(t,0,0);
  ripples.position.x=.572*sin(t*1.745);
  for(let j=0;j<3;j++){
   const a=(k-.212*j-.024)/.341;
   const m=meteors[j];
   m.visible=a>0&&a<1;
   if(!m.visible)continue;
   m.position.set(x+d*(48*a-23),22-14*a+3*j,-39);
   m.scale.set(d*sin(PI*a),sin(PI*a),1);m.rotation.z=-d*.286
  }
  for(let j=0;j<exhaust.length;j++){
   const p=(t*.676+j*.17417)%1,r=(.143+p*.472)*min(1,(1-p)*4);
   exhaust[j].position.set((j%2?1:-1)*1.583-.571-5.66*p*p,6.431+p*2.653+.13*sin(j*4.61),.163*cos(p*8));
   exhaust[j].scale.set(r*1.542,r,r);exhaust[j].rotation.y=p*4
  }
  for(let i=0;i<flag.length;i++){
   flag[i].position.set(-.139*i,6.68+.068*sin(t*8.218-i*.75),.114*sin(t*8.65-i*.667));flag[i].rotation.z=.289*cos(t*8.218-i*.75)
  }
  for(let i=0;i<bow.length;i++){
   const s=i%2?1:-1,n=(i*.3137+t*(i<16?1.34:.722))%1,h=sin(n*PI);
   const a=i<16?6.893-1.911*n:6.891-17.35*n,b=sqrt(max(.018,1-(a/7.41)**2));
   bow[i].position.set(a,.059+h*(i<16?.45:.069),s*(i<16?b*1.89+.413*n:2.24*b+2.229*n));
   bow[i].scale.set((i<16?.184:.879)*h,(i<16?.129:.06)*h,.136*h)
  }
  const lightLevel=.15+max(0,cos(t*3.74))**6;
  flash.scale.setScalar(lightLevel);
  // A tailbeat chases the bow across the water. Disappear below the seam
  // instead of letting each submerged joint intrude into the inverted sky.
  whale.scale.x=echo.scale.x=d;
  whale.position.set(x+d*(17.1-(k-.56)*43),0,-7.42);echo.position.copy(whale.position);
  for(const [j,[m,copy]] of spines.entries()){
   const f=(k-.525)/.403-.0119*j;
   const a=f*PI,b=9.774*sin(a)-1.312;
   m.visible=copy.visible=f>0&&f<1;
   if(!m.visible)continue;
   m.scale.y=min(1,max(.026,b*.641));
   m.position.set(j*.616-3.28,max(.046,b),0);m.rotation.z=-.926*cos(a);
   copy.position.set(m.position.x,-m.position.y,0);copy.scale.y=-m.scale.y;copy.rotation.z=-m.rotation.z
  }
  for(let j=0;j<spray.length;j++){
   const o=spray[j],p=(k-(j%2?.551:.864)-.01265*(j%6))/.166;
   o.visible=p>0&&p<1;
   if(o.visible){o.position.set(j%2?-3.2+5.6*p:2-8*p,4*p*(1-p)*(1.55+j%5),.2+j%6*.67);o.scale.y=.267-.132*p}
  }
  const aspect=W/H,short=H<430,mid=flow((k-.134)/.246)*(1-flow((k-.493)/.233));
  const yaw=(.288-.556*flow(k)+mid*.245)*d*min(1,1.714/aspect),range=(22.71-17.07*mid+3.425*shift)*max(1,(.86-.224*mid)/aspect)*(short?1.245:1);
  const targetX=x+d*(.282+mid*4.625+shift*1.303),targetY=2.042+mid*.946-2.042*shift,targetZ=z+mid*.741;
  cam.aspect=aspect;cam.updateProjectionMatrix();
  cam.position.set(targetX+range*sin(yaw),targetY+range*(.142-.122*shift-.016*mid),targetZ+range*cos(yaw));
  cam.lookAt(targetX,targetY,targetZ);renderer.render(scene,cam)
 }
};
;

// star-land3.js
// Starfall, The Sky Below. Keep the glass bridges on their original
// route and fit all fourteen shores to the walkable map.
window.makeStarLand=function(base,helper){
 'use strict';
 const {world,dynamic,landmark}=helper,T=window.THREE,{W,H,blocked}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.011;
 let seed=110615;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const choice=a=>a[floor(random()*a.length)],both=[-1,1];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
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
 const ink=0x171542,navy=0x252657,plum=0x642b69,blue=0x4154ab,lilac=0x9190ee,pearl=0xfaf5ff;
 const rose=0xd1427b,pink=0xff76ae,gold=0xe99536,lemon=0xffee99,honey=0x935242,ice=0xbcfffc;
 const jade=0x189fa8,cyan=0x48e7f3,water=-1.26,deck=.035;
 const point=(x,y)=>[(x-8)/16,(y-12)/16];
 const open=(x,z)=>!blocked.has(round(x)+','+round(z));
 const walks=new Set(),spans=new Set(),spray=[],petals=[],boats=[],glints=[],O=[0,0,0];
 function flag(group,x,z,b,d){
  for(let i=x;i<=b;i++)for(let j=z;j<=d;j++)group.add(i+j*W)
 }
 const paths=[
  [9,27,29,29],[19,24,21,34],[11,22,13,32],[23,20,25,28],[12,20,24,21],
  [18,43,33,45],[19,39,21,50],[28,40,30,49],
  [8,67,24,69],[10,60,12,68],[18,57,20,71],[11,59,20,61],
  [27,68,52,70],[35,65,37,75],[45,61,47,73],[31,74,42,75],[36,61,47,62],
  [57,68,84,70],[66,64,68,74],[61,59,63,69],[76,62,78,76],[62,61,78,62],
  [96,68,112,70],[102,70,104,72],[108,61,110,77],[98,62,108,64],[98,63,100,68],
  [117,68,129,70],[118,56,120,68],[126,60,128,68],[119,60,127,62],
  [103,46,121,48],[110,39,112,54],[117,42,119,55],[111,53,118,54],
  [105,27,126,29],[113,24,115,29],[110,29,112,34],[120,20,122,32],[108,20,122,21],
  [66,17,68,20],[44,24,46,28],[88,24,90,28],[40,27,54,29],[80,27,94,29],
  [63,27,71,29],[63,28,64,34],[70,28,71,34],[63,33,71,34],[66,33,68,36],
  [66,41,68,48],[56,45,74,47],[59,43,75,44]
 ];
 for(const p of paths)flag(walks,...p);
 // Wooden suspension bridges at the quay, turquoise light bridges to
 // the outer islands. Leave an opening in each rail at every junction.
 function bridge(x,z,n,vert=false,light=false,pier=false){
  flag(spans,x,z,x+(vert?2:n-1),z+(vert?n-1:2));
  const p=(u,v,y)=>[x+(vert?v:u),y,z+(vert?u:v)];
  const paint=(u,v,b,d,y,c)=>quad(tile(x+(!vert?u:0),z+(vert?u:0)),c,p(u,v,y),p(u,d,y),p(b,d,y),p(b,v,y));
  const Y=pier?deck+.004:light?deck+.002:deck;
  const cols=light?[0x259aac,0x15adad,0x2fb9b1]:[0xb96546,0xcf7b4e,0xd98854];
  for(let j=0;j<n;j++){
   const m=tile(x+(vert?1:j),z+(vert?j:1));
   paint(j-.504,-.532,j+.504,2.532,Y-.013,light?navy:plum);
   for(const a of [j-.5,j]){
    paint(a+.018,-.451,a+.485,2.451,Y,choice(cols));
    paint(a+.024,-.335,a+.083,1.354+random(),Y+.001,light?ice:0xf4b767);
    paint(a+.235,.012,a+.28,1.096,Y+.001,light?cyan:0xb45744)
   }
   if(light&&j%3===1){
    disk(m,0x165783,...p(j,1,Y+.002),.41,.41,6);
    for(let i=0;i<4;i++){
     const q=t=>p(j+.338*cos(t),1+.338*sin(t),Y+.004),k=i*PI/2;
     quad(m,lemon,p(j,1,Y+.004),q(k),p(j+.147*cos(k+PI/4),1+.147*sin(k+PI/4),Y+.004),q(k+PI/2))
    }
   }
   for(const v of [-.5,2.5]){
    quad(m,honey,p(j-.5,v,Y),p(j+.5,v,Y),p(j+.5,v,-.223),p(j-.5,v,-.223));
    paint(j-.5,v-.076,j+.5,v+.076,Y+.006,light?gold:0x894144)
   }
  }
  for(const v of [-.5,2.5]){
   // Place posts between walkable squares. The rail may only run along
   // the edge when the player cannot step off the side of the bridge.
   const edge=k=>{const [u,,a]=p(k,v<0?-1:3,0);return !open(u,a)};
   for(let j=0;j<n;){
    if(!edge(j)){j++;continue}
    const [u,,a]=p(j,v,0),m=tile(u,a);
    rod(m,honey,u,-1.4,a,.116,2.382,.109,5);
    rod(m,gold,u,.851,a,.137,.191,.119,5);
    if(j===0||j===n-1){
     rod(m,lemon,u,1.04,a,.117,.31,.118);
     mound(m,rose,u,1.35,a,.17,.21,.17);
    }
    let k=j;while(k<n-1&&k-j<3&&edge(k+1))k++;
    if(j===k){j++;continue}
    const cord=(t,h)=>p(j+t*(k-j),v,.848+h-.294*sin(PI*t));
    for(let l=0;l<3;l++)quad(m,0xffbb73,cord(l/3,0),cord((l+1)/3,0),cord((l+1)/3,.072),cord(l/3,.072));
    j=k
   }
  }
 }
 for(const a of [[66,20,7,1],[54,27,9],[72,27,9],[66,36,6,1],[51,30,14,1],[51,43,6],[91,30,17,1],[73,46,21,0,0,1]])bridge(...a);
 for(const [x,z,n,v] of [[28,27,12],[96,27,11],[19,33,9,1],[110,33,10,1],[31,43,21],[93,46,13],[18,49,10,1],[118,53,9,1],[62,48,14,1],[23,68,7],[51,68,9],[83,68,15],[111,68,8]])bridge(x,z,n,v,true);
 const bank=new Float32Array(W*H).fill(-3);
 // The upper shelves have a squarer profile than the outer islands.
 function shelf(x,z,a,b,core=false){
  for(let i=Math.ceil(x-a);i<=x+a;i++){
   const j=(i-x)*16,f=Math.sqrt(max(0,1-(abs(i-x)/a)**(core?3:2.1+x%6*.22)));
   const top=z-f*b+f*(core?4*sin(j*.087)+2*sin(j*.19)+2*cos(j*.04):4*sin(j*.06)+cos(j*.17)*3+10*sin(j*.025+x))/16;
   const end=z+f*b+f*(core?4*sin(j*.15)+5*cos(j*.06):5*cos(j*.065)+2*sin(j*.19)+8*sin(j*.042+z))/16;
   for(let k=floor(top-2);k<=end+2;k++){
    const p=i+W*k;bank[p]=max(bank[p],min(k-top+.17,end-k+.14,a-abs(i-x)+.1))
   }
  }
 }
 for(const [u,v,a,b] of [[536,259,209,77],[200,408,162,103],[872,408,162,103],[536,503,128,91],[504,715,183,86]])shelf(34+(u-8)/16,(v-12)/16,a/16,b/16,true);
 for(const a of [[18,26,14,10],[117,26,14,11],[25,45,11,9],[113,48,12,9],[15,65,11,11],[40,68,13,12],[71,68,15,13],[104,69,10,12],[123,65,8,10]])shelf(...a);
 const sample=(x,z)=>{
  const j=x+W*z;
  if(open(x,z)&&!spans.has(j))bank[j]=max(.58,bank[j]);
  return [x,z,bank[j],walks.has(j)?1:-1]
 };
 const grid=Array.from({length:H},(_,z)=>Array.from({length:W},(_,x)=>sample(x,z)));
 function ledge(m,a,b){
  const dx=b[0]-a[0],dz=b[1]-a[1],k=1/max(.001,hypot(dx,dz));
  const edge=(v,y,r)=>[v[0]-dz*k*r,y,v[1]+dx*k*r];
  const band=(y,r,u,v,col)=>quad(m,col,edge(a,y,r),edge(b,y,r),edge(b,u,v),edge(a,u,v));
  band(.013,-.142,.013,0,0xb6de70);
  band(.012,0,-.198,.026,0x1e8f77);
  band(-.198,.026,-.384,0,0xf2a078);
  band(-.384,0,water-.09,.105,choice([0x82467d,0x754474,0x904c7c]));
  band(water+.017,0,water+.017,.719,0x4ccece);
  const d=.644+.187*sin(a[0]+a[1]);
  if(random()<.75)band(water+.021,d,water+.021,d+.112,ice)
 }
 const lawn=[0x40ad79,0x4ebf7a,0x66c678,0x86d77c],sand=[0xffd78f,0xffcd91,0xffe09b,0xf7c38a];
 for(let x=1;x<W;x++)for(let z=1;z<H;z++){
  const v=[grid[z-1][x-1],grid[z][x-1],grid[z][x],grid[z-1][x]];
  if(v.every(p=>p[2]<0))continue;
  const m=tile(x,z),s=clip(v,2,true),p=clip(s,3,true);
  const sh=sin(x*.76+z*.82)+cos(x*.517-z*.81)+random()*.76;
  surface(m,lawn[sh<-.79?0:sh<.28?1:sh<1.58?2:3],s);
  surface(m,choice(sand),p,.019);
  for(let i=0;i<s.length;i++){
   const a=s[i],b=s[(i+1)%s.length];if(a[2]===0&&b[2]===0)ledge(m,a,b)
  }
  const a=grid[z][x],u=x-.388+random()*.776,w=z-.366+random()*.732;
  if(spans.has(x+W*z)||a[2]<.338||!open(x,z))continue;
  if(a[3]>0){
   if(random()<.57)tri(m,0xe69a6d,[u-.23,.021,w-.016],[u,.021,w+.043],[u+.19,.021,w]);
   else disk(m,0xffecb8,u,.021,w,.096,.049,4)
  }else if(random()<.56){
   for(let i=-1;i<=1;i++)tri(m,i?0x29986e:0x9ce484,[u-.118,.014,w-.041],[u+.096,.014,w+.036],[u+.196*i,.23-.059*i*i,w+.137*i]);
   if(random()<.64){
    const k=choice([0xff6487,0xffd364,0xc271ea,0xfffcec]);
    for(let i=-1;i<=1;i++)mound(m,i? k:pearl,u+.113*i,.132,w+.076*i,.091,.111-.027*i*i,.098,4)
   }
  }
 }

 function crystal(m,x,y,z,r,h,k,pale,tilt){
  const vertex=(i,a,f)=>[x+tilt*a+r*f*sin(i*tau/5),y+a*h,z+r*f*cos(i*tau/5)];
  for(let i=0;i<5;i++){
   const a=vertex(i,.682,1),b=vertex(i+1,.682,1);
   quad(m,i===4?lilac:i%2?k:blue,vertex(i,0,.57),vertex(i+1,0,.57),b,a);
   tri(m,i===0?pearl:i===1?k:pale,a,b,vertex(0,1,0))
  }
 }
 function twin(m,x,y,z,s){
  crystal(m,x-s*.36,y,z,s*.33,s*1.27,rose,pink,s*-.41);
  crystal(m,x+s*.291,y,z+.134,s*.32,s*1.57,blue,lilac,.389*s);
  crystal(m,x,y,z-.242,s*.381,s*2.11,jade,ice,.004)
 }
 function blossom(m,x,y,z,w,h,d,palette){
  const point=(i,k,r)=>[x+sin(i*PI/3)*w*r,y+h*k,z+cos(i*PI/3)*d*r];
  for(let i=0;i<6;i++){
   const a=point(i,0,1),b=point(i+1,0,1),c=point(i+1,.653,.731),d=point(i,.653,.731);
   tri(m,palette[0],a,b,point(i,-.71,0));
   quad(m,palette[i>2?2:1],a,b,c,d);
   tri(m,palette[i>2?4:3],d,c,point(0,1,0))
  }
 }
 // Tiers of wisteria and hanging blossoms shade the shop fronts. The
 // kiosk trees are set back to keep both healers unobstructed.
 const garden=[
  [0x403179,0x8253be,0xba68e0,0xe79afb,0xffd0ff],
  [0x154e66,0x188677,0x1da491,0x60d9b7,0xc1f484],
  [0x873267,0xdd4f72,0xfa808d,0xffada8,0xffdfa1]
 ];
 function wisteria(x,z,k,h){
  const m=sheet(),col=garden[k];
  disk(tile(x,z),0x308b74,x,.024,z,1.371,1.085);
  rod(m,0x693a4d,0,0,0,.245,h*.76,.122,6);
  for(let j=0;j<4;j++){
   const a=1.571*j+.34,w=cos(a),d=sin(a),v=h+.336*cos(j*2.01);
   const u=.851*w,b=.741*d;
   girder(m,[0,1.243,0],[u,v-.24,b],.082,plum,honey);
   blossom(m,u,v,b,1.223,.933,1.129,col);
   for(let i=-1;i<=1;i++){
    const px=u*1.9-d*.503*i,pz=b*1.9+w*.503*i;
    mound(m,col[1+((j+i+3)%3)],px,v+.15,pz,.214,-.723-random()*.752,.227,5,.067)
   }
  }
  blossom(m,0,h+.815,0,1.296,1.093,1.256,col);
  const obj=landmark(shape([m]),x,z,4.21,3.88,h+1.907);
  petals.push([obj,x,z,h,random()*tau,col[4]])
 }
 world.petals.forEach(([u,v,c])=>wisteria((u-8)/16,(v-12)/16-.5,c==='#c3f27d'?1:c==='#ffd7e7'?2:0,4+random()*.97));
 world.core.petals.forEach(([u,v,k],i)=>{
  const x=floor(u/16)+34,z=floor(v/16)-1;
  wisteria(x+(u===90?1:0),z-((i===1||i===2)?.871:0),k?1:i%3===0?2:0,3.963+random()*.91)
 });
 for(const [x,z] of [[8,29],[24,50],[15,64],[41,72],[74,74],[98,66],[125,66],[113,42],[125,28]]){
  const m=tile(x,z),v=z-.5;
  disk(m,0x298f77,x,.024,v,1.471,1.153);
  rod(m,honey,x,0,v,.885,.29,1.013,9);
  rod(m,gold,x,.282,v,1.024,.13,1.027,9);
  disk(m,cyan,x,.422,v,.925,.926,9);
  twin(m,x,.425,v,.596)
 }
 const drains=[...world.falls.map(([u,v])=>[(u-8)/16,(v-6)/16]),...world.core.falls.map(([u,v])=>[34+(u-8)/16,(v-8)/16])];
 for(const [x,z] of drains){
  const m=tile(x,z);
  disk(m,0x107998,x,.026,z-.257,.952,.627);disk(m,cyan,x,.032,z-.209,.751,.646);
  for(let i=-4;i<=4;i++){
   const p=(d,v,h)=>[x+(i+d)*.145,h,z+v];
   const c=choice([0x249cc4,0x1384c2,0x2cc6da,ice]);
   quad(m,c,p(0,-.26,.051),p(1,-.26,.051),p(1,.416,.053),p(0,.416,.053));
   quad(m,c,p(0,.416,.053),p(1,.416,.053),p(1,.921,water),p(0,.921,water));
   if(!(i%2))spray.push([x+i*.145,z,random()])
  }
  disk(m,ice,x,water+.039,z+.961,1.198,.472);
  disk(m,0x54dacc,x,water+.044,z+1.08,.903,.29)
 }

 function boat(m,col,d){
  const hull=(a,k,y)=>[sin(a*PI/4)*1.679*k,y+.145*sin(a*PI/4)**4,cos(a*PI/4)*.654*k];
  for(let i=0;i<8;i++){
   const band=(y,z,r,w,c)=>quad(m,c,hull(i,r,y),hull(i+1,r,y),hull(i+1,w,z),hull(i,w,z));
   band(-1.413,-1.001,.763,.971,col);band(-1.001,-.937,.971,1,gold);band(-.937,-.886,1,1,ink);
   tri(m,honey,[0,-.886,0],hull(i,1,-.886),hull(i+1,1,-.886))
  }
  rod(m,ink,0,-.91,0,.066,3.314,.035,5);
  tri(m,col,[0,2.408,0],[d*.721,2.34,0],[0,2.079,0]);
  for(const k of both){
   const v=(r,u)=>[k*(.09+1.281*r*u),-.59+(k===d?2.504:2.078)*(1-r),.231*sin(u*PI)*r];
   for(let i=0;i<6;i++)for(const j of [0,.5])
    quad(m,i===4?gold:i<3&&k===d?pearl:i>4?pearl:col,v(i/6,j),v((i+1)/6,j),v((i+1)/6,j+.5),v(i/6,j+.5))
  }
 }
 // Star charts below the waves, fading from reef blue to ink at the
 // southern lookout. Use the same sky in the sunlit and starlit water.
 const ocean=sheet(),waves=[[0x12639c,0x1673af,0x1a84b1,0x218eb7,0x2ca8bd],[0x282769,0x32307c,0x383a92,0x4351a7,0x3c6fb5]];
 for(let j=0;j<5;j++){
  const lo=new T.Color(waves[0][j]),hi=new T.Color(waves[1][j]);
  waves.push(Array.from({length:7},(_,k)=>lo.clone().lerp(hi,k/6).getHex()))
 }
 for(let x=-126;x<W+126;x+=32)for(let z=-126;z<H+126;z+=32)quad(ocean,0x284f9b,[x,-1.32,z],[x,-1.32,z+32],[x+32,-1.32,z+32],[x+32,-1.32,z]);
 base.add(shape([ocean]));
 for(let x=-22;x<W+22;x+=2)for(let z=-22;z<H+22;z+=2){
  const m=tile(x,z),depth=x<0||x>=W||z<0||z>=H?-3:bank[z*W+x];
  if(depth>2)continue;
  const v=sin(x*.231+z*.138)+cos(z*.41-x*.126)+sin(x*.621+z*1.082)*.39;
  const j=max(0,min(3,floor(1.746+v*.844))),k=max(0,min(6,floor((z-46)*.202+sin(x*.26)+.56*v)));
  const a=[x-1,water,z-1],b=[x-1,water,z+1],c=[x+1,water,z+1],d=[x+1,water,z-1];
  tri(m,waves[2+j][k],a,b,c);tri(m,waves[2+j+Number(random()<.71)][k],a,c,d);
  if(depth>0)continue;
  if(random()<.63){
   const r=.223+random()*.694;
   tri(m,k===6?0x7f6ad3:0x69bcd7,[x-r,water+.007,z],[x+.089,water+.007,z+.088],[x+r,water+.007,z])
  }
  if(random()<.059)glints.push([x,z,random()*tau])
 }
 for(let i=0;i<126;i++){
  const x=random()*145-5,z=54+random()*46,m=tile(x,z);
  let a=x,b=z;
  for(let j=0;j<4;j++){
   const u=a+2+random()*2,v=b+(random()-.5)*5;
   quad(m,0x5e86cf,[a,water+.013,b],[a,water+.013,b+.051],[u,water+.013,v+.051],[u,water+.013,v]);
   disk(m,0xb8ccff,a,water+.016,b,.133,.133,4);
   if(j%2)glints.push([a,b,random()*tau]);a=u;b=v
  }
 }
 world.sails.forEach(([u,v],i)=>{
  const [x,z]=point(u,v),m=sheet();
  boat(m,[0xf27453,0xc2377d,0x328dba][i%3],i%2?1:-1);
  const obj=landmark(shape([m]),x,z,3.48,1.666,2.65);
  boats.push([obj,x,random()*tau])
 });
 // The last stars above Observatory Point and first light at Dawn Quay.
 const vault=sheet(),bearing=PI-.242;
 const rim=(a,k,r=88)=>[r*sin(a),r*k,r*cos(a)];
 const layers=[[-1,0x566baf],[-.069,0xad7cb1],[-.002,0xffa993],[.064,0xffda92],[.141,0xffa583],[.233,0xed879e],[.323,0xaf71aa],[.47,0x725ca3],[.598,0x514895],[1.6,0x362776]];
 for(let i=0;i<21;i++){
  const a=i*tau/21,b=(i+1)*tau/21;
  for(let j=1;j<layers.length;j++){
   const [l,c]=layers[j-1],[h,d]=layers[j],n=j===1?1:3;
   for(let k=0;k<n;k++){
    const low=l+(h-l)*k/n,high=low+(h-l)/n;
    const lo=new T.Color(c).lerp(new T.Color(d),k/n).toArray(),hi=new T.Color(c).lerp(new T.Color(d),(k+1)/n).toArray();
    vault.v.push(...rim(a,low),...rim(a,high),...rim(b,high),...rim(a,low),...rim(b,high),...rim(b,low));
    vault.c.push(...lo,...hi,...hi,...lo,...hi,...lo)
   }
  }
 }
 for(let i=0;i<233;i++){
  const a=random()*tau,b=.15+random()*.56,k=.00089+random()*.00241;
  quad(vault,i%5?0xfff4ba:0xfff8fe,rim(a-k,b,86),rim(a,b+k*1.93,86),rim(a+k,b,86),rim(a,b-k*1.93,86))
 }
 const altitude=.15;
 for(const [d,c,r] of [[7.96,0xffb678,85],[6.65,0xffc682,84],[5.97,0xffe592,83],[5.49,0xfff0ba,82],[5.108,0xffffef,81]]){
  const p=i=>[r*sin(bearing)+d*sin(i*tau/32)*cos(bearing),altitude*r+d*cos(i*tau/32),r*cos(bearing)-d*sin(i*tau/32)*sin(bearing)];
  for(let i=1;i<31;i++)tri(vault,c,p(0),p(i),p(i+1))
 }
 for(let j=0;j<76;j++){
  const a=tau*random(),b=.09+random()*.336,w=.031+random()*.134;
  const p=(i,v)=>rim(a+i*w,b+v,80);
  const k=b<.221?0xffd69a:b<.319?0xffb79f:0xe090a9;
  quad(vault,k,p(-1,0),p(-.477,.005),p(.716,.005),p(1,0));
  if(j%3===1){
   const u=.007+random()*.028;
   for(let i=-2;i<=2;i++)tri(vault,k,p(i*.231-.223,0),p(i*.231,u*(1-abs(i*.31))),p(i*.231+.263,0))
  }
 }
 for(let j=0;j<3;j++){
  const r=78-j*2,n=114+j*14;
  const k=Array.from({length:n},(_,i)=>{
   const a=i*tau/n;
   return .047-j*.039+.018*sin(7*a+j*2)+.012*cos(19*a+j)+.038*random()
  });
  for(let i=0;i<n;i++){
   const a=i*tau/n,b=(i+1)*tau/n,c=k[i],d=k[(i+1)%n];
   const ridge=choice([[0xe28794,0xea8c97],[0xac6d9b,0xb470a2],[0x705996,0x785698]][j]);
   quad(vault,ridge,rim(a,-.54,r),rim(a,c,r),rim(b,d,r),rim(b,-.54,r))
  }
 }
 for(let i=0;i<49;i++){
  const a=random()*tau,k=.0016+random()*.0042,h=.036+.035*random(),p=(u,y)=>rim(a+u*k,y,73);
  if(abs(a-bearing)<.207)continue;
  quad(vault,0x644c8c,p(-1,-.14),p(-1,h),p(1,h),p(1,-.14));
  tri(vault,0x704f84,p(-1.7,h),p(0,h+.024),p(1.7,h));
  quad(vault,lemon,p(.16,h-.01),p(.16,h-.003),p(.64,h-.003),p(.64,h-.01))
 }
 const sky=shape([vault],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(sky);
 const canvas=(count,colors)=>{
  const m=sheet();
  for(let i=0;i<count;i++)quad(m,colors[i%colors.length],O,O,O,O);
  const o=shape([m],true);o.frustumCulled=false;dynamic.add(o);
  const pos=o.geometry.attributes.position;
  pos.setUsage(T.DynamicDrawUsage);
  return pos
 };
 const wake=Array.from({length:124},()=>[.891+random()*40,(random()-.5)*1.711,random()*tau,.126+random()*.834]);
 const dawn=canvas(wake.length,[0xffbb82,0xfeb7a4,0xffdd94,0xffefc8]);
 const star=canvas(glints.length,[ice,pearl,0x99c3ff,lemon]);
 const drops=canvas(spray.length,[ice,pearl,0x94e6ff]);
 const leaves=canvas(petals.length*2,petals.flatMap(p=>[p[5],p[5]]));
 function fleck(field,j,x,y,z,r,d,dy=0){
  const i=j*6;
  field.setXYZ(i,x-d,y,z);field.setXYZ(i+1,x,y+dy,z+r);field.setXYZ(i+2,x+d,y,z);
  field.copyAt(i+3,field,i);field.copyAt(i+4,field,i+2);field.setXYZ(i+5,x,y-dy,z-r)
 }
 function animate(t,cam,p,film){
  const {x:cx,z:cz}=cam.position;
  sky.position.copy(cam.position);
  for(let i=0;i<wake.length;i++){
   const [a,b,s,w]=wake[i],z=a+.716*sin(t*.718+s),x=b*(.514+z*.154)+.268*cos(s+t*1.08);
   const r=w*(.85+.57*cos(t*1.19+s*2))*(.237+a*.048);
   fleck(dawn,i,cx+x+z*sin(bearing),water+.052+i*.0001,cz+z*cos(bearing),.049+.002*a,r)
  }
  for(let i=0;i<glints.length;i++){
   const [x,z,s]=glints[i],r=.084+.218*max(0,sin(t*1.471+s));
   fleck(star,i,x+.076*sin(s+t),water+.033,z,r*.693,r,.097*sin(t*1.171+s))
  }
  for(let i=0;i<spray.length;i++){
   const [x,z,s]=spray[i],r=(s+t*1.593)%1;
   fleck(drops,i,x,.061-r*r*1.242,z+.435+r*.532,.054,.058,-.17*r)
  }
  for(let j=0;j<petals.length;j++){
   const [obj,x,z,h,s]=petals[j];
   if(obj.visible&&cam?.projectionMatrix&&cam.matrixWorldInverse)obj.visible=frustum.intersectsSphere(obj.geometry.boundingSphere);
   for(let i=0;i<2;i++){
    const k=(t*.295+.5*i+s)%1;
    fleck(leaves,2*j+i,x+(.4+.997*(1-k))*sin(4*k+s),obj.visible?h*.891*(1-k)+.071:-1.86,z+(.4+.903*(1-k))*cos(7*k+s),.069,.109,.063*cos(19*k))
   }
  }
  for(const attr of [dawn,star,drops,leaves])attr.needsUpdate=true;
  for(const [obj,x,s] of boats){
   if(!obj.visible)continue;
   const roll=.067*sin(t*1.186+s);
   obj.rotation.z=roll;
   obj.position.set(x*(1-cos(roll)),.083*sin(t*1.76+s)-x*sin(roll),.086*cos(t*.9+s))
  }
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
  chunk.name='Starfall';dynamic.add(chunk);sections.push(chunk)
 }
 pieces.clear();cells.clear();
 return (t,p,cam,film)=>{
  if(cam?.projectionMatrix&&cam.matrixWorldInverse){
   frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
   for(const chunk of sections){
    const s=chunk.geometry.boundingSphere;
    chunk.visible=frustum.intersectsSphere(s)&&cam.position.distanceToSquared(s.center)<(48+s.radius)**2
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film)
 }
};
;

// star-props.js
window.makeStarProps=function(base,helper){
 'use strict';
 const {batch,dynamic,landmark,world}=helper;
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x151831,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  ice=0x83f4e7;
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
  updates.push((t,p,cam,film,world)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film,world)
  });
  return m
 }
 const rose=0xc73267,blush=0xffd69d,pink=0xff5f97,navy=0x272452,blue=0x414d9d,amethyst=0x815cb1,iris=0x8b96e9,opal=0xdedaff,
  aqua=0x4afffb,grape=0x552e6e,marine=0x147692;
 const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 function star(g,x,y,z,r,c=gold){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   gem(g,c,x+.4*r*sin(a),y+.4*r*cos(a),z,r*.325,r*.66,r*.33).rotateZ(-a)
  }
  orb(g,sun,x,y,z+.07*r,.359*r)
 }
 function hoop(g,c,x,y,z,r,d=.068,b=1,n=24){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const ring=new T.Mesh(new T.TorusGeometry(r,d,5,n),mats.get(c));
  ring.position.set(x,y,z);ring.scale.y=b;g.add(ring);return ring
 }
 function desk(g,w,d){
  const lip=(y,c,f,h)=>tube(g,c,0,y,0,w*f/2,h,1,14).scale.z=d*f/2;
  lip(.047,navy,.97,.27);lip(.24,honey,1,.144);lip(.321,gold,.984,.058);
  lip(.363,blue,.95,.083);lip(.41,navy,.878,.07);
  for(const k of both)gem(g,aqua,w*.434*k,.491,0,.116,.174,.116)
 }
 function mail(g,x,y,z,w){
  box(g,ivory,x,y,z,w,.676*w,.131);
  for(const k of both)beam(g,rose,x,y-.042*w,z+.077,x+.495*w*k,y+.29*w,z+.077,.058*w);
  disc(g,gold,x,y-.063*w,z+.112,.089*w)
 }
 function windowAt(g,x,y,z,w,h){
  box(g,grape,x,y,z,w+.16,h+.15,.19);
  box(g,gold,x,y,z+.094,w,h,.078);
  box(g,sun,x,y+.09,z+.142,w-.098,h-.243,.032);
  box(g,rose,x,y,z+.183,.061,h,.051);box(g,rose,x,y+.109,z+.184,w,.062,.05)
 }
 function roof(g,y,w,d,c){
  const tile=(a,k,p,h,r)=>{
   const m=group(g,0,y+a,0);m.scale.set(w*p,.99,d*p);tube(m,k,0,0,0,.707,h,r,4).rotateY(PI/4)
  };
  tile(0,gold,1,.127,1);tile(.225,c,1,.35,.78);tile(.449,navy,.79,.107,1);
  tile(.703,c,.78,.436,.79);tile(.956,honey,.622,.122,1)
 }
 function house(g,w,c){
  box(g,navy,0,.215,0,w+.194,.534,3.551);
  box(g,blush,0,1.702,0,w,2.46,3.398);
  box(g,c,0,.653,0,w+.054,.426,3.458);
  for(const s of both){
   box(g,c,s*(w*.5-.09),1.782,1.683,.236,2.679,.314);
   windowAt(g,s*w*.292,1.785,1.744,.848,1.24);
   const wing=group(g,s*w*.5,1.672,0);wing.rotation.y=s*PI/2;
   windowAt(wing,0,0,0,1.173,1.342)
  }
  box(g,grape,0,1.538,1.699,1.376,2.352,.217);
  box(g,c,0,1.494,1.828,1.089,2.137,.096);
  box(g,gold,0,.344,1.986,1.692,.268,.627);
  box(g,navy,0,.158,2.171,2.077,.197,.568);
  disc(g,gold,.373,1.428,1.931,.081);
  roof(g,2.997,w+.48,4.151,c)
 }
 function steamer(g,detail=false){
  const hull=(c,y,w,h,d,r=1)=>{const s=tube(g,c,0,y,0,w,h,r,20);s.scale.z=d};
  hull(rose,.126,1.251,.261,.424,1.131);hull(ink,.474,1.416,.471,.49,1.118);
  hull(gold,.739,1.603,.088,.548);
  for(let i=0;i<2;i++){
   const a=.831+i*.466,w=2.178-i*.596;
   box(g,ivory,0,a+.131,0,w,.443,.795-i*.152);
   box(g,navy,0,a+.363,0,w+.198,.085,.904-i*.154);
   box(g,gold,0,a+.432,0,w+.198,.052,.904-i*.154);
   const count=detail?4-i:2-i;
   for(let j=-count;j<=count;j++){
    const u=j*w/(2*count+1),d=.4-i*.076,b=w*.761/(2*count+1);
    box(g,navy,u,a+.177,d,b,.261,.021);
    box(g,j===1&&i===0?rose:sun,u,a+.186,d+.014,b*.734,.196,.012)
   }
  }
  for(const s of both){
   tube(g,rose,.422*s,1.924,0,.126,.415);
   tube(g,navy,.422*s,2.133,0,.15,.116);
   tube(g,blush,.422*s,2.002,0,.131,.038)
  }
  tube(g,ink,0,2.107,0,.019,.749);
  box(g,rose,.168,2.363,0,.341,.213,.06);
  for(let j=-3;j<=3;j++)disc(g,sun,j*.315,.461,.521*Math.sqrt(1-(j*.212)**2),.042,.023)
 }
 function paper(bird){
  const g=group();
  if(bird){
   gem(g,opal,0,0,0,.213,.276,.725);
   beam(g,ivory,-.014,.08,.241,-.293,.429,.396,.133);
   gem(g,gold,-.411,.418,.467,.101,.212,.073).rotateZ(1.07);
   for(const s of both){
    gem(g,s<0?white:blush,s*.437,.288,0,.255,.834,.253).rotateZ(-s*.866);
    gem(g,rose,s*.523,.31,.099,.124,.742,.129).rotateZ(-s*.919)
   }
  }else{
   for(const s of both)gem(g,ivory,s*.38,0,0,.261,.733,.422).rotateZ(-s*1.154);
   gem(g,blush,0,.244,0,.377,.493,.266);box(g,rose,0,-.097,.229,1.24,.077,.05)
  }
  return g
 }
 const copper=0xca5429,tangerine=0xf76e37,turq=0x12b9ac,sea=0x226b94,violet=0x8b4eb4,lemon=0xffde57;
 const active=(f,n)=>f?.page==='entry'&&f.n===n?ease(f.age/1.73):1;
 function crescent(g,x,y,z,r){
  disc(g,sun,x,y,z,r,.093);disc(g,navy,x+.295*r,y+.28*r,z+.066,.836*r,.065);
  star(g,x+.308*r,y+.32*r,z+.142,.375*r)
 }
 function cap(g,x,y,z,r,c){
  const h=r*.97;
  piece(g,new T.SphereGeometry(1,16,6,0,tau,0,PI/2),c,x,y,z,r,h,r);
  for(let i=0;i<8;i++){
   const rib=group(g,x,y,z);rib.rotation.y=i*tau/8;
   for(let j=0;j<6;j++){
    const a=j*PI/12,b=a+PI/12;
    beam(rib,gold,r*cos(a),h*sin(a),0,r*cos(b),h*sin(b),0,.024*r+.047)
   }
  }
  tube(g,copper,x,y,z,r*1.063,.17*r,1,16);
  tube(g,lemon,x,y+.075*r,z,r*1.068,.05*r,1,16);
  tube(g,navy,x,y+h,z,r*.2,.175*r);
  orb(g,gold,x,y+h+.2*r,z,.155*r)
 }
 // Dawn Observatory. Its three mirrors come alive with their paired dials.
 {
  const g=group(),x=67,z=13.5;
  for(const k of both){
   const j=group(g,4.73*k,0,0);
   box(j,grape,0,.246,0,3.74,.57,5.856);
   box(j,ivory,0,2.171,0,3.676,3.398,5.513);
   box(j,wood,0,3.63,0,3.733,.292,5.712);
   cap(j,0,3.92,0,1.84,turq);
   for(const b of both){
    windowAt(j,b*.659,1.971,2.81,.833,1.58);
    box(j,copper,b*1.623,2.13,2.791,.266,3.34,.226)
   }
   const side=group(j,k*1.827,2.062,0);side.rotation.y=k*PI/2;
   for(const a of [-1.64,0,1.64])windowAt(side,a,0,0,.91,1.68)
  }
  const tower=(y,r,h,c)=>tube(g,c,0,y,0,r,h,1,16).scale.z=.84*r;
  tower(.292,3.456,.706,grape);tower(3.04,3.268,5.46,blush);tower(5.41,3.493,.366,navy);
  tower(4.81,3.32,.238,gold);
  cap(g,0,5.832,0,3.83,0x1fbaa4);
  const scope=group(g,0,7.27,0);scope.rotation.order='YXZ';scope.rotation.y=-.81;scope.rotation.x=1.13;
  for(const [y,c,r,h] of [[3,navy,1.036,2.13],[4.11,gold,.94,1.28],[4.87,copper,1.127,.73],[5.26,lemon,1.119,.18],[5.38,ink,1,.17],[5.49,ice,.89,.11]])
   tube(scope,c,0,y,0,r,h,1,16);
  orb(scope,white,.335,5.561,.315,.244,.056,.197);
  box(g,grape,0,1.401,2.615,2.585,2.955,.411);
  disc(g,grape,0,2.734,2.619,1.294,.418);
  disc(g,navy,0,2.734,2.806,1.126,.188);
  box(g,marine,0,1.368,2.799,2.192,2.744,.151);
  box(g,wood,0,1.38,2.901,.061,2.767,.117);
  for(const k of both){
   for(let i=0;i<3;i++)box(g,gold,k*.582,1.092+.62*i,2.903,.896,.073,.132);
   tube(g,ivory,k*1.456,2.12,2.715,.179,4.282);
   for(const y of [.34,4.23])tube(g,gold,k*1.456,y,2.715,.261,.322);
   windowAt(g,2.27*k,2.67,1.985,.792,2.47)
  }
  for(let i=-1;i<=1;i++){
   disc(g,navy,.878*i,4.684-i*i*.32,2.746,.482,.271);disc(g,gold,.878*i,4.684-i*i*.32,2.902,.408,.147);
   disc(g,grape,.878*i,4.684-i*i*.32,3.008,.327,.108)
  }
  const owner=landmark(g,x,z,13.32,6.28,10.68);
  for(const [i,id] of ['sun','star','moon'].entries()){
   const part=group();star(part,0,0,0,.362,[lemon,pink,ice][i]);
   animate(part,x+.878*(i-1),4.684-(i-1)**2*.32,z+3.066,owner,(o,t,s)=>{
    o.visible=s.tuned.includes(id);o.rotation.z=.276*sin(t*1.92+i)
   })
  }
  const light=group();
  box(light,aqua,0,1.394,0,2.168,2.748,.053);
  disc(light,aqua,0,2.727,0,1.08,.051);
  for(const k of both)beam(light,white,k*.842,.28,.064,k*.693,2.709,.074,.055);
  star(light,0,2.042,.04,.644,white);light.scale.z=.43;
  animate(light,x,0,z+2.977,owner,(o,t,s)=>{o.visible=s.tuned.length===3;o.position.y=.05*sin(t*2)})
 }
 // Each dial carries the same constellation that the player traces.
 const graphs=[
  [[23,18],[50,50],[23,82],[77,82],[77,18]],
  [[50,12],[83,31],[83,69],[50,88],[17,69],[17,31]],
  [[77,82],[43,87],[17,66],[13,35],[40,13],[76,17],[48,35],[45,60],[65,62]]
 ];
 const traces=[[0,1,2,3,1,4,0],[0,1,2,3,4,5,0,2,4,0],[0,1,2,3,4,5,6,7,8,0,7,2,6,3]];
 for(const [i,[x,z,key,c]] of [[67,30,'star',pink],[45,21.5,'sun',lemon],[89,21.5,'moon',ice]].entries()){
  const g=group();desk(g,4.241,3.394);
  tube(g,copper,0,.973,0,1.21,1.278,.86);tube(g,c,0,1.327,0,1.219,.226);
  for(const k of both){
   tube(g,honey,k*1.774,1.193,0,.159,1.754);gem(g,c,k*1.774,2.296,0,.231,.401,.242)
  }
  for(const [j,b] of [navy,copper,gold,ink,c,navy].entries())disc(g,b,0,3.142,.122*j,2.104-.089*j,.192);
  for(let j=0;j<24;j++)box(g,j%3?gold:white,1.764*sin(j*PI/12),3.142+1.764*cos(j*PI/12),.749,.059,j%3?.105:.188,.051).rotateZ(-j*PI/12);
  const links=group(),points=graphs[i].map(([u,v])=>[(u-50)*.0314,(50-v)*.0314]);
  for(const [u,v] of points){gem(g,c,u,3.142+v,.827,.112,.157,.097);gem(links,white,u,v,.179,.104,.132,.106)}
  const path=traces[i];
  for(let j=1;j<path.length;j++)beam(links,ice,...points[path[j-1]],0,...points[path[j]],0,.049);
  const owner=landmark(g,x,z,4.87,3.462,5.394);
  animate(links,x,3.142,z+.847,owner,(o,t,s,f)=>{
   o.visible=s.tuned.includes(key);
   if(f?.kind==='starLit'&&f.k===key)o.scale.setScalar(.001+.999*ease(f.age/.6));else o.scale.setScalar(1)
  });
  const ring=group();
  hoop(ring,gold,0,0,0,2.633,.059,.917,32);
  for(const k of both)orb(ring,k===-1?c:tangerine,k*2.63,0,0,.226);
  animate(ring,x,3.142,z,owner,(o,t,s)=>{
   o.rotation.order='ZXY';o.rotation.z=.244+.054*sin(t*.47);
   const lit=s.tuned.includes(key);
   o.rotation.x=1.318+.093*sin(t*.83);
   o.position.z=z-(lit?.204:0);o.scale.y=lit?.311:1;
   o.scale.x=1+.037*cos(t*(lit?1.36:.43))
  })
 }
 // The post desk shows the actual fold carried forward from the Shoals.
 {
  const x=67,z=63.5,g=group();
  desk(g,4.846,2.044);
  for(const k of both){
   box(g,wood,k*1.96,1.946,0,.176,3.254,.189);
   box(g,honey,k*1.963,1.926,.089,.078,3.285,.057);
   box(g,gold,k*2.096,3.19,0,.51,.132,.132);
   tube(g,rose,k*2.265,2.656,0,.225,.633);
   tube(g,sun,k*2.265,2.649,0,.229,.414);
   gem(g,gold,k*2.265,2.176,0,.084,.238,.094)
  }
  box(g,wood,0,.97,0,3.613,1.16,1.176);
  box(g,copper,0,.979,.574,3.35,.886,.108);
  for(const y of [.556,1.292,1.524])box(g,gold,0,y,0,3.797,.096,1.34);
  box(g,honey,0,1.496,.03,3.98,.132,1.437);
  disc(g,rose,0,.949,.659,.31,.135);
  star(g,0,.949,.792,.246);
  box(g,wood,0,3.767,-.116,4.913,.224,1.338);
  for(let j=-5;j<=5;j++){
   const c=j%2?ivory:tangerine;
   box(g,c,j*.434,3.598,.204,.434,.184,1.646).rotateX(.332);
   orb(g,c,j*.434,3.274,.949,.247,.25,.103)
  }
  mail(g,0,3.914,.668,1.252);
  for(const k of both){
   const p=paper(k>0);g.add(p);p.scale.setScalar(.661);p.position.set(k*1.124,1.831,.03);
   p.rotation.y=-k*.28
  }
  const owner=landmark(g,x,z,4.89,2.104,4.34);
  for(const id of ['sky','sea']){
   const p=paper(id==='sky');animate(p,x,2.184,z+.667,owner,(o,t,s,f,all)=>{
    o.visible=(f?.letter||all.roads.shoals?.letter||'sea')===id;
    const b=f?.page==='letter',open=s.keys.includes('star')?active(f,0):0;
    o.rotation.y=.22*sin(t)+open*t*.86;o.rotation.z=.128*cos(2.393*t);
    o.position.y=2.072+.093*sin(2*t)+.187*open;
    o.scale.setScalar(.56+.143*(b?f.fold||0:0)+open*.29)
   })
  }
 }
 // A hinged reel and two tails unroll when the west kite takes flight.
 {
  const x=20,z=23.5,g=group();
  desk(g,4.661,2.117);
  for(const k of both){
   box(g,wood,1.614*k,1.375,0,.299,2.097,.455);
   disc(g,honey,k*1.602,2.209,.277,.277,.128);
   disc(g,lemon,k*1.602,2.209,.351,.191,.077)
  }
  box(g,wood,0,.979,0,3.96,1.078,1.013);
  for(const y of [.642,1.484])box(g,gold,0,y,0,4.004,.122,1.11);
  const owner=landmark(g,x,z,4.766,2.144,8.61),roller=group();
  tube(roller,ivory,0,0,0,.49,2.634,1,12).rotateZ(PI/2);
  for(let i=-6;i<=6;i++)tube(roller,i%2?gold:honey,i*.203,0,0,.52,.059).rotateZ(PI/2);
  for(const k of both)tube(roller,rose,k*1.293,0,0,.691,.183).rotateZ(PI/2);
  box(roller,blush,0,0,.507,2.32,.093,.095);
  animate(roller,x,2.14,z,owner,(o,t,s,f)=>o.rotation.x=-t*.51-(s.keys.includes('sun')?active(f,1)*9:0));
  const kite=group();
  for(const k of both){
   const face=new T.BufferGeometry();
   face.setAttribute('position',new T.Float32BufferAttribute([0,1.904,0,k*2.012,.084,-.331,0,-1.926,0],3));face.computeVertexNormals();
   piece(kite,face,k>0?tangerine:pink,0,0,0);
   const purple=face.clone();purple.attributes.position.setY(0,-.46);purple.computeVertexNormals();piece(kite,purple,k>0?violet:rose,0,0,.051);
   for(const j of both){
    beam(kite,wood,0,j*1.91,.012,k*2.012,.084,-.331,.098);
    beam(kite,ivory,0,j*1.494,.076,k*1.693,.084,-.211,.079)
   }
   beam(kite,gold,0,-.407,.084,k*1.993,.084,-.214,.052)
  }
  box(kite,lemon,0,0,.055,.066,3.992,.065);disc(kite,navy,0,.084,.136,.59,.132);
  star(kite,0,.091,.262,.479,lemon);
  const state=(t,s,f)=>{
   const k=s.keys.includes('sun')?active(f,1):0;
   return [x+.297*sin(.896*t),5.247+.162*cos(t*1.97)+k*1.038,z-.113+.29*cos(1.721*t)]
  };
  animate(kite,x,5,z,owner,(o,t,s,f)=>{o.position.set(...state(t,s,f));o.rotation.set(-.147,.25*sin(t*.83),.098*sin(t*2.31))});
  const tie=group();box(tie,ivory,0,.5,0,.036,1,.036);
  const v=new T.Vector3();
  animate(tie,x,2.449,z,owner,(o,t,s,f)=>{
   v.set(...state(t,s,f)).sub(o.position);o.scale.y=v.length();o.quaternion.setFromUnitVectors(up,v.normalize())
  });
  for(const k of both){
   const ribbon=group();
   for(let j=1;j<12;j++){
    const pt=i=>[k*(i*.228+.316*sin(i*.739)),-.224*i,.12*sin(.88*i)];
    beam(ribbon,k<0?rose:tangerine,...pt(j-1),...pt(j),.168,.093);
    if(j%3===0)gem(ribbon,gold,...pt(j),.193,.232,.074)
   }
   animate(ribbon,x,3.34,z,owner,(o,t,s,f)=>{
    o.position.set(...state(t,s,f));o.position.y-=1.818;
    o.scale.setScalar(s.keys.includes('sun')?.633+.163*active(f,1):.633);
    o.rotation.set(.217*cos(t*2),.381*sin(t*1.713),k*.254+.139*sin(t*2.12))
   })
  }
 }
 {
  const x=114,z=24,g=group();
  desk(g,6.47,3.13);
  for(let i=0;i<3;i++){
   const a=tau*i/3;
   beam(g,wood,2.011*sin(a),.436,1.234*cos(a),0,3.193,0,.288);
   beam(g,lemon,2.063*sin(a),.447,1.286*cos(a),0,3.423,0,.094)
  }
  disc(g,wood,0,2.132,.789,.659,.264);disc(g,navy,0,2.132,.933,.568,.065);crescent(g,0,2.132,.99,.391);
  const owner=landmark(g,x,z,6.48,3.17,5.247);
  const scope=group(),tubeG=group(scope);tubeG.rotation.z=-PI/2;
  for(const [c,y,r,h,q] of [[navy,-2.739,.34,.456,1],[gold,-1.883,.407,1.52,1.289],[honey,-.478,.594,1.73,1.279],
     [gold,.904,.794,1.47,1.115],[copper,1.986,.971,1.062,1.091],[gold,2.554,1.117,.269,1],[navy,2.736,1.047,.143,1],[aqua,2.844,.91,.104,1]])
   tube(tubeG,c,0,y,0,r,h,q,16);
  for(const [u,r] of [[-2.39,.468],[-1.198,.646],[.332,.858],[1.631,1.104]])tube(tubeG,wood,0,u,0,r,.159,1,16);
  orb(tubeG,white,-.289,2.913,.284,.284,.059,.162);
  animate(scope,x,3.65,z-.128,owner,(o,t,s,f)=>{
   const k=s.keys.includes('moon')?active(f,2):0;
   o.rotation.order='YZX';o.rotation.z=.123-.312*k+.031*sin(1.263*t);o.rotation.y=-.381-.101*k+.067*sin(t)
  })
 }
 {
  const x=103,z=70,g=group();
  desk(g,6.486,3.076);tube(g,honey,0,.846,0,.739,1,.517);
  for(let j=-4;j<=4;j++){
   const a=j*.411;
   tube(g,copper,2.823*sin(a),.771,-1.237*cos(a),.083,1.057);
   orb(g,ice,2.823*sin(a),1.342,-1.237*cos(a),.136);
   if(j<4)beam(g,gold,2.823*sin(a),1.294,-1.237*cos(a),2.823*sin(a+.411),1.294,-1.237*cos(a+.411),.072)
  }
  const owner=landmark(g,x,z,6.562,3.125,5.202);
  const model=group();orb(model,lemon,0,0,0,.564);star(model,0,0,.097,.813);
  animate(model,x,2.939,z,owner,(o,t)=>o.rotation.z=t);
  for(let j=0;j<3;j++){
   const arm=group(),r=.917+.416*j;
   hoop(arm,j===2?honey:gold,0,0,0,r,.069);
   orb(arm,[pink,turq,amethyst][j],r,0,0,.227+.048*j);
   hoop(arm,ivory,r,0,0,.296+.055*j,.042,.402,14).rotateZ(.311);
   animate(arm,x,2.939,z,owner,(o,t)=>o.rotation.set(.498*(j-1),.45*sin(j+t*.42),t*(.438+j*.312)+j))
  }
 }
 {
  const x=36,z=64.5,g=group();
  house(g,6.122,marine);
  box(g,copper,-1.896,4.032,-.382,.693,2.306,.686);
  box(g,gold,-1.896,5.178,-.382,.951,.211,.949);
  box(g,honey,-1.896,5.273,-.382,.813,.183,.828);
  for(let j=-5;j<=5;j++){
   const c=j%2?tangerine:ivory;
   box(g,c,j*.546,3.192,1.967,.546,.181,1.191).rotateX(.482);
   orb(g,c,j*.546,2.848,2.446,.32,.26,.131)
  }
  disc(g,wood,0,4.079,1.561,1.155,.441);
  disc(g,lemon,0,4.079,1.807,1.099,.136);
  disc(g,navy,0,4.079,1.911,1.007,.129);
  crescent(g,0,4.079,2.071,.756);
  for(const k of both){
   box(g,honey,k*1.984,1.074,1.922,1.327,.279,.406);
   for(let j=-1;j<=1;j++){
    orb(g,turq,k*1.984+j*.377,1.273,1.947,.265);
    orb(g,j%2?pink:lemon,k*1.984+j*.377,1.338,2.121,.133)
   }
   const sign=group(g,k*3.047,2.172,1.824);
   tube(sign,rose,0,0,0,.162,.658);tube(sign,sun,0,0,0,.201,.407)
  }
  g.scale.z=.834;const owner=landmark(g,x,z,6.681,3.859,5.48);
  for(let i=0;i<3;i++){
   const bubble=group();orb(bubble,ivory,0,0,0,.289);
   animate(bubble,x-1.896,5.379,z-.382,owner,(o,t)=>{
    const h=(.457*t+i/3)%1;
    o.position.y=5.429+h*2.241;o.position.x=x-1.896-.862*h*h;o.scale.setScalar(.013+sin(PI*h))
   })
  }
 }
 // The cyan and red shutters match each attendant at the landing.
 for(const [x,heals] of [[64,true],[70,false]]){
  const g=group(),c=heals?rose:marine;
  box(g,wood,0,1.31,0,2.819,2.622,1.788);
  box(g,gold,0,1.592,.891,2.632,1.682,.112);
  box(g,navy,0,1.582,.956,2.471,1.577,.112);
  for(let j=-2;j<=2;j++){
   box(g,j%2?white:c,j*.624,2.549,.494,.625,.215,1.944).rotateX(.257);
   orb(g,j%2?white:c,j*.624,2.234,1.426,.373,.222,.142)
  }
  for(let i=-1;i<=1;i++){
   tube(g,i?turq:pink,.764*i,1.302,1.108,.209,.45,.644);
   tube(g,lemon,.764*i,1.587,1.108,.103,.159)
  }
  box(g,honey,0,.965,1.106,2.962,.132,.739);
  disc(g,gold,0,2.929,.881,.838,.177);disc(g,c,0,2.929,.989,.727,.149);
  if(heals){
   box(g,white,0,2.929,1.078,1.052,.348,.081);box(g,white,0,2.929,1.083,.348,1.047,.081)
  }else{
   hoop(g,white,0,3.072,1.102,.247,.066,1,12);
   box(g,lemon,0,2.789,1.17,.776,.546,.118)
  }
  g.scale.z=.817;landmark(g,x,42.363,3.246,2.044,3.768)
 }
 const cottages=[[16,19,0,true],[27,24,1],[25,42,2],[15,58,1,true],[41,60,0],[46,77,2],[72,60,1],[83,66,2,true],[104,60,0],[108,45,2],[118,45,1],[115,19,2,true],[124,60,1]];
 for(const [u,v,k] of [[427,697,1],[633,692,0],[322,407,1],[751,402,2],[102,398,0],[962,397,1]]){
  cottages.push([u/16+33.5,v/16-.75,k])
 }
 for(const [x,y,k,mill] of cottages){
  const z=y-1.544,g=group(),c=[tangerine,sea,violet][k];
  house(g,4.251,c);
  disc(g,navy,0,3.523,1.935,.464,.167);
  star(g,0,3.531,2.07,.338);
  box(g,wood,-1.133,3.864,-.241,.562,1.746,.52);
  box(g,blush,-1.133,4.687,-.241,.654,.154,.612);
  if(mill){
   tube(g,ivory,0,4.172,-.374,.737,3.348,.691);
   tube(g,c,0,6.126,-.374,.737,.825,.039);
   beam(g,wood,0,5.388,-.562,0,5.388,1.947,.192)
  }
  g.scale.z=.823;const owner=landmark(g,x,z,4.846,3.461,mill?7.581:4.866);
  if(mill){
   const vanes=group();
   for(let i=0;i<4;i++){
    const blade=group(vanes);blade.rotation.z=tau*i/4;
    box(blade,copper,0,1.041,0,.088,2.101,.144);
    box(blade,ivory,.226,1.357,0,.375,1.403,.084);
    box(blade,c,.226,1.849,.024,.385,.19,.107)
   }
   disc(vanes,wood,0,0,.04,.32,.28);disc(vanes,gold,0,0,.21,.184,.142);
   animate(vanes,x,5.388,z+1.697,owner,(o,t)=>o.rotation.z=t*.843+x)
  }
 }
 // The ferry and the bell occupy opposite waters of the east pier.
 {
  const g=group();steamer(g,true);
  for(const k of both){
   hoop(g,rose,k*.84,.809,.479,.113,.036,1,12);
   for(let j=0;j<6;j++)box(g,ivory,k*j*.19,.891,.498,.019,.238,.02);
   box(g,honey,k*.51,.997,.5,1.03,.046,.045)
  }
  animate(g,81,0,42.5,null,(o,t)=>{
   o.scale.set(4.261,3.072,4.062);
   o.position.y=-1.594+.089*sin(t*1.233);
   o.rotation.z=.017*cos(.92*t)
  })
 }
 {
  const g=group();tube(g,navy,0,.076,0,1.719,.56,1,12);tube(g,lemon,0,1.209,0,1.547,2.079,.782,12);
  for(const [y,c,r] of [[.342,copper,1.678],[.631,honey,1.582],[2.248,copper,1.294]])tube(g,c,0,y,0,r,.176,1,12);
  for(let j=0;j<6;j++){
   const side=group(g);side.rotation.y=j*tau/6;
   disc(side,honey,0,1.362,1.34,.557,.336);
   disc(side,navy,0,1.362,1.541,.453,.158);
   disc(side,ice,0,1.362,1.648,.311,.112)
  }
  tube(g,marine,0,2.586,0,1.2,.571,.221,12);hoop(g,gold,0,3.076,0,.31,.117,1,12);
  animate(g,88,-1.12,52.4,null,(o,t,s,f)=>{
   o.visible=s.done&&s.reply==='map';o.rotation.y=t*.182;o.position.y=-1.25+.126*cos(t*2)
  })
 }
 {
  const g=group();tube(g,navy,0,.076,0,1.475,.56,1,12);tube(g,0xd2e2ff,0,1.209,0,1.49,2.079,1.01,12);
  for(const [y,c,r] of [[.342,0x394773,1.678],[.631,0xbebdf5,1.582],[2.248,0x394773,1.294]])tube(g,c,0,y,0,r,.176,1,12);
  for(let j=0;j<6;j++){
   const side=group(g);side.rotation.y=j*tau/6;
   disc(side,0xbebdf5,0,1.362,1.34,.557,.336);
   disc(side,navy,0,1.362,1.541,.453,.158);
   disc(side,0x60e8ff,0,1.362,1.648,.311,.112)
  }
  tube(g,0x6893bc,0,2.586,0,1.4,.461,.221,12);hoop(g,0xafa8de,0,3.076,0,.31,.117,1,12);
  animate(g,88,-1.12,52.4,null,(o,t,s,f)=>{
   o.visible=s.done&&s.reply!=='map';o.rotation.y=t*.182;o.position.y=-1.25+.126*cos(t*2)
  })
 }
 // The brass compass is nearly hidden among the shell and flowers.
 {
  const g=group();tube(g,wood,0,0,0,.421,.126,1,12);
  tube(g,gold,0,.118,0,.439,.128,1,12);tube(g,ivory,0,.199,0,.368,.074,1,12);
  for(const k of both)gem(g,k<0?rose:navy,.086*k,.252,.104*k,.094,.046,.196).rotateY(.661);
  tube(g,gold,0,.255,0,.069,.064);
  hoop(g,gold,0,.068,-.526,.112,.045,1,12).rotateX(PI/2);
  for(let i=-4;i<=4;i++){
   const a=i*.286;
   beam(g,i%2?pink:blush,.299,.088,-.112,.299+.433*sin(a),.197+.33*cos(a),-.34,.138)
  }
  star(g,-.173,.673,.062,.177,white);
  animate(g,95,.173,28,null,(o,t,s)=>{
   o.visible=!s.found;o.scale.setScalar(.776);o.position.y=.139+.041*sin(t*2);o.rotation.x=.23+.064*sin(t*2.54);o.rotation.y=.2*sin(t*2)
  })
 }
 const fragments=[[8,23],[26,34],[19,48],[32,39],[7,59],[18,74],[31,76],[50,62],[60,73],[77,78],[111,77],[126,61],[105,42],[119,56],[107,20],[127,25]];
 const guides=['tavi','elle','koa','niah','obi','ami','rue','lynn'];
 for(const [i,[x,z]] of fragments.entries()){
  const g=group();
  gem(g,copper,0,0,0,.287,.424,.29);
  gem(g,lemon,0,.062,0,.247,.419,.225).rotateY(.786);
  hoop(g,honey,0,0,0,.371,.035,.421,12).rotateZ(.41);
  gem(g,white,.23,.342,0,.042,.118,.042);
  animate(g,x,.792,z,null,(o,t,s,f)=>{
   o.visible=!s.stones.includes(i);
   if(!o.visible)return;
   o.rotation.y=t*1.529+i;o.position.y=.767+.123*sin(2*t+i);
   o.scale.setScalar(s.rivals.includes(guides[i>>1])?1.084:.683)
  })
 }
 return (t,p,cam,film)=>{for(const fn of updates)fn(t,p.star,cam,film,p)}
};
;

// star-inside.js
'use strict';
// The Sky Below. The projection floor, photo lab and the upper orrery.
window.makeStarInside=function(base,{batch,dynamic,landmark},id){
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
  effects.push((t,s,f)=>{
   o.visible=!owner||owner.visible;
   if(o.visible)fn(o,t,s,f)
  });return o
 }
 const gal=id==='starGallery',cx=gal?34:13,cz=gal?28.5:16,brass=0xb65d41,plum=0x59264d,wine=0x9a284f,coral=0xff6d86;
 const matPlane=new T.PlaneGeometry(),disks=new Map();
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
  cut(g,c,x,y,z,r*.22,r,r*.22);cut(g,c,x,y,z,r*.76,r*.25,r*.25)
 }
 function post(g,x,z,h,r=.5,c=slate){
  tube(g,c,x,h/2,z,r*.82,h);
  for(const y of [.19,h-.38]){
   tube(g,brass,x,y,z,r,.38);tube(g,sun,x,y+.13,z,r*1.07,.096)
  }
  for(const a of both)box(g,gold,x+a*r*.422,h*.53,z+r*.617,.066,h*.66,.066)
 }
 // A sunset in twelve panes. Beyond the balcony, towers meet their reflections.
 function windowBay(x,z,w,h,yaw=0){
  const q=G();
  for(const [j,c] of [coral,rose,orchid,iris,purple,slate,cave,night,ink,night].entries()){
   mesh(q,matPlane,c,0,h*(.055+j*.096),-.18,w,h*.097,1)
  }
  for(let j=0;j<11;j++){
   const u=(j-5)*w*.085,b=h*(.07+.148*random());
   box(q,cave,u,b*.5,0,w*.086,b,.16);
   mesh(q,matPlane,cave,u,b+.36,0,.072,.72,1);
   for(let k=0;k<2;k++)mesh(q,matPlane,k?sun:orchid,u,b*.29+k*.57,.11,.15,.201,1)
  }
  for(let n=0;n<14;n++)cut(q,n%2?rose:white,w*(random()-.5),(.29+.63*random())*h,.097,.056,.121,.061);
  const y=h*.57;
  rim(q,brass,0,y,.21,w*.466,w*.466,.31,false,0,PI,16);
  rim(q,sun,0,y,.36,w*.454,w*.454,.069,false,0,PI,16);
  for(let i=-3;i<=3;i++){
   const a=i*PI/8;
   plank(q,gold,0,y,.18,w*.462*sin(a),y+w*.462*cos(a),.18,.115);
   if(abs(i)<2)box(q,brass,w*.235*i,y*.5,.18,.146,y,.21)
  }
  box(q,brass,0,y,.22,w,.2,.33);box(q,sun,0,y+.112,.22,w,.07,.36);
  disc(q,sun,0,y,.44,1.19,.1,24);disc(q,night,.23,y+.24,.51,.975,.1,24);
  fork(q,.25,y+.142,.61,.489);
  post(q,w*.5,0,h,.52);box(q,brass,0,h-.21,.12,w,.48,.52);
  const p=G();q.rotation.y=yaw;p.add(q);
  landmark(p,x,z,yaw?.84:w,yaw?w:.84,h)
 }
 // The ornamental rail is placed outside the visible tile lip.
 function rail(x,z,u,v,n,h=1){
  for(let i=0;i<=n;i++){
   const a=x+(u-x)*i/n,b=z+(v-z)*i/n;
   box(base,brass,a,h*.5,b,.14,h,.14);
   if(!(i%3)){tube(base,gold,a,h-.03,b,.22,.22);cut(base,foam,a,h+.27,b,.14,.25,.14)}
  }
  for(const y of [.28,h])plank(base,y<.5?brass:sun,x,y,z,u,y,v,.086)
 }
 function tiles(){
  for(let z=gal?12:11;z<=(gal?49:22);z++){
   const k=gal?cx-3-max(0,15-z,z-42):z>20?3:min(8,11-abs(16-z));
   const part=(a,b)=>{
    const x=(a+b)*.5,w=b-a+1;
    box(base,ink,x,-.46,z,w,.84,1.01);
    for(let i=a;i<=b;i++)strip(base,(i+z)%2?0x3e427c:0x434985,i,-.009,z,.962,.957)
   };
   if(gal&&z>=22&&z<=35){part(cx-k,25);part(43,cx+k)}else part(cx-k,cx+k);
   for(const s of both){
    box(base,brass,cx+s*(k+.52),-.28,z,.32,.62,1.062);
    strip(base,sun,cx+s*(k+.4),.046,z,.128,1.061)
   }
  }
 }
 function cosmos(){
  strip(base,night,cx,-12,cz,150,150);
  for(let i=0;i<470;i++){
   const a=random()*tau,k=random()*38+(gal?36:18),y=29*random()-6,x=cx+k*cos(a),z=cz+k*sin(a),r=random()*.083+.022;
   const m=mesh(base,matPlane,[sun,cream,white,foam,rose][i%5],x,y,z,r*1.92,r*(i%9?1.84:5),1);
   m.rotation.set(0,-a-PI/2,.12)
  }
  // A narrow crescent over the harbour, seen through the exit arch.
  const coast=G(),back=gal?80:48;
  for(let i=0;i<16;i++){
   const h=(i+1)*.913;
   const m=mesh(coast,matPlane,[0x844e83,0x794d85,0x694784,0x584288,0x453879,0x373069,0x332b61,0x2f265b][min(7,i)],0,h-3.32,1,115,.938,1);
   m.rotation.y=PI
  }
  for(let i=-41;i<=41;i++){
   const h=random()*4.01+.94,x=i*1.25;
   mesh(coast,matPlane,night,x,h*.5-3.3,0,1.301,h,1);
   if(i%3===0)mesh(coast,matPlane,night,x,h-2.334,0,.106,2.079,1);
   for(let j=0;j<4;j++){
    mesh(coast,matPlane,j%2?iris:sun,x+((j%2)-.5)*.57,-3.3+h*.336+(j>1?.56:0),-.365,.132,.27,1)
   }
  }
  disc(coast,cream,0,5.67,.08,3.227,.195,28);
  disc(coast,0x2e265b,-1.09,6.64,-.02,2.744,.139,28);
  fork(coast,-1.36,6.421,-.234,.927);
  for(let j=-58;j<=58;j++){
   const x=j*.89;
   const skyY=random()*10+2.484,r=.055+random()*.159;
   mesh(coast,matPlane,j%3?rose:foam,x,skyY,-1,r,r,1).rotateZ(PI/4);
   for(let i=0;i<2;i++)strip(coast,i?iris:azure,x*.893,-3.07,random()*16-16,.556+random()*1.6,.118)
  }
  strip(coast,0x29264a,0,-3.114,-10,125,44);
  coast.position.set(cx,0,back);base.add(coast);
  const motes=G();
  for(let i=0;i<90;i++){
   const a=random()*tau,r=1+random()*(gal?28:9),q=random()*.025+.012;
   cut(motes,i%2?foam:cream,r*cos(a),random()*7,r*sin(a),q,q*2,q)
  }
  animate(motes,cx,0,cz,(m,t)=>{m.rotation.y=t*.038;m.position.y=.36*sin(.61*t)})
 }
 function exit(x,z){
  const arch=G();
  for(const s of both){
   post(arch,s*3.364,0,3.748,.473,deep);
   plank(arch,sun,s*2.742,3.22,0,s*2.742,4.834,0,.073);
   cut(arch,cyan,s*2.742,3.12,0,.182,.396,.182);
  }
  for(const [r,c,d] of [[3.416,brass,.426],[3.592,gold,.122],[3.197,sun,.104]])
   rim(arch,c,0,3.46,0,r,r,d,false,0,PI,18);
  for(let i=0;i<9;i++){
   const a=(i+.5)*PI/9;
   fork(arch,3.371*cos(a),3.46+3.371*sin(a),-.258,.192)
  }
  fork(arch,0,7.15,0,.845,sun);
  landmark(arch,x,z+2.94,7.956,.958,8.11);
  for(let j=0;j<8;j++){
   const y=-j*.19;
   box(base,slate,x,y-.14,z+j*.53,6+j*.22,.28,.537);
   box(base,wine,x,y+.009,z+j*.53,3,.012,.537);
   for(const s of both)box(base,gold,x+s*1.52,y+.009,z+j*.53,.106,.031,.555)
  }
  for(const s of both){
   post(base,x+s*3.17,z,1.43,.41);
   cut(base,sun,x+3.17*s,1.75,z,.25,.45,.25);
   for(const u of [0,.55])plank(base,cream,x,.065,z-u,x+.59*s,.065,z-u-.38,.113)
  }
 }
 function atrium(){
  // A real opening below the glass, with a second skyline upside down.
  for(const [i,r] of [11.8,11.49,10.91,10.79,9.64].entries())
   rim(base,[ink,gold,brass,night,sun][i],cx,.061,cz,r,r*.801,[.54,.21,.36,.26,.096][i],true,0,tau,48);
  for(let n=0;n<48;n++){
   const a=n*PI/24;
   plank(base,n%4?brass:cream,cx+10.6*cos(a),.078,cz+8.5*sin(a),cx+11.4*cos(a),.078,cz+9.12*sin(a),.08);
   if(n%4===0)cut(base,cyan,cx+11.62*cos(a),.16,cz+9.32*sin(a),.24,.116,.24)
  }
  for(let n=0;n<27;n++){
   const h=1+random()*3.4,x=26+.613*n,z=22+random();
   box(base,n%2?slate:cave,x,-h*.5-.112,z,.716,h,.73);
   box(base,plum,x,-h-.64,z,.11,1.27,.14);
   for(let j=0;j<4;j++)box(base,j%2?iceBlue:sun,x,-.33-j*h*.24,z+.392,.15,.21,.071)
  }
  for(let i=-2;i<=2;i++){
   strip(base,tide,cx+i*3.36,.012,cz,.053,14);
   strip(base,tide,cx,.012,cz+i*2.7,17,.053)
  }
  for(let i=0;i<350;i++){
   const q=.022+.071*random();
   cut(base,i%2?orchid:foam,cx+(random()-.5)*18,-.5-random()*8.5,cz+(random()-.5)*15,q,q,q)
  }
  for(let n=0;n<3;n++){
   const g=G(),b=n*PI/3;
   rim(g,azure,0,0,0,7.33,3.81,.055,true);
   g.rotation.y=b;g.position.set(cx,-.342,cz);base.add(g);
   const planet=G();orb(planet,[coral,cyan,iris][n],0,0,0,.651);
   rim(planet,gold,0,0,0,1.02,.68,.043,true,0,tau,14);
   animate(planet,cx,-.682,cz,(o,t)=>{
    const a=t*(.37-.06*n)+n*2.1;o.position.x=cx+7.33*cos(a)*cos(b)+3.81*sin(a)*sin(b);o.position.z=cz-7.33*cos(a)*sin(b)+3.81*sin(a)*cos(b);o.rotation.z=.42
   })
  }
  orb(base,gold,cx,-1.06,cz,1.011);orb(base,cream,cx,-.411,cz,.587);
  for(let i=0;i<8;i++){
   const a=i*PI/4;
   cut(base,sun,cx+1.67*cos(a),-.547,cz+1.67*sin(a),1.48,.113,.38).rotateY(-a)
  }
 }
 const iceBlue=0x8ce1ff;
 function staircase(){
  const q=G();
  for(const [i,r] of [6.6,6.11,5.54,5.33].entries()){
   const y=.59+i*.032;
   disc(q,[plum,brass,night,iris][i],0,4.88,y-1.77,r,.18,36);
   rim(q,i%2?sun:gold,0,4.88,y-1.66,r,r,i===0?.36:.126,false,0,tau,40)
  }
  for(let i=0;i<36;i++){
   const a=i*tau/36;
   plank(q,cream,5.34*cos(a),4.88+5.34*sin(a),-.81,5.91*cos(a),4.88+5.91*sin(a),-.81,.091)
  }
  for(let n=0;n<70;n++){
   const a=random()*tau,r=random()*4.91;
   fork(q,r*cos(a),4.88+r*sin(a),-.82,.052+random()*.12)
  }
  for(let j=0;j<10;j++){
   const y=.21*(10-j),z=-1.09+.26*j;
   box(q,slate,0,y-.127,z,6.17+j*.41,.31,.34);box(q,orchid,0,y,z+.142,6.17+j*.41,.065,.076);
   box(q,wine,0,y-.075,z,3.74+j*.122,.265,.378);
   for(const s of both){
    box(q,sun,s*(1.89+j*.062),y+.051,z,.106,.019,.321);
    box(q,brass,s*(2.94+j*.205),y+.502,z,.19,1.029,.185)
   }
  }
  for(const s of both){
   plank(q,sun,s*2.94,3.16,-1.09,s*4.93,1.14,1.32,.207);
   post(q,s*5.67,.62,3.28,.52);cut(q,cyan,s*5.67,3.69,.62,.42,.71,.42)
  }
  const owner=landmark(q,34,13,12.7,3.1,11.5),wheel=G();
  for(let i=0;i<3;i++){
   const a=G();rim(a,sun,0,0,0,3.63,1.57,.097);a.rotation.z=i*PI/3;wheel.add(a);
   orb(wheel,[pink,foam,white][i],3.63*cos(i*PI/3),3.63*sin(i*PI/3),.061,.278)
  }
  disc(wheel,night,0,0,0,1.73,.36,28);disc(wheel,gold,0,0,.22,1.44,.16,28);
  fork(wheel,0,0,.34,1.42,white);
  animate(wheel,34,5.85,12.69,(m,t,s)=>{m.rotation.z=t*(s.projected?.41:.11)},owner);
  const portal=G();disc(portal,cyan,0,0,0,3.96,.1,36);disc(portal,deep,0,0,.09,3.52,.1,36);
  animate(portal,34,5.85,12.334,(m,t,s)=>{m.visible=s.projected;m.scale.setScalar(.96+.045*sin(2*t))},owner)
 }
 function station(x,lab){
  const g=G(),c=lab?coral:foam;
  box(g,plum,0,.808,1.44,7.95,1.636,1.52);
  for(const y of [.166,1.558])box(g,gold,0,y,1.44,8.17,.201,1.621);
  for(let i=-1;i<=1;i++){
   box(g,brass,i*2.48,.863,2.259,2.295,.891,.16);
   box(g,plum,i*2.48,.863,2.353,2.083,.729,.05);
   fork(g,i*2.48,.863,2.431,.33,sun)
  }
  box(g,lab?plum:night,0,3.075,-2.02,8.51,6.13,.48);
  for(const s of both){
   post(g,s*3.99,-1.651,6.41,.395);
   post(g,s*3.59,1.751,2.09,.29);
   orb(g,c,s*3.59,2.482,1.751,.31,.53,.31)
  }
  box(g,sun,0,6.101,-1.74,8.75,.23,.631);
  if(lab){
   for(let i=-8;i<=8;i++)box(g,abs(i)%2?0x8c183b:0xad2b4a,i*.43,3.121,-1.48,.393,5.71,.21);
   for(let i=-6;i<6;i++)plank(g,ink,i*.56,4.293+i*i*.023,-.69,(i+1)*.56,4.293+(i+1)*(i+1)*.023,-.69,.052);
   for(const k of [-2,-1,0,1,2]){
    const h=3.664+.146*k*k;
    box(g,white,k*1.307,h,-.684,1.041,1.311,.08);box(g,wine,k*1.307,h+.079,-.63,.89,.92,.038);
    fork(g,k*1.307,h+.074,-.57,.38,k?coral:cream);
    box(g,gold,k*1.307,h+.641,-.577,.131,.381,.066)
   }
   box(g,ink,0,1.843,1.51,3.05,.44,1.1);box(g,coral,0,2.07,1.51,2.8,.047,.91);
   for(const s of both){
    tube(g,purple,s*2.32,1.918,1.45,.4,.63,.59);
    tube(g,rose,s*2.32,2.326,1.45,.216,.38);
    tube(g,gold,s*2.32,2.512,1.45,.264,.12)
   }
   const owner=landmark(g,x,15,8.52,5.56,6.38),negative=G();
   box(negative,cream,0,0,0,1.42,1.01,.061);box(negative,night,0,0,.044,1.24,.88,.04);
   for(let i=-3;i<4;i++)box(negative,i%2?coral:iris,i*.15,-.157,.082,.135,.22+random()*.35,.035);
   fork(negative,.19,.21,.143,.152);
   animate(negative,x,2,16.61,(o,t,s,f)=>{
    const h=s.plate?f?.page==='entry'&&f.n===3?ease(f.age/.9):1:0;
    o.rotation.x=(-1+h)*1.5;o.position.y=2.14+h*.77+.035*sin(3*t)
   },owner)
  }else{
   box(g,slate,0,3.75,-1.72,7.08,4.18,.178);
   for(let i=0;i<54;i++)fork(g,(random()-.5)*6.6,2.19+random()*3.21,-1.55,.08+random()*.08);
   fork(g,0,4.03,-1.313,1.6,sun);fork(g,0,4.03,-1.061,.96,white);
   box(g,deep,0,2.232,1.194,2.35,1.127,1.161);disc(g,gold,0,2.423,1.768,.787,.572);
   disc(g,night,0,2.423,2.079,.62,.123);disc(g,cyan,0,2.423,2.182,.42,.12);
   const owner=landmark(g,x,15,8.52,5.56,6.38);
   for(const s of both){
    const reel=G();
    disc(reel,brass,0,0,0,1.047,.46,20);disc(reel,sun,0,0,.23,.94,.042,20);
    for(let i=0;i<6;i++)disc(reel,night,.527*cos(i*PI/3),.527*sin(i*PI/3),.277,.204,.069);
    animate(reel,x+s*1.926,2.769,16.32,(o,t,p)=>{o.rotation.z=t*s*(p.projected?1.21:.48)},owner)
   }
   for(let i=-1;i<2;i++){
    const v=G(),k=[coral,sun,foam][i+1];
    rod(v,k,0,0,0,0,2.99,-2.179,.033,.078);
    animate(v,x,2.72,15.834,(o,t,s)=>{
     o.rotation.z=i*(s.projected?.102:.633)+sin(1.74*t+i)*.11
    },owner)
   }
  }
 }
 function shelves(x,z){
  const g=G();
  box(g,plum,0,1.61,0,14.57,3.24,1.85);
  for(let n=0;n<=3;n++)box(g,n===3?gold:brass,0,.175+n*1.026,0,14.75,.175,2.618);
  for(const s of both){
   for(let j=0;j<3;j++)for(let i=0;i<29;i++){
    const a=(i-14)*.462,h=.52+.319*random(),y=.244+j*1.026;
    mesh(g,matPlane,[wine,purple,slate,tide,coral,gold,fern][Math.floor(random()*7)],a,y+h*.5,s*1.166,.414,h,1);
    if(i%2)mesh(g,matPlane,sun,a,y+.13,s*1.185,.414,.055,1)
   }
   post(g,s*6.97,0,3.64,.42);orb(g,sun,s*6.97,3.867,0,.243,.366,.243)
  }
  landmark(g,x,z,14.81,2.78,4.25)
 }
 function reading(){
  const g=G();
  box(g,brass,0,.762,-.34,8.283,1.544,1.414);box(g,wine,0,1.932,-.93,8.115,2.141,.652);
  for(let j=-5;j<=5;j++){
   box(g,j%2?0xad2f47:0xc54152,j*.716,1.938,-.51,.65,1.87,.38);
   cut(g,gold,j*.716,2.019,-.28,.081,.111,.065)
  }
  box(g,sun,0,3.052,-.859,8.224,.138,.87);
  box(g,plum,0,.638,1.284,7.627,1.26,1.24);box(g,gold,0,1.24,1.284,7.72,.123,1.32);
  orb(g,iris,0,1.8,1.219,.734,.562,.552);tube(g,sun,0,2.245,1.219,.383,.14);orb(g,cream,0,2.415,1.219,.157);
  rod(g,orchid,0,1.73,1.219,1.013,2.137,1.219,.284,.124);
  rim(g,orchid,-.591,1.854,1.219,.438,.336,.119,false,0,tau,12);
  for(const s of both){
   post(g,4.068*s,-.917,3.192,.343);orb(g,sun,4.068*s,3.466,-.917,.268,.402,.268);
   tube(g,white,s*2.13,1.363,1.33,.609,.13);
   tube(g,white,s*2.13,1.624,1.33,.29,.481,1.42);
   tube(g,plum,s*2.13,1.873,1.33,.369,.038);
   rim(g,white,s*2.517,1.644,1.33,.16,.137,.068,false,0,tau,10)
  }
  const owner=landmark(g,34,37.5,8.819,3.989,3.729);
  for(const s of both)for(let j=0;j<4;j++){
   const v=G();orb(v,cream,0,0,0,.06,.08,.06);
   animate(v,34+s*2.13,1.874,38.826,(o,t)=>{
    const f=(t*.492+j*.25)%1;o.position.y=1.897+1.135*f;o.position.x=34+s*2.13+.116*sin(7*f+s);o.scale.setScalar(.68+sin(f*PI)*.566)
   },owner)
  }
 }
 function flower(x){
  const g=G();tube(g,deep,0,.544,0,.83,1.129,1.38);tube(g,gold,0,1.061,0,1.24,.205);
  for(let n=0;n<15;n++){
   const a=n*2.4,h=random()+.79;
   cut(g,n%3?wave:foam,.549*cos(a),1.21+h*.36,.549*sin(a),.311,h*.53,.246).rotateY(-a).rotateZ(-.559);
   if(n%2===0)fork(g,1.031*cos(a),1.158+h*.75,1.031*sin(a),.33,n%4?rose:sun)
  }
  landmark(g,x,42.5,2.766,1.975,2.78)
 }
 function gallery(){
  for(const s of both){
   for(let j=0;j<3;j++)windowBay(cx+s*(11.432+j*9.395),11.031,9.413,11.633);
   for(let j=0;j<3;j++)windowBay(cx+s*32.444,19.6+j*9.395,9.412,11.633,-s*PI/2);
   rail(cx+s*31.51,42,cx+s*24.51,49.5,8);
   rail(cx+s*24.51,49.58,cx+s*3.56,49.58,18);
   for(const z of [20.61,40.221]){
    strip(base,brass,cx+s*18,.029,z,26.72,3.616);
    strip(base,sun,cx+s*18,.037,z,26.72,3.377);
    strip(base,deep,cx+s*18,.042,z,26.72,3.101);
    for(let i=0;i<12;i++){
     const x=cx+s*(6.094+2.182*i);
     strip(base,wave,x,.052,z,1.451,1.451).rotateY(PI/4);
     strip(base,deep,x,.063,z,1.141,1.141).rotateY(PI/4);
     cut(base,foam,x,.078,z,.181,.027,.181)
    }
   }
   for(const z of [25,32])shelves(cx+s*22,z);
   for(const a of [10,24])flower(cx+s*a)
  }
  for(const [z,d] of [[17.01,6.34],[42.572,13.865]]){
   for(const [i,w] of [7.62,7.25,6.918,6.45].entries())strip(base,[brass,sun,plum,wine][i],cx,.041+.01*i,z,w,d);
   for(let k=0;k<d-1;k+=1.43)for(const s of both)cut(base,coral,cx+s*2.854,.074,z-d*.49+k+.63,.174,.039,.375)
  }
  atrium();staircase();station(12,true);station(56,false);reading();exit(34,49.62);
  for(const [j,[x,z]] of [[6,16],[24,13],[45,13],[62,16],[6,35],[22,47],[62,35],[46,47]].entries()){
   const g=G();cut(g,coral,0,0,0,.312,.58,.312);cut(g,sun,0,.036,0,.269,.625,.252);
   rim(g,gold,0,0,0,.513,.512,.056,true,0,tau,10);fork(g,0,.837,0,.188);
   animate(g,x,1,z,(m,t,s)=>{m.visible=!s.stones.includes(j+16);m.rotation.z=.25*sin(2*t+j);m.rotation.y=t*1.72+j;m.position.y=.851+.156*sin(t*2.431+j)})
  }
 }
 // Prismwing's stained glass is built from paired strips of facets, with
 // gold ribs between them. The two pairs hinge separately at the thorax.
 function prismwing(owner){
  const hinges=[],body=G(),wings=[],prune=0x432042,shell=0xffedf1,fur=0xfffbf6,lilac=0xc6a6df,
   rimGold=0xffc74e,lining=0x863364,pearl=0xffe6ac,palette=[0xf03a8b,0xa062ff,0x5bbef8,0x5cf0bf,0xf9e665,0xff9146,0xf45c81];
  function panel(g,c,a,b,d){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...d],3));geo.computeVertexNormals();mesh(g,geo,c,0,0,0)
  }
  function pane(g,c,a,b,d,e){panel(g,c,a,b,e);panel(g,c,b,d,e)}
  function glass(g,sign,small=false){
   // Each cross section runs from the dorsal rim to the trailing edge.
   const shape=small?
    [[0,0,0,0],[.56,.37,.77,-.261],[1.28,.651,1.44,-.504],[1.9,.842,1.962,-.544],[2.47,.898,2.37,-.322],[2.944,.737,2.583,.036],[3.211,.527,2.837,.34],[3.35,.338,3.35,.338]]:
    [[0,0,0,0],[.317,.946,.78,.41],[.712,1.87,1.593,.742],[1.226,2.633,2.31,1.103],[1.924,3.397,2.961,1.535],[2.55,4.064,3.358,2.248],[3.189,4.544,3.582,2.854],[3.69,4.81,3.862,3.681],[4.113,4.787,4.152,4.211],[4.315,4.604,4.312,4.496]];
   function cell(i,u,off=0){
    const [a,b,x,y]=shape[i],k=(a+u*(x-a))*sign;
    return [k,b+u*(y-b),off-.13*abs(k)+.211*sin(PI*u)*sin(PI*i/(shape.length-1))]
   }
   for(let i=1;i<shape.length;i++){
    for(let j=0;j<4;j++){
     const a=j/4,b=a+.25;
     const c=palette[(j===0?i>2?1:0:i+j+(small?3:0))%palette.length];
     pane(g,c,cell(i-1,a),cell(i,a),cell(i,b),cell(i-1,b));
     if(j>0)plank(g,lining,...cell(i-1,a),...cell(i,a),.026);
     if(j===1)plank(g,rimGold,...cell(i-1,a,.016),...cell(i,a,.016),.034);
     if(j>0)plank(g,prune,...cell(i,a),...cell(i,b),.027)
    }
    for(const k of [0,1]){
     const b=cell(i,k),a=cell(i-1,k);
     plank(g,prune,...a,...b,k?.099:.153);
     plank(g,pearl,...cell(i-1,k,.05),...cell(i,k,.05),k?.073:.137);
     plank(g,rimGold,...cell(i-1,k,.113),...cell(i,k,.113),k?.034:.041)
    }
   }
   if(!small){
    const x=sign*2.411,y=2.77;
    disc(g,lining,x,y,-.114,.695,.134,20);disc(g,pearl,x,y,-.023,.641,.123,20);
    disc(g,purple,x,y,.061,.477,.06,20);fork(g,x,y,.147,.44,sun);
    rod(g,pearl,sign*.145,.291,.103,sign*1.712,2.723,.106,.143,.012);
    rod(g,pink,sign*.155,.303,.189,sign*1.692,2.675,.146,.096,.008)
   }
  }
  function plume(g,a,b,length,scale=1){
   let prev=null;
   const [x,y,z]=a,[u,v,w]=b;
   for(let i=0;i<=length;i++){
    const f=i/length,r=sin(f*PI)*scale;
    const X=x+f*(u-x)+.087*sin(f*tau),Y=y+f*(v-y),Z=z+f*(w-z);
    const L=[X-r,Y+.46*r,Z],C=[X,Y,Z+.088*r],R=[X+r,Y-.46*r,Z];
    if(prev){
     const [l,c,h]=prev,col=palette[(length-i)%7];
     pane(g,col,l,L,C,c);pane(g,palette[(length-i+1)%7],c,C,R,h);
     for(const [j,k] of [[l,L],[h,R],[c,C],[L,C],[C,R]])plank(g,prune,...j,...k,.026)
    }
    prev=[L,C,R]
   }
  }
  orb(body,prune,0,0,-.253,.783,.688,1.274);
  orb(body,lilac,0,.017,-.192,.786,.69,1.141);
  for(let i=0;i<6;i++){
   const h=.607-i*.069,z=-.974-i*.372;
   orb(body,prune,0,.091*i,z,h+.024,h+.03,.561);
   orb(body,i%2?lilac:shell,0,.091*i+.02,z-.099,h,h,.56)
  }
  rod(body,lining,0,.441,-3.131,.062,.605,-3.821,.182,.069);
  rod(body,rimGold,.062,.605,-3.821,.276,.573,-4.281,.08,.061);
  const tail=G();plume(tail,[0,0,0],[1.377,.537,-.85],7,.372);tail.rotation.y=1.11;tail.position.set(.275,.58,-4.281);body.add(tail);
  function tuft(x,y,z,a,b,d,r){
   rod(body,prune,x,y,z,a,b,d,r,.018,6);
   rod(body,shell,x,y+.025,z+.034,a,b+.043,d+.014,r*.946,.011,6)
  }
  for(const k of both){
   // Three jointed feet on each side of the abdomen.
   for(let j=0;j<3;j++){
    const a=[k*.316,-.181,.422-j*.689],b=[k*(.873+j*.113),-.452,1.02-j*1.309],
     c=[k*(1.011+j*.145),-1.111,1.403-j*1.513],d=[k*(1.14+j*.142),-1.546,1.738-j*1.764];
    rod(body,prune,...a,...b,.231,.111);rod(body,lilac,a[0],a[1]+.049,a[2]+.061,b[0],b[1]+.043,b[2]+.027,.197,.105);
    rod(body,rimGold,...b,...c,.111,.053);rod(body,lining,...c,...d,.071,.046);
    rod(body,rimGold,...d,d[0]+k*.142,d[1]-.029,d[2]+.132,.061,.011)
   }
   for(let i=0;i<4;i++){
    const h=.501-i*.24;
    tuft(k*.394,h,.244,k*(1.237-.173*i),h+.22-i*.251,-.616,.424-i*.023);
    tuft(k*.295,h,.738,k*(.972-.131*i),h-.248-i*.134,.267,.335-i*.019)
   }
   const upper=G(),lower=G();glass(upper,k);glass(lower,k,true);
   for(const [m,low] of [[upper,false],[lower,true]]){
    const o=batch(m);o.position.set(k*.398,low?.063:.24,low?-.63:-.382);hinges.push([o,k,low])
   }
  }
  orb(body,fur,0,.246,.503,.787,.681,.72);
  for(let i=-1;i<=1;i++)tuft(i*.283,.122,.908,i*.392,-.76+abs(i)*.18,1.19,.286);
  cut(body,rimGold,0,-.26,1.239,.184,.342,.085);
  orb(body,prune,0,.558,1.196,.672,.461,.562);orb(body,fur,0,.577,1.248,.666,.457,.562);
  cut(body,prune,0,.411,1.834,.128,.058,.061);
  cut(body,rimGold,0,.814,1.726,.101,.167,.057);
  for(const k of both){
   tuft(k*.372,.629,1.222,k*.762,1.326,.432,.221);
   orb(body,prune,k*.362,.602,1.642,.217,.129,.101).rotateZ(k*.538);
   orb(body,0xa22889,k*.371,.596,1.697,.156,.091,.081).rotateZ(k*.51);
   orb(body,ink,k*.37,.593,1.739,.069,.083,.047);
   orb(body,white,k*.383,.641,1.785,.031);
   rod(body,prune,k*.152,.723,1.821,k*.667,.91,1.11,.057,.048);
   rod(body,rimGold,k*.139,.759,1.804,k*.702,.959,1.067,.066,.038);
   rod(body,rimGold,k*.702,.959,1.067,k*.962,1.224,.706,.048,.006);
   rod(body,lining,k*.174,.861,1.516,k*.404,1.346,1.778,.039,.028);
   plume(body,[k*.404,1.346,1.778],[k*1.096,2.876,1.517],7,.248)
  }
  const m=batch(body);dynamic.add(m);
  for(const [o,k,low] of hinges){
   dynamic.add(o);wings.push({o,k,low,p:o.position.clone()})
  }
  m.scale.setScalar(.858);
  effects.push((t,s,f)=>{
   m.visible=(!owner||owner.visible)&&(!s.won||f?.page==='guardian');
   m.position.set(13,3.052+.159*sin(t*2.71),10.853);m.rotation.set(.035*sin(t*3),-.565+.132*sin(t*.678),.044*sin(t*1.036));
   for(const {o,k,low,p} of wings){
    o.visible=m.visible;if(!m.visible)continue;
    o.scale.copy(m.scale);o.position.copy(p).multiply(m.scale).applyQuaternion(m.quaternion).add(m.position);
    o.quaternion.copy(m.quaternion);
    const beat=sin(t*3.643+(low?.64:0));
    o.rotateY(k*((low?.693:.53)+.386*beat));o.rotateZ(k*((low?.038:-.178)-.051*beat))
   }
  })
 }
 function dome(){
  for(const s of both){
   windowBay(13+4.971*s,5.61,9.989,13.05);
   windowBay(13+10.56*s,15.81,10.429,13.05,-s*PI/2);
   rail(13+s*8.61,13,13+s*8.61,19,6);
   rail(13+s*8.61,19,13+s*7.58,20.57,2);
   rail(13+s*7.58,20.572,13+s*3.62,20.572,4);
   rail(13+s*3.62,20.572,13+s*3.62,22.5,2);
   post(base,13+s*8.241,10.594,8.11,.571);cut(base,foam,13+s*8.241,8.312,10.594,.337,.827,.337)
  }
  for(const [i,r] of [6.92,6.69,6.51,6.18,5.971,5.72].entries())floor(base,[night,brass,sun,deep,azure,night][i],13,.01*i,16.53,r,r*.596,48);
  for(let i=0;i<8;i++){
   const a=i*PI/4,b=a+3*PI/4;
   plank(base,gold,13+4.771*cos(a),.065,16.53+2.873*sin(a),13+4.771*cos(b),.065,16.53+2.873*sin(b),.058);
   floor(base,foam,13+4.771*cos(a),.085,16.53+2.873*sin(a),.241,.18,8)
  }
  for(let i=0;i<34;i++){
   const a=i*tau/34;
   plank(base,gold,13+5.464*cos(a),.065,16.53+3.291*sin(a),13+5.97*cos(a),.065,16.53+3.59*sin(a),.066)
  }
  exit(13,22.62);
  const mount=G();
  for(let i=0;i<7;i++)tube(mount,[night,brass,gold,slate,night,gold,cyan][i],0,.094+i*.143,.272,3.451-.092*i,.153,1,24).scale.z=2.147-.07*i;
  for(let i=0;i<4;i++){
   const r=5.572-.235*i;
   rim(mount,[plum,brass,sun,night][i],0,4.654,-1.68,r,r,.251);
  }
  for(let i=0;i<24;i++){
   const a=i*tau/24;
   fork(mount,5.131*cos(a),4.654+5.131*sin(a),-1.489,i%3?.135:.341,i%3?sun:foam)
  }
  disc(mount,night,0,4.654,-1.767,4.854,.06,36);
  for(let i=0;i<82;i++){
   const a=i*2.42,r=random()*4.712;
   cut(mount,i%2?foam:cream,r*cos(a),4.654+r*sin(a),-1.554,.041,.087,.04)
  }
  const owner=landmark(mount,13,10,7.89,4.384,10.48);
  for(const k of both)for(let n=0;n<2;n++){
   const wheel=G(),r=n?.943:1.721;
   rim(wheel,brass,0,0,0,r,r,.274,false,0,tau,24);
   rim(wheel,gold,0,0,.146,r,r,.061,false,0,tau,24);
   for(let i=0;i<14;i++){
    const a=i*tau/14;
    box(wheel,gold,cos(a)*(r+.182),sin(a)*(r+.182),0,.248,.245,.241).rotateZ(a);
    if(i%2)plank(wheel,brass,0,0,0,r*cos(a),r*sin(a),0,.155)
   }
   disc(wheel,sun,0,0,0,.333,.389);
   animate(wheel,13+k*(n?7.39:4.446),n?1.184:2.429,9.31,(m,t)=>{m.rotation.z=t*k*(n?-.427:.236)},owner)
  }
  const glass=G();
  cut(glass,cyan,0,0,0,1.581,2.291,1.581);cut(glass,azure,0,0,0,1.96,1.836,1.216).rotateY(.894);
  for(let i=0;i<4;i++){
   const a=i*PI/2;
   fork(glass,1.421*cos(a),0,1.421*sin(a),.743,white)
  }
  animate(glass,13,3.818,10.454,(m,t,s,f)=>{
   m.visible=s.won&&f?.page!=='guardian';m.rotation.y=t*.73;m.position.y=3.862+.162*sin(t*2.452)
  },owner);
  for(let i=0;i<3;i++){
   const v=G(),r=4.414-.44*i;
   rim(v,[gold,rose,foam][i],0,0,0,r,r,.057);
   orb(v,[coral,iris,cyan][i],r,0,0,.373);fork(v,r-.07,.12,.351,.313);
   animate(v,13,4.37,8.908,(m,t)=>{m.rotation.z=t*.629+i*tau/3;m.rotation.x=.273*sin(.477*t+i)},owner)
  }
  prismwing(owner)
 }
 tiles();cosmos();if(gal)gallery();else dome();
 return (t,progress,cam,film)=>{
  for(const update of effects)update(t,progress.star,film)
 }
};
;

// star-tracks.js
// A wild trail, and a ride on a shooting star between discovered fragments.
window.makeStarTracks=function(base,{batch,dynamic,look,world,landmark},id){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x262351,sea=0xbc639f,teal=0x403a90,mint=0x76fbea,rose=0xfa83c6,lemon=0xffd857,pale=0xfff9bc,brass=0xe09235;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const tracks=isleTracks.filter(o=>o.area===id),wild=[];
 for(const {x,y:z} of tracks){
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
 const sled=group(),deck=group(),tails=[];
 for(let j=0;j<10;j++){
  const a=j*PI/5;
  const rim=mesh(deck,gem,j%2?brass:lemon,.489*sin(a),0,.49*cos(a),.32,.152,j%2?.284:.683);
  rim.rotation.y=a
 }
 disk(deck,ink,0,.057,0,.548,.165);disk(deck,mint,0,.15,0,.507,.062);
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
  const ride=film?.ride;
  sled.visible=!!ride;if(!ride)return;
  if(!seeker||skin!==look()){
   if(seeker)sled.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);sled.add(seeker);seeker.scale.multiplyScalar(.92)
  }
  sled.position.set(ride.x,ride.y+.196,ride.z);sled.rotation.order='YXZ';sled.rotation.y=-ride.yaw;
  sled.rotation.z=.196*sin(ride.k*2*PI);sled.rotation.x=.125*cos(ride.k*PI);body.rotation.y=ride.k*PI*4;
  seeker.position.set(0,.176,0);seeker.userData.animate?.(t,0,t*3);
  tails.forEach((m,i)=>{
   const f=(ride.k*4.23+i*.31)%1;
   m.position.set((i%2?1:-1)*(.254+f*.57),.24*sin(t*4+i)+.137*f,.71+f*4.6);
   m.scale.set(.075,.086,.78*(1-f))
  })
 }
};
;

// trench-land3.js
// Pearl Trench. Reuse the exact shelf, rail and path fields that define movement.
window.makeTrenchLand=function(base,helper){
 'use strict';
 const {world,dynamic}=helper,T=window.THREE,{W,H,bed,walk,rail,blocked,at:field,sites,docks,roadY:route}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.009;
 let seed=481565;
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
 const ink=0x11183b,navy=0x193367,aqua=0x36bfc9,mint=0x69ffec,pearl=0xdffff3,
  gold=0xffba52,bronze=0x954833,coral=0xff6380,red=0xd72a54,pink=0xffb2b4,lilac=0xb699ff;
 const reefs=[
  [0x17698b,0x218ca7,0x32b8b5,0x6ad4af],[0x553588,0x80529a,0xb561a2,0xf78da6],
  [0x1f5079,0x2f7692,0x579f99,0x8fd6bc],[0x126d92,0x228ea4,0x4fc4c1,0x71efce],
  [0x4e305f,0x963f55,0xbb554d,0xfc9949],[0x282959,0x474689,0x7167bc,0xb188f2],
  [0x1b4d75,0x226d90,0x2f9ea0,0x52dcb8],[0x283770,0x344693,0x586ecb,0x83c9f4],
  [0x1a3969,0x285589,0x569ab2,0x99ddca]
 ];
 const zone=x=>min(8,max(0,floor((x+3)/24)));
 const idx=(x,z)=>field(8+x*16,12+z*16);
 const safe=(x,z,r)=>{
  for(let a=floor(x-r);a<=x+r;a++)for(let b=floor(z-r);b<=z+r;b++)
   if(!blocked.has(a+','+b)&&hypot(a-x,b-z)<r)return false;
  return true
 };
 const reserved=(x,z)=>sites.some(([a,b])=>abs(a-x)<5.25&&abs(b-z+2)<6.7)||docks.some(([a,b])=>abs(a-x)<3.25&&abs(b-z+1)<3.81)
   ||z<22&&[58,202].some(a=>abs(x-a)<6.1)||x<7&&abs(z-55)<6||x>208&&abs(z-59)<6;
 function shelf(m,pts,pal){
  if(!pts.some(p=>p[2]>0))return;
  const all=pts.every(p=>p[2]>0),rim=all?pts:clip(pts,2,true);
  const depth=pts.reduce((v,p)=>v+p[2],0)/pts.length;
  surface(m,pal[depth<4?3:depth<11?2:1+floor(random()*2)],rim);
  if(!all){
   const edges=rim.filter(p=>p[2]===0);
   if(edges.length===2){
    const [a,b]=edges;
    const lip=(h,k)=>quad(m,k,at(a,h[0]),at(b,h[0]),at(b,h[1]),at(a,h[1]));
    lip([Y,-.23],pal[1]);lip([-.23,-1.41],pal[0]);
    lip([-1.41,-11.9],choice([0x132451,0x152658,0x1b3464]))
   }
  }
  if(rim.every(p=>p[3]<0))return;
  const h=rim.every(p=>p[3]>0)?rim:clip(rim,3,true);
  if(h.length>2)surface(m,choice([0xb7dbc4,0xa4d3c2,0xa5d0c4,0xaad7c5]),h,.013)
 }
 for(let z=0;z<H-1;z++){
  for(let x=0;x<W-1;x++){
   const p=(u,v)=>{
    const n=idx(u,v);
    return [u,v,bed[n]+.01,walk[n]+.01]
   };
   const a=p(x,z),b=p(x,z+1),c=p(x+1,z+1),d=p(x+1,z);
   if(max(a[2],b[2],c[2],d[2])<0)continue;
   const col=reefs[zone(x)],m=tile(x,z);
   if(min(a[2],b[2],c[2],d[2])>0)shelf(m,[a,b,c,d],col);
   else{
    const e=p(x+.5,z+.5);
    shelf(m,[a,b,e],col);shelf(m,[b,c,e],col);shelf(m,[c,d,e],col);shelf(m,[d,a,e],col)
   }
   const q=a[2],r=a[3],f=rail[idx(x,z)];
   if(q>8&&f<-4&&random()<.23){
    const k=r>4?choice([pearl,0x69afb3,0xeef6c8]):col[3];
    if(r>4||r<-5)for(let i=0;i<2;i++)disk(m,k,x+random()*.51,.018+i*.001,z+.54*random(),.043+random()*.115,.045,4)
   }
  }
 }
 // The main line carries a red electric core, between plates riveted into brass ribs.
 const centre=x=>56+5*sin((x-6)*PI/48);
 function pl(x,v,h=.032){return [x,h,centre(x)+v]}
 const jumps=[];
 for(let x=2;x<214;x++){
  const m=tile(x,centre(x));
  const strip=(a,b,c,h=.036,s=0,e=1)=>quad(m,c,pl(x+s,a,h),pl(x+s,b,h),pl(x+e,b,h),pl(x+e,a,h));
  strip(-2.95,2.95,ink,.027);
  for(const side of both){
   strip(.05*side,2.39*side,choice([0x365e8d,0x3e6795,0x336292]),.03,.01,.99);
   strip(2.4*side,2.88*side,0x23446b,.031);
   strip(2.5*side,2.62*side,aqua);
   strip(2.79*side,2.88*side,gold);
   strip(.24*side,.31*side,gold);
   if(x%2===1){
    strip(.38*side,2.31*side,0x82a1ab,.033,.912,.98);
    for(const k of [1,2])disk(m,pearl,...pl(x+.77,side*k,.041),.057,.074,4)
   }
   const d=idx(x,round(centre(x))+side*3);
   const border=h=>quad(m,h<-.6?ink:bronze,pl(x,side*2.95,h),pl(x+1,side*2.95,h),pl(x+1,side*2.95,h-.38),pl(x,side*2.95,h-.38));
   border(.027);border(-.35);border(-.73);
   if(walk[d]>-1){
    if(!jumps.some(([a,s])=>x-a<4&&side===s)){
     jumps.push([x,side]);
     for(const f of both){
      const start=pl(x+.5,side*2.1,.041),end=pl(x+.5+f*.447,side*1.582,.041);
      girder(m,start,end,.085,mint,mint,.015)
     }
    }
   }else if(bed[d]<-5&&x%4===2&&!reserved(x,centre(x))&&abs((x+6)%24-1)>3){
    const [a,,z]=pl(x+.5,side*2.73);
    if(safe(a,z,.654)){
     const y=side===1?.59:1.01;
     rod(m,ink,a,-1.51,z,.169,1.51+y);
     rod(m,gold,a,y-.163,z,.241,.152);
     rod(m,mint,a,y,z,.15,.223);mound(m,pearl,a,y+.223,z,.149,.098,.149)
    }
   }
  }
  strip(-.257,.257,ink,.038);strip(-.134,.134,red,.041);strip(-.072,.072,coral,.044);
  if(x%5===3)strip(-.266,.266,pink,.046,.311,.446)
 }
 const flowers=[[0xd53862,coral,0xffccac],[0x3455be,0x57efed,pearl],[0x783faa,0xc46bdf,0xffb7ff],[0xb74b4a,0xff8947,0xffed89]];
 // Reef antlers, sponges and ribbons of kelp along the lip of the chasm.
 function bloom(m,x,z,h,id,j){
  const pal=reefs[id],sg=random()>.5?1:-1;
  const [dark,root,tip]=flowers[id===4?3:id===5?2:floor(4*random())];
  if(j===0){
   const pt=(u,v)=>[x+.637*sg*h*u,v*h,z+.102*v];
   for(const side of both){
    for(let i=0;i<2;i++){
     const a=(.384+i*.538)*side,b=(.613-i*.299);
     const start=pt(0,b-.17),elbow=pt(a,b),end=pt(a+.137*side,b+.235);
     girder(m,start,elbow,.062*h,dark,root);girder(m,elbow,end,.047*h,root,tip);
     mound(m,tip,...end,.057*h,.073*h,.063*h,4)
    }
   }
   girder(m,pt(0,0),pt(0,.89),.083*h,dark,root);
   girder(m,pt(0,.81),pt(.078,1),.067*h,tip)
  }else if(j===1){
   for(let k=0;k<3;k++){
    const h0=h*(.33+random()*.59),u=x+.54*h*(random()-.5),v=z+.49*h*(random()-.5);
    rod(m,dark,u,0,v,.092*h,h0,.16*h,6);
    rod(m,root,u,h0,v,.186*h,.084*h,.157*h,6);
    disk(m,ink,u,h0+.084*h+.003,v,.105*h,.105*h,6);
    disk(m,tip,u,h0+.084*h+.006,v,.039*h,.036*h,5)
   }
  }else if(j===2){
   for(let i=0;i<5;i++){
    const k=sg*(i-2)*.227,v=h*(1-abs(k)*.816);
    const a=(y,d)=>[x+h*(k*y+.042*sin(y*6+i)+d),.011+v*y,z+.136*sin(i)];
    quad(m,0x126b7f,a(0,-.04),a(.62,-.105),a(.62,.096),a(0,.047));
    tri(m,i%2?0x25c5b0:0x3d9e91,a(.62,-.105),a(1,.02),a(.62,.096))
   }
  }else{
   for(let i=0;i<3;i++){
    const u=x+.72*h*(random()-.5),v=z+.55*h*(random()-.5),a=.13*h+random()*.16;
    mound(m,choice([pal[0],pal[1],navy]),u,0,v,a,h*(.18+.269*random()),a,5,.085*sg)
   }
  }
 }
 for(let z=2;z<H-2;z++)for(let x=1;x<W-2;x++){
  const n=idx(x,z);
  if(bed[n]<0||bed[n]>12||rail[n]>-11||walk[n]>-4||random()>.45||reserved(x,z))continue;
  const m=tile(x,z),id=zone(x),h=.419+random()*.951;
  const k=floor(random()*4);
  if(!safe(x,z,.39+h*(k===0?.777:.589)))continue;
  bloom(m,x,z,h,id,k);
 }
 // Narrow distant basalt chimneys and the shelf's vertical glass reefs.
 for(let j=0;j<1500;j++){
  const x=floor(random()*221)-4,z=floor(random()*116)-2;
  if(x<1||z<1||z>=H-2||x>=W-3||reserved(x,z))continue;
  const k=idx(x,z);
  if(bed[k]>-25||rail[k]>-29||!safe(x,z,2.44))continue;
  const id=zone(x),m=tile(x,z),r=.425+random()*1.135,y=random()*3.27-2.26;
  rod(m,choice([ink,0x163361,0x122856]),x,-11.75,z,r*1.483,11.75+y,r,6);
  mound(m,reefs[id][0],x,y,z,r,.28+r*.35,r,6);
  if(y>0&&j%2===0){
   m.offset=[x,y+.31,z];bloom(m,0,0,.975,id,floor(random()*3));m.offset=null
  }
 }
 const vault=sheet(),skyTones=[0x071832,0x092446,0x10335c,0x134877,0x115488,0x116597,0x147ca8,0x1889b3,0x259fc4,0x42b8d2,0x73dbe4,0x9bf7eb];
 const rim=(a,y,r=38)=>[sin(a)*r,y,cos(a)*r];
 // Blue light filtering down from a pool overhead. A second bank of shafts
 // gives the ceiling depth even when the player is looking down the slope.
 for(let j=0;j<72;j++){
  const a=j*tau/72,b=(j+1)*tau/72;
  const ys=[-85,-25,-13,-7,-1,2.3,4.5,6,8,11.4,15.5,22,80];
  for(let k=0;k<skyTones.length;k++){
   const y=i=>ys[i]+(i<5?0:.36*sin(a*6)+.29*sin(a*13));
   const q=i=>ys[i]+(i<5?0:.36*sin(b*6)+.29*sin(b*13));
   quad(vault,skyTones[k],rim(a,y(k)),rim(b,q(k)),rim(b,q(k+1)),rim(a,y(k+1)))
  }
  if(j%2===1)continue;
  const w=.0015+random()*.032,strength=random();
  for(let k=3;k<11;k++){
   const y=ys[k]*.935,v=ys[k+1]*.935;
   const pt=(x,h)=>rim(x+h*.008,h,35.53);
   quad(vault,skyTones[min(11,k+(strength>.58?2:1))],pt(a-w,y),pt(a+w,y),pt(a+w,v),pt(a-w,v))
  }
  for(let k=0;k<6;k++){
   const v=11+14*random(),u=a+.066*random(),h=.002+random()*.042;
   quad(vault,0xa2fffd,rim(u,v,35),rim(u+h,v+.132,35),rim(u+h*.86,v+.206,35),rim(u+.004,v+.166,35))
  }
 }
 for(let j=0;j<140;j++){
  const a=random()*tau,w=.013+.086*random(),y=-.46+6.34*random()**4;
  const pt=(x,v)=>rim(x,v,27+3*cos(a*22));
  const c=choice([0x123a6b,0x123c69,0x13426f]);
  quad(vault,c,pt(a-w,-32),pt(a-.69*w,y-.86),pt(a+.65*w,y-.47),pt(a+w,-32));
  tri(vault,c,pt(a-.69*w,y-.86),pt(a,y),pt(a+.65*w,y-.47))
 }
 const sky=shape([vault],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});dynamic.add(sky);
 const abyss=sheet();
 for(let x=-60;x<276;x+=12)for(let z=-60;z<172;z+=12){
  const v=(u,w)=>[u,-11.21+.52*cos(u+w),w];
  quad(abyss,choice([0x0a183d,0x0c2450,0x0e2957]),v(x,z),v(x,z+12),v(x+12,z+12),v(x+12,z))
 }
 const floorMesh=shape([abyss]);dynamic.add(floorMesh);
 // A handful of shoals share a vertex stream. Their tails wag independently.
 const sea=sheet(),shoals=[],drift=[],pulses=[];
 for(let i=0;i<9;i++)for(let j=0;j<3;j++){
  const tint=[gold,coral,mint,lilac][(i+j)%4],px=12+24*i,pz=[24,centre(px),86][j]+choice(both)*4;
  const group=[];
  for(let f=0;f<6;f++){
   group.push({start:sea.v.length,x:random()*3-1.5,y:random()*1.45,z:random()*2.75,s:.51+random()*.45});
   const a=[0,0,0];
   for(const c of [tint,pearl,tint,pearl,tint])tri(sea,c,a,a,a)
  }
  shoals.push({px,pz,group,angle:random()*tau})
 }
 for(let i=0;i<504;i++){
  const index=sea.v.length,s=.011+random()**3*.052;
  drift.push({index,x:random()*38,y:random()*16,z:random()*38,s});
  quad(sea,choice([0x84dfe6,0x89dded,pearl,mint]),[-s,0,0],[0,s,0],[s,0,0],[0,-s,0])
 }
 for(let i=0;i<19;i++){
  pulses.push(sea.v.length);
  const a=[0,0,0];tri(sea,0xffedb3,a,a,a);tri(sea,0xff8973,a,a,a)
 }
 const life=shape([sea],true),pos=life.geometry.attributes.position;
 life.frustumCulled=false;dynamic.add(life);
 const v=pos.array;
 function current(t,cam){
  const eye=cam.position;
  // Six small fish in each pod along an elliptical current.
  for(const {px,pz,group,angle} of shoals){
   const a=t*.24+angle,dx=-sin(a),dz=cos(a)*.67,l=hypot(dx,dz),u=dx/l,w=dz/l;
   for(const f of group){
    const h=sin(a*21+f.x*6),s=f.s;
    const x=px+cos(a)*6+u*f.x+w*f.z,z=pz+sin(a)*4+w*f.x-u*f.z,y=3.78+f.y+.42*cos(a*3+f.x);
    const near=max(0,min(1,(hypot(x-eye.x,z-eye.z)-5)*.3))*s;
    let i=f.start;
    function vertex(p,q,r=0){
     v[i++]=x+near*(p*u+r*w);v[i++]=y+q*near;v[i++]=z+near*(p*w-r*u)
    }
    for(const b of both){
     vertex(.39,0);vertex(.022,.171);vertex(-.286,0,b*.039);
     vertex(.39,0);vertex(.022,-.155);vertex(-.286,0,b*.039)
    }
    vertex(-.268,0);vertex(-.51,.17,.16*h);vertex(-.51,-.16,.16*h)
   }
  }
  // Keep the drifting dots anchored in the sea as the camera follows the Seeker.
  const right=cam.matrixWorld.elements,repeat=(x,n)=>x-n*round(x/n);
  for(const f of drift){
   const {x,y,z,s}=f,dx=repeat(x+.56*sin(.62*t+y)-eye.x,38),dz=repeat(z-eye.z,38),h=repeat(y+t*(.27+6*s)-eye.y,16);
   const r=s*max(0,min(1,(dx*dx+dz*dz-5)*.042,(19-max(abs(dx),abs(dz)))*.331));
   let i=f.index;
   function vertex(p,q){
    v[i++]=eye.x+dx+p*r*right[0];v[i++]=eye.y+h+r*q;v[i++]=eye.z+dz+p*r*right[2]
   }
   vertex(-1,0);vertex(0,1);vertex(1,0);vertex(-1,0);vertex(1,0);vertex(0,-1)
  }
  for(let k=0;k<pulses.length;k++){
   const x=2.39+(k*211/19+t*3.25)%211;let i=pulses[k];
   function vertex(u,d){v[i++]=x+u;v[i++]=.055;v[i++]=centre(x+u)+d}
   vertex(.285,0);vertex(0,.124);vertex(0,-.124);
   vertex(-.36,0);vertex(0,.124);vertex(0,-.124)
  }
  pos.needsUpdate=true
 }
 // A transparent-looking striped bell with luminous tentacles in each gap.
 const medusae=[];
 for(let i=0;i<8;i++){
  for(const b of both){
   const m=sheet(),x=20+i*24,z=centre(x)+b*(7+.5*random()),color=i%2?pink:lilac;
   rod(m,color,0,0,0,.709,.435,.554,10);mound(m,pearl,0,.435,0,.558,.243,.558,10);
   rod(m,mint,0,-.062,0,.718,.076,.721,10);
   for(let j=0;j<7;j++){
    const a=tau*j/7,u=sin(a),w=cos(a);
    const k=[.38*u,-.84,.38*w];
    girder(m,[u*.56,0,w*.56],k,.025,j%2?color:mint);
    girder(m,k,[.34*u+.25,-1.16-random()*.52,w*.49],.023,j%2?pearl:color)
   }
   const bell=shape([m],true);dynamic.add(bell);
   medusae.push({x,z,bell,h:3+random()*1.65})
  }
 }
 function animate(t,cam,p,film){
  sky.position.copy(cam.position);
  // Pull the distant ridge behind the towers in the wide Undersea view.
  sky.scale.setScalar(film?.page==='secret'||film?.page==='gate'?2.46:1);
  current(t,cam);
  for(const {x,z,bell,h} of medusae){
   const a=t*1.7+z;
   bell.position.set(x+sin(.32*a),h+sin(a)*.39,z+cos(.46*a));
   const d=bell.position.distanceTo(cam.position);
   bell.visible=d>5&&d<38;
   const s=min(1,max(0,(d-5)/4));
   bell.scale.set(s*(1+.18*cos(a)),s*(1-.097*cos(a)),s*(1+.18*cos(a)));
   bell.rotation.z=.15*cos(.5*a)
  }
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
  const chunk=new T.Mesh(geo,mat);chunk.name='Trench';dynamic.add(chunk);return chunk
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
    const show=d<(39+s.radius)**2&&frustum.intersectsSphere(s);
    if(show&&!part.mesh)part.mesh=buildSection(part);
    if(!part.mesh)continue;
    part.mesh.visible=show;
    if(d>(62+s.radius)**2){
     dynamic.remove(part.mesh);part.mesh.geometry.dispose();part.mesh=null
    }
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film)
 }
};
;

// trench-props.js
window.makeTrenchProps=function(base,helper){
 'use strict';
 const {batch,dynamic,landmark,world}=helper;
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x151831,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  ice=0x83f4e7;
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
  updates.push((t,p,cam,film,world)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<(x===242?69:46)&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film,world)
  });
  return m
 }
 const rose=0xc73267,blush=0xff9db3,pink=0xff5f97,navy=0x272452,blue=0x414d9d,amethyst=0x815cb1,iris=0x8b96e9,opal=0xdedaff,
  aqua=0x4afffb,grape=0x552e6e,marine=0x147692;
 const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 const result=(f,i)=>f?.page==='entry'&&f.n===i;
 const after=(p,f,i,d=1)=>p.step>i?result(f,i)?ease(f.age/d):1:0;
 function star(g,x,y,z,r,c=gold){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   gem(g,c,x+.4*r*sin(a),y+.4*r*cos(a),z,r*.325,r*.66,r*.33).rotateZ(-a)
  }
  orb(g,sun,x,y,z+.07*r,.359*r)
 }
 function hoop(g,c,x,y,z,r,d=.068,b=1,n=24){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const ring=new T.Mesh(new T.TorusGeometry(r,d,5,n),mats.get(c));
  ring.position.set(x,y,z);ring.scale.y=b;g.add(ring);return ring
 }
 // All station cradles fit the five-tile hollow behind the control tile.
 // The same fittings turn up in the escape pods and recovery tubes.
 const rust=0xb34734,red=0xf23b34,teal=0x08767d,cyan=0x19d4ef,kelp=0x085371,
  mint=0x64ffd9,frost=0xa3edff,steel=0x497798,moon=0xbecbff,slate=0x30426a,heat=0xff7635;
 function pedestal(g,s=1){
  for(const [h,r,d,c] of [[.086,2.34,.226,ink],[.201,2.32,.128,steel],[.305,2.17,.11,gold],[.399,2.06,.1,slate]]){
   tube(g,c,0,h,0,r*s,d,1,12).scale.z=r*s*.87
  }
  for(let j=-2;j<=2;j++)box(g,mint,j*.273*s,.197,(2.012-.027*abs(j))*s,.108*s,.085,.026)
 }
 function pylon(g,x,z,h,c){
  tube(g,kelp,x,h*.48,z,.161,h,1,6);
  for(const y of [.53,h])tube(g,gold,x,y,z,.226,.139,1,6);
  gem(g,c,x,h+.21,z,.177,.29,.177)
 }
 function lamp(g,x,y,z,r,c){
  disc(g,ink,x,y,z,r*1.14,r*.29);disc(g,honey,x,y,z+.136*r,r,.14*r);
  disc(g,c,x,y,z+.21*r,r*.793,.126*r);
  orb(g,ivory,x-.235*r,y+.324*r,z+.325*r,.194*r,.119*r,.047*r)
 }
 function wheel(g,x,y,z,r,c,n=8){
  hoop(g,c,x,y,z,r*.815,.092*r,1,16);
  for(let j=0;j<n;j++){
   const a=j*tau/n;
   beam(g,c,x,y,z,x+r*sin(a),y+r*cos(a),z,.093*r);
   orb(g,sun,x+r*sin(a),y+r*cos(a),z,.12*r)
  }
  disc(g,ink,x,y,z,.242*r,.29*r);disc(g,ivory,x,y,z+.16*r,.122*r,.083*r)
 }
 function bell(g,x,y,z,r,c,band){
  orb(g,c,x,y+.17*r,z,.968*r,.883*r,.961*r);
  tube(g,c,x,y-.239*r,z,1.112*r,.922*r,.824,12);
  tube(g,c,x,y-.78*r,z,1.318*r,.306*r,.831,12);
  tube(g,band,x,y-.964*r,z,1.36*r,.161*r,1,12);
  tube(g,shade,x,y-1.051*r,z,1.261*r,.073*r,1,12);
  orb(g,band,x,y-1.136*r,z,.267*r);
  tube(g,band,x,y+.932*r,z,.36*r,.175*r,1,8)
 }
 function fan(g,x,z,k,c,xs){
  const p=group(g,x,.394,z);
  p.scale.set(k*xs,xs,xs);p.rotation.y=k*.119;
  for(let i=0;i<6;i++){
   const f=i/5,a=1.27*f-.087,px=.523*sin(a),py=.524*cos(a),q=.12*Math.sin(24*f);
   beam(p,c,0,0,0,px,py,q,.078);
   for(let j=0;j<2;j++){
    const b=a+.417*j-.174,dx=px+.453*sin(b),dy=py+.47*cos(b);
    beam(p,c,px,py,q,dx,dy,.14,.049);
    orb(p,(i+j)%2?ivory:pink,dx,dy,.14,.047,.078,.045)
   }
  }
 }
 function arch(g,x,y,z,r,b,c,w){
  for(let i=0;i<12;i++){
   const a=PI*i/12,h=PI/12;
   beam(g,c,x+r*cos(a),y+b*sin(a),z,x+r*cos(a+h),y+b*sin(a+h),z,w,w)
  }
 }
 function ripple(x,y,z,r,owner,colour,active){
  const g=group();hoop(g,colour,0,0,0,1,.014,.76,18);
  animate(g,x,y,z,owner,(m,t,p,f)=>{
   const v=active(t,p,f);
   m.visible=v>=0&&v<=1;
   if(m.visible){const d=.322+v*r;m.scale.set(d,d,1);m.position.z=z+.58*v}
  })
 }
 function site(i,g,h){
  pedestal(g);
  for(const k of both)pylon(g,1.84*k,.923,1.038,i===4?heat:mint);
  const [x,z]=world.sites[i],owner=landmark(g,x,z-3,4.78,4.84,h);
  const light=group();orb(light,mint,0,0,0,.203);orb(light,white,0,.03,.101,.114);
  animate(light,x,.578,z-1.16,owner,(m,t,p,f)=>{
   const v=after(p,f,i,.6);m.scale.setScalar(v||(p.step===i?.613+.139*cos(t*4):.25));
   m.position.y=.568+.044*sin(3*t);m.visible=p.step>=i
  });
  return owner
 }
 const hit=(f,n)=>f?.n===n&&f.page!=='entry'&&f.last>=0;
 const glow=(f)=>1-ease(f.moveAge/.63);
 // 01. The acoustic bell has three tuning lamps and a swinging antenna.
 {
  const g=group();
  tube(g,ice,0,.466,0,1.52,.045,1,18);
  for(const k of both){
   beam(g,shade,k*1.72,.43,0,k*1.13,3.78,0,.237);
   beam(g,gold,k*1.72,.43,.12,k*1.13,3.78,.12,.083);
   beam(g,honey,k*1.19,3.69,0,0,3.24,0,.057)
  }
  box(g,wood,0,3.71,0,3.19,.287,.43);box(g,gold,0,3.812,.11,3.28,.116,.325);
  for(let k=-1;k<=1;k++)lamp(g,k*.634,3.741,.28,.248,kelp);
  tube(g,gold,0,3.319,0,.166,.617);
  bell(g,0,2.147,0,.97,honey,gold);
  disc(g,ink,0,2.232,1.01,.792,.262);disc(g,teal,0,2.232,1.177,.663);
  for(let i=1;i<4;i++)arch(g,0,2.099,1.227,i*.159,i*.178,i===3?cyan:mint,.036);
  orb(g,white,0,2.065,1.263,.092);
  const own=site(0,g,4.19),dot=group();disc(dot,mint,0,0,0,.162);
  animate(dot,10,3.744,21.375,own,(m,t,p,f,parent)=>{
   const channel=f?.n===0?f.channel:p.step?(parent.star.reply==='map'?0:2):1;
   m.position.x=10+(channel-1)*.634;m.scale.setScalar(.94+.134*sin(t*4));
   m.visible=!f?.wrong||sin(t*17)>0
  });
  ripple(10,2.199,22.33,1.935,own,mint,(t,p,f)=>f?.n===0&&!f?.wrong?(t*.796)%1:-1)
 }
 // 02. The swinging shells show the actual reply order, then echo the taps.
 {
  const g=group();
  for(const k of both){
   fan(g,k*.89,-.72,k,k>0?grape:rose,1.465);
   beam(g,honey,k*1.724,.36,0,k*1.724,2.995,0,.178);
   beam(g,gold,k*1.724,.36,.069,k*1.724,2.995,.069,.093)
  }
  arch(g,0,2.927,0,1.721,.879,honey,.19);
  arch(g,0,2.927,.108,1.721,.879,ivory,.052);
  box(g,gold,0,2.978,.072,3.874,.145,.231);
  star(g,0,3.833,.039,.368,blush);
  const owner=site(1,g,4.26);
  for(let i=0;i<3;i++){
   const a=group(),rx=34+(i-1)*1.097,l=[pink,gold,mint][i],ding=group();
   tube(a,shade,0,-.381,0,.037,.811);bell(a,0,-1.198,0,.359,l,ivory);
   lamp(a,0,-1.193,.327,.164,gold);orb(ding,white,0,0,0,.118);
   animate(a,rx,2.953,83.09,owner,(m,t,p,f)=>{
    const picked=hit(f,1)&&i===f.last?glow(f):0;
    m.rotation.z=.055*cos(t*2.164+i)+picked*.466*sin((f?.moveAge||0)*15)
   });
   animate(ding,rx,1.021,83.339,owner,(m,t,p,f)=>{
    const v=hit(f,1)?+(f.last===i):[0,2,1,3][Math.floor(t*1.71)%4]===i;
    m.scale.setScalar(p.step>1||v?1.56:.423)
   })
  }
 }
 // 03. Telegraph, wheel and the two exits of the stranded vessel.
 {
  const g=group();
  for(let i=0;i<6;i++){
   const y=.624+.201*i;
   box(g,i%2?wood:shade,0,y,.1,3.17+.226*i,.218,1.26+.124*i);
   box(g,i===5?gold:honey,0,y+.076,.763+.065*i,3.131+.222*i,.038,.053)
  }
  box(g,gold,0,1.803,.06,4.616,.157,2.026);
  for(let i=-3;i<=3;i++)lamp(g,i*.519,1.371,1.057,.134,sun);
  beam(g,wood,-.84,1.732,-.4,-1.347,5.267,-.4,.14);
  beam(g,gold,-2.116,4.164,-.39,.385,4.566,-.39,.128);
  for(let j=0;j<12;j++){
   const x=-1.986+.192*j,ym=4.13+.031*j,dy=.994+.123*sin(1.312*j)+.145*(j%3);
   box(g,j%2?frost:moon,x,ym-dy*.5,-.24,.201,dy,.085).rotation.z=.037;
   box(g,marine,x,ym-dy,-.229,.198,.171,.096)
  }
  beam(g,rust,-1.341,5.166,-.39,-.697,5.134,-.385,.194);
  wheel(g,-1.134,2.48,.718,.588,gold);
  tube(g,honey,.92,2.364,.29,.167,1.458);
  disc(g,wood,.933,3.044,.434,.863,.351);disc(g,gold,.933,3.044,.663,.782,.16);disc(g,ink,.933,3.044,.766,.673);
  for(let j=-3;j<=3;j++){
   const a=j*.363;box(g,j===0?red:ivory,.933+.513*sin(a),3.044+.513*cos(a),.81,.061,.151,.062).rotateZ(-a)
  }
  const own=site(2,g,5.41),needle=group();
  beam(needle,pink,0,0,0,0,.545,0,.081);orb(needle,mint,0,0,0,.119);
  animate(needle,58.933,3.044,21.88,own,(m,t,p,f,parent)=>{
   const d=p.step>2?parent.star.reply==='map'?1:-1:f?.n===2&&f.dir?f.dir-2:0;
   m.rotation.z=-d*1.086+.039*sin(t*7)
  });
  const hatch=group(),crawl=group();
  box(crawl,steel,0,-.49,0,.896,.86,.168);box(crawl,ink,0,-.518,.099,.749,.699,.131);
  for(let k=0;k<5;k++)box(crawl,mint,0,-.794,.291+.185*k,.741,.051,.078);
  for(const k of both)beam(hatch,gold,k*.211,0,0,k*.211,-1.213,.554,.059);
  for(let j=0;j<5;j++)box(hatch,ivory,0,-.116-.243*j,.061+.11*j,.489,.043,.066);
  animate(hatch,58,1.886,22.121,own,(m,t,p,f,parent)=>{
   const b=parent.star.reply==='map',v=after(p,f,2,1.1);
   m.visible=b&&v>0;m.position.x=59.299;m.scale.y=max(.001,v)
  });
  animate(crawl,56.701,1.857,22.196,own,(m,t,p,f,parent)=>{
   const v=after(p,f,2,.71);m.visible=parent.star.reply!=='map'&&v>0;m.scale.y=max(.001,v)
  })
 }
 // 04. A reversible impeller that sends a series of bubbles down the return jet.
 {
  const g=group();
  for(const k of both){
   beam(g,honey,1.45*k,.411,-.4,.731*k,2.629,-.4,.343);
   wheel(g,1.483*k,1.373,.097,.43,gold,6)
  }
  disc(g,slate,0,2.818,0,1.829,.927);disc(g,ink,0,2.818,.47,1.718,.16);
  hoop(g,gold,0,2.818,.604,1.76,.144);
  hoop(g,cyan,0,2.818,.708,1.475,.038);
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   box(g,white,1.64*sin(a),2.818+1.64*cos(a),.697,.069,.18,.058).rotateZ(-a)
  }
  const own=site(3,g,5.09),rotor=group();
  for(let j=0;j<5;j++){
   const a=j*tau/5,v=group(rotor);v.rotation.z=a;
   gem(v,j%2?teal:mint,.09,.75,0,.376,.67,.123).rotation.z=-.346;
   beam(v,ice,0,0,.155,.141,1.213,.155,.071)
  }
  disc(rotor,honey,0,0,.074,.39,.17);disc(rotor,ivory,0,0,.196,.216);
  animate(rotor,82,2.818,83.852,own,(m,t,p,f)=>{
   const v=after(p,f,3,.667);
   m.rotation.z=result(f,3)?1.3*f.age*(1-1.81*v):t*(1-2*v)*1.183
  });
  const wave=group();
  for(let i=0;i<13;i++)orb(wave,i%2?white:mint,sin(i*1.835)*1.13,0,cos(i*.433),.057+.036*(i%4));
  animate(wave,82,.806,84.367,own,(m,t,p,f)=>{
   const v=(t*.51)%1;m.visible=p.step>3;m.scale.setScalar(.166+.497*sin(PI*v));
   m.position.y=.713+v*3.063;m.rotation.y=6*v
  })
 }
 // 05. Two mineral chimneys go cold once their pressure is released.
 {
  const g=group();
  for(const k of both){
   const h=k===1?3.616:4.235;
   for(let i=0;i<6;i++){
    const a=i*tau/6;
    gem(g,i%2?grape:slate,k*1.36+.48*sin(a),.733,.54*cos(a)-.38,.57,.916+i%3*.18,.664).rotateZ(-.127*k)
   }
   tube(g,shade,1.33*k,h*.509,-.333,.779,h,.456,8);
   for(let j=0;j<7;j++)tube(g,j%2?grape:slate,1.33*k,h*(.521+.069*j),-.333,.654-.041*j,.19,.952,7);
   tube(g,rust,1.33*k,h-.06,-.333,.483,.144,.873);
   tube(g,ink,1.33*k,h+.014,-.333,.348,.067);
   beam(g,honey,k*1.318,.469,.594,1.318*k,2.705,.594,.224);
   box(g,honey,1.318*k,2.522,.611,.39,.366,.349)
  }
  box(g,honey,0,2.525,.594,2.718,.22,.213);
  box(g,steel,0,1.526,.13,1.518,2.226,1.573);
  box(g,ink,0,1.331,.962,1.313,1.69,.197);
  for(const h of [.735,1.836])box(g,honey,0,h,1.104,1.658,.194,.107);
  disc(g,gold,0,2.642,1.107,.927,.255);disc(g,ink,0,2.642,1.265,.891,.12);
  const own=site(4,g,5.66),valve=group();
  wheel(valve,0,0,0,.811,heat);orb(valve,rose,0,.806,0,.128);
  animate(valve,106,2.642,22.393,own,(m,t,p,f)=>{
   m.rotation.z=after(p,f,4,1.25)*8.311+(p.step>4?0:.081*sin(t*7))
  });
  for(const cold of [true,false]){
   const g=group(),c=cold?mint:heat;
   for(let i=-1;i<=1;i++)box(g,c,i*.327,1.281,1.109,.138,.566,.113);
   for(const k of both){
    const h=k===1?3.616:4.235;
    tube(g,c,1.33*k,h+.054,-.333,.287,.051);
    for(let j=0;j<3;j++)tube(g,c,1.33*k,h*(.56+.138*j),-.333,.593-.07*j,.071,1,7)
   }
   animate(g,106,0,21,own,(m,t,p,f)=>{m.visible=cold===(after(p,f,4,1)>.5)});
   for(let k=0;k<4;k++){
    const vapour=group();
    for(const sign of both){
     const h=sign===1?3.616:4.235;
     orb(vapour,cold?ice:ink,1.33*sign+.124*sin(k*8),h,-.333,.161+k*.056);
     orb(vapour,cold?white:heat,1.33*sign-.292,h+.15,.054,.064)
    }
    animate(vapour,106,0,21,own,(m,t,p,f)=>{
     const u=(t*(cold?.388:.632)+k*.25)%1;m.visible=cold===(after(p,f,4,1)>.5)&&u<.87;
     m.position.y=.167+u*(cold?2.36:1.365);m.position.x=106+sin(k+t*3.71)*.151
    })
   }
  }
 }
 // 06. The limestone arch is a reversed version of the coral score.
 {
  const g=group();
  disc(g,ink,0,1.995,-.75,1.846,1.451);
  for(let j=-7;j<=7;j++){
   const a=j*PI/14,u=1.816*sin(a),y=2+1.795*cos(a);
   orb(g,j%2?slate:grape,u,y,0,.595,.73,.808);
   orb(g,j%3?amethyst:blue,u,y+.181,.099,.478,.629,.773);
   if(abs(j)<5){
    gem(g,[opal,iris,amethyst][(j+6)%3],u,y-.17,.747,.195,.495+.29*sin(j*43),.115);
   }
  }
  for(const k of both){
   tube(g,slate,1.79*k,1.13,.013,.51,1.779,1,7);
   for(let i=0;i<4;i++)gem(g,i%2?amethyst:iris,k*(.928+.272*i),.87,.827+.212*cos(i),.185,.589+.23*sin(i),.14).rotateZ(-k*.213)
  }
  beam(g,gold,0,3.868,.408,0,2.429,.408,.061);
  const own=site(5,g,4.66),mic=group();
  orb(mic,blue,0,0,0,.49,.739,.435);
  hoop(mic,gold,0,0,.047,.51,.062,1.5,14);
  for(let j=-2;j<=2;j++)box(mic,ice,0,.183*j,.475-.018*j*j,.704-j*j*.042,.066,.071);
  animate(mic,130,1.916,83.408,own,(m,t,p,f)=>{
   const u=hit(f,5)?glow(f):0;
   m.position.y=1.936+.048*sin(t*3)+.12*u;m.position.x=130+.082*cos(t*2);
   m.rotation.y=.28*sin(t*1.526)
  });
  for(let i=0;i<3;i++){
   const c=[pink,gold,mint][i],button=group();orb(button,c,0,0,0,.132);
   animate(button,130+(i-1)*.422,.695,84.141,own,(m,t,p,f)=>{
    const v=hit(f,5)?+(f.last===i):[1,2,0,3][Math.floor(t*1.71)%4]===i;
    m.scale.setScalar(p.step>5||v?1.34:.56)
   });
   ripple(130,1.921,83.935,1.268,own,c,(t,p,f)=>{
    const v=(t*.423)%1;
    return hit(f,5)?f.last===i?f.moveAge*1.426:-1:[1,2,0][Math.floor(v*3)]===i?(v*3)%1:-1
   })
  }
 }
 // 07. The station still has one spool of film left. The red indicator
 // records the current operation, while the transport winds in real time.
 {
  const g=group();
  tube(g,kelp,0,2.006,0,1.417,3.119,1,12);
  orb(g,marine,0,3.197,0,1.665,1.641,1.579);
  for(const k of both){
   tube(g,steel,k*1.774,1.957,0,.455,2.795,1,8);
   for(const y of [.591,3.289])tube(g,gold,k*1.774,y,0,.448,.191);
   for(let i=0;i<4;i++)box(g,i<3?cyan:sun,1.845*k,1.473+i*.39,.415,.449,.173,.144)
  }
  for(const y of [.606,3.245])tube(g,honey,0,y,0,1.724,.27,1,12);
  for(let i=0;i<3;i++)beam(g,mint,-.985+i*.481,3.724,1.429,-.437+i*.481,4.43,1.086,.123);
  box(g,steel,0,1.925,.867,3.146,2.096,1.051);
  box(g,ink,0,2.012,1.435,2.942,1.666,.263);
  box(g,honey,0,1.476,1.612,1.447,.045,.066);
  box(g,navy,0,.83,1.53,2.051,.541,.238);
  for(let i=-1;i<=1;i++)lamp(g,i*.58,.816,1.684,.177,teal);
  const own=site(6,g,5.336);
  for(const k of both){
   const g=group();disc(g,frost,0,0,0,.546,.1);disc(g,slate,0,0,.067,.478);
   disc(g,ivory,0,0,.137,.409);
   for(let j=0;j<4;j++)disc(g,ink,.253*sin(j*PI/2),.253*cos(j*PI/2),.198,.116);
   disc(g,heat,0,0,.221,.098);
   animate(g,154+k*.671,2.049,22.644,own,(m,t,p,f)=>{
    const play=f?.page==='lab'&&!f.wrong&&f.notes?.length;
    m.rotation.z=t*(play===2?-4:play===1?6.08:p.step>6?-.63:0)+k*.19
   })
  }
  const pilot=group();disc(pilot,pink,0,0,0,.149);
  animate(pilot,154,.816,22.761,own,(m,t,p,f)=>{
   m.position.x=154+.58*(p.step>6?1:f?.page==='lab'?max(-1,f.notes.length-2):-1);
   m.visible=p.step>6||sin(t*6.424)>.14
  })
 }
 // 08. The Fresnel cage carries a pair of opposing rescue beams.
 {
  const g=group();
  for(const k of both){
   for(const n of [0,1])beam(g,n?honey:moon,k*1.875,.473,0,k*.64,2.28+n*1.16,0,.083)
  }
  for(const [h,r,d,c] of [[.592,1.312,.357,shade],[1.09,1.21,.684,red],[1.779,1.116,.745,ivory],[2.51,1.042,.783,red],[3.073,.951,.469,ivory]]){
   tube(g,c,0,h,0,r,d,.88,12)
  }
  for(const y of [.731,2.361,3.299,5.317]){
   tube(g,ink,0,y,0,1.31,.186,1,12);
   tube(g,gold,0,y+.068,0,1.357,.075,1,12)
  }
  for(let i=0;i<8;i++)tube(g,wood,sin(i*PI/4),4.291,cos(i*PI/4),.077,2);
  tube(g,red,0,5.693,0,1.191,.531,.216,12);orb(g,gold,0,6.117,0,.246);
  tube(g,honey,0,4.293,0,.414,1.878);
  const own=site(7,g,6.396),lens=group();
  for(let i=-2;i<=2;i++)tube(lens,i%2?gold:sun,0,i*.263,0,.721-.05*i*i,.224);
  for(const k of both){
   const h=group(lens);h.rotation.z=k*PI/2;
   for(let i=0;i<5;i++)gem(h,i%2?ivory:sun,.12*cos(i),2.69+i*1.25,.198*sin(i),.042,.691,.04);
   tube(h,white,0,1.228,0,.442,1.17,.318);
   orb(h,sun,0,2.072,0,.131)
  }
  animate(lens,178,4.28,83,own,(m,t,p,f)=>{
   const u=after(p,f,7,.62);m.visible=u>0;m.scale.x=u;m.rotation.y=.48*sin(t*1.543)
  })
 }
 // 09. A scale model of the drowned clock tower surrounds the final bell.
 {
  const g=group();
  for(const k of both){
   const x=k*1.691;
   box(g,slate,x,2.312,0,.719,3.912,.93);
   box(g,steel,x,2.428,.463,.657,3.719,.097);
   for(const y of [.676,3.997])box(g,honey,x,y,0,.956,.224,1.286);
   for(let i=0;i<5;i++)box(g,ice,x,1.262+i*.518,.575,.322,.204,.101);
   tube(g,teal,x,4.487,0,.647,.724,.074);orb(g,gold,x,4.86,0,.126);
   fan(g,k*1.137,.625,k,amethyst,.859)
  }
  arch(g,0,3.941,0,1.702,1.374,gold,.246);
  arch(g,0,3.941,.129,1.702,1.374,sun,.072);
  box(g,honey,0,4.151,0,3.53,.322,.511);
  tube(g,shade,0,3.965,0,.281,.686);
  disc(g,teal,0,5.206,0,.724,.521);
  clock(g,0,5.206,.279,.66);
  for(let i=0;i<4;i++)lamp(g,(i-1.5)*.554,4.126,.312,.143,teal);
  const own=site(8,g,6.281),hung=group();
  bell(hung,0,-1.58,0,.927,gold,sun);star(hung,0,-1.493,.998,.416,ivory);
  tube(hung,wood,0,-.296,0,.195,.817);
  animate(hung,202,3.96,21,own,(m,t,p,f)=>{
   const final=result(f,8),u=final?f.age:hit(f,8)?f.moveAge:6;
   m.rotation.z=.032*sin(2*t)+.23*sin(u*11)*(1-ease(u/1.76))
  });
  for(let i=0;i<4;i++){
   const g=group();disc(g,white,0,0,0,.112);
   animate(g,202+(i-1.5)*.554,4.126,21.372,own,(m,t,p,f)=>{m.visible=p.step>8||f?.n===8&&i<(f.notes?.length||0)})
  }
  ripple(202,2.35,22.23,2.136,own,mint,(t,p,f)=>result(f,8)?f.age*.641:hit(f,8)?f.moveAge*1.375:-1)
 }
 function clock(g,x,y,z,r){
  disc(g,ink,x,y,z,r*1.12,.156*r);disc(g,honey,x,y,z+.072*r,r,.082*r);
  disc(g,ivory,x,y,z+.156*r,.901*r,.116*r);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   box(g,navy,x+.746*r*sin(a),y+.746*r*cos(a),z+.237*r,.068*r,.162*r,.067*r).rotateZ(-a)
  }
  beam(g,teal,x,y,z+.28*r,x-.095*r,y+.655*r,z+.28*r,.083*r);
  beam(g,ink,x,y,z+.29*r,x-.013*r,y+.493*r,z+.29*r,.067*r);
  disc(g,red,x,y,z+.348*r,.083*r,.127*r)
 }
 // Recovery tubes unlock when visited, with a rotating illuminated plus.
 for(const [i,[x,y]] of world.docks.entries()){
  const z=y-2,g=group();
  pedestal(g,.594);
  tube(g,kelp,0,1.78,0,.923,2.586,1,10);
  tube(g,teal,0,1.738,0,.984,2.333,1,10);
  orb(g,marine,0,2.866,0,.961,.769,.972);
  for(const k of both){
   box(g,steel,.875*k,1.798,.437,.156,2.293,.181);
   box(g,ice,.875*k,1.798,.537,.061,2.276,.097);
   pylon(g,1.04*k,.729,1.061,ice)
  }
  for(const yy of [.751,2.818]){
   tube(g,ink,0,yy,0,1.049,.244);
   tube(g,ice,0,yy+.047,0,1.087,.094)
  }
  lamp(g,0,1.804,.989,.658,ink);
  tube(g,gold,0,3.54,0,.353,.172);
  const own=landmark(g,x,z,2.806,2.814,3.882),cross=group(),signal=group();
  for(const k of [0,1])box(cross,white,0,0,0,.251,.768,.087).rotateZ(k*PI/2);
  animate(cross,x,1.804,z+1.294,own,(m,t,p,f)=>{
   m.rotation.z=f?.dock?.n===i?.5*PI*ease(f.age/.644):0;
   m.scale.setScalar(1+.071*sin(t*4.67))
  });
  orb(signal,mint,0,0,0,.212);
  animate(signal,x,3.702,z,own,(m,t,p,f)=>{m.visible=p.docks.includes(i)})
 }
 // Two-sided overhead signs leave the actual navigation tiles free.
 for(const [x,z,d] of [[4,world.roadY(4),-1],[211,world.roadY(211),1],[6,39,0]]){
  const g=group();
  box(g,ink,0,2.798,0,1.885,.914,.167);
  for(const s of both){
   box(g,gold,0,2.798+s*.439,0,1.924,.077,.231);
   box(g,steel,.939*s,2.798,0,.074,.812,.183);
   if(d){
    box(g,ice,0,2.811,s*.083,1.107,.103,.042);
    for(const p of both)beam(g,white,.583*d,2.811,s*.083,.236*d,2.811+.251*p,s*.083,.132,.09);
    lamp(g,-.736*d,2.81,0,.128,gold)
   }else{
    box(g,ivory,0,2.795,.091*s,.943,.603,.051);
    for(let j=0;j<3;j++)box(g,wood,-.086,2.94-.13*j,.128*s,.522-.07*j,.063,.03);
    disc(g,red,.267,2.665,.127*s,.097)
   }
  }
  for(const k of both)beam(g,honey,0,2.149,0,.26*k,2.315,0,.064);
  const sign=landmark(g,x,z,1.953,.224,3.418);
  updates.push((t,p,cam,f)=>{
   if(f?.shot)sign.visible=false
  });
  for(let side=0;side<2;side++){
   const v=group();
   for(const k of both)beam(v,d?mint:gold,0,0,0,.148*k,.11,0,.044);
   animate(v,x,1.75-.24*side,z,sign,(m,t,p,f)=>{
    m.visible=!f?.shot;m.position.y=1.77-.24*side+.128*sin(3.331*t-.544*side)
   })
  }
 }
 // The pressure vessel moored off the west ramp follows the reply to Lyra.
 for(const rescue of [true,false]){
  const g=group(),hull=rescue?gold:moon,trim=rescue?honey:steel,signal=rescue?sun:mint;
  orb(g,hull,0,0,0,2.017,2.039,1.789);
  disc(g,trim,0,0,1.009,1.678,.727);
  disc(g,ink,0,0,1.469,1.439,.339);
  disc(g,kelp,0,0,1.679,1.334,.071);
  hoop(g,signal,0,0,1.611,1.367,.051);
  hoop(g,hull,0,0,1.556,1.552,.091);
  for(let i=0;i<16;i++)orb(g,i%2?ivory:navy,1.533*sin(PI*i/8),1.533*cos(PI*i/8),1.625,.066);
  for(let j=0;j<3;j++)beam(g,j===1?frost:cyan,-.963+j*.263,-.413,1.736,-.172+j*.263,.84,1.736,j===2?.059:.138);
  for(const k of both){
   lamp(g,k*1.533,-1.136,1.53,.376,signal);
   if(rescue){
    for(const s of both)beam(g,trim,k*1.744,-1.658,s*.884,k*1.438,1.516,s*.827,.151)
   }else{
    tube(g,steel,2.174*k,0,0,.44,3.279);
    tube(g,white,2.174*k,.26,0,.489,2.057);
    tube(g,slate,2.174*k,1.377,0,.512,.291);
    tube(g,cyan,2.174*k,-1.696,0,.456,.171);
    orb(g,ivory,2.174*k,1.661,0,.453,.325,.471);
    box(g,ink,k*.953,-2,0,.457,.381,2.112)
   }
  }
  if(rescue){
   for(const [c,y,r,h] of [[ink,1.43,1.68,.143],[wood,1.581,1.79,.186],[gold,1.732,1.682,.153],[gold,2.267,.638,.252],
    [wood,-1.676,1.989,.217],[gold,-1.83,2.16,.243],[ink,-1.979,2.18,.152],[hull,-2.126,2.274,.203]])tube(g,c,0,y,0,r,h,1,16);
   orb(g,gold,0,1.701,0,1.526,.692,1.563);
   hoop(g,trim,0,2.643,0,.292,.112);
   tube(g,ink,0,12.748,0,.061,19.856)
  }else{
   box(g,steel,0,1.976,0,1.486,.326,1.143);box(g,white,0,2.186,0,.926,.143,.787);
   tube(g,ink,0,12.664,0,.053,20.832)
  }
  animate(g,-2,2.363,55,null,(m,t,p,f,parent)=>{
   m.visible=(parent.star.reply==='map')===rescue;
   m.position.y=2.376+.131*sin(t*2.49);
   m.rotation.set(.034*sin(t*2.045),PI/2-.208+.124*sin(t*1.128),0,'YXZ')
  })
 }
 // Beyond the gate, the flooded clock and harbour lamps are a single
 // landmark from afar. Only the close vista needs each lamp animated.
 {
  const g=group(),windows=[group(),group(),group(),group()],pumpLights=[group(),group()];
  function tower(x,z,w,h,i){
   box(g,slate,x,h*.5-1.2,z,w,h+1,w);
   box(g,kelp,x,h*.5-1,z+w*.516,w*.811,h+.8,.193);
   for(const k of both)box(g,steel,x+w*.423*k,h*.5-1,z+w*.546,.19,h+.725,.182);
   box(g,honey,x,h-.728,z,1.133*w,.453,w*1.152);
   box(g,ink,x,h-.274,z,1.21*w,.223,w*1.19);
   for(let j=0;j<Math.floor((h-.76)/1.722);j++){
    const y=.118+1.72*j;
    for(let n=-1;n<=1;n++){
     const xw=x+w*n*.229;
     box(g,ink,xw,y,z+w*.554,w*.156,.991,.144);
     if((j+n*5-i)%7)box(windows[(i+j+n+1)%4],(j+i)%3===0?gold:ice,xw,y,z+w*.56+.129,w*.097,.655,.125)
    }
   }
   tube(g,i%2?marine:teal,x,h+1.125,z,w*.676,2.6,.16,8);
   gem(g,mint,x,h+2.662,z,.365,.749,.365);
  }
  for(let i=0;i<15;i++)tower((i-7)*5.156,-13.025+2.984*cos(i*11),3.7+sin(i*3.779)*.884,6.51+6.322*(.5+.5*cos(i*4.362)),i);
  for(let i=0;i<8;i++)if(i!==4) tower((i-4)*6.212,-3.964-1.431*sin(i*.674),4.381,5.53+2.46*cos(i*12.85),i);
  box(g,navy,0,-6.9,-5,79,11,36);box(g,kelp,0,-1.36,-5,79,.45,36);
  box(g,navy,0,6.437,0,7.216,16.35,4.801);
  box(g,teal,0,6.213,2.428,6.448,15.918,.356);
  for(const k of both){
   box(g,steel,k*3.34,6,2.42,.824,15.728,.866);
   box(g,gold,k*3.324,6,2.865,.225,15.695,.193);
   for(let j=0;j<3;j++)box(g,ice,k*1.83,2.527+j*1.265,2.662,.739,.738,.113)
  }
  for(const j of [6.56,14.1]){
   box(g,honey,0,j,0,8.298,.663,5.809);
   box(g,gold,0,j+.159,0,8.39,.214,5.991)
  }
  clock(g,0,10.342,2.826,3.108);
  orb(g,marine,0,14.597,0,3.649,2.707,2.81);
  tube(g,teal,0,17.36,0,1.159,1.05,1);
  tube(g,honey,0,18.225,0,1.314,1.121,.109);
  star(g,0,19.174,0,.774,ice);
  for(const k of both){
   const px=k*8.455;
   tube(g,ink,px,1.511,6.366,2,6.046);
   for(const j of [1.431,3.212,4.426])tube(g,honey,px,j,6.366,2.14,.368);
   orb(g,teal,px,4.312,6.366,1.912,1.517,1.941);
   orb(pumpLights[(k+1)/2],sun,px,6.002,6.366,.611);
   for(let j=0;j<8;j++)beam(g,shade,px,2.324-j*.112,6.366+j*2.168,px+k*.028,2.22-j*.112,8.534+j*2.168,.826)
  }
  const layer=(v,fn)=>animate(v,242,0,55,null,(m,t,p,f,parent)=>{
   m.rotation.y=-PI/2;m.visible=!f?.shot||f.page==='secret'||f.page==='gate';if(m.visible&&fn)fn(m,t,p,f,parent)
  });
  layer(g);
  for(const [i,v] of windows.entries())layer(v,(m,t,p,f)=>{m.visible=f?.page!=='secret'||(f.age+i*.762)%5.322<3.543});
  for(const [i,v] of pumpLights.entries())layer(v,(m,t,p,f,parent)=>{
   m.visible=i===+(parent.star.reply!=='map')&&cos(t*4)>-.25
  });
  // In the pearl window the lights slip away from the harbour.
  for(let i=0;i<4;i++){
   const lamps=group();
   for(const k of both){
    orb(lamps,ivory,8.455*k,3.13,0,.341);
    orb(lamps,gold,8.455*k,3.13,0,.185,.201,.443)
   }
   layer(lamps,(m,t,p,f)=>{
    if(f?.page!=='secret'){m.visible=false;return}
    const u=((f.age+.762*i)%5.322-3.543)/1.779;
    m.visible=u>=0;
    if(m.visible){
     m.position.x=242-6.366-u*12.947;
     m.position.y=2.95-2.75*u;
     m.scale.y=max(.05,1-u*.86)
    }
   })
  }
 }
 return (t,p,cam,film)=>{for(const fn of updates)fn(t,p.roads.trench,cam,film,p)}
};
;

// trench-tracks.js
// Paw marks in anemones, black pearls, pressure locks and a two-propulsor dive sled.
window.makeTrenchTracks=function(base,{batch,dynamic,look,world,landmark}){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x072039,sea=0x178196,teal=0x443978,mint=0x72f7ff,rose=0xfa83c6,lemon=0xffd857,pale=0xfff9bc,brass=0xe09235;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const wild=[],finds=[];
 for(const {x,y:z} of trenchTracks){
  const g=group(),b=group();
  disk(g,teal,0,.078,0,.478,.099);
  for(let j=0;j<8;j++){
   const a=j*PI/4,m=dot(g,j%2?rose:mint,.268*sin(a),.19,.268*cos(a),.113,.36+.084*sin(j*4),.104);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.55
  }
  dot(g,lemon,0,.243,0,.233);
  for(const [r,c,h] of [[.451,mint,.081],[.391,ink,.106]])disk(b,c,0,0,0,r,h).rotation.x=PI*.5;
  dot(b,mint,0,-.098,.081,.194,.144,.078);
  for(let j=-1;j<=1;j++)dot(b,mint,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
  wild.push({icon:asset(b,x,1.18,z),bed:asset(g,x,0,z)})
 }
 for(const item of pearlTrench.caches){
  const g=group(),s=group();
  for(let j=0;j<4;j++)box(s,j%2?lemon:pale,0,0,0,.045,j%2?.287:.561,.045).rotation.z=j*.7854;
  const pearl=new T.SphereGeometry(.358,12,8);
  mesh(g,pearl,0x151a39,0,0,0);
  for(let j=0;j<12;j++){
   const a=.89+j*.265;
   dot(g,j<5?0x9295fa:0x52efee,.304*sin(a),.304*cos(a),.152,.066,.058,.072);
  }
  dot(g,0x7d86dc,-.123,.1,.303,.122,.104,.039);
  dot(g,pale,-.112,.125,.341,.058,.058,.026);
  dot(g,mint,.04,.191,.307,.036);
  finds.push({item,token:asset(g,item.x,1,item.y),spark:asset(s,item.x,.456,item.y)})
 }
 const red=0xee5e91,brick=0x972f66,salt=0xfff8db,navy=0x113451,blue=0x247baf;
 const signals=[];
 for(let n=0;n<8;n++){
  const x=20+24*n,z=world.roadY(x),g=group(),gate=group(),open=group();
  for(const side of [-1,1]){
   const a=side*2.72;
   disk(g,navy,0,.84,a,.23,2.88);
   for(const y of [.21,.46,1.44,1.76,2.24])disk(g,brass,0,y,a,.287,.092);
   disk(g,ink,0,2.18,a,.385,.123);
   mesh(gate,gem,red,0,2.645,a,.32,.494,.32);
   mesh(open,gem,mint,0,2.645,a,.32,.494,.32);
   for(const o of [open,gate]){
    for(let j=0;j<12;j++){
     const h=j*PI/6;
     dot(o,j%3?lemon:pale,0,2.651+.48*sin(h),a+.48*cos(h),.064)
    }
   }
   for(let j=0;j<7;j++){
    const off=.371*(j+.5)*side;
    box(gate,j%2?brick:red,0,.886,off,.092,.197,.378);
    mesh(gate,gem,pale,0,.886,off,.106,.165,.09)
   }
  }
  disk(gate,navy,0,.896,0,.446,.184).rotation.z=PI/2;
  box(gate,rose,0,.896,0,.209,.137,.536);
  const ref=landmark(g,x,z,.63,.42,3.07);
  const rx=rivalX(11,n),rz=world.roadY(rx),floor=group();
  for(let i=0;i<8;i++){
   const a=i*PI*.25;
   mesh(floor,gem,i%2?lemon:pale,.788*cos(a),.081,.788*sin(a),.118,.061,.118)
  }
  const ring=batch(floor);ring.position.set(rx,0,rz);dynamic.add(ring);
  signals.push({ref,x,z,ring,closed:asset(gate,x,0,z),open:asset(open,x,0,z)})
 }
 const ray=group(),body=group(),streaks=[],screws=[];
 dot(body,navy,0,0,0,.847,.258,1.499);
 dot(body,lemon,0,.08,-.22,.701,.256,1.378);
 disk(body,ink,0,.232,.1,.475,.072);
 for(const side of [-1,1]){
  const x=side*.745,prop=group();
  dot(body,sea,x,0,.15,.309,.292,1.088);
  box(body,brass,x*.78,.335,-.567,.084,.583,.094).rotation.x=.31;
  dot(body,lemon,x,.662,-.48,.248,.118,.13);
  for(const [c,z,r] of [[brass,.78,.327],[ink,.97,.268],[brass,-.64,.222],[pale,-.811,.179]])
   disk(body,c,x,0,z,r,.224).rotation.x=PI*.5;
  for(let i=0;i<3;i++)box(prop,mint,0,0,0,.056,.466,.034).rotation.z=i*PI/3;
  const rotor=batch(prop);rotor.position.set(x,0,1.089);ray.add(rotor);screws.push(rotor);
 }
 for(let j=0;j<18;j++)streaks.push(dot(ray,j%3?mint:pale,0,0,0,.043));
 ray.add(batch(body));dynamic.add(ray);
 let seeker,skin;
 return (t,p,cam,film)=>{
  const gate=nextGate();
  for(const {ref,x,z,ring,open,closed} of signals){
   const near=ref.visible&&abs(cam.position.x-x)<42&&abs(cam.position.z-z)<42;
   open.visible=near&&x<gate;closed.visible=near&&x>=gate;ring.visible=near&&x===gate&&!film?.shot
  }
  wild.forEach(({icon,bed},i)=>{
   const pos=trenchTracks[i];
   icon.visible=bed.visible=!film?.shot&&pos.x<gate&&abs(pos.x-cam.position.x)<32&&abs(pos.y-cam.position.z)<32;
   icon.position.y=1.14+.08*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  });
  for(const {item,token,spark} of finds){
   const d=distance(item,player),show=!film?.shot&&item.x<gate&&!p.roads.trench.found.includes(item.n)&&d>0&&d<28,
    known=d<=4||pearlTrench.marked(item);
   token.visible=show&&known;spark.visible=show&&!known;
   if(!show)continue;
   const m=known?token:spark;
   m.position.y=(known?.99:.544)+.092*sin(t*3+item.n);m.quaternion.copy(cam.quaternion);
   if(known)m.rotateY(.858*sin(t*1.82));else m.scale.setScalar(.749+.258*sin(t*4.26+item.n))
  }
  const ride=film?.ride;
  ray.visible=!!ride;if(!ride)return;
  if(!seeker||skin!==look()){
   if(seeker)ray.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);ray.add(seeker);seeker.scale.multiplyScalar(.87)
  }
  ray.position.set(ride.x,ride.y+.242,ride.z);ray.rotation.order='YXZ';ray.rotation.y=-ride.yaw;
  ray.rotation.z=.128*sin(ride.k*2*PI);ray.rotation.x=.139*cos(ride.k*PI);
  seeker.userData.setDiveGear?.(true);seeker.position.set(0,.294,.065);seeker.userData.animate(t,0,t*4);
  screws.forEach((o,i)=>o.rotation.z=(i?1:-1)*t*10);
  streaks.forEach((m,i)=>{
   const h=(ride.k*6+i*.377)%1;
   m.position.set((i%2?1:-1)*(.748+h*.392),h*h*1.23+.133*sin(i+t*6),1.165+h*4.83);
   m.scale.setScalar(.022+.118*h)
  })
 }
};
;

// trench-dive.js
'use strict';
// Descend through the open reef or the maintenance shaft, depending on
// the message left with Lyra. Reuse the rig for the ride back up.
window.makeTrenchDive=function({batch,look}){
 const T=window.THREE,{sin,cos,min,max,abs,PI}=Math,both=[-1,1],tau=2*PI;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(47,1,.08,148);
 scene.background=new T.Color();scene.fog=new T.FogExp2(0x155881,.019);
 const key=new T.DirectionalLight(0xfff8d2,1.85);
 key.position.set(-5,9,8);scene.add(new T.HemisphereLight(0xddefff,0x8f7dc7,1.91),key);
 const ink=0x101633,mid=0x202d57,navy=0x303c74,slate=0x5168a0,blue=0x1680ac,sea=0x168898,
  ice=0x78f4fa,foam=0xd3fffa,cyan=0x27d6ea,pale=0xafe2ee,steel=0x819abd,silver=0xdfeaf6,
  brass=0xc46721,gold=0xffba36,sun=0xffea91,ivory=0xfffeda,rose=0xff6797,plum=0x823378,
  lilac=0xc5a4ff,violet=0x8356bf,red=0xea3547,scarlet=0xff7447,rust=0x682d47;
 const light=new T.Color(0x339cbd),twilight=new T.Color(0x185285),deep=new T.Color(0x100e3d);
 const clamp=k=>max(0,min(1,k)),ease=k=>{const u=clamp(k);return u*u*(3-2*u)};
 let seed=912641;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const group=()=>new T.Group(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),orb=new T.IcosahedronGeometry(),tube=new T.CylinderGeometry(1,1,1,12);
 const mats=new Map(),flat=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 function put(g,c,x,y,z,w,h=w,d=w,geo=cube){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const dot=(g,c,x,y,z,w,h=w,d=w)=>put(g,c,x,y,z,w,h,d,orb);
 const post=(g,c,x,y,z,r,h)=>put(g,c,x,y,z,r,h,r,tube);
 const ring=(g,c,x,y,z,r,w)=>put(g,c,x,y,z,1,1,1,new T.TorusGeometry(r,w,6,20));
 const bloom=(g,c,x,y,z,w,h)=>put(g,c,x,y,z,w,h,.046,gem);
 function rod(g,c,x,y,z,a,b,d,r){
  const A=new T.Vector3(x,y,z),B=new T.Vector3(a,b,d);
  const m=put(g,c,(x+a)*.5,(y+b)*.5,(z+d)*.5,r,A.distanceTo(B),r);
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());return m
 }
 function bake(g,parent=scene,bright=false){
  const obj=batch(g);if(bright)obj.material=flat;parent.add(obj);return obj
 }
 const craft=group();scene.add(craft);
 function capsule(bell){
  const g=group(),hull=bell?gold:silver,trim=bell?brass:slate,signal=bell?sun:ice;
  // The rings enclose a real pressure cabin with an open sightline to the crew.
  const lathe=new T.LatheGeometry([[1.42,1.36],[1.73,1.36],[1.924,.933],[2.039,.176],[1.82,-.91],[1.11,-1.54],[0,-1.69]].map(a=>new T.Vector2(...a)),24);
  put(g,hull,0,0,0,1,1,1,lathe).rotateX(PI/2);
  const port=(c,z,r,h)=>post(g,c,0,0,z,r,h).rotateX(PI/2);
  port(ink,-.624,1.74,.13);port(navy,-.53,1.31,.083);
  ring(g,sea,0,0,-.43,1.13,.065);ring(g,ink,0,0,1.33,1.48,.206);
  ring(g,trim,0,0,1.37,1.63,.131);ring(g,hull,0,0,1.476,1.56,.095);
  ring(g,signal,0,0,1.431,1.32,.033);
  for(let j=0;j<16;j++){
   const a=j*PI/8;dot(g,j%2?ink:ivory,cos(a)*1.556,sin(a)*1.556,1.558,.056)
  }
  for(const s of both){
   if(bell){
    for(const v of [-1,1])rod(g,trim,s*1.697,-1.568,v*.874,s*1.491,1.52,v*.801,.157);
    ring(g,gold,s*1.908,.37,-.08,.457,.092).rotateY(PI/2);
    post(g,blue,s*1.936,.37,-.08,.421,.064).rotateZ(PI/2)
   }else{
    put(g,navy,s*1.99,0,-.027,.91,1.223,1.264);
    const x=2.237*s;
    for(const [c,y,r,h] of [[steel,0,.419,3.33],[silver,.2,.444,2.04],[blue,.16,.463,.418],[mid,1.43,.503,.31],[red,1.58,.467,.144],[ink,-1.49,.53,.35],[cyan,-1.71,.444,.148]]){
     post(g,c,x,y,0,r,h)
    }
    dot(g,silver,x,1.68,0,.423,.309,.431);
    for(let j=0;j<3;j++)put(g,mid,x,.593+j*.165,.428,.434,.069,.09)
   }
  }
  if(bell){
   for(const [c,y,r,h] of [[ink,1.438,1.708,.127],[brass,1.579,1.833,.193],[gold,1.719,1.798,.163],[sun,1.806,1.66,.092],[trim,2.305,.699,.26],[ink,2.509,.487,.141],
    [trim,-1.599,1.954,.188],[gold,-1.796,2.148,.244],[ink,-1.938,2.183,.135],[hull,-2.09,2.317,.199],[trim,-2.24,2.256,.135]])post(g,c,0,y,0,r,h);
   dot(g,gold,0,1.778,0,1.625,.712,1.618);
   ring(g,gold,0,2.776,0,.269,.132);
   post(g,ink,0,45.8,0,.077,85.817);
   for(let j=0;j<20;j++)dot(g,brass,2.3*sin(j*PI/10),-2.102,2.3*cos(j*PI/10),.089)
  }else{
   put(g,mid,0,1.961,-.133,1.427,.31,1.062);put(g,silver,0,2.133,-.137,.92,.176,.792);
   for(const s of both){
    put(g,blue,s*.853,-1.847,0,.26,.584,.798);
    put(g,mid,s*.853,-2.097,0,.457,.224,2.273);
    for(const z of both)rod(g,steel,s*1.91,-.911,.42*z,s*1.14,-1.986,z*.964,.157)
   }
  }
  for(let j=0;j<11;j++){
   const x=j*.158-.79;
   put(g,j%4?cyan:rose,x,1.079-.42*x*x,-.318,.079,.109,.079)
  }
  // Lower console and a pair of forward lamps.
  put(g,ink,0,-1.079,1.002,2.025,.65,.539);
  put(g,trim,0,-.751,1.003,2.071,.101,.571);
  for(let j=-4;j<=4;j++)put(g,j%3?cyan:scarlet,j*.174,-.673,1.092,.12,.097,.099);
  for(const s of both){
   const x=s*1.535;
   for(const [c,z,r,h] of [[trim,1.11,.39,.794],[ink,1.533,.367,.148],[signal,1.629,.28,.084],[ivory,1.698,.185,.074]])post(g,c,x,-1.143,z,r,h).rotateX(PI/2);
   for(const v of both)put(g,ink,s*.692,-.643,.858+v*.119,.076,.319,.067).rotateX(-.26)
  }
  return bake(g,craft)
 }
 const brassBell=capsule(true),service=capsule(false),marina=window.GenPeople.makeNPC('marina'),riven=window.GenPeople.makeNPC('riven');
 craft.add(marina,riven);
 let hero,skin;
 const lights=both.map(s=>{
  const g=group();bloom(g,ivory,0,0,0,.859,.091);bloom(g,ivory,0,0,0,.098,.613);
  const m=bake(g,craft,true);m.position.set(s*1.535,-1.143,1.783);return m
 });
 const terrain=group(),reef=group(),shaft=group(),water=group(),specks=group();
 // Starfall's sun, seen from below through a broken canopy of waves.
 for(let i=0;i<401;i++){
  const x=114*rnd()-57,z=18-90*rnd();
  put(water,[ice,foam,cyan,blue][i%4],x,6+rnd(),z,.332+4.6*rnd(),.107,.082+1.09*rnd(),gem)
 }
 for(let i=0;i<23;i++){
  const y=6-i*4.3;
  for(const s of both){
   const x=s*(11+6*rnd()),z=-7-5*rnd(),r=2+rnd()*6;
   dot(terrain,[mid,slate,navy][i%3],x,y,z,r,5+12*rnd(),5);
   const b=4.5+rnd()*7;
   dot(terrain,i%2?navy:mid,s*b,y-3,-22,7.44,9,4.8);
   const c=5.91+3*rnd(),l=-3-3*rnd();
   dot(terrain,mid,s*(c+4),y,l,5.514,1.27,3.017);dot(terrain,i%2?blue:sea,s*(c+4),y+.75,l,5.031,.547,2.817);
   for(let j=0;j<5;j++){
    const u=s*(c+.55*j),a=(rnd()-.5)*2.5;
    const col=[rose,plum,lilac,violet,ice][(i+j)%5];
    rod(reef,col,u,y+.675,l,u+a,y+2.384,l,.184);
    rod(reef,col,u+a*.53,y+1.59,l,u+a*.37+.55*s,y+2.1,l,.116);
    dot(reef,j%3?sun:ice,u+a,y+2.43,l,.169)
   }
  }
 }
 // Riven takes the maintenance shaft with marked depth bands and cross braces.
 for(const s of both){
  const x=s*4.93;
  post(shaft,slate,x,-36,-2,.331,93);
  post(shaft,rust,x+s*.895,-36,-2.1,.425,93);
  for(let j=0;j<15;j++){
   const y=6-j*6.2;
   post(shaft,ink,x,y,-2,.482,.628);post(shaft,gold,x,y+.074,-2,.507,.196);
   post(shaft,red,x+s*.895,y,-2.1,.541,.24);
   rod(shaft,navy,x,y,-2,x+s*4,y-4,-3.13,.451);
   put(shaft,ink,x,y,-1.435,.882,1.619,.431);
   put(shaft,j%2?cyan:sun,x,y,-1.196,.546,1.28,.153)
  }
 }
 for(let i=0;i<521;i++){
  const x=rnd()*42-21,y=14-rnd()*99,z=-1-rnd()*27;
  bloom(specks,i%4?ice:ivory,x,y,z,.012+rnd()*.069,.016+rnd()*.093)
 }
 const servicePath=bake(shaft),openReef=bake(reef);
 bake(terrain);bake(water);bake(specks);
 // The relay cable runs through the submerged docking platform.
 const bay=group();
 post(bay,ink,0,-66.94,0,7,1.39);post(bay,slate,0,-66.22,0,6.696,.188);
 for(const [r,c] of [[5.82,navy],[4.6,red],[3.7,mid],[3.2,cyan]])post(bay,c,0,-65.97-r*.016,0,r,.132);
 for(const s of both){
  rod(bay,ink,s*3.8,-66,0,s*38,-66,0,.546);rod(bay,red,s*3.8,-65.681,0,s*38,-65.681,0,.426);
  for(let i=0;i<5;i++)put(bay,ink,s*(5+i*4.94),-65.852,0,.525,1.55,1.628);
  const x=3.454*s;
  for(const [c,y,r,h] of [[ink,-63.73,.376,5.431],[brass,-62.334,.463,.636],[cyan,-61.227,.389,1.719],[gold,-60.293,.557,.28]])post(bay,c,x,y,-4,r,h);
  dot(bay,rose,x,-59.85,-4,.328,.49,.328)
 }
 for(let i=0;i<24;i++)put(bay,i%2?ice:gold,5.416*cos(i*PI/12),-66.011,5.416*sin(i*PI/12),.468,.202,.204).rotateY(-i*PI/12);
 bake(bay);
 const schools=[],floaters=[],current=group();
 for(let j=0;j<6;j++){
  const g=group();
  for(let i=0;i<11;i++){
   const x=-3.8*rnd(),y=(rnd()-.5)*2.75,z=rnd()*2,c=[cyan,rose,gold][j%3];
   put(g,c,x,y,z,.343,.151,.108,gem);dot(g,ivory,x+.094,y+.021,z+.067,.041);
   put(g,c,x-.334,y,z,.114,.159,.068,gem)
  }
  schools.push(bake(g))
 }
 for(let j=0;j<10;j++){
  const g=group(),c=j%2?rose:cyan;
  dot(g,c,0,.09,0,.534,.397,.517);post(g,j%2?lilac:foam,0,-.009,0,.524,.127);
  for(let i=0;i<5;i++)rod(g,i%2?ivory:c,(i-2)*.154,-.031,0,(i-2)*.11,-.751-.451*rnd(),.081,.052);
  floaters.push(bake(g))
 }
 for(const s of both)for(let j=0;j<46;j++){
  const x=s*(1.971+rnd()*1.561),y=rnd()*16,z=.518+2.022*rnd(),r=.018+rnd()*.082;
  put(current,j%3?ice:foam,x,y,z,r,r*1.236,r,gem)
 }
 const bubbles=[bake(current),bake(current)];
 return (renderer,W,H,k,down,bell)=>{
  const next=look();
  if(!hero||skin!==next){
   if(hero)craft.remove(hero);
   skin=next;hero=window.GenPeople.makeHero(next);craft.add(hero)
  }
  brassBell.visible=marina.visible=openReef.visible=!!bell;
  service.visible=riven.visible=servicePath.visible=!bell;
  const t=k*6.4,f=down?k:1-k,v=ease(f),depth=63.5*v,swell=sin(PI*f),y=-depth+.154*sin(t*4)*swell;
  const aspect=W/H,short=H<440,close=ease((f-.074)/.251)*(1-ease((f-.468)/.261));
  const x=.221*sin(t*2.1)*swell;
  craft.position.set(x,y,0);
  craft.rotation.set(.038*sin(t*2.622)*swell,.084*sin(t*1.981),.029*cos(t*3.44)*swell);
  scene.background.copy(light).lerp(twilight,ease(v*3)).lerp(deep,ease((v-.27)/.553));
  scene.fog.color.copy(scene.background);scene.fog.density=.015+.0055*v;
  for(const [actor,s] of [[hero,-1],[bell?marina:riven,1]]){
   actor.position.set(.497*s,-1.026,.41);
   actor.rotation.y=PI+s*.183+.197*sin(t*1.832+s)+.091*s*sin(5*t);
   actor.userData.animate(t,0,t*4)
  }
  const pulse=.558+.367*max(0,cos(t*5.63))**4;
  for(const m of lights)m.scale.setScalar(pulse);
  for(let j=0;j<2;j++)bubbles[j].position.set(.166*sin(3*t),y+(t*5.65+depth)%16-16+16*j,-.61);
  schools.forEach((m,i)=>{
   const a=i%2?1:-1;
   m.position.set(a*(6*sin(t*.621+i*1.33)+1),-4-i*10+.768*cos(t*1.694+i),-5.4-i%2);
   m.scale.x=a*(cos(t*.621+i*1.33)>0?1:-1);
   m.visible=abs(m.position.y-y)<20
  });
  floaters.forEach((m,i)=>{
   m.position.set((i%2?1:-1)*(3.748+1.297*sin(t*1.33+i)),.23-i*6.332+.381*cos(t*2.973+i),i%3-1.44);
   m.rotation.z=.248*sin(i+t*2.13);m.scale.y=.996+.199*cos(t*3.356+i);
   m.visible=abs(m.position.y-y)<16
  });
  const yaw=(.39-.734*ease(f))*(1-.634*close)*min(1,1.516/aspect);
  const range=(11.3-6.47*close)*max(1,(.759-.137*close)/aspect)*(short?1.41:1);
  const targetY=y+.112*close+range*(short?.046:0),targetZ=.603+.305*close;
  cam.aspect=aspect;cam.updateProjectionMatrix();
  cam.position.set(x+range*sin(yaw),targetY+range*(.101+.17*ease((f-.55)/.42)-.085*close),targetZ+range*cos(yaw));
  cam.lookAt(x,targetY,targetZ);renderer.render(scene,cam)
 }
};
;

// deep-city.js
window.makeDeepCity=function(base,helper){
 'use strict';
 const {batch,dynamic,landmark,world}=helper;
 const T=window.THREE,{sin,cos,abs,PI,min,max,floor,round,hypot}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x151831,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  ice=0x83f4e7;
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
  updates.push((t,p,cam,film,world)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<46&&abs(z-cam.position.z)<46;
   if(m.visible)fn(m,t,p,film,world)
  });
  return m
 }
 const rose=0xc73267,blush=0xffd69d,pink=0xff5f97,navy=0x183657,blue=0x33749d,amethyst=0x815cb1,iris=0x8b96e9,opal=0xdedaff,
  aqua=0x4afffb,grape=0x552e6e,marine=0x147692;
 const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 function star(g,x,y,z,r,c=gold){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   gem(g,c,x+.4*r*sin(a),y+.4*r*cos(a),z,r*.325,r*.66,r*.33).rotateZ(-a)
  }
  orb(g,sun,x,y,z+.07*r,.359*r)
 }
 function hoop(g,c,x,y,z,r,d=.068,b=1,n=24){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const ring=new T.Mesh(new T.TorusGeometry(r,d,5,n),mats.get(c));
  ring.position.set(x,y,z);ring.scale.y=b;g.add(ring);return ring
 }

 const {W,H,blocked}=world;
 const teal=0x128791,lagoon=0x48bfb2,pearl=0xeaffdf,turq=0x5aefcc,
  steel=0x6e8fae,clay=0xc75c42,fire=0xfe654d,peach=0xffa775,foam=0xcefef2;
 let seed=7291;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),choice=a=>a[floor(random()*a.length)];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 function tile(x,z){
  const id=floor(x/10)+128*floor(z/10);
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
 // Every floor tile comes from the city's collision field. Brass surrounds
 // separate the old brick streets from the newer steel rescue platforms.
 const walk=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&!blocked.has(x+','+z);
 const paved=(x,z)=>walk(x,z)||x>=39&&x<=51&&z>=22&&z<=33||x>=83&&x<=95&&z>=22&&z<=33||
  x>=55&&x<=79&&z>=25&&z<=33||x>=53&&x<=81&&z>=14&&z<=20||x>=50&&x<=77&&z>=36&&z<=46||
  x>=79&&x<=88&&z>=40&&z<=45||x>=41&&x<=47&&z>=37&&z<=41||
  x>=10&&x<=16&&z>=12&&z<17||x>=117&&x<=123&&z>=12&&z<17||x>=20&&x<=26&&z>=33&&z<37||
  (x<34||x>100)&&((walk(x,z-1)&&walk(x,z+1))||(walk(x-1,z)&&walk(x+1,z)));
 const main=(x,z)=>abs(x-67)<2&&z>=25&&z<=44||
  abs(z-29)<2||abs(z-40)<2&&(x<51||x>84)||abs(z-43)<2&&x>=53&&x<88||
  x>=53&&x<=81&&abs(z-18)<2||
  [44,60,74,90].some(a=>abs(x-a)<2)&&z>=16&&z<=42||
  (abs(x-13)<2||abs(x-120)<2)&&z>14&&z<31;
 function plate(m,x,z,w,d,h,c){
  quad(m,c,[x-w,h,z-d],[x-w,h,z+d],[x+w,h,z+d],[x+w,h,z-d])
 }
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  if(!paved(x,z))continue;
  const m=tile(x,z),road=main(x,z),west=x<36,east=x>=99;
  const col=choice(road?[0x8fc0c0,0x90c0bd,0x97c9c5,0x87bfbf]:
   west?[0x387595,0x427a97,0x407497]:east?[0x435e94,0x456a93,0x486799]:[0x498b95,0x528997,0x4b8c9e]);
  plate(m,x,z,.5,.5,0,road?0x69a4ae:0x2b617a);
  plate(m,x,z,.482,.482,.008,col);
  if((x+z)%5===1)plate(m,x+.372,z+.369,.034,.034,.013,road?ivory:0x6293a6);
  for(const [u,v] of [[0,1],[0,-1],[1,0],[-1,0]]){
   const x0=x+u*.5,z0=z+v*.5;
   const point=(d,y,k=0)=>[x0+v*d-u*k,y,z0-u*d-v*k];
   if(paved(x+u,z+v)){
    if(road&&!main(x+u,z+v))quad(m,0xe9ac59,point(-.5,.016),point(-.5,.016,.095),point(.5,.016,.095),point(.5,.016));
    continue
   }
   for(const [top,lo,c] of [[.063,-.07,gold],[-.07,-.32,navy],[-.32,-.41,aqua],[-.41,-1.07,marine],[-1.07,-1.35,navy]]){
    quad(m,c,point(-.5,top),point(.5,top),point(.5,lo),point(-.5,lo))
   }
   quad(m,honey,point(-.5,.063),point(.5,.063),point(.5,.063,.127),point(-.5,.063,.127));
   if((x+z)%4===0){
    rod(m,navy,x0-u*.16,-8,z0-v*.16,.33,7,.237,6);
    rod(m,honey,x0-u*.16,-1.77,z0-v*.16,.333,.195,.333,6)
   }
  }
 }
 function roseDeck(x,z,r,c){
  const m=tile(x,z);
  for(const [y,k,size] of [[.022,ink,1],[.023,gold,.966],[.024,navy,.941],[.025,marine,.84],[.026,blue,.653]]){
   disk(m,k,x,y,z,r*size,r*size,28)
  }
  for(let j=0;j<8;j++){
   const a=PI*j/4,s=j%2?.57:.86;
   const p=(i,u)=>[x+r*(sin(a)*i+cos(a)*u),.034,z+r*(cos(a)*i-sin(a)*u)];
   tri(m,c,p(0,0),p(.18,.118),p(s,0));tri(m,foam,p(0,0),p(s,0),p(.18,-.118))
  }
  disk(m,honey,x,.038,z,.171*r,.171*r,16);
  disk(m,c,x,.039,z,.118*r,.118*r,12)
 }
 for(const [x,z,r,tint] of [[67,41,2.66,turq],[10,21,2.66,gold],[123,23,2.68,turq],[26,14,2.32,ice],[107,14,2.31,gold],[9,35,2.38,pink],[123,38,2.43,gold],[44,28,1.56,turq],[90,28,1.55,peach]])roseDeck(x,z,r,tint);
 for(const [x,z,col] of [[64,44,fire],[70,43,aqua]]){
  const m=tile(x,z);
  disk(m,navy,x,.022,z,.807,.807,16);disk(m,col,x,.026,z,.74,.74,16);
  if(x===64){
   plate(m,x,z,.155,.521,.033,ivory);plate(m,x,z,.51,.155,.036,ivory)
  }else{
   plate(m,x,z,.464,.311,.032,navy);plate(m,x,z-.23,.48,.082,.034,ivory)
  }
 }
 // Bridges carry a narrow pipe running above each edge of the chasm.
 for(const [x,z,u,v] of [[60,20.5,60,24.5],[74,20.5,74,24.5],[60,33.5,60,35.5],[74,33.5,74,35.5],[44,33.5,44,36.5],[89,33.5,89,39.5],[31.5,29,38.5,29],[95.5,29,101.5,29],[29.5,40,40.5,40],[90.5,40,104.5,40]]){
  for(const k of both){
   const a=x===u?1.637*k:0,b=z===v?1.637*k:0,m=tile(x,z);
   if(Array.from({length:round(hypot(u-x,v-z))+1},(_,i)=>walk(round(x+a+Math.sign(u-x)*i),round(z+b+Math.sign(v-z)*i))).some(Boolean))continue;
   girder(m,[x+a,.51,z+b],[u+a,.51,v+b],.066,wood,gold);
   for(let i=0;i<=4;i++)rod(m,navy,x+a+(u-x)*i/4,-.56,z+b+(v-z)*i/4,.082,1.138,.073,5)
  }
 }
 // Beyond the glass domes sit rows of flooded high rises.
 const skyline=[sheet(),sheet()];
 for(const z of [-1,57])for(let i=-4;i<=33;i++){
  const x=4.81*i,y=2.37+random()*10,v=z+(z<5?-1:1)*random()*6,m=skyline[z<0?0:1];
  const r=1.1+random(),c=choice([0x1b466c,0x2a6881,0x143a60]),l=z<5?1:-1;
  rod(m,c,x,-9,v,r,9+y,r,8);
  rod(m,navy,x,y,v,r*1.058,.297,r*.99,8);
  mound(m,choice([0x136275,0x276d7d,0x207f81]),x,y+.282,v,r,1.496,r,8);
  rod(m,0xdf9852,x,y,v,.087,2.62);
  for(let k=0;k<3;k++){
   const a=(k-1)*.38;
   for(let p=1;p<y+1;p+=1.21){
    if(random()<.23)continue;
    const bx=x+a*r,bz=v+(1.03-.31*abs(a))*l*r;
    quad(m,choice([0x318eaa,gold,turq,0x42a29f]),[bx-.159,p-.114,bz],[bx+.159,p-.114,bz],[bx+.159,p-.61,bz],[bx-.159,p-.61,bz])
   }
  }
 }
 const towers=skyline.map(s=>shape([s]));dynamic.add(...towers);
 // Brass ribs catch the sunlight on the domes enclosing the three districts.
 const ribs=[];
 function glassRibs(x,z,a,b,h){
  const sections=Array.from({length:12},sheet);
  const pos=(q,u)=>[x+a*cos(q)*cos(u),3.50+h*sin(u),z+b*sin(q)*cos(u)];
  for(let j=0;j<12;j++){
   const q=j*PI/6,o=pos(q,0),m=sections[j];
   for(let i=0;i<8;i++){
    const a=pos(q,i*PI/16),b=pos(q,(i+1)*PI/16);
    girder(m,a,b,.155,navy,j%2?teal:honey)
   }
   if([-1,0,1].some(i=>[-1,0,1].some(j=>walk(round(o[0])+i,round(o[2])+j))))continue;
   rod(m,marine,o[0],-8,o[2],.448,11.5);
   for(const y of [.38,1.896])rod(m,gold,o[0],y,o[2],.554,.214);
   mound(m,aqua,o[0],3.5,o[2],.296,.772,.296)
  }
  for(const [u,c] of [[.029,gold],[.157,marine],[.48,lagoon],[1.17,gold]]){
   for(let j=0;j<48;j++){
    const a=pos(j*PI/24,u),b=pos((j+1)*PI/24,u);
    girder(sections[floor(j/4)],a,b,.081,c)
   }
  }
  for(const section of sections){
   const obj=shape([section]);
   obj.geometry.computeBoundingBox();obj.geometry.boundingBox.expandByScalar(.861);
   dynamic.add(obj);ribs.push(obj)
  }
 }
 glassRibs(67,29,39,24,20);glassRibs(16,26,23,25,14);glassRibs(118,26,23,25,14);
 // The low glass-garden lanterns, corals and cargo stacks share the same
 // reserved squares as the original streets.
 for(const [x,z] of [[4,13],[17,12],[22,12],[30,14],[23,20],[4,22],[14,26],[29,27],[5,32],[12,34],[19,38],[27,38],[22,44],[102,28],[109,22],[110,35],[110,42],[116,21],[119,34],[127,21],[131,22],[129,37],[122,42],[113,41],[104,13],[111,12],[57,20],[62,20],[73,20],[76,20],[56,30],[78,30],[95,30],[39,30],[51,37],[62,42],[73,42],[77,44],[84,33]]){
  if(walk(x,z))continue;
  const g=group();
  tube(g,navy,0,.733,0,.126,1.673,.794,6);
  for(const y of [.106,.396,1.44,1.989])tube(g,honey,0,y,0,.209,.124,1,6);
  tube(g,(x+z)%3?sun:aqua,0,1.71,0,.19,.463,1,6);
  gem(g,marine,0,2.11,0,.284,.28,.284);
  landmark(g,x,z,.46,.46,2.4)
 }
 const crates=[[5,18],[27,10],[9,41],[27,43],[119,27],[107,9]];
 for(const [x,z] of crates){
  const g=group();
  for(const [a,y] of [[-.47,.457],[.47,.457],[0,1.324]]){
   box(g,wood,a,y,0,.867,.863,.774);box(g,honey,a,y,0,.819,.724,.802);
   for(const k of both){
    box(g,navy,a+.284*k,y,0,.073,.887,.818);box(g,gold,a,y+.261*k,0,.84,.061,.82)
   }
   gem(g,peach,a,y,.431,.163,.157,.055)
  }
  landmark(g,x,z,2,.89,1.8)
 }
 for(const [x,z] of [[110,40],[127,34],[128,13],[6,31],[21,41],[119,42]]){
  const g=group(),wheel=group();
  box(g,ink,0,.66,0,1.793,1.484,.639);box(g,honey,0,.747,0,1.832,.156,.681);
  hoop(g,navy,0,1.68,.032,1.21,.202);hoop(g,gold,0,1.68,.21,1.185,.08);
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   box(wheel,i%2?marine:teal,.62*sin(a),.62*cos(a),0,.304,.98,.218).rotation.z=-a+.229
  }
  disc(wheel,navy,0,0,.074,.364,.17);disc(wheel,aqua,0,0,.192,.219,.108);
  const own=landmark(g,x,z,2.97,1,3.06);
  animate(wheel,x,1.68,z+.016,own,(o,t)=>o.rotation.z=t*.763+x)
 }
 for(const [x,z] of [[3,17],[8,10],[18,15],[23,9],[31,18],[30,32],[9,31],[4,37],[17,40],[19,43],[23,45],[111,16],[102,31],[104,11],[115,16],[125,12],[131,24],[122,41],[130,36],[106,42]]){
  const m=tile(x,z),c=choice([pink,fire,aqua,peach]);
  rod(m,navy,x,-2,z,.411,2.28,.495,6);
  for(let k=-2;k<=2;k++){
   const r=.147*k,h=1.46-.31*abs(k)+random()*.36;
   girder(m,[x,.25,z],[x+r,h*.62,z+r*.36],.075,c);
   rod(m,c,x+r,h*.62,z+r*.36,.083,h*.46);
   mound(m,ivory,x+r,h*1.08,z+r*.36,.099,.11,.099)
  }
 }
 for(let i=0;i<327;i++){
  const x=random()*143-4,z=random()*54-2;
  if(paved(round(x),round(z)))continue;
  const m=tile(x,z),h=random()*3.7-4.49,r=1.036+random();
  mound(m,choice([0x173968,0x184f71,0x183867]),x,-7.6,z,r,7.6+h,r,6);
  if(i%4===0)continue;
  const c=choice([pink,teal,aqua,fire,iris,peach]);
  for(let j=0;j<4;j++)mound(m,c,x+.305*sin(j*1.83),h-.883,z+.291*cos(j*1.83),.33,random()*1.25, .336,4,.462*sin(j*1.83))
 }
 const chunks=[];
 for(const part of pieces.values()){
  const chunk=shape([part]);
  chunk.geometry.computeBoundingSphere();dynamic.add(chunk);chunks.push(chunk)
 }
 pieces.clear();
 const vault=sheet(),tones=[0x081331,0x0d254c,0x10335d,0x15557d,0x237298,0x2a91ad,0x43b0bc,0x81d8db,0xb2ffea];
 const ray=(a,y,r=49)=>[sin(a)*r,y,cos(a)*r];
 for(let j=0;j<24;j++){
  const a=j*PI/12,b=a+PI/12;
  for(let k=0;k<tones.length;k++){
   const y=-30+k*8;
   quad(vault,tones[k],ray(a,y),ray(b,y),ray(b,y+8),ray(a,y+8))
  }
  tri(vault,tones[8],ray(a,42),ray(b,42),[0,43,0])
 }
 for(let i=0;i<36;i++){
  const a=PI*random()*2,d=random()*.094+.011;
  for(let j=0;j<5;j++){
   const y=32-j*6,q=a-j*.046;
   quad(vault,[0xb3fffa,0x98eeed,0x6acfd0,0x48b0cc,0x3093b4][j],ray(q,y,44),ray(q+d,y,44),ray(q+d-.046,y-6,44),ray(q-.046,y-6,44))
  }
 }
 const sky=shape([vault],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});dynamic.add(sky);
 const abyss=sheet();plate(abyss,0,0,142,76,-7.87,0x102545);
 dynamic.add(shape([abyss]));
 const schools=[];
 for(let i=0;i<8;i++){
  const m=sheet(),c=choice([0xf8bc63,0x8dffef,0x26bcce,0xfd8474]);
  for(let j=0;j<14;j++){
   const x=random()*4,y=random()*1.19,z=random()*1.68;
   tri(m,c,[x-.286,y,z],[x+.144,y+.129,z],[x+.187,y-.132,z]);tri(m,foam,[x+.142,y,z],[x+.27,y+.128,z],[x+.27,y-.147,z])
  }
  const fish=shape([m],true);dynamic.add(fish);schools.push(fish)
 }
 const dust=sheet();
 for(let i=0;i<570;i++){
  const x=random()*148-7,z=random()*60-4,y=random()*11;
  tri(dust,i%2?turq:ivory,[x-.041,y,z],[x+.039,y,z],[x,y+.096,z+.026])
 }
 const lampDew=shape([dust],true);dynamic.add(lampDew);
 // Mechanical details are batched separately so the pumps and clock
 // can animate without rebuilding the civic plaza.
 const diskFace=(g,x,y,z,r,c=teal)=>{
  disc(g,navy,x,y,z,r,.238);disc(g,gold,x,y,z+.13,r*.912,.082);disc(g,ink,x,y,z+.196,r*.761,.064);
  disc(g,c,x,y,z+.225,r*.62,.044);
  box(g,foam,x-.089*r,y+.251*r,z+.256,.174*r,.549*r,.036).rotation.z=-.725
 };
 function platform(g,w,d){
  for(const [y,k,h,f] of [[-.62,ink,1.32,.97],[.079,honey,.144,1],[.233,navy,.233,.973],[.354,teal,.047,.948]]){
   box(g,k,0,y,0,w*f,h,d*f)
  }
 }
 function dial(g,x,y,z,r){
  diskFace(g,x,y,z,r,ivory);
  for(let j=0;j<9;j++){
   const a=(j-4)*.578;
   box(g,j===8?fire:ink,x+.503*sin(a)*r,y+.503*cos(a)*r,z+.279,.045*r,.119*r,.027).rotation.z=-a
  }
 }
 for(const west of both){
  const x=67+23*west,z=22.82,c=west<0?turq:peach,side=west<0?'west':'east',g=group();
  platform(g,6.82,3.2);
  box(g,navy,0,1.63,0,3.78,2.72,2.17);box(g,marine,0,2.495,.04,3.63,2.317,2.124);
  for(const s of both){
   const k=2.52*s;
   for(const [y,col,r,d] of [[1.725,marine,.722,2.828],[1.914,c,.554,1.673],[.588,honey,.85,.35],[3.188,honey,.814,.282],[3.346,navy,.692,.177]]){
    tube(g,col,k,y,0,r,d)
   }
   orb(g,c,k,3.36,0,.673,.631,.673);
   for(let j=-1;j<=1;j++)box(g,navy,k+j*.42,1.886,.674,.09,2.44,.147);
   tube(g,gold,k,4.079,0,.209,.298);
   box(g,wood,k*.88,.861,-.49,.181,.32,1.896);
   beam(g,gold,k,3.73,-.32,k,4.272,-.45,.201);
   beam(g,honey,k,4.17,-.45,0,4.17,-.45,.237)
  }
  dial(g,0,3.32,1.113,.84);
  disc(g,ink,0,1.656,1.127,1.049,.223);
  hoop(g,steel,0,1.656,1.279,.954,.082);
  const spin=group(),needle=group();
  for(let i=0;i<6;i++){
   const a=i*PI/3;
   box(spin,c,.539*sin(a),.539*cos(a),0,.239,.78,.111).rotation.z=-a+.398
  }
  disc(spin,honey,0,0,.13,.31,.187);disc(spin,ink,0,0,.253,.178,.117);
  box(needle,fire,0,.184,0,.085,.403,.054);
  const own=landmark(g,x,z,6.82,3.2,4.38),power=p=>p.pumps.includes(side);
  animate(spin,x,1.656,z+1.367,own,(m,t,p)=>m.rotation.z=power(p)?west*t*3.523:0);
  animate(needle,x,3.32,z+1.436,own,(m,t,p,f)=>{
   m.rotation.z=power(p)?-1.219+.041*sin(t*5.23):1.207-Math.min(1,f?.side===side?(f.turns||0)/24:0)
  });
  const pipes=group();
  for(const s of both)for(let i=0;i<3;i++)box(pipes,turq,s*2.52,1.148+i*.603,.736,.625,.123,.083);
  animate(pipes,x,0,z,own,(m,t,p)=>m.visible=power(p))
 }
 // Brass hourglass and old fountain at the centre of the flooded city.
 {
  const x=67,z=26.43,g=group();platform(g,6.49,5.95);
  box(g,navy,0,3.132,0,4.3,5.826,3.434);
  box(g,teal,0,3.35,.28,4.1,5.68,3.29);
  box(g,ink,0,1.63,1.951,.91,2.55,.104);
  for(const side of both){
   tube(g,honey,side*2.1,3,.10,.208,5.754);
   box(g,wood,side*1.31,1.67,1.941,.933,1.75,.133);
   for(let i=0;i<3;i++)for(const k of both)
    box(g,sun,side*1.31+.184*k,1.138+i*.531,2.024,.309,.455,.064);
   for(const y of [.75,2.82,5.88])tube(g,navy,side*2.1,y,.1,.297,.215);
   tube(g,gold,side*2.516,1.131,2.246,.145,1.6);
   gem(g,turq,side*2.516,2.299,2.246,.326,.51,.326)
  }
  for(const [y,c,r] of [[6.122,ink,2.85],[6.317,gold,2.726],[6.45,marine,2.628]])tube(g,c,0,y,0,r,.21,1,14);
  for(let i=0;i<5;i++){
   const a=i*PI/10,b=a+PI/10,r=2.54*cos(a),k=2.54*cos(b);
   tube(g,i<=2?teal:lagoon,0,6.54+.71*(sin(a)+sin(b)),0,r,1.42*(sin(b)-sin(a)),k/r,14);
   for(let j=0;j<7;j++){
    const q=j*tau/7;
    beam(g,gold,r*sin(q),6.54+1.42*sin(a),r*cos(q),k*sin(q),6.54+1.42*sin(b),k*cos(q),.065)
   }
  }
  gem(g,gold,0,8.086,0,.173,.246,.173);
  disc(g,wood,0,4.365,2.01,1.858,.31);disc(g,sun,0,4.365,2.231,1.758,.154);
  disc(g,ink,0,4.365,2.346,1.59,.148);disc(g,marine,0,4.365,2.448,1.288,.054);
  for(let j=0;j<60;j++){
   const a=j*PI/30,big=j%5===0,r=big?1.381:1.464;
   box(g,big?ivory:turq,r*sin(a),4.365+r*cos(a),2.482,big?.114:.044,big?.262:.072,.031).rotation.z=-a
  }
  disc(g,clay,0,4.365,2.622,.19,.111);
  const own=landmark(g,x,z,6.49,5.95,8.322);
  for(const minute of [true,false]){
   const arm=group();
   box(arm,minute?sun:foam,0,minute?.495:.329,0,minute?.083:.16,minute?1.295:.956,.061);
   gem(arm,minute?sun:foam,0,minute?1.095:.726,0,.127,.198,.074);
   animate(arm,x,4.365,z+(minute?2.583:2.521),own,(o,t,p,f)=>{
    const reverse=f?.kind==='timeJump'?Math.min(1,f.age/3):0;
    o.rotation.z=(minute?.10472:.00873)+reverse*tau*(minute?3:.25)
   })
  }
  const pend=group();box(pend,gold,0,-.821,0,.088,1.684,.084);
  disc(pend,honey,0,-1.62,0,.25,.113);disc(pend,turq,0,-1.63,.081,.189,.075);
  animate(pend,x,2.657,z+2.059,own,(o,t,p)=>o.rotation.z=p.pumps.length?.132*sin(t*3.872):0);
  for(const s of both){
   const spark=group();gem(spark,ivory,0,0,0,.23,.553,.244);
   animate(spark,x+s*2.516,2.3,z+2.244,own,(o,t,p)=>{
    o.visible=p.pumps.includes(s<0?'west':'east');
    o.scale.setScalar(1.395+.146*sin(t*3.657))
   })
  }
 }
 // Civic buildings. Each of the two archive cylinders tracks one pump.
 for(const archive of [true,false]){
  const g=group(),x=archive?60:74,z=14.13;
  platform(g,9.87,4.55);
  box(g,navy,0,2.243,0,8.5,4.103,3.821);
  box(g,archive?lagoon:blue,0,2.41,0,8.234,3.95,3.932);
  for(const i of [-2,-1,1,2]){
   const a=1.318*i+.284*Math.sign(i);
   box(g,ink,a,2.241,1.98,.941,2.74,.193);
   for(let j=0;j<4;j++)box(g,j===0||j===3?gold:archive?ice:peach,a,1.29+j*.632,2.082,.653,.496,.091)
  }
  box(g,navy,0,1.831,1.842,2.437,3.074,.645);
  box(g,ink,0,1.837,2.173,1.919,2.913,.148);
  for(const s of both){
   const a=s*4;
   tube(g,marine,a,2.336,-.316,.903,4.29,1,10);
   for(const y of [.552,1.064,3.364,3.913,4.57])tube(g,honey,a,y,-.316,1.012,.156,1,10);
   orb(g,archive?teal:clay,a,4.561,-.316,.901,1.175,.901);
   gem(g,sun,a,5.667,-.316,.252,.496,.252);
   for(const j of [-1,0,1])box(g,ivory,a+j*.387,2.157,.536,.174,1.88,.094)
  }
  box(g,ink,0,4.242,0,8.86,.308,4.26);box(g,honey,0,4.457,0,8.723,.167,4.252);
  for(let i=0;i<4;i++)box(g,archive?teal:blue,0,4.691+i*.276,-.142,7.93-i*.28,.336,3.89-.846*i);
  diskFace(g,0,4.53,2.174,.913,archive?aqua:fire);
  if(archive){
   for(let j=0;j<5;j++)box(g,navy,.139*(j-2),4.534,2.498,.072,1.02-.39*abs(j-2),.066)
  }else{
   star(g,0,4.52,2.462,.508)
  }
  const own=landmark(g,x,z,9.87,4.55,6.21);
  for(const s of both){
   const gate=group();
   box(gate,archive?blue:wood,0,0,0,.884,2.719,.12);
   for(let i=0;i<3;i++)box(gate,honey,0,(i-1)*.907,.095,.88,.125,.082);
   if(!archive){box(g,wood,.47*s,1.84,2.294,.881,2.79,.126);continue}
   animate(gate,x+s*.466,1.84,z+2.304,own,(o,t,p)=>o.position.x=x+s*(p.pumps.length===2?1.45:.462));
   const light=group();
   for(let j=0;j<4;j++)box(light,aqua,0,1.38+.445*j,0,.787,.276,.172);
   animate(light,x+4*s,0,z+.657,own,(o,t,p)=>o.visible=p.pumps.includes(s<0?'west':'east'))
  }
 }
 // The damaged lighthouse lies on a small shelf beside the archive.
 {
  const g=group();
  for(const [y,col] of [[.3,navy],[1,ivory],[2,fire],[3,ivory],[4,fire],[5,ivory]]){
   tube(g,col,0,y,0,1.34-.109*y,1.041,.921,12)
  }
  tube(g,navy,0,5.45,0,1.113,.33);
  tube(g,sun,0,6.12,0,.75,1.048);
  tube(g,marine,0,7,0,1.26,.933,.091);
  for(let j=0;j<6;j++)tube(g,navy,.78*sin(j*PI/3),6.12,.78*cos(j*PI/3),.061,1.164);
  landmark(g,83,19.4,2.74,2.74,7.54)
 }
 // A family of terracotta roofs and scalloped market awnings.
 for(const [x,z,w,d,shop,inn] of [[56.5,39.51,5.89,3.64,false],[77.5,39.51,5.89,3.64,true],[63.1,35,3.89,2.66,false],[71.44,35,3.93,2.66,true],[43.4,37.69,4.24,2.59,false],[23,34.5,6.47,3.94,true,true]]){
  const g=group();
  platform(g,w,d);box(g,shop?marine:blue,0,1.416,0,w*.91,2.296,d*.925);
  const q=d*.47;
  for(const s of both){
   const k=w*.299*s;
   box(g,ink,k,1.608,q,.864,1.183,.145);
   for(const a of both)for(const b of both)box(g,sun,k+a*.173,1.614+b*.254,q+.073,.26,.408,.112);
   box(g,wood,s*w*.426,1.516,q,.12,2.217,.116);
   box(g,shop?teal:clay,0,3.092,s*.252*d,w,.238,d*.635).rotation.x=s*.615
  }
  box(g,honey,0,3.115+.172*d,0,w+.181,.166,.178);
  box(g,ink,0,1.349,q,1.16,2.131,.183);
  box(g,wood,0,1.361,q+.114,.878,1.856,.126);
  disc(g,gold,.249,1.326,q+.22,.092,.104);
  if(shop)for(let j=0;j<9;j++){
   const a=w*.0965,c=j%2?ivory:inn?lagoon:fire;
   box(g,c,(j-4)*a,2.627,q+.26,a,.135,.887).rotation.x=.28;
   box(g,c,(j-4)*a,2.418,q+.621,a,.291,.13)
  }
  if(inn){
   diskFace(g,0,3.24,q+.19,.854,navy);
   for(const j of [-1,1]){
    const a=group(g,j*2.46,3.276,.212);
    tube(a,honey,0,.459,0,.287,1.667);tube(a,ink,0,1.304,0,.348,.219)
   }
   disc(g,sun,-.072,3.259,q+.521,.411);disc(g,navy,.095,3.362,q+.571,.368)
  }
  landmark(g,x,z,w,d,inn?4.75:4.15)
 }
 // Recover the lifeboat from its cradle. Each control moves a different
 // part, and a failed operation lets the floating cradle sink back.
 {
  const x=13,z=14.28,g=group(),boat=group();
  platform(g,6.94,4.53);
  box(g,navy,0,.381,.257,5.73,.122,3.24);
  box(g,teal,0,.467,.257,5.531,.137,3.05);
  for(const side of both){
   box(g,navy,2.769*side,2.395,0,.391,4.213,.646);
   beam(g,honey,2.763*side,2.953,0,1.527*side,4.217,0,.21);
   for(let y=0;y<5;y++)box(g,honey,2.778*side,.726+y*.778,0,.468,.113,.723);
   gem(g,ice,side*2.77,4.613,0,.17,.317,.17);
   beam(g,honey,2.753*side,1.858,0,2.753*side,.294,-1.904,.24)
  }
  box(g,navy,0,4.252,0,6.459,.413,.462);box(g,gold,0,4.359,.263,6.47,.098,.097);
  const own=landmark(g,x,z,6.97,4.53,4.812);
  const step=(p,f,w)=>f?.page==='launch'?(f.notes?.length||0):(w.star.reply==='map'?p.primed:p.reserve)?3:0;
  const lifting=(p,f,w)=>step(p,f,w)>=2?(f?.page==='launch'?ease(f.moveAge/.41):1):0;
  for(const [y,c,r,h,k] of [[-.281,clay,1.83,.67,1.28],[.101,ivory,2.416,.234,1],[.276,wood,2.452,.141,1],[.341,shade,2.186,.061,1]]){
   tube(boat,c,0,y,0,r,h,k,12).scale.z=r*.383
  }
  for(const j of [-1,0,1]){
   box(boat,honey,j*.927,.412,0,.34,.136,1.527);
   for(const s of both)disc(boat,navy,j*.87,-.083,s*(j?.801:.901),.124,.078)
  }
  for(const k of both){
   hoop(boat,fire,1.311*k,.196,.736,.265,.083);
   for(const a of both)box(boat,ivory,k*1.311+a*.243,.206,.742,.154,.129,.181)
  }
  const mast=group();disc(mast,honey,0,0,0,.429,.202);
  for(let i=0;i<4;i++)box(mast,navy,0,0,.176,.061,.83,.112).rotation.z=i*PI/4;
  animate(mast,x+2.77,2.339,z+.41,own,(o,t,p,f,w)=>o.rotation.z=lifting(p,f,w)*6.323);
  const pin=group();box(pin,fire,0,0,0,.21,.635,.363);disc(pin,sun,0,.21,.224,.246,.123);
  animate(pin,x-2.764,2.49,z+.412,own,(o,t,p,f,w)=>o.position.y=step(p,f,w)>0?3.616:2.38);
  animate(boat,x,1.124,z+.134,own,(o,t,p,f,w)=>{
   const u=lifting(p,f,w);
   o.position.y=1.168+1.378*u;
   o.rotation.z=u*(step(p,f,w)===3?.022:.102)*sin(t*3.297)
  });
  for(const side of both){
   const chain=group();box(chain,ivory,0,-.5,0,.039,1,.044);
   animate(chain,x+1.53*side,4.23,z+.079,own,(o,t,p,f,w)=>o.scale.y=2.942-1.37*lifting(p,f,w))
  }
  const brake=group();disc(brake,ice,0,0,0,.216,.13);
  animate(brake,x,4.257,z+.326,own,(o,t,p,f,w)=>o.visible=step(p,f,w)===3)
 }
 // The three fuses mirror the state of the cabin's backup circuit.
 {
  const x=120,z=14.253,g=group();platform(g,6.932,4.355);
  box(g,ink,0,2.217,-.349,5.143,3.941,2.878);
  box(g,teal,0,2.229,-.218,4.931,3.652,2.731);
  box(g,navy,0,2.198,.989,4.502,2.94,.641);
  for(const s of both){
   const a=s*2.678;
   tube(g,marine,a,2.111,0,.624,3.656);
   for(let i=0;i<6;i++)tube(g,i%2?gold:navy,a,1.038+i*.507,0,.705,.152);
   tube(g,ink,a,4.033,0,.602,.29);orb(g,peach,a,4.239,0,.447,.351,.447);
   beam(g,honey,0,4.748,0,a,4.009,0,.186)
  }
  box(g,honey,0,4.262,-.296,5.046,.244,3.169);
  diskFace(g,0,4.109,1.329,.767,navy);
  beam(g,sun,.176,4.586,1.612,-.117,4.088,1.617,.155);
  beam(g,sun,-.128,4.097,1.624,.102,4.102,1.638,.126);
  beam(g,sun,.134,4.139,1.616,-.157,3.69,1.616,.14);
  const signals=[];
  for(let i=0;i<3;i++){
   const a=1.356*(i-1),lamp=group();
   tube(g,ink,a,2.183,1.514,.452,1.85,1,10);
   for(const s of both)tube(g,honey,a,2.183+.949*s,1.509,.508,.243);
   for(let j=0;j<4;j++)tube(lamp,i===1?fire:turq,0,-.53+j*.352,0,.471,.232);
   box(lamp,white,-.073,0,.444,.061,1.451,.066);signals.push(lamp)
  }
  const own=landmark(g,x,z,6.94,4.355,4.932);
  signals.forEach((lamp,i)=>animate(lamp,x+1.356*(i-1),2.187,z+1.511,own,(o,t,p,f,w)=>{
   const ok=w.star.reply==='map'?p.reserve:p.primed;
   o.visible=f?.page==='grid'?!!f.lights?.[i]:ok?i!==1:i===1
  }))
 }
 // Both travel choices keep their own hull at the loading pier.
 {
  const x=82,z=40,g=group();
  platform(g,6.49,4.577);
  for(const k of both){
   tube(g,navy,k*2.759,2.42,0,.228,4.623);
   for(const y of [.537,1.613,2.689,3.765,4.689])tube(g,honey,k*2.759,y,0,.298,.206);
   gem(g,aqua,k*2.759,4.804,0,.174,.337,.174);
   beam(g,honey,k*2.759,2.1,0,k*2.759,.332,1.862,.18);
   beam(g,steel,k*2.757,4.466,0,k*2.757,4.466,-1.92,.146)
  }
  box(g,navy,0,4.466,-1.925,5.763,.383,.293);
  const own=landmark(g,x,z,6.56,4.58,4.9);
  for(const bell of [true,false]){
   const v=group(),hull=bell?gold:opal,trim=bell?honey:steel;
   if(bell){
    tube(v,hull,0,-.367,0,1.779,1.96,.862,14);
    orb(v,hull,0,.611,0,1.627,1.116,1.635);
    for(const [h,r] of [[-1.324,1.904],[-1.088,1.883],[.67,1.684]])tube(v,trim,0,h,0,r,.132,1,14);
    hoop(v,trim,0,1.859,0,.296,.095)
   }else{
    tube(v,steel,0,-.163,0,1.733,2.534,1,12);
    tube(v,hull,0,-.011,0,1.826,1.927,1,12);
    tube(v,hull,0,1.295,0,1.746,.46,.613,12);
    for(const k of both){
     box(v,ink,k*1.852,-.38,0,.698,1.628,1.241);
     box(v,ice,k*1.852,-.127,.707,.549,.214,.184)
    }
    box(v,navy,0,1.759,0,1.149,.413,.558)
   }
   tube(v,navy,0,-1.538,0,1.835,.311,1,12);
   tube(v,navy,0,12.601,0,.056,21.46);
   diskFace(v,0,-.076,1.75,1.101,marine);
   for(let i=0;i<10;i++){
    const a=i*PI/5;orb(v,ivory,.914*sin(a),-.076+.914*cos(a),1.908,.062)
   }
   for(const k of both)diskFace(v,k*1.256,-.735,1.256,.316,ice);
   animate(v,x,2.25,z,own,(o,t,p,f,w)=>{
    o.visible=(w.star.reply==='map')===bell;
    o.position.y=2.25+.055*sin(2.318*t)+(f?.kind==='deepArrival'?12*(1-ease((f.age-.12)/3.98)):0);
    o.rotation.y=-.082+.054*sin(t*1.446)
   })
  }
 }
 // The Heartstone powers the Cinder Line ticket machine by the archive.
 {
  const kiosk=group(),light=group();
  tube(kiosk,navy,0,.21,0,.612,.42);
  box(kiosk,ink,0,1.26,0,.948,1.88,.676);
  box(kiosk,honey,0,1.35,.293,.836,1.54,.183);
  box(kiosk,ivory,0,1.55,.405,.617,.397,.056);
  box(kiosk,ink,0,1.06,.403,.624,.143,.071);
  box(kiosk,sun,0,.971,.51,.404,.033,.281);
  for(const k of both)box(kiosk,navy,.12*k,1.545,.44,.067,.221,.052).rotateZ(k<0?.4:-.4);
  tube(kiosk,honey,0,2.19,0,.76,.122);
  tube(kiosk,rose,0,2.411,0,.715,.351,.23);
  gem(light,0xff7443,0,0,0,.369,.633,.358);gem(light,sun,0,0,.288,.124,.29,.139);
  const machine=landmark(kiosk,66,16,1.49,1.23,3.88);
  updates.push((t,p)=>{machine.visible=machine.visible&&p.done});
  animate(light,66,3.19,16,machine,(o,t,p)=>{o.visible=p.done;o.rotation.y=t*1.62;o.position.y=3.16+.08*sin(t*3)})
 }
 const viewRay=new T.Ray(),hit=new T.Vector3();
 const frustum=new T.Frustum(),projection=new T.Matrix4();
 return (t,p,cam,film)=>{
  const a=cam.position;
  for(const fn of updates)fn(t,p.deep,cam,film,p);
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const chunk of chunks){
   const s=chunk.geometry.boundingSphere;
   chunk.visible=a.distanceToSquared(s.center)<(53+s.radius)**2&&frustum.intersectsSphere(s)
  }
  towers[0].visible=a.z>6; towers[1].visible=a.z<50;
  viewRay.origin.copy(a);cam.getWorldDirection(viewRay.direction);
  for(const obj of ribs){
   const box=obj.geometry.boundingBox;
   obj.visible=frustum.intersectsBox(box)&&!box.containsPoint(a)&&
    (!viewRay.intersectBox(box,hit)||hit.distanceToSquared(a)>156)
  }
  sky.position.copy(a);lampDew.position.set(.597*sin(t*.81),.537*cos(t*.723),.383*cos(t*.746));
  schools.forEach((m,i)=>{
   const d=i%2?-1:1,x=-17+(i*22.592+t*2.47)%175;
   m.position.set(d>0?x:134-x,5.397+2.37*cos(i*2.34)+.408*cos(t*1.173),6.632+(i*17.8)%33+.678*cos(t*.48+i));m.scale.x=-d;
   const dist=m.position.distanceToSquared(a);m.visible=dist>38&&dist<42*42
  })
 }
};
;

// deep-old.js
// A memory of Genesis at 11:59. The old city has the original streets and
// harbour, with the relief kitchens in the grove and a final embarkation quay.
window.makeDeepOld=function(base,{world,landmark,batch,dynamic}){
 const T=window.THREE,{sin,cos,PI,abs,floor,max,min}=Math,tau=2*PI;
 const ink=0x301f49,navy=0x363162,oak=0x643145,cedar=0xb25240,plum=0x864376,
  copper=0xcb6239,amber=0xffad39,glow=0xffea99,ivory=0xffdfab,cream=0xfffae0,
  pink=0xf27b86,red=0xda3646,sea=0x2e636e,teal=0x32b4b2,sky=0x9cf8ed;
 const group=()=>new T.Group(),cube=new T.BoxGeometry(),orb=new T.IcosahedronGeometry(),oct=new T.OctahedronGeometry();
 const mats=new Map(),tubes=new Map(),updates=[],sides=[-1,1];
 let seed=1871;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
 function make(o,geo,c,x,y,z,w,h=w,d=w){
  const m=new T.Mesh(geo,mat(c));o.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 const box=(o,c,...a)=>make(o,cube,c,...a),ball=(o,c,...a)=>make(o,orb,c,...a),gem=(o,c,...a)=>make(o,oct,c,...a);
 function tube(o,c,x,y,z,w,h,d=w,n=10,k=1){
  const id=n+':'+k;if(!tubes.has(id))tubes.set(id,new T.CylinderGeometry(k,1,1,n));
  return make(o,tubes.get(id),c,x,y,z,w,h,d)
 }
 function rim(o,c,x,y,z,r,w){
  return make(o,new T.TorusGeometry(r,w,5,20),c,x,y,z,1)
 }
 function disc(o,c,x,y,z,w,d){return tube(o,c,x,y,z,w,d,w,20).rotateX(PI/2)}
 function run(g,x,y,z,ref,fn){
  const m=batch(g);dynamic.add(m);m.position.set(x,y,z);
  updates.push((t,p,cam,f)=>{
   m.visible=(!ref||ref.visible)&&abs(cam.position.x-x)<41&&abs(cam.position.z-z)<41;
   if(m.visible)fn(m,t,p.deep,f,p.star.reply==='map')
  })
 }
 // Give the existing town its own palette without changing materials shared
 // with present-day Genesis. Keep the islands at the edges of this map clear.
 const tones=new Map(),city=group(),refs=new Map();
 function tint(obj){
  obj.traverse(m=>{
   if(!m.isMesh)return;
   const col=m.material.color,key=col.getHex();
   if(!tones.has(key)){
    const {r,g,b}=col;
    const color=new T.Color(.043+.59*r+.15*g,.011+.214*g+.046*r,.077+.24*b+.05*g);
    if(g>.52&&b>.32&&r<.46)color.setHex(0xffc46a);
    else if(r>.89&&g>.54&&b<.36)color.setHex(0xffdf75);
    else if(g>.24&&g>r*1.4&&g>b*1.24)color.setHex(g>.43?0xb45c5f:0x71395d);
    tones.set(key,new T.MeshLambertMaterial({color}))
   }
   m.material=tones.get(key)
  });return obj
 }
 window.makeOutdoor3D(city,{landmark(o,x,z,w,d,h){
  const X=x+22;
  if(X>=91&&(abs(z-15)<2||abs(z-28)<2))return;
  if(x===22&&z===15.5)o.remove(o.children[o.children.length-1]);
  if((x===33&&z===12)||(x===27&&z===12))o.traverse(m=>{
   if(m.isMesh&&m.position.y>7.3&&[0xffdf81,0xfffbee].includes(m.material.color.getHex()))m.material=mat(ink)
  });
  const ref=landmark(tint(o),X,z,w,d,h);refs.set(X+','+z,ref);return ref
 }});
 for(const m of [...city.children]){
  const {x,z}=m.position;
  if(x<0||x>=72||z<0||z>37||m.scale.y>6||x<4&&z>=17&&z<=20||x>=69&&[14,15,16,27,28,29].includes(z))city.remove(m)
 }
 city.position.x=22;base.add(tint(city));
 // Distant haze, harbour water, hills and a violet sunset.
 const water=group();
 box(water,0x674576,60,-.58,20,290,.22,210);
 for(let i=0;i<600;i++){
  const x=rnd()*175-28,z=rnd()*78-20;
  box(water,[0xc96f80,0xe58475,0xe88f89,0x865388][i%4],x,-.455,z,.34+rnd()*1.33,.018,.041+rnd()*.092)
 }
 base.add(water);
 for(let i=0;i<52;i++){
  const x=i%26*7-23,z=i<26?-9-rnd()*7:51+rnd()*7;
  const h=3+8*rnd(),r=5+6*rnd();
  tube(base,i%2?0x774269:0x88486b,x,h*.5-1,z,r,h,r,7,.36);
  tube(base,0xa04e70,x,h-.7,z,r*.37,.9,r*.37,7,.71);
  for(const side of sides)tube(base,plum,x+side,h,z,.65,2+rnd()*4,.65,6,.02)
 }
 // Both extensions use the walkable grid. The west and east gateways
 // override just the blocked edge of the original mainland.
 const floorTiles=group();
 function deck(x,z,w,d,colour,y=-.19){
  box(floorTiles,colour,x,y,z,w,.37,d)
 }
 function wing(x,z,u,v,k=1,east=false){
  for(let j=z;j<=v;j++){
   const cut=max(0,k-min(j-z,v-j)),width=u-x+1-cut*2;
   deck((x+u)/2,j,width,1,east?0x74405b:0x70405b,-.25);
  }
 }
 wing(2,8,18,22,3);wing(3,25,19,37,3);wing(2,30,9,35);wing(4,22,6,26,0);wing(14,22,17,26,0);
 wing(100,9,117,23,3,true);wing(101,25,118,37,3,true);wing(100,27,103,32,1,true);
 for(let z=0;z<world.H;z++)for(let x=0;x<world.W;x++){
  const bridge=x>=91&&x<=102&&(abs(z-15)<2||abs(z-28)<2)||x>=19&&x<26&&z>=18&&z<=19;
  if(!bridge&&(x>=22&&x<98||world.blocked.has(x+','+z)))continue;
  const walk=bridge||x>=98||abs(x-10)<=1||abs(z-18)<2||abs(z-32)<2;
  const c=walk?(bridge?[0xc57050,0xc07b65]:[0xad635b,0xa25956]):[0x915864,0x874e60];
  deck(x,z,.998,.998,ink,-.201);
  box(floorTiles,c[(x+z)%2],x,.009,z,bridge?.948:.997,.032,bridge?.996:.975);
  if(!walk&&rnd()<.46)for(let i=-1;i<=1;i++)gem(floorTiles,i?pink:amber,x+.171*i,.085,z+.158*sin(i),.081,.089,.081);
  if(bridge){
   const s=x>=91?(z<=18?z-15:z-28):z>18?1:-1;
   if(abs(s)===1){
    box(floorTiles,amber,x,.042,z+s*.39,.984,.04,.069);
    if(x%3===0){
     tube(floorTiles,oak,x,-.3,z+s*.45,.112,1.58);
     tube(floorTiles,glow,x,.49,z+s*.45,.131,.091)
    }
   }
  }
 }
 base.add(floorTiles);
 // Glass clock, fixed one minute short of twelve.
 {
  const ref=refs.get('44,15.5'),g=group();
  for(const side of sides){
   disc(g,navy,0,0,.085*side,.85,.17);
   disc(g,ivory,0,0,.184*side,.736,.057);
   rim(g,amber,0,0,.185*side,.788,.064);
   for(let i=0;i<12;i++){
    const a=i*PI/6;box(g,ink,.625*sin(a),.625*cos(a),.224*side,.047,i%3?.082:.151,.019).rotation.z=-a
   }
   box(g,red,-.031*side,.28,.25*side,.046,.567,.042).rotation.z=.105*side;
   box(g,ink,0,.172,.272*side,.084,.381,.035);
   disc(g,amber,0,0,.304*side,.096,.036)
  }
  rim(g,glow,0,0,0,.994,.022);ball(g,amber,0,.92,0,.108);
  run(g,44,2.337,15.5,ref,(m,t)=>{m.position.y=2.346+.074*sin(t*1.77);m.rotation.y=.202*sin(t*.754)});
  for(let i=0;i<3;i++){
   const arc=group();rim(arc,i===2?glow:sky,0,0,0,1,.022).rotation.x=PI*.5;
   run(arc,44,.076,15.5,ref,(m,t)=>{
    const k=(i/3+t*.45)%1;m.scale.set(1.18+k*1.34,1,.97+1.21*k);m.position.y=.083+.057*k
   })
  }
 }
 // Three responses then a sustained beam or the shelter opening.
 function signal(x,n,beam){
  const ref=refs.get(x+',12');
  const active=(s,f,map)=>s.record&&map===beam||f?.n===n&&f.page==='entry';
  const y=beam?7.935:4.73;
  for(let i=0;i<3;i++){
   const g=group(),k=i-1;
   disc(g,ink,0,0,0,.242,.187);disc(g,glow,0,0,.126,.196,.097);
   run(g,x+k*.56,y,beam?12.85:14.48,ref,(m,t,s,f,map)=>{
    const progress=active(s,f,map)||f?.n===n&&(f.notes?.length||0)>i;
    m.visible=progress;m.scale.setScalar(1+.116*sin(6*t-i))
   })
  }
  if(beam){
   const g=group();
   ball(g,glow,0,0,0,.81,.79,.81);
   for(const side of sides)for(let i=1;i<6;i++){
    const size=.104*i;
    tube(g,i%2?glow:amber,side*(1.27+i*1.32),0,0,size,1.2,size,6,side>0?1.27:.73).rotation.z=-PI/2
   }
   run(g,x,y,12,ref,(m,t,s,f,map)=>{
    m.visible=active(s,f,map)||f?.n===n&&f.last===0&&f.moveAge<.39&&!f.wrong;
    m.rotation.y=.68*t
   })
  }else{
   for(const side of sides){
    const g=group();box(g,navy,0,0,0,.81,1.97,.09);box(g,amber,0,0,.061,.08,1.765,.03);
    for(let j=-1;j<=1;j++)box(g,red,0,j*.414,.111,.635,.088,.047);
    run(g,x+side*.41,1.245,14.19,ref,(m,t,s,f,map)=>{
     const open=active(s,f,map);m.position.x=x+side*(.41+(open?.795*(f?.n===n?min(1,f.age*1.5):1):0))
    })
   }
   const g=group();box(g,glow,0,0,0,1.53,1.86,.074);
   run(g,x,1.245,14.106,ref,(m,t,s,f,map)=>{m.visible=active(s,f,map)})
  }
 }
 signal(55,6,true);signal(49,7,false);
 // Relief tents, baker's counter and a chimney still breathing.
 function kitchen(z,soup){
  const g=group(),shade=soup?copper:sea,a=soup?red:teal;
  box(g,oak,0,.23,0,6.72,.46,4.714);
  box(g,ivory,0,1.79,-.277,5.958,2.869,3.76);
  for(const side of sides){
   for(const x of [1.262,2.936])box(g,oak,x*side,1.908,1.742,.204,3.496,.179);
   box(g,oak,side*2.128,1.96,1.626,1.348,1.638,.084);
   box(g,glow,side*2.128,1.96,1.696,1.176,1.436,.082);
   box(g,oak,side*2.128,1.96,1.735,.077,1.573,.061);
   box(g,oak,side*2.128,1.96,1.739,1.227,.095,.067);
   box(g,shade,side*3.076,1.028,0,.172,1.29,3.98)
  }
  box(g,ink,0,1.572,1.636,2.387,2.279,.087);
  for(let i=0;i<4;i++){
   box(g,i%2?shade:a,0,3.243+i*.365,0,6.866-i*.644,.413,4.857-i*1.066);
   box(g,amber,0,3.07+i*.365,0,6.908-i*.644,.079,4.916-i*1.066)
  }
  for(let i=-4;i<=4;i++)box(g,i%2?a:cream,i*.659,2.843,2,.67,.23,.921).rotation.x=.315;
  box(g,oak,0,.789,2,5.831,.748,.56);box(g,cedar,0,1.194,2,6.04,.148,.68);
  for(let i=-2;i<=2;i++){
   if(soup){
    tube(g,cream,i*.995,1.438,1.965,.214,.312,.214,10,1.512);
    tube(g,copper,i*.995,1.603,1.965,.278,.031);ball(g,glow,i*.995+.052,1.619,1.965,.079)
   }else{
    box(g,ivory,i*.96,1.561,1.987,.742,.568,.499);
    box(g,red,i*.96,1.561,2.261,.101,.424,.057);box(g,red,i*.96,1.561,2.249,.398,.092,.057)
   }
  }
  box(g,oak,-2,4.488,-.491,.741,1.72,.652);box(g,cedar,-2,5.295,-.491,.936,.291,.953);
  disc(g,amber,0,3.922,1.932,.871,.22);disc(g,ink,0,3.922,2.079,.756,.162);
  if(soup){
   tube(g,cream,0,3.736,2.201,.277,.361,.108,10,1.80);
   for(let j=-1;j<=1;j++)box(g,glow,j*.245,4.196,2.217,.096,.349,.112).rotation.z=-.33
  }else{
   box(g,red,0,3.929,2.204,.336,1.175,.126);box(g,red,0,3.929,2.204,1.175,.336,.126)
  }
  const ref=landmark(g,10,z,6.94,4.89,5.5);
  for(let i=0;i<3;i++){
   const puff=group();ball(puff,ivory,0,0,0,.329,.271,.31);
   run(puff,8,5.623,z-.489,ref,(m,t)=>{
    const v=(i/3+.412*t)%1;m.position.set(8+.891*v,5.66+v*1.666,z-.489);m.scale.setScalar(.225+sin(PI*v))
   })
  }
 }
 kitchen(12,false);kitchen(29,true);
 {
  const g=group();
  box(g,0x48597e,0,-.074,0,6.946,.419,4.794);
  for(let i=0;i<7;i++)box(g,0xeb9f80,0,.156,i*.651-1.947,6.288,.03,.079);
  const ref=landmark(g,108,12,6.92,4.864,4.76),ship=group();
  for(const [c,y,h,w,d,f] of [[navy,.574,.779,2.452,1.294,1.21],[red,1.014,.327,2.968,1.503,1.081],[amber,1.232,.098,3.153,1.631,1.03],[ivory,1.349,.143,3.19,1.666,1.017]]){
   tube(ship,c,0,y,0,w,h,d,10,f)
  }
  box(ship,ivory,0,2.014,0,3.796,1.326,2.064);
  for(const side of sides){
   for(let j=-2;j<=2;j++){
    box(ship,ink,j*.703,2.129,side*1.052,.611,.708,.082);
    box(ship,j===2?sky:glow,j*.703,2.129,side*1.11,.461,.59,.057)
   }
   box(ship,teal,side*1.929,2.075,0,.058,.726,1.616);
   rim(ship,glow,side*1.54,1.093,1.548,.397,.104);
   for(const k of sides)box(ship,red,side*1.54,1.093+k*.398,1.547,.22,.24,.225)
  }
  box(ship,navy,0,2.733,0,4.327,.245,2.541);box(ship,amber,0,2.913,0,4.054,.139,2.298);
  tube(ship,red,-.935,3.389,0,.418,.901);tube(ship,navy,-.935,3.826,0,.514,.217);
  tube(ship,oak,.428,3.646,0,.061,1.711);box(ship,red,1.018,4.179,0,1.164,.512,.044);
  box(ship,glow,.825,4.179,0,.132,.512,.074);gem(ship,glow,.428,4.562,0,.136);
  run(ship,108,0,12,ref,(m,t,s)=>{m.position.y=.136+.113*sin(t*1.925);m.rotation.z=.027*sin(t*1.739)});
 }
 const grove=[[3,11,4],[16,11,2],[17,21,2],[4,28,2],[15,27,3],[6,35,4],[5,14],[16,15],[17,26],[18,32],[102,12],[114,12],[115,21],[107,35],[112,35],[103,30],[117,31]];
 for(const [u,z,n=1] of grove)for(let i=0;i<n;i++){
  const x=u+i,g=group();
  tube(g,oak,0,1.061,0,.165,2.162,.165,6,.692);
  ball(g,plum,0,2.331,0,1.173,.971,1.144);ball(g,i%2?cedar:red,-.182,2.899,0,1,.825,.947);
  ball(g,i%2?amber:pink,.282,3.246,.294,.734,.596,.699);
  landmark(g,x,z,1.88,1.93,3.86)
 }
 for(const [x,z] of [[6,16],[14,16],[7,33],[13,33],[20,20],[6,25],[13,22],[17,34],[102,15],[114,15],[116,20],[102,21],[103,27],[116,26],[105,35],[114,33]]){
  const g=group();
  tube(g,oak,0,1.03,0,.092,2.165);tube(g,amber,0,2.091,0,.26,.131);
  tube(g,glow,0,2.363,0,.22,.45);tube(g,navy,0,2.699,0,.363,.274,.363,6,.083);
  landmark(g,x,z,.48,.49,2.85)
 }
 for(const [u,z] of [[3,20],[8,20],[12,20],[17,20],[4,29],[16,29],[107,20],[115,18],[105,33],[113,34],[109,30]]){
  const g=group(),n=u===109?3:1;
  for(let i=-n;i<=n;i++){
   if(u<20){
    box(g,oak,i,.261,0,1,.522,.857);
    for(let j=-1;j<=1;j++)ball(g,j===0?amber:red,i+j*.305,.675,.142*j,.212)
   }else{
    const h=.99+rnd()*.837;
    box(g,cedar,i,h/2,0,.966,h,.925);
    for(let j of sides)box(g,oak,i+j*.311,h/2,0,.064,h+.085,.998)
   }
  }
  landmark(g,u,z,n*2+1,.989,u<20?.92:1.937)
 }
 // Gilt flecks hanging in the minute before midnight.
 const spark=group();
 for(let i=0;i<195;i++)gem(spark,i%3?glow:sky,32*rnd()-16,rnd()*10-2,rnd()*36-18,.03,.072,.035);
 const motes=batch(spark);dynamic.add(motes);
 return (t,p,cam,f)=>{
  for(const update of updates)update(t,p,cam,f);
  motes.position.set(16*floor(cam.position.x/16+.5),.31*sin(t),16*floor(cam.position.z/16+.5));motes.rotation.y=t*.048
 }
};
;

// deep-archive.js
'use strict';
// The Signal Archive. Two recorders feed separate channels into the guardian's glass.
window.makeDeepArchive=function(base,{batch,dynamic,landmark,world}){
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
  effects.push((t,s,f,cam)=>{
   o.visible=(!owner||owner.visible)&&abs(cam.position.x-x)<45;
   if(o.visible)fn(o,t,s,f)
  });return o
 }
 const brass=0xc06336,peach=0xff9d57,plum=0x552967,redIce=0xff97d5,light=0x6dffe3;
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
  cut(g,c,x,y,z,r*.22,r,r*.22);cut(g,c,x,y,z,r*.76,r*.25,r*.25)
 }
 function post(g,x,z,h,r=.5,c=slate){
  tube(g,c,x,h/2,z,r*.82,h);
  for(const y of [.19,h-.38]){
   tube(g,brass,x,y,z,r,.38);tube(g,sun,x,y+.13,z,r*1.07,.096)
  }
  for(const a of both)box(g,gold,x+a*r*.422,h*.53,z+r*.617,.066,h*.66,.066)
 }
 // Follow every step and each narrow bridge exactly, even under small fixtures.
 const clear=(x,z)=>x>=0&&x<world.W&&z>=0&&z<world.H&&!world.blocked.has(x+','+z);
 const tile=(x,z)=>clear(x,z)||z>5&&z<23&&clear(x-1,z)&&clear(x+1,z);
 const panels=[];
 for(let l=0;l<world.W;l+=15){
  const bank=G();
  for(let z=0;z<world.H;z++)for(let x=l;x<min(l+15,world.W);x++){
   if(!tile(x,z))continue;
   const mid=x>28&&x<46,bridge=x>=22&&x<=28||x>=46&&x<=52;
   strip(bank,ink,x,-.009,z,1.003,1.003);
   strip(bank,bridge?0x246379:mid?(x+z)%2?0x295a77:0x25516c:(x+z)%2?0x234567:0x234b70,x,0,z,.971,.971);
   strip(bank,0x437c92,x,.003,z-.434,.904,.036);
   if((x+z)%3===0)strip(bank,0x7ec2c6,x-.371,.004,z-.359,.065,.065);
   for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]])if(!tile(x+dx,z+dz)){
    const a=x+.493*dx,b=z+.493*dz;
    box(bank,0x072345,a,-2.4,b,dx?.172:1.046,4.8,dz?.172:1.046);
    box(bank,brass,a,-.23,b,dx?.211:1.052,.311,dz?.211:1.052);
    box(bank,bridge?cream:mid?sun:0x7ddacb,a,.018,b,dx?.12:1.031,.067,dz?.12:1.031)
   }
  }
  const slab=batch(bank);dynamic.add(slab);panels.push([l+7,slab]);
 }
 // Ribbed glass bay, a distant drowned skyline and shoals of tiny lanternfish.
 const sea=G(),edge=G();
 for(let i=0;i<20;i++){
  const c=new T.Color(0x08203f).lerp(new T.Color(0x25dcd4),i*i/361);
  const y=-20+i*2.37,col=c.getHex();
  box(sea,col,37,y,-23,166,2.38,1);
  box(sea,col,37,y,49,166,2.38,1);
  for(const k of both)box(sea,col,37+k*63,y,13,1,2.38,73)
 }
 for(let j=0;j<65;j++){
  const x=-24+j*1.95,z=-17+random()*5,h=random()*11-3;
  box(sea,0x0a2851,x,h*.5-8,z,1.97,h+16,1.8);
  box(sea,0x0a2851,x,h+.12,z,.67,.72,.84);
  for(let i=0;i<6;i++)if(random()<.63)box(sea,i%3===0?0x25b9cd:0x306c8f,x+.46*(i%2),h-1-i*.93,z+.95,.153,.339,.08)
 }
 // A second window faces the ferry. The southern skyline lies beyond
 // the widest dialogue camera so its mullions never block the cast.
 for(const side of [-1,0,1]){
  const wall=G(),posts=G();
  for(let i=-12;i<=12;i++){
   const u=2.9*i,z=random()*2.887,h=.75+random()*6.6;
   box(wall,0x0b3051,u,h*.5-7,z,2.864,h+14,2.55);
   tube(wall,0x0b3051,u,h+.53,z,1.31,1.131,.37,6);
   for(let j=0;j<5;j++){
    const c=j%3===1?0x49bbb7:0x286d8f;
    box(wall,c,u+((i+j)%2)*.388,h-j*1.12-.64,z+1.323,.222,.486,.046)
   }
   if(i%2)continue;
   box(posts,0x103253,u,4,10.81,.462,23,.61);
   box(posts,0xec9954,u,4,11.16,.081,23,.157)
  }
  for(const y of [-1.582,8.072])box(posts,0x092146,0,y,10.71,72,.284,.776);
  for(const [g,parent] of [[wall,sea],[posts,edge]]){
   g.rotation.y=side===0?PI:-side*PI/2;
   g.position.set(37+side*57,0,side===0?45:13);
   parent.add(g)
  }
 }
 strip(base,0x081834,37,-8.36,16,153,93);
 for(let i=-8;i<=8;i++){
  const x=37+i*6.63;
  for(const [y,h,x1,d,c] of [[-5,13,x,.44,ink],[13,19,37+i*6.1,.467,ink]]){
   plank(edge,c,x,y,-1.88,x1,h,-1.88,d,.53);
   plank(edge,peach,x,y,-1.588,x1,h,-1.588,.083,.077)
  }
  for(const y of [-1.4,11.6]){
   box(edge,brass,x,y,-1.88,.747,.61,.785);
   box(edge,sun,x,y,-1.88,.774,.099,.822)
  }
 }
 for(const y of [-1.4,11.6])box(edge,ink,37,y,-1.96,107,.253,.25);
 for(let j=0;j<12;j++){
  const school=G();
  for(let i=0;i<5;i++){
   const x=i*1.22,y=random()*1.37,z=random()*.85;
   orb(school,i%3?0x45ebcf:0xffbe4a,x,y,z,.436,.161,.126);
   cut(school,0x94f9d5,x-.428,y,z,.16,.205,.06);
   orb(school,white,x+.236,y+.056,z+.092,.035)
  }
  const boat=batch(school);dynamic.add(boat);
  effects.push((t,s,f,cam)=>{
   const a=j%2?1:-1,x=37+((j*137+t*1.91)%97-48.5)*a;
   boat.visible=abs(cam.position.x-x)<31;boat.scale.x=a;
   if(boat.visible)boat.position.set(x,j*.811-.96+.533*sin(t*.83+j),-6.1-j%4)
  })
 }
 const glass=batch(sea);glass.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});
 dynamic.add(glass,batch(edge));
 // The central seal is a dial in the floor. Sweeping circles start at its centre.
 function rosette(x,z,r,rz,c){
  floor(base,ink,x,.013,z,r,rz);
  floor(base,brass,x,.017,z,r*.977,rz*.977);
  floor(base,cream,x,.021,z,r*.943,rz*.943);
  floor(base,ink,x,.024,z,r*.927,rz*.927);
  floor(base,c,x,.026,z,r*.837,rz*.837);
  floor(base,0x11395c,x,.029,z,r*.819,rz*.819);
  for(let i=0;i<48;i++){
   const a=tau*i/48,m=i%3===0;
   strip(base,m?sun:0x4c8699,x+.889*r*sin(a),.032,z+.889*rz*cos(a),m?.079:.055,rz*(m?.067:.038)).rotateY(a);
   if(m)plank(base,0x265a70,x+.799*r*sin(a),.035,z+.799*rz*cos(a),x+.799*r*cos(a),.035,z-.799*rz*sin(a),.041)
  }
  floor(base,0x13788c,x,.06,z,r*.44,rz*.44);
  floor(base,gold,x,.062,z,r*.402,rz*.402);
  floor(base,0x12415e,x,.063,z,r*.39,rz*.39);
  for(let j=0;j<8;j++){
   const a=tau*j/8,l=j%2?.203:.34;
   cut(base,j%2?c:cream,x+r*l*.5*sin(a),.073,z+rz*l*.5*cos(a),.163,.016,rz*l*.537).rotateY(a)
  }
  floor(base,white,x,.094,z,.165)
 }
 rosette(37,16.03,6.76,3.94,light);
 for(let j=0;j<3;j++){
  const g=G();
  rim(g,0x41ded9,0,0,0,5.11,2.971,.044,true,0,tau,32);
  animate(g,37,.104,16.03,(o,t,s)=>{
   const r=(j/3+t*.254)%1;o.scale.set(r,(1-r)*1.19,r)
  })
 }
 // Twin circuits continue across the dry bridges. A solved reel sends its pulse home.
 for(const b of both){
  const c=b<0?light:redIce,key=b<0?'west':'east',x=37+b*27;
  rosette(x,16,2.38,2.29,c);
  for(const r of [-1,1]){
   const z=17+r*1.03;
   strip(base,ink,37+b*11.57,.021,z,7.2,.265);
   strip(base,c,37+b*11.57,.025,z,7.23,.067);
   for(let i=0;i<4;i++)strip(base,sun,37+b*(8.24+2*i),.028,z,.076,.288);
   const g=G();cut(g,cream,0,0,0,.336,.063,.124);
   animate(g,37+b*11,.095,z,(o,t,s)=>{
    o.visible=s.seals.includes(key);
    o.position.x=37+b*(14.88-6.74*((t*.371+(r+1)*.25)%1))
   })
  }
  // The reels have separate axles, tape guides and a bank of moving level meters.
  const g=G(),z=8.8;
  for(const [col,y,w,h,d] of [[ink,.19,6.46,.556,3.21],[brass,.478,6.19,.11,3.12],[0x18334d,1.987,5.71,3.11,2.416],[gold,3.622,5.95,.211,2.55],[ink,3.812,6.18,.218,2.62],[c,3.965,5.93,.086,2.49]])
   box(g,col,0,y,0,w,h,d);
  box(g,b<0?0x177780:0x653178,0,2.179,1.22,5.16,2.376,.144);
  box(g,ink,0,2.176,1.324,4.96,2.231,.104);
  for(const k of both){
   box(g,brass,k*2.686,2.11,1.25,.207,2.92,.186);
   box(g,sun,k*2.686,2.11,1.37,.089,2.645,.043);
   disc(g,gold,k*1.174,2.22,1.41,1.043,.104,24);
   disc(g,ink,k*1.174,2.22,1.49,.984,.077,24);
   disc(g,c,k*1.174,2.22,1.54,.884,.043,24);
   disc(g,b<0?0x174c62:plum,k*1.174,2.22,1.598,.791,.081,24);
   disc(g,brass,k*1.174,2.22,1.713,.273,.118);
   disc(g,cream,k*1.174,2.22,1.79,.144,.061);
   disc(g,sun,k*.765,1.3,1.683,.098,.12);
   plank(g,cream,k*.765,1.291,1.684,k*.378,1.123,1.684,.048)
  }
  box(g,cream,0,1.123,1.681,.805,.045,.047);
  box(g,brass,0,.736,1.417,4.87,.507,.571);
  box(g,ink,0,.76,1.708,4.61,.384,.05);
  for(let i=0;i<4;i++)disc(g,i%2?gold:c,(i-1.5)*1.26,.779,1.769,.141,.052);
  const own=landmark(g,x,z,6.53,3.77,4.09);
  for(const k of both){
   const spool=G();
   for(let j=0;j<5;j++){
    const a=tau*j/5;
    disc(spool,ink,.532*sin(a),.532*cos(a),0,.182,.047,8);
    box(spool,j?c:sun,.556*sin(a+.619),.556*cos(a+.619),0,.068,.559,.058).rotateZ(-a-.619)
   }
   animate(spool,x+k*1.174,2.22,z+1.66,(o,t,s,f)=>{
    const playing=f?.page==='entry'&&f.n===(b<0?4:5);
    o.rotation.z=-(playing?f.age*3.1+t*.48:t*(s.seals.includes(key)?.849:.143))
   },own)
  }
  for(let i=0;i<9;i++){
   const bar=G();box(bar,i%3?c:cream,0,.5,0,.166,1,.27);
   animate(bar,x+(i-4)*.26,4.017,z,(o,t,s,f)=>{
    const h=s.seals.includes(key);
    o.scale.y=.096+(h?.657:.286)*abs(sin(t*(h?4:1.6)+.5*i)*cos(t*2+i*.12))
   },own)
  }
 }
 // The master clock. Rivets and two banks of seals frame the guardian's glass.
 {
  const g=G(),h=3.64;
  for(const [c,r,z] of [[ink,4.586,-1.17],[brass,4.345,-1.02],[sun,4.242,-.866],[ink,4.112,-.731],[0x083654,3.597,-.613],[0x0c576d,3.081,-.487],[0x14818b,2.573,-.344]]){
   disc(g,c,0,h,z,r,.157,48)
  }
  for(const [c,r,w] of [[gold,4.39,.12],[0x3fe6d4,3.612,.134],[0x21bfbf,3.497,.045],[0x27a3af,2.734,.039]]){
   rim(g,c,0,h,-.164,r,r,w,false,0,tau,54)
  }
  for(let j=0;j<48;j++){
   const a=tau*j/48,even=!(j%2);
   if(even)cut(g,gold,3.892*sin(a),h+3.892*cos(a),-.325,.146,.224,.127).rotateZ(-a);
   else box(g,azure,3.899*sin(a),h+3.899*cos(a),-.377,.056,.259,.055).rotateZ(-a)
  }
  for(const [c,r,y,a] of [[ink,3.56,-.546,1.594],[brass,3.416,.248,.215],[sun,3.213,.375,.061],[0x0f6678,3.116,.409,.099]]){
   tube(g,c,0,y,0,r,a,1,32).scale.z*=.672
  }
  for(const k of both){
   for(let j=0;j<3;j++){
    const x=k*(4.409+j*.612),r=.309-j*.045,y=6.847-j*.916;
    tube(g,blue,x,y*.5,-.641,r,y);
    box(g,light,x,y*.5,-.641+r,r*.58,y,.08);
    for(const alt of [y,.4,1.11,y-.48])tube(g,brass,x,alt,-.641,r+.112,.227);
    cut(g,cream,x,y+.41,-.641,r,.5,r)
   }
  }
  const own=landmark(g,37,9.86,11.9,3.3,8.38);
  for(const k of both){
   const bulbs=G();
   for(let j=0;j<12;j++){
    const a=k*tau*(j+.5)/24,x=3.916*sin(a),y=3.916*cos(a);
    cut(bulbs,k<0?light:redIce,x,y,0,.169,.252,.115).rotateZ(-a)
   }
   animate(bulbs,37,h,9.69,(o,t,s)=>{
    o.visible=s.seals.includes(k<0?'west':'east');
    o.rotation.z=k*.049*sin(t*1.188)
   },own)
  }
  const stars=G();
  for(let j=0;j<23;j++){
   const a=tau*j/23,r=2.798+.376*cos(4*a);
   fork(stars,sin(a)*r,cos(a)*r,0,j%3?.071:.187,j%2?light:cream)
  }
  animate(stars,37,h,9.824,(o,t)=>{o.rotation.z=t*.16},own);
  // Faceted fire at the heart of the signal, with an orbit that follows the pulse.
  const stone=G(),fire=G();
  cut(stone,0xfa5343,0,0,0,1.11,1.79,.91);
  for(let i=0;i<6;i++){
   const a=i*tau/6;
   cut(stone,i%2?0xf58932:0xb72951,.494*cos(a),-.151,.494*sin(a),.49,1.088,.471);
   cut(stone,0xffc063,.368*cos(a),.541,.368*sin(a),.311,.727,.312)
  }
  fork(stone,0,-.015,1.071,.633);
  for(let i=0;i<12;i++){
   const a=tau*i/12;
   cut(fire,i%2?0xe53f48:sun,2.079*cos(a),2.079*sin(a),0,.158,.264,.13).rotateZ(a+PI*.5)
  }
  for(const [index,body] of [stone,fire].entries())animate(body,37,3.492,index?10.41:10.85,(o,t,s,f)=>{
   o.visible=s.won;
   if(!o.visible)return;
   const a=t*1.83,beat=max(0,cos(2*a))**7;
   o.position.y=3.47+.221*sin(a);o.scale.setScalar(1+beat*(index?.148:.071));
   if(index)o.rotation.z=t*.251;else o.rotation.y=t*.714
  },own)
 }
 // The record library has stacks of numbered cylinders, brass speaking
 // trumpets, amber task lights and a single open book at the reading nook.
 function shelf(x,z,c){
  const g=G();
  box(g,ink,0,1.194,0,2.786,2.431,.544);
  for(const d of both)box(g,brass,1.307*d,1.194,.052,.15,2.372,.666);
  for(let i=0;i<=3;i++){
   const y=.149+i*.737;
   box(g,brass,0,y,.062,2.842,.112,.692);
   box(g,i===3?c:peach,0,y,.416,2.681,.054,.051);
   if(i===3)continue;
   for(let j=0;j<9;j++){
    const x=(j-4)*.258,h=.412+random()*.171;
    box(g,[slate,c,rose,azure,0x136479,sun][(j+3*i)%6],x,y+.072+h*.5,.333,.193,h,.179);
    box(g,ink,x,y+.169,.422,.196,.077,.037)
   }
  }
  landmark(g,x,z,2.91,.93,2.52)
 }
 for(const k of both){
  const f=x=>k===1?74-x:x,c=k>0?redIce:light;
  for(const x of [5,15,22]){
   const g=G();
   for(const [col,y,h,r] of [[ink,.268,.64,.443],[gold,.527,.151,.478],[0x184567,2.5,3.83,.283],[brass,4.519,.232,.43],[sun,4.671,.091,.377]]){
    tube(g,col,0,y,0,r,h)
   }
   box(g,c,0,2.553,.261,.108,3.623,.077);
   cut(g,c,0,5.263,0,.412,.686,.415);
   landmark(g,f(x),9,1,1,5.932)
  }
  for(const [x,z] of [[4,18],[15,14],[21,14]])lamp(f(x),z,c);
  shelf(f(11),22,c);shelf(f(19),10,c)
 }
 function lamp(x,z,c){
  const g=G();
  tube(g,ink,0,.245,0,.374,.578);
  tube(g,brass,0,1.087,0,.12,1.31);
  tube(g,ink,0,1.789,0,.337,.164);
  tube(g,c,0,2.094,0,.269,.511);
  tube(g,gold,0,2.465,0,.381,.256,.147);
  landmark(g,x,z,.885,.885,2.65)
 }
 shelf(55,19,redIce);lamp(57,20,sun);
 {
  const g=G();
  box(g,ink,0,.205,0,4.631,.47,3.249);
  box(g,0x713845,0,.5,0,4.439,.135,3.14);
  box(g,ink,0,1.72,-1.167,4.18,2.531,.526);
  for(const k of both){
   tube(g,brass,k*1.937,1.771,.961,.143,3.119);
   box(g,sun,k*1.937,1.849,1.099,.068,2.88,.062);
   orb(g,gold,k*1.448,2.291,.31,.513,.51,.493);
   orb(g,cream,k*1.448,2.206,.319,.421,.407,.433);
   rod(g,ink,k*1.448,2.51,.31,k*1.448,3.251,.31,.057);
   for(let i=0;i<9;i++){
    box(g,[rose,azure,sun,light][i%4],k*(.157+i*.185),1.957,-.818,.161,.685,.319)
   }
  }
  box(g,brass,0,1.31,-.884,3.844,.174,.715);
  box(g,0x762743,0,.875,.875,3.308,.73,.746);
  box(g,gold,0,1.161,.875,3.639,.129,.844);
  for(const k of both){
   box(g,plum,k*.49,1.372,1.066,.979,.148,.776).rotateZ(k*.238);
   box(g,white,k*.49,1.463,1.067,.927,.109,.741).rotateZ(k*.238);
   for(let i=0;i<4;i++)box(g,slate,k*.492,1.527,.825+i*.125,.638,.024,.039).rotateZ(k*.238)
  }
  tube(g,white,1.357,1.473,1.203,.21,.47);
  tube(g,0x7b3722,1.357,1.714,1.203,.184,.029);
  for(let i=0;i<13;i++){
   const x=(i-6)*.337,c=i%2?0xc65552:0xffd987;
   box(g,c,x,3.283,0,.337,.184,3.173);
   orb(g,c,x,3.157,1.554,.194,.229,.153)
  }
  fork(g,0,3.429,1.751,.378);
  const own=landmark(g,19,17,4.741,3.766,3.941);
  for(let i=0;i<3;i++){
   const puff=G();orb(puff,0xb6d6dd,0,0,0,.076);
   animate(puff,20.357,1.773,18.203,(o,t)=>{
    const v=(t*.63+i/3)%1;
    o.position.y=1.758+v*.852;o.position.x=20.357+.067*sin(t*3+v*6);o.scale.setScalar(1-v)
   },own)
  }
 }
 // Exit arch stands just behind the last row of traversable floor.
 {
  const g=G();
  for(const k of both){
   const x=k*3.039;
   tube(g,ink,x,1.19,0,.362,2.352);
   tube(g,brass,x,2.241,0,.447,.281);
   tube(g,light,x,1.461,0,.369,.646);
   orb(g,cream,x,2.537,0,.267)
  }
  for(const [y,c,w] of [[2.277,ink,.386],[2.491,brass,.131],[2.176,sun,.073]])box(g,c,0,y,0,6.583,w,.549);
  for(const k of both)plank(g,sun,0,2.97,0,k*.501,2.643,0,.115);
  landmark(g,37,23.364,6.941,1.172,3.096);
  for(const k of both)for(let i=0;i<3;i++)strip(base,cream,37+k*.263,.039,21.06+i*.515,.181,.821).rotateY(-k*.883)
 }
 return (t,p,cam,film)=>{
  for(const [x,q] of panels)q.visible=abs(cam.position.x-x)<48;
  for(const fn of effects)fn(t,p.deep,film,cam)
 }
};
;

// deep-tracks.js
// A wild trail, and glass drops with a current between discovered sites.
window.makeDeepTracks=function(base,{batch,dynamic,look,world,landmark},id){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x262351,sea=0xe97063,teal=0x156293,mint=0x76fbea,rose=0xfa83c6,lemon=0xffd857,pale=0xfff9bc,brass=0xe09235;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const tracks=deepTracks.filter(o=>o.area===id),wild=[];
 for(const {x,y:z} of tracks){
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
 const glass=quietMinute.drops.filter(o=>o.area===id).map(drop=>{
  const g=group();
  disk(g,teal,0,-.496,0,.29,.064);disk(g,mint,0,-.457,0,.234,.023);
  mesh(g,gem,0x16ddeb,0,0,0,.233,.389,.218);
  mesh(g,gem,0xb6ffff,.066,.106,.09,.123,.214,.124);
  mesh(g,gem,pale,-.11,.316,.1,.074,.168,.09);
  return {drop,m:asset(g,drop.x,.61,drop.y)}
 });
 let key;
 if(id==='undersea'){
  const g=group();disk(g,brass,0,0,0,.18,.08).rotation.x=PI*.5;
  disk(g,ink,0,0,0,.092,.102).rotation.x=PI*.5;
  box(g,lemon,0,-.325,0,.078,.429,.083);box(g,lemon,.087,-.47,0,.18,.069,.085);
  mesh(g,gem,pale,.13,.16,0,.055,.163,.055);key=asset(g,40,.8,32)
 }
 const sled=group(),deck=group(),tails=[];
 for(let j=0;j<10;j++){
  const a=j*PI/5;
  const rim=mesh(deck,gem,j%2?teal:mint,.489*sin(a),0,.49*cos(a),.35,.152,j%2?.52:.63);
  rim.rotation.y=a
 }
 disk(deck,ink,0,.057,0,.548,.165);disk(deck,mint,0,.15,0,.507,.062);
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
  if(key){key.visible=!p.deep.found&&!film?.shot;key.rotation.y=t*1.7;key.position.y=.84+.1*sin(t*2.5)}
  for(const {drop,m} of glass){
   m.visible=!film?.shot&&!p.deep.drops.includes(drop.n)&&(distance(drop,player)<=4||quietMinute.known(drop));
   if(m.visible){m.rotation.y=t*1.76+drop.n;m.position.y=.63+.05*sin(t*2.3+drop.n)}
  }
  const ride=film?.ride;
  sled.visible=!!ride;if(!ride)return;
  if(!seeker||skin!==look()){
   if(seeker)sled.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);sled.add(seeker);seeker.scale.multiplyScalar(.92)
  }
  sled.position.set(ride.x,ride.y+.196,ride.z);sled.rotation.order='YXZ';sled.rotation.y=-ride.yaw;
  sled.rotation.z=.196*sin(ride.k*2*PI);sled.rotation.x=.125*cos(ride.k*PI);body.rotation.y=ride.k*PI*4;
  seeker.position.set(0,.176,0);seeker.userData.animate?.(t,0,t*3);
  tails.forEach((m,i)=>{
   const f=(ride.k*4.23+i*.31)%1;
   m.position.set((i%2?1:-1)*(.254+f*.57),.24*sin(t*4+i)+.137*f,.71+f*4.6);
   m.scale.set(.075,.086,.78*(1-f))
  })
 }
};
;

// rift-land3.js
// Cinderfall Rift. The collision contours, basalt shelves and track spurs all use the same height fields.
window.makeRiftLand=function(base,helper){
 'use strict';
 const {world,dynamic}=helper,T=window.THREE,{W,H,rock,trail,bridge,blocked,at:field,sites,shelters,roadY:route}=world;
 const {sin,cos,PI,abs,floor,min,max,round,hypot}=Math,tau=PI*2,Y=.009;
 let seed=1387261;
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
 const ink=0x16122b,night=0x261d39,slate=0x483655,iron=0x6c4764,bronze=0x903e2e,copper=0xea7937,
  aqua=0x59f8da,ice=0xcfffef,gold=0xffbd3e,cream=0xffec9a,coral=0xff5734,red=0xb52642;
 // Each side path carries a colour from the machine it leads to.
 const tones=[
  [0x222742,0x3b4861,0x596584,0x93a1ac,aqua],
  [0x24193d,0x474264,0x625785,0x8488b7,0xc192f6],
  [0x341c37,0x773947,0x9c5150,0xc57150,gold],
  [0x271734,0x5e324c,0x81445b,0xb97072,0xff9a89],
  [0x112a41,0x2a5b70,0x30768a,0x57a9a6,aqua],
  [0x351a34,0x80373a,0xae4e39,0xd87942,cream],
  [0x221b3d,0x483863,0x5d4a78,0x927292,0xc192f6],
  [0x271635,0x613345,0x834259,0xc7655e,gold],
  [0x1c2141,0x343d6e,0x4f5c94,0x848ac6,0x80dafa],
  [0x411e38,0x803445,0xaa4e46,0xd97357,cream]
 ];
 const zone=x=>min(9,max(0,floor((x+3)/24)));
 const idx=(x,z)=>field(8+x*16,12+z*16);
 const safe=(x,z,r)=>{
  for(let a=floor(x-r);a<=x+r;a++)for(let b=floor(z-r);b<=z+r;b++)
   if(!blocked.has(a+','+b)&&hypot(a-x,b-z)<r)return false;
  return true
 };
 const reserved=(x,z)=>sites.some(([a,b])=>abs(a-x)<5&&abs(b-z-2)<6.5)||
  shelters.some(([a,b])=>abs(a-x)<3.6&&abs(b-z-1)<4.1)||
  ((x<9||x>229)&&abs(z-route(x))<7)||abs(x-226)<3.5&&abs(z-39)<4;
 const stone=[0xe9a265,0xd79159,0xf4b779,0xe4935b],
  glass=[0x3c99a0,0x41bdb5,0x51c6bd,0x67cbb8];
 function shelf(m,pts,id){
  if(!pts.some(p=>p[2]>0))return;
  const pal=tones[id],all=pts.every(p=>p[2]>0),rim=all?pts:clip(pts,2,true);
  const depth=pts.reduce((v,p)=>v+p[2],0)/pts.length;
  surface(m,pal[depth<6?3:depth<13?2:1+floor(random()*2)],rim);
  if(!all){
   const edges=rim.filter(p=>p[2]===0);
   if(edges.length===2){
    const [a,b]=edges;
    const lip=(y,h,c)=>quad(m,c,at(a,y),at(b,y),at(b,h),at(a,h));
    lip(Y,-.18,pal[3]);lip(-.18,-.64,pal[1]);
    lip(-.64,-6.75,choice([ink,night,pal[0]]));
    lip(-6.75,-9.4,id<2?0x2a4058:0x591936)
   }
  }
  if(rim.every(p=>p[3]<0))return;
  const path=rim.every(p=>p[3]>0)?rim:clip(rim,3,true);
  if(path.length<3)return;
  const chill=id<2||id===4||id===8;
  surface(m,chill?0x185669:0x9c5747,path,.014);
  // Slightly inset each paving tile. The narrow seams help judge distance.
  const cx=path.reduce((n,p)=>n+p[0],0)/path.length,cz=path.reduce((n,p)=>n+p[1],0)/path.length;
  const inner=path.map(p=>[cx+(p[0]-cx)*.956,cz+(p[1]-cz)*.956]);
  surface(m,choice(chill?glass:stone),inner,.02);
  const edge=path.filter(p=>p[3]===0);
  if(edge.length===2){
   const [a,b]=edge;
   const inset=p=>[p[0]*.73+.27*cx,.025,p[1]*.73+.27*cz];
   quad(m,chill?ice:cream,at(a,.025),at(b,.025),inset(b),inset(a))
  }
 }
 for(let z=0;z<H-1;z++)for(let x=0;x<W-1;x++){
  const p=(u,v)=>{
   const n=idx(u,v);return [u,v,rock[n]+.01,trail[n]+.01]
  };
  const a=p(x,z),b=p(x,z+1),c=p(x+1,z+1),d=p(x+1,z);
  if(max(a[2],b[2],c[2],d[2])<0)continue;
  const id=zone(x),m=tile(x,z);
  if(min(a[2],b[2],c[2],d[2])>0)shelf(m,[a,b,c,d],id);
  else{
   const e=p(x+.5,z+.5);
   shelf(m,[a,b,e],id);shelf(m,[b,c,e],id);shelf(m,[c,d,e],id);shelf(m,[d,a,e],id)
  }
  if(a[2]>10&&a[3]<-5&&bridge[idx(x,z)]<1&&random()<.42){
   const col=tones[id][random()>.88?4:3];
   disk(m,col,x+random()*.46,.021,z+.41*random(),.075+random()*.126,.063,4)
  }
 }
 // The railway sits on a raised aqueduct. Two working pipes run beside it.
 const centre=x=>56+5*sin((x-6)*PI/48);
 function pl(x,v,h=.035){return [x,h,centre(x)+v]}
 const spurs=[];
 for(let x=2;x<238;x++){
  const m=tile(x,centre(x));
  const strip=(a,b,c,h=.036,s=0,e=1)=>quad(m,c,pl(x+s,a,h),pl(x+s,b,h),pl(x+e,b,h),pl(x+e,a,h));
  strip(-2.89,2.89,ink,.029);
  strip(-2.42,2.42,choice([0x473952,0x574358,0x513e58]),.032,.009,.992);
  strip(-1.05,1.05,x%2?0x765264:0x835969,.034,.012,.988);
  strip(-1.18,1.18,night,.035,.013,.24);
  strip(-1.18,1.18,0xb87957,.037,.082,.211);
  for(const s of both){
   strip(.806*s,1.03*s,ink,.038);
   strip(.87*s,.98*s,gold,.04);
   strip(.86*s,.895*s,cream,.043);
   strip(1.231*s,2.31*s,0x8a6370,.039,.013,.987);
   strip(2.32*s,2.82*s,bronze,.038);
   strip(2.63*s,2.8*s,copper,.042);
   strip(2.61*s,2.675*s,gold,.045);
   strip(2.18*s,2.47*s,0x174155,.046);
   strip(2.28*s,2.385*s,aqua,.049);
   if(x%2===1){
    strip(2.12*s,2.87*s,ink,.052,.78,.99);
    strip(2.12*s,2.87*s,gold,.054,.835,.953);
    disk(m,cream,...pl(x+.897,s*2.52,.055),.049,.084,4)
   }
   const j=idx(x,round(centre(x))+s*3);
   const side=(a,b,col)=>quad(m,col,pl(x,s*2.89,a),pl(x+1,s*2.89,a),pl(x+1,s*2.89,b),pl(x,s*2.89,b));
   side(.029,-.16,bronze);side(-.16,-.6,ink);side(-.6,-.83,copper);side(-.83,-1.29,night);
   if(x%3===0){
    const start=pl(x,s*2.75,-1.24),u=pl(x+1.5,s*2.75,-2.38),v=pl(x+3,s*2.75,-1.24);
    girder(m,start,u,.084,bronze,copper);girder(m,u,v,.084,bronze,copper)
   }
   if(x%6===0){
    const [a,,b]=pl(x,s*2.71);
    rod(m,ink,a,-9,b,.769,8.91,.37,6);
    rod(m,bronze,a,-2.17,b,.466,1.64,.496,6);
    rod(m,gold,a,-2.1,b,.51,.14,.51,6)
   }
   if(trail[j]>-3){
    if(!spurs.some(([a,d])=>x-a<4&&d===s)){
     spurs.push([x,s]);
     for(const f of both){
      const start=pl(x+.49,s*2.11,.056),end=pl(x+.49+f*.429,s*1.593,.056);
      girder(m,start,end,.075,aqua,aqua,.011)
     }
    }
   }else if(rock[j]<-7&&x%4===2&&x>9&&x<229&&abs((x+4)%24-1)>3){
    const [a,,b]=pl(x+.5,s*2.8);
    if(safe(a,b,.69)){
     rod(m,ink,a,-1.19,b,.18,1.91,.142,6);
     rod(m,gold,a,.629,b,.194,.092,.194,6);
     rod(m,aqua,a,.726,b,.118,.243,.118,6);
     mound(m,cream,a,.969,b,.145,.143,.145,6)
    }
   }
  }
 }
 // Thin mineral wedges grow at the margins. Avoid even small protrusions
 // on walkable cells, the lock approaches and cutaway camera positions.
 for(let z=2;z<H-2;z++)for(let x=1;x<W-2;x++){
  const j=idx(x,z);
  if(rock[j]<-2||rock[j]>12||bridge[j]>-11||trail[j]>-4||random()>.32||reserved(x,z))continue;
  const m=tile(x,z),pal=tones[zone(x)],tall=random()>.56,h=.37+random()*(tall?.914:.373);
  if(!safe(x,z,1.081))continue;
  for(let k=0;k<3;k++){
   const u=x+(k-1)*.29,v=z+.23*sin(x+k),s=h*(k?.64:1),r=.135+.126*random(),lean=(k-1)*.166;
   if(tall){
    rod(m,pal[0],u,-.21,v,r,.21+.66*s,r*.72,5);
    mound(m,k===0?pal[4]:pal[3],u,.66*s,v,.722*r,s*.48,r*.722,5,lean)
   }else mound(m,pal[k],u,-.068,v,r,s,r,5,lean)
  }
 }
 // Faceted pillars in the caldera. Water gives way to molten glass along
 // the line. Pools of liquid fire are rimmed by broken slabs of black crust.
 const cool=x=>x<19||x>95&&x<111;
 const basins=[0x25213a,0x321d38,0x682035,0x882138,0xc92926,0xe63b24,0xf05f21,0xff8a12,0xffb32d];
 const brine=[0x101b37,0x102c48,0x174b67,0x19566b,0x1d6f7d,0x178584,0x339684,0x3aa194,0x57cec8];
 function current(x,z){
  return max(0,min(8,floor(3.31+x*.005+2*sin(x*.578+z*.47)+1.74*sin(z*.75-x*.278)+.83*sin(x*2+z))))
 }
 for(let x=-28;x<270;x+=3)for(let z=-30;z<144;z+=3){
  const m=tile(x,z);
  const f=(u,v)=>[u,-8.4+.112*sin(u+v*.31),v];
  const colors=cool(x)?brine:basins;
  const a=f(x,z),b=f(x,z+3),c=f(x+3,z+3),d=f(x+3,z),o=f(x+1.5,z+1.5);
  tri(m,colors[current(x,z)],a,b,o);tri(m,colors[current(x,z+2)],b,c,o);
  tri(m,colors[current(x+2,z+2)],c,d,o);tri(m,colors[current(x+2,z)],d,a,o);
  if(random()>.39)continue;
  const col=cool(x)?aqua:gold;
  disk(m,col,x+.97,-8.245,z+1.4,1.11,.126,5);
  disk(m,col,x+1.43,-8.246,z+1.812,.686,.085,5)
 }
 for(let j=0;j<1358;j++){
  const x=floor(random()*264)-12,z=floor(random()*135)-11;
  if(reserved(x,z)||abs(z-centre(x))<6||x<3&&z>38&&z<67||x>234&&z>37&&z<81)continue;
  if(!safe(x,z,3.27))continue;
  const m=tile(x,z),r=.522+random()*1.168,y=random()*5.87-4.72;
  rod(m,choice([night,ink,0x27162a,0x321e36]),x,-9,z,r*1.51,9+y,r,6);
  rod(m,cool(x)?0x1c8590:0xa73730,x,-8.71,z,r*1.568,.918,r*1.51,6);
  mound(m,choice([0x49314f,slate,0x483047]),x,y,z,r,.16+r*.193,r,6,.17)
 }
 const waterfalls=[];
 for(let n=0;n<9;n++)for(const z of [-1,34,70,111]){
  const x=20+24*n,m=tile(x,z),far=z<5||z>103;
  const wet=cool(x-3),s=z>56?-1:1,w=far?1.31:.652;
  const y=far?5+random()*6:1+random()*2.85;
  const v=z+s*w*1.59;
  if(!safe(x,z,w*1.96+.46))continue;
  rod(m,night,x,-9,z,w*2.06,9+y,w*1.774,6);
  rod(m,slate,x,y-.347,z,w*1.83,.366,w*1.842,6);
  disk(m,wet?aqua:gold,x,y+.043,z,w*1.08,w*1.08,8);
  for(let j=0;j<9;j++){
   const u=x+w*(j-4.5)*.22,b=u+.225*w;
   const c=wet?choice([0x9de9da,0x45e3d1,0x2b9ab6]):choice([0xff7928,0xffbb28,0xff4d14]);
   const a=v+s*.17*random();
   quad(m,c,[u,y+.054,z],[b,y+.054,z],[b,y+.054,a],[u,y+.054,a]);
   quad(m,c,[u,y+.054,a],[b,y+.054,a],[b,-8.49,a+s*.55],[u,-8.49,a+s*.55])
  }
  disk(m,wet?aqua:gold,x,-8.2,v+s*.67,w*1.21,w*.97);
  waterfalls.push({x,y,z:v,w,s,wet})
 }
 // A fixed horizon of smoking cinder cones, backlit by the last light.
 const vault=sheet(),skyTones=[0x451a39,0x7a2842,0x9d3244,0xc64841,0xee6940,0xff9954,0xffb977,0xf48f68,0xdd6963,0xab4d63,0x683358,0x3f2751];
 const rim=(a,y,r=48)=>[sin(a)*r,y,cos(a)*r];
 const ys=[-93,-25,-15,-9,-5,-2,-.25,1.75,4.5,7.25,12.83,22,88];
 for(let j=0;j<48;j++){
  const a=j*tau/48,b=(j+1)*tau/48;
  for(let k=0;k<skyTones.length;k++){
   const height=(i,v)=>ys[i]+.36*sin(v*4)+.24*cos(v*9);
   quad(vault,skyTones[k],rim(a,height(k,a)),rim(b,height(k,b)),rim(b,height(k+1,b)),rim(a,height(k+1,a)))
  }
 }
 for(let j=0;j<94;j++){
  const a=j*tau/94,w=.044+.112*random(),y=-.43+5.61*random()**3;
  const c=choice([0x7c384a,0x903b48,0x712f48]);
  const pt=(x,v)=>rim(x,v,40.46+2*cos(a*28));
  quad(vault,c,pt(a-w,-32),pt(a-.48*w,y-.68),pt(a+.72*w,y-.43),pt(a+w,-32));
  tri(vault,c,pt(a-.48*w,y-.68),pt(a,y),pt(a+.72*w,y-.43))
 }
 const vents=[];
 for(let j=0;j<8;j++){
  const a=(j+.35)*tau/8,w=.143+.16*random(),y=3.6+4.66*random(),r=35+.37*j;
  vents.push({a,y,r});
  const pt=(u,v,d=0)=>rim(a+u*w,v,r+d);
  const lo=pt(-1,-1),hi=pt(1,-1),left=pt(-.175,y),right=pt(.19,y+.35);
  quad(vault,0x763249,lo,left,right,hi);
  tri(vault,0x572140,pt(-.62,-.9,-.01),left,pt(-.19,-.93,-.02));
  tri(vault,0x582744,pt(.4,-1,-.02),right,hi);
  quad(vault,0xff7d28,pt(-.194,y,-.13),pt(-.16,y+.29,-.13),pt(.18,y+.55,-.13),pt(.203,y+.16,-.13));
  for(let k=0;k<4;k++){
   const u=random()*.34-.17,b=u*2+.02,h=y*(.45+random()*.42);
   tri(vault,k%2?0xff592b:0xffad43,pt(u,y+.13,-.2),pt(u+.046,y+.13,-.2),pt(b,h,-.87));
   tri(vault,0xff6329,pt(b,h+.44,-.87),pt(b+.018,h+.02,-.87),pt(b*1.73,h-2.4,-.93))
  }
 }
 const sky=shape([vault],true);
 sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});dynamic.add(sky);
 // Ore carriers hang on two spans of sagging cable. Their running gear
 // follows the cable tangent; the suspended cabins lean into acceleration.
 const trams=[],supports=[],cables=sheet(),clearance=10.41;
 const pulley=(x,s)=>[x,clearance,centre(x)+s*8.7];
 for(const s of both){
  for(let j=0;j<9;j++){
   const [x,h,z]=pulley(20+24*j,s),m=sheet();
   rod(m,night,0,-8.79,0,.99,8.83,.66,6);
   rod(m,iron,0,-.09,0,.451,h,.224,6);
   for(let k=0;k<4;k++)rod(m,k%2?bronze:copper,0,.063+k*3,0,.496-k*.062,.322,.496-k*.062,6);
   girder(m,[0,h-.22,-.739],[0,h-.22,.739],.173,bronze,gold);
   for(const k of both){
    girder(m,[0,h-1.791,0],[0,h-.26,k*.704],.07,bronze,copper);
    rod(m,ink,0,h-.21,.53*k,.089,.378);
    mound(m,cream,0,h+.17,.53*k,.14,.257,.14)
   }
   const tower=shape([m]);tower.position.set(x,0,z);dynamic.add(tower);supports.push(tower)
  }
  for(let j=0;j<8;j++){
   const [x,h,z]=pulley(20+24*j,s),dz=pulley(x+24,s)[2]-z;
   const along=(f,d=0)=>[x+f*24,h-8*f*(1-f),z+f*dz+d];
   for(let k=0;k<10;k++)for(const v of both){
    const a=along(k*.1,v*.3),b=along((k+1)*.1,v*.3);
    const lower=([a,h,b])=>[a,h-.092,b];
    quad(cables,v===s?night:bronze,a,b,lower(b),lower(a))
   }
   const m=sheet(),col=j%3===0?red:s===1?0x196f83:0xa14339;
   const beam=(y,c,d,k=.12,w=.901)=>girder(m,[-w,y,0],[w,y,0],d,c,c,k);
   beam(-.057,ink,.385,.102,.429);beam(-.761,gold,.685,.087);
   beam(-1.331,col,.606,.536,.816);beam(-1.78,bronze,.644,.103);beam(-1.898,gold,.614,.051);
   for(const u of both){
    girder(m,[.382*u,0,0],[0,-.733,0],.06,ink,iron);
    for(const f of [-1,0,1]){
     const a=.47*f,b=u*.613;
     quad(m,ink,[a-.209,-.913,b],[a+.209,-.913,b],[a+.209,-1.476,b],[a-.209,-1.476,b]);
     quad(m,aqua,[a-.171,-.943,b*1.012],[a+.171,-.943,b*1.012],[a+.171,-1.422,b*1.012],[a-.171,-1.422,b*1.012])
    }
   }
   const car=shape([m]);dynamic.add(car);
   trams.push({car,along,s,phase:j*2.11+.63*s,bearing:-Math.atan2(dz,24)})
  }
 }
 const wire=shape([cables]);dynamic.add(wire);
 // Billows drift along the caldera rim, behind the falling cinders.
 const plumes=sheet();
 for(const {a,y,r} of vents){
  for(let i=0;i<6;i++){
   const b=a+.014*i*i,h=y+1.52+i*1.99,w=.05+i*.02,d=1.35+i*.27;
   const e=k=>rim(b+w*sin(k*tau/8),h+d*cos(k*tau/8),r-.73-i*.22);
   const color=[0xffae64,0xe17b62,0xc56061,0xb35458,0xa34f65,0x864168][i];
   for(let k=1;k<7;k++)tri(plumes,color,e(0),e(k),e(k+1))
  }
 }
 const haze=shape([plumes],true);haze.material=sky.material;sky.add(haze);
 const ash=sheet(),sparks=[],stream=[],signals=[],origin=[0,0,0];
 const patch=c=>{
  const offset=ash.v.length;quad(ash,c,origin,origin,origin,origin);return offset
 };
 for(let j=0;j<236;j++)sparks.push({offset:patch(choice([cream,coral,gold,0xff7b1f,0xffe588])),
   x:random()*38,z:random()*38,y:random()*15,r:.012+random()**2*.035});
 for(const fall of waterfalls){
  const {wet}=fall;
  for(let j=0;j<7;j++)stream.push({fall,offset:patch(wet?(j%2?aqua:ice):(j%2?gold:cream)),
   d:1.78*(random()-.5),phase:random(),r:.026+.05*random()})
 }
 for(let j=0;j<34;j++)signals.push(patch(j%3?aqua:cream));
 const motes=shape([ash],true),pos=motes.geometry.attributes.position,v=pos.array;
 // Dynamic vertices cross the map. Keep this cloud's bound stable for
 // the CPU rasterizer as well as the GPU.
 motes.geometry.boundingSphere=new T.Sphere(new T.Vector3(120,3,56),164);
 motes.frustumCulled=false;dynamic.add(motes);
 function updatePatch(i,x,y,z,w,h,u,f,r=0){
  const vertex=(a,b)=>{
   v[i++]=x+a*w*u+b*r;v[i++]=y+h*b;v[i++]=z+a*w*f
  };
  vertex(-1,-1);vertex(1,-1);vertex(1,1);
  vertex(-1,-1);vertex(1,1);vertex(-1,1)
 }
 function animate(t,cam,p,film){
  const eye=cam.position;
  sky.position.copy(eye);
  sky.scale.setScalar(film?.page==='gate'||film?.page==='secret'?2.08:1+min(.48,max(0,(eye.y-6)*.045)));
  sky.rotation.y=.036*sin(eye.x*.037)+.026*sin(eye.z*.044);
  haze.rotation.y=.025*sin(.23*t);
  const working=!film?.ride;
  wire.visible=working;
  for(const tower of supports){
   const d=hypot(eye.x-tower.position.x,eye.z-tower.position.z);
   tower.visible=working&&d>4.3&&d<42
  }
  for(const {car,along,s,phase,bearing} of trams){
   const a=t*.239*s+phase;
   car.position.set(...along(.5+.462*sin(a)));
   const d=eye.distanceTo(car.position);
   car.visible=working&&d>4.94&&d<38;
   car.rotation.order='YXZ';car.rotation.y=bearing;car.rotation.z=.041*sin(2*a)
  }
  const m=cam.matrixWorld.elements,repeat=(v,n)=>v-round(v/n)*n;
  for(const f of sparks){
   const x=repeat(f.x+.52*sin(f.y+t*.516)-eye.x,38),z=repeat(f.z+.56*cos(f.x*.58+t*.53)-eye.z,38);
   const y=repeat(f.y+t*(.68+f.r*9)-eye.y,15);
   const d=f.r*max(0,min(1,(x*x+z*z-8)*.051,(19-max(abs(x),abs(z)))*.52,(7.5-abs(y))*.76));
   updatePatch(f.offset,eye.x+x,eye.y+y,eye.z+z,d,d*1.87,m[0],m[2],d*.6)
  }
  for(const {fall,offset,d,phase,r} of stream){
   const {x,y,z,w,s}=fall,k=(t*.73+phase)%1;
   updatePatch(offset,x+w*d,y-k*(y+8.41),z+s*(.226+.534*k),r,r*8.6,1,0)
  }
  for(let j=0;j<signals.length;j++){
   const x=3+(j*232/34+t*3.9)%232,d=(j%2?1:-1)*2.328;
   let i=signals[j];
   function vertex(a,b){v[i++]=x+a;v[i++]=.058;v[i++]=centre(x+a)+d+b}
   vertex(-.254,0);vertex(.022,-.074);vertex(.235,0);
   vertex(-.254,0);vertex(.022,.074);vertex(.235,0)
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
  const chunk=new T.Mesh(geo,mat);chunk.name='Rift';dynamic.add(chunk);return chunk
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
    const show=d<(39+s.radius)**2&&frustum.intersectsSphere(s);
    if(show&&!part.mesh)part.mesh=buildSection(part);
    if(!part.mesh)continue;
    part.mesh.visible=show;
    if(d>(62+s.radius)**2){
     dynamic.remove(part.mesh);part.mesh.geometry.dispose();part.mesh=null
    }
   }
  }
  if(cam?.matrixWorld)animate(t,cam,p,film)
 }
};
;

// rift-props.js
// Cinder Line. The platforms occupy the same cut-outs as the collision grid.
// Each mechanism listens to its actual puzzle and keeps its completed state on return.
window.makeRiftProps=function(base,helper){
 'use strict';
 const {batch,dynamic,world}=helper,anchors=new Map();
 function landmark(g,x,z,w,d,h){
  const own=helper.landmark(g,x,z,w,d,h);
  anchors.set(own,{x,z});return own
 }
 const T=window.THREE,{sin,cos,abs,PI,min,max}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x201832,night=0x302541,slate=0x483b5a,steel=0x77687c,chrome=0xbfb0bf,
  bronze=0x8a3d34,copper=0xd46d35,gold=0xffb336,lemon=0xffdb6a,cream=0xfff0b7,white=0xffffee,
  wine=0x832c46,red=0xd23543,coral=0xff6348,pink=0xffac91,
  navy=0x19415d,teal=0x087284,jade=0x0aadae,aqua=0x4effee,ice=0xbefeff,
  grape=0x54327a,lilac=0xc782ff,sky=0x54c0ff;
 const colour=[aqua,lilac,coral,lemon,aqua,gold,lilac,pink,sky,cream];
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
 function lamp(g,x,y,z,c,r=.16){
  disc(g,ink,x,y,z,r*1.31,r*.81,8);disc(g,gold,x,y,z+r*.36,r*1.14,.45*r,8);
  orb(g,c,x,y,z+r*.57,r,r,.523*r);orb(g,white,x-.27*r,y+.31*r,z+.98*r,.21*r)
 }
 function pillar(g,x,z,h,r=.158,c=steel){
  pipe(g,c,x,(h+.39)/2,z,r,h-.39);
  for(const y of [.632,h*.58,h-.167]){
   pipe(g,bronze,x,y,z,r*1.27,.19);pipe(g,gold,x,y+.04,z,r*1.31,.066)
  }
 }
 function wheel(g,r,c,n=8){
  hoop(g,c,0,0,0,.838*r,.105*r);
  for(let j=0;j<n;j++){
   const a=j*tau/n;
   beam(g,c,0,0,0,.92*r*sin(a),.92*r*cos(a),0,.095*r);
   box(g,gold,r*sin(a),r*cos(a),0,.212*r,.148*r,.141*r).rotateZ(-a)
  }
  disc(g,bronze,0,0,0,.258*r,.318*r,8);disc(g,lemon,0,0,.181*r,.158*r,.071*r,8)
 }
 function steam(own,x,y,z,s,lit){
  const g=group();
  for(let i=0;i<5;i++)orb(g,i%2?0xffe2d6:0xdbb7c5,.09*sin(i*6.9),.145*i,.15*cos(i*5),.182-i*.014,.237-i*.023,.207-i*.011);
  animate(g,own,x,y,z,(m,t,p,f,u,v,w)=>{
   const k=(t*.69+u*1.392)%1,level=lit?lit(p,f):1;
   m.visible=level>0;
   m.scale.setScalar(.001+s*level*sin(PI*k)**.84);
   m.position.set(u+k*(.43+.134*sin(t*2)),v+k*1.5,w+.106*k*cos(4*t))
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
 function bell(g,x,y,z,r){
  hoop(g,bronze,x,y+r*1.038,z,r*.29,r*.098,10);
  orb(g,gold,x,y+.16*r,z,.943*r,.85*r,.96*r);
  pipe(g,gold,x,y-.232*r,z,1.06*r,.974*r,.816,12);
  pipe(g,copper,x,y-.446*r,z,1.03*r,.094*r,1,12);
  pipe(g,gold,x,y-.72*r,z,1.286*r,.411*r,.795,12);
  pipe(g,lemon,x,y-.92*r,z,1.327*r,.167*r,1,12);
  pipe(g,bronze,x,y-1.038*r,z,1.206*r,.104*r,1,12);
  orb(g,cream,x,y-1.174*r,z,.287*r);
  pipe(g,lemon,x,y+.88*r,z,.381*r,.205*r)
 }
 function plinth(i,g,h){
  const [x,z]=world.sites[i];
  box(g,ink,0,.118,0,4.852,.236,3.85);
  box(g,copper,0,.254,0,4.746,.106,3.79);
  box(g,slate,0,.356,0,4.602,.138,3.62);
  box(g,night,0,.46,1.539,4.682,.282,.528);
  for(const k of both){
   for(let j=0;j<5;j++)box(g,j%2?ink:lemon,k*(1.185+.192*j),.458,1.818,.126,.223,.044).rotateZ(-k*.44);
   lamp(g,k*2.164,.483,1.81,colour[i],.129);
   box(g,steel,k*2.206,.425,0,.182,.162,2.682)
  }
  box(g,bronze,0,.463,1.809,1.71,.225,.052);
  box(g,ink,0,.463,1.844,1.609,.182,.032);
  const own=landmark(g,x,z-3,4.86,4.1,h);
  const strip=group();
  for(let j=-2;j<=2;j++)box(strip,aqua,j*.292,0,0,.238,.131,.032);
  animate(strip,own,0,.465,1.876,(m,t,p)=>{m.visible=p.step>i||p.step===i&&cos(4*t)>-.25});
  return own
 }
 // 1. The copper dial reads clockwise from zero. The two markers frame the working pressure.
 {
  const g=group();
  for(const k of both){
   pillar(g,k*1.928,-.222,4.061,.306);
   pipe(g,bronze,k*1.928,4.136,-.222,.356,.208);
   pipe(g,ink,k*1.928,4.268,-.222,.233,.119);
   lamp(g,k*1.928,3.752,.079,aqua,.157);
   beam(g,copper,k*1.922,2.674,-.2,k*.47,2.674,-.204,.339);
   beam(g,bronze,k*1.63,.38,.57,k*.812,1.56,.17,.229)
  }
  const h=2.492;
  disc(g,ink,0,h,0,1.854,1.136,24);disc(g,copper,0,h,.535,1.797,.154,24);
  disc(g,gold,0,h,.614,1.695,.111,24);disc(g,navy,0,h,.681,1.541,.064,24);
  for(let j=0;j<=24;j++){
   const a=(j-12)*PI/16,r=j%4===0?1.134:1.344;
   beam(g,j>17?coral:j>11?gold:aqua,r*sin(a),h+r*cos(a),.767,1.47*sin(a),h+1.47*cos(a),.767,j%4===0?.107:.066)
  }
  for(const j of [-1,1])gem(g,white,1.045*sin(-PI/4+.142*j),h+1.045*cos(-PI/4+.142*j),.769,.065,.112,.047).rotateZ(PI/4-.142*j);
  box(g,ink,0,1.52,.816,1.189,.39,.213);
  for(let j=-1;j<=1;j++)box(g,j?teal:aqua,j*.332,1.52,.935,.247,.231,.055);
  const own=plinth(0,g,4.417),hand=group();
  gem(hand,white,0,.609,.017,.118,.762,.077);
  lamp(hand,0,0,.047,coral,.218);
  animate(hand,own,0,h,.914,(m,t,p,f)=>{
   const a=f?.n===0&&f.page==='lock'?f.pressure:p.step?2:5;
   m.rotation.z=PI*.25*(3-a)+(f?.n===0&&f.wrong?.069*sin(t*31):0)
  });
  for(const k of both)steam(own,1.928*k,4.301,-.222,1,(p,f)=>p.step?.291:1+(f?.n===0&&f.last===0?1-ease(f.moveAge):0))
 }
 // 2. Coloured panes slide up to realign the glass causeway. A different relay lights each branch.
 {
  const g=group();
  for(const k of both){
   pillar(g,k*2.146,-.347,4.093,.153);
   orb(g,lilac,k*2.146,4.165,-.347,.196);
   for(const q of [0,.368])for(let j=0;j<7;j++){
    const a=j/7,b=(j+1)/7;
    beam(g,q?gold:ink,k*2.146*a,3.12+.741*a*a-q,-.37,k*2.146*b,3.12+.741*b*b-q,-.37,.066)
   }
   box(g,navy,k*1.667,1.29,-.196,.25,1.75,.53)
  }
  box(g,ink,0,.712,-.21,4.275,.572,.493);
  const own=plinth(1,g,4.404);
  for(let j=-1;j<=1;j++){
   const pane=group(),light=group(),c=[aqua,lilac,gold][j+1];
   box(pane,ink,0,0,0,1.23,2.578,.624);
   box(pane,copper,0,0,.245,1.155,2.535,.202);
   box(pane,grape,0,0,.34,1.018,2.376,.119);
   box(pane,c,0,.116,.412,.886,1.819,.113);
   for(const v of [-.493,.043,.386])beam(pane,white,-.408,v-.161,.488,.109,v+.418,.488,v===.043?.057:.141);
   box(pane,c,0,-.949,.414,.54,.138,.09);
   box(light,ice,0,0,0,.846,.086,.031);
   animate(pane,own,j*1.304,2.533,.422,(m,t,p,f,x,y)=>{
    m.position.y=y+(1-progress(p,f,1,1.312))*(j?-.349:.296)
   });
   animate(light,own,j*1.304,2.708,.957,(m,t,p,f,x,y,z,save)=>{
    m.visible=p.step>1;m.position.y=y+.681*sin(t*3.2+j*(save.star.reply==='map'?1:-1))
   })
  }
 }
 // 3. The ash falls from the inked postcard in three layers.
 {
  const g=group();
  for(const k of both)pillar(g,1.765*k,.083,3.602,.205,bronze);
  box(g,wine,0,2.466,.129,3.787,2.402,1.35);
  box(g,red,0,2.466,.819,3.71,2.306,.151);
  box(g,gold,0,2.469,.921,3.307,1.954,.144);
  box(g,cream,0,2.469,1.011,3.169,1.805,.082);
  for(let j=0;j<5;j++){
   const w=1.163-.097*(j*7%4);
   box(g,bronze,-1.357+w*.5,2.917-.209*j,1.068,w,.07,.03)
  }
  box(g,copper,.038,2.422,1.067,.04,1.433,.031);
  box(g,coral,1.167,2.944,1.075,.453,.449,.064);gem(g,cream,1.167,2.944,1.121,.147,.171,.043);
  paw(g,.629,2.225,1.112,.569,bronze);
  for(let i=0;i<4;i++)box(g,i%2?red:wine,0,3.682+i*.184,.064,4.276-i*.418,.193,2.112-.27*i);
  box(g,gold,0,3.583,.072,4.446,.115,2.217);lamp(g,0,3.997,1.052,lemon,.231);
  box(g,red,1.942,1.207,1,.709,1.55,.786);
  box(g,ink,1.942,1.633,1.407,.484,.139,.057);
  box(g,cream,1.942,1.165,1.407,.401,.284,.065);
  const own=plinth(2,g,4.563);
  for(let i=0;i<3;i++){
   const dust=group();
   for(let j=0;j<19;j++)orb(dust,[slate,ink,steel][(i+j)%3],.311*sin(j*2.27),.584*cos(j*4.1),.023*j/19,.285+.12*sin(j),.286,.076);
   animate(dust,own,(i-1)*.981,2.461,1.217,(m,t,p,f,x,y)=>{
    const notes=f?.n===2&&f.page==='post'?f.notes.length:0;
    const fade=p.step>2?0:notes>i?notes===i+1?1-ease(f.moveAge/.432):0:1;
    m.visible=fade>0;m.position.y=y-.9*(1-fade);m.scale.setScalar(.001+.999*fade)
   })
  }
  steam(own,1.941,1.998,1.012,1.7,(p,f)=>f?.n===2&&f.last===1?1-ease(f.moveAge/1.128):0)
 }
 // 4. The switch engages the first tram. Its loaded ore wagon rolls onto the points.
 {
  const g=group(),gear=group(),cart=group(),signal=group();
  for(const k of both){
   box(g,steel,0,.569,k*.695,4.561,.23,.14);
   box(g,chrome,0,.695,k*.695,4.553,.05,.166)
  }
  for(let i=-6;i<=6;i++)box(g,bronze,i*.341,.471,0,.186,.138,1.873);
  for(let j=0;j<2;j++){
   const x=j?1.993:-1.05;
   pillar(g,x,-.984,j?4.137:2.877,.154);
   box(g,ink,x,j?3.646:2.491,-.86,.762,1.413,.367)
  }
  lamp(g,1.993,3.971,-.617,red,.233);lamp(g,1.993,3.345,-.617,teal,.233);
  orb(signal,aqua,0,0,0,.24,.24,.13);
  beam(g,steel,-1.08,2.36,-.78,-1.08,2.36,.638,.321);
  wheel(gear,1.125,gold,10);
  for(const k of both){
   for(const j of both){
    disc(cart,ink,j*.484,.302,k*.677,.286,.215,8);
    disc(cart,lemon,j*.484,.302,k*.801,.146,.083,8)
   }
   box(cart,bronze,.751*k,.904,0,.112,.724,1.327).rotateZ(-k*.222)
  }
  box(cart,red,0,.847,0,1.563,.78,1.392);
  box(cart,gold,0,1.221,0,1.789,.144,1.566);
  for(let j=0;j<9;j++)orb(cart,j%3?slate:steel,.441*((j%3)-1),1.378+.139*sin(j),.395*(Math.floor(j/3)-1),.347,.365,.318);
  lamp(cart,0,.889,.698,cream,.218);
  const own=plinth(3,g,4.418);
  animate(gear,own,-1.08,2.36,.638,(m,t,p,f)=>{m.rotation.z=-progress(p,f,3,1.98)*tau});
  animate(cart,own,1.264,.711,0,(m,t,p,f,x)=>{m.position.x=x-.926*progress(p,f,3,1.68)});
  animate(signal,own,1.993,3.345,-.378,(m,t,p)=>{m.visible=p.step>3})
 }
 // 5. Each tap controls a water column, its valve wheel and the steam above it.
 {
  const g=group(),cols=[aqua,coral,lemon];
  for(let i=-1;i<=1;i++){
   const x=i*1.456,h=i?4.111:4.914;
   pillar(g,x,-.124,h,.503);
   pipe(g,ink,x,h,-.124,.604,.198);pipe(g,copper,x,h+.09,-.124,.602,.195);
   pipe(g,night,x,h+.202,-.124,.432,.083);
   box(g,navy,x,h-.743,.337,.533,.936,.161);
   for(const k of both)box(g,chrome,x+k*.246,h-.743,.435,.078,.936,.108);
   disc(g,ink,x,h-1.918,.43,.615,.252);
   disc(g,slate,x,h-1.918,.562,.539,.054)
  }
  box(g,copper,0,1.129,.514,4.316,.31,.282);
  for(const k of both)lamp(g,1.96*k,1.143,.706,ice,.209);
  const own=plinth(4,g,5.169);
  for(let j=0;j<3;j++){
   const x=(j-1)*1.456,h=j!==1?4.111:4.914,dial=group(),liquid=group();
   const lit=(p,f)=>f?.n===4&&f.page==='mill'?f.lights[j]:(j!==1)===(p.step>4);
   wheel(dial,.487,cols[j],6);
   box(liquid,cols[j],0,.426,0,.327,.853,.071);box(liquid,white,-.09,.426,.038,.046,.853,.033);
   animate(dial,own,x,h-1.918,.722,(m,t,p,f)=>{m.rotation.z=(lit(p,f)?t*2.185:0)*(j===1?-1:1)});
   animate(liquid,own,x,h-1.158,.499,(m,t,p,f)=>{m.scale.y=lit(p,f)?.899+.089*sin(t*6+j):.103});
   steam(own,x,h+.245,-.124,1.277,(p,f)=>lit(p,f)?1:.13)
  }
 }
 // 6. Large, medium and small castings sound low to high. Each bell pivots at its own chain.
 {
  const g=group();
  for(const k of both){
   pillar(g,k*2.164,-.135,4.418,.18);
   beam(g,bronze,k*2.164,3.419,-.14,k*1.276,4.38,-.14,.187);
   lamp(g,k*2.164,4.262,.226,lemon,.173);
   beam(g,gold,k*2.142,4.402,-.131,0,5.185,-.131,.169)
  }
  box(g,copper,0,4.211,-.124,4.647,.32,.611);
  box(g,gold,0,4.316,-.117,4.728,.117,.646);
  lamp(g,0,5.036,.011,cream,.276);
  const own=plinth(5,g,5.418);
  for(let j=0;j<3;j++){
   const x=[-1.327,.116,1.373][j],r=.557-.092*j,body=group(),spark=group();
   beam(body,ink,0,0,0,0,-.789,0,.054);
   for(let k=0;k<4;k++)hoop(body,copper,0,-k*.151,0,.091,.029,8).rotateY(k%2?.843:0);
   bell(body,0,-1.389,0,r);gem(body,[red,aqua,grape][j],0,-1.431,.976*r,.19*r,.341*r,.154*r);
   hoop(spark,lemon,0,0,0,1,.019);
   const hit=f=>took(f,5)&&j===1?f.age:f?.n===5&&f.last===j?f.moveAge:6;
   animate(body,own,x,4.058,.134,(m,t,p,f)=>{
    const a=hit(f);
    m.rotation.z=.017*sin(t*2+j)+.308*sin(14*a)*(1-ease(a/.78))
   });
   animate(spark,own,x,2.67,.841,(m,t,p,f)=>{
    const a=hit(f);
    m.visible=a<.557;m.scale.setScalar(r+.116+.631*ease(a/.557))
   })
  }
 }
 // 7. Look closely at the hanging strap, the muddy seat and the small print in the window.
 {
  const g=group(),strap=group(),print=group(),dirt=group();
  for(const k of both){
   box(g,steel,0,.559,k*.808,4.519,.213,.19);
   for(const j of both){
    disc(g,ink,1.389*j,.951,k*.806,.398,.27);disc(g,copper,1.389*j,.951,k*.973,.312,.1);
    disc(g,lemon,1.389*j,.951,k*1.056,.148,.081,8)
   }
  }
  box(g,wine,0,2.306,-.109,4.346,2.27,1.923);
  box(g,red,0,2.226,.667,4.309,1.969,.592);
  box(g,gold,0,1.278,-.099,4.539,.171,2.196);
  box(g,ink,0,3.448,-.073,4.659,.256,2.368);
  box(g,chrome,0,3.578,-.073,4.336,.153,2.115);
  for(let i=-1;i<2;i++){
   const x=i*1.267;
   box(g,bronze,x,2.527,.947,1.146,1.48,.121);
   box(g,lemon,x,2.527,1.013,1.078,1.381,.084);
   box(g,teal,x,2.527,1.061,.956,1.242,.093);
   box(g,jade,x,2.669,1.123,.896,.878,.067);
   for(let j=0;j<2;j++)beam(g,ice,x-.403+j*.198,2.735,1.174,x-.111+j*.198,3.049,1.174,.062);
   lamp(g,x,1.581,1.021,lemon,.113)
  }
  pipe(g,bronze,-1.597,3.789,-.359,.267,.447);pipe(g,ink,-1.597,4.039,-.36,.312,.171);
  beam(strap,bronze,0,0,0,0,-.492,0,.076);
  hoop(strap,gold,0,-.599,0,.174,.052,12);
  box(g,wine,1.267,2.189,1.218,.83,.309,.182);
  box(g,coral,1.267,2.049,1.254,.91,.165,.205);
  paw(dirt,0,0,0,.284,ink);paw(print,0,0,0,.497,white);
  const own=plinth(6,g,4.167);
  animate(strap,own,.021,3.219,1.229,(m,t,p,f)=>{
   m.rotation.z=(.124+.453*press(f,6,1))*sin(t*4.83)
  });
  animate(dirt,own,1.27,2.201,1.331,(m,t,p,f)=>{m.visible=p.step>6||f?.n===6&&f.page==='coach'&&f.notes.length===2});
  animate(print,own,-1.214,2.532,1.198,(m,t,p,f)=>{
   m.visible=p.step>6;m.scale.setScalar(.011+.989*progress(p,f,6,.452))
  });
  steam(own,-1.597,4.101,-.36,.897)
 }
 // 8. The winch retracts the suspended cables as the cradle rises. The red thread carries the bell.
 {
  const g=group(),cage=group(),gear=group(),thread=group();
  for(const k of both){
   pillar(g,k*2.068,-.123,4.846,.244);
   beam(g,gold,2.067*k,3.401,-.153,1.019*k,4.714,-.153,.221);
   beam(g,bronze,2.068*k,2.412,0,2.068*k,.487,1.29,.157);
   box(cage,bronze,k*1.257,0,0,.167,1.088,1.514)
  }
  box(g,steel,0,4.677,-.11,4.661,.361,.749);box(g,gold,0,4.841,-.11,4.693,.129,.787);
  box(cage,teal,0,0,0,2.438,.912,1.319);box(cage,jade,0,.201,.656,2.426,.574,.153);
  for(const k of both)box(cage,gold,0,k*.468,0,2.764,.108,1.525);
  for(let i=-2;i<=2;i++)box(cage,navy,.454*i,0,.741,.11,.962,.11);
  wheel(gear,.596,gold);
  beam(thread,red,0,0,0,0,-.442,0,.049);bell(thread,0,-.658,0,.192);
  const own=plinth(7,g,5.321);
  animate(gear,own,0,4.645,.332,(m,t,p,f)=>{m.rotation.z=tau*progress(p,f,7,1.56)});
  animate(cage,own,0,1.087,.221,(m,t,p,f,x,y)=>{m.position.y=y+1.714*progress(p,f,7,1.56)});
  animate(thread,own,0,.572,.982,(m,t,p,f,x,y)=>{
   const u=progress(p,f,7,1.56);m.visible=u>.035;m.position.y=y+1.714*u;m.rotation.z=.17*sin(t*3.4)
  });
  for(const k of both){
   const cable=group();
   box(cable,ink,0,-.5,0,.056,1,.068);box(cable,gold,.029,-.5,.033,.017,.993,.019);
   animate(cable,own,1.156*k,4.616,.282,(m,t,p,f)=>{m.scale.y=3.229-1.714*progress(p,f,7,1.56)})
  }
 }
 // 9. The lighthouse lens or shelter line flashes with the signal sent by the player.
 {
  const g=group(),light=group(),ring=group(),ribbon=group();
  for(let i=0;i<5;i++){
   const r=1.38-i*.115;
   pipe(g,i%2?cream:red,0,.779+.682*i,0,r,.693,1-.116/r,12)
  }
  for(const k of both){
   pillar(g,1.926*k,.465,1.619,.143);
   beam(g,gold,1.925*k,1.583,.463,.774*k,3.772,0,.073);
   lamp(g,1.926*k,1.61,.534,coral,.205);
   pillar(g,.849*k,0,5.329,.123);
   for(let j=0;j<6;j++)box(ribbon,ice,k*(1.86-j*.178),1.691+j*.347,.571-j*.058,.104,.163,.095).rotateZ(k*.409)
  }
  for(const h of [3.802,5.448]){
   pipe(g,bronze,0,h,0,1.363,.326,1,12);
   pipe(g,gold,0,h+.088,0,1.388,.123,1,12)
  }
  pipe(g,navy,0,4.59,-.153,.801,1.64,1,12);
  pipe(g,coral,0,5.958,0,1.253,.72,.117,12);pipe(g,gold,0,6.415,0,.121,.264);orb(g,cream,0,6.61,0,.169);
  lamp(g,0,4.606,.654,gold,.698);lamp(g,0,2.813,.946,sky,.257);
  for(let i=-1;i<2;i++)box(g,bronze,i*.324,1.127,1.331,.192,1.024,.144);
  disc(light,white,0,0,0,.641);
  for(let j=0;j<8;j++){
   const a=j*PI/4;
   gem(light,j%2?lemon:white,.873*sin(a),.873*cos(a),0,.097,j%2?.614:.392,.09).rotateZ(-a)
  }
  hoop(ring,cream,0,0,0,1,.027,22);
  const own=plinth(8,g,6.82);
  const flash=(t,p,f,save)=>{
   if(f?.n===8&&f.page==='tower')return f.last>=0&&f.last<2&&f.moveAge<(f.last?.649:.277);
   if(p.step<=8)return false;
   const at=(took(f,8)?f.age:t)%3.6;
   return save.star.reply==='map'?at<.212||at>.475&&at<.692||at>.898&&at<1.604:at<.708||at>.944&&at<1.165||at>1.389&&at<1.61
  };
  animate(light,own,0,4.606,1.487,(m,t,p,f,x,y,z,save)=>{
   m.visible=flash(t,p,f,save);
   m.rotation.z=t*.424
  });
  animate(ribbon,own,0,0,0,(m,t,p,f,x,y,z,save)=>{
   m.visible=save.star.reply!=='map'&&flash(t,p,f,save)
  });
  animate(ring,own,0,4.603,1.561,(m,t,p,f,x,y,z,save)=>{
   m.visible=save.star.reply==='map'&&flash(t,p,f,save);
   m.scale.setScalar(1.056+(t*2)%1)
  })
 }
 // 10. Under the brass passenger register, the lift cage descends as the child's stamp appears.
 {
  const g=group(),cage=group(),ticket=group(),print=group(),child=group(),chime=group();
  box(g,night,0,2.27,-.146,3.177,3.493,1.983);
  for(const k of both){
   pillar(g,1.962*k,0,5.396,.267);
   box(g,ink,1.956*k,2.821,.373,.112,4.491,.096);
   for(let j=0;j<15;j++)box(g,copper,k*1.956,1.069+j*.211,.439,.197,.09,.09);
   lamp(g,k*1.954,1.17,.423,aqua,.222);
   box(g,bronze,k*1.474,2.114,1.025,.169,3.41,.592);
   box(g,gold,k*1.474,2.114,1.276,.071,3.46,.138)
  }
  for(const h of [.712,3.793])box(g,gold,0,h,1.017,3.272,.234,.716);
  box(g,copper,0,4.509,.266,3.712,1.474,1.161);
  box(g,ink,0,4.507,.897,3.457,1.262,.188);
  for(let i=0;i<5;i++){
   box(g,i===4?coral:lemon,-.524+.11*sin(i*9),4.929-.21*i,1.026,1.623+.11*i,.069,.091);
   orb(g,i===4?red:teal,-1.46,4.929-.21*i,1.046,.062)
  }
  for(const k of both)box(g,k>0?gold:bronze,0,5.236-k*.079,.267,4.356,.165,1.467);
  bell(g,0,5.536,.342,.222);
  box(cage,teal,0,0,.981,2.794,2.998,.263);
  for(let i=-2;i<=2;i++){
   box(cage,copper,i*.548,0,1.136,.437,2.957,.105);
   box(cage,navy,i*.548,.571,1.196,.301,1.361,.119);
   box(cage,aqua,i*.548,.603,1.275,.228,1.186,.057)
  }
  orb(child,bronze,0,.179,0,.13);
  orb(child,bronze,0,-.12,0,.24,.204,.05);
  bell(chime,0,-.041,0,.242);
  box(ticket,cream,0,0,0,1.069,.813,.133);
  paw(print,0,0,0,.486,red);
  const own=plinth(9,g,5.98);
  for(const k of both){
   const gear=group();wheel(gear,.409,gold);
   animate(gear,own,k*1.945,4.27,.951,(m,t,p,f)=>{m.rotation.z=k*progress(p,f,9,2.12)*tau})
  }
  animate(cage,own,0,2.26,0,(m,t,p,f,x,y)=>{
   const lift=progress(p,f,9,2.12);
   m.scale.y=1-lift*.998;
   m.position.y=y-1.49*lift;
   m.visible=lift<1
  });
  animate(ticket,own,.979,4.489,1.049,(m,t,p,f)=>{m.rotation.z=.115*sin(t*1.3)});
  // Add the child and bell as their entries are restored. Wrong sequences clear both.
  for(const [index,symbol] of [child,chime].entries()){
   animate(symbol,own,.979,4.49,1.194,(m,t,p,f)=>{
    m.visible=f?.page==='roll'&&f.n===9&&f.notes.length===index+1;
    m.rotation.z=.115*sin(t*1.3);
    m.scale.setScalar(.997+.176*press(f,9,index?0:2))
   })
  }
  animate(print,own,.979,4.49,1.142,(m,t,p,f)=>{
   m.visible=p.step>9;m.scale.setScalar(1+.243*sin(PI*progress(p,f,9,.447)));
   m.rotation.z=.115*sin(t*1.3)
  })
 }
 // A small enamel-roofed halt beside each spur. Its lantern stays lit after the first visit.
 for(const [i,[x,z]] of world.shelters.entries()){
  const g=group(),light=group(),cool=[0,1,4,8].includes(i);
  const wall=cool?teal:wine,cap=cool?jade:red;
  box(g,ink,0,.195,0,2.846,.337,2.74);
  box(g,wall,0,1.32,-.159,2.525,2.025,2.01);
  box(g,copper,0,.482,-.163,2.659,.189,2.124);
  for(const k of both){
   box(g,bronze,k*1.183,1.327,.845,.159,1.856,.179);
   box(g,ink,k*.821,1.351,.866,.438,.834,.089);
   box(g,cream,k*.821,1.351,.932,.357,.706,.068);
   box(g,copper,k*.821,1.351,.988,.341,.064,.064);
   box(g,ink,k*1.267,1.351,-.156,.062,.898,1.213);
   box(g,lemon,k*1.297,1.351,-.156,.084,.803,.96);
   box(g,bronze,k*1.341,1.351,-.156,.043,.811,.126)
  }
  box(g,ink,0,1.174,.851,.968,1.716,.115);
  box(g,jade,0,1.16,.947,.756,1.598,.078);
  box(g,navy,0,1.16,.997,.057,1.598,.071);
  orb(g,gold,-.19,1.134,1.023,.071);
  for(let j=0;j<3;j++)box(g,j%2?steel:slate,0,.177+j*.098,1.292-j*.101,1.388-.116*j,.138,.239);
  for(let i=0;i<5;i++)box(g,i%2?wall:cap,0,2.362+i*.168,-.12,2.853-.302*i,.194,2.594-.247*i);
  box(g,gold,0,2.228,-.126,2.916,.101,2.619);box(g,copper,0,3.192,-.123,1.758,.138,1.573);
  disc(g,gold,0,2.61,1.131,.667,.263);disc(g,teal,0,2.61,1.288,.563,.121);
  for(const k of both)box(g,white,0,2.61,1.388,k<0?.759:.244,k<0?.244:.759,.091);
  pipe(g,ink,.976,2.997,-.648,.241,1.026);
  pipe(g,copper,.976,3.427,-.648,.338,.155);
  lamp(g,-1.172,1.973,1.07,bronze,.151);orb(light,cream,0,0,0,.142,.168,.1);
  const own=landmark(g,x,z-2,2.967,2.976,3.591);
  steam(own,.976,3.498,-.648,.83);
  animate(light,own,-1.172,1.983,1.261,(m,t,p)=>{m.visible=p.halts.includes(i)})
 }
 return (t,p,cam,film)=>{for(const fn of updates)fn(t,p.roads.rift,cam,film,p)}
};
;

// rift-train.js
// The Cinder Line. The empty car that answers the bell later carries the Seeker.
window.makeRiftTrain=function(base,helper){
 'use strict';
 const {batch,dynamic,look,world,landmark}=helper;
 const T=window.THREE,{sin,cos,PI,min,max,abs}=Math,tau=PI*2,both=[-1,1],road=world.roadY;
 const ink=0x191930,night=0x292340,plum=0x542142,iron=0x544363,steel=0x867492,silver=0xc8c4bf,
  brass=0xc66235,bronze=0x84342c,wood=0x592736,gold=0xffb43b,honey=0xff8c29,cream=0xffe78f,white=0xfff9cf,
  red=0xb8203f,poppy=0xec4935,pink=0xff6546,sea=0x144061,teal=0x137e8b,mint=0x49f9d8,frost=0xdcfffd;
 const cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(),orb=new T.IcosahedronGeometry(1),up=new T.Vector3(0,1,0);
 const inks=new Map(),tools=new Map(),saturate=u=>min(1,max(0,u)),ease=u=>{u=saturate(u);return u*u*(3-2*u)};
 function group(parent){const g=new T.Group();if(parent)parent.add(g);return g}
 function shape(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!inks.has(c))inks.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,inks.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>shape(g,cube,c,...v),jewel=(g,c,...v)=>shape(g,gem,c,...v),dot=(g,c,...v)=>shape(g,orb,c,...v);
 function drum(g,c,x,y,z,r,h,ratio=1,n=10){
  const k=n+'_'+ratio;
  if(!tools.has(k))tools.set(k,new T.CylinderGeometry(ratio,1,1,n));
  return shape(g,tools.get(k),c,x,y,z,r,h,r)
 }
 const disc=(g,c,x,y,z,r,d)=>drum(g,c,x,y,z,r,d).rotateX(PI/2);
 const cog=(g,c,x,y,z,r,d)=>drum(g,c,x,y,z,r,d).rotateZ(PI/2);
 function beam(g,c,x,y,z,u,v,w,d,h=d){
  const a=new T.Vector3(u-x,v-y,w-z),m=box(g,c,(x+u)*.5,(y+v)*.5,(z+w)*.5,d,a.length(),h);
  m.quaternion.setFromUnitVectors(up,a.normalize());return m
 }
 function pack(g,x=0,y=0,z=0,parent=dynamic){
  const o=batch(g);o.position.set(x,y,z);parent.add(o);return o
 }
 function paw(g,x,y,z,r,c){
  dot(g,c,x,y-.23*r,z,.61*r,.49*r,.088*r);
  for(const b of both){
   dot(g,c,x+b*.64*r,y+.16*r,z,.207*r,.319*r,.079*r).rotateZ(-b*.456);
   dot(g,c,x+b*.242*r,y+.59*r,z,.216*r,.311*r,.073*r).rotateZ(-b*.071)
  }
 }
 // The colour at each gantry matches the enamel on its station.
 const signals=[],colours=[mint,0xc89bfd,pink,cream,mint,gold,0xc896ff,0xff8890,0x57c1fd];
 for(let i=0;i<9;i++){
  const x=20+i*24,z=road(x),gate=group(),open=group(),closed=group(),k=colours[i];
  for(const s of both){
   const a=s*3.26;
   for(const j of both){
    const u=j*.55;
    beam(gate,iron,u,-3.73,a,u*.44,1.324,a,.28,.285);
    beam(gate,brass,u,-1.49,a,u*.446,-.205,s*1.59,.16);
    box(gate,ink,j*.487,-.126,a,.299,.334,1.56)
   }
   box(gate,bronze,0,-.21,a,1.6,.381,1.34);
   box(gate,gold,0,.018,a,1.473,.082,1.214);
   drum(gate,ink,0,.963,a,.31,1.84);
   for(const y of [.15,.435,1.106,1.421])drum(gate,brass,0,y,a,.39,.134);
   cog(gate,ink,0,1.951,a,.651,.489);
   cog(gate,brass,0,1.951,a,.59,.53);
   cog(gate,night,0,1.951,a,.498,.55);
   box(gate,ink,0,2.605,a,.406,.294,.402);jewel(gate,k,0,2.84,a,.182,.283,.182);
   cog(closed,poppy,0,1.951,a,.421,.575);
   box(closed,cream,0,1.951,a,.61,.16,.62);
   cog(open,teal,0,1.951,a,.421,.575);
   for(const u of both)for(const j of both)beam(open,mint,u*.301,1.784,a+j*.229,u*.301,2.088,a,.116);
   for(let n=0;n<6;n++){
    const v=(n+.5)*s*.514;
    box(closed,n%2?cream:red,0,.978,v,.149,.26,.523);
    box(closed,ink,0,.784,v,.091,.083,.516);
    box(closed,ink,0,1.17,v,.091,.081,.516)
   }
  }
  cog(closed,ink,0,.97,0,.57,.242);
  cog(closed,poppy,0,.97,0,.443,.271);
  box(closed,white,0,.97,0,.312,.149,.635);
  const ref=landmark(gate,x,z,.8,1.03,3.1);
  signals.push({ref,x,z,open:pack(open,x,0,z),closed:pack(closed,x,0,z)})
 }
 const mark=group();
 for(let j=0;j<12;j++){
  const a=tau*j/12;
  box(mark,j%3?gold:white,.809*sin(a),.108,.809*cos(a),.284,.047,.115).rotation.y=a
 }
 const marker=pack(mark);
 // The ascent wheel, carriage and steps share one cable. In local space
 // +Z is the side that boards from the quay and +X is along the cable.
 const car=group(dynamic),body=group(),sash=[],rollers=[],lamps=[],ribbons=[];
 box(body,ink,0,.203,0,5.786,.23,2.013);
 box(body,bronze,0,.409,0,5.98,.239,2.266);
 box(body,gold,0,.485,0,6.053,.048,2.331);
 box(body,wood,0,.554,0,5.69,.09,2.144);
 for(let j=-6;j<=6;j++)box(body,brass,j*.419,.61,0,.391,.065,2.113);
 box(body,red,0,1.784,-1.069,5.819,2.443,.096);
 for(const a of [-1,0,1]){
  const x=a*1.88;
  box(body,bronze,x,2.141,-1.001,1.677,1.545,.081);
  box(body,cream,x,2.141,-.95,1.506,1.396,.05);
  box(body,sea,x,2.141,-.901,1.373,1.298,.051);
  box(body,teal,x,2.031,-.871,1.36,.987,.021);
  for(const off of [-.32,-.08])beam(body,mint,x+off-.275,1.982,-.849,x+off+.176,2.711,-.849,.049)
 }
 for(const s of both){
  const edge=2.824*s,u=s*1.857;
  box(body,plum,edge,1.766,0,.153,2.384,2.114);
  box(body,red,edge+s*.078,1.804,0,.058,2.231,2.16);
  for(const d of both){
   box(body,gold,edge,1.733,d*1.056,.226,2.33,.13);
   box(body,brass,edge+s*.123,2.071,d*.496,.088,1.465,.887);
   box(body,cream,edge+s*.171,2.071,d*.496,.054,1.307,.763);
   box(body,sea,edge+s*.202,2.071,d*.496,.042,1.212,.657);
   box(body,gold,edge+s*.126,1.101,d*.514,.129,.063,1.037);
   cog(body,ink,edge+s*.118,.908,d*.627,.204,.261);
   cog(body,cream,edge+s*.265,.908,d*.627,.138,.067)
  }
  box(body,ink,u,1.705,1.067,1.981,2.224,.172);
  box(body,poppy,u,1.671,1.163,1.897,2.125,.071);
  box(body,gold,u,2.071,1.209,1.627,1.332,.051);
  box(body,ink,u,2.071,1.244,1.485,1.256,.037);
  box(body,cream,u,2.071,1.271,1.331,1.133,.034);
  box(body,honey,u,1.903,1.295,1.329,.784,.02);
  box(body,brass,u,1.701,1.31,1.322,.371,.019);
  for(const n of [-.354,-.102])beam(body,white,u+n-.185,2.045,1.339,u+n+.195,2.552,1.339,.077,.042);
  box(body,ink,u,2.061,1.346,.066,1.185,.047);
  box(body,plum,u,.939,1.225,1.923,.693,.077);
  for(const j of [.687,1.211])box(body,gold,u,j,1.291,1.935,.067,.043);
  disc(body,bronze,u,.949,1.301,.218,.114);
  disc(body,gold,u,.949,1.365,.16,.061);
  jewel(body,white,u,.949,1.428,.09,.124,.068);
  box(body,plum,s*.91,1.68,1.179,.139,2.406,.182);
  box(body,brass,s*.91,1.68,1.29,.062,2.414,.075);
  // Sliding leaves reveal the step and brake strap.
  const door=group();
  box(door,red,0,1.735,0,.873,2.218,.138);
  box(door,gold,0,2.08,.1,.752,1.284,.106);
  box(door,sea,0,2.094,.168,.631,1.161,.067);
  box(door,teal,0,1.911,.214,.573,.755,.043);
  beam(door,mint,-.21,2.164,.255,.077,2.587,.255,.067,.037);
  box(door,plum,0,.929,.095,.745,.474,.063);
  box(door,honey,0,.929,.134,.666,.382,.047);
  box(door,bronze,-s*.381,1.741,.176,.048,2.223,.063);
  box(door,cream,-s*.294,1.327,.232,.059,.447,.094);
  sash.push([pack(door,0,0,1.42,car),s]);
  // Carriage stays hanging from its top rollers, even over the ravine.
  const wheel=group();
  disc(wheel,ink,0,0,0,.311,.311);
  disc(wheel,gold,0,0,.163,.224,.09);
  disc(wheel,bronze,0,0,.226,.158,.056);
  for(let j=0;j<3;j++)box(wheel,cream,0,0,.263,.043,.338,.04).rotateZ(j*PI/3);
  rollers.push(pack(wheel,s*.798,4.412,0,car));
  beam(body,ink,s*.798,4.298,0,s*.798,3.468,0,.175);
  beam(body,brass,s*.798,4.064,0,s*2.001,3.229,0,.112);
  disc(body,ink,s*2.604,.944,1.287,.185,.177);
  disc(body,s<0?mint:cream,s*2.604,.944,1.418,.142,.082);
 }
 box(body,ink,0,2.938,0,6.082,.266,2.516);
 box(body,gold,0,3.018,0,6.173,.108,2.586);
 box(body,red,0,3.186,0,5.993,.229,2.301);
 box(body,poppy,0,3.352,0,5.457,.144,1.674);
 box(body,wood,0,3.462,0,3.246,.131,.961);
 for(const s of both){
  beam(body,brass,.964*s,3.315,0,.802*s,3.789,0,.155);
  for(let i=0;i<6;i++)box(body,gold,(i+.5)*s*.461,3.293,0,.052,.067,2.337);
  box(body,gold,2.023*s,2.722,0,.091,.27,.13)
 }
 for(const [c,r,z] of [[bronze,.418,1.351],[gold,.356,1.433],[ink,.29,1.501]])disc(body,c,0,2.991,z,r,.103);
 for(const [i,c] of [cream,mint].entries()){
  const g=group();
  jewel(g,c,0,2.991,1.604,.185,.251,.065);
  jewel(g,white,0,3.014,1.671,.082,.146,.027);
  lamps.push(pack(g,0,0,0,car))
 }
 box(body,bronze,.596,2.573,.552,.073,.712,.069);
 box(body,ink,.596,2.226,.552,.341,.095,.124);
 box(body,cream,.596,2.226,.628,.22,.051,.041);
 box(body,iron,0,.433,1.576,2.144,.175,.907);
 box(body,gold,0,.501,1.962,2.181,.107,.225);
 const footprint=group();
 box(footprint,night,0,0,0,1.459,.605,.1);
 box(footprint,sea,0,0,.061,1.331,.562,.046);
 paw(footprint,.027,0,.116,.313,mint);
 for(const v of [-1,1])dot(footprint,frost,.455*v,.078*v,.118,.043,.067,.034);
 footprint.rotation.x=-.64;footprint.position.set(0,.56,1.77);body.add(footprint);
 pack(body,0,0,0,car);
 // A length of the line travels with the car during the quick trip.
 const wire=group();
 box(wire,ink,0,4.109,0,166,.073,.086);
 box(wire,gold,0,4.151,0,166,.034,.08);
 const movingWire=pack(wire,0,0,0,car);
 for(let i=0;i<12;i++)ribbons.push(jewel(car,i%3?cream:mint,0,0,0,.076));
 // Mooring on the saltwater side. Keep both feet of the gangway below
 // the walkable span, and use the two outboard cheeks as cable supports.
 const dock=group(),mist=[];
 box(dock,night,2.535,-.671,0,2.281,1.41,4.87);
 box(dock,iron,2.567,-.093,0,2.33,.291,4.934);
 for(const b of both){
  const z=b*5.483;
  box(dock,iron,-.535,4.154,b*23,.136,.162,46.219);
  box(dock,cream,-.454,4.182,b*23,.032,.064,46.265);
  for(const d of both){
   const a=d*2.646;
   drum(dock,iron,a,-1.53,z,.402,14.81);
   for(const y of [-1.007,-.43,.214,2.77,3.146,4.753,5.248])drum(dock,brass,a,y,z,.513,.138);
   drum(dock,night,a,5.818,z,.598,.275);
   drum(dock,mint,a,6.136,z,.274,.371,.58);
   drum(dock,cream,a,6.38,z,.213,.156,.11);
   beam(dock,ink,a,.268,z,d*1.392,-.674,b*2.266,.342);
   beam(dock,gold,a,1.101,z,d*1.771,-.441,b*2.261,.095);
   dot(dock,cream,a,1.191,z,.43)
  }
  box(dock,ink,0,5.19,z,6.412,.369,.433);
  box(dock,gold,0,5.326,z,6.467,.127,.459);
  beam(dock,brass,-.984,4.136,z,-.984,5.273,z,.132);
  beam(dock,bronze,-.984,4.137,z,-.536,4.137,z,.083);
  // An inset lane marker leads to The Undersea without blocking the ramp.
  box(dock,brass,2.81,.034,b*2.238,1.665,.066,.156);
  for(let j=0;j<7;j++)box(dock,j%2?ink:gold,2.113+j*.237,.088,b*2.238,.155,.035,.156);
  for(const j of [-1,1])beam(dock,mint,3.375,.085,b*.391+j*.221,3.067,.085,b*.391,.082,.023)
 }
 const berth=pack(dock,0,0,55);
 for(let i=0;i<10;i++)mist.push(dot(dynamic,i%3?0x8dc6d1:0xb2e5da,0,0,0,.12));
 // Counterweight lift in front of the distant bell works. +Z faces
 // west here, toward the traveller coming off the main aqueduct.
 const east=group(),cage=group(),wheels=[],shaft=group();
 box(east,night,0,-.829,1.863,5.813,1.562,3.198);
 box(east,iron,0,-.182,1.921,5.942,.288,3.215);
 for(let i=0;i<7;i++)box(east,i%2?wood:bronze,0,-.006,.496+i*.398,5.217,.07,.356);
 for(const b of both){
  const x=b*2.64;
  for(const z of [-1.58,.539]){
   box(east,ink,x,-3.49,z,.518,18.328,.518);
   box(east,brass,x,-3.537,z+.275,.223,18.227,.076);
   for(const y of [-2.79,.13,.534,3.549,5.131])box(east,bronze,x,y,z,.696,.238,.674);
   for(let i=-3;i<=2;i++)box(east,gold,x,1.098+i*1.91,z+.324,.138,.138,.109)
  }
  for(let i=-3;i<=2;i++){
   const y=i*1.892-.464;
   beam(east,iron,x,y,-1.58,x,y+1.89,.539,.208);
   beam(east,iron,x,y,.539,x,y+1.89,-1.58,.208)
  }
  beam(east,gold,x,.774,.589,x,.774,2.349,.091);
  box(east,ink,x,.434,2.421,.173,1.011,.187);
  dot(east,cream,x,1.084,2.421,.198);
  for(let j=0;j<2;j++){
   const z=1.4*j+1;
   beam(east,cream,b*.291,.067,z-.141,b*.633,.067,z+.21,.105,.069)
  }
  const wheel=group();
  disc(wheel,ink,0,0,0,.877,.198);
  disc(wheel,brass,0,0,.133,.78,.112);
  disc(wheel,plum,0,0,.203,.641,.083);
  for(let j=0;j<4;j++)box(wheel,honey,0,0,.274,1.38,.096,.078).rotateZ(j*PI/4);
  disc(wheel,bronze,0,0,.36,.281,.188);
  disc(wheel,cream,0,0,.488,.126,.112);
  wheels.push(pack(wheel,0,0,0));
  const a=b*1.909;
  box(cage,iron,a,1.737,0,.199,3.331,2.327);
  beam(cage,brass,a,.057,1.173,a,3.344,-1.179,.186);
  beam(cage,gold,a,3.344,1.173,a,.057,-1.179,.186);
  box(cage,bronze,a,1.628,1.09,.238,3.351,.22);
  box(cage,cream,a,2.693,1.241,.106,.761,.071);
  box(shaft,iron,b*1.148,-.415,-1.008,.067,10.927,.083);
  box(shaft,bronze,b*2.393,-3.888,-.089,.081,16.7,.097)
 }
 box(cage,ink,0,.052,0,4.159,.209,2.725);
 box(cage,gold,0,.18,1.186,4.214,.096,.245);
 box(cage,ink,0,3.307,0,4.231,.292,2.599);
 box(cage,gold,0,3.44,0,4.247,.123,2.669);
 box(cage,plum,0,.703,-1.09,3.693,1.084,.163);
 box(cage,brass,0,1.291,-1.09,3.9,.094,.183);
 box(east,ink,0,5.224,-.629,5.983,.719,2.617);
 box(east,brass,0,5.367,-.451,6.068,.192,2.367);
 for(const b of both){
  beam(east,iron,b*2.511,4.955,.561,b*1.627,5.949,.568,.135);
  box(east,gold,b*1.612,5.878,0,.877,.126,1.899)
 }
 disc(east,bronze,0,5.113,.767,.693,.206);
 disc(east,gold,0,5.113,.924,.588,.156);
 disc(east,plum,0,5.113,1.05,.466,.127);
 paw(east,0,5.113,1.173,.427,cream);
 const head=pack(east,239,0,59),guide=pack(shaft,239,0,59),lift=pack(cage,239.837,0,59);
 for(const m of [head,guide,lift])m.rotation.y=-PI/2;
 for(let i=0;i<2;i++){const m=wheels[i];m.position.set(238.227,5.148,59+(i?1.833:-1.833));m.rotation.order='YXZ';m.rotation.y=-PI/2}
 // Emberdeep. A single bell framed by tiers of furnace windows, stacks and lava pipes.
 const works=group(),lights=[group(),group(),group()],smoke=group(),toll=group(),sparks=[];
 function stack(g,x,y,z,r,h){
  drum(g,wood,x,y+h*.5,z,r*1.16,h,.626);
  for(let j=0;j<3;j++)drum(g,j===2?ink:brass,x,y+h*(.13+j*.424),z,r*(1.161-j*.147),.307);
  drum(g,pink,x,y+h+.097,z,r*.711,.203);
  drum(g,gold,x,y+h+.21,z,r*.481,.128)
 }
 for(let i=-9;i<=9;i++){
  const u=i*4.71,z=-9+1.604*sin(i*1.896),h=7.1+4.414*sin(i*1.731)+3.212*cos(i*3.272);
  box(works,plum,u,(h-14)*.5,z,4.897,h+14,7.32);
  box(works,iron,u,h,z,4.984,.453,7.467);
  drum(works,steel,u,h+1.307,z,3.147,2.446,.127,6);
  stack(works,u+.974,h-1.294,z+2.683,.831,3.137+3.437*abs(sin(i*3.91)));
  for(let j=0;j<5;j++)for(let k=-1;k<=1;k++){
   if((j+k+i+12)%4===0)continue;
   box(lights[(i+j+9)%3],(k+j)%2?honey:gold,u+k*1.235,h-j*1.19-1.059,z+3.739,.396,.695,.168)
  }
 }
 for(const b of both){
  for(let n=0;n<5;n++){
   const x=b*(6.217+n*6.324),z=3.01+1.948*cos(n*4.883+b*.71);
   const h=5.566+2.576*sin(n*2.191)+1.163*b;
   box(works,night,x,(h-12)/2,z,6.701,h+12,5.575);
   box(works,iron,x,h-.276,z,6.919,.635,5.72);
   box(works,brass,x,h-.498,z,7.094,.173,5.868);
   for(let j=-1;j<=1;j++){
    const a=x+j*1.764,v=z+2.832;
    box(works,wood,a,h-3.762,v,1.364,5.539,.201);
    box(works,poppy,a,h-3.582,v+.161,.916,4.841,.18);
    box(lights[(n+j+1)%3],honey,a,h-4.073,v+.296,.644,3.765,.154);
    box(works,gold,a,h-5.196,v+.385,.35,1.499,.086);
    for(let m=0;m<3;m++)box(works,plum,a,h-1.992-1.391*m,v+.431,1.196,.221,.094)
   }
   if(n===0||n===3){
    drum(works,bronze,x,h+.593,z,3.032,1.06,.876);
    drum(works,teal,x,h+1.726,z,2.792,1.317,.315);
    drum(works,gold,x,h+2.467,z,.921,.414);
    jewel(works,cream,x,h+3.289,z,.507,.997,.507)
   }else{
    stack(works,x-1.119,h,z,1.264,6.242+n*.863);
    stack(works,x+1.117,h,z,.811,3.785+n*.664);
    for(let i=0;i<5;i++)dot(smoke,i%2?0x865474:0x6a4360,x-1.155+i*1.197,h+6.249+n*.863+i*1.332,z-1.206*i,.737+.413*i,1+i*.281,.989+.239*i)
   }
  }
  for(let j=0;j<2;j++){
   const y=1.417+j*1.564,z=9.85;
   for(let i=0;i<6;i++){
    const a=b*(3+i*3.396);
    beam(works,brass,a,y+sin(i*PI/6)*2,z,a+3.396*b,y+sin((i+1)*PI/6)*2,z,.297);
    beam(works,ink,a,y-1.561,z,a,y+sin(i*PI/6)*2,z,.192)
   }
  }
  for(let j=0;j<4;j++){
   const x=b*(5.95+j*4.186),z=9.858;
   drum(works,red,x,-3.192,z,.592,6.364);
   drum(works,honey,x,-2.514,z,.317,7.934);
   dot(works,cream,x,1.51,z,.461)
  }
 }
 box(works,night,0,-4.265,1.816,8.724,15.08,7.299);
 box(works,bronze,0,3.312,1.808,9.071,.541,7.766);
 box(works,gold,0,3.697,1.802,9.217,.229,7.858);
 for(const b of both){
  const x=3.444*b;
  box(works,wood,x,8.88,2.128,1.646,10.32,4.865);
  box(works,brass,x,8.913,4.712,1.239,10.316,.482);
  box(works,cream,x,8.808,4.994,.232,8.954,.104);
  for(const y of [4.397,5.271,11.899,12.638])box(works,iron,x,y,2.135,2.012,.416,6.218);
  beam(works,bronze,b*3.056,10.939,4.683,b*1.469,13.139,4.683,.568);
  stack(works,b*4.513,2.045,3.686,.532,8.826);
  box(works,brass,b*2.266,-1.196,5.838,.414,8.02,.787)
 }
 for(let i=-1;i<=1;i++)box(works,poppy,1.307*i,-1.178,5.663,.751,6.642,.313);
 box(works,iron,0,13.44,1.98,9.852,.937,7.853);
 box(works,brass,0,13.699,1.989,10.072,.324,7.949);
 drum(works,red,0,14.605,1.958,5.521,1.473,.803,8);
 drum(works,poppy,0,16.395,1.914,4.413,2.211,.233,8);
 drum(works,gold,0,17.624,1.867,1.246,.539);
 jewel(works,cream,0,18.836,1.878,.48,1.302,.48);
 box(works,wood,0,12.217,3.91,.312,1.928,.276);
 drum(toll,honey,0,-.992,0,.989,1.284,.279);
 drum(toll,brass,0,-2.582,0,1.472,2.072,.652);
 drum(toll,gold,0,-3.875,0,2.018,.914,.732);
 drum(toll,bronze,0,-4.317,0,2.232,.374);
 drum(toll,cream,0,-4.204,0,2.296,.124);
 dot(toll,cream,0,-4.684,0,.617);
 for(const [y,r] of [[-1.552,1.033],[-2.055,1.227],[-3.379,1.481]])drum(toll,gold,0,y,0,r,.18);
 disc(toll,bronze,0,-2.723,1.298,.726,.242);
 disc(toll,gold,0,-2.723,1.462,.545,.186);
 jewel(toll,white,0,-2.723,1.687,.316,.419,.14);
 const city=group(dynamic);city.position.set(258,0,59);city.rotation.y=-PI/2;
 pack(works,0,0,0,city);
 const plume=pack(smoke,0,0,0,city),bell=pack(toll,0,11.524,3.976,city);
 const windows=lights.map(g=>pack(g,0,0,0,city));
 for(let j=0;j<16;j++)sparks.push(jewel(city,j%3?gold:cream,0,0,0,.087));
 let seeker,skin;
 return (t,p,cam,film)=>{
  const {x,z}=cam.position,arrival=film?.page==='arrival',exit=film?.page==='gate',ride=film?.ride;
  const wins=roadWins(12);
  marker.visible=wins<9&&!film?.shot&&abs(x-(18+24*wins))<35;
  if(marker.visible){
   const u=18+24*wins;
   marker.position.set(u,0,road(u));marker.rotation.y=t*.881
  }
  for(const [i,o] of signals.entries()){
   const show=o.ref.visible&&!film?.shot&&abs(x-o.x)<41&&abs(z-o.z)<40;
   o.open.visible=show&&i<wins;o.closed.visible=show&&i>=wins
  }
  const west=arrival||!film?.shot&&x>1.25&&x<39&&abs(z-55)<40;
  berth.visible=west;
  for(const [i,m] of mist.entries()){
   m.visible=west;
   if(!west)continue;
   const k=(t*.372+i*.2641+.037)%1,b=i%2?1:-1;
   m.position.set(-1.6-k*.479,-1.2+k*5.65,55+b*(3.45+sin(t+i)*k*.767));
   m.scale.setScalar(.786*sin(PI*k)**2*(1+k))
  }
  car.visible=west||!!ride;
  if(car.visible){
   const u=arrival?ease(film.age/2.7):1,q=arrival?ease((film.age-2.81)/.89):1;
   const side=arrival&&film.bell===false||!arrival&&p.star.reply!=='map';
   lamps[0].visible=!side;lamps[1].visible=side;
   for(const [m,b] of sash)m.position.x=b*(.443+.787*q);
   for(const m of rollers)m.rotation.z=ride?ride.k*48:u*41.84;
   movingWire.visible=!!ride;
   car.rotation.order='YXZ';
   if(ride){
    if(!seeker||skin!==look()){
     if(seeker)car.remove(seeker);
     skin=look();seeker=window.GenPeople.makeHero(skin);seeker.scale.multiplyScalar(.96);
     seeker.rotation.y=PI;seeker.position.set(0,.638,.742);car.add(seeker)
    }
    seeker.userData.animate?.(t,0,t*4);
    car.position.set(ride.x,ride.y,ride.z);
    car.rotation.set(.057*sin(ride.k*tau),PI/2-ride.yaw,.024*sin(ride.k*PI),'YXZ')
   }else{
    car.position.set(-.535,.067+.028*sin(t*2.714),55-6.61*(1-u));
    car.rotation.set(.039*sin(t*3.17)*(1-u)+.011*sin(t*2.858),PI/2,0,'YXZ')
   }
   if(seeker)seeker.visible=!!ride;
   for(const [i,m] of ribbons.entries()){
    m.visible=!!ride;
    if(!ride)continue;
    const k=(ride.k*6.352+i*.7214)%1;
    m.position.set(-2.696-k*6.022,.56+1.927*sin(i*66.41)**2+k*.711,(i%2?1:-1)*(1.128+k*1.126));
    m.scale.set(.484*(1-k)+.03,.036,.061)
   }
  }
  const eastVisible=exit||!film?.shot&&x>182&&x<237.7&&abs(z-59)<45;
  head.visible=guide.visible=lift.visible=city.visible=eastVisible;
  for(const m of wheels)m.visible=eastVisible;
  if(eastVisible){
   const k=exit?ease((film.age-.46)/3.39):0;
   lift.position.y=-k*7.333;
   for(const [j,m] of wheels.entries())m.rotation.z=(j?1:-1)*k*9.384;
   plume.position.x=.737*sin(t*.658);
   bell.rotation.z=.184*sin(t*1.897);
   for(const [j,m] of windows.entries())m.visible=sin(t*1.097+j*2.33)>-.93;
   for(const [j,m] of sparks.entries()){
    m.visible=exit||x>215;
    if(!m.visible)continue;
    const f=(t*.112+j*.117)%1;
    m.position.set(16.888*sin(j*2.438)+sin(3.8*f+j)*1.271,-4+f*18,9.294+sin(j)*6.688);
    m.scale.setScalar(.153*sin(f*PI)+.061);m.scale.y*=2.041
   }
  }
 }
};
;

// rift-tracks.js
// The warm prints reappear on each side trail. Stamp silhouettes show through the cinders.
window.makeRiftTracks=function(base,{batch,dynamic,world,landmark}){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x281931,crimson=0x922033,coal=0x392d4a,mint=0x5effea,red=0xff5b39,lemon=0xffc139,pale=0xfff5bc,brass=0xdb7435;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const wild=[],finds=[];
 for(const {x,y:z} of riftTracks){
  const g=group(),b=group();
  disk(g,coal,0,.07,0,.514,.134);disk(g,red,0,.15,0,.403,.05);
  for(let i=0;i<6;i++){
   const a=i*PI/3,m=mesh(g,gem,i%2?brass:lemon,.263*sin(a),.228,.263*cos(a),.112,.27,.112);
   m.rotation.order='YXZ';m.rotation.y=a;m.rotation.x=.688
  }
  mesh(g,gem,pale,0,.29,0,.133,.321,.131);
  for(const [r,c,h] of [[.451,lemon,.081],[.391,ink,.106]])disk(b,c,0,0,0,r,h).rotation.x=PI*.5;
  dot(b,pale,0,-.098,.081,.194,.144,.078);
  for(let j=-1;j<=1;j++)dot(b,pale,j*.18,.173-.063*abs(j),.078,.072,.103,.06);
  wild.push({icon:asset(b,x,1.18,z),bed:asset(g,x,0,z)})
 }
 for(const item of cinderfallRift.caches){
  const g=group(),s=group();
  for(let j=0;j<3;j++)mesh(s,gem,[pale,red,lemon][j],.128*(j-1),.175*sin(j*3.91),0,.061,.182,.048);
  box(g,lemon,0,0,0,.587,.713,.122);box(g,crimson,0,0,.07,.502,.63,.033);
  for(const k of [-1,1])for(let i=-2;i<=2;i++){
   box(g,pale,k*.283,i*.15,0,.112,.075,.125);
   if(abs(i)<2)box(g,pale,i*.17,k*.36,0,.094,.089,.126)
  }
  dot(g,lemon,0,.041,.114,.145,.182,.05);box(g,pale,0,-.114,.104,.366,.055,.037);dot(g,pale,0,-.178,.093,.052);
  dot(g,pale,0,.211,.113,.05);box(g,red,0,.042,.177,.064,.126,.036);
  finds.push({item,token:asset(g,item.x,1,item.y),spark:asset(s,item.x,.456,item.y)})
 }
 const post=group(),{x,y:z}=world.post;
 disk(post,coal,0,.13,0,.431,.236);disk(post,brass,0,1.06,0,.108,1.86);
 for(const k of [-1,1]){
  box(post,ink,0,1.63,k*.081,1.23,1.02,.153);
  box(post,lemon,0,1.63,k*.17,1.119,.889,.06);
  box(post,pale,0,1.63,k*.22,.966,.715,.066);
  for(let i=0;i<3;i++)box(post,brass,-.087,1.775-i*.143,k*.26,.619-.108*i,.048,.021);
  dot(post,red,.217,1.394,k*.269,.1)
 }
 mesh(post,gem,mint,0,2.427,0,.147,.284,.157);
 landmark(post,x,z,1.23,.51,2.76);
 return (t,p,cam,film)=>{
  const gate=nextGate();
  wild.forEach(({icon,bed},i)=>{
   const pos=riftTracks[i];
   icon.visible=bed.visible=!film?.shot&&pos.x<gate&&abs(pos.x-cam.position.x)<32&&abs(pos.y-cam.position.z)<32;
   icon.position.y=1.18+.08*sin(i+t*2.97);icon.quaternion.copy(cam.quaternion)
  });
  for(const {item,token,spark} of finds){
   const d=distance(item,player),show=!film?.shot&&item.x<gate&&!p.roads.rift.found.includes(item.n)&&d>0&&d<28,
    known=d<=4||cinderfallRift.marked(item);
   token.visible=show&&known;spark.visible=show&&!known;
   if(!show)continue;
   const m=known?token:spark;
   m.position.y=(known?.99:.544)+.092*sin(t*3+item.n);m.quaternion.copy(cam.quaternion);
   if(known)m.rotateY(.437*sin(t*1.82));else m.scale.setScalar(.749+.258*sin(t*4.26+item.n))
  }
 }
};
;

// kiln-town.js
window.makeKilnTown=function(base,helper){
 'use strict';
 const {batch,dynamic,world}=helper;
 const footprints=[],occupied=new Set();
 function landmark(g,x,z,w,d,h){
  const node=helper.landmark(g,x,z,w,d,h);
  footprints.push({x,z,w,d,node});return node
 }
 const T=window.THREE,{sin,cos,abs,PI,min,max,floor,round,hypot,sqrt}=Math,tau=2*PI,both=[-1,1],updates=[];
 const ink=0x151831,ivory=0xfff3d2,white=0xfffefa,
  shade=0x50293a,wood=0x863d39,honey=0xef8743,gold=0xffbf32,sun=0xffed78,
  ice=0x83f4e7;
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
  updates.push((t,p,cam,film,world)=>{
   m.visible=(!owner||owner.visible)&&abs(x-cam.position.x)<42&&abs(z-cam.position.z)<42;
   if(m.visible)fn(m,t,p,film,world)
  });
  return m
 }
 const rose=0xc73267,blush=0xffd69d,pink=0xff5f97,navy=0x183657,blue=0x33749d,amethyst=0x815cb1,iris=0x8b96e9,opal=0xdedaff,
  aqua=0x4afffb,grape=0x552e6e,marine=0x147692;
 const sat=x=>min(1,max(0,x)),ease=x=>sat(x)**2*(3-2*sat(x));
 function star(g,x,y,z,r,c=gold){
  for(let i=0;i<5;i++){
   const a=i*tau/5;
   gem(g,c,x+.4*r*sin(a),y+.4*r*cos(a),z,r*.325,r*.66,r*.33).rotateZ(-a)
  }
  orb(g,sun,x,y,z+.07*r,.359*r)
 }
 function hoop(g,c,x,y,z,r,d=.068,b=1,n=24){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const ring=new T.Mesh(new T.TorusGeometry(r,d,5,n),mats.get(c));
  ring.position.set(x,y,z);ring.scale.y=b;g.add(ring);return ring
 }

 const {W,H,blocked}=world;
 const teal=0x128791,lagoon=0x48bfb2,pearl=0xeaffdf,turq=0x5aefcc,
  steel=0x6e8fae,clay=0xc75c42,fire=0xfe654d,peach=0xffa775,foam=0xcefef2;
 let seed=91617;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),choice=a=>a[floor(random()*a.length)];
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
 const lit=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
 const paint=new Map(),pieces=new Map();
 const sheet=()=>({v:[],c:[]});
 function tile(x,z){
  const id=floor(x/10)+128*floor(z/10);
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
 const plum=0x422342,wine=0x802938,copper=0xba4e29,amber=0xff9430,brass=0xffc44f,cream=0xfff39e,
  lava=0xff4b20,oak=0x7d3532,black=0x26162d,basalt=0x503659,rust=0xa83927,iron=0x18334c,
  sea=0x115269,water=0x18d8c4,frost=0x83ffe7,verdigris=0x12979b;
 const walk=(x,z)=>x>=0&&x<W&&z>=0&&z<H&&!blocked.has(x+','+z);
 // Preserve the original islands, bridge links and blocked footprints.
 const pads=[[51,20,63,30],[97,20,109,30],[69,13,91,19],[69,24,91,33],[51,36,62,44],[66,37,94,47],[97,33,108,40]];
 const links=[[42,26,51,28],[44,39,51,41],[62,26,69,28],[91,26,98,28],[71,20,73,23],[87,20,89,23],[71,34,73,36],[87,34,89,36],[79,34,81,36],[56,31,58,35],[102,31,104,33],[62,40,65,42],[94,37,98,39],[108,26,117,28],[109,36,116,38]];
 for(const s of both){
  for(const [x,z,u,v] of [[2,8,17,25],[20,9,25,28],[29,8,44,24],[2,29,18,46],[26,29,43,47],[37,22,44,33]])pads.push(s<0?[x,z,u,v]:[160-u,z,160-x,v]);
  for(const [x,z,u,v] of [[17,17,20,19],[25,14,29,16],[25,22,29,24],[5,25,7,29],[18,40,26,42],[18,33,26,35],[32,24,34,29]])links.push(s<0?[x,z,u,v]:[160-u,z,160-x,v])
 }
 const field=new Uint8Array(W*H);
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const k=W*z+x;
  if(walk(x,z))field[k]=1;
  else if(pads.some(([a,b,u,v])=>x>=a&&x<=u&&z>=b&&z<=v&&min(x-a,u-x)+min(z-b,v-z)>=2))field[k]=2;
  if(field[k]===1&&links.some(([a,b,u,v])=>x>=a&&x<=u&&z>=b&&z<=v))field[k]=3
 }
 const road=(x,z)=>{
  const i=min(x,160-x);
  return i<44?i>=26&&(abs(z-41)<2||abs(i-39)<2||abs(z-15)<2||abs(i-34)<2&&z>=36)||i<=18&&(abs(z-18)<2||abs(i-6)<2||abs(z-41)<2||abs(i-12)<2&&z>=32)||abs(i-22)<2:
    i<=63?abs(z-27)<2||abs(i-57)<2||abs(z-(x<80?41:37))<2:abs(x-80)<2||abs(z-17)<2||abs(z-31)<2||abs(i-72)<2||abs(z-41)<2
 };
 function plate(m,x,z,w,d,h,c){quad(m,c,[x-w,h,z-d],[x-w,h,z+d],[x+w,h,z+d],[x+w,h,z-d])}
 for(let z=0;z<H;z++)for(let x=0;x<W;x++){
  const f=field[z*W+x];if(!f)continue;
  const m=tile(x,z),main=road(x,z),cold=x<48;
  const col=choice(f===3?[0x3e344e,0x553754]:main?(cold?[0x60b4b1,0x6dc4b9,0x68bbaf]:[0xbf7463,0xc87c62,0xcd815f]):[0x75506a,0x654464,0x754f66]);
  plate(m,x,z,.5,.5,-.008,plum);plate(m,x,z,.483,.483,.005,col);
  if((x+z)%5===0||f===3)plate(m,x+.362,z+.36,.041,.041,.011,main?sun:honey);
  for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const pt=(d,y,n=0)=>[x+u*(.5-n)+v*d,y,z+v*(.5-n)-u*d];
   if(field[(z+v)*W+x+u]){
    if(f!==3&&main&&!road(x+u,z+v))quad(m,cold?turq:brass,pt(-.5,.018),pt(-.5,.018,.066),pt(.5,.018,.066),pt(.5,.018));
    continue
   }
   for(const [hi,lo,c] of [[.059,-.111,honey],[-.11,-.43,iron],[-.43,-.57,cold?water:amber],[-.57,-1.21,basalt],[-1.21,-1.4,oak]]){
    quad(m,c,pt(-.5,hi),pt(.5,hi),pt(.5,lo),pt(-.5,lo))
   }
   quad(m,f===3?brass:copper,pt(-.5,.06),pt(.5,.06),pt(.5,.06,.15),pt(-.5,.06,.15));
   if(f===3)quad(m,cold?water:amber,pt(-.5,.014,.27),pt(.5,.014,.27),pt(.5,.014,.363),pt(-.5,.014,.363));
   if((x+z)%4===0){
    const a=x+u*.17,b=z+v*.17;
    rod(m,black,a,-5,b,.412,3.92,.322,6);rod(m,copper,a,-2.04,b,.45,.28,.45,6)
   }
  }
 }
 function rosette(x,z,r){
  const m=tile(x,z);
  for(const [i,c] of [iron,brass,wine,ink,sea].entries())disk(m,c,x,.024+i*.003,z,r*(1-i*.046),r*(1-i*.046),32);
  for(let j=0;j<12;j++){
   const a=j*tau/12,k=j%3?.491:.774;
   const p=(u,v)=>[x+r*(sin(a)*u+cos(a)*v),.044,z+r*(cos(a)*u-sin(a)*v)];
   tri(m,water,p(.1,0),p(.211,.083),p(k,0));tri(m,frost,p(.1,0),p(k,0),p(.211,-.083))
  }
  disk(m,brass,x,.047,z,r*.216,r*.216,16);disk(m,lava,x,.05,z,r*.158,r*.158,12)
 }
 rosette(80,42.52,3.77);rosette(33,43,2.35);rosette(127,43,2.35);
 // A rift in the seabed admits daylight. The western rim holds the glass
 // furnaces and an aqueduct, the eastern rim the hot cable works.
 const skySheet=sheet();
 const rim=(a,y,r=61)=>[r*sin(a),y,r*cos(a)];
 const ys=[-90,-18,-6,-2,1,4,7,11,17,24,110];
 for(let j=0;j<48;j++){
  const a=tau*j/48,b=tau*(j+1)/48;
  const colors=[0x6f263b,0xaf3438,0xdd4a35,0xfc8341,0xffb468,0xffdc89,0xe28a67,0xb95361,0x7b3d63,0x392044];
  const y=(k,u)=>ys[k]+.64*cos(4*u)+.29*sin(13*u);
  for(let k=0;k<colors.length;k++)quad(skySheet,colors[k],rim(a,y(k,a)),rim(b,y(k,b)),rim(b,y(k+1,b)),rim(a,y(k+1,a)));
  const h=4.8+7*random(),d=35+7*random();
  const p=(k,y)=>rim(a+k*(b-a),y,d);
  quad(skySheet,choice([0x703349,0x5b314a,0x602c45]),p(-.08,59),p(1.18,59),p(.94,h),p(0,h+1));
  tri(skySheet,0x3a1c39,p(.2,h+3),p(.65,h+3),p(.41,h-random()*2));
  for(let i=0;i<4;i++){
   const x=random(),k=.1+.25*random(),v=-2.8+random()*4;
   quad(skySheet,0x4b3049,p(x,-18),p(x+k,-18),p(x+k,v),p(x,v))
  }
 }
 const sky=shape([skySheet],true);sky.material=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,fog:false});dynamic.add(sky);
 const falls=[],vents=[];
 const facies=[0x872136,0xb62029,0xc4282a,0xe63224,0xf04623,0xfc6923,0xff981e,0xffb22f];
 const tone=(x,z)=>facies[floor(3.94+1.91*sin(z*.82+x*.51)+1.17*cos(x*1.34-z*.43)+.82*sin(x*.27+z*1.71))];
 for(let x=-24;x<188;x+=2.5)for(let z=-22;z<77;z+=2.5){
  const m=tile(x,z),h=-4.68;
  tri(m,tone(x,z),[x,h,z],[x,h,z+2.5],[x+2.5,h,z+2.5]);
  tri(m,tone(x+1.3,z),[x,h,z],[x+2.5,h,z+2.5],[x+2.5,h,z]);
  if(random()>.29)continue;
  disk(m,amber,x,h+.034,z,1,.34);mound(m,black,x,h,z,.73,.74+random(),.258,5,.17)
 }
 // Separate the southern skyline from the lake so arrival cameras can
 // pass over the low rim on portrait and shallow landscape displays.
 const south=sheet();
 for(const sign of both){
  for(let x=-10;x<176;x+=1.4+random()*2.7){
   const z=26+sign*(38+random()*8),h=2.1+8.12*random(),w=1.85+random()*1.66;
   const m=sign<0?tile(x,z):x>79&&x<149?sheet():south;
   rod(m,choice([plum,basalt,black]),x,-5,z,w,h+5,w*.856,6);
   rod(m,choice([oak,copper,basalt]),x,h-.48,z,.9*w,.25,.9*w,6);
   if(random()<.31){
    const y=h+2.2+random()*6.33;
    rod(m,iron,x,h,z,.756,y-h,.636,8);rod(m,copper,x,y-.53,z,.895,.36,.876,8);
    rod(m,amber,x,y-.21,z,.836,.136,.838,8);
    vents.push({x,y,z})
   }
  }
  for(const i of [1,19,27,45,69]){
   const x=sign<0?i:160-i,z=-4.1+1.61*sin(i),h=6+5*random(),m=tile(x,z);
   const wet=(sign<0)===(i===19||i===45),pal=wet?[teal,lagoon,water,frost]:[fire,amber,brass,cream];
   rod(m,black,x,-5,z-2,2.48,h+5,2.148,8);
   for(let j=-6;j<6;j++){
    const a=x+j*.249,b=a+.253,v=z+.145*cos(j*2);
    quad(m,pal[(j+6)%4],[a,h,v],[b,h,v],[b,-4.6,v+.594],[a,-4.6,v+.594])
   }
   girder(m,[x-1.94,h+.16,z+.064],[x+1.94,h+.16,z+.064],.227,iron,brass);
   falls.push({x,y:h,z,wet})
  }
 }
 function stepped(g,w,d,z){
  for(let i=0;i<3;i++){
   box(g,i===1?amber:iron,0,.113+.186*i,z-i*.18,w-i*.29,.222,d-i*.319)
  }
 }
 function dome(g,x,y,z,r,c,h){
  for(const [level,a,b] of [[0,1,.652],[.333,.708,.5],[.666,.377,.17]]){
   const o=tube(g,c,x,y+h*(level+.166),z,r*a,h*.335,b,12);
   o.scale.z*=.72;
   tube(g,brass,x,y+h*level,z,r*a+.041,.101,1,12).scale.z*=.72
  }
  gem(g,sun,x,y+h+.29,z,.186,.47,.186)
 }
 function gear(r,c=amber){
  const g=group();
  disc(g,black,0,0,0,r*.94,r*.12);disc(g,c,0,0,r*.078,r*.88,r*.085);disc(g,navy,0,0,r*.127,r*.707,r*.04);
  for(let j=0;j<12;j++){
   const a=j*PI/6;
   box(g,c,r*.935*sin(a),r*.935*cos(a),0,r*.218,r*.252,r*.154).rotateZ(-a);
   if(j%2===0)box(g,brass,.4*r*sin(a),.4*r*cos(a),r*.16,.107*r,.69*r,.074*r).rotateZ(-a)
  }
  disc(g,c,0,0,.202*r,.26*r,.129*r);disc(g,cream,0,0,.271*r,.093*r,.072*r);return g
 }
 function rotor(x,y,z,r,owner,rate){
  animate(gear(r),x,y,z,owner,(m,t)=>m.rotation.z=rate*t)
 }
 function lamp(g,x,y,z,col){
  tube(g,iron,x,y,z,.163,.72);
  tube(g,col,x,y,z,.23,.53);
  for(const a of both)tube(g,brass,x,y+.287*a,z,.254,.123);
  tube(g,oak,x,y+.45,z,.289,.275,.071)
 }
 function belfry(x,z,large,tint){
  const g=group(),k=large?1:.794;
  stepped(g,6.75,4.46,0);
  for(const s of both){
   const u=2.7*s;
   box(g,iron,u,3.94,0,.64,7.27,.812);
   box(g,tint,u,3.93,.42,.169,6.76,.097);
   for(let j=0;j<5;j++){
    const y=1.14+j*1.434;
    box(g,copper,u,y,0,.85,.36,.96);
    box(g,brass,u,y+.152,0,.875,.115,.985);
    disc(g,sun,u,y,.53,.102)
   }
   beam(g,amber,u,5.381,.427,s*1.62,6.94,.427,.216);
   lamp(g,u+s*.309,4.18,.571,sun);
   box(g,wine,u,.64,0,.948,.8,1.282)
  }
  box(g,sea,0,7.13,0,6.59,.647,1.03);
  for(const s of both)box(g,amber,0,7.125+s*.29,0,6.679,.11,1.113);
  if(large)dome(g,0,7.551,0,3.43,verdigris,1.98);
  else for(const s of both)gem(g,tint,s*2.721,7.972,0,.265,.59,.265);
  disc(g,amber,0,7.037,.61,.557,.216);disc(g,ink,0,7.037,.747,.414,.117);gem(g,frost,0,7.037,.83,.226,.363,.226);
  g.scale.setScalar(k);
  const own=landmark(g,x,z,6.87*k,4.5*k,large?10:6.86);
  const bell=group();
  // Continuous flared casting. The raised bands are separate so the waist
  // catches a warm highlight all the way round when it swings on the pin.
  const profile=[[.1,.149],[.421,.343],[.62,.827],[.983,1.194],[1.4,1.329],[2.46,1.426],[3.01,1.586],[3.53,1.974],[3.678,2.02]];
  for(let i=1;i<profile.length;i++){
   const [a,r]=profile[i-1],[b,w]=profile[i];
   tube(bell,large?0xe97825:copper,0,-(a+b)/2,0,w,b-a,r/w,20)
  }
  for(const [i,r] of [[.637,.979],[1.291,1.377],[2.86,1.593],[3.095,1.719],[3.575,2.077]]){
   tube(bell,wine,0,-i,0,r,.181,1,20);
   tube(bell,brass,0,.051-i,0,r+.014,.094,1,20)
  }
  tube(bell,black,0,-3.698,0,1.808,.08,1,20);
  disc(bell,brass,0,-2.098,1.369,.611,.156);disc(bell,iron,0,-2.098,1.46,.511,.073);
  for(let i=-1;i<=1;i++)gem(bell,tint,i*.213,-2.098,1.537,.074,i?.189:.371,.103);
  const active=f=>large&&f?.kind==='bellWake';
  const sway=(t,p,f,lag=0)=>{
   if(!active(f))return large?(p.rung?.057:0)*sin(t*2.03):.117*sin(x+t*1.21);
   const u=max(0,f.age-1.04-lag);
   return .297*sin(PI*u/.59)*min(1,u/.211)*Math.exp(-max(0,u-1.894)/.79)
  };
  animate(bell,x,6.925*k,z,own,(m,t,p,f)=>{m.scale.setScalar(k);m.rotation.z=sway(t,p,f)});
  const clapper=group();
  tube(clapper,oak,0,.451,0,.082,.948);gem(clapper,frost,0,0,0,.521,.61,.487);gem(clapper,white,0,.091,.375,.151,.21,.149);
  for(const s of both)tube(clapper,gold,0,.212*s,0,.406,.065);
  animate(clapper,x,2.37*k,z,own,(m,t,p,f)=>{
   m.visible=!large||p.rung||active(f);
   if(!m.visible)return;
   const rise=active(f)?ease(f.age/1.12):1,turn=sway(t,p,f),counter=-sway(t,p,f,.094)*1.77;
   m.scale.setScalar(k);m.rotation.z=turn+counter;
   m.position.set(x+k*(3.67*sin(turn)+.868*sin(turn+counter)),k*(6.925-3.67*cos(turn)-.868*cos(turn+counter)-1.047*(1-rise)),z)
  });
  if(!large)return;
  for(let i=0;i<4;i++){
   const g=group();hoop(g,i===3?frost:cream,0,0,0,1,i===3?.037:.019,1,32);
   animate(g,x,3.112,z+1.944,own,(m,t,p,f)=>{
    const a=active(f)?(f.age-1.1-.59*i)/1.58:-1;
    m.visible=a>=0&&a<1;if(m.visible)m.scale.setScalar(.334+5.93*a)
   })
  }
 }
 belfry(80,26.76,true,water);belfry(33,10.12,false,frost);belfry(127,10.12,false,amber);
 // Twin cooling horns. The live tanks fill to scale as each pour completes.
 for(const s of both){
  const x=80+s*23,z=21.32,g=group(),side=s<0?'west':'east',cooled=p=>p.cooled.includes(side);
  const m=tile(x,17);
  for(const [r,y,c] of [[6.28,-1.1,iron],[6.09,-1.04,amber],[5.88,-.99,teal],[5.66,-.927,lagoon]])disk(m,c,x,y,17,r,r*.72,18);
  stepped(g,6.862,4.016,0);
  const horn=[[.55,1.931],[2.21,1.452],[4.42,1.307],[6.42,1.442],[7.705,1.922]];
  for(let j=1;j<horn.length;j++){
   const [a,r]=horn[j-1],[b,w]=horn[j];
   tube(g,verdigris,0,(a+b)/2,-.212,r,b-a,w/r,16);
   tube(g,amber,0,b,-.212,w+.13,.203,1,16);
   for(let i=0;i<12;i++){
    const angle=i*PI/6,dx=sin(angle),dz=cos(angle);
    beam(g,gold,dx*r,a,dz*r-.212,dx*w,b,dz*w-.212,.091)
   }
  }
  tube(g,ink,0,7.93,-.212,2.024,.237,1,16);
  for(const k of both){
   const u=k*2.648;
   tube(g,sea,u,3.488,0,.473,6.068);
   for(let j=0;j<6;j++)tube(g,copper,u,.82+1.128*j,0,.555,.18);
   box(g,frost,u,3.533,.473,.119,4.674,.069);
   tube(g,brass,u,6.63,0,.541,.24);tube(g,iron,u,6.79,0,.418,.16);
   beam(g,copper,u,6.368,0,k*1.45,6.368,0,.271)
  }
  disc(g,amber,0,4.18,1.22,1.732,.435);disc(g,iron,0,4.18,1.447,1.559,.147);
  for(let i=-5;i<=5;i++)box(g,cream,1.315*sin(i*.321),4.18+1.315*cos(i*.321),1.551,.099,i%2?.169:.267,.083).rotateZ(-i*.321);
  const own=landmark(g,x,z,6.93,4.07,8.43);
  for(const cold of [false,true]){
   const fire=group(),c=cold?frost:amber;
   tube(fire,c,0,8.069,-.212,1.781,.085,1,16);
   if(cold){
    gem(fire,water,0,4.17,1.602,.74,1.059,.163);
    for(const [u,v,w,a] of [[-.435,4.17,-.146,3.828],[-.146,3.828,.522,4.534]])beam(fire,white,u,v,1.782,w,a,1.782,.133)
   }
   animate(fire,x,0,z,own,(o,t,p)=>o.visible=cooled(p)===cold)
  }
  const needle=group();
  gem(needle,lava,0,.554,0,.124,.74,.082);disc(needle,cream,0,0,.088,.196);
  animate(needle,x,4.18,z+1.658,own,(o,t,p,f)=>{
   o.visible=!cooled(p);o.rotation.z=p.supply.includes(side)?-.85-.14*sin(3*t):1.434
  });
  for(let j=0;j<3;j++){
   const u=x+(j-1)*.998;
   const post=group();box(post,black,0,0,0,.847,1.57,.496);box(post,gold,0,.84,0,.917,.18,.541);
   animate(post,u,1.486,z+1.719,own,()=>{});
   const f=group();box(f,water,0,.5,0,.697,1,.094);box(f,ice,0,1,0,.704,.031,.105);
   animate(f,u,.772,z+2.01,own,(o,t,p,d)=>{
    const cap=(s<0?[8,5,3]:[10,7,3])[j],fraction=d?.kind==='quench'&&d.side===side?d.levels[j]/cap:cooled(p)?.719:p.supply.includes(side)&&j===0?1:0;
    o.scale.y=1.417*max(.02,fraction)
   })
  }
  const flag=group();
  box(flag,sea,0,1.04,0,.22,2.08,.22);
  box(flag,brass,0,2.33,0,1.438,1.587,.199);
  box(flag,ink,0,2.33,.119,1.303,1.436,.108);
  const glyph=s<0?['10001','10001','10101','10101','01010']:['11111','10000','11110','10000','11111'];
  for(let u=0;u<5;u++)for(let v=0;v<5;v++)if(glyph[v][u]==='1')box(flag,cream,(u-2)*.207,2.33-(v-2)*.222,.18,.211,.231,.044);
  const sign=landmark(flag,x+s*4,23,1.47,.379,3.131);
  updates.push((t,p,c,f)=>{if(f?.kind==='quench'&&f.side===side)sign.visible=true});
  vents.push({x,y:8.085,z,side})
 }
 // The latch responds to the bell. Opening the two half-discs reveals the
 // Crucible's heated corridor, including the lit brass floor below its arch.
 {
  const x=80,z=12.61,g=group();
  box(g,plum,0,3.05,-.15,12.62,6.19,4.27);
  box(g,iron,0,6.124,0,12.91,.442,4.475);
  dome(g,0,6.332,0,3.797,teal,2.61);
  disc(g,brass,0,3.939,2.069,3.08,.282);
  disc(g,rust,0,3.939,2.274,2.769,.207);
  box(g,rust,0,2,2.311,5.53,4,.105);
  for(let i=0;i<4;i++){
   const c=[wine,fire,amber,sun][i],h=4.06-.42*i,w=2.51-.42*i;
   disc(g,c,0,h,2.39+.062*i,w,.076);
   box(g,c,0,h/2,2.391+.062*i,w*2,h,.078)
  }
  for(let i=0;i<17;i++)disc(g,cream,2.923*cos(i*PI/16),3.938+2.923*sin(i*PI/16),2.31,.104);
  for(const s of both){
   const a=5.067*s;
   tube(g,sea,a,3.533,.361,1.23,7.119);
   tube(g,copper,a,7.54,.361,.832,1.41,.729);
   tube(g,brass,a,8.326,.361,.979,.18);
   vents.push({x:x+a,y:8.45,z:z+.361});
   box(g,black,a,3.554,1.59,1.033,4.52,.22);
   for(let j=0;j<7;j++)box(g,j%2?gold:fire,a,1.826+j*.556,1.733,.754,.241,.12);
   box(g,teal,s*3.44,3.01,2.24,1.213,6.279,1.139);
   for(const h of [.47,4.96,5.887])box(g,amber,s*3.44,h,2.24,1.443,.323,1.297);
   lamp(g,s*3.44,3.59,2.83,cream)
  }
  const own=landmark(g,x,z,12.97,5.63,9.81);
  for(const s of both){
   const door=group();
   box(door,iron,s*1.385,2.105,0,2.764,4.201,.207);
   for(let i=0;i<7;i++){
    const u=(i+.5)*.398,h=4.065+sqrt(max(0,2.81**2-u*u));
    box(door,i%2?ink:sea,s*u,h/2,.062,.376,h,.126)
   }
   for(const y of [1,4.132])box(door,amber,s*1.385,y,.156,2.772,.261,.172);
   gem(door,frost,s*.59,2.693,.221,.517,.934,.218);
   animate(door,x,0,z+2.784,own,(m,t,p)=>m.position.x=x+(p.rung?s*2.74:0))
  }
 }
 {
  const x=91,z=42,g=group(),cabin=group();
  stepped(g,6.59,4.81,0);
  for(const s of both){
   const a=s*2.825;
   box(g,sea,a,4.282,0,.507,8.573,.902);
   for(let i=0;i<7;i++)box(g,amber,a,1+i*1.053,0,.609,.241,1.017);
   box(g,black,a*.693,5.291,0,.148,5.912,.194);
   box(cabin,iron,s*2.255,1.945,.962,.262,3.82,.306);
   lamp(cabin,s*2.259,2.821,1.148,sun)
  }
  box(g,iron,0,8.088,0,6.48,.732,.892);box(g,brass,0,8.433,0,6.591,.139,.963);
  const own=landmark(g,x,z,6.68,4.76,9.12);
  box(cabin,iron,0,.185,0,4.874,.397,2.487);
  box(cabin,copper,0,.339,0,4.931,.128,2.589);
  box(cabin,black,0,1.946,-1.116,4.431,3.649,.19);
  for(let i=-2;i<=2;i++){
   box(cabin,i===0?frost:amber,i*.802,2.224,-.991,.571,1.542,.119);
   box(cabin,iron,i*.802,2.405,-.897,.626,.093,.109)
  }
  box(cabin,wine,0,3.754,0,4.938,.397,2.493);
  box(cabin,brass,0,3.576,0,5.051,.133,2.613);
  dome(cabin,0,4.01,0,1.929,copper,1.162);
  const offset=f=>f?.kind==='riftLift'?2.187*(1-ease(f.age/3.8)):0;
  for(const i of [-1,0,1])animate(gear(.669),x+i*2.551,8.025,z+.62,own,(m,t,p,f)=>m.rotation.z=(i||1)*offset(f)*1.75);
  animate(cabin,x,.561,z,own,(m,t,p,f)=>m.position.y=.561+offset(f))
 }
 for(const east of [false,true]){
  const x=east?148:12,z=15.64,g=group(),tint=east?amber:water;
  stepped(g,6.741,3.37,0);
  box(g,black,0,2.287,-.149,6.028,4.025,2.59);
  for(const s of both){
   box(g,sea,s*2.68,2.222,1.202,.641,4.141,.651);
   lamp(g,s*2.68,3.325,1.642,sun);
   for(const y of [.724,1.156,4.061])box(g,brass,s*2.68,y,1.182,.848,.176,.869)
  }
  box(g,copper,0,4.294,-.154,6.705,.338,3.28);
  box(g,brass,0,4.483,-.154,6.835,.118,3.41);
  for(let j=-5;j<=5;j++)box(g,j%2?amber:tint,.539*j,4.027,1.558,.522,.345,.493).rotateX(.31);
  box(g,teal,0,1.067,1.287,4.441,.751,.258);
  box(g,brass,0,1.498,1.34,4.661,.121,.331);
  if(east){
   for(let j=0;j<3;j++)box(g,j===1?lava:amber,0,2.224+.322*j,1.208,3.659,.135,.148)
  }else{
   for(let i=-1;i<=1;i++){
    const r=i?.599:1.076;
    disc(g,gold,1.693*i,2.676,1.273,r,.202);
    disc(g,sea,1.693*i,2.676,1.399,r*.914,.133);
    orb(g,water,1.693*i,2.676,1.51,r*.801,r*.801,r*.355);
    orb(g,white,1.693*i-.28*r,2.676+.29*r,1.84,.168*r,.127*r,.044*r)
   }
  }
  const own=landmark(g,x,z,6.893,3.943,4.992);
  const wheel=group();
  if(east){
   for(const s of both)rotor(x+s*1.309,2.628,z+1.478,.924,own,.66);
   rotor(x,2.628,z+1.521,.459,own,-1.322)
  }else{
   for(let i=0;i<6;i++)gem(wheel,frost,.937*sin(i*PI/3),.937*cos(i*PI/3),0,.061,.136,.071).rotateZ(-i*PI/3);
   animate(wheel,x,2.676,z+1.651,own,(m,t)=>m.rotation.z=t*.47)
  }
  const light=group();for(let i=-3;i<=3;i++)box(light,frost,.527*i,1.067,0,.282,.117,.107);
  animate(light,x,0,z+1.444,own,(m,t,p)=>m.visible=p.supply.includes(east?'east':'west'))
 }
 for(const east of [false,true]){
  const x=east?126:34,z=33.53,g=group();
  stepped(g,6.86,4.29,0);
  for(const s of both){
   tube(g,sea,2.753*s,2.244,0,.229,3.826);
   gem(g,east?amber:frost,s*2.753,4.607,0,.317,.612,.317);
   for(let i=0;i<5;i++)tube(g,copper,s*2.753,.682+.83*i,0,.302,.157)
  }
  if(east){
   box(g,iron,1.907,2.78,0,.362,4.696,.467);
   box(g,brass,.754,5.068,0,3.087,.253,.437);
   box(g,basalt,0,.995,0,1.166,1.135,.824);
   box(g,opal,0,1.412,0,2.166,.361,1.017);
   box(g,amber,0,1.664,0,1.882,.133,.942)
  }else{
   tube(g,brass,0,1.531,0,.277,2.329);
   for(const s of both){
    beam(g,gold,0,2.224,0,s*.94,3.031,0,.405);
    tube(g,gold,s*.94,4.061,0,.218,2.231);
    for(let i=0;i<2;i++)tube(g,teal,s*.94,4.321+i*.711,0,.275,.183)
   }
   disc(g,iron,0,2.311,.177,.481);gem(g,frost,0,2.311,.268,.235,.331,.128)
  }
  const own=landmark(g,x,z,6.97,4.41,5.556);
  if(east){
   const hammer=group();
   box(hammer,copper,-.941,0,0,1.965,.208,.193);box(hammer,ink,-1.907,0,0,.885,1.208,.716);
   for(const y of [-.496,.496])box(hammer,gold,-1.907,y,0,.992,.206,.837);
   animate(hammer,x+1.907,3.091,z+.329,own,(m,t,p,f)=>{
    const test=f?.n===3;
    m.rotation.z=test&&f.page==='entry'?.351-1.086*ease(f.age/.493):test?-.206*min(2,f.notes?.length||0):.029*sin(t*2)
   });
   animate(gear(.588),x+1.907,3.089,z+.614,own,(m,t,p,f)=>m.rotation.z=f?.n===3?-(f.notes?.length||0)*PI/4:t*.68)
  }else{
   for(let i=1;i<=5;i++){
    const j=group();box(j,i===4?gold:water,0,0,0,.387,.246,.287);
    animate(j,x,2.794+i*.429,z,own,(m,t,p,f)=>{
     const pitch=f?.n===2?f.pitch:p.tuning.includes('west')?4:1;
     m.scale.x=pitch===i?2.87:1;m.visible=i===4||pitch>=i
    })
   }
  }
 }
 function terrace(x,z,tint,inn=false,stall=false){
  const g=group(),r=inn?2.246:1.938,d=inn?1.582:1.321;
  box(g,plum,0,1.329,0,2*r,2.537,2*d);
  box(g,tint,0,.314,0,2*r+.047,.481,2*d+.055);
  box(g,brass,0,.54,0,2*r+.1,.078,2*d+.1);
  for(const s of both){
   box(g,rust,s*r*.96,1.35,d+.024,.248,2.693,.216);
   box(g,steel,s*r*.648,1.408,d+.049,.792,1.26,.109);
   box(g,amber,s*r*.648,1.408,d+.117,.673,1.091,.064);
   box(g,sun,s*r*.648,1.594,d+.152,.661,.721,.062);
   box(g,oak,s*r*.648,1.408,d+.193,.079,1.177,.031);
   box(g,oak,s*r*.648,1.47,d+.193,.708,.081,.031)
  }
  box(g,black,0,1,d+.063,1.119,2,.144);box(g,wood,0,.966,d+.15,.971,1.89,.072);
  box(g,amber,0,1.484,d+.212,.562,.568,.074);gem(g,brass,.232,.62,d+.222,.075,.111,.093);
  dome(g,0,2.699,0,r+.13,tint,1.315);
  box(g,amber,0,2.617,0,2*r+.274,.186,2*d+.166);
  tube(g,iron,r*.651,3.102,-.626,.281,2.359);
  tube(g,copper,r*.651,4.18,-.626,.354,.286);
  vents.push({x:x+r*.651,y:4.213,z:z-.626});
  if(inn){
   disc(g,brass,0,3.102,d+.094,.846,.192);
   disc(g,teal,0,3.102,d+.244,.73,.152);
   box(g,white,0,3.102,d+.35,.287,1.131,.12);
   box(g,white,0,3.102,d+.35,1.131,.287,.12)
  }
  if(stall||inn)for(let i=-4;i<=4;i++)box(g,i%2?cream:rust,i*.43,2.349,d+.234,.429,.077,.798).rotateX(.466);
  landmark(g,x,z,2*r+.337,2*d+.818,4.623)
 }
 for(const [x,z,c] of [[60,37,teal],[69,38,oak],[86,37,teal],[106,33,oak]])terrace(x,z,c);
 for(const s of both){
  const X=x=>s<0?x:160-x;
  const tint=s<0?teal:rust,trim=s<0?water:amber;
  terrace(X(10),37.7,tint,true);
  terrace(X(s<0?12:13),30,tint,false,true);
  terrace(X(39),18,tint);terrace(X(34),20,s<0?copper:teal);
  for(const [a,b] of [[6,13],[16,39],[41,33]]){
   const g=group();
   for(const k of both)box(g,oak,k*1.218,1.283,0,.129,2.525,.148);
   box(g,tint,0,.609,0,2.697,1.148,1.24);
   box(g,brass,0,1.182,0,2.738,.151,1.271);
   for(let i=-3;i<=3;i++){
    box(g,i%2?cream:tint,i*.401,2.494,0,.397,.18,1.565).rotateX(.244);
    gem(g,i%2?frost:amber,i*.353,1.497,0,.141,.314,.141)
   }
   landmark(g,X(a),b-1.473,2.86,1.81,2.949)
  }
  const x=X(14),z=22,g=group();
  tube(g,sea,0,2.611,0,.426,5.17);
  for(const h of [.383,1.629,4.711])tube(g,copper,0,h,0,.52,.218);
  box(g,tint,-1.438*s,5.172,0,4.48,.444,.487);
  beam(g,amber,0,2.397,0,-s*2.21,5.128,0,.174);
  const own=landmark(g,x,z,4.959,1.826,5.489);
  rotor(x,1.55,z+.57,1.032,own,.85*s);
  const sling=group();
  tube(sling,iron,0,1.304,0,.034,2.392);
  gem(sling,trim,0,0,0,.371,.61,.368);tube(sling,copper,0,.033,0,.396,.102);
  animate(sling,x-3.27*s,3.16,z,own,(o,t)=>o.position.y=3.11+.312*sin(t*1.747));
  // A pair of waterwheels feeds the outer workshops from under the bridge.
  const wheel=gear(1.99,tint);
  for(let i=0;i<12;i++){
   const a=i*PI/6;
   box(wheel,amber,1.952*sin(a),1.952*cos(a),0,.654,.175,1.183).rotateZ(-a)
  }
  animate(wheel,X(22),-.358,37.7,null,(o,t)=>o.rotation.z=.77*s*t);
  for(const [i,j] of [[8,12],[3,20],[9,22],[10,22],[23,17],[38,12],[30,20],[43,19],[39,29],[14,36],[15,36],[5,45],[15,45],[30,37],[41,35],[42,35],[39,45]]){
   const x=X(i),m=tile(x,j);if(walk(x,j))continue;occupied.add(x+j*W);
   rod(m,tint,x,0,j,.387,1.063,.387,7);
   for(const h of [.119,.828])rod(m,brass,x,h,j,.415,.103,.415,7)
  }
  for(const [i,j] of [[3,17],[4,23],[16,20],[21,12],[24,19],[21,26],[31,17],[36,23],[43,15],[43,24],[4,32],[17,33],[4,41],[14,42],[27,39],[30,30],[39,38],[41,44],[43,32],[70,18],[70,28],[73,37],[58,48],[59,31],[74,45],[66,27]]){
   const x=X(i);if(walk(x,j))continue;
   const a=group();
   tube(a,iron,0,1.091,0,.131,2.182,1,5);tube(a,amber,0,.178,0,.259,.359,1,6);
   lamp(a,0,2.311,0,s<0?frost:cream);
   landmark(a,x,j,.651,.651,3.112)
  }
  // Long chains, feeder ducts and slag chimneys delineate the city limits.
  for(let j=-5;j<60;j+=3.584){
   const x=X(-12-random()*5),m=tile(x,j),h=2.56+6.49*random();
   rod(m,basalt,x,-5,j,3.97,h+5,2.66,6);rod(m,copper,x,h-.712,j,2.77,.32,2.77,6);
   mound(m,teal,x,h,j,2.412,3.491,2.295);
   for(let k=0;k<5;k++)rod(m,amber,x-s*2.646,h-k*.875-1.114,j,.431,.312,.403,5)
  }
  for(const u of [9,37,51,107,143,158]){
   const z=26+s*(35+random()*2),m=s<0?tile(u,z):south;
   for(let j=0;j<3;j++){
    const x=u+j*1.65,y=5+random()*8;
    rod(m,iron,x,-5,z,.771,y+5,.566,7);
    rod(m,brass,x,y-.41,z,.699,.22,.699,7);
    for(let k=0;k<4;k++)rod(m,rust,x,k*1.634,z,.814,.216,.814,7);
    vents.push({x,y,z})
   }
  }
 }
 // Broken basalt marks the small blocked pockets between the shops.
 // The town can be approached from any side, including behind the stalls.
 for(let i=0;i<field.length;i++){
  if(field[i]!==2||occupied.has(i))continue;
  const x=i%W,z=floor(i/W);
  if(footprints.some(b=>abs(x-b.x)<b.w*.5+.38&&abs(z-b.z)<b.d*.5+.38))continue;
  const m=tile(x,z),h=.41+.433*random(),c=random()>.5?turq:amber;
  rod(m,black,x,0,z,.482,h*.56,.405,5);
  mound(m,basalt,x,h*.535,z,.422,h*.51,.379,5,.133);
  for(const j of both){
   const a=x+j*.249,y=h*(j<0?.81:1.17);
   rod(m,j<0?iron:c,a,.213,z+.202,.114,y,.127,4);
   mound(m,j<0?teal:c===turq?frost:sun,a,.213+y,z+.202,.129,.287,.119,4,j*.112)
  }
 }
 const skyline=shape([south]);dynamic.add(skyline);
 const chunks=[];
 for(const s of pieces.values()){
  const part=shape([s]);part.geometry.computeBoundingSphere();dynamic.add(part);chunks.push(part)
 }
 pieces.clear();
 // A single animated vertex stream carries every moving spark, waterfall
 // streak and rising plume so the effects add just one draw call.
 const stream=sheet(),plumes=[],sparks=[],rivulets=[];
 function card(c){
  const at=stream.v.length;
  quad(stream,c,[0,0,0],[0,0,0],[0,0,0],[0,0,0]);return at
 }
 for(const v of vents){
  const owner=footprints.find(b=>abs(v.x-b.x)<b.w*.5&&abs(v.z-b.z)<b.d*.5)?.node;
  for(let i=0;i<5;i++)plumes.push({...v,owner,phase:i*.2+v.x,at:card(i%2?0xec9775:0xffcb83)})
 }
 for(const f of falls)for(let i=0;i<11;i++)rivulets.push({...f,phase:i/11,u:random()*2.638-1.321,at:card(f.wet?white:cream)});
 for(let i=0;i<114;i++)sparks.push({x:random()*35,y:random()*16,z:random()*35,r:.011+.038*random(),at:card(i%3?gold:cream)});
 const effects=shape([stream],true),pos=effects.geometry.attributes.position,v=pos.array;
 effects.frustumCulled=false;effects.geometry.boundingSphere=new T.Sphere(new T.Vector3(80,0,25),124);dynamic.add(effects);
 const frustum=new T.Frustum(),projection=new T.Matrix4();
 return (t,p,cam,film)=>{
  const a=cam.position,m=cam.matrixWorld.elements;
  for(const fn of updates)fn(t,p.kiln,cam,film,p);
  frustum.setFromProjectionMatrix(projection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  for(const chunk of chunks){
   const b=chunk.geometry.boundingSphere;
   chunk.visible=b.center.distanceToSquared(a)<(48+b.radius)**2&&frustum.intersectsSphere(b)
  }
  sky.visible=scene==='emberdeep'&&player.y<55;sky.position.copy(a);
  skyline.visible=!film?.shot||a.z<49;
  function sprite(i,x,y,z,w,h){
   const u=w*m[0],b=w*m[2];
   v[i++]=x;v[i++]=y+h;v[i++]=z;
   v[i++]=x-u;v[i++]=y;v[i++]=z-b;
   v[i++]=x;v[i++]=y-h;v[i++]=z;
   v[i++]=x;v[i++]=y+h;v[i++]=z;
   v[i++]=x;v[i++]=y-h;v[i++]=z;
   v[i++]=x+u;v[i++]=y;v[i]=z+b
  }
  for(const o of plumes){
   const f=(o.phase+t*.42)%1,r=(o.owner&&!o.owner.visible||o.z>55&&!skyline.visible)?0:(.122+f*.383)*(1-f**5);
   sprite(o.at,o.x+f*f+.196*sin(16*f+o.x),o.y+3.633*f,o.z,r,r*1.25)
  }
  for(const o of rivulets){
   const f=(o.phase+t*.677)%1;
   sprite(o.at,o.x+o.u,o.y-(o.y+4.7)*f,o.z+.598*f+.259,.043,.686)
  }
  const wrap=(u,n)=>u-round(u/n)*n;
  for(const o of sparks){
   const x=wrap(o.x+sin(o.y+t*.57)-a.x,35),y=wrap(o.y+t*.76-a.y,16),z=wrap(o.z-a.z,35);
   const r=o.r*sat((x*x+y*y+z*z-9)*.137);
   sprite(o.at,a.x+x,a.y+y,a.z+z,r,r*1.491)
  }
  pos.needsUpdate=true
 }
};
;

// kiln-chamber.js
'use strict';
// The Crucible. The west rubbing and east bell wake the two halves of the mould.
window.makeKilnChamber=function(base,{batch,dynamic,landmark,world}){
 const T=window.THREE,{sin,cos,min,max,abs,PI}=Math,tau=2*PI,both=[-1,1];
 const ink=0x1c142a,night=0x281734,plum=0x472542,grape=0x613245,slate=0x614260,lilac=0x8d637b,
  wine=0x872b38,rust=0xb94224,copper=0xd4652e,amber=0xff9a38,gold=0xffc54b,cream=0xfff394,white=0xffface,
  sea=0x143651,teal=0x066775,patina=0x189586,tide=0x35ceac,foam=0x7effde,ice=0xe6fffc,
  ruby=0xad1331,fire=0xf13b1e,red=0xff5835,orange=0xff931b;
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
  effects.push((t,s,f,cam)=>{
   o.visible=(!owner||owner.visible)&&abs(cam.position.x-x)<45;
   if(o.visible)fn(o,t,s,f)
  });return o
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
 const part=(g,x=0,y=0,z=0)=>{const q=batch(g);dynamic.add(q);q.position.set(x,y,z);return q};
 const panels=[];
 const clear=(x,z)=>x>=0&&z>=0&&x<world.W&&z<world.H&&!world.blocked.has(x+','+z);
 function paved(x,z){
  if(clear(x,z))return true;
  const a=min(x,90-x);
  if(a>=8&&a<=14&&z>=8&&z<=12||a>=21&&a<=25&&z>=17&&z<=19||a>=24&&a<=26&&z>=6&&z<=9)return true;
  if(a>=40&&z>=11&&z<=14)return true;
  return clear(x-1,z)&&clear(x+1,z)||clear(x,z-1)&&clear(x,z+1)
 }
 // The gallery walkways follow the saved map's exact tile boundaries.
 for(let l=0;l<world.W;l+=14){
  const bank=G();
  for(let z=0;z<world.H;z++)for(let x=l;x<min(l+14,world.W);x++){
   if(!paved(x,z))continue;
   const a=min(x,90-x),steel=x<45,bridge=a>=28&&a<=37,centre=a>=38;
   const trim=centre?gold:steel?foam:amber,c=(x+z)%2;
   strip(bank,ink,x,-.009,z,1.003,1.003);
   strip(bank,bridge?(c?0x442736:0x542937):centre?(c?0x553249:0x69394e):steel?(c?0x1f4b5d:0x275662):(c?0x78353c:0x8a4240),x,0,z,.973,.977);
   if(!bridge&&random()<.55)strip(bank,centre?lilac:steel?patina:copper,x,.003,z-.43,.848,.034);
   if(bridge&&z!==17){
    strip(bank,copper,x,.008,z,1,.189);
    strip(bank,trim,x,.012,z,1,.046);
    strip(bank,cream,x,.014,z,.116,.108)
   }
   for(const [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]])if(!paved(x+dx,z+dz)){
    const u=x+.481*dx,v=z+.481*dz;
    box(bank,night,u,-2.49,v,dx?.213:1,5,dz?.213:1);
    box(bank,bridge?rust:steel?teal:grape,u,-.295,v,dx?.242:1.032,.321,dz?.242:1.032);
    box(bank,trim,u,.018,v,dx?.107:1.012,.072,dz?.107:1.012)
   }
  }
  panels.push([l+7,part(bank)])
 }
 // Alternating basalt ledges and hot fissures ring the molten lake.
 strip(base,red,45,-4.88,14,164,98);
 for(let j=0;j<330;j++){
  const x=random()*132-22,z=random()*55-13,r=.16+random()*1.94;
  floor(base,[orange,amber,rust,cream][j%4],x,-4.866+random()*.06,z,r,r*.414,6)
 }
 for(let l=-2;l<9;l++){
  const env=G();
  for(const dir of both){
   const v=dir<0?-8:42;
   for(let i=0;i<6;i++){
    const x=l*14+i*2.4,h=9+random()*10,z=v+random()*3;
    box(env,night,x,6,z,2.8,31,2);
    tube(env,[plum,grape,ink,night][i%4],x,-6+h*.5,z-dir*2.81,1.99,h,.61,6);
    tube(env,plum,x,16.491,z-dir*2.744,.038,8+random()*15,55,6);
    if(i%3===0)continue;
    const n=random()*6;
    box(env,red,x,n-5,z-dir*4.12,.351,n*2+5,.333);
    box(env,orange,x+.03,n-5,z-dir*4.238,.158,n*2+4.7,.229)
   }
  }
  panels.push([l*14+6,part(env)])
 }
 for(const s of both){
  const x=45+s*60;
  box(base,night,x,5,16,2,36,61);
  for(let j=0;j<19;j++){
   tube(base,j%2?plum:ink,x-s*(1+random()*3),1,3*j-11,2.1,13+random()*14,.53);
   if(j%5===0)box(base,fire,x-s*5.1,0,3*j-11,.451,18,1.872)
  }
 }
 // Spillways. A falling sheet of lava and a narrow sliver of coolant share a sluice.
 for(const s of both)for(const [a,z,h,w,hot] of [[9.41,3.81,10.8,2.6,true],[13.71,1.34,9.49,1.57,false],[27,-.93,11,3.17,s>0],[44.51,-.37,9.68,2.32,s<0],[14.69,33.79,12.78,2.34,true]]){
  const x=45+s*a,g=G(),glow=hot?cream:ice,lit=hot?amber:foam;
  box(g,hot?red:teal,0,(h-5)*.5,0,w,h+5,.544);
  for(let k=-2;k<3;k++)box(g,k%2?lit:hot?orange:tide,w*k*.18,(h-5)*.5,.0,w*.159,h+5,.64);
  for(const k of both){
   const u=k*(w*.5+.225);
   tube(g,sea,u,(h-5)*.5,0,.316,h+6);
   for(let k=0;k<5;k++)tube(g,copper,u,h-k*2.17,0,.398,.228)
  }
  for(const [c,y,d] of [[ink,h,.644],[copper,h+.338,.261],[gold,h+.501,.084]])box(g,c,0,y,0,w+1.92,d,1.04);
  panels.push([x,part(g,x,0,z)]);
  for(let j=0;j<3;j++){
   const spark=G();
   for(let f=0;f<4;f++)box(spark,glow,(random()-.5)*w,random()*.324,f%2?.332:-.332,.078,.34+random()*1.216,.056);
   animate(spark,x,h,z,(o,t)=>{o.position.y=h-1.1-((t*.422+j/3+.114*a)%1)*(h+4)})
  }
 }
 // The chains continue up into the rock above the guardian.
 function chain(g,x,z,low,high){
  box(g,night,x,(high+low)/2,z,.167,high-low,.172);
  for(let y=low;y<high;y+=.593){
   box(g,copper,x,y,z,.099,.576,.19);
   box(g,gold,x,y+.144,z,.23,.129,.23)
  }
 }
 function gantry(g,y,z,width){
  for(const k of both){
   box(g,ink,0,y+.233*k,z,width,.192,.514);
   box(g,amber,0,y+.24*k,z+.26,width,.069,.055)
  }
  const n=10;
  for(let j=0;j<n;j++){
   const x=(j/n-.5)*width,u=width/n,k=j%2?1:-1;
   plank(g,copper,x,y+.217*k,z,x+u,y-.217*k,z,.102)
  }
 }
 const shrine=G(),mid=3.74;
 for(const [c,r,z] of [[ink,5.861,-2.17],[copper,5.623,-2.028],[gold,5.494,-1.884],[wine,5.31,-1.739],[ink,4.78,-1.589],[rust,4.494,-1.512],[wine,4.386,-1.43],[plum,3.613,-1.362]]){
  disc(shrine,c,0,mid,z,r,.142,48)
 }
 for(let j=0;j<32;j++){
  const a=tau*j/32,x=sin(a),y=cos(a);
  box(shrine,grape,x*5.97,mid+y*5.97,-2.047,.754,1.24,.713).rotateZ(-a);
  box(shrine,copper,x*5.97,mid+y*5.97,-1.682,.664,1.21,.051).rotateZ(-a);
  disc(shrine,gold,x*5.009,mid+y*5.009,-1.58,.112,.219,7);
  if(j%2)continue;
  box(shrine,fire,x*3.45,mid+y*3.45,-1.314,.091,1.77,.064).rotateZ(-a);
  cut(shrine,orange,x*3.859,mid+y*3.859,-1.247,.162,.348,.167).rotateZ(-a)
 }
 for(const s of both){
  chain(shrine,s*4.82,-2.74,5.92,15.17);
  for(const [d,h] of [[6.8,6.9],[7.78,5.56]]){
   tube(shrine,sea,s*d,(h-4)*.5,-1.38,.44,h+4);
   for(let i=0;i<4;i++)tube(shrine,copper,s*d,h-i*1.74,-1.38,.511,.216);
   cut(shrine,foam,s*d,h+.528,-1.38,.429,.881,.435)
  }
 }
 for(const [c,r,y,h] of [[ink,4.679,-1.994,4.04],[teal,4.35,.105,.216],[gold,4.067,.249,.148],[ink,3.911,.421,.19],[fire,3.745,.509,.059],[wine,3.537,.534,.062]]){
  tube(shrine,c,0,y,.27,r,h,1,36).scale.z*=.611
 }
 const casting=landmark(shrine,45,9.38,13.157,4.77,10.1);
 for(const s of both){
  const lamps=G();
  for(let j=0;j<13;j++){
   const a=s*(j+.5)*PI/13;
   cut(lamps,s===-1?foam:cream,sin(a)*4.695,cos(a)*4.695,0,.147,.25,.164).rotateZ(-a)
  }
  animate(lamps,45,mid,8.146,(o,t,k)=>{
   o.visible=k.echoes.includes(s<0?'west':'east');
   o.rotation.z=.062*sin(1.37*t)*s
  },casting)
 }
 // A sweep of three metal arcs across the presentation floor.
 for(const [c,r] of [[grape,2.992],[copper,2.88],[night,2.75],[gold,2.31],[wine,2.19],[plum,1.73]]){
  floor(base,c,45,.032-.006*r,16.537,r*1.68,r,40)
 }
 for(const s of both){
  for(let i=0;i<3;i++)strip(base,cream,45+s*.274,.047,20.592+i*.462,.162,.728).rotateY(-s*.831);
  for(let i=0;i<4;i++)cut(base,gold,45+s*(i+.5)*.441,.036,16.54,.158,.014,.354)
 }
 // Lavabastion has three crenellated vents in its shell. Keep the feet
 // planted while the shell breathes, the tail lifts and the pincers open.
 {
  const skin=0xb31f26,edge=0xf34032,coal=0x291425,rock=0x693734,tip=0xffdda5;
  const body=G(),feet=G(),vents=G(),tail=G(),groups=[];
  function vent(x,y,z,r){
   tube(body,coal,x,y,z,r,.827,r>.5?.857:.81,10);
   for(let i=0;i<9;i++){
    const a=i*tau/9,u=sin(a),v=cos(a);
    box(body,rock,x+u*r*.838,y,z+v*r*.838,r*.571,.823,.178).rotateY(a);
    box(vents,orange,x+u*r*.97,y-.037,z+v*r*.97,r*.27,.64,.119).rotateY(a);
    box(vents,cream,x+u*r*1.016,y-.127,z+v*r*1.016,r*.17,.382,.109).rotateY(a);
    box(body,0x995446,x+u*r*.87,y+.494,z+v*r*.87,r*.45,.281,.218).rotateY(a)
   }
   tube(body,coal,x,y+.364,z,r*1.061,.21);
   tube(body,fire,x,y+.478,z,r*.659,.047)
  }
  for(const s of both){
   for(let j=0;j<3;j++){
    const z=-1.34+j*.869,x=s*(2.292+j*.075),q=.77-j*.266;
    rod(feet,coal,s*1.15,1.494,z,x,1.167,z-q*.5,.216,.308);
    orb(feet,skin,x,1.18,z-q*.5,.455,.386,.448);
    rod(feet,edge,x,1.18,z-q*.5,x+s*.371,.556,z-q,.332,.251);
    rod(feet,coal,x+s*.371,.556,z-q,x+s*.421,.372,z-q*.93,.257,.247);
    rod(feet,tip,x+s*.421,.372,z-q*.93,x+s*.483,.036,z-q+.258,.224,.012)
   }
  }
  floor(feet,0x531e2d,0,.009,.247,3.066,1.797,26);
  floor(feet,ink,0,.018,.156,2.653,1.592,26);
  for(let i=0;i<6;i++){
   const b=i*.334,x=b*1.346,y=b*b*.959+.86,z=-b*1.5;
   const e=b+.335,r=.389-.044*i;
   rod(tail,i%2?edge:skin,x,y,z,e*1.346,e*e*.959+.86,-e*1.5,r,r*.94);
   rod(tail,coal,x,y,z,x+.093,y+.146*b,z-.135,r*1.06,r*1.08);
   rod(tail,edge,x,y,z,x-.209,y+.581,z+.182,r*.893,.011)
  }
  rod(tail,edge,2.697,4.71,-3.016,3.029,5.6,-3.185,.218,.001);
  const dome=new T.SphereGeometry(1,18,8,0,tau,0,PI*.5);
  mesh(body,dome,rock,0,1.589,-.094,2.356,1.847,1.949);
  const srf=(a,v,k=1)=>[2.36*k*sin(a)*sin(v),1.596+1.849*k*cos(v),1.96*k*cos(a)*sin(v)-.094];
  for(let i=0;i<13;i++){
   const a=tau*i/13;
   for(let j=0;j<4;j++){
    const v=.315+j*.283,x=a+.082*(j%2),p=srf(x,v,1.009),q=srf(a+.082*((j+1)%2),v+.283,1.009);
    if((j+i)%4!==1)plank(body,i%3?orange:red,...p,...q,.057);
    if(!j||j===2)plank(body,coal,...p,...srf(a+.238,v+.049,1.008),.051)
   }
   const [x,y,z]=srf(a,1.388);
   box(body,amber,x,y,z,.893,.211,.167).rotateY(a);
   box(body,copper,x+.04*sin(a),y+.149,z+.04*cos(a),.242,.373,.167).rotateY(a);
   if(i%2)continue;
   rod(body,edge,x,y-.17,z,x*1.142,y+.356,z*1.16,.256,.011)
  }
  tube(body,skin,0,1.638,-.111,2.534,.478,.914,16).scale.z*=.823;
  tube(body,coal,0,1.263,-.061,2.184,.544,1.11,14).scale.z*=.764;
  vent(0,3.61,-.36,.645);for(const s of both)vent(s*1.441,3.038,-.384,.32);
  for(let j=0;j<3;j++){
   tube(body,j===1?0xd87332:0xb15627,0,.682+j*.28,.458,1.008+j*.19,.254,1.098,10).scale.z*=.87;
  }
  orb(body,skin,0,1.51,1.64,1.269,.694,.738);
  cut(body,edge,0,1.828,1.912,1.442,.458,.841);
  orb(body,coal,0,1.219,2.112,.607,.342,.291);
  cut(body,0xff6951,0,1.936,2.62,.178,.164,.089);
  cut(body,amber,0,1.824,2.717,.07,.085,.049);
  for(const s of both){
   const q=s*.541;
   orb(body,coal,q,1.609,2.308,.397,.328,.198).rotateZ(s*.31);
   orb(body,cream,q,1.62,2.437,.274,.204,.135).rotateZ(s*.31);
   orb(body,ink,q*.916,1.612,2.557,.078,.146,.062);
   rod(body,coal,0,1.606,2.578,s*1.193,2.027,2.103,.09,.144);
   rod(body,edge,0,1.75,2.649,s*1.242,2.119,2.121,.123,.238);
   rod(body,tip,q,1.282,2.318,s*.309,.887,2.531,.126,.013);
   rod(body,white,q*.55,1.316,2.367,s*.194,1.105,2.501,.088,.007);
   rod(body,coal,s*1.67,1.226,1.033,s*2.192,1.042,1.694,.347,.43);
   const claw=G();
   orb(claw,skin,0,0,0,.894,.996,.851);
   orb(claw,coal,.074*s,-.155,.181,.877,.849,.769);
   orb(claw,rock,.086*s,-.149,.236,.844,.813,.708);
   rod(claw,skin,s*.398,.043,.072,s*.574,-.958,.802,.411,.069);
   rod(claw,skin,-s*.464,.252,.079,-s*.742,.091,.883,.307,.06);
   for(let j=-1;j<=1;j++){
    const u=j*.33;
    box(claw,orange,u,-.198,.961-.144*abs(j),.126,.356,.117);
    box(claw,cream,u,-.24,1.011-.144*abs(j),.064,.219,.051)
   }
   for(let j=-2;j<2;j++)plank(claw,gold,j*.35,.32+.113*(j%2),.865-.107*abs(j),(j+1)*.35,.32+.113*((j+1)%2),.865-.107*abs(j+1),.105);
   groups.push([claw,s*2.144,1.089,1.656,'claw'])
  }
  for(let j=0;j<3;j++){
   const g=G();
   for(let i=0;i<6;i++){
    const a=tau*i/6+j*.349;
    cut(g,i%3?amber:cream,.391*sin(a),random()*.294,.349*cos(a),.041,.072,.041)
   }
   animate(g,45,4.752,8.948,(o,t,k)=>{
    const v=(t*.83+j/3)%1;
    o.visible=!k.won;o.position.y=4.752+v*1.39;o.rotation.y=-t*1.9;o.scale.setScalar(1.11-v)
   },casting)
  }
  groups.push([body,0,0,0,'shell'],[feet,0,0,0,'feet'],[vents,0,0,0,'vent'],[tail,0,0,-.686,'tail']);
  for(const [g,x,y,z,kind] of groups){
   const angle=-.27,u=x*cos(angle)+z*sin(angle),v=z*cos(angle)-x*sin(angle);
   animate(g,45+u,.581+y,9.088+v,(o,t,k)=>{
    o.visible=!k.won;
    if(!o.visible)return;
    const cycle=sin(t*1.87),pulse=max(0,sin(t*3.13))**8;
    o.rotation.y=angle;
    if(kind==='feet')return;
    if(kind==='claw'){
     o.rotation.z=x*(.153+cycle*.063);o.rotation.y-=x*(.167+.088*pulse);
     o.position.y=.641+y+cycle*.09
    }else if(kind==='tail')o.rotation.x=.055*cycle;
    else{
     o.position.y=.66+.062*cycle;
     if(kind==='vent')o.scale.x=o.scale.z=1+.04*pulse
    }
   },casting)
  }
 }
 // Under the guardian lies the cast of a tiny claw. The last groove
 // trails off as in the rubbing. Home sends light up, Below sends it down.
 {
  const cast=G(),rays=G();
  for(const [c,r,z] of [[0x562837,2.374,0],[gold,2.16,.115],[copper,2.024,.219],[wine,1.791,.309]])disc(cast,c,0,0,z,r,.141,36).scale.z*=.692;
  for(let j=-1;j<=1;j++){
   const x=j*.724,y=.184-.189*abs(j);
   for(const [c,w,z] of [[cream,.286,.391],[ink,.217,.443],[foam,.126,.496]]){
    disc(cast,c,x,y,z,w,.077,14).scale.z*=2.219
   }
   if(j===1)rod(cast,foam,x,y-.209,.521,x-.168,y-.696,.521,.08,.01)
  }
  animate(cast,45,3.42,9.998,(o,t,k)=>{
   o.visible=k.won;o.position.y=3.42+.091*sin(t*1.817);o.rotation.y=.157*sin(t*1.41)
  },casting);
  for(const s of both){
   rod(rays,tide,s*.287,.047,0,s*.61,9,0,.056,.011);
   rod(rays,cream,s*.31,.093,0,s*.15,9,0,.044,.01)
  }
  rod(rays,foam,0,.146,0,0,10,0,.164,.058);
  rod(rays,ice,0,.047,.131,0,10,.041,.043,.011);
  for(let i=0;i<32;i++){
   const y=1.45+random()*7.4;
   fork(rays,(random()-.5)*1.94,y,random()*.5,.059+random()*.169,i%2?foam:cream)
  }
  animate(rays,45,3.42,9.643,(o,t,k,f)=>{
   o.visible=k.won&&k.done;
   const dir=k.call==='home'?1:-1;
   o.scale.y=dir*(f?.kind==='kilnEcho'?.02+ease(f.age*.64):1);
   o.rotation.y=t*.77;o.position.y=3.42+.178*sin(t*3.03)
  },casting);
  for(let i=0;i<3;i++){
   const g=G();
   rim(g,i?foam:ice,0,0,0,1,.62,.019,true,0,tau,38);
   animate(g,45,.076,16.534,(o,t,k,f)=>{
    o.visible=k.done&&k.call==='below';
    if(!o.visible)return;
    const u=((f?.kind==='kilnEcho'?f.age:t)*.669+i/3)%1;
    o.scale.set(.37+u*4.35,1.3-u,.37+u*4.35);
    o.position.y=.101-.112*u
   })
  }
 }
 // Two silhouettes share a gantry. A ferry hull rings on the left and
 // the forge answers on the right after the player's fourth knock.
 for(const sign of both){
  const west=sign<0,side=west?'west':'east',x=45+34*sign,z=10.5,g=G(),steel=west?teal:rust,lit=west?foam:cream;
  for(const [c,w,h,y,d] of [[ink,6.23,.652,.257,3.873],[copper,6.257,.167,.583,3.892],[steel,6.034,.148,.741,3.817],[gold,5.924,.085,.861,3.761]]){
   box(g,c,0,y,0,w,h,d)
  }
  for(const s of both){
   const u=s*2.66;
   chain(g,u,-.88,5.11,14.317);
   tube(g,ink,u,3.247,-.88,.295,4.953);
   for(let j=0;j<5;j++)tube(g,copper,u,1.206+j*.91,-.88,.358,.151);
   disc(g,ink,u,4.791,-.523,.508,.271);
   disc(g,amber,u,4.791,-.336,.439,.181);
   disc(g,steel,u,4.791,-.198,.35,.132);
   cut(g,lit,u,4.791,-.024,.212,.262,.23);
   for(let i=0;i<4;i++)box(g,copper,s*(.49+.577*i),.271,1.956,.375,.313,.092)
  }
  gantry(g,5.68,-.881,6.45);
  const chime=G(),lights=G();
  if(west){
   for(let j=0;j<6;j++){
    const w=2.384+j*.344;
    box(g,j===5?amber:j===1?gold:j===4?teal:sea,0,1.025+j*.211,.27,w,.234,1.714);
    for(const s of both)box(g,j%2?copper:rust,s*w*.5,1.037+j*.211,.27,.158,.276,1.769)
   }
   tube(g,copper,0,3.69,.082,.066,3.323);
   box(g,cream,0,4.995,.054,3.71,.075,.106);
   for(let i=0;i<14;i++){
    const w=1.481-i*.095;
    for(const s of both)box(g,(i===13||!i)?lit:i%4?ice:tide,s*(.157+w/2),2.714+i*.154,.126+s*.04,w,.157,.086)
   }
   for(let i=-2;i<=2;i++){
    disc(g,amber,.681*i,1.672,1.145,.171,.106);
    disc(g,ink,.681*i,1.672,1.214,.104,.077)
   }
   for(let i=-1;i<=1;i++){
    const y=1.583-.067*abs(i);
    disc(g,ink,i*.262,y,1.311,.079,.063).scale.z*=1.63;
    disc(lights,foam,i*.262,y,1.37,.073,.053).scale.z*=1.57
   }
   // The red pennant leans with the pressure wave.
   box(chime,ruby,.338,0,0,.67,.31,.087);
   cut(chime,amber,.292,0,.06,.093,.12,.064)
  }else{
   box(g,night,0,1.572,.227,4.058,1.153,2.573);
   for(const [i,c] of [ink,wine,red,orange,cream].entries())disc(g,c,0,1.92,1.125+i*.118,1.52-i*.217,.129,24).scale.z*=.724;
   for(let j=-3;j<=3;j++)box(g,grape,j*.324,1.714,1.688,.116,1.179,.103);
   for(const s of both)for(let j=0;j<5;j++)box(g,j%2?rust:copper,s*1.732,1.129+j*.349,1.224,.509,.315,.713);
   rod(g,copper,0,5.613,-.757,0,5.15,-.021,.082);
   for(const [c,y,r,h,k] of [[amber,-.093,.249,.212,.749],[copper,-.362,.67,.378,.421],[teal,-.868,.863,.761,.771],[patina,-1.317,1.113,.288,.776],[gold,-1.501,1.194,.142,.938],[sea,-1.61,1.263,.148,.986]]){
    tube(chime,c,0,y,0,r,h,k,14)
   }
   orb(chime,amber,0,-1.683,0,.264);
   cut(chime,cream,0,-.887,.785,.21,.387,.198);
   for(let i=0;i<13;i++)cut(lights,cream,1.296*cos(PI*i/12),1.94+.966*sin(PI*i/12),1.816,.077,.081,.087)
  }
  const owner=landmark(g,x,z,6.51,3.948,5.98);
  animate(chime,x,5.195,z+.118,(o,t,k)=>{
   o.rotation.z=(west?.093:.043)*sin(t*2.73)*(k.echoes.includes(side)?5:1)
  },owner);
  animate(lights,x,0,z,(o,t,k)=>{o.visible=k.echoes.includes(side)},owner);
  // The gallery lift lens is held over the basalt lip beside each staircase.
  {
   const g=G(),x=45+sign*20;
   chain(g,0,0,4.17,13.6);
   tube(g,ink,0,1.685,0,.43,3.493);
   for(let j=0;j<4;j++)tube(g,steel,0,.256+j*.68,0,.57,.19);
   disc(g,copper,0,3.286,0,1.23,.489);
   disc(g,lit,0,3.286,.256,1.087,.183);
   disc(g,sea,0,3.286,.367,.962,.153);
   cut(g,lit,0,3.28,.539,.452,.796,.36);
   landmark(g,x,7.48,2.54,1.98,5.02)
  }
  // Free rest kiosk.
  {
   const x=45+sign*22,g=G(),coils=G();
   for(const [c,y,w,d,h] of [[ink,.231,4.45,2.214,.413],[amber,.484,4.524,2.33,.147],[steel,1.716,4.28,2.081,2.431],[ink,2.988,4.622,2.324,.212],[gold,3.114,4.766,2.501,.119]]){
    box(g,c,0,y,0,w,h,d)
   }
   for(const s of both){
    const x=s*1.469;
    box(g,ink,x,1.722,1.083,.994,1.487,.127);
    box(g,lit,x,1.722,1.152,.768,1.236,.074);
    for(let j=0;j<2;j++)box(g,steel,x,1.487+j*.431,1.2,.873,.079,.07);
    tube(g,copper,s*2.012,1.702,1.014,.109,2.406);
    box(g,teal,s*.411,1.496,1.099,.807,1.99,.238);
    box(g,gold,s*.115,1.447,1.243,.062,.431,.074)
   }
   for(let j=0;j<4;j++)box(g,steel,0,3.258+j*.153,-.09,4.67-j*.487,.217,2.422-j*.417);
   for(const [i,c] of [gold,sea,patina].entries())disc(g,c,0,3.043,1.289+i*.121,.899-i*.108,.125,18);
   box(g,white,0,3.043,1.619,.307,1.033,.106);
   box(g,white,0,3.043,1.619,1.033,.307,.106);
   const own=landmark(g,x,18.317,4.637,2.867,4);
   for(let j=0;j<8;j++)cut(coils,foam,.813*sin(j*PI/4),.813*cos(j*PI/4),0,.046);
   animate(coils,x,3.043,19.917,(o,t)=>{o.rotation.z=t*.826},own)
  }
  // Mirrored crystal deposits and sealed casks retain the original path gaps.
  for(const [u,z] of [[3,9],[7,8],[17,9],[28,8],[4,21],[14,23],[24,23]]){
   const x=45+sign*(45-u);
   if(clear(x,z))continue;
   const g=G();
   for(const j of [-1,0,1])cut(g,j===0?lit:steel,j*.23,j?.367:.53,0,.23,j?.462:.692,.238).rotateZ(-j*.339);
   landmark(g,x,z,.9,.642,1.27)
  }
  for(const [u,z] of [[6,12],[15,10],[15,11],[19,18],[26,11],[10,23],[27,19]]){
   const x=45+sign*(45-u);
   if(clear(x,z))continue;
   const g=G();
   tube(g,steel,0,.53,0,.42,1.059);
   for(const y of [.171,.814,1.011])tube(g,amber,0,y,0,.473,.067);
   landmark(g,x,z,.914,.914,1.071)
  }
 }
 // Torches mark the outer corners, well away from the causeways.
 for(const s of both)for(const [x,z] of [[38,12],[36,15],[35,19],[38,21]]){
  const u=45+s*(45-x);
  if(clear(u,z))continue;
  const g=G();
  tube(g,sea,0,1.17,0,.356,2.34);
  for(let j=0;j<3;j++)tube(g,copper,0,1.04*j+.164,0,.509,.154);
  cut(g,s<0?foam:cream,0,3.17,0,.348,.924,.361);
  landmark(g,u,z,1.065,1.065,4.22)
 }
 const exit=G();
 for(const s of both){
  const x=s*2.892;
  tube(exit,ink,x,1.306,0,.331,2.716);
  tube(exit,teal,x,1.489,0,.353,2.046);
  tube(exit,copper,x,2.397,0,.399,.129);
  cut(exit,cream,x,3.017,0,.258,.636,.281)
 }
 gantry(exit,2.89,0,5.686);
 const exitMesh=landmark(exit,45,23.446,6.503,1.22,3.59);
 const sparks=G();
 for(let i=0;i<167;i++){
  const x=random()*91,y=2.89+random()*5,z=random()*25;
  cut(sparks,random()<.329?cream:amber,x,y,z,.024,.061,.024)
 }
 const dust=part(sparks);
 return (t,p,cam,film)=>{
  const x=cam.position.x;
  for(const [u,m] of panels)m.visible=abs(x-u)<51;
  if(film?.shot)exitMesh.visible=false;
  dust.position.set(.52*sin(t*.706),.629*sin(t*.956),.34*cos(t*.783));
  for(const fn of effects)fn(t,p.kiln,film,cam)
 }
};
;

// kiln-tracks.js
// Ember vents and bell-shaped salvaged chips. Only collected chips enable travel.
window.makeKilnTracks=function(base,{batch,dynamic,look,world,landmark},id){
 const T=window.THREE,{PI,sin,cos,abs}=Math;
 const ink=0x291937,sea=0xc82d37,teal=0x782c36,mint=0xffc153,rose=0xff762e,lemon=0xffe184,pale=0xfffae2,brass=0xc4eaff;
 const group=()=>new T.Group(),mats=new Map(),cube=new T.BoxGeometry(),gem=new T.OctahedronGeometry(1),
   orb=new T.IcosahedronGeometry(1),tube=new T.CylinderGeometry(1,1,1,10);
 function mesh(g,geo,c,x,y,z,w=1,h=w,d=w){
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  const m=new T.Mesh(geo,mats.get(c));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m
 }
 const box=(g,c,...v)=>mesh(g,cube,c,...v),disk=(g,c,...v)=>mesh(g,tube,c,...v),dot=(g,c,...v)=>mesh(g,orb,c,...v);
 const asset=(g,x,y,z)=>{const m=batch(g);dynamic.add(m);m.position.set(x,y,z);return m};
 const tracks=kilnTracks.filter(o=>o.area===id),wild=[];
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
 const salvage=firstBell.chips.filter(o=>o.area===id).map(drop=>{
  const g=group();
  disk(g,teal,0,-.496,0,.29,.064);disk(g,lemon,0,-.457,0,.234,.023);
  disk(g,mint,0,0,0,.205,.316);disk(g,rose,0,-.082,0,.211,.063);
  dot(g,lemon,0,.14,0,.204,.152,.203);disk(g,mint,0,-.191,0,.284,.081);
  dot(g,teal,0,-.252,0,.084);mesh(g,gem,brass,0,.32,0,.074,.138,.075);
  box(g,pale,.072,.04,.193,.04,.161,.024);
  return {drop,m:asset(g,drop.x,.61,drop.y)}
 });
 let key;
 if(id==='emberdeep'){
  const g=group();disk(g,brass,0,0,0,.18,.08).rotation.x=PI*.5;
  disk(g,ink,0,0,0,.092,.102).rotation.x=PI*.5;
  disk(g,brass,0,-.358,0,.287,.096).rotation.x=PI*.5;
  for(let i=-1;i<=1;i++)dot(g,ink,i*.106,-.324+.032*abs(i),.054,.034,.106,.022);
  mesh(g,gem,pale,.13,.16,0,.055,.163,.055);key=asset(g,54,.8,41)
 }
 const sled=group(),deck=group(),tails=[];
 disk(deck,teal,0,.054,0,.658,.16);disk(deck,mint,0,.157,0,.659,.045);
 disk(deck,ink,0,.177,0,.569,.057);disk(deck,rose,0,-.072,0,.413,.139);
 disk(deck,lemon,0,-.14,0,.335,.084);
 for(let j=0;j<8;j++){
  const a=j*PI/4;
  box(deck,mint,.527*sin(a),.21,.527*cos(a),.056,.015,.185).rotation.y=a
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
  if(key){key.visible=!p.kiln.found&&!film?.shot;key.rotation.y=t*1.7;key.position.y=.84+.1*sin(t*2.5)}
  for(const {drop,m} of salvage){
   m.visible=!film?.shot&&!p.kiln.chips.includes(drop.n)&&(distance(drop,player)<=4||firstBell.known(drop));
   if(m.visible){m.rotation.y=t*1.76+drop.n;m.position.y=.63+.05*sin(t*2.3+drop.n)}
  }
  const ride=film?.ride;
  sled.visible=!!ride;if(!ride)return;
  if(!seeker||skin!==look()){
   if(seeker)sled.remove(seeker);
   skin=look();seeker=window.GenPeople.makeHero(skin);sled.add(seeker);seeker.scale.multiplyScalar(.92)
  }
  sled.position.set(ride.x,ride.y+.196,ride.z);sled.rotation.order='YXZ';sled.rotation.y=-ride.yaw;
  sled.rotation.z=.196*sin(ride.k*2*PI);sled.rotation.x=.125*cos(ride.k*PI);body.rotation.y=ride.k*PI*4;
  seeker.position.set(0,.176,0);seeker.userData.animate?.(t,0,t*3);
  tails.forEach((m,i)=>{
   const f=(ride.k*4.23+i*.31)%1;
   m.position.set((i%2?1:-1)*(.254+f*.57),.24*sin(t*4+i)+.137*f,.71+f*4.6);
   m.scale.set(.075,.086,.78*(1-f))
  })
 }
};
