// Field guidance is presentation only. The chart owns interaction rules and walking.
(function(W){
'use strict';
const {sin,cos,atan2,hypot,min,max,abs,PI}=Math;
const gold=0xffce54,mint=0x72f5d6,ink=0x0e2a40;
W.makeQuestTrail=function(T,stage){
 // Two small reusable buffers for the entire trail. Static topology works with
 // both the WebGL renderer and the software renderer on older phones.
 const total=12,point=new T.Vector3();
 function ribbon(colour){
  const geom=new T.BufferGeometry();
  const pos=new T.BufferAttribute(new Float32Array(total*36),3);
  geom.setAttribute('position',pos);
  // The bounding sphere is refreshed after movement for the software renderer.
  const mesh=new T.Mesh(geom,new T.MeshBasicMaterial({color:colour,side:T.DoubleSide,fog:false}));
  mesh.frustumCulled=false;mesh.visible=false;stage.add(mesh);
  return {pos,mesh,geom}
 }
 const outer=ribbon(ink),centre=ribbon(gold);
 function chevron(buf,i,x,z,dx,dz,width,length,height){
  let at=i*12;
  function v(s,t){buf.pos.setXYZ(at++,x+dx*t*length-dz*s*width,height,z+dz*t*length+dx*s*width)}
  for(const side of [-1,1]){
   v(0,1);v(side,-.06);v(side,-1);v(0,1);v(side,-1);v(0,.02)
  }
 }
 function sync(data,x,z,t){
  let count=0,along=.68+.82*((t*.82)%1),travel=0;
  if(data&&!data.near&&!data.blocked){
   for(const tile of data.path){
    const dx=tile.x-x,dz=tile.y-z,len=hypot(dx,dz);
    if(len<.0001)continue;
    while(along<len&&count<total){
     const u=dx/len,v=dz/len,a=x+u*along,b=z+v*along;
     const scale=(1+.067*sin(t*3.4-count*.7))*(1-.032*count);
     if(hypot(a-data.target.x,b-data.target.y)>.59){
      chevron(outer,count,a,b,u,v,.318*scale,.241*scale,.144);
      chevron(centre,count,a,b,u,v,.242*scale,.177*scale,.153);
      count++
     }
     along+=.82
    }
    if(count===total||(travel+=len)>13)break;
    x=tile.x;z=tile.y;along-=len
   }
  }
  for(const part of [outer,centre]){
   part.mesh.visible=count>0;
   if(!count)continue;
   part.pos.array.fill(0,count*36);
   part.pos.needsUpdate=true;part.geom.computeBoundingSphere()
  }
 }
 function direction(data,cam,x,z,angle,w,h,wide){
  if(!data)return null;
  const o=data.marker||data.target,ref=data.path.find(p=>hypot(p.x-x,p.y-z)>.16)||o;
  const dx=ref.x-x,dz=ref.y-z;
  // Camera forward is (sin(yaw), -cos(yaw)). Point to the next clear
  // tile, even when the objective lies behind a wall or on a different road.
  const turn=atan2(dx*cos(angle)+dz*sin(angle),dx*sin(angle)-dz*cos(angle));
  const top=min(h*.39,wide?140:143),bottom=h-min(h*.34,wide?97:143);
  const target=point.set(o.x,1.72,o.y).project(cam);
  const sx=(1+target.x)*w/2,sy=(1-target.y)*h/2;
  const behind=target.z<0||target.z>1;
  const offscreen=behind||sx<27||sx>w-27||sy<top||sy>bottom;
  const rx=max(0,w*.5-(wide?39:46)),ry=max(0,(bottom-top)*.5);
  const s=sin(turn),c=-cos(turn),k=min(rx/max(.0001,abs(s)),ry/max(.0001,abs(c)));
  const mode=data.blocked?'blocked':data.active?'moving':data.near?'here':'guide';
  return {turn,mode,offscreen:offscreen&&!data.blocked&&!data.near,
   edgeX:w*.5+s*k,edgeY:(top+bottom)*.5+c*k,
   distance:data.distance==null?'':data.near?'Here':max(1,data.distance)+' m',
   action:data.blocked?'Check':data.active?'Stop':data.near?({person:'Talk',building:'Enter',beacon:'Scan',exit:'Leave',wild:'Face'})[o.type]||'Use':'Go',
   colour:data.near?mint:gold}
 }
 return {sync,direction}
};
})(window);
