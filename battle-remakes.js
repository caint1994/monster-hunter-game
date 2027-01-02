// The approved frame sets share the battle clock. Only visible forms are decoded.
(() => {
'use strict';
const w=window,d=document;
const sheets={
 "Emberfang":[["std","std2"],["rad","rad2"]],
 "Blazetail":[["std","std2"],["rad","rad2"]],
 "Infernodrake":[["std","std2"],["rad","rad2"]],
 "Tideclaw":[["std","std2"],["rad","rad2"]],
 "Riptalon":[["std","std2"],["rad","rad2"]],
 "Abyssalord":[["std","std2"],["rad","rad2"]],
 "Voltrix":[["std","std2"],["rad","rad2"]],
 "Stormvex":[["std","std2"],["rad","rad2"]],
 "Thundermaw":[["std2","std3"],["rad2","rad3"]],
 "Mossback":[["std2","std3"],["rad2","rad3"]],
 "Briarhorn":[["std2","std3"],["rad2","rad3"]],
 "Elderbloom":[["std2","std3"],["rad2","rad3"]],
 "Terravex":[["std2","std3"],["rad2","rad3"]],
 "Cragclaw":[["std2","std3"],["rad2","rad3"]],
 "Tremormaw":[["std2","std3"],["rad2","rad3"]],
 "Frosthorn":[["std2","std3"],["rad2","rad3"]],
 "Glacierfang":[["std2","std3"],["rad2","rad3"]],
 "Frosttitan":[["std2","std3"],["rad2","rad3","radRest"]],
 "Gravolith":[["g1","g2","g5"],["g2","g3","g4"]],
 "Bouldrake":[["extra20","roll","std1","std2"],["extra20","rad1","rad2","roll"]],
 "Monolithorn":[["aux","bastion","std1","std2"],["aux","bastion","rad1","rad2"]],
 "Zephyris":[["std1","std2","std3"],["rad1","rad2","rad3"]],
 "Gustrel":[["std1","std2","std3"],["rad1","rad2","rad3"]],
 "Tempestalon":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Luminala":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Prismwing":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Solmystra":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Ferravex":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Gearmantis":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Steelarchon":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Virofang":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Venomcoil":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Scorpionyx":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Psionyx":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Nebuloom":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Astralume":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Cindercub":[["sky","std1","std2","std3","std4","sun"],["moon","rad1","rad2","rad3","rad4","sky"]],
 "Lavabastion":[["sky","std1","std2","std3","std4","sun"],["moon","rad1","rad2","rad3","rad4","sky"]],
 "Volcanox":[["sky","std1","std2","std3","std4","sun"],["moon","rad1","rad2","rad3","rad4","sky"]],
 "Cindergeist":[["sky","std1","std2","std3","std4","sun"],["moon","rad1","rad2","rad3","rad4","sky"]],
 "Mourveil":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Smokewraith":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Razorfinn":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Coralith":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Reefrazor":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Aquavelle":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Pearlora":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Tidalume":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Lavathan":[["bird","sky","std1","std2","std3","std4"],["bird","rad1","rad2","rad3","rad4","sky"]],
 "Krakenor":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Oaklord":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Thundoraptor":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Knockturn":[["std1","std2","std3"],["rad1","rad2","rad3"]],
 "Rimebell":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Frillure":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Wreckhelm":[["sky","std1","std2","std3","std"],["rad1","rad2","rad3","sky","rad"]],
 "Hypnook":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Sicklecap":[["sky","std1","std2","std3"],["rad1","rad2","rad3","sky"]],
 "Phantarc":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Spartant":[["sky","std1","std2","std3","std4"],["rad1","rad2","rad3","rad4","sky"]],
 "Ginkata":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Wickid":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Tundrum":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Maplance":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Galemur":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Solotl":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Brontide":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Spirlock":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Skirmusk":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Aureign":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Orcaldera":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]],
 "Pangavolt":[["sky","std1","std2","std3","std4","std5"],["rad1","rad2","rad3","rad4","rad5","sky"]]
};
const root='assets/animations/',version='?v=20261230-1';
const factories=new Map(),requests=new Map(),loading=new Map(),recent=new Map();
const has=name=>Object.hasOwn(sheets,name);
const key=(name,rad)=>name+(rad?'*':'');
const get=(name,rad)=>recent.get(key(name,rad));
function register(name,factory){
 if(has(name)&&typeof factory==='function')factories.set(name,factory);
}
function code(name){
 if(factories.has(name))return Promise.resolve(factories.get(name));
 if(requests.has(name))return requests.get(name);
 const job=new Promise((resolve,reject)=>{
  const el=d.createElement('script');
  el.async=true;
  el.onload=()=>factories.has(name)?resolve(factories.get(name)):reject(Error('Missing battle animation: '+name));
  el.onerror=()=>{el.remove();reject(Error('Unavailable battle animation: '+name))};
  const scriptVersion=name==='Thundermaw'?'?v=20270102-thundermaw1':version;
  el.src=root+name.toLowerCase()+'.js'+scriptVersion;
  d.head.append(el);
 }).finally(()=>requests.delete(name));
 requests.set(name,job);
 return job;
}
function source(name,part){
 const path=name.toLowerCase();
 if(part==='std')return name==='Emberfang'?'assets/emberfang/poses.webp?v=20261221-stills1':'assets/stills/'+path+'.webp?v=1';
 if(part==='rad')return 'assets/radiant/'+path+'.webp?v=1';
 return root+path+'/'+part+'.webp'+version;
}
async function open(name,radiant){
 const images={};
 const requested=sheets[name][Number(radiant)];
 const [factory]=await Promise.all([code(name),...requested.map(async part=>{
  const image=new Image();
  image.decoding='async';
  image.src=source(name,part);
  await image.decode();
  images[part]=image;
 })]);
 const motion=factory(images);
 return {name,radiant,remake:motion,moves:motion.actions,sheet:images[requested[0]]};
}
function prepare(name,radiant=false){
 if(!has(name))return Promise.resolve(null);
 const id=key(name,radiant);
 if(recent.has(id))return Promise.resolve(recent.get(id));
 if(loading.has(id))return loading.get(id);
 const job=open(name,radiant).then(rig=>{
  recent.set(id,rig);
  // Battle slots and training own their active references. Do not pin old squads.
  if(recent.size>2)recent.delete(recent.keys().next().value);
  w.ScanbornStills?.refresh?.();
  return rig;
 }).finally(()=>loading.delete(id));
 loading.set(id,job);
 return job;
}

