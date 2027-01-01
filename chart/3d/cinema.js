// Reusable travel cutaways. The chart retains input, saves and route ownership.
(function(V){
'use strict';
const T=V.THREE,{PI,sin,cos,min,max,abs,floor}=Math,TAU=2*PI;
const clamp=x=>max(0,min(1,x)),ease=(a,b,v)=>{let t=clamp((v-a)/(b-a));return t*t*(3-2*t)},mix=(x,y,a)=>x+(y-x)*a;
const sceneList=[
 ['lyra','Dr. Lyra','A tap at the window','lab',0x85d8e7,0x176885,0x41ead5,0xffcd6a],
 ['ferry','The first crossing','Sunwake Pier to Tidal Coast','sail',0x9ee2fb,0x218cb5,0x2cdccf,0xfa5846],
 ['city','Genesis City','The glass dome','dome',0x98e0fa,0x1b84a5,0x64e5e8,0xffb444],
 ['coast','Tidal Coast','Storm Tower','beacon',0x8aa2ce,0x3472a2,0xb981fb,0xff7664],
 ['reef','Moonwake Reef','Anchor Shrine','arch',0x76699c,0x185784,0x68f2fe,0xfa8de1],
 ['ember','Emberfall','Crater Heart','caldera',0xffa36a,0x904040,0xffb436,0xff4a2a],
 ['wood','Verdant Hollow','Rootheart','tree',0x9ceadc,0x236962,0x88dc64,0xffbf5d],
 ['spire','Stormspire','High Array','coil',0x7378ac,0x264578,0x7cdeff,0xfccc43],
 ['pass','Frostlock Pass','Aurora Vault','ice',0xa3c7f7,0x346ca9,0xa9fcff,0xf9e7ff],
 ['reach','Skyreach','Windway','mill',0xaaf0fb,0x5786c3,0xeefff4,0xffab67],
 ['iron','Ironveil','Old Foundry','gear',0xe6854b,0x5c3f51,0xffc581,0xe87549],
 ['fen','Glassfen','Glass Sanctum','ice',0xa9e3b6,0x285f6d,0x59e1a4,0xffd845],
 ['dusk','Duskport','Lantern room','beacon',0x604586,0x242960,0xffd899,0xff7254],
 ['starfall','Starfall Isles','Observatory','dome',0x222f65,0x1c205e,0xabafff,0xffda61],
 ['undersea','The Undersea','Signal Archive','arch',0x196392,0x122e5a,0x54eeff,0xebb0fb],
 ['emberdeep','Emberdeep','The Crucible','bell',0x713353,0x582445,0xff9a2b,0xed4e31],
 ['wellspring','The Wellspring','Source Hall','tree',0xe99bd4,0x71427e,0xffaacd,0xffdc84],
 ['awakening','The Citadel','Sky Vault','spire',0xffd4a5,0x8866a2,0xffeca1,0x64e8fb]
];
const scenes=sceneList.map(([id,title,subtitle,kind,sky,sea,light,trim],index)=>Object.freeze({id,title,subtitle,kind,sky,sea,light,trim,index}));
const lookup=Object.fromEntries(scenes.map(d=>[d.id,d]));
const navy=0x173351,slate=0x315476,cream=0xfff5d8,white=0xf4ffff,gold=0xffc04d,cedar=0x8d4f37,leaf=0x34935a;
const letters=['See the gold scarf? That’s Tide, a wild Tideclaw.','When he taps this window, a relay across the bay flashes back.','He usually bolts when someone gets this close. I think he likes you.'];
function kit(d){
 const stage=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.04,125),geo={},pal=new Map(),updates=[],owned=new Set(),animations=[];
 stage.fog=new T.FogExp2(d.sky,.027);stage.background=new T.Color(d.sky);
 stage.add(new T.HemisphereLight(0xfff8eb,0xa2c5e7,1.47));
 const sun=new T.DirectionalLight(0xffeff2,1.5);sun.position.set(-7,10,5);stage.add(sun);
 const back=new T.DirectionalLight(d.light,.95);back.position.set(3,5,-5);stage.add(back);
 let seed=d.index+317;
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 function group(p=stage,x=0,y=0,z=0){const g=new T.Group();p.add(g);g.position.set(x,y,z);return g}
 function add(p,g,c,x,y,z,a,b,k,lit){
  const key=c+(lit?16777216:0);
  if(!pal.has(key))pal.set(key,lit?new T.MeshBasicMaterial({color:c,side:T.DoubleSide}):new T.MeshLambertMaterial({color:c,flatShading:true,side:T.DoubleSide}));
  const m=new T.Mesh(g,pal.get(key));m.position.set(x,y,z);m.scale.set(a,b,k);p.add(m);return m
 }
 const box=(p,c,x,y,z,a,b,k,l)=>add(p,geo.box??=new T.BoxGeometry(),c,x,y,z,a,b,k,l);
 const stone=(p,c,x,y,z,a,b=a,k=a,l)=>add(p,geo.rock??=new T.IcosahedronGeometry(1,0),c,x,y,z,a,b,k,l);
 const gem=(p,c,x,y,z,a,b=a,k=a,l)=>add(p,geo.gem??=new T.OctahedronGeometry(1),c,x,y,z,a,b,k,l);
 const tower=(p,c,x,y,z,r,h,end=1,l)=>add(p,geo['t'+end]??=new T.CylinderGeometry(end,1,1,10),c,x,y,z,r,h,r,l);
 const ring=(p,c,x,y,z,r,thick=.04,l=true)=>add(p,geo['r'+thick]??=new T.TorusGeometry(1,thick,5,36),c,x,y,z,r,r,r,l);
 function aim(x,y,z,span,aspect,yaw,pitch,shift=0){
  cam.aspect=aspect;cam.updateProjectionMatrix();
  cam.projectionMatrix.elements[9]=shift;
  const r=span*.5/Math.tan(cam.fov*PI/360);
  cam.position.set(x+r*sin(yaw)*cos(pitch),y+r*sin(pitch),z+r*cos(yaw)*cos(pitch));cam.lookAt(x,y,z)
 }
 function animate(t,w,h,u,still){for(const f of updates)f(t,w,h,u,still)}
 function dispose(){
  for(const a of animations)a.dispose();
  stage.traverse(n=>{if(n.geometry)owned.add(n.geometry)});
  for(const o of owned)o.dispose();for(const m of pal.values())m.dispose();stage.clear()
 }
 return {d,stage,cam,group,box,stone,gem,tower,ring,rand,aim,animate,dispose,updates,animations}
}
function sceneSky(k,ferry=false){
 const {d,stage,group,box,stone,tower,gem,updates,rand}=k,{light,trim,sky,sea}=d;
 const dark=['reef','dusk','spire','starfall','undersea','emberdeep'].includes(d.id);
 const snow=d.id==='pass',sub=d.id==='undersea',heat=d.kind==='caldera'||d.kind==='bell';
 const isles=group();
 for(let i=0;i<36;i++){
  const x=-54+108*rand(),y=1.6+13*rand(),z=-25+rand()*14,b=2+rand()*7;
  tower(isles,i%2?sea:slate,x,y*.5-1,z,b,y,.04);
  if(snow||!dark&&!heat&&i%3===1)tower(isles,snow?white:light,x,y*.855-1,z,b*.33,y*.306,.068)
 }
 const s=stone(stage,sub?light:dark?cream:0xffffdd,5.8,10.7,-18,2.47,2.47,2.47,true);
 if(sub)s.visible=false;
 for(let i=0;i<(dark?53:22);i++){
  const x=-35+rand()*70,y=3+rand()*16,z=-14+rand()*7;
  if(dark)gem(isles,i%3?cream:light,x,y,z,.043,.093,.042,true);
  else stone(isles,white,x,y+4,z,3.86+rand(),.48,1.43,true)
 }
 const plain=box(stage,sea,0,-.33,0,140,.53,108,true);
 for(let i=0;i<(ferry?210:88);i++){
  const x=rand()*(ferry?62:34)-(ferry?28:17),z=-10+rand()*22;
  const a=.16+rand()*.62,q=stone(stage,i%4?light:white,x,-.045,z,a,.025,.04,i%5===0);
  const b=rand()*TAU;
  updates.push(t=>{q.scale.x=a*(1+.43*sin(b+t*2));q.position.x=x+.3*sin(t*.65+b)})
 }
 if(sub)plain.position.y-=.01;
}
function cottage(k,p,x,z,a,c,y=.2){
 const {group,box,tower}=k,h=group(p,x,y,z);h.scale.setScalar(a);
 box(h,cream,0,.53,0,1.57,1.06,1.27);
 box(h,navy,0,1.04,0,1.93,.11,1.49);
 tower(h,c,0,1.37,0,1.14,.66,.4).scale.z=.98;
 box(h,navy,0,.39,.64,.34,.79,.093);
 for(const i of [-1,1])box(h,gold,.52*i,.55,.66,.32,.34,.07,true)
}
function lamp(k,p,x,y,z,s=1){
 const {group,box,tower,stone}=k,g=group(p,x,y,z);g.scale.setScalar(s);
 tower(g,navy,0,.55,0,.045,1.11);tower(g,gold,0,1.1,0,.129,.081);
 stone(g,cream,0,1.28,0,.14,.2,.14,true);tower(g,navy,0,1.54,0,.22,.23,.03)
}
function monument(k){
 const {d,stage,group,box,gem,stone,tower,ring,aim,rand,updates}=k,{sea,light,trim,kind}=d;
 sceneSky(k);
 const land=group(stage,0,0,0);
 tower(land,navy,0,.05,0,5.55,1.12,.91);tower(land,trim,0,.575,0,5.1,.14,.98);
 tower(land,kind==='tree'?leaf:cream,0,.684,0,4.97,.18);
 const building=group(land,0,.77,0);
 for(let i=0;i<12;i++){
  const side=i%2?1:-1,a=(.37+rand()*.39)*side,r=6.4+rand()*4.7,x=r*sin(a*2.9),z=r*cos(a*2.9),h=rand()*.8+.5;
  stone(land,slate,x,-.36,z,h*1.7,1.77,h*1.65);
  if(kind==='tree'||kind==='ice'){
   for(let n=1;n<=3;n++)tower(land,n%2?sea:light,x,.75+n*.45*h,z,.94*h*(1.26-.2*n),1.32*h,.03)
  }else cottage(k,land,x,z,.7*h,i%2?trim:sea,.76)
 }
 for(const side of [-1,1]){
  const pier=group(land);pier.rotation.y=side*.72;
  for(let n=0;n<8;n++){
   const z=4.7+n*.43;
   box(pier,cedar,0,.67,z,1.39,.15,.38);
   if(n%3===0){tower(pier,navy,.61*side,.36,z,.09,.92);lamp(k,pier,.61*side,.8,z,.72)}
  }
  for(let j=0;j<4;j++){
   const x=(3.64-j*.19)*side,z=-1.8+j*.99;
   tower(building,kind==='tree'?cedar:sea,x,.64,z,.25,1.29,.72);
   if(kind==='tree')stone(building,light,x,1.15,z,.71,.8,.75);
   else gem(building,j%2?trim:light,x,1.7,z,.245,.69,.26,true)
  }
 }
 tower(building,navy,0,.25,0,2.78,.5,.88);
 tower(building,gold,0,.53,0,2.41,.12);
 const sigil=group(building,0,3.3,0);
 switch(kind){
 case 'tree':
  for(const side of [-1,1]){
   for(let i=0;i<4;i++){
    const x=(.48+i*.67)*side,y=4.3+.45*cos(i);
    const b=tower(building,cedar,x*.55,y*.49,0,.38,y,.48);b.rotation.z=-side*(.14+i*.124);
    stone(building,light,x,y,0,1.65,1.47,1.72);
    stone(building,i%2?leaf:light,x*1.2,y+.2,-1.3,1.8,1.6,2.35)
   }
   tower(building,cedar,side*.84,2,.1,.48,3.84,.65).rotation.z=-.27*side;
  }
  stone(building,light,0,5.63,.12,2.09,1.42,1.87);
  ring(building,gold,0,2.2,1.12,.92);gem(building,trim,0,2.16,1.21,.31,.55,.34,true);
  break;
 case 'dome':
  tower(building,cream,0,1.76,0,2.11,2.45);
  for(let n=0;n<12;n++){
   const a=n*TAU/12;
   const w=box(building,navy,2.07*sin(a),1.92,2.07*cos(a),.74,1.27,.12);w.rotation.y=a;
   box(building,light,2.16*sin(a),1.92,2.16*cos(a),.62,1.11,.08).rotation.y=a
  }
  tower(building,sea,0,3.11,0,2.46,.35);
  stone(building,light,0,3.32,0,2.05,2.17,2.05);
  for(let i=0;i<4;i++)ring(building,cream,0,3.11,0,2.05,.023).rotation.y=i*PI*.25;
  tower(building,trim,0,5.57,0,.24,.62);gem(building,gold,0,6.22,0,.32,.55,.32,true);
  if(d.id==='starfall'){
   const lens=group(building,0,4.88,.31);
   tower(lens,navy,0,1.23,0,.57,2.46);tower(lens,trim,0,2.47,0,.68,.29);
   lens.rotation.x=.84;lens.rotation.z=-.77
  }
  break;
 case 'beacon':
 case 'mill':
  tower(building,cream,0,2.77,0,1.35,4.47,.65);
  for(let i=1;i<=3;i++)tower(building,i===3?sea:trim,0,1+i*1.03,0,1.33-i*.108,.5,.98);
  tower(building,navy,0,4.99,0,1.46,.3);tower(building,light,0,5.63,0,.72,1.16,1,true);
  tower(building,trim,0,6.45,0,1.17,.71,.16);
  tower(building,gold,0,7.02,0,.096,.68);
  if(kind==='mill'){
   const rotor=group(building,0,3.84,1.4);
   for(let n=0;n<4;n++){
    const a=group(rotor);a.rotation.z=n*PI/2;
    box(a,cedar,0,1.47,0,.106,2.95,.106);box(a,cream,.246,1.79,0,.43,2.06,.071);
    box(a,trim,.246,2.71,.017,.43,.15,.085)
   }
   stone(rotor,gold,0,0,.08,.39);updates.push(t=>rotor.rotation.z=t*.66)
  }else{
   const lens=group(building,0,5.65,0);
   for(const s of [-1,1])box(lens,cream,2.81*s,0,0,4.21,.11,.076,true);
   updates.push(t=>lens.rotation.y=t*1.49)
  }
  break;
 case 'caldera':
  for(let j=0;j<4;j++){
   tower(building,j%2?slate:navy,0,1.23+j*1.21,0,3.73-j*.63,1.33,.782);
   tower(building,trim,0,1.79+j*1.21,0,3.03-j*.5,.21,1,true)
  }
  tower(building,light,0,5.55,0,1.05,.19,1,true);
  for(let j=0;j<13;j++){
   const plume=stone(building,j%3?trim:gold,0,6,0,.3,.31,.31,true);
   updates.push(t=>{let f=(t*.58+j*.136)%1;plume.position.set(sin(j*9)*2.56*f,5.45+2.4*f-4.2*f*f,cos(j*9)*2.56*f)})
  }
  break;
 case 'ice':
  for(let j=-3;j<=3;j++){
   const h=3.5-abs(j)*.62;
   gem(building,j%2?light:trim,j*.86,h,abs(j)*.3,.75,h,.79).rotation.z=-j*.166
  }
  for(let i=0;i<3;i++){
   const ray=ring(building,white,0,3.37,.14,2.92+i*.28,.009);
   updates.push(t=>{ray.rotation.set(1.16,.21*cos(t+i),.36*sin(t+i))})
  }
  break;
 case 'bell':
 case 'arch':
  for(let s of [-1,1]){
   tower(building,slate,s*2.13,2.32,0,.69,4.48,.7);tower(building,trim,s*2.13,4.46,0,.77,.48);
   gem(building,light,s*2.13,5.44,0,.41,.71,.41)
  }
  box(building,navy,0,4.79,0,5.99,.36,.86);box(building,trim,0,5.05,0,6.33,.185,.97);
  if(kind==='bell'){
   const bell=group(building,0,4.64,0);
   tower(bell,gold,0,-1.33,0,1.61,2.39,.44);tower(bell,trim,0,-2.56,0,1.77,.37);
   stone(bell,light,0,-2.84,0,.42);
   updates.push(t=>bell.rotation.z=.2*sin(t*3))
  }else{
   ring(sigil,trim,0,-.48,0,1.77,.072);ring(sigil,light,0,-.48,0,1.44,.027);
   gem(sigil,light,0,-.48,0,.53,1.13,.5,true);
   updates.push(t=>sigil.rotation.y=.64*sin(t*1.8))
  }
  break;
 default:
  for(let side=-1;side<=1;side++){
   const ht=side?3.38:6.43,xx=side*1.95;
   tower(building,kind==='spire'?cream:slate,xx,ht*.5+.38,0,.83,ht,.53);
   for(let j=1;j<5;j++)tower(building,j%2?trim:light,xx,.45+j*ht/5,0,.97-j*.091,.14,.96);
   gem(building,light,xx,ht+.83,0,.42,.92,.48,true)
  }
  for(let j=0;j<2;j++){
   const gear=group(building,(j?1.14:-1.14)*(kind==='gear'?1:0),j*1.09+2.71,1.54);
   ring(gear,j?light:gold,0,0,0,1.27,.078);
   if(kind==='gear')for(let n=0;n<12;n++){const a=n*PI/6;box(gear,j?light:gold,1.39*sin(a),1.39*cos(a),0,.24,.38,.23).rotation.z=-a}
   updates.push(t=>{gear.rotation.z=t*(j?1:-1)*.75;if(kind!=='gear')gear.rotation.y=t*.93+j*1.17})
  }
 }
 if(d.id==='undersea'){
  for(let j=0;j<31;j++){
   const x=(rand()-.5)*14,z=-3+rand()*9,a=.05+rand()*.14;
   const bubble=ring(land,0xb5ffff,x,0,z,a,.085);
   updates.push(t=>{bubble.position.y=10*((j*.348+.16*t)%1);bubble.position.x=x+sin(j+3*t)*.14})
  }
  for(const side of [-1,1])for(let j=0;j<6;j++){
   const b=stone(land,j%2?light:trim,0,0,0,.23,.128,.096);
   updates.push(t=>{b.position.set(side*(3+j*.41+.46*sin(3*t)),1.6+sin(j*8)*.56,1.31+.6*cos(t))})
  }
 }
 if(d.id==='fen'){
  for(let j=0;j<21;j++){
   const a=TAU*j/21,x=6.2*sin(a),z=6.2*cos(a);
   tower(land,leaf,x,.031,z,.49,.053);
   for(let n=0;n<5;n++){
    const b=TAU*n/5;gem(land,0xff9ecb,x+.16*sin(b),.156,z+.16*cos(b),.14,.21,.14)
   }
   gem(land,cream,x,.2,z,.099,.14,.099,true)
  }
 }
 if(d.id==='dusk'){
  for(let j=0;j<17;j++){
   const x=(j%2?1:-1)*(2.62+rand()*5.7),z=(rand()-.5)*8,a=group(land,x,0,z);
   tower(a,trim,0,0,0,.17,.53,.84,true);
   tower(a,gold,0,.29,0,.154,.07);
   tower(a,navy,0,-.29,0,.18,.07);
   updates.push(t=>{a.position.y=1+8*((j*.29+.07*t)%1);a.position.x=x+sin(t+j)*.33})
  }
 }
 for(let j=0;j<28;j++){
  const p=gem(land,j%2?light:cream,0,0,0,.047,.103,.047,true);
  updates.push(t=>{const a=t*.26+TAU*j/28,f=(t*.22+j*.813)%1;p.position.set(sin(a)*4.42,.88+6.21*f,cos(a)*4.42);p.scale.y=.117*sin(f*PI)})
 }
 updates.push((t,w,h,u)=>{
  const ratio=w/h,camway=d.index%2?1:-1,a=ease(0,.98,u);
  const span=max(12.56,9.27/ratio);
  aim(0,mix(2.96,3.96,a),0,span*(1.24-.24*a),ratio,camway*mix(.74,-.18,a),mix(.57,.153,a),-.086)
 })
}

function sailing(k){
 const {stage,group,box,gem,stone,tower,ring,aim,rand,updates}=k;
 sceneSky(k,true);
 const ship=V.Coastal3.boat(false,0xe4503b),hero=V.GenPeople.makeHero(chartHost.appearance());
 stage.add(ship);ship.add(hero);hero.position.set(1.73,.88,.44);hero.rotation.y=PI+.93;
 const motion=V.GenSeekerMotion.install(hero);k.animations.push(motion);
 const lead=City3.activeLead()||{name:'Tideclaw',radiant:false};
 const partner=V.GenPartners.make(lead.name,lead.radiant);
 const b=new T.Box3().setFromObject(partner),size=b.getSize(new T.Vector3()),sf=min(1.24/size.y,1.53/size.x,1.58/size.z);
 partner.scale.multiplyScalar(sf);partner.position.set(2.92,.97-b.min.y*sf,.04);partner.rotation.y=-1.74;ship.add(partner);
 for(let shore of [-1,1]){
  const island=group(stage,shore*16.8,0,0);
  tower(island,navy,0,.1,-2,6.52,.83,.92);tower(island,0x81c966,0,.51,-2,6.1,.14);
  for(let i=0;i<6;i++)cottage(k,island,-3.9+i*1.56,-1.5-rand()*1.75,.7+rand()*.42,i%2?0xffb441:0xef5037,.55);
  for(let n=0;n<13;n++){
   const x=-shore*(4.62+.5*n);
   box(island,cedar,x,.54,-2,.46,.23,2.3);
   if(n%4===0)for(let s of [-1,1])lamp(k,island,x,.41,-2+s*1.04,1.1)
  }
  const x=shore*1.28;
  tower(island,cream,x,3.29,-4,1.37,5.69,.61);tower(island,0xf24c32,x,3.73,-4,1.131,.83,.91);
  tower(island,navy,x,6.02,-4,1.22,.27);tower(island,gold,x,6.71,-4,.73,1.18,1,true);tower(island,0xff483d,x,7.6,-4,1.27,.73,.09);
 }

 for(const x of [-6,.13,6.25]){
  const gull=group(stage,x,4.8,-5);
  for(let s of [1,-1]){
   const wing=stone(gull,cream,.52*s,0,0,.61,.066,.23,true);
   updates.push(t=>{wing.rotation.z=s*.56*cos(5*t+x);wing.position.y=.32*cos(5*t+x)})
  }
  stone(gull,white,0,0,0,.18,.12,.39);
  updates.push(t=>gull.position.set(x+sin(t)*.6,4.7+.47*cos(3*t+x),-5+t*1.23))
 }
 for(let j=0;j<13;j++){
  const smoke=stone(ship,j%2?white:0xb0cadd,0,0,0,.32,.41,.32);
  updates.push(t=>{
   const f=(t*.7+j/13)%1;smoke.position.set(-1.77-3.65*f,3.49+1.99*f,.12*sin(f*TAU));
   smoke.scale.setScalar((.07+.36*sin(f*PI))*(1-ease(.72,1,f)))
  })
 }
 for(let i=0;i<37;i++){
  const wake=stone(ship,0xc1fffc,0,0,0,.7,.045,.076,true),side=i%2?1:-1;
  updates.push(t=>{
   const f=(t*.65+i*.32)%1;
   wake.position.set(2.8-8.76*f,.105+.036*cos(11*t+i),side*(1.03+1.55*f+.19*cos(i)));wake.scale.x=.75*sin(f*PI)
  })
 }
 updates.push((t,w,h,u,still)=>{
  const travel=ease(.03,.956,u),x=-6.41+12.5*travel,ratio=w/h;
  ship.position.set(x,.07+.062*sin(t*3.96),.72);ship.rotation.set(.032*sin(t*3.14),.04*cos(t*1.5),.018*sin(t*2.51));
  motion.update({t,dt:.033,action:u<.25?'wave':'idle',age:t,duration:1.72,still});
  partner.userData.animate(t,0,t,0);
  const dock=ease(.48,1,u),close=sin(PI*u)**2;
  aim(x+1.4*dock,2.19-.48*close,.67,max(8.2-2.65*close,(11.47-2.36*close)/ratio),ratio,.57-.84*travel,.305-.233*close,-.076)
 })
}
function cast(k,who){
 const {stage,group,box,gem,stone,tower,ring,aim,rand,updates}=k;
 const id=/lyra/i.test(who)?'lyra':/riven/i.test(who)?'riven':/cinder/i.test(who)?'cinder':/marina/i.test(who)?'marina':/terra/i.test(who)?'terra':/sora/i.test(who)?'sora':/iona/i.test(who)?'iona':who;
 const special=id==='lyra',arena=id==='riven',isSea=['marina','lightkeeper','sailor','keeper','captain'].includes(id);
 const actor=V.GenPeople.makeNPC(id),rig=actor.userData.seekerRig;
 if(!rig)throw Error('No speaking rig');
 const mover=V.GenSeekerMotion.install(actor);
 k.animations.push(mover);stage.add(actor);
 const {head,eyes,lips,body,limbs}=rig,accent=special?0x55faed:arena?0xff9156:isSea?0x69d0fa:k.d.light;
 const stageSet=group(stage);
 stage.fog.density=.099;stage.background=new T.Color(arena?0x375176:0x7cd0df);
 box(stageSet,navy,0,-.059,-1.3,12,.11,10);
 if(special||arena)for(let j=0;j<3;j++)ring(stageSet,j%2?accent:slate,0,.009,0,.93+.34*j,.013).rotation.x=-PI/2;
 const outside=!special&&!arena&&!['nurse','merchant','curator','baker','quayTom','postmaster','guide'].includes(id);
 if(outside){
  const {sea,light,trim,sky,kind}=k.d;
  stage.background=new T.Color(sky);stage.fog.density=.048;
  box(stageSet,sea,0,-.12,-4,40,.12,40,true);
  for(let i=0;i<19;i++){
   const x=rand()*20-10,h=1.23+rand()*4.26,z=-7-rand()*4;
   tower(stageSet,sea,x,h*.47,z,2.4,h,.17);
   tower(stageSet,i%4?light:trim,x,h*.9,z,.81,h*.29,.08);
   stone(stageSet,light,x,-.052,z+5,.34,.066,.049,true)
  }
  for(let s of [-1,1])for(let n=0;n<3;n++){
   const a=s*(1.75+n*1.17),b=-3.2+rand()*.9,h=.92+rand()*.99;
   if(kind==='tree'||kind==='ice'){
    tower(stageSet,cedar,a,.75,b,.16,1.55,.72);
    stone(stageSet,light,a,1.34,b,.8,h,.72);
    gem(stageSet,trim,a+.24,1.21,b+.69,.09,.23,.072,true)
   }else cottage(k,stageSet,a,b,.74+h*.34,n%2?light:trim,.02)
  }
  for(let n=-6;n<=6;n++)box(stageSet,cedar,n*.68,-.106,0,.66,.207,4.65);
  for(let s of [-1,1])lamp(k,stageSet,s*1.24,.01,-1.46,.99);
 }else for(let j=-5;j<=5;j++){
  const x=j*1.55;
  box(stageSet,slate,x,1.45,-3.7,1.54,3.4,.1);
  box(stageSet,navy,x,1.77,-3.54,1.44,2.69,.11);
  box(stageSet,arena?0x425478:0x4390a1,x,1.89,-3.43,1.31,2.04,.11);
  box(stageSet,accent,x,.72,-3.45,1.32,.081,.12,true);
  for(let n=1;n<=4;n++)box(stageSet,n%2?accent:cream,x+(.22*n-.58),1.21+rand()*.47,-3.31,.12,.36+rand()*.52,.09,true);
  tower(stageSet,navy,x+.77,1.69,-2.96,.117,3.6);tower(stageSet,gold,x+.77,2.61,-2.96,.121,.078);
  if(j%2===0){
   const orb=ring(stageSet,accent,x,2.09,-2.91,.471,.028);
   gem(stageSet,gold,x,2.09,-2.96,.197,.25,.097,true);
   updates.push(t=>orb.rotation.y=t+j)
  }
 }
 if(special&&(typeof tideResting!=='function'||!tideResting()||scene==='lab')){
  const otter=V.GenPartners.guide();
  stage.add(otter);otter.rotation.y=PI-.65;
  const otterDims=new T.Box3().setFromObject(otter),scale=.73/(otterDims.max.y-otterDims.min.y);
  otter.scale.multiplyScalar(scale);
  const desk=group(stage);
  tower(desk,slate,0,.41,0,.52,.82);tower(desk,accent,0,.84,0,.48,.063);
  updates.push((t,w,h,u)=>{
   const x=min(1.14,.51+.32*w/h);
   desk.position.set(x,0,-.87);otter.position.set(x,.871-otterDims.min.y*scale,-.87);
   otter.userData.animate(t,0,0,t>2.1&&t<2.8?.6:0);
  })
 }
 for(let j=0;j<18;j++){
  const p=gem(stage,j%2?accent:cream,rand()*4-2,0,-rand()*2-.43,.009,.018,.009,true);
  updates.push(t=>p.position.y=.82+((.13*t+j*.45)%1)*1.61)
 }
 const m=stone(head,0x773337,0,-.158,-.279,.043,.032,.01,true);
 const tongue=stone(head,0xe98978,0,-.166,-.288,.024,.022,.006,true);
 const eyebrows=[-1,1].map(s=>box(head,0x643d33,.114*s,.05,-.316,.082,.014,.012,true));
 const height=actor.scale.y;
 actor.rotation.y=PI-.135;
 let text='',elapsed=0;
 k.line=(message,age)=>{text=message;elapsed=age};
 updates.push((t,w,h,u,still)=>{
  const duration=min(6,max(1.45,text.length*.045)),phase=elapsed;
  const emphasis=/!|careful|storm|warning|escape|danger|lost|hurt/i.test(text),question=/\?/.test(text),kind=/welcome|thank|great|well done|friend|safe|glad|ready/i.test(text);
  const nod=ease(0,.3,phase)*(1-ease(.86,1.58,phase));
  const active=elapsed<duration;
  const f=clamp(phase*1.61),speak=active&&!still;
  mover.update({action:speak?'talk':'idle',age:phase%2.48,t,dt:.034,duration:2.48,still});
  const mouth=speak?.34+.46*(.5+.5*cos(23*t))+.25*cos(39*t)**2:0;
  lips.scale.y=1;lips.position.y=0;lips.visible=!speak;
  m.visible=tongue.visible=speak;
  m.scale.set((.032+(kind?.024:question?.002:.009))*(.75+mouth*.25),.027*mouth,.011);
  tongue.scale.y=.009*mouth;
  for(let i=0;i<2;i++){
   const l=limbs[i],s=i?1:-1,eyebrow=eyebrows[i];
   eyebrow.position.y=.037+nod*(question?i?.022:.008:emphasis?.016:kind?.009:.004);
   eyebrow.rotation.z=s*(emphasis?.25:kind?-.12:question?i?-.24:.054:.096)*nod;
   if(l.grip){l.arm.rotation.set(l.grip.arm,0,l.grip.out);l.wrist.rotation.set(l.grip.bend,0,0)}
  }
  head.rotation.z+=(question?.144:emphasis?-.083:.046)*nod;
  head.rotation.x+=(kind?-.065:emphasis?.081:-.022)*nod;
  if(question)body.rotation.x-=nod*.09;
  if(kind&&active&&!limbs[1].grip)limbs[1].arm.rotation.z+=nod*.41;
  const ratio=w/h,vis=clamp(u),span=max((special?1.65:1.51)*max(.99,height),1.4/(ratio/vis)),tight=still?0:.125*ease(0,2.1,t);
  aim(special?.21:0,1.398*height+.022*f,0,(span-tight)/vis,ratio,.12-.084*ease(0,3.87,t),.067,vis-1)
 })
}

function cut(d,who){
 const k=kit(d);
 try{if(who||d.id==='lyra')cast(k,who||'lyra');else if(d.id==='ferry')sailing(k);else monument(k)}
 catch(error){k.dispose();throw error}
 return k
}
let playing=null,portrait=null;
function endTalk(){
 if(!portrait)return;
 portrait.view.dispose();portrait=null
}
function talk(who,line,available){
 if(!City3.active()||!W||!H)return false;
 try{
  const clock=now*.001;
  if(portrait?.who!==who){
   endTalk();
   const view=cut(lookup[scene]||lookup[typeof progress!=='undefined'&&progress?.area]||lookup.city,who);
   portrait={view,who,start:clock,changed:clock,text:line}
  }
  const p=portrait;
  if(p.text!==line){p.changed=clock;p.text=line}
  const t=reduced?.58:clock-p.start;
  p.view.line(line,reduced?.54:clock-p.changed);
  p.view.animate(t,W,H,min(1,max(88,available)/H),reduced);
  City3.cityStage(p.view.stage,p.view.cam);
  return true
 }catch(e){endTalk();console.warn('Story conversation fallback',e);return false}
}
function play(id,done){
 const d=lookup[id];
 if(playing||!d||chartHost.paused||!City3.active()){done?.(false);return false}
 const isLab=d.id==='lyra',isFerry=d.id==='ferry';
 const duration=isLab?10.8:isFerry?6.45:4.52;
 endTalk();
 const tag=playing={id,raf:0,root:null,cut:null,closed:false,locked:false};
 function exit(ok=true){
  if(tag.closed)return;
  tag.closed=true;playing=null;
  V.removeEventListener('keydown',hot,true);
  document.getElementById('genCity')?.removeEventListener('webglcontextlost',skip);
  cancelAnimationFrame(tag.raf);tag.root?.remove();tag.cut?.dispose();
  if(tag.locked){release();lastTime=0;screenEl.focus({preventScroll:true})}
  done?.(ok)
 }
 function skip(){exit(true)}
 function hot(e){
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopPropagation();
  if(['Enter',' ','Escape'].includes(e.key)){e.preventDefault();if(!e.repeat)skip()}
 }
 try{
  pause();fieldUI.hide();V.FieldCues?.hide();tag.locked=true;
  const shot=tag.cut=cut(d),root=tag.root=document.createElement('div');
  root.id='film7';root.setAttribute('role','region');root.setAttribute('aria-label',d.title);
  root.innerHTML='<button type="button">Skip ›</button><section><small></small><strong></strong><p></p></section><i></i>';
  const button=root.querySelector('button'),caption=root.querySelector('p'),meter=root.querySelector('i');
  button.onclick=skip;
  root.querySelector('strong').textContent=d.title;
  root.querySelector('small').textContent=isLab?'GENESIS LAB':isFerry?'VOYAGE   /   01':'CHAPTER   /   '+String(d.index-1).padStart(2,'0');
  caption.setAttribute('aria-live','polite');caption.textContent=d.subtitle;
  document.getElementById('frame').append(root);
  const overlay=document.getElementById('world');overlay.getContext('2d').clearRect(0,0,overlay.width,overlay.height);
  document.getElementById('genCity')?.addEventListener('webglcontextlost',skip);
  button.focus({preventScroll:true});V.addEventListener('keydown',hot,true);
  V.Sfx7?.play?.(isFerry?'horn':'arrive');
  let start=null,last=-1,horn=false;
  function step(ms){
   if(tag.closed)return;
   if(chartHost.paused)return exit(false);
   try{
    if(start===null)start=ms;
    const elapsed=(ms-start)*.001,part=clamp(elapsed/duration),aspect=City3.cityStage(),w=aspect*H;
    if(part>=1)return exit(true);
    const t=reduced?duration*.63:elapsed;
    if(isLab){
     const index=min(2,floor(part*letters.length));
     if(last!==index){caption.textContent=letters[index];last=index}
     shot.line(letters[index],reduced?.43:elapsed-index*duration/letters.length)
    }
    if(isFerry&&part>.8&&!horn){horn=true;V.Sfx7?.play?.('arrive')}
    const y=isLab?max(.45,1-(root.querySelector('section').offsetHeight||101)/H):t/duration;
    shot.animate(t,w,H,y,reduced);
    City3.cityStage(shot.stage,shot.cam);
    meter.style.transform='scaleX('+part+')';
    tag.raf=requestAnimationFrame(step)
   }catch(error){console.warn('Leaving travel scene',error);exit(false)}
  }
  tag.raf=requestAnimationFrame(step);
  return true
 }catch(error){console.warn('Travel scene unavailable',error);exit(false);return false}
}
function arrival(id,done){
 if(!lookup[id]||reduced){done?.(false);return false}
 return play(id,done)
}
V.Cinema7=Object.freeze({play,talk,endTalk,arrival,scenes:Object.freeze(scenes),get active(){return playing?.id||''}});
})(window);
