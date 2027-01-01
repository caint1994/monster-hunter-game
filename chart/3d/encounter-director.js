// A disposable stage for the transition from the 3D field to the battle host.
// This has no input, save or combat authority. The host owns the clock and skip.
(function(W){
'use strict';
const {PI,sin,cos,abs,max,min,atan2,hypot}=Math,TAU=2*PI;
const mix=(a,b,k)=>a+(b-a)*k,clamp=u=>max(0,min(1,u));
function ease(t,a,b){const q=clamp((t-a)/(b-a));return q*q*(3-2*q)}
const peak=(t,a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const water=new Set('Abyssalord Riptalon Krakenor Aquavelle Coralith Razorfinn Reefrazor Tideclaw Orcaldera Brontide'.split(' '));
const ice=new Set('Frosthorn Glacierfang Frosttitan Sicklecap Tundrum Rimebell'.split(' '));
const fire=new Set('Blazetail Emberfang Infernodrake Lavabastion Cindercub Volcanox Cindergeist'.split(' '));
// IDs identify the encounter. The same Abyssalord answers two different calls.
const stories=W.GuardianStories=Object.freeze([
 ['duel:sovereign','Abyssalord','Anchor Shrine','The Moon Gate',4.8],
 ['duel:tyrant','Infernodrake','Crater Heart','Magma Surge',4.6],
 ['duel:oak','Oaklord','Rootheart','Roots Awaken',4.8],
 ['duel:raptor','Thundoraptor','High Array','Sky Dive',4.4],
 ['duel:titan','Frosttitan','Aurora Vault','Whiteout',4.8],
 ['duel:tempest','Tempestalon','Eye of the Storm','Tailwind',4.6],
 ['duel:archon','Steelarchon','Old Foundry','Iron Dominion',5],
 ['duel:scorpionyx','Scorpionyx','Glass Sanctum','Blackthorn Sting',4.6],
 ['dusk','Riptalon','Lantern Room','The Last Ferry',4.6],
 ['star','Prismwing','Observatory','Echo Glass',5],
 ['deep','Abyssalord','Signal Archive','The Fourth Knock',5.4],
 ['kiln','Lavabastion','The Crucible','The First Bell',5],
 ['origin','Solmystra','Source Hall','Solar Echo',5.2],
 ['finale','Krakenor','Sky Vault','The Waiting Shore',5.6]
].map(([id,foe,place,title,seconds])=>Object.freeze({id,foe,place,title,seconds})));
// Aftermath shots use the same encounter IDs as the introductions. The
// caster in the Archive has a distinct outcome from the one at the Shrine.
const endings=W.GuardianEndings=Object.freeze([
 ["A Quiet Tide", "The anchor steadies and the tide settles"],
 ["Ember Crossing", "The crater cools into a basalt path"],
 ["Rootheart in Bloom", "Flowers open beneath the roots"],
 ["After the Storm", "The storm clears over the city"],
 ["The Lost Capsule", "The ice gives up the capsule"],
 ["The Sky Plume", "A single plume drifts down"],
 ["The Brass Key", "The carriage brings the brass key"],
 ["Glass Blossom", "The glass seed opens"],
 ["Safe Passage", "Lanterns guide the ferry home"],
 ["A Clear Lens", "The lens releases a ribbon of light"],
 ["A Pulse Below", "The Heartstone beats again"],
 ["The Last Note", "The last note travels through the forge"],
 ["Mirror Lake", "The lake reflects the sun again"],
 ["The Waiting Sea", "Both anchors break and Krakenor is free"]
].map(([title,caption],j)=>Object.freeze({...stories[j],title,caption,seconds:4})));
const clearSkies=[0x78d6fa,0xffd3ac,0x9ceac5,0x70daff,0x5483c8,0x86dffb,0x9fcee7,0x825abd,0x493675,0x434380,0x127c95,0xf28162,0xffc4ae,0xffc487];
// Measure once per actor factory, not once per frame. New horns, crests or
// wing shapes must not accidentally double the Radiant height adjustment.
const neutralHeights=new WeakMap();
function leadScale(T,pals,model,name,radiant){
 const standard=.898;
 if(!radiant)return standard;
 let heights=neutralHeights.get(pals);
 if(!heights){heights=new Map();neutralHeights.set(pals,heights)}
 if(!heights.has(name)){
  const base=pals.make(name,false);
  function measure(rig){
   rig.userData.animate?.(0,0,0,0);
   const {min,max}=new T.Box3().setFromObject(rig,true);
   return max.y-min.y
  }
  try{heights.set(name,measure(base)/measure(model))}
  finally{pals.drop?.(base)}
 }
 return standard*1.2*heights.get(name)
}
// Follow the same model names as the region renderers. A route's numbered
// guard comes from the encounter ID, independent of any cosmetic follower.
const guards=['roadRival','stepsRival','cutRival','fernRival','copperRival','auroraRival','cloudRival','runGuard','marshGuard','straitGuard','shoalGuard','trenchGuard','riftGuard','petalGuard','ascentGuard'];
function rivalSkin(spec){
 const [region,key,place='0']=String(spec.id||'').split(':');
 if(spec.skin)return spec.skin;
 if(region==='duel')return key==='nella'?'nella':key==='ranger'?'rivenTree':'riven';
 if(spec.kind==='riven'||/riven/i.test(spec.id||''))return 'riven';
 if(region==='route'&&guards[key])return guards[key]+(key==='0'&&place==='0'?'':place);
 if(!key)return 'roadRival';
 if(region==='vault')return 'vaultRival'+key;
 if(['pier','steps','cut','fern','copper','cloud','aurora'].includes(region))return (region==='aurora'?'ghost':region)+key[0].toUpperCase()+key.slice(1);
 return (region==='fen'?'heart':region==='shoals'?'shoal':region==='foundry'?'run':region)+'_'+key
}

W.makeEncounterDirector=function({T,people3,pals}){
 let stage,cam,team,rival,hero,effects,unit,span,info,leadName,sceneType,sky,cloud,mode;
 let materials,story,chapter;
 const clip=new T.Matrix4(),corner=new T.Vector3();
 // Keep unexpected tails, antennae and high wing poses inside the frame.
 // Fit in camera space without relying on DOM layout or changing model scale.
 function protectFrame(ratio){
  const slope=Math.tan(cam.fov*PI/360)*.962;
  let dz=0;
  for(const a of [hero,team,rival]){
   if(!a.root.visible)continue;
   a.root.updateMatrixWorld();
   a.root.traverseVisible(o=>{
    if(!o.isMesh||o.isInstancedMesh)return;
    const g=o.geometry;
    if(!g.boundingBox)g.computeBoundingBox();
    const {min:lo,max:hi}=g.boundingBox;
    clip.multiplyMatrices(cam.matrixWorldInverse,o.matrixWorld);
    for(let i=0;i<8;i++){
     const v=corner.set(i&1?hi.x:lo.x,i&2?hi.y:lo.y,i&4?hi.z:lo.z).applyMatrix4(clip);
     if(v.y<0&&a===rival&&rival.root.position.y<-.08&&(!info.ending||[0,8,13].includes(chapter)))continue;
     dz=max(dz,v.z+max(abs(v.y),abs(v.x)/ratio)/slope)
    }
   })
  }
  if(dz>0){cam.translateZ(dz);cam.updateMatrixWorld()}
 }
 const seaBlue=0x58eadf,cream=0xfff9df,gold=0xffc33c;
 const up=new T.Vector3(0,1,0),anchor=new T.Vector3(),line=new T.Vector3();
 function material(color,lit){
  const key=color+(lit?0x1000000:0);
  if(!materials.has(key))materials.set(key,lit?new T.MeshLambertMaterial({color}):new T.MeshBasicMaterial({color}));
  return materials.get(key)
 }
 function part(parent,geo,c,x=0,y=0,z=0,lit=false){
  const o=new T.Mesh(geo,material(c,lit));o.position.set(x,y,z);parent.add(o);return o
 }
 // Batch the static set into a single draw. The scene uses solid geometry so
 // both the existing Cpu3 fallback and WebGL have the same stage and silhouettes.
 function landscape(){
  const source=new T.Group(),point=new T.Vector3(),normal=new T.Matrix3();
  const p=[],n=[],c=[],aqua=sceneType==='sea',frozen=sceneType==='snow',hot=sceneType==='fire';
  const base=aqua?0x1caac3:frozen?0xd6e9fa:hot?0x7d5a63:0x70c68b;
  const ground=mode==='riven'?0xf6cf8b:aqua?0xf5c875:frozen?0xf3f7fc:hot?0xb07e77:0xcad476;
  const cube=new T.BoxGeometry(),rock=new T.IcosahedronGeometry(1),drum=new T.CylinderGeometry(.93,1,1,10);
  function shape(geo,color,x,y,z,w,h,d){
   const o=part(source,geo,color,x,y,z,true);o.scale.set(w,h,d);return o
  }
  const box=(...args)=>shape(cube,...args);
  const stone=(...args)=>shape(rock,...args);
  if(story)scenery({shape,box,stone,drum});else{
  box(base,0,-.36,-5,68,.55,51);
  // The Seeker remains on dry ground while sea creatures surface beyond the ledge.
  if(aqua){
   if(mode==='trainer'){
    shape(drum,0xffdd8a,4.38,-.23,-.88,4.2,.38,5.55);
    shape(drum,ground,4.38,-.145,-.88,4.04,.29,5.41)
   }
   shape(drum,0xffdd8a,-4,-.23,.25,4.98,.38,5.55);
   shape(drum,ground,-4,-.145,.25,4.83,.29,5.41);
   for(let i=0;i<84;i++){
    const a=-11+22*((i*89%113)/113),b=-14+20*(i*37%89)/89;
    box(i%3?0x6be4e4:0xc1fbef,a,-.077,b,.26+.51*(i%7)/7,.01,.036)
   }
  }else{
   shape(drum,ground,0,-.145,.1,7,.29,5.8);
   for(let i=0;i<32;i++){
    const a=i*TAU/32;
    box(i%2?cream:0xeaa646,3.22*sin(a),.007,3.22*cos(a),.13,.012,.32).rotation.y=a
   }
  }
  const top=hot?0xf89755:frozen?0xf9f9fd:0x70c778;
  for(let i=-5;i<=5;i++){
   const x=i*3.7,z=-11.4-1.75*cos(i*3.14),h=1.37+1.51*(1+sin(4.91*i+1.2));
   shape(drum,hot?0x664556:0x527390,x,h*.4-1,z,2.95,h+1.54,2.73);
   shape(drum,top,x,h*.9-.16,z,2.81,.33,2.59);
   if(aqua&&i%2===0){
    box(0x92fcff,x-.5,h*.45-.1,z+2.62,.57,h*.94,.28);
    box(0xe4ffff,x-.52,h*.45-.15,z+2.79,.08,h,.11)
   }else{
    stone(hot?0xe4683b:0x3d9290,x,h+1.289,z,1.96,1.91,1.36);
    stone(frozen?cream:hot?0xf9a853:0x5ac3a3,x+.56,h+1.68,z+.54,1.37,1.21,1.38)
   }
  }
  if(mode==='riven'&&typeof W.makeLandmark==='function'){
   const front=W.makeLandmark('arena');front.scale.set(.70,.78,.63);front.position.set(0,0,-5.36);source.add(front)
  }
  for(const sign of [-1,1]){
   const x=sign*4.18;
   if(mode==='riven'){
    for(let i=0;i<4;i++)box(0x995038,x+sign*i*.87,.38,-2.26,.13,.78,.12);
    for(const y of [.25,.55])box(0xd78546,x+sign*1.17,y,-2.26,2.7,.104,.12);
    box(0x1c445d,x-.42*sign,1.22,-2.36,.116,2.43,.116);
    box(0xf95656,x-.42*sign,1.9,-2.36,.6,.85,.105);
    box(gold,x-.42*sign,1.88,-2.293,.269,.269,.06).rotation.z=.785
   }
   for(let i=0;i<5;i++){
    const z=-4.1-i*.95,a=x+sign*(i%3)*1.86;
    stone(hot?0x5a394c:0x487184,a,.3,z,1.19,.98,1.07);
    if(!aqua&& !hot){
     box(0x774832,a,1.24,z,.36,2.5,.36);
     stone(frozen?0x9bc8db:0x2d9965,a,2.48,z,1.34,1.82,1.5);
     stone(frozen?cream:0x8edb80,a+.23,3.18,z+.04,1.25,1.64,1.25)
    }else{
     const spire=stone(hot?0xfb7640:0x69e3f4,a,.95,z,.53,1.6,.52);
     spire.rotation.z=.3*sign
    }
   }
   for(let i=0;i<13;i++){
    const a=x+sign*((i%4)*.65-.34),z=-2.54+(i%8)*.42;
    stone(hot?0xa24450:frozen?0x93acc4:0x319776,a,.18,z,.42,.42,.47);
    stone(i%2?0xff9370:gold,a+.086,.42,z,.114,.13,.13)
   }
  }
  }
  source.updateMatrixWorld();
  source.traverse(o=>{
   if(!o.isMesh)return;
   const g=o.geometry,indices=g.index,xyz=g.attributes.position,ns=g.attributes.normal,col=o.material.color;
   normal.getNormalMatrix(o.matrixWorld);
   for(let j=0;j<(indices?indices.count:xyz.count);j++){
    const k=indices?indices.getX(j):j;
    point.fromBufferAttribute(xyz,k).applyMatrix4(o.matrixWorld);p.push(point.x,point.y,point.z);
    point.fromBufferAttribute(ns,k).applyNormalMatrix(normal);n.push(point.x,point.y,point.z);
    c.push(col.r,col.g,col.b)
   }
  });
  // The landmark factory shares primitives with the live world. It is only
  // ever sampled above. None of its resources are owned by the cutaway.
  const geo=new T.BufferGeometry();
  for(const [key,data] of [['position',p],['normal',n],['color',c]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3));
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  materials.set('land',mat);stage.add(new T.Mesh(geo,mat))
 }
 function actor(name,model,size){
  const root=new T.Group();root.name=name;root.add(model);root.scale.setScalar(size);stage.add(root);
  const shadow=part(stage,unit.disc,0x304657,0,.022,0);
  shadow.rotation.x=-PI*.5;
  const hip=model.children[0],body=hip?.children?.find(v=>v.isGroup);
  const head=body?.children?.find(v=>v.isGroup&&v.position.y>.6);
  const arms=body?.children?.filter(v=>v.isGroup&&v.position.y>.3&&v.position.y<.55);
  const a={model,root,shadow,size,head,arms,body};
  return a
 }
 function pose(o,x,y,z,heading,t,walk,cycle,react=0){
  o.root.position.set(x,y+.014,z);o.root.rotation.y=heading;
  o.model.userData.animate?.(t,walk,cycle,react);
  const s=o.size*(o===rival&&mode==='guardian'?.68:o===hero?.357:.42)*(1-.36*clamp(abs(y)));
  o.shadow.visible=y>-.05;o.shadow.position.set(x,.025,z);
  o.shadow.scale.set(s,s*.67,1)
 }
 function signal(o,v){
  if(!o.arms||o.arms.length!==2||v<=0)return;
  const arm=o.arms[1],hand=arm.children.find(x=>x.isGroup);
  arm.rotation.x=mix(arm.rotation.x,1.24,v);
  arm.rotation.z=mix(arm.rotation.z,.29,v);
  if(hand)hand.rotation.x=mix(hand.rotation.x,.53,v);
  o.body.rotation.y+=.21*v;
  o.head.rotation.x-=.12*v;
  return hand
 }
 function buildFX(){
  const ring=new T.TorusGeometry(1,.016,5,48),arc=new T.TorusGeometry(.91,.041,5,16,TAU*.20);
  effects={ripples:[],particles:[],orbit:new T.Group(),bolts:[],clouds:[]};
  const fx=effects;
  stage.add(fx.orbit);fx.orbit.rotation.x=-PI*.5;
  for(let i=0;i<4;i++){
   const a=part(fx.orbit,arc,i%2?gold:seaBlue);a.rotation.z=i*PI*.5;
   const o=part(fx.orbit,unit.diamond,cream,cos(i*PI*.5-.154),sin(i*PI*.5-.154),0);o.scale.set(.064,.084,.056)
  }
  for(let i=0;i<3;i++){
   const o=part(stage,ring,i%2?cream:sceneType==='fire'?gold:seaBlue);o.rotation.x=-PI*.5;fx.ripples.push(o)
  }
  for(let i=0;i<26;i++)fx.particles.push(part(stage,unit.diamond,i%3===0?cream:sceneType==='sea'?0x8cfeff:sceneType==='snow'?0xb6e7ff:sceneType==='fire'?0xff7839:i%3===1?gold:0x5be5cb));
  fx.lens=part(stage,unit.diamond,0x98fffb);
  fx.beam=part(stage,new T.CylinderGeometry(.024,.012,1,6),0x97fffc);
 }
 // Sky, far silhouette, main deck, secondary trim, lit accent and secondary light.
 // All large scenery is baked into a single draw call on entry.
 const colours=[
  [0x214688,0x0e5170,0x509da0,0x1197b7,0x64feef,0xe5ffff],
  [0xff9b61,0x4f2a44,0x8e5652,0x742e36,0xff7938,0xffdb6c],
  [0x79e2be,0x1d594d,0x9ec266,0x48954c,0xc8fd63,0xffdf82],
  [0x5d6caa,0x242f52,0x647399,0x3c4a76,0x75faff,0xffef51],
  [0x245f98,0x203c71,0x76badf,0x488bcd,0x99f6ff,0xaaffc9],
  [0xffc797,0x9d698d,0xc69374,0x915e6a,0xffedd1,0xfff7af],
  [0xb95d44,0x24304c,0x696679,0x42435a,0xffac48,0x66e8ff],
  [0x282953,0x1e2154,0x4b5a78,0x554977,0xb17aff,0x91f2bc],
  [0xee8b89,0x352e65,0x986668,0x426d94,0xffdf8e,0x78f7ff],
  [0x171747,0x2a2455,0x5a548c,0x413877,0xffdc91,0x77eafb],
  [0x153452,0x10273b,0x3d708c,0x285476,0x4ceded,0xffcd68],
  [0x9f3d4f,0x381f36,0x725154,0x5a3047,0xff8251,0xffe188],
  [0xffb686,0x9b4d77,0xf2ba99,0xda8c88,0xffeba2,0xfffbe3],
  [0x5468ac,0x243970,0x456f9a,0x2273a2,0x8cffff,0xffd377]
 ];
 const words=[
  ['The tide turns beneath the shrine','Abyssalord breaks the surface'],
  ['Two tremors shake the crater','Infernodrake rides the eruption'],
  ['The roots begin to stir','Oaklord parts the canopy'],
  ['The towers share a charge','Thundoraptor dives between them'],
  ['A crack runs through the ice','Frosttitan shatters the vault'],
  ['The wind changes direction','Tempestalon banks into the eye'],
  ['The counterweights fall','Steelarchon steps off the lift'],
  ['A seed glows in the broken glass','Scorpionyx guards the seed'],
  ['The lighthouse sweeps the strait','Riptalon cuts through the beam'],
  ['Three colours meet in the lens','Prismwing unfolds the spectrum'],
  ['A signal travels through the glass','Abyssalord answers the fourth knock'],
  ['The casting begins to glow','Lavabastion strikes the third beat'],
  ['The mirrors swallow the sunlight','Solmystra calls it back'],
  ['The chains draw tight','Krakenor holds back the sea']
 ];
 function scenery({shape,box,stone,drum}){
  const i=chapter,[sky,ink,floor,trim,light,gleam]=colours[i];
  const sea=[0,8,13].includes(i);
  const coin=new T.CylinderGeometry(1,1,1,18),spike=new T.ConeGeometry(1,1,5);
  const disk=(...args)=>shape(coin,...args);
  const ring=(colour,x,y,z,r,weight,flat=false)=>{
   const a=shape(new T.TorusGeometry(r,weight,5,32),colour,x,y,z,1,1,1);
   if(flat)a.rotation.x=PI*.5;return a
  };
  const gem=(c,x,y,z,w,h,d)=>shape(unit.diamond,c,x,y,z,w,h,d);
  const pillar=(x,z,h,s=1)=>{
   const tint=(i===12?0xffe0c7:i===0?0x769eb9:trim);
   box(ink,x,h*.5,z,s*.59,h,s*.57);
   box(tint,x-.058*s,h*.5,z+.06*s,s*.52,h,s*.57);
   for(const y of [.26,h-.25,h+.04]){
    box(y===h-.25?gleam:ink,x,y,z,.79*s,y===h-.25?.08:.23,.74*s)
   }
   gem(light,x,h+.46,z,.13,.36,.13);
   box(light,x,h*.52,z+.354*s,.052,h*.57,.031)
  };
  // Floor trim is geometry rather than a projected decal, so it stays legible
  // even when the camera dips near the surface on an ultra-wide screen.
  box(sea?trim:i===5?0xffdfb9:i===11||i===1?light:ink,0,-.65,-2,110,.91,96);
  if(sea){
   disk(ink,-4,-.32,.3,4.21,.34,6.5);
   disk(gleam,-4,-.139,.3,4.19,.055,6.48);
   disk(floor,-4,-.065,.3,4.15,.13,6.42);
   for(let k=0;k<72;k++){
    const z=9-22*((17*k)%79)/79,x=-12+24*(k%11)/11;
    box(k%4===0?gleam:light,x,-.179,z,.2+(k%4)*.2,.012,.043)
   }
   for(let k=0;k<15;k++){
    box(ink,-.14-.032*(k-7)**2,.017,.36+(k-7)*.535,.044,.022,.225)
   }
  }else{
   disk(ink,0,-.242,0,6.45,.23,5.25);
   disk(light,0,-.122,0,6.43,.038,5.23);
   disk(floor,0,-.061,0,6.34,.121,5.12);
   ring(trim,0,.001,0,3.56,.047,true);
   ring(gleam,0,.003,0,3.43,.017,true);
   for(let k=0;k<28;k++){
    const a=TAU*k/28;
    box(k%7?trim:gleam,3.21*sin(a),.006,3.21*cos(a),k%7?.085:.23,.009,k%7?.16:.33).rotation.y=a
   }
  }
  for(let k=-9;k<=9;k++){
   const x=k*2.17,z=-13+sin(9*k)*2,h=1.75+1.54*sin(k*7.69)+.37*cos(k*1.29);
   if([0,1,4,7,13].includes(i)){
    shape(spike,ink,x,-.46,z,2.61,h*2.17,2.13);
    if(i===4||i===13)shape(spike,light,x,h*.76-.43,z,.74,.65*h,.66);
   }else if(i===5||i===12){
    stone(i===12?0xffd4a9:0xffeacb,x,h*.41-1,z,2.01,h*.42+.12,1.68);
   }else if(i===9){
    for(let j=0;j<3;j++)gem((k+j)%3?gleam:light,x+sin(j*k),h+j*.97,z-j,.03,.046,.031)
   }else if(i===2){
    stone(ink,x,.33,z,2.66,4.23,2.22);stone(trim,x+.12,3.57,z,2.21,1.82,2.24)
   }else{
    const high=h+1.8;
    box(ink,x,high*.5-1.1,z,1.93,high,2.82);
    for(let j=0;j<6;j++)box((k+j)%3?trim:light,x-.48+(j%3)*.47,high-1.56-.52*(j>>1),z+1.43,.22,.21,.04)
   }
  }
  for(const side of [-1,1]){
   const sx=side*3.78;
   if(i===0){
    for(let j=0;j<4;j++)pillar(side*(2.82+j*1.63),-6.26+j*.61,(j===1?1.72:3.27)+side*.31,1.4);
    for(let k=0;k<9;k++){
     const x=sx+side*.34*(k%4),z=-3.4+.52*k;
     stone(ink,x,.1,z,.98,.71,.83);
     gem(k%2===0?0xff7b9a:light,x,.84,z,.24,.51+(k%3)*.22,.22).rotation.z=.26*(side-k%3)
    }
   }else if(i===1){
    for(let k=0;k<7;k++){
     const h=1.52+.89*cos(k*4.1),x=side*(3.96+k%3*.85),z=-5.82+k*.8;
     shape(drum,ink,x,h*.35-.5,z,.91,h+1.18,.8);
     shape(drum,light,x,h*.85+.08,z,.85,.096,.755);
     shape(drum,trim,x,h*.85+.35,z,.88,.42,.79)
    }
   }else if(i===2){
    for(let j=0;j<5;j++){
     const x=side*(3.62+j%3*2.14),z=-7.62+j*1.23;
     shape(drum,0x6b4338,x,1.7,z,.74,4.5,.65).rotation.z=-.16*side;
     for(let k=-1;k<=1;k++){
      stone(k===1?0x86bf46:trim,x-k*.89,3.47+.2*j,z+k*.37,1.68,1.28,1.21);
      stone(0x267356,x-k*.63,.37,z+k*.44,1.24,.96,1.12);
      gem(gleam,x-.93*side,.72+k*.3,z+k*.24,.11,.146,.106)
     }
    }
   }else if(i===3||i===6||i===11){
    for(let k=0;k<4;k++){
     const x=(2.9+k*1.79)*side,z=-5.8+1.3*k,h=2.6+k%3;
     pillar(x,z,h,1.34);
     if(i===3){
      for(let j=0;j<3;j++)disk(j===1?light:ink,x,h+j*.18,z,.57,.13,.51);
      disk(ink,x,h+.61,z,.038,.39,.038)
     }else{
      const g=box(trim,x-.72*side,1.47,z-.1,1.82,.21,.28);g.rotation.z=.89*side;
      box(ink,x,h,z,1.49,.44,.85);box(light,x,h,z+.426,1.33,.069,.034)
     }
    }
   }else if(i===4||i===7){
    for(let k=0;k<10;k++){
     const h=.86+.53*Math.cos(k*2.5)+.68*(k%4),x=side*(3.8-.3*(k%3)+1.5*(k%2)),z=-7+k*.49;
     stone(ink,x,.13,z,1.31,.98,1);
     gem(k%3===0?light:trim,x,h*.51,z,.67,h,.52).rotation.z=side*(.38-.13*(k%5));
     if(k%2===0)gem(gleam,x-.36*side,.57,z+.35,.22,.89,.21).rotation.z=side*.55
    }
   }else if(i===5){
    for(let j=0;j<3;j++){
     const x=(3.72+j*2.01)*side,y=1.05-j*.36,z=-5.31-j*3;
     shape(spike,ink,x,y-1.51,z,1.44,3.34,1.47).rotation.x=PI;
     disk(floor,x,y+.21,z,1.36,.29,1.32);
     pillar(x,z,y+2.26,.68)
    }
   }else if(i===8){
    for(let k=0;k<5;k++){
     const a=side*(k+.5)*.49,x=5.81*sin(a),z=-5.81*cos(a);
     box(ink,x,2,z,.162,4.15,.154);
     box(gleam,x,.7,z,.24,.133,.24);
     box(ink,x+cos(a)*side*1.41,.64,z+sin(a)*side*1.41,2.93,.116,.12).rotation.y=-a;
     box(ink,x+cos(a)*side*1.41,3.81,z+sin(a)*side*1.41,2.93,.218,.23).rotation.y=-a
    }
   }else if(i===9||i===10||i===12||i===13){
    for(let j=0;j<3;j++)pillar(side*(3.59+j*1.81),-4.86+j*.52,4.54-.62*j,1.22);
    if(i===13)box(ink,sx,4.51,-4.62,2.46,.3,.81)
   }
  }
  if(i===0||i===12){
   ring(gleam,0,2.17,-6.4,2.27,.161);
   ring(ink,0,2.17,-6.42,2.5,.13);
   for(let j=0;j<12;j++){
    const a=j*TAU/12;
    box(light,2.44*sin(a),2.17+2.44*cos(a),-6.13,.26,.26,.154).rotation.z=.785-a
   }
   if(i===0)stone(gleam,0,2.27,-9.9,1.51,1.51,.38)
  }else if(i===1){
   shape(spike,0x5b3345,0,1.42,-8.48,4.3,4.84,3.81);
   for(let k=-2;k<=2;k++){
    const x=.43*k;
    box(k%2===0?light:gleam,x,1.42,-6.52,.113,3.51,.14).rotation.x=-1.004
   }
  }else if(i===6){
   for(let j=0;j<16;j++)box(trim,0,.01,-4.7+.367*j,6.71,.01,.154);
   for(const side of [-1,1])box(ink,side*2.52,.025,-2.41,.13,.026,6.71)
  }else if(i===9||i===10){
   for(const radius of [2.46,2.15,1.83])ring(radius===2.46?ink:light,0,1.74,-5.78,radius,radius===2.46?.177:.045)
  }else if(i===11){
   disk(ink,1,.034,-.91,2.01,.08,2.01);
   ring(gleam,1,.061,-.91,1.67,.029,true)
  }
 }
 // Each stage holds just its own moving parts. Sample all channels from the
 // movie clock, never from frame deltas, so skip, resize and replay agree.
 function setPiece(){
  const [sky,ink,floor,trim,light,gleam]=colours[chapter],i=chapter;
  const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(1,1,1,16);
  const bits=(n,fn)=>Array.from({length:n},(_,j)=>fn(j,j*TAU/n));
  const gem=(c,x,y,z,m=stage)=>part(m,unit.diamond,c,x,y,z);
  const mesh=(m,c,x,y,z,w,h,d,parent=stage)=>{
   const o=part(parent,m,c,x,y,z);o.scale.set(w,h,d);return o
  };
  const ring=(c,x,y,z,r,tube=.025,arc=TAU,m=stage)=>part(m,new T.TorusGeometry(r,tube,4,36,arc),c,x,y,z);
  const trail=(c,points,width)=>{
   const v=points.map(p=>new T.Vector3(...p)),path=new T.CurvePath();
   for(let j=1;j<v.length;j++)path.add(new T.LineCurve3(v[j-1],v[j]));
   return part(stage,new T.TubeGeometry(path,v.length*4,width,5,false),c)
  };
  const tones=[0xff616c,0xffb93e,0xfff399,0x81ffc0,0x41daff,0x8297ff,0xff95de];
  const set=new T.Group();stage.add(set);set.name=story.title;
  const pulse=(u,a,b,k)=>Math.pow(1-ease(u,a,b),k)*ease(u,a-.04,a);
  const cycle=(u,j,dt=1)=>(u*dt+j*.61803)%1;
  const beat=(u,a,b)=>sin(PI*clamp((u-a)/(b-a)));
  const squall=[3,13].includes(i);
  if(squall){
   for(const sign of [-1,1]){
    const pts=[[.8,5.8],[2.4,4],[2.01,3.92],[3.1,2.95],[2.55,3],[2.97,2.37]].map(([x,y])=>[sign*x,y,-5.68]);
    if(i===13)for(let j=0;j<pts.length;j++)pts[j][1]=pts[j][1]*1.5-3.35;
    effects.bolts.push(trail(0xfff9c5,pts,.057))
   }
   effects.clouds=bits(8,j=>mesh(unit.cloud,j%2?0x393e69:0x4d5b83,j*2.5-8.75,4.79+.21*sin(j),-7.6,2.72,1.16,2.09))
  }
  // The two rims of each shockwave inherit local element colours.
  effects.ripples.forEach((o,k)=>o.material=material(k%2?gleam:light));
  effects.particles.forEach((o,k)=>o.material=material(k%3?k%2?light:gleam:cream));
  if(i===0){
   const vortex=bits(7,(j,a)=>{const o=ring(j%2?light:gleam,0,0,0,1,.039+j*.004,4.53);o.rotation.x=-PI*.5;return o});
   const drops=bits(16,j=>gem(j%2?light:cream,0,0,0));
   return (u,t,x,z)=>{
    const release=ease(u,.24,.6),p=peak(u,.024,.27,.39,.68);
    vortex.forEach((o,j)=>{
     const f=cycle(u,j,2.56),r=1.92-.98*f+.4*release;
     o.position.set(x,-.13+1.84*f*p,z);o.rotation.z=t*3.55+f*4+j*1.38;
     o.scale.set(r,r,(.23+p)*sin(PI*f));o.visible=u<.68
    });
    drops.forEach((o,j)=>{
     const f=cycle(u,j,1.81),a=f*3+j*2.4;
     o.position.set(x+1.53*sin(a),2.69*f-.18,z+1.53*cos(a));
     o.scale.setScalar(.145*p*beat(f,0,1));o.scale.y*=1.83;o.visible=p>0
    })
   }
  }
  if(i===1){
   const molten=bits(14,j=>mesh(unit.cloud,j%2?light:gleam,0,0,0,.3,.3,.3));
   const jets=bits(7,j=>gem(j%2?light:gleam,0,0,-4.5));
   return (u,t,x,z)=>{
    const puff=.39*pulse(u,.12,.26,1)+.52*pulse(u,.24,.4,1)+beat(u,.295,.64);
    jets.forEach((o,j)=>{
     const l=(2.5+1.51*cos(j*2))*puff;
     o.position.set((j-3)*.68,-.22+l*.37,-4.74+.43*sin(j));
     o.scale.set(.53*puff,l,.49*puff);o.rotation.z=(3-j)*.147;o.visible=puff>.01
    });
    molten.forEach((o,j)=>{
     const f=clamp((u-.293-.008*(j%4))/.41),s=j%2?-1:1;
     o.position.set(s*(.25+f*(1.5+.45*(j%7))),.1+f*(1-f)*(9+j%6),-4.8+f*(1.5+j%4*.55));
     o.rotation.x=7*f;o.rotation.z=j+f*4;o.visible=f>0&&f<1;o.scale.setScalar((.064+.021*(j%6))*sin(PI*f)**.35)
    })
   }
  }
  if(i===2){
   // Bent wooden branches, each with two leaves at the tip.
   const roots=bits(9,(j,a)=>{
    const m=new T.Group();set.add(m);
    const curve=new T.CatmullRomCurve3([new T.Vector3(),new T.Vector3(0,.95,.23),new T.Vector3(.19,1.9,-.31),new T.Vector3(0,3.26,-.79)]);
    part(m,new T.TubeGeometry(curve,10,.188,5,false),j%2?0x5a351f:0x744224);
    for(let k of [-1,1])mesh(unit.diamond,k===1?light:trim,k*.31,2.8,-.56,.269,.646,.16,m).rotation.z=-k*.84;
    m.position.set(1.61*sin(a),-.32,1.61*cos(a));m.rotation.y=a;
    return m
   });
   const leaves=bits(19,j=>gem(j%3===0?gleam:light,0,0,0));
   return (u,t,x,z)=>{
    set.position.set(x,0,z);
    roots.forEach((o,j)=>{
     const f=ease(u,.263+.015*(j%4),.638+.018*(j%3));
     o.rotation.x=1.42*f-.12*sin(u*19)*(1-f);o.scale.y=(1-.9*f)*(.38+.62*ease(u,0,.22));o.visible=f<1
    });
    leaves.forEach((o,j)=>{
     const v=cycle(u,j,1.25),a=j*2.4+v*3;
     o.position.set(x+2.6*sin(a),4*(1-v),z+1.95*cos(a));o.rotation.set(8*v,a,a+.91*v);
     o.scale.setScalar(.094*sin(PI*v));o.scale.y*=1.86;o.scale.z*=.21
    })
   }
  }
  if(i===3){
   const arcs=bits(3,j=>trail(j===0?gleam:light,[[-3,2.96,0],[-1.89,2.55,0],[-1.99,2.87,0],[-.62,2.13,0],[.34,2.61,0],[1.57,2.31,0],[1.44,2.84,0],[3,2.96,0]],.025));
   const streaks=bits(9,j=>mesh(cube,j%2?gleam:light,0,0,0,.036,1,.048));
   return (u,t,x,z)=>{
    arcs.forEach((o,j)=>{
     const f=peak(u,.12+j*.048,.27,.33,.39+j*.041);o.visible=f>0;o.position.set(0,0,-5.65+j*.334);
     o.scale.set(1,1+f*.041*sin(29*t+j*4),f);o.rotation.z=.052*f*sin(18*t+j)
    });
    streaks.forEach((o,j)=>{
     const f=clamp((u-.33-j*.008)/.228);
     o.position.set(x+1.04*cos(j*2.41)+(1-f)*1.87,3.71*(1-f)+.26,z+1.22*sin(j*2.41)-3.17*(1-f));
     o.scale.y=1.84*sin(f*PI);o.rotation.set(-.64,0,-.48);o.visible=f>0&&f<1
    })
   }
  }
  if(i===4||i===7){
   const shards=bits(i===4?13:11,(j,a)=>gem([light,gleam,trim][j%3],0,0,0));
   const ribbons=i===4?bits(5,j=>ring(j%2?0x77f8be:0x67d9ff,0,.84+j*.105,-8-j*.08,3.34+j*.13,.081,PI)):[];
   const seed=i===7?gem(0xffdc57,0,0,0):null;
   return (u,t,x,z)=>{
    ribbons.forEach((o,j)=>{o.scale.x=2.96;o.rotation.z=.19*sin(1.26*t-j*.13);o.scale.y=.77+.16*cos(t*2-j*.1)});
    if(seed){
     seed.position.set(x-.94,1.13+.18*sin(t*3),z+.6);seed.rotation.y=t*2;
     seed.scale.setScalar(.18*peak(u,0,.2,.35,.54));seed.visible=u<.54
    }
    shards.forEach((o,j)=>{
     const a=j*2.4+(i===7?u*5:.06),f=ease(u,(i===7?.21:.37)+.017*(j%3),.76);
     const r=(i===7?1.11:1.51)+f*(1.24+j%4*.35);
     const h=(i===4?1.34:.93)+j%4*.15;
     o.position.set(x+sin(a)*r,(i===7?1.45+.38*sin(a*2):.78)+f*(1-f)*4.39-f*1.71,z+cos(a)*r);
     o.rotation.set(.16+f*j,a,f*4.75-.235*sin(a));
     const s=1-.93*f;o.scale.set(.61*s,h*s,.438*s);o.visible=f<1
    })
   }
  }
  if(i===5){
   const ribbons=bits(6,j=>{const o=ring(j%2?gleam:cream,0,0,0,1,.027,4.6);o.rotation.x=-PI*.5;return o});
   const clouds=bits(9,j=>mesh(unit.cloud,j%2?cream:0xffe1c4,0,0,0,1,.5,1));
   return (u,t,x,z)=>{
    ribbons.forEach((o,j)=>{
     const h=cycle(u,j,1.26),r=.55+1.74*h;
     const k=peak(u,0,.25,.52,.85);
     o.position.set(x-.57*sin(h*3),3.68*h,z-.64);o.rotation.z=j+t*5;
     o.scale.set(r,r,sin(PI*h)*k);o.visible=k>.01
    });
    clouds.forEach((o,j)=>{
     const a=t*.65+TAU*j/9;
     o.position.set(3.62*sin(a),.62+sin(1.66*a)*.52,-5+cos(a)*2.06);
     o.scale.set(1.19,.59,.76)
    })
   }
  }
  if(i===6){
   const gate=bits(2,j=>{
    const g=new T.Group(),s=j===0?-1:1;set.add(g);
    mesh(cube,ink,s*1.29,1.84,0,2.61,3.68,.29,g);
    for(let k=0;k<6;k++){
     mesh(cube,trim,s*1.32,k*.57+.37,.16,2.33,.488,.142,g);
     mesh(cube,k===1||k===4?light:floor,s*.62,k*.57+.37,.25,.099,.483,.048,g).rotation.z=s*.86
    }
    mesh(cube,gleam,s*.114,1.89,.272,.047,3.57,.025,g);return g
   });
   const pulleys=bits(2,j=>{
    const wheel=new T.Group();stage.add(wheel);wheel.position.set((j?1:-1)*3.33,2.22,-3.67);
    for(let k=0;k<5;k++)mesh(cube,light,0,0,0,1.39,.21,.09,wheel).rotation.z=k*PI/5;
    ring(ink,0,0,0,.48,.1,TAU,wheel);ring(light,0,0,0,.24,.05,TAU,wheel);return wheel
   });
   return (u,t,x,z)=>{
    const k=ease(u,.16,.52);
    gate.forEach((o,j)=>o.position.set((j?1:-1)*k*2.96,-.46*ease(u,0,.19),-3.96));
    pulleys.forEach((o,j)=>o.rotation.z=(j?1:-1)*(.37*u+6.59*k))
   }
  }
  if(i===8){
   const lightHouse=new T.Group();stage.add(lightHouse);lightHouse.position.set(-1.31,1.69,-3.86);
   mesh(drum,ink,-1.31,.54,-3.86,.49,1.1,.49);
   for(let j=-2;j<=2;j++)mesh(drum,j===0?cream:gleam,0,j*.23,0,.61-.032*j*j,.202,.61-.032*j*j,lightHouse);
   const beam=mesh(new T.ConeGeometry(.88,7.6,9),gleam,0,0,0,1,1,1,lightHouse);
   beam.rotation.z=PI/2;beam.position.x=3.8;
   const mat=new T.MeshBasicMaterial({color:gleam,opacity:.21,transparent:true,depthWrite:false});
   materials.set('lamp',mat);beam.material=mat;
   const rays=bits(5,j=>{
     const ray=mesh(cube,j%2?cream:gleam,3.42,0,0,6.6,.033,.025,lightHouse);
     ray.rotation.z=(j-2)*.061;ray.position.y=(j-2)*.211;return ray
    });
    const waves=bits(4,j=>ring(j%2?cream:0x65cbea,0,0,0,1,.053,3.81));
   return (u,t,x,z)=>{
    lightHouse.rotation.y=1.76-3.06*ease(u,0,.72);
    beam.visible=u<.59;rays.forEach(o=>o.visible=u<.59);
    waves.forEach((o,j)=>{
     const v=clamp((u-.24-j*.053)/.373);
     o.position.set(x+.44*sin(j),.12+1.51*sin(PI*v),z-2.46+v*2.71);o.rotation.z=-t*3.46+j*.24;
     o.rotation.y=.98;o.scale.setScalar(1.41*sin(PI*v));o.visible=v>0&&v<1
    })
   }
  }
  if(i===9){
   const planet=bits(3,j=>{
    const g=new T.Group();stage.add(g);g.position.set(0,1.69,-5.1);g.rotation.x=(j-1)*.61;
    ring(gleam,0,0,0,1.69+j*.47,.019,TAU,g);mesh(unit.cloud,tones[j*3],1.69+j*.47,0,0,.205,.205,.205,g);return g
   });
   const rainbow=bits(7,j=>ring(tones[j],0,0,0,1.85+.113*j,.048,4.31));
   const stars=bits(18,j=>gem(tones[j%7],0,0,0));
   return (u,t,x,z)=>{
    planet.forEach((o,j)=>o.rotation.z=j*2+(j%2?-1:1)*(t*.58+ease(u,.19,.57)*1.1));
    rainbow.forEach((o,j)=>{
     const k=ease(u,.2+.017*j,.58);o.scale.setScalar(k*(1+.06*sin(2*t+j*.21)));o.visible=k>.01;
     o.position.set(x-.39,.91,z-1.19);o.rotation.z=2.89*(1-k)-.62+.08*sin(t)
    });
    stars.forEach((o,j)=>{
     const a=TAU*j/18+1.11*t,p=peak(u,.08,.36,.54,.91);
     o.position.set(x+1.97*cos(a)*p,1.57+1.31*sin(a)*p,z+.41+1.39*cos(a*2)*p);o.scale.setScalar(.111*p);o.visible=p>.01
    })
   }
  }
  if(i===10){
   const iris=bits(8,(j,a)=>{
    const g=new T.Group();set.add(g);g.rotation.z=a;g.position.set(0,1.7,-5.4);
    mesh(cube,trim,0,1.14,.014*j,.916,1.95,.075,g);
    mesh(cube,light,0,1.6,.087+.014*j,.535,.054,.034,g);
    return g
   });
   const knocks=bits(4,j=>ring(j===3?gleam:light,0,1.63,-4.97,1,.042));
   const meters=bits(16,j=>mesh(cube,j%4?light:gleam,(j-7.5)*.37,0,-4.74,.21,1,.082));
   return (u,t,x,z)=>{
    const k=ease(u,.41,.69);
    iris.forEach((o,j)=>{o.rotation.z=j*PI/4+1.32*k;o.children[0].position.y=1.14+2.12*k;o.children[1].position.y=1.6+2.12*k});
    knocks.forEach((o,j)=>{
     const f=clamp((u-.058-j*.119)/.265);
     o.scale.setScalar(2.45*f);o.visible=f>0&&f<1
    });
    meters.forEach((o,j)=>{
     const a=ease(u,0,.11)*(1-ease(u,.54,.86));
     o.scale.y=.15+a*(.61+.46*sin(5*t+j*1.37))*(1+.4*cos(u*TAU/.119));
     o.position.y=.5*o.scale.y
    })
   }
  }
  if(i===11){
   const bell=new T.Group();stage.add(bell);bell.position.set(-.57,3.89,-4.35);
   mesh(new T.CylinderGeometry(.42,1.18,1.91,14),0xdd7c36,0,-.94,0,1,1,1,bell);
   for(const [y,r] of [[-.32,.596],[-1.52,1.08],[-1.86,1.24]])mesh(drum,gleam,0,y,0,r,.123,r,bell);
   mesh(unit.cloud,light,0,-2.09,0,.28,.29,.26,bell);
   const slabs=bits(3,j=>ring(gleam,0,.076+j*.031,0,1,.034));
   const v=bits(12,j=>gem(j%2?light:gleam,0,0,0));
   return (u,t,x,z)=>{
    bell.rotation.z=.37*sin((u-.062)*PI/.19)*(1-ease(u,.54,.92));
    slabs.forEach((o,j)=>{
     const k=clamp((u-.144-j*.189)/.34);
     o.rotation.x=-PI/2;o.position.x=x;o.position.z=z;o.scale.setScalar(3.34*k);o.visible=k>0&&k<1
    });
    v.forEach((o,j)=>{
     const a=TAU*j/v.length,h=.525+.38*sin(a*3+1.02)+.53*cos((u-.14)*TAU/.189);
     o.position.set(x+1.9*cos(a),0,z+1.9*sin(a));
     o.scale.set(.15,.24+1.46*max(.1,h)*peak(u,0,.46,.52,.86),.15)
    })
   }
  }
  if(i===12){
   const sunDisc=mesh(drum,gleam,0,2.18,-5.78,1.56,.17,1.56);sunDisc.rotation.x=PI/2;
   const eclipse=mesh(drum,ink,0,2.18,-5.54,1.51,.23,1.51);eclipse.rotation.x=PI/2;
   const mirrors=bits(8,(j,a)=>{
    const g=new T.Group();set.add(g);
    mesh(unit.diamond,gleam,0,0,0,.39,.71,.11,g);mesh(unit.diamond,0xff8ec5,0,0,.047,.29,.577,.077,g);return g
   });
   const rays=bits(18,j=>mesh(cube,light,0,0,-5.24,.037,1,.038));
   return (u,t,x,z)=>{
    eclipse.position.x=4.3*(ease(u,.045,.35)+ease(u,.405,.769)-1);
    mirrors.forEach((o,j)=>{
     const a=j*PI/4+t*.56+ease(u,.44,.74),r=2.02-.51*sin(PI*ease(u,.28,.64));
     o.position.set(x+r*cos(a),1.64+.61*sin(a*2+u*TAU),z+r*sin(a));
     o.rotation.set(.1,t*2+a,.34*sin(a));o.scale.setScalar(.72*(1-ease(u,.605,.86)))
    });
    rays.forEach((o,j)=>{
     const a=j*TAU/18+u*.66;
     o.position.set(cos(a)*2.18,2.18+sin(a)*2.18,-5.24);
     o.scale.y=1.03*peak(u,.267,.393,.569,.871);o.rotation.z=a+PI/2;o.visible=o.scale.y>0
    })
   }
  }
  // The sea hangs above the vault. Opposing chains lift and take the load.
  const links=bits(24,j=>ring(j%2?gleam:0xf8ca74,0,0,0,.152,.047));
  const waves=bits(3,j=>ring(j===2?light:gleam,0,0,0,1,.023,5.4));
  return (u,t,x,z)=>{
   const lift=ease(u,.11,.62);
   links.forEach((o,j)=>{
    const s=j<12?-1:1,k=(j%12)/11;
    o.position.set(mix(x+s*.43,s*3.82,k),mix(-.81+lift*1.42,4.27,k)-sin(PI*k)*(1.18-1.09*lift),mix(z-.77,-4.68,k));
    o.scale.set(1,1.75,1);o.rotation.set(-.46,-s*(j%2?.82:.04),.71*-s)
   });
   waves.forEach((o,j)=>{
    const f=cycle(u,j,2.02);o.position.set(x,-.12+.15*f,z);
    o.rotation.x=-PI*.5;o.rotation.z=j*1.32+t*1.51;o.scale.setScalar(1.23+f*.94)
   })
  }
 }
 // Keep geometry for the transformed arena present until the final frame.
 // Animated parts are created once and all movement is clock-sampled so
 // scrubbing, resizing, replay and software rendering yield the same result.
 function aftermath(){
  const i=chapter,[,ink,floor,trim,light,gleam]=colours[i];
  const set=new T.Group();stage.add(set);set.name=endings[i].title;
  const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(1,1,1,12);
  const group=(x=0,y=0,z=0,m=set)=>{const g=new T.Group();m.add(g);g.position.set(x,y,z);return g};
  const shape=(m,geo,c,x,y,z,w=1,h=1,d=1)=>{const a=part(m,geo,c,x,y,z);a.scale.set(w,h,d);return a};
  const box=(m,...a)=>shape(m,cube,...a),gem=(m,...a)=>shape(m,unit.diamond,...a);
  const ring=(m,c,x,y,z,r,w=.034,arc=TAU)=>shape(m,new T.TorusGeometry(r,w,5,32,arc),c,x,y,z);
  const bits=(n,f)=>Array.from({length:n},(_,j)=>f(j,j*TAU/n));
  const grow=(o,k)=>{o.visible=k>.001;o.scale.setScalar(max(k,.001))};
  const tones=[0xff6478,0xff9f58,0xffef80,0xaaff91,0x61ecff,0x8d8eff,0xf9a0ff];
  const day=new T.Color(clearSkies[i]);
  const flakes=bits(17,j=>gem(set,j%3===0?cream:j%3===1?light:gleam,0,0,0));
  for(const [j,o] of effects.particles.entries())o.material=material(j%3?light:gleam);
  effects.ripples.forEach((o,j)=>o.material=material(j%2?light:gleam));
  function mosaic(){
   if(i===0){
    const anchor=group(0,2,-5.46);
    ring(anchor,gold,0,1,0,.31,.095);
    box(anchor,gold,0,0,0,.22,1.58,.175);
    box(anchor,cream,0,.44,0,1.38,.129,.187);
    ring(anchor,gold,0,.11,0,1.01,.108,PI).rotation.z=PI;
    for(const s of [-1,1])gem(anchor,cream,s*1.02,.04,0,.257,.403,.142).rotation.z=s*.32;
    const swells=bits(4,j=>ring(set,j%2?light:cream,0,0,0,1,.025,4.8));
    return (u,t)=>{
     const k=ease(u,.11,.62);grow(anchor,.36+.76*k);
     anchor.position.y=3.68-1.53*k;anchor.rotation.z=.56*(1-k)*sin(t*5);
     swells.forEach((a,j)=>{
      const q=(u*1.8+j*.25)%1;
      a.rotation.set(-PI/2,0,j*1.2+t*.86);a.position.set(1.87,-.155,-.23);
      a.scale.setScalar(.67+q*2.08)
     })
    }
   }
   if(i===1){
    const path=bits(13,j=>{
     const o=group(.59*sin(j*2.91),0,-5.34+j*.645),s=j%2?-1:1;
     shape(o,drum,0x57344d,0,0,0,.84,.69,.71);
     shape(o,drum,0xff8136,0,.29,0,.858,.069,.729);
     shape(o,drum,0x5a4d6a,0,.38,0,.804,.125,.64);
     for(const x of [-.42,0,.42])box(o,gleam,x,.447,0,.196,.02,.049).rotation.y=s*.42;
     return o
    });
    const steam=bits(11,j=>shape(set,unit.cloud,j%2?0xffceb5:0xff9b88,0,0,0));
    return (u,t)=>{
     path.forEach((o,j)=>{const k=ease(u,.13+j*.028,.49+j*.028);o.position.y=-1.01+.7*k;o.rotation.y=-.16+j*.91+.91*(1-k)});
     steam.forEach((o,j)=>{const k=clamp((u-.11-.026*j)/.49);grow(o,.51*sin(PI*k));o.position.set(1.38*cos(j*2.92)+.57*k,.22+2.5*k,-6+.38*j)})
    }
   }
   if(i===2||i===7){
    const glass=i===7;
    const blooms=bits(glass?1:15,j=>{
     const start=j/15,root=group(glass?.05:sin(j*2.4)*(1.1+.239*j),.02,glass?-2.1:-1.09+1.58*cos(j*2.4)-.14*j);
     const h=glass?1.9:.56+.37*sin(start*27)+.48*(j%3);
     shape(root,drum,glass?light:0x3d883e,0,h*.5,0,.063,h,.073);
     for(const s of [-1,1])gem(root,glass?0x78ffe1:0x79d343,.27*s,h*.42,0,.155,.49,.143).rotation.z=-s;
     const petals=bits(glass?10:6,(k,a)=>{
      const hinge=group(0,h,0,root);hinge.rotation.y=a;
      const petal=group(0,0,0,hinge);
      const col=glass?(k%2?0x7cdaff:0xce9df9):[cream,0xff7395,0xffcb58][j%3];
      gem(petal,col,0,glass?.62:.23,0,glass?.34:.172,glass?.78:.261,glass?.24:.083);
      return petal
     });
     gem(root,glass?0xffdf55:0xffaf21,0,h+.09,0,glass?.35:.18,glass?.6:.13,glass?.4:.18);
     return {root,petals}
    });
    return (u,t)=>blooms.forEach(({root,petals},j)=>{
     const k=ease(u,.11+j*.018,.57+j*.015);
     grow(root,k);root.rotation.y=glass?t*.59:j;root.rotation.z=.063*sin(t*2+j);
     petals.forEach((o,h)=>o.rotation.x=(glass?(h%2?.98:1.59):1.28)*ease(u,.32+j*.019,.74+j*.015))
    })
   }
   if(i===3){
    const arcs=bits(2,j=>{
     const s=j?1:-1,pts=[[0,5.9],[1.23,4.27],[1.07,4.18],[2.31,3.18],[1.98,3.33],[2.89,2.67]];
     return part(set,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>new T.Vector3(x*s,y,-5.62))),24,.077,5),gleam)
    });
    const cloudBank=bits(7,j=>shape(set,unit.cloud,j%2?0x333e6a:0x485583,0,4.3+.28*sin(j),-8,2.56,1.39,1.96));
    const links=bits(21,j=>gem(set,j%2?light:gleam,-2.9+.29*j,2.65-.73*sin(PI*j/20),-5.58));
    return (u,t)=>{
     arcs.forEach((o,j)=>{o.visible=u<.38;o.position.y=3.7*ease(u,.13,.38);o.rotation.z=.026*sin(t*19+j)});
     cloudBank.forEach((o,j)=>o.position.x=(j<4?-1:1)*(8*ease(u,.16,.8))+2.15*(j-3));
     links.forEach((o,j)=>grow(o,ease(u,.27+.025*abs(10-j),.52+.025*abs(10-j))*(.12+.049*sin(j+6*t))))
    }
   }
   if(i===4){
    const capsule=group(0,0,-2.55);
    shape(capsule,drum,ink,0,.69,0,.49,1.38,.49);
    shape(capsule,drum,0x53dcfa,0,.68,0,.5,.87,.5);
    for(const a of [.18,1.23])shape(capsule,drum,cream,0,a,0,.55,.23,.55);
    for(let j=0;j<2;j++)box(capsule,gold,0,.68,.51,.14,.58,.047).rotation.z=j*PI/2;
    const ice=bits(8,(j,a)=>gem(set,j%2?light:0xf2feff,0,0,0,.385,1.18,.36));
    const waves=bits(4,j=>ring(set,j%2?gleam:light,0,0,-8,.95,.022,PI));
    return (u,t)=>{
     const k=ease(u,.19,.59);capsule.position.y=-1.48+1.87*k+.07*sin(t*3);capsule.rotation.y=(1-k)*PI;
     ice.forEach((o,j)=>{const a=j*TAU/8,d=.64+.71*k;o.position.set(sin(a)*d,.42-.55*k,-2.55+d*cos(a));o.rotation.set(.27*k,a,.47*k)});
     waves.forEach((o,j)=>{o.position.y=1.1+.21*j+.27*sin(t+j*.63);o.scale.set(8,2.16*k,1);o.rotation.z=.17*cos(t*.96)})
    }
   }
   if(i===5){
    const feather=group(.17,2,-1.53);
    box(feather,gold,0,-.04,0,.064,2.43,.086);
    for(const s of [-1,1])for(let j=0;j<8;j++){
     const d=.07+.36*sin(PI*(j+.61)/8.56);
     gem(feather,j%3?cream:0xffd576,s*d*.53,-.54+.219*j,0,.143,d,.076).rotation.z=-.91*s
    }
    const clouds=bits(9,j=>shape(set,unit.cloud,j%2?cream:0xffe3ca,0,0,0,1.67,.91,1.3));
    return (u,t)=>{
     const k=ease(u,.07,.8);feather.position.set(-.02+sin(t*3)*(.53-.45*k),4.34-2.83*k+.091*sin(t*3),-1.78);
     feather.rotation.set(.14,.58*sin(4*t),-.45+.37*cos(t*3));
     clouds.forEach((o,j)=>o.position.set((j%2?1:-1)*(k*4.6+j*.41),1+.71*sin(2.2*j+t*.71),-5+j*.24))
    }
   }
   if(i===6){
    const lift=group(0,0,-2.98);
    box(lift,ink,0,.21,0,2.38,.42,1.24);
    for(const side of [-1,1]){
     box(lift,gleam,side*1.04,3.34,0,.075,6.11,.094);
     box(lift,light,side*.59,.23,.641,.95,.12,.066);
     ring(set,light,side*1.43,3.91,-2.97,.44,.083);
     box(set,ink,side*1.43,1.89,-3.19,.271,3.8,.17)
    }
    const key=group(0,1.68,0,lift);
    ring(key,0xffd649,0,.41,0,.458,.122);
    box(key,gold,0,-.393,0,.183,.89,.19);
    for(const y of [-.79,-.45])box(key,gold,.167,y,0,.47,.166,.16);
    return (u,t)=>{lift.position.y=3.48*(1-ease(u,.11,.67))+.115*peak(u,.63,.7,.71,.79);key.rotation.z=-.38+.085*sin(t*4);key.rotation.y=3.14*ease(u,.16,.82)}
   }
   if(i===8||i===13){
    const last=i===13;
    const boat=group();
    shape(boat,new T.CylinderGeometry(1,.72,.46,9),0x5f3947,0,.16,0,1.42,1,.67);
    shape(boat,drum,cream,0,.43,0,1.43,.074,.68);
    box(boat,0xf66b42,-.07,.72,0,1.59,.59,.74);
    for(let j=-1;j<=1;j++)box(boat,0xffed9b,j*.434,.76,.385,.32,.267,.039);
    box(boat,ink,-.07,1.06,0,1.77,.1,.9);
    box(boat,ink,-.31,1.27,0,.23,.57,.25);
    box(boat,0xff8960,-.31,1.52,0,.264,.125,.281);
    const lights=bits(last?0:9,j=>{
     const o=group(-4.2+j*1.045,0,-5.04-.31*cos(j));
     shape(o,drum,j%2?cream:light,0,0,0,.171,.419,.171);
     for(const s of [-1,1])box(o,0xd67238,0,.214*s,0,.34,.07,.34);
     return o
    });
    const chains=bits(last?28:0,j=>ring(set,gold,0,0,0,.142,.051));
    const cloudBank=bits(last?7:0,j=>shape(set,unit.cloud,j%2?0x394576:0x545492,0,4.3+.27*cos(j),-8,2.61,1.51,1.74));
    const beam=last?null:group(-1.58,1.47,-3.35);
    if(beam){
     shape(beam,drum,ink,0,-.87,0,.31,1.45,.31);
     shape(beam,drum,cream,0,0,0,.46,.66,.46);
     for(let j=-2;j<=2;j++)box(beam,light,3.36,.15*j,0,6.81,.032,.04).rotation.z=.041*j
    }
    return (u,t)=>{
     boat.position.set(-.49+2.88*(1-ease(u,.25,.89)),.035*sin(t*3)-.104,-3.82);
     boat.rotation.set(.051*cos(t*4),.41*(1-u),.06*sin(t*3));
     lights.forEach((o,j)=>o.position.y=-.43+(.93+.36*(j%5))*ease(u,.05+j*.028,.51+j*.025)+.156*sin(t*2.5+j));
     if(beam)beam.rotation.y=1.02+.76*sin(1.68*t);
     chains.forEach((o,j)=>{
      const s=j<14?-1:1,k=(j%14)/13,r=ease(u,s===1?.3:.14,s===1?.67:.51);
      const inner=k<.37;
      const y=mix(.42,4.52,k)-sin(PI*k)*.41;
      o.position.set(mix(1.51+s*.41,3.81*s,k)+r**.72*(inner?-.72*s:s*(1.13+.26*cos(4*k))),y-r*(inner?3.91:5.13)+r*(1-r)*(inner?3.85:1.89),mix(-.8,-4.68,k)+r*sin(j));
      o.scale.set(1,1.62,1);o.rotation.set(-.46,-s*(j%2?.89:.066),.74*-s+r*6.11*sin(j));o.visible=o.position.y>-.27
     });
     cloudBank.forEach((o,j)=>o.position.x=(j<4?-1:1)*(8.5*ease(u,.23,.82))+2.14*(j-3))
    }
   }
   if(i===9){
    const iris=bits(8,(j,a)=>{
     const o=group(0,1.76,-5.23);o.rotation.z=a;
     box(o,trim,0,1,0,.93,2,.15);
     gem(o,tones[j%7],0,1,.132,.33,.716,.06);
     return o
    });
    const colours=tones.map((c,j)=>ring(set,c,0,.18,-4.7,1,.025,PI));
    const core=gem(set,cream,0,1.79,-4.95,.18,.18,.18);
    return (u,t)=>{
     const k=ease(u,.096,.67);
     iris.forEach((o,j)=>{o.rotation.z=j*PI/4+2.62*k;o.children.forEach(b=>b.position.y=1.02+1.95*k)});
     colours.forEach((o,j)=>{grow(o,(2.62-j*.14)*ease(u,.29+j*.022,.66+j*.017));o.scale.x*=1.41});
     core.rotation.y=t*3;grow(core,.11+.52*k);core.scale.y*=1.45
    }
   }
   if(i===10){
    const stone=group(0,1.68,-3.17);
    gem(stone,0xe73f57,0,0,0,.83,.89,.62);
    for(const s of [-1,1])shape(stone,unit.cloud,0xfb4560,.306*s,.325,0,.461,.444,.363);
    gem(stone,0xffcc75,0,.02,.55,.256,.42,.16);
    const pulses=bits(4,j=>ring(set,j%2?gleam:light,0,1.69,-3.58,1,.033));
    const meters=bits(19,j=>box(set,j%3?light:gleam,(j-9)*.31,0,-3.74,.14,.45,.11));
    return (u,t)=>{
     const k=ease(u,.16,.49),beat=sin(PI*((t*1.43)%1))**8;
     grow(stone,k*(1+.21*beat));stone.rotation.y=.56*sin(t*2.13);
     pulses.forEach((o,j)=>{const q=clamp((u-.147-j*.156)/.33);grow(o,2.62*q);o.visible=q>0&&q<1});
     meters.forEach((o,j)=>{o.scale.y=.155+.83*k*(.53+.43*sin(t*7+j))*(1+.49*beat);o.position.y=o.scale.y/2})
    }
   }
   if(i===11){
    const bell=group(0,4.12,-4.35);
    shape(bell,new T.CylinderGeometry(.44,1.14,1.92,14),0xcb6a2e,0,-.94,0);
    for(const [y,r] of [[-.32,.596],[-1.52,1.08],[-1.86,1.24]])shape(bell,drum,gleam,0,y,0,r,.123,r);
    shape(bell,unit.cloud,light,0,-2.09,0,.28,.29,.26);
    const pulses=bits(5,j=>ring(set,j%2?gleam:0xff8d5d,0,0,-4.35,1,.022));
    const forge=bits(9,j=>box(set,j%2?gleam:light,-2.07+j*.51,.15,-3.21,.374,1,.38));
    return (u,t)=>{
     const fade=1-ease(u,.18,.96);
     bell.rotation.z=.497*sin(t*4.38)*fade;
     pulses.forEach((o,j)=>{const q=clamp((u-.073-j*.069)/.55);o.position.y=2.11-2.47*q;o.rotation.x=PI*.46;o.scale.setScalar(.4+4.84*q);o.visible=q>0&&q<1});
     forge.forEach((o,j)=>{o.scale.y=.33+(1+.87*cos(4.38*t-j*.66))*fade+.58*sin(j*PI/8);o.position.y=o.scale.y/2})
    }
   }
   const sun=shape(set,drum,cream,0,2.17,-5.91,1.71,.23,1.71);
   sun.rotation.x=PI/2;
   const eclipse=shape(set,drum,ink,0,2.17,-5.56,1.73,.24,1.73);
   eclipse.rotation.x=PI/2;
   const flowers=bits(14,(j,a)=>gem(set,j%2?0xff92bb:gleam,0,0,-5.16,.24,.59,.21));
   const reflection=bits(27,j=>box(set,j%2?light:cream,.27*sin(j*1.71),.047,-4.11+j*.275,1,.012,.104));
   return (u,t)=>{
    const k=ease(u,.1,.78);eclipse.position.x=5.43*k;
    flowers.forEach((o,j)=>{const a=TAU*j/14+1.416*k+.16*t;o.position.set(2.27*sin(a),2.17+2.27*cos(a),-5.16);o.rotation.z=-a;o.scale.y=.17+.47*k});
    reflection.forEach((o,j)=>o.scale.x=.04+ease(u,.11+.014*j,.52+.015*j)*(.63+.49*sin(3*t+j)))
   }
  }
  const paint=mosaic();
  return (u,t,tall)=>{
   set.position.x=-tall*([4,6].includes(i)?1.26:[5,7,10].includes(i)?.79:0);
   paint(u,t);stage.background.copy(sky).lerp(day,ease(u,.19,.86));stage.fog.color.copy(stage.background);
   flakes.forEach((o,j)=>{
    const f=(.79*u+j*.618)%1,a=2.4*j;
    const r=(.84+.34*(j%7));
    o.position.set(r*cos(a)+.21*sin(1.8*t+j),.07+3.45*f,-1.61+r*sin(a));
    grow(o,.084*sin(PI*f)*ease(u,.09,.47));o.scale.y*=1.82;o.rotation.y=t*3+j
   })
  }
 }
 function endingPose(t,u,fx,fz,x,z,tall){
  const i=chapter,sea=i===0||i===8||i===13;
  const strike=peak(u,.016,.112,.137,.284),settle=ease(u,.153,.641),sway=sin(PI*ease(u,.14,.71));
  const release=ease(u,.112,.481),stagger=[.24,.48,.16,.41,.57,.55,.37,.49,.36,.38,.46,.21,.33,.32][i];
  const dx=[.26,.39,.42,.59,.35,.56,.38,.34,.15,.54,.47,.36,.41,.53][i];
  const heading=atan2(fx-x,fz-z)+.37-.21*tall;
  const retreat=stagger*release+.18*strike;
  const y=[-.29-.27*settle+.16*sway,.27*strike,.034*strike,.73*(1-settle),0,.93*(1-settle),0,0,-.31+.68*sway-.45*settle,.68*(1-settle),.22+.16*sin(t*2)+.09*settle,0,.32*(1-settle),-.44-.37*settle+.26*sway][i];
  const bank=[-.24,.18,-.051,.22,.094,-.28,.049,-.081,.29,-.4,.22,-.069,-.18,.32][i];
  const turn=[-.51,.74,-.32,-.66,-.39,.52,-.63,.71,-.8,-1.18,-.74,.58,-.73,.62][i];
  const bow=[.16,.23,.084,.161,.153,.117,.083,.08,.21,.14,.17,.09,.11,.29][i];
  const walk=sea?.45*sway:peak(u,.05,.14,.32,.47);
  pose(rival,fx+retreat+dx*settle,y,fz-.67*settle,heading+turn*sway,t,walk,7.3*release);
  rival.motion?.update({t,action:'loss',age:u*1.34,duration:1.53,speed:walk,phase:release*7.3});
  rival.root.rotation.x=bow*strike-bow*sway*(sea?1:.34);
  rival.root.rotation.z=bank*(strike+.57*sway);
  rival.shadow.visible=!sea;
  const cheer=ease(u,.31,.68);
  if(hero.motion)hero.motion.update({t,action:'win',duration:2.19,age:max(0,t-1.43)});
  if(team.motion)team.motion.update({t,action:'win',duration:2.39,age:max(0,t-1.59)});
  else team.root.position.y+=.22*abs(sin(2*PI*cheer));
  team.root.rotation.y-=.89*cheer;hero.root.rotation.y-=.49*cheer;
  effects.paint(u,t,tall);burst(t-(i===13?1.21:.47),fx,fz,sea?1.34:1.12);
  const orbit=[.41,-.28,.39,.34,-.31,.49,-.26,.36,-.02,.33,-.32,.31,-.34,.42][i];
  const pan=orbit*(1-ease(u,0,.81))-.146*settle;
  return {yaw:pan,tilt:.124*strike+.042*sway-.047*settle,shake:.026*strike*cos(t*37),lift:.036*strike*sin(t*33),extra:.053+.21*settle}
 }

 function guardianPose(t,u,x,z,tx,tz,tall){
  const i=chapter,sea=[0,8,13].includes(i);
  const impact=[.49,.56,.51,.54,.44,.53,.65,.50,.59,.56,.479,.525,.53,.51][i];
  const hit=peak(u,impact-.049,impact+.007,impact+.024,impact+.111);
  const v=ease(u,.29,.59),reach=1-v;
  const bounce=(a,b)=>sin(PI*clamp((u-a)/(b-a)));
  const fall=(a,b)=>1-ease(u,a,b);
  let posX=x,posZ=z,y=0,roll=0,pitch=0,turn=0,walk=0,cycle=0,bank=0,react=.93*peak(u,impact-.061,impact+.068,impact+.17,impact+.324);
  switch(i){
  case 0:{
   const dive=fall(.17,.51);
   y=-3.74*dive+.71*bounce(.33,.69)-.27;posZ-=.96*dive;
   turn=-1.3*dive;pitch=-.39*bounce(.18,.61)+.19*bounce(.54,.79);break
  }
  case 1:{
   const fly=fall(.241,.584);
   posX+=1.17*fly;posZ-=4.12*fly;pitch=.33*bounce(.19,.47)-.21*bounce(.432,.63);bank=.11*fly;
   y=1.39*fly+.83*bounce(.14,.48);walk=.74*fly;cycle=13*t;break
  }
  case 2:
   y=-3.24*fall(.113,.51);turn=.39*reach;pitch=-.19*bounce(.18,.56);
   react=max(react,.63*bounce(.13,.43));break;
  case 3:{
   const plunge=1-clamp((u-.247)/.31)**1.7;
   y=1.29*plunge+.81*bounce(.12,.54);posX+=2.31*plunge;posZ-=4.29*plunge;
   roll=-.27*plunge;turn=.28*plunge;pitch=-.29*bounce(.23,.52)+.32*bounce(.46,.644);
   walk=plunge*.76;cycle=t*11;break
  }
  case 4:
   posZ-=.61*fall(.345,.662);walk=.94*bounce(.32,.72);cycle=7.9*ease(u,.32,.72);
   turn=-.28*reach;roll=.071*sin(cycle)*walk;break;
  case 5:{
   const fly=fall(.12,.653),a=fly*3.01;
   posX+=sin(a)*1.61-1.86*fly;posZ-=4.69*fly;
   y=1.19*fly+.97*bounce(.07,.499);turn=1.87*fly;
   bank=.52*bounce(.071,.477)-.19*bounce(.451,.7);
   walk=.86*fly;cycle=t*10;break
  }
  case 6:{
   const step=ease(u,.345,.68);
   posZ-=5.81*(1-step);posX-=x*(1-step);
   walk=.93*bounce(.294,.721);cycle=step*4.1*PI;turn=1.2*fall(.427,.725);
   roll=.062*walk*cos(cycle);break
  }
  case 7:{
   const slide=fall(.205,.555);
   posZ-=2.58*slide;posX+=1.98*slide-1.1*bounce(.157,.439);
   walk=.93*bounce(.13,.608);cycle=t*19;turn=-.8*bounce(.19,.42);pitch=-.118*hit;break
  }
  case 8:{
   const leap=clamp((u-.216)/.425);
   posX-=1.96*fall(.149,.494);posZ-=3.64*fall(.215,.643);
   y=-3.51*fall(.119,.328)+4*leap*(1-leap)*1.38-.29;
   turn=1.69*fall(.167,.561);roll=.34*bounce(.29,.561);pitch=-.38*sin(TAU*leap);
   walk=.82*bounce(.17,.661);cycle=7*t;break
  }
  case 9:{
   const arc=fall(.11,.72);
   y=.43*arc+.56*bounce(.13,.65);posZ-=3.88*arc;posX+=.74*sin(arc*TAU);
   roll=.4*sin(arc*TAU);turn=arc*5.9;cycle=t*9;walk=.79*arc;break
  }
  case 10:{
   const call=fall(.401,.704);
   posX-=x*call;posZ-=5.15*call;y=.19+.51*call+.085*sin(3.5*t);
   turn=1.37*call;pitch=.127*sin(2*TAU*u);cycle=10*t;walk=.51*bounce(.41,.71);break
  }
  case 11:
   posZ-=.81*fall(.122,.51);y=(-.019+.063*abs(sin((u-.144)*PI/.19)))*(1-ease(u,.515,.668));
   walk=.47*bounce(.119,.473);cycle=clamp((u-.145)/.38)*TAU;
   pitch=(-.153+.144*cos((u-.144)*TAU/.19))*bounce(.06,.67);break;
  case 12:{
   const rise=fall(.288,.732);
   y=.89*bounce(.256,.736)+.084;posX-=x*rise;posZ-=3.37*rise;
   turn=TAU*rise;roll=.182*sin(rise*TAU);react=max(react,.75*bounce(.16,.484));break
  }
  case 13:
   y=-3.84*fall(.182,.605)-.42+.446*bounce(.421,.72);posZ-=.69*reach;
   pitch=-.23*bounce(.241,.73);turn=.84*reach;roll=.145*sin(u*TAU*2)*reach;break
  }
  const facing=atan2(x-tx,z-tz)+.31-.21*tall;
  pose(rival,posX,y-.057*hit,posZ,facing+turn,t,walk,cycle,react);
  rival.root.rotation.x=pitch;rival.root.rotation.z=roll+bank;
  rival.shadow.visible=!sea&&y>=-.04;
  effects.paint(u,t,x,z);
  const storm=chapter===13||chapter===3;
  if(storm){
   const pulse=peak(u,.073,.189,.281,.347);
   stage.background.copy(sky).lerp(cloud,pulse*.46);stage.fog.color.copy(stage.background);
   for(const [j,o] of effects.bolts.entries()){
    const v=peak(u,.128+.061*j,.217+.053*j,.289+.034*j,.383+.026*j);
    o.visible=v>0;o.scale.y=v;o.position.y=(1-v)*5.8;
   }
   for(const [j,o] of effects.clouds.entries())o.position.x=(j-3.5)*2.49+t*.33
  }
  if(i===10){

   if(u<.423)burst(((u-.058)% .119)*5.6,0,-3.9,.75);
   else burst(t-.415*span,0,-3.98,1.72)
  }else if(i===11&&u<.516){
   burst(((u-.144)%.189)*5.2,x,z,.91)
  }else burst(t-span*(impact-.04),x,z,i===3||i===13?1.57:1.19);
  const shake=[1,3,4,6,11,13].includes(i)?hit*.059:0;
  return {yaw:[-.33,.29,-.28,-.21,.27,-.54,.17,-.32,.34,-.296,.173,-.237,.251,-.3][i]*fall(0,.828),
   tilt:[.09,-.13,.081,-.17,.095,-.181,.053,.176,-.148,-.071,-.149,.14,-.082,.12][i]*fall(.12,.73),
   shake:shake*cos(38*t),lift:shake*sin(51*t),extra:[1,3,5,8,9].includes(i)?.425*fall(.25,.61):0}
 }
 function burst(t,x,z,power){
  for(const [i,o] of effects.ripples.entries()){
   const v=(t-i*.16)/.935;o.visible=v>=0&&v<1;
   if(!o.visible)continue;
   o.position.set(x,.053,z);
   const size=(.13+1.4*(1-(1-v)**2))*power;
   o.scale.set(size,size,.8*(1-v))
  }
  for(const [i,o] of effects.particles.entries()){
   const v=(t-.028*(i%7))/(.66+.071*(i%6));o.visible=v>=0&&v<1;
   if(!o.visible)continue;
   const a=i*2.4,r=(.38+v*(.5+.13*(i%7)))*power;
   const y=4*v*(1-v)*(.5+.154*(i%5))*power;
   o.position.set(x+r*cos(a),y+.046,z+r*sin(a));
   const width=(.024+.025*(i%3))*sin(PI*v)*power;
   o.scale.set(width,width*1.94,width);o.rotation.z=cos(a)*(.2+2.54*v)
  }
 }
 function dispose(){
  if(!stage)return;
  for(const a of [hero,team,rival])a?.motion?.dispose();
  const geos=new Set();
  stage.traverse(o=>{if(o.geometry)geos.add(o.geometry)});
  for(const g of geos)g.dispose();
  for(const m of materials.values())m.dispose();
  stage.clear();stage=cam=hero=team=rival=effects=unit=materials=info=sky=cloud=null;span=0
 }
 function begin(spec,look,lead){
  dispose();
  const partner=spec?.partner||lead?.name;
  if(!spec||!pals.supports(partner)||!pals.supports(spec.foe))return 0;
  try{
   info=spec;leadName=partner;
   const rad=!!(spec.radiant??lead?.radiant);
   mode=spec.kind;
   const human=mode==='trainer'||mode==='riven';
   const boss=mode==='guardian';
   chapter=boss?stories.findIndex(a=>a.id===spec.id&&a.foe===spec.foe):-1;
   if(boss&&chapter===-1)chapter=stories.findIndex(a=>a.foe===spec.foe);
   story=stories[chapter];
   span=story?story.seconds:mode==='riven'?3.55:human?2.44:boss?3.75:2.22;
   sceneType=mode==='riven'?'city':water.has(spec.foe)?'sea':ice.has(spec.foe)?'snow':fire.has(spec.foe)?'fire':'grove';
   stage=new T.Scene();materials=new Map();
   sky=new T.Color(story?colours[chapter][0]:sceneType==='fire'?0xffc28c:sceneType==='snow'?0xc7f1ff:0x94defb);
   cloud=new T.Color(story?0xc9fbff:0x797bac);stage.background=sky.clone();stage.fog=new T.FogExp2(sky,.031);
   cam=new T.PerspectiveCamera(39,1,.055,85);
   const sun=new T.DirectionalLight(0xfff1d8,1.96);sun.position.set(-17,35,14);
   stage.add(sun,new T.HemisphereLight(0xfeffff,0xffd5c0,1.82));
   unit={disc:new T.CircleGeometry(1,24),diamond:new T.OctahedronGeometry(1),cloud:new T.IcosahedronGeometry(1)};
   landscape();
   const shadow=material(0x304657,false);shadow.transparent=true;shadow.opacity=.28;shadow.depthWrite=false;
   hero=actor('Seeker',people3.makeHero(look||{}),.919);
   const companion=pals.make(partner,rad);
   team=actor('Partner',companion,leadScale(T,pals,companion,partner,rad));
   if(human){
    rival=actor('Challenger',people3.makeNPC(rivalSkin(spec)),.937)
   }else{
    const size=boss?(spec.foe==='Prismwing'?1.58:spec.foe==='Infernodrake'?1.83:2.04):1.135;
    rival=actor('Challenger',pals.make(spec.foe,!!spec.foeRadiant),size)
   }
   buildFX();
   if(story&&spec.ending){
    span=endings[chapter].seconds;
    if(W.GenPartnerMotion){
     rival.motion=W.GenPartnerMotion.install(rival.model,spec.foe,!!spec.foeRadiant);
     team.motion=W.GenPartnerMotion.install(team.model,partner,rad)
    }
    if(W.GenSeekerMotion&&hero.model.userData.seekerRig)hero.motion=W.GenSeekerMotion.install(hero.model);
    effects.paint=aftermath()
   }else if(story)effects.paint=setPiece();
   return span
  }catch(e){dispose();throw e}
 }
 function render(renderer,elapsed,width,height){
  if(!stage)return null;
  const t=max(0,min(span,elapsed)),u=t/span,ratio=max(.25,width/max(1,height));
  const tall=ease(1.43-ratio,0,.98),boss=mode==='guardian',human=mode==='riven'||mode==='trainer';
  const advance=info.ending?1:ease(u,.38,.74),guard=peak(u,.33,.6,.92,1.17);
  const rush=info.ending?1:ease(u,.49,.8);
  const hx=mix(boss?-2.68:-2.39,boss?-1.74:-1.41,tall),hz=mix(.02,1.95,tall);
  const px=mix(boss?-1.09:-.54,boss?-.42:-.09,tall),pz=.64-.19*tall;
  const fx=mix(boss?1.64:1.68,boss?.63:.99,tall),fz=mix(-.16,boss?-2.25:-1.81,tall);
  const x=px-(1-rush)*(.31-.29*tall),z=pz+.47*(1-rush)+.12*sin(PI*rush);
  const oppose=atan2(hx-fx,hz-fz);
  pose(hero,hx-.16*advance,0,hz+.154*advance,oppose-.48+.17*advance,t,.16*peak(u,.41,.46,.61,.67),advance*3.15);
  signal(hero,guard*.88);
  pose(team,x,0,z,atan2(x-fx,z-fz)-.174+.19*advance,t,.52*peak(u,.48,.58,.71,.8),rush*3.92,.37*peak(u,.12,.23,.28,.42));
  effects.lens.visible=effects.beam.visible=effects.orbit.visible=false;
  let lensMotion;
  if(story&&info.ending)lensMotion=endingPose(t,u,fx,fz,x,z,tall);
  else if(story)lensMotion=guardianPose(t,u,fx,fz,x,z,tall);
  else if(human){
   const step=ease(u,0,.36),ready=peak(u,.25,.45,.65,.84),shift=ease(u,.62,.82);
   pose(rival,fx+.15*(1-step)+.13*shift,0,fz-1.65*(1-step),mix(PI,oppose+PI+.48,ease(u,.12,.38)),t,.88*peak(u,0,.09,.27,.39),step*TAU*1.34);
   const hand=signal(rival,ready);
   if(hand&&u>.27&&u<.78){
    const lens=effects.lens;
    anchor.set(.135,-.109,0);hand.localToWorld(anchor);
    lens.visible=true;lens.position.copy(anchor);lens.scale.setScalar(ready*.103);
    const b=effects.beam,k=peak(u,.4,.47,.58,.63);
    if(k>0){
     line.set(x,.046,z).sub(anchor);
     b.visible=true;b.position.copy(anchor).addScaledVector(line,k*.5);b.scale.set(k,k*line.length(),k);b.quaternion.setFromUnitVectors(up,line.normalize())
    }
   }
   const o=effects.orbit;
   o.visible=u>.46;o.rotation.z=t*1.26;o.position.set(x,.043,z);
   o.scale.setScalar(.87*ease(u,.46,.61));
   burst((u-.464)*3.52,x,z,.82)
  }else{
   const jump=clamp((u-.174)/.455),entry=ease(u,.145,.606),impact=peak(u,.59,.644,.665,.764);
   const sea=sceneType==='sea',size=rival.size;
   const y=boss?mix(-1.92*size,sea?-.41:0,entry)+.225*sin(PI*ease(u,.39,.79))-.09*impact:
    mix(sea?-1.9:0,0,ease(u,.17,.32))+3.84*jump*(1-jump)-.096*impact;
   const heading=atan2(fx-x,fz-z)+.31+.37*(1-entry);
   pose(rival,fx+(boss?.23:.98)*(1-entry),y,fz-(boss?.45:2.2)*(1-entry),heading,t,.63*peak(u,.23,.36,.46,.66),jump*TAU,.68*peak(u,.64,.75,.8,.94));
   rival.root.rotation.x=boss?-.176*sin(PI*entry):-.235*sin(TAU*jump);
   rival.root.visible=true;
   rival.shadow.visible=rival.root.visible&&y>-.12&& !sea;
   if(sea&&u<.604)burst(t-span*.168,fx+.98,fz-2.2,.96);
   else burst(t-span*.601,fx,fz,1)
  }
  const tighten=ease(u,.55,.985),move=ease(u,.05,.76);
  const yaw=(mix(-.15,.135,move)+(lensMotion?.yaw||0))*(1-.63*tall);
  const pitch=(boss?.238:.284)+.067*(1-tighten)+.168*tall+(lensMotion?.tilt||0)*(1-.58*tall);
  const high=info.foe==='Prismwing'&&boss?.91:info.foe==='Stormvex'&&!human?.43:0;
  // Reserve the portrait wingspan before the last wingbeat, preventing
  // a camera kick when an articulated tip reaches the edge of the screen.
  const spread=info.ending&&story?[0,.43,0,1.16,.61,1.68,.79,1.19,.39,1.11,0,.51,0,1.09][chapter]*tall:0;
  const lens=max((boss?5.64:4.42)-tighten*(info.ending?.08:.62)+high,(mix(boss?9.12:8.12,boss?6.50:5.31,tall)+spread)/ratio);
  const d=lens/(2*Math.tan(cam.fov*PI/360)),h=d*cos(pitch);
  const cx=-.122-.021*move+(lensMotion?.shake||0),cy=(boss?1.47:1.065)-.067*tall+.32*high+(lensMotion?.extra||0)+(lensMotion?.lift||0);
  cam.aspect=ratio;cam.updateProjectionMatrix();
  cam.position.set(cx+h*sin(yaw),cy+d*sin(pitch),h*cos(yaw));cam.lookAt(cx,cy,0);
  cam.updateMatrixWorld();protectFrame(ratio);renderer.render(stage,cam);
  if(story){
   if(info.ending){
    const {title,caption}=endings[chapter];
    return {title:story.foe+' · '+title,caption,progress:u}
   }
   const line=words[chapter];
   const caption=u<.36?line[0]:u<.82?line[1]:leadName+' stands ready';
   return {title:story.foe+' · '+story.title,caption,progress:u}
  }
  const title=info.title||(mode==='riven'?'Riven':info.trainer||info.foe);
  const caption=human?u<.55?(mode==='riven'?'Riven steps forward':(info.trainer||'A Seeker')+' issues a challenge'):leadName+' takes position':
    u<.35?(boss?'Thunder rolls in':leadName+' senses movement'):u<.77?(boss?info.foe+' rises':info.foe+' springs forward'):leadName+' stands ready';
  return {title,caption,progress:u}
 }
 return {begin,render,dispose}
};
})(window);