// Map the presentation lead-in onto the live combat timings. Fainting and
// recoil begin at the instant of damage, never during the opponent's wind-up.
function frame(p,elapsed){
 let i=p.index;
 const r=p.rig, a=r.moves[i];
 let ms=i===0?elapsed%a.ms:elapsed;
 if(i===17||i===22)ms=a.impact+elapsed;
 else if(i===19||i===20)ms=a.pre+elapsed*(a.ms-a.pre)/(i===19?2400:1600);
 else if(i!==0){
  const contact=p.cinema?2050:340;
  const tail=p.cinema?1050:Math.max(700,Math.min(1240,a.ms-a.impact));
  ms=elapsed<contact?elapsed*a.impact/contact:a.impact+(elapsed-contact)*(a.ms-a.impact)/tail;
 }
 if(i!==0&&ms>=a.ms){
  if(i===19||i===20){ms=a.ms-1;p.settled=true}
  else{p.index=i=0;p.at=performance.now();p.from=0;p.cinema=false;ms=0}
 }
 const s=r.remake.sample(i,ms,r.radiant,p.signalTaken);
 s.view=framing(r.remake,i,ms);
 return s;
}

// Preflight each action once. Both forms share a camera envelope so a tall
// wingbeat or leap cannot clip the arena header or erase the size difference.
// Ease out in the lead-in, then release after the largest drawing has passed.
const views=new WeakMap();
function framing(m,i,ms){
 if(!views.has(m))views.set(m,new Map());
 const table=views.get(m), step=40;
 if(!table.has(i)){
  const a=m.actions[i],last=Math.ceil(a.ms/step),zoom=new Float32Array(last+1);
  for(let j=0;j<=last;j++){
   let span=1;
   for(const rad of [false,true]){
    const s=m.sample(i,Math.min(a.ms-1,j*step),rad);
    const up=s.p.edge?-s.p.edge[1]:s.p.height;
    if(!s.burrow&&Number.isFinite(up))span=Math.max(span,m.ground-s.y+up);
   }
   zoom[j]=Math.min(1,124/span);
  }
  const rate=.052;
  for(let j=last-1;j>=0;j--)zoom[j]=Math.min(zoom[j],zoom[j+1]+rate);
  for(let j=1;j<=last;j++)zoom[j]=Math.min(zoom[j],zoom[j-1]+rate);
  if(i===0)zoom.fill(Math.min(...zoom));
  table.set(i,zoom);
 }
 const z=table.get(i),f=ms/step,k=Math.floor(f);
 return z[k]+((z[k+1]??z[k])-z[k])*(f-k);
}
function clearScene(p){
 if(p.scene){p.scene.remove();p.scene=null}
}
function backdrop(p,s,box,other,density){
 if(p.index!==15||!p.rig.remake.scenery){clearScene(p);return}
 const stage=p.host.closest('.battle-stage-3d');
 if(!stage)return;
 if(!p.scene){
  const el=d.createElement('canvas');
  el.setAttribute('aria-hidden','true');
  el.style.cssText='position:absolute;pointer-events:none;z-index:0;border-radius:12px;left:0;width:100%;max-width:none;mask-image:linear-gradient(transparent,black 12%,black 85%,transparent)';
  stage.prepend(el);p.scene=el;
 }
 const el=p.scene,rect=stage.getBoundingClientRect();
 const h=Math.min(rect.height,Math.max(box.height,other?.height||0)*1.38);
 const top=Math.max(0,box.top-rect.top+(box.height-h)*.5);
 el.style.top=top+'px';el.style.height=h+'px';
 size(el,rect.width,h,density);
 const g=el.getContext('2d');
 if(!g)return;
 g.setTransform(el.width/360,0,0,el.height/200,0,0);
 g.clearRect(0,0,360,200);
 g.save();p.rig.remake.scenery(g,s);g.restore();
}
function size(layer,w,h,density){
 const cw=Math.ceil(w*density),ch=Math.ceil(h*density);
 if(layer.width!==cw)layer.width=cw;
 if(layer.height!==ch)layer.height=ch;
}
function paint(p,clock,box,other){
 const {layer,g,rig,side}=p, m=rig.remake;
 const s=frame(p,Math.max(0,clock-p.at));
 const density=Math.min(2.5,w.devicePixelRatio||1);
 const home=m.X,floor=m.ground;
 const gap=other?.width?Math.abs(other.left+other.width/2-box.left-box.width/2):box.width;
 const scale=Math.min(box.width/156,box.height/140,1.8);
 const vs=gap/(home-96);
 const going=p.index>0&&p.index<16||p.index>=21&&p.index!==22;
 const spread=going?gap:0, pad=scale*135;
 const width=spread+pad*2,height=scale*258;
 size(layer,width,height,density);
 layer.style.width=width+'px';layer.style.height=height+'px';
 layer.style.left='calc(50% + '+(side*spread/2)+'px)';
 const cx=width-pad,cy=height/2+Math.min(box.height*.38,53*scale);
 const dx=going?vs:scale;
 const rise=other?.height&&going?other.top+other.height/2-box.top-box.height/2:0;
 const progress=Math.min(1,Math.max(0,(home-s.x)/(home-96)));
 let view=s.view;
 if(rig.name==='Thundoraptor'&&s.i===15){
  // The two lightning wings reach beyond the body during Stormfront Rush.
  const climb=Math.max(0,Math.min(1,(s.t-321)/709,(3629-s.t)/519));
  view=Math.min(view,1-.48*climb*climb*(3-2*climb));
 }
 const z=scale*view;
 // Map horizontal travel to the actual opponent, but keep each drawing isotropic.
 // Near the target, avoid sending the trailing half of the sprite off screen.
 const extent=s.p.edge?Math.max(-s.p.edge[0],s.p.edge[2]):s.p.width/2;
 const margin=Math.max(0,box.width/2-extent*z);
 const actorX=Math.max(cx-spread-margin,Math.min(cx+margin,cx+(s.x-home)*dx));
 const actorY=cy+(s.y-floor)*z+rise*progress;
 g.resetTransform();g.clearRect(0,0,layer.width,layer.height);
 g.imageSmoothingEnabled=true;
 backdrop(p,s,box,other,density);
 function effects(under){
  g.save();
  g.setTransform(dx*density,-rise*density/(home-96),0,z*density,
   (cx-home*dx)*density,(cy-floor*z+rise*home/(home-96))*density);
  m.effects(g,s,under);
  g.restore();
 }
 effects(true);
 g.save();
 g.setTransform(z*density,0,0,z*density,(actorX-s.x*z)*density,(actorY-s.y*z)*density);
 // Match Wreckhelm's cast to the impact on a wide or stepped arena.
 // Stretch the chain, keeping the weapon and character at their drawn scale.
 if(going&&rig.name==='Wreckhelm'&&s.weapon){
  const w=s.weapon;
  const t=Math.max(0,Math.min(1,(w.d+165)/115,(340-w.d)/240));
  const reach=t*t*(3-2*t);
  const x=(s.x+(w.x-home)*dx/z+(cx-actorX)/z-w.x)*reach;
  const y=(cy+rise*(home-w.x)/(home-96)-actorY+(s.y-floor)*z)/z*reach;
  m.drawBody(g,{...s,weapon:{...w,x:w.x+x,y:w.y+y,ex:w.ex+x,ey:w.ey+y}},false);
 }else m.drawBody(g,s,false);
 g.restore();
 effects(false);
 return s.pose;
}

// Keep only the actor in the scanner and Training Centre. The close-up camera
// compresses travel without adding a second opponent or an arena backdrop.
// Keep a fixed view across every close-up action and both forms. Pose pivots
// may be at the feet, the chest, or the centre of a wing stroke.
const closeViews=new WeakMap();
const shiftX=(s,ref)=>Math.max(-9,Math.min(9,(s.x-ref.x)*.12));
const shiftY=(s,ref)=>ref.y+(s.y-ref.y)*.24;
function closeView(m){
 if(closeViews.has(m))return closeViews.get(m);
 let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
 function include(x,y,radius){
  left=Math.min(left,x-radius);right=Math.max(right,x+radius);
  top=Math.min(top,y-radius);bottom=Math.max(bottom,y+radius);
 }
 for(const rad of [false,true]){
  const ref=m.sample(0,0,rad);
  for(const i of [0,1,16,19,20]){
   const a=m.actions[i];
   for(let t=0;t<a.ms+32;t+=32){
    const s=m.sample(i,Math.min(t,a.ms-1),rad),p=s.p;
    const half=(p.ink||p.width)/2;
    const [l,u,r,b]=p.edge||[-half,-p.height,half,0];
    const x=shiftX(s,ref),y=shiftY(s,ref);
    left=Math.min(left,x+l);right=Math.max(right,x+r);
    top=Math.min(top,y+u);bottom=Math.max(bottom,y+b);
    // Solmystra's gloves and disc and Smokewraith's talons move outside the main cel.
    // Wreckhelm casts a separate anchor beyond the character drawing.
    if(s.weapon?.len){
     const w=s.weapon;
     include(x+w.x-s.x,y+w.y-s.y,18);
     include(x+w.ex-s.x,y+w.ey-s.y,13);
    }
    if(s.hands){
     for(const [a,b] of s.hands)include(x+a-s.x,y+b-s.y,20);
     const [a,b,,scale,guard,dim]=s.disc;
     if(dim<.997)include(x+a-s.x,y+b-s.y,scale*38.333*(1+.25*guard));
    }
    if(s.arms)for(const arm of s.arms)include(x+arm.u-s.x,y+arm.v-s.y,22*s.z);
   }
  }
 }
 const view={x:(left+right)/2,y:(top+bottom)/2,span:Math.max(178,right-left+12,bottom-top+12)};
 closeViews.set(m,view);
 return view;
}
function closeUp(rig,canvas){
 const g=canvas.getContext('2d'),m=rig.remake;
 if(!g)return null;
 const ref=m.sample(0,0,rig.radiant),view=closeView(m);
 return function render(i,ms,still=false){
  const a=rig.moves[i];
  const contact=i===1?600:340;
  let t=still?0:ms;
  if(i===1||i===16){
   const duration=i===1?1320:1450;
   t=ms<contact?ms*a.impact/contact:a.impact+(ms-contact)*(a.ms-a.impact)/(duration-contact);
  }else if(i!==0)t=a.pre+ms*(a.ms-a.pre)/(i===19?2400:1600);
  const s=m.sample(i,i?Math.min(a.ms-1,t):t%a.ms,rig.radiant);
  const unit=Math.min(canvas.width,canvas.height)/view.span;
  const x=canvas.width/2+(shiftX(s,ref)-view.x)*unit;
  const y=canvas.height/2+(shiftY(s,ref)-view.y)*unit;
  g.resetTransform();g.clearRect(0,0,canvas.width,canvas.height);
  g.save();g.translate(x,y);g.scale(unit,unit);
  g.translate(-s.x,-s.y);
  m.drawBody(g,s,true);g.restore();
  canvas.dataset.pose=s.pose;
 };
}
w.ScanbornRemakes=Object.freeze({has,get,prepare,register,paint,clearScene,closeUp});
})();
